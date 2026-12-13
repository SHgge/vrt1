# V5-HANDS-ON-STUDY: why route V4 feels like a recording, and four ways to put the lesson in the student's hands

Owner: lesson-designer (game-design study for T-011, decision D-055). Written 2026-12-12. Status: STUDY, no code, nothing
decided. Part A is measured on the desktop driver and computed from the code; nothing in this file was measured on a
headset or with a student. Parts B and C are design proposals: every second, share and rating in them is a design
estimate. Mongolian lines marked NEW are drafts for `biomedical-content-expert`; none is in SCRIPT and none may ship
before bio places it there.

Inputs: AGENTS.md; STATE; T-011; DECISIONS D-036, D-040, D-046, D-047, D-050, D-053, D-055;
`docs/research/R5-comparable-products.md` Q5-Q6; `docs/research/R14-hands-on-engagement.md` (DRAFT in progress, Q1-Q2
only, not fact-checked: used as a pointer, never as proof); `docs/lesson/V4-TEACHER-PLAN.md`;
`docs/lesson/V5-CANDIDATE-MECHANICS.md` (M-01..M-25); `docs/reviews/xr-2026-12-12-hands-on-feasibility.md` (written in
parallel, read at its verdict, parts 5 and 6 only, after this study's concepts were drafted: where the two differ it
is said); FACTS group O, rows F-224..F-241 (bio's new rows for T-011, read in the working tree on 2026-12-12 at 00:20
while bio's review was still being written; "self-researched, no second check"; the concepts below were adjusted to
their lesson-use cells and may need a second pass when the review is final);
`docs/reviews/bio-2026-12-11-teacher-spec.md` (1.3, the rules for "do it yourself"); SCENES parts X, D, F.5; UI_RULES
rule 8, UI-42, UI-60, UI-67, UI-70..UI-77; FACTS F-065, F-074, F-085, F-097, F-101, F-114, F-134, F-184, F-187, F-189,
F-195; code: `src/lesson/plan-u02.js`, `src/scenes/u02-lesson.js`, `src/core/hold-lever.js`, `src/sim/params-v31.js`,
`src/scenes/scene2.js` .. `scene5.js`, `src/sim/monocyte.js`, `src/core/catheter.js`, `src/core/build-kit.js`,
`src/core/dial.js`, `src/scenes/instruments.js`.

## Товч агуулга (эзэнд)

1. V4-ийн үндсэн маршрутыг хэмжлээ: төлөвлөсөн 18 мин 53 сек-ийн ердөө 12 хувьд нь (138 сек) сурагчийн гар ямар нэг
   зүйл хийж байна. Үүний 46 сек нь «товч барих» (бичлэг тоглуулах товчтой адил), 50 даралтын 42 нь самбар, товч дээр.
2. Түүх (W1-W8) дотор сурагчийн шийдвэрээс хамаарах зүйл нэг ч байхгүй. Сайн, муу болох ганц зүйл нь төгсгөлийн 5
   асуултын оноо. Дэлгэц дээр 4 477 тэмдэгт унших текст (5 минут орчим), дуу оруулга одоогоор 0.
3. Дүгнэлт: V4 бол гурван сайхан хөдөлгөөнт зургийг тойрсон слайд. «Сурагч өөрөө эхлүүлнэ» гэдэг нь бодит байдал дээр
   «сурагч өөрөө тоглуулах товч дарна» болсон.
4. Дөрвөн өөр санаа гаргав: «Аврах дуудлага» (эмчийн сургуулилт), «Ихэр туршилт» (лаборатори), «Чиний гарт» (биеийн
   хамгаалагч эсүүд болж тоглох, хоёр оролдлого), «Гараараа бүтээ» (загвар угсрах).
5. Зөвлөмж: «Чиний гарт». Сурагч зүрхийг гартаа барьж титэм судсыг шахна; цагаан эс болж өөх залгина; цагийг гараараа
   эргүүлж, судсыг хэмжинэ; ялтас болж хагарлыг бөглөнө; эмч болж баллон шахна; эрсдэлт хүчин зүйлийг гараараа авч
   хаяад дахин тоглоход үр дүн сайжирна.
6. Эхний алхам: «Зүрх гарт» гэсэн 90 секундийн нэг хэсгийг барьж, виртуал шилээр туршина. Амжилтыг тоогоор хэмжинэ:
   гар ажилласан хугацаа 50 хувиас дээш, 3 хүүхэдтэй туршилт.

---

## 0. Headline

- V4 main as built (driver run 2026-12-11 23:50, `ok:true`, 26 of 26 assertions pass): design 1,133 s (18:53), reading
  model 867 s (14:27), floor 362 s (6:02; the fastest possible student).
- The floor is 119 s of the build playing by itself (fades, two glides, two rides, authored animations), 162 s of pages
  the build holds on screen, 46 s of holding the lever, 35 s of aiming.
- The hand: 50 presses and 11 holds. Counted generously (1.5 s per act plus the held seconds) the hand does something for
  138 s: 12 % of the designed time, 16 % of the model time. 42 of the 50 presses land on a panel or a button; 2 presses
  change the model itself.
- Decisions that change what happens next: 0 in the story (W1-W8). The only thing that can go better or worse is the quiz
  score at the end.
- Text: 82 pages, 4,477 unique characters (5,957 as paged) = 5 to 6.6 minutes of reading; narration built: 0 s (the
  recording sheet plans 286 s).
- Verdict: V4 is student-paced, not student-driven. Its main verb is "hold to play".
- Recommendation: concept 3, «Чиний гарт» (In your hands). First slice: the heart in your hands (take the heart model,
  feel it beat, squeeze its coronary artery shut with your own fingers, let go).

---

# PART A - Audit of route V4 main as built

## A.1 Method and evidence

- Build: branch `dev` at ee13696 (V4 lesson d4a10c9 + the stroke fix), `?preview=1&u02=1`, route `main`, `quiz=vr`,
  `s3=play`, rides in motion.
- Run: `bash tools/shot.sh --out lesson-v5-audit-main --timeout 900000 "" audit=1 dev=play preview=1 u02=1 route=main
  limit=1800` (the capture `tools/audit.sh dev=play ...` makes, under its own file name so that the QA agent's shared
  `audit.json` was not overwritten). Started 2026-12-11 23:50 +0800, 370 s, exit 0. Driver `ok:true`, no error, no stuck
  step, lesson ended; `node tools/audit-summary.js` on its `[AUDIT]` line: "all 26 assertions pass". Raw log:
  `.shots/lesson-v5-audit-main.log` (scratch; not published, this task may write one file only). The totals repeat SCENES
  X.2 (362 / 868 / 1,133); another agent's run of 23:47 with the quiz off has the floor of every shared step within 0.2 s.
- What the driver measures (src/lesson/engine.js, src/dev/scene-play.js): per step the lesson seconds (`active`), pages,
  page characters and input events. It acts at the first possible moment, so `active` is the FLOOR: the time the build
  takes whatever the student does. `model` = active + page characters / 15 + 1.5 s per input event (the SCENES "s" model).
- Computed by this study from the run's beat marks (`beats` in the audit JSON, lesson clock) and the code's constants:
  the split of the floor into (a) plays by itself: world fades, the approach glides (9.83 s each, logged), the rides
  (30 s and 18 s plus the 1.2 s cue, logged), authored animations (lining marks 1.5 s, white cell 1.76 s roll + 6.0 s,
  tear cue 2 s + tear 3 s, overlay 2 s, balloon out 3 s); (b) page held by the build: `watch` pages slept for their
  reading allowance (2 s + 1 s per 12 characters), the 10 s takeaway minimum, the 8 s key-term minimum, the sort
  feedback (at least 2.5 s a card), the 2.5 s before the quiz's «Дараах», the 1.0 s inert time of answers; (c) lever
  held: the stretch seconds of `SECTION_HOLDS` and the close-up plan (3 x 4.44 s), 4.00-4.01 s each in the lever log;
  (d) the rest = the 0.5 s inert time of buttons and the driver's own aiming, about 0.6 s an act together. The split
  is arithmetic on logged marks and constants, good to a second or two per beat; the totals are the driver's.
- Reading seconds = unique characters / 15: every SCRIPT row a main-route student meets, counted once from
  `src/lesson/strings.js` + `strings-u02.js` (script in the session scratchpad). The engine's page characters count a
  page again each time it is redrawn (the sort redraws its columns for every card) and miss captions the fast driver
  never saw; both numbers are given.
- Listening seconds = the «Сек» column of `docs/lesson/NARRATION.md` for the lines of route main. PLANNED only: no voice
  file exists in the build (`src/audio/cues.js:748`: "SND-VO-LINE: no narration in the first build"; D-050 recordings are
  not made yet). The owner's V4 run had every word on screen.
- Hand seconds = held seconds + 1.5 s for each press and each hold start. This is generous: a press takes a fraction of
  a second; the 1.5 s pays for aiming.
- A decision = a choice between at least two offered acts that changes what happens next in the world. Choices that only
  change a feedback line or a score are listed apart as "graded"; the ride's «Цонхоор харах» and the calm panel's "as a
  diagram" are listed as "comfort forks".
- Limits: desktop Chrome with emulated XR. No stopwatch run with a student exists (DC-033 kind is still owed), so real
  time per beat is unknown; 15 characters per second is the project's own unvalidated reading speed, probably too fast
  for a 13-year-old reading Mongolian in a headset.

## A.2 Per beat (route main, `quiz=vr`)

Floor split columns: by itself / page held / lever held (seconds). "Acts" = presses + holds.

| Beat | What the hand does | Design s | Floor s | By itself / page held / lever | Read s | Listen s (planned; built 0) | Hand s | Acts | Decisions | Unique chars (page chars) | Can it go better or worse? |
|---|---|---|---|---|---|---|---|---|---|---|---|
| W0-01 Fit | picks the card with the same number | 55 | 1.1 | 0 / 0 / 0 | 5 | 7.0 | 1.5 | 1 + 0 | 0 | 82 (103) | no |
| W0-02 Calm | thumb button, «Үргэлжлүүлэх», «Дараах» | 20 | 1.2 | 0 / 0 / 0 | 12 | 16.5 | 4.5 | 3 + 0 | 0 | 184 (137) | no |
| W0-03 Goal | «Дараах», «Эхлэх» | 25 | 1.2 | 0 / 0 / 0 | 13 | 16.5 | 3.0 | 2 + 0 | 0 | 198 (198) | no |
| W1-01 Body | presses the heart | 50 | 1.0 | 0.8 / 0 / 0 | 3 | 3.5 | 1.5 | 1 + 0 | 0 | 41 (0) | no |
| W2-01 Heart | watches the glide; presses the artery | 55 | 12.1 | 11.0 / 0 / 0 | 5 | 7.5 | 1.5 | 1 + 0 | 0 | 79 (79) | no |
| W3-01 Ride | «Явах», rides 30 s, «Бодит цус» | 60 | 35.5 | 34.7 / 0 / 0 | 8 | 7.5 | 3.0 | 2 + 0 | comfort fork | 115 (130) | the ride's form only |
| W4-01 Step 1 | reads; presses the marked patch; reads | 35 | 25.4 | 4.9 / 18.8 / 0 | 16 | 22.5 | 1.5 | 1 + 0 | 0 | 244 (234) | no |
| W4-02 Step 2 | holds the lever 3 x 4.4 s; reads | 75 | 26.6 | 0 / 10.2 / 13.3 | 10 | 17.0 | 17.8 | 0 + 3 | 0 | 154 (221) | no |
| W4-03 Step 3 | presses the white cell; watches 8 s; holds 4 s | 60 | 16.2 | 11.7 / 0 / 4.0 | 13 | 20.5 | 7.0 | 1 + 1 | 0 | 196 (48) | no |
| W4-04 Step 4 | holds 4 s and 5 s; «Харьцуулах» twice; reads the term | 88 | 25.5 | 3.0 / 10.2 / 9.0 | 24 | 34.5 | 15.0 | 2 + 2 | 0 | 356 (458) | no |
| W5-01 Step 5a | «Энд үзэх»; watches the tear; holds 4 s twice | 90 | 26.3 | 5.0 / 10.2 / 8.0 | 11 | 17.5 | 12.5 | 1 + 2 | comfort fork | 172 (146) | diagram form only |
| W6-01 Step 5b | presses the heart ring and the still area; reads | 55 | 7.9 | 3.9 / 4.0 / 0 | 8 | 10.0 | 3.0 | 2 + 0 | 0 | 115 (0) | no |
| W6-02 Embolus | «Дараах» twice (a still drawing, a 3-line term) | 20 | 11.6 | 0 / 9.5 / 0 | 8 | 10.5 | 3.0 | 2 + 0 | 0 | 126 (252) | no |
| W7-01 Rescue | presses the ring; holds 4 s three times | 105 | 25.6 | 4.9 / 4.5 / 12.0 | 18 | 24.0 | 18.0 | 1 + 3 | 0 | 267 (218) | no (cannot miss or overshoot) |
| W8-01 Back | «Судсанд орох», «Явах», rides 18 s, body ring, glide, «Дараах» | 70 | 47.8 | 35.8 / 10.0 / 0 | 6 | 11.5 | 6.0 | 4 + 0 | comfort fork | 87 (291) | the ride's form only |
| W9-01 Risk sort | «Болно» / «Болохгүй» ten times, «Дараах» | 85 | 62.0 | 1.5 / 59.8 / 0 | 39 | 6.5 | 16.5 | 11 + 0 | 10 graded | 591 (1,277) | a feedback line (the card lands in the right column either way) |
| W10-01 Habit | one of four cards, «Дараах», «Үргэлжлүүлэх» | 35 | 2.4 | 0 / 1.0 / 0 | 16 | 13.5 | 4.5 | 3 + 0 | 1 personal | 234 (240) | the sentence shown |
| W11-01..05 Quiz | one of three answers, «Дараах», five times | 110 | 23.7 | 0 / 17.5 / 0 | 68 | 23.0 | 15.0 | 10 + 0 | 5 graded | 1,027 (1,718) | the score 0-5 |
| W11-06 Score | «Үргэлжлүүлэх» | 15 | 0.6 | 0 / 0 / 0 | 5 | 4.0 | 1.5 | 1 + 0 | 0 | 71 (69) | - |
| W12-01 End | reads; «Дуусгах» | 25 | 7.9 | 1.4 / 6.5 / 0 | 9 | 12.5 | 1.5 | 1 + 0 | 0 | 138 (138) | no |
| **Total** | | **1,133** | **361.6** | **118.6 / 162.1 / 46.3** (+ 34.6 aiming) | **298** | **286** | **137.8** | **50 + 11** | **0 in the story; 3 comfort forks; 15 graded; 1 personal** | **4,477 (5,957)** | **the quiz score only** |

Strip notes add about 350 characters (W3-W6) that stand beside the model and are not counted above.

## A.3 Totals and shares

| | Seconds | Share |
|---|---|---|
| Design (plan-u02.js `t.main`) | 1,133 (18:53) | - |
| Reading model (driver) | 866.8 (14:27) = floor 361.6 + reading of page characters 397.1 + inputs 108.0 | floor 42 %, reading 46 %, inputs 12 % |
| Floor (driver) | 361.6 (6:02) | plays by itself 33 %, page held 45 %, lever held 13 %, aiming 10 % |
| Hand does something (generous) | 137.8 | 12.2 % of design, 15.9 % of the model |
| - of it: the trigger held on the lever | 46.3 | 4.1 % of design |
| Hand acts on the world (8 world targets, 7 launch buttons, 11 holds) | 85.3 | 7.5 % of design |
| Reading, unique text | 298 (as paged 397) | 26 % of design, 34 to 46 % of the model |
| Listening | 0 built (286 planned) | - |

By part of the lesson:

| Part | Design s | Floor s | By itself / page held / lever | Unique chars | Acts | Decisions |
|---|---|---|---|---|---|---|
| Arrive (W0) | 100 | 3.6 | 0 / 0 / 0 | 464 | 6 presses | 0 |
| Story (W1-W8) | 763 | 261.4 | 115.7 / 77.3 / 46.3 | 1,952 | 18 presses + 11 holds | 0 (3 comfort forks) |
| End (W9-W12) | 270 | 96.6 | 2.9 / 84.8 / 0 | 2,061 | 26 presses | 15 graded, 1 personal |

The last quarter of the route (W9-W12, 24 % of the design time) is flat panels only and carries 46 % of the unique text,
58 % of the page characters and 52 % of the presses.

## A.4 What the hand actually does

The 50 presses, sorted:

| Kind | Count | Which |
|---|---|---|
| Page turns | 17 | «Дараах», «Үргэлжлүүлэх», «Эхлэх», «Дуусгах», the calm panel's continue, five quiz «Дараах» |
| Answers on a panel | 17 | fit card 1, sort 10, habit 1, quiz 5 |
| Launch buttons on a page | 7 | «Явах» 2, «Бодит цус», «Энд үзэх», «Харьцуулах» 2, «Судсанд орох» |
| World targets | 8 | 5 change the view (body heart, heart artery, two heart rings, body ring), 1 opens a text (the still area of the heart), 2 change the model (the lining patch, the white cell) |
| Tutorial | 1 | the thumb button (calm) |

The 11 holds are all the same act: aim at one 8-degree plate (the hold lever, `src/core/hold-lever.js`: "the student
HOLDS the trigger on it and the story runs forward") and keep the trigger down 4 to 5 seconds. The rate is fixed (0.75
years per second in the close-up), a release only pauses, there is no other direction, no wrong way and no better way.
With the menu's `tap=1` each hold becomes one press and the lesson plays the same.

- Hands never move. Every act is a ray from the lap to a target 1.2 m or more away. No grab, no second hand, no analog
  value, no use of where the hand is. The controller's grip, thumbstick and position are ignored by rule (UI_RULES rule 8).
- Nothing can be done differently. The order is fixed, the lever cannot be mis-held, the wire cannot miss, the balloon
  cannot be over- or under-inflated, the white cell eats by itself after one press.
- Feedback inside the core is neutral by rule. From W4-01 to the end of W6-02 (423 design seconds, 37 % of the route)
  bio's rule "no reward on a step of disease" is built as "nothing but the neutral SND-STATE tone": the student's acts
  in the middle of the lesson get no echo that feels like a result.
- Slow students lose the most active parts: the pace keeper pre-places the wire, drops ride 3, the habit and six of the
  ten cards.

## A.5 The timeline a student lives through

- The first 100 designed seconds are five text pages and the calm panel, with six presses (464 characters), before
  anything alive is in view. The first act on something alive is a press on the heart from 2 m; it starts a 9.8 s glide.
- Longest stretches of the floor with no act possible: 32 s (from «Бодит цус» to the lining press: the rest of the ride,
  two fades, 8 s of held text), 22 s (ride 3 and its fade), 13 s (the term page before step 5), 12 s (each glide; the
  white cell; the text after the lining press), 10 s (four held pages). In designed time they are two to three times
  longer.
- The sort, the habit and the quiz: 89 s of floor (245 designed seconds) for 16 choices and 9 page turns on one flat
  panel, at the end of a headset session, when attention is lowest.

## A.6 Compared with the preview route's mini-games (Scenes 2-5)

What the student did there (all with the same rule: one controller, aim, press, hold; no grab). Measured values: QA run
of the preview main route, `docs/reviews/qa-2026-12-04-T-006-preview.md` (pages, characters, presses, model seconds).

| Mini-game (files) | What the student did | Measured | What worked (by design; never tried with students) | What did not |
|---|---|---|---|---|
| Scanner and names (`scene1.js`, `point-scan.js`; again S3-03, S3-04 in `scene3.js`) | aimed at a moving cell, pressed, chose its name from three buttons | S3-03: 5 pages, 312 chars, 4 presses, 42 s | a real aim at a moving thing; the rare white cell made the count ratio felt | point and click from metres away; the name buttons were a quiz |
| Dye / tracer (S1-08, S2-09, EXTRA) | predicted on cards, pressed once, watched 4 s | S2-09: 5 pages, 284 chars, 4 presses, 32 s | a measurement with an honest label | one press, then a film; offered only to fast students |
| Dials (`dial.js`, `time-dials.js`: magnification, time, age, replay, clock) | one press on the face = one mark = one authored run of 4-12 s | S2-05: 8 pages, 6 presses, 45 s | every run carried its time label | the "press to play a clip" pattern itself; five dials to learn |
| White-cell task (`scene2.js` S2-04, `sim/monocyte.js`) | pressed "go in", aimed and pressed on four droplets, pressed "leave": the cell stays | 7 pages, 420 chars, 9 presses, 67 s | the rule of the game is the rule of the disease, no fail state, the ending is the insight (R5 Q6: the best idea found) | six game presses inside seven pages; droplets taken by a ray from 3 m: clicking, not eating |
| Two life paths (S2-07, later S5-03) | switched one or more of four habit cards, pressed "run", compared two cross-sections | 5 pages, 366 chars, 6 presses, 43 s | a choice changed the model (direction only, F-097 label); the locked heredity card | cards on a panel; the result on a small map |
| Muscle clock and the call (`scene3.js` S3-06) | predicted, stepped a clock dial three times, chose "call" or "wait" | 10 pages, 833 chars, 10 presses, 80 s | the one decision with a consequence in the project's history (a larger scar after "wait", label G-07, both endings survival) | ten pages around one decision |
| Rescue (`scene4.js` S4-01, S4-03..06; `core/catheter.js`, `gauge.js`) | pressed where the artery stops; held "advance" in three stretches; chose a branch at two forks (a wrong one slid back with one kind line); held "inflate" for three ticks in the band; pressed deflate; held the stent; pressed withdraw and contrast | S4-03: 7 pages, 402 chars, 4 presses, 52 s; S4-04: 5 pages, 4 presses, 33 s | real choices with a kind error path; a gauge; a haptic fill | the wire ran at one fixed speed while a button was down; the needle could not overshoot; 27 pages around it |
| Build kit (`scene5.js` S5-05, `core/build-kit.js`) | pressed the bin of the next piece, five times in story order | Update 01 | retrieval of the whole chain with the pieces of the paper model | one press per piece; free placement was cut as "twice the presses" |

Scenes 2-5 together (with both calm pauses and two EXTRA steps): 125 pages, 8,305 page characters, 114 counted presses,
floor 296 s (93 s of it the two pauses), model 1,021 s (17 min). By my count from the step scripts about 30 acts had
something to aim at, choose or get wrong (droplets, scans, forks, holds in a band, the wall and screen targets, the
order of the pieces); the rest were dial steps, next, save and prediction cards. Reading was 54 % of the model time.
The whole Update 01 lesson that the owner judged: 53 step records, 200 presses, 1,616 model seconds (27 min).

Why D-036 cut them. The owner's headset test of Update 01 (2026-12-07): "too complicated and drawn out; children may
get bored; the core message must be short and clear and show up close how the disease forms". The games were never
judged alone: each sat inside 5 to 10 text pages, came with its own instrument (scanner, five dials, slots, gauge,
tracer, cards) and its own explanation, and all of them were played through a ray. D-036 asked for 12-15 minutes,
"fewer presses, more see it than read it". The cheapest way to get there was to delete every game. D-053 then brought
the teacher's content back as pages. Per model minute V4 has 412 page characters against 488 before (16 % less) and
5.0 inputs against 6.7, but the acts with something to aim at, choose or get wrong fell from about 30 to none: what
remains are 8 presses on world targets and 11 holds of one lever.

The lesson of this history for V5: the games were right and the wrapping was wrong. Keep the acts, delete the pages
around them, and let the hand do the act itself instead of pointing at it.

## A.7 Compared with D-046's own target

D-046 (1): "far fewer text screens and multiple-choice steps; the student mostly LOOKS and ACTS with the controller (aim,
press, hold, steer). Text is a short line at most; quizzes and long explanations move to the worksheet and the teacher."

| D-046 asks | V4 as built |
|---|---|
| mostly looks and acts | by the model the student mostly reads (46 %), then waits or watches (42 %), then presses (12 %) |
| far fewer text screens | 82 pages; eleven of them are held on screen by the build for 2 to 11 s |
| far fewer multiple-choice steps | 16 choice pages in VR (10 sort, 1 habit, 5 quiz), reopened by D-053 |
| text a short line at most | 4,477 unique characters; eight three-line panels in W4-W7 |
| "steer" | never built |
| the ride is the WOW | two rides, 48 s of motion, three presses |

V4 meets D-046 in W1-W3 (235 unique characters in 165 designed seconds) and leaves it from W4 on. The route's history
shows where the text came from: V3.1 main was designed at 748 s; V4 added 385 s, of which 270 s are the end panels
(W9-W12) and the rest the goal pages, the step explanations and the embolus page.

## A.8 Verdict: why a 13-15-year-old calls V4 "a recording"

1. Nothing depends on the student. Every act is a "continue" in disguise. "The student starts each step" turned out to
   mean "the student presses play five times".
2. The main verb is "hold to play". 46 seconds of the lesson are a finger keeping a button down while a film of fixed
   speed runs. A film that stops when you let go is still a film.
3. The hand never touches the subject. In a headset a child expects hands; here a finger moves a ray from the lap, and
   84 % of the presses land on panels and buttons. R14's draft reading of the one controlled test of exactly this
   (Johnson-Glenberg and others 2021; abstract level, age of the sample not given): learners who watched a playback in
   a headset did worst of four groups, worse than watching on a desktop; the authors suggest that a headset raises the
   expectation of control. R5 Q5 had the same warning: a passive VR biology lesson taught less than slides until
   summarising pauses were added (Parong and Mayer 2018).
4. For each second of doing there are two to three of reading and two to three of watching or waiting (reading model).
   The longest wait is 32 s even for the fastest student.
5. No stakes and no echo. Nothing can go better or worse before the quiz, and the middle 37 % of the route is silent by
   rule. The rule (no reward for disease) is right; building it as "no reaction at all" is what hurts.
6. It opens with 100 seconds of panels and closes with four minutes of worksheet on a flat screen.
7. Every word is on screen. With no recorded voice the student's eyes leave the model to read 4,477 characters beside it.

In short: D-036 shortened the lesson by removing its games, and D-053 refilled it with text. V4 is three good
animations (the approach, the ride, the section) inside a slide deck.

---

# PART B - Concepts

## B.0 What every concept keeps, and the shared hand grammar

The teacher's spine (D-053), binding in all four concepts:

- Objective: students discover the causes of coronary artery narrowing and learn ways to prevent it.
- Outcomes O1 where the coronary arteries are and what they do; O2 healthy against narrowed artery; O3 the narrowing
  in order; O4 habits that protect.
- The five steps in bio's wording: «Алхам 1: Дотор давхраа муу ажиллана», «Алхам 2: Холестерин ханан дотор
  хуримтлагдана», «Алхам 3: Цагаан эс оролцож, товруу үүснэ», «Алхам 4: Товруу томорч, судас нарийсна», «Алхам 5: Товруу
  хагарч, бүлэн үүснэ». Order fixed 1 -> 5.
- Key terms in their approved first-use forms: «зүрхний титэм судасны нарийсал», «артерийн судасны хатуурал
  (атеросклероз)», «зүрхний шигдээс (инфаркт)», «цусны бүлэн (тромб)», «эмбол».
- The ten risk factors of SCRIPT 45.2 under bio's two headings; the five questions with the key 1 б, 2 а, 3 в, 4 а, 5 в.

Stay in all four concepts, unargued: no locomotion beyond D-047's approach and ride (the hands move things, never the
student or the world); no gore; a main route of 12-15 minutes inside the 28 / 30 minute caps; every student line in
Mongolian Cyrillic through bio and SCRIPT; Calm one press away; a skip path for every beat.

Bio's rules that stay (teacher-spec 1.3 and earlier rulings), and what they mean for games:

| Rule | Consequence for a hands-on design |
|---|---|
| No score, reward sound or cheerful cue for a step of disease; praise goes to skill, rescue, learning, healthy choices | The student is never the disease. The student is the scientist, the body's helpers, the doctor, the person who chooses. Disease progress is what the model does, never the student's achievement. Feedback (the model reacts, a neutral tone, a haptic tick) is not reward and must be rich; bio confirms the line between the two |
| The student builds a MODEL of what happens in many people over decades; step 5 is the "what if"; the grandfather has a narrowing, not a heart attack | No "save grandfather from his heart attack". Any emergency is a model or a training case |
| Particles go THROUGH the lining INTO the wall, never onto its surface; white cells come from the blood; the wall bulges outward first | The hand never pushes a particle through the lining, nothing "sticks" on the lining, and plaque is never placed on the surface. What "the lining works less well" may show within minutes is an artery that widens less on effort (F-235) |
| "More fat keeps arriving than they can carry away" (F-074, SH-04); new row F-238: a filled cell "moves less and stays" (label: seen in cell cultures and in mice), and the ending is decided by the SUPPLY of cholesterol, not by the player's skill; no points for swallowing | M-11's "you cannot leave" becomes "moves less and stays". A game the student could win by speed would teach "the cell did not try hard enough": with a high supply the cell fills however well the student plays, with a low supply it keeps up and can leave. That is a game played twice |
| The blocked area "barely contracts", shown by the supply overlay, "never a tissue colour change" (SCENES V.6 row V5-05, D-040 (1), F-189); new row F-224: in real time the overlay comes at once, the motion falls over about 10-30 s and starts to return about 17 s after release; the beat in the hand may weaken to about two thirds for the main LAD and never stops | M-03 as written ("the muscle pales") is wrong. A pinched artery marks its area with the overlay and its motion weakens slowly. It is a model of "too little blood", never "you gave the heart a heart attack"; on release one line is required: a real blockage does not go away like this, so the call comes first |
| Risk factors change growth in DIRECTION only, with the F-097 label; every switch is towards the healthier choice (S-3); new row F-232: risk is shown for a GROUP of 100, never as one twin with one fate; only a whole published contrast is shown as counts | The student never gives the model a bad habit. A typical load is given; the hand only removes or treats. "Which twin gets the heart attack" is out; "about 11 of 100 against about 5 of 100", redrawn at every run, is in |
| No counter of dying muscle, no alarm tone, no minutes as a deadline (F.5 item 6, F-114, G-07); new row F-229: a bar in four steps reached by the student's ACTION; no leaderboard of saved muscle; even the fastest class saved about half | M-16 as written (a per-cent score driven by a clock) is out. A result bar after the rescue, moved by what the student did (called at once ... waited), is in; stars go to actions, never to an outcome of the disease |
| No gore; the tear is side-on, at a distance, announced (RC-15) | The tear happens on the big model after its cue, never in the hand |

Rules of the evidence, from R5 Q5-Q6 and the R14 draft (DR-1..DR-10; draft, to be fact-checked):

- In a headset the student manipulates, never only watches (DR-1). The hand act must be the idea itself (DR-2).
- Controls must cost almost no thought: two verbs in the first minutes, one new verb at a time (DR-3). Some hands-on
  designs taught less than watching because the interaction itself was a load (Khorasani and others 2023); more body
  movement lowered learning in one field study (Queiroz and others 2023). Small, meaningful hand acts are the supported
  kind.
- Guided, not free: a fixed order of small sandboxes with one question each (DR-5). Predict first, produce something at
  the end (DR-6). A few small real choices (DR-7). Game layer = goal, feedback that explains, visible progress, a second
  try; no public ranking, no countdown (DR-8).
- Judge by a pre / post question set, not by enjoyment (DR-10; Cellverse: interactive, liked, no measured gain).

The shared hand grammar (my proposal; xr rules on it):

- The gloves. Each tracked controller is drawn as a simple glove (M-01). ONE finger does everything: the trigger. A
  press at a thing = take it (it stays on the glove until it is placed; nothing is ever dropped or lost). A squeeze =
  an analog amount (0 to 1) that the thing shows at once. A drag = moving the hand while the trigger is down (measure,
  wipe, push, turn). The grip button is an alias of the trigger. The thumb button stays Calm. (The xr review has the
  same mapping, "trigger OR grip takes; the trigger alone squeezes", but carries while the finger holds and offers
  "press to take, press to let go" as the option; for first-time users I would make that option the default: a device
  question.)
- The tray. Everything the hands work on comes to a still tray in front of the chest, inside the reach envelope (the
  xr review, part 3.1, re-derives UI-70's envelope from child data: the palm 0.16-0.27 m in front of the eye plane and
  0.18-0.38 m below the eye; nothing interactive between 0.6 and 1.0 m), placed from the hands' rest pose at the fit
  check. The big model (body, section, close-up at 1.2 m or more) is a linked display: what the hands do on the tray
  happens there too ("do near, see far"; the xr review's "hands near, stage far"). No text is nearer than 1.0 m.
- One hand is enough. Every beat can be done with one controller in either hand; a second hand makes it easier, never
  necessary. An assist mode keeps today's ray (aim, press, hold) for every beat: for a student who cannot reach, a
  lost controller, and the desktop driver.
- No large or fast movement. Gestures stay in a box of about 30 x 30 x 25 cm. No act is scored by speed (UI-71 stays).
- No text tutorial. A translucent ghost hand shows each new gesture once while the voice says it in three seconds.
- Every change the hand causes is shown by shape or motion, with a sound and a haptic tick; never by colour alone.

Voice and text (D-050): the owner's voice carries the instruction (3 s, before the act) and the explanation (6 s at
most, after the act, while the result is in view). On screen: at most ONE caption line of 40 characters per beat (the
key term or the verb), the step plate, the computed strip values. Budget for a whole main route: story captions 900
characters or fewer (V4: 1,952), check 600 or fewer if it is in VR (V4: 2,061), narration 160 s or less (V4 plan: 286).
Until the recordings exist the one caption line must carry the beat alone, which forces the brevity.

The scoring model (all four concepts): a private result card at the end with three positive lines: what you found
(predictions made and tests done, never "right"), the rescue (a bar in four steps reached by what the student did, with
the G-07 label: F-229), your choices (what was changed in the model, the habit you keep), plus the quiz score. Nothing
counts plaque, droplets or clot. No timer on screen, no ranking. The class may add its ACTIONS on the board as one
class total (how many called at once, which factors were changed); never saved muscle (F-229).

## B.1 Concept 1: «Аврах дуудлага» (The rescue call) - a mission

Frame: the student is a trainee of the heart team; the case is a training case on a simulator (a model patient, not the
grandfather). The emergency comes first, the cause is found by going back in time, then the student returns and
operates, then prevents (M-22, M-13, M-14, M-15, M-16 changed).

Hook (first 60 s): after the fit check a soft call sign and one line: "Training case: pain in the middle of the chest.
What first?" A keypad is on the tray; the student pokes 1-0-3. The team "arrives": the wire handle is in the hand; the
first push moves the wire inside the glass body. By second 60 the student has called and is feeding a wire.

| Beat | The student's verbs | s | Hand s (est.) |
|---|---|---|---|
| R0 Fit, calm, tray | press | 45 | 10 |
| R1 The call | poke 1-0-3 | 40 | 25 |
| R2 Where must the wire go? The heart model: find the coronary artery, squeeze it shut | take, squeeze | 60 | 40 |
| R3 Wire to the heart through the body's arteries, two forks | push (drag), twist | 80 | 60 |
| R4 "Why is it blocked?" Ride into the artery, back to age 15 | squeeze (true blood) | 20 | 5 |
| R5 Five flashbacks, one per step: effort test; release test; be the white cell (60 s); time wheel and measure; platelet crew | take, place, squeeze, turn, drag | 275 | 150 |
| R6 Back to now: balloon, stent | squeeze | 60 | 40 |
| R7 Flow returns; the result bar | - | 20 | 0 |
| R8 Could it be prevented? Pull risk tokens off, run again | take, turn | 90 | 60 |
| R9 Five questions by touching (or paper) | take, place | 75 | 40 |
| R10 Thanks, the call line | press | 20 | 0 |
| Total | | 785 (13:05) | 430 (55 %) |

- Decides: call or wait; which branch at each fork; how hard to squeeze the balloon; when to leave as a white cell;
  which tokens; which habit.
- Better or worse: the rescue bar (four steps, F-229; every step is survival; moved by what the student did: called
  at once or waited, wrong branches, pressure outside the band; never by seconds); the second run (after tokens are
  pulled). By F-230 the model's clock is already running, unreadable, when the scene opens: the call does not start it.
- The five steps by doing: as flashbacks, 55 s each, in order: the same acts as concept 3 but shorter.
- Voice / text: a team voice ("doctor"), the most voice of the four concepts (about 180 s); captions only for terms.
- Quiz: by touching in VR on main, paper on short.
- Replay: do the rescue with fewer detours; try the other branch.
- Teacher: frames the class as the heart team in training; after the headset asks "what delayed your rescue?" and
  "which step came first?"; adds up the class's actions on the board (never saved muscle: F-229).
- Risks: (1) sensitivity: an emergency as the frame cannot be skipped by the teacher's Scene 3 preset; F.5 item 6
  forbids an alarm tone and a counter of dying muscle; (2) the teacher's objective (cause and prevention) becomes the
  middle of a doctor story, and the rescue is outside her outcomes (C-15); (3) wire navigation through the body is new
  art, new xr and a new FACTS need (the path from the wrist); the highest build cost; (4) a story theme adds interest
  but no learning in short sessions (R14 draft: Adams and others 2012).
- Rules that must change: UI_RULES rule 8, UI-60, UI-70, UI-42, UI-71, UI-77 (wording); F.5 item 6 and AGENTS "Scene 3
  can be skipped" (the frame); bio 1.3 item 6 (re-ruling of the "what if" as a training case); SCENES D "no points".

## B.2 Concept 2: «Ихэр туршилт» (The twin experiment) - a laboratory

Frame: the student is a scientist. A hundred pairs of model twins, 15 years old, in two groups А and Б with the same
arteries and the same typical load of risk factors (given, not chosen). The student changes the load of group Б,
predicts, turns time, then opens one typical artery of each group to find out why (M-06, M-07, M-09, M-17, M-18; M-05
only if a branch model is ever built). Bio's new row F-232 sets the form: a group of 100, never one twin with one fate.

Hook (first 60 s): two load boards and two typical artery models А and Б on the tray; behind them two groups of 100
small figures. "Same today. Change something for group Б." The student pulls tokens off Б's board (away from tobacco
smoke, moves regularly, healthy food), points at the group that will have more people with a heart event, then takes
the time wheel and turns. With one token changed the answer is "fewer" (F-097 label); with the three, counts appear
("about 11 of 100 against about 5 of 100", with the study's own scope: ten years of middle age, people with a strong
hereditary risk). Turn again: other figures are marked, the counts stay about the same: chance, not fate. Then: "Open
the arteries. Find the reason."
(Superseded 2026-12-12 by bio ruling R-1, D-059: the count is FIXED by the number of healthy habits, 11 / 9 / 7 / 5 of
100, the same on every run; a rerun redraws only WHO is marked. "About the same" was wrong: a drawn count was tied or
reversed in one run of three for a one-habit difference. As built: SCENES part Y.5.)

| Beat | The student's verbs | s | Hand s (est.) |
|---|---|---|---|
| L0 Fit, calm, tray | press | 45 | 10 |
| L1 The two groups: change the load of one, predict, turn time, read the counts | take, point, turn | 75 | 50 |
| L2 The heart model: where these arteries are, what they do | take, squeeze | 50 | 35 |
| L3 Test 1 (step 1): effort test: does the artery widen when the heart works harder? | squeeze | 55 | 30 |
| L4 Test 2 (step 2): release a particle at the healthy lining and at the site | take, place | 55 | 30 |
| L5 Test 3 (step 3): the white-cell test | take, squeeze | 80 | 55 |
| L6 Test 4 (step 4): measure the channel at 45 and 65; try to wipe the plaque off | turn, drag | 80 | 50 |
| L7 Test 5 (step 5, "what if"): the crack, the platelet test, the clot, the heart | take, place | 90 | 40 |
| L8 Repair: balloon and stent (wire in place) | squeeze | 50 | 30 |
| L9 Run again: try to pull every token (the locked ones stay), turn, read the groups again; compare the two arteries | take, turn | 100 | 70 |
| L10 Five questions by touching (or paper) | take, place | 60 | 35 |
| L11 Thanks, the call line | press | 20 | 0 |
| Total | | 760 (12:40) | 435 (57 %) |

- Decides: what to change for group Б; every prediction (by pointing, unscored); where to test and measure.
- Better or worse: the count of group Б (fewer; with the three healthy tokens the published 5 against 11 of 100); the
  typical artery of the group at 65 (smaller, direction only with the F-097 label); the discovery log.
- The five steps by doing: five tests, each "predict, test, see", in order.
- Voice / text: a calm lab voice; one caption per test (the step title); numbers the student measured stay on the model.
- Quiz: by touching (question 5 is "pull the factor that can be changed"); paper on short.
- Replay: every run of the wheel marks other figures; other tokens; a class can compare which change did what.
- Teacher: predict-test-explain is her own method; the worksheet takes the student's two measurements and three
  predictions; class talk "risk is a chance, not fate".
- Risks: (1) outside the one published contrast the model answers only "more" or "fewer", which a quick student may
  call fake; (2) tokens are the closest thing to judging a family: strict wording, "nobody's fault" said once, never a
  bad habit added, never a number for the student or a family (F-232); (3) the least drama of the four; (4) a branch
  model for a real dye test (M-05) does not exist.
- Rules that must change: UI_RULES rule 8, UI-60, UI-70, UI-42, UI-71, UI-77 (wording); SCENES D "no points" (the
  result card). J.22 ruling 4 stays (the wheel turns forward only).

## B.3 Concept 3: «Чиний гарт» (In your hands) - the body's helpers, two rounds

Frame: "Today the artery is in your hands." The student does each step as the one who acts in it: holds the heart,
tests the lining, is the white cell, turns time and measures, is the platelets, is the doctor, and then is the person
who chooses: the risk tokens come off and the same job is played again with a lighter load. The through-line a child
can retell: the body tries to help twice, and twice the help makes it worse; less load makes the help work (M-02, M-03,
M-11, M-13, M-15, new N-27, N-28, N-29).

Hook (first 60 s): the glass body stands 2 m away, its heart beating. On the tray a linked copy of that heart, life
size (F-226). "Take it." At second 15 the student feels the beat in the hand (one haptic tick with every beat, F-226).
"Find the vessels on its surface: the coronary arteries. They feed the heart muscle." (existing SCRIPT rows
V2-02.fbr.2, W2-01.cap.3). "Squeeze one shut, slowly." At second 40 the artery narrows under the fingers; more than
half shut and nothing happens (F-065); shut, the area beyond it is outlined at once, in the hand and in the body, and
over the next 20 seconds its motion fades (real time, F-224; the squeeze latches, so no finger has to hold that long).
Let go: the outline clears, the motion comes back slowly. "A real blockage does not let go like this. What could block
an artery from the INSIDE?" That question is the lesson.

| Beat | The student's verbs | s | Hand s (est.) | Outcome / step |
|---|---|---|---|---|
| H0 Fit, calm, tray | press | 45 | 10 | - |
| H1 The heart in your hands | take, squeeze | 100 | 55 | O1; the meaning of a blockage |
| H2 Ride into that artery; squeeze = real blood | squeeze | 30 | 10 | O2 (healthy) |
| H3 Effort test: squeeze = the heart works harder; does the artery widen? | squeeze | 45 | 25 | step 1 |
| H4 Release test at two places; time wheel 15 -> 25 | take, place, turn | 60 | 40 | step 2 |
| H5 Be the white cell (round 1, the typical supply) | take, squeeze | 90 | 70 | step 3 |
| H6 Time wheel 25 -> 65; measure at 45 and 65; wipe test; the term | turn, drag | 90 | 55 | step 4, O2 |
| H7 "What if": the crack; be the platelets; the block; the heart model again: the picture of your squeeze, and no hand can let go; the embolus (8 s) | take, place | 100 | 50 | step 5 |
| H8 Rescue: the call (1-0-3), push the wire, squeeze the balloon, the stent stays | poke, drag, squeeze | 105 | 75 | extension |
| H9 Round 2: pull the risk tokens off (two are locked), be the white cell again with a low supply, the artery at 65, the two groups of 100; keep one habit | take, squeeze | 120 | 85 | O4, risk factors |
| H10 Five questions by touching (or paper) | take, place | 70 | 40 | the check |
| H11 Result card, thanks, the call line | press | 25 | 0 | - |
| Total | | 880 (14:40); 810 (13:30) with the quiz on paper | 515 (59 %) | |

Short route for station classes (about 9:00): H1 80 s, H2 as a fade, H3 and H4 as one test 60 s, H5 75 s, H6 70 s, H7
80 s, H8 60 s with the wire in place, H9 60 s with four tokens and no replay, the quiz on paper. Demo for a jury (about
6:50): H1, H5, H6, H7, H8, H9 in their short forms.

- Decides: how far to squeeze the artery; where to test; when to try to leave as a white cell; where to measure; call
  or wait; how hard to squeeze the balloon; which tokens; which habit to keep. About 25 choices, 8 or more with a
  visible consequence.
- Better or worse: round 2 against round 1 (the student's own two results side by side: the wall after the same job
  with a lower supply; the group of 100 with fewer marked figures); the rescue bar; the quiz score. Round 1 cannot be
  "won" and is never blamed ("more arrived than one cell can carry away": the same sentence that takes the blame off
  a patient). This is bio's own rule for the game (F-238 (5)): the supply decides the ending, not the player's skill.
- The five steps by doing:

| Step (bio's title) | The act | What the hand learns |
|---|---|---|
| 1 Дотор давхраа муу ажиллана | squeeze = the model's heart works harder (the one "stairs" state): a healthy artery widens a little with the flow; with the typical load on the board (the four causes of bio's line) it widens less; the lining cells at the branch site are seen rounded, whole | the lining is whole but does its work less well (my reading of F-235 and F-218; bio to rule) |
| 2 Холестерин ханан дотор хуримтлагдана | release a particle at the healthy lining (carried through, few stay) and at the site (carried through, more are held inside); turn time: they gather | INSIDE the wall; more where the lining works less well |
| 3 Цагаан эс оролцож, товруу үүснэ | as the white cell: squeeze through between two lining cells, swallow droplets; more arrive than can be taken; the cell grows, moves less and stays, and calls others (F-238) | the helper becomes part of the plaque |
| 4 Товруу томорч, судас нарийсна | turn the wheel; measure the channel at 45 (as wide as before: the wall bulged outward) and at 65 (narrowed); try to wipe the plaque off (nothing comes off) | bulge first, narrowing later; inside, not on |
| 5 Товруу хагарч, бүлэн үүснэ | after the announced crack, as the platelets: place three on the crack; the plug then grows by itself and closes the channel; the heart model shows the picture of the squeeze from the hook, and this time no hand can let go | the repair blocks the artery; clot, then heart attack |

- Voice / text: voice for every instruction and explanation (about 35 lines, 160 s); one caption line per beat; step
  plate; strip values. Touching any structure says its name (M-24, no collecting).
- Quiz: by touching in VR on main (the same five stems and key; each answer is an object or a place with bio's short
  form as its label); on paper for short and station classes.
- Replay: round 2 is built in; a second visit can pull other tokens or squeeze the artery to other degrees.
- Teacher: before: names on the board and the three hand verbs shown with a controller ("take, squeeze, drag"). After:
  "what did your white cell do, and why did it stay?", the two measurements onto the worksheet, the five steps on the
  paper model, the five questions; one class total of actions.
- Risks: (1) ten beats with different acts is the same complexity trap as Update 01 unless the three verbs and the tray
  stay the same throughout; (2) bio's rulings: the new rows already set the conditions for the squeeze test (F-224) and
  the white cell (F-238); still to rule are the platelets by hand, the effort test as step 1's act and the wording of
  round 2 (B.7); (3) real-time physiology makes waits: about 20 s for the muscle to weaken in H1; the voice must use
  them; (4) work at the tray is nearer than anything in the lesson so far (comfort is a device check with an adult
  first); (5) the build is large (B.5), so it must be built beat by beat with V4 as the fallback.
- Rules that must change: UI_RULES rule 8, UI-60, UI-70, UI-42, UI-71, UI-77 (wording), SCENES D "no points"; D-040 gets
  a note (the hand model is a linked copy, the heart stays in the body). Stay: UI-74 (no hand tracking), UI-67's 5 s
  limit, J.22 ruling 4, RC-15, F.5.

## B.4 Concept 4: «Гараараа бүтээ» (Build it by hand) - the model maker

Frame: the teacher's item 5 taken literally: "students carry out the narrowing themselves". A large artery model and a
kit of pieces like the class's paper model; the student builds the five steps in order with the hands, and each placed
piece comes alive (M-20, M-07, M-17).

Hook (first 60 s): two short artery pieces on the tray, age 15 and age 65. "Take one in each hand. Look through them."
One is wide, one narrow. "What happened in between? Build it."

| Beat | The student's verbs | s | Hand s (est.) |
|---|---|---|---|
| B0 Fit, calm, tray | press | 45 | 10 |
| B1 Two arteries in two hands (15 and 65) | take, turn | 60 | 40 |
| B2 The heart model: where they sit, what they do | take, squeeze | 45 | 30 |
| B3-B7 Build steps 1-5: take the right piece, place it in the right layer; the model plays that step | take, place | 350 | 200 |
| B8 Test your model: the "what if" crack, the clot, the heart | squeeze | 60 | 20 |
| B9 Repair kit: balloon and stent | take, squeeze | 55 | 35 |
| B10 Build the healthier version: tokens off | take | 70 | 45 |
| B11 Show it on your model: five questions (or paper) | point, take | 60 | 35 |
| B12 Thanks, the call line | press | 20 | 0 |
| Total | | 765 (12:45) | 415 (54 %) |

- Decides: which piece comes next (a wrong one is an unscored prediction: bio 1.3 item 1) and WHERE it goes: the
  cholesterol piece set on the surface slides off, under the lining it stays.
- Better or worse: little. Placements are right or tried again; the healthier version is smaller.
- The five steps by doing: assembly in order, and the layer a piece is placed in carries the science: (1) the "works
  less well" marks onto the lining cells at one place, the lining left whole; (2) cholesterol pieces under the lining,
  never on it; (3) white cells from the blood side, through the lining, to the cholesterol; (4) more core, the cap
  piece, and the wall bulges outward before the channel narrows; (5) in the "what if", platelets and threads onto the
  crack only.
- Voice / text: voice; the piece names as one-line captions.
- Quiz: "show it on your model" by pointing; paper on short.
- Replay: low.
- Teacher: the VR model and the paper model are the same model; the easiest concept to connect to group work.
- Risks: it is assembly by instruction: correct, calm, the least exciting; pieces are static symbols; the WOW of the
  ride and the living wall is used least.
- Rules that must change: UI_RULES rule 8, UI-60, UI-70, UI-42, UI-71, UI-77 (wording).

## B.5 The four concepts side by side (estimates)

| | 1 Rescue call | 2 Twin experiment | 3 In your hands | 4 Build it |
|---|---|---|---|---|
| The student is | a doctor in training | a scientist | the body's helpers, then the doctor, then the chooser | a model maker |
| Main route | 13:05 | 12:40 | 14:40 (13:30 quiz on paper) | 12:45 |
| Hand-active share | 55 % | 57 % | 59 % | 54 % |
| Choices with a consequence | 6 | 5 | 8 | 2 |
| Stakes | rescue bar | the counts of the two groups | round 2 against round 1; rescue bar | almost none |
| Fit to the teacher's objective (cause, prevention) | middle of a doctor story | strong, calm | strong: cause by doing, prevention by replay | strong for O3, weak for O4 |
| Fun for 13-15 (1-5, my judgement) | 5 | 3-4 | 5 | 3 |
| The hand act is the idea | high in the rescue, medium in the flashbacks | high | highest | medium |
| Bio risk | high (frame, F.5) | medium (tokens) | medium (four re-rulings) | low |
| Classroom risk | medium | low | medium (near work, most gestures) | low |
| Build (rough, all owners, to a device-checkable route) | 20-24 days | 14-16 days | 16-20 days | 10-12 days |
| Reuses | body, heart, section, catheter logic | section, close-up, sims, cards | heart states, close-up, monocyte sim, clot sim, catheter gauge | section states, build-kit logic |

## B.6 Mechanics catalogue

Fun = my judgement for ages 13-15 (1-5). Fit = how much the gesture is the learning point (1-5). Build: S = up to 2
days of one owner, M = 3-5 days or two owners, L = more. Classroom risk: L / M / H for 30 seated students.

| Id | Mechanic | Fun | Fit | Build | Class risk | Verdict |
|---|---|---|---|---|---|---|
| M-01 | Hands in the world | 4 | enabler | M | M | KEEP as gloves with one finger (the trigger), sticky take, the tray, a ray fallback |
| M-02 | Hold the beating heart | 5 | 4 | M | L-M (near view) | KEEP as a linked copy, life size, one haptic tick with every beat (D-040; F-226: the heart is never "taken out" of the body). The first slice |
| M-03 | Pinch a coronary artery | 5 | 5 | M | L | KEEP, changed (F-224): analog squeeze with the true dose-response (F-065: nothing at rest until nearly shut); the overlay at once, the motion fading over 10-30 s and returning slowly, in real time; never paling; the beat never stops; only the LAD's area has a firm edge (F-225); the line about the call on release |
| M-04 | Be the heart (squeeze in rhythm) | 4 | 2 | S-M | L | NOT on the main route: pumping is prior knowledge and the squeeze is needed for the pinch. Bio allows it as "you set the beat" (F-226; its true surprise: the left coronary artery fills when the heart relaxes): an EXTRA for a student who is ahead |
| M-05 | Dye test | 3 | 4 | L | L | LATER: true only at a branch, and no branch model exists. Step 1 uses N-43 |
| M-06 | Twin experiment | 4 | 5 | M-L | M | KEEP, changed: never give a bad habit (S-3); a group of 100, never one twin with one fate (F-232, N-41); direction only outside the published contrast (F-097). In the recommendation as two rounds of one model (N-28) with the two groups at the end |
| M-07 | Measure it yourself | 3 | 5 | S-M | L | KEEP: outcome 2 by the student's own numbers; they go onto the worksheet |
| M-08 | Cap test (press a thin and a thick cap) | 4 | 3 | M | M-H | NOT as written: a finger push is the wrong load (F-237) and the tear must stay far and announced (RC-15). Bio's true form (the same beat loading two plaques, or a pull test of two strips) is an EXTRA for later; step 5 on the main route uses N-27 |
| M-09 | "Can you wipe it off?" | 3 | 5 | S | L | KEEP: 15 s, kills the pipe-scale picture, serves question 3. Conditions of F-236: the tool never scrapes the lining; the hopeful half in the same beat ("it can be slowed, a little shrunk and made safer") |
| M-10 | Do the exercise (pump your arms) | 4 | 3 | S | H | DROP as arm pumping for classes: 30 seated students swinging controllers; UI-71; more movement lowered learning in the one field test (R14 draft). Its true core (F-235: on effort a healthy artery widens; with smoke in the air it widens less) is kept as the squeeze of N-43 |
| M-11 | You are the white cell | 5 | 5 | M-L | M | KEEP as the core, on F-238's conditions: from the blood, between the lining cells; grows, "moves less and stays" (label); no points, no reward cue; the supply decides the ending, not skill; played twice (N-28) |
| M-12 | A ride with a job (tag cells, carry oxygen) | 3 | 2 | M-L | M | DROP: cell types are off the spine; carrying oxygen is false inside the artery ride (F-227: nothing is exchanged through an artery's wall; true only as a route on the body from the lungs to the heart muscle); targets in a moving world are the known sickness trigger (xr review). The ride gets N-30 |
| M-13 | Call 103 on a keypad | 3 | 5 | S | L | KEEP, 10 s: the life skill as a motor act. F-230: the keypad takes exactly the one number string; the model's clock is already running when the scene opens (the call does not start it); signs as pictograms on a seated, faceless figure; nothing else is taught as first aid |
| M-14 | Guide wire by hand | 5 | 5 | M-L | M | KEEP short (a gentle push through the clot; against the wall the wire only stops: F-228); twist steering at the fork of the front and side branch only in concept 1. Off the teacher's outcomes, so never the first slice |
| M-15 | Balloon by squeeze | 4 | 5 | S-M | L | KEEP: analog pressure in a band, three ticks; the gauge logic exists (`catheter.js`). F-228: above the band the gauge only refuses; the haptic resistance is a model cue |
| M-16 | Score = muscle saved by the clock | 4 | 4 | S | H as written | CHANGE to N-37 (F-229): no live counter, no number driven by the clock, a bar in four steps after the rescue |
| M-17 | Sort by dropping into bins | 3 | 3 | S | L | MERGE into N-29 |
| M-18 | Build a healthy day | 3 | 3 | M | M | MERGE into N-29 and "keep one habit"; no day planner (judging food and families) |
| M-19 | The quiz as actions | 3 | 3-5 | M | L | KEEP as the `quiz=vr` form: questions 1, 3, 5 become real acts, 2 and 4 a pick among three objects; the paper quiz stays |
| M-20 | Build the plaque from parts | 3 | 4 | M | L | Concept 4. In the recommendation only as N-36 on paper |
| M-21 | Mixed-reality opening | 4 | 1 | M-L | H | LATER experiment: session mode, clear and fog rules, unknown frame cost, classmates in view, permission prompts (R14 draft Q2) |
| M-22 | A voice and a mission ("save grandfather") | 4 | 2 | M | M-H | Voice: KEEP (D-050). The mission only as a training case (concept 1); the grandfather never has the heart attack |
| M-23 | Game feel | 5 | enabler | M | L | KEEP: every act answered by the model, a sound and a haptic tick; a goal per beat; the result card. No leaderboard (C-5); N-38 instead |
| M-24 | Touch a thing to hear its name | 2-3 | 4 | S | L | KEEP as a quiet affordance for the key terms; no "collect all" |
| M-25 | Less text | - | enabler | S | L | KEEP as the hard budget of B.0 |
| N-26 | Linked copy: do near, see far | - | enabler | S-M | L | NEW: the tray copy drives the big model |
| N-27 | Platelet crew: plug the crack, the plug closes the artery | 4 | 5 | M | M | NEW for step 5 (F-101: stuck platelets call more; F-107); placement only on the exposed surface; needs bio |
| N-28 | Two rounds: the same job with a lower supply | 4 | 5 | M | M | NEW: cause and prevention in one loop. Bio's F-238 (5) states the same rule (high supply: the cell fills however well one plays; low supply: it keeps up and can leave); the wording of round 2 still needs bio |
| N-29 | Pull the risk tokens off; age and heredity are locked; pressure, cholesterol, diabetes get a "treated" mark | 3 | 4 | S-M | L-M | NEW: the teacher's list sorted by trying |
| N-30 | Real blood by squeeze: the hand sets the density in the ride | 3 | 3 | S | L | NEW: gives the ride one act; replaces the «Бодит цус» button |
| N-31 | Release test at two places | 3 | 4 | M | L-M | NEW for step 2; the hand lets go AT the lining, the lining cell carries the particle through, more are held inside at the site. (A "stick" test on the surface was dropped: particles never lie on the lining) |
| N-32 | Time wheel, forward only, «1 эргэлт = 10 жил» | 4 | 4 | S-M | L | NEW: replaces the hold lever for time |
| N-33 | Ghost hand and voice instead of text tutorials | - | enabler | S | L | NEW |
| N-34 | The callback: the clot does what your fingers did, and no hand can let go | - | 5 | S | L | NEW: ties step 5b to the hook |
| N-35 | Navigator card on paper for a partner | 3 | 3 | S | L | NEW for classes with fewer headsets (R5 Q6) |
| N-36 | Explain back: the five steps in order on the paper model | 3 | 4 | S (paper) | L | NEW: the produced thing of DR-6 |
| N-37 | Rescue bar in four steps, reached by what the student did, shown after the rescue | 4 | 4 | S | M | NEW, replaces M-16; F-229's fill levels; label G-07; a teacher preset for one ending; the fastest step still shows about half: prevention beats rescue |
| N-38 | Class total of actions instead of a ranking | 3 | - | 0 | L | NEW: how many called at once, which factors were changed; never a total of saved muscle (F-229) |
| N-39 | Effort test with the narrowed artery at 65: rest against the "stairs" state (70 / 100 a minute) | 4 | 5 | M | L | NEW, EXTRA: "a narrowing is not a blockage" by doing (F-187); the world's `stairs` heart state exists. Only that moderate state: F-235 forbids a model with a large narrowing made to sprint |
| N-40 | Assist mode: every beat by ray, one hand | - | enabler | S-M | L | NEW, required |
| N-41 | Two groups of 100: risk as counts; every run marks other figures | 3-4 | 5 | M | M | NEW, bio's form of M-06 (F-232): "about 11 of 100 against about 5 of 100" with the study's scope words; never 0 or 100; nobody dies on screen |
| N-42 | Blood-pressure cuff on the model's arm (pump by squeezing, listen, read) | 3-4 | 4 | M | L | NEW, bio's own idea (F-239): the first risk factor cannot be felt, only measured. An EXTRA or a station task; "about 120 over 80 (adults)", never the student's own pressure |
| N-43 | Effort by squeeze: the heart works harder, a healthy artery widens a little, a loaded one widens less | 3 | 4 | M | L | NEW for step 1, my reading of F-235 ("this is exactly step 1") and F-218 (widening on demand is how a lining that works less well is measured); needs bio; one fixed effort state (the `stairs` rate) |

## B.7 Rules that must change, and re-rulings needed

| Rule today | Concepts | Change |
|---|---|---|
| UI_RULES rule 8, RU-12, UI-60: one controller, aim, press, hold; no grab; grip ignored | 1-4 | Direct hand acts: take and place (a press at the thing), squeeze (analog trigger), drag. A second hand allowed, never required. The ray stays as assist |
| UI-70: no touch props | 1-4 | Touch props allowed inside UI-70's own envelope, on the tray; the envelope becomes a checked rule (device check with an adult, then students) |
| UI-42: nothing pressed nearer than 1.0 m | 1-4 | Hand objects on the tray, inside the envelope of the xr review (part 3.1). Text nearer than 1.0 m stays forbidden |
| UI-71: every target reachable with the hand on the lap | 1-4 | Hands work in the tray box; the assist mode keeps the lap posture. "No act rewards speed" stays |
| UI-77: a step completes only by a press or a hold | 1-4 | "by a deliberate hand act: press, hold, take, place, squeeze, drag". Nothing completes by nearness, hover or waiting: stays |
| SCENES D "no points"; C-5 | 1-4 | A private result card with positive lines; no timer, no ranking: stay |
| D-040: the heart stays in the body | 1-4 | Stays. Note for the owner: the hand model is a linked copy of the in-body heart |
| F.5 item 6 (no alarm, no muscle counter); "Scene 3 can be skipped" | 1 only | Concept 1's frame needs both softened: a reason against it |
| UI-74: no hand tracking | none | Stays: controllers give the haptics, the analog squeeze and the Calm button |
| UI-67 (no required hold over 5 s), J.22 ruling 4 (no reverse run), RC-15, RC-05 / RC-06 and the head keep-out for moving cells (0.75 m, audit `head-keepout`), render rule R-K (nothing flies at the student) | all | Stay: squeezes are short, the wheel turns forward only, the tear stays on the big model, flowing cells stay in the far model, a far take is a fade. Open for xr: whether a block of wall may come to the tray for the white-cell beat (then it holds only still things and the thing under the hand) |

Bio's rulings, as far as FACTS group O already gives them (rows F-224..F-241, read while the review was being written):

| Ruling needed | State |
|---|---|
| (a) The squeeze test on the heart model | Given, F-224 and F-225: a labelled model of "too little blood"; real time; no colour change; the beat in the hand may weaken to about two thirds for the main LAD and never stops; the partial squeeze that changes nothing at rest is "true and surprising" (F-065, F-187); the line about the call on release |
| (b) The white cell under the student's hand | Given, F-238: eight conditions, among them "moves less and stays", no points for swallowing, and the supply deciding the ending |
| (c) Platelets placed by the student's hand (N-27) | OPEN: no row names it; F-101 and F-107 carry the facts |
| (d) Round 2: a lower supply, a thinner wall, never none | Half given: F-238 (5) for the cell, F-134 and F-236 for "slowed, a little shrunk, safer", F-232 for the two groups; the wording is open |
| (e) The rescue result | Given, F-229: a bar in four steps reached by the student's action; no number by the clock; no leaderboard of saved muscle |
| (f) Haptic and visual feedback on a disease step is feedback, not reward | OPEN (F-238 (6) repeats "no reward cue for swallowing"; where a tick or a soft sound of the hand's own act ends and a reward begins must be said) |
| (g) The effort test as step 1's act (N-43) | OPEN: F-235 was written for M-10 |

The complete list of rule rows is the xr review's part 6.5 (24 rows); the table above it here is the part a concept
choice depends on. One difference between the two parallel texts is settled by F-224: the xr review's slice has the
muscle "pale" under the squeeze, which is not built (no colour change); its weaker beat in the hand is allowed for the
main LAD, to about two thirds, never a stop.

---

# PART C - Recommendation

## C.1 The concept: 3, «Чиний гарт» (In your hands)

Why this one:

1. It is the only concept in which the hand act IS the teacher's content in every one of her five steps, and her
   objective (cause, then prevention) is the game loop itself: round 1 shows the cause by doing, round 2 shows
   prevention by doing it again with less load.
2. It has the strongest first minute (a beating heart in the hand, a blockage made and undone by two fingers: a model
   of "too little blood", never called a heart attack) and the two best "the mechanic is the biology" beats (white
   cell, platelets). R5 Q6 named the first as the best idea found; the project already has its sim and its art.
3. It rewards only what bio allows: skill in the rescue, the second round, the choices, the check.
4. It can be built beat by beat. Every beat replaces one V4 beat behind a flag, so a complete route exists at every
   moment and the schedule risk is bounded.

Taken from the other concepts: from 2 the measuring, the wipe test and the tokens; from 1 the keypad call, a short wire
push and the rescue bar; from 4 the explain-back build on paper. Not taken: the emergency as the frame (bio, F.5),
two twins on screen (one model played twice is simpler and never shows a "bad" twin), free assembly.

Why not the others: concept 1 is the most exciting but puts the rescue, which is outside the teacher's outcomes, in the
centre, and its frame collides with F.5 and with the "what if" ruling. Concept 2 is the safest good lesson and the
fallback if the white-cell game does not feel right on the headset; it has the least pull. Concept 4 answers the
teacher's sentence most literally and the owner's complaint least.

## C.2 What is cut from V4, and what stays

| V4 beat | V5 | |
|---|---|---|
| W0-01 fit check | stays (20-30 s) | legibility is a safety need |
| W0-02 calm page (2 pages), W0-03 goal (2 pages) | CUT as pages | the thumb press is kept as a 10 s act with the voice; the goal is one spoken line in the hook |
| W1-01 press the heart, W2-01 glide and press the artery | REPLACED by H1, the heart in your hands | one glide may stay as a 10 s breather after H1 |
| W3-01 ride 30 s, «Явах», «Бодит цус» | stays, 20 s, with the squeeze (N-30) | the WOW of D-046 |
| W4-01 press the lining patch | REPLACED by H3 | the effort test (N-43); if bio refuses it, V4's marked site stays and H4 carries steps 1 and 2 |
| W4-02 three holds | REPLACED by H4 | the LDL close-up and its sim stay |
| W4-03 press the white cell | REPLACED by H5 | `closeup-white.js`, `monocyte.js` reused |
| W4-04 holds, «Харьцуулах», the term page | REPLACED by H6 | the compare becomes the student's two measurements |
| W5-01 «Энд үзэх», the tear, two clot holds | REPLACED by H7 | the "what if" frame, the cue and the presets stay |
| W6-01 the heart starves | REPLACED by the callback on the heart model | V5-05.fbr.4 stays as voice and one line |
| W6-02 embolus (a drawing and a 3-line page) | 8 s voiced picture, or the teacher's oral step by preset | the fifth key term stays |
| W7-01 three holds | REPLACED by H8 | the tools' art and the gauge logic stay |
| W8-01 ride 3, glide out | CUT from main (EXTRA when ahead) | the heart model shows the reopened state (flow back, the area still weak: F-195); the line that closes the "what if" stays |
| W9 sort panel, W10 habit panel | REPLACED by H9 | bio's ten factors and lines stay |
| W11 quiz panel | touch form in VR, or paper | bio's stems, options and key stay |
| W12 end | stays, shorter | the call line stays last |
| The hold lever, page turns in the story, three-line panels | CUT | a step still completes only by a deliberate act: the next act |
| Pause handle and panel (D-054), strip values, step plate, presets `s3=`, `ride=fade`, `quiz=`, `last`, `stop` | stay | Calm lets go of a held thing and puts it back on the tray |

Which far result belongs to which hand act (asked by the xr review, part 6.7):

| Beat | In the hand, on the tray | On the far stage |
|---|---|---|
| H1 | the heart copy; the fingers on its artery | the body's own heart: the same overlay, the same fading motion |
| H2 | the squeeze | the view from the pod: thinned blood to real density |
| H3 | the effort grip | the body's heart at the stairs rate; the section: the channel widens, or widens less |
| H4 | a particle to release; the time wheel | the wall close-up at 3000 times: carried through, held, gathering |
| H5 | the cell (on a tray block or far and driven by the hand: open) | the close-up; then the section: the yellow streak |
| H6 | the wheel; the caliper; the wiping finger | the section: growth, the measured values on it, the whole lining |
| H7 | platelets to place | the section: the plug, the block; then the body's heart in the blocked state |
| H8 | the keypad; the wire handle; the balloon grip | the section: wire, balloon, stent, flow; the body's heart reopened |
| H9 | the tokens of the load board | the close-up again; the section at 65; the two groups of 100 |
| H10 | three answer objects | one line: the question, then the reason |

## C.3 Phased build plan

Each phase ends with a device check by the owner; a phase is not started before the one before it is judged. Days are
working days of the agent team and are rough.

**Phase 1 - ONE vertical slice: H1, the heart in your hands (3-5 days; xr sizes its half as M).** The xr review,
written in parallel, picks the same beat (its part 6.4, "Hold the beating heart", as a dev scene `?dev=hands` with no
student text). So phase 1
has two halves: 1a that dev scene (the owner feels the take, the beat and the squeeze; reach, haptics and near view are
checked), then 1b the lesson beat on top of it behind a link preset of `?preview=1&u02=1` (voice or caption lines,
completion, hints, skip, log), after bio's ruling. V4 stays untouched beside it.

Status 2026-12-12 01:22 +0800: phase 1b is BUILT behind `hands=1` (steps H0-01 and H1-01; `src/lesson/hands-beats.js`;
as built, with its lines, completion rule and what is not verified: SCENES part Y). Differences from the description
below, all from bio's final rows and the built world: the fall is complete 30 s after the shut (the lesson waits for
it); the release line is bio's HAND.fbr.4; the partial squeeze "nothing happens until nearly shut" is in the sim but
has no line of its own yet; the glide to the heart is dropped in this form.

Status 2026-12-12 02:59 +0800: beats H8-01 ("you are the doctor") and HT-01 ("the twin experiment") and the short route
`route=hands` are SCRIPTED behind `hands=1` (`src/lesson/hands-beats.js`, `plan-u02.js`; SCENES parts Y.4 to Y.7), on
the stand-in surface of the desktop driver; the world's own surfaces were being wired at that time. Differences from
this study: the result of the rescue is decided by the call alone (bio A.3), so the "replay to beat it" is one optional
replay with a LATER call (50 against 15); the twins' counts are fixed (R-1 above); the fall of H1 is seen at its
midpoint, about 20 s (ace9d21).
Status 2026-12-12 17:25 +0800: the lesson's defects of bio's build review (2, 3, 6, 7, 8, 12, 14, 17) are applied in the
scripts; the short route ran headless on the stand-in (every beat by its lines) and on the world's own surfaces (the
Skip path, and the rescue and twin beats played through the surfaces' own `skip()`): SCENES Y.7; open points Y.8.
Nothing has been tried with a real hand or on a headset.

Why this beat and not the white cell: (1) it is the first minute, the hook that V4 lacks, and it can be shown to
anyone without a jump into the middle of the story; (2) it needs no new asset: the E-003 heart, its coronary targets,
its blocked and reopened states, the cycle driver and the heartbeat sound exist (new is a second, hand-sized instance
of the heart and the 0-1 control of its blocked state); (3) it proves the whole hand grammar (take, squeeze, the tray,
the linked copy, the haptic beat), and bio's conditions for it are already written (F-224 to F-226); (4) it answers
three of the five quiz questions by doing (where, what for, what a blockage does); (5) it is the test of near work
and reach in a classroom chair, which every later beat depends on; (6) the white-cell game has three more unknowns
(control of the cell, the wall block near or far, the balance of supply against skill that F-238 asks for) and is the
first item of phase 2.

What the student does in the slice (about 100 s), with the values of F-224 to F-226:

1. Takes the heart model from the tray (one finger, one hand is enough). It is life size, a copy: the body's own heart
   goes on beating in its place. One haptic tick with every beat.
2. Turns it by turning the wrist. The coronary arteries on the side that faces the student are lit; a touch says
   «титэм судас». The voice: where they run, what they do (two existing rows).
3. Squeezes the marked artery slowly with the trigger: it narrows with the finger. Up to about four fifths shut
   nothing changes at rest (F-065): the first surprise.
4. Squeezes it shut: the supply overlay marks the area beyond the fingers at once, on the model and in the body. The
   squeeze latches (no finger holds longer than 5 s, UI-67). Over the next 10 to 30 seconds, in real time, the marked
   area moves less and less; the beat in the hand grows a little weaker and never stops. The voice uses the wait.
5. Lets go (a second press): the overlay clears within two seconds; the motion begins to come back after about 17
   seconds. The voice says the required line (a real blockage does not let go like this, so the call comes first) and
   asks the lesson's question: what could block an artery from the inside?
6. A second squeeze is free play. The beat completes when the artery has been shut once and released; the model then
   goes back to the tray by a press or by itself.

Never said or shown: "you gave the heart a heart attack", a colour change of the muscle, a rule in minutes, a stop of
the beat (F-224).

Draft lines for bio (NEW, not approved; the two rows with ids are existing SCRIPT rows reused; bio's review has its
own draft for the release line, which replaces mine):
«Зүрхний загварыг гартаа аваарай.» / V2-02.fbr.2 «Зүрхний титэм судас булчинд цус хүргэнэ.» / W2-01.cap.3 «Титэм судас
зүрхний гадаргуугаар явдаг.» / «Титэм судсыг хуруугаараа аажим шахаарай.» / «Судас хаагдахад цаадах булчин цус
дутагдаж, агшилт нь аажмаар суларна.» / «Жинхэнэ бөглөрөл ингэж өөрөө арилдаггүй. Тиймээс эхлээд түргэн тусламж
дуудна.» / «Харин судсыг дотроос нь юу бөглөж болох вэ?»

Work by owner (for the main session's briefs; no code in this study):

| Owner | Slice work |
|---|---|
| xr-interaction-engineer | the slice of its own review (part 6.4): gloves, the take, the analog squeeze and its latch, the haptic beat (one tick a beat, weaker under the full LAD squeeze), the tray, Calm puts the model back, one hand, the ray and mouse path; audits |
| cell-lookdev-artist | the hand model of the heart at the tray distance; the coronary highlight; the supply overlay and the regional motion driven by one 0-1 flow value; the narrowing under the fingers |
| hemodynamics-sim-engineer | squeeze -> narrowing -> flow at rest (flat until nearly shut: F-065, F-187) -> the overlay at once -> contraction of the fed area falling over 10-30 s, returning from about 17 s after release, back within about a minute; the longest squeeze 60 s; one cycle driver (F-224) |
| sound-designer | the beat in sync with the haptic ticks; a neutral "flow falls" layer; hooks for the voice lines |
| lesson-designer | the link preset, the beat's script, hints (ghost hand, voice repeat), skip path, the log fields of C.4, the driver path, the caption rows, the teacher guide note |
| biomedical-content-expert | F-224 to F-226 are written; rulings (f) and the lines; the «Загвар» and scale labels; the review of the built beat |
| quest-render-engineer | cost of the near model; the byte chunk (the route V gate had about 4.7 kB gzip left at d4a10c9) |
| qa-verifier | driver run, shots at seated eye heights, device checks: near-view comfort (adult first), reach, the haptic beat felt, one-hand path |

Done when: on the headset the owner takes the heart, feels it, closes the artery, sees the area stop and recover; at
most two caption lines are on screen in the whole beat; it works with one controller in either hand and by ray; Calm
works with the model in the hand; `check.sh` is green; the logged hand-active share of the beat is 50 % or more (the
real-time waits of F-224 are the rest) and the first hand act comes within 20 s; bio has passed the built beat; the
three-children test of C.4 is run or booked.

**Phase 2 - the spine by hand (5-6 days):** H5 be the white cell (round 1) first, then H6 (time wheel, measure, wipe),
H3 and H4. Decide after the slice whether the wall block comes to the tray or stays a far model driven by the hand.

**Phase 3 - the turn and the rescue (4-5 days):** H7 (platelet crew, the callback, the embolus moment), H8 (call, wire
push, balloon squeeze, the result bar).

**Phase 4 - prevention and the check (3-4 days):** H9 (tokens, round 2, keep one habit), H10 (touch form), H11 (result
card); NARRATION sheet v5 for the owner's recording; TEACHER_GUIDE and WORKSHEET (measurements, explain-back build,
class total).

**Phase 5 - proof (3 days and the class):** stopwatch runs, the three-children test of the whole route, fixes, the
pre / post pilot of SCENES E.3, the release branch for the owner.

If time runs out at any phase the route still plays: beats not yet converted run in their V4 form.

## C.4 How we will know it worked

Instrumented in the build (new log fields; the desktop driver reports the same from emulated hands): per beat the
seconds a hand is engaged (trigger above 0.1 on a held or touched thing, or the hand moving more than 5 cm/s inside
the tray box with a thing in it), acts, choice points and what was chosen, caption characters shown, voice seconds,
the longest stretch without an act.

| Measure | V4 main (measured or computed here) | V5 target |
|---|---|---|
| Hand-active share of headset time after the fit check | 12 % of design (16 % of the model) | 50 % or more, on the route and in the slice |
| Seconds to the first hand act on something alive | about 100 from the start, 45 after the fit check (design) | 20 or fewer after the fit check |
| Longest stretch in which no act is possible | 32 s at the floor | 15 s or less (the ride: 20 s with its squeeze) |
| Decisions per minute (with a visible consequence) | 0 in the story | 1.5 or more choices a minute; 0.5 or more with a consequence |
| Page-turn presses in the story | 17, and 7 launch buttons | 0 |
| On-screen text, story / check | 1,952 + 464 / 2,061 characters | 900 or fewer / 600 or fewer |
| Things that can go better or worse | the quiz score | round 2 against round 1, the rescue bar, the quiz score |
| Route time | 14:27 model, 18:53 design | 12 to 15 minutes by stopwatch |

Test protocol with three children (13-15 years, one at a time, an adult beside them; a formative test, not evidence of
learning):

1. Before (1 min, spoken, keywords noted): where are the coronary arteries; what happens when one is blocked.
2. Two short runs in alternating order (child 1 and 3: V4 first; child 2: V5 first): V4's W1-W2 (press the heart, the
   glide, press the artery) and the V5 slice. The cast screen is recorded.
3. Observed and ticked: seconds to the first act; help needed from the adult; "what do I do?" asked; hands leaving the
   tray box or touching the desk; signs of discomfort; exclamations; and the strongest sign of fun, an act repeated
   without being asked (a second squeeze of the artery).
4. After: "tell me what YOU did" (count the action verbs: V4 is expected to give "pressed" and "looked"; the target for
   V5 is three or more different verbs of doing); the two questions again, with "show me with your hands what happened
   to the heart"; five faces for "fun"; "which one would you do again, and why?"; "was anything boring?"; comfort 0-3.
5. Pass for the slice: 3 of 3 act within 20 s without help; 3 of 3 close the artery and can say what happened beyond
   it; 2 of 3 choose V5 for "again"; 2 or more unprompted repeats in all; no comfort score above 1; no child outside
   the box more than once.
6. For the whole route later: the five questions (4 of 5 right for 2 of 3 children), the five steps in order on the
   paper model (4 or more in order), then the class pilot with pre / post questions (SCENES E.3). Enjoyment is reported
   apart from learning (DR-10).

## C.5 Risks and open questions (defaults taken; nothing waits)

- Too many different acts is how Update 01 failed. Default: three verbs, one tray, one finger for the whole lesson; a
  beat that needs a fourth verb is redesigned or cut.
- Near work for 13-15-year-olds is untested. Default: nothing with text on the tray, the linked big model always in
  view, adult check before any student, the slice first.
- Two controllers for 30 students double the batteries and the straps. Default: one hand is always enough.
- The owner's voice is not recorded. Default: one caption line per beat carries the lesson until it is.
- Bio may refuse the open rulings (c), (d), (f) or (g) of B.7. Default: the beat falls back to its concept 2 form (a
  test the student runs instead of a role the student plays); for (g) step 1 keeps V4's marked site with the release
  test of step 2 doing the work.
- Bytes: the route V gate is nearly full. Default: a new chunk for V5; render names what leaves.
- Not answered by this study, left to the parallel reviews: the frame cost of the near heart, the analog curve of the
  trigger on the device, the shortest haptic pulse that is felt, the reach of a seated 13-year-old.
