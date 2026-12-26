/* WeldTherm page logic: the virtual weld bench. Physics in weld-core.js. */
(function () {
  "use strict";
  const W = window.WeldCore, $ = (id) => document.getElementById(id);
  const fmt = (v, d) => (isFinite(v) ? Number(v).toLocaleString("en-GB", { maximumFractionDigits: d, minimumFractionDigits: d }) : "–");
  const sig = (v, n) => { if (!isFinite(v)) return "–"; if (v === 0) return "0"; const d = Math.max(0, n - 1 - Math.floor(Math.log10(Math.abs(v)))); return fmt(v, Math.min(d, 6)); };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const num = (v) => (v === "" || v == null ? NaN : Number(v));
  const tipBtn = (t) => `<button type="button" class="ibtn tipBtn" data-tip="${esc(t)}" aria-label="What is this?">i</button>`;
  // ---------- v22 icon set: line icons plus a few rendered ones (no emoji) ----------
  let icN = 0;
  const ICP = {
    gauge: () => `<path d="M3.5 16.5a8.5 8.5 0 1 1 17 0" /><path d="M6 16.5h0M12 8v0M18 16.5h0" stroke-width="2.4"/><path d="M12 16.5l4.2-5" stroke-width="2"/><circle cx="12" cy="16.5" r="1.7" fill="currentColor"/><path d="M4 19.5h16" opacity=".45"/>`,
    dogbone: () => `<path d="M3 8.5h4.5l1.5 2h6l1.5-2H21v7h-4.5l-1.5-2H9l-1.5 2H3z" fill="currentColor" fill-opacity=".14"/><path d="M1.5 12h1.2M21.3 12h1.2" /><path d="M10 12h4" stroke-dasharray="1 1.4"/>`,
    micro: (u) => `<defs><radialGradient id="${u}g" cx="40%" cy="35%" r="75%"><stop offset="0" stop-color="#f4efe6"/><stop offset=".7" stop-color="#d9d0c3"/><stop offset="1" stop-color="#b8ac9c"/></radialGradient><clipPath id="${u}c"><circle cx="12" cy="12" r="10"/></clipPath></defs>
      <circle cx="12" cy="12" r="10" fill="url(#${u}g)" stroke="none"/>
      <g clip-path="url(#${u}c)" stroke="#4a3f48" stroke-width=".75" fill="none"><path d="M13 11L18 11L16 15Z M5 15L8 12L9 17Z" fill="#6b5a63" stroke-width=".5"/><path d="M13.6 11.6l3.4 0M14.2 12.6l2.4 0M14.8 13.6l1.4 0" stroke="#d8cfc4" stroke-width=".35"/>
      <path d="M1 9L6 8L9 3.5M6 8L8 12L5 15L1 14M8 12L13 11L14 6L11 1M14 6L19 7L22 4.5M13 11L16 15L14 20L10 23M16 15L22 14M9 17L5 22M9 17L14 20M19 7L18 11L22 14M18 11L13 11M8 12L9 17"/></g>
      <circle cx="12" cy="12" r="10" fill="none" stroke="#2f2433" stroke-width="1.6"/><circle cx="12" cy="12" r="11.2" fill="none" stroke="#2f2433" stroke-width=".6" opacity=".5"/>`,
    target: () => `<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><path d="M12 1.5v4M12 18.5v4M1.5 12h4M18.5 12h4"/>`,
    fe: (u) => `<defs><linearGradient id="${u}m" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eef0f3"/><stop offset=".5" stop-color="#b9c0c9"/><stop offset="1" stop-color="#8a929d"/></linearGradient></defs>
      <rect x="2.5" y="2.5" width="19" height="19" rx="3.2" fill="url(#${u}m)" stroke="#4b5563" stroke-width="1.1"/><text x="5" y="8" font-size="4.6" font-family="system-ui,sans-serif" fill="#374151" stroke="none">26</text><text x="12" y="16.4" font-size="9.2" font-weight="700" text-anchor="middle" font-family="system-ui,sans-serif" fill="#1f2937" stroke="none">Fe</text><text x="12" y="20.3" font-size="3.6" text-anchor="middle" font-family="system-ui,sans-serif" fill="#374151" stroke="none">55.85</text>`,
    book: () => `<path d="M12 6.5C10 5 7 4.5 3 5v13c4-.5 7 0 9 1.5 2-1.5 5-2 9-1.5V5c-4-.5-7 0-9 1.5z" fill="currentColor" fill-opacity=".1"/><path d="M12 6.5v13"/><path d="M5.5 8.5c1.8-.2 3.3 0 4.5.6M5.5 11.5c1.8-.2 3.3 0 4.5.6M14 9.1c1.2-.6 2.7-.8 4.5-.6M14 12.1c1.2-.6 2.7-.8 4.5-.6" opacity=".55"/>`,
    calc: () => `<rect x="3" y="3" width="18" height="18" rx="3" fill="currentColor" fill-opacity=".08"/><path d="M7 8.5h4M9 6.5v4M13.5 8.5h3.5M7 15l3.2 3.2M10.2 15L7 18.2M13.5 15.5h3.5M13.5 18h3.5"/>`,
    chart: () => `<path d="M3.5 3.5v17h17"/><path d="M6.5 16.5l4-5 3.2 2.6 5.3-7" stroke-width="1.9"/><circle cx="10.5" cy="11.5" r="1.2" fill="currentColor"/><circle cx="13.7" cy="14.1" r="1.2" fill="currentColor"/><path d="M6.5 13.5c3-1 6-4.5 12.5-6" opacity=".4" stroke-dasharray="1.2 1.4"/>`,
    preview: () => `<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z" fill="currentColor" fill-opacity=".1"/><circle cx="12" cy="12" r="3.2"/><circle cx="12" cy="12" r="1" fill="currentColor"/>`,
    lock: () => `<rect x="5" y="10.5" width="14" height="10" rx="2.2" fill="currentColor" fill-opacity=".12"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/><path d="M12 14.5v2.5"/>`,
    swatch: () => `<rect x="3" y="4" width="4.2" height="16" rx="1" fill="#280b2e" stroke="none"/><rect x="7.2" y="4" width="4.2" height="16" fill="#6b144a" stroke="none"/><rect x="11.4" y="4" width="4.2" height="16" fill="#b5233f" stroke="none"/><rect x="15.6" y="4" width="4.4" height="16" rx="1" fill="#e8743b" stroke="none"/><rect x="3" y="4" width="17" height="16" rx="1.4" fill="none"/>`,
    indent: () => `<rect x="3" y="3" width="18" height="18" rx="2" fill="currentColor" fill-opacity=".06" opacity=".6"/><path d="M12 5.5L18.5 12 12 18.5 5.5 12z" fill="currentColor" fill-opacity=".2"/><path d="M12 5.5v13M5.5 12h13" opacity=".55"/>`,
    crack: () => `<path d="M2.5 7.5h19v9h-19z" fill="currentColor" fill-opacity=".1"/><path d="M9 7.5l1.5 2.2-1.2 1.6 2 1.8-.8 1.6 1.5 1.8" stroke-width="1.8"/><path d="M2.5 12h4M17.5 12h4" opacity=".5"/><path d="M5 4.5l-2-1.5M19 4.5l2-1.5" opacity=".5"/>`,
    charpy: () => `<path d="M2.5 8h8l1.5 3 1.5-3h8v8h-19z" fill="currentColor" fill-opacity=".12"/><path d="M12 11v5" opacity=".45" stroke-dasharray="1 1.2"/><path d="M17 3.5l-3.5 3M19 5.5l-3.5 3" opacity=".55"/>`,
    strength: () => `<rect x="7" y="9" width="10" height="6" rx="1" fill="currentColor" fill-opacity=".14"/><path d="M7 12H2.5M4.5 10l-2 2 2 2M17 12h4.5M19.5 10l2 2-2 2"/>`,
    distort: () => `<path d="M2.5 15.5c4-1 6-4 9.5-4s5.5 3 9.5 4" stroke-width="1.8"/><path d="M2.5 18.5h19" opacity=".35" stroke-dasharray="1.4 1.4"/><path d="M12 11.5V5.5M10 7.5l2-2 2 2" opacity=".7"/>`,
    bead: (u) => `<defs><radialGradient id="${u}h" cx="50%" cy="0%" r="100%"><stop offset="0" stop-color="#fde68a"/><stop offset=".35" stop-color="#f97316"/><stop offset=".7" stop-color="#9d2f73"/><stop offset="1" stop-color="#4c1d6e"/></radialGradient></defs><path d="M2 10h20v10H2z" fill="#e7e2ea" stroke="#6b6f78" stroke-width=".9"/><path d="M5 10a7 7 0 0 0 14 0z" fill="url(#${u}h)" stroke="none"/><path d="M8.5 10q3.5-3 7 0" fill="#fbbf24" stroke="#b45309" stroke-width=".7"/><path d="M15 2.5L12.6 8" stroke="#6b7280" stroke-width="1.6" stroke-linecap="round"/>`,
    clock: () => `<circle cx="12" cy="13.5" r="7.5" fill="currentColor" fill-opacity=".08"/><path d="M12 13.5V9.5M12 13.5l3 1.8M10 3h4M12 3v3M18.5 6.5l1.5-1.5"/>`,
    thermo: () => `<path d="M10 4.5a2 2 0 0 1 4 0v9.2a4 4 0 1 1-4 0z" fill="currentColor" fill-opacity=".1"/><circle cx="12" cy="17" r="1.8" fill="currentColor"/><path d="M12 15V8"/><path d="M18 7v7M16 12l2 2 2-2" opacity=".7"/>`,
    shield: () => `<path d="M12 2.8l7.5 3v6c0 4.5-3.2 7.8-7.5 9.4-4.3-1.6-7.5-4.9-7.5-9.4v-6z" fill="currentColor" fill-opacity=".1"/><path d="M8.5 12l2.5 2.5 4.6-5"/>`,
    ruler: () => `<rect x="2.5" y="8" width="19" height="8" rx="1.4" fill="currentColor" fill-opacity=".1"/><path d="M6 8v3M9.5 8v2M13 8v3M16.5 8v2M20 8v3" />`,
    fast: () => `<path d="M4 6l6 6-6 6M12 6l6 6-6 6"/>`,
    slow: () => `<path d="M14 6l-6 6 6 6"/><path d="M19 12H9" opacity=".5"/>`,
    torch: () => `<path d="M14.5 2.5l-5 9" stroke-width="2.6"/><path d="M9.5 11.5l-1.3 2.4" stroke-width="1.4"/><path d="M8 14.5l-1.6 1.6M8.2 15l.2 2.2M7.4 14.8l-2.2.3" opacity=".8"/><path d="M2.5 19.5h19" opacity=".45"/><path d="M5 19.5q3-3 6 0" fill="currentColor" fill-opacity=".25"/>`,
    plates: () => `<path d="M3 15l9 4 9-4M3 11.5l9 4 9-4" /><path d="M3 8l9-4 9 4-9 4z" fill="currentColor" fill-opacity=".14"/>`,
    bolt: () => `<path d="M13.5 2.5L5.5 13.5h6l-1 8 8-11h-6z" fill="currentColor" fill-opacity=".14"/>`,
    flame: () => `<path d="M12 21.5c-4 0-6.5-2.6-6.5-6.2 0-3.9 3.6-5.6 4.4-10.3 2.8 1.8 3.9 4.4 3.5 6.6 1-.6 1.6-1.7 1.8-2.8 2 1.6 3.3 4 3.3 6.5 0 3.6-2.5 6.2-6.5 6.2z" fill="currentColor" fill-opacity=".14"/><path d="M12 21.5c-1.7 0-2.8-1.1-2.8-2.7 0-1.8 1.6-2.4 2-4.3 1.4 1 2.6 2.4 2.6 4.3 0 1.6-.6 2.7-1.8 2.7z" opacity=".7"/>`,
    snow: () => `<path d="M12 2.5v19M3.8 7.2l16.4 9.6M3.8 16.8l16.4-9.6"/><path d="M9.8 3.8L12 6l2.2-2.2M9.8 20.2L12 18l2.2 2.2" opacity=".7"/>`,
    watch: () => `<path d="M5 12h12M13 7.5l4.5 4.5-4.5 4.5"/>`,
    wrench: () => `<path d="M14.7 6.3a4 4 0 0 0 5 5L12 19a2.1 2.1 0 0 1-3-3l7.7-7.7z" fill="currentColor" fill-opacity=".12"/><path d="M14.7 6.3l-2.2-2.2a4 4 0 0 1 5.4-.7l-2 2 .7 2 2 .7 2-2a4 4 0 0 1-.7 5.4l-2.2-2.2"/>`,
    open: () => `<path d="M3 5.5c3-1 6-.8 9 1 3-1.8 6-2 9-1v13c-3-1-6-.8-9 1-3-1.8-6-2-9-1z" fill="currentColor" fill-opacity=".1"/><path d="M12 6.5v13"/>`,
    play: () => `<circle cx="12" cy="12" r="10" fill="currentColor" fill-opacity=".14"/><path d="M10 8l6 4-6 4z" fill="currentColor"/>`,
    pause: () => `<path d="M8.5 5.5v13M15.5 5.5v13" stroke-width="2.6"/>`,
    stop: () => `<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" fill-opacity=".2"/>`,
    next: () => `<path d="M6 6l7 6-7 6zM16.5 6v12" fill="currentColor" fill-opacity=".25"/>`,
    manual: () => `<path d="M5 3.5h10.5L19 7v13.5H5z" fill="currentColor" fill-opacity=".08"/><path d="M15.5 3.5V7H19"/><path d="M8 10.5h8M8 13.5h8M8 16.5h5"/>`,
    medal: (u, n) => { const c = [["#fff3b0", "#e7b416", "#9a6d00"], ["#ffffff", "#c3c8cf", "#6b7280"], ["#ffd9b3", "#c27a3a", "#7a4410"]][n - 1]; return `<defs><radialGradient id="${u}d" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="${c[0]}"/><stop offset=".55" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/></radialGradient></defs><path d="M7 2.5l3 6.5M17 2.5l-3 6.5" stroke="#55284b" stroke-width="2.2"/><circle cx="12" cy="15" r="7" fill="url(#${u}d)" stroke="${c[2]}" stroke-width="1"/><circle cx="12" cy="15" r="5.2" fill="none" stroke="${c[0]}" stroke-width=".7" opacity=".9"/><text x="12" y="18.2" font-size="8.5" font-weight="800" text-anchor="middle" font-family="system-ui,sans-serif" fill="${c[2]}" stroke="none">${n}</text>`; },
  };
  function ic(name, extra) { const f = ICP[name]; if (!f) return ""; const u = "ic" + (++icN); return `<svg class="ico ico-${name}${extra ? " " + extra : ""}" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${f(u, extra)}</svg>`; }
  window.WTic = ic;
  function paintStaticIcons(root) { (root || document).querySelectorAll("[data-ic]:not([data-icd])").forEach((e) => { e.innerHTML = ic(e.dataset.ic); e.dataset.icd = 1; }); }
  const S = { runs: [], expVar: "I", res: null, pub: null, proc: "gtaw", model: "auto", station: 1, chem: null, probeY: NaN, img: { el: null, pts: { scale: [], fz: [], haz: [] }, mode: "scale" } };
  const ZCOL = { fz: "#280b2e", cg: "#6b144a", fg: "#b5233f", ic: "#e8743b", sc: "#e6dfe4" };
  const ZNAME = { fz: "Fusion zone", cg: "Coarse-grained HAZ", fg: "Fine-grained HAZ", ic: "Intercritical HAZ", sc: "Base metal (subcritical)" };

  // ---------- knobs (slider + number) ----------
  const pos = (label, unit) => (v) => (v === "" ? `Enter the ${label}.` : !(num(v) > 0) ? `${label[0].toUpperCase() + label.slice(1)} must be above 0 ${unit}.` : "");
  const KN = [
    { id: "eta", box: "knobs", label: "Arc efficiency η", unit: "", min: 0.3, max: 1, step: 0.05, def: 0.6, hidden: true, info: "Share of V·I that actually enters the plate. Set by the process chip; editable when you pick “Other”.", check: (v) => (v === "" ? "Enter η." : !(num(v) > 0 && num(v) <= 1) ? "η must be between 0 and 1." : "") },
    { id: "V", box: "knobs", label: "Arc voltage", unit: "V", min: 8, max: 40, step: 0.1, def: 12, info: "Read on the power source while welding. Arc length raises it.", check: pos("voltage", "V") },
    { id: "I", box: "knobs", label: "Current", unit: "A", min: 30, max: 450, step: 1, def: 120, info: "Average welding current. Heat input rises in proportion.", check: pos("current", "A") },
    { id: "v", box: "knobs", label: "Travel speed", unit: "mm/s", min: 0.3, max: 15, step: 0.1, def: 2, info: "1 mm/s = 6 cm/min. Zero is refused: a stationary arc never reaches the steady state that Rosenthal's solution describes.", check: pos("travel speed", "mm/s") },
    { id: "g", box: "knobsPlate", label: "Plate thickness", unit: "mm", min: 1, max: 60, step: 0.5, def: 10, info: "With the heat input it decides thick (3-D) or thin (2-D) heat flow.", check: pos("thickness", "mm") },
    { id: "T0", box: "knobs", label: "Preheat", unit: "°C", min: 0, max: 300, step: 5, def: 25, info: "Plate temperature before welding. More preheat, slower cooling, longer t<sub>8/5</sub>.", check: (v) => (v === "" ? "Enter the plate temperature." : num(v) < -50 || num(v) >= 700 ? "Use −50 to 700 °C." : "") },
    { id: "k", box: "matKnobs", label: "Conductivity k", unit: "W/m·K", min: 10, max: 80, step: 1, def: 40, info: "Kou uses 40 W/m·K for steel, an average over the welding range [2].", check: pos("conductivity", "") },
    { id: "rhoC", box: "matKnobs", label: "Heat capacity ρC", unit: "MJ/m³·K", min: 2, max: 7, step: 0.1, def: 4.5, info: "Density × specific heat; 4.5 MJ/m³·K for steel [2]. α = k/ρC.", check: pos("heat capacity", "") },
    { id: "Tm", box: "matKnobs", label: "Melting point", unit: "°C", min: 1200, max: 1600, step: 5, def: 1510, info: "Fusion boundary temperature; 1510 °C for steel [2].", check: pos("melting point", "°C") },
    { id: "A3", box: "matKnobs", label: "A₃", unit: "°C", min: 750, max: 1000, step: 5, def: 880, info: "Upper critical temperature (850–910 °C for low-carbon steel). Or take it from the composition (set-up question 2, “Adjust the chemistry”).", check: (v) => (v === "" ? "Enter A₃." : !(num(v) > num($("A1").value) && num(v) < W.CG_LIMIT) ? `A₃ must lie between A₁ and ${W.CG_LIMIT} °C.` : "") },
    { id: "A1", box: "matKnobs", label: "A₁", unit: "°C", min: 650, max: 800, step: 1, def: 727, info: "Lower critical temperature (727 °C for plain carbon steel): the outer HAZ edge.", check: (v) => (v === "" ? "Enter A₁." : !(num(v) > 0) ? "A₁ must be above 0 °C." : "") },
  ];
  function knobHTML(k) {
    return `<div class="knob" id="f_${k.id}" ${k.hidden ? "hidden" : ""}><div class="top"><label for="${k.id}">${k.label}${k.unit ? ` <span class="u">(${k.unit})</span>` : ""}</label><button class="ibtn" type="button" aria-expanded="false" aria-controls="n_${k.id}">i</button></div>
      <div class="row"><input type="range" id="r_${k.id}" min="${k.min}" max="${k.max}" step="${k.step}" value="${k.def}" aria-label="${k.label} slider"><input type="number" id="${k.id}" step="${k.step}" value="${k.def}"></div>
      <div class="err" id="e_${k.id}" role="alert"></div><div class="note" id="n_${k.id}">${k.info}</div></div>`;
  }
  KN.forEach((k) => $(k.box).insertAdjacentHTML("beforeend", knobHTML(k)));
  // other fields (t8/5 target, optimizer, image)
  const F = [
    { id: "tMin", g: "grpGoal", label: "Shortest allowed t₈/₅", unit: "s", def: "5", step: "0.5", info: "Below this the HAZ cools fast enough to risk hard martensite and cold cracking. Take it from the steel maker or WPS; 5 s is a placeholder.", check: (v) => (v === "" ? "Enter a minimum." : !(num(v) >= 0) ? "Can't be negative." : "") },
    { id: "tMax", g: "grpGoal", label: "Longest allowed t₈/₅", unit: "s", def: "20", step: "0.5", info: "Above this, slow cooling coarsens the HAZ and toughness drops. 20 s is a placeholder.", check: (v) => (v === "" ? "Enter a maximum." : !(num(v) > num($("tMin").value)) ? "Must be above the minimum." : "") },
    { id: "Imin", g: "grpOpt", label: "Current from", unit: "A", def: "60", step: "5", info: "Lower end of the search.", check: pos("current", "A") },
    { id: "Imax", g: "grpOpt", label: "to", unit: "A", def: "250", step: "5", info: "Upper end of the search.", check: (v) => (v === "" ? "Enter an upper current." : !(num(v) > num($("Imin").value)) ? "Must be above the lower current." : "") },
    { id: "vmin", g: "grpOpt", label: "Speed from", unit: "mm/s", def: "0.5", step: "0.1", info: "Slowest speed to search.", check: pos("speed", "mm/s") },
    { id: "vmax", g: "grpOpt", label: "to", unit: "mm/s", def: "8", step: "0.1", info: "Fastest speed to search.", check: (v) => (v === "" ? "Enter an upper speed." : !(num(v) > num($("vmin").value)) ? "Must be above the lower speed." : "") },
    { id: "hazMax", g: "grpGoal", label: "Largest HAZ, one side", unit: "mm", def: "3", step: "0.1", info: "Set from your specification.", check: pos("HAZ limit", "mm") },
    { id: "fzMin", g: "grpOpt", label: "Smallest fusion zone", unit: "mm", ph: "optional", step: "0.1", info: "Optional: a minimum bead width.", check: (v) => (v !== "" && !(num(v) >= 0) ? "Can't be negative." : "") },
    { id: "rulerLen", g: "grpImg", label: "Length between the scale clicks", unit: "mm", ph: "e.g. 5", step: "any", info: "Click two marks on the ruler or the ends of the scale bar, then type the real distance.", check: (v) => (v === "" ? "" : !(num(v) > 0) ? "Must be above 0 mm." : "") },
    { id: "hazSide", g: "grpImg", label: "HAZ clicks measure", type: "select", opts: [["one", "one side: fusion line → HAZ edge"], ["both", "both sides: edge → edge"]], def: "one", info: "One side is how HAZ width is usually reported, and how the published cases measured it." },
  ];
  F.forEach((f) => $(f.g).insertAdjacentHTML("beforeend", `<div class="field" id="f_${f.id}"><div class="lab"><label for="${f.id}">${f.label}${f.unit ? ` <span class="unit">(${f.unit})</span>` : ""}</label><button class="ibtn" type="button" aria-expanded="false" aria-controls="n_${f.id}">i</button></div>${f.type === "select" ? `<select id="${f.id}">${f.opts.map(([v, t]) => `<option value="${v}">${esc(t)}</option>`).join("")}</select>` : `<input id="${f.id}" type="number" step="${f.step || "any"}" ${f.ph ? `placeholder="${esc(f.ph)}"` : ""} value="${f.def != null ? f.def : ""}">`}<div class="err" id="e_${f.id}" role="alert"></div><div class="note" id="n_${f.id}">${f.info}</div></div>`));
  const ALL = KN.concat(F);
  function validate(id) {
    const f = ALL.find((x) => x.id === id); if (!f || !f.check) return true;
    const wrap = $("f_" + id); if (wrap.hidden) { wrap.classList.remove("bad", "need"); return true; }
    const msg = f.check($(id).value), empty = !!msg && $(id).value === "";
    wrap.classList.toggle("bad", !!msg && !empty); wrap.classList.toggle("need", empty);
    $("e_" + id).innerHTML = msg ? `${empty ? "✎ " : "✗ "}${msg} <span class="lnk" role="button" tabindex="0">Not sure? Tap ⓘ</span>` : "";
    const ib = wrap.querySelector(".ibtn"); ib.classList.toggle("pulse", !!msg && !empty); ib.classList.toggle("pulseIn", empty);
    return !msg;
  }
  const vAll = (ids) => ids.map(validate).every(Boolean);

  // process chips
  $("procChips").innerHTML = W.PROCESSES.map((p) => `<button type="button" data-p="${p.id}" aria-pressed="${p.id === S.proc}" title="${isFinite(p.eta) ? "η = " + p.eta : "type your own η"}">${p.name.replace(" (enter η)", "")}</button>`).join("");
  function setProc(id, loadTyp) { S.proc = id; const pp = W.PROCESSES.find((x) => x.id === id); if (loadTyp && pp.typ) { setKnob("V", pp.typ.V); setKnob("I", pp.typ.I); setKnob("v", pp.typ.v); } const p = W.PROCESSES.find((x) => x.id === id); $("procChips").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.p === id)); $("f_eta").hidden = id !== "custom"; if (id !== "custom") { $("eta").value = p.eta; $("r_eta").value = p.eta; } }
  $("procChips").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { S.pub = null; setProc(b.dataset.p, true); S.probeY = NaN; recompute(); } });
  $("modelChips").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; S.model = b.dataset.m; $("modelChips").querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b)); recompute(); });

  // ---------- info toggles and popovers ----------
  let pop = null; const closePop = () => { if (pop) { pop.remove(); pop = null; } };
  document.addEventListener("click", (e) => {
    const t = e.target.closest(".tipBtn");
    if (t) { e.preventDefault(); e.stopPropagation(); const same = pop && pop.dataset.for === t.dataset.tip; closePop(); if (same) return; pop = document.createElement("div"); pop.className = "pop"; pop.dataset.for = t.dataset.tip; pop.innerHTML = t.dataset.tip; document.body.appendChild(pop); const r = t.getBoundingClientRect(); pop.style.left = Math.max(8, Math.min(scrollX + r.left - 12, scrollX + document.documentElement.clientWidth - pop.offsetWidth - 8)) + "px"; pop.style.top = scrollY + r.bottom + 8 + "px"; return; }
    if (pop && !e.target.closest(".pop")) closePop();
    const b = e.target.closest(".ibtn"); if (b && b.getAttribute("aria-controls")) { const n = $(b.getAttribute("aria-controls")), on = b.getAttribute("aria-expanded") !== "true"; b.setAttribute("aria-expanded", on); n.classList.toggle("show", on); }
    const l = e.target.closest(".err .lnk"); if (l) { const f = l.closest(".knob, .field"); f.querySelector(".ibtn").setAttribute("aria-expanded", "true"); f.querySelector(".note").classList.add("show"); }
  }, true);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closePop(); });

  // ---------- chemistry ----------
  const EL = ["C", "Mn", "Si", "Cr", "Mo", "V", "Ni", "Cu", "B"];
  $("compo").innerHTML = EL.map((e) => `<div><label for="c_${e}">${e}</label><input id="c_${e}" type="number" step="0.001" min="0" placeholder="–"></div>`).join("");
  const COMP = { cmn: { C: 0.16, Mn: 1.4, Si: 0.3, Cr: 0.05, Mo: 0.02, V: 0.01, Ni: 0.05, Cu: 0.1, B: 0 }, low: { C: 0.08, Mn: 0.5, Si: 0.15, Cr: 0.02, Mo: 0, V: 0, Ni: 0.02, Cu: 0.05, B: 0 } };
  document.querySelectorAll("[data-comp]").forEach((b) => b.addEventListener("click", () => { const c = COMP[b.dataset.comp] || {}; EL.forEach((e) => { $("c_" + e).value = c[e] != null ? c[e] : ""; }); recompute(); }));
  function readChem() {
    const c = {}; let any = false, bad = false;
    EL.forEach((e) => { const v = $("c_" + e).value, x = num(v); $("c_" + e).classList.toggle("bad", v !== "" && !(x >= 0 && x < (e === "C" ? 2.1 : 10))); if (v !== "") { any = true; if (!(x >= 0)) bad = true; c[e] = x; } });
    if (!any || bad || !isFinite(c.C)) { S.comp = null; return null; }
    S.comp = c; return W.chemistry(c);
  }

  // ---------- parameters and prediction ----------
  const knobIds = ["eta", "V", "I", "v", "g", "T0", "k", "rhoC", "Tm", "A1", "A3"];
  function params(over) {
    const p = { eta: num($("eta").value), V: num($("V").value), I: num($("I").value), v: num($("v").value), g: num($("g").value), T0: num($("T0").value), k: num($("k").value), rhoC: num($("rhoC").value) * 1e6, Tm: num($("Tm").value), A1: num($("A1").value), A3: num($("A3").value), model: S.model };
    if ($("useChem").checked && S.chem) { p.A1 = Math.round(S.chem.Ac1); p.A3 = Math.round(S.chem.Ac3); }
    return Object.assign(p, over || {});
  }
  function recompute() {
    S.chem = readChem();
    const okF = vAll(knobIds);
    const r = W.predict(params());
    if (!r.ok) r.errs.forEach((e) => { const f = $("f_" + e.key); if (f && !f.classList.contains("need")) { f.classList.add("bad"); $("e_" + e.key).innerHTML = "✗ " + esc(e.msg); } });
    S.res = r.ok && okF ? r : null;
    if (S.res && !isFinite(S.probeY)) S.probeY = (S.res.radii.Tm + S.res.zones.cg * 0.5);
    if (S.res) S.probeY = Math.min(S.probeY, S.res.radii.A1 * 2.2);
    buildPlate(); renderAll();
  }

  // ---------- canvas helpers ----------
  function setupCanvas(cv) { const w = cv.clientWidth, h = +cv.dataset.h, d = Math.min(2.5, Math.max(1.5, window.devicePixelRatio || 1)); cv.style.height = h + "px"; cv.width = Math.round(w * d); cv.height = Math.round(h * d); const g = cv.getContext("2d"); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); return { g, w, h }; }
  function niceStep(raw) { const p = Math.pow(10, Math.floor(Math.log10(raw))), m = raw / p; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p; }
  const ticks = (a, b, n) => { const st = niceStep((b - a) / n), out = []; for (let v = Math.ceil(a / st) * st; v <= b + st * 1e-9; v += st) out.push(+v.toPrecision(12)); return out; };
  function frame(g, L, T, pw, ph, xs, ys, X, Y, xl, yl, xf, yf) {
    g.font = "12px system-ui, sans-serif"; g.textBaseline = "middle"; g.lineWidth = 1; g.strokeStyle = "#e2e5e9"; g.fillStyle = "#6b7380";
    g.textAlign = "center"; xs.forEach((v) => { g.beginPath(); g.moveTo(X(v), T); g.lineTo(X(v), T + ph); g.stroke(); g.fillText(xf(v), X(v), T + ph + 14); });
    g.textAlign = "right"; ys.forEach((v) => { g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(L + pw, Y(v)); g.stroke(); g.fillText(yf(v), L - 6, Y(v)); });
    g.strokeStyle = "#1a1d22"; g.lineWidth = 1.2; g.strokeRect(L, T, pw, ph); g.fillStyle = "#1a1d22"; g.textAlign = "center"; g.fillText(xl, L + pw / 2, T + ph + 32);
    g.save(); g.translate(13, T + ph / 2); g.rotate(-Math.PI / 2); g.fillText(yl, 0, 0); g.restore();
  }
  const HEAT = [[0, [36, 28, 40]], [0.18, [92, 24, 72]], [0.38, [170, 34, 64]], [0.58, [232, 116, 59]], [0.78, [246, 185, 113]], [0.92, [253, 236, 190]], [1, [255, 255, 245]]];
  function heat(f) { f = Math.max(0, Math.min(1, f)); for (let k = 1; k < HEAT.length; k++) if (f <= HEAT[k][0]) { const [a, ca] = HEAT[k - 1], [b, cb] = HEAT[k], t = (f - a) / (b - a); return ca.map((c, i) => Math.round(c + (cb[i] - c) * t)); } return HEAT[HEAT.length - 1][1]; }
  const tcol = (s, T) => heat(Math.pow(Math.max(0, Math.min(1, (T - s.T0) / (s.Tm - s.T0))), 0.55));

  // =====================================================================
  //  THE BENCH: animated plate, cross-section, thermocouple
  // =====================================================================
  const A = { playing: true, rate: 3, xs: 0, last: 0, rec: [], tEl: 0, maxSec: null, geo: null, fieldImg: null };
  function buildPlate() {
    const r = S.res; if (!r) { A.geo = null; return; }
    const s = r.s, half = Math.max(r.radii.A1 * 2.4, 4) / 1000, Lp = Math.max(0.05, half * 9), ahead = half * 1.2;
    A.geo = { half, Lp, ahead, xp: Lp * 0.55 };
    // field in the moving frame, rendered once per parameter change
    const f = W.field(s, r.model), nx = 360, ny = 80, back = Lp, img = new ImageData(nx, ny);
    for (let j = 0; j < ny; j++) { const y = half - (2 * half * (j + 0.5)) / ny; for (let i = 0; i < nx; i++) { const xi = -back + ((back + ahead) * (i + 0.5)) / nx, T = f(xi, y), c = tcol(s, T), a = Math.min(1, (T - s.T0) / 400), o = (j * nx + i) * 4; img.data[o] = c[0]; img.data[o + 1] = c[1]; img.data[o + 2] = c[2]; img.data[o + 3] = Math.round(255 * Math.pow(a, 0.7)); } }
    const off = document.createElement("canvas"); off.width = nx; off.height = ny; off.getContext("2d").putImageData(img, 0, 0);
    A.fieldImg = { off, back, ahead };
    restartWeld();
  }
  function restartWeld() { A.xs = -A.geo?.half * 2 || 0; A.rec = []; A.tEl = 0; A.maxSec = null; }
  function tick(ts) {
    const dt = A.last ? Math.min(0.1, (ts - A.last) / 1000) : 0; A.last = ts;
    if (S.res && A.geo && A.playing && !document.hidden) {
      const ff = A.xs > A.geo.Lp ? 6 : 1, v = S.res.s.vS, step = v * dt * A.rate * ff; // cooling phase runs 4× faster
      A.xs += step; A.tEl += dt * A.rate * ff;
      // v17: no automatic restart; the run ends when the plate has cooled (see finishWeld)
      const f = W.field(S.res.s, S.res.model), T = f(A.geo.xp - A.xs, S.probeY / 1000);
      A.rec.push({ t: A.tEl, T }); if (A.rec.length > 4000) A.rec.shift();
      drawPlate(); drawSection(); if (S.station === 3) drawCycles();
    }
    requestAnimationFrame(tick);
  }
  // ---- top view painter: full plate (y −half…+half) or, for the 3-D block, the half y ≥ 0 ----
  function paintTop(g, w, h, half, pad) {
    const r = S.res, G = A.geo;
    const X = (x) => pad + (x / G.Lp) * (w - 2 * pad), Y = half ? (y) => h - pad - (y / G.half) * (h - 2 * pad) : (y) => h / 2 - (y / G.half) * (h / 2 - pad), yc = Y(0);
    const grd = g.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, "#4a4550"); grd.addColorStop(1, "#38333d"); g.fillStyle = grd; g.fillRect(X(0), pad, X(G.Lp) - X(0), h - 2 * pad);
    const xEnd = Math.min(G.Lp, A.xs);
    if (xEnd > 0) [["ic", r.radii.A1], ["fg", r.radii.A3], ["cg", r.radii.CG], ["fz", r.radii.Tm]].forEach(([z, rad]) => { g.fillStyle = ZCOL[z] + (z === "fz" ? "" : "cc"); const y0 = Y(rad / 1000), y1 = half ? yc : Y(-rad / 1000); g.fillRect(X(0), y0, X(xEnd) - X(0), y1 - y0); });
    if (xEnd > 0) { g.strokeStyle = "rgba(255,255,255,0.12)"; g.lineWidth = 1; const rr = Math.abs(Y(r.radii.Tm / 1000) - yc); for (let x = 0; x < xEnd; x += G.half * 0.18) { g.beginPath(); g.arc(X(x) - 6, yc, rr, half ? -0.6 : -0.6, half ? 0 : 0.6); g.stroke(); } }
    const F_ = A.fieldImg; g.save(); g.beginPath(); g.rect(X(0), pad, X(G.Lp) - X(0), h - 2 * pad); g.clip(); g.globalCompositeOperation = "lighter";
    if (half) g.drawImage(F_.off, 0, 0, F_.off.width, F_.off.height / 2, X(A.xs - F_.back), Y(G.half), X(F_.back + F_.ahead) - X(0), yc - Y(G.half));
    else g.drawImage(F_.off, X(A.xs - F_.back), Y(G.half), X(F_.back + F_.ahead) - X(0), Y(-G.half) - Y(G.half));
    g.restore();
    g.setLineDash([4, 4]); g.strokeStyle = "rgba(255,255,255,0.25)"; g.beginPath(); g.moveTo(X(0), yc); g.lineTo(X(G.Lp), yc); g.stroke(); g.setLineDash([]);
    // observed section: the plane through the thermocouple, across the weld
    const px = X(G.xp); g.strokeStyle = "rgba(253,224,71,.85)"; g.lineWidth = 1.5; g.setLineDash([6, 4]); g.beginPath(); g.moveTo(px, pad); g.lineTo(px, h - pad); g.stroke(); g.setLineDash([]);
    return { X, Y, yc };
  }
  function drawTorchTop(g, X, yc) {
    if (A.xs < 0 || A.xs > A.geo.Lp) return; const tx = X(A.xs);
    g.fillStyle = "rgba(255,250,230,0.9)"; g.beginPath(); g.arc(tx, yc, 5, 0, 6.283); g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 2;
    for (let k = 0; k < 8; k++) { const a = (k / 8) * 6.283 + A.tEl * 3; g.beginPath(); g.moveTo(tx + 7 * Math.cos(a), yc + 7 * Math.sin(a)); g.lineTo(tx + 11 * Math.cos(a), yc + 11 * Math.sin(a)); g.stroke(); }
  }
  // ---- side view painter: longitudinal section along the weld line (x, z) ----
  function sideField() {
    const r = S.res, s = r.s, G = A.geo, thick = r.model === "thick", gz = s.g / 1000;
    if (A.sideImg && A.sideImg.key === A.fieldImg) return A.sideImg;
    const nx = 360, nz = 60, back = A.fieldImg.back, ahead = A.fieldImg.ahead, img = new ImageData(nx, nz);
    for (let j = 0; j < nz; j++) { const z = (gz * (j + 0.5)) / nz; for (let i = 0; i < nx; i++) { const xi = -back + ((back + ahead) * (i + 0.5)) / nx, T = thick ? W.Tthick(s, xi, 0, z) : W.Tthin(s, xi, Math.max(Math.abs(xi), 2e-5)), c = tcol(s, T), a = Math.min(1, (T - s.T0) / 400), o = (j * nx + i) * 4; img.data[o] = c[0]; img.data[o + 1] = c[1]; img.data[o + 2] = c[2]; img.data[o + 3] = Math.round(255 * Math.pow(a, 0.7)); } }
    const off = document.createElement("canvas"); off.width = nx; off.height = nz; off.getContext("2d").putImageData(img, 0, 0);
    A.sideImg = { off, key: A.fieldImg }; return A.sideImg;
  }
  function paintSide(g, w, h, pad) {
    const r = S.res, s = r.s, G = A.geo, thick = r.model === "thick", gz = s.g / 1000;
    const X = (x) => pad + (x / G.Lp) * (w - 2 * pad), Z = (z) => pad + (z / gz) * (h - 2 * pad);
    const grd = g.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, "#4a4550"); grd.addColorStop(1, "#2f2a33"); g.fillStyle = grd; g.fillRect(X(0), Z(0), X(G.Lp) - X(0), Z(gz) - Z(0));
    const xEnd = Math.min(G.Lp, A.xs);
    if (xEnd > 0) [["ic", r.radii.A1], ["fg", r.radii.A3], ["cg", r.radii.CG], ["fz", r.radii.Tm]].forEach(([z, rad]) => { const d = thick ? Math.min(gz, rad / 1000) : gz; g.fillStyle = ZCOL[z] + (z === "fz" ? "" : "cc"); g.fillRect(X(0), Z(0), X(xEnd) - X(0), Z(d) - Z(0)); });
    const F_ = sideField(), back = A.fieldImg.back, ahead = A.fieldImg.ahead;
    g.save(); g.beginPath(); g.rect(X(0), Z(0), X(G.Lp) - X(0), Z(gz) - Z(0)); g.clip(); g.globalCompositeOperation = "lighter"; g.drawImage(F_.off, X(A.xs - back), Z(0), X(back + ahead) - X(0), Z(gz) - Z(0)); g.restore();
    const px = X(G.xp); g.strokeStyle = "rgba(253,224,71,.85)"; g.lineWidth = 1.5; g.setLineDash([6, 4]); g.beginPath(); g.moveTo(px, Z(0) - 4); g.lineTo(px, Z(gz)); g.stroke(); g.setLineDash([]);
    return { X, Z };
  }
  function drawTorchSide(g, x, ySurf, sc) {
    if (A.xs < 0 || A.xs > A.geo.Lp) return; sc = sc || 1;
    g.fillStyle = "#8f8a96"; g.beginPath(); g.moveTo(x - 9 * sc, ySurf - 46 * sc); g.lineTo(x + 9 * sc, ySurf - 46 * sc); g.lineTo(x + 5 * sc, ySurf - 16 * sc); g.lineTo(x - 5 * sc, ySurf - 16 * sc); g.closePath(); g.fill();
    g.fillStyle = "#cfd2d6"; g.fillRect(x - 1.5 * sc, ySurf - 16 * sc, 3 * sc, 8 * sc);
    const rg = g.createRadialGradient(x, ySurf - 4 * sc, 0, x, ySurf - 4 * sc, 12 * sc); rg.addColorStop(0, "rgba(255,255,240,1)"); rg.addColorStop(0.4, "rgba(186,230,253,.8)"); rg.addColorStop(1, "rgba(186,230,253,0)");
    g.fillStyle = rg; g.beginPath(); g.ellipse(x, ySurf - 4 * sc, 7 * sc, 9 * sc, 0, 0, 6.283); g.fill();
  }
  function stageCaption() {
    const r = S.res, s = r.s, Tnow = A.rec.length ? A.rec[A.rec.length - 1].T : s.T0, Tpk = Math.max(s.T0, ...A.rec.map((p) => p.T)), zone = W.zoneOf(W.peakT(s, r.model, S.probeY / 1000).Tp, s);
    $("stageCap").innerHTML = `<span class="pill">arc at <b>${sig(Math.max(0, A.xs) * 1000, 3)} mm</b></span><span class="pill"><i class="obs"></i>observed section A–B at <b>${sig(A.geo.xp * 1000, 3)} mm</b></span><span class="pill">TC <b>${sig(S.probeY, 3)} mm</b> off the weld line</span><span class="pill">TC now <b>${Math.round(Tnow)} °C</b> · peak so far <b>${Math.round(Tpk)} °C</b></span><span class="pill" style="border-color:${ZCOL[zone]}">ends up in <b>${ZNAME[zone]}</b></span>`;
  }
  const offTop = document.createElement("canvas"), offSide = document.createElement("canvas");
  function drawPlate() { drawPlateOn($("plateCv"), A.view || "top"); drawPlateOn($("plateCv2"), A.view2 || "3d"); if (A.geo && S.res) stageCaption(); }
  function drawPlateOn(cv, view) {
    if (!cv || !A.geo || !cv.clientWidth) return;
    const { g, w, h } = setupCanvas(cv), r = S.res, s = r.s, G = A.geo;
    g.font = "11px system-ui, sans-serif"; g.textBaseline = "middle";
    if (view === "top") {
      const { X, Y, yc } = paintTop(g, w, h, false, 10); drawTorchTop(g, X, yc);
      const px = X(G.xp), py = Y(S.probeY / 1000);
      g.strokeStyle = "#fde047"; g.lineWidth = 1.5; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(px, yc); g.lineTo(px, py); g.stroke(); g.setLineDash([]);
      g.beginPath(); g.arc(px, py, 7, 0, 6.283); g.fillStyle = "#fde047"; g.fill(); g.strokeStyle = "#17121a"; g.lineWidth = 2; g.stroke();
      g.font = "700 11px system-ui, sans-serif"; g.fillStyle = "#fde047"; g.textAlign = "left"; g.fillText("TC", px + 11, py);
      g.font = "11px system-ui, sans-serif"; g.fillStyle = "#e7d9e2"; g.textAlign = "left"; g.fillText("weld line C → D", X(0) + 22, yc - 10);
      badge(g, X(0) + 9, yc, "C", "#e7d9e2"); badge(g, X(G.Lp) - 9, yc, "D", "#e7d9e2"); badge(g, px, 20, "B", "#fde047"); badge(g, px, h - 20, "A", "#fde047"); badge(g, px, yc, "O", "#fde047", true);
      g.font = "11px system-ui, sans-serif"; g.fillStyle = "#fde047"; g.textAlign = "left"; g.fillText("↕ drag", px + 11, py + 14);
      const sb = niceStep(G.Lp * 1000 / 6); g.strokeStyle = "#d9c2d3"; g.lineWidth = 2; g.beginPath(); g.moveTo(X(0) + 8, h - 18); g.lineTo(X(sb / 1000) + 8, h - 18); g.stroke(); g.fillStyle = "#d9c2d3"; g.textAlign = "left"; g.fillText(sb + " mm", X(sb / 1000) + 14, h - 18);
    } else if (view === "side") {
      const pad = 40, { X, Z } = paintSide(g, w, h, pad), gz = s.g / 1000;
      drawTorchSide(g, X(A.xs), Z(0), 0.7);
      g.fillStyle = "#e7d9e2"; g.textAlign = "left"; g.fillText("C  top surface along the weld line", X(0), Z(0) - 10); g.fillText(`bottom surface · ${s.g} mm`, X(0), Z(gz) + 12);
      g.textAlign = "right"; g.fillText("travel → D", X(G.Lp), Z(0) - 10); badge(g, X(G.xp), Z(0), "O", "#fde047", true);
      const ex = ((h - 2 * pad) / gz) / ((w - 2 * pad) / G.Lp); g.fillStyle = "#b9a8b4"; g.fillText(`depth drawn ×${ex.toFixed(1)}`, X(G.Lp), Z(gz) + 12);
      g.fillStyle = "#fde047"; g.textAlign = "center"; g.fillText("observed section A–B (runs into the page through O)", X(G.xp), Math.min(h - 6, Z(gz) + 26));
    } else draw3D(g, w, h, cv);
  }
  // ---- 3-D cut-away block: half plate (y ≥ 0), cut along the weld line so the front face is the side view ----
  function draw3D(g, w, h, cv) {
    const r = S.res, s = r.s, G = A.geo, gz = s.g / 1000;
    const TW = 640, TH = 160, SH = 120; offTop.width = TW; offTop.height = TH; offSide.width = TW; offSide.height = SH;
    const gt = offTop.getContext("2d"); gt.clearRect(0, 0, TW, TH); paintTop(gt, TW, TH, true, 0);
    const gs = offSide.getContext("2d"); gs.clearRect(0, 0, TW, SH); paintSide(gs, TW, SH, 0);
    // projection: x to the right, y back and up at 30°, z down; y and z exaggerated so the thin block reads
    const kx = (w - 70) / (G.Lp * 1.22), ky = Math.min(kx * 2.2, (h * 0.36) / G.half), kz = Math.min(kx * 3, (h * 0.34) / gz);
    const ex = [kx, 0], ey = [ky * 0.87, -ky * 0.5], ez = [0, kz];
    const O = [22, h * 0.5 - 10 + (G.half * ky * 0.5) / 2];
    const P = (x, y, z) => [O[0] + x * ex[0] + y * ey[0] + z * ez[0], O[1] + x * ex[1] + y * ey[1] + z * ez[1]];
    const face = (img, iw, ih, o, u, v) => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); const d = cvDPR(cv); g.setTransform(d * u[0] / iw, d * u[1] / iw, d * v[0] / ih, d * v[1] / ih, d * o[0], d * o[1]); g.drawImage(img, 0, 0); g.restore(); };
    // top face: image row 0 is y = half (far), bottom row is y = 0 (near the cut)
    const tFar = P(0, G.half, 0), tR = P(G.Lp, G.half, 0), tNear = P(0, 0, 0);
    face(offTop, TW, TH, tFar, [tR[0] - tFar[0], tR[1] - tFar[1]], [tNear[0] - tFar[0], tNear[1] - tFar[1]]);
    // front face (cut along the weld line, y = 0)
    const fTL = P(0, 0, 0), fTR = P(G.Lp, 0, 0), fBL = P(0, 0, gz);
    face(offSide, TW, SH, fTL, [fTR[0] - fTL[0], fTR[1] - fTL[1]], [fBL[0] - fTL[0], fBL[1] - fTL[1]]);
    // end face (x = Lp): base metal
    const e = [P(G.Lp, 0, 0), P(G.Lp, G.half, 0), P(G.Lp, G.half, gz), P(G.Lp, 0, gz)];
    g.fillStyle = "#3a3440"; g.beginPath(); e.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.fill();
    // edges
    g.strokeStyle = "rgba(233,221,230,.55)"; g.lineWidth = 1;
    const edge = (a, b) => { g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); };
    edge(P(0, 0, 0), P(G.Lp, 0, 0)); edge(P(0, G.half, 0), P(G.Lp, G.half, 0)); edge(P(0, 0, 0), P(0, G.half, 0)); edge(P(G.Lp, 0, 0), P(G.Lp, G.half, 0));
    edge(P(0, 0, gz), P(G.Lp, 0, gz)); edge(P(0, 0, 0), P(0, 0, gz)); edge(P(G.Lp, 0, gz), P(G.Lp, G.half, gz)); edge(P(G.Lp, G.half, 0), P(G.Lp, G.half, gz));
    // the cut-away half (y < 0), dotted, so the whole piece and point A can be seen
    g.save(); g.strokeStyle = "rgba(233,221,230,.55)"; g.setLineDash([3, 4]); g.lineWidth = 1;
    edge(P(0, -G.half, 0), P(G.Lp, -G.half, 0)); edge(P(0, -G.half, 0), P(0, 0, 0)); edge(P(G.Lp, -G.half, 0), P(G.Lp, 0, 0)); edge(P(0, -G.half, gz), P(G.Lp, -G.half, gz)); edge(P(0, -G.half, 0), P(0, -G.half, gz)); edge(P(G.Lp, -G.half, 0), P(G.Lp, -G.half, gz)); edge(P(0, -G.half, gz), P(0, 0, gz));
    g.strokeStyle = "rgba(253,224,71,.8)"; edge(P(G.xp, 0, 0), P(G.xp, -G.half, 0)); edge(P(G.xp, -G.half, 0), P(G.xp, -G.half, gz)); g.restore();
    const aPt = P(G.xp, -G.half, 0); badge(g, aPt[0], aPt[1], "A", "#fde047");
    g.font = "11px system-ui, sans-serif"; g.fillStyle = "#c9b3c3"; g.textAlign = "left"; g.textBaseline = "middle"; const gh = P(G.Lp * 0.62, -G.half, gz); g.fillText("dotted: the half cut away", gh[0], gh[1] + 12);
    // observed section plane through the thermocouple
    const q = [P(G.xp, 0, 0), P(G.xp, G.half, 0), P(G.xp, G.half, gz), P(G.xp, 0, gz)];
    g.fillStyle = "rgba(253,224,71,.16)"; g.strokeStyle = "rgba(253,224,71,.95)"; g.lineWidth = 1.5; g.beginPath(); q.forEach((p_, i) => (i ? g.lineTo(p_[0], p_[1]) : g.moveTo(p_[0], p_[1]))); g.closePath(); g.fill(); g.stroke();
    // thermocouple on the top surface
    const tc = P(G.xp, S.probeY / 1000, 0); g.beginPath(); g.arc(tc[0], tc[1], 5, 0, 6.283); g.fillStyle = "#fde047"; g.fill(); g.strokeStyle = "#17121a"; g.lineWidth = 1.5; g.stroke();
    // torch above the weld line
    const ta = P(Math.max(0, Math.min(G.Lp, A.xs)), 0, 0); drawTorchSide(g, ta[0], ta[1], 0.8);
    g.font = "11px system-ui, sans-serif"; g.fillStyle = "#e7d9e2"; g.textAlign = "left"; g.textBaseline = "middle";
    g.fillText("cut along the weld line C → D", fBL[0], fBL[1] + 14); g.fillStyle = "#fde047"; g.fillText("observed section O–B", q[1][0] + 14, q[1][1] - 6);
    badge(g, q[0][0], q[0][1], "O", "#fde047", true); badge(g, q[1][0], q[1][1], "B", "#fde047"); const c0 = P(0, 0, 0), d0 = P(G.Lp, 0, 0); badge(g, c0[0], c0[1], "C", "#e7d9e2"); badge(g, d0[0], d0[1], "D", "#e7d9e2");
    const ax = P(G.Lp, G.half, 0); g.fillStyle = "#b9a8b4"; g.textAlign = "right"; g.fillText("y and z exaggerated", w - 8, h - 10);
  }
  function badge(g, x, y, t, col, hollow) { g.save(); g.font = "700 10.5px system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.beginPath(); g.arc(x, y, 8, 0, 6.283); g.fillStyle = hollow ? "rgba(23,18,26,.85)" : col; g.fill(); g.lineWidth = 1.5; g.strokeStyle = hollow ? col : "#17121a"; g.stroke(); g.fillStyle = hollow ? col : "#17121a"; g.fillText(t, x, y + 0.5); g.restore(); }
  function cvDPR(cv) { return cv.width / cv.clientWidth; }
  // thermocouple drag (vertical)
  function dragProbe(cv, toY) {
    let on = false; const move = (e) => { if (!on || !S.res || (cv.id === "plateCv" && (A.view || "top") !== "top") || (cv.id === "plateCv2" && (A.view2 || "3d") !== "top")) return; const rc = cv.getBoundingClientRect(), p = e.touches ? e.touches[0] : e; S.probeY = toY(p.clientX - rc.left, p.clientY - rc.top, rc); S.probeY = Math.max(0.05, Math.min(S.probeY, S.res.radii.A1 * 2.2)); A.rec = []; renderProbeDeps(); e.preventDefault(); };
    cv.addEventListener("pointerdown", (e) => { on = true; cv.setPointerCapture(e.pointerId); move(e); }); cv.addEventListener("pointermove", move); cv.addEventListener("pointerup", () => { on = false; }); cv.style.touchAction = "none";
  }
  dragProbe($("plateCv"), (x, y, rc) => Math.abs((rc.height / 2 - y) / (rc.height / 2 - 10)) * A.geo.half * 1000);
  dragProbe($("plateCv2"), (x, y, rc) => Math.abs((rc.height / 2 - y) / (rc.height / 2 - 10)) * A.geo.half * 1000);
  // microstructure guide for the thermocouple (typical C–Mn steel; the steel's own CCT diagram decides)
  function product(t85, zone) {
    if (S.ttt && (zone === "cg" || zone === "fg")) return `${fracText(zone === "cg" ? S.ttt.cg.res : S.ttt.fg.res)} (TTT model, page ${pg(9)})`;
    if (zone === "fz") return "cast weld metal: columnar grains grown epitaxially from the fusion line; ferrite morphology set by filler and cooling";
    if (zone === "sc") return "base metal, no phase change: slight tempering, pearlite may spheroidise";
    if (zone === "ic") return "fine ferrite + new pearlite; carbon-rich islands can leave M-A constituent";
    const fine = zone === "fg";
    if (t85 < 5) return fine ? "fine martensite + bainite (hard but fine-grained)" : "martensite + bainite: hardest, most crack-prone region";
    if (t85 < 15) return fine ? "fine bainite + ferrite" : "bainite with some ferrite (upper bainite in coarse grains)";
    if (t85 < 30) return fine ? "fine ferrite + pearlite" : "ferrite side plates (Widmanstätten) + bainite";
    return fine ? "ferrite + pearlite, slightly coarser" : "coarse ferrite + pearlite: soft, toughness falls";
  }
  const ZMS = {
    fz: { grain: "columnar dendrites, epitaxial", hard: "set by filler", xtal: "liquid → δ-ferrite (bcc) → γ (fcc) → α (bcc)" },
    cg: { grain: "prior-austenite grains coarsen strongly", hard: "↑↑ highest", xtal: "fully γ (fcc), grains grow near Tm" },
    fg: { grain: "refined, finer than base metal", hard: "≈ base metal", xtal: "fully γ (fcc), too briefly to grow" },
    ic: { grain: "mixed: original α + fine new grains", hard: "↑ slightly (M-A)", xtal: "α (bcc) + γ (fcc), pearlite → γ first" },
    sc: { grain: "unchanged", hard: "≈ or ↓ (tempering)", xtal: "α (bcc) + Fe₃C, no transformation" },
  };
  function phaseNow(T, Tpk, s) {
    const cooling = T < Tpk - 2, Ms = S.chem ? S.chem.Ms : NaN;
    if (T >= s.Tm) return ["Liquid weld pool", "fz"];
    if (!cooling) return T > s.A3 ? ["Heating · austenite γ (fcc) forming and growing", "cg"] : T > s.A1 ? ["Heating · pearlite dissolved, α + γ", "ic"] : ["Heating · ferrite + pearlite, no change yet", "sc"];
    if (Tpk < s.A1) return ["Cooling · never transformed, only tempered", "sc"];
    if (T > 800) return [Tpk > s.A3 ? "Cooling · still austenite γ" : "Cooling · α + γ", "cg"];
    if (T > 500) return ["Cooling through 800–500 °C · γ is transforming now", "ic"];
    if (isFinite(Ms) && T < Ms && S.res.t85 < 15) return ["Below Mₛ · any untransformed γ becomes martensite", "fg"];
    return ["Transformation finished · microstructure fixed", "sc"];
  }
  let secInfoT = 0;
  function drawSection() {
    const cv = $("secCv"); if (!A.geo || !cv.clientWidth) return;
    const r = S.res, s = r.s, G = A.geo, thick = r.model === "thick";
    { const hm = Math.min(G.half * 1000, Math.max(r.radii.A1 * 1.5, S.probeY * 1.15, 3)), dp = Math.min(s.g, thick ? Math.max(hm * 0.9, 2) : s.g), ww = cv.clientWidth, bw = ww < 460 ? 92 : 126;
      const need = Math.round(22 + 24 + Math.max(120, (dp * (ww - bw - 22)) / (2 * hm))); cv.dataset.h = Math.min(250, need); }
    const { g, w, h } = setupCanvas(cv);
    const halfmm = Math.min(G.half * 1000, Math.max(r.radii.A1 * 1.5, S.probeY * 1.15, 3)), depth = Math.min(s.g, thick ? Math.max(halfmm * 0.9, 2) : s.g);
    if (A.secHalf !== halfmm) { A.secHalf = halfmm; A.maxSec = null; }
    const narrowS = w < 460, barW = w < 460 ? 92 : 126, Lm = 8, Tm_ = 22, Bm = 24;
    const sc = Math.min((w - barW - Lm - 14) / (2 * halfmm), (h - Tm_ - Bm) / depth), W_ = 2 * halfmm * sc, H_ = depth * sc;
    const cx = Lm + (w - barW - Lm - 14) / 2, x0 = cx - W_ / 2, top = Tm_ + (h - Tm_ - Bm - H_) / 2;
    const nx = 120, nz = 40, xi = G.xp - A.xs;
    if (!A.maxSec || A.maxSec.length !== nx * nz) A.maxSec = new Float32Array(nx * nz).fill(s.T0);
    const img = g.createImageData(nx, nz), f = (yy, zz) => (thick ? W.Tthick(s, xi, yy, zz) : W.Tthin(s, xi, yy));
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const yy = (-halfmm + (2 * halfmm * (i + 0.5)) / nx) / 1000, zz = ((depth * (j + 0.5)) / nz) / 1000, T = f(yy, zz), k = j * nx + i;
      if (T > A.maxSec[k]) A.maxSec[k] = T;
      const z = W.zoneOf(A.maxSec[k], s), base = z === "sc" ? [74, 69, 80] : hex(ZCOL[z]), hot = tcol(s, T), a = Math.min(1, (T - s.T0) / 600);
      const c = base.map((v, q) => Math.round(v * (1 - a) + hot[q] * a)), o = k * 4; img.data[o] = c[0]; img.data[o + 1] = c[1]; img.data[o + 2] = c[2]; img.data[o + 3] = 255;
    }
    const off = document.createElement("canvas"); off.width = nx; off.height = nz; off.getContext("2d").putImageData(img, 0, 0);
    g.imageSmoothingEnabled = true; g.drawImage(off, x0, top, W_, H_);
    // predicted final zone boundaries (dashed) and zone names
    g.save(); g.beginPath(); g.rect(x0, top, W_, H_); g.clip(); g.setLineDash([4, 3]); g.lineWidth = 1.2;
    const bounds = [["fz", r.radii.Tm], ["cg", r.radii.CG], ["fg", r.radii.A3], ["ic", r.radii.A1]];
    bounds.forEach(([z, rad]) => { g.strokeStyle = "rgba(255,255,255,.55)"; g.beginPath(); if (thick) g.arc(cx, top, rad * sc, 0, Math.PI); else { g.moveTo(cx - rad * sc, top); g.lineTo(cx - rad * sc, top + H_); g.moveTo(cx + rad * sc, top); g.lineTo(cx + rad * sc, top + H_); } g.stroke(); });
    g.setLineDash([]);
    // zone names in a column beside the HAZ, each with a leader to its band on the top surface
    const segs = [["FZ", "fz", 0, r.radii.Tm], ["CG", "cg", r.radii.Tm, r.radii.CG], ["FG", "fg", r.radii.CG, r.radii.A3], ["IC", "ic", r.radii.A3, r.radii.A1]];
    let lx = cx + r.radii.A1 * sc + 18, right = true, row = false; if (lx + 26 > x0 + W_) { lx = cx - r.radii.A1 * sc - 18; right = false; if (lx - 26 < x0) row = true; }
    g.font = "700 10.5px system-ui, sans-serif"; g.textBaseline = "middle";
    segs.forEach(([lab, z, a, b], k) => {
      if (row) { // no room beside the HAZ: a row of labels along the bottom, leaders up to the left half of the top surface
        const xm = cx - ((a + b) / 2) * sc, bx_ = x0 + 4 + k * 30, by_ = thick ? top + H_ - 10 : top + H_ - 34, ay = thick ? top + 1.5 : top + H_ - 1.5;
        g.strokeStyle = "rgba(255,255,255,.6)"; g.lineWidth = 1; g.beginPath(); g.moveTo(xm, ay); g.lineTo(bx_ + 13, thick ? by_ - 7 : by_ + 7); g.stroke();
        g.fillStyle = ZCOL[z]; g.fillRect(bx_, by_ - 7, 26, 14); g.fillStyle = "#fff"; g.textAlign = "center"; g.fillText(lab, bx_ + 13, by_); return;
      }
      const xm = cx + (right ? 1 : -1) * ((a + b) / 2) * sc, ly = top + 12 + k * 15;
      g.strokeStyle = "rgba(255,255,255,.75)"; g.lineWidth = 1; g.beginPath(); g.moveTo(xm, top + 1.5); g.lineTo(lx + (right ? -3 : 3), ly); g.stroke();
      g.fillStyle = "#fff"; g.beginPath(); g.arc(xm, top + 1.5, 1.8, 0, 6.283); g.fill();
      g.fillStyle = ZCOL[z]; g.fillRect(right ? lx : lx - 26, ly - 7, 26, 14); g.fillStyle = "#fff"; g.textAlign = "center"; g.fillText(lab, right ? lx + 13 : lx - 13, ly);
    });
    if (!row && x0 + W_ - (cx + r.radii.A1 * sc) > 40) { g.fillStyle = "rgba(23,18,26,.72)"; g.fillRect(x0 + W_ - 30, top + H_ - 20, 26, 14); g.fillStyle = "#e7d9e2"; g.textAlign = "center"; g.fillText("BM", x0 + W_ - 17, top + H_ - 13); }
    g.restore();
    g.strokeStyle = "#b9a8b4"; g.lineWidth = 1.2; g.strokeRect(x0, top, W_, H_);
    // weld centreline and corners
    g.strokeStyle = "rgba(255,255,255,.35)"; g.setLineDash([2, 3]); g.beginPath(); g.moveTo(cx, top - 4); g.lineTo(cx, top + H_); g.stroke(); g.setLineDash([]);
    g.font = "11px system-ui, sans-serif"; g.fillStyle = "#e7d9e2"; g.textBaseline = "alphabetic";
    const yl = sig(halfmm, 2), bot = thick ? (depth < s.g ? `depth ${sig(depth, 2)} of ${s.g} mm` : `bottom, ${s.g} mm`) : `bottom surface, ${s.g} mm`;
    const narrowL = narrowS || W_ < 340; if (narrowL) { g.font = "10px system-ui, sans-serif"; }
    g.textAlign = "left"; g.fillText(narrowL ? `A · −${yl}` : `A · top surface, y −${yl} mm`, x0 + 12, top - 8); g.fillText(narrowL ? `A′ ${thick && depth < s.g ? "z " + sig(depth, 2) : "bottom"}` : `A′ · ${bot}`, x0 + 12, top + H_ + 15);
    g.textAlign = "right"; g.fillText(narrowL ? `+${yl} · B` : `y +${yl} mm, top surface · B`, x0 + W_ - 12, top - 8); g.fillText(narrowL ? `B′` : `y +${yl} mm · B′`, x0 + W_ - 12, top + H_ + 15);
    g.textAlign = "center"; g.fillStyle = "#c9b3c3"; g.fillText(narrowL ? "O" : "℄ weld (O)", cx, top + H_ + 15);
    badge(g, x0, top, "A", "#fde047"); badge(g, x0 + W_, top, "B", "#fde047");
    // thermocouple
    const px = cx + S.probeY * sc; g.fillStyle = "#fde047"; g.beginPath(); g.arc(px, top, 5, 0, 6.283); g.fill(); g.strokeStyle = "#17121a"; g.lineWidth = 1.5; g.stroke();
    // colour bar: temperature, zone column, markers
    const bx = w - barW + 6, by0 = top, by1 = top + H_, Tmax = s.Tm + 150, TY = (T) => by1 - ((Math.min(Tmax, Math.max(s.T0, T)) - s.T0) / (Tmax - s.T0)) * (by1 - by0);
    for (let yy = by0; yy <= by1; yy++) { const T = s.T0 + ((by1 - yy) / (by1 - by0)) * (Tmax - s.T0), c = tcol(s, T); g.fillStyle = `rgb(${c[0]},${c[1]},${c[2]})`; g.fillRect(bx, yy, 12, 1.5); }
    [["fz", s.Tm, Tmax], ["cg", W.CG_LIMIT, s.Tm], ["fg", s.A3, W.CG_LIMIT], ["ic", s.A1, s.A3], ["sc", s.T0, s.A1]].forEach(([z, a, b]) => { g.fillStyle = ZCOL[z]; g.fillRect(bx + 14, TY(b), 8, TY(a) - TY(b)); });
    g.strokeStyle = "#b9a8b4"; g.lineWidth = 1; g.strokeRect(bx, by0, 22, by1 - by0);
    g.font = "10.5px system-ui, sans-serif"; g.textAlign = "left"; g.textBaseline = "middle";
    const tk = [[s.Tm, `Tm ${s.Tm}`], [W.CG_LIMIT, "1100"], [s.A3, `A₃ ${s.A3}`], [s.A1, `A₁ ${s.A1}`], [s.T0, `${s.T0} °C`]];
    if (S.chem) tk.push([S.chem.Ms, `Mₛ ${Math.round(S.chem.Ms)}`]);
    let lastY = -99; tk.sort((a, b) => b[0] - a[0]).forEach(([T, lab]) => { let y = TY(T); if (y - lastY < 11) y = lastY + 11; lastY = y; g.fillStyle = lab.startsWith("Mₛ") ? "#7dd3fc" : "#e7d9e2"; g.fillRect(bx + 22, TY(T), 4, 1); g.fillText(lab, bx + 29, y); });
    const Tnow = A.rec.length ? A.rec[A.rec.length - 1].T : s.T0, Tpk = A.rec.length ? Math.max(...A.rec.map((q) => q.T)) : s.T0;
    g.strokeStyle = "#fff"; g.lineWidth = 2; g.beginPath(); g.moveTo(bx - 4, TY(Tpk)); g.lineTo(bx + 26, TY(Tpk)); g.stroke();
    g.fillStyle = "#fde047"; g.beginPath(); g.moveTo(bx - 1, TY(Tnow)); g.lineTo(bx - 8, TY(Tnow) - 5); g.lineTo(bx - 8, TY(Tnow) + 5); g.closePath(); g.fill();
    g.fillStyle = "#c9b3c3"; g.textAlign = "left"; g.textBaseline = "alphabetic"; g.fillText("°C", bx, by0 - 7);
    const now = performance.now(); if (now - secInfoT > 180) { secInfoT = now; renderSecInfo(Tnow, Tpk); }
  }
  function renderSecInfo(Tnow, Tpk) {
    const el = $("secInfo"); if (!el || !S.res) return;
    const r = S.res, s = r.s, zFinal = W.zoneOf(W.peakT(s, r.model, S.probeY / 1000).Tp, s), [ph, pc] = phaseNow(Tnow, Tpk, s), m = ZMS[zFinal];
    el.innerHTML = `<div class="si-now"><span class="si-dot" style="background:rgb(${tcol(s, Tnow).join(",")})"></span><b>${ph}</b><span class="si-t">TC ${Math.round(Tnow)} °C · peak ${Math.round(Tpk)} °C</span></div>
      <div class="si-grid"><div><span>Ends up as</span><b style="color:${zFinal === "sc" ? "#e7d9e2" : "#fff"}"><i style="background:${ZCOL[zFinal]}"></i>${ZNAME[zFinal]}</b></div>
      <div class="wide"><span>Likely microstructure at t₈/₅ ${sig(r.t85, 2)} s ${tipBtn("Coarse- and fine-grained HAZ: predicted from this steel&#39;s TTT curves (Li et al. 1998) along the Rosenthal cooling curve, with the grain sizes set on the diagrams page. Other zones: what typically happens there. Estimates, not a measured CCT diagram.")}</span><b>${product(r.t85, zFinal)}</b></div></div><details class="mini" id="siMore"${S.siOpen ? " open" : ""}><summary>More metallurgy at this spot</summary><div class="si-grid"><div><span>Crystal structure</span><b>${m.xtal}</b></div><div><span>Grain size</span><b>${m.grain}</b></div><div><span>Hardness tendency</span><b>${m.hard}</b></div></div></details>`;
    $("siMore").addEventListener("toggle", (e) => { S.siOpen = e.target.open; });
  }
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  $("playBtn").addEventListener("click", () => { A.playing = !A.playing; $("playBtn").setAttribute("aria-pressed", A.playing); $("playBtn").textContent = A.playing ? "❚❚ Pause" : "▶ Play"; });
  $("rateBtn").addEventListener("click", () => { A.rate = A.rate === 1 ? 3 : A.rate === 3 ? 10 : A.rate === 10 ? 30 : 1; $("rateBtn").textContent = "×" + A.rate; });
  $("againBtn").addEventListener("click", () => restartWeld());

  // ---------- instruments ----------
  function renderGauges() {
    const r = S.res, el = $("gauges");
    if (!r) { el.innerHTML = `<div class="verdict2 in"><div class="vh">✎ Waiting for valid settings</div></div>`; $("gaugeTab").innerHTML = ""; return; }
    const tMin = num($("tMin").value), tMax = num($("tMax").value), inT = r.t85 >= tMin && r.t85 <= tMax;
    const ang = (t) => Math.PI + (Math.log10(Math.min(100, Math.max(1, t))) / 2) * Math.PI;   // 1–100 s on a half dial
    const arc = (a0, a1, rr) => `M ${60 + rr * Math.cos(a0)} ${62 + rr * Math.sin(a0)} A ${rr} ${rr} 0 0 1 ${60 + rr * Math.cos(a1)} ${62 + rr * Math.sin(a1)}`;
    const na = ang(r.t85);
    const tot = r.haz + r.fzHalf, seg = (v, c) => `<span style="flex:${Math.max(v, 0.001)};background:${c}"></span>`;
    el.innerHTML = verdictHTML(r); $("gaugeTab").innerHTML = `
      <div class="gauge"><div class="gk">Net heat input ${tipBtn("H<sub>net</sub> = η·V·I / v: the energy that enters the plate per mm of weld.")}</div><div class="gv">${sig(r.s.HnetKJmm, 3)} <small>kJ/mm</small></div><div class="gs">${sig(r.s.q, 3)} W at ${r.s.v} mm/s · gross ${sig(r.s.HgrossKJmm, 3)}</div></div>
      <div class="gauge"><div class="gk">Cooling time t₈/₅ ${tipBtn("Seconds to cool from 800 to 500 °C at the centreline (EN 1011-2). Green band: your target. Dial is logarithmic, 1–100 s.")}</div>
        <svg viewBox="0 0 120 70" aria-hidden="true"><path d="${arc(Math.PI, 2 * Math.PI, 48)}" stroke="#e2e5e9" stroke-width="10" fill="none"/>${isFinite(tMin) && isFinite(tMax) ? `<path d="${arc(ang(tMin), ang(tMax), 48)}" stroke="#22c55e" stroke-width="10" fill="none"/>` : ""}<line x1="60" y1="62" x2="${60 + 44 * Math.cos(na)}" y2="${62 + 44 * Math.sin(na)}" stroke="#1a1d22" stroke-width="3" stroke-linecap="round"/><circle cx="60" cy="62" r="5" fill="#1a1d22"/><text x="10" y="69" font-size="8" fill="#6b7380">1</text><text x="56" y="11" font-size="8" fill="#6b7380">10</text><text x="102" y="69" font-size="8" fill="#6b7380">100 s</text></svg>
        <div class="gv" style="text-align:center">${sig(r.t85, 3)} <small>s</small></div></div>
      <div class="gauge"><div class="gk">HAZ ruler, one side ${tipBtn("From the weld centre outwards: half the fusion zone, then coarse-grained, fine-grained and intercritical HAZ, to scale.")}</div>
        <div style="display:flex;height:16px;border-radius:6px;overflow:hidden;margin:8px 0 4px">${seg(r.fzHalf, ZCOL.fz)}${seg(r.zones.cg, ZCOL.cg)}${seg(r.zones.fg, ZCOL.fg)}${seg(r.zones.ic, ZCOL.ic)}</div>
        <div class="gv">${sig(r.haz, 3)} <small>mm HAZ</small></div><div class="gs">FZ ${sig(r.fzWidth, 3)} mm wide · total ${sig(tot, 3)} mm from centre</div></div>
      <div class="gauge"><div class="gk">Heat flow</div><div class="gv" style="font-size:20px">${r.model === "thick" ? "Thick · 3-D" : "Thin · 2-D"}</div><div class="gs">τ = ${sig(r.tau, 2)} (${r.band}) · d<sub>t</sub> ${sig(r.dt, 3)} mm</div></div>
      `;
    $("readout").innerHTML = `q = ηVI = <b>${sig(r.s.q, 4)} W</b><br>H<sub>net</sub> = q / v = <b>${sig(r.s.HnetKJmm, 3)} kJ/mm</b><br>α = k / ρC = <b>${sig(r.s.alpha * 1e6, 3)} mm²/s</b>${$("useChem").checked && S.chem ? `<br>A₁ ${Math.round(S.chem.Ac1)} · A₃ ${Math.round(S.chem.Ac3)} °C from chemistry` : ""}`;
  }

  // =====================================================================
  //  THERMAL-CYCLE RAIL (navigation)
  // =====================================================================
  const NODES = [
    { n: 1, x: 55, l: "Heat", s: "melt pool, widths" }, { n: 2, x: 200, l: "Hot zones", s: "HAZ, Fe–C" }, { n: 3, x: 340, l: "Cooling", s: "t₈/₅, preheat" },
    { n: 4, x: 468, l: "Steel", s: "chemistry, CE" }, { n: 9, x: 590, l: "Diagrams", s: "TTT, phases" }, { n: 8, x: 712, l: "Experiments", s: "change one thing" },
    { n: 5, x: 830, l: "Check", s: "real weld photo" }, { n: 6, x: 945, l: "Settings", s: "good I and v" }, { n: 7, x: 1050, l: "Summary", s: "verdict, downloads" },
  ];
  const nodeOf = (n) => NODES.find((o) => o.n === n), idxOf = (n) => NODES.findIndex((o) => o.n === n);
  let RW = 1100; const RX = (x) => (x * RW) / 1100;
  const railY0 = (x) => { const tp = 235, rise = x < tp ? Math.exp(-Math.pow((x - tp) / 95, 2)) : Math.exp(-(x - tp) / 260); return 82 - 60 * rise; };
  const railY = (xp) => railY0((xp * 1100) / RW);
  function buildRail() {
    const svg = $("railSvg"); RW = Math.max(320, svg.clientWidth || 1100); svg.setAttribute("viewBox", `0 0 ${RW} 112`); svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
    const narrow = RW < 700; svg.classList.toggle("narrow", narrow);
    let d = ""; for (let x = 10; x <= RW - 10; x += 4) d += (x === 10 ? "M" : "L") + x + " " + railY(x).toFixed(1);
    svg.innerHTML = `<defs><linearGradient id="rg" x1="0" x2="1"><stop offset="0" stop-color="#f5b971"/><stop offset="0.21" stop-color="#5b1440"/><stop offset="0.5" stop-color="#b5233f"/><stop offset="1" stop-color="#9aa2ad"/></linearGradient></defs>
      <rect x="10" y="${railY(800) - 2}" width="1080" height="0" />
      <path id="railPath" d="${d}" fill="none" stroke="url(#rg)" stroke-width="5" stroke-linecap="round"/>
      <circle id="railDot" r="9" fill="#fff" stroke="#9c4689" stroke-width="3" style="filter:drop-shadow(0 0 6px rgba(156,70,137,.7))"/>` +
      NODES.map((o) => { const x = RX(o.x), y = railY(x), ly = Math.min(96, y + 28), lx = Math.max(narrow ? 34 : 48, Math.min(RW - (narrow ? 34 : 48), x)), hw = Math.min(46, (RW * 0.115) / 2); return `<g class="node" data-n="${o.n}" role="tab" tabindex="0" aria-controls="st${o.n}" aria-label="${idxOf(o.n) + 1}. ${o.l}: ${o.s}"><rect x="${x - hw}" y="${y - 16}" width="${2 * hw}" height="${ly - y + 32}" fill="transparent"/><circle class="ring" cx="${x}" cy="${y}" r="13"/><text class="n" x="${x}" y="${y}">${idxOf(o.n) + 1}</text><circle class="st" id="rs${o.n}" cx="${x + 10}" cy="${y - 10}" r="4.5" fill="transparent"/><text class="l" x="${lx}" y="${ly}">${o.l}</text><text class="s" x="${lx}" y="${ly + 13}">${o.s}</text></g>`; }).join("");
    svg.querySelectorAll(".node").forEach((g) => { g.addEventListener("click", () => go(+g.dataset.n)); g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(+g.dataset.n); } if (e.key === "ArrowRight") go(NODES[Math.min(NODES.length - 1, idxOf(S.station) + 1)].n); if (e.key === "ArrowLeft") go(NODES[Math.max(0, idxOf(S.station) - 1)].n); }); });
    NODES.forEach((o, i) => { const h2 = $("st" + o.n)?.querySelector(".sh h2"); if (h2) h2.textContent = h2.textContent.replace(/^\d+ · /, `${i + 1} · `); });
    dotX = RX(nodeOf(S.station || 1).x); placeDot(dotX, true);
    $("railSvg").querySelectorAll(".node").forEach((g) => { const on = +g.dataset.n === S.station; g.classList.toggle("on", on); g.setAttribute("aria-selected", on); });
    railStatus();
  }
  let dotX = 70;
  function placeDot(x, now) {
    const from = dotX, t0 = performance.now(), dur = now ? 0 : 500;
    const step = (t) => { const k = dur ? Math.min(1, (t - t0) / dur) : 1, e = 1 - Math.pow(1 - k, 3), xx = from + (x - from) * e; $("railDot").setAttribute("cx", xx); $("railDot").setAttribute("cy", railY(xx)); if (k < 1) requestAnimationFrame(step); else dotX = x; };
    requestAnimationFrame(step);
  }
  function go(n) {
    S.station = n; document.querySelectorAll(".station").forEach((s) => { s.hidden = s.id !== "st" + n; });
    $("railSvg").querySelectorAll(".node").forEach((g) => { const on = +g.dataset.n === n; g.classList.toggle("on", on); g.setAttribute("aria-selected", on); });
    placeDot(RX(nodeOf(n).x)); setTimeout(() => drawStation(n), 30);
  }
  function railStatus() {
    if (!$("rs1")) return; const r = S.res, set = (n, c) => { const e = $("rs" + n); if (e) e.setAttribute("fill", { ok: "#22c55e", wa: "#f59e0b", er: "#ef4444", in: "#6366f1" }[c] || "transparent"); };
    set(1, r ? (r.warns.length ? "wa" : "ok") : "er"); set(2, r ? "ok" : ""); set(3, r ? (r.t85 >= num($("tMin").value) && r.t85 <= num($("tMax").value) ? "ok" : "wa") : "");
    set(4, S.chem ? (S.chem.CE > 0.45 ? "wa" : "ok") : "in"); set(5, S.imgMeas && isFinite(S.imgMeas.haz) ? "ok" : "in"); set(6, S.opt ? (S.opt.win.best ? "ok" : "wa") : ""); set(7, r ? "ok" : ""); set(8, S.runs.length ? "ok" : "in"); set(9, S.ttt ? (S.ttt.assumed ? "in" : S.ttt.cg.res.M > 0.5 ? "wa" : "ok") : "");
  }

  // =====================================================================
  //  STATIONS
  // =====================================================================
  function kv(k, v, s, cls, tip) { return `<div class="kv ${cls || ""}"><div class="k">${k}${tip ? tipBtn(tip) : ""}</div><div class="v">${v}</div>${s ? `<div class="s">${s}</div>` : ""}</div>`; }
  // ---- 1 heat source
  function renderS1() {
    const r = S.res; if (!r) { $("eqLive").innerHTML = `<div class="msg in">✎ Set valid parameters on the power source.</div>`; $("resKvs").innerHTML = ""; $("modelWhy").innerHTML = ""; $("pubCmp").innerHTML = ""; return; }
    const s = r.s;
    $("eqLive").innerHTML = `<span class="eqbox">q = η·V·I = ${s.eta} × ${s.V} × ${s.I} = <span class="live">${sig(s.q, 4)} W</span></span><span class="eqbox">H<sub>net</sub> = q / v = <span class="live">${sig(s.HnetKJmm, 3)} kJ/mm</span></span>
      <span class="eqbox">${r.model === "thick" ? "T − T₀ = q / (2πkR) · e<sup>−v(R+ξ)/2α</sup>" : "T − T₀ = q / (2πkg) · e<sup>−vξ/2α</sup> K₀(vr/2α)"} ${tipBtn(r.model === "thick" ? "Rosenthal's thick-plate solution: a point source moving at v over a semi-infinite plate. R is the distance from the arc, ξ the distance along the weld (positive ahead) [1]." : "Rosenthal's thin-plate solution: a line source through the whole thickness g. K₀ is the modified Bessel function of the second kind [1][7].")}</span>`;
    $("resKvs").innerHTML = [
      kv("Fusion zone", sig(r.fzWidth, 3) + " <small>mm</small>", "wide, where the peak ≥ Tm", "main", "Twice the distance from the weld line at which the peak temperature equals the melting point."),
      kv("HAZ, each side", sig(r.haz, 3) + " <small>mm</small>", `${sig(r.hazTotal, 3)} mm edge to edge`, "main", "From the fusion line to where the peak falls to A₁."),
      kv("Closed-form check", `${sig(r.closed.thick, 3)} / ${sig(r.closed.thin, 3)} <small>mm</small>`, "HAZ: thick far-field / thin Adams", "", "Quick formulas used in the literature [3][4][6]. The gap from the full solution shows how much the near-field matters."),
      kv("Cooling rate, 550 °C", sig(r.cr550, 3) + " <small>°C/s</small>", "Rosenthal centreline", "", r.model === "thin" ? "2πkρC (g/H<sub>net</sub>)² (T − T₀)³ [2]" : "2πk (T − T₀)² / H<sub>net</sub> [2]"),
    ].join("");
    $("modelWhy").innerHTML = `<b>Thick or thin?</b><div class="chain"><span class="t">${sig(r.dt, 3)} mm<small>transition thickness d<sub>t</sub> [5]</small></span><span>vs</span><span class="t">${fmt(s.g, 1)} mm<small>your plate</small></span><span>→</span><span class="t ew">${r.auto}<small>rule's choice</small></span><span class="t">τ ${sig(r.tau, 2)}<small>${r.band} [2]</small></span></div>${r.warns.length ? `<div class="msg wa">${r.warns.map(esc).join(" ")}</div>` : ""}`;
    if (S.pub != null) {
      const c = W.PUBLISHED.cases[S.pub], b = { ...W.PUBLISHED.base, v: c.v }, th = W.predict({ ...b, model: "thick" }), tn = W.predict({ ...b, model: "thin" }), wf = W.weightingFactor(c.hazMeasured, th.haz, tn.haz, th.t85, tn.t85);
      $("pubCmp").innerHTML = `<h3 style="font-size:16px;margin:16px 0 6px">Published case ${c.label}: measured against predicted ${tipBtn("Poorhaydari, Patchett &amp; Ivey, Welding Journal 2005 [6]. HAZ = fusion boundary (T<sub>s</sub> 1500 °C) to A₁ 695 °C, below the centreline." + (c.note ? " " + c.note + "." : ""))}</h3>
        <div class="scroll"><table><thead><tr><th></th><th class="n">Measured</th><th class="n">Thick plate</th><th class="n">Thin plate</th><th class="n">Paper's thick / thin</th></tr></thead><tbody>
        <tr><td>HAZ width (mm)</td><td class="n">${fmt(c.hazMeasured, 2)}</td><td class="n">${sig(th.haz, 3)}</td><td class="n">${sig(tn.haz, 3)}</td><td class="n">${c.hazThickPaper} / ${c.hazThinPaper}</td></tr>
        <tr><td>t₈/₅ (s)</td><td class="n">${fmt(c.t85Measured, 1)}</td><td class="n">${sig(th.t85, 3)}</td><td class="n">${sig(tn.t85, 3)}</td><td class="n">–</td></tr></tbody></table></div>
        <div class="msg ${wf.inRange ? "ok" : "wa"}"><b>The 8 mm plate is in between.</b> Weighting factor F = ${fmt(wf.F, 2)} (0 thick, 1 thin) [6]; t<sub>8/5</sub> ≈ ${sig(wf.t85, 3)} s against ${c.t85Measured} s measured.</div>`;
    } else $("pubCmp").innerHTML = "";
  }
  function drawMap() {
    const cv = $("mapCv"); if (!S.res || !cv.clientWidth) return;
    const r = S.res, s = r.s, f = W.field(s, r.model), { g, w, h } = setupCanvas(cv), L = 46, R = 12, T = 12, B = 40, pw = w - L - R, ph = h - T - B;
    const half = Math.max(r.radii.A1 * 1.7, 3) / 1000, ahead = half * 0.9, behind = half * (pw / ph) * 2 - ahead;
    const X = (xi) => L + ((xi + behind) / (ahead + behind)) * pw, Y = (y) => T + (1 - (y + half) / (2 * half)) * ph; S.mapGeo = { L, T, pw, ph, behind, ahead, half };
    const nx = Math.min(300, Math.round(pw / 2)), ny = Math.round((nx * ph) / pw), grid = [], img = g.createImageData(nx, ny);
    for (let j = 0; j < ny; j++) { const y = half - (2 * half * (j + 0.5)) / ny, row = []; for (let i = 0; i < nx; i++) { const xi = -behind + ((ahead + behind) * (i + 0.5)) / nx, t = f(xi, y); row.push(t); const c = tcol(s, t), o = (j * nx + i) * 4; img.data[o] = c[0]; img.data[o + 1] = c[1]; img.data[o + 2] = c[2]; img.data[o + 3] = 255; } grid.push(row); }
    const off = document.createElement("canvas"); off.width = nx; off.height = ny; off.getContext("2d").putImageData(img, 0, 0); g.drawImage(off, L, T, pw, ph);
    const cx = pw / nx, cy = ph / ny;
    [[s.Tm, "#fff"], [W.CG_LIMIT, "#f0c6dd"], [s.A3, "#ffd2a8"], [s.A1, "#fde047"]].forEach(([lev, col]) => { g.strokeStyle = col; g.lineWidth = 1.6; g.beginPath();
      for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = grid[j][i], b = grid[j][i + 1], c = grid[j + 1][i + 1], d = grid[j + 1][i], pts = [], x0 = L + (i + 0.5) * cx, y0 = T + (j + 0.5) * cy;
        const e = (p, q, x1, y1, x2, y2) => { if ((p - lev) * (q - lev) < 0) { const t = (lev - p) / (q - p); pts.push([x1 + (x2 - x1) * t, y1 + (y2 - y1) * t]); } };
        e(a, b, x0, y0, x0 + cx, y0); e(b, c, x0 + cx, y0, x0 + cx, y0 + cy); e(d, c, x0, y0 + cy, x0 + cx, y0 + cy); e(a, d, x0, y0, x0, y0 + cy);
        if (pts.length >= 2) { g.moveTo(pts[0][0], pts[0][1]); g.lineTo(pts[1][0], pts[1][1]); } } g.stroke(); });
    // dimension lines behind the arc where the widths are final
    // peak-temperature envelope: behind the widest point of each isotherm, the zone boundary is frozen in
    const xiTm = W.peakT(s, r.model, r.radii.Tm / 1000).xi, xiA1 = W.peakT(s, r.model, r.radii.A1 / 1000).xi;
    g.setLineDash([5, 4]); g.lineWidth = 1.2;
    [[r.radii.Tm, xiTm, "rgba(255,255,255,.75)"], [r.radii.A1, xiA1, "rgba(253,224,71,.85)"]].forEach(([rad, xi, col]) => { g.strokeStyle = col; [1, -1].forEach((sg) => { g.beginPath(); g.moveTo(L, Y((sg * rad) / 1000)); g.lineTo(X(xi), Y((sg * rad) / 1000)); g.stroke(); }); });
    g.setLineDash([]);
    const dim = (r1, r2, col, lab, xi) => { g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 1.5; const ya = Y(r1 / 1000), yb = Y(r2 / 1000), xx = X(xi); g.beginPath(); g.moveTo(xx, ya); g.lineTo(xx, yb); [ya, yb].forEach((yy) => { g.moveTo(xx - 5, yy); g.lineTo(xx + 5, yy); }); g.strokeStyle = "#17121a"; g.lineWidth = 4; g.stroke(); g.strokeStyle = col; g.lineWidth = 1.6; g.stroke(); g.font = "700 11.5px system-ui, sans-serif"; g.textAlign = "left"; g.textBaseline = "middle"; const tw = g.measureText(lab).width, ty = (ya + yb) / 2, tx = Math.min(xx + 8, L + pw - tw - 6); g.fillStyle = "rgba(23,18,26,.78)"; g.fillRect(tx - 4, ty - 9, tw + 8, 18); g.fillStyle = col; g.fillText(lab, tx, ty); };
    dim(-r.radii.Tm, r.radii.Tm, "#fff", `FZ ${sig(r.fzWidth, 3)} mm`, xiTm); dim(r.radii.Tm, r.radii.A1, "#fde047", `HAZ ${sig(r.haz, 3)} mm`, xiA1);
    g.font = "12px system-ui, sans-serif"; g.fillStyle = "#6b7380"; g.textBaseline = "middle"; g.textAlign = "center"; ticks(-behind * 1000, ahead * 1000, 7).forEach((v) => g.fillText(sig(v, 2), X(v / 1000), T + ph + 14)); g.textAlign = "right"; ticks(-half * 1000, half * 1000, 5).forEach((v) => g.fillText(sig(v, 2), L - 6, Y(v / 1000)));
    g.strokeStyle = "#1a1d22"; g.lineWidth = 1.2; g.strokeRect(L, T, pw, ph); g.fillStyle = "#1a1d22"; g.textAlign = "center"; g.fillText("ξ (mm), arc at 0, travelling right", L + pw / 2, T + ph + 30);
    $("mapCap").innerHTML = `Isotherms: <b style="color:#555">white</b> Tm ${s.Tm} °C · pink 1100 °C · peach A₃ ${s.A3} °C · yellow A₁ ${s.A1} °C. ${r.model === "thick" ? "Surface of a thick plate." : "Same through the thickness (thin plate)."} Each width is measured where its isotherm is widest, just behind the arc; dashed lines carry it back along the finished weld.`;
  }
  // ---- 2 peak temperature, Fe–C, zones
  function drawTp() {
    const cv = $("tpCv"); if (!S.res || !cv.clientWidth) return;
    const r = S.res, s = r.s, { g, w, h } = setupCanvas(cv), L = 56, R = 12, T = 12, B = 40, pw = w - L - R, ph = h - T - B;
    const xMax = r.radii.A1 * 1.8, Tmax = Math.min(2200, s.Tm + 450), pts = [];
    for (let k = 1; k <= 140; k++) { const d = (xMax * k) / 140; pts.push([d, W.peakT(s, r.model, d / 1000).Tp]); }
    const X = (d) => L + (d / xMax) * pw, Y = (t) => T + (1 - (t - s.T0) / (Tmax - s.T0)) * ph;
    [["fz", 0, r.radii.Tm], ["cg", r.radii.Tm, r.radii.CG], ["fg", r.radii.CG, r.radii.A3], ["ic", r.radii.A3, r.radii.A1]].forEach(([z, a, b]) => { g.fillStyle = ZCOL[z] + "33"; g.fillRect(X(a), T, X(b) - X(a), ph); });
    frame(g, L, T, pw, ph, ticks(0, xMax, 6), ticks(s.T0, Tmax, 6), X, Y, "distance from the weld line (mm)", "peak temperature (°C)", (v) => sig(v, 2), (v) => Math.round(v));
    [[s.Tm, "Tm"], [W.CG_LIMIT, "1100"], [s.A3, "A₃"], [s.A1, "A₁"]].forEach(([t, l]) => { g.strokeStyle = "#9aa2ad"; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(L, Y(t)); g.lineTo(L + pw, Y(t)); g.stroke(); g.setLineDash([]); g.fillStyle = "#555c68"; g.textAlign = "right"; g.font = "11px system-ui, sans-serif"; g.fillText(l, L + pw - 4, Y(t) - 7); });
    g.save(); g.beginPath(); g.rect(L, T, pw, ph); g.clip(); g.strokeStyle = "#1a1d22"; g.lineWidth = 2.4; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1])))); g.stroke(); g.restore();
    const tp = W.peakT(s, r.model, S.probeY / 1000).Tp, px = X(S.probeY); g.strokeStyle = "#ca8a04"; g.lineWidth = 2; g.beginPath(); g.moveTo(px, T); g.lineTo(px, T + ph); g.stroke(); g.beginPath(); g.arc(px, Y(Math.min(tp, Tmax)), 7, 0, 6.283); g.fillStyle = "#fde047"; g.fill(); g.strokeStyle = "#1a1d22"; g.stroke();
    g.font = "700 12px system-ui, sans-serif"; g.fillStyle = "#1a1d22"; g.textAlign = px > L + pw * 0.6 ? "right" : "left"; g.fillText(`TC ${sig(S.probeY, 3)} mm → ${tp > s.Tm ? "melted" : Math.round(tp) + " °C"}`, px + (px > L + pw * 0.6 ? -10 : 10), Y(Math.min(tp, Tmax)) - 12);
    cv._map = { L, pw, xMax };
  }
  dragProbe($("tpCv"), (x, y, rc) => { const m = $("tpCv")._map; return ((x - m.L) / m.pw) * m.xMax; });
  function drawFeC() {
    const cv = $("fecCv"); if (!S.res || !cv.clientWidth) return;
    const r = S.res, s = r.s, { g, w, h } = setupCanvas(cv), L = 50, R = 12, T = 12, B = 40, pw = w - L - R, ph = h - T - B, cMax = 1.0, t0 = 600, t1 = 1600;
    const X = (c) => L + (c / cMax) * pw, Y = (t) => T + (1 - (t - t0) / (t1 - t0)) * ph;
    // phase fields (schematic)
    const poly = (pts, col) => { g.fillStyle = col; g.beginPath(); pts.forEach(([c, t], i) => (i ? g.lineTo(X(c), Y(t)) : g.moveTo(X(c), Y(t)))); g.closePath(); g.fill(); };
    const cs = []; for (let c = 0; c <= cMax; c += 0.02) cs.push(c);
    poly([[0, 912], ...cs.filter((c) => c <= 0.77).map((c) => [c, W.FEC.A3(c)]), ...cs.filter((c) => c >= 0.77).map((c) => [c, W.FEC.Acm(c)]), [cMax, 1148], ...cs.slice().reverse().map((c) => [c, Math.min(1495, W.FEC.solidus(c))]), [0, 1394]], "#f5e6f1");
    poly([[0, 727], [0.77, 727], ...cs.filter((c) => c <= 0.77).reverse().map((c) => [c, W.FEC.A3(c)])], "#e7eef7");
    poly([[0, 600], [cMax, 600], [cMax, 727], [0, 727]], "#f1f3f5");
    poly([...cs.map((c) => [c, W.FEC.liquidus(c)]), [cMax, 1600], [0, 1600]], "#fde9d4");
    frame(g, L, T, pw, ph, ticks(0, cMax, 5), ticks(t0, t1, 5), X, Y, "carbon (wt %)", "temperature (°C)", (v) => fmt(v, 1), (v) => v);
    g.strokeStyle = "#414852"; g.lineWidth = 1.6;
    const line = (fn, c0, c1) => { g.beginPath(); for (let c = c0; c <= c1 + 1e-9; c += 0.01) { const p = [X(c), Y(fn(c))]; c === c0 ? g.moveTo(...p) : g.lineTo(...p); } g.stroke(); };
    line(W.FEC.A3, 0, 0.77); line(W.FEC.Acm, 0.77, cMax); line(W.FEC.solidus, 0, cMax); line(W.FEC.liquidus, 0, cMax);
    g.beginPath(); g.moveTo(X(0.022), Y(727)); g.lineTo(X(cMax), Y(727)); g.stroke();
    g.font = "12px system-ui, sans-serif"; g.fillStyle = "#555c68"; g.textAlign = "center";
    g.fillText("γ austenite", X(0.55), Y(1000)); g.fillText("α + γ", X(0.18), Y(770)); g.fillText("α + Fe₃C", X(0.5), Y(660)); g.fillText("L", X(0.6), Y(1560)); g.fillText("A₁ 727 °C", X(0.88), Y(740));
    // the steel
    const C = S.chem && isFinite(+$("c_C").value) ? +$("c_C").value : 0.15, cx = X(Math.min(C, cMax));
    [["fz", s.Tm, 1600], ["cg", W.CG_LIMIT, s.Tm], ["fg", s.A3, W.CG_LIMIT], ["ic", s.A1, s.A3]].forEach(([z, a, b]) => { g.fillStyle = ZCOL[z]; g.fillRect(cx - 6, Y(Math.min(b, t1)), 12, Y(a) - Y(Math.min(b, t1))); });
    g.strokeStyle = "#1a1d22"; g.lineWidth = 1; g.strokeRect(cx - 6, Y(t1), 12, Y(s.A1) - Y(t1));
    const tp = Math.min(W.peakT(s, r.model, S.probeY / 1000).Tp, t1); g.beginPath(); g.arc(cx, Y(tp), 7, 0, 6.283); g.fillStyle = "#fde047"; g.fill(); g.strokeStyle = "#1a1d22"; g.lineWidth = 2; g.stroke();
    g.font = "700 12px system-ui, sans-serif"; g.fillStyle = "#1a1d22"; g.textAlign = "left"; g.fillText(`${fmt(C, 2)} % C${S.chem ? "" : " (assumed)"}`, cx + 12, Y(t1) + 12);
    $("fecCap").innerHTML = `The bar is your steel's carbon content; its colours are the HAZ zones at that composition. The yellow dot is the thermocouple's peak temperature. ${S.chem ? "" : "Enter the composition on page 4 to place the bar at your carbon."}`;
  }
  function renderZoneTbl() {
    const r = S.res; if (!r) { $("zoneTbl").innerHTML = ""; return; } const s = r.s;
    const rows = [["fz", `> ${s.Tm} °C`, r.fzHalf + " (half)", "Melted and resolidified as columnar grains growing from the fusion line; composition is a mix of base metal and filler."],
      ["cg", `${W.CG_LIMIT}–${s.Tm} °C`, r.zones.cg, "Austenite grains grow large near the melting point. Large prior-austenite grains raise hardenability, so on fast cooling this zone forms the hardest, least tough structures (martensite, upper bainite)."],
      ["fg", `${s.A3}–${W.CG_LIMIT} °C`, r.zones.fg, "Fully re-austenitised but too briefly for grains to grow, so it transforms to a fine ferrite–pearlite structure. Usually the toughest part of the HAZ."],
      ["ic", `${s.A1}–${s.A3} °C`, r.zones.ic, "Only partly austenitised. Carbon concentrates in the small austenite islands, which can transform to hard martensite–austenite (M-A) constituent on cooling."],
      ["sc", `< ${s.A1} °C`, NaN, "No phase change. Some tempering or spheroidising of pearlite; in cold-worked or quenched-and-tempered steel this region can soften."]];
    $("zoneTbl").innerHTML = `<thead><tr><th>Zone</th><th>Peak temperature</th><th class="n">Width, one side (mm)</th><th>What happens to the steel</th></tr></thead><tbody>` + rows.map(([z, t, wd, d]) => `<tr><td><span class="zoneChip" style="background:${ZCOL[z]};color:${z === "sc" ? "#414852" : "#fff"}">${ZNAME[z]}</span></td><td>${t}</td><td class="n">${isFinite(wd) ? sig(wd, 3) : (typeof wd === "string" ? sig(parseFloat(wd), 3) + " (half)" : "–")}</td><td class="small">${d}</td></tr>`).join("") + `<tr><td colspan="2"><b>Total HAZ, one side</b></td><td class="n"><b>${sig(r.haz, 3)}</b></td><td></td></tr></tbody>`;
  }
  // ---- 3 cooling
  function drawCycles() {
    const cv = $("cycCv"); if (!S.res || !cv.clientWidth) return;
    const r = S.res, s = r.s, { g, w, h } = setupCanvas(cv), L = 56, R = 12, T = 12, B = 40, pw = w - L - R, ph = h - T - B;
    const tEnd = Math.max(6, Math.min(400, r.t85 * 3 + 8)), tStart = -tEnd * 0.1;
    const ds = [[r.radii.Tm, "fz"], [r.radii.CG, "cg"], [r.radii.A3, "fg"], [r.radii.A1, "ic"]];
    const cyc = ds.map(([d, z]) => ({ d, z, pts: W.thermalCycle(s, r.model, d, tStart, tEnd, 300) }));
    const Tmax = Math.min(s.Tm * 1.12, Math.max(...cyc[0].pts.map((p) => p.T)));
    const X = (t) => L + ((t - tStart) / (tEnd - tStart)) * pw, Y = (T_) => T + (1 - (T_ - s.T0) / (Tmax - s.T0)) * ph;
    g.fillStyle = "rgba(156,70,137,0.10)"; g.fillRect(L, Y(800), pw, Y(500) - Y(800));
    frame(g, L, T, pw, ph, ticks(tStart, tEnd, 7), ticks(s.T0, Tmax, 6), X, Y, "time after the arc passes (s)", "temperature (°C)", (v) => sig(v, 3), (v) => Math.round(v));
    g.save(); g.beginPath(); g.rect(L, T, pw, ph); g.clip();
    cyc.forEach((c) => { g.strokeStyle = ZCOL[c.z]; g.globalAlpha = 0.9; g.lineWidth = 1.8; g.beginPath(); c.pts.forEach((p, i) => (i ? g.lineTo(X(p.t), Y(Math.min(p.T, Tmax))) : g.moveTo(X(p.t), Y(Math.min(p.T, Tmax))))); g.stroke(); }); g.globalAlpha = 1;
    if (S.chem) { g.strokeStyle = "#0369a1"; g.setLineDash([6, 4]); g.beginPath(); g.moveTo(L, Y(S.chem.Ms)); g.lineTo(L + pw, Y(S.chem.Ms)); g.stroke(); g.setLineDash([]); g.fillStyle = "#0369a1"; g.font = "700 11.5px system-ui, sans-serif"; g.textAlign = "left"; g.fillText(`M_s ≈ ${Math.round(S.chem.Ms)} °C (Andrews)`, L + 6, Y(S.chem.Ms) - 8); }
    // live thermocouple record, aligned so the arc passes at t = 0
    if (A.rec.length > 1 && A.geo) { const tPass = (A.geo.xp - 0) / s.vS, t0 = A.rec[0].t; g.strokeStyle = "#ca8a04"; g.lineWidth = 3; g.beginPath(); let started = false; A.rec.forEach((p) => { const tt = p.t - tPass - (A.geo.half * 2) / s.vS; if (tt < tStart || tt > tEnd) return; const xy = [X(tt), Y(Math.min(p.T, Tmax))]; started ? g.lineTo(...xy) : (g.moveTo(...xy), (started = true)); }); g.stroke(); }
    g.restore();
    g.fillStyle = "#6b3060"; g.font = "600 11.5px system-ui, sans-serif"; g.textAlign = "right"; g.fillText("800–500 °C", L + pw - 6, (Y(800) + Y(500)) / 2);
    $("cycCap").innerHTML = `Thin lines: cycles at the four zone edges (colours as the zones). <b style="color:#a16207">Thick yellow:</b> the thermocouple at ${sig(S.probeY, 3)} mm, recorded live as the arc passes on the bench.${S.chem ? " Blue dashes: M<sub>s</sub> from the composition." : ""}`;
  }
  function renderS3() {
    const r = S.res; if (!r) { $("t85Kvs").innerHTML = ""; $("preRec").innerHTML = ""; return; }
    const s = r.s, cyc = W.thermalCycle(s, r.model, 0.02, 0, Math.max(60, r.t85 * 6), 40000), n85 = W.cycleT85(cyc), tMin = num($("tMin").value);
    $("t85Kvs").innerHTML = [kv("t₈/₅ EN 1011-2", sig(r.t85, 3) + " <small>s</small>", `${r.model === "thin" ? "2-D" : "3-D"} · 3-D ${sig(r.t85EN.t3D, 3)}, 2-D ${sig(r.t85EN.t2D, 3)} s`, "main", "Empirical, fitted to real steel welds; shape factor 1 (bead on plate) [5]."),
      kv("t₈/₅ Rosenthal", sig(r.model === "thin" ? r.t85Ros.thin : r.t85Ros.thick, 3) + " <small>s</small>", `from the field ${sig(n85, 3)} s`, "", "Closed form at the centreline [1][2]; the numerical value from the temperature field must agree with it."),
      kv("Cooling rate, 550 °C", sig(r.cr550, 3) + " <small>°C/s</small>", "centreline"),
      kv("Martensite start", S.chem ? Math.round(S.chem.Ms) + " <small>°C</small>" : "–", S.chem ? "Andrews, from your composition" : "enter the composition", "", "Temperature where austenite starts turning to martensite on fast cooling [8].")].join("");
    $("preSl").value = s.T0; $("preOut").textContent = s.T0 + " °C";
    const mp = W.minPreheat(params(), tMin);
    $("preRec").innerHTML = !mp.ok ? "" : !mp.needed ? `<div class="msg ok"><b>No preheat needed for the minimum t₈/₅.</b></div>` : isFinite(mp.T0) ? `<div class="msg wa"><b>Preheat to at least ${Math.ceil(mp.T0 / 5) * 5} °C</b> for t<sub>8/5</sub> ≥ ${tMin} s at these settings, or raise the heat input. ${tipBtn("Raises the plate temperature until EN 1011-2 t<sub>8/5</sub> reaches your minimum. Preheat against hydrogen cracking also depends on CE, hydrogen level and restraint (EN 1011-2 Annex C), not included here.")}</div>` : `<div class="msg er">Even ${mp.beyond} °C preheat doesn't reach ${tMin} s: increase the heat input.</div>`;
  }
  function drawT85() {
    const cv = $("t85Cv"); if (!S.res || !cv.clientWidth) return;
    const r = S.res, { g, w, h } = setupCanvas(cv), L = 52, R = 12, T = 12, B = 40, pw = w - L - R, ph = h - T - B, pts = [];
    for (let t0 = 0; t0 <= 300; t0 += 10) { const x = W.predict(params({ T0: t0 })); if (x.ok) pts.push([t0, x.t85]); }
    if (!pts.length) return; const tMin = num($("tMin").value), tMax = num($("tMax").value), yMax = Math.max(...pts.map((p) => p[1]), tMax || 0) * 1.1;
    const X = (v) => L + (v / 300) * pw, Y = (v) => T + (1 - v / yMax) * ph;
    if (isFinite(tMin) && isFinite(tMax)) { g.fillStyle = "rgba(34,197,94,0.14)"; g.fillRect(L, Y(tMax), pw, Y(tMin) - Y(tMax)); }
    frame(g, L, T, pw, ph, ticks(0, 300, 6), ticks(0, yMax, 4), X, Y, "preheat (°C)", "t₈/₅ (s)", (v) => v, (v) => sig(v, 3));
    g.strokeStyle = "#9c4689"; g.lineWidth = 2.4; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1])))); g.stroke();
    g.beginPath(); g.arc(X(r.s.T0), Y(r.t85), 6, 0, 6.283); g.fillStyle = "#fff"; g.fill(); g.strokeStyle = "#55284b"; g.lineWidth = 3; g.stroke();
  }
  $("preSl").addEventListener("input", () => { setKnob("T0", $("preSl").value); recompute(); });
  // ---- 4 steel chemistry
  function renderS4() {
    const ch = S.chem;
    $("chemTiles").innerHTML = ch ? `<div class="tile"><div class="k">Ac₁</div><div class="v">${Math.round(ch.Ac1)} <small>°C</small></div><div class="s">HAZ outer edge</div></div><div class="tile"><div class="k">Ac₃</div><div class="v">${Math.round(ch.Ac3)} <small>°C</small></div><div class="s">FG / IC boundary</div></div><div class="tile g"><div class="k">M<sub>s</sub></div><div class="v">${Math.round(ch.Ms)} <small>°C</small></div><div class="s">martensite start</div></div><div class="tile ${ch.CE > 0.45 ? "wa" : "ok"}"><div class="k">CE(IIW) · P<sub>cm</sub></div><div class="v">${fmt(ch.CE, 3)}</div><div class="s">${ch.band} · P<sub>cm</sub> ${fmt(ch.Pcm, 3)}</div></div>`
      : `<div class="tile in" style="grid-column:1/-1"><div class="k">✎ Your input needed</div><div class="v" style="font-size:18px">Type the composition (at least C) or load an example</div><div class="s">Ac₁, Ac₃ and M<sub>s</sub> from Andrews (1965) [8]; CE(IIW) and P<sub>cm</sub> [9]</div></div>`;
    const ce = ch ? ch.CE : NaN, sx = (v) => Math.max(0, Math.min(100, ((v - 0.2) / 0.5) * 100));
    $("ceScale").innerHTML = `<div class="bar"></div>${[0.35, 0.5].map((t) => `<span class="tk" style="left:${sx(t)}%">${t}</span>`).join("")}${isFinite(ce) ? `<span class="mk" style="left:${sx(ce)}%" title="CE ${fmt(ce, 3)}"></span>` : ""}<span class="tk" style="left:2%">0.20</span><span class="tk" style="left:98%">0.70</span>`;
    $("useChem").disabled = !ch;
    $("chemMsg").className = "msg " + (ch ? ($("useChem").checked ? "ok" : "") : "");
    $("chemMsg").innerHTML = ch ? ($("useChem").checked ? `HAZ edges now use Ac₁ ${Math.round(ch.Ac1)} °C and Ac₃ ${Math.round(ch.Ac3)} °C from this composition. The A₁/A₃ knobs are overridden.` : "") : "";
    ["A1", "A3"].forEach((id) => { const on = $("useChem").checked && !!ch; $(id).disabled = on; $("r_" + id).disabled = on; });
  }
  EL.forEach((e) => $("c_" + e).addEventListener("input", recompute));
  $("useChem").addEventListener("change", recompute);

  // ---- 5 image check
  const IM = S.img;
  function loadImage(file) {
    if (!file) return;
    if (!/^image\/(png|jpeg)$/.test(file.type)) { $("imgName").innerHTML = `<span style="color:var(--er700)">✗ ${esc(file.name)}: only JPG or PNG images.</span>`; return; }
    const url = URL.createObjectURL(file), im = new Image();
    im.onload = () => { IM.el = im; IM.pts = { scale: [], fz: [], haz: [] }; setImgMode("scale"); $("imgWrap").hidden = false; $("imgDrop").classList.add("filled"); $("imgName").textContent = `${file.name} · ${im.naturalWidth} × ${im.naturalHeight} px`; drawImg(); renderImg(); };
    im.onerror = () => { $("imgName").innerHTML = `<span style="color:var(--er700)">✗ That file couldn't be read as an image.</span>`; };
    im.src = url;
  }
  $("imgFile").addEventListener("change", (e) => loadImage(e.target.files[0]));
  ["dragenter", "dragover"].forEach((ev) => $("imgDrop").addEventListener(ev, (e) => { e.preventDefault(); $("imgDrop").classList.add("over"); }));
  ["dragleave", "drop"].forEach((ev) => $("imgDrop").addEventListener(ev, (e) => { e.preventDefault(); $("imgDrop").classList.remove("over"); }));
  $("imgDrop").addEventListener("drop", (e) => loadImage(e.dataTransfer.files[0]));
  function setImgMode(m) { IM.mode = m; $("imgMode").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.mode === m)); renderImg(); }
  $("imgMode").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) setImgMode(b.dataset.mode); });
  const imgGeom = () => { const cv = $("imgCv"), w = cv.clientWidth, sc = Math.min(w / IM.el.naturalWidth, 620 / IM.el.naturalHeight); return { w, h: Math.round(IM.el.naturalHeight * sc), sc }; };
  function drawImg() {
    if (!IM.el) return; const cv = $("imgCv"), G = imgGeom(); cv.dataset.h = G.h; const { g } = setupCanvas(cv); g.drawImage(IM.el, 0, 0, IM.el.naturalWidth * G.sc, G.h);
    const col = { scale: "#0369a1", fz: "#9c4689", haz: "#e8743b" };
    Object.entries(IM.pts).forEach(([k, pts]) => { pts.forEach((p) => { g.beginPath(); g.arc(p.x * G.sc, p.y * G.sc, 5, 0, 6.283); g.fillStyle = col[k]; g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 1.5; g.stroke(); });
      if (pts.length === 2) { g.strokeStyle = col[k]; g.lineWidth = 2.5; g.beginPath(); g.moveTo(pts[0].x * G.sc, pts[0].y * G.sc); g.lineTo(pts[1].x * G.sc, pts[1].y * G.sc); g.stroke(); } });
  }
  $("imgCv").addEventListener("click", (e) => { if (!IM.el) return; const rc = $("imgCv").getBoundingClientRect(), G = imgGeom(), p = { x: (e.clientX - rc.left) / G.sc, y: (e.clientY - rc.top) / G.sc }; const arr = IM.pts[IM.mode]; if (arr.length >= 2) arr.length = 0; arr.push(p); if (arr.length === 2 && IM.mode !== "haz") setImgMode({ scale: "fz", fz: "haz" }[IM.mode]); drawImg(); renderImg(); });
  $("imgUndo").addEventListener("click", () => { const arr = IM.pts[IM.mode].length ? IM.pts[IM.mode] : Object.values(IM.pts).reverse().find((a) => a.length); if (arr) arr.pop(); drawImg(); renderImg(); });
  $("imgReset").addEventListener("click", () => { IM.pts = { scale: [], fz: [], haz: [] }; setImgMode("scale"); drawImg(); renderImg(); });
  $("rulerLen").addEventListener("input", () => { validate("rulerLen"); renderImg(); });
  $("hazSide").addEventListener("change", renderImg);
  const dpx = (a) => (a.length === 2 ? Math.hypot(a[1].x - a[0].x, a[1].y - a[0].y) : NaN);
  function renderImg() {
    $("imgHint").textContent = IM.el ? { scale: "Click two marks on the ruler or scale bar, then type their distance.", fz: "Click the two edges of the fusion zone, straight across.", haz: $("hazSide").value === "one" ? "Click the fusion line, then the outer HAZ edge on the same side." : "Click the outer HAZ edge on one side, then the other." }[IM.mode] : "Upload an image to start.";
    const out = $("imgOut"); if (!IM.el) { out.innerHTML = ""; S.imgMeas = null; return; }
    const len = num($("rulerLen").value), mmpx = len > 0 && IM.pts.scale.length === 2 ? len / dpx(IM.pts.scale) : NaN, fz = dpx(IM.pts.fz) * mmpx, raw = dpx(IM.pts.haz) * mmpx;
    const hazOne = $("hazSide").value === "both" && isFinite(raw) && isFinite(fz) ? (raw - fz) / 2 : raw, r = S.res, pc = (m, p) => (isFinite(m) && isFinite(p) ? ((p - m) / m) * 100 : NaN);
    const steps = []; if (IM.pts.scale.length < 2) steps.push("✎ Set the scale: two clicks on the ruler."); else if (!(len > 0)) steps.push("✎ Type the real length between the scale clicks."); if (!isFinite(fz)) steps.push("✎ Measure the fusion zone."); if (!isFinite(raw)) steps.push("✎ Measure the HAZ.");
    const row = (k, m, p) => `<tr><td>${k}</td><td class="n">${sig(m, 3)}</td><td class="n">${sig(p, 3)}</td><td class="n">${isFinite(pc(m, p)) ? (pc(m, p) > 0 ? "+" : "") + fmt(pc(m, p), 0) + " %" : "–"}</td></tr>`;
    let wf = ""; if (r && isFinite(hazOne)) { const th = W.predict(params({ model: "thick" })), tn = W.predict(params({ model: "thin" })); if (th.ok && tn.ok) { const f = W.weightingFactor(hazOne, th.haz, tn.haz, th.t85, tn.t85); wf = `<div class="msg ${f.inRange ? "ok" : "wa"}">${f.inRange ? `Between the thick (${sig(th.haz, 3)}) and thin (${sig(tn.haz, 3)} mm) solutions: F = ${fmt(f.F, 2)}, t<sub>8/5</sub> ≈ ${sig(f.t85, 3)} s [6].` : `Outside the ${sig(Math.min(th.haz, tn.haz), 3)}–${sig(Math.max(th.haz, tn.haz), 3)} mm range of the two solutions. ${Math.abs(hazOne - r.haz) / r.haz < 0.1 ? "Within 10 % of the chosen model, so it fits this weld well." : "Check the scale, the etched boundary and η."}`}</div>`; } }
    out.innerHTML = `${steps.length ? `<div class="msg in">${steps.join("<br>")}</div>` : ""}${isFinite(mmpx) ? `<p class="small muted" style="margin:6px 0">Scale ${sig(1 / mmpx, 3)} px/mm</p>` : ""}<div class="scroll"><table><thead><tr><th></th><th class="n">Measured</th><th class="n">Predicted</th><th class="n">Diff.</th></tr></thead><tbody>${row("Fusion zone (mm)", fz, r ? r.fzWidth : NaN)}${row("HAZ, one side (mm)", hazOne, r ? r.haz : NaN)}</tbody></table></div>${r ? "" : `<div class="msg in">✎ Set valid parameters for the prediction.</div>`}${wf}`;
    S.imgMeas = { fz, haz: hazOne };
  }
  // ---- 6 optimizer
  function renderS6() {
    const r = S.res, out = $("optOut"); if (!r || !vAll(["Imin", "Imax", "vmin", "vmax", "hazMax", "fzMin", "tMin", "tMax"])) { out.innerHTML = r ? `<div class="msg in">✎ Fix the highlighted limits.</div>` : ""; S.opt = null; return; }
    const lim = { Imin: num($("Imin").value), Imax: num($("Imax").value), vmin: num($("vmin").value), vmax: num($("vmax").value), tMin: num($("tMin").value), tMax: num($("tMax").value), hazMax: num($("hazMax").value), fzMin: num($("fzMin").value) || 0 };
    const win = W.window(params(), lim, 26, 26); S.opt = { win, lim }; const b = win.best, n = win.cells.filter((c) => c.ok).length;
    out.innerHTML = b ? `<div class="kvs" style="grid-template-columns:1fr;margin-top:0">${kv("Fastest setting in the window", `${Math.round(b.I)} A · ${sig(b.v, 3)} mm/s`, `${$("V").value} V · ${sig(b.Q, 3)} kJ/mm`, "main")}${kv("Its t₈/₅ and HAZ", `${sig(b.t85, 3)} s · ${sig(b.haz, 3)} mm`, `fusion zone ${sig(b.fz, 3)} mm`)}</div><p class="small muted">${n} of ${win.cells.length} combinations meet every limit. The window is a band: too little heat cools too fast, too much widens the HAZ.</p>` : `<div class="msg wa"><b>No combination meets every limit.</b> Widen the ranges, allow a larger HAZ, or add preheat.</div>`;
  }
  function drawOpt() {
    const cv = $("optCv"); if (!S.opt || !cv.clientWidth) return; const { win, lim } = S.opt, { g, w, h } = setupCanvas(cv), L = 52, R = 12, T = 12, B = 40, pw = w - L - R, ph = h - T - B;
    const X = (v) => L + ((v - lim.vmin) / (lim.vmax - lim.vmin)) * pw, Y = (I) => T + (1 - (I - lim.Imin) / (lim.Imax - lim.Imin)) * ph, cw = pw / (win.nv - 1), ch = ph / (win.nI - 1);
    g.save(); g.beginPath(); g.rect(L, T, pw, ph); g.clip();
    win.cells.forEach((c) => { g.fillStyle = c.ok ? "rgba(156,70,137,0.6)" : c.t85 < lim.tMin ? "rgba(239,68,68,0.12)" : c.haz > lim.hazMax ? "rgba(245,158,11,0.18)" : "rgba(107,115,128,0.12)"; g.fillRect(X(c.v) - cw / 2, Y(c.I) - ch / 2, cw + 0.5, ch + 0.5); }); g.restore();
    frame(g, L, T, pw, ph, ticks(lim.vmin, lim.vmax, 6), ticks(lim.Imin, lim.Imax, 6), X, Y, "travel speed (mm/s)", "current (A)", (v) => sig(v, 2), (v) => Math.round(v));
    const r = S.res; if (r && r.s.v >= lim.vmin && r.s.v <= lim.vmax && r.s.I >= lim.Imin && r.s.I <= lim.Imax) { g.beginPath(); g.arc(X(r.s.v), Y(r.s.I), 7, 0, 6.283); g.fillStyle = "#fff"; g.fill(); g.strokeStyle = "#1a1d22"; g.lineWidth = 2.5; g.stroke(); }
    if (win.best) { const bx = X(win.best.v), by = Y(win.best.I); g.fillStyle = "#1a1d22"; g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 5, rr = k % 2 ? 4 : 9; g.lineTo(bx + rr * Math.cos(a), by + rr * Math.sin(a)); } g.closePath(); g.fill(); }
    $("optLegend").innerHTML = [["rgba(156,70,137,0.6)", "meets all limits"], ["rgba(239,68,68,0.3)", "t₈/₅ too short"], ["rgba(245,158,11,0.4)", "HAZ too wide"], ["rgba(107,115,128,0.25)", "other"]].map(([c, t]) => `<span style="display:inline-flex;align-items:center;gap:5px;margin-right:10px"><span style="width:12px;height:12px;background:${c};border-radius:3px"></span>${t}</span>`).join("") + " · ★ fastest · ○ bench setting";
  }
  $("optApply").addEventListener("click", () => { if (!S.opt || !S.opt.win.best) return; setKnob("I", Math.round(S.opt.win.best.I)); setKnob("v", +S.opt.win.best.v.toPrecision(3)); recompute(); });
  // ---- 7 report
  function renderS7() {
    const r = S.res; const list = r ? W.selfChecks(params()) : [], n = list.filter((c) => c.ok).length;
    $("selfList").innerHTML = list.map((c) => `<li class="${c.ok ? "ok" : "bad"}"><span class="ic">${c.ok ? "✓" : "✗"}</span><span>${esc(c.text)}</span><span class="ref">brief §5</span></li>`).join("");
    $("selfChip").className = "chip " + (list.length ? (n === list.length ? "ok" : "er") : ""); $("selfChip").textContent = list.length ? `${n === list.length ? "✓" : "✗"} ${n} of ${list.length} passed` : "";
    if (!r) { $("verdict").innerHTML = "✎ Set valid parameters on the power source."; $("keyTiles").innerHTML = ""; $("keyList").innerHTML = ""; return; }
    const s = r.s, hot = W.predict(params({ I: s.I * 1.2 })), k75 = W.predict(params({ k: s.k * 0.75 })), e1 = W.predict(params({ eta: Math.min(1, s.eta + 0.1) }));
    $("verdict").innerHTML = `At ${sig(s.HnetKJmm, 3)} kJ/mm on ${s.g} mm plate the heat flows as in a <b>${r.model} plate</b>. A ${sig(r.fzWidth, 2)} mm fusion zone is flanked by <b>${sig(r.haz, 2)} mm of HAZ</b> on each side, and the weld cools from 800 to 500 °C in <b>${sig(r.t85, 2)} s</b>${S.chem ? `; with CE ${fmt(S.chem.CE, 2)} the steel's weldability is ${S.chem.band}` : ""}.`;
    $("keyTiles").innerHTML = `<div class="tile"><div class="k">HAZ each side</div><div class="v">${sig(r.haz, 3)} <small>mm</small></div><div class="s">CG ${sig(r.zones.cg, 2)} · FG ${sig(r.zones.fg, 2)} · IC ${sig(r.zones.ic, 2)}</div></div><div class="tile g"><div class="k">Fusion zone</div><div class="v">${sig(r.fzWidth, 3)} <small>mm</small></div><div class="s">Rosenthal, peak ≥ Tm</div></div><div class="tile ${r.t85 >= num($("tMin").value) && r.t85 <= num($("tMax").value) ? "ok" : "wa"}"><div class="k">t₈/₅</div><div class="v">${sig(r.t85, 3)} <small>s</small></div><div class="s">${sig(r.cr550, 3)} °C/s at 550 °C</div></div><div class="tile ${S.chem ? (S.chem.CE > 0.45 ? "wa" : "ok") : "in"}"><div class="k">CE(IIW)</div><div class="v">${S.chem ? fmt(S.chem.CE, 2) : "–"}</div><div class="s">${S.chem ? S.chem.band : "add composition, page 4"}</div></div>`;
    const card = (grp, ic, cls, t, p) => `<li><span class="kic ${cls}">${ic}</span><div><h4>${grp}</h4><b class="kt">${t}</b><p>${p}</p></div></li>`, c = [];
    c.push(card("Heat input", ic("bolt"), "", "More heat, wider HAZ, slower cooling", hot.ok ? `20 % more current widens the HAZ from ${sig(r.haz, 3)} to ${sig(hot.haz, 3)} mm and stretches t<sub>8/5</sub> to ${sig(hot.t85, 3)} s.` : ""));
    c.push(card("Metallurgy", ic("micro"), "", `Coarse-grained HAZ ${sig(r.zones.cg, 2)} mm`, `Next to the fusion line, above ${W.CG_LIMIT} °C, grains grow and hardenability rises. With t<sub>8/5</sub> of ${sig(r.t85, 2)} s this is where martensite is most likely${S.chem ? ` (M<sub>s</sub> ≈ ${Math.round(S.chem.Ms)} °C)` : ""}.`));
    c.push(card("Sensitivity", ic("chart"), "wa", "The inputs you know least matter most", `${e1.ok ? `η +0.1 gives a ${sig(e1.haz, 3)} mm HAZ` : ""}${k75.ok ? `; 25 % lower k gives ${sig(k75.haz, 3)} mm` : ""}. Quote widths with that spread.`));
    if (S.pub != null) { const cs = W.PUBLISHED.cases[S.pub]; c.push(card("Published check", "✓", "ok", `Measured ${cs.hazMeasured} mm, predicted ${sig(r.haz, 3)} mm`, "For the 8 mm plate the real HAZ falls between the thick and thin solutions, as Poorhaydari et al. reported [6]. Page 1 shows the weighting factor.")); }
    if (S.imgMeas && isFinite(S.imgMeas.haz)) c.push(card("Your macrograph", ic("target"), Math.abs((r.haz - S.imgMeas.haz) / S.imgMeas.haz) <= 0.25 ? "ok" : "wa", `Measured HAZ ${sig(S.imgMeas.haz, 3)} mm`, `Predicted ${sig(r.haz, 3)} mm (${fmt(((r.haz - S.imgMeas.haz) / S.imgMeas.haz) * 100, 0)} %).`));
    else c.push(card("Next step", ic("target"), "in", "Optimise the procedure", "In step 2, the “What do you want?” tab searches current, speed and preheat for the requirements you tick."));
    $("keyList").innerHTML = c.join("");
  }
  // downloads
  function download(name, text, type) { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }
  const csv = (rows) => rows.map((r) => r.map((x) => `"${String(x).replace(/"/g, '""')}"`).join(",")).join("\n") + "\n";
  $("dlRes").addEventListener("click", () => { const r = S.res; if (!r) return; const m = S.imgMeas || {}, pm = S.pub != null ? W.PUBLISHED.cases[S.pub] : null, hm = isFinite(m.haz) ? m.haz : pm ? pm.hazMeasured : NaN;
    download("results.csv", csv([["case_id", "heat_input_kj_mm", "model", "fz_measured_mm", "fz_predicted_mm", "haz_measured_mm", "haz_predicted_mm", "difference_percent", "t85_s"], [pm ? pm.id : "user", sig(r.s.HnetKJmm, 4), r.model, isFinite(m.fz) ? sig(m.fz, 4) : "", sig(r.fzWidth, 4), isFinite(hm) ? sig(hm, 4) : "", sig(r.haz, 4), isFinite(hm) ? fmt(((r.haz - hm) / hm) * 100, 1) : "", sig(r.t85, 4)]]), "text/csv"); });
  $("dlMat").addEventListener("click", () => download("materials.csv", csv([["material", "k_w_mk", "rho_c_j_m3k", "alpha_m2_s", "t_melt_c", "a1_c", "a3_c", "source"], ["steel (bench)", $("k").value, num($("rhoC").value) * 1e6, sig(num($("k").value) / (num($("rhoC").value) * 1e6), 4), $("Tm").value, params().A1, params().A3, $("useChem").checked && S.chem ? "Kou Ch.2; A1/A3 Andrews (1965) from composition" : W.MATERIALS[0].src]]), "text/csv"));
  $("dlProc").addEventListener("click", () => { const r = S.res; if (!r) return; const b = S.opt && S.opt.win.best, mp = W.minPreheat(params(), num($("tMin").value)), p = params();
    const L = [`WeldTherm procedure summary (${new Date().toLocaleString("en-GB")})`, "", `Process            ${W.PROCESSES.find((x) => x.id === S.proc).name}, eta ${p.eta}`, `Arc                ${p.V} V, ${p.I} A, ${p.v} mm/s`, `Net heat input     ${sig(r.s.HnetKJmm, 3)} kJ/mm`, `Plate              ${p.g} mm at ${p.T0} C`, `Model              ${r.model} (d_t ${sig(r.dt, 3)} mm, tau ${sig(r.tau, 2)})`, `Fusion zone        ${sig(r.fzWidth, 3)} mm`, `HAZ                ${sig(r.haz, 3)} mm each side (CG ${sig(r.zones.cg, 3)}, FG ${sig(r.zones.fg, 3)}, IC ${sig(r.zones.ic, 3)})`, `A1 / A3            ${p.A1} / ${p.A3} C${$("useChem").checked && S.chem ? " (Andrews, from composition)" : ""}`, `t8/5 (EN 1011-2)   ${sig(r.t85, 3)} s; target ${$("tMin").value}-${$("tMax").value} s`, S.chem ? `Chemistry          CE(IIW) ${fmt(S.chem.CE, 3)} (${S.chem.band}), Pcm ${fmt(S.chem.Pcm, 3)}, Ms ${Math.round(S.chem.Ms)} C` : "Chemistry          not entered", `Minimum preheat    ${mp.ok ? (mp.needed ? (isFinite(mp.T0) ? Math.ceil(mp.T0 / 5) * 5 + " C" : "not reachable") : "none for the t8/5 minimum") : "-"}`, b ? `Window (fastest)   ${Math.round(b.I)} A at ${sig(b.v, 3)} mm/s` : "Window             none meets every limit", "", "Rosenthal point/line source, constant properties: least accurate near the arc."];
    download("weldtherm_procedure.txt", L.join("\n") + "\n", "text/plain"); });

  // ---------- orchestration ----------
  function renderProbeDeps() { drawPlate(); drawSection(); if (S.station === 2) { drawTp(); drawFeC(); } if (S.station === 3) drawCycles(); }
  function renderAll() { computeTTT(); renderGauges(); renderS1(); renderZoneTbl(); renderS3(); renderS4(); renderS6(); renderImg(); renderS7(); renderProcCard(); renderKeys(); renderInsights(); renderExp(); renderS9(); renderSteelLine(); renderAim(); renderSetupSum(); if (typeof renderStepSums === "function") renderStepSums(); railStatus(); drawPlate(); drawSection(); drawStation(S.station); }
  function drawStation(n) { if (n === 1) drawMap(); if (n === 2) { drawTp(); drawFeC(); } if (n === 3) { drawCycles(); drawT85(); } if (n === 5) drawImg(); if (n === 6) drawOpt(); if (n === 8) { drawSweep(); drawRuns(); } if (n === 9) { drawTTT(); drawPh(); drawTern(); } }
  function setKnob(id, v) { $(id).value = v; $("r_" + id).value = v; }
  KN.forEach((k) => { $("r_" + k.id).addEventListener("input", () => { $(k.id).value = $("r_" + k.id).value; validate(k.id); S.pub = null; recompute(); }); $(k.id).addEventListener("input", () => { if ($(k.id).value !== "") $("r_" + k.id).value = $(k.id).value; validate(k.id); if (["A1", "A3"].includes(k.id)) { validate("A1"); validate("A3"); } recompute(); }); });
  ["tMin", "tMax", "Imin", "Imax", "vmin", "vmax", "hazMax", "fzMin"].forEach((id) => $(id).addEventListener("input", () => { validate(id); renderAll(); }));
  $("caseSel").addEventListener("change", () => { const v = $("caseSel").value; if (v) loadJob(v); });

  let rt; window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { buildRail(); drawStation(S.station); }, 120); });
  // ===================== v3: process card, colour key, interpretation, experiment lab =====================
  const pct = (a, b) => ((a - b) / b) * 100;
  const sgn = (x, d) => (x > 0 ? "+" : x < 0 ? "−" : "±") + fmt(Math.abs(x), d);
  const PROC = () => W.PROCESSES.find((x) => x.id === S.proc);
  // containers created once
  $("procChips").insertAdjacentHTML("afterend", `<div class="procCard" id="procCard"></div>`);
  $("stageCap").insertAdjacentHTML("afterend", `<div class="zkey dark" data-zkey></div>`);
  $("tpCv").closest(".grid2").insertAdjacentHTML("afterend", `<div class="zkey" data-zkey></div>`);
  $("cycCap").insertAdjacentHTML("beforebegin", `<div class="zkey" data-zkey></div>`);
  [1, 2, 3, 4, 6, 8, 9].forEach((n) => $("st" + n).querySelector(".sh").insertAdjacentHTML("afterend", `<div class="insight" id="ins${n}"></div>`));

  function renderProcCard() {
    const p = PROC(), r = S.res;
    const qbar = r ? Math.min(100, (r.s.HnetKJmm / 3) * 100) : 0;
    $("procCard").innerHTML = `<div class="pc-top"><b>${p.name}</b>${p.iso ? `<span class="pc-iso">ISO 4063 · ${p.iso}</span>` : ""}<span class="pc-eta">k = ${isFinite(p.eta) ? p.eta : "yours"}</span>${tipBtn("Thermal efficiency factor k (EN 1011-1): the share of the arc power V·I that ends up in the plate [10]. Measured values scatter with current, voltage and speed, so treat it as roughly ±10 %.")}</div>
      <details class="mini"${S.pcOpen ? " open" : ""} id="pcMore"><summary>About this technique</summary><dl><dt>Filler</dt><dd>${p.filler}</dd><dt>Shielding</dt><dd>${p.shield}</dd></dl><p class="pc-char">${p.char}</p></details>
      ${p.typ ? `<p class="pc-typ">Loaded a typical start: <b>${p.typ.V} V · ${p.typ.I} A · ${p.typ.v} mm/s</b>. Illustrative, not a WPS; tune the knobs.</p>` : ""}
      ${r ? `<div class="qmeter" title="Net heat input"><span style="left:${qbar}%"></span></div><div class="qscale"><span>low heat</span><b>${sig(r.s.HnetKJmm, 2)} kJ/mm</b><span>3 kJ/mm</span></div>` : ""}`;
    $("pcMore").addEventListener("toggle", (e) => { S.pcOpen = e.target.open; });
  }
  function zoneKeyHTML(s) {
    const rows = [["fz", `above ${s.Tm} °C`], ["cg", `${W.CG_LIMIT}–${s.Tm} °C`], ["fg", `${s.A3}–${W.CG_LIMIT} °C`], ["ic", `${s.A1}–${s.A3} °C`], ["sc", `below ${s.A1} °C`]];
    return `<span class="zk-t">Zone colours (peak temperature)</span>` + rows.map(([z, t]) => `<span class="zk"><i style="background:${ZCOL[z]}"></i><b>${ZNAME[z].replace(" (subcritical)", "")}</b><small>${t}</small></span>`).join("");
  }
  function renderKeys() { if (!S.res) return; const h = zoneKeyHTML(S.res.s); document.querySelectorAll("[data-zkey]").forEach((e) => { e.innerHTML = `<div class="zkey" style="margin:6px 0 0">${h}</div>`; }); }

  function insight(n, cls, head, items, how) {
    const el = $("ins" + n); if (!el) return;
    const open = el.querySelector("details")?.open;
    el.className = "insight " + cls;
    const its = items ? items.filter(Boolean) : [];
    el.innerHTML = `<div class="in-head"><span class="in-tag">${cls === "in" ? "Your input" : "In short"}</span><span>${head}</span></div>${its.length || how ? `<details class="why"${open ? " open" : ""}><summary>Why, and what to look at</summary>${its.length ? `<ul>${its.map(([c, t]) => `<li><span class="dot ${c}"></span><span>${t}</span></li>`).join("")}</ul>` : ""}${how ? `<div class="how"><b>How to read the graph</b><ol>${how.map((h) => `<li>${h}</li>`).join("")}</ol></div>` : ""}</details>` : ""}`;
  }
  function renderInsights() {
    const r = S.res;
    if (!r) { [1, 2, 3, 4, 6, 8].forEach((n) => insight(n, "in", "✎ Set valid values on the power source first.", [], null)); return; }
    const s = r.s, p = PROC(), tMin = num($("tMin").value), tMax = num($("tMax").value);
    const Pe = (s.vS * (r.radii.A1 / 1000)) / (2 * s.alpha);
    insight(1, "nt", `${p.name} at <b>${sig(s.HnetKJmm, 3)} kJ/mm</b> melts a <b>${sig(r.fzWidth, 2)} mm</b> bead and heats <b>${sig(r.haz, 2)} mm</b> of steel past A₁ on each side.`, [
      ["nt", `${s.eta >= 1 ? `All of the ${sig(s.V * s.I, 3)} W reaches the plate: the flux blanket keeps the arc's heat in (k = 1).` : `Only ${fmt(s.eta * 100, 0)} % of the ${sig(s.V * s.I, 3)} W at the torch reaches the plate (q = ${sig(s.q, 3)} W).`} Spread over ${s.v} mm/s, that is the heat per mm that sets every width on this page.`],
      ["nt", `Péclet number at the HAZ edge, Pe = v·r/2α = <b>${sig(Pe, 2)}</b>. ${Pe < 0.5 ? "Below about 0.5 conduction outruns the arc, so the isotherms are nearly round." : Pe < 2 ? "Near 1 the isotherms begin to stretch into a tear-drop behind the arc." : "Above 2 the arc outruns conduction: long, narrow tear-drops, steep gradients ahead."}`],
      [r.band === "intermediate" ? "wa" : "ok", r.band === "intermediate" ? `${s.g} mm is between thin and thick plate (τ = ${sig(r.tau, 2)}): expect the real HAZ between the two solutions; the published comparison below shows how a weighting factor places it.` : `τ = ${sig(r.tau, 2)} puts this plate clearly in the ${r.band} range, so the ${r.model}-plate solution should hold.`],
    ], ["Colour is temperature: dark red is warm plate, orange to white is hotter, the white core is liquid.", "The arc sits at ξ = 0 and travels right. Behind it (ξ below 0) the steel is cooling.", "White ring: melting point, the fusion boundary. Yellow ring: A₁, the outer HAZ edge.", "Each bar is drawn where its ring is widest; the dashed lines carry that width back along the finished weld, which is what a cross-section shows."]);

    const z = r.zones, tot = r.haz, big = Object.entries(z).sort((a, b) => b[1] - a[1])[0][0];
    const tpP = W.peakT(s, r.model, S.probeY / 1000).Tp, zP = W.zoneOf(tpP, s);
    insight(2, "nt", `HAZ ${sig(tot, 2)} mm each side; the <b>${ZNAME[big].toLowerCase()}</b> is the largest part (${fmt((z[big] / tot) * 100, 0)} %).`, [
      ["cg", `<b>Coarse-grained</b> ${sig(z.cg, 2)} mm (${fmt((z.cg / tot) * 100, 0)} %). The zone to watch: hardest after fast cooling, least tough after slow cooling.`],
      ["fg", `<b>Fine-grained</b> ${sig(z.fg, 2)} mm. Re-austenitised briefly, usually as tough as or tougher than the base metal.`],
      ["ic", `<b>Intercritical</b> ${sig(z.ic, 2)} mm. Partly transformed; M-A islands can lower toughness, mainly when a later pass reheats it.`],
      ["tc", `Your thermocouple at ${sig(S.probeY, 2)} mm peaked at ${tpP > s.Tm ? "above melting" : Math.round(tpP) + " °C"}, so that spot becomes <b>${ZNAME[zP].toLowerCase()}</b>. Drag it across the bands.`],
    ], ["The curve is the highest temperature each distance from the weld line ever reaches.", "Where it crosses a dashed line (Tm, 1100 °C, A₃, A₁) a zone boundary sits. The coloured bands are the zones, in the same colours as on the bench.", "The curve falls steeply: near the bead a small step outwards means hundreds of degrees less.", "Fe–C diagram: the bar is your steel's carbon content. Read across from the yellow dot to the phase field the probe point reached (γ, α + γ, α + Fe₃C)."]);

    const inT = r.t85 >= tMin && r.t85 <= tMax, hi = W.predict(params({ T0: s.T0 + 50 }));
    insight(3, inT ? "ok" : "wa", inT ? `t₈/₅ = <b>${sig(r.t85, 3)} s</b>, inside your ${tMin}–${tMax} s target: the HAZ cools neither too fast nor too slowly.` : r.t85 < tMin ? `t₈/₅ = <b>${sig(r.t85, 3)} s</b> is below ${tMin} s: the coarse-grained HAZ can turn to hard martensite.` : `t₈/₅ = <b>${sig(r.t85, 3)} s</b> is above ${tMax} s: grains coarsen and HAZ toughness drops.`, [
      ["nt", `Austenite transforms between 800 and 500 °C. Slow passage gives ferrite and pearlite, faster gives bainite, fastest gives martensite. Cooling rate at 550 °C: ${sig(r.cr550, 3)} °C/s.`],
      hi.ok ? ["nt", `50 °C more preheat would give ${sig(hi.t85, 3)} s (${sgn(pct(hi.t85, r.t85), 0)} %): cooling slows because the plate is closer to the temperature it is cooling through.`] : null,
      r.t85 < tMin ? ["wa", "To lengthen it: more heat per mm (slower travel or more current), or preheat. The minimum preheat is worked out on the right."] : null,
      S.chem ? ["ms", `M<sub>s</sub> ≈ ${Math.round(S.chem.Ms)} °C (blue dashes): martensite can only form below it, and only after a fast pass through 800–500 °C.`] : ["in", "Add the composition on page 4 to draw the martensite-start line."],
    ], ["Each thin line is one point of the HAZ, from the fusion line (darkest, highest peak) to the HAZ edge (orange).", "The shaded band is 800 → 500 °C. t₈/₅ is the time a curve takes to fall through it. All HAZ points take nearly the same time, which is why one t₈/₅ describes the whole HAZ.", "The thick yellow line is your thermocouple, recorded live on the bench.", "Lower chart: t₈/₅ against preheat. Green band = your target; the ring = your setting now."]);

    if (S.chem) {
      const c = S.chem, wc = W.predict(params({ A1: Math.round(c.Ac1), A3: Math.round(c.Ac3) })), A1k = num($("A1").value), A3k = num($("A3").value), wo = W.predict(params({ A1: A1k, A3: A3k }));
      insight(4, c.CE > 0.45 ? "wa" : "ok", `CE(IIW) <b>${fmt(c.CE, 2)}</b>, weldability ${c.band}. ${c.CE > 0.45 ? "The HAZ hardens readily: preheat and low-hydrogen consumables are normally needed." : "Low hardenability: cold cracking is unlikely at normal heat inputs."}`, [
        wc.ok && wo.ok ? ["nt", `This composition puts A₁ at ${Math.round(c.Ac1)} °C and A₃ at ${Math.round(c.Ac3)} °C (plain-carbon values ${A1k} / ${A3k} °C). The HAZ edge moves from ${sig(wo.haz, 3)} to ${sig(wc.haz, 3)} mm${$("useChem").checked ? "." : ": tick the box below to use it."}`] : null,
        ["nt", `M<sub>s</sub> ${Math.round(c.Ms)} °C. Carbon lowers it most (−423 °C per % C) and makes the martensite harder, which is why CE weighs carbon fully.`],
        ["nt", `P<sub>cm</sub> ${fmt(c.Pcm, 3)}: the Ito–Bessyo index, preferred over CE for low-carbon steels (C below about 0.18 %).`],
      ], ["Tiles: Ac₁ and Ac₃ are this steel's HAZ boundaries; M<sub>s</sub> is where martensite starts on cooling.", "Scale: easy welding (green) to difficult (red). The black mark is your steel."]);
    } else insight(4, "in", "✎ Type the composition from the mill certificate (at least carbon) to see how the steel itself moves the HAZ edges and its hardenability.", [], null);

    if (S.opt) {
      const b = S.opt.win.best, n = S.opt.win.cells.filter((c) => c.ok).length;
      insight(6, b ? "ok" : "wa", b ? `<b>${n}</b> settings pass every limit. The fastest is ${Math.round(b.I)} A at ${sig(b.v, 3)} mm/s (${sig(b.Q, 2)} kJ/mm).` : "No setting passes every limit: the t₈/₅ minimum and the HAZ maximum pull in opposite directions. Widen one of them, or add preheat.", [
        ["nt", "Too little heat per mm (fast, low current) cools too fast; too much widens the HAZ. The passing band follows lines of roughly constant heat input, I/v."],
      ], ["Each cell is one current–speed pair at your voltage and process.", "Plum: passes every limit. Red tint: t₈/₅ too short. Amber tint: HAZ too wide. Grey: fails another limit.", "★ is the fastest passing setting, the most productive. ○ is the bench setting now."]);
    }
  }

  // ---------- experiment lab ----------
  const EXPV = {
    I: { lab: "Current", unit: "A", rng: (x) => [x * 0.5, x * 1.5] },
    v: { lab: "Travel speed", unit: "mm/s", rng: (x) => [x * 0.5, x * 2] },
    T0: { lab: "Preheat", unit: "°C", rng: () => [0, 250] },
    g: { lab: "Thickness", unit: "mm", rng: (x) => [Math.max(2, x * 0.3), x * 3] },
    eta: { lab: "Efficiency k", unit: "", rng: () => [0.5, 1.0] },
  };
  const stEl = $("st8");
  stEl.querySelector("#expSeg").innerHTML = Object.entries(EXPV).map(([k, o]) => `<button type="button" data-v="${k}" aria-pressed="${k === S.expVar}">${o.lab}</button>`).join("");
  stEl.querySelector("#expSeg").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; S.expVar = b.dataset.v; stEl.querySelectorAll("#expSeg button").forEach((x) => x.setAttribute("aria-pressed", x === b)); renderExp(); drawSweep(); });
  function sweep() {
    const r = S.res; if (!r) return null;
    const k = S.expVar, x0 = params()[k], [a, b] = EXPV[k].rng(x0), pts = [];
    for (let i = 0; i <= 48; i++) { const x = a + ((b - a) * i) / 48, q = W.predict(params({ [k]: x })); if (q.ok) pts.push({ x, haz: q.haz, fz: q.fzWidth, t85: q.t85, model: q.model }); }
    const step = k === "T0" ? { x: x0 + 25, lab: "+25 °C" } : { x: x0 * 1.1, lab: "+10 %" }, up = W.predict(params({ [k]: step.x }));
    const h = 0.05, u = W.predict(params({ [k]: x0 * (1 + h) })), d = W.predict(params({ [k]: x0 * (1 - h) }));
    const ex = (f) => (k !== "T0" && u.ok && d.ok ? Math.log(f(u) / f(d)) / Math.log((1 + h) / (1 - h)) : NaN);
    return { k, x0, a, b, pts, step, up, eHaz: ex((q) => q.haz), eT: ex((q) => q.t85) };
  }
  function renderExp() {
    const r = S.res; if (!r) { $("swOut").innerHTML = ""; return; }
    const w = sweep(); S.sw = w; const o = EXPV[w.k];
    const dH = w.up.ok ? pct(w.up.haz, r.haz) : NaN, dT = w.up.ok ? pct(w.up.t85, r.t85) : NaN, flip = w.pts.some((p) => p.model !== r.model);
    $("swOut").innerHTML = `<div class="effect"><div><span>${o.lab} ${w.step.lab}</span></div><div class="ef ${dH > 0 ? "up" : "dn"}"><b>${sgn(dH, 0)} %</b><small>HAZ width</small></div><div class="ef ${dT > 0 ? "up" : "dn"}"><b>${sgn(dT, 0)} %</b><small>t₈/₅</small></div></div>
      ${isFinite(w.eHaz) ? `<p class="small">Local scaling: HAZ ∝ ${o.lab.toLowerCase()}<sup>${fmt(w.eHaz, 2)}</sup>, t₈/₅ ∝ ${o.lab.toLowerCase()}<sup>${fmt(w.eT, 2)}</sup>. ${w.k === "I" || w.k === "eta" || w.k === "v" ? `Rosenthal's far-field limits for heat input Q: thick plate HAZ ∝ Q<sup>0.5</sup>, t₈/₅ ∝ Q; thin plate HAZ ∝ Q, t₈/₅ ∝ Q². ${w.k === "v" ? "Speed divides Q, so expect negative powers." : ""}` : w.k === "g" ? "Thickness only matters while heat flow is 2-D: once the plate is thick, both lines go flat." : ""}</p>` : `<p class="small">Preheat barely moves the HAZ width in mm but stretches t₈/₅ strongly: it is the tool for cooling, not for size.</p>`}
      ${flip ? `<p class="small"><span class="swatch thinband"></span> Grey band: the transition rule switches to ${r.model === "thick" ? "thin" : "thick"}-plate flow there, so the lines jump. The two Rosenthal solutions are limits: the line source spreads the heat through the whole thickness and shrinks the bead, the point source lets it sink into a deep plate. For a plate near the switch the real weld lies between them.</p>` : ""}`;
    // runs
    const tMin = num($("tMin").value), tMax = num($("tMax").value);
    $("runTbl").innerHTML = S.runs.length ? `<thead><tr><th>Run</th><th class="n">V · A · mm/s</th><th class="n">Q (kJ/mm)</th><th class="n">FZ (mm)</th><th class="n">HAZ (mm)</th><th class="n">t₈/₅ (s)</th><th>Cooling</th><th></th></tr></thead><tbody>` + S.runs.map((u, i) => { const ok = u.t85 >= tMin && u.t85 <= tMax; return `<tr><td><b>${u.name}</b></td><td class="n">${u.V} · ${Math.round(u.I)} · ${sig(u.v, 3)}</td><td class="n">${sig(u.Q, 3)}</td><td class="n">${sig(u.fz, 3)}</td><td class="n">${sig(u.haz, 3)}</td><td class="n">${sig(u.t85, 3)}</td><td><span class="chip ${ok ? "ok" : "wa"}">${ok ? "✓ in target" : u.t85 < tMin ? "! too fast" : "! too slow"}</span></td><td><button class="lnkbtn" data-load="${i}" type="button">load</button></td></tr>`; }).join("") + "</tbody>" : "";
    $("runEmpty").hidden = !!S.runs.length;
    if (S.runs.length >= 2) {
      const byQ = S.runs.slice().sort((a, b) => a.Q - b.Q), byH = S.runs.slice().sort((a, b) => a.haz - b.haz), sameOrder = byQ.every((u, i) => u === byH[i]);
      const nar = byH[0], wide = byH[byH.length - 1], fast = S.runs.slice().sort((a, b) => a.t85 - b.t85)[0];
      insight(8, "nt", `Narrowest HAZ: <b>${nar.name}</b> (${sig(nar.haz, 2)} mm). Widest: <b>${wide.name}</b> (${sig(wide.haz, 2)} mm), ${fmt(wide.haz / nar.haz, 1)}× as wide.`, [
        ["nt", sameOrder ? "Ranked by heat input Q, the HAZ widths fall in exactly the same order: the process matters through k·V·I/v, not through its name." : "The HAZ order does not follow heat input exactly: a different thickness, preheat or a thick/thin switch is changing the heat flow between runs."],
        ["wa", `Fastest cooling: <b>${fast.name}</b>, t₈/₅ ${sig(fast.t85, 2)} s${fast.t85 < tMin ? ", below your minimum: martensite risk in its coarse-grained HAZ" : ""}.`],
      ], ["One bar per run, drawn to scale from the weld centre outwards: half the fusion zone, then coarse-grained, fine-grained and intercritical HAZ.", "Longer bar = more steel affected. A long dark-red segment means a lot of coarse-grained HAZ.", "The number at the right end is t₈/₅: the shorter it is, the harder the HAZ can get."]);
    } else insight(8, "in", "✎ Save two or more runs (or load every process at its typical settings) to compare them. Use the sweep on the left to see what one variable does on its own.", [], ["Top chart: HAZ and fusion-zone width as you sweep one variable; bottom chart: t₈/₅ for the same sweep, with your target band in green.", "The dashed vertical line is the bench setting now."]);
  }
  function drawSweep() {
    const cv = $("swCv"); if (!S.sw || !cv.clientWidth) return;
    const w = S.sw, r = S.res, { g, w: W_, h } = setupCanvas(cv), L = 52, R = 14, T = 14, gap = 44, B = 40, ph = (h - T - B - gap) / 2, pw = W_ - L - R;
    const X = (x) => L + ((x - w.a) / (w.b - w.a)) * pw, xs = ticks(w.a, w.b, 6), o = EXPV[w.k];
    const thin = w.pts.filter((p) => p.model !== r.model);
    const panel = (top, yMax, yl, series, band) => {
      const Y = (v) => top + (1 - v / yMax) * ph;
      thin.forEach((p) => { g.fillStyle = "rgba(107,115,128,.10)"; g.fillRect(X(p.x) - pw / 96, top, pw / 48, ph); });
      if (band) { g.fillStyle = "rgba(34,197,94,.14)"; g.fillRect(L, Y(Math.min(band[1], yMax)), pw, Y(band[0]) - Y(Math.min(band[1], yMax))); }
      frame(g, L, top, pw, ph, xs, ticks(0, yMax, 3), X, Y, top === T ? "" : `${o.lab}${o.unit ? " (" + o.unit + ")" : ""}`, yl, (v) => sig(v, 2), (v) => sig(v, 2));
      series.forEach(([key, col, lab]) => { g.strokeStyle = col; g.lineWidth = 2.4; g.beginPath(); w.pts.forEach((p, i) => (i ? g.lineTo(X(p.x), Y(p[key])) : g.moveTo(X(p.x), Y(p[key])))); g.stroke(); const lp = w.pts[w.pts.length - 1]; });
      g.font = "600 11.5px system-ui, sans-serif"; g.textBaseline = "middle"; g.textAlign = "left"; series.forEach(([, col, lab], k) => { const lx = L + 10 + k * 130, ly = top + 12; g.fillStyle = "rgba(255,255,255,.9)"; g.fillRect(lx - 4, ly - 8, g.measureText(lab).width + 30, 16); g.strokeStyle = col; g.lineWidth = 3; g.beginPath(); g.moveTo(lx, ly); g.lineTo(lx + 18, ly); g.stroke(); g.fillStyle = "#1a1d22"; g.fillText(lab, lx + 22, ly); });
      g.setLineDash([5, 4]); g.strokeStyle = "#1a1d22"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(X(w.x0), top); g.lineTo(X(w.x0), top + ph); g.stroke(); g.setLineDash([]);
    };
    const mm = Math.max(...w.pts.map((p) => Math.max(p.haz, p.fz))) * 1.15, tm = Math.max(...w.pts.map((p) => p.t85), num($("tMax").value) || 0) * 1.12;
    panel(T, mm, "width (mm)", [["haz", "#9c4689", "HAZ, each side"], ["fz", "#280b2e", "fusion zone"]]);
    panel(T + ph + gap, tm, "t₈/₅ (s)", [["t85", "#0369a1", "t₈/₅"]], [num($("tMin").value), num($("tMax").value)]);
    g.fillStyle = "#1a1d22"; g.font = "12px system-ui, sans-serif"; g.textAlign = "left"; g.fillText("now", X(w.x0) + 4, T + 10);
  }
  function drawRuns() {
    const cv = $("runCv"); if (!cv) return; cv.hidden = !S.runs.length; if (!S.runs.length || !cv.clientWidth) return;
    cv.dataset.h = 46 + S.runs.length * 34;
    const { g, w, h } = setupCanvas(cv), L = w < 520 ? 70 : 118, R = 54, T = 8, rowH = 34, pw = w - L - R, xMax = Math.max(...S.runs.map((u) => u.fzHalf + u.haz)) * 1.05;
    const X = (v) => L + (v / xMax) * pw;
    g.font = "12px system-ui, sans-serif"; g.textBaseline = "middle";
    ticks(0, xMax, w < 520 ? 3 : 5).forEach((v) => { g.strokeStyle = "#eef0f2"; g.beginPath(); g.moveTo(X(v), T); g.lineTo(X(v), T + rowH * S.runs.length); g.stroke(); g.fillStyle = "#6b7380"; g.textAlign = "center"; g.fillText(sig(v, 2), X(v), T + rowH * S.runs.length + 12); });
    g.fillStyle = "#1a1d22"; g.textAlign = "center"; g.fillText("distance from the weld centre (mm)", L + pw / 2, h - 8);
    const tMin = num($("tMin").value), tMax = num($("tMax").value);
    S.runs.forEach((u, i) => {
      const y = T + i * rowH + 6, bh = rowH - 12; let x = 0;
      g.fillStyle = "#1a1d22"; g.textAlign = "right"; g.font = "600 12.5px system-ui, sans-serif"; g.fillText(u.name.length > 16 ? u.name.slice(0, 15) + "…" : u.name, L - 8, y + bh / 2);
      [["fz", u.fzHalf], ["cg", u.z.cg], ["fg", u.z.fg], ["ic", u.z.ic]].forEach(([z, wd]) => { g.fillStyle = ZCOL[z]; g.fillRect(X(x), y, Math.max(0.5, X(x + wd) - X(x) - 1.5), bh); x += wd; });
      const ok = u.t85 >= tMin && u.t85 <= tMax; g.textAlign = "left"; g.font = "600 12px system-ui, sans-serif"; g.fillStyle = ok ? "#15803d" : "#a16207"; g.fillText(`${sig(u.t85, 2)} s`, X(x) + 6, y + bh / 2);
    });
  }
  function runOf(name, p, q) { return { name, proc: p.name, V: q.s.V, I: q.s.I, v: q.s.v, Q: q.s.HnetKJmm, fz: q.fzWidth, fzHalf: q.fzHalf, haz: q.haz, z: { ...q.zones }, t85: q.t85, cr: q.cr550, prm: { eta: q.s.eta, V: q.s.V, I: q.s.I, v: q.s.v, proc: p.id } }; }
  const LET = "ABCDEFGH";
  $("runSave").addEventListener("click", () => { if (!S.res) return; if (S.runs.length >= 8) S.runs.shift(); const p = PROC(); S.runs.push(runOf(`${LET[S.runs.length]} · ${p.name.split(" ")[0]}`, p, S.res)); renderExp(); drawRuns(); railStatus(); });
  $("runAll").addEventListener("click", () => { S.runs = W.PROCESSES.filter((p) => p.typ).map((p) => { const q = W.predict(params({ eta: p.eta, ...p.typ })); return q.ok ? runOf(p.name.split(" (")[0], p, q) : null; }).filter(Boolean); renderExp(); drawRuns(); railStatus(); });
  $("runClear").addEventListener("click", () => { S.runs = []; renderExp(); drawRuns(); railStatus(); });
  $("runTbl").addEventListener("click", (e) => { const b = e.target.closest("[data-load]"); if (!b) return; const u = S.runs[+b.dataset.load].prm; setProc(u.proc, false); setKnob("eta", u.eta); setKnob("V", u.V); setKnob("I", Math.round(u.I)); setKnob("v", u.v); S.pub = null; recompute(); });

  // ===================== v4: jobs, views, transformation diagrams, theory map =====================
  function pg(n) { return idxOf(n) + 1; }
  const JOBS = [
    { id: "j1018", label: "Mild-steel bracket · AISI 1018 · 8 mm · MMA", grade: "AISI 1018", comp: { C: 0.175, Mn: 0.75, Si: 0.25 }, proc: "smaw", g: 8, T0: 25, note: "Low-carbon general-purpose steel for brackets, frames and machined parts." },
    { id: "j1524", label: "C–Mn plate · AISI 1524 · 20 mm · MAG", grade: "AISI 1524", comp: { C: 0.22, Mn: 1.5, Si: 0.25 }, proc: "gmaw", g: 20, T0: 25, note: "High-manganese carbon steel, close to structural plate in hardenability." },
    { id: "j1045", label: "Shaft build-up · AISI 1045 · 30 mm · MMA", grade: "AISI 1045", comp: { C: 0.465, Mn: 0.75, Si: 0.25 }, proc: "smaw", g: 30, T0: 25, note: "Medium-carbon shaft and gear steel. Repairs normally need preheat." },
    { id: "j4140", label: "Cr–Mo part · AISI 4140 · 15 mm · TIG", grade: "AISI 4140", comp: { C: 0.405, Mn: 0.875, Si: 0.25, Cr: 0.95, Mo: 0.2 }, proc: "gtaw", g: 15, T0: 25, note: "Quench-and-temper Cr–Mo steel for shafts, bolts and tooling." },
    { id: "j4340", label: "High-strength part · AISI 4340 · 15 mm · TIG", grade: "AISI 4340", comp: { C: 0.405, Mn: 0.7, Si: 0.225, Ni: 1.825, Cr: 0.8, Mo: 0.25 }, proc: "gtaw", g: 15, T0: 25, note: "Deep-hardening Ni–Cr–Mo steel for landing gear and heavy shafts." },
  ];
  $("caseSel").innerHTML = `<option value="">— choose a job —</option><optgroup label="Course brief"><option value="brief">Brief example · TIG 12 V, 120 A, 2 mm/s, 10 mm</option></optgroup>
    <optgroup label="Published validation (Poorhaydari et al. 2005)"><option value="p0">0.5 kJ/mm on 8 mm Grade 690</option><option value="p1">1.5 kJ/mm on 8 mm Grade 690</option><option value="p2">2.5 kJ/mm on 8 mm Grade 690</option></optgroup>
    <optgroup label="Common commercial jobs">${JOBS.map((j) => `<option value="${j.id}">${j.label}</option>`).join("")}</optgroup>`;
  function setComp(c) { EL.forEach((e) => { $("c_" + e).value = c && c[e] != null ? c[e] : ""; }); }
  function loadJob(v) {
    S.pub = null; S.grade = null; $("jobNote").innerHTML = "";
    const props = () => { setKnob("k", 40); setKnob("rhoC", 4.5); setKnob("Tm", 1510); setKnob("A1", 727); setKnob("A3", 880); };
    if (v === "brief") { setProc("gtaw"); [["V", 12], ["I", 120], ["v", 2], ["g", 10], ["T0", 25]].forEach(([k, x]) => setKnob(k, x)); props(); setComp(null); $("useChem").checked = false; $("jobNote").innerHTML = "The course brief's example: GTAW on 10 mm steel with Kou's properties."; }
    else if (/^p\d$/.test(v)) { const k = +v.slice(1), c = W.PUBLISHED.cases[k], b = W.PUBLISHED.base; S.pub = k; setProc("custom"); [["eta", b.eta], ["V", b.V], ["I", b.I], ["v", c.v], ["g", b.g], ["T0", b.T0], ["k", b.k], ["rhoC", b.rhoC / 1e6], ["Tm", b.Tm], ["A1", b.A1], ["A3", b.A3]].forEach(([kk, x]) => setKnob(kk, x)); setComp(null); $("useChem").checked = false; $("jobNote").innerHTML = `Autogenous GTAW on 8 mm Grade 690 steel, measured HAZ ${c.hazMeasured} mm and t₈/₅ ${c.t85Measured} s [6]. Page 1 compares.`; }
    else { const j = JOBS.find((x) => x.id === v); if (!j) return; setProc(j.proc, true); setKnob("g", j.g); setKnob("T0", j.T0); props(); setComp(j.comp); $("useChem").checked = true; S.grade = j.grade; $("jobNote").innerHTML = `<b>${j.grade}.</b> ${j.note} Composition: mid-range of the SAE ranges [13]; typical ${PROC().name} settings loaded.`; }
    S.probeY = NaN; recompute();
  }
  EL.forEach((e) => $("c_" + e).addEventListener("input", () => { S.grade = null; }));
  document.querySelectorAll("[data-comp]").forEach((b) => b.addEventListener("click", () => { S.grade = b.dataset.comp === "cmn" ? "Example C–Mn steel" : b.dataset.comp === "low" ? "Example low-carbon steel" : null; }));
  function renderSteelLine() {
    const c = S.chem, used = $("useChem").checked && c;
    $("steelLine").innerHTML = c ? `<b>${S.grade || "Your composition"}</b> · C ${fmt(S.comp.C, 3)} % · CE ${fmt(c.CE, 2)} (${c.band})<br>Ac₁ ${Math.round(c.Ac1)} / Ac₃ ${Math.round(c.Ac3)} °C · M<sub>s</sub> ${Math.round(c.Ms)} °C ${used ? "· <b>used for the HAZ edges</b>" : "· not used yet"} · edit the values below`
      : `No composition yet, so plain-carbon A₁ ${$("A1").value} / A₃ ${$("A3").value} °C are used. Pick a steel above, or open “Adjust the chemistry” to type a mill certificate.`;
  }
  document.addEventListener("click", (e) => { const b = e.target.closest("[data-go]"); if (b) { openStep(3, true); go(+b.dataset.go); setTimeout(() => $("railSvg").scrollIntoView({ behavior: "smooth", block: "start" }), 60); } });

  // aim chips: the brief's outputs and where each lives
  const AIMS = [["① Temperature map", 1], ["② FZ / HAZ widths", 1], ["③ Thermal cycles", 3], ["④ HAZ sub-zones", 2], ["⑤ Measured vs predicted", 5], ["⑥ t₈/₅ and preheat", 3], ["⑦ Procedure window", 6]];
  const EXTRA = [["Steel chemistry", 4], ["Phase diagrams, TTT", 9], ["Experiments", 8], ["Report", 7]];
  function renderAim() { $("aimChips").innerHTML = AIMS.map(([t, n]) => `<button type="button" data-go="${n}">${t} → p${pg(n)}</button>`).join("") + EXTRA.map(([t, n]) => `<button type="button" class="x" data-go="${n}">${t} → p${pg(n)}</button>`).join(""); }

  // views
  const VT = { top: ["plate from above", "The arc travels along the weld line <b>C → D</b>. Yellow line <b>A–B</b> is the <b>observed section</b>, cut across the weld through the thermocouple; it crosses the weld at <b>O</b>. The cross-section below is that slice, with the same A and B. Drag the thermocouple to move it."], side: ["section along the weld line", "Cut lengthwise down the weld line <b>C → D</b>: how deep the pool and each HAZ zone reach as the arc passes. The observed section A–B runs into the page through <b>O</b>."], "3d": ["cut-away block", "Half the plate, cut along the weld line C → D: top face = top view, front face = side view. The yellow plane <b>O–B</b> is the observed section (its other half, O–A, is cut away)."] };
  document.querySelectorAll(".viewSeg").forEach((sg) => sg.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; const L = sg.dataset.pane === "L"; if (L) A.view = b.dataset.v; else A.view2 = b.dataset.v; sg.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b)); $(L ? "vtL" : "vtR").textContent = VT[b.dataset.v][0]; $(L ? "plateCv" : "plateCv2").style.cursor = b.dataset.v === "top" ? "ns-resize" : "default"; drawPlate(); }));

  // ---------- transformations page ----------
  $("grpTTT").innerHTML = [["gCG", "Grain size, coarse-grained HAZ", 5, "ASTM grain size number G (bigger = finer). Grains near the fusion line coarsen; 5 (about 60 µm) is an assumption, change it to test the effect."], ["gFG", "Grain size, fine-grained HAZ", 10, "Re-austenitised briefly, so fine: 10 (about 11 µm) is an assumption."]].map(([id, lab, d, info]) => `<div class="field" id="f_${id}"><div class="lab"><label for="${id}">${lab} <span class="unit">(ASTM G)</span></label><button class="ibtn" type="button" aria-expanded="false" aria-controls="n_${id}">i</button></div><input id="${id}" type="number" min="1" max="14" step="0.5" value="${d}"><div class="note" id="n_${id}">${info}</div></div>`).join("");
  ["gCG", "gFG"].forEach((id) => $(id).addEventListener("input", () => { computeTTT(); renderAll(); }));
  const PHC = { F: ["Ferrite", "#7dd3fc", "#0284c7"], P: ["Pearlite", "#0e7490", "#0f766e"], B: ["Bainite", "#94a3b8", "#475569"], M: ["Martensite", "#1f2937", "#111827"], RA: ["Retained γ", "#e5e7eb", "#9ca3af"] };
  function computeTTT() {
    const r = S.res; S.ttt = null; if (!r) return;
    const comp = S.comp || COMP.cmn, assumed = !S.comp, Ms = W.chemistry(comp).Ms, s = r.s;
    const Gc = Math.max(1, Math.min(14, num($("gCG").value) || 5)), Gf = Math.max(1, Math.min(14, num($("gFG").value) || 10));
    const tEnd = Math.min(4000, Math.max(30, r.t85 * 30));
    const run = (d, G) => { const cyc = W.thermalCycle(s, r.model, d, 0, tEnd, 6000); let k0 = 0; cyc.forEach((p, k) => { if (p.T > cyc[k0].T) k0 = k; }); const post = cyc.slice(k0); return { post, res: W.coolTransform(comp, G, post, Ms), Tpk: cyc[k0].T }; };
    const cg = run((r.radii.Tm + r.radii.CG) / 2, Gc), fg = run((r.radii.CG + r.radii.A3) / 2, Gf);
    S.ttt = { comp, assumed, Ms, Gc, Gf, cg, fg, temps: W.liTemps(comp), c01: W.tttCurves(comp, Gc, 0.01, Math.max(100, Ms - 60)), c99: W.tttCurves(comp, Gc, 0.99, Math.max(100, Ms - 60)), f01: W.tttCurves(comp, Gf, 0.01, Math.max(100, Ms - 60)) };
  }
  const fracText = (q) => ["M", "B", "F", "P", "RA"].map((k) => [k, q[k]]).filter(([, v]) => v >= 0.03).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${fmt(v * 100, 0)} % ${PHC[k][0].toLowerCase()}`).join(", ");
  function drawTTT() {
    const cv = $("tttCv"), T_ = S.ttt; if (!T_ || !cv.clientWidth) return;
    const { g, w, h } = setupCanvas(cv), L = 52, R = 14, T = 12, B = 40, pw = w - L - R, ph = h - T - B, t0 = 0.1, t1 = 1e4, yLo = 100, yHi = 950;
    const X = (t) => L + ((Math.log10(Math.max(t0, Math.min(t1, t))) - Math.log10(t0)) / (Math.log10(t1) - Math.log10(t0))) * pw, Y = (v) => T + (1 - (v - yLo) / (yHi - yLo)) * ph;
    frame(g, L, T, pw, ph, [0.1, 1, 10, 100, 1000, 10000].filter((v) => v >= t0), ticks(yLo, yHi, 8), X, Y, "time after cooling through Ae₃ (s, log scale)", "temperature (°C)", (v) => (v >= 1 ? String(v) : "0.1"), (v) => Math.round(v));
    const tp = T_.temps, usedY = [], hl = (v, lab, col, dash) => { g.strokeStyle = col; g.setLineDash(dash || [3, 3]); g.lineWidth = 1.2; g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(L + pw, Y(v)); g.stroke(); g.setLineDash([]); g.font = "600 11px system-ui, sans-serif"; g.textAlign = "left"; g.textBaseline = "middle"; g.lineWidth = 4; g.strokeStyle = "rgba(255,255,255,.92)"; let ly = Y(v) - 8, lx = L + 6; if (usedY.some((u) => Math.abs(u - ly) < 16) || (hl.lines || []).some((yy) => yy < Y(v) && Y(v) - yy < 22)) { ly = Y(v) + 10; } (hl.lines = hl.lines || []).push(Y(v)); if (usedY.some((u) => Math.abs(u - ly) < 16)) { lx = L + 90; ly = Y(v) - 8; } usedY.push(ly); g.strokeText(lab, lx, ly); g.fillStyle = col; g.fillText(lab, lx, ly); };
    hl(tp.Ae3, `Ae₃ ${Math.round(tp.Ae3)}`, "#6b7380"); hl(tp.Ae1, `Ae₁ ${Math.round(tp.Ae1)}`, "#6b7380"); hl(tp.Bs, `Bₛ ${Math.round(tp.Bs)}`, "#6b7380"); hl(T_.Ms, `Mₛ ${Math.round(T_.Ms)} (Andrews)`, "#0369a1", [6, 4]);
    g.save(); g.beginPath(); g.rect(L, T, pw, ph); g.clip();
    const curve = (pts, col, wd, dash) => { if (pts.length < 2) return; g.strokeStyle = col; g.lineWidth = wd; g.setLineDash(dash || []); g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(X(p.t), Y(p.T)) : g.moveTo(X(p.t), Y(p.T)))); g.stroke(); g.setLineDash([]); };
    ["F", "P", "B"].forEach((k) => { curve(T_.f01.curves[k], PHC[k][2], 1, [1.5, 3]); curve(T_.c01.curves[k], PHC[k][2], 2.2); curve(T_.c99.curves[k], PHC[k][2], 1.4, [6, 4]); });
    // weld cooling curves from the moment they pass Ae3
    [["cg", T_.cg], ["fg", T_.fg]].forEach(([z, run]) => {
      const k3 = run.post.findIndex((p) => p.T < tp.Ae3); if (k3 < 0) return; const tA = run.post[k3].t;
      const pts = run.post.slice(k3).map((p) => ({ t: p.t - tA + t0, T: p.T })).filter((p) => p.T > yLo); curve(pts, ZCOL[z], 3);
      Object.entries(run.res.starts).forEach(([ph_, st]) => { const x = X(st.t - tA + t0), y = Y(st.T); g.fillStyle = "#fff"; g.strokeStyle = PHC[ph_][2]; g.lineWidth = 2.5; g.beginPath(); g.arc(x, y, 5, 0, 6.283); g.fill(); g.stroke(); });
    });
    g.restore();
    $("tttCap").innerHTML = `<div class="phKey">${["F", "P", "B"].map((k) => `<span><i style="background:${PHC[k][2]}"></i>${PHC[k][0]}</span>`).join("")}</div><div class="phKey" style="margin-top:4px"><span><i style="background:${ZCOL.cg}"></i>coarse-grained HAZ cooling (G ${T_.Gc})</span><span><i style="background:${ZCOL.fg}"></i>fine-grained HAZ cooling (G ${T_.Gf})</span><span>solid: 1 % start · dashed: 99 % finish (G ${T_.Gc}) · dotted: start at G ${T_.Gf}</span><span>○ where each reaction starts on cooling</span></div>${T_.assumed ? `<p class="small" style="margin:6px 0 0">No composition entered: drawn for the illustrative C–Mn example. Pick a steel in set-up question 2, or enter a mill certificate under “Adjust the chemistry”.</p>` : ""}`;
  }
  function drawPh() {
    const cv = $("phCv"), T_ = S.ttt; if (!T_ || !cv.clientWidth) return;
    const { g, w, h } = setupCanvas(cv), L = 118, R = 12, rows = [["Coarse-grained", T_.cg.res], ["Fine-grained", T_.fg.res]], bh = 34, gap = 20, top = 16;
    g.font = "600 12.5px system-ui, sans-serif"; g.textBaseline = "middle";
    rows.forEach(([lab, q], i) => {
      const y = top + i * (bh + gap); g.fillStyle = "#1a1d22"; g.textAlign = "right"; g.fillText(lab, L - 8, y + bh / 2); let x = L;
      ["F", "P", "B", "M", "RA"].forEach((k) => { const wd = q[k] * (w - L - R); if (wd <= 0.5) return; g.fillStyle = PHC[k][1]; g.fillRect(x, y, wd - 1, bh); if (wd > 34) { g.fillStyle = k === "M" || k === "P" ? "#fff" : "#0f172a"; g.textAlign = "center"; g.font = "600 11.5px system-ui, sans-serif"; g.fillText(`${fmt(q[k] * 100, 0)} %`, x + wd / 2, y + bh / 2); g.font = "600 12.5px system-ui, sans-serif"; } x += wd; });
    });
    $("phCap").innerHTML = `<div class="phKey">${["F", "P", "B", "M", "RA"].map((k) => `<span><i style="background:${PHC[k][1]}"></i>${PHC[k][0]}</span>`).join("")}</div><p class="small" style="margin:6px 0 0">Darker = harder. Estimate from the Li et al. kinetics along the Rosenthal cooling curve; real HAZ hardness also depends on carbon and tempering by later passes.</p>`;
  }
  function renderCrit3() {
    const T_ = S.ttt; if (!T_) { $("crit3").innerHTML = ""; return; }
    const ch = W.chemistry(T_.comp), C = T_.comp.C;
    $("crit3").innerHTML = `<thead><tr><th></th><th class="n">Binary Fe–C</th><th class="n">Li Ae (equilibrium)</th><th class="n">Andrews Ac (heating)</th></tr></thead><tbody>
      <tr><td>Lower critical A₁</td><td class="n">727</td><td class="n">${Math.round(T_.temps.Ae1)}</td><td class="n">${Math.round(ch.Ac1)}</td></tr>
      <tr><td>Upper critical A₃</td><td class="n">${Math.round(W.FEC.A3(C))}</td><td class="n">${Math.round(T_.temps.Ae3)}</td><td class="n">${Math.round(ch.Ac3)}</td></tr>
      <tr><td>Bainite start B<sub>s</sub></td><td class="n">–</td><td class="n">${Math.round(T_.temps.Bs)}</td><td class="n">–</td></tr>
      <tr><td>Martensite start M<sub>s</sub></td><td class="n">–</td><td class="n">–</td><td class="n">${Math.round(ch.Ms)}</td></tr></tbody>`;
  }
  function drawTern() {
    const cv = $("ternCv"); if (!cv.clientWidth) return;
    const { g, w, h } = setupCanvas(cv), cMax = 0.6, mMax = 4.5, L = 40, B = 34, top = 14, wd = w - L - 20, ht = h - top - B;
    const ux = [wd / cMax, 0], um = [(wd * 0.35) / mMax, -ht / mMax], O = [L, top + ht];
    const P = (c, m) => [O[0] + c * ux[0] + m * um[0], O[1] + m * um[1]];
    const line = (a, b, col, wdt, dash) => { g.strokeStyle = col; g.lineWidth = wdt || 1; g.setLineDash(dash || []); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); g.setLineDash([]); };
    g.font = "11px system-ui, sans-serif"; g.textBaseline = "middle";
    for (let c = 0; c <= cMax + 1e-9; c += 0.1) { line(P(c, 0), P(c, mMax), "#eef0f2"); g.fillStyle = "#6b7380"; g.textAlign = "center"; g.fillText(fmt(c, 1), P(c, 0)[0], O[1] + 12); }
    for (let m = 0; m <= mMax + 1e-9; m += 1) { line(P(0, m), P(cMax, m), "#eef0f2"); g.fillStyle = "#6b7380"; g.textAlign = "right"; g.fillText(String(m), P(0, m)[0] - 6, P(0, m)[1]); }
    // iso-iron lines (Fe = 100 − C − M)
    [1, 2, 3, 4].forEach((k) => { const a = P(0, k), b = P(Math.min(cMax, k), k - Math.min(cMax, k)); line(a, b, "#d9c2d3", 1, [4, 3]); g.fillStyle = "#9c4689"; g.textAlign = "left"; g.fillText(`Fe ${100 - k} %`, a[0] + 4, a[1] - 8); });
    line(P(0, 0), P(cMax, 0), "#1a1d22", 1.4); line(P(0, 0), P(0, mMax), "#1a1d22", 1.4);
    g.fillStyle = "#1a1d22"; g.textAlign = "center"; g.fillText("carbon (wt %)", O[0] + wd / 2, h - 8); g.textAlign = "left"; g.fillText("M = Mn+Si+Ni+Cr+Mo+V+Cu (wt %)", P(0, mMax)[0] + 6, top + 2); g.fillText("Fe corner", O[0] - 30, O[1] + 24);
    const Msum = (c) => ["Mn", "Si", "Ni", "Cr", "Mo", "V", "Cu"].reduce((a, k) => a + (c[k] || 0), 0), col = (ce) => (ce <= 0.40 ? "#16a34a" : ce <= 0.50 ? "#f59e0b" : "#b45309");
    const pts = JOBS.map((j) => [j.grade, j.comp]).concat([["Brief C–Mn example", COMP.cmn]]); if (S.comp && !S.grade) pts.push(["Your steel", S.comp]);
    pts.forEach(([lab, c]) => { const ce = W.chemistry(c).CE, p = P(c.C, Msum(c)), mine = lab === "Your steel" || lab === S.grade; g.beginPath(); g.arc(p[0], p[1], mine ? 7 : 5, 0, 6.283); g.fillStyle = col(ce); g.fill(); g.strokeStyle = mine ? "#1a1d22" : "#fff"; g.lineWidth = mine ? 2.5 : 1.5; g.stroke(); g.fillStyle = "#1a1d22"; g.font = (mine ? "700 " : "") + "11.5px system-ui, sans-serif"; const t = `${lab} · CE ${fmt(ce, 2)}`, tw = g.measureText(t).width, left = p[0] + 9 + tw > w - 4; g.textAlign = left ? "right" : "left"; g.fillText(t, left ? p[0] - 9 : p[0] + 9, p[1]); });
    $("ternCap").innerHTML = `<div class="phKey"><span><i style="background:#16a34a"></i>CE ≤ 0.40</span><span><i style="background:#f59e0b"></i>0.41–0.50</span><span><i style="background:#b45309"></i>above 0.50</span><span>ringed: the steel on the bench</span></div><p class="small" style="margin:6px 0 0">Up and right means more alloy and carbon: transformation curves move to longer times, so the same weld leaves a harder HAZ. Axes are not to the same scale.</p>`;
  }
  function renderTheory() {
    const rows = [
      ["Rosenthal moving heat source", "Temperature field, peak temperatures, FZ and HAZ widths, t₈/₅: the core of the project.", [1, 2, 3]],
      ["Fe–Fe₃C diagram, lever rule", "Which phases each peak temperature reaches, so where the zone boundaries (Tm, A₃, A₁) sit and how much austenite forms in the intercritical zone.", [2]],
      ["Grain growth (thermally activated)", "Grains held longest at the highest temperature, next to the fusion line, grow most: the coarse-grained HAZ.", [2, 9]],
      ["Hall–Petch, σ<sub>y</sub> = σ₀ + k·d<sup>−½</sup>", "Coarse grains lower strength and toughness; the fine-grained HAZ is usually the toughest region.", [2]],
      ["Hardenability, CE(IIW), P<sub>cm</sub>", "How readily the HAZ forms martensite, and so how much preheat or heat input it needs.", [4]],
      ["Andrews (1965)", "Ac₁, Ac₃ and M<sub>s</sub> from composition: alloying moves the HAZ edges.", [4, 9]],
      ["TTT / CCT and additivity (Li et al. 1998)", "Which products form for this composition, grain size and cooling curve; coarse grains shift the curves to longer times.", [9]],
      ["Koistinen–Marburger", "How much austenite turns to martensite below M<sub>s</sub>.", [9]],
      ["Hydrogen cracking: hydrogen + hard microstructure + stress", "Why a short t₈/₅ on a high-CE steel is the dangerous combination, and why preheat helps.", [3, 4]],
    ];
    $("theoryTbl").innerHTML = `<thead><tr><th>Theory</th><th>What it explains in this weld</th><th>Page</th></tr></thead><tbody>${rows.map(([a, b, ps]) => `<tr><td>${a}</td><td>${b}</td><td>${ps.map((n) => `<span class="lnk" role="button" tabindex="0" data-go="${n}">${pg(n)}</span>`).join(", ")}</td></tr>`).join("")}</tbody>`;
  }
  function renderReadSec() {
    const r = S.res, T_ = S.ttt; if (!r || !T_) { $("readSec").innerHTML = ""; return; }
    const s = r.s, steps = [
      ["fz", `<b>Fusion zone</b> (${sig(r.fzWidth, 2)} mm wide): etches as columnar grains that grew from the fusion line towards the centre. Peak above ${s.Tm} °C: liquid, then δ-ferrite → austenite → ferrite on cooling.`],
      ["cg", `<b>Coarse-grained HAZ</b> (${sig(r.zones.cg, 2)} mm): peak ${W.CG_LIMIT}–${s.Tm} °C, austenite grains grow. Predicted ${fracText(T_.cg.res)}. The darkest-etching, hardest band next to the fusion line if martensite forms.`],
      ["fg", `<b>Fine-grained HAZ</b> (${sig(r.zones.fg, 2)} mm): peak ${s.A3}–${W.CG_LIMIT} °C, fully austenitised but briefly, so grains refine. Predicted ${fracText(T_.fg.res)}.`],
      ["ic", `<b>Intercritical HAZ</b> (${sig(r.zones.ic, 2)} mm): peak between A₁ ${s.A1} and A₃ ${s.A3} °C. By the lever rule only part becomes austenite: pearlite colonies first, enriched in carbon, which can harden into M-A on cooling.`],
      ["sc", `<b>Base metal</b>: peak below A₁, no phase change; the original ferrite–pearlite banding stays.`],
    ];
    $("readSec").innerHTML = `<ol class="readSec">${steps.map(([z, t]) => `<li><i style="background:${ZCOL[z]}"></i><span>${t}</span></li>`).join("")}</ol><p class="small" style="margin:6px 0 0">Order on an etched macrograph, from the weld centre outwards. Measure the HAZ edge where the etching contrast ends (A₁): that is the width the predicted HAZ is compared with.</p>`;
  }
  function renderS9() {
    renderCrit3(); renderTheory(); renderReadSec();
    const T_ = S.ttt; if (!T_) { insight(9, "in", "✎ Set valid values on the bench first.", [], null); return; }
    const cg = T_.cg.res, fg = T_.fg.res, hard = cg.M + 0.5 * cg.B;
    insight(9, cg.M > 0.5 ? "wa" : "ok", `Coarse-grained HAZ: about <b>${fracText(cg)}</b>. Fine-grained HAZ: ${fracText(fg)}.`, [
      ["cg", `The coarse-grained cooling curve (dark red) ${cg.starts.F || cg.starts.P ? "crosses the ferrite or pearlite start curve, so diffusional products form first" : "misses the ferrite and pearlite noses"}${cg.M > 0.05 ? `, and what is left below M<sub>s</sub> ${Math.round(T_.Ms)} °C becomes martensite` : ""}.`],
      ["fg", `Fine grains (G ${T_.Gf}) give more grain-boundary sites for ferrite to start on, so the dotted curves sit to the left: the same cooling makes a softer structure. That is the grain-size effect on hardenability.`],
      ["nt", `Raise the heat input or the preheat on the bench and watch the cooling curves move right, past the noses. Change the steel and the noses themselves move: alloying (Mn, Cr, Mo, Ni) pushes them to longer times.`],
      T_.assumed ? ["in", `No composition entered: these curves are for the illustrative C–Mn example.`] : null,
    ], ["Time runs to the right on a log scale, from the moment each HAZ point cools through Ae₃.", "Solid curves: 1 % of a reaction done (start). Dashed: 99 % done. Where a cooling curve crosses a start curve, that product begins; the ring marks it.", "Below B<sub>s</sub> bainite forms; below M<sub>s</sub> (blue) the remaining austenite turns to martensite.", "Composition corner: each dot is a steel placed by carbon and alloy content; colour is its CE band."]);
  }

  // ===================== v5: set-up first, verdict, try-cards =====================
  $("stageHint").innerHTML = VT.top[1];
  $("grpT85").innerHTML = `<p class="small" style="margin:0">The t₈/₅ target comes from your set-up (question 4). <span class="lnk" role="button" tabindex="0" data-open-setup>✎ Change it</span></p>`;
  $("grpOpt").insertAdjacentHTML("beforeend", `<p class="small" style="grid-column:1/-1;margin:0">The HAZ limit and the t₈/₅ range come from your set-up (question 4). <span class="lnk" role="button" tabindex="0" data-open-setup>✎ Change them</span></p>`);
  const GRADES = [
    { id: "none", t: "Plain mild steel", d: "no composition: A₁ 727, A₃ 880 °C", comp: null },
    { id: "cmn", t: "C–Mn structural", d: "illustrative example", comp: COMP.cmn },
  ].concat(JOBS.map((j) => ({ id: j.id, t: j.grade, d: j.note.split(".")[0].replace(/ for .*/, ""), comp: j.comp })))
    .concat([{ id: "own", t: "My own steel", d: "type the mill certificate", comp: undefined }]);
  S.gradeId = "none";
  function renderGrades() {
    $("gradeCards").innerHTML = GRADES.map((gd) => { const ce = gd.comp ? W.chemistry(gd.comp).CE : NaN, col = !isFinite(ce) ? "" : ce <= 0.40 ? "background:var(--ok100);color:var(--ok700)" : ce <= 0.50 ? "background:var(--wa100);color:var(--wa700)" : "background:#fde7d4;color:#9a3412"; return `<button type="button" data-g="${gd.id}" aria-pressed="${S.gradeId === gd.id}">${isFinite(ce) ? `<span class="ce" style="${col}">CE ${fmt(ce, 2)}</span>` : ""}<b>${gd.t}</b>${gd.d}</button>`; }).join("");
  }
  $("gradeCards").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return; const gd = GRADES.find((x) => x.id === b.dataset.g);
    if (gd.id === "own") { S.gradeId = "own"; renderGrades(); go(4); $("railSvg").scrollIntoView({ behavior: "smooth" }); setTimeout(() => $("c_C").focus(), 500); return; }
    S.gradeId = gd.id; S.grade = gd.comp ? gd.t : null; setComp(gd.comp); $("useChem").checked = !!gd.comp; S.pub = null; recompute(); renderGrades();
  });
  const _loadJob = loadJob; loadJob = function (v) { _loadJob(v); const j = JOBS.find((x) => x.id === v); S.gradeId = j ? j.id : "none"; renderGrades(); renderSetupSum(); };
  function renderSetupSum() {
    const p = PROC(); $("setupSum").innerHTML = `<span class="sv">Technique <b>${p.name}</b></span><span class="sv">Steel <b>${S.grade || (S.comp ? "your composition" : "plain mild steel")}</b></span><span class="sv">Plate <b>${$("g").value} mm</b></span><span class="sv">Good weld = t₈/₅ <b>${$("tMin").value}–${$("tMax").value} s</b>, HAZ ≤ <b>${$("hazMax").value} mm</b></span><button class="btn ghost sm" type="button" data-open-setup>✎ Change set-up</button>`;
  }
  function openSetup(open) { if (open) openStep(1); else openStep(2); }
  document.addEventListener("click", (e) => { if (e.target.closest("[data-open-setup]")) openSetup(true); });
  const baseNow = () => ({ V: num($("V").value), I: num($("I").value), v: num($("v").value), T0: num($("T0").value), g: num($("g").value) });
  $("startBtn").addEventListener("click", () => { S.base = baseNow(); S.started = true; openStep(2); setTry(null); });

  // ---- verdict: is this a good weld? ----
  function solveV(key, target) {
    const f = (v) => { const q = W.predict(params({ v })); return q.ok ? q[key] : NaN; }; let lo = 0.1, hi = 60;
    if (!(f(lo) > target && f(hi) < target)) return NaN;
    for (let k = 0; k < 40; k++) { const m = Math.sqrt(lo * hi); if (f(m) > target) lo = m; else hi = m; } return Math.sqrt(lo * hi);
  }
  function verdictHTML(r) {
    const s = r.s, tMin = num($("tMin").value), tMax = num($("tMax").value), hazMax = num($("hazMax").value), ce = S.chem ? S.chem.CE : NaN, cgM = S.ttt ? S.ttt.cg.res.M : NaN, L = [], fix = [];
    if (r.t85 < tMin) { L.push([cgM > 0.5 && (!isFinite(ce) || ce > 0.45) ? "er" : "wa", `Cools too fast: t₈/₅ ${sig(r.t85, 3)} s, needs at least ${tMin} s.`]); const v1 = solveV("t85", tMin), mp = W.minPreheat(params(), tMin); if (isFinite(v1)) { const kk = Math.pow(10, 1 - Math.floor(Math.log10(v1))), vs = Math.floor(v1 * kk * 0.98) / kk; fix.push(`travel slower, at most <b>${vs} mm/s</b>`); } if (mp.ok && mp.needed && isFinite(mp.T0)) fix.push(`or preheat to <b>${Math.ceil(mp.T0 / 5) * 5} °C</b>`); }
    else if (r.t85 > tMax) { L.push(["wa", `Cools too slowly: t₈/₅ ${sig(r.t85, 3)} s, limit ${tMax} s. Grains coarsen, toughness drops.`]); const v2 = solveV("t85", tMax); if (isFinite(v2)) fix.push(`travel faster, about <b>${sig(v2, 2)} mm/s</b>, or less current`); }
    else L.push(["ok", `Cooling t₈/₅ ${sig(r.t85, 3)} s, inside ${tMin}–${tMax} s.`]);
    if (r.haz > hazMax) { L.push(["wa", `HAZ ${sig(r.haz, 2)} mm each side, more than your ${hazMax} mm.`]); const v3 = solveV("haz", hazMax); if (isFinite(v3)) fix.push(`for the HAZ: travel at least <b>${sig(v3, 2)} mm/s</b>`); }
    else L.push(["ok", `HAZ ${sig(r.haz, 2)} mm each side, within ${hazMax} mm.`]);
    if (isFinite(cgM)) {
      const as = S.ttt.assumed ? " (steel not chosen: C–Mn example assumed)" : "", hh = hardAt({}), HV = hh ? hh.HV : NaN;
      if (HV > 350) { L.push([S.comp && ce > 0.45 ? "er" : "wa", `Coarse-grained HAZ ≈ ${Math.round(HV)} HV (${fmt(cgM * 100, 0)} % martensite): above 350 HV, crack-prone with hydrogen${as}.`]); fix.push(r.t85 < 20 ? "for the hardness: preheat or more heat input, low-hydrogen consumables, tempering (PWHT) afterwards; the <b>What do you want?</b> tab finds the preheat" : "for the hardness: this steel stays hard even at slow cooling, so plan low-hydrogen consumables, preheat and PWHT"); }
      else if (HV > 300) L.push(["wa", `Coarse-grained HAZ ≈ ${Math.round(HV)} HV: close to the 350 HV guide${as}.`]);
      else L.push(["ok", `Coarse-grained HAZ ≈ ${isFinite(HV) ? Math.round(HV) + " HV, " : ""}${fracText(S.ttt.cg.res)}${as}.`]);
    }
    if (r.model === "thick" && r.radii.Tm >= s.g) L.push(["er", `The pool (${sig(r.radii.Tm, 2)} mm deep) reaches the back of the ${s.g} mm plate: burn-through.`]);
    else L.push(["ok", r.model === "thick" ? `Pool about ${sig(r.radii.Tm, 2)} mm deep, ${fmt((r.radii.Tm / s.g) * 100, 0)} % of the plate.` : "Thin-plate flow: the bead is taken to fuse through the thickness; no burn-through check in this mode."]);
    const lv = L.some((x) => x[0] === "er") ? "er" : L.some((x) => x[0] === "wa") ? "wa" : "ok";
    const head = { ok: ["✓", "Good weld"], wa: ["!", "Risky weld"], er: ["✗", "Bad weld"] }[lv];
    return `<div class="verdict2 ${lv}" id="verdictBox"><div class="vh"><span class="vi">${head[0]}</span>${head[1]} ${tipBtn("Judged against the limits in your set-up (question 4), the predicted coarse-grained HAZ microstructure (page " + pg(9) + ") and the pool depth. A model verdict for a single bead on plate, not a weld inspection.")}</div><ul>${L.map(([c, t]) => `<li class="${c}"><i>${c === "ok" ? "✓" : c === "wa" ? "!" : "✗"}</i><span>${t}</span></li>`).join("")}</ul>${fix.length ? `<div class="fix">To fix it: ${fix.join("; ")}.</div>` : ""}</div>`;
  }

  // ---- try-cards ----
  const TRY = [
    { id: "slow", ic: ic("slow"), t: "Travel slower", d: "speed × 0.6", f: (b) => ({ v: b.v * 0.6 }), w: "HAZ ruler grows, t₈/₅ dial swings right, zones widen in the section." },
    { id: "fast", ic: ic("fast"), t: "Travel faster", d: "speed × 1.6", f: (b) => ({ v: b.v * 1.6 }), w: "Narrower HAZ but faster cooling: does the verdict turn amber?" },
    { id: "amps", ic: ic("bolt"), t: "More current", d: "current + 30 %", f: (b) => ({ I: Math.round(b.I * 1.3) }), w: "More heat per mm: deeper pool in the side view, wider HAZ." },
    { id: "pre", ic: ic("flame"), t: "Preheat 150 °C", d: "plate warmed first", f: () => ({ T0: 150 }), w: "Cooling slows: t₈/₅ goes up, martensite goes down (page " + pg(9) + ")." },
    { id: "thick", ic: ic("plates"), t: "Twice as thick", d: "thickness × 2", f: (b) => ({ g: Math.min(60, b.g * 2) }), w: "Heat also escapes downwards: faster cooling, maybe 3-D flow." },
    { id: "cold", ic: ic("snow"), t: "Cold and fast", d: "no preheat, speed × 1.6", f: (b) => ({ T0: 0, v: b.v * 1.6 }), w: "The worst case for cracking: watch the verdict and page " + pg(9) + "." },
  ];
  $("tryCards").innerHTML = TRY.map((t) => `<button type="button" data-t="${t.id}" aria-pressed="false"><span class="ti" aria-hidden="true">${t.ic}</span><b>${t.t}</b>${t.d}<br><span class="tw">${ic("watch")} ${t.w}</span></button>`).join("");
  function setTry(id) {
    const b = S.base || (S.base = baseNow()); const t = TRY.find((x) => x.id === id), v = Object.assign({}, b, t ? t.f(b) : {});
    ["V", "I", "v", "T0", "g"].forEach((k) => setKnob(k, +(+v[k]).toPrecision(3))); S.pub = null;
    $("tryCards").querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x.dataset.t === id)); recompute(); restartWeld();
    document.querySelectorAll("#gaugeTab .gauge, #verdictBox, #propGrid .prop").forEach((el) => { el.classList.remove("flash"); void el.offsetWidth; el.classList.add("flash"); });
  }
  $("tryCards").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) setTry(b.dataset.t); });
  $("tryReset").addEventListener("click", () => setTry(null));
  ["V", "I", "v", "T0", "g"].forEach((k) => $(k).addEventListener("input", () => $("tryCards").querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", "false"))));
  ["g", "tMin", "tMax", "hazMax"].forEach((k) => $(k).addEventListener("input", renderSetupSum));
  renderGrades();

  // ===================== v6: one step open at a time, mini Fe–C diagram =====================
  $("stageHint").innerHTML = `<b>C → D</b> is the weld line: the arc travels from C to D. The yellow line <b>A–B</b> is the slice we look at, cut across the weld through the yellow thermocouple; it crosses the weld at <b>O</b>. The front view below is that slice, with the same A and B. <b>Top</b>: the plate from above (drag the thermocouple to move the slice point). <b>Side</b>: cut lengthwise down the weld line, so you see how deep the pool and zones go. <b>3-D</b>: half the plate cut open along the weld line; the yellow plane is the slice.`;
  const STEPS = { 1: "setup", 2: "step2", 3: "step3" };
  function openStep(n, keepScroll) {
    Object.entries(STEPS).forEach(([k, id]) => $(id).classList.toggle("closed", +k !== n));
    $("stepper").querySelectorAll("button").forEach((b) => { const k = +b.dataset.step; b.classList.toggle("on", k === n); b.classList.toggle("done", k === 1 && S.started && n !== 1); });
    S.step = n; renderSetupSum(); renderStepSums();
    setTimeout(() => { if (n === 3) { buildRail(); drawStation(S.station); } if (n === 2) { drawPlate(); drawSection(); } if (n === 1) drawMiniFe("miniFeC", "miniFeCap"); }, 30);
    if (!keepScroll) setTimeout(() => $(STEPS[n]).scrollIntoView({ behavior: "smooth", block: "start" }), 40);
  }
  $("stepper").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b && b.dataset.step) openStep(+b.dataset.step); });
  document.querySelectorAll(".stepHead").forEach((h) => h.addEventListener("click", () => openStep(+h.dataset.step)));
  // the set-up header also opens step 1 when it is folded
  $("setup").querySelector(".setupHead").addEventListener("click", (e) => { if ($("setup").classList.contains("closed") && !e.target.closest("button")) openStep(1); });
  function renderStepSums() {
    const r = S.res; if (!r) return;
    const v = $("verdictBox"), lv = v ? (v.classList.contains("er") ? "Bad weld" : v.classList.contains("wa") ? "Risky weld" : "Good weld") : "";
    $("sum2").innerHTML = `${lv ? `<b>${lv}</b> · ` : ""}t₈/₅ ${sig(r.t85, 2)} s · HAZ ${sig(r.haz, 2)} mm each side · ${sig(r.s.HnetKJmm, 2)} kJ/mm. Open to watch it and turn the knobs.`;
  }

  // ---- where the steel sits on the Fe–C diagram (lever rule at room temperature) ----
  function drawMiniFe(cvId, capId) {
    const cv = $(cvId); if (!cv || !cv.clientWidth) return;
    const { g, w, h } = setupCanvas(cv), L = 40, R = 10, T = 8, B = 40, pw = w - L - R, ph = h - T - B, cMax = 1.2, t0 = 500, t1 = 1000;
    const X = (c) => L + (c / cMax) * pw, Y = (t) => T + (1 - (t - t0) / (t1 - t0)) * ph;
    const poly = (pts, col) => { g.fillStyle = col; g.beginPath(); pts.forEach(([c, t], i) => (i ? g.lineTo(X(c), Y(t)) : g.moveTo(X(c), Y(t)))); g.closePath(); g.fill(); };
    const cs = []; for (let c = 0; c <= 0.77 + 1e-9; c += 0.02) cs.push(c);
    poly([[0, t0], [cMax, t0], [cMax, t1], [0, t1]], "#f5e6f1");
    poly([[0, 727], [0.77, 727], ...cs.slice().reverse().map((c) => [c, W.FEC.A3(c)])], "#e7eef7");
    const ca = []; for (let c = 0.77; c <= cMax + 1e-9; c += 0.02) ca.push([c, W.FEC.Acm(c)]);
    poly([[0.77, 727], ...ca, [cMax, 727]], "#fdeed9");
    poly([[0, t0], [cMax, t0], [cMax, 727], [0, 727]], "#f1f3f5");
    frame(g, L, T, pw, ph, [0, 0.2, 0.4, 0.6, 0.8, 1.0, 1.2], [500, 600, 700, 800, 900, 1000], X, Y, "carbon (wt %)", "°C", (v) => fmt(v, 1), (v) => v);
    g.strokeStyle = "#414852"; g.lineWidth = 1.5;
    const line = (fn, a, b) => { g.beginPath(); for (let c = a; c <= b + 1e-9; c += 0.01) { const p = [X(c), Y(fn(c))]; c === a ? g.moveTo(...p) : g.lineTo(...p); } g.stroke(); };
    line(W.FEC.A3, 0, 0.77); line(W.FEC.Acm, 0.77, cMax); g.beginPath(); g.moveTo(X(0.022), Y(727)); g.lineTo(X(cMax), Y(727)); g.stroke();
    g.font = "11px system-ui, sans-serif"; g.fillStyle = "#555c68"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText("γ austenite", X(0.55), Y(900)); g.fillText("α + γ", X(0.16), Y(770)); g.fillText("ferrite + pearlite", X(0.38), Y(600)); g.fillText("pearlite + Fe₃C", X(1.0), Y(600)); g.fillText("γ + Fe₃C", X(1.05), Y(790));
    g.fillStyle = "#1a1d22"; g.beginPath(); g.arc(X(0.77), Y(727), 3, 0, 6.283); g.fill(); g.textAlign = "left"; g.fillText("eutectoid 0.77 %, 727 °C", X(0.79), Y(716));
    const c = S.comp, cap = $(capId);
    if (!c || !isFinite(c.C)) { cap.innerHTML = "Pick a steel and its carbon content is marked here, with what it is made of at room temperature."; return; }
    const C = Math.min(c.C, cMax), ch = W.chemistry(c), x = X(C);
    g.strokeStyle = "#9c4689"; g.lineWidth = 3; g.beginPath(); g.moveTo(x, Y(t0)); g.lineTo(x, Y(t1)); g.stroke();
    [[ch.Ac3, "Ac₃"], [ch.Ac1, "Ac₁"]].forEach(([t, lab]) => { if (t < t0 || t > t1) return; g.fillStyle = "#9c4689"; g.beginPath(); g.arc(x, Y(t), 4.5, 0, 6.283); g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 1.5; g.stroke(); g.fillStyle = "#55284b"; g.font = "700 11px system-ui, sans-serif"; g.textAlign = "left"; g.fillText(`${lab} ${Math.round(t)}`, x + 8, Y(t)); });
    g.font = "700 11.5px system-ui, sans-serif"; g.fillStyle = "#55284b"; g.textAlign = x > L + pw * 0.7 ? "right" : "left"; g.fillText(`${S.grade || "your steel"} · ${fmt(c.C, 2)} % C`, x + (x > L + pw * 0.7 ? -8 : 8), Y(t1) + 10);
    const kind = c.C < 0.022 ? "nearly pure ferrite" : c.C < 0.76 ? "hypo-eutectoid" : c.C <= 0.78 ? "eutectoid" : "hyper-eutectoid";
    const pear = c.C < 0.022 ? 0 : c.C <= 0.77 ? (c.C - 0.022) / (0.77 - 0.022) : (6.67 - c.C) / (6.67 - 0.77);
    cap.innerHTML = `<b>${fmt(c.C, 2)} % C: ${kind} steel.</b> At room temperature about <b>${fmt(pear * 100, 0)} % pearlite</b> and ${fmt((1 - pear) * 100, 0)} % ${c.C <= 0.77 ? "ferrite" : "cementite"} (lever rule). It is fully austenite above Ac₃ ≈ ${Math.round(ch.Ac3)} °C, so every HAZ point heated past that line re-forms its grains.`;
  }
  EL.forEach((e) => $("c_" + e).addEventListener("input", () => setTimeout(() => { drawMiniFe("miniFeC2", "miniFeCap2"); drawMiniFe("miniFeC", "miniFeCap"); }, 0)));
  const _rg = renderGrades; renderGrades = function () { _rg(); setTimeout(() => { drawMiniFe("miniFeC", "miniFeCap"); drawMiniFe("miniFeC2", "miniFeCap2"); }, 0); };
  window.addEventListener("resize", () => setTimeout(() => { drawMiniFe("miniFeC", "miniFeCap"); drawMiniFe("miniFeC2", "miniFeCap2"); }, 150));
  const _ds = drawStation; drawStation = function (n) { _ds(n); if (n === 4) drawMiniFe("miniFeC2", "miniFeCap2"); };
  document.querySelectorAll("details.more, details.mini").forEach((d) => d.addEventListener("toggle", () => { if (d.open) setTimeout(() => drawStation(S.station), 20); }));
  openStep(1, true);

  // ===================== v7: guided set-up, loading overlay, glossary, calculations =====================
  // ---- loading overlay: blocks clicks while the page shifts ----
  let busyN = 0;
  function busy(label, fn) {
    const el = $("busy"); $("busyTxt").textContent = label || "Updating…"; el.hidden = false; busyN++; const t0 = performance.now();
    requestAnimationFrame(() => requestAnimationFrame(() => { try { if (fn) fn(); } finally { setTimeout(() => { if (--busyN <= 0) { busyN = 0; el.hidden = true; } }, Math.max(250, 500 - (performance.now() - t0))); } }));
  }
  const _openStep = openStep; openStep = function (n, keep) { if (!S.inited) return _openStep(n, keep); busy(["", "Opening step 1: choose your weld…", "Opening step 2: weld and watch…", "Opening step 3: understand the result…"][n], () => _openStep(n, keep)); };
  const _setTry = setTry; setTry = function (id) { busy("Changing the weld…", () => _setTry(id)); };

  // ---- standard data: process ranges, more jobs, steels, goal references ----
  const PROC_RANGE = { gtaw: { V: [8, 20], I: [30, 300], v: [0.5, 6] }, smaw: { V: [18, 32], I: [50, 350], v: [1, 6] }, gmaw: { V: [16, 36], I: [80, 450], v: [2, 15] }, fcaw: { V: [20, 36], I: [120, 450], v: [2, 12] }, saw: { V: [25, 45], I: [200, 1200], v: [3, 20] }, paw: { V: [18, 35], I: [20, 350], v: [1, 10] }, custom: { V: [8, 45], I: [20, 1200], v: [0.3, 20] } };
  const PD = { gtaw: [3e4, "≈10⁴–10⁵ (arc range)"], smaw: [1e4, "≈10⁴"], gmaw: [1e5, "≈10⁵"], fcaw: [5e4, "≈10⁴–10⁵ (arc range)"], saw: [3e4, "≈10⁴–10⁵ (arc range)"], paw: [1e6, "≈10⁶"], custom: [NaN, "your process"] };
  const SRC = { gtaw: "non-consumable tungsten electrode; filler, if any, added separately", smaw: "consumable coated electrode; the coating makes slag and gas", gmaw: "consumable solid wire fed continuously under shielding gas", fcaw: "consumable flux-cored wire; the core makes slag and gas", saw: "wire arc buried under granular flux; almost no radiation loss", paw: "arc squeezed through a nozzle into a narrow plasma jet; can keyhole", custom: "your own process and efficiency" };
  const H2 = { gtaw: "very low (no flux)", smaw: "low with basic electrodes, high with rutile or cellulosic", gmaw: "low", fcaw: "low to medium, depends on the flux", saw: "low if the flux is kept dry", paw: "very low (no flux)", custom: "–" };
  const STEELS = [
    { id: "none", t: "Plain mild steel", d: "no composition: A₁ 727, A₃ 880 °C", comp: null },
    { id: "cmn", t: "C–Mn structural", d: "illustrative example", comp: COMP.cmn },
    { id: "g1018", t: "AISI 1018", d: "low-carbon general purpose", comp: { C: 0.175, Mn: 0.75, Si: 0.25 } },
    { id: "g1524", t: "AISI 1524", d: "C–Mn, close to structural plate", comp: { C: 0.22, Mn: 1.5, Si: 0.25 } },
    { id: "g1045", t: "AISI 1045", d: "medium-carbon shafts, gears", comp: { C: 0.465, Mn: 0.75, Si: 0.25 } },
    { id: "g4140", t: "AISI 4140", d: "Cr–Mo, quench and temper", comp: { C: 0.405, Mn: 0.875, Si: 0.25, Cr: 0.95, Mo: 0.2 } },
    { id: "g4340", t: "AISI 4340", d: "Ni–Cr–Mo, deep hardening", comp: { C: 0.405, Mn: 0.7, Si: 0.225, Ni: 1.825, Cr: 0.8, Mo: 0.25 } },
    { id: "own", t: "My own steel", d: "type the mill certificate here", comp: undefined },
  ];
  GRADES.splice(0, GRADES.length, ...STEELS);
  const gidOf = (grade) => (STEELS.find((x) => x.t === grade) || {}).id;
  JOBS.forEach((j) => { j.gid = gidOf(j.grade); });
  [
    { id: "j1018g", label: "Frame · AISI 1018 · 6 mm · MAG", grade: "AISI 1018", proc: "gmaw", g: 6, T0: 25, note: "Light fabrication, single bead." },
    { id: "j1524f", label: "Structural plate · AISI 1524 · 25 mm · FCAW", grade: "AISI 1524", proc: "fcaw", g: 25, T0: 25, note: "Shop fabrication of thicker C–Mn plate." },
    { id: "j1524s", label: "Heavy plate · AISI 1524 · 40 mm · SAW", grade: "AISI 1524", proc: "saw", g: 40, T0: 25, note: "High-deposition mechanised welding of heavy sections." },
    { id: "j1018p", label: "Thin sheet · AISI 1018 · 4 mm · Plasma", grade: "AISI 1018", proc: "paw", g: 4, T0: 25, note: "Precise, narrow welds on sheet." },
    { id: "j4140s", label: "Cr–Mo repair · AISI 4140 · 20 mm · MMA", grade: "AISI 4140", proc: "smaw", g: 20, T0: 25, note: "Site repair of a Cr–Mo component." },
  ].forEach((j) => { j.comp = STEELS.find((x) => x.t === j.grade).comp; j.gid = gidOf(j.grade); JOBS.push(j); });
  const GOALS = [
    { id: "g525", t: "Structural plate, normal toughness", d: "t₈/₅ 5–25 s", tMin: 5, tMax: 25, src: "maker interval for 700 MPa structural plate (Weldox 700)" },
    { id: "g515", t: "High strength or toughness-critical", d: "t₈/₅ 5–15 s", tMin: 5, tMax: 15, src: "maker interval for 960–1300 MPa grades (Weldox 960–1300)" },
    { id: "g225", t: "Thin microalloyed sheet", d: "t₈/₅ 2–25 s", tMin: 2, tMax: 25, src: "maker interval for 355–500 MPa sheet (Domex MC)" },
  ];
  S.q = { 1: false, 2: false, 3: false, 4: false }; S.goal = null;

  function rebuildCaseSel() {
    const p = S.proc, jobs = JOBS.filter((j) => j.proc === p), gt = p === "gtaw" || p === "custom";
    $("caseSel").innerHTML = `<option value="">— ${jobs.length || gt ? `examples for ${PROC().name}` : "no ready-made example for this technique"} —</option>${gt ? `<optgroup label="Course brief"><option value="brief">Brief example · TIG 12 V, 120 A, 2 mm/s, 10 mm</option></optgroup><optgroup label="Published validation (GTAW, Poorhaydari et al. 2005)"><option value="p0">0.5 kJ/mm on 8 mm Grade 690</option><option value="p1">1.5 kJ/mm on 8 mm Grade 690</option><option value="p2">2.5 kJ/mm on 8 mm Grade 690</option></optgroup>` : ""}${jobs.length ? `<optgroup label="Common jobs with ${PROC().name}">${jobs.map((j) => `<option value="${j.id}">${j.label}</option>`).join("")}</optgroup>` : ""}`;
  }
  function applyRanges() {
    const R = PROC_RANGE[S.proc] || PROC_RANGE.custom, U = { V: "V", I: "A", v: "mm/s" };
    ["V", "I", "v"].forEach((k) => {
      const rg = $("r_" + k); rg.min = R[k][0]; rg.max = R[k][1];
      if (!$("rg_" + k)) $("f_" + k).insertAdjacentHTML("beforeend", `<div class="rng" id="rg_${k}"></div>`);
      const x = num($(k).value), out = isFinite(x) && (x < R[k][0] || x > R[k][1]);
      $("rg_" + k).className = "rng" + (out ? " out" : ""); $("rg_" + k).textContent = `${out ? "! Outside the" : "Usual"} ${PROC().name.split(" ")[0]} range: ${R[k][0]}–${R[k][1]} ${U[k]}`;
    });
  }
  const _loadJob2 = loadJob; loadJob = function (v) { busy("Loading the example…", () => { _loadJob2(v); const j = JOBS.find((x) => x.id === v); S.gradeId = j ? j.gid : "none"; S.q[1] = S.q[2] = S.q[3] = true; renderGrades(); preselectGoal(); updateLocks(); applyRanges(); }); };

  // ---- guided set-up: one question at a time ----
  function updateLocks() {
    const all = S.started || (S.q[1] && S.q[2] && S.q[3] && S.q[4]);
    [2, 3, 4].forEach((n) => $("sc" + n).classList.toggle("locked", !S.started && !S.q[n - 1]));
    let cur = 0; for (let n = 1; n <= 4; n++) if (!S.q[n] && !cur) cur = n;
    [1, 2, 3, 4].forEach((n) => { $("sc" + n).classList.toggle("done", !!S.q[n]); $("sc" + n).classList.toggle("current", !S.started && n === cur); });
    $("startBtn").disabled = !all; $("startNote").textContent = all ? "Ready. You can still change any answer." : `Next: question ${cur} of 4.`;
  }
  $("procChips").addEventListener("click", (e) => { if (!e.target.closest("button")) return; S.q[1] = true; busy("Loading the technique…", () => { rebuildCaseSel(); applyRanges(); updateLocks(); renderExpect(); }); }, true);
  $("gradeCards").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.g === "own") { e.stopPropagation(); S.gradeId = "own"; S.grade = null; renderGrades(); $("ownSlot").hidden = false; $("ownSlot").appendChild($("compo")); setComp(null); $("useChem").checked = true; recompute(); setTimeout(() => $("c_C").focus(), 50); return; }
    $("ownSlot").hidden = true; S.q[2] = true; busy("Placing the steel on the phase diagram…", () => { preselectGoal(); updateLocks(); renderExpect(); });
  }, true);
  EL.forEach((e) => $("c_" + e).addEventListener("input", () => { if (S.gradeId === "own") { $("useChem").checked = true; S.q[2] = !!S.comp; preselectGoal(); updateLocks(); renderExpect(); } }));
  $("next3").addEventListener("click", () => { S.q[3] = true; busy("Working out the heat flow…", () => { updateLocks(); renderExpect(); }); });
  $("next4").addEventListener("click", () => { S.q[4] = true; updateLocks(); renderExpect(); $("startBtn").focus(); });
  function preselectGoal() {
    if (S.goalTouched) return; const ce = S.chem ? S.chem.CE : 0.35, C = S.comp ? S.comp.C : 0.15, g = num($("g").value);
    const id = g <= 6 && C <= 0.2 && ce <= 0.40 ? "g225" : "g525"; setGoal(id, false);
  }
  function setGoal(id, user) {
    const gl = GOALS.find((x) => x.id === id); if (!gl) return; S.goal = id; if (user) S.goalTouched = true;
    $("tMin").value = gl.tMin; $("tMax").value = gl.tMax; validate("tMin"); validate("tMax");
    $("goalPre").innerHTML = GOALS.map((x) => `<button type="button" data-goal="${x.id}" aria-pressed="${x.id === id}"><b>${x.t}</b> · ${x.d}<br><span class="small muted">${x.src} [14]</span></button>`).join("") + `<p class="small muted" style="margin:0">HAZ width has no code limit: set it from your design (default 3 mm).</p>`;
    if (user) recompute();
  }
  $("goalPre").addEventListener("click", (e) => { const b = e.target.closest("[data-goal]"); if (b) { setGoal(b.dataset.goal, true); S.q[4] = true; updateLocks(); } });
  ["tMin", "tMax"].forEach((k) => $(k).addEventListener("input", () => { S.goalTouched = true; $("goalPre").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", "false")); }));

  // ---- glossary ----
  const GLOSS = [
    ["heatinput", "Heat input (H<sub>net</sub>)", "Energy that enters the plate per mm of weld: k·V·I / v, in kJ/mm. The main lever for HAZ width and cooling time."],
    ["k", "Thermal efficiency k", "Share of the arc power that ends up in the plate (EN 1011-1). The rest is lost to radiation, spatter and the torch."],
    ["powerdensity", "Power density", "Arc power divided by the area it heats, in W/cm². The higher it is, the faster the metal melts and the less heat soaks sideways before melting."],
    ["keyhole", "Keyhole", "A vapour hole a very concentrated heat source (plasma, laser, electron beam) drills through the plate; the weld forms around it, deep and narrow."],
    ["hydrogen", "Diffusible hydrogen", "Hydrogen picked up from moisture in flux, coatings or air. It can crack a hard HAZ hours after welding."],
    ["fz", "Fusion zone (FZ)", "Metal that melted and solidified again: the weld bead itself."],
    ["haz", "Heat-affected zone (HAZ)", "Base metal that did not melt but got hot enough (above A₁) to change its microstructure."],
    ["cghaz", "Coarse-grained HAZ", "HAZ heated above about 1100 °C: austenite grains grow large. Hardest after fast cooling, least tough after slow cooling."],
    ["fghaz", "Fine-grained HAZ", "HAZ heated between A₃ and about 1100 °C: fully re-austenitised but briefly, so grains refine."],
    ["ichaz", "Intercritical HAZ", "HAZ heated between A₁ and A₃: only part turns to austenite."],
    ["t85", "t₈/₅", "Seconds the HAZ takes to cool from 800 to 500 °C, where austenite transforms. Short: hard martensite. Long: coarse, soft structure."],
    ["rosenthal", "Rosenthal solution", "Closed-form temperature field around a moving point (thick plate) or line (thin plate) heat source, 1946. The core model of this app."],
    ["thickthin", "Thick and thin plate", "Thick: heat flows down and sideways (3-D). Thin: only sideways (2-D). Which one applies depends on thickness and heat input."],
    ["dt", "Transition thickness d<sub>t</sub>", "Plate thickness at which the EN 1011-2 2-D and 3-D t₈/₅ formulas give the same answer."],
    ["peclet", "Péclet number", "v·r / 2α: travel speed against how fast heat conducts. Small: round isotherms. Large: long tear-drops."],
    ["ce", "Carbon equivalent CE(IIW)", "C + Mn/6 + (Cr+Mo+V)/5 + (Ni+Cu)/15. One number for hardenability: above about 0.45 the HAZ hardens readily."],
    ["pcm", "P<sub>cm</sub>", "Ito–Bessyo cracking parameter, preferred over CE for low-carbon steels."],
    ["ac", "Ac₁, Ac₃", "Temperatures on heating where austenite starts (Ac₁) and finishes (Ac₃) forming. Set the HAZ edges."],
    ["ae", "Ae₁, Ae₃", "The same boundaries at equilibrium, i.e. heated infinitely slowly. Slightly lower than Ac."],
    ["ms", "M<sub>s</sub>", "Martensite start: below it, austenite that has not transformed turns into martensite."],
    ["bs", "B<sub>s</sub>", "Bainite start temperature."],
    ["austenite", "Austenite (γ)", "Face-centred cubic iron, stable at high temperature; dissolves a lot of carbon."],
    ["ferrite", "Ferrite (α)", "Body-centred cubic iron, soft and ductile; dissolves almost no carbon."],
    ["pearlite", "Pearlite", "Layers of ferrite and cementite (Fe₃C) that form from austenite at 727 °C on slow cooling."],
    ["bainite", "Bainite", "Fine ferrite with carbide, formed at intermediate cooling rates; stronger than pearlite."],
    ["martensite", "Martensite", "Hard, brittle structure formed when austenite is cooled too fast for carbon to escape."],
    ["eutectoid", "Eutectoid point", "0.77 % C at 727 °C in plain iron–carbon: austenite turns completely into pearlite. Alloying moves it."],
    ["lever", "Lever rule", "Reads how much of each phase is present from the distances to the phase boundaries on the diagram."],
    ["ttt", "TTT and CCT diagrams", "Time–temperature–transformation (held at one temperature) and continuous-cooling diagrams: which product forms when."],
    ["hardenability", "Hardenability", "How easily a steel forms martensite. Raised by carbon, alloying and coarse grains."],
    ["preheat", "Preheat", "Warming the plate before welding to slow cooling (longer t₈/₅) and let hydrogen escape."],
    ["pwht", "PWHT", "Post-weld heat treatment, e.g. tempering, to soften martensite and relieve stress."],
    ["hallpetch", "Hall–Petch", "Yield strength rises as grain size falls: σ<sub>y</sub> = σ₀ + k·d<sup>−½</sup>."],
    ["km", "Koistinen–Marburger", "Fraction of austenite turned into martensite below M<sub>s</sub>: 1 − exp(−0.011·(M<sub>s</sub> − T))."],
  ];
  $("glossList").innerHTML = GLOSS.map(([k, t, d]) => `<dt id="g-${k}">${t}</dt><dd>${d}</dd>`).join("");
  const gl = (k, txt) => `<a class="gl" role="button" tabindex="0" data-term="${k}">${txt}</a>`;
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a.gl"); if (!a) return; e.preventDefault(); const box = $("glossary"); box.open = true;
    const dt = $("g-" + a.dataset.term); if (dt) { dt.scrollIntoView({ behavior: "smooth", block: "center" }); [dt, dt.nextElementSibling].forEach((x) => { x.classList.add("hit"); setTimeout(() => x.classList.remove("hit"), 1800); }); } else box.scrollIntoView({ behavior: "smooth" });
  });

  // ---- what to expect from the choices so far ----
  function renderExpect() {
    const r = S.res, p = PROC(), el = $("expectBody"); if (!el) return;
    const wait = (t) => `<div class="exC wait">${t}</div>`;
    let c1 = wait("① Choose a technique to see how it heats the plate."), c2 = wait("② Choose a steel to see how it will respond."), c3 = wait("③ Set the thickness to see the heat flow and a first verdict.");
    if (S.q[1] && p.typ) {
      const q = W.predict(params({ eta: p.eta, ...p.typ })), pd = PD[p.id], pos = isFinite(pd[0]) ? ((Math.log10(pd[0]) - 2) / 6) * 100 : 0;
      c1 = `<div class="exC"><h4>${p.name} · ISO 4063 ${p.iso}</h4>Heat source: ${SRC[p.id]}. ${gl("k", "Thermal efficiency")} k = ${p.eta}, so ${fmt(p.eta * 100, 0)} % of V·I reaches the plate.
        <div class="pdBar"><i style="left:${pos}%"></i></div><div class="pdScale"><span>10² gas</span><span>10⁴ arc</span><span>10⁶ plasma</span><span>10⁸ beam W/cm²</span></div>
        ${gl("powerdensity", "Power density")} ${pd[1]} W/cm² [15]. ${p.id === "paw" ? `High enough to form a ${gl("keyhole", "keyhole")}: deep, narrow fusion with little sideways heat.` : "Moderate: the metal melts slowly enough that heat soaks sideways, so the HAZ is wide compared with the bead."}
        <ul><li>Typical start ${p.typ.V} V · ${p.typ.I} A · ${p.typ.v} mm/s → ${gl("heatinput", "heat input")} ≈ <b>${q.ok ? sig(q.s.HnetKJmm, 2) : "–"} kJ/mm</b></li><li>${gl("hydrogen", "Hydrogen")} level: ${H2[p.id]}</li></ul></div>`;
    } else if (S.q[1]) c1 = `<div class="exC"><h4>${p.name}</h4>Type your own k on the bench. No typical settings or power density are assumed.</div>`;
    if (S.q[2] && r) {
      const ch = S.chem, T_ = S.ttt;
      if (ch && S.comp) {
        const kind = S.comp.C < 0.76 ? "hypo-eutectoid" : S.comp.C <= 0.78 ? "eutectoid" : "hyper-eutectoid", hard = T_ && T_.cg.res.M > 0.5, mp = W.minPreheat(params(), num($("tMin").value));
        c2 = `<div class="exC"><h4>${S.grade || "Your steel"} · ${fmt(S.comp.C, 2)} % C, ${kind}</h4>${gl("ce", "CE")} ${fmt(ch.CE, 2)} (${ch.band}) · ${gl("ac", "Ac₁ / Ac₃")} ${Math.round(ch.Ac1)} / ${Math.round(ch.Ac3)} °C · ${gl("ms", "M<sub>s</sub>")} ${Math.round(ch.Ms)} °C.
          <ul><li>With ${p.name.split(" ")[0]} as set now, the ${gl("cghaz", "coarse-grained HAZ")} is predicted to be <b>${T_ ? fracText(T_.cg.res) : "–"}</b> (${gl("ttt", "TTT")} model).</li>
          <li>${hard ? `High ${gl("hardenability", "hardenability")}: expect a hard HAZ. ${mp.ok && mp.needed && isFinite(mp.T0) ? `About <b>${Math.ceil(mp.T0 / 5) * 5} °C ${gl("preheat", "preheat")}</b> reaches your minimum t₈/₅; ` : ""}use low-hydrogen consumables and consider ${gl("pwht", "PWHT")}.` : `Low enough hardenability that ${gl("ferrite", "ferrite")}, ${gl("pearlite", "pearlite")} or ${gl("bainite", "bainite")} form at these settings.`}</li></ul></div>`;
      } else c2 = `<div class="exC"><h4>Plain mild steel</h4>No composition, so plain iron–carbon A₁ 727 °C and A₃ 880 °C are used, and the transformation model assumes an illustrative C–Mn steel. Pick a grade for a real prediction.</div>`;
    }
    if (S.q[3] && r) {
      const v = $("verdictBox"), lv = v ? (v.classList.contains("er") ? "bad" : v.classList.contains("wa") ? "risky" : "good") : "";
      c3 = `<div class="exC"><h4>${r.s.g} mm plate: ${r.model === "thick" ? "thick, 3-D heat flow" : "thin, 2-D heat flow"}</h4>${gl("dt", "Transition thickness")} for this heat input ≈ ${sig(r.dt, 2)} mm, so the ${gl("rosenthal", "Rosenthal")} ${gl("thickthin", r.model + "-plate")} solution applies${r.band === "intermediate" ? " (close to the boundary: reality lies between the two)" : ""}.
        <ul><li>${gl("t85", "t₈/₅")} <b>${sig(r.t85, 2)} s</b>, ${gl("haz", "HAZ")} <b>${sig(r.haz, 2)} mm</b> each side, ${gl("fz", "bead")} ${sig(r.fzWidth, 2)} mm wide.</li><li>First verdict at the typical settings: <b>${lv || "–"} weld</b>. Step 2 lets you change the conditions and see it move.</li></ul></div>`;
    }
    el.innerHTML = c1 + c2 + c3;
  }

  // ---- calculations pop-up ----
  function renderCalc() {
    const r = S.res; if (!r) { $("calcBody").innerHTML = "Set valid values first."; return; }
    const s = r.s, ch = S.chem, T_ = S.ttt, v = (x, d) => `<span class="val">${sig(x, d || 3)}</span>`;
    const reg = [["fz", "Fusion zone", `Peak above Tm ${s.Tm} °C. Melted and solidified epitaxially from the fusion line as columnar grains. Width = 2·r(Tm) = ${v(r.fzWidth)} mm.`],
      ["cg", "Coarse-grained HAZ", `Peak ${W.CG_LIMIT}–${s.Tm} °C. Austenite grain growth is thermally activated, so grains near the fusion line grow most; coarse grains raise hardenability (TTT curves move right). Width ${v(r.zones.cg)} mm.`],
      ["fg", "Fine-grained HAZ", `Peak A₃–${W.CG_LIMIT} °C. Fully austenitised briefly, so grains refine on transformation; usually the toughest region (Hall–Petch). Width ${v(r.zones.fg)} mm.`],
      ["ic", "Intercritical HAZ", `Peak A₁–A₃. Only partly austenitised; the lever rule gives the austenite share. Carbon-rich islands can form M-A. Width ${v(r.zones.ic)} mm.`],
      ["sc", "Base metal", `Peak below A₁ ${s.A1} °C. No phase change; at most tempering or spheroidising.`]];
    $("calcBody").innerHTML = `
      <h3>1 · Heat input</h3><div class="eq">q = k·V·I = ${s.eta} × ${s.V} × ${s.I} = ${v(s.q, 4)} W · H<sub>net</sub> = q / v = ${v(s.HnetKJmm)} kJ/mm</div>
      <h3>2 · Temperature field (Rosenthal 1946)</h3><div class="eq">${r.model === "thick" ? "T − T₀ = q / (2πkR) · exp[−v(R + ξ) / 2α]" : "T − T₀ = q / (2πk g) · exp(−vξ / 2α) · K₀(v r / 2α)"} · α = k/ρC = ${v(s.alpha * 1e6)} mm²/s</div>
      <p>ξ is the distance along the weld from the arc, R (or r) the distance from it. The model is ${r.model} because the plate (${s.g} mm) ${r.model === "thick" ? "exceeds" : "is below"} the transition thickness d<sub>t</sub> = ${v(r.dt)} mm (EN 1011-2).</p>
      <h3>3 · Peak temperature and widths</h3><p>For each distance y from the weld line the code finds the highest temperature the point ever reaches (maximum over ξ). The zone edges are where that peak equals Tm, 1100 °C, A₃ and A₁: radii ${v(r.radii.Tm)}, ${v(r.radii.CG)}, ${v(r.radii.A3)}, ${v(r.radii.A1)} mm.</p>
      <h3>4 · Cooling time t₈/₅ (EN 1011-2, Annex D)</h3><div class="eq">${r.model === "thick" ? "t₈/₅ = (6700 − 5T₀)·Q·[1/(500 − T₀) − 1/(800 − T₀)]" : "t₈/₅ = (4300 − 4.3T₀)·10⁵·(Q²/d²)·[1/(500 − T₀)² − 1/(800 − T₀)²]"} = ${v(r.t85)} s</div>
      <h3>5 · Steel</h3><p>${ch ? `CE = ${v(ch.CE)}, Ac₁ = ${v(ch.Ac1)} °C, Ac₃ = ${v(ch.Ac3)} °C, M<sub>s</sub> = ${v(ch.Ms)} °C (Andrews 1965).` : "No composition: plain iron–carbon temperatures."}</p>
      <h3>6 · What the HAZ turns into</h3><p>${T_ ? `Li et al. (1998) isothermal kinetics, summed along the Rosenthal cooling curve (Scheil additivity), with Koistinen–Marburger below M<sub>s</sub>: coarse-grained HAZ ≈ ${fracText(T_.cg.res)}; fine-grained ≈ ${fracText(T_.fg.res)}.` : "–"}</p>
      <h3>7 · Each region, technically</h3><div class="regionGrid">${reg.map(([z, t, d]) => `<div style="border-color:${ZCOL[z]}"><b>${t}</b><br>${d}</div>`).join("")}</div>`;
  }
  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-calc]")) { renderCalc(); $("calcModal").hidden = false; return; }
    if (e.target.closest("[data-close]") || e.target === $("calcModal")) $("calcModal").hidden = true;
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") $("calcModal").hidden = true; });

  // ---- colour key always beside the views ----
  function renderSideKey() {
    const r = S.res; if (!r) return; const s = r.s;
    const z = [["fz", "Fusion zone", `above ${s.Tm} °C · melted`], ["cg", "Coarse-grained HAZ", `${W.CG_LIMIT}–${s.Tm} °C · grains grow`], ["fg", "Fine-grained HAZ", `${s.A3}–${W.CG_LIMIT} °C · grains refine`], ["ic", "Intercritical HAZ", `${s.A1}–${s.A3} °C · partly changes`], ["sc", "Base metal", `below ${s.A1} °C · unchanged`]];
    $("sideKey").innerHTML = `<h4>Zone colours</h4>${z.map(([k, t, d]) => `<div class="k"><i style="background:${ZCOL[k]}"></i><b>${t}</b><small>${d}</small></div>`).join("")}<div class="sep"></div><h4>Temperature now</h4><div style="height:10px;border-radius:999px;background:linear-gradient(90deg,#241c28,#5c1848,#aa2240,#e8743b,#f6b971,#fdecbe,#fffff5)"></div><div class="pdScale" style="color:#b9a8b4"><span>${s.T0} °C</span><span>${s.Tm} °C</span></div><div class="sep"></div><h4>Marks</h4><div style="line-height:1.6">C → D weld line<br><span style="color:#fde047">A–B</span> slice we look at<br><span style="color:#fde047">O</span> where they cross<br><span style="color:#fde047">●</span> thermocouple</div><div class="sep"></div><button class="ctl" type="button" data-calc style="width:100%">${ic("calc")} How it's calculated</button>`;
  }

  // ---- alloy shift drawn over the plain Fe–C lines (Andrews coefficients) ----
  function alloyDelta(c) { const z = (k) => (c && isFinite(c[k]) ? c[k] : 0); return { d1: -10.7 * z("Mn") - 16.9 * z("Ni") + 29.1 * z("Si") + 16.9 * z("Cr"), d3: -15.2 * z("Ni") + 44.7 * z("Si") + 104 * z("V") + 31.5 * z("Mo") }; }
  function eutShift(d) { let lo = 0.05, hi = 1.1; const f = (c) => W.FEC.A3(c) + d.d3 - (727 + d.d1); if (f(lo) * f(hi) > 0) return NaN; for (let k = 0; k < 50; k++) { const m = (lo + hi) / 2; if (f(lo) * f(m) <= 0) hi = m; else lo = m; } return (lo + hi) / 2; }
  function overlayShift(g, X, Y, cTop, t0, t1, comp) {
    const d = alloyDelta(comp); if (Math.abs(d.d1) < 1 && Math.abs(d.d3) < 1) return null;
    const ce = eutShift(d), cE = isFinite(ce) ? ce : 0.77, A1n = 727 + d.d1, clipY = (t) => Y(Math.max(t0, Math.min(t1, t)));
    g.save(); g.strokeStyle = "#9c4689"; g.lineWidth = 2.4; g.beginPath(); for (let c = 0; c <= cE + 1e-9; c += 0.01) { const p = [X(c), clipY(W.FEC.A3(c) + d.d3)]; c === 0 ? g.moveTo(...p) : g.lineTo(...p); } g.stroke();
    g.beginPath(); g.moveTo(X(0.022), clipY(A1n)); g.lineTo(X(cTop), clipY(A1n)); g.stroke();
    g.fillStyle = "#9c4689"; g.beginPath(); g.arc(X(cE), clipY(A1n), 4, 0, 6.283); g.fill();
    g.strokeStyle = "#9c4689"; g.lineWidth = 1.2; g.setLineDash([2, 2]); g.beginPath(); g.moveTo(X(0.77), Y(727)); g.lineTo(X(cE), clipY(A1n)); g.stroke(); g.setLineDash([]);
    
    g.restore(); return { d, ce };
  }
  // redraw the Fe–C pictures with the plain lines dashed and the shifted ones solid
  const _drawMiniFe = drawMiniFe; drawMiniFe = function (cvId, capId) {
    _drawMiniFe(cvId, capId); const cv = $(cvId); if (!cv || !cv.clientWidth || !S.comp) return;
    const g = cv.getContext("2d"), d = cvDPR(cv); g.setTransform(d, 0, 0, d, 0, 0);
    const w = cv.clientWidth, h = +cv.dataset.h, L = 40, R = 10, T = 8, B = 40, pw = w - L - R, ph = h - T - B, cMax = 1.2, t0 = 500, t1 = 1000;
    const X = (c) => L + (c / cMax) * pw, Y = (t) => T + (1 - (t - t0) / (t1 - t0)) * ph;
    const o = overlayShift(g, X, Y, cMax, t0, t1, S.comp);
    if (o) $(capId).insertAdjacentHTML("beforeend", ` <br><b style="color:#9c4689">Solid plum lines: shifted by your alloying</b> (A₁ ${o.d.d1 >= 0 ? "+" : ""}${Math.round(o.d.d1)} °C, A₃ ${o.d.d3 >= 0 ? "+" : ""}${Math.round(o.d.d3)} °C${isFinite(o.ce) ? `, eutectoid moves to ≈ ${fmt(o.ce, 2)} % C` : ""}); grey lines: plain iron–carbon. Mn and Ni stabilise austenite (lower A₁); Si, Cr, Mo, V stabilise ferrite (raise it).`);
  };
  const _drawFeC = drawFeC; drawFeC = function () {
    _drawFeC(); const cv = $("fecCv"); if (!cv || !cv.clientWidth || !S.comp) return; const g = cv.getContext("2d"), d = cvDPR(cv); g.setTransform(d, 0, 0, d, 0, 0);
    const w = cv.clientWidth, h = +cv.dataset.h, L = 50, R = 12, T = 12, B = 40, pw = w - L - R, ph = h - T - B, cMax = 1.0, t0 = 600, t1 = 1600;
    overlayShift(g, (c) => L + (c / cMax) * pw, (t) => T + (1 - (t - t0) / (t1 - t0)) * ph, cMax, t0, t1, S.comp);
  };

  // ---- composition editor: in step 1 for "My own steel", back on the steel page otherwise ----
  const compoHome = { parent: $("compo").parentNode, next: $("compo").nextSibling };
  const _ds2 = drawStation; drawStation = function (n) { if (n === 4 && $("compo").parentNode !== compoHome.parent) compoHome.parent.insertBefore($("compo"), compoHome.next); _ds2(n); };
  const _os2 = _openStep; // when step 1 opens with "own" chosen, bring the editor back into the card
  openStep = (function (prev) { return function (n, keep) { prev(n, keep); if (n === 1 && S.gradeId === "own") { $("ownSlot").hidden = false; $("ownSlot").appendChild($("compo")); } }; })(openStep);

  // keep the side key, ranges and expectations current
  const _renderAll = renderAll; renderAll = function () { _renderAll(); renderSideKey(); applyRanges(); renderExpect(); };
  rebuildCaseSel(); preselectGoal(); updateLocks();
  $("startBtn").addEventListener("click", () => { updateLocks(); });
  document.querySelectorAll(".viewer [data-zkey]").forEach((e) => e.remove());
  S.inited = true;

  // ===================== v8: tabs, weld properties, "what do you need?", friendlier preview =====================
  $("tabsPanel").querySelector(".tabBar").addEventListener("click", (e) => {
    const b = e.target.closest("[data-tab]"); if (!b) return;
    $("tabsPanel").querySelectorAll("[data-tab]").forEach((x) => x.setAttribute("aria-selected", x === b));
    ["inst", "props", "need", "try"].forEach((k) => { $("tp-" + k).hidden = k !== b.dataset.tab; });
    if (b.dataset.tab === "props") renderProps();
  });
  // hardness of the coarse-grained HAZ for any settings
  function hardAt(over) {
    const q = W.predict(params(over)); if (!q.ok) return null;
    const comp = S.comp || COMP.cmn, Ms = W.chemistry(comp).Ms, G = Math.max(1, Math.min(14, num($("gCG").value) || 5));
    const d = (q.radii.Tm + q.radii.CG) / 2, cyc = W.thermalCycle(q.s, q.model, d, 0, Math.min(4000, Math.max(30, q.t85 * 30)), 1500);
    let k0 = 0; cyc.forEach((p, k) => { if (p.T > cyc[k0].T) k0 = k; });
    const fr = W.coolTransform(comp, G, cyc.slice(k0), Ms), Vr = W.coolingRate(q.s, q.model, 700) * 3600;
    return { q, fr, Vr, HV: W.hazHV(comp, fr, Vr) };
  }
  const HV_LIM = 350;
  function propCard(icon, title, val, lvl, lvlTxt, body, dep) { return `<div class="prop ${lvl}"><div class="ph"><span aria-hidden="true">${icon}</span>${title}<span class="lvl">${lvlTxt}</span></div>${val ? `<div class="pv">${val}</div>` : ""}<div>${body}</div>${dep ? `<div class="dep">↕ ${dep}</div>` : ""}</div>`; }
  function renderProps() {
    const r = S.res; if (!r || $("tp-props").hidden) return;
    const s = r.s, h = hardAt({}), comp = S.comp || COMP.cmn, base = W.maynier(comp, 100).FP, p = PROC(), tMin = num($("tMin").value), tMax = num($("tMax").value);
    const HV = h ? h.HV : NaN, hl = HV > HV_LIM ? "er" : HV > 300 ? "wa" : "ok", pos = Math.max(0, Math.min(100, ((HV - 100) / 550) * 100)), lim = ((HV_LIM - 100) / 550) * 100;
    const lowH = ["gtaw", "paw", "gmaw"].includes(p.id), crack = HV > HV_LIM ? (lowH ? ["wa", "Medium"] : ["er", "High"]) : HV > 300 ? ["wa", "Medium"] : ["ok", "Low"];
    const cgShare = r.zones.cg / r.haz, tough = r.t85 < tMin ? ["er", "At risk", `Cools in ${sig(r.t85, 2)} s: the coarse-grained band turns hard and brittle.`] : r.t85 > tMax ? ["wa", "Reduced", `Cools in ${sig(r.t85, 2)} s: grains grow and toughness drops.`] : ["ok", "Good", `Cooling (${sig(r.t85, 2)} s) is inside your ${tMin}–${tMax} s window.`];
    const soft = r.t85 > tMax && HV < base + 30 ? ["wa", "Soft zone possible"] : ["ok", "At or above base"];
    const Qb = Math.min(100, (s.HnetKJmm / 3) * 100), dep = r.model === "thick" ? r.radii.Tm : s.g;
    $("propGrid").innerHTML = [
      propCard(ic("indent"), "HAZ hardness", `${isFinite(HV) ? Math.round(HV) : "–"} <small>HV, coarse-grained HAZ</small>`, hl, hl === "ok" ? "OK" : hl === "wa" ? "Watch" : "Too hard",
        `<div class="hvBar"><b style="left:${lim}%"></b><i style="left:${pos}%"></i></div><span class="small">Base metal ≈ ${Math.round(base)} HV. Red line ${HV_LIM} HV: above it the HAZ is usually treated as crack-prone [17]. From ${gl("martensite", "martensite")}/${gl("bainite", "bainite")}/${gl("ferrite", "ferrite")} fractions and their hardness (Maynier [16]).</span>`, "slower travel, more current or preheat → softer"),
      propCard(ic("crack"), "Cold-cracking risk", "", crack[0], crack[1], `Needs three things together: a hard HAZ (${isFinite(HV) ? Math.round(HV) + " HV" : "–"}), ${gl("hydrogen", "hydrogen")} (${p.name.split(" ")[0]}: ${H2[p.id]}) and tensile stress (restraint, not modelled). Remove one and it does not happen.`, "preheat, low-hydrogen consumables, slower cooling"),
      propCard(ic("charpy"), "HAZ toughness", `${sig(r.zones.cg, 2)} <small>mm coarse-grained band (${fmt(cgShare * 100, 0)} % of HAZ)</small>`, tough[0], tough[1], tough[2], "keep t₈/₅ in the window; less heat input narrows the coarse band"),
      propCard(ic("strength"), "Strength in the HAZ", "", soft[0], soft[1], soft[0] === "wa" ? "Slow cooling leaves a soft band that can be weaker than the plate, mainly in quenched-and-tempered steels." : `The HAZ is about as hard as or harder than the plate (${Math.round(base)} HV), so it is not the weak link in strength.`, "too much heat input softens"),
      propCard(ic("distort"), "Distortion and residual stress", `${sig(s.HnetKJmm, 2)} <small>kJ/mm heat input</small>`, "nt", "Relative", `<div class="pdBar"><i style="left:${Qb}%"></i></div>More heat per mm melts and shrinks more metal, so the part bends more and locks in more stress. A relative guide, not a calculation.`, "faster travel or less current → less distortion"),
      propCard(ic("bead"), "Penetration and bead", `${sig(r.fzWidth, 2)} <small>mm bead · ${r.model === "thick" ? sig(dep, 2) + " mm deep" : "full thickness"}</small>`, "nt", r.model === "thick" ? `${fmt((dep / s.g) * 100, 0)} % of plate` : "2-D flow", `Width and depth of the ${gl("fz", "fusion zone")}. Rosenthal treats the arc as a point, so the real bead shape near the arc differs (see limits).`, "more current or slower travel → bigger, deeper"),
      propCard(ic("clock"), "Productivity", `${sig(s.v * 6, 3)} <small>cm/min · ${sig(1000 / s.v / 60, 2)} min per metre</small>`, "nt", p.name.split(" ")[0], `Faster travel saves time but cuts heat input, which shortens t₈/₅. The "${needName("fast")}" suggestion finds the fastest safe setting.`, "travel speed"),
      propCard(ic("thermo"), "Cooling rate", `${sig(r.cr550, 3)} <small>°C/s at 550 °C</small>`, "nt", `${Math.round(h ? h.Vr / 3600 : NaN)} °C/s at 700`, `How fast the centreline cools. The rate at 700 °C feeds the hardness estimate; ${gl("t85", "t₈/₅")} sums it up.`, "preheat and heat input slow it"),
    ].join("");
  }

  // ---- what do you need? ----
  const NEEDS = [["nocrack", ic("shield") + " No cracking"], ["tough", ic("charpy") + " Tough HAZ"], ["narrow", ic("ruler") + " Narrow HAZ, low distortion"], ["fast", ic("fast") + " Fast welding"]];
  const needName = (k) => (NEEDS.find((x) => x[0] === k) || ["", ""])[1].replace(/^\S+\s/, "");
  if ($("needChips")) $("needChips").innerHTML = NEEDS.map(([k, t]) => `<button type="button" data-need="${k}" aria-pressed="false">${t}</button>`).join("");
  if ($("needChips")) $("needChips").addEventListener("click", (e) => { const b = e.target.closest("[data-need]"); if (!b) return; S.need = b.dataset.need; $("needChips").querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b)); busy("Searching the settings…", renderNeed); });
  function bisect(f, lo, hi, it) { for (let k = 0; k < (it || 22); k++) { const m = (lo + hi) / 2; if (f(m)) hi = m; else lo = m; } return hi; }
  function renderNeed() {
    const r = S.res, out = $("needOut"); if (!out) return; if (!r || !S.need) { out.innerHTML = ""; return; }
    const R = PROC_RANGE[S.proc] || PROC_RANGE.custom, s = r.s, tMin = num($("tMin").value), tMax = num($("tMax").value), hazMax = num($("hazMax").value);
    const res = (o) => { const h = hardAt(o); return h ? `t₈/₅ ${sig(h.q.t85, 2)} s · HAZ ${sig(h.q.haz, 2)} mm · hardness ≈ ${Math.round(h.HV)} HV` : ""; };
    const btn = (o, t) => `<button class="btn sm" type="button" data-apply='${JSON.stringify(o)}'>${t}</button>`;
    const Tcap0 = Math.min(300, s.A1 - 50);
    const hardNote = (o) => { const h = hardAt(o); if (!h || h.HV <= HV_LIM) return ""; const ok = (T) => { const x = hardAt({ ...o, T0: T }); return x && x.HV <= HV_LIM; };
      if (ok(Tcap0)) { const T = Math.ceil(bisect(ok, s.T0, Tcap0) / 5) * 5; return `<br><span style="color:var(--wa700)">! On this steel the HAZ would still be ≈ ${Math.round(h.HV)} HV (crack-prone). Combine it with about <b>${T} °C preheat</b>.</span>`; }
      return `<br><span style="color:var(--wa700)">! On this steel the HAZ would still be ≈ ${Math.round(h.HV)} HV even with preheat: plan low-hydrogen consumables and ${gl("pwht", "PWHT")}.</span>`; };
    const winNote = (o) => { const q = W.predict(params(o)); return q.ok && (q.t85 < tMin || q.t85 > tMax) ? `<br><span style="color:var(--wa700)">! t₈/₅ becomes ${sig(q.t85, 2)} s, outside your ${tMin}–${tMax} s window from step 1. For this steel hardness usually matters more; adjust the window if your WPS allows.</span>` : ""; };
    const sug = (cls, head, body, o, label) => `<div class="sugg ${cls}"><b>${head}</b><br>${body}${o ? `<div class="row">${btn(o, label || "Apply to the bench")}<span class="res">Predicted: ${res(o)}</span></div>` : ""}</div>`;
    let html = "";
    if (S.need === "nocrack") {
      const cur = hardAt({});
      if (cur && cur.HV <= HV_LIM) html = sug("ok", `Already below ${HV_LIM} HV (≈ ${Math.round(cur.HV)} HV).`, "Keep these settings and use low-hydrogen consumables; a hard HAZ is only one of the three conditions for cracking.");
      else {
        const Tcap = Math.min(300, s.A1 - 50), okT = (T) => { const h = hardAt({ T0: T }); return h && h.HV <= HV_LIM; };
        const vLo = R.v[0], okV = (v) => { const h = hardAt({ v }); return h && h.HV <= HV_LIM; };
        if (okT(Tcap)) { const T = Math.ceil(bisect(okT, s.T0, Tcap) / 5) * 5; html += sug("wa", `Preheat to about ${T} °C.`, `The plate then cools slowly enough that the coarse-grained HAZ stays below ${HV_LIM} HV. Preheat also helps hydrogen escape.${winNote({ T0: T })}`, { T0: T }); }
        if (okV(vLo)) { const v = +bisect((x) => !okV(x), vLo, s.v).toPrecision(2); html += sug("wa", `Or travel slower, about ${v} mm/s.`, `More heat per mm slows the cooling. The HAZ gets wider, so check the HAZ limit.${winNote({ v })}`, { v }); }
        if (!html) html = sug("wa", `This steel stays above ${HV_LIM} HV at any setting the ${PROC().name.split(" ")[0]} range allows.`, `Plan for it instead: low-hydrogen consumables, preheat (≈ ${Tcap} °C here), slow cooling after welding and tempering (${gl("pwht", "PWHT")}). Medium-carbon and Cr–Mo steels are normally welded this way.`);
      }
    } else if (S.need === "tough") {
      const target = tMin + 0.35 * (tMax - tMin), v = solveV("t85", target), vc = isFinite(v) ? +Math.min(R.v[1], Math.max(R.v[0], v)).toPrecision(2) : NaN;
      html = isFinite(vc) ? sug(hardAt({ v: vc })?.HV > HV_LIM ? "wa" : "ok", `Aim for t₈/₅ ≈ ${sig(target, 2)} s: travel at about ${vc} mm/s.`, `A little above your minimum cooling time: the coarse-grained band stays narrow and its grains small, which keeps toughness up (Hall–Petch).${hardNote({ v: vc })}`, { v: vc }) : sug("wa", "No speed in range reaches that cooling time.", "Change the current or add preheat, then ask again.");
    } else if (S.need === "narrow") {
      const v = solveV("t85", tMin), vc = isFinite(v) ? +Math.min(R.v[1], v).toPrecision(2) : NaN;
      html = isFinite(vc) ? sug(hardAt({ v: vc })?.HV > HV_LIM ? "wa" : "ok", `Travel as fast as about ${vc} mm/s.`, `The lowest heat input that still cools in at least ${tMin} s: narrowest HAZ and least distortion.${v > R.v[1] ? ` Capped at the usual ${PROC().name.split(" ")[0]} maximum.` : ""}${hardNote({ v: vc })}`, { v: vc }) : sug("wa", "Can't keep t₈/₅ above the minimum by speed alone.", "Add preheat first.");
    } else if (S.need === "fast") {
      const lim = { Imin: R.I[0], Imax: R.I[1], vmin: R.v[0], vmax: R.v[1], tMin, tMax, hazMax, fzMin: 0 }, win = W.window(params(), lim, 22, 22), b = win.best;
      html = b ? sug(hardAt({ I: Math.round(b.I), v: +b.v.toPrecision(3) })?.HV > HV_LIM ? "wa" : "ok", `Fastest setting within your limits: ${Math.round(b.I)} A at ${sig(b.v, 2)} mm/s (${sig(b.v * 6, 2)} cm/min).`, `Searched ${win.cells.length} current–speed pairs in the usual ${PROC().name.split(" ")[0]} range at ${s.V} V. This one meets your t₈/₅ window and HAZ limit at the highest speed.${hardNote({ I: Math.round(b.I), v: +b.v.toPrecision(3) })}`, { I: Math.round(b.I), v: +b.v.toPrecision(3) }) : sug("wa", "No setting in the usual range meets all your limits.", "Relax the HAZ limit or widen the t₈/₅ window in step 1, or add preheat.");
    }
    out.innerHTML = html;
  }
  document.addEventListener("click", (e) => { const b = e.target.closest("[data-apply]"); if (!b) return; const o = JSON.parse(b.getAttribute("data-apply")); busy("Applying the suggestion…", () => { Object.entries(o).forEach(([k, v]) => setKnob(k, v)); S.pub = null; recompute(); restartWeld(); renderNeed(); }); });

  // ---- friendlier preview in step 1 ----
  renderExpect = function () {
    const r = S.res, p = PROC(), el = $("expectBody"); if (!el) return;
    const li = (a, b) => `<li><span>${a}</span><span>${b}</span></li>`, wait = (t) => `<div class="exC wait">${t}</div>`;
    let c1 = wait("① Pick a technique to see how it heats the plate."), c2 = wait("② Pick a steel to see how it will react."), c3 = wait("③ Set the thickness to see how it cools and a first verdict.");
    if (S.q[1]) {
      if (p.typ) { const q = W.predict(params({ eta: p.eta, ...p.typ })), pd = PD[p.id], pos = ((Math.log10(pd[0]) - 2) / 6) * 100;
        c1 = `<div class="exC"><h4>${ic("torch")} ${p.name}</h4><ul class="plain">${li("Heats with", SRC[p.id])}${li("Power into the plate", `${fmt(p.eta * 100, 0)} % (${gl("k", "k")} = ${p.eta})`)}${li("Heat concentration", `${pd[1]} W/cm² · ${gl("powerdensity", "power density")} [15]<div class="pdBar"><i style="left:${pos}%"></i></div>`)}${li("Typical heat per mm", `${q.ok ? sig(q.s.HnetKJmm, 2) : "–"} kJ/mm (${gl("heatinput", "heat input")})`)}${li("Hydrogen risk", H2[p.id])}</ul>${p.id === "paw" ? `<p class="small" style="margin:6px 0 0">Concentrated enough to drill a ${gl("keyhole", "keyhole")}: deep, narrow fusion.</p>` : `<p class="small" style="margin:6px 0 0">Arc heat is spread out, so some of it soaks sideways before the metal melts: the HAZ is wide compared with the bead.</p>`}</div>`; }
      else c1 = `<div class="exC"><h4>${ic("torch")} ${p.name}</h4>Type your own efficiency on the bench. Nothing else is assumed.</div>`;
    }
    if (S.q[2] && r) {
      const ch = S.chem, T_ = S.ttt;
      if (ch && S.comp) { const hh = hardAt({}), hard = hh && hh.HV > HV_LIM, mp = W.minPreheat(params(), num($("tMin").value));
        c2 = `<div class="exC"><h4>${ic("fe")} ${S.grade || "Your steel"}</h4><ul class="plain">${li("Weldability", `${ch.band} (${gl("ce", "CE")} ${fmt(ch.CE, 2)})`)}${li("Carbon", `${fmt(S.comp.C, 2)} % · ${S.comp.C < 0.76 ? "hypo-eutectoid" : "eutectoid or above"}`)}${li("Fully austenite above", `${Math.round(ch.Ac3)} °C (${gl("ac", "Ac₃")})`)}${li("Hottest HAZ becomes", `<b>${T_ ? fracText(T_.cg.res) : "–"}</b>${hh ? ` · ≈ ${Math.round(hh.HV)} HV` : ""}`)}${li("Tip", hard ? `harder than 350 HV: use ${gl("preheat", "preheat")} and low-hydrogen consumables; the <b>What do you want?</b> tab in step 2 finds the preheat` : "below 350 HV: no special care at these settings")}</ul></div>`; }
      else c2 = `<div class="exC"><h4>${ic("fe")} Plain mild steel</h4>No composition, so textbook iron–carbon values are used (A₁ 727 °C, A₃ 880 °C). Pick a grade for a real prediction.</div>`;
    }
    if (S.q[3] && r) {
      const v = $("verdictBox"), lv = v ? (v.classList.contains("er") ? "bad" : v.classList.contains("wa") ? "risky" : "good") : "–";
      c3 = `<div class="exC"><h4>${ic("plates")} ${r.s.g} mm plate</h4><ul class="plain">${li("Heat spreads", r.model === "thick" ? "down and sideways (thick plate)" : "sideways only (thin plate)")}${li("Cools 800 → 500 °C in", `<b>${sig(r.t85, 2)} s</b> (${gl("t85", "t₈/₅")})`)}${li("HAZ width", `${sig(r.haz, 2)} mm each side`)}${li("First verdict", `<b>${lv} weld</b>; step 2 lets you fix it`)}</ul></div>`;
      $("expectSum").textContent = `· first verdict: ${lv} weld. Open for the reasons`;
    }
    el.innerHTML = c1 + c2 + c3;
  };
  const _renderAll2 = renderAll; renderAll = function () { _renderAll2(); renderProps(); if (S.need && !$("tp-need").hidden) renderNeed(); };
  renderGrades();

  // ===================== v9: synced themed loader, desire checklist + optimiser, microstructure evolution =====================
  // ---- loader: shown before the work starts, hidden only after it ends ----
  const SUBS = ["solving Rosenthal's temperature field", "finding each point's peak temperature", "timing the 800 → 500 °C passage", "growing austenite grains", "checking the TTT curves", "mixing phase hardnesses"];
  let subT = null, subI = 0;
  // v11 loader: the torch makes ONE pass from the left edge to the right edge. Its speed is set by how long
  // this action took last time (running average per action), so the pass ends when the work ends.
  const LD = { est: {}, n: 0, t0: 0, D: 0, key: "", det: false, h: 0 };
  try { Object.assign(LD.est, JSON.parse(localStorage.getItem("wtLoadEst") || "{}")); } catch (e) {}
  function ldSet(p, ms, ease) {
    const tr = ms ? `transform ${ms}ms ${ease || "linear"}` : "none", x = 212 * p;
    [["ldTorch", `translateX(${x}px)`], ["ldBead", `scaleX(${p})`], ["ldHaz", `scaleX(${Math.min(1, p * 0.98)})`], ["busyBarI", `scaleX(${p})`]].forEach(([id, t]) => { const e = $(id); if (e) { e.style.transition = tr; e.style.transform = t; } });
  }
  function loaderOn(label, det) {
    const el = $("busy"); $("busyTxt").textContent = label || "Updating…";
    clearTimeout(LD.h);
    if (busyN++ === 0) {
      el.hidden = false; LD.t0 = performance.now(); LD.det = !!det; LD.key = String(label || "").replace(/[0-9.,%]+/g, "#");
      ldSet(0, 0); void el.offsetWidth; // commit the start position first
      LD.D = Math.max(450, Math.min(15000, LD.est[LD.key] || 650));
      $("ldTime").textContent = det ? "" : `about ${(LD.D / 1000).toFixed(1)} s`;
      if (!det) ldSet(1, LD.D);
      if (!subT) { $("busySub").textContent = SUBS[subI % SUBS.length]; subT = setInterval(() => { subI++; $("busySub").textContent = SUBS[subI % SUBS.length]; }, 700); }
    }
    return LD.t0;
  }
  function ldProgress(p, txt) { ldSet(Math.max(0, Math.min(1, p)), 160); if (txt) $("ldTime").textContent = txt; }
  function loaderOff() {
    if (--busyN > 0) return; busyN = 0;
    const took = performance.now() - LD.t0, old = LD.est[LD.key];
    LD.est[LD.key] = old ? 0.5 * old + 0.5 * took : took; try { localStorage.setItem("wtLoadEst", JSON.stringify(LD.est)); } catch (e) {}
    const left = LD.det ? 0 : LD.D - took;
    // work finished early: let the pass end at its own pace; work ran late: glide the last stretch in 200 ms
    let wait; if (left > 40) wait = left + 60; else { ldSet(1, 200, "ease-out"); wait = 240; }
    LD.h = setTimeout(() => { if (busyN === 0) { $("busy").hidden = true; clearInterval(subT); subT = null; } }, wait);
  }
  const twoFrames = (f) => requestAnimationFrame(() => requestAnimationFrame(f));
  busy = function (label, fn) { const t0 = loaderOn(label); twoFrames(() => { try { if (fn) fn(); } finally { loaderOff(t0); } }); };
  // clicks that trigger heavy work: paint the loader first, then replay the click
  const HEAVY = "#procChips button, #gradeCards button, #next3, #next4, #startBtn, [data-apply], #goalPre [data-goal], .stepper button, .stepHead, [data-go], .viewSeg button, #optApply, [data-comp], #runAll, #runSave, [data-load], #microPt button, #tabsPanel [data-tab], [data-calc]";
  const LBL = (t) => t.closest("#procChips") ? "Loading the technique…" : t.closest("#gradeCards") ? "Placing the steel on the phase diagram…" : t.closest(".stepper, .stepHead") ? "Opening the step…" : t.closest("[data-apply]") ? "Applying the setting…" : t.closest("#microPt, [data-tab=micro]") ? "Drawing the microstructure…" : t.closest("[data-go]") ? "Opening the page…" : "Updating…";
  document.addEventListener("click", (e) => {
    if (S.replay) return; const t = e.target.closest(HEAVY); if (!t || t.disabled || t.closest(".locked")) return;
    e.stopImmediatePropagation(); e.preventDefault(); const t0 = loaderOn(LBL(t));
    twoFrames(() => { S.replay = true; try { t.click(); } finally { S.replay = false; loaderOff(t0); } });
  }, true);
  document.addEventListener("change", (e) => {
    if (S.replay || e.target.id !== "caseSel") return; e.stopImmediatePropagation(); const t = e.target, t0 = loaderOn("Loading the example…");
    twoFrames(() => { S.replay = true; try { t.dispatchEvent(new Event("change", { bubbles: true })); } finally { S.replay = false; loaderOff(t0); } });
  }, true);
  // the nested wrappers no longer need their own delay
  openStep = (function () { const base = _openStep; return function (n, keep) { base(n, keep); if (n === 1 && S.gradeId === "own") { $("ownSlot").hidden = false; $("ownSlot").appendChild($("compo")); } }; })();
  setTry = _setTry;

  // ---- tabs: generic switcher (Microstructure replaces Try a change) ----
  $("tabsPanel").querySelector(".tabBar").addEventListener("click", (e) => {
    const b = e.target.closest("[data-tab]"); if (!b) return; const k = b.dataset.tab;
    document.querySelectorAll("#tabsPanel .tabPane").forEach((p) => { p.hidden = p.id !== "tp-" + k; });
    if (k === "micro") renderMicro(true); if (k === "need") renderDesires();
  });

  // ---- what do you want? multi-select requirements and an optimiser ----
  const DES = [
    { k: "nocrack", t: "No hydrogen cracking", d: "Coarse-grained HAZ at or below 350 HV, by slower cooling or preheat." },
    { k: "tough", t: "Tough HAZ", d: "t₈/₅ inside your window and a narrow coarse-grained band." },
    { k: "narrow", t: "Narrow HAZ", d: "HAZ no wider than your limit from step 1." },
    { k: "lowdist", t: "Low distortion", d: "As little heat per mm as the other requirements allow." },
    { k: "fast", t: "High productivity", d: "As fast a travel speed as the other requirements allow." },
    { k: "deep", t: "Deep fusion", d: "Fusion zone at least half the plate deep (or through it on thin plate)." },
  ];
  // pairs that pull the heat input in opposite directions
  const CLASH = { deep: { lowdist: "Deep fusion needs more heat per mm; low distortion needs less.", narrow: "Deep fusion needs more heat per mm; a narrow HAZ needs less." } };
  const clashOf = (a, b) => (CLASH[a] && CLASH[a][b]) || (CLASH[b] && CLASH[b][a]) || "";
  S.des = new Set();
  function renderDesires() {
    const off = DES.filter((d) => !S.des.has(d.k) && [...S.des].some((x) => clashOf(x, d.k)));
    $("desires").innerHTML = DES.map((d) => { const on = S.des.has(d.k), dis = off.includes(d), why = dis ? [...S.des].map((x) => clashOf(x, d.k)).find(Boolean) : ""; return `<label class="${on ? "on" : ""} ${dis ? "off" : ""}"><input type="checkbox" data-des="${d.k}" ${on ? "checked" : ""} ${dis ? "disabled" : ""}><span><b>${d.t}</b>${d.d}${dis ? `<span class="why">Switched off: ${why}</span>` : ""}</span></label>`; }).join("");
    $("offList").innerHTML = off.length ? off.map((d) => { const by = [...S.des].find((x) => clashOf(x, d.k)); return `<p style="margin:4px 0"><b>${d.t}</b> is off because <b>${DES.find((x) => x.k === by).t}</b> is ticked. ${clashOf(by, d.k)} <span class="lnk" role="button" tabindex="0" data-swap="${by}|${d.k}">Swap them</span></p>`; }).join("") : "Nothing is switched off.";
    $("offBox").hidden = !off.length; $("desireGo").disabled = !S.des.size; $("desireNote").textContent = S.des.size ? `${S.des.size} requirement${S.des.size > 1 ? "s" : ""} ticked.` : "Tick at least one requirement.";
  }
  $("desires").addEventListener("change", (e) => {
    const c = e.target.closest("[data-des]"); if (!c) return; const k = c.dataset.des;
    if (c.checked) { const hit = [...S.des].filter((x) => clashOf(x, k)); S.des.add(k); if (hit.length) toast(`Turned off ${hit.map((x) => DES.find((d) => d.k === x).t).join(", ")}: ${clashOf(hit[0], k)}`); hit.forEach((x) => S.des.delete(x)); }
    else S.des.delete(k);
    renderDesires(); $("desireOut").innerHTML = "";
  });
  document.addEventListener("click", (e) => { const s_ = e.target.closest("[data-swap]"); if (!s_) return; const [a, b] = s_.dataset.swap.split("|"); S.des.delete(a); S.des.add(b); renderDesires(); $("desireOut").innerHTML = ""; });
  function toast(msg) { let t = $("toast"); if (!t) { document.body.insertAdjacentHTML("beforeend", `<div id="toast" class="toast" role="status"></div>`); t = $("toast"); } t.textContent = msg; t.classList.add("show"); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 4200); }
  // fast hardness for the optimiser (shorter cycle)
  function hvQuick(q) {
    const comp = S.comp || COMP.cmn, Ms = W.chemistry(comp).Ms, G = Math.max(1, Math.min(14, num($("gCG").value) || 5)), d = (q.radii.Tm + q.radii.CG) / 2;
    const cyc = W.thermalCycle(q.s, q.model, d, 0, Math.min(3000, Math.max(30, q.t85 * 25)), 600); let k0 = 0; cyc.forEach((p, k) => { if (p.T > cyc[k0].T) k0 = k; });
    return W.hazHV(comp, W.coolTransform(comp, G, cyc.slice(k0), Ms), W.coolingRate(q.s, q.model, 700) * 3600);
  }
  function checks(q, hv) {
    const tMin = num($("tMin").value), tMax = num($("tMax").value), hazMax = num($("hazMax").value), s = q.s, depth = q.model === "thick" ? q.radii.Tm : s.g;
    return { nocrack: hv <= HV_LIM, tough: q.t85 >= tMin && q.t85 <= tMax, narrow: q.haz <= hazMax, lowdist: true, fast: true, deep: depth >= 0.5 * s.g && !(q.model === "thick" && q.radii.Tm >= s.g), base: q.t85 >= tMin };
  }
  $("desireGo").addEventListener("click", () => optimise());
  function optimise() {
    const R = PROC_RANGE[S.proc] || PROC_RANGE.custom, s0 = S.res.s, Tcap = Math.min(250, s0.A1 - 50), want = [...S.des];
    const Is = [], vs = [], Ts = []; for (let k = 0; k < 14; k++) { Is.push(R.I[0] + ((R.I[1] - R.I[0]) * k) / 13); vs.push(R.v[0] * Math.pow(R.v[1] / R.v[0], k / 13)); }
    const preOK = want.includes("nocrack") || want.includes("tough"); for (let T = s0.T0; T <= (preOK ? Tcap : s0.T0) + 1e-9; T += 50) Ts.push(T);
    const grid = []; Is.forEach((I) => vs.forEach((v) => Ts.forEach((T0) => grid.push({ I, v, T0 }))));
    const res = [], t0 = loaderOn(`Searching ${grid.length} settings…`, true); let i = 0;
    const step = () => {
      const end = Math.min(grid.length, i + 60);
      for (; i < end; i++) { const g = grid[i], q = W.predict(params(g)); if (!q.ok) continue; const c0 = checks(q, 0); const needHV = want.includes("nocrack"); let hv = NaN;
        if (needHV && c0.base) hv = hvQuick(q); res.push({ g, q, hv, c: checks(q, needHV ? hv : 0) }); }
      ldProgress(i / grid.length, `${i} of ${grid.length} settings`); $("busyTxt").textContent = `Searching ${grid.length} settings… ${Math.round((100 * i) / grid.length)} %`;
      if (i < grid.length) setTimeout(step, 0); else { loaderOff(t0); showOpt(res, want); }
    };
    setTimeout(step, 30);
  }
  function score(r, want) {
    let sc = 0; const q = r.q, tMin = num($("tMin").value), tMax = num($("tMax").value);
    if (want.includes("lowdist")) sc -= q.s.HnetKJmm; if (want.includes("fast")) sc += q.s.v / 4; if (want.includes("narrow")) sc -= q.haz / 3;
    if (want.includes("tough")) sc -= Math.abs(q.t85 - (tMin + 0.35 * (tMax - tMin))) / (tMax - tMin) + q.zones.cg / 2;
    if (want.includes("deep")) sc += (q.model === "thick" ? q.radii.Tm : q.s.g) / q.s.g; if (want.includes("nocrack")) sc -= (r.g.T0 - S.res.s.T0) / 400;
    return sc;
  }
  function showOpt(res, want) {
    const hard = want.filter((k) => k !== "lowdist" && k !== "fast"), ok = (r, ks) => r.c.base && ks.every((k) => r.c[k]);
    const feas = res.filter((r) => ok(r, hard)).sort((a, b) => score(b, want) - score(a, want)), name = (k) => DES.find((d) => d.k === k).t;
    if (!feas.length) {
      // which requirement blocks the rest? drop each in turn
      const drop = hard.map((k) => [k, res.filter((r) => ok(r, hard.filter((x) => x !== k))).length]).filter(([, n]) => n > 0);
      const pair = hard.length >= 2 ? (() => { for (let a = 0; a < hard.length; a++) for (let b = a + 1; b < hard.length; b++) if (!res.some((r) => ok(r, [hard[a], hard[b]]))) return [hard[a], hard[b]]; return null; })() : null;
      $("desireOut").innerHTML = `<div class="optRes wa"><b>No setting meets every ticked requirement with ${PROC().name} on this ${S.res.s.g} mm ${S.grade || "steel"}.</b><br>${pair ? `<b>${name(pair[0])}</b> and <b>${name(pair[1])}</b> cannot both be met here. ` : ""}${drop.length ? `Dropping <b>${drop.map(([k]) => name(k)).join("</b> or <b>")}</b> would leave workable settings.` : "Even one requirement on its own is out of reach in the usual range: change the steel, the thickness or the technique."}</div>`;
      toast(pair ? `${name(pair[0])} and ${name(pair[1])} cannot both be achieved here.` : "No setting meets every requirement.");
      return;
    }
    const b = feas[0], q = b.q, hv = isFinite(b.hv) ? b.hv : hvQuick(q), tMin = num($("tMin").value), tMax = num($("tMax").value), hazMax = num($("hazMax").value);
    const row = (t, val, okk) => `<tr><td>${t}</td><td>${val}</td><td class="${okk ? "ok" : "no"}">${okk ? "✓" : "✗"}</td></tr>`;
    const o = { I: Math.round(b.g.I), v: +b.g.v.toPrecision(3), T0: Math.round(b.g.T0) };
    $("desireOut").innerHTML = `<div class="optRes"><b>Best compromise: ${o.I} A · ${o.v} mm/s (${sig(o.v * 6, 3)} cm/min) · preheat ${o.T0} °C</b> <span class="small muted">at ${S.res.s.V} V, ${feas.length} of ${res.length} settings searched meet every requirement</span>
      <table><thead><tr><th>Requirement</th><th>Predicted</th><th></th></tr></thead><tbody>
      ${want.includes("nocrack") ? row("No hydrogen cracking", `≈ ${Math.round(hv)} HV (guide ≤ ${HV_LIM})`, hv <= HV_LIM) : ""}
      ${want.includes("tough") ? row("Tough HAZ", `t₈/₅ ${sig(q.t85, 2)} s (window ${tMin}–${tMax}), coarse band ${sig(q.zones.cg, 2)} mm`, b.c.tough) : ""}
      ${want.includes("narrow") ? row("Narrow HAZ", `${sig(q.haz, 2)} mm (limit ${hazMax})`, b.c.narrow) : ""}
      ${want.includes("lowdist") ? row("Low distortion", `${sig(q.s.HnetKJmm, 2)} kJ/mm, the lowest that meets the rest`, true) : ""}
      ${want.includes("fast") ? row("High productivity", `${sig(o.v * 6, 3)} cm/min, ${sig(1000 / o.v / 60, 2)} min per metre`, true) : ""}
      ${want.includes("deep") ? row("Deep fusion", q.model === "thick" ? `${sig(q.radii.Tm, 2)} mm of ${q.s.g} mm` : "through the thickness (thin-plate flow)", b.c.deep) : ""}
      </tbody></table><div class="row" style="display:flex;gap:10px;margin-top:8px;align-items:center;flex-wrap:wrap"><button class="btn sm" type="button" data-apply='${JSON.stringify(o)}'>Apply to the bench</button><span class="small muted">Searched current ${PROC_RANGE[S.proc] ? PROC_RANGE[S.proc].I.join("–") : ""} A, speed ${PROC_RANGE[S.proc] ? PROC_RANGE[S.proc].v.join("–") : ""} mm/s${S.des.has("nocrack") || S.des.has("tough") ? ", preheat up to " + Math.min(250, S.res.s.A1 - 50) + " °C" : ""}. Voltage is kept.</span></div></div>`;
  }

  // ---- microstructure evolution: schematic micrographs ----
  const PHC2 = { F: [239, 233, 220], P: [120, 112, 118], B: [140, 134, 150], M: [70, 64, 78], A: [246, 190, 170], L: [255, 214, 150], D: [201, 180, 160] };
  function rng(seed) { let x = seed >>> 0 || 1; return () => ((x = (x * 1664525 + 1013904223) >>> 0) / 4294967296); }
  function drawMicro(cv, sp) {
    const w = 160, h = 120; cv.width = w; cv.height = h; const g = cv.getContext("2d"), img = g.createImageData(w, h), R = rng(sp.seed || 7);
    if (sp.liquid) { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = (y * w + x) * 4, n = 0.85 + 0.15 * Math.sin(x * 0.15 + y * 0.1 + R()); img.data[o] = 255; img.data[o + 1] = 200 * n + 30; img.data[o + 2] = 120 * n; img.data[o + 3] = 255; } g.putImageData(img, 0, 0); return; }
    const fov = 300, px = Math.max(5, (sp.d / fov) * w), n = Math.min(900, Math.max(4, Math.round((w * h) / (px * px * 0.85))));
    const sx = sp.columnar ? 0.35 : 1, seeds = []; for (let k = 0; k < n; k++) { const r = R(); let ph = "F", acc = 0; for (const [p_, f] of Object.entries(sp.mix)) { acc += f; if (r <= acc) { ph = p_; break; } ph = p_; } seeds.push({ x: R() * w, y: R() * h, ph, a: R() * Math.PI, a2: R() * Math.PI, f: 0.6 + R() * 0.6 }); }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let d1 = 1e9, d2 = 1e9, i1 = 0, i2 = 0; for (let k = 0; k < n; k++) { const dx = (x - seeds[k].x) * sx, dy = y - seeds[k].y, dd = dx * dx + dy * dy; if (dd < d1) { d2 = d1; i2 = i1; d1 = dd; i1 = k; } else if (dd < d2) { d2 = dd; i2 = k; } }
      const s_ = seeds[i1], sep = Math.hypot((seeds[i1].x - seeds[i2].x) * sx, seeds[i1].y - seeds[i2].y) || 1, edge = (d2 - d1) / (2 * sep) < 0.75; let c = PHC2[s_.ph] || PHC2.F, f = 1;
      const u = x * Math.cos(s_.a) + y * Math.sin(s_.a), v = x * Math.cos(s_.a2) + y * Math.sin(s_.a2);
      if (s_.ph === "P") f = Math.sin(u * 1.6 * s_.f) > 0.15 ? 0.55 : 1.35;
      else if (s_.ph === "B") f = Math.sin(u * 0.9) > 0.55 && Math.sin(v * 0.25) > -0.6 ? 0.6 : 1.25;
      else if (s_.ph === "M") f = (Math.sin(u * 0.8) > 0.7 && Math.sin(v * 0.3 + s_.f) > 0) || (Math.sin(v * 0.8) > 0.75 && Math.sin(u * 0.3) > 0.2) ? 0.55 : 1.15;
      else if (s_.ph === "A" && sp.hot) f = 1 + 0.05 * Math.sin(u * 0.2);
      else if (s_.ph === "D") f = Math.sin(v * 0.5) > 0.6 ? 0.8 : 1.05;
      if (edge) f = 0.35;
      const o = (y * w + x) * 4; img.data[o] = Math.min(255, c[0] * f); img.data[o + 1] = Math.min(255, c[1] * f); img.data[o + 2] = Math.min(255, c[2] * f); img.data[o + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    if (sp.hot) { g.fillStyle = `rgba(255,120,60,${Math.min(0.35, sp.hot)})`; g.fillRect(0, 0, w, h); }
    const bw = (50 / fov) * w; g.fillStyle = "rgba(255,255,255,.9)"; g.fillRect(w - bw - 40, h - 15, bw + 36, 12); g.fillStyle = "#1a1d22"; g.fillRect(w - bw - 36, h - 10, bw, 3); g.font = "bold 8px system-ui"; g.textAlign = "left"; g.fillText("50 µm", w - 33, h - 6);
  }
  const dG = (G) => 11.2 * Math.pow(2, (10 - G) / 2);
  function pointInfo(pt) {
    const r = S.res, s = r.s, T_ = S.ttt; if (!r || !T_) return null;
    const comp = S.comp || COMP.cmn, C = comp.C, Pb = Math.max(0, Math.min(1, (C - 0.022) / (0.77 - 0.022))), base = { F: 1 - Pb, P: Pb };
    let zone = pt, Tp;
    if (pt === "tc") { Tp = W.peakT(s, r.model, S.probeY / 1000).Tp; zone = W.zoneOf(Tp, s); }
    else Tp = pt === "cg" ? T_.cg.Tpk : pt === "fg" ? T_.fg.Tpk : pt === "fz" ? s.Tm + 80 : (s.A1 + s.A3) / 2;
    const fr = (q) => ({ F: q.F, P: q.P, B: q.B, M: q.M + (q.RA || 0) * 0 , A: q.RA || 0 });
    let final, dPeak, note = "";
    if (zone === "sc") { final = base; dPeak = 22; }
    else if (zone === "ic") { const fa = Math.max(0.05, Math.min(0.95, (Tp - s.A1) / (s.A3 - s.A1))), cI = Math.min(0.9, C / fa), q = W.coolTransform({ ...comp, C: cI }, T_.Gf, T_.fg.post, W.chemistry({ ...comp, C: cI }).Ms), p = fr(q);
      final = { F: base.F * (1 - fa) + p.F * fa, P: base.P * (1 - fa) + p.P * fa, B: p.B * fa, M: p.M * fa, A: p.A * fa }; dPeak = 22; note = `${fmt(fa * 100, 0)} % turns to austenite (lever rule), enriched to ≈ ${fmt(cI, 2)} % C`; }
    else if (zone === "fg") { final = fr(T_.fg.res); dPeak = dG(T_.Gf); }
    else { final = fr(T_.cg.res); dPeak = dG(T_.Gc); }
    return { zone, Tp, base, final, dPeak, note };
  }
  const mixText = (m) => Object.entries(m).filter(([, v]) => v >= 0.03).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${fmt(v * 100, 0)} % ${({ F: "ferrite", P: "pearlite", B: "bainite", M: "martensite", A: "austenite", D: "dendrites" })[k]}`).join(", ");
  function renderMicro(force) {
    if ($("tp-micro").hidden && !force) return; const r = S.res; if (!r || !S.ttt) return;
    const pt = S.microPt || "tc", I = pointInfo(pt), s = r.s; if (!I) return;
    const key = [pt, I.zone, Math.round(I.Tp), s.A1, s.A3, sig(r.t85, 3), S.ttt.Gc, S.ttt.Gf, JSON.stringify(S.comp)].join("|"); if (key === S.microKey && !force) return; S.microKey = key;
    const hv = (m) => { const h = W.maynier(S.comp || COMP.cmn, W.coolingRate(s, r.model, 700) * 3600); return (m.M || 0) * h.M + (m.B || 0) * h.B + ((m.F || 0) + (m.P || 0) + (m.A || 0)) * h.FP; };
    const st = [{ t: "① Base metal", tt: `${s.T0} °C`, d: `${mixText(I.base)}, grains ≈ 22 µm (ASTM 8 assumed)`, sp: { mix: I.base, d: 22, seed: 3 } }];
    if (I.zone === "sc") st.push({ t: "② Peak below Ac₁", tt: `${Math.round(I.Tp)} °C`, d: "No austenite forms; carbides may coarsen slightly (tempering).", sp: { mix: I.base, d: 22, seed: 3, hot: 0.15 } });
    else if (I.zone === "fz") { st.push({ t: "② Melts", tt: `> ${s.Tm} °C`, d: "Pool of liquid steel under the arc.", sp: { liquid: true, seed: 5 } }); st.push({ t: "③ Solidifies", tt: `≈ ${s.Tm} °C`, d: "Columnar grains grow epitaxially from the fusion line towards the centre; δ-ferrite, then austenite.", sp: { mix: { A: 1 }, d: 70, columnar: true, hot: 0.3, seed: 6 } }); }
    else {
      st.push({ t: "② Past Ac₁", tt: `${Math.round(s.A1)} °C`, d: "Pearlite colonies turn into austenite first; ferrite is still there.", sp: { mix: { F: I.base.F, A: I.base.P }, d: 22, hot: 0.18, seed: 3 } });
      if (I.zone === "ic") st.push({ t: "③ Peak (intercritical)", tt: `${Math.round(I.Tp)} °C`, d: I.note, sp: { mix: { F: 1 - Math.min(0.95, (I.Tp - s.A1) / (s.A3 - s.A1)), A: Math.min(0.95, (I.Tp - s.A1) / (s.A3 - s.A1)) }, d: 22, hot: 0.25, seed: 3 } });
      else { st.push({ t: "③ Past Ac₃", tt: `${Math.round(s.A3)} °C`, d: "All austenite, new fine grains form.", sp: { mix: { A: 1 }, d: 14, hot: 0.25, seed: 9 } });
        st.push({ t: I.zone === "cg" || I.zone === "fz" ? "④ Peak: grains grow" : "④ Peak", tt: `${Math.round(I.Tp)} °C`, d: I.zone === "cg" ? `Austenite grains grow to ≈ ${Math.round(I.dPeak)} µm (ASTM ${S.ttt.Gc}): higher hardenability.` : `Too brief to grow: grains stay ≈ ${Math.round(I.dPeak)} µm (ASTM ${S.ttt.Gf}).`, sp: { mix: { A: 1 }, d: I.dPeak, hot: 0.32, seed: 11 } }); }
    }
    if (I.zone !== "sc") {
      const fin = I.final, dd = I.zone === "ic" ? 22 : I.zone === "fz" ? 70 : I.dPeak;
      st.push({ t: "⑤ Cooling 800 → 500 °C", tt: `in ${sig(r.t85, 2)} s`, d: `Austenite transforms: ${fin.F + fin.P > 0.5 ? "ferrite nucleates at grain boundaries, then pearlite" : fin.M > 0.5 ? "too fast for diffusion, so it shears into martensite below Mₛ" : "bainite sheaves grow into the grains"}.`, sp: { mix: { A: 0.5, ...Object.fromEntries(Object.entries(fin).map(([k, v]) => [k, v * 0.5])) }, d: dd, columnar: I.zone === "fz", hot: 0.12, seed: 13 } });
      st.push({ t: "⑥ Room temperature", tt: `≈ ${Math.round(hv(fin))} HV`, d: mixText(fin).replace("austenite", "retained austenite"), sp: { mix: fin, d: dd, columnar: I.zone === "fz", seed: 13 } });
    }
    $("microStrip").innerHTML = st.map((x, i) => microTile(x, i, st.length)).join("");
    S.microSt = st; S.microI = I; microSummary(st, I, pt, hv);
    $("microStrip").querySelectorAll(".mTile canvas").forEach((cv, i) => drawMicro(cv, st[i].sp));
    S.microStages = st.length;
    $("microKey").innerHTML = [["F", "ferrite"], ["P", "pearlite (lamellae)"], ["B", "bainite (sheaves)"], ["M", "martensite (laths)"], ["A", "austenite (orange: hot; at room temperature = retained)"]].map(([k, t]) => `<span><i style="background:rgb(${PHC2[k].join(",")})"></i>${t}</span>`).join("") + `<span>Schematic, to the 50 µm scale bar; ${I.zone === "sc" ? "base metal" : ZNAME[I.zone]}${pt === "tc" ? ` at the thermocouple (${sig(S.probeY, 2)} mm)` : ""}.</span>`;
  }
  $("microPt").addEventListener("click", (e) => { const b = e.target.closest("[data-pt]"); if (!b) return; S.microPt = b.dataset.pt; $("microPt").querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b)); renderMicro(true); });
  // highlight the stage the thermocouple is in now
  setInterval(() => {
    if ($("tp-micro").hidden || (S.microPt || "tc") !== "tc" || !S.res || !A.rec.length) return;
    const s = S.res.s, Tn = A.rec[A.rec.length - 1].T, Tp = Math.max(...A.rec.map((p) => p.T)), cool = Tn < Tp - 2, n = S.microStages || 1;
    let i = 0; if (Tp >= s.A1) { if (!cool) i = Tn >= s.A3 ? Math.min(n - 3, 3) : Tn >= s.A1 ? 1 : 0; else i = Tn > 800 ? Math.max(1, n - 3) : Tn > 500 ? n - 2 : n - 1; } else i = 0;
    $("microStrip").querySelectorAll(".mTile").forEach((t) => t.classList.toggle("now", +t.dataset.i === i));
  }, 300);
  const _renderAll3 = renderAll; renderAll = function () { _renderAll3(); renderMicro(false); };
  renderDesires();

  // ===================== v10: fewer pages, chemistry in step 1, readable diagrams, process window =====================
  // ---- pages: steel moves to step 1, the macrograph check is retired from the rail ----
  NODES.splice(0, NODES.length,
    { n: 1, x: 60, l: "Heat", s: "heat input, pool" }, { n: 2, x: 200, l: "Zones", s: "peak T, HAZ" }, { n: 3, x: 370, l: "Cooling", s: "t₈/₅, preheat" },
    { n: 9, x: 530, l: "Diagrams", s: "TTT, phases" }, { n: 8, x: 660, l: "Studies", s: "one parameter" }, { n: 5, x: 790, l: "Check", s: "measure a weld" }, { n: 6, x: 915, l: "Window", s: "good I and v" }, { n: 7, x: 1040, l: "Summary", s: "verdict, data" });
  pg = function (n) { const i = idxOf(n); return i < 0 ? (n === 4 ? "1 (steel)" : "–") : i + 1; };
  AIMS.splice(0, AIMS.length, ["① Temperature map", 1], ["② FZ and HAZ widths", 1], ["③ Thermal cycles", 3], ["④ HAZ sub-zones", 2], ["⑤ Image check", 5], ["⑥ t₈/₅ and preheat", 3], ["⑦ Process window", 6]);
  EXTRA.splice(0, EXTRA.length, ["Steel chemistry", 4], ["Transformation diagrams", 9], ["Parameter studies", 8], ["Summary", 7]);
  const _go = go; go = function (n) {
    if (n === 4) { openStep(1); setTimeout(() => { $("chemBox").open = true; $("chemBox").scrollIntoView({ behavior: "smooth", block: "center" }); }, 500); return; }
    _go(n);
  };
  // chemistry controls live in step 1, question 2
  [$("compo"), $("chemTiles"), $("ceScale").closest(".panelBox"), $("useChem").closest("label"), $("chemMsg"), $("compoNote")].forEach((nd) => nd && $("chemBody").appendChild(nd));
  $("compoNote").textContent = "Mid-range or example compositions; replace them with your mill certificate.";
  $("gradeCards").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; $("ownSlot").hidden = true; if ($("compo").parentNode !== $("chemBody")) $("chemBody").insertBefore($("compo"), $("chemBody").firstChild); if (b.dataset.g === "own") { $("chemBox").open = true; setTimeout(() => $("c_C").focus(), 60); } }, true);

  // ---- iron–carbon diagram: plain lines dashed, alloy-shifted lines solid, labels with halos and a legend ----
  function haloText(g, t, x, y, col, align, font) { g.font = font || "600 11px system-ui, sans-serif"; g.textAlign = align || "left"; g.textBaseline = "middle"; g.lineWidth = 4; g.strokeStyle = "rgba(255,255,255,.95)"; g.strokeText(t, x, y); g.fillStyle = col; g.fillText(t, x, y); }
  drawMiniFe = function (cvId, capId) {
    const cv = $(cvId); if (!cv || !cv.clientWidth) return;
    const { g, w, h } = setupCanvas(cv), L = 42, R = 10, T = 10, B = 38, pw = w - L - R, ph = h - T - B, cMax = 1.2, t0 = 500, t1 = 1000;
    const X = (c) => L + (c / cMax) * pw, Y = (t) => T + (1 - (t - t0) / (t1 - t0)) * ph;
    const poly = (pts, col) => { g.fillStyle = col; g.beginPath(); pts.forEach(([c, t], i) => (i ? g.lineTo(X(c), Y(t)) : g.moveTo(X(c), Y(t)))); g.closePath(); g.fill(); };
    const A3c = []; for (let c = 0; c <= 0.77 + 1e-9; c += 0.02) A3c.push([c, W.FEC.A3(c)]); const Acm = []; for (let c = 0.77; c <= cMax + 1e-9; c += 0.02) Acm.push([c, W.FEC.Acm(c)]);
    poly([[0, t0], [cMax, t0], [cMax, t1], [0, t1]], "#f7ecf4"); poly([[0, 727], [0.77, 727], ...A3c.slice().reverse()], "#e8f0f8"); poly([[0.77, 727], ...Acm, [cMax, 727]], "#fdf1e2"); poly([[0, t0], [cMax, t0], [cMax, 727], [0, 727]], "#f2f4f6");
    frame(g, L, T, pw, ph, [0, 0.2, 0.4, 0.6, 0.8, 1.0, 1.2], [500, 600, 700, 800, 900, 1000], X, Y, "carbon (wt %)", "°C", (v) => fmt(v, 1), (v) => v);
    const line = (pts, col, wd, dash) => { g.strokeStyle = col; g.lineWidth = wd; g.setLineDash(dash || []); g.beginPath(); pts.forEach(([c, t], i) => (i ? g.lineTo(X(c), Y(t)) : g.moveTo(X(c), Y(t)))); g.stroke(); g.setLineDash([]); };
    const plainCol = "#8a929e"; line(A3c, plainCol, 1.6, [5, 4]); line(Acm, plainCol, 1.6, [5, 4]); line([[0.022, 727], [cMax, 727]], plainCol, 1.6, [5, 4]);
    haloText(g, "γ (austenite)", X(0.62), Y(930), "#6b3060", "center"); haloText(g, "α + γ", X(0.1), Y(775), "#475569", "center"); haloText(g, "ferrite + pearlite", X(0.2), Y(560), "#475569", "center"); haloText(g, "pearlite + Fe₃C", X(1.0), Y(560), "#475569", "center"); haloText(g, "γ + Fe₃C", X(1.04), Y(810), "#475569", "center");
    g.fillStyle = plainCol; g.beginPath(); g.arc(X(0.77), Y(727), 3.5, 0, 6.283); g.fill();
    const c = S.comp, cap = $(capId), leg = [`<span><i></i>plain iron–carbon</span>`];
    if (!c || !isFinite(c.C)) { cap.innerHTML = `<div class="feLegend">${leg.join("")}</div>Pick a steel: its carbon content and transformation lines appear here.`; return; }
    const d = alloyDelta(c), shift = Math.abs(d.d1) >= 1 || Math.abs(d.d3) >= 1, ce = shift ? eutShift(d) : 0.77, cE = isFinite(ce) ? ce : 0.77, A1n = 727 + d.d1, A3n = (x) => W.FEC.A3(x) + d.d3;
    if (shift) { const pts = []; for (let x = 0; x <= cE + 1e-9; x += 0.01) pts.push([x, A3n(x)]); line(pts, "#9c4689", 2.6); line([[0.022, A1n], [cMax, A1n]], "#9c4689", 2.6); g.fillStyle = "#9c4689"; g.beginPath(); g.arc(X(cE), Y(A1n), 4, 0, 6.283); g.fill(); leg.push(`<span><i class="sh"></i>shifted by this steel's alloying</span>`); }
    const C = Math.min(c.C, cMax), x = X(C); line([[C, t0], [C, t1]], "#1a1d22", 1.6); leg.push(`<span><i class="st"></i>${S.grade || "this steel"} · ${fmt(c.C, 2)} % C</span>`);
    const a1 = shift ? A1n : 727, a3 = c.C < cE ? (shift ? A3n(C) : W.FEC.A3(C)) : NaN, right = C < 0.62, xo = right ? x + 8 : x - 8, al = right ? "left" : "right";
    let y1 = Y(a1), y3 = isFinite(a3) ? Y(a3) : NaN; if (isFinite(y3) && Math.abs(y1 - y3) < 16) { y3 = y1 - 16; }
    [[a1, Y(a1) + 11, "A₁"], [a3, isFinite(a3) ? Math.min(Y(a3), Y(a1) - 6) - 11 : NaN, "A₃"]].forEach(([t, yy, lab]) => { if (!isFinite(t)) return; g.fillStyle = "#9c4689"; g.beginPath(); g.arc(x, Y(t), 4.5, 0, 6.283); g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 1.5; g.stroke(); haloText(g, `${lab} ${Math.round(t)} °C`, xo, yy, "#55284b", al, "700 11px system-ui, sans-serif"); });
    leg.push(`<span><i class="dot"></i>where this steel crosses them</span>`);
    const kind = c.C < 0.022 ? "nearly pure ferrite" : c.C < cE - 0.01 ? "hypo-eutectoid" : c.C <= cE + 0.01 ? "eutectoid" : "hyper-eutectoid";
    const pear = c.C < 0.022 ? 0 : c.C <= cE ? (c.C - 0.022) / (cE - 0.022) : (6.67 - c.C) / (6.67 - cE);
    cap.innerHTML = `<div class="feLegend">${leg.join("")}</div><b>${fmt(c.C, 2)} % C, ${kind}</b> · ≈ ${fmt(pear * 100, 0)} % pearlite at room temperature<details class="mini feMore"><summary>How to read it</summary>At room temperature ≈ ${fmt(pear * 100, 0)} % pearlite and ${fmt((1 - pear) * 100, 0)} % ${c.C <= cE ? "ferrite" : "cementite"} (lever rule). ${shift ? `Alloying moves A₁ by ${d.d1 >= 0 ? "+" : ""}${Math.round(d.d1)} °C and A₃ by ${d.d3 >= 0 ? "+" : ""}${Math.round(d.d3)} °C${isFinite(ce) ? `, and the eutectoid to ≈ ${fmt(ce, 2)} % C` : ""} (Andrews coefficients): Mn and Ni stabilise austenite, Si, Cr, Mo and V stabilise ferrite.` : "No alloying shift: plain carbon steel."}</details>`;
  };
  const _drawFeC2 = drawFeC; drawFeC = function () { _drawFeC2(); if (S.comp) $("fecCap").insertAdjacentHTML("afterbegin", `<div class="feLegend"><span><i class="sh"></i>A₁ and A₃ shifted by this steel's alloying</span><span><i style="border-top:1.6px solid #414852"></i>plain iron–carbon</span></div>`); };

  // ---- process window: what passes, why the rest fails, constant heat-input lines, hover readout ----
  const WCOL = { ok: "rgba(156,70,137,0.62)", fast: "rgba(239,68,68,0.16)", slow: "rgba(59,130,246,0.16)", wide: "rgba(245,158,11,0.24)", other: "rgba(107,115,128,0.14)" };
  const whyCell = (c, lim) => (c.ok ? "ok" : c.t85 < lim.tMin ? "fast" : c.t85 > lim.tMax ? "slow" : c.haz > lim.hazMax ? "wide" : "other");
  const WHY = { ok: "passes every limit", fast: "cools too fast (t₈/₅ below the window)", slow: "cools too slowly (t₈/₅ above the window)", wide: "HAZ wider than the limit", other: "fusion zone below the minimum" };
  renderS6 = function () {
    const r = S.res, out = $("optOut"); if (!r || !vAll(["Imin", "Imax", "vmin", "vmax", "hazMax", "fzMin", "tMin", "tMax"])) { out.innerHTML = r ? `<div class="msg in">✎ Fix the highlighted limits.</div>` : ""; $("winTiles").innerHTML = ""; S.opt = null; return; }
    const lim = { Imin: num($("Imin").value), Imax: num($("Imax").value), vmin: num($("vmin").value), vmax: num($("vmax").value), tMin: num($("tMin").value), tMax: num($("tMax").value), hazMax: num($("hazMax").value), fzMin: num($("fzMin").value) || 0 };
    const win = W.window(params(), lim, 30, 30); S.opt = { win, lim }; const b = win.best, n = win.cells.filter((c) => c.ok).length;
    const me = { ok: r.t85 >= lim.tMin && r.t85 <= lim.tMax && r.haz <= lim.hazMax && r.fzWidth >= lim.fzMin, t85: r.t85, haz: r.haz }, myWhy = whyCell(me, lim);
    const counts = {}; win.cells.forEach((c) => { const k = whyCell(c, lim); counts[k] = (counts[k] || 0) + 1; });
    $("optH").textContent = `Current against travel speed at ${r.s.V} V, ${PROC().name}`;
    $("winTiles").innerHTML = `<div class="wt ${n ? "ok" : "wa"}"><small>Settings that pass</small><b>${n} of ${win.cells.length}</b><span>${n ? "the plum band on the chart" : "none: relax a limit or add preheat"}</span></div>
      <div class="wt ${b ? "ok" : "wa"}"><small>Most productive pass ★</small><b>${b ? `${Math.round(b.I)} A · ${sig(b.v, 3)} mm/s` : "–"}</b><span>${b ? `${sig(b.Q, 2)} kJ/mm · t₈/₅ ${sig(b.t85, 2)} s · HAZ ${sig(b.haz, 2)} mm` : ""}</span></div>
      <div class="wt ${me.ok ? "ok" : "wa"}"><small>Your bench setting ○</small><b>${Math.round(r.s.I)} A · ${sig(r.s.v, 3)} mm/s</b><span>${me.ok ? "passes every limit" : WHY[myWhy]}</span></div>`;
    out.innerHTML = `<div class="panelBox" style="padding:10px 12px"><b>Reading the window</b><ul class="small" style="margin:6px 0 0 16px;padding:0;line-height:1.55">
      <li><b style="color:#b91c1c">Bottom right</b> (low current, fast travel): too little heat per mm, the HAZ cools too fast. ${counts.fast || 0} cells.</li>
      <li><b style="color:#b45309">Top left</b> (high current, slow travel): too much heat, the HAZ grows past ${lim.hazMax} mm${counts.slow ? " and cooling becomes too slow" : ""}. ${(counts.wide || 0) + (counts.slow || 0)} cells.</li>
      <li>The passing band runs along the dashed lines of <b>constant heat input</b> Q = k·V·I/v: what matters is the energy per mm, not current or speed alone.</li>
      <li>Moving up and to the right along the band keeps Q (and the metallurgy) the same but welds faster; ★ is the fastest point inside your limits.</li></ul></div>`;
  };
  drawOpt = function () {
    const cv = $("optCv"); if (!S.opt || !cv.clientWidth) return; const { win, lim } = S.opt, { g, w, h } = setupCanvas(cv), L = 54, R = 14, T = 22, B = 42, pw = w - L - R, ph = h - T - B, s = S.res.s;
    const X = (v) => L + ((v - lim.vmin) / (lim.vmax - lim.vmin)) * pw, Y = (I) => T + (1 - (I - lim.Imin) / (lim.Imax - lim.Imin)) * ph, cw = pw / (win.nv - 1), chh = ph / (win.nI - 1);
    g.save(); g.beginPath(); g.rect(L, T, pw, ph); g.clip();
    win.cells.forEach((c) => { g.fillStyle = WCOL[whyCell(c, lim)]; g.fillRect(X(c.v) - cw / 2, Y(c.I) - chh / 2, cw + 0.6, chh + 0.6); });
    // constant heat-input lines: I = Q·v / (k·V)
    const Qs = ticks(Math.min(...win.cells.map((c) => c.Q)), Math.max(...win.cells.map((c) => c.Q)), 5).filter((q) => q > 0);
    g.setLineDash([5, 4]); g.lineWidth = 1.2; g.strokeStyle = "rgba(26,29,34,.45)";
    Qs.forEach((Q) => { g.beginPath(); let st = false; for (let k = 0; k <= 60; k++) { const v = lim.vmin + ((lim.vmax - lim.vmin) * k) / 60, I = (Q * 1000 * v) / (s.eta * s.V); const p = [X(v), Y(I)]; st ? g.lineTo(...p) : (g.moveTo(...p), (st = true)); } g.stroke(); });
    g.setLineDash([]);
    g.restore(); const placed = [];
    Qs.forEach((Q) => { const vTop = (lim.Imax * s.eta * s.V) / (Q * 1000); let px_, py_, al;
      if (vTop >= lim.vmin && vTop <= lim.vmax) { px_ = X(vTop); py_ = T - 6; al = "center"; } else { const I2 = (Q * 1000 * lim.vmax) / (s.eta * s.V); if (I2 < lim.Imin || I2 > lim.Imax) return; px_ = L + pw - 4; py_ = Y(I2) - 9; al = "right"; }
      if (placed.some(([a, b]) => Math.abs(a - px_) < 58 && Math.abs(b - py_) < 14)) return; placed.push([px_, py_]); haloText(g, `${sig(Q, 2)} kJ/mm`, px_, py_, "#414852", al, "600 10.5px system-ui, sans-serif"); });
    frame(g, L, T, pw, ph, ticks(lim.vmin, lim.vmax, 6), ticks(lim.Imin, lim.Imax, 6), X, Y, "travel speed (mm/s)", "current (A)", (v) => sig(v, 2), (v) => Math.round(v));
    const r = S.res;
    if (win.best) { const bx = X(win.best.v), by = Y(win.best.I); g.fillStyle = "#1a1d22"; g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 5, rr = k % 2 ? 4.5 : 10; g.lineTo(bx + rr * Math.cos(a), by + rr * Math.sin(a)); } g.closePath(); g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 1.5; g.stroke(); haloText(g, "★ fastest pass", bx + (bx > L + pw * 0.7 ? -14 : 14), by - 12, "#1a1d22", bx > L + pw * 0.7 ? "right" : "left", "700 11.5px system-ui, sans-serif"); }
    if (r && r.s.v >= lim.vmin && r.s.v <= lim.vmax && r.s.I >= lim.Imin && r.s.I <= lim.Imax) { const px = X(r.s.v), py = Y(r.s.I); g.beginPath(); g.arc(px, py, 7, 0, 6.283); g.fillStyle = "#fff"; g.fill(); g.strokeStyle = "#1a1d22"; g.lineWidth = 2.5; g.stroke(); haloText(g, "○ your setting", px + (px > L + pw * 0.7 ? -12 : 12), py + 14, "#1a1d22", px > L + pw * 0.7 ? "right" : "left", "700 11.5px system-ui, sans-serif"); }
    cv._win = { X, Y, L, T, pw, ph };
    $("optLegend").innerHTML = `<div class="winKey">${[["ok", "passes every limit"], ["fast", "cools too fast"], ["slow", "cools too slowly"], ["wide", "HAZ too wide"]].map(([k, t]) => `<span><i style="background:${WCOL[k].replace(/0\.1\d|0\.2\d|0\.6\d/, (m) => Math.min(0.9, +m * 2.2).toFixed(2))}"></i>${t}</span>`).join("")}<span>- - constant heat input</span><span>hover a cell for its numbers</span></div>`;
  };
  $("optCv").addEventListener("mousemove", (e) => {
    const cv = $("optCv"), W_ = cv._win, tip = $("optTip"); if (!W_ || !S.opt) return; const rc = cv.getBoundingClientRect(), mx = e.clientX - rc.left, my = e.clientY - rc.top;
    if (mx < W_.L || mx > W_.L + W_.pw || my < W_.T || my > W_.T + W_.ph) { tip.hidden = true; return; }
    const { lim, win } = S.opt, v = lim.vmin + ((mx - W_.L) / W_.pw) * (lim.vmax - lim.vmin), I = lim.Imin + (1 - (my - W_.T) / W_.ph) * (lim.Imax - lim.Imin);
    const c = win.cells.reduce((a, b) => (Math.hypot((b.v - v) / (lim.vmax - lim.vmin), (b.I - I) / (lim.Imax - lim.Imin)) < Math.hypot((a.v - v) / (lim.vmax - lim.vmin), (a.I - I) / (lim.Imax - lim.Imin)) ? b : a));
    tip.innerHTML = `<b>${Math.round(c.I)} A · ${sig(c.v, 3)} mm/s</b><br>Q ${sig(c.Q, 2)} kJ/mm · t₈/₅ ${sig(c.t85, 2)} s<br>HAZ ${sig(c.haz, 2)} mm · bead ${sig(c.fz, 2)} mm<br>${c.ok ? "✓ " : "✗ "}${WHY[whyCell(c, lim)]}`;
    tip.hidden = false; const box = cv.parentNode.getBoundingClientRect(); tip.style.left = Math.min(box.width - 200, e.clientX - box.left + 14) + "px"; tip.style.top = (e.clientY - box.top + 14) + "px";
  });
  $("optCv").addEventListener("mouseleave", () => { $("optTip").hidden = true; });
  $("optCv").addEventListener("click", (e) => { const tip = $("optTip"); if (tip.hidden || !S.opt) return; const m = tip.textContent.match(/(\d+) A · ([\d.]+) mm\/s/); if (m) busy("Applying the setting…", () => { setKnob("I", +m[1]); setKnob("v", +m[2]); S.pub = null; recompute(); }); });
  $("optApply").textContent = "Put ★ on the bench";
  $("optApply").insertAdjacentHTML("afterend", `<span class="small muted" style="align-self:center">or click any cell to try it</span>`);


  // ===================== v11: speed — the process-window map (900 Rosenthal solutions) is computed only when it is looked at =====================
  const _rS6v11 = renderS6;
  renderS6 = function (force) {
    const st = $("st6"), visible = S.station === 6 && st && st.offsetParent !== null;
    if (!force && !visible) { S.s6dirty = true; return; }
    S.s6dirty = false; _rS6v11();
  };
  const _rExpV11 = renderExp;
  renderExp = function (force) { const st = $("st8"); if (!force && !(S.station === 8 && st && st.offsetParent !== null)) { S.expDirty = true; return; } S.expDirty = false; _rExpV11(); };
  const _goV11 = go; go = function (n) { if ((n === 6 || n === 7) && S.s6dirty) { renderS6(true); if (n === 7) renderInsights(); } if (n === 8 && S.expDirty) renderExp(true); _goV11(n); };
  document.addEventListener("click", (e) => { if (S.s6dirty && e.target.closest && e.target.closest("#dlProc")) renderS6(true); }, true);

  // ===================== v11: parameter guide (which knob controls which property) =====================
  const GCOLS = ["Heat input", "t₈/₅ (cooling time)", "HAZ hardness", "Toughness (CG-HAZ)", "HAZ width", "Penetration", "Cracking risk", "Distortion"];
  const GROWS = [
    ["Current I", "more arc energy and digging force", [["↑", "n"], ["↑", "n"], ["↓", "g", "softer"], ["↓", "a", "if Q is high"], ["↑", "a"], ["↑↑", "g", "most effective"], ["↓", "g"], ["↑", "a"]]],
    ["Voltage V", "longer, wider arc", [["↑", "n"], ["↑", "n"], ["↓", "g"], ["↓", "a", "if Q is high"], ["↑", "a"], ["≈", "n", "bead wider, flatter"], ["↓", "g"], ["↑", "a"]]],
    ["Travel speed v", "less heat per mm", [["↓", "n"], ["↓", "n"], ["↑", "a", "harder"], ["↑", "a", "until martensite"], ["↓", "g"], ["↓", "a"], ["↑", "a"], ["↓", "g"]]],
    ["Preheat T₀", "plate starts warmer", [["–", "n"], ["↑↑", "n", "strongest lever"], ["↓↓", "g"], ["–", "a", "↓ if excessive"], ["↑", "n", "slightly"], ["↑", "n", "slightly"], ["↓↓", "g", "also drives H out"], ["↓", "g"]]],
    ["Plate thickness d", "fixed by the job", [["–", "n"], ["↓", "n", "more heat sink"], ["↑", "a"], ["≈", "n", "depends"], ["↓", "n"], ["–", "n"], ["↑", "a"], ["↓", "g"]]],
    ["Process efficiency η", "SAW 1.0 · MMA/MAG 0.8 · TIG 0.6", [["↑", "n"], ["↑", "n"], ["↓", "g"], ["↓", "a", "if Q is high"], ["↑", "a"], ["↑", "g"], ["↓", "g"], ["↑", "a"]]],
    ["Low-hydrogen practice", "basic electrodes, dry flux, TIG/MIG", [["–", "n"], ["–", "n"], ["–", "n"], ["–", "n"], ["–", "n"], ["–", "n"], ["↓↓", "g", "cheapest fix"], ["–", "n"]]],
    ["More, smaller passes", "each pass tempers the last", [["↓", "n", "per pass"], ["↓", "n", "per pass"], ["↓", "g", "tempered"], ["↑", "g", "grains refined"], ["↓", "g"], ["–", "n"], ["↓", "g"], ["↑", "a", "in total"]]]
  ];
  function renderGuide() {
    const r = S.res, p = params(), c = S.chem;
    const lv = (t) => `<span class="lv">${t}</span>`;
    const chain = `<div class="chain">
      <div class="cb"><b>Your settings</b><span>η, V, I, v, T₀, d</span>${lv(r ? `${p.V} V · ${p.I} A · ${p.v} mm/s · ${p.T0} °C` : "–")}</div><span class="ar" aria-hidden="true">→</span>
      <div class="cb"><b>Heat input Q</b><span>Q = η·V·I / v</span>${lv(r ? `${sig(r.s.HnetKJmm, 3)} kJ/mm` : "–")}</div><span class="ar" aria-hidden="true">→</span>
      <div class="cb"><b>Thermal cycle</b><span>peak temperatures, t₈/₅</span>${lv(r ? `t₈/₅ ${sig(r.t85, 3)} s · HAZ ${sig(r.haz, 3)} mm` : "–")}</div><span class="ar" aria-hidden="true">→</span>
      <div class="cb"><b>Microstructure</b><span>martensite, bainite or ferrite–pearlite; grain size</span>${lv(c ? `CE ${fmt(c.CE, 2)} (${c.band})` : "steel not entered")}</div><span class="ar" aria-hidden="true">→</span>
      <div class="cb"><b>Properties</b><span>hardness, toughness, strength, cracking</span>${lv("see the Weld properties tab")}</div></div>`;
    const head = `<tr><th class="rh">Raise this…</th>${GCOLS.map((h) => `<th>${h}</th>`).join("")}</tr>`;
    const rows = GROWS.map(([n, sub, cells]) => `<tr><td class="rh">${n}<small>${sub}</small></td>${cells.map(([a, t, w]) => `<td class="c ${t}"><b>${a}</b>${w ? `<span>${w}</span>` : ""}</td>`).join("")}</tr>`).join("");
    $("guideBody").innerHTML = `<p style="margin:0 0 8px">Every knob acts through the same chain. Most change the heat input, which sets the cooling time t₈/₅, which decides what the austenite turns into. Your current values are shown in each box.</p>${chain}
      <div class="gkey"><span><i style="background:#e7f6ec;border:1px solid #9fd8b1"></i>usually helps the joint</span><span><i style="background:#fdf1dc;border:1px solid #f0c77e"></i>trade-off: watch it</span><span><i style="background:#f2f3f5;border:1px solid #cfd3d8"></i>small or no direct effect</span><span>↑ rises · ↓ falls · ↑↑ / ↓↓ strong · ≈ mixed · – none</span></div>
      <div class="gmxWrap"><table class="gmx" aria-label="Effect of each welding parameter on weld properties"><thead>${head}</thead><tbody>${rows}</tbody></table></div>
      <h3 style="margin:14px 0 4px;font-size:15px">Rules of thumb</h3><ol class="rules">
      <li><b>Hardness and cracking:</b> keep the HAZ under about 350 HV. If it is harder, add <b>preheat</b> first: it lengthens t₈/₅ without the grain growth of a much larger heat input.</li>
      <li><b>Cooling window:</b> set the heat input with <b>current and travel speed together</b> so t₈/₅ falls inside the steel's window (typically 5–25 s).</li>
      <li><b>Bead shape:</b> use <b>voltage</b> for width and wetting, not for the metallurgy.</li>
      <li><b>Toughness:</b> avoid very high heat input in one pass; several smaller passes refine and temper the coarse-grained HAZ.</li>
      <li><b>Hydrogen:</b> low-hydrogen consumables and dry joints cut cracking risk at no cost to productivity.</li></ol>
      <p class="small muted" style="margin:10px 0 0">Directions are general trends for carbon and low-alloy steels (Kou, Easterling, EN 1011-2). The bench gives the actual numbers for your weld.</p>`;
  }
  document.addEventListener("click", (e) => {
    if (e.target.closest && e.target.closest("[data-guide]")) { renderGuide(); $("guideModal").hidden = false; return; }
    if (!$("guideModal").hidden && (e.target === $("guideModal") || (e.target.closest && e.target.closest("#guideModal [data-close]")))) $("guideModal").hidden = true;
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") $("guideModal").hidden = true; });
  document.addEventListener("click", (e) => { if (e.target.closest && e.target.closest("[data-openlim]")) $("sLim").open = true; });

  // ===================== v12: practice-case table (same cases as data/clean/results.csv) =====================
  function renderPractice() {
    const rows = W.PRACTICE.map((c) => { const a = W.predict(c.p), t = W.predict({ ...c.p, model: "thick" }), n = W.predict({ ...c.p, model: "thin" }); return { c, a, t, n, d: (100 * (a.haz - c.haz)) / c.haz, inR: c.haz >= Math.min(t.haz, n.haz) && c.haz <= Math.max(t.haz, n.haz) }; });
    $("pracTbl").innerHTML = `<thead><tr><th>Case</th><th>Weld</th><th>Heat input (kJ/mm)</th><th>Model</th><th>HAZ measured (mm)</th><th>HAZ predicted (mm)</th><th>Thick–thin range (mm)</th><th>Difference</th><th>FZ measured / predicted (mm)</th></tr></thead><tbody>${rows.map(({ c, a, t, n, d, inR }) => `<tr><td><b>${c.id}</b></td><td>${c.proc}<br><span class="small muted">${c.src}</span></td><td>${sig(a.s.HnetKJmm, 3)}</td><td>${a.model}</td><td>${c.haz}</td><td>${sig(a.haz, 3)}</td><td>${sig(t.haz, 3)}–${sig(n.haz, 3)} ${inR ? "✓ inside" : "✗ outside"}</td><td>${d >= 0 ? "+" : ""}${d.toFixed(0)} %</td><td>${isFinite(c.fz) ? `${c.fz} / ${sig(a.fzWidth, 3)}` : "–"}</td></tr>`).join("")}</tbody>`;
    $("pracNote").textContent = "GTAW welds: the measured HAZ lies between the thick- and thin-plate solutions, as the authors found; the 8 mm plate is of intermediate thickness. GMAW welds: the model over-predicts, because part of the arc energy melts the filler wire and A₁ of the quenched-and-tempered steel was assumed; their 'FZ' is the bead width, which includes deposited metal. Same numbers as data/clean/results.csv (notebook).";
  }
  renderPractice();

  // ===================== v13: weld check — examples, model edges on the image, comparison bars, interpretation =====================
  const EXAMPLES = [
    { id: "P2", file: "examples/example_P2.jpg", thumb: "examples/thumb_P2.jpg", proc: "TIG", q: "1.13 kJ/mm", plate: "8 mm Grade 690", level: "Start here", teach: "Intermediate plate: the real HAZ falls between the thick and thin answers.", src: "Poorhaydari et al. 2005", fz: 3.87, haz: 4.80, y0: 100, platePx: 320 },
    { id: "M10", file: "examples/example_M10.jpg", thumb: "examples/thumb_M10.jpg", proc: "MAG, metal-cored", q: "1.32 kJ/mm", plate: "12 mm S690QL", level: "Discussion", teach: "Filler wire takes part of the arc energy: see which η would match.", src: "Thakar et al. 2023", fz: 9.60, haz: 2.21, y0: 196, platePx: 480 },
    { id: "MM0", file: "examples/example_MM0.jpg", thumb: "examples/thumb_MM0.jpg", proc: "MIG", q: "0.48 kJ/mm", plate: "4 mm SPCC sheet", level: "Thin sheet", teach: "Fast travel on thin sheet: the melted zone nearly reaches the back face.", src: "Mamat et al. 2022", fz: 9.60, haz: 3.50, y0: 156, platePx: 160 },
    { id: "SAW1", file: "examples/example_SAW1.jpg", thumb: "examples/thumb_SAW1.jpg", proc: "SAW", q: "3.3 kJ/mm", plate: "25 mm carbon steel", level: "Heavy", teach: "High heat input under flux: a big bead, yet a modest HAZ in thick plate.", src: "CWB Group (representative)", fz: 8.53, haz: 3.10, y0: 220, platePx: 480 },
  ];
  S.example = null;
  $("exStrip").innerHTML = EXAMPLES.map((e) => `<button type="button" class="exCard" data-ex="${e.id}" aria-pressed="false"><div class="exImg"><img src="${e.thumb}" alt="Drawn cross-section ${e.id}: ${e.proc}, ${e.q}" loading="lazy"><em class="exLvl">${e.level}</em></div><span class="exBody"><b>${e.id} <small style="font-weight:500;color:var(--g600)">· ${e.src}</small></b><span class="exChips"><i>${e.proc}</i><i>${e.q}</i><i>${e.plate}</i></span><span class="exTeach">${e.teach}</span><span class="exGo">Load and measure →</span></span></button>`).join("");
  function loadExample(id) {
    const ex = EXAMPLES.find((e) => e.id === id), pc = W.PRACTICE.find((c) => c.id === id); if (!ex) return;
    S.example = ex; $("exStrip").querySelectorAll(".exCard").forEach((b) => b.setAttribute("aria-pressed", b.dataset.ex === id));
    if (pc) { setProc("custom"); const p = pc.p; [["eta", p.eta], ["V", p.V], ["I", p.I], ["v", p.v], ["g", p.g], ["T0", p.T0], ["k", p.k], ["rhoC", p.rhoC / 1e6], ["Tm", p.Tm], ["A1", p.A1], ["A3", p.A3]].forEach(([k, x]) => setKnob(k, x)); setComp(null); $("useChem").checked = false; S.pub = id[0] === "P" ? +id.slice(1) - 1 : null; recompute(); }
    const im = new Image();
    im.onload = () => { IM.el = im; IM.pts = { scale: [], fz: [], haz: [] }; $("imgWrap").hidden = false; $("imgDrop").classList.add("filled"); $("imgName").textContent = `Drawn example ${id} · ${im.naturalWidth} × ${im.naturalHeight} px · settings loaded on the bench`; $("rulerLen").value = ""; $("exReveal").hidden = false; $("exAnswer").innerHTML = ""; setImgMode("scale"); drawImg(); renderImg(); };
    im.src = ex.file;
  }
  $("exStrip").addEventListener("click", (e) => { const b = e.target.closest("[data-ex]"); if (b) loadExample(b.dataset.ex); });
  $("imgFile").addEventListener("change", () => { S.example = null; $("exReveal").hidden = true; $("exAnswer").innerHTML = ""; $("exStrip").querySelectorAll(".exCard").forEach((b) => b.setAttribute("aria-pressed", "false")); });
  $("exReveal").addEventListener("click", () => {
    const ex = S.example, m = S.imgMeas || {}; if (!ex) return;
    const e1 = isFinite(m.fz) ? (100 * (m.fz - ex.fz)) / ex.fz : NaN, e2 = isFinite(m.haz) ? (100 * (m.haz - ex.haz)) / ex.haz : NaN, f = (x) => (isFinite(x) ? `${x >= 0 ? "+" : ""}${x.toFixed(1)} %` : "–");
    $("exAnswer").innerHTML = `<div class="msg ok" style="margin-top:8px">Drawn widths: fusion zone <b>${ex.fz} mm</b>, HAZ <b>${ex.haz} mm</b> (one side). Your measuring error: FZ ${f(e1)}, HAZ ${f(e2)}. Under ±3 % is good clicking; most of the remaining model–measurement gap is then physics, not measurement.</div>`;
  });

  // model edges for the current bench settings, drawn on the image around the measured fusion-zone centre
  const _drawImgV13 = drawImg;
  drawImg = function () {
    _drawImgV13(); if (!IM.el) return; const r = S.res, m = S.imgMeas; const key = $("imgKey");
    key.innerHTML = `<span><i style="border-color:#0369a1"></i>scale clicks</span><span><i style="border-color:#9c4689"></i>your fusion zone</span><span><i style="border-color:#e8743b"></i>your HAZ</span>` + (r && m && isFinite(m.mmpx) && IM.pts.fz.length === 2 ? `<span><i class="d" style="border-color:#4338ca"></i>model edges (${r.model} plate)</span>` : "");
    if (!r || !m || !isFinite(m.mmpx) || IM.pts.fz.length !== 2) return;
    const cv = $("imgCv"), g = cv.getContext("2d"), G = imgGeom(), dpr = Math.min(2.5, Math.max(1.5, window.devicePixelRatio || 1)); g.save(); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const a = IM.pts.fz[0], b = IM.pts.fz[1], cx = ((a.x + b.x) / 2) * G.sc, cy = ((a.y + b.y) / 2) * G.sc, pxmm = G.sc / m.mmpx;
    const xf = (r.fzWidth / 2) * pxmm, xh = (r.fzWidth / 2 + r.haz) * pxmm, y = cy + 26;
    g.setLineDash([6, 4]); g.lineWidth = 2; g.strokeStyle = "#4338ca";
    [-xh, -xf, xf, xh].forEach((dx) => { g.beginPath(); g.moveTo(cx + dx, cy - 30); g.lineTo(cx + dx, cy + 40); g.stroke(); });
    g.setLineDash([]); g.beginPath(); g.moveTo(cx - xh, y); g.lineTo(cx + xh, y); g.stroke();
    const lab = (t, x) => { g.font = "600 12px system-ui, sans-serif"; g.textAlign = "center"; g.lineWidth = 4; g.strokeStyle = "rgba(255,255,255,.95)"; g.strokeText(t, x, y + 20); g.fillStyle = "#312e81"; g.fillText(t, x, y + 20); };
    lab(`model FZ ${sig(r.fzWidth, 3)} mm`, cx); const yh = y; g.save(); g.translate(0, 16); lab(`HAZ ${sig(r.haz, 3)} mm`, cx + (xf + xh) / 2); g.restore(); g.restore();
  };

  // comparison bar: thick–thin range, ±10 % agreement band round the measurement, measured ◆ and predicted ○
  function cmpBar(label, meas, pred, lo, hi) {
    const vals = [meas, pred, lo, hi].filter(isFinite), top = Math.max(...vals) * 1.25 || 1, W2 = 440, x = (v) => 20 + (v / top) * (W2 - 40);
    const ticks = []; const step = top > 12 ? 4 : top > 6 ? 2 : top > 3 ? 1 : 0.5; for (let t = 0; t <= top; t += step) ticks.push(t);
    const band = isFinite(meas) ? `<rect x="${x(meas * 0.9)}" y="18" width="${x(meas * 1.1) - x(meas * 0.9)}" height="20" fill="#e7f6ec" stroke="#9fd8b1"/>` : "";
    const range = isFinite(lo) && isFinite(hi) ? `<rect x="${x(Math.min(lo, hi))}" y="24" width="${Math.max(2, Math.abs(x(hi) - x(lo)))}" height="8" rx="4" fill="#9aa3ad"/>` : "";
    return `<svg viewBox="0 0 ${W2} 74" role="img" aria-label="${label}: measured ${sig(meas, 3)} mm, predicted ${sig(pred, 3)} mm">
      <line x1="20" y1="28" x2="${W2 - 20}" y2="28" stroke="#cfd3d8"/>${band}${range}
      ${ticks.map((t) => `<line x1="${x(t)}" y1="40" x2="${x(t)}" y2="44" stroke="#8a929c"/><text x="${x(t)}" y="56" font-size="10.5" text-anchor="middle" fill="#4a515b">${t}</text>`).join("")}
      <text x="${W2 - 20}" y="70" font-size="10.5" text-anchor="end" fill="#4a515b">mm</text>
      ${isFinite(pred) ? `<circle cx="${x(pred)}" cy="28" r="7" fill="#fff" stroke="#4338ca" stroke-width="2.4"/><text x="${x(pred)}" y="12" font-size="11" text-anchor="middle" fill="#312e81" font-weight="600">model ${sig(pred, 3)}</text>` : ""}
      ${isFinite(meas) ? `<path d="M${x(meas)} 20 l8 8 l-8 8 l-8 -8 z" fill="#0f766e"/><text x="${x(meas)}" y="70" font-size="11" text-anchor="middle" fill="#0f5c55" font-weight="600">measured ${sig(meas, 3)}</text>` : ""}
    </svg>`;
  }
  function verdictChip(meas, pred) {
    if (!isFinite(meas) || !isFinite(pred)) return `<span class="chip in">✎ measure it</span>`;
    const d = (100 * (pred - meas)) / meas, a = Math.abs(d);
    return a <= 10 ? `<span class="chip ok">✓ agrees, ${d >= 0 ? "+" : ""}${d.toFixed(0)} %</span>` : `<span class="chip wa">${d > 0 ? "model wider" : "model narrower"}, ${d >= 0 ? "+" : ""}${d.toFixed(0)} %</span>`;
  }
  // arc efficiency that would make the model match a measured width (bisection, same plate model)
  function etaToMatch(target, key, model) {
    if (!isFinite(target)) return NaN; const f = (eta) => { const r = W.predict(params({ eta, model })); return r.ok ? r[key] - target : NaN; };
    let lo = 0.1, hi = 1.0, flo = f(lo), fhi = f(hi); if (!isFinite(flo) || !isFinite(fhi) || flo * fhi > 0) return NaN;
    for (let k = 0; k < 30; k++) { const m = (lo + hi) / 2, fm = f(m); if (fm * flo > 0) { lo = m; flo = fm; } else hi = m; } return (lo + hi) / 2;
  }

  const _renderImgV13 = renderImg;
  renderImg = function () {
    _renderImgV13();
    const hintEl = $("imgHint");
    if (S.example && IM.el) { const extra = { scale: " On the drawn examples the ruler runs 0 to 10 mm: click 0 and 10 and type 10.", fz: " Click where the light columnar zone meets the dark band, left and right, at the plate surface.", haz: " Click the fusion line, then the outer edge of the darker etched band, along the plate surface." }[IM.mode]; hintEl.textContent += extra || ""; }
    const out = $("imgOut"); if (!IM.el) { out.innerHTML = `<div class="msg in">Choose a drawn example or upload a macrograph to start. The comparison and its interpretation appear here.</div>`; return; }
    const len = num($("rulerLen").value), mmpx = len > 0 && IM.pts.scale.length === 2 ? len / dpx(IM.pts.scale) : NaN; if (S.imgMeas) S.imgMeas.mmpx = mmpx;
    const m = S.imgMeas || {}, r = S.res; if (!r) { out.innerHTML = `<div class="msg in">✎ Set valid welding parameters on the bench to get a prediction.</div>`; drawImg(); return; }
    const th = W.predict(params({ model: "thick" })), tn = W.predict(params({ model: "thin" }));
    const steps = []; if (IM.pts.scale.length < 2) steps.push("Set the scale: two clicks on the ruler."); else if (!(len > 0)) steps.push("Type the real length between the two scale clicks."); if (!isFinite(m.fz)) steps.push("Measure the fusion zone (two clicks)."); if (!isFinite(m.haz)) steps.push("Measure the HAZ (two clicks).");
    const dF = isFinite(m.fz) ? (100 * (r.fzWidth - m.fz)) / m.fz : NaN, dH = isFinite(m.haz) ? (100 * (r.haz - m.haz)) / m.haz : NaN;
    const etaH = etaToMatch(m.haz, "haz", r.model), etaF = etaToMatch(m.fz, "fzWidth", r.model);
    const F = isFinite(m.haz) && th.ok && tn.ok ? W.weightingFactor(m.haz, th.haz, tn.haz, th.t85, tn.t85) : null;
    let interp = "";
    if (isFinite(dH) || isFinite(dF)) {
      const d = isFinite(dH) ? dH : dF, over = d > 10, under = d < -10;
      const why = over ? ["<b>Less heat reached the plate than assumed.</b> Arc efficiency η is lower in reality (GMAW/FCAW lose energy to melting filler wire and spatter).", "<b>The HAZ edge temperature is higher than A₁ used.</b> The etched edge often marks A₁ + 20–50 °C, and alloying raises Ac₁ (see the chemistry fold-out).", "<b>The plate drains heat faster than modelled:</b> a thicker or wider plate, a clamp or a backing bar, or a T-joint.", "<b>Measurement:</b> the scale, or a faint intercritical band that was not counted."]
        : under ? ["<b>More heat reached the plate than assumed:</b> η higher, or several passes reheated the HAZ.", "<b>Preheat or interpass temperature</b> higher than the T₀ on the bench.", "<b>The section is not at steady state:</b> taken near the start or end of the weld, or at a stop.", "<b>Measurement:</b> the outer edge of a pale intercritical band was counted as HAZ."]
        : ["<b>Prediction and measurement agree within ±10 %.</b> The point-source model and the material constants describe this weld well."];
      if (isFinite(dF) && Math.abs(dF) > 10 && !(Math.abs(d) > 10 && d === dF)) why.splice(0, why.length, `<b>The fusion zone differs by ${Math.abs(dF).toFixed(0)} % while the HAZ ${Math.abs(dH) <= 10 ? "agrees" : "differs less"}.</b> Close to the arc the point source is least accurate: it ignores arc pressure, convection in the pool and the real heat distribution.`, "<b>Bead width is not fusion width:</b> with filler metal (GMAW, SMAW, SAW) the bead on top includes deposited metal; measure where the fusion line meets the original plate surface.", "<b>The fusion zone is twice as sensitive to η and k as the HAZ</b> (see the notebook's sensitivity table), so a small error in either shows up here first.");
      if (F && F.inRange && (over || under)) why.unshift(`<b>The plate is of intermediate thickness.</b> The measured HAZ lies between the thick- and thin-plate solutions (F = ${fmt(F.F, 2)}), so a single model must miss by part of that gap; this alone explains a difference of up to ${Math.round(Math.abs(100 * (tn.haz - th.haz) / m.haz))} %.`);
      const tries = over ? ["Lower η on the bench to the matching value and see whether the FZ still agrees.", "Raise A₁ by 20–40 °C (Advanced details) to mimic the etched edge.", "Switch the model between thick and thin to see the bracket."] : under ? ["Raise T₀ to the real interpass temperature.", "Raise η towards the matching value.", "Measure a section from the middle of the weld length."] : [];
      interp = `<div class="interp"><h4>What the difference means</h4>
        ${isFinite(etaH) || isFinite(etaF) ? `<div class="etaBox">Arc efficiency that would match: ${isFinite(etaH) ? `<span>HAZ → <b>η ≈ ${fmt(etaH, 2)}</b></span>` : ""}${isFinite(etaF) ? `<span>FZ → <b>η ≈ ${fmt(etaF, 2)}</b></span>` : ""}<span class="small muted">bench uses η = ${fmt(params().eta, 2)}; typical values: SAW 1.0, MMA/MAG 0.8, TIG 0.6 (EN 1011-1)</span></div>` : ""}
        <p class="whyH">Likely causes, most likely first</p><ul>${why.map((w) => `<li>${w}</li>`).join("")}</ul>
        ${tries.length ? `<p class="whyH">Try on the bench</p><ul class="tryL">${tries.map((t) => `<li>${t}</li>`).join("")}</ul>` : ""}
        <p class="small muted" style="margin:6px 0 0">Within ±10 %: good agreement. 10–30 %: usual for real welds (constant properties, point source). Above 30 %: check the inputs before blaming the model.</p></div>`;
    }
    const tbl = `<details class="mini" style="margin-top:8px"><summary>Numbers</summary><div class="scroll"><table><thead><tr><th></th><th class="n">Measured</th><th class="n">Model (${r.model})</th><th class="n">Thick</th><th class="n">Thin</th><th class="n">Diff.</th></tr></thead><tbody>
      <tr><td>Fusion zone (mm)</td><td class="n">${sig(m.fz, 3)}</td><td class="n">${sig(r.fzWidth, 3)}</td><td class="n">${sig(th.fzWidth, 3)}</td><td class="n">${sig(tn.fzWidth, 3)}</td><td class="n">${isFinite(dF) ? (dF > 0 ? "+" : "") + dF.toFixed(0) + " %" : "–"}</td></tr>
      <tr><td>HAZ, one side (mm)</td><td class="n">${sig(m.haz, 3)}</td><td class="n">${sig(r.haz, 3)}</td><td class="n">${sig(th.haz, 3)}</td><td class="n">${sig(tn.haz, 3)}</td><td class="n">${isFinite(dH) ? (dH > 0 ? "+" : "") + dH.toFixed(0) + " %" : "–"}</td></tr></tbody></table></div>${isFinite(mmpx) ? `<p class="small muted">Scale ${sig(1 / mmpx, 3)} px/mm · heat input ${sig(r.s.HnetKJmm, 3)} kJ/mm · t₈/₅ ${sig(r.t85, 3)} s</p>` : ""}</details>`;
    // ---- live progress of the five checkpoints across the top
    const done = [!!IM.el, isFinite(mmpx), isFinite(m.fz), isFinite(m.haz), isFinite(m.fz) && isFinite(m.haz)];
    const now = done.indexOf(false);
    document.querySelectorAll("#chkFlow li").forEach((li, n) => { li.classList.toggle("done", done[n]); li.classList.toggle("now", n === now); });
    // ---- judgement checkpoints
    const pts = []; const add = (state, title, detail) => pts.push({ state, title, detail });
    const ang = (a) => (a.length === 2 ? Math.abs((Math.atan2(a[1].y - a[0].y, a[1].x - a[0].x) * 180) / Math.PI) % 180 : NaN), lv = (a) => Math.min(ang(a), 180 - ang(a));
    if (isFinite(mmpx)) add(1 / mmpx >= 8 ? "ok" : "wa", "Scale", `${sig(1 / mmpx, 3)} px per mm${1 / mmpx < 8 ? ": low resolution, each click is worth more than 0.1 mm" : ""}`); else add("todo", "Scale", "two clicks on the ruler, then type the length");
    if (isFinite(m.fz)) { const t = lv(IM.pts.fz); add(t <= 6 ? "ok" : "wa", "Fusion-zone clicks", t <= 6 ? `level across the weld (${t.toFixed(0)}° tilt)` : `tilted ${t.toFixed(0)}°: measure straight across, along the plate surface`); } else add("todo", "Fusion-zone clicks", "left and right edge of the melted metal");
    if (isFinite(m.haz)) {
      let st = "ok", d = "starts at the fusion line and ends at the etched edge";
      if ($("hazSide").value === "one" && IM.pts.fz.length === 2 && isFinite(mmpx)) { const p0 = IM.pts.haz[0], gap = Math.min(...IM.pts.fz.map((q) => Math.hypot(q.x - p0.x, q.y - p0.y))) * mmpx; if (gap > Math.max(0.3, 0.15 * m.fz)) { st = "wa"; d = `first HAZ click is ${sig(gap, 2)} mm from the fusion-zone edge: it should start on the fusion line`; } }
      if (m.haz <= 0) { st = "wa"; d = "HAZ came out zero or negative: check the order of the clicks"; }
      add(st, "HAZ clicks", d);
    } else add("todo", "HAZ clicks", "fusion line, then the outer edge of the darker band");
    const agree = (d, what) => { const a = Math.abs(d); return a <= 10 ? ["ok", `${what}: model within ±10 %`, `${d >= 0 ? "+" : ""}${d.toFixed(0)} %: good agreement`] : a <= 30 ? ["wa", `${what}: model ${d > 0 ? "wider" : "narrower"} by ${a.toFixed(0)} %`, "10–30 %: usual for a point-source model on a real weld"] : ["wa", `${what}: model ${d > 0 ? "wider" : "narrower"} by ${a.toFixed(0)} %`, "over 30 %: check inputs (η, plate, A₁) before blaming the model"]; };
    if (isFinite(dF)) add(...agree(dF, "Fusion zone")); else add("todo", "Fusion zone vs model", "needs the fusion-zone measurement");
    if (isFinite(dH)) { const a = agree(dH, "HAZ"); if (F && F.inRange && Math.abs(dH) > 10) a[2] = `${a[2].split(":")[0]}: mostly the intermediate plate thickness (see the bracket check)`; add(...a); } else add("todo", "HAZ vs model", "needs the HAZ measurement");
    if (F) add(F.inRange ? "ok" : "wa", "Thick–thin bracket", F.inRange ? `measured HAZ lies between the two solutions (F = ${fmt(F.F, 2)}); estimated t₈/₅ ≈ ${sig(F.t85, 3)} s` : `outside ${sig(Math.min(th.haz, tn.haz), 3)}–${sig(Math.max(th.haz, tn.haz), 3)} mm: heat input or material constants differ from the bench`);
    const etaB = params().eta, etaM = isFinite(etaH) ? etaH : etaF;
    if (isFinite(m.haz) || isFinite(m.fz)) add(isFinite(etaM) && Math.abs(etaM - etaB) <= 0.1 ? "ok" : "wa", "Arc efficiency", isFinite(etaM) ? `η ≈ ${fmt(etaM, 2)} would match (bench ${fmt(etaB, 2)})${Math.abs(etaM - etaB) <= 0.1 ? ": plausible for the process" : etaM < etaB ? ": less heat reached the plate than assumed" : ": more heat reached the plate than assumed"}` : "no η between 0.1 and 1.0 matches: the gap is not just arc efficiency");
    const nOk = pts.filter((p) => p.state === "ok").length, nWa = pts.filter((p) => p.state === "wa").length, nTodo = pts.filter((p) => p.state === "todo").length;
    const icon = { ok: "✓", wa: "!", todo: "✎" };
    // ---- headline verdict
    let head, tone;
    if (nTodo > 0 && !(isFinite(dF) || isFinite(dH))) { head = "Measure to get a verdict"; tone = "in"; }
    else { const worst = Math.max(isFinite(dF) ? Math.abs(dF) : 0, isFinite(dH) ? Math.abs(dH) : 0); tone = worst <= 10 ? "ok" : "wa"; head = worst <= 10 ? "Model and weld agree" : worst <= 30 ? "Fair agreement" : "Large gap between model and weld"; }
    const main = F && F.inRange && isFinite(dH) && Math.abs(dH) > 10 ? `Main reason: the ${params().g} mm plate is of intermediate thickness, so the real HAZ lies between the thick- and thin-plate answers.` : isFinite(etaM) && Math.abs(etaM - etaB) > 0.1 ? `Main reason: the heat that reached the plate corresponds to η ≈ ${fmt(etaM, 2)}, not ${fmt(etaB, 2)}.` : tone === "ok" ? "The point-source model with these constants describes this weld well." : "";
    const score = `<div class="score" role="img" aria-label="${nOk} checkpoints passed, ${nWa} to look at, ${nTodo} to do">${pts.map((p) => `<i class="${p.state}"></i>`).join("")}</div>`;
    const verdict = `<div class="chkVerdict ${tone}"><div class="cvTop"><div><span class="cvKick">Check result</span><h3>${head}</h3>${main ? `<p>${main}</p>` : ""}</div><div class="cvScore">${score}<span>${nOk} passed · ${nWa} to look at${nTodo ? ` · ${nTodo} to do` : ""}</span></div></div>
      <ol class="cpList">${pts.map((p) => `<li class="${p.state}"><span class="cpI" aria-hidden="true">${icon[p.state]}</span><span><b>${p.title}</b><small>${p.detail}</small></span></li>`).join("")}</ol></div>`;
    const bars = `<div class="cmpGrid">
      <div class="cmpCard"><h4>Fusion zone width ${verdictChip(m.fz, r.fzWidth)}</h4>${cmpBar("Fusion zone", m.fz, r.fzWidth, th.fzWidth, tn.fzWidth)}</div>
      <div class="cmpCard"><h4>HAZ width, one side ${verdictChip(m.haz, r.haz)}</h4>${cmpBar("HAZ", m.haz, r.haz, th.haz, tn.haz)}</div></div>
      <div class="barKey"><span><svg width="14" height="14"><path d="M7 1 l6 6 l-6 6 l-6 -6 z" fill="#0f766e"/></svg>measured</span><span><svg width="14" height="14"><circle cx="7" cy="7" r="5" fill="#fff" stroke="#4338ca" stroke-width="2"/></svg>model (${r.model} plate)</span><span><i style="background:#9aa3ad"></i>thick → thin plate range</span><span><i style="background:#e7f6ec;border:1px solid #9fd8b1"></i>±10 % of your measurement</span></div>`;
    const why = interp ? interp.replace('<div class="interp"><h4>What the difference means</h4>', `<details class="interp"${tone === "ok" ? "" : " open"}><summary>What the difference means, and what to try</summary>`).replace(/<\/div>$/, "</details>") : "";
    out.innerHTML = `${verdict}${bars}${why}${tbl}`;
    drawImg();
  };
  renderImg();
  const _goV13 = go; go = function (n) { _goV13(n); const rl = document.querySelector(".rail"); if (rl) rl.classList.toggle("unstick", n === 5); };

  // ===================== v15: guided measuring (one instruction at a time), loupe, demo =====================
  S.wizScrolled = false;
  function wizPic(step, k) {
    // schematic of an etched section: plate, dark HAZ band, light fusion zone, ruler; targets for the current clicks
    const T = (x, y, n, on) => `<g><circle cx="${x}" cy="${y}" r="9" fill="${on ? "#4f46e5" : "#fff"}" stroke="#4f46e5" stroke-width="2"/><text x="${x}" y="${y + 4}" font-size="11" font-weight="700" text-anchor="middle" fill="${on ? "#fff" : "#4f46e5"}">${n}</text></g>`;
    let tg = "";
    if (step === 1) tg = T(30, 102, 1, k === 0) + T(190, 102, 2, k === 1) + `<path d="M30 116 H190" stroke="#4f46e5" stroke-width="2" stroke-dasharray="4 3"/><text x="110" y="128" font-size="10" text-anchor="middle" fill="#312e81">known length, e.g. 0 → 10 mm</text>`;
    if (step === 2) tg = T(122, 30, 1, k === 0) + T(178, 30, 2, k === 1) + `<path d="M122 22 H178" stroke="#9c4689" stroke-width="2"/><text x="150" y="14" font-size="10" text-anchor="middle" fill="#55284b">fusion zone width</text>`;
    if (step === 3) tg = T(178, 30, 1, k === 0) + T(212, 30, 2, k === 1) + `<path d="M178 22 H212" stroke="#c2410c" stroke-width="2"/><text x="214" y="14" font-size="10" text-anchor="middle" fill="#7c2d12">HAZ, one side</text>`;
    return `<svg class="wizPic" viewBox="0 0 300 136" aria-hidden="true">
      <rect x="0" y="30" width="300" height="52" fill="#c9c6c9"/>
      <path d="M96 30 A54 40 0 0 0 204 30 Z" fill="#8b7f8a"/><path d="M106 30 A44 32 0 0 0 194 30 Z" fill="#6f5f6e"/>
      <path d="M122 30 A28 20 0 0 0 178 30 Z" fill="#ece6ea"/>
      <text x="6" y="44" font-size="9.5" fill="#3b3540">base metal</text><text x="150" y="44" font-size="9" text-anchor="middle" fill="#3b3540">FZ</text><text x="294" y="44" font-size="9.5" text-anchor="end" fill="#3b3540">HAZ = dark band</text>
      <rect x="20" y="90" width="182" height="22" fill="#fffdf5" stroke="#666"/>${Array.from({ length: 11 }, (_, n) => `<line x1="${30 + n * 16}" y1="90" x2="${30 + n * 16}" y2="${n % 5 ? 98 : 102}" stroke="#222"/>`).join("")}
      ${tg}</svg>`;
  }
  function renderWiz() {
    const b = $("wizBody"); if (!b) return;
    const len = num($("rulerLen").value), sc = IM.pts.scale.length, fzN = IM.pts.fz.length, hzN = IM.pts.haz.length, m = S.imgMeas || {};
    let step = !IM.el ? 0 : sc < 2 || !(len > 0) ? 1 : fzN < 2 ? 2 : hzN < 2 ? 3 : 4;
    const dots = `<div class="wizDots">${[1, 2, 3, 4].map((n) => `<i class="${n < step ? "d" : n === step ? "n" : ""}"></i>`).join("")}</div>`;
    const head = (n, t) => `<div class="wizStep">Step ${n} of 4</div>${dots}<h3>${t}</h3>`;
    let html = "";
    if (step === 0) html = `<div class="wizStep">Get started</div><h3>Choose a cross-section</h3><div class="wizDo">Pick a <b>drawn example</b> above (start with <b>P2</b>) or choose your own photo on the left.</div><button class="btn sm" id="wizDemo0" type="button">▶ Watch a 10-second demo on P2</button><p class="wizWhy">You will make six clicks: two on the ruler, two across the fusion zone, two across the HAZ. This panel tells you each one, and a magnifier follows your mouse.</p>${wizPic(0, -1)}`;
    else if (step === 1 && sc < 2) html = head(1, "Set the scale") + `<div class="wizDo"><b class="k">${sc + 1}</b>${sc === 0 ? "Click the <b>0 mm</b> mark on the ruler (or one end of the scale bar)." : "Now click the <b>10 mm</b> mark (or the other end of the scale bar)."}</div><p class="wizWhy">This turns pixels into millimetres. Use marks far apart: the further, the more accurate. Hover over the image to see a magnified view.</p>${wizPic(1, sc)}`;
    else if (step === 1) html = head(1, "How long is that?") + `<div class="wizIn"><span>Distance between your two clicks:</span><input id="wizLen" type="number" step="any" min="0" inputmode="decimal" placeholder="e.g. 10" value="${len > 0 ? len : ""}"><span>mm</span><button class="btn sm" id="wizLenOk" type="button">Next →</button></div><p class="wizWhy">Type the real length on the ruler between the two marks you clicked (0 to 10 mm → type 10).</p>`;
    else if (step === 2) html = head(2, "Measure the fusion zone") + `<div class="wizDo"><b class="k">${fzN + 1}</b>${fzN === 0 ? "Click the <b>left edge</b> of the melted metal, where the light zone meets the dark band, at the plate surface." : "Click the <b>right edge</b> of the melted metal, straight across from the first click."}</div><p class="wizWhy">The fusion zone is the metal that melted: lighter, with columnar grains growing towards the centre.</p>${wizPic(2, fzN)}`;
    else if (step === 3) html = head(3, "Measure the HAZ") + `<div class="wizDo"><b class="k">${hzN + 1}</b>${$("hazSide").value === "one" ? (hzN === 0 ? "Click the <b>fusion line</b> on one side (the edge you just clicked)." : "Click the <b>outer edge of the dark band</b> on the same side, along the plate surface.") : (hzN === 0 ? "Click the <b>outer HAZ edge</b> on the left." : "Click the <b>outer HAZ edge</b> on the right.")}</div><p class="wizWhy">The heat-affected zone did not melt but was hot enough to change its grains: the darker etched band around the fusion zone.</p>${wizPic(3, hzN)}`;
    else {
      const r = S.res, d = r && isFinite(m.haz) ? (100 * (r.haz - m.haz)) / m.haz : NaN;
      const dF = r && isFinite(m.fz) ? (100 * (r.fzWidth - m.fz)) / m.fz : NaN;
      html = `<div class="wizStep">Step 4 of 4 · complete</div><div class="wizDots"><i class="d"></i><i class="d"></i><i class="d"></i><i class="d"></i></div><h3>Done: here is your result</h3>
        <div class="wizRes"><div><small>HAZ measured</small><b>${sig(m.haz, 3)}</b> mm</div><div><small>HAZ model</small><b>${r ? sig(r.haz, 3) : "–"}</b> mm</div><div><small>Difference</small><b>${isFinite(d) ? (d > 0 ? "+" : "") + d.toFixed(0) : "–"}</b> %</div></div>
        <p class="wizWhy" style="margin:0 0 6px">Fusion zone: measured ${sig(m.fz, 3)} mm, model ${r ? sig(r.fzWidth, 3) : "–"} mm${isFinite(dF) ? ` (${dF > 0 ? "+" : ""}${dF.toFixed(0)} %)` : ""}.</p>
        <div class="wizDo">${!isFinite(d) ? "Set valid welding parameters to get a prediction." : Math.abs(d) <= 10 ? "✓ The model agrees with your weld within ±10 %." : `The model predicts a HAZ <b>${Math.abs(d).toFixed(0)} % ${d > 0 ? "wider" : "narrower"}</b> than you measured. The check below explains why and what to try.`}</div>
        <button class="btn sm" id="wizSee" type="button">See the full check ↓</button>`;
    }
    b.innerHTML = html;
    const go2 = () => { const v = num($("wizLen").value); if (v > 0) { $("rulerLen").value = v; $("rulerLen").dispatchEvent(new Event("input")); } };
    if ($("wizLenOk")) { $("wizLenOk").onclick = go2; $("wizLen").onkeydown = (e) => { if (e.key === "Enter") go2(); }; setTimeout(() => $("wizLen") && $("wizLen").focus(), 30); }
    if ($("wizDemo0")) $("wizDemo0").onclick = () => runDemo();
    if ($("wizSee")) $("wizSee").onclick = () => $("imgOut").scrollIntoView({ behavior: "smooth", block: "start" });
    if (step === 4 && !S.wizScrolled) { S.wizScrolled = true; }
    if (step < 4) S.wizScrolled = false;
  }
  const _renderImgV15 = renderImg;
  renderImg = function () { _renderImgV15(); renderWiz(); };

  // magnifier: a 3× loupe follows the cursor so edges can be clicked precisely
  const LOUPE = { x: NaN, y: NaN };
  const _drawImgV15 = drawImg;
  drawImg = function () {
    _drawImgV15(); if (!IM.el || !isFinite(LOUPE.x) || window.matchMedia("(max-width:760px)").matches) return;
    const cv = $("imgCv"), g = cv.getContext("2d"), G = imgGeom(), dpr = Math.min(2.5, Math.max(1.5, window.devicePixelRatio || 1)); g.save(); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const R = 58, Z = 3, cx = LOUPE.x, cy = LOUPE.y, lx = cx + R + 18 > G.w ? cx - R - 18 : cx + R + 18, ly = cy - R - 18 < 0 ? cy + R + 18 : cy - R - 18;
    g.beginPath(); g.arc(lx, ly, R, 0, 6.283); g.save(); g.clip();
    const srcW = (2 * R) / (Z * G.sc); g.drawImage(IM.el, cx / G.sc - srcW / 2, cy / G.sc - srcW / 2, srcW, srcW, lx - R, ly - R, 2 * R, 2 * R);
    g.strokeStyle = "rgba(79,70,229,.9)"; g.lineWidth = 1; g.beginPath(); g.moveTo(lx - R, ly); g.lineTo(lx + R, ly); g.moveTo(lx, ly - R); g.lineTo(lx, ly + R); g.stroke(); g.restore();
    g.beginPath(); g.arc(lx, ly, R, 0, 6.283); g.lineWidth = 3; g.strokeStyle = "#4f46e5"; g.stroke();
    g.strokeStyle = "rgba(79,70,229,.85)"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(cx - 12, cy); g.lineTo(cx - 3, cy); g.moveTo(cx + 3, cy); g.lineTo(cx + 12, cy); g.moveTo(cx, cy - 12); g.lineTo(cx, cy - 3); g.moveTo(cx, cy + 3); g.lineTo(cx, cy + 12); g.stroke();
    g.restore();
  };
  let loupeRaf = 0;
  $("imgCv").addEventListener("mousemove", (e) => { const rc = $("imgCv").getBoundingClientRect(); LOUPE.x = e.clientX - rc.left; LOUPE.y = e.clientY - rc.top; if (!loupeRaf) loupeRaf = requestAnimationFrame(() => { loupeRaf = 0; drawImg(); }); });
  $("imgCv").addEventListener("mouseleave", () => { LOUPE.x = NaN; drawImg(); });

  // "Show me how": plays the six clicks on a drawn example (loads P2 first if needed)
  function demoPoints() {
    const ex = S.example; if (!ex || !IM.el) return null; const W2 = IM.el.naturalWidth, y0 = ex.y0, ry = y0 + ex.platePx + 48 - 18, cx = W2 / 2, a = (ex.fz / 2) * 40, h = ex.haz * 40, ys = y0 + 3;
    return [["scale", 40, ry, "the 0 mm mark"], ["scale", 440, ry, "the 10 mm mark"], ["len"], ["fz", cx - a, ys, "the left edge of the fusion zone"], ["fz", cx + a, ys, "the right edge of the fusion zone"], ["haz", cx + a, ys, "the fusion line"], ["haz", cx + a + h, ys, "the outer edge of the dark band"]];
  }
  let demoT = 0;
  function runDemo() {
    clearTimeout(demoT); const pts = demoPoints(); if (!pts) { loadExample("P2"); setTimeout(runDemo, 900); return; }
    IM.pts = { scale: [], fz: [], haz: [] }; $("rulerLen").value = ""; setImgMode("scale"); drawImg(); renderImg();
    $("imgCv").scrollIntoView({ behavior: "smooth", block: "center" });
    let n = 0; const step = () => {
      if (n >= pts.length) { $("wizDemo").textContent = "▶ Show me how"; LOUPE.x = NaN; drawImg(); return; }
      const [mode, x, y, what] = pts[n++];
      if (mode === "len") { $("rulerLen").value = 10; $("rulerLen").dispatchEvent(new Event("input")); }
      else { IM.mode = mode; const arr = IM.pts[mode]; arr.push({ x, y }); if (arr.length === 2 && mode !== "haz") setImgMode({ scale: "fz", fz: "haz" }[mode]); const G = imgGeom(); LOUPE.x = x * G.sc; LOUPE.y = y * G.sc; drawImg(); renderImg(); $("wizDemo").textContent = `▶ Demo: clicking ${what}…`; }
      demoT = setTimeout(step, 1100);
    };
    demoT = setTimeout(step, 700);
  }
  $("wizDemo").addEventListener("click", runDemo);
  renderWiz();

  // ===================== v16: grouped weld properties, readable micrographs, reading guides for every graph =====================
  const PHNAME = { F: "ferrite", P: "pearlite", B: "bainite", M: "martensite", A: "austenite", D: "dendrites" };
  const PHLOOK = { F: "pale, clean grains = <b>ferrite</b> (soft, ductile)", P: "striped dark grains = <b>pearlite</b> (ferrite + cementite layers)", B: "grey sheaves of needles = <b>bainite</b> (strong, fairly tough)", M: "dark needle-like laths = <b>martensite</b> (hard, brittle unless tempered)", A: "orange grains = <b>austenite</b> (exists only while hot)" };
  function fracBar(mix, cls, rt) { return `<div class="${cls}">${Object.entries(mix).filter(([, v]) => v > 0.005).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<i style="width:${(v * 100).toFixed(1)}%;background:rgb(${PHC2[k].join(",")})" title="${rt && k === "A" ? "retained austenite" : PHNAME[k]} ${Math.round(v * 100)} %"></i>`).join("")}</div>`; }
  function microTile(x, i, n) {
    const t = x.t.replace(/^[\u2460-\u2473]\s*/, ""), mix = x.sp && x.sp.mix, liquid = x.sp && x.sp.liquid, rt = i === n - 1 && !x.sp.hot;
    const main = mix ? Object.entries(mix).filter(([, v]) => v >= 0.08).sort((a, b) => b[1] - a[1]).map(([k]) => (rt && k === "A" ? "small orange islands = <b>retained austenite</b> (carbon-rich, kept at room temperature)" : PHLOOK[k])).filter(Boolean).slice(0, 2) : [];
    const look = liquid ? "bright, featureless = <b>liquid metal</b>" : main.join("; ");
    return `<div class="mTile" data-i="${i}"><div class="mHead"><span class="mN">${i + 1}</span><b>${t}</b><span class="tt">${x.tt}</span></div><canvas></canvas>${mix ? fracBar(mix, "mBar", rt) : ""}<div class="mt">${x.d}</div>${look ? `<div class="mLook">${ic("preview")} Look for: ${look}</div>` : ""}</div>`;
  }
  function microSummary(st, I, pt, hv) {
    const el = $("microSum"); if (!el) return; const fin = st[st.length - 1].sp.mix || {}, HV = hv(fin), zn = I.zone === "sc" ? "base metal (below Ac₁)" : ZNAME[I.zone];
    const verdict = HV > HV_LIM ? `<b style="color:var(--er700)">above the ${HV_LIM} HV guide</b>: crack-prone without preheat or low-hydrogen practice` : HV > 300 ? `close to the ${HV_LIM} HV guide: watch hydrogen and restraint` : `well below the ${HV_LIM} HV guide`;
    const story = { sc: "This point never reached Ac₁, so its structure barely changes; only slight tempering.", ic: "Heated between Ac₁ and Ac₃: only the pearlite (and some ferrite) turned to austenite, so the end result is a patchy mix of old ferrite and new, carbon-rich products.", fg: "Heated just above Ac₃: everything turned to fine new austenite grains, which give a fine, tough structure on cooling.", cg: "Heated far above Ac₃: austenite grains grew large, which makes hard products (bainite, martensite) easier to form. Usually the hardest, least tough part of the HAZ.", fz: "Melted and re-solidified: columnar grains grow from the fusion line towards the weld centre." }[I.zone] || "";
    el.innerHTML = `<div class="mSum"><div><h4>${pt === "tc" ? "At the thermocouple" : "In the"} ${zn}: what happens</h4><p>${story}</p><p style="margin-top:6px">Peak ≈ ${Math.round(I.Tp)} °C · cools 800→500 °C in ${sig(S.res.t85, 2)} s.</p></div>
      <div><h4>Ends up as ≈ ${Math.round(HV)} HV</h4>${fracBar(fin, "bigBar", true)}<div class="bl">${Object.entries(fin).filter(([, v]) => v >= 0.01).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<span><em style="background:rgb(${PHC2[k].join(",")})"></em>${Math.round(v * 100)} % ${k === "A" ? "retained austenite" : PHNAME[k]}</span>`).join("")}</div><p style="margin-top:4px">${verdict}.</p></div></div>`;
  }

  // ---- weld properties: summary, then three groups ----
  function pc(tone, icon, title, chip, val, meaning, detail, knobs) {
    return `<div class="pc ${tone}"><div class="pt"><span>${icon} ${title}</span><span class="chip">${chip}</span></div>${val ? `<div class="pv">${val}</div>` : ""}<div class="pm">${meaning}</div>${detail ? `<div class="pd">${detail}</div>` : ""}<div class="pk">Change it with: ${knobs.map((k) => `<i>${k}</i>`).join("")}</div></div>`;
  }
  renderProps = function () {
    const r = S.res; if (!r || $("tp-props").hidden) return;
    const s = r.s, h = hardAt({}), comp = S.comp || COMP.cmn, base = W.maynier(comp, 100).FP, p = PROC(), tMin = num($("tMin").value), tMax = num($("tMax").value);
    const HV = h ? h.HV : NaN, hl = HV > HV_LIM ? "er" : HV > 300 ? "wa" : "ok";
    const lowH = ["gtaw", "paw", "gmaw"].includes(p.id), crack = HV > HV_LIM ? (lowH ? ["wa", "Medium"] : ["er", "High"]) : HV > 300 ? ["wa", "Medium"] : ["ok", "Low"];
    const cgShare = r.zones.cg / r.haz, tough = r.t85 < tMin ? ["er", "At risk"] : r.t85 > tMax ? ["wa", "Reduced"] : ["ok", "Good"];
    const soft = r.t85 > tMax && HV < base + 30 ? ["wa", "Soft zone possible"] : ["ok", "Not the weak link"];
    const pos = (v, lo, hi) => Math.max(0, Math.min(100, ((v - lo) / (hi - lo)) * 100));
    const hvBar = `<div class="gbar" style="background:linear-gradient(90deg,#bbf7d0,#fde68a 60%,#fecaca)"><b style="left:${pos(HV_LIM, 100, 650)}%"></b><i style="left:${pos(HV, 100, 650)}%"></i><span style="left:${pos(base, 100, 650)}%">base ${Math.round(base)}</span><span style="left:${pos(HV_LIM, 100, 650)}%;color:#b91c1c">${HV_LIM} guide</span></div>`;
    const tBar = `<div class="gbar" style="background:#eef0f3"><span style="left:${pos(tMin, 0, Math.max(tMax * 1.6, r.t85 * 1.1))}%">${tMin} s</span><span style="left:${pos(tMax, 0, Math.max(tMax * 1.6, r.t85 * 1.1))}%">${tMax} s</span><b style="left:${pos(tMin, 0, Math.max(tMax * 1.6, r.t85 * 1.1))}%;background:#16a34a"></b><b style="left:${pos(tMax, 0, Math.max(tMax * 1.6, r.t85 * 1.1))}%;background:#16a34a"></b><i style="left:${pos(r.t85, 0, Math.max(tMax * 1.6, r.t85 * 1.1))}%"></i></div>`;
    const Qb = `<div class="gbar" style="background:linear-gradient(90deg,#fde7d3,#e8743b 60%,#6b144a)"><i style="left:${pos(s.HnetKJmm, 0, 3)}%"></i><span style="left:8%">low</span><span style="left:92%">high</span></div>`;
    const cards = {
      hard: pc(hl, ic("indent"), "HAZ hardness", hl === "ok" ? "OK" : hl === "wa" ? "Watch" : "Too hard", `${isFinite(HV) ? Math.round(HV) : "–"} <small>HV in the coarse-grained HAZ</small>`, `${HV > HV_LIM ? "Harder than the 350 HV guide: the HAZ is crack-prone." : HV > 300 ? "Close to the 350 HV guide." : "Comfortably below the 350 HV guide."}`, `${hvBar}From the predicted ${gl("martensite", "martensite")}/${gl("bainite", "bainite")}/${gl("ferrite", "ferrite")} mix and Maynier's equations [16]; guide [17].`, ["preheat", "slower travel", "more current"]),
      crack: pc(crack[0], ic("crack"), "Cold-cracking risk", crack[1], "", `Needs all three: a hard HAZ (${isFinite(HV) ? Math.round(HV) + " HV" : "–"}), ${gl("hydrogen", "hydrogen")} and tensile stress. Remove one and it does not happen.`, `${p.name.split(" ")[0]} hydrogen level: ${H2[p.id]}. Restraint is not modelled.`, ["preheat", "low-hydrogen consumables", "slower cooling"]),
      tough: pc(tough[0], ic("charpy"), "HAZ toughness", tough[1], `${sig(r.t85, 2)} <small>s cooling time t₈/₅</small>`, r.t85 < tMin ? "Cools too fast: the coarse band turns hard and brittle." : r.t85 > tMax ? "Cools too slowly: grains grow and toughness drops." : "Inside your cooling window: fine products, good toughness.", `${tBar}Coarse-grained band ${sig(r.zones.cg, 2)} mm (${fmt(cgShare * 100, 0)} % of the HAZ): the zone with the lowest toughness.`, ["heat input", "preheat"]),
      str: pc(soft[0], ic("strength"), "Strength in the HAZ", soft[1], "", soft[0] === "wa" ? "Slow cooling can leave a softer band than the plate, mainly in quenched-and-tempered steels." : `The HAZ is about as hard as or harder than the plate (≈ ${Math.round(base)} HV), so it should not limit strength.`, "", ["lower heat input"]),
      pen: pc("nt", ic("bead"), "Penetration and bead", r.model === "thick" ? `${fmt(((r.model === "thick" ? r.radii.Tm : s.g) / s.g) * 100, 0)} % of plate` : "Full thickness", `${sig(r.fzWidth, 2)} <small>mm wide fusion zone${r.model === "thick" ? ` · ${sig(r.radii.Tm, 2)} mm deep` : ""}</small>`, `Size of the melted zone (${gl("fz", "fusion zone")}).`, "Rosenthal treats the arc as a point, so the real bead shape near the arc differs.", ["current", "travel speed"]),
      dist: pc("nt", ic("distort"), "Distortion and residual stress", "Relative guide", `${sig(s.HnetKJmm, 2)} <small>kJ/mm heat input</small>`, "More heat per mm melts and shrinks more metal: more bending and more locked-in stress.", `${Qb}A relative indicator, not a stress calculation.`, ["faster travel", "less current", "smaller passes"]),
      prod: pc("nt", ic("clock"), "Productivity", p.name.split(" ")[0], `${sig(s.v * 6, 3)} <small>cm/min · ${sig(1000 / s.v / 60, 2)} min per metre</small>`, "Faster travel saves time but cuts heat input, which shortens t₈/₅.", `The “What do you want?” tab finds the fastest setting that still passes.`, ["travel speed"]),
      cool: pc("nt", ic("thermo"), "Cooling rate", `${Math.round(h ? h.Vr / 3600 : NaN)} °C/s at 700 °C`, `${sig(r.cr550, 3)} <small>°C/s at 550 °C</small>`, "How fast the weld centre cools; it decides what the austenite turns into.", `The 700 °C rate feeds the hardness estimate; ${gl("t85", "t₈/₅")} summarises it.`, ["preheat", "heat input"]),
    };
    const tones = [hl, crack[0], tough[0], soft[0]], cnt = (t) => tones.filter((x) => x === t).length;
    const worst = hl === "er" || crack[0] === "er" || tough[0] === "er" ? "er" : tones.includes("wa") ? "wa" : "ok";
    const headline = worst === "ok" ? "Sound joint expected with these settings." : worst === "wa" ? "Acceptable, but some properties need attention." : "Not acceptable as it stands: change the settings or add preheat.";
    $("propGrid").innerHTML = `<div class="pSum"><b>${headline}</b><span class="pills">${cnt("ok") ? `<span class="ok">✓ ${cnt("ok")} OK</span>` : ""}${cnt("wa") ? `<span class="wa">! ${cnt("wa")} watch</span>` : ""}${cnt("er") ? `<span class="er">✗ ${cnt("er")} fail</span>` : ""}<span class="nt">${4} context cards</span></span></div>
      <div class="pGroup"><h4>${ic("shield")} Will it crack? <small>safety: hardness and hydrogen cracking</small></h4><div class="pGrid">${cards.hard}${cards.crack}</div></div>
      <div class="pGroup"><h4>${ic("strength")} Will it perform? <small>service: toughness and strength of the HAZ</small></h4><div class="pGrid">${cards.tough}${cards.str}</div></div>
      <div class="pGroup"><h4>${ic("ruler")} Shape, distortion and output <small>context: geometry, cooling and productivity</small></h4><div class="pGrid">${cards.pen}${cards.dist}${cards.cool}${cards.prod}</div></div>`;
  };
  if ($("propGrid")) $("propGrid").style.display = "block";

  // ---- "How to read this graph" for every graph ----
  const READ = {
    miniFeC: ["Where your steel sits on the iron–carbon phase diagram.", "Across: carbon content (%). Up: temperature (°C). Grey dashed lines are plain carbon steel; plum solid lines are shifted by your alloying. The dark vertical line is your steel.", "Where your line crosses A₁ and A₃ are the temperatures at which the HAZ starts to change and becomes fully austenitic. Those two numbers set the HAZ zone boundaries.", "It is an equilibrium diagram; the fast heating of welding raises the real Ac₁ and Ac₃ a little."],
    plateCv: ["The weld being made, seen from the chosen views (top, side, 3-D or cut-away). Colour is temperature.", "Read colours against the colour key. The arc is the bright spot; the hot ‘comet tail’ trails behind it because the plate cools after the arc passes. Labelled contours mark the melting point (fusion boundary) and A₁ (HAZ edge).", "The width between the contours is the fusion zone and HAZ. A longer tail means slower cooling.", "Within a millimetre or two of the arc the point-source model overestimates temperature; the shape there is indicative."],
    secCv: ["A cross-section through the weld at the thermocouple position, as you would see it after cutting and etching.", "Each colour band is a zone: fusion zone, coarse-grained, fine-grained and intercritical HAZ, then base metal. Letters A–D mark the section corners; O is the weld centre-line.", "The band widths are the predicted zone widths in mm, to scale. A wide coarse-grained band is the least tough region.", "Thick plate gives a half-moon shape; thin plate gives zones through the full thickness."],
    mapCv: ["A top-view temperature map around the moving arc, with the fusion zone and HAZ outlines.", "Across: distance along the weld from the arc (negative = behind it). Up: distance across the weld. Contours join points of equal temperature.", "The widest point of each contour gives the fusion-zone and HAZ widths printed on the map.", "Steady-state (quasi-stationary) solution: weld starts and ends are not represented."],
    tpCv: ["The hottest temperature each point reaches, against its distance from the weld centre-line.", "Follow the curve from left (centre) to right (base metal). Horizontal lines are Tm, 1100 °C, A₃ and A₁; where the curve crosses each line is a zone boundary.", "The distance between crossings is each zone's width. A steep curve means narrow zones; a flat curve means wide ones.", "A point only reaches its peak once; what it turns into depends on this peak and on the cooling that follows."],
    fecCv: ["The iron–carbon diagram with your steel and the temperature bands that define the HAZ zones.", "Your steel is the vertical line. Each coloured band is a range of peak temperature: coarse-grained (above 1100 °C), fine-grained (A₃–1100 °C), intercritical (A₁–A₃).", "It tells which phases each zone passes through when heated, which explains the microstructures in the Microstructure tab.", "Equilibrium lines; alloy shifts are from Andrews' formulas."],
    cycCv: ["Thermal cycles: temperature against time at several distances from the weld centre, plus the live thermocouple trace.", "Closer points heat faster, peak higher and peak earlier. The shaded band is 800–500 °C; the time each curve spends inside it is its t₈/₅.", "t₈/₅ is the single number that decides the HAZ microstructure: short = hard, long = soft but coarse.", "Curves for points inside the fusion zone exceed the melting point; the model is a point source and is least accurate there."],
    t85Cv: ["How the cooling time t₈/₅ changes with preheat, for your current heat input.", "Across: preheat temperature. Up: t₈/₅ in seconds. The green band is your target window; the marker is your current setting.", "Read the preheat where the curve enters the green band: that is the minimum preheat to slow cooling enough.", "The 2-D or 3-D EN 1011-2 formula is used depending on plate thickness, so the curve can change slope when you change plate."],
    tttCv: ["A TTT (time–temperature–transformation) diagram for your steel, with the weld's cooling curves laid over it.", "Across: time on a log scale. Up: temperature. C-shaped curves show when ferrite, pearlite and bainite start forming; the Mₛ line is where martensite starts. Cooling curves run from the top left downwards.", "Where a cooling curve crosses the C-curves tells which products form. Missing the noses on the left means martensite: hard. Crossing them means softer ferrite and pearlite.", "TTT curves are for constant temperature; the cooling result uses the additivity rule (Scheil) and the Li et al. 1998 model, so treat fractions as estimates."],
    phCv: ["Predicted phase fractions in the coarse- and fine-grained HAZ after cooling.", "Each bar is one zone; segments show the share of ferrite, pearlite, bainite and martensite.", "More martensite means harder and more crack-prone; more ferrite and pearlite means softer and tougher.", "Model estimate from the TTT kinetics; confirm with hardness testing on a real weld."],
    ternCv: ["A corner of the Fe–C–M composition triangle showing where common steels and yours sit.", "Moving towards the C corner means more carbon; towards M, more alloying (Mn, Cr, Mo, Ni). Each dot is a steel.", "Steels further from the Fe corner harden more easily, so their HAZ is harder for the same cooling.", "A visual comparison, not a phase diagram."],
    swCv: ["What happens to HAZ width and t₈/₅ when you change one variable and keep the rest fixed.", "Across: the variable you chose. The two curves show HAZ width and t₈/₅. A grey band marks where the model switches between thick and thin plate. The exponent tells how strongly each output responds.", "A steep curve means that variable is a strong lever; a flat one means it barely matters.", "The curves may jump at the thick/thin switch: that is the two-model method, not a physical step."],
    runCv: ["Side-by-side runs, each drawn to scale as its HAZ make-up.", "Each row is a run; segments show coarse-grained, fine-grained and intercritical widths.", "Compare which setting gives the narrowest coarse-grained band (best toughness) or the narrowest HAZ overall.", "Widths are one side of the weld."],
    imgCv: ["Your macrograph with the measurements and the model's predicted edges.", "Blue line = scale; purple = your fusion zone; orange = your HAZ; dashed indigo lines = where the model puts the fusion-zone and HAZ edges.", "If the dashed lines sit on your marks, the model agrees with the real weld. Gaps show how far off it is.", "Clicks on a blurred etch edge can easily be off by 0.1–0.2 mm; use the magnifier."],
    optCv: ["The process window: every current–speed pair, coloured by whether it passes your limits.", "Across: travel speed. Up: current. Green cells pass; others are coloured by the limit they fail (cools too fast, too slow, HAZ too wide). Dashed lines are constant heat input. ★ = fastest passing setting, ○ = yours.", "Pick a setting in the green region; moving along a dashed line keeps the heat input (and t₈/₅) the same while changing productivity.", "Limits come from step 1; the grid has finite resolution, so check the chosen point on the bench."],
  };
  const READNOW = {
    mapCv: () => `Right now: fusion zone ${sig(S.res.fzWidth, 3)} mm wide, HAZ ${sig(S.res.haz, 3)} mm on each side (${S.res.model} plate).`,
    secCv: () => `Right now: coarse-grained ${sig(S.res.zones.cg, 2)} mm, fine-grained ${sig(S.res.zones.fg, 2)} mm, intercritical ${sig(S.res.zones.ic, 2)} mm.`,
    cycCv: () => `Right now: t₈/₅ = ${sig(S.res.t85, 3)} s at ${S.res.s.T0} °C preheat.`,
    t85Cv: () => `Right now: t₈/₅ = ${sig(S.res.t85, 3)} s; target ${num($("tMin").value)}–${num($("tMax").value)} s.`,
    tpCv: () => `Right now: HAZ = ${sig(S.res.haz, 3)} mm from the fusion line to the A₁ crossing.`,
  };
  function placeGuides() {
    Object.entries(READ).forEach(([id, [what, how, tells, watch]]) => {
      const cv = $(id); if (!cv || cv.dataset.hrd) return; cv.dataset.hrd = 1;
      let host = cv.closest(".plotWrap") || cv.parentElement; if (id === "plateCv") host = cv.closest(".viewer") || host.parentElement || host;
      const d = document.createElement("details"); d.className = "howRead"; d.dataset.for = id;
      d.innerHTML = `<summary>${ic("open")} How to read this graph</summary><div class="hrGrid"><div><h5>What it shows</h5>${what}</div><div><h5>How to read it</h5>${how}</div><div><h5>What it tells you</h5>${tells}</div><div><h5>Keep in mind</h5>${watch}</div></div><div class="hrNow" hidden></div>`;
      host.insertAdjacentElement("afterend", d);
    });
  }
  function updateGuides() { if (!S.res) return; document.querySelectorAll("details.howRead").forEach((d) => { const f = READNOW[d.dataset.for], el = d.querySelector(".hrNow"); if (f && el) { try { el.textContent = f(); el.hidden = false; } catch (e) { el.hidden = true; } } }); }
  placeGuides();
  const _renderAll16 = renderAll; renderAll = function () { _renderAll16(); updateGuides(); };

  // ===================== v17: weld plays once then cools, realistic details, glossary with categories and sketches =====================
  // ---- play once: the arc crosses the plate, the plate cools, then the animation stops with a replay button ----
  A.done = false;
  const _restartV17 = restartWeld;
  restartWeld = function () { _restartV17(); A.done = false; A.playing = true; const ov = $("replayOv"); if (ov) ov.hidden = true; const pb = $("playBtn"); if (pb) { pb.textContent = "❚❚ Pause"; pb.setAttribute("aria-pressed", "true"); } };
  function finishWeld() {
    A.done = true; A.playing = false; const s = S.res.s, last = A.rec.length ? A.rec[A.rec.length - 1].T : s.T0, pk = A.rec.length ? Math.max(...A.rec.map((p) => p.T)) : s.T0;
    $("replayTxt").textContent = `Thermocouple: peak ${Math.round(pk)} °C, now ${Math.round(last)} °C and falling: well past the 500 °C end of t₈/₅, so the microstructure is fixed.`; $("replayOv").hidden = false;
    $("playBtn").textContent = "↻ Replay"; $("playBtn").setAttribute("aria-pressed", "false");
  }
  // stop once the arc has left the plate and the probe has cooled close to the starting temperature (or the glow has left the plate)
  setInterval(() => {
    if (!S.res || !A.geo || !A.playing || A.done) return; const s = S.res.s, T = A.rec.length ? A.rec[A.rec.length - 1].T : s.T0, pk = A.rec.length ? Math.max(...A.rec.map((p) => p.T)) : s.T0;
    const past = A.xs > A.geo.Lp, cooled = pk > s.T0 + 20 && T < s.T0 + Math.max(40, 0.12 * (pk - s.T0)), glowGone = A.xs > A.geo.Lp + (A.fieldImg ? A.fieldImg.back : 0) * 0.85;
    if (past && (cooled || glowGone)) finishWeld();
  }, 200);
  $("replayBtn").addEventListener("click", () => restartWeld());
  $("playBtn").addEventListener("click", (e) => { if (A.done) { e.stopImmediatePropagation(); restartWeld(); } }, true);

  // ---- realism on the top and 3-D views: heat tint, slag or flux, shielding gas, filler wire, sparks ----
  const TINT = [[650, "#2f3a55"], [480, "#3d5c9a"], [370, "#6a4f9a"], [300, "#7b4f37"], [240, "#b8924f"]];
  let tintKey = "", tintR = [];
  const _paintTopV17 = paintTop;
  paintTop = function (g, w, h, half, pad) {
    const o = _paintTopV17(g, w, h, half, pad), r = S.res, G = A.geo, s = r.s, id = PROC().id;
    const key = [s.HnetKJmm, s.T0, s.g, r.model].join("|"); if (key !== tintKey) { tintKey = key; tintR = TINT.map(([T, c]) => { try { return [W.distanceAt(s, r.model, T) * 1000, c, T]; } catch (e) { return [NaN, c, T]; } }).filter(([d]) => isFinite(d) && d > r.radii.A1); }
    const cool = Math.min(G.Lp, A.xs - G.half * 1.2); if (cool <= 0) return o;
    const { X, Y, yc } = o; g.save(); g.beginPath(); g.rect(X(0), pad, X(cool) - X(0), h - 2 * pad); g.clip();
    // heat-tint (temper) colours on the plate surface beside the HAZ: oxide films from straw to blue
    tintR.slice().reverse().forEach(([d, c]) => { g.fillStyle = c; g.globalAlpha = 0.33; const y0 = Y(d / 1000), y1 = half ? yc : Y(-d / 1000), yA = Y(r.radii.A1 / 1000), yB = half ? yc : Y(-r.radii.A1 / 1000); g.fillRect(X(0), y0, X(cool) - X(0), yA - y0); if (!half) g.fillRect(X(0), yB, X(cool) - X(0), y1 - yB); });
    g.globalAlpha = 1;
    // slag (SMAW, FCAW) or unfused flux (SAW) over the bead behind the arc
    const rb = Math.abs(Y(r.radii.Tm / 1000) - yc);
    if (["smaw", "fcaw", "saw"].includes(id)) { g.fillStyle = id === "saw" ? "rgba(120,104,84,.92)" : "rgba(58,52,46,.9)"; const k = id === "saw" ? 2.2 : 1; g.fillRect(X(0), yc - rb * k, X(cool) - X(0), half ? rb * k : 2 * rb * k); g.fillStyle = "rgba(255,255,255,.07)"; for (let x = 0; x < cool; x += G.half * 0.11) g.fillRect(X(x), yc - rb * k, 1, half ? rb * k : 2 * rb * k); }
    g.restore();
    return o;
  };
  const _torchV17 = drawTorchTop;
  drawTorchTop = function (g, X, yc) {
    _torchV17(g, X, yc); if (!A.geo || A.xs < 0 || A.xs > A.geo.Lp) return; const id = PROC().id, tx = X(A.xs), t = A.tEl;
    if (["gtaw", "gmaw", "paw"].includes(id)) { const gr = g.createRadialGradient(tx, yc, 4, tx, yc, 30); gr.addColorStop(0, "rgba(186,230,253,.35)"); gr.addColorStop(1, "rgba(186,230,253,0)"); g.fillStyle = gr; g.beginPath(); g.arc(tx, yc, 30, 0, 6.283); g.fill(); }
    if (["gmaw", "fcaw", "saw"].includes(id)) { g.strokeStyle = "#d4a24c"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(tx, yc); g.lineTo(tx - 16, yc - 26); g.stroke(); }
    if (id === "smaw") { g.strokeStyle = "#cfc6b8"; g.lineWidth = 6; g.lineCap = "round"; g.beginPath(); g.moveTo(tx, yc); g.lineTo(tx - 20, yc - 22); g.stroke(); g.strokeStyle = "#7d7f86"; g.lineWidth = 2; g.beginPath(); g.moveTo(tx - 20, yc - 22); g.lineTo(tx - 28, yc - 31); g.stroke(); g.lineCap = "butt"; }
    if (["smaw", "gmaw", "fcaw"].includes(id)) { for (let k = 0; k < 10; k++) { const a = (Math.sin(k * 12.9898 + Math.floor(t * 8)) * 43758.5453) % 1, b = (Math.sin(k * 78.233 + Math.floor(t * 8)) * 12345.678) % 1, ang = a * 6.283, d = 8 + Math.abs(b) * 26; g.fillStyle = `rgba(253,${200 + Math.round(Math.abs(b) * 50)},80,${0.9 - Math.abs(b) * 0.5})`; g.beginPath(); g.arc(tx + d * Math.cos(ang), yc + d * Math.sin(ang), 1.4, 0, 6.283); g.fill(); } }
  };

  // ---- glossary: categories, search and small sketches ----
  const SK = {
    ss: `<svg viewBox="0 0 240 110"><path d="M30 95 H225 M30 95 V10" stroke="#555"/><path d="M30 95 L70 30 C 80 24, 92 22, 110 20 C 150 16, 180 22, 205 48" fill="none" stroke="#9c4689" stroke-width="2.2"/><circle cx="70" cy="30" r="3" fill="#1f6f8b"/><text x="74" y="42" font-size="9" fill="#1f6f8b">yield</text><circle cx="140" cy="17" r="3" fill="#b5233f"/><text x="132" y="12" font-size="9" fill="#b5233f">UTS</text><text x="205" y="60" font-size="9" fill="#555">fracture</text><text x="40" y="70" font-size="9" fill="#555" transform="rotate(-58 40 70)">elastic</text><text x="128" y="106" font-size="9" fill="#555">strain ε</text><text x="6" y="55" font-size="9" fill="#555" transform="rotate(-90 12 55)">stress σ</text></svg>`,
    hv: `<svg viewBox="0 0 240 100"><path d="M120 12 L170 50 L120 88 L70 50 Z" fill="#e9e3e8" stroke="#55284b" stroke-width="1.6"/><path d="M70 50 H170 M120 12 V88" stroke="#9c4689" stroke-dasharray="3 3"/><text x="122" y="47" font-size="9" fill="#55284b">d₁</text><text x="124" y="70" font-size="9" fill="#55284b">d₂</text><text x="182" y="40" font-size="10" fill="#1a1d22">HV =</text><text x="182" y="55" font-size="10" fill="#1a1d22">1.854 F / d²</text><text x="8" y="40" font-size="9" fill="#555">diamond</text><text x="8" y="52" font-size="9" fill="#555">indent,</text><text x="8" y="64" font-size="9" fill="#555">seen from above</text></svg>`,
    haz: `<svg viewBox="0 0 240 100"><rect x="0" y="30" width="240" height="70" fill="#cfc9cd"/><path d="M50 30 A70 52 0 0 0 190 30 Z" fill="#c99bbd"/><path d="M66 30 A54 40 0 0 0 174 30 Z" fill="#9c4689"/><path d="M82 30 A38 28 0 0 0 158 30 Z" fill="#6b144a"/><path d="M96 30 A24 17 0 0 0 144 30 Z" fill="#f6b971"/><path d="M96 30 Q120 18 144 30" fill="#f6b971"/><text x="112" y="40" font-size="9" fill="#3b1b30">FZ</text><g font-size="8.5" fill="#1a1d22"><text x="150" y="16">bead</text><text x="2" y="14">CG = coarse grains</text><text x="2" y="24">FG = fine grains · IC = intercritical</text></g><g font-size="8" fill="#fff"><text x="72" y="44">CG</text><text x="56" y="50">FG</text></g><text x="34" y="62" font-size="8" fill="#3b1b30">IC</text><text x="196" y="80" font-size="8.5" fill="#3b1b30">base metal</text></svg>`,
    cyc: `<svg viewBox="0 0 240 100"><path d="M20 90 H230 M20 90 V8" stroke="#555"/><rect x="20" y="30" width="210" height="22" fill="#9c4689" fill-opacity=".14"/><path d="M20 88 C 32 87, 38 12, 48 12 C 60 12, 80 40, 110 52 C 140 62, 180 70, 228 76" fill="none" stroke="#b5233f" stroke-width="2.2"/><path d="M64 30 V58 M106 52 V58 M64 58 H106" stroke="#55284b"/><text x="70" y="68" font-size="9" fill="#55284b">t₈/₅</text><text x="200" y="27" font-size="8.5" fill="#55284b">800 °C</text><text x="200" y="61" font-size="8.5" fill="#55284b">500 °C</text><text x="52" y="10" font-size="8.5" fill="#555">peak</text><text x="200" y="99" font-size="9" fill="#555">time</text></svg>`,
    rs: `<svg viewBox="0 0 240 100"><path d="M10 55 H230" stroke="#555"/><path d="M120 8 V96" stroke="#bbb" stroke-dasharray="3 3"/><path d="M10 62 C 60 64, 85 66, 98 40 C 106 22, 134 22, 142 40 C 155 66, 180 64, 230 62" fill="none" stroke="#9c4689" stroke-width="2.2"/><text x="124" y="18" font-size="9" fill="#b5233f">tension in the weld</text><text x="150" y="80" font-size="9" fill="#1f6f8b">compression further out</text><text x="102" y="99" font-size="8.5" fill="#555">weld centre</text></svg>`,
  };
  const GLX = [
    ["Welding and the process", [
      ["heatinput"], ["k"], ["powerdensity"], ["keyhole"],
      ["bead", "Weld bead and ripples", "The line of solidified weld metal. The curved ripples on top are the edges of the pool, frozen one after another as the arc moved."],
      ["penetration", "Penetration", "How deep the fusion zone reaches into the plate. Full penetration: through the whole thickness."],
      ["filler", "Filler metal", "Wire or rod melted into the joint (MIG/MAG, SMAW, SAW). TIG and plasma can weld without it (autogenous)."],
      ["shielding", "Shielding gas", "Argon, CO₂ or mixtures blown over the pool so air cannot reach it (TIG, MIG/MAG)."],
      ["slag", "Slag and flux", "Molten flux from the electrode coating or the SAW powder floats on the pool, protects it and freezes into a crust that is chipped off."],
    ]],
    ["Heat and temperature", [
      ["rosenthal"], ["thickthin"], ["dt"], ["peclet"],
      ["isotherm", "Isotherm", "A line joining points at the same temperature. The melting-point isotherm is the fusion boundary; the A₁ isotherm is the HAZ edge."],
      ["peak", "Peak temperature", "The highest temperature a point reaches as the arc passes. It decides which HAZ zone the point becomes."],
      ["cycle", "Thermal cycle", "Temperature against time at one point: a fast rise to the peak, then cooling. The time spent between 800 and 500 °C is t₈/₅.", SK.cyc],
      ["t85"], ["coolrate", "Cooling rate", "How many degrees per second the metal loses, usually quoted at 700 or 550 °C. Faster cooling gives harder products."],
      ["tint", "Heat tint", "Thin oxide film on the surface beside the weld: straw, brown, purple, then blue as the peak temperature rises. A visual record of how hot the surface got."],
    ]],
    ["Zones of a weld", [
      ["fz"], ["haz", null, null, SK.haz], ["cghaz"], ["fghaz"], ["ichaz"],
      ["fusionline", "Fusion line", "The boundary between metal that melted and metal that did not. HAZ widths are measured from here."],
      ["macro", "Macrograph and etching", "A polished cross-section, etched with acid (e.g. 2 % nital) so the zones show up in different shades. Used to measure fusion-zone and HAZ widths."],
    ]],
    ["Steel: phases and diagrams", [
      ["austenite"], ["ferrite"], ["pearlite"], ["bainite"], ["martensite"],
      ["retained", "Retained austenite", "Austenite that did not transform on cooling, kept at room temperature because carbon lowered its Mₛ. Can turn to martensite later under stress."],
      ["eutectoid"], ["lever"], ["ttt"], ["ac"], ["ae"], ["ms"], ["bs"], ["hardenability"], ["ce"], ["pcm"], ["km"],
      ["grain", "Grain size (ASTM G)", "Steel is made of crystals called grains. A higher ASTM number means smaller grains (G 8 ≈ 22 µm). Smaller grains: stronger and tougher."],
    ]],
    ["Properties and testing", [
      ["hv", "Hardness HV (Vickers)", "Resistance to indentation. A diamond pyramid is pressed in with force F; the indent diagonal d gives HV = 1.854 F/d² (F in kgf, d in mm). Base steel ≈ 150–200 HV, martensite 400–700 HV.", SK.hv],
      ["hv350", "350 HV guide", "A common limit for the HAZ: harder than this, the risk of hydrogen cracking rises sharply."],
      ["stress", "Stress σ", "Force per unit area inside a material, in MPa (N/mm²). Tension pulls, compression squeezes."],
      ["strain", "Strain ε", "How much a material stretches relative to its length (ΔL/L), often in %. Elastic strain springs back; plastic strain stays."],
      ["sscurve", "Stress–strain curve", "Stress against strain in a tensile test. The straight start is elastic; yield is where permanent stretching begins; the peak is the ultimate tensile strength (UTS).", SK.ss],
      ["yield", "Yield strength", "Stress at which permanent (plastic) deformation starts. Design loads stay below it."],
      ["uts", "Tensile strength (UTS)", "The highest stress the material carries before it necks and breaks."],
      ["ductility", "Ductility", "How much a material stretches before breaking (elongation %). Martensite has little; ferrite has a lot."],
      ["toughness", "Toughness and Charpy test", "Energy a material absorbs before fracturing, measured by striking a notched bar (Charpy, in J). Coarse grains and martensite lower it."],
      ["residual", "Residual stress", "Stress locked in after welding because the hot weld shrank while the cold plate held it. Tension in and near the weld, balanced by compression further out.", SK.rs],
      ["distortion", "Distortion", "Bending, angular change or shrinkage of the part caused by uneven expansion and shrinkage during welding. Grows with heat input."],
      ["coldcrack", "Hydrogen (cold) cracking", "Cracks in the HAZ that appear hours after welding. Needs a hard HAZ, hydrogen and tensile stress together."],
      ["hydrogen"], ["hallpetch"],
    ]],
    ["Treatments", [
      ["preheat"], ["pwht"],
      ["temper", "Tempering", "Reheating hardened steel below A₁ so martensite softens and becomes tougher."],
    ]],
  ];
  const GOLD = Object.fromEntries(GLOSS.map(([k, t, d]) => [k, [t, d]]));
  function renderGlossary() {
    const q = ($("glSearch").value || "").trim().toLowerCase(); let n = 0;
    $("glossList").innerHTML = GLX.map(([cat, items]) => {
      const html = items.map(([k, t, d, svg]) => { const o = GOLD[k] || []; t = t || o[0]; d = d || o[1]; if (!t) return ""; const plain = (t + " " + d).replace(/<[^>]+>/g, "").toLowerCase(); if (q && !plain.includes(q)) return ""; n++; return `<dl class="glItem"><dt id="g-${k}">${t}</dt><dd>${d}${svg ? svg : ""}</dd></dl>`; }).join("");
      return html ? `<div class="glCat"><h4>${cat}</h4><div class="glGrid">${html}</div></div>` : "";
    }).join("") || `<p class="small muted">No term matches “${esc(q)}”.</p>`;
    $("glCount").textContent = `${n} terms`;
  }
  $("glSearch").addEventListener("input", renderGlossary);
  document.addEventListener("click", (e) => { if (e.target.closest && e.target.closest("[data-gloss]")) { const g = $("glossary"); g.open = true; g.scrollIntoView({ behavior: "smooth", block: "start" }); setTimeout(() => $("glSearch").focus({ preventScroll: true }), 500); } });
  renderGlossary();

  // ===================== v18: live status bar, quick scenarios, cycle table, cooling rate at any T, map read-out, ranked window, model comparison =====================
  function riskNow() { const h = S.res ? hardAt({}) : null, HV = h ? h.HV : NaN, t = S.res ? S.res.t85 : NaN, tMin = num($("tMin").value), tMax = num($("tMax").value);
    if (HV > HV_LIM || t < tMin) return ["er", HV > HV_LIM ? `HAZ ${Math.round(HV)} HV: crack risk` : "cools too fast"]; if (HV > 300 || t > tMax) return ["wa", HV > 300 ? `HAZ ${Math.round(HV)} HV: watch` : "cools slowly"]; return ["ok", isFinite(HV) ? `HAZ ${Math.round(HV)} HV: OK` : "OK"]; }
  function renderStatus() {
    const b = $("statusBar"), r = S.res; if (!b) return; if (!r || !S.started) { b.hidden = true; document.body.classList.remove("hasSB"); return; } document.body.classList.add("hasSB");
    const s = r.s, p = PROC(), [tone, txt] = riskNow(); b.hidden = false;
    b.innerHTML = `<span>${p.name.split(" ")[0]} · k <b>${fmt(s.eta, 2)}</b></span><span>Heat input <b>${sig(s.HnetKJmm, 3)}</b> kJ/mm <small>(gross ${sig(s.HnetKJmm / s.eta, 3)})</small></span><span>Model <b>${r.model === "thin" ? "thin plate, 2-D" : "thick plate, 3-D"}</b></span><span>FZ <b>${sig(r.fzWidth, 3)}</b> mm</span><span>HAZ <b>${sig(r.haz, 3)}</b> mm</span><span>t₈/₅ <b>${sig(r.t85, 3)}</b> s</span><span class="sbR ${tone}">${tone === "ok" ? "✓" : tone === "wa" ? "!" : "✗"} ${txt}</span>`;
  }
  // quick scenarios: one click sets a complete, typical job
  const SCEN = [
    { t: "Default TIG", sub: "6 mm, mild steel", proc: "gtaw", grade: "g1018", k: { eta: 0.6, V: 12, I: 150, v: 2, g: 6, T0: 25 } },
    { t: "Thick plate + preheat", sub: "SMAW, 25 mm, 4140, 150 °C", proc: "smaw", grade: "g4140", k: { eta: 0.8, V: 24, I: 180, v: 3, g: 25, T0: 150 } },
    { t: "Thin sheet", sub: "TIG, 2 mm, mild steel", proc: "gtaw", grade: "g1018", k: { eta: 0.6, V: 11, I: 90, v: 3, g: 2, T0: 25 } },
    { t: "Heavy SAW", sub: "40 mm, S355-type, 3 kJ/mm", proc: "saw", grade: "g1524", k: { eta: 1.0, V: 32, I: 600, v: 6.4, g: 40, T0: 100 } },
  ];
  $("scenRow").innerHTML = `<span class="lab">Quick start:</span>` + SCEN.map((c, i) => `<button type="button" data-scen="${i}" title="${c.sub}"><b>${c.t}</b> · ${c.sub}</button>`).join("") + W.PRACTICE.filter((c) => ["P2", "M10"].includes(c.id)).map((c) => `<button type="button" data-prac="${c.id}" title="${c.src}"><b>Case ${c.id}</b> · ${c.proc}</button>`).join("");
  $("scenRow").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    busy("Loading the scenario…", () => {
      if (b.dataset.scen) { const c = SCEN[+b.dataset.scen]; setProc(c.proc); const gc = $("gradeCards") && $("gradeCards").querySelector(`[data-g="${c.grade}"]`); if (gc) gc.click(); Object.entries(c.k).forEach(([k, v]) => setKnob(k, v)); }
      else { const pc = W.PRACTICE.find((x) => x.id === b.dataset.prac); setProc("custom"); const p = pc.p; [["eta", p.eta], ["V", p.V], ["I", p.I], ["v", p.v], ["g", p.g], ["T0", p.T0], ["k", p.k], ["rhoC", p.rhoC / 1e6], ["Tm", p.Tm], ["A1", p.A1], ["A3", p.A3]].forEach(([k, x]) => setKnob(k, x)); setComp(null); $("useChem").checked = false; }
      recompute();
    });
  });
  // thermal-cycle table at chosen distances
  function renderCycTable() {
    const r = S.res, el = $("cycTbl"); if (!r || !el) return; const s = r.s;
    let ds = ($("cycD").value || "").split(/[,;\s]+/).map(Number).filter((x) => x > 0 && x < 200);
    if (!ds.length) ds = [r.radii.Tm * 0.5, r.radii.Tm, r.radii.CG, r.radii.A3, r.radii.A1, r.radii.A1 * 1.5];
    const tEnd = Math.max(60, r.t85 * 8);
    const rows = ds.slice(0, 8).map((d) => { const pk = W.peakT(s, r.model, d / 1000), Tp = pk.Tp, cyc = W.thermalCycle(s, r.model, d, -tEnd * 0.05, tEnd, 3000); let iMax = 0; cyc.forEach((p, i) => { if (p.T > cyc[iMax].T) iMax = i; }); const t85 = Tp > 800 ? W.cycleT85(cyc) : NaN, z = W.zoneOf(Tp, s); return { d, Tp, tp: cyc[iMax].t, z, t85 }; });
    el.innerHTML = `<thead><tr><th class="n">Distance (mm)</th><th class="n">Peak (°C)</th><th class="n">Time of peak (s)</th><th>Ends up as</th><th class="n">Local t₈/₅ (s)</th></tr></thead><tbody>${rows.map((x) => `<tr><td class="n">${sig(x.d, 3)}</td><td class="n">${x.Tp > s.Tm ? `> ${s.Tm} (melts)` : Math.round(x.Tp)}</td><td class="n">${sig(x.tp, 2)}</td><td><span class="zoneChip" style="background:${ZCOL[x.z]};color:${x.z === "sc" ? "#414852" : "#fff"}">${ZNAME[x.z]}</span></td><td class="n">${isFinite(x.t85) ? sig(x.t85, 3) : "– (never above 800 °C)"}</td></tr>`).join("")}</tbody>`;
  }
  $("cycD").addEventListener("change", renderCycTable); $("cycAuto").addEventListener("click", () => { $("cycD").value = ""; renderCycTable(); });
  // cooling rate at any temperature
  function renderCR() { const r = S.res; if (!r) return; const T = num($("crT").value); if (!(T > r.s.T0 + 10)) { $("crOut").textContent = "–"; return; } const cr = W.coolingRate(r.s, r.model, T); $("crOut").innerHTML = `${sig(cr, 3)} °C/s`; $("crNote").textContent = `centreline, ${r.model}-plate Rosenthal; = ${sig(cr * 3600, 3)} °C/h (the unit in Maynier's hardness equations)`; }
  $("crT").addEventListener("input", renderCR);
  // temperature read-out on the isotherm map
  $("mapCv").addEventListener("mousemove", (e) => { const G = S.mapGeo, r = S.res, tip = $("mapTip"); if (!G || !r) return; const rc = $("mapCv").getBoundingClientRect(), mx = e.clientX - rc.left, my = e.clientY - rc.top; if (mx < G.L || mx > G.L + G.pw || my < G.T || my > G.T + G.ph) { tip.hidden = true; return; }
    const xi = -G.behind + ((mx - G.L) / G.pw) * (G.ahead + G.behind), y = G.half - ((my - G.T) / G.ph) * 2 * G.half, T = W.field(r.s, r.model)(xi, y);
    tip.hidden = false; tip.textContent = `${T > r.s.Tm ? "> " + r.s.Tm : Math.round(T)} °C · ξ ${sig(xi * 1000, 3)} mm, y ${sig(y * 1000, 3)} mm`; const box = $("mapCv").offsetLeft; tip.style.left = `${box + mx + 12}px`; tip.style.top = `${$("mapCv").offsetTop + my - 10}px`; });
  $("mapCv").addEventListener("mouseleave", () => { $("mapTip").hidden = true; });
  // ranked process-window table with CSV download
  const _rS6v18 = renderS6;
  renderS6 = function (force) {
    _rS6v18(force); if (!S.opt || !S.opt.win || !S.res) return; const { win, lim } = S.opt, mid = (lim.tMin + lim.tMax) / 2, r = S.res;
    const pass = win.cells.filter((c) => c.ok).map((c) => ({ ...c, err: c.t85 - mid })).sort((a, b) => b.v - a.v || Math.abs(a.err) - Math.abs(b.err)).slice(0, 10);
    const rows = pass.map((c, i) => `<tr class="${i === 0 ? "best" : ""}"><td>${i + 1}${i === 0 ? " ★" : ""}</td><td class="n">${Math.round(c.I)}</td><td class="n">${sig(c.v, 3)}</td><td class="n">${sig(c.Q, 3)}</td><td class="n">${sig(c.fz, 3)}</td><td class="n">${sig(c.haz, 3)}</td><td class="n">${sig(c.t85, 3)}</td><td class="n">${c.err >= 0 ? "+" : ""}${sig(c.err, 2)}</td></tr>`).join("");
    const me = `<tr class="me"><td>yours ○</td><td class="n">${Math.round(r.s.I)}</td><td class="n">${sig(r.s.v, 3)}</td><td class="n">${sig(r.s.HnetKJmm, 3)}</td><td class="n">${sig(r.fzWidth, 3)}</td><td class="n">${sig(r.haz, 3)}</td><td class="n">${sig(r.t85, 3)}</td><td class="n">${r.t85 - mid >= 0 ? "+" : ""}${sig(r.t85 - mid, 2)}</td></tr>`;
    $("optOut").insertAdjacentHTML("beforeend", `<div class="panelBox" style="padding:10px 12px;margin-top:10px"><b>Top passing settings</b> <span class="small muted">fastest first; t₈/₅ error from the window centre (${sig(mid, 3)} s)</span>
      <div class="scroll"><table class="limTbl rankTbl" style="margin-top:6px"><thead><tr><th>#</th><th class="n">I (A)</th><th class="n">v (mm/s)</th><th class="n">Q (kJ/mm)</th><th class="n">FZ (mm)</th><th class="n">HAZ (mm)</th><th class="n">t₈/₅ (s)</th><th class="n">error (s)</th></tr></thead><tbody>${rows || `<tr><td colspan="8">No passing setting: relax a limit or add preheat.</td></tr>`}${me}</tbody></table></div>
      <button class="btn ghost sm" type="button" id="winCsv" style="margin-top:6px">⬇ Download all passing settings (CSV)</button></div>`);
    $("winCsv").onclick = () => { const head = "rank,current_a,speed_mm_s,heat_input_kj_mm,fz_mm,haz_mm,t85_s,t85_error_s\n", all = win.cells.filter((c) => c.ok).map((c) => ({ ...c, err: c.t85 - mid })).sort((a, b) => b.v - a.v || Math.abs(a.err) - Math.abs(b.err)); const body = all.map((c, i) => [i + 1, Math.round(c.I), c.v.toFixed(3), c.Q.toFixed(4), c.fz.toFixed(3), c.haz.toFixed(3), c.t85.toFixed(2), c.err.toFixed(2)].join(",")).join("\n"); const meta = `# WeldTherm process window: ${PROC().name}, ${r.s.V} V, plate ${r.s.g} mm, preheat ${r.s.T0} C; limits t85 ${lim.tMin}-${lim.tMax} s, HAZ <= ${lim.hazMax} mm\n`; const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([meta + head + body], { type: "text/csv" })); a.download = "weldtherm_window.csv"; a.click(); };
  };
  // thick vs thin comparison + raw values
  function renderCmp() {
    const r = S.res, el = $("cmpTbl"); if (!r || !el) return; const th = W.predict(params({ model: "thick" })), tn = W.predict(params({ model: "thin" })), act = r.model;
    const row = (lab, a, b, u, d = 3) => `<tr><td>${lab}</td><td class="n${act === "thick" ? " on" : ""}">${sig(a, d)}</td><td class="n${act === "thin" ? " on" : ""}">${sig(b, d)}</td><td>${u}</td></tr>`;
    el.innerHTML = `<thead><tr><th></th><th class="n">Thick plate (3-D)${act === "thick" ? " · active" : ""}</th><th class="n">Thin plate (2-D)${act === "thin" ? " · active" : ""}</th><th>unit</th></tr></thead><tbody>${row("Fusion-zone width", th.fzWidth, tn.fzWidth, "mm")}${row("HAZ width, one side", th.haz, tn.haz, "mm")}${row("Coarse-grained HAZ", th.zones.cg, tn.zones.cg, "mm")}${row("t₈/₅ (EN 1011-2)", th.t85EN.t3D, th.t85EN.t2D, "s")}${row("t₈/₅ (Rosenthal)", th.t85Ros.thick, th.t85Ros.thin, "s")}${row("Cooling rate, 550 °C", W.coolingRate(r.s, "thick", 550), W.coolingRate(r.s, "thin", 550), "°C/s")}${row("Closed-form HAZ (Poorhaydari)", r.closed.thick, r.closed.thin, "mm")}<tr><td>Why ${act}</td><td colspan="3" class="small">plate ${r.s.g} mm against transition thickness d<sub>t</sub> = ${sig(r.dt, 3)} mm (τ = ${fmt(r.tau, 2)})</td></tr></tbody>`;
    const raw = { inputs: params(), model: r.model, heat_input_kJ_per_mm: r.s.HnetKJmm, gross_heat_input_kJ_per_mm: r.s.HnetKJmm / r.s.eta, fz_width_mm: r.fzWidth, haz_width_mm: r.haz, zones_mm: r.zones, radii_mm: r.radii, t85_s: r.t85, t85_EN: r.t85EN, t85_Rosenthal: r.t85Ros, cooling_rate_550_C_per_s: r.cr550, transition_thickness_mm: r.dt, tau: r.tau, closed_form_haz_mm: r.closed };
    $("rawJson").textContent = JSON.stringify(raw, null, 2);
  }
  $("rawCopy").addEventListener("click", () => { try { navigator.clipboard.writeText($("rawJson").textContent); $("rawCopy").textContent = "Copied ✓"; setTimeout(() => ($("rawCopy").textContent = "Copy"), 1500); } catch (e) {} });
  const _renderAll18 = renderAll; renderAll = function () { _renderAll18(); renderStatus(); renderCycTable(); renderCR(); renderCmp(); };
  const _openStep18 = openStep; openStep = function (n, q) { _openStep18(n, q); renderStatus(); };

  // ===================== v19: compact console, weld passport, standards for the limits, podium, butterfly bars, compact set-up =====================
  // ---- quick start as one dropdown ----
  $("scenRow").className = "scenSel";
  $("scenRow").innerHTML = `<select id="scenPick" aria-label="Load a ready-made job"><option value="">Load a ready-made job…</option><optgroup label="Typical jobs">${SCEN.map((c, i) => `<option value="s${i}">${c.t} · ${c.sub}</option>`).join("")}</optgroup><optgroup label="Published welds">${W.PRACTICE.filter((c) => ["P2", "M10", "MM0", "SAW1"].includes(c.id)).map((c) => `<option value="p${c.id}">${c.id} · ${c.proc}</option>`).join("")}</optgroup></select>`;
  $("scenPick").addEventListener("change", () => { const v = $("scenPick").value; if (!v) return; const fake = document.createElement("button"); if (v[0] === "s") fake.dataset.scen = v.slice(1); else fake.dataset.prac = v.slice(1); $("scenRow").appendChild(fake); fake.click(); fake.remove(); setTimeout(() => ($("scenPick").value = ""), 50); });
  // ---- compact parameter grid: short label, number, − / +, position in the usual range ----
  const KC = [["V", "Voltage", "V"], ["I", "Current", "A"], ["v", "Speed", "mm/s"], ["T0", "Preheat", "°C"], ["g", "Plate", "mm"], ["eta", "Efficiency k", ""]];
  $("kgrid").innerHTML = KC.map(([id, lab, u]) => { const k = KN.find((x) => x.id === id); return `<div class="kc" id="kc_${id}" title="${k.label}: ${k.info.replace(/<[^>]+>/g, "")}"><div class="kl">${lab}<span>${u}</span></div><div class="ki"><button type="button" data-d="-1" aria-label="less ${lab}">−</button><input type="number" id="kcIn_${id}" step="${k.step}" aria-label="${k.label}"><button type="button" data-d="1" aria-label="more ${lab}">+</button></div><div class="kb"><i></i><b></b></div></div>`; }).join("");
  function pushKnob(id, v) { setKnob(id, v); $(id).dispatchEvent(new Event("input", { bubbles: true })); }
  KC.forEach(([id]) => {
    const inp = $("kcIn_" + id), k = KN.find((x) => x.id === id);
    inp.addEventListener("change", () => pushKnob(id, inp.value));
    $("kc_" + id).querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { const st = +k.step * (id === "I" ? 5 : id === "T0" ? 5 : id === "eta" ? 1 : 2); const v = Math.max(+k.min, Math.min(+k.max, +(num($(id).value) + +b.dataset.d * st).toFixed(4))); pushKnob(id, v); }));
  });
  function syncKgrid() {
    const R = PROC_RANGE[S.proc] || PROC_RANGE.custom;
    KC.forEach(([id]) => {
      const k = KN.find((x) => x.id === id), cell = $("kc_" + id), inp = $("kcIn_" + id), v = num($(id).value); if (document.activeElement !== inp) inp.value = $(id).value;
      cell.hidden = id === "eta" && $("f_eta").hidden; const lo = +k.min, hi = +k.max, rg = R[id] || [lo, hi], pos = (x) => Math.max(0, Math.min(100, ((x - lo) / (hi - lo)) * 100));
      cell.querySelector(".kb i").style.cssText = `left:${pos(rg[0])}%;width:${pos(rg[1]) - pos(rg[0])}%`; cell.querySelector(".kb b").style.left = pos(v) + "%"; cell.classList.toggle("out", R[id] ? v < rg[0] || v > rg[1] : false);
      cell.title = `${k.label}${R[id] ? ` · usual for ${PROC().name.split(" ")[0]}: ${rg[0]}–${rg[1]} ${KC.find((c) => c[0] === id)[2]}` : ""}`;
    });
  }
  // ---- weld passport: settings in short form | results as mini gauges (replaces the text status bar) ----
  renderStatus = function () {
    const b = $("statusBar"), r = S.res; if (!b) return; if (!r || !S.started) { b.hidden = true; document.body.classList.remove("hasSB"); return; }
    document.body.classList.add("hasSB"); b.hidden = false; b.className = "passport";
    const s = r.s, p = PROC(), tMin = num($("tMin").value), tMax = num($("tMax").value), hzMax = num($("hazMax").value), [tone, txt] = riskNow(), top = Math.max(tMax * 1.5, r.t85 * 1.15), pos = (x) => Math.max(0, Math.min(100, (x / top) * 100));
    b.innerHTML = `<div class="ppIn" data-go-console title="Edit on the bench"><div class="ppK">Your weld ✎</div><div class="ppV">${p.name.split(" ")[0]} · ${esc(S.grade || "steel not set")} · ${s.g} mm · ${s.V} V · ${Math.round(s.I)} A · ${sig(s.v, 3)} mm/s · ${s.T0} °C</div></div>
      <div class="ppOut"><div class="ppN"><div class="ppK">Heat input</div><b>${sig(s.HnetKJmm, 3)}</b> kJ/mm</div><div class="ppN"><div class="ppK">HAZ</div><b style="color:${r.haz > hzMax ? "#b45309" : "#1a1d22"}">${sig(r.haz, 3)}</b> mm</div>
      <div class="ppG" title="t₈/₅ ${sig(r.t85, 3)} s against your window ${tMin}–${tMax} s"><div class="ppK">t₈/₅ ${sig(r.t85, 3)} s</div><div class="bar"><i style="left:${pos(tMin)}%;width:${pos(tMax) - pos(tMin)}%"></i><b style="left:${pos(r.t85)}%"></b></div></div>
      <span class="ppDot ${tone}" title="${txt}"></span></div>`;
  };
  document.addEventListener("click", (e) => { if (e.target.closest && e.target.closest("[data-go-console]")) { openStep(2); $("console").scrollIntoView({ behavior: "smooth", block: "start" }); } });

  // ---- reference values for the limits (step 1, question 4), worked out for the chosen steel and settings ----
  let stdKey = "", stdVal = null;
  function vForT85(t) { // travel speed that gives a target t8/5 at the current current and voltage (t8/5 falls as speed rises)
    let lo = 0.05, hi = 60; const f = (v) => { const q = W.predict(params({ v })); return q.ok ? q.t85 : NaN; };
    if (!(f(lo) >= t) || !(f(hi) <= t)) return NaN; for (let k = 0; k < 40; k++) { const m = Math.sqrt(lo * hi); if (f(m) > t) lo = m; else hi = m; } return Math.sqrt(lo * hi);
  }
  function computeStd() {
    const r = S.res; if (!r) return null; const key = [JSON.stringify(params()), JSON.stringify(S.comp || null), $("gCG").value].join("|"); if (key === stdKey) return stdVal; stdKey = key;
    // shortest t8/5 that keeps the coarse-grained HAZ at or below 350 HV (Maynier hardness from the predicted phases)
    const HVat = (v) => { const h = hardAt({ v }); return h ? [h.HV, h.q.t85] : [NaN, NaN]; };
    let lo = 0.05, hi = 60, a = HVat(lo), b = HVat(hi), tHard;
    if (!(a[0] <= HV_LIM)) tHard = Infinity; else if (b[0] <= HV_LIM) tHard = 0; else { for (let k = 0; k < 18; k++) { const m = Math.sqrt(lo * hi), x = HVat(m); if (x[0] > HV_LIM) hi = m; else lo = m; } tHard = HVat(lo)[1]; }
    const g = GOALS.find((x) => x.id === S.goal) || GOALS[0], tMinStd = Math.max(g.tMin, isFinite(tHard) ? tHard : g.tMin), tMaxStd = g.tMax;
    const vA = vForT85(tMaxStd), vB = vForT85(tMinStd), hA = isFinite(vA) ? W.predict(params({ v: vA })).haz : NaN, hB = isFinite(vB) ? W.predict(params({ v: vB })).haz : NaN;
    stdVal = { g, tHard, tMinStd, tMaxStd, hA, hB, vA, vB }; return stdVal;
  }
  function renderStd() {
    const el = $("stdRef"); if (!el) return; const x = S.res ? computeStd() : null; if (!x) { el.innerHTML = ""; return; }
    const ce = S.chem ? `CE ${fmt(S.chem.CE, 2)}` : "no chemistry entered", st = esc(S.grade || "this steel"), up = (v, q) => Math.ceil(v / q) * q;
    const hard = x.tHard === Infinity ? `350 HV not met by speed alone: add preheat` : x.tHard === 0 ? "no hardness limit" : `≥ ${sig(x.tHard, 2)} s keeps CGHAZ ≤ ${HV_LIM} HV`;
    const row = (l, v, n) => `<div class="sr"><span>${l}</span><b>${v}</b><small>${n}</small></div>`;
    el.innerHTML = `<h5>${ic("ruler")} Reference for ${st} · ${ce} · ${PROC().name.split(" ")[0]} · ${S.res.s.g} mm · ${S.res.s.T0} °C</h5>
      ${row("Shortest t₈/₅", isFinite(x.tMinStd) ? sig(x.tMinStd, 2) + " s" : "–", `maker min ${x.g.tMin} s [14] · ${hard} [16,17]`)}
      ${row("Longest t₈/₅", x.tMaxStd + " s", `maker max [14] · slower cooling coarsens the HAZ`)}
      ${row("Largest HAZ", isFinite(x.hA) ? sig(x.hA, 2) + " mm" : "–", `at the longest t₈/₅ (${isFinite(x.vA) ? sig(x.vA, 2) : "–"} mm/s); ${isFinite(x.hB) ? sig(x.hB, 2) : "–"} mm at the shortest · no code limit`)}
      <div class="srF"><button class="btn ghost sm" type="button" id="stdUse">Use these values</button><span class="small muted">Follows your steel, process, plate and preheat. Advisory: a WPS is qualified by a PQR.</span></div>`;
    $("stdUse").onclick = () => { if (isFinite(x.tMinStd)) $("tMin").value = up(x.tMinStd, 0.5); $("tMax").value = x.tMaxStd; if (isFinite(x.hA)) $("hazMax").value = up(x.hA, 0.5); S.goalTouched = true; ["tMin", "tMax", "hazMax"].forEach((id) => $(id).dispatchEvent(new Event("input"))); };
  }
  // ---- podium for the process window (replaces the ranked table) ----
  const _rS6v19 = renderS6;
  renderS6 = function (force) {
    _rS6v19(force); if (!S.opt || !S.opt.win || !S.res) return; const box = $("winCsv") && $("winCsv").closest(".panelBox"); if (!box) return; const { win, lim } = S.opt, mid = (lim.tMin + lim.tMax) / 2;
    const pass = win.cells.filter((c) => c.ok).sort((a, b) => b.v - a.v || Math.abs(a.t85 - mid) - Math.abs(b.t85 - mid)), top = pass.slice(0, 3), rest = pass.slice(3, 10), csv = $("winCsv");
    const medal = [ic("medal", 1), ic("medal", 2), ic("medal", 3)], order = [1, 0, 2].filter((i) => top[i]);
    box.innerHTML = `<b>Fastest settings that pass</b> <span class="small muted">${pass.length} pass · window centre ${sig(mid, 3)} s</span>
      ${top.length ? `<div class="podium">${order.map((i) => { const c = top[i]; return `<div class="pod p${i + 1}"><div class="pr">${medal[i]}</div><b>${Math.round(c.I)} A · ${sig(c.v, 3)} mm/s</b><small>${sig(c.Q, 2)} kJ/mm · t₈/₅ ${sig(c.t85, 2)} s (${c.t85 - mid >= 0 ? "+" : ""}${sig(c.t85 - mid, 2)})<br>HAZ ${sig(c.haz, 2)} mm · FZ ${sig(c.fz, 2)} mm</small><button class="btn ghost sm use" type="button" data-podI="${c.I}" data-podv="${c.v}">Put on bench</button></div>`; }).join("")}</div>` : `<p class="small">No passing setting: relax a limit or add preheat.</p>`}
      ${rest.length ? `<details class="mini" style="margin-top:6px"><summary>Next ${rest.length}</summary><ol class="rankMini" start="4">${rest.map((c) => `<li>${Math.round(c.I)} A · ${sig(c.v, 3)} mm/s · t₈/₅ ${sig(c.t85, 2)} s · HAZ ${sig(c.haz, 2)} mm</li>`).join("")}</ol></details>` : ""}`;
    box.appendChild(csv);
    box.querySelectorAll("[data-podI]").forEach((b) => b.addEventListener("click", () => busy("Putting the setting on the bench…", () => { setKnob("I", Math.round(+b.dataset.podi)); setKnob("v", +(+b.dataset.podv).toFixed(2)); S.pub = null; recompute(); })));
  };
  // ---- thick vs thin as butterfly bars (replaces the table) ----
  const _renderCmp19 = renderCmp;
  renderCmp = function () {
    _renderCmp19(); const r = S.res, el = $("cmpTbl"); if (!r || !el) return; const th = W.predict(params({ model: "thick" })), tn = W.predict(params({ model: "thin" })), act = r.model;
    const rows = [["Fusion zone", "mm", th.fzWidth, tn.fzWidth], ["HAZ, one side", "mm", th.haz, tn.haz], ["Coarse-grained HAZ", "mm", th.zones.cg, tn.zones.cg], ["t₈/₅ (EN 1011-2)", "s", th.t85EN.t3D, th.t85EN.t2D], ["Cooling rate at 550 °C", "°C/s", W.coolingRate(r.s, "thick", 550), W.coolingRate(r.s, "thin", 550)]];
    const div = document.createElement("div"); div.className = "bfly";
    div.innerHTML = `<div class="h l">◀ Thick plate, 3-D${act === "thick" ? " · active" : ""}</div><div></div><div class="h r">Thin plate, 2-D${act === "thin" ? " · active" : ""} ▶</div>` + rows.map(([lab, u, a, b]) => { const m = Math.max(a, b) || 1, wa = (a / m) * 78, wb = (b / m) * 78; return `<div class="bl ${act === "thick" ? "on" : ""}"><i style="width:${wa}%"></i><span style="right:calc(${wa}% + 5px)">${sig(a, 3)}</span></div><div class="lab">${lab}<small>${u}</small></div><div class="br ${act === "thin" ? "on" : ""}"><i style="width:${wb}%"></i><span style="left:calc(${wb}% + 5px)">${sig(b, 3)}</span></div>`; }).join("") + `<div style="grid-column:1/-1" class="small muted">Plate ${r.s.g} mm against the transition thickness d<sub>t</sub> = ${sig(r.dt, 3)} mm (τ = ${fmt(r.tau, 2)}), so the ${act}-plate model is active. Real welds in between lie between the two bars.</div>`;
    el.replaceWith(div); div.id = "cmpTbl";
  };
  // ---- compact set-up: answered questions fold to one line with the answer ----
  function setupAnswers() {
    const ans = { 1: PROC().name, 2: S.grade || (S.gradeId === "own" ? "my own steel" : ""), 3: `${$("g").value} mm`, 4: `t₈/₅ ${$("tMin").value}–${$("tMax").value} s · HAZ ≤ ${$("hazMax").value} mm` };
    [1, 2, 3, 4].forEach((n) => { const c = $("sc" + n), sq = c.querySelector(".sq"); let a = sq.querySelector(".sqAns"); if (!a) { a = document.createElement("span"); a.className = "sqAns"; sq.appendChild(a); } a.textContent = c.classList.contains("done") ? ans[n] : ""; a.hidden = !c.classList.contains("done"); });
  }
  document.addEventListener("click", (e) => { const sq = e.target.closest && e.target.closest(".scard.done .sq"); if (sq) sq.parentElement.classList.toggle("open"); });
  const _updateLocks19 = updateLocks; updateLocks = function () { _updateLocks19(); setupAnswers(); renderStd(); };
  const _renderAll19 = renderAll; renderAll = function () { _renderAll19(); syncKgrid(); setupAnswers(); if ($("setup") && !$("setup").classList.contains("closed")) renderStd(); };
  ["tMin", "tMax", "hazMax"].forEach((id) => $(id).addEventListener("input", () => { setupAnswers(); renderStatus(); }));


  // compact grid: show the input warnings right under the cells
  const kgE = document.createElement("div"); kgE.id = "kgErr"; kgE.className = "kgErr"; kgE.setAttribute("role", "alert"); $("kgrid").after(kgE);
  function kgErrSync() { const msgs = []; KC.forEach(([id]) => { const e = $("e_" + id), t = e ? e.textContent.replace(/Not sure\?.*$/, "").trim() : "", bad = !!t && !e.hidden; $("kc_" + id).classList.toggle("bad", bad); if (bad) msgs.push(t); }); kgE.innerHTML = msgs.map((m) => `<div>${esc(m)}</div>`).join(""); kgE.hidden = !msgs.length; }
  KN.forEach((k) => { const el = $(k.id); if (el) el.addEventListener("input", () => setTimeout(kgErrSync, 0)); }); kgErrSync();
  // ===================== v20: interactive scientific figures for the glossary =====================
  const NS = "http://www.w3.org/2000/svg";
  function sv(tag, a, parent) { const e = document.createElementNS(NS, tag); for (const k in a || {}) e.setAttribute(k, a[k]); if (parent) parent.appendChild(e); return e; }
  function stx(parent, x, y, s, a) { const t = sv("text", Object.assign({ x, y, "font-size": 10.5, fill: "#3b3f48" }, a || {}), parent); t.textContent = s; return t; }
  const HEATF = [[0, [20, 11, 52]], [0.25, [101, 21, 110]], [0.5, [188, 55, 84]], [0.7, [237, 105, 37]], [0.87, [251, 180, 26]], [1, [252, 255, 164]]]; // inferno-like
  function heatF(u) { u = Math.max(0, Math.min(1, u)); let i = 1; while (i < HEATF.length - 1 && HEATF[i][0] < u) i++; const [a, ca] = HEATF[i - 1], [b, cb] = HEATF[i], f = (u - a) / (b - a || 1); return ca.map((c, j) => Math.round(c + f * (cb[j] - c))); }
  const rgbF = (c) => `rgb(${c[0]},${c[1]},${c[2]})`;
  function niceTicksF(lo, hi, n) { const span = hi - lo, st0 = span / (n || 5), mag = Math.pow(10, Math.floor(Math.log10(st0))), st = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((m) => m >= st0) || st0; const out = []; for (let v = Math.ceil(lo / st) * st; v <= hi + 1e-9; v += st) out.push(+v.toFixed(10)); return out; }
  // a plot frame with ticks, faint grid and unit labels; returns scales
  function figFrame(svg, o) {
    const { x0, y0, w, h, xr, yr, xl, yl } = o, X = (v) => x0 + ((v - xr[0]) / (xr[1] - xr[0])) * w, Y = (v) => y0 + h - ((v - yr[0]) / (yr[1] - yr[0])) * h, g = sv("g", {}, svg);
    (o.xt || niceTicksF(xr[0], xr[1], o.nx || 5)).forEach((v) => { sv("line", { x1: X(v), x2: X(v), y1: y0, y2: y0 + h, stroke: "#ece8ec" }, g); sv("line", { x1: X(v), x2: X(v), y1: y0 + h, y2: y0 + h + 4, stroke: "#6b6f78" }, g); stx(g, X(v), y0 + h + 14, (o.xf || String)(v), { "text-anchor": "middle", "font-size": 9.5, fill: "#5b5f68" }); });
    (o.yt || niceTicksF(yr[0], yr[1], o.ny || 4)).forEach((v) => { sv("line", { x1: x0, x2: x0 + w, y1: Y(v), y2: Y(v), stroke: "#ece8ec" }, g); sv("line", { x1: x0 - 4, x2: x0, y1: Y(v), y2: Y(v), stroke: "#6b6f78" }, g); stx(g, x0 - 6, Y(v) + 3, (o.yf || String)(v), { "text-anchor": "end", "font-size": 9.5, fill: "#5b5f68" }); });
    sv("path", { d: `M${x0} ${y0} V${y0 + h} H${x0 + w}`, stroke: "#3b3f48", fill: "none", "stroke-width": 1.2 }, g);
    stx(g, x0 + w / 2, y0 + h + 28, xl, { "text-anchor": "middle", "font-size": 10.5, fill: "#1a1d22" });
    stx(g, 0, 0, yl, { transform: `translate(${x0 - 36},${y0 + h / 2}) rotate(-90)`, "text-anchor": "middle", "font-size": 10.5, fill: "#1a1d22" });
    return { X, Y, g };
  }
  const pathOfF = (pts, X, Y) => pts.map((p, i) => `${i ? "L" : "M"}${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)}`).join("");
  function figShell(el, vb, cap) { el.innerHTML = `<div class="figBox"><svg viewBox="0 0 ${vb[0]} ${vb[1]}" class="figSvg" role="img" aria-label="${esc(cap)}"></svg><div class="figCtl"></div><div class="figOut" aria-live="polite"></div><div class="figCap">${cap}</div></div>`; return { svg: el.querySelector("svg"), ctl: el.querySelector(".figCtl"), out: el.querySelector(".figOut") }; }
  function slider(ctl, lab, min, max, step, val, unit, cb) { const id = "fs" + Math.random().toString(36).slice(2, 8), d = document.createElement("label"); d.className = "fsl"; d.innerHTML = `<span>${lab}</span><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}"><b></b>`; ctl.appendChild(d); const r = d.querySelector("input"), b = d.querySelector("b"), f = () => { b.textContent = `${(+r.value).toLocaleString(undefined, { maximumFractionDigits: 3 })} ${unit}`; cb(+r.value); }; r.addEventListener("input", f); return { r, fire: f }; }
  function seg(ctl, opts, cb) { const d = document.createElement("div"); d.className = "fseg"; d.innerHTML = opts.map((o, i) => `<button type="button" class="${i ? "" : "on"}" data-i="${i}">${o}</button>`).join(""); ctl.appendChild(d); d.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; d.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b)); cb(+b.dataset.i); }); }
  function curWeld() { const p = params(), r = W.predict(p); return r && r.ok ? r : W.predict(Object.assign(p, { eta: 0.6, V: 12, I: 150, v: 2, g: 6, T0: 25, k: 41, rhoC: 4.5e6, Tm: 1510, A1: 727, A3: 860 })); }
  function svgPt(svg, e) { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }

  const FIGS = {};
  // ---- 1 · stress–strain: base metal vs hard HAZ, a specimen that stretches and necks ----
  FIGS.sscurve = (el) => {
    const { svg, ctl, out } = figShell(el, [520, 270], "Engineering stress–strain curves of the kind a tensile test gives. Typical shapes for a structural steel (upper and lower yield, Lüders plateau, work hardening, necking) and for a martensitic HAZ; values are representative, not from one test.");
    const MAT = [{ n: "Base metal (S355-type)", E: 210e3, uy: 375, ly: 355, epl: 1.6, uts: 510, eu: 17, ef: 26, sf: 400, c: "#9c4689" }, { n: "Hard HAZ (martensite)", E: 210e3, uy: 0, ly: 950, epl: 0.45, uts: 1250, eu: 3.2, ef: 5.2, sf: 1150, c: "#1f6f8b" }];
    function sig2(m, e) { const ey = (m.uy || m.ly) / m.E * 100; if (e <= ey) return m.E * e / 100; if (m.uy) { if (e <= m.epl) return e < ey + 0.08 ? m.uy - (m.uy - m.ly) * ((e - ey) / 0.08) : m.ly + 3 * Math.sin(e * 40); }
      else if (e <= m.epl) { const f = (e - ey) / (m.epl - ey); return m.ly * 0.85 + m.ly * 0.15 * Math.sqrt(f); }
      if (e <= m.eu) { const f = (e - m.epl) / (m.eu - m.epl); return m.ly + (m.uts - m.ly) * (1 - Math.pow(1 - f, 2.2)); } if (e <= m.ef) { const f = (e - m.eu) / (m.ef - m.eu); return m.uts - (m.uts - m.sf) * Math.pow(f, 1.8); } return NaN; }
    const F = figFrame(svg, { x0: 52, y0: 14, w: 300, h: 200, xr: [0, 28], yr: [0, 1400], xl: "Strain ε (%)", yl: "Stress σ (MPa)", nx: 7 });
    MAT.forEach((m) => { const pts = []; for (let e = 0; e <= m.ef; e += 0.02) pts.push([e, sig2(m, e)]); pts.push([m.ef, 0]); sv("path", { d: pathOfF(pts.slice(0, -1), F.X, F.Y), fill: "none", stroke: m.c, "stroke-width": 2.2 }, svg); sv("path", { d: `M${F.X(m.ef)} ${F.Y(m.sf)} l4 6 l-5 3 l3 7`, stroke: m.c, fill: "none", "stroke-width": 1.4 }, svg); });
    stx(svg, F.X(10), F.Y(545), "base metal", { fill: "#55284b", "font-weight": 600 }); stx(svg, F.X(5.6), F.Y(1250), "hard HAZ", { fill: "#145068", "font-weight": 600 });
    const ann = (e, s, t) => { sv("circle", { cx: F.X(e), cy: F.Y(s), r: 2.6, fill: "#fff", stroke: "#3b3f48" }, svg); stx(svg, F.X(e) + 5, F.Y(s) - 5, t, { "font-size": 9, fill: "#3b3f48" }); };
    ann(0.18, 375, "upper yield"); ann(17, 510, "UTS"); ann(26, 400, "fracture");
    const mk = sv("circle", { r: 5, fill: "#fff", stroke: "#9c4689", "stroke-width": 2.4 }, svg), gl = sv("line", { stroke: "#9c4689", "stroke-dasharray": "3 3" }, svg);
    // specimen
    const sp = sv("g", { transform: "translate(372,30)" }, svg); stx(sp, 66, -6, "tensile bar", { "text-anchor": "middle", "font-size": 9.5, fill: "#5b5f68" });
    const bar = sv("path", { fill: "url(#ssGrad)", stroke: "#55284b", "stroke-width": 1.2 }, sp), gauge = sv("g", {}, sp);
    const defs = sv("defs", {}, svg), lg = sv("linearGradient", { id: "ssGrad", x1: 0, x2: 1 }, defs); [["0", "#cfc9d3"], [".5", "#f4f1f5"], ["1", "#b9b2bf"]].forEach(([o, c]) => sv("stop", { offset: o, "stop-color": c }, lg));
    let mi = 0, eps = 8;
    function draw() { const m = MAT[mi]; const e = Math.min(eps, m.ef), s = sig2(m, e), broke = eps >= m.ef; mk.setAttribute("cx", F.X(e)); mk.setAttribute("cy", F.Y(broke ? m.sf : s)); mk.setAttribute("stroke", m.c); gl.setAttribute("x1", F.X(e)); gl.setAttribute("x2", F.X(e)); gl.setAttribute("y1", F.Y(0)); gl.setAttribute("y2", F.Y(broke ? m.sf : s)); gl.setAttribute("stroke", m.c);
      const L0 = 120, L = L0 * (1 + e / 100) , w0 = 16, neck = e > m.eu ? Math.min(1, (e - m.eu) / (m.ef - m.eu)) : 0, wn = w0 * (1 - 0.45 * neck) / Math.sqrt(1 + Math.min(e, m.eu) / 100), wu = w0 / Math.sqrt(1 + Math.min(e, m.eu) / 100), cx = 66, top = 18, mid = top + 22 + L / 2, gap = broke ? 6 : 0;
      bar.setAttribute("d", outline(cx, top, L, wu, broke ? wn * 0.6 : wn, mid, gap));
      gauge.innerHTML = ""; sv("line", { x1: cx - 30, x2: cx - 30, y1: top + 26, y2: top + 26 + L - 8, stroke: "#5b5f68", "marker-start": "", "stroke-width": 1 }, gauge); stx(gauge, cx - 34, mid + 3, `L = ${(50 * (1 + e / 100)).toFixed(1)} mm`, { "text-anchor": "end", "font-size": 9 });
      const reg = e < (m.uy || m.ly) / m.E * 100 ? "elastic: springs back if unloaded" : e <= m.epl ? (m.uy ? "yield plateau (Lüders bands run along the bar)" : "yield: plastic flow starts") : e <= m.eu ? "work hardening: uniform stretching" : !broke ? "necking: deformation localises, load falls" : "fractured";
      out.innerHTML = `<b>${m.n}</b> · ε = ${e.toFixed(e < 1 ? 2 : 1)} % · σ = ${Math.round(broke ? 0 : s)} MPa · <span class="fTag">${reg}</span>`;
    }
    function outline(cx, top, L, wu, wn, mid, gap) { const b = top + 18 + L + 4; const half = (sx) => [[cx + sx * 24, top], [cx + sx * 24, top + 18], [cx + sx * wu, top + 28], [cx + sx * wu, mid - 16], [cx + sx * wn, mid - gap], [cx + sx * wn, mid + gap], [cx + sx * wu, mid + 16], [cx + sx * wu, b - 10], [cx + sx * 24, b], [cx + sx * 24, b + 18]]; const L1 = half(-1), R = half(1).reverse(); if (!gap) return "M" + L1.concat(R).map((p) => p.join(" ")).join(" L") + "Z"; const up = (h) => h.slice(0, 5), dn = (h) => h.slice(5); return "M" + up(L1).concat(up(half(1)).reverse()).map((p) => p.join(" ")).join(" L") + "Z M" + dn(L1).concat(dn(half(1)).reverse()).map((p) => p.join(" ")).join(" L") + "Z"; }
    seg(ctl, MAT.map((m) => m.n), (i) => { mi = i; draw(); });
    const sl = slider(ctl, "Pull to strain", 0, 28, 0.05, eps, "%", (v) => { eps = v; draw(); });
    svg.addEventListener("pointermove", (e) => { const p = svgPt(svg, e); if (p.x < 52 || p.x > 352) return; eps = Math.max(0, ((p.x - 52) / 300) * 28); sl.r.value = eps; sl.fire(); });
    sl.fire();
  };
  // ---- 2 · Vickers indent: geometry, size and the hardness it means ----
  FIGS.hv = (el) => {
    const { svg, ctl, out } = figShell(el, [520, 230], "Vickers test (ISO 6507): a square diamond pyramid with 136° between opposite faces is pressed in with force F; the mean indent diagonal d gives HV = 0.1891·F/d² (F in N, d in mm), i.e. 1.8544·F/d² with F in kgf.");
    const defs = sv("defs", {}, svg), rg = sv("radialGradient", { id: "hvG" }, defs); [["0", "#8f8a96"], ["1", "#e6e2e9"]].forEach(([o, c]) => sv("stop", { offset: o, "stop-color": c }, rg));
    const pg = sv("pattern", { id: "hvEtch", width: 10, height: 10, patternUnits: "userSpaceOnUse" }, defs); sv("path", { d: "M0 10 L10 0", stroke: "#e3dee4", "stroke-width": 0.6 }, pg);
    // side view
    stx(svg, 90, 16, "side view", { "text-anchor": "middle", "font-size": 9.5, fill: "#5b5f68" });
    sv("rect", { x: 10, y: 120, width: 160, height: 90, fill: "url(#hvEtch)", stroke: "#a39ba6" }, svg); sv("rect", { x: 10, y: 120, width: 160, height: 90, fill: "#efe9ee", "fill-opacity": 0.6 }, svg);
    const hvc = sv("clipPath", { id: "hvClip" }, defs); sv("rect", { x: 10, y: 24, width: 160, height: 186 }, hvc); stx(svg, 18, 40, "diamond", { "font-size": 9, fill: "#145068" }); const tip = sv("path", { fill: "#cfe8f3", stroke: "#1f6f8b", "stroke-width": 1.4, "clip-path": "url(#hvClip)" }, svg), cav = sv("path", { fill: "#fff", stroke: "#55284b" }, svg), ang = sv("path", { fill: "none", stroke: "#b45309" }, svg); const angT = stx(svg, 0, 0, "136°", { "font-size": 9.5, fill: "#b45309" });
    // top view
    stx(svg, 270, 16, "indent seen from above", { "text-anchor": "middle", "font-size": 9.5, fill: "#5b5f68" });
    sv("rect", { x: 190, y: 26, width: 160, height: 184, fill: "#f3eff3", stroke: "#a39ba6" }, svg); const sq = sv("path", { fill: "url(#hvG)", stroke: "#3b3f48" }, svg), dg = sv("path", { stroke: "#b45309", "stroke-dasharray": "3 2" }, svg), dT = stx(svg, 0, 0, "", { "font-size": 9.5, fill: "#b45309" });
    sv("path", { d: "M200 202 h50", stroke: "#1a1d22", "stroke-width": 2 }, svg); stx(svg, 225, 197, "0.2 mm", { "text-anchor": "middle", "font-size": 9 });
    // HV gauge
    const gx = 380, gy = 36, gh = 170; const scale = (hv) => gy + gh - (Math.min(hv, 800) / 800) * gh;
    [[0, 250, "#d9efe0"], [250, 350, "#fdecc8"], [350, 800, "#fbd5d0"]].forEach(([a, b, c]) => sv("rect", { x: gx, y: scale(b), width: 18, height: scale(a) - scale(b), fill: c }, svg));
    [0, 200, 350, 500, 800].forEach((v) => { sv("line", { x1: gx + 18, x2: gx + 22, y1: scale(v), y2: scale(v), stroke: "#6b6f78" }, svg); stx(svg, gx + 25, scale(v) + 3, v + (v === 350 ? " guide" : ""), { "font-size": 9 }); });
    stx(svg, gx + 9, gy - 8, "HV", { "text-anchor": "middle", "font-weight": 700 }); const ptr = sv("path", { fill: "#55284b" }, svg);
    let F = 10, d = 0.3;
    function draw() { const HV = 1.8544 * F / (d * d), px = 160 / 0.6; const half = Math.min(78, (d / 2) * px / Math.SQRT2 * Math.SQRT2), cx = 270, cy = 118;
      sq.setAttribute("d", `M${cx} ${cy - half} L${cx + half} ${cy} L${cx} ${cy + half} L${cx - half} ${cy}Z M${cx} ${cy - half} L${cx} ${cy + half} M${cx - half} ${cy} L${cx + half} ${cy}`); dg.setAttribute("d", `M${cx - half} ${cy + 3} H${cx + half}`); dT.setAttribute("x", cx); dT.setAttribute("text-anchor", "middle"); dT.setAttribute("y", cy + half + 16); dT.textContent = `d = ${d.toFixed(3)} mm`;
      const depth = d / 7 * px * 0.5, w2 = half; cav.setAttribute("d", `M${90 - w2} 120 L90 ${120 + depth} L${90 + w2} 120Z`);       tip.setAttribute("d", `M${90 - (60 + depth) * Math.tan(68 * Math.PI / 180)} 60 L90 ${120 + depth} L${90 + (60 + depth) * Math.tan(68 * Math.PI / 180)} 60Z`); ang.setAttribute("d", `M${90 - 14 * Math.sin(68 * Math.PI / 180)} ${120 + depth - 14 * Math.cos(68 * Math.PI / 180)} A14 14 0 0 1 ${90 + 14 * Math.sin(68 * Math.PI / 180)} ${120 + depth - 14 * Math.cos(68 * Math.PI / 180)}`); angT.setAttribute("x", 98); angT.setAttribute("y", 110 + depth);
      const y = scale(HV); ptr.setAttribute("d", `M${gx - 2} ${y} l-9 -5 v10z`);
      const what = HV < 200 ? "ferrite–pearlite, like base plate" : HV < 300 ? "bainite or fine ferrite" : HV <= 350 ? "harder, still under the 350 HV guide" : HV < 500 ? "martensite likely: hydrogen-crack risk" : "fresh martensite: very hard, brittle";
      out.innerHTML = `HV${F} = 1.8544 × ${F} / ${d.toFixed(3)}² = <b>${Math.round(HV)} HV</b> · <span class="fTag ${HV > 350 ? "bad" : HV > 250 ? "mid" : "good"}">${what}</span>`; }
    seg(ctl, ["HV1", "HV5", "HV10", "HV30"], (i) => { F = [1, 5, 10, 30][i]; draw(); }); ctl.querySelector(".fseg button:nth-child(3)").click();
    slider(ctl, "Diagonal d", 0.05, 0.6, 0.005, d, "mm", (v) => { d = v; draw(); }).fire();
  };
  // ---- 3 · HAZ cross-section from your own weld: peak-temperature map (hover reads it) ----
  FIGS.haz = (el) => {
    const r = curWeld(), s = r.s, model = r.model, { svg, ctl, out } = figShell(el, [520, 250], `Cross-section of <i>your</i> weld (${PROC().name.split(" ")[0]}, ${s.g} mm, ${sig(s.HnetKJmm, 3)} kJ/mm, ${model}-plate Rosenthal model), coloured by the peak temperature each point reached. White lines are the zone edges: Tm (fusion line), 1100 °C, Ac3 and Ac1 (HAZ edge). Hover to read any point.`);
    const lim = [s.Tm, 1100, s.A3, s.A1], rr = lim.map((T) => W.distanceAt(s, model, T) * 1000), names = ["FZ", "CGHAZ", "FGHAZ", "ICHAZ"];
    const span = Math.max(rr[3] * 1.5, 5), PW = 420, sc = PW / (2 * span), th = Math.min(s.g * sc, 170), x0 = 20, y0 = 34, cx = x0 + PW / 2, gShown = th / sc;
    const NR = 320, rMax = Math.hypot(span, gShown), tab = new Float32Array(NR + 1); for (let i = 0; i <= NR; i++) { const rd = Math.max(1e-3, (i / NR) * rMax); tab[i] = Math.min(W.peakT(s, model, rd / 1000).Tp, 1700); }
    const Tp = (rd) => { const u = Math.min(NR, (rd / rMax) * NR), i = Math.floor(u), f = u - i; return i >= NR ? tab[NR] : tab[i] + f * (tab[i + 1] - tab[i]); };
    const fo = sv("foreignObject", { x: x0, y: y0, width: PW, height: th }, svg); fo.innerHTML = `<canvas xmlns="http://www.w3.org/1999/xhtml" width="${PW * 2}" height="${Math.round(th * 2)}" style="width:${PW}px;height:${th}px;display:block"></canvas>`;
    const cv = fo.querySelector("canvas"), g = cv.getContext("2d"), Wc = cv.width, Hc = cv.height, im = g.createImageData(Wc, Hc), D = im.data, T = new Float32Array(Wc * Hc);
    for (let j = 0; j < Hc; j++) for (let i = 0; i < Wc; i++) { const y = (i / 2 - PW / 2) / sc, z = j / 2 / sc, rd = model === "thin" ? Math.abs(y) : Math.hypot(y, z), t = Tp(rd); T[j * Wc + i] = t; const c = heatF((t - 25) / 1600), o = (j * Wc + i) * 4; D[o] = c[0]; D[o + 1] = c[1]; D[o + 2] = c[2]; D[o + 3] = 255; }
    for (let j = 0; j < Hc - 1; j++) for (let i = 0; i < Wc - 1; i++) { const t = T[j * Wc + i], a = T[j * Wc + i + 1], b = T[(j + 1) * Wc + i]; for (const L of lim) if ((t - L) * (a - L) <= 0 && t !== a || (t - L) * (b - L) <= 0 && t !== b) { const o = (j * Wc + i) * 4; D[o] = D[o + 1] = D[o + 2] = 255; } }
    g.putImageData(im, 0, 0);
    sv("rect", { x: x0, y: y0, width: PW, height: th, fill: "none", stroke: "#3b3f48" }, svg); sv("path", { d: `M${cx - rr[0] * sc} ${y0} Q${cx} ${y0 - 10} ${cx + rr[0] * sc} ${y0}`, fill: rgbF(heatF(0.98)), stroke: "#3b3f48", "stroke-width": 0.8 }, svg);
    if (gShown < s.g - 1e-6) stx(svg, x0 + PW - 4, y0 + th - 5, `top ${sig(gShown, 2)} of ${s.g} mm shown`, { "text-anchor": "end", "font-size": 9, fill: "#fff" });
    // zone labels with leaders on the right half
    const mids = [0, ...rr]; names.forEach((n, i) => { const a = i === 0 ? 0 : rr[i - 1], b = rr[i], xm = cx + ((a + b) / 2) * sc; if ((b - a) * sc < 2) return; sv("line", { x1: xm, x2: xm, y1: y0 - 2, y2: y0 - 12 - (i % 2) * 9, stroke: "#3b3f48" }, svg); stx(svg, xm, y0 - 15 - (i % 2) * 9, n, { "text-anchor": "middle", "font-size": 9, "font-weight": 600, fill: "#1a1d22" }); });
    const mm = niceTicksF(0, span, 3)[1] || 1; sv("path", { d: `M${x0} ${y0 + th + 12} h${mm * sc}`, stroke: "#1a1d22", "stroke-width": 2.4 }, svg); stx(svg, x0, y0 + th + 25, `${mm} mm`, { "font-size": 9.5 });
    const cb = sv("g", { transform: `translate(${x0 + PW + 22},${y0})` }, svg), ch2 = Math.max(th, 120); for (let i = 0; i < 40; i++) sv("rect", { x: 0, y: ch2 - (i + 1) * ch2 / 40, width: 12, height: ch2 / 40 + 0.4, fill: rgbF(heatF(i / 39)) }, cb); [25, 800, 1600].forEach((t) => stx(cb, 16, ch2 - (t - 25) / 1600 * ch2 + 3, t + " °C", { "font-size": 9 })); stx(cb, 0, -6, "peak T", { "font-size": 9.5, fill: "#5b5f68" });
    const ch = sv("g", { "pointer-events": "none" }, svg), dot = sv("circle", { r: 4, fill: "none", stroke: "#fff", "stroke-width": 2 }, ch), lab = sv("g", {}, ch); sv("rect", { rx: 4, fill: "rgba(26,29,34,.9)", height: 30, width: 168 }, lab); const l1 = stx(lab, 6, 12, "", { fill: "#fff", "font-size": 10 }), l2 = stx(lab, 6, 25, "", { fill: "#f1dcea", "font-size": 9.5 }); ch.style.display = "none";
    const summary = `Fusion zone ${sig(2 * rr[0], 2)} mm wide · from the fusion line: CGHAZ ${sig(rr[1] - rr[0], 2)}, FGHAZ ${sig(rr[2] - rr[1], 2)}, ICHAZ ${sig(rr[3] - rr[2], 2)} mm · total HAZ <b>${sig(rr[3] - rr[0], 2)} mm</b> each side`;
    svg.addEventListener("pointermove", (e) => { const p = svgPt(svg, e), y = (p.x - cx) / sc, z = (p.y - y0) / sc; if (p.x < x0 || p.x > x0 + PW || z < 0 || p.y > y0 + th) { ch.style.display = "none"; return; } const rd = model === "thin" ? Math.abs(y) : Math.hypot(y, z), t = Tp(rd), zn = { fz: "fusion zone (melted)", cg: "coarse-grained HAZ", fg: "fine-grained HAZ", ic: "intercritical HAZ", sc: "below Ac1: unaffected" }[W.zoneOf(t, s)];
      ch.style.display = ""; dot.setAttribute("cx", p.x); dot.setAttribute("cy", p.y); lab.setAttribute("transform", `translate(${p.x > cx ? p.x - 178 : p.x + 10},${Math.max(2, p.y - 36)})`); l1.textContent = t >= s.Tm ? `peak ≥ ${Math.round(s.Tm)} °C` : `peak ≈ ${Math.round(t)} °C`; l2.textContent = `${zn} · ${Math.abs(y).toFixed(2)} mm off axis`; });
    svg.addEventListener("pointerleave", () => (ch.style.display = "none"));
    out.innerHTML = summary; ctl.innerHTML = `<span class="small muted">Redraws from your bench settings each time the glossary is opened.</span>`;
  };
  // ---- 4 · thermal cycles of your weld at chosen distances ----
  FIGS.cycle = (el) => {
    const r = curWeld(), s = r.s, model = r.model, rf = W.distanceAt(s, model, s.Tm) * 1000, rA = W.distanceAt(s, model, s.A1) * 1000, { svg, ctl, out } = figShell(el, [520, 260], `Temperature against time at points beside <i>your</i> weld (${model}-plate model), measured from the fusion line. The band marks 800–500 °C; the time spent inside it on cooling is t₈/₅. The faint curves show the family across the HAZ, coloured by peak temperature.`);
    const tEnd = Math.max(30, r.t85 * 4), F = figFrame(svg, { x0: 52, y0: 12, w: 330, h: 200, xr: [-2, tEnd], yr: [0, 1600], xl: "Time after the arc passes (s)", yl: "Temperature (°C)" });
    sv("rect", { x: F.X(-2), y: F.Y(800), width: 330, height: F.Y(500) - F.Y(800), fill: "#9c4689", "fill-opacity": 0.09 }, svg); stx(svg, F.X(tEnd) - 4, F.Y(500) - 5, "800–500 °C band", { "text-anchor": "end", "font-size": 9, fill: "#55284b" });
    [[s.Tm, "Tm"], [s.A3, "Ac3"], [s.A1, "Ac1"]].forEach(([T, n]) => { sv("line", { x1: F.X(-2), x2: F.X(tEnd), y1: F.Y(T), y2: F.Y(T), stroke: "#8f8894", "stroke-dasharray": "2 3" }, svg); stx(svg, F.X(tEnd) + 3, F.Y(T) + 3, n, { "font-size": 9, fill: "#5b5f68" }); });
    const cyc = (d) => { const c = W.thermalCycle(s, model, rf + d, -2, tEnd, 360); return c.map((p) => [p.t, Math.min(p.T, 1700)]); };
    for (let k = 0; k <= 6; k++) { const d = (rA - rf) * k / 6 + 0.05, c = cyc(d), Tp = Math.max(...c.map((p) => p[1])); sv("path", { d: pathOfF(c, F.X, F.Y), fill: "none", stroke: rgbF(heatF((Tp - 300) / 1300)), "stroke-width": 1, "stroke-opacity": 0.55 }, svg); }
    const main = sv("path", { fill: "none", stroke: "#1a1d22", "stroke-width": 2.4 }, svg), b8 = sv("path", { stroke: "#b45309", "stroke-width": 2 }, svg), pk = sv("circle", { r: 4, fill: "#fff", stroke: "#1a1d22", "stroke-width": 1.6 }, svg);
    // colour bar
    const cb = sv("g", { transform: "translate(412,22)" }, svg); for (let i = 0; i < 40; i++) sv("rect", { x: 0, y: 160 - i * 4, width: 12, height: 4.2, fill: rgbF(heatF(i / 39)) }, cb); [300, 900, 1600].forEach((T) => stx(cb, 16, 164 - ((T - 300) / 1300) * 160, T + " °C", { "font-size": 9 })); stx(cb, 0, -6, "peak T", { "font-size": 9.5, fill: "#5b5f68" });
    function draw(d) { const c = cyc(d), Tp = Math.max(...c.map((p) => p[1])), i = c.findIndex((p) => p[1] === Tp), raw = W.thermalCycle(s, model, rf + d, -2, tEnd, 900), t85 = W.cycleT85(raw);
      main.setAttribute("d", pathOfF(c, F.X, F.Y)); pk.setAttribute("cx", F.X(c[i][0])); pk.setAttribute("cy", F.Y(Tp));
      let t8 = NaN, t5 = NaN; for (let k = i + 1; k < raw.length; k++) { if (isNaN(t8) && raw[k].T < 800) t8 = raw[k].t; if (isNaN(t5) && raw[k].T < 500) { t5 = raw[k].t; break; } }
      b8.setAttribute("d", isFinite(t8) && isFinite(t5) ? `M${F.X(t8)} ${F.Y(650)} H${F.X(t5)} M${F.X(t8)} ${F.Y(650) - 5} v10 M${F.X(t5)} ${F.Y(650) - 5} v10` : "");
      const zn = { fz: "fusion zone", cg: "coarse-grained HAZ", fg: "fine-grained HAZ", ic: "intercritical HAZ", sc: "outside the HAZ" }[W.zoneOf(Tp, s)];
      out.innerHTML = `${d.toFixed(2)} mm from the fusion line · peak <b>${Math.round(Tp)} °C</b> (${zn}) · t₈/₅ <b>${isFinite(t85) ? sig(t85, 3) + " s" : "– (never reaches 800 °C)"}</b>`; }
    slider(ctl, "Distance from fusion line", 0.02, Math.max(0.5, +(rA - rf + 1).toFixed(2)), 0.02, Math.min(0.5, rA - rf), "mm", draw).fire();
  };
  // ---- 5 · residual stress across the weld (Masubuchi–Martin distribution) ----
  FIGS.residual = (el) => {
    const { svg, ctl, out } = figShell(el, [520, 240], "Longitudinal residual stress across a butt weld, Masubuchi–Martin form σx(y) = σm[1 − (y/b)²]·exp(−½(y/b)²): tension near yield in and beside the weld, balancing compression further out. b is the half-width of the tensile zone; it grows with heat input.");
    const F = figFrame(svg, { x0: 52, y0: 14, w: 300, h: 180, xr: [-60, 60], yr: [-400, 800], xl: "Distance from weld centre y (mm)", yl: "σx (MPa)", nx: 6 });
    sv("line", { x1: F.X(-60), x2: F.X(60), y1: F.Y(0), y2: F.Y(0), stroke: "#3b3f48" }, svg);
    const fT = sv("path", { fill: "#9c4689", "fill-opacity": 0.22 }, svg), fC = sv("path", { fill: "#1f6f8b", "fill-opacity": 0.22 }, svg), ln = sv("path", { fill: "none", stroke: "#55284b", "stroke-width": 2.4 }, svg);
    stx(svg, F.X(0), F.Y(760), "tension", { "text-anchor": "middle", fill: "#55284b", "font-weight": 600 }); stx(svg, F.X(-40), F.Y(-300), "compression", { "text-anchor": "middle", fill: "#145068", "font-weight": 600 });
    // plate sketch with arrows
    const pl = sv("g", { transform: "translate(380,38)" }, svg); sv("rect", { x: 0, y: 0, width: 120, height: 150, fill: "#ece8ee", stroke: "#8f8894" }, pl); sv("rect", { x: 54, y: 0, width: 12, height: 150, fill: "#6b144a" }, pl); stx(svg, 440, 12, "plate seen from above", { "text-anchor": "middle", "font-size": 9, fill: "#5b5f68" });
    const arr = sv("g", {}, pl);
    let sy = 355, b = 15;
    function draw() { const f = (y) => sy * (1 - (y / b) ** 2) * Math.exp(-0.5 * (y / b) ** 2), pts = []; for (let y = -60; y <= 60; y += 0.5) pts.push([y, f(y)]);
      ln.setAttribute("d", pathOfF(pts, F.X, F.Y)); const T = pts.filter((p) => p[1] >= 0), C = pts.filter((p) => p[1] < 0);
      fT.setAttribute("d", pathOfF(T, F.X, F.Y) + `L${F.X(b)} ${F.Y(0)} L${F.X(-b)} ${F.Y(0)}Z`);
      const L = pts.filter((p) => p[0] < -b), R = pts.filter((p) => p[0] > b); fC.setAttribute("d", pathOfF(L, F.X, F.Y) + `L${F.X(-b)} ${F.Y(0)} L${F.X(-60)} ${F.Y(0)}Z` + pathOfF(R, F.X, F.Y).replace("M", "M") + `L${F.X(60)} ${F.Y(0)} L${F.X(b)} ${F.Y(0)}Z`);
      arr.innerHTML = ""; for (let k = -5; k <= 5; k++) { const y = k * 6, v = f(y), x = 60 + k * 10.5, len = Math.max(3, Math.min(18, Math.abs(v) / 20)), c = v >= 0 ? "#6b144a" : "#1f6f8b", out1 = v >= 0;
        [[0, -1], [150, 1]].forEach(([y0, dir]) => { const tipY = out1 ? y0 + dir * len : y0, tailY = out1 ? y0 : y0 + dir * len; sv("path", { d: `M${x} ${tailY} L${x} ${tipY} M${x - 3} ${tipY - dir * (out1 ? 4 : -4)} L${x} ${tipY} L${x + 3} ${tipY - dir * (out1 ? 4 : -4)}`, stroke: c, "stroke-width": 1.6, fill: "none" }, arr); }); }
      stx(arr, 60, 186, "arrows: σx at y = −30…+30 mm", { "text-anchor": "middle", "font-size": 8.5, fill: "#5b5f68" });
      const area = pts.reduce((a, p) => a + p[1] * 0.5, 0);
      out.innerHTML = `peak tension <b>${Math.round(sy)} MPa</b> at the weld · tensile zone ±${b} mm · largest compression ${Math.round(Math.min(...pts.map((p) => p[1])))} MPa at ±${(Math.sqrt(3) * b).toFixed(0)} mm · force balance ∫σ dy ≈ ${Math.abs(area) < 50 * sy ? "0" : Math.round(area)} (self-balancing)`; }
    slider(ctl, "Weld-metal yield σm", 250, 800, 5, sy, "MPa", (v) => { sy = v; draw(); }).fire();
    slider(ctl, "Tension half-width b", 5, 30, 0.5, b, "mm", (v) => { b = v; draw(); }).fire();
  };
  // ---- 6 · grain size and Hall–Petch: a live micrograph ----
  FIGS.hallpetch = (el) => {
    const { svg, ctl, out } = figShell(el, [520, 230], "Ferrite grains drawn to scale for an ASTM grain-size number G (mean diameter d ≈ 1/√(15.5·2^(G−1)) mm), and the Hall–Petch relation σy = σ0 + ky/√d with σ0 = 70 MPa and ky = 0.74 MPa·m½, typical for ferritic steel.");
    const fo = sv("foreignObject", { x: 8, y: 8, width: 260, height: 190 }, svg); fo.innerHTML = `<canvas xmlns="http://www.w3.org/1999/xhtml" width="520" height="380" style="width:260px;height:190px;border-radius:6px;border:1px solid #bdb5c0"></canvas>`; const cv = fo.querySelector("canvas"), g = cv.getContext("2d");
    const sbar = sv("g", {}, svg), F = figFrame(svg, { x0: 330, y0: 14, w: 170, h: 170, xr: [0, 16], yr: [0, 500], xl: "d^(−½)  (mm^(−½))", yl: "Yield strength σy (MPa)", nx: 4 });
    sv("path", { d: `M${F.X(0)} ${F.Y(70)} L${F.X(16)} ${F.Y(70 + 0.74 * 16 * Math.sqrt(1000))}`, stroke: "#9c4689", "stroke-width": 2 }, svg); const m = sv("circle", { r: 5, fill: "#fff", stroke: "#55284b", "stroke-width": 2.2 }, svg);
    const FOVum = 400; // field of view width in µm
    function draw(G) { const dmm = 1 / Math.sqrt(15.5 * Math.pow(2, G - 1)), dum = dmm * 1000, pxPerUm = 520 / FOVum, cell = dum * pxPerUm, nx = Math.ceil(520 / cell) + 2, ny = Math.ceil(380 / cell) + 2; let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
      const pts = []; for (let j = -1; j < ny; j++) { pts[j + 1] = []; for (let i = -1; i < nx; i++) pts[j + 1][i + 1] = [(i + 0.15 + 0.7 * rnd()) * cell, (j + 0.15 + 0.7 * rnd()) * cell, 170 + Math.floor(rnd() * 60)]; }
      const im = g.createImageData(520, 380), D = im.data;
      for (let y = 0; y < 380; y++) for (let x = 0; x < 520; x++) { const ci = Math.floor(x / cell) + 1, cj = Math.floor(y / cell) + 1; let d1 = 1e18, d2 = 1e18, sh = 200; for (let b = cj - 1; b <= cj + 1; b++) for (let a = ci - 1; a <= ci + 1; a++) { const p = pts[b] && pts[b][a]; if (!p) continue; const dd = (p[0] - x) ** 2 + (p[1] - y) ** 2; if (dd < d1) { d2 = d1; d1 = dd; sh = p[2]; } else if (dd < d2) d2 = dd; } const edge = Math.sqrt(d2) - Math.sqrt(d1), o = (y * 520 + x) * 4, v = edge < 1.4 ? 70 : sh; D[o] = v + 6; D[o + 1] = v; D[o + 2] = v + 10; D[o + 3] = 255; }
      g.putImageData(im, 0, 0); const bar = niceTicksF(0, FOVum / 3, 2)[1] || 50; g.fillStyle = "rgba(20,12,30,.55)"; g.fillRect(8, 300, bar * pxPerUm + 16, 70); g.fillStyle = "#fff"; g.fillRect(16, 352, bar * pxPerUm, 8); g.font = "bold 24px system-ui"; g.fillText(`${bar} µm`, 16, 336);
      const x = 1 / Math.sqrt(dmm), sy = 70 + 0.74 * Math.sqrt(1000) * x; m.setAttribute("cx", F.X(Math.min(16, x))); m.setAttribute("cy", F.Y(Math.min(500, sy)));
      out.innerHTML = `G ${G} · mean grain diameter <b>${sig(dum, 3)} µm</b> · σy ≈ <b>${Math.round(sy)} MPa</b> · ${G <= 4 ? "coarse: typical of the coarse-grained HAZ next to the fusion line" : G <= 7 ? "medium" : "fine: like the fine-grained HAZ or normalised plate"}`; }
    slider(ctl, "ASTM grain size G", 1, 12, 0.5, 8, "", draw).fire();
  };
  // ---- 7 · Charpy toughness transition ----
  FIGS.toughness = (el) => {
    const { svg, ctl, out } = figShell(el, [520, 240], "Charpy V-notch energy against test temperature: a tanh-shaped ductile-to-brittle transition. Representative curves for a structural steel and for a coarse-grained HAZ, whose transition sits higher and upper shelf lower. 27 J is a common acceptance level.");
    const MAT = [{ n: "Base metal", LS: 5, US: 220, T0: -30, C: 22, c: "#9c4689" }, { n: "Coarse-grained HAZ", LS: 4, US: 140, T0: 10, C: 20, c: "#1f6f8b" }], E = (m, T) => m.LS + (m.US - m.LS) / 2 * (1 + Math.tanh((T - m.T0) / m.C));
    const F = figFrame(svg, { x0: 52, y0: 14, w: 290, h: 180, xr: [-100, 60], yr: [0, 250], xl: "Test temperature (°C)", yl: "Absorbed energy KV (J)", nx: 8 });
    sv("line", { x1: F.X(-100), x2: F.X(60), y1: F.Y(27), y2: F.Y(27), stroke: "#b45309", "stroke-dasharray": "4 3" }, svg); stx(svg, F.X(-98), F.Y(27) - 4, "27 J", { fill: "#b45309", "font-size": 9.5 });
    MAT.forEach((m) => { const pts = []; for (let T = -100; T <= 60; T += 1) pts.push([T, E(m, T)]); sv("path", { d: pathOfF(pts, F.X, F.Y), fill: "none", stroke: m.c, "stroke-width": 2.2 }, svg); stx(svg, F.X(40), F.Y(E(m, 40)) - 6, m.n, { "text-anchor": "end", fill: m.c, "font-weight": 600, "font-size": 10 }); });
    const vl = sv("line", { stroke: "#1a1d22", "stroke-dasharray": "3 3" }, svg), dots = MAT.map((m) => sv("circle", { r: 4.5, fill: "#fff", stroke: m.c, "stroke-width": 2.2 }, svg));
    // fracture surfaces
    const fs = sv("g", { transform: "translate(372,24)" }, svg); stx(fs, 60, 0, "fracture faces", { "text-anchor": "middle", "font-size": 9.5, fill: "#5b5f68" });
    const faces = MAT.map((m, i) => { const gg = sv("g", { transform: `translate(${i * 70},12)` }, fs); sv("rect", { x: 0, y: 0, width: 50, height: 50, fill: "#d8d2db", stroke: "#6b6f78" }, gg); const br = sv("rect", { fill: "#f6f6f9", stroke: "#9aa", "stroke-width": 0.6 }, gg); for (let k = 0; k < 14; k++) sv("path", { d: `M${4 + (k * 7) % 42} ${6 + (k * 13) % 38} l3 -2 l2 3`, stroke: "#b9b9c4", fill: "none", "stroke-width": 0.6 }, gg); stx(gg, 25, 64, m.n.split(" ")[0], { "text-anchor": "middle", "font-size": 9, fill: m.c }); const pc = stx(gg, 25, 76, "", { "text-anchor": "middle", "font-size": 9 }); return { br, pc }; });
    stx(fs, 60, 110, "bright = brittle cleavage", { "text-anchor": "middle", "font-size": 9, fill: "#5b5f68" }); stx(fs, 60, 122, "dull grey = ductile shear", { "text-anchor": "middle", "font-size": 9, fill: "#5b5f68" });
    function draw(T) { vl.setAttribute("x1", F.X(T)); vl.setAttribute("x2", F.X(T)); vl.setAttribute("y1", F.Y(0)); vl.setAttribute("y2", F.Y(250)); const txt = MAT.map((m, i) => { const e = E(m, T), sh = Math.round(100 * (e - m.LS) / (m.US - m.LS)); dots[i].setAttribute("cx", F.X(T)); dots[i].setAttribute("cy", F.Y(e)); const bw = 50 * Math.sqrt(1 - sh / 100); faces[i].br.setAttribute("x", 25 - bw / 2); faces[i].br.setAttribute("y", 25 - bw / 2); faces[i].br.setAttribute("width", bw); faces[i].br.setAttribute("height", bw); faces[i].pc.textContent = `${sh} % shear`; return `${m.n}: <b>${Math.round(e)} J</b> ${e >= 27 ? "✓" : "✗ below 27 J"}`; });
      out.innerHTML = `At ${T} °C · ` + txt.join(" · "); }
    slider(ctl, "Test temperature", -100, 60, 1, -20, "°C", draw).fire();
  };
  // ---- 8 · martensite fraction on cooling (Koistinen–Marburger) ----
  FIGS.km = (el) => {
    const Ms0 = S.chem && isFinite(S.chem.Ms) ? Math.round(S.chem.Ms) : 400, { svg, ctl, out } = figShell(el, [520, 230], `Koistinen–Marburger: fraction of austenite that has become martensite after cooling to T, f = 1 − exp[−0.011(Ms − T)]. Ms ${S.chem ? "from your steel's chemistry (Andrews)" : "set to a typical 400 °C (enter a chemistry in step 1 to use your steel's)"}; any austenite left at room temperature is retained.`);
    const F = figFrame(svg, { x0: 52, y0: 14, w: 290, h: 170, xr: [0, 600], yr: [0, 100], xl: "Temperature T (°C), cooling ←", yl: "Martensite (%)", nx: 6 });
    const cur = sv("path", { fill: "none", stroke: "#9c4689", "stroke-width": 2.4 }, svg), ms = sv("line", { stroke: "#b45309", "stroke-dasharray": "4 3" }, svg), msT = stx(svg, 0, 0, "Ms", { fill: "#b45309", "font-size": 9.5 }), mk = sv("circle", { r: 5, fill: "#fff", stroke: "#55284b", "stroke-width": 2.2 }, svg), rt = sv("line", { stroke: "#8f8894", "stroke-dasharray": "2 3" }, svg);
    const tile = sv("g", { transform: "translate(372,20)" }, svg); stx(tile, 60, -4, "austenite grain", { "text-anchor": "middle", "font-size": 9.5, fill: "#5b5f68" }); sv("rect", { x: 0, y: 4, width: 120, height: 120, rx: 6, fill: "#f6e7c8", stroke: "#8a6d2b" }, tile); const laths = sv("g", {}, tile);
    let seed = 3; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647); const L = []; for (let k = 0; k < 90; k++) { const a = rnd() * Math.PI, x = 10 + rnd() * 100, y = 14 + rnd() * 100, l = 14 + rnd() * 34; L.push(`M${(x - Math.cos(a) * l / 2).toFixed(1)} ${(y - Math.sin(a) * l / 2).toFixed(1)} L${(x + Math.cos(a) * l / 2).toFixed(1)} ${(y + Math.sin(a) * l / 2).toFixed(1)}`); }
    let Ms = Ms0, T = Ms0 - 100;
    function draw() { const f = (t) => (t >= Ms ? 0 : 100 * (1 - Math.exp(-0.011 * (Ms - t)))), pts = []; for (let t = 600; t >= 0; t -= 2) pts.push([t, f(t)]); cur.setAttribute("d", pathOfF(pts, F.X, F.Y));
      ms.setAttribute("x1", F.X(Ms)); ms.setAttribute("x2", F.X(Ms)); ms.setAttribute("y1", F.Y(0)); ms.setAttribute("y2", F.Y(100)); msT.setAttribute("x", F.X(Ms) + 3); msT.setAttribute("y", F.Y(92)); rt.setAttribute("x1", F.X(25)); rt.setAttribute("x2", F.X(25)); rt.setAttribute("y1", F.Y(0)); rt.setAttribute("y2", F.Y(100));
      const fr = f(T); mk.setAttribute("cx", F.X(T)); mk.setAttribute("cy", F.Y(fr)); const n = Math.round(L.length * fr / 100); laths.innerHTML = L.slice(0, n).map((d) => `<path d="${d}" stroke="#4b3b55" stroke-width="2.2" stroke-linecap="round"/>`).join("");
      out.innerHTML = `Ms ${Ms} °C · at ${T} °C: <b>${fr.toFixed(0)} %</b> martensite, ${(100 - fr).toFixed(0)} % austenite left · at room temperature (25 °C): ${f(25).toFixed(0)} % martensite, <b>${(100 - f(25)).toFixed(1)} %</b> retained austenite`; }
    slider(ctl, "Cooled to T", 0, 600, 5, T, "°C", (v) => { T = v; draw(); }).fire();
    slider(ctl, "Ms", 150, 520, 5, Ms, "°C", (v) => { Ms = v; draw(); }).fire();
  };
  // ---- 9 · heat-tint (temper) colours ----
  FIGS.tint = (el) => {
    const { svg, ctl, out } = figShell(el, [520, 150], "Temper colours on bright carbon steel: interference colours of a thin oxide film that thickens with the temperature reached (short exposure in air). Approximate guide values; they depend on time and surface finish.");
    const C = [[200, "#e4e1d9", "no visible tint"], [220, "#efe2a8", "pale straw"], [240, "#e5c46f", "straw"], [255, "#c99a4f", "dark straw / brown"], [265, "#9c5d3d", "brown-purple"], [280, "#6e3b78", "purple"], [295, "#30408f", "dark blue"], [310, "#4d82c9", "light blue"], [340, "#8b97a3", "grey"]];
    const defs = sv("defs", {}, svg), lg = sv("linearGradient", { id: "tintG" }, defs); C.forEach(([T, c]) => sv("stop", { offset: ((T - 200) / 140).toFixed(3), "stop-color": c }, lg));
    sv("rect", { x: 30, y: 20, width: 460, height: 46, rx: 8, fill: "url(#tintG)", stroke: "#8f8894" }, svg);
    [200, 220, 240, 260, 280, 300, 320, 340].forEach((T) => { const x = 30 + (T - 200) / 140 * 460; sv("line", { x1: x, x2: x, y1: 66, y2: 72, stroke: "#3b3f48" }, svg); stx(svg, x, 84, T, { "text-anchor": "middle", "font-size": 9.5 }); }); stx(svg, 260, 100, "Peak surface temperature (°C)", { "text-anchor": "middle" });
    const pin = sv("path", { fill: "#1a1d22" }, svg), sw = sv("rect", { x: 30, y: 112, width: 26, height: 26, rx: 5, stroke: "#3b3f48" }, svg), lab = stx(svg, 64, 130, "", { "font-size": 11, "font-weight": 600 });
    function draw(T) { const x = 30 + (T - 200) / 140 * 460; pin.setAttribute("d", `M${x} 18 l-6 -9 h12z`); let k = 0; while (k < C.length - 1 && C[k + 1][0] <= T) k++; sw.setAttribute("fill", C[k][1]); lab.textContent = `${T} °C → ${C[k][2]}`; out.textContent = T < 220 ? "Too cool to colour the surface." : "Bands beside a weld run straw → brown → purple → blue moving toward the bead: a visual map of the surface peak temperature."; }
    slider(ctl, "Surface reached", 200, 340, 1, 270, "°C", draw).fire();
    svg.addEventListener("pointermove", (e) => { const p = svgPt(svg, e); if (p.y < 90 && p.x >= 30 && p.x <= 490) { const T = Math.round(200 + (p.x - 30) / 460 * 140), r = ctl.querySelector("input"); r.value = T; r.dispatchEvent(new Event("input")); } });
  };
  // ---- 10 · isotherms seen from above, live temperature field ----
  FIGS.isotherm = (el) => {
    const r0 = curWeld(), s0 = r0.s, model = r0.model, { svg, ctl, out } = figShell(el, [520, 230], `Steady temperature field on the plate surface around a moving arc (Rosenthal ${model}-plate solution for <i>your</i> settings). The arc moves to the right; white contours are the melting point (fusion boundary), 1100 °C, Ac3 and Ac1 (HAZ edge). Faster travel stretches the teardrop and narrows it.`);
    const CW = 400, CH = 200, fo = sv("foreignObject", { x: 10, y: 8, width: CW, height: CH }, svg); fo.innerHTML = `<canvas xmlns="http://www.w3.org/1999/xhtml" width="${CW * 2}" height="${CH * 2}" style="width:${CW}px;height:${CH}px;border-radius:6px;display:block"></canvas>`; const cv = fo.querySelector("canvas"), g = cv.getContext("2d"), Wc = CW * 2, Hc = CH * 2;
    const cb = sv("g", { transform: "translate(432,14)" }, svg); for (let i = 0; i < 45; i++) sv("rect", { x: 0, y: 180 - i * 4, width: 12, height: 4.2, fill: rgbF(heatF(i / 44)) }, cb); [25, 800, 1600].forEach((T) => stx(cb, 16, 184 - (T - 25) / 1575 * 180, `${T} °C`, { "font-size": 9 }));
    const labs = sv("g", { "pointer-events": "none" }, svg);
    let mult = 1;
    function draw() { const s1 = W.setup(Object.assign({}, params(), { v: s0.v * mult, g: s0.g, model })), S2 = s1.ok ? s1 : s0, rA = W.distanceAt(S2, model, S2.A1), L = Math.max(rA * 7, 0.004), Hh = L / 4, im = g.createImageData(Wc, Hc), D = im.data, T = new Float32Array(Wc * Hc), ax = 0.8;
      for (let j = 0; j < Hc; j++) { const y = ((j - Hc / 2) / (Hc / 2)) * Hh; for (let i = 0; i < Wc; i++) { const xi = (i / Wc - ax) * L; let t = model === "thin" ? W.Tthin(S2, xi, Math.abs(y) || 1e-6) : W.Tthick(S2, xi, y, 0); t = Math.min(t, 1700); T[j * Wc + i] = t; const c = heatF((t - 25) / 1575), o = (j * Wc + i) * 4; D[o] = c[0]; D[o + 1] = c[1]; D[o + 2] = c[2]; D[o + 3] = 255; } }
      const iso = [S2.Tm, 1100, S2.A3, S2.A1]; for (let j = 0; j < Hc - 1; j++) for (let i = 0; i < Wc - 1; i++) { const t = T[j * Wc + i], a = T[j * Wc + i + 1], b = T[(j + 1) * Wc + i]; for (const lv of iso) if (((t - lv) * (a - lv) < 0) || ((t - lv) * (b - lv) < 0)) { const o = (j * Wc + i) * 4; D[o] = D[o + 1] = D[o + 2] = 255; } }
      g.putImageData(im, 0, 0); g.fillStyle = "#fff"; g.beginPath(); g.arc(ax * Wc, Hc / 2, 7, 0, 6.283); g.fill();
      g.strokeStyle = "#fff"; g.lineWidth = 3; g.beginPath(); g.moveTo(Wc - 120, 30); g.lineTo(Wc - 30, 30); g.lineTo(Wc - 44, 20); g.moveTo(Wc - 30, 30); g.lineTo(Wc - 44, 40); g.stroke(); g.font = "bold 22px system-ui"; g.fillStyle = "#fff"; g.fillText("travel", Wc - 196, 38);
      const mm = niceTicksF(0, L * 1000 / 3, 2)[1] || 1; g.fillRect(24, Hc - 22, mm / (L * 1000) * Wc, 7); g.fillText(`${mm} mm`, 24, Hc - 32);
      // label each contour at its trailing end on the weld axis
      labs.innerHTML = ""; const row = Math.round(Hc / 2); ["Tm", "1100", "Ac3", "Ac1"].forEach((n, k) => { let i0 = -1; for (let i = 0; i < Wc; i++) if (T[row * Wc + i] >= iso[k]) { i0 = i; break; } if (i0 > 8) { const x = 10 + i0 / 2, y = 8 + CH / 2 + (k % 2 ? 14 : -8); stx(labs, x - 3, y, n, { "text-anchor": "end", "font-size": 9, fill: "#fff", "font-weight": 600 }); } });
      let a = -1, b = -1; for (let i = 0; i < Wc; i++) if (T[row * Wc + i] >= S2.Tm) { if (a < 0) a = i; b = i; } const Lp = a < 0 ? 0 : ((b - a) / Wc) * L * 1000;
      out.innerHTML = `Travel ${sig(S2.v, 3)} mm/s (${mult === 1 ? "your setting" : "×" + mult}) · heat input ${sig(S2.HnetKJmm, 3)} kJ/mm · melt pool ≈ <b>${sig(Lp, 2)} mm</b> long · HAZ edge <b>${sig((rA - W.distanceAt(S2, model, S2.Tm)) * 1000, 2)} mm</b> from the fusion line`; }
    slider(ctl, "Travel speed × your setting", 0.5, 3, 0.25, 1, "×", (v) => { mult = v; draw(); }).fire();
  };
  FIGS.grain = FIGS.hallpetch;

  const _renderGlossary20 = renderGlossary;
  renderGlossary = function () {
    _renderGlossary20();
    document.querySelectorAll("#glossList .glItem").forEach((it) => { const dt = it.querySelector("dt"), k = dt && dt.id.replace(/^g-/, ""); if (!FIGS[k] || (k === "grain" && document.getElementById("g-hallpetch"))) return; it.classList.add("hasFig"); const old = it.querySelector("dd svg"); if (old) old.remove(); const box = document.createElement("div"); box.className = "figWrap"; box.dataset.fig = k; it.appendChild(box); });
    figObserve();
  };
  let figIO = null;
  function figObserve() { const boxes = document.querySelectorAll("#glossList .figWrap:not(.done)"); if (!("IntersectionObserver" in window)) { boxes.forEach(buildFig); return; } if (!figIO) figIO = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { figIO.unobserve(e.target); buildFig(e.target); } }), { rootMargin: "200px" }); boxes.forEach((b) => figIO.observe(b)); }
  function buildFig(b) { if (b.classList.contains("done")) return; b.classList.add("done"); try { FIGS[b.dataset.fig](b); } catch (err) { b.innerHTML = `<p class="small muted">Figure unavailable: ${esc(String(err.message || err))}</p>`; console.error(err); } }
  // redraw the figures that use your weld when the glossary is opened again
  $("glossary").addEventListener("toggle", () => { if ($("glossary").open) { document.querySelectorAll('#glossList .figWrap[data-fig="haz"], #glossList .figWrap[data-fig="cycle"], #glossList .figWrap[data-fig="isotherm"], #glossList .figWrap[data-fig="km"]').forEach((b) => { b.classList.remove("done"); b.innerHTML = ""; }); figObserve(); } });
  renderGlossary();

  // ===================== v21: one question at a time, clear Start =====================
  let lastCur = 0, wasReady = false;
  const _updateLocks21 = updateLocks; updateLocks = function () { _updateLocks21();
    const ready = !$("startBtn").disabled && !S.started; const fe = $("miniFe"); if (fe) { fe.hidden = !S.q[2]; const hr = fe.nextElementSibling; if (hr && hr.classList.contains("howRead")) hr.hidden = !S.q[2]; } $("setupFoot").classList.toggle("ready", ready);
    if (ready) $("startNote").innerHTML = "All four answers are set. <b>Press Start welding</b> to watch the weld being made and get the verdict.";
    let cur = 0; for (let n = 1; n <= 4; n++) if (!S.q[n] && !cur) cur = n;
    if (!S.started && cur && cur !== lastCur && lastCur) { const c = $("sc" + cur); c.classList.remove("open"); const r = c.getBoundingClientRect(); if (r.top < 70 || r.bottom > innerHeight) c.scrollIntoView({ behavior: "smooth", block: "center" }); }
    if (ready && !wasReady) { const f = $("setupFoot").getBoundingClientRect(); if (f.bottom > innerHeight || f.top < 0) $("setupFoot").scrollIntoView({ behavior: "smooth", block: "center" }); }
    lastCur = cur || 5; wasReady = ready; };
  updateLocks();

  // ===================== v22: guided tour that operates the page by itself =====================
  const TOUR = { on: false, paused: false, skip: false, i: 0, speed: 1, target: null, raf: 0 };
  const tourEl = document.createElement("div"); tourEl.id = "tourLayer"; tourEl.hidden = true;
  tourEl.innerHTML = `<div class="tourSpot" id="tourSpot"></div><div class="tourCur" id="tourCur" aria-hidden="true"><svg viewBox="0 0 24 24" width="28" height="28"><path d="M4 2.5l14.5 9.2-6.4 1.3 3.7 7.1-2.6 1.4-3.7-7.2-5.1 4.3z" fill="#fff" stroke="#1a1d22" stroke-width="1.5" stroke-linejoin="round"/></svg><span class="tourRip"></span></div>
    <div class="tourCard" id="tourCard" role="dialog" aria-live="polite"><div class="tcTop"><span class="tcN" id="tcN"></span><span class="tcSec" id="tcSec"></span></div><h4 id="tcT"></h4><p id="tcP"></p><div class="tcProg"><i id="tcBar"></i></div></div>
    <div class="tourBar" id="tourBar"><span class="tbLive"><i></i><span>Guided tour · running by itself</span></span><span class="tbStep" id="tbStep"></span>
      <button type="button" id="tbPause">${ic("pause")} Pause</button><button type="button" id="tbStop" class="stopX" aria-label="End the tour" title="End the tour">✕</button></div>`;
  document.body.appendChild(tourEl);
  const sleepT = (ms) => new Promise((res) => { let left = ms * TOUR.speed, last = performance.now(); const tick = (now) => { if (!TOUR.on) return res(); if (TOUR.skip) { return res(); } if (!TOUR.paused) left -= now - last; last = now; if (left <= 0) return res(); requestAnimationFrame(tick); }; requestAnimationFrame(tick); });
  const pick = (sel) => (typeof sel === "function" ? sel() : document.querySelector(sel));
  function placeSpot() { const sp = $("tourSpot"), el = TOUR.target; if (!el || !el.isConnected || el.offsetParent === null && getComputedStyle(el).position !== "fixed") { sp.style.opacity = 0; } else { const r = el.getBoundingClientRect(), pd = 6; sp.style.opacity = 1; sp.style.transform = `translate(${r.left - pd}px,${r.top - pd}px)`; sp.style.width = r.width + 2 * pd + "px"; sp.style.height = r.height + 2 * pd + "px"; }
    const cd = $("tourCard"), cr = cd.getBoundingClientRect(), vw = innerWidth, vh = innerHeight; let x = (vw - cr.width) / 2, y = vh - cr.height - 20;
    if (el && el.isConnected) { const r = el.getBoundingClientRect(); const below = r.bottom + 16, above = r.top - cr.height - 16; if (below + cr.height < vh - 8) y = below; else if (above > 64) y = above; else y = vh - cr.height - 16; x = Math.min(vw - cr.width - 12, Math.max(12, r.left + r.width / 2 - cr.width / 2)); if (r.height > vh * 0.62) { y = vh - cr.height - 16; x = vw - cr.width - 16; } }
    cd.style.transform = `translate(${x}px,${Math.max(60, y)}px)`; TOUR.raf = requestAnimationFrame(placeSpot); }
  async function focusOn(el, block) { TOUR.target = el; if (!el) return; const r = el.getBoundingClientRect(); if (r.top < 70 || r.bottom > innerHeight - 150 || block) { el.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: block || (r.height > innerHeight * 0.6 ? "start" : "center") }); await sleepT(750); } }
  async function clickIt(el) { if (!el || !TOUR.on) return; const cur = $("tourCur"), r = el.getBoundingClientRect(); cur.style.opacity = 1; cur.style.transform = `translate(${r.left + Math.min(r.width / 2, 60)}px,${r.top + r.height / 2}px)`; await sleepT(900); if (!TOUR.on) return; cur.classList.remove("rip"); void cur.offsetWidth; cur.classList.add("rip"); await sleepT(220); if (el.tagName === "SUMMARY") el.parentElement.open = true; else if (typeof el.click === "function") el.click(); else el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, view: window })); await sleepT(450); }
  function say(sec, t, p) { $("tcSec").textContent = sec; $("tcT").innerHTML = t; $("tcP").innerHTML = ""; }
  // caption types itself out, character by character, keeping bold and sub/superscripts
  async function typeOut(el, html) {
    const parts = html.match(/<[^>]+>|&[a-z#0-9]+;|[\s\S]/gi) || []; let out = "", n = 0; el.classList.add("typing");
    for (const ch of parts) { if (!TOUR.on) break; out += ch; if (ch[0] === "<") continue; n++;
      if (n % 2 === 0 || /[.,:;]/.test(ch)) { el.innerHTML = out + '<span class="caret"></span>'; await sleepT(/[.:;]/.test(ch) ? 140 : 26); } }
    el.innerHTML = html; el.classList.remove("typing"); }
  // each step: [section, title, text, target selector, action]
  const T = (sec, t, p, sel, act, wait) => ({ sec, t, p, sel, act, wait });
  const clickSel = (sel) => async () => clickIt(pick(sel));
  const TSTEPS = [
    T("Welcome", "This is WeldTherm", "It predicts how wide the melted zone and the heat-affected zone (HAZ) of a weld will be, how fast the weld cools, what the steel turns into, and whether the weld is acceptable. Sit back: the page will now operate itself.", ".topbar"),
    T("Overview", "Four stages, left to right", "<b>1 Choose your weld</b> → <b>2 Weld and watch</b> → <b>3 Understand the result</b> → <b>Check a real weld</b>. You can jump between them at any time from this row.", "#stepper"),
    T("Overview", "Indigo means: your input", "Anything with an indigo edge is yours to set. Plain text is worked out for you. Green ticks mean an answer is done.", ".editHint"),
    T("Step 1 · Choose", "Question 1: the welding process", "The process sets the arc efficiency (how much of V × I enters the plate) and typical settings. Here the tour picks <b>GMAW (MIG/MAG)</b>.", "#procChips", clickSel('#procChips [data-p="gmaw"]')),
    T("Step 1 · Choose", "Question 2: the steel", "The steel's chemistry gives its transformation temperatures (Ac1, Ac3, Ms) and carbon equivalent, which decide hardening and cracking risk. The tour picks <b>AISI 1524</b>, a C–Mn steel close to structural plate.", "#gradeCards", clickSel('#gradeCards [data-g="g1524"]')),
    T("Step 1 · Choose", "Where the steel sits on the iron–carbon diagram", "The marker shows the carbon content; the lines Ac1 and Ac3 are the temperatures that define the outer edge and the fine-grained part of the HAZ.", "#miniFe"),
    T("Step 1 · Choose", "Question 3: plate thickness", "Thickness decides whether heat flows down and sideways (thick plate, 3-D) or only sideways (thin plate, 2-D). The tour keeps 10 mm and confirms it.", "#sc3", clickSel("#next3")),
    T("Step 1 · Choose", "Question 4: what is a good weld?", "Limits for the cooling time t₈/₅ and the HAZ width. The reference box works them out for this steel and process from the steel maker's window and the 350 HV hardness guide.", "#sc4"),
    T("Step 1 · Choose", "Use the reference values", "One click copies the reference limits into the boxes. You can still type your own.", "#stdRef", clickSel("#stdUse")),
    T("Step 1 · Choose", "Confirm the limits", "All four questions are now answered; each folds to a green line that you can reopen with “Change”.", "#sc4", clickSel("#next4")),
    T("Step 1 · Choose", "Start welding", "The indigo bar appears when everything is set. Pressing <b>Start welding</b> runs the weld.", "#setupFoot", clickSel("#startBtn")),
    T("Step 2 · Weld and watch", "Two live views of the same weld", "Left: the plate from above, coloured by temperature as the arc travels. Right: a 3-D cut-away. Switch each between Top, Side and 3-D. The weld plays once, then stops when it has cooled.", ".viewer", null, 5200),
    T("Step 2 · Weld and watch", "Reading the colours", "Each HAZ zone has a fixed colour, named in words too: fusion zone, coarse-grained, fine-grained and intercritical HAZ. The temperature bar runs from room temperature to the melting point.", "#sideKey"),
    T("Step 2 · Weld and watch", "Front view: the cross-section", "The slice A–B across the weld. Zones fill in as the heat passes; dashed lines show where they will end up. Hover or drag the thermocouple to read temperatures.", ".stage"),
    T("Step 2 · Weld and watch", "The bench: change one thing at a time", "Voltage, current, travel speed, preheat and plate thickness. Type a value or use − / +. The small bar shows where the value sits in the usual range for this process.", "#kgrid"),
    T("Step 2 · Weld and watch", "Try it: more current", "The tour raises the current twice. Everything (views, verdict, numbers) updates at once.", "#kc_I", async () => { await clickIt(document.querySelector('#kc_I button[data-d="1"]')); await clickIt(document.querySelector('#kc_I button[data-d="1"]')); }),
    T("Step 2 · Weld and watch", "Ready-made jobs and published welds", "This menu loads typical jobs and the four published welds used to validate the model.", "#scenPick"),
    T("Step 2 · Weld and watch", "The verdict", "Good, borderline or bad, with the reasons in words (cooling time, HAZ width, hardness) and what to change to fix it.", "#gauges"),
    T("Step 2 · Weld and watch", "Your weld in one line", "The strip at the top keeps your settings and the key results in view while you scroll. Click the left half to jump back to the bench.", "#statusBar"),
    T("Step 2 · Weld and watch", "Instruments", "Heat input, the t₈/₅ dial against your window, the HAZ ruler and the heat-flow model in use.", '[data-tab="inst"]', clickSel('[data-tab="inst"]')),
    T("Step 2 · Weld and watch", "Weld properties", "Hardness, cracking risk, toughness, strength, distortion, penetration, cooling rate and productivity, grouped into: will it crack, will it perform, shape and output.", '[data-tab="props"]', clickSel('[data-tab="props"]')),
    T("Step 2 · Weld and watch", "What do you want?", "Tick what matters (no cracking, tough HAZ, narrow HAZ, fast welding) and it searches current, speed and preheat for settings that deliver it.", '[data-tab="need"]', clickSel('[data-tab="need"]')),
    T("Step 2 · Weld and watch", "Microstructure", "What the steel turns into at each zone: the phases, a drawn micrograph and what to look for under the microscope.", '[data-tab="micro"]', clickSel('[data-tab="micro"]')),
    T("Step 3 · Understand", "Eight pages along the thermal cycle", "Heat, zones, cooling, diagrams, studies, check, window and summary, laid out along the weld's heating and cooling curve. The tour opens a few.", "#stepper", clickSel('#stepper [data-step="3"]')),
    T("Step 3 · Understand", "Heat: melt pool and widths", "Isotherms around the arc, the fusion-zone and HAZ widths, with every equation one click away.", "#st1", clickSel('#railSvg .node[data-n="1"]')),
    T("Step 3 · Understand", "Cooling: t₈/₅ and preheat", "Thermal cycles at chosen distances, the EN 1011-2 cooling time and how preheat changes it.", "#st3", clickSel('#railSvg .node[data-n="3"]')),
    T("Step 3 · Understand", "Diagrams: what the steel turns into", "Your cooling curve on the steel's transformation diagram, giving the phase mix and hardness.", "#st9", clickSel('#railSvg .node[data-n="9"]')),
    T("Step 3 · Understand", "Window: the best settings", "Every current and speed combination is tested against your limits; the three fastest passing settings stand on the podium.", "#st6", clickSel('#railSvg .node[data-n="6"]')),
    T("Check a real weld", "Measure a weld photo", "Upload an etched cross-section with a ruler, click the scale, the fusion zone and the HAZ, and see measured against predicted with the % difference.", "#st5", clickSel('#railSvg .node[data-n="5"]')),
    T("Check a real weld", "Watch it measured", "The tour runs the built-in demonstration on a drawn example: two scale clicks, two fusion-line clicks, the HAZ edge, then the comparison.", "#imgWrap", async () => { const b = $("wizDemo0") || $("wizDemo"); if (b) await clickIt(b); }, 9000),
    T("Reference", "Glossary with interactive figures", "Every term in plain words. Ten terms have live figures: stress–strain, Vickers hardness, your HAZ, thermal cycles and more.", "#glossary", async () => { $("glossary").open = true; await sleepT(300); }),
    T("Reference", "The user manual", "Inputs, outputs, a worked example with screenshots, warnings and limits. Open it from the header at any time.", "#manualBtn"),
    T("Your turn", "That is the whole tour", "Change set-up in step 1 to start your own weld, or press <b>Weld again</b> to replay. The tour button stays at the top of the set-up stage.", "#stepper"),
  ];
  async function runTour() {
    if (TOUR.on) return; TOUR.on = true; TOUR.paused = false; TOUR.i = 0; tourEl.hidden = false; document.body.classList.add("touring"); TOUR.raf = requestAnimationFrame(placeSpot); $("tourBanner").hidden = true;
    for (TOUR.i = 0; TOUR.i < TSTEPS.length && TOUR.on; TOUR.i++) {
      const st = TSTEPS[TOUR.i]; TOUR.skip = false; $("tcN").textContent = `${TOUR.i + 1} / ${TSTEPS.length}`; $("tbStep").textContent = `Step ${TOUR.i + 1} of ${TSTEPS.length}`; $("tcBar").style.width = ((TOUR.i + 1) / TSTEPS.length) * 100 + "%";
      say(st.sec, st.t, st.p); const el = pick(st.sel); await focusOn(el); if (!TOUR.on) break; await typeOut($("tcP"), st.p); if (!TOUR.on) break;
      try { if (st.act) { await sleepT(1100); TOUR.skip = false; await st.act(); TOUR.target = pick(st.sel) || TOUR.target; } } catch (e) { console.warn("tour step", e); }
      const read = st.wait || Math.min(5200, Math.max(2200, st.p.replace(/<[^>]+>/g, "").length * 14)); TOUR.skip = false; await sleepT(read);
      $("tourCur").style.opacity = 0;
    }
    endTour();
  }
  function endTour() { TOUR.on = false; cancelAnimationFrame(TOUR.raf); tourEl.hidden = true; document.body.classList.remove("touring"); TOUR.target = null; updBanner(); }
  $("tbPause").onclick = () => { TOUR.paused = !TOUR.paused; $("tbPause").innerHTML = TOUR.paused ? `${ic("play")} Resume` : `${ic("pause")} Pause`; tourEl.classList.toggle("paused", TOUR.paused); };
  $("tbStop").onclick = endTour;
  document.addEventListener("keydown", (e) => { if (!TOUR.on) return; if (e.key === "Escape") endTour(); else if (e.key === " ") { e.preventDefault(); $("tbPause").click(); } });
  // banner: only at the input stage
  function updBanner() { const b = $("tourBanner"); if (!b) return; b.hidden = TOUR.on || !!S.started || sessionStorage.getItem("wtTourHide") === "1"; }
  $("tourGo").onclick = runTour; $("tourLater").onclick = () => { try { sessionStorage.setItem("wtTourHide", "1"); } catch (e) {} updBanner(); };
  const _updateLocks22 = updateLocks; updateLocks = function () { _updateLocks22(); updBanner(); };
  updBanner();
  window.WTtour = { run: runTour, end: endTour, state: TOUR };
  paintStaticIcons();
  buildRail(); go(1); setProc("gtaw"); recompute(); requestAnimationFrame(tick);
})();
