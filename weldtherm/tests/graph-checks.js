// Trend checks for every graph WeldTherm draws. Run: node tests/graph-checks.js
const W = require("../weld-core.js");
let pass = 0, fail = 0;
const ok = (cond, msg) => { console.log((cond ? "PASS " : "FAIL ") + msg); cond ? pass++ : fail++; };
const base = { eta: 0.8, V: 24, I: 180, v: 3, g: 20, T0: 25, k: 40, rhoC: 4.5e6, Tm: 1510, A1: 727, A3: 850 };
const steel1045 = { C: 0.465, Mn: 0.75, Si: 0.25 };

// 1. temperature map: peak temperature falls with distance; isotherms nest (Tm inside 1100 inside A3 inside A1)
for (const model of ["thick", "thin"]) {
  const r = W.predict({ ...base, model });
  ok(r.radii.Tm < r.radii.CG && r.radii.CG < r.radii.A3 && r.radii.A3 < r.radii.A1, `${model}: isotherms nest Tm < 1100 °C < A3 < A1 (${r.radii.Tm.toFixed(2)}, ${r.radii.CG.toFixed(2)}, ${r.radii.A3.toFixed(2)}, ${r.radii.A1.toFixed(2)} mm)`);
  const s = r.s; let prev = Infinity, mono = true;
  for (let y = 0.5; y <= 20; y += 0.5) { const Tp = W.peakT(s, model, y / 1000).Tp; if (Tp > prev) mono = false; prev = Tp; }
  ok(mono, `${model}: peak temperature decreases monotonically from 0.5 to 20 mm`);
  // the isotherm is longer behind the arc than ahead (comet shape) for a moving source
  const f = W.field(s, model), ahead = 4e-3, behind = -4e-3;
  ok(f(behind, 0.001) > f(ahead, 0.001), `${model}: hotter 4 mm behind the arc than 4 mm ahead (moving-source tail)`);
}
// 2. thermal cycles: closer points peak higher and later points lag; numerical t8/5 at the centreline matches the closed form
{
  const s = W.setup(base);
  const c1 = W.thermalCycle(s, "thick", 1, -2, 60, 6000), c2 = W.thermalCycle(s, "thick", 4, -2, 60, 6000);
  const pk = (c) => c.reduce((m, p) => (p.T > m.T ? p : m));
  ok(pk(c1).T > pk(c2).T && pk(c1).t < pk(c2).t, `cycles: 1 mm peaks higher (${pk(c1).T.toFixed(0)} °C) and earlier than 4 mm (${pk(c2).T.toFixed(0)} °C)`);
  const cl = W.thermalCycle(s, "thick", 0.05, -2, 60, 20000), tnum = W.cycleT85(cl), tcf = W.t85Rosenthal(s).thick;
  ok(Math.abs(tnum - tcf) / tcf < 0.03, `cycles: numerical t8/5 near the centreline ${tnum.toFixed(2)} s vs Rosenthal closed form ${tcf.toFixed(2)} s`);
  const st = W.setup({ ...base, g: 6 }), cl2 = W.thermalCycle(st, "thin", 0.05, -2, 200, 40000), tn2 = W.cycleT85(cl2), tc2 = W.t85Rosenthal(st).thin;
  ok(Math.abs(tn2 - tc2) / tc2 < 0.03, `cycles (thin): numerical t8/5 ${tn2.toFixed(2)} s vs closed form ${tc2.toFixed(2)} s`);
}
// 3. t8/5 and preheat: rises with preheat and heat input; 2-D scales with Q², 3-D with Q
{
  const t = (p) => W.t85EN(p.Q, p.T0, p.d);
  ok(t({ Q: 1, T0: 150, d: 20 }).t3D > t({ Q: 1, T0: 25, d: 20 }).t3D, "t8/5: preheat 150 °C > 25 °C (3-D)");
  const r3 = t({ Q: 2, T0: 25, d: 10 }).t3D / t({ Q: 1, T0: 25, d: 10 }).t3D, r2 = t({ Q: 2, T0: 25, d: 10 }).t2D / t({ Q: 1, T0: 25, d: 10 }).t2D;
  ok(Math.abs(r3 - 2) < 1e-9 && Math.abs(r2 - 4) < 1e-9, `t8/5: doubling Q gives ×${r3.toFixed(2)} (3-D) and ×${r2.toFixed(2)} (2-D)`);
  const dt = W.transitionThickness(1, 25), e = t({ Q: 1, T0: 25, d: dt });
  ok(Math.abs(e.t3D - e.t2D) / e.t3D < 1e-9, `t8/5: 2-D and 3-D agree at the transition thickness ${dt.toFixed(1)} mm`);
  // cooling rate at 550 °C × t8/5 should be roughly 300 °C (linear cooling across 800→500)
  const s = W.setup(base), cr = W.coolingRate(s, "thick", 650), t85 = W.t85Rosenthal(s).thick;
  ok(cr * t85 > 150 && cr * t85 < 600, `cooling rate: CR(650 °C) × t8/5 = ${(cr * t85).toFixed(0)} °C, same order as the 300 °C span`);
}
// 4. parameter sweep exponents within one model (log–log slopes)
{
  const slope = (key, model, f) => { const a = W.predict({ ...base, model, I: 150 }), b = W.predict({ ...base, model, I: 165 }); return Math.log(f(b) / f(a)) / Math.log(165 / 150); };
  const sT3 = slope("t85", "thick", (r) => r.t85), sT2 = slope("t85", "thin", (r) => r.t85);
  ok(Math.abs(sT3 - 1) < 0.01 && Math.abs(sT2 - 2) < 0.01, `sweep: t8/5 ∝ I^${sT3.toFixed(2)} (thick), I^${sT2.toFixed(2)} (thin)`);
  // far from the arc the peak-temperature distance follows the closed forms: r ∝ H^0.5 (thick) and y ∝ H (thin);
  // close to the arc (Péclet number not small) the exponent is larger, which is what the sweep panel reports
  const far = (model, Tc) => { const d = (I) => W.distanceAt(W.setup({ ...base, I, v: 10 }), model, Tc); return Math.log(d(165) / d(150)) / Math.log(1.1); };
  const fT = far("thick", 150), fN = far("thin", 150), nT = slope("haz", "thick", (r) => r.radii.A1), nN = slope("haz", "thin", (r) => r.radii.A1);
  ok(Math.abs(fT - 0.5) < 0.05 && Math.abs(fN - 1) < 0.1, `sweep: far-field distance ∝ I^${fT.toFixed(2)} (thick, theory 0.5) and I^${fN.toFixed(2)} (thin, theory 1)`);
  ok(nT >= fT - 0.02 && nN >= fN - 0.02, `sweep: near the arc the A1 distance grows faster, I^${nT.toFixed(2)} (thick) and I^${nN.toFixed(2)} (thin)`);
  const sv = Math.log(W.predict({ ...base, model: "thick", v: 3.3 }).t85 / W.predict({ ...base, model: "thick", v: 3 }).t85) / Math.log(1.1);
  ok(Math.abs(sv + 1) < 0.01, `sweep: t8/5 ∝ v^${sv.toFixed(2)} (thick)`);
}
// 5. process window: t8/5 rises with current and falls with speed in every row/column; constant-Q lines are straight through the origin
{
  const win = W.window({ ...base, model: "thick" }, { tMin: 5, tMax: 25, hazMax: 6, fzMin: 0, Imin: 100, Imax: 350, vmin: 1, vmax: 8 }, 12, 12);
  ok(win.cells.length === 144 && win.cells.every((c) => isFinite(c.t85)), `window: ${win.cells.length} cells computed`);
  const cells = win.cells; let monoI = true, monoV = true;
  const byV = {}; cells.forEach((c) => (byV[c.v] = byV[c.v] || []).push(c));
  Object.values(byV).forEach((row) => { row.sort((a, b) => a.I - b.I); for (let k = 1; k < row.length; k++) if (row[k].t85 < row[k - 1].t85) monoI = false; });
  const byI = {}; cells.forEach((c) => (byI[c.I] = byI[c.I] || []).push(c));
  Object.values(byI).forEach((col) => { col.sort((a, b) => a.v - b.v); for (let k = 1; k < col.length; k++) if (col[k].t85 > col[k - 1].t85) monoV = false; });
  ok(monoI && monoV, "window: t8/5 rises with current at fixed speed and falls with speed at fixed current");
  const okCells = cells.filter((c) => c.ok);
  ok(okCells.every((c) => c.t85 >= 5 && c.t85 <= 25 && c.haz <= 6 + 1e-9) && okCells.length > 0, `window: all ${okCells.length} passing cells meet 5 ≤ t8/5 ≤ 25 s and HAZ ≤ 6 mm`);
  const Q = 1.2, I = (v) => (Q * 1000 * v) / (base.eta * base.V); // A at v mm/s for Q kJ/mm
  ok(Math.abs(base.eta * base.V * I(4) / 4 / 1000 - Q) < 1e-12, "window: constant heat-input line I = Q·1000·v/(ηV) returns the same Q at every speed");
}
// 6. Fe–C diagram and alloy shifts (Andrews 1965)
{
  ok(Math.abs(W.FEC.A3(0) - 912) < 1e-9 && Math.abs(W.FEC.A3(0.77) - 727) < 1e-9 && Math.abs(W.FEC.Acm(2.11) - 1148) < 1e-9, "Fe–C: A3 912→727 °C at 0.77 % C, Acm reaches 1148 °C at 2.11 % C");
  const a = W.FEC.A3(0.2), b = W.FEC.A3(0.4);
  ok(a > 835 && a < 855 && b > 790 && b < 810, `Fe–C: A3(0.2 % C) = ${a.toFixed(0)} °C, A3(0.4 % C) = ${b.toFixed(0)} °C (textbook ≈ 845 / 800)`);
  const ch = W.chemistry({ C: 0.405, Mn: 0.875, Si: 0.25, Cr: 0.95, Mo: 0.2 });
  ok(Math.abs(ch.Ac1 - (723 - 10.7 * 0.875 + 29.1 * 0.25 + 16.9 * 0.95)) < 1e-9 && Math.abs(ch.CE - (0.405 + 0.875 / 6 + 1.15 / 5)) < 1e-9, `4140: Ac1 ${ch.Ac1.toFixed(0)} °C, Ac3 ${ch.Ac3.toFixed(0)} °C, Ms ${ch.Ms.toFixed(0)} °C, CE ${ch.CE.toFixed(2)}`);
}
// 7. TTT (Li et al. 1998): pearlite nose sits above the bainite nose; Ae3 > Ae1 > Bs; more carbon or alloy pushes curves to longer times
{
  const t = W.tttCurves(steel1045, 7, 0.01, 300), nose = (arr) => arr.reduce((m, p) => (p.t < m.t ? p : m));
  ok(t.temps.Ae3 > t.temps.Ae1 && t.temps.Ae1 > t.temps.Bs, `TTT 1045: Ae3 ${t.temps.Ae3.toFixed(0)} > Ae1 ${t.temps.Ae1.toFixed(0)} > Bs ${t.temps.Bs.toFixed(0)} °C`);
  ok(nose(t.curves.P).T > nose(t.curves.B).T, `TTT 1045: pearlite nose at ${nose(t.curves.P).T} °C above bainite nose at ${nose(t.curves.B).T} °C`);
  const t2 = W.tttCurves({ C: 0.405, Mn: 0.875, Si: 0.25, Cr: 0.95, Mo: 0.2 }, 7, 0.01, 300);
  ok(nose(t2.curves.P).t > nose(t.curves.P).t * 5, `TTT: 4140 pearlite nose ${nose(t2.curves.P).t.toFixed(1)} s is much later than 1045 ${nose(t.curves.P).t.toFixed(1)} s`);
}
// 8. CCT along weld cycles and hardness: faster cooling → more martensite and harder HAZ
{
  const Ms = W.chemistry(steel1045).Ms, res = [];
  for (const Q of [0.5, 1, 2, 3]) {
    const s = W.setup({ ...base, V: 25, I: 200, v: (0.8 * 25 * 200) / (Q * 1000) });
    const cyc = W.thermalCycle(s, "thick", 0.5, 0, 400, 8000).filter((p, k, a) => k >= a.findIndex((q) => q.T === Math.max(...a.map((z) => z.T))));
    const fr = W.coolTransform(steel1045, 7, cyc, Ms), Vr = W.coolingRate(s, "thick", 700) * 3600, hv = W.hazHV(steel1045, fr, Vr);
    res.push({ Q, M: fr.M, hv, t85: W.t85Rosenthal(s).thick });
  }
  ok(res.every((r, k) => k === 0 || (r.M <= res[k - 1].M + 1e-9 && r.hv <= res[k - 1].hv + 1e-9)), "CCT/hardness: martensite and HAZ hardness fall as heat input rises: " + res.map((r) => `Q ${r.Q} → t8/5 ${r.t85.toFixed(1)} s, M ${(100 * r.M).toFixed(0)} %, ${r.hv.toFixed(0)} HV`).join("; "));
  const h = W.maynier(steel1045, 1e5);
  ok(h.M > h.B && h.B > h.FP, `Maynier 1045 at 10⁵ °C/h: M ${h.M.toFixed(0)} > B ${h.B.toFixed(0)} > F+P ${h.FP.toFixed(0)} HV`);
}
// 9. HAZ sub-zones add up
{ const r = W.predict(base); ok(Math.abs(r.zones.cg + r.zones.fg + r.zones.ic - r.haz) < 1e-9, `sub-zones: CG ${r.zones.cg.toFixed(2)} + FG ${r.zones.fg.toFixed(2)} + IC ${r.zones.ic.toFixed(2)} = HAZ ${r.haz.toFixed(2)} mm`); }
console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
