# V6-OWNER-TRY-1: the ride with a purpose, the blockage by hand (H4, H7+), the habits from 15 (H9)

Owner: lesson-designer. Task T-013 step 1 (decision D-063, the owner's first try of the live hands route). Written
2026-12-13 20:21 +0800, revised the same evening after bio's parallel review arrived. Status: DESIGN for builders; nothing
here is built, measured or headset-checked. Every second is a design estimate. All of it lives behind `hands=1`;
`hands=0` stays route V4, untouched.

Inputs read: AGENTS.md; STATE; T-013; D-057, D-063; `docs/lesson/V5-HANDS-ON-STUDY.md` (B.3, B.6, C.2);
`docs/reviews/bio-2026-12-12-hands-phase2.md` (Parts 1-5); **`docs/reviews/bio-2026-12-13-owner-try-1.md` (bio's rulings
for these three parts, read after the first draft; applied below where they bind, section 9 lists every change)**; SCRIPT
section 48 (bio's PROV rows RIDE, FIBR, RELS.note.2, HB15); SCENES Y.5-Y.9; UI_RULES UI-140..UI-150, J.23 rulings 2 and 4;
FACTS F-015, F-049, F-060, F-100..F-109, F-130..F-134, F-193, F-208, F-218..F-222, F-232, F-236, F-246, F-248; GLOSSARY
G-005..G-007, G-033, G-054, G-089, G-090, G-097, G-139, G-204, G-206; code `src/lesson/plan-u02.js`, `src/sim/ride.js`,
`src/sim/platelet-crew.js`, `src/sim/clot.js`, `src/sim/wall-ldl.js`, `src/scenes/hands-time.js`, `hands-platelets.js`,
`twin-lab.js`, `src/sim/twin-model.js`, `src/scenes/u02-world.js` (`w.ride.*`).

Legend: **BQ-n** = still open for bio (everything bio already ruled is applied, not asked). **XQ-n** = a rule xr must rule
on. **DRAFT** = a student line of this file not yet in SCRIPT (28 characters a line, 2 lines at most: the route V caption
budget; qa's `u02-text-fits` decides). Rows named by id are SCRIPT rows (bio's section 48 rows are PROV).

---

## 0. What changes, in one table

| Owner's words (D-063) | Today (hands route) | This design | Net s on `route=hands` |
|---|---|---|---|
| (4) The ride: "not clear what to see; only watching is boring" | W3-01: «Явах», 20 s ride, «Бодит цус», fade | **H2-01 "the scout ride"**: a prediction by hand before, one thing to watch for during, look-and-log by hand at the still arrival, the answer and the sentences after | +45 (45 -> 90) |
| (1) "The blockage by our own hands needs much more to do" | H5 white cell, H6 wheel / measure / wipe, H7 three platelets, then the clot by itself | **H4-01 release test** (new, step 2) and **H7+** (after the platelets the student draws fibrin threads in three stages, the flow brings red cells into the net, the student measures the channel before and at the shut) | +65 (H4) +60 (H7+) |
| (2) "Habits from 15 fuller and clearer; we got stuck" | HT-01 twins with 0-3 habit chips | **H9-01 "the habit bench"**: nine factor tokens, each turned over in the hand to its habit or its help, one line each; the twins' arteries and counts; keep one habit (optional); a way on always in view | +45 (80 -> 125) |
| (3) H1 pinch, HT stall | - | xr's wave-1 fix (not in this file); 1.3 is the rule that keeps any new wait from stalling | 0 |

### 0.1 Товч (эзэнд)

1. Аялал: эхлээд гараараа таамаг тавина (цус хаана хамгийн хурдан урсдаг вэ?), явж байхдаа чамаас түрүүлэх эсийг
   ажиглана, зогсоход улаан эс, ялтас, цагаан эс, дотор давхраа руу заагаад тэмдэглэнэ, дараа нь хариу ба тайлбар.
2. Бөглөрлийг гараараа: H4 - холестерины хэсгийг хоёр газар цусанд суллаж, аль нь хананд үлдэхийг харна, тохируулгыг
   эргүүлнэ 15 -> 25. H7+ - ялтас тавьсны дараа фибрин утаслагийг гурван шатаар татна, урсгал улаан эсийг торонд
   авчирна; судсыг өмнө нь ба бөглөрөхөд хэмжинэ.
3. Зуршил (H9): есөн хүчин зүйлийг самбараас авахад ар талд нь 15 наснаас эхлэх зуршил эсвэл тусламж гарна; ихрүүдийн
   судас ба 100 хүний тоо; нэг зуршлаа «халаасандаа» хийж болно. «Дараах» үргэлж харагдана.
4. Богино маршрут 10:20 -> 13:55 орчим (төлөвлөгөөгөөр). Хичээлийн 30 минутад багтана.

---

## 1. Rules every beat below keeps

### 1.1 Hand grammar (D-057, J.23)

- Take = press either finger button at a thing (or aim and press: it comes to the hand); it stays on the glove until
  placed; nothing falls. Squeeze = an analog amount. Drag = move with the finger down. Turn = the H6 wheel. Aim-and-press
  = the ray at a far thing. One hand is always enough; the ray is the assist path.
- One still TRAY in the reach box of UI-70 (`hands.comfortPoint`), one tool on it at a time; the far display shows the
  result ("do near, see far"). No text nearer than 1.0 m: tray props carry pictograms only, words stay in the UI layer.
- Nothing is scored by speed: rates are capped, a faster hand is not followed faster, no clock is shown.
- Disease steps (H4, H7+; bio phase2 1.5): only the thing's own change, ONE neutral tick of fixed strength and SND-STATE,
  identical for the first and the last act; no praise, count, bar, rising tone, sparkle, Mint, «Зөв»; nothing at the
  block. The ride and H9 are learning steps: praise and the "noted" sound are allowed there (bio 1.3, 3.4).
- Every sentence about the blockage has the clot, the blockage or the body's repair as its subject, never the student
  (bio phase2 3.3; owner-try 2.2). Red cells are «барих / баригдах», never «наалдах».

### 1.2 Text

One caption at a time (SCENES Y.9), one new term per prompt at most, glossary terms only; strip notes pinned per line.
Every line is also a narration line for D-050 (a NARRATION block follows the scripts).

### 1.3 The go-on rule (fixes the HT stall for every new beat)

Every wait in H2, H4, H7+ and H9 has, from its first frame:
1. a PROGRESS ROW of 2-4 pictograms in the caption card (what the beat asks, in order; the current one ringed: shape, not
   colour alone);
2. the hint ladder of the hands layer: hint 1 at 8 s idle (`hands.hint(what, 1)`: the ring at the next thing + the beat's
   h1 row), hint 2 at 16 s (the ghost hand), the Skip chip at 25 s idle (the pause handle's Skip is always there, D-054);
3. a NEXT target once the beat's minimum is done, in view until pressed: the caption's «Дараах» (NAV.btn.1) AND a large
   still NEXT plate on the tray's right edge (poke or ray; arrow pictogram). No beat ends by waiting; an OPTIONAL act
   never blocks NEXT and never triggers a reminder loop (bio 3.4). Constants `V6_WAIT = { hint1S: 8, hint2S: 16, skipS: 25 }`.

### 1.4 Bytes (3.9 kB gzip headroom on the student path)

All new modules load in the lazy `hands` chunk: `src/scenes/hands-ride.js`, `hands-release.js`, `habit-bench.js`, the H7+
additions inside `hands-platelets.js` (already lazy); sims `src/sim/ride-log.js`, `ldl-release.js`, `habit-model.js`;
strings in `src/lesson/strings-hands.js` (lazy pack). `u02-world.js` imports nothing new at top level: the surfaces come
through `src/core/hands-world.js` as H5-H7 do. The boot-path cost is the plan rows in `plan-u02.js` (boot-u02): keep each
new step's `completes` to one short line (about 1 kB otherwise) and put the long form in SCENES Y.10 with the scripts.
render runs `perf.sh --prod` after each wave.

---

## 2. Part A - H2-01 "the scout ride" (in place of W3-01 with `hands=1`)

What the student must understand: **Inside the artery the blood is mostly red cells, with fewer, smaller platelets and
very few white cells, carried along a smooth lining; it flows faster the farther it is from the wall.**

Frame: "Before the story starts, meet who is in the blood." What the log names comes back later: the lining (steps 1-2),
the white cell (H5), the platelets (H7), the slow flow at the wall (where the deposit starts, F-052).

Comfort frame: the ride itself is today's (UI-140..UI-149; 20 s on `route=hands`, 30 s on main; `U02_RIDES`). UI-150
stays: **while the ride root moves there is no world target and no haptic.** Hand work happens only while the world is
STILL: at the start pose before «Явах», and at the arrival from 1.0 s after the stop. (Bio's draft asks to point DURING
the ride, RIDE.cap.2 "point at a cell getting ahead of you"; that is a pick on a moving target from a moving view, which
UI-150 and the xr review forbid. Here the speed item is WATCHED during the motion and answered after; XQ-A4 asks xr
whether a live pick may ever be allowed.) Calm during the motion is UI-146 (glass, back to the start pose, never restarts
by itself); prediction and log are kept. `ride=fade`: one fade; the watch line is not shown; the answer comes from the
tray card alone. Nothing moves towards the student; the tray card's arrows grow at most 5 deg/s (RC-11).

| # | The student does (in order) | Completes when | s (hands / main) | Reuse | New |
|---|---|---|---|---|---|
| A1 Predict | At the still start pose a FLOW CARD stands on the pod's tray: a side view of half the channel (the lining strip below, the dashed middle line above) with three snap slots (at the wall; in the middle; an "=" slot for "the same everywhere") and one ARROW TOKEN. RIDE.pan.2 asks; the caption card shows the three answer names S1-08.ans.1-3 beside their slot pictograms. Takes the token, lets it go over a slot: it snaps (corner marks show where); may move it until «Явах» | token in a slot (`predicted`); unscored; then RIDE.go.1 | 15 / 15 | twin-lab's chip-and-slot snap (factor it into a small shared helper of the lazy chunk); `createHabitToken`'s look (`src/bio/hands-kit.js`) for the token; `hands.comfortPoint` | xr `src/scenes/hands-ride.js` (tray, card, slots); art flow card, arrow token, three slot pictograms |
| A2 Ride and watch | Presses «Явах» (V.btn.1; or «Цонхоор харах», V.btn.2). With the cue: RIDE.fbr.6 (REQUIRED before any speed line: the wall does not move, you flow with the blood), then RIDE.cap.3 (watch a cell getting ahead of you). At 12 s presses «Бодит цус» (V3-03, as today). RIDE.fbr.7 near the stop | arrival (`ride_end`), as today; true density pressed as today | 25 / 35 | `w.ride.start(source, { lengthS, endFade: null })`, `w.ride.whenEnded()`, `setTrueDensity` | world: `endFade: null`, then `w.ride.leaveTo('cutaway')` (the same fade `endFade` plays) called by the lesson after A4 |
| A3 Look and log | At the still arrival (layer on after 1.0 s still) RIDE.cap.1 shows the LOG board in the caption card: «Улаан эс», «Ялтас (тромбоцит)» (S1-02.ans.1, .3; the platelet's first use moves here, bio 1.5), «Цагаан эс» (S1-02.ans.2), «Дотор давхраа» (RIDE.ans.2, optional). Aims the glove's ray at a still neighbour or the wall and presses: a thin ring stands round it and its log NAME is ticked (names only; no sentence yet). Any order | 3 of the 4 ticked (`logged` x 3); the 4th stays open until NEXT | 25 / 30 | `rideCellAt(ride, group, i, G, out)` and `RIDE_SHAPES.insideCell` (`src/sim/ride.js`) to pick a still instanced cell on the CPU; `createRideWall` for the wall; `hands.hint` | xr `pickRideThing(ray)` (cells, wall; hit areas >= 3 x 3 deg, targets >= 1.0 m from E); sim: one platelet within about 8 m of the eye in the cruise AND in view at the arrival (one draw of the existing population, 16 : 240 unchanged, bio 1.3); option B white cell (below) |
| A4 Answer, then the sentences | The token's slot is ringed and the card's five arrows grow (3 s) to the true profile (zero at the wall, longest in the middle): RIDE.fbr.9. Then, one line at a time for the items met: RIDE.fbr.1, RIDE.fbr.2, RIDE.fbr.3 (+ RIDE.fbr.4 with option B; RIDE.fbr.5 first with option A), RIDE.fbr.8 if the lining was ticked; the listen line on the heartbeat (BQ-A3). Presses NEXT | `next` after the last line's reading time -> the world fade into the section at 15 (or the close-up for H4) | 25 / 25 | the fade of `endFade: 'cutaway'` | sim `src/sim/ride-log.js` `profileArrows(n, out)` = u(y) / u(middle) at n heights (F-049), pure, lazy; audit `ride-answer` (0 at the wall, 1 at the middle, monotonic) |
| Total | | | **90 / 105** (today 45 / 60) | | |

The white cell (bio 1.2 O3): **option B** is taken: exactly ONE white cell is added by the sim (1.9-2.5 m, rough round
surface, pale like the others, CARRIED at its height's speed and drifting by the shear, never rolling on the lining, never
faster than its neighbours), entering the near view no earlier than about 10 s into the cruise and standing in view at the
arrival; RIDE.note.1 «Цагаан эсийг нэмж зурсан.» stands from its first frame in view to the answer. Option A (none drawn;
RIDE.fbr.5 answers "not met") is the fallback if the sim cannot place it in view at the stop.

Skip (pause handle): before A2 the token stays empty and the ride starts as today; in A2 UI-146's skip (fade to the
arrival); in A3 the three nearest names are ticked under no cover; then A4 with every sentence.

Lines in order: RIDE.pan.2 + S1-08.ans.1-3 -> RIDE.go.1 DRAFT «Одоо явж, шалгаарай.» (20) -> [press] V.ride.cap.1 stands
-> RIDE.fbr.6 -> RIDE.cap.3 DRAFT «Чамаас түрүүлж буй эсийг / ажиглаарай.» (24/11; bio's RIDE.cap.2 with "watch" for
"point at") -> [true density] V3-03.cap.1, V.note.9 -> RIDE.fbr.7 -> [arrival] RIDE.cap.1 -> names -> RIDE.fbr.9 -> the
item sentences -> NEXT. Hints: RIDE.h1.0 DRAFT «Сумыг аваад нэг нүхэнд / тавиарай.» (A1), RIDE.h1.1 (the platelet).
Strip as built: «1/{N}» with V.note.9, NOTE.note.23 at the start, NOTE.note.25, NOTE.note.1 once; RIDE.note.1 (option B).

Open for bio: **BQ-A1** the tray card's arrows as F-049's parabola over the whole half-channel (the pod rides 11 um from
the wall; the card is not the pod's view): label «Загвар»? **BQ-A2** RIDE.cap.3 (watch, not point) and RIDE.go.1.
**BQ-A3** the heartbeat as a LISTEN line on the arrival (bio O6 allows it there): DRAFT RIDE.fbr.10 «Зүрх бодит хурдаар
цохилно; / энд эс {F} дахин удаан.» (27/~22; {F} = the strip's K, computed) - or the teacher guide only.
xr: **XQ-A1** amend UI-150 for `hands=1`: the layer is ON at L4 only while the ride root is still (start pose >= 1.0 s
after the fade-in until the «Явах» press; arrival >= 1.0 s after the stop), OFF in between (code today:
`handsApi.update(delta, !gliding && place !== 'L4')`). **XQ-A2** a tray inside the pod console (top below -27.8 deg; the
reach box 40-70 deg below the eye line) at E and E - 0.10. **XQ-A3** ray picks on still instanced ride cells (a platelet
1.1 x 0.31 m) from a seated child; the true-density view is never a pick time. **XQ-A4** whether bio's live pointing
during the cruise could ever pass UI-150 (default here: no).

---

## 3. Part B - the blockage made by hand

The chain the student now does with the hands, in route order: H4 (cholesterol into the wall) -> H5 (the white cell) ->
H6 (time, measure, wipe) -> H7+ (crack, platelets, fibrin, red cells, shut). Steps 2-5 by hand; step 1 stays the V4 page
on main (W4-01) and a line inside H4 on `route=hands` (BQ-B2). H3 (the effort test) stays "later".

### 3.1 H4-01 "the release test" (step 2; in place of W4-02 with `hands=1`; new on `route=hands`)

What the student must understand: **Cholesterol-carrying particles, always in the blood, are carried THROUGH the lining
cells INTO the wall, and more of them are held where the lining works less well.**

Level L3W, the wall close-up (M 3000, `createWallCloseUp`), model age 15 (never "yours"). On `route=hands` one fade from
the ride's A4. Far: the close-up's lining with two place rings on its blood side: P1 upstream beside the patch (long,
lined-up cells), P2 the patch (`Closeup_Lining_Site`; rounder cells). Near: the tray with ONE puffer holding a puff of 10
gold dots (drawn enlarged), later the time wheel. Constants are bio's (owner-try 2.1, phase2 4.2), copied, not new.

| # | The student does | Completes when | s (hands / main) |
|---|---|---|---|
| B1 Predict | Aims at P1 or P2 and presses: a small pin stays there (the guess). Unscored; no answer cue | `predicted` (or hint 2 + 6 s: on without a pin) | 10 / 10 |
| B2 Release 1 | Takes the puffer (sticky), aims at a place ring (a thin ring round the aimed place), lets go: the puff glides out INTO THE BLOOD above that place (never onto or into the lining). The dots drift with the flow; at P1 of 10: 2 cross THROUGH one lining cell each (in at the top, out at the underside, the cell whole), 1 of them leaves the wall again, 1 stays; the rest are carried out of the piece. One neutral tick at the let-go. The puffer is back on the tray, full | `released` at the first place and its play done (about 6 s) | 15 / 15 |
| B3 Release 2 | The same at the other place: at P2 5 cross, 1 leaves again, 4 stay. Counts FIXED on every repeat (only which dots is drawn anew); more releases are free and change nothing | `released` at both places | 15 / 15 |
| B4 Read | RELS.fbr.1, RELS.fbr.2 (the counts are SEEN as dots, never written); the guess pin stays; no "right" | reading time | 10 / 10 |
| B5 Turn 15 -> 25 | The puffer leaves; the time wheel comes (H6's; TIME.cap.1's first use moves here, BQ-B3). One turn: the close-up's age runs 15 -> 25, forward only, at most 5 years a second (bio; the build may cap lower so that the close-up's crossings stay visible - nothing rewards speed). Arrivals go on by themselves (wall-ldl's schedule), rest, sink, gather in the deep inner layer at the patch, few beside it; the lining whole; nothing named «товруу»; no white cell yet. RELS.fbr.3 at 25; STEPV.plate.2 | age 25 by the wheel and RELS.fbr.3 read; H5 starts in the same close-up at 25 | 15 / 20 |
| Total | | | **65 / 70** (main: W4-02 was 75) |

Time values (bio 2.1): «Загвар» while dots travel and cross; at the wheel «Хурдасгасан» while turned, «Секундэд {Y} жил»
/ «{MO} сар» computed from the turn, «Зогссон» when still. Strip: NOTE.note.5 ({K} computed), NOTE.note.14, RELS.note.1,
TWIN.fig.1, NOTE.note.12 at the wheel, RELS.note.2 «Цусанд тэд үргэлж байдаг.» while dots are on the tray or the glove.
Never: a ratio, "bad cholesterol", a food, a dot lying on the lining, "nothing enters where the lining works well", a cue
per dot.

Lines in order: [V.cap.1 «Өсгөлт {MAG}×»] -> RELS.cap.3 DRAFT «Хаана олон нь үлдэх вэ? / Заагаад дараарай.» (23/18) ->
RELS.cap.1 (NEW TERM, alone) -> RELS.cap.2 -> [puff 1, puff 2] -> RELS.fbr.1 -> RELS.fbr.2 -> (route hands only)
EFRT.fbr.3 at the patch -> TIME.cap.1 -> RELS.fbr.3. Hint RELS.h1.1 DRAFT «Суллагчийг аваад цагираг / руу заагаарай.»
(24/14).

Skip: `release.skip()` under one cover: both puffs' end states, age 25, the owed lines (RELS.fbr.2, .3).

Reuse: `src/sim/wall-ldl.js` (crossing spots `zones.crossings`, rest, sink, gather, `setLiningState`, `heldShare`), the
close-up's patch marks, `src/bio/ldl.js` `createLdlBeads`, the aimed let-go of `hands-platelets.js` (`aim.coneDeg`, the
ring at the far target, the glide out), the wheel of `hands-time.js` with kit2 `createTimeWheel` and
`src/sim/channel-measure.js` `dialLapse` / the ratchet, `hands.comfortPoint`, `hands.hint`.
New: sim `src/sim/ldl-release.js` (pure: one puff of 10 per release, the fixed fates per place, paths that end through a
crossing spot of one cell; audit `release-fates`: 2/1/1 and 5/1/4 on every repeat, no dot at rest on the lining surface,
none between cells, none moved by the hand); art: the puffer, the two place rings; xr `src/scenes/hands-release.js`
(lazy), wired as `world.hands.release`; lesson: step `H4-01` (`beat: 'H4-01'`, `hands: true`, `step: 2`, on ALL_H; W4-02
gets `hands: false, beat: 'H4-01'`), its script in hands-beats.js.

Open for bio: **BQ-B1** the guess line RELS.cap.3 (an unscored prediction). **BQ-B2** on `route=hands` nothing has said
why the patch is marked: may EFRT.fbr.3 «Дотор давхраа бүтэн, гэхдээ / муу ажиллаж байна.» stand at P2 without the effort
test, and the plate show 1 then 2? **BQ-B3** TIME.cap.1's first use in H4 (then H6 starts from it).

### 3.2 H7+ "the clot, built in stages" (extends H7-01; step 5 inside the "what if")

What the student must understand: **At the crack the body's wound-sealing starts - platelets, then fibrin threads, then
red cells the flow brings into the net - and stage by stage the clot narrows the artery until no blood passes.**

This is bio's form (owner-try 2.2, ruling M): the hand stands for WHERE the body's clotting chemistry makes a thread,
never a force (FIBR.note.1 while the hand draws); the red cells are brought by the FLOW, never placed or held by the hand;
an assist makes every stage end the same for every player. Added by this design: the student MEASURES the channel with
H6's caliper before the threads and at the shut, so the narrowing is the student's own numbers (BQ-C1).

| # | The student does | Completes when | s (hands / main) |
|---|---|---|---|
| C0 | As built: «Энд үзэх», the announced tear (far), PLAT.cap.1 (the platelet is already named in the ride: the line stays, bio 1.5), PLAT.cap.2, three platelets placed on the crack; PLAT.fbr.2 (they clump); the plug covers the crack (drawn closed share 0.3) | 3 `platelet-held`; the plug drawn | as built |
| C1 Measure | TIME.cap.2: aims at the throat and squeezes: H6's marks close on the edges, TIME.tmpl.1 «Дотор өргөн: {W} мм» from the DRAWN closed share (below); CLOT.fbr.1 | `measured` | 8 |
| C2 Stage 1 | FIBR.cap.1 (NEW TERM «фибрин», alone), FIBR.cap.2. Drags from one anchor to another (a caught platelet, the mass, an existing thread, the torn rim; generous snap; H6's wipe drag on a far surface): a fine, slightly curved thread forms along the drag. Two threads; then the model adds the finer net round them and the flow brings red cells that are held (3); closed 0.5. FIBR.fbr.1 after the first thread, FIBR.fbr.2 after the first held red cells. A drag off the anchors (whole lining, the unbroken cap, mid-stream): no thread, the trace fades, FIBR.fbr.4 once. No drag for 4 s: a thread forms by itself between the two nearest anchors | 2 threads (hand or assist), stage played | 14 |
| C3 Stage 2 | The same: two threads; red cells 5; closed 0.7; FIBR.fbr.3 | as C2 | 12 |
| C4 Stage 3 | The same: two threads; red cells 8; closed 0.85 (a measurement here is free: TIME.tmpl.1) | as C2 | 12 |
| C5 Shut | By itself to closed 1.0 in about 4 s: PLAT.fbr.3; the flow stands («Зогссон») | `blocked` | 4 |
| C6 Measure at the shut | TIME.cap.2 again: the marks meet; no digits; CLOT.fbr.4 | `measured` | 6 |
| C7 | As built: PLAT.fbr.4 (NEW TERM clot) -> PLAT.fbr.5 -> the callback on the heart copy (PLAT.cap.3 .. PLAT.fbr.10) -> the embolus picture (PLAT.fbr.11, .12) | as built | as built |
| Total H7 | | | **160 / 180** (today 100 / 120: +60 on both) |

Constants (bio 2.2, copied): 3 stages x 2 hand threads (6, an illustration number: FIBR.note.2 in turn); assist 4 s;
red cells held 3 / 5 / 8, mostly on the up- and downstream faces, the part over the tear stays pale; closed share drawn
0.3 / 0.5 / 0.7 / 0.85, then to 1.0 in about 4 s; the flow passes all along, faster through the gap, no whirl, stands at
the shut; threads pale whitish, NOTE.note.6 with KF COMPUTED from the drawn width, 0.15 um and the section's M; red cells
keep their disc shape. Time: «Загвар» with NOTE.note.21 for the whole hand phase, cells moving on the section's flow
curve; NEVER «{R}× хурдан» over moving cells; «Зогссон» once the flow stands. Feedback: one tick of fixed strength per
thread; nothing at the shut.

The read-out (BQ-C1): W = H6's inner width at 65 (0.75 mm, the sim's value) x sqrt(1 - closed share), the share of the
DRAWN clot: about «0,6» after the plug (0.3), «0,5» / «0,4» / «0,3» after the stages (0.5 / 0.7 / 0.85), computed by the
sim, never typed.

DRAFT lines: CLOT.fbr.1 «Ялтсууд хагарлыг бүрхэж, / судас нарийслаа.» (24/16; F-101, F-107); CLOT.fbr.4 «Дотор өргөн
үлдсэнгүй.» (22; at the shut). Everything else is bio's FIBR / PLAT / TIME rows.

Skip: `platelets.skip()` under one cover (the shut state), owed PLAT.fbr.4, .9, .10 as built; no width after a skip.

Reuse: `src/sim/platelet-crew.js` (phases, the patch, the copy), the section story's `story.clotHold.hold.seek(fill)` /
`story.setClot(fill, { live })` driven from the drawn closed share, H6's measure (kit2 `createMeasureMarks`,
`createChannelMeasure`'s station B, `formatMm`), H6's wipe drag (a disc riding on the far surface), the fibrin look of
`src/bio/clot.js` (`FIBRIN`). New: sim - `platelet-crew.js` gets `threads: { stages: 3, perStage: 2, assistS: 4, closed:
[0.3, 0.5, 0.7, 0.85], redHeld: [3, 5, 8], toShutS: 4 }`, anchors, `thread(a, b)` -> formed | refused, `widthMm()`; audits:
an idle hand ends exactly like a busy one, a drag off anchors never forms a thread, no red cell moved by the hand, no
`{R}×` value while cells move, every width computed. art: anchors' snap marks, threads formed along a stroke
(instanced; three-way junctions in the model's finer net; no free ends), held red cells by stage. xr: in
`hands-platelets.js` the drag on the far clot, the measure at C1 / C6 (import hands-time's marks code, no copy). lesson:
H7-01's script with C1-C6 and the lines; `V5_H7.threads`.

Open for bio: **BQ-C1** the two measurements inside H7 (the read-out from the drawn closed share x 0.75 mm, under
NOTE.note.33 and «Загвар»). **BQ-C2** CLOT.fbr.1, CLOT.fbr.4; the caliper at the shut with no digits (F-244: total
occlusion is stated otherwise by doctors).

---

## 4. Part C - H9-01 "the habit bench" (in place of HT-01 with `hands=1`; W9-01 / W10-01 stay the fallback)

What the student must understand: **From age 15 a person can lower the risk with a few habits - no tobacco, moving about
an hour a day, more fruit and vegetables and less salt - and other factors are reduced with families and doctors; fewer
factors means a slower-growing deposit and fewer people of a group falling ill, never none, and a habit slows a plaque,
it does not remove it.**

Form (D-057 (3) C; bio phase2 4.3 and owner-try 3): two twins aged 15, each stands for 100 people (TWIN.pan.2, required).
Both carry the SAME load, put on by the MODEL (never by the student; BQ-D1). The student only REMOVES tokens from twin B's
board. Every token is TWO-SIDED: the factor on its face (the RISK.card row as it stands), on its back the habit or the
help that lowers it. Taking a token off the board turns it over in the hand: every habit is met as the answer to one
factor. Alcohol is NOT on the board (bio 3.1: it stays on the V4 sort page only); weight carries no habit of its own.

Far (the twin lab's display, `src/scenes/twin-lab.js`, at the section's place): the two sections side by side, the two
groups of 100 above them, the age digits between; twin A's board beside its section (display only). Near: twin B's BOARD
on the tray, 3 x 3 tokens (7 free; age and heredity clamped), below it the HABITS RACK (a turned token docks there by
itself), the AGE RAIL (the lab's), and at the chest the POCKET slot.

| # | The student does | Completes when | s (hands / main) |
|---|---|---|---|
| D1 Meet | TWIN.pan.2 (required); RND2.cap.1; HABT.cap.1 DRAFT «Хүчин зүйлийн ард түүнийг / бууруулах зуршил бий.» (26/21); the progress row board -> age -> pocket | reading time | 12 / 15 |
| D2 Turn the factors | Takes a token off B's board (press at it): it turns over in the hand (0.4 s) to its back; the caption shows its line (table); lets go anywhere: it docks in the rack. Far: twin B's figure gets the pictogram. A clamped token wiggles; its line once. Any order, as many as wanted | at least 3 tokens off; then the age handle unlocks (ring, then hint); more may come off until the pull | 55 / 70 |
| D3 Pull 50 years | TWIN.cap.1: pulls the lab's age handle; 15 -> 65 on both. Arteries and counts follow the TWIN MODEL as built (below). Lines as HT's after a result: TWIN.tmpl.1 (A, then B) -> TWIN.fig.1 (TWIN.note.6) -> TWIN.fbr.1 or TWIN.fbr.5 / .6 by R-1 -> RND2.fbr.3 -> RND2.fbr.4 | the pull's `result`; the lines read | 35 / 35 |
| D4 Keep one (OPTIONAL) | HAB.pan.1 re-broken «Зүрхээ хамгаалах нэг зуршил / сонгоорой.»: the rack shows the four habit faces (HAB.card.1-4); takes one and puts it in the POCKET at the chest: its HB15 line, HB15.fbr.5 (only after cards 1-3), HAB.fbr.1 re-broken «Зүрхээ хамгаалах зуршил / одооноос эхэлдэг.»; the "noted" sound. The choice is private (never on the teacher page) | nothing: NEXT is live from the pull's result on | 18 / 25 |
| D5 Go on | NEXT (plate + «Дараах») is in view from D1. Before the pull a press rings the handle once; a second press is Skip (the lab finishes the run with the tokens taken). From the result on, a press goes on, chosen habit or not | `next` -> one fade to the body (W12) | 5 / 5 |
| Total | | | **125 / 150** (HT today 80 / 110) |

The nine tokens (face = the RISK.card row unchanged; back as listed):

| Token (face) | Back: pictogram and line | Changes the twin model? |
|---|---|---|
| 1 Тамхи татах, тамхины утаа | no-tobacco habit (HAB.card.2); HB15.fbr.1 | YES: a habit chip |
| 6 Хөдөлгөөний хомсдол | move habit (HAB.card.1); HB15.fbr.2 | YES: a habit chip |
| 7 Эрүүл бус хооллолт | fruit, vegetables, less salt (HAB.card.3); HB15.fbr.3 | YES: a habit chip |
| 3 Цусны даралт ихсэх | family-and-doctor pictogram (HAB.card.4); HB15.fbr.4 then HB15.fbr.6 | no (bio defect 8) |
| 4 Цусан дахь холестерин ихсэх | family-and-doctor pictogram; RND2.fbr.6 «Энэ хүчин зүйл багаслаа: / эрсдэл буурна.» | no |
| 5 Чихрийн шижин (эмчилж, хяналтад байлгаж болно) | family-and-doctor pictogram, the gloss kept on the face; RND2.fbr.6 | no |
| 8 Илүүдэл жин | the move and food pictograms, no body; DRAFT HABT.fbr.8 «Хөдлөх, хооллох зуршил / үүнд тусална.» (21/14) (BQ-D2) | no |
| 9 Нас (clamped) | RND2.fbr.5 | no |
| 10 Удамшил (clamped) | TWIN.fbr.3, then RISK.fbr.5 line 2 re-broken «Гэр бүлээ мэдэх нь үзлэгт / орох шалтгаан.» | no |

The model (bio 3.3; no new numbers): the twins' arteries and counts are the twin model's AS BUILT
(`src/sim/twin-model.js`: `twinEffectiveAge`, `drawTwinGroup`), driven by how many of the THREE habit tokens (1, 6, 7) are
off: 0 / 1 / 2 / 3 -> g 1.0 / 0.9 / 0.8 / 0.7 and 11 / 9 / 7 / 5 of 100 with TWIN.note.2 / .4; twin A is 0 (11). Tokens
3, 4, 5, 8 get a "reduced" mark on B's board and their line, and change no count and no artery; TWIN.note.5 «Загварт
зуршлын тоо л чухал.» stands in the strip with the result when any of them is off (the model counts habits only). Strip
from D1 TWIN.note.1; HB15.note.1 with every HB15.fbr.1-3; no F-231 number anywhere. `habit-model.js` is therefore only the
token table (face, back, line ids, chip or not) and the call into the twin model: no new arithmetic.

Optional on main only, off by default (`h9cell=1`): after D2, the white cell's job again (RND2.cap.2) with phase2 table
4.3's supply chosen by how many of the four model causes (cards 1, 3, 4, 5) are off: +35 s. And, once H3's widening
exists, bio 3.1's same-day picture for tokens 1 and 6 (B's artery widens a little on effort, A's less; «Товчилсон»,
EFRT.note.1, TWIN.fig.1).

Skip: `bench.skip()` under one cover: the tokens taken stay off (none taken: tokens 1, 6, 7 come off by the model), the
run finishes with its required lines, the pocket stays empty, NEXT is live.

Reuse: `twin-lab.js` (far display, the 200 figures as ONE InstancedMesh, the age rail, `setPullAllowed`, the covered
reset, `result`), `src/sim/twin-model.js`, `src/bio/hands-kit.js` `createHabitToken` and `TOKEN_ICONS` (RISK_ICONS +
HABIT_ICONS: both faces exist), `V4_RISK.icons` / `V4_HABITS`, HT's result lines (`twinLines` in hands-beats.js).
New: sim `src/sim/habit-model.js` (the token table; audit: a count only from tokens 1, 6, 7; A always 0 habits; nothing
ever put on); art: the two-sided token and its turn, the 3 x 3 board with two clamps, the rack, the pocket at the chest,
the "reduced" mark, the NEXT plate; xr `src/scenes/habit-bench.js` (lazy; imports twin-lab's parts, the lab itself
untouched so HT-01 remains the fallback), wired as `world.hands.bench`; lesson: step `H9-01` (`beat: 'H9-01'`, `hands:
true`, moment W9) stands before HT-01; HT-01 plays only when the bench surface is missing, and W9-01 / W10-01 only when
neither is there (the lesson's `played(beat)` decides; plan-u02's `inForm` needs a small change for a beat with two
hand forms).

Open for bio: **BQ-D1** twin A carries the nine factors put on by the model: does that read as "a bad twin" (S-3)? The
alternative is A's board under a cover labelled DRAFT «Загварын ачаалал». **BQ-D2** the weight token's back (no body word,
G-206) and HABT.fbr.8. **BQ-D3** alcohol absent from the hands route altogether (W9's sort page is not played there): is
that acceptable, or should it be a tenth token whose back says only "on the sort page"? **BQ-D4** HABT.cap.1 and the
cover line.

---

## 5. Completion conditions (one line each, for the task file and plan rows)

| Step | Completes when (every act deliberate) | Skip |
|---|---|---|
| H2-01 | `predicted` && arrival (or the fade form) && 3 `logged` && `next` after the last sentence | ride skip as UI-146; three names ticked under no cover; all sentences |
| H4-01 | (`predicted` or hint 2 + 6 s) && `released` at P1 and P2 && RELS.fbr.2 read && age 25 by the wheel && RELS.fbr.3 read | `release.skip()` under one cover + owed lines |
| H7-01 (H7+) | as built to 3 `platelet-held` && `measured` (C1) && 3 stages (hand or assist) && `blocked` && `measured` (C6) && the built callback / embolus conditions | `platelets.skip()` as built |
| H9-01 | TWIN.pan.2 read && >= 3 tokens off && one pull's `result` && RND2.fbr.3 and RND2.fbr.4 read && `next` (the pocket optional) | `bench.skip()` under one cover + required lines |

Logs (never shown, never a score): `v4.h2` { predicted: 'wall' | 'middle' | 'same' | null, logged, form, calm, white:
'B' | 'A' }; `v4.h4` { guess, releases, wheelS }; `v4.h7` adds { widths, threads: { hand, assist, refused } };
`v4.h9` { off, clampedTries, habits, kA, kB, kept, nextEarly }.

---

## 6. Route length (design seconds; plan-u02 `t`; nothing measured)

| Step | `route=hands` today | new | main (hands=1) today | new |
|---|---|---|---|---|
| W0-01, (W0-02, W0-03), H0-01, H1-01 | 10 + 20 + 80 | same | 55 + 20 + 25 + 30 + 100 | same |
| W3-01 -> H2-01 ride | 45 | 90 | 60 | 105 |
| W4-01 step 1 | - | - | 35 | 35 |
| W4-02 -> H4-01 | - | 65 | 75 | 70 |
| H5-01, H6-01 | 70 + 80 | same | 85 + 100 | same |
| H7-01 -> H7+ | 100 | 160 | 120 | 180 |
| H8-01, W8-01 | 115 | same | 150 + 70 | same |
| HT-01 -> H9-01 | 80 | 125 | 110 | 150 |
| W11 quiz (vr), W12-01 | 20 | same | 125 + 25 | same |
| **Total** | **620 (10:20)** | **835 (13:55)** | **1,185 (19:45)** | **1,325 (22:05)**; 1,200 (20:00) with the quiz on paper |

Both stay inside the 28-minute target and the 30-minute cap. A leaner short route (jury, station rotation, about 12:30):
the ride log needs 2 names (-10), H4 skips the guess (-10), H7+ has 2 stages (-15), H9 needs 3 tokens and plays no
optional line (-15), the H8 replay off as today. The pace keeper (V4_PACE) takes the same cuts on main when behind.

---

## 7. Build order (recommended; at most 3 agents at once, files never shared)

0. **bio** answers the open BQ-A1..A3, B1..B3, C1..C2, D1..D4 (short; most of the content is ruled) and places the DRAFT
   lines of this file in SCRIPT 48 as PROV. sim and art may start now: their numbers are bio's.
1. **H9 first** (the owner's clearest pain and the stall): art (two-sided token, board, rack, pocket, NEXT plate) and sim
   `habit-model.js` -> xr `habit-bench.js` + wiring -> lesson H9-01 with the go-on rule -> qa rows (`u02-hands-bench`:
   tokens only come off; counts only from tokens 1, 6, 7; NEXT reachable at every wait; the pocket optional).
2. **H7+** in parallel with step 1 (other files): sim stages in `platelet-crew.js` -> xr in `hands-platelets.js` -> lesson
   -> qa (`idle-ends-same`, `thread-on-anchor`, no `{R}×` over moving cells, widths computed).
3. **H4**: sim `ldl-release.js` + art (puffer, rings) -> xr `hands-release.js` + wiring -> lesson H4-01 -> qa
   (`release-fates`).
4. **H2 the ride** last: it needs xr's UI-150 amendment (XQ-A1..A4) and the most comfort judgement: xr `hands-ride.js` +
   the world's `leaveTo`, sim `ride-log.js` and the placed platelet / white cell, art (flow card, token, pictograms) ->
   lesson -> qa (`ride-hands-still`: zero targets and zero haptics while moving; `ride-answer`; RIDE.fbr.6 before any
   speed line).
5. After each: the three route audits, `perf.sh --prod`, bio's read in place, then the owner's headset.

## 8. Device checks to queue (an adult first)

H2: aiming at a still neighbour from the pod; the log read while seated; the arrow growth at the tray; is the ride still
"boring" (the owner's word is the measure). H4: the puff's drift readable at 3000x; the patch's difference seen without
words. H7+: a drag from anchor to anchor on a far clot at 1.3 m; the two widths legible (DC-UI-01 rule). H9: nine 68 mm
tokens in 3 x 3 (about 0.25 m wide) inside the reach box; the pocket at the chest without a lean; NEXT found without help.

## 9. Bio's review of 2026-12-13 against the first draft of this file (what changed, what stays open)

| Point | First draft | Bio ruled | Now in this file |
|---|---|---|---|
| Ride: speed line | "watch the cells above and below" | blocker without RIDE.fbr.6 first; ask "a cell getting ahead of you" | RIDE.fbr.6 at the start press; RIDE.cap.3 (watch form) |
| Ride: pointing | at the still arrival only | log items pointed DURING the ride (RIDE.cap.2) | still-only kept (UI-150); XQ-A4 asks xr; RIDE.cap.2 not used |
| Ride: heartbeat | a log item (tap a beat lamp) | F as something seen; a listen line only | dropped from the log; BQ-A3 listen line |
| Ride: white cell | none drawn, log answers "rare" | option B: one added, RIDE.note.1 | option B, option A as fallback |
| Ride: prediction | two slots | three answers S1-08.ans.1-3 | three slots |
| Ride: sentences | at each tap | names only at the tick; sentences on arrival | as bio |
| H4: time value; dial | asked; 0.75 years/s | «Загвар»; at most 5 years/s | as bio (the build may cap lower) |
| H4: label | - | RELS.note.2 new | added |
| H7+: threads | three drag bands, named «утаслаг тор» | «фибрин» NEW TERM; 3 stages x 2 threads, anchor to anchor; assist 4 s | as bio |
| H7+: red cells | the hand's squeeze lets the blood through | brought by the flow, never by the hand | the squeeze act removed |
| H7+: time and widths | one rate «{R}× хурдан»; widths from `openDiameter` | «Загвар» + NOTE.note.21; closed share 0.3 / 0.5 / 0.7 / 0.85 authored | as bio; widths from the drawn share; the two measurements stay OPEN (BQ-C1) |
| H9: tokens | ten, every one with a habit back incl. alcohol and weight | alcohol and weight are not habit cards; BP, cholesterol, diabetes are reduced with families and doctors | nine tokens; alcohol off the board; weight back = move and food pictograms (BQ-D2) |
| H9: effect | g per removed token (0.0375), arrivals thinning | counts and arteries only by the three habit chips (11 / 9 / 7 / 5); no F-231 number | the twin model as built; the arrivals thinning dropped |
| H9: keep one | completes the beat | optional, no reminder loop | optional; NEXT live from the result |
