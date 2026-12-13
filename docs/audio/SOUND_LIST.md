# SOUND LIST - every sound of the lesson, how it is made, when it plays (owner: sound-designer)

Status: DRAFT for GATE 1 - written 2026-12-03; Revised 2026-12-03 after FACTS F-162..166 and SCENES part I; revised
again the same day after the refute check R10 (B.2 timing, three sentences of A.3); reviews pending (qa-verifier;
biomedical-content-expert for everything a student hears; quest-render-engineer for cost; xr-interaction-engineer for
comfort; lesson-designer for the step keys).
Revised a third time 2026-12-03 (16:49 +0800, T-004 step 10) after the SCENES rulings on SQ-21 to SQ-25 (part I.7 D;
5528227), UI_RULES parts B, D, E and G (380bd76: calm states, the aimed way out, the hint ladder UI-86, one session-state
watchdog UI-96), FACTS F-164 rulings 3 and 3b, SCRIPT (CALM.pan.3, NOTE.note.25, LOG.simp.10) and PERF_BUDGET E.7 and G.0
(first headset runs): see the change log below.
Status of this file: parts done: A, B, C, D, E, F, G, H - complete; the third revision is applied to every part; not
yet reviewed. (Started 2026-12-03 13:45 +0800; revised the same day.) Phase 2 (T-005 step 1f, 2026-12-03 20:02 +0800):
the engine for Scenes 0-1 exists in `src/audio/*` (db36b46 and its follow-up); notes on what the build changed or
measured are in the change log and in C.2, C.7, D.3, D.5, D.8 and H.1. Phase 3 (T-006 step 1, 2026-12-04): every cue of
Scenes 2-5 is built in the same graph (no new node); notes in the change log ("Phase 3 build notes") and C.2.
Update 01 (D-018, T-007 Wave A round 1, 2026-12-05 14:14 +0800): part I adds the sounds of the model room, the two
hearts, the cutaway model, "build the model" and the magnifier - 13 new ids, no new node, no new voice; design only,
nothing built, nothing reviewed. The patient "Dorj" is marked as Bat's grandfather (U-1) wherever this file named him.
Update 01 BUILT (T-007 Wave B1, 913411f, 2026-12-05): all 13 ids of part I in `src/audio/*` on the existing chains,
with the engine-wide ramp fix (`holdParam`); measured offline, not reviewed by ear. Wave C fix round (2026-12-05, QA
M-6, D-033 item 6): the levels the ramp fix revealed are re-trimmed to their design (change log, C.2).
Update 02 (D-036, T-008 Wave A round 1, 2026-12-07 18:33 +0800): part V adds the sounds of the transparent standing
body, the ride as a red blood cell and the bright minimal room - 5 new ids, no new node, no new panner, no new voice;
it says which Update 01 cues the Update 02 route retires. Design only: nothing built, measured or reviewed.
Update 02 BUILT (T-008 Wave B, 2026-12-08 02:29 +0800): all 5 ids of part V in `src/audio/*` on the existing chains,
with bio round 2 R-13 and the D-040 re-ruling applied (part V's wording, the levels L0-L4 of ART_BIBLE V.9.4.1, no
monitor beep); measured offline and by the desktop selftest QA-SND-8 (`?dev=u02-audio&selftest=1`, 35/35), not tuned
by ear, not reviewed (V.12; API: `docs/agent/tasks/T-008-api-audio.md`).
T-009 REBUILD (D-046, 2026-12-09, commit 2439021): the route-V flow sound and the heartbeat timbre rebuilt after the
owner's and test users' verdict "too crude", under the bio ruling `docs/reviews/bio-2026-12-09-experience-v3.md` part
2.5. Same ids, same 88 nodes; values in V.2, V.3, V.4, V.12 ("T-009 rebuild"), B.2 and C.2; measured offline, not by
ear (DC-064 = DC-SND-28).
T-009 V3.1 (2026-12-10): part V.13 adds SND-APPROACH (the eased approach body <-> heart) and SND-TIME-HOLD (the hold
lever: the decades, the clot) and puts the Scene 4 tool loops on the lever (wire, balloon, stent, deflate, withdraw).
2 new ids (83 in all), same graph; the behaviour lives in `src/audio/u02-sound.js` (boot-u02 chunk); measured offline
and by QA-SND-8's new checks, not by ear (DC-073 = DC-SND-29).
T-010 V4 (D-053 / D-054, 2026-12-11): part T adds the cues of the V4 lesson (steps 1-5, compare, risk-factor sort,
habit, quiz, score, pause handle) and a soft music bed for the END room: 10 new ids (93 in all), same graph (88 nodes,
no new node, voice or panner); data and behaviour in `src/audio/u02-sound.js` (boot-u02), a cue-request log in the
engine; bio teacher-spec 1.3 item 4 (no reward cue on a step of disease) is the binding rule. Offline only, not by ear.
T-011 HANDS (D-055 to D-058, 2026-12-12): part U adds the sounds of the hands layer behind `hands=1` (slice A "the heart
in your hands", slice B "you are the doctor"): 7 new ids (100 in all), same graph (88 nodes, no new node, voice or
panner); `src/audio/hands-sound.js`, loaded only in the lazy `hands` chunk; two small hooks in the main chunk (a cue
that starts ON a beat of the ring, one frame hook). One open bio question (U.6, FN-H-S1: may the HEARD beat of the copy
weaken with the pinch? Built switchable, shipped off: F-162 says never). Offline and a realtime smoke test, not by ear.

What this document is: the complete sound design as a list, keyed to the step ids of `docs/lesson/SCENES.md` (third
revision, 5528227 of 2026-12-03, not yet reviewed). Code in `src/audio/*` cites the cue ids (`SND-...`). Implemented in
Phase 2 (after GATE 1, D-012): the graph, the beat clock, the mix rules and the cues of Scenes 0-1 and the interface
(29 ids). Phase 3 (D-013, T-006): the cues and states of Scenes 2-5; 62 of the 63 ids are built (SND-VO-LINE is not:
part E). No audio file exists or is proposed: every sound is synthesised in code.

What it is not: a source of facts. No heart rate, duration of a real event or medical statement is set here. Where a
sound depends on one, the text says `[FACT: FN-xx ...]` with the need ids of SCENES part H.4, or cites the FACTS row
(`F-xxx`) whose ruling it applies. The four needs this document raised as FN-A1 to FN-A4 are FN-47 to FN-50 in SCENES
H.4 and are answered by FACTS rows F-162 to F-166 (part H.3). Those rows are the expert's own research without a second
check; the refute check `docs/research/R10-sound-facts-refute-check.md` (d134dab, fact-checked; its own limit: pages
read through a fetch tool, not by a person) corrected one number and three sentences, and those corrections are applied
here. The final student wording of the honesty line is the facts owner's and is cited as
`[FACT: F-166, wording per FACTS]`, not written out.

Status of every number in this document: a design starting value chosen by the sound-designer, unmeasured. Frequencies,
envelope times and levels are tuned by ear on the headset (part H.1). Nothing here is verified.

Inputs read: `.claude/agents/sound-designer.md`, `AGENTS.md`, SCENES (all parts), R4 (decision 8, Q10, Q11, RC-08, RC-12,
RC-13, RC-15, RC-16, RU-12, RU-15, RU-16, DC-R4-04, DC-R4-11), R2 (Q2, Q11, Appendix D rows on one heartbeat), R7 (Q1.6,
Q5, Q6, Q7.3), R3 (3b, 3c), BACKLOG Q-14 and Q-27, `PERF_BUDGET.md`, `DEVICE_CHECKS.md`, and the working copy of
`docs/content/FACTS.md` (in progress, not reviewed: its simplification 3 and need table were read for agreement only).
Read for the revision: FACTS rows F-162 to F-166, Simplifications 26 and 27 and the expert's note to this file (cdcbf98);
SCENES conventions, rules 2 to 4 and 9, the changed step rows, F.1 to F.3, G-21, G-28 and part I.3 (09930f1);
`PERF_BUDGET.md` part B.1, the per-scene table and its note 11 (929e3e6).

Read for the third revision: SCENES conventions ("Where things are", rules 2, 4, 9), the rows S0-03, S0-06, S1-01,
S1-07, C1-01, S2-03, S2-04, D.3, S3-03 to S3-06, S3-91, C2-01, S4-06, S5-03, and parts H.5, I.3 and I.7 (5528227);
UI_RULES part B (calm states, UI-20 to UI-28), UI-44, UI-52, UI-66, UI-67, UI-86, UI-96, UI-111, the haptic table, J.6,
K.2 (380bd76); FACTS F-152, F-164 (rulings 3 and 3b), Simplification 26; SCRIPT CALM.pan.3, CALM.pan.4, NOTE.note.25,
LOG.simp.10, S1-01.cap.3; PERF_BUDGET E.7 and G.0 / G.0a (the runs M1, M2, M4).

## Change log

Cue ids are stable; their number, 63, did not change in the first three revisions or in Phases 2-3. Update 01 adds 13
(76 in all; part I); none is removed. Update 02 adds 5 (81 in all; part V); none is removed, some are not called on
the Update 02 route (V.6).

T-009 rebuild of the flow sound (2026-12-09 17:59 +0800, D-046; sound-designer; built in 2439021, evidence edadd55 in
`docs/research/evidence/T-009/sound/`). Asked by the owner after user tests ("the flow sound and the ride inside the
vessel sound too crude"). Read: AGENTS.md, D-046, the T-009 task file, `src/audio/*`, FACTS F-044, F-045, F-204 (13),
F-208 (6), the sim's `streakWave` (src/sim/body-u02.js), and the bio ruling of the same day
(`docs/reviews/bio-2026-12-09-experience-v3.md` 2.5, binding). Crude points MEASURED in offline renders of HEAD 4dfa201:
(1) every sustained sound repeated the 4 s noise table sample for sample (waveform correlation 0.96-1.00 at a 4.0 s
lag); (2) SND-BODY-FLOW was a band-pass at 300 Hz, a mid "radio" hiss (centroid 402 Hz, only 12.5 dB down above
1 kHz) whose 4 dB swell sank under a room tone louder than its floor; (3) L2, the LAD, had the body's systolic swell,
not the coronary diastolic one; (4) the heartbeat was a short 140 -> 75 Hz sine "boop" with a 240 Hz click; (5) inside
the pod a single 2-pole low-pass on pink noise, the same recipe as the room tone. Changed: SND-BODY-FLOW is a swept
low-pass whoosh of 10 dB (V.2), with a diastolic variant at L2; the pod / ride bed gets a second pole pair from the
scene stage's low-pass and stays STEADY (no beat surge in a slowed view: bio 2.5; V.3); the route-V room tone is
calmer and darker (-13, 300 Hz; V.4); the heartbeat is a lower, rounder thud at the same RMS for every route (B.2);
the two noise players drift in speed so nothing loops (D.1 note in V.12). Every swell is written on the real-speed
beat clock, never on a slowed time factor (coordinator's instruction and bio 2.5). The engine's dev read-out
`getAudioStats()` moved into `src/audio/stats.js`, registered by `offline.js`, so the student chunk carries none of it
(main chunk -2,101 B, gzip -607 B; same fields). The RMS of every state is unchanged within 0.6 dB except the room on
route V (-3.4 dB on purpose); the loudest 400 ms in the body room is 1.5 dB higher (the swells); C.2. QA-SND-8 checks that encode the old values are listed in V.12 for qa-verifier.
Unverified by ear: DC-064 (= DC-SND-28).

Update 01 fix: the stand beat's distance compensation (2026-12-08 02:48 +0800, T-008, asked by the main session;
sound-designer). Found while building part V: a heartbeat that starts from OFF takes its place at once, with no
switch in a beat gap, so the compensation of I.2 ("the seat hears -8 at either stand") was computed only at the first
heart selection. Until then, in realtime, the stand beat played about 2.8 dB under its -8 (compensation 1 instead of
1.377 for a stand 1.79 m from the eye). Fix in `src/audio/engine.js`: `enterAudioRoom`, `undockAudio` and
`setHeart('STAND')` preset the selected stand's compensation before the beat starts (the same mechanism route V uses
for the body's heart); no API change. Evidence (headless Chrome, 48 kHz, cut 0, fresh worktree of HEAD 1d83c32 plus
this fix): a scratch probe in QA-SND-7 read `standComp` after `enterAudioRoom`, before any selection: 1 before the
fix, 1.377 after. QA-SND-7 27/27 (events max 48) and the T-006 selftest 37/37 (events max 53); all 320 Update 01 and
288 T-006 offline figures unchanged (offline renders drive the core directly, without the engine's listener, so they
never applied a compensation). `bash tools/check.sh` GREEN. The heard level at a stand stays a headset question
(DC-SND-17).

Update 02, Wave B build (2026-12-08 02:29 +0800, T-008 step 5; sound-designer). Read: AGENTS.md, T-008 (step 5),
DECISIONS D-036 to D-041, UI_RULES part V (UI-140 to UI-150: the planning profile, calm mid-ride UI-146), bio round 2
R-13 and the D-040 re-ruling (`docs/reviews/bio-2026-12-07-V02-round2.md`), ART_BIBLE V.9.4.1 (levels L0-L4) and V.9.6
(the ECG), SCENES V.4 to V.6, the T-007 audio API. Built: part V (V.12 lists what and how). Wording applied: R-13 ("the
model's heart"; the pulse light, never "glowing pulses of blood"; streaks in veins, never a glow; the two teacher
sentences; V.3.3 rows 2-4 not on route V; the honesty line = SCRIPT V.note.10 in the body view on every route) and
D-040 (the heart stays in the body: the zoom is L0 body, L1 chest, L2 the LAD on the heart, L3 the cutaway, L4 the
pod; no separate large heart; the ECG trace has no beep). Built deviations from the design, each recorded where it
stands: the ride bed's cut-off floor 200 Hz, not 240 (V.3); the ride's schedule is about 32 parameter events, not
16 (V.3.2: four segments per ease on two parameters plus the modulator depths); SND-RIDE-START / -STOP without the
bell wave's +1 (V.12). Nothing else of parts A to I changed; the T-006 and Update 01 selftests still pass (37/37,
27/27) and every T-006 and Update 01 offline figure is unchanged (288 and 320 figures, V.12).

Update 02, round 1 (2026-12-07 18:33 +0800, T-008 Wave A, D-036; sound-designer). Read: AGENTS.md, D-036, the T-008
task file, this whole file, `src/audio/*` (read only: the far swell is 3 events per beat, the heart places, the room
API of `docs/agent/tasks/T-007-api-audio.md`), FACTS F-162, F-164, F-165 (FN-U-S1), F-186, F-188, F-194. New: part V
(ids, recipes, levels, places, triggers; the rules that keep the ride's sound and its seen motion in agreement; the
calm view mid-ride; the Update 01 cues retired on the Update 02 route; budget; honesty; fact needs FN-V-S1 to FN-V-S4;
device checks DC-SND-22 to DC-SND-27; desktop check QA-SND-8; asks of other owners). Changed elsewhere: this entry,
one status line, one H.4 row. Parts A to I are otherwise untouched; part V's one exception to them (a beat-synced
swell outside S1-01) is true by A.2 rule 1 and is asked of the facts owner (FN-V-S2).

Wave C fix round (2026-12-05 21:10 +0800, T-007, QA finding M-6, D-033 item 6; sound-designer). The ramp fix of
Wave B1 stays. Why the offline levels moved with it, and what was trimmed:

- Cause. An `OfflineAudioContext` render takes every parameter event before it renders, so the old `holdParam`
  behaviour (`cancelAndHoldAtTime(t)` adds no event when the last event has already ended; the next linear ramp then
  starts at that OLD event) ran such a ramp backwards across the whole idle stretch in the offline render, while on a
  realtime context it jumps at the moment of writing to the value the ramp would have reached and finishes from there
  (in effect a step; derived from the spec's rule, not heard on the headset). The pre-fix offline figures of these
  states were therefore neither what a realtime context played nor the design: (1) age-dial run: the bed's return at
  the end of the run rose across the whole 6 s run in the render (-4.1); in real time the run was about -11.6 and
  ended with a step of the bed from silence to 93 %; (2) wire, balloon, mesh tube: each release fade ran across the
  whole hold in the render (-10.2, -6.3, -5.4); in real time each hold played at its full level (-7.5, -2.3, -1.3) and
  released with a near-step; (3) finish: the room tone's fade ran from the scene's start in the render (-39 at
  5.6 s); in real time it dropped at the press by the share of time since the room's last change (3 dB in the render,
  nearly all of it after minutes in Scene 5) and faded linearly from there; (4) S3-05: the bed sank through the whole
  stage in the render (stage -4.7); in real time it held at 0.7 and the fall began with a step of about 3 dB. Since the
  fix every ramp starts where it is written, so the offline render and a realtime context agree; the figures after the
  fix are the real ones.
- What the real figures showed, and the trims (`src/audio/mix.js`; measured offline with each chain alone, 2026-12-05):
  the SND-LAPSE wash rendered -12.9 for its -9 (band-pass 600 Hz, Q 0.5: the wide band-pass estimate is high, as for
  the window air) - `CAL.washDb` +3.9; the age-run level B.4 (-4) had only ever been met by the artefact, so the wash
  level is now per preset: -4.1 in an age-dial run (bed and heartbeat off: wash and ticks are the cue, -4.0), -13
  where the bed stays (S2-07 map, S3-04 / S3-05 replay: unchanged in real time, so the bed's fall in S3-05 is heard
  through it); the wire (500 Hz, Q 2) -7.5 for -8 - `CAL.wireDb` -0.5; the balloon inside the band summed -2.3 (sine -3
  + fifth -14 + pressure noise -16) - the band sine is -3.8 so the sum is B.9's -3; the mesh tube played the balloon
  recipe 1 dB ABOVE the balloon (offset `stentDb - press.db`, wrong sign) - it now plays it 2 dB under
  (`stentDb - press.bandSumDb`), so its band is B.9's -5; the finish fade of the room tone was linear in gain and
  sounded nearly level until its last half second (-27.6 at 5.6 s) - it is now even in dB over its 2 s (exponential to
  -32 dB under the tone, then 0.1 s to 0), back at -39 at 5.6 s, silent at 6 s as B.10 designs.
- Not changed: S3-05 (its post-fix figures are the design: bed at `flow` 0.7 = -4.6 by the `flow`^1.5 law, measured
  -4.9 alone; C.2), the return of S4-06, the bed, the one-shots, every Update 01 level (QA-SND-7 levels identical).
- Measurement note: a filter's TYPE is not automatable, so an offline render plays the whole buffer with the last type
  set; a render that switches the tool chain between low-pass and band-pass (the model room) is valid only up to the
  last switch. The age-dial run in the model room, measured that way: wash -4.1, run with room tone and air -2.3,
  the room before it -2.9.
- Evidence: offline table in C.2; `?dev=audio&selftest=1` 37 / 37, `?dev=u01-audio&selftest=1` (QA-SND-7) 27 / 27;
  the headset question is the main session's DC-049.

Update 01 build notes (2026-12-05 16:32 +0800, T-007 Wave B1, 913411f; sound-designer). All 13 ids of part I are built
in `src/audio/*` on the existing chains (I.1): 88 nodes, 2 `PannerNode`, no node created after the build, voices at
most 6 of 8 in the selftest. The API for the lesson and the sim is `docs/agent/tasks/T-007-api-audio.md`. Measured
trims (offline, 48 kHz): `CAL.modelFlowDb` +0.4 (the cutaway's flow rendered -8.4 for -8), `CAL.airDb` +3.9 (window
air -25.9 for -22), `CAL.mdlPadDb` +1.6 (model pad alone -11.6 for -10). Measured after them: air -22.0, cutaway flow
-8.1, model pad -10.0, flow + pad -5.9, stand beat -12.6 next to the cockpit ROOM beat -13.0 (both -8 by formula), lens
`speed` 2 0.8 dB under `speed` 1 (rule: never above +0.5); every new one-shot under SND-UI-RETRY's level; stairs 70 ->
100 -> 70 with consecutive beat indices and each period equal to the interval to the next first sound. Engine-wide
ramp fix (applies to Scenes 0-5): `holdParam` pins the value at the time of writing from a record of the last tracked
sequence (`noteEnd`, `src/audio/cues.js`), because `cancelAndHoldAtTime(t)` adds no event once the last event has
ended; every chain parameter starts with a record of its build value. No call changed. Its effect on the offline
levels is the Wave C entry above.

Update 01, round 1 (2026-12-05 14:14 +0800, T-007 Wave A; sound-designer). Read: `MASTER_PROMPT_UPDATE_01.md` (U-1 to
U-9, parts B and D), the T-007 task file, this whole file, `src/audio/*` (read only), FACTS F-040, F-045, F-065, F-162,
F-164. New: part I (ids, recipes, levels, placement, triggers, states per exhibit, calm view per sound, budget, fact
needs, device checks DC-SND-17 to DC-SND-21, desktop check QA-SND-7, asks of other owners). Changed elsewhere: only the
seven lines that named "Dorj" (A.3 twice, B.3 twice, C.9 once, H.1 twice), each now marked "[U-1: Bat's grandfather's; was
Dorj's]"; the final words are SCRIPT's after the U-1 rewrite. Parts A to H are otherwise untouched; where part I makes
an exception to them (one place for the heartbeat on a beating heart model; one student-pressed rate change on the
stairs) part I says so and asks the facts owner for the ruling first (I.10).

Phase 3 build notes (2026-12-04, T-006 step 1; sound-designer). Every figure is from the desktop (headless Chrome,
48 kHz, no audible output), none from the headset:

- All cues of B.4 and B.7 to B.10 are built as data in `src/audio/cues.js` or as mix states in `src/audio/core.js`;
  `CUE_KIND` in cues.js says which id is a voice cue, a loop or a state. The graph is unchanged: 88 nodes (79 + 2
  `PannerNode` + 7 `StereoPannerNode`), cut steps 88 / 88 / 76 / 76 / 72 / 68 / 66, and the dev scene counts 0 nodes
  created after the build through the whole Scene 2-5 selftest (QA-SND-4). D.2 holds as written.
- How the graph carries the new sounds without new nodes (D.1, D.2): (1) the tool chain carries, one at a time, the
  wash of SND-LAPSE (Scenes 2-3, placed at the dial), the three Scene 4 tools, and from S4-06 the flow bed placed on
  the model (its filter switched to a low-pass: "the tool loop also carries the returning bed", D.2); (2) the pad
  chain plays SND-S5-LOG (one sine plus a two-harmonic wave for the upper two notes), so D.6 step 5 removes it as
  written (the log then plays SND-UI-DONE); (3) dyads and partial tones are single oscillators with a `PeriodicWave`
  (a table built once, not a node): SND-S3-CUE (392 + its fifth), SND-S3-CALL (two dyads), SND-S2-STUCK (with its
  octave), SND-S3-CLOCK (three, two, one, no upper partials); (4) long even sequences (the ticks of SND-LAPSE,
  SND-S3-FIBRIN, the mesh-tube grains) are "tickers": one pool voice, hits written per frame inside the 0.25 s
  look-ahead and the 64-event budget (D.3). At most 3 tickers; a ticker's voice is never stolen.
- S3-05 is one engine call (`startReplayStage`): SND-LAPSE replay preset for the 12.0 s stage, the bed held at 0.7 and
  taken to 0 over the last 4 s with its low-pass closing (three segments of the `flow`^1.5 curve, then the last second
  to nothing), heartbeat GAUGE -> ALONE when the flow bar reads zero, then the quiet (4 s; 3 s with `demo`). Its
  status (`getReplayStatus().nextLive`) is what "next" and the hint timers wait for. A calm state during the stage
  cuts it (status `interrupted`: the lesson plays it again after the 1.0 s still first frame, UI-22) and puts the bed
  back at 0.7; a calm state during the quiet holds the FULL quiet again from the moment the glass has cleared (the
  default of B.3). The "blurred" system menu does not cut anything.
- The room tone has a `space` rule now: inside the artery (Scenes 2-3) it stays at -20 also at `flow` 0, so the quiet
  after the blockage and an age-dial run do not raise it to -10 (B.8: "room tone at -20"); in the rooms (Scenes 4-5)
  it is -10; Scenes 0-1 keep the old rule.
- A calm state now also stops every running loop (lapse, fibrin, a held tool: "a hold ends as a release", UI-67), so a
  run cut by the calm view can be played again with its own cue (UI-22). Before, only the stage gain closed.
- Fixed: the rate limits of a cue (C.2 "never stacked on itself", the per-replay count of SND-S3-PLATELET) were kept on
  the shared cue table, so the offline level renders of `?dev=audio` (whose clocks run to about 45 s) blocked the
  realtime cues for that long. They are per core now.
- Fixed in the dev scene: `src/index.js` binds the engine to the session state of `src/core`, so the dev scene's stub
  no longer reached it and the Phase 2 selftest's session checks could not pass; the dev scene binds its stub again.
- Measured trims (C.2): SND-S3-CALL level -1 (the dyad wave rendered +1.1 dB above its 0), `CAL.logPadDb` -1,
  `CAL.modelBedDb` +0.5.

Phase 2 build notes (2026-12-03 20:02 +0800, T-005 step 1f; sound-designer). What building and measuring the engine
changed in this document; every figure is from the desktop (headless Chrome, 48 kHz, no audible output), none from the
headset:

- C.7: the compressor's own make-up gain is MEASURED (4.6 dB at these settings; Chromium's formula gives 4.56 dB) and
  cancelled by the trim. The open point of C.7 is closed for the desktop.
- C.2: the noise layers carry measured calibration trims (`CAL` in `src/audio/mix.js`); with them the bed at `flow` 1
  renders at -33.0 dBFS RMS (= REF) and the room tone at -10.0 dB relative to REF.
- D.3 and B.2: `monitorLive` is OWNED by the one session state of `src/core` (UI_RULES J.10 ruling 8). The engine
  mirrors it under the same export name and runs the beat clock and the beat events exactly while it is true; its own
  heartbeat states and time modes now decide the SOUND only. Heartbeat rests (S0-01 to S0-03 before the monitor, time
  stopped, an age-dial run, the S1-07 hold) are set through the session state's `setHeartbeatRest(reason, on)`.
- D.5: a context whose `resume()` is still pending takes parameter events; they sound once it runs, so the first
  press is not lost. A new row says so.
- H.1: the dev scene `?dev=audio` replaces the proposed `?soundboard=1`; `hrtf=1` is one of its options, and so is
  `cut=N` (the cut order of D.6). `?audiostress=1` and the heartbeat variants A / B / C of DC-SND-02 are not built.
- D.2 and D.6 hold as written: the built graph has 88 nodes (79 + 2 `PannerNode` + 7 `StereoPannerNode`) and the cut
  steps give 88, 88, 76, 76, 72, 68, 66 nodes (counted from graphs built offline); no node is created after the build.

Third revision (2026-12-03 16:49 +0800, T-004 step 10):

- SQ-21 to SQ-25 CLOSED with the rulings of SCENES I.7 D, UI_RULES and FACTS F-164 (H.2); SQ-17 and SQ-22 closed by
  UI_RULES. The sound designer objects to none of them (reasons at each).
- Calm states are now the full list of UI_RULES part B: the calm view (also when the app enters it), both calm pauses,
  the open menu, the teacher page and the system panels ("welcome back", the wrap-up notice, the 30-minute stop). In
  each the heartbeat is silent and the monitor is drawn PAUSED: frozen, dimmed readings under a pause mark, never a
  flat line (UI-44). PAUSED is also drawn whenever the heartbeat rests for another reason (time stopped, an age-dial
  run, the hold of S1-07). A.3, B.2, C.6, C.9, D.3.
- S3-91 is NOT a calm state (SCENES ruling on SQ-21; this replaces the default of the second revision): heartbeat on,
  monitor LIVE, the bed muffled under the reading duck; on page 4 the bed follows the flow bar to zero while the
  needle beats on. No crack, platelet, thread or blockage cue. B.2, B.3, C.6, DC-SND-15 (new).
- Calm triggers (UI-21): entered by any face button, the bar target, Space on desktop, or by the app; left only by an
  aimed press on "continue" (or the bar target). A thumb press in a calm state changes nothing and has no sound. On
  return a cut animation holds its still first frame for 1.0 s before its own cue plays (UI-22). B.3, B.11, C.9.
- Hint cue times follow the per-page ladder of UI-86 (PRESS R + 6 / 16 s, FIND R + 12 / 26 s); in a prediction the
  hint-2 pulse comes from the panel centre, never from one answer. B.11, C.4.
- ONE session-state watchdog, in `src/core` (UI-96): the audio engine reads its state and keeps no timer of its own.
  D.5, H.5.
- D.6: the binding cut order of sound under load, six steps with an estimate of what each saves; PERF_BUDGET E.7 quotes
  it. Notes from the first headset runs (G.0): no run had sound; the 0.1 ms timer step of the browser.
- Table B.3 follows the third revision of SCENES: S1-01 (the wait after the streaks), S1-07 ("real blood", PAUSED),
  S2-03, S3-03 to S3-06 (one replay factor; "next" live after about 18 s in S3-05), S3-91, S4-06 ("show the flow"),
  S5-03 (a question with a key: no prediction cue any more).
- QA consistency pass, item C-10 (same day): heading B.6 "blood flow" (F-077); B.3 rows for the fourth SCENES revision
  (S0-06 micrometre page, S1-01 ends on "next", S1-07 both forms with time stopped, S2-04 world fades with flow hidden,
  S2-05 / S2-06 window block, S3-03 capture read from the tether, S4-06 three pages); part G note on the demo route.
- Facts owner's review of this revision (e99b692) applied the same day: "the job cannot be finished" replaced by "more
  fat keeps arriving than the cell can carry away" (F-074); moment 3 reworded; A.3 designer sentences 2 and 4; the
  S1-01.cap.3 row follows the new caption (BIG factor line, NOTE.note.23).
- Science corrections that SCENES and FACTS made after the second revision and that this file still contradicted:
  S2-04 is no longer "each swallow slower and lower" and never "too full to move" (F-074, review SH-04): SND-S2-ENGULF
  and SND-S2-STUCK are redesigned, part G moment 3 and narration lines 14-15 follow. "All cells" is "real blood"
  (Ruling P). Student text says "model animation", not "replay".
- B.13: Scene 5 count 18 -> 17 (SND-PRED-COMMIT no longer sounds in S5-03).

Second revision (2026-12-03, after FACTS F-162 to F-166, SCENES part I and the refute check R10), in short:

- One instrument: the heartbeat is the sound of the beating needle of the patient monitor (`Cockpit_Monitor`), and the
  flow bed is the sound of its flow bar. The heartbeat is never on the heart model. No instrument carries words: every
  worded gauge tag of the first draft is withdrawn (A.3).
- The heartbeat is silent, and the needle still, in every calm state (SCENES rule 4, G-28). State QUIET is retired
  (B.2, C.9, with the sound-designer's position and one reservation).
- The double beat has a sourced spacing (second sound 320 ms after the first, F-162 as corrected by R10); its timbre
  stays a design choice about which nothing is said (F-163). One steady rate is a labelled simplification (F-164). No
  murmur; the bed follows the channel bar only on three conditions (F-165). The honesty sentence is the one FACTS
  words under F-166, cited as `[FACT: F-166, wording per FACTS]`.
- The step map B.3 follows the revised steps; C.8 follows the menu and the presets `sound` and `beat`; D.6 is compared
  with the performance budget; the closed questions of H.2 are marked closed and five new ones are added.

First draft: 2026-12-03 13:45 +0800 (1460b3e is the second revision as committed).

## A. Sound concept and the honesty statement

### A.1 The concept in one paragraph

The lesson has one continuous thread of sound and one sound that can be taken away. The thread is the patient's
heartbeat: a soft double thump at a fixed rate, heard as the reading of the patient monitor on the cockpit, never
faster, never louder, never irregular, from the moment the patient card appears until the end of the lesson; it rests
only when time is stopped (also while the "real blood" button of S1-07 is held), while a time-lapse runs and in the
calm states, and whenever it rests the monitor shows a pause mark. The sound that can be taken away is the flow
bed: a low, muffled, steady wash that stands for the reading of the monitor's flow bar. Everything the student does
to the artery is heard as a change in that bed: it starts when the student starts
time, it is steady while the cells are slowed, it thins and stops when the clot closes the channel, and it comes back,
a little warmer, when the student's own hands reopen the artery. Between those two layers there are only short, soft,
dry cues that confirm an action or point at a place, and there is silence, which is used on purpose three times (time
stopped at cell scale, the blocked artery, the end). There is no music, no alarm, no recorded body sound and no sound
that suggests travel. The mix is built for fifteen open-ear headsets in one room: sustained sounds stay below the
speech band so the teacher is heard, nothing is sudden, and every cue has a visual twin so the lesson is complete with
the sound off.

### A.2 Five rules that follow from the research

1. The near flow does not pulse, so the bed does not pulse (Q-14, RC-08, R4 decision 8). At the slow-motion factor one
   real heartbeat lasts `[FACT: FN-05 slow-motion factor and what one heartbeat lasts at that factor]`; a bed that
   swelled once a second in step with slowed cells would be a false statement in sound. The pulse-synchronised swell
   that the sound-designer brief asks for exists only where it is true: for the few seconds of the "real speed" mark of
   the time dial (S1-01), and, if the distant-core surge of Q-14 survives device check DC-R4-04, as a faint far layer
   under the same "symbolic" label as that surge.
2. The heartbeat is a second time base and is presented as one (A.3).
3. Sound never announces danger that the picture does not show, and never judges. No alarm, no flat-line tone, no
   accelerating heartbeat, no minor-key sting (R4 Q11; SCENES F.5 item 6). A wrong choice gets a neutral "look again"
   cue, a prediction gets the same cue whatever was chosen (SCENES rules 6 and 7).
4. Sound never suggests that the student moves. No Doppler-like glide, no source that sweeps past the head, no
   whoosh during a scale change (RC-01, RC-10: a fade is a fade in sound too).
5. No water-surface sounds. An artery holds no air and no free surface: no bubbling, dripping, splashing or gurgling.
   The student sits where no person can listen (F-166); the bed is a designed stand-in, the flow bar of the monitor made
   audible, and is declared as such (A.3). For the same reason a narrowing makes no sound of its own (F-165, B.12).

### A.3 Honesty statement: what the heartbeat sound stands for

What the sound is: the patient's heart at REAL speed, `[FACT: FN-45 heart rate used for sound and monitor]` (F-040), as
the sound of the beating needle of the patient monitor (`Cockpit_Monitor`; SCENES conventions, ruling on SQ-19). It
runs on its own clock. It is not slowed with the window, it is not speeded up with a time-lapse or a replay, and it is
not in step with anything the student sees through the glass, except during the "real speed" seconds of S1-01, when the
small screen, the monitor and the sound share one time base and the rush of flow is heard where it belongs in the beat:
after the second sound, while the heart relaxes (F-162; `[FACT: FN-07 the left coronary artery receives most of its
flow while the heart relaxes]`, F-045).

What the sound is not (FACTS rulings, applied throughout this document):

- Not a recording, not "the sound of the blood" and not "the sound of the heart muscle" (F-162: neither phrase is
  allowed). The double thump is the beat clock made audible, the bed is the flow bar made audible (F-166,
  Simplification 27). The timbre of the two thumps is the designer's choice; no text says which of the two real heart
  sounds is longer, lower or louder (F-163: unverifiable).
- Not a statement about patients. One steady rate through the blockage, the treatment and the reopening is a labelled
  simplification of the lesson (F-164, Simplification 26): in a real heart attack the pulse can be fast, slow or uneven.

How the design makes that audible and visible, not only written:

- Place. From page 1 of S0-04 the heartbeat comes from one point on the cockpit, the monitor, where its needle beats.
  It is never placed on the heart model, which is a still model and does not beat (ruling on SQ-01). At the "real
  speed" mark of S1-01 the heartbeat and the rush fill the whole sound field for at most 3 s; the moment the dial goes
  to "slow motion", the rush stretches into the steady bed and the heartbeat goes back to the monitor. The student
  hears it coming from an instrument, not from the blood.
- Rate. One fixed rate for the whole lesson (FN-45, F-040). It does not follow tension, progress or the student's
  actions, and it does not change at the blockage or after the reopening (F-164).
- One rule for silence (UI-44: "the monitor follows the sound"): the monitor is LIVE, its needle beating, if and only
  if the heartbeat sounds; whenever the heartbeat is silent the monitor is drawn PAUSED - both readings frozen where
  they were, dimmed, under a drawn pause mark (two upright bars), never a needle lying flat and never a bar at a zero
  the story did not put there. The two drawings change within 0.3 s, with the fade of the sound. The heartbeat rests
  when time is stopped (last mark of S0-06, start of S1-01, while the "real blood" button of S1-07 is held); while the
  age dial of Scene 2 runs (decades in seconds, `[FACT: FN-25 time-lapse factor]`: a real-speed monitor has no meaning
  there); and in every calm state (UI_RULES part B: the calm view, also when the app enters it; the two calm pauses;
  the open menu; the teacher page; the system panels "welcome back", wrap-up notice and 30-minute stop; C.9). Which it
  is, is said by the time field of the label strip, the opaque glass or the panel, never by the monitor. After the
  blockage every calm panel adds "The monitor is paused. [U-1: Bat's grandfather's; was Dorj's] heart goes on beating." (SCRIPT CALM.pan.3; F-164
  ruling 3b; SQ-24 closed).
- The replay of Scene 3. The heartbeat stays, at real speed, and the needle beats, while the flow bar falls to zero
  (S3-05). What it carries is a sentence about the invented patient - his heart keeps beating - which needs no
  qualifier; the general sentence needs "usually" (F-164). The diagram version S3-91 is not a calm state and does the
  same: its monitor stays LIVE, and on page 4 the flow bar falls while the needle beats on (SQ-21 closed).

No words on instruments. SCENES rules that instruments carry drawn marks and digits only (UI-43; ruling on SQ-04), so
the gauge tags of the first draft are withdrawn, and so is the added line on the real-speed caption (ruling on SQ-18).
Where the statement is written and shown instead (Mongolian wording is written in `docs/content/SCRIPT.md` after
biomedical review; each text must fit the budget of SCENES rule 5):

| Where | Note (approved wording, or English intent) | Shown when | Ruling |
|---|---|---|---|
| Slow-motion caption of S1-01 (2 lines) | SCRIPT `S1-01.cap.3`: a BIG line «{F}× удаан» (the factor, slower) plus «Зүрх бодит хурдаараа цохилсоор.» (the heart keeps beating at its real speed); the "about" of the factor («орчим») stands in the strip note `NOTE.note.23` | From the "slow motion" mark of S1-01 | SCENES I.3; F-152, F-164 ruling 3: the two-clocks statement |
| Time field (value) of the label strip | The clock of the PICTURE only: stopped, real speed, slow motion and its factor, time-lapse, model animation | Scenes 1 to 4, and Scene 0 from S0-06 | SCENES rule 9; F-164 ruling 3 |
| Monitor note of the label strip (a strip note, not a word on the instrument) | SCRIPT `NOTE.note.25`: "Heartbeat: real speed" (never "unchanged") | Always the note of S1-01, S3-05 and S4-06 unless a note of class (a) is in force; a standing note that takes turns elsewhere | UI-52 (d); SCENES I.7 D; F-164 ruling 3 (SQ-23 closed) |
| The monitor, without words | LIVE: the needle beats when the heartbeat sounds. PAUSED: pause mark, frozen dimmed readings, whenever it is silent. The flow bar swells after each beat during the real-speed seconds of S1-01 (and while the student waits there, SQ-25): the unworded form of "the rush comes after the double beat" | S0-04 to the end | UI-44; rulings on SQ-18, SQ-19, SQ-24 |
| Calm panels after the blockage | SCRIPT `CALM.pan.3`: "The monitor is paused. [U-1: Bat's grandfather's; was Dorj's] heart goes on beating." | Every calm panel from S3-05 to the end of S4-06, C2-01 included; not in S3-91, whose monitor is LIVE | SCENES rule 4 and I.7 D; F-164 ruling 3b (SQ-24 closed) |
| Sound page of the medic's log (S5-04) | SCRIPT `LOG.simp.10` (intent: the heartbeat was played at real speed and at one steady rate; during a heart attack the heart usually goes on beating) | S5-04 | F-164, Simplification 26 |
| Simplification pages of the medic's log (S5-04) | `[FACT: F-166, wording per FACTS]`: the honesty line. Its content: no person can listen from where the student sits; every sound here is made by the computer and none was recorded in a body. The first sentence must be true of a person and not of instruments (R10: sound has been recorded inside the heart and the largest arteries); the facts owner chooses the final words | S5-04 | F-166 after R10, Simplification 27; SCENES FN-50 |
| The distant-core surge, if it is kept (Q-14) | "Far stream: pulse shown as a symbol, not at the slowed speed" can no longer be a tag; it needs a caption or a strip note | Only with that surge | Open: SQ-05 |
| Teacher guide, sound paragraph | The sentences listed below | Printed | F-162, F-164, F-165, F-166 |

Teacher guide, sound paragraph. Approved sentences, word for word from the FACTS rulings:

- "All sounds are synthesised. With a stethoscope a doctor hears the heart valves closing and, when measuring blood
  pressure, the flow in a squeezed arm artery; freely flowing blood is silent to the stethoscope. The 'whoosh' of an
  ultrasound (Doppler) device is made by the machine from echoes off moving red cells." (F-166)
- "The two sounds are heart valves closing - the first as the heart starts to squeeze, the second as it starts to
  relax." (F-162)
- "Listen: in this artery the rush comes after the double beat, while the heart relaxes." (F-162; for the real-speed
  seconds of S1-01. The words "in this artery" are required. This is the line that SQ-18 keeps off the caption.)
- "During a heart attack the heart usually keeps beating. Part of its muscle is getting no oxygen." (F-164; "usually"
  is required in this general sentence.)
- "In a real heart attack the pulse can be fast, slow or uneven and dangerous rhythm problems can occur; the lesson
  keeps one steady beat." (F-164 with the word "slow" added by R10; Simplification 26)
- "As a rule a narrowed heart artery cannot be heard with a stethoscope; a murmur from one is a rarity and not a sign
  doctors rely on." (F-165 as corrected by R10: the absolute "are not heard" of the first ruling is false)
- "Doctors have recorded sounds inside the heart and the largest arteries with microphones on catheters; the sounds of
  this lesson are not such recordings." (F-166 as corrected by R10; none was found inside a coronary artery, and that is
  not turned into "none exists")

R10 also asks for two refinements of the first sentence of this list ("smoothly flowing" for "freely flowing"; the list
of what a doctor hears with a stethoscope is incomplete). They are the facts owner's to word: the guide takes that
sentence from FACTS as it then stands.

Sentences of the sound-designer for the same paragraph (about the lesson, not about the body; they still pass the
biomedical review like every text): "The heartbeat is the sound of the patient monitor and plays at real speed. In
Scene 1 the picture is slowed about `[FACT: FN-05]` times (F-151), so the cells you see do not move in step with the beat you hear.
The flow sound stands for the flow bar of the monitor: it stops when the artery is blocked and returns when it is
reopened. Whenever time is stopped or sped up, and in the calm view, the pauses and the menu, the heartbeat rests
and the monitor shows a pause mark; the patient's heart has not stopped. The lesson works with the sound off: every sound has a visual twin."

Never said or shown, anywhere (panel, caption, narration, teacher guide, presenter's lines):

| Not said | Row |
|---|---|
| "the sound of the blood", "the sound of the heart muscle" | F-162 |
| Which heart sound is louder, longer or lower | F-163 |
| "the heart always keeps beating"; "the heart stops" as a description of a heart attack; that the rate "is unchanged", as if it had been measured | F-164 |
| That the heartbeat after the reopening (state BACK, B.2) is a change in the heart: it is sound design and is described in no text | F-164, ruling 5 |
| "you can hear the narrowing", in any form; and, the other way, "narrowed heart arteries are not heard" as an absolute (it is "as a rule") | F-165, R10 |
| "nobody can hear blood" without "from inside an artery"; "no such recording exists"; that no sound was ever recorded inside a body (it has been, with catheter microphones, in the heart and the largest arteries) | F-166, R10 |

SQ-23 is closed (FACTS F-164 ruling 3 as amended; SCENES I.7 D; UI-52): no word is on the instrument. "The heart beats
at its real speed" stands in three places - the S1-01 slow-motion caption, the sound page of the log (`LOG.simp.10`)
and the monitor note of the label strip (`NOTE.note.25`) - and "the lesson keeps one steady beat" in the teacher guide.
The same words are kept in SCRIPT only as a reserve tag (`TAG.tag.1`), unused while the instrument rule holds.

A note that is NOT made: the lesson never says or implies that the heartbeat "pushes" the cells the student is
watching (the concept's Scene 1 sentence; R2 Q11 and FACTS mark it as not true at single-cell slow motion).

## B. The cue table

### B.0 Conventions

- Cue ids are stable. A cue that is cut keeps its id retired. 63 ids are listed; they are played by 9 small synthesis
  programs (tick, blip, two-note, noise sweep, noise loop, thump, partial tone, grain cluster, pad), so the number of
  ids is not the number of voices (part C.3, part D).
- "Scenes; steps": the bracket lists where the cue can sound (`0`-`5` = scene, `C` = calm pauses C1-01 and C2-01, `G`
  = global, any step). Step ids are those of SCENES.
- "Type": bed (continuous texture) / loop (sounds while a condition holds) / one-shot / UI / stinger (a short mark of a
  story moment) / voice.
- "Where": HL = head-locked stereo, no panner. CK(object) = anchored on a cockpit object. WA(object, distance) =
  anchored on a world object. A CK or WA one-shot shorter than 0.5 s gets its left-right position once, at the moment
  it starts, from the direction of the object relative to the head (a stereo pan, no 3D panner); only sustained CK or
  WA sources use a real `PannerNode` (part D.2). Object names are proposals for the code owners.
- "The monitor" = the patient monitor of SCENES, `Cockpit_Monitor`: one read-only instrument at a fixed place from
  S0-04 to the end, with a beating needle (`Cockpit_HeartGauge`) and a flow bar (`Cockpit_FlowGauge`) as its two
  parts. The channel bar of the Scene 2 map and the pressure gauge of Scene 4 are other instruments.
- "Level": dB relative to REF. REF = the loudness of the Scene 1 flow bed at `flow` = 1 (SND-BED-NEAR). For a
  sustained sound the figure is its steady loudness, for a one-shot its loudest moment. Ducking rules are in C.4.
- "noise" in a recipe = the one shared noise source of the graph (part D.1). A = attack, D = decay time.
- "Routes": S = can sound in the short route (SCENES B.2), J = in the jury demo route (B.4), - = not.
- Minimum attack of every envelope is 8 ms, so no cue starts with a click. No cue has energy it needs below 120 Hz
  (small speakers) or above 6 kHz.
- Every cue is in the list for a reason given in the "teaches or signals" column. Candidates that had none were cut
  (B.12).

### B.1 Persistent layers (built once, driven by parameters)

| Id | Scenes; steps | Trigger (start; stop) | Type | How it is made | Where | Level, ducking | Length | Teaches or signals | Comfort | Routes |
|---|---|---|---|---|---|---|---|---|---|---|
| SND-AMB-ROOM | [0 1 2 3 4 5 C] every step; the main layer in Scene 0, the calm pauses, the calm view, Scenes 4 and 5 | Starts 0.3 s after the VR-button gesture with a 1.5 s fade-in; runs while the session is visible; stops with SND-SYS-OFF | bed | noise -> low-pass 350 Hz (12 dB per octave) -> gain. No tone, no modulation | HL, two decorrelated channels | -10 in the rooms and the calm view; -20 under the artery bed | continuous | "The sound is on and the cockpit is a quiet place." Makes a designed silence read as silence, not as a broken headset. In the calm states, where the heartbeat rests (G-28), it is the only sustained sound | Must be inaudible from a headset lying on a desk (DC-SND-04). If the small speakers do not reproduce it, raise the cut-off towards 500 Hz, not the level | S J |
| SND-HRT-BEAT | [0 1 2 3 4 5] from page 1 of S0-04 (or from the start of S0-06 on routes without S0-04) to "finish" in S5-04; silent in every calm state (UI_RULES part B) and whenever time is stopped or an age-dial run plays, and then the monitor is drawn PAUSED (UI-44); ON in S3-91, which is not a calm state; states in B.2 | The beat clock (D.3). Starts with a fade-in over three beats when the patient monitor appears; stops only by a state change of B.2, each with a fade of at least 0.3 s; comes back from a calm state with the same three-beat fade-in | loop | Double thump per beat, recipe in B.2 | CK(`Cockpit_Monitor`) in every state but one: HL during the "real speed" seconds of S1-01 (B.2). Never on the heart model, which is still and does not beat (ruling on SQ-01) | -12 to +2 by state (B.2); never ducked by cues; ducked -6 by narration | one double thump per beat at `[FACT: FN-45]` (F-040) | The sound of the monitor needle: the patient is alive and his heart keeps beating; in Scene 3 it beats on over a silent artery. That it keeps ONE steady rate through the whole lesson is a labelled simplification of the lesson, not a statement about patients (F-164, Simplification 26). It is the lesson's second, real-speed time base (A.3) | Low and soft; no tempo change, no irregular beat, no stop, no flat line (B.2; F-164). A student can switch the heartbeat sound off and keep the monitor: "monitor only" (C.8). The calm view is free of it (C.9) | S J |
| SND-BED-NEAR | [1 2 3 4] from the "real speed" mark of S1-01; every step where blood flows past the seat; in S3-91 muffled under the reading duck, following the flow bar of the LIVE monitor; again from S4-06 | Driven by four parameters set by the step state (B.3): `flow` 0-1 (= the flow bar of the monitor), `lumen` 1-0.3 (= the channel bar of the Scene 2 map; allowed only on the three conditions of F-165, below this table), `muffle` 0 or 1, `warm` 0 or 1. Every change is a ramp of at least 0.4 s | bed | noise (pink-weighted) -> low-pass, cut-off 140 Hz at `flow` 0.1 rising to 420 Hz at `flow` 1, Q 0.7 -> high-pass 40 Hz, rising to 120 Hz as `lumen` falls (the band narrows with the channel bar; no resonance, no tone, and the level does not rise) -> gain = `flow` to the power 1.5. Two slow modulators (0.11 Hz and 0.27 Hz, +/-8 % of the cut-off) give liquid movement without a rhythm. `muffle` multiplies the cut-off by 0.6. `warm` adds a pad: two sines a major third apart near 200 and 250 Hz, low-passed, 2 s attack, held 8 s, then faded | HL in Scenes 1-3 (the seat is inside the stream). WA(`Artery_Model_S4`, about 1 m) in Scene 4 (the seat is in a room) | 0 = REF at `flow` 1. Reading duck -6 while a prediction or recap panel is up. Narration duck -9 | continuous | The flow bar of the monitor in sound: steady = steady supply, thinner = less, silent = blocked, back = reopened. A stand-in made by the computer, not the sound of blood (F-166). It makes no statement about a narrowing (F-165) | The slow modulators are sound only; nothing that is seen moves with them (RC-08 is about what is seen; no study of slow sound swells was found, R4 Q10 item 3, so the depth is kept small) | S J |
| SND-BED-FAR | [1] the "real speed" seconds of S1-01 (at most 3 s at full level). Optional in the slow-motion steps of Scenes 1 and 3, only if the visible distant-core surge of Q-14 is kept after DC-R4-04 | The beat clock: one swell per beat, beginning after the second heart sound. The second sound starts 320 ms into the beat (F-162 as corrected by R10); the swell starts about 390 ms into it, when the second thump has ended (a design value inside that ruling), and is back at its floor before the next beat. It rises from a lower, continuing level and never from silence: flow in this artery does not stop while the heart contracts (F-045; R10). Depth parameter `pulse` 0-1 | bed (pulsed) | noise -> band-pass centred 450 Hz, Q 0.8 -> gain envelope per beat: A 120 ms, then falling to its floor over the relaxation part of the beat. The envelope shape is taken from the flow waveform of `src/sim` when it exists | HL and wide at real speed. If kept at slow motion: fixed front-centre, low-passed at 500 Hz, so it is heard as far away | Real speed: swell peak +4, floor -6; the floor is audible for the whole of the real-speed seconds, and SND-BED-NEAR at `flow` 1 sounds under it. Slow motion: off by default; if kept, -10 with a swell of at most 2 dB | at most 3 s at full level, then 6 dB lower until the dial moves on (B.4, SND-TIME-START) | In this artery the rush comes while the heart relaxes, after the double beat (F-162, F-045): the one moment where the small screen, the monitor and the sound share one time base. Its seen twin is the flow bar of the monitor, which swells after each beat in these seconds, from a lower level and never from empty; no caption says it (ruling on SQ-18), the teacher guide does (A.3) | Enters over 0.4 s, never as a burst. It ends when the dial goes on to "slow motion" | S J |

The three conditions on `lumen` (F-165; this closes SQ-06). The bed may follow the channel bar of the map only while
all three hold:

1. It is the reading of a gauge made audible, like the whole bed (F-166): `lumen` reads the channel bar and nothing
   else. It is not driven by the look of the wall, by the degree of narrowing as a number, or by the step.
2. It stays noise-like. Only the lower edge of the band moves (high-pass 40 -> 120 Hz). No filter Q above 0.7, no
   band-pass, no oscillator, no whistle, no hiss, no rise in level as the channel narrows.
3. No panel, caption, narration or teacher-guide text says or implies that the narrowing can be heard. This binds this
   document as well: no "teaches or signals" cell claims it.

If one of the three cannot be kept - in the code, in the script, or on the headset, where a listener who calls the
narrowed bed "a whistle" or "a tone" breaks condition 2 (DC-SND-10) - `lumen` is fixed at 1 and the bed sounds the same
at every age of the patient. Nothing else in the design depends on `lumen`.

### B.2 The heartbeat (SND-HRT-BEAT) in detail

Recipe (the first heart sound is called "lub" here, the second "dub"):

- Tone: one sine oscillator. Lub: pitch glide 140 -> 75 Hz in 110 ms, A 15 ms, D 45 ms. Dub: 170 -> 110 Hz in 70 ms,
  A 12 ms, D 30 ms, 4 dB quieter. T-009 (D-046, every route): a soft low thud, felt more than heard - lub 100 -> 52 Hz
  in 130 ms, A 20 ms, D 100 ms, -2.6 dB; dub 124 -> 70 Hz in 90 ms, A 14 ms, D 45 ms, -5.8 dB (3.2 dB under the lub's
  peak); skin 170 / 210 Hz, 14 dB below the tone. The part trims keep a beat's RMS where the old recipe put it
  (MEASURED offline: ROOM alone -22.2 before, -22.1 after; its peak 4 dB lower), so every heartbeat level of this file
  stands. The lub now ends by about 190 ms, the dub by about 410 ms (inside GAP.afterDub); the gap still reads as two
  sounds. The octave partial below carries the low lub on the headset's speakers (DC-064).
- Body partial for small speakers: a second sine one octave above the tone, 6 dB below it, same envelopes. Its job is
  to keep the beat audible on speakers that give little below about 150 Hz (an assumption about the headset: DC-SND-02).
- Skin: noise -> band-pass (240 Hz for lub, 320 Hz for dub, Q 1.2), same envelope, 8 dB below the tone. It takes the
  electronic edge off the sines.
- Sum -> "chest" low-pass (240-400 Hz by state) -> level -> place.
- Timing inside the beat (F-162 as corrected by the refute check R10): the lub starts at 0 ms, the dub at 320 ms
  (allowed 280-340 ms), then nothing until the end of the beat (857 ms at the rate of F-040). The first ruling gave
  280 ms, which was the textbook length of the contraction and not a measured gap between the sounds; R10 reports a
  measured mean of 313 to 327 ms at this rate in 1,969 healthy adults. The lub has ended by about 110 ms and the dub by
  about 390 ms, so the two are heard as two sounds, and the pause after the second (537 ms) is one and a half to two
  times as long as the gap between them.
- Character (F-163; R10 confirms the classification: the sources read disagree): which of the two real heart sounds
  is longer, lower or louder is unverifiable in FACTS. The
  timbre above (second thump shorter, slightly higher, 4 dB quieter) stays as a design choice that makes a
  recognisable double beat and claims nothing; no panel, narration or teacher-guide sentence describes it. A statement
  becomes possible only by the unlock of F-163 (a textbook read by a person, or the physician reviewer listening to
  the cue on the headset: DC-SND-02 can carry that listening).
- Rate: `[FACT: FN-45]` (F-040), one value for the whole lesson, as a labelled simplification (F-164).
- Cost: about 16 parameter events per beat, written one to two beats ahead; no node is created per beat (D.3).

How the beat maps to the monitor: the needle and the sound read the same beat clock (D.3). The needle makes one
excursion per beat with the same two-part shape (0 ms and 320 ms); it is drawn at the time the sound actually leaves
the speaker (clock time plus the output latency of the audio context, D.4). One beat on the monitor = one double
thump, nothing else: the monitor has no scale of "beats per window second". The flow bar reads `flow`; during the
real-speed seconds of S1-01 it also swells after each beat, from the same clock, with SND-BED-FAR. With the setting
"monitor only" the needle and the bar do exactly the same and the heartbeat bus is silent. LIVE or PAUSED (UI-44) is
decided by the heartbeat STATE (OFF = PAUSED, any other state = LIVE), not by the gain of the heartbeat bus, so that
"monitor only" and the app volume "off" keep the monitor LIVE. Phase 2 (UI_RULES J.10 ruling 8): the flag
`monitorLive` is owned by the one session state of `src/core`, which folds in the calm states, the visibility and the
heartbeat rests; the audio engine mirrors it under the same name and exports the beat phase (D.3). The change between the two drawings starts with the fade of the sound and is over within 0.3 s. Between the
first balloon of S4-04 and the press on "show the flow" in S4-06 the flow bar has its "not measured yet" form inside
LIVE; the bed is silent then, as it is at zero flow (no reading, no flow sound).

States (the names are those of the first draft; GAUGE now means "at the monitor, in slow motion"):

| State | Steps | Where | Level | Chest low-pass | What the student should notice |
|---|---|---|---|---|---|
| OFF | S0-01 to S0-03 (no monitor yet); whenever time is stopped (last mark of S0-06, start of S1-01, while the "real blood" button of S1-07 is held); while the age dial of Scene 2 runs; every calm state of UI_RULES part B: the calm view (also when the app enters it), C1-01, C2-01, the open menu, the teacher page, the "welcome back" panel, the wrap-up notice, the 30-minute stop; after "finish". NOT in S3-91 (SQ-21 closed: it is not a calm state) | - | silent | - | One rule without an exception: whenever the sound is silent the monitor is drawn PAUSED (pause mark, frozen dimmed readings, never a flat line; UI-44). The time field of the label strip, the opaque glass or the panel says why |
| LIFE | S0-04 from page 1, S0-05, S0-06 marks 1-4 | CK(`Cockpit_Monitor`) | -6 | 400 Hz, closing one step per dial mark (400, 340, 290, 250) | Life size, real time: here the sound needs no caveat. It gets more muffled as the student goes inside (SCENES S0-06); the room tone does the same |
| REAL | S1-01, "real speed" mark: full level while the small screen shows streaks (at most 3 s); if the student waits there, 6 dB lower from then, rhythm unchanged, monitor LIVE, the flow bar swelling on after each beat (SQ-25 closed: SCENES I.7 D agreed) | HL, wide | +2, then -4 | 400 Hz | Double beat, then the rush (SND-BED-FAR), as the flow bar swells after each beat |
| GAUGE | Scene 1 from the "slow motion" mark; Scene 2 while the dial rests; Scene 3 to the blockage; S3-91 pages 1-3 | CK(`Cockpit_Monitor`) | -4 | 300 Hz | The beat comes from the monitor again, not from the blood, and it has not slowed |
| ALONE | S3-05 from the moment the flow bar reads zero; S3-06 to S3-08; S3-90; S3-91 from the fall of the flow bar on page 4 | as GAUGE | -4 (unchanged) | 260 Hz | Nothing is added. The bed is gone, so the same quiet beat is all that is left: the needle beats over an empty flow bar |
| QUIET | retired. It was the quiet heartbeat of the calm view and the calm pauses; those are OFF now (G-28). S3-91 is GAUGE / ALONE, not QUIET (SQ-21) | - | - | - | - |
| ROOM | S4-01 to S4-05 | CK(`Cockpit_Monitor`) | -8 | 280 Hz | The monitor in a treatment room: needle beating, flow bar at zero |
| BACK | S4-06 to S4-09 | as ROOM | -6 | opens 280 -> 400 Hz over 3 s | The same rate, a little warmer and clearer; not louder than in Scene 1. Sound design only: described in no panel, caption, narration, guide or presenter text, and never as a change in the heart (F-164, ruling 5). If listeners in DC-SND-10 report "his heart got stronger", BACK is replaced by ROOM |
| END | Scene 5 | as ROOM | -12, fading to OFF over 4 s at "finish" | 300 Hz | The lesson lets go of the sound before the headset comes off |

What the heartbeat never does (this is how Scene 3 stays sober, and it is the ruling of F-164): no faster or slower
tempo, no skipped or irregular beat, no stop that reads as an event of the story, no flat-line tone, no pitch drop, no
added echo or room, no level above the Scene 1 value, no sub-bass. Each of the first three would be an unsourced claim
about the patient and a fright cue. When the heartbeat does go silent (time stopped, a time-lapse run, a calm state) it
goes by a fade together with everything else that is fading, never last, never alone and never by slowing down; when
it returns it returns at the unchanged rate.

### B.3 State of the bed and the heartbeat per step

"Bed" = SND-BED-NEAR (`flow`) unless "room" (SND-AMB-ROOM at -10, bed off) is written. The global cues (UI, hints,
skip, menu, calm view, system) can fire in every step and are not repeated. Every calm state of UI_RULES part B (the
calm view, the open menu, the teacher page, the system panels) overrides the row of any step while it is open: bed off,
room tone only, heartbeat OFF, monitor PAUSED (C.9). It is left only by an aimed press ("continue" or the bar target,
UI-21); then the row holds again from where the step was, and an authored animation that was cut holds its still first
frame for 1.0 s before it plays again from its start with its own cue (UI-22). Hint cues in every row follow the
per-page ladder of UI-86 (B.11). Rows follow the step table of SCENES as of the fourth revision (c67724c, f14f354, cea69ba, 72683e7).

| Step | Bed | Heartbeat | Cues of this step |
|---|---|---|---|
| S0-01 | room | OFF | SND-SYS-START on entering VR; SND-UI-DONE (the card with the matching number); SND-UI-PRESS (a wrong card or "I cannot read it": information, not a mistake, so not the retry cue - SCENES S0-01); SND-UI-PAGE (the help pages) |
| S0-02 | room | OFF | SND-UI-DONE |
| S0-03 | room | OFF (no monitor yet: the calm view is rehearsed before there is any heartbeat) | SND-CALM-IN on entering (any face button, or the bar target); a second thumb press while calm changes nothing and has no sound (UI-21); SND-CALM-OUT on the aimed press on "continue" (it takes the place of the press cue); then SND-UI-DONE (completion: `calm_entered && select(UI_Calm_Continue)`) |
| S0-04 | room | LIFE starts on page 1, when the patient card and the monitor appear LIVE (fade-in over three beats) | SND-UI-PAGE ("next" to page 2), SND-UI-RETRY (another artery), SND-UI-DONE |
| S0-05 | room | LIFE | SND-PRED-COMMIT (P0) |
| S0-06 | room; its low-pass closes one step per mark | LIFE, one step more muffled per mark (starts here on routes without S0-04); OFF at the last mark (time stopped), monitor PAUSED | SND-DIAL-DETENT x4, SND-MAG-STEP x4, SND-TIME-STOP at the last mark, SND-PRED-REVEAL (P0), SND-UI-PAGE (the micrometre page `S0-06.pan.1`, after the last mark; also on the jury demo since the fourth revision) |
| S1-01 | `flow` 0 (stopped) -> 1 with `pulse` 1 (real speed: full level while the small screen shows streaks, at most 3 s; if the student waits there, far layer 6 dB lower with its rhythm, while the small screen holds its still picture) -> 1 steady, `pulse` 0 (slow motion) | OFF (monitor PAUSED) -> REAL (monitor LIVE; after the 3 s 6 dB lower, the flow bar swelling on after each beat: SQ-25 closed) -> GAUGE | SND-DIAL-DETENT x2, SND-TIME-START, SND-TIME-SLOW; then SND-UI-PAGE on "next" on the slow-motion caption (and on the optional second page `S1-01.cap.4`); SND-UI-DONE (completion since the fourth revision: `dial == slow && select(UI_Next)`) |
| S1-02 | `flow` 1 | GAUGE | SND-SCAN-AIM, SND-SCAN-LOCK, SND-SCAN-ID (red cell), SND-UI-RETRY, SND-CELL-PASS |
| S1-03 | `flow` 1 | GAUGE | as S1-02 with SND-SCAN-ID (platelet) |
| S1-04 | `flow` 1 | GAUGE | as S1-02 with SND-SCAN-ID (white cell); the search arrow at 15 s is hint 1 |
| S1-05 | `flow` 1 | GAUGE | SND-SCAN-STAIN (the slide card appears; again when it is put away), SND-UI-RETRY, SND-UI-DONE |
| S1-06 | `flow` 1 | GAUGE | SND-PRED-COMMIT (P1), SND-S1-PLATELETS, SND-PRED-REVEAL |
| S1-07 | `flow` 1 -> 0 while the hold button "real blood" is held -> 1 on release (0.6 s ramps). Both forms: the full still shell at P100 / P50, and the still picture on a figure page on a tier without headroom; time is stopped in both while the dense view is shown (SCENES S1-07, fourth revision: the default of this document taken) | GAUGE -> OFF (monitor PAUSED, as SCENES S1-07 rules) -> GAUGE with the three-beat fade-in | SND-TIME-STOP, SND-S1-DENSITY (fill, clear). Released before the 2 s: the clear half plays and the hold starts again; no retry cue. A calm view during the hold ends it as a release (UI-67): the clear half is not played, the calm mix takes over |
| S1-08 | `flow` 1 | GAUGE | SND-PRED-COMMIT (P1x), SND-S1-TRACER, SND-PRED-REVEAL |
| S1-09 | `flow` 1, reading duck | GAUGE | SND-UI-RETRY, SND-LOG-SAVE |
| C1-01 | off; room tone only | OFF, monitor PAUSED | SND-CALM-IN (with the fade of the glass), SND-CALM-READY at 45 s with a short pulse in the controller (adopted by SCENES C1-01), SND-CALM-OUT on the aimed press on "continue". A thumb button during the pause changes nothing and has no sound (UI-21, UI-25) |
| S2-01 | `flow` 1 | GAUGE | SND-UI-REVEAL (cut-away) |
| S2-02 | `flow` 1, reading duck | GAUGE | SND-PRED-COMMIT (P2) |
| S2-03 | `flow` 1, reading duck on the first-use page; `flow` 1 -> 0 while the dial runs (6.0 s) -> 1; reading duck on the mechanism figure page | GAUGE -> OFF during the run (monitor PAUSED; the time field of the label strip says time-lapse) -> GAUGE | SND-UI-PAGE (first-use page), SND-DIAL-DETENT, SND-LAPSE, SND-UI-PAGE (figure page), SND-UI-DONE |
| S2-04 | `flow` 1 while the cell rolls (flow shown). After "go in": ONE world fade (about 1 s) takes the flow away and brings in the cell block (X-23, front about 3 m); while the block is up the flow is HIDDEN in the picture, but the flow bar of the monitor still reads 1, so the bed stays at `flow` 1, with `muffle` 1 and -6 (heard through the wall). A second world fade after "leave" removes the block and brings the flow back: `muffle` 0 | GAUGE (time runs; only the picture hides the flow) | SND-S2-ADHERE, SND-S2-ENTER (inside the first world fade; its reverse, without the swell, inside the second), SND-S2-ENGULF x4 (each with the soft arrival of the new droplets), SND-S2-STUCK, SND-UI-PAGE (page 2) |
| S2-05 | A world fade at the start brings in the WINDOW BLOCK (X-23, cut face 4-5 m ahead); the flow is hidden in the picture while it is up (through S2-06). Between the runs the bed follows the flow bar (`flow` 1), as in S2-03; during each 6.0 s run `flow` 0. No sound for the block's fades (a world fade has no cue of its own, as C2-01). After mark 4 `lumen` is still 1: the bed is unchanged, as the channel bar is. Reading duck on the figure page | as S2-03: OFF (monitor PAUSED) during each run, GAUGE between | SND-DIAL-DETENT x2, SND-LAPSE x2, SND-UI-PAGE ("next"), SND-PRED-REVEAL (P2, on the figure page) |
| S2-06 | The window block of S2-05 stays (flow hidden in the picture); the last run is 4.2 s at `flow` 0, then `flow` 1; after the run `lumen` follows the channel bar of the map: the lower edge of the bed's band rises a little (only on the three conditions of B.1). Reading duck on the two figure pages. The block leaves under a world fade after page 2, silently | as S2-03 | SND-DIAL-DETENT, SND-LAPSE, SND-UI-PAGE x2 ("next" twice) |
| S2-07 | `flow` 1, `lumen` as S2-06, reading duck | GAUGE throughout. Changed from the first draft: the 5 s redraw is a diagram inside the panel, the time mode of the window does not change, so the needle and the heartbeat go on | SND-UI-TOGGLE (cards; the locked card), SND-UI-PAGE ("run to today" is the page turn), SND-LAPSE (map preset, 5 s, at the panel), SND-UI-PAGE ("next"), SND-UI-DONE |
| S2-08 | reading duck | GAUGE | SND-UI-RETRY, SND-LOG-SAVE |
| S2-09 | `flow` 1 | GAUGE | SND-PRED-COMMIT (P2x), SND-S1-TRACER, SND-PRED-REVEAL |
| S2-90 | `flow` 1, `lumen` at today's value, reading duck | GAUGE | SND-UI-PRESS |
| S3-01 | `flow` 1, `lumen` at today's value | GAUGE | SND-UI-PRESS - the same cue for "watch it here" and "watch it as a diagram", so a neighbour cannot hear which was chosen (SCENES S3-01: the choice is private) |
| S3-02 | reading duck | GAUGE | SND-PRED-COMMIT (P3) |
| S3-03 | `flow` 1. On routes without S3-04: `flow` 1 -> 0.7 during the 5.9 s stretch that plays behind the feedback page, under the reading duck, with no cue of its own (nothing of it is in view) | GAUGE | SND-DIAL-DETENT, SND-S3-CUE (2 s), SND-S3-CRACK, SND-S3-PLATELET (one tick as each catching thread - tether - is drawn: the capture is read from the tether and the scan, never from a visible stop), SND-SCAN-AIM, SND-SCAN-LOCK, SND-SCAN-ID (activated platelet), SND-PRED-REVEAL (P3). After a calm view during the cue or the tear: when the glass has cleared, 1.0 s of still first frame, then the replay again from SND-S3-CUE (SCENES rule 4, UI-22) |
| S3-04 | `flow` 1 -> 0.7 across the 5.9 s stretch (follows the flow bar of the monitor) | GAUGE | SND-DIAL-DETENT, SND-LAPSE (replay preset), SND-S3-FIBRIN, SND-SCAN-LOCK, SND-SCAN-ID (fibrin) |
| S3-05 | Dial press (2 s) and the red stage of 12.0 s at the one replay factor: `flow` holds at 0.7 (on every route: without S3-04 the stretch played at the end of S3-03); in the last 4 s of the stage SND-S3-OCCLUDE takes `flow` -> 0 with the flow bar; then the quiet of 4 s (3 s in the demo). "Next" is live after about 18 s | GAUGE -> ALONE: the needle beats on over the empty flow bar | SND-DIAL-DETENT, SND-LAPSE (replay preset, for the 12 s of the stage; it ends with the stage, before the quiet), SND-S3-OCCLUDE; then SND-UI-PAGE x2 on "next", which is dimmed and silent until the quiet has passed. A calm view during the stage: the stage, SND-LAPSE and the fall play again from their start after 1.0 s of still first frame (the bed comes back at 0.7 with the glass). A calm view during the quiet: on return the quiet is held again in full before "next" is live (default of this document; asked of the lesson-designer, H.5). Calm panels from here to the end of S4-06 carry CALM.pan.3 (text, no sound) |
| S3-06 | `flow` 0 | ALONE | Part 1 (explain page, "the classic heart attack"): SND-UI-PAGE on "next". Part 2: SND-PRED-COMMIT (P3b, picture cards). Part 3: SND-DIAL-DETENT and SND-S3-CLOCK at each of the three steps of the clock dial, then SND-PRED-REVEAL. Part 4: SND-S3-CALL - or SND-UI-PRESS ("rest and wait"), the kind line, and SND-S3-CALL when the call is made |
| S3-07 | `flow` 0 | ALONE | SND-UI-RETRY, SND-LOG-SAVE, SND-UI-PAGE ("more") |
| S3-08 | `flow` 0 | ALONE | SND-DIAL-DETENT, SND-UI-REVEAL. No sound of its own (EXTRA, off by default) |
| S3-90 | `flow` 0 | ALONE | SND-UI-PRESS |
| S3-91 | NOT a calm state ("glass closed throughout"; SQ-21 closed by SCENES I.7 D). The bed stays and follows the flow bar of the LIVE monitor, under the reading duck and with `muffle` 1 (heard through the closed glass): `flow` 1 on page 1, 0.7 on pages 2 and 3; on page 4 it follows the bar to 0 by the bed's plain 4 s ramp. Not SND-S3-OCCLUDE: no closing sweep, no silence hold, "next" is not held back by sound | GAUGE on pages 1-3 (at its normal level: the reading duck lowers the bed, not the heartbeat, C.6); ALONE from the fall on page 4, the needle beating on, with the line "[U-1: Bat's grandfather's; was Dorj's] heart goes on beating." Monitor LIVE throughout | SND-UI-PAGE x3. No crack, platelet, fibrin or blockage cue: the diagram version is also the quiet version. Reached from S3-01: SND-UI-PRESS. Reached from the calm panel ("continue as a diagram"): that aimed press leaves the calm state, so SND-CALM-OUT plays, and bed and heartbeat (three-beat fade-in) return in the S3-91 state. Then S3-06 and S3-07 as above. Device check DC-SND-15 |
| C2-01 | off; room tone only | OFF, monitor PAUSED; the panel carries CALM.pan.3 "The monitor is paused. [U-1: Bat's grandfather's; was Dorj's] heart goes on beating." (SQ-24 closed) | SND-CALM-IN, SND-CALM-READY, SND-CALM-OUT on the aimed press on "continue". No sound for the scale change behind the opaque glass |
| S4-01 | room; `flow` 0 | ROOM (monitor LIVE: needle beating, flow bar at zero; from the first balloon of S4-04 to the press in S4-06 the bar is drawn "not measured yet", and the bed stays silent) | SND-UI-RETRY (another place), SND-UI-DONE |
| S4-02 | room | ROOM | SND-PRED-COMMIT (P4a), SND-PRED-REVEAL |
| S4-03 | room | ROOM | SND-S4-WIRE while "advance" is held (three stretches of at most 5 s each; on release the loop stops and the wire stays), SND-UI-PRESS (branch chosen), SND-S4-SLIDEBACK (wrong branch), SND-S4-CONTACT (at the block) |
| S4-04 | room | ROOM | SND-S4-INFLATE while "inflate" is held (three count ticks, one with each drawn tick; released early: the pitch falls back with the needle, earned ticks stay and are not sounded again), SND-S4-DEFLATE |
| S4-05 | room | ROOM | SND-S4-STENT while "inflate" is held (at most 4 s; released early: the loop stops, the mesh stays as far open as it is and the next hold goes on from there), SND-S4-WITHDRAW |
| S4-06 | SND-S4-RETURN: `flow` 0 -> 1 over about 3 s with `warm` 1, as the flow bar leaves "not measured yet" and rises; anchored on the model | ROOM -> BACK | SND-S4-RETURN on the press on "show the flow" (`UI_Contrast`); then SND-UI-PAGE x3 ("next": page 1, the diagram with its illustration label; "next": page 2, the same diagram with the scar; "next": page 3, the closing line); SND-UI-DONE (completion `page == 3`) |
| S4-07 | `flow` 1 at -6 | BACK | SND-PRED-COMMIT (P4b), SND-UI-REVEAL ("look"), SND-PRED-REVEAL |
| S4-08 | reading duck | BACK | SND-UI-RETRY, SND-LOG-SAVE |
| S4-09 | `flow` 1 at -6 | BACK | SND-UI-REVEAL (open, close) |
| S5-01 | the bed fades out over 3 s on entering Scene 5; room | END | SND-S5-ORDER x4, SND-UI-RETRY |
| S5-02 | room | END | SND-UI-RETRY or SND-UI-DONE |
| S5-03 | room | END | SND-UI-DONE, the same for every card: a question with a key (F-130), but every choice completes the step and gets the same answer page, so the sound does not tell a neighbour which card was right (redesigned in the third revision of SCENES; P5 retired, so no SND-PRED-COMMIT here) |
| S5-04 | room | END -> OFF | SND-S5-LOG (the log opens on page 1), SND-UI-PAGE (the further pages, optional), SND-S5-FINISH ("finish" is on every page) |
| Menu, teacher page, system panels (over any step) | off; room tone only | OFF, monitor PAUSED (calm states, UI_RULES part B) | SND-UI-MENU when the student opens the menu; "continue where you were" leaves like SND-CALM-OUT. The system panels have their own cues (SND-SYS-28MIN, SND-SYS-30MIN; "welcome back": none, SND-SYS-RESUME on "continue"). Under the headset's own system menu (`visible-blurred`) the same mix and no cue (UI-111) |

### B.4 Dials and time

| Id | Scenes; steps | Trigger (start; stop) | Type | How it is made | Where | Level, ducking | Length | Teaches or signals | Comfort | Routes |
|---|---|---|---|---|---|---|---|---|---|---|
| SND-DIAL-DETENT | [0 1 2 3] S0-06 (magnification dial); S1-01, S3-03, S3-04, S3-05, S3-08 (time dial); S2-03, S2-05, S2-06 (age dial); S3-06 (clock dial) | A dial moves by one mark | UI | tick: noise -> band-pass 900 Hz, Q 3, A 8 ms, D 35 ms, plus a 30 ms sine at a pitch per dial (magnification 330 Hz, time 392 Hz, age 294 Hz, clock 262 Hz), so each dial has its own voice | CK(the dial) | -3 | 60 ms | "One press = one mark." Which dial it was can be told by ear | Band-limited below 1.5 kHz so it leaks little | S J |
| SND-MAG-STEP | [0] S0-06, each of the four dial steps; once when the step is skipped | Starts with the fade-out of the view, ends with the fade-in (at most 0.5 s each way) | one-shot (transition) | No sweep. Room tone and heartbeat dip by 6 dB for the dark part of the fade and return with the low-pass one step lower (B.2, LIFE). On arrival a soft two-note step: two sines 40 ms apart, the pair a whole tone lower at each mark (392/330, 349/294, 311/262, 277/233 Hz) | HL | -4 | up to 1.0 s | "You went one step smaller by your own press, and the world outside sounds more muffled." The arrival is marked, not the journey | No glide, no pan, no rising or falling noise: nothing that sounds like flying (RC-01, RC-10) | S J |
| SND-TIME-STOP | [0 1] the last mark of S0-06 (time stopped at cell scale); S1-07 while the hold button "real blood" is held | Time mode becomes "stopped" | one-shot (transition) | No new source. Bed, far layer and heartbeat fade out in 0.3 s while the bed low-pass closes to 120 Hz; the room tone stays at -14 | HL | to silence | 0.3 s, then silence for as long as time is stopped | "Time is stopped." The first designed silence: the cells hang still, the monitor shows its pause mark and nothing sounds | Silence is entered by a fade, never by a cut; the room tone stays, so the headset does not seem dead | S J |
| SND-TIME-START | [1] S1-01, dial step to "real speed" | Time mode becomes "real" | one-shot (transition) | No new source. SND-BED-NEAR (`flow` 0 -> 1 in 0.4 s), SND-BED-FAR (`pulse` 1) and SND-HRT-BEAT (REAL, first beat at half level) enter together. The beat clock is restarted so that the first lub falls 0.25 s after the press. Full level lasts as long as the streaks on the small screen (at most 3 s, SCENES S1-01); if the dial has not moved on by then, heartbeat and far layer fall by 6 dB over 1 s and keep their rhythm, so the loudest state of Scene 1 never lasts longer than 3 s | HL | bed 0, far layer peaks +4, heartbeat +2 | 0.4 s entry, then at most 3 s at full level | "You started the blood. This is its real rhythm: too fast to follow by eye, easy to hear" (`[FACT: FN-06 real flow speed]`, `[FACT: FN-45]`) | The largest rise of level after a silence in the lesson: it is a 0.4 s ramp, it stays under the limits of C.2, and the student's own press causes it | S J |
| SND-TIME-SLOW | [1] S1-01, dial step to "slow motion" | Time mode becomes "slow" | one-shot (transition) | "Slow-down" gesture, 1.5 s: `pulse` -> 0; the band-pass of the far layer and the low-pass of the bed glide down by about an octave and settle at the slow-motion values, as when a recording is slowed. The heartbeat does NOT slow: at unchanged rate it crossfades from HL back to CK(`Cockpit_Monitor`) (REAL -> GAUGE) | HL, heartbeat to CK | ends at REF | 1.5 s | The honesty statement in sound: the flow is slowed, the heartbeat is not - it goes back to the monitor (A.3). The caption of this moment says the same in words: "The monitor still beats at real speed" (SCENES S1-01) | The glide is in the flow sound only, short, downward, not panned. If it reads as "falling" on the headset it is replaced by a plain 1.5 s crossfade (DC-SND-10) | S J |
| SND-LAPSE | [2 3] S2-03, S2-05, S2-06 (age dial runs); S2-07 (the map, 5 s); S3-04, S3-05 (speeded-up replay) | While the time-lapse or replay animation runs; 0.3 s fade-in; ends with the animation | loop | Soft even ticks at a constant 8 per second (decades preset) or 4 per second (replay preset): noise -> band-pass 1.2 kHz, D 20 ms, over a quiet noise wash (band-pass 600 Hz, Q 0.5). Constant rate and constant pitch: no acceleration, no rising tone | CK(the dial that was pressed); CK(the panel) in S2-07 | -4 (each tick -8) in an age-dial run, where bed and heartbeat are off; where the bed stays (S2-07, S3-04, S3-05) the wash sits under it at -13 (Wave C fix round) | as long as the run (design: 4-6 s per dial step). The real spans are `[FACT: FN-25]` and `[FACT: FN-31 real time spans of clot growth]`; they are on the label strip, not in the sound | "Time is running fast now; the blood flow is hidden." It fills the seconds in which bed and heartbeat are faded out, so the change of time mode is heard as deliberate. In S2-07 it marks the redraw of the diagram only: bed and heartbeat stay. When a run is played again after a calm view (SCENES rule 4) this cue starts again with it, after the 1.0 s of still first frame (UI-22). A stretch that plays behind a page with nothing of it in view (S3-03 on routes without S3-04) gets no tick | A steady rate cannot build tension. No alternating "tick-tock", so it is not a countdown | S J |

### B.5 The cell scanner

| Id | Scenes; steps | Trigger (start; stop) | Type | How it is made | Where | Level, ducking | Length | Teaches or signals | Comfort | Routes |
|---|---|---|---|---|---|---|---|---|---|---|
| SND-SCAN-AIM | [1 3] S1-02 to S1-05, S3-03, S3-04 | A cell becomes the outlined candidate of the aim cone and stays so for 120 ms; at most 3 per second | UI | tick: sine 660 Hz, A 8 ms, D 25 ms | WA(candidate cell) | -12 | 35 ms | "This is the cell the scanner would take." Twin of the outline | So soft and so rate-limited that sweeping across many cells is not a rattle; off while narration plays | S J |
| SND-SCAN-LOCK | [1 3] the same steps | `scan(...)`: trigger pressed on a candidate | one-shot | Two parts: a soft "hold" (sine 520 Hz, 40 ms) at the cell; then, as the still copy appears on the scan plate, a 150 ms tone rising a fourth (440 -> 587 Hz) at the plate | WA(cell), then CK(`Cockpit_ScanPlate`) | -3 | 0.25 s | "Caught: the copy is on the plate, look down." Leads the eyes from the stream to the plate | - | S J |
| SND-SCAN-ID | [1 3] S1-02, S1-03, S1-04, S1-05 (type card), S3-03, S3-04 | The right name is chosen | one-shot | partial tone, two notes rising a fifth, 90 ms each. The register follows the size ORDER of what was identified, smaller = higher: platelet highest, red cell in the middle, white cell lowest (`[FACT: FN-03]`, `[FACT: FN-11]`, `[FACT: FN-12]`: only the order is used). Activated platelet = platelet register with a brighter second note; fibrin = one thin high note | CK(`Cockpit_ScanPlate`) | 0 | 0.2 s | "Identified." The register is a second, redundant code for size | Never the only carrier: name and picture are on the plate. Cut-first feature: if it confuses, every kind uses the middle register (H.2, SQ-07) | S J |
| SND-SCAN-STAIN | [1] S1-05 | `select(UI_Stain)`: the slide card appears beside the floating cell (on); the slide card is put away (off) | one-shot | noise sweep: band-pass gliding 500 -> 1500 Hz in 250 ms for on, reversed for off | CK(`Cockpit_ScanPlate`) | -4 | 0.25 s | "A slide card has appeared beside the cell: a laboratory dye, not a new cell." The floating cell itself is not changed, and neither is its sound | A glide on a console object, short and not panned | - - |

### B.6 Scene 1 - blood flow

| Id | Scenes; steps | Trigger (start; stop) | Type | How it is made | Where | Level, ducking | Length | Teaches or signals | Comfort | Routes |
|---|---|---|---|---|---|---|---|---|---|---|
| SND-S1-PLATELETS | [1] S1-06 | `select(UI_Show_Platelets)` | one-shot | grain cluster: 8 soft ticks (sine 1.1-1.5 kHz, D 20 ms) over 0.6 s, each placed in the direction of one outlined platelet (up to 8 taken from the view, left to right) | WA(platelets) | -6 | 0.6 s | "Many, and all across the view": the spread of the ticks is the audible form of "everywhere". The small excess near the wall is NOT put into the sound: it is too small to hear honestly, the two bars carry it (`[FACT: FN-14]`) | Band-limited, low | S - |
| SND-S1-DENSITY | [1] S1-07 | The hold button "real blood" held (fill); released (clear). Released before the 2 s: the clear half plays and the hold starts again. Same in the still-picture form of a low render tier | one-shot (two halves) | Fill: noise -> low-pass closing from 400 to 150 Hz over 0.8 s, with a swell of 4 dB that ends lower than it began (things close in, then quiet); the room tone's low-pass drops to 200 Hz while the button is held. Clear: the reverse in 0.6 s, then the bed returns | HL | -4 | 0.8 s and 0.6 s, silence between | "Real blood is this crowded: you would see nothing through it" (`[FACT: FN-08]`, `[FACT: FN-53]`) | Time is stopped while the button is held, so the dense view is silent and the monitor PAUSED, not loud: closeness is given by muffling, never by volume. Self-limiting | - J |
| SND-S1-TRACER | [1 2] S1-08, S2-09 (both EXTRA) | `select(UI_Tracer)`, `select(UI_Tracer_Branch)` | one-shot | soft puff: noise -> band-pass 700 Hz, A 20 ms, D 180 ms | WA(release point); CK(console screen) in S2-09 | -6 | 0.2 s | "Released: now watch the line" | - | - - |
| SND-CELL-PASS | [1 2 3] slow-motion steps with visible flow | A cell passes within about 1.5 m of the cockpit glass inside the forward cone; at most one every 5 s; never while a panel is being read or another cue or narration plays | one-shot | very soft low swell: noise -> band-pass 250 Hz, Q 1, A 250 ms, D 400 ms. Its place is fixed when it starts: it does not travel with the cell | WA(cell) | -10 | 0.65 s | Presence and scale: a red cell is a large, soft body close to the window. The cue with the weakest purpose: first to be cut (H.2, SQ-08) | It does not move across the head (rule 4 of A.2) and so does not invite head turns; forward cone only (RU-09) | S J |

### B.7 Scene 2 - the white-cell task

| Id | Scenes; steps | Trigger (start; stop) | Type | How it is made | Where | Level, ducking | Length | Teaches or signals | Comfort | Routes |
|---|---|---|---|---|---|---|---|---|---|---|
| SND-S2-ADHERE | [2] S2-04 | The white cell sticks to the lining over the streak | one-shot | soft "tack": sine 300 Hz, A 10 ms, D 60 ms, with a noise tick | WA(`Cell_White_Adherent`, far wall) | -6 | 80 ms | "Look there: one white cell has stopped on the wall." Points at the target of the task (`[FACT: FN-19]`: over the lesion, not on a wall without a deposit, F-060 - so this cue never plays in Scene 1) | - | - J |
| SND-S2-ENTER | [2] S2-04 | First press, "go in": the lifted block appears under a world fade (UI-17 form (b)) | one-shot (transition) | 0.5 s, inside the world fade: bed `muffle` -> 1 and -6 (the low-pass closes); a short low noise swell (band-pass 200 Hz) marks the change of view. The reverse ramp, without the swell, when the block fades back into the wall after "leave" | HL | -3 | 0.5 s | "You are working inside the wall now": the stream is heard through the wall | No pan, no glide; the block does not come towards the face, and neither does the sound | - J |
| SND-S2-ENGULF | [2] S2-04 | Each droplet swallowed, n = 1 to 4 (3 in the jury demo) | one-shot (two parts) | Part 1, the swallow: soft round blip, a sine gliding down a fourth from 420 Hz, A 12 ms, D 120 ms, with a low-passed noise puff - the SAME pitch and length at every swallow (redesigned: the swallows no longer slow down, F-074, science review SH-04). Part 2, 0.3 s later, the new droplets arriving: one soft tick per droplet that arrives (sine 1.0 kHz +/-6 %, D 20 ms, spread over 0.4 s, at most 6), each placed at its droplet; more arrive after each swallow, so the cluster has more ticks each time | WA(droplet), WA(each new droplet) | -2 (part 2: -9 per tick) | 0.15 s + 0.4 s | The mechanic is the pathology: the cell grows and yellows, and after each swallow more fat is there than before: more fat keeps arriving than the cell can carry away (F-074) | A sine, no wet noise: not a mouth or body sound. The ticks do not rise in pitch: not a score, not a reward | - J |
| SND-S2-STUCK | [2] S2-04 | `select(UI_Leave_Wall)` | one-shot | a low settling tone, 150 Hz with its octave, A 200 ms, held 0.3 s, D 0.5 s, at one steady pitch (redesigned: the first draft's rise and fall said "it tries and cannot") | HL | -4 | 1.0 s | "The cell stays in the wall": the helper has become part of the deposit; page 2 says why ("more fat keeps arriving than it can carry away", F-074). Never "too full to move", "cannot move" or "trapped" (science review SH-04), in sound as in words. This is the intended ending, so it is neither the retry cue nor an error | No buzz, no strain | - J |

### B.8 Scene 3 - from crack to clot

| Id | Scenes; steps | Trigger (start; stop) | Type | How it is made | Where | Level, ducking | Length | Teaches or signals | Comfort | Routes |
|---|---|---|---|---|---|---|---|---|---|---|
| SND-S3-CUE | [3] S3-03 | Dial step to "replay" (the "model animation" mark in student text); it plays for the 2 s before the cap moves. It plays again whenever the replay starts again after a calm view, after the 1.0 s of still first frame (SCENES rule 4, UI-22) | one-shot | one soft sustained tone: sine 392 Hz with the fifth above at -10 dB, A 300 ms, held, D 600 ms; steady, no vibrato | WA(`Artery_Cap`, at least 3 m) | -6 | 2 s | "Look there; the replay starts now." The announcement that RC-15 and SCENES S3-03 require | A neutral interval, no rising pitch | S J |
| SND-S3-CRACK | [3] S3-03 | The cap starts to tear; ends when the tear stops growing | one-shot (texture) | grain cluster: dry, sparse ticks (noise grains of 3-6 ms through a band-pass at 1-2.5 kHz, then a low-pass at 3 kHz for distance). The density rises from 2 to 12 per second and falls back over about 1.5 s; every grain has its own 8 ms attack; the cluster as a whole has A 200 ms. No tone, no pitch drop, no low thump | WA(`Artery_Cap`, at least 3 m), low-passed for distance | -2, never above 0 | about 1.5 s (follows the animation, which "unfolds over seconds") | "A thin, stiff layer has given way at its edge" (`[FACT: FN-27 where and how the cap tears]`). A material sound, like a dry mat of fibres parting far away | How it stays scientific and not frightening: (1) dry - no wet, flesh or squelch quality; (2) no impact, boom or sub-bass; (3) quieter than the bed it sits in; (4) announced 2 s before by SND-S3-CUE; (5) far away, to the side, not moving; (6) no voice-like or scream-like sweep; (7) followed by small quiet ticks (platelets), not by an alarm. An erosion without a tear (the extra line of S3-07) has no sound: it is text only | S J |
| SND-S3-PLATELET | [3] S3-03; thins out during S3-04 | Each platelet that is caught, at the moment its catching thread (tether) is drawn (SCENES S3-03, fourth revision: a capture cannot be read from the platelet's motion); at most 4 per second and 20 in all, then it stops | one-shot (pooled) | tick: sine 1.3 kHz with a noise tick, A 8 ms, D 30 ms; the pitch varies by +/-6 % so it does not sound like a machine | WA(the crack) | -9 each | 40 ms each, over about 6 s | "They stick one by one" (`[FACT: FN-28 platelet capture; time scale]`). The stage is in slow motion: the ticks are slow-motion events, and their rate is not a real rate | Sparse | S J |
| SND-S3-FIBRIN | [3] S3-04 | While the threads grow | loop | soft "thread" strokes: noise -> band-pass gliding 800 -> 1200 Hz in 300 ms, 2 per second, alternating between two close band centres | WA(the clot) | -8 | as long as the growth animation (a few seconds; the real span is `[FACT: FN-31]`) | "Something new is being added: threads, not more platelets" - a different timbre from the ticks (`[FACT: FN-29]`) | Thin and quiet. No string-like or eerie tonal glide | - - |
| SND-S3-OCCLUDE | [3] S3-05 | The last 4 s of the 12.0 s red stage that the dial step ("later") starts; it follows the flow bar of the monitor to zero. Not played in S3-91 | bed (transition and silence) | No new source. `flow` falls from 0.7 to 0 over the last 4 s of the stage: the bed's low-pass closes while its level falls, so the bed gets thinner and farther, not just quieter. The last second is a fade to nothing. Then a silence hold of 4 s (3 s in the jury demo) in which only SND-HRT-BEAT (ALONE) and the room tone at -20 are heard. "Next" is dimmed and the hint timers wait until the hold has passed, about 18 s after the press (ruling on SQ-16: the quiet is kept). After a calm view during the stage the stage and this cue play again from their start, after 1.0 s of still first frame; after a calm view during the hold the hold runs again in full | HL | 0 to silence | 4 s fall, 4 s hold | "The blood has stopped." The second designed silence: the absence is the message. The needle beating on over the empty flow bar is the second message: his heart keeps beating (F-164: a sentence about the invented patient; the general sentence is "During a heart attack the heart usually keeps beating"; `[FACT: FN-30]`) | "The quiet lasts a few seconds and is followed by an action" (SCENES S3-05; R4 Q11). No stinger, no drone, no held tone; the heartbeat is not raised | S J |
| SND-S3-CLOCK | [3] S3-06 | Each of the three steps of the clock dial (together with SND-DIAL-DETENT) | one-shot | partial tone: a soft low note (196 Hz) with three upper partials. Where the diagram is still unchanged the note is unchanged; at each later mark it has one partial fewer and a slightly lower low-pass, so it gets plainer as more of the region is hatched as dead (`[FACT: FN-33 when death begins, how long it spreads]` decides at which marks) | CK(`Cockpit_Screen`) | -6 | 0.5 s per mark | "Nothing is lost at first; then, mark by mark, more." The student turns the clock by hand: there is no running clock in the sound | No ticking, no countdown, no alarm, no falling pitch (SCENES F.5 item 6) | S J |
| SND-S3-CALL | [3] S3-06 | `select(UI_Call)`, at the first or at the second offer | stinger | two-note: two soft rising dyads of sines (330 + 415 Hz, then 392 + 494 Hz), 200 ms each, 60 ms apart, A 15 ms. Generic: it imitates no telephone network tone and no digit of `[FACT: FN-35 emergency number]` | CK(the call button) | 0 | 0.5 s | "You did the thing that helps." The one warm sound of Scene 3, tied to an action | "Rest and wait" gets the plain SND-UI-PRESS, never a negative sound; then the kind line; the call is offered again and gets the same SND-S3-CALL - calling second is not rewarded less. No siren follows | S J |

### B.9 Scene 4 - wire, balloon, mesh tube

| Id | Scenes; steps | Trigger (start; stop) | Type | How it is made | Where | Level, ducking | Length | Teaches or signals | Comfort | Routes |
|---|---|---|---|---|---|---|---|---|---|---|
| SND-S4-WIRE | [4] S4-03 | While "advance" is held and the wire moves (three stretches of at most 5 s each); stops within 80 ms on release (the wire stays where it is), at a fork and at the block | loop | noise -> band-pass 500 Hz, Q 2 -> gain, steady (the wire has one fixed speed, so the sound has one fixed pitch); a soft tick at each route mark passed | WA(`UI_Angio_Screen`) | -8 | while held | "The wire moves because you hold, and stops when you let go" | Steady: the sound gives no reward for speed | S - |
| SND-S4-SLIDEBACK | [4] S4-03 | A wrong branch was chosen and the wire slides back to the fork | one-shot | the band-pass of SND-S4-WIRE gliding down a third over 0.5 s | WA(`UI_Angio_Screen`) | -6 | 0.5 s | "That branch leads somewhere else; you are back at the fork." Information, not a penalty: it takes the place of SND-UI-RETRY here | No buzz | S - |
| SND-S4-CONTACT | [4] S4-03 | `wire_at(UI_Angio_Block)` | one-shot | soft thump at 180 Hz, D 80 ms; then SND-UI-DONE | WA(`UI_Angio_Screen`) | -4 | 0.1 s | "The wire has reached the block" | - | S - |
| SND-S4-INFLATE | [4] S4-04 | While "inflate" is held; stops on release | loop | noise -> band-pass -> gain ("pressure"), plus a sine whose pitch follows the gauge needle (220 Hz at rest to 330 Hz at the top of the band; the needle cannot pass the top, so neither can the pitch). While the needle is inside the band a second sine a fifth above joins softly, and one soft tick sounds with each of the three drawn ticks that count the 3 s inside the band. Released early: the pitch falls back with the needle in 0.3 s; ticks already earned stay drawn and are not sounded again | WA(`Artery_Model_S4`) | -6, rising to -3 inside the band | while held (the needle reaches the band within 2 s, then 3 s inside it: at most 5 s, the longest hold of the lesson; the real inflation time is `[FACT: FN-39]` and is on the label strip, not in the sound) | Pressure as pitch: the student hears the needle without looking away from the balloon. The bed stays silent: "for these seconds the artery is completely closed" | Small pitch range (a fifth). No strain, squeak or rubber sound | S J |
| SND-S4-DEFLATE | [4] S4-04 | `select(UI_Deflate)` | one-shot | the tone of SND-S4-INFLATE gliding back to rest in 0.6 s with a soft noise release | WA(`Artery_Model_S4`) | -5 | 0.6 s | "Pressure released; the channel stays pressed open" | No hiss above 3 kHz | S J |
| SND-S4-STENT | [4] S4-05 | While "inflate" is held, until `stent_open` | loop with an end mark | as SND-S4-INFLATE, plus fine soft ticks (grain cluster at 1.5 kHz, 6 per second) while the mesh opens; at `stent_open` a soft two-note "seated" mark. Released early: the loop stops, the mesh stays as far open as it is and the next hold goes on from there | WA(`Artery_Model_S4`) | -5 | while held, at most 4 s | "This time something stays: the mesh has opened and holds" (`[FACT: FN-40]`) | No metal clang, ring or scrape | S - |
| SND-S4-WITHDRAW | [4] S4-05 | `select(UI_Withdraw)` | one-shot | the texture of SND-S4-WIRE for 0.6 s, fading | WA(`Artery_Model_S4`) | -8 | 0.6 s | "Balloon and wire are out; the mesh tube stays alone" | - | S - |
| SND-S4-RETURN | [4] S4-06 | `select(UI_Contrast)`: the button "show the flow" | stinger with a bed transition | `flow` 0 -> 1 over 3 s with `warm` 1: the bed opens from a thin low-passed thread to its full width while the artery on the artery-picture screen fills to its tip. The pad of B.1 enters with a 2 s attack and leaves after 8 s. The flow bar of the monitor rises with it. The heartbeat goes from ROOM to BACK, which is sound design and is described in no text as a change in the heart (F-164) | WA(`Artery_Model_S4`) for the bed; HL for the pad | reaches +3 after 3 s (the loudest designed moment of the lesson), settles at 0, then -6 from S4-07 | 3 s rise, 8 s pad | Relief: "Blood reaches the tip again" - by the student's own hands. The third silence ends | The loudest moment is reached by a 3 s ramp, not by a hit. It does not overclaim: no fanfare, because the next panel says "and scar" (`[FACT: FN-41]`, `[FACT: FN-42]`); the pad has gone before that panel is read | S J |

### B.10 Predictions, the log and the debrief

| Id | Scenes; steps | Trigger (start; stop) | Type | How it is made | Where | Level, ducking | Length | Teaches or signals | Comfort | Routes |
|---|---|---|---|---|---|---|---|---|---|---|
| SND-PRED-COMMIT | [0 1 2 3 4] S0-05, S1-06, S1-08, S2-02, S2-09, S3-02, S3-06, S4-02, S4-07 (not S5-03 since the third revision of SCENES: P5 is retired) | `predict(Px)` | UI | soft latch: a tick with a sine at 440 Hz, 60 ms. Identical for every option | CK(the panel) | -3 | 80 ms | "Your guess is locked and written to the log" | Neutral: a prediction is never right or wrong when it is made (SCENES rule 6) | S J |
| SND-PRED-REVEAL | [0 1 2 3 4] S0-06, S1-06, S1-08, S2-05, S2-09, S3-03, S3-06, S4-02, S4-07 | The lines "You predicted ... / You saw ..." appear | UI | two-note: two EQUAL notes (440 Hz, 440 Hz), 120 ms each, the first from the left half of the panel, the second from the right: "this, and this". Identical whether the prediction matched or not | CK(the panel) | -3 | 0.3 s | "Compare." There is no judgement word on the panel, so there is no judgement in the sound (SCENES rule 7) | - | S J |
| SND-LOG-SAVE | [1 2 3 4] S1-09, S2-08, S3-07, S4-08 | `select(UI_Log_Save)` | one-shot | soft "stamp": thump at 220 Hz, D 60 ms, then two rising notes (392 -> 523 Hz) | CK(the log page) | -1 | 0.3 s | "Saved: one line of your log is done." The progress sound of the lesson, the same four times | - | S - |
| SND-S5-ORDER | [5] S5-01 | Each card that is chosen in its place | UI | a blip one step higher per place (330, 370, 415, 494 Hz) | CK(the card) | -4 | 80 ms | "First, second, third, fourth": the order is heard as a rising line | A wrong order gets SND-UI-RETRY | - - |
| SND-S5-LOG | [5] S5-04 | The medic's log opens | stinger | pad: three sines (196, 247, 294 Hz), A 600 ms, held 1.5 s, D 1.5 s, low-passed | HL | 0 | about 3.5 s | "It is finished, and it is yours." The closing sound | Once | S J |
| SND-S5-FINISH | [5] S5-04 | `select(UI_Finish)` | stinger | SND-UI-DONE; then everything fades to the room tone over 4 s, and the room tone to silence over 2 s more (even in dB, the last 0.1 s to nothing) | HL | fades | 6 s | "Take off the headset slowly": the sound leaves before the headset does | The last thing in the ears is quiet | S J |

### B.11 Interface, calm view, system, voice

| Id | Scenes; steps | Trigger (start; stop) | Type | How it is made | Where | Level, ducking | Length | Teaches or signals | Comfort | Routes |
|---|---|---|---|---|---|---|---|---|---|---|
| SND-UI-HOVER | [0 1 2 3 4 5 C] every ray target | The ray enters a target; at most 6 per second over both hands, beside the 4 hover events per second per hand of UI-66 (both limits hold) | UI | tick: sine 880 Hz, A 8 ms, D 18 ms | CK(the target) | -14 | 30 ms | "This can be pressed." With the outline and a haptic tick (RU-12) | The quietest cue, because it is the most frequent one and would leak most in a classroom | S J |
| SND-UI-PRESS | [0 1 2 3 4 5 C] every press that does not complete a step | Trigger pressed on a target | UI | soft click: noise tick with a sine at 520 Hz, D 40 ms. No pitch direction | CK(the target) | -6 | 50 ms | "Pressed." Neutral on purpose: it is also the answer to a wrong card and to "I cannot read it" in S0-01, to "rest and wait", to both choices of S3-01 and to the first, arming press of "Skip step" | - | S J |
| SND-UI-DONE | [0 1 2 3 4 5] every step | The completion condition of a step becomes true; once per step | UI | two rising notes, 520 -> 780 Hz, 60 ms each (the `playUiConfirm` of the shell, softened) | CK(the panel) | -2 | 0.13 s | "This step is done." Also the matching number card of the fit check S0-01, and every card of S5-03 alike (the step completes on any choice) | - | S J |
| SND-UI-RETRY | [0 1 2 3 4 5] S0-04, S1-02 to S1-05, the recaps S1-09, S2-08, S3-07, S4-08, S4-01, S5-01, S5-02 | A choice that is not the expected one in a classification, recap or find task | UI | one soft sine stepping down a whole tone (392 -> 349 Hz), A 15 ms, D 150 ms. No buzz, no dissonance | CK(the panel) | -5 | 0.18 s | "Not this one: look at the feature the panel shows, then choose again" | The wrong answer without punishment: softer than DONE, never repeated or stacked. After two wrong choices the wrong buttons are dimmed and this cue no longer plays. Never used for a prediction | S J |
| SND-UI-HINT1 | [0 1 2 3 4 5] every page with a task | Hint 1 of the per-page ladder (UI-86, SCENES rule 2): R + 6 s on a PRESS page, R + 12 s on a FIND page, where R = 2 s + 1 s per 12 new characters of the page (UI-48); on a page where something must be watched first (a run, a redraw, the quiet of S3-05) the wait starts when the action becomes possible; after an accepted action that does not change the page (a droplet, a wire stretch, a dial mark) it runs again without R. The hint line appears (in a prediction the fixed line "a guess is enough: no answer is wrong"); in S1-04 it is the search arrow | UI | one soft bell-like note: sine 660 Hz with 1320 Hz at -12 dB, A 10 ms, D 400 ms | CK(the panel) | -5 | 0.4 s | "There is help on the panel" | Once per hint and page. Hint 3 of a prediction repeats the line silently | S J |
| SND-UI-HINT2 | [0 1 2 3 4 5] every page with a task | Hint 2 of the same ladder: R + 16 s (PRESS), R + 26 s (FIND). The target is outlined and pulses (at most 1 Hz). One soft pulse with each of the first three visual pulses; then silent while the outline goes on pulsing. A target outside the view: the pulse comes from the drawn arrow at the edge of the panel. A hold step: from the hold target (the caption then offers "tap instead of hold"). A PREDICTION: all answers pulse once, and the sound comes from the centre of the panel, never from one answer | UI | soft blip at 440 Hz, A 20 ms, D 200 ms | WA(the target), CK(the arrow), CK(panel centre) in a prediction | -7 | 3 x 0.2 s within about 6 s; once in a prediction | "It is over there": the direction of the sound helps to find the target (SCENES rule 2: "shape and sound, not colour alone"). In a prediction it says only "choose any" | Three times only: a hint must not nag a slow student or tell the neighbours. Hint 3 (R + 30 s PRESS, R + 45 s FIND: "Skip step" outlined once; in the fit check "I cannot read it"; never in a prediction) has no sound (SCENES I.3). All hint timers are frozen in every calm state, during a world fade, while the session is hidden, and until the quiet of S3-05 has passed (UI-86); they run on the pages of S3-91 | S J |
| SND-UI-SKIP | [0 1 2 3 4 5 C] | The second press on "Skip step", 0.5 s to 5 s after the first (SCENES rule 3). The first press arms the control and gets SND-UI-PRESS; an armed skip that runs out makes no sound | UI | SND-UI-PRESS followed by SND-UI-PAGE | CK(the console) | -6 | 0.15 s | "Skipped; the takeaway is still shown." Neither the DONE cue nor the RETRY cue | - | S J |
| SND-UI-MENU | [0 1 2 3 4 5 C] | "Back to menu": one press opens the menu at once and pauses the lesson (SCENES rule 3; no confirming press). "Continue where you were" brings the step back as SND-CALM-OUT does; "start this scene again" and a jump to another scene ask for one confirming press, each SND-UI-PRESS | UI | two notes falling a fourth (523 -> 392 Hz), soft; bed and heartbeat of the scene fade out in 0.3 s with the calm mix and the monitor is drawn PAUSED (the open menu is a calm state, UI_RULES part B: room tone only) | CK(the console) | -5 | 0.2 s | "The menu is open and the lesson waits; nothing is lost" | A thumb button while the menu is open does nothing and has no sound (UI-21) | S J |
| SND-UI-PAGE | [0 1 2 3 4 5] | A panel page is turned; "next"; "more" | UI | short soft noise swish: band-pass 1 kHz, A 15 ms, D 70 ms | CK(the panel) | -9 | 90 ms | "New page" | - | S J |
| SND-UI-TOGGLE | [0 2] the cards of S2-07; the menu settings (sound: normal / quiet / off; heartbeat: sound / monitor only; tap instead of hold) | A switch changes | UI | blip up a third when switched on, down a third when switched off (392 and 494 Hz). The locked heredity card answers with one dull tick without pitch | CK(the card) | -6 | 60 ms | "Switched." The locked card: "this one cannot be switched" - a fact, not an error | The locked tick is not the RETRY cue: heredity is nobody's mistake | - - |
| SND-UI-REVEAL | [2 3 4] S2-01 (cut-away), S3-08, S4-07 ("look"), S4-09 (inset) | A view opens by the student's press | UI | soft upward noise sweep, band-pass 400 -> 900 Hz in 200 ms | WA(the object) or CK(the screen) | -5 | 0.2 s | "The scene has opened something for you to look at" | Short, not panned | - - |
| SND-CALM-IN | [0 1 2 3 4 5 C] | Entering a calm view (UI-21): any face button (A, B, X, Y) of either controller on button-down, the "Calm view" target of the control bar, or Space on desktop - in every state that is not already calm (a hold, a panel, an armed skip, a hint, a world fade); the app entering it by itself (UI-23: no controller for 10 s, head tracking lost; also at the start of C1-01 and C2-01 and at the 30-minute limit). In a state that is already calm these controls change nothing and the cue does not play | one-shot (transition) | Within 0.3 s: world bus and bed to silence, heartbeat to silence in the same fade (the monitor turns PAUSED: UI-44, UI-20), room tone to -10. A soft low settle with the fade of the glass: noise -> low-pass 300 Hz, A 50 ms, D 350 ms. (The first draft called it a "shutter" sound; the glass turns opaque by a fade, no shutter moves - UI-13 - and the sound suggests no movement across the view) | HL | -6; the whole mix falls by 10 dB or more | 0.4 s | "Everything is quiet now and the lesson waits. Nothing was lost" (RC-12: stillness within 1 s; the sound is still sooner than the picture). Learned in S0-03, before there is any heartbeat, so that later it is known as the sound of a pause | The calm states are the quietest states of the lesson short of mute: room tone only | S J |
| SND-CALM-OUT | [0 1 2 3 4 5 C] | Leaving a calm view or a pause: the aimed press on "continue" on the calm panel, or on the bar target (UI-21; the panel's targets are inert for 0.5 s after it appears, UI-61); "continue where you were" in the menu; "continue as a diagram" in Scene 3. It takes the place of the press cue of that press | one-shot (transition) | the reverse: the settle, then the state of the step (B.3) fades in over 1.0 s while the glass clears; the heartbeat comes back with its three-beat fade-in at the unchanged rate, and the monitor turns LIVE with its first beat. An authored animation that was cut holds its still first frame for 1.0 s after the glass has cleared, then plays from its start with its own cue (SND-LAPSE, SND-S1-TRACER, SND-S4-SLIDEBACK; the tear of S3-03 from SND-S3-CUE; UI-22) | HL | -6 | 1.0 s | "You are back where you were": the lesson was paused and resumes in place (SCENES rule 4; the "start of this step" of the first draft no longer holds) | The return is slower than the exit, and never a burst. Leaving is a deliberate, aimed act, so this cue never follows a thumb press | S J |
| SND-CALM-READY | [C] C1-01, C2-01 | The "continue" button appears after 45 s (SCENES C1-01 adopts it: "one soft note and a short pulse in the controller") | UI | one soft note (as SND-UI-HINT1, a third lower), once, with a short haptic pulse | HL | -6 | 0.4 s | "You may go on when you are ready" - for a student resting with closed eyes | The twins are the button and the haptic pulse. Missing the sound costs nothing: the button stays | - - |
| SND-SYS-START | [0] entering VR | 0.3 s after the VR-button gesture, with the room tone | stinger | two soft rising notes (392 -> 494 Hz), A 20 ms, D 300 ms | HL | -4 | 0.5 s | "The sound works": the audio check of the lesson, for the student and for a teacher walking past | Once per session start, not after a resume | S J |
| SND-SYS-28MIN | [G] | Headset time has reached the wrap-up mark (preset `last`: 28 minutes or lower) and the wrap-up notice appears: at the next step boundary, at the latest 60 s after the mark (UI-27; SCENES G-24). The notice is a system panel and so a calm state: the scene mix goes to the calm mix without the settle sound, the monitor turns PAUSED | UI | two notes at the SND-UI-HINT1 pitches, falling a third, once | HL | -3 | 0.6 s | "Read the notice: the lesson is ending" (one press; then the call question of S3-06 if it was not made, or the log, each with its own row of B.3). No standing "last scene" label, and no sound that counts down | Once; it waits for a running cue to end | - - |
| SND-SYS-30MIN | [G] | The hard limit (preset `stop`: 30 minutes or lower): calm view and the "take off your headset slowly" panel, which has no "continue" | UI | SND-CALM-IN, then three soft falling notes, once | HL | -2 | 1 s | "The lesson has stopped for you; your state is saved" | No alarm. Not repeated: the panel stays | - - |
| SND-SYS-OFF | [G] | The one session state of UI-96 becomes "hidden" or "ended" (which covers a hidden or ended XR session, a hidden page, and no XR frame for 0.5 s; D.5). The audio engine keeps no watchdog of its own | system behaviour, no sound | The master fades to silence in 80 ms; then the audio context is suspended | - | silence | 80 ms | A headset lying on a desk is silent | Protects the classroom from an empty headset that goes on playing | S J |
| SND-SYS-RESUME | [G] | The session state is "visible" again and "continue" is pressed on the "welcome back" panel (a calm state, UI-96; SCENES F.3) | system behaviour | The context is resumed; the current step starts again from its beginning (SCENES F.3: on purpose not as the calm view, which resumes in place) and its state (B.3) fades in over 1.5 s; no confirmation cue | HL | fade | 1.5 s | "Welcome back: this step starts again" | Never a burst of sound when the headset goes on | S J |
| SND-VO-LINE | [0 1 2 3 4 5 C] optional; NOT in the first build | Part E | voice | A recorded Mongolian voice (part E). The only cue that would need a downloaded file | HL, centre | +8, with the bed ducked -9 and the world cues -6 | at most 8 s per line | Says the panel's idea in the panel's words (RU-15) | Silent while the student aims or scans (SCENES rule 10) | - - |

### B.12 What was cut, and why

| Not in the lesson | Reason |
|---|---|
| Background music | Leaks from fifteen headsets, masks the teacher, tells the student what to feel, and would be the first downloaded file |
| Alarm, monitor beep, flat-line tone, siren, ambulance | R4 Q11 and SCENES F.5 item 6: no alarm tone, no flat line. The call is an action, not an emergency sound effect |
| A heartbeat that speeds up, stumbles or stops | The horror convention, and ruled out by F-164: each would be an unsourced claim about the patient and a fright cue. That a real pulse can be fast, slow or uneven is said in the teacher guide only (A.3) |
| A whoosh or fly-through sound for the scale changes | The student is never flown (RC-01, RC-10); sound must not say otherwise |
| Bubbles, drips, splashes, gurgles | No air and no free surface in an artery (A.2 rule 5) |
| Wet or tearing sounds for the crack; a "gulp" for the swallow | No gore (AGENTS.md). Dry grains and a sine instead |
| A murmur, whistle or hiss in the narrowed artery | Ruled out by F-165 at every degree of narrowing: as a rule a narrowed heart artery is not heard in an ordinary examination (a murmur from one is a rarity and not a sign doctors rely on: R10), and a murmur would teach that narrowing announces itself. The bed only follows the channel bar, on the three conditions of B.1 |
| A ticking clock or countdown for the muscle clock | SCENES F.5 item 6: no counter. The student turns the clock |
| A continuous sound per cell | Thousands of cells: a busy soundscape, forbidden by the sound-designer brief |
| Fanfare, applause, score sounds | The lesson has no points (SCENES part D) |
| A sound for the scale change behind the opaque glass (C2-01) | Nothing is seen, so nothing is heard; the panel announces it |
| A separate sound for fat particles gathering (S2-03) | SND-LAPSE already covers those seconds; a second layer would have no purpose |
| A recorded real heartbeat | It would need a download and a licence row, and its rate and character could not follow FACTS |
| A quiet heartbeat in the calm view and the calm pauses (state QUIET of the first draft) | SCENES rule 4, G-28 and UI-44: in every calm state the heartbeat is silent and the monitor drawn PAUSED. Accepted (C.9) |
| Words on the monitor (the gauge tags of the first draft) | Instruments carry no words (UI-43; ruling on SQ-04). The time field of the label strip and the slow-motion caption of S1-01 say it (A.3) |
| A caption line "Listen: the rush comes after the double beat" at real speed | Ruling on SQ-18: a 3 s event cannot carry a second sentence, and "listen" fails with the sound off. The flow bar shows it; the teacher guide says it, with "in this artery" (F-162) |
| The heartbeat on the heart model of Scene 0 | The model is still and does not beat (ruling on SQ-01); the heartbeat belongs to the monitor |
| Swallows that sound lower and slower each time; a "tries and cannot" rise and fall when the cell stays (first and second drafts of SND-S2-ENGULF and SND-S2-STUCK) | F-074 and science review SH-04: the cell does not slow down and is never "too full to move"; the sound now says "more fat keeps arriving" (B.7) |
| A silent heartbeat in S3-91 (the default of the second revision) | Ruling on SQ-21: S3-91 is not a calm state; a paused monitor beside "the blood has stopped" is the misreading of SQ-24 |
| A sound when a thumb button is pressed in a state that is already calm | UI-21: it changes nothing, so nothing sounds; leaving is an aimed press with its own cue |

### B.13 Count (generated from the tables above)

63 cue ids. By type: UI 19; one-shot 26 (of which 7 are transitions that add no new source); loop 6; bed 4; stinger 5;
system behaviour 2; voice 1 (optional, off). By where they can sound: Scene 0: 21; Scene 1: 31; Scene 2: 28; Scene 3:
32; Scene 4: 27; Scene 5: 17 (18 before the third revision: SND-PRED-COMMIT no longer sounds in S5-03); calm pauses: 9
(one fewer than in the first draft: the heartbeat is silent there); global system cues: 4. Cues that belong to one
scene only: Scene 0: 2; Scene 1: 6; Scene 2: 4; Scene 3: 7; Scene 4: 8; Scene 5: 3; calm pauses: 1. Short route: 48 of
the 63 can sound; jury demo: 46 (unchanged: SND-PRED-COMMIT sounds on both routes in earlier steps).

## C. Mix and loudness

### C.1 What can and cannot be set from the desk

The sound level that the Quest 3S speakers produce at a given volume step was not found by the research (R4 Q10 item
1), and no source gives a loudness target for a classroom of headsets (R4 Q10 item 2, RU-16 "not sourced"). The
WHO-ITU reference for children (75 dB for 40 hours a week, R4 CL-57, confirmed) is not the constraint for a lesson of
under 30 minutes; the real risks named by R4 are a sudden loud event and a student who cannot hear the teacher. The
targets are therefore given in two forms: digital targets that a desktop check can prove (C.2, C.3), and classroom
pass criteria that only the headset and a room can prove (C.4).

### C.2 Digital targets (measured at the input of the limiter, app volume "normal")

| Quantity | Target |
|---|---|
| REF: the bed at `flow` 1, short-term loudness | about -30 LUFS (about -33 dBFS RMS) |
| A whole scene (bed, heartbeat, cues), integrated | -30 to -27 LUFS |
| The loudest designed moment (SND-S4-RETURN at +3), short-term | about -26 LUFS |
| Highest sample peak of any single cue | -14 dBFS |
| Highest sample peak of the sum over a scripted full playthrough | below -10 dBFS |
| Limiter threshold | -8 dBFS; its gain reduction over a full playthrough is 0 dB (C.7) |

Rules that make "no sudden peaks" checkable:

- No one-shot is louder than REF. Only three things rise above REF, each by a ramp and each started by the student's
  own action: the heartbeat at "real speed" (+2), the peaks of the far layer in the same seconds (+4) - both for 3 s
  at most, then 6 dB lower (B.4) - and the return of the flow (+3 after 3 s).
- Sound after silence enters with a ramp of at least 0.4 s. Every one-shot has an attack of at least 8 ms.
- Every change of a bus level is a ramp of at least 50 ms; mute and volume changes ramp over 100 ms.
- The same cue is never stacked on itself: a second trigger inside its length restarts or is dropped (C.5).

How it is measured without a headset: an offline render (`OfflineAudioContext`) of the scripted cue sequence gives
peak and RMS per cue and per scene. This is a tool proposal for qa-verifier (H.1, QA-SND-1). Its kernel exists since
Phase 2: `?dev=audio` renders the main states of Scenes 0-1 offline and reports RMS, a 400 ms and a 100 ms maximum
and the sample peak of each (`src/audio/offline.js`). A scripted full playthrough does not exist yet.

Phase 3 levels (MEASURED 2026-12-04, offline, cut 0; loudest 100 ms relative to REF / sample peak in dBFS; before the
three trims above): one-shots of Scenes 2-5 from -23.6 (wire mark) to +1.1 (SND-S3-CALL, now trimmed by 1 dB), every
other one at -3.3 or lower; SND-S3-CRACK -13.2, i.e. well under the bed it sits in (B.8: "quieter than the bed"); every
peak -26.7 dBFS or lower (target -14). States: age-dial run (bed off, room -20, ticks and wash) RMS -4.1, loudest 100
ms +0.1; S3-05 stage RMS -4.7, first half of the fall -7.1, last second -11.5, the quiet -15.7 (heartbeat ALONE and
the room tone only), peak -21.8 dBFS; bed on the model at `flow` 1 -0.5 (trimmed to 0); SND-S4-RETURN RMS +4.2 in its
loudest 0.8 s (bed +3, pad, heartbeat BACK, room tone), short-term maximum -28.5 dBFS (target about -26 LUFS), peak
-16.0 dBFS, settling to +2.6 while the pad holds; wire -10.2 (B.9: -8); balloon inside the band loudest 100 ms -3.0
(B.9: -3); mesh tube -2.0 (B.9: -5 plus its grains); SND-S5-LOG +1.1 (trimmed to 0); 5.6 s after SND-S5-FINISH -39 rel.
REF (-72 dBFS short-term). The loudest sum of the lesson is still "real speed" of S1-01 (peak -13.3 dBFS, target below
-10). Events per frame: at most 43 in any Phase 3 render at the 64 budget; at most 53 in the realtime selftest.

Corrected 2026-12-05 (Wave C fix round, QA M-6; the cause is in the change log): five of the Phase 3 figures above
(age-dial run, S3-05 stage and fall, wire, mesh tube, finish) were artefacts of the old ramp behaviour in an offline
render. MEASURED after the ramp fix and the trims (offline, cut 0, headless Chrome, 48 kHz; RMS of the window relative
to REF, as QA M-6 reads them; `?dev=audio` levels):

| State (window) | Design | Phase 3 (artefact) | After the ramp fix, before the trims | Now |
|---|---|---|---|---|
| Age-dial run, Scene 2 (1.2-6.3 s: wash, ticks, room tone -20) | -4 (B.4) | -4.1 | -11.6 | -3.9 (wash alone -4.1) |
| After the run (bed back) | 0 | +0.9 | +0.9 | +0.9 |
| Wire, steady | -8 (B.9) | -10.2 | -7.5 | -8.0 |
| Balloon inside the band | -3 (B.9) | -6.3 | -2.3 | -3.0 |
| Mesh tube inside the band (with grains) | -5 (B.9) | -5.4 | -1.3 | -5.0 |
| Finish, 5.6-6.0 s after the press | silence at 6 s (B.10) | -39.1 | -27.6 | -39.3; 0 at 6.0 s |
| S3-05 stage (bed 0.7, wash, ticks, GAUGE, room -20) | bed -4.6 + layers | -4.7 | -3.0 | -3.0 (bed alone -4.9) |
| S3-05 first 2 s of the fall | falls with the bar | -7.1 | -5.5 | -5.5 |
| S3-05 last second of the fall | to nothing | -11.5 | -11.5 | -11.5 |
| S3-05 quiet (ALONE, room tone) | heartbeat and room tone only | -15.7 | -15.7 | -15.7 |
| S3-05 whole | - | -6.7 | -5.4 | -5.4 |

Peaks: age run -23.9 dBFS, tools -28.5 dBFS or lower, every state of the table -19.0 dBFS or lower (target -14); the loudest
sum is still "real speed" of S1-01 (-13.3). Events per pump at most 47 of 64. The S3-05 figures are the design since the
fix: the stage holds the bed at 0.7 (the old -4.7 was the bed sinking through the stage in the render).

Calibration (Phase 2, MEASURED on the desktop 2026-12-03): the gains of the noise layers were first set from a
pink-noise band estimate, which proved wrong by several dB. Measured trims correct it: `CAL = { bedDb: -1.4, roomDb:
0.5, farDb: 2.6 }` in `src/audio/mix.js`, applied after the make-up gain of C.7 was cancelled. With them, at cut 0:
bed at `flow` 1 -33.0 dBFS RMS (REF); room tone in the rooms -10.0 dB relative to REF; the far layer alone at real
speed peaks at about +4 dB relative to REF in its loudest 100 ms (B.1: +4). Scene 1 in slow motion integrates to about
-32 dBFS RMS with a sample peak of -19 dBFS; the loudest state of Scene 1 ("real speed") peaks at -13.3 dBFS (target
below -10); single cues peak at -33 dBFS or lower (target -14). The calm mix (room tone only) renders about 10.8 dB
below Scene 1 in slow motion (UI-20: 10 dB or more). Oscillator cues and the heartbeat are set by formula (the
sine's RMS at the envelope peak = the cue's level); a 100 ms window reads a 60 ms thump about 5 dB lower than that.
The trims must be measured again after any change of a filter or of the noise table. None of this is the headset's
loudness (C.4).

T-009 rebuild (MEASURED 2026-12-09, offline, headless Chrome, 48 kHz, cut 0; 10 s windows after 2-3 s of settling;
RMS relative to REF / sample peak dBFS / loudest 400 ms relative to REF; `docs/research/evidence/T-009/sound/`):

| Route-V state | Before (HEAD 4dfa201) | After (2439021) | Rule |
|---|---|---|---|
| Bright room alone (L0, no beat) | -9.5 / -28.6 / -9.0 | -12.9 / -32.3 / -12.3 | -13 on route V (V.4); calm states still -10 (C.9) |
| Body L0 (room, flow, beat BODY) | -7.9 / -24.7 / -7.2 | -7.7 / -24.0 / -5.7 | loudness kept; the swells now lead |
| Heart L2 (room, coronary flow, beat) | -7.9 / -24.7 / -7.2 | -7.3 / -24.4 / -6.0 | as L0 |
| SND-BODY-FLOW alone, L0 | -19.1 RMS; 20 ms peaks -15.6, troughs -21.8 | -14.4 RMS; peaks -7.9, troughs -22.2 | floor -19, peak -9 (V.2) |
| Pod, waiting (L4: bed, GAUGE, room -20) | -0.6 / -18.3 / 0.0 | -0.7 / -20.2 / 0.1 | kept |
| Pod near bed alone | -1.6 / -21.9 / -0.9 | -1.6 / -22.5 / -0.9 | V.3 waiting -2 (podDb 5 -> 4.4) |
| Ride (shortened profile, whole window) | -2.5 / -20.1 / 0.1 | -2.6 / -20.2 / 0.1 | kept |
| Heartbeat ROOM alone | -22.2 / -29.8 / -18.3 | -22.1 / -34.1 / -18.5 | kept (B.2 trims) |

No state got louder than before; every sample peak of the table is -20.2 dBFS or lower. Calibration: `CAL.bodyFlowDb`
1.7 -> -0.3 (the body's flow is a low-pass now; with 1.7 it read 2 dB over design). The other trims are unchanged.

### C.3 Who sits where in the spectrum

| Band | What lives there | Why |
|---|---|---|
| below 60 Hz | nothing (master high-pass at 60 Hz) | Small drivers cannot radiate it; energy there only costs headroom (assumption, DC-SND-02) |
| 60-500 Hz | everything sustained: room tone, bed, pad, heartbeat (75-400 Hz, with its octave partial) | Below the part of speech that carries the consonants, so a teacher's voice is not masked by anything continuous. (An audio-practice rule of thumb, not a finding of this project's research) |
| 300 Hz-3 kHz | the one-shots, each shorter than 0.7 s except the announced SND-S3-CUE (2 s), the pads (SND-S5-LOG, the `warm` pad) and the loops that sound only while the student holds a control | Short events mask speech for moments only |
| 2-5 kHz | nothing sustained, nothing tonal longer than 0.2 s | The ear is most sensitive there and open speakers leak it most (assumption, DC-SND-04) |
| above 6 kHz | nothing needed | No hiss, no "air" |

Mono check: left and right of the bed are decorrelated, never inverted, so a student who hears with one ear, or a cast
that sums the channels, loses nothing.

### C.4 A classroom with fifteen headsets

What is expected to bleed (hypothesis, not measured): the open-ear speakers radiate into the room. Low sound leaks
little because the drivers are small; ticks and tones between 1 and 3 kHz leak most. Fifteen headsets give fifteen
unsynchronised heartbeats and fifteen streams of interface ticks. The design answers:

1. The most frequent cues are the quietest: SND-UI-HOVER -14, SND-SCAN-AIM -12, SND-CELL-PASS -10, each rate-limited.
2. The heartbeats of different headsets are not synchronised and are low and soft; at the classroom level the room
   should hear at most a faint, irregular patter. If the pilot shows a restless room, the heartbeat is lowered by 4 dB
   before anything else is changed.
3. No cue gives a student's result away to a neighbour: predictions sound the same whatever was chosen; both choices
   of S3-01 sound the same; SND-UI-RETRY is soft (-5) and is checked for audibility at the neighbour's seat (DC-SND-04).
4. Hints sound three times at most, on the per-page ladder of UI-86, and the hint-2 pulse of a prediction comes from
   the panel centre, so it points at no answer. Nothing repeats to demand attention.
5. A headset that is taken off goes silent (SND-SYS-OFF).

Pass criteria (all need the headset; all unverified):

| # | Criterion | Check |
|---|---|---|
| a | A teacher speaking normally 2 m away is understood by a student wearing the headset during the loudest state of the lesson (S1-01 "real speed", S4-06) | DC-R4-11 (existing proposal of R4), run as DC-SND-03 |
| b | A headset lying on a desk at the classroom volume step: at 1 m the bed and the heartbeat are not heard; ticks are faint at most | DC-SND-04 |
| c | Worn: lub and dub are heard as two sounds; the bed is clearly present before S3-05, so that its absence is noticed | DC-SND-02, DC-SND-10 |
| d | No cue makes the wearer flinch, frown or lean back | DC-SND-10 |

Working numbers for the ear, to be replaced by measurement (the designer's own, no source): bed and heartbeat near 55
dB(A) at the ear, the loudest moment below 65 dB(A). A phone sound-level app held at the speaker is a rough check only.

The classroom volume step is set with the headset's own volume buttons. No web API known to the sound-designer lets the
page read or set the system volume, so the teacher guide must name the step ("N presses up from silent"); DC-SND-03
finds N. Until then no volume instruction can be printed.

### C.5 Buses and voices

Buses: BED (room tone, both bed layers, the pad), HEART (so it can be switched off alone and is exempt from cue
ducking), WORLD (every WA and CK cue of the story), UI (interface, hints, calm and system cues), VOICE (narration,
unused in the first build). BED, HEART and WORLD pass through one "scene" stage (a gain and a low-pass) that every
calm state closes completely. The room tone is the one member of BED that goes past that stage, from its own gain
straight to the master, so that it is what remains when the stage is closed (a routing detail; the node count of D.2 is
unchanged). Everything then passes the master: app volume and mute, high-pass, limiter, trim. "Monitor only" sets the
HEART bus to zero and nothing else.

Voices:

| Group | Voices built | Sounding at once (design cap) |
|---|---|---|
| Persistent: room tone, bed near, bed far or pad, heartbeat | 4 | 4 |
| Tool loop (wire, balloon, mesh tube; one at a time) | 1 | 1 |
| World one-shot pool | 4 | 2 |
| UI pool | 3 | 2 |
| Narration (optional, off) | 1 | 1 |
| Total | 13 | 8 as the cap; 3 to 5 in a typical moment |

Stealing and priority: inside a pool the oldest voice is faded in 20 ms and reused. A rate-limited cue that finds no
free voice is dropped, never queued: a late sound is worse than a missing one. Priority when the cap is reached:
narration, then stingers and scene cues, then SND-UI-DONE and SND-UI-RETRY, then hints, then SND-UI-HOVER, SND-SCAN-AIM
and SND-CELL-PASS.

### C.6 Ducking (scheduled gain ramps, no side-chain compressor)

| When | BED | HEART | WORLD | UI | In; out |
|---|---|---|---|---|---|
| Reading duck: a prediction or recap panel is up (S0-05, S1-06, S1-09, S2-02, S2-07, S2-08, S2-90, S3-02, S4-08 and the like) | -6 | 0 | 0 | 0 | 0.5 s; 1 s |
| Quiet of S3-05 (4 s; 3 s in the demo) | off (it is the cue) | ALONE | off | hint timers wait; "next" is dimmed and silent | - |
| Calm view (also app-entered), calm pauses, "welcome back", the wrap-up notice, the 30-minute stop | bed layers off, room tone -10 | off: silent, monitor PAUSED (UI-20, UI-44) | off | -3 | 0.3 s; 1 s, the heartbeat over three beats |
| The student's menu; the teacher page; the system menu over the scene (session state "blurred", UI-111) | as calm view, without the settle sound | off, monitor PAUSED | off | -3 in the student's menu and on the teacher page; off under the system menu | 0.3 s; 1 s |
| The diagram version S3-91 (NOT a calm state) | reading duck -6, with `muffle` 1; follows the flow bar (B.3) | 0: GAUGE, then ALONE; monitor LIVE | no world cue plays | 0 | as the reading duck |
| Narration line (only if part E is ever built) | -9 | -6 | -6; SND-SCAN-AIM and SND-CELL-PASS off | -3; SND-UI-HOVER stays | 150 ms; 600 ms |
| Any interface cue | nothing is ducked: the cues are too short to need it | | | | |

### C.7 The master limiter

One `DynamicsCompressorNode` set as a limiter (threshold -8 dB, knee 0, ratio 20, attack 3 ms, release 250 ms),
followed by a fixed trim gain. It is a guard, not a loudness tool: the mix is designed so that it never works. The
dev read-out shows the node's `reduction` value; the acceptance test is "0 dB over a scripted full playthrough"
(QA-SND-1, desktop). A limiter that works in normal play is a mix bug to fix at the source.

Two things about this node were not settled before Phase 2 (search summaries only, pages not opened, 2026-12-03):
Chromium's compressor has been reported to apply a make-up gain of its own, and it delays the signal by a short
look-ahead (256 frames in old source). The delay is added to the latency figure of D.4. If the node colours the
sound when idle, it is replaced by a `WaveShaperNode` soft clip that is linear below -6 dBFS.

Make-up gain, MEASURED (2026-12-03, `?dev=audio` offline renders in headless Chrome): with the compressor (cut 0)
every layer rendered 4.6 dB louder than with the soft clip (cut 6), far below the threshold. That agrees with
Chromium's rule, make-up = 0.6 x the gain the curve takes off a 0 dBFS input = 0.6 x (8 - 8/20) dB = 4.56 dB. The trim
is therefore set to -4.56 dB whenever the compressor is in the graph (1 with the soft clip), and the two then render
the same steady levels (bed -33.0 dBFS RMS both). One leftover: in the first half second after a context starts, the
compressor's gain is still settling, so a cue in that half second renders about 2 dB quieter with the compressor than
with the soft clip; a running lesson is never in that state. Desktop only: the Quest Browser is Chromium, but the
headset value is unmeasured (DC-SND-01 can read `getAudioStats().gains.trim`).

### C.8 Volume and mute for the teacher and the student

- System volume: the headset's buttons. The teacher sets the classroom step before the lesson (C.4).
- App, in the student's menu (SCENES F.1; ruling on SQ-12): "sound" normal / quiet (-8 dB) / off, and "heartbeat"
  sound / monitor only. Both are reached by ray like every other control. "Monitor only" (the "gauge only" of the first
  draft) exists for a student who finds a continuous heartbeat hard to bear; no reason is asked and nothing is logged
  about it. Each change answers with SND-UI-TOGGLE, played at the new level, so the student hears what was chosen.
- Presets by link (SCENES F.2): `sound` = `normal` (default), `quiet` or `off`; `beat` = `sound` (default) or
  `monitor`. The launch panel shows the presets in force. "New student" (on the launch panel and the teacher page; it
  is not in the student's menu) returns both settings to the presets. A "narration" preset would be added only if
  narration ever exists; SCENES F.2 has none.
- Stored locally under the lesson's own key prefix (BACKLOG H-16); nothing leaves the headset.
- "Off" suspends the audio context: no sound and no audio cost. Haptics and every visual twin stay (part F).

### C.9 The calm states (third revision: UI_RULES part B, UI-20 to UI-22, UI-44; SCENES rule 4 and I.7 D)

The ruling: a CALM STATE is any state in which the lesson is paused - the calm view (entered by the student or by the
app, UI-23), the two calm pauses C1-01 and C2-01, the open menu, the teacher page and the system panels ("welcome back",
the wrap-up notice, the 30-minute stop). In every one of them, without exception: the heartbeat is silent, the monitor
is drawn PAUSED (frozen, dimmed readings under a pause mark; never a flat line), the room tone stays, every timer is
frozen and the lesson is paused; leaving resumes the step where it was. The diagram version S3-91 is NOT a calm state:
its pages are steps (SQ-21 closed; B.3, C.6). The level is UI-20's: the whole mix falls by 10 dB or more (gain at most
0.32) within 1 s by a ramp; this document reaches it in 0.3 s.

Entering (SND-CALM-IN; UI-21): any face button (A, B, X, Y) of either controller on button-down, the "Calm view" target
of the control bar, Space on desktop, or the app itself (UI-23). These controls work in every state that is not already
calm, a hold included (the hold ends as a release, UI-67); in a calm state they change nothing and nothing sounds.
Within 0.3 s the bed layers, the heartbeat and every world cue are silent, the room tone is at -10, interface cues play
3 dB lower. SND-CELL-PASS, SND-SCAN-AIM and the hint sounds do not fire (their timers are frozen). A running narration
line stops. The sound is quiet sooner than RC-12 asks of the picture (1 s). The heartbeat leaves in the same fade as
everything else: never last, never alone, never by slowing down; the monitor turns PAUSED within the same 0.3 s
(UI-44). The menu and the teacher page enter the same mix with SND-UI-MENU (or no cue) instead of the settle sound; the
headset's own system menu ("blurred", UI-111) enters it with no cue at all.

Leaving (SND-CALM-OUT): only an aimed press - "continue" on the calm panel, or the bar target, which shows its chosen
state while the view is calm (UI-21); in the menu "continue where you were"; in Scene 3 "continue as a diagram", which
leads into S3-91. The panel's targets are inert for 0.5 s after it appears (UI-61), so a press that was meant for the
scene cannot leave at once. The state of the current step fades in over 1.0 s while the glass clears, and the
heartbeat over three beats, at the unchanged rate; the monitor turns LIVE with the first beat. The beat clock was
frozen (D.3), so no beat is "owed". The step goes on where it was. An authored animation that was cut holds its still
first frame for 1.0 s after the glass has cleared, then plays from its start with its own cue, the tear of S3-03 from
SND-S3-CUE (UI-22); during that second only the step's steady state sounds. A narration line that was cut off is not
said again (E.1). In the calm pauses "continue" appears after 45 s with SND-CALM-READY and a pulse in every tracked
controller (UI-25, haptic table).

Position of the sound-designer on G-28: no objection. The first draft kept a quiet heartbeat in the calm states as "the
thread that tells the resting student that the lesson is still there". The ruling is the better sound design, for
three reasons that are this document's own rules:

1. No sound without a twin (part F). A heartbeat beside a paused monitor would be a sound that nothing shows; a beating
   needle in a view in which "everything that moves is hidden" would break the calm view.
2. The calm view is also the refuge of a student for whom the heartbeat is the hard part. It has to be free of it with
   one press, without a visit to the menu.
3. One rule is easier to learn than two: wherever the lesson's time is not running (time stopped, a time-lapse, a
   pause) the heartbeat rests and the monitor says so with its pause mark.

The thread is carried by the room tone and by SND-CALM-READY instead. Two conditions go with the agreement:

- The room tone must be audible at the classroom volume step. If it is not, a calm state sounds like a headset that
  has switched off (DC-SND-02, DC-SND-14). The remedy is the cut-off of the room tone (B.1), never a heartbeat.
- The heartbeat comes back by its fade-in, never at full level on the first beat.

The reservation of the second revision (SQ-24: after the blockage a silent heartbeat and a still needle can be read as
"his heart has stopped") is CLOSED by three rulings, all of which this document asked for:

- in the picture: the PAUSED drawing (UI-44; SCENES "Where things are"; F-164 ruling 3b) - pause mark, frozen dimmed
  readings, never a flat line and never a needle resting at zero; a flat line is drawn nowhere in the lesson;
- in words: every calm panel from S3-05 to the end of S4-06, C2-01 included, carries "The monitor is paused. [U-1: Bat's grandfather's; was Dorj's]
  heart goes on beating." (SCRIPT CALM.pan.3) - always, not only after a pilot finding; CALM.pan.4 "The lesson is
  paused" stays in reserve (UI-24);
- in the place where the misreading would hurt most: S3-91 keeps the heartbeat and a LIVE monitor (SQ-21).

In sound nothing more is added: the settle of SND-CALM-IN, which the student knows from S0-03 as the sound of a pause,
and the heartbeat fading with the picture in the same 0.3 s. DC-SND-14 and DC-UI-15 still ask the question on the
headset (unverified until then).

## D. Web Audio graph and cost

Status of this part: a design. The shell has only `src/audio/engine.js` (one context, one gain, one `blip`). Every
cost figure below is a hypothesis until a device check.

### D.1 The graph in words

1. Sources that never stop: two looping noise players that read ONE noise buffer (4 s, mono, generated in code at page
   load into a `Float32Array` and copied once into the `AudioBuffer` when the graph is built, pink-weighted) at
   different speeds and offsets, merged to a decorrelated stereo pair. Every noise-based sound
   of the lesson is this source through a filter and a gain. A handful of oscillators that run for the whole session
   behind gains at zero: the heartbeat tone and its octave partial, the two slow modulators of the bed, the two pad
   sines, the two tool-loop sines, and one oscillator per pool voice.
2. Persistent chains: room tone (low-pass, gain); bed near (low-pass, high-pass, gain, with the two modulators on the
   cut-off); bed far (band-pass, gain); pad (two sines, low-pass, gain); heartbeat (partial trim, envelope gain, noise
   band-pass, noise gain, chest low-pass, level, 3D panner); tool loop (noise band-pass, noise gain, two sine gains,
   output gain, 3D panner).
3. Pools: 4 world voices (oscillator gain, noise filter, noise gain, output gain, stereo panner each) and 3 UI voices
   of the same build. A one-shot is played by scheduling envelopes on a free voice; no node is created.
4. Buses and master as in C.5: five bus gains, the scene stage (gain, low-pass), app volume, high-pass, limiter, trim,
   destination.

### D.2 Nodes and panners at peak

| Block | Nodes (without panners) | 3D `PannerNode` | `StereoPannerNode` |
|---|---|---|---|
| Buses (5), scene stage (2), master (4) | 11 | - | - |
| Noise source (2 players, 1 merger) | 3 | - | - |
| Room tone | 2 | - | - |
| Bed near (3) and its modulators (2 oscillators, 2 gains) | 7 | - | - |
| Bed far | 2 | - | - |
| Pad | 4 | - | - |
| Heartbeat (2 oscillators, partial trim, envelope gain, noise band-pass, noise gain, chest low-pass, level) | 8 | 1 | - |
| Tool loop (noise band-pass, noise gain, 2 sines with their gains, output gain) | 7 | 1 | - |
| World pool, 4 voices x 5 | 20 | - | 4 |
| UI pool, 3 voices x 5 (the same voice as the world pool) | 15 | - | 3 |
| Total, first build | 79 | 2 | 7 |
| Narration, if ever built | +2 | - | - |

88 nodes in all (79 and 9 panners), built once; the count does not change during the lesson. "Peak" is therefore a statement about
activity, not about the number of nodes: at most 8 voices sound at once (C.5), typically 3 to 5. Two true 3D panners,
because only two kinds of source last long enough for the head to turn while they sound: the heartbeat at the monitor
and the tool loop (which also carries the returning bed in S4-06). Every shorter cue gets a stereo position once, when
it starts. These figures are the limits of the performance budget's machine block (`audio_nodes 88`,
`audio_panner_nodes 2`, `audio_voices_sounding 8`): a node created after the build is a defect (PERF_BUDGET E.7).

### D.3 The beat clock and scheduling

- One clock for the heartbeat sound, the monitor needle, the swell of the flow bar at real speed and, later, the flow
  waveform of `src/sim/*` (R3 3b: one `uTravel` uniform accumulated on the CPU "stays in sync with the audio"). The
  clock is the audio context's own time: beat n starts at t0 + n x T, with T from `[FACT: FN-45]` (F-040), and inside
  the beat the second sound is at 320 ms (F-162 after R10). The audio engine owns it and exports the phase; the monitor and the
  simulation read it. Reason: sound cannot be re-timed without a glitch, a needle or a uniform can.
- The phase used for drawing is extrapolated (PERF_BUDGET E.7, condition 5). `currentTime` advances in steps of one
  render quantum (128 samples, 2.7 ms at 48 kHz), so a needle drawn from it directly would stutter. Each frame the
  engine notes the frame time at which `currentTime` last changed and adds the frame time that has passed since. The
  exported value never runs backwards, is never more than one quantum ahead, and stands still while the context is
  suspended. Only drawing uses it: every sound is scheduled against `currentTime` itself, and no sound timing depends
  on a timer or on the frame rate.
- Displayed time scaling: the clock runs at real rate whenever the monitor is LIVE. It is frozen whenever it is
  PAUSED (time stopped, the hold of S1-07, a time-lapse run, every calm state of C.9) and starts again with a first lub
  0.25 s after LIVE returns. Ownership of the flag (Phase 2, UI_RULES J.10 ruling 8): `monitorLive` belongs to the one
  session state of `src/core`, which folds in the calm states, the visibility (hidden, ended) and the heartbeat rests
  that the lesson sets with `setHeartbeatRest(reason, on)` (S0-01 to S0-03 before the monitor exists, time stopped,
  an age-dial run, the S1-07 hold). The audio engine reads it through its session adapter and exports the same flag
  under the same name, so the monitor may read either; the beat clock and the beat events run exactly while it is
  true. The engine's own heartbeat states and time modes (B.2, B.4) decide the SOUND only: a LIVE monitor beside a
  silent heartbeat is "monitor only", the volume "off", or a step whose heartbeat state is OFF; the lesson must set a
  rest whenever it means "the heartbeat rests". Only a source that publishes no flag (the dev stub) makes the engine
  fall back to "the heartbeat state is not OFF". The flag does not depend on the volume, on mute or on "monitor only". It does not exist for the near-seat cells at slow motion, which are steady (Q-14). It pauses by
  itself when the context is suspended (headset off), so no beat is "owed" on return.
- Scheduling: once per rendered frame the engine checks whether the next beat is scheduled within a look-ahead of
  0.25 s and, if not, writes that beat's parameter events (about 16). Envelopes, glides, ramps and ducking are all
  parameter automation on the audio thread; no JavaScript runs per audio sample or per frame to shape a sound.
- Event budget (PERF_BUDGET E.7, condition 1): at most 64 parameter events are scheduled in one frame; the engine
  counts them. Order inside a frame: the beat; state and ducking ramps; newly triggered one-shots (a dozen events each
  at most); then slices of running sequences. The sequences inside a cue (the 8 ticks of SND-S1-PLATELETS, the grains
  of SND-S3-CRACK, the ticks of SND-LAPSE, the count ticks of the balloon) are no longer written in one go as in the
  first draft, where a crack cluster of about 50 events and a beat could have met in one frame: each frame writes only
  the events that fall due inside the 0.25 s look-ahead, from tables that are filled at start-up, and what does not
  fit into the 64 waits for the next frame, still far ahead of its time. No timers (`setTimeout`, `setInterval`) carry
  sound timing.
- Cue triggers that arrive from input events outside the frame callback are queued and written at the start of that
  frame's callback, so their cost lies inside the span the budget measures; the delay is less than one frame.
- Per frame, the engine allocates nothing: voices are picked from fixed arrays, positions are read into scratch
  vectors that exist from start-up, random values come from a small typed table. `currentTime` is the only clock read
  per frame. `getOutputTimestamp()`, which returns a new object on every call, is not used in the frame loop;
  `outputLatency` is read once per second at most (condition 4).

### D.4 Spatialisation: equal-power or HRTF; latency

Decision for the first build: `panningModel = 'equalpower'` on both 3D panners, distance model "inverse" with a
reference distance of 1 m, and plain `StereoPannerNode` for one-shots. HRTF stays a dev-only switch (`?hrtf=1`,
inert without the parameter) for one device check.

Why: (1) HRTF is the documented expensive option (W3C audio list 2014 and the Mozilla bug that made equal-power the
default: "high CPU cost"; MDN: equal-power is "simple and efficient" - search summaries, 2026-12-03); no current
figure for a standalone headset was found, so its cost on the Quest 3S is unknown. (2) HRTF is made for sound sources
at the ear canal; whether it sounds right through open-ear speakers in a strap is unknown. (3) Everything the student
must find is inside the forward cone (RU-09), where left-right placement is enough, and no cue relies on telling front
from back or up from down (part F). (4) Equal-power costs a little too (one Mozilla profile put the panner at about a
fifth of a benchmark's time), which is why there are two panners and not seven.

The listener follows the head: once per rendered frame, while a 3D-panned source is audible, the nine listener
parameters are set from the viewer pose (direct value writes, no allocation, no deprecated `setPosition` call). If
fast head turns produce zipper noise (DC-SND-05), the two panners are replaced by a hand-computed stereo pan and a
distance gain, smoothed on the audio thread.

Unknown and needing the headset: the cost of HRTF and of equal-power panners there; whether the first use of an HRTF
panner causes a pause while its data loads; the output latency (`baseLatency`, `outputLatency`) and the sample rate of
the Quest Browser's context. Latency matters twice: a click that arrives late after a trigger press (the haptic pulse
is the instant confirmation; the click is its echo), and a monitor needle that runs ahead of the thump (the needle is
drawn late by the reported output latency, B.2; the value is read once per second at most and kept).

### D.5 Life cycle of the audio context

| Event | What the engine does |
|---|---|
| Page load | Nothing that touches Web Audio. The noise samples are filled into a `Float32Array` (PERF_BUDGET E.7, condition 3). No `AudioContext` exists yet |
| The click on the VR button (a real user gesture; the same click starts the session) | Creates the context inside the handler and calls `resume()`; the session request follows at once and is not delayed by graph building. The graph is built immediately after the request has been issued - in the same turn, not on a timer - so that it is finished before the first frame of the session is presented (PERF_BUDGET E.7, condition 2: the request takes far longer than the build). The build time is recorded as `audioGraphMs` for the `boot` block of the device reports. SND-SYS-START plays 0.3 s later |
| First trigger press in VR | Calls `resume()` again if the state is still "suspended" (a fallback only) |
| A `resume()` is pending (Phase 2) | Parameter events are written onto the suspended context, with audio time held at its `currentTime`; they sound as soon as it runs, so the first press after the unlock is not lost. When the context starts to run, the clock is anchored once and the steady state (levels, filters, buses) is written again with ramps of 0.4 s (C.2: sound after silence enters by a ramp of at least 0.4 s). While the sound is "off" or the context cannot run, the beat clock runs on the frame time, so a LIVE monitor beats on without sound |
| The one session state of UI-96 becomes "blurred" (system menu, a browser dialog) | Calm-state mix without the settle sound (C.6, UI-111) |
| The session state becomes "hidden" or "ended" | SND-SYS-OFF: 80 ms fade, then `suspend()` |
| The session state becomes "visible" again | `resume()` is tried; the sound returns only with the press on "continue" of the "welcome back" panel (SND-SYS-RESUME), which is also a gesture if one is needed |

One watchdog (UI-96, settled 2026-12-03): the session state - visible, blurred, hidden, ended - is published by ONE
source in `src/core`, owned by xr-interaction-engineer. It folds in the XR session's `visibilitychange` and `end`, the
document's visibility and `pagehide`, and a watchdog on a timer that the XR frame does not drive (4 Hz): no XR frame
for 0.5 s while the session is thought visible counts as hidden. This is the answer to R7 Q7.3: the `hidden` event has
been reported to arrive only when the headset falls asleep, and audio is exactly the thing that keeps running when the
frame loop stops. The audio engine subscribes to that state and keeps NO timer and no event listener of its own for
these cases (the first and second drafts had a second watchdog in the engine; withdrawn). The engine reacts within the
callback that publishes the change, so "silent within 80 ms of the state change" stays its own condition (DC-SND-08).
In desktop mode, without an XR session, the same source publishes the document's visibility.
| App volume "off" | `suspend()` |

No console warnings about the audio context is part of the definition of done. What causes them and how each is
avoided: (1) Chrome creates a context that was made before a gesture in the "suspended" state (Chrome autoplay page,
read 2026-12-03); Chromium browsers are known to the sound-designer to log a console warning in that case (the
warning text is not on the page read; QA-SND-2 confirms it) - so no context is constructed before the VR-button click; (2) no sound
function may create the context as a side effect (see D.8); (3) no deprecated call (`setPosition`, `setOrientation`,
`createScriptProcessor`); (4) automation never ramps exponentially to zero and never overlaps a running value curve
(these throw); (5) the headless checks of qa-verifier fail on any console line that contains "AudioContext" (proposal).

Not established, and not relied on: whether a trigger press inside an XR session counts as a user gesture for audio in
the Quest Browser (the WebXR text read, CRD of 2026-11-09, speaks of activation only for the session request in the
part that could be read); whether `resume()` after the engine's own `suspend()` needs a new gesture there. The design
needs neither: the context is started by the VR-button click and resumed by the "continue" press. DC-SND-01 and
DC-SND-08 report what the headset really does.

### D.6 Cost (hypothesis until device check) and the cost review of PERF_BUDGET E.7

`PERF_BUDGET.md` part E.7 (4722da9) reviewed this part: accepted, with six conditions. All six are taken below; none is
refused. The limits in the budget's machine block are this document's own figures: 88 nodes, 2 `PannerNode`, 8
sounding voices, 0 bytes of audio files, 0.1 ms of main thread per frame. The budget's first version (929e3e6) differed
from the first draft in three points, all settled by E.7: the measure is the p95 of the frame callback, not an average;
the sound has no line of its own and is counted inside "lesson logic and UI" (0.5 ms at 90 Hz); the DC-SND-06 pass line
is the budget's.

- Main thread: per frame one look-ahead comparison, one clock read and, while a 3D-panned source sounds, nine listener
  writes; per beat about 16 scheduled events; per one-shot a dozen; never more than 64 in one frame (D.3). Hypothesis:
  under 0.1 ms per frame at p95, with no allocation. A beat is written in about one frame in 77 at 90 Hz (one in 62 at
  72 Hz), so the p95 frame is a steady frame; a frame with the full 64 events is the worst case, and that such a frame
  stays under 0.1 ms is the budget's own hypothesis.
- Audio thread (not the main thread, so it does not take frame time directly): 88 nodes, of which about 20 process
  non-silent signal in a busy moment; 2 equal-power panners; 1 compressor. Hypothesis: a few per cent of one core and
  no audible drop-outs while the scene renders at 90 Hz. Unknown on this chip; the risk is not frame time but crackle
  when the processor is busy, and heat over 28 minutes (DC-SND-13).
- Start-up: the 192,000 noise samples are filled at page load. Building the 88 nodes after the click: hypothesis
  10-20 ms, once, over before the first frame of the session, reported as `audioGraphMs`.
- Memory: the `Float32Array` of 4 s at 48 kHz is 768 kB; it is copied once into the `AudioBuffer` (another 768 kB,
  held by the audio engine) and the table is then released. A small typed table of random values stays.
- How it is measured: DC-SND-06 and DC-SND-13 (H.1); listening for crackle; the dev read-out lines of DC-SND-01; the
  heap-growth check of `tools/perf.sh`, run with the sound unlocked and playing.

| # | Condition of PERF_BUDGET E.7 | Taken in | Note |
|---|---|---|---|
| 1 | At most 64 parameter events scheduled per frame; longer sequences are written over several frames inside their look-ahead | D.3, event budget | A real change: the first draft wrote sequences in one go |
| 2 | The graph build is over before the first XR frame; `audioGraphMs` goes into the `boot` block of the read-out | D.5 | In desktop mode the graph is built on the first click, with the same record |
| 3 | The noise table is a `Float32Array`, copied once into the `AudioBuffer` | D.1, D.5, memory line above | - |
| 4 | Only `currentTime` is read per frame; no `getOutputTimestamp()` in the frame loop; `outputLatency` once per second at most; positions by direct value writes; the heap check runs with the sound playing | D.3, D.4 | - |
| 5 | The beat phase is extrapolated between the 2.7 ms steps of the clock; no sound timing on a timer or on the frame rate | D.3 | DC-SND-07 and DC-SND-13 look at the needle against the thump |
| 6 | DC-SND-06 takes the budget's pass line; DC-SND-13 is the heat check | H.1 | - |

What the first headset runs say about sound (PERF_BUDGET G.0 and G.0a; runs M1, M2, M4 of 2026-12-03): NOTHING
directly - no run had the audio engine in it (the shell's engine plays one click on a press). Three things in them
bear on this part:

- The main thread has room. `cpu.p50Ms` was 1.2-1.8 ms and `cpu.p95Ms` 1.6-2.3 ms in every sweep stage without extra
  draws, up to 1.36 million triangles per frame at 90 Hz (G.0a.3 point 7). The 0.1 ms of sound is under 1 % of the
  11.1 ms period and inside the 0.5 ms "lesson logic and UI" line of B.1. The risk of sound is still the audio thread
  (crackle) and heat, which no run measured.
- The browser's timer moves in steps of 0.1 ms (`report.page.performanceNowStepMs` 0.1). The 0.1 ms per-frame limit of
  E.7 therefore cannot be read from one frame: the read-out must report the audio engine's span as a MEAN over the
  report window (thousands of frames), and the p95 test of E.7 stays the differential one of DC-SND-06 (sound on
  against sound off). Asked of quest-render-engineer (H.5).
- A program compiled in the session cost one stall of 52.8 ms and 59.4 ms (stages A2, R0: 5 and 6 missed frames). That
  is the reason, now measured on this headset for shaders, why no audio node may be created after the build either
  (D.2) and why the build must be over before the first frame of the session (D.5).

THE CUT ORDER (binding; PERF_BUDGET E.7 quotes this list and does not keep its own). Taken one step at a time, top
first, only if DC-SND-06 (sound against no sound) or DC-SND-13 (heat over 28 minutes) fails, or crackle is heard on the
headset; each step is checked again before the next is taken. The order is set by what the lesson loses (least first)
and, among equal losses, by what saves most. Every saving is the designer's ESTIMATE, not a measurement: audio-thread
work is given in "units" from rough weights per node, all of which run for the whole session (a looping noise player
0.5, a gain 0.3, a merger 0.2, an oscillator 1, a biquad with steady settings 1, a stereo panner 0.5, an equal-power
`PannerNode` whose position is written every frame 3, the compressor 4). The full graph of D.2 is about 60 units. A
modulated biquad cutoff is counted 2 units more, because a cutoff that changes on every sample forces new filter
coefficients on every sample (stated from the sound-designer's knowledge of browser audio engines; to be confirmed by
the stress run).

| Step | Cut | What the lesson loses | Nodes (88 before) | Estimated saving: audio thread | Estimated saving: main thread |
|---|---|---|---|---|---|
| 1 | The two `PannerNode` (heartbeat, tool loop) become `StereoPannerNode` with the distance gain written into the existing level gain (D.4) | Nothing taught: left-right placement stays, the faint front-back cue goes (no cue relies on it, part F) | 88, of which 0 `PannerNode`, 9 stereo | about 5 units (2 x 3 down to 2 x 0.5), about 8 % | the 9 listener writes per frame give way to 2 pan and 2 gain writes, a few microseconds per frame |
| 2 | The pools shrink from 4 world + 3 UI voices to 3 + 2; at most 7 voices sound | Nearly nothing: a rate-limited cue is dropped a little more often when cues overlap (C.5 stealing) | 76 (2 voices of 5 nodes and a stereo panner each; 2 always-running oscillators fewer) | about 7 units, about 11 % | none |
| 3 | The compressor of the master is replaced by a `WaveShaperNode` soft clip, linear below -6 dBFS (C.7). Allowed only if QA-SND-1 has shown 0 dB of gain reduction over a scripted playthrough | Nothing audible (the mix is built never to reach the limiter); the guard against an unforeseen peak becomes softer | 76 | about 3 units, about 5 % | none |
| 4 | The two slow modulators of the bed go; its cutoff then moves only with the state ramps | The "liquid movement" of the bed: it becomes a plain steady wash | 72 | about 5 units (2 oscillators, 2 gains, and the per-sample coefficients of the bed's low-pass), about 8 % | none |
| 5 | The pad goes (the `warm` layer of S4-06 and the closing pad SND-S5-LOG; the closing mark becomes SND-UI-DONE) | The warmth of the return of the flow and the closing sound: two of the five moments of part G lose some feeling, none loses a fact | 68 | about 3 units, about 5 % | none |
| 6 | The far bed goes, LAST | The only carrier in sound of "the rush comes after the double beat" (F-162); the flow bar of the monitor still shows it | 66 | about 1 unit, about 2 % | none |

All six together: about 24 of about 60 units, some 40 % of the audio thread's work by this estimate, and nothing that
a student must know is lost - the heartbeat, the bed, the silences and every cue id stay (the cue ids of the pad and
the far bed are retired only if steps 5 and 6 are taken). After step 6 nothing more is cut automatically: if sound
still fails, the case goes to the main session, and the only further remedies are a lower sample rate for the context
(asked of quest-render-engineer as a measurement) or the sound preset "off" for the class, which the teacher sets and
never the app. The machine-block limits of PERF_BUDGET D.5 are maxima and hold after every step (`audio_nodes` falls
from 88 to 66, `audio_panner_nodes` from 2 to 0, `audio_voices_sounding` from 8 to 7). The governor of the renderer
never touches sound, and no cut is taken at run time: each is a build or boot choice made from the device results.

How the savings are measured instead of estimated: DC-SND-06 gains one more run - `?audiostress=1&cut=N` applies the
first N steps of this list (N = 0 to 6) under the same stress load, and the report gives the first stress level at
which crackle is heard (or the audio thread falls behind, if the browser reports it) for each N. That proposal is for
the Phase 2 engine and the dev switches of H.1.

Change from the second revision: the order is the same in its frame (panners first, far bed last) but the steps are
re-ranked by what the lesson loses: the pools come before the modulators (losing a voice costs less than losing the
liquid movement), and the compressor is a new step 3. E.7 named "the pad and the far bed directly after the panners";
it now quotes this table (request to quest-render-engineer, H.5).

### D.7 Bytes

Downloaded audio in the first build: zero files, zero bytes. The engine is code: estimated 8-12 kB minified inside the
main bundle (an estimate; the shell's engine is under 1 kB today). Nothing is added to the precache, nothing comes
near Workbox's 2 MiB per-file limit (R7 Q1.6), and nothing is fetched after the page has loaded (R7 Q1.3: later
fetches are what fail on a weak network). No sample is proposed. The only cue that could not be synthesised is a
human voice (part E); the lesson is complete without it. This agrees with the budget (`audio_file_bytes 0`; nothing
is fetched after the session has started; a recorded narration, if ever added, gets a budget row of its own).

### D.8 Notes on the shell's engine for the Phase 2 rewrite (finding; no edit made)

DONE in Phase 2: `unlockAudio()` and `installAudioUnlock(document)` (bubble phase, so the VR button's session request
runs first); no play function creates a context; `getAudioContext()` returns the context or null. `playUiConfirm`
stays for `src/index.js`: it is called from a press handler, so it may unlock, and it plays SND-UI-DONE at the level
of B.11 (about 11 dB quieter than the shell's click). The finding below is kept as written.

`src/audio/engine.js` creates the context lazily inside `getAudioContext()`, which every play function calls. Today
the only caller is a button press, so the first call is a gesture. The moment a hover sound or the room tone calls it
before the first press, the context is constructed without a gesture and Chrome logs the warning that the definition
of done forbids. The rewrite needs an explicit `unlockAudio()` called from the VR-button click, and play functions
that do nothing until it has run. `MASTER_GAIN = 0.5` and the `playUiConfirm` pitches (520 -> 780 Hz) are kept as
SND-UI-DONE.

Sources for part D (accessed 2026-12-03; "summary" = search summary, page not opened):
https://developer.chrome.com/blog/autoplay (read: suspended state before a gesture, `resume()` after one);
https://www.w3.org/TR/webxr/ (first quarter read: transient activation for the session request);
https://lists.w3.org/Archives/Public/public-audio/2014JulSep/0033.html and
https://bugzilla.mozilla.org/show_bug.cgi?id=1128494 (summary: HRTF cost, default changed to equal-power);
https://developer.mozilla.org/docs/Web/API/PannerNode/panningModel (summary);
https://bugzilla.mozilla.org/show_bug.cgi?id=1851758 (summary: cost of the equal-power panner in one profile);
https://bugs.webkit.org/show_bug.cgi?id=60682 and
https://lists.w3.org/Archives/Public/public-audio/2014JulSep/0010.html (summary: compressor make-up gain and look-ahead);
https://www.Github.com/aframevr/aframe/issues/5469 and https://bugs.webkit.org/show_bug.cgi?id=274385 (summary: audio
contexts and XR sessions in another browser; not evidence about the Quest Browser).

## E. Narration (optional, last)

Default: no narration in the first build (Q-27). SND-VO-LINE is the only cue that is not built.

Why none first: the evidence read by R4 (Q10 item 4, adults unless stated) does not support narration in place of
text - in the one direct test in VR reading beat listening, and narration added to a VR science lesson did not rescue
learning. Three further reasons are the sound-designer's own: fifteen open-ear headsets speaking at once leak the most
distracting kind of sound there is, and the kind that masks a teacher; a recording is the first downloaded file and the
first large block of memory; and a text edit after the recording day leaves an orphaned clip.

What a voice would add that text cannot: the two calm pauses, where the student may have the eyes closed, and one
headset given to a student who reads with difficulty. Those are the cases it would be recorded for.

### E.1 What would be narrated, and how long each line may be

Rule: at most one line per step, the line that opens the step, in the exact words of its panel; plus the takeaway
sentence of each recap after "save to log". Never narrated: answer options, "You predicted / You saw", hint texts,
name buttons, the label strip, second pages, anything while the student aims, scans or holds a control (SCENES rule
10: a line fades out in 150 ms at the first press or the first scan candidate). Narration never advances a step. A
line that a calm view cuts off is not said again when the step resumes in place (SCENES rule 4): the text is on the
panel.

Length cap per line, from the step targets of SCENES: 5 s for steps with a target of 20 s or less, 7 s for 25-35 s,
8 s for 40 s or more, 10 s in the calm pauses. A line that cannot be spoken calmly inside its cap is fixed by
shortening the TEXT in SCRIPT.md, never by speeding up the voice. How many seconds a full 3 x 45-character panel
takes in spoken Mongolian is not known to the sound-designer; every line is timed at the recording.

| Line | Step (target s) | Cap | Why this line |
|---|---|---|---|
| 1 | S0-03 (20) | 5 s | The calm view: the one control every student must know |
| 2 | S0-04 (35), page 1 | 7 s | Who the patient is (the task of page 2 is read, not spoken) |
| 3 | S0-05 (20) | 5 s | The first prediction question |
| 4 | S0-06 (45), first mark only | 8 s | What the dial does |
| 5 | S1-01 (25), first line | 7 s | "Time is stopped. Start the blood." |
| 6-8 | S1-02, S1-03, S1-04 (30, 30, 35) | 7 s each | The instruction before aiming begins |
| 9 | S1-06 (40) | 8 s | The question of P1 |
| 10 | S1-09 (20), after saving | 5 s | Takeaway 1 |
| 11 | C1-01 (60) | 10 s | The thinking prompt, for closed eyes |
| 12 | S2-01 (25) | 7 s | "He is 15 - your age" |
| 13 | S2-02 (20) | 5 s | The question of P2 |
| 14-15 | S2-04 (70), page 1 and page 2 | 8 s each | The task; "More fat keeps arriving than it can carry away. It stays" (F-074; never "too full to move") |
| 16 | S2-08 (20), after saving | 5 s | Takeaway 2 |
| 17 | S3-01 (20) | 5 s | "It is a model animation. Nobody is hurt in front of you" - a calm human voice is worth most here |
| 18 | S3-02 (15) | 5 s | The question of P3 |
| 19 | S3-06 (70), part 4: the question to the bystander | 8 s | The life message |
| 20 | S3-07 (20), after saving | 5 s | Takeaway 3 |
| 21 | C2-01 (60) | 10 s | The self-explanation prompt, for closed eyes |
| 22 | S4-06 (35), first page | 7 s | "Blood reaches the tip again" - spoken after the pad has gone |
| 23 | S4-08 (20), after saving | 5 s | Takeaway 4 |
| 24 | S5-04 (25) | 7 s | "Take off the headset slowly" |

24 lines, at most 161 s of voice if every line used its whole cap (the step targets are those of SCENES third revision
5528227; every target that changed since the first draft stays inside its cap band).

### E.2 File budget

- Format: Opus, mono, about 24 kbit/s (about 3 kB per second of speech). Whether the Quest Browser decodes it through
  `decodeAudioData`, and in which container, is not verified (DC-SND-12); the fallback is AAC or MP3 at a higher rate.
- Size: about 0.5 MB for the 24 lines. Hard cap for any narration set: 1.5 MB in all, no file above 1 MiB, so nothing
  comes near the 2 MiB per-file precache limit (R7 Q1.6). By the arithmetic of R7 Q6, 0.5 MB is about 12 s more for
  fifteen headsets loading at once on a shared 5 Mbit/s line, and about a minute on 1 Mbit/s.
- Files: one per scene (six), each with an offset table in code, not one per line: every file is one more request
  that can fail on a weak network and one more entry the precache must hold (R7 Q1.3, Q6).
- Memory: decoded sound is uncompressed, 192 kB per second of mono at 48 kHz. All 161 s at once would be about 31 MB;
  so one scene's file is decoded at the scene boundary (behind the fade or the opaque glass) and the previous one is
  released: about 6 MB at a time. Hypothesis until measured on the headset.
- Licence row before any file is added (AGENTS.md): the speaker's name or role, the date, written permission to
  distribute the recording with the lesson (a parent's as well if the speaker is a minor), recorded by the team. A
  synthetic voice only if the tool's terms allow redistribution, stated in the row; never a cloned voice of a real
  person.

### E.3 How text and voice stay identical

1. One source. A narrated line is a row of `docs/content/SCRIPT.md` with a stable string id. The recording sheet is
   generated from SCRIPT.md; it is never typed separately.
2. Each clip is stored with a hash of the exact Mongolian string it was read from. A build check compares that hash
   with the current string. On a mismatch the clip is left out of the build, the line falls back to text only, and
   the check reports it. A changed text can never play under an old voice.
3. The voice says the panel's words and nothing else: no greeting, no filler, no extra explanation (RU-15).
4. The recording is reviewed like text: biomedical-content-expert (and the human teacher, if there is one) listens to
   every clip for the pronunciation of GLOSSARY terms. A mispronounced term is a content error that a student hears.
5. The text stays on the panel exactly as without narration.

Classroom default if narration exists: off for a full class of headsets, on for single headsets by teacher preset
(C.8).

## F. Accessibility and classroom

Rule: no sound carries information alone. The lesson must be complete with the sound off (app setting "off", a muted
headset, a cast without audio, a student who does not hear). The rule is checked two ways: the table below gives the
twin of every cue class, and a scripted playthrough with the sound off must complete every step and write the same
log (QA-SND-3).

### F.1 The visual (and haptic) twin of every cue class

| Cue class | Cues | Twin that is seen | Twin that is felt |
|---|---|---|---|
| Room tone | SND-AMB-ROOM | none needed: it carries no information | - |
| Heartbeat | SND-HRT-BEAT | The beating needle of the patient monitor (`Cockpit_Monitor`, LIVE); whenever the sound is silent the monitor is drawn PAUSED, with its pause mark (A.3, UI-44) | none (SQ-17 closed: no haptic heartbeat, UI_RULES haptic table) |
| Flow bed and its states | SND-BED-NEAR, SND-BED-FAR, SND-S3-OCCLUDE, SND-S4-RETURN | The flow bar of the patient monitor (it swells after each beat in the real-speed seconds of S1-01, falls to zero in S3-05, rises in S4-06); the cells or the still haze; the streaks on the small screen; the channel bar of the map; the artery filling on the X-ray screen | - |
| Time modes | SND-TIME-STOP, SND-TIME-START, SND-TIME-SLOW, SND-LAPSE | The dial mark; the time field of the label strip; cells hanging, streaks on the small screen, cells drifting; the PAUSED monitor; the age or stage shown on the dial | - |
| Dials | SND-DIAL-DETENT, SND-MAG-STEP | The dial pointer on its mark; the fade and the new view; the scale bar | Haptic tick on the press |
| Scanner | SND-SCAN-AIM, SND-SCAN-LOCK, SND-SCAN-ID, SND-SCAN-STAIN | The outline on the candidate; the still copy on the scan plate; the name and the feature text; the slide card and its strip note | Haptic tick on lock |
| Scene 1 | SND-S1-PLATELETS, SND-S1-DENSITY, SND-S1-TRACER, SND-CELL-PASS | Outlines, tick marks and the two bars; the window filling while the button is held, and its caption; the tracer line; the cell itself | - |
| Scene 2 | SND-S2-ADHERE, SND-S2-ENTER, SND-S2-ENGULF, SND-S2-STUCK | The stuck cell with its outline; the lifted block; the droplet vanishing while the cell grows and yellows, and more droplets appearing after each swallow; the cell that stays, and page 2 | Haptic tick per swallow (the "press accepted" row of the UI_RULES haptic table) |
| Scene 3 | SND-S3-CUE, SND-S3-CRACK, SND-S3-PLATELET, SND-S3-FIBRIN, SND-S3-CLOCK, SND-S3-CALL | The cap outlined for 2 s; the tear; the catching thread drawn as each platelet is caught, and its change of shape; the threads; the region of the heart diagram hatched step by step; the pressed call button and the panel line | Haptic tick on the call |
| Scene 4 | SND-S4-WIRE, SND-S4-SLIDEBACK, SND-S4-CONTACT, SND-S4-INFLATE, SND-S4-DEFLATE, SND-S4-STENT, SND-S4-WITHDRAW | The wire tip moving on the route; the wire sliding back and the line that names the branch; the needle of the pressure gauge, its band and the three drawn ticks; the mesh opening against the wall | The "hold running" pulses of the UI_RULES haptic table (pulsed, not steady: UI-72) |
| Predictions and log | SND-PRED-COMMIT, SND-PRED-REVEAL, SND-LOG-SAVE, SND-S5-ORDER, SND-S5-LOG, SND-S5-FINISH | The chosen option locked; the two lines side by side; the log line appearing; the card's place number; the log page; the finish panel | Haptic tick on the press |
| Interface | SND-UI-HOVER, SND-UI-PRESS, SND-UI-DONE, SND-UI-RETRY, SND-UI-SKIP, SND-UI-MENU, SND-UI-PAGE, SND-UI-TOGGLE, SND-UI-REVEAL | Outline on hover; pressed state; the armed state of "Skip step"; the open menu; the next panel; the feature text after a wrong choice; the switch position; the lock on the heredity card | Haptic tick on hover and press (RU-12) |
| Hints | SND-UI-HINT1, SND-UI-HINT2 | The hint line, or the answers pulsing once; the outlined, pulsing target; the search arrow. Hint 3 is seen only: "Skip step" outlined once | - |
| Calm view and pauses | SND-CALM-IN, SND-CALM-OUT, SND-CALM-READY | The glass turning opaque by a fade; the still panel with its pause mark; the PAUSED monitor; after the blockage the line CALM.pan.3; the "continue" button | A short haptic pulse on entering (UI_RULES haptic table) and with SND-CALM-READY (adopted by SCENES C1-01: the student may have the eyes closed) |
| System | SND-SYS-START, SND-SYS-28MIN, SND-SYS-30MIN, SND-SYS-OFF, SND-SYS-RESUME | The launch panel; the wrap-up notice; the "take off your headset slowly" panel; the "welcome back" panel | - |
| Narration | SND-VO-LINE | The panel text, identical (E.3) | - |

Two cues give something the picture cannot, and neither is needed to finish: the direction of SND-UI-HINT2 (the target
is also outlined and, in S1-04, pointed at by an arrow) and SND-CALM-READY for closed eyes (the button stays, and the
controller pulses).

### F.2 Students who hear little, with one ear, or nothing

- The whole lesson is available with the sound off; nothing in the log shows that it was.
- The heartbeat honesty statement does not depend on sound: with the sound off, or with "monitor only", it is the
  beating needle and the slow-motion caption of S1-01.
- The three designed silences are shown as well as heard: the PAUSED monitor and the hanging cells; the flow bar at
  zero under a needle that goes on beating, and the caption "The channel is blocked"; the finish panel.
- One ear: no cue needs left-right hearing (every direction is also outlined or pointed at), and the mix survives
  summing to mono (C.3).
- Hearing aids together with the open-ear speakers of the headset: not examined by any report read; the teacher
  guide should say "ask the student; the lesson works muted".

### F.3 Students who are sensitive to sound, or to this sound

- "Quiet" and "off" are in the menu; "heartbeat: monitor only" removes the one continuous body sound (C.8). A student
  with a sick relative may not want a heartbeat in the ears for twenty minutes; no reason is asked. The calm view has
  no heartbeat at all (G-28): a break from it is one press away in every step.
- Nothing is sudden (C.2); the calm view is quieter than any scene (C.9); Scene 3 as a diagram (S3-91) has no crack,
  platelet, thread or blockage sound at all - only the muffled bed under the reading duck and the heartbeat with its
  LIVE monitor (SQ-21).

### F.4 The cast screen and the classroom

- Whether a cast of the headset carries the lesson's sound, and what that costs, is unknown (R7 Q5: one report of a
  cast with audio falling to a low frame rate, status unknown). Nothing depends on it: the cast shows every twin and
  the state line of SCENES F.1. DC-SND-11 finds out.
- The pilot-and-class mode of SCENES B.2 (one pilot, the class watching the cast): the class hears nothing from the
  lesson by default. That is acceptable because the class's tasks are the predictions and the worksheet.
- Station B (the laptop in desktop mode) uses the same engine at the "quiet" preset: a laptop speaker serves a group
  at a table next to the headset group.

## G. Jury demo: the five sound moments

Seconds are those of the demo route in SCENES B.4, which SCENES itself calls its least certain timing; the moments
move with the steps. Since the fourth revision of SCENES the demo route also has S3-01 and the micrometre page of
S0-06, so moments 2 to 5 come some seconds later than written (SND-UI-PRESS for S3-01, SND-UI-PAGE for the page; no new
cue). In the demo the silence hold of S3-05 is 3 s. Jurors who watch the cast may hear nothing (F.4):
the last column is what the presenter says at that moment.

| # | Seconds | Step | What the juror hears | Why it stays in the memory | The presenter's line for the room |
|---|---|---|---|---|---|
| 1 | about 40-45 | S0-06, last dial step | With each of the four presses the room and the patient's heartbeat have sounded more muffled. At the last press everything stops: silence, cells hanging still | The juror's own hand took them from a heart on a console to cell scale, and the sound said "inside" and then "time is stopped" without a single whoosh | "No flight, no zoom sound: four presses, and now time is stopped." |
| 2 | about 48-58 | S1-01, "real speed" then "slow motion" | The juror starts the blood: a double beat and, after it, the rush, three or four times. Then the rush sinks and stretches into a steady low wash, while the heartbeat does not slow at all - it goes back to the monitor on the cockpit, where its needle beats | The lesson's honesty about time, made audible: the flow is slowed, the heart is not | "The heartbeat stays at real speed, on that monitor. The cells are slowed; one beat would take `[FACT: FN-05]` here." |
| 3 | about 135-155 | S2-04, the white-cell task | Three swallows, each the same soft blip, and after each one a few more soft ticks where new droplets arrive - more every time; then "leave": one low settling tone, and the cell stays | The "aha" of the lesson is felt in the hand and heard: the helper stays and becomes part of the deposit, because more fat keeps arriving than the cell can carry away | "Listen: after every droplet more fat arrives. The cell stays - and the wall grows." (F-074; never "it cannot leave" or "too full") |
| 4 | about 200-230 | S3-05 into S3-06 | The flow wash gets thin and far, and is gone. Three seconds with nothing but the same quiet heartbeat. Then the juror makes the call: two soft rising notes, the one warm sound of the scene | A heart attack without an alarm, a scream or a drone: the absence is the event, and the relief is tied to the right action | "No alarm. The blood has stopped; his heart keeps beating. What helps is the call." |
| 5 | about 265-280 | S4-06, "show the flow" | Over three seconds the flow comes back at the model in front of the juror, a little warmer than before; the heartbeat is a little clearer, at exactly the same rate (sound design: the presenter says nothing about it) | The juror's own hands ended the silence that began at moment 4 | "That is the flow coming back - and the next panel is honest about the scar." |

Rules for the presenter's lines (FACTS rulings): moment 2 may add the approved sentence "In this artery the rush comes
after the double beat, while the heart relaxes" (F-162; never without "in this artery"). Moment 4 speaks about the
invented patient ("his heart keeps beating"); if the presenter generalises, the sentence is "During a heart attack the
heart usually keeps beating" - with "usually" (F-164). In moment 5 the clearer heartbeat is not described as a change
in the heart (F-164, ruling 5). In moment 1 the heartbeat comes from the monitor, not from the heart model. In moment 3
the cell is never "too full", "trapped" or unable to leave: more fat keeps arriving and it stays (F-074, SH-04).

After moment 5 the medic's log opens with the closing pad (SND-S5-LOG, about second 285) and the sound fades out
before the headset comes off. What the juror never hears in five minutes: music, an alarm, a voice, a sound louder
than the first heartbeat.

## H. Device checks, open questions, fact needs, licences

### H.1 Device checks to queue (proposals; the main session numbers and queues them)

All unverified until a result arrives (every DC-SND item is a headset check; none has been run). "Needs" = what must exist first. Nearly all need the Phase 2 sound engine and
three dev-only switches, inert without their URL parameter: a sound board, `?hrtf=1`, and a stress mode
(`?audiostress=1`). Phase 2: the sound board is the dev scene `?dev=audio` (`src/dev/scene-audio.js`: a panel that
plays every built cue and state by ray, a stand-in monitor and a status read-out; options `cut=0..6`, `hrtf=1`,
`selftest=1`, `levels=0`), so `?soundboard=1` below means `?dev=audio` and `?hrtf=1` means `?dev=audio&hrtf=1`; the
stress mode is not built; and four audio lines in the `?xrinfo=1` read-out
(context state, sample rate, `baseLatency`, `outputLatency`) with `audioGraphMs` in its `boot` block (PERF_BUDGET
E.7). Only the click of the existing DC-004 can be heard today.

| Id | Setup | What to do | What to listen or look for; pass | Report back | Needs |
|---|---|---|---|---|---|
| DC-SND-01 | `?xrinfo=1`, volume at half | Enter VR | Two soft rising notes within about a second of entering? Read the four audio lines. Pass: heard; state "running" | yes / no; the four values | engine; read-out lines |
| DC-SND-02 | `?dev=audio` (variants A and C are not built yet: B, the recipe of B.2, is the only one) | Play heartbeat variants A (tone only), B (with octave partial), C (B with more skin) at a low, a middle and a high volume step. Play the room tone and the bed alone | Which variant is heard as two soft thumps? Any rattle or buzz of the speakers? Are room tone and bed audible at all at the middle step? Pass: one variant reads as a double beat without rattle, and the room tone is audible at the middle step (it is all that sounds in a calm state). If the physician reviewer listens: is the double beat acceptable as a stand-in (the unlock of F-163)? | variant per volume step; rattle yes / no | sound board |
| DC-SND-03 (runs DC-R4-11) | Scene 1 at the "real speed" mark, or the sound board state "loudest" | A second person speaks normally from 2 m while you wear the headset. Find the highest volume step at which every word is understood; count the presses from silent | Pass: at that step the bed and the heartbeat are still clearly heard by the wearer. The number goes into the teacher guide | the number of presses; bed and heartbeat audible yes / no | engine |
| DC-SND-04 | The volume step of DC-SND-03; headset on a desk with the sound kept on by the sound board | Listen at 0.5 m, 1 m and 2 m. With two headsets: both playing, side by side | Which of bed, heartbeat, hover tick, SND-UI-RETRY, SND-UI-DONE can be heard? Pass: at 1 m bed and heartbeat are not heard; at 0.5 m the retry cue cannot be told from the press cue | a line per distance | sound board |
| DC-SND-05 | Scene 1 state on the sound board; once plain, once with `?hrtf=1`; `?fps=1` | Close your eyes and point at the heartbeat. Turn the head quickly left and right. Play hint pulse 2 from three places and point at each; then play the prediction form of hint pulse 2 | Do you point at the monitor? Any zipper or crackle while turning? Any pause at the first sound with `?hrtf=1`? Does the prediction pulse sound as if it came from one answer (it must not)? | per mode: pointing right yes / no; noise yes / no; the fps lines | sound board; switch |
| DC-SND-06 | `?fps=1`, a busy scene | Three runs of one minute: sound off; sound on; `?audiostress=1` | Pass line of PERF_BUDGET E.7 (condition 6): the sound-on run holds the rate (its B.2) whenever the sound-off run does, its `p95Ms` is at most 0.2 ms above that of the sound-off run, and its `missed / frames` is not higher by more than 0.002. The stress run is reported, with no pass line. In all three: no crackle. Then, only if a run fails or crackles: `?audiostress=1&cut=N` for N = 1 to 6 (the cut order of D.6), noting for each N the first stress level with crackle | the three `fps` reports; crackle yes / no; per N the stress level | engine; a busy scene; the `cut` switch |
| DC-SND-07 | Any panel with a button; `?xrinfo=1` | Press a button ten times. Then watch the needle of the patient monitor | Does the click come with the vibration or after it? Do needle and thump agree, and does the needle move smoothly (the extrapolated phase of D.3)? | with / after; agree yes / no; `outputLatency` | engine; monitor |
| DC-SND-08 (extends R7-DC-14) | In a scene with bed and heartbeat | Take the headset off for 10 s, then for 60 s; hold the speaker to your ear | Does the sound stop within about a second each time? Back on: quiet until "continue", then a fade-in with no burst? | seconds until silent; burst yes / no | engine |
| DC-SND-09 | In a scene | Press the Meta button (menu over the scene), wait 5 s, close it | Does the sound drop to the calm level and return within a second? | yes / no | engine |
| DC-SND-10 | The five moments of part G, then the whole lesson in the pilot (with DC-R4-09) | Owner first, then the pilot students, without being told what to expect. Afterwards ask: "Was any sound unpleasant or frightening? Did you notice when the flow sound stopped?" | Any flinch at SND-S3-CRACK, SND-TIME-START or SND-S4-RETURN? Does the slow-down glide of SND-TIME-SLOW feel like falling? Does the bed after S2-06 sound like a whistle or a tone (if yes: `lumen` stays 1, F-165)? Did anybody hear the heart "get stronger" after S4-06 (if yes: BACK becomes ROOM, F-164)? S2-04: do the arrival ticks read as "more and more fat" and not as a reward or a score; does the settling tone of "leave" sound like "it stays" and not like "trapped" or "it failed"? Pass: no flinch; nobody names a frightening sound; everybody noticed the silence; nobody calls the S2-04 ticks points or the settling tone a failure | notes per moment | scenes |
| DC-SND-11 (extends R7-DC-11) | `?fps=1`, casting to the computer | Cast with the cast's sound on, then off | Is the lesson's sound in the cast? The fps lines in both cases | yes / no; fps lines | engine; a working cast |
| DC-SND-12 | Only if narration is recorded | Play one clip; then three headsets playing different clips in one room | Does the format decode? Can a wearer follow the own voice? Is a teacher at 2 m still understood? | yes / no each | narration |
| DC-SND-13 | The whole lesson, 28 minutes (with DC-R4-09), `?fps=1` | Send an `fps` report in the first scene and one in each later scene; watch the monitor in the last scene | The heat check of PERF_BUDGET E.7: the later reports must not be worse than the first by more than the budget's drift line (its G.4, line 9: `missed / frames` more than 0.01 higher, or `p95Ms` more than 0.5 ms higher). Do needle and thump still agree? Any drop-out or crackle in 28 minutes? | the `fps` reports; yes / no; when | scenes |
| DC-SND-14 (with DC-R4-08, DC-UI-06 and DC-UI-15 in one sitting) | A scene with flow; then a time-lapse run of Scene 2; then S3-06 (after the blockage); then the menu | Press a thumb button, wait 10 s, press a thumb button again, then aim at "continue". Repeat during the age-dial run. Open the menu, wait, "continue where you were" | Quiet within a second: heartbeat silent, monitor PAUSED with its pause mark, room tone still audible so that the headset does not seem switched off? Does the second thumb press do nothing and make no sound? On the aimed "continue": the step goes on where it was, the heartbeat fades in over about three beats with no burst, and after the run's still second it plays again with its tick? The menu: same calm mix? After the blockage, with the line "The monitor is paused. [U-1: Bat's grandfather's; was Dorj's] heart goes on beating.": does anything suggest that the patient's heart has stopped? | yes / no for each | engine; monitor; calm panel |
| DC-SND-16 (Phase 3) | `?dev=audio&page=2` on the headset, volume step of DC-SND-03 | Play "Age run 6 s", "S3-05 stage" (wait for the quiet), "Crack", "Platelet" x5, "Fibrin", "Call", "Inflate hold" (hold until the fifth joins), "Return", "Log", "Finish" | Is the S3-05 quiet heard as quiet but not as a dead headset (heartbeat and room tone audible)? Is the bed's fall "thinner and farther", not just quieter? Is the crack dry and far, never a bang? Is the return's +3 dB a relief and not a jolt? Is any tick or tone harsh at the neighbour's seat (with DC-SND-04)? Does the wash of an age run sound like "time running fast", not like wind or a countdown? Pass: no flinch, quiet heard as intended, nothing harsh | a line per item | sound board page 2 |
| DC-SND-15 (new; with DC-R4-09) | The diagram version S3-91, chosen in S3-01 and, once, from the calm panel ("continue as a diagram"); students who chose it themselves if possible | Read the four pages; afterwards ask "What happened to the blood, and to [U-1: Bat's grandfather's; was Dorj's] heart?" and "Was anything unpleasant?" | Is the muffled bed heard under the closed glass? Does its soft end on page 4 read as "the blood stopped" while the needle beats on? Does the heartbeat bother the student who chose the quiet version? From the calm panel: does the sound come back without a burst? | Pass: every student answers "the blood stopped, the heart went on"; nobody names the bed or the heartbeat as unpleasant. If the heartbeat bothers: the student's menu setting "monitor only" is pointed out in the teacher guide, and the ruling stays | engine; S3-91; monitor |

Desktop checks proposed to qa-verifier (they prove numbers and counts, not how it sounds):

| Id | Check | Pass |
|---|---|---|
| QA-SND-1 | Offline render of every cue and of a scripted playthrough: peak and RMS per cue and per scene against C.2; the limiter's gain reduction | Inside C.2; reduction 0 dB |
| QA-SND-2 | Headless run including a hover before the first press: console lines that contain "AudioContext" | None |
| QA-SND-3 | The scripted playthrough (BACKLOG H-07) with the sound "off"; every cue id of part B has a row in F.1 | Every step completes; the log is identical; no id without a twin |
| QA-SND-4 | A dev counter of audio nodes after start-up and after a full playthrough; the highest number of parameter events scheduled in one frame; `audioGraphMs` | 88 both times: nothing is created per event or per frame. At most 64 events in a frame (PERF_BUDGET E.7, condition 1). The build is over before the first XR frame |
| QA-SND-6 (Phase 3) | `?dev=audio&selftest=1` (with `xr`): the Scene 2-5 states - age-dial run, S3-05 stage / fall / quiet with a calm view in the quiet and one in the stage, inside the wall, fibrin loop, balloon hold and release, the return, finish and a new scene | All checks pass (a failed check is a console error, so the shot fails); no node created; at most 64 events per frame |
| QA-SND-5 | Driver through every step and every calm state, also with the presets `beat=monitor` and `sound=off`: the monitor's drawing against the session state's `monitorLive` flag, which the engine mirrors (D.3; UI_RULES J.10 ruling 8); the source position of every hint-2 pulse in a prediction; no cue on a thumb press in a calm state | LIVE exactly when the heartbeat state is not OFF, whatever the volume; PAUSED in every calm state and never in S3-91; prediction pulses at the panel centre; no sound on a thumb press while calm |

### H.2 Open questions, each with the default taken

None is asked of the owner (D-008). Each default stands until GATE 1 or the named reviewer or check changes it.

| # | Question | Default taken in the first draft | Who or what settles it | Status after the revision |
|---|---|---|---|---|
| SQ-01 | Does the heartbeat already sound in the lobby? | Yes, from S0-04 | lesson-designer | CLOSED - SCENES I.3: yes, from page 1 of S0-04 (S0-06 on routes without it), anchored on the monitor and not on the heart model; S0-01 to S0-03 silent. Applied: A.3, B.1, B.2 (LIFE), B.3 |
| SQ-02 | Does the heart rate or rhythm change during the blockage or after reopening? | No change anywhere | biomedical-content-expert | CLOSED - F-164: one steady rate as a labelled simplification (Simplification 26); no faster, slower, uneven or stopping beat. Applied: B.1, B.2, B.12 |
| SQ-03 | Spacing and character of the two heart sounds | A placeholder | biomedical-content-expert | CLOSED for the design - F-162 as corrected by R10: second sound 320 ms after the first (280-340). F-163: the character is unverifiable, the timbre stays a design choice and is described nowhere. Applied: B.2. The unlock of F-163 stays with the expert |
| SQ-04 | The heartbeat during time-lapse and replay | Off during the age-dial runs, on during the replay, each with a gauge tag | lesson-designer, biomedical-content-expert | CLOSED - SCENES I.3: agreed, but without tags in words; the time field of the label strip names the mode. Applied: A.3, B.2, B.3. What is left is SQ-23 |
| SQ-05 | A faint pulse in the far layer at slow motion | Off. It follows the decision on the visible distant-core surge (Q-14); its "symbol" statement can no longer be a gauge tag and needs a caption or a strip note | device DC-R4-04; lesson-designer for the place of the note | open |
| SQ-06 | Should the narrowed channel be heard? | A slight narrowing of the bed with the channel gauge; no murmur | biomedical-content-expert | CLOSED - F-165: no murmur, whistle or hiss at any narrowing; `lumen` allowed on three conditions, else fixed at 1. Applied: B.1 (the three conditions), B.3, B.12, DC-SND-10 |
| SQ-07 | Size-ordered register of SND-SCAN-ID | On; cut first if it confuses | pilot | open |
| SQ-08 | SND-CELL-PASS | On, at most one per 5 s; the first cue to be cut if the scene sounds busy or heads turn | device DC-SND-10 | open |
| SQ-09 | Two music-like elements (the `warm` pad of S4-06, the closing pad of S5-04) in a lesson without music | Keep both, short (8 s and 3.5 s) and quiet | owner at GATE 1 (taste) | open |
| SQ-10 | HRTF or equal-power | Equal-power; HRTF only as a dev switch | device DC-SND-05, DC-SND-06 | open (PERF_BUDGET E.7: never on the student path without both results) |
| SQ-11 | Who owns the beat clock | The audio engine; the monitor and `src/sim` read its phase (D.3) | hemodynamics-sim-engineer, quest-render-engineer | open for the simulation; accepted by PERF_BUDGET E.7 (condition 5) |
| SQ-12 | App settings for sound and heartbeat, with presets | Two rows in the menu, two presets | lesson-designer, xr-interaction-engineer | CLOSED - SCENES I.3, F.1, F.2: yes to both; "gauge only" is called "monitor only"; presets `sound` and `beat`; "New student" returns them to the presets. Applied: C.8 |
| SQ-13 | Narration | None in the first build. If recorded: the 24 lines of E.1; default off for a full class | Phase 4 (Q-27) | open |
| SQ-14 | Sound in desktop mode (station B laptop, presenter view) | The same engine, started by the first click, at the "quiet" preset; presenter view on a jury projector silent unless rehearsed | lesson-designer; demo rehearsal | open |
| SQ-15 | A start tone as the audio check (SND-SYS-START) | Yes, once per session start | - | open (nobody has objected) |
| SQ-16 | The quiet of S3-05 delays the next page and the hint timers by 4 s (3 s in the demo) | Keep it | lesson-designer | CLOSED - SCENES I.3: kept; "next" is dimmed until it has passed, the hint timers wait, the step target stays 30 s. Applied: B.3, B.8 |
| SQ-17 | A haptic heartbeat in the controller | No: a continuous vibration is tiring, and haptics are kept for the student's own actions | xr-interaction-engineer | CLOSED - UI_RULES haptic table: no haptic heartbeat (as proposed) |
| SQ-18 | A line "Listen: the rush comes after the double beat" on the real-speed caption of S1-01 | Add it | lesson-designer, biomedical-content-expert | CLOSED - SCENES I.3: no. The flow bar of the monitor shows it and the teacher guide says it, with "in this artery" (F-162). Applied: A.3, B.1 (SND-BED-FAR) |
| SQ-19 | Is the heartbeat gauge the same instrument as the flow gauge? | Two readings side by side | lesson-designer, cell-lookdev-artist | CLOSED - SCENES I.3: one instrument, the patient monitor `Cockpit_Monitor`, with a beating needle and a flow bar. Applied throughout. Its fixed place is G-21 (see SQ-22) |
| SQ-20 | The slow-down glide of SND-TIME-SLOW is the one pitch glide tied to a change of the view | Keep; replace by a plain crossfade if it reads as falling | device DC-SND-10 | open |
| SQ-21 | NEW. The heartbeat in the diagram version S3-91 and under the open menu. SCENES calls S3-91 "calm state throughout", but rule 4 and G-28 name only the calm view and the two pauses | Both are calm states for the sound: heartbeat silent, needle still; the heartbeat enters at S3-06 | lesson-designer | CLOSED - SCENES I.7 D and UI_RULES part B: the open menu, the teacher page and the system panels ARE calm states (heartbeat silent, monitor PAUSED); S3-91 is NOT (its pages are steps): heartbeat on, monitor LIVE, on page 4 the flow bar falls while the needle beats on. This overrides the default; the sound designer agrees (the student who chose the diagram is the one most likely to read a paused monitor beside "the blood has stopped" as "his heart has stopped"). Applied: A.3, B.1, B.2, B.3, C.6, C.9, F.3, DC-SND-15 |
| SQ-22 | NEW. If the fallback of G-21 is taken (the monitor only in S0-04, S0-06, S1-01, S3-05 and S4-06), the heartbeat has no twin in every other step | By the rule of part F the heartbeat would then sound only in those five steps, and the thread of the lesson would be gone. A sound reason to keep the monitor at its fixed place. Second-best: a small beating mark that stays on the cockpit when the monitor is away | xr-interaction-engineer with lesson-designer (G-21) | CLOSED - UI-44 and SCENES "Where things are": the monitor is fixed in zone M from S0-04 to the end; the fallback is not taken |
| SQ-23 | NEW. FACTS Simplification 26 and ruling 3 of F-164 name a gauge tag "Heartbeat: real speed"; SCENES I.3 rules that instruments carry no words | No words on the monitor. "Real speed" is said by the slow-motion caption of S1-01, "the lesson keeps one steady beat" by the teacher guide; a line on the simplification pages of S5-04 if the expert asks for one | biomedical-content-expert with lesson-designer; the main session, because two files disagree | CLOSED - F-164 ruling 3 as amended, SCENES I.7 D, UI-52: no word on the instrument; the words stand in the S1-01 caption (S1-01.cap.3), on the sound page of the log (LOG.simp.10) and in the monitor note of the label strip (NOTE.note.25). Applied: A.3 |
| SQ-24 | NEW. After the blockage (a calm view between S3-05 and S4-05, the pause C2-01, the diagram S3-91) a silent heartbeat and a still needle can be read as "his heart has stopped" | G-28 is kept. The pause is made unmistakable: the settle of SND-CALM-IN, the heartbeat fading with the picture, and a monitor drawn as paused, not as a live monitor with a flat needle (C.9) | lesson-designer, cell-lookdev-artist, xr-interaction-engineer; device DC-SND-14; pilot | CLOSED - UI-44, SCENES I.7 D, F-164 ruling 3b: the PAUSED drawing (pause mark, frozen dimmed readings, never a flat line) and CALM.pan.3 on every calm panel from S3-05 to the end of S4-06, C2-01 included, always. DC-SND-14 still asks the question on the headset. Applied: A.3, B.2, B.3, C.9 |
| SQ-25 | NEW. What sounds between the end of the 3 s of streaks in S1-01 and the dial step to "slow motion", if the student waits | Heartbeat and far layer keep their rhythm 6 dB lower; the flow bar goes on swelling after each beat; the small screen holds its still picture | lesson-designer (does the monitor go on beating there?); device DC-SND-10 | CLOSED - SCENES I.7 D: agreed as proposed, the monitor stays LIVE. Applied: B.2 (REAL), B.3 |

### H.3 Fact needs

From SCENES part H.4, used by a sound:

| Need | Used for |
|---|---|
| FN-45 heart rate used for sound and monitor (F-040) | The rate of SND-HRT-BEAT and of the beat clock; the only tempo in the lesson |
| FN-07 left coronary flow comes mainly while the heart relaxes (F-045) | Where the swell of SND-BED-FAR and of the flow bar sits in the beat; the teacher-guide sentence of F-162 |
| FN-05 slow-motion factor and what one heartbeat lasts at it | The honesty notes of A.3 |
| FN-06 real flow speed | The panel at "real speed" that SND-TIME-START accompanies |
| FN-25 time-lapse factor | The label that stands for what SND-LAPSE does not say |
| FN-03, FN-11, FN-12 sizes of red cell, platelet and white cell | Only their order, for the register of SND-SCAN-ID |
| FN-08 thinning and sight distance | SND-S1-DENSITY |
| FN-14 near-wall distribution | The decision NOT to put the wall excess into SND-S1-PLATELETS |
| FN-19 white cells stick over the lesion only | SND-S2-ADHERE never sounds in Scene 1 |
| FN-27 where and how the cap tears | The character of SND-S3-CRACK; no sound for erosion |
| FN-28 platelet capture and its time scale | SND-S3-PLATELET (slow-motion events) |
| FN-29, FN-30, FN-31 fibrin, trapped red cells, real time spans | SND-S3-FIBRIN, SND-S3-OCCLUDE, SND-LAPSE (replay preset) |
| FN-33 muscle injury timeline | At which clock marks SND-S3-CLOCK starts to change |
| FN-35 emergency number | SND-S3-CALL imitates no tone or digit of it |
| FN-39 balloon pressure, real inflation time | SND-S4-INFLATE follows the gauge; the real time is on the label, not in the sound |
| FN-40 the stent | SND-S4-STENT |
| FN-41, FN-42 goal of treatment; what it does not do | SND-S4-RETURN is relief without a fanfare |

Needs raised by the sound design. They were FN-A1 to FN-A4 in the first draft; SCENES H.4 numbers them FN-47 to FN-50
and FACTS answers them. Status of all five rows in FACTS: the expert's own research, no second check, human review
pending. The refute check R10 (fact-checked) found F-164 confirmed, F-162, F-165 and F-166 imprecise and F-163
rightly unverifiable; its corrections are in the table below. FACTS itself is being updated by its owner: where this
table and a later FACTS row differ, the FACTS row holds.

| Need | FACTS rows | Ruling, as applied here | Applied in |
|---|---|---|---|
| FN-47 (was FN-A1): the two heart sounds, where each falls in the beat, and their character | F-162 (imprecise per R10: corrected here), F-163 (unverifiable) | First sound at 0 ms, second at 320 ms (280-340; R10), then nothing to the end of the beat (857 ms at the rate of F-040): a pause one and a half to two times the gap. The rush of this artery comes after the second sound and rises from a lower, continuing flow, not from none. Which sound is longer, lower or louder: not known, so the timbre is a design choice and nothing is said about it. "The sound of the blood" and "the sound of the heart muscle" are not allowed | B.2; SND-BED-FAR; A.3; D.3 |
| FN-48 (was FN-A2): rate and rhythm during the blockage and after reopening; "the heart goes on beating" | F-164 (confirmed) | One steady rate throughout, as a labelled simplification (Simplification 26). "During a heart attack the heart usually keeps beating" may be said, with "usually"; "his heart keeps beating" about the invented patient needs none. Never: "always keeps beating", "the heart stops" as a description of a heart attack, a rate called "unchanged". Teacher guide: the pulse "can be fast, slow or uneven" (R10). State BACK is sound design and is described nowhere | B.1, B.2, B.8 (SND-S3-OCCLUDE), B.12, A.3, part G |
| FN-49 (was FN-A3): does the narrowed channel make a sound | F-165 (imprecise per R10: guide sentence corrected) | No murmur, whistle or hiss at any degree of narrowing. `lumen` only on three conditions: a gauge made audible; noise-like, no tone; no text says or implies that the narrowing is heard. Otherwise `lumen` = 1. Teacher guide: "As a rule a narrowed heart artery cannot be heard with a stethoscope; a murmur from one is a rarity and not a sign doctors rely on" (R10) | B.1 (the three conditions), B.3 (S2-05, S2-06), B.12, DC-SND-10 |
| FN-50 (was FN-A4): the honesty sentence for sound | F-166 (imprecise per R10; being reworded) | `[FACT: F-166, wording per FACTS]` for the student line: every sound is made by the computer and none was recorded in a body, and its first sentence is true of a person, not of instruments. Never "nobody can hear blood" without "from inside an artery"; never "no such recording exists". Teacher guide adds the catheter-microphone sentence; it may name stethoscope, blood-pressure cuff and ultrasound (Doppler) (Simplification 27) | A.2 rule 5, A.3 |

### H.4 Sources and licences

| Asset | Source | Licence | Files |
|---|---|---|---|
| All 62 cues other than narration | Synthesised at run time by project code in `src/audio/*` (oscillators, filtered noise, envelopes) | The repository's own; no third-party recording, sample, impulse response or wavetable is used | none |
| The noise buffer | Generated at page load from a pseudo-random table in project code | The repository's own | none |
| The 13 cues of Update 01 (part I; built in T-007 Wave B1, 913411f) | Synthesised at run time by project code in `src/audio/*` on the existing chains (oscillators, the shared noise buffer, `PeriodicWave` tables built in code); no recorded classroom ambience, heart sound or sample | The repository's own | none |
| The 5 cues of Update 02 (part V; built in T-008 Wave B, 2026-12-08) | Synthesised at run time by project code in `src/audio/*` on the existing chains (filtered shared noise, the heartbeat recipe of B.2, the `bell` wave table built in code); no recorded body, heart, blood, water or room sound, no sample | The repository's own | none |
| The 2 cues of V.13 and the 10 cues of part T (T-009, T-010; `src/audio/u02-sound.js`) | Synthesised at run time by project code on the existing chains (filtered shared noise, sines, the `bell` and `octave` wave tables built in code; SND-END-MUSIC is the project's own melody, written as note data) | The repository's own; no third-party recording, sample, melody or wavetable | none |
| The 7 cues of part U (T-011, the hands layer; `src/audio/hands-sound.js`) | Synthesised at run time by project code on the existing chains (the heartbeat recipe of B.2 on a pool voice, sines and the `octave` wave table, the shared noise buffer) | The repository's own; no third-party recording or sample | none |
| HRTF data (only with the dev switch `?hrtf=1`) | Built into the browser | Part of the browser; not distributed by the project | none |
| SND-VO-LINE (narration) | Not recorded | A licence row is required before any file is added (E.2) | none |

No audio file is downloaded, bundled or proposed.

### H.5 What this document asks of other owners (no edit was made to their files)

Third revision. Every ruling on SQ-17 and SQ-21 to SQ-25 is applied; SCENES H.5's "OWED: table B.3 against the third
revision" is delivered (B.3). What is still asked:

- lesson-designer (SCENES): (1) S3-05 - after a calm view entered during the 4 s quiet, is the quiet held again in
  full before "next" is live? This document's default: yes (B.3). (2) S3-91 page 4 - the hint timers should start when
  the flow bar has finished falling (a page "where something must be watched first", rule 2); the bed falls with the bar
  over 4 s. (3) S1-07: answered in the fourth revision (time stopped in both forms). (4) SQ-05 is still open: where the "symbol" note of a kept far surge would stand.
  (5) SCENES H.5 can mark the sound-designer's review of the third revision as RECEIVED.
- xr-interaction-engineer (UI_RULES): (1) UI-44 and `audit:monitor` say "LIVE if and only if the heartbeat GAIN is
  above 0"; with "monitor only" or the sound "off" that would draw PAUSED over a beating heart. The test should be the
  heartbeat STATE: the engine exports `monitorLive` (D.3; QA-SND-5). SETTLED in Phase 2 by UI_RULES J.10 ruling 8: the
  session state owns `monitorLive` and never reads gain, mute or presets; the engine mirrors it. UI-44 also still says "the pages of S3-91 by the
  sound list's default" - S3-91 is LIVE since the ruling on SQ-21; UI_RULES part B's sentence "its default: it rests"
  is stale in the same way. (2) UI-96: the one session-state source should also fold in the document's visibility and
  `pagehide`, and publish the document's visibility in desktop mode (D.5); the audio engine keeps no watchdog. (3) The
  haptic table: SND-CALM-IN pairs with "Calm view on or off" - since UI-21 that row fires on entering and on the aimed
  leaving press, not on a thumb press in a calm state. (4) Hint 2 in a prediction: the sound comes from the panel
  centre (B.11); UI-86 may say so beside "one slow pulse of all answers".
- cell-lookdev-artist (ART_BIBLE): the PAUSED drawing of UI-44 (pause mark, frozen dimmed needle and bar, never flat)
  and the "not measured yet" bar are owed by SCENES H.5; for the sound only the 0.3 s change between LIVE and PAUSED,
  in step with the fade, matters. Note: FACTS F-164 ruling 3b calls the frozen reading a "trace", UI-44 a "needle" -
  one drawing, one word.
- biomedical-content-expert (FACTS): no new fact need. Please read the redesigned "teaches or signals" cells of
  SND-S2-ENGULF and SND-S2-STUCK and part G moment 3 (F-074, SH-04), and the five designer's sentences of the
  teacher-guide paragraph in A.3 (still owed).
- quest-render-engineer (PERF_BUDGET): (1) E.7 should quote the six-step cut order of D.6 and drop its own sentence
  ("then the pad and the far bed go"). (2) The E.7 row "Watchdog at 4 Hz" now belongs to `src/core` (UI-96), not to the
  audio engine. (3) The 0.1 ms per-frame limit cannot be read per frame with the 0.1 ms timer step of G.0a: report the
  audio span as a mean over the window; the p95 test stays the DC-SND-06 differential. (4) Still asked: `audioGraphMs`
  and four audio lines (context state, sample rate, `baseLatency`, `outputLatency`) in the read-out; the three dev
  switches of H.1, plus `cut=N` for `?audiostress=1`; optionally a measurement with the context at a lower sample rate.
- hemodynamics-sim-engineer: unchanged - the beat clock (D.3, SQ-11); the flow-bar value as the `flow` parameter, with
  0.7 at the end of the pale stage and the fall in the last 4 s of the 12 s red stage of S3-05 (S1 O-09); the waveform
  shape for SND-BED-FAR, whose swell starts about 390 ms into the beat and rises from a lower, continuing level.
- qa-verifier: QA-SND-1 to QA-SND-5; the heap-growth check of `tools/perf.sh` with the sound playing; the consistency
  pass can check the B.3 rows against SCENES 5528227.
- main session: `DEVICE_CHECKS.md` queues DC-SND-01 to DC-SND-15 by pointing at H.1 (DC-SND-05, 06, 10 and 14 changed,
  DC-SND-15 is new); all are unverified. UI_RULES K.2's cross-reference list can add DC-SND-15 beside DC-UI-15.

## I. Update 01: the model room, the two hearts, the cutaway model, "build the model", the magnifier

Status: DESIGN, Wave A round 1 of T-007 (D-018; `MASTER_PROMPT_UPDATE_01.md` U-3, U-4, U-6, U-8, U-9), written
2026-12-05 14:14 +0800. Nothing here is built, measured or reviewed. Step ids of the new model-room checkpoints are
not yet in SCENES (the lesson-designer writes them in the same wave); this part uses the exhibit and state names of
U-3 / U-4 and the provisional scene code `R` (model room). Object names (`Model_*`) are proposals; the names of the
artist's ART_BIBLE additions win. Every number is a design starting value, tuned by ear on the headset (I.11).

Status update 2026-12-05: BUILT in T-007 Wave B1 (913411f): all 13 ids, the bio rulings FN-U-S1 to FN-U-S5 applied,
the API in `docs/agent/tasks/T-007-api-audio.md`, the dev scene `?dev=u01-audio` (QA-SND-7: 27 / 27). Measured
offline (I.9, change log "Update 01 build notes"); nothing tuned by ear; DC-SND-17 to DC-SND-21 unverified.

### I.0 What changes and what does not

Unchanged: parts A to H. One beat clock (D.3); one steady rate inside the artery (F-164); no alarm, no flat line, no
music, no recorded body sound, no sound that suggests travel or zoom (A.2, B.12); every sound has a visual twin (F);
calm states are room tone only (C.9); the graph keeps 88 nodes, 2 `PannerNode`, 7 `StereoPannerNode`, at most 8 voices
sounding (D.2, C.5); zero audio files (D.7).

New: 13 cue ids (I.13), all synthesised and all played by chains that already exist (I.1). Two places where part I
makes an exception to parts A to H, each conditional on a facts ruling asked in I.10:

1. The double beat may sound AT a heart model. A.3 and the ruling on SQ-01 keep it off the heart model because that
   model "is still and does not beat". The two hearts of U-4 do beat, so the reason does not apply to them; the still
   heart model of S0-04 / S0-06 keeps the old rule. Ask: FN-U-S3.
2. One rate change in the whole lesson: the student-pressed "stairs" of U-4 (b), in the model room only. Inside the
   artery the rate stays one steady 70 per minute (F-164 ruling 1). B.12 "a heartbeat that speeds up" stays cut
   everywhere else. Ask: FN-U-S2 (rate value, and the amendment of Simplification 26 and SCRIPT LOG.simp.10, which
   say "one steady rate").

### I.1 Which existing chain carries which new sound (no new node)

| Chain (D.1, D.2) | In the model room | In the capsule / inside (unchanged) | One at a time |
|---|---|---|---|
| Heartbeat (8 nodes + 1 `PannerNode`) | SND-HRT-STAND: the beat at the stand of the selected heart | SND-HRT-BEAT at `Cockpit_Monitor` | The panner moves between stands and the monitor only in the silent gap of a beat (I.2) |
| Tool loop (7 nodes + 1 `PannerNode`) | SND-MDL-FLOW on the cutaway model (filter in low-pass mode, as for the S4-06 bed); SND-LAPSE when an age dial runs in the room; the Scene 4 tools if they are ever played on the model | SND-LAPSE, S4 tools, S4-06 bed (Phase 3 note) | As now: during an age-dial run the model's blood is hidden and frozen (a time-lapse has no visible flow), so SND-MDL-FLOW is off and the chain carries the wash; while a tool runs the model's flow is 0 |
| Bed far (2) | SND-ROOM-AIR, the window layer | SND-BED-FAR (S1-01 only) | Never both: SND-BED-FAR never sounds in the room |
| Pad (4) | The `warm` layer of SND-MDL-RETURN | `warm` of S4-06, SND-S5-LOG | "Bed far or pad" (C.5): while the pad sounds, SND-ROOM-AIR yields to 0 and returns over 2 s after it |
| Room tone (2) | SND-AMB-ROOM in its model-room colour (I.4) | SND-AMB-ROOM | - |
| Bed near (7) | off | SND-BED-NEAR | The student is outside the stream in the room |
| World pool (4 x 5 + stereo pan) | SND-BUILD-PLACE, SND-ROOM-DOCK, SND-ROOM-UNDOCK, the part-2 blip of placement | as now | C.5 stealing rules |
| UI pool (3 x 5 + stereo pan) | SND-BUILD-NOTYET, SND-LENS-OPEN, SND-LENS-CLOSE and every existing UI cue | as now | C.5 |

### I.2 The two hearts (U-4)

| Id | Scenes; steps | Trigger (start; stop) | Type | How it is made | Where | Level, ducking | Length | Teaches or signals | Comfort | Routes |
|---|---|---|---|---|---|---|---|---|---|---|
| SND-HRT-STAND | [R] every model-room checkpoint with the two hearts in the room, from the first time the heartbeat is LIVE (S0-04 page 1 or its U-2 successor) | The beat clock (D.3), exactly while `monitorLive` is true and the heartbeat state is not OFF; starts with the three-beat fade-in, stops with the fades of B.2. Not a second voice: it is SND-HRT-BEAT placed at a stand | loop (state and place of the heartbeat) | The recipe of B.2 unchanged (tone 140 -> 75 Hz, octave partial, skin noise; dub at the clock's dub offset, 4 dB quieter). New heartbeat state STAND: level -8, chest low-pass 300 Hz (the values of ROOM, B.2). The same recipe for both hearts: nothing in the sound tells healthy from patient; the place does | WA(the selected heart: `Model_Heart_Healthy` left, `Model_Heart_Patient` right, at the stand, about 1-1.5 m), on the heartbeat chain's `PannerNode` (equal-power, inverse distance, ref 1.3 m); its level gain compensates the stand's distance so the seat hears -8. No heart selected: the patient's heart (the heart of the story, the one the cockpit monitor reads) | -8; never ducked by cues; narration -6 (if ever built) | one double thump per beat | "This heart is beating; you are hearing the heart you chose." Comparing the two by selecting each: at rest they sound the same (F-065: at rest the supply can be normal) | One heart heard at a time (reasons below). Never louder on effort, never a different timbre after the blockage | S J (proposed) |
| SND-HRT-SWITCH | [R] | The student selects the other heart, or clears the selection (back to the patient's heart); the dock and undock fades (stand <-> monitor) | transition (no new source, no sound of its own) | The panner's position parameters are set with three `setValueAtTime` events at an audio time inside the silent gap of the beat (from 30 ms after the end of the dub to 30 ms before the next lub; at 70 per minute about 430 ms, at 100 per minute about 250 ms). The envelope gains are already 0 there, so nothing clicks and nothing glides. The next lub sounds from the new stand | the new stand | - | at most one beat of delay | The beat follows the selection; the outline on the selected heart is the twin | No pan glide, nothing that sweeps past the head (A.2 rule 4) | S J (proposed) |
| SND-HRT-EFFORT | [R] the "stairs" control of U-4 (b), only where the lesson offers it (designer default: patient states (a)-(b), before Scene 3) | The stairs press (SND-UI-TOGGLE plays for the press); ends when the climb ends (the lesson sets its length), by a second press, by a calm state (a climb ends as a release, UI-67) or by leaving the room | transition (no new source) | Per-beat periods: from the first beat beyond the 0.25 s look-ahead, each beat's period moves from 0.857 s (F-040) to 60 / `[FACT: FN-U-S2 effort rate for the stairs]` along a smooth step over 8 beats; back over 12 beats after the climb ends. A second press during the way back turns it round from the current rate, never a jump. The dub offset follows the F-162 rule that the gap changes much less than the pause (R10: a fifth shorter from 60 to 100 per minute): 320 ms at 70, about 0.5 % shorter per beat per minute faster, so about 272 ms at 100 (design value; FN-U-S2 confirms). Level, chest low-pass and timbre do not change | at the selected stand (STAND) | unchanged (-8) | 8 beats up, hold, 12 beats down | "On the stairs every heart beats faster." Both hearts take the same rate, so what differs is the blood supply, shown by the supply overlay and the patient card (chest pain on effort); the supply has no sound (F-165: a narrowing is not heard) | The one rate change of the lesson: started by the student's own press, slow ramp, no louder, no change of tone, returns by itself, capped by FACTS (design wish: an effort rate of about 100 per minute, not a "racing" heart). Never inside the artery, never after the blockage by default | S (proposed) |

Why one heart is heard at a time, not both:

1. The two hearts share one clock and beat in phase (U-4: one cycle driver). Two identical, synchronous double beats
   from left and right fuse into one sound in the middle of the head: the student would hear neither stand, and the
   comparison the owner asks for would be lost. Selecting a heart and hearing it at its own stand IS the comparison.
2. A second heartbeat chain would add 8 nodes and a third `PannerNode` (budget D-016 / PERF_BUDGET D.5:
   `audio_panner_nodes 2`), and the classroom would hear two patters per headset instead of one (C.4 item 2).
3. Alternating the beat between the stands was rejected: a ping-pong beat invites head turns and is no heartbeat.

How the hearts behave in each patient state (U-4 (a) to (d)):

| Patient state | Healthy heart (sound) | Grandfather's heart (sound) | Rate | Seen (the twins) | Why |
|---|---|---|---|---|---|
| (a) narrowing, at rest | the double beat, at its stand when selected | the same | 70 per minute (F-040) | both squeeze alike; supply overlay equal | equal at rest is the fact (F-065) |
| (b) "stairs" | the same beat, faster (SND-HRT-EFFORT) | the same, at the same rate | ramp to the effort rate of FN-U-S2, back to 70 | both faster; the overlay shows the grandfather's LAD territory short of blood; the patient card shows chest pain on effort | the rise in rate is what both hearts do; the shortfall is supply, not sound. No warning sound, no strain (F-165, A.2 rule 3) |
| (c) after the Scene 3 blockage | the same | THE SAME: unchanged rate, timbre and level | 70 | the front wall supplied by the blocked LAD branch barely contracts (never bulges; bio round 2), the rest beats; the "blood pushed per beat" gauge is lower | decision below |
| (d) after the stent, with scar | the same | the same; no BACK warmth at the stand (B.2's BACK stays a cockpit state) | 70 | flow returns in the overlay; the pale scar does not contract | as (c); and a warmer beat beside a scar would say "healed" |

Decision for (c) and (d): the grandfather's heartbeat STAYS THE SAME; the change is shown visually only. Reasons:

1. F-164 ruling 1: one steady rate through the blockage, the treatment and the reopening; a faster, slower, weaker or
   uneven beat would be an unsourced claim about the patient and a fright cue.
2. F-162 and F-163: the double thump is the beat clock made audible (heart valves closing), never "the sound of the
   heart muscle". A softer thump because one wall region has stopped would teach exactly the equation that ruling
   forbids (thump = strength of the muscle). Whether and how real heart sounds change after an anterior infarct is not
   a FACTS row and varies between patients; F-163 already rules the character of the sounds unverifiable.
3. It teaches the point of F-164 (2): the heart usually keeps beating while part of its muscle gets no oxygen. Hearing
   the same beat while seeing the front wall still and the gauge lower separates "beating" from "pumping".
4. Comfort: a weakened heartbeat of a classmate's grandfather is the horror convention (B.12), and some students have
   ill relatives (F.3).

Rejected: the grandfather's beat 2 dB softer after the blockage (read by ear as "a weaker heart": the forbidden claim).

How the hearts stay in sync with the existing clock and the monitor:

- One clock (D.3, SQ-11): the audio engine's beat clock drives the heartbeat sound, the cockpit monitor's needle and the
  cardiac cycle driver of the two hearts (owner hemodynamics-sim-engineer). The driver reads the existing
  `getMonitorReading()` (beat index, time since the first sound, phase, period, latency: the drawing is delayed by the
  output latency, D.4) and maps the phase to wall motion: the ventricles start to squeeze at the first sound and start
  to relax at the second, the atria contract just before the first (F-162). So the visible squeeze falls between the
  two thumps. Both hearts read the same phase: they beat in phase.
- With per-beat periods (SND-HRT-EFFORT) the ring of scheduled beats stores each beat's period and dub offset, and
  `getMonitorReading()` returns the period of the CURRENT beat and its dub offset; the driver must not assume a constant
  period. No beat is lost or doubled at a change of rate (QA-SND-7).
- One rule for rest, as UI-44: whenever `monitorLive` is false (calm states, time stopped, an age-dial run, the session
  hidden) the beat is silent AND both hearts are frozen in place, each with the pause mark of UI-44 on its stand plate
  (proposal for xr-interaction-engineer and the artist), never drawn as a heart that has stopped. An age-dial run in
  the room therefore freezes the hearts for its 6 s: the lesson-designer avoids running the age dial while the hearts
  are the focus, or accepts the freeze (I.12).
- "Monitor only" (C.8) and the volume "off": the hearts keep beating, silently, exactly as the monitor does.
- If the cockpit monitor is in view from the room seat, it shows the grandfather's heart and reads the same clock, so
  it beats with both hearts and speeds up with them on the stairs.

### I.3 The cutaway model's flow (U-3)

| Id | Scenes; steps | Trigger (start; stop) | Type | How it is made | Where | Level, ducking | Length | Teaches or signals | Comfort | Routes |
|---|---|---|---|---|---|---|---|---|---|---|
| SND-MDL-FLOW | [R 5] every model checkpoint where blood flows in the cutaway (U-2 rhythm: before and after each inside scene); S5 "build the model" from the placement that starts the blood | Driven by three parameters from the model state (hemodynamics-sim-engineer exports them per state and per lens spot): `flow` 0-1, `speed` (displayed speed relative to the healthy segment, 1-2 used), `swirl` 0-1. Every change is a ramp of at least 0.4 s. Off during an age-dial run and while a tool sounds (I.1) | bed (placed) | noise -> the tool chain's filter in low-pass mode, Q 0.7 -> gain. Plain state: cut-off 300 Hz, gain `flow`^1.5. `speed`: cut-off x `speed`^0.5 (at most half an octave brighter: 424 Hz at `speed` 2) and gain x `speed`^-0.25 (about -1.5 dB at 2), so the brighter sound is never louder (F-165 spirit: no rise in level as the channel narrows). `swirl`: an irregular slow movement, not a rhythm: target ramps (`setTargetAtTime`, time constant 0.12 s) on the cut-off (-20 % to +10 %) and on the gain (0 to -2.5 dB, dips only), at random intervals of 0.25-0.6 s taken from the small random table, depth x `swirl`. The two tool sines stay at 0: no tone. Steady, no pulse: the model's blood is slowed (UPDATE_01 part D: "slow blood inside the model"), so a swell per beat would be false (A.2 rule 1); only if the model ever shows its blood at real speed does it get the SND-BED-FAR swell after the second sound, at most 2 dB, from a lower continuing level (F-045, F-162) | WA(`Model_Cutaway`, centre of the open half, about 0.6-0.8 m, on the tool chain's `PannerNode`). Lens open: the source moves to the lens spot (position written once per lens move) and takes that spot's values (I.3 below) | -8 at `flow` 1 (a small model on a table: well below the inside bed, REF). Reading duck -6. Narration -9 | continuous | "Blood is flowing in this model": thinner and gone when it is blocked, back when it is reopened. Through a narrowing: brighter (faster) and, just after it, an irregular stir (swirl) - ONLY if FN-U-S1 allows; otherwise `speed` = 1 and `swirl` = 0 and the sound does not change with the narrowing | Low, soft, below the speech band (C.3); no whistle, hiss, gurgle or bubble (A.2 rule 5); no hiss above 1 kHz | S J (proposed) |
| SND-MDL-BLOCK | [R 5] the model reaches "channel blocked" (red clot; the U-2 checkpoint after Scene 3; a "build the model" placement that closes the channel) | The state change to `flow` 0 | transition (no new source) | `flow` 1 (or its current value) -> 0 over 3 s: the low-pass closes to 120 Hz while the gain falls, the last second a fade to nothing - thinner and farther, not just quieter (as SND-S3-OCCLUDE, shorter). No silence hold is enforced here: the long quiet belongs to S3-05 inside. The grandfather's heartbeat at its stand goes on (I.2) | as SND-MDL-FLOW | to silence | 3 s | "Beyond the clot the blood has stopped." Twin: the cells in the model stop beyond the clot; the channel is shut | No stinger, no drone; the room tone and the heartbeat remain, so the quiet is not a dead headset | S J (proposed) |
| SND-MDL-RETURN | [R] the model checkpoint after Scene 4: balloon and stent shown on the model, flow restored, deposit still in the wall | The model state changes to "flow restored" by the student's press (the lesson's trigger) | stinger with a bed transition | `flow` 0 -> 1 over 3 s with `warm`: the pad (two sines a major third apart near 200 and 250 Hz, low-passed) enters HL with a 2 s attack, holds 5 s, fades over 2 s; SND-ROOM-AIR yields while it sounds (I.1). `speed` returns to about 1, `swirl` to 0 (the stent holds the channel open) | WA(`Model_Cutaway`) for the flow, HL for the pad | flow -8, pad -10; the sum stays below REF and well below SND-S4-RETURN (+3), which stays the loudest designed moment | 3 s rise, 9 s pad | Relief, smaller than the inside one. The warm pad plays ONCE per lesson: if SCENES plays S4-06 on this model, SND-S4-RETURN is that moment (anchored on `Model_Cutaway`) and SND-MDL-RETURN plays without the pad. Not a fanfare: the next view shows the scar (U-4 (d)) | 3 s ramp, never a hit | S J (proposed) |

The model's sound per state of U-3 (whole model, lens closed):

| Model state (U-3) | `flow` | `speed` | `swirl` | What the student hears |
|---|---|---|---|---|
| Healthy | 1 | 1 | 0 | the plain soft flow |
| Fatty streak; deposit inside the wall growing outward first (remodelling) | 1 | 1 | 0 | unchanged - the channel is unchanged, so is the sound (the twin of the S2-02 answer, as `lumen` stays 1 in S2-05) |
| Narrowed channel | 1 | 1 + half of the jet's ratio (whole model) | half of its value | slightly brighter, a faint stir (if FN-U-S1 allows; else unchanged) |
| Cap crack; platelet clot | 1 -> 0.7 with the flow bar if the lesson shows one | as narrowed | as narrowed | the flow a little thinner; no crack or platelet sound on the model (those belong to the inside view, B.8) |
| Red clot, channel blocked | 0 (SND-MDL-BLOCK) | - | - | silence at the model; heartbeat and room remain |
| Fragments carried downstream (U-5); a crack that heals and is built in | 0 / as the state | - | - | no cue: a fragment's journey is not given a moving sound (A.2 rule 4), and U-5 asks for nothing new or scary |
| Balloon and stent; flow restored, deposit still in the wall | 0 -> 1 (SND-MDL-RETURN) | about 1 | 0 | the flow back, warm once |
| "True size" toggle (U-3: cells as fine red fluid) | unchanged | unchanged | unchanged | unchanged, with SND-UI-TOGGLE for the press: the flow is the same whatever size the cells are drawn |

With the magnifier open, the source sits at the lens spot and uses that spot's values: before the narrowing `speed` 1;
in the narrowing the full jet ratio (`speed` up to 2); just after it the full `swirl`; beyond a blockage `flow` 0. This
is how "faster through the narrowing, swirl just after" becomes local without a second source. Same FN-U-S1 condition.

The tension with F-165, stated plainly: F-165 rules that a narrowed heart artery is, as a rule, not heard, and that the
inside bed may follow the channel bar only by its lower band edge, with no brightening and no level rise. A murmur is
turbulence noise, so a "swirl" sound just after a narrowing is close to a murmur. The owner's U-9 and this brief ask
for a flow sound that "changes through the narrowing". Proposal for the facts owner (FN-U-S1): the cutaway's sound is
a different instrument - "the speed of the blood drawn in this model, made audible" - allowed to brighten by at most
half an octave and to stir slightly, noise-like only (Q at most 0.7, no tone, no whistle, no level rise), with the
teacher-guide sentence of I.10 and no student text that says a narrowing can be heard. If the ruling is no, `speed`
and `swirl` stay fixed (1, 0) and the model's sound changes only at the blockage and the return; nothing else in the
design depends on them. Until the ruling the build ships with them fixed.

### I.4 The model room ambience and the room <-> capsule fade (U-8)

| Id | Scenes; steps | Trigger (start; stop) | Type | How it is made | Where | Level, ducking | Length | Teaches or signals | Comfort | Routes |
|---|---|---|---|---|---|---|---|---|---|---|
| SND-AMB-ROOM, model-room colour (state of an existing id) | [R] whenever the student is in the model room and not in the capsule | Entering the room (session start in the room, SND-ROOM-UNDOCK) | bed | The existing room tone with its low-pass at 420 Hz instead of 350 Hz (a larger, airier room than the cockpit); no tone, no modulation. In the capsule it returns to the cockpit's 350 Hz | HL, decorrelated | -10 (the rooms' value, B.1); calm states -10 | continuous | "A quiet room, and the sound is on" | As B.1: inaudible from a headset on a desk (DC-SND-04) | S J |
| SND-ROOM-AIR | [R] | Starts with the room colour (1.5 s fade-in); stops in the dock fade, in every calm state, and while the warm pad sounds | bed | The bed-far chain: noise -> band-pass 650 Hz, Q 0.5 -> gain, decorrelated stereo: the faint, steady air of a quiet day behind a closed daylight window. A drift of +/-1 dB every 8-12 s (one target ramp from the random table). Nothing else: no voices, no birds, no traffic, no wind gusts, no mains hum, no clock tick, no footsteps | HL, diffuse (it is not a source to turn towards) | -22 | continuous | Makes the room read as a real, calm school room in daytime, not a studio. Carries no information | No voice-like sound: it would leak, distract and mask the teacher (C.4); no tonal element that leaks (C.3) | S J |
| SND-ROOM-DOCK | [R -> 0..4] the student enters the docked capsule (the world fade of U-8) | Inside the fade: starts with the fade-out, the arrival mark falls in the fade-in | one-shot (transition) | During the dark part: SND-ROOM-AIR -> 0, room tone low-pass 420 -> 350 Hz, heartbeat moves from the stand to `Cockpit_Monitor` in its gap (SND-HRT-SWITCH), model flow -> 0. On arrival a soft "in" mark: low settle (noise -> low-pass 260 Hz, A 60 ms, D 300 ms) under two soft sines 294 then 220 Hz, 50 ms apart, A 15 ms, D 200 ms. Distinct from SND-CALM-IN (noise only) and from SND-MAG-STEP (pairs from 392/330 down) | HL | -6 | about 1 s, inside the fade | "You are in the capsule now": the room has gone quiet and closer; the heartbeat comes from the monitor | No whoosh, no hiss, no airlock, no engine, no rising noise: nothing that sounds like moving or flying (RC-01, RC-10) | S J (proposed) |
| SND-ROOM-UNDOCK | [0..5 -> R] the student returns to the room after a scene (U-8: "the room is where the student returns") | Inside the fade back | one-shot (transition) | The reverse without the settle: room colour 350 -> 420 Hz and SND-ROOM-AIR back over 1.0 s; the heartbeat moves to the last selected stand (or the patient's) in its gap; the model flow takes the model's current state; arrival: two soft sines 220 then 294 Hz, 50 ms apart | HL | -6 | about 1 s, inside the fade | "Back in the room" | As SND-ROOM-DOCK | S J (proposed) |

### I.5 "Build the model" (U-6, replaces the four cards of S5-01)

| Id | Scenes; steps | Trigger (start; stop) | Type | How it is made | Where | Level, ducking | Length | Teaches or signals | Comfort | Routes |
|---|---|---|---|---|---|---|---|---|---|---|
| SND-BUILD-PLACE | [5] S5-01 (new form) | A piece (wall = red yarn, cholesterol = yellow clay, white cells = foam, platelets = dried clay, red cells = red clay, fibrin threads) is placed in its right slot in story order, by aim + press | UI (two parts) | Part 1, "set down": sine 200 Hz, A 8 ms, D 70 ms, with a dry noise puff (low-pass 600 Hz, A 8 ms, D 60 ms, 10 dB below) - a piece laid on a board, not wet, not a click. Part 2, 80 ms later: a soft bell-like blip (the `bell` wave, A 10 ms, D 120 ms) one step higher per placement in story order: 294, 330, 370, 415, 466, 523, 587 Hz (up to seven pieces). Then the model plays that step with its own sounds (SND-MDL-FLOW starts with the blood piece, narrows with the deposit, SND-MDL-BLOCK with the closing clot; SND-LAPSE if a step is a time-lapse) | WA(the slot on `Model_Cutaway` / `Model_Build_Slot_*`), stereo position once at the start | -4 (part 1 -6) | 0.25 s | "Placed; next in the story." The rising line is the order (first, second, ...) as SND-S5-ORDER was, not a score | No fanfare; the last placement gets SND-UI-DONE, nothing bigger | S J (proposed) |
| SND-BUILD-NOTYET | [5] S5-01 (new form) | A piece is placed in a slot where it does not belong yet (wrong place or out of story order) | UI | The recipe of SND-UI-RETRY on purpose (one soft sine stepping down a whole tone, 392 -> 349 Hz, A 15 ms, D 150 ms): the lesson keeps ONE "not this one" sound. The piece then floats back to its tray silently | WA(the slot where it was tried), stereo position once | -5 | 0.18 s | "Not yet: look at the story", with the hint line of the panel | Never a buzzer, a dissonance, a falling three-note "fail" or a repeated sound. As SND-UI-RETRY: after two not-yets for the same slot the right piece gets hint 2 (UI-86) and this cue no longer plays for that slot | S J (proposed) |

Existing cues in the game: picking a piece up = SND-UI-PRESS; a valid slot under the ray = SND-UI-HOVER; finishing =
SND-UI-DONE. SND-S5-ORDER is superseded when S5-01 becomes the build game (its id is kept, retired, by B.0's rule).

### I.6 The magnifier (U-3)

| Id | Scenes; steps | Trigger (start; stop) | Type | How it is made | Where | Level, ducking | Length | Teaches or signals | Comfort | Routes |
|---|---|---|---|---|---|---|---|---|---|---|
| SND-LENS-OPEN | [R] any model checkpoint | Aim at a spot of the model and press: the round lens opens over it | UI | one soft glass-like note: the `bell` wave at 784 Hz, A 10 ms, D 220 ms, with a noise tick (band-pass 1.5 kHz, D 15 ms) 12 dB below. No sweep and no glide | WA(the lens spot), stereo position once | -9 | 0.25 s | "A lens is open over this spot." The model's flow sound moves to the spot and takes its values (I.3) | Not a zoom sound: no rising or falling sweep (RC-01, RC-10); the lens is a window, the student does not move | S J (proposed) |
| SND-LENS-CLOSE | [R] | The lens is closed (its close target, or leaving the checkpoint) | UI | the same note a fourth lower (587 Hz), D 140 ms | WA(the lens spot) | -11 | 0.15 s | "Lens closed"; the flow sound returns to the whole model | - | S J (proposed) |

Moving an open lens to another spot is a press (SND-UI-PRESS); the flow source moves with it, without a glide.

### I.7 Existing cues used by the new exhibits (no new id)

| Action | Cue |
|---|---|
| Select a heart; clear the selection | SND-UI-PRESS (the beat then moves: SND-HRT-SWITCH) |
| Toggle the artery labels; the supply overlay; "true size"; the stairs control | SND-UI-TOGGLE |
| The ventricle cross-cut (EXTRA) | SND-UI-REVEAL |
| The age dial / time dial driving the model | SND-DIAL-DETENT, SND-LAPSE (tool chain, at the dial; the model's flow off during the run) |
| S0-06 dial heart -> artery started from the room | SND-DIAL-DETENT, SND-MAG-STEP, SND-TIME-STOP as B.3 (the stand heartbeat gets more muffled per mark like LIFE) |
| Hover, hints, skip, menu, calm view | as B.11 |

### I.8 What the calm view (and every calm state of C.9) does to each new sound

| Sound | In a calm state | On "continue" (SND-CALM-OUT) |
|---|---|---|
| SND-AMB-ROOM (model-room colour) | stays, at -10: the only sustained sound | unchanged |
| SND-ROOM-AIR | silent within 0.3 s (scene stage) | back over 1.0 s |
| SND-HRT-STAND | silent in the same fade as everything else; both hearts frozen with the pause mark (never "stopped"); after the blockage the calm panel carries the room form of CALM.pan.3 (FN-U-S5) | three-beat fade-in at the REST rate |
| SND-HRT-EFFORT | the climb ends as a release (UI-67) | the hearts come back at 70 per minute; the student may press "stairs" again |
| SND-HRT-SWITCH | no switch happens while calm; a selection made before is kept | the beat returns at the selected stand |
| SND-MDL-FLOW | silent within 0.3 s; the model's blood frozen | back over 1.0 s with the model's state |
| SND-MDL-BLOCK | cut; the model holds its still first frame for 1.0 s after the glass clears, then the closing plays again with this cue (UI-22) | as UI-22 |
| SND-MDL-RETURN | cut, pad included | plays again from its start after the 1.0 s still frame (UI-22); the "once per lesson" pad counts as played only when it has finished |
| SND-ROOM-DOCK / UNDOCK | a fade is not started while calm. A calm state entered during a fade (allowed: B.11, SND-CALM-IN) lets the fade finish behind the opaque glass; its arrival mark does not play | the destination's state fades in over 1.0 s (SND-CALM-OUT); no dock or undock mark afterwards |
| SND-BUILD-PLACE / NOTYET | do not fire (the game waits) | - |
| SND-LENS-OPEN / CLOSE | do not fire; an open lens stays open (its view is still) | - |

### I.9 Budget and levels

| Quantity | Before Update 01 | With Update 01 |
|---|---|---|
| Nodes (D.2) | 88: 79 + 2 `PannerNode` + 7 `StereoPannerNode` | 88, unchanged (I.1); cut steps 88 / 88 / 76 / 76 / 72 / 68 / 66 unchanged |
| Sounding at once, design cap (C.5) | 8 | 8. In the room: room tone, window air or pad, heartbeat, model flow (4) + at most 2 world + 2 UI; typical 3-4 |
| Parameter events | beat 16 per beat; at most 64 per frame (D.3) | beat 16 per beat (at 100 per minute 27 per second instead of 19); heart switch 3 position events; swirl about 2 events every 0.25-0.6 s (at most about 8 per second); air drift 0.1 per second. Worst frame estimate: beat 16 + switch 3 + a one-shot 12 + swirl 2 = 33, under 64 |
| Per-frame main thread | listener writes while a 3D source sounds; < 0.1 ms (hypothesis) | the same: the stands and the model do not move, their positions are written only on a switch or a lens move; no allocation (the per-beat period lives in the existing typed ring) |
| Audio files | 0 | 0 |
| The loudest designed moment | SND-S4-RETURN +3 | unchanged; every new sound is below REF (the highest: SND-MDL-RETURN about -6 summed, SND-BUILD-PLACE -4) |

What the cut order (D.6) does to the new sounds: step 1 - the stand heartbeat and the model flow are placed by stereo
pan and distance gain (left-right stays, so the two stands are still told apart); step 2 - fewer pool voices; step 4 -
the swirl automation stops with the bed's modulators (the "liquid movement" goes); step 5 - SND-MDL-RETURN loses its
pad; step 6 - SND-ROOM-AIR goes with the far chain (the room tone alone remains). Nothing a student must know is lost.

MEASURED (offline, 2026-12-05, after the Wave C trims; relative to REF): window air -22.0; cutaway flow -8.1; model
pad alone -10.0, flow + pad -5.9; stand beat -12.6 (cockpit ROOM -13.0; both -8 by formula, a 100 ms window reads a
thump lower); one-shots NOT-YET -10.0, PLACE -9.1 / -9.2, LENS-OPEN -13.8, LENS-CLOSE -16.4, DOCK mark -7.2, UNDOCK mark
-8.0 (SND-UI-RETRY in the same measure -10.2); an age-dial run in the room: wash -4.1, with room tone and air -2.3
(the room before it -2.9).

Classroom (C.4): the new sustained sounds sit at 60-500 Hz (window air 650 Hz band-pass at -22, the quietest layer);
the new one-shots are short and rate-limited by the student's presses. Fifteen headsets in the model room still give
one heartbeat patter each, not two (I.2).

### I.10 Honesty, teacher guide, fact needs

Every sound is made by the computer: the honesty note of A.3 (`[FACT: F-166, wording per FACTS]`) covers all 13 new
ids. No recorded classroom ambience (it would be a file, could carry voices, and needs consent and a licence row), no
recorded heart, no sample. H.4 gains the row "All 13 Update 01 cues: synthesised at run time by project code;
the repository's own; no file" (added to the H.4 table).

Sentences of the sound-designer for the teacher guide's sound paragraph (about the lesson, not the body; they pass
biomedical review like every text; English intent, the Mongolian is SCRIPT's):

- "In the model room the double beat comes from the heart you selected. It is the same computer-made beat as the
  monitor's, and both hearts share it."
- "On the stairs both hearts beat faster at the same rate, so you can compare how much blood each heart muscle gets."
- "After the blockage the grandfather's heart sounds the same while its front wall moves less: the sound tells you
  that the heart is beating, the moving wall and the gauge show how much it pumps."
- Only if FN-U-S1 allows: "The flow sound of the cut-open model follows the speed of the blood drawn in the model. A
  real narrowed heart artery usually cannot be heard."

Never said, added to A.3's list: that the narrowing in the model "can be heard" in the body; that the grandfather's
heart "sounds weaker" or "sounds normal, so it is fine"; that the healthy and the patient heart "sound different".

Fact needs raised by part I (for the biomedical-content-expert; SCENES H.4 may renumber them):

| Need | Question | Default until ruled |
|---|---|---|
| FN-U-S1 | May the cutaway's flow sound brighten (at most half an octave) through the narrowing and stir just after it, as "the speed of the blood drawn in this model, made audible", given F-165? With which teacher-guide sentence? | No: `speed` 1, `swirl` 0 |
| FN-U-S2 | Effort heart rate for "stairs" (value, and whether a grandfather of the age set under U-1 reaches it); both hearts at one rate as a labelled simplification; the gap between the two sounds at that rate (F-162: about a fifth shorter from 60 to 100 per minute); the amendment of Simplification 26 and LOG.simp.10 ("one steady rate", now except the stairs in the model room) | Stairs plays no rate change until the row exists (the hearts' rate stays 70 and only the supply overlay changes) |
| FN-U-S3 | May the double beat sound at a beating heart model (exception to the ruling on SQ-01; F-162 "not the sound of the heart muscle")? | Yes, with the teacher-guide sentence above; if no, the beat stays at `Cockpit_Monitor` and the hearts beat silently in step with it |
| FN-U-S4 | Wall-motion timing against the two sounds for the cycle driver: squeeze from the first sound, relaxation from the second, atria just before the first (F-162) - confirm for wall motion | As stated |
| FN-U-S5 | The room form of CALM.pan.3 for frozen hearts after the blockage ("The model is paused. Bat's grandfather's heart goes on beating.", intent) - SCRIPT, with the lesson-designer | Use CALM.pan.3 as rewritten under U-1 |

### I.11 Device checks to queue (proposals; the main session numbers them; all unverified)

| Id | Setup | What to do | What to listen or look for; pass | Report back | Needs |
|---|---|---|---|---|---|
| DC-SND-17 | Model room, both hearts, classroom volume step (DC-SND-03) | Select the healthy heart, then the grandfather's, then none; eyes closed, point at the beat each time. Watch one heart for ten beats. Press "stairs" and wait for the way back. Then the states after the blockage and with the scar | Do you point at the selected stand? Does the switch click or glide? Does the visible squeeze fall between the two thumps? At rest, do the two hearts sound the same? Does the stairs rise feel calm, not like a racing or frightened heart? After the blockage: is anything frightening; does anybody read the unchanged beat as "so nothing is wrong" (the wall and the gauge must carry the change)? Pass: pointing right, no click, squeeze between the thumps, nobody frightened, the change named from the picture | a line per item | engine (Wave B); hearts; cycle driver |
| DC-SND-18 | Model room, the cutaway through its states; once with the lens | Listen from the seat; age the model to narrowed, blocked, stented; open the lens before, in and after the narrowing | Is the model flow audible but below the heartbeat? Blocked: is the silence noticed, and not a dead headset? Return: warm, not a jolt? If FN-U-S1 allowed the change: does the narrowing sound "faster", never like a whistle, hiss or tone (else `speed` and `swirl` are fixed, F-165)? Does the stir read as stir, not as wind, breathing or bubbling? | a line per state | engine; model states |
| DC-SND-19 | Model room ambience; the dock and undock fades; a headset on a desk at 1 m | Sit 30 s in the room; enter the capsule and come back twice; then the desk test | Does the room sound like a quiet room in daytime - not empty, not outdoors, no voices heard? Any whoosh or feeling of being moved in the fades? Is the dock mark told apart from the calm-view settle? At 1 m from a lying headset: nothing heard? | a line per item | engine; room |
| DC-SND-20 | "Build the model" and the lens; a neighbour at the next seat | Place pieces right and wrong; open and close the lens three times | Can "placed" and "not yet" be told apart without looking? Does "not yet" feel like a failure or a buzzer (it must not)? Is the rising line heard as order, not as points? Does the lens sound like a zoom (it must not)? Is any cue harsh at the neighbour's seat? | a line per item | engine; S5-01 game; lens |
| DC-SND-21 (with DC-SND-06, DC-SND-13) | `?fps=1`, the model room with both hearts beating, the model flowing and the lens open (the heaviest new state) | DC-SND-06's three runs in this state; keep the room in the 28-minute heat run | Crackle? The DC-SND-06 pass line (sound-on p95 at most 0.2 ms above sound-off) | the `fps` reports; crackle yes / no | engine; room |

Desktop check proposed to qa-verifier:

| Id | Check | Pass |
|---|---|---|
| QA-SND-7 | `?dev=audio` model-room selftest: node count before and after; events per frame; a stairs run (per-beat period and dub in the ring and in `getMonitorReading()`); a heart switch; the model flow at `speed` 1 and 2 rendered offline; the warm pad twice in one session; every calm state; offline levels of the 13 ids | 88 nodes both times; at most 64 events per frame; beat indices strictly consecutive through the ramp, none doubled or missing; panner positions written only while the heartbeat envelope is 0; RMS at `speed` 2 not above RMS at `speed` 1 + 0.5 dB; the pad plays once; only the room tone sounds in a calm state; levels within 1 dB of I.2 to I.6 |

### I.12 Asks of other owners (no edit made to their files)

- lesson-designer: step ids of the room checkpoints (to replace `R`); where "stairs" is offered and how long one climb
  lasts; the pieces and their order in the build game (at most seven for the rising line); SND-S5-ORDER retired with
  the old S5-01; whether S4-06 plays on the cutaway (then SND-S4-RETURN is the relief, I.3); keep the age dial off while
  the hearts are the focus or accept their 6 s freeze (I.2); the U-7 jury demo may add one sound moment: select each
  heart (same beat), then the cutaway going silent behind the clot.
- xr-interaction-engineer: export the selected heart (healthy / patient / none) for the beat's place; the dark part of
  the room <-> capsule fade (SND-ROOM-DOCK / UNDOCK fall inside it); is the cockpit monitor visible from the room seat;
  the lens spot position; the pause mark on the stand plates while `monitorLive` is false (UI-44 analogue).
- hemodynamics-sim-engineer: the cycle driver reads the beat clock through `getMonitorReading()` and must take a
  per-beat period and dub offset; export per model state and per lens spot `flow`, `speed`, `swirl`; confirm that the
  model's blood is slowed (steady sound) or say if it ever moves at real speed (then the swell rule of I.3).
- cell-lookdev-artist: final object names for the stands, the model, the lens and the build slots.
- quest-render-engineer: no change to the audio limits of PERF_BUDGET (88 / 2 / 8 / 0 bytes); DC-SND-21 measures the
  room.
- biomedical-content-expert: FN-U-S1 to FN-U-S5; the four teacher-guide sentences of I.10.
- qa-verifier: QA-SND-7.
- main session: queue DC-SND-17 to DC-SND-21 in `DEVICE_CHECKS.md` by pointing at I.11.

Engine changes this part needs in Wave B (sound-designer's own files; listed so other owners know the calls): a heart
place (`healthy` / `patient` / `monitor`), an effort on/off with per-beat periods in the beat ring, the period and dub
of the current beat in `getMonitorReading()`, model-flow parameters (`flow`, `speed`, `swirl`) with an anchor, the
model-room ambience on/off, and the 13 cue ids. No new node.

### I.13 Count

13 new ids, 76 in all (63 + 13); none removed. By type: bed 2 (SND-MDL-FLOW, SND-ROOM-AIR); loop 1 (SND-HRT-STAND,
a place and state of the heartbeat); transitions without a new source 5 (SND-HRT-SWITCH, SND-HRT-EFFORT,
SND-MDL-BLOCK, SND-ROOM-DOCK, SND-ROOM-UNDOCK); stinger 1 (SND-MDL-RETURN); UI 4 (SND-BUILD-PLACE, SND-BUILD-NOTYET,
SND-LENS-OPEN, SND-LENS-CLOSE). One existing id gains a state (SND-AMB-ROOM, model-room colour); one existing id is
superseded with the old S5-01 (SND-S5-ORDER). Voices sounding: cap 8, unchanged. Nodes: 88, unchanged. Panners: 2,
unchanged.

## V. Update 02: the transparent body, the ride as a red blood cell, the bright room

Status: BUILT (T-008 Wave B, 2026-12-08; V.12), designed in Wave A round 1 of T-008 (D-036), 2026-12-07 18:33 +0800;
bio round 2 R-13 and the D-040 re-ruling applied in Wave B. Measured offline and by QA-SND-8; not tuned by ear, not
reviewed by qa-verifier or by ear on the headset (V.9). The text below is the Wave A design with the rulings' wording;
where the build had to differ, the row says so and V.12 gives the reason. Wave A's note, kept for the record: SCENES part V (lesson-designer), the ride limits of UI_RULES (xr-interaction-engineer) and ART_BIBLE part V
(cell-lookdev-artist) are written in the same wave and were not read; this part therefore uses provisional codes - `B`
for the room with the standing body, `RIDE` for a ride segment - and proposed object names (`Body_*`, `Pod_*`). The
step ids, the ride limits and the artist's names win wherever they differ. "U2" in the Routes column = the Update 02
route (`?preview=1&u02=1`); the Update 01 route keeps part I unchanged. Every number is a design starting value,
tuned by ear on the headset (V.9).

### V.0 What changes and what does not

Unchanged: parts A to I. One beat clock for the sound, the monitor (its ECG trace on route V, D-040), the heart and now
the body and its pulse light (D.3); one steady rate (F-164, with the stairs exception of F-188 only if SCENES V keeps the stairs); no alarm,
no flat line, no monitor beep (the ECG trace of D-040 is silent: the heartbeat stays the only sound of the beat, bio
D-040 ruling 3), no music, no recorded body sound (A.2, B.12); every sound has a visual twin (F); calm states are room
tone only (C.9); 88 nodes, 2 `PannerNode`, 7 `StereoPannerNode`, at most 8 voices sounding (D.2, C.5); zero audio
files (D.7). The honesty note stays and covers every new id: every sound of the lesson is made by the computer and
none was recorded in a body (`[FACT: F-166, wording per FACTS]`; V.8).

New: 5 ids (V.11). One amendment of a rule, made by D-036 and followed here: A.2 rule 4 ("sound never suggests that
the student moves") assumed a student who never moves. In a ride the student DOES move, slowly, with the flow, under
the limits xr-interaction-engineer writes into UI_RULES. The rule becomes: sound never suggests MORE motion than the
eye sees, and never motion where the eye sees none (V.3.1). Outside the rides rule 4 holds as written, and the scale
changes body -> heart -> artery are fades with no whoosh, as every scale change before (RC-01, RC-10).

### V.1 Which existing chain carries which sound (no new node)

| Chain (D.1, D.2) | In the room with the body (`B`) | In a ride (`RIDE`) | One at a time |
|---|---|---|---|
| Heartbeat (8 nodes + 1 `PannerNode`) | SND-HRT-BODY: the beat at the model's heart in the body (L0 body, L1 chest, L2 the LAD on the heart: the heart stays in the body, D-040); at L3 (the cutaway) at the pod's monitor (ROOM) | SND-HRT-BEAT at the pod's monitor (GAUGE, B.2) | The panner moves between places only in the silent gap of a beat (SND-HRT-SWITCH, I.2), inside the dark part of a fade |
| Bed far (2) | SND-BODY-FLOW: the whole-body flow with a swell per beat | off | It replaces SND-ROOM-AIR on this chain (retired on U2, V.6). SND-BED-FAR (S1-01) never sounds in the room |
| Bed near (7) | off (the student is outside the stream) | SND-RIDE-BED: the bed in its ride preset | As inside: one bed |
| Room tone (2) | SND-AMB-ROOM in its bright-room colour (V.4) | SND-AMB-ROOM in the cockpit colour at -20 under the bed (the `space` rule of Scenes 2-3) | - |
| Tool loop (7 nodes + 1 `PannerNode`) | SND-MDL-FLOW / BLOCK / RETURN only if SCENES V reuses the cutaway; SND-LAPSE at a dial | SND-LAPSE and the Scene 4 tools where SCENES V keeps them | As I.1 |
| Pad (4) | the `warm` layer of SND-S4-RETURN or SND-MDL-RETURN, once per lesson | never during a ride (V.3) | As C.5 |
| UI pool (3 x 5 + stereo pan) | every UI cue | SND-RIDE-START, SND-RIDE-STOP | C.5 |
| World pool (4 x 5 + stereo pan) | the scene cues SCENES V keeps | SND-CELL-PASS only if DC-SND-23 allows it (V.3.1 item 4) | C.5 |

### V.2 The body: its heartbeat and its flow

| Id | Scenes; steps | Trigger (start; stop) | Type | How it is made | Where | Level, ducking | Length | Teaches or signals | Comfort | Routes |
|---|---|---|---|---|---|---|---|---|---|---|
| SND-HRT-BODY | [B] every step in which the standing body is in view, from the first view of the body (designer default: the first step after the fit check and the calm rehearsal S0-01 to S0-03, which stay without a heartbeat) | The beat clock (D.3), exactly while `monitorLive` is true and the heartbeat state is not OFF; starts with the three-beat fade-in; stops with the fades of B.2. Not a second voice: it is SND-HRT-BEAT placed at the body | loop (place and state of the heartbeat) | The recipe of B.2 unchanged. New heartbeat state BODY: level -8, chest low-pass 300 Hz (the values of STAND and ROOM, so the U1 and U2 routes sound alike) | WA(`Body_Heart`: the E-003 heart inside the body, at chest height of the standing figure, about 2 m ahead), on the heartbeat chain's `PannerNode` (equal-power, inverse distance; built: ref 1.3 m as every source, with the stand's distance compensation of I.2, so the seat hears -8). At L1 and L2 (D-040: closer views of the same in-body heart): WA(the same `Body_Heart`, which moves with the body's scale), same state | -8; never ducked by cues; reading duck 0 (C.6); narration -6 (if ever built) | one double thump per beat at `[FACT: FN-45]` (F-040) | "The model's heart is beating; the pulse light leaves it with each beat." (bio R-13: "the model's heart", never "this person's heart"). The thread of the whole lesson starts at the body and follows the student inside | Not louder than the inside heartbeat; no faster, slower or weaker beat in any state, also after the blockage (F-164 ruling 1; I.2 decision for (c) and (d)). "Monitor only" (C.8) keeps the body's heart beating silently | U2 (proposed) |
| SND-BODY-FLOW | [B] while the body is in view at L0, L1 or L2 (the heart with its vessels stays in the body, D-040) and its pulse light runs | On with the heartbeat (the same three-beat fade-in); off by every fade that leaves the body for the artery, every calm state and every time rest (`monitorLive` false) | bed (pulsed, real time) | The bed-far chain: noise -> LOW-pass 220 Hz, Q 0.9 -> gain, decorrelated stereo (T-009: the chain switches from band-pass to low-pass while it is quiet, and back after the body's flow has faded; the old band-pass 300 Hz, Q 0.6 let a mid hiss through). A continuing floor plus one swell per beat, written with the beat on the REAL-speed beat clock (4 parameter events: two target ramps on the gain and two on the cut-off, so a swell starts from wherever the last one had got to, without a step): the gain rises to its peak and the cut-off opens from 220 to 420 Hz together, then both ebb - a whoosh, not a level step. L0-L1 (the body's arteries, systolic): the swell starts 40 ms after the first sound (`[FACT: FN-V-S2]`, ruled by R-13), rises over 140 ms, falls with a time constant of 120 ms (MEASURED peaks 112-221 ms after the first sound). L2 (the LAD on the heart, coronary): the swell starts 50 ms after the SECOND sound, rises over 170 ms, ebbs with 170 ms, cut-off 200 -> 380 Hz (F-044, F-045, F-204 (13); bio 2026-12-09 2.5; the sim's diastole wave; MEASURED peaks 170-260 ms after the second sound). It never falls to silence: the floor stands for the flow that goes on between beats (veins steady, arteries continuing, `[FACT: FN-V-S2]`). No tone, no pitch movement, no pan | HL, diffuse and narrow (the stereo width of the room tone, not wider): it stands for the whole body, not for one place. The heartbeat is the one thing to turn towards | floor -19, swell peak -9 (10 dB; T-009, was -20 / -16). MEASURED alone: 20 ms peaks -7.9, troughs -22.2, RMS -14.4; above 1 kHz -29.6 dB of its energy (was -12.5). With the cutaway in focus (if SCENES V reuses it): -6 more, so the model's flow leads. Reading duck -6. Narration -9 | continuous, one swell per beat | "With every beat blood is pushed out into the body." Its seen twin is the pulse light (bio R-13: never "glowing pulses of blood"): it leaves the heart with each beat and runs out along the arteries, while streaks move steadily back along the veins (never a glow in veins) (art and sim, on the same clock). A stand-in made by the computer: blood that flows freely makes no sound one could hear (F-166) | Low and warm: a soft whoosh with each beat (D-046 replaced "never a whoosh" for the real-time levels L0-L2; bio 2026-12-09 2.5 allows it there), never a gush, a pump noise or anything above about 500 Hz. No splash or gurgle (A.2 rule 5). It stays the same after the blockage: the body's flow does not stop in a heart attack; the blocked branch is shown, not heard (F-164 spirit; I.2 decision) | U2 (proposed) |

Where the beat sits through the zoom levels (D-040 and ART_BIBLE V.9.4.1: the heart stays in the body; each step a
world fade, the pod still; built as `setLevel(0..4)`, V.12):

| Level | Heartbeat state and place | SND-BODY-FLOW | Bed | Room tone | Fade cue |
|---|---|---|---|---|---|
| L0 body (life size, real time) | BODY at `Body_Heart`, -8, low-pass 300 Hz | on (systolic swell) | off | bright-room colour (T-009: 300 Hz, -13; was 420 Hz, -10) | - |
| L1 chest in situ (2.5x, real time) | BODY at the same `Body_Heart` (it moves with the body's scale) | on (the pulse light still runs) | off | as L0 | SND-MAG-STEP pair 1 (392/330 Hz) |
| L2 the LAD on the in-body heart (5x) | BODY, as L1 | on (T-009: the coronary swell, after the second sound) | off | as L0 | pair 2 (349/294 Hz) |
| L3 the cutaway (40x) | ROOM at the pod's monitor, -8, 280 Hz; moved in the silent gap (SND-HRT-SWITCH) | off, inside the fade (the body is not in view) | off; SND-MDL-FLOW at the cutaway (I.3, its state kept) | as L0 | pair 3 (311/262 Hz) |
| L3W the wall close-up of the section (D-052, 3,000x; W4 age 15 -> 25; a sub-level of L3) | as L3 (ROOM at the monitor; no move, no SND-HRT-SWITCH) | off | off; SND-MDL-FLOW as L3 at `Model_Cutaway` (the close-up stands at the section's slant distance and yaw, 6 degrees lower: no anchor change) | as L3 | pair 4 (277/233 Hz) both ways, with the 6 dB dip of room tone and heartbeat through the fade: the world calls `setLevel(3)` for L3W too; a `setLevel(3)` while level 3 holds is that step (`SUB_LEVEL_STEP`, src/audio/engine.js). The mix does not change |
| L4 inside the LAD, in the pod (cell scale, slow motion) | GAUGE at the pod's monitor (`Pod_Monitor`, or `Cockpit_Monitor` if the pod carries the cockpit's monitor), -4, low-pass 300 Hz, real speed: the two clocks of A.3 hold | off (no beat-synced surge in a slowed view: bio 2026-12-09 2.5) | SND-BED-NEAR at `flow` 1 with `muffle` 1 (the pod's wall), the ride preset (V.3), steady; T-009: the scene stage's low-pass closes to 460 Hz (Q 1.1) at L4 | cockpit colour (350 Hz), -20 | pair 4 (277/233 Hz) |
| Back out (the finish returns to the body) | the reverse | back with the first beat (three-beat fade-in, about 1.7 s) | off | as the level | the pair of the deeper level of the step (one pair per fade, also when a fade skips levels) |

The wall work at the built 20,000x (V4-01 to V4-03, V5-03, V5-04) keeps Scenes 2-3's calls (`enterAudioScene`); the
lesson plays SND-MAG-STEP itself for those fades.

The step from -8 at the body to -4 at the pod's monitor happens in the dark part of a fade, together with every other
change of the mix; DC-SND-26 checks that it is not a jolt (fallback: GAUGE at -6 on the U2 route).

How the body stays on the one clock: the cycle driver of the E-003 heart and the emitter of the pulse light read
`getMonitorReading()` (beat index, time since the first sound as heard, period, `dub`; I.2 and the T-007 audio API).
The squeeze runs from the first sound to the second (F-194); the pulse light leaves the heart during that squeeze
(FN-V-S2, R-13), so the seen pulse light, the felt thump and the heard swell fall together at L0-L1. At L2 (T-009)
the heard swell is the LAD's: it comes after the second thump, while the heart relaxes (F-045; bio 2026-12-09 2.5);
the drawn coronary streaks follow the same diastole wave (`streakWave`, src/sim/body-u02.js). When `monitorLive` is false
the heart and the pulse light freeze in place with the pause mark of UI-44 on or near the body - never a heart drawn as stopped, never a pulse
light that runs on over a silent heartbeat.

### V.3 The ride as a red blood cell

| Id | Scenes; steps | Trigger (start; stop) | Type | How it is made | Where | Level, ducking | Length | Teaches or signals | Comfort | Routes |
|---|---|---|---|---|---|---|---|---|---|---|
| SND-RIDE-BED | [RIDE] every ride segment (D-036: 15-20 s, slow, straight, with the flow), from the start of motion to the pod at rest | The bed-near chain in its ride preset. Two parameters: `flow` (the monitor's flow bar, as always) and the new `ride` 0-1 = how far the pod has matched the stream (0 = the pod held still while the blood passes it; 1 = carried with the blood). `ride` follows the pod's motion profile (ease-in, cruise, ease-out) and is SCHEDULED ONCE at the start of the motion from the same profile function and constants that move the pod (V.3.2), never written per frame. A calm state, a skip or a hidden session cancels it (V.5) | bed | SND-BED-NEAR with `muffle` 1 (cut-off x 0.6: heard through the pod's wall). `ride` closes the cut-off by a further factor 0.8 at `ride` 1 (never below 240 Hz; BUILT: never below 200 Hz - the muffled bed at flow 1 sits at 252 Hz, so 240 would leave the factor almost nothing to do; 202 Hz at `ride` 1, V.12) and lowers the gain by 4 dB at `ride` 1: carried with the blood, little moves past the pod, so the stream sounds closer to still, not faster (`[FACT: FN-V-S3]`, a design reason, not a student statement). The two slow modulators stay (liquid movement, +/-8 % of the cut-off, no rhythm). No per-beat swell: the ride is slowed (A.2 rule 1) and cruises at a constant speed (bio 2026-12-09 2.5, binding: the bed STEADY, only the ride's own S-curve; only the heartbeat keeps the real-speed beat). T-009: at L4 the scene stage's low-pass closes to 460 Hz with Q 1.1 (a little warmth at its corner), a second pole pair over the bed and the beat - dark and liquid, no hiss (above 1 kHz -51.5 dB of the bed's energy, was -35.4); the two noise players' speed drift (V.12) removes the 4 s loop. `lumen` stays 1 in every ride (F-165). Nothing above about 300 Hz, no band-pass, no tone, no high-pass movement | HL (the pod is inside the stream) | waiting in the pod (`ride` 0, `muffle` 1): about -2 (MEASURED -1.5 RMS; the pod's bed carries +5 dB over the muffle's -6 to reach it; T-009: +4.4, because the stage low-pass adds 0.6 dB; MEASURED -1.6 alone); riding (`ride` 1): about -6 (MEASURED -6.0: 4.5 dB under waiting), the calmest bed of the lesson. Reading duck -6; narration -9 | as the ride, 15-20 s | "You are carried with the blood; inside the stream it is calm." Its seen twin is the motion itself: the wall sliding by slowly, the cells around the pod keeping pace | Never louder or brighter with speed; constant during the cruise; no whoosh, no wind, no Doppler, nothing that passes the head (V.3.1) | U2 (proposed) |
| SND-RIDE-START | [RIDE] | The student's press that starts a ride (every step completes by a deliberate action, AGENTS.md); it plays at the press, before the pod begins to move (xr sets the delay, designer wish at least 0.3 s), and again when a ride starts anew after a calm view (V.5) | UI (transition) | A soft release, not a launch: a low settle (noise -> low-pass 280 Hz, A 40 ms, D 300 ms) under ONE soft `bell` note at 294 Hz (A 15 ms, D 350 ms). One pitch only: no rising line, no sweep, no glide, nothing that sounds like thrust or an engine | HL | -8 (the bell; the settle 10 dB under it) | 0.4 s | "We are off: we go with the blood." The press and its sound come before the motion, so the motion never surprises the ear | Distinct from SND-CALM-IN (noise only), SND-UI-DONE (two rising notes), SND-MAG-STEP (pairs) and SND-ROOM-DOCK (two falling notes). Softer than SND-UI-DONE | U2 (proposed) |
| SND-RIDE-STOP | [RIDE] | The pod has come to rest at the end of its ease-out (the profile's own end time, scheduled at the start like the bed). Not played when a ride is cut by a calm view, a skip or a hidden session | UI (transition) | One soft `bell` note at 220 Hz (a fourth under the start), A 15 ms, D 400 ms, with the same low settle 10 dB under it | HL | -9 | 0.45 s | "We have stopped: look." It follows the visible stop; it never announces one | Never a thud, an impact, a brake, a squeal or a hiss of air. Where a ride ends near the clot, the pod stops before it (xr) and nothing sounds like a collision | U2 (proposed) |

#### V.3.1 Sound and vection agree: the rules of the ride

1. One source for both. The pod's motion profile (xr-interaction-engineer's constants in `src/core`) moves the pod
   and, through the same function, schedules the bed's `ride` ramps and the stop cue at the start of the motion. The
   sound cannot run ahead of the picture or lag behind it by more than the output latency (D.4).
2. Sound follows motion, never leads it. The bed starts to change when the pod starts to move and finishes when it is
   at rest. The start cue marks the press, not the motion, and has no movement in it.
3. Moving with the blood is quieter, not louder. As the pod matches the stream the bed falls by 4 dB and closes a
   little; at the end it opens again as the stream passes the resting pod. There is no "wind in the ears": the
   high-frequency rush that makes speed in films is exactly what this design leaves out.
4. Nothing passes the head. No Doppler (no pitch change is written; Web Audio panners have none), no source that
   sweeps past, no pass-by of the wall's features. SND-CELL-PASS is OFF during rides by default: during self-motion a
   sound at the side invites head turns, and the brief's "subtle positional sounds" is not worth that risk before the
   adult test. If DC-SND-23 allows it: at most one every 8 s, forward cone only, its place fixed when it starts.
5. Constant during the cruise: no per-beat swell, no modulation deeper than +/-8 % of the cut-off, no slowly rising
   pitch or level (either is heard as acceleration).
6. A narrowing does not change the ride's sound. If the stream, and so the pod, speeds up through a narrowing, `ride`
   stays 1 and the bed stays as it was (F-165; FN-U-S1: the whole model's sound never changes with the narrowing).
7. The flow never stops under a moving pod. A stream that falls silent while the pod still drifts contradicts the
   eye. The fall of S3-05 (SND-S3-OCCLUDE) plays only with the pod at rest, from the student's press, as now.

#### V.3.2 Timing of one ride (illustrative; the profile is xr's)

| Time | Picture | Sound |
|---|---|---|
| press | the start target is pressed | SND-RIDE-START; SND-UI-PRESS is not played in its place |
| press + delay | the pod begins to move (ease-in) | `ride` 0 -> 1 along the ease-in curve: the bed settles 4 dB lower and a little closer |
| cruise | slow, straight, constant drift; wall sliding by | steady; heartbeat at the pod's monitor at real speed (GAUGE); room tone -20 |
| ease-out | the pod slows | `ride` 1 -> 0 along the ease-out: the bed opens again as the blood passes the resting pod |
| at rest | the pod is still | SND-RIDE-STOP; then the step's own cues |

The bed's ramps are written as linear segments that approximate the profile (at most four per ease, so at most about
16 events for the whole ride, written in one frame at the start, inside the 64-event budget of D.3). BUILT: 32 events
(four segments per ease on the cut-off and the gain, the two modulator depths at the ends of each ease, one hold per
parameter), written once at the press; with a beat in the same frame the most measured was 51 of 64.

#### V.3.3 The rides the lesson may have (SCENES V decides which)

| Ride (provisional) | `flow` | SND-RIDE-BED | Heartbeat | Notes |
|---|---|---|---|---|
| Healthy coronary artery | 1 | -2 -> -6 -> -2 | GAUGE | The calm reference |
| Narrowed artery (deposit in the wall) - NOT ON ROUTE V (bio R-13; SCENES V.5: no ride shows a narrowing, bio V-10) | 1 (`lumen` 1) | the same | GAUGE | Nothing changes in the sound: the narrowing is seen, not heard (F-165) |
| Towards the clot - NOT ON ROUTE V (bio R-13, V-10: no ride shows a clot or a blockage) | 1 during the whole ride; the pod stops before the clot | the same; SND-RIDE-STOP at rest | GAUGE; ALONE after the fall | The fall and the quiet of S3-05 come after the stop, by the student's press (rule 7). Never a ride into a closing channel |
| Through the reopened artery - NOT ON ROUTE V in this form (bio R-13; SCENES V.5's ride 3 runs downstream of the stent with no stent, deposit or clot in view: the first row's sound) | 1, after SND-S4-RETURN has played | the same, no pad | BACK (B.2) | The warm pad plays once and never during motion: the relief belongs to the student's own reopening press, the ride stays plain |

Route V has three rides (SCENES V.5): ride 1 (V3-02, the healthy LAD at 15), ride 2 (V5-02, the LAD at 65 upstream of
the deposit, the wall unbroken), ride 3 (V6-03, downstream of the stent). All three sound as the first row.

### V.4 The bright room tone, and a silent logo

| Id | Scenes; steps | Trigger (start; stop) | Type | How it is made | Where | Level, ducking | Length | Teaches or signals | Comfort | Routes |
|---|---|---|---|---|---|---|---|---|---|---|
| SND-AMB-ROOM, bright-room colour (state of an existing id; the model-room colour of I.4 reused, no new id) | [B] whenever the student is in the room with the body | Session start in the room; every return to the room | bed | The existing room tone with its low-pass at 420 Hz (the model-room colour of I.4; T-009: 300 Hz on route V, `V_ROOM_LP`, calmer and darker); no window air on the U2 route (SND-ROOM-AIR is retired there: the far chain carries the body's flow, and a minimal room has no window to hear) | HL, decorrelated | -10; calm states -10 (T-009: -13 on route V, `ROOM_DB.bodyRoom`, so the body's whoosh is heard over the room; calm states stay -10, C.9) | continuous | "A quiet, open room, and the sound is on." The life of the room is the body: its heartbeat and its flow | A visually bright room does not get a bright sound: brightness in sound is high-frequency energy, which leaks to the neighbours (C.4) and tires the ear. No shimmer, no air, no music, no chime | U2 (proposed) |

The school logo (on the far wall and as the badge on the pod frame, D-036) has no sound: no jingle, no sonic logo, no
cue when it comes into view. The room with the body sums to about -6 relative to REF (room tone -10, body flow floor
-20 with its swell, heartbeat -8; estimate; MEASURED after T-009: -7.7 RMS with the room at -13 and the flow at
-19 / -9), quieter than the inside bed, for a lesson whose headset part is now
12-15 minutes. In a calm state only the room tone remains, at -10, and must be audible (C.9 condition; DC-SND-25).

### V.5 What the calm view (and every calm state of C.9) does to each new sound, mid-ride included

| Sound | In a calm state | On "continue" (SND-CALM-OUT) |
|---|---|---|
| SND-AMB-ROOM (bright-room colour) | stays at -10: the only sustained sound | unchanged |
| SND-HRT-BODY | silent within 0.3 s in the same fade as everything else; the heart and the pulse light frozen with the pause mark (UI-44 analogue), never drawn as stopped; after the blockage the calm panel carries CALM.pan.3 or its body form (SCRIPT, with the lesson-designer) | three-beat fade-in at the rest rate |
| SND-BODY-FLOW | silent within 0.3 s (scene stage) | back over 1.0 s; the swell returns with the first beat |
| SND-RIDE-BED, calm view MID-RIDE | AGENTS.md: the Calm view stops all motion in every scene. The pod's stop and the bed's silence happen together, within 0.3 s, with the glass turning opaque: the scheduled `ride` ramps are cancelled and held (`holdParam`), the scene stage closes. Nothing of the stream is heard over a still view. SND-CALM-IN plays; SND-RIDE-STOP does not (the stop is the calm view's, not an arrival). Heartbeat silent, monitor PAUSED, room tone -10 in the cockpit colour | Whichever xr rules - (a) the ride resumes from where the pod stopped, or (b) the ride starts again from its start (UI-22: a cut animation plays again from its start) - the pod never resumes at cruise speed: it starts with its ease-in, SND-RIDE-START plays as it starts, and the bed follows the ease-in from `ride` 0 (the step's steady state fades in over 1.0 s first, while the glass clears, with the pod at rest). Designer default until xr rules: (b), the same as every other cut animation. RULED by xr (UI-146): the pod is put back at the still START under the complete glass and nothing moves until a new press; BUILT so (the bed goes back to `ride` 0 while the stage is closed; a new `startRide()` plays SND-RIDE-START and follows the ease-in from 0). Every session state but running cancels a ride the same way: calm view, menu, system menu, "welcome back", hidden |
| SND-RIDE-START / SND-RIDE-STOP | do not fire in a calm state; a stop that falls due during the calm state is dropped | as above |
| SND-MAG-STEP and the beat's move in a zoom fade | a fade is not started while calm; a calm state entered during a fade lets the fade finish behind the opaque glass without its arrival pair (as I.8 for the dock) | the destination's state fades in over 1.0 s |

Not a calm state, for completeness: "Skip step" during a ride ends it by a world fade (xr): the bed follows the fade
(0.5 s), SND-UI-SKIP plays, SND-RIDE-STOP does not. A hidden session (SND-SYS-OFF) during a ride: on "welcome back"
the step starts again from its beginning (F.3, SND-SYS-RESUME), so the ride waits for its start press again.

### V.6 Update 01 cues on the Update 02 route

Ids are never deleted (B.0). "Not on U2" means the Update 02 route does not call the cue; the Update 01 route
(`?preview=1&u01=1`) keeps part I as built. The default follows D-036 (12-15 minutes, fewer presses, the body replaces
the table of models); SCENES part V can bring any of them back, and then the row of part I applies unchanged.

| Id (part I) | On U2 | Why |
|---|---|---|
| SND-ROOM-AIR | not on U2 | The far chain carries SND-BODY-FLOW; the minimal room has no window (V.4) |
| SND-ROOM-DOCK, SND-ROOM-UNDOCK | not on U2 by default | The way into the artery is the zoom (SND-MAG-STEP per fade, V.2), the way back the same pairs reversed. If SCENES V keeps a room <-> pod fade without a zoom, these two are its cues |
| SND-BUILD-PLACE, SND-BUILD-NOTYET | not on U2 by default | The build game does not fit 12-15 minutes (designer's reading of D-036; SCENES V decides) |
| SND-LENS-OPEN, SND-LENS-CLOSE | only if SCENES V keeps the magnifier | - |
| SND-HRT-EFFORT | only if SCENES V keeps the stairs; then the body's heart rises with the hearts and the monitor (one clock, F-188) | - |
| SND-HRT-STAND | only if SCENES V shows the two-heart comparison; one heart heard at a time (I.2), so the body's beat moves to the selected stand for that view and back after it | - |
| SND-MDL-FLOW, SND-MDL-BLOCK, SND-MDL-RETURN | only where SCENES V reuses the cutaway; SND-BODY-FLOW then sits 6 dB lower (V.2) | - |
| SND-HRT-SWITCH | on U2 | It moves the beat between chest, heart view, pod monitor (and stands) in the silent gap |
| SND-AMB-ROOM, model-room colour | on U2, as the bright-room colour | V.4 |
| SND-S5-ORDER | retired since part I | - |

Every cue of parts B (Scenes 0-5) keeps its id and its row; which of them the U2 route reaches is SCENES V's step
table. The three designed silences (time stopped, the blocked artery, the end), SND-S3-OCCLUDE and SND-S4-RETURN are
the design's core and are asked to stay (V.10).

### V.7 Budget and levels

| Quantity | Update 01 (built) | Update 02 (design) |
|---|---|---|
| Nodes (D.2) | 88: 79 + 2 `PannerNode` + 7 `StereoPannerNode` | 88, unchanged (V.1); cut steps 88 / 88 / 76 / 76 / 72 / 68 / 66 unchanged |
| `PannerNode` | 2 (heartbeat, tool loop) | 2: the heartbeat at the chest, the heart view or the pod's monitor; the tool loop for the cutaway if kept |
| Sounding at once, design cap (C.5) | 8 | 8. Room: room tone, body flow, heartbeat (+ cutaway flow if kept) + at most 2 world + 2 UI; typical 3-4. Ride: room tone, ride bed, heartbeat + 1 UI; typical 3-4 |
| Parameter events | beat 16 per beat; at most 64 per frame | room: beat 16 + body swell 3 = 19 per beat (about 22 per second at 70 per minute); ride: about 16 events once at the start, 0 per frame during the cruise; worst frame estimate: beat 16 + swell 3 + switch 3 + a one-shot 12 = 34, under 64 |
| Per-frame main thread | listener writes while a 3D source sounds; < 0.1 ms (hypothesis) | the same; the body's heart does not move; in a ride the pod's monitor moves with the listener (positions read into scratch vectors); nothing allocated |
| Audio files | 0 | 0 |
| The loudest designed moment | SND-S4-RETURN +3 | unchanged; every new sound below REF (highest: the waiting ride bed about -2, SND-RIDE-START -8) |

What the cut order (D.6) does to the new sounds: step 1 - the body's beat is placed by stereo pan and distance gain
(the body stands ahead, so almost nothing is lost); step 2 - fewer pool voices; step 4 - the ride bed loses its liquid
movement and becomes a plain steady wash (still true); step 5 - the warm pad goes, as before; step 6 - the far chain
goes, and with it SND-BODY-FLOW (the pulse light remains its twin). Nothing a student must know is lost.

Classroom (C.4): every new sustained sound sits at 60-500 Hz; the two new one-shots are single soft notes started by
the student's press. Fifteen headsets in the body room give one heartbeat patter each, as before.

### V.8 Honesty, teacher guide, fact needs

Every sound is made by the computer: the honesty note of A.3 (`[FACT: F-166, wording per FACTS]`) covers the 5 new ids
(H.4 row added). No recorded heartbeat, body, blood, water or room sound.

Where the honesty line lives on the U2 route: until now it stood on the simplification pages of the medic's log
(S5-04, A.3 table). RULED (bio R-13, FN-V-S4): on route V it is SCRIPT V.note.10 «Бүх дууг компьютер үүсгэсэн.»,
shown in the body view on EVERY route (main, short, demo); LOG.simp.11 stays optional; it stays in the teacher guide
(the lesson-designer's to place; nothing in `src/audio` carries text).

Sentences of the sound-designer for the teacher guide's sound paragraph (about the lesson; English intent; they pass
biomedical review like every text; the Mongolian is SCRIPT's):

- "The heartbeat comes from the model's heart in the see-through body so that you can find it. Standing two metres
  from a person you would normally not hear the heart; a doctor listens with a stethoscope on the chest. It is the
  same computer-made beat as the monitor's." (wording per bio R-13)
- "The soft swell with each beat goes with the light that shows the pulse: with each beat the heart pushes blood into
  the arteries, and the blood itself flows all the time. Freely flowing blood makes no sound you could hear; the sound
  is the picture made audible." (bio R-13's sentence)
- "In the ride you are carried with the blood, so little rushes past you: the ride is quiet on purpose. A real red
  blood cell has no ears; every sound in the lesson is made by the computer." (approved by R-13 for the teacher guide)

Never said, added to A.3's list: "this is the sound of the body's blood" or "of the blood rushing"; "this is what a
red blood cell hears"; that a heart can be heard across a room; that the ride's sound shows how fast blood flows; that
the body's flow "stops" in a heart attack.

Fact needs raised by part V (for the biomedical-content-expert; SCENES V may renumber them). ALL RULED by bio round 2
R-13 (F-162, F-166 round-2 clauses): S1 yes, as "the model's heart" on FN-U-S3's conditions; S2 confirmed (start
shortly after the first sound, after the brief contraction with closed valves; falls after the second; the floor never
silent; the seen twin is the pulse light); S3 a design choice consistent with F-208, no student text, the strip carries
the slowed time and NOTE.note.25; S4 V.note.10 on every route, the "no ears" sentence approved. The table keeps the
questions as asked:

| Need | Question | Default until ruled |
|---|---|---|
| FN-V-S1 | May the double beat sound at the chest of the transparent standing body (the reasoning of FN-U-S3, F-162: the beat clock made audible, placed where the beating heart is drawn)? Conditions as FN-U-S3: one identical sound in every state, never weaker after the blockage, never "the sound of the muscle"; plus the teacher-guide sentence that no one hears a heart from two metres | Yes, as designed (FN-U-S3 already allows it for a beating heart model); if no: the beat at the seat's or pod's monitor and the body's heart beats silently in step |
| FN-V-S2 | Timing of the whole-body swell and of the drawn pulses: blood is pushed into the large arteries while the ventricles squeeze, from the first heart sound to the second (F-162, F-194), and flow continues between beats in the arteries (a continuing floor) and in the veins (steady). The coronary artery stays the exception, its flow mainly after the second sound (F-045), and keeps SND-BED-FAR's rule inside. Confirm the start (about 40 ms after the first sound) and that the floor never reaches silence | As designed; if the start differs, only the offset changes |
| FN-V-S3 | Design reason, not a student statement: a cell carried by the blood moves with the plasma around it, so little flows past it (the ride bed is quieter while riding). Does anything in it mislead (red cells tumble and deform in sheared flow, F-005, F-006, and the speed differs across the channel, F-049)? Is a strip note needed for the ride's slowed time (the FN-05 analogue: the heartbeat at real speed, the ride slowed)? | As designed; time field of the label strip says slow motion, as in Scene 1 |
| FN-V-S4 | Where the F-166 honesty line is shown on the U2 route if the log is shortened; whether a "red blood cell has no ears" sentence is acceptable in the teacher guide | The line stays on whatever closing page SCENES V keeps; the sentence is a proposal |

### V.9 Device checks to queue (proposals; the main session numbers them; all unverified)

| Id | Setup | What to do | What to listen or look for; pass | Report back | Needs |
|---|---|---|---|---|---|
| DC-SND-22 | The room with the body, classroom volume step (DC-SND-03), seated | Sit 3 minutes. Eyes closed, point at the heartbeat. Then watch the heart and the pulse light for ten beats | Do you point at the chest of the body? Does the swell come with the pulse light leaving the heart and the thump, not after it? Is the body's flow heard as calm - not breathing, wind, a whoosh or a pump? Anything alarming, or tiring after 3 minutes? Pass: pointing right, swell with the pulse, nothing alarming or tiring | a line per item | engine (Wave B); body; pulses on the clock |
| DC-SND-23 (inside the adult ride test of D-036, before any student) | Two rides of the same segment, one with sound, one muted, the order alternated between testers | Ride; after each ride rate comfort (the ride test's own scale); then ask "Did the sound make the ride feel faster, slower or the same as what you saw?", "Any whoosh or wind?", "Were the start and the stop sounds soft or surprising?" | Pass: nobody answers "faster"; comfort with sound not worse than muted; no whoosh or wind named; start and stop called soft. If "faster": the ride bed's cut-off factor 0.8 -> 0.65 and SND-CELL-PASS stays off. Only then ask whether a soft cell sound near the pod would be welcome (V.3.1 item 4) | ratings per ride; one line per question | engine; pod; the ride profile of xr |
| DC-SND-24 (with DC-SND-14) | A ride, mid-cruise | Press a thumb button; wait 10 s; aim at "continue" | Do motion and sound stop together within about a second? Is anything of the stream heard over the still view? On "continue": does the sound start with the motion, never before it and never as a burst? Pass: yes, no, yes | yes / no each | engine; pod; calm view |
| DC-SND-25 (extends DC-SND-04, DC-SND-19) | The bright room, the calm view in it, then a headset on a desk at 1 m | 1 minute in the room, then the calm view for 30 s; then the desk test | Is the calm view quiet but not a dead headset (room tone audible)? Any shimmer, hiss or ringing in the room? At 1 m from a lying headset: nothing heard? | a line per item | engine; room |
| DC-SND-26 | The zoom body -> heart -> artery and, if SCENES V has it, back | Watch and listen through every fade | Does the beat move without a click or a glide? Does any fade sound like flying or falling? Is the step from the room's beat (-8) to the pod's monitor (-4) a jolt (if yes: GAUGE -6 on U2)? | a line per item | engine; zoom fades |
| DC-SND-27 (with DC-SND-06, DC-SND-13, DC-SND-21) | `?fps=1`: the body room with the pulse light and the heartbeat; a ride | DC-SND-06's three runs in each state; keep both in the heat run | Crackle? DC-SND-06's pass line | the `fps` reports; crackle yes / no | engine; room; ride |
| DC-SND-28 (= DC-064; T-009) | Quest 3S built-in speakers at the classroom volume step; route V body room, L2, the pod, one ride | 1 minute at L0, 30 s at L2, 1 minute waiting in the pod, one ride | Is the body's whoosh heard over the room, with each beat, without sounding like a pump? At L2 does the swell come AFTER the second thump? Is the pod dark, warm and steady (no hiss, no audible repeat, no pulse in the ride)? Is the low heartbeat still a clear double beat on the speakers? Any click when the flow starts or stops at a fade? | yes / no each + a note | engine; route V |

Desktop check proposed to qa-verifier:

| Id | Check | Pass |
|---|---|---|
| QA-SND-8 | `?dev=u02-audio&selftest=1` (BUILT, src/dev/scene-u02-audio.js; 35/35 PASS on 2026-12-08, V.12): node count before and after; events per frame; the body swell against the beat in an offline render; a scripted ride (start, cruise, stop) with a calm view mid-cruise and the restart; the zoom fades; offline levels of the 5 ids and the room sum; the U2 route driver | 88 nodes both times, 0 created; at most 64 events per frame; every swell peak between the first and the second sound and the floor never 0; 0 bed events per frame during the cruise; the riding bed at least 3 dB under the waiting bed and never above REF; bed cut-off at most 300 Hz throughout the ride; calm mid-ride: scene stage 0 within 0.3 s and no SND-RIDE-STOP; on return the bed rises only with the ease-in; levels within 1 dB of V.2 to V.4; no id marked "not on U2" in V.6 played on the U2 route unless SCENES V names it |

### V.10 Asks of other owners (no edit made to their files)

- lesson-designer (SCENES V): step ids for `B` and `RIDE`; which Update 01 moments stay (stairs, cutaway, two hearts,
  magnifier, build game, dock fade: V.6); how many rides, where, and the press that starts each; when the body first
  appears (the heartbeat goes LIVE then; the fit check and calm rehearsal stay silent); whether the zoom returns to
  the body; where the honesty line of F-166 lives if the log is shortened (FN-V-S4); please keep the three silences,
  SND-S3-OCCLUDE and SND-S4-RETURN as the emotional spine (silence, then relief by the student's own hands).
- xr-interaction-engineer (UI_RULES ride limits): export the ride's motion profile (delay after the press, ease-in,
  cruise speed, ease-out) as constants and one function in `src/core`, so the audio schedules from the same curve;
  whether the rig or the world moves; Calm view mid-ride: resume from the stop or restart (V.5; designer default:
  restart), and the time the pod takes to stop (the bed falls in 0.3 s; the picture's stop should not be slower than
  the glass fade); the pod's monitor place (`Pod_Monitor`, or `Cockpit_Monitor` on the pod frame); the dark windows
  of the zoom fades; the pod stops before a clot; SND-CELL-PASS stays off in rides until DC-SND-23.
- hemodynamics-sim-engineer: the pulse light leaves the heart during the squeeze on the beat clock
  (`getMonitorReading()`: `sinceBeat` 0 to `dub`), veins steady (FN-V-S2); a constant cruise speed in a ride; the
  displayed flow value for `flow` in the rides.
- cell-lookdev-artist: names `Body_Heart` (chest anchor) and the other `Body_*`, `Pod_*` objects; the pause mark on or
  near the body while `monitorLive` is false (never a stopped heart, never a pulse light running on).
- quest-render-engineer: no change to the audio limits of PERF_BUDGET (88 / 2 / 8 / 0 bytes); DC-SND-27 measures the
  body room and the ride.
- biomedical-content-expert: FN-V-S1 to FN-V-S4; the three teacher-guide sentences of V.8.
- qa-verifier: QA-SND-8.
- main session: queue DC-SND-22 to DC-SND-27 in `DEVICE_CHECKS.md` by pointing at V.9; DC-SND-23 belongs to the adult
  ride test of D-036 and must pass before students ride.

Engine changes this part needs in Wave B (sound-designer's own files; listed so other owners know the calls): a heart
place `body` (anchor `Body_Heart`, and the heart-view anchor) with state BODY; SND-BODY-FLOW as a far-chain preset
whose swell is written with the beat after the first sound (3 events); the bed parameter `ride` and a
`startRideAudio(profile)` / `stopRideAudio()` pair that schedules the bed and the stop cue from the profile and is
cancelled by every calm state, skip and hide; SND-RIDE-START and SND-RIDE-STOP on the UI pool; the U2 room
(`enterAudioRoom` with the air off and the body flow on); the zoom's SND-MAG-STEP pairs in both directions. No new node.

### V.11 Count

5 new ids, 81 in all (76 + 5); none removed. By type: loop 1 (SND-HRT-BODY, a place and state of the heartbeat); bed
2 (SND-BODY-FLOW, SND-RIDE-BED); UI transitions 2 (SND-RIDE-START, SND-RIDE-STOP). Reused with a new use: SND-AMB-ROOM
(the bright-room colour = the model-room colour), SND-MAG-STEP (the zoom fades), SND-HRT-SWITCH (the beat's moves).
Not on the U2 route by default (V.6): SND-ROOM-AIR, SND-ROOM-DOCK, SND-ROOM-UNDOCK, SND-BUILD-PLACE, SND-BUILD-NOTYET;
only if SCENES V keeps their moment: SND-LENS-OPEN, SND-LENS-CLOSE, SND-HRT-EFFORT, SND-HRT-STAND, SND-MDL-FLOW,
SND-MDL-BLOCK, SND-MDL-RETURN. Voices sounding: cap 8, unchanged. Nodes: 88, unchanged. Panners: 2, unchanged.

### V.12 Build notes (T-008 Wave B, 2026-12-08)

What exists: the 5 ids of V.11 in `src/audio/{mix,cues,core,engine,offline}.js`, no new node, panner or voice (88 /
2 / 8; 0 nodes created after the build); the API is `docs/agent/tasks/T-008-api-audio.md`; the dev scene
`?dev=u02-audio` (`src/dev/scene-u02-audio.js`) with QA-SND-8 (`selftest=1`) and the offline renders (`measureU02`).

| Id | Built as |
|---|---|
| SND-HRT-BODY | Heartbeat state BODY (-8, chest 300 Hz, place `body` = `setBodyAnchor(Body_Heart)`), at levels L0-L2 (`setLevel`); the stand's distance compensation of I.2, taken before the beat starts (so the three-beat fade-in rises to the right level) and followed when the anchor moves by more than about 0.5 dB (no event per frame) |
| SND-BODY-FLOW | The far chain at band-pass 300 Hz, Q 0.6 while the body is in view (L0-L2) and the heartbeat is not OFF; 3 events per beat written with the beat (from the floor the last swell settled to, so the three-beat fade-in has no step); off by `setLevel(3 or 4)`, every scene change, every calm state and rest; the far chain's own filter back after the fade. Superseded by the T-009 rebuild below |
| SND-RIDE-BED | The bed near in the pod (`setLevel(4)`: `flow` 1, `muffle` 1, +5 dB pod level); `startRide(profile)` writes the whole `ride` 0 -> 1 -> 0 schedule once (32 events: four linear segments per ease on the cut-off and the gain, the two modulator depths at the ends of the eases); a change of the bed's base during a ride re-writes the rest of the schedule from now instead of cancelling it (0 such re-writes in QA-SND-8) |
| SND-RIDE-START | UI pool, `noCalm`: bell 294 Hz (A 15, D 350 ms) at -8 with a low-pass 280 Hz settle about 10 dB under; played by `startRide()` at the press |
| SND-RIDE-STOP | UI pool, `noCalm`: bell 220 Hz (A 15, D 400 ms) at -9 with the same settle; played by the core when the profile's ease-out has ended (frame-accurate); never after a calm view, a hide, a skip or a level change |

The ride's motion profile (V.3.1 rule 1). The lesson passes to `startRide(profile, speedFactor)` the SAME object that
moves `Ride_Root`: xr's `computeRideProfile()` (`cueS`, `rampS`, `cruiseS`, `lengthS`, `shape`) or the sim's
`createRideProfile()` (`seconds`, `rampSeconds`, `cruiseSeconds`), and optionally the function that moves it (the
sim's `rideSpeedFactor(tau, p)`), which the engine then samples at its breakpoints, so picture and sound come from
one function. Both shapes are read (checked in QA-SND-8 with literals of each shape; those files were in progress and
are not imported). Omitted, the engine uses `RIDE_PLAN` (src/audio/mix.js), the UI_RULES planning profile: 1.2 s from
the press to the motion (UI-145: 1.0-1.5), a 3 s smoothstep ease-in, a 12 s cruise, a 3 s smoothstep ease-out
(UI-143, UI-144: 18 s); the field names and aliases are listed there.

Calm, skip, hide mid-ride (V.5, ruled by xr UI-146): every session state but running cancels the ride (the bed's
schedule runs on under the closing glass for 0.3 s, is cut there and goes back to `ride` 0 over 0.3 s; no
SND-RIDE-STOP); "continue" brings the waiting bed back with the stage over 1.0 s and nothing moves; a new press
(`startRide`) plays SND-RIDE-START and follows the ease-in from 0. `stopRide()` (skip) returns the bed to waiting over
0.5 s, no stop cue; the lesson plays SND-UI-SKIP. A press while a ride runs, in a calm state or outside L4 is refused.

Built deviations from the design: (1) the ride bed's cut-off floor 200 Hz, not 240 (V.3 row); (2) 32 events for a
ride's schedule, not 16 (V.3.2); (3) SND-RIDE-START / -STOP at their design levels with no bell-wave offset: with +1
they read 0.1 / 0.4 dB next to SND-UI-RETRY in the offline measure, about 3 dB over their design offsets (a long bell
holds more of its peak in the loudest 100 ms than RETRY's short blips); without it they sit 2.3 / 2.7 dB under
SND-UI-DONE as V.3 asks; (4) the heart at L3 (the cutaway) is ROOM at the pod's monitor (the design had no L3; D-040
added the levels).

Measured 2026-12-08 (offline, headless Chrome, 48 kHz, cut 0; `?dev=u02-audio`). Levels in dB relative to REF:

| What | Measured | Design |
|---|---|---|
| SND-BODY-FLOW floor (between swells, power mean, beats 4-7) | -20.0 RMS | -20 |
| SND-BODY-FLOW swell peak (40 ms) | -16.1 (swell 3.9 dB) | -16 (4 dB) |
| SND-BODY-FLOW quietest 20 ms after the fade-in | -21.7 (never silent) | floor never 0 |
| Swell peak after the first sound, per beat | 141-207 ms (offline); 155-168 ms (realtime, frame-quantised) | between the sounds (0-320 ms) |
| SND-HRT-BODY (loudest 100 ms) | -13.0 | = ROOM (-13.0), both -8 |
| SND-RIDE-BED waiting / riding / after the stop | -1.5 / -6.0 / -1.6 RMS; riding 4.5 dB under waiting; drift over the cruise 0.0 dB | -2 / -6; at least 3 dB under; constant |
| SND-RIDE-START / -STOP (loudest 100 ms) next to SND-UI-RETRY -9.7, SND-UI-DONE -8.3 | -10.6 / -11.0 | -8 / -9; softer than DONE |
| Bright-room tone alone / the room with the body (tone, flow, beat) / calm view in it | -9.5 / -7.8 RMS (-6.1 loudest 100 ms) / -9.5 (the tone only) | -10 / about -6 (estimate) / -10 |
| Sample peaks | -21.9 dBFS at the loudest (the waiting bed) | <= -14 dBFS |

QA-SND-8 (`bash tools/shot.sh --timeout 300000 xr dev=u02-audio selftest=1`, realtime): 35/35 PASS - the room before
the body (no beat, no body flow, no air, cutaway silent, 420 Hz); body LIVE (BODY at the body, far chain 300 Hz / Q
0.6, swells with the beats, compensation 1.6 at 2.1 m); every swell peak between the two sounds; the floor never 0;
L0 -> L1 -> L2 (one MAG-STEP pair per fade, the beat stays at the body); L3 (ROOM at the monitor, body flow out, far
filter back at 450 Hz, cutaway flowing); L4 (GAUGE, muffled bed at 252 Hz, room 350 Hz, -20 space); the ride
(START at the press, a second press refused, ease-in on the S-curve, cruise at -4 dB and x 0.8 = 202 Hz, constant,
0 re-writes, at most 22 events per frame while cruising = the beat only, STOP once at the end, bed back to waiting,
cut-off never above 300 Hz, 32 events for the schedule); ride 2 from a profile in xr's shape, ride 3 from one in the
sim's shape with its speed-factor function (sampled for the schedule); calm mid-cruise (stage 0 within 0.35 s,
cancelled, no stop cue, bed back to waiting under the glass, a press refused, continue: no motion, restart from the
ease-in with START);
skip (no stop cue); hidden mid-ride (suspended, cancelled); L4 -> L0 (one pair, body back, bright tone); a press
outside the pod refused; calm in the body room (only the room tone, bright colour kept); events per frame max 51 of
64; 88 nodes before and after, 0 created; voices max 4 of 8.

Unchanged elsewhere: the T-006 selftest (`?dev=audio&selftest=1`) 37/37 (events max 53) and QA-SND-7
(`?dev=u01-audio&selftest=1`) 27/27 (events max 48) on the same build; all 288 T-006 and 320 Update 01 offline figures
are identical to a run of the same scenes on HEAD without this build. Every sound remains unverified by ear: DC-SND-22 to DC-SND-27 (V.9) wait for the headset;
DC-SND-23 belongs to the adult ride test DC-UI-30 and must pass before students ride.

#### T-009 rebuild (2026-12-09, D-046; built 2439021)

Same ids, same graph: 88 nodes, 2 `PannerNode`, 7 `StereoPannerNode`, no node after the build. Constants in
`src/audio/mix.js` (`BEAT_RECIPE`, `BODY_FLOW`, `CORO_FLOW`, `POD_STAGE`, `DRIFT`, `V_ROOM_LP`, `ROOM_DB.bodyRoom`,
`RIDE.podDb`, `CAL.bodyFlowDb`); the beat-locked swell is written in `writeBeat` on the beat clock (`BEAT_RATE_PER_MIN`,
real speed), never on the ride's time factor.

| Id | Built as (T-009) |
|---|---|
| SND-BODY-FLOW | The far chain switched to a low-pass (220 Hz, Q 0.9) while it carries the body (set while quiet; back to its band-pass one fade after the flow is off, in `pump`). Per beat 4 events: `setTargetAtTime` on the gain (to the peak, time constant attack / 3; then to the floor with `tau`) and the same on the cut-off (220 -> 420 Hz). L0-L1 `BODY_FLOW` (from 40 ms after S1, attack 140 ms, tau 120 ms); L2 `CORO_FLOW` (from 50 ms after S2, attack 170 ms, tau 170 ms, 200 -> 380 Hz). Floor -19, peak -9. Off at L3 and L4 |
| SND-RIDE-BED | Unchanged schedule; `RIDE.podDb` 4.4; the scene stage's low-pass (`POD_STAGE`: 460 Hz, Q 1.1; 18 kHz with Q 1.1 elsewhere) ramps with every `writeRoom` (`setLevel`) to 460 Hz at L4 and back to 18 kHz elsewhere; it also covers the beat at L4 and the WORLD bus, never the UI bus |
| SND-AMB-ROOM (route V) | 300 Hz, -13 in the room on route V (L0-L3); the pod -20 at 350 Hz as before; calm states -10 |
| SND-HRT-* (every route) | `BEAT_RECIPE` of B.2 (T-009); RMS unchanged by the part trims |
| Noise source (D.1) | The two players' `playbackRate` drifts by up to +/-4 % around 1 and 0.917 (a new target every 1.3 s, time constant 0.8 s; 2 events). The 4 s table no longer repeats sample for sample (correlation at 4.0 s: 0.96-1.00 before, -0.02 to 0.00 after); the spectrum shift (at most 0.7 semitone of noise) is not heard as pitch |

Events: 26 per beat with the body's swell (was 25), plus 2 every 1.3 s for the drift. Bytes: the student main chunk
1,022,119 -> 1,020,018 B (gzip 284,839 -> 284,232): the sound code costs about 700 B; `getAudioStats()` moved into
`src/audio/stats.js` (dev chunks only, registered by `offline.js`, same fields) saves about 2,900 B.

QA-SND-8 checks that encode the old design and must change (qa-verifier; `src/dev/scene-u02-audio.js`): "far chain
(300 Hz, Q 0.6)" -> a low-pass, Q 0.9, cut-off between 200 and 420 Hz; "every swell peak between the two sounds (0-320
ms)" over L0-L2 -> L0-L1 only, and at L2 every peak after the second sound; "bright-room tone 420 Hz" (`roomLp > 400`)
-> 300 Hz on route V. The `measureU02` body-flow figures of the table above are superseded by C.2's T-009 table. Not
re-run in this rebuild: the T-006 and Update 01 selftests (their heartbeat levels should hold: the beat's RMS is
unchanged) - a re-run is asked of qa-verifier. Every sound of the rebuild is unverified by ear: DC-064 (= DC-SND-28).

### V.13 T-009 V3.1: the approach, the hold lever, the tools on the lever (2026-12-10)

Why: the V3.1 lesson (ebdfc1f; `docs/lesson/EXPERIENCE-V3.md` part 3 "sound-designer" and part 7) moves the world
(the eased approach body <-> heart, D-047) and runs the story under a HOLD lever (W4 the decades, W5 the clot, W7 wire,
balloon, stent; `src/core/hold-lever.js`). Two new ids and six reused ones give those moments sound. Everything is
synthesised in code (no file, no sample, no licence beyond the project's own code); same graph: 88 nodes, 2
`PannerNode`, 7 `StereoPannerNode`, 0 nodes after the build, voices at most 8.

Where the code lives (byte rule of T-009: main chunk about +0): the behaviour is `src/audio/u02-sound.js`, imported only
by `src/scenes/u02-lesson.js` (the `boot-u02` chunk). The main chunk carries only a hook: the core's `claim(kind, type,
hz, q)` (the tool chain for a new kind; `stopTool` then ends it like a tool, so every calm state, level and scene
change ends it), `curve(param, delay, ts, vs, n)` (one write of n linear segments, events counted in the frame budget)
and the engine's `withAudioCore(fn)`; `stopTool(rel)` releases any claimed kind, and with `rel` keeps the pitch (a
released hold keeps what was reached).

How the lesson drives it: `createU02Sound({ world, lever, story, anchor, deflateS })` in `u02-lesson.js`. The stage's
`{type:'approach', what:'start', from, to}` (the lesson wraps `stage.emit` once) gives SND-APPROACH; the schedule is
written ONE frame later, so the glide's own level change (`setLevel`, one SND-MAG-STEP pair) and the approach do not
share a frame's 64 events. The lever is POLLED each frame before `world.update` (`lever.running`, `lever.symbol`;
`running` is true only before the lever's own update): start on the first held frame, stop on the first frame not
held - a release, a stop at the end of a stretch, a calm view, a hidden headset, tap mode's second press all look the
same. Each hold reads its own timeline (`story.age.hold`, `story.clotHold.hold`, `story.tools.hold`: value, stops,
seconds, stretch), so the sound follows the progress the picture shows. No allocation per frame (module scratch;
named functions for the core).

| Id | Trigger (event) | Built as | Level (dB rel. REF) | Source / licence |
|---|---|---|---|---|
| SND-APPROACH (new) | stage `approach` `start` (W2 L0 -> L2, W8 L2 -> L0; motion form only: the fade form emits no approach event and keeps its fade and SND-MAG-STEP pair) | Tool chain in low-pass mode (Q 0.7) at the fallback place ahead; noise gain written once for the whole glide from the approach's own plan (`world.approach.status().plan`: seconds, rampS): smoothstep up over the ramp (3 segments), flat cruise, smoothstep down (3 segments) - the level IS the glide's speed (zero at rest, no peak); cut-off 170 -> 261 -> 400 Hz over the glide on the way in (nearer = opening), 400 -> 170 on the way out. A glide that stops early (calm 1.0 s, hurry 1.0 s: `world.approach.moving` false before the schedule ends) releases in 0.5 s; calm cuts it with the stage at once | design -15 at the cruise (cut-off 261 Hz); measured -18 | synthesised (noise table of D.1), own code |
| SND-TIME-HOLD (new), `time` | lever symbol `time` held (W4, the age stretches 25 / 35 / 45 / 65; D-052: in the wall close-up L3W the close-up's own age timeline 15 -> 25 at 0.75 y/s, three 4.4 s stretches, demo one 5 s stretch: progress, remaining seconds and rate are read from `world.cut.closeUp.timeline` while it is non-null, from `story.age.hold` on the section; same recipe, same levels, same Calm view behaviour) | Tool chain in low-pass mode (380 Hz, Q 1.2: the section flow's own filter type, so no type switch at the hand-over): the section's flow (SND-MDL-FLOW) hands the chain over (0.1 s; the cells are hidden while held, F-153) and comes back at the stop or the release by the core's own `writeModel` (1 s). While held the wash rises 3 dB over the stretch, a sine on `osc1` rises a minor third (165 -> 196 Hz) at -22 and its fifth on `osc2` grows from silence to -30; everything starts from the stretch's progress (a second hold goes on from where it stood); attack 0.5 s, release 0.6 s with the pitch kept. The cut-off is never ramped (see "Chrome cut-off transient" below). The heartbeat bus -9 dB in 0.8 s, back in 1.0 s (EXPERIENCE W4 "the heartbeat fades, not cut": the beat and the monitor never stop) | wash design -12 at the stop (measured -14 with the tones), tone -22, fifth -30; heartbeat 9 dB under its state | synthesised, own code |
| SND-TIME-HOLD (new), `clot` | lever symbol `clot` held (W5, the pale head, the block) | No wash: the section's flow stays on the chain and thins with the clot (`setModelFlow` every 0.45 s while held, ramp 0.4 s, none in the last 0.5 s before a stop: 1 -> 0.4 over the whole clot timeline; release keeps it); SND-S3-FIBRIN's strokes (2 per second, the existing ticker) 6 dB under their B.8 level while held. At the block the world's SND-MDL-BLOCK (3 s, thinner and farther, then silence) takes it from there | flow as SND-MDL-FLOW (-8 at 1) x flow^1.5; strokes -14 | synthesised, own code |
| SND-S4-WIRE (reused) | lever symbol `wire` held (W7) | The Scene 4 loop (B.9) at the section (`Model_Cutaway`); release 0.4 s | -8 | synthesised |
| SND-S4-INFLATE (reused) | lever symbol `balloon` held | The Scene 4 loop; its gauge = the balloon's own opening (`story.tools.state.balloonOpen`, written every 0.12 s when it moved by > 0.01): 220 Hz while the balloon arrives, up to 330 Hz open, the fifth joins at 0.9; release 0.4 s with the pitch kept (no fall = no deflation heard while it stays open) | -6, -3.8 in the band | synthesised |
| SND-S4-STENT (reused) | lever symbol `stent` held | The Scene 4 loop with its grains (6 per second); gauge = the stretch's progress (smoothstep) | -5 | synthesised |
| SND-S4-DEFLATE, SND-S4-WITHDRAW (reused) | the story's after-stent timeline (`story.tools.afterT` 0.25 s and `deflateSeconds` 1.5 s): the balloon deflates and withdraws by itself | One-shots at the section; then the world's SND-MDL-RETURN (flow back, the warm pad) | -5, -8 | synthesised |

Fix in the lesson glue (sound-designer, the only agent in `u02-lesson.js` at the time): W5 no longer plays
SND-S3-OCCLUDE after the clot hold. That id is the pod's S3-05 red stage (`startReplayStage`): in the route-V room
(L3) it brought the inside bed in at flow 0.7 for 4 s and then set the heartbeat to ALONE (-4 instead of ROOM -8) -
read from `core.js`, not heard. The block's sound on route V is SND-MDL-BLOCK, which the world already plays at the
last clot stop. Revert if the lesson-designer wants a different block moment.

What each calm state does (V.5): the core's `cutForCalm` runs `stopTool` (SND-APPROACH, the wash, every tool loop end
with the stage, 0.3 s) and stops every ticker (the strokes, the grains); the session change writes the heartbeat bus
back to 1. The lever ends its hold, the approach ends its motion; nothing restarts on "continue" until the next hold
(the approach: the later approaches of the session are fades, so no SND-APPROACH at all). The model's flow keeps the
value the clot left.

Not done here: SND-TIME-STOP at the auto-stops (EXPERIENCE part 3): the lesson plays SND-UI-DONE at every stop and the
lever's double haptic pulse marks it; a second stop sound would stack on DONE. The approach's "heartbeat coming
nearer" is the level morph the world already writes (`setLevel(to, { fade })`); SND-APPROACH adds no heart change.

Measured 2026-12-10 offline (`docs/research/evidence/T-009/sound2/README.md`; 48 kHz, cut 0, the core driven inside the
render; dB rel. REF, RMS of the window):

| What | Measured | Design |
|---|---|---|
| SND-APPROACH alone, cruise | -17.9 (loudest 100 ms -15.8); above 1 kHz -32.9 dB of the total | -15 (the low-pass estimate is about 3 dB high at 261 Hz; kept as a soft layer) |
| The body's mix during the glide in (L0 -> L2) | -9.6 before, -8.9 ease-in, -7.2 cruise, -8.4 ease-out, -9.9 at L2 | adds at most a few dB, follows the speed, no peak |
| SND-TIME-HOLD (time) wash + tones alone | -16.0 at the start of a stretch, -14.1 at its stop; above 1 kHz -29.2 dB | -12 at the stop (kept 2 dB under) |
| The section during an age stretch | -7.0 before, -9.8 held, -6.9 after | quieter while held (flow handed over, beat -9) |
| The section during the clot holds | -7.0, -8.0 (stretch 1), -11.0 (stretch 2), -15.0 after the block | thinner step by step, then the silence of the block |
| Tools (flow blocked; before -14.8) | wire -11.0, balloon -5.0, stent -6.4, deflate -8.5 (100 ms -4.0) | B.9 levels |
| Sample peaks | -22.2 dBFS at the loudest | <= -14 dBFS |
| Events in a 10 ms pump (with the beat) | at most 52 | <= 64 |

Chrome cut-off transient (found while measuring; README "Finding and fix"): re-writing a BiquadFilter's frequency
while its own ramp runs, through `holdParam`'s `cancelAndHoldAtTime(t)` at the current time, burst to +9 .. +14.7 dB
rel. REF for about 60 ms in 4 of 24 offline trials. FIXED engine-wide the same day: see "holdParam fix" below.

QA-SND-8 extended (`src/dev/scene-u02-audio.js`; the lesson's own controller `createU02Sound` with stand-ins for
`world.approach`, the hold lever and the section story; about 112 s after the unlock): 67 of 67 PASS on 2026-12-10 (`bash tools/shot.sh --timeout 420000 xr dev=u02-audio
selftest=1`, headless, realtime; the 36 earlier checks unchanged and passing, 31 new). New: SND-APPROACH in (the
chain in low-pass mode, 184 Hz at 0.5 s, rising from silence; 260 Hz mid-glide; flat cruise (0.0346 -> 0.0346) with the
cut-off still opening; ease-out under half the cruise at 375 Hz; freed and silent at the end, written once), out (309
Hz at 2 s, closing), calm mid-glide (tool off with the stage), nothing back after the calm view; SND-TIME-HOLD time at
L3 (the flow on the chain before; the wash at 380 Hz fixed, the tone on, the heartbeat bus 0.355 = -9 dB, the beat
never OFF; bed and tone rising while held, the cut-off never moved; release: flow back on the chain, bus 1; a second
hold goes on from where the stretch stood; at the stop by itself; calm mid-hold: cut with the stage, bus written back;
continue: nothing until a new hold); clot (strokes while held, flow kept and thinning 0.929 -> 0.86, kept on release,
0.447 near the block, the world's block takes it to 0); wire, balloon (220 Hz while it arrives, 322 Hz with the fifth
near full, pitch kept at 329 Hz after the stop), stent with its grains, DEFLATE once, WITHDRAW once; events: at most 53
in any frame of the new section (2832 frames), at most 26 in a steady frame (approach cruise, held wash; 132 frames);
the whole run 53 of 64; 88 nodes before and after, 0 created; voices at most 5 of 8.

Bytes (production builds of bf5fed3 (HEAD when measured) with and without this set, `webpack --mode production`, gzip -9 per file):
main chunk (`index.bundle.js`) 972,538 -> 972,950 B (+412; gzip 267,101 -> 267,268, +167): the hook only (`claim`,
`curve`, `withAudioCore`, the generalised `stopTool`); `boot-u02` 193,023 -> 197,412 B (+4,389; gzip 79,922 -> 82,285,
+2,363): `u02-sound.js` and the lesson's wiring; route V's student JS (main + boot-scene1 + boot-shared + boot-u02)
1,528,759 -> 1,533,560 B (+4,801; gzip 485,371 -> 487,901, +2,530), inside the T-009 sound allowance (10 k / 4 k gzip).
The main chunk is NOT +0: the graph and its state live in the main chunk, so a route-V sound needs a door into it (an
alternative that builds its own nodes in boot-u02 would break the "no node after the build" rule).

Open (sound-designer; not done in T-009):
- SND-APPROACH after a hurried glide: its cut-off curve runs on to the glide's planned end; a level change on the tool
  chain inside that time would cut it (at a near-zero gain; since the holdParam fix the cut no longer bursts).
- Not built: SND-TIME-STOP at the auto-stops (the lesson plays SND-UI-DONE and the lever pulses; a stop sound would
  stack on DONE).

#### holdParam fix (2026-12-10, after 1d3dcec)

What: `holdParam` (`src/audio/cues.js`) places the hold that cuts a RUNNING sequence `HOLD_NUDGE` = 0.25 / 48000 s
(a quarter sample at 48 kHz) after t; a value SET at t right after a hold is written at t + HOLD_NUDGE so the hold
never overrides it (`rampTo` with `dur <= 0`; the BACK heartbeat's chest `setValueAtTime` in `applyHeart`). The pin
path (the parameter idle at t) is unchanged. Every other write after a hold is later than t + HOLD_NUDGE (the
shortest ramp the engine writes is 20 ms). Main chunk: a few bytes.

Bursts (`docs/research/evidence/T-009/sound2/harness/burst-scan.template.js`, offline, the core driven inside the
render; a burst = the loudest 100 ms within 0.5 s of the write more than 6 dB over the second before):

| A write that cuts a running ramp at "now" | Trials | Before (HEAD f87afde) | After |
|---|---|---|---|
| the tool chain's cut-off re-ramped mid-ramp (`core.curve` -> `holdParam`) | 48 | 6 bursts, +6.9 to +22.2 dB over the bed (loudest 100 ms +16.0 rel. REF) | 0 (loudest -5.4) |
| the section's flow re-written mid-ramp (`setModelFlow`) | 24 | 0 | 0 |
| a calm view at 16 points of a ride (the bed's cut-off schedule held by `rideCut`) | 16 | 0 | 0 |

The offline figures: `src/audio/offline.js` now drives the core INSIDE the render (`OfflineAudioContext.suspend` /
`resume` every 10 ms on a quantum, as the realtime engine and the sound2 harness do). Scheduled all before
`startRendering()` (until today), every node PROPERTY set mid-run held its LAST value for the whole render: the tool
chain's and the far chain's filter TYPE, and at each cue the voice's PeriodicWave and noise-filter type. So several
cue figures that shared a render with other cues were measured with another cue's wave. Re-run on 2026-12-10 (the
three selftests' `levels`; differences over 0.3 dB):
- `?dev=audio` (QA-SND-1..6 figures, `measureLevels` + `measurePhase3`): 46 of 288 numbers moved. The big ones are
  B.8 / B.7 cues: SND-S3-CALL loudest 100 ms +0.1 -> -4.3 rel. REF (RMS -10.3 -> -14.6), SND-S3-CUE -5.5 -> -7.4,
  SND-S3-CLOCK (3 partials) -8.0 -> -9.6, SND-S2-STUCK -3.3 -> -4.7, SND-S2-ENGULF (4) -8.0 -> -7.6, SND-S3-PLATELET
  -20.1 -> -19.6; the other moves are sample peaks (0.3 to 2.9 dB, all still at or under -23 dBFS). Every RMS and
  loudness figure of a bed, loop, room tone or heartbeat unchanged within 0.3 dB (only some sample peaks moved).
- `?dev=u01-audio` (QA-SND-7, `measureU01`): 23 of 317 moved, all cues of the UI pool by 0.4-0.7 dB (SND-UI-RETRY and
  SND-BUILD-NOTYET +0.6, SND-BUILD-PLACE -0.6) and one peak.
- `?dev=u02-audio` (QA-SND-8, `measureU02`): 14 of 148 moved: SND-RIDE-START / -STOP -0.5 to -0.6, one MAG-STEP
  number -0.3, one swell-peak time (199 -> 139 ms after the first sound, inside the systolic window).
OPEN (not re-trimmed here: a level change is a listening decision): the cue trims that were set against the old
figures (C.2 change log, e.g. SND-S3-CALL's -1 "the dyad wave measured +1.1 dB") now read up to 4.3 dB under their
design. A re-trim of SND-S3-CALL, SND-S3-CUE, SND-S3-CLOCK and SND-S2-STUCK to the new figures is proposed for the
next sound round (Scenes 2-5 are not on route V).

The renders of `docs/research/evidence/T-009/sound/` (the T-009 flow bed) re-rendered with the fix and the in-render
driving: unchanged within 0.3 dB (they set no property mid-run).

Selftests after the fix (headless, realtime, the same day): `?dev=audio&selftest=1` 37 of 37, `?dev=u01-audio&
selftest=1` 27 of 27, `?dev=u02-audio&selftest=1` 67 of 67 (88 nodes before and after, 0 created, at most 53 events in
a frame, voices at most 5). The u02 script now starts once the offline renders are done (they keep the main thread
busy), its stand-in holds advance by the script's own clock, and its clot / tool steps moved 0.4-3.5 s later: the
second clot hold had been pressed at the very moment the first stretch reached its stop (a race in the test, not in
the sound), and the wire now starts after the block's 3 s fall.

Device check: DC-073 (= DC-SND-29), `docs/agent/DEVICE_CHECKS.md` (Quest 3S speakers: the glide, the hourglass, the
clot, the tools, a calm view mid-hold). Every sound of V.13 is unverified by ear.

Count: 2 new ids (SND-APPROACH, SND-TIME-HOLD), 83 in all; reused on the lever: SND-S4-WIRE, SND-S4-INFLATE,
SND-S4-STENT, SND-S4-DEFLATE, SND-S4-WITHDRAW, SND-S3-FIBRIN; on route V no longer played by the lesson:
SND-S3-OCCLUDE. Nodes 88, panners 2, voices at most 8: unchanged.

## T. V4 (T-010): steps 1-5, the end pages, the pause handle, the END music

Why: D-053 (the director: "gloomy, boring"; the biology teacher's five steps, risk factors and five questions) and
D-054 (the pause handle, the Dusk Blue mood). Sources: `docs/lesson/V4-TEACHER-PLAN.md` part 4 (sound list),
`docs/lesson/V4-DESIGN-SPEC.md` 4.5 (positive feedback), `docs/reviews/bio-2026-12-11-teacher-spec.md` 1.3 item 4.

### T.0 The rule

NO reward sound or cheerful cue for a step of DISEASE (W4-01..W6-02: the lining working less well, cholesterol going
into the wall, white cells entering, the plaque growing, the narrowing, the tear, the clot, the block, the starving
muscle, the embolus panel). Positive sound only for LEARNING (a right sort card, a right quiz answer, the score),
the RESCUE (the flow returning: SND-MDL-RETURN, unchanged, "warm, never triumphant") and HEALTH (the habit, the END
room). On a disease step the lesson uses the neutral SND-STATE; a hold's stop on a disease step gets SND-STATE `stop`
(today the lesson plays SND-UI-DONE there, a rising fifth: see T.4).

### T.1 The cues

All synthesised in code (own code, no file, no sample, no licence beyond the project's); levels dB rel. REF at the
loudest moment (design), measured = loudest 100 ms rel. REF, offline, alone (T.3). Every positive cue has an attack of
20 ms or more. Played by `playCue(id, options)` of `src/audio/engine.js` (pan / `position` / `object` as for every cue);
they exist once the boot-u02 chunk is loaded (`addCues`); before that (other routes) playCue returns false.

| Id | Class | Call it when | Built as | Bus | Design / measured | Source / licence |
|---|---|---|---|---|---|---|
| SND-STATE `mark` (default) | neutral | A step's model changes by the student's act: W4-01 the lining patch pressed (the cells change), W4-03 the white cell starts to go in; the W4-04 compare's first swap may use SND-COMPARE instead | B3 (247 Hz) on the `octave` wave, attack 20 ms, decay 0.4 s, under a low-pass breath (300 Hz, -10); one pitch, no rise | world (silent in any calm state; `object` = the patch or the cell) | -9 / -12.3 | synthesised, own code |
| SND-STATE `stop` | neutral | A hold's stop on a disease step (W4 age stops 25 / 35 / 45 / 65 in L3W or the section, W5 clot stops), INSTEAD of SND-UI-DONE; the lever's double pulse stays | The same note, 0.15 s, -3 | world | -12 / -18.3 | synthesised |
| SND-COMPARE | neutral | Each press of «Харьцуулах» (W4-04), as the covered swap starts (15 <-> 65); the same sound both ways | Band-pass air 600 -> 1000 Hz, then 1000 -> 600 Hz (0.17 s later): there and back | ui | -9 / -14.8 | synthesised |
| SND-SORT | neutral (learning page) | A risk card drops into its column (W9-01), every card, right or not; a right card ALSO gets SND-QUIZ-RIGHT when its feedback line shows (0.3 s or more after the drop) | A light band-pass swish (1.6 kHz, 50 ms), then a soft low tap (196 -> 165 Hz with a 350 Hz thud) | ui | -8 / -13.8 | synthesised |
| SND-QUIZ-RIGHT | positive (learning) | A right quiz answer (W11, first or second try) and a right sort card, with the Mint rim / halo (UI-73 twin) | A4 -> C#5 (a major third) on the bell wave, legato, 0.7 s | ui | -5 / -7.9 | synthesised |
| SND-QUIZ-OTHER | neutral | Any other answer (W11) or a card in the other column (W9), with the reason line; never «Буруу» (G-150) | One plain sine F#4 (370 Hz), attack 30 ms, 0.35 s: no fall, no buzz, 4 dB under RIGHT | ui | -9 / -11.9 | synthesised |
| SND-HABIT | positive (health) | The student chooses a habit card (W10-01) | G5 -> D6, bell wave, light, 0.35 s | ui | -7 / -12.2 | synthesised |
| SND-SCORE | positive (learning) | The score page appears (W11-06); THE SAME for every band (no "better" sound for a higher score) | G4 B4 D5 (bell, legato) over a soft low air, 1.4 s | ui | -5 / -6.8 | synthesised |
| SND-PAUSE | neutral (input) | The pause handle pressed to pause (D-054), INSTEAD of SND-UI-PRESS; the core's SND-CALM-IN (or SND-UI-MENU for a `menu` state) follows by itself from the session state | A felt tap: 330 Hz (-6) under low-pass noise 900 Hz, 70 ms | ui (plays in calm) | -10 / -17.5 | synthesised |
| SND-RESUME | neutral (input) | "Continue" on the pause panel / the handle pressed again (leaving the pause); SND-CALM-OUT follows from the session | The same tap a shade brighter (392 Hz, 1.2 kHz) | ui | -10 / -18.2 | synthesised |
| SND-END-MUSIC | positive (bookend) | The END room, W9-01 to W12-01: `snd.music(true)` at W9's start, `snd.music(false)` at «Дуусгах» (or leave it: SND-S5-FINISH's fade and `finished` stop it). Optional (the teacher may want silence; a route preset may skip the call) | A slow loop of 32 steps of 0.9 s (28.8 s), F major pentatonic (A C D C / A G F - / G A C A / G F G - / C D C A / G A C - / A G F G / F - - -), bell wave, attack 40 ms, ring 1 s legato; a soft low-pass air (450 Hz, -10) under the first note of each half. One world voice (a ticker of the core) | world (stopped by every calm state; back within 1 s of "continue") | -15 / -16.4 (RMS -23.3); centroid 428 Hz, above 2 kHz -45 dB | synthesised, own code (own melody) |

Unchanged on route V: SND-MDL-RETURN (the rescue; the only warm cue of W7), SND-UI-PRESS / -HOVER, the hint ladder,
SND-CALM-IN / -OUT, the lever's sounds (V.13). Design-spec ids (`V4-DESIGN-SPEC.md` 4.5) map as: SND-V4-RIGHT =
SND-QUIZ-RIGHT (habit: SND-HABIT); SND-V4-RELIEF = SND-MDL-RETURN (kept, no second rescue cue); SND-V4-NOTED = not
built (no page is marked for it yet; SND-STATE is the neutral marker); SND-V4-WELCOME = SND-SYS-START (as now);
SND-V4-FINISH = SND-S5-FINISH (as now). Not built: a separate welcome / finish phrase (bytes).

### T.2 The log for the driver (`no-disease-reward`)

`getCueLog()` of `src/audio/engine.js` returns `{ n, id[64], t[64] }`: every `playCue` request (played or not, before
or after the unlock, so a headless run without a gesture still logs), entry k of n at `k & 63`, `t` =
`performance.now()` ms. `REWARD_CUES` of `src/audio/u02-sound.js` = SND-QUIZ-RIGHT, SND-HABIT, SND-SCORE,
SND-END-MUSIC, SND-UI-DONE, SND-S5-FINISH. The driver's check: no id of REWARD_CUES with `t` inside W4-01's start ..
W6-02's end (+2 s, design spec 4.5). The world's state calls (returnModelFlow, setLevel, the lever's sounds of V.13)
do not go through playCue and are not logged; none of them is a reward. SND-UI-DONE is in the set ON PURPOSE: the
lesson plays it at every W4 age stop and at W6-01's press today (u02-lesson.js, `playCue('SND-UI-DONE')` after the
`lever stop kind age` wait and after `Model_Heart_Patient`): those must become SND-STATE `stop` / nothing, or the
check fails (T.4).

### T.3 Measured (offline, 2026-12-11)

48 kHz, cut 0, the real `buildGraph` + `createAudioCore` driven every 10 ms inside the render (harness:
`docs/research/evidence/T-010/sound/`; WAVs in `.claude/state/T-010-sound-wav/`, not in git). dB rel. REF.

| What | Measured | Note |
|---|---|---|
| Each cue alone | see T.1 (loudest 100 ms); sample peaks -32.6 dBFS at most (SND-SCORE) | the reference UI cues in the same render: SND-UI-DONE -8.5, -PRESS -15.1, -RETRY -9.6, -PAGE -17.8 |
| The music alone, one loop | RMS -23.3, loudest 100 ms -16.4, peak -42.2 dBFS; centroid 428 Hz, above 1 kHz -18.3 dB, above 2 kHz about -45 dB | soft, warm, no high edge |
| The END room (room tone at L0 without the body's beat) | room -13.0 RMS; with the music -12.2 (+0.8 dB), its loudest 100 ms -10.1; loudest 100 ms of the mix in each cue's window: sort -10.0, other -8.6, right -6.9, habit -8.8, score -5.0 | RIGHT and SCORE stand 3-5 dB over room + music; the short ones (sort, habit) add little to a 100 ms figure and are heard by their attack (by ear: DC-SND-30); the music is 10 dB under the room tone's RMS (a tonal layer, heard but not loud) |
| A calm view while the music plays | the ticker ends with the stage (0.1 s): -48.4 RMS after it; a world cue (SND-STATE) refused in calm, SND-PAUSE played, the music refused in calm | the controller restarts it within 1 s of "continue" |
| Events in one 10 ms pump | 44 at most (the END room, with the session start); 23 with the music alone | <= 64 |
| Voices | the music holds one world voice of 4; 0 stolen in the END room render | <= 8 |

### T.4 Asks of other owners (no edit made to their files)

- lesson-designer (`src/scenes/u02-lesson.js`): replace `playCue('SND-UI-DONE')` on disease steps with
  `playCue('SND-STATE', { variant: 'stop' })` (W4 age stops) and drop it after W6-01's press (or SND-STATE); SND-STATE
  `mark` at W4-01's press and W4-03's white cell going in; SND-COMPARE per compare press; W9 SND-SORT (+ SND-QUIZ-RIGHT
  or SND-QUIZ-OTHER with the feedback line); W10 SND-HABIT; W11 SND-QUIZ-RIGHT / SND-QUIZ-OTHER; W11-06 SND-SCORE;
  `snd.music(true)` at W9-01, `snd.music(false)` at W12-01's «Дуусгах». The W1 / W2 / W7 DONE plays are outside the
  disease steps and may stay.
- xr-interaction-engineer: the pause handle plays SND-PAUSE (to pause) / SND-RESUME (to continue) instead of
  SND-UI-PRESS; the calm swell follows from the session state, never call SND-CALM-IN yourself.
- qa-verifier: the `no-disease-reward` driver assertion on `getCueLog()` + `REWARD_CUES`; a QA-SND-8 extension for the
  V4 ids (each plays once, levels within 2 dB of T.1, the music stops in calm and is refused in calm).

### T.5 Device check to queue (proposal; the main session numbers it; unverified)

DC-SND-30: Quest 3S speakers and one classroom headset, volume normal: (1) SND-QUIZ-OTHER is not heard as "wrong" or
a buzzer; SND-QUIZ-RIGHT and SND-SCORE feel warm, not childish; (2) SND-STATE on the lining press and at the age stops
feels neutral (no "well done"); (3) the END music: audible but under the reading, not tiring over 4 minutes, gone in
a calm view and back after; (4) SND-PAUSE / -RESUME subtle under the calm swell; (5) no peak or click in any of them.

### T.6 Bytes

Production builds of 25e9161 with and without this set (`webpack --mode production`, gzip -9 per file): main chunk
(`index.bundle.js`) gzip 266,572 -> 266,687 (+115: `addCues`, the core's spare slots, the cue log); `boot-u02` gzip
93,713 -> 94,720 (+1,007; of which the END music and its controller about +330). Route V student JS: +1,122 B gzip.

Count: 10 new ids (SND-STATE, SND-COMPARE, SND-QUIZ-RIGHT, SND-QUIZ-OTHER, SND-SORT, SND-HABIT, SND-SCORE,
SND-PAUSE, SND-RESUME, SND-END-MUSIC), 93 in all. Nodes 88, panners 2, voices at most 8: unchanged.

## U. Hands (T-011, `hands=1`): the heart in your hands, the rescue by hand

Why: D-055 (the owner: "too boring, like a recording; children want to try things with their own hands"), D-056 /
D-057 / D-058 (a hands layer behind the link flag `hands=1`; slice A "the heart in your hands", slice B "you are the
doctor"). Sources: `docs/lesson/V5-HANDS-ON-STUDY.md` C.3 (the sound-designer's row: the beat in sync with the haptic
ticks, a neutral "flow falls" layer), `docs/reviews/bio-2026-12-12-hands-on-mechanics.md` A.1, A.2 and the rulings on
M-02, M-03, M-15, M-23, `src/sim/heart-squeeze.js` (`out.narrowing`, `out.flow`, `out.beat`), `src/sim/rescue-v5.js`
(`out.pressure`, `out.zoneState`, `RESCUE_EVENT.wallStop`). Everything is synthesised in code (own code, no file, no
sample, no licence beyond the project's). Nothing here is heard without `hands=1`: route V4 is unchanged.

### U.0 The rules

1. NEUTRAL. Taking, squeezing and shutting an artery are steps of disease on a model: T.0's rule holds. None of the
   seven ids is in `REWARD_CUES`; none rises, resolves or warms. The rescue's one warm moment stays SND-MDL-RETURN
   (the flow back after the stent), unchanged.
2. ONE CLOCK. The copy's beat is not timed by the scene: it is written on the engine's beat ring, at the audio time of
   the body's own beat. The haptic tick comes from the same ring (the cycle driver's beat index flips on the frame the
   first sound leaves the speaker), so the heard, the felt and the seen beat are one.
3. ONE HEART HEARD (F-162, FN-U-S3). While the copy's beat sounds, the room beat is 12 dB down; the two are the same
   recipe at the same instant and fuse into one beat, placed at the copy. The body's heart and the monitor beat on
   in the picture.
4. THE HEARD BEAT NEVER GETS WEAKER. F-162's condition for a beat that sounds at a heart model (FN-U-S3, FN-V-S1): "one
   identical sound in every state, never weaker or different after the blockage, never 'the sound of the muscle'"; I.2
   rejected "2 dB softer after the blockage" for the same reason. Bio's 0.67-0.8 (review 2026-12-12 A.1, D-058 (1)) is
   the HAPTIC beat. The coordinator's brief asked for the sound to follow the sim's `beat` too; that is built and one
   constant away (`HAND_BEAT.follow`), and stays 0 until bio rules (U.6, FN-H-S1).
5. THE SQUEEZE SOUNDS LIKE A SQUEEZE, NOT LIKE BLOOD. SND-SQUEEZE is a tone (the lesson's instrument vocabulary, as
   the Scene 4 gauge), never a hiss or a jet: a narrowed coronary artery is not heard (F-165), and no model's flow
   sound changes with a narrowing (FN-U-S1). Its PITCH follows the finger; its LEVEL follows the model's flow, which
   is flat until the artery is four fifths shut (F-065, F-187) and gone at the shut: the ear gets the "first surprise"
   too. At the shut there is silence under the fingers (A.2: silence is a tool).
6. NO NEW NODE, VOICE OR PANNER (D.2: 88 nodes, 2 `PannerNode`). The beat and the one-shots are world-pool voices; the
   two layers use the tool chain, which already carries every placed sustained sound, one at a time (I.1). Nothing is
   allocated per frame; at most 59 parameter events in a frame of the realtime test (64 allowed).
7. EVERY CALL IS A NO-OP BEFORE THE UNLOCK (nothing sounds, nothing is kept for later). Every calm state ends the two
   layers with the stage (the core's `cutForCalm`: they are tool-chain sounds), refuses the one-shots and the beat
   (world bus) and writes the heartbeat bus back; nothing restarts until the scene calls again. "Heartbeat: monitor
   only" (C.8) silences the copy's beat as well: it is a heartbeat sound; the haptic tick stays.

### U.1 The cues

Levels dB rel. REF, design (the loudest moment) / measured (offline, alone, loudest 100 ms; layers: RMS). References
measured in the same render: SND-STATE `mark` -12.5, SND-UI-PRESS -15.4, SND-UI-HOVER -26.4, SND-S4-CONTACT -11.2.

| Id | Class | Call it when | Built as | Bus, place | Design / measured | Source / licence |
|---|---|---|---|---|---|---|
| SND-HAND-BEAT | neutral (state) | `handsSound.beat(object, gain)` once per beat with the haptic tick while the copy is in a hand (slice A, H1). Not a `playCue` id for scenes: it would be late by the output latency | The room beat's own recipe (B.2, `BEAT_RECIPE`: lub 100 -> 52 Hz, dub 124 -> 70 Hz 320 ms later and 3.2 dB softer, each with its octave partial and a skin noise 2 dB under the room beat's) as one cue of two hits on ONE world voice, started at the clock time of the ring's next beat (written 150-250 ms ahead, never late: a beat seen under 30 ms ahead is skipped). Amplitude and pan are taken when it is written: the inverse law of D.4 from the point between the ears (8 cm behind the camera), pan towards the copy held at 0.7 at most | world; the copy (`object`) | U.2: -3 within 0.20 m, -10 at 0.45 m, never under -14 (on the heartbeat's scale: BODY -8, GAUGE -4) / -9.0 at amplitude 1, -16.0 at an arm's length (the room beat at -8 reads -13.8) | synthesised, own code |
| SND-HAND-NEAR | neutral (input) | Optional: a hand comes within reach of something (the layer's highlight on) | One sine tick, D5 (587 Hz), 8 ms + 20 ms; at most three a second | world; the object | -16 / -28.2 | synthesised |
| SND-HAND-TAKE | neutral (input) | Something comes to the hand (grab, or a pull's arrival) | A light lift of air (band-pass 500 -> 800 Hz, 60 ms) over one soft A3 (220 Hz) | world; the object | -8 / -16.4 | synthesised |
| SND-HAND-PUT | neutral (input) | It is set down (on its stand, in a zone) | One soft G3 (196 Hz with its octave) on a low thud (low-pass 500 Hz): no fall, no chime | world; the object | -8 / -17.0 | synthesised |
| SND-SQUEEZE (layer) | neutral (state) | `handsSound.squeeze(v, flow, object)` every frame while the copy is held: v = the sim's `narrowing`, flow = its `flow` | Tool chain: a sine E3 (164.8 Hz) at the first touch rising a whole tone to F#3 (185 Hz) at the shut, its octave 3 dB under it (small speakers), a little air (band-pass 350 Hz, Q 1.5, fixed, never swept); the whole layer x flow^1.5 (the lesson's flow law). On above a narrowing of 0.03 (attack 0.25 s), off under 0.015 (0.35 s) and at the shut (0.12 s); followed at most every 0.12 s by ramps of 0.1 s | world (tool chain's 3D place); the copy | tone -17, octave -20, air -22 / -14.0 RMS at flow 1 (the same at a narrowing of 0.2 and of 0.8) | synthesised |
| SND-SQUEEZE `shut` | neutral (mark) | By itself when v reaches 1 (the sim's shut) | One soft F#3 with its octave (where the tone had got to) on a low thud, 0.2 s; no fall. At the level of SND-STATE `mark` | world; the copy | -7 / -12.5 | synthesised |
| SND-SQUEEZE `open` | neutral (mark) | By itself when v leaves 1 (the hand lets go, or the model opens after 60 s) | A breath (low-pass 420 Hz, 80 ms + 220 ms) with a quiet E3 (where the tone starts): no rise, no warmth, no pad (HAND.fbr.4: a real blockage does not let go like this) | world; the copy | -7 / -13.5 | synthesised |
| SND-GAUGE (layer) | neutral (state) | `handsSound.gauge(v, zoneState, object)` every frame while the gauge is live: v = the sim's `pressure` (0..0.9), zoneState -1 / 0 / 1 | Tool chain: a sine G3 (196 Hz) at no pressure rising a fifth to D4 (293.7 Hz) at the band's lower edge; IN THE BAND it holds D4 and its octave joins (1 dB up): the steady state; ABOVE the band a plain E4 (329.6 Hz), the octave gone: a flag, never an alarm; a soft air (band-pass 380 Hz). On above a pressure of 0.03 (0.15 s), off under 0.015 (0.3 s, the pitch kept) | world (tool chain); the gauge | under -11, in the band -10 with the octave -17, above -11 / -10.3, -8.7, -10.3 RMS | synthesised |
| SND-WIRE-STOP | neutral (state) | `handsSound.wireStop(object)` at `RESCUE_EVENT.wallStop` (the tip pressed against the wall: the wire only stops). Not at `wireAcross`: that moment is a step reached, the lesson's SND-STATE `mark` | One dull tap: D3 (147 Hz with its octave), 8 ms + 70 ms, on a low thud; the same every time, at most one in 0.4 s. Not SND-S4-CONTACT (that one is the wire reaching the clot) and not SND-UI-RETRY (nothing went wrong: F-228) | world; the wire's tip or handle | -6 / -14.6 | synthesised |

Unchanged in slice B: SND-S4-DEFLATE and SND-S4-WITHDRAW (played by `u02-sound.js` from the section story's own
after-stent timeline, V.13, when the scene drives the story with `world.cut.setTools(o.toolsV)`), SND-MDL-RETURN (the
world's, at the flow back). The lever's loops (SND-S4-WIRE, -INFLATE, -STENT) do not play by themselves without the
lever; the wire's texture while the hand pushes can be had with the existing `playCue('SND-S4-WIRE', { object })` /
`stopCue('SND-S4-WIRE')` (not while the gauge sounds: one chain).

### U.2 The copy's beat and the room beat

The distance law ("the engine's distance model"). The engine has two `PannerNode`s (heartbeat, tool chain: D.4,
inverse distance, reference 1.3 m, rolloff 1); with that reference nothing changes inside an arm's reach. The copy's
beat is a pool voice, so the same law is computed where the beat is written, with this cue's OWN REFERENCE DISTANCE,
0.20 m: gain = 0.20 / max(d, 0.20), d from the point between the ears. Why 0.20: a 12 cm heart on the palm, held beside
the headset, has its centre 0.18-0.20 m from the middle of the head; the full level is reached where the hand can
actually arrive, not inside the head.

| Copy at | d | Level (heartbeat scale) | Pan |
|---|---|---|---|
| beside an ear | <= 0.20 m | -3 | 0.7 towards that ear (about 12 dB between the ears: the far ear still hears it, F.2) |
| half way | 0.30 m | -6.5 | by its direction |
| in the hand in front of the chest ("an arm's length") | 0.45 m | -10 | about 0.2 |
| on its stand (0.55 m from the eye) | 0.63 m | -12.9 (not played there: no beat without a hand) | 0 |
| floor | >= 0.71 m | -14 | - |

So to an ear: 7 dB up for the beat and 11 dB up in that ear; back at the chest it is 2 dB under what the room beat was.

The mix while the copy is held (from the first `beat()` to 1.5 beats after the last, or to `put()` / `drop()`):

| Layer | Before | Copy held | Why |
|---|---|---|---|
| Room beat (SND-HRT-BODY, HEART bus) | -8 at the body's heart | 12 dB down (-20), in 0.4 s; back in 1.0 s | One heart heard (rule 3). Never cut: the bus is not closed, and a copy beat that a busy pool dropped would still leave a beat |
| Copy's beat | - | -10 at the chest, -3 at an ear, on the same audio sample as the room beat (measured: the two onsets 0.6 ms apart) | The two fuse; the place is the copy |
| SND-BODY-FLOW, room tone | floor -19 / swell -9, -13 | unchanged | The body's flow is the body's |
| The whole mix at L0 (RMS) | -7.5 | -7.6 at the chest, -6.9 at an ear (that ear -6.2, the other -7.7) | Taking the copy changes the place of the beat, not the loudness of the room |

The duck is re-written with every copy beat (2 events), so a resumed context or any other writer of the bus cannot
leave the room beat up while the copy is held. SND-TIME-HOLD's own duck (V.13, -9) is at L3 and cannot meet it.

### U.3 Measured (2026-12-12)

Offline (48 kHz, cut 0, the real `buildGraph` + `createAudioCore` pumped every 10 ms inside the render, the module's
own frame hook after each pump, the scene's calls the real `handsSound.*` calls; harness and figures:
`docs/research/evidence/T-011/sound/`; WAVs in `.claude/state/T-011-sound-wav/`, not in git). dB rel. REF.

| What | Measured | Note |
|---|---|---|
| Calibration: room beat alone (GAUGE, -4) against the copy's beat alone at the same nominal level | RMS -18.1 / -18.2; loudest 100 ms -9.3 / -9.5 | level with each other (`WAVE_DB` 2.9); the copy's spectrum: centroid 109 Hz (room 113), above 1 kHz -42 dB |
| Sync: first sample over the threshold after each beat's clock time, 8 beats | room 6.5-8.7 ms, copy 5.9-8.1 ms (each copy onset 0.6-0.8 ms before the room's) | sample-locked; the cue was written 149-250 ms ahead |
| The two beats without the room's noise (room beat BODY -8), per beat, loudest 100 ms | room alone -13.8; copy at the chest -16.1 (-16.5 to -15.8); at the right ear -6.6 (-6.8 to -6.3), right channel 11.1 dB over the chest's, left unchanged; back -16.0; room again -13.9 | beat-to-beat spread 0.7 dB at most: no flutter from the two beats meeting |
| Slice A in the room (L0): before / held at the chest / at the ear / after | RMS -7.5 / -7.6 / -6.9 / -7.6; sample peak -22.0 dBFS at most | HEART bus 1 -> 0.251 -> 1 |
| SND-SQUEEZE alone: first touch / flat / at four fifths / closing / shut / after the open mark | -17.8 (attack) / -13.8 / -14.0 / -18.2 / silence / silence; steepest 5 ms rise 5.2 dB | the level does not move from 0.2 to 0.8 narrowing; centroid 246 Hz, above 1 kHz -25.8 dB |
| SND-SQUEEZE in the room: held / squeezing / shut / after | -8.0 / -7.2 / -7.7 / -7.8 | adds 0.8 dB while squeezing |
| SND-GAUGE alone: under / in the band / above / let down | -10.3 / -8.7 / -10.3 / silence 0.3 s later | centroid 324 Hz, above 1 kHz -26.3 dB |
| Slice B in the section's room (L3, flow blocked): room / under / in the band / above / flow back | -12.4 / -8.3 / -7.3 / -8.5 / -3.0 (SND-MDL-RETURN, unchanged) | the return stays the loudest and the only warm moment |
| Calm view with the copy in the hand and the finger on the artery | tool `squeeze` -> `off`, HEART bus 0.251 -> 1, the window -9.9 (room tone only); after "continue" nothing until the scene calls; then both back | rule 7 |
| "Monitor only" | 0 copy beats asked, HEART bus 0 | rule 7 |
| Events in one 10 ms pump | 52 at most (slice B with the session start and the return), 44 in slice A | <= 64 |
| Sample peaks | every one-shot -33.0 dBFS or lower alone; the copy's beat -30.9 dBFS at amplitude 1 | C.2: <= -14 |
| Nodes, voices | 88 before and after; 0 voices stolen in every render | D.2 |

Realtime, through the real engine (`unlockAudio`, `updateAudio` every 11 ms, `beat()` from the engine's own beat
event; headless Chrome, muted; `harness/rt.template.js`): 28 of 28 checks - nothing counted before the unlock; one copy
beat per beat while held, none late; bus 0.251 while held; chest 0.45 / pan 0.18, ear 1.0 / pan 0.7; the squeeze on the
tool chain at 180.8 Hz for a narrowing of 0.8; shut and open marks once each; calm cuts everything and nothing restarts
by itself; `put()` ends the beat at once; "monitor only": no copy beat; wire stop once (the second inside 0.4 s
refused); the gauge at 260 Hz / 293.7 Hz with its octave / 329.6 Hz, then the chain back to the section's flow; at most
59 events in a frame; 88 nodes; no voice stolen; the copy's beats are not in the cue log (the one-shots and the marks
are); no console warning or error. Regression of the shared engine (the `trigger` and frame-hook edits): QA-SND-8
`?dev=u02-audio&selftest=1` 94 of 94 PASS on 2026-12-12 (headless, realtime, 270 s, one run; 88 nodes, at most 53
events in a frame, 0 cues dropped, voices at most 5, no console line with "AudioContext"; the hook is not installed in
that scene).

Not measured: anything by ear, the Quest 3S speakers, the real output latency against the haptic actuator (U.5).

### U.4 The scene's calls (asks of other owners; no edit made to their files)

`import { handsSound } from '../audio/hands-sound.js';` in a module of the lazy `hands` chunk, and nowhere else.

- xr-interaction-engineer, every grabbable at once (`src/core/hands-world.js`, in the layer's `onEvent`; the events
  carry the id, `layer.getGrabbable(e.id).object` is the object): `grab` -> `handsSound.take(object)`; `dock` and
  `drop` -> `handsSound.put(object)`; `highlight` -> `handsSound.near(object)` (optional). This gives the onboarding
  ball, the ring and every later token their sounds; the haptic `grab` / `near` pulses are their twins.
- xr-interaction-engineer, slice A (`src/core/hands-heart.js`):
  - `onGrab`: `handsSound.beat(copy.group, out.beat);` (optional: the copy's first beat then sounds with the first
    tick instead of the second) - `onRelease`: `handsSound.drop();`
  - `update`, every frame after `show(1)`: `handsSound.squeeze(out.narrowing, out.flow, copy.group);`
  - in the beat block, beside `hands.heartbeat(holder, out.beat)` and under the same `holder && !calm`:
    `handsSound.beat(copy.group, out.beat);`
  - `leave()`: `handsSound.stop();`
  - without the `onEvent` wiring above: `handsSound.take(copy.group)` in `onGrab`, `handsSound.put(copy.group)` in
    `onDock` (the form the byte figure of U.7 was built with);
  - the haptic dub: `HANDS.beatGapS` is 0.28 s, the heard dub is 0.32 s after the lub (F-162; `DUB_OFFSET`, exported
    by `src/audio/engine.js`): please use that constant, so the second tick meets the second sound.
- xr-interaction-engineer, slice B (`src/scenes/hands-rescue.js`, in `update` after `const o = sim.update(...)` and
  the `paused` return; its names):
  - every frame: `handsSound.gauge(o.gaugeLive ? o.pressure : 0, o.zoneState, pump, sim.geometry.zone[0]);`
  - `if (ev & E.wallStop) handsSound.wireStop(wireHold);` (when `contact` is wired; today it is `false`, so the cue
    is built and waits);
  - `leave()`: `handsSound.stop();`
  - with the `onEvent` wiring above the torquer and the inflator get `take` / `put` by themselves;
  - optional twins from ids that exist: each stroke's haptic tick -> `playCue('SND-S4-WIRE', { variant: 'mark',
    object: wireHold })` (-12, the route-mark tick of B.9); an accepted key of the call pad -> `playCue('SND-UI-PRESS')`
    (a wrong key: nothing, as in the picture);
  - nothing for `bandIn` / `bandOut` (the state is the cue) and nothing warm for `stentOpen` (the artery is still
    shut by the balloon: RESC.cap.10); `flowBack` -> `section.flowReturn()` as it is (SND-MDL-RETURN);
  - not while the gauge sounds: the lever's loops (one chain; the gauge would give way and come back).
- lesson-designer, slice B: `wire-across` and `stent-open` may take SND-STATE `mark` (neutral; the rescue is not a
  step of disease, so SND-UI-DONE at `flow-back` is allowed and is the lesson's choice; the warm cue is the world's).
- lesson-designer (`src/lesson/hands-beats.js`): drop `sndMark()` at `artery-shut` (SND-SQUEEZE `shut` is that mark
  now, in the cue log as `SND-SQUEEZE`; kept, the two sound together as F#3 + B3, a fourth: not wrong, one too many).
  `sndStop()` at the fall stays. No SND-UI-DONE in H1 (T.0). When a voice line plays over these (D-050), nothing needs
  a call: narration is not built; when it is, its duck of C.6 must compose with the copy's duck of the HEART bus.
- qa-verifier: a `hands` section for QA-SND-8 or the `?dev=hands&slice=heart` selftest from `handsSound.report()`
  (`beat.held`, `beat.amp`, `beat.pan`, `squeeze.on / shut / hz`, `gauge.on / inBand / hz`, `counts`); the driver's
  `no-disease-reward` needs no change (none of the new ids is a reward).

### U.5 Device check to queue (proposal; the main session numbers it; unverified)

DC-SND-31, with DC-093 (slice A) in one sitting; Quest 3S built-in speakers, the classroom volume step of DC-SND-03,
`?dev=hands&slice=heart` once the calls of U.4 are in; an adult first.

1. THE LUB-DUB AT THE EAR. Take the copy, hold it in front of the chest for 10 s, bring it slowly to one ear, hold
   5 s, then to the other ear, then back. (a) Is ONE heartbeat heard, coming from the hand, or two (the room's and
   the copy's)? (b) Does it get clearly louder at the ear, and is that pleasant or too much (flinch, leaning away)?
   (c) Does it stay soft but audible in front of the chest? (d) Tick and thump together, both halves, or one after the
   other? Pass: one beat; clearly louder; no flinch; together. Fail (a): `HAND_BEAT.roomDb` -12 -> -18. Fail (b) too
   much: `nearDb` -3 -> -5; too little: `refM` 0.20 -> 0.15. Fail (d): the dub's gap (U.4) or the latency of U.3.
2. THE SQUEEZE. Squeeze slowly to the end. (a) Is the soft tone heard at all on the speakers, and does it follow the
   finger? (b) Is it "pressing something" and not "a sound of blood" or an alarm? (c) Shut: is the mark noticed, and
   the silence after it? (d) Let go: neutral, or does it sound like a reward? Fail (a): `toneDb` / `octaveDb` up 3 dB.
3. THE CLASSROOM. A second headset 1 m away with the copy at its wearer's ear: is the beat heard by the neighbour
   (C.4)? Pass: not heard.
4. Slice B, when built: is the band found with the eyes closed (the steady D4 with its octave)? Does "above the band"
   read as a note, not as an error? Is the tone bearable for a real 20 s hold? Fail: the gauge 3 dB down.

### U.6 Honesty, the open bio question, teacher guide

Every sound is made by the computer: the honesty note of A.3 covers the seven ids. H.4 gains the row "All T-011 hands
cues: synthesised at run time by project code; the repository's own; no file".

| Need | Question | Default until ruled |
|---|---|---|
| FN-H-S1 | May the HEARD beat of the hand-held copy be softer while the fed area's contraction is down (the sim's `beat`, 0.67-1, as the haptic beat of review 2026-12-12 A.1), as "the model's push made audible"? Against it: F-162 (FN-U-S3, FN-V-S1: "never weaker or different after the blockage, never 'the sound of the muscle'"), F-163 (the loudness of the sounds is unverifiable), I.2's four reasons. For it: felt and heard would agree | NO: `HAND_BEAT.follow` 0, the sound keeps its level and only the haptic follows `beat`. If yes: `follow` 1 (-3.5 dB at 0.67), one constant in `src/audio/hands-sound.js`, and the room beat should then follow too, or the two hearts sound different |
| FN-H-S2 | The copy's beat is the SAME beat as the body's, moved to the hand (rule 3): confirm that "one heart heard, at the copy" satisfies "the body's heart stays in its place and keeps beating" (review A.1 fix 1) for the ear as it does for the eye | Yes as built: the body's beat is ducked, never cut, and returns in 1 s |
| FN-H-S3 | SND-SQUEEZE's level follows the model's flow (flat to four fifths, silent at the shut) and its pitch the finger; SND-GAUGE marks the band by a steady note: confirm neither reads as a body sound (F-165, F-166) | As built: tones, the lesson's instrument vocabulary |

Sentence for the teacher guide's sound paragraph (English intent; the Mongolian is SCRIPT's, after bio): "The beat
you hear from the heart model in your hand is the same computer-made beat as the body's, brought close: it does not
change when you pinch the artery. What changes is how the pinched area moves, and the beat you feel."

Never said: that a pinched or narrowed artery "can be heard"; that the heart "sounds weaker"; that the tone of the
squeeze or of the gauge is a sound of the body.

### U.7 Bytes, count

Production builds of 05d17e2 with and without this set and the calls of U.4 in `hands-heart.js` (`webpack --mode
production`, gzip -9 per file): main chunk (`index.bundle.js`) 967,283 -> 967,397 B (+114; gzip 267,906 -> 267,962,
+56: the cue's `at`, the frame hook); `hands` chunk 65,764 -> 72,549 B (+6,785; gzip 25,385 -> 28,112, +2,727);
`boot-u02`, `boot-shared`, `boot-scene1` +0. A link without `hands=1` fetches the 56 B and nothing else: the cues and
their code are in the `hands` chunk because `hands-sound.js` is imported only from it.

Count: 7 new ids (SND-HAND-BEAT, SND-HAND-TAKE, SND-HAND-PUT, SND-HAND-NEAR, SND-SQUEEZE, SND-GAUGE,
SND-WIRE-STOP), 100 in all. Nodes 88, panners 2, voices at most 8: unchanged. Cue slots: 16 of the core's 24 spare
(`CUE_SLACK`) are used when both `boot-u02` and `hands` are loaded.

End of document.
