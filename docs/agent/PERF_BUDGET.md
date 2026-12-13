# PERF BUDGET (owner: quest-render-engineer)

Status: DRAFT for GATE 1 - written 2026-12-03 14:33 +0800; every figure is a hypothesis until the device reports named beside it.
Status of this file: ALL PARTS WRITTEN (A-H, open points, measurements log). Revised 2026-12-03 14:54 +0800 after the
science review (AB-01, SH-01), the completed flow note and the sound list (part E.7). Revised 2026-12-03 15:46 +0800: first headset
results M1 and M2 entered (part G.0, measurements log) [part A of this revision DONE]; UI_RULES J.6 and ART 8e2c0c6
requests [part B of this revision DONE 2026-12-03 15:50 +0800]. Revised 2026-12-03 16:39 +0800 (T-003 step 5): the
headset sweep M4 entered and judged (part G.0a); its decisions carried into B.5, D.1, D.2, D.4, D.5, E.3, F, G.1, G.2,
H, the open points and the measurements log. Revised 2026-12-03 (follow-up of UI_RULES bda2cc1 J.9 and SOUND_LIST
e99b692 D.6 / H.5): E.4 (17.2 / 85.5 / 10.5 MiB; then 84.8 / 11.2 with the S1-07 picture at 1,024 x 381), E.5 rule 4 (no strip exception), F step 8, M6, the density constants
(part C note 1, D.5), E.7 (D.6 cut order quoted, watchdog in src/core, mean-over-window audio limit, what is owed), and
the stale notes of D.2 / D.3 / open points 3, 10, 11, 13, 15.
Revised 2026-12-03 19:49 +0800 (T-005 step 1e, src/render built): `src/render/budget.js` mirrors D.5 (checked by
`tools/perf.sh`, which now exists per G.6); E.3 point 5 is met by PINNING (the factory's cache maps generic-trigger left /
right / none to the warmed touch-plus models, so the 3.86 MiB generic-trigger files never load: E.1 row stays as it
was before DC-020, Q-41 unchanged); NEW E.4 finding: the touch-plus models carry 2048 x 2048 base-colour maps (42.7 MiB
for the pair against the 6.0 MiB allowance); `src/render/warmup.js` downsizes them to 512 x 512 before the first upload
(2.67 MiB for the pair; device check DC-R-01 judges the look).
Revised 2026-12-05 (T-007 fix round, D-033 item 5): D.5 `student_js_bytes` 1,600,000 / `student_js_gzip_bytes` 505,000
re-derived from D-032's 2,400,000 B ceiling (E.1); touch-plus controller models packed at copy time (-105,564 B); the
E-001 GLB left out of the production copy (rule "one heart set ships", E.1); release projection 2,311,766 B.

BYTES IN ONE LINE (T-009, 2026-12-10, read E.1.0 before any other byte row): the release is route V (D-036); its JS
gate is the `student_js_bytes` / `student_js_gzip_bytes` lines of `bash tools/perf.sh --prod` (main + boot-scene1 +
boot-shared + boot-u02 = exactly what a route V visit fetches): 1,527,265 B of 1,600,000 and 485,704 B gzip of 505,000
at HEAD fc4f3c6 + the Scene 0 chunk move (E.1.0 "2026-12-10"): 19,296 B GZIP left for the rest of wave 2 and the
release fixes. The main chunk row PASSES since that move (972,447 of 1,000,000; 268,285 gzip of 280,000). Every
"release projection with the preview chunks" number below (and STATE's "1,599,811 of 1,600,000", EXPERIENCE-V3 "189 B
left") is WITHDRAWN.
Earlier (E.1.0 "LEDGER 2026-12-11 GLSL"): production-only GLSL whitespace minifier + terser 3 passes take 3,579 + 357 =
4,221 B gzip off route V at HEAD 347432c (497,242 -> 493,021 of 505,000).
Latest (E.1.0 "LEDGER 2026-12-11 V4 SPLIT", T-010): the production build makes a second, lean copy of the app for route
V links only (`v/`, picked by the page loader in index.html; every other link gets the full bundle, byte-identical to
before). At HEAD 6ddd1ad the gate falls from 1,549,218 B / 500,129 gzip (4,871 B gzip left) to 1,469,237 / 473,021
(31,979 B gzip left): -79,981 / -27,108. Since then the gate's files are `v/index.bundle.js` + `v/boot-*`.
2026-12-13 (E.1.0 "LEDGER 2026-12-13 IDS + PLAN DOCS", T-012): the hands beats took the gate to 506,007 gzip (RED);
production-only `'size'` ids / export names and the plan's `completes:` prose stripped: 500,989 (4,011 B gzip left).
Route V look (D-054, T-010; was D-048 `#1D2733` / `#222C38` / Glass Calm): L0-L3 clear and fog colour Dusk Blue `#2A3B4E`,
Room Mist `#2F4053` (fade among L0-L3), Dusk Calm `#313E4C` (route V calm glass and bright <-> ride fade; route U and the
live scenes keep Glass Calm `#2C2A2E`) (src/render/environment.js); colours only, zero draws / triangles / programs. The cost
limits of the wave 2 section and approach are D.8.

DC-020 IN ONE PARAGRAPH (G.0b, 2026-12-03 17:11 +0800): the re-run with the fixed sweep is VALID (every stage but A3
and G at 100 % forward and the full viewport). All of group A held up to 1,351,692 triangles per frame: TIER P100 IS
THE DEFAULT by rule B.3 at 90 Hz (D.1; D.5 `default_tier p100`), P50 the first fallback. S1-07: the FULL shell at P100
and P50 (F1 valid and holding; the reduced shell is withdrawn by S1), picture at P25 (D.2). Draws: c_draw 5.0 microseconds; D2 failed the CPU line
at 444 calls; ceiling 140 and target 100 unchanged (D.4). c_hero 0.43 microseconds. The in-session compile is the
right controller's `generic-trigger` fallback model (`generic_trigger_mat_R`), loaded mid-session: E.3 point 5 requires
every loadable controller model to be warmed, or the factory pinned. Still open: drift and heat (G invalid again), real
shaders, haze and art, GPU headroom.

M4 IN ONE PARAGRAPH (G.0a): the stand-in population held 90 Hz in all 26 stages up to 1.36 M triangles per frame (8 of
32,405 frames missed outside two in-session compile stalls), but 24 of 26 stages are INVALID by line 5 of B.2 (the head
was not "forward"), and three defects of the sweep spoil parts of run 2 and group B. Decisions: tier P100 PROVISIONAL
(design target), P50 stays the GUARANTEED tier and the machine default until the re-run DC-020 passes A7 validly (D.1);
draw limit 140 per frame kept as the hard ceiling, now measured (D.4); c_hero 0.57 microseconds, CPU-moved maxima
unchanged; S1-07 in the picture form until DC-020, then the reduced shell is the planned form at P100 and P50 (D.2);
the in-session compile is unidentified and the sweep now names it (E.3); re-run DC-020 is needed (G.1).

FIRST HEADSET RESULTS EXIST, AND THEY ARE SMALL. On 2026-12-03 15:29-15:34 +0800 the owner ran M1 (`?xrinfo=1`) and M2
(`?fps=1`) on the headset (part G.0). They settle the device's PROPERTIES (eye buffer, frame rates, MSAA path, precision,
extensions, the JS heap limit) and the frame and CPU time of the Phase 0 SHELL (6-24 k triangles, 22-56 draws per
frame). They settle NO budget number of a lesson scene: every triangle tier, draw limit, texture ceiling, fill figure,
shader cost and the behaviour over a 25-minute lesson below is still a HYPOTHESIS, and only the sweep (M4) settles the
tier. Every number below is one of four things, and says which: MEASURED (read on the headset from a named field of a
named report file in `.claude/state/device-reports-headset/`), ARITHMETIC (derived from other numbers here, working
shown), HYPOTHESIS (a starting value with the run that confirms or replaces it), or SHELL (counted on the Mac in headless
Chrome on the Phase 0 shell: a count, never a speed). When a device report arrives, the numbers are recomputed with the
formulas of part G, not re-argued.

Target device: Meta Quest 3S, Quest Browser, immersive-vr, three.js r165 `WebGLRenderer` (WebGL2). Goal 90 fps
(11.11 ms per frame); floor 72 fps (13.89 ms). The report cannot name the model: the browser calls itself "Quest 3"
(`page.userAgent`) and the GPU string is the same on both models (`webgl.unmaskedRenderer` "Adreno (TM) 740"); the eye
buffer read (1680 x 1760) is the one R3 predicted for the 3S.

Sources: R3 = `docs/research/R3-realtime-techniques-quest.md` (fact-checked; `CL-xx`, `rec n`, `E-R3-xx` are its claim,
recommendation and experiment ids). R3's own review notes list what a render engineer must treat as hypothesis: this file
does. R4 = comfort and text rules; R7 = delivery; S1 = `docs/research/S1-kinematic-flow-model.md` (complete draft, parts
A-J, committed in 2699670 and under revision after the science review; it supersedes the art bible's thinning figures);
BIO = `docs/reviews/bio-2026-12-03-ART_BIBLE-S1.md` (science review; AB-01 and SH-01 are its finding ids); SND =
`docs/audio/SOUND_LIST.md` (part D is its cost part); UI = `docs/agent/UI_RULES.md` (revised 380bd76); ART =
`docs/art/ART_BIBLE.md` (revised 8e2c0c6); SCENES = `docs/lesson/SCENES.md` (draft); DC = `docs/agent/DEVICE_CHECKS.md`
("Results log"). Report field names (`timing.xrFrameTime.p95Ms`, `msaa.path`, ...) are the JSON paths written by
`src/dev/xr-info.js` (kind `xrinfo`) and `src/dev/fps-hud.js` (kind `fps`), schema 2.

## A. Units (stated once, used everywhere)

1. r165 has no multiview: in a session every visible object is submitted once per eye (CL-01). So every triangle and
   every draw call is paid twice per frame.
2. This file gives triangles and draw calls BOTH ways, always in this order: `per eye / per frame`, with
   per frame = 2 x per eye. Example: `180 k / 361 k`.
3. `renderer.info.render.triangles` and `.calls` in a session are PER FRAME (both eye passes added). The device reports
   (`three.info.*`, `render.*`), `tools/audit.sh` in `xr=1` mode and `tools/perf.sh` all print per-frame values. The
   binding limits are therefore the per-frame numbers; the per-eye number is the same limit divided by two, kept because
   R3 and ART are written per eye.
4. Triangles and instances are SUBMITTED counts (everything left in `count`), on screen or not: every submitted instance
   is vertex-shaded for both eyes (R3 Q2).
5. If a future read-out shows a renderer with multiview in use (it cannot with r165: CL-12), per frame = per eye for
   draw calls only and this part is rewritten. `webgl.extensions.OCULUS_multiview = true` alone changes nothing.
6. Memory is in MiB (1,048,576 bytes), uncompressed, mip chains included where a texture has them (x 4/3). Download
   sizes are in bytes or MB (1,000,000 bytes), as R7 uses them. k = 1,000 triangles.

Resolution of the ambiguity ART found (ART F.7): the old line of this file, "visible triangles <= about 300-500 k", had no
unit. It is withdrawn. R3's hypothesis is 300 k per eye = 600 k per frame. The only web guidance found ("200-300 k
visible", CL-38) does not state its unit; read per frame it allows half of R3's figure. Neither is a measurement. This
file therefore defines three population tiers with three ceilings (part D.1) and makes the middle one the default:

| Tier | Ceiling, triangles per eye / per frame | What it corresponds to | Status |
|---|---|---|---|
| P100 | 300 k / 600 k | R3 rec 3 and ART part F as written | DEFAULT since DC-020 (D.1 "DC-020 outcome"; rule B.3 on T_knee >= 1,351,692) |
| P50 | 215 k / 430 k | half of every cell population (and of the clot) | first fallback (ladder step 4); tier_min until L-2 |
| P25 | 150 k / 300 k | a quarter; inside the per-frame reading of CL-38 | floor: the lesson must still be correct and labelled at this tier |

## B. Frame budget

### B.1 Split (HYPOTHESIS; the two columns are the same shares of the frame period P)

| Item | Share of P | 90 Hz (P = 11.11 ms) | 72 Hz (P = 13.89 ms) | Hypothesis source | Measured by |
|---|---|---|---|---|---|
| CPU, main thread, from the start of the animation-frame callback to the return of `renderer.render`, p95: target | 0.36 | 4.0 ms | 5.0 ms | agent brief; R3 Q3 3c (Meta: logic over 2 ms deserves optimisation) | `cpu.p95Ms` (in the `fps` reports since schema 2, and in the sweep). MEASURED, SHELL only: mean 1.28-1.43 ms, p95 1.7-2.1 ms at 22-36 draws per frame (M2; B.5) |
| - simulation: travel variable, hero instances, captures (S1) | 0.09 | 1.0 | 1.25 | R3 Appendix A (opinion) | in-page timers around `updateSim` (to be added with the scenes) |
| - lesson logic and UI (step machine; no canvas redraw in steady state) | 0.045 | 0.5 | 0.6 | same | same |
| - input and interaction (controllers, ray, picking of at most 64 candidates) | 0.045 | 0.5 | 0.65 | same | same |
| - three.js: scene walk, sort, uniform updates, draw submission for both eyes | 0.18 | 2.0 | 2.5 | same | sweep stage group D |
| CPU limit (above it a step is a defect even if no frame is missed) | 0.50 | 5.6 ms | 6.9 ms | this file | same |
| GPU, total: target (15 % headroom) | 0.85 | 9.4 ms | 11.8 ms | agent brief; E-R3-02 uses the same line | OVR Metrics "App GPU time", ONLY if E-R3-01 line 12 passes (still UNREAD: M1b). The page cannot time the GPU: `webgl.extensions.EXT_disjoint_timer_query_webgl2` false (MEASURED). So missed frames and the sweep's knee decide |
| - binning and vertex work | 0.30 | 3.3 | 4.1 | indicative only | `ovrgpuprofiler` vertex / fragment share (needs Developer Mode, Q-37); else the A / B stages of the sweep |
| - fragment work (fill) | 0.42 | 4.7 | 5.9 | indicative only | same |
| - MSAA resolve, clear, tile store | 0.13 | 1.4 | 1.8 | Meta's native 0.5-1.5 ms (CL-26), valid for the in-tile path only; the path IS in-tile here (MEASURED, M1: `msaa.path`) | its share cannot be separated on this browser without a timer; no run planned (M7 dropped: G.1) |
| GPU headroom | 0.15 | 1.7 ms | 2.1 ms | agent brief | - |

Arithmetic: 1.0 + 0.5 + 0.5 + 2.0 = 4.0 ms; 1.25 + 0.6 + 0.65 + 2.5 = 5.0 ms; 3.3 + 4.7 + 1.4 = 9.4 ms = 0.85 x 11.11;
4.1 + 5.9 + 1.8 = 11.8 ms = 0.85 x 13.89. CPU and GPU budgets are not added together: the page's CPU work for frame n + 1
overlaps the GPU's work on frame n, so each must fit on its own. What the browser itself spends between
`renderer.render` returning and the compositor taking the frame is unknown and is the reason the CPU target is 36 % of
the period, not more.

R4 (fact-checked) contains no claim about frame rate and comfort: the 72 fps floor rests on AGENTS.md and on the device's
lowest offered rate, not on a study of adolescents.

### B.2 When does a run "hold" a rate (the test used everywhere in this file)

From any report with a timing block: P = `timing.periodMs` (kind `xrinfo`) or 1000 / `timing.frameRate` (kinds `fps`,
`sweep`); series = `timing.xrFrameTime` (use `timing.callback` only when `timing.basis` is `callback`).

A run HOLDS the rate when all of these are true:

1. `missed / frames` < 0.010 (a missed frame = an interval longer than 1.5 periods, the definition in the read-out);
2. `p95Ms` <= 1.10 x P (12.2 ms at 90 Hz, 15.3 ms at 72 Hz);
3. if the report has a `cpu` block: `cpu.p95Ms` <= 0.36 x P;
4. if E-R3-01 line 12 passed: OVR Metrics "App GPU time" <= 0.85 x P;
5. the run is valid: `emulator` is false, the program count did not change during it, the session stayed `visible`.

Calibration rule: line 2 assumes that the timestamps of an idle session sit within 10 % of the period. If the SHELL run
(part G, run M2) has `missed / frames` < 0.010 but `p95Ms` > 1.10 x P, replace 1.10 x P by (shell `p95Ms` + 0.5 ms)
everywhere. If the shell run itself misses 1 % of its frames, stop: no budget can be derived until that is explained
(part H, risks 4 and 5).

CALIBRATION DONE (M2, MEASURED): over 160 s the shell missed 5 of 14,269 frames = 0.035 % (sum of `timing.xrFrameTime.missed`
and `.frames` of the six `fps` reports), and `timing.xrFrameTime.p95Ms` was 11.57-11.71 ms, under 1.10 x 11.11 =
12.22 ms. Line 2 therefore stays at 1.10 x P; no replacement. (The `callback` series, which B.2 does not use, has p95
11.9-12.1 ms.) The shell's frame time is the period itself (mean 11.11-11.14 ms): it shows that the shell is not late,
not how much GPU time is left.

### B.3 Choosing 90 Hz or 72 Hz (rule; no opinion needed once the reports exist)

1. Rates on offer (MEASURED, M1: `session.supportedFrameRates` 72 / 80 / 90 / 120; `session.frameRate` 90 without any
   request, so 90 is the default; `session.updateTargetFrameRate` true). General rule kept for other browsers: if
   `session.updateTargetFrameRate` is false, or `session.supportedFrameRates` is unavailable, the rate
   is `session.frameRate`, it cannot be chosen, and every millisecond in this file is rescaled by P. Otherwise the
   candidates are 90 and 72 if listed (80 is not used: nothing in the plan needs it).
2. For each candidate rate R the sweep gives T_knee(R) = the per-frame triangle count of the last stage of group A that
   HOLDS before the first stage that does not, and T_budget(R) = 0.70 x T_knee(R) (part G.4).
3. tier(R) = the largest tier whose heaviest state fits: P100 needs T_budget(R) >= 587 k, P50 >= 421 k, P25 >= 283 k
   triangles per frame (the largest per-frame totals of table D.2).
4. tier_min = the smallest tier that look-dev experiment L-2 (ART part H) accepts as "not a clear tube with a few cells".
   Until L-2 has run, tier_min = P50.
5. Decision: 90 Hz if tier(90) >= tier_min; else 72 Hz if tier(72) >= tier_min; else 72 Hz at tier(72), and the main
   session is told that the realism bar's third point fails at the approved density (art and biomedical re-review of the
   lower tier).
6. A higher tier never buys a lower rate: 90 Hz at P50 is preferred to 72 Hz at P100 (the population is thinned by two
   orders of magnitude at every tier, and the label states the real N).
7. One rate per session, requested once after the session starts (`session.updateTargetFrameRate`, backlog H-08), before
   the first scene. All motion is integrated in seconds, never per frame, so a rate change alters no labelled time factor.

### B.4 The governor (run-time behaviour; planned for `src/render/`, built after GATE 1)

Purpose: a headset that is warmer, older or casting must degrade in a way the student does not notice and the label does
not lie about. It replaces dynamic resolution, which is not available (part C).

- Input: the XR frame intervals in a preallocated ring (as `createFrameSampler` does), judged in windows of 3 s.
- Trigger: `missed / frames` > 0.02 in two consecutive windows, or > 0.10 in one window.
- Action: one step down the run-time steps of the fallback ladder (part F).
- When a step may be applied - the rule that prevents popping in the central view:
  1. While the view is covered: a world or full fade at its complete point, the opaque glass of a calm state (UI part B),
     a scene change. Any step.
  2. While the scene is visible: ONLY a step whose removed instances are already hidden by the haze (fog factor >= 0.85
     at their nearest point). Instance buffers are ordered near to far, so lowering `count` removes the most hazed
     instances first. At most one such step per window.
  3. Everything else waits for the next covered moment. If `missed / frames` > 0.25 for two windows, the governor makes
     its own covered moment: one world fade (UI-08: the fog-code mix of row 15 of part C; 0.3 s out, 0.3 s in), at most
     once per 30 s.
- Never: a change of LOD distance, foveation, fog distance or near / mid counts in a visible scene; a step up inside a
  scene (steps up happen only at a scene start after 60 s without a trigger); a change of the frame rate except as the
  last step, under a fade, once per session.
- Honesty: the governor writes the instance counts it leaves into the same constants the label strip reads, so
  "1 of N" always states the N that is drawn (part F).
- Measurement runs switch the governor off (`governor=off`), so that a report describes the scene and not its rescue.

### B.5 What the shell's CPU time implies for draw calls (EXTRAPOLATION from one shell scene; SUPERSEDED by M4 below)

M4 MEASURED IT (2026-12-03; G.0a; pose-independent, G.0a.3 point 1). `cpu` = start of the XR frame callback to the
return of `renderer.render`, per stage of 15 s:

| Stage | `render.calls` | `cpu.p50Ms` | `cpu.meanMs` | `cpu.p95Ms` | `cpu.maxMs` |
|---|---|---|---|---|---|
| R1 (k 0.5) | 46 | 1.3 | 1.337 | 1.8 | 2.6 |
| D1 (+100 meshes) | 248 | 2.7 | 2.762 | 3.3 | 5.0 |
| D2 (+200 meshes) | 446 | 3.6 | 3.676 | 4.3 | 6.7 |
| E1 (+300 CPU-moved instances of the 288 mesh) | 40 | 1.4 | 1.431 | 1.8 | 3.6 |
| E2 (+1,000) | 44 | 1.8 | 1.771 | 2.2 | 2.8 |

- c_draw by G.4 line 5: ( 3.6 - 2.7 ) / ( 446 - 248 ) = 0.9 / 198 = 4.55 microseconds per draw per frame (resolved:
  0.9 ms > 0.05 ms and > 2 x 0.1 ms). From the means: D1 -> D2 ( 3.676 - 2.762 ) / 198 = 4.62; R1 -> D1 ( 2.762 - 1.337 ) /
  202 = 7.05; R1 -> D2 2.339 / 400 = 5.85 microseconds. The first 200 draws cost more than the next 200; the reason is
  not in the report. The D meshes share one geometry and one material: the CHEAPEST kind of draw (no program, buffer or
  uniform-block switch between them). A real draw costs at least this.
- c_hero by G.4 line 6: ( 1.8 - 1.4 ) / 700 = 0.571 microseconds per instance (means: ( 1.771 - 1.431 ) / 700 = 0.486).
  Maximum = floor( 0.6 / 0.000571 ) = 1,050 -> the cap, 1,000. Over 300, so the 50 / 100 / 300 of D.3 stand.
- CPU base: `cpu.p50Ms` 1.2-1.8 ms and `cpu.p95Ms` 1.6-2.3 ms in every stage without extra draws, whatever the triangle
  count (G.0a.3 point 7) - the same as the shell's 1.28-1.43 / 1.7-2.1 in M2. The upper bound of point 2 below
  (0.011 ms) held: c_draw is 1.6 (0.011 / 0.00705) to 2.4 (0.011 / 0.00455) times smaller.
- Multiview: c_draw is far under the 0.02 ms of point 5 below: R3 rec 15 (stay on r165) stands.
- What it means for the CPU budget lines of B.1 (UNCHANGED, now with measured inputs): at 90 Hz the base p95 of about
  2.0 ms (shell, controllers, three.js for about 46 draws and the instanced tiers) leaves 2.0 ms of the 4.0 ms p95 target
  for simulation, lesson, UI, input and any draws above 46. 54 more draws (to the target of 100) cost 54 x 7.05 = 0.38 ms
  at the dearest reading; 300 CPU-moved instances 300 x 0.571 = 0.17 ms. Both fit inside their B.1 lines (three.js
  2.0 ms, simulation 1.0 ms). Draw limits: D.4.

MEASURED (M2, six `fps` reports, field `cpu` = start of the XR frame callback to the return of `renderer.render`):

| Report (`sequence`) | `render.calls` per frame | `cpu.meanMs` | `cpu.p95Ms` | `cpu.maxMs` |
|---|---|---|---|---|
| 1 | 22 | 1.431 | 2.1 | 3.5 |
| 2 | 36 | 1.429 | 1.9 | 27.5 |
| 3 | 28 | 1.308 | 1.8 | 3.8 |
| 4 | 30 | 1.280 | 1.7 | 3.8 |
| 5 | 30 | 1.331 | 1.7 | 3.5 |
| 6 | 34 | 1.373 | 1.8 | 3.2 |

(`render.calls` is the value in the report's last frame, not a window mean, and `page.performanceNowStepMs` is 0.1 ms,
so single frames are quantised; the means over 778-2,699 frames are not.)

What it says:

1. The shell, with no lesson logic and no simulation, already takes 1.3-1.4 ms mean and 1.7-2.1 ms p95 of the 4.0 ms CPU
   target at 90 Hz: about a third at the mean, about half at p95. What that time is made of (controller update and
   rays, the panel's hit test, the fps sampler, two eye passes of 22-36 draws) is not separated by the report.
2. The draw count does not show in the CPU time: 22 and 36 draws give the same mean (1.431 / 1.429 ms); a straight-line
   fit over the six reports has a slope of about 0.00002 ms per draw, inside the scatter of about +/- 0.08 ms. So the
   data give only an UPPER bound: 14 more draws would have shown above about 0.15 ms of scatter, hence c_draw is below
   about 0.15 / 14 = 0.011 ms per draw (per frame, both eye passes counted). Weak: one scene, small range, windows of
   different content.
3. If c_draw were AT that bound, the rule of D.4 with the whole of "three.js + input" (2.0 + 0.5 = 2.5 ms at 90 Hz)
   gives 36 + floor( ( 2.5 - 1.43 ) / 0.011 ) = 36 + 97 = 133 draws per frame: close to the hard ceiling of 140, above
   the design target of 100. With only the three.js share (2.0 ms) it gives 36 + 51 = 87. Read: the hard ceiling is
   not contradicted, the target of 100 is not confirmed. Neither limit moves; sweep group D (D1, D2) measures c_draw
   with 200 and 400 extra draws, which the scatter cannot hide.
4. The CPU p95 figure to watch is the base, not the draws: 1.7-2.1 ms before any lesson code leaves about 2 ms of
   p95 for simulation (1.0), lesson and UI (0.5) and everything the real scenes add to input. That fits, without
   margin to spare. Two shell items are known to cost main-thread time and are not lesson work: per-frame allocations
   (H-11) and the in-session program compile seen in report 2 (`cpu.maxMs` 27.5 ms; E.3).
5. Multiview: `webgl.extensions.OCULUS_multiview` and `OVR_multiview2` are present (MEASURED), but r165 cannot use them
   (CL-12). With the draw cost this low, R3 rec 15 (stay on r165) stands; revisit only if group D shows c_draw above
   0.02 ms.

## C. Renderer configuration

"Today" = `src/render/renderer.js` and `src/index.js` of the Phase 0 shell (read only; nothing in `src/` changes before
GATE 1). "Decision" = the value this budget is written for. A row whose decision differs from today is a change to make
after GATE 1. "Verified by" names the field of the `xrinfo` report (or the desktop tool) that shows the value in force.

| # | Setting | Today | Decision | Reason (R3 id) | Cost, if anything is known | Verified by |
|---|---|---|---|---|---|---|
| 1 | Context `antialias` (MSAA samples) | true | true: r165 then asks for 4 samples on the projection-layer path; there is no 2x (CL-25) | Cell rims, fibrin and the wall seams are fine moving edges; alpha-to-coverage needs MSAA (CL-24) | Meta, native apps, in-tile resolve only: 0.5-1.5 ms per frame (CL-26). Not a browser figure | MEASURED (M1): `three.xrRenderTarget.samples` 4, `effectiveSamples` 4, `msaa.inputs.boundFramebufferSamples` 4, `webgl.limits.MAX_SAMPLES` 4 |
| 2 | MSAA resolve path | not chosen by the page | `in-tile`: MEASURED (M1, OculusBrowser 157): `msaa.path` in-tile, `layer.ignoreDepthValues` true, `msaa.inputs.disabledWarningCount` 0, `msaa.warningSeen` false, `msaa.agreesWithThreeInternals` true; E-R3-01 prediction 7 PASS. Nothing to do. The path depends on the BROWSER, so M1 is repeated after every browser update; the remedy of note 2 and run M7 are shelved | CL-39 settled for this browser | the in-tile resolve is the cheap kind (CL-26: 0.5-1.5 ms in native apps; not timed here) | `msaa.path`, `layer.ignoreDepthValues`, `msaa.inputs.disabledWarningCount` |
| 3 | `renderer.xr.setFramebufferScaleFactor` | not set (1.0) | 1.0 (MEASURED: scale 1.0 = native, `layer.nativeProjectionScaleFactor` 1 and `nativeFramebufferScaleFactor` 1; layer 3360 x 1760). 1.1 only by the rule of note 3 | Must be set before the session (R3 Q1); each step costs fragments quadratically (R3 Q8) | 1.1 = x 1.21 fragments, 1.2 = x 1.44 (ARITHMETIC) | `views.list[i].viewport`, `layer.textureWidth`, `layer.textureHeight`, `three.xrRenderTarget.width / height`, `layer.nativeProjectionScaleFactor`, `layer.nativeFramebufferScaleFactor` |
| 4 | Fixed foveation (`renderer.xr.setFoveation`) | 1.0 | 0.5 in the artery scenes (1, 2, 3); 0 in the still, text-heavy scenes (0, 4, 5) and in every calm state (UI part B: calm view, calm pauses, the menu, the teacher page, the system panels). Changed only in a frame in which a world fade or the calm glass is complete (UI-45). Never above 0.5 without a pass of DC-UI-02 at the higher value | rec 8; text and fine moving detail sit off-axis in this lesson (R3 Q8); run-time change is allowed (CL-09) | Fragment work only. Meta's native example gains 6.5 / 11.5 / 21 % (CL-27) are not transferable. The 0-1 mapping is unpublished | MEASURED (M1): the layer takes and reports the value (`three.foveation` 1, `layer.fixedFoveation` 1): the setting can be verified per stage. M1 and M2 ran at 1.0 (today's code), the CHEAPEST fragment setting: the shell baseline says nothing about 0.5 or 0. Effect: sweep group C |
| 5 | `renderer.toneMapping` | `NoToneMapping` (0) | `CustomToneMapping` (5) from boot, with a project body in `ShaderChunk.tonemapping_pars_fragment`: identity times `toneMappingExposure` until L-12 decides the curve. Never changed at run time | CL-20, rec 14. With `NoToneMapping` r165 compiles no tone-mapping code at all, so ART's "one exposure constant per scene" would have no uniform to act on | a few instructions per fragment (inferred from the code, unmeasured) | `three.toneMapping` = 5; desktop: `renderer.info.programs.length` constant |
| 6 | `renderer.outputColorSpace` | sRGB | sRGB | fog colour and palette are display-referred (CL-19) | none | `three.outputColorSpace`, `webgl.drawingBufferColorSpace` |
| 7 | Shader precision | three default (`highp`) | `highp`, no override | the travel variable of the flow needs it (R3 Q3 3b; S1 C.2: 6 x 10^-5 m resolution at 592 m) | - | MEASURED (M1): `webgl.threeCapabilities.precision` highp; `vertexHighFloat` and `fragmentHighFloat` 23-bit mantissa; NOTE `fragmentMediumFloat` is 10-bit (true half precision): no fragment shader of this project declares `mediump` for positions, distances or the fog (E-R3-01 prediction 6 PASS) |
| 8 | Depth buffer | true (r165 default), camera near 0.05 m, far 200 m | true, 24 bit; near 0.05 m, far 60 m (the haze is complete at 20 m; the rooms of Scenes 0, 4, 5 are smaller) | r165 asks the layer for `DEPTH_COMPONENT24` when depth is on and stencil is off (`WebXRManager.js` 312-322) | - | MEASURED (M1): `three.xrRenderTarget.depthBuffer` true, `stencilBuffer` false; `session.renderState.depthNear` 0.05, `depthFar` 200 (today's camera) |
| 9 | Stencil buffer | false (r165 default) | false | no technique in ART needs it; with stencil r165 asks for `DEPTH24_STENCIL8` | - | `webgl.contextAttributes.stencil`, `three.xrRenderTarget.stencilBuffer` |
| 10 | `logarithmicDepthBuffer` | false | false, never | r165 then writes `gl_FragDepth` in every fragment shader (`logdepthbuf_fragment`), which works against the front-to-back plan (rec 9); the depth range here does not need it | - | `webgl.threeCapabilities.logarithmicDepthBuffer` |
| 11 | Shadow map | off | off, no light casts a shadow, ever | a shadow map is one more render-target pass every frame (rec 5); ART B.2 asks for none | - | `tools/perf.sh` assertion (`renderer.shadowMap.enabled` false, 0 casting lights) |
| 12 | `powerPreference` | `high-performance` | keep | a hint; its effect in the Quest Browser is unknown | - | `webgl.contextAttributes.powerPreference` |
| 13 | XR layer path | whatever r165 takes | projection layer (`XRWebGLBinding.createProjectionLayer`); no quad, cylinder or media layers in the first build | r165 takes it when `session.renderState.layers` is defined (R3 Q1); r165 has no API for more layers | - | MEASURED (M1): `layer.path` projection, `layer.class` XRProjectionLayer, `layer.layout` stereo-left-right (prediction 3 PASS) |
| 14 | Background and clear | `scene.background` = colour `#0B1016` | `scene.background = null`, clear colour black: every pixel is covered by opaque, fogged geometry (the tube and its closing shell; the rooms) | CL-28 (the fast clear is documented for Quest 1 and 2 only: an assumption on this chip, free to adopt) | - | `tools/perf.sh`: no pixel of a capture below 13 / 255 (CL-35) |
| 15 | Fog, and the world fade | none | ONE `THREE.Fog` (linear) object from boot to exit; its colour, near and far change only per scene or by ladder step 2, at covered moments. The world fade (UI-08) and the calm glass (UI-13) are made INSIDE the same fog code: one uniform amount `uFade` (0-1) and one fade colour; the last line of the fog code of every world material is `mix( colour, fadeColour, uFade )`, the SAME amount for every fragment at every distance, so at 1 every world pixel has exactly the fade colour. Never by pulling the fog near / far in (UI-08 refuses it: a moving front of haze; ART B.2 "The glass" is corrected by this row). No new program, no blended layer; cockpit and UI materials are not fogged and stay visible. One patch of the fog chunks, made before the first material exists: distance = `length` of the view-space position, computed per fragment; two-colour tint | rec 6, CL-19; the fog type is in the program key (never switch it) | one `smoothstep`, one or two `mix`, one `length` per fragment: HYPOTHESIS under 0.3 ms (E-R3-06 a) | `tools/perf.sh`: fog type and program count constant |
| 16 | Lights | 1 hemisphere + 1 directional | exactly these two, for the stock materials (cockpit; tools are hand-written, row 17); the cell shader family evaluates the same lamp and fill itself. The number of lights never changes | rec 4, rec 14 (light count is in the program key) | - | `tools/perf.sh` |
| 17 | Environment map | none | none on the scene (`scene.environment` stays null). Wire, catheter, balloon and stent use ONE hand-written satin material with an analytic two-colour reflection (render review finding 15; ART D.13 revised): no environment map anywhere | ART B.2; an environment on the scene adds texture fetches to every stock material | - | `tools/perf.sh` |
| 18 | Transmission, post-processing, render targets during the session | none | none. 0 full-screen passes, 0 render-target switches inside a frame. Everything rendered to a texture is made before the VR button is enabled | rec 4, rec 5; CL-08, CL-09, CL-23, CL-36 | one full-screen pass = 5.9 million fragments per frame at the assumed eye buffer, plus a resolve (R3 Q9, ARITHMETIC) | `tools/perf.sh` (0 non-XR render targets bound while presenting; 0 materials with `transmission`) |
| 19 | Draw order | three default | `renderer.sortObjects` true and an explicit `renderOrder` on every named group (table below) | opaque items are sorted by `renderOrder`, then material id, then depth (CL-03, rec 9) | - | `tools/perf.sh` order assertion |
| 20 | Anisotropic filtering | 1 | 4 on the wall pattern and on reading panels, 1 elsewhere; mipmaps and trilinear filtering on every tiling or minified texture | R3 Q10; R4 Q9 item 9 (a minified canvas shimmers without mipmaps) | more texture taps at grazing angles: unknown | MEASURED (M1): `webgl.threeCapabilities.maxAnisotropy` 16, so 4 is available |
| 21 | Dynamic resolution (`XRView.requestViewportScale`) | none | NOT used as a per-frame dynamic resolution. Kept as ONE option of fallback step 8 (a lower viewport scale set at a covered moment and held for the scene). M4 C5: it works with r165 through a `getViewSubImage` wrapper and persists until 1.0 is asked again (G.0a.3 point 5); what it buys is unmeasured (C5 was invalid by pose) | MEASURED (M1): E-R3-01 prediction 11 FAILED in the good direction: `session.globals.requestViewportScale` true and `views.list[i].requestViewportScale` true; but `views.list[i].recommendedViewportScale` is unavailable (null), so the browser gives no hint. r165 never calls the method: `WebXRManager.js` 716 asks `getViewSubImage` for each view with no scale request, so using it needs a wrapper that calls `view.requestViewportScale( s )` before that call (an r165-specific hook, like note 2). Reasons not to use it per frame: it softens EVERYTHING, text included, where the eye buffer is already coarser than assumed (note 1); a sharpness that pumps with load is visible; it relieves fragment work only, not the vertex load of risk 1 | fragments x s^2 (0.9: x 0.81) (ARITHMETIC) | read-back: the sub-image viewport per view (`views.list[i].subImage.viewport`) |
| 22 | Frame rate | not requested | request 90 after the session starts (it is already the default: an explicit request protects against a browser change); 72 by rule B.3 (backlog H-08, Q-20) | MEASURED (M1): 90 granted unrequested, 72 / 80 / 90 / 120 offered, `updateTargetFrameRate` present (predictions 1, 2 PASS) | - | `session.frameRate`, `session.supportedFrameRates`, `session.updateTargetFrameRate` |
| 23 | Reference space | `local-floor` | keep | the cockpit is built in real metres | - | `session.referenceSpace` |
| 24 | Desktop pixel-ratio cap | 1.5 | keep; it has no effect in a session (r165 sets 1) | - | - | `three.pixelRatio` |

Notes to the table.

1. Eye buffer, MEASURED (M1): each view 1680 x 1760 (`views.list[i].viewport`), side by side in one 3360 x 1760 layer
   (`layer.textureWidth`, `textureHeight`); E-R3-01 prediction 4 PASS. Fragments per frame = 2 x 1680 x 1760 = 5.91
   million (ARITHMETIC), as assumed. Pixels per degree are NOT what R3 assumed. R3's 18.3 was the display's 20 px per
   degree scaled by 1680 / 1832. The rendered image is a flat (tangent) projection over the field of view the browser
   reports (`views.list[i].fov`: left -43 / -45, right 45 / 43, up 48, down -50 degrees), so its density is lowest
   straight ahead and grows towards the edges:
   - straight ahead, horizontally: `views.list[i].fov.pixelsPerDegreeCentre` = 15.2 (= 1680 / ( tan 43 + tan 45 ) /
     57.30; MEASURED inputs, derived value);
   - straight ahead, vertically: 1760 / ( tan 48 + tan 50 ) / 57.30 = 1760 / 2.302 / 57.30 = 13.3 (ARITHMETIC on the
     same fields);
   - averaged over the width: `pixelsPerDegreeMean` 19.1; at 20 degrees off-axis horizontally 15.2 / cos^2 20 = 17.2.
   So at the centre of view, where text is read, one degree is about 15 rendered pixels wide and 13 high, not 18.3.
   NAMED DEVICE CONSTANTS (Quest 3S, framebuffer scale 1.0; in the machine block of D.5 so that `audit:canvas-density`
   and every px check read them instead of a typed number): `eye_px_per_deg_h 15.2`, `eye_px_per_deg_v 13.3`. They
   change only with a new M1 read-out or another framebuffer scale (scale s multiplies both by s: 1.1 gives 16.7 /
   14.6; viewport scale 0.9 gives 13.7 / 12.0).
   Every "px" figure in this file and in the render review that used 18.3 is about 20 % too generous horizontally and
   about 38 % vertically for an object straight ahead (18.3 / 15.2 = 1.20; 18.3 / 13.3 = 1.38). Recomputed here:
   fibrin at 3 px wide needs 3 x 3 m x tan( 1 / 15.2 degree ) = 10.3 mm at 3 m and 17.2 mm at 5 m (was 8.6 and 14.3;
   L-6 decides). Text sizes and canvas densities are UI_RULES' and are listed in open point 15. Whether the display or
   the lenses blur further is not in any report: legibility stays a device check (DC-UI-01).
2. Prepared remedy if `msaa.path` is `blit` - SHELVED: M1 reports in-tile on OculusBrowser 157 (row 2). Kept here for
   the day a browser update changes it (NOT a documented API, r165 only): passing `undefined` for the depth texture to
   `renderer.setRenderTargetTextures` for the XR target keeps `WEBGL_multisampled_render_to_texture` on and lets
   three.js allocate its own depth; the compositor then receives no depth.
3. Framebuffer scale 1.1 is taken only if all three hold: the chosen tier HOLDS the chosen rate with scale 1.1 in run M6;
   sweep group C shows the scene is not fragment-bound; device check DC-UI-01 (text legibility; it replaces DC-005) asks for it
   (UI_RULES J.9 ruling 1: scale 1.1 is the first remedy if DC-UI-01 fails; BODY capitals 14.9 -> 16.4 px).
   Otherwise 1.0. Note 1 makes this more likely than R3 thought: 1.1 gives 16.7 px per degree straight ahead.
   0.9 is the last-but-one step of the fallback ladder (part F).
4. `renderOrder` plan (smaller draws first): 0 cockpit, console, scan plate, controllers; 5 opaque UI plates; 10 near-tier
   cells and CPU-moved cells; 20 set pieces 3-6 m away (cut-away block, plaque interior, clot, tools); 30 middle tier,
   platelets, white cells; 40 far tier; 50 wall, near patch first; 60 closing shell; then the blended layers,
   `depthWrite` off: 100 additive halos and points; 110 glass strips; 120 UI corners; 200 fade veil. Inside each
   `InstancedMesh` the instance buffer is ordered near to far once, at build time.
5. Blended layers that can cover the whole view: at most ONE at a time, and only for the FULL fade (UI-09: session
   start, recentre, system reset, tracking loss), where the cockpit fades too and no fog code reaches it: the veil.
   World fades, dial steps, scene changes inside the lesson and the calm glass use the fog-code mix of row 15:
   0 blended layers. ART's question (its J, render 4: fog or veil?) is answered by this split.

## D. Per-scene budget

### D.1 Population tiers and the default

The triangle load of the artery scenes is almost entirely cells. One multiplier k scales EVERY cell population of a
scene and the clot: red cells, platelets, white cells, activated platelets, fibrin segments, trapped cells. Scaling only
the red cells would break the count ratio that FACTS and ART E.1 promise (see the art review, finding 2).

| Tier | k | Red cells, Scene 1 (near / mid / far) | Red cells, Scenes 2-3 while flow is shown | Clot (Scene 3 replay): activated platelets / fibrin segments / trapped cells / passing platelets |
|---|---|---|---|---|
| P100 | 1.0 | 250 / 1,200 / 4,000 | 150 / 700 / 2,500 | 600 / 3,000 / 400 / 250 |
| P50 (first fallback) | 0.5 | 125 / 600 / 2,000 | 75 / 350 / 1,250 | 300 / 1,500 / 200 / 125 |
| P25 | 0.25 | 63 / 300 / 1,000 | 38 / 175 / 625 | 150 / 750 / 100 / 63 |

HISTORY (the decision before the headset sweep; superseded by "DC-020 OUTCOME" below: P100 is the default). The
default population was P50 until the sweep (E-R3-02, run M4 of part G) reported. Reasons:

1. No measurement exists (CL-17). R3's own fact-check says the half-size table must be kept ready because the one web
   guidance figure may be per frame (CL-38). P100 in Scene 1 is 587 k triangles per frame: twice that figure's upper end.
2. The one relevant measurement is a warning: un-culled instancing cost a Quest 2 a third of its frame rate (CL-14), and
   this population surrounds the student and is submitted in full (part A, line 4).
3. Being wrong is not symmetric. A tier can be raised after a good sweep with no rework (the buffers are built for P100
   and `count` is lowered). A look approved at P100 and then halved is rework, and a promise made at GATE 1 is broken.
4. Thermal behaviour over a 25-minute lesson and the cost of the real shaders are both unknown; the sweep uses a
   stand-in shader. The 0.70 factor of rule B.3 and the P50 default are the two margins against that.
5. P50 is still above the strict per-frame reading of CL-38 (430 k against 300 k). So P25 is not optional: the build
   must run at P25, the label must state the larger N, and ART's experiment L-2 must judge a P25 picture as well.

P100 is switched on by rule B.3 and for no other reason.

M4 OUTCOME (2026-12-03 16:39 +0800; evidence in G.0a). DECISION: P100 PROVISIONAL - the design target - with P50 kept
as the guaranteed tier and the machine default until one named condition is met.

- What the rule gives: nothing. G.4 line 2 needs a valid group-A stage; there is none (G.0a.1). Points 1-5 above were
  written for exactly this kind of doubt, and point 4 (real shaders, heat) is untouched by M4.
- What the evidence gives, read with the rule's own arithmetic (G.4 lines 3-4) but with stages the rule does not accept;
  written out so that it can be checked, not as a rule result:
  - A8 as a lower bound of the knee (it held; no knee exists in run 1): T_budget = 0.70 x 1,100,152 = 770,106 per
    frame = 385.1 k per eye. k_max: S1 working ( 385.1 - 67.3 ) / 226.2 = 1.40; S2 worst ( 385.1 - 141.3 ) / 138.3 =
    1.76; S3 before the replay ( 385.1 - 92.3 ) / 138.3 = 2.12; S3 replay ( 385.1 - 110.8 ) / 88.4 = 3.10. Smallest
    1.40 >= 1: P100. With the drift factor 0.60 instead: 660,091 per frame, S1 ( 330.0 - 67.3 ) / 226.2 = 1.16: still
    P100.
  - The one valid cell stage alone (E2, 847,644): 0.70 x 847,644 = 593,351 >= 587,000: P100 by 6 k, and only at 0.64
    of the fragments (S-1).
  - A9 (1,359,444; 0.551 forward): 0.70 x 1,359,444 = 951,611: P100 with k_max 1.81 in S1.
- Why not P100 as the default now: the forward view is the fill-heaviest one, and no group-A stage was looked at it for
  90 % of its frames; the valid stage ran at 0.64 of the fragments; the shell stage F1 shows the frame-time spread of a
  GPU near its limit (G.0a.3 point 4); real shaders and heat are unknown (point 4 above).
- Why not stay at P50 as if nothing had happened: three independent readings point the same way with margins of 1.3 to
  2.3: the vertex load of 1.36 M triangles was paid in full and held (G.0a.3 point 2); a mostly forward view held at
  1.10 M (A8); a valid forward stage held at 848 k (E2). The warning behind point 2 above (CL-14: un-culled instancing
  on a Quest 2) is not borne out on this device with the stand-in shader. Planning the look at P50 would throw away
  density the device has shown it can draw - the realism bar's second point pays for that.
- What PROVISIONAL means in practice:
  1. Design target P100: look-dev (ART L-2), scene composition, S1's lanes and the label's N are worked out at P100;
     every buffer is built for P100 anyway (point 3 above).
  2. Guaranteed tier P50: GATE 1 promises P50, not P100; D.5 keeps `default_tier p50`, so `tools/perf.sh` gates against
     P50 unless `--tier p100` is given; tier_min stays P50 and L-2 must approve the P50 picture too, so that falling
     back to it is a ladder step (F step 4), not new art.
  3. THE CONDITION that makes P100 the default (one line of D.5: `default_tier p100`): DC-020 run 1 (G.1) records stage
     A7 (846,780 triangles) VALID - `pose.inToleranceShare` >= 0.9, program count constant, `viewport.readBack`
     1680 x 1760 - and HOLDING by B.2. Then T_knee >= 846,780 and T_budget >= 0.70 x 846,780 = 592,746 >= 587,000.
  4. If DC-020's first valid group-A failure comes at or before A7, the tier is whatever rule B.3 gives from the valid
     stages (P50 if A5 holds validly), and P100 is dropped with no rework (point 2).
  5. Either way G.4 line 12 still decides each real scene state on the headset; the governor (B.4) still steps down.
- Rate (B.3): 90 Hz. Every one of the 26 stages met lines 1 and 2 of B.2 at 90 Hz (validity aside); M5 (`rate=72`) is
  needed only if DC-020 fails at P50.

DC-020 OUTCOME (2026-12-03 17:11 +0800; G.0b). The condition of point 3 is MET and, more than that, rule B.3 itself now
decides: T_knee >= 1,351,692 (A9, valid, no valid failure), T_budget = 946,184 >= 587,000, smallest k_max 1.79 (S1).
DECISION: P100 is the DEFAULT tier at 90 Hz - D.5 `default_tier p100`. P50 is no longer the promise but the first
fallback (ladder step 4, governor) and stays tier_min until L-2; L-2 must still approve the P50 picture so the fallback
needs no new art. GATE 1 may present P100 as measured with the stand-in, with the caveats of G.0b ("does NOT establish").
M5 is not needed.

### D.2 Fixed and scaled triangles per scene state (ARITHMETIC on ART's sheets; k triangles PER EYE)

F = triangles that do not scale with k; V = triangles at k = 1 that scale. A state costs F + k x V per eye.

Building blocks (from ART part D; corrections are marked):

- Common = 40.0: cockpit 12.0 (ART D.14) + scale rod 0.2 + two controller models 9.0 (SHELL: 19-24 k per frame with
  models minus 2 x 3.0 k of cockpit and panel = 13-18 k per frame = 6.5-9.0 k per eye) + panels and screens 2.0 +
  lesson overlays 6.0 (outlines, tick marks, tracer, arrows, droplets: part of no ART sheet) + reserve
  10.8 (ART 8e2c0c6 has no shutters: their 1.0 k went to the reserve). Sum 40.0.
- Wall = 24.8: near patch 80 x 80 cells x 2 = 12.8, middle ring 8, far ring with the closing shell 4 (the parts
  of ART D.5 at 8e2c0c6).
- Red cells at k = 1: Scene 1: 250 x 288 + 1,200 x 80 + 4,000 x 12 = 72.0 + 96.0 + 48.0 = 216.0. Scenes 2-3:
  150 x 288 + 700 x 80 + 2,500 x 12 = 43.2 + 56.0 + 30.0 = 129.2.
- Platelets at k = 1 (CORRECTED after BIO AB-01): one platelet per 20 red cells (ratio 714.3 : 35.7 : 1, F-015). The
  near-wall excess moves platelets toward the wall; it does not add any. Scene 1: 5,450 / 20 = 272 (ART had 340, 1 per
  16), in ART's own split of detailed and simple meshes ( 200 : 140 ): 160 x 48 + 112 x 8 = 7.7 + 0.9 = 8.6 (was 10.7).
  Scenes 2-3: 3,350 / 20 = 168 (was 210), all on the one 48-triangle mesh that D.4 assumes: 168 x 48 = 8.1 (ART's
  allowance was 8.0). S1's lane layout realises 268 and 165 and needs fewer triangles (83 x 48 + 185 x 8 = 5.5): the
  figures here are ceilings.
- White cells at k = 1: Scene 1: 4 x 320 + 4 x 80 = 1.6. Scenes 2-3: 1.0.
- Clot at k = 1 (ART D.11, revised 8e2c0c6): activated platelets 600 x 44 = 26.4; fibrin 3,000 three-sided segments
  x 6 = 18.0 (was five-sided x 10 = 30.0: render review finding 4); trapped cells 400 x 80 = 32.0; passing platelets
  250 x 48 = 12.0; sum 88.4 - the clot term used in every row below and in G.4 line 4 (the 100.4 of the first draft,
  with five-sided threads, is withdrawn everywhere). Not scaled: mound 6.0, dark mass 8.0. The tier ceilings are NOT lowered: the
  12 k per eye returned at P100 stays unallocated.
- True-density shell at full size (ART E.3, S1 D.7): 310 x 288 + 930 x 80 = 89.3 + 74.4 = 163.7; platelets 62 x 48 =
  3.0 (1,238 / 20); white cells 2 x 320 = 0.6; sum 167.3. Backdrop shell 2.0. Check of the cell count: half shell from
  0.75 m to 1.11 m = ( 2 pi / 3 ) x ( 1.11^3 - 0.75^3 ) = 2.094 x 0.946 = 1.98 m^3; x 625 = 1,238 cells.
- Reduced shell (the opening the cockpit shows, 140 x 100 degrees = 4 x asin( sin 70 x sin 50 ) = 3.21 sr = 51 % of the
  half sphere; S1 D.7): 632 red cells = 158 x 288 + 474 x 80 = 83.4; 32 platelets x 48 = 1.5; 1 white cell 0.3; sum
  85.2.

What moved with AB-01: only the platelet term. Scene 1: V 228.3 -> 226.2 ( - 2.1 k per eye at k = 1); the working view
drops by 2 k per eye at P100 and by 1 k at P50 and P25 (rows below). Scenes 2-3: V 138.2 -> 138.3; every Scene 2 and
Scene 3 row is unchanged at the rounding shown. The clot's own platelet counts (600 activated, 250 passing: ART D.11)
are cells that have gathered at the wound, not the flowing ratio, and are not touched by AB-01. The 2.1 k freed in
Scene 1 is not given to anything: P100 now stands 6.5 k per eye under its ceiling.

| State (step) | F | V at k = 1 | P100 (default): per eye / per frame | P50 (first fallback) | P25 | Note |
|---|---|---|---|---|---|---|
| S0 lobby (S0-01 to S0-06) | 60.0 = 40 + room 6 + heart 12 + backdrop 2 | 0 | 60 k / 120 k | same | same | as ART F.7 (8e2c0c6) |
| S1 working view (S1-01 to S1-06, S1-08) | 67.3 = 40 + 24.8 + scan plate 2.5 | 226.2 = 216.0 + 8.6 + 1.6 | 294 k / 587 k | 180 k / 361 k | 124 k / 248 k | as ART F.7 (8e2c0c6). 6.5 k under the P100 ceiling: still nothing of size can be added at P100 |
| S1 true density, shell form (S1-07; FIXED step, BIO SH-01) | 44.5 = 40 + 2.5 + backdrop 2 | not scaled by k: full shell 167.3 (the reduced shell, 85.2, is WITHDRAWN: S1, F-148) | full shell 212 k / 424 k (F1 held validly in DC-020) | full shell 212 k / 424 k: the same, because the shell step draws no flowing cells; inside the P50 ceiling of 215 k / 430 k by 3.2 k / 6.4 k | the picture form (212 k is above the P25 ceiling of 150 k) | as ART F.7 (8e2c0c6): wall and flowing meshes are not submitted while the lever is held |
| S1 true density, picture form (S1-07; the form that always exists) | the working view of the tier, time stopped, plus one resident still on the cockpit screen | - | 294 k / 587 k | 180 k / 361 k | 124 k / 248 k | 0 extra triangles and draws; one texture of 1,024 x 381 (1.98 MiB with mips; S1 E.7 at 869c723: 140 x 52 degrees, angle-proportional), rendered at boot from the same shell data (E.2) |
| S1 calm view | 64.8 = 40 + 24.8 | 0 | 65 k / 130 k | same | same | all cell counts 0 |
| S2 flow, cut-away closed | 94.2 = 40 + 24.8 + lumen patch 15 + LDL 14.4 | 138.2 = 129.2 + 8 + 1 | 232 k / 465 k | 163 k / 327 k | 129 k / 258 k | - |
| S2 worst: flow shown, cut-away open (S2-04, end of S2-05 / S2-06) | 141.3 = 94.2 + block 6 (also the allowance of the lifted block, nearer form b of ART 7f902e3: 6 k triangles and 1 draw per eye, inside the wall window's; nothing added) + interior 30 + macrophage and foam-cell heroes 11.1 | 138.2 | 280 k / 559 k | 210 k / 421 k | NOT ALLOWED (176 k): at P25 the flow is not submitted while the cut-away is open | as ART F.7 (8e2c0c6). The interior is 22.4 k by ART's parts (8 + 4 + 3.6 + 2 + 4.8); 30 is kept as the allowance |
| S2 time-lapse (flow hidden) | 141.3 | 0 | 141 k / 283 k | same | same | as ART F.7 (8e2c0c6) |
| S3 before the replay (S3-02) | 92.3 = 40 + 24.8 + ruptured patch 25 + scan plate 2.5 | 138.2 | 231 k / 461 k | 161 k / 323 k | 127 k / 254 k | as ART F.7 (8e2c0c6) |
| S3 replay (S3-03 to S3-05) | 47.0 = 40 + scan plate 7, plus AS BUILT (ART J.4, T-006) at 17 min: wall with the deposit cut-out, slope 7.8, hero cap 2.5, mound 1.1, dark mass 2.2, heroes 0.6 = 30.5 | 66.3 (clot as built at 17 min: active platelets 19.2 + fibrin 15.1 + trapped red cells 32.0; tiered 600 / 300 / 150, 3,000 / 1,500 / 750, 400 / 200 / 100) | 144 k / 288 k | 111 k / 222 k | 94 k / 188 k | REVISED T-006 (2026-12-04) from ART J.4's built count "whole replay state with wall, slope and cap 96.8 k / 193.6 k per frame" plus the common 40 and the scan plate 7: 2 x ( 47.0 + 96.8 ) = 287.6 k per frame; P50 2 x ( 47.0 + 96.8 - 33.15 ) = 221.3 k; P25 2 x ( 47.0 + 96.8 - 49.7 ) = 188.2 k. The flow is hidden during the replay (src/sim/clot.js `flowHidden`), so no red-cell term. Was 199 k / 398 k, 155 k / 310 k, 133 k / 266 k (allowances: patch 25, mound 6, dark 8, clot 88.4 with 250 passing platelets that are not built) |
| S2 calm view | 126.9 = S2 worst fixed part 141.3 - LDL 14.4 | 0 | 127 k / 254 k | same | same | ADDED T-006: every cell and bead hidden (as S1 calm); the open cut-away and the heroes stay |
| S3 calm view | as the replay row at the clot's time (the clot is not hidden by calm) | as the replay row | 144 k / 288 k | 111 k / 222 k | 94 k / 188 k | ADDED T-006: before the replay the calm view is lighter (92.3 - 25 + 10.3 = 77.6 k per eye) |
| S4 treatment room | 67.2 = 40 + room 8 (allowance: not built yet) + AS BUILT (ART J.5, T-006) worst state 19.2 (model 10.0, wire 2.4, catheter 0.2, one balloon 2.4, stent 4.2) + angiogram screen and two diagrams 0.006 | 0 | 67 k / 135 k | same | same | REVISED T-006 (2026-12-04): 2 x 67.2 = 134.4 k per frame. Was 89 k / 178 k (allowances: model 20, tools 5, stent 2,000 x 8 = 16; the built stent is 522 x 8 = 4.2 k) |
| S5 debrief | 50.0 = 40 + room 8 + cards 2 | 0 | 50 k / 100 k | same | same | as ART F.7 (8e2c0c6) |

Every state is inside its tier's ceiling: P100 max 294 k per eye (ceiling 300); P50 max 212 k (ceiling 215: the full
S1-07 shell since the reduced shell was withdrawn; before it, Scene 2's worst at 210 k); P25 max 141 k (ceiling 150). The P50 ceiling is set by Scene 2's worst state: 2 x ( 141.3 + 0.5 x 138.3 ) = 421 k per frame,
rounded up to 430 k.

Worked wall of Scenes 2 and 3 at 4.2-6.1 m (UI-17; the first ART draft had 7-11 m). Checked; no number of this table
changes:
- Triangles and draws: the lumen-side plaque patch (15 k), the cut-away block and interior and the ruptured patch
  (25 k) are fixed meshes already in F; nearer does not make them more. Cells passing over the worked wall are 4 m or
  more from the eye, i.e. on the middle mesh (the full-detail window ends at about 4.2 m), as the tiers assume.
- Relief: the wall's displaced near patch (about 8 x 8 m round the seat) ends about 4 m out horizontally; the worked
  wall lies 4.0-6.0 m out ( sqrt( 4.2^2 - 1.2^2 ) = 4.0; sqrt( 6.1^2 - 1.2^2 ) = 6.0 ). So the plaque patches carry
  their own relief and REPLACE the wall over their area (the wall mesh leaves that area out, or the patch is drawn
  first with `renderOrder` 20 against the wall's 50 and without coplanar faces). No extra triangles.
- Fill: the cut-away window is nearer, so it covers more of the view: at the middle distances ( 9 / 5.15 )^2 = 3.1
  times the solid angle the first draft implied, with the plaque interior shaded behind it. Scene 2's 1.6 opaque
  layers (D.3) stays a HYPOTHESIS; the sweep has no stand-in for the plaque, so the first real Scene 2 run with
  `?fps=1` (G.4 line 12) decides it. The tear in Scene 3 stays 3 m or more away (UI-17), so the clot and fibrin
  figures (three-sided threads beyond 3 m) are unchanged.

Rule for the true-density step S1-07 (Q-08; CHANGED by BIO SH-01). The step is a FIXED part of Scene 1 at every tier:
the thinned working view is approved only together with it. It is never dropped to save frame time; only its FORM is
chosen, and the choice is made by rule:

DECIDED 2026-12-03 (main session, after S1 withdrew the reduced shell): this table REPLACES the earlier one, kept below
it as history.

| Tier in force | Sweep stage F1 (full shell) | What the student is shown in S1-07 |
|---|---|---|
| P100 (default since DC-020) | HOLDS (DC-020: valid, 0 of 1,351 missed, p95 11.72 ms, forward 1.000, 1680 x 1760) | FULL shell: 1,238 red cells, 62 platelets, 2 white cells; 212 k / 424 k |
| P50 (first fallback) | HOLDS (the same stage: the shell's cost does not depend on k) | FULL shell, 212 k / 424 k |
| P100 or P50 | fails (in a later run or a real-scene `?fps=1` run) | picture form |
| P25 | not used | picture form (212 k is over the P25 ceiling of 150 k per eye) |

Why the reduced shell is gone: S1 (committed) showed that with the head 0.15 m off the design eye the 140 x 100 degree
opening leaves gaps through which the wall is seen - the student would see a true-density shell that is not dense,
which fails FACTS F-148. A shell that can be false is not a fallback; the picture form is. Sweep stage F2 stays in the
sweep only as a MEASURED REFERENCE (its numbers in G.0a and G.0b describe a load, not a lesson form).

Why the full shell is allowed at P50 although it is heavier than the P50 working view (180 k per eye): the shell step
submits no flowing cell and no wall (D.2 row "S1 true density, shell form"), so its 211.8 k per eye is the same at
every tier. The binding limit is the tier's CEILING, not its working view: 211.8 against 215 k per eye (margin 3.2 k)
= 423.6 against 430 k per frame (margin 6.4 k, 1.5 %). This knowingly breaks the old rule "a shell is never the heaviest
state of Scene 1" (ART_BIBLE flags it; the rule is withdrawn below). Nothing may be added to the shell step at P50.

Heaviest state of Scene 1 per tier (k triangles per eye / per frame; D.2 rows):

| Tier | Working view (S1-01..06, S1-08) | S1-07 as shown | Heaviest state of Scene 1 | Against the tier ceiling |
|---|---|---|---|---|
| P100 | 293.5 / 587 | full shell 211.8 / 424 | the working view, 293.5 / 587 | 300 / 600: margin 6.5 / 13 |
| P50 | 180.4 / 361 | full shell 211.8 / 424 | the SHELL step, 211.8 / 424 (also the heaviest state of the whole P50 lesson: Scene 2's worst is 210.5 / 421) | 215 / 430: margin 3.2 / 6.4 |
| P25 | 123.9 / 248 | picture form (0 extra triangles: the working view stays submitted) | the working view, 123.9 / 248 | 150 / 300: margin 26.1 / 52 |
Measured: F1 with the stand-in shader held at 344,604 triangles per frame (the shell plus the shell's cockpit and
controllers; the wall and flow not drawn), valid, at the full buffer (G.0b).

Earlier rule table (M4 era; HISTORY, not in force):

| Tier in force | Sweep stage F1 (full shell) | Sweep stage F2 (reduced shell) | What the student is shown in S1-07 |
|---|---|---|---|
| P100 | HOLDS | - | full shell: 1,238 red cells, 62 platelets, 2 white cells; 212 k / 424 k |
| P100 | fails | HOLDS | reduced shell: 632 red cells, 32 platelets, 1 white cell; 130 k / 259 k |
| P100 | fails | fails | picture form |
| P50 (default) | not used | HOLDS | reduced shell, 130 k / 259 k |
| P50 (default) | not used | fails | picture form |
| P25 | not used | not used | picture form |
| any tier, before the sweep has run (M4) | - | - | picture form |
| any tier, until DC-020 (M4 ran, but F1 and F2 are invalid and ran at 0.64 of the fragments: G.0a, S-1) | - | - | picture form (SUPERSEDED by DC-020: see "DC-020 outcome for S1-07") |

M4 outcome for S1-07 (2026-12-03 16:39 +0800). In force: the PICTURE form at every tier until DC-020. F1 (0.538
forward) and F2 (0.880) are invalid by line 5 and both ran at viewport 0.8 (S-1), so neither "HOLDS" in the sense of this
table. The planned forms, which DC-020 confirms or refuses:

| Tier | Planned form | Why |
|---|---|---|
| P100 (provisional, D.1) | REDUCED shell; the full shell only if DC-020 F1 is valid, at 1680 x 1760, and holds with `missed / frames` < 0.005 AND `p95Ms` <= 12.22 ms | F1 showed the widest frame-time spread of both runs (p95 12.12, p99 12.36 ms) at 0.64 of the fragments with the head on the shell half the time: at the full buffer and a forward head it is likely to fail. Do not build the full-shell form before DC-020 |
| P50 (guaranteed) | REDUCED shell if DC-020 F2 holds as above; else the picture form | F2: 0 missed, p95 11.68 ms at 0.880 forward and 0.64 of the fragments: promising, not proven |
| P25 | picture form | unchanged (the reduced shell is above the P25 working view) |

The picture form is built at every tier regardless (it is the fallback and the governor's step).

DC-020 outcome for S1-07 (17:11 +0800; G.0b): F1 VALID and HOLDS by the strict line at 1680 x 1760 (0 of 1,351
missed, p95 11.72 ms, forward 1.000); F2 likewise (0 of 1,350, p95 11.98). M4's F1 warning is not repeated at the full
buffer. IN FORCE by the rule table above: P100 (the default): the FULL shell (1,238 red cells, 62 platelets, 2 white
cells; 212 k / 424 k); P50 (fallback): the REDUCED shell; P25: the picture form. SUPERSEDED the same day by the
decided table above: the FULL shell at P100 AND P50, the picture form at P25; no reduced shell. The picture form stays
built at every tier as the governor's step. The full shell is now to be built.

- WITHDRAWN rule (it compared the shell with the tier's working view): "a shell form may never be the heaviest state of
  Scene 1". Replaced by: a shell form must fit the tier's CEILING (part A table) and hold by F1 (decided table above).
  P100: 211.8 of 300 k per eye; P50: 211.8 of 215 k; P25: 211.8 over 150 k, so the picture form.
- An F stage "HOLDS" here with the stricter line `missed / frames` < 0.005: a wall of discs at arm's length is the
  worst place to miss a frame, and the stage's stand-in shader is cheaper than the real one.
- The picture form is built at EVERY tier, because it is the fallback of the shell and the form the governor steps
  down to. It is the full shell (1,238 cells, the same placement table and the same materials) rendered once at boot
  to the canvas and copied to a 1,024 x 381 texture (S1 E.7: 140 x 52 degrees of the shell, angle-proportional, inside
  the 1,024 x 512 first allowed; ART 7f902e3 builds it from a cube render at boot, E.2): a cockpit screen at most 40 degrees wide then shows 25.6 texels
  per degree, above the eye buffer's 15.2 (`eye_px_per_deg_h`; 1.68 times). It is therefore the same true-density picture, seen on a screen instead of
  round the seat; while it shows, time is stopped and the working view stays submitted (0 extra triangles).
- The shell forms are their own two instanced meshes (the near and the middle cell geometry and programs, no new
  program), filled at boot from the shipped placement table and ordered near to far. They are not the flowing meshes
  with their buffers rewritten: no population buffer is written after the build (S1 audit A-16). S1 D.7's "in no
  particular order" is replaced by this order: it is what keeps the fill near one layer instead of three.
- The narration and label of the step (F-011, F-013, F-008) are the same in all forms; the wording is the content
  expert's.

### D.3 Limits per scene

All values are ceilings; "/" separates per eye and per frame. HYPOTHESIS SOURCE for every triangle and instance figure:
ART part D sheets, R3 rec 3 and Appendix A, rescaled by the tier rule. MEASURED BY (counts, on the Mac):
`bash tools/audit.sh xr=1` today, `bash tools/perf.sh` when built; on the headset: `three.info.*` of the `xrinfo` report
and `render.*` of the `fps` report. Whether a count can be AFFORDED is decided only by the sweep (part G).

| Limit | S0 | S1 | S2 | S3 | S4 | S5 | Hypothesis source | Measured by |
|---|---|---|---|---|---|---|---|---|
| Triangles, P50 (first fallback) | 60 k / 120 k | 180 k / 361 k | 210 k / 421 k | 161 k / 323 k | 67 k / 135 k | 50 k / 100 k | D.2 | `three.info.triangles`, `render.triangles` (per frame) |
| Triangles, P100 (DEFAULT since DC-020) | 60 k / 120 k | 294 k / 587 k | 280 k / 559 k | 231 k / 461 k | 67 k / 135 k | 50 k / 100 k | D.2 | same |
| Triangles, P25 | 60 k / 120 k | 124 k / 248 k | 141 k / 283 k | 127 k / 254 k | 67 k / 135 k | 50 k / 100 k | D.2 | same |
| Draw calls | 37 / 74 | 48 / 96 | 52 / 104 | 47 / 94 | 42 / 84 | 36 / 72 | D.4 | `three.info.calls`, `render.calls` (per frame) |
| Red-cell instances at P50 (P100) | 0 | 2,725 (5,450) | 1,675 (3,350) | 1,675 (3,350) before the replay; 200 (400) trapped in it | 0 | 0 | D.1 | named `Cell_*` meshes: `count` (audit) |
| Platelet instances at P50 (P100) | 0 | 136 (272); 68 at P25 | 84 (168); 42 at P25 | 84 (168) before; 300 + 125 (600 + 250) gathered in the replay | 0 | 0 | one per 20 red cells (F-015; BIO AB-01); the near-wall excess only moves them | same; audit: red : platelets = 20 +/- 1 among the flowing cells |
| White-cell instances at P50 (P100) | 0 | 4 (8) | 2 (4), plus at most 30 monocytes, macrophages and foam cells (not scaled) | 2 (4) | 0 | 0 | ART D.3, D.8 | same |
| Other instances | 0 | true-density shell (S1-07, full shell at P100 and P50): 1,302 in place of the flowing cells | LDL beads 1,500; crystals 300, calcium 100, foam cells 60; droplets 12 | fibrin segments 1,500 (3,000) | stent segments 2,000 | 0 | ART D.7, D.9, D.11, D.13 | same |
| Instances moved by the CPU per frame | 0 | 50 | 100 (plus 300 tracer dots at 30 Hz in S2-09 only: S1 C.6) | 300 | 0 (uniforms only) | 0 | rec 7; S1 | `userData.cpuDriven` meshes: `count` (perf.sh); cost: sweep group E |
| Buffer bytes uploaded per frame, steady state | 0 | 3.2 kB | 6.4 kB | 19.2 kB | 0 | 0 | 64 B per CPU-moved instance (CL-04) | perf.sh upload counters |
| Texture uploads per frame, steady state | 0 | 0 | 0 | 0 | 0 | 0 | AGENTS.md; R3 Q10 | perf.sh upload counters; DC-011 |
| Shader programs in use | 10 | 22 | 28 | 28 | 16 (T-006: the built Scene 4 has 6 device programs + 2 diagrams beside the common ones; S0's 8 in use measured) | 10 | E.3 | perf.sh `programs (in use)`: programs the state's draws pass to `useProgram` over the window. NOT `three.info.programs`, which holds every program warmed at boot (E.3) and is checked against `programs_total` |
| Textures in use, MiB (art + UI) | 44 | 24 | 28 | 28 | 28 | 20 | E.4 | perf.sh `texture_mib (in use)`: ledger bytes of the textures the state's draws bind over the window; the ledger of everything resident is checked against `texture_mib_resident`; `three.info.textures` is a count only |
| Geometry in use, MiB | 4 | 4 | 6 | 6 | 4 | 4 | E.4 | perf.sh `geometry_mib (in use)` (D-016, 2026-12-05): ledger bytes (attributes, morph targets, index) of the geometries the state's draws used over the window plus the instance buffers of the drawn instanced meshes (`src/render/ledger.js` `measureGeometryInUse`; the probe records every `renderBufferDirect` with a draw). NOT the resident total: every scene is built at boot (E.3 step 2), so the resident ledger holds the whole lesson and is checked against `geometry_mib_resident` 16 (E.4); `three.info.geometries` is a count only |
| Fill: opaque layers shaded per pixel, average | 1.3 | 1.5 (2.0 in the true-density moment) | 1.6 | 1.6 | 1.3 | 1.2 | front-to-back order (note 4 of part C); no measurement | cannot be read directly; sweep groups C and F |
| Fill: blended layers that can cover the view | 0 (1 during a fade) | same | same | same | same | same | part C note 5 | perf.sh (transparent objects wider than 60 degrees) |
| Simulation CPU, p95, at 90 Hz | 0 | 0.5 ms | 0.7 ms | 1.0 ms | 0.3 ms | 0 | B.1; S1 H.1 estimates under 0.1 ms in ordinary frames and under 0.3 ms in the worst state (arithmetic, unit cost from R3) | in-page timer around `updateSim`; on the Mac a trend only |
| JS heap growth per minute, steady state | 0 | 0 | 0 | 0 | 0 | 0 | AGENTS.md (no per-frame allocation) | perf.sh: forced collection before and after 60 s; pass line E.6 |
| Audio | synthesised, no files; 88 nodes built once, at most 8 voices sounding, 2 `PannerNode` in every scene; main thread <= 0.1 ms per frame (part E.7) | | | | | | SND part D | DC-SND-06, DC-SND-13 |

Per-frame upload arithmetic: 50 x 64 B = 3.2 kB; 100 x 64 B = 6.4 kB; 300 x 64 B = 19.2 kB (`DynamicDrawUsage`, one
update range). Simulation time at 72 Hz is the 90 Hz value x 1.25.

Simulation allocation, and the conditions of this file on the flow model (S1). Conditions: (1) the 64-entry table
reaches the vertex shader as a uniform array, not as a texture fetched per vertex (a fetch that moves a vertex is paid
in the binning pass as well: CL-07), packed as `vec4[ 16 ]`: the headset offers 256 vertex uniform vectors
(`webgl.limits.MAX_VERTEX_UNIFORM_VECTORS` 256, MEASURED, M1) and a `float[ 64 ]` may take 64 of them, beside three.js's
own matrices, fog and light uniforms. Scene 3 (and the deposit relief of Scenes 2-3, S1 at 869c723) adds the 16 x 16
height array H_dep: packed as `vec4[ 64 ]` (64 vectors; a `float[ 256 ]` could take all 256 and fail to link), rebuilt
only when the plaque state changes, never per frame, never a texture. Sum 16 + 64 = 80 of 256 vectors, with room for
three.js's own (about 20-30, INFERENCE from the r165 chunks; the link of the real program on the headset is the proof); (2) no instance stays in a mesh's `count` that the shader hides or collapses: a
hidden instance costs its full triangle count in vertex work; (3) instances submitted per mesh are at most the numbers
of D.1, whatever the mechanism.

Cost review of S1 (complete, parts A-J; part H is its cost part; all of it is arithmetic and hypothesis, as it says
itself):

- ACCEPTED: S1 H.5 meets the three conditions (uniform array `uPhInv[ 64 ]`; whole-slot windows so that every
  submitted instance draws exactly one cell; clot and LDL sorted by birth time with `count` = number born; counts up to
  3 under each ceiling). S1 G.2's windows (a cell is drawn by the full mesh only while it is within 3 m along its lane)
  replace ART's "tier by the distance of the lane" (art review, finding 3).
- ACCEPTED: one travel variable per frame; buffers ordered by lane distance so that the governor's trim removes whole
  outer lanes (S1 G.2, H.4); tiers built from one sequence so that a tier change keeps the lanes that stay.
- ACCEPTED as ceilings, not lowered: S1 needs about 11 / 45 / 9 CPU-moved instances against the 50 / 100 / 300 of
  the table above. The difference is kept for scan-plate copies, hint and outline heroes and the Scene 3 captures
  until the scenes exist.
- ACCEPTED: the branch tracer updates 100 of its 300 dots per frame (S1 H.1), not 300 on every third frame: a load that
  arrives every third frame decides the p95.
- TAKEN INTO THE SWEEP (S1 H.2's request): the stand-in vertex shader carries the lane chunk's load (G.2), and stage
  C4 of run 2 measures what that load costs. S1 counts about 100 scalar operations per vertex on about 119,000
  vertices x 2 eyes x 2 passes = about 475,000 vertex-shader runs per frame at P100: this is failure 1 of part H, and
  nobody can turn it into milliseconds without the headset.
- NOTED for the label: N is defined on the scan zone (S1 G.6 at 869c723, after the lane-hole fix: class-A area 20.90
  m^2 at 1.20 m): N = 78,375 / full-detail red instances = about 310 at P100 and about 640 at P50 in Scene 1, about 520
  and about 1,000 in Scenes 2-3 (S1 H.3); at P25 about 1,200 and 2,200 (S1: computed 1,244 and
  2,177). The earlier 71,750 (290 / 580 / 1,100) is withdrawn. With P100 the default since DC-020, the label shows about 310 (Scene 1) and about 520 (Scenes 2-3) unless the governor steps down. At P50 the scan zone
  holds about one red cell per cubic metre. Whether that reads as blood is experiment L-2, and it is the reason
  tier_min exists in rule B.3.
- SETTLED by BIO AB-01 (S1 I-14): 272 platelets for 5,450 red cells, 268 as S1's lanes realise them; D.2 is corrected.
- SETTLED (S1 O-04, H.2): the sweep's `vs=full` shader carries S1's vertex load, item for item (G.2).
- S1 supersedes the art bible's thinning figures (1 in 47 / 175 / 810): the label reads S1 G.6's formula.
- SETTLED (UI_RULES J.9 ruling 11, UI-15, UI-17): the design eye is 1.20 m above the wall (S1, F-150) and the worked
  wall of Scenes 2-3 stands 4.2-6.1 m away; the art bible's 1.6-1.85 m eye and 7-11 m stage follow UI_RULES. The
  scan-zone volume and N are computed with 1.20 m (open point 3).

### D.4 Draw calls (HYPOTHESIS; the first thing group D of the sweep replaces)

The old line of this file, "about 100 draw calls", came from third-party guidance of 100-150 for an unnamed Quest
(CL-38); Meta gives one bound, "1,000 would likely run below 72 fps" (CL-37). Neither is a measurement of three.js.

- Design target: 50 / 100. Hard ceiling: 70 / 140. Scene 2's worst state (52 / 104) is over the target and inside the
  ceiling: a flagged exception.
- M4 RESULT (MEASURED, pose-independent: B.5 "M4 measured it"). G.4 line 5 gives 46 + floor( ( 0.18 x 11.11 - 1.3 ) /
  0.00455 ) = 46 + floor( 0.70 / 0.00455 ) = 46 + 153 = 199 per frame (cap 200). DECISION: the hard ceiling STAYS
  140 per frame and the target 100; 199 is not adopted. Reasons: (1) the D meshes are the cheapest possible draw (one
  shared geometry and material), the lesson's draws switch programs and buffers; (2) the dearest reading of the same
  data, R1 -> D1 on the means (7.05 microseconds), with cpu( R1 ) = 1.337 gives 46 + floor( 0.663 / 0.00705 ) = 46 + 94 =
  140 - the old ceiling, now with a measurement under it; (3) every main-thread millisecond not spent on draws goes to
  the simulation and the lesson, whose cost is unmeasured. At 72 Hz the same reading gives 46 + floor( ( 2.5 - 1.337 ) /
  0.00705 ) = 46 + 164 = 210 -> 200; the ceiling stays 140 there too (one table for both rates). Scene 2's 104 is now
  measured to be affordable (104 - 46 = 58 draws x 7.05 = 0.41 ms over R1); it stays flagged only as over the target.
- DC-020 RESULT (G.0b): c_draw 5.0 microseconds by line 5 (4.94 on the means; 7.43 for R1 -> D1), formula limit 204 ->
  200. D2 FAILED line 3 (CPU p95 4.4 ms at 444 calls). DECISION: hard ceiling 140 per frame and target 100, UNCHANGED.
  The dearest reading gives 44 + floor( ( 2.0 - 1.229 ) / 0.00743 ) = 44 + 103 = 147, M4's gave 140: the ceiling is the
  lower of the two. D2 shows what happens past it: 400 extra draws of the cheapest kind use the whole 4.0 ms target by
  themselves, before any simulation or lesson code.
- Rule after the sweep: draws per frame <= calls_base + floor( ( 0.18 x P - cpu_base ) / c_draw ), capped at 200, where
  0.18 x P is the three.js share of B.1 (2.0 ms at 90 Hz, 2.5 ms at 72 Hz) and c_draw is the measured main-thread
  cost of one more draw submission (part G.4). The table above is then re-cut.
- Common = 30 per eye: cockpit 8 (static parts merged per material), UI plates and screens 6, controllers and rays 8,
  lesson overlays 6, glass strips and veil 2. SHELL today: 14-27 per eye (28-54 per frame) with a placeholder cockpit,
  one panel and two controller models; the models alone are about 20 per eye when both are in view. Holding 8 needs the
  controller meshes merged after loading (or a simple procedural handle): owner xr-interaction-engineer, open point 4.
- Scene content per eye: S0 5 (room 2, heart 2, backdrop 1); S1 16 (red cells 3, platelets 2, white cells 2, CPU-moved
  cells 3, scan plate 2, wall 3 with the closing shell merged into the far ring, points 1); S2 20 (red 3, platelets 1,
  white 1, CPU-moved 3, LDL 2, halos 1, wall 3, lumen patch 1, cut-away block 1, core 1, cap 1, crystals with calcium 1,
  foam cells 1); S3 replay 15 (mound, activated platelets, fibrin, trapped cells, dark mass, passing platelets: 6;
  CPU-moved 2, wall 3, patch and hero cap 2, scan plate 2); S4 10; S5 4. Each scene's limit is common + content + 2.

### D.5 Machine-readable limits (read by `tools/perf.sh`; change them only together with the tables above)

T-006 (2026-12-04): rows `S3-replay` and `S4` revised from the BUILT counts (ART J.4, J.5; D.2 rows "REVISED"), rows
`S2-calm` and `S3-calm` added (D.2); every Scene 2-4 state a scene offers as a `perfStates` preset must use one of these
ids (or get its row here first). `eye_px_per_deg_h` / `eye_px_per_deg_v` are the measured densities of part C note 1 (read by `audit:canvas-density`
and every px check; UI_RULES J.9). DC-020 (D.1 "DC-020 outcome"): `default_tier p100`, and every state line carries
`triangles_p100` beside `triangles_p50` (the rows of D.3). Before DC-020: after M4 (D.1, D.4) `default_tier` stayed `p50` (the guaranteed tier) until DC-020 meets the condition of D.1; then
this one key becomes `p100`. `draws_hard` 140 and `draws_target` 100 are unchanged and now rest on c_draw (D.4).

D-016 (2026-12-05): `geometry_mib` of a state line is the geometry IN USE in that state (D.3 row "Geometry in use"),
measured as `texture_mib (in use)` already is; `geometry_mib_resident` 16 stays the ceiling of the resident total (every
scene built at boot). Before D-016, `tools/perf.sh` compared the resident total with the state row, so the S0 / S1 rows
(4 MiB) failed on 5.54 MiB that Scenes 2-5 held. The rows themselves are unchanged.

<!-- perf-budget:begin -->
```
unit per_frame
eye_px_per_deg_h 15.2
eye_px_per_deg_v 13.3
default_tier p100
tier_ceiling_triangles p100 600000
tier_ceiling_triangles p50 430000
tier_ceiling_triangles p25 300000
draws_target 100
draws_hard 140
state S0 triangles_p50 120000 triangles_p100 120000 draws 74 programs 10 texture_mib 44 geometry_mib 4 cpu_instances 0
state S1-work triangles_p50 361000 triangles_p100 587000 draws 96 programs 22 texture_mib 24 geometry_mib 4 cpu_instances 50
state S1-density triangles_p50 424000 triangles_p100 424000 draws 76 programs 22 texture_mib 24 geometry_mib 4 cpu_instances 0
state S1-density-still triangles_p50 361000 triangles_p100 587000 draws 96 programs 22 texture_mib 24 geometry_mib 4 cpu_instances 0
state S1-calm triangles_p50 130000 triangles_p100 130000 draws 72 programs 22 texture_mib 24 geometry_mib 4 cpu_instances 0
state S2-flow triangles_p50 327000 triangles_p100 465000 draws 104 programs 28 texture_mib 28 geometry_mib 6 cpu_instances 100
state S2-cut triangles_p50 421000 triangles_p100 559000 draws 104 programs 28 texture_mib 28 geometry_mib 6 cpu_instances 100
state S2-lapse triangles_p50 283000 triangles_p100 283000 draws 104 programs 28 texture_mib 28 geometry_mib 6 cpu_instances 100
state S3-pre triangles_p50 323000 triangles_p100 461000 draws 94 programs 28 texture_mib 28 geometry_mib 6 cpu_instances 300
state S3-replay triangles_p50 222000 triangles_p100 288000 draws 94 programs 28 texture_mib 28 geometry_mib 6 cpu_instances 300
state S2-calm triangles_p50 254000 triangles_p100 254000 draws 104 programs 28 texture_mib 28 geometry_mib 6 cpu_instances 0
state S3-calm triangles_p50 222000 triangles_p100 288000 draws 94 programs 28 texture_mib 28 geometry_mib 6 cpu_instances 0
state S4 triangles_p50 135000 triangles_p100 135000 draws 84 programs 16 texture_mib 28 geometry_mib 4 cpu_instances 0
state S5 triangles_p50 100000 triangles_p100 100000 draws 72 programs 10 texture_mib 20 geometry_mib 4 cpu_instances 0
state R-room triangles_p50 273000 triangles_p100 283000 draws 90 programs 22 texture_mib 32 geometry_mib 6 cpu_instances 300
state R-effort triangles_p50 273000 triangles_p100 283000 draws 90 programs 22 texture_mib 32 geometry_mib 6 cpu_instances 300
state R-scar triangles_p50 277000 triangles_p100 287000 draws 90 programs 22 texture_mib 32 geometry_mib 6 cpu_instances 300
state R-true triangles_p50 270000 triangles_p100 270000 draws 90 programs 22 texture_mib 32 geometry_mib 6 cpu_instances 300
state R-lens triangles_p50 301000 triangles_p100 329000 draws 102 programs 22 texture_mib 32 geometry_mib 6 cpu_instances 300
state M-narrow triangles_p50 273000 triangles_p100 283000 draws 102 programs 22 texture_mib 32 geometry_mib 6 cpu_instances 300
state M-clot-lens triangles_p50 305000 triangles_p100 334000 draws 106 programs 22 texture_mib 32 geometry_mib 6 cpu_instances 300
state M-stent triangles_p50 291000 triangles_p100 302000 draws 96 programs 22 texture_mib 32 geometry_mib 6 cpu_instances 300
state R5-build triangles_p50 289000 triangles_p100 300000 draws 102 programs 22 texture_mib 32 geometry_mib 6 cpu_instances 300
state R-calm triangles_p50 262000 triangles_p100 262000 draws 90 programs 22 texture_mib 32 geometry_mib 6 cpu_instances 0
state V-body triangles_p50 230000 triangles_p100 230000 draws 82 programs 22 texture_mib 32 geometry_mib 6 cpu_instances 0
state V-body-calm triangles_p50 230000 triangles_p100 230000 draws 82 programs 22 texture_mib 32 geometry_mib 6 cpu_instances 0
state V-chest triangles_p50 210000 triangles_p100 210000 draws 80 programs 22 texture_mib 32 geometry_mib 6 cpu_instances 0
state V-lad triangles_p50 200000 triangles_p100 200000 draws 82 programs 22 texture_mib 32 geometry_mib 6 cpu_instances 0
state V-artery triangles_p50 165000 triangles_p100 175000 draws 80 programs 22 texture_mib 32 geometry_mib 6 cpu_instances 300
state V-artery-stent triangles_p50 185000 triangles_p100 195000 draws 86 programs 22 texture_mib 32 geometry_mib 6 cpu_instances 300
state V-ride triangles_p50 410000 triangles_p100 600000 draws 96 programs 22 texture_mib 24 geometry_mib 6 cpu_instances 0
state V-ride-calm triangles_p50 190000 triangles_p100 190000 draws 72 programs 22 texture_mib 24 geometry_mib 6 cpu_instances 0
glass_share_v_body 0.1
glass_share_v_chest 0.45
glass_share_v_lad 0.2
ride_missed_ratio_max 0.005
ride_interval_periods_max 2.5
ride_p95_periods_max 1.1
programs_total 40
texture_mib_resident 96
geometry_mib_resident 16
texture_uploads_per_frame 0
texture_uploads_event_per_frame 1
texture_upload_bytes_max 2097152
texture_upload_events_per_s 1
network_fetches_in_session 0
fullscreen_passes 0
blended_fullview_layers 1
heap_growth_kb_per_min 100
platelets_per_red 0.05
audio_nodes 88
audio_panner_nodes 2
audio_voices_sounding 8
audio_file_bytes 0
main_chunk_bytes 1000000
main_chunk_gzip_bytes 280000
student_js_bytes 1600000
student_js_gzip_bytes 505000
headset_path_bytes 2400000
```
<!-- perf-budget:end -->

Owner decision D-032 (2026-12-05): `headset_path_bytes` raised from 2,000,000 to 2,400,000 B so the baked E-002 heart
(GLB 223,956 B + 2 x 512^2 WebP 117,782 B) ships at full quality; the E-001 GLB (390,448 B) leaves the repository.
quest-render-engineer re-derives the student JS rows (D-027) from the new ceiling at its next edit.
DONE 2026-12-05 (T-007 fix round, D-033 item 5): `student_js_bytes` 1,300,000 -> 1,600,000 and `student_js_gzip_bytes`
380,000 -> 505,000 (mirror in `src/render/budget.js`), derived in E.1 (row "Student JavaScript") from the 2,400,000 B
ceiling by D-027's method; the release projection fits with the E-003 heart after the controller models are packed and
the E-001 GLB leaves the production copy (E.1 "Release projection").

### D.6 Update 01 states (T-007, D-018): PLANNED rows, in the machine block since Wave B1

Added 2026-12-05 15:05 +0800 inside D-016 (no ceiling changed; `programs_total` stays 40). Working, conditions and
alternatives: `docs/reviews/render-2026-12-05-U01-budget.md`. These rows are PLANNED (ARITHMETIC on allowances; nothing
built). Wave B1 (2026-12-05 16:00 +0800, T-007 step 5) moved them into the D.5 block together with their mirror in
`src/render/budget.js` (`budget-module-mirrors-D.5` compares the two); `tools/perf.sh` checks a row only for a state a
page offers as a preset, so the rows wait for the room's presets (Wave B2 / C) without failing anything. `M-narrow` is
the narrowed model with the lens CLOSED (the lens open at the throat is measured as `R-lens`); `R-calm` has the lens
closed and the cells hidden. When the first built counts exist, each row is revised from them (as T-006 did for S3 and
S4). Building blocks per eye (k triangles):

| Block | k triangles per eye |
|---|---|
| common | 40.0 |
| room (one atlas mesh) | 30.0 |
| cutaway model walls (generalised `Bio_TreatmentModel`) | 20.0 |
| model cells, V at k = 1 (600 red low discs + 30 platelets + 6 white cells, 1 per 20, F-015) | 10.6 |
| true-size fluid | 4.0 |
| two hearts (one shared geometry) | 2 x 20.0 |
| heart slice | 2.0 |
| labels and gauges | 1.0 |
| magnifier fixed | 5.0 |
| magnifier cells, V | 18.0 |
| fragments | 2.1 |
| tools on the model | 9.0 |
| Scene 5 kit | 8.0 |

| State (planned id) | Triangles P50 / P100, per frame | Draws per frame | Programs in use | Textures in use, MiB | Geometry in use, MiB | CPU-moved instances |
|---|---|---|---|---|---|---|
| R-room | 273,000 / 283,000 | 90 | 22 | 32 | 6 | 300 |
| R-effort | 273,000 / 283,000 | 90 | 22 | 32 | 6 | 300 |
| R-scar | 277,000 / 287,000 | 90 | 22 | 32 | 6 | 300 |
| R-true | 270,000 / 270,000 | 90 | 22 | 32 | 6 | 300 |
| R-lens | 301,000 / 329,000 | 102 | 22 | 32 | 6 | 300 |
| M-narrow | 273,000 / 283,000 (lens open: as R-lens) | 102 | 22 | 32 | 6 | 300 |
| M-clot-lens (worst) | 305,000 / 334,000 | 106 | 22 | 32 | 6 | 300 |
| M-stent | 291,000 / 302,000 | 96 | 22 | 32 | 6 | 300 |
| R5-build | 289,000 / 300,000 | 102 | 22 | 32 | 6 | 300 |
| R-calm | 262,000 / 262,000 | 90 | 22 | 32 | 6 | 0 |

Draw limits are the planned count + 2 per eye (D.4 rule). M-clot-lens (51 / 102 planned) is over the design target of
100 and under the hard 140: a flagged exception like S2. P25 at most 145.3 k per eye (M-clot-lens). The magnifier is
never offered in M-stent or R5-build: it would take P25 over 150. Resident after Update 01, planned:
- programs 39 of 40 (- `Scene4_ExhibitGlass`, + `Bio_HeartModel`; conditions C1-C4 of the review);
- textures about 77 MiB of 96;
- geometry about 8.5 MiB of 16.

The S0 row is replaced by R-room when the room replaces Scene 0.

### D.7 Update 02 states (T-008, D-036, D-040): rows in the machine block since Wave B (2026-12-08)

Wave B (2026-12-08, quest-render-engineer; render review V02 addendum B): the levels of ART_BIBLE V.9.4.1 are defined
well enough to be checked, so their rows are in the D.5 block with their `src/render/budget.js` mirror:

| State id (D.5) | Level | Triangles P50 / P100, per frame | Draws | Programs in use | Textures in use, MiB | Geometry in use, MiB | CPU-moved |
|---|---|---|---|---|---|---|---|
| `V-body` | L0: room, glass body (skin + lungs + kidneys + ribs), tree, in-body heart, ECG | 230,000 / 230,000 | 82 | 22 | 32 | 6 | 0 |
| `V-body-calm` | L0, beat and flow frozen | 230,000 / 230,000 | 82 | 22 | 32 | 6 | 0 |
| `V-chest` | L1: the body at 2.5x round the heart, studio cove, room hidden | 210,000 / 210,000 | 80 | 22 | 32 | 6 | 0 |
| `V-lad` | L2: the LAD on the in-body heart at 5x; skin and ribs off by draw range, lungs on; column and plug | 200,000 / 200,000 | 82 | 22 | 32 | 6 | 0 |
| `V-artery` | L3: the cutaway at 40x (Update 01's, as built) | 165,000 / 175,000 | 80 | 22 | 32 | 6 | 300 |
| `V-artery-stent` | L3 with balloon and stent (V6-01, V6-02) | 185,000 / 195,000 | 86 | 22 | 32 | 6 | 300 |
| `V-ride` | L4: any of rides 1-3 (SCENES V.5: the same healthy lane, no deposit, stent or clot in view) | 410,000 / 600,000 | 96 | 22 | 24 | 6 | 0 |
| `V-ride-calm` | L4, travel and flow stopped, cells hidden | 190,000 / 190,000 | 72 | 22 | 24 | 6 | 0 |

Working (k triangles per eye; draws per eye + 2 per D.4's rule):
- `V-body`: common 40 + room 15 + `Body_Skin` 10 + tree 25 + heart 20 + labels 1 + ECG 0.5 = 111.5 (223 k per frame;
  row 230 k). Draws: common 30 + room 2 + skin 1 + tree 1 + heart 1 + label 1 + badge 1 + ECG 2 = 39, + 2 = 41 per eye.
- `V-chest`: the room is hidden by visibility (covered frame) and the cove draws (1 k, 1 draw): 97.5 (195 k; row 210 k);
  38 + 2 per eye.
- `V-lad`: as `V-chest` with the skin's draw range cut to the lungs (about 2 k) and the plug / column (0.2 k, 1 draw):
  about 90 (180 k; row 200 k); 39 + 2 per eye. The tree is one mesh whose bounding sphere holds the whole body, so all
  of it is submitted at 5x: it is counted whole.
- `V-artery`, `V-artery-stent`: D.7's planned values. `cpu_instances` 300 as the Update 01 cutaway rows (`M-*`): the
  zero of rule V-R5 binds the RIDES only.
- `V-ride`: D.7's `V-ride-1` (the healthy lane), now one row for every ride. P100 equals the tier ceiling: a ceiling,
  not a target; rides are built at P50 (`RIDE_TIER`, V-R7).

Superseded or still planned (NOT in the machine block):
- `V-hearts` (two hearts): superseded by D-040 (one heart, in the body).
- `V-ride-2` (deposit shoulder in view) and `V-ride-3` (struts in view): only if a ride ever shows the deposit's slope or
  the struts (ART V.4.3 options); SCENES V.5 shows neither. Values stay below as planned.

New D.5 keys (mirrored), read by the Wave C checks:
- `glass_share_v_body` 0.10, `glass_share_v_chest` 0.45, `glass_share_v_lad` 0.20: `Body_Skin`'s BLENDED FRAGMENTS per
  eye-buffer pixel in an `xr=1` capture, every layer of the one draw added (lungs, kidneys, ribs and skin; the lungs
  under the skin count twice). This replaces V-R3's skin-only 10 % / 40 % (addendum B ruling 2).
- `ride_missed_ratio_max` 0.005, `ride_interval_periods_max` 2.5, `ride_p95_periods_max` 1.10: V-R6 as revised in
  addendum B ruling 5 (the planned "p99 <= period" would fail the idle shell, whose p95 is 1.04-1.05 P after the M2
  calibration; "no frame above two periods" is written as "no interval of 2.5 periods or more" = never two vsyncs missed
  in a row, because one miss reads 2 P plus timestamp jitter). Judged on HEADSET reports only, per ride window
  (`src/render/motion-window.js`); a desktop run reports them as INFO.

The text below is the Wave A plan as written (2026-12-07); where it differs from the above, the above wins.

#### D.7 (Wave A) planned rows

Added 2026-12-07 19:20 +0800 by quest-render-engineer (T-008 Wave A). No ceiling changed: `programs_total` stays 40 and
`headset_path_bytes` stays 2,400,000. Working, forms compared, conditions and the byte plan:
`docs/reviews/render-2026-12-07-V02-budget.md`. PLANNED = ARITHMETIC on allowances; nothing is built. Wave B moves each
row into the D.5 block together with its `src/render/budget.js` mirror. A row without its mirror FAILs
`budget-module-mirrors-D.5`.

Building blocks per eye (k triangles):

| Block | k triangles per eye |
|---|---|
| common | 40.0 |
| bright minimal room | 15.0 |
| glass skin (`Bio_GlassShell`) | 10.0 |
| vessel tree (one mesh, `Bio_HeartModel`) | 25.0 |
| heart (life size or 3x, E-003 geometry) | 20.0 |
| labels | 1.0 |
| cutaway walls; its cells V; balloon and stent on it | 20.0; 10.6; 9.0 |
| ride wall: Scene 1 rings + near band along the lane | 47.8 |
| ride cells V: Scene 1 226.2 (Scenes 2-3 138.3) + finer near LOD 8.0 | 234.2 (146.3) |
| deposit shoulder (ride 2) / stent struts (ride 3) | 15.0 / 5.0 |

| State (planned id) | Triangles P50 / P100, per frame | Draws per frame | Programs in use | Textures in use, MiB | Geometry in use, MiB | CPU-moved instances |
|---|---|---|---|---|---|---|
| V-body | 230,000 / 230,000 | 78 | 22 | 32 | 6 | 0 |
| V-body-calm | 230,000 / 230,000 | 78 | 22 | 32 | 6 | 0 |
| V-chest (art L1-a; skin share <= 40 %) | 230,000 / 230,000 | 78 | 22 | 32 | 6 | 0 |
| V-hearts (only if two hearts stay) | 200,000 / 200,000 | 76 | 22 | 32 | 6 | 0 |
| V-artery (cutaway 40x, no lens) | 165,000 / 175,000 | 80 | 22 | 32 | 6 | 0 |
| V-artery-stent | 185,000 / 195,000 | 86 | 22 | 32 | 6 | 0 |
| V-ride-1 | 410,000 / 600,000 | 96 | 22 | 24 | 6 | 0 |
| V-ride-2 (stops before the narrowing) | 360,000 / 500,000 | 104 | 28 | 28 | 6 | 0 |
| V-ride-3 (reopened artery) | 420,000 / 600,000 | 98 | 24 | 28 | 6 | 0 |
| V-ride-calm | 190,000 / 190,000 | 72 | 22 | 24 | 6 | 0 |

Conditions with the rows (review sections 1-4):
- V-C1: the vessel tree is drawn by `Bio_HeartModel` (band codes, uniform-gated).
- V-C2: the ride moves `Ride_Root` (xr UI_RULES J.16 ruling 2) over a finite pre-built stretch. No geometry end or LOD
  edge comes nearer than 20 m. The near band runs along the whole lane. There is never a treadmill wrap.
- V-R3: the skin's share of the eye buffer is at most 10 % in V-body and at most 40 % in V-chest. The skin is never
  drawn in a ride, a calm state or the cutaway level. `Body_Skin` is the one named exception to `transparentFullView`.
- V-R5: rides are GPU-only, with no upload, redraw, governor step, material swap or allocation inside a ride window.
- V-R6: a ride window passes only with missed / frames < 0.005, no frame above two periods, and p99 <= period.
- V-R7: rides run at P50 until DC-V02-R1 holds at P100. The P100 values of rides 1 and 3 equal the tier ceiling: they
  are ceilings, not targets.

Resident, planned:
- programs 39 + `Bio_GlassShell` = 40 of 40 if no Update 01 key leaves the V02 build; 35-38 with the cuts of SCENES
  V.8 (review section 4);
- textures about 77 MiB of 96;
- geometry about 8.5 MiB of 16.

Bytes (E.1; review section 3): Update 02 adds an ESTIMATED 97-187 kB.
- SCENES V.8's cuts plus a route-filtered string table (L-9) free about 147 kB of JavaScript: the worst case fits by
  only 3 kB.
- With the controller-PNG lever (L-10, about -100 kB) the margin is 103-193 kB.
- The vessel tree ships as a centreline table, not as a mesh in the GLB.
- The main chunk takes no Update 02 code and no new string before L-9.

### D.8 T-009 wave 2 (D-046..D-048): the slate backdrop, the approach and the 100x lengthwise section - limits

Written 2026-12-09 18:31 +0800 by quest-render-engineer. No ceiling and no D.5 row changes: the approach runs between
`V-body` (L0) and `V-lad` (L2) and must stay inside the larger of their rows in every frame; the section is `V-artery` /
`V-artery-stent` (L3). What changes is FILL, so the limits below are about blended layers and fragment work.

MEASURED on the Mac (counts and pixel shares, not speed; HEAD 026d840 + D-048; `?dev=u02-art&room=xr&cockpit=0&vessels=0`
in emulated XR, the glass alone, share of pixels that differ from the clear colour `#1D2733`): skin silhouette plus
organs L0 0.047, L1 (2.5x) 0.109, L2 (5x, lungs only) 0.051 of the eye buffer; the whole L0 body view (vessels on) 26
draws, 102,896 triangles per frame; L1 18 draws, 102,472. The glass is ONE FrontSide blended draw (`Body_Skin`), so its
layers per pixel are about 1 (skin) + 1 where the lungs, kidneys or ribs lie behind it. The backdrop colour costs
nothing (a clear colour); a dark ground only shows blending and sorting errors more.

Approach (xr `src/core/approach.js`; the WORLD scales 1x -> 2.5x -> 5x round the heart, the head frame still):
- AP-1 Blended fragments (every blended layer added: skin, lungs, kidneys, ribs, streaks if blended) <= 0.60 per
  eye-buffer pixel in EVERY frame of a glide; at the rest levels the D.7 keys still hold (`glass_share_v_body` 0.10,
  `_v_chest` 0.45, `_v_lad` 0.20). Judged on captures at factors 1, 1.5, 2.5, 3.5, 4.5 and 5 (qa; the same pixel
  share as above, plus the organs' extra layer).
- AP-2 The eye never passes through the glass. A FrontSide surface crossing the near plane covers the WHOLE view as one
  blended layer (D.5 `blended_fullview_layers` 1 is then used up) and shows a sliced edge. The skin's opacity uniform
  ramps to 0 before its nearest point comes within 0.5 m (world, after scaling) of the eye, and the draw range is cut
  to the lungs (the `V-lad` form) only when that opacity is 0: no pop, no program change.
- AP-3 A glide is a motion window: xr calls `beginMotionWindow('approach-in' | 'approach-out')` /
  `endMotionWindow` (src/render/motion-window.js) like the ride, so the governor never steps inside it and the
  headset read-out judges it by the ride rules (`ride_missed_ratio_max` 0.005, `ride_interval_periods_max` 2.5,
  `ride_p95_periods_max` 1.10): ATW does not hide a dropped frame of a growing world.
- AP-4 Inside a glide only uniforms and the world matrices of the scaled roots change: no material or program swap,
  no visibility change that changes the program set, no texture or buffer upload, no geometry rebuild, no
  allocation (V-R5). Programs constant across the window (perf.sh `programs-constant-in-window`).
- AP-5 CPU: one matrix write per scaled root per frame; the scaled subtrees together hold at most 60 objects (an
  `InstancedMesh` counts once). Desktop proxy: `cpu p95` of a glide window at most 0.3 ms above the still L0 state.
- AP-6 Foveation stays 'still' (0) for the whole glide (B.4: never changed in a visible scene); fog stays the room fog
  (60 / 120 m: nothing hazed at any factor; the floor pool at 5x is a 16 m disc, still inside 60 m).

Lengthwise section (art `src/bio/cutaway.js`, `model-material.js`; sim live clot; 2.5x larger, 50-55 degrees wide):
- SE-1 Rows: `V-artery` 175,000 / `V-artery-stent` 195,000 triangles per frame at P100, 80 / 86 draws, 22 programs in
  use, 40 resident, at most 300 CPU-moved instances. The larger section shows its cells through the SAME instanced
  meshes (count, not new meshes); if the new N needs more, the row is re-derived here first.
- SE-2 The cut faces and walls stay OPAQUE and depth-writing; the section may cover up to about 35 % of the eye
  buffer (55 x 30 degrees of about 100 x 100). Its fragment work per pixel may not grow: striation, foam speckle and
  crystal glints come from the existing maps or at most ONE added texture sample, no added per-fragment noise octaves
  or loops; glints are specular in the material, never additive sprites or a bloom.
  AMENDED 2026-12-10 (review `docs/reviews/render-2026-12-10-wave2.md` 3.2): art cb6a932 added value-noise calls
  (lining and cut face 1, core 2, clot 5) to `Bio_TreatmentModel`. ACCEPTED while the section covers at most 0.20 of
  the view (measured 0.06-0.08) and DC-W5-SECTION holds B.2; past that, or on a miss, they become one sample of a
  64 x 64 RGBA noise texture made at load.
- SE-3 Blended layers in the section: at most 2 deep, together over at most 25 % of the eye buffer (the clot's
  translucent tail, the L2 overlay hatch); cells, platelets and the clot's platelet head stay in the alpha-to-coverage
  opaque pass their program already uses. Fibrin threads: thin opaque ribbons, not 1-pixel GL lines (uneven width
  and no MSAA on the Quest).
- SE-4 Live clot: preallocated buffers; growth by instance `count`, `drawRange` and uniforms (one clock per frame,
  bio V3.1); at most 64 B x CPU-moved instances of buffer upload per frame (`buffer_bytes_per_frame`), no texture
  upload or geometry rebuild while it is visible.
- SE-5 Hidden parts (the ring section on its arm, the overlay hatch when off) are hidden by `visible = false`, never
  by alpha 0 (an alpha-0 blended surface still costs its fill).

Glass on the slate: G-1 the body keeps ONE glass draw: no second shell, no additive rim or halo layer, no back faces,
no depth-write change; D-044's alphas stay (D-048: glass unchanged). G-2 the floor pool (xr) is one opaque disc,
MeshBasic + a 128 x 128 canvas map made at load (the logo's program key: 0 new programs; about 85 KiB with mips;
registered for the warm-up; never redrawn).

Device checks owed (the main session queues them in DEVICE_CHECKS.md): on the headset with
`https://<IP>:8081/?preview=1&u02=1&fps=1`, run W2 (approach in), W3 (ride), W4 (hold to 65) and the approach out;
then `bash tools/device-report.sh --kind fps --device`: each `approach-*` and `ride-*` window must PASS the
ride rules above, and W4's steady state must hold B.2 at 90 Hz. GAP (2026-12-09): no read-out carries the windows yet
(`getMotionWindows()` / `judgeMotionWindow()` of src/render/motion-window.js have no caller); qa wires them into the
`fps` report (src/dev/fps-hud.js) before this device check is run, else only the whole-run B.2 numbers exist.

D.8 addendum 2026-12-10 (ride hitch; review `docs/reviews/render-2026-12-10-ride-hitch.md`). HEADSET (Quest 3, Quest
Browser 157, 25d964a): `approach-in` PASS (1 miss of 793, 1.54 P), `approach-out` PASS (0 of 795, 1.126 P); `ride`
FAIL on the interval rule only (2 misses of 2,696, longest 29.44 ms = 2.65 P, p95 1.058 P). Cause found by a GL trace:
the «Бодит цус» press swapped the three ride meshes to geometries never drawn before (geometries 208 -> 211 on the
headset), so the press frame made 6 buffers and 3 vertex-array objects AND uploaded the strip canvas. Fixed by
`userData.warmGeometries` (E.3): the boot pass now ends at 211 geometries, the ride window creates none. Residual
inside the window (not render code): 4 canvas uploads at one per frame (strip 1280 x 128 at the offer, the press and
the release; the caption 1024 x 212 at the offer), each with its mip chain. V-R5's "no canvas redraw" is NOT met by
them; ruling: tolerated while each stands alone in its frame (the upload gate, `src/scenes/upload-gate.js`) and the
window passes V-R6 on the headset; if it does not, they go out of the window (pre-drawn strip states, caption before
the window opens). New per-window diagnostics (src/render/motion-window.js): `maxAtMs` (when the longest interval
ended, ms after the window opened), `resourceChanges` (frames in which renderer.info's programs / geometries /
textures changed: must be 0) and `maxAfterChange`; qa adds them to the `fps` report.

D.8 addendum 2026-12-11 (D-049 "closer", xr 5783f34; review `docs/reviews/render-2026-12-11-d049.md`). MEASURED on the
Mac (IWER left-eye frustum 101.7 x 75 degrees, real materials counted per fragment by stencil; scratch worktrees of
90b411c, 03408f6 and HEAD 053826e). L2 (heart 2.8 -> 2.3 m): `Body_Skin` 0.0445 -> 0.0649 blended fragments per pixel
(`glass_share_v_lad` 0.20: PASS), everything under `Body_Root` 0.068 -> 0.099 of the view, 52 draws / 94,402 triangles.
Approach: one glide L0 -> L2 of 9.83 s (was 8.85); AP-1 peak 0.383 at factor 5 with the full skin (was 0.303; PASS);
approach-out 0.071 at most (lungs only through the glide); AP-2 nearest skin 1.833 m (PASS); `resourceChanges` 0 in both
windows; AP-4 FAIL by the letter: the reading card's 855 x 747 canvas uploads in the first frame of `approach-in` (W1's
caption queued behind the strip); patch `.claude/state/render-d049-glide-upload.patch` moves it one frame earlier
(checked). L3 at 1.30 m, tilt 15: section share 0.072 -> 0.135-0.137 (SE-2 limit 0.20: PASS, margin 0.063); raster
fragments per covered pixel 2.33 -> 2.44 (W7 balloon 2.61), depth-passing 1.011 -> 1.012 (W7 1.071): no shading
overdraw added; 46-50 draws, 59.0-61.4 k triangles (SE-1 PASS); 0 blended fragments in the section (SE-3 PASS). Card
`UI_SideCard`: one 855 x 747 canvas for both forms: 2,554,740 B per upload against `texture_upload_bytes_max` 2,097,152:
FAIL (19 uploads in one play-through, each alone in its frame); 3.25 MiB resident with mips (was 1.95); perf.sh never
judges it (no route V `perfStates`). Device checks owed: DC-W2-APPROACH and DC-W5-SECTION re-run, DC-D049-CARD (review
part 7).

## E. Global limits

### E.1.0 RELEASE LEDGER (T-009, 2026-12-09 18:31 +0800, quest-render-engineer; supersedes every "release projection" below)

What ships: route V (D-036, T-008/T-009). A route V visit fetches exactly `index.bundle.js` + `boot-scene1` +
`boot-shared` + `boot-u02` (MEASURED: perf.sh `route_v_chunks` line, Resource Timing of a `preview=1&u02=1` page;
`boot-preview` and `boot-room` are not fetched). `tools/perf.sh --prod` sums exactly these four files as
`student_js_bytes` (every boot chunk reachable from the entry except `boot-preview*` / `boot-room*`). So:

- THE RELEASE GATE is the pair of lines `student_js_bytes` and `student_js_gzip_bytes` of `bash tools/perf.sh --prod`
  (limits 1,600,000 B and 505,000 B gzip, unchanged). perf.sh prints the headroom as `release_headroom`.
- `main_chunk_bytes` / `main_chunk_gzip_bytes` must ALSO be green at release (structural rows: what must arrive before
  anything runs; perf.sh is RED while they fail). Moving code from the main chunk into `boot-u02` fixes them without
  touching the gate.
- `headset_path_bytes` (D-032, 2,400,000 B, the owner's ceiling) holds by itself while the non-JS files on the path stay
  at or under 2,400,000 - 1,600,000 = 800,000 B (today 751,241 B).
- The INFO lines "... with boot-preview and boot-room as well (every route; not the release gate)" price shipping
  Update 01 and Scenes 2-5 BESIDE route V. Nobody has decided that; they are not a gate.

LEDGER 2026-12-10 (current; HEAD 1a6a6d6 + the Scene 0 chunk move, production build, `bash tools/perf.sh --prod
--state shell preview=1 u02=1`, scratch worktree, port 8093; gzip = each file at level 9 alone). The move: Scene 0's
world, script and outlines (`src/scenes/world0.js`, `scene0.js`, `p0-outline.js`; imported only by
`src/scenes/lesson-app.js`) are now dynamic imports in the `boot-scene1` group, awaited with Scene 1 before anything
is built; `pages.js`, `pictures.js` and `u01-exhibits.js` follow them into `boot-shared`. Every route that builds
Scene 0 fetched `boot-scene1` already (route V too: `createLessonApp` builds world0, world1, Scene 0 and Scene 1 on
every route, and route V's lesson takes `scene0`), so nothing new is fetched and the order of the boot is unchanged.

| Row | Before (1a6a6d6) | After | Change | Limit | Left |
|---|---|---|---|---|---|
| main chunk `index.bundle.js` | 1,002,876 / 278,738 gz | 972,447 / 268,285 gz | -30,429 / -10,453 | 1,000,000 / 280,000 | 27,553 / 11,715: PASS |
| `boot-scene1` | 64,596 / 35,946 | 85,773 / 42,617 | +21,177 / +6,671 | inside student JS | - |
| `boot-shared` | 266,981 / 92,540 | 276,464 / 95,595 | +9,483 / +3,055 | inside student JS | - |
| `boot-u02` | 191,620 / 78,859 | 191,620 / 78,859 | 0 | inside student JS | - |
| STUDENT JS = route V visit (THE GATE) | 1,526,073 / 486,083 | 1,526,304 / 485,356 | +231 / -727 | 1,600,000 / 505,000 | 73,696 / 19,644 |
| headset path | 2,277,314 | 2,277,545 | +231 | 2,400,000 | 122,455 (non-JS 751,241) |

LEDGER 2026-12-11 (D-049 follow-up; production builds, `bash tools/perf.sh --prod --state shell preview=1 u02=1`,
scratch worktrees; review `docs/reviews/render-2026-12-11-d049.md` part 5). D-049 alone (5783f34 against 03408f6):
`boot-u02` +1,445 B (+614 gzip by `gzip -9`), every other chunk identical.

| Row | 90b411c (D-049) | 053826e | 519b1da | Limit | Left at 519b1da |
|---|---|---|---|---|---|
| main chunk | 973,735 / 268,718 gz | 973,735 / 268,718 | 973,735 / 268,718 | 1,000,000 / 280,000 | 26,265 / 11,282: PASS |
| STUDENT JS (THE GATE) | 1,538,194 / 492,008 | 1,538,567 / 492,160 | 1,538,799 / 492,235 | 1,600,000 / 505,000 | 61,201 / 12,765: PASS |
| headset path | 2,289,435 | 2,289,808 | 2,290,040 | 2,400,000 | 109,960: PASS |

The gzip headroom (12,765 B) is now near the 11,000 B gzip reserve of the wave 2 allowance below.

LEDGER 2026-12-11 GLSL (quest-render-engineer; `bash tools/perf.sh --prod --state shell preview=1 u02=1`, scratch
worktree of HEAD 347432c, port 8095; gzip = each file at level 9 alone). Two production-only build changes, no source
change, no new dependency (webpack.config.cjs `module.rules` and `optimization.minimizer`):
(a) `tools/glsl-minify-loader.cjs`: in every `/* glsl */` template of `src/` and of three.module.js, and in the string
values of three's `ShaderChunk`, whitespace at the start and end of each line, blank lines and `//` comments are
removed; nothing else (no token, no newline between two code lines, `#define` / `#include` lines intact, the
template's first line kept, a template with a backslash or a GLSL block comment left as written). Proof: a script
compared all 68 marked templates (26 files) and 141 ShaderChunk strings before and after: identical non-blank,
comment-free lines, identical JS outside the templates. (b) terser `compress.passes` 3 (webpack's default is 2).
Development builds (dev server, shots, audits on 8081) are unchanged.

| Row | Before (347432c) | (a) only | (a) + (b) = after | Change | Limit | Left after |
|---|---|---|---|---|---|---|
| main chunk | 973,869 / 268,784 gz | 963,513 / 267,745 | 963,496 / 267,636 | -10,373 / -1,148 | 1,000,000 / 280,000 | 36,504 / 12,364: PASS |
| `boot-scene1` | 85,773 / 42,617 | 85,663 / 42,591 | 85,663 / 42,591 | -110 / -26 | inside student JS | - |
| `boot-shared` | 283,636 / 98,409 | 273,593 / 95,773 | 273,588 / 95,460 | -10,048 / -2,949 | inside student JS | - |
| `boot-u02` | 209,019 / 87,432 | 208,656 / 87,269 | 208,657 / 87,334 | -362 / -98 | inside student JS | - |
| STUDENT JS (THE GATE) | 1,552,297 / 497,242 | 1,531,425 / 493,378 | 1,531,404 / 493,021 | -20,893 / -4,221 | 1,600,000 / 505,000 | 68,596 / 11,979: PASS |
| headset path | 2,303,538 | - | 2,282,645 | -20,893 | 2,400,000 | 117,355: PASS |

With the uncommitted xr D-052 close-up wiring of 2026-12-11 (working-tree src copied onto 347432c, same two configs,
direct production builds): STUDENT JS 1,569,068 / 503,904 gz before, 1,548,171 / 499,694 gz after (-20,897 / -4,210;
`boot-u02` 225,790 / 94,094 -> 225,424 / 94,007). Re-measure with perf.sh --prod when that work is committed.
Checks: `node tools/glsl-minify-loader.cjs` (self-check: 68 templates, 141 chunks, 0 problems; a deliberately broken
rule gives 206 problems); the measured chunks are byte-identical to a rebuild with the final files; the route V audit
(`DEV_PORT=<p> bash tools/audit.sh dev=play preview=1 u02=1 route=main limit=1200`) against a PRODUCTION server
(`webpack serve --mode production`) with the change: 21 of 22, programs 34 (dev build of HEAD: 22 of 22, programs 34),
no shader error, no exception in the page log. The one fail, line-width, is the same on a production server WITHOUT
the change: the audit recognises the route V card frame by function name in the stack (`drawCard|cardBehind`,
src/dev/audit-run.js), which terser mangles; an audit-on-production artefact for qa-verifier, not a regression.
A `target: ['web', 'es2020']` trial (webpack runtime in ES2020) was +22 B gzip: not taken.

LEDGER 2026-12-11 V4 SPLIT (T-010, quest-render-engineer; room for the V4 wave: lesson beats, strings, the monocyte
adapter, V4 UI = +6 to +14 kB gzip by the V4 plan part 4). Scratch worktree of HEAD 6ddd1ad (the D-052 close-up is in:
at HEAD the gate was already 500,129 gzip, 4,871 B left, not the 11,979 of the GLSL ledger), production builds,
`bash tools/perf.sh --prod --state shell preview=1 u02=1` (port 8096, a `webpack serve --mode production` of the same
tree); gzip = perf.sh's (zlib level 9, each file alone; `gzip -9` of macOS reads about 2 kB lower on the sum).
FINDING: webpack emits each module once with the UNION of the exports any chunk uses. On route V, the modules shared
with the Scenes 2-5 preview, the Update 01 room and above all the 30 dev scenes (`src/dev/scene-*.js`, built into
every production bundle by the dev boot's `import()` context) carry everything those import: story pages and pictures,
time dials, cutaway and heart-model helpers, audit helpers, about a fifth of the route V JS that route V never runs.
Measured upper bounds on the route V sum (gzip -9, base 498,076): preview + room imports removed -1.4 kB (alone, the
dev scenes still hold the exports); dev scenes limited to the play driver -7.9 kB (alone, one bundle for every link);
both -27.1 kB; with the whole dev chunk removed as well -33.3 kB (not taken: `?fps=1` / `?xrinfo=1`, the audits and
the shots must run on the bytes the students get).
THE CHANGE (webpack.config.cjs "THE ROUTE V BUNDLE", tools/route-v-guard.js, tools/perf.sh; no source change, no new
dependency): a production build is two compilations. `full`: exactly the build of before (all 34 JS files
byte-identical, checked with `cmp`), only index.html changes: the script tag becomes a 1-line loader that picks
`v/index.bundle.js` when `preview=1` and `u02=1` (src/lesson/route.js u02FromLocation) and `dev` is absent or `play`,
else `index.bundle.js`. `route-v` (built after `full`, files under `v/`, own chunk-loading global): the same sources,
loaders, plugins and chunk split, except (1) the modules lesson-app.js names ONLY in its `boot-preview` / `boot-room`
imports are a stub that throws (route V never imports them: `preview && !u02`), (2) of the dev scenes only
`scene-play.js` is built (the dev boot, read-outs, audits, shots and sweep stay), (3) its first module,
tools/route-v-guard.js, re-checks the link with the app's own u02FromLocation and hands any other link to the full
bundle before the app starts. Fonts keep their names (one copy, shared). Development builds (dev server, check.sh,
shots, audits on 8081 / 8082) are unchanged: one bundle. `--env nolean` builds `full` alone.

| Row | Before (HEAD 6ddd1ad, one bundle) | After (route V bundle `v/`) | Change | Limit | Left after |
|---|---|---|---|---|---|
| main chunk (route V) | `index.bundle.js` 963,669 / 267,711 gz | `v/index.bundle.js` 930,688 / 257,428 | -32,981 / -10,283 | 1,000,000 / 280,000 | 69,312 / 22,572: PASS |
| `boot-scene1` | 85,663 / 42,591 | 102,542 / 50,108 | +16,879 / +7,517 | inside student JS | - |
| `boot-shared` | 273,536 / 95,455 | 70,754 / 24,358 | -202,782 / -71,097 | inside student JS | - |
| `boot-u02` | 226,350 / 94,372 | 365,253 / 141,127 | +138,903 / +46,755 | inside student JS | - |
| STUDENT JS = route V visit (THE GATE) | 1,549,218 / 500,129 | 1,469,237 / 473,021 | -79,981 / -27,108 | 1,600,000 / 505,000 | 130,763 / 31,979: PASS |
| headset path (route V) | 2,300,677 | 2,220,696 | -79,981 | 2,400,000 | 179,304: PASS (non-JS 751,459) |
| main chunk, full bundle (every other link) | 963,669 / 267,711 | 963,669 / 267,711 | 0 | 1,000,000 / 280,000 | 36,331 / 12,289: PASS |

The guard and the own chunk-loading global cost +386 / +169 gz of the above (without them: 1,468,851 / 472,852).
The working tree of 2026-12-11 ~22:30 (wave 2a of T-010 uncommitted: audio, u02 room / layout, ldl, panel, text)
measures 1,596,156 / 515,498 gz on the full bundle (FAILS 505,000 by 10,498) and 1,511,822 / 486,205 on `v/`
(18,795 left): the V4 wave does not fit without this split.
The chunk moves are the split's own: without the preview and room modules, what `boot-shared` held for "route V +
preview" or "route V + room" is now route V's alone and sits in `boot-u02` / `boot-scene1`; only the sum counts.
perf.sh: with a route V bundle in the build, the gate rows (main chunk, student JS, headset path) are the `v/` files;
new rows `main_chunk_* (full bundle)` (checked) and "route V JS on the full bundle" (INFO, the saving); the "every
route" INFO rows price the full bundle. A build without `v/` is measured as before.
Checks: `tools/check.sh` GREEN (dev build; it never builds `v/`); perf.sh PERF GREEN (0 fail); route V play-through
audits on the production server (the loader gave `v/`: the page's stacks name `v/boot-u02.chunk.js`):
route=main 21 of 22 and route=short 21 of 22 on `v/`; the same audit of route=main on the full bundle (`--env nolean`
server) 21 of 22: the same single fail, line-width on UI_SideCard / UI_SideCard_Wide / UI_LabelStrip_Side (the
production-only artefact noted in the GLSL ledger: the audit finds card frames by function name, which terser
mangles). Identical scene counts on both bundles: 62 draws, 109,042 rendered triangles, 216 geometries, 44 textures,
34 programs. Headless loads (tools/cdp-shot.js, 25 s): `?preview=1&u02=1` fetched only `v/` files (index, boot-shared,
boot-scene1, boot-u02, emulator), no exception, VR button shown; `/` and `?preview=1` fetched the full bundle (with
`boot-preview` for the preview); a page that forced `v/` on a `?preview=1` link and on `?preview=1&u02=1&dev=u02-art`
showed the guard's one exception, then ran the full bundle to the VR button.
Risks: (1) the loader's test and u02FromLocation must stay the same; the guard makes a mismatch cost one extra
script load, not a broken page. (2) A dev scene other than `play` on a route V link loads the full bundle (the loader
says so); fps / xrinfo / audits / shots / sweep run on the route V bundle. (3) The deploy uploads both bundles (about
1.5 MB more on Pages; never fetched together). (4) A src change that statically imports a preview module from a route V
module only makes `v/` larger again (perf.sh shows it); nothing breaks.
Further levers, NOT taken (source changes, other owners): route V builds Scene 1's world and script and never shows them
(`boot-scene1` in `v/`: 102,526 / 50,103, of it the shell table 28,496 and scene1 / world1 / shell / instruments /
pictures about 45,000; lesson-designer + render, "lever 3" above); `src/lesson/strings.js` rows S2-S5 no route V module
names (about 13 kB raw of its 80 kB; generator pack, lesson-designer); `src/audio/core.js` 40.9 kB minified in the main
chunk, one closure for every scene's cues (sound-designer).

LEDGER 2026-12-13 IDS + PLAN DOCS (T-012 release, quest-render-engineer; `bash tools/perf.sh --prod --state shell
preview=1 u02=1`, scratch worktree of ce960d1 (src = 445307e) on its own dev server, port 8097). The gate was RED by
1,007 B gzip (506,007 of 505,000) after the T-012 hands beats. TWO production-only build changes, no source change, no
behaviour change, no new dependency:
(1) webpack.config.cjs `optimization`: `mangleExports`, `moduleIds`, `chunkIds` = `'size'` (was webpack's production
default `'deterministic'`): the most used export names, module ids and chunk ids get the fewest characters. Internal
names only; every chunk file keeps its webpackChunkName (the one unnamed chunk is a dev-scene chunk of the full bundle:
`756.chunk.js` became `7.chunk.js`); a module whose namespace object is read whole keeps its names (webpack's own rule).
Cost: ids may change from build to build (cache only). -2,611 B gzip on the gate.
(2) tools/plan-docs-loader.cjs (production rule for src/lesson/plan-u02.js only): drops the 29 `completes:` prose
strings of `U02_STEPS` (6,956 B of source). No code reads `completes` (grep of src/ and tools/ on 2026-12-13: only the
definitions and comments); acorn-checked, string literals and plain templates only, anything else left as written.
-2,407 B gzip on the gate. Should code ever read `completes`, drop that rule (the gate then grows by this much).
Measured and NOT taken: terser `ecma: 2020` -3 B; `keep_fargs: false` 0; `passes: 6` no gain; `format.wrap_func_args:
false` -330 B (not taken: it removes V8's eager-compile hint on callbacks, start-up only, not worth the doubt);
`"sideEffects": false` +300 B (and unsafe for side-effect imports); the dev chunk removed from `v/` -5.4 kB (not taken:
E.1.0 V4 SPLIT rule, `?fps=1` / `?xrinfo=1` / audits run on the bytes the students get).

| Row | Before (ce960d1) | After | Change |
|---|---|---|---|
| `v/index.bundle.js` | 935,924 / 259,476 gz | 933,213 / 258,835 | -2,711 / -641 |
| `v/boot-scene1` | 102,542 / 50,105 | 101,695 / 49,805 | -847 / -300 |
| `v/boot-u02` | 456,127 / 172,065 | 446,859 / 168,329 | -9,268 / -3,736 |
| `v/boot-shared` | 70,763 / 24,361 | 70,216 / 24,020 | -547 / -341 |
| STUDENT JS (THE GATE, 1,600,000 / 505,000) | 1,565,356 / 506,007: FAIL | 1,551,983 / 500,989: PASS | -13,373 / -5,018 (4,011 gz left) |
| main chunk, full bundle | - | 965,946 / 269,670 | PASS |
| headset path (2,400,000) | - | 2,303,442 | PASS |

perf.sh (same day): the state run's page allowance is `PERF_LOAD_MS` (default 180,000 ms, was a fixed 60,000) on top
of settle + seconds; a run without a [PERF] line now prints the driver's reason (timeout / page error) and the page's
first errors. The shell state's [PERF] line came on this run (GREEN, 0 fail). Note: in a worktree, perf.sh and
shot.sh lock only that tree, and without `DEV_PORT` they use the main tree's dev server on 8081.
Next levers if the gate tightens again (owners in brackets): `boot-u02` holds about 2.5 kB gzip of exports only the
dev chunk uses (dev helpers in route V modules; move them into src/dev/ or behind `__DEV__`: xr / sim / lesson);
lever 3 above (`boot-scene1` on route V); hands-only glue in u02-world.js / u02-lesson.js into the `hands` chunk
(about 1 kB, closures over the world's state: not a quick move).

Re-measured at HEAD fc4f3c6 (art round 2, 4aed945, adds `boot-shared` +961 / +348 gz; nothing else in the route V
chunks changed) + the move: main 972,447 / 268,285 (unchanged), `boot-shared` 277,425 / 95,943, STUDENT JS 1,527,265 /
485,704 (headroom 72,735 / 19,296), headset path 2,278,506; `tools/check.sh` GREEN, perf.sh PERF GREEN (0 fail).
The +231 B raw is webpack's per-module wrapper (the moved modules leave the main chunk's concatenated scope); the
binding gzip row falls by 727 B. Levers below: 1 DONE (xr b980bea: ECG trace in `boot-u02`); 3 ANSWERED (route V
cannot drop `boot-scene1` without a lesson change: see above; the lesson-designer would have to build world1 /
Scene 1 only when route V needs them, then `boot-scene1` minus Scene 0 is the saving); 4 NOT TAKEN (gating
`getDevParams` by `__DEV__` saves about 2 kB but removes `?fps=1` / `?xrinfo=1` from the production build, the only
way to read a release candidate's frame time on the headset; not worth it while the row passes by 27.5 kB). Next
lever if the main row tightens again: `src/sim/params.js` (52 kB of source in the main chunk, reached through
`src/core/layout.js`): split the constants the main chunk reads from the route tables (sim owner).

Ledger at HEAD 026d840 + D-048 environment (HISTORY; production build, `bash tools/perf.sh --prod --state shell
preview=1 u02=1`, scratch worktree, 2026-12-09; gzip = each file at level 9 alone):

| Row | Bytes | Gzip | Limit | Left |
|---|---|---|---|---|
| main chunk `index.bundle.js` | 1,021,846 | 286,060 | 1,000,000 / 280,000 | -21,846 / -6,060: FAIL (it failed before D-045 too) |
| `boot-scene1` | 64,596 | 35,946 | inside student JS | - |
| `boot-shared` | 253,082 | 87,707 | inside student JS | - |
| `boot-u02` | 154,153 | 64,224 | inside student JS | - |
| STUDENT JS = route V visit (THE GATE) | 1,493,677 | 473,937 | 1,600,000 / 505,000 | 106,323 / 31,063 |
| non-JS on the headset path | 751,241 | (compressed formats) | 800,000 (derived above) | 48,759 |
| headset path | 2,244,918 | - | 2,400,000 (D-032) | 155,082 |
| every route at once (INFO, not a gate) | 1,772,888 JS / 2,524,129 path | 573,089 | - | - |

Non-JS on the path: E-003 heart set 338,668 (GLB 227,224 + WebP 46,542 + 64,902), `body-u02.glb` 112,148, controller
models 214,378 (packed GLBs 101,756 + 101,192, profile 11,430), school logo 39,441, fonts and their licence about
42,100, HTML, lists and the JS licence file. One heart set ships (E.1 rule).

How the old figures arose (so nobody re-reads them): STATE's "release student JS about 1,599,811 of 1,600,000" and
EXPERIENCE-V3 risk (2) "189 B left" are not a perf.sh line of the route V build and are withdrawn. xr's 1,509,455
(perf.sh student JS before 5fc96d2) was right; art's shader-comment strip (-15.2 kB) and sound's dev-stats move (main
-2.1 kB, 2439021) bring it to 1,493,677. The main chunk grew to 1,021,846 meanwhile (the ride preset of
`src/bio/lighting.js` lives in the main chunk).

WAVE 2 ALLOWANCE (T-009 step 3; the main session arbitrates, owners report their delta with `perf.sh --prod` in their
hand-back). The GZIP row binds first: new route V code gzips at 0.33-0.42 of its minified size (Cyrillic strings and
number tables compress badly), so 31,063 B gzip is about 75-95 kB of minified code in TOTAL:

| Owner | Work | Allowance, minified / gzip |
|---|---|---|
| lesson-designer | `u02-lesson.js` rewrite (D-047: question panels, PV4 and pages go) | net <= 0 / <= 0: it must free at least what it adds |
| hemodynamics-sim-engineer | live clot (one clock, monotone fill) | 15,000 / 5,000 |
| xr-interaction-engineer | approach, real ride, hold lever | 20,000 / 7,000 |
| cell-lookdev-artist | section 100x look, tear `crack`, tools on route V | 10,000 / 4,000 |
| sound-designer | SND-APPROACH, SND-TIME-HOLD | 10,000 / 4,000 |
| reserve | release fixes after the teacher's and owner's runs | >= 11,000 gzip |

Every new route V module is imported only by route V code so it lands in `boot-u02` (or `boot-shared`), never in the
main chunk. A dev check (audits, self-tests) goes in `src/dev/` or behind `__DEV__`.

Main chunk: levers, cheapest first (sizes ESTIMATED by minifying each module alone with `__DEV__` false; the main
session assigns them; quest-render-engineer re-measures):
1. Route-V-only modules pulled into the main chunk by static imports (xr / lesson): `src/core/monitor.js` (main, via
   `src/scenes/stage.js`) imports `src/core/ecg-trace.js` (4.6 kB), which brings `src/sim/ecg.js` (5.3 kB),
   `src/sim/cardiac.js` (4.7 kB) and `src/core/u02-layout.js` (5.8 kB): about 20 kB. Hand the trace in through
   `u02StageOptions()` (as the menu switch already is) so they move to `boot-u02`. Main -20 kB, gate unchanged.
2. The string table (lesson; D-037 "route string filter"): `src/lesson/strings.js` is about 63 kB minified in the
   main chunk, META (34 kB of source: `kind`, `lines`, `status` per row) included. Scenes 2-5 / Update 01 rows into
   their boot chunks or packs (the `strings-u02.js` pattern), META's `status` only in dev. Estimate -20 to -35 kB on
   the main chunk AND on the gate (a real saving for route V).
3. `boot-scene1` on route V (lesson; VERIFY first): `createLessonApp` awaits `boot-scene1` and builds Scene 1's world
   (cells, wall, shell, outlines) on route V too, although route V replaces the scene list; if Scene 0's picture is
   the only use, route V can skip it: up to -64,596 B / -35,946 B gzip on the gate, plus its build time, warm-up
   programs and geometry at boot. Modules Scene 1 shares with the preview would then still sit in `boot-shared`
   (webpack.config.cjs would need a second shared group: render's change, on request).
4. `src/dev/params.js` is in the main chunk (imported by `src/index.js`): behind `__DEV__` (qa), about -2 kB.
Not a lever: terser settings. webpack 5's defaults already run two compress passes; `ecma: 2020`, `module: true`
were TESTED on this build: -20 B.

### E.1 Bundle and download

Rule that shapes everything here: the lesson needs the network only until the VR button is enabled. No code, texture,
model, font or sound is fetched after the session starts (a class on a weak line must not lose a scene in the middle:
AGENTS.md, R7 Q6). Lazy chunks exist only off the student path: `emulator*` (desktop without native WebXR; also holds
the desktop `OrbitControls`) and `dev*` (dev URL parameter).

Restated 2026-12-04 (T-005 step 3): the student path may be cut into BOOT chunks, named `boot-<scene>`. A boot chunk is
NOT lazy: the lesson module imports it when the main chunk runs (the fetch starts at once and overlaps the main chunk's
own build work) and awaits it before it builds anything, i.e. before the warm-up of E.3 and before the VR button. So
every boot chunk is fetched, run and its objects built, compiled and uploaded in every student visit before a session
can start; E.3's warm-up covers its programs and textures exactly as before (they are in the scene graph, hidden, when
`warmUp` runs). Proof, both automatic: `tools/perf.sh --prod` reads webpack's chunk graph and FAILs any chunk reachable
from the entry (not through an `emulator*` / `dev*` chunk) that is not `boot-*` (`lazy_chunks_on_student_path`); the
budget probe FAILs any resource whose fetch started after the session start (`network_fetches_in_session`, Resource
Timing, every state). Splitting never buys size: the TOTAL is bounded by `student_js_bytes` / `student_js_gzip_bytes`
and `headset_path_bytes`. What it buys: the main chunk (what must arrive before anything runs) stays inside its own
limit, Scenes 2-5 each add a boot chunk instead of growing one file towards Workbox's 2 MiB per-file default, and the
report shows each scene's code size. Automatic splitting is off (`optimization.splitChunks: false`): a module shared by
a boot chunk and a dev chunk must not become an unnamed third chunk on the student path.

| Item | Today (production build of 2026-12-03, Mac) | Limit | Working |
|---|---|---|---|
| Main chunk `index.bundle.js`, minified | 931,698 B after T-007 Wave B1 (91565aa + the render set; 929,739 B at 91565aa: +234 B split-chunk runtime, +1.7 kB environment / fog / warm-wait code). Before: 997,970 B at 1985c44 (Scenes 0-1 wired, one chunk); 822,858 B with the two integrator edits of T-005 step 3 (Scene 1 as `boot-scene1`, `OrbitControls` in the emulator chunk; measured on a scratch copy of HEAD 8b4d794 plus those edits and this step's render changes, 2026-12-04). Was 612,081 B (T-003) | 1,000,000 B | three.js and its addons are about 600 kB of it. The first plan put the WHOLE lesson here ("388 kB is the allowance for all lesson code"): Scenes 0-1 with the shared modules already use about 386 kB of minified code, so that plan is void and the lesson's code is bounded by the student-JS rows below. Stays under Workbox's 2,097,152 B per-file default (R7 CL-08) |
| Main chunk, gzip | 256,936 B after T-007 Wave B1 (256,390 B at 91565aa). Before: 290,636 B at 1985c44 (FAIL); 225,254 B with the step-3 edits | 280,000 B | kept as the limit of what must arrive before anything runs. Its working was "today's ratio 153,800 / 611,872 = 0.251; 0.251 x 1,000,000 = 251 kB, plus margin"; the ratio is now 0.291 (290,636 / 997,970): the shell placement table (`src/bio/shell-table.json`, 84,631 B minified, 32,945 B gzip, ratio 0.39: digits compress badly) and the Cyrillic strings (2 bytes per letter) |
| Boot chunks (`boot-*`, rule above) | after T-007 Wave B1: `boot-scene1.chunk.js` 64,809 B (36,021 gzip) + `boot-shared.chunk.js` 92,548 B (34,211 gzip; the modules boot-scene1 shares with boot-preview, once; webpack.config.cjs splitChunks restricted to boot chunks) - was 213,361 B at 91565aa, of which the shell table 84.6 kB is now 28.7 kB packed. Before: `boot-scene1.chunk.js` 164,573 B, 62,980 B gzip (Scene 1's worlds and steps, the wall, the shell and its table) with the step-3 edits | no own limit: inside the student-JS rows | one per scene from Scene 2 on |
| Student JavaScript: main chunk + boot chunks (`student_js_bytes`, `student_js_gzip_bytes`) | 2026-12-05 (T-007 fix round, HEAD ba45046, `tools/perf.sh --prod`): today 1,221,370 B; 369,925 B gzip (main 974,182 + `boot-scene1` 59,930 + `boot-shared` 187,258). RELEASE projection (Update 01 as the student build: + `boot-room` 168,937 + `boot-preview` 155,956): 1,546,263 B; 485,911 B gzip. Before: 1,089,055 B; 327,168 B gzip after T-007 Wave B1; 987,431 B with the T-005 step-3 edits | 1,600,000 B; 505,000 B gzip (D-033 item 5; were 1,300,000 / 380,000; D-027's 1,460,000 / 440,000 were derived from the old 2,000,000 B ceiling and never written) | D-027's method from D-032's ceiling: headset path 2,400,000 minus everything on it that is not JavaScript, each MEASURED in the release build: controller models 337,718 (touch-plus left 165,184 + right 161,104 PACKED, see the controller row, + profile 11,430), profile lists 2,988 (`profilesList.json` 148 + generic-trigger `profile.json` 2,840), fonts 42,096 (two subset faces 37,716 + OFL text 4,380), the heart set 341,738 (E-002's GLB 223,956 + maps 48,696 + 69,086, standing for E-003's, D-032), school logo 39,441, HTML and the JS licence file 1,522: 765,503 B, so JavaScript may have 1,634,497 B. Rounded DOWN to 1,600,000 so that 34,497 B stay for E-003's heart set growing over E-002's (its two 512^2 WebP maps carry more surface detail: +29 % on 117,782 B of maps); the JS itself then has 53,737 B (3.4 %) over the release projection for the fix round. Gzip: the release ratio 485,911 / 1,546,263 = 0.314 x 1,600,000 = 502,800, rounded up. Today's student path is checked against these rows (PASS, 378,630 B left); the release projection is the INFO line of `tools/perf.sh --prod` until Update 01 becomes the student build. What binds is still `headset_path_bytes`: a heart set over 376,235 B or JavaScript over 1,600,000 B takes the release over 2,400,000 unless the other shrinks |
| Lazy chunks on the student path (not `boot-*`) | 0 | 0 | rule above; webpack's chunk graph (`tools/perf.sh --prod`) |
| Preview chunk `boot-preview` (T-006: Scenes 2-3 behind `?preview=1`; awaited before the warm-up when the link asks for it) | 206,385 B (71,530 gzip) after T-007 Wave B1: its modules shared with boot-scene1 now live in `boot-shared` (298,846 B at 91565aa: -92,461 B). A `?preview=1` visit: 1,295,440 B of JavaScript (1,441,946 B at 91565aa). Before: 211,476 B (production build of 2026-12-04, working tree) | OFF the student path: not in the student-JS sums; `tools/perf.sh --prod` FAILs `preview_chunk_off_student_path` if it is initial, reachable as a student chunk, or if its entry modules (world2, world3, scene2, scene3: read from the chunk's import origins) are in any student chunk; every state run FAILs it if a page without `preview=1` fetched it (Resource Timing) | it duplicates the bio and sim modules it shares with `boot-scene1` (no shared chunk: `splitChunks: false`). When Scenes 2-3 move to the student path as `boot-scene2` / `boot-scene3`, the shared modules must live in ONE place (the main chunk or a `boot-shared` chunk), or the student-JS rows will bind early |
| `emulator.chunk.js`, `dev.chunk.js` | 86,668 B (with `OrbitControls`); 97,326 B | not on the headset path; never precached (R7 Q6) | - |
| Controller models, Quest 3S profile (`meta-quest-touch-plus`: profile + two GLB) | 2026-12-08 (T-008, D-037 item 3, lever L-10): the base-colour PNG of each GLB is written at 512 x 512 in the same copy pass (`shrinkPng` in webpack.config.cjs: 4 x 4 box average of the stored sRGB values, alpha-weighted, RGB PNG, `sRGB` chunk, adaptive filter, zlib 9): PNGs 74,379 -> 10,966 B and 70,314 -> 10,413 B; `left.glb` 101,756 B, `right.glb` 101,192 B, `profile.json` 11,430 B = 214,378 B (-123,340 B). The GPU texture is the same 512^2 the load-time shrink made (1.33 MiB with mips each; `CONTROLLER_TEXTURE_MAX` stays as a guard, now a no-op); two 2048^2 decodes fewer at boot. Look check: both pairs rendered by three r165 from 4 sides (published-at-2048 shrunk by the canvas as on the headset, against the new 512 files): largest difference 1 of 255 in every controller pixel, mean 0.12-0.94 of 255 (render review V02 addendum B). Before: PACKED at copy time since 2026-12-05 (D-033 item 5; `quantizeGlb` in webpack.config.cjs, dev and production builds alike): `left.glb` 165,184 B, `right.glb` 161,104 B, `profile.json` 11,430 B = 337,718 B (-105,564 B). The published files store position, normal and UV as 32-bit floats (32 B per vertex, about 133 kB of each 216 kB file); the copy writes them with KHR_mesh_quantization, which three's GLTFLoader reads natively (no decoder, no JS; the E-002 heart uses the same path): positions int16 (one centre and one uniform scale per mesh, folded into the mesh's own node), normals int8, UVs uint16, all normalized. MEASURED against the published files: largest error 1.42 micrometres in position, 0.38 degree in normal direction, 7.6e-6 in UV; indices, base-colour PNG, material, node names and every animated node (`*_value`, `*_min`, `*_max`: none carries a mesh) byte-identical; a pixel diff of both pairs rendered by three r165 (1200 x 800, no AA) differs in 31 of 195,132 controller pixels (silhouette edge pixels), mean difference 0.02 of 255. The program key does not change (attribute types are not in it); GPU geometry of the pair halves. Before: published files 217,984 + 213,868 + 11,430 = 443,282 B (MEASURED, M1 `boot.resources`: 353 kB transferred); `profilesList.json` twice, 148 B | 450,000 B: met with 112,282 B to spare. Loaded BEFORE the session by the warm-up (E.3 point 5, pinning) | R7 CL-52. A device check (look of the controllers in hand, DC-R-01's sheet) is owed; the numbers above say no visible change |
| Controller models, `generic-trigger` fallback | 3.86 MiB (three files, about 1.29 MiB each) | stays in `dist/` for other devices; never in the headset precache (Q-41). Dropped only if DC-003 shows the 3S never asks for it (H-06). DC-020 (G.0b, E.3) shows the 3S DID load `generic-trigger/right.glb` mid-session: unless the factory is pinned (E.3 point 5), these files are on the headset path, must be warmed and Q-41's precache exclusion must be revisited (they are 3.86 MiB against the 2,000,000 B headset-path limit: pinning is the cheaper answer). M1 is one piece of that evidence: `boot.resources` lists no `generic-trigger` file; the input profiles start with `meta-quest-touch-plus` | R7 Q6 |
| Fonts (one open-licence Cyrillic family, Q-06 / H-02) | MEASURED 2026-12-04 (production build): two woff2 faces, 114,840 B + 114,348 B = 229,188 B: OVER this row by 29,188 B (open point 19 b). T-007 Wave B1: subsets of both faces MEASURED at 18,804 + 18,912 = 37,716 B (264 code points: Basic Latin, Latin-1 punctuation, x, basic Cyrillic with Ө Ү, dashes and quotes; advance widths unchanged), handed to the lesson-designer (`docs/agent/tasks/T-007-api-render.md` 4.2 item 6). IN THE BUILD since Wave B2 (`src/ui/font.js` names only the `.subset.woff2` faces; webpack emits only what is named, so the full faces in `src/ui/fonts/` never reach `dist/`; MEASURED 2026-12-05: 18,804 + 18,912 B plus the OFL text 4,380 B). Deleting the full faces from the repository is the owner's call (it changes no byte of the build) | 200,000 B, subset to Mongolian Cyrillic, digits and punctuation | HYPOTHESIS |
| Textures, models, sounds downloaded | 0 | 0 (all procedural or synthesised: Q-21, SOUND_LIST). Recorded narration, if ever added, gets its own row | - |
| HTML, CSS, manifest, service worker | under 10 kB | 100,000 B | - |
| Whole headset path, uncompressed | 2026-12-05 (T-007 fix round, HEAD ba45046 + this round's webpack.config.cjs): 1,986,873 B today; RELEASE projection 2,311,766 B (+ `boot-room` and `boot-preview`), 88,234 B under the limit. Before this round: 2,482,884 B today and 2,807,778 B projected (QA M-5: 2,417,329 B without the E-001 GLB, 17,329 B over). Earlier: 1,809,856 B after T-007 Wave B1 (with the school logo 39,441 B that the CopyPlugin copies from src/assets) | 2,400,000 B (D-032; was 2,000,000) | 1,600 (JS) + 338 (controllers) + 342 (one heart set) + 42 (fonts) + 39 (logo) + 5 (HTML, lists) = 2,366 kB; reserve 34 kB (E-003's maps) |
| Release projection (what `tools/perf.sh --prod` prints as the INFO lines "with the preview chunks") | 2026-12-05, after this round: JS 1,546,263 B (gzip 485,911) and headset path 2,311,766 B, with E-002's heart set standing in for E-003's. Changes against QA M-5's 2,417,329 B (already without the E-001 GLB): controller models packed -105,564 B; nothing else moved | headset path 2,400,000 B, student JS 1,600,000 / 505,000 B | Rule "ONE heart set ships": every file in `src/assets` is copied and counted, except `DEV_ONLY_ASSETS` in webpack.config.cjs, which the PRODUCTION build skips (today `models/heart-u01.glb`, 390,448 B: E-001, superseded, loaded only by `?dev=u01-heart-ab`; D-032 deletes it from the repository, art's commit with the owner's OK). When E-003 lands beside E-002, the set the student build does not load joins that list in the same commit (or is deleted); two sets would cost about 340 kB and put the release over the limit. Today no student code loads any heart GLB (only dev scenes do); E-002's set is in the count as the stand-in for the heart the release will load |

- Download time at the limit, uncompressed, R7's formula (size x 8 / line speed), at D-032's 2.4 MB: one headset on
  1 Mbit/s: 2.4 x 8 / 1 = 19 s; 30 headsets sharing 5 Mbit/s: 2.4 x 8 x 30 / 5 = 115 s; 15 headsets sharing 1 Mbit/s:
  2.4 x 8 x 15 / 1 = 288 s (at the old 2.0 MB: 16 / 96 / 240 s). With gzip on the JavaScript only (GLB, WebP, JPEG and
  woff2 are compressed already) the release transfer is about 0.49 + 0.77 = 1.26 MB (2026-12-05 projection: JS gzip
  485,911 B + every other file 765,503 B), about half of those times. R7's ceiling for a full class is 12.5 MB; this
  budget uses 2.4 / 12.5 = 19 % of it.
- Precache rules (Phase 4, Q-35): the precache list is exactly the headset path; excluded: `generic-trigger`,
  `dev.chunk.js`, `emulator.chunk.js`, source maps; every file under 2,097,152 B, or the Workbox limit is raised on
  purpose and E-R7-01 reads the generated manifest. No second copy of three.js (`@iwer/devui` and `iwer` stay in the
  emulator chunk): `tools/perf.sh --prod` checks that the main chunk holds one copy (how is qa-verifier's choice).
- Measured by: `npm run build:prod` sizes, printed by `tools/perf.sh --prod` (backlog H-04); on the headset by nothing
  (sizes are not device-dependent).
- Levers left for the release (2026-12-05, largest first; none needed while the projection stays under the limit):
  (1) DONE 2026-12-08 (T-008, D-037 item 3): the controllers' base-colour PNGs are written at 512 x 512 at copy time,
  -123,340 B (controller row above; the device look check DC-050 still covers them); (2) dev-only code on
  the student path: `src/sim/audits.js` (26.8 kB source) and `src/sim/audits-lesion.js` (14.5 kB) ship in `boot-room`
  (hemodynamics-sim-engineer: behind `__DEV__` or into `src/dev/`; ESTIMATE 15-20 kB minified); (3) the school logo
  JPEG 39,441 B (lesson / art: a smaller encode at the size the plaque shows); (4) the main chunk has 25,818 B left of
  its own 1,000,000 B row and 10,832 B of its 280,000 B gzip row: Update 01 code belongs in `boot-room`, never in the
  main chunk.

### E.2 Load time (HYPOTHESIS; no figure exists for this device)

| Phase, on the flat page, behind the loading overlay | Target on the Quest 3S | Measured by |
|---|---|---|
| Fetch (cached or on a good line), parse and run the main chunk | 1.0 s | `performance.mark` timeline, to be added to the device reports as a `boot` block |
| Build all geometry of all scenes | 0.5 s | same |
| Generate all textures (wall pattern 1024 x 1024 x 4 channels is the largest) and place the true-density shell from its shipped table (1,302 x 7 floats = 36 kB; not solved in the headset) | 1.5 s | same; if over, the generator moves to a shader rendered once into a target (R3 Q10 route 3) |
| Bake the still pictures (Scene 0 dial pictures, strut inset, and the S1-07 true-density picture at every tier; the latter per ART 7f902e3 an equal-angle band of 1,024 x 381 resampled from a cube render of the shell: six face renders plus one resampling pass, all before the VR button, so no run-time cost; the cube target is disposed after the bake and its memory, about 6 MiB at 512 x 512 per face as an assumption, is transient and not in E.4) | 0.5 s | same |
| Compile and link every program, upload every texture, one warm-up render | 1.5 s | same; E-R3-10 |
| Total, navigation to enabled VR button | 5.0 s | same |

The work is cut into tasks with an `await` between assets so that the overlay keeps animating. On a weak network the
download of E.1 comes on top; the day-before precache (R7) removes it.

First `boot` block (M1, MEASURED, but NOT a figure for this table): the DEV build over the home LAN, main bundle
383,594 B transferred (1,807,674 B decoded: unminified dev code), first paint at 160 ms, the dev boot mark at 474 ms after
navigation. It shows only that the shell parses fast on this chip; the targets above are for the production build with
the whole lesson built at boot, on a school network, and stay HYPOTHESES.

### E.3 Shader programs and the warm-up plan

Limit: 40 programs for the whole lesson; per scene as in D.3. A "program" is one entry of `renderer.info.programs`.

| Group | Programs | Count |
|---|---|---|
| Common | cockpit stock material, plain; cockpit stock material with a map or emissive marks; UI plate (unlit, map, `toneMapped: false`); additive strip and halo; controller ray; controller model; fade veil; overlay marks (instanced, unlit); single-object outline (back faces, unlit) | 9 |
| Cell family (one hand-written source, variants by define) | red cell near (deformers); red cell middle (tumble only); red cell far (disc, dimple in the fragment shader); platelet; activated platelet (spike weight); white cell (normal texture); CPU-moved variant with thickness tint (red cells, platelets, droplets, scan-plate copies); CPU-moved variant with a normal texture (white cells, macrophages, foam cells, scan-plate copies) | 8 |
| Wall and plaque | wall (near patch, rings and closing shell share one); lumen patch with the analytic bump; hero cap with morph targets; core; crystals and calcium (instanced); cut-away slabs; cut-away lid during the wipe (ONLY if the window opens by a wipe; ART D.6 prefers a still swap, and then this slot returns to the reserve); flap edge (alpha-to-coverage) | 8 |
| Scenes 2-3 extras | LDL bead; thrombus mound; dark mass; fibrin; far points; tracer | 6 |
| Scenes 0, 4, 5 | satin tools, instanced (stent); satin tools, plain (wire, catheter, balloon) - one hand-written source, ART D.13; artery cut model; two in reserve | 5 |
| Reserve | - | 4 |

Alpha-to-coverage on the near cells (UI-07, accepted): cells dissolve between 1.0 m and 0.75 m from the LIVE head by
alpha-to-coverage, driven by one head-position uniform. `alphaToCoverage` is part of the program key in r165
(`WebGLPrograms.js` 202: it adds `#define ALPHA_TO_COVERAGE`), so it is set FROM BOOT on every cell program that can
draw a cell within 1.0 m of the head: red cell near, platelet (detailed), white cell, and the two CPU-moved variants.
The middle and far programs never draw a cell within 3 m and stay without it. No program is added. Cost: alpha output is
1 everywhere except inside 1.0 m, so the picture is unchanged elsewhere; but a material whose coverage depends on its
shader output may lose part of the GPU's early depth rejection for that draw (INFERENCE, not measured). Bounded: the
near meshes are about 125 red cells and 70 platelets at P50; measured: the sweep's stand-in near tier carries it
(G.2). This supersedes the render review's "never on a cell material" (its R3-cautions list).

Sum 9 + 8 + 8 + 6 + 5 + 4 = 40. Scan-plate copies are `InstancedMesh` objects with `count` 1 so that they reuse the
CPU-moved programs instead of adding non-instanced variants.

Warm-up, in this order, all before the VR button is enabled:

1. Patch the fog and tone-mapping chunks; set tone mapping, colour space, the one fog object, the two lights.
2. Build every geometry, texture, material and mesh of EVERY scene (they are small: E.4) under a holding group.
3. Load the controller models (H-12) so that their programs are in the list.
4. `await renderer.compileAsync( holdingGroup, camera, scene )`; then `renderer.initTexture( t )` for every texture.
5. ONE render to the canvas with every object visible and `frustumCulled` off. This render, not `compileAsync`, is what
   links the programs when `KHR_parallel_shader_compile` is absent (R3 Q10, fact-check correction). The canvas and the
   XR target get the same tone mapping and output colour space in r165 (`WebGLPrograms.js` 164-172, 201), so the keys
   should match; E-R3-10 is the proof, not this sentence.
6. Record `renderer.info.programs.length` as N_boot; hide the holding group; enable the button.

MEASURED (M1): `webgl.extensions.KHR_parallel_shader_compile` false (prediction 9 PASS). Step 5 is therefore required,
not a precaution: `compileAsync` cannot compile in the background on this browser.

What happens without the warm-up, seen once (M2, MEASURED; the cause is an INFERENCE): between `fps` report 1 (10 s)
and report 2 (40 s) of one session `render.programs` went 5 -> 6, `render.textures` 5 -> 11 and `render.lines` 0 -> 4
(the controller rays began to be drawn), and report 2 holds the run's worst frame (`timing.xrFrameTime.maxMs` 44.31 ms,
4 periods) and its worst CPU frame (`cpu.maxMs` 27.5 ms). A program compiled and textures uploaded inside the session is
the likely cause; 30 s aggregates cannot prove it. The warm-up must therefore include the ray and controller-model
materials (step 3, H-12).

Seen again in M4, WITH a warm-up (MEASURED; G.0a). The sweep compiled every program before the session, including
copies of both controller models and the two rays (`report.scene.controllerWarmup`: models
`meta-quest-touch-plus/left.glb` and `right.glb`, rays 2; `report.scene.programsAtReady` 15 =
`programsAtFirstStage` 15), and still one program was added inside each session:

| Run, stage | `programsChanged` | `render.geometries` / `render.textures` | `timing.xrFrameTime.maxMs` | `cpu.maxMs` | missed |
|---|---|---|---|---|---|
| run 1, A2 (34-51 s into the stages) | 15 -> 16 | 41 / 8 in A1 -> 45 / 14 in A2 (-> 47 / 14 in A3) | 52.80 | 29.9 | 6 of 1,343 |
| run 2, R0 (the first stage) | 15 -> 16 | 47 / 14 at its end (no earlier stage) | 59.44 | 29.0 | 5 of 1,341 |

WHICH program: the reports do not say (they count programs; defect S-4). What they do say: in run 1 the program
arrived together with 6 new textures and 4 + 2 new geometries, at a moment unrelated to the sweep's own content (A1 and
A2 differ only in `count`). The best explanation (INFERENCE, not proven): the REAL controller models, which the factory
loads itself and which are frustum-culled, were drawn for the first time when the hands came into view; their own
texture objects are uploaded at that first draw (the warm-up's comment admits it cannot do that), and their material
needed one program the copies did not produce (why the key differs is unknown). A 52-60 ms frame is 4-5 missed periods:
in a lesson that is a visible stall.

IDENTIFIED by DC-020 (G.0b, stage A3 of run 1): the in-session program is `generic_trigger_mat_R`, a
`MeshStandardMaterial` (`newPrograms[0].name` / `.type`; `cacheKey` begins `physical,STANDARD,...`). That name is the
material of `assets/xr-profiles/generic-trigger/right.glb` (read from the file), not of the `meta-quest-touch-plus`
models the warm-up compiles (`controllerMATphongLT` / `RT`, double-sided). So in the middle of the session the RIGHT
controller got the GENERIC-TRIGGER fallback model: its program (a different key: not double-sided, other maps), its
textures (`render.textures` 8 -> 11 in A3, 14 in A4) and geometries (42 -> 45 -> 46) arrived at first draw, with a
44.6 ms frame and `cpu.maxMs` 25.6. Why the factory chose that profile is not in the report (it records no
input-source change; INFERENCE: the right controller was re-connected - it rested on the knee - and its profile list
at that moment led the factory to the fallback). Run 2 had no compile and 3 fewer textures. M4's two stalls (A2: +6
textures, R0) fit the same cause; it is not proven for them.

Consequences for the warm-up plan above (decided; points 1-4 written after M4, point 5 after DC-020):

1. Warming COPIES is not enough. Step 3 becomes: create the controller models from the same factory and cache the
   session will use, before the session (H-12), so that the objects drawn in the session are the warmed ones.
2. New step 7, in the session: in the first frames of every session, while the full fade of UI-09 covers the view,
   render with `frustumCulled = false` on EVERY object of the scene (the controller models included, as soon as they
   are connected), for 3 frames, then restore. Only then may the fade open. A frame during the fade may be slow; a
   frame in a scene may not.
3. The check of E-R3-10 is tightened: `render.programs`, `render.textures` and `render.geometries` must not change after
   step 7 for the whole session (`tools/perf.sh` on the Mac; the `fps` and `sweep` reports on the headset).
4. The sweep now names what was compiled (G.2: `newPrograms` per stage: the program's `name`, `type` and the start of its
   `cacheKey`) and runs step 7 itself before its first stage; DC-020 shows whether that removes the stall and, if not,
   which material it is. DC-020: step 7 added nothing (programs 16 -> 16 in both runs); the stall came later, from a
   model that did not exist at step 7 (above).
5. EVERY controller model the factory can load on this device is warmed before the session, not only the expected
   one: `meta-quest-touch-plus` left and right AND `generic-trigger` left, right and none (materials compiled with the
   scene's lights, textures uploaded, geometry drawn once), OR the factory is pinned so that it can never load another
   profile (the procedural handle of open point 4 does both). Owner: xr-interaction-engineer (`src/core/xr.js`),
   with H-12. Also: a controller that re-connects in the session re-uses its warmed model instead of building a new one,
   and the read-out records input-source changes (`inputsourceschange`, with the profiles) so the next stall is
   explained, not inferred (qa-verifier, T-003 read-out). The `generic-trigger` files therefore stay in the bundle and
   in the headset path's warm-up (E.1).

After that the count never rises. Never changed after boot, because each is part of a program key (R3 Q10, rec 14):
fog type, tone mapping, number of lights, `instanceColor` or morph textures on an existing mesh, `transparent`,
`alphaToCoverage`, `alphaHash`, `dithering`, `side`, the presence of a map on a material.

MEASURED 2026-12-04 (T-005 step 3, emulated XR): N_boot = 30 resident programs with Scenes 0-1 built; IN USE per state
7 (shell), 8 (S0), 14 (S1-work), 11 (S1-density), 8 (S1-calm), against 10 / 22 / 22 / 22. Five names appear twice in
the resident list (the four shell materials `Bio_Cell_*_shell_*` / `Bio_ShellBackdrop` and one `MeshStandardMaterial`).
INFERENCE from r165 `WebGLPrograms.getParameters` (tone mapping and output colour space are part of the key and differ
for a non-XR render target): the boot bake of the S1-07 picture into its render targets compiles a second variant of each
material drawn there; resident, never used in a session. They cost boot compile time only, but they use 5 of the 40 of
`programs_total`. Return if needed: bake with clones of those materials and dispose the clones after the bake (the
bake-only programs are then released; cell-lookdev-artist, `src/bio/shell.js`).

THE REGISTRY (T-006, 2026-12-04; `src/render/warmup.js`). The generic way for Scenes 2-5 (and the preview) to be
covered without another render change:

- `registerWarmObjects(rootOrList)`: each registered root is warmed with its whole subtree (a) by `warmUp` before the
  session button, (b) by every later `await warmObjects()` (anything built after the boot warm-up, e.g. a dev scene or a
  part a scene adds later) and (c) in each of the WARM_FRAMES frames of every session (step 7): its hidden parts are
  drawn in one EXTRA render of that XR frame, which the frame's own render then overwrites (never presented), so a
  texture or buffer marked for upload after the boot pass is uploaded there, under the veil, not in a scene. A root
  need not be in the scene graph: it is attached to a holder for the pass and taken off again.
- `mesh.userData.warmMaterials = [material, ...]`: materials a mesh is SWAPPED to later (another program key: a define,
  `transparent`, a map). The boot and late passes draw the mesh once with each.
- `mesh.userData.warmGeometries = [geometry, ...]` (2026-12-10, ride-hitch review): geometries a mesh is SWAPPED to
  later with the same material (the ride's packed «Бодит цус» layout, `src/sim/ride.js` `setTrueDensity`). The program
  is the same, but a geometry's instance buffers and its vertex-array object are made on its FIRST DRAW; the boot and
  late passes draw the mesh once with each, so the swap uploads nothing. Rule: any geometry that is assigned to a mesh
  after the boot (LOD, layout, packed / thinned) is listed here or drawn at boot some other way; `checkWarmState()`
  geometries must equal the boot count after a full route V run.
- The boot and late passes now draw INSIDE one animation-loop frame, just before that frame's own render
  (`runPendingWarmJob`, called by `updateRenderFrame`): flags are set and put back in one synchronous span, so no
  per-frame code sees them (a world's `update` can no longer re-hide a part between `compileAsync` and the draw) and the
  flat page never shows the warm draw.
- Read-outs: `getWarmReport()` (boot pass, `late` passes, `registered` names); `checkWarmState().warmFrames` (what the
  session's warm frames still had to compile or upload: 0 when the boot / late passes were complete). `tools/perf.sh`
  prints both (`nothing-compiled-or-uploaded-in-session-warm-frames`, PASS at 0, else INFO with the program names;
  `late-warm-pass`). The budget probe runs one late pass after its dev scene is built (`of=<scene>`), as the student
  path warms every scene at boot; `warmtest=1` self-tests the registry.

MEASURED 2026-12-04 (T-006 step 1, emulated XR, `?preview=1`, Scenes 0-3 built): 52 programs resident (30 without the
preview), 44 textures, 185 geometries after the boot pass (190 ms on the Mac); the late pass and the session warm
frames added nothing; programs constant in the window. 52 is OVER `programs_total` 40, and Scene 4 adds about 8 more
(ART J.5: 6 device programs + 2 diagrams). The levers, in order of cost (owners in brackets): (1) the five bake-only
duplicates of the S1-07 picture (`Bio_Cell_*_shell_*` x 3, `Bio_ShellBackdrop`, one `MeshStandardMaterial`; bake with
clones and dispose them: cell-lookdev-artist); (2) the five sim placeholders still resident in the preview
(`Placeholder_LDL_Blood`, `Placeholder_LDL_Wall`, `Placeholder_CellBlock`, `Placeholder_Droplet`,
`Placeholder_Deposit`): replaced by bio's meshes, which mostly reuse existing programs (lesson-designer wiring,
hemodynamics-sim-engineer); (3) variants of one material by object type (`Bio_Cell_leuko_detailed` x 3,
`Bio_Cell_platelet_detailed` x 2, `Bio_Tissue_fibrin` x 2: instanced vs CPU-moved vs morph; cell-lookdev-artist).
(1) + (2) give 42 for Scenes 0-3 if the replacements reuse existing programs. `programs_total` stays 40 until the boot block of a headset run (E.2: compile and
link 1.5 s) says what a program costs there; the preview is not on the student path and is not held to it.

Verified by: on the Mac `tools/perf.sh` (programs constant in every state, equal to N_boot); on the headset
`render.programs` of successive `fps` reports and `three.info.programs` (E-R3-10: no frame interval above two periods
within 2 s of a scene change).

### E.4 Memory

| Pool | Ceiling | Planned use and working | Measured by |
|---|---|---|---|
| GPU textures created by the page, resident at any time | 96 MiB | about 83 MiB with everything resident: four Scene 0 stills 4 x 2048 x 1024 x 4 B = 32.0 (no mips: they are viewed near one to one); wall patterns 5.33 + 1.33 + 0.09 = 6.75; cell and plaque detail textures 6.0; UI canvases as UI-38 fixes them 17.2 (UI_RULES J.9 ruling 2: four full panels 1024 x 512, 4 x 2.67 = 10.7; two captions 1024 x 212, 2 x 1.10 = 2.2; label strip 1280 x 128, 0.83; control bar 1280 x 128, 0.83; instrument atlases 2.67; all with mips: width x height x 4 B x 4/3) in place of 19.1 (with the withdrawn 2048 x 256 strip, 2.67) and of the first count of 16.0; console screens and maps 5.33 + 1.33 + 5.33 + 2.67 = 14.7; controller models and spare 6.0. Sum 32.0 + 6.75 + 6.0 + 17.2 + 14.7 + 6.0 = 82.7 (82.8 from the unrounded 84.6 - 1.84) | a byte ledger kept by the render module (width x height x bytes per texel x 4/3 with mips), printed by `tools/perf.sh`; `three.info.textures` gives the count |
| - of which art textures in use by one scene | 24 MiB (ART's own request: accepted); Scene 0: 40 MiB because all four stills stay resident (no upload during the dial steps) | D.3 row | same |
| - largest single texture | 2048 x 2048; nothing above 2048 on a side (a choice: the device allows 8192) | R3 Q10 (rule of thumb) | MEASURED (M1): `webgl.limits.MAX_TEXTURE_SIZE` 8192 |
| Geometry (vertex, index and instance buffers), resident | 16 MiB | about 8 MiB: 201 k unique triangles x 32 B = 6.4 MB; instance buffers at P100 about 16,000 x 112 B = 1.8 MB; morph data 0.2 MB. 32 B per triangle = 0.55 vertices x 36 B + 3 indices x 4 B | geometry ledger (sum of attribute `byteLength`); `three.info.geometries` gives the count |
| 2D canvas backing stores | 24 MiB | one canvas per LIVE panel or screen; static cards are drawn through one shared scratch canvas and uploaded with `initTexture` at once | ledger |
| JS heap in use after boot | 64 MiB (this project's own ceiling, not the browser's limit) | typed arrays of static attributes and data textures are released after upload where three.js allows it. MEASURED (M1, M2): the dev-build shell uses 11.2 MB (`memory.usedJSHeapSize`) of a 2.06 GB limit (`memory.jsHeapSizeLimit`); the value did not change in six `fps` reports over 160 s. It is reported in steps of 100 kB (every value ends in 00000), so on the headset it can show only growth above that step; the per-minute growth check stays on the Mac (E.6) | `memory.usedJSHeapSize` in the `xrinfo` and `fps` reports; Mac: `Runtime.getHeapUsage` |

Texture formats: single- or two-channel data textures wherever the content allows (R3 Q10: 1024 x 1024 with mips is
5.33 MiB as RGBA8, 2.67 as RG8, 1.33 as R8). No KTX2 pipeline (Q-21).

What is known and not known about the browser's own limits:

- Known (documented): the headset has 8 GB of memory (CL-10). WebGL2 guarantees a texture size of at least 2048.
- MEASURED (M1): `page.deviceMemory` 8 (the browser's capped value); the tab's JS heap limit is 2.06 GB
  (`memory.jsHeapSizeLimit`); `webgl.limits.MAX_TEXTURE_SIZE` 8192; 0 context losses in M1 and M2
  (`contextLost.lost`). ASTC and ETC compressed formats are present (`webgl.extensions`, prediction 5 PASS): if a
  texture ever had to be compressed it could be, but that needs an encoder pipeline (Q-21 keeps textures generated at
  load).
- NOT known: any GPU-memory or texture-memory limit of a Quest Browser tab (R3 Q10: not found; the sibling project's
  "256 MB" is Unverifiable there); what the browser does under memory pressure (context loss, tab reload); whether OVR
  Metrics "Available memory" describes the tab. So the 96 MiB below is still a HYPOTHESIS.
- Added with BIO SH-01: the S1-07 picture, resident from boot at every tier and counted in Scene 1's 24 MiB: 1,024 x 381
  with mips (S1 E.7 at 869c723) = 1,024 x 381 x 4 B x 4/3 = 2,080,768 B = 1.98 MiB (was 1,024 x 512, 2.67). Planned total
  82.8 + 2.0 = 84.8 MiB (85.5 with the 1,024 x 512 picture; 87.3 also with the 2048 x 256 strip, UI_RULES J.9).
- The 96 MiB is therefore set by NEED plus about 10 % (96 / 84.8 = 1.13; the ceiling was set at 87.3 x 1.10 and is not
  lowered), not by a known limit. Margin left: 11.2 MiB (was 10.5 after J.9, 8.7 before). Anything
  new must fit in it or release something; the largest lever is the four Scene 0 stills (32.0), which at 1536 x 768
  would be 18.0 but softer than the eye buffer straight ahead (140 degrees / 1536 = 11 texels per degree, under 15.2). It is 1.2 % of the device memory (96 / 8,192).
- MEASURED 2026-12-04 (T-005 step 3; `tools/perf.sh of=play`, emulated XR; the ledger, not the GPU): with Scenes 0-1
  built and everything warmed at boot (E.3), 26 textures, 37.5 MiB resident (36.2 in the run at 1985c44; this run's working tree holds
  other owners' uncommitted bio changes), by owner: UI 24.1 (EIGHT 1024 x 512 panel canvases at 2.67 each = 21.3: launch, full, figure page,
  question, card, system, calm, menu; caption 1.10; label strip and control bar 0.83 each; teacher mark 0.02); bio 8.4
  (wall paving 1024 x 1024 5.33, the largest; two separate 512 x 512 `Tex_LeukoRuffle` textures, 1.33 each, one per white-cell
  program; shell backdrop 0.33; wall grain 0.08); controller models 2.7 (two 512 x 512 base colours); core 2.3 (seven
  256 x 256 instrument faces, 0.33 each). Nothing above 1024 on a side except the 1280 x 128 strips; no 2048 x 1024 still
  exists in the build. IN USE per state (bound by the state's draws over 20 s): S0 4.6, S1-work 12.1, S1-density 7.5,
  S1-calm 12.4 MiB, against 44 / 24 / 24 / 24. Verdict: right against this part: far under the 96 MiB ceiling and the
  per-scene rows, because the four Scene 0 stills (32.0 planned) are not built as textures. One line is over its plan:
  UI is 24.1 against 17.2, eight panel canvases where the plan has a pool of four; the margin covers it today. Returns
  if ever needed: a pool of four panel canvases (or the launch panel released after the launch press, outside the
  session's frames) 10.7 MiB (lesson-designer); one shared `Tex_LeukoRuffle` 1.33 MiB (cell-lookdev-artist).
- Rule: one `webglcontextlost` event or one unexplained tab reload in any device run halves the ceiling to 48 MiB (two
  stills resident, scene textures created and released under the fades) until the cause is found. The context-lost
  counter and `performance.memory` are in the device reports since schema 2.

### E.5 Canvas and `CanvasTexture` rules (UI panels, screens, label strip)

1. Per frame: 0 canvas redraws and 0 texture uploads. A canvas is redrawn only when the state it shows has changed.
2. Hover and press feedback is never a redraw (today's defect: a 2048 x 1024 re-upload on hover, backlog H-11); it is a
   highlight quad or a uniform.
3. Anything that changes continuously is geometry, not a canvas: gauge needles, dial marks, the flow gauge, the pressure
   band, progress marks. A number that changes more often than once per second comes from a glyph atlas.
4. Size by angle, not by habit: canvas pixels per degree at the nearest reading distance = 1.2 to 2.5 times the eye
   buffer's pixels per degree straight ahead, e_h = 15.2 (MEASURED: part C note 1, the constant `eye_px_per_deg_h` of
   D.5; UI_RULES J.9 ruling 1 recomputed UI-38 with it, in place of R3's assumed 18.3). Ratios of the canvases UI-38
   fixes (UI_RULES J.9): full panels 1.53, control bar 1.65, label strip 1.91 - all inside 1.2-2.5. There is NO
   density exception any more: the label strip is 1280 x 128 with mipmaps (0.83 MiB) on 0.96 x 0.096 m, 29.1 texels per
   degree (the withdrawn 2048 x 256 was 3.06 e_h, outside the range, and read mostly from its quarter-size mip level);
   a strip redraw is 0.63 MiB, inside S_max of rule 7. DC-UI-02 compares the two strips on the headset. The shell's
   2048 x 1024 launch panel is far over the range (R4 Q9 item 9) and costs 10.7 MiB with mips; it goes to 1024 x 512
   unless DC-UI-01 shows 1024 is not sharp enough.
5. Every canvas texture that is read has mipmaps, trilinear filtering and anisotropy 4 (R4 Q9 item 9).
6. At most one upload per frame; never in the frame of a fade start, a governor step or a scan lock.
   How `tools/perf.sh` reads rules 1, 6 and 7 (2026-12-04): `texture_uploads_per_frame 0` of D.5 is the STEADY state
   (rule 1): FAIL when the same texture is uploaded in two consecutive frames or when more than
   `texture_upload_events_per_s` frames per second carry an upload. An upload on a content change (step, page, hint,
   answer, armed skip: UI-39) is an EVENT and is allowed: at most `texture_uploads_event_per_frame` (1) in a frame, at
   most `texture_upload_bytes_max` (S_max, 2 MiB) bytes, and never in a frame that starts a world fade or steps the
   governor (the probe sees both; the scan-lock frame is the lesson's and is `audit:texture-uploads`' job). Every
   event is listed with its texture, owner and time. First seen (2026-12-04): one `UI_Caption` 1024 x 212 upload
   (868,352 B) 15.7-17.0 s into the window in S0, S1-work and S1-density, not in a forbidden frame: an allowed event
   (INFERENCE: the hint ladder's caption at hint 1; the probe names the texture, not the reason).
7. Largest upload allowed while moving cells are visible: S_max = 8 MiB x 2 ms / D, where D = (the highest `maxMs`
   while sweeping the ray on and off the launch button, DC-011, which re-uploads 8 MiB) minus (the idle shell's
   frame time in M2: its `p99Ms`, 11.82-12.96 ms, not its `maxMs`, which reached 44.31 ms once). Until DC-011 reports:
   S_max = 2 MiB (one 1024 x 512 panel), a HYPOTHESIS. Larger redraws wait for a still panel, a fade or the opaque glass
   of a calm state.
8. Every canvas whose content is known at boot is drawn and uploaded at boot (E.3 step 4).

### E.6 Garbage-collection rules

A collection pause is a missed frame that no budget line shows. Rules for every `update*` function and everything the
animation loop calls:

1. No object, array, closure, string or typed array is created per frame: no `new`, no array or object literals, no
   `map` / `filter` / `slice` / `concat` / spread, no template strings, no `for ... of` over anything but an array, no
   `Object.keys`. Scratch vectors, matrices and typed arrays are module-level and preallocated (AGENTS.md).
2. No `Raycaster.intersectObject` per frame (it pushes hit records; it also tests every instance of an `InstancedMesh`:
   R3 Q2): panels are hit with ray-plane arithmetic, cells with at most 64 candidates evaluated from the flow formula.
3. `GamepadWrapper.update()` allocates per button per frame (QA T-001 defect 6): removed or replaced (H-11).
4. Statistics for the governor and the dev read-outs live in typed-array rings (as `createFrameSampler` does).
5. What cannot be removed: the browser creates pose objects for `getViewerPose` and `getPose` each frame. So "0" means
   0 from this project's code: the pass line is heap growth <= the shell's own growth + 100 kB per minute, measured on
   the Mac between two forced collections 60 s apart (`tools/perf.sh`). The allocation behaviour of the page's code is
   the same on the Mac and on the headset; the length of a pause is not, and shows on the headset as `maxMs` far above
   `p95Ms`.

### E.7 Audio: cost review of `docs/audio/SOUND_LIST.md` part D

Verdict: ACCEPTED, with conditions. Everything in SND part D is a hypothesis, as it says; nothing has been run on a
headset. The design is the cheap one: no files, no decoding, every node built once, sound shaped by parameter
automation on the audio thread, nothing allocated per frame.

| Item of SND part D | Its figure | Decision | Condition / where it sits in this budget |
|---|---|---|---|
| Main thread per frame (D.6): one look-ahead comparison, nine listener writes while a 3D-panned source sounds | under 0.1 ms on average | accepted | no line of its own: inside "lesson logic and UI" of B.1 (0.5 ms at 90 Hz). Limit 0.1 ms per frame, read as the MEAN of the audio engine's span over a report window (the browser timer steps 0.1 ms: `page.performanceNowStepMs`, G.0a, so one frame cannot show it); the p95 test is the differential one of DC-SND-06 (condition 6) |
| Scheduling bursts (D.3): about 16 events per beat, sequences "written in one go" | - | accepted with condition 1 | p95 decides, not the average |
| Graph: 88 nodes (79 + 2 `PannerNode` + 7 `StereoPannerNode`), built once; at most 8 voices sounding | count never changes | accepted as the limit (D.5 block: `audio_nodes 88`, `audio_panner_nodes 2`, `audio_voices_sounding 8`) | a node created after the build is a defect, as a program compiled in the session is |
| Start-up (D.5, D.6): graph built right after the VR-button click, 10-20 ms | once | accepted with condition 2 | not in the 5.0 s of E.2 (it cannot run before the click) |
| Audio thread: about 20 active nodes, 2 equal-power panners, 1 compressor | "a few per cent of one core" | accepted as unknown | not frame time, but it shares the processor and the heat budget: condition 6 |
| Memory: one 4 s mono buffer at 48 kHz | 192,000 x 4 B = 768 kB | accepted with condition 3 | inside the 64 MiB heap line of E.4 |
| Bytes (D.7): 0 files; 8-12 kB of code | - | accepted | `audio_file_bytes 0`; inside the main-chunk limit of E.1 (today 612 kB of 1,000 kB) |
| HRTF | dev-only `?hrtf=1` | accepted | never on the student path without a DC-SND-05 result AND a DC-SND-06 run with it on |
| Listener follows the head | - | accepted | no allocation (condition 4) |
| Watchdog at 4 Hz (the one session state of UI-96) | - | accepted; it belongs to `src/core` (UI_RULES UI-96, SND H.5), not to the audio engine | no allocation; its cost is xr-interaction-engineer's line (input and interaction, B.1) |

Conditions:

1. No more than 64 parameter events are scheduled in one frame (HYPOTHESIS for the size of a burst that stays under
   0.1 ms). A longer sequence is written over several frames inside its look-ahead. The beat (about 16 events, at most
   about two beats per second) is far inside this.
2. The graph build (10-20 ms, more than one frame period) must be over before the first frame of the session is
   presented, or it is a missed frame at the moment the student enters. The session request takes far longer than
   20 ms, so building immediately after the request is issued should meet this; the `boot` block of the device reports
   (open point 7) gets `audioGraphMs` and the time from the click to the first XR frame. The noise samples are filled
   at page load (E.2's texture-generation second covers their few milliseconds).
3. The noise table is a `Float32Array`, not a plain array (192,000 numbers in a plain array are 1.5 MB or more of
   heap), copied once into the `AudioBuffer`.
4. Per frame the engine reads the audio clock through `currentTime` only. `getOutputTimestamp()` returns a new object
   on each call and is not used in the frame loop; `outputLatency` is read once per second at most. Listener and
   panner positions are written with direct `.value` assignments from scratch vectors (as SND D.3 and D.4 say).
   `tools/perf.sh` runs its heap-growth check with the sound unlocked and playing.
5. The beat clock (SND D.3) is owned by the audio engine and read by the gauge and the simulation. `currentTime`
   advances in steps of one render quantum (128 samples = 2.7 ms at 48 kHz), so the phase used for drawing is
   extrapolated with the frame time between steps; no sound timing ever depends on a timer or on the frame rate.
6. Measured by DC-SND-06 (three one-minute runs: sound off, sound on, `?audiostress=1`) with `?fps=1` reports. Pass
   line of THIS file, replacing "average changes by less than 0.2 ms": the sound-on run HOLDS (B.2) whenever the
   sound-off run does, its `p95Ms` is at most 0.2 ms above it, and its `missed / frames` is not higher by more than
   0.002. DC-SND-13 (28 minutes) is the heat check: its later `fps` reports must not be worse than the first by more
   than the drift line of G.4 line 9. If either fails, or crackle is heard: the cut order is SOUND_LIST D.6 "THE CUT
   ORDER", which is BINDING and is quoted here, not restated (this file keeps no order of its own): (1) the two
   `PannerNode` become `StereoPannerNode`; (2) voice pools 4 + 3 -> 3 + 2; (3) compressor -> soft clip, only after
   QA-SND-1; (4) the bed's two modulators go; (5) the pad goes; (6) the far bed goes, LAST. One step at a time, each
   re-checked; build or boot choices, never at run time; the machine-block maxima of D.5 hold after every step. The
   governor of B.4 never touches sound.
7. Still OWED before DC-SND-06 can run as written (SND H.5 item 4; T-003 read-out and the Phase 2 engine): `audioGraphMs`
   and four audio lines in the read-out (context state, sample rate, `baseLatency`, `outputLatency`) plus the audio
   engine's span as a window mean; the three dev switches of SND H.1; `cut=N` for `?audiostress=1` (N = 0 to 6, the
   first N steps of the D.6 order); optional: one run with the context at a lower sample rate (a measurement asked of
   this file, after step 6 fails).

Not reviewed here: loudness, mix and content (SND parts A-C, E-G), which are not cost.

## F. Fallback ladder

Principle: content honesty outranks looks. A step that changes what a label says changes the label in the same frame;
a step that would make a label false and cannot update it is not taken. Steps are taken in this order, top first.
"Run-time" = the governor may take it (B.4); "boot" = decided once per session from the device results; "design" =
decided before release from the sweep.

| # | Step | Kind | Taken when | What the student sees | What must change with it |
|---|---|---|---|---|---|
| 0 | No reduction: check that the scene is the budgeted one (program count constant, 0 uploads, counts as D.3). Then the measures nobody sees: the MSAA remedy if `msaa.path` is `blit` (part C note 2); merged draws; front / back lane-group culling if sweep group B shows vertex-bound | design | always first | nothing | nothing |
| 1 | Foveation 0.5 -> 0.75 -> 1.0 | run-time, at covered moments only | fragment-bound (sweep group C), AND only at a value at which DC-UI-02 has passed; if DC-UI-02 fails at 0.75, this step is skipped (UI-45) | softer periphery; instruments and the label strip at the edge of view lose sharpness | no label |
| 2 | Far tier: trim inside the haze (count down, most hazed first), then haze end 20 m -> 16 m -> 12 m with the far tier's outer limit and the flow slab (S1 B.3) following | run-time (trim), covered moments (haze distance) | vertex-bound | the haze stands closer; fewer far flecks | none IF the label's N is defined on the near and middle tiers (ART E.1's preference); otherwise N is recomputed. Audit: no instance outside the haze range |
| 3 | Near-tier radius 3 m -> 2 m: cells 2-3 m away use the 80-triangle mesh | design, or a covered moment | vertex-bound | a ten-sided outline on cells 2-3 m away (0.156 m at 2 m = 4.5 degrees, about 80 px) | ART D.1 "wrong if" (edge-on dumbbell) re-checked on that mesh; E-R3-04. Saves at P50, with the full-detail window of S1 shortened from 3 to 2 slots per near lane (S1 H.4): 41 of 123 near cells x ( 288 - 80 ) = 8.5 k per eye; small, so it is taken only together with step 2 |
| 4 | Population tier P100 -> P50 -> tier_min: every cell class and the clot by the same k | run-time, at covered moments | still missing frames | fewer cells of every kind; white cells 8 -> 4 -> 2 in Scene 1 (the scanner arrow ends the search) | "1 of N" doubles with each halving, computed from the counts actually submitted (FACTS FN-08 must be a formula). True-density moment: full shell -> reduced shell -> still picture. Audit: count ratio unchanged |
| 5 | Scene-specific cuts that SCENES already words honestly: S1-07 in its picture form instead of a shell form (the step itself is never dropped: BIO SH-01); cut-away only while the flow is hidden; LDL beads 1,500 -> 750 | design or covered moment | one state is the only one over | as described | S1-07 keeps its narration and label in either form; "blood flow hidden" note; the "enlarged" label is unchanged |
| 6 | Frame rate 90 -> 72 (`updateTargetFrameRate( 72 )`) | boot (rule B.3) or the governor's last step, under a fade, once | the tier_min population does not hold 90 | slightly less smooth motion | nothing on screen (motion is in seconds); every ms line of part B switches column |
| 7 | MSAA off (`antialias: false`; r165 has no 2x) | boot only (a context attribute) | NOT REACHABLE on OculusBrowser 157: its trigger was `msaa.path` = `blit`, and M1 reads in-tile. Kept for a browser update that brings `blit` back (then: remedy of part C note 2 first, then M7) | crawling edges on every cell and thread; alpha-to-coverage edges become hard | the flap edge and the cut-away wipe use ART's swap fallback; no label |
| 8 | Resolution 1.0 -> 0.9: EITHER framebuffer scale 0.9 (boot only, before the session) OR viewport scale 0.9 through `XRView.requestViewportScale` (available: M1; set at a covered moment, held for the whole scene, undone at the next covered moment) - the second only if sweep stage C5 shows it takes effect with r165. M4 (G.0a.3 point 5): it DOES take effect (1344 x 1408 read back at 0.8), and the browser KEEPS the last scale: the undo is an explicit request of 1.0 on every view in every frame from then on (the sweep's fix S-1), verified by reading back the full viewport | boot, or covered moment | fragment-bound after step 1; NEVER in Scene 0 (its 1.2-degree fit-check digits would fall to 10.1 px, under the threshold R4 placed the floor above: UI_RULES J.9); in any state with text in view ONLY after DC-UI-01 has passed at 0.9 (until then the step is limited to text-free moments, or skipped) | everything softer: straight ahead 15.2 -> 13.7 px per degree horizontally, 13.3 -> 12.0 vertically (part C note 1); fragments x 0.81 | UI_RULES text sizes re-checked at 13.7 / 12.0 (SMALL 1.2 and STRIP 1.4 suffer first); DC-UI-01 at 0.9. Never a per-frame dynamic resolution (part C row 21) |
| 9 | Population below tier_min (to P25) | design | 72 Hz does not hold tier_min | a visibly emptier artery (R5 E1: "a clear tube with a few cells") | NOT a render decision: art and biomedical re-review; the main session is told that the realism bar's point 3 cannot be met at the approved look |

Order explained: steps 1-3 cost looks only at the edge of view or in the haze; step 4 costs density but stays honest
through the label; step 6 (72 Hz) comes before the steps that damage text legibility or edge quality everywhere (7, 8),
because legibility is a hard requirement (R4) and 72 Hz is an allowed floor; step 9 is last because it changes what
the picture claims.

What M4 changed in the ladder (G.0a): the order stands. Step 4 now starts at P100 (provisional, D.1) and ends at the
guaranteed P50 without new art. Step 8's viewport-scale option is available on OculusBrowser 157 and must be undone by
an explicit request of 1.0 (row 8). Which of steps 1 (fragment) or 2-3 (vertex) comes first in practice is still
open: the bound test (G.4 line 8) had no valid stage; DC-020 decides it. The shell form of S1-07 is the first state
expected to need step 5 (D.2 "M4 outcome").

## G. Measurement plan

### G.0 Runs done so far (MEASURED on the headset; source files in `.claude/state/device-reports-headset/`)

| Run | When | Files | Scene and build | Result in one line |
|---|---|---|---|---|
| M1 (E-R3-01, DC-014) | 2026-12-03 15:29 +0800 | `20261203-072931-xrinfo.json` (window 1), `20261203-072944-xrinfo.json` (window 2), `20261203-072901-hello.json` | Phase 0 shell (cockpit, launch panel, two controller models; 13-24 k triangles, 32-56 draws per frame), DEV build of the working tree at e4b1b6b plus the uncommitted start of the sweep, foveation 1.0 | Adreno 740, OculusBrowser 157; projection layer 3360 x 1760, each eye 1680 x 1760; 90 Hz granted of 72 / 80 / 90 / 120; MSAA x4 in-tile, 0 warnings; highp; ASTC and ETC; multiview extensions present; no parallel compile, no timer query; `requestViewportScale` present; predictions 1-10 PASS, 11 FAIL (good direction), 12 UNREAD; both windows 0 of 270 frames missed, p95 11.58 / 11.56 ms |
| M2 (DC-016) | 2026-12-03 15:31-15:34 +0800 | `20261203-073125-fps.json` to `20261203-073355-fps.json` (six, `sequence` 1-6, 10 s to 160 s), `20261203-073110-hello.json` | same shell, same build, foveation 1.0 | 5 of 14,269 frames missed (0.035 %); `p95Ms` 11.57-11.71; worst frame 44.3 ms once (report 2); CPU mean 1.28-1.43 ms, p95 1.7-2.1 ms at 22-36 draws; heap 11.2 MB of 2.06 GB; 0 context losses |
| M4 (E-R3-02, E-R3-03; DC-018, DC-019) | 2026-12-03 16:22-16:32 +0800 | run 1 `20261203-082651-sweep.json` (13 of 13 stages, `complete` true; page loaded 08:22:31 UTC), run 2 `20261203-083245-sweep.json` (13 of 13, `complete` true; loaded 08:28:29 UTC); the cumulative files before them are earlier states of the same two runs | the sweep `?dev=sweep` and `?dev=sweep&run=2` on the shell (stand-in discs, wall, shells; G.2), DEV build of the working tree at 3b8eae8, foveation 0.5 (read back), 90 Hz, MSAA x4 in-tile | every stage held the rate on lines 1-2 of B.2 (worst p95 12.12 ms in F1; 19 of 35,089 frames missed, 11 of them in the two stages with an in-session compile); 24 of 26 stages INVALID by line 5 (pose), so no knee and no tier by rule; c_draw 4.55 microseconds (G.4 line 5), c_hero 0.571 microseconds; viewport scale 0.8 takes effect (C5) and then STAYED for the rest of run 2 (defect S-1). Judged in G.0a |

Read with `bash tools/device-report.sh --device` (and `--kind fps`, `--json`). What these runs settle and what they do
not: header of this file; B.2 (calibration), B.3 (rates), B.5 (CPU), C rows 1-4, 7, 8, 13, 20-22 and notes 1-2, E.1, E.3,
E.4, part H. They settle no number of part D.

### G.0a Run M4 on the headset: what it establishes and what it does not (written 2026-12-03 16:39 +0800)

Sources: the two files of the M4 row of G.0, in `.claude/state/device-reports-headset/`; printed by
`bash tools/device-report.sh --kind sweep --device`. Every figure below is a field of those files (paths relative to
`report.stages[i]` unless the path starts with `report.`) or arithmetic on such fields. Common to all 26 stages
(MEASURED): `report.emulator` false; `timing.frameRate` 90, `timing.periodMs` 11.111; `foveationApplied` equals
`params.foveation` (0.5; 0 in C1, 1 in C2); `visibilityChanges` empty; `contextLost` 0; `heap.usedStart` =
`heap.usedEnd` = 19.3 MB; `report.msaa` in-tile, x4; `report.page.performanceNowStepMs` 0.1 (so `cpu` figures move in
0.1 ms steps; the means do not). `timing.xrFrameTime.p50Ms` is 11.09-11.12 ms in every stage: the frame is locked to the
display; with no GPU timer (G.0), "holds" says the GPU finished inside the period, NOT how much of it was left.

#### G.0a.1 The stages as measured

Columns: triangles and calls per frame = `render.triangles`, `render.calls` (last measured frame); p95 / p99 / max =
`timing.xrFrameTime.*Ms`; missed = `timing.xrFrameTime.missed` / `.frames`; CPU = `cpu.p50Ms` / `cpu.p95Ms`; forward =
`pose.inToleranceShare` (cone of `pose.toleranceDeg` 20 degrees round the seat's forward axis; 10 degrees round the mark
in B2); pitch / yaw = `pose.meanPitchDeg` / `pose.meanYawDeg`; viewport = `viewport.readBack` per eye.

| Stage | k | Triangles | Calls | p95 / p99 / max ms | Missed | CPU p50 / p95 | Forward | Pitch / yaw | Viewport | Verdict (`holds.failed`) |
|---|---|---|---|---|---|---|---|---|---|---|
| A0 | 0 | 55,564 | 36 | 11.52 / 11.71 / 12.19 | 0 / 1,350 | 1.4 / 2.0 | 0.861 | +3.9 / +7.3 | 1680 x 1760 | invalid: pose |
| A1 | 0.25 | 163,852 | 42 | 11.46 / 11.67 / 27.54 | 1 / 1,350 | 1.4 / 2.0 | 0.333 | +5.4 / -17.8 | full | invalid: pose |
| A2 | 0.5 | 278,332 | 44 | 11.59 / 13.92 / 52.80 | 6 / 1,343 | 1.3 / 1.9 | 0.750 | +4.4 / +11.3 | full | invalid: programs 15 -> 16; pose |
| A3 | 0.8 | 416,500 | 56 | 11.49 / 11.69 / 14.07 | 0 / 1,351 | 1.2 / 1.7 | 0.325 | +10.0 / +0.7 | full | invalid: pose |
| A4 | 1.0 | 502,900 | 56 | 11.61 / 11.76 / 15.58 | 0 / 1,350 | 1.4 / 1.7 | 0.014 | -13.1 / -28.7 | full | invalid: pose |
| A5 | 1.25 | 595,852 | 42 | 11.58 / 11.81 / 12.10 | 0 / 1,350 | 1.2 / 1.6 | 0.156 | +8.9 / +14.7 | full | invalid: pose |
| A6 | 1.5 | 709,924 | 40 | 11.62 / 11.79 / 12.04 | 0 / 1,350 | 1.2 / 1.6 | 0.207 | +26.8 / -7.8 | full | invalid: pose |
| A7 | 1.8 | 846,780 | 48 | 11.63 / 11.94 / 24.37 | 1 / 1,349 | 1.5 / 1.9 | 0.353 | +9.2 / +3.2 | full | invalid: pose |
| A8 | 2.4 | 1,100,152 | 52 | 11.63 / 11.96 / 18.10 | 1 / 1,351 | 1.5 / 2.0 | 0.894 | +10.1 / +6.3 | full | invalid: pose (0.6 points short) |
| A9 | 3.0 | 1,359,444 | 52 | 11.69 / 11.95 / 12.31 | 0 / 1,350 | 1.4 / 2.1 | 0.551 | -21.5 / -8.5 | full | invalid: pose |
| B1 | 0 (defect S-2) | 55,816 | 40 | 11.62 / 11.82 / 11.98 | 0 / 1,350 | 1.2 / 2.0 | 0.065 | -49.1 / -1.7 | full | invalid: pose; no cells |
| B2 | 0 (defect S-2) | 55,816 | 40 | 11.63 / 11.84 / 20.20 | 2 / 1,350 | 1.3 / 1.8 | mark 1.000 | -65.1 / -4.1 | full | VALID, HOLDS - but with no cells |
| G | 1.0 | 487,816 | 46 | 11.58 / 11.78 / 12.22 | 0 / 1,351 | 1.3 / 1.7 | 0.000 | -64.6 / -1.5 | full | invalid: pose (still looking at the mark) |
| R0 | 1.5 | 716,796 | 46 | 11.69 / 12.29 / 59.44 | 5 / 1,341 | 1.7 / 2.3 | 0.801 | -6.2 / +1.1 | full | invalid: programs 15 -> 16; pose |
| C1 (fov 0) | 1.5 | 703,720 | 44 | 11.68 / 11.92 / 12.58 | 0 / 1,350 | 1.6 / 2.3 | 0.409 | -23.7 / +1.2 | full | invalid: pose |
| C2 (fov 1) | 1.5 | 711,272 | 50 | 11.59 / 11.99 / 12.44 | 0 / 1,351 | 1.3 / 2.0 | 0.205 | -31.9 / +5.2 | full | invalid: pose |
| C3 (flat) | 1.5 | 703,720 | 44 | 11.72 / 11.94 / 12.27 | 0 / 1,350 | 1.4 / 1.8 | 0.191 | -38.4 / -10.3 | full | invalid: pose |
| C4 (vs lite) | 1.5 | 703,484 | 38 | 11.57 / 11.77 / 18.12 | 1 / 1,351 | 1.3 / 1.6 | 0.008 | -57.4 / -11.6 | full | invalid: pose |
| C5 (viewport 0.8) | 1.5 | 717,180 | 46 | 11.70 / 11.94 / 12.40 | 0 / 1,350 | 1.4 / 1.8 | 0.635 | +7.4 / -2.5 | 1344 x 1408, `tookEffect` true | invalid: pose |
| R1 | 0.5 | 285,100 | 46 | 11.55 / 11.75 / 11.98 | 0 / 1,350 | 1.3 / 1.8 | 0.797 | +4.0 / +8.5 | 1344 x 1408 (S-1) | invalid: pose |
| D1 (+100 meshes) | 0.5 | 287,580 | 248 | 11.68 / 11.92 / 12.15 | 0 / 1,351 | 2.7 / 3.3 | 0.824 | +6.2 / -1.4 | 1344 x 1408 (S-1) | invalid: pose |
| D2 (+200 meshes) | 0.5 | 276,524 | 446 | 11.60 / 11.83 / 19.07 | 2 / 1,348 | 3.6 / 4.3 | 0.593 | +0.1 / -7.1 | 1344 x 1408 (S-1) | invalid: pose |
| E1 (+300 CPU-moved) | 0.5 | 444,284 | 40 | 11.56 / 11.83 / 12.08 | 0 / 1,351 | 1.4 / 1.8 | 0.358 | +9.3 / +1.3 | 1344 x 1408 (S-1) | invalid: pose |
| E2 (+1,000 CPU-moved) | 0.5 | 847,644 | 44 | 11.70 / 11.93 / 12.39 | 0 / 1,350 | 1.8 / 2.2 | 0.907 | +4.1 / -0.3 | 1344 x 1408 (S-1) | VALID, HOLDS - at 0.64 of the fragments |
| F1 (full shell) | 0 | 344,476 | 38 | 12.12 / 12.36 / 12.76 | 0 / 1,351 | 1.5 / 2.1 | 0.538 | -3.5 / +3.7 | 1344 x 1408 (S-1) | invalid: pose |
| F2 (reduced shell) | 0 | 180,444 | 38 | 11.68 / 11.99 / 12.70 | 0 / 1,350 | 1.2 / 1.6 | 0.880 | -1.1 / +2.9 | 1344 x 1408 (S-1) | invalid: pose |

Sum (ARITHMETIC): 19 of 35,089 frames missed; without A2 and R0 (the compile stalls) 8 of 32,405 = 0.025 %, the same
order as the idle shell in M2 (0.035 %). Run 2 began 6 minutes after run 1 (`report.pageLoadedAt` 08:22:31 and
08:28:29 UTC) and its last stages (minutes 9-10 of load) are no worse than run 1's first.

#### G.0a.2 Defects of the sweep these reports show (fixed in `src/dev/sweep.js` for the re-run: G.2)

- S-1 The viewport scale of C5 was never undone. `viewport.readBack` is 1344 x 1408 in R1, D1, D2, E1, E2, F1 and F2
  although `viewport.requested` is 1: the wrapper asked for a scale only while it was below 1, and the browser keeps the
  last request. So every run-2 stage after C5 shaded 0.64 of the eye buffer: E2 (the one valid cell stage) and both
  shell stages say nothing about the full-size buffer. CPU figures (D, E) are not affected (the draws are the same).
- S-2 An invalid stage was taken for the knee. A0 failed only line 5 (pose), the sweep set `report.kFail` 0 with
  `report.kneeFound` true, so B1 and B2 ran with NO cells (`params.k` 0, 55,816 triangles) and the vertex-bound test
  measured nothing; run 2 then had no stored k (`report.kFailStored` false) and ran at the default k_ref 1.5.
- S-3 No pose guidance. The panel said "look STRAIGHT AHEAD"; nothing showed where forward is or whether the head was in
  the 20-degree cone, and only B2 waited for its pose (it is the one pose-valid stage of run 1). After B2's "look down"
  the head stayed down for G (pitch -64.6) and, in run 2, for C1-C4 (pitch -24 to -57).
- S-4 The in-session compile is counted, not named (E.3).
- In `tools/device-report.sh`: line 8 ("bound by") printed FRAGMENT-BOUND from invalid stages. It compared C1-C4 (0 or 1
  missed) with R0, whose 5 missed frames were the compile stall. That verdict is WITHDRAWN; the tool now refuses to
  judge line 8 and line 9 (drift) from invalid stages.

#### G.0a.3 What the runs DO establish, although the stages are invalid

1. CPU cost is independent of the pose, so c_draw, c_hero and the CPU base are measurements. Every cell tier, every
   group-D mesh and the group-E instances have `frustumCulled = false` (`src/dev/sweep.js`: `instanced()` for the tiers
   and shells, the `Dev_Sweep_Draw_*` meshes and `Dev_Sweep_Heroes` in `buildScene`), so what
   is submitted does not depend on where the head points; only shell objects (controllers, panels, cockpit) are culled,
   which moves `render.calls` between 36 and 56 per frame, at most about 0.1 ms at the c_draw below. Results in B.5,
   D.4 and D.3 (CPU-moved instances).
2. Vertex work is submitted in full whatever the pose: a tile-based GPU runs every submitted vertex through the binning
   pass (CL-07; part A line 4), so the binning half of the vertex cost of up to 1,359,444 triangles per frame with the
   full `vs=full` lane chunk was paid in every A stage, including the ones looking at the floor. The rendering-pass half
   is paid only for the triangles that fall in the view (INFERENCE from the same tiling, not separable on this
   browser). Read: the vertex load of 2.3 times the heaviest P100 state (587 k) did not make the headset miss frames.
3. Fragment cost of cells in view WAS sampled, but not at the rule's share. The stand-in population fills every
   direction round the seat except below the wall plane 1.2 m down (G.2 placement), so a view 10-30 degrees off the
   forward axis still holds a comparable field of cells; a view pitched down 40-65 degrees sees mostly the wall and the
   1.2 m layer above it (INFERENCE from the placement). The stages with a mostly forward-ish view: A0-A3, A5, A7, A8
   (mean pitch -6 to +11, mean yaw within 18 degrees). The best of them, A8: 1,100,152 triangles, `inToleranceShare`
   0.894 (0.6 points under the line), full viewport, 1 of 1,351 frames missed, p95 11.63 ms. The one valid cell stage,
   E2: 847,644 triangles with 1,000 near-detail discs 2-3 m in FRONT of the seat (heavy fill in the forward view),
   0.907 forward, 0 missed, p95 11.70 ms - but at 0.64 of the fragments (S-1).
4. The shell forms are the one fill warning. F1 has the highest p95 (12.12 ms; line 2 of B.2 is 12.22 ms) and the highest
   p99 (12.36 ms) of all 24 stages without a compile, at 0.64 of the fragments (S-1) and with the head in the shell's
   direction only 53.8 % of the time. Its frame-time spread is the widest of the two runs while no frame was missed:
   read as "close to the limit", not as "fails". F2 (reduced shell, 0.880 forward, 0.64 of the fragments): p95 11.68,
   0 missed.
5. Viewport scaling works with r165 on this browser: C5 read back 1344 x 1408 per eye, the expected 0.8 x 1680 and
   0.8 x 1760 (`viewport.tookEffect` true), through the `XRWebGLBinding.getViewSubImage` wrapper. And (S-1) the request
   PERSISTS until 1.0 is requested again: fallback step 8 must undo it explicitly (F).
6. No sign of drift in 10 minutes of continuous load (point after the table). Stage G cannot be compared with A4 by rule
   9 of G.4: both are invalid with different poses.
7. CPU base at every load (pose-independent, point 1): `cpu.p50Ms` 1.2-1.8 and `cpu.p95Ms` 1.6-2.3 ms in all stages
   without extra draws, 1,359,444 triangles included (A9: 1.4 / 2.1). Triangles cost the main thread nothing
   measurable: instancing moves the work to the GPU, as planned.

#### G.0b The re-run DC-020 (M4b; 2026-12-03 16:59-17:09 +0800; judged 17:11 +0800)

Sources: run 1 `20261203-090343-sweep.json` (13 of 13, `complete` true, page loaded 08:59:10 UTC), run 2
`20261203-090857-sweep.json` (13 of 13, `complete` true, loaded 09:04:46 UTC), the cumulative files between them, in
`.claude/state/device-reports/` and `.claude/state/device-reports-headset/`; `bash tools/device-report.sh --kind sweep
--device`. Sweep with the fixes of G.2 "Changes after M4". Common: `emulator` false, 90 Hz, foveation read back as asked,
MSAA x4 in-tile, no visibility change, 0 context losses; `scene.inSessionWarm` 101 objects, programs 16 -> 16 in both
runs. Run 1 stored `kFail` 3 (`kneeFound` false, `kFailStored` true); run 2 read it (`kRef` 3, `kRefFrom` localStorage).
15 of 35,097 frames missed in the 26 stages (0.043 %).

| Stage | k | Triangles | Calls | p95 / p99 / max ms | Missed | CPU p50 / p95 | Forward | Viewport | Verdict |
|---|---|---|---|---|---|---|---|---|---|
| A0 | 0 | 55,612 | 32 | 11.54 / 11.68 / 15.67 | 0 / 1,350 | 1.3 / 2.0 | 1.000 | 1680 x 1760 | VALID, HOLDS |
| A1 | 0.25 | 163,900 | 38 | 11.57 / 11.81 / 24.65 | 1 / 1,349 | 1.2 / 1.7 | 1.000 | full | VALID, HOLDS |
| A2 | 0.5 | 271,692 | 40 | 11.55 / 11.70 / 11.97 | 0 / 1,351 | 1.1 / 1.4 | 1.000 | full | VALID, HOLDS |
| A3 | 0.8 | 401,212 | 42 | 11.54 / 11.83 / 44.57 | 2 / 1,348 | 1.2 / 1.6 (max 25.6) | 1.000 | full | invalid: programs 16 -> 17, `newPrograms` `generic_trigger_mat_R` (E.3) |
| A4 | 1.0 | 487,692 | 44 | 11.89 / 12.19 / 12.90 | 0 / 1,350 | 1.3 / 1.8 | 1.000 | full | VALID, HOLDS |
| A5 | 1.25 | 595,980 | 44 | 11.79 / 12.15 / 12.66 | 0 / 1,351 | 1.3 / 1.8 | 1.000 | full | VALID, HOLDS |
| A6 | 1.5 | 703,692 | 44 | 11.94 / 12.15 / 12.39 | 0 / 1,350 | 1.5 / 2.0 | 1.000 | full | VALID, HOLDS |
| A7 | 1.8 | 833,292 | 44 | 11.81 / 12.36 / 19.42 | 1 / 1,349 | 1.6 / 2.0 | 1.000 | full | VALID, HOLDS |
| A8 | 2.4 | 1,092,412 | 42 | 11.85 / 12.16 / 12.92 | 0 / 1,351 | 1.5 / 2.0 | 1.000 | full | VALID, HOLDS |
| A9 | 3.0 | 1,351,692 | 44 | 11.85 / 12.16 / 12.69 | 0 / 1,351 | 1.3 / 2.1 | 1.000 | full | VALID, HOLDS |
| B1 (groups 2) | 3.0 | 1,143,756 | 48 | 11.80 / 12.25 / 21.62 | 2 / 1,348 | 1.4 / 2.1 | 1.000 | full | VALID, HOLDS |
| B2 (floor mark) | 3.0 | 1,351,816 | 46 | 11.81 / 12.19 / 29.48 | 4 / 1,348 | 1.2 / 1.7 | mark | full | VALID, HOLDS |
| G | 1.0 | 487,868 | 48 | 11.57 / 11.83 / 15.83 | 0 / 1,351 | 1.2 / 1.6 | 0.070 (pitch -56.9) | full | invalid: pose (the head stayed at the floor mark) |
| R0 | 3.0 | 1,351,692 | 44 | 11.67 / 11.93 / 12.26 | 0 / 1,350 | 1.4 / 2.2 | 1.000 | full | VALID, HOLDS |
| C1 (fov 0) | 3.0 | 1,351,692 | 44 | 11.75 / 12.00 / 12.51 | 0 / 1,350 | 1.3 / 2.1 | 1.000 | full | VALID, HOLDS |
| C2 (fov 1) | 3.0 | 1,351,692 | 44 | 11.65 / 12.01 / 12.38 | 0 / 1,350 | 1.4 / 2.0 | 1.000 | full | VALID, HOLDS |
| C3 (flat) | 3.0 | 1,351,692 | 44 | 11.73 / 11.99 / 12.37 | 0 / 1,351 | 1.4 / 2.0 | 1.000 | full | VALID, HOLDS |
| C4 (vs lite) | 3.0 | 1,351,692 | 44 | 11.68 / 11.96 / 30.34 | 1 / 1,349 | 1.3 / 2.0 | 1.000 | full | VALID, HOLDS |
| R1 | 0.5 | 271,692 | 44 | 11.52 / 11.74 / 18.02 | 2 / 1,349 | 1.2 / 1.5 | 1.000 | full | VALID, HOLDS |
| D1 (+100 meshes) | 0.5 | 274,092 | 244 | 11.66 / 11.98 / 12.41 | 0 / 1,350 | 2.7 / 3.3 | 1.000 | full | VALID, HOLDS |
| D2 (+200 meshes) | 0.5 | 276,492 | 444 | 11.76 / 12.02 / 12.30 | 0 / 1,350 | 3.7 / 4.4 | 1.000 | full | VALID, FAILS line 3 (CPU p95 4.4 > 4.0 ms) |
| E1 (+300 CPU-moved) | 0.5 | 444,492 | 46 | 11.77 / 12.00 / 12.86 | 0 / 1,351 | 1.4 / 1.8 | 1.000 | full | VALID, HOLDS |
| E2 (+1,000) | 0.5 | 847,692 | 46 | 11.78 / 12.03 / 12.31 | 0 / 1,350 | 1.7 / 2.3 | 1.000 | full | VALID, HOLDS |
| F1 (full shell) | 0 | 344,604 | 40 | 11.72 / 12.02 / 12.33 | 0 / 1,351 | 1.7 / 2.3 | 1.000 | full | VALID, HOLDS (strict line: 0 < 0.005) |
| F2 (reduced shell) | 0 | 180,572 | 40 | 11.98 / 12.31 / 12.70 | 0 / 1,350 | 1.6 / 2.0 | 1.000 | full | VALID, HOLDS (strict line) |
| C5 (viewport 0.8, last) | 3.0 | 1,351,692 | 44 | 11.63 / 12.03 / 19.79 | 2 / 1,349 | 1.5 / 2.0 | 1.000 | 1344 x 1408, took effect | VALID, HOLDS |

The fixes worked: every forward stage but G is at `inToleranceShare` 1.000; every stage before C5 read back 1680 x 1760;
B1 and B2 ran at k 3; `newPrograms` named the compile.

Derived by the rules of G.4 (no judgement involved):

1. Line 2: no valid group-A stage fails, so `kneeFound` false and T_knee = A9 = 1,351,692 triangles per frame, a LOWER
   BOUND (A3, invalid by its compile, neither holds nor fails: the tool skips it).
2. Line 3: T_budget = 0.70 x 1,351,692 = 946,184. Line 9 (drift) is NOT decided (G invalid); with the drift factor 0.60
   it would be 811,015. Either way:
3. Line 4: k_max with 473.1 k per eye: S1 working ( 473.1 - 67.3 ) / 226.2 = 1.79; S2 worst ( 473.1 - 141.3 ) / 138.3 =
   2.40; S3 before the replay ( 473.1 - 92.3 ) / 138.3 = 2.75; S3 replay ( 473.1 - 110.8 ) / 88.4 = 4.10. Smallest 1.79
   >= 1: TIER P100 at 90 Hz by rule B.3 (tier_min is P50 until L-2, so B.3 line 5 gives 90 Hz). The D.1 condition is
   met as well: A7 valid and holding (its 833,292 triangles are 13.5 k under M4's A7 because fewer shell draws were in
   view; the condition rests on the knee, which is A9).
4. Line 5: c_draw = ( 3.7 - 2.7 ) / ( 444 - 244 ) = 5.0 microseconds (means: 4.94; R1 -> D1 on the means ( 2.715 -
   1.229 ) / 200 = 7.43; R1 -> D2 6.19). Formula limit 44 + floor( ( 2.0 - 1.2 ) / 0.005 ) = 204 -> the cap 200. D2
   FAILS line 3 with 444 calls (CPU p95 4.4 ms): 400 extra cheapest-kind draws alone use the whole CPU target. Decision
   in D.4.
5. Line 6: c_hero = ( 1.7 - 1.4 ) / 700 = 0.429 microseconds (means 0.397); maximum 1,000 (cap). D.3 stands.
6. Line 7: tier P100 and F1 holds by the strict line at the full buffer: the FULL shell. Decision in D.2.
7. Line 8: nothing fails at k_ref 3 (A9, R0, B1, B2, C1-C4 all hold): the stand-in load is bound by nothing at 90 Hz up
   to 1.35 M triangles. Foveation 0 (C1, the still scenes' value) holds at the heaviest load.
8. C5: viewport scale 0.8 takes effect and holds; fallback step 8 may use it (F).

Observations (MEASURED, not rules): `xrFrameTime.p95Ms` sits at 11.52-11.57 ms up to A3 (401 k) and at 11.79-11.94 ms
from A4 (488 k) to A9 (1.35 M), without rising further with load: a step, not a slope. The likeliest reading is that
the GPU is busy enough from about 0.5 M triangles to move the frame's completion later in the period while never
missing it (INFERENCE; no GPU timer). F2 has the highest p95 of run 2 (11.98) with half F1's triangles: the reduced
shell's discs at arm's length are no cheaper per pixel. No stage came within 0.24 ms of line 2 (12.22 ms).

What DC-020 does NOT establish (still owed): drift and heat (G invalid again; 10 minutes of load in two runs showed
nothing, 25 minutes are unmeasured: G.4 line 12's whole-lesson run and DC-SND-13); GPU headroom (no timer); the real
cell, wall and plaque shaders, the haze patch and the art (the stand-in has no textures and one lamp); the extra vertex
work of S1 at 869c723 (ridge smoothstep; Scene 3's 16 x 16 look-up); fill of the real Scene 2 cut-away and Scene 3
clot (no stand-in); casting; the controller event that triggered the compile (the read-out does not record input-source
changes: E.3).

#### G.0a.4 What the runs do NOT establish

- A knee or a tier BY RULE (G.4 lines 2-4): no group-A stage is valid.
- Fragment cost at a forward share of 0.9 or more, at the full eye buffer, for any cell load: A8 comes closest (0.894).
- Whether the load is vertex- or fragment-bound (G.4 line 8): B1 and B2 had no cells (S-2), C1-C4 looked at the floor,
  and nothing failed. Foveation's price (C1, C2) is unmeasured; so is the share of the fragment shader (C3) and of the
  lane chunk (C4).
- The shell forms at the full eye buffer (S-1).
- GPU headroom: nothing on this browser times the GPU (G.0); "holds" is a lower bound on nothing but the rate.
- The real lesson: real cell shaders (the stand-in has no textures, one lamp), the haze patch of part C row 15, the real
  wall and plaque, the UI; heat over a 25-minute lesson (10 minutes seen); casting; the in-session compile's cause
  (E.3).

### G.1 The owner's runs on the Quest 3S (each: one URL, then one command on the Mac)

Before any run: `bash tools/dev.sh start` on the Mac (it prints the headset address `https://<IP>:8081`); headset on the
same Wi-Fi, charged above 50 %, not charging, not casting, controllers in hand, seated. The reports reach the Mac by
themselves; the owner reads nothing aloud (D-008). M1 and M2 are DONE (G.0); the others are pending.

| Run | URL on the headset | What the owner does | Command on the Mac | What it decides here | Exists today |
|---|---|---|---|---|---|
| M1 (= E-R3-01, DC-014) | `https://<IP>:8081/?xrinfo=1` | enter VR, look straight ahead 20 s | `bash tools/device-report.sh --kind xrinfo` | DONE 2026-12-03 (G.0). Eye-buffer size, rates on offer, MSAA resolve path, precision, extensions, texture limits: part C column "verify", risks 2, 3, 5 | yes (T-003 step 1; its QA fixes are being applied) |
| M1b (= DC-017, optional) | same, OVR Metrics overlay on | read two numbers | - | prediction 12 of E-R3-01: only if the overlay's eye-buffer size equals `views.list[].viewport` may "App GPU time" be used (B.2 line 4) | needs the tool installed |
| M2 (= DC-016) | `https://<IP>:8081/?fps=1` | enter VR, look ahead 45 s; then, optional, 5 minutes | `bash tools/device-report.sh --kind fps` | DONE 2026-12-03 (G.0). The shell baseline: calibration of B.2 line 2; `render.calls` with real controller models; `maxMs` against `p95Ms` (risk 4) | yes |
| M3 (= DC-011) | `https://<IP>:8081/?fps=1` | sweep one ray on and off the button ten times | same | D = the frame-time jump of one 1024 x 512 canvas upload: sets S_max of E.5 | yes |
| M4 (= E-R3-02, E-R3-03) | `https://<IP>:8081/?dev=sweep`, then `https://<IP>:8081/?dev=sweep&run=2` | enter VR, look straight ahead; look at the floor mark when the panel says so (17 s, run 1 only). 3.7 min each | `bash tools/device-report.sh --kind sweep` | T_knee, the tier, c_draw, c_hero, vertex-bound or fragment-bound, the true-density moment: G.4 | DONE 2026-12-03 (DC-018, DC-019): c_draw and c_hero settled; 24 of 26 stages invalid by pose; judged in G.0a |
| M4b (= DC-020; the re-run) - DONE 2026-12-03 16:59-17:09 +0800, judged in G.0b | `https://<IP>:8081/?dev=sweep`, then, right after, `https://<IP>:8081/?dev=sweep&run=2` (same headset, same browser: run 2 reads run 1's k from the page's storage) | the owner instruction below. About 4.5 minutes each | `bash tools/device-report.sh --kind sweep --device` | the condition of D.1 (A7 valid and holding -> P100 default), the S1-07 form (F1, F2 at the full viewport), vertex- or fragment-bound (B at a real k, C looked at), which program compiles in the session (`newPrograms`, `scene.inSessionWarm`) | yes, after the sweep fixes of 2026-12-03 16:39 (G.2 "Changes after M4") |
| M5 | `https://<IP>:8081/?dev=sweep&rate=72` | as M4 run 1 | same | T_knee( 72 ) for rule B.3 | NO |
| M6 | `https://<IP>:8081/?dev=sweep&scale=1.1&only=tiers` | look at the ring, about 1 minute | same | whether scale 1.1 may be considered (part C note 3). Now ALSO a legibility request: UI_RULES J.9 ruling 1 names scale 1.1 the FIRST remedy if DC-UI-01 fails - it lifts BODY capitals (1.6 degrees) from 14.9 to 16.4 px, over R4's comfort figure (scale 1.1: 16.7 / 14.6 px per degree, against 15.2 / 13.3) | yes (`scale` is read by the sweep; the run itself is pending) |
| M7 | DROPPED: it was run only if M1 said `msaa.path` = `blit`; M1 says in-tile (G.0). It returns only if a later M1, after a browser update, reads `blit` | - | - | - | - |
Order: M3 can run today (about 1 minute). M4 waits for T-003 step 4 (being built). M5 and M6 only if M4's result asks
for them (M5 if tier( 90 ) < tier_min; M6 if DC-UI-01 asks for sharper text - and, since UI_RULES J.9, it is run with
DC-UI-01 so that the answer is ready if DC-UI-01 fails at scale 1.0). M1 is repeated after every Quest Browser
update (the MSAA path, the viewport-scale method and the rates belong to the browser).
A run is thrown away and repeated if the report says `emulator: true`, the session left `visible`, or the headset
showed a system dialog.

Is a re-run needed? YES (decided 2026-12-03 16:39 +0800). M4 left the tier provisional (D.1), the S1-07 form at the
picture (D.2), the bound test empty (G.0a.4) and the compile unnamed (E.3); one more pair of runs with the fixed sweep
settles all four. Owner instruction for DC-020 (to be copied into DEVICE_CHECKS.md by the main session; short on
purpose):

> Sit down, headset charged, not charging, not casting. Rest both hands with the controllers on your knees and leave
> them there. Open `https://<IP>:8081/?dev=sweep` and enter VR. A small ring floats straight ahead: look at the middle
> of the ring and keep your head still. Each step starts by itself once the ring is green; if it turns yellow or red,
> look back at it. Do not read the panel while a step runs. When the panel shows the arrow, look down at the yellow
> mark on the floor until the panel changes, then look back at the ring. When the panel says DONE (about 4.5
> minutes), open `https://<IP>:8081/?dev=sweep&run=2` and do the same (about 4.5 minutes; no floor mark). Then take
> the headset off. Nothing to read out: the Mac has the numbers.

Why "hands on the knees": the controller models then stay out of view in every stage, so `render.calls` and the
shell's share do not change from stage to stage, and the first look at the controllers (the likely compile trigger,
E.3) does not fall inside a measured stage. Why "do not read the panel": in M4 the mean pitch of the forward stages
was +4 to +10 degrees, the height of the panel.

### G.2 The sweep `?dev=sweep` (specification for T-003 step 4; dev-only, under `src/dev/`)

Parameter names avoid the keys `src/dev/params.js` already uses (`part`, `fov`, `eye`, `frames`): the sweep's own keys
are `dev=sweep`, `run`, `k`, `rate`, `scale`, `aa`, `only` (and, inside the sweep's own stage table, `groups`, `shade`, `vs`).

Scene. The Phase 0 shell stays as it is (cockpit, panel, both controller models): it is part of every real scene.
Added by the sweep, all created and compiled BEFORE the VR button is enabled:

- Placeholder red cells, three `InstancedMesh` tiers with EXACTLY 288, 80 and 12 triangles per instance (the ART D.1
  figures) and the true disc proportions (0.156 m across, 0.05 m thick at this scale). Buffers are allocated once for
  k = 3 (750 / 3,600 / 12,000 instances) and never reallocated: a stage only sets `count`. Base counts at k = 1:
  250 / 1,200 / 4,000 (R3 rec 3); a stage submits round( base x k ).
- Placement: the regions of S1 B.3 and G.2, so that the stand-in has the real population's shape. Coordinates: s along
  the stream (the seat faces across it), p = distance from the line through the eye parallel to the stream; a flat wall
  plane 1.2 m below the eye (nothing below it); nothing within 0.75 m of the eye. Near mesh: p <= 3 m and |s| <= 3 m.
  Middle mesh: p <= 8 m and |s| <= 8 m, outside the near region. Far mesh: p <= 20 m and |s| <= 20 m, outside both.
  Positions uniformly random in each region from a fixed seed (no slots or hand-over: the stand-in only needs the
  right number of triangles in the right places). All directions round the seat are populated, not only forward: this
  is what makes un-culled instancing the risk (CL-14). Each buffer is ordered by increasing p, so lowering `count`
  removes the outermost.
- Motion and vertex load (`vs=full`, the default): stateless, in the vertex shader, from ONE travel uniform (rec 2):
  travel along s with wrap inside the mesh's own region, a tumble about a per-instance axis, and the arithmetic S1 H.2
  lists for the real lane chunk: one `fract` and one `floor`, a three-round 32-bit integer mix, two sine-cosine pairs,
  a rotation of position and normal, a bend term, one cosine (the hull height; S1 at 869c723 adds one smoothstep for the
  hull ridge, not in the stand-in: about one of S1's hundred operations, inside the 0.70 margin of G.4 line 3), and two reads of a 64-entry uniform table (packed `vec4[ 16 ]`, as D.3 asks) with an
  interpolation and one square root. Speed about 0.2 m/s at 3 m: slow, the sweep must not be a comfort test. One `vec4`
  attribute per instance beside the instance matrix. `highp` in the vertex shader. `vs=lite` (stage C4 only): the
  instance transform and the travel along s, nothing else. The NEAR stand-in material has `alphaToCoverage` true and
  outputs alpha = smoothstep( 0.75, 1.0, distance to the live head ) (UI-07), so its cost is inside every A stage. CHECKED against S1 H.2 and its request O-04 (two
  sine-cosine pairs, a three-round integer mix, a 64-entry uniform-array look-up per vertex): `vs=full` contains each
  of them and the rest of S1's list; the two documents agree. If S1's chunk changes in revision, this list follows it.
- Material `shade=full`: one opaque `ShaderMaterial` doing the work the real cell shader will do, as far as it is known:
  one lamp with range fall-off, hemisphere fill, wrap diffuse, rim term, a thickness tint from a per-vertex attribute,
  a back-light term, and the radial linear fog of part C. No textures. Material `shade=flat`: unlit, no fog, same
  vertex shader (stage C3 only).
- Placeholder wall: an open tube patch and rings of about 25 k triangles with one 1024 x 1024 RGBA mip-mapped
  `DataTexture` generated at load, fogged, plus a fogged closing shell (the real wall of ART D.5 is 24.8 k).
- `frustumCulled = false` on the cell tiers (the baseline the budget assumes: 100 % submitted). `groups=2` (stage B1
  only): each tier is split into a front and a back mesh by the sign of the instance's lane position along the view
  axis of the seat; the back group's `visible` is set by a CPU test of its box against the camera frustum. (A bounding
  sphere cannot do this: a sphere that contains the camera always intersects the frustum.)
- Renderer: as today except what the stage sets; foveation 0.5 unless the stage says otherwise; governor off; no
  per-frame allocation and no upload in a stage except group E's instance buffer.

Stages. Each stage = 2 s settle (discarded) + 15 s measured. The frame-interval ring must hold a whole stage: capacity
4,096 (15 s x 120 Hz = 1,800; today's ring is 1,024, too small at 90 Hz: 1,350).

Triangles per frame at stage k (ARITHMETIC): cells 2 x 216 k x k = 432 k x k; shell with both controllers about 24 k
(SHELL) + wall 2 x 25 k = 50 k; sum about 74 k + 432 k x k. The k values are chosen so that each tier threshold of rule
B.3 sits just under one stage: P25 needs T_knee >= 283 / 0.70 = 404 k (stage k = 0.8: 420 k); P50 needs 421 / 0.70 =
601 k (k = 1.25: 614 k); P100 needs 587 / 0.70 = 839 k (k = 1.8: 852 k).

Run 1 (`?dev=sweep`), 13 stages x 17 s = 221 s = 3.7 min:

| Stage | k | Instances near / mid / far | Triangles per eye / per frame (about) | Other settings | Purpose |
|---|---|---|---|---|---|
| A0 | 0 | 0 / 0 / 0 | 37 k / 74 k | forward pose, foveation 0.5, `shade=full`, `groups=1` | baseline of this run |
| A1 | 0.25 | 63 / 300 / 1,000 | 91 k / 182 k | same | P25 population |
| A2 | 0.5 | 125 / 600 / 2,000 | 145 k / 290 k | same | P50 population |
| A3 | 0.8 | 200 / 960 / 3,200 | 210 k / 420 k | same | threshold stage for P25 |
| A4 | 1.0 | 250 / 1,200 / 4,000 | 253 k / 506 k | same | P100 population |
| A5 | 1.25 | 313 / 1,500 / 5,000 | 307 k / 614 k | same | threshold stage for P50 |
| A6 | 1.5 | 375 / 1,800 / 6,000 | 361 k / 722 k | same | - |
| A7 | 1.8 | 450 / 2,160 / 7,200 | 426 k / 852 k | same | threshold stage for P100 |
| A8 | 2.4 | 600 / 2,880 / 9,600 | 555 k / 1,111 k | same | - |
| A9 | 3.0 | 750 / 3,600 / 12,000 | 685 k / 1,370 k | same | upper end |
| B1 | k_fail | as that stage | as that stage | `groups=2`, forward pose | does culling the back half help? (vertex-bound test; E-R3-03) |
| B2 | k_fail | as that stage | as that stage | `groups=1`; the owner looks DOWN at a mark on the floor | almost no cell fragments, all vertices: what remains is vertex and CPU cost |
| G | 1.0 | as A4 | as A4 | as A4 | repeat of A4 at the end: drift (heat) inside 3.5 minutes |

Rules of run 1: ascending order. k_fail = the k of the first A stage that does not HOLD (B.2); if every stage holds,
k_fail = 3.0 and the report says `kneeFound: false`. If two consecutive A stages have `missed / frames` > 0.20 the rest
of group A is skipped (the headset must not be made to judder for a minute). k_fail is stored in `localStorage`
(`sweep.kFail`) for run 2. B2 starts when the camera pitch has been within 10 degrees of the mark for 1 s; a stage whose
pose left the tolerance for more than 10 % of its frames is marked invalid.

Run 2 (`?dev=sweep&run=2`), 13 stages x 17 s = 221 s = 3.7 min. k_ref = `k` from the URL, else `sweep.kFail`, else 1.5:

| Stage | k | Change against its reference | Purpose |
|---|---|---|---|
| R0 | k_ref | none (foveation 0.5, `shade=full`, forward) | reference for group C |
| C1 | k_ref | foveation 0 | fragment-bound test, and the price of the still scenes' setting |
| C2 | k_ref | foveation 1.0 | what fallback step 1 can buy (CL-27 measured it elsewhere, not here) |
| C3 | k_ref | `shade=flat` | the share of the fragment shader; upper bound for what a cheaper cell shader could buy |
| C4 | k_ref | `vs=lite` | the share of the lane chunk in the vertex shader (S1 H.2); upper bound for what a simpler far-tier vertex path could buy |
| C5 (runs LAST since M4: "Changes after M4" below) | k_ref | viewport scale 0.8: `view.requestViewportScale( 0.8 )` on both views in every frame, BEFORE three.js asks for the sub-images (a wrapper of `XRWebGLBinding.prototype.getViewSubImage` inside the sweep); skipped with a note if `session.globals.requestViewportScale` is false | does the request take effect with r165 (read back `subImage.viewport`: expected 1344 x 1408 = 0.8 x 1680, 0.8 x 1760), and what 0.64 of the fragments buys; decides whether fallback step 8 may use it |
| R1 | 0.5 | none | reference for groups D and E |
| D1 | 0.5 | + 100 separate opaque meshes of 12 triangles, one shared geometry and material, in the far band (+ 200 draws per frame) | c_draw |
| D2 | 0.5 | + 200 such meshes (+ 400 draws per frame) | c_draw |
| E1 | 0.5 | + 300 instances of the 288-triangle mesh moved by the CPU each frame (`DynamicDrawUsage`, one update range) | c_hero |
| E2 | 0.5 | + 1,000 such instances | c_hero |
| F1 | 0 | flowing tiers and the wall not drawn; a STATIC shell of 1,240 discs (310 x 288 + 930 x 80 triangles) at 0.75-1.11 m in the forward half sphere, ordered near to far, plus 62 platelet and 2 white-cell stand-ins and the backdrop shell | the FULL shell form of S1-07 (worst overdraw case); decides the form at P100 only |
| F2 | 0 | the same, limited to 140 x 100 degrees: 632 discs (158 x 288 + 474 x 80) and 33 stand-ins | a MEASURED REFERENCE only since S1 withdrew the reduced shell (D.2): it decides nothing |

Options: `rate=72` requests `updateTargetFrameRate( 72 )` before the first stage (and the report shows whether it was
honoured); `only=tiers` runs A3, A5, A7 alone (51 s); `scale=<s>` sets the framebuffer scale before the session is
requested, so it needs a dev read of the URL where the renderer is created (`src/render/renderer.js`, open point 7).
`aa=0` is DROPPED with M7.

Changes after M4 (2026-12-03 16:39 +0800, quest-render-engineer; `src/dev/sweep.js` and `tools/device-report.sh`;
mechanics checked in the emulator only: `bash tools/shot.sh --timeout 120000 xr dev=sweep only=tiers` -> A3, A5, A7
valid and HOLD, `scene.inSessionWarm` present; `xr dev=sweep run=2 secs=2` -> 13 stages, C5 last, all valid):

1. S-1: run 2's order is now R0, C1-C4, R1, D1, D2, E1, E2, F1, F2, C5 (C5 LAST). The viewport wrapper, once a scale
   under 1 has been asked, asks the scale in force (1 included) of every view in every frame. A stage that asks for
   scale 1 and reads back anything but the full eye viewport (R0's read-back, else the snapshot's) is invalid by line
   5 ("the eye viewport was W x H, not the full ...").
2. S-2: k_fail is set only by a VALID group-A stage that fails lines 1-4. If no valid stage fails, k_fail = 3 and run 1
   stores it, so B1, B2 and run 2 run at a real load. The tool takes the knee across invalid stages (they neither
   hold nor fail) and says which it skipped.
3. S-3: every stage now waits for its pose before the 2 s settle: within 10 degrees of the forward axis (B2: within
   10 degrees of the mark) for 1 s, or 30 s at most (the stage then runs and is judged). The forward stages show a ring
   (`Dev_Sweep_ForwardTarget`, 0.22 m across at 4 m on the forward axis at the design eye height, drawn over the cells
   and the launch panel): green within 10 degrees, amber within 20, red outside. The colour is a uniform write on
   change; one more program (compiled in the warm-up: `programsAtReady` 16). The validity rule itself is unchanged:
   20 degrees, 90 % of the frames.
4. S-4: each stage records `newPrograms` (name, type and the first 240 characters of the `cacheKey` of every program
   compiled in it). The panel line reads "look at the RING, keep still (green = ok)".
5. E.3 step 7 in the sweep: when the controller models are in, every object of the scene is drawn un-culled for 3
   frames before the first stage; `scene.inSessionWarm` records the objects, and the programs, textures and geometries
   before and after (emulator: 101 objects, geometries 34 -> 42, programs 16 -> 16).
6. `tools/device-report.sh`: line 9 (drift) and line 8 (bound by) are "not decided" when a stage they use is invalid.

Foveation in every stage is set by the sweep and read back from the layer each stage (`foveationApplied` =
`layer.fixedFoveation` equals the value set; M1 shows the layer reports it). This matters more after M1: the shell
baseline (M1, M2) ran at foveation 1.0, while group A runs at 0.5, so A0 (k = 0) is the first shell figure at the
lesson's own setting, and C1 (0) the first at the still scenes' setting.

### G.3 The sweep report (kind `sweep`, same channel and folder as the other reports)

One cumulative report is POSTed after every stage (a run that dies keeps what it had); the last has `complete: true`.

- Run header: `kind`, `run`, `emulator`, `collectedAt`, the URL parameters, and the essentials of the `xrinfo` report
  re-read in this session: `webgl.unmaskedRenderer`, `views.list[].viewport`, `layer.path`, `layer.fixedFoveation`,
  `msaa.path`, `three.xrRenderTarget.{width,height,samples}`, `session.frameRate`, `session.supportedFrameRates`,
  `page.performanceNowStepMs`; `kFail`, `kneeFound`, `kRef` and where k_ref came from.
- Per stage: `id`; `params` { k, instances [near, mid, far], triangles [288, 80, 12], groups, foveation, shade,
  vs, extraDraws, cpuInstances, shell }; `pose` { target, meanPitchDeg, meanYawDeg, inToleranceShare }; `render` { calls,
  triangles, points, programs, geometries, textures } (per frame, from `renderer.info`, read in the last measured
  frame); `timing` { frameRate, periodMs, basis, xrFrameTime { frames, meanMs, p50Ms, p95Ms, p99Ms, maxMs, minMs,
  missed }, callback { the same } } with the statistics function the other reports use; `cpu` { p50Ms, p95Ms, maxMs,
  meanMs } = `performance.now()` from the first line of the animation-frame callback to the return of
  `renderer.render` (if `page.performanceNowStepMs` > 0.1, only `meanMs` is meaningful and the formulas use it);
  `heap` { usedStart, usedEnd } if `performance.memory` exists; `programsChanged`; `foveationApplied` (read back from
  the layer); `visibilityChanges`; `valid`; `holds` (B.2, with the line that failed).
- `bash tools/device-report.sh --kind sweep` prints one line per stage (id, k, triangles per frame, calls, p95, missed
  %, cpu, HOLDS or the failing line) and then the derived values of G.4 with their arithmetic.

### G.4 From reports to budget numbers (the rules; no judgement involved)

1. Calibration (M2): P and the p95 line of B.2 as B.2 states. If the shell alone does not hold the rate, stop.
2. T_knee( R ) = `render.triangles` of the last group-A stage that HOLDS before the first that does not, at rate R.
   If `kneeFound` is false, T_knee = the A9 value (a lower bound).
3. T_budget( R ) = 0.70 x T_knee( R ). The 0.30 margin covers three things nobody has measured: the real shaders against
   the stand-in, heat over a 25-minute lesson (stage G covers 3.5 minutes), and head poses other than "forward".
4. Tier: rule B.3 lines 3-6. Equivalent form per state: k_max = ( T_budget / 2 - F ) / V with F and V from D.2 (S1
   working 67.3 / 226.2; S2 worst 141.3 / 138.3; S3 before the replay 92.3 / 138.3; S3 replay 110.8 / 88.4); the
   lesson's k is the largest of 1, 0.5, 0.25 that is <= the smallest k_max. Worked example (invented input, to show the
   rule): A5 holds and A6 does not -> T_knee = 614 k -> T_budget = 430 k -> k_max = ( 215 - 141.3 ) / 138.3 = 0.53 for
   S2 worst, ( 215 - 67.3 ) / 226.2 = 0.65 for S1 -> tier P50.
5. Draw calls: c_draw = ( cpu( D2 ) - cpu( D1 ) ) / ( calls( D2 ) - calls( D1 ) ), with `cpu.p50Ms` (or `meanMs`, see
   G.3). Limit per frame = calls( R1 ) + floor( ( 0.18 x P - cpu( R1 ) ) / c_draw ), capped at 200. cpu( R1 ) contains
   the shell's input handling as well as three.js, so the result errs low. If cpu( D2 ) - cpu( D1 ) is below 0.05 ms or
   below twice `page.performanceNowStepMs`, c_draw is "not resolved" and the limit is the cap. Worked example (invented
   input): cpu( R1 ) = 1.2 ms, calls( R1 ) = 60, c_draw = 0.004 ms at 90 Hz -> 60 + floor( 0.8 / 0.004 ) = 260 -> 200.
6. Instances moved by the CPU: c_hero = ( cpu( E2 ) - cpu( E1 ) ) / 700. Maximum = floor( 0.6 ms / c_hero ), capped at
   1,000; 0.6 ms is the part of the 1.0 ms simulation line (90 Hz) given to instance writes, the rest being the travel
   variable, captures and the table. The 50 / 100 / 300 of D.3 are re-cut only if the maximum is below 300.
7. True-density step S1-07 (always shown; only the form is decided): the decided table of D.2. Full shell if the tier
   is P100 or P50 and F1 HOLDS; the picture form in every other case and at P25 (no reduced shell: S1 withdrew it; F2 is
   a reference only; `tools/device-report.sh` still prints its old reduced-shell branch - qa-verifier to drop it). An F stage holds
   with `missed / frames` < 0.005 (and, for F1, `p95Ms` <= 1.10 x P as in B.2). The report prints the chosen form beside
   the tier.
8. What the load is bound by, read at k_fail / k_ref:
   - vertex-bound: B1 or B2 HOLDS, or halves `missed / frames` against the A stage of the same k, while C2 does not;
   - fragment-bound: C2 or C3 HOLDS, or halves `missed / frames` against R0, while B1 does not;
   - vertex-shader-bound (a special case of vertex-bound): C4 HOLDS or halves `missed / frames` against R0. Then the
     far mesh, which is 27 % of the vertices at P100 (32,000 of 118,712: S1 H.2), gets a reduced vertex path first;
   - CPU-bound: `cpu.p95Ms` > 0.36 x P in the failing stage (then neither test above means anything until it is fixed);
   - both, if both tests pass: the ladder is walked in its written order.
   Consequences: vertex-bound -> ladder steps 2-4; lane-group culling is adopted as headroom only and never raises the
   tier (looking sideways both groups intersect the frustum: the worst pose still submits 100 %). Fragment-bound ->
   ladder step 1 and a cheaper cell shader (C3 is the upper bound of what that can buy). Foveation stays 0.5 unless
   the result is fragment-bound.
9. Drift: if stage G has `missed / frames` more than 0.01 above A4, or `p95Ms` more than 0.5 ms above A4, the report is
   flagged `drift`: the 5-minute M2 run becomes mandatory and the factor of line 3 is 0.60 until a long run of a real
   scene exists.
10. MSAA: SETTLED for OculusBrowser 157: in-tile (M1). Nothing to derive. If a later M1 reads `blit`: the remedy of
    part C note 2 first, M1 again, then M4 run 1, and M7 returns to the plan.
11. Scale 1.1: part C note 3, with M6.
12. When a real scene exists it replaces the stand-in: every state of D.5 is opened on the headset with `?fps=1` for
    60 s and must HOLD (B.2) with `missed / frames` < 0.005; one whole-lesson run of 25 minutes before release (with the
    pilot, DC-R4-09) must hold B.2 in every 30 s report. The sweep's numbers remain the design limits; a real state
    that fails goes down the ladder of part F, it is not argued with.

### G.5 What the desktop tools can and cannot show

| Question | Mac, headless Chrome (`tools/audit.sh`, `tools/perf.sh`, `tools/shot.sh`) | Why / limit |
|---|---|---|
| Draw calls, triangles, points per frame; program, geometry and texture counts | YES, exact for the same scene state and tier | `renderer.info` counts submissions, not speed. Anything culled by the frustum is counted for the emulator's field of view and pose, not the headset's: only un-culled content (the budget's baseline) is exact |
| Instances per class, count ratios, CPU-moved instances | YES | scene walk by name (`Cell_*`) |
| Texture and geometry bytes | YES, by a ledger (width x height x bytes x mips; attribute bytes) | the GPU's own allocation is not readable from a page on either machine |
| Uploads per frame (texture and buffer), program compiles after the first frame | YES | counted by wrapping the GL calls; the COST of one upload is device-only (M3) |
| JS heap growth, allocation per frame | YES (forced collection through the DevTools protocol) | the same code allocates the same on the headset; pause length is device-only |
| Bundle and download size, one copy of three.js, no lazy chunk on the student path | YES (`npm run build:prod` output) | - |
| Render order, forbidden features (transmission, shadow maps, `scene.environment`, post-processing targets, a third light, a texture above 2,048 px, more than one full-view blended layer) | YES, as assertions | - |
| Frame time, missed frames, GPU time, CPU time per frame | NO | the Mac's GPU is a different class of machine and headless frame pacing is not the headset compositor's. Desktop milliseconds are printed as a TREND against the previous run of the same Mac, never against the budget |
| MSAA resolve path, sample count actually used, fixed foveation, eye-buffer size, offered frame rates | NO | the emulator has no WebXR Layers and no tile-based GPU (`unavailable` list of the emulator report) |
| Shimmer of thin threads, alpha-to-coverage look, banding on the panel, LCD black level, text legibility | NO | device checks (E-R3-07, E-R3-08, DC-UI-01, DC-UI-02, ART L-1, L-6, L-9) |
| Heat and drift over a lesson, casting cost, Wi-Fi load time on the headset | NO | M2 long run, DC-R4-10, the `boot` block of E.2 |

### G.6 `tools/perf.sh` (backlog H-01; built by qa-verifier with the first scene; this is its specification)

Purpose: the gate every scene change passes on the Mac. It checks COUNTS against part D.5 and never claims a speed.

- Call: `bash tools/perf.sh [--state <id> | all] [--tier p25|p50|p100] [--seconds 20] [--prod] [--json] [--save <file>]
  [--no-fail]`. Default: all states, the default tier of D.5, 20 s per state, the dev build.
- Inputs: (1) the block between the two `perf-budget` comment markers of D.5 (begin and end; they appear nowhere else in this file), parsed line
  by line (a missing key is a FAIL, not a default); (2) the page in emulated XR (`xr=1`), driven like `tools/shot.sh`,
  put into a named state by a dev preset: `S0`, `S1-work`, `S1-density`, `S1-density-still`, `S1-calm`, `S2-flow`, `S2-cut`, `S2-lapse`,
  `S3-pre`, `S3-replay`, `S4`, `S5`; until scenes exist the only state is `shell`, reported as INFO; (3) with `--prod`,
  the output folder of `npm run build:prod`.
- Measured per state, after a 3 s settle, over the window: `render.calls` and `render.triangles` per frame (maximum
  over the window); programs (value, and that it did not change); geometry and texture counts and ledger bytes;
  instances per class from the named instanced meshes, and the count ratio red : platelet : white against D.3 (`platelets_per_red` +/- 5 %); instances
  on meshes marked `userData.cpuDriven`; GL upload counters per frame (`texImage2D`, `texSubImage2D`, `bufferData`,
  `bufferSubData`: calls and bytes); heap growth between two forced collections; render targets used other than the XR
  target; transparent objects wider than 60 degrees from the seat; the forbidden features of G.5; the per-instance
  submission rule (no instance inside `count` with zero scale); desktop frame milliseconds (trend only).
  Added 2026-12-04 (T-005 step 3): programs and textures IN USE (every program passed to `useProgram` and every
  texture bound over the window; bytes from the ledger, with the owner guessed from the object / material names) beside
  the resident totals; every texture upload as an event (frame, time, bytes, texture, whether the frame started a world
  fade or stepped the governor); every resource whose fetch started after the session start (Resource Timing); the
  instanced draws of both kinds (`InstancedMesh` and a mesh on an `InstancedBufferGeometry` placed by its shader, the
  flowing cells of `src/sim`), so the red : platelet ratio is checked on the real populations.
  Added 2026-12-05 (D-016): geometry IN USE (every geometry passed to `renderBufferDirect` with a draw over the window,
  plus the instance buffers of the drawn instanced meshes; bytes from the ledger, the largest named).
- Output: one line per check, `PASS|FAIL|INFO|SKIP <state> <metric> <value> <= <limit>`; with `--prod` also
  `main_chunk_bytes`, `main_chunk_gzip_bytes`, `student_js_bytes` and `student_js_gzip_bytes` (main chunk + boot chunks,
  each file gzipped alone), `headset_path_bytes`, lazy chunks on the student path that are not `boot-*` (must be 0; from
  webpack's chunk graph, E.1), copies of three.js (must be 1). Last line: `PERF GREEN|RED (<n> fail) - counts only; frame time is NOT measured
  here`. JSON of the same in `.shots/perf.json` (`--save` copies it).
- Pass / fail lines: triangles per frame <= `triangles_<default_tier>` of the state (`triangles_p100` since DC-020); with `--tier p100` or `--tier p25` the
  limit is `tier_ceiling_triangles` of that tier (the per-state rows of D.3 are then INFO lines); draws
  per frame <= the state's `draws` (FAIL) and <= `draws_target` (INFO when over); programs IN USE <= the state's,
  resident programs <= `programs_total`, change during the window = FAIL; textures IN USE <= the state's
  `texture_mib`, geometry IN USE <= the state's `geometry_mib` (D-016), resident texture and geometry MiB <= the
  resident ceilings; `cpu_instances` <= the state's; texture
  uploads as E.5 reads rules 1, 6 and 7 (steady state 0, events <= 1 per frame and <= S_max, none in a forbidden frame);
  `network_fetches_in_session` 0; buffer bytes per frame <= 64 B x `cpu_instances`; heap growth <= `heap_growth_kb_per_min` above the shell's own; `fullscreen_passes` 0;
  `blended_fullview_layers` <= 1; every forbidden feature absent.
- Exit codes as `tools/audit.sh`: 0 green, 1 red, 2 usage, 3 the page did not reach the state. `--no-fail` prints and
  exits 0 (for reports).

## H. The five most likely ways to miss 72 fps, and the first sign of each in a device report

None of these has been observed: they are ranked by what R3's sources and the r165 source make likely.
After DC-020 (G.0b): risk 1 is not observed at 1.35 M triangles in any pose; risk 3 did not appear at the full buffer
(F1 and F2 hold); risk 4 is identified (a controller model not warmed: E.3 point 5); risk 5 is still unmeasured.
After M4 (G.0a): risk 1 is much LESS likely - 1.36 M submitted triangles with the full lane chunk missed no more frames
than the idle shell, whatever the pose; it stays first only because the real vertex shader is not the stand-in. Risk 3
is now the most likely way to miss: F1 (a wall of discs at arm's length) showed the widest frame-time spread at 0.64 of
the fragments. Risk 4 was SEEN AGAIN, with a warm-up: a program compiled in the session cost a 52.8 ms and a 59.4 ms
frame (E.3). Risk 5: 10 minutes of load showed no drift; 25 minutes are unmeasured.

| # | Failure | Why it is likely here | Early-warning sign (report field) | First response |
|---|---|---|---|---|
| 1 | Vertex and binning overload from instances that are submitted but not seen | the population surrounds the seat; an `InstancedMesh` is culled only as a whole; a tile-based GPU runs the vertex shader for binning and again for shading (CL-07); un-culled instancing cost a Quest 2 a third of its rate (CL-14); no multiview (CL-01), so everything is submitted twice | sweep: group A stops holding at k <= 1.25 (`render.triangles` about 600 k per frame or less); B1 and B2 recover; C1 / C2 change little. In `fps` reports of a real scene: `render.triangles` at the limit and `p95Ms` near 2 x P while `cpu` is small | P50 stays; ladder steps 2-4; lane groups; nothing is added to the vertex shader (no per-vertex texture fetch, no formula relief) |
| 2 | MSAA resolved by a full-buffer blit every frame, with a console warning each frame | RETIRED for OculusBrowser 157 by M1 (`msaa.path` in-tile, `layer.ignoreDepthValues` true, 0 warnings). A watch item only: the path is the browser's choice and may change with an update, so M1 is repeated after each one. Original reason: r165 keeps the in-tile path only when the layer's depth is ignored (CL-39) | M1: `msaa.path` = `blit`; `layer.ignoreDepthValues` false; `msaa.warningSeen` true and `msaa.inputs.disabledWarningCount` rising about once per frame (`msaa.agreesWithThreeInternals` false means the derivation itself is in doubt). Possible second sign: the shell run M2 with `p95Ms` above P although it submits only about 24 k triangles per frame | part C note 2 (remedy), then M1 again; M7 gives the price; ladder step 7 only as the last of these |
| 3 | Fill: more pixels than assumed, or shaded more than once | the eye buffer is NOT larger than assumed and foveation IS applied (M1: 1680 x 1760, `layer.fixedFoveation` reads back); M1 and M2 ran at foveation 1.0, the cheapest setting, so nothing is known about fill at the planned 0.5 and 0; the true-density shell is a wall of discs at arm's length; 4x MSAA multiplies edge pixels of many small triangles | M1: `views.list[].viewport` above 1,680 x 1,760 or `three.xrRenderTarget` larger; `layer.fixedFoveation` unavailable or not the value set (`foveationApplied` false); sweep: C2 or C3 recover, F1 fails while A at the same triangle count holds | ladder step 1; shell reduced or the still picture; near-to-far order checked; step 8 last |
| 4 | Main thread over budget: steadily (draw submissions, both eyes) or in spikes (garbage collection, a canvas upload, a program compiled inside the session) | every draw is issued twice; the two controller models alone are about 40 draws per frame (SHELL) and load after the session starts (H-12); the shell allocates per frame today (H-11); a panel redraw is a texture upload of megabytes (the launch panel canvas is 2,048 x 1,024 = 8 MiB) | SEEN ONCE in M2 on the shell (E.3): `render.programs` 5 -> 6 between reports 1 and 2 with `maxMs` 44.3 ms and `cpu.maxMs` 27.5 ms in report 2. Signs in general: `maxMs` far above `p95Ms` (spikes) with `callback` p99 far above its p50; `render.programs` rising between `fps` reports of one session (`sequence` 1, 2, 3); `render.calls` above the D.3 limit; sweep `cpu.p95Ms` > 0.36 x P; M3's `maxMs` jump | merge draws (D.4); warm-up before the VR button (E.3); the canvas rules (E.5); fix H-11 and H-12 before the first scene |
| 5 | The session does not run at the assumed rate, or performance sinks during the lesson | 90 Hz is offered and is the default (M1), so the first half is RETIRED; the second half is untouched: 160 s of shell (M2: means 11.11-11.14 ms in all six reports, no trend) says nothing about a headset 20 minutes into a lesson, or casting to the teacher's screen, has less to give; every figure here comes from runs of a few minutes | M1: `session.frameRate` not 90, `session.supportedFrameRates` without 90 or 72, `session.updateTargetFrameRate` false; `timing.periodMs` not matching the rate; sweep stage G worse than A4 (`drift`); the 5-minute M2: later `sequence` reports worse than the first | rule B.3 with the rate actually offered; the governor (B.4); factor 0.60 (G.4 line 9); a casting run before the pilot (DC-R4-10) |

## Open points (decided here by default; listed for the main session, not questions to the owner)

1. The default tier is P100 since DC-020 (D.1, rule B.3). tier_min = P50 stays a placeholder until ART experiment L-2;
   if L-2 rejects P50 as too empty, P50 is no fallback and the governor's step 4 ends at P100 (then 72 Hz, step 6):
   a GATE topic, not a render decision.
2. The label "1 of N" is a run-time formula of the submitted counts (S1 G.6 at 869c723: N = 78,375 / full-detail red
   instances; FACTS FN-08, F-148), because the tier and the governor change N: in Scene 1 about 310 / 640 / 1,200 at
   P100 / P50 / P25, in Scenes 2-3 about 520 / 1,000 / 2,200 (S1: computed 1,244 and 2,177 at P25). ART's figures (1 in 47, 175, 810, from R3 Q2 2d) are superseded (art review, finding 6). The wording, and
   whether N may differ between Scene 1 and Scenes 2-3, are biomedical-content-expert decisions.
3. S1 (complete, parts A-J, under revision after the science review) meets this file's three conditions (D.3) and its
   requests are taken up (platelets: D.2; stand-in vertex load: G.2). The eye's height above the wall is SETTLED at
   1.20 m (UI_RULES J.9 ruling 11, UI-15; the art bible follows); whether the
   "trains" of three cells per near lane (S1 G.2) are noticed is a screenshot and headset check of S1. If the revision
   changes S1's counts or its vertex chunk, D.2 and the `vs=full` list follow it.
4. Controller models: about 20 draws per eye and 6.5-9 k triangles per eye (SHELL). The common allowance of 8 draws
   needs merged meshes or a procedural handle (xr-interaction-engineer), and the models must be loaded before the
   session (H-12), or their programs compile in the headset.
5. An opaque back hull for the cockpit would bound the population to the forward 200 degrees (same density with 44 %
   fewer instances, or 1.8 times the density). ART 8e2c0c6 makes it an L-11 variant, not adopted; not assumed in any
   number here.
6. CLOSED by M1: the MSAA path is in-tile on OculusBrowser 157, so the undocumented remedy of part C note 2 is not
   built and M7 is dropped. Re-opened only if a later M1 reads `blit`.
7. Read-out additions: the `cpu`, `boot`, `memory` and `contextLost` blocks exist since schema 2 and the sampler ring
   holds 4,096 intervals (`SAMPLER_CAPACITY` in `src/dev/xr-info.js`): DONE. Still needed for M4 (T-003 step 4): report
   kind `sweep`, `bash tools/device-report.sh --kind sweep`, the dev parameters `scale` and `rate` (`aa` is dropped),
   and the C5 wrapper (G.2).
8. OVR Metrics "App GPU time" is usable only if E-R3-01 prediction 12 passes (M1b); vertex / fragment split needs
   Developer Mode and a cable (Q-37). Neither is required by any rule here: missed frames decide.
9. The GPU-memory limit of a Quest Browser tab is not published. The JS heap limit is now known (2.06 GB, M1); the
   texture and geometry ceilings of E.4 remain conservative guesses; the only detector is the context-lost counter.
10. CLOSED: UI_RULES (380bd76) states E.5 and part C row 4 in UI-38, UI-39 and UI-45; this file took its J.6 requests
    ("every calm state", ladder step 1 conditional on DC-UI-02, the fade as a fog-code mix, alpha-to-coverage on the
    near cells, DC-005 -> DC-UI-01) and, after UI_RULES bda2cc1, its J.9 requests: E.4 UI canvases 17.2 MiB (strip
    1280 x 128 with mips), total 85.5 (84.8 with the 1,024 x 381 picture of S1), margin 10.5 (11.2) MiB; E.5 rule 4 without the strip exception (ratios 1.53 / 1.65 /
    1.91); ladder step 8 never in Scene 0 and with text in view only after DC-UI-01 at 0.9; M6 as a legibility run;
    the density constants in D.5. A full render review of UI_RULES was not made.
11. Sound: the cost review is in E.7 (accepted with six conditions; the cut order is SOUND_LIST D.6's, quoted). Its
    figures wait for DC-SND-06 and DC-SND-13; the read-out lines and dev switches they need are E.7 condition 7.
12. Changes to `src/render/renderer.js` and `src/index.js` that part C implies, all after GATE 1: foveation 0.5 / 0 by
    scene (today 1.0), `CustomToneMapping` from boot (today `NoToneMapping`), `scene.background = null` with a black
    clear, the fog patch, camera far 60 (today 200), the frame-rate request (H-08), the governor.
13. Scene 2's worst state is budgeted at 52 / 104 draws, over the design target of 100 per frame and inside the hard
    ceiling of 140. c_draw is measured (D.4, M4): affordable; flagged only as over the target.
14. The 0.70 margin, the 1 % missed-frame line and the 3 s governor window are this file's choices, not sourced
    values. They are the first things to revisit when the first real scene has run on the headset.
15. Pixel density (part C note 1, MEASURED inputs): straight ahead the eye buffer gives about 15.2 px per degree
    horizontally and 13.3 vertically, not R3's 18.3 (named constants `eye_px_per_deg_h` / `_v` in D.5). DONE for
    UI_RULES (bda2cc1, J.9 ruling 1: SMALL 1.2 degrees, ray 4 mm, strip 1280 x 128, line width 0.15 degree) and for
    ART_BIBLE (its pixel recompute is committed). CLOSED. The render review's 18.3-based figures are superseded by note 1. M6 (scale 1.1) is the first remedy if
    DC-UI-01 fails (G.1).
16. The headset model cannot be confirmed from a report (`page.userAgent` says "Quest 3"; the GPU string is shared).
    The eye buffer matches R3's 3S prediction. One line from the owner (the model in the headset's settings) closes it.
17. DC-020 (17:11 +0800): P100 is the DEFAULT by rule B.3 (G.0b, D.1); P50 the first fallback. The text below is the
    M4 state it replaces. Default tier after M4 (2026-12-03 16:39 +0800): P100 PROVISIONAL as the design target, P50 the guaranteed tier and
    the machine default (D.5) until DC-020 records A7 valid and holding (D.1 "M4 outcome"). M1 and M2 said nothing about
    the tier; M4 says the device drew 2.3 times the P100 load at 90 Hz, but not under the pose rule.
18. Still HYPOTHESIS after M4 (nothing on the headset has measured them): GPU headroom at any load (no timer); the
    fill of cells at the full eye buffer with the head forward for 90 % of the frames; foveation's price (C1, C2) and
    the fragment shader's share (C3); the lane chunk's share (C4); the true-density shells at the full buffer; the real
    cell, wall and plaque shaders and the haze patch; heat over 25 minutes; casting; the cause of the in-session
    compile; the 0.70 margin itself (open point 14). After DC-020 (G.0b): fill at the full buffer with the head forward,
    foveation's and the shader's shares at k 3 (nothing failed), the shell forms and the compile's cause are measured
    or identified; drift, heat, GPU headroom, real shaders, haze, art and casting remain HYPOTHESIS. MEASURED by M4 and no longer hypothesis: c_draw, c_hero, the CPU
    base under load, that triangles cost the main thread nothing measurable, that viewport scaling works and persists.
19. Student JavaScript (E.1, 2026-12-04): Scenes 0-1 use 987 kB of the 1,300 kB that the 2,000,000 B headset path
    leaves; Scenes 2-5 need about 400 kB (ESTIMATE). Levers, largest first, none taken yet (each needs its owner):
    (a) the shell placement table as quantised 16-bit integers in place of 5-decimal JSON: 84,464 -> about 27,800 B
    in the bundle (20,839 B gzip, from 32,752), position error at most 18 micrometres (steps of 1.2 m / 32,767) and
    quaternion error at most 1.5e-5, far under a pixel (0.066 degrees per pixel) and under the placement's own
    tolerance (front penetration 0.5 mm); owner cell-lookdev-artist (`src/bio/shell.js`, its generator);
    (b) the fonts: 229,188 B for two woff2 faces, over E.1's own 200,000 B font row: subset or one face
    (lesson-designer, H-02); (c) the controller models, 443,282 B: the procedural handle of open point 4
    (xr-interaction-engineer); (d) `headset_path_bytes` itself is a download-time HYPOTHESIS (E.1 bullets), not a device
    limit: raising it costs 8 s per MB per headset at 1 Mbit/s and needs the owner's view of the school network.
    STATUS T-007 Wave B1 (2026-12-05, D-021 item 3; `npm run build:prod` sizes of 91565aa + the render set, scratch
    worktree): (a) TAKEN at build time in webpack.config.cjs (the JSON stays the source; 84.6 kB -> 28.7 kB, error at
    most 17 um / 1.5e-5, the same 603 of 1,302 rows hidden); (d) shared modules once: TAKEN (`boot-shared`, -92.5 kB
    from the preview chunk); (b) the font subset: MEASURED -191,472 B, waiting for the lesson-designer. Result:
    student JS 1,143,100 -> 1,089,055 B; headset path 1,863,901 -> 1,809,856 B (1,618,384 B with (b)). Projection when
    Scenes 2-5 join the student path (the preview chunk as boot chunks, no duplicates left): student JS 1,295,440 B
    (4.6 kB under 1,300,000), headset path 2,016,241 B without (b) (OVER by 16 kB), 1,824,769 B with (b) (175 kB left
    for Update 01's ESTIMATED 100-150 kB). So with (b) the HEADSET row fits without the controller lever (c), but
    `student_js_bytes` binds first: its working ("headset path minus controllers minus fonts minus about 16 kB") gives
    2,000,000 - 443,282 - 37,716 - 39,441 (logo) - 16,000 = 1,463,561 B once (b) is in. Proposal for the main session
    (not applied here): with (b) in, re-derive `student_js_bytes` 1,460,000 and `student_js_gzip_bytes` 440,000
    (ratio 0.30 measured) from the unchanged headset path of 2,000,000 B; no download time changes. Without (b): take
    (c) or the owner's raise of `headset_path_bytes`.
    STATUS T-007 fix round (2026-12-05, D-032 raised the ceiling to 2,400,000 B; D-033 item 5): (b) is in the build;
    the student JS rows are re-derived from 2,400,000 B (1,600,000 / 505,000, E.1); (c) TAKEN in another form: the
    touch-plus models are packed at copy time (KHR_mesh_quantization, -105,564 B, no visible change by the numbers in
    E.1), not replaced by a procedural handle; the E-001 GLB is out of the production copy. Release projection
    2,311,766 B with E-002's heart set standing in for E-003's: 88,234 B left.

## Measurements log

Rows marked HEADSET are measurements on the Quest (with the report file name); every other row is a count taken on the
Mac (headless Chrome, emulated XR where stated) and never a speed. Headset rows are added by the render engineer when a
device report exists (T-003 step 5).

| Date | Build | Scene / state | Where | Result | Source |
|---|---|---|---|---|---|
| 2026-12-03 | dev, shell | launch panel, desktop view `seat` | Mac, headless Chrome | 13 draw calls, 3,020 triangles, 3 programs | T-001 |
| 2026-12-03 | dev, shell | emulated XR, both controllers, both eye views | Mac, headless Chrome, IWER | 28 / 36 / 42 / 54 draw calls per frame (eye height 1.35 m / 1.20 m / after a press / 1.10 m); 19-24 k triangles per frame; 5 programs | T-001, `docs/reviews/qa-2026-12-03-T-001.md` |
| 2026-12-03 | production, shell | bundle | Mac | main chunk 611,872 B (597 KiB; 154 KiB gzip); emulator chunk 72 KiB; dev chunk 15 KiB; controller models 4.28 MiB, of which `generic-trigger` 3.86 MiB | T-001, same review |
| 2026-12-03 | production, shell, with the read-out tools | bundle | Mac | main chunk 612,081 B; dev chunk 42,198 B; emulator chunk 73,322 B | T-003 step 1 |
| 2026-12-03 | dev, shell | per-frame allocation | Mac | NOT 0: known defect (QA T-001 defect 6, backlog H-11) | `docs/reviews/qa-2026-12-03-T-001.md` |
| 2026-12-03 15:29 +0800 | dev, working tree at e4b1b6b + start of the sweep | Phase 0 shell, `?xrinfo=1` (M1) | HEADSET (browser says "Quest 3"; OculusBrowser 157) | MEASURED: eye 1680 x 1760, layer 3360 x 1760; 90 Hz of 72 / 80 / 90 / 120; MSAA x4 in-tile, 0 warnings; highp; foveation 1 applied; `requestViewportScale` present; 56 / 32 draws, 23,924 / 12,732 triangles per frame; 0 of 270 + 0 of 270 frames missed, p95 11.58 / 11.56 ms | `.claude/state/device-reports-headset/20261203-072931-xrinfo.json`, `20261203-072944-xrinfo.json` |
| 2026-12-03 15:31-15:34 +0800 | same | Phase 0 shell, `?fps=1` (M2), 160 s | HEADSET, same | MEASURED: 5 of 14,269 frames missed; p95 11.57-11.71 ms; max 44.3 ms once; CPU mean 1.28-1.43 ms, p95 1.7-2.1 ms; 22-36 draws, 5,804-20,280 triangles per frame; programs 5 -> 6 inside the session; heap 11.2 MB; 0 context losses | `.claude/state/device-reports-headset/20261203-073125-fps.json` to `20261203-073355-fps.json` |
| 2026-12-03 16:22-16:27 +0800 | dev, working tree at 3b8eae8 (sweep as committed) | sweep run 1 (M4, DC-018): A0-A9, B1, B2, G | HEADSET, same | MEASURED: A0-A9 at 55,564-1,359,444 triangles and 36-56 draws per frame, p95 11.46-11.69 ms, 0-1 missed of about 1,350 per stage except A2 (6, in-session compile 15 -> 16, max 52.8 ms); CPU p50 1.2-1.5, p95 1.6-2.1 ms. B1, B2 ran at k 0 (defect S-2). Only B2 valid; A8 0.894 forward. No knee | `.claude/state/device-reports-headset/20261203-082651-sweep.json` |
| 2026-12-03 16:28-16:32 +0800 | same | sweep run 2 (M4, DC-019): R0, C1-C5, R1, D1, D2, E1, E2, F1, F2 at k_ref 1.5 (default) | HEADSET, same | MEASURED: c_draw 4.55 microseconds (D2 - D1, p50; 4.6-7.1 by other pairs), c_hero 0.571 microseconds; viewport scale 0.8 took effect (1344 x 1408) and stayed for R1-F2 (defect S-1); E2 valid and holds at 847,644 triangles (at 0.64 of the fragments); F1 p95 12.12 ms (highest), F2 11.68; R0 in-session compile (max 59.4 ms) | `.claude/state/device-reports-headset/20261203-083245-sweep.json` |
| 2026-12-03 16:47-16:52 +0800 | dev, working tree with the sweep fixes of G.2 "Changes after M4" | sweep `only=tiers` and `run=2 secs=2` | Mac, headless Chrome, IWER (EMULATOR: mechanics only, no speed) | A3, A5, A7 valid and HOLD (414,872 / 609,560 / 846,872 triangles per frame); run 2: 13 stages, C5 last, all valid; in-session warm: 101 objects, geometries 34 -> 42, programs 16 -> 16; forward ring drawn over the launch panel (screenshot looked at) | `bash tools/shot.sh --timeout 120000 xr dev=sweep only=tiers` |
| 2026-12-03 16:59-17:04 +0800 | dev, working tree with the sweep fixes of G.2 "Changes after M4" | sweep run 1 (DC-020 = M4b): A0-A9, B1, B2, G | HEADSET (OculusBrowser 157) | MEASURED: A0-A9 valid at forward 1.000 and 1680 x 1760 except A3 (in-session compile `generic_trigger_mat_R`, max 44.6 ms); all hold, A9 1,351,692 triangles, p95 11.85 ms, 0 missed; no knee (`kFail` 3 stored); B1, B2 at k 3 hold; G invalid (pitch -56.9) | `.claude/state/device-reports-headset/20261203-090343-sweep.json` |
| 2026-12-03 17:04-17:09 +0800 | same | sweep run 2 (DC-020): R0, C1-C4, R1, D1, D2, E1, E2, F1, F2, C5 at k_ref 3 | HEADSET, same | MEASURED: all 13 valid; all hold except D2 (CPU p95 4.4 ms at 444 calls); c_draw 5.0 microseconds, c_hero 0.429; F1 (344,604) and F2 (180,572) hold strictly at the full buffer; C5 0.8 took effect and holds | `.claude/state/device-reports-headset/20261203-090857-sweep.json` |
| 2026-12-03 19:49 +0800 | dev, working tree (T-005 step 1e: src/render tier, governor, warm-up, fog patch) | Phase 0 shell + Wave 2A modules, `bash tools/perf.sh` (state `shell`, emulated XR) | Mac, headless Chrome, IWER (EMULATOR: counts only) | 24 draws, 23,992 triangles per frame; 7 programs, constant over 20 s and unchanged since the in-session warm-up (textures 3, geometries 25); 0 texture uploads and 0 buffer bytes per frame; 0 render targets; texture ledger 45.33 MiB BEFORE the controller-texture cap (the two `meta-quest-touch-plus` base-colour maps are 2048 x 2048 = 21.33 MiB each with mips) and 5.33 MiB after it (512 x 512, E.4 note below); controller factory pinned (generic-trigger left / right / none -> touch-plus); 90 Hz request granted by the emulator | `.shots/perf.json` (scratch), T-005 |
| 2026-12-03 19:49 +0800 | production, same working tree | bundle | Mac | main chunk 743,995 B (gzip -9 195,320 B); student-path lazy chunks 0; one three.js copy; headset path 1,413,612 B without the pinned generic-trigger models | `npm run build:prod`, `bash tools/perf.sh --prod` |
| 2026-12-04 00:36 +0800 | dev, working tree of 2026-12-04 (other owners' uncommitted Wave 2C changes included) + T-005 step 3 render changes | Scenes 0-1, `bash tools/perf.sh --prod of=play`: shell, S0, S1-work, S1-density, S1-calm (emulated XR, P100) | Mac, headless Chrome, IWER (EMULATOR: counts only) | draws per frame 50 / 56 / 74 / 60 / 60; triangles 34,472 / 34,504 / 518,344 / 290,096 / 70,880; programs IN USE 7 / 8 / 14 / 11 / 8 of 30 resident; textures IN USE 6.2 / 4.6 / 12.1 / 7.5 / 12.4 MiB of 37.5 resident; one 1024 x 212 caption upload (868,352 B, an allowed event) in S0, S1-work, S1-density; 0 fetches in the session (4 profile-file fetches per session before the in-memory profile files of `src/render/warmup.js`); S1-work flowing red 5,448, platelets 268 (0.0492), white 8; all counts PASS. Production: main chunk 1,012,082 B / 296,044 B gzip, both FAIL (no split yet) | `.shots/perf.json` (scratch), T-005 step 3 |
| 2026-12-04 00:42 +0800 | production and dev, scratch copy of HEAD 8b4d794 + the two integrator edits of T-005 step 3 (`boot-scene1`, `OrbitControls` in the emulator chunk) + the step's render changes | same five states and `--prod`; `bash tools/shot.sh --timeout 600000 dev=play` | Mac, headless Chrome, IWER | PERF GREEN (0 fail): main chunk 822,858 B / 225,254 B gzip; `boot-scene1.chunk.js` 164,573 B / 62,980 B; student JS 987,431 B / 288,234 B; headset path 1,668,791 B; lazy chunks on the student path 0; 0 fetches in the session in every state; playthrough `ok:true`, 15 steps, 50 presses | scratch copy (not in the repository); T-005 step 3 hand-back |
| 2026-12-04 10:50-11:20 +0800 | dev, working tree (T-006 step 1: warm-up registry, in-loop warm draw, D.5 rows of Scenes 2-4, preview checks; other owners' Wave 3 changes uncommitted beside it) | `?preview=1` shell; `warmtest=1`; `of=plaque-look look=stent`, `of=sim3 scene=3`, `of=controls3`; `--prod of=play` (shell, S0, S1-work, S1-density, S1-calm) | Mac, headless Chrome, IWER (EMULATOR: counts only) | preview (Scenes 0-3 built): 52 programs resident (FAIL against 40, E.3 levers), 44 textures, 185 geometries, boot pass 190 ms, nothing added by the late pass or the session warm frames. Registry self-test: a DETACHED hidden mesh and its swap material compiled by the late pass (programs 34 -> 36), registered roots drawn in 3 session warm frames, 0 added in or after them. Dev scenes, late pass before the session (what they would otherwise compile in the session): plaque-look stent 6 programs, 1 texture, 7 geometries; sim3 2 geometries; controls3 5 textures, 54 geometries; then 0 changes in every window. Student path: 34 programs resident, in use 8 / 8 / 13 / 10 / 7; triangles 54,024 / 54,016 / 518,264 / 273,776 / 70,880; draws 64 / 68 / 70 / 60 / 60; `boot-preview` never fetched. Production (final run 11:09-11:20, PERF GREEN 0 fail): main 918,929 B / 252,441 B gzip; `boot-scene1` 184,774 B; student JS 1,103,703 B / 322,868 B gzip; `boot-preview` 212,974 B / 74,486 B gzip, off the student path (1,316,677 B with it: over 1,300,000, INFO); headset path 1,785,063 B. `shot.sh --timeout 600000 dev=play`: ok:true, 51 presses | `.shots/perf.json` (scratch), T-006 step 1 render hand-back |
| 2026-12-05 15:49-16:00 +0800 | production and dev, scratch worktree of 91565aa + the T-007 Wave B1 render set (boot-shared, packed shell table, D.6 rows, environment / fog / warm-wait API) | shell + 13 states, `bash tools/perf.sh --prod of=play preview=1` | Mac, headless Chrome, IWER (EMULATOR: counts only) | PERF GREEN (0 fail, 503 PASS). Main chunk 931,698 B (256,936 gzip); student JS 1,089,055 B (327,168 gzip; 1,143,100 before); boot-preview 206,385 B (298,846 before); headset path 1,809,856 B (1,863,901 before; 1,618,384 with the font subset, scratch build). Programs 39 resident in every state, nothing compiled or uploaded in the session warm frames; per-state counts as the 2026-12-05 03:3x run (S3-replay 225,016 triangles on clean 91565aa too) | `.shots/perf-T007-B1-render.txt` (all check lines; git-ignored), render review addendum B1.4 |
| 2026-12-05 21:00-21:20 +0800 | production and dev, scratch worktree of ba45046 + this round's webpack.config.cjs (packed controller models, `DEV_ONLY_ASSETS`) | `bash tools/perf.sh --prod --state shell` (scratch dev server, port 8093); `shot.sh xr` | Mac, headless Chrome, IWER (EMULATOR: counts only) | PERF GREEN (0 fail). main 974,182 B (269,168 gzip); student JS 1,221,370 B (369,925 gzip); release projection JS 1,546,263 B (485,911 gzip), headset path 1,986,873 B, projected 2,311,766 B (was 2,482,884 / 2,807,778 on ba45046). Controller models 217,984 + 213,868 -> 165,184 + 161,104 B; both `modelLoaded` true in the XR shot, warm-up unchanged (programs 23 -> 23 in the shell); offline pixel diff of the published vs packed pair (three r165, 1200 x 800, no AA): 31 of 195,132 controller pixels differ, mean 0.02 | `docs/reviews/render-2026-12-05-U01-budget.md` addendum C |
| 2026-12-09 18:20-18:45 +0800 | production and dev, scratch worktree of f64445e then 026d840 (byte-identical chunks) + the D-048 environment, perf.sh route V lines | `bash tools/perf.sh --prod --state shell preview=1 u02=1` (scratch dev server, port 8093); route V captures `?xr=1&preview=1&u02=1[&press=start]`, `?xr=1&dev=u02-art&art=L0|L1|L2&room=xr&cockpit=0[&vessels=0]` | Mac, headless Chrome, IWER (EMULATOR: counts only) | main 1,021,846 B (286,060 gzip: FAIL both); student JS = route V visit 1,493,677 B (473,937 gzip): headroom 106,323 / 31,063; headset path 2,244,918 B (non-JS 751,241); every route at once 1,772,888 JS / 2,524,129 path (INFO). Route V fetched index + boot-scene1 + boot-shared + boot-u02 only. Shell (route V launch): 46 draws, 20,800 triangles, 31 programs resident, 8 in use. L0 body view 26 draws / 102,896 triangles; L1 18 / 102,472. Clear colour read back `#1D2733` in the XR frame. Glass-only pixel share L0 0.047, L1 0.109, L2 0.051. Terser `ecma 2020` + `module` + passes 2: -20 B (no lever) | E.1.0, D.8; captures in the render hand-back (scratch) |
| 2026-12-10 12:20-12:40 +0800 | production and dev, scratch worktree of 1a6a6d6 (src = 06f0b98) + the Scene 0 chunk move (`src/scenes/lesson-app.js`) | `bash tools/perf.sh --prod --state shell preview=1 u02=1` (scratch dev server, port 8093); `dev=play preview=1 u02=1` with `approachstop=0.5|3|5.5 approachn=1`, `approachstop=0.5|3|4.3 approachn=2`, `ridestop=4|12`, `stop=V5-03|V6-02`; `xr=1&dev=u02-art&art=section&room=xr&cockpit=0&st=blocked|stent`; `dev=play stop=S0-03` | Mac, headless Chrome, IWER (EMULATOR: counts only) | PERF GREEN. main 972,447 B / 268,285 gzip (was 1,002,876 / 278,738: FAIL -> PASS); student JS 1,526,304 / 485,356 (was 1,526,073 / 486,083); headset path 2,277,545. Approach glides: 50-58 draws, 108.5-109.0 k triangles, programs 33 / geometries 207 / textures 45 constant; L1 -> L2 silhouette 0.115 -> 0.204 of the view (full skin until the arrival fade). Ride cruise (P50, N 21): 68 draws, 212,442 triangles. L3 in the lesson: 48 draws, 54.6-59.0 k triangles; section share 0.06-0.08. Live path S0-03: 70 draws, 55,646 triangles, 23 programs, 0 errors | E.1.0 LEDGER 2026-12-10, D.8; `docs/reviews/render-2026-12-10-wave2.md` |
| 2026-12-10 14:54-15:20 +0800 | dev, working tree of bda6d15 + this change (dev server 8081); prod via perf.sh | route V `dev=play&preview=1&u02=1&ride=motion&stop=W4-01` with a WebGL2 / Canvas2D call tracer injected before the page (scratch CDP driver); before and after the fix | Mac, headless Chrome, IWER (EMULATOR: counts only) | BEFORE: inside the ride window +12.62 s (the «Бодит цус» press) 3 x (createBuffer + bufferData 912 / 1,504 / 192 B) x 2 and 3 createVertexArray, plus the strip upload, in ONE frame. AFTER: boot warm-up ends at 33 programs / 44 textures / 211 geometries (geometryPasses 1); ride window: 0 compiles, 0 buffer creations, 0 vertex arrays, `resourceChanges` 0, `checkWarmState().ok` true; residual 4 canvas uploads (strip x3, caption x1, one per frame) and 2 x 96 B bufferSubData (pointer). `perf.sh --prod --state shell preview=1 u02=1`: PERF GREEN, main 973,732 / 268,715 gzip, student JS 1,535,381 / 490,657, headset path 2,286,622. HEADSET before the fix: ride 2,696 frames, 2 missed, longest 29.44 ms (2.65 P), geometries 208 -> 211 across the window (reports 20261210-064216 / -064256-fps.json) | D.8 addendum 2026-12-10, E.3; `docs/reviews/render-2026-12-10-ride-hitch.md` |
| 2026-12-11 08:35-14:45 +0800 | dev and production, scratch worktrees of 90b411c (D-049), 03408f6 (before), 053826e (+ the proposed glide patch), 519b1da (bytes) | route V `dev=play&preview=1&u02=1&route=main` with `stop=W2-01`, `stop=W4-01&page=2`, `stop=W5-01&page=2`, `stop=W7-01&page=3`, `approachstop=9.6&approachn=1` and `=2`, full play-through; a stencil fragment counter (real materials, XR left-eye pose and projection) and a WebGL2 / Canvas2D call tracer injected before the page (scratch CDP driver); `bash tools/perf.sh --prod --state shell preview=1 u02=1` | Mac, headless Chrome, IWER (EMULATOR: counts only) | L2: `Body_Skin` 0.0445 -> 0.0649 blended fragments per pixel, `Body_Root` share 0.068 -> 0.099, 52 draws / 94,402 triangles. Approach-in 9.83 s: blended peak 0.303 -> 0.383 at factor 5, nearest skin 1.833 m; approach-out <= 0.071; `resourceChanges` 0 in all four windows; card 855 x 747 upload in the first frame of `approach-in` (patch moves it to the frame before). L3: section share 0.072 -> 0.135-0.137, raster 2.33 -> 2.44 fragments per covered pixel, depth-passing 1.011 -> 1.012, 46-50 draws, 59.0-61.4 k triangles, 0 blended. Card 855 x 747: 2,554,740 B per upload (> 2,097,152), 19 uploads per play-through, 3.25 MiB resident. Bytes: student JS 1,538,799 / 492,235 at 519b1da, PERF GREEN | D.8 addendum 2026-12-11, E.1.0 LEDGER 2026-12-11; `docs/reviews/render-2026-12-11-d049.md` |
| 2026-12-11 20:00-22:30 +0800 | production, scratch worktree of 6ddd1ad + the route V bundle (webpack.config.cjs, tools/route-v-guard.js, tools/perf.sh) | `bash tools/perf.sh --prod --state shell preview=1 u02=1`; route V `audit.sh dev=play preview=1 u02=1 route=main|short limit=1200` against `webpack serve --mode production` (with and without `--env nolean`); source-map attribution of every route V chunk; probe builds (preview / room / dev scenes / dev chunk removed one by one) | Mac, headless Chrome, IWER (EMULATOR: counts only) | PERF GREEN. Gate (route V bundle `v/`): 1,469,237 B / 473,021 gzip (was 1,549,218 / 500,129 on the one bundle: -79,981 / -27,108); `v/` main 930,688 / 257,428; full bundle main 963,669 / 267,711 (byte-identical to before); headset path 2,220,696. Audits route=main / short 21 of 22 on `v/` and 21 of 22 on the full bundle (same line-width artefact); 62 draws, 109,042 triangles, 34 programs on both. Working tree with T-010 wave 2a: full 515,498 gz (FAIL), `v/` 486,205 gz | E.1.0 LEDGER 2026-12-11 V4 SPLIT |
| 2026-12-11 21:15-21:45 +0800 | dev and production, scratch worktree of f7de439 (before) and f7de439 + the D-054 environment colours (after), dev server 8086 | route V `dev=play&preview=1&u02=1&route=main` stops W0-01 (room), W1-01 (body), W5-01 page 2 (L3 section), `approachcalm=1` (calm at L2); route V audit `limit=1200`; `bash tools/perf.sh --prod --state shell preview=1 u02=1` | Mac, headless Chrome, IWER (EMULATOR: counts only) | Colours only: draws / triangles / programs identical before and after (W0 48 / 16,578; W1 56 / 109,030; L3W 34 / 20,174; calm L2 50 / 91,598; 34 programs). Clear colour read back `#2A3B4E` (was `#1D2733`); calm glass now Dusk Calm `#313E4C` on route V (vessel ghost under the glass 1.05:1 to the backdrop, was 1.06:1, now blue-grey instead of warm). Measured world-only mean of the L0 / L1 dusk views `#2C3D50` (same method gives `#222C3A` on the slate, D-048's `#222C38`); Room Mist kept at the spec's `#2F4053` (L* 26.4, Dusk Calm 25.6; the inner pool lift xr plans raises the mean toward it). Glass body silhouette peak L* 61-70: 3.8-5.0:1 to dusk (was 5.0-6.4:1 to slate), >= 3:1. L3 section: 1.7 % of non-backdrop pixels differ (edge anti-aliasing), tissue colours unchanged. Audit 24/24. Bytes: route V student JS gzip 483,173 -> 483,284 (+111) of 505,000; full main gzip 268,097 -> 268,202 | E.1.0, D.8; docs/research/evidence/T-010/mood/render-*.jpg |
| 2026-12-13 17:20-17:45 +0800 | production and dev, scratch worktree of ce960d1 (src = 445307e) + webpack.config.cjs, tools/plan-docs-loader.cjs, tools/perf.sh (dev server 8097; `webpack serve --mode production` on 8098) | `DEV_PORT=8097 bash tools/perf.sh --prod --state shell preview=1 u02=1`; `bash tools/check.sh`; `audit.sh dev=play preview=1 u02=1 route=main limit=1800` on the dev server and the same audit page on the production server (the loader gives `v/` to `dev=play`); probe builds (ecma 2020, keep_fargs, passes 6, wrap_func_args, sideEffects, dev chunk removed) | Mac, headless Chrome, IWER (EMULATOR: counts only) | PERF GREEN (0 fail), shell state [PERF] line present. Gate 1,551,983 B / 500,989 gzip (was 1,565,356 / 506,007: -13,373 / -5,018; 4,011 gz left); `v/` main 933,213 / 258,835; full main 965,946 / 269,670; headset path 2,303,442. check.sh GREEN. Audits 27 of 27 on dev and 27 of 27 on the production `v/` bytes, 0 page errors | E.1.0 LEDGER 2026-12-13 IDS + PLAN DOCS |
| - | - | every lesson scene, M3, M5, M6 | Quest 3S | NOT MEASURED (M7 dropped) | - |
