# EXPERIENCE-V3: route V as an experience (T-009 step 1, D-046)

Owner: lesson-designer. Written 2026-12-09 17:12 +0800. Status: DRAFT for the owner (T-009 step 2), not built.
Inputs: D-036..D-046, SCENES part V (V.4-V.14), SCRIPT 38-40, GLOSSARY, UI_RULES part V (UI-140..UI-167).
Every second is a design target; nothing is measured. New student lines are PROPOSALS for biomedical-content-expert (part 6).

## Товч агуулга (эзэнд)

1. Шинэ хувилбар V3: хүүхэд текст уншихын оронд нүдээрээ харж, удирдлагын товчоор үйлдэл хийнэ.
2. Зорилго: аль ч насны хүн VR өмсөөд «зүрхний шигдээс ингэж үүсдэг юм байна» гэж өөрийн нүдээр харж ойлгох.
3. 13 минут орчим, 7 үе: цохилох зүрхтэй бие, судсанд орох, 50 жил, хагарал ба бүлэн, булчин цусгүй, стент, урсгал.
4. Сурагч товчийг дарж барин цагийг урагшлуулж, хуримтлал (товруу) жилээр томрохыг өөрөө «жолоодно».
5. Булчинд цус хүрэхгүй болохыг биеийн доторх зүрхэн дээр гаднаас нь харна: нэг хэсэг нь бараг агшихаа болино.
6. Текст дэлгэц 65 орчмоос 24 болж буурна (-63 %); асуулт 5-аас 1 болно («өөх ханан дээр үү, дотор уу?»).
7. Капсулын аялал 2 удаа. Хөдөлгөөнтэй аялал таны насанд хүрэгчийн туршилтын (DC-UI-30) дараа л хүүхдэд нээгдэнэ.
8. Бат, өвөөгийн түүх, асуултууд, гурван дүрэм багшийн танилцуулга болон ажлын хуудас руу шилжинэ.
9. Шинэ 5 орчим мөрийг биологийн шинжээч шалгана; түргэн тусламж дуудах мөр хэвээр үлдэнэ.
10. Таны шийдэх зүйл: төлөвлөгөөг зөвшөөрөх, түүхийг шилнээс гаргах эсэх, аяллын туршилтыг өөрөө хийх.

## 0. The idea and what does not change

The headset tells ONE story with pictures, sound and the student's own hands: watch the heart work, dive in, drive fifty
years forward, watch it break, see the heart starve from outside, open it yourself, ride the flow back. Words name what
was just seen, one short line at a time, on the side reading card (D-043: nothing covers the body, heart or cutaway; D-045:
no pod in the room, the pod only at L4, panels about 1.70 m away). The story of Bat, the questions, the prevention rules and
the class task move to the teacher's introduction and the worksheet (owner: "quizzes and long explanations move to the
worksheet and the teacher").

Kept unchanged: every step completes only by a deliberate press or hold (UI-77; "look" beats end with an aimed press on
what was looked at); hint ladder; "Back to menu", "Calm view", "Skip step" always on the split bar; one-hand either hand,
holds of at most 5 s with `tap=1` (UI-67); colour never the only cue; no locomotion except the gated rides (UI-140..150);
level changes are one press + one world fade (UI-153); the honesty notes on the strip in turns (bio V-18); the "what if"
skippable (`s3=skip`, the calm panel's "as a diagram"); `{EMERGENCY_NUMBER}` on every route.

## 1. The beats (main route `route=full`; B0 is setup, B1-B7 are the story)

Lines: id = an existing reviewed row (reused text, sometimes one line of it); NEW = proposal, part 6. Narration is an intent
in English; no recorded narration ships in wave 2 (bytes, part 4); the teacher guide gives these as spoken lines for the
class before and after.

**B0 Arrive (1:30).** SEES: the bright room against the new backdrop (T-009 art pick), the ECG monitor, the plinth.
DOES: fit check (press the matching card), then the thumb button once (calm view) and «Үргэлжлүүлэх». WOW: on the last
press the lights come up on the glass body standing on its plinth, the heartbeat sound begins (one world fade; UI-151
still holds: no full panel in front of it). LINES: S0-01 rows (technical, unchanged); S0-03.pan.1 + the calm panel.
DONE: `fit ok && calm left`.

**B1 The living body (1:30).** SEES (L0): the heart beating at 70 at true size, the pulse light leaving both great
arteries with each beat, blood streaming in every vessel, red out / dark plum back (legend standing). DOES: looks as long
as they like; then aims at the heart and presses (one target, the existing `Body_Heart` proxy; hint 2 pulses the ring).
WOW: the whole tree lighting up with each beat, the beat heard and seen together. LINE after the press: V1-02.fbr.1
line 1 «Зүрх цохилох бүрд цусыг артери руу шахна.» (7 words). NARRATION: "Every beat pushes blood out into the body."
DONE: `select(Body_Heart)` -> fade to L1.

**B2 Dive into the heart's own artery (2:15).** SEES: L1, the same heart closer, the coronary arteries on its surface;
press -> L2, the LAD running down the front as a red column; then the route marker (an enlarged red cell) shoots from the
ventricle through the aortic root into the LAD on 3 beats; one world fade into the pod in the LAD (ride 1, healthy).
DOES: aim + press on the LAD (L1 -> L2); aim + press on the LAD again (the dive; V.btn.4 kept as the hint-2 button only);
«Явах» (ride; fade form until DC-UI-30); at the stop press the «Бодит цус» symbol; optional: point at a cell at the stop
to see its name (scan of S1, names only: улаан эс, цагаан эс, ялтас; completes nothing). WOW: red cells as big as you all
round, the lining gliding below, then the view suddenly packed with touching cells. LINES: V2-02.fbr.2 «Зүрхний титэм
судас булчинд цус хүргэнэ.» (at L2); ride page = V3-01.cap.1 line 2 + V.ride.cap.1 (honesty, required); V3-03.cap.1 to
name the symbol; V.note.9 stays on the strip. NARRATION: "The heart feeds itself through these arteries. Imagine you are
as small as a red cell." DONE: `select(Model_Heart_LAD) x2 && ride_arrived(1) && true_blood(on) && press(next)`.

**B3 Fifty years under your thumb (2:00).** SEES: fade to the cutaway (L3) at age 15; the age lever (drawn hourglass
symbol, no word) under the card; while held: time runs, the heartbeat rests (monitor PAUSED), fat particles pass through
the unbroken lining and stay, white cells go in and stay, the wall bulges outward, a cap forms, then the channel narrows;
the age read-out and «Секундэд {MO} сар» on the strip. DOES: the one prediction (PV4: on the wall or in it?), then HOLD the
lever: four stretches of at most 5 s, each stopping by itself at 25, 35, 45, 65 (catheter-stretch pattern); release keeps
the age. WOW: decades of growth in seconds, driven by the student's own hold. LINES: V4-01.pan.1 + .ans.1-2; NEW-1 (hold
to move time); at 25 V4-02.fbr.1 (your prediction / cholesterol went into the wall); at 35 V4-03.fbr.1 line 2 «Энэ нь
өөхний хуримтлал (товруу).»; at 45 V4-05.fbr.2 line 2 «Хуримтлалын дээр бүрхүүл үүссэн.»; at 65 V4-05.fbr.1 line 2
«Нарийсал нь бөглөрөл гэсэн үг биш.». NARRATION: "Fat creeps into the wall. White cells follow and stay." DONE:
`predict(PV4) && age == 65`.

**B4 The cap cracks, the clot closes (1:30).** SEES: the cutaway today; the "what if" frame; after a 2 s cue (sound and a
drawn mark, RC-15) the cap cracks side-on at 3 m or more, platelets stick and change shape; while held, the clot grows:
fibrin threads, red cells caught, the clot turns red and closes the channel; beyond it the streaks stop. DOES: press «Энд
үзэх» (S3-01.btn.1) to watch; HOLD the same lever (now the replay symbol) for two stretches (NEW-2 is its hint 1, not a page). WOW: the channel closing under
your hold and the flow beyond going still. LINES: NOTE.note.33 text as the caption «Загварт: хэрэв бүрхүүл хагарсан бол.»;
S5-05.fbr.3 «Бүрхүүл хагарч, ялтас хагаралд наалдлаа.»; V5-04.fbr.1 (fibrin, red
cells, the clot reddens / the artery is blocked). NARRATION: "If the cap cracks, the blood starts a clot right there."
DONE: `press(s3-here) && stage_done(crack) && replay == blocked`.

**B5 The heart starves, seen from outside (1:00).** SEES: press the heart ring -> fade to L2 in state (c): the heart keeps
beating, but the front area beyond the block barely contracts (shape and motion cue), the supply overlay with a hatch
pattern and its legend (never colour alone, never an instant colour change, F-189 / F-195), the ECG trace with the
simplified ST raise, NOTE.note.33 standing. DOES: aims at the still area and presses (`Model_Heart_Patient`). WOW: one
part of a beating heart going quiet. LINES: V5-05.fbr.1 (muscle beyond the block lacks blood and dies: heart attack
(infarction); the key takeaway, 2 lines, kept whole); V5-05.fbr.3 (also without a clot; the heart usually keeps beating)
unless bio moves it to the strip (Q3). NARRATION: "Beyond the clot, this muscle gets no blood." DONE:
`select(Model_Heart_Patient) && press(next)`.

**B6 Open it (2:00).** SEES: L1 (the what-if may persist at L1; never L0, D-040): a thin bright tube arrives through the
aorta from the arm side and threads to the left coronary opening under the student's hold; press -> fade to the cutaway,
wire across the clot; balloon inflates under the hold and presses clot and deposit into the wall; the stent opens and
stays. DOES: HOLD the lever (two stretches: to the aortic root, to the opening); at the opening AIM at the outlined
coronary opening and press (the only "steer": choosing the way; a press elsewhere does nothing, hint 2 pulses it);
HOLD «Хийлэх» (balloon), HOLD again (stent). WOW: the wire threading through the glass chest into the heart; the
balloon snapping the channel open. LINES: NEW-3 (usually through the wrist: a long, thin flexible tube); V6-01.cap.1
line 2 «Баллоныг товч барьж хийлээрэй.»; NEW-4 (stent first-use form). S4-04.cap.3 (real balloon 15-30 s) to the strip
or kept (Q3). NARRATION: "Doctors go in through the wrist, all the way to the heart." DONE: `wire_at(opening) &&
balloon_inflated && stent_placed`.

**B7 Flow returns, back to the body (1:45).** SEES: ride 3 downstream of the stent (healthy lane, no stent, deposit or
clot in view, UI-141); fade out to L2 in state "(c) reopened" (streaks resume beyond the place, the area still barely
contracts: honest, SCRIPT 39.2 / F-189); press the body ring -> L0, the whole body beating at rest. DOES: aim + press on
the LAD (enter), «Явах», "next"; press the heart ring; press the body ring; «Дуусгах». WOW: the flow surging back
around you, then the whole living body again. LINES: ride page = V6-03.cap.1 + V.ride.cap.1; V6-03.fbr.1 line 2 + S4-06.pan.2
(this one place only; not always this successful; 3 lines, bio rule 14g); final page at L0 = S5-05.pan.1 line 1 ««Хэрэв»
гэсэн загвар дууслаа.» + S5-02.fbr.1 (do not wait, call {EMERGENCY_NUMBER}) with «Дуусгах». NARRATION: "Blood flows
again. If someone's chest hurts: do not wait, call." DONE: `ride_arrived(3) && select(UI_Finish)`.

### 1a. Timing (design targets)

| Route | Content | Motion form | Fade form (shipped until DC-UI-30) |
|---|---|---|---|
| Main `route=full` | B0-B7 | 13:30 (rides 18 + 15 s) | about 13:00 |
| Short `route=short` (stations, 12-min round) | B0 without the card help; B6 starts at the cutaway with the wire in place; ride 3 as a fade | about 10:15 | about 10:00 |
| Demo `route=demo` (any age, 6 min) | presenter does B0; B1 30 s; B2 one LAD press + ride 1; B3 two stretches (15 -> 35, 35 -> 65); B4; B5; B6 balloon + stent; final page | about 6:00 | about 5:40 |

Wrap-up `last=14`, stop `stop=16` stay; from `last` only the final page (call) is offered. Pace keeper drops: the cell
names at the B2 stop, ride 3 (fade), B6 wire stretches (in that order); never PV4, the crack, B5 or the call.

## 2. Cut list (route V steps of SCENES V.6 -> V3)

Text screen = one caption / panel / feedback page the student must read (hints, strip notes, value fields, button labels
and the calm panel's repeats not counted; the calm panel of V0-02 counted once). Hand count from V.6; the driver's
`stage.report()` confirms it in wave 2.

| Step | Before: screens / choice | Verdict | After |
|---|---|---|---|
| V0-01 fit check | 1 / card | KEEP (technical) | B0: 1 / card |
| V0-02 calm view | 3 | MERGE (instruction + calm panel; S0-03.fbr.1 said by the teacher) | B0: 2 |
| V0-03 Bat's story | 1 | MOVE to the teacher's intro (slide 1) and worksheet | 0 |
| V1-01 find the artery leaving the heart | 1 | MERGE into B1 (aim at the heart, wordless; the vein feedback gone) | 0 |
| V1-02 arteries out, veins back | 1 | KEEP line 1 | B1: 1 |
| V2-01 press heart + PV2 | 2 / MC | CUT question -> worksheet A1; the press stays, wordless | 0 |
| V2-02 find the LAD | 2 | MERGE (wordless find; .fbr.2 kept) | B2: 1 |
| V3-01 into the artery | 1 | MERGE (its line 2 on the ride page) | 0 |
| V3-02 ride 1 + smallest neighbour | 4 / MC | KEEP ride; CUT question -> worksheet B2; names on pointing (optional) | B2: 1 |
| V3-03 real blood | 2 | KEEP press; feedback on the strip (V.note.9) | B2: 1 |
| V4-01 PV4 on / in the wall | 2 / MC | KEEP: the one predict moment | B3: 1 / MC |
| V4-02 ten years: fat in | 2 | MERGE into the hold (NEW-1 + reveal) | B3: 2 |
| V4-03 white cells stay | 2 | MERGE (line 2 only) | B3: 1 |
| V4-04 cutaway at 45 | 2 | MERGE (the cap line of V4-05.fbr.2; outward growth -> teacher, worksheet B3) | B3: 1 |
| V4-05 today, 65 | 1 | KEEP line 2 (no grandfather) | B3: 1 |
| V4-06 stairs (DEEPEN) | 3 | MOVE to teacher / worksheet | 0 |
| V5-01 what if + diagram choice | 1 / choice | MERGE: one line, one button; diagram only from the calm panel and `s3=skip` | B4: 1 |
| V5-02 ride 2 + P3 | 3 / MC | CUT ride 2; P3 -> worksheet B4 | 0 |
| V5-03 the crack | 2 | KEEP (watched) | B4: 1 |
| V5-04 the clot | 2 | MERGE into the hold (.fbr.1; NEW-2 only as hint 1) | B4: 1 |
| V5-05 the heart attack | 3 | KEEP; the select caption becomes wordless | B5: 2 |
| V5-06 teacher's step 4 (DEEPEN) | 4 | MOVE to the class paper model / worksheet B4 г | 0 |
| V5-90, V5-91 bridges | (off path) | KEEP as options | off path |
| V6-01 balloon | 4 | MERGE (C2-01.pan.3 and S4-04.fbr.1 cut: V6-03.fbr.1 says it; S4-04.cap.3 per Q3) | B6: 1 |
| (new) wire through the chest | - | NEW in B6 (NEW-3) | B6: 1 |
| V6-02 stent | 2 | MERGE (NEW-4 = .fbr.1 with the first-use term) | B6: 1 |
| V6-03 ride 3 + what stays | 4 | KEEP ride 3; entry + ride page merged; honesty on one page | B7: 2 |
| V7-01 back to today | 1 | MERGE into the final page (line 1 only) | 0 |
| V7-02 the call | 2 / MC | KEEP the life line; CUT the question -> worksheet B5 | B7: 1 |
| V7-03 three rules | 4 / cards | MOVE to the class (step 5) and worksheet B5 | 0 |
| V7-04 log, class task, finish | 3 | MERGE: finish on the final page; log and class task -> teacher | 0 |

Counts, main route: text screens 65 -> 24 (-63 %); choice steps 8 -> 2 (multiple choice 5 -> 1: PV4; plus the technical
fit card); presses about 57 -> about 30, holds 2 -> 10-12; rides 3 -> 2 (motion 49 s -> 33 s); steps 29 -> 8 beats with
about 20 completion points. Lines over ~8 words that stay (bio-required): V.ride.cap.1, V5-05.fbr.1, V5-05.fbr.3,
V6-03.fbr.1 + S4-06.pan.2, S5-02.fbr.1 (Q3 asks which may move to the strip).

## 3. Reuse and new work, by owner agent

| System | Reused as built | Change for V3 |
|---|---|---|
| Levels L0-L4, fades, locator rings (`src/core/levels.js`) | yes | presses land on world objects (heart, LAD, rings) instead of caption buttons where they exist |
| Side reading card, split bar, light style (D-043, D-045) | yes | fewer pages; no full panel at L0 except the final page on the card |
| Ride controller + sim ride + pod (`core/ride.js`, `sim/ride.js`, `bio/pod.js`) | yes, 2 rides | ride 2 removed; gate unchanged (RIDE_MOTION_APPROVED false) |
| Cutaway L3 states, age runs, replay (`core/time-dials.js`, sim plaque / clot) | yes | dial press -> HOLD lever with auto-stops (stretch pattern of `core/catheter.js`) |
| Catheter tools at 40× (`bio/cutaway-tools.js`), balloon hold | yes | stent hold kept |
| LAD story, state (c), overlay, ECG ST (`sim/body-u02.js`, `core/ecg-trace.js`) | yes | state "(c) reopened" at L2 (exists in `createLadStory`); overlay gets a hatch |
| True-density press, scan of S1 (`point-scan.js`) | yes | scan at the ride stop gives names only |

- lesson-designer: `src/lesson/plan-v3.js` (or `plan-u02` rewritten) behind `?preview=1&u02=1&v3=1`, route V kept for
  rollback until the owner accepts; step scripts in `src/scenes/u02-lesson.js` cut to the 8 beats; SCRIPT proposals
  (part 6) to bio; TEACHER_GUIDE (story before, the cut questions as discussion, narration lines) and WORKSHEET (PV2,
  V3-02 sizes, P3, the call question, three rules, step 4) rewritten; SCENES part W replacing V.6.
- xr-interaction-engineer: the hold lever (time, replay, wire) with auto-stops, `tap=1`, calm during a hold (keeps the
  stretch reached); aimed world presses for heart / LAD / rings / coronary opening; question: may a hold be "trigger held
  anywhere" while the lever is the only live control (any-age ease, UI-77)?; DC-UI-30 run with the owner.
- cell-lookdev-artist: (wave 1) backdrop sheets, the ride look; (wave 2) the wire through the chest at L1 swept along the
  vessel-table centrelines (reveal by one uniform, `TOOL_PLAIN` program, no new program), the hatch on the supply overlay,
  the crack and clot made cinematic within the cutaway's programs.
- hemodynamics-sim-engineer: age and clot driven by a held scalar instead of fixed runs (same end states and {MO} per
  stretch); the wire's arrival times; true red-cell spin at the ride's K (no faked tumbling).
- sound-designer: (wave 1) flow bed and ride sound; (wave 2) a soft rising "time" bed while the age runs, the clot closing,
  the flow returning (never alarming), the heartbeat at real speed in rides (two clocks, NOTE.note.25).
- quest-render-engineer: backdrop, the ride look at half population until the device check, the wire draw at L1, the byte
  ledger of the V3 chunk (part 4).

## 4. Risks

1. Ride comfort: RIDE_MOTION_APPROVED is false; until the owner's adult test DC-UI-30 passes, both rides ship as fades and
   the dive is the route marker + a fade. Fallback WOW if it fails: the pod docked still at the wall with the slowed
   blood drifting past inside RC-05 / RC-06 (the built Scene 1 view), no self-motion.
2. Bytes: student JS ~1,599,811 of 1,600,000 B (189 B left). Strings: about 25 of the 67 route V rows go (V1-01.*,
   V2-01.*, V2-02.cap.1 / .fbr.1, V3-02.*, V4-04.*, V4-06.pan.1, V5-05.cap.1, V7-03.*, V.note.13 with the grandfather
   frame) and about 5 come: roughly -2 kB. Step scripts for cards, predictions, rules, stairs, step 4 and the log: roughly
   -4 to -8 kB; hold lever and wire: roughly +4 to +6 kB. Net about -2 to -8 kB: tight, render measures before the build
   lands. Rows shared with the Update 01 / Scenes 0-5 routes save nothing while those routes ship in the student build.
   Recorded narration does not fit (headset path ~43 kB left of 2.4 MB): the teacher speaks it.
3. Bio review: 4-5 new rows, new uses of reviewed lines (lines cut to one of two), the story taken out of the headset, the
   honesty lines' placement, the wire at L1, state "(c) reopened" on the in-body heart; the biology teacher's read
   (D-025 item 6) still gates any release.
4. Learning: fewer in-headset retrievals; the worksheet and the class discussion carry them (A/B sides of SCENES E.1
   unchanged). Any-age demo viewers miss the worksheet; the pictures must carry the story alone (owner's test).
5. Holds: a child may hold too long or let go early; auto-stops and "release keeps the progress" make both safe.

## 5. Open questions (blockers only)

- Q1 (bio, owner) May the story of Bat and his grandfather leave the headset (teacher's intro and worksheet) so the
  headset shows a generic model ("nobody's body", V.note.12) and any age understands it? Then bio V-18's "invented people
  on the first page" and "grandfather today at the end" fall away; the "what if" frame, the call, the model label and the
  skip stay. Default: yes.
- Q2 (bio) D-046 asks for "the pulse in the flow" and "tumbling" in the ride; bio V-9 / F-208 (4) forbid a visual pulse
  at the ride's K and any faked spin. Default: the heartbeat heard at real speed (two clocks, NOTE.note.25), true slow
  spin, no visual pulse. Art and sound wave 1 need this answer.
- Q3 (bio) Which honesty lines may move from captions to the strip or the teacher: V.ride.cap.1, V5-05.fbr.3,
  S4-04.cap.3, S4-06.pan.2, the BIG value line V.cap.1 at each level change (default: value on the strip with its
  outline, BIG line only on a caption shown anyway)? Default: only S4-04.cap.3 and V.cap.1 move.

## 6. Proposed new student lines (for biomedical-content-expert; Mongolian is an AI draft)

| Id (proposed) | Mongolian | Words | English | Facts / terms |
|---|---|---|---|---|
| NEW-1 | Товчийг барьж, цагийг урагшлуулаарай. | 4 | Hold the button to move time forward | - |
| NEW-2 | Товчийг барьж, бүлэн үүсэхийг хараарай. | 5 | Hold the button and watch the clot form | F-103..F-107, G-086 |
| NEW-3 | Эмч ихэвчлэн бугуйгаар урт, нарийн<br>уян гуурс оруулдаг. | 7 | Doctors usually put a long, thin flexible tube in at the wrist | rule 14e, G-096, G-105 |
| NEW-4 | Стент (тэлэгч) үлдэж, судсыг нээлттэй барина. | 5 | The stent stays and holds the artery open (first-use form) | F-123, G-099 |
| (reuse, new use) | NOTE.note.33 as a caption; line-only uses of V1-02.fbr.1, V3-01.cap.1, V4-03.fbr.1, V4-05.fbr.1 / .2, V6-03.fbr.1, S5-05.pan.1 | - | as their rows | as their rows |
