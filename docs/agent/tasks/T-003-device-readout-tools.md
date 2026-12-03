# T-003 Headset read-out tools: `?xrinfo=1` (E-R3-01) and a report channel to the Mac

Status: review   Owner: quest-render-engineer (build), qa-verifier (review); main session commits   Priority: P0   Gate: device

## Goal / acceptance criteria

Phase 1, Wave B (PERF_BUDGET measurement plan). `docs/research/R3-realtime-techniques-quest.md` (fact-checked) shows that no
measurement of three.js on a Quest 3S exists: the performance budget that GATE 1 must approve is a hypothesis until the headset
is read (experiment E-R3-01) and loaded (E-R3-02). The owner is not to be asked to read numbers aloud (D-008): the headset
must hand its numbers to the Mac by itself.
- Dev-only, inert without URL parameters (D-004 allows this before GATE 1); nothing a student loads changes; the production
  main chunk does not grow by more than a few hundred bytes.
- `?xrinfo=1`: after the session starts, collects every read-out E-R3-01 lists (R3, "Proposed experiments" and Q1 / Q12) and
  shows them on an in-headset panel and in the DOM.
- Report channel: the page POSTs the read-out as JSON to the dev server, which writes it to
  `.claude/state/device-reports/<UTC time>-<kind>.json` (git-ignored). `?fps=1` uses the same channel for its frame-time lines.
  Dev server only; the production build contains no upload code path that runs without a dev parameter, and nothing is ever
  sent to another host.
- `bash tools/device-report.sh` prints the newest report(s) in a readable form (and exits non-zero when there is none).
- Proven on the Mac: `bash tools/check.sh` green; `bash tools/shot.sh xr xrinfo=1` OK with the panel read in the PNG; a report
  file written by the emulated session; production build served offline still passes `shot.sh plain` and `audit.sh xr=1`.
- Device check rows added to `docs/agent/DEVICE_CHECKS.md` by the main session: the owner only opens one URL and enters VR.

## Intent (write BEFORE editing)

- Files to touch: new `src/dev/xr-info.js`; `src/dev/boot.js`, `src/dev/params.js`, `src/dev/fps-hud.js` (report hook);
  `webpack.config.cjs` (dev-server middleware for the POST); new `tools/device-report.sh`; `tools/shot.sh` (known key);
  `.claude/skills/shots/SKILL.md` (one line). Not touched: anything else under `src/`, `docs/agent/*` (main session).
- Approach: read-only queries of the WebGL context, the XR session and three.js state after the session starts; one canvas
  panel fixed to the camera like the fps read-out (shrink-to-fit lines, pages if needed); `fetch('./__device-report', POST)`
  guarded by the dev parameter; webpack-dev-server `setupMiddlewares` writes the file (size-limited, JSON only).
- Done when: the acceptance criteria hold and the evidence is recorded here.

## Steps

- [x] 1 `?xrinfo=1` read-out, report channel, `tools/device-report.sh` (quest-render-engineer; main session re-ran check.sh, `shot.sh xr xrinfo=1`, read the PNG and the saved report: emulator only) — commit: cb7dd6a
- [x] 2 Review `docs/reviews/qa-2026-12-03-T-003.md` = FAIL (3 major, 8 minor; the "right 0 x 800" line is correct: IWER is
      mono by default). All 11 defects and the cdp-shot time-out fixed by quest-render-engineer (evidence block "Step 2
      fixes" below). Main session re-ran 2026-12-03 14:57: check.sh GREEN; the crash request -> HTTP 400, server up;
      `shot.sh xr xrinfo=1` OK (PNG read: "report 2 of 2 saved", settle 1.1 s, windows w1 / w2); `device-report.sh` prints
      sequence 2 of 2; `shot.sh plain` OK; `audit.sh xr=1` 7 of 7. Emulator only. Not re-reviewed by qa-verifier (the
      consistency pass before GATE 1 covers it) — commit: see `fix(dev): read-out`
- [x] 3 Device checks DC-014..017 queued in DEVICE_CHECKS.md (plus the index of R7 / R4 / sound checks, H-17); owner told the URL on 2026-12-03 (results pending) — commit: bad52b2, e4b1b6b
- [x] 4 E-R3-02 / E-R3-03 instance sweep `?dev=sweep` (run 1, 13 stages) and `?dev=sweep&run=2` (13 stages incl. C5), report kind `sweep`, `device-report.sh --kind sweep`; built by two quest-render-engineer instances (the first cut off by a usage limit). Main session re-ran 2026-12-03 16:20: check.sh GREEN; `shot.sh --timeout 120000 xr dev=sweep only=tiers` OK, PNG read (sweep panel DONE 3 stages, k_fail 3, report saved; cockpit, launch panel, rays present); `device-report.sh --kind sweep` prints the run; `shot.sh plain` OK; `audit.sh xr=1` 7 of 7. Emulator only — commit: see `feat(dev): instance sweep`
- [x] 5 Results from the headset copied into PERF_BUDGET.md by quest-render-engineer (G.0a: P100 provisional, P50 the
      default until DC-020; draws 140 / 100; c_hero 0.571 us; S1-07 picture form; E.3 step 7 session warm-up). Sweep
      defects S-1 (viewport not restored after C5) and S-2 (knee from an invalid stage) fixed in sweep.js; forward target
      ring and pose wait added; device-report.sh treats invalid stages as neither hold nor fail. Main session 16:54:
      check.sh GREEN; `shot.sh --timeout 120000 xr dev=sweep only=tiers` OK (A3/A5/A7 valid, HOLD, programs 16), PNG
      read. Emulator only; DC-020 queued for the headset — commit: see `feat(dev): sweep fixes`
- [x] 6 DC-020 on the headset (owner, 2026-12-03 16:59-17:09): 24 of 26 stages valid at 100 % forward and full viewport;
      A7 holds -> P100 default tier (PERF_BUDGET G.0b, 407e7de); full shell holds; compile source named (generic-trigger
      fallback controller model, E.3 point 5); reduced shell withdrawn after S1 / F-148 (dc0e3a4). Reports copied to
      device-reports-headset/ (67 files). Left for the consistency pass: device-report.sh drops its reduced-shell branch — commit: 2516baa, 407e7de

## Evidence

Step 1 (quest-render-engineer, 2026-12-03 13:26 +0800). Everything below ran on the Mac in headless Chrome with the IWER
emulator. NOTHING here was run on a Quest: every headset value is still unread.

- `bash tools/check.sh` -> `PASS lint (0 warnings)`, `PASS build`, `GREEN in 2 s`. `prettier --check src/dev/*.js` clean.
- `bash tools/shot.sh xr xrinfo=1` -> `OK .shots/cur-xr-xrinfo_1.png (5 s)`; `[SHOT_READY]` has
  `"xrinfo":{"collected":true,"emulator":true,"saved":true,"file":"20261203-052506-xrinfo.json","gpu":"ANGLE (Apple, ANGLE
  Metal Renderer: Apple M2 Pro, Unspecified Version)","layer":"XRWebGLLayer 1280x800","eye":"1280x800","views":2,
  "rate":"90 of 72/80/90/120","msaa":"x4 resolved by the browser","frame":{"source":"xrFrameTime","frames":181,
  "meanMs":16.66,"p50Ms":16.6,"p95Ms":17.9,"maxMs":19.2,"missed":87},"unavailable":8,"predictions":"1:PASS 2:PASS 3:FAIL
  4:FAIL 5:PASS 6:PASS 7:FAIL 8:FAIL 9:FAIL 10:FAIL 11:FAIL 12:UNREAD","panel":{"fits":true,"rows":17,"textDeg":1.4,
  "smallestRowDeg":1.4}}`. PNG read: the panel sits in the centre of the headset frame over the launch panel, 17 rows,
  amber title "XR INFO - EMULATOR, not a headset", green "report saved: 05:25:06 UTC", then GPU (2 rows), rate, layer, eye,
  depth tex, MSAA, foveation, ASTC..., multiview, msaaRTT, timerQuery, frame, frames / missed / calls, E-R3-01; every row
  ends inside the panel, nothing is clipped. The full report is in the `<pre>` at the left of the page. (.shots/ is
  scratch and not published: publishing under docs/research/evidence/ is outside this step's file list - main session:
  `bash tools/shot.sh --publish .shots/cur-xr-xrinfo_1.png docs/research/evidence/T-003/xrinfo-emulator.jpg`.)
- Text size: the emulator panel came out at 1.4 degrees, not 1.6, because of two emulator-only long lines (the 70-character
  ANGLE GPU string and 7 failed predictions). With the GPU string replaced by `Adreno (TM) 740` for ONE capture (temporary
  edit, put back; `grep -c TEMP-LAYOUT-TEST src/dev/xr-info.js` = 0) the same code reported
  `"panel":{"fits":true,"rows":17,"textDeg":1.61}` and the PNG (`.shots/tmp16-xr-xrinfo_1.png`, read) shows all 17 rows
  inside the panel. What a Quest's own monospace font does to the layout is unread; the report carries `panel.textDeg`.
- Report file: `.claude/state/device-reports/20261203-052506-xrinfo.json` (10,676 bytes received from 127.0.0.1).
  `bash tools/device-report.sh` prints it; first line `XRINFO report - EMULATOR (IWER) - desktop Chrome, NOT a headset`;
  headline rows GPU, layer path and size, eye viewports, frame rate, MSAA resolve path (derived) and its inputs, frame
  timing, then the twelve predictions, the `unavailable` list and every other value. `--all` lists 9 files (5 xrinfo,
  4 fps, all EMULATOR, all from 127.0.0.1), `--json` prints the raw newest file, `--kind xrinfo|fps` filters; exit 1 with
  an empty folder, exit 2 on a bad option (both run).
- `unavailable` in the emulator (8, all because IWER has no WebXR Layers): `session.renderState.layers`,
  `layer.fixedFoveation`, `views.list[0|1].recommendedViewportScale`, `views.list[0|1].subImage`,
  `msaa.inputs.depthStencilTextureSupplied`, and prediction 12 (OVR Metrics is not readable from a page).
- `bash tools/shot.sh xr fps=1` -> OK, `"fps":{"lines":["FPS 60 | avg 16.7 | max 18.3 ms","rate 90 of 72/80/90/120",
  "eye 1280x800 | layer 1280x800"],"fits":true}` - the same fields as before (PNG read: three lines under the launch
  panel). The 10-second report was tested with a longer capture, no code change:
  `bash tools/shot.sh --timeout 90000 --label long xr fps=1 frames=780` -> OK, `"reports":{"sent":1,"saved":1,
  "last":"20261203-052520-fps.json"}`; and `frames=2520` (44 s) -> `"reports":{"sent":2,"saved":2,...}` with files at
  05:21:45 and 05:22:15 UTC (30 s apart). The cap of 10 per page load was NOT run to the end (it needs 280 s).
- Both read-outs together: `bash tools/shot.sh --label both xr fps=1 xrinfo=1` -> OK; PNG read: the panel ends just above
  the fps read-out, no overlap.
- Unchanged for a student: `bash tools/shot.sh plain` OK; `bash tools/shot.sh seat` OK (13 calls, 3,020 triangles, as
  before); `bash tools/audit.sh xr=1` -> `all 7 assertions pass`, exit 0.
- Production build (`node_modules/.bin/webpack --mode production --output-path .claude/state/prod-dist`), bytes:
  | chunk | before (HEAD ad41bb2, built into .claude/state/prod-dist-before) | after |
  |---|---|---|
  | index.bundle.js | 612,062 | 612,081 (+19: the `xrinfo` flag name in src/dev/params.js) |
  | dev.chunk.js | 15,435 | 42,198 (dev parameter only) |
  | emulator.chunk.js | 73,322 | 73,322 |
  (The brief quoted 611,872 for the main chunk; HEAD measured 612,062 before any edit of this step.)
  `grep -c "__device-report"` = 0 in all three production chunks: with `__DEVICE_REPORT__` false the POST is compiled out
  of the dev chunk as well. In the dev-server bundle the string is in dev.chunk.js only (2) and not in index.bundle.js (0).
- Production build served offline (`node .claude/state/qa-T-001/serve.js .claude/state/prod-dist 8099`, stopped
  afterwards): `DEV_PORT=8099 bash tools/shot.sh --label prod xr xrinfo=1` -> OK, `"saved":false,"reason":"no report
  endpoint in this build (only tools/dev.sh has one)"`; PNG read: red line "report NOT saved: no report endpoint in this
  build (only tools/dev.sh has one)" (2 rows), panel complete; the static server logged 0 requests for the route. Also
  OK there: `shot.sh plain`, `shot.sh xr fps=1`, `audit.sh xr=1` (exit 0). No report file was written by these runs.
- A POST that fails: a development build made with `--env WEBPACK_SERVE` and served by the static server (so the page
  does POST and gets a 404) reported `"saved":false,"reason":"HTTP 404"` with `"ok":true`, and `shot.sh` FAILED the
  capture on `http 404 https://localhost:8098/__device-report`, as the capture guard should. (Scratch build removed.)
- Malformed requests to `https://localhost:8081/__device-report` (curl -k), none wrote a file: GET -> 405 `POST only`;
  POST `text/plain` -> 415; POST JSON type with body `{not json` -> 400 `body is not JSON`; POST `[1,2]` -> 400 `body
  must be a JSON object`; POST 300 KB with Content-Length -> 413; the same chunked -> 413; POST with `Origin:
  https://example.com` -> 403 `same origin only`; POST with `Host: evil.example:8081` -> 403 (dev server's own host
  check, which runs first); PUT -> 405; POST to `/__device-report/../../etc` -> 404. A valid curl POST with
  `"kind":"../../Etc/PASSWD curl-test"` was stored as `...-etcpasswdcurltes.json` inside the folder (sanitised name;
  that one test file was removed again).

Step 2 fixes (quest-render-engineer, 2026-12-03 14:55 +0800). Fixes for `docs/reviews/qa-2026-12-03-T-003.md` in
`src/dev/xr-info.js`, `fps-hud.js`, `boot.js`, `params.js`, `webpack.config.cjs`, `tools/device-report.sh`,
`tools/cdp-shot.js`, `tools/shot.sh` (comment), `.claude/skills/shots/SKILL.md`. Uncommitted; `src/index.js` untouched.
Everything below ran on the Mac in headless Chrome with the IWER emulator, on the final code. NOTHING was run on a
Quest: every headset value is still unread, and the emulator's frame times are not results. Scenario drivers and
their outputs: `.claude/state/fix-T-003/` (git-ignored; `evidence/*.json|png|log`).

- `bash tools/check.sh` -> `PASS lint (0 warnings, 1 s)`, `PASS build (1 s, output .claude/state/check-dist)`,
  `GREEN in 2 s`.
- Major 1 (malformed POST killed the server). `kind` must be a string out of `xrinfo, fps, hello, sweep`; the whole
  middleware and its `data` / `end` / `error` handlers are inside try / catch.
  `curl -sk -X POST -H 'Content-Type: application/json' -d '{"kind":{"toString":"x"}}' https://localhost:8081/__device-report`
  -> `{"ok":false,"error":"kind must be one of xrinfo, fps, hello, sweep"}`, HTTP 400; `bash tools/dev.sh status` ->
  `up`. Same answer for kind `"../../x"`, missing, `7`, `["xrinfo"]`, `"__proto__"`. Still as before: `{not json` 400,
  `[1,2]` and `null` 400, GET and PUT 405, `text/plain` 415, bad `Host` 403 (`Invalid Host header`), 300 KB 413 (with
  Content-Length and chunked). 20,000 nested arrays -> 500 `could not store the report: Maximum call stack size
  exceeded`, server `up`. None of these wrote a file.
- Minor 10. Origin is compared as scheme + host + port: `https://evil.example`, `http://localhost:8081`,
  `https://localhost:8082` and `null` -> 403 `same origin only`; `https://localhost:8081` -> 200. Every refusal is one
  log line, e.g. `[device-report] refused 413 "larger than 262144 bytes" (POST from 127.0.0.1, origin none)` (at most 300
  per server run). After a refusal at most 1 MiB or 3 s of the rest is read, then the socket is destroyed: a client that
  kept sending 64 MiB after the 413 was cut `after 1.0 MiB sent, 0.01 s`; a body that stalls gets `408` `no complete body
  within 15 s` after 15.0 s. `setupMiddlewares` throws when `host-header-check` is not in the list (run with a renamed
  entry: the Error names webpack.config.cjs). `Connection: close` is NOT sent on a refusal: with it Node closed the
  socket before curl had the body in and curl reported HTTP 000.
- Minor 8, cap. At 500 files the oldest files that say `"emulator": true` are rotated out; others are never deleted.
  Real middleware on a scratch folder holding 500 files, 3 of them emulator reports
  (`.claude/state/fix-T-003/mw-harness.js`, log in `evidence/mw-harness.log`): three POSTs -> 200 each with
  `[device-report] rotated out 20261201-000000-xrinfo.json (oldest emulator report; the folder holds 500 files at most)`,
  the fourth -> 507 `500 files in .claude/state/device-reports and none is an emulator report: clear the folder on the Mac`.
- Major 2 (the window measured the controller models loading). Window 1 opens when both controller models are in the
  scene plus 1000 ms, at the latest 6000 ms after the session start; the report has `timing.settle` and two windows
  (`timing.windows[0|1]`, report sent as `sequence` 1 and again about 10 s later as `sequence` 2 with both).
  `bash tools/shot.sh xr xrinfo=1` -> `OK .shots/cur-xr-xrinfo_1.png (18 s ...)`; `[SHOT_READY]` has
  `"phase":"done"`, `"reports":{"submitted":2,"saved":["20261203-064749-xrinfo.json","20261203-064802-xrinfo.json"],
  "retrying":false}`, `"settle":{"ms":1054,"controllerModelsLoaded":true,"modelsLoadedMs":42,"timedOut":false}`,
  `"windows":[{"index":1,...,"windowMs":3000.3,"flags":[],"coveredMs":3000.1,"frames":180,"meanMs":16.67,"maxMs":19.3,...},
  {"index":2,...,"windowMs":3014.7,"flags":[],"coveredMs":3014.7,"frames":181,"maxMs":18.3,...}]`,
  `"panel":{"fits":true,"rows":20,"textDeg":1.4,"smallestRowDeg":1.4}`, `"hello":{"saved":true,...}`. PNG read: amber
  title "XR INFO - EMULATOR, not a headset", green "report 2 of 2 saved: 06:48:02 UTC", then GPU (2 rows), rate, layer,
  `eye 1280x800 + 0x800, 9.1 px/deg`, `depth offered n/a, ignDepth true`, MSAA, `foveation layer ?, asked 1; highp`,
  three capability rows, `settle 1.1 s, models at 0.0 s`, `w1 16.7 p95 17.6 max 19.3, miss 88`,
  `w2 16.7 p95 17.6 max 18.3, miss 87`, `frames 180+181, calls 38; times ms`, E-R3-01 (2 rows); every row ends inside
  the panel. With 60 ms added to every request (CDP, `QA_LATENCY=60`, `s-models.js`): models at +303 / +370 ms, settle
  1363 ms, window 1 from +1363 to +4365 ms, flags `[]`, window max 36.4 ms at a 33.3 ms emulator frame (headless Chrome
  ran at 30 Hz in that run), and no frame longer than 1.5 medians inside the window; an earlier run of the same scenario
  at 60 Hz recorded the model-load frames (66 ms at +359, 48 ms at +409) before the window opened at +1376. With no
  added latency: `74 ms at +164 (before window 1)`, window from +1095. Model requests blocked (`QA_NOMODELS=1`): panel
  `settle TIMED OUT 6.0 s, models not seen`, `timing.settle.timedOut true`, window 1 from +6009 ms.
  `?fps=1`: its statistics start at the same settle (`timing.includesSessionStart: false`, `timing.settle`, `windowMs`,
  `coveredMs`, `flags` in each report).
- Major 3 (an exception froze the session). The per-frame hooks run through `guardHook` (first throw: logged, hook
  switched off, error report posted), listeners and timers through `guarded`, every promise has a `.catch`, the report
  is POSTed before the panel is drawn. Fault injection through CDP (`s-throw.js`): `QA_FAULT=draw` (fillText throws while
  the panel is drawn) -> 60 frames per second early and in the last second, `presenting true`, files on the Mac: error
  report `collectionErrors ["panel draw: QA fault: fillText threw while the xrinfo panel was drawn"]`, `sequence 1`, and
  `sequence 2` with both windows; `QA_FAULT=hook` (performance.now throws inside the dev chunk) -> 60 / 60 frames per
  second, `presenting true`, error report `["frame hook: QA fault: performance.now threw inside the dev chunk"]`, panel
  "XR INFO - read-out FAILED / an error report was sent to the Mac". (Faults in a collector and in the visibility
  listener were run before the last two small edits of xr-info.js and survived the same way.)
- Minor 4 (`s-fail.js`, the reply forged by CDP). 507 -> panel `report 1 of 2 NOT saved: HTTP 507: 500 files in
  .claude/state/device-reports and none is an emulator report: clear the folder on the Mac`, tries at +4.8, +6.8, +8.8 s
  (then every 10 s); 403 -> one try, `NOT saved: HTTP 403: same origin only; reload the page to try again`; connection
  refused, then page reload -> `Mac link OK (hello saved 06:50:06 UTC); report kept from the last ...`, file
  `20261203-065006-xrinfo.json: xrinfo #1 RESENT (...)` on the Mac, sessionStorage `[]` afterwards.
- Minor 5 (`s-session.js`). The XR frame series is collected one frame after the window closes. Frames paused 4 s
  inside window 1 -> `windowMs 5136.4`, `coveredMs 5136.3`, xr max 4004.1, flags `GAP: one interval of 4004.1 ms ...`
  and `LONG: ...`, panel `w1 GAP max 4004, 5.1 of 5.1 s`. Session hidden inside window 1 -> `restarts ["hidden 1118 ms
  into the window"]`, `visibilityChanges ["hidden at 2195 ms","visible at 4696 ms"]`, window reopened at +5696 ms, flags
  `[]`. The `MISMATCH` flag was NOT exercised (nothing in the emulator makes the two disagree).
- Minor 6 and 7 (`s-stereo.js`, `s-proj.js`). Emulator mono: `eye 1280x800 + 0x800`; stereo: `eye 640x800 x2` on the
  panel and `eye 640x800 x2 | layer 1280x800` in the fps read-out. Fake WebXR Layers whose layer clamps foveation to
  0.5: `foveation layer 0.5, asked 1; highp`; layer value null or a throwing getter: `foveation layer ?, asked 1; highp`,
  `collectionErrors []`.
- Minor 8 and 9, the tool. Review's forged POST with `"emulator": false` plus LF, CR, ESC, U+2028, U+202E and NUL in
  its strings, against the real dev server: `bash tools/device-report.sh` -> first line `XRINFO report - UNRECOGNISED
  (not produced by the read-out): missing schema, source, collectedAt, session, timing, predictions, unavailable,
  collectionErrors`, `received ... from 127.0.0.1 (this Mac)`; control / format / line-separator characters in the whole
  output: 0; lines starting with `XRINFO report`: 1 (the forged file was removed again). On a scratch copy of the tool
  with crafted files: `views.list` = `[null, {...}, 7]` -> `2 views: (not a view: null) | left 1280 x 800 at 0,0 |
  (not a view: 7)`, exit 0; two files of the same second -> the `-2` file is the newest; two corrupt newest files -> two
  `WARNING: ... is not readable JSON (...) - skipped, showing the next newest` lines, then the next report; an emulator
  report newer than a headset report -> `NOTE: 1 headset (DEVICE) report older than this one, ... - show it with
  --device`, and `--device` shows it (`from 192.168.2.40 (another device on the network)`); `--all` columns aligned
  with `UNREADABLE` / `UNRECOGNISED` labels; `--all --json` -> exit 2. On the real folder: `--device` -> `no headset
  (DEVICE) report in .claude/state/device-reports/` (exit 1), `--kind hello` -> `HELLO report - EMULATOR (IWER) ...`.
- Minor 11. Page loaded with `?xrinfo=1`, VR never entered: 1 POST (`hello`), page text `Mac link OK (hello saved ...)`.
- Per-frame allocations (sampling heap profiler, 64-byte interval, `s-alloc.js`): bytes attributed to `dev.chunk.js`
  while settling, in window 1, between the windows, in window 2 and after the report: 0 in each.
- `tools/cdp-shot.js`: a page that never produces an animation frame -> exit 0 after 3 s with the driver note `the page
  produced no animation frame within 3000 ms before the capture`; a page whose main thread is stuck -> exit 4 after
  11 s; the lock is released in both.
- Unchanged for a student: `bash tools/shot.sh xr fps=1` -> OK (`"fps":{"lines":["FPS 60 | avg 16.7 | max 17.5 ms",
  "rate 90 of 72/80/90/120","eye 1280x800 + 0x800 | layer 1280x800"],"fits":true}`); `shot.sh plain` OK; `shot.sh seat`
  OK; `bash tools/audit.sh` -> `all 6 assertions pass`; `bash tools/audit.sh xr=1` -> `all 7 assertions pass`.
- Production build (`npm run build:prod -- --output-path .claude/state/fix-T-003/prod`), bytes: index.bundle.js 612,081
  (unchanged to the byte), dev.chunk.js 54,895 (was 42,198; loaded only with a dev URL parameter), emulator.chunk.js
  73,322 (unchanged). `grep -c "__device-report"` = 0 in each of the three; `fetch(` occurs 0 times in dev.chunk.js.
- Changed behaviour to know: `shot.sh xr xrinfo=1` now takes about 18 s and leaves 1 hello + 2 xrinfo files; the panel
  is 0.64 x 0.625 m; on the headset the owner keeps it on for about 20 s (until "report 2 of 2 saved"); the Mac side is
  `bash tools/device-report.sh --device`. Reports are schema 2 (`timing.settle`, `timing.windows`, `sequence`).
- Not fixed, by instruction or as not worth it here: O3 (three r165 logs "Render-to-texture extension was disabled"
  every frame on the blit path - left alone, the read-out only counts the warning), O6 (a second session in one page
  load shows the first session's numbers), O7 (the emulator's `missed` count is noise at 60 Hz against a 90 Hz period).

Headset run, 2026-12-03 15:29-15:34 +0800 (owner; DC-014 and DC-016): the read-out worked end to end on the real device -
hello, both timing windows, "report 2 of 2 saved", six fps reports. Ten of twelve E-R3-01 predictions PASS, number 11
fails in the good direction, number 12 is unread. Numbers: `docs/agent/DEVICE_CHECKS.md`, "Results log". The page was the
working tree of that moment (e4b1b6b + the uncommitted start of the sweep build).

Step 4 sweep (quest-render-engineer, second instance, 2026-12-03 15:54-16:20 +0800; the first instance was cut off by a
usage limit, its work was continued, not restarted). EMULATOR ONLY (IWER in headless Chrome, Apple M2 Pro): every number
below proves the mechanics, none is a headset result; the frame-time verdicts (HOLDS / FAILS line 2) are desktop noise
around 1.10 x 16.6 ms. Evidence copies (git-ignored scratch): `.claude/state/sweep-T-003/evidence/`.

- Built: `src/dev/sweep.js` (stages G.2, report G.3, C5 viewport-scale wrapper, controller warm-up, `fault=` guard test),
  `src/dev/probes.js` (`cpu`, `boot`, `memory`, `contextLost` blocks), `src/dev/params.js` (keys `dev run k rate scale
  only secs fault`; the session button is hidden until the sweep is compiled), `src/dev/boot.js`, `src/dev/fps-hud.js`,
  `src/dev/xr-info.js` (ring 4,096; shared snapshot), `tools/device-report.sh --kind sweep`, `tools/shot.sh`, the
  shots skill. Nothing outside `src/dev/` and `tools/` changed.
- Applied spec changes: run 2 has 13 stages with C5; near tier (and the E / F near cells) on an `alphaToCoverage` material
  from boot with alpha = smoothstep( 0.75, 1.0, distance to the live head ); table packed `vec4[ 16 ]`; `aa=0` removed;
  warm-up compiles the controller-ray and controller-model programs (and draws off-view shell meshes once). Programs
  15 at ready = 15 at the first stage = 15 in every stage (`programsChanged` false everywhere; before the controller
  warm-up the emulator went 11 -> 12 in the session).
- `bash tools/check.sh` -> GREEN; `prettier --check src/dev/*.js` clean. Production build (scratch
  `.claude/state/prod-dist-t4`): index.bundle.js 612,337 B (+256 B, params.js), dev.chunk.js 93,907 B, emulator.chunk.js
  73,322 B; `grep -c "__device-report"` = 0 in all three.
- `bash tools/shot.sh xr dev=sweep only=tiers` -> OK (53 s), report 3 of 3 saved, `complete: true`; PNG read: cockpit
  floor, launch panel, both controller rays, sweep panel "DONE: 3 stages".
- Full run 1 (225 s) and run 2 (224 s), 13 of 13 stages each, `complete: true`, printed by `device-report.sh --kind
  sweep` with the pairing and every G.4 line (T_knee, tier, k_max, c_draw, c_hero, S1-07 form, C5, bound-by, drift).
  `render.triangles` per frame equals the arithmetic to the triangle: 69,144 (shell 19,464 + wall 2 x 24,840) + 2 x
  ( n_near x 288 + n_mid x 80 + n_far x 12 ), e.g. A3 414,744, A5 609,432, A7 846,744, A9 1,365,144; D1 / D2 +200 / +400
  calls; E1 / E2 +172,800 / +576,000; F1 358,056, F2 194,024. Spec form "74 k + 432 k x k": the shell here is 69 k.
- C5 in the emulator: IWER's `XRWebGLLayer.getViewport` ignores the request (read back 1280 x 800, expected 1024 x 640):
  reported "did NOT take effect", as designed. `rate=72` -> "honoured, frameRate 90 -> 72"; `scale=1.1` is passed but
  IWER keeps the layer at 1280 x 800 (only the headset can show it).
- Fault injection `xr dev=sweep only=tiers secs=2 fault=A5`: the hook threw at A5, the sweep went to "failed", an
  error report (`kind sweep`, `error: true`, stage A5) reached the Mac, 39 frames were rendered after the failure with
  the session still presenting; panel "SWEEP run 1 FAILED / an error report was sent to the Mac" (PNG read).
- Unchanged for the rest: `shot.sh plain`, `seat`, `xr`, `xr xrinfo=1`, `xr fps=1` OK; `audit.sh` 6 of 6, `audit.sh xr=1`
  7 of 7.
- Owner URLs (pending, DC to be queued by the main session): `https://<IP>:8081/?dev=sweep` (about 3.8 min in VR, look
  at the floor mark when the panel shows the arrow), then `https://<IP>:8081/?dev=sweep&run=2` (about 3.7 min); on the
  Mac `bash tools/device-report.sh --kind sweep`.

## Notes for the next agent

- Reports under `.claude/state/device-reports/` are local scratch; copy the numbers that matter into PERF_BUDGET.md and
  DEVICE_CHECKS.md. They may contain the headset's GPU string and user-agent: do not publish them elsewhere.
- When the page POSTs (step 1 decision): only when the build-time constant `__DEVICE_REPORT__` is true, and
  webpack.config.cjs sets it from `env.WEBPACK_SERVE`, which webpack-cli defines only for `webpack serve` (tools/dev.sh).
  So exactly the bundles compiled by the server that owns the route contain the POST; the production build and the
  check build have it compiled out and say "report NOT saved: no report endpoint in this build". `__DEV__` was not used
  because a development build served statically (check-dist, a static copy of dist/) is `__DEV__` true and has no
  route: its 404 would fail `tools/shot.sh`. A run-time probe was not used because the probe itself would be the 404.
  Side effect worth knowing: `webpack serve --mode production` also has the route and the POST (a production-mode bundle
  can be measured on the headset from the dev server); nothing released is built that way.
- The page-side code is all in the dev chunk (src/dev/xr-info.js: `postDeviceReport`, `createFrameSampler`,
  `startXrInfo`); fps-hud.js imports from xr-info.js as well (eight names since the step 2 fixes). The URL is relative (`__device-report`), checked to be same-origin,
  `redirect: 'error'`, 5 s timeout. The server refuses a foreign `Origin` and anything but `application/json`.
- The server never deletes reports; at 500 files it answers 507 and the panel says so. Clear the folder by hand.
- The read-out reads three.js r165 private render-target properties (`__useRenderToTexture`,
  `__webglMultisampledFramebuffer`, ...) as a cross-check of the derived MSAA path (`msaa.agreesWithThreeInternals`).
  A three.js upgrade must re-read WebGLRenderer.setRenderTargetTextures and WebGLTextures.useMultisampledRTT.
- Read from r165 source while building this, NOT measured: `setRenderTargetTextures` runs every XR frame
  (WebXRManager.js 722-725), so if the Quest hands three.js a depth texture, the "Render-to-texture extension was
  disabled" `console.warn` fires every frame, not once. `msaa.inputs.disabledWarningCount` will show it (about one per
  frame since the session started); that would be a per-frame cost of its own to remove.
- Not implemented from E-R3-01: prediction 12 (OVR Metrics overlay: eye-buffer size and "App GPU time" - the owner reads
  the overlay or exports its CSV; the report gives the numbers to compare with); the maximum framebuffer size and the
  tab's texture-memory ceiling (R3 open questions) - reading them needs allocations or a changed session, and this
  read-out changes nothing; GPU time (only the presence of the timer-query extension is reported).
- Known limits of the panel: at the app's foveation of 1.0 its edges (17 degrees off axis) may be soft on the headset -
  the file is the result, the panel is the backup; with `audit=1` the panel is not a blocker (it is under `Player`).
- `window.xrdevice` present = emulator. An emulator report says 60 Hz frames against a nominal 90 Hz session, so its
  `missed` count is large and meaningless.
- URL for the owner (dev server running, same Wi-Fi): `https://192.168.2.15:8081/?xrinfo=1` (address from
  `bash tools/dev.sh status`), accept the certificate warning, press the VR button, wait about 20 s until the panel
  shows "report 2 of 2 saved". Then on the Mac: `bash tools/device-report.sh --device`. For the frame-time lines over a longer run:
  `https://192.168.2.15:8081/?fps=1`, stay in VR for 45 s (reports at 10 s and 40 s), `bash tools/device-report.sh
  --kind fps`. Use the two separately: the fps read-out uploads its canvas twice per second, which would sit inside the
  3-second window of the xrinfo timing.
