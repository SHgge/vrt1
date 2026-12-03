---
name: shots
description: Headless-Chrome screenshots and scene audit for VR Artery Lab. Use whenever a change to anything that draws must be looked at or measured - before/after evidence for a task, checking a cockpit, cell or artery view from the student's seat, capturing the emulated-XR headset frame, counting draw calls and triangles, or running the audit assertions (named objects, panels unobstructed from every seated eye height, strings without emoji). Also when the owner says "screenshot", "зураг ав", "дэлгэцийн зураг", "харуул", "audit", "шалга". Desktop only - it never replaces the on-headset checks in docs/agent/DEVICE_CHECKS.md.
argument-hint: "[view | set:seat | set:cockpit | xr | all | audit] [key=value ...]"
allowed-tools: Bash(bash tools/shot.sh:*), Bash(bash tools/audit.sh:*), Bash(bash tools/dev.sh status:*), Read
---

# /shots - look at the scene, measure the scene

Two commands. Both start the dev server if it is down, run ONE headless Chrome at a time (lock in
`.claude/state/shot.lock`) with a throw-away profile and NO internet access, and write into `.shots/` (git-ignored,
pruned to the newest 240 files). `.shots/` is scratch: a capture that a task file cites as evidence must be published
with `bash tools/shot.sh --publish .shots/<name>.png docs/research/evidence/<T-id>/<name>.jpg`.

```
bash tools/shot.sh [--label <name>] <view | set:seat | set:cockpit | xr | all | plain> [key=value ...]
bash tools/audit.sh [--no-fail] [--json] [--save <file.json>] [xr=1] [key=value ...]
```

A screenshot is evidence only after you have READ the PNG with the Read tool and said what you see.
`OK` from the script means "rendered without console errors, without a request to another host (page or worker),
without a missing file (HTTP >= 400) and, in XR, with both controller models loaded" - not "looks right".

## Views (1280x800)

| Set | Views | What they show |
|---|---|---|
| seat | `seat` `seat-low` `seat-high` | the student's eye at 1.20 / 1.10 / 1.35 m looking forward (fov 80) |
| cockpit | `hero` `front` `side` `top` `console` | framed from the live bounding box of the named objects, so they follow model changes |
| - | `xr` | enters the emulated XR session (IWER, Quest 3 profile) through the page's real session button (`#VRButton`) and captures the headset frame; controllers, rays and the XR camera path run as on a headset |
| - | `plain` | the app with NO dev parameter: exactly what a student's browser loads |

Files: `.shots/<label>-<view>[-key_value...].png` plus `.log` (`<kind><TAB><text>` per console event).
`--label before` / `--label after` keeps two sets apart; the default label is `cur`.

## Parameters (`key=value` after the view; defined in `src/dev/params.js`)

| Parameter | Meaning |
|---|---|
| `part=<object name>` | frame any named object instead of a view: `part=Cockpit_Console`, later `part=Cell_...` |
| `az=<deg> el=<deg>` | view direction for `part=` or any box-framed view. `az=0` from behind the student (+Z), `90` from the student's right (+X), `180` from the front; `el=90` top-down |
| `fov=<deg>` | vertical field of view override (desktop views) |
| `eye=<m>` | eye height of the desktop camera and of the emulated headset (default 1.2) |
| `xr=1` | same as the `xr` view |
| `press=start` | dev driver presses the launch button like a student: in XR by aiming a controller and pulling the trigger, on desktop by a mouse click |
| `hand=left\|right` | which emulated controller presses (default right) |
| `clay=1` | one grey material on every lit mesh - judge form without colour |
| `tone=none\|aces\|agx\|neutral` `exposure=<n>` | renderer tone mapping (the app default is `none`) |
| `frames=<n>` | rendered frames to wait before the capture (default 30) |
| `audit=1` | also log the audit JSON (what `tools/audit.sh` uses) |
| `fps=1` | frame-time and XR-session read-out (for device checks; meaningless in headless Chrome). At page load it sends a `hello` report to the dev server (`[SHOT_READY]` gets `hello` with `saved`) |
| `xrinfo=1` | headset read-out E-R3-01 (use with `xr`; the capture takes about 20 s): GPU, limits, extensions, XR layer and views, MSAA resolve path on a panel; it waits for the controller models (+1 s, at most 6 s), measures frame intervals for 3 s, POSTs the report to the dev server, measures 3 s again 10 s later and POSTs the report with both windows (two `xrinfo` files plus one `hello` file per capture; `bash tools/device-report.sh` prints the newest, `--all` lists them, `--device` shows only headset reports). `[SHOT_READY]` gets `xrinfo` with `saved`, `settle`, `windows` (each with `flags`); in headless Chrome it says `emulator: true` - not a headset |
| `dev=sweep` | instance sweep E-R3-02 / E-R3-03 (use with `xr`; `docs/agent/PERF_BUDGET.md` G.2-G.4): placeholder cells in timed stages (2 s settle + 15 s measured), one cumulative `sweep` report to the dev server after every stage (`bash tools/device-report.sh --kind sweep`). Its own keys: `run=2`, `k=<n>`, `rate=<Hz>`, `only=tiers`, `scale=<s>`, `secs=<n>` (shorter stages: a test of the mechanics only), `fault=<stage id>` (throws once in the stage loop: the guard test; the session must keep rendering and an `error` report must arrive). The capture waits for the whole run: give `--timeout 330000` for run 1 or run 2 (13 stages each, 221 s plus the build and up to 30 s for the floor mark), `--timeout 90000` for `only=tiers` (51 s). `[SHOT_READY]` gets `sweep` with one line per stage, `kFail`, `kneeFound`, `kRef` and the saved report files. In the emulator the numbers prove the mechanics only |

Examples:

```
bash tools/shot.sh seat                                   # one view
bash tools/shot.sh --label before set:seat                # three eye heights, prefixed "before-"
bash tools/shot.sh xr press=start hand=left               # headset frame after a left-hand trigger press
bash tools/shot.sh xr eye=1.1                             # a small student
bash tools/shot.sh part=Cockpit_Frame az=200 el=10
bash tools/shot.sh hero clay=1
bash tools/shot.sh --publish .shots/cur-hero.png docs/research/evidence/T-0xx-hero.jpg   # 960 px JPEG
```

The same parameters work in a normal browser for interactive debugging, e.g. `https://localhost:8081/?view=hero`.

## Reading the result

Every capture prints `OK` or `FAIL` and one ready line:

```
[SHOT_READY] {"ok":true,"press":{"target":"start","launched":true,"hand":"left","hovered":true,"hapticPulses":1},
              "xr":{"presenting":true,"eye":[0,1.2,0],"inputSources":2,"hands":[...]},
              "render":{"calls":42,"triangles":21082},"memory":{"geometries":14,"textures":3},"programs":5}
```

- `render.calls` / `triangles` / `programs` are for THAT camera (frustum culling applies): compare the same view before and
  after, never two different views. In `xr` they include the controller models.
- `press.hapticPulses` counts requests to a stand-in actuator (the emulator has none). It proves the code path, not that a
  controller vibrates.
- `FAIL` + exit 1: a console error or uncaught exception, an EXTERNAL NETWORK REQUEST (everything must be bundled; Chrome runs
  with no internet, `SHOT_ONLINE=1` lifts it), no `[SHOT_READY]` within 45 s (`--timeout <ms>`), `ok:false` (unknown view /
  part / tone / press target, XR session did not start, press did not launch), or no PNG. The full log is next to the PNG.
- Known harmless console noise: warning `Could not find menu_pressed_min in the model` (in `xr`), and in `plain` on the
  development build `Multiple instances of Three.js` (from the emulator's DevUI; absent from the production build).

## Audit

`bash tools/audit.sh` prints scene totals, the named-object inventory (`Cockpit_*`, `UI_*`, `Artery_*`, `Cell_*` with meshes /
triangles / materials / world size in mm) and the assertions, and stores the full JSON in `.shots/audit.json`.
`xr=1` audits inside the emulated XR session. Exit 0 = all assertions pass, 1 = at least one failed, 3 = the audit did not run.

| Assertion | Checks |
|---|---|
| `named-objects` | the names other modules look up exist (`Player`, `Camera`, `Cockpit_*`, `UI_LaunchPanel`) |
| `controllers-in-rig` | ray and grip spaces of both hands are children of `Player` |
| `ui-unobstructed` | no scene mesh between a seated eye (1.10 / 1.20 / 1.35 m) and the centre or corners of any `UI_*` panel |
| `ui-within-view` | every `UI_*` panel centre within 35 degrees of straight ahead and 0.5-3 m from the seat |
| `no-emoji-in-strings` | `src/lesson/strings.js` holds only Cyrillic letters, digits, spaces and plain punctuation |

Lesson assertions (size ratios red cell : platelet : leukocyte, cell-free layer, platelet margination, cell-type ratios in
the visible volume, callout anchors, exit / skip visibility, no step completed without its action) are added to
`src/dev/audit.js` with the scenes they test; each cites its `docs/content/FACTS.md` row.

## Rules and limits

- Captures are deterministic: `Math.random` is seeded (`SHOT_SEED=1`). `SHOT_SEED=off` restores real randomness. Never compare
  a seeded with an unseeded capture.
- Chrome runs in REAL time through `tools/cdp-shot.js` (DevTools pipe). Do not go back to
  `chrome --screenshot --virtual-time-budget`: it renders only 5-9 frames.
- New views go in `VIEWS` in `src/dev/debug-views.js` AND the lists at the top of `tools/shot.sh`; new parameters go in
  `src/dev/params.js` AND `KNOWN_KEYS` in `tools/shot.sh`.
- Desktop and emulator captures do NOT prove: frame time on the Quest, thermal behaviour, stereo depth and scale, text
  legibility at headset resolution, MSAA / foveation artefacts, real controller input, haptics, comfort, audio. Queue those in
  `docs/agent/DEVICE_CHECKS.md` and report them as unverified.
