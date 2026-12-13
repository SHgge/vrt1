# XR review: hands-on feasibility for route V5 (T-011, D-055)

Date: 2026-12-12 00:05 +0800 (`date`). Author: xr-interaction-engineer. Branch `dev`, HEAD 783ba07.
Task: `docs/agent/tasks/T-011-hands-on-study.md`, step 1 (xr study). Review only: no source file, rule file, decision,
STATE or BACKLOG was changed and nothing was built. Status: input for the main session's synthesis.

AFTER D-056 (2026-12-12 00:12, taken while this review was being finished): the build started the same night behind
`hands=1`. Three points of D-056 differ from this review and are built as D-056 says, with the limits this reviewer
wrote into UI_RULES J.23: (1) PULL, a far object flies to the hand in about 0.4 s (this review preferred
choose-then-place; J.23 bounds the flight: to the hand, eased, small props only, never towards the head); (2) a released
object STAYS floating where it was left unless it has a dock; (3) in a calm state a held object is let go and stays
where it is (this review proposed "home under the glass"). The measured reach data of part 3.1 stand; J.23 makes
UI-70's box binding as D-056 says and keeps the tighter envelope v1 as the planning value until H-1 has a result.

MILESTONE 1 BUILT (2026-12-12 00:50, uncommitted at the time of writing): `src/core/hands.js` (grab, pull, turn on a stand,
squeeze, poke, snap zones, sticky hold, the reach record, heartbeat), pointer suppression in `interactions.js`, rows in
`haptics.js`, the switch in `xr.js`, dev scene `?dev=hands` with a 34-check selftest in the emulated XR frame (all pass;
audit row `hands-layer`), evidence `docs/research/evidence/T-011/hands/`, UI_RULES J.23, DC-092. Measured: hands.js 7,785 B
gzip stand-alone (the art's hands-kit.js 8,949 B), so both must stay in a lazy chunk; the three shared files grew by 318 B
gzip together. Parts 2 (a)-(f) and 6.4 below describe the plan as it stood before the build.

SLICE A BUILT (2026-12-12 01:25, uncommitted at the time of writing): `src/core/hands-heart.js` and `hands-world.js`
(`world.hands` on route V, one lazy chunk `hands`), UI_RULES J.24, DC-093, dev scene `?dev=hands&slice=heart` (22 checks
pass in the emulated XR frame with the sim's shortening factor 0.25; audit row `hands-heart`), evidence
`docs/research/evidence/T-011/heart/`. The mapping chosen is one-handed: the copy is sticky in the hand, the holding
hand's TRIGGER is the pinch (analog, latching at the shut), a GRIP press puts it back. Open for qa / render:
`tools/perf.sh --prod` counts every non-boot lazy chunk as "on the student path", so the opt-in chunk `hands` must be added
to its off-path names (as `emulator`, `dev` and `boot-preview` are) or the byte gate will count about 24 kB gzip that a
`hands=0` visit never fetches.

HANDS ROUND OF 02:05 (2026-12-12, uncommitted at the time of writing; the coordinator's three requests after slice A and the
sound's calls): (1) `motion-fell` now comes at the MIDPOINT of the sim's fall (contraction factor 0.55, 20 s shut in real
time, the "about 20 seconds" of HAND.cap.6), the floor is `motion-floor`; (2) `world.hands.hint(what, level)`, wordless
(src/core/hands-hint.js: a slow ring at the thing and three soft ticks; at level 2 a ghost hand showing the gesture; no
new program); (3) the layer calls src/audio/hands-sound.js (take / put / near, the copy's beat, the squeeze tone) and the
second haptic tick uses the heard beat's own offset (0.32 s); (4) the first-minute pair is built hidden at boot, so the
warm-up compiles it. Proof: `?dev=hands&slice=heart` 30 checks and `?dev=hands` 34 checks pass in the emulated XR frame.
OPEN for bio / lesson: HAND.fbr.1 («бараг агшихгүй», "barely contracts") is shown at `motion-fell`, where the area still
contracts at about half strength; it reaches the floor 10 s later only if the student keeps the artery shut. Either the line
waits for `motion-floor`, or bio rules that F-224's "abnormal wall motion at 19 +/- 8 s" carries the wording. Nothing of
this round is verified on a headset (DC-094).

Nothing in this review is verified on a headset. Every statement about feel, reach, comfort, haptics, hand tracking
or passthrough cost is UNVERIFIED until one of the device checks of part 6.6 has a result.

How to read it.

- Grades as in `docs/agent/UI_RULES.md`: MEASURED (our device report or a command run in this session), COMPUTED
  (arithmetic shown), MAKER (platform documentation), ESTIMATE / EXTRAPOLATION (a number of this review without a source
  that states it), DECISION (a design choice proposed here).
- Effort: S = one agent session of the owner agent; M = two to four; L = more than four, or blocked on new art / sim of
  the same size, or on a device unknown. Effort is the input layer's unless another owner is named.
- Bytes: stand-alone `terser --compress passes=2 --mangle` + `gzip -9` of today's modules, run in this session
  (MEASURED: interactions.js 5,600 B, catheter.js 4,939, build-kit.js 2,985, hold-lever.js 2,960, gauge.js 1,356,
  tap-tab.js 1,332, haptics.js 622): about 6.5 B gzip per source line of this code base. New-module figures below are
  line estimates times that rate (ESTIMATE); inside a bundle the marginal cost is usually 75-85 % of it.
- Frame budget reference: route V measured 62 draws, 109,042 triangles, 34 programs (PERF_BUDGET E.1.0, ledger "V4
  SPLIT", before the V4 wave); limits: draws target 100 / ceiling 140, `programs_total` 40, 11.1 ms at 90 Hz.

What was read and run: AGENTS.md, STATE.md, T-011, DECISIONS D-036 / D-046 / D-047 / D-050 / D-053 / D-054 / D-055,
UI_RULES (rule 8, parts A, B, C.6, D, E, F, I, J.19-J.22, K.1, V), R4 Q8-Q9 and its claims CL-49..CL-65,
V5-CANDIDATE-MECHANICS, PERF_BUDGET E.1.0 and D.4-D.8, the twelve input modules named in the brief plus xr.js, handle.js,
session-state.js, fade.js, run-clock.js, placement.js (headers), src/scenes/u02-lesson.js and u02-world.js (imports and
calls), src/render/renderer.js, the installed IWER 1.0.4 and three r165 sources, the headset read-out
`.claude/state/device-reports/20261203-072944-xrinfo.json`, three Meta documentation pages and one anthropometric
data set (part 7).

---

## 0. Verdict in twelve lines

1. Hands-on is feasible in this code base without a framework and without a physics engine. The far ray layer stays as it
   is; a second, near layer is added beside it (about 700 lines for the core).
2. Recommended model: CONTROLLERS FIRST, "two shells": things within arm's reach are grabbed, squeezed and touched with a
   drawn hand / tool; things at 1.25 m and beyond are aimed at and pressed as today; nothing interactive lies between.
3. The smallest verb set with the strongest feel: GRAB-CARRY-PLACE (magnetic, snap zones, objects float home), ANALOG
   SQUEEZE with haptic resistance, and a HAPTIC HEARTBEAT in the hand that holds the heart. Touch / poke and the
   rail-and-twist tool come next. Toss, arm pumping, fly-to-hand distance grab and hand tracking are not recommended for
   the classroom build.
4. Every step must still complete with ONE controller in EITHER hand and with the mouse (UI-60, UI-75 keep their intent).
5. The reach envelope of UI-70, written as an extrapolation, survives a check against measured child data (part 3.1): the
   palm stays 0.16-0.27 m in front of the eye plane and 0.18-0.38 m below the eye; object surfaces up to 0.37 m.
6. Hand tracking: not for the classroom (no haptics, no thumb buttons for "calm", the palm pinch leaves the session, a
   neighbour's hand can be tracked). Passthrough: possible only as ONE `immersive-ar` session for the whole visit; a
   session cannot change mode. Keep it as a later optional prologue.
7. Frame risk is low for the verbs themselves (net fewer draws if gloves replace the controller models); the real risks
   are judder of hand-held objects at dropped frames, near-field eye strain, and neck flexion towards a low bench.
8. Bytes: the core set (grab, hands, heartbeat, squeeze) costs about 7-10 kB gzip inside the route V bundle; about
   4.7 kB are left (as briefed). It fits only with one lever (route V still loads Scene 1's chunk, up to about 50 kB
   gzip, that it never shows), as a lazy chunk behind a flag, or with beat chunks loaded
   after the start. D-050 already decided that audio loads after the start; the gate should then measure a START set and
   a VISIT total with an arrival deadline per beat (part 4.4).
9. Two side findings: the K.1 audits `no-grab`, `reach-from-rest` and `hands-ignored` do not exist in code; and UI-02's
   lower bound of 1.10 m for the seated eye is about the MEDIAN seated 13-year-old on a 0.42 m chair (part 3.1).
10. First slice: "Hold the beating heart" on `?dev=hands`: grab with either hand, feel the lub-dub, turn it, pinch the
    LAD with an analog squeeze, put it back; calm, one hand, mouse (part 6.4).
11. Rule amendments: 24 rows (part 6.5). The comfort core does not change: seat frame still, no app-driven motion near
    the head, calm one press away, no hand tracking, no vignette.
12. Device checks to queue: 11 (part 6.6); H-1 (reach), H-2 (haptics) and H-3 (near vision) gate any student use.

---

## 1. Inventory

### 1.1 What the input layer supports today

| Verb | Module | What the student does | Built for | On route V4? |
|---|---|---|---|---|
| Aim | `interactions.js` | Ray of either controller or the mouse; hover with 0.5 deg hysteresis; nearest hit wins; 4 mm ray band, cursor disc | everything | yes: the only pointing channel |
| Press | `interactions.js` | Latched at trigger-down, fires at trigger-up within 1.5 deg; ONE press or hold active for both hands; `makeInert` | everything | yes (the task file's first look: 8 `waitPress`, 6 `world.offer`) |
| Hold | `interactions.js` | Trigger kept down, 0.3 s grace, progress as a uniform, `completeHold`, `holdHapticLevel` | S1-07, Scene 4, route V | yes, through the hold lever (4 hold calls) |
| Calm press | `interactions.js`, `session-state.js` | Any face button (gamepad 4, 5) or Space: enters the calm view only | everything | yes |
| Aim-cone scan | `aim-cone.js`, `registerScan`, `scenes/point-scan.js` | Picks a small moving thing inside a 3 deg cone, candidate kept 0.3 s, press scans it | Scene 1 cells, Scenes 2-3 wall points | NO (V4 presses a 4.5 deg proxy instead) |
| Panel buttons, target plates | `registerPanel`, `target-plate.js` | Six target states and a progress bar / ring, all uniforms | everything | yes |
| Hold lever | `hold-lever.js` | Hold to run the story in stretches of at most 5 s that end at the lesson's stops; tap mode; can drive a sim hold timeline | route V | yes: the one "doing" instrument |
| Tap instead of hold | `tap-tab.js` | ONE session option: every hold becomes press-to-start, press-to-stop | Scenes 1-4, route V | option only (pause panel); the tab is never shown on route V |
| Dials | `dial.js`, `time-dials.js` | One press per mark; magnification, age, replay, clock; runs on run clocks | Scenes 0, 2, 3, Update 01 | NO (replaced by the lever, J.20 ruling 6) |
| Catheter | `catheter.js`, `gauge.js` | Wire: hold in three stretches, at each fork CHOOSE a branch on the angiography picture, wrong branch slides back; balloon: hold-to-fill, needle must stand in a band for three ticks, haptic ramp by fill; stent: hold to open, then a second press to withdraw; contrast press | Scene 4 | NO (the lever runs wire, balloon and stent as plain stretches) |
| Screen targets | `catheter.js` `createScreenTargets` | Press on places of a still picture | Scene 4 | NO |
| Build kit | `build-kit.js` | Six bins, story order, one press per piece or choose-then-place on a drop zone; wrong piece: neutral feedback, dim after two; skip / finish-all | Scene 5 | NO |
| Heart controls | `heart-controls.js`, `heart-fit.js` | Select a heart on a still proxy; pad of four toggles (labels, supply overlay, stairs, cross-cut); LAD strip target from the GLB's LAD path | Update 01 room | NO |
| Magnifier | `magnifier.js` | Five snap stations; a lens opens in place; press closes | Update 01 room | NO |
| Monocyte task | `scenes/scene2.js` + `sim/monocyte.js` | "Go in", aim + trigger on each of four droplets, "leave" | Scene 2 | NO (V4 has one white-cell press) |
| Pause handle, skip chip, teacher disc | `handle.js` | One always-present button; skip in two presses; 3 s hold for the teacher page | route V | yes |
| Haptics | `haptics.js` | Seven rows (hover, press, detent, hold ramp, complete, calm, continue-ready); single pulses of at most 100 ms | everything | yes |

Reading: route V4 uses four of the layer's verbs (aim, press, hold-to-run, calm). The richer verbs built for Scenes 2-5
(branch choice with a return, hold-to-fill in a band, two-step deploy, choose-then-place, snap stations, the aim cone)
exist, are tested by their dev scenes, and are not in the route V bundle. None of them is a hand action either: every one
is a ray on a plate.

### 1.2 What the layer does not have (read in the code)

- No reader of the grip button and no reader of any ANALOG value. `interactions.js` listens to `selectstart` /
  `selectend` and polls buttons 4 and 5 as booleans. `updateControllers` refreshes a `GamepadWrapper` every frame
  (`src/index.js:252`) that no app module reads.
- The grip SPACE is only the parent of the controller model (`xr.js:106-111`). Nothing is attached to a hand, and no
  controller position, orientation or speed is read as input.
- One active press or hold for both hands (`this.active`; UI-65). A pointer's `source.hand` is `controller0` /
  `controller1` (the index), not the handedness.
- Session: `immersive-vr` is written in three places (`xr.js:45, 218, 239`); features `local-floor`, `bounded-floor`,
  `layers`; no `hand-tracking`; a hand source gets no ray (`_controllerUsable`).
- Haptics are single pulses. There is no beat-synchronous or value-following driver; the one pattern is the double pulse.
- The audits `no-grab`, `reach-from-rest` and `hands-ignored` of UI_RULES K.1 are NOT implemented (no match in
  `src/dev` or `tools`). The rule "no grab" is guarded by no check today, so replacing it removes no working assertion.
- DC-004 (vibration felt), DC-009 (bare hands), DC-UI-09 (haptic table) and DC-UI-11 (input read-out) are all pending.
  No haptic of this project has a recorded device result.

MEASURED on the headset (read-out of 2026-12-03, Quest Browser 157): both controllers `meta-quest-touch-plus`,
`xr-standard`, 13 / 12 buttons, 4 axes, `hapticActuators` 1, `vibrationActuator` present; session 90 Hz;
`environmentBlendMode` `opaque`; `depthNear` 0.05 m; WebGL context `alpha: true`, `premultipliedAlpha: true`.

### 1.3 What the emulator can test (IWER 1.0.4, read from `node_modules/iwer/lib`)

| Feature | IWER | Consequence for our headless checks |
|---|---|---|
| Two controllers, poses per frame, connect / disconnect | yes (`xrdevice.controllers.left / right`, `.connected`) | Two-hand drivers work as today (`src/dev/boot.js`, `scene-u02-core.js`) |
| Trigger and grip as ANALOG values | yes: `updateButtonValue('trigger' or 'squeeze', 0..1)`, both typed `analog` | Squeeze curves can be scripted exactly |
| `select*` and `squeeze*` events | yes, but fired when the value leaves 0 (no threshold) | Differs from a real trigger's threshold: read `.value` per frame, never rely on the event for analog verbs; the real thresholds are a device check |
| Capacitive touch flags, thumbstick axes | yes (`updateButtonTouch`, `updateAxes`) | A glove pose from touch flags is testable |
| Haptic actuator | NO (`hapticActuators` is an empty array, `vibrationActuator` null) | Stub it as the dev scenes already do (`Object.defineProperty(gamepad, 'hapticActuators', ...)`) and assert value, length and timing of every pulse; feel is device only |
| Pose velocities | NO (`linearVelocity` undefined) | Compute speeds from our own position history (needed on the headset too, for consistency) |
| Hand input | yes, but EITHER controllers OR hands (`primaryInputMode`), and only if the session was granted `hand-tracking`; 25 joints; poses relaxed / pinch / point; `updatePinchValue` | Enough for `hands-ignored`, pinch-press and pinch-grab logic. No tracking loss, jitter, occlusion or mixed "one hand, one controller" |
| `immersive-ar` | yes, `alpha-blend`, no camera picture | Alpha of the cleared buffer can be asserted with a pixel read; composition is shown over a flat page colour; cost cannot be measured |
| Session visibility, reference-space reset | yes | Calm / hidden while holding is testable |
| Record and replay of a REAL session | yes: `ActionRecorder` (standard WebXR calls only, so it runs on the headset) and `xrdevice.createActionPlayer(refSpace, recording).play()` | A grab recorded once on the Quest can be replayed in headless Chrome as a regression fixture: real paths, real jitter, real squeeze curves. Dev builds and adults only (UI-88 forbids logging poses of students) |

What no emulator proves: whether a child can reach, whether a pulse is felt and reads as a heartbeat or as resistance,
arm and eye fatigue, the boundary's behaviour, hand-tracking reliability, passthrough cost.

---

## 2. The capabilities

Common build pattern (all of a to h): one new module family in `src/core`, factory functions with module-level state, no
per-frame allocation, positions read in the seat frame (which is the viewer's frame after placement, UI-02) or in the
manipulated object's own frame, never along world axes; objects found by name (`Hand_*`, `Bench_*`, `Grab_*`).

### (a) Hands or tools, near-field grab, distance grab, two controllers

- Build. `src/core/grab.js`: one state machine PER HAND (idle, near, holding), independent of the ray system's single
  `active`. Closed = trigger OR grip value above 0.55, open below 0.35 (read per frame from the gamepad). Candidate = the
  grabbable whose grab volume is nearest to the palm point, inside 0.06 m (leaves at 0.09 m), or inside 0.14 m and a
  35 deg cone of the palm (novices stop short); kept 0.2 s like UI-63. Grab: the object eases 0.1 s into ONE authored
  hold pose and is then parented to the grip space (zero lag). Release: a snap zone within 0.10 m captures it (ease
  0.15 s); otherwise it stays 0.2 s and eases home in 0.4 s. No gravity, nothing falls, nothing is thrown.
  `src/core/hands.js`: the drawn hand: a rigid glove holding a short handle that shows the two thumb buttons, or a tool
  head (gripper, syringe, torquer), swapped per step; three rigid poses (open, point, closed) chosen from the trigger
  value and the touch flags; rest-frame material, never fogged (as the controller models today). Arbitration with the
  ray: a hand that holds something, or whose palm is within 0.12 m of anything grabbable or touchable, has its ray
  hidden and its trigger withheld from far presses (`interactions.js` gets one per-pointer `suppressed` flag and the
  real handedness in `source.hand`).
  Distance grab: NOT fly-to-hand. The fallback for a hand that cannot reach is the existing choose-then-place by ray
  (`build-kit.js` mode `choose-place`): press the object, press the zone. The same path serves the mouse.
- Headless. IWER moves each controller to the object, ramps `trigger` or `squeeze`, moves, releases: assertions on state,
  parent, final pose, zone, home; cases: both hands at once, grab during the other hand's ray press, release outside
  every zone, disconnect while holding, calm while holding, left only / right only / mouse only.
- Cost. grab.js 650-800 lines = 4.0-5.0 kB; hands.js with packed glove and tool geometry 2.0-3.5 kB; edits 0.3 kB.
  Frame: 2 hands x at most 12 grabbables of distance tests (no raycast): microseconds. Draws: 2 (one mesh per hand)
  against the two controller models (the right model read from its GLB: 6 mesh nodes, 4,470 triangles; PERF_BUDGET
  counts about 20 draws per eye for both models with their rays): a net saving of about 10 draws and 7 k triangles per
  eye. Programs: 0 new if the glove uses a rest-frame key
  that exists and the proximity highlight is an outline shell on the marks program.
  Option: if the gloves replace the controller models for good, `XRControllerModelFactory` and its profile library leave
  the bundle (about 3-4 kB gzip) and the two controller GLBs leave the headset path (roughly 0.31-0.34 MB of the 0.75 MB
  of non-JS files). Price: the calm-press teaching step must show the thumb button on the glove's handle.
- Effort. M (core, hands, arbitration, dev scene, audit hooks). Distance grab by choose-place: S. Art: one glove and
  handle, S-M (cell-lookdev-artist).
- Comfort and classroom. Reach for the smallest student (part 3.1); the 0.5-0.8 m "reach and miss" zone (RU-08) is
  avoided by the two shells; both hands busy means the calm press must stay on the thumb (it does); two controllers
  double the chance of a flat battery, so the one-hand path is not optional; wrist straps on.
- Rules. Rule 8; E.1 table; UI-60 (drop "the grip", keep the rest); UI-61 / UI-65 (per-hand grab beside the single ray
  press); UI-64 (ray hidden in the near zone); UI-70 (replaced by the envelope); UI-42 (touch props allowed on the hand
  shell); UI-14 (small props may ease into the hand, a zone or home); RC-09 / UI-07 / A.2 (things moved by the
  student's own hand are exempt from the 0.75 m keep-out); UI-77 (a completed hand action is a deliberate action);
  K.1 `no-grab`.

### (b) Poke buttons and a keypad at arm's reach

- Build. `src/core/touch.js`: a fingertip point 0.10 m ahead of the grip (so the arm need not stretch), radius 10 mm.
  A key is pressed when the tip passes 8 mm through its plane from the front, released at 4 mm; nearest key wins; 150 ms
  debounce; the key travels at most 8 mm. Keys at least 45 mm (5.8 deg at 0.45 m, COMPUTED), pad tilted 40 deg towards
  the eyes. Twelve keys need three target plates (4 targets each) or a small instanced key mesh.
- Headless. Script the tip through each key, shallow and deep, from behind (no press), two keys at once.
- Cost. 250-350 lines = 1.6-2.2 kB; 1-3 draws; 0 programs.
- Effort. S-M.
- Risk. Novices misjudge depth and poke through or stop short: forgiving plane, large keys, sound and haptic on contact.
  The pad must sit inside the envelope for the smallest student. No text on it: digits only (RU-07 keeps reading beyond
  0.75 m).
- Rules. UI-42; UI-115 ("nothing needs typing": add "a drawn pad of digit keys is not typing; no text field, no system
  keyboard"); UI-14 (key travel); E.1.

### (c) Holding and turning the heart, with a haptic heartbeat

- Build. A grabbable of (a) whose hold pose sits the heart in the palm; orientation follows the wrist 1:1; to see the
  back, let go (it floats where it was left for 3 s) and take it again. A guard shrinks it between 0.22 and 0.16 m from
  the live head (the mechanism UI-07 already allows) so it cannot be pushed into the face.
  `src/core/haptic-patterns.js`: on each beat of the sim's ONE beat clock (`src/sim/cardiac.js`), two pulses in the
  HOLDING hand: 0.7 for 60 ms, then 0.45 for 40 ms 0.30 s later (starting values). Silent in every calm state, in a
  ride, and when the heart is put down.
- Headless. Stubbed actuator: two pulses per beat, in the holding hand only, none after release or in calm, rate equals
  the beat clock; the heart's matrix equals the grip's times the hold pose in the same frame.
- Cost. 120-200 lines = 0.8-1.3 kB on top of (a). No draw (the heart exists). At 0.45 m a 0.12 x 0.15 m heart is
  15 x 19 deg (COMPUTED), under 4 % of the eye buffer.
- Effort. S after (a).
- Risk. Whether two short pulses read as "lub-dub" or as a buzz is device only (H-2). Near vision: the heart is looked at
  from 0.35-0.45 m, a vergence demand of 2.2-2.9 D against panels at 0.6 D (COMPUTED); bouts of at most about 30 s (H-3).
  A student whose eyes are narrower than the lens setting (R4 CL-34, CL-35) is the one to watch.
- Rules. Haptic table (a heartbeat row; reverses SOUND_LIST SQ-17 "no haptic heartbeat", whose reasons were "a continuous
  vibration is tiring" and "haptics are kept for the student's own actions": this one exists only while the student
  holds the heart); UI-72 (define "gap": pulsed patterns with gaps of 0.25 s or more are not continuous); RC-09 / UI-07
  exemption as in (a); the scale of a hand-held heart is a labelled exaggeration (bio).

### (d) Analog squeeze driving a gauge, with haptic resistance

- Build. `src/core/squeeze.js`: per hand, the trigger (or grip) value with a 60 ms low-pass for the DERIVED reading only.
  It feeds the existing balloon model of `catheter.js` (band, three ticks of 1 s, fall-back on release) in place of
  "held or not": the needle follows the finger, too little does nothing, too much leaves the band. Band at least a
  quarter of the trigger's travel, with hysteresis. Resistance: a 50 ms pulse every 50 ms whose strength follows the
  pressure (0.1-0.7), for at most 5 s at a time (UI-67's limit already). Tap mode and the mouse: hold = the value ramps
  into the band by itself (today's behaviour).
- Headless. Ramp 0 to 0.7, hold, overshoot to 1, release; ticks earned only inside the band; pulse strength tracks the
  pressure within one step; no far press fires from the squeezing hand.
- Cost. 180-260 lines = 1.1-1.6 kB, plus `gauge.js` (1.4 kB, not in the route V bundle today). 2-3 draws for the gauge.
- Effort. S.
- Risk. Holding a half-pulled trigger steady for three seconds is a small skill: good as a challenge, bad if the band is
  narrow (H-4). The real trigger threshold of the `select` event is unknown, hence the suppressed flag of (a).
- Rules. E.1 (a "Squeeze" row); haptic table (a resistance row); UI-67 (applies to squeezes).

### (e) 1:1 tool motion: rail, wrist twist, levers and cranks

- Build. `src/core/drive.js`: a grab of (a) whose object is constrained. RAIL: the handle follows the hand's projection
  on the rail's own axis; strokes of at most 0.12 m; let go, bring the hand back, take it again (a clutch). That is also
  how a real guide wire is fed, in short pinched strokes (bio to confirm). TWIST: the signed roll of the grip about the
  rail axis since the grab, +-45 deg full scale, steers the tip. LEVER: angle from the hand's projection in the lever's
  plane, clamped, with detent pulses at the marks. CRANK: the same with an unwrapped angle.
  The wire model (forks, wrong branch, slide back) is reused from `catheter.js`.
- Headless. Scripted strokes and rolls: wire progress equals gain times stroke, nothing moves off-axis, the clutch keeps
  progress, a twist beyond the range clamps, calm releases.
- Cost. 350-450 lines = 2.2-2.9 kB; bringing the catheter models into route V adds about 3-4 kB. 2-4 draws.
- Effort. M.
- Risk. Twist steering is the least discoverable verb for a first-time user, and push plus roll together is a
  coordination task; the rescue must stay at 4-6 minutes. Keep the pointed branch choice as the fallback.
- Rules. UI-68 ("grip-and-turn is NOT in the first build"); E.1; the viewer-relative rule holds because the tool's axes
  are the tool's own.

### (f) Drop zones; a gentle toss with a catch volume

- Drop zones are the snap zones of (a): S, no extra cost.
- Toss without physics: at release, if the hand's mean speed over the last five frames exceeds 0.5 m/s within 35 deg of
  a bin's direction, the object flies one authored arc into the bin in 0.4-0.6 s. About 150 lines (1.0 kB), S.
- Risk. A toss invites big arm swings: the highest collision risk of all verbs after arm pumping, and an object in flight
  breaks RC-15 if it ever heads for the face. NOT recommended for the classroom; drop zones inside the envelope do the
  job (M-17).
- Rules (only if built): UI-14, RC-15, UI-71 (controller outside the student's own space).

### (g) Rhythm and motion gestures

- Squeeze in rhythm: rising edges of the trigger value with hysteresis (0.6 / 0.3); each squeeze IS one beat of the
  model heart (direct control, not rhythm matching). About 120 lines (0.8 kB), S. Risk: the pulsing flow it drives must
  stay an EXHIBIT (the heart or a vessel model, a small moving area), never the flow round the student (RC-08, UI-06).
- Pumping the arms: cadence from the two controllers' height against the head. About 150 lines (1.0 kB), S to build.
  Classroom risk HIGH: thirty students swinging hard controllers next to each other, headsets slipping, straps. NOT
  recommended; "squeeze faster" carries the same idea (M-10).
- Rules. E.1 lists "gestures" as ignored; UI-71 "no step measures or rewards speed" (a pace is not a race: say so).

### (h) A rub or scrape on a surface

- Build. Two forms. RAY-BRUSH (first): the path length of the ray's hit point on a far surface while the trigger is
  held; done after 0.6 m of path with at least two reversals. NEAR: the same with the tool tip on a bench piece.
  Texture: 20 ms pulses whose rate follows the tangential speed. The trigger must be held, so passing a hand through
  completes nothing (UI-77).
- Headless. Scripted strokes; no completion from a pass without the trigger, from one long straight stroke, or in calm.
- Cost. 150-200 lines = 1.0-1.3 kB.
- Effort. S (ray-brush); M (near, needs a bench copy of the artery piece from art).
- Rules. UI-77 wording; haptic table (a texture row).

### (i) WebXR hand tracking as an optional second input

- Build. Ask for `hand-tracking` as an optional feature; `renderer.xr.getHand(i)`; pinch = grab; joints drawn as one
  instanced set of beads (the skinned `generic-hand` models are 94,572 + 94,004 B and need a skinning program).
  450-600 lines = 3-4 kB; three reads 25 joint poses per hand per frame, each a new object (per-frame garbage).
- Headless. IWER can do pinch logic and `hands-ignored`; nothing about reliability.
- What breaks.
  1. No haptics at all: no heartbeat in the hand, no resistance, no detent, no confirmation. The feel layer is gone.
  2. No thumb buttons: the calm press of UI-21 (works without aiming, eyes closed) has no equivalent.
  3. The palm pinch is reserved by the system; on the left hand it equals the menu button, which leaves the WebXR
     session (MAKER, Meta's WebXR hands page). "Look at the heart in your palm" is that pose.
  4. No analog squeeze worth the name (a pinch has no travel and no spring).
  5. Tracking is lost when the hands leave the cameras' view (in the lap, under the desk edge, one hand over the other),
     and they pop back when raised (MAKER: Meta's limitations page names occlusion and lighting).
  6. Classroom: direct sunlight and very dim rooms degrade it; at shared desks a NEIGHBOUR'S hand in view can be taken
     for the student's own (EXTRAPOLATION from how the tracking works; device check H-10).
  7. It depends on a system setting on every headset, and a controller put down for a moment flips the input mode.
  8. `setupControllers` wraps `source.gamepad` in a `GamepadWrapper` without checking for a hand source: it would have
     to be guarded.
- Effort. L, mostly device time.
- Recommendation. CONTROLLERS FIRST, and no hand tracking in the competition build (UI-74 stays). The one moment where
  bare hands would beat controllers is a mixed-reality opening shown to a jury; even there the haptic heartbeat is the
  stronger cue.

### (j) Passthrough (an `immersive-ar` session) for an opening scene

- Facts (WebXR Device API as this reviewer knows it; the specification was not re-read today). The session mode is
  fixed when the session is requested; there is no call that changes it. A second immersive
  session cannot start while one runs, and starting one needs a user action on the page: for a first-time student that
  is a walk through the 2D browser in the middle of the lesson. So one visit can move between passthrough and VR only
  INSIDE one `immersive-ar` session: the page draws an opaque backdrop when it wants "VR" and leaves pixels transparent
  when it wants the room. The page never receives camera pixels (MAKER), which matters for the school's consent.
- What changes in `src/render` (quest-render-engineer's files; described, not designed, here).
  1. Clear: in an `alpha-blend` session three r165 clears to transparent whatever `scene.background` holds
     (`WebGLBackground.js`, read). Route V's backdrop is today the clear colour plus the fog colour, so every "VR" part
     needs an opaque backdrop MESH (one inside-out shell, drawn last at far depth, carrying the environment colour and
     the world-fade / calm-glass mix). +1 draw; fill only where nothing else was drawn.
  2. The fade room -> lesson world needs no blended layer: the backdrop is drawn opaque, writing colour times a and
     alpha a (the context is premultiplied, MEASURED); the compositor does the mix.
  3. The world fade and the calm glass are mixes inside the world materials. Over passthrough a fogged or faded object
     turns into a flat patch of the fade colour, so in the passthrough part fog is off and a calm view HIDES the virtual
     content (a dissolve variant or a cut) instead of tinting it. The real room is then the rest frame.
  4. Blended materials (the glass body) show the room through them: correct and attractive. The drawn hands must be
     hidden in passthrough (the student sees real hands and real controllers).
  5. `xr.js`: the mode in three places, the page button, the emulator check; preset `mr=1`, default stays `immersive-vr`.
- Performance. UNKNOWN. In one session the compositor's passthrough layer stays on under our opaque pixels, so the ride
  and the section would pay its cost too; Meta states only that passthrough can reduce access to the higher CPU / GPU
  levels. A same-scene A/B on the headset is the first step (H-9).
- Headless. IWER grants `immersive-ar` with `alpha-blend`: assert alpha 0 where the room should show and 1 over the
  world; composition shots over a flat page colour.
- Fallbacks. `isSessionSupported('immersive-ar')` false, the preset absent, or a dim room: today's opening.
- Classroom. Students see each other (distraction), and see their desk and neighbours (fewer collisions: an argument for
  passthrough during bench work). Boundary behaviour in an AR session: unknown (H-9).
- Effort. xr S-M, render M, qa S; L overall because of the device unknowns.
- Rules. UI-08 / UI-13 (fade and calm in the passthrough part); UI-20; D-048 / D-054 backdrop; PERF_BUDGET part C row 23;
  a new decision for the session mode.

### (k) The student's own body

- Hands always visible: free with (a); they are rest frame, so they stay in the calm view, as UI-20 already allows for
  controllers.
- "Look down at your own chest": NOT recommended. The chest is 80-90 deg below the eye line; the headset shows 50 deg
  downwards (MEASURED field of view), so the head must flex 40 deg or more with 514 g on the face; the heart would be
  0.25-0.30 m from the eyes, the nearest thing in the lesson; the student has no drawn body, so it floats under the
  chin; in passthrough it is painted over the shirt (no occlusion); its place is a guess of +-5 cm.
- Instead (S, 60-80 lines): "put your hand on your chest": a controller held for one second in a box in front of the
  sternum plays the lub-dub in THAT hand, with the sound. No near picture, no neck flexion. It is a model beat, not the
  student's pulse: the line must say so (bio).

### (l) A workbench at arm's reach versus today's far stage

- Reach decides the distance, not the layout: object surfaces 0.26-0.37 m in front of the eye plane (part 3.1). The
  2 m wide section (M 145 at 1.30 m) cannot come to the hands; what comes to the hands is small (a heart, tokens, tools,
  a key pad, a 0.3 m piece of artery if art builds one). So: HANDS NEAR, STAGE FAR. The far stage keeps its place.
- Angles are no longer stable. Everything on the far shell is laid out in degrees and holds for every posture; a near
  object moves 10-14 deg when the student slumps 0.10 m (part 3.2). Near objects are therefore placed in METRES relative
  to E and audited from E and E - 0.10, like the section, with their own audit.
- The far UI and the near objects share the lower view. With the tray low (top at E - 0.40) and rest objects at most
  0.10 m tall, nothing at rest reaches above -32.8 deg even for the slumped student: 9 deg under the pause handle's row
  and 14.5 under the card's bottom. The heart on its stand (centre E - 0.30, 0.33 m ahead, 0.03 m to the right) tops out
  at -20.7 deg for the slumped student: 2.4 deg under the card and strip, 6.5 deg of yaw beside the handle, but over the
  skip chip's place when the chip is out (part 3.2). A held object WILL pass in front of the handle: that is the
  student's own act; the thumb buttons still pause.
- Cockpit. On route V the console ring is gone (D-047). A small open tray is a near, still object: good for the rest
  frame (RC-04), and not the ring the owner disliked. In the ride pod it must stay inside the sill.
- Text. Nothing to read on the bench (RU-07): pictograms of at least 40 mm (4.9 deg); names are spoken and shown as one
  line on the far card. A "hands layout" of the far UI (one caption line, switched under a covered frame like
  `sectionUi`) keeps the card out of the way.
- Neck. Looking at the tray needs the head 20-30 deg down (ESTIMATE). Pick up low, work with the object lifted, see the
  large result on the far stage; results that follow an action within a second should show ON the held object.
- Effort. M (`bench.js`, the hands layout hook, the audit), plus art and lesson.
- Rules. UI-42, UI-43 / UI-120 bands (a metric hand shell beside the angular zones), UI-46 (how much is on the bench at
  once), UI-50 / J.21 ("never covered" by app-placed content), UI-159.

---

## 3. Comfort and classroom

### 3.1 The reach envelope to adopt

UI-70 holds extrapolations because R4 found no reach table for this age. One exists: Snyder et al. 1977 (University of
Michigan, US children, served by NIST as "AnthroKids"), values in cm, both sexes (MEASURED by that study; read
2026-12-11):

| Age (years) | Frontal grip reach: 5th / 50th / 95th (n) | Eye height, sitting: 5th / 50th / 95th (n) | Stature: 5th / 50th / 95th |
|---|---|---|---|
| 12.5-13.5 | 57.6 / 64.3 / 71.6 (97) | 61.2 / 68.0 / 75.1 (107) | 142.1 / 154.5 / 167.6 |
| 13.5-14.5 | 59.4 / 66.6 / 74.1 (80) | 64.0 / 71.6 / 77.6 (89) | 147.0 / 159.4 / 173.6 |
| 14.5-15.5 | 61.3 / 67.6 / 73.4 (87) | 66.8 / 73.6 / 80.5 (81) | 151.5 / 163.6 / 177.6 |

Frontal grip reach = from the wall behind the back, shoulder held against it, to the centre of a gripped handle, arm
horizontal. Eye height, sitting = above the seat. Lateral grip reach (wall at the far shoulder to the grip), same ages:
50th 86.1 / 88.6 / 90.6, 95th 96.0 / 97.5 / 99.1.

Limits of this source: US children of 1977, not Mongolian children of 2027 (EXTRAPOLATION; the smallest student of the
class decides, H-1). Three body offsets below are ESTIMATES of this review: the eye is 0.17 m in front of the back
plane, the shoulder joint 0.08 m in front of it and 0.18 m below the eye.

COMPUTED from the table: arm length (joint to grip) of the smallest student (5th percentile, 12.5-13.5) = 0.576 - 0.08 =
0.50 m. Position of the PALM in front of the eye plane, at a height h below the eye, using a share k of that length:

| Student | k | h 0.18 m | h 0.28 m | h 0.38 m | h 0.45 m |
|---|---|---|---|---|---|
| Smallest (5th, 12.5-13.5) | 0.75 (easy) | 0.28 | 0.27 | 0.22 | 0.17 |
| Smallest | 0.85 (stretch) | 0.33 | 0.32 | 0.28 | 0.23 |
| Smallest | 1.00 (limit) | 0.41 | 0.40 | 0.36 | 0.33 |
| Median (13.5-14.5) | 0.75 | 0.35 | 0.34 | 0.30 | 0.26 |
| Tallest (95th, 14.5-15.5) | 0.75 | 0.40 | 0.39 | 0.36 | 0.32 |

ENVELOPE v1 (proposed; viewer-relative: forward = seat-forward, origin under the live eyes; DC-UI-10 = H-1 confirms):

| Zone | Palm (grip centre) in front of the eye plane | Below the eye | From the midline | Use |
|---|---|---|---|---|
| REQUIRED | 0.16-0.27 m | 0.18-0.38 m | at most 0.22 m, at most 0.05 m across it | every grab, touch, stroke and squeeze a step needs |
| OCCASIONAL | up to 0.33 m | 0.10-0.45 m | at most 0.30 m | optional, at most 2 s, never required |
| NEVER | beyond 0.40 m, above the eye, below 0.45 m, behind the body | - | - | - |
| Object surfaces (palm + 0.10 m tool tip or fingertip) | REQUIRED 0.26-0.37 m | 0.18-0.40 m | - | where keys, sockets, handles and the heart stand |

The head stays within 0.15 m of E and no step asks for a lean (UI-70's own clause). Slant distance from the eye to a
required object surface: 0.32-0.55 m.

Check against UI-70: its "0.25-0.40 m in front of the shoulder line" is 0.16-0.31 m in front of the eye plane, and its
"0.15-0.45 m below eye height, within 0.25 m of the midline" matches. The extrapolation was sound; what it lacked is
the statement that it bounds the PALM, and that a drawn tool tip buys 0.10 m.

Side finding. With the same table, a seated 13-year-old's erect eye height on a 0.42 m chair is 0.42 + 0.680 = 1.10 m at
the MEDIAN and 1.03 m at the 5th percentile (chair height is an ESTIMATE). UI-02 accepts 1.10-1.80 m and distrusts the
floor below it, and AGENTS.md plans with 1.10-1.35 m. Up to half of the youngest students may fall under the bound.
Reach and UI are unaffected (both are E-relative), but the floor disc and the log flag are. Check on the headset:
read `getPlacement().eyeHeight` for three seated students.

### 3.2 Bench geometry v0 and its angles (COMPUTED; to be re-derived with a twin model in the build)

| Item | Place (d = in front of the eye plane, h = below E) | From E: elevation, slant | From E - 0.10 |
|---|---|---|---|
| Tray, far / near edge | d 0.40 / 0.18, h 0.40 | -45.0 / -65.8 deg | -36.9 / -59.0 deg |
| Rest object, centre / top (0.10 m tall) | d 0.31, h 0.35 / 0.30 | -48.5 deg, 0.47 m / -44.1 deg | -38.9 deg, 0.40 m / -32.8 deg |
| Heart on its stand, top / centre / bottom | d 0.33, x +0.03, h 0.225 / 0.30 / 0.375 | -34.2 / -42.2 / -48.5 deg, 0.45 m | -20.7 / -31.1 / -39.7 deg, 0.39 m |
| Heart held up to look at | d 0.30, h 0.18 | -31.0 deg, 0.35 m | -14.9 deg, 0.31 m |
| Key pad centre | d 0.33, h 0.30 | -42.3 deg, 0.45 m | -31.2 deg, 0.39 m |

Against the far UI of route V (card and strip bottoms -18.25 deg, handle row -19.25..-23.75 at yaw -16.25..-11.75, skip
chip yaw +7..+21.5): rest objects are clear in both postures; the heart on its stand spans yaw -5.2..+15.3 and is clear
of the handle and 2.4 deg under the card for the slumped student, but stands over the skip chip's place. Proposed
audit `bench-clear`: no object AT REST overlaps `UI_Handle`, the card, the strip or an offered target from E and
E - 0.10; held objects are exempt. The lower edge of the headset's view is 50 deg below the head's forward (MEASURED),
so with a level head the near half of the tray is out of view.

### 3.3 Neighbours, desks, the boundary

- Sideways. A palm at most 0.30 m from the midline, a controller of about 0.10 m and an elbow that swings out give a
  working half-width of about 0.40-0.45 m per student (ESTIMATE). Chairs at least 1.2 m apart centre to centre for
  hands-on work (R4 Q9 computed 1.0 m for the ray lesson); 1.0 m only with a wall or an empty seat on one side. A fully
  stretched sideways arm reaches about 0.75-0.87 m from the midline (COMPUTED from the lateral grip reach less an
  estimated half shoulder breadth, plus the controller), so no realistic spacing protects against a fling: the design
  keeps every action on the midline, rewards no speed and builds no toss.
- Shared double desks (two students about 0.6 m apart) are NOT safe for grab work: one student per desk, or alternate
  seats, or half the class at a time. Teacher guide and worksheet change accordingly (lesson-designer).
- The real desk. The REQUIRED zone lies 0.18-0.38 m below the eye, that is 0.65-0.85 m above the floor for the smallest
  student: exactly where a desk top is. Chairs are pulled back or turned away, at least 0.6 m of free space in front of
  the chest. Today's rule that a ray works "with the hand resting on the lap or the desk" (UI-71) does not cover this.
- Boundary. The Stationary boundary is reported as 1 m x 1 m round the place where it was made (R4 CL-54, unverifiable).
  A palm 0.27 m ahead plus the controller stays inside 0.5 m only if the student sits at its centre. Whether a required
  reach shows the grid is a device check (H-5); if it does, the envelope shrinks, never the boundary rule.
- Wrist straps on both hands, always. A controller that is dropped is the likeliest damage in a hands-on class.

### 3.4 Standing

UI-02 places a standing student and the envelope is E-relative, so nothing in the layout changes. A standing student can
step and turn, so hands-on standing needs at least 1.5 m to every neighbour and an adult watching. Default stays seated.

### 3.5 Fatigue and near vision

- Arms. Held-up arms tire quickly ("gorilla arm"; Hincapie-Ramos et al. 2014 found the least consumed endurance
  with the arm bent, ADULTS; the plane's position could not be read, the snippet was cut). Budget (EXTRAPOLATION): a hand above the lap for at most 20 s per
  action, hands back in the lap while watching, at most 4-6 minutes of manipulation in a 12-15 minute visit.
- Continuous squeeze or grip: UI-67's 5 s limit applies; small hands tire on the grip button first, so the trigger
  always works too, and "tap instead of hold" becomes "press to take, press to let go".
- Eyes. Near objects are looked at from 0.32-0.55 m; no text there; bouts of about 30 s, then a look at the far stage.
  No source for these limits at this age: H-3.
- Neck: part 2 (l).

### 3.6 Calm view, pause, hidden session, lost tracking while something is held

One rule (DECISION, in the spirit of UI-22 and UI-67): a calm state ends every grab, squeeze and stroke as a RELEASE TO
HOME. From the press the object stays where it is; under the complete glass it is put back in its home socket (a swap
under cover, UI-10); the drawn hands stay visible. On "continue" everything already placed is still placed, a
half-filled gauge has fallen back, a wire keeps its position, and nothing is in the hand. The heartbeat haptic stops with
the heartbeat. Hidden or blurred session: the same. Tracking lost while holding: the object freezes for the 0.3 s grace,
then eases home; it never drops. The thumb buttons enter the calm view while holding, as they do during a hold today.

### 3.7 Left- and right-handed students

No hand is special: either hand grabs, both may hold. Sockets, tools and the token tray are mirrored with the writing
hand of S0-02 / W0, like the control slot today; the pause handle stays where it is. No step may NEED two hands or a
hand change; a second hand may only make something easier (hold the heart in one, pinch with the other).

### 3.8 One working controller, and the mouse

| Verb | One controller | Mouse |
|---|---|---|
| Grab, carry, place | the same, one hand | click the object, click the zone (choose-then-place) |
| Hold and turn | take, let go (it floats 3 s), take again | click to take, drag to turn |
| Pinch the artery while holding | put the heart on its stand, then pinch there | click and hold on the artery |
| Analog squeeze | the same | hold: the value ramps into the band; wheel for fine control |
| Touch / key pad | the same | click |
| Rail and twist | strokes with one hand; twist with the same wrist | drag along the rail; wheel = twist |
| Rub | the same | drag over the patch |
| Calm | thumb button | Space |

A step that cannot be written into this table does not ship.

---

## 4. Frame budget and byte gate

### 4.1 Frame

| Risk | Why | What to do |
|---|---|---|
| Judder of hand-held objects | Reprojection corrects head turns, not objects in the hand; a dropped frame shows as a stutter of exactly what the eye follows | Hands-on beats are measured with `fps=1` while a hand moves (H-7); no heavy beat (ride, section at full population) together with a held object until measured |
| Lag | Any filter on a held object reads as rubber | Parent to the grip space in the frame's own update; filter derived readings only |
| Draws and programs | Low: about -10 draws per eye if gloves replace controller models; bench, tokens, pad, gauge +6 to +10; programs +0 to +2 (34 of 40 at the last ledger) | Reuse the rest-frame, marks and plate programs; shrink instead of a dissolve for the near guard |
| Fill | A held heart is under 4 % of the eye buffer, hands about 1 % each, the tray up to 14 % when looked at; near objects are drawn first and save far fragments | None needed; render re-checks |
| Foveation | Bench work happens low in the view, where fixed foveation is coarsest (R3 CL-27) | render decides the level for hands-on beats |
| Haptic calls | Resistance at 20 pulses a second per hand, each a promise | Cap at 20 Hz; none in rides (UI-150) |
| Hand tracking, passthrough | Unknown system cost; per-frame garbage from joint poses | Not in the classroom build; A/B first |

### 4.2 Bytes

Route V student JS: about 500,3xx of 505,000 B gzip after V4 (as briefed; not re-measured here): about 4.7 kB left.

| Set | Stand-alone gzip (ESTIMATE) |
|---|---|
| First slice: grab + hands + heartbeat + squeeze | 8-12 kB |
| + touch pad, bench, chest touch | +3-4 kB |
| + rail and twist with the wire model, rub, rhythm | +7-9 kB |
| All recommended verbs | 18-25 kB (about 15-20 kB inside the bundle) |
| Lesson content of new beats (strings, pictures, sim, art) | other owners; several times the input layer |

Levers, largest first: (1) route V loads `boot-scene1` (50,103 B gzip in `v/`, Scene 1's world and script, never shown:
PERF_BUDGET E.1.0 "further levers, not taken"); (2) V4's page and quiz code that a hands-on V5 drops (lesson-designer);
(3) the controller-model factory, 3-4 kB, if gloves replace the models; (4) beat chunks loaded after the start.
A dev scene (`?dev=hands`) costs the gate nothing: route V's bundle builds only the play driver.

### 4.3 Could later beats load after the lesson has started?

Yes, technically: webpack `import()` chunks already exist, a fetch does not disturb an XR session, and D-050 item 4 has
already decided it for narration audio. Conditions from the input and comfort side:

1. Fetched early, used late: every later chunk is requested as soon as the opening is interactive, in story order.
2. Evaluated and warmed only under cover: its programs compile under a world fade or the calm glass (PERF_BUDGET E.3),
   never in a visible frame and never while something is held.
3. No dead end: a beat whose chunk has not arrived shows the still "one moment" line (UI-08) and, after a set time, its
   already-loaded plain form (press and fade); the driver runs the route with each late chunk blocked.
4. The hands-on input core belongs to the START set (the first beat is hands-on); tool verbs travel with their beats.
5. There is no service worker in the build today: every visit fetches again; a class reload falls back on the HTTP cache.
6. UI-90 / UI-115 and `audit:no-network` ("0 requests after load") must be rewritten: only declared late files of the
   lesson's own origin, nothing else, nothing after the last beat's chunk.

### 4.4 What the gate should then measure

| Gate | Measures | Why |
|---|---|---|
| START | Bytes in transit until the VR button is enabled and the first beat can be completed with the network cut | The promise "starts on a weak school network"; smaller than today's 505 kB |
| VISIT | All bytes a full visit fetches | The classroom total: at 5 Mbit/s shared by 30 headsets each gets 20.8 kB/s; at 1 Mbit/s shared by 15, 8.3 kB/s (COMPUTED from R7's table) |
| ARRIVAL | For every beat k: the bytes needed up to and including beat k, divided by the reference rate, are less than the planned time at which beat k starts | A late chunk that is late is a stall inside the headset; 12 minutes of speech at 32 kbit/s is 2.9 MB, more than the whole path today |
| LATE CHUNK | Largest late JS chunk (parse and compile under cover), and "0 program compiles in a visible frame" | The hitch rule |
| FALLBACK | The route completes with each late file blocked | No dead end |

Today's two numbers (JS gzip of main + boot chunks; the uncompressed headset path) then describe the START set only.

---

## 5. The raw ideas M-01..M-25

Effort is the input layer's; "others" names the owners whose share is larger.

| Id | Effort | Main risk |
|---|---|---|
| M-01 Hands in the world | M | Reach of the smallest student; ray / hand confusion (solved by two shells) |
| M-02 Hold the beating heart | S after M-01 | Does the pulse read as a heartbeat (H-2); near vision (H-3) |
| M-03 Pinch a coronary artery | S-M | Best with two hands, so the one-hand path (stand) must feel as good; bio rules on "pales, weakens, recovers" |
| M-04 Be the heart (squeeze in rhythm) | S | The pulsing flow must stay an exhibit (RC-08, UI-06) |
| M-05 Dye test with a syringe | M; others L | The dye in the stream: sim and art cost, and RC-05..RC-07 for a swirl near the student |
| M-06 Twin experiment | S-M; others L | Not input: the habit-to-growth model (bio), two sections in one view, bytes |
| M-07 Caliper, flow meter | M | Precision with a hand tool; the number must be read on the far card |
| M-08 Cap test | S-M | A tear at arm's length against RC-15 (rupture at 3 m or more, announced); no gore |
| M-09 "Can you wipe it off?" | S (ray-brush), M (near) | Must not complete by accident (trigger held, minimum path) |
| M-10 Pump your arms | S to build | Classroom collisions: not recommended; use M-04 at a faster pace |
| M-11 You are the white cell | M-L; others L | The richest idea and the largest cross-team cost; a hand avatar that lags ("heavy") must stay under about 0.15 s; the close-up is far, so it is remote handling unless art builds a near slab |
| M-12 A ride with a job | M | Targets in a moving world break UI-150 and RU-13; following moving things during vection is the known sickness trigger (R4 CL-66, CL-67): only at the stops, after a new adult ride test |
| M-13 Dial 103 | S-M | Poke depth for novices; UI-115 wording |
| M-14 Guide wire by hand | M | Twist steering is hard to discover; rescue time 4-6 minutes |
| M-15 Balloon by squeeze | S | Width of the band on a short trigger (H-4) |
| M-16 Score = muscle saved, on a clock | S | Time pressure plus reach means flailing; against UI-71 and UI-81; fear (R4 Q11). If adopted: the clock counts decisions, never hand speed |
| M-17 Sort by dropping | S after M-01 | Clutter: one or two tokens at a time, bins inside the envelope |
| M-18 Build a healthy day | S-M; others M-L | Content model and bytes |
| M-19 The quiz as actions | S | Regions must be unambiguous (4 cm near, 3 deg far) |
| M-20 Build the plaque on a bench | S-M | Logic exists in `build-kit.js`; art needs near-field pieces; not in the route V bundle |
| M-21 Mixed-reality opening | L | One session for the whole visit; unknown cost; distraction; dim rooms |
| M-22 A guide with a voice and a mission | S | Audio bytes (part 4.4), a noisy room |
| M-23 Game feel | S-M | UI-81 and UI-84 are the owner's to loosen; a haptic budget |
| M-24 Look-and-touch scanner | S | "Touch" works only on near things; far things are "point and hear"; clip count |
| M-25 Less text | none | Narration becomes load-bearing; one caption line stays |

---

## 6. Recommendation

### 6.1 The interaction model: "two shells, drawn hands, magnetic objects"

1. Controllers first, both live, either hand. Every step completes with one hand and with the mouse.
2. HAND SHELL (object surfaces 0.26-0.37 m in front of the eye plane): grab, squeeze, touch, slide and twist with a drawn
   glove-and-handle or a tool head. RAY SHELL (1.25 m and beyond): aim and press, as today, for far targets and the
   always-present controls. Nothing interactive between 0.6 and 1.0 m. The ray is hidden while a hand is near or full.
3. Magnetic, not physical: generous radius, proximity highlight, one authored hold pose, snap zones, objects that float
   and return home. Nothing falls, nothing is thrown, nothing has to be picked up from the floor.
4. Trigger OR grip takes; the trigger alone squeezes; thumb buttons always pause.
5. The hand feels: heartbeat in the holding hand, resistance that follows a squeeze, a tick on contact and on a snap.
6. Hands near, stage far: the action in the hand, the large consequence on the far stage, one caption line, a voice.
7. Unchanged: the seat frame never moves, no app-driven motion within 0.75 m, calm is one thumb press away and now also
   puts things home, no hand tracking, no vignette, no step completes by nearness.

### 6.2 The smallest set of verbs

| Verb | Covers | Without it |
|---|---|---|
| V1 Grab, carry, place | M-01, M-02, M-06, M-17, M-18, M-20, M-24 | no hands-on at all |
| V2 Analog squeeze with resistance | M-15, M-04, M-03, the syringe of M-05 | the hand only moves things, it never works |
| V3 Heartbeat in the hand | M-02, M-03, (k) | the heart is a prop, not a living thing |
| V4 Touch / poke | M-13, M-08, M-19 | one beat (the call) falls back to a ray |
| V5 Slide and twist | M-14, a time lever for M-06, M-07 | the rescue stays "hold the lever" |

V1 + V2 + V3 is the smallest set that changes the answer to "is this a recording?".

### 6.3 Order

1. V1 + V3 + the drawn hands + the tray (the first slice below, with V2 for the pinch).
2. V2 on the balloon (S) and "be the heart" (S).
3. Tokens and zones for the twin experiment and the risk sort (input S; lesson, sim and art lead).
4. V4, the key pad.
5. V5, the wire.
6. The rub as a ray-brush; the chest touch.
7. Only if the owner asks after trying the above: the mixed-reality prologue, behind `mr=1`, after H-9.
Not built: toss, arm pumping, fly-to-hand grab, hand tracking.

### 6.4 The first vertical slice: "Hold the beating heart" (NOT built in this task)

Link: `https://<LAN>:8081/?dev=hands` on the dev server (or a frozen 8082 worktree), keys `hand=left|right`, `tap=1`,
`eye=`. About 60-90 seconds, no student text (so no string needs a review to put it on the owner's head; what the heart
is SHOWN doing still needs the bio ruling on M-03 before any student sees it).

What the owner does: sits; sees two gloves instead of controllers; a small tray and the beating heart on its stand in
front of the chest; reaches out, the heart lights up near the hand; squeezes trigger or grip: it is in the hand and the
hand feels lub-dub; turns it, sees the coronary arteries; touches the LAD with the other hand (or sets the heart down
and touches it there) and squeezes slowly: the muscle below pales with the squeeze and the beat in the hand weakens;
lets go: it recovers; puts the heart back or simply opens the hand: it floats home. A thumb press at any moment: calm,
the heart is back on its stand.

Why this one: it tests the five unknowns that decide everything else, in a minute: first-try grab by a novice, graded
haptics, the reach envelope, near-vision comfort, analog control. It is also outcome 1 of the teacher's spine (where the
coronary arteries are and what they do).

Files I would create:

| File | Holds |
|---|---|
| `src/core/grab.js` | Per-hand grab state, candidates, hold pose, snap zones, float-home, release on calm / hidden / lost tracking, mouse path, events |
| `src/core/hands.js` | Drawn hands and tool heads on the grip spaces, pose from trigger and touch flags, ray suppression |
| `src/core/reach.js` | Envelope v1 as constants, E-relative placement helpers, `inEnvelope`, the numbers the audit reads |
| `src/core/bench.js` | Tray, stand, sockets (rest frame), the hands-layout hook for the far UI |
| `src/core/squeeze.js` | Analog trigger / grip reader, hysteresis, derived reading, tap and mouse fallback |
| `src/core/haptic-patterns.js` | Heartbeat on the beat clock, resistance follower, contact and snap ticks (on `haptics.js` `pulse`) |
| `src/dev/scene-hands.js` | The slice and its scripted driver (both hands, one hand, mouse, calm while holding, disconnect while holding, stubbed actuators), a dev-only pose recorder for adults |

Files I would edit: `src/core/interactions.js` (per-pointer `suppressed`, real handedness), `src/core/xr.js` (grip
access, optional model swap), `src/core/haptics.js` (new rows). Needed from others: a glove-and-handle mesh and a
highlight on the heart (cell-lookdev-artist), a beat callback from `src/sim/cardiac.js` (hemodynamics-sim-engineer),
warm-up registration and a program count (quest-render-engineer), audits `grab-semantics`, `grab-envelope`,
`bench-clear`, `haptic-twins` (qa-verifier), the M-03 ruling (biomedical-content-expert).

Done when: the driver passes in the emulated-XR frame with left only, right only, both, and in the desktop frame with the
mouse; `tools/shot.sh` evidence of idle, near, held, pinched, calm in both frames and from E and E - 0.10; draws and
programs reported; H-1..H-7 queued with instructions. Effort: M for xr; S each for art, sim, qa.

What the slice logs for the owner (dev only): tries per successful grab, seconds to the first grab, k (share of arm
length) at each grab from the head-to-hand distance, largest head displacement from E, smallest head-to-object
distance, the squeeze curve.

### 6.5 Rule amendments

| # | Rule | Today | Proposed |
|---|---|---|---|
| 1 | UI_RULES rule 8; CONCEPT section 4 | One controller: aim, press, hold; no grab | Two shells; near things are grabbed, squeezed, touched; every step still completes with one controller in either hand or the mouse; no dwell, no thumbstick, no hand tracking |
| 2 | E.1 input table and its "ignored" list | Aim, press, hold, calm | Add grab / carry / place, squeeze (analog), touch, slide and twist. Still ignored: thumbstick, thumbrest, menu, hand pinch, dwell, gaze, voice. Leaning is still never required |
| 3 | RU-12 | Selection by ray and trigger | Stays for far targets; direct handling for near ones (R4 Q8 already allowed touch props within 0.45 m) |
| 4 | UI-60 | No step needs two hands, a particular hand, the grip, a second controller | Keep all but "the grip": trigger OR grip takes; never grip only |
| 5 | UI-61, UI-65 | One press or hold at a time; the other trigger ignored | True for ray presses; each hand may also hold one object; a near or full hand makes no far press |
| 6 | UI-64 | A ray for every tracked controller | Hidden while the hand is near something or holds something |
| 7 | UI-67 | Holds of at most 5 s; tap option | Also squeezes and carries; the option becomes "press to take, press to let go" |
| 8 | UI-68 | No grip-and-turn | Levers, rails and twist allowed as bench tools |
| 9 | UI-70 | No touch props; extrapolated envelope | Envelope v1 of part 3.1 with its source; DC-UI-10 activated |
| 10 | UI-71 | Hand rests on the lap or desk; no speed measured | For ray targets; hands-on needs free space in front; a pace is not a race; speed is never rewarded |
| 11 | UI-42, RU-08 | Nothing on the near console; ray targets at 1.0 m or more | Hand shell for touch props; RU-08 unchanged; nothing interactive at 0.6-1.0 m |
| 12 | UI-43 / UI-120 bands, UI-46 | Angular zones; 2 instruments | A metric hand shell beside them; at most 6 grabbables and 1 tool per hand on the bench |
| 13 | RC-09, UI-07, A.2 "nearer than 0.75 m: nothing that moves" | Absolute | Exempt: the drawn hands and anything moved by the student's own hand; app-driven motion still forbidden there; a held object shrinks away inside 0.22 m of the head |
| 14 | UI-14, RC-15 | Nothing slides or flies | A small prop may ease into the hand (0.1 s), into a zone (0.15 s) and home (0.4 s), never towards the head; a key may travel 8 mm |
| 15 | UI-77 | Completes only by a press or a hold | Or by a completed hand action (placed in a zone, a squeeze held in its band, a stroke to its stop, a rub of minimum path); never by nearness, hover or touch alone |
| 16 | UI-20, UI-22, UI-23 | Calm pauses; a hold ends as a release | Calm, hidden and lost tracking end a grab as a release to home under the glass |
| 17 | UI-50 / J.21, UI-159 | The always-present control is never covered | Never by app-placed content; the student's own hand or held object may pass in front; thumb buttons always pause |
| 18 | UI-72, haptic table; SOUND_LIST SQ-17 | No haptic heartbeat; no activity over 5 s without a gap | Rows: heartbeat (only while the heart is held or the hand is on the chest), resistance (at most 5 s), contact, snap, texture; "gap" defined |
| 19 | UI-75, UI-76 | One controller missing; desktop | Table of part 3.8 becomes the rule |
| 20 | UI-115 | Nothing needs typing | A drawn pad of digit keys is allowed; no text field |
| 21 | UI-81, UI-84 (only if M-16 / M-23 are taken) | No score, no timer, quiet success | Owner's choice; from this side: no reward for hand speed |
| 22 | UI-150 (only if M-12 is taken) | No world target while the ride moves | Not recommended; a new adult ride test first |
| 23 | UI-90, UI-115, `audit:no-network`; PERF_BUDGET E.1 | No request after load; two byte numbers | Declared late files only; the gates of part 4.4 (follows D-050) |
| 24 | K.1 audits; DEVICE_CHECKS; AGENTS.md comfort list and the xr brief; TEACHER_GUIDE | `no-grab` (not implemented) | `grab-envelope`, `grab-semantics`, `grab-one-hand`, `bench-clear`, `haptic-twins`; `hands-ignored` finally implemented; spacing 1.2 m, straps, desks cleared |

Not amended: RC-01 / UI-01 (the seat frame), RC-10 (fades), RC-12 / UI-21 (calm), UI-12 (nothing head-locked), UI-29 (no
vignette), UI-74 (no hand tracking), RU-07 (no reading under 0.75 m), UI-88 (no poses logged).

### 6.6 Device checks to queue (proposed; the main session assigns ids and copies them into DEVICE_CHECKS.md)

| # | Check | Who, how | Pass |
|---|---|---|---|
| H-1 (= DC-UI-10) | Reach and first grab | The slice; the smallest and the tallest student available, then the owner; seated back, each hand; read the dev log | Every socket taken without a lean (head within 0.15 m of E), k at most 0.85, first grab within 10 s without help |
| H-2 | Haptic ladder and heartbeat | Strengths 0.2 / 0.4 / 0.6 / 0.8 / 1.0 in each hand; then hold the heart 30 s; then the resistance ramp | Three or more levels told apart; "a heartbeat", not "a buzz"; the ramp felt as rising; not unpleasant after 30 s |
| H-3 | Near vision | Hold and turn the heart for 60 s at one's own distance; eye comfort 0-10 before and after; include a student with narrow-set eyes | No double image; comfort drop of 2 or less; the preferred distance noted |
| H-4 | Analog trigger | Hold the needle in the band 3 x 3 s with each hand; trigger against grip; read the value at which `selectstart` fires | Two of three first tries succeed; the band feels fair |
| H-5 | Boundary | Stationary boundary made at the seat; every required reach of the slice | No grid, no passthrough bleed |
| H-6 | Calm while holding | Thumb press with the heart in the hand, eyes closed | Calm within 1 s; on "continue" the heart is on its stand; nothing dropped or jumped in view |
| H-7 | Frame time with a moving hand | `fps=1`, 3 s windows while turning the heart; gloves against controller models | p95 within the budget; no missed frame in the window |
| H-8 | Neighbours | Two seated students do the slice at 1.2 m and at 1.0 m | No contact at 1.2 m; contacts at 1.0 m counted |
| H-9 (only for `mr=1`) | Passthrough A/B | The same scene in `immersive-vr` and `immersive-ar`: frame time, granted rate, boundary, the alpha fade, a dim room | Decides whether the prologue is built |
| H-10 (only if hands are ever wanted) | Hand read-out | Do hands appear as sources, update rate, palm pinch, a neighbour's hand in view | Decides nothing for the classroom build |
| H-11 | Touch flags and seated eye height | Are `touched` values delivered for trigger and thumb rest; `getPlacement().eyeHeight` of three seated students | Glove pose source; UI-02's lower bound confirmed or lowered |

### 6.7 Open points for others

- Owner: gloves or tools as the look of the hands (gloves at body scale, a tool head inside the artery is this review's
  suggestion); whether scores and clocks (M-16, M-23) enter at all.
- biomedical-content-expert: M-03 (what pinching one coronary artery does and how fast it reverses), the hand-held
  heart's scale label, short strokes on a guide wire, "a model beat, not your pulse", the over-pressure message of the
  balloon band.
- quest-render-engineer: the gate of part 4.4; `boot-scene1` out of `v/`; foveation for bench work; the cost of (j).
- lesson-designer: seating and spacing in the teacher guide; a hands layout of one caption line; which far result
  belongs to which hand action.
- realism-researcher (R14 Q2, Q4): confirm or correct the platform facts of part 7 that came through search summaries.
- qa-verifier: the audits of row 24; a record-and-replay tool on IWER's `ActionRecorder` / `ActionPlayer`.

---

## 7. Sources and method

Code and data in this repository (read 2026-12-11 / 12): the modules of part 1; `node_modules/iwer/lib` (1.0.4:
`XRController.js`, `XRTrackedInput.js`, `XRHandInput.js`, `XRDevice.js`, `Gamepad.js`, `XRSession.js`, `XRPose.js`,
`ActionRecorder`, `ActionPlayer`, the Meta device configs); `node_modules/three` r165 (`WebGLBackground.js`,
`WebXRManager.js`, `WebXRController.js`); `@webxr-input-profiles/assets` (GLB sizes and mesh counts);
`.claude/state/device-reports/20261203-072944-xrinfo.json`.

External (accessed 2026-12-11):

| Source | Used for | How read |
|---|---|---|
| Snyder et al. 1977 child anthropometry, NIST AnthroKids, `math.nist.gov/~SRessler/anthrokids/data1977/` (`73.htm` frontal grip reach, `77.htm` lateral, `101.htm` eye height sitting, `97.htm` sitting height, `65.htm` stature, `descrip.htm`) | Part 3.1 | Tables and definitions read in full |
| Meta, "WebXR Hands", `developers.meta.com/horizon/documentation/web/webxr-hands/` | (i): hands as input sources, 25 joints, pinch as a button, palm pinch reserved, left palm pinch = menu = leaves the session | Through a summarising fetch; exact wording to be re-read (R14) |
| Meta, "WebXR mixed reality", `developers.meta.com/horizon/documentation/web/webxr-mixed-reality/` | (j): `immersive-ar`, transparent background, no pixel access | As above; the page names Quest 2 and Pro, not the 3S |
| Meta, hands limitations and CPU / GPU levels pages (`developers.meta.com/horizon/design/hands-limitations-mitigations/`, `/vr/essentials/cpu-gpu-levels`) | (i) lighting and occlusion; (j) "passthrough may reduce access to higher levels" | Search summaries only |
| Hincapie-Ramos, Guo, Moghadasian, Irani 2014, "Consumed Endurance", CHI '14, DOI 10.1145/2556288.2557130 | Part 3.5 | Search summary of the abstract |

Not found: a passthrough cost figure for the Quest 3S; the update rate and error of hand tracking in the Quest Browser;
the trigger value at which `selectstart` fires; the 3S's focal distance; a Meta minimum viewing distance; reach data
for Mongolian adolescents. A fetched anthropometry paper said to cover ages 12-14 covers 7-11 and was not used; a second
(Dawal et al. 2012, ages 13-17, n = 41) could not be opened.

Arithmetic: part 3.1 and 3.2 from the formulas stated there (a script in the session scratchpad, not kept); bytes from
`terser` and `gzip -9` on today's modules; download rates from R7's table.
