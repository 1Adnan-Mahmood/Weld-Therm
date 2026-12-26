/* WeldHeat core: Rosenthal moving point source, HAZ prediction, t8/5 and procedure window.
   Pure functions, no DOM. Works in the browser (window.WeldCore) and in Node (module.exports).
   Units at the interface: V, A, mm, mm/s, °C. Internally SI (m, s, W, J). */
(function (root) {
  "use strict";

  // ---------- material and process data ----------
  // Steel properties: Kou, Welding Metallurgy, 2nd ed., Ch. 2 (as given in the Group 3 brief).
  const MATERIALS = [
    { id: "mild", name: "Low-carbon / mild steel", k: 40, rhoC: 4.5e6, Tm: 1510, A1: 727, A3: 880, src: "Kou (2003) Ch. 2; A1 727 °C, A3 taken mid-range of 850–910 °C" },
    { id: "custom", name: "Other (enter properties)", k: NaN, rhoC: NaN, Tm: NaN, A1: NaN, A3: NaN, src: "user" },
  ];
  // Arc (thermal) efficiency. GTAW 0.6 and SMAW 0.8 from the brief; GMAW 0.8 and SAW 1.0 are the
  // EN 1011-2 thermal-efficiency factors commonly quoted for these processes.
  // η: EN 1011-1/-2 thermal efficiency factor k. typ: illustrative starting settings for a single bead on
  // plate (not a WPS). iso: ISO 4063 process number.
  const PROCESSES = [
    { id: "gtaw", name: "GTAW (TIG)", iso: 141, eta: 0.6, typ: { V: 12, I: 120, v: 2 }, filler: "optional rod, added by hand", shield: "argon",
      char: "Low, steady heat from a tungsten arc. Narrow HAZ, slow travel, fast cooling on thick plate." },
    { id: "smaw", name: "SMAW (MMA)", iso: 111, eta: 0.8, typ: { V: 24, I: 150, v: 2.5 }, filler: "coated electrode", shield: "flux coating (slag + gas)",
      char: "Moderate heat, slow travel. Basic electrodes keep hydrogen low; rutile ones don't, which matters when t₈/₅ is short." },
    { id: "gmaw", name: "GMAW (MIG/MAG)", iso: 135, eta: 0.8, typ: { V: 26, I: 220, v: 6 }, filler: "solid wire, fed continuously", shield: "Ar–CO₂ mix",
      char: "Higher current but fast travel, so the heat input per mm stays moderate. Low hydrogen." },
    { id: "fcaw", name: "FCAW", iso: 136, eta: 0.8, typ: { V: 27, I: 230, v: 5 }, filler: "flux-cored wire", shield: "gas or self-shielded",
      char: "Like MAG with a flux core: higher deposition, slightly more heat per mm." },
    { id: "saw", name: "SAW", iso: 121, eta: 1.0, typ: { V: 32, I: 500, v: 8 }, filler: "wire under granular flux", shield: "flux blanket",
      char: "High current, flux keeps all the heat in. Large heat input, wide HAZ, slow cooling: coarse-grained HAZ toughness is the concern." },
    { id: "paw", name: "Plasma (PAW)", iso: 15, eta: 0.6, typ: { V: 25, I: 160, v: 4 }, filler: "optional", shield: "argon plasma + shield gas",
      char: "Constricted arc, keyhole mode possible. Rosenthal treats it as a point or line source, so deep keyholes are only approximated." },
    { id: "custom", name: "Other", iso: null, eta: NaN, typ: null, filler: "–", shield: "–", char: "Type your own η, for example a measured arc efficiency." },
  ];
  const CG_LIMIT = 1100; // °C, coarse-grained HAZ above this (brief, section 3)

  // ---------- modified Bessel function K0 (Abramowitz & Stegun 9.8.1, 9.8.5, 9.8.6) ----------
  function I0(x) { const t = (x / 3.75) ** 2; return 1 + t * (3.5156229 + t * (3.0899424 + t * (1.2067492 + t * (0.2659732 + t * (0.0360768 + t * 0.0045813))))); }
  // returns { m, e } with K0(x) = m · exp(e), so a large exp(+vξ/2α) elsewhere can be combined without overflow
  function K0parts(x) {
    if (x <= 2) { const t = (x / 2) ** 2; return { m: -Math.log(x / 2) * I0(x) + (-0.57721566 + t * (0.42278420 + t * (0.23069756 + t * (0.03488590 + t * (0.00262698 + t * (0.00010750 + t * 0.0000074)))))), e: 0 }; }
    const u = 2 / x;
    return { m: (1 / Math.sqrt(x)) * (1.25331414 + u * (-0.07832358 + u * (0.02189568 + u * (-0.01062446 + u * (0.00587872 + u * (-0.0025154 + u * 0.00053208)))))), e: -x };
  }
  const K0 = (x) => { const p = K0parts(x); return p.m * Math.exp(p.e); };

  // ---------- parameters ----------
  function setup(p) {
    const errs = [];
    const need = (key, label, test, msg) => { if (!isFinite(p[key])) errs.push({ key, msg: `${label} is missing.` }); else if (!test(p[key])) errs.push({ key, msg }); };
    need("eta", "Arc efficiency η", (x) => x > 0 && x <= 1, "Arc efficiency must be between 0 and 1.");
    need("V", "Voltage", (x) => x > 0, "Voltage must be above 0 V.");
    need("I", "Current", (x) => x > 0, "Current must be above 0 A.");
    need("v", "Travel speed", (x) => x > 0, "Travel speed must be above 0 mm/s: a stationary arc has no steady-state Rosenthal solution.");
    need("g", "Plate thickness", (x) => x > 0, "Plate thickness must be above 0 mm.");
    need("T0", "Preheat", (x) => x > -50 && x < 700, "Preheat/initial temperature must be between −50 and 700 °C.");
    need("k", "Conductivity k", (x) => x > 0, "Thermal conductivity must be above 0.");
    need("rhoC", "Heat capacity ρC", (x) => x > 0, "Volumetric heat capacity must be above 0.");
    need("Tm", "Melting point", (x) => x > (p.T0 || 0), "Melting point must be above the preheat.");
    if (isFinite(p.A1) && isFinite(p.A3) && !(p.A1 < p.A3 && p.A3 < CG_LIMIT && CG_LIMIT < p.Tm)) errs.push({ key: "A3", msg: `Transformation temperatures must rise in order: A₁ < A₃ < ${CG_LIMIT} °C < Tm.` });
    if (isFinite(p.T0) && isFinite(p.A1) && p.T0 >= p.A1) errs.push({ key: "T0", msg: "Preheat must be below A₁, or no HAZ boundary exists." });
    if (errs.length) return { ok: false, errs };
    const q = p.eta * p.V * p.I;              // W, net arc power
    const v = p.v / 1000;                     // m/s
    const g = p.g / 1000;                     // m
    const alpha = p.k / p.rhoC;               // m²/s
    const Hnet = q / v;                       // J/m
    return { ok: true, ...p, q, vS: v, gS: g, alpha, Hnet, Hgross: (p.V * p.I) / v, HnetKJmm: Hnet / 1e6, HgrossKJmm: (p.V * p.I) / v / 1e6 };
  }

  // ---------- Rosenthal temperature fields (ξ along travel, positive ahead of the arc) ----------
  function Tthick(s, xi, y, z) { const R = Math.sqrt(xi * xi + y * y + (z || 0) * (z || 0)) || 1e-9; return s.T0 + (s.q / (2 * Math.PI * s.k * R)) * Math.exp((-s.vS * (R + xi)) / (2 * s.alpha)); }
  function Tthin(s, xi, y) {
    const r = Math.hypot(xi, y) || 1e-9, kp = K0parts((s.vS * r) / (2 * s.alpha));
    return s.T0 + (s.q / (2 * Math.PI * s.k * s.gS)) * kp.m * Math.exp(kp.e - (s.vS * xi) / (2 * s.alpha));
  }
  const field = (s, model) => (model === "thin" ? (xi, y) => Tthin(s, xi, y) : (xi, y) => Tthick(s, xi, y, 0));

  // ---------- peak temperature at a distance r from the weld line ----------
  // Thick plate: r is the radial distance (surface or depth, the point source is symmetric).
  // Thin plate: r is the lateral distance y. The peak is found by maximising T over ξ.
  function peakT(s, model, r) {
    const f = (xi) => (model === "thin" ? Tthin(s, xi, r) : Tthick(s, xi, r, 0));
    // the peak arrives behind the arc (ξ < 0) at a distance that grows with r; scan log-spaced, then refine
    let best = -Infinity, bx = 0;
    const L = s.alpha / s.vS;
    for (let k = 0; k <= 160; k++) { const xi = -L * Math.pow(10, -6 + (k / 160) * 9); const t = f(xi); if (t > best) { best = t; bx = xi; } }
    for (const xi of [0, r * 0.1, -r * 0.1]) { const t = f(xi); if (t > best) { best = t; bx = xi; } }
    let a = bx * 3 - 1e-6, b = bx / 3 + 1e-6; if (a > b) [a, b] = [b, a];
    const gr = 0.6180339887; let c = b - gr * (b - a), d = a + gr * (b - a), fc = f(c), fd = f(d);
    for (let k = 0; k < 80; k++) { if (fc > fd) { b = d; d = c; fd = fc; c = b - gr * (b - a); fc = f(c); } else { a = c; c = d; fc = fd; d = a + gr * (b - a); fd = f(d); } }
    const xm = (a + b) / 2, tm = f(xm);
    return tm > best ? { Tp: tm, xi: xm } : { Tp: best, xi: bx };
  }
  // distance (m) at which the peak temperature equals Tc (peak temperature falls with distance)
  function distanceAt(s, model, Tc) {
    let lo = 1e-7, hi = 0.5;
    if (peakT(s, model, lo).Tp < Tc) return 0;
    if (peakT(s, model, hi).Tp > Tc) return Infinity;
    for (let k = 0; k < 70; k++) { const mid = Math.sqrt(lo * hi); if (peakT(s, model, mid).Tp > Tc) lo = mid; else hi = mid; }
    return Math.sqrt(lo * hi);
  }

  // ---------- thick or thin: EN 1011-2 transition thickness and Kou's relative thickness ----------
  // Transition thickness: the plate thickness at which the EN 1011-2 2-D and 3-D t8/5 formulas agree.
  function transitionThickness(QkJmm, T0) {
    const a = 1 / (500 - T0), b = 1 / (800 - T0);
    return Math.sqrt(((4300 - 4.3 * T0) * 1e5 * QkJmm * (a + b)) / (6700 - 5 * T0));   // mm
  }
  // Relative plate thickness τ = g·√(ρC (Tc − T0) / Hnet) (Kou; thin < 0.6, thick > 0.9), at Tc = 550 °C
  function relativeThickness(s, Tc) { return s.gS * Math.sqrt((s.rhoC * ((Tc || 550) - s.T0)) / s.Hnet); }
  function chooseModel(s, choice) {
    const dt = transitionThickness(s.HnetKJmm, s.T0), tau = relativeThickness(s, 550);
    const auto = s.g >= dt ? "thick" : "thin";
    const model = choice === "thick" || choice === "thin" ? choice : auto;
    return { model, auto, dt, tau, band: tau < 0.6 ? "thin" : tau > 0.9 ? "thick" : "intermediate", forced: model !== auto };
  }

  // ---------- t8/5 and cooling rates ----------
  // EN 1011-2 Annex D (Q in kJ/mm, d in mm), shape factor 1 (bead on plate)
  function t85EN(QkJmm, T0, d) {
    const a = 1 / (500 - T0), b = 1 / (800 - T0);
    return { t3D: (6700 - 5 * T0) * QkJmm * (a - b), t2D: (4300 - 4.3 * T0) * 1e5 * (QkJmm * QkJmm) / (d * d) * (a * a - b * b) };
  }
  // Rosenthal centreline cooling time between 800 and 500 °C (Kou Ch. 2)
  function t85Rosenthal(s) {
    const a = 1 / (500 - s.T0), b = 1 / (800 - s.T0);
    return { thick: (s.Hnet / (2 * Math.PI * s.k)) * (a - b), thin: (s.Hnet * s.Hnet / (4 * Math.PI * s.k * s.rhoC * s.gS * s.gS)) * (a * a - b * b) };
  }
  // Centreline cooling rate at temperature T (°C/s)
  function coolingRate(s, model, T) {
    return model === "thin" ? 2 * Math.PI * s.k * s.rhoC * (s.gS / s.Hnet) ** 2 * (T - s.T0) ** 3 : (2 * Math.PI * s.k * (T - s.T0) ** 2) / s.Hnet;
  }
  // Adams thin-plate peak temperature: 1/(Tp − T0) = 4.13 ρC g Y / Hnet + 1/(Tm − T0), Y from the fusion boundary
  function adamsThinY(s, Tp) { return ((1 / (Tp - s.T0) - 1 / (s.Tm - s.T0)) * s.Hnet) / (4.13 * s.rhoC * s.gS); }

  // Closed-form HAZ widths used by Poorhaydari et al. (2005): thick plate from Rosenthal's far-field peak
  // temperature, Tp − T0 = (2 / πe) · Hnet / (ρC r²); thin plate from Adams. Both measured from the fusion side.
  function closedFormHAZ(s, Tin, Tout) {
    const rThick = (T) => Math.sqrt((2 * s.Hnet) / (Math.PI * Math.E * s.rhoC * (T - s.T0)));
    return { thick: (rThick(Tout) - rThick(Tin)) * 1000, thin: adamsThinY(s, Tout) * 1000 };
  }
  // Weighting factor for plates of intermediate thickness (Poorhaydari et al. 2005, Eqs. 19–20):
  // F = (W_measured − W_thick) / (W_thin − W_thick); t8/5 = t_thick + F (t_thin − t_thick)
  function weightingFactor(Wmeas, Wthick, Wthin, tThick, tThin) {
    const F = (Wmeas - Wthick) / (Wthin - Wthick);
    return { F, t85: tThick + F * (tThin - tThick), inRange: F >= 0 && F <= 1 };
  }

  // ---------- full prediction ----------
  function predict(p) {
    const s = setup(p); if (!s.ok) return s;
    const m = chooseModel(s, p.model);
    const dist = (T) => distanceAt(s, m.model, T);
    const rTm = dist(s.Tm), rCG = dist(CG_LIMIT), rA3 = dist(s.A3), rA1 = dist(s.A1);
    const en = t85EN(s.HnetKJmm, s.T0, s.g), ro = t85Rosenthal(s);
    const t85 = m.model === "thin" ? en.t2D : en.t3D;
    const warns = [];
    if (m.model === "thin" && rA1 * 1000 > 0 && m.band !== "thin") warns.push("Plate is in the intermediate range (0.6 < τ < 0.9): neither thick- nor thin-plate solution is exact; real widths usually fall between the two.");
    if (m.model === "thick" && m.band === "intermediate") warns.push("Plate is in the intermediate range (0.6 < τ < 0.9): real widths usually fall between the thick- and thin-plate values.");
    if (m.model === "thick" && rTm * 1000 > s.g) warns.push("The predicted fusion zone is deeper than the plate: full penetration, so the thick-plate model does not apply.");
    if (m.forced) warns.push(`Model forced to ${m.model}; the thickness rule would choose ${m.auto}.`);
    return {
      ok: true, s, ...m,
      fzHalf: rTm * 1000, fzWidth: 2 * rTm * 1000,
      haz: (rA1 - rTm) * 1000, hazTotal: 2 * (rA1 - rTm) * 1000,
      zones: { cg: (rCG - rTm) * 1000, fg: (rA3 - rCG) * 1000, ic: (rA1 - rA3) * 1000 },
      radii: { Tm: rTm * 1000, CG: rCG * 1000, A3: rA3 * 1000, A1: rA1 * 1000 },
      t85, t85EN: en, t85Ros: ro, cr550: coolingRate(s, m.model, 550),
      closed: closedFormHAZ(s, s.Tm, s.A1),
      warns,
    };
  }

  // thermal cycle at distance r (mm) from the weld line: time measured from the moment the arc passes
  function thermalCycle(s, model, rmm, tFrom, tTo, n) {
    const r = rmm / 1000, out = [];
    for (let k = 0; k <= n; k++) { const t = tFrom + ((tTo - tFrom) * k) / n; out.push({ t, T: model === "thin" ? Tthin(s, -s.vS * t, r) : Tthick(s, -s.vS * t, r, 0) }); }
    return out;
  }
  // time spent between 800 and 500 °C on a cycle (numerical; used to check the closed forms)
  function cycleT85(cycle) {
    let t8 = NaN, t5 = NaN, peaked = false;
    for (let k = 1; k < cycle.length; k++) {
      const a = cycle[k - 1], b = cycle[k];
      if (b.T < a.T) peaked = true;
      if (peaked && a.T >= 800 && b.T < 800 && isNaN(t8)) t8 = a.t + ((a.T - 800) / (a.T - b.T)) * (b.t - a.t);
      if (peaked && a.T >= 500 && b.T < 500 && isNaN(t5)) t5 = a.t + ((a.T - 500) / (a.T - b.T)) * (b.t - a.t);
    }
    return t5 - t8;
  }

  // ---------- procedure window ----------
  // grid over current (A) and travel speed (mm/s) at fixed voltage; feasible if t8/5 is in [tMin, tMax],
  // HAZ (one side) ≤ hazMax and fusion zone ≥ fzMin
  function window(p, lim, nI, nv) {
    const cells = [], I0 = lim.Imin, I1 = lim.Imax, v0 = lim.vmin, v1 = lim.vmax;
    let best = null;
    for (let i = 0; i < nI; i++) for (let j = 0; j < nv; j++) {
      const I = I0 + ((I1 - I0) * i) / (nI - 1), v = v0 + ((v1 - v0) * j) / (nv - 1);
      const r = predict({ ...p, I, v });
      if (!r.ok) continue;
      const ok = r.t85 >= lim.tMin && r.t85 <= lim.tMax && r.haz <= lim.hazMax && r.fzWidth >= (lim.fzMin || 0);
      const c = { I, v, ok, t85: r.t85, haz: r.haz, fz: r.fzWidth, Q: r.s.HnetKJmm };
      cells.push(c);
      if (ok && (!best || c.v > best.v + 1e-9 || (Math.abs(c.v - best.v) < 1e-9 && c.Q < best.Q))) best = c;   // fastest feasible, then least heat
    }
    return { cells, best, nI, nv };
  }
  // lowest preheat (°C) that brings t8/5 up to tMin with the other parameters fixed
  function minPreheat(p, tMin) {
    const at = (T0) => predict({ ...p, T0 });
    const r0 = at(p.T0); if (!r0.ok) return { ok: false };
    if (r0.t85 >= tMin) return { ok: true, T0: p.T0, needed: false };
    let lo = p.T0, hi = Math.min(400, (p.A1 || 727) - 50);
    if (!(at(hi).t85 >= tMin)) return { ok: true, T0: NaN, needed: true, beyond: hi };
    for (let k = 0; k < 40; k++) { const mid = (lo + hi) / 2; if (at(mid).t85 >= tMin) hi = mid; else lo = mid; }
    return { ok: true, T0: hi, needed: true };
  }

  // ---------- self-checks (brief, section 5 v) ----------
  function selfChecks(p) {
    const base = predict(p); if (!base.ok) return [];
    const dbl = predict({ ...p, I: p.I * 2 }), hot = predict({ ...p, T0: p.T0 + 100 });
    const f = field(base.s, base.model), xi = -0.004, y = 0.003;
    const sym = Math.abs(f(xi, y) - f(xi, -y)) < 1e-9 * f(xi, y);
    const mono = [0.5, 1, 2, 4].map((mm) => peakT(base.s, base.model, mm / 1000).Tp).every((t, k, a) => k === 0 || t < a[k - 1]);
    return [
      { ok: dbl.ok && dbl.haz > base.haz, text: `Doubling the current widens the HAZ (${base.haz.toFixed(2)} → ${dbl.ok ? dbl.haz.toFixed(2) : "–"} mm)` },
      { ok: hot.ok && hot.t85 > base.t85, text: `100 °C more preheat lengthens t8/5 (${base.t85.toFixed(1)} → ${hot.ok ? hot.t85.toFixed(1) : "–"} s)` },
      { ok: sym, text: "Isotherms are symmetric about the weld line: T(ξ, +y) = T(ξ, −y)" },
      { ok: mono, text: "Peak temperature falls steadily with distance from the weld line" },
    ];
  }

  // ---------- steel chemistry (wt %) ----------
  // Andrews (1965), J. Iron Steel Inst. 203: Ac1, Ac3 and the linear Ms formula.
  // IIW carbon equivalent (Dearden & O'Neill, adopted 1967) and Ito–Bessyo Pcm.
  function chemistry(c) {
    const z = (k) => (isFinite(c[k]) ? c[k] : 0), C = z("C");
    const Ac1 = 723 - 10.7 * z("Mn") - 16.9 * z("Ni") + 29.1 * z("Si") + 16.9 * z("Cr");
    const Ac3 = 910 - 203 * Math.sqrt(Math.max(C, 0)) - 15.2 * z("Ni") + 44.7 * z("Si") + 104 * z("V") + 31.5 * z("Mo");
    const Ms = 539 - 423 * C - 30.4 * z("Mn") - 12.1 * z("Cr") - 17.7 * z("Ni") - 7.5 * z("Mo");
    const CE = C + z("Mn") / 6 + (z("Cr") + z("Mo") + z("V")) / 5 + (z("Ni") + z("Cu")) / 15;
    const Pcm = C + z("Si") / 30 + (z("Mn") + z("Cu") + z("Cr")) / 20 + z("Ni") / 60 + z("Mo") / 15 + z("V") / 10 + 5 * z("B");
    // weldability bands for CE(IIW) as commonly tabulated (≤0.35 excellent … >0.50 poor)
    const band = CE <= 0.35 ? "excellent" : CE <= 0.40 ? "very good" : CE <= 0.45 ? "good" : CE <= 0.50 ? "fair" : "poor";
    return { Ac1, Ac3, Ms, CE, Pcm, band };
  }
  // Schematic Fe–Fe3C steel corner (wt % C, °C) for drawing: textbook invariant points
  // (A3 at 912 °C for pure iron, eutectoid 0.77 % C / 727 °C, Acm to 2.11 % C at 1148 °C, peritectic 1495 °C).
  const FEC = {
    A3: (C) => 912 - (912 - 727) * Math.pow(Math.min(C, 0.77) / 0.77, 0.75),
    Acm: (C) => 727 + ((1148 - 727) * (C - 0.77)) / (2.11 - 0.77),
    solidus: (C) => (C <= 0.17 ? 1538 - (1538 - 1495) * (C / 0.17) : 1495 - ((1495 - 1148) * (C - 0.17)) / (2.11 - 0.17)),
    liquidus: (C) => (C <= 0.53 ? 1538 - (1538 - 1495) * (C / 0.53) : 1495 - ((1495 - 1148) * (C - 0.53)) / (4.3 - 0.53)),
  };
  // which HAZ region a peak temperature falls in
  function zoneOf(Tp, s) { return Tp >= s.Tm ? "fz" : Tp >= CG_LIMIT ? "cg" : Tp >= s.A3 ? "fg" : Tp >= s.A1 ? "ic" : "sc"; }

  // ---------- published example ----------
  // Poorhaydari, Patchett & Ivey, Welding Journal, October 2005 research supplement, p. 149-s:
  // autogenous GTAW (DCEN), 12.2 V, 150 A, η = 0.75, 8 mm Grade 690 microalloyed steel, T0 = 25 °C.
  // HAZ width = r(A1 = 695 °C) − r(Ts = 1500 °C), measured below the centreline.
  const PUBLISHED = {
    source: "Poorhaydari, Patchett & Ivey (2005), Welding Journal, Oct. 2005 suppl., 149-s",
    url: "https://s3.us-east-1.amazonaws.com/WJ-www.aws.org/supplement/WJ_2005_10_s149.pdf",
    base: { process: "custom", eta: 0.75, V: 12.2, I: 150, g: 8, T0: 25, k: 41, rhoC: 4.5e6, Tm: 1500, A1: 695, A3: 880 },
    cases: [
      { id: "P1", label: "0.5 kJ/mm", v: 3.66, hazMeasured: 1.86, hazThickPaper: 1.76, hazThinPaper: 2.05, t85Measured: 1.8 },
      { id: "P2", label: "1.5 kJ/mm", v: 1.22, hazMeasured: 4.80, hazThickPaper: 3.05, hazThinPaper: 6.16, t85Measured: 17.2 },
      { id: "P3", label: "2.5 kJ/mm", v: 0.732, hazMeasured: 7.40, hazThickPaper: 3.93, hazThinPaper: 10.27, t85Measured: 37.7, note: "measured width extrapolated by the authors (HAZ reaches the plate bottom)" },
    ],
  };


  // ---------- practice cases from open-access papers (same rows as data/raw/test_cases.csv + measured_widths.csv) ----------
  const PRACTICE = [
    { id: "P1", src: "Poorhaydari et al. 2005, Table 2", proc: "GTAW, Grade 690, 8 mm", p: { eta: 0.75, V: 12.2, I: 150, v: 3.66, g: 8, T0: 25, k: 41, rhoC: 4.5e6, Tm: 1500, A1: 695, A3: 880 }, haz: 1.86, fz: NaN },
    { id: "P2", src: "Poorhaydari et al. 2005, Table 2", proc: "GTAW, Grade 690, 8 mm", p: { eta: 0.75, V: 12.2, I: 150, v: 1.22, g: 8, T0: 25, k: 41, rhoC: 4.5e6, Tm: 1500, A1: 695, A3: 880 }, haz: 4.80, fz: NaN },
    { id: "P3", src: "Poorhaydari et al. 2005, Table 2 (estimated)", proc: "GTAW, Grade 690, 8 mm", p: { eta: 0.75, V: 12.2, I: 150, v: 0.732, g: 8, T0: 25, k: 41, rhoC: 4.5e6, Tm: 1500, A1: 695, A3: 880 }, haz: 7.40, fz: NaN },
    { id: "M2", src: "Thakar et al. 2023, Table 6", proc: "GMAW, S690QL, 12 mm", p: { eta: 0.8, V: 25, I: 200, v: 3.333, g: 12, T0: 25, k: 40, rhoC: 4.5e6, Tm: 1510, A1: 727, A3: 880 }, haz: 1.688, fz: 8.981 },
    { id: "M10", src: "Thakar et al. 2023, Table 6", proc: "GMAW, S690QL, 12 mm", p: { eta: 0.8, V: 25, I: 220, v: 3.333, g: 12, T0: 25, k: 40, rhoC: 4.5e6, Tm: 1510, A1: 727, A3: 880 }, haz: 2.213, fz: 9.599 },
    { id: "MM0", src: "Mamat et al. 2022, Table 4 (plasma current 0 A)", proc: "MIG, SPCC sheet, 4 mm", p: { eta: 0.8, V: 25, I: 200, v: 8.333, g: 4, T0: 25, k: 40, rhoC: 4.5e6, Tm: 1510, A1: 727, A3: 880 }, haz: 3.5, fz: 9.6 },
    { id: "SAW1", src: "CWB Group, representative SAW (plate thickness assumed)", proc: "SAW, carbon steel, 25 mm", p: { eta: 1.0, V: 28, I: 600, v: 5.1, g: 25, T0: 25, k: 40, rhoC: 4.5e6, Tm: 1510, A1: 727, A3: 880 }, haz: 3.1, fz: NaN },
    { id: "M8", src: "Thakar et al. 2023, Table 6", proc: "GMAW, S690QL, 12 mm", p: { eta: 0.8, V: 27, I: 240, v: 3.333, g: 12, T0: 25, k: 40, rhoC: 4.5e6, Tm: 1510, A1: 727, A3: 880 }, haz: 2.619, fz: 11.466 },
  ];

  // ---- Austenite decomposition: Li, Niebuhr, Meekisho & Atteridge (1998) model ----
  // tau = Xc / (2^(nG·G) · ΔT^m · exp(−Q/RT)) · S(X), Q = 115 060 J/mol; ΔT from Ae3 (ferrite), Ae1 (pearlite), Bs (bainite).
  // Compositions in wt %, temperatures in °C, times in s. G = ASTM grain size number.
  const LI_Q = 115060, LI_R = 8.314;
  function liTemps(c) {
    const z = (k) => (isFinite(c[k]) ? c[k] : 0);
    return {
      Ae3: (1570 - 323 * z("C") - 25 * z("Mn") + 80 * z("Si") - 32 * z("Ni") - 3 * z("Cr") - 32) * 5 / 9,
      Ae1: (1333 - 25 * z("Mn") + 40 * z("Si") - 26 * z("Ni") + 42 * z("Cr") - 32) * 5 / 9,
      Bs: 637 - 58 * z("C") - 35 * z("Mn") - 15 * z("Ni") - 34 * z("Cr") - 41 * z("Mo"),
    };
  }
  function liCoef(c) {
    const z = (k) => (isFinite(c[k]) ? c[k] : 0);
    return {
      F: Math.exp(1.0 + 6.31 * z("C") + 1.78 * z("Mn") + 0.31 * z("Si") + 1.12 * z("Ni") + 2.70 * z("Cr") + 4.06 * z("Mo")),
      P: Math.exp(-4.25 + 4.12 * z("C") + 4.36 * z("Mn") + 0.44 * z("Si") + 1.71 * z("Ni") + 3.33 * z("Cr") + 5.19 * Math.sqrt(z("Mo"))),
      B: Math.exp(-10.23 + 10.18 * z("C") + 0.85 * z("Mn") + 0.55 * z("Ni") + 0.90 * z("Cr") + 0.36 * z("Mo")),
    };
  }
  // S(X) = ∫0^X dx / (x^(0.4(1−x)) (1−x)^(0.4x)), tabulated once (substitution x = u^(1/0.6) near 0)
  const S_TAB = (() => {
    const N = 2000, xs = [0], ss = [0]; let acc = 0, xPrev = 0;
    for (let k = 1; k <= N; k++) {
      const x = Math.pow(k / N, 2.5) * 0.9999;
      const f = (q) => 1 / (Math.pow(q, 0.4 * (1 - q)) * Math.pow(1 - q, 0.4 * q));
      const xm = (x + xPrev) / 2; acc += (x - xPrev) * (xPrev === 0 ? (Math.pow(x, 0.6) / 0.6) / x : (f(xPrev) + 4 * f(xm) + f(x)) / 6);
      xs.push(x); ss.push(acc); xPrev = x;
    }
    return { xs, ss };
  })();
  function liS(X) { const { xs, ss } = S_TAB; let lo = 0, hi = xs.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (xs[m] < X) lo = m; else hi = m; } const t = (X - xs[lo]) / (xs[hi] - xs[lo] || 1); return ss[lo] + t * (ss[hi] - ss[lo]); }
  function liX(Sv) { const { xs, ss } = S_TAB; if (Sv <= 0) return 0; if (Sv >= ss[ss.length - 1]) return xs[xs.length - 1]; let lo = 0, hi = ss.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (ss[m] < Sv) lo = m; else hi = m; } const t = (Sv - ss[lo]) / (ss[hi] - ss[lo] || 1); return xs[lo] + t * (xs[hi] - xs[lo]); }
  // rate constants k(T) [1/s] so that dS/dt = k(T)
  function liK(c, G, T, tp, temps, coef) {
    temps = temps || liTemps(c); coef = coef || liCoef(c);
    const ar = Math.exp(-LI_Q / (LI_R * (T + 273.15)));
    if (tp === "F") { const d = temps.Ae3 - T; return d > 0 ? (Math.pow(2, 0.41 * G) * d * d * d * ar) / coef.F : 0; }
    if (tp === "P") { const d = temps.Ae1 - T; return d > 0 ? (Math.pow(2, 0.32 * G) * d * d * d * ar) / coef.P : 0; }
    const d = temps.Bs - T; return d > 0 ? (Math.pow(2, 0.29 * G) * d * d * ar) / coef.B : 0;
  }
  // isothermal (TTT) curves: time to reach fraction X of each reaction
  function tttCurves(c, G, X, Tlow) {
    const temps = liTemps(c), coef = liCoef(c), Sx = liS(X), out = { F: [], P: [], B: [] };
    for (let T = temps.Ae3 - 2; T >= Tlow; T -= 4) {
      ["F", "P", "B"].forEach((tp) => { const top = tp === "F" ? temps.Ae3 : tp === "P" ? temps.Ae1 : temps.Bs; if (T < top - 1) { const k = liK(c, G, T, tp, temps, coef); if (k > 0) out[tp].push({ T, t: Sx / k }); } });
    }
    return { temps, curves: out };
  }
  // continuous cooling by additivity along a cooling curve [{t, T}] that starts at or after the peak.
  // Ferrite (below Ae3, lever-capped above Ae1, growing alongside pearlite), pearlite (Ae1→Bs), bainite (Bs→Ms) on the austenite left,
  // martensite below Ms by Koistinen–Marburger (1959): f = 1 − exp(−0.011 (Ms − T)).
  function coolTransform(c, G, curve, Ms) {
    const temps = liTemps(c), coef = liCoef(c), C = isFinite(c.C) ? c.C : 0;
    const fFmax = Math.max(0, Math.min(1, (0.77 - C) / (0.77 - 0.02)));
    let SF = 0, SP = 0, SB = 0, XF = 0, XP = 0, XB = 0, F = 0, P = 0, B = 0, starts = {};
    for (let k = 1; k < curve.length; k++) {
      const a = curve[k - 1], b = curve[k], dt = b.t - a.t, T = (a.T + b.T) / 2; if (dt <= 0) continue;
      let Aus = 1 - F - P - B;
      // ferrite grows below Ae3 (capped by the lever rule above Ae1, by its full equilibrium amount below), alongside pearlite
      if (T < temps.Ae3 && T >= temps.Bs && fFmax > 0 && Aus > 0) {
        SF += liK(c, G, T, "F", temps, coef) * dt;
        const lever = T >= temps.Ae1 ? Math.min(1, (temps.Ae3 - T) / Math.max(1, temps.Ae3 - temps.Ae1)) : 1;
        const XFn = Math.max(XF, Math.min(liX(SF), lever)), dF = Math.min((XFn - XF) * fFmax, Aus); XF = XFn; F += dF; Aus -= dF;
        if (!starts.F && XF >= 0.01) starts.F = { t: b.t, T };
      }
      // pearlite below Ae1 takes a share of the austenite left
      if (T < temps.Ae1 && T >= temps.Bs && Aus > 0) {
        SP += liK(c, G, T, "P", temps, coef) * dt; const XPn = liX(SP), dP = XPn > XP ? ((XPn - XP) / Math.max(1e-9, 1 - XP)) * Aus : 0; XP = XPn; P += dP; Aus -= dP;
        if (!starts.P && XP >= 0.01) starts.P = { t: b.t, T };
      }
      if (T < temps.Bs && T >= Ms && Aus > 0) {
        SB += liK(c, G, T, "B", temps, coef) * dt; const XBn = liX(SB), dB = XBn > XB ? ((XBn - XB) / Math.max(1e-9, 1 - XB)) * Aus : 0; XB = XBn; B += dB;
        if (!starts.B && XB >= 0.01) starts.B = { t: b.t, T };
      }
      if (T < Ms) break;
    }
    const rest = Math.max(0, 1 - F - P - B), fKM = Ms > 25 ? 1 - Math.exp(-0.011 * (Ms - 25)) : 0;
    return { F, P, B, M: rest * fKM, RA: rest * (1 - fKM), starts, temps };
  }

  // ---- Hardness of each product (Maynier, Jungmann & Dollet 1978); Vr = cooling rate at 700 °C in °C/h ----
  function maynier(c, Vr) {
    const z = (k) => (isFinite(c[k]) ? c[k] : 0), L = Math.log10(Math.max(1, Vr));
    return {
      M: 127 + 949 * z("C") + 27 * z("Si") + 11 * z("Mn") + 8 * z("Ni") + 16 * z("Cr") + 21 * L,
      B: -323 + 185 * z("C") + 330 * z("Si") + 153 * z("Mn") + 65 * z("Ni") + 144 * z("Cr") + 191 * z("Mo") + L * (89 + 53 * z("C") - 55 * z("Si") - 22 * z("Mn") - 10 * z("Ni") - 20 * z("Cr") - 33 * z("Mo")),
      FP: 42 + 223 * z("C") + 53 * z("Si") + 30 * z("Mn") + 12.6 * z("Ni") + 7 * z("Cr") + 19 * z("Mo") + L * (10 - 19 * z("Si") + 4 * z("Ni") + 8 * z("Cr") + 130 * z("V")),
    };
  }
  // rule of mixtures over the predicted fractions (retained austenite counted with ferrite–pearlite)
  function hazHV(c, fr, Vr) { const h = maynier(c, Vr); return fr.M * h.M + fr.B * h.B + (fr.F + fr.P + (fr.RA || 0)) * h.FP; }
  const api = { maynier, hazHV, liTemps, liCoef, liS, liX, liK, tttCurves, coolTransform, chemistry, FEC, zoneOf, MATERIALS, PROCESSES, CG_LIMIT, PUBLISHED, PRACTICE, K0, setup, Tthick, Tthin, field, peakT, distanceAt, transitionThickness, relativeThickness, chooseModel, t85EN, t85Rosenthal, coolingRate, adamsThinY, closedFormHAZ, weightingFactor, predict, thermalCycle, cycleT85, window, minPreheat, selfChecks };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.WeldCore = api;
})(typeof window !== "undefined" ? window : globalThis);
