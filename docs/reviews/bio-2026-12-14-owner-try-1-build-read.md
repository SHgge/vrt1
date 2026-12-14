# Bio build read 2026-12-14 - T-013 step 3 (D-063): H2, H4, H7+, H9 as built

Reviewer: biomedical-content-expert. Release-gate read of the four new hands beats AS BUILT (code at HEAD 7230df2 + the
working tree). Read: my rulings `bio-2026-12-13-owner-try-1.md` (Parts 1-4, Conflicts, Answers);
`src/lesson/hands-beats.js` (H2-01, H4-01, H9-01, H7+ inside H7-01), `src/lesson/plan-u02.js` (rows and strips),
`src/lesson/strings-hands.js`, `src/core/hands-world.js` (strip mapping), `src/scenes/u02-world.js` (strip notes),
`src/scenes/hands-ride.js`, `src/scenes/hands-platelets.js` (measure), `src/sim/habit-model.js` (token table); the
hand-backs T-013-lesson-beats and T-013-sim. Nothing was run, no frame was looked at. The H7+ thread path never played end
to end in any audit (lesson hand-back), so every H7+ finding is from the code.

## Verdicts

| Beat | Verdict | Blocking for a student release of `hands=1` |
|---|---|---|
| H2-01 scout ride | **PASS WITH FIX** (minor only) | no |
| H4-01 release test | **PASS WITH FIX** | D-2 yes (route=hands) |
| H7-01 H7+ threads | **PASS WITH FIX** | D-1, D-3 yes |
| H9-01 habit bench | **PASS WITH FIX** (minor only) | no |

Nothing is vetoed: no line teaches a false fact. Checks that PASS as built: RIDE.fbr.6 before every speed line on every
path (hands-ride.js:988, :1037; hands-beats.js:1418); RIDE.fbr.10 with «орчим» and {F} computed; option A lines
(RIDE.fbr.5 then .3) true; RELS.cap.1 -> RELS.cap.3 -> RELS.cap.2 (hands-beats.js:1465-1467); H4 counts fixed, «Загвар»
while dots glide, RELS.note.2 from the world (hands-world.js:996); PLAT.note.1 with PLAT.cap.2 and PLAT.fbr.1; TIME.note.1
with every width; no digits at the shut (hands-platelets.js:1966); no «бүлэн» in any caption before PLAT.fbr.4; red cells
«барьж авлаа», never «наалдах»; no line with the student as the clot's subject; no reward cue in H2, H4, H7+ (the only
playCue is SND-HABIT at `kept`, hands-beats.js:633); alcohol off the bench (habit-model.js:64-72, no card 2); no weight
word for teens (token 8 back HB15.fbr.10); HABT.cap.1 as fixed; every number on screen from a FACTS row or computed.

## Defects

**D-1 major (H7+, «бүлэн» before its term page).** `src/scenes/u02-world.js:1501` pushes NOTE.note.21 «Хэмжилтийн
хооронд бүлэнг бид зурсан.» for the whole hand phase (clock 'model', from the plug); `hands-beats.js:552`, `:556`, `:1334`
pin it with FIBR.fbr.2, FIBR.fbr.3 and PLAT.fbr.3. All of these come BEFORE PLAT.fbr.4 gives «цусны бүлэн (тромб)» its
first use (precedent: qa-2026-12-03 SCRIPT recheck, SCENES "NOTE.note.21 ... names the clot"). My own ruling 2.2 accepted
NOTE.note.21 here; that was my oversight. Fix:
- u02-world.js:1501 -> `n.push(STRINGS['FIBR.note.3'], ...KF note of D-3)` (new SCRIPT row FIBR.note.3 «Өсөлтийн
  хурдыг бид зурсан.», 27).
- u02-world.js:1502 and :1517: while H7 is on and PLAT.fbr.4 has not been shown, leave NOTE.note.21 out (a flag set by
  the lesson when PLAT.fbr.4 is shown, as `setInfarctShown` for V.note.16).
- hands-beats.js:552 `note: 'NOTE.note.21'` -> `note: 'FIBR.note.1'`; :556 and :1334 -> `'FIBR.note.3'`.
- plan-u02.js:442 strip: add 'FIBR.note.3'. qa: audit-run.js:3222 checks FIBR.note.3 in place of NOTE.note.21.

**D-2 major (H4, route=hands: no orientation and no term page).** W4-01 is `on: ALL` (plan-u02.js:317), not on
route=hands, so H4 is the first close-up there and V4-02.cap.3 (the close-up's first page, NEW TERM «дотор давхрааны эс»)
never shows. RELS.fbr.1 then uses «дотор давхрааны эс» without its page, and EFRT.fbr.3 «Дотор давхраа бүтэн, гэхдээ
муу ажиллаж байна.» opens the scene with nothing tying it to the marked patch: it reads as "the whole lining (at 15) works
poorly", which is false for the straight part beside the patch (F-052, F-246). Ruling on decision 5: EFRT.fbr.3 FIRST
is CONFIRMED with this fix. hands-beats.js:1453-1455, for `first`:
`{ id: 'V4-02.cap.3', mag: true }, { id: 'EFRT.fbr.3', note: 'STEPV.note.1a' }` (existing rows; STEPV.note.1a «Ялангуяа
судас салаалсан газар болдог.» ties "works poorly" to the branch patch). plan-u02.js:335 rows add 'V4-02.cap.3', :336
strip add 'STEPV.note.1a'.

**D-3 major (H7+, thread thickness not labelled).** NOTE.note.6 «Фибриний утаслагийг {KF} дахин бүдүүн зурав.» is
never shown (lesson hand-back, "Missing APIs"). The drawn strands are about 90x a 0.15 um fibre at the section's M: an
unlabelled size exaggeration (ruling 2.2 "Look"; ART_BIBLE fibrin row). Fix: u02-world.js:1501 adds
`fill('NOTE.note.6', { KF: num(KF) })[0]` once the first thread is drawn, KF = the kit's `web.factorAt(M)` or
`fibrinThreadFactor(drawnMm, M)` (src/sim/platelet-crew.js), two figures, never typed.

**D-4 minor (H4, counts read as measured).** hands-beats.js:1468 RELS.fbr.1 has no note and TWIN.fig.1 (ruling 2.1 labels)
is not shown; RELS.note.1 "measured in rabbits" alone can make 1 vs 4 dots read as a measurement. TWIN.fig.1 (2 lines,
40) does not fit the strip. Fix: `{ id: 'RELS.fbr.1', note: 'RELS.note.3' }`, new SCRIPT row RELS.note.3 «Цэгийн тоо нь
жишээ.» (20); plan-u02.js:336 strip add 'RELS.note.3'.

**D-5 minor (H7+, wording).** strings-hands.js:284-285 FIBR.fbr.3 «...тусам судас нарийсна.» has the same defect as the
CLOT.fbr.1 draft (BQ-C2: "the artery narrows" can read as the wall squeezing). SCRIPT now: «Тор ба улаан эс нэмэгдэх /
тусам дотор өргөн багасна.» (24 / 26). Regenerate.

**D-6 minor (H9, "protects").** hands-beats.js:2367 HB15.pan.1 «Зүрхээ хамгаалах нэг зуршил» and the pocket's closing
HB15.fbr.7 «Зүрхээ хамгаалах зуршил ...» say "protects"; the beat's other lines say "lowers the risk" (F-251; ruling 3.4).
SCRIPT now: HB15.pan.1 «Эрсдэл бууруулах нэг зуршил / сонгоорой.» (27 / 10), HB15.fbr.7 «Эрсдэл бууруулах зуршил /
одооноос эхэлдэг.» (23 / 17). Regenerate. (The main route's HAB.pan.1 / HAB.fbr.1 are not changed by this read.)

**D-7 minor (H2, the profile card's label).** hands-kit3.js:1719 leaves the card's «Загвар» plate blank ("the lesson
writes it"); nothing writes it, and hands-beats.js:1419 pins «Загвар» only while RIDE.fbr.9 stands, so the arrows stand
unlabelled through RIDE.fbr.1-.10. Fix (either): write STRIP.fld.time.8 on `card.anchors.label` while the card shows
(xr / art), or pin 'STRIP.fld.time.8' on every line of `rideAnswer` (hands-beats.js:1419: `note: 'STRIP.fld.time.8'` for
all ids, RIDE.fbr.10 may keep NOTE.note.25 if it is pinned).

**D-8 minor (H2, the log ask).** hands-beats.js:2201 RIDE.cap.1 «Аялалд эдгээрийг олж, заагаарай.» says "these" but no
board lists them (hand-back: no log-board layout), and its hint RIDE.h1.1 "a small, smooth disc" stays after the platelet
is ticked. Fix: show the names still to find with the ask, as A1 does (`rows: ['RIDE.cap.1', ...open item names]`, a full
page; the names S1-02.ans.1, .3, RIDE.ans.2), and `h1: () => (r2.logged.includes('platelet') ? null : 'RIDE.h1.1')`.

## Rulings on the open points

Lesson hand-back "Decisions to confirm": 1 confirmed (a «Дараах» that rings, then acts, is no reward). 2 confirmed. 3
confirmed: «Бодит цус» during the motion is true with the strip at «{F}× удаан» (u02-world.js:1445, F-208 (22)). 4
confirmed (the question is not a speed claim; the answer comes after RIDE.fbr.6). 5 confirmed WITH D-2. 6 confirmed with
D-2 and D-4 (STEPV.note.1a on EFRT.fbr.3, RELS.note.3 on RELS.fbr.1). 7 confirmed (statement, then the ask). 8 confirmed:
the callout stands from before the first caption to the end (hands-beats.js:2339, :2382); A's board = B's starting
tokens. 9 confirmed: SND-HABIT only at `kept` (a learning moment), never at a token, the pull or a count.

Gaps: NOTE.note.6 not shown -> D-3. TIME.cap.2's second «Дараах» going on without a reading: accepted - no width is
shown, CLOT.fbr.1 stays true (the drawn channel narrows), the stage widths come from the sim with TIME.note.1.

Sim "for bio" 1-5: (1) 3 / 5 / 8 are cumulative totals - as meant. (2) diabetes 'turned' - correct (kept under control,
not reduced; F-220); the family token with TWIN.fbr.3 only - correct. (3) a haptic tick only for hand threads - correct.
(4) dial 0.75 y/s - inside the cap of 5 y/s; the strip's value must be the rate followed («Секундэд 9 сар»), not the
turn. (5) the lateral redraw of the scout platelet - true provided its height (distance from the wall) is kept, so its
drift still matches its height.

World strip mapping: H7+ clock 'model' = «Загвар» - correct; its note -> D-1 / D-3. H4 RELS.note.2 - correct.
Option A (no white cell; RIDE.fbr.5 "rare") - true; RIDE.note.1 and RIDE.fbr.4 then never show, as required.

## Files and rows

- `docs/content/SCRIPT.md` section 48: NEW FIBR.note.3, RELS.note.3; CHANGED FIBR.fbr.3, HB15.pan.1, HB15.fbr.7; 48.6
  added (live 925). All PROV. The main session regenerates `src/lesson/strings-hands.js`.
- `docs/content/FACTS.md`: dated clauses in F-250 (NOTE.note.21 only after PLAT.fbr.4; FIBR.note.3 before) and F-251
  (the hands route's "lowers the risk" wording).
- Owners: D-1 world (u02-world.js) + lesson (hands-beats.js, plan-u02.js) + qa (audit-run.js); D-2, D-4, D-6, D-8 lesson;
  D-3 world / xr with art's KF; D-5, D-6 regeneration (main session); D-7 xr or lesson.

## Not known after this read

- How any of this looks or reads in the headset; whether pinned notes and the world's strip turns interleave as the
  code suggests (DC-104..107).
- The same NOTE.note.21-before-term pattern may exist in V4 W5-01 (u02-world.js:1517 runs for any story fill > 0); not
  part of this gate - check at the next V4 read.
- Every Mongolian line is still an AI draft (teacher and physician reads pending, SCRIPT 48.5, 48.6).

## Confirmations 2026-12-14

Read of e103d94 plus the uncommitted D-3 pin (hands-beats.js:1348, u02-world.js:1455 threadKfNote).

- **D-3 placement: PASS.** PLAT.fbr.3 «Одоо энэ нь өөрөө томорно.» comes only after FIBR.cap.2 is done (stages >= 3),
  so the drawn threads are in view, and `keep` holds it until the shut: NOTE.note.6 stands for the whole self-growth
  phase, which is exactly when the enlarged threads are on screen. No other line fits better: FIBR.fbr.1/.2/.4 are
  mid-drawing (thread count still growing, FIBR.note.1 is the right label there), FIBR.fbr.3 carries the speed label
  FIBR.note.3 (D-1). The growth-speed exaggeration stays labelled on this page by the strip clock field («Загвар» in
  the 'model' phase, NOTE.note.26 / the rate in 'fast'). Fallback FIBR.note.3 when no thread was drawn: correct.
  Condition: KF must be the computed value (two figures, never typed); qa row u02-hands-threads must see it played.
- **D-8 form: PASS WITH FIX (minor, non-blocking).** Words, terms (S1-02.ans.1/.2/.3, RIDE.ans.2 = GLOSSARY) and the
  3-line packing are correct and readable for grade 8-9; «эдгээрийг» now points at a visible list. One fix: the names
  after the first keep their button capitals mid-list («Улаан эс, Ялтас (тромбоцит),» / «Дотор давхраа»); in running
  Mongolian text common nouns after a comma are lower case. Exact change in hands-beats.js logAskLines: lower-case the
  first letter of every name except the first packed one, e.g.
  `const n0 = rowLines(NAME_ROW[k]).join(' '); const n = packed.length ? n0.charAt(0).toLocaleLowerCase('mn') + n0.slice(1) : n0;`
  Result: «Аялалд эдгээрийг олж, заагаарай.» / «Улаан эс, ялтас (тромбоцит),» / «дотор давхраа» (option B:
  «... ,» / «цагаан эс, дотор давхраа»). A single remaining name keeps its capital. The audit (audit-run.js:2500) keys
  on the first line only, so it is unaffected.
- FACTS.md rows affected: none (F-250 clause on NOTE.note.6 / FIBR.note.3 order already covers this).
