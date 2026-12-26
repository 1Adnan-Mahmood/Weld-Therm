# WeldTherm: weld thermal simulator (Rosenthal model and HAZ prediction)

MME-429(L) Welding & Joining, Group 3 · Metallurgy & Materials Engineering.

Static web app (no build step). Open `index.html`, or deploy the folder to Vercel (Framework preset: Other, no build command).

## How the page works
Step 2 has tabs under the bench: Instruments (gauges), Weld properties (HAZ hardness from Maynier hardnesses mixed by the predicted phase fractions with a 350 HV guide, cracking risk, toughness, strength, distortion, penetration, productivity, cooling rate), What do you want? (tick several requirements; conflicting ones are switched off with the reason; an optimiser searches current, speed and preheat in the technique's range and reports the best compromise or which pair cannot be met), and Microstructure (schematic micrographs of how the steel at a chosen point evolves: base metal, Ac1, Ac3, peak grain growth, transformation during 800-500 °C, room temperature with hardness).
Step 1 is guided: questions unlock one after another (technique → steel → thickness → good-weld limits), with a live 'what to expect' panel (power density, efficiency, hydrogen, predicted HAZ microstructure, heat flow) whose terms link to the glossary. Examples and knob ranges follow the chosen technique. A loading overlay blocks clicks while the page changes. A pop-up explains every calculation.
Three steps open one at a time (1 Choose your weld, 2 Weld and watch, 3 Understand the result); details sit in fold-outs. Step 2 shows two views side by side (each Top, Side or 3-D) plus the front view of the slice A–B. Choosing a steel or editing a composition places it on the Fe–C diagram with its lever-rule phase split.
Step 1 (set-up, collapses after Start welding): technique, steel grade, thickness, and the limits a good weld must meet. Step 2: change voltage, current, speed and preheat; a verdict (good / risky / bad, with fixes) reacts. Step 3: one-click 'try this' changes against your set-up. Anything editable has a dotted blue-violet edge and a ✎. Views label the weld line C→D and the observed section A–B (crossing at O), matched in the cross-section.

A virtual weld bench: a power-source console (process chips and knobs for V, I, speed, thickness, preheat, steel properties), a dark stage where the arc travels across the plate with the HAZ freezing in behind it, a draggable thermocouple with a live cross-section, and instrument gauges (heat input, t8/5 dial, HAZ ruler, heat-flow regime, verdict lamp). Views: top, side (section along the weld line) and a 3-D cut-away block, each marking the observed section through the thermocouple. Start from a job: the course brief, the three published cases, or common commercial jobs (AISI 1018, 1524, 1045, 4140, 4340; mid-range SAE compositions).

Below it, a rail shaped like a weld thermal cycle leads through 7 pages: 1 Heat input and the melt pool; 2 Peak temperatures and the HAZ zones (with the Fe–C diagram); 3 Cooling and t8/5; 4 Transformation diagrams (TTT curves from the Li et al. 1998 model with the weld's cooling curves, predicted HAZ phase fractions, critical temperatures three ways, an Fe–C–M composition corner); 5 Parameter studies (one-variable sweep with scaling exponents, side-by-side runs); 6 Process window (current × speed map coloured by the limit each setting fails, constant heat-input lines, fastest passing setting, hover read-out, click to apply); 7 Summary and data. Steel chemistry (Andrews Ac1/Ac3/Ms, CE(IIW), Pcm) is edited in set-up question 2 under 'Adjust the chemistry (optional)'. The image-based macrograph check page is retired from the rail; its code (station st5) is kept and can be restored by adding node 5 back to NODES.

Processes: GTAW (141), SMAW (111), GMAW (135), FCAW (136), SAW (121), plasma (15), or your own efficiency. Thermal efficiency k from EN 1011-1 (SAW 1.0; MMA, MAG, FCAW 0.8; TIG, plasma 0.6). Choosing a process loads illustrative starting settings (not a WPS).

## What it does (the 7 outputs)
1. Temperature map around the moving arc with Tm, 1100 °C, A3 and A1 isotherms (Rosenthal thick or thin plate).
2. Results: net heat input, fusion-zone and HAZ widths, model used and why (EN 1011-2 transition thickness, relative thickness τ).
3. Thermal cycles at the fusion line, CG/FG edge, A3 edge, HAZ edge and base metal.
4. HAZ sub-zone map (CG, FG, IC, subcritical) with widths.
5. Image check: upload JPG/PNG, two clicks set the scale, clicks measure FZ and HAZ, measured vs predicted and % difference, weighting factor F.
6. t8/5 (EN 1011-2 2-D/3-D) and Rosenthal cooling rate, preheat slider and minimum preheat for a target t8/5.
7. Procedure optimizer: feasible current–speed window for a t8/5 range and a maximum HAZ; downloadable procedure summary and results.csv / materials.csv.

Self-checks (doubling current widens the HAZ, preheat lengthens t8/5, symmetry, monotonic peak temperature) rerun on every change. Zero speed or a missing value gives a warning instead of a number.

Step 2 has a "Which knob controls what?" parameter guide: the chain settings → heat input → thermal cycle → microstructure → properties with the bench's live values, and a matrix of how current, voltage, speed, preheat, thickness, efficiency, hydrogen practice and pass count move heat input, t8/5, hardness, toughness, HAZ width, penetration, cracking risk and distortion.
A model-limits note is always visible under the step bar. The loading animation makes one pass whose duration is the measured time of that action (running average stored in the browser). The process-window map and parameter sweep are computed only when their page is open, which cuts a typical update from several seconds to under one.

## Live status and quick start
Once the bench is open, a status bar stays at the top of the page: process and efficiency, net and gross heat input, active model, FZ and HAZ widths, t8/5 and a risk flag (HAZ hardness against 350 HV, t8/5 against the window). A "Quick start" row loads complete jobs in one click (default TIG, thick plate with preheat, thin sheet, heavy SAW) or practice cases P2 and M10. Page 3 adds a thermal-cycle table at any distances (peak temperature, time of peak, zone, local t8/5) and the cooling rate at any temperature; page 1's isotherm map reads out the temperature under the mouse; page 7 ranks the ten fastest passing settings with their t8/5 error and downloads all passing settings as CSV; page 8 compares the thick- and thin-plate solutions side by side and shows the unrounded results as JSON.

## The live weld
The weld runs once: the arc crosses the plate, the cooling phase plays 6× faster, and the animation stops when the plate has cooled past the t8/5 range, with a "Replay the weld" button. The top and 3-D views show process-specific details: bead ripples, heat-tint (oxide) colours beside the HAZ at their predicted peak-temperature distances (650, 480, 370, 300 and 240 °C), slag over the bead for SMAW and FCAW, unfused flux for SAW, a shielding-gas halo for TIG, MIG/MAG and plasma, the filler wire or coated electrode, and spatter for SMAW, MIG/MAG and FCAW.

## Glossary
61 terms in six groups (process, heat and temperature, weld zones, steel phases and diagrams, properties and testing, treatments), searchable, with sketches for the HAZ zones, the thermal cycle, the Vickers indent, the stress–strain curve and residual stress. Open it from the "📘 Glossary" button above the views or from any underlined term.

## Reading aids
Every graph has a "📖 How to read this graph" fold-out underneath it (what it shows, how to read it, what it tells you, what to keep in mind), and the main ones add a "Right now" line with the live value. The Weld properties tab opens with a one-line verdict and groups the cards into "Will it crack?", "Will it perform?" and "Shape, distortion and output"; each card gives the value, a status, one plain sentence, the technical detail and the knobs that change it. The Microstructure tab opens with what happens at the chosen point and what it ends up as (phase-fraction bar, hardness), and each numbered stage shows a phase bar and what to look for in the picture.

## Weld check (output 5)
Reachable from the step bar ("Check a real weld"), from step 2 ("Validate the prediction") and as page 6 of the rail. Upload an etched cross-section, or practise on one of four drawn examples in `examples/` (synthetic sections drawn to the published widths of four welds from four different sources: P2 (GTAW, Poorhaydari 2005), M10 (GMAW, Thakar 2023), MM0 (MIG, Mamat 2022) and SAW1 (SAW, CWB Group) and labelled as such on the image; choosing one loads that weld's settings). A guide panel beside the image gives one instruction at a time (step 1 of 4: scale, then fusion zone, then HAZ, then the result), with a small diagram of where to click, a 3× magnifier that follows the mouse, and a "Show me how" demo that plays the six clicks on a drawn example. After the scale, fusion-zone and HAZ clicks, a check-result panel gives a headline verdict, the main reason, and up to eight pass/look-at checkpoints (scale resolution, level clicks, HAZ starting on the fusion line, FZ and HAZ agreement, thick–thin bracket, plausible arc efficiency). The model's predicted edges are drawn on the image, each width is shown on a bar against the thick–thin range and a ±10 % agreement band, and the page back-calculates the arc efficiency that would match the measurement and lists the likely physical reasons for the gap. On the examples, "Show the drawn widths" reports the user's own measuring error.

## Repository layout
```
weldtherm/
├── index.html, app.js, weld-core.js, widget.js   ← the web app (static; deploy the folder on Vercel)
├── data/
│   ├── raw/test_cases.csv          ← practice-case welding parameters (never edited)
│   ├── raw/measured_widths.csv     ← widths and t8/5 measured in the papers (never edited)
│   ├── clean/materials.csv         ← curated constants, each row with its source
│   ├── clean/results.csv           ← measured vs predicted (written by the notebook)
│   ├── clean/results_detail.csv    ← thick/thin bounds, closed forms, weighting factor F
│   └── data_dictionary.md          ← every column: meaning, unit, type, source
├── examples/example_*.jpg        ← four drawn (synthetic) macrographs for practice, manifest.json gives their widths
├── notebooks/analysis.ipynb        ← cleaning, independent Python model, cross-checks, self-checks, figures
├── notebooks/figures/              ← haz_validation.png, isotherms_brief_example.png
├── tests/test-core.js              ← physics unit tests (node tests/test-core.js)
├── tests/graph-checks.js           ← trend checks for every graph in the app (node tests/graph-checks.js)
├── tests/dump-predictions.js       ← writes tests/js_predictions.json for the notebook's JS-vs-Python check
├── notebooks/requirements.txt     ← for the notebook (kept out of the root so Vercel serves the site as static files)
├── vercel.json                     ← tells Vercel: static site, no build
└── README.md
```
The brief's template has a Streamlit `app/app.py`; WeldTherm's app is the static web page above (no server needed), so `App:` and `Website:` in URL.txt can be the same Vercel address.

## Practice cases and validation
Six bead-on-plate welds from two open-access papers:
- Poorhaydari, Patchett & Ivey, Welding Journal 84(10) 149-s (2005): autogenous GTAW, 12.2 V, 150 A, η 0.75, 8 mm Grade 690 steel, three speeds. Measured HAZ 1.86, 4.80, 7.40 mm; measured t8/5 1.8, 17.2, 37.7 s.
- Thakar et al., "Performance optimization and investigation of metal-cored filler wires for high-strength steel during gas metal arc welding", High Temperature Materials and Processes 42 (2023) 20220305, doi 10.1515/htmp-2022-0305 (open access): GMAW with metal-cored wire on 12 mm S690QL, 200 mm/min, trials M2, M10, M8.
- Mamat et al., Metals 12(2) 315 (2022), doi 10.3390/met12020315 (CC BY): MIG on 4 mm SPCC, plasma current 0 A, case MM0.
- CWB Group article table of representative heat-input conditions: SAW 600 A, 28 V, 5.1 mm/s, HAZ 3.1 mm, case SAW1 (plate thickness assumed).

Results (notebook, `data/clean/results.csv`): for the GTAW welds the measured HAZ lies between the thick- and thin-plate solutions in all three cases, and the app reproduces the paper's own closed-form widths (1.76/2.05, 3.05/6.16, 3.93/10.27 mm) and Rosenthal t8/5 values exactly. For the GMAW welds the model over-predicts the HAZ (+114 to +159 %), because part of the arc energy melts the filler wire and A1 of the quenched-and-tempered steel was assumed. The Python re-implementation in the notebook agrees with the app's JavaScript to better than 0.001 % on the six cases and on 60 random settings.

No macrograph images are stored: the papers' figures are not under an open licence (rule A6). For the instructor test, upload your own etched section with a ruler in the picture.

## References
Rosenthal (1946) Trans. ASME 68, 849–866; Kou, Welding Metallurgy 2nd ed. (2003) Ch. 2; Easterling (1992); Adams (1958) Welding Journal 37(5) 210s–215s; EN 1011-2 Annex D; Poorhaydari et al. (2005); Abramowitz & Stegun §9.8; Andrews (1965) J. Iron Steel Inst. 203, 721–727 (Ac1, Ac3, Ms); IIW carbon equivalent and Ito–Bessyo Pcm.

## Compact layout (v19)

- **Bench:** a compact grid of the main settings (voltage, current, speed, preheat, plate, efficiency) with − / + buttons, a typed value and a small bar showing where the value sits in the usual range for the chosen process (amber when outside). The full sliders and notes are folded under "Sliders and notes". Ready-made jobs and the four published welds load from one dropdown.
- **Weld passport:** the sticky strip shows your settings in short form (click to jump to the bench) and the results as numbers plus a t8/5 gauge against your window and a risk dot.
- **Reference values for the limits (step 1, question 4):** worked out for the chosen steel, process, plate and preheat. Shortest t8/5 = the larger of the steel maker's minimum and the cooling time that keeps the coarse-grained HAZ at or below 350 HV (Maynier hardness from the predicted phases); longest t8/5 = the maker's maximum; largest HAZ = the HAZ these settings give at the longest t8/5 (no standard sets a HAZ width). "Use these values" copies them into the limits. Advisory only: a real WPS is qualified by a PQR.
- **Answered set-up questions** fold to one line that shows the answer; click to reopen.
- **Process window:** the three fastest passing settings are shown as a podium with "Put on bench"; the next seven are folded; all passing settings download as CSV.
- **Thick vs thin plate:** butterfly bars, thick on the left, thin on the right, the active model highlighted.

## Interactive figures in the glossary (v20)

Ten terms carry an interactive, to-scale figure instead of a sketch:
- **Stress–strain curve:** base metal vs martensitic HAZ, a strain slider (or hover) moves along the curve while a tensile bar stretches, necks and breaks; the region (elastic, Lüders plateau, work hardening, necking) is named.
- **Vickers hardness:** side and top views of the 136° indent, load (HV1–HV30) and diagonal controls, HV = 1.8544·F/d² with the 350 HV guide on a gauge.
- **HAZ:** your weld's cross-section coloured by peak temperature from the Rosenthal model, zone edges drawn as contours; hover reads the peak temperature and zone.
- **Thermal cycle:** your weld's T(t) at any distance from the fusion line, with the family of cycles across the HAZ coloured by peak temperature and t8/5 marked.
- **Isotherm:** the surface temperature field around the moving arc with Tm, 1100 °C, Ac3 and Ac1 contours; a travel-speed slider shows the teardrop stretching.
- **Residual stress:** Masubuchi–Martin distribution with yield and half-width sliders and stress arrows on a plate sketch.
- **Hall–Petch:** a to-scale ferrite grain map for ASTM G 1–12 with the σy–d^−½ line.
- **Charpy toughness:** ductile-to-brittle transition curves (base metal vs CGHAZ), 27 J line, and fracture faces showing % shear.
- **Koistinen–Marburger:** martensite fraction vs temperature using Ms from your steel's chemistry, with laths filling an austenite grain.
- **Heat tint:** temper-colour scale vs surface temperature.

The stress–strain, Charpy and tint curves use representative values and say so in their captions; the HAZ, cycle and isotherm figures are computed live from the same model as the rest of the app.

## Layout and colour (v21)

- **Indigo means "needs your input"**: unanswered choices, number boxes, sliders and dropdowns are indigo-edged. The question you are on has an indigo frame and a "Your turn" tag. Green means done, amber means check, red is used only for mistakes.
- **Step 1 is one question at a time**: the current question opens at full width, answered ones fold to a green line showing the answer (click "Change" to reopen), and locked ones are a single grey line. No more tall empty columns.
- **Start welding** turns into a highlighted indigo bar with a pulsing button once all four answers are set, and the page scrolls to it.
- **Weld and watch**: the two live views use the full width with the colour key underneath; the front view is wider, with the verdict beside the "check a real weld" card below it.
- **New logo**: a weld cross-section coloured by peak temperature, the arc and electrode above it, and a thermal cycle with the t8/5 window; the favicon matches.

## Guided tour, user manual and icons (v22)

- **Guided tour:** while the page is at the set-up stage, a banner at the top offers "Start the guided tour". The page then operates itself (about 3 minutes): it answers the four set-up questions, starts the weld, changes the current, opens each tab, visits step-3 pages, runs the measuring demo on a drawn section and opens the glossary. A spotlight and caption explain each step; captions type themselves out; the bar at the top has Pause (Space) and ✕ to end the tour (Esc).
- **User manual:** `manual.html` (linked from the header, the tour banner and the footer), with screenshots in `manual/img/`, the upload template `manual/case_template.csv` and a 4-page A4 PDF `manual/WeldTherm_User_Manual.pdf` for the submission folder `4_User_Manual/`. It follows the brief's eight points and maps the worked example to instructor tests 1–6.
- **Icons:** all emoji were replaced with a consistent SVG icon set (gauge, tensile specimen, micrograph, Vickers indent, Charpy specimen, Fe element tile, medals…).
- **Input warnings on the compact bench:** an empty or zero value turns its cell red and the message is shown directly under the bench.
