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
const magnifier = createMagnifier({ interactions, parent: roomRoot, lens: artLens /* REQUIRED (MJ-1) */,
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
- `lens` is REQUIRED since QA MJ-1 (D-035): `createMagnifier` throws without an Object3D and builds no stand-in, so
  `src/core/room-placeholders.js` is not in the student `boot-room` chunk. `magnifierLensSize()` (exported) returns
  `{ outerM, pictureM, depthM, distM }` for whoever builds a lens; only `src/dev/scene-u01-core.js` builds the stand-in
  (`createLens(magnifierLensSize())` from room-placeholders.js).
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
- Proxies: still planes of the band rectangle (8 x 12 degrees) at a horizontal 1.72 m (`HEARTS.markD`; D-034: in front
  of the upright heart's nearest point at about 1.83 m; was 0.13 m in front of the heart centre); brackets thin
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

## Wave C fix round (2026-12-05; QA 2264030 M-3, M-4, m-10, M-1 stand; bio c870582 M-1, M-2; D-031, D-033)

### What changed in the existing APIs (no call has to change)

- `src/core/room-marks.js` (QA M-3): every mark material is `markMaterial(color)` on `MARK_MATERIAL_PARAMS`
  (`fog: true, toneMapped: false, side: DoubleSide`) = the program key of the lesson's world lines
  (`Artery_TracerMaterial`, `Artery_P0OutlineMaterial`); every `hitPlane(...)` shares ONE material `HIT_MATERIAL`
  (`visible: false`, no colour / depth write) on the same key. The room adds no program for marks or hit proxies:
  programs 41 -> 39 (perf, below). Anyone building a room mark or hit proxy uses these two, never a fresh
  `MeshBasicMaterial` (u01-room.js's LAD planes already call `hitPlane`). Never `dispose()` `HIT_MATERIAL`.
- `magnifier.setStations(rows)` (QA M-4): every station row of the table (both `STATION_SETS`, plus the
  constructor's rows) is built ONCE at construction and never moved or removed; `setStations` switches the active
  entries (visibility, names, registered targets) and returns `true` when the set changed. It still closes an open
  lens at once, as before. Only the ACTIVE entries carry `Model_Cutaway_Station_<n>` / `_Hit` / `_Ring` and are
  registered targets; inactive ones are hidden and named `Model_CutawayIdle_Station_<key>_<n>`. LESSON
  (`u01-room.js:335`): calling it on every `setCut` is now harmless (no geometry, no leak), but it still closes an
  open lens on every call; call it only when the set changes (`open` <-> `blocked`) if the lens should stay open
  across age marks of the same set.
- `createBuildKit` (QA m-10): one drop-zone entry per distinct zone place is built once at construction, placed once
  and never moved; a step change hides the old entry and shows the next (no new mesh, no matrix change while
  visible). The active entry carries `Model_DropZone_Hit` / `Model_DropZone_Outline` (look them up inside
  `kit.group`); idle entries `Model_DropZone_Idle_<i>_*`. API unchanged.

### New: «Бодит цус» stand target (`createTrueBloodStand`, src/core/true-blood-stand.js; QA M-1, D-033 (3))

```js
const trueBlood = createTrueBloodStand({ interactions, parent: roomRoot, isReady: transit.roomReady,
  onEvent: (e) => { if (e.type === 'true-blood') { parts.cutaway.setTrueBlood(e.on); /* S0-09.fbr.1 while on */ } } });
trueBlood.show(true);        // S0-09 and every room step that offers it as a free tool; false elsewhere (hidden = no ray stops)
trueBlood.on;                // current state
trueBlood.set(true, 'lesson'); // skip / restore path (emits true-blood with cause 'lesson' if it changed)
trueBlood.setHinted(true);   // hint 2: the thin outline pulses (0.5 Hz)
trueBlood.reset();           // off at once under a fade (transit.onRoomRestore); emits only if it was on (cause 'reset')
trueBlood.update(delta);     // per frame (the hint pulse only)
```

- Events: `true-blood-hover {on}`, `true-blood {on, cause: 'press' | 'lesson' | 'reset', source}`. A press
  toggles; it completes nothing (UI-77: a free tool). Target id `Model_TrueBlood`, group `Model_TrueBloodStand`,
  hit `Model_TrueBlood_Hit` (QA `u01-true-size` finds it by id).
- Place (`TRUE_BLOOD_STAND`): a placard on the cutaway's top edge right of the end ring, yaw 8..11.5, elevation
  6.8..10.0, D 1.50; inside the UI-120 band, 1 degree from the patient heart's proxy, 2 degrees above station 5. The
  lens opened at a downstream station (yaw clamp +5) covers it; the S0-09 lens (upstream, left) does not.
- Face: the S1-07 symbol (3 x 3 overlapping red discs, two bright arterial reds) as geometry on an ink plate, no word
  (SCRIPT S1-07.btn.1 ruling); states: idle dim rim, hover thin cyan outline, ON thick cyan outline + chosen mark,
  hinted pulse. Inert in calm, in world fades and while hidden. The caption must name it before its first press
  (UI-43 / UI-68): lesson-designer's caption.

### New: per-beat gauges (`createHeartGauges`, src/core/heart-gauges.js; bio M-1, UI-125)

```js
const gauges = createHeartGauges({ parent: roomRoot /* , fullMl: 80, refMl: null, digits: { healthy: true, patient: false } */ });
gauges.setValue('healthy', cardiac.healthy.gauge.ml);   // every frame is fine: writes only on a visible change
gauges.setValue('patient', cardiac.patient.gauge.ml);
gauges.show(false);                 // build bench (bio M-1: not shown there)
gauges.setDigits('patient', false); // G-172: digits on the healthy heart only (the default)
gauges.setReference(70);            // optional dim tick across both bars (null: none; default none)
gauges.reset();                     // empty bars, no digits (under a fade)
gauges.status();                    // { healthy: { ml, share, digits }, patient: {...}, fullMl }
```

- One still bar above each heart (band X-G: 1.2 x 3.5 degrees, elevation +11..+14.5, yaw +-16.5, D 1.80): ink body,
  dim outline, fill from the bottom in arterial red `GAUGE_FILL` (0xc8463a) = value / `fullMl` (one full scale for
  both bars, default 80 ml: 70 -> 0.875, 47 -> 0.59, so (c) reads as about two thirds of the healthy bar). Digits:
  whole ml, at most 3, BODY 1.6 degrees, on an ink plate BESIDE the bar on its outer side (healthy: left, ends 0.4
  degree from the bar; inside yaw 21). No unit, no word (UI-125: the unit and "model values" are in the caption /
  strip note). Names `Heart_HealthyGauge`, `Heart_PatientGauge` (+ `_Body`, `_Fill`, `_Outline`, `_Ref`,
  `_DigitPlate`, `_Digits`). The stand-in gauges of src/core/room-placeholders.js are dev-only (same names: never
  build both in one scene).
- Values: from the sim (`src/sim/cardiac.js` `gauge.ml`, CARDIAC.gaugeMl rest 70 / stairs 75 / blocked 47 /
  monthsLater 55); this module types no number.

### New: supply-overlay legend plate (`createRoomLegend`, src/core/room-legend.js; bio M-2)

```js
const legend = createRoomLegend({ parent: roomRoot, rows: {
  enough: { swatch: 'none',    text: STRINGS['ROOM.call.1'] },   // «Цус хүрэлцэнэ»
  short:  { swatch: 'hatch',   text: STRINGS['ROOM.call.2'] },   // «Цус хүрэлцэхгүй»
  scar:   { swatch: 'stipple', text: STRINGS['S4-06.call.1'] },  // «Сорви (хожим)», state (d) only
} });
legend.setRows(['enough', 'short']);   // in order, at most 3; [] hides it
legend.show(true);                     // whenever the overlay is on or stands (states (b), (c), S3-12 spots, (c) reopened, (d))
```

- Defined rows: at most 4, each at most 17 characters (UI-46; a longer row warns in the console). Swatch kinds
  `none` (Muscle Rose), `hatch` (Muscle Dusk + single hatching in Overlay Hatch + dashed outline), `cross` (Muscle
  Dead, cross-hatching), `stipple` (Scar Grey, stipple): ART_BIBLE K.3.6 / C; bio confirms they match the hearts'
  shader.
- Place (`LEGEND`): centre yaw -1.5, TOP edge at elevation +17 (zone W's top), D 1.45; 2 rows reach down to about
  +11.9, 3 rows to about +9.6. Width from the measured text: 16.8 degrees with «Цус хүрэлцэхгүй» (yaw -9.9..+6.9,
  1.1 degrees clear of the «Бодит цус» stand). It stands between the hearts, never on one; it covers the upper end
  ring (X-R) while shown, so show it only in steps where the hearts are the exhibit. It counts as the two callouts of
  UI-46: no other callout while it shows.
- Light text on ink (UI-32); BODY 1.6 degrees; atlas 32 texels per degree (UI-38). Name `UI_RoomLegend`
  (`_Plate`, `_Rows`).

### Program and upload rules of the new readouts (QA M-3, UI-39)

- Bars, plates, stand: the marks' key. Digits and legend rows: `ATLAS_MATERIAL_PARAMS` (src/core/room-text.js:
  basic + map + fog, BackSide, opaque) = the key of `Bio_ShellBackdrop` and `Lens_InteriorMaterial`; the quads are
  wound clockwise as seen from E so the BackSide draws them the right way round. No new program.
- Each atlas is drawn at construction and once when the bundled font settles (two uploads at boot, none after);
  a value or row change rewrites a few vertices (bars, digit and row quads), never a canvas. Built once, placed once,
  never moved (UI-122). All are fogged: the world fade and the calm glass reach them with the room.

### Measured (desktop / emulated XR; not the headset)

- `bash tools/perf.sh --seconds 3 of=play preview=1 u01=1` on HEAD 99da805 + this set alone (scratch worktree):
  `programs (resident, lesson total)` 39 in all 21 states (shell, S1-*, S2-*, S3-*, R-room, R-effort, R-scar, R-true,
  R-lens, M-narrow, M-clot-lens, M-stent, R5-build, R-calm, T-room-S1-room); was 41 on HEAD. `update01-unique-programs`
  1 (Bio_HeartModel only) in every state; was 3. `T-room-S1-room` geometries 349 -> 348 (HEAD: 353 -> 357, the
  station rebuild): the remaining -1 is a ShapeGeometry disposed by src/ui/panel.js `Panel._outlineFor` (a caption
  button outline redrawn in the window), present on HEAD too (358 -> 357): not src/core.
- The readouts (gauges, legend, stand) are not wired into the lesson yet; their keys are the marks' and the atlas key
  above. quest-render-engineer re-runs perf once lesson-designer wires them.
- `?dev=u01-core only=demo`: emulated XR 68 / 68 checks, desktop 66 / 66.
- Scratch checks (not committed): stand hover, toggle with either hand and the mouse, inert in calm; 12 station-set
  switches, a 30-frame gauge ramp, legend row changes and 3 kit step changes create no geometry, texture or program;
  the clot / throat entries swap without moving; the drop-zone outline of step 1 is another object built at boot.

Device checks to queue: DC-045 (true blood), the stand's reach and press with either hand from the seat, and the
legibility of the gauge digits (1.80 m) and the legend (1.45 m) (DC-UI-26 family); see the fix-round hand-back.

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

## Upright hearts (D-034; xr re-check of the room layout, 2026-12-05)

Why: the E-003 upright GLB heart is wider and taller than the procedural one. Measured from the GLB's own vertices posed
exactly as `src/bio/heart-glb.js` poses them (rest pose; "visible" = body, and vessel vertices with fade `color.r` < 0.8,
as the shader dithers them), at the OLD place (D 1.80, yaw +-16.5, elevation +4; build of 22:49):

| At D 1.80 (old) | Healthy (left) | Grandfather's (right) |
|---|---|---|
| Visible yaw | -22.86..-11.96 (0.86 INTO zone M) | +10.14..+21.04 (0.86 behind the cutaway's end, 0.64 behind X-T) |
| Elevation | body -2.50..+7.51, vessels to +12.04 (into the gauges' +11) | same |
| Nearest point | 1.626 m: 5 cm IN FRONT of the proxies / brackets (depth-tested marks drawn inside the heart) | same |

New numbers (`src/core/room-layout.js` HEARTS, GAUGE; UI_RULES X-H, X-G, J.15):

| What | Value | Note |
|---|---|---|
| `HEARTS.D` | 2.00 (was 1.80) | horizontal distance of each GLB group |
| `HEARTS.elev` | +4 | group elevation; group y 1.340 (seat frame) |
| `HEARTS.groupYaw` | healthy -15.67, grandfather's +17.33 | centres the VISIBLE heart on +-16.5 (build 22:49; build of the HEAD commit: -16.15 / +16.85); `fitHeartGroup` re-centres |
| `HEARTS.yaw`, `wDeg`, `hDeg` | 16.5, 8, 12 (unchanged) | proxy rectangle -20.5..-12.5 / +12.5..+20.5, elevation -2..+10 |
| `HEARTS.markD` | 1.72 | proxies and brackets (were about 1.675 at the old place) |
| `HEARTS.ladD`, `ladWidthDeg`, `ladHalfLenDeg` | 1.68, 4, 5 | the S0-04 LAD strips |
| `HEARTS.gaugeElev` = `GAUGE.elev` | +12.5..+16 (was +11..+14.5) | `GAUGE.D` follows `HEARTS.D` (2.00) |
| `HEARTS.apexY`, `backD` | 1.139, 2.15 | for the mounts (table top 0.75: the apex is 0.39 above it; far edge 2.10) |
| `HEARTS.showLeftBorderDeg` | 15 then; **30 since 2026-12-06** (section "Turn for E3-3" below) | the pose's own 15 (heart-model.js `HEART_LAYOUT.showLeftBorder`) plus a group turn of 15 in `fitHeartGroup`; a straight view (0) turns the LAD 63 degrees away from E (49 at 15, 40 at 25) |

Result (`heartFitRows` after `fitHeartGroup`, build 22:49; HEAD build in brackets):

| Row | Healthy | Grandfather's |
|---|---|---|
| Visible yaw | -21.40..-11.57 | +11.60..+21.43 |
| Elevation (body / with vessels) | -1.82..+7.15 / +11.26 | same |
| Clear of the cutaway's end (+-11, nearer) | 0.57 (0.39) | 0.60 (0.38) |
| Clear of X-T «Бодит цус» (+11.5 at +6.8..+10) | - | 0.74 (0.53) |
| Clear of zone M (yaw 22) | 0.60 (0.38) | 0.57 (0.39) |
| Under the gauge (+12.5) | 1.34 (0.95) | 1.24 (0.95) |
| Apex above the caption's top (-3.5) | 1.68 (1.63); from E - 0.10 m: apex +1.16 vs caption +1.09 | same |
| Marks in front of the nearest point | 0.10 m (0.08) | same |
| Legend plate X-Lg (yaw -9.9..+6.9) | 3.8 degrees clear | - |
| S0-04 LAD strip (centre, length x width, roll) | -14.77, +4.23; 6.8 x 4.7; -81 deg | +18.17, +4.72; 5.5 x 4.2; -107 deg |
| LAD strip bounds | yaw -17.67..-11.88, elevation +0.49..+7.98 | yaw +15.36..+20.99, elevation +1.49..+7.95 |

Both LAD strips contain the locator, lie in the UI-120 band and keep |yaw| >= 11.75. The locator (extras.plaque) is
4 mm from the LAD centreline (on the artery's surface at 3x). Seated eye heights: placement (UI-02) puts every eye at E,
so the table holds for 1.10 and 1.35 m; slouched (E - 0.10 m) the hearts rise about 3 degrees (body +1.2..+10.1, vessels
to +14.0; the gauges rise with them to +15.2..+18.6, still clear; the apex stays 0.07 degree above the caption's top,
+1.16 vs +1.09); unplaced at 1.35 m (E + 0.15) everything sinks about 4.3 degrees (apex about -6, behind the caption:
as the review's no-placement row, not a room issue).

### New: `src/core/heart-fit.js`

```js
import { createLadTarget, fitHeartGroup, heartFitRows } from '../core/heart-fit.js';
const hearts = await createHeartModelsGLB();            // src/bio/heart-glb.js
roomRoot.add(hearts.group);                              // Heart_Root: no rotation relative to roomRoot
fitHeartGroup(hearts.healthy, 'healthy', roomRoot);      // ONCE, before the first frame that draws them
fitHeartGroup(hearts.patient, 'patient', roomRoot);
const rows = heartFitRows(hearts, roomRoot);             // audits: every row `ok`
const { extras } = await loadHeartGeometryGLB();         // the same cached load
const lad = createLadTarget({ heart: hearts.healthy, key: 'healthy', frame: roomRoot, ladPath: extras.lad });
lad.mesh.visible = false; roomRoot.add(lad.mesh);        // hidden while not offered; name Model_Heart_Healthy_LAD
interactions.registerTarget({ id: 'heart-LAD-healthy', mesh: lad.mesh, throughPanels: true, enabled, onPress });
```

- `fitHeartGroup` sets the group's position only (seat-frame point at `HEARTS.groupYaw`, `elev`, `D`, then turned
  about E's vertical until the visible heart's yaw centre is +-16.5); the pose, the cut pose and the locator follow.
  Never call it while the heart is seen (UI-14).
- `createLadTarget` returns `{ mesh, rect, corners, locator, inBand, locatorInside }`; without `ladPath` the target is a
  4 x 4 degree square round the locator.
- What the LESSON must change in `src/scenes/u01-room.js`: call `fitHeartGroup` for both hearts after the GLB load;
  build the S0-04 targets with `createLadTarget` (the current 4 x 4 plane at the locator lerped 4 % to E stands at about
  1.80 m, BEHIND the heart proxies at 1.72: if both are shown the proxy takes the ray). Hide the heart proxies in S0-04
  anyway (`hearts.show(false)`), as now.
- What the ART must change: `HEART_LAYOUT` (src/bio/heart-model.js) `distance` 2.0 (or read `HEARTS`); the thin mounts
  at `heartGroupPoint(key)` (src/core/room-layout.js), entering the heart's back; the heart's farthest point is 2.15 m
  (table far edge 2.10: the mount foot stays on the table, the heart may overhang). The procedural fallback moves with
  `HEART_LAYOUT` (dev only).

## Turn for E3-3 (bio E-003 review, 2026-12-06): `HEARTS.showLeftBorderDeg` 30

Bio E3-3 failed the seat captures of f3f7071: the S3-12 fragment spots about 0.3-0.4 degree across in their short
direction, the state (d) scar a pale sliver on the right outline. Allowed remedy: turn the hearts about their vertical
axis, never enlarge the spots, never tip the apex up.

What changed (src/core only; no call changes):
- `src/core/room-layout.js` HEARTS: `showLeftBorderDeg` 30 (the WHOLE turn; was 15 = the pose's own), `groupYaw`
  -15.53 / +17.47 (fitted at 30), `backD` 2.174.
- `src/core/heart-fit.js` `fitHeartGroup`: first turns the GLB group about its own vertical by
  `showLeftBorderDeg - (pose's own turn)` (the pose's turn is read from `heart.pose.rotation.y`, so when the art moves the
  whole turn into heart-glb.js the group turn becomes 0 by itself), then places and centres as before. It returns
  `turnDeg` (15 now). `heart.setCut` is wrapped ONCE so the cross-cut pose takes the group turn back off: the cut face's
  world orientation is identical to before (measured difference 0.0000 degree); the rest view is turned 15.00.
  Still: call once, at rest, before the first frame that draws the heart.
- Art follow-up (optional, cleaner): heart-glb.js could read `HEARTS.showLeftBorderDeg` for the pose and set
  `cutQuaternion` from the fitted group; nothing else depends on it. The mount post top stays inside the body at 30 (a
  downward ray from it meets the body once) and the post is seen from E only below the apex (y <= 1.14).

How measured: the GLB loaded in Node through `createHeartModelsGLB` (the same code as the lesson), `fitHeartGroup` /
`heartFitRows` / `createLadTarget` on a seat-frame root, then a software z-buffer of the posed mesh at 0.01 degree per
pixel seen from E; per pixel the rest-frame point (vRest) is tested exactly as the shader does: spot = within r (fill) or
r + 2.1 mm (fill and its dashed outline, `spotEdge`), scar = muscle band with interpolated scar weight > 0.5. Short
direction = minimum width over 90 directions and the inscribed-circle diameter (both given; they agree within 0.02).
Script: scratchpad e33/measure.mjs (not in the repo).

| Total turn | Spot 1 / 2, short dir. incl. outline (E) | E - 0.10 | Fill only (E) | Scar inscribed / w x l / area | LAD / RCA share of visible muscle |
|---|---|---|---|---|---|
| 15 (before) | 0.56 / 0.65 | - | 0.47 / 0.56 | 0.76 / 1.41 x 3.05 / 1.95, on the outline | 15 % / 61 % |
| 25 | 0.65 / 0.69 | - | 0.56 / 0.59 | 0.92 / 1.65 x 3.1 / 2.44 | - |
| **30 (chosen)** | **0.69 / 0.71** | **0.68 / 0.68** (E + 0.15: 0.70 / 0.74) | 0.59 / 0.60 | **0.99 / 1.74 x 3.08 / 2.65**, clear of the outline | 20 % / 55 % |
| 35 | 0.73 / 0.71 | 0.71 / 0.68 | 0.62 / 0.60 | 1.05 / 1.83 x 3.09 / 2.84 | 22 % / 52 % |

30 is the smallest turn with both spots >= 0.65 (outline included) at every seated eye position; spot 2 does not grow
beyond 30, so a larger turn buys little and shows less of the right ventricle. The fill alone cannot reach 0.65 at D 2.0
at any turn (22 mm face-on at 1.81 m is 0.70 degree; F-190 round 4 counted "2-2.5 cm across" with the outline). The
healthy heart turns the same (one model, one view); placement (UI-02) puts every seated eye at E, so eye 1.10 and
1.35 m give the E row.

`heartFitRows` at 30 (both ok): visible yaw -21.18..-11.82 / +11.82..+21.18; elevation -1.80..+11.28 (body to +7.17);
clear of the cutaway 0.82 / 0.82, zone M 0.82 / 0.82, X-T 1.16, gauges 1.40 / 1.22, caption 1.70; nearest point 1.813 m
(marks 0.09 m in front); legend X-Lg unchanged (the heart's inner edge moved outward). S0-04 LAD strips: healthy
(-15.39, +3.51) 8.25 x 5.22 roll -80.8 (yaw -18.62..-12.15, elev -0.98..+7.99), grandfather's (+17.61, +3.51) 8.25 x
5.22 (yaw +14.38..+20.85, elev -0.98..+7.99); both inside UI-120, |yaw| >= 11.75, locator inside (half-length 4, was
2 / 1: more of the LAD faces E).


## MJ-1 bytes: no stand-in lens on the student path (QA recheck 2026-12-06, D-035)

- `src/core/magnifier.js`: the `room-placeholders.js` import and the `lens || createLensPlaceholder(...)` fallback are
  gone; `lens` is required (throws without an Object3D); new export `magnifierLensSize()`. `src/dev/scene-u01-core.js`
  builds the stand-in itself. No other `src/core` module imports `room-placeholders.js` (grep: only the dev scene).
- `npm run build:prod` (fresh worktree of 61b58a2, then + this set): `boot-room.chunk.js` 227,508 -> 220,244 B
  (-7,264 B minified; gzip -9: 86,132 -> 83,517 B, -2,615); `dev-scene-scene-u01-core-js` 51,632 -> 51,754 B. Webpack
  stats: `room-placeholders.js` no longer in `boot-room`.
- Verified on the set alone (fresh worktree, own dev server): `bash tools/check.sh` GREEN; `?dev=u01-core only=demo`
  emulated XR 68 / 68, desktop 66 / 66; `only=lens frames=600` (XR) shows the stand-in open at the throat.
