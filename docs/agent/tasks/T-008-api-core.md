# T-008 Wave B - core API (xr-interaction-engineer, src/core)

Written 2026-12-08. Not committed by xr (the main session commits). Rules: UI_RULES part V and J.17 (UI-149..UI-158);
D-036..D-042. Dev scene: `?dev=u02-core` (src/dev/scene-u02-core.js). Input everywhere: aim + press (either ray or the
mouse); no grab, no hold, no hand tracking, no thumbstick. Nothing here is verified on a headset.

## Files

| File | What |
|---|---|
| `src/core/u02-layout.js` (new) | THE numbers of part V in code: `BODY` (D 2.0, plinth 0.06, the E-004 heart), `HEART_PROXY`, `LOGO`, `BADGE`, `LOGO_URL`, `LEVELS`, `ZOOM`, `CUTAWAY_SPOT`, `POD` (2.4 m), `ECG` (trace window); `rideMagnification()`, `solveBodyLevels(heart)`, `applyBodyTransform(root, t)`, `u02Point`, `dirOf`, `dirDelta` |
| `src/core/u02-room.js` (new) | `createU02Room`: `Room_U02`, `Room_Plinth`, `Body_Root` (+ `Body_Placeholder` if no body is passed), `Room_Logo`, `Cockpit_Badge` (on `Cockpit_Root`), the level targets |
| `src/core/levels.js` (new) | `createLevelController`: L0 -> L4 and back, one press + one world fade, directions measured, `mag` exposed |
| `src/core/ride.js` (new) | `createRideController`, `computeRideProfile`, ride settings (`applyRidePreset`, `parseRidePreset`, `setRideAsCell`, `getRideSettings`, `subscribeRideSettings`), `getRideLedger`, `RIDE_LIMITS`, `RIDE_MOTION_APPROVED` (false) |
| `src/core/ecg-trace.js` (new) | `createEcgTrace` (used by the monitor), `simEcgTemplate` |
| `src/core/countdown-mark.js` (new) | `createCountdownMark`: the drawn ride countdown (three dots) |
| `src/core/monitor.js` (changed) | `createMonitor({ side, readout: 'ecg', ecgSource })`: the trace instead of the needle; `setEcgVisible`, `setEcgState`, `setEcgStLevel` |
| `src/core/fade.js` (changed) | `setWorldFadeGuard(fn)`: a world fade is refused while the guard says no (the ride while it moves); fade log event `refused` |

Frame: the SEAT FRAME (E = (0, 1.20, 0), -Z forward, +X right); D = horizontal distance from E. Body frame = E-004's
(`Body_Shell`: metres, Y up, +Z the body's front facing the student, soles y 0, z 0 chest mid-depth), placed WITHOUT
rotation.

## 1. The room - `createU02Room`

```js
import { createU02Room } from '../core/u02-room.js';
const room = createU02Room({
  interactions, cockpit,                    // Cockpit_Root: the badge is added to it
  body: artBodyGroup,                       // optional: Body_Shell / Body_Skin + vessels + in-body heart, BODY frame
  heart: { centre, min, max, spot, exit },  // optional: body-frame numbers of the in-body heart (default BODY.heart, E-004)
  isReady: () => levels.ready,              // targets live only when a level change may start
  onEvent: (e) => {},                       // select {id, level, source}, target-hover {id, level, on}, logo {ok}
});
seatFrameRoot.add(room.root);
room.setLevel('L0' .. 'L4');   // ONLY in a covered frame (the level fade's swap): Body_Root transform, room visibility, skin
room.offer(['Body_Heart']);    // the level targets offered in this step; the rest HIDDEN (a hidden target never takes the ray)
room.setRing('Model_Heart_LAD', true);   // the locator ring before a fade inward (bio ruling 4)
room.anchors('L1');            // { heart, spot } seat-frame points, for the level controller
room.update(delta);            // per frame (calm: skin hidden once the glass is complete)
room.solved.rows;              // the computed placement rows (heart / spot directions, boxes, distances)
```

- Target ids (step conditions): `Body_Heart` (L0, 5 x 5 degrees at D 1.90), `Body_Artery_Exit` (L0, V1-01, 4 x 3.5 at the
  great arteries' exit; give `heart.exit` from the art), `Model_Heart_Patient` (L1: the heart's angular box + 0.5),
  `Model_Heart_LAD` (L1 and L2: 4 x 4 at the plaque spot). Meshes `<id>_<level>_Proxy`, `_Hover`, `_Ring`. Event `select`
  carries `{ id, level }`; the press completes or advances only what the lesson decides (the dev scene calls
  `levels.inward`).
- ART: give `heart.spot` = the in-body heart's measured LAD locator in the BODY frame (the E-003 `extras.plaque` posed as
  your in-body heart poses it) and `heart.min / max` = its box with the vessel stubs; until then an ESTIMATE is used and
  `solveBodyLevels` recomputes everything from your numbers at load. Implement `body.userData.setLevel(id)` for the
  skin's draw range: 'L0' / 'L1' all, 'L2' lungs only, 'L3' / 'L4' / 'calm' hidden; it is called only in covered frames.
  Replace the plinth / floor / logo frame looks freely; keep the names and places (`Room_Plinth` top = 0.06 m at D 2.0).
- The logo is drawn once into a 256 x 256 canvas (one upload at boot, brightest channel 240); the badge shares the texture
  (channel 208), fog off, `raycast` disabled, not registered: the ray passes through it.

## 2. The levels - `createLevelController`

```js
import { createLevelController } from '../core/levels.js';
const levels = createLevelController({
  scene,                                    // render's applyEnvironment(scene, LEVEL_ENVIRONMENT[to]) runs in the swap
  levels: {
    L0: { enter: (ctx) => { room.setLevel('L0'); room.offer([...]); monitor.setEcgVisible(true); }, anchors: () => room.anchors('L0'), mag: 1 },
    L1: { ..., mag: 2.5 }, L2: { ..., mag: 5 },
    L3: { enter, exit, anchors: () => ({ spot: cutawayStationPoint }), mag: 40 },
    L4: { enter: () => { room.setLevel('L4'); ride.enter(n); }, exit: () => ride.leave(), mag: () => rideMagnification() },
  },
  onEvent: (e) => {},   // level-start, level-swap, level {from, to, mag, dir}, level-ready, level-refused {why}
});
levels.setInitial('L0');          // boot / under a full fade only
levels.inward(source); levels.outward(source);   // one level, one fade; refused during a fade or the 1.0 s lock-out
levels.goTo('L4', null, { cause: 'skip' });      // lesson paths may jump (still ONE fade)
levels.level; levels.mag; levels.ready; levels.status();
```

- Fade colour: render's `fadeColorBetween(LEVEL_ENVIRONMENT[from], LEVEL_ENVIRONMENT[to])` (Room Mist among L0-L3, Glass
  Calm into / out of L4) unless `fadeColor(from, to)` is passed.
- `level.dir` = `{ kind: 'heart' | 'spot', deg, limit, ok }` measured from the anchors before / after the swap: L0-L1
  heart (4), L1-L2 heart and spot (4), L2-L3 spot -> the cutaway (10, J.17 ruling 4), L3-L4 none.
- Strip / value caption (bio ruling 4): the `level` event's `mag` at the first caption after EVERY change, in and out.

## 3. The ride - `createRideController` (the ONLY writer of `Ride_Root`, D-042)

```js
import { applyRidePreset, computeRideProfile, createRideController, parseRidePreset, setRideAsCell } from '../core/ride.js';
import { createRide, rideProfileInputs } from '../sim/index.js';
const simRide = createRide({ seed });               // sim: Ride_Root, neighbours, wallY
seatFrameRoot.add(simRide.root);
const ride = createRideController({
  root: simRide.root, simRide,
  profileFor: (n) => computeRideProfile(rideProfileInputs(n)),   // K 2,200, d 3.5 m, 18 / 16 / 15 s
  getHead: () => xrCameraWorldPosition,             // for simRide.followRoot(head)
  onEvent: (e) => {},                               // enter {form, why}, ready, cue, motion-start, calm {during},
                                                    // reset-under-glass, skip-stop, stopped {form}, arrived, refused
});
applyRidePreset(parseRidePreset(location.search)); // `ride=fade` (lesson: from its route parser), once at boot
// level L4 enter (in the swap): ride.enter(n)  (simRide.prepare(n), the still START pose)
// the caption's «Явах» button / a cockpit target: enabled = ride.canStart, onPress = (s) => ride.start(s)
// "Skip step" (after the bar's two-press confirm): ride.skip()
// per frame, after updateCore: ride.update(delta)
// menu switch «Капсулаар аялах» (SCRIPT V.menu.1): setRideAsCell(on)
```

- GATE: `RIDE_MOTION_APPROVED` is false; every lesson ride is ONE world fade start -> arrival until the main session
  flips it after the recorded DC-UI-30 pass. `allowUnapprovedMotion: true` is for `?dev=` scenes only.
- Form per press (`ride.form`, `status().formWhy`): fade if not approved, profile outside the limits, preset `ride=fade`,
  menu switch off, `rideAsFade` (a calm view in an EARLIER ride), 3 rides or 60 s of motion already, < 60 s since the
  last stop (`spacingS`). The ride interrupted by a calm view may be started again in motion (DC-UI-30 step 3).
- Times: start target live after >= 1.0 s still (`canStart`); press -> motion `cueS` (1.2 s); `cueProgress` 0..1 for the
  countdown and the sound; arrival -> `arrived` after >= 1.0 s still; ARRIVAL COMPLETES NOTHING.
- Calm (also the headset off: `paused`): speed to 0 by a 1.0 s smoothstep from the press frame; reset to the start under
  the COMPLETE calm glass; nothing moves again without a new press (the calm stop peaks at 0.88 m/s^2 at 0.5 s, after
  the glass is opaque at 0.3 s). Skip in motion (after the bar's two-press confirm): an S-curve stop over the profile's
  ramp (3 s, peak 0.29 m/s^2: no glass hides it, UI-143), then one world fade to the arrival. No world fade starts while the root moves (`setWorldFadeGuard`).
- Render: `beginMotionWindow(name)` in the frame the root first moves, `endMotionWindow(name)` in the frame it is still
  again (arrival, calm stop, skip stop, `leave()`).
- SOUND: `ride.speed / ride.profile.v` (0..1), `ride.state`, `ride.cueProgress`, events `cue`, `motion-start`, `stopped`,
  `calm`; or the sim's `getSound()` (it reads the same root).
- STRIP: `ride.profile.M` (307,692 -> «310 000×»), `ride.profile.K` (2,200); the sim's `labels` give the same.
- `createCountdownMark()` (src/core/countdown-mark.js): three dots, `mark.set(ride.cueProgress, shown)`; the lesson puts
  `mark.group` into the caption (geometry, fog off, no canvas).

## 4. The ECG trace - `createMonitor({ readout: 'ecg' })`

```js
const monitor = createMonitor({ side: readOutSide, readout: 'ecg', ecgSource: (out) => cardiac.state /* or omit: the audio reading */ });
cockpit.add(monitor.group);
monitor.setEcgVisible(true);             // L0-L2 only; false in rides, wall, cutaway, clot replay, reopened, scar (absent, never flat)
monitor.setEcgState('raisedST', { immediate: true });   // the blocked view entered by a fade: the whole window redrawn
monitor.setEcgStLevel(lad.stLevel);      // or the sim's ramp 0..1: each newly drawn complex takes it
monitor.update(delta);                   // as before (LIVE frames only; PAUSED = frozen, dimmed, pause mark)
```

- The source is read each frame: `{ live, beatIndex, sinceBeat (from S1), period }` (the sim's cardiac driver `state`
  and the audio engine's reading both have these fields). Without a live clock the trace runs its own at the last
  period (never flat). The template is the sim's `ecgComplex` with `dubOf(period)`; the sweep is the sim's
  `ECG.sweepSeconds` (2.571 s). Materials: the monitor's `Cockpit_Monitor_ReadingMaterial` (0 new programs).
- Cost: meshes `Cockpit_Ecg_TraceA`, `Cockpit_Ecg_TraceB`, `Cockpit_Ecg_Head` (+3 draws; the needle's -1: net +2);
  1,028 segments per buffer (2.5 ms samples); writes only when a beat arrives (one `addUpdateRange` per touched buffer).

## 4a. Body layout, light panel style, adult ride test (D-043, 2026-12-09)

Rules: UI_RULES V.3a (UI-159..UI-162), V.6 (UI-163..UI-167), J.18. Numbers: `BODY_UI` in `src/core/u02-layout.js`.

```js
// route V only: u02StageOptions() (src/scenes/u02-lesson.js) passes, from the u02 chunk,
createStage({ ..., theme: 'light',
  bodyLayout: { createSideCard, createSideStrip, slot: BODY_UI.slot },   // src/ui/side-panel.js
  bar: { ...BODY_UI.bar, palette: PLATE_LIGHT } });                      // the split bar
stage.setBodyLayout(on)      // ONLY in a covered frame; u02-world calls it in every level swap (L0-L3 on, L4 off)
stage.bodyLayout             // true while the side card / strip are in use
stage.handles[kind]          // getter: the handle that shows that kind NOW (the side card in the body layout)
stage.strip                  // getter: the strip in use (UI_LabelStrip_Side in the body layout)
stage.sideCard.report()      // fit rows { id, text, rows, compact }, long (>= 3 rows), compact, overflow, cardDeg {top, bottom, yaw}
```

- Side card `UI_SideCard`: one handle for caption / full / question / cards (content + `page` kind + `instrument`);
  lines broken at spaces (SCRIPT unchanged); the transparent rest of its quad never takes the ray.
- Side strip `UI_LabelStrip_Side`: values as wrapping fields (an empty value is not drawn), the note broken at spaces.
- Slot objects in the body layout: the control instrument at (yaw 15, -14.25), the tap tab at (25, -14.25), mirrored
  with the writing hand; `addSlotObject` / `setControlSide` place them.
- Light style: `setPanelTheme('light')` before the panels are built (stage does it from `theme`); every Panel keeps
  its theme and draws with it (`withPalette`); `drawButton({ primary })`; `panel.pressFlash(id)` (stage calls it on
  every panel press); pictures in a dark well (`drawPicture`); target plates `palette` / `radiusDeg`; bar
  `createControlBar({ spec })`, `barLabelQuad(d, spec)`, `createBarLabelDrawer(words, quad, { theme, calm })`.
  Dark theme paths draw exactly as before (route U, student build).
- Ride page in motion: `ridePage` hides the page after a start in the motion form (the countdown and the bar stay).

ADULT RIDE TEST (DC-UI-30 step 4; UI-162): `ride=motion` on a route V link, dev server only.
- Link (owner on the Quest, same Wi-Fi): `https://<LAN>:8081/?preview=1&u02=1&ride=motion` (LAN address from
  `bash tools/dev.sh status`). Short route for more rides sooner: add `&route=short`.
- `parseRideMotionTest(search, __DEV__)` in `src/core/ride.js` -> `allowUnapprovedMotion` of the lesson's ride
  controller; `__DEV__` is false in `npm run build:prod`, so the published / student build cannot run it.
  `RIDE_MOTION_APPROVED` stays false. `ride=fade` wins; the menu switch «Капсулаар аялах» off wins.
- Shows «Туршилт» (7.2 x 1.8 degrees, above the ECG monitor). If the mark is absent, the test is NOT running.
- All limits hold: profile (K 2,200, d 3.5 m, 18 / 16 / 15 s), 1.2 s cue with the countdown dots, start only by the
  «Явах» press, calm stop (1.0 s, glass first), skip stop, <= 3 rides, <= 60 s of motion, >= 60 s between rides
  (a ride closer than 60 s to the last stop runs as a fade: the log says why), a calm view in a ride makes later
  rides fades unless the student switches the ride back on.
- What the adult does (DC-UI-30 step 4): play route V to V3-01 «Судсанд орох»; on the ride page press «Явах»; watch
  the 3 dots, the ride (about 18 s), the stop; say the FMS number (0-20) after each ride; ride 2 (V5-02) and ride 3
  (V6-03, main only) the same; then the three rows of step (5). Stop rule of V.5 (FMS >= 5 ends the run).
- Report: `lesson.u02.report().world.ride` (status, ledger, events) in the dev console, or the headset report
  (`fps=1`): note per ride form (`motion` / `fade` + why), FMS, anything that felt like a lurch.

## 5. Verified (desktop and emulated XR; set alone in a worktree) and not verified

See the hand-back. Not verified anywhere but the headset: the ride's comfort (DC-UI-30 first), the trace's legibility at
1.25 m, the bright room, the badge taken for a button, reach to the L2 LAD place at +10 (DC-UI-32..37).
