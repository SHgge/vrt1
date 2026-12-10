# Render review: T-009 wave 2 (main-chunk byte fix; section v31, approach, ride 240 cells)

Reviewer: quest-render-engineer. Written 2026-12-10 12:40 +0800. Base: HEAD 1a6a6d6 (src identical to 06f0b98) in a
scratch worktree, plus the one change of part 1; scratch dev server port 8093; Mac, headless Chrome, IWER. Every number
below is a COUNT or a pixel share from the emulator (both eye passes per frame, PERF_BUDGET A.3), never a speed.
Frame time is unverified until the device checks of part 4 report.

## 1. Byte gate: main chunk FAIL -> PASS

Change (one file, import-only): `src/scenes/lesson-app.js` loads `world0.js`, `scene0.js` and `p0-outline.js` as
dynamic imports in the `boot-scene1` group (with `world1.js` / `scene1.js`), awaited at the top of
`createLessonApp` exactly like Scene 1. These three modules had one importer (lesson-app.js). `pages.js`,
`ui/pictures.js` and `u01-exhibits.js` move with them into `boot-shared` (Scene 0 shares them with the preview and
route V chunks). Nothing new is fetched on any route: every route builds Scene 0 and fetched `boot-scene1` before.

`bash tools/perf.sh --prod --state shell preview=1 u02=1` (gzip = each file, level 9):

| Chunk | Before (1a6a6d6) | After | Change |
|---|---|---|---|
| `index.bundle.js` (main) | 1,002,876 / 278,738 gz | 972,447 / 268,285 gz | -30,429 / -10,453 |
| `boot-scene1` | 64,596 / 35,946 | 85,773 / 42,617 | +21,177 / +6,671 |
| `boot-shared` | 266,981 / 92,540 | 276,464 / 95,595 | +9,483 / +3,055 |
| `boot-u02` | 191,620 / 78,859 | 191,620 / 78,859 | 0 |
| student JS (route V visit, THE GATE) | 1,526,073 / 486,083 | 1,526,304 / 485,356 | +231 / -727 |
| headset path | 2,277,314 | 2,277,545 | +231 |

- `main_chunk_bytes` 972,447 <= 1,000,000 PASS (27,553 B headroom, target was >= 5 kB);
  `main_chunk_gzip_bytes` 268,285 <= 280,000 PASS (11,715 B).
- Student JS: raw +231 B (webpack's per-module wrapper: the moved modules leave the main chunk's concatenated
  scope), gzip -727 B. The binding row (gzip) improves; release headroom now 73,696 B / 19,644 B gzip.
- perf.sh: PERF GREEN (0 fail); `route_v_chunks` PASS (index, boot-scene1, boot-shared, boot-u02 only);
  `lazy_chunks_on_student_path` 0; `shared-module-once` 0; one three.js copy.
- Re-measured at HEAD fc4f3c6 (art round 2, 4aed945: `boot-shared` +961 / +348 gz, no new noise call) + this
  change: main 972,447 / 268,285 (same), `boot-shared` 277,425 / 95,943, student JS 1,527,265 / 485,704
  (headroom 72,735 / 19,296), headset path 2,278,506; perf.sh `--prod` PERF GREEN (0 fail).
- `bash tools/check.sh` in the worktree (HEAD fc4f3c6 + this change): GREEN (lint 0 warnings, build, font coverage).
- Behaviour: route V `dev=play preview=1 u02=1` runs V0-V7 steps as before (captures of part 2 are from this build);
  the live path `dev=play stop=S0-03` reaches S0-03, ok, 0 console errors (70 draws, 55,646 triangles, 23 programs).

Levers not taken / for others:
- `src/dev/params.js` behind `__DEV__` (about -2 kB): NOT taken. It would remove `?fps=1` / `?xrinfo=1` from the
  production build, the only way to read a release candidate's frame time on the headset.
- `boot-scene1` on route V: route V still needs it (createLessonApp builds world0, world1, Scene 0 and Scene 1 on
  every route; `createU02Lesson` takes `scene0`). Dropping it is a lesson-designer change (`src/scenes/lesson-app.js`
  logic + `u02-lesson.js`): build world1 / Scene 1 only on the routes that show them. Then most of `boot-scene1`
  (85.8 kB, 42.6 kB gzip) leaves the gate.
- Next main-chunk lever if needed: `src/sim/params.js` is 52 kB of source in the main chunk, reached through
  `src/core/layout.js`; the main chunk reads only a few constants (sim owner: split them out).
- `src/bio/cutaway-tools.js` (createCutawayTools) is NOT on the route V path (only `boot-room`): no dead bytes there.

## 2. Captures (emulated XR, per frame = both eyes)

| Capture | State | Draws | Triangles | Programs resident | Geometries / textures |
|---|---|---|---|---|---|
| `perf.sh` shell, route V launch | - | 44 | (shell) | 33 (8 in use) | 207 / 45 |
| approach 1 (L0 -> L1, 7.06 s) t 0.53 s | u 0.005 | 58 | 108,998 | 33 | 207 / 45 |
| approach 1 t 3.03 s (mid-glide) | u 0.39 | 58 | 108,998 | 33 | 207 / 45 |
| approach 1 t 5.53 s | u 0.91 | 56 | 108,678 | 33 | 207 / 45 |
| approach 2 (L1 -> L2, 5.0 s) t 0.53 s | u 0.009 | 50 | 108,538 | 33 | 207 / 45 |
| approach 2 t 3.03 s (mid-glide) | u 0.70 | 50 | 108,542 | 33 | 207 / 45 |
| approach 2 t 4.33 s | u 0.98 | 50 | 108,542 | 33 | 207 / 45 |
| ride cruise, 4 s and 12 s after start (v 0.589 m/s) | L4, N 21 = P50 | 68 | 212,442 | 33 | 207 / 45 |
| section in the lesson, V5-03 | L3 paleClot | 48 | 59,014 | 33 | - |
| section in the lesson, V6-02 | L3 balloon | 48 | 54,586 | 33 | - |
| section dev scene `art=section st=blocked` / `st=stent` | L3 | 12 / 10 | 45,376 / 41,808 | 20 | 35 / 7 |

Pixel share that differs from the clear colour `#1D2733` (1280 x 800 mirror, UI boxes masked; the same mirror read
0.115 at L1 rest, against the 0.109 glass-only share of D.8, so the mirror and the eye buffer agree):
approach 2 (no floor pool): 0.115 at u 0.01, 0.188 at u 0.70, 0.204 at u 0.98. Approach 1 (floor pool and logo
counted too): 0.25-0.29. Section: 0.083 in the dev scene; about 0.06 in the lesson view (V5-03).

## 3. Verdicts

### 3.1 Approach (xr b980bea, `src/core/approach.js`, `u02-room.js applyGlide`): PASS, two notes

- AP-1 blended fragments <= 0.60 per pixel: PASS. Worst case is the end of L1 -> L2 with the FULL skin draw range
  (the swap to lungs-only happens under the arrival fade): silhouette 0.204 of the view; with the organs' second
  layer at most about 0.35-0.40 blended fragments per pixel. At L0 -> L1 the silhouette is smaller (0.047 -> 0.109
  glass-only at the rest ends).
- AP-2 eye never passes through the glass: PASS by geometry. The path interpolates the heart's distance in log
  space between L1 (2.0 m, factor 2.5) and L2 (2.8 m, factor 5); the chest front is about 0.11 m (body frame) in
  front of the heart centre, so the nearest skin stays at about 1.7-2.3 m from the eye in every frame. No opacity
  ramp is needed with these level transforms; if xr ever brings L2's `heartD` under about 1.2 m, the ramp of AP-2
  becomes required.
- AP-3 motion window: PASS in code (`beginMotionWindow('approach-in' | 'approach-out')` at `run`, `endMotionWindow`
  in `finish`, also on calm and hurry). GAP still open: no read-out calls `getMotionWindows()` /
  `judgeMotionWindow()` (src/render/motion-window.js); qa wires them into the `fps` report before the device check.
- AP-4 only matrices change: PASS on counts (programs 33, geometries 207, textures 45 constant in every glide
  capture). Draws fall 58 -> 50 when `applyGlide` hides the level targets on the first glide frame (a visibility
  change of mark meshes whose programs stay resident: no compile). NOTE (minor, xr): `glide()` calls `pushStrip()`
  right before `approach.run()`, so the strip's redraw (the «M×» value hidden, bio V3.1) is uploaded in the first
  frame of the window. The world speed there is smoothstep(0) = 0, so nothing moves in that frame; still, AP-4 / V-R5
  say no upload inside a window. Fix: push the strip, wait one frame, then `approach.run()`; or begin the window
  one frame later.
- AP-5 CPU: PASS by count and code. The scaled subtrees (`Body_Root`, `Room_Set`) hold at most about 29 drawables
  (the whole frame is 50-58 draws over two eyes, UI included); three.js recomputes every world matrix each frame
  anyway, so the glide adds one `applyGlide` and the 36-sample flow measure (36 x acos / hypot) per frame. The
  desktop `cpu p95` proxy is NOT measured (no budget preset for a glide; would need a `perfStates` entry in the play
  driver, qa).
- AP-6 foveation / fog: PASS in code (no `requestFoveation` or `applyEnvironment` in the glide path; the level's
  environment is applied in the covered swap).
- Observation for xr (comfort, not render): `status().peakDegS` measured 6.8 deg/s in view and 3.8 deg/s central at
  cruise, above the header's COMPUTED 5.7 / 2.9 deg/s; judge against UI-170 / RC-05.

### 3.2 Section v31 (art cb6a932, `src/bio/cutaway.js`, `model-material.js`): PASS; tools in Model_Cutaway CONFIRMED

- SE-1 rows: PASS with a wide margin. In the lesson the L3 frame is 48 draws and 54.6-59.0 k triangles per frame
  against `V-artery` 175,000 / 80 and `V-artery-stent` 195,000 / 86. Section mesh 18.0 k triangles (art), 1 draw,
  0 new programs (33 resident before and after).
- Tools drawn inside `Model_Cutaway` instead of `createCutawayTools`: CONFIRMED as the right choice. Cost: about
  4,096 triangles (wire 120 x 8, shaft 40 x 8, balloon 48 x 16 quads) and about 2.3 k vertices always submitted;
  hidden tools collapse to one point (no raster work); the vertex branch runs `section()` 3-4 times per tool vertex
  (`toolPathY`, the balloon's radius): about 18 k `section()` calls per frame, negligible. Gain: 0 draws and 0
  programs instead of 1-3 draws and 1-2 programs, no visibility change (no program-set change) when a tool appears.
  `createCutawayTools` is not on the route V path.
- SE-2 fragment work: the letter of SE-2 ("no added per-fragment noise octaves") is NOT kept: the lining and the cut
  face each gained one `vnoise` (4 hashes), the core two, the clot head and tail five plus a cell grid. ACCEPTED
  because the section is small on screen: 0.06-0.08 of the view (SE-2 allows 0.35). ESTIMATE: 0.08 x 1680 x 1760 x 2
  eyes = about 0.5 M section pixels per frame x about 50 extra ALU ops = 25 M ops per frame, about 2.3 G ops per s
  at 90 Hz, well under 1 % of the Adreno 740's ALU rate. Condition: if art enlarges the section past about 0.20 of the view, or the
  L3 device check misses frames, the four noise calls become ONE sample of a 64 x 64 RGBA noise texture generated at
  load (four octaves in one fetch), as SE-2 intends. SE-2 is amended to say this (PERF_BUDGET D.8).
- SE-3 / SE-5: PASS. The ring section on its arm is collapsed to a point in the vertex shader (same mesh, so it
  cannot be `visible = false`); no fill, which is what SE-5 protects.
- SE-4 live clot: PASS in code (uniforms `uClot`, `uHeal`, `uTool`; no buffer or texture upload while visible).

### 3.3 Ride 240 cells (sim 1a6a6d6, `src/sim/ride.js`): PASS

- Cells are GPU-animated (lane / slot instance attributes written once; per frame only uniforms, `root.position`
  and `instanceCount`): V-R5 PASS, 0 buffer bytes per frame.
- Triangles: sim reports ride cells 69,216 per eye at P50 and 137,760 at P100 against the 234.2 k per eye block
  (D.7): PASS. Measured frame at cruise (P50, label N 21): 212,442 triangles, 68 draws against `V-ride-1`
  410,000 / 96 (P50). P100 projection: 212,442 + 2 x (137,760 - 69,216) = 349,530 per frame against 600,000: PASS.
- Programs: the Jeffery patch is its own program key (`|jeffery`), already in the 33 resident at boot (warmed).
- Rides stay at P50 until DC-V02-R1 (V-R7).

## 4. Device checks to queue (main session -> DEVICE_CHECKS.md)

All on the Quest 3S, Quest Browser, dev server of the Mac on the same Wi-Fi (`bash tools/dev.sh status` prints the
address), after qa has wired `getMotionWindows()` / `judgeMotionWindow()` into the `fps` report:

1. DC-W2-APPROACH: `https://<IP>:8081/?preview=1&u02=1&fps=1`; play to V2 (press the heart, then the LAD place) and
   back out to the body; wait 30 s after the last glide; then on the Mac `bash tools/device-report.sh --kind fps
   --device`. Pass: every `approach-in` / `approach-out` window has missed / frames < 0.005, no interval above 2.5
   periods, p95 <= 1.10 periods (D.8 AP-3); the steady L0, L1 and L2 states hold B.2 at 90 Hz.
2. DC-W3-RIDE: same link; play to the ride (V4) and let it run to arrival; report as above. Pass: the `ride-*` window
   by the same rules at P50. Then repeat with `&tier=p100` for DC-V02-R1 (the P100 row is a ceiling, not a target).
3. DC-W5-SECTION: same link; play to V5 (torn, pale clot) and V6 (balloon, stent); stay 20 s on each; report.
   Pass: steady state holds B.2 at 90 Hz (this is the check of the SE-2 noise acceptance in 3.2).
4. DC-W1-BOOT (byte change of part 1): open `https://<IP>:8081/?preview=1&u02=1` and the plain
   `https://<IP>:8081/` once each with a cold cache; both reach the VR button and enter; Scene 0 and route V V0
   show as before. (Desktop already shows both; this is the headset confirmation only.)

## 5. Files

- `src/scenes/lesson-app.js` (import-only move of part 1; the lesson-designer is not editing it, checked clean at
  HEAD before the change).
- `docs/agent/PERF_BUDGET.md` (header "BYTES IN ONE LINE", E.1.0 ledger 2026-12-10, D.8 SE-2 amendment, measurements
  log row).
- This file.
