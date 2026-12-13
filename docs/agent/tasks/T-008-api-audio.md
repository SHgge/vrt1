# T-008 Wave B - audio API for Update 02 (sound-designer)

Status: done (built 2026-12-08 02:29 +0800; not committed - the main session commits)

Implements `docs/audio/SOUND_LIST.md` part V with bio round 2 R-13 and the D-040 re-ruling (built notes: V.12). All
calls are in `src/audio/engine.js`. No new node, panner or voice: 88 nodes, 2 `PannerNode`, at most 8 voices. Dev
scene: `?dev=u02-audio` (`src/dev/scene-u02-audio.js`; `selftest=1` = QA-SND-8; `levels=0` skips the offline renders).
Update 01 and Scenes 0-5 calls are unchanged (`docs/agent/tasks/T-007-api-audio.md`, `T-006-api-notes.md`).

## For the lesson-designer (route V, `?preview=1&u02=1`)

| Moment | Call |
|---|---|
| Anchors, once the room exists | `setBodyAnchor(Body_Heart)` (the E-003 heart inside the body: it moves with the body's scale, so one anchor serves L0-L2); `setMonitorAnchor(Pod_Monitor or Cockpit_Monitor)` (the beat at L3 and L4); `setModelAnchor(Model_Cutaway)` (L3); `setListener(camera)` as before |
| Session starts in the bright room, plinth empty (V0-01, V0-02: fit check, calm rehearsal; no beat yet) | `startAudioSession()` then `enterAudioBody({ heart: false })` |
| The body appears (V0-03 "next" -> V1-01) | `enterAudioBody({ heart: true })` or `setHeart('BODY')`: the beat goes LIVE at the model's heart with the three-beat fade-in, SND-BODY-FLOW with it |
| A zoom fade (UI-153) | `setLevel(n, { fade })` when the world fade STARTS (`fade` = its fade-out, default 0.5 s); `n` = 0..4 or 'L0'..'L4': 0 body, 1 chest, 2 the LAD on the heart, 3 the cutaway, 4 inside the LAD in the pod. Plays the SND-MAG-STEP pair of the step (L0-L1 pair 1 ... L3-L4 pair 4; the same pair back; one pair when a fade skips levels; none in a calm state). `cue: false` = no pair. The beat moves in a silent gap; every mix change happens inside the fade |
| Into the artery for a ride (V3-01 «Судсанд орох», V6-03; V5-01 «Энд үзэх») | `setLevel(4, { fade })`: GAUGE at the pod's monitor (-4, real speed), the bed through the pod's wall (waiting -2), room tone -20 |
| The ride's start press «Явах» (UI-145) | `startRide(profile, speedFactor?)` with the SAME profile object that moves `Ride_Root` (xr's `computeRideProfile()` or the sim's `createRideProfile()`; optional `speedFactor` = the sim's `rideSpeedFactor`; omitted = `RIDE_PLAN`, the planning profile 1.2 s + 3 + 12 + 3 s). Plays SND-RIDE-START at once (do NOT also play SND-UI-PRESS), schedules the bed once, plays SND-RIDE-STOP when the ease-out ends. Returns false (nothing plays) outside L4, in a calm state, or while a ride runs |
| «Цонхоор харах» / `ride=fade` (the ride as one world fade) | no ride call: `playCue('SND-UI-PRESS')` for the press; the bed stays waiting (nothing moves) |
| "Skip step" during a ride | `stopRide({ fade })` (no stop cue; bed back to waiting with the fade) + `playCue('SND-UI-SKIP')` as for every skip |
| Calm view, menu, system menu, hidden during a ride | nothing to call: the engine cancels the ride with the session state (no stop cue; the bed back to waiting under the glass). On «Үргэлжлүүлэх» nothing moves; the next «Явах» press calls `startRide()` again (from its ease-in, with SND-RIDE-START) |
| Ride status (countdown, audits) | `getRideStatus(out)` -> `{ phase: 'idle' \| 'waiting' \| 'easeIn' \| 'cruise' \| 'easeOut', ride (0..1 as the sound has it), motionIn, stopIn (s), end: 'none' \| 'done' \| 'cancelled' \| 'skipped' \| 'left', easeIn, cruise, easeOut }` (fills `out`, no allocation) |
| The cutaway at L3 (V4-04, V4-05, V5-01, V6-01, V6-02) | as Update 01: `setModelFlow`, `startLapse('decades', s, { object })`, `startTool`, `blockModelFlow` / `returnModelFlow`; the cutaway sounds only at L3 |
| Wall work at 20,000x (V4-01 to V4-03, V5-03, V5-04) | as Scenes 2-3: `enterAudioScene(2 or 3)`, `startLapse`, `startReplayStage`; play `magStep(k)` yourself for those fades; back to route V with `setLevel(n)` |
| The stairs on the in-body heart (V4-06 DEEPEN, L1 / L2) | as Update 01: `setStairs(true, { hold })` (allowed at L0-L3) |
| The finish (V7-04 -> the body room) | `setLevel(0, { fade })`, then `finishAudio()` as before if the lesson ends with SND-S5-FINISH |

Honesty line (bio R-13, FN-V-S4): SCRIPT V.note.10 «Бүх дууг компьютер үүсгэсэн.» in the body view on EVERY route
(main, short, demo) - the lesson's to place. No monitor beep exists or should be added for the ECG trace (D-040 ruling
3): the heartbeat is the only sound of the beat.

## For the hemodynamics-sim-engineer (the ride's motion profile; the hook)

The lesson passes the same profile object to the ride driver and to `startRide(profile, speedFactor)`. Both existing
shapes are read: xr's `computeRideProfile()` (`cueS`, `rampS`, `cruiseS`, `lengthS`, `shape`) and the sim's
`createRideProfile()` (`seconds`, `rampSeconds`, `cruiseSeconds`; the cue time is not in it, so the engine uses 1.2 s
unless the object carries `cueS` / `delay`: pass xr's profile, or `{ ...simProfile, cueS: RIDE.cueSeconds }`). Fields,
first match wins: delay | cueS | cueSeconds | pressToMotion | startDelay; easeIn | rampIn | rampS | rampSeconds | ramp;
easeOut | rampOut | rampS | rampSeconds | ramp; cruise | cruiseS | cruiseSeconds; total | lengthS | seconds | duration
(cruise = total - the ramps); curve | shape ('smoothstep' default | 'smootherstep'). `speedFactor(tau, profile)` (the
sim's `rideSpeedFactor`) or a `fraction(t)` on the profile: speed / cruise speed 0..1 at tau s after the motion's
start; when given, the engine samples THAT function at its breakpoints (3 inside each ease), so picture and sound come
from one function.
The heart, the pulse light and the ECG keep reading `getMonitorReading(out)` (one clock; unchanged fields).

## For the xr-interaction-engineer

The engine treats every session state but `running` (calm, pause, menu, system, welcome, blurred, hidden) as "the ride
stops": if the ride driver does not stop on one of these (e.g. `blurred`), tell the sound-designer. The ride's start
cue plays at the press, the motion starts `delay` s later (UI-145: 1.0-1.5 s).

## Read-outs (`getAudioStats()`, dev only)

`body: { u2, level, bodyFlow, bodyFilter, bodyBeats, cutawayShown, levelChanges, swells }`, `ride: { ...status, starts,
stops, cancels, skips, eventsLast, eventsMax, bedWritesInRide }`, `room.place` may be `'body'`, `gains.bedModDepth`,
`gains.farQ`.

## Evidence (2026-12-08, headless Chrome 48 kHz, cut 0, on this set alone in a fresh worktree of HEAD fb36dad, own
dev server on port 8093)

- `bash tools/check.sh` GREEN (lint 0 warnings, build, font coverage).
- QA-SND-8 `bash tools/shot.sh --timeout 300000 xr dev=u02-audio selftest=1`: 35/35 PASS (list in SOUND_LIST V.12):
  88 nodes before and after, 0 created; events per frame max 51 of 64; voices max 4 of 8; swell peaks 155-168 ms after
  the first sound (realtime), floor never 0; ride schedule 32 events written once, 0 re-writes, at most 22 events per
  frame while cruising (the beat only), bed cut-off 252 -> 202 Hz (never above 300), gain -4 dB at ride 1; calm
  mid-cruise: stage 0 within 0.35 s, no stop cue, bed back to waiting under the glass, no motion on continue, restart
  from the ease-in with SND-RIDE-START; skip and hide: no stop cue; profiles in xr's and the sim's shapes read (3 + 12
  + 3 s, 1.2 s to the motion; the sim-shaped speed-factor function sampled for the schedule).
- Offline levels (rel. REF): body flow floor -20.0 / swell -16.1 (design -20 / -16); body beat -13.0 = ROOM -13.0;
  ride bed waiting -1.5, riding -6.0 (4.5 dB under), after -1.6, cruise drift 0.0; SND-RIDE-START -10.6, -STOP -11.0
  next to RETRY -9.7, DONE -8.3; bright room tone -9.5, with the body -7.8, calm -9.5 (tone only); peaks <= -21.9 dBFS.
- Regression on the same build: `?dev=audio&selftest=1` 37/37 (events max 53), `?dev=u01-audio&selftest=1` 27/27
  (events max 48); all 288 T-006 and 320 Update 01 offline figures identical to the same renders on HEAD without this
  set. `bash tools/check.sh` GREEN again on the set alone on the newer HEAD e09587f.

## Steps

- [x] mix / cues: constants (BODY state, BODY_FLOW, RIDE, RIDE_PLAN), the two ride cues, CUE_KIND rows
- [x] core: levels L0..L4, body flow on the beat, ride scheduling, calm / skip / hide cut, read-outs
- [x] engine: API (enterAudioBody, setLevel, startRide, stopRide, getRideStatus, setBodyAnchor)
- [x] offline measureU02 + dev scene u02-audio with QA-SND-8 selftest
- [x] SOUND_LIST part V: wording fixes (R-13, D-040), built, measured levels (V.12)
- [x] verify in a fresh worktree: check.sh, three selftests
