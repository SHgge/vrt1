# QA re-check: docs/content/SCRIPT.md second pass, mechanical checks

Reviewer: qa-verifier. Task: T-004 step 9 (re-check after the facts owner's fixes of 1738f97).
Written: 2026-12-03, 16:31-16:47 +0800, extended check by check.

## Verdict: PASS WITH FIXES

- All ten major findings of the first review (`docs/reviews/qa-2026-12-03-SCRIPT.md`) are fixed in SCRIPT. Re-run against
  UI_RULES C.2a (380bd76) as the only budget table: 0 strings over a per-string C.2a budget, at the example values and at
  the worst-case values; the eight fixed words carry their first-use form on all 10 routes modelled.
- What remains: 2 major and 9 minor defects, listed below with a mechanical fix each. Four of them are layout conditions
  only the UI owner (xr-interaction-engineer) can rule on; two are hygiene breaks in GLOSSARY / SCRIPT that any parser
  trips over. None is a scientific error found by these checks.
- The facts owner's three reported limits: two CONFIRMED exactly, one CONFIRMED in its maximum but CORRECTED in scope
  (strip row 1 is over 36 in more cases than SCRIPT says; see M-1).
- Nothing here judges whether the Mongolian is natural, grammatical or right for grade 8-9: this reviewer cannot. All 446
  strings still await the native-speaker, teacher and physician read (SCRIPT sections 20, 21: T-1 to T-20).

## Inputs (read at git HEAD 0c9111b; SCRIPT / FACTS / GLOSSARY last changed in 1738f97; nothing was edited)

- `docs/content/SCRIPT.md`, `docs/content/FACTS.md`, `docs/content/GLOSSARY.md` at 1738f97.
- `docs/lesson/SCENES.md` at 5528227 (tiers of the step tables, routes B.2 and B.4, S2-90, S3-90, S3-91, part I.7).
- `docs/agent/UI_RULES.md` at 380bd76: part C.2a (budgets 1-13 and the layout table) is the only budget source.
- Scripts and raw outputs (git-ignored; re-run with `python3 <script> > out_<n>.txt`) in `.claude/state/qa-T-004/`:
  `parse.py` (kind `fig`), `c1_structure.py` (stated counts read from SCRIPT section 17 / 22, no hard-coded numbers),
  `c2_citations.py` (`F-xxx(label)` form; ranges read from the files), `c3_numbers.py`, `c5_budgets.py` (rewritten: C.2a
  only; examples parsed from SCRIPT's Placeholders table incl. `{MO}` 20; worst cases `{F}` «10 000», `{N}` «2 000»
  (and «1 100»), `{R}` 140, `{BEAT}` 143, `{K}` «1 000», `{KF}` 100, `{EMERGENCY_NUMBER}` 112; layout line counts, button
  pairs, answer classes, strip row sums, "you predicted" lines with the longest option), `c6_chars.py` (declared
  placeholders read from SCRIPT), `c9_terms.py` (routes built from SCENES at HEAD), `c10_refs.py` (new: id references
  across 7 documents). Outputs `out_c1.txt` ... `out_c10.txt`; the first review's outputs are kept in `first_review/`.
- Every script hit cited as a finding below was also read by eye.

## Counts per check

| # | Check | Result |
|---|---|---|
| 1 | Structure | PASS. 446 rows, 0 parse errors, 0 duplicate ids; per-kind counts, OVER 0, PROV 91 / final 355 and section 22 (295 + 22 + 129) all equal SCRIPT's own figures; 25 kind-code exceptions, exactly the declared ones |
| 2 | Citations | PASS WITH FIXES. 358 F citations (92 rows), 454 G citations (113 rows), 0 dangling; 0 plain citations of a Disputed / Unverifiable row; 12 `(label)` citations in 11 strings on 6 rows, each row's lesson-use cell names the label; digits without an F row: 4 interface strings only; 0 real glossary "Avoid" forms (63 raw hits read: substrings and explanatory text); 1 minor form deviation left |
| 3 | Numbers | PASS. 171 strings with a number, gloss number or placeholder; 0 numbers contradict a cited row; design ages cite F-159 as SCRIPT now declares; every "about" of the first review restored; every computed factor is a template |
| 4 | Emergency number | PASS. 0 digits 103 / 112 in any SCRIPT Mongolian cell; token in 4 strings, each alone after a colon; GLOSSARY student wordings now use the token |
| 5 | Budgets (C.2a) | PASS WITH FIXES. 646 lines; 0 over a per-string budget (examples and worst cases); 55 BODY lines in 53 strings over the PLAN of 40 (fit 43); strip row 1 over 36 in 4 views at worst-case values (M-1); 1 button pair over 22 (LA); 3 strings over a planned total (80 / 120); 2 layouts that need a 4th BODY line; hand counts: 2 lines differ, largest 1 |
| 6 | Characters | PASS for letters; the audit regex still FAILS 13 strings (`×` 7, `=` 5, `«»` 1, `/` 1) until `src/dev/audit.js:54` follows UI-37 (first review 6.1, still queued, QA-owned) |
| 7 | Forbidden wording | PASS. 0 hits; the three near-misses of the first review are fixed |
| 8 | Coverage | PASS. 50 / 50 SCENES steps have strings, 0 unknown step ids; the four missing strings exist; the eight notes are on log pages |
| 9 | Fixed words, first use | PASS. 0 (word, route) failures for the fixed words on 10 routes; 2 NEW TERMS outside them (scar, micrometre) appear before their first-use page (minor, m-4) |
| 10 | Hygiene | FAIL (mechanical). GLOSSARY rows G-168 / G-169 are broken; 1 dangling SCRIPT id; SCENES still says "healthy" |

## The first review's ten major findings

| # | Finding | Status | Evidence (HEAD 1738f97) |
|---|---|---|---|
| 1 | P3b feedback lacks "in animal experiments" and the call sentence | FIXED | `S3-06.fbr.1` «Чиний таамаглал: {P3b}<br>Амьтны туршилтад булчин шууд үхжээгүй.<br>Тиймээс эхлээд түргэн тусламж дуудаарай.» |
| 2 | Life-message / call question 3 lines; wrong-choice line 3 lines | FIXED | `S3-06.pan.3` 38 / 41, `S5-02.pan.1` 41 / 41, `S3-06.fbw.1` 40 / 36, `S5-02.fbr.1` 37 / 39: two lines each (out_c5 layout list: none) |
| 3 | First use missing on whole routes | FIXED | out_c9 summary: 0 failures for platelet, stent, plaque, clot, heart attack, catheter, guide wire, balloon, lining cell, LAD on 10 routes (table in check 9) |
| 4 | Strip values were sentences (72 of 36) | FIXED, one condition left | value forms `STRIP.fld.*`: Scene 1 slow motion 7 + 12 + 12 + 5 = 36 at the examples; over 36 at worst-case values (M-1) |
| 5 | Control bar over 4 / 7 / 7; «Дахин дар» | FIXED | `BAR.btn.1` «Цэс» 3, `.2` «Тайван» 6, `.3` «Алгасах» 7; armed words as hint `BAR.h1.1` (27); GLOSSARY G-143, G-144, G-157 give the one-word forms |
| 6 | 11 strings cited Disputed / Unverifiable rows | FIXED | 0 plain citations; `F-025(label)`, `F-063(label)`, `F-084(label)`, `F-097(label)`, `F-112(label)`, `F-151(label)` in 11 strings; FACTS Rules lines 19-23 define the exception; every lesson-use cell names its string; `S3-03.fbr.2` cites F-056, F-101; `S3-06.pan.1` cites F-113, F-167 |
| 7 | Glossary deviations | FIXED | `S3-06.h1.1` «Цагийн», `S3-08.cap.1` «Агшсан бүлэнд», `S3-07.pan.2` «гадаргуугийн гэмтэлд», `S5-03.card.2` «Давсны<br>хэрэглээ их»; every «гуурс» is «уян гуурс» (MENU.menu.8, S4-02.pan.1, .pan.2); short forms declared in GLOSSARY |
| 8 | "This artery is healthy" without a FACTS row | FIXED in SCRIPT | `C1-01.pan.1` and `MENU.menu.5` «Цусны урсгал» have no «эрүүл»; SCENES still says it (m-9) |
| 9 | 8 strip notes on no log page | FIXED | `LOG.simp.15` (tubes, mice, animal veins, animal experiments), `LOG.simp.16` (tear speed unknown, clot drawn between measurements), `LOG.simp.17` (protein drawn as a line, colour change) |
| 10 | Four strings UI_RULES asks for were missing | FIXED | `PRED.h1.1` (40), `S0-01.btn.1` «Цааш явах», `NOTE.note.25` «Зүрхний цохилт: бодит хурд» (shown), `CALM.pan.4` «Хичээл түр зогссон.»; also `STRIP.fld.time.8` «Загвар» |

## The first review's minors

| Id | Status | Evidence |
|---|---|---|
| 1.1 kind code vs Kind column | FIXED (declared) | SCRIPT "How to read", line 47; out_c1: the 25 exceptions are exactly TCH.tmpl.1-8 and LOG.simp.1-17 |
| 1.2 S2-06.pan.2 G cell | FIXED | G cell «G-071*, G-072, G-073» |
| 1.3 placeholders undeclared | FIXED | out_c6: used but not declared: none. Declared and unused: `{P4b}` (named in a gloss, S4-07.pan.2 uses `PRED.tmpl.1` with `{P}`), `{n1}`-`{n3}` (cards, gloss only): fine |
| 2b digits without F row | FIXED | only TCH.tch.1-3 (scene number) and S1-07.h1.1 (hold 2 s): interface values |
| 2c term deviations (minor rows) | FIXED except one | dial names, «Ялган таньсан зүйл», «Тэмдэглэлийн код», «будсан бэлдмэл», risk-card short forms declared in GLOSSARY. Left: m-8 («булчин» alone) |
| 3.1 design numbers | FIXED | ages cite F-159 (SCRIPT "How to read" line 68); `S2-03.cap.1` «10 жил» cites F-153 |
| 3.2 "about" dropped | FIXED | «орчим» in S1-04.fbr.1, .fbr.2, S1-09.log.1, LOG.simp.9, S3-07.pan.2, S4-05.cap.2, S0-06.fbr.1, S1-03.fbw.1; S3-05.cap.3 kept as F-103's "quarter of an hour" (expert's choice, recorded) |
| 3.3 years rounded | FIXED | `STRIP.fld.time.4` «Секундэд {MO} сар»; whole years only through `STRIP.fld.time.9` |
| 3.5 "near the wall" | FIXED | `S1-01.cap.2` «Хананы дэргэд ч ...» |
| 3.6 autopsy scope word | FIXED | `S3-07.pan.2` «Задлан шинжилгээгээр», G-169 (but see M-2: the G-169 row is broken) |
| 4.1 GLOSSARY typed 103 | FIXED | G-154 and question 16 write `{EMERGENCY_NUMBER}`; G-152's «103» is the data value. G-154 still quotes «103 руу залгах» as the rejected earlier proposal (history, not a wording) |
| 5a/5b budgets | FIXED | out_c5: 0 per-string failures (was 13) |
| 6.1 audit.js charset | NOT DONE (queued, QA-owned, `src/dev`) | `src/dev/audit.js:54` still lacks `×`, `=`, `/`, U+00A0 (UI-37) and `«»` (after `audit:font-glyphs`). 13 SCRIPT strings fail it today: STRIP.fld.mag, .time.3, .time.5, .scale.1-4, .thin.1, S0-06.cap.2-5, S0-04.fbr.2 |
| 6.2 no-break space | PARTLY (rule moved to the code) | SCRIPT line 51: the file keeps U+0020 (S0-05.pan.1, S0-06.cap.5); the copy step must write U+00A0; `audit:text-style` must assert it |
| 6.3 callouts in sentence case | PARTLY | NOTE.call.2-5 now capitalised; `S4-06.call.1` «сорви (хожим)» still lower-case (m-3) |
| 6.4 full stops | FIXED | S1-05.fbr.1, .fbr.2, S2-04.fbr.1 end in «.». New trivial: `PRED.fbr.2` «Таамаглаагүй» (kind fbr, a status word) has none |
| 7.1 "usually" | FIXED | `S4-03.call.1` «Зам нь ихэвчлэн<br>бугуйгаас» |
| 7.2 "cells" for a group with platelets | FIXED | NOTE.note.8, S4-01.pan.1, S4-04.cap.0 «эс, ялтас»; LOG.simp.2 «эс, ялтсыг»; STRIP.fld.thin.3 «—» |
| 9.1 «утас» collision | FIXED | «утас» / «утс» only in S4-0x guide-wire strings; strut «торны саваа» (S4-09.pan.1), protein «шугам» (NOTE.note.20) |
| 10 FACTS / SCRIPT hygiene | FIXED | F-164 points to LOG.simp.10; FACTS row count paragraph matches (176 = Confirmed 142, Disputed 8, Unverifiable 26, recounted); SCRIPT header cites C.2a. New hygiene breaks: M-2, m-1 |

## Remaining and new defects

| Id | Sev. | Defect | Strings / place | Mechanical fix | Owner |
|---|---|---|---|---|---|
| M-1 | major (conditional) | Strip row 1 over the 36 of C.2a budget 8 in four views at worst-case values, and already at ONE worst value: F = 10 000 alone gives 37 (Scene 1 slow motion; Scene 3 first clock); N >= 1 000 alone gives 38 there, 37 in the Scene 3 muscle clock and 36 / 37 in the replay (R = 47 / 140); both together 39. SCRIPT section 5 counts Scene 3 only with N < 1 000 and says "keep N below 1 000", which does not cover F = 10 000 - one of the three factors DC-R4-01 will test | STRIP.fld.time.3 «{F}× удаан» (13 at 10 000), STRIP.fld.thin.1 «1/{N}» (7 at «1 100»), STRIP.fld.scale.1 «1 м = 50 мкм» (12) | Pick one before code: (a) write the scale value without the spaces around «=» (12 -> 10: worst 37) AND «1/{N}» without the thousands space (7 -> 6: worst 36 with F = 10 000 and N >= 1 000; R-5 already writes «1000» without a space, so the rule needs one line for N); or (b) the UI owner narrows the icons (each 0.5 degree saved = about 0.7 character); or (c) a build assertion that the four values fit 608 mm, with `audit:text-fits` on every (F, N, R) the sim can produce | xr-interaction-engineer, biomedical-content-expert |
| M-2 | major (data) | GLOSSARY table broken: the row of G-168 ends after its 4th cell (line 229); G-169 was inserted inside it, and G-168's remaining cells (Avoid «будаг», «контраст»; Source; Grade; status PROVISIONAL-human) hang on the end of the G-169 row (line 230: 12 cells). Any parser reads G-168 with no status and G-169 with 12 cells; the stated count "PROVISIONAL-human 29" is right only if the broken row is read by eye | GLOSSARY.md lines 229-230 | Move the tail of line 230 from `| «будаг» (the stain of G-135), «контраст» |` to the end of line 229 | biomedical-content-expert |
| m-1 | minor | Dangling id: the Placeholders table names "template STRIP.fld.time.10"; the row is `STRIP.fld.time.9` «Секундэд {Y} жил» | SCRIPT line 84 | write STRIP.fld.time.9 | biomedical-content-expert |
| m-2 | minor (layout) | P4b feedback page has 4 BODY lines: `PRED.tmpl.1` «Чиний таамаглал: {P}» (42 with «Үгүй, хананд хэвээр байна») above the 3 lines of `S4-07.pan.2` (40 / 37 / 22). The explain layout plans 3; its 4th line is the spare for hints. Every other "you predicted" page has the template as line 1 of a 3-line string | S4-07.pan.2 | cut S4-07.pan.2 to 2 lines (for example drop «Үгүй.»), or write it as the other feedback rows: «Чиний таамаглал: {P4b}<br>...<br>...» in 3 lines | biomedical-content-expert |
| m-3 | minor | Callout case: `S4-06.call.1` «сорви (хожим)» starts lower-case; NOTE.call.2-5 were capitalised (6.3) | S4-06.call.1 | «Сорви (хожим)» (13) | biomedical-content-expert |
| m-4 | minor | NEW TERMS shown before their first-use page (not among the eight fixed words, so R-9 is met): «сорви» in the legend of the S4-06 diagram (`S4-06.call.1` / `NOTE.call.5`, page 1) before `S4-06.pan.1` (page 2); on the jury demo (page 1 only) the scar is never introduced. «мкм» in `S0-06.cap.5` and `STRIP.fld.scale.1` before `S0-06.pan.1`, which its gloss places "after the last mark" while R-7 puts first-use pages BEFORE the task | S4-06, S0-06 | legend without the scar entry on page 1 (add it on page 2); for «мкм» either move S0-06.pan.1 before the dial or record the exception in R-7 | biomedical-content-expert, lesson-designer |
| m-5 | minor (layout, UI owner) | Calm panel after the blockage: CALM.ttl.1 + CALM.pan.1 (2) + CALM.pan.3 (2) = 4 BODY lines, plus two buttons in Scene 3 (NAV.btn.3 + CALM.btn.1 = 19 of 22). C.2a: the system layout is "the explain layout with at most one button" and "none" for a hint line, so the 4th line and the 2nd button both need the UI owner's ruling (C2-01.pan.1 + CALM.pan.3 is 4 lines too). Geometrically title + 4 lines + a button row is 19.8 of 21.7 degrees (C.2a's own figure), so it fits | CALM.*, C2-01.pan.1, CALM.btn.1 | UI owner amends the system layout (2 buttons, 4 lines for the calm panel) - or CALM.pan.3 becomes one line | xr-interaction-engineer |
| m-6 | minor (layout, UI owner) | Value-change captions do not use the "caption with a value" layout (1 BIG line with the value + 1 BODY line; UI-52 puts the new value as BIG line 1). S0-06.cap.2-5 do (BIG «Өсгөлт 20 000×» 14 of 22). S1-01.cap.2 / .cap.3 (time value), S4-01.pan.1 / S4-04.cap.0 (magnification on entering Scene 4) and S2-03.cap.1 (months) are 2 BODY lines; with a BIG value line above them they become 3 lines, over the layout. If the value part of S1-01.cap.3 were the BIG line, «10 000 орчим дахин удаан» is 23 of 22 | S1-01.cap.2, .cap.3, S2-03.cap.1, S4-01.pan.1, S4-04.cap.0 | UI owner: either the strip outline alone marks the change in these steps, or SCRIPT supplies BIG value lines of <= 22 | xr-interaction-engineer |
| m-7 | minor (layout) | SCRIPT does not mark which captions carry the caption's one button (a page turn or a named target); C.2a: with that button, lines 2 and 3 hold 33. 20 of 35 two-line captions have line 2 over 33 (S0-04.cap.1, S0-06.cap.3, .cap.4, S1-01.cap.1-3, S1-05.cap.1, S1-07.cap.1-3, S2-01.cap.1, S2-03.cap.1, .cap.4, S3-05.cap.0, S3-06.cap.3, S3-08.cap.1, S4-04.cap.0, .cap.1, S4-05.cap.2, S4-06.cap.0). S1-01.cap.3 leads to an "optional second page" | out_c5 tail | add the button to the gloss of each caption that has one; those lines <= 33 | biomedical-content-expert with lesson-designer |
| m-8 | minor | «булчин» alone for G-042 «зүрхний булчин» (no short form declared) | S3-06.pan.2, .cap.1, .fbr.1, .pan.4, .fbw.1, S4-06.pan.1, .fig.1 | declare «булчин» as G-042's short form after first use (S0-04.cap.1 has the full form) | biomedical-content-expert |
| m-9 | minor | SCENES still says "Think: this artery is healthy" (C1-01 row, line 475) and "Healthy flow in the artery" (lines 283, 430, 993); SCRIPT dropped it (SCRIPT 23.14 c). SCENES at 5528227 predates the SCRIPT fix | SCENES | lesson-designer rewords C1-01 and the Scene 1 title | lesson-designer |
| m-10 | minor (planning) | Over a planned total of C.2a budget 1 (each line fits 43): S1-01.cap.3 81 of 80 (82 at F = 10 000), S2-03.cap.1 81 of 80, LIFE.pan.3 123 of 120 | - | guidance; `audit:text-fits` decides | - |
| m-11 | minor (list) | SCRIPT's "Lines at the edge" misses 21 BODY lines of 41-42: LA.pan.2, S0-06.cap.4, S0-06.pan.1, S1-01.cap.1, S1-04.fbw.1, S1-04.h1.1, S1-05.cap.1, S2-01.h1.1, S2-04.cap.1, S2-05.cap.3, S2-07.pan.3, S3-02.pan.1, S3-04.cap.2, S3-06.fbr.2, S3-91.pan.3, S4-04.cap.2, S4-05.pan.1, S4-07.pan.1, S4-07.pan.3, S5-04.pan.1, LOG.simp.11 | SCRIPT section 18 | add them, or point to `out_c5.txt` | biomedical-content-expert |

Conditions for the code, not defects of the file: on the jury demo `NOTE.note.21` «... бүлэнг бид зурсан.» must not be the
strip note in S3-05 before `S3-05.cap.0` gives the clot its first use; `S1-03` on the demo must ask the name question with
the answers of S1-02 (`S1-02.ans.3` carries the platelet's bracket; the demo has no S1-02). `S3-06.pan.4` (skip form, 3
lines) is "shown beside the heart-wall diagram": if the diagram is inside the panel that is the figure layout (2 lines).
GLOSSARY section 3 (lines 468-469) still shows the first draft's three-line strip example with typed «5 000» and «20 улаан
эс тутмын 1-ийг»: stale, contradicts C.2a budget 8 and R-5; SCRIPT does not use it.

## The facts owner's own reported limits

| Limit (SCRIPT section 18) | This check | Evidence |
|---|---|---|
| Strip row 1 at F = 10 000 with N >= 1 000: 37-39, over 36 | CONFIRMED maximum 39 (7 + 12 + 13 + 7); CORRECTED scope: 37 with F = 10 000 alone, 38 with N >= 1 000 alone (Scene 1 slow motion, Scene 3 first clock); Scene 3 replay 37 (R = 140, N >= 1 000) and muscle clock 37 (N >= 1 000), which section 5 gives as 35 and 35 | out_c5 "strip row 1"; M-1 |
| LA.btn.1 + LA.btn.2 = 23 of 22 | CONFIRMED: «Үргэлжлүүлэх» 12 + «Шинэ сурагч» 11 = 23. The proposal (two LIST rows of 24) is the UI owner's to accept | out_c5 "button pairs" |
| Scene 3 calm panel has two buttons, the system layout allows one | CONFIRMED: NAV.btn.3 + CALM.btn.1 = 19 (fits budget 3); UI-24 asks for the second button while C.2a's system layout allows one - UI_RULES contradicts itself. Also needs a 4th BODY line (m-5) | UI_RULES UI-24 (line 299), C.2a layout table "System" (line 406) |

## Check 2 - Citations: details

- `(label)` citations, each against its row: F-025 Unverifiable (NOTE.note.9, LOG.simp.7), F-063 Unverifiable
  (NOTE.note.15, LOG.simp.15), F-084 Unverifiable (LOG.simp.7), F-097 Unverifiable (S2-07.fig.1), F-112 Disputed
  (MENU.menu.7, S3-01.ttl.1), F-151 Unverifiable (STRIP.fld.time.3, NOTE.note.23, S1-01.cap.3, LOG.simp.3). Every
  lesson-use cell names the label and the strings that carry it (by id, or for F-151 "the caption of S1-01"); F-151's value «{F}× удаан» drops «орчим», which F-151's cell
  allows because every sentence form says it (S1-01.cap.3, NOTE.note.23, LOG.simp.3 all contain «орчим»: checked).
- Glossary forms: 48 script misses, all read; 47 are inflected or descriptive uses (stem limits of the script, e.g.
  «хананд», «Утсыг», «бөглөлөө»). Real: m-8.

## Check 5 - Budgets: details

- Per-string budgets of C.2a (TITLE 25, BIG 22, BODY 43, buttons 24 alone, bar 4 / 7 / 7, word answer 23, sentence
  answer 39, card labels 7 / 11 / 17 and 3 lines, callout 2 x 17, note 49 one line, list row 24, switch row 18): 0 lines
  over, at the example values and at the worst-case values. Dial digits (budget 7): SCRIPT has no dial-mark strings
  (marks are drawn; S0-06 names them in captions), so nothing to test.
- Answer classes (one class per question): S3-06, S4-07, S5-02 are sentence questions (max 26, 25, 26 of 39); the other
  seven are word questions (max 19 of 23). "You predicted" lines with the longest option: max 40 (S1-06.fbr.1); the shared
  template PRED.tmpl.1 reaches 42 with P4b's «Үгүй, хананд хэвээр байна» (fits 43, over plan).
- Card layout (lines above + label lines <= 5): every card page fits (max 4: S1-06, S3-06 P3b, S5-01).
- Question layout (<= 2 lines above the answers; wrong-choice line <= 2): no failure.
- BODY lines of 41-43 (over the PLAN of 40): 55 lines in 53 strings (first review: 64 in 60). Guidance only.
- Hand counts: 2 of 646 lines differ, largest difference 1: `S3-90.pan.2` line 1 «Доржид зүрхний шигдээс (инфаркт)
  болов.» hand 38, counted 39; line 3 «Дорж эмнэлэг рүү явж байна.» hand 26, counted 27. Neither changes a verdict.
  The six counts written in glosses ("With «10 000»: 13" and the like) all match.

## Check 9 - First use per route

Routes built from SCENES at HEAD: tiers of the 47 step rows (SHORT 18, MAIN 22, DEEPEN 3, EXTRA 4) plus the bridges
S2-90, S3-90, S3-91; route variants and demo omissions as SCRIPT's glosses rule them (S2-04.cap.0, S2-05.cap.5,
S3-05.cap.0 demo only; S4-04.cap.0 only where S4-01 and S4-03 are absent; S3-06.pan.4 only when skipped; the demo shows
S3-06.pan.1 and the call question only, page 1 of S4-06, S2-05 from mark 3). S4-06 is read in display order (page 1 =
fig.1 and the legend, page 2 = pan.1).

| Word | short | short + diagram | short + skip Sc. 3 | main | main + EXTRA | main, DEEPEN dropped | main + skip Sc. 3 | main + diagram | DEEPEN dropped + diagram | jury demo |
|---|---|---|---|---|---|---|---|---|---|---|
| platelet | S1-02.ans.3 | same | same | same | same | same | same | same | same | via S1-03 reusing S1-02's answers (see conditions) |
| plaque | S2-90.pan.1 | S2-90.pan.1 | S2-90.pan.1 | S2-03.cap.4 | S2-03.cap.4 | S2-03.cap.4 | S2-03.cap.4 | S2-03.cap.4 | S2-03.cap.4 | S2-04.cap.0 |
| clot | S3-01 page (title + pan.1) | same | S3-90.pan.1 | S3-01 page | same | same | S3-90.pan.1 | S3-01 page | S3-01 page | S3-05.cap.0 |
| heart attack | S3-06.pan.1 | S3-06.pan.1 | S3-90.pan.2 | S3-06.pan.1 | same | same | S3-90.pan.2 | S3-06.pan.1 | S3-06.pan.1 | S3-06.pan.1 |
| catheter | not used | not used | not used | S4-02.pan.1 | S4-02.pan.1 | not used | S4-02.pan.1 | S4-02.pan.1 | not used | not used |
| guide wire | S4-04.cap.0 | same | same | S4-03.pan.1 | same | same | same | same | same | S4-04.cap.0 |
| balloon | S4-04.pan.1 | S4-04.pan.1 | S4-04.pan.1 | S4-04.pan.1 | S4-04.pan.1 | S4-04.pan.1 | S4-04.pan.1 | S4-04.pan.1 | S4-04.pan.1 | S4-04.pan.1 |
| stent | S4-05.pan.1 | S4-05.pan.1 | S4-05.pan.1 | S4-05.pan.1 | S4-05.pan.1 | S4-05.pan.1 | S4-05.pan.1 | S4-05.pan.1 | S4-05.pan.1 | not used |
| lining cell, LAD | not used | not used | not used | S2-01.fbr.2, S0-04.fbr.1 | same | same | same | same | same | not used |

Every first occurrence carries its first-use form (out_c9: 0 failures for these words). The menu rows MENU.menu.6-8 name
plaque, clot, stent and «уян гуурс» before first use, as ruling R-9 records. Deviating spellings and synonyms: 0.

## Check 10 - Hygiene: details

- References to SCRIPT ids: SCRIPT 908 (457 distinct; 1 dangling, m-1), FACTS 21, GLOSSARY 2, SCENES 26 (one names
  the withdrawn `S2-03.cap.2` in its history list I.7, fine); UI_RULES, SOUND_LIST, ART_BIBLE name no SCRIPT id. No F or
  G id in any of the 7 documents is missing from FACTS / GLOSSARY.
- Withdrawn ids (SCRIPT section 17) are not reused and appear in sections 1-16 only next to "replaces / withdrawn".
- Table integrity: FACTS 176 rows of 7 cells (secondary tables of 3 cells are not rows); GLOSSARY 167 rows of 8 cells
  and the two broken rows of M-2.

## Not checked (and why)

- Whether any Mongolian line is natural, correct or grade-appropriate: outside this reviewer's competence; owed to a
  native speaker, the biology teacher and the physician.
- Real text widths: no font is chosen (BACKLOG H-02), so every budget result is a code-point count against C.2a's
  planning numbers; `audit:text-fits` with the bundled font is the binding test.
- Whether FACTS is right about the world; whether every strip note is FAITHFULLY on a log page (the eight of finding 9
  were matched by reading; the full note-to-page mapping is a reading task for the expert).
- `src/dev/audit.js` (fix 6.1) is not edited: it stays queued for qa-verifier when `src/dev` is free.
- Nothing here needs or claims a headset check. When strings reach code, the legibility and fit device checks of the
  first review (DC-UI-01, the edge lines) still apply.
