# Data dictionary — WeldTherm (Group 3)

Raw files in `data/raw/` are never edited. Files in `data/clean/` are written only by `notebooks/analysis.ipynb`, except `materials.csv`, which is a curated constants table (every row cites its source). Missing values are left blank.

## data/raw/test_cases.csv — welding parameters of the practice cases (one row per weld)

| Column | Meaning | Unit | Type | Source |
|---|---|---|---|---|
| case_id | Case label (P = Poorhaydari et al. 2005, M = trial number in doi 10.1515/htmp-2022-0305) | – | text | this project |
| image_file | File name of an etched macrograph in `data/images/`, if one is stored | – | text | blank: no open-licence macrograph stored (rule A6) |
| process | Welding process and the arc efficiency η used | – | text | paper |
| voltage_v | Arc voltage | V | number | paper |
| current_a | Welding current | A | number | paper |
| speed_mm_s | Travel speed (200 mm/min = 3.333 mm/s) | mm/s | number | paper |
| thickness_mm | Plate thickness | mm | number | paper |
| preheat_c | Initial plate temperature T₀ | °C | number | paper (room temperature, 25 °C, where not stated) |
| source | Paper and table the row was taken from | – | text | – |

## data/raw/measured_widths.csv — measured results reported in the papers

| Column | Meaning | Unit | Type | Source |
|---|---|---|---|---|
| case_id | Joins to test_cases.csv | – | text | – |
| fz_measured_mm | Fusion-zone width at the top surface (for the GMAW cases: bead width W, which includes deposited metal) | mm | number | paper |
| haz_measured_mm | HAZ width on one side, from the etched section | mm | number | paper |
| t85_measured_s | Measured cooling time 800 → 500 °C (thermocouple) | s | number | paper |
| eta | Arc efficiency used for the case | – | number | paper (0.75) / EN 1011-1 (0.8 for GMAW) |
| material | Joins to materials.csv | – | text | – |
| haz_definition | How the paper defines the width | – | text | paper |
| source | Paper and table | – | text | – |

## data/clean/materials.csv — thermal and transformation constants

| Column | Meaning | Unit | Type |
|---|---|---|---|
| material | Material name | – | text |
| k_w_mk | Thermal conductivity k | W/m·K | number |
| rho_c_j_m3k | Volumetric heat capacity ρC | J/m³·K | number |
| alpha_m2_s | Thermal diffusivity α = k/ρC | m²/s | number |
| t_melt_c | Temperature taken as the fusion boundary (melting point or solidus) | °C | number |
| a1_c | Temperature taken as the outer HAZ boundary (A₁, or the author's HAZ-edge temperature) | °C | number |
| a3_c | A₃, upper limit of the intercritical HAZ | °C | number |
| source | Reference for the values | – | text |

## data/clean/results.csv — measured vs predicted (written by the notebook)

| Column | Meaning | Unit | Type |
|---|---|---|---|
| case_id | Case label | – | text |
| heat_input_kj_mm | Net heat input ηVI/v | kJ/mm | number |
| model | Model chosen automatically (thick if thickness ≥ EN 1011-2 transition thickness, else thin) | – | text |
| fz_measured_mm | Measured fusion-zone width | mm | number |
| fz_predicted_mm | Predicted fusion-zone width, 2 × distance to the Tm isotherm | mm | number |
| haz_measured_mm | Measured HAZ width, one side | mm | number |
| haz_predicted_mm | Predicted HAZ width, distance(A₁) − distance(Tm) | mm | number |
| difference_percent | (haz_predicted − haz_measured) / haz_measured × 100 | % | number |
| t85_s | Predicted t8/5, EN 1011-2 (2-D for thin, 3-D for thick) | s | number |

`data/clean/results_detail.csv` adds: dt_mm (transition thickness), haz_thick_mm and haz_thin_mm (both bounds), fz_thick_mm, fz_thin_mm, haz_closed_thick_mm and haz_closed_thin_mm (closed forms used by Poorhaydari et al.), t85_ros_thick_s and t85_ros_thin_s (Rosenthal t8/5), t85_measured_s, fz_difference_percent and F_weighting (Poorhaydari Eq. 19).

## Instructor test images (uploaded in the app)

JPG or PNG of an etched transverse section with a ruler or scale bar in the picture. The app asks for two clicks on the ruler (and the known length in mm), then clicks across the fusion zone and across the HAZ.

## Sources of the practice and example cases

| case | process | source | notes |
|---|---|---|---|
| P1, P2, P3 | GTAW | Poorhaydari et al. 2005, Welding Journal 84(10) 149-s | measured HAZ and t8/5 |
| M2, M10, M8 | GMAW | Thakar et al. 2023, HTMP 42, 20220305 (open access) | 12 mm S690QL, Table 6 |
| MM0 | MIG | Mamat et al. 2022, Metals 12(2) 315 (CC BY) | 4 mm SPCC, plasma current 0 A, Table 4; HAZ side not stated |
| SAW1 | SAW | CWB Group article table | representative values; plate thickness and steel constants assumed (generic carbon steel) |

The images in `examples/` are synthetic drawings made to these published widths and labelled as drawings; they are not photographs.
