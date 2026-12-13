# T-007 Wave B1 - audio API for Update 01 (sound-designer)

Implements `docs/audio/SOUND_LIST.md` part I with the bio rulings FN-U-S1..S5 (`docs/reviews/bio-2026-12-05-U01-round2.md`,
D-025). All calls are in `src/audio/engine.js`. No new node, panner or voice: 88 nodes, 2 `PannerNode`, at most 8 voices.
Dev scene: `?dev=u01-audio` (`src/dev/scene-u01-audio.js`; `selftest=1` = QA-SND-7; `levels=0` skips the offline renders).

## For the lesson-designer (Wave B2)

| Moment | Call |
|---|---|
| Session starts in the room (before S0-04: no heartbeat yet) | `enterAudioRoom({ heart: false, modelFlow: 1 })` after `startAudioSession()` |
| Heartbeat goes LIVE in the room (S0-04 page 1 or its successor) | `setHeart('STAND')` (or `enterAudioRoom({ heart: true })`) |
| Anchors, once the room exists | `setHeartStands({ healthy: Model_Heart_Healthy, patient: Model_Heart_Patient })`, `setModelAnchor(Model_Cutaway)`, `setMonitorAnchor(Cockpit_Monitor)` as before |
| Select a heart / clear the selection | `playCue('SND-UI-PRESS')` + `setSelectedHeart('healthy' \| 'patient' \| null)` (null = the patient's heart); the beat moves in the next silent gap (at most one beat later) |
| "Stairs" pressed (S0-07) | `playCue('SND-UI-TOGGLE', { variant: 'on' })` + `setStairs(true, { hold: s })` -> false if not in the room or the monitor is PAUSED. Second press: `setStairs(false)`. Status: `getStairs()` -> `{ phase: 'rest'\|'up'\|'hold'\|'down', rate, scheduledRate }` |
| Cutaway state (U-3) | `setModelFlow({ flow }, ramp)`: healthy / streak / narrowed 1 (the whole model's sound never changes with the narrowing, FN-U-S1); crack + platelet clot about 0.7; never use it for the closing |
| The channel closes (red clot) | `blockModelFlow()` (SND-MDL-BLOCK, 3 s); a build-game placement that closes the channel: the same |
| Flow restored after balloon + stent | `returnModelFlow()` (SND-MDL-RETURN; warm pad once per lesson, skipped if S4-06's pad has played; `{ pad: false }` = never). After a calm state during it: call it again after the 1.0 s still frame (the pad then plays again: it counts only when finished) |
| Magnifier open over a spot | `openLens({ object: spot, speed, flow })`: `speed` 1..2 = the drawn cells' speed at the spot (1 before the narrowing, up to 2 in it, 1 after it: the region after the throat is slow, F-186); `flow` 0 beyond a blockage. SND-LENS-OPEN plays at the spot |
| Move an open lens | `playCue('SND-UI-PRESS')` + `moveLens({ object, speed, flow })` |
| Close the lens | `closeLens()` (SND-LENS-CLOSE; the sound returns to the whole model) |
| Age dial run in the room | unchanged: `startLapse('decades', 6, { object: dial })` - the cutaway's flow goes off for the run and comes back after it; the hearts freeze with the session's age-dial rest |
| Room -> capsule (fade-out starts) | `dockAudio({ fade: 0.5 })` then, under the fade, `enterAudioScene(n)` / `setHeart(...)` for the inside |
| Capsule -> room (fade-out starts) | `undockAudio({ fade: 0.5 })` (the cutaway takes its current state; set it first with `setModelFlow` if it changed) |
| Build the model (S5-05) | correct piece: `buildPlace(step 1..7, { object: slot })` (+ `playCue('SND-UI-DONE')` on the last); wrong: `buildNotYet(slotIndex, { object: slot })` (plays at most twice per slot, then hint 2; returns false); new game: `resetBuild()`. Pick-up = `SND-UI-PRESS`, hover = `SND-UI-HOVER` |
| playCue forms (same effect) | `'SND-MDL-BLOCK'`, `'SND-MDL-RETURN'`, `'SND-ROOM-DOCK'`, `'SND-ROOM-UNDOCK'`, `'SND-HRT-EFFORT'` (`variant: 'off'` = down; `duration` = hold), `'SND-BUILD-PLACE'` (`variant` 1..7), `'SND-BUILD-NOTYET'`, `'SND-LENS-OPEN'`, `'SND-LENS-CLOSE'` |

Calm view and every calm state (I.8, handled inside the engine): only the room tone sounds (-10, room colour kept); the
window air, stand beat and cutaway flow are silenced by the scene stage and come back over 1.0 s; a climb ends at once
and the beat returns at 70; a running block or return is cut and its flow put back at its start (the lesson replays it
after the still frame); the model pad is cut and not counted; a dock / undock arrival mark due during a calm state does
not play; build and lens cues do not fire (they return false / are dropped). `enterAudioScene(n)` leaves the room by
itself (air, colour and cutaway off; STAND -> ROOM at the monitor; rate snaps to 70: F-164 inside).

Not changed: `enterAudioScene`, `setHeart` (new state `'STAND'`), `setBed`, every Scenes 0-5 call of T-006-api-notes.md.
SND-S5-ORDER is retired with the old S5-01 (still playable).

## For the hemodynamics-sim-engineer (cycle driver of the two hearts)

Read the one beat clock with `getMonitorReading(out)` every frame (no allocation: pass your own object). Compatible
with the T-006 fields; new and changed fields:

| Field | Meaning |
|---|---|
| `live` | false = PAUSED (calm, rest, age-dial run, hidden): freeze both hearts where they are (UI-44); never draw a stopped heart |
| `beatIndex` | index of the current beat; consecutive through any stairs ramp (none repeated or missing) |
| `sinceBeat` | s since the current beat's first sound AS HEARD (output latency already taken off) |
| `period` | CHANGED: THIS beat's period = s to the next first sound (0.857 at rest, 0.600 at the stairs' top; per beat on the ramp). Never assume a constant |
| `dub` | NEW: THIS beat's second-sound offset, s (0.320 at 70, 0.272 at 100) |
| `rate` | NEW: 60 / period, per minute |
| `phase` | sinceBeat / period, 0..1 |

Wall motion per FN-U-S4: ventricles squeeze from `sinceBeat` 0 to `dub`, relax after `dub`; atria contract from
`period - 0.10` s (about 100 ms before the next first sound). Both hearts read the same reading: they beat in phase.
`heartNeedle(t, dub)` takes the beat's `dub` (default 320 ms). Exports also: `EFFORT` ({ restRate 70, rate 100,
upBeats 8, downBeats 12 }), `dubForRate(rate)`. `subscribeBeat(fn(index, part))` announces part 1 at each beat's own
offset. Supply overlay or the shortfall on the stairs: drive it from `rate` ((rate - 70) / 30) or `getStairs().phase`.

## Engine-wide fix made in this wave (affects Scenes 0-5 too)

`cancelAndHoldAtTime(t)` inserts no event when a parameter's last event has already finished (Web Audio spec), so a
linear ramp written after an idle stretch started at that old event's time: in effect a step instead of a ramp of at
least 0.4 s (seen in the offline render of SND-MDL-RETURN; it applied to every `setBed`, `setHeart`, calm and scene ramp
of the engine). `holdParam` now pins the value at `t` from a record of the last tracked sequence (`noteEnd`, src/audio/
cues.js); every chain parameter starts with a record of its build value. No call changes; ramps now start when they are
written. The T-006 selftest (`?dev=audio&selftest=1`) was re-run on it (see the hand-back).

## Evidence

2026-12-05 16:2x, headless Chrome 48 kHz, cut 0 (`bash tools/shot.sh --timeout 200000 xr dev=u01-audio selftest=1`):

- QA-SND-7 selftest 27/27 PASS: room state; heart switch in a silent gap (4 switches, smallest margin 33 ms before the
  next first sound / after the second sound's envelope); stairs 70 -> 100 -> 70 with 27 beats heard, 0 index breaks, 0
  repeats, beat intervals 864 ... 599-602 (hold) ... 867 ms; reading at the top period 0.6000 s, dub 0.2720 s, rate
  100.00; lens speed 2 cut-off 424 Hz (half an octave), closed 300 Hz; block silent at 120 Hz; calm during the return cuts
  the pad and restores flow 0, the replay plays the pad again; dock / undock; build not-yet at most twice per slot;
  calm, menu, system: stage 0, only the room tone; build and lens cues dropped in calm; hidden suspends; events per
  frame max 48 of 64; 88 nodes, 0 created after the build; voices max 6 of 8.
- Offline (rel. REF, loudest 100 ms unless RMS): window air -22.0 RMS (design -22); cutaway flow -8.1 RMS (-8); lens
  speed 2 is 0.8 dB QUIETER than speed 1 (rule: not above +0.5); blocked = air only; model pad alone -10.0 (-10), flow +
  pad -5.9; second return: no pad (pad plays 1, skipped 1); stand beat -12.6 vs cockpit ROOM -13.0 (both -8); room tone
  in room colour + air -9.5 RMS; one-shots next to SND-UI-RETRY (-10.2, design -5): NOT-YET -10.0, PLACE -9.1 / -9.2,
  LENS-OPEN -13.8, LENS-CLOSE -16.4, DOCK mark -7.2, UNDOCK mark -8.0; every peak -32 dBFS or lower. Offline stairs:
  30 beats consecutive, each period = the interval to the next first sound, max 100, dub 320 -> 272 -> 320 ms.
- T-006 selftest on the ramp fix (`?dev=audio&selftest=1`): 37/37 PASS, events max 53. S3-05 stage now -3.0 (was -4.7:
  the bed had been sinking from the entry ramp through the whole "held at 0.7" stage, the bug above); last second of the
  fall -11.5 and the quiet -15.7 unchanged; S4-06 unchanged.

Device checks proposed in SOUND_LIST I.11 (DC-SND-17..21) stay unverified until the owner listens on the headset.

## Wave C fix round: QA M-6 / D-033 item 6 (sound-designer)

Intent: the holdParam ramp fix (913411f) stays. Find why each offline level of M-6 moved, re-trim each cue to its
design level (SOUND_LIST B.4, B.9, B.10), confirm S3-05, update SOUND_LIST (part I status, H.4, calibrations, S3-05,
ramp-fix note). Files: src/audio/{mix,core}.js, docs/audio/SOUND_LIST.md, this file. Done when: offline table before /
after / design; T-006 selftest 37/37 and QA-SND-7 27/27; tools/check.sh GREEN on this set alone in a fresh worktree.

- [x] cause of each move found (scratch probe: per-chain solo profiles, pre-fix vs HEAD)
- [x] re-trims in mix.js / core.js
- [x] offline levels re-measured; selftests re-run
- [x] SOUND_LIST updated
- [x] check.sh GREEN alone

Cause (SOUND_LIST change log "Wave C fix round"): an offline render takes every event before it renders, so the OLD
holdParam ramps (which started at the parameter's previous, long-finished event) ran backwards across the idle stretch
in the render; a realtime context instead jumped at the time of writing (a step). The pre-fix offline figures of the
age run, the three tools, the finish and S3-05 were artefacts; the post-fix figures are what a realtime context plays,
and they showed real misses: wash -12.9 for -9 (Q 0.5 estimate), age run -11.6 for -4, wire -7.5, balloon band -2.3,
mesh tube +1 dB over the balloon (offset sign), linear-gain finish tail.

Changes (no API change): `CAL.washDb` +3.9, `CAL.wireDb` -0.5; `LAPSE.presets[*].washDb` (decades -4.1, map / replay
-13, replacing `LAPSE.washDb` -9); `TOOL.press.bandDb` -3.8 with `bandSumDb` -3, the mesh-tube offset `stentDb -
press.bandSumDb` (-2 dB); `FINISH.roomFloorDb` -32 / `roomTail` 0.1 with `roomToSilence()` in core.js (exponential
then linear, 3 events).

Evidence 2026-12-05 21:0x (headless Chrome, 48 kHz, cut 0): `shot.sh --timeout 200000 xr dev=audio selftest=1` 37/37,
levels: age run -3.9 (design -4), wire -8.0 (-8), balloon band -3.0 (-3), mesh tube band -5.0 (-5), finish 5.6-6.0 s
-39.3 (silent at 6.0), S3-05 stage / fall first 2 s / last s / quiet / whole -3.0 / -5.5 / -11.5 / -15.7 / -5.4
(unchanged since the fix: the design), return and bed unchanged, max 47 events per pump; `dev=u01-audio selftest=1`
(QA-SND-7) 27/27, all 259 offline Update 01 figures identical. `bash tools/check.sh` GREEN on the four files alone
in a fresh worktree of HEAD (dd109a0; no commit since a9e6373 touched them). Headset question: DC-049.
