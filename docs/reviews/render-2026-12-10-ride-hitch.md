# Render review: the single long frame in the ride window (T-009, first headset result)

Reviewer: quest-render-engineer. Written 2026-12-10 15:05 +0800. Base: dev working tree at bda6d15 (other agents'
uncommitted audio / layout edits present, none in the files below). Desktop numbers are COUNTS from headless Chrome +
IWER, never a speed. Real frame time is unverified until the device check of part 5 reports.

## 1. The headset result

Quest 3, Quest Browser 157, native WebXR, 90 Hz, dev build of 25d964a,
`https://192.168.2.15:8082/?preview=1&u02=1&fps=1` (reports `.claude/state/device-reports/20261210-0641*..0646*-fps.json`):

| Window | Frames | Missed | Longest | p95 | Verdict |
|---|---|---|---|---|---|
| approach-in (session 18.8 s) | 793 | 1 | 17.11 ms = 1.54 P | 1.058 P | PASS |
| ride (session 38.7 s, 30 s) | 2,696 | 2 | 29.44 ms = 2.65 P | 1.058 P | FAIL (rule: longest < 2.5 P) |
| approach-out (session 199 s) | 795 | 0 | 12.51 ms = 1.126 P | 1.058 P | PASS |

The decisive clue is in the whole-report counters: report 2 (session 28.7 s, before the ride) has `geometries 208`,
report 3 (68.8 s, just after the ride) has `geometries 211`; programs 34 and textures 45 never change. Three
geometries were drawn for the first time inside the 40 s that hold the ride. The CPU maximum of that report is 12.2 ms
(the run's typical frame is 2.3-2.6 ms).

## 2. Cause

`src/sim/ride.js` builds each of its three cell meshes (`Ride_Cell_Red_Near`, `_Red_Far`, `_Platelet`) with TWO
geometries: the thinned ride layout and the packed «Бодит цус» layout (`stillGeo`). `setTrueDensity(true)` (the
student's press, offered about 12 s into the motion by `src/scenes/u02-lesson.js` `trueBlood`) assigns the packed
geometries to the meshes. The boot warm-up (`src/render/warmup.js`) draws every mesh with the geometry it holds at boot,
so the packed geometries were never drawn: their instance buffers (`flowLane`, `flowSlot`) and their vertex-array
objects were created in the first frame after the press, inside the motion window, in the SAME frame as the strip
canvas upload (the strip's N value changes to 1 at the press; `stage.onShow` pushes it).

MEASURED (headless trace; a WebGL2 and Canvas2D call tracer injected before the page by a scratch copy of
`tools/cdp-shot.js`, route V `dev=play&preview=1&u02=1&ride=motion&stop=W4-01`; times after the ride window opened):

| t in window | Before the fix | After the fix |
|---|---|---|
| +12.02 s (the offer: caption with the button) | strip 1280 x 128 texSubImage2D + mips; next frame caption 1024 x 212 + mips | same |
| +12.62 s (the press) | 6 x createBuffer + bufferData (912, 912, 1,504, 1,504, 192, 192 B), 3 x createVertexArray, strip 1280 x 128 + mips, all in ONE frame | strip 1280 x 128 + mips only |
| +16.63 s (the packed view ends) | strip 1280 x 128 + mips | same |
| whole window | 0 compiles | 0 compiles, 0 buffer creations, 0 vertex arrays |

The press frame was the only frame in the window that stacked a first-draw of geometry (6 buffers, 3 VAOs: a
command-buffer flush and driver allocations on the Quest) on top of a canvas upload with its mip chain, at the moment
the sound cue also starts. That is the 2.65 P frame. The other miss of the window is most likely one of the lone canvas
uploads (the approach-in window, whose first frame carries one strip upload, shows the same single 1.54 P miss).

What it was NOT: no program compiled in the window (programs 34 constant on the headset, 0 `compileShader` /
`linkProgram` in the trace); no texture created (textures 45 constant; only `texSubImage2D` into existing storage);
the new ride platelet LOD (`PLATELET_LODS.ride`, 2635582) and the 240-cell rings (1a6a6d6) are drawn from the first
ride frame and were warmed at boot (no buffer creation at the window's start in the trace). GC cannot be excluded by a
desktop trace (the headset heap read-out is rounded to 53.5 MB in every report), but nothing in the ride loop allocates
per frame.

## 3. Fix

1. `src/render/warmup.js`: a mesh may list `userData.warmGeometries = [geometry, ...]` (the twin of
   `warmMaterials`): the boot and late warm passes draw it once with each listed geometry, then put the geometry back.
   Same program, so nothing compiles; the buffers and VAOs are made at boot, under the loading page.
2. `src/sim/ride.js` (warm-up only): each ride mesh lists its packed geometry
   (`mesh.userData.warmGeometries = [stillGeo]`). No behaviour change.
3. `src/render/motion-window.js` + `src/render/renderer.js` (diagnostics, so the next headset run names the frame):
   each window record now carries `maxAtMs` (ms after the window opened at which the longest interval ended),
   `resourceChanges` (frames in which renderer.info's program, geometry or texture count changed: a compile or first
   upload inside the window; must be 0) and `maxAfterChange`. No allocation (numbers written in place).
   ACTION qa: add the three fields to `describeWindows` in `src/dev/fps-hud.js` (not touched here).

Evidence after the fix (same probe): boot warm-up `geometryPasses` 1, after it 33 programs / 44 textures / 211
geometries (the headset's 208 + 3: the packed layout is now in the boot count); ride window `resourceChanges` 0;
`checkWarmState()` after the ride: `ok: true`, geometries 211 = 211. The approach-in window: `resourceChanges` 0.

`bash tools/check.sh`: GREEN (lint 0 warnings, build, font coverage, motion-judge mirror). Bytes: see part 6.

## 4. Residual inside the ride window (not render code; owners named)

Four canvas uploads remain, one per frame thanks to the upload gate (`src/scenes/upload-gate.js`): the strip at the
offer, the caption at the offer, the strip at the press, the strip at the release. V-R5 says "no canvas redraw inside a
window"; they break its letter. Ruling: TOLERATED while each stands alone in its frame and the headset window passes
V-R6 (the approach shows one lone strip upload costs at most one missed vsync, and the missed-ratio rule allows 13 in a
2,696-frame ride). If the re-run of part 5 still fails, the next fixes are, in order:
- lesson-designer / xr (`src/scenes/stage.js`): draw both strip states of the packed view (N = drawn value and N = 1)
  into two textures before the ride starts, and swap the strip material's map at the press (a map swap with both
  textures uploaded = no upload, same program);
- lesson-designer (`src/scenes/u02-lesson.js`): give the «Бодит цус» caption before the motion starts (or at a ride
  pause), so its 1024 x 212 upload leaves the window;
- ui (`src/ui/panel.js`): no mip chain for the strip (it is read at a fixed distance; `generateMipmaps = false` with
  `LinearFilter`), which removes the per-upload `generateMipmap`; legibility then needs DC-UI-01 again.

## 5. Device check to re-run (exact)

DC-W3-RIDE re-run (owner, Quest 3S or Quest 3, same Wi-Fi as the Mac):
1. On the Mac, serve a build that contains this change (the frozen test server on 8082 serves 25d964a: restart it on the
   commit that carries this fix, or use the dev server: `bash tools/dev.sh status` prints the address).
2. In the headset, Quest Browser: `https://<IP>:8082/?preview=1&u02=1&fps=1` (or `:8081` for the dev server); enter VR.
3. Play to the ride (W3), press «Явах»; at the offer about 12 s in press «Бодит цус» once (as in the first run); let the
   ride arrive. ONE ride is enough.
4. Wait 30 s, then on the Mac: `bash tools/device-report.sh --kind fps --device`.
PASS: the `ride` window has missed / frames < 0.005, longest interval < 2.5 P, p95 <= 1.10 P; the report's
`render.geometries` is the same before and after the ride (211 + the headset's controller geometries, no +3 step).
If qa has added the new fields: `resourceChanges` 0, and `maxAtMs` says which event the longest interval sits at
(offer about 12.0 s, press, release 4 s later).

## 6. Bytes

`bash tools/perf.sh --prod --state shell preview=1 u02=1` on the working tree with this change (other agents'
uncommitted edits included): PERF GREEN (0 fail). `main_chunk_bytes` 973,732 <= 1,000,000 and
`main_chunk_gzip_bytes` 268,715 <= 280,000 PASS; one three.js copy; `student_js_bytes` 1,535,381 / gzip 490,657 of
1,600,000 / 505,000 PASS; `headset_path_bytes` 2,286,622 <= 2,400,000 PASS; `route_v_chunks` PASS. Warm checks: shell
programs 33, textures 43, geometries 210 unchanged after the session warm frames (PASS).

## 7. Files

- `src/render/warmup.js` (warmGeometries passes, docs)
- `src/render/motion-window.js` (maxAtMs, resourceChanges, maxAfterChange)
- `src/render/renderer.js` (passes `renderer.info` to `updateMotionWindow`; one line)
- `src/sim/ride.js` (one warm-up line per ride mesh)
- `docs/agent/PERF_BUDGET.md` (E.3 warmGeometries rule, D.8 addendum 2026-12-10, measurements log row)
- this file

`src/scenes/u02-world.js` was NOT touched (no warm-up call needed there: the ride's meshes are under the registered
world root).
