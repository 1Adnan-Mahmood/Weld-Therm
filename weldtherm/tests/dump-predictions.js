// Writes tests/js_predictions.json: WeldTherm's JavaScript predictions for the practice cases and for a
// random set of settings, so the Python notebook can re-derive every number independently and compare.
const fs = require("fs"), path = require("path");
const W = require(path.join(__dirname, "..", "weld-core.js"));
const root = path.join(__dirname, "..");
function csv(file) {
  const [h, ...rows] = fs.readFileSync(path.join(root, file), "utf8").trim().split(/\r?\n/);
  const cols = h.split(",");
  return rows.map((line) => { const out = [], re = /("([^"]|"")*"|[^,]*)(,|$)/g; let m; while ((m = re.exec(line)) && out.length < cols.length) out.push(m[1].replace(/^"|"$/g, "").replace(/""/g, '"')); return Object.fromEntries(cols.map((c, i) => [c, out[i]])); });
}
const cases = csv("data/raw/test_cases.csv"), meas = Object.fromEntries(csv("data/raw/measured_widths.csv").map((r) => [r.case_id, r]));
const mats = Object.fromEntries(csv("data/clean/materials.csv").map((r) => [r.material, r]));
const out = { cases: [], grid: [] };
for (const c of cases) {
  const m = meas[c.case_id], mat = mats[m.material];
  const p = { eta: +m.eta, V: +c.voltage_v, I: +c.current_a, v: +c.speed_mm_s, g: +c.thickness_mm, T0: +c.preheat_c,
    k: +mat.k_w_mk, rhoC: +mat.rho_c_j_m3k, Tm: +mat.t_melt_c, A1: +mat.a1_c, A3: mat.a3_c ? +mat.a3_c : +mat.a1_c + 100 };
  const row = { case_id: c.case_id, p };
  for (const model of ["auto", "thick", "thin"]) { const r = W.predict({ ...p, model }); row[model] = { model: r.model, tau: r.tau, dt: r.dt, fzWidth: r.fzWidth, haz: r.haz, t85: r.t85, t3D: r.t85EN.t3D, t2D: r.t85EN.t2D, rosThick: r.t85Ros.thick, rosThin: r.t85Ros.thin, closedThick: r.closed.thick, closedThin: r.closed.thin, Hnet: r.s.HnetKJmm }; }
  out.cases.push(row);
}
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
for (let i = 0; i < 60; i++) {
  const p = { eta: 0.6 + 0.3 * rnd(), V: 10 + 25 * rnd(), I: 80 + 320 * rnd(), v: 1 + 9 * rnd(), g: 3 + 27 * rnd(), T0: 20 + 180 * rnd(), k: 40, rhoC: 4.5e6, Tm: 1510, A1: 727, A3: 880 };
  const t = W.predict({ ...p, model: "thick" }), n = W.predict({ ...p, model: "thin" });
  out.grid.push({ p, thick: { fz: t.fzWidth, haz: t.haz, zones: t.zones }, thin: { fz: n.fzWidth, haz: n.haz, zones: n.zones }, t3D: t.t85EN.t3D, t2D: t.t85EN.t2D, auto: W.predict(p).model, tau: t.tau });
}
fs.writeFileSync(path.join(__dirname, "js_predictions.json"), JSON.stringify(out, null, 1));
console.log("cases", out.cases.length, "grid", out.grid.length);
