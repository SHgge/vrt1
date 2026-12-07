# T-008 Wave B: render API note (quest-render-engineer)

Written 2026-12-08 02:20 +0800 by quest-render-engineer (T-008 step 5). Plan and rulings:
`docs/reviews/render-2026-12-07-V02-budget.md` sections 1-8 and addendum B; budget rows PERF_BUDGET D.7 (in the D.5
block). Nothing here was measured on the headset.

## 1. What landed (render-owned files only; not committed by this agent)

| File | What |
|---|---|
| `webpack.config.cjs` | The touch-plus controller GLBs get their base-colour PNG written at 512^2 in the copy (`shrinkPng`, inside `quantizeGlb`, cached): -123,340 B on the headset path (addendum B.1). |
| `src/render/motion-window.js` (new) | The ride's motion window: governor hold and the V-R6 frame record. |
| `src/render/governor.js` | No step of any kind while a motion window is open. |
| `src/render/renderer.js` | Feeds the motion window the XR frame time and period every frame. |
| `src/render/foveation.js` | Kind `'ride'` (0.5; URL `ridefov=` for DC-V02-R2). |
| `src/render/tier.js` | `RIDE_TIER` ('p50'; URL `ridetier=p100` for DC-V02-R1). |
| `src/render/environment.js` | Worlds `body`, `chest`, `lad`, `cutaway`, `ride`; `LEVEL_ENVIRONMENT`; `fadeColorBetween`; `ROOM_MIST`. |
| `src/render/budget.js`, PERF_BUDGET D.5 / D.7 | Rows `V-body`, `V-body-calm`, `V-chest`, `V-lad`, `V-artery`, `V-artery-stent`, `V-ride`, `V-ride-calm`; keys `glass_share_v_*`, `ride_*`. |
| `src/render/warmup.js` | Comment only (the load-time controller shrink is now a guard). |

## 2. API

### 2.1 Levels: environment and fade colour (`src/render/environment.js`)

```js
import { LEVEL_ENVIRONMENT, applyEnvironment, fadeColorBetween } from '../render/environment.js';
// in the world fade's swap callback (src/core/fade.js runs it in the first complete frame):
applyEnvironment(scene, LEVEL_ENVIRONMENT.L2);           // 'body' | 'chest' | 'lad' | 'cutaway' | 'ride'
const colour = fadeColorBetween('chest', 'lad');         // sRGB hex, or null = fade.js's Blood Haze
```

- Bright levels L0-L3: room fog (near 60, far 120: nothing hazed; fog amount 1 so the world fade reaches every world
  material), clear colour Room Mist `#DAD6CE`, foveation 0.
- L4 ride: the artery haze of `src/bio/haze.js` (3 -> 20 m, Blood Haze; UI-147), foveation `'ride'`.
- Fades: bright <-> bright Room Mist (ART V.3.2, V.9.4.4); bright <-> `ride` or `inside` Glass Calm; `ride` <-> `inside`
  null (Blood Haze). Held until the covered frame in a running session, as before. Lights and exposure never change
  per level (rule R-L): the u02 route sets them once at boot, before the warm-up.

### 2.2 The ride (`src/render/motion-window.js`, `tier.js`, `foveation.js`)

```js
import { beginMotionWindow, endMotionWindow } from '../render/motion-window.js';
import { RIDE_TIER, tierCount } from '../render/tier.js';
beginMotionWindow('ride-1');   // in the frame Ride_Root first moves (after the countdown)
endMotionWindow('ride-1');     // in the frame it is still again: arrival, Calm view, Skip, headset off
const n = tierCount(base, RIDE_TIER);   // ride populations, built ONCE at boot
```

- While a window is open the governor takes no step (V-R5). Foveation, environment and tier changes already wait for a
  covered frame, which a ride never has.
- `getMotionWindows()` / `judgeMotionWindow(record)` for read-outs (fps HUD, device report): frames, missed ratio,
  longest interval and p95 in periods against `ride_missed_ratio_max` 0.005, `ride_interval_periods_max` 2.5,
  `ride_p95_periods_max` 1.10 (V-R6 as revised in addendum B ruling 5). Not per frame (it returns a new object).
- URL parameters for the device checks only (read once at load, inert without them): `ridetier=p100` (DC-V02-R1
  second pass), `ridefov=0` (DC-V02-R2; `fov=` stays the camera field of view of `tools/shot.sh`).

### 2.3 Budget ids (perf presets of Wave C use exactly these)

`V-body`, `V-body-calm`, `V-chest`, `V-lad`, `V-artery`, `V-artery-stent`, `V-ride` (any ride, a stable mid-ride window
or one looped ride), `V-ride-calm`. Transition windows across fades keep the `T-*` form of the U01 review.

## 3. Rules for Wave B (render gate; Wave C fails a breach)

- `Bio_GlassShell` is built ONCE, with exactly the key of addendum B.3 ruling 4. `Body_Skin` is the one blended world
  mesh: `renderOrder` 105, hidden by visibility in L3, every ride and every calm state; draw ranges from the GLB extras,
  switched only in a covered frame.
- The vessel tree on `Bio_HeartModel` (V-C1): band codes, uniforms and attributes only; no define, no `transparent`, no
  vertex-colour change. If it needs its own shader that is program 41: ask render first.
- `Body_Skin` <= 10,000 triangles; `_REGION` the only extra attribute; KHR_mesh_quantization only; one body GLB ships
  (`body-u02.glb`, on the headset path).
- Ride: `Ride_Root` is the only moving transform; travel computed from the XR frame time, not accumulated; no upload,
  canvas redraw, material swap, mesh added or allocation inside a motion window; `cpu_instances` 0; populations at
  `RIDE_TIER`.
- Pod: opaque, stock cockpit key with an atlas region, never `vertexColors`. A translucent membrane only as in ruling 7.
- ECG: `Cockpit_Monitor_ReadingMaterial` / `_FaceMaterial`, matrices only (ruling 6).
- Main chunk: 16,466 B left after this set. No Update 02 code or line in it; Update 02 goes into a `boot-u02` chunk.
- Every rule of the T-007 note section 3 (R-L, R-K, R-F, R-W, R-C) still holds.

## 4. Requests to other owners (render does not edit these files)

### 4.1 cell-lookdev-artist (src/bio, tools/blender)

1. `Bio_GlassShell` in one src/bio module with the key of ruling 4; uniform `uShareProbe` (0 in the product; for qa's
   share probe); `_region` codes 0 skin, 1 lung, 2 kidney, 3 rib arc, 4 rib cartilage.
2. body.py: index order lungs, kidneys, ribs, skin; scene extras `drawRanges` (`all`, `lungs`) in indices; <= 10,000
   triangles; output stays `src/assets/models/body-u02.glb`.
3. Send render the measured mean colour of the L0 / L1 forward views for `ROOM_MIST` (V.9.4.4); render changes it.
4. Pod: opaque on the stock key (ruling 7).

### 4.2 xr-interaction-engineer (src/core)

1. Ride driver: `beginMotionWindow` / `endMotionWindow` as 2.2 (every end path: arrival, Calm view, Skip, headset off).
2. Level fades: `applyEnvironment(scene, LEVEL_ENVIRONMENT[level])` in the swap; fade colour from `fadeColorBetween`;
   the skin's draw-range / visibility switch in the same covered frame (art's API).
3. ECG on the monitor keys of ruling 6.

### 4.3 hemodynamics-sim-engineer (src/sim)

1. Ride populations built once at boot with `tierCount(base, RIDE_TIER)`; GPU-only in the ride; `flowHead` / `flowUi`
   re-expressed from `Ride_Root`'s matrix without allocation.
2. A `far-trim` ladder handler, if registered, is never called inside a ride (the governor holds); nothing to do.

### 4.4 lesson-designer (src/lesson, src/scenes, tools/strings*)

1. Name the Update 02 boot chunk `boot-u02` (`/* webpackChunkName: "boot-u02" */`); `src/lesson/strings-u02.js` is
   imported only from it. A per-route strings module needs no webpack change. If the route filter needs a build step
   after all, send render the exact plugin code; render adds it to webpack.config.cjs.

### 4.5 qa-verifier (tools/, src/dev)

1. `tools/perf.sh --prod`: add `boot-u02` to the off-student-path pattern (`PREVIEW = /^boot-(preview|room)/` today),
   or the u02 chunk is summed as student JS.
2. Wave C checks of section 6 with the new keys: `body-glass` (share = blended fragments per pixel, layers added, via
   `uShareProbe` + `AdditiveBlending` in a dev probe; limits `glass_share_v_*`), `ride-bounded` (deterministic V-R5
   causes FAIL; the window's frame numbers from `getMotionWindows()` INFO), presets for the eight V ids.
3. `tools/device-report.sh --kind fps`: judge every ride window of a headset report by the three `ride_*` keys (the fps
   read-out includes `getMotionWindows()` and `judgeMotionWindow()`).

### 4.6 main session

- DEVICE_CHECKS: DC-V02-R1 with `&ridetier=p100` for the second pass; DC-V02-R2 with `&ridefov=0`; DC-050 now also
  covers the 512^2 controller maps.
