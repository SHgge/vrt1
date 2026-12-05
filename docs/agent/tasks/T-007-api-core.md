# T-007 Wave B1 API note: src/core (xr-interaction-engineer)

For the lesson-designer (Wave B2), the artist, the sim and the sound designer. Rules: UI_RULES UI-18, UI-19, part L
(UI-120..UI-127); docs/reviews/xr-2026-12-05-U01-room-layout.md; D-020, D-024, D-026. Dev scene: `?dev=u01-core`
(src/dev/scene-u01-core.js). Input everywhere: aim + press only (either ray or the mouse); no grab, no hold, no hand
tracking, no thumbstick. Haptics go through the interaction system (hover tick 0.2 / 15 ms, press 0.6 / 50 ms) and
src/core/haptics.js (`complete` double pulse after a build placement).

## Files

| File | What |
|---|---|
| `src/core/room-stations.js` | THE station table (below): `STATION_TABLE`, `STATION_SETS`, `stationRows`, `STATION_FACE`, `stationMm` |
| `src/core/room-layout.js` | The layout numbers of part L in code: `ROOM_TARGET_BAND`, `MODEL_BAND`, `STATIONS`, `LENS`, `HEARTS`, `HEART_PAD`, `KIT`, `ROOM_FURNITURE`; helpers `roomPoint(yaw, elev, D)`, `cutFacePoint(yaw, elev)`, `faceEye(obj)`, `spanAt(deg, p)`, `targetBandRow(id, mesh, rect)`, `rowGapDeg(a, b)` (audits) |
| `src/core/room-marks.js` | World-anchored marks (UI-122): rings, corner brackets, outlines, chosen mark, `hitPlane` (draws nothing, catches the ray) |
| `src/core/room-transit.js` | Room <-> capsule world fades |
| `src/core/magnifier.js` | 5 stations, the barrel lens open / close, `getMagnifierStation()` |
| `src/core/heart-controls.js` | Heart select (still proxies, brackets), the 2 x 2 pad `Cockpit_HeartPad`, `getSelectedHeart()` |
| `src/core/build-kit.js` | Build the model (S5-05): bins, the one drop zone, one-press (D-024) or choose-place (UI-126) |
| `src/core/room-placeholders.js` | STAND-INS with the right names, sizes and places (`Room_*`, `Model_*`, `Heart_*`, `userData.placeholder`), and the stand-in barrel lens. Replace by passing the real objects / hooks; nothing in the controllers needs them |

Frame: every room position is in the SEAT FRAME (E = (0, 1.20, 0), -Z forward). Parent the controllers' groups to the
room root (placed with the world by UI-02); the pad goes on the cockpit (`padParent`).

## THE station table (one source for core, sim and art)

`src/core/room-stations.js` (pure data, no imports: src/sim/params.js and src/bio may import it without a cycle).
Wave B2: src/sim (`MODEL_STATIONS`) and src/bio (`CUTAWAY_LAYOUT.stations`) IMPORT `STATION_TABLE` / `STATION_SETS`
from this file and drop their own lists.

Model frame (shared): origin at the cut-face centre = seat point (0, 1.2 + 1.55 tan 3 deg = 1.2812, -1.55); +x = flow
(to the student's right); +y up; +z towards the student. A station is the point (x, 0, 0): the middle of the open
channel's height at x. 40x: 1 mm of artery = 0.04 m.

| key | n (`Model_Cutaway_Station_<n>`) | yaw from E | x (m, model frame) | artery mm from face centre | Shows |
|---|---|---|---|---|---|
| upstream | 1 | -9 | -0.2455 | -6.14 | healthy wall upstream |
| cap | 2 | -4.5 | -0.1220 | -3.05 | the shoulder: the cap over the core beside a row of red cells (S2-11) |
| throat | 3 | 0 | 0 | 0 | the throat, fastest flow |
| clot | 3 | -2.25 | -0.0609 | -1.52 | the clot at the crack (blocked states; replaces cap and throat) |
| after | 4 | +4.5 | +0.1220 | +3.05 | just after the narrowing; the slow turning back in the lens only (D-020 (2)) |
| downstream | 5 | +9 | +0.2455 | +6.14 | downstream wall |

Sets offered together (`STATION_SETS`, `stationRows(set)`): `open` = upstream, cap, throat, after, downstream (every
state with an open channel); `blocked` = upstream, clot, after, downstream. Why the x are fixed: each station is a
3.5 x 3.5 degree target with >= 1 degree to the next (UI-124, RU-11), so stations offered together must be >= 4.5
degrees apart from E (0.122 m at the face) inside the model's +-11 degrees. Differences to resolve in B2:
- SIM (`MODEL_STATIONS`, xi from the plaque start; xi = (x - MODEL_PLAQUE_X0) / MODEL_M_PER_MM = x / 0.04 + 4.5):
  upstream -1.5 -> -1.64; cap 2.07 -> 1.45; throat 4 -> 4.5; after 6.5 -> 7.55; downstream 11 -> 10.64; clot 3.2 ->
  2.98 (inside clotXi 1.4-5.6). The sim must draw each named spot AT the table's x (the cap present at xi 1.45 at
  ages 45-65; the separated zone reaching xi 7.55 for the eddy). If the anatomy cannot, tell xr: an x moves only
  inside the spacing rule (and the cap and throat can then not be offered together).
- ART (`CUTAWAY_LAYOUT.stations` [-0.245, -0.12, -0.02, 0.1, 0.25]): use the table's x; anchors
  `Model_Station_<i>` at (x, channel middle, 0); the lens back patch per key (wall: upstream / downstream / throat /
  after; section: cap; fibrin + platelets: clot).
- LESSON: S0-09 `magnifier_open(Model_Cutaway_Station_1)` = event `lens-open` with `n === 1` (key upstream); S2-11's
  "cap station" = key `cap` (n 2); the blocked states call `magnifier.setStations(stationRows('blocked'))`.

## Room <-> capsule (`createRoomTransit`)

```js
const transit = createRoomTransit({
  scene,                                   // the one fog: applyEnvironment(scene, 'room' | 'inside') at the swap
  room: { root: roomRoot, restore: (state) => { /* model state, heart states, bench, gauges */ } },
  insides: { 1: { root: world1.root, enter: (opts) => {} }, 2: {...}, 3: {...} },
  onEnvironment: (where, info) => { /* optional: src/bio BIO_SHARED light preset only */ },
  onEvent: (e) => {},   // transit-start | swap | arrived | settled  { from, to, state? }
});
await transit.fadeToInside(2, opts);          // one world fade; swap at fade 1
await transit.fadeToRoom({ model: 'today', patient: 'blocked', bench: 'exhibit' }); // result state
transit.onRoomRestore((state) => { magnifier.reset(); hearts.reset(); kit.show(false); }); // state null on the way out
transit.roomReady();        // room shown, no fade, 1.0 s hold over -> pass as `isReady` to every room controller
await transit.whenRoomSettled();
transit.where;              // 'room' | scene number
```

- ONE world fade per change (src/core/fade.js `startWorldFade`; out 0.35, hold >= 0.1, in 0.35). The cockpit, caption,
  strip, flank, monitor, slots, pad and control bar are not touched; they must stay `fog: false` (rest frame). The
  `state` object is free-form and only passed to `room.restore` and the restore hooks.
- Calls are queued; a call while a fade runs waits; fade STARTS are kept >= 1.5 s apart (UI-84).
- The restore hooks run under the complete fade BEFORE `room.restore`; they also run (with `null`) on the way out, so
  nothing of the room (lens, selection, stairs ramp) survives unseen.
- Render ruling B1 (1373dbe, T-007-api-render.md): in the swap frame the transit calls src/render/environment.js
  `applyEnvironment(scene, 'room' | 'inside')` (fog colour / near / far, clear colour, foveation; render holds it until
  the view is covered). `onEnvironment` runs after it in the same frame, for the BIO_SHARED preset only; never the stock
  lights or the exposure (rule R-L). Every transit fade uses Glass Calm (`ENVIRONMENTS.*.fadeColor`) through the new
  `color` option of `startWorldFade` (fades that stay inside keep Blood Haze, the default).
- Scene 0 -> 1 is S0-06's dial descent (the existing scene0 code); use `fadeToInside` for the other entries and
  `fadeToRoom` for every return, the Scene 5 bench (`{ bench: 'build' }`) and any model state change that must happen
  under a fade. C1-01 swaps behind the calm glass (existing code): set `transit` consistent by calling the restore
  hooks yourself there, or call `fadeToRoom` after it (the glass is opaque, so the fade is invisible).

## Magnifier (`createMagnifier`)

```js
const magnifier = createMagnifier({ interactions, parent: roomRoot, lens: artLens /* optional */,
  stations /* optional, default STATIONS.list */, isReady: transit.roomReady, onEvent });
magnifier.setEnabled(true);           // offered in this step (free tool or the step's tool); false hides the stations
magnifier.setMarked('upstream');      // S0-09: the marked station (ring shown, 0.5 Hz)
magnifier.setStations(stationRows('blocked')); // per model state (src/core/room-stations.js)
magnifier.close('step');              // when the step completes (S0-09 S-11)
magnifier.open('cap');                // skip path
magnifier.station; magnifier.isOpen; magnifier.reveal; magnifier.content; magnifier.lensFrame();
getMagnifierStation();                // module level: key or null (sound)
```

- Events: `station-hover {key, on}`, `lens-open {station, n, source}`, `lens-close {station, cause: press | step |
  lesson | fade | reset}`, `lens-closed {station}` (the fade-out finished), `lens-hidden {on}` (calm / fade).
- Stations: the table above; `Model_Cutaway_Station_<n>`, 3.5 x 3.5 degrees, on the cut face (D 1.55). `lens-open`
  carries `{ station: key, n, x }`; `lensFrame().stationX` the model-frame x.
- Lens: 12 degrees outer at D 1.40 (0.294 m), picture 11 degrees (0.270 m), centre elevation +3.5, yaw = station's
  clamped to +-5 (a tick on the rim points at a clamped station). Opens / closes in place over 0.2 s as a VISIBILITY
  CUT at the middle of the ramp (render B1.3 item 6: no blended fade, no program-key change): the magnifier sets the
  lens root's `visible`; the art's optional `userData.setReveal(t)` hears the ramp (e.g. the miniature's counts). A press on the lens (12 x 12 degree hit area, only while open) closes it. Stations are
  inert while it is open. Any world fade closes it before its first frame; a calm state hides it (`setReveal(0)`) and
  "continue" shows it open again.
- ART object contract (`lens` option): local frame rim plane at z = 0 facing +Z (E), barrel along -Z (depth <= 0.12 m);
  optional `userData.setReveal(t)`, `userData.content` (the group the sim fills) and `userData.update(delta)`.
- `magnifier.setRoomState(budgetId)` with the model state (PERF_BUDGET D.6 ids): in `LENS_NEVER_IN` (`M-stent`,
  `R5-build`) the lens is closed at once and not offered (stations hidden, `open` refused) until another state is set.
- SIM: put the lens population in `magnifier.content` (it follows the lens) or read `lensFrame()` at `lens-open`;
  show it only while `magnifier.reveal === 1`; `lens-open.station` says which prepared view (the eddy only at
  'after', D-020 (2)). SOUND: `getMagnifierStation()`.
- STRIP (lesson): while open show the lens values (UI-121); NOTE.note.3 while `station === 'after'`.

## Heart controls (`createHeartControls`)

```js
const hearts = createHeartControls({ interactions, parent: roomRoot, padParent: cockpit, side: writingSide,
  labelSets: 1, isReady: transit.roomReady, onEvent,
  hooks: { setSelected, setLabels: (key, set) => {}, setSupply: (level) => {}, setStairs: (level, on) => {},
           setCrossCut: (key, t) => {} } });
hearts.show(true);                                   // pad + heart targets (room steps that offer them)
hearts.setOffered({ stairs: false });                // S0-07: stairs dimmed until P0h is made
hearts.setHinted('stairs');                          // hint 2 pulse on a pad target
hearts.select('patient'); hearts.press('supply');    // skip paths
hearts.selected; hearts.stairsLevel; hearts.supplyLevel; getSelectedHeart();
```

- Ids (step conditions): hearts `Model_Heart_Healthy`, `Model_Heart_Patient` (proxy meshes `<id>_Proxy`); pad
  targets `UI_Heart_Labels`, `UI_Heart_Supply`, `UI_Heart_Stairs`, `UI_Heart_CrossCut` on `Cockpit_HeartPad` (zone S).
- Events: `heart-hover {key, on}`, `select {key, source}` (every press), `pad-press {id}`, `labels {key, set}`,
  `supply {on}`, `stairs {on}`, `stairs-settled {on}`, `crosscut {key, on}`.
- Proxies: still planes of the band rectangle (8 x 12 degrees), 0.13 m in front of each heart centre; brackets thin
  (hover) / thick + mark (selected). Labels and cross-cut are dimmed until a heart is selected; labels follow the
  selection; cross-cut is kept per heart. Supply level ramps 0.4 s; cross-cut value 0.3 s; stairs level 0 -> 1 over
  6.9 s (about 8 beats at 70), back over 7.2 s (12 at 100) on a run clock (restarts from its first frame after a calm
  view, UI-22). The SIM's cycle driver reads `hearts.stairsLevel` (rate = 70 + 30 x level) or follows `setStairs`;
  one driver for both hearts and the monitor.
- `reset()` = everything off at once (call it from `transit.onRoomRestore`). The S4-10 condition `select(
  UI_Heart_CrossCut) && select(UI_Heart_CrossCut)` = two `crosscut` events.

## Build the model (`createBuildKit`)

```js
const kit = createBuildKit({ interactions, parent: roomRoot, mode: 'one-press' /* D-024; or 'choose-place' */,
  bins /* DEFAULT_BINS */, order /* BUILD_ORDER */, zones /* DEFAULT_ZONES */, runSeconds: 3,
  hooks: { showPiece: (key, t) => {}, playStep: (step, key, t, seconds) => {}, setChosen, resetPieces },
  isReady: transit.roomReady, onEvent });
kit.start();          // after transit.fadeToRoom({ bench: 'build' }) (under the fade: hearts to the back shelf)
kit.skipStep();       // "Skip step": places the step's piece and plays it
kit.finishAll(6);     // S5-05 skip: the remaining placements in about 6 s
kit.step; kit.done; kit.binCentre(key); kit.zoneCentre(step);
```

- Events: `bin-hover {key, on}` (caption line 3 = S5-05.name.N), `choose` / `unchoose {key}` (choose-place only),
  `place {step, key, skipped}`, `wrong {step, key, count}` (S5-05.fbw.1 / .h1.1), `dim {step, keys}` (after 2 wrong),
  `empty-press {step}` (choose-place: zone pressed with nothing chosen), `step-end {step, key}` (after the run, double
  pulse sent), `complete {placed}` (`build_complete == 5`).
- Bins `Room_KitBin_<key>` (keys cholesterol, white, platelets, fibrin, red, wall), 8 x 3.3 degrees at D 1.80 in two
  racks at yaw +-16.5; drop zone `Model_DropZone` 4.5 x 4.5 degrees on the cut face (one at a time; per step from
  `zones`). In one-press mode the zone is an outline only (where the piece will appear); the bin press is the act.
- The step completes ONLY by the placing press (bin press in one-press, zone press in choose-place) or by skip. Wrong
  pieces get the ordinary press tick only. Bins of placed pieces are dimmed and inert.
- ART: the bin bodies and the pieces are yours (`binCentre`, `zoneCentre` give the places); `showPiece(key, t)` is the
  0.2 s in-place appear (render R-K: a visibility cut at t = 0.5, or a dissolve by uniform; never an opacity / a
  `transparent` toggle), `playStep` the <= 3 s run.

## Age dial label spacing (`createAgeDial`, six marks of AGE_SCHEDULE_U01)

- The mark angles of the age dial come from `digitMarkAngles(labels, ringRadiusM)` (exported by
  src/core/time-dials.js): the marks are spread evenly over the smallest half-angle from +-110 degrees up (0.5-degree
  steps, at most +-165) at which every two digit labels keep >= 8 px (0.25 degree) between their ink boxes and the
  next-mark ring keeps >= 2 px from every other label. Digits stay at BODY 1.6 degrees (UI-30, C.2a budget 7); they
  are never shrunk.
- Result: the five T-006 marks (15 25 35 45 52) stay at +-110 degrees (unchanged look: tightest label gap 9.5 px, ring
  gap 2.7 px); the six U01 marks (15 25 35 45 55 65) spread over +-130.5 degrees (label gap 14.6 px, ring gap 2.3 px;
  35 and 45 no longer touch). 3 to 6 two-digit marks fit; 7 or more throw at construction (a schedule change shows
  at boot, never as overlapping digits).
- The ink width assumed (0.58 em per digit, height 0.76 em) is Inter Medium measured in Chrome; when the face draws
  its digits it measures the real ink once and logs `[age dial] label ... is wider than the layout` if it is wider.
- The face is still drawn once at boot (dots) and once when the bundled font has loaded (digits): no per-frame
  canvas upload (UI-39).
- `DIAL_FACE` (src/core/dial.js) exports the face geometry a face drawer may lay out against: `canvasPx`,
  `markRadiusPx`, `metresPerPx`, `ringLineM`.
- UI-68 says 3 to 5 marks per dial; six age marks are outside that row (D-023 chose 15 -> 65 in five runs); an
  amendment of UI-68 is the main session's call. The angular budget 7 (at most 3.8 degrees per mark) still holds:
  each two-digit label is about 1.9 degrees wide.

## Rules every user must keep

- Room world targets carry `throughPanels: true` (new optional field of src/core/interactions.js targets): a panel hit
  where no button is (the caption's text) does not stop the ray to them, as for a scan (UI-63); a hand ray from the lap
  to a low bin or the drop zone crosses the caption. Panel BUTTONS still win.
- A world target that is not offered must be HIDDEN, not only disabled: the interaction system gives the ray to the
  NEAREST target plane whether or not it is enabled. The controllers do this (heart proxies hidden with `show(false)`,
  stations with `setEnabled(false)`, the lens hit area only while open, kit marks with `show(false)`).
- Never move any of these groups while they are visible (UI-14, UI-122); bench changes go through `fadeToRoom`.
- Two kits in one scene share names (the dev scene does it); look objects up inside `kit.group`.

## Verified (desktop and emulated XR, `?dev=u01-core only=demo`) and not verified

See the hand-back of T-007 Wave B1 (results, captures). Not verified anywhere but the headset: aim and press feel,
reach from the seat, legibility of the pad marks, the lens's comfort, haptics felt (DC-UI-22..DC-UI-27, DC-UI-29).
