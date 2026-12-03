# S1 Kinematic flow and cell-behaviour model (design note; owner: hemodynamics-sim-engineer)

Status: DRAFT for GATE 1 - written 2026-12-03. Revised 2026-12-03 after the science review (`docs/reviews/bio-2026-12-03-ART_BIBLE-S1.md`: APPROVE WITH CHANGES; its changes are applied here). Then corrected after the refute check `docs/research/R10-sound-facts-refute-check.md` (second heart sound at 320 ms; run lengths of the two time-lapses). Cost review: `docs/agent/PERF_BUDGET.md` D.3 (conditions accepted). Human review pending
Revised 2026-12-03 16:54 +0800 (T-004 step 10, last follow-ups before GATE 1; list in J.6): the seat of UI_RULES UI-15
("wall as floor", eye 1.20 m above the wall, no hover); the hull as a RIDGE with the full lift rule (E.7) - which fills
the former keep-out hole of the lane table and so raises N by 9% (label about 310 at the default tier P100 in Scene 1);
the forward view and the worked wall at 4.2-6.1 m (C.4d-f, F.2a); S3-05 stage and replay factor stated for signature
(F.3); the picture form of S1-07 with its scale foot (D.7); the tier decision of the budget after DC-020 (P100 the
default tier, P50 the first fallback, P25 the floor; S1-07 full shell at P100, reduced at P50, picture at P25).

Revised 2026-12-04 (T-005 step 3; list in J.7): the white-cell search assist of D.5 as built - one white lane of the
scan zone placed in front of the seat at build, moves along that lane only while unseen, measured waiting times.

Status of this file: ALL PARTS WRITTEN (A, B, C, D, E, F, G, H, I, J) and revised after the science review (findings SH-01 to
SH-05, FM-01 to FM-14, rulings C-01 to C-22; the list of what changed is J.5), then brought in line with UI_RULES, SCENES (fourth revision) and the M4 budget (J.6). Nothing in it is built or measured, and
nothing has been read by a human reviewer.

What this note is: the equations, parameters and cost estimate of the real-time blood-flow and cell-behaviour model for all
scenes, for approval at GATE 1 (T-004 step 7b). No code exists; nothing in `src/` changes before GATE 1 (D-004).

Rules this note follows
- The only source of numbers is `docs/content/FACTS.md` (174 rows since commit cdcbf98; not approved by a human). Rows
  F-162 to F-166 (sounds) and the 22 amendments of the science review came after the first draft; where an amendment
  changes a row that this note cites, the row id is cited and the amended wording is used. Every parameter cites a row
  (`F-xxx`). A number without a row carries one of two marks: "design choice" (a value chosen by this note; needs sign-off)
  or "hypothesis" (a cost or capacity figure that only a headset measurement can settle).
- A row marked Disputed or Unverifiable is used only as a labelled design choice, and the text says so.
- A number this note needs and that has no row is listed in part J ("Missing facts"); the default taken there is a design
  choice, not a fact.
- Comfort rule ids `RC-xx` / `RU-xx` are those of `docs/research/R4-comfort-ui-adolescents.md` (fact-checked; proposals with
  low confidence, to be tuned by device checks). Step ids `S1-03` are those of `docs/lesson/SCENES.md` (draft). Experiment
  ids `E-R3-xx` are those of `docs/research/R3-realtime-techniques-quest.md`. Defaults `Q-xx` are in `docs/agent/BACKLOG.md`.
- Arithmetic is shown so that a reviewer can redo it. Rounding: three significant digits unless a row gives fewer.
- Proposed label and card texts are English intent for `docs/content/SCRIPT.md`; the student strings are Mongolian and
  belong to `lesson-designer` and `biomedical-content-expert`. No student string calls a platelet a "cell" (FACTS
  Ruling P, F-158); internal object names such as `Cell_Platelet_Active` are not affected. Every definition of a heart
  attack is limited to "the classic heart attack" (F-113).
- "Review" below means `docs/reviews/bio-2026-12-03-ART_BIBLE-S1.md`; its finding ids are SH-xx and FM-xx. Its FACTS
  amendments are called "review amendment n" here, because A-01 to A-17 are this note's audit assertions.

Symbols used throughout

| Symbol | Meaning | Value and row |
|---|---|---|
| M | magnification of the view | 20,000 in Scenes 1-3 (F-143); 100 in Scene 4 (F-155, a recommendation: the label states the value used) |
| D, R | lumen diameter and radius in scene units at 20,000x | D = 60 m, R = 30 m (3.0 mm lumen, F-029, F-145) |
| s | coordinate along the vessel axis, positive downstream, s = 0 at the cockpit | - |
| y | distance from the wall towards the axis (y = R - r) | - |
| a | arc coordinate along the wall, across the flow, a = 0 at the cockpit | - |
| V | mean velocity over the cross-section | 13.9 cm/s real (F-042) |
| g_w | wall shear rate of the parabolic profile, g_w = 8 V / D | 370 per second over the beat (372 unrounded). Within the beat: systole 113 (mean) and 355 (peak), diastole 521 (mean) and 913 (peak) (F-048 with review amendment 5; the row's "110" and "900" are a systolic mean and a diastolic peak) |
| K | slow-motion factor: 1 second shown = 1 / K second real | 5,000 near the seat, PROVISIONAL (F-151, Unverifiable: a design choice until device check DC-R4-01). The strip says "about 5,000x": every slow-motion figure is good to a factor of about two (C.1, ruling C-22) |
| tau | shown time (what the student's clock measures), seconds | - |
| w | heartbeat waveform, flow divided by its time-mean (part C.5) | built from F-040, F-041, F-044 |
| q | flow as a fraction of resting flow (1 healthy, 0 occluded) (part C.7) | F-065 for the plateau; the fall-off is a design choice |
| G | accumulated wall shear strain in shown time: dG / dtau = g_w x w x q / K | dimensionless; 0.074 per second at K = 5,000, w = q = 1 |
| N | thinning factor: 1 of N red cells is drawn in the scan zone (part D) | computed from the build: N = 78,375 / (full-detail red instances). Default tier P100 (since DC-020, budget G.0b): about 310 in Scene 1, about 520 in Scenes 2-3; first fallback P50: about 640 and about 1,000; floor P25: about 1,200 and about 2,200 (computed 1,244 and 2,177) (H.3); read by the label from the same constant (F-148) |
| y_eye | distance of the design eye from the wall | 1.20 m, binding for every student (B.2; UI_RULES UI-15: tolerance +0.10 m, -0) |

## A. Scope and honesty statement

### A.1 Three kinds of content

Everything that moves in the lesson belongs to exactly one of three kinds. The kind decides what a reviewer checks and what
the student is told.

| Kind | Definition | What is in it | What makes it true |
|---|---|---|---|
| 1. Simulated (kinematic) | Position and rotation of a cell follow in closed form from a prescribed velocity field and sourced parameters. Nothing is authored per cell | Advection of red cells, platelets and white cells in the straight segment (C.1-C.3); rotation of cells from the local shear (E.2); the tracer line (S1-08); speed-up through a narrowing by continuity (C.7); flow stop at occlusion and return after the stent | The field is a formula with rows (F-042, F-048, F-049, F-064); the audit recomputes speeds from positions (part I) |
| 2. Authored animation of a sourced behaviour | The behaviour and its order have rows; the rates, paths and counts are written by hand as curves over a scene clock | LDL entry and retention (F-070 to F-072); monocyte arrest, entry, foam cell (F-062, F-073, F-074); plaque geometry over the age clock (F-078, F-085, F-086, F-088, F-159); the tear (F-099); platelet capture and shape change (F-018, F-101); fibrin growth (F-106, F-109); red-cell trapping and occlusion (F-107); balloon and stent (F-123, F-161); muscle loss on the cockpit screen (F-114, F-115) | The order and direction have rows; each rate is marked "authored" in part F; every clock has a label (F-153, F-154) |
| 3. Labelled illustration | A departure from a row, or something with no row, shown because the lesson needs it; always with an on-screen label | Thinned cells (F-148); slow motion (F-151); steady flow near the seat with the heartbeat as sound and gauge (F-152); the mild platelet excess (F-056, tube measurement); enlarged LDL (F-071); thickened fibrin (F-109); rolling monocytes with a borrowed speed (F-062, F-063); the effect of the life cards (F-097); the white-cell search assist (D.5); the back-eddy diagram at a branch (C.6) | The label; the list in FACTS "Deliberate simplifications and exaggerations" (rows 1-28) plus the additions of review amendment 18 (one white cell steered past the window; each LDL dot stands for very many; the flow follows a simple rule; the "catching protein" drawn as a thread; the cockpit treated as part of the wall) |

### A.2 What the model deliberately does not do

| The model does not ... | What is done instead | Consequence a specialist would notice | What the student is told |
|---|---|---|---|
| solve the fluid equations (no Navier-Stokes solver, no pressure field, no turbulence, no flow separation behind a narrowing) | A prescribed profile: a parabola in every cross-section, rescaled by continuity where the lumen changes (C.1, C.7) | No jet and no separated zone behind a narrowing; no entrance effect (F-049 says the real profile is never fully developed); no secondary flow in bends | Nothing on screen (FACTS simplification 9: teacher guide). Line for the "what we simplified" card of S5-04, in the wording of the review: "The flow here follows a simple rule - fast in the middle, slow at the wall. It is not a full calculation of real blood." (part J, C-17) |
| compute cell-to-cell collisions or cell-to-cell forces | Cells ride fixed lanes laid out with a minimum distance, so they never overlap; no per-frame collision work (E.6) | Cells do not jostle or change their distance from the wall | Nothing (not visible as an error; teacher guide) |
| simulate margination (the physics that moves platelets outward and red cells inward) | The measured end state is sampled: platelets 1.2-1.5 times denser and red cells 10-30% scarcer in the outer 0.4-1 m (F-053, F-056); no cell drifts towards or away from the wall | The excess does not develop along the vessel; it is simply there | "Platelets are everywhere in the stream, and a little more frequent near the wall", with "Measured in artery-size tubes; not measured in a living coronary artery" when the excess is pointed out (F-056) |
| draw a cell-free plasma band at the wall, or roll white cells on healthy wall | Red cells reach the wall (F-053); white cells are carried with the stream (F-060) | Differs from the textbook picture, on purpose (F-054, F-055, F-057) | Teacher guide (F-054). Scene 2 shows rolling only over the plaque, with the labels of F-062 and F-063 |
| pulse the cells with the heartbeat near the seat | Steady time-mean flow near the seat; the waveform drives the cockpit gauge, the sound and the real-speed glimpse (C.5) | At K = 5,000 one heartbeat lasts 71 min 26 s (F-152), so a visible beat would be false | "Heartbeat at real speed. The cells are slowed 5,000 times: one heartbeat would take 71 minutes here." (F-152) |
| draw blood at its true density, except in the still true-density step S1-07 | 1 of N red cells drawn in the scan zone (about 310 in Scene 1, about 520 in Scenes 2-3 at the default tier P100; about 640 and 1,000 at the first fallback P50; about 1,200 and 2,200 at P25), the same share for platelets and white cells (D.2, H.3). The thinned view is approved ONLY together with the true-density step as a fixed part of Scene 1 at every tier (review SH-01; D.7) | The view is open; real blood blocks it after about 12 cm (F-147). Without S1-07 the take-away would be "a clear liquid with a few cells" | "Red cells thinned: about 1 of N shown near you, fewer farther away. The haze stands for the rest. In real blood you would see only about 10-40 cm ahead at this scale." (F-011, F-147, F-148; ruling C-01), and in S1-07 the narration of F-013 ("almost half of your blood is red cells") and of F-008 |
| model deformation mechanics of red cells | A bend and a crease applied in the vertex shader, with an amplitude set from the local shear rate (E.2) | The shape mix of F-005 is not reproduced | Nothing ("they tumble and bend" is the permitted narration, F-005) |
| take a position on tank-treading (F-006, Disputed) | Cells rotate as whole bodies and bend; no membrane motion is drawn and no text says that cells do or do not tank-tread (E.2) | - | Nothing, in either direction (F-006) |
| model clotting chemistry, platelet signalling or the strength of bonds | A state machine with authored timing between the anchors of F-103 (F.3) | Growth is the same in every run | The replay label of F-154; card line "between the measured points the growth is drawn by us" (review, M-09) |
| model wall mechanics (pulsation of the wall, stress in the cap, why the cap tears) | The wall is rigid; the tear is an authored event at the shoulder (F-099) | - | "The thin cap tears" (F-099); while it opens: "Model animation: how fast a real cap tears is not known" (review FM-09) |
| model flow in the small vessels beyond the artery, or no-reflow | Flow returns fully after the stent (F.4) | A real result is graded and can be incomplete (F-127; F-129 is Unverifiable) | "Blood reaches the tip again" (S4-06), and on the card of S5-04: "In this story the treatment works completely. In real life it does not always." (F-127; ruling C-10). No general sentence says that a stent always restores flow; nothing about the small vessels may be said yet (F-129) |
| predict one person's plaque from risk factors | The life cards change the growth clock in direction only (F.2) | - | "Illustration: nobody can calculate one person's plaque. Each of these raises or lowers the risk on average." (F-097) |

### A.3 What "honest" means for this model

1. Every speed on screen can be recomputed from two labelled constants (M and K) and one sourced field (F-049 with F-048).
2. Every count ratio on screen equals F-015 within rounding; where a scene departs from it (a clot, a plaque) the departure
   has a row or a label.
3. The label strip reads M, K, N, the LDL and fibrin drawing factors and the time-lapse factors from the same constants the
   simulation uses (`src/sim/params.js`, planned). A label cannot disagree with the motion (audit assertion A-11, part I).
4. Nothing in the model is random at run time: the same seed and the same clock values give the same picture for every
   student, the scripted playthrough and every screenshot (G.5).

## B. Coordinates and units

### B.1 Scene units against real units

The simulation computes in scene metres at the magnification of the view. Real sizes are converted once, when parameters
are loaded.

| View | Magnification | 1 m of scene is | Lumen (3.0 mm, F-029) | Wall (0.75 mm, F-031) | Red cell (7.8 um, F-002) | Row |
|---|---|---|---|---|---|---|
| Scenes 1-3, window of the cockpit; S4-09 inset | 20,000x | 50 um | 60 m | 15 m | 15.6 cm | F-143, F-144, F-145 |
| Scene 2, cross-section map on the console | 100x (design choice inside the 100x-1,000x of F-156; the label states the value used) | 1 cm | 30 cm | 7.5 cm | 0.78 mm | F-156 |
| Scene 4, cut-open model of the artery | 100x (recommendation of F-155; the label states the value used) | 1 cm | 30 cm | 7.5 cm | 0.78 mm (a dot) | F-155 |
| Scene 4, X-ray-style screen; Scene 0 heart | life size or below | 1 m | 3 mm | 0.75 mm | invisible | F-155 |
| Scene 0 dial stops | 1x, 10x, 100x, 1,000x, 20,000x | - | 3 mm, 3 cm, 30 cm, 3 m, 60 m | - | first visible as a dot at 100x | F-156 |

The plaque and clot state (lumen radius, plaque burden, cap thickness, occlusion fraction) is stored in real units
(millimetres) and is drawn at whichever magnification a view needs. One state therefore feeds the 20,000x window, the 100x
map of Scene 2 and the 100x model of Scene 4 without a second simulation.

### B.2 The artery frame

- Axis: a straight line (the straight segment between two branches is about 18 mm = 360 m long, F-030, so the 40 m of
  vessel that the student can see is straight; the bend and the branch exist only on the console diagram, C.6).
- Cylindrical coordinates (s, r, theta): s along the axis, positive downstream; r from the axis; theta round it.
- Wall coordinates used by every formula: y = R - r (distance from the wall, 0 at the wall, 30 m on the axis) and
  a = R x theta (arc length along the wall across the flow).
- The cockpit anchor is at s = 0, a = 0. BINDING VALUE: the design eye is y_eye = 1.20 m from the wall. This is the
  design eye E = ( 0, 1.20 m, 0 ) of `docs/agent/UI_RULES.md` with the floor of the seat frame ON the wall surface, and
  it is the assumption behind F-150, R4 Appendix C5 and UI_RULES A.3 ("the eye is 1.2 m from the wall"). Every number of
  parts B, C and D is computed for it. y_eye is one constant of `params.js`; table B.2a says what moves if it changes.
- Composition, SETTLED by `docs/agent/UI_RULES.md` UI-15 (part J, O-01 closed): "wall as floor". The floor of the seat
  frame lies ON the wall; nothing flows beneath the seat; seat-forward runs along the wall (the arc coordinate a),
  across the stream, at 90 degrees from the flow axis (RC-09 allows 60-120); the stream crosses the view in the same
  direction in every artery scene. Straight ahead the line of sight meets the wall after sqrt( 30^2 - 28.8^2 ) = 8.4 m
  (exact; the first draft's sqrt( 2 x 30 x 1.2 ) = 8.5 m was the approximation), because the wall of a 60 m tunnel
  curves up. Looking UP, the student looks along +y into the lumen: that is the geometry R4 C5 computed, the direction
  with the fastest cells, and it stays the binding comfort verdict (tables C.4a-c). Looking forward is table C.4d.
- Keep-out: no cell centre comes nearer than 0.75 m to the head (RC-09). The cockpit hull is a solid ridge on the wall
  that encloses the keep-out sphere (E.7). The lane geometry is built for E; the near dissolve of UI_RULES UI-07
  (1.0 to 0.75 m) is driven by the LIVE head position, not by E, so a student who leans still never meets a cell.
- No hover. A floor raised above the wall with blood passing beneath the seat is withdrawn (UI-15; ruling C-07: the hull
  is closed down to the wall). A student whose real eye is higher or lower than E changes nothing outside: the cockpit
  floor stays on the tracked floor and the difference is taken up by the hull skirt below the sill (UI-15).

Table B.2a - sensitivity of N and of the near speeds to y_eye. Only 1.20 m is used. 1.30 m is the upper tolerance of
UI-15 (the audit `seat-station` accepts 1.20-1.30 m); 1.70 m is kept for comparison only, because UI_RULES A.3 Table 3
cites it (it was the eye of the withdrawn hovering floor; no composition uses it). Same formulas as B.3, C.4 and G.6;
class A area = overlap of a disc of radius 3 m round the eye line with the lumen, WITHOUT a keep-out hole (the hull
ridge of E.7 lifts the lanes that pass through the keep-out disc, so the lane table fills it; B.3).

| y_eye | Class A / B area, slab area (m^2) | True red cells in the scan window | N at P50: Scene 1 / Scenes 2-3 | N at P100: Scene 1 / Scenes 2-3 | deg/s looking up at 0.75 / 1 / 2 / 5 m, K = 5,000 | Slowest K for RC-05 looking up (median / maximum) |
|---|---|---|---|---|---|---|
| 1.20 m (binding) | 20.90 / 93.08, 584.0 | 78,380 | 637 / 1,045 | 315 / 523 | 10.7 / 9.0 / 6.4 / 4.7 | 3,210 / 2,670 |
| 1.30 m (tolerance of UI-15) | 21.46 / 94.12, 587.9 | 80,470 | 654 / 1,073 | 323 / 537 | 11.2 / 9.4 / 6.6 / 4.8 | 3,310 / 2,800 |
| 1.70 m (comparison only) | 23.59 / 98.38, 603.3 | 88,450 | 719 / 1,179 | 355 / 590 | 13.3 / 10.9 / 7.4 / 5.0 | 3,680 / 3,320 |

Arithmetic for one cell: at y_eye = 1.30 m a cell 2 m above the eye is at y = 3.3 m and moves at
370 x 3.3 x ( 1 - 3.3 / 60 ) / 5,000 = 0.231 m/s, 0.115 rad/s = 6.6 deg/s; N = 625 x 21.46 x 6 / 123 = 654.

- Reading: inside the tolerance of UI-15, N is at most 3% higher and the near speeds at most 5% higher; K = 5,000 meets
  RC-05 and RC-06 at 1.20 and 1.30 m (median 6.4-6.6, maximum 10.7-11.2 deg/s); K = 3,000 is marginal at both (10.7 and
  11.0 deg/s for the typical cell looking up, against 10). The comparison row shows why the eye must not rise: at 1.70 m
  N would be 13% higher and 3,000x would fail (12.3 deg/s).
- The hull ridge of E.7 is 1.95 m high (y_eye + 0.75 m).
- The label never assumes a height: it reads N from the formula of G.6 with the area of the y_eye in force (one
  constant of `params.js`).

### B.3 The simulated slab (the "conveyor")

Only the part of the artery that the student can see is populated. The whole artery is never simulated.

- Fog limit F = 20 m (hypothesis: R3 recommendation 6 and experiment E-R3-04 use a linear fog that ends at 20 m; the art
  bible may change it; every count below scales with it).
- The slab is the set of lumen points whose distance from the "eye line" (the line through the eye parallel to the axis) is
  at most F, cut at s = -F and s = +F. It is a D-shaped tube 40 m long: a disc of radius 20 m round the eye line, cut off
  by the curved wall.
- Cross-section of the slab = area of overlap of a disc of radius 20 m and the lumen disc of radius 30 m whose centres are
  30 - 1.2 = 28.8 m apart = 584.0 m^2 (two-circle lens formula). CHANGED 2026-12-03 (T-004 step 10): the keep-out disc
  (pi x 0.75^2 = 1.77 m^2) is no longer cut out of the lane table. With the hull rule of E.7 every lane is lifted over the
  hull, so a lane whose UNLIFTED position lies in that disc passes above the seat like its neighbours; cutting the disc
  as well left a cell-free tube 1.5 m wide along the eye line wherever the hull is low (more than about 5 m up- or
  downstream), the very corridor that E.7 names as the defect of its fallback. Only that fallback (straight lanes, no
  hull) cuts the disc (582.3 m^2). Volume 584.0 x 40 = 23,360 m^3 of scene = 2.92 microlitres of blood (a piece of
  artery 2 mm long and 1 mm deep).
- At true density (F-014: 5.0 million red cells per microlitre = 625 per m^3 of scene, because 1 m^3 of scene =
  (50 um)^3 = 1.25 x 10^-4 microlitre) the slab holds 23,360 x 625 = 14.6 million red cells, 730,000 platelets (31.25 per
  m^3) and 20,400 white cells (0.875 per m^3). The slab therefore has to be thinned; by how much is part D.
- Lane classes. A lane is a straight line parallel to the axis at fixed (y, a). Its distance p from the eye line never
  changes (p is taken at the unlifted position; E.7). Lanes are classed by p: class A (scan zone) p <= 3 m; class B
  3 m < p <= 8 m; class C 8 m < p <= 20 m. The cross-section areas (same lens formula) are A: 20.90 m^2 (19.13 with the
  disc cut, as in the first draft), B: 93.08 m^2, C: 470.06 m^2 (sum 584.0 m^2). The limits 3 m and 8 m are the
  level-of-detail distances proposed in R3 Q4 (hypothesis until E-R3-04).

How cells enter and leave the slab (recycling without a visible pop)

- Every cell moves along its lane only. It enters at s = -20 m and leaves at s = +20 m. Any point with |s| = 20 m is at
  least 20 m from the eye, where a linear fog ending at 20 m has replaced the cell's colour completely. So a cell is born
  and removed while it is indistinguishable from the haze, at any head direction. No fade, scale-in or transparency is
  needed.
- Seen from the seat, the two ends of every lane lie far to the left and right (the seat faces across the stream), never
  in the central 30 degrees of the default view.
- The lane position wraps: s = -20 + mod( s0 + 20 + U x tau, 40 ) (C.2 gives U). A cell that leaves downstream is the same
  instance that enters upstream, with a new identity (size, phase, tumbling axis) taken from a hash of its lane and its
  running index (G.2), so the stream does not visibly repeat.
- The slab has no side or top boundary that a cell can cross: lanes do not move sideways, and the population simply ends
  where the fog is complete (p = 20 m).
- Level of detail changes while a cell travels (it is near only around s = 0). The hand-over between detail levels is
  exact, not a cross-fade: all levels evaluate the same function of (lane, index, G), see G.2. Audit assertion A-10.
- Calm view (RC-12) and every scene fade set the population counts to zero and reset the travel variable G (C.2, G.4).

### B.4 Time scaling

Real time t and shown time tau are related by one factor per clock. For slow motion dt = dtau / K; for a time-lapse
dt = A x dtau with an acceleration A. The simulation never advances a clock by frame count; it advances by measured shown
time with a clamped step (G.4).

| Scene / step | Clock | Factor | One second shown is | Row and status |
|---|---|---|---|---|
| 0 | none (nothing moves); heartbeat sound at 70 per minute, one steady rate through the whole lesson (F-164, simplification 26) | real time | 1 s | F-040, F-162, F-164 |
| 1, dial stop "stopped" (arrival, S1-01) | flow | dG / dtau = 0 | - | SCENES S1-01 |
| 1, dial stop "real speed" (about 3 s, S1-01) | flow | K = 1; no sharp cells near the seat, see C.5 | 1 s | F-149; SCENES G-02 |
| 1, dial stop "slow motion" (rest of Scene 1) | flow | K = 5,000, steady flow (w = 1) | 0.2 ms real | F-151 (Unverifiable: provisional design default); strip text "Time about 5,000x slower" (ruling C-22) |
| 1, candidates for device check DC-R4-01 | flow | K = 10,000 / 3,000 / 1,000 | 0.1 / 0.33 / 1 ms | F-150, F-151 |
| 2, between dial steps | flow | K as in Scene 1 (RC-11: the flow does not speed up with the age clock) | 0.2 ms | F-151 |
| 2, while the age dial runs (S2-03, S2-05, S2-06) | age clock; flow hidden behind still haze | ONE factor for all four runs: A = years covered x 31,557,600 / seconds of the run = 5.26 x 10^7. RUN LENGTHS (decided): 6.0 s for each of the three 10-year steps; 4.2 s for the last step of 7 years (45 to 52), so that the same label holds | 1.67 years = 20 months | F-153 (its "3.9 million times, 1 second = 45 days" holds only for 37 years in one run of 300 s; the row is to carry the formula: R10, review amendment 2). Label: "Time-lapse about 50 million times FASTER: 1 second = 20 months". Fit with SCENES (commit 70d339e): S2-03 30 s, S2-05 45 s for two runs, S2-06 25 s |
| 2, second life path (S2-07) | none: a diagram inside a panel that redraws in 5 s (SCENES S2-07) | no time-lapse label (R10: the redraw is a diagram and does not carry the scene's label; 37 years in 5 s would be 2.34 x 10^8) | - | the fixed label of F-097 |
| 2, white-cell close-up (S2-04), state ROLLING | close-up clock; flow hidden | real time (K = 1) | 1 s | F-153; label "Close-up at about real speed" with the two labels of F-062 and F-063 |
| 2, white-cell close-up (S2-04), from ARRESTED on | authored, shortened; no factor is claimed | not real time: crossing the lining and filling with fat take far longer in the body | - | F-153; label "Shortened: in the body these steps take far longer - days to weeks in all" (review FM-01, amendment 2) |
| 3, first platelets (S3-03, capture only) | flow and capture | K = 5,000 | 0.2 ms; one capture of under 2 ms lasts up to 10 s | F-101, F-154; label "Slow motion 5,000x - waiting between platelets cut out" |
| 3, tear (S3-03) | authored opening, 3 s | no factor is claimed | - | F-099; label "Model animation: how fast a real cap tears is not known" (review FM-09) |
| 3, shape change and clot growth (S3-03 after the capture, S3-04, S3-05) | replay clock; flow hidden | ONE factor for the whole replay: A = laboratory minutes covered x 60 / seconds of animation = 47. RUN LENGTHS (decided, F.3): 1.3 s (0 to 1 min), 2.6 s (1 to 3 min), 5.9 s (3 to 7.6 min), 12.0 s (7.6 to 17 min): the pale stage 8.4 s in all, the red stage 12.0 s, both at 47 | 47 s | F-103, F-154 (its "17" holds for 17 min shown in 60 s; the row is to carry the formula: R10, review amendment 3). Label: "Replay, about 47x FASTER ..." |
| 3, muscle clock (S3-06) | turned by hand on the cockpit screen | no factor, no automatic rate (R10: the "360x" of F-154 matches no step) | - | F-114, F-115 |
| 4, vessel model and X-ray screen | steps shortened: the wire travels from wrist to heart in seconds, the balloon is held 3 s against a real 15-30 s; only the contrast run (0.6 s for 80 mm) is at real speed | no single factor; never labelled "real time" | - | F-123, F-155 (review FM-03, amendment 4): strip "Magnification 100x - 1 m here = 1 cm - steps shortened"; on the balloon step "A real balloon stays pumped up for 15-30 seconds." |

One heartbeat (0.857 s, F-040) lasts 0.857 x K seconds shown: 14 min 17 s at 1,000x, 42 min 51 s at 3,000x, 71 min 26 s at
5,000x, 2 h 22 min 51 s at 10,000x (F-152 for three of the four; the 3,000x value is this note's arithmetic,
0.857 x 3,000 = 2,571 s).

## C. Velocity field

### C.1 Mean profile in the straight healthy segment

The field has one component, along the axis, and depends only on the distance from the wall (F-049):

    u( y ) = g_w x y x ( 1 - y / D )            real scene speed, m/s, at 20,000x, no slow motion
    u( r ) = 2 V_s x ( 1 - ( r / R )^2 )        the same parabola written from the axis, V_s = 20,000 x V

- The two forms are identical: with y = R - r and D = 2 R, y ( 1 - y / D ) = ( R^2 - r^2 ) / ( 2 R ), and g_w = 8 V / D
  = 4 V_s / R in scene units (the magnification cancels in g_w, F-048).
- Values (F-042, F-043, F-048, F-149): V = 13.9 cm/s; centre line 2 V = 27.8 cm/s = 5.55 km/s of scene; g_w = 370 per
  second (time-mean).
- Shown speed = u( y ) x w x q / K. Near the seat w = 1 and, in the healthy artery, q = 1.
- The profile is "roughly" parabolic, and the model says where the parabola is too simple (F-049): (1) the flow is never
  fully developed in the LAD - the distance needed, about 23 mm, is longer than the 18 mm between branches (F-030, F-047) -
  so the real core is blunter and the real wall shear somewhat different from 8 V / D; (2) in a curve the profile is skewed
  towards the outer wall. The model keeps the parabola everywhere in the straight segment (FACTS simplification 9, teacher
  guide). The blunting would change the picture only in the distant core, which is in haze. Related: the measured wall
  shear stress (0.68 Pa, F-050) corresponds to 0.68 / 0.0035 = 194 per second with the viscosity of F-047, about half of
  the 370 per second used here. The cause is mostly the choice of diameter, not a failure of the parabola (review W-1):
  the same flow in a 3.7 mm lumen (the first part of the LAD, F-028) has a mean velocity of 0.985 / ( pi x 0.185^2 ) =
  9.16 cm/s and a wall shear rate of 8 x 9.16 / 0.37 = 198 per second, almost exactly the measured 194; shear goes with
  1 / D^3 at fixed flow, and ( 3.7 / 3.0 )^3 = 1.88. The lesson artery (3.0 mm with the flow of a proximal LAD) is the
  fast end. FACTS instructs the simulation to use the parabola values at 3.0 mm (F-043); they are the faster and, for
  comfort, the safer ones. Consequence (ruling C-22): the true value for this artery may be nearer 200 per second, so
  every slow-motion figure is good to a factor of about two, the strip says "Time about 5,000x slower", and the teacher
  guide says why (part J, I-05).
- For later use, the profile is coded as the one-parameter family u = V_s x ( ( n + 2 ) / n ) x ( 1 - ( r / R )^n ), which
  carries the same flow for every n (mean of 1 - rho^n over a disc = n / ( n + 2 )) and has the wall shear rate
  ( n + 2 ) V_s / R. n = 2 is the parabola of F-049 and is the only value used; n may change only with a FACTS row.

### C.2 One travel variable for all cells

Because the profile is (function of y) x (function of time), every cell position follows from ONE scalar that the CPU
advances each frame:

    dG / dtau = g_w x w x q / K                 G = accumulated wall shear strain in shown time (dimensionless)
    s( tau ) = s0 + y0 x ( 1 - y0 / D ) x G     position of a cell on a lane at wall distance y0 (wrapped as in B.3)

- At K = 5,000 with steady flow, dG / dtau = 370 / 5,000 = 0.074 per second. A cell 1 m from the wall moves
  1 x ( 1 - 1/60 ) x 0.074 = 0.0728 m/s, the value of F-150.
- G is the only per-frame input of the population shaders (G.3). Stopping time (dial stop "stopped", S1-07, calm view)
  means dG = 0; occlusion means q = 0; nothing else has to be told to the cells.
- G is reset to 0 at every scene fade and calm pause (at most 10 minutes of flow between pauses, SCENES B.1). Largest
  product in a shader: y ( 1 - y / D ) x G <= 13.3 x 0.074 x 600 = 592 m at K = 5,000 (y = 20 m), where a 32-bit float
  resolves 6 x 10^-5 m; at K = 1,000 it is 2,960 m and 2.4 x 10^-4 m. Both are far below a cell size (0.156 m), provided
  the headset gives `highp` floats in the vertex shader (E-R3-01, line 6).

### C.3 Near-wall linear approximation

For y much smaller than D the bracket is close to 1 and

    u( y ) ~ g_w x y        shown speed ~ ( g_w / K ) x y

- Error of the linear form = y / D: 1.7% at 1 m, 3.3% at 2 m, 5% at 3 m, 8.3% at 5 m, 10% at 6 m. It is used for mental
  arithmetic, labels and the cockpit hull rule (E.7), and is valid within the scan zone (y <= about 6 m, error <= 10%).
  The shaders use the exact parabola, which costs one more multiplication.
- Rule of thumb that follows (and that a student can check with the tracer of S1-08): at K = 5,000 a cell moves 7.4 cm
  per second for every metre of distance from the wall.

### C.4 Speeds near the seat at four slow-motion factors

Linear speed in m/s of scene, steady time-mean flow (g_w = 370 per second), u( y ) / K. Arithmetic for the first cell:
370 x 1 x ( 1 - 1/60 ) = 363.8 m/s real scene speed; / 1,000 = 0.364.

| Distance from the wall y | real scene speed | K = 1,000 | K = 3,000 | K = 5,000 (provisional) | K = 10,000 |
|---|---|---|---|---|---|
| 1 m | 364 m/s | 0.364 | 0.121 | 0.073 | 0.036 |
| 2 m | 715 m/s | 0.715 | 0.238 | 0.143 | 0.072 |
| 3 m | 1,054 m/s | 1.05 | 0.352 | 0.211 | 0.105 |
| 5 m | 1,696 m/s | 1.70 | 0.565 | 0.339 | 0.170 |
| 10 m | 3,083 m/s | 3.08 | 1.03 | 0.617 | 0.308 |
| 20 m (edge of the slab) | 4,933 m/s | 4.93 | 1.64 | 0.987 | 0.493 |
| 30 m (centre line, never drawn as cells) | 5,550 m/s | 5.55 | 1.85 | 1.11 | 0.555 |

The columns for 1,000x, 5,000x and 10,000x reproduce F-150 (this is an independent recomputation of its 5,000x column,
which FACTS marks as not yet re-checked); the 3,000x column is new arithmetic.

Angular speed seen from the seat, in degrees per second = ( speed / closest distance p from the eye ) x 57.3, at the
moment of closest approach. Eye 1.20 m from the wall (UI-15). Tables C.4a-c look UP from the seat, along +y into the
lumen and towards the wall below (the "wall behind" geometry of the first draft): the binding verdict. Table C.4d looks
FORWARD along the wall; C.4e and C.4f give the worked wall of Scenes 2-3.

Table C.4a - cells at the four requested wall distances. p = | y - 1.2 |, but never less than the keep-out radius 0.75 m
(a cell at y = 1 m passes beside the cockpit at 0.75 m; a cell at y = 2 m passes 0.8 m in front of the eye).

| y | p | K = 1,000 | K = 3,000 | K = 5,000 | K = 10,000 |
|---|---|---|---|---|---|
| 1 m | 0.75 m | 27.8 | 9.3 | 5.6 | 2.8 |
| 2 m | 0.80 m | 51.2 | 17.1 | 10.2 | 5.1 |
| 3 m | 1.80 m | 33.6 | 11.2 | 6.7 | 3.4 |
| 5 m | 3.80 m | 25.6 | 8.5 | 5.1 | 2.6 |

Table C.4b - the geometry of R4 Appendix C5 (cell on the lumen side at closest distance d, so y = 1.2 + d), for a direct
comparison with RC-05 and RC-06.

| Closest distance d (y) | K = 1,000 | K = 3,000 | K = 5,000 | K = 10,000 |
|---|---|---|---|---|
| 0.75 m (1.95 m), the nearest allowed cell | 53.3 | 17.8 | 10.7 | 5.3 |
| 1 m (2.2 m) | 44.9 | 15.0 | 9.0 | 4.5 |
| 2 m (3.2 m), taken as the typical cell of the central view | 32.1 | 10.7 | 6.4 | 3.2 |
| 5 m (6.2 m) | 23.6 | 7.9 | 4.7 | 2.4 |

The 1,000x and 10,000x columns reproduce R4 C5; 6.4 at 5,000x reproduces F-150. Far cells tend to g_w / K radians per
second: 21.2 / 7.1 / 4.2 / 2.1 degrees per second.

Table C.4c - verdict against the comfort rules (all four rules are low-confidence proposals, F-157).

| Rule | Limit | K = 1,000 | K = 3,000 | K = 5,000 | K = 10,000 |
|---|---|---|---|---|---|
| RC-05 median in the central 30 degrees (cell at 2 m) | <= 10 deg/s | 32.1 FAILS | 10.7 marginal (7% over) | 6.4 met | 3.2 met |
| RC-05 no cell above | 20 deg/s (cell at 0.75 m) | 53.3 FAILS | 17.8 met | 10.7 met | 5.3 met |
| RC-06 any un-hazed cell | <= 30 deg/s | 53.3 FAILS | 17.8 met | 10.7 met | 5.3 met |
| RC-06 linear speed within 5 m of the eye (y = 6.2 m: 2,057 m/s real) | <= 1.4 m/s | 2.06 FAILS | 0.69 met | 0.41 met | 0.21 met |
| RC-08 no periodic speed change slower than 0.8 Hz within 5 m | steady | met only because the flow is steady | same | same | same |

- Slowest factor that still meets each rule for steady mean flow (this note's arithmetic, same as R4 C5): RC-05 median
  K >= 3,210; RC-05 maximum K >= 2,670; RC-06 angular K >= 1,780; RC-06 linear K >= 1,470.
- At the diastolic peak every speed is 913 / 372 = 2.45 times higher (F-048): at K = 5,000 the typical cell would move at
  15.7 deg/s and the nearest at 26.2 deg/s, above RC-05. This is one more reason why the near view shows the time-mean
  flow only (C.5).
- Two things in this note change the table. (1) A narrowing at the viewing station multiplies every entry by the local
  shear factor of C.7 (UI-16). (2) The cockpit hull rule of E.7 (speed = shear rate x distance from the nearest solid
  surface) lowers the angular speed of the nearest cells. The hull is the RIDGE of E.7, 1.95 m high over the eye line
  (the top of the keep-out sphere). Straight up from the eye a cell at distance p is at unlifted height p - 0.75 and
  moves at g_w x ( p - 0.75 ) / K, so the cells at 0.78 / 1 / 2 / 5 m move at 0.2 / 1.1 / 2.6 / 3.4 deg/s at K = 5,000
  and at 0.8 / 5.3 / 13.0 / 16.7 deg/s at K = 1,000 (example: p = 2 m, 370 x 1.25 x ( 1 - 1.25/60 ) / 5,000 / 2 =
  0.0453 rad/s = 2.6 deg/s). These are the same as for the round hill of the first draft, because the ridge has the
  same height over the eye; forward, the ridge is narrow and its effect ends 2 m ahead (table C.4d). No cell above the
  seat can then exceed the far-field value g_w / K, and RC-05 looking up would be met from about K = 2,100 (median,
  370 x 57.3 / 10) instead of 3,210. The binding comparison stays table C.4c until the cockpit exists and DC-R4-01 has
  run (UI_RULES A.3 Table 3 does not count the hull either).
- Rotation of a cell (E.2) is g_w / ( 2 K ) radians per second near the wall: 10.6 / 3.5 / 2.1 / 1.1 degrees per second at
  the four factors, one full turn in 34 / 102 / 170 / 340 s. Independently of K, a cell turns by about 1 radian for every
  2 y of travel, so while it crosses the 6 m scan window it makes half a turn at y = 1 m, a quarter at 2 m and a sixth at
  3 m. Whether this still "looks alive" is a headset question (part I).

Table C.4d - looking FORWARD along the wall (seat of UI-15; added 2026-12-03 at the request of UI_RULES J.6, item 2).
A cell straight ahead at distance d and elevation e is at y = 30 - sqrt( ( d cos e )^2 + ( 28.8 - d sin e )^2 ) from
the wall, which curves up ahead. Same model as C.4; this recomputes UI_RULES A.3 Table 2 and agrees with it to the
printed digit. The last two columns apply the hull ridge of E.7 (unlifted height y0 = y - H( 0, d ); informative only,
not counted in any verdict).

| d ahead, on the eye line | y (m) | m/s at 5,000x | deg/s at 1,000x | 3,000x | 5,000x | 10,000x | With the ridge: y0 (m) | With the ridge: deg/s at 5,000x |
|---|---|---|---|---|---|---|---|---|
| 0.75 m | 1.190 | 0.086 | 33.0 | 11.0 | 6.6 | 3.3 | inside the ridge (H = 1.47 m): no cell there | - |
| 1 m | 1.183 | 0.086 | 24.6 | 8.2 | 4.9 | 2.5 | 0.06 | 0.3 |
| 1.5 m | 1.161 | 0.084 | 16.1 | 5.4 | 3.2 | 1.6 | 0.74 | 2.1 |
| 2 m | 1.131 | 0.082 | 11.8 | 3.9 | 2.4 | 1.2 | 1.12 | 2.3 |
| 3 m | 1.044 | 0.076 | 7.3 | 2.4 | 1.5 | 0.7 | 1.04 (ridge ended) | 1.5 |
| 4.2 m | 0.895 | 0.065 | 4.5 | 1.5 | 0.9 | 0.4 | 0.90 | 0.9 |
| 5 m | 0.769 | 0.056 | 3.2 | 1.1 | 0.6 | 0.3 | 0.77 | 0.6 |
| 6.1 m | 0.561 | 0.041 | 1.9 | 0.6 | 0.4 | 0.2 | 0.56 | 0.4 |
| At the top of the central view (+15 degrees): 0.75 / 1 / 2 / 5 m | 1.39 / 1.44 / 1.65 / 2.07 | - | 38.2 / 29.8 / 17.0 / 8.5 | 12.8 / 9.9 / 5.7 / 2.8 | 7.6 / 6.0 / 3.4 / 1.7 | 3.8 / 3.0 / 1.7 / 0.8 | - | - |

Arithmetic for one cell: 2 m ahead, y = 30 - sqrt( 4 + 829.44 ) = 1.131 m; 370 x 1.131 x ( 1 - 1.131 / 60 ) / 5,000 =
0.082 m/s; / 2 m = 0.041 rad/s = 2.35 deg/s.

Verdict forward (RC-05: typical cell at 2 m on the eye line, nearest cell at 0.75 m at +15 degrees): 5,000x met (2.4 and
7.6 deg/s); 3,000x met (3.9 and 12.8); 1,000x fails (11.8 and 38.2). Forward is the gentler direction, so the binding
verdict stays C.4c (looking up): 5,000x met, 3,000x marginal (10.7 deg/s, 7% over), 1,000x fails. At the station of
Scenes 2-3 every entry is multiplied by at most 1.37 (C.7, UI-16): forward at 5,000x 3.2 and 10.4 deg/s, met.

Table C.4e - the worked wall of Scenes 2-3 (UI_RULES UI-17: the wall target zone, yaw -21 to +21 degrees, elevation -5.5
to -12.5 degrees; the sight lines meet the wall 6.1 m and 4.2 m away at grazing angles of 17.1 and 20.4 degrees). The
flow there is along the axis, across the line of sight, so the angular speed is at most speed / distance. h = height of
a cell above the worked surface (its y0); x 1.37 = at the station of Scenes 2-3 (C.7).

| h above the worked wall | Example | mm/s at 5,000x | deg/s at 4.2 m: 5,000x (x 1.37) | deg/s at 6.1 m: 5,000x (x 1.37) | deg/s at 4.2 m at 3,000x / 1,000x, x 1.37 |
|---|---|---|---|---|---|
| 0.036 m | a platelet touching the surface (the capture lanes of F.3) | 2.7 | 0.04 (0.05) | 0.03 (0.03) | 0.08 / 0.25 |
| 0.1 m | a red cell lying near the surface | 7.4 | 0.10 (0.14) | 0.07 (0.09) | 0.23 / 0.69 |
| 0.5 m | the stream just above the work | 36.7 | 0.50 (0.69) | 0.35 (0.47) | 1.14 / 3.43 |
| 1.0 m | cells passing at eye level farther out | 72.8 | 0.99 (1.36) | 0.68 (0.94) | 2.27 / 6.80 |

- Every cell over the worked wall is far inside RC-05 at every factor down to 1,000x (at most 6.8 deg/s). The worked
  wall is the calmest part of the view.
- The other side of the same numbers: motion there is barely visible. At 5,000x a platelet creeping along the surface
  moves its own length (7.2 cm) in 27 s (20 s at the station); a capture (F.3) stops a platelet that already looked
  still. The capture therefore cannot be read from the motion: it is read from the tether drawn when it catches, the
  change of outline and the scan (F.3, CAPTURE). Nothing is steered to make it faster (ruling C-09).

Table C.4f - what a student can resolve at the worked wall. Eye buffer 15.2 px per degree horizontally and 13.3
vertically straight ahead (`docs/agent/PERF_BUDGET.md` C, note 1, MEASURED inputs, M1); in the wall target zone the
density is 2-5% higher (1 / cos of the elevation), which the table leaves out as a margin. Width x height in rendered
pixels of an object seen face-on; an object LYING ON the wall is shortened in depth by sin( grazing angle ), 0.29-0.35.

| Object (scene size; row) | at 4.2 m | at 5.0 m | at 6.1 m |
|---|---|---|---|
| Red cell, 15.6 cm (F-002, F-144) | 32 x 28 | 27 x 24 | 22 x 20 |
| Red cell edge-on, rim 5 cm (F-003) | 10 x 9 | 9 x 8 | 7 x 6 |
| White cell, 16.6 cm (F-020) | 34 x 30 | 29 x 25 | 24 x 21 |
| Platelet at rest, 7.2 x 2 cm (F-017) | 15 x 4 | 12.5 x 3.5 | 10 x 3 |
| Activated platelet, a ball of about 4.8 cm (F-018; review W-12) | 10 x 9 | 8.4 x 7 | 7 x 6 |
| A 2 cm object: an LDL dot drawn about 50 times too large (F-071), or a fibrin thread drawn 5-10 times too thick (F-109) | 4 x 3.6 | 3.5 x 3 | 3 x 2.5 |
| Width that reaches 3 px (the budget's rule for a thread) | 14.5 mm | 17.2 mm | 21.0 mm |

- A platelet lying flat on the wall at 4.2 m is about 15 x 5 px; an LDL dot or a 2 cm thread is a dot at every distance
  the wall target zone allows, which confirms the finding of UI_RULES UI-17: work smaller than a platelet is taught from
  the nearer forms (a) to (c) of UI-17 (F.2a).

### C.5 The heartbeat waveform of the left coronary artery

Sourced inputs: period 0.857 s at 70 per minute (F-040), one steady rate through the whole lesson (F-164); time-mean flow
59.1 ml/min = 0.985 ml/s (F-041); mean flow 0.30 ml/s in systole and 1.38 ml/s in diastole; peaks 0.94 and 2.42 ml/s
(F-044); the second heart sound 320 ms after the first at 70 per minute (allowed 280-340 ms: F-162 as corrected by the
refute check R10, which found the 280 ms of the first ruling at the short edge of normal).

Derived:
- The step from the low to the high level is tied to the second heart sound, so that gauge and sound agree with the
  approved line "the rush comes after the double beat" (F-162; review FM-06): f_s = 320 / 857 = 0.373. The time at the
  high level is 537 ms, 1.7 times the 320 ms before it.
- Levels as multiples of the mean, with the ratio of F-044 kept and the mean held at 1: w_d = 1 / ( 0.373 x 0.30 / 1.38
  + 0.627 ) = 1.413 and w_s = 1.413 x 0.30 / 1.38 = 0.307. Check: 0.373 x 0.307 + 0.627 x 1.413 = 1.000.
- Consistency: the two flows of F-044 with f_s = 0.373 imply a mean of 0.373 x 0.30 + 0.627 x 1.38 = 0.977 ml/s, within
  1% of the 0.985 ml/s of F-041. (History: the first draft derived f_s = 0.366, 314 ms, from the two rows alone; the
  science review asked for 280 ms; R10 corrected the sound to 320 ms, which agrees with the derived value within 6 ms.)
- Diastolic share of the flow: 0.627 x 1.413 = 0.89, inside the 80-90% of F-045.
- The flow never stops during contraction: the low level is 0.31 of the mean, not zero (about a ninth of the flow of a
  beat passes then: 0.373 x 0.307 = 0.11; F-045 allows up to a fifth). The gauge needle falls to a lower, continuing
  level, and the far-stream sound swells from a lower continuing level, never from silence (R10, F-162 point 3; a
  consequence for `sound-designer`, not a change of the model).

The waveform (F-044 lesson use: "a smooth two-level curve"), as a function of the phase phi in [0, 1), phi = 0 at the
first heart sound:

    w( phi ) = w_s + ( w_d - w_s ) x [ S( ( phi - f_s ) / e + 1/2 ) - S( ( phi - 1 ) / e + 1/2 ) - S( phi / e + 1/2 ) + 1 ]

    S( x ) = 0 for x < 0;  3 x^2 - 2 x^3 for 0 <= x <= 1;  1 for x > 1      (smoothstep)

In words: the low level in systole, the high level in diastole, joined by two smooth ramps of width e (as a fraction of the
beat) centred on phi = f_s and on phi = 0. Because each ramp is symmetric about its centre, the time-mean stays exactly 1.
e = 0.08 (design choice: about 70 ms). There is no reversal of flow (RC-07; whether the LAD reverses briefly in early
systole has no row, part J M-06).

- What the curve does NOT reproduce: the two peaks (0.94 and 2.42 ml/s: 0.96 and 2.48 times the mean on this gauge).
  They appear as two fixed marks on the cockpit gauge. The comfort audit uses the worst case of F-048: 913 / 372 = 2.45
  times the mean speed. A shaped curve through all four values needs a shape that no row gives (part J, M-06).
- Shear levels of the curve at the wall of the healthy artery: 0.307 x 370 = 114 and 1.413 x 370 = 523 per second,
  the row values within rounding (113 and 521: F-048 as amended). Wherever a shear rate decides a SHAPE (E.2), the row
  values are used.
- Travel under the waveform: G advances by ( g_w / K ) x w( phi ) per second, with phi = fractional part of ( t / 0.857 ).
  The integral of w over a beat is tabulated once (64 entries) so that G is exact and repeatable.

Where the waveform is used, and only there:

| Use | Time scale | What moves with w | Label |
|---|---|---|---|
| Cockpit gauge "position in the heartbeat" and the heartbeat sound (Scenes 0-3) | real time, 70 per minute | a needle and a sound; no cell. The needle steps to its high level at the second heart sound (320 ms) and falls back to the low level, not to zero, at the first | "Heartbeat at real speed. The cells are slowed 5,000 times: one heartbeat would take 71 minutes here." (F-152); strip note `NOTE.note.25` "Heartbeat: real speed" (F-164; instruments carry no words, SCENES I.8 C.2); gauge text from F-045 ("flows mostly while the heart relaxes", not "fills"); teacher guide: the curve is simplified |
| Real-speed glimpse (dial stop "real speed", at most 3 s, S1-01) | real time, K = 1 | No cell geometry: at real speed a cell 8 m from the wall moves 370 x 8 x ( 1 - 8/60 ) = 2,565 m/s, 28.5 m per frame at 90 Hz, which cannot be drawn as motion. Classes A and B are hidden by a fade of at most 0.5 s; the streaks are shown on the small cockpit screen; in the world at most a hazed shimmer without direction beyond 5 m, whose strength follows w (SCENES S1-01, UI-05). Authored (kind 3) | "Real speed" with the number of F-149 ("hundreds of metres per second") |

REMOVED after the review (ruling C-06): the surge in the distant core. Cells slowed 5,000 times that swell at the real
heart rate are the very picture that F-152 rules out, and no label makes it true. The first draft kept it as an option
switched off; it is no longer an option, the model has no parameter for it, and BACKLOG Q-14 should lose it (for the
main session).

The rule that keeps periodic change out of the view: for every lane and every K above 1, w is replaced by 1. The audit
(A-08) checks that the speed of every drawn cell divided by its profile speed is constant in time.

### C.6 The branch and the bend: slow, direction-changing flow on the outer wall

- Where it appears: only in S2-09 (EXTRA), as a diagram on the console at map magnification, never as the surroundings of
  the student (RC-07). The 20,000x window never contains a branch: the nearest one is on average 18 mm = 360 m away (F-030).
- What it must show (F-051, F-052): at a branch the flow is slow and turns back on itself on the OUTER wall of the branch,
  opposite the dividing edge; the dividing edge is spared. On a curve the sheltered side is the inner wall. "A slow
  back-eddy, not a whirlpool" (F-052).
- How it is authored: a two-dimensional stream function psi( x, z ) in the plane of the branch, stored as a small table
  (64 x 32 values, built at load from the seed-free formula below). The velocity is ( d psi / dz, - d psi / dx ), which has
  zero divergence whatever psi is: the diagram is mass-consistent by construction.
  - Parent vessel: psi = Q2 x ( 3 h^2 - 2 h^3 ), h = position across the channel from 0 to 1; its derivative 6 h ( 1 - h )
    is the parabola, zero at both walls.
  - The two daughters receive the stream lines below and above a dividing value psi = f x Q2 that ends on the dividing
    edge (f = share of the flow that enters the side branch: design choice, no row, part J M-07).
  - The back-eddy: psi_eddy = - ep x Q2 x B( x, z ), B a smooth bump that touches the outer wall of the branch. For ep
    above a threshold the stream lines under the bump close on themselves and the flow at the wall runs backwards, slowly.
    Speeds inside the eddy are at most 10% of the mean (design choice).
- "Keeps changing direction" (F-051) is carried by the panel text. The eddy in the diagram is steady: animating its growth
  and collapse over a heartbeat would again mix time scales (at a speed at which tracer dots can be followed on a 100x map,
  about 0.25 m/s, K is about 13.9 / 0.25 = 56 and one beat lasts 48 s). Design choice, part J C-15.
- Label, in the wording of the review (FM-05; the first draft said "artery casts", which is wrong: F-052 is five
  TRANSPARENT post-mortem coronary trees): "Diagram of the flow at a branch, drawn after studies of human heart arteries
  made transparent after death - a drawing, not a calculation". The panel says in words that the slow flow there
  "keeps changing direction" (F-051).
- The same map carries the answer to the prediction "where will the plaque grow?": it shows the lesson plaque just
  beyond a branch, on the wall opposite the dividing edge, and marks where the cockpit stands, so that the 20,000x
  window is honestly "a piece of that wall" (review SH-02; F-052, F-030). No change to the model.
- Tracer: at most 300 dots moved on the CPU at 30 Hz through the table, only while S2-09 is active.

### C.7 Flow through and beyond a narrowing (Scenes 2-4)

Geometry input. The plaque state (F.2) gives, for every position s, the lumen radius R_L( s ) and the sideways offset
e( s ) of the lumen centre (the plaque sits on one side, F-080). The lumen cross-section is modelled as a circle.

The field (kinematic, mass-consistent). Every cell keeps its normalised position in the cross-section: rho = r / R_L( s )
and the angle theta are constants of a lane. With R_0 = R (the healthy radius):

    Q = pi x R_L( s )^2 x V( s ) = constant along the vessel         (continuity)
    V( s ) = V_0 x q x ( R_0 / R_L( s ) )^2
    u_s( rho, s ) = 2 V( s ) x ( 1 - rho^2 )                          axial speed: the parabola, rescaled
    u_r( rho, s ) = u_s x rho x dR_L / ds                             radial speed that keeps rho constant
    g( s ) = 4 V( s ) / R_L( s ) = g_w x q x ( R_0 / R_L( s ) )^3    wall shear rate

- Check of continuity for the axisymmetric case: d u_s / ds = 2 V_0 q R_0^2 ( R' / R^3 ) ( 4 rho^2 - 2 ) and
  ( 1 / r ) d( r u_r ) / dr = 2 V_0 q R_0^2 ( R' / R^3 ) ( 2 - 4 rho^2 ); the sum is zero for every rho and every shape
  R_L( s ). The sideways offset e( s ) is a rigid shift of the cross-section and adds no divergence.
- Check against F-064 (constant flow, q = 1): half the diameter gives V x 4 and shear x 8; 70% narrowing gives
  ( 1 / 0.3 )^2 = 11.1 and ( 1 / 0.3 )^3 = 37.
- Implementation without integration: define the volume coordinate Ph( s ) = integral of ( R_L / R_0 )^2 ds. A cell's
  Ph advances at its healthy lane speed: Ph = Ph_0 + ( R_0 ( 1 - rho^2 ) / 2 ) x G, and s = inverse of Ph, read from a
  table of 64 entries rebuilt only when the geometry changes (never per frame). Cells spread evenly in Ph stay evenly
  spread in volume, so the cell density does not change through the narrowing - as it must for an incompressible fluid
  with a uniform cell content.

What changes with the grade of narrowing (diameter narrowing sg = 1 - R_L / R_0 at the throat, flow held constant):

| Diameter narrowing | Area narrowing | Speed in the throat | Wall shear rate in the throat | Row |
|---|---|---|---|---|
| 10% | 19% | x 1.23 | x 1.37 | formula |
| 20% | 36% | x 1.56 | x 1.95 | formula |
| 29% (the lesson plaque at the patient's age, F.2) | 50% | x 2.0 | x 2.83 | formula; design choice for the grade |
| 50% | 75% | x 4 | x 8 | F-064 |
| 70% | 91% | x 11 | x 37 | F-064 |
| 80% | 96% | x 25 | x 125 | formula |

Flow as a function of the narrowing, q( sg ):
- q = 1 up to sg = 0.80: resting flow was the same for narrowings from 17% to 87% of the diameter (F-065).
- From sg = 0.80 to complete closure q falls smoothly to 0: q = 1 - S( ( sg - 0.80 ) / 0.20 ). The shape of this fall has
  no row (F-065 describes long-standing narrowings at rest, not a clot growing within minutes): design choice, part J M-08.
- In the throat the speed is u x q / ( 1 - sg )^2, so it rises until the flow collapses and then drops to zero.

At occlusion: q = 0, dG / dtau = 0, and every drawn cell stops, upstream and downstream. The cockpit flow gauge reads q.
The flow sound stops (S3-05). Stacks of red cells in the standing blood are allowed by F-007 as an unsourced design
choice; default: not drawn (part J, C-14).

At reperfusion (Scene 4): while the balloon is inflated the lumen is closed (q = 0, F-123). After the stent the lumen
radius at the lesion is the stent radius (3.0 mm diameter, F-123), sg = 0, and q rises from 0 to 1 over an authored ramp
of 3 s (design choice, the length SCENES S4-06 gives the flow bar and the flow sound; F-127 defines the grades of flow,
not their timing: part J M-17). Scene 4 has no cell-scale view,
so q drives only the gauge, the sound and the contrast front on the X-ray screen (F.4).

What the student can see of this at 20,000x. The plaque is far longer than the view (core about 9 mm = 180 m, F-080;
slab 40 m), so inside the slab the lumen is a tube whose radius changes slowly. Two consequences:
- Comfort. Near-wall speeds at the viewing station are multiplied by the local shear factor ( R_0 / R_loc )^3. Inside a
  29% narrowing the typical cell of table C.4b would move at 6.4 x 2.83 = 18 deg/s at K = 5,000: above RC-05. DESIGN RULE
  (part J, C-08): in Scenes 2 and 3 the cockpit stands at the upstream shoulder of the plaque, where the local diameter is
  reduced by at most 10% (factor 1.37: typical cell 8.8 deg/s, nearest cell 14.7 deg/s at K = 5,000, both inside RC-05).
  If a composition needs a station inside the throat, K for that step is raised to at least 5,000 x ( R_0 / R_loc )^3
  (inside the lesson's 29% narrowing: 5,000 x 2.83 = 14,150), changed only under a world fade, and the label shows the
  new K. This rule is now binding as UI_RULES UI-16. In burden terms (F.2): the diameter is down by at most 10% where
  the lumen area is at least 0.81 of healthy, ( 1 - b ) / 0.6 >= 0.81, so b <= 0.51 at the seat. The audit measures
  degrees per second in every scene state (A-07).
- Honesty. No jet, no separated flow and no eddy behind the narrowing are drawn (no row describes them; the similarity
  profile cannot produce them). Scene 3 narration may say "where the channel is narrow the blood rushes through much
  faster" (F-064); the model supports exactly that and nothing more.

## D. Cell populations

### D.1 True density in scene units

| | Per microlitre (F-014 defaults) | Per m^3 of scene (x 1.25 x 10^-4) | In the slab of B.3 (23,360 m^3) | Mean spacing (F-146) |
|---|---|---|---|---|
| Red cells | 5.0 million | 625 | 14.6 million | 12 cm |
| Platelets | 250,000 | 31.25 | 730,000 | 32 cm |
| White cells | 7,000 | 0.875 | 20,400 | 1.05 m |
| Ratio (F-015) | 714 : 35.7 : 1 | | | |

Check against F-146: a cube of 3 m holds 27 x 625 = 16,875 red cells, 844 platelets, 23.6 white cells.

### D.2 The thinned working view and the thinning factor N

RESULT FIRST, for the tiers of `docs/agent/PERF_BUDGET.md` D.1 after the headset re-run DC-020 (G.0b, 2026-12-03 17:11
+0800): P100 (the population of the derivation below) is the DEFAULT tier at 90 Hz; P50 (half of it) is the first
fallback (ladder step 4, governor) and stays the lowest tier until L-2; P25 is the floor the build must stay correct at. Recomputed 2026-12-03 (T-004 step
10) with the class-A area of 20.90 m^2 (B.3: the lane table now fills the former keep-out hole; the first draft's
583 / 957 / 288 / 478 used 19.13 m^2):

| | Scene 1 | Scenes 2-3 (the plaque takes triangles from the cells) |
|---|---|---|
| N in the scan zone at P100 (DEFAULT since DC-020) | 315: label "about 310" | 523: label "about 520" |
| N at P50 (first fallback) | 637: "about 640" | 1,045: "about 1,000" |
| N at P25 (floor) | 1,244: "about 1,200" | 2,177: "about 2,200" |
| Mean spacing of drawn red cells in the scan zone at P100 / P50 | 0.80 m / 1.01 m | 0.94 m / 1.19 m |
| Share of the view across the stream covered by cells at P100 / P50 | 10.5% / 5.4% | 6.5% / 3.3% |

N = 625 x 20.90 x 6 / (full-detail red instances submitted) = 78,375 / count (G.6; rows and arithmetic in H.3). Labels
are rounded to two figures (ruling C-01). The approval of this thinned view is conditional (review SH-01, FM-02): at
1 of 310 to 2,200 a label alone does not undo the picture of "a clear liquid with a few cells". The true-density step
S1-07 is therefore a FIXED part of Scene 1 at every tier; what the model guarantees for it is D.7.

The derivation, at the hypothesis population (P100):

Instance budget. The only capacity figure available is the HYPOTHESIS of R3 (Q2 2d, to be settled by E-R3-02): three
red-cell meshes with 250 instances at full detail (cells within 3 m), 1,200 at medium detail (3-8 m) and 4,000 at low
detail (8-20 m) = 5,450 red cells submitted. This note takes it as given and derives the density it allows.

Which cells each mesh draws (lane classes of B.3; a class-A lane is near the eye only around s = 0, so its cells are drawn
by the full-detail mesh for |s| <= 3 m, by the medium mesh for 3 < |s| <= 8 m and by the low mesh beyond; G.2):

    full-detail mesh = 20.90 x 6 x n_A                                       = 125.4 n_A
    medium mesh      = 20.90 x 10 x n_A + 93.08 x 16 x n_B                  = 209.0 n_A + 1,489 n_B
    low mesh         = 20.90 x 24 x n_A + 93.08 x 24 x n_B + 470.06 x 40 x n_C = 501.6 n_A + 2,234 n_B + 18,802 n_C

(areas in m^2 from B.3, window lengths in m, n = drawn red cells per m^3 in each lane class). Solving for 250 / 1,200 / 4,000:

| Lane class | Drawn density n (per m^3) | Thinning (625 / n) | Mean spacing of drawn red cells | Red cells on these lanes (whole 40 m) |
|---|---|---|---|---|
| A, scan zone, p <= 3 m | 250 / 125.4 = 1.99 | 1 of 314 | 0.79 m | 1,667 |
| B, 3-8 m | ( 1,200 - 417 ) / 1,489 = 0.526 | 1 of 1,190 | 1.24 m | 1,958 |
| C, 8-20 m | ( 4,000 - 1,000 - 1,175 ) / 18,802 = 0.097 | 1 of 6,440 | 2.18 m | 1,825 |

N is the factor in the scan zone, where the student works: 314 from this continuous derivation, 315 from the whole-lane
layout of G.2, "about 310" on the label at the default tier P100 and "about 640" at the fallback P50. Farther lanes are thinner still, and the haze
stands for what is not drawn (F-147). N is never typed into a string: the label reads the formula (F-148 with review
amendment 1), so it follows the tier, the scene and the governor:

| Tier | Red cells submitted, Scene 1 | N in the scan zone | Label |
|---|---|---|---|
| P100 (DEFAULT since DC-020) | 5,448 | 315 | "about 1 of 310" |
| P50 (first fallback) | 2,720 | 637 | "about 1 of 640" |
| P25 | 1,360 | 1,244 | "about 1 of 1,200" |

Why N is not the "about 20" of the worked example in F-148 (part J, I-01):
- Instances: the scan window alone (20.90 x 6 = 125.4 m^3) truly holds 125.4 x 625 = 78,375 red cells. N = 20 would need
  3,920 full-detail cells there, more than fifteen times the hypothesis for that mesh.
- View: the share of a line of sight of length L covered by drawn cells is 1 - exp( - n x sg_p x L ), with sg_p the mean
  projected area of a red cell = 135 um^2 / 4 = 33.75 um^2 (F-004, the same estimate as F-011) = 0.0135 m^2 of scene. At
  N = 20 (n = 31.25) a depth of 2.5 m is 65% covered and 5 m is 88% covered, which hides the stationary wall and haze
  (RC-02) and exceeds the 40% of moving content of RC-03.
- With the proposal, looking across the stream: n x L summed over the classes = 1.99 x 2.25 + 0.526 x 5 + 0.097 x 12 =
  8.3 per m^2; x 0.0135 = 0.112; coverage 10.6%. Looking along the stream (to the far left or right): 0.0135 x 1.99 x
  19.25 = 0.52, 40% before the fog removes the distant cells.
- Room to move: RC-03 would be reached across the stream at about 4.6 times this density (N about 69). Between N = 69
  and N = 1,200 the choice is made by the device sweep and by look-dev experiment L-2, not by this note. L-2 carries the
  extra pass line of the review: "a reviewer who is shown the working view AND the true-density picture describes blood
  as crowded". Where the floor lies (one red cell per 3.5 m^3 in the scan zone at P25 in Scenes 2-3) is a teacher's
  judgement (review, section 8).

Label text, APPROVED by the review with this wording (ruling C-01; it adds two clauses to the text of F-011): "Red cells
thinned: about 1 of N shown near you, fewer farther away. The haze stands for the rest. In real blood you would see only
about 10-40 cm ahead at this scale." N computed, two figures at most. Condition: SH-01 (D.7).

### D.3 Counts per class: true against shown

Platelets and white cells are thinned by the same factor as red cells in every lane class, so the ratio of F-015 holds in
every zone (F-148). The table is the hypothesis population (P100); at the fallback tier P50 every count is half: 2,725
red cells, 136 platelets, 4 white cells, about 125 red cells and 6 platelets in the scan window (realised: H.3). The
near-wall excess of platelets is sampled INSIDE these totals; no platelet is added for it (F-015, F-056; review AB-01;
the budget now uses 272 and 136 as well). If the far platelets are ever dropped for cost, the ratio assertion A-01 and
the two bars of S1-06 are computed inside 12 m (review SH-05).

| | True number in the slab | Shown (hypothesis population) | By lane class A / B / C | In the scan window at one moment |
|---|---|---|---|---|
| Red cells | 14.6 million | 5,450 | 1,667 / 1,958 / 1,825 | 250 |
| Platelets (5,450 / 20.0) | 728,000 | 272 | 83 / 98 / 91 | 12 or 13 |
| White cells (5,450 / 714 = 7.6) | 20,400 | 8 | 2 / 3 / 3 | 0.35 on average |
| Ratio | 714 : 35.7 : 1 | 681 : 34 : 1 | | |

- 8 white cells for 5,450 red cells is 1 per 681: inside the range of F-015 (1 per 400-1,400) and 4.6% from the default
  714. At the half-size population the count is 4 (1 per 681 again).
- White-cell types (F-016 mix 59 / 32 / 5.5 / 2.7 / 0.8%): 8 cells give 4.7 / 2.6 / 0.4 / 0.2 / 0.1, rounded by largest
  remainder to 5 neutrophils and 3 lymphocytes. No monocyte is expected among 8 white cells; the monocyte of Scene 2 is
  a scripted cell (F.2), not part of the Scene 1 census.
- R3 Appendix A allocated 400 platelets; the ratio gives 272. The difference (about 5,000 triangles per eye) is returned
  to the budget.

### D.4 Radial distributions (sampling densities)

Cells are not pushed to their places by forces; lanes are drawn from these densities when the population is built.
S( x ) is the smoothstep of C.5.

| Class | Relative density as a function of the wall distance y | Zone averages | Row |
|---|---|---|---|
| Red cells | f_R = 1 - 0.20 x ( 1 - S( ( y - 0.4 ) / 0.6 ) ): 0.80 up to 0.4 m, rising to 1 at 1.0 m | outer 0.4 m (20 um): 0.80; outer 1.0 m (50 um): 0.4 x 0.80 + 0.6 x 0.90 = 0.86; both inside the measured 0.68-0.90 | F-053 |
| Platelets | f_P = 1 + ( E - 1 ) x ( 1 - S( ( y - 0.4 ) / 0.6 ) ), E = 1.35 | outer 0.4 m: 1.35; outer 1.0 m: 1 + 0.35 x 0.7 = 1.245; both inside 1.2-1.5 (lesson range; measured 1.21-2.48) | F-056 |
| White cells | f_W = 0 for y < 0.3 m, 1 beyond | - | F-060 for "none rolls on the healthy wall"; the 0.3 m and the uniform density are design choices (no row for where white cells travel in an artery: part J, M-04) |

- No plasma band (F-053, F-054, F-055). The lowest lane is at y = 0.03 m (a red cell lying flat against the wall: half the
  rim thickness of 5 cm, F-144, plus a margin). Cells on lanes below 0.085 m cannot tumble freely and slide or roll flat
  (E.2). The empty sliver below 0.03 m is thinner than a cell and is not a drawn gap; audit A-03 asserts that the red-cell
  density between 0.03 and 0.2 m is at least 0.68 of the bulk.
- The centre of the artery keeps 93-97% of its platelets (F-056); the slab is all "near wall" on the scale of the artery,
  so the bulk density inside the slab is set to 1 and the 3-7% is ignored.
- Why the sampling is stratified and not random: of the 272 platelets about 46 lie within 1 m of the wall (27 on class-A
  lanes, 13 on B, 6 on C). Random sampling would scatter that count by about 15% (1 / sqrt( 46 )), as much as the effect
  itself, and the two bars of S1-06 could come out reversed. Lanes are therefore placed by a fixed low-discrepancy sequence
  through the inverse of the cumulative density, so the realised zone densities equal the targets to within one cell
  (audit A-02, A-04).
- The two bars of S1-06 are read from the lane table (platelets per m^3 within 1 m of the wall, and between 1 m and 6 m),
  not counted on screen; expected ratio 1.245. They carry the label of F-056.

### D.5 White cells at small counts: the search assist (labelled)

Revised 2026-12-04 (T-005 step 3; built in `src/sim/white-assist.js`; the first form of this part is quoted in J.7).

- What the ratio gives: 0.35 white cells in the scan window on average. A white cell on a class-A lane at y = 1.4-2 m
  needs 40 m / 0.10-0.14 m/s = 280-400 s for one circuit at K = 5,000. Measured on the built lane table at the default
  seed before the assist existed: at P100 not one of the 8 white cells ever crossed the forward view (yaw within 25
  degrees, elevation -12 to +15, 1.5-8 m: the "ahead" region of the lesson's hint); they pass above, beside and behind
  the seat. A student who keeps looking ahead would wait minutes; S1-04 has 35 s and an arrow after 15 s.
- The rule (design choice, part J C-02). It changes WHEN a white cell passes, never HOW MANY there are, and no cell
  leaves its lane:
  1. The number of white cells in the slab is fixed by the ratio (8 at P100, 4 at P50, 2 at P25; audit A-01). The
     assist never adds one. The per-class counts of D.3 do not change.
  2. Build: ONE white lane of the scan zone - class A, or class B when the tier leaves class A without a white cell
     (P25: 0 / 1 / 1) - is placed in front of the seat, 2.2 m (class A; 3.4 m in class B) horizontally ahead of E and
     7 degrees above eye level: the centre of the world window W (elevation -3 to 17; `src/core/layout.js`). It is
     placed before the red lanes fill the cross-section round it, so it lies exactly there (P100 and P50: y0 = 1.385 m,
     a0 = 2.309 m, 2.22 m from the eye line; P25: y0 = 1.415 m, 3.43 m from the eye line), and it is a neutrophil
     (F-016). This is a stratified choice of one point of the uniform white density beyond 0.3 m (D.4, M-04): about 0.6
     white lanes are expected in the forward band at P100, the build puts exactly 1 there. It spends no random draw,
     so every other lane is drawn by the same sequence as before.
  3. Run, only while the lesson arms the assist (the search of S1-04, from the caption until a white cell is scanned):
     twice a second the assist looks. If a white cell is on offer - inside the student's field of view (the field the
     browser reported on the Quest 3S, PERF_BUDGET M1: 45 degrees to each side, 48 up, 50 down) and 1.5-9 m from the
     head - it does nothing. If the assisted cell is coming or passing (between the nominal hidden start and the end of
     the forward view), it does nothing. Otherwise it moves the assisted cell ALONG ITS OWN LANE to the nearest point
     upstream of the forward view that the student cannot see; the cell then rides its lane at field speed into view.
     This repeats for as long as the search is armed: one cell, steered past again if the student misses it, never a
     second one.
  4. "Cannot see" (hidden): at least 15 degrees outside the field of view for the live head and gaze (no roll assumed),
     or in complete fog (20 m or more from the head). The old place and the new place must both be hidden at the moment
     of the move; if either is not, the move waits for the next look. The cell never appears or vanishes in view.
  5. Never two white cells in the scan window: if another class-A white cell is in the window, or due there while the
     moved cell would pass, the move goes farther upstream (still hidden) so that the two pass one after the other; if
     no such hidden point exists, the move waits.
  6. Conditions of the review (ruling C-02) hold by construction: the moved cell rides its lane at the speed of the
     field like every other cell, at least 0.3 m from the wall (its lane is at 1.39-1.42 m), and its lane is not the one
     nearest to the glass (2.2 m from the eye line; the glass is within 1 m of E).
  7. After 15 s the arrow of S1-04 points to the nearest white cell wherever it is; "Skip step" puts one on the scan
     plate (lesson; unchanged).
- How it is built: the move is one uniform of the white-cell materials (`flowAssist`: lane number, shift along the lane
  in [0, 40) m); the vertex chunk adds the shift to the phase of that one lane and `cellAt` mirrors it exactly. No
  instance buffer is written after the build (A-16). Cost: 8 cell evaluations and at most 400 point tests twice a
  second, only while armed. The assist needs the gaze (the camera's forward vector) in the frame update; without it,
  it never moves a cell.
- What it gives (`auditWhiteAssist`, 40 searches of 600 s from spread clock values, K = 5,000, the student at E looking
  straight ahead; looking 8 degrees down at the caption changes the figures by 3 s at most):

| Tier | First white cell in the field of view: median / p90 / max | First in the forward cone: median / p90 / max | Longest wait between two passes through the cone (in 600 s): median / max | Time a white cell is in the field of view, with (without) the assist |
|---|---|---|---|---|
| P100 | 7 / 44 / 79 s | 29 / 103 / 140 s | 109 / 140 s | 66% (41%) |
| P50 | 17 / 17 / 30 s | 28 / 49 / 65 s | 77 / 102 s | 63% (31%) |
| P25 | 25 / 25 / 44 s | 43 / 59 / 80 s | 85 / 85 s | 56% (17%) |

  The free-running cycle (nothing on offer, nothing in the window) at K = 5,000: hidden start to the edge of the field
  of view 17 s, to the forward cone 29 s, 19 s inside the cone, the next move 77 s after the last (P25, class B: 25 /
  43 / 30 / 116 s). At 10,000x every time doubles; at 3,000x it is 0.6 of these, at 1,000x 0.2. At P100 the long tail
  comes from rule 5: the second class-A white cell (a lymphocyte on a lane behind and above the seat) is in the window
  for about 30 s of every 200 s, and the slow assisted cell needs 60 s to cross the window, so about half of the moves
  go farther upstream. In those moments the other white cell is within about 4 m of the eye, and it is the arrow's
  target. Without the assist (lane placement of rule 2 kept) the first pass through the forward cone takes a median of
  88 s at P100 and 192 s at P50.
- What it costs in truth: while the assisted cell passes (about 60 s through the 6 m window, 19 s in the forward cone),
  the scan window holds 1 white cell among 250 red cells instead of 0.35 at the default tier P100 (at the fallback P50:
  1 among about 125 instead of 0.17). A white cell is in the window 28% of the time anyway, so this is an ordinary
  moment, only timed; with the assist running throughout, a white cell is in the forward cone about 26% of the time.
  Label, on the panel after the find and on the "what we simplified" card, in the wording of the review (FM-10; SCRIPT
  S1-04.fbr.2 and LOG.simp.9; FACTS simplification 30): "We steered one white cell past your window. Among the cells
  drawn there is still about 1 white cell for every 700 red cells." The label is true whether or not a move happened,
  because the lane itself was placed in front of the seat (rule 2). The assisted cell is a neutrophil, the commonest
  type (F-016); a monocyte card in stain mode must not suggest that the scanned cell was a monocyte (ruling C-05).

### D.6 Per-instance variation

| Property | Range and default | Row | Note |
|---|---|---|---|
| Red-cell diameter | 7.5-8.7 um, default 7.8 um (15.0-17.4 cm, 15.6 cm) | F-002 | Shape of the distribution: triangular with its peak at 7.8 um - design choice (part J, M-21) |
| Red-cell thickness | rim 2.5 um, centre 1.3-1.4 um (5 cm, 2.7 cm) | F-002, F-003, F-144 | Scales with the diameter |
| Platelet | 3.6 x 1.0 um (7.2 x 2 cm), size +/- 10% | F-017 (range 2-4 um) | The +/- 10% is a design choice |
| White cell | neutrophil 8.3 um (16.6 cm); lymphocyte 6.5 um; monocyte 8 um | F-020; the last two are model values inside the confirmed 6-8 um (F-021 is Unverifiable: design choice, no size is shown to students) | Surface folds 0.3 um = 6 mm (F-023) |
| Rotation phase, axis inclination, bend weight | uniform | - | E.2 |
| Position along the lane | fixed offset within the cell's slot | - | G.2 |

All of these are an integer hash of (lane number, running index of the cell on its lane), evaluated identically in the
vertex shader and in JavaScript, so a picked or scanned cell has exactly the size and pose that was drawn.

### D.7 The true-density step (S1-07): a fixed part of Scene 1 at every tier

Status after the review (SH-01, FM-02) and the corrected budget (`docs/agent/PERF_BUDGET.md` D.2, stamped 2026-12-03
14:54): the step is never dropped; only its FORM is chosen, by the budget's rule. SCENES agrees since its second revision
(commit 70d339e): S1-07 is a SHORT step of every route and every render tier, with the hold button "real blood" (part J,
O-08, closed).

What the true-density content is, in every form:
- One placement table, built offline from the seed by this agent and shipped (1,302 rows of 7 numbers, 36 kB; nothing
  is solved in the headset): a half shell on the lumen side of the cockpit from the keep-out radius 0.75 m to 1.11 m
  from the design eye, filled at TRUE density (N = 1). Volume ( 2 pi / 3 ) x ( 1.11^3 - 0.75^3 ) = 2.094 x 0.946 =
  1.98 m^3: 1,238 red cells, 62 platelets (1,238 / 20), 2 white cells (1.7 expected).
- Depth 0.36 m = 3.0 times the mean free path of 0.1185 m (1 / ( 625 x 0.0135 ); F-147 gives 12 cm): 1 - exp( - 3.04 ) =
  95% of sight lines are blocked, which is F-147's "essentially completely after about 36 cm". The remaining gaps show
  dark red haze.
- At 45% of the volume (F-013) rigid discs cannot be placed without overlap. The front layer is arranged without
  overlap; cells behind it may intersect each other where they cannot be seen; none may be visible (ruling C-20;
  judged in experiment L-2).

The three forms (the budget's table; F1 and F2 are stages of its sweep):

| Form | Shown when | What is drawn |
|---|---|---|
| Full shell | tier P100 (the default) AND tier P50 (the first fallback) - DECIDED by PERF_BUDGET D.2 (dc0e3a4): F1 held validly in DC-020, and the shell step submits no flowing cells, so its 212 k per eye fits the P50 ceiling of 215 k | the whole table round the seat: 1,238 red cells, 62 platelets, 2 white cells |
| (Reduced shell: WITHDRAWN) | not used at any tier (PERF_BUDGET D.2, dc0e3a4) | the opening alone (3.21 sr: 632 red cells) fails F-148 at its edges (below); a version with a 12-degree parallax margin (about 880 red cells, 164 k per eye) would pass, but is not needed |
| Picture | tier P25 (its ceiling of 150 k per eye holds no shell), and any tier whose shell stage fails. The forms in force (PERF_BUDGET D.2, dc0e3a4): FULL shell at P100 and P50, PICTURE at P25 | the FULL shell rendered once at boot to a texture and shown as a still picture in a figure page (UI_RULES UI-31, C.2a; up to 40 x 14.9 degrees), while the thinned working view stays where it is with time stopped. Its projection, field and scale foot: below |

- Condition of FACTS F-148 (committed 2026-12-03) for every form: the red cells stand at TRUE density out to F-147's
  sight distance, so that the wall really disappears; a reduced shell that leaves gaps to the wall fails. How each
  form meets it, and what that needs:
  - Depth (all forms). The table runs from 0.75 to 1.11 m from E: 0.36 m = 3.04 mean free paths (0.1185 m, F-147), so
    1 - exp( -3.04 ) = 95% of sight lines end on a cell inside the shell - F-147's "essentially completely after about
    36 cm". The other 5% do not reach the wall either: while a shell form shows, the wall and the flowing meshes are not
    submitted, and those lines end on the dark red haze backdrop, which stands for more blood (F-147, "the haze stands
    for the rest"). No sight line inside the shell's solid angle can show the wall.
  - Full shell (P100). The whole half shell round the seat covers every direction into the lumen: met.
  - Full shell at P50 (the decided fallback form, PERF_BUDGET D.2, dc0e3a4): the same table and depth: met.
  - Reduced shell: WITHDRAWN, kept here as the reason. As first specified - exactly the 140 x 100 degree opening - it FAILS at its edges: a head
    that moves 0.15 m (the movement every UI audit allows) sees past the edge of the nearest layer by atan( 0.15 /
    0.75 ) = 11.3 degrees, into directions with no cells, and the cell mass shows its own edge (read as "a clump", not
    "blood all round"). It MEETS the condition with a parallax margin of 12 degrees on every side of the opening (164 x
    124 degrees; about 4.5 sr by the same per-steradian count, 197 x 4.5 = about 880 red cells; at most the 1,238 of
    the full shell). Cost by the budget's own scaling (85.2 k per eye for 632 cells): about 119 k per eye, so the step
    is about 44.5 + 119 = 164 k per eye instead of 130 k. Simpler alternative for `quest-render-engineer`: the shell
    step submits no flowing cells, so its cost does not depend on the tier, and the FULL shell (212 k per eye) fits the
    P50 ceiling (215 k per eye): showing the full shell at P50 as well meets F-148 with no new subset. DECIDED that
    way (PERF_BUDGET D.2, dc0e3a4): no reduced shell is built.
  - Picture (P25). It is the full shell rendered from E (D.7 guarantee 5): every direction of its 140 x 52 degree field
    runs through the full depth; its edges are the frame of a picture, not gaps. Met. (P25's ceiling, 150 k per eye,
    holds neither shell with margin.)
  - The near dissolve of UI_RULES UI-07 must NOT thin the shell. UI-07 fades cells between 1.0 and 0.75 m from the
    live head; applied to the shell it would fade every cell from 0.75 to 1.0 m from E, two thirds of the depth, and
    open gaps (1 - exp( -0.11 / 0.1185 ) = 60% blocked instead of 95%). The shell is STILL (time stopped), and RC-09 and
    UI-07 concern cells that move towards the head. Default of this note, to be confirmed by `xr-interaction-engineer`
    in UI-07 and judged in DC-R4-01 / L-2: in a shell form the dissolve acts only on cells nearer than 0.5 m to the
    live head (a stereo comfort floor, design choice); a head that leans up to 0.25 m towards the shell then keeps the
    full 0.36 m of depth.
  - Audit A-17 checks it: from E and from E moved 0.15 m in six directions, the share of sight lines inside the
    cockpit opening that end on a cell within 1.11 m is at least 0.93, and none ends on `Artery_Wall*`.
- The shell forms are their OWN two instanced meshes (the full-detail and the medium red-cell geometry), filled at boot
  from the table and ordered near to far, so that the nearest cells are drawn first and hide the rest. This replaces
  two statements of the first draft: the re-use of the flowing instances (no population buffer is written after the
  build, audit A-16) and "in no particular order". While a shell form shows, the flowing meshes and the wall are not
  submitted.
- What the model GUARANTEES in every form (audit A-17):
  1. A true-density form exists in Scene 1 at every tier and on every route; the function that reports it never
     answers "none". The form is one of the three above, chosen by the budget's rule, never by time pressure.
  2. Density: 625 red cells per m^3 of scene (F-014) inside the shell, platelets 1 per 20 red cells and white cells
     1 per 714 (F-015), sizes and shapes as D.6. It is never a "denser thinned view" (for example N = 20).
  3. Depth at least 0.36 m everywhere in the solid angle shown, so that the wall disappears behind the first layers
     (F-147), for a head at E and for a head moved up to 0.15 m (the whole half shell in every shell form and the
     dissolve rule above: F-148's condition).
  4. Nothing in it moves: time is stopped (dG = 0), the gauge needle and the heartbeat stop with it (SCENES S1-07).
     This holds in the PICTURE form too (SCENES fourth revision, I.8 C.6): while the picture is shown the thinned
     working view behind it is stopped (dG = 0) and the monitor shows its PAUSED drawing; time resumes only when the
     step is left.
  5. The picture form is the same table and the same materials as the shell, not a separate drawing. It is seen in a
     figure page at most 40 degrees wide and not round the seat, so it carries the FOOT of UI_RULES UI-31 (part J, O-11):
     a drawn scale bar with its length and the picture's own magnification, both computed by the build. Specification
     (added 2026-12-03, T-004 step 10):
     - Field and projection. The picture shows 140 x 52 degrees of the shell round seat-forward (the cockpit opening is
       140 degrees wide; 52 = 14.9 x 3.5 keeps one factor in both directions), rendered in an ANGLE-PROPORTIONAL
       (equirectangular) projection, so every direction is compressed by the same factor 140 / 40 = 3.5. A flat
       perspective render of 140 degrees would magnify its edges 1 / cos^2 70 = 8.5 times against its middle and could
       carry no single scale. The texture is 1,024 x 381 inside the budget's 1,024 x 512 (25.6
       texture pixels per degree of picture against 15.2 of the eye buffer: oversampled 1.7 times, mipmapped).
     - Magnification, RULED (UI_RULES J.9 row 13, UI-31; ART_BIBLE E.3): the foot prints DRAWN SIZE ON THE PAGE OVER
       REAL SIZE AT THE PICTURE CENTRE, rounded to two figures with "about" - the same definition as the label strip and
       the slide card. The angular formula 20,000 x 40 / 140 = "about 5,700x" of the first form of this revision is
       WITHDRAWN (it holds only for angles, and a picture on a page is a flat object seen in stereo at the page's
       distance). Formula, computed by the build:
           M_pic = 20,000 x ( 40 / 140 ) x ( d_page / d_ref )
       d_ref = depth from E of the reference cell: the front-layer red cell nearest the picture centre, read from the
       shipped placement table (one fixed number, about 0.75-0.80 m); d_page = distance from E of the figure page in
       force (1.20-1.25 m, UI_RULES C.6 / UI-41). With d_ref = 0.78 m: 8,790x at 1.20 m, 9,160x at 1.25 m ("about
       8,800x" / "about 9,200x"); over d_ref 0.75-0.80 m and d_page 1.20-1.25 m the value lies in 8,600-9,500x, inside
       UI_RULES' 7,700-9,500x. A front-layer red cell is 6.8 cm wide on a page at 1.20 m. Deeper cells of the 0.36 m
       shell are drawn smaller (6,200-6,400x for the deepest, 1.11 m away): the foot states the centre value, as ruled.
     - Scale bar: 10 um at the SAME reference depth d_ref, so bar and number are one computation: 0.20 m of scene at
       0.78 m subtends 14.6 degrees, 4.18 degrees in the picture, 8.8 cm on a page at 1.20 m (= 10 um x 8,790). Text
       "10 um" (the unit's Mongolian form is GLOSSARY's). The audit `label-strip` checks that bar length / 10 um equals
       the printed number within its rounding (A-17).
  6. Label in every form: the text of F-011; narration of F-013 ("almost half of your blood is red cells") and of
     F-008 (review SH-01).
  7. It is deterministic: the same table for every student and every screenshot.
- Cost: the budget's D.2 (full shell 167.3 k triangles per eye, reduced 85.2 k; the picture adds no triangle and one
  texture of at most 2.67 MiB). Fill of a wall of opaque discs at arm's length is the open risk; the M4 stages F1 and F2
  were invalid (pose); the valid re-run DC-020 (budget G.0b) settled the forms: full shell at P100 and at
  P50, picture at P25 (PERF_BUDGET D.2, dc0e3a4) (headset-measured with the stand-in shader, not with the built scene).

## E. Cell motion per class

### E.1 Advection (all classes)

Every free cell - red cell, platelet, white cell, and the enlarged LDL particles of Scene 2 while they are in the blood -
sits on a lane at fixed (y0, a0) and moves along it with the field of part C:

    s = s0 + y0 x ( 1 - y0 / D ) x G        (straight segment; with a narrowing, the volume coordinate of C.7)

There is no drift across the stream for any class: no axial migration of red cells, no margination of platelets
(A.2). The distance from the wall that a cell has is the one it was sampled with (D.4).

### E.2 Red cells: tumbling, rolling, bending

Rotation (kind 1, simulated).
- Relation used: a cell turns as a rigid body about the vorticity axis of the flow (the arc direction a: perpendicular
  to the flow and to the wall normal) with HALF the local shear rate:

      Om = ( 1 / 2 ) x du / dy = ( g_w / 2 ) x ( 1 - 2 y0 / D ) x w x q / K
      turning angle = ph0 + ( 1 - 2 y0 / D ) x G / 2

  so rotation needs no extra input: it follows from the same G as the position.
- Rows: the behaviour ("in shear flow red cells tumble and roll", "never rigid coins") is F-005. The RATE has no row.
  "Half the shear rate" is the rotation rate of the fluid itself, which a freely suspended rigid particle follows on
  average; it is textbook fluid mechanics, not a FACTS value: design choice, part J M-01 (approved, ruling C-18).
  A disc that flips end over end really lingers flat and then flips quickly, and is somewhat slower on average (the
  review says so from "reviewer's knowledge, unsourced"). That uneven form is not the default (no row), but it is kept
  ready as an option, because it is still a closed formula of G and may help if the near stream looks frozen in device
  check DC-R4-01. No number of this kind is ever shown.
- Tumbling and rolling from one formula: each cell has a fixed angle be between its axis of symmetry and the vorticity
  axis (from its hash). be = 90 degrees gives a disc that flips end over end (tumbling); be = 0 gives a wheel that rolls
  along the stream (rolling); values between give a wobbling disc. The mix is uniform over directions (design choice: F-005
  gives no shares).
- Next to the wall: on lanes below 0.085 m (half the largest cell diameter of F-002) a tumbling disc would cut the wall.
  Those cells lie flat against the wall and slide without flipping. This concerns one or two drawn cells at a time.
- Values: C.4 (2.1 degrees per second at K = 5,000 near the wall, less farther in).

Bending and creasing (kind 2, authored on a sourced rule). CHANGED after the review (FM-04, ruling C-03).
- Shape is a property of REAL time, not of K. The first draft drove the shape mix with the time-mean wall shear rate
  (370 per second, below the 400 of F-005) and so drew no creased cell at all in the healthy artery and 11% beside the
  plaque: a visible rule "creased cells = diseased artery" that no source supports. In the real artery the wall shear
  rate passes 400 per second in every beat (diastolic mean 521, peak 913: F-048 as amended).
- Beat-resolved local shear rate, at wall distance y0, with the two levels of the heartbeat curve (C.5):
  g_sys = 113 x ( 1 - 2 y0 / D ) x c and g_dia = 521 x ( 1 - 2 y0 / D ) x c, c = local narrowing factor of C.7 (1 in
  the healthy artery). Neither depends on K.
- Crease (a fold across the disc). Share at a given shear rate: sh( g ) = 0.5 x clamp( ( g - 400 ) / ( 900 - 400 ), 0, 1 ):
  none below 400 per second, half at 900 per second and above - a straight line between the two anchors of F-005 (the
  line is a design choice, part J M-02; the anchors were measured in dilute or laboratory suspensions, not in an artery).
  Share of creased cells drawn = the average over the beat: 0.373 x sh( g_sys ) + 0.627 x sh( g_dia ). A cell's hash
  decides whether it is one of them; the share is fixed while the cell is watched (at K = 5,000 the whole of Scene 1
  lasts less than a tenth of one beat, F-152, so a mix that changed with the beat could not be shown anyway).
- Values. Healthy artery, at the wall: sh( 521 ) = 0.5 x 121 / 500 = 12.1% for 62.7% of the beat and none in systole:
  7.6%, "about 8%". It falls in a straight line to zero where 521 x ( 1 - y0 / 30 ) = 400, that is 7.0 m from the
  wall (6.5% at 1 m, 5.4% at 2 m, 4.3% at 3 m, 2.1% at 5 m). So Scene 1 shows a few creased cells near the wall among
  soft discs, as the animation rule of F-005 asks ("tumble, roll, bend and crease"). At the viewing station of Scenes
  2-3 (c = 1.37): sh( 714 ) = 31% in diastole, 20% over the beat. In the 29% throat (c = 2.83): sh( 1,474 ) = 50%,
  31% over the beat.
- Nothing on screen links creasing to the plaque: no label, callout or narration mentions it, and the healthy artery
  shows creased cells too.
- Bend: a shallow cup or bend applied in the vertex shader; amplitude = ( hash weight ) x min( 1, g_dia / 400 ) x 12% of
  the diameter. The 12% is a design choice (F-005 gives no amplitude); the 400 per second is F-005's "above about 400
  per second". The exact shape mix of F-005 is not reproduced (F-005: simplification).

Tank-treading (F-006, Disputed). The model stays neutral in three ways: (1) no membrane or texture motion around a
steady cell is ever drawn; (2) no population of steadily inclined, non-rotating cells is drawn; (3) no label, card or
narration line says that cells do or do not tank-tread. The red-cell material has no surface marks, so the picture does
not depend on the answer. If F-006 is ever unlocked, the change is confined to the rotation term above.

Never drawn in the flowing stream: stacks of cells, parachute and slipper shapes (F-007).

### E.3 Platelets

- Resting shape: smooth lens-shaped disc 3.6 x 1.0 um (F-017). Advected like every cell (E.1).
- Rotation: the same rigid-body rule as red cells (E.2). No row describes how a resting platelet turns in flow: design
  choice, part J M-03.
- Distribution: D.4 (F-056). Platelets do not move towards the wall while the student watches.
- State: in Scenes 1 and 2 every platelet is resting. Shape change and sticking happen only in Scene 3 at the exposed
  surface (F.3; F-018, F-101).

### E.4 White cells in the stream

- Rough spheres with a folded surface, 6-8 um (F-020); advected like every cell; they turn with half the shear rate,
  which the surface folds make visible (same design choice as M-01).
- In the healthy artery they are carried with the stream and none rolls, slows or sticks (F-060). To make sure that none
  even appears to roll, no white-cell lane lies closer than 0.3 m to healthy wall (D.4).
- They are the only free cells driven on the CPU (8 of them): the search assist (D.5), the scanner arrow and the stain
  mode need to know where each one is.

### E.5 LDL particles in the blood (Scene 2)

Drawn enlarged by a labelled factor (F-071; the factor is set by `cell-lookdev-artist`, FACTS suggests about 50). While
in the blood they ride lanes like cells. Their number is not to scale and has no row (part J, M-12). What happens at the
wall is F.2.

### E.6 Keeping cells apart: analytic lanes, not a spatial hash

Choice: cells cannot overlap BY CONSTRUCTION of the lane layout. No collision test runs at any time.

- All cells of one lane move at the same speed, so they keep the spacing they were given (slots of 2 m on class-A lanes
  and 4 m on class-B lanes, each cell at a fixed offset inside its slot; G.2 says why these lengths).
- Cells of different lanes overtake each other. Their centres can never be closer than the distance between the two lane
  points in the cross-section, multiplied by the smallest stretch of the lift of E.7. The lane points are therefore
  placed with a minimum distance d_min (blue-noise placement at load, from the seed). The largest red cell is 17.4 cm
  across (8.7 um, F-002) and sweeps a sphere of that diameter while it tumbles. The lift y = y0 + H shears the layout;
  where the slope of H is g, distances shrink by at most sqrt( 1 + g^2 / 4 ) - g / 2. CHANGED 2026-12-03 (T-004 step
  10): with the ridge of E.7 the steepest slope is 1.47 (across the stream, on its flanks), the factor is 0.505, and
  d_min = 0.35 m (0.35 x 0.505 = 0.177 m > 0.174 m). The first draft's 0.26 m held only for the round hill with slope
  0.5 (factor 0.78).
- Feasibility: the scan zone (20.90 m^2) takes at most about 108 lane points at 0.35 m (108 discs of radius 0.175 m
  cover 50% of the area; random placement jams a little above that). The layout of G.2 needs 83 at P100 (38% of the
  area; 20 cells to a lane, 2 m apart) and 41 at P50, so it fits; the first draft's headroom for twice the P100 density
  (166 lanes) is gone. A tier above P100 would need d_min 0.35 m only on the ridge flanks (|a| <= 2.1 m within
  6.1 m of the seat along the stream; elsewhere 0.26 m is enough) or a gentler ridge. No tier above P100 is planned.
- Why not a spatial hash with soft repulsion: (1) cost - it needs the positions of the near cells on the CPU every frame
  and rewrites their instance data (R3 predicts under 0.5 ms for 300 CPU-moved cells, E-R3-03, before any neighbour
  search); the lane layout costs nothing per frame and covers all 5,450 cells, not only the near ones; (2) determinism -
  repulsion is a state that depends on the frame history, while lanes are a closed formula of (seed, G), so screenshots
  and the scripted playthrough repeat exactly (G.5); (3) hand-over between detail levels stays exact (G.2).
- The price: cells never jostle or change their distance from the wall, and cells of one lane travel in a loose line.
  Whether lines are noticeable is a screenshot and headset check (part I). No row describes sideways jostling in whole
  blood (part J, M-05).

### E.7 At the cockpit glass

Rule (design choice, part J C-07, approved by the review): the cockpit hull is a solid, smooth RIDGE on the wall, closed
down to the wall (nothing flows beneath the seat: UI_RULES UI-15), and the no-slip rule of the wall (speed zero at the
wall, F-049) holds on it. The lift rule, CONFIRMED for a ridge on 2026-12-03 (UI_RULES A.2 and J.7 item 9; O-05):

    y = y0 + H( s, a )        every lane is lifted over the hull by the hull height H at that place
    speed and rotation of the cell still follow y0, its distance from the nearest solid surface

The ridge as a formula (the simulation needs only this; the visible hull, sill and skirt belong to
`xr-interaction-engineer` and `cell-lookdev-artist`, and must lie inside the ridge):

    H( s, a ) = H0 x c( s ) x r( s, a )
    H0 = y_eye + 0.75 m = 1.95 m                                   top of the keep-out sphere (RC-09)
    c( s ) = ( 1 + cos( pi s / L_s ) ) / 2 for |s| < L_s, else 0,  L_s = pi x H0 / ( 2 x 0.5 ) = 6.13 m
    r( s, a ) = 1 - S( ( |a| - a_1( s ) ) / 2.0 m )               S the smoothstep of C.5
    a_1( s ) = 0.10 m + 0.20 m x S( |s| / 1.2 m )                  flat top widens beside the seat (the far cheeks)

The widening term a_1( s ) was added on 2026-12-03 after ART_BIBLE 7f902e3 (A.3, D.14): the preferred far cheeks of
the cockpit stand 1.2-1.25 m from E from yaw 31 to the side and rise to 1.0 m above the wall, up to about 1.1 m
forward of E. With a_1 fixed at 0.10 m (the first form of this revision) the ridge was only 0.95 m high at the cheek
corner (1.1 m forward, yaw 31): the cheeks would have stood 7 cm OUTSIDE the hull, in the stream.

- Along the stream: slope at most 0.5 (UI_RULES A.2: no cell path tilts by more than 27 degrees); the ridge reaches
  6.13 m up- and downstream (H = 1.83 / 1.48 / 1.01 / 0.52 / 0.16 m at 1 / 2 / 3 / 4 / 5 m).
- Across the stream, straight ahead (s = 0): flat top over |a| <= 0.10 m, then down to zero at |a| = 2.10 m (H = 1.75 /
  1.47 / 1.12 / 0.83 / 0.42 / 0.01 m at 0.5 / 0.75 / 1.0 / 1.2 / 1.5 / 2.0 m). At eye height it ends within 1.0 m of the
  eye line, as UI_RULES A.2 asks: a lane at the lowest height (0.03 m) passes 1.0 m ahead at 1.15 m, below the eye, so
  cells pass at eye level in the world window from 1.0 m outwards (table C.4d). Beside the seat the eye-level edge moves
  out with a_1: 0.97 m at s = 0, 1.00 m at 0.3 m (yaw 17), 1.05 m at 0.6 m (yaw 30), 1.09 m at 0.9 m (yaw 40), 0.90 m
  at 2 m: the widening lies behind the cheeks (yaw 31 and beyond), not in the world window (yaw -21 to +21).
- The drawn cockpit inside the ridge (ART_BIBLE A.3, D.14; CONFIRMED against this rule, checked numerically on a grid
  of 1 degree of yaw and 5 cm of distance): the far cheeks at 1.15-1.30 m from E, yaw 31-90 on both sides, up to 1.0 m
  above the wall, lie at least 9 cm below H (H = 1.11 m at the cheek corner 1.1 m forward, yaw 31); the sill below
  elevation -25 inside the forward 60 degrees lies below H with more margin (at 1.2 m from E its top is 0.69 m against
  H = 0.99 m). Condition for every other drawn part (the back frame, the upper ring and the lamp included): every
  vertex of `Cockpit_*` at or below H( s, a ) - in particular nothing above 1.95 m over the eye line - checked by
  assertion A-09. A drawn part at or below H cannot touch a cell: the lowest lane centre is 0.03 m above H and a cell
  that low lies flat (half-thickness 2.5 cm, E.2).
- It encloses the keep-out sphere with a margin of at least 1.8 cm (checked on a 5 mm grid: for every point with
  s^2 + a^2 < 0.75^2, H >= 1.17 + sqrt( 0.5625 - s^2 - a^2 ), so the lowest lane, 0.03 m above the ridge, stays outside).
- What it costs. (1) The steepest slope of the ridge is 1.47 (1.46 straight ahead), on its flanks across the stream (|a| about 1.1 m; a round
  hill of slope 0.5 everywhere would be 1.20 m high as far as 2.6-3.5 m from its centre and would empty the middle of the
  world window: UI_RULES A.2). A slope of 1.46 shears the lane layout more, so the minimum lane distance rises from 0.26
  to 0.35 m (E.6); P100 still fits. (2) A cell on a flank lane rises or falls by up to 1.46 m per metre it moves ACROSS
  the stream - but no lane moves across the stream, so no cell path is steeper than the 0.5 along it. (3) Under the
  ridge's flanks the cells nearest to the hull are slow (speed follows y0): forward, the ridge lowers the speed at
  1-1.5 m ahead (table C.4d) and changes nothing from 2 m on. (4) One more term per vertex: c( s ) x r( a ) is one
  cosine and one smoothstep (the budget's `vs=full` already carries one cosine for the hull: H.2).
- The lift moves every point of a cross-section by the same rule, without squeezing it (unit area factor), so the flow
  between any two lanes is unchanged: continuity is kept in the same thin-layer sense as in C.7. Because the lift is
  applied to every lane, the lane table is not cut round the eye line (B.3).
- Deposit relief (Scenes 2-3, form (c) of UI_RULES UI-17). If the seat stands beside the deposit so that its side slope
  rises ahead (F.2a), the same rule lifts the lanes over that slope: H becomes H_hull + H_dep, where H_dep( s, a ) is the
  height of the deposit surface above the healthy wall inside the slab, taken from the same plaque state that the
  drawn wall uses (one function, `src/sim/flow.js`, read by the wall shader of `src/bio`: part J, O-03). Conditions:
  slope of H_dep at most 1.46 (so that d_min of E.6 still holds) and H_dep built only from the burden curves of F.2.
  In the shader H_dep is a uniform array of 16 x 16 heights over the part of the slab near the station, bilinear,
  rebuilt only when the plaque state changes (never per frame, never a texture: the budget's condition 1, H.5).
  Speeds over the slope then follow the distance from the deposit surface: cells close to it are slow, as no-slip
  requires.
- What the student sees: no cell touches, enters, bounces off or sticks to the glass. Cells glide over the hull. The
  cells nearest to the glass are the slowest ones (a cell 0.1 m from the hull moves 0.1 x 0.074 = 7 mm/s at K = 5,000),
  which makes them the easiest to scan, and no cell heads for the face (the seat faces across the stream, RC-09).
- Effect on comfort: see C.4 (straight up, cells within 5 m of the eye at 0.2-3.4 deg/s instead of 4.7-10.7 at K =
  5,000; forward, table C.4d). Not counted in any verdict until DC-R4-01 has run with the hull on and off.
- Fallback if the hull rule is rejected: straight lanes with no lane closer than 0.85 m to the eye line (the lane table
  is then cut round the eye line: class A 19.13 m^2, N 583 at P50). This leaves a cell-free corridor through the cockpit
  along the stream, visible when the student looks up- or downstream; speeds are then those of tables C.4a-d.

### E.8 Jitter

None, for every class. No row supports a Brownian-like motion for anything that is drawn: red cells, platelets and white
cells are far too large for thermal motion to show, and for LDL particles (18-23 nm, F-071), where thermal motion is real,
there is no row and the particles are drawn about 50 times too large anyway. A slow authored sway could make the stream
look livelier; it would be a labelled design choice and is off (part J, M-05 and M-12).

## F. Behaviours by scene step

For each behaviour: the state machine, the rates with their rows, and what is deterministic (the same for every student;
needed for the scripted playthrough and for screenshots) against what is interactive. "Authored" marks a rate, count or
path that no row gives; it is a design choice shown under a labelled clock.

### F.1 Scene 1 - scanner lock and the other tools

Scanner lock (S1-02 to S1-05; used again in S3-03, S3-04). Requirement: the student reads a cell that is held still
(RU-13), and the world does not stop (a stop and restart of the whole stream would be a whole-field speed change, RC-08).

| State | What happens | Cost |
|---|---|---|
| IDLE | Nothing | 0 |
| HOVER | 30 times per second the CPU picks in two stages. Stage 1: every class-A lane (at most 83) is tested against the controller ray at four stations along the scan window (the hull rule of E.7 bends the lanes, so one test per lane is not enough), together with the white cells, and the nearest lanes are kept. Stage 2: the lane formula is evaluated only for the cells of those lanes inside the scan window, at most 64 candidates (the limit of `docs/agent/PERF_BUDGET.md` B.1; in Scene 3 the stuck platelets and the fibrin proxies are among them), and the one nearest to the ray inside the aim cone is taken (cone and priorities per step belong to `xr-interaction-engineer`). The outline is drawn by the cell shader from two uniforms (lane number, running index), so the outlined cell keeps moving and nothing is uploaded | at most 83 x 4 = 332 point-to-ray tests and 64 cell evaluations per pick (H.1) |
| COPY | On the trigger, the identity of the cell (type, size, pose at that instant, bend) is copied to ONE still instance on the scan plate. The cell in the stream flows on, with a small "scanned" tick until it leaves. Stain mode (S1-05) changes the material of the copy only (F-022 with its label) | 1 CPU instance |

There is no tractor beam and no time stop. The only stops are the ones the student commands: the time dial (S1-01) and
the density lever (S1-07). Interactive: which cell. Deterministic: what the copy shows (a function of the cell identity).
For the scripted playthrough the simulation offers "the candidate of type X nearest to seat-forward".

| Step | What the simulation does | Rows |
|---|---|---|
| S1-01 time dial | "stopped": dG = 0, the population is drawn still. "real speed": C.5 (no cell geometry moves). "slow motion": dG / dtau = g_w / K, K ramped in over 1 s (design choice: no jump in speed) | F-149, F-151, F-152 |
| S1-04 white cell | Search assist D.5 (armed by the lesson from the caption until a white cell is scanned; needs the live gaze); the arrow reads the position of the nearest white cell | F-015, F-060 |
| S1-06 show platelets | One uniform switches outline and tick on every platelet instance; the two bars are read from the lane table (D.4) and do not move | F-056, F-053 |
| S1-07 "real blood" hold (FIXED step, review SH-01) | D.7: full shell (P100, P50) or picture (P25), by the budget's rule; time stopped in every form | F-008, F-011, F-013, F-146, F-147 |
| S1-08 tracer (EXTRA) | A line of marked plasma is released across the stream at s_r, at least 5 m from the seat, from y = 0.03 m to 20 m. Each point moves with the field: s( y ) = s_r + y ( 1 - y / D ) x ( G - G_r ). The straight line bends into the parabola of F-049; after 10 s at K = 5,000 its points at y = 1 / 5 / 10 / 20 m have moved 0.73 / 3.4 / 6.2 / 9.9 m. One ribbon of 64 segments, positions computed in the vertex shader. It does not spread (an ideal marker) and is removed after 20 s. Deterministic given the moment of release | F-049 |

### F.2 Scene 2 - the deposit over decades

Clocks: the age clock A (years), which runs only while the student's dial step plays and hides the flow behind still haze
(RC-11; label "blood flow hidden during time-lapse"; one time-lapse label for all four runs, "1 second = 20 months":
three runs of 6.0 s for ten years each and a last run of 4.2 s for seven years, B.4);
the close-up of S2-04, whose clock label FOLLOWS THE STATE (only the rolling is at real speed; flow hidden because free
cells would move at hundreds of metres per second, F-149). Between dial steps the stream runs at K as in Scene 1.

Plaque state as functions of the age clock. Marks of the dial (design choice; SCENES gives five marks without ages):
15, 25, 35, 45, 52 years, with the required label "Typical ages; in each person it goes faster or slower" (F-159).

| Variable | 15 | 25 | 35 | 45 | 52 | Row / status |
|---|---|---|---|---|---|---|
| Stage shown (student names: fatty streak - fat pool - core with a cap - large soft core under a thin cap; review FM-08) | a few yellow dots under the lining | fatty streak | fat pool, soft core | core with a cap | large soft core under a thin cap | F-077, F-078, F-159 (the ages 35 and 45 are authored: FACTS coverage FN-20) |
| Plaque burden b = plaque area / area inside the inner elastic sheet | 0.12 | 0.20 | 0.30 | 0.40 | 0.70 | 0.40 is the threshold of F-085; 0.70 follows F-091 ("plaque filling 70% or more of the vessel" at plaques that looked mild); the rest is authored |
| Lumen area / healthy area | 1 | 1 | 1 | 1 | 0.50 | F-085, formula below |
| Diameter narrowing | 0 | 0 | 0 | 0 | 29% | derived; compare F-091 (32% at such plaques), F-089 (most thin-cap plaques under 50%) |
| Radius of the inner elastic sheet | 1.60 mm | 1.68 mm | 1.79 mm | 1.94 mm | 1.94 mm | formula below |
| Cap thickness (his path) | - | - | - | 55 um | 55 um | F-086 default. The cap has ONE thickness from the moment it exists; it is never shown getting thinner and no line says it "became" thin: "whether a thin cap was once thick is not known" (F-079). The stage of age 45 is not called "firm": 55 um is already the rupture-prone value, and the thinness is stated by measurement (the inset of S2-06 beside a row of red cells), not by a story. Part J, C-16 |
| Core share of the plaque area | 0 | 0 | 0.10 | 0.20 | 0.30 | F-080 (more than 10% in three quarters of thin-cap plaques); values authored |
| Foam cells drawn | 0 | 8 | 16 | 24 | 30 | F-073, F-076 (more arrivals as the plaque grows; mouse); counts authored |
| Calcium specks, cholesterol crystals | - | - | - | a few | some | F-081, F-082; authored |

Geometry rule (F-085), with A_0 the healthy lumen area, R_0 = 1.5 mm:
- While b <= 0.40 the lumen keeps its area and the wall grows outward: area inside the inner elastic sheet = A_0 / ( 1 - b ),
  radius = R_0 / sqrt( 1 - b ). At b = 0.40: 1.5 / sqrt( 0.6 ) = 1.94 mm, an outward bulge of 0.44 mm (8.7 m at 20,000x).
- Beyond 0.40 the outward growth stops (design choice: F-085 gives the threshold, not what follows; part J M-15) and the
  lumen takes the loss: lumen area = A_0 x ( 1 - b ) / 0.6. At b = 0.70: 0.5 A_0, radius 1.06 mm, diameter narrowing
  1 - sqrt( 0.5 ) = 29%, speed x 2, wall shear x 2.83 (C.7).
- The plaque is on one side (core over more than a third of the circumference, F-080). The lumen stays a circle that
  touches the healthy side; the wall beside the cockpit never moves (RC-02, RC-11). Along the vessel the burden is flat
  over the core length of 9 mm (F-080) and falls to zero over shoulders of 2 mm each (authored; part J M-14); the whole
  plaque, 13 mm, fits between two branches (18 mm, F-030).
- Growth is uneven (F-088): b( A ) is piecewise linear between the marks with two jumps, + 0.03 at age 41 and + 0.15 at
  age 49 ("it cracks a little, heals, and is thicker afterwards"; the second jump also carries the last sentence of F-092).
- Comfort (RC-11): the growing surface must stay at least 1.5 m away and move at most 5 deg/s. A dial step of T seconds
  may move a surface at distance d by at most 0.0873 x d x T metres (1.6 m for d = 3 m and T = 6 s; for the last run,
  T = 4.2 s, 1.1 m at 3 m and 7.3 m at the edge of the haze). The last run is the shortest and carries the largest change
  (the lumen narrows), so it is the one the audit must pass (A-13); if it does not, all four runs are lengthened in
  proportion (for example 8.6 s and 6.0 s: "1 second = 14 months") and the one label follows. The outward bulge cannot be seen from inside the lumen at all; it exists only on the cross-section map.
  At the worked wall of F.2a (4.2 m, the nearest point of the wall target zone) the same limit allows 2.2 m per 6.0 s
  run and 1.5 m in the last run of 4.2 s.
- Composition note for `lesson-designer` (part J, O-02): a plaque on the far wall is 60 m away, beyond the 20 m fog. In
  the 20,000x window only the near edge or the upstream shoulder of the plaque can be visible. Where wall work is seen
  is F.2a.

#### F.2a The station and the worked wall in Scenes 2 and 3 (added 2026-12-03, T-004 step 10; UI_RULES UI-16, UI-17)

Rules from UI_RULES that the model must meet: the seat stands where the local diameter is down by at most 10% (UI-16;
b <= 0.51 at the seat, C.7); every task whose target is ON the wall uses the wall-work layout, so the worked wall lies
4.2 to 6.1 m ahead in the wall target zone (UI-17); the tear is at least 3 m away and announced (RC-15); a growing
surface is at least 1.5 m away and moves at most 5 deg/s (RC-11). Speeds and sizes there: tables C.4e and C.4f.

What the model's geometry puts 4.2-6.1 m ahead, as F.2 stands (the lumen a circle touching the healthy wall at the
seat): until age 45 (b <= 0.40) nothing - the lumen keeps its shape and the plaque grows outward, invisible from inside.
At age 52, at the station (b = 0.51: lumen radius 1.356 mm, inner elastic sheet 1.94 mm), the gap between the two
circles 4.2 / 6.1 m along the wall from the seat is 0.10 / 0.21 m of scene (5 / 10 um): a thin rise, with no core and
no cap. The core and its thin cap lie on the far side, 30-60 m away, in the haze. So the worked wall cannot be the cap
of the F.2 geometry as it stands; each step uses one of the three forms of UI-17, and this is what the simulation gives
for each:

| Form of UI-17 | What the simulation provides | Condition |
|---|---|---|
| (a) still copy on the scan plate or a figure page | the identity and pose of the copied object (F.1, COPY), or the plaque state at the current age for a drawn section | none; the copy is still (RU-13) |
| (b) still cut-away block lifted from the wall into the world window, labelled as lifted (SCENES I.8: about 3 m away; used for the swallows of S2-04) | the content of the block as functions of the same state: burden, core share, cap 55 um (1.1 m), foam cells, LDL in the wall, crystals (F.2 table) | shown only while the flow is hidden (age-dial runs, the replay of F.3, or with counts 0 as in the calm view: budget ladder step 5), because no lane is lifted over a block with vertical faces; it never carries the capture of S3-03, which needs the stream |
| (c) the side slope of the deposit rising ahead of the seat (SCENES I.8: PREFERRED for S3-03, the slope 3-4 m away; the wall target zone at 4.2-6.1 m is the fallback; "C if built" for S3-05) | the deposit relief H_dep of E.7: lanes glide over it, speeds follow the distance from its surface (C.4e: over the slope at 3-4 m a touching platelet moves at 0.05-0.07 deg/s at 5,000x), the flow factor at the seat stays the C.7 value of the lumen area. Sizes on the slope at 3-4 m: red cell 45-34 px, platelet 21-16 px, activated platelet 14-10 px, a 2 cm thread 6-4 px (C.4f arithmetic) | the drawn plaque must have a HEALTHY ARC round the seat and its lateral margin about 2-3 m ahead, so that the face where the work happens is 3-4 m away (a change of the F.2 cross-section from "circle touching at the seat" to "healthy arc plus deposit", with the same areas); slope of the relief at most 1.46; nothing of it nearer than 1.5 m while it grows (RC-11); the tear at least 3 m away (RC-15). The seat's axial position still has b <= 0.51, so the core and its cap must reach that far along the vessel (an authored extension of the 9 mm core of F-080 into the upstream shoulder) and the tear sits on the cap's lateral shoulder on that face. At b = 0.45-0.51 the deposit is up to about 0.9-1.2 mm thick (17-23 m of scene): with a slope of at most 1.46 and the margin 2.5 m ahead, the face is at most 0.7 m high at 3 m and 2.2 m at 4 m, and the rest of the mound fills the far view |

- The station of Scene 3 beside the side slope (form (c)), STATED (ART_BIBLE A.4 (c) asks S1). The seat stands on the
  healthy arc beside the deposit, at the axial position where the burden is b = 0.51 (the upstream shoulder): lumen
  area 0.81 of healthy, diameter down 10%, near-wall factor ( 1 / 0.9 )^3 = 1.37. That is the limit of UI-16 itself, so
  the slower factor of UI-16 is NOT needed there: K_S3 = 5,000 when f_station <= 1.37 and 5,000 x f_station above it (UI-16), so here K_S3 = 5,000, the strip
  keeps "about 5,000x", and table C.4c x 1.37 applies (looking up 8.8 / 14.7 deg/s, forward 3.2 / 10.4: met). The core
  and cap are extended to this station (form (c) conditions above). IF the composition instead puts the seat beside
  the full lesion (b = 0.70, diameter down 29%, factor 2.83), UI-16 applies: K_S3 = 5,000 x 2.83 = 14,150 for every
  step of Scene 3 that shows flow (S3-02 and the capture of S3-03; the replay S3-03 to S3-05 hides the flow anyway),
  set under the world fade into Scene 3 and never changed while cells move; the strip reads "about 14,000x" from the
  same constant, the capture label becomes "Slow motion about 14,000x - waiting between platelets cut out", one
  capture of under 2 ms lasts up to 28 s shown (stop within 1 ms = 14 s), and a touching platelet creeps at 2.7 mm/s of scene,
  unchanged (the slower factor cancels the faster shear exactly). `params.js` holds K_S3 as one
  formula of the station's factor; the audit `seat-station` checks it (UI_RULES K.1). The default of this note is the
  first station (b = 0.51, K 5,000): it keeps one slow-motion factor through Scenes 1-3.
- Which form each step uses is chosen per step by `lesson-designer` with `cell-lookdev-artist` (UI_RULES J.7 item 10;
  DC-UI-17). SCENES (fourth revision, c67724c, part I.8 table B) has chosen: S2-01 and S2-05 / S2-06 in the wall
  target zone with no nearer form; S2-03 form (a) for the particles, the streak in the world; S2-04 the roll in the
  world, form (b) for the swallows; S3-03 form (c) preferred (wall target zone as fallback), form (a) for the shape and
  the catching protein; S3-04 form (a) for the threads, the mass in the world; S3-05 in the world (form (c) if built).
  This note follows that table; form (c) is the only one that needs model geometry beyond F.2 (the conditions above),
  and the capture of S3-03 needs the stream, so it never happens on a lifted block.
- Honesty: over a deposit 17-23 m high the lift rule is a coarse picture - cells keep their distance from the surface
  and are not sped up over the crest, and no separation or eddy is drawn behind it (C.7). It is inside the card line of
  ruling C-17 ("the flow here follows a simple rule"), and nothing on screen claims more.
- The monocyte of S2-04 rolls at 0.2 m/s of scene (F.2 table): 2.7 deg/s at 4.2 m and 1.9 deg/s at 6.1 m.

Life cards (S2-07). The plaque follows a progress variable P with dP / dA = r( A ) x (product of the card factors); b and
the other curves are functions of P. Each card switched to the favourable side multiplies the rate by 0.85 (design choice:
only the DIRECTION has rows, F-130 to F-134; the size is an illustration with the fixed label of F-097). The heredity card
has no factor (locked, F-132). On the second path the cap is drawn thicker (model value 100 um, above the 84 um of stable
plaques, F-086): a different plaque, not a cap that thinned. That favourable circumstances give a thicker cap has no row;
it is an illustration under the fixed label of F-097, and NO cap thickness is printed for the second path (review FM-12).
The second run is drawn on the map only, as a still diagram that redraws in 5 s (SCENES S2-07); being a diagram inside a
panel, it does not carry the scene's time-lapse label (R10).

LDL particles (S2-03), per drawn particle:

    BLOOD -> CROSSING -> HELD -> CHANGED -> CLUMPED -> EATEN

| Transition | Rule | Row |
|---|---|---|
| BLOOD to CROSSING | Only inside the footprint of the future plaque; the particle is carried THROUGH a lining cell, no gap and no wound | F-070, F-071 |
| CROSSING to HELD | It stays under the lining ("held selectively at plaque-prone sites") | F-072 |
| HELD to CHANGED | Tint change, with the label "Colour change is a symbol for chemical change" | F-072 |
| CHANGED to CLUMPED | Particles cluster | F-072 |
| to EATEN | Taken up by a macrophage (below) | F-073 |

Rates: none has a row. Each particle carries an entry age and a target place (from its hash) and the shader compares them
with the age clock: no CPU work per particle. The number drawn (2,000 in R3 Appendix A) is not to scale; proposed addition
to the label of F-071: "each dot stands for very many" (part J, C-12, M-12).

Monocyte to foam cell (S2-04), one scripted cell on the CPU, then three followers:

    FLOWING -> ROLLING -> ARRESTED -> [press "go in"] ENTERING -> MACROPHAGE -> [press droplet 1..4] ENGULFING -> [press "leave"] STUCK (foam cell)

| State | Rule and rate | Clock label while the state shows (review FM-01) | Row and other labels |
|---|---|---|---|
| ROLLING | Only over the lesion footprint; 10 um/s = 0.2 m/s of scene in real time; at the worked wall 4.2-6.1 m away that is 2.7-1.9 deg/s (F.2a; at 3 m it would be 3.8) | "Close-up at about real speed" - true for this state only | F-062 with "Seen in mice; this has never been filmed in a human coronary artery". The speed is inside the 5-50 um/s of F-063, which is Unverifiable: a labelled design choice with "Rolling speed taken from small veins of animals". Both labels are on screen while a cell rolls |
| ARRESTED | After 1.5 m of rolling (authored) the cell stops and flattens slightly | from here on: "Shortened: in the body these steps take far longer - days to weeks in all" | F-062, F-073 |
| ENTERING | Squeezes between lining cells in 3 s of shown time. NOT real time: no row gives the crossing time (the review: to its knowledge minutes, unsourced) | "Shortened: ..." | F-158, F-073 |
| ENGULFING | Each droplet takes longer (1.5, 2.2, 3.2, 4.5 s of shown time: authored with `lesson-designer`); the cell grows from 8 um towards about three red-cell widths and turns yellow. NOT real time: the path to a foam cell takes days to weeks (F-153) | "Shortened: ..." | F-073, F-094; size per F-084 (Unverifiable: an art estimate, no number shown) |
| STUCK | "Leave" does nothing: the cell stays; three more monocytes arrive and one macrophage divides. Wording as F-074 allows: "more fat keeps arriving than they can carry away; they stay" - never "cannot move" or "trapped for ever" (review SH-04: "a foam cell cannot leave" is in no claim that was read) | "Shortened: ..." | F-074; F-076 with "known from mice" |

The simulation exposes the state, and the label strip reads the clock label from it: the label cannot lag behind the
state (audit A-11). The first draft put "Close-up at about real speed" over all five states, which was a false statement
of time for four of them.

Deterministic: every path and duration. Interactive: only the moments of the student's presses; "Skip step" plays the
same sequence in 6 s.

### F.3 Scene 3 - from crack to clot

Three clocks, never two at once (F-154):

| Clock | Steps | Factor | Simulation parameters it scales | Label |
|---|---|---|---|---|
| 1 Slow motion | S3-02, S3-03 up to the first stuck platelets (capture ONLY) | K = 5,000 | G (all free cells) and the stopping of a caught platelet | "Slow motion 5,000x - waiting between platelets cut out" (ruling C-09) |
| - (no clock) | the tear in S3-03 | none claimed | the authored opening of the cap | "Model animation: how fast a real cap tears is not known" (review FM-09) |
| 2 Replay | S3-03 from the shape change on, S3-04, S3-05 | ONE factor for the whole replay, A = (laboratory seconds covered) / (seconds shown) = 47 with the lengths below | The clot time T (minutes of the laboratory model, F-103), which drives every clot variable below; the stream is hidden (dG = 0, still haze) | "Replay, about 47x FASTER: about a quarter of an hour in a laboratory model; hours to days in a patient" - the number is the computed one (F-103, F-104, F-154) |
| 3 Muscle | S3-06 | none: the student turns it | Only the muscle-loss function on the cockpit diagram; its zero is the moment of occlusion | "Time-lapse: hours. Times measured in animal experiments; in people they vary" (F-114) |

Shown lengths of the replay (authored; chosen so that ONE factor holds and the flow falls over about 4 s, as SCENES
S3-05 asks). All at A = 47: 1 s shown = 47 s of the laboratory model.

| Stretch of clot time | Laboratory time | Shown | Where |
|---|---|---|---|
| 0 to 1 min: the caught platelets change shape; nothing else | 60 s | 1.3 s | S3-03, before the scan (the replay waits for the scan at 1 min) |
| 1 to 3 min: a pale mass begins | 120 s | 2.6 s | S3-03, after the scan (S3-04 opens on "a pale mass of platelets") |
| 3 to 7.6 min: threads; the mass closes 30% of the channel | 276 s | 5.9 s | S3-04 ("minutes later") |
| 7.6 to 17 min: red cells; the channel closes | 564 s | 12.0 s (the flow falls during the last 4.1 s) | S3-05 ("later") |

Check: 60 / 1.3 = 46, 120 / 2.6 = 46, 276 / 5.9 = 47, 564 / 12 = 47; the pale stage as a whole (1 to 7.6 min) lasts
2.6 + 5.9 = 8.4 s, 396 / 8.4 = 47. The first draft had two factors (33 and 37.6, for 12 s and 15 s) under one label
"about 35x"; the review asked for one (FM-09), and R10 confirmed that one label is honest only if the factors match
within about 10%. R10's example, 12 s and 17 s at 33, was not taken: a red stage of 17 s with the press and the quiet
is 23 s of the 30 s of S3-05, and the flow would fall over 5.8 s instead of the "about 4 s" of SCENES. 8.4 s and 12 s
at 47 match to 2%. On the short route S3-04 is not offered: its stretch
(5.9 s) then plays at the start of S3-05's dial step or at the end of S3-03 - lesson logic decides - at the same factor.

Sequence of states (all deterministic; the student only chooses when to advance and what to scan):

| Stage | Step | Clot time T | What the simulation does | Rows |
|---|---|---|---|---|
| READY | S3-02 | - | Plaque of age 52 (F.2); stream at K; cockpit at the upstream shoulder (C.7, UI-16: b <= 0.51 at the seat); the cap's lateral shoulder on the side slope of the deposit 3-4 m ahead (form (c) of F.2a, preferred by SCENES I.8; fallback: the wall target zone 4.2-6.1 m ahead), seen from the side; at least 3 m away (RC-15) | F-086 |
| TEAR | S3-03 | 0 | After a 2 s cue the cap opens at its shoulder over about 3 s; a flap about 0.5 m thick (23 um) lifts; a patch of core is exposed. The opening is an authored animation with NO time claim: no row says how fast a cap tears (part J, M-11). While it opens the strip shows "Model animation: how fast a real cap tears is not known", not "Replay" (which suggests a recorded event; review FM-09) | F-099; F-087 (art guidance) |
| CAPTURE | S3-03 | 0 | Six platelets (authored) arrive on lanes that pass within one platelet width of the patch; they ride their lanes like every platelet and never steer to the wound (ruling C-09). Each is FREE, then TETHERED: it stops within 1 ms of real time = 5 s shown (inside "under 2 ms", F-101), a fine thread drawn to the surface. The thread is an exaggeration - the real molecule is far too thin to see at this magnification - and carries the label "Catching protein - drawn as a thread; the real one is far too thin to see" while S3-03 runs (review FM-11). The platelet is still a smooth disc. Capture is the only event of the scene shown under clock 1. What the student can see of it (C.4e): a platelet on such a lane creeps at 2.7 mm/s of scene (3.6 mm/s at the station), 0.04-0.05 deg/s at 4.2 m, so its stop is not visible as a stop; the capture is read from the tether appearing, the outline change and the scan, and the lesson text should not ask the student to "watch it stop" (for `lesson-designer`) | F-101, F-102, F-154 |
| ACTIVATE | S3-03 | 0 to 1 min | Clock 2 starts (the label changes BEFORE the shape does). The tethered platelets become spiky balls over about 1 s shown ("within seconds", first spikes about 10 s after contact, F-018; a ball of the same volume is about 2.4 um, 4.7-5 cm of scene: review W-12, a model value). Two states are required: smooth lens and spiky ball. The flat stage of F-018 is dish data without flow: it is left out, or shown only as a slight settling of the balls into the mound, and is never a scan target in the first build (review SH-03). The scan target `Cell_Platelet_Active` exists from here | F-018 |
| PLUG | S3-03 (after the scan), S3-04 | 1 to 7.6 min | No build-up before minute 1 (F-103). Then a pale grey-white mass of platelets grows on the patch (F-107): the open diameter of the channel shrinks at a constant rate from 1 to 0.837, so that the mass closes 30% of the channel area at 7.6 min ("sizeable clot", F-103; the 30% is authored, part J M-09; no number on screen) | F-103, F-107 |
| FIBRIN | S3-04 | from 3 min (authored; the time of first fibrin is Unverifiable, F-105) | Threads grow first where the clot meets the wall, then through and round the mass (F-106); three-way junctions; drawn thicker than the true 2-4 mm with the label of F-109 | F-106, F-109 |
| RED | S3-05 | 7.6 to 17 min | The open diameter shrinks at a constant rate from 0.837 to 0: d = 0.837 x ( 1 - x ), x = ( T - 7.6 ) / 9.4, closed share o = 1 - d^2 (authored). The rate is 0.837 / 9.4 = 0.089 per minute against ( 1 - 0.837 ) / 6.6 = 0.025 per minute in the pale stage: 3.6 times faster. This is of the order of the "2-4 times faster" of F-102, but the comparison is loose (F-102 compares about 6,000 per second with below 400 per second in a laboratory narrowing; the pale stage of this model already runs at 1,050-1,800 per second), so it is a justification for the reviewer, not a sentence for any student or teacher text. Red cells are caught in the threads where the blood has slowed: a few in the sheltered pocket behind the mass from 12 min, the bulk when the flow collapses; the clot turns dark red | F-102, F-107, F-108 |
| OCCLUDED | S3-05 | 17 min | o = 1, q = 0: gauge at zero, flow sound off, all free cells stopped (C.7) | F-103 |
| TIGHTENED (EXTRA, off) | S3-08 | "later (time not known)" | Still object on the scan plate: red cells pressed into many-sided blocks | F-111; FACTS ruling 4 |

Flow during the replay. The channel left open is 0.5 x ( 1 - o ) of the healthy area (0.5 from the plaque), a diameter
narrowing of 1 - 0.707 x d: 41% at 7.6 min (o = 0.30), 68% at 12 min (o = 0.80), 80% when d = 0.283 (o = 0.92), which
is x = 1 - 0.283 / 0.837 = 0.662, clot time 13.8 min. By C.7 the flow q stays at 1 until then and falls to 0 between
13.8 and 17 min: 3.2 min of the laboratory model, 191 s / 47 = 4.1 s shown. The flow bar of the monitor therefore
stands still for 8 s and falls during the last 4 s of the stage; the flow sound thins with it (SCENES S3-05). In the
remaining channel the wall shear rate has by 12 min passed 370 x ( 1 / 0.32 )^3 = 11,700 per second, far above the
600-900 per second up to which platelets can attach directly (F-102). The first draft used o = 0.30 + 0.70 x^1.5, with
which the flow fell only in the last 8% of the stage (under 1 s); both curves are authored between the same two anchors.

Points where the steps of SCENES and the rows do not fit, and what the model does (part J, C-09, I-03, I-04):
- Arrivals. At TRUE density one platelet passes within one platelet width (0.072 m) of a tear 1 m wide about every two
  minutes of shown time at K = 5,000: 31.25 x 1.35 = 42.2 platelets per m^3 (F-014, F-056) x mean speed in that layer
  370 x 0.036 / 5,000 = 0.00266 m/s x cross-section 0.072 m^2 = 0.0081 per second. Six captures in a few seconds are
  therefore scheduled, and the waiting between them is cut out; the clock label says so (approved, ruling C-09).
- Shape change. Capture takes thousandths of a second (F-101) and the shape change takes seconds (F-018): 5,000 times
  apart. S3-03 shows both in one step. The model switches the label to the replay clock before the shape changes
  (approved: capture under the slow-motion clock, shape change under the replay clock).
- Replay factor. Computed from the authored lengths, never typed into a string: 47 with the lengths above. F-154's "17"
  holds for 17 min shown in 60 s; the review's "about 35x" held for the step lengths of the first draft.
- Step length of S3-05: DECIDED (default of the main session, T-004 step 10; this note owns the replay factor and the
  stage). The red stage plays for 12.0 s; inside it the flow bar stands still for 7.9 s and falls during the last
  4.1 s, with the flow sound; then 4 s of quiet. "Next" becomes live 18 s after the press: 2 s (press and cue) + 12.0 s
  (stage) + 4 s (quiet). The first caption ("Red cells are caught in the net. The channel is blocked.") is read while
  the stage plays. The step stays inside its 30 s; SCENES S3-05 ("2 s press, 8 s fall and quiet") is to be brought to
  these figures (ask in J.6). The rejected alternative: a 4 s stage gives the factor 141 and a flow fall of 1.4 s,
  and breaks the one factor with the pale stage.
- Replay label: it reads the computed factor, A = 564 s / 12.0 s = 47 (the pale stage 396 s / 8.4 s = 47; the four
  stretches 46-47, all within 2%); text "Replay, about 47x FASTER: about a quarter of an hour in a laboratory model;
  hours to days in a patient" (F-103, F-104, F-154). The number is never typed; if a stage length changes, the label
  follows, and audit A-11 / A-14 fail if two stretches differ by more than 10%.
- Not allowed in any label or caption: "60 seconds" as a real span (F-112).

For the science reviewer (`biomedical-content-expert`): what must still be signed in Scene 3, in one place.
1. The replay factor 47 and the stretch lengths 1.3 / 2.6 / 5.9 / 12.0 s, which replace the "about 35x" of review
   amendment 3 (F-154 already names 47 as this note's value).
2. The authored clot curve between the anchors of F-103 (no build-up before 1 min; "sizeable" at 7.6 min; closed at
   17 min), stated as one rule: the diameter d of the channel that the plaque left open shrinks at a CONSTANT rate in
   each stage - from 1 to 0.837 between 1 and 7.6 min (pale stage), from 0.837 to 0 between 7.6 and 17 min (red stage);
   the closed share of that channel is o = 1 - d^2: 0 at 1 min, 0.30 at 7.6 min, 0.80 at 12 min, 0.92 at 13.8 min,
   1 at 17 min. "Sizeable" = 30% of the channel is this note's choice (M-09). The red stage closes the diameter 3.6
   times faster than the pale stage (see the RED row for why this is not a quotable fact).
3. The flow during the replay: q = 1 until the diameter of the whole lumen is down by 80% (13.8 min; the plateau of
   F-065), then a smooth fall to 0 at 17 min (the shape of the fall is authored, M-08); 4.1 s on screen.
4. Red cells caught first in the sheltered pocket behind the mass (from 12 min), the bulk when the flow collapses
   (F-107: red thrombus where the blood has slowed).
5. The worked-wall geometry of F.2a form (c): the core and its cap extended along the vessel to the station (b <= 0.51)
   so that the tear sits on the cap's lateral shoulder 4.2-6.1 m ahead; and that a capture there is read from the
   tether, not from a visible stop (CAPTURE row).
6. The card line that covers 1-4 (review M-09): "between the measured points the growth is drawn by us". No number of
   1-4 is shown to the student.

Muscle loss on the cockpit screen (S3-06): L( t ) = 0 for t <= 20 min (F-114); then through 0.38 at 40 min, 0.57 at 3 h,
0.71 at 6 h and 0.85 at 24 h (F-115), joined by straight lines in the logarithm of t (authored interpolation), spreading
from the inside of the wall outward. Sim only: the screen shows a bar without numbers (F-115) under the label "Times
measured in animal experiments; in people they vary"; no sentence may sound like "20 safe minutes" (F-114). The bar
belongs to the OUTLINED region of the heart wall that this artery feeds, never to the whole heart: a bar at 0.85 must
not be read as "85% of his heart" (review FM-14, AB-18). No counter runs by itself.

Erosion (F-098). The exposed surface is a mask on the wall. A tear and a patch of missing lining cells differ only in that
mask and in the absence of a flap, so an erosion variant is a change of data. The lesson shows the tear and states the
erosion in one line (F-098); the variant is not built in the first version.

### F.4 Scene 4 - tube, balloon, mesh tube

The view is the 100x model and the life-size X-ray screen (B.1). Scene 4 is never labelled "real time" (review FM-03):
the wire travels from wrist to heart in seconds, the balloon is held 3 s against a real 15-30 s (F-123), and only the
contrast run is at real speed. Strip: "Magnification 100x - 1 m here = 1 cm - steps shortened". No blood moves in the
model, and the reason is arithmetic, not a shortcut: at 100x in real time the blood crosses the 1.8 m model of the stented piece in 18 mm / 139 mm/s = 0.13 s
(F-042, F-123), and a red cell is 0.78 mm across (F-155).

    BLOCKED -> WIRE_ADVANCING -> WIRE_ACROSS -> BALLOON_UP -> BALLOON_DOWN -> STENT_UP -> STENT_IN -> CONTRAST -> DONE

| State | Step | What the simulation holds | Rows |
|---|---|---|---|
| BLOCKED | S4-01 | The state at the end of Scene 3: o = 1, q = 0; on the X-ray screen the artery stops at the block | F-127 (grade 0) |
| WIRE_ADVANCING, WIRE_ACROSS | S4-03 | Position of the wire tip along the route, at one fixed speed while the trigger is held (lesson logic owns the forks). Wire 0.36 mm = 3.6 cm in the model, 12% of the lumen | F-125, F-160 |
| BALLOON_UP | S4-04 | Balloon radius follows the gauge; while it is up the lumen is closed: q = 0 ("for these seconds the artery is completely closed"). Plaque and clot are pressed outward. Label on this step: "A real balloon stays pumped up for 15-30 seconds." (the hold is 3 s in the band, SCENES S4-04) | F-123, F-161 |
| BALLOON_DOWN | S4-04 | A channel is open. The flow through it is not computed and not claimed (no row, M-18). From here until the contrast run the flow indicator shows "not measured yet", NOT zero: a gauge at 0 over an open channel would be a claim, and in practice flow is judged on the contrast picture (review FM-07; F-127). The simulation holds a third value for q, "unknown", besides the numbers | F-127, F-161 |
| STENT_UP, STENT_IN | S4-05 | The stent (3.0 x 18 mm = 30 cm x 1.8 m in the model; struts 60-81 um) opens to the full lumen. The plaque is not removed: its area is kept and the wall moves outward. With the plaque area of age 52 ( 0.7 / 0.6 = 1.17 A_0 ) and a lumen of A_0, the area inside the inner elastic sheet becomes 2.17 A_0, radius 1.5 x sqrt( 2.17 ) = 2.21 mm instead of 1.94 mm (+ 14%). This is what the cut of S4-07 shows ("pressed flat behind the mesh, still there"). What becomes of the clot under the balloon has no row (part J, M-16) | F-123, F-124 |
| CONTRAST | S4-06 | q rises from 0 to 1 over 3 s (authored; the length SCENES S4-06 gives the flow bar and the flow sound); the flow indicator leaves "not measured yet" and steps through the grades of F-127 to "as prompt as normal"; the contrast front runs down the artery at the mean velocity, 13.9 cm/s: the 80 mm beyond the block fill in about 0.6 s at life size and real speed | F-042, F-068, F-127 |
| DONE | S4-06, S4-07 | Saved against scarred muscle from the muscle-loss function at the authored time of reopening (two authored values, following the call-or-wait choice; FACTS ruling 3), shown in the outlined region only (FM-14); the scar picture carries "Later" (review AB-18) | F-114, F-115, F-116, F-128 |

- The hold of S4-04 (3 s) is shorter than a real inflation (15-30 s, F-123); the strip says "steps shortened" and the
  step names the real 15-30 s (above). A real hold of 20 s would also be acceptable to the review; SCENES keeps 3 s.
- No-reflow and every other complication are not simulated: for the invented patient the artery always reaches the
  best grade. This is acceptable only with one line on the card of S5-04 (ruling C-10): "In this story the treatment
  works completely. In real life it does not always." (F-127: the best grade in 86% of one series.) No general sentence
  may say that a stent always restores flow; nothing is said about the small vessels, because F-129 is Unverifiable.
- Deterministic: every shape as a function of the state and of the gauge value. Interactive: how long the student holds,
  and the branch choices.

### F.5 Deterministic against interactive, in one table

| Deterministic (function of seed and clock values only) | Interactive (the student decides; logged by the lesson) |
|---|---|
| Where every free cell is and how it is turned; which cell is on which lane; sizes; the near-wall densities; the lane of the assisted white cell | The time-dial stop; when the density lever is held; which cell is scanned; when the tracer is released |
| The plaque at every age and on both life paths; LDL entry ages; the monocyte's path; all durations of the white-cell task | The age-dial steps; the presses of the white-cell task; which cards are switched |
| The tear, the six captures, the clot at every clot time T, the flow q, the muscle-loss curve | When each stage starts; what is scanned; where the muscle clock is turned to; call or wait |
| Balloon and stent shapes as functions of the gauge; the reopened flow | Wire advance and forks; how long the gauge is held |

## G. Implementation plan (design only; nothing is built before GATE 1)

### G.1 Modules and who owns what

All simulation state lives in `src/sim/` (owner: this agent). Planned modules, each a factory with module-level state
(AGENTS.md conventions); none allocates after the scene is built.

| Module (planned) | Holds | Reads | Writes |
|---|---|---|---|
| `params.js` | every constant of this note with its FACTS row or its mark ("design choice", "hypothesis") | - | - |
| `clocks.js` | the clocks of B.4 (flow K, age, clot time, muscle, treatment gauge), the travel variable G | frame time | uniforms `uG`, `uQ`; `labels` |
| `lanes.js` | the lane table (typed arrays: y0, a0, phase, class, slot length), the identity hash, `cellAt( lane, index, G )` on the CPU | seed, tier | instance attribute buffers, once per scene |
| `flow.js` | profile, narrowing table of C.7 (64 entries), hull height H of E.7, the branch field of C.6 | plaque state, clot state | uniform array `uPhInv[ 64 ]`, lumen parameters |
| `heroes.js` | the few CPU-moved cells (white cells, scan copies, monocyte, macrophages, captured platelets, tracer) | clocks, events | their instance matrices |
| `plaque.js`, `clot.js`, `treatment.js` | the state machines of F.2, F.3, F.4 as functions of the clocks | clocks, events | uniforms (burden, cap, clot time, closed share o, stent radius), `count` of the born instances |
| `index.js` | `createSim`, `updateSim( dt )`, `setClocks`, `labels`, events | - | - |

Boundaries with the other owners (requests, not decisions of this note):
- Shapes, materials and fragment shaders are `src/bio/*` (`cell-lookdev-artist`). The simulation supplies ONE vertex
  shader chunk (the lane function: G.3) that the cell materials include, and the instance attribute buffers. The chunk
  must be the same text in every detail level (G.2). Where that chunk lives is to be agreed (part J, O-03).
- The renderer, the population tier and the governor are `src/render/*` (`quest-render-engineer`). The simulation builds
  its buffers for the tier it is told and reports the counts back for the label.
- The lesson step machine (`src/lesson/*`) sends and receives the events of G.6; the simulation never advances a step.
- Counters and audits are `src/dev/*` (`qa-verifier`); the simulation exposes the read-only hooks of G.7.

### G.2 Lanes, slots, and the exact hand-over between detail levels

`docs/agent/PERF_BUDGET.md` D.3 sets a condition: a detail level may not hold instances that the shader hides, because
a hidden instance costs its full vertex work. The layout below meets it: every submitted instance draws exactly one
cell at all times.

- A lane carries cells in slots of equal length L. Slot i of a lane starts at x_i = ph + U x G + i x L, with ph the
  lane's own phase and U = y0 ( 1 - y0 / D ) (C.2). The cell of slot i sits at x_i + o, where the fixed offset o comes
  from the hash of (lane, i).
- Each detail level owns a WINDOW of slot starts whose length is a whole number of slots. At any moment exactly
  (window length / L) slot starts lie inside it. An instance is the pair (lane, rank r): it draws the slot whose start
  is x_0 + r x L, where x_0 = L x fract( ( ph + U x G - e ) / L ) + e lies in [ e, e + L ) and e is the grid offset of
  the lane class. The running index of that slot is i = r - floor( ( ph + U x G - e ) / L ); it selects the identity
  (size, tumbling axis, phase, bend weight, offset o) through the hash.
- When a slot start crosses a window edge, the instance of one level lets the cell go and an instance of the next level
  takes it in the same frame. Both evaluate the same expression of (lane, i, G), so position and pose are identical:
  a change of mesh, never a jump, a fade or a doubled cell. The same holds when floor(...) steps: all ranks of a lane
  move on by one slot at once.
- A cell that leaves the last window is not moved anywhere. The rank that drew it now draws the slot entering at the
  upstream end, with the next running index and therefore a new identity (B.3).

| Lane class | L | Offset o | Windows of slot starts (m) | Instances per lane: full / medium / low | Born and removed at |
|---|---|---|---|---|---|
| A (p <= 3 m) | 2 m | -0.5 to +0.5 m | low [ -21, -9 ), medium [ -9, -3 ), full [ -3, 3 ), medium [ 3, 7 ), low [ 7, 21 ); e = 1 | 3 / 5 / 13 | 21 +/- 0.5 m: beyond the fog for any head position within 0.5 m of the seat |
| B (3 < p <= 8 m) | 4 m | -0.2 to +0.2 m | low [ -20, -8 ), medium [ -8, 8 ), low [ 8, 20 ); e = 0 | 0 / 4 / 6 | 20 +/- 0.2 m; a class-B cell is in complete fog from 19.8 m on ( sqrt( 400 - 9 ) = 19.77 ) |
| C (8 < p <= 20 m) | 40 m (one cell per lane) | none; random phase | low [ -20, 20 ) | 0 / 0 / 1 | 20 m |

- Why 2 m and 4 m: L has to divide every window of its class. With L = 4 m a class-A lane would need a full-detail
  window of 4 m or 8 m instead of 6 m. Class A therefore uses 2 m: three cells of a lane are in the scan window at a
  time, 2 m apart (+/- 0.5 m), one behind the other. Whether such "trains" are noticed is a screenshot and headset check
  (part I). Alternative kept ready: L = 4 m with a full-detail window of 8 m, which costs a third more full-detail
  instances for the same density (N = 383 instead of 287 for 250 instances).
- The medium window of class A is 6 m upstream and 4 m downstream (10 m, as D.2 assumes): an approaching cell gets the
  better mesh earlier than a leaving cell loses it.
- One slot per class-A lane (21 instead of 20) is the fog margin. Those instances are in complete fog.

Realised counts at the hypothesis population (the ceilings 250 / 1,200 / 4,000 of the budget's tier P100):

    class A: 250 / 3 = 83 lanes   -> full 249, medium 415, low 1,079
    class B: ( 1,200 - 415 ) / 4 = 196 lanes -> medium 784, low 1,176
    class C: 4,000 - 1,079 - 1,176 = 1,745 lanes -> low 1,745
    submitted: 249 / 1,199 / 4,000 = 5,448 instances; red cells inside the slab: 83 x 20 + 196 x 10 + 1,745 = 5,365

Against D.2 (which used continuous windows): n_A = 83 / ( 20.90 x 2 ) = 1.99 per m^3 (N = 315), n_B = 196 /
( 93.08 x 4 ) = 0.526, n_C = 1,745 / ( 470.06 x 40 ) = 0.093 (D.2: 0.097; the fog margin of class A took 83 instances).
Platelets 5,365 / 20 = 268 and white cells 5,365 / 714 = 7.5, so 8: 1 per 671 (F-015). The numbers of D.3 change by
under 2%.

- Platelets and white cells are few, so each has its own lane (one cell per lane, like class C) and no windows: one
  detailed platelet mesh for the class-A lanes and one simple mesh for the others. This keeps the near-wall sampling
  of D.4 exact to one cell.
- Order inside each buffer: by increasing distance p of the lane from the eye line. When the governor of the budget
  (B.4 there) lowers `count` of the low mesh, it removes the outermost class-C lanes, which are the most hazed, and
  removes whole lanes, so no remaining cell changes.
- With a narrowing (C.7) the slots are laid out in the volume coordinate Ph instead of s; cells then close up or spread
  along the lane exactly as the flow does, and the windows are windows in Ph.
- Cross-section placement: blue-noise points with the minimum distance of E.6, drawn through the inverse of the
  cumulative densities of D.4 by a low-discrepancy sequence, from the seed, once per scene and tier.

### G.3 What runs where

| Runs on the GPU, in the vertex shader, from attributes fixed at build time and a few uniforms | Runs on the CPU every frame |
|---|---|
| Every free red cell and platelet (position along the lane, hand-over, identity hash, rotation with half the shear rate, bend, hull lift, narrowing mapping) | Clocks; G and q (a few additions); uniforms |
| LDL particles: in the blood on lanes; in the wall by comparing each particle's entry age with the age clock | White cells in the stream: 8 at most (search assist, arrow) |
| Wall deformation of the plaque from the burden parameters (shader of `src/bio`; the simulation supplies the parameters) | Scan-plate copies: 1 to 3, still |
| Clot: stuck platelets, fibrin segments and trapped red cells are built once with a BIRTH TIME each, sorted by it; the mesh `count` is the number born at the clot time T, so nothing hidden is submitted | Scene 2: the monocyte, its followers, macrophages and foam cells that move (at most 30), 12 droplets |
| Tracer ribbon of S1-08 (64 segments from one formula) | Scene 3: the six captured platelets while they stop |
| True-density shell of S1-07 (shell forms): two static instanced meshes filled at boot from the shipped placement table, ordered near to far; no per-frame input at all | - |
| Outline of the aimed cell and the "show platelets" marks (uniforms) | Tracer dots at the branch (S2-09, EXTRA): 300, one third of them updated per frame |
| | Picking, 30 times per second (F.1); counters in dev mode only |

Per-frame inputs of the population shaders: `uG` (float), `uQ` and the lumen parameters (changed only when the plaque
or the clot changes), `uPhInv[ 64 ]` (a uniform array, not a texture: the budget's condition 1), the aimed cell
(two integers), flags. No texture is read in a vertex shader. No instance buffer of a GPU population is written after
the scene is built; the search assist of D.5 moves ONE white cell along its own lane through one uniform of the
white-cell materials (`flowAssist`), which `cellAt` mirrors.

Per-instance data of a GPU cell: two 4-component attributes (y0, a0, phase, lane number; rank, slot length, offset
span, class) = 32 bytes, against 64 bytes for an instance matrix. The matrix is composed in the shader.

### G.4 Time stepping

- `updateSim( dt )` takes the measured frame time, in seconds. dt is clamped to 0.1 s: after a hitch the world lags
  instead of jumping (at 8 m and K = 5,000 a cell moves at most 0.1 x 0.51 = 5 cm in that frame).
- Everything a student sees move in the stream is a closed formula of clock values (G, age, clot time), so the motion
  does not depend on the frame rate and needs no sub-steps: 72 Hz and 90 Hz show the same positions at the same shown
  time (the budget's rule B.3, line 7). The state machines of part F advance in fixed steps of 1 / 90 s taken from an
  accumulator (at most 9 steps in one frame after the clamp), so the order of events never depends on the frame rate.
- Changes of K (the time dial, S1-01) are ramped over 1 s; G itself never jumps while cells are visible.
- G is kept in double precision on the CPU and sent as a 32-bit float (C.2). It is set to 0 only while nothing is
  drawn: at a scene fade and in the calm view.
- Calm view (RC-12): on the press, the counts of all moving populations go to 0 and dG = 0 within one frame; the clocks
  of the lesson (age, clot time, treatment) keep their values. On return the populations come back under the short fade
  that the calm view already has. A running stage is frozen with its clock, not skipped: a calm view during the red
  stage of S3-05 resumes the stage where it stopped, and a calm view during the 4 s quiet that follows it re-holds the
  FULL quiet afterwards (SCENES I.8 C.6, from SOUND_LIST): the quiet timer restarts at 4 s on return, so "next" is live
  4 s after the calm view is left, never earlier.
- `setClocks( { G, age, clotTime, muscle, gauge } )` sets any clock directly: used by audits, screenshots, "Skip step"
  and the scripted playthrough.

### G.5 Determinism and seeding

- One seed per scene, a constant in `params.js`; in dev mode `?seed=` overrides it (read in `src/dev/`, inert otherwise).
- Build time: a small seeded generator (32-bit state) produces the lane tables, phases and the authored scatter of
  F.2 and F.3 (which platelet is caught, where threads start).
- Run time: no random numbers. A cell's identity is a 32-bit integer mix of (lane number, running index, seed), written
  with integer operations that give the same bits in GLSL (unsigned integers) and in JavaScript (`Math.imul`, `>>> 0`).
- Result: the frame is a function of (seed, tier, clock values, the student's inputs with their times). The scripted
  playthrough supplies the inputs; two runs give the same counts and, on the CPU, the same positions. Positions computed
  on the GPU can differ between devices in the last bits of a 32-bit float (about 6 x 10^-5 m, C.2); a cell's identity
  cannot, because it is integer arithmetic.

### G.6 Labels and events

`labels` is a read-only object of NUMBERS that the label strip formats; no number of this kind is ever typed into a
string (A.3):

| Label value | Formula | Row |
|---|---|---|
| Magnification | 20,000 (100 in Scene 4) | F-143, F-155 |
| Slow-motion factor | K, shown as "Time about K x slower" (ruling C-22) | F-151 |
| Length of one heartbeat at this factor | 0.857 x K seconds | F-040, F-152 |
| Thinning N | 625 x (area of lane class A for the y_eye in force: 20.90 m^2 at 1.20 m, no keep-out hole: B.3) x 6 / (full-detail red instances submitted) = 78,375 / that count, rounded to two figures: about 310 in Scene 1 and about 520 in Scenes 2-3 at the default tier P100; about 640 and 1,000 at the fallback P50; about 1,200 and 2,200 at P25 | F-148 (its arithmetic still quotes 19.13 m^2 and 71,750: ask in J.6) |
| Picture of S1-07 | magnification = drawn size over real size at the picture centre = 20,000 x ( 40 / 140 ) x d_page / d_ref, about 8,800x (page 1.20 m) to 9,200x (1.25 m) with d_ref 0.78 m; scale bar 10 um at d_ref (D.7, guarantee 5; UI-31 as ruled in UI_RULES J.9) | F-143, F-011 |
| Age-clock rate | years covered x 31,557,600 / seconds of the run, one value for the four dial runs (5.26 x 10^7; "1 second = 20 months"); none for the redraw of S2-07 | F-153 |
| Replay factor | laboratory minutes covered x 60 / seconds of animation, one value for the whole replay (47); none for the hand-turned muscle clock | F-154 |
| Clock label of the running state | a key, not a number: which of the fixed label texts applies now (slow motion with waits cut; model animation of the tear; replay; close-up at real speed; shortened; steps shortened; flow "not measured yet") | F-153, F-154, F-155, F-127 |
| True-density form | full shell or picture (never "none") | F-011 |
| Draw factors of LDL and fibrin | constants of `src/bio`, passed through | F-071, F-109 |

Strip extremes (added 2026-12-03 at the request of UI_RULES J.9). The label strip formats the numbers above; the
build-time audit `audit:strip-fit` must test the strip at its WIDEST values, which therefore are named constants of
`src/sim/params.js`, exported read-only beside `labels` (the audit reads them; the strip never prints them unless the
simulation is in that state). Each is the largest value the model can put on the strip, with its derivation:

| Constant (planned name) | Value | Two-figure label form | Where it comes from |
|---|---|---|---|
| `STRIP_K_MAX_PLAIN` | 10,000 | "10,000" | the slowest candidate of DC-R4-01 (B.4) |
| `STRIP_K_MAX_STATION` | 28,300 | "28,000" | a station inside the 29% narrowing raises K by 2.83 (UI-16): 14,150 on the planning factor 5,000; 28,300 if DC-R4-01 settles on 10,000 |
| `STRIP_K_MIN` | 1 | "real speed" (key, not a number) | the real-speed glimpse of S1-01 and the rolling close-up of S2-04 |
| `STRIP_AGE_FACTOR_MAX` | 5.26 x 10^7 ("1 second = 20 months") | "50 million"; "20 months" | the four dial runs of Scene 2 (B.4); the fallback lengthening of A-13 only lowers it (3.7 x 10^7, "14 months") |
| `STRIP_REPLAY_FACTOR_MAX` | 141 | "140" | Scene 3 replay: 47 as built (F.3); 141 is the rejected 4 s stage and the largest value this note has recorded; F-154 bounds the range at about 11 to 140 |
| `STRIP_N_MAX` | 2,240 | "2,200" | Scenes 2-3 at P25 with the eye at the upper tolerance of UI-15: 625 x 21.46 x 6 / 36 = 2,235 (2,177 at 1.20 m); no ladder step makes it larger (H.4: fog trim and the 2 m full-detail radius leave N unchanged) |
| `STRIP_N_MIN` | 310 | "310" | Scene 1 at P100 (H.3), the fewest characters |
| `STRIP_MAG_VALUES` | 20,000; 100; picture of S1-07 up to 9,500 ("about 9,500x"; 8,800-9,200 as specified) | as written | F-143, F-155, UI-31 (drawn size over real size, D.7) |

Events in (from the lesson or the cockpit controls): time-dial stop, density lever held or released, aim ray and
trigger, tracer release, "show platelets", age-dial step, card switched, monocyte-task presses, start of tear, next clot
stage, muscle-clock value, wire advance, gauge value, stent released, contrast injected, calm view on or off, scene fade.
Events out: candidate under the aim (type), cell scanned (type and identity), white cell in the window, plaque stage
reached, captures complete, clot stage, occluded, flow grade, flow restored.

### G.7 Hooks for the dev counters and the audit

Read-only, computed on the CPU from the lane table and `cellAt`, only when `src/dev` asks: instances per class and
detail level; red : platelet : white ratio in the slab; density by distance from the wall (bins of 0.2 m), from the lane
table and from the positions at the current G; the speed of any cell and its angular speed seen from the eye; median
and maximum angular speed inside the central 30 degrees; number of cells inside the keep-out sphere; smallest distance
between two cell centres in the scan window; cells handed over or recycled in the last second and the largest position
step among them; CPU-moved instance count; bytes written to buffers; milliseconds inside `updateSim` (p50, p95).

## H. Cost estimate

Nothing here is measured. Every figure is arithmetic on counts, or a hypothesis taken from R3 or from
`docs/agent/PERF_BUDGET.md` (itself a hypothesis until the device sweep, E-R3-02). The budget lines for the simulation
are: CPU p95 at 90 Hz 0.5 ms (Scene 1), 0.7 ms (Scene 2), 1.0 ms (Scene 3), 0.3 ms (Scene 4), inside a share of 1.0 ms;
CPU-moved instances 50 / 100 / 300 / 0; no texture upload; no heap growth.

### H.1 CPU

Unit cost (hypothesis): R3 predicts under 0.5 ms for 300 cells moved on the CPU (E-R3-03), that is under 1.7
microseconds per cell including its matrix. A point-to-ray test is taken as 0.2 microseconds (hypothesis, no source).

| State | Work per frame | Estimate | Budget line |
|---|---|---|---|
| Scene 1 working view | clocks and uniforms (taken as 0.01 ms); 8 white cells x 1.7 us = 0.014 ms | 0.03 ms | 0.5 ms |
| Scene 1, frames with a pick (every third frame) | 332 tests x 0.2 us = 0.07 ms; 64 evaluations x 1.7 us = 0.11 ms. The budget counts picking under "input" (0.5 ms), not under simulation | + 0.18 ms | (0.5 ms, input) |
| Scene 2, flow shown, white-cell task | 45 CPU-moved instances x 1.7 us = 0.08 ms; clocks 0.01 ms | 0.09 ms | 0.7 ms |
| Scene 2, branch tracer (S2-09, EXTRA) | 100 of the 300 dots per frame x 1.7 us = 0.17 ms. Updating all 300 on every third frame would put 0.51 ms on those frames, and they would decide the p95 | + 0.17 ms | 0.7 ms |
| Scene 2, age dial running | plaque curves; the 64-entry table rebuilt (64 square roots and sums); the flow is hidden | 0.02 ms | 0.7 ms |
| Scene 3 | 6 captured platelets and 3 copies x 1.7 us = 0.015 ms; clot curves; `count` look-ups | 0.03 ms | 1.0 ms |
| Scene 4 | uniforms only | 0.01 ms | 0.3 ms |

Cost hypothesis for the simulation on the CPU: under 0.1 ms in ordinary frames and under 0.3 ms in the worst state
(Scene 2 with the tracer), against a share of 1.0 ms. CPU-moved instances: about 11 / 45 (plus 300 tracer dots) / 9 / 0
against 50 / 100 / 300 / 0 allowed. The 300 that the budget allows in Scene 3 are not needed, because the passing
platelets ride lanes on the GPU and only the six that are caught are moved by the CPU.

### H.2 GPU: the cost is vertex work

Submitted per eye in the Scene 1 working view at the hypothesis population (G.2):

    red cells: 249 x 288 + 1,199 x 80 + 4,000 x 12 = 71,712 + 95,920 + 48,000 = 215,632 triangles
    vertices (closed meshes, V = T / 2 + 2: 146 / 42 / 8; hypothesis, the meshes belong to src/bio):
               249 x 146 + 1,199 x 42 + 4,000 x 8 = 36,354 + 50,358 + 32,000 = 118,712
    vertex-shader runs per frame = 118,712 x 2 eyes x 2 (binning pass and render pass, R3) = about 475,000

What the lane chunk adds to each of those runs, on top of the usual instanced transform: one fract and one floor; a
32-bit integer mix of three rounds; two sine-cosine pairs (tumbling angle and axis); a rotation applied to position and
normal; the bend; the hull height (one cosine and one smoothstep: the ridge of E.7; in Scene 3 one more look-up for the
deposit relief); in Scenes 2 and 3 two reads of the uniform array with an interpolation
and one square root. Roughly a hundred scalar operations (hypothesis; counted from the list, not compiled). The identity
is recomputed for every vertex of a cell, because a vertex shader has no per-instance stage; moving it to a texture is
ruled out by the budget's condition 1.

- This cannot be turned into milliseconds without the headset. Request to `quest-render-engineer`: the stand-in shader
  of the sweep (E-R3-02) should carry this load (two sine-cosine pairs, a three-round integer mix, a 64-entry uniform
  array look-up per vertex), otherwise the sweep measures a cheaper scene than the one that will be built.
- Fill: at 11% coverage across the stream (D.2) the cells add little overdraw; the budget's figure is 1.5 opaque layers
  per pixel. Cells are opaque and fogged; the simulation needs no transparency.
- Platelets: the budget now allows 272 in Scene 1 and 168 in Scenes 2-3 at P100, the default tier (136 and 84 at the fallback P50), one
  per 20 red cells (corrected after the review, AB-01). The lane layout realises 268 and 165 at the default P100 (134 and 82 at P50):
  83 x 48 + 185 x 8 = 5,464 triangles per eye at P100 against a ceiling of 8,600.
- The sweep's `vs=full` shader carries this load plus one cosine for the hull height (budget G.2), so the sweep
  measures the scene that will be built.
- Memory: 5,448 x 32 bytes = 174 kB of instance attributes; lane table 2,024 lanes x 16 bytes = 32 kB; uploaded once.
  Steady uploads per frame: the instance matrices of the CPU-moved cells only (Scene 1: 8 x 64 = 512 bytes against
  3.2 kB allowed; Scene 2: 45 x 64 = 2.9 kB against 6.4 kB, plus 100 tracer dots x 16 bytes; Scene 3: 9 x 64 = 576 bytes
  against 19.2 kB).
- Draw calls of the blood in Scene 1: red cells 3, platelets 2, white cells 2 (two types), scan copies up to 3,
  tracer 1: inside the 16 the budget lists for that scene.

### H.3 Population tiers of the budget and what they do to the label

The budget (D.1, after the valid headset re-run DC-020 of 2026-12-03, G.0b) makes the full hypothesis population (P100)
the DEFAULT tier at 90 Hz (D.5 `default_tier p100`), keeps half of it (P50) as the first fallback (ladder step 4 and
the governor; the lowest tier until L-2), and requires the build to stay correct at a quarter (P25). Every buffer is
built for P100; a fallback only lowers `count`. N recomputed with the class-A area 20.90 m^2 (B.3); the first
draft's values (19.13 m^2) are in brackets:

| Scene, tier | Ceilings full / medium / low | Lanes A / B / C | Submitted | Red cells in the slab | N (label) | Platelets / white cells | Coverage across the stream |
|---|---|---|---|---|---|---|---|
| 1, P50 (first fallback) | 125 / 600 / 2,000 | 41 / 98 / 879 | 123 / 597 / 2,000 | 2,679 | 637, "about 640" (583) | 134 / 4 | 5.4% |
| 2 and 3, P50 (first fallback) | 75 / 350 / 1,250 | 25 / 56 / 589 | 75 / 349 / 1,250 | 1,649 | 1,045, "about 1,000" (957) | 82 / 2 | 3.3% |
| 1, P100 (DEFAULT) | 250 / 1,200 / 4,000 | 83 / 196 / 1,745 | 249 / 1,199 / 4,000 | 5,365 | 315, "about 310" (288) | 268 / 8 | 10.5% |
| 2 and 3, P100 (DEFAULT) | 150 / 700 / 2,500 | 50 / 112 / 1,178 | 150 / 698 / 2,500 | 3,298 | 523, "about 520" (478) | 165 / 5 | 6.5% |
| 1, P25 (floor) | 63 / 300 / 1,000 | 21 / 48 / 439 | 63 / 297 / 1,000 | 1,339 | 1,244, "about 1,200" (1,139) | 67 / 2 | 2.7% |
| 2 and 3, P25 (floor) | 38 / 175 / 625 | 12 / 28 / 301 | 36 / 172 / 625 | 821 | 2,177, "about 2,200" (1,993) | 41 / 1 | 1.6% |

Arithmetic for one row (Scene 1, P50): lanes A = 125 / 3 = 41; medium from A = 205, so lanes B = ( 600 - 205 ) / 4 =
98; low from A and B = 533 + 588 = 1,121, so lanes C = 879; N = 78,375 / 123 = 637; red cells in the slab = 41 x 20 +
98 x 10 + 879 = 2,679; platelets 2,679 / 20 = 134; white cells 2,679 / 714 = 3.8. Coverage: n_A = 41 / ( 20.90 x 2 ) =
0.981, n_B = 98 / ( 93.08 x 4 ) = 0.263, n_C = 879 / ( 470.06 x 40 ) = 0.0467; 1 - exp( - 0.0135 x ( 0.981 x 2.25 +
0.263 x 5 + 0.0467 x 12 ) ) = 5.4%.

Consequences the reviewers should see:
- At the default P100 the scan zone holds one red cell per 0.5 m^3 (mean spacing 0.80 m); in Scenes 2 and 3, one per
  0.84 m^3. At the fallback P50, one per cubic metre (1.01 m) and one per 1.7 m^3. The review's ruling (SH-01, FM-02): a label alone does not
  undo that picture, so the thinned view is approved only together with the fixed true-density step (D.7), and
  experiment L-2 must show that a reviewer who sees both describes blood as crowded. Where the floor lies is a teacher's
  judgement (review, section 8).
- Why N rose by 9% with no change of instances: the lane table now also fills the former keep-out disc (B.3), so the
  same drawn cells stand for a 9% larger volume. The picture near the seat is unchanged; only the label is truer.
- The eye is fixed at 1.20 m (UI-15). Inside its tolerance (1.30 m) N would be at most 3% higher (table B.2a).
- N differs between Scene 1 and Scenes 2-3, because the plaque takes triangles from the cells. The label reads the
  formula of G.6, so it changes with the scene and with the tier (the budget's ladder, step 4).
- At P25 two white cells remain in Scene 1 and one in Scenes 2-3: the ratio still holds (1 per 670 to 820), and the
  search assist (D.5) and the scanner arrow carry S1-04.
- The 1,745 class-C lanes of P100 are the first 879 of P50 plus more: tiers are built from the same sequence, so a
  tier change (under a fade) keeps the lanes that stay.

### H.4 What the simulation provides for each step of the budget's fallback ladder

The ladder itself is part F of `docs/agent/PERF_BUDGET.md`; this note adds no second ladder.

| Step of the budget | What the simulation does |
|---|---|
| 2 trim the far level inside the haze; haze end 20 m -> 16 m -> 12 m | Buffer order by p (G.2) makes the trim remove whole outer lanes. The fog limit F is one parameter of B.3: the slab, the windows and the lane classes are rebuilt for the new F under a fade. N is defined on the scan zone, so the label does not change |
| 3 full-detail radius 3 m -> 2 m | The full window of class A becomes [ -2, 2 ) = 2 slots: instances per lane 2 / 6 / 13. A covered moment only |
| 4 population tier | H.3; platelets, white cells and the clot scale with the same factor; `labels` gives the new N in the same frame; the true-density form stays the full shell from P100 to P50 and becomes the picture at P25 |
| 5 S1-07 in its picture form instead of a shell form (the step itself is never dropped); cut-away only while the flow is hidden | D.7: the form is reported in `labels`; for the cut-away, counts to 0 and dG = 0 as in the calm view |
| 6 72 Hz | Nothing: all motion is in seconds (G.4) |

Never done by the simulation to save time: changing a count ratio, the near-wall profiles, K, or any labelled factor
without the label changing in the same frame.

### H.5 Conditions of the budget (its D.3) and how this note meets them

1. "The table reaches the vertex shader as a uniform array, not as a texture": `uPhInv[ 64 ]` (G.3).
2. "No instance in a level's `count` that the shader collapses": whole-slot windows (G.2); the clot and the LDL
   particles are sorted by birth time and drawn with `count` = number born (G.3).
3. "Instances submitted per tier are the numbers of D.1": H.3, never above a ceiling (up to 3 below, from whole lanes).

## I. Validation plan

Three kinds of check. Assertions run in `tools/audit.sh` on the Mac (headless Chrome) and read the hooks of G.7: they
prove counts, ratios, speeds and order of events, as computed by the CPU copy of the lane formula. Screenshots prove
that the GPU draws what the formula says. Neither proves frame time, comfort or whether the stream looks alive: those
are headset checks and stay "unverified" until a device result exists (AGENTS.md).

### I.1 Assertions (`tools/audit.sh`)

| ID | Asserts | Pass line | Row or rule |
|---|---|---|---|
| A-01 | Count ratio among the flowing cells, every scene state with flow | red : platelets = 20 +/- 1 (the near-wall excess is sampled inside the total; none is added); red : white between 400 and 1,400, and 714 +/- 20% whenever at least 4 white cells are drawn; white-cell types as D.3; the search assist leaves every count unchanged. If far platelets are dropped for cost, the ratio and the bars of S1-06 are taken inside 12 m (review SH-05) | F-015, F-016 |
| A-02 | Red cells are scarcer at the wall, not absent | density in the outer 0.4 m and in the outer 1.0 m, each divided by the density between 2 m and 6 m: inside 0.68-0.90 (targets 0.80 and 0.86), per lane class | F-053 |
| A-03 | No plasma band | red-cell density between 0.03 m and 0.2 m from the wall at least 0.68 of the bulk; lowest lane at 0.03 m | F-053, F-054, F-055 |
| A-04 | Platelets a little more frequent at the wall, present everywhere | density within 1 m of the wall divided by the density between 1 m and 6 m: inside 1.2-1.5 (target 1.245); the two bars of S1-06 show these two numbers; platelet density beyond 6 m not below 0.9 of the 1-6 m value | F-056 |
| A-05 | No white cell rolls on healthy wall | every white cell at least 0.3 m from healthy wall; speed of each = field speed at its place; at most one in the scan window while the assist is active. Scene 2: rolling and arrest only inside the plaque footprint | F-060, F-062 |
| A-06 | Profile | speed at 3 m / speed at 1 m = 3 x ( 1 - 3/60 ) / ( 1 x ( 1 - 1/60 ) ) = 2.898 +/- 0.5%; centre-line value of the field / mean = 2.00; speed at the wall 0; speed at 1 m x K = 363.8 m/s; rotation rate = half the local shear rate | F-048, F-049 |
| A-07 (= UI_RULES `audit:flow-angular-speed`: one assertion) | Comfort speeds, every scene state with flow, sampled over 100 values of G, from E (1.20 m) and from E raised to 1.30 m (the tolerance of UI-15), looking up (C.4a-c), forward (C.4d) and at the worked wall (C.4e) | central 30 degrees: median at most 10 deg/s, none above 20; any un-hazed cell at most 30 deg/s; any cell within 5 m at most 1.4 m/s; share of the default view covered by moving cells at most 40% | RC-03, RC-05, RC-06 (extrapolations of R4: the assertion tests the design against the rule, not the rule) |
| A-08 (= UI_RULES `flow-steady`) | Steady flow; one direction | for EVERY lane and any K above 1: speed / profile speed constant to 0.1% over a heartbeat; no cell ever moves upstream; the model has no surge parameter (ruling C-06) | RC-07, RC-08; F-152 |
| A-09 (= UI_RULES `head-keepout`) | Keep-out and no overlap, sampled over 1,000 values of G | no cell centre within 0.75 m of E; the hull ridge of E.7 encloses the keep-out sphere (margin >= 1 cm); every vertex of `Cockpit_*` at or below H( s, a ) (the far cheeks included, E.7); smallest distance between two cell centres in the scan window at least 0.174 m with the lift applied (d_min 0.35 m, E.6); no lane cut round the eye line while the hull rule is on (B.3); the near dissolve of UI-07 follows the live head | RC-09; F-002 |
| A-10 | Recycling and hand-over | stepping G by one frame: every running index of every lane is drawn by exactly one instance; no cell moves more than (its speed x dt) + 0.1 mm; cells appear and disappear only 20 m or more from the eye; submitted instances = drawn cells | B.3, G.2; budget D.3 |
| A-11 | Labels equal the simulation | N x (full-detail red instances) = 625 x (class-A area for the y_eye in force) x 6 within rounding (78,375 at 1.20 m: class-A area 20.90 m^2, no keep-out hole); the strip-extreme constants of G.6 are at least the largest value the build produces in any state; the K on the strip is the K in dG; heartbeat length = 0.857 x K; replay and age factors = clock seconds covered / shown seconds, measured over each run: ONE age factor for the four dial runs (5.26 x 10^7 +/- 2%, "1 second = 20 months"; runs of 6.0 / 6.0 / 6.0 / 4.2 s) and ONE replay factor for all stretches of the replay (47 +/- 5%; 1.3 / 2.6 / 5.9 / 12.0 s); no factor on the S2-07 redraw or the muscle clock; the clock-label key equals the running state in every frame (rolling: real speed; from arrest on: shortened; tear: model animation; Scene 4: never "real time") | F-148, F-151 to F-155 |
| A-12 | Determinism | same seed, tier and clocks: identical lane tables (checksum) and identical counters in two runs; another seed: different tables, all assertions still pass | G.5 |
| A-13 | Scene 2 geometry and comfort | lumen area within 2% of healthy while the burden is at most 0.40; at the last mark 0.50 +/- 0.02 (diameter narrowing 29%); cap thickness never decreases once the cap exists; no growing surface nearer than 1.5 m or faster than 5 deg/s during a dial run, the last run (4.2 s) included; cell counts 0 while the age clock runs; heredity card changes nothing; favourable cards never increase the burden | F-079, F-085, F-097, F-132; RC-11 |
| A-14 | Scene 3 order, clocks and flow | order tear, capture, shape change, pale mass, threads, red cells, occlusion; exactly one clock label active at a time and it changes before the shape change; a capture stops within 2 ms x K; captured platelets never leave their lane before they stop; no clot before 1 min of clot time; closed share 0.30 at 7.6 min and 1 at 17 min; q = 1 until the diameter narrowing reaches 80% (clot time 13.8 min) and 0 at occlusion (17 min), a fall of 4.1 s shown +/- 0.3 s; at occlusion every free cell has speed 0; tear at least 3 m from the eye and cue at least 2 s before; the replay label equals the computed factor; S3-05: stage 12.0 s, "next" live 18 s after the press, and 4 s after a calm view left during the quiet; the tether label is on screen while a tether is drawn | F-101, F-103, F-107, F-154; RC-15 |
| A-15 | Scene 4 | q = 0 while the balloon is up; flow indicator = "not measured yet" (not 0) from the first deflation to the contrast run; plaque area before and after the stent equal within 1%; lumen after = healthy area within 2%; flow indicator ends at grade 3; contrast front at 13.9 cm/s x q; the strip never shows "real time" | F-042, F-123, F-127, F-155 |
| A-16 | Budget | instances per level at most the ceilings of the tier in force; CPU-moved instances at most 50 / 100 / 300 / 0; no write to a GPU population buffer after the build; `updateSim` p95 under its line (on the Mac a trend only); no heap growth over 60 s | `docs/agent/PERF_BUDGET.md` D.3 |
| A-17 | True-density step (review SH-01) | in Scene 1 a true-density form exists at every tier and on every route (full shell at P100 and P50, picture at P25; never none) and is the form the budget's rule gives; in the shell 625 +/- 2% red cells per m^3, red : platelets = 20 +/- 1; depth at least 0.36 m over the solid angle shown; F-148's condition: from E and from E moved 0.15 m in six directions, at least 93% of sight lines inside the cockpit opening end on a cell within 1.11 m and none on `Artery_Wall*`; no shell cell dissolved farther than 0.5 m from the live head; dG = 0 while it shows (also behind the picture form, monitor PAUSED); the picture is rendered from the same table in the angle-proportional projection of D.7 and carries the foot of UI-31 (scale bar and magnification computed by the build and consistent with each other); the label of F-011 is on screen | F-011, F-013, F-014, F-147; budget D.2 |

Note for `qa-verifier`: the assertion list in this agent's definition file ("cell-free layer present", "platelet share
near the wall greater than in the core", "leukocyte-to-red-cell ratio", "profile speed ratio centre / wall") predates
FACTS. A-02 and A-03 replace the first (there is NO cell-free layer, F-053 to F-055), A-04 the second, A-01 the third,
A-06 the fourth (the wall speed is zero, so the ratio is taken between 3 m and 1 m).

### I.2 Screenshot checks (`tools/shot.sh`, fixed seed, tier and clocks; looked at, not only produced)

| View | What to look for |
|---|---|
| Scene 1 across the stream, G = 0 / 10 / 20 | cells in visible lines or "trains" (E.6, G.2); a band without cells at the wall (must not exist); cells cutting the wall, the glass or each other |
| Scene 1, two frames one frame apart, at ten values of G with hand-overs in view | the same cells in both; no cell doubled or missing; no visible change of outline at 3 m (E-R3-04 judges the meshes) |
| Scene 1 looking up- and downstream | no cell appearing or vanishing short of the haze; no empty corridor through the cockpit |
| Scene 1 "show platelets" | platelets visible everywhere, a little more near the wall; bars equal A-04 |
| Scene 1 true-density step, each of the three forms | view closed by the first layers; no see-through gap wider than a cell; no visible intersection of cells; in the picture form: scale mark and magnification line present |
| Scene 2 at the five marks, map and window | lumen unchanged to mark 4; cap of constant thickness; plaque on one side |
| Scene 2 white-cell task, each state | rolling only over the plaque; labels of F-062 and F-063 present while it rolls; "Close-up at about real speed" only while it rolls, "Shortened: ..." from the arrest on |
| Scene 3 at clot time 0 / 1 / 4 / 7.6 / 12 / 17 min | pale before red; threads from the wall outward; stream gone at 17 min |
| Scene 4 before and after the stent, cut view | plaque still there behind the mesh; lumen back to full width; strip says "steps shortened"; flow indicator "not measured yet" between first balloon and contrast |
| Scene 1 near the wall, any G | a few creased cells among the discs near the healthy wall (about 8% at the wall, none beyond 7 m); nothing that singles out the plaque by cell shape in Scenes 2-3 |
| Any scene, calm view | no moving object |

A capture of 20 s per scene from the scripted playthrough goes to `biomedical-content-expert` for the science review
(definition of done of this agent).

### I.3 What only the headset can decide (to be queued in `docs/agent/DEVICE_CHECKS.md` by the main session)

| Question | Existing check | What this note needs from it |
|---|---|---|
| Which slow-motion factor: can a cell be followed and scanned, is it comfortable, does the stream still look alive at 5,000x and with the hull rule (cells near the glass at 0.2-3.4 deg/s) | DC-R4-01 | K (C.4); whether the hull rule makes the near stream look frozen |
| How many instances with THIS vertex shader | E-R3-02 (sweep) | the tier, therefore N (H.3); the stand-in shader must carry the load of H.2 |
| CPU cost of the CPU-moved cells | E-R3-03 | the unit cost of H.1 |
| Fog distance, detail distances, pops at hand-over and at the slab ends | E-R3-04 | F, the windows of G.2 |
| Time-lapse of the plaque | DC-R4-03 | the step lengths of F.2 |
| True-density step: fill cost and comfort of a wall of cells at 0.75 m | sweep stages F1 and F2 of the budget | which of the three forms of D.7 is shown |
| Does a reviewer who sees the working view AND the true-density picture describe blood as crowded | look-dev experiment L-2 (extra pass line of the review) | the approval of the thinned view (SH-01) |
| "Trains" of cells on a lane; the look at tier P50 and P25 | look-dev experiment L-2 of the art bible | L and the offsets of G.2 |
| Stereo scale: does a 16 cm cell at 0.8 m read as a cell | DC list (scale) | keep-out radius, hull height |
| Is wall work at 4.2-6.1 m, or on the slope at 3-4 m, large enough to teach from; does a capture read without a visible stop | DC-UI-17 | the forms of F.2a, the CAPTURE row of F.3 |
| Does the ridge hull leave the middle of the world window full of cells at eye level from 1.0 m out | DC-R4-01 (hull on and off) | the ridge of E.7 |

## J. Missing facts, inconsistencies, open questions, design choices

Nothing below was asked of the owner. Each item has the default this note takes, so work can continue. After the science
review of 2026-12-03 (`docs/reviews/bio-2026-12-03-ART_BIBLE-S1.md`, "the review") every item carries its ruling:
CLOSED = answered, with the place in the review; OPEN = still waiting, with for whom. A ruling by the review is not a
human reading: the review lists what a biology teacher and a physician must still see (its section 8).

### J.1 Missing facts (no FACTS row)

Ruling column: the review's section 4.3. "stay" = remains a labelled or unlabelled design choice; "pass" = worth a short
research pass by `realism-researcher`; "person" = for the physician reviewer.

| ID | What is missing | Used in | Default taken (marked "design choice" in the text) | Review ruling |
|---|---|---|---|---|
| M-01 | How fast a red cell turns in whole blood at arterial shear rates | E.2 | half the local shear rate, the rotation rate of the fluid itself | CLOSED: default accepted; stay; no number shown |
| M-02 | Share of creased or folded red cells as a function of shear rate between 400 and 900 per second, in whole blood | E.2 | a straight line from none at 400 to half at 900, applied to the beat-resolved shear (FM-04) | CLOSED: accepted with the change of FM-04 (applied); stay |
| M-03 | How a resting platelet turns and lies in the flow | E.3 | the same rule as M-01 | CLOSED: accepted; stay |
| M-04 | Where white cells travel across an artery | D.4, E.4 | uniform; none within 0.3 m of healthy wall | CLOSED: accepted; teacher guide "not known for arteries" |
| M-05 | Sideways jostling of cells in whole blood | E.6, E.8 | none: every cell keeps its distance from the wall | CLOSED: accepted; covered by the thinning label; teacher guide |
| M-06 | Shape of the LAD flow curve in time, a sourced systolic fraction, early-systolic reversal | C.5 | two smooth levels, the step at the second heart sound (320 ms, f_s = 0.373: F-162 as corrected by R10), ramps of 70 ms, no reversal, never zero | CLOSED with FM-06 (applied). OPEN only if the gauge ever draws a curve instead of a needle: pass |
| M-07 | At a branch: the split of the flow, the size and place of the slow zone, how its direction changes during a beat | C.6 | a steady diagram with the label of FM-05 | CLOSED for the diagram. OPEN if the EXTRA step S2-09 is built: pass (the figures of the study of F-052) |
| M-08 | Flow through an artery against the lumen left open while a clot grows within minutes | C.7, F.3 | unchanged up to 80% diameter narrowing (F-065), then a smooth fall to zero | CLOSED: accepted (agrees in direction with F-065); gauge only |
| M-09 | Size of the clot against time between the anchors of F-103; what "sizeable" means; first fibrin; first red cells | F.3 | 30% of the channel at 7.6 min; open diameter shrinking at a constant rate in each stage (1 to 0.837, then 0.837 to 0); threads from 3 min; red cells from 12 min | CLOSED: accepted as authored, no number on screen, card line "between the measured points the growth is drawn by us". The curve between 7.6 and 17 min was changed after the review (F.3): OPEN for signature by `biomedical-content-expert`, with the other Scene 3 items listed at the end of F.3 |
| M-10 | From how far, and with what chance per pass, a platelet is caught at a tear | F.3 | within one platelet width; the six captures are scheduled | CLOSED: accepted with the label "waiting between platelets cut out" |
| M-11 | How fast and how wide a cap tears; size of the flap | F.3 | an authored opening of 3 s with no time claim; flap 0.5 m thick (F-087, art guidance) | CLOSED with the label "Model animation: how fast a real cap tears is not known". OPEN: person |
| M-12 | LDL: number in blood, rate of entry, how long it is held, how long the chemical change takes, thermal motion | E.5, E.8, F.2 | dots not to scale; all timing authored on the age clock; no jitter | CLOSED with the label of C-12. OPEN: pass, small (one row for the number of LDL particles in blood; review amendment 18) |
| M-13 | A monocyte over a plaque: distance and pattern of rolling, time to stop and to cross the lining, time to become a foam cell, size of a foam cell | F.2 | 10 um/s, 1.5 m, 3 s, four droplets; about three red-cell widths, no number shown | CLOSED with FM-01 (state-dependent clock label, applied). OPEN: pass (time to cross the lining; foam-cell size, F-084) |
| M-14 | The plaque of the typical patient through life | F.2 | burden 0.12 / 0.20 / 0.30 / 0.40 / 0.70 at 15 / 25 / 35 / 45 / 52; shoulders 2 mm; core 0 to 30% | CLOSED as authored, with "Typical ages; in each person it goes faster or slower" and no burden number on screen. OPEN: person |
| M-15 | What the lumen does once the burden passes 40% | F.2 | outward growth stops; lumen area = healthy area x ( 1 - b ) / 0.6 | CLOSED: accepted (no number shown). OPEN: pass, low priority (full text of the study of F-085) |
| M-16 | What balloon and stent do with clot and plaque | F.4 | plaque area kept, vessel 14% wider; the clot is pressed flat with it | CLOSED: accepted, agrees with F-123. OPEN: person (the cut of S4-07) |
| M-17 | How quickly flow returns when the stent opens | C.7, F.4 | a rise from 0 to full flow over 3 s (the length of SCENES S4-06; the first draft had 2 s) | CLOSED: accepted; stay |
| M-18 | Flow after the first balloon, before the stent | F.4 | not computed; the indicator shows "not measured yet" | CLOSED with FM-07 (applied) |
| M-19 | How the contrast fills the reopened artery on the X-ray picture | F.4 | a front at the mean velocity, 13.9 cm/s | CLOSED: right order by the reviewer's knowledge (unsourced); no number. OPEN: person |
| M-20 | Shares of tumbling, rolling and wobbling red cells in arterial flow | E.2 | orientations uniform over all directions | CLOSED: accepted; stay |
| M-21 | Shape of the size distributions | D.6 | triangular about 7.8 um; platelets +/- 10% | CLOSED: accepted; stay |
| M-22 | The heart rate of a patient during the attack | sound and gauge of Scene 3 | one steady 70 per minute | CLOSED by a row: F-164 (simplification 26). Instruments carry no words: "Heartbeat: real speed" is the strip note `NOTE.note.25` (and the S1-01 caption), not a tag on the gauge (SCENES I.8 C.2) |

### J.2 FACTS rows found insufficient or inconsistent

The review confirmed all 16 (its section 4.2) and wrote the amendments for the owner of `docs/content/FACTS.md`; they are
cited here by row. An item is CLOSED for this note when the model already does what the ruling says; the row text itself
changes when the facts owner applies the amendment.

| ID | Rows | Finding | What the model does | Review ruling |
|---|---|---|---|---|
| I-01 | F-148 | Its worked example ("1 of about 20") cannot be the label: right arithmetic for a volume nobody builds | the label reads N = 78,375 / (full-detail instances): about 310 / 520 at the default P100, about 640 / 1,000 at the fallback P50 (class-A area 20.90 m^2 since T-004 step 10, B.3) | CLOSED: right; F-148 carries the formula (review amendment 1); label of C-01. OPEN for the facts owner: the row's arithmetic still says 19.13 m^2, 71,750, "about 290" and "about 580" (J.6) |
| I-02 | F-153 | "3.9 million times, 1 second = 45 days" assumes 37 years in one run of 5 minutes | one label for the four dial runs, "1 second = 20 months" (5.26 x 10^7; runs of 6.0 / 6.0 / 6.0 / 4.2 s) | CLOSED: right (amendment 2); confirmed by R10, which asks that F-153 carry the formula |
| I-03 | F-154 | "17 times faster if shown in 60 s" does not fit the step lengths | one computed factor for the whole replay: 47 with the lengths of F.3 | CLOSED: right (amendment 3; FM-09); confirmed by R10, which asks that F-154 carry the formula. The number 47 (runs of 8.4 s and 12.0 s) replaces the "about 35" of the first draft and of the amendment's wording |
| I-04 | F-018, F-101, F-154 | Capture (under 2 ms) and shape change (seconds) are 5,000 times apart, yet S3-03 shows both under "slow motion" | capture under the slow-motion clock, shape change under the replay clock | CLOSED: right (amendment 3) |
| I-05 | F-048, F-050 | The parabola gives 370 per second; the measured wall stress corresponds to 194. CORRECTED explanation: the factor of two is mostly the diameter. The same flow in a 3.7 mm lumen gives 198 per second by the parabola, against 194 measured; shear goes with 1 / D^3 and ( 3.7 / 3.0 )^3 = 1.88. It is not a failure of the parabola | 370 per second stays (F-043 instructs it; the cautious side for comfort); the strip says "about 5,000x" (C.1, C-22) | CLOSED: right, cause named (review W-1; amendment 5) |
| I-06 | F-048, F-044 | The three shear rates of F-048 mix kinds: "110" is a systolic mean, "900" a diastolic peak | values used: over the beat 372; systole 113 (mean), 355 (peak); diastole 521 (mean), 913 (peak) | CLOSED: right (review W-1; amendment 5) |
| I-07 | F-085 | Gives the 40% threshold only, from the left main artery; what follows is this note's construction | F.2; consistent with F-091 (burden 0.70 gives 29% narrowing) | CLOSED: right; the row is to say that the rule beyond 40% is authored (amendment 20) |
| I-08 | F-103 | "Sizeable clot" at 7.6 min has no size | 30% of the channel, authored, no number on screen | CLOSED: right (note in amendment 3) |
| I-09 | F-079 | "Whether a thin cap was once thick is not known": no time-lapse may show the cap thinning | one thickness per life path; stage names of FM-08 | CLOSED: right (amendment 14) |
| I-10 | F-151, F-157, F-063, F-021, F-084, F-105 | Unverifiable rows the model leans on | each only as a labelled design choice or without a number | CLOSED: accepted |
| I-11 | F-129 | No-reflow is Unverifiable, so the reopened artery always reaches the best grade | the card line of C-10 | CLOSED: right (amendment 4) |
| I-12 | Q-14 (no row) | The surge in the far core has no row and no label | REMOVED from the model (C.5) | CLOSED: off, and never to be switched on (ruling C-06) |
| I-13 | F-155, F-123 | Scene 4 is labelled "real time", but the balloon is held 3 s against 15-30 s | Scene 4 never shows "real time": "steps shortened", and the balloon step names the real 15-30 s (B.4, F.4) | CLOSED: right (FM-03; amendment 4) |
| I-14 | F-015 against the budget | 340 platelets for 5,450 red cells is 1 per 16 | 272 by the ratio (268 realised by the lanes); the near-wall excess is sampled inside the total | CLOSED: right (review AB-01, amendment 6); `docs/agent/PERF_BUDGET.md` now has 272 / 168 (136 / 84 at P50) |
| I-15 | F-150 | Its 5,000x column, marked "not yet re-checked", agrees with this note's independent arithmetic | none needed | CLOSED: re-checked a second time by the review (W-8; amendment 19) |
| I-16 | Agent definition `.claude/agents/hemodynamics-sim-engineer.md` | It still prescribes a cell-free layer, red cells drifting to the axis, platelets drifting to the wall, white cells rolling along the wall, 10,000x and soft separation forces | this note follows FACTS | OPEN for the main session: update the file after GATE 1 (the review says the same of the reference card in its own agent file) |

### J.3 Open questions for other owners

| ID | Question | For | Default taken | State |
|---|---|---|---|---|
| O-01 | Cockpit composition ("wall behind" or "wall as floor") and the height of the eye above the wall | `lesson-designer`, `xr-interaction-engineer`, `cell-lookdev-artist` | "wall as floor", y_eye = 1.20 m (B.2) | CLOSED by UI_RULES UI-15 and SCENES I.8 C.1: "wall as floor", E 1.20 m above the wall (tolerance +0.10 m), no hover, nothing flows beneath the seat; the art bible's 1.6-1.85 m is superseded. Table B.2a keeps 1.30 m (tolerance) and 1.70 m (comparison only) |
| O-02 | Where the plaque is in the window: the far wall is 60 m away, behind the haze; the outward bulge cannot be seen from inside | `lesson-designer`, `cell-lookdev-artist` | plaque on the near side, cockpit at its upstream shoulder; the bulge only on the map | CLOSED by the review (SH-02): the map shows the lesson plaque just beyond a branch, on the wall opposite the dividing edge, and marks the cockpit; no change to the model |
| O-03 | Where the lane shader chunk lives and who may change it | `cell-lookdev-artist`, main session | written by this agent, exported from `src/sim`, included by the materials of `src/bio` | OPEN |
| O-04 | The sweep's stand-in shader should carry the vertex load of H.2 | `quest-render-engineer` | - | CLOSED: taken into the sweep (`vs=full`, with one cosine for the hull height) |
| O-05 | The hull shape H( s, a ) and the keep-out radius | `xr-interaction-engineer` | the RIDGE of E.7: 1.95 m high, slope 0.5 along the stream (6.13 m each way), below eye height 1.0 m to the side, steepest flank 1.46 | CLOSED for the formula: UI_RULES A.2 asked for a ridge; the lift rule accepts it at the cost of a larger lane distance (d_min 0.35 m, E.6) and fills the former keep-out hole (B.3). OPEN for `xr-interaction-engineer`: the drawn hull, sill and skirt must lie inside H |
| O-06 | Is one red cell per 0.5 m^3 in the scan zone (N about 310; about 520 in Scenes 2-3, at the default P100; one per m^3 at the fallback P50) still "blood"? | `cell-lookdev-artist` (experiment L-2), human biology teacher | accept the budget's tiers (P100 default, P50 first fallback); the label states N | RULED by the review (SH-01): only together with the fixed true-density step (D.7) and the extra pass line of L-2. OPEN: the floor (P25 in Scenes 2-3, N about 2,200) is a teacher's judgement |
| O-07 | Limit of 64 pick candidates | `xr-interaction-engineer` | two-stage pick (F.1) | OPEN (no objection received) |
| O-08 | SCENES listed S1-07 as DEEPEN, "only if the instance sweep shows headroom" | `lesson-designer` | the model always provides a form (D.7, audit A-17) | CLOSED: SCENES (commit 70d339e) makes S1-07 a SHORT step of every route and tier |
| O-09 | S3-05: one replay factor with a 4 s fall of the flow needs a stage of 12 s. On the short route the stretch of S3-04 (5.9 s) must play somewhere | `lesson-designer` | stage 12.0 s, "next" live after 18 s, first caption read while it plays; factor 47 (F.3) | CLOSED: decided default of the main session (T-004 step 10), taken over by SCENES (fourth revision, c67724c, I.8 C.5 and SQ-16). The calm-view re-hold of the quiet is in G.4 |
| O-10 | BACKLOG Q-14 offered the far-core surge as an option | main session | removed from the model | CLOSED: Q-14 now says the surge is removed (commit 2ea4ceb) |
| O-11 | The picture form of S1-07 shows a view about 140 degrees wide in a picture at most 40 degrees wide | `quest-render-engineer`, `lesson-designer`, `xr-interaction-engineer`, `biomedical-content-expert` | field 140 x 52 degrees in an angle-proportional projection; the foot of UI-31: drawn size over real size at the picture centre, about 8,800-9,200x, and a 10 um bar at the same depth (D.7, guarantee 5) | CLOSED: UI_RULES J.9 row 13 ruled the definition (the angular 5,700x withdrawn) |

### J.4 Design choices: rulings of the science review

Nine approved as written, thirteen approved with a label or a change, none rejected; two parts inside approved choices
are rejected (the surge as an option; the label text "artery casts"). Every change is applied in the part named.

| ID | Choice as it now stands | Where | Review ruling |
|---|---|---|---|
| C-01 | Label "Red cells thinned: about 1 of N shown near you, fewer farther away. The haze stands for the rest. In real blood you would see only about 10-40 cm ahead at this scale", N computed, two figures at most | D.2, G.6 | APPROVED WITH THIS LABEL. Condition SH-01: the true-density step is a fixed part of Scene 1 (D.7) |
| C-02 | Search assist: one white cell is steered past the window during S1-04; counts never change; it rides its lane at field speed, at least 0.3 m from the wall, never on the lane nearest the glass. Label: "We steered one white cell past your window. Among the cells drawn there is still about 1 white cell for every 700 red cells." | D.5 | APPROVED WITH A LABEL (wording of FM-10, applied) |
| C-03 | Creased red cells follow the beat-resolved shear: about 8% at the healthy wall, falling to none 7 m out; 20% at the station of Scenes 2-3; nothing on screen links creasing to the plaque | E.2 | APPROVED WITH A CHANGE (FM-04, applied; the first draft drew none in the healthy artery) |
| C-04 | No cell changes its distance from the wall while watched: no drift, no jostling, no jitter | E.1, E.6, E.8 | APPROVED. Teacher guide only |
| C-05 | White cells spread evenly across the stream, none within 0.3 m of healthy wall; among 8 cells 5 neutrophils and 3 lymphocytes; a monocyte card in stain mode never suggests that the scanned cell was a monocyte | D.3, D.4, D.5 | APPROVED |
| C-06 | No surge anywhere: the option is removed from the model | C.5 | APPROVED (off); the surge itself REJECTED for good |
| C-07 | The cockpit hull obeys the no-slip rule: cells glide over it, the nearest are the slowest | E.7 | APPROVED. One line in the teacher guide (simplification 34 of review amendment 18) |
| C-08 | In Scenes 2 and 3 the cockpit stands at the upstream shoulder (local narrowing at most 10%); a station inside the throat needs a larger K, and the label changes in the same frame | C.7 | APPROVED |
| C-09 | Scene 3: six scheduled captures on lanes, never steered, under "Slow motion 5,000x - waiting between platelets cut out"; the label switches before the shape change; 30% closed at 7.6 min, threads from 3 min, red cells from 12 min, no number on screen; ONE replay factor (47); the tear under "Model animation: how fast a real cap tears is not known"; the tether under "Catching protein - drawn as a thread; the real one is far too thin to see" | F.3 | APPROVED WITH LABELS AND TWO CHANGES (FM-09, FM-11: applied) |
| C-10 | Scene 4: no moving blood in the 100x model; plaque area kept and vessel stretched by 14%; flow returns over 3 s and reaches the best grade for the invented patient; card line "In this story the treatment works completely. In real life it does not always."; flow indicator "not measured yet" between first balloon and contrast | F.4 | APPROVED WITH A LABEL (card line and FM-07: applied) |
| C-11 | Near-wall profiles: platelets 1.35 times the bulk in the outer 0.4 m (1.245 over the outer 1 m), red cells 0.80 (0.86); every lane class holds 20 red cells per platelet | D.3, D.4 | APPROVED: the excess is taken from the stream, not added |
| C-12 | LDL dots, number not to scale. Label: "LDL particles are drawn about 50 times too large and coloured; a real one is 350 times smaller than a red cell. Each dot stands for very many." No number for "very many"; no thermal motion drawn | E.5, F.2 | APPROVED WITH A LABEL (this text) |
| C-13 | Monocyte rolls at 10 um/s over the plaque only, with both labels of F-062 and F-063 while it rolls; the clock label follows the state | F.2 | APPROVED WITH LABELS AND A CHANGE (FM-01: applied) |
| C-14 | Never drawn in the artery: stacks of red cells (also not behind the finished clot), parachute and slipper shapes | E.2 | APPROVED |
| C-15 | The branch eddy is a steady diagram. Label: "Diagram of the flow at a branch, drawn after studies of human heart arteries made transparent after death - a drawing, not a calculation"; the panel says the slow flow there "keeps changing direction" | C.6 | APPROVED WITH A LABEL; the first draft's label text ("artery casts") REJECTED and replaced |
| C-16 | The plaque: marks at 15 / 25 / 35 / 45 / 52 years under "Typical ages; in each person it goes faster or slower"; burden 0.12 to 0.70 with two jumps; the lumen rule beyond 40%; one cap thickness per path, never shown thinning; stage names "core with a cap" and "large soft core under a thin cap"; no cap thickness printed for the second path; a favourable card slows growth by 0.85 (direction only, label of F-097); heredity has none | F.2 | APPROVED WITH A CHANGE (FM-08, FM-12: applied) |
| C-17 | Card line: "The flow here follows a simple rule - fast in the middle, slow at the wall. It is not a full calculation of real blood." | A.2 | APPROVED WITH A LABEL (this wording, for SCRIPT) |
| C-18 | All cells turn at half the local shear rate; orientations uniform. The uneven flipping of a disc is kept ready as an option, not the default | E.2 to E.4 | APPROVED; the uneven form is optional |
| C-19 | The heartbeat curve has two smooth levels (0.307 and 1.413 of the mean; never zero), steps up at the second heart sound (320 ms) and drives only the gauge, the sound and the real-speed glimpse; the glimpse shows no cell geometry | C.5 | APPROVED WITH A CHANGE (FM-06: the step is tied to the second heart sound). The review's 280 ms was corrected to 320 ms by R10 (F-162); applied |
| C-20 | True-density content: a shell 36 cm deep at true density; cells behind the front layer may intersect each other where they cannot be seen, none visibly | D.7 | APPROVED (1,238 / 62 / 2 checked) |
| C-21 | Muscle-loss curve: zero until 20 min, then straight lines in the logarithm of time through the four values of F-115; a hand-turned bar without numbers, tied to the outlined region, under "Times measured in animal experiments; in people they vary" | F.3 | APPROVED WITH A LABEL (and FM-14: applied) |
| C-22 | Speeds follow the parabola at 370 per second, not the measured wall stress; the strip says "Time about 5,000x slower"; the teacher guide says why | C.1, G.6 | APPROVED WITH A LABEL (applied) |

### J.5 What changed in the revision of 2026-12-03 (after the science review, the final budget and the revised SCENES)

| Source | Change | Part |
|---|---|---|
| SH-01, FM-02; budget D.2 | The true-density step is fixed at every tier. Three forms (full shell, reduced shell, picture) from one shipped placement table - since PERF_BUDGET dc0e3a4 two are used: full shell at P100 and P50, picture at P25; shell forms are their own meshes ordered near to far; seven guarantees; audit A-17 | A.2, D.2, D.7, G.3, G.6, H.4, I |
| FM-01 | The clock label of the white-cell close-up follows the state: real speed only while rolling, "Shortened: ..." from the arrest on | B.4, F.2, G.6, A-11 |
| FM-03 | Scene 4 never says "real time": "steps shortened", the real 15-30 s named | B.4, F.4, A-15 |
| FM-04 (C-03) | Shape mix from the beat-resolved shear: about 8% creased cells at the healthy wall | E.2 |
| FM-05 (C-15) | Branch label reworded; "artery casts" removed; the map carries the plaque beyond a branch (SH-02) | C.6 |
| FM-06 (C-19), then R10 | The gauge steps at the second heart sound: 320 ms (R10 corrected the review's 280 ms), f_s = 0.373, levels 0.307 and 1.413; the low level is never zero | C.5, E.2 |
| R10 (time-lapses) | Run lengths decided: age dial 6.0 / 6.0 / 6.0 / 4.2 s under one label "1 second = 20 months"; clot replay 8.4 s and 12.0 s at one factor 47; no factor for the S2-07 redraw or the muscle clock | B.4, F.2, F.3, G.6 |
| FM-07 | Flow indicator "not measured yet" between the first balloon and the contrast run | F.4, A-15 |
| FM-08, FM-12 (C-16) | Stage names; no cap thickness printed for the second path | F.2 |
| FM-09 (C-09) | One replay factor; tear label. To give the 4 s fall of SCENES S3-05 at one factor, the authored closure curve between 7.6 and 17 min is now "open diameter shrinking at a constant rate"; factor 47 | B.4, F.3 |
| FM-10, FM-11, FM-14, SH-03, SH-04, SH-05 | Label wordings; two platelet states; "they stay"; counts inside 12 m if far platelets are dropped; muscle bar tied to the region | D.3, D.5, F.2, F.3, A-01 |
| C-06 | The far-core surge is removed, not merely off | C.5, A-08, I.3 |
| C-10, C-12, C-17, C-22 | Card and label texts in the review's wording; strip "about 5,000x" | A.2, F.4, G.6 |
| I-05 | Explanation corrected: the factor of two is mostly the 3.0 mm diameter | C.1, J.2 |
| FM-13 | References to the 174-row FACTS: F-162, F-164, simplifications 26-28, Ruling P, F-113; M-22 closed | rules, B.4, C.5, J.1 |
| Budget (final) | P50 first: N about 580 (Scene 1) and about 960 (Scenes 2-3) - superseded in J.6 (about 640 and 1,000); platelets 272 / 168 as ceilings; sweep shader carries the load | D.2, D.3, H.2, H.3 |
| SCENES (revised) | Clock factors recomputed against the new step lengths (see the R10 line); flow return 3 s; S4-04 hold 3 s | B.4, F.2, F.3, F.4 |
| UI_RULES | Binding eye 1.20 m from the wall; table of what changes at other heights (reduced to 1.30 and 1.70 m in J.6) | B.2 |

### J.6 What changed in the revision of 2026-12-03 16:54 +0800 (T-004 step 10, the last follow-ups before GATE 1)

| Source | Change | Part |
|---|---|---|
| UI_RULES UI-15; SCENES I.8 C.1 | "Wall as floor" settled; E 1.20 m above the wall for every student (tolerance +0.10 m); the withdrawn hovering floor removed; 8.4 m exact; table B.2a reduced to 1.20 (binding), 1.30 (tolerance) and 1.70 m (comparison only); O-01 closed | B.2, B.2a, J.3 |
| UI_RULES A.2, J.6 item 4, J.7 item 9 | The hull is a RIDGE: H = 1.95 x c( s ) x r( a ), slope 0.5 along the stream, below eye height 1.0 m to the side, encloses the keep-out sphere (margin 1.8 cm); the lift rule confirmed; cost: d_min 0.26 -> 0.35 m (steepest flank 1.46), no headroom above P100; deposit relief H_dep under the same rule for form (c); O-05 closed for the formula | E.6, E.7, C.4, H.2 |
| Consequence of the ridge (found in this pass) | The lane table no longer cuts the keep-out disc (it left a cell-free tube along the eye line wherever the hull is low). Class-A area 19.13 -> 20.90 m^2, slab 582.3 -> 584.0 m^2. N rises 9% with the same instances: P50 583 -> 637 ("about 640"), Scenes 2-3 957 -> 1,045 ("about 1,000"); P100 288 -> 315 ("about 310"), 478 -> 523 ("about 520"); P25 1,244 / 2,177. Formula 78,375 / count | B.3, D.1, D.2, G.2, G.6, H.3, A-11, J.2 |
| PERF_BUDGET D.1 after M4 (superseded by DC-020: last follow-up line below) | P100 the provisional design target, P50 the guaranteed tier and machine default until DC-020; S1-07 in the picture form until DC-020 | Symbols, D.2, D.7, H.3 |
| UI_RULES J.6 item 2 | Forward table C.4d (agrees with UI_RULES A.3 Table 2); worked wall C.4e (speeds at 4.2-6.1 m: at most 1.4 deg/s at 5,000x, 6.8 at 1,000x); sizes C.4f at 15.2 / 13.3 px per degree (PERF_BUDGET C note 1) | C.4 |
| UI_RULES UI-16, UI-17; SCENES I.8 table B | C-08 is UI-16 (K >= 14,150 inside the 29% narrowing; b <= 0.51 at the seat); F.2a: what the geometry puts 4.2-6.1 m ahead (a 5-10 um rise: no cap there) and what each nearer form needs; S3-03 on the side slope (form (c), 3-4 m) preferred; the capture is read from the tether, not from a stop | C.7, F.2, F.2a, F.3 |
| Main-session default; SCENES I.8 C.5 | S3-05 decided: 12.0 s stage, "next" live after 18 s, factor 47 read by the label; the Scene 3 items for signature listed at the end of F.3; the F-102 "2-4 times" comparison marked as loose; O-09 closed | F.3, J.1, J.3 |
| SCENES I.8 C.6 | Time stops behind the picture form of S1-07 (monitor PAUSED); a calm view during the quiet of S3-05 re-holds the full 4 s | D.7, G.4, A-14, A-17 |
| UI_RULES UI-31 (J.9 row 13) | Picture form of S1-07: field 140 x 52 degrees, angle-proportional projection; the foot prints drawn size over real size at the picture centre (about 8,800x at a page 1.20 m away, 9,200x at 1.25 m), with a 10 um bar at the same depth; the angular 5,700x of the first form withdrawn; O-11 closed | D.7, G.6, J.3 |
| UI_RULES J.9 | Strip extremes as named constants for `audit:strip-fit` (K up to 10,000, or 28,300 at a station in the narrowing; age factor 5.26 x 10^7; replay up to 141; N up to 2,240) | G.6 |
| UI_RULES J.6 items 6, 7 | A-07 / A-08 / A-09 named as the UI audits; the near dissolve follows the live head | B.2, I.1 |

Asks of other documents (for the main session to route; this file edits none of them):
- FACTS F-148 (biomedical-content-expert): the arithmetic quotes 19.13 m^2, 71,750, "about 290" and "about 580"; with
  the lift rule it is 20.90 m^2 and 78,375 / count (about 310 at the default P100, about 640 at the fallback P50;
  Scenes 2-3 about 520 / 1,000).
  The row's statement (computed at run time, never typed) is unchanged. Review the Scene 3 list at the end of F.3.
- UI_RULES (xr-interaction-engineer): A.3 Table 3 last row can now count the ridge for information (C.4d); A.2
  "whether the lift rule accepts a ridge" is answered (yes, d_min 0.35 m, with the flat top widened beside the seat for
  the far cheeks: E.7); the strip extremes are in G.6; the S1-07 foot follows J.9 row 13 (D.7).
- SCENES (lesson-designer): the strip's N figures if quoted anywhere (no step quotes N: I.8 says so); S3-03 should not
  ask the student to watch a platelet stop (F.3 CAPTURE); form (c) needs the deposit's lateral margin 2-3 m ahead and
  the core extended to the station (F.2a), to be drawn by the artist.
- ART_BIBLE (cell-lookdev-artist): the deposit cross-section of form (c) (healthy arc round the seat, margin 2-3 m
  ahead, slope at most 1.46, core and cap reaching the station); the visible hull inside the ridge H; the picture form
  in the angle-proportional projection with its foot.
- PERF_BUDGET (quest-render-engineer): the vertex chunk gains one smoothstep (ridge) and, in Scene 3, a 16 x 16 uniform
  array for the deposit relief (H.2, E.7); the picture texture is 1,024 x 381 inside its 1,024 x 512.
- SOUND_LIST (sound-designer): nothing new beyond SCENES I.8 C.6 (the re-held quiet is implemented in G.4).
- Follow-up of the same day (after ART_BIBLE 7f902e3 and UI_RULES J.9): E.7 ridge flat top widened beside the seat,
  a_1( s ) = 0.10 + 0.20 S( |s| / 1.2 ) m, so the far cheeks (1.0 m high, up to 1.1 m forward) lie 9 cm or more inside
  the hull (steepest slope 1.47, d_min stays 0.35 m, straight-ahead eye-level rule unchanged); every `Cockpit_*` vertex
  at or below H (A-09). F.2a: the Scene 3 station beside the side slope stated (b = 0.51, K 5,000; at the full lesion
  K 14,150). D.7: the S1-07 foot prints drawn size over real size at the picture centre, about 8,800-9,200x (UI-31 as
  ruled); the angular 5,700x withdrawn.
- Follow-up after DC-020 (budget G.0b, 17:11 +0800): P100 is the DEFAULT tier (N about 310 / 520), P50 the first
  fallback (about 640 / 1,000), P25 the floor (about 1,200 / 2,200; computed 1,244 / 2,177). S1-07: full shell at
  P100 and P50, picture form at P25 (D.7; PERF_BUDGET D.2, dc0e3a4). Symbols, A.2, D.2, D.3, D.7, G.6, H.2, H.3, J.2, J.3, J.6.
- FACTS F-148 condition for S1-07 (true density out to the sight distance; no gaps to the wall): the full shell and the
  picture meet it; the reduced shell would meet it only with a 12-degree parallax margin, so it is withdrawn and the
  full shell is shown at P50 too (212 k per eye fits the P50 ceiling of 215 k; PERF_BUDGET D.2, dc0e3a4); the UI-07 dissolve must spare the still shell beyond 0.5 m from the head (ask to
  UI_RULES); A-17 extended (D.7).
- Consistency pass (docs/reviews/qa-2026-12-03-consistency.md): C-1 the reduced shell removed everywhere (full shell at
  P100 and P50, picture at P25); C-7 "gauge tag" replaced by the strip note `NOTE.note.25` (C.5, M-22).

### J.7 What changed in the revision of 2026-12-04 (T-005 step 3: the white-cell search assist as built)

| Source | Change | Part |
|---|---|---|
| Wiring of Scene 1 (commit 1985c44): at P100 no white cell crossed the forward view at the default seed | D.5 rewritten as built: the assisted cell is ONE white lane of the scan zone placed in front of the seat at build (class A; class B at P25), 2.2 m ahead and 7 degrees up, a neutrophil; at run time it moves only along its own lane and only while both places are hidden; it repeats while the search is armed; rule 5 (never two white cells in the window) moves it farther upstream instead of waiting; waiting times measured per tier | D.5, G.3, F.1 |
| First form of D.5 (2026-12-03), superseded | "When S1-04 starts and no white cell is due in the scan window within 12 s, ONE white cell that is at that moment hidden is put on a class-A lane upstream, at the point from which the stream carries it into the window in 12 s (s = -4.7 m for a lane at y = 2 m)." Why it changed: (a) a cell put on another lane needs a free point among the red lanes, and class A is full at P100 (no free point within 0.6 m of a forward target at the spacing of E.6); (b) 12 s is too short from a hidden start: at 5,000x a lane 2.2 m ahead needs 17 s from 15 degrees outside the field of view to its edge and 29 s to the forward cone, because the angular speeds that keep the view comfortable (RC-05) are only 1.6-2.6 deg/s there; (c) a lane change would move a white cell between lane classes, which the per-class counts of D.3 would have to absorb | D.5 |
| New design choices (for sign-off with C-02) | The forward lane 2.2 m (class B: 3.4 m) ahead at +7 degrees; field of view 45 / 48 / 50 degrees from PERF_BUDGET M1; a look every 0.5 s; "on offer" = in the field of view at 1.5-9 m; the move repeats while armed (one cell, never a second one) | D.5; `WHITE_ASSIST` in `src/sim/params.js` |
| Audit | `auditWhiteAssist` (part of A-01 and A-05): every move made while the old and the new place were hidden; never two white cells in the scan window after a move; lanes and counts unchanged; reports the waiting times of D.5. The lane tables change (new checksums: P100 324dfcf6 at the default seed); N is unchanged (314.8 / 637.3 / 1,244.2 at P100 / P50 / P25) and A-01 to A-11 pass at every tier, hull on and off | I.1 |

Asks of other owners (for the main session to route; this file edits none of them):
- lesson-designer (`src/scenes/world1.js`, `src/scenes/scene1.js`): pass the gaze to the flow update
  (`flow.update(delta, camPos, camDir)`, with `camera.getWorldDirection(camDir)` brought into the flow group's frame);
  call `flow.assist.arm(true)` when the S1-04 caption opens and `flow.assist.arm(false)` when a white cell is scanned or
  the step is skipped or left (the calm view needs nothing: the assist looks only while the clock runs). Optional: in
  `findCell('white')` prefer the assisted cell (`flow.population.assist`) while it is in view. `?dev=play` can then run
  without `white=any`.
- biomedical-content-expert: confirm that ruling C-02 and the label (simplification 30, LOG.simp.9, S1-04.fbr.2) cover
  the repeat (the one cell steered past again if the student misses it) and the build-time placement of one white lane
  in front of the seat.
- qa-verifier: add `auditWhiteAssist` to `tools/audit.sh` (it already runs in the flowcomfort report under
  `audits.whiteAssist`).
