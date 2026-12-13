# EXPERIENCE-V3.1: route V as one seen story (T-009 step 3, D-046, D-047)

Owner: lesson-designer. V3 written 2026-12-09 17:12 (425e79d); V3.1 2026-12-09 18:13 +0800. Status: BUILT on `?preview=1&u02=1` (T-009 step 3, 2026-12-10; as built: SCENES part W and part 7 below); no headset check yet.
Inputs: D-036..D-047, bio review `docs/reviews/bio-2026-12-09-experience-v3.md` (E-1..E-13, R1-a..R1-f, part 2),
SCRIPT 38-41, GLOSSARY, UI_RULES part V. Every second is a design target; nothing is measured. No new student row: every
line below is an approved row (SCRIPT 41 or earlier); the few NEW USES of approved rows are listed for bio in part 6.

## Товч агуулга (эзэнд)

1. V3.1 бол таны 12-р сарын 9-ний шийдвэр (D-047): асуулттай самбар шилэнд нэг ч үлдэхгүй, түүхийг нүдээрээ харна.
2. Эхлээд тунгалаг бие: зүрх цохилж, судас бүрээр цус лугшин урсана.
3. Зүрхэн дээр дарахад бие зөөлөн ойртож, зүрх ба түүний титэм судас урд ирнэ (тасралтгүй, зөөлөн хөдөлгөөнөөр).
4. Капсулаар титэм судсаар жинхэнэ аялна: 30 орчим секунд тасралтгүй урагшилна, «бага явчхаад зогсох» биш.
5. Дараа нь дэлгэц солигдож, судсыг уртаар нь хуваасан зүсэлт хажуунаас харагдана (таны илгээсэн видео шиг).
6. Товч барьж цагийг урагшлуулна: 15-65 насанд товруу ургаж судас нарийсна; бүрхүүл хагарч, бүлэн үүсч бөглөрнө.
7. Гаднаас зүрхийг харна: бөглөрлийн цаадах хэсэг бараг агшихгүй. Дараа нь зүсэлт дээрээ стент тавьж, цус дахин урсана.
8. Богино аялал хийгээд бие рүү буцаж гарна; төгсгөлд «Том хүний цээж өвдвөл бүү хүлээ: 103».
9. 12 минут орчим. Текст нэг дор нэг богино мөр; асуулт 0 (өмнө 5). Асуултууд ажлын хуудас, багшид шилжинэ.
10. Таны шийдэх зүйл: зүсэлтийг томруулах (40× -> 100× орчим), хөдөлгөөнийг өөрөө шилээр туршсаны дараа хүүхдэд нээх.

## 0. What changes from V3, and what does not

Changes (D-047): the L0 -> L1 -> L2 fades become ONE eased approach (xr `approachTo`); ride 1 is a real journey ending
in a fade INTO the lengthwise section (xr `ride.start({ lengthS, endFade: 'cutaway' })`); plaque to blockage and the
stent all happen in that section (L3, side view); the starving area is seen from outside at L2; ride 2 stays cut; ride 3
is the short "flow returns" ride; the way out is the approach in reverse. No question panel (PV4 goes too). No «Дараах»
page: captions come with the picture and leave with the next beat; text presses only «Явах», «Энд үзэх», «Дуусгах».
Kept: deliberate press or hold completes every step (UI-77); hints; the split bar (menu, calm, skip); one hand either
hand, holds <= 5 s a stretch, `tap=1` (UI-67); colour never alone; strip honesty notes; `s3=skip` and V5-91; the call.
Comfort (D-047 (4)): the world moves, never the head frame; eased, slow, no roll or self-turn; the UI layer always still
and visible; "Calm view" ends motion with a fade; `ride=fade` makes approach and rides fades; adult checks first.

## 1. The beats (main route `route=full`, motion form)

Caption = one passive caption on the side reading card (D-043), no button unless named. Strip = the honesty notes in turn
(required by bio; never covering the picture). Narration (D-050): the owner's recorded Mongolian voice speaks the
short captions and panels listed in `docs/lesson/NARRATION.md` (43 files, about 3 min; bio 2026-12-10 narration review);
computed values, strip notes (except V.note.19 at 65) and button names stay on screen only; the teacher still frames the
lesson before and after.

**W0 Arrive (1:15).** SEES: the bright room, the glass body on its plinth, the ECG monitor. DOES: fit check (technical
card), the thumb button once (calm view), «Үргэлжлүүлэх». LINES: S0-01 rows, S0-03.pan.1 + the calm panel (technical,
unchanged). DONE: `fit ok && calm left`.

**W1 The living body (1:00).** SEES (L0): the heart beating at 70, the pulse light leaving both great arteries each
beat, blood streaming in every vessel; legend by oxygen: bright red = oxygen-rich, dark red-plum = oxygen-poor (E-8).
DOES: looks; aims at the heart and presses (`Body_Heart`; hint 2 rings it). CAPTION after the press: V1-02.fbr.1 line 1.
STRIP: V.note.12 (R1-a), V.note.10. DONE: `select(Body_Heart)` -> W2 starts the approach.

**W2 The approach (0:45).** SEES: the body grows and comes closer in one eased motion (about 8-10 s, xr `approachTo
('LAD')`) until the heart fills the view with the LAD running down its front (end state = the L2 view). Then three route
markers, one per beat: each leaves the ventricle in a squeeze and enters the left coronary opening in a relaxation,
through the drawn window of the root (E-9). DOES: aims at the LAD and presses (`Model_Heart_LAD`). CAPTION at the end
of the approach: V2-02.fbr.2. STRIP: V.note.8 with «Загвар» while markers run; «{M}×» with the 2 s outline (bio Q3).
DONE: `approach_end && select(Model_Heart_LAD)`.

**W3 The ride (1:00).** SEES: one fade into the pod in the LAD (age 15, healthy, near the wall); after «Явах» a 1-1.5 s
cue, then about 30 s of continuous travel (eased start and stop inside the same motion; cruise at least half). Red
cells as big as the pod turning slowly about the lateral axis only, platelets as pale lenses, the lining sliding back
(bio part 2). At about 12 s the «Бодит цус» symbol lights: one press packs the view for about 4 s while travel goes on,
then thinned again. The ride ends in a fade into the section (`endFade: 'cutaway'`), no stop and no page. DOES: «Явах»;
the «Бодит цус» press. CAPTIONS: ride page = V.cap.1 (BIG, «310 000×») + V.ride.cap.1 with «Явах» (bio-required, both
rides; «Цонхоор харах» stays the still alternative); V3-03.cap.1 when the symbol lights. STRIP: V.note.9, «1/{N}»,
NOTE.note.25, V.note.5, NOTE.note.1 (once per route), NOTE.note.2 if the red is strengthened. DONE: `ride_started && true_blood(pressed) && ride_end(cutaway)`.

**W4 Fifty years, side view (2:35).** SEES (L3, age 15): the LAD cut lengthwise, filling the view: three wall layers,
the open channel with cells flowing left to right. D-052 (xr 3c607b2): after a short look at the section (about 1.5 s
after the lock-out) one world fade, cockpit still, into the WALL CLOSE-UP L3W (M = WALL_MAGNIFICATION, 3000, computed):
the channel edge, the one sheet of lining cells, the pale inner layer, the wavy elastic sheet and a sliver of muscle.
There the same lever runs 15 -> 25 in three held stretches of about 4.4 s (0.75 years per second; demo one 5 s
stretch, 15 -> 18.75): magnified cholesterol-carrying particles arrive, cross the intact lining THROUGH the cells and
stay under them, gathering. At the close-up's last stop its page stays about 2 s, then one fade back to the section at
that age, whose hold goes on from there. Entry page in the close-up: V.cap.1 BIG «Өсгөлт 3000×» + V4-02.cap.2 (a naming
caption, V4-02.cap.3, is proposed for bio in `docs/lesson/V02-lines-draft.md` part 4); strip: «3000×», no scale value,
«Секундэд {MO} сар» per stretch, NOTE.note.5 with K computed against M 3000, V.note.21, NOTE.note.7, NOTE.note.12 (never
V.note.20: no red cell in view). Back on the section: the hourglass lever as before. While held: time runs, the
heartbeat fades (not cut), the cells hide (NOTE.note.7), the inner layer yellows (fat in), the deposit grows inside the
wall and first pushes it outward, a cap forms over the core, then the channel narrows. The stretches stop by
themselves at 25 (reached in the close-up), 35, 45, 65; at each section stop the flow comes back and the cells speed
through the narrowing. Release keeps the age. DOES: three holds in the close-up, then three on the section (demo: one,
then two; `tap=1`: one press each). CAPTIONS: entry V4-02.cap.2 with V.cap.1 BIG (the change, in the close-up); at 25
V4-02.fbr.1 line 2 (in the close-up), then after the fade back V.cap.1 BIG «Өсгөлт {M}×» of the section with the same
line; at 35 V4-03.fbr.1 line 2; at 45 V4-05.fbr.2 line 2; at 65 V4-05.fbr.1 line 2. STRIP:
«Секундэд {MO} сар» per stretch, NOTE.note.12 at every stop, V.note.19 from 45 and standing at 65 (R1-d, E-4),
NOTE.note.30 ({CN}) for the enlarged model cells, NOTE.note.35; at the section's 25 and 35 stops NOTE.note.5 ->
V.note.20 -> NOTE.note.14 (bio d051 D-1). DONE: `age == 65` (reached by holds; the fades are the lesson's, never a
completion).

**W5 The cap cracks, the clot closes (1:30).** SEES: the "what if" frame; after «Энд үзэх» a 2 s cue (sound + drawn mark,
RC-15), then the cap tears at the upstream shoulder, side-on, in about 3 s (no clock); platelets stick at the tear.
While held (two stretches): the pale head grows at the tear, threads and caught red cells build the red tail, the clot
reddens and fills the channel; upstream cells slow, beyond the clot they stand still. DOES: «Энд үзэх» (S3-01.btn.1);
hold twice. CAPTIONS: NOTE.note.33 text + «Энд үзэх»; after the tear V5-03.fbr.2 (first use of «ялтас (тромбоцит)»,
E-1); hint 1 of the hold V5-04.h1.1; at the block V5-04.fbr.2 (first use of «цусны бүлэн (тромб)», no «Фибрин», E-2).
STRIP: NOTE.note.33 every other turn (R1-b), NOTE.note.19 with «Загвар», NOTE.note.6 ({KF}), NOTE.note.21. Calm panel
from the tear on: V.calm.2 (R1-c). DONE: `press(s3-here) && tear_done && clot == 1`.

**W6 The heart starves, from outside (1:00).** SEES: after a press on the heart ring, one fade to L2 (blocked): the heart
beats on at 70, the area beyond the block barely contracts, the hatched overlay and legend fade in (never colour alone,
never instant), the ECG trace with the simplified ST raise. DOES: the ring; aims at the still area and presses
(`Model_Heart_Patient_L2`). CAPTION
after the press (overlay in view at least 2 s): V5-05.fbr.4 (3 lines, the key takeaway). STRIP: NOTE.note.33, V.note.16,
V.note.14, V.note.12 (R1-a). DONE: `select(Model_Heart_Patient_L2)`.

**W7 Open it, side view (1:45).** SEES: a press on the section ring -> one fade back to L3 (blocked). Under the hold the
thin wire enters from the upstream end and crosses the clot; the balloon on it inflates and presses clot and deposit
into the wall; under the next hold the stent opens and stays; the balloon deflates and withdraws by itself (<= 3 s);
the flow returns over 3 s and the cells stream through the stent. DOES: press the section ring; hold (wire), hold
(balloon), hold (stent). CAPTIONS: entry V6-01.cap.2 (wrist artery, «уян гуурс») with V.cap.1 BIG; at the balloon
V6-01.cap.1 line 2 (first use of «баллон», balloon visible); after the stent V6-02.fbr.2; when the flow is back
V6-03.fbr.3 (3 lines, E-5: what stays, one place, not always this successful). STRIP: «Товчилсон» (STRIP.fld.time.7)
during all three holds, V.note.17 during and after the balloon, NOTE.note.33. DONE: `wire_across && balloon_done &&
stent_placed && flow_back`.

**W8 Flow returns, back out to the body (1:30).** SEES: ride 3 (main route): one fade into the pod downstream of the stent
(healthy lane; no stent, deposit or clot in view, UI-141 / bio 2.6), about 18 s of travel, `endFade: 'L2'`; L2 in state
"(c) reopened": streaks resume beyond the place, the area still barely contracts, the overlay turns to «Цус хүрэлцэнэ»
gradually, NO ECG panel (E-6); press the body ring -> the approach in reverse (about 8 s) to the whole body beating at
rest (R1-e). DOES: «Явах»; press the body ring; «Дуусгах». CAPTIONS: ride page V6-03.cap.1 + V.ride.cap.1 (V.cap.1 BIG);
final caption at L0: S5-05.pan.1 line 1 + V7-02.fbr.2 (E-3) with «Дуусгах». STRIP: ride notes as W3; at L2 V.note.18
with NOTE.note.33, V.note.12; at L0 V.note.12 (never NOTE.note.33 at L0). DONE: `ride_end && approach_end &&
select(UI_Finish)`.

### 1a. Timing (design targets; measured by the driver script in wave 2)

| Route | Beats | Motion form | `ride=fade` form |
|---|---|---|---|
| Main `route=full` | W0-W8 (W0 1:15, W1 1:00, W2 0:45, W3 1:00, W4 2:35, W5 1:30, W6 1:00, W7 1:45, W8 1:30) | about 12:20 (motion: approach 2 x 9 s, rides 30 + 18 s) | about 11:35 |
| Short `route=short` (stations) | W0 without card help; W7 starts with the wire across; W8 without ride 3; W4 with the close-up (+20 s) | about 10:20 | about 10:05 |
| Demo `route=demo` (any age) | presenter does W0; W1 20 s; W2; W3 (20 s ride); W4 one close-up stretch 15 -> 18.75, then two section stretches -> 35 -> 65 with V4-05.fbr.2 line 2 at 65 (E-12); W5; W6; W7 balloon + stent; final caption | about 6:10 | about 5:40 |

Wrap-up `last=14`, stop `stop=16` stay; from `last` only the final caption (the call). Pace keeper drops, in order: ride 3
(-> fade), the W7 wire hold (wire pre-placed), W1 look time. Never: the true-density press, the tear, W6, the call.

## 2. Text count (main route)

Text screen = a caption or panel the student reads (strip, hints, buttons, calm repeats not counted, as in V3). Route
V (SCENES V.6): 65 screens, 5 questions, every page with «Дараах». V3: 24 screens, 1 question.
V3.1: 22 screens = 3 technical (W0) + 19 story captions (W1 1, W2 1, W3 2, W4 5, W5 3, W6 1, W7 4, W8 2); 0 questions;
0 «Дараах» pages; presses on text: «Явах» x2, «Энд үзэх», «Дуусгах». One-line captions: 10 of 19. Over one line (bio
requires them whole): V.ride.cap.1 (+ BIG) x2, V5-03.fbr.2, V5-04.fbr.2, V6-01.cap.2, V6-02.fbr.2, V5-05.fbr.4 (3),
V6-03.fbr.3 (3), final caption (3 + button). Removed against V3: V3-01.cap.1 line 2, V4-01 (PV4 page and answers),
V4-02.fbr.1 line 1 (the PV4 echo). Removed against route V: 43 screens, 5 questions.

## 3. Build list for wave 2 (by owner and file)

Order: xr (running: approach, ride, hold lever) -> sim + art in parallel (no shared file) -> lesson wiring -> sound ->
render ledger -> qa. V3.1 REPLACES the route V step scripts (git tag before the change is the rollback): a parallel
copy does not fit the bytes (student JS 1,599,811 of 1,600,000 B).

**lesson-designer** (`src/lesson/plan-u02.js`, `src/scenes/u02-lesson.js`, `src/lesson/route.js`; docs)
- `plan-u02.js`: moments W0-W8, one step per beat (ids `W0-01` .. `W8-01`; W4, W5, W7 one step each with internal
  stops), design seconds of 1a, the rows of part 1, `completes` as each DONE line; `planRowIds()` from the new list.
- `u02-lesson.js` step map: V0-01 + V0-02 -> W0 (keep); V0-03 REMOVE. V1-01 REMOVE (wordless in W1); V1-02 -> W1
  (caption only, no page). V2-01 REMOVE (PV2, worksheet A1 б); V2-02 -> W2 (after `approachTo`). V3-01 REMOVE; V3-02 ->
  W3 (no cards; ridePage with `{ lengthS: 30, endFade: 'cutaway' }`); V3-03 -> W3 (true density during travel). V4-01
  REMOVE (PV4; entry is the ride's end fade); V4-02..V4-05 -> W4 (one hold step: `ageStep` x4 -> `holdAge` with stops
  25/35/45/65, captions at stops); V4-06 REMOVE (stairs; `stairsBtn` gone). V5-01 -> W5 start (caption + «Энд үзэх»;
  V5-91 diagram via calm panel / `s3=diagram` kept); V5-02 REMOVE (ride 2, P3); V5-03 + V5-04 -> W5 (tear watched, clot
  held); V5-05 -> W6 (one caption, no pages); V5-06 REMOVE; V5-90 kept off path. V6-01 + V6-02 -> W7 (three holds;
  C2-01.pan.3, S4-04.fbr.1, S4-04.cap.3 pages REMOVED); V6-03 -> W7 end (V6-03.fbr.3) + W8 ride 3 (`{ lengthS: 18,
  endFade: 'L2' }`). V7-01 -> W8 (L2 reopened, strip only); V7-02 -> W8 final caption (question REMOVED); V7-03, V7-04
  REMOVE (rules and log to the class). Helpers that leave: `questionPage`, `p3Page`, neighbour cards, `bridge3Page` stays
  (V5-90), `fullRow` pages -> `caption()` everywhere; `stage.setCalmLines(V.calm.2)` from the tear to W8-L2.
- Strings: no new row; the u02 pack keeps only ids W0-W8 use (E-13; main session regenerates with
  `node tools/strings-from-script.mjs`). Docs: SCENES part W (replaces V.6), TEACHER_GUIDE 0.10, WORKSHEET note (done).

**xr-interaction-engineer** (`src/core/*`, `src/scenes/u02-world.js` motion parts; building now)
- `approachTo(target, { seconds })` L0 -> L2 and back ('body'); eased; calm = stop + fade; `ride=fade` = one fade; event
  `approach` start / end; «{M}×» strip value updated at the end with the 2 s outline (bio Q3).
- `ride.start({ lengthS, endFade })` with `endFade: 'cutaway' | 'L2'`; true-density toggle allowed while moving (sim
  confirms); D-047 (4) widens RIDE_LIMITS.lengthS (now 12-20 s) for route V: ride 1 30 s, ride 3 18 s, total 48 of 60 s.
- One hold lever (`src/core/time-dials.js` or a new `hold-lever.js`): stops list, `onHold(dt)`, `onStop(i)`, release keeps
  progress, calm stops it, `tap=1` = one press per stretch, at most 5 s a stretch. Replaces the age dial, the replay dial
  and the balloon button on route V (W4 age, W5 clot, W7 wire / balloon / stent).
- Aimed targets: `Body_Heart`, `Model_Heart_LAD`, `Model_Heart_Patient_L2`, a section ring (L2 -> L3), the body ring
  (L2 -> approach out). The section centred in front with art (the card stays beside it). New DC: the approach (adults).

**hemodynamics-sim-engineer** (`src/sim/cutaway.js`, `src/sim/clot.js`, `src/sim/ride.js`)
- Have: `setAge` per frame (blood hidden in a run, `setAgeRun`); continuity flow (faster in the throat, q = 0 and cells
  standing beyond a block, F-186); clot only as seeks (`crack`, `paleClot` 0.45, `redClot` 0.8, `blocked` 1);
  `clotCurves(T)` / `REPLAY` in `clot.js`; live `setWire` / `setBalloon` / `setStent`, `flowReturn` (3 s); ride scalar G.
- New: (1) `setClot(fill, { live: true })`, fill 0..1 continuous from the hold via `clotCurves(T)` (one replay factor,
  F-154): upstream cells slow with `flowOfNarrowing`, cells in the growing clot are caught and freeze in place (red
  share rising), beyond the clot cells slow and stand; (2) platelet capture at `crackX`: a few platelet instances stick
  and stay from the tear on (existing platelet mesh at the model's N; F-099, F-101), more during the pale head; (3) the
  tear as an authored 0..1 with no clock (about 3 s) feeding the art's `crack`; (4) hold-driven age with the same marks
  and {MO} per stretch (years x 12 / held seconds); (5) wire / balloon / stent driven 0..1 by the hold; (6) ride: a 30 s
  and an 18 s profile within v/d 0.2, true density while moving, spin about the lateral axis only (bio 2.2); (7) audits:
  clot fill monotone, q = 0 beyond the block, stuck platelets at the tear, no flowing cell inside the clot or the wall.

**cell-lookdev-artist** (`src/bio/cutaway.js`, `src/bio/model-material.js`, `src/bio/cutaway-tools.js`, `docs/art/*`)
Owner's reference: a clean lengthwise cut, side view, the blockage forming. Ours already has the cut (15 mm of LAD at
40×, every wall layer at its true share, core, cap, crystals, stent struts, clot params); the gaps are size and drama.
- Size: now 0.6 m at 1.55 m (about 22 degrees wide). Target about 50-55 degrees wide, centred: scale the model about
  2.5× (M «100×»; N and {CN} recomputed by `cutawayCellEnlargement`) - bio Q-A; the ring section on its arm hidden on V3.1
  (clean cut like the reference; flag to show).
- Cut face: intima pale, media muscle-pink with fine circular striation, adventitia looser, the inner elastic sheet as a
  fine bright line; the far half's inner surface lit so the channel reads as a tube.
- Plaque: yellow lipid core with crystal glints, foam speckle, the cap a thin white-pink band that thins toward 65, the
  outward bulge visible before the channel narrows (F-085).
- Tear: animated `crack` 0..1 at `crackX`, the core showing through; no gore. Clot: pale platelet head at the tear ->
  red tail growing downstream until it fills; threads as fine lines on its surface (thicker, NOTE.note.6 {KF}); no
  dark pools, no dripping.
- Tools: wire and balloon from `createCutawayTools` (exists, zero new programs, not yet on route V), wire from the
  upstream end; stent struts as a half-cylinder mesh. Backdrop: the T-009 pick, contrast for the cut; L2 overlay hatch.

**sound-designer** (`src/audio/*`, `docs/audio/SOUND_LIST.md`)
- New: `SND-APPROACH` (soft air swell on the approach's ease, the heartbeat coming nearer: low-pass opening, no peak),
  reversed for the way out; `SND-TIME-HOLD` (soft rising bed while the age or clot hold runs; may reuse the SND-LAPSE
  ticks; heartbeat faded under it, never cut).
- Reused: SND-RIDE-START / BED / STOP (steady, heartbeat at real speed, muffled; endFade cross-fades to SND-MDL-FLOW);
  SND-TIME-STOP at each auto-stop; SND-S3-CUE 2 s before the tear; SND-S3-PLATELET (sticking), SND-S3-FIBRIN (under the
  clot hold), SND-S3-OCCLUDE / SND-MDL-BLOCK (the bed beyond thins, no alarm, no flat tone); heartbeat on at 70 in W6;
  SND-S4-WIRE, SND-S4-INFLATE, SND-S4-STENT, SND-MDL-RETURN (warm, never triumphant); SND-S5-FINISH.

**quest-render-engineer**: byte ledger of the swap; cost of the larger section (fill, cells at the new N) and of the
approach (one world matrix per frame, fog at the L2 scale).

## 4. Risks

(1) Comfort: approach and rides are visible self-motion (D-047 (4)); the student build stays fade-only until the adult
checks pass (gate in code). (2) Bytes: 189 B left; the swap must free more than lever, approach and clot add. (3) Bio:
part 6. (4) Learning: retrieval moves to the worksheet and class; demo viewers get only the pictures (owner's test).

## 5. Moved out of the headset (TEACHER_GUIDE 0.10, WORKSHEET)

PV2 -> A1 б / B1 б; the smallest neighbour -> A2 / B2; PV4 (on the wall or in it?) -> Part 1 box 2, A3 a / B3 a; P3 ->
A4 б / B4 б; the call question -> A5 / B5; three rules -> Part 2 в; step 4 (fragment, healed) -> Part 1 box 4, B4 г; the
stairs -> Part 2 б; Bat's story -> the teacher's introduction (R1-f). Narration (teacher, E-11): "Every beat pushes
blood out into the body." / "Beyond the clot, this muscle gets too little blood." / "Doctors usually go in through an
artery at the wrist, all the way to the heart." / "If an adult's chest hurts: do not wait, call {EMERGENCY_NUMBER} at once."

## 6. Open questions (blockers only)

- Q-A (bio, owner) The section scaled about 2.5× so it fills the view like the reference (M 40× -> «100×», N and {CN}
  recomputed, F-185). Default: yes; fallback: 40× moved to D about 1.0 m.
- Q-B (bio) New uses of approved rows: V4-02.fbr.1 line 2 alone (the PV4 line gone); V6-01.cap.2 at L3 with the wire
  entering the section (approved at L1 with the tube in the chest; the L1 tube path moves to a later wave); captions
  without a «Дараах» page that leave with the next beat (V5-05.fbr.4 and V6-03.fbr.3 stay at least 8 s). Default: yes.
- Q-C (bio) The live clot in the section: platelets sticking and red cells caught drawn at the model's N (NOTE.note.30)
  with NOTE.note.6 / NOTE.note.21 in the strip. Default: yes.

## 7. As built (T-009 step 3, 2026-12-10): where the build differs from part 1

- W0-W8 are 13 engine steps: W0-01, W0-02, W1-01, W2-01, W3-01, W4-01, W5-01 (+ W5-91 diagram, W5-90 bridge, both
  private), W6-01, W7-01, W8-01, W8-02 (the final caption is its own step so that the wrap-up `last=` can jump to it).
- Hint lines on the wordless find pages are approved rows in a NEW USE (for bio): W1 V2-01.cap.1, W2 V2-02.cap.1,
  W6 V5-05.cap.1 line 2, the stent hold of W7 V5-04.h1.1.
- W3: «Бодит цус» is a caption button (V3-03.cap.1 + S1-07.btn.1) shown 12 s after «Явах» while travelling; in the fade
  form, after «Цонхоор харах», or when the ride ends first, it is asked at the still arrival; the fade into the section
  follows the press (no `endFade` at the start, the same fade).
- W7: V6-01.cap.2 stays until the balloon's own shaft is in view (bio Q-B): from the balloon hold the caption is
  V6-01.cap.2 + V6-01.cap.1 line 2 (three lines). Short and demo routes start with the wire across.
- W8: ride 3 starts from «Судсанд орох» (V.btn.4, an approved button) added to V6-03.fbr.3 after its 10 s; short and
  demo leave the section by the heart ring; demo5 (no W7) leaves from W6's blocked heart.
- Not built (parts owed by others): the three route markers of W2 (art), the drawn RC-15 cue mark (art / xr),
  NOTE.note.6 ({KF} of the section's threads: no computed value; art + sim), SND-APPROACH / SND-TIME-HOLD and tool loops
  on the lever (sound).
