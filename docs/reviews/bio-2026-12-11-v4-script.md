# Bio review 2026-12-11 - route V4 lines placed in SCRIPT (D-053, D-054, T-010 gate for the build)

Reviewer: biomedical-content-expert. Task: place every V4 student line of `docs/lesson/V4-TEACHER-PLAN.md` part 3 and the
`[TERM]` words of `docs/lesson/V4-DESIGN-SPEC.md` into `docs/content/SCRIPT.md` as section 45, and rule on the plan's
gate list (part 4, last paragraph; part 5). Read: AGENTS.md, STATE.md, T-010 task file, DECISIONS D-053 / D-054, the
plan (25e9161), the design spec (6bffd03), `docs/reviews/bio-2026-12-11-teacher-spec.md`, SCRIPT (sections 1-4, 18,
38-44), GLOSSARY (G-026 to G-044, G-061 to G-071, G-106 to G-118, G-143 to G-170, G-203 to G-209), FACTS (F-035,
F-077, F-113, F-183, F-219 to F-223), `tools/strings-from-script.mjs` (ID pattern, packs), `src/ui/side-panel.js`
(question and card pages). No new source was read on the web: every claim rests on rows already Confirmed. No human
has read any line. Lengths counted by hand, letter by letter (no script could be run in this session).

Verdict: **PASS-WITH-FIXES**. The fixes to wording are made in SCRIPT section 45 (no open text defect). Three items
are for the build and are binding: defect 1 (the step-1 act must not reshape the lining cells), defect 3 (the "what if"
closing line moves from W12 to W8-01) and defect 15 (the u02 pack must copy the new groups).

Files changed: `docs/content/SCRIPT.md` (section 45 added: 129 rows; V6-03.fbr.1 and V6-03.fbr.3 changed; header and the
placeholder table: `{i}`, `{S}`), `docs/content/GLOSSARY.md` (G-210, G-211; questions 49, 50; count note),
`docs/content/FACTS.md` (dated clauses in F-035, F-077, F-113, F-223; no row added, count unchanged at 223).

---

## Part 1. Row ids added (129; every one St `PROV`, teacher read pending)

Story (45.1, 38 rows):
- W0-03.ttl.1, W0-03.pan.1, W0-03.pan.2
- W2-01.cap.3; W3-01.note.1
- STEPV.ttl.1 to .ttl.5 (narration and worksheet only; never drawn as a title)
- STEPV.badge.1 to .badge.5 (pause-panel progress row, <= 24) - NEW ids, not in the plan
- STEPV.plate.1 to .plate.5 (step plate names beside the drawn digit, <= 14) - NEW ids, not in the plan
- W4-01.cap.1, W4-01.h1.1, STEPV.exp.1, STEPV.note.1a, STEPV.note.1b
- STEPV.exp.2
- W4-03.cap.1, W4-03.h1.1, STEPV.exp.3
- STEPV.exp.4a, STEPV.exp.4b, W4-04.cap.1, W4-04.btn.1, W4-04.call.1, W4-04.call.2, KEY.ath.1
- STEPV.note.5 (W5 strip, "suddenly") - NEW id, the plan's 3.1 offer taken
- KEY.emb.1

End (45.2, 76 rows):
- RISK.ttl.1, RISK.pan.1, RISK.hd.1, RISK.hd.2, RISK.btn.1, RISK.btn.2, RISK.note.1, RISK.card.1 to .card.10,
  RISK.fbr.1 to .fbr.5, RISK.fbw.1 to .fbw.5 (.fbw.5 NEW id), RISK.pan.2
- HAB.pan.1, HAB.card.1 to .card.4, HAB.fbr.h1, HAB.fbr.h3, HAB.fbr.h4, HAB.fbr.h5 (NEW ids: the lines after a choice),
  HAB.fbr.1 (H6)
- QUIZ.ttl.tmpl; QUIZ.1.q, .1.a, .1.b, .1.c, .1.right, .1.wrong; the same six for QUIZ.2 to QUIZ.5; QUIZ.retry.1 (plan
  `QUIZ.retry`), QUIZ.h1.1 (plan `QUIZ.h1`), QUIZ.score.tmpl, QUIZ.score.5, QUIZ.score.34, QUIZ.score.02
- END.pan.1

Interface words (45.3, group `V`, 15 rows):
- V.pan.1 (W0 calm page: the handle and the thumb buttons), V.pan.2 (restart confirmation), V.btn.5 «Дахин» (restart
  tile), V.menu.2 «Тохиргоо» (settings), V.menu.3 «Дуу» (sound row)
- V.plate.1 to .plate.10 (chapter names: Зорилго, Биеийн загвар, Титэм судас, Судсан дотор, Судсыг нээх, Биед буцах,
  Эрсдэл, Эрүүл зуршил, 5 асуулт, Төгсгөл)

Changed rows: V6-03.fbr.1 and V6-03.fbr.3, line 1 «Бүлэн, хуримтлал ...» -> «Бүлэн, товруу хананд шахагдаж үлдсэн.»
(37). Reused unchanged: listed in SCRIPT 45.3 (pause panel, settings, welcome and end cards).

## Part 2. Rulings on the gate list (plan part 4, last paragraph; part 5 Q-5)

| Item | Ruling |
|---|---|
| Split of STEPV.exp.1 into a caption + two strip notes | CONFIRMED, with both notes REQUIRED (not optional turns) from W4-01's caption to the end of W4-02. Note 1a reworded to read alone («Ялангуяа судас салаалсан газар болдог.», 38); note 1b given its subject («Дотор давхраа урагдаагүй, бүтэн хэвээр.», 39) |
| Badge short forms | CONFIRMED as STEPV.badge.1-5 (17-23, for the pause panel's row, budget 24). The step plate's name budget is 14 and its digit is drawn, so the plate gets STEPV.plate.1-5 (8-14) without «Алхам N:». The full titles STEPV.ttl.1-5 (35-45) are never drawn as a title (budget 25): narration and worksheet only |
| Keep the approved 5a / 5b rows | CONFIRMED: V5-03.fbr.2 (crack, platelets), V5-04.fbr.2 (clot blocks), V5-05.fbr.4 (heart attack). Bio's 5a / 5b sentences go to the teacher guide and worksheet. "Suddenly" IS put on screen, as the strip note STEPV.note.5 «Бүлэн судсыг гэнэт бөглөж болно.» at the block: the contrast "decades, then suddenly" is the teacher's step 5 and F-113 |
| V.note.16 as the required line | CONFIRMED (a strip note suffices), on two conditions: it is the FIRST strip turn after V5-05.fbr.4 appears, and W6-01 cannot complete before it has stood at least 4 s (otherwise a fast student never sees it) |
| C-18 / the grandfather line at 65 dropped | CONFIRMED. The 65 stop shows STEPV.exp.4b. Because no named patient frames the age run any more, V.note.19 and NOTE.note.12 are REQUIRED on the strip at 45 and 65 |
| NEW lines | W0-03.ttl.1, .pan.1, .pan.2 APPROVED (pan.2 line 3 only with `quiz=vr`); W0-03.pan.1 as the first use of «зүрхний титэм судас» APPROVED (the teacher writes the term on the board first; V2-02.fbr.2 still says what it does). W3-01.note.1 CHANGED (defect 2). W4-01.cap.1, .h1.1 APPROVED with conditions (defects 1, 13). W4-03.cap.1, .h1.1 APPROVED with the rolling condition (defect 18). W4-04.cap.1, .call.1, .call.2 CHANGED (defect 2); .btn.1 APPROVED. RISK.pan.1, .pan.2, .note.1, .btn.1-2, .fbr.1-5, .fbw.1-4 APPROVED (card 1 re-routed, defect 8; headings shortened, defect 9; .fbw.5 added, defect 10). HAB.pan.1 and HAB.card.1-4 APPROVED. QUIZ.retry / .h1 / .score.* APPROVED (ids fixed, defect 4). END.pan.1 APPROVED (placement, defect 3) |
| Fallback short answers (3.4) | ADOPTED as THE headset rows, not as a fallback: every sentence answer is within 39 (plan 36 except QUIZ.1.a 35); the long bio forms are the worksheet's. My short forms differ from the plan's where its forms lost the subject or the key point: Q2 a «Зүрхний булчинг цусаар хангах» (29, bio's outcome line L1), c «Зүрхний булчингаас цусыг буцаах» (31); Q3 a «Зөвхөн цус өтгөрнө, хана хэвээр» (31), b «Судас ямар ч өөрчлөгдөхгүй» (26), c «Ханан дотор товруу үүсч, томорно» (32); Q4 a «Судас бөглөрч, шигдээс болж болно» (33). Each question re-checked: exactly one defensible answer (F-223 dated clause) |
| "Understood" pages (design 4.5, SND-V4-NOTED) | Allowed ONLY on: the W2 end page, the W7 page after V6-02.fbr.2, RISK.pan.2, the habit page, END.pan.1. NEVER from the first press of W4-01 to the end of W6-02 (STEPV.exp.*, KEY.ath.1, KEY.emb.1, the compare included): a single neutral note after every disease step is still a per-step reward in effect (teacher-spec 1.3 item 4) |
| Design `[TERM]` words | Restart tile «Дахин» (5; alternative «Эхнээс»), confirmation V.pan.2 «Энэ хэсэг эхнээсээ эхэлнэ.» (not MENU.pan.1's «үзэгдэл», not SYS.sys.4's «алхам»: on route V4 «Алхам» names only the five steps); settings «Тохиргоо» (8); sound row «Дуу»; calm teaching line V.pan.1; welcome card: no new line (defect 16); end card: END.pan.1, V7-02.fbr.2, NAV.btn.4, no habit tiles |

## Part 3. Defect list (in the plan and the design spec; all text fixes applied in SCRIPT 45)

1. **major - step 1's act would teach that risk factors reshape the lining cells.** The plan (W4-01) has the press
   change "the lining cells at the site from long lined-up cells to rounded cobblestone cells (F-035; shape first)".
   Evidence: F-035 - the polygonal, not-aligned cells are the shape of DISTURBED FLOW at branch points, present before
   any plaque; F-218 - "works less well" is a change of function (more particles held, white cells stick), not of shape;
   F-070 - the lining stays whole. Replacement (FACTS F-035 dated clause; SCRIPT W4-01.cap.1 conditions): the rounder
   patch is there from the close-up's start and carries its target mark; the press changes a model mark labelled
   «Загвар» and, in the sim, the retention of particles at the patch; nothing is torn, no wound mark. Owners: art
   (`src/bio/wall-closeup.js`), sim (`setLiningState`).
2. **major - «эрүүл» for the model at 15, and «суваг» for the lumen.** W3-01.note.1 «Эрүүл судас: суваг нь чөлөөтэй.»,
   W4-04.cap.1 «Эрүүл судастай ...», W4-04.call.1 «15 нас: эрүүл». Evidence: F-077 (at 15-19 more than half the right
   coronary arteries had lesions; the old ruling QA finding 8 removed "healthy" from the Scene 1 name for this reason);
   in V4 the compare's "15" is the model AFTER step 1 (the lining works less well), so "healthy" is false in the
   model itself; G-037 lists «судасны суваг» under Avoid (one term per concept). Replacement: W3-01.note.1 «Энэ судас
   нарийсаагүй, цус чөлөөтэй урсана.» (43); W4-04.cap.1 «15 нас дахь судастай харьцуулж үзээрэй.» (39); W4-04.call.1
   «15 нас:<br>нарийсаагүй», .call.2 «65 нас:<br>нарийссан». The teacher's healthy / narrowed table stays in the
   teacher guide (outcome O2 is still met: the student compares the open and the narrowed artery).
3. **major - the "what if" closing line at the end of the lesson.** The plan's W12 shows S5-05.pan.1 line 1 («"Хэрэв"
   гэсэн загвар дууслаа.», "the 'what if' model has ended") after the risk sort, the habit and the quiz - six minutes
   after the "what if" ended. Evidence: Sensitivity note and teacher-spec 1.3 item 6: the heart attack must be closed as
   a "what if" before the class moves on, or students who lost a relative carry an unframed heart attack through the
   risk cards. Replacement: S5-05.pan.1 line 1 moves to W8-01 (the first page back in the body after the rescue); W12 =
   END.pan.1, then V7-02.fbr.2 (the call, last), NAV.btn.4. Owner: lesson-designer (plan-u02.js W8-01, W12-01).
4. minor - ids that do not parse. `QUIZ.retry` and `QUIZ.h1` have two parts; the tool's ID pattern needs three.
   Replacement: QUIZ.retry.1, QUIZ.h1.1.
5. minor - wrong-answer feedback too long for the page. Bio's wrong lines are 2 lines, plus «Дахин сонгоорой.» = 3, but
   the quiz page holds 2 feedback lines (plan part 4, xr list). Replacement: every QUIZ.<n>.wrong is ONE line (37-42) and
   QUIZ.retry.1 is always line 2 (Q5's «Дахин сонгоорой.» moved out of its row). Texts in SCRIPT; each still gives the
   reason (G-150).
6. minor - six answers over 39 (3.4). Replacement: Part 2 table.
7. minor - strip notes that do not read alone (STEPV.note.1a a fragment; .1b no subject). Replacement in Part 2.
8. minor - «зуршил» ("habit") for others' smoke (RISK.card.1 with .fbr.1 / .fbw.1). Evidence: F-221 (a child cannot
   always choose the air at home). Replacement: card 1 uses RISK.fbr.3 / .fbw.3 «(Зөв.) Үүнийг өөрчилж болно.».
9. minor - column headings of 32 / 35 characters over a two-column sort page. Replacement: G-204's own short headings
   «Өөрчилж болох» / «Өөрчилж болохгүй» under the title RISK.ttl.1; full headings on the worksheet.
10. minor - the wrong line of card 10 composed from two rows (one a single line of a 3-line row). Replacement: RISK.fbw.5.
11. minor - W2-01.cap.3 at 43 under a 40-character line. Replacement: «Титэм судас зүрхний гадаргуугаар явдаг.» (39).
12. minor - counts: HAB.pan.1 is 38 (plan 37); V6-03 line 1 is 37 (plan 36); the quiz stems are 3 shorter than the plan
    says (its counts included «1. »). QUIZ.1.right re-broken so that «явдаг.» does not start line 2.
13. minor - W4-01.h1.1 says "the highlighted cells" at hint 1, before hint 2's outline. Condition: the patch is marked
    from the page start (defect 1); hint 2 pulses that mark.
14. minor - STEPV.ttl.5 spoken before the "what if" frame would state "the plaque cracks" as the story. Condition: its
    narration plays only after the "what if" entry page (NOTE.note.33's text with S3-01.btn.1).
15. minor (blocking for the build) - the new groups are copied by no pack. `tools/strings-from-script.mjs` copies only
    group `V` and `V0-` to `V7-` into the u02 pack. Needed: groups `STEPV`, `KEY`, `RISK`, `HAB`, `QUIZ`, `END` and
    prefixes `W0-`, `W2-`, `W3-`, `W4-` in the u02 pack only (D-037). Owner: main session / qa (tools).
16. minor - a welcome card with reading lines BEFORE the fit check (design 2.4) would ask for reading before the fit is
    confirmed. Ruling: a card before the fit check carries SH.ttl.1 and SH.btn.1 only; the goal lines are W0-03, after it.
17. minor - a route without a 45 stop (demo if it jumps 35 -> 65) would skip the cap's first use. Ruling: STEPV.exp.4a
    then STEPV.exp.4b, both at 65, in that order.
18. minor - white-cell rolling (W4-03). Per FACTS (R1, R2 rows behind the reference card) white cells do not roll on a
    healthy wall; rolling belongs to an activated lining. Condition: the cell rolls only along the lining AT the patch;
    V.note.4 (seen in mice) on the strip while it rolls, waits and enters.
19. minor - first use of «дотор давхрааны эс» on a route without the close-up. Condition: V4-02.cap.3 stays the close-up's
    first page; where there is no close-up, its line 2 is shown on the section before W4-01.

## Part 4. What the lesson-designer must change (plan-u02.js, NARRATION, docs)

- Use the ids of Part 1 exactly; add the NEW ids: STEPV.badge.1-5, STEPV.plate.1-5, V.plate.1-10, STEPV.note.5 (W5 strip,
  from the block to the end of W5), RISK.fbw.5, HAB.fbr.h1/.h3/.h4/.h5, QUIZ.retry.1, QUIZ.h1.1, V.pan.1 (W0-02 instead of
  S0-03.pan.1 on route V4), V.pan.2, V.btn.5, V.menu.2, V.menu.3.
- Never draw STEPV.ttl.* as a title; the plate shows STEPV.plate.n beside the drawn digit, the pause panel STEPV.badge.n
  or V.plate.n.
- Feedback mapping: RISK.card.1 and .card.8 -> .fbr.3 / .fbw.3; cards 2, 6, 7 -> .fbr.1 / .fbw.1; 3, 4, 5 -> .fbr.2 /
  .fbw.2; 9 -> .fbr.4 / .fbw.4; 10 -> .fbr.5 / .fbw.5. A card always ends in its right column.
- Quiz feedback: right = QUIZ.<n>.right; wrong = QUIZ.<n>.wrong + QUIZ.retry.1 for all five questions.
- W8-01 gets S5-05.pan.1 line 1; W12-01 = END.pan.1 -> V7-02.fbr.2 + NAV.btn.4 (defect 3).
- W0-03.pan.2 line 3 only when `quiz=vr`.
- Strip: STEPV.note.1a / .1b required W4-01..W4-02; V.note.4 in W4-03; V.note.19 + NOTE.note.12 at 45 and 65;
  V.note.16 first turn after V5-05.fbr.4, W6-01 not completable before 4 s of it.
- Routes without a 45 stop: STEPV.exp.4a then .exp.4b at 65. Routes without the close-up: V4-02.cap.3 line 2 before W4-01.
- SND-V4-NOTED only on the pages of Part 2; nothing from W4-01's press to the end of W6-02.
- NARRATION: W2-01.cap.3 has the new text; STEPV.ttl.5 after the "what if" entry; re-record №29 (V6-03.fbr.3 «товруу»);
  retire №16-19 on route V4 as the plan says. The quiz's wrong lines are not voiced (plan 3.5), so the split costs nothing.
- WORKSHEET / TEACHER_GUIDE: bio's long quiz options and the full RISK headings; bio's 5a / 5b sentences; the healthy /
  narrowed table with "healthy" (teacher-spec 5.2); the sensitivity note.
- Conditions for art and sim (via the main session): defect 1 (step-1 patch and press) and defect 18 (rolling at the patch).

## Part 5. FACTS and GLOSSARY rows affected

FACTS (dated clauses, 2026-12-11; no row added; 223 rows): F-035 (step-1 patch and press), F-077 (no «эрүүл» for the
model at 15), F-113 (STEPV.note.5 "suddenly"), F-223 (headset answer short forms; one defensible answer each). Cited by
section 45: F-010, F-027, F-035, F-051, F-052, F-062, F-070 to F-075, F-077, F-079, F-085, F-088, F-099, F-107, F-113,
F-123, F-130 to F-134, F-159, F-177, F-183, F-184, F-187, F-190, F-191, F-193, F-196, F-198, F-208, F-215, F-218 to F-223.

GLOSSARY: G-210 «Тохиргоо» (PROV), G-211 «Дахин» / «Энэ хэсэг эхнээсээ эхэлнэ.» (PROV) added; questions 49, 50; usage note
on G-037 (no «суваг» on route V4). Rows now 211.

## Part 6. Questions for the biology teacher (with GLOSSARY 42-50)

1. «Энэ судас нарийсаагүй, цус чөлөөтэй урсана.» and «15 нас: нарийсаагүй» instead of «эрүүл»: clear? / you want «эрүүл»
   (then the line must say the model is at 15 BEFORE step 1).
2. STEPV.note.1a «Ялангуяа судас салаалсан газар болдог.» and .1b «Дотор давхраа урагдаагүй, бүтэн хэвээр.»: natural?
3. STEPV.exp.3 «Үрэвсэл намждаггүй тул ...»: does a grade 9 student know «үрэвсэл»? (physician also: "inflammation that
   does not settle" as the step-3 reason).
4. The short quiz answers (Q2-Q4): do they still test what you asked? Q2 a now says "supply the heart muscle with blood"
   (oxygen and nutrients come in the right-answer line).
5. RISK.note.1 «Эрсдэлт хүчин зүйл хэний ч буруу биш.»: the right message for your class?
6. «Мэдлэгээ шалгая», «Гайхалтай!», «Сайн байна!», «Чи их зүйл харлаа. Ангидаа хамт давтъя.»: friendly and not childish?
7. V.pan.1 «Зүүн доорх дугуй товч эсвэл эрхий хурууны товчийг дарахад тайван горим асна.»: clear on the headset?
8. Chapter names (V.plate.1-10) and «Биед буцах», «Судсыг нээх»: natural?
