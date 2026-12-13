# T-008 Wave B - sim API (hemodynamics-sim-engineer, src/sim)

Written 2026-12-08. Not committed by the sim engineer (the main session commits). Verified on the set alone in a git
worktree of HEAD e09587f plus these files: `bash tools/check.sh` GREEN (lint 0 warnings, build, font coverage).
`selftestU02()` 31/31 PASS (node and the `?dev=u02-sim` page). Captures looked at: `?dev=u02-sim` show=ride (mid
cruise), show=true (the still true-density moment), show=ecg (blocked, ST rising; stairs at 100). Nothing here is
verified on a headset.

Files: `src/sim/ride.js`, `src/sim/ecg.js`, `src/sim/body-u02.js`, `src/sim/audits-u02.js` (all new);
`src/sim/params.js` (new U02 block at the end: `RIDE`, `ECG`, `LAD_STORY`, `STREAKS`; nothing above it changed);
`src/sim/index.js` (exports); `src/dev/scene-u02-sim.js` (new). Imports read-only: `src/render/tier.js`
(`RIDE_TIER`, `tierCount`), `src/bio/cell-material.js`, `rbc-geometry.js`, `small-cells.js`.

## 1. The ride - `createRide(options)` (src/sim/ride.js)

### 1.1 Numbers (all computed from `RIDE` and FACTS; the strip reads them, never typed)

| What | Value | Source |
|---|---|---|
| Pod diameter / M | 2.4 m / 307,692x, strip `310,000` (two figures) | F-208 (13), UI-149 |
| d = E above the lining (the lane) | 3.5 m = 11.4 um real | art V.4.3 3-4 m, F-208 (14) 10-13 um |
| Wall shear g | 370 per s | F-048, F-208 |
| K (all three rides) | 2,200 = upTwoFigures(max(g / 0.20, g d / 0.6)) | UI-142 planning |
| v / d, v | 0.168 per s, 0.589 m/s | v/d = g / K exactly (V.1) |
| Ramps | smoothstep 3 s; peak a 0.294 m/s^2, a/d 0.084 per s^2; a at ramp ends 0.002 | UI-143 |
| Rides 1 / 2 / 3 | 18 / 16 / 15 s (49 s motion); travel 8.8 / 7.7 / 7.1 m = 29 / 25 / 23 um real | SCENES V.5, UI-144, F-208 |
| Real lane speed; one heartbeat at K | 4.2 mm/s; 31 min | F-208 (6) |
| Wall flow in the window (floor only) | anywhere 3.5, side edge 3.5, central 30 degrees 0.63 deg/s | UI-142 bounds 14.3 / 6.9 / 1.0 at 0.25 |
| Neighbour drift | (g / K)(y - d) along the axis only; max angular speed from E 9.63 deg/s = v/d (9.64) | UI-148, F-208 (2) |
| Spin | half the shear / K = 4.8 deg/s | UI-148 <= 10, F-208 (4) |
| Neighbours (P100 / RIDE_TIER p50) | 160 red + 11 platelets / 80 + 6 drawn; no white cell (0.22 of one at 1/N) | F-015, F-056, F-148 |
| Thinning at p50 | 1/32 (2,596 true red in the populated box / 80) | F-148 method |
| Keep-out | every cell surface >= 1.60 m from a head moved 0.3 m, whole ride | UI-148, UI-07 |
| No overlap | sweep spheres >= 0.08 m apart for every G up to 5 (v/d 0.25 x 20 s) | layout check |
| True-density moment | 163 red + 12 platelets still, 90 % of the true count (182) without overlap | F-208 (15), V-8 |
| Calm | speed 0 at 1.0 s, -21.6 % at 0.3 s, monotone; reset only when stopped | UI-146 |
| DC-UI-30 rows | A K3700 v/d 0.100; B K2500 0.148; C K1900 0.195; D = C with ramp 2 s -> lengthened to 2.05 s (2 s gives 0.51 m/s^2 > 0.5); E K1500 0.247 (v 0.86) | UI-142, UI-143 |

### 1.2 API

```js
import { createRide, rideProfileInputs, RIDE, RIDE_K, rideSpeedFactor, rideTravelFactor } from '../sim/index.js';
const ride = createRide({ seed, tier /* default RIDE_TIER */, eye, forward, cellMaterials, geometries });
seatFrame.add(ride.root);              // 'Ride_Root' (or pass options.root = an existing one)
//   ride.cells 'Ride_Cells' (child of the root): meshes Ride_Cell_Red_Near (scan LOD 960 tris),
//   Ride_Cell_Red_Far (full LOD 288), Ride_Cell_Platelet (detailed); existing programs (flow chunk mode 2)
//   ride.wallY = the lining's height in the seat frame (eye.y - 3.5): the art's wall stretch goes there,
//   as a child of ride.root
ride.prepare(1 | 2 | 3 | { vd, rampSeconds, seconds })   // still START pose, under the fade
```

Two ways to drive it (pick ONE writer of `Ride_Root.position`):

- (a) xr's controller writes the root (src/core/ride.js, its stated rule): build xr's profile from
  `computeRideProfile(rideProfileInputs(n))` (same d, M, shear and K = 2,200 exactly), and every frame after it
  moves the root call `ride.followRoot(headWorld)`: G = travel / d, so the cells' drift and spin follow the root
  exactly for any profile (no per-frame allocation; one uniform). Calm, reset, skip are then xr's.
- (b) the sim drives it: `ride.start(t)` (cue 1.2 s), `ride.update(t, head)` with t = XR frame time in seconds
  (travel computed, never accumulated), `ride.calm(t)`, `ride.reset()` once `ride.state.stopped`,
  `ride.seekEnd()` (fade form / skip), `ride.state` (phase, f, speed, accel, G, travel, rideAsFade).

Either way: `ride.setTrueDensity(on)` (the still moment V3-03 at the current pose; refused while moving; same meshes,
geometry swap, no upload, no draw added; `labels.Nlabel` becomes 1), `ride.setVisible(on)`, `ride.setTier(id)`
(covered frame only; refused while moving), `ride.labels` (`magnificationLabel` 310000, `Klabel` 2200, `Nlabel`,
`timeMode` 'slow' while moving / 'still', `laneUm`, `realMmPerS`, `realMicrometres`, `heartbeatMinutes`,
`trueDensityShare`), `ride.getSound(out)` -> `{ speed: 0..1 of cruise, moving, calm, phase }`.

Shared constants for xr and sound: `RIDE` (params), `RIDE_K`, `createRideProfile(o)` (enforces UI-142/143: raises K,
lengthens a short ramp, lists warnings), `rideSpeedFactor(tau, p)`, `rideTravelFactor(tau, p)` (exact integral),
`rideWallFlow(p)`. CPU twin for audits: `rideCellAt(ride, group, i, G, out)` (`out.rel` = pod frame).

Render conditions met: built once at boot at `tierCount(n, RIDE_TIER)` (p50); GPU-only (one `flowG` uniform and the
root matrix per frame; `cpu_instances` 0; no buffer or texture write after the build; the true-density swap is an
event-time geometry swap); the populated box is 48 m long with its wraps >= 22 m ahead and behind the pod through
every ride (V-C2); `flowUi` off (no cell can reach a UI plate: every cell stays 1.6 m from the eye line);
`flowHead` re-expressed per frame for the stock-material fallback only (bio materials fade by world distance).

## 2. The ECG - `createEcg({ cardiac })` (src/sim/ecg.js)

Template `ecgComplex(tau, dub, st)` (tau from S1): P -160..-70 ms (0.12 R), q, R peak -40 ms, s, J -12 ms, ST at the
baseline (or raised `ECG.stRaised` 18 % of R, F-210 (4)), T from S2 - 180 ms, peak S2 - 70 ms (250 ms at 70), ends at
S2 (320 ms at 70, 272 at 100). Recorder: constant sweep `ECG.sweepSeconds` 2.571 s (3 beats at 70; 4.3 at 100),
erase gap 5 %; `update(delta)` after `cardiac.update`; `state.x / y` head; `sample(x)`, `fill(array)`; nothing
drawn ever changes (a calm resume delays the trace instead of cutting a QRS, then resyncs 20 ms per beat);
`setSt(level 0..1)` (each newly drawn complex takes it), `setFrozen(on)`, `clear()`. GPU form: `ecg.uniforms`
(uEcgSweep, uEcgBeats vec4[8]) + `ECG_TRACE_GLSL` (`ecgTraceAt(x)`), uniforms only. Static form:
`buildEcgTrace({ rate, st })`, `state.traceIndex` (0 / 1 at >= 85 per minute / 2 ST) switched at a wrap.
`ecgAllowed(heartState)`: false in 'cr' and 'd' (F-210 (5)). Selftest E-01..E-05: timing, ST only when set, R-R
0.857 / 0.600 s on the trace (constant sweep), every R 40 ms before the driver's S1, calm frozen and regular after.

## 3. The in-body LAD at L2 - `createLadStory()` (src/sim/body-u02.js)

`setAge(age)` (narrowing from the U01 schedule = the cutaway's: 0 at 15-45, 75 % at 65), `setState('open' |
'blocked' | 'reopened', { animate })`, `setLevel('L0'|'L1'|'L2'|...)` (overlay only at L1/L2), `setFrozen(on)`
(calm), `update(delta)`, `seek(t)`. Blocked sequence (V.9.7): plug 0 -> 1.5 s, beyond streaks 1.5 -> 2.5 s,
outline 2.5 -> 3.0 s, single hatch and contraction (1 -> 0.1) 3.0 -> 5.0 s, `stLevel` 0 -> 1 over 0 -> 5 s (feed
`ecg.setSt`); upstream streaks to 0.5 (design, F-204 (13)). Uniforms for the art: `uLadColumn` (narrowing, plaque
mm 10, throat share 0.4, plug), `uLadFlow` (upstream, beyond, pulse beyond), `uLadOverlay` (outline, hatch, code,
shown); `lad.heart.uniforms` (uContract, uScar, uSupply, the cardiac.js names) for the in-body heart material.
`labels.timeMode` 'model' while the sequence plays («Загвар»), else 'real'.

## 4. Streak speeds per level - `streakTable()`, `streakSpeed()`, `streakUniformValues()`, `levelLabels()`

Rule (F-204 (10)-(11), UI-152 cap 10 deg/s): true mean x M wherever a visible surge (peak >= 2 x between-beat,
never stopping) fits under the cap; peaks capped, means true; else ONE factor per level (two figures, down).
Computed (70 per minute; classes and distances in `STREAKS`):

| Level | M | factor | set by | note15 |
|---|---|---|---|---|
| L0 | 1 | 1 | - | no |
| L1 | 2.5 | 0.51 | descending aorta (17 cm/s, "at most about", at 2.1 m) | YES |
| L2 | 5 | 0.28 | "artery" class (pulmonary trunk, 15 cm/s design) | YES |

With the surge condition relaxed: minSurge 1.5 -> L1 0.62, L2 0.35; none (1.01) -> L1 0.85, L2 0.48 (= bio's
"about half"). OPEN for bio + xr: F-204 (11)'s "about half" holds only if the surge may vanish at L2; with the
surge kept it is 0.28; and L1 also needs a factor (the brief assumed L1 true): see the hand-back.

## 5. Open items for other owners

1. xr: choose writer (a) or (b) of 1.2; with (a) pass `rideProfileInputs(n)` to `computeRideProfile` and call
   `ride.followRoot(head)` after writing the root. xr's own ECG trace (src/core/ecg-trace.js) may take
   `ecgComplex` as its template and `lad.stLevel` for its state.
2. art: the wall stretch at `ride.wallY` under `ride.root`; optional `cellMaterials` / `geometries` (finer near
   LOD); the backdrop behind the true-density moment; the column uniforms of 3; streak factors of 4 (body-flow.js
   computes its own with design means 0.09 m/s: align or adopt `streakTable`).
3. sound: `ride.getSound()` or `rideSpeedFactor(tau, profile)` for the ride bed.
4. lesson: strip values from `ride.labels`, `levelLabels(level)`, `lad.labels.timeMode`; `ecgAllowed`.
5. bio: K 2,200, lane 11 um, N 1/32 at p50, true-density share 90 %, ST 18 % of R, upstream 0.5, the streak factors.
