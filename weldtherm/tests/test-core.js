const W = require("../weld-core.js");
let fails = 0;
const check = (msg, cond, v) => { console.log((cond ? "PASS " : "FAIL ") + msg + " (" + v + ")"); if (!cond) fails++; };
const near = (a, b, rel) => Math.abs(a - b) <= rel * Math.abs(b);

// Bessel K0 against tabulated values (Abramowitz & Stegun Table 9.8)
[[0.1, 2.4270690], [1, 0.4210244], [2, 0.1138939], [5, 0.0036911]].forEach(([x, k]) => check(`K0(${x})`, near(W.K0(x), k, 2e-6), W.K0(x).toPrecision(7)));

const brief = { eta: 0.6, V: 12, I: 120, v: 2, g: 20, T0: 25, k: 40, rhoC: 4.5e6, Tm: 1510, A1: 727, A3: 880, model: "thick" };
const s = W.setup(brief);
check("Net heat input = ηVI/v", near(s.Hnet, 0.6 * 12 * 120 / 0.002, 1e-12), (s.HnetKJmm).toFixed(3) + " kJ/mm");

// the numerical t8/5 from the field at the centreline must match the closed form (thick and thin)
for (const model of ["thick", "thin"]) {
  const sp = W.setup({ ...brief, g: model === "thin" ? 3 : 20 });
  const cyc = W.thermalCycle(sp, model, 0.02, 0, 120, 120000);
  const closed = W.t85Rosenthal(sp)[model];
  check(`${model}: t8/5 from the field matches Rosenthal closed form`, near(W.cycleT85(cyc), closed, 0.01), W.cycleT85(cyc).toFixed(2) + " vs " + closed.toFixed(2) + " s");
}

// EN 1011-2: the transition thickness is where 2-D and 3-D agree
const dt = W.transitionThickness(1.0, 20), en = W.t85EN(1.0, 20, dt);
check("EN 1011-2 transition thickness equates t8/5(2-D) and t8/5(3-D)", near(en.t2D, en.t3D, 1e-9), dt.toFixed(2) + " mm");

// peak temperature must reach Tm exactly at the predicted fusion boundary
const P = W.predict(brief);
check("Peak temperature at the fusion boundary = Tm", near(W.peakT(P.s, "thick", P.radii.Tm / 1000).Tp, 1510, 1e-3), P.radii.Tm.toFixed(3) + " mm");
check("Sub-zones add up to the HAZ", near(P.zones.cg + P.zones.fg + P.zones.ic, P.haz, 1e-9), P.haz.toFixed(3) + " mm");

// thick plate: Rosenthal thick-plate peak temperature (Kou eq. for thick plate) gives r at Tp analytically
// Check against the known result: at the peak, R = 2α/v · ... use self-consistency: dT/dξ = 0 at the found ξ
{ const r = 0.002, pk = W.peakT(P.s, "thick", r), h = 1e-7;
  const d = (W.Tthick(P.s, pk.xi + h, r, 0) - W.Tthick(P.s, pk.xi - h, r, 0)) / (2 * h);
  check("Peak search lands where dT/dξ = 0", Math.abs(d) < 1e-3 * pk.Tp / 1e-3, d.toExponential(2)); }

// self-checks from the brief
W.selfChecks(brief).forEach((c) => check("Self-check: " + c.text, c.ok, ""));

// robustness
const z = W.predict({ ...brief, v: 0 }); check("Zero speed gives a warning, not a number", !z.ok && z.errs.some((e) => e.key === "v"), z.errs && z.errs[0].msg);
const mI = W.predict({ ...brief, I: NaN }); check("Missing current is reported", !mI.ok && mI.errs.some((e) => e.key === "I"), mI.errs && mI.errs[0].msg);

// published case: Poorhaydari et al. 2005. Our thick/thin widths should bracket the measured value
// and sit near the paper's own thick/thin predictions.
for (const c of W.PUBLISHED.cases) {
  const b = { ...W.PUBLISHED.base, v: c.v };
  const th = W.predict({ ...b, model: "thick" }), tn = W.predict({ ...b, model: "thin" });
  // 1. the closed forms the authors used reproduce their own predicted widths (checks units and inputs)
  check(`${c.label}: closed-form thick/thin = paper ${c.hazThickPaper} / ${c.hazThinPaper} mm`, near(th.closed.thick, c.hazThickPaper, 0.02) && near(th.closed.thin, c.hazThinPaper, 0.02), th.closed.thick.toFixed(2) + " / " + th.closed.thin.toFixed(2));
  // 2. the exact point-source solution brackets the measured width (thick below, thin above)
  check(`${c.label}: exact thick ${th.haz.toFixed(2)} < measured ${c.hazMeasured} < exact thin ${tn.haz.toFixed(2)} mm`, th.haz < c.hazMeasured && c.hazMeasured < tn.haz, "");
}
// optimizer finds a window and respects its limits
const win = W.window({ ...brief, g: 10, model: "auto" }, { Imin: 80, Imax: 200, vmin: 1, vmax: 6, tMin: 5, tMax: 20, hazMax: 4 }, 9, 9);
check("Optimizer: best cell satisfies every limit", win.best && win.best.t85 >= 5 && win.best.t85 <= 20 && win.best.haz <= 4, win.best ? `${win.best.I} A, ${win.best.v} mm/s` : "none");
const mp = W.minPreheat({ ...brief, g: 10, model: "auto" }, 8);
check("Minimum preheat reaches the target t8/5", mp.ok && (!mp.needed || W.predict({ ...brief, g: 10, model: "auto", T0: mp.T0 }).t85 >= 8 - 1e-6), mp.T0 && mp.T0.toFixed(0) + " °C");
{ // chemistry formulas
  const ch = W.chemistry({ C: 0.16, Mn: 1.4, Si: 0.3, Cr: 0.1, Mo: 0.02, V: 0.01, Ni: 0.1, Cu: 0.15, B: 0 });
  check("Andrews Ac1", near(ch.Ac1, 723 - 10.7 * 1.4 - 16.9 * 0.1 + 29.1 * 0.3 + 16.9 * 0.1, 1e-12), ch.Ac1.toFixed(1));
  check("Andrews Ac3", near(ch.Ac3, 910 - 203 * Math.sqrt(0.16) - 15.2 * 0.1 + 44.7 * 0.3 + 104 * 0.01 + 31.5 * 0.02, 1e-12), ch.Ac3.toFixed(1));
  check("Andrews Ms", near(ch.Ms, 539 - 423 * 0.16 - 30.4 * 1.4 - 12.1 * 0.1 - 17.7 * 0.1 - 7.5 * 0.02, 1e-12), ch.Ms.toFixed(1));
  check("CE(IIW)", near(ch.CE, 0.16 + 1.4 / 6 + (0.1 + 0.02 + 0.01) / 5 + (0.1 + 0.15) / 15, 1e-12), ch.CE.toFixed(3) + " " + ch.band);
  check("Fe–C sketch passes the eutectoid and pure-iron A3", Math.abs(W.FEC.A3(0.77) - 727) < 1e-9 && Math.abs(W.FEC.A3(0) - 912) < 1e-9, "");
}
console.log(fails ? fails + " check(s) failed" : "All checks passed");

// ---- Li et al. (1998) transformation model: sanity checks ----
{
  const W = require("../weld-core.js");
  const plain = { C: 0.4, Mn: 0.8, Si: 0.25 }, cm = { C: 0.405, Mn: 0.70, Si: 0.225, Ni: 1.825, Cr: 0.80, Mo: 0.25 };
  const s01 = W.liS(0.01), x = W.liX(s01);
  console.log((Math.abs(x - 0.01) < 1e-3 ? "PASS" : "FAIL") + " S(X) table inverts (X 0.01 → " + x.toFixed(4) + ")");
  const nose = (c, G) => Math.min(...W.tttCurves(c, G, 0.01, 400).curves.F.map((p) => p.t));
  const n1 = nose(plain, 8), n2 = nose(cm, 8), n3 = nose(plain, 3);
  console.log((n2 > 10 * n1 ? "PASS" : "FAIL") + ` Ni-Cr-Mo steel transforms much later than plain 0.4C (ferrite nose ${n1.toFixed(2)} s vs ${n2.toFixed(1)} s)`);
  console.log((n3 > n1 ? "PASS" : "FAIL") + ` coarse grains (G 3) delay ferrite vs G 8 (${n3.toFixed(2)} vs ${n1.toFixed(2)} s)`);
  const lin = (T0, rate) => { const out = []; for (let t = 0; t <= (T0 - 20) / rate; t += 0.02) out.push({ t, T: T0 - rate * t }); return out; };
  const slow = W.coolTransform(plain, 8, lin(900, 1), 330), fast = W.coolTransform(plain, 8, lin(900, 500), 330);
  console.log((slow.F + slow.P > 0.9 ? "PASS" : "FAIL") + ` 1 °C/s on 0.4C: ferrite + pearlite (F ${slow.F.toFixed(2)}, P ${slow.P.toFixed(2)}, B ${slow.B.toFixed(2)}, M ${slow.M.toFixed(2)})`);
  console.log((fast.M > 0.8 ? "PASS" : "FAIL") + ` 500 °C/s on 0.4C: mostly martensite (M ${fast.M.toFixed(2)})`);
  const sum = slow.F + slow.P + slow.B + slow.M + slow.RA;
  console.log((Math.abs(sum - 1) < 1e-9 ? "PASS" : "FAIL") + " fractions add up to 1");
}

// ---- Maynier hardness ----
{
  const W = require("../weld-core.js"), c = { C: 0.4, Mn: 0.8, Si: 0.25 }, h = W.maynier(c, 1e5);
  console.log((h.M > 550 && h.M < 700 ? "PASS" : "FAIL") + ` 0.4C martensite ≈ ${h.M.toFixed(0)} HV at 10⁵ °C/h`);
  console.log((h.M > h.B && h.B > h.FP ? "PASS" : "FAIL") + ` martensite > bainite > ferrite-pearlite (${h.M.toFixed(0)} > ${h.B.toFixed(0)} > ${h.FP.toFixed(0)} HV)`);
}
