# SCRIPT (owner: biomedical-content-expert)

Status: DRAFT for GATE 1 - not read by a native speaker, a biology teacher or a physician. Every Mongolian line is an
AI agent's wording and awaits that read.
Written 2026-12-03 (T-004 step 2b) against `docs/lesson/SCENES.md` (commit 70d339e, 50 step rows; sections 1-8 were
written against 09930f1 and then checked against the reworded rows), `docs/content/FACTS.md` (176 rows: science-review
amendments A-1 to A-22 and the refute check R10 applied) and `docs/content/GLOSSARY.md` (commit cdcbf98, plus the rows
G-157 to G-168 and four row changes made for this file),
`docs/agent/UI_RULES.md` (budgets of UI-34, UI-46, UI-50, UI-52), `docs/art/ART_BIBLE.md` (register X-01 to X-14),
`docs/audio/SOUND_LIST.md` A.3 and `docs/research/S1-kinematic-flow-model.md` (C-01).
Revised 2026-12-03 (second pass, same owner) after `docs/reviews/qa-2026-12-03-SCRIPT.md` (verdict FAIL against UI_RULES
C.2a and the first-use rule on every route) and after SCENES' third revision (commit 5528227, part I.7). Budgets are now
those of `docs/agent/UI_RULES.md` part C.2a (commit 380bd76); FACTS and GLOSSARY were changed in the same pass (GLOSSARY
now 169 rows). What changed is listed in section 25 at the end. Revised again 2026-12-03 after the QA re-check
(`docs/reviews/qa-2026-12-03-SCRIPT-recheck.md`, PASS WITH FIXES): section 25 part 2. Revised 2026-12-05 for Update 01
(D-018, round 1: Bat and his grandfather replace Dorj, Scene 3 framed as a "what if"): section 31. Revised 2026-12-05
for Update 01 round 2 (the lesson-designer's 67 new lines reviewed in; 18 rows retired; 509 live rows): section 32.
Revised 2026-12-05 for Update 01 round 4 (S5-03 hint and switch lines; S4-06 pages after finding S-2; 516 live rows):
section 33. Revised 2026-12-05 after the T-007 visual review (lens µm scale, S0-06 marks, S4-06 page 2 as captions,
the hearts' overlay legend; 521 live rows): section 35. Revised 2026-12-06 (the «Бодит цус» stand named before its
first press; 522 live rows): section 36. Revised 2026-12-07 for Update 02 round 2 (D-036; the lesson-designer's
`docs/lesson/V02-lines-draft.md` reviewed in, 60 new rows of the route V lesson, ids V.* and V0-xx to V7-xx): section 38.
Revised 2026-12-07 for D-040 (the heart stays in the body; the ECG-like trace; 7 new rows, 590 live rows): section 39.
Revised 2026-12-08 (T-008 Wave B; route V caption marks, the demo V4-05 caption, V1-02.fbr.1 line 2; no new row): section 40.
Revised 2026-12-09 (T-009, D-046: the EXPERIENCE-V3 lines; 14 new rows, 604 live rows): section 41.
Revised 2026-12-11 (T-010, D-053 / D-054: route V4 - the teacher's five steps, risk factors, habits, the 5-question check,
the V4 interface words; 129 new rows, all PROV until the teacher's read; 742 live rows): section 45.
Revised 2026-12-12 (T-011, D-055 / D-056: hands-on prompts for the three slices behind `hands=1` - groups HAND, RESC,
TWIN; 50 new rows, all PROV; 792 live rows): section 46.

What this file is: every string a student (or the teacher, on the headset) can read, in Mongolian Cyrillic, with an
English gloss. It is the single source the code copies strings from. Nothing here is implemented.

Honest limits of this draft
- Every Mongolian line was written by an AI agent. No native speaker, teacher or physician has read one of them.
- Character counts are code points per `<br>` line, spaces and punctuation included. A placeholder with an example value
  in "Placeholders" is counted WITH that value; a placeholder without one (`{P..}`, `{GAP}`, `{ROUTE}` ...) is counted
  WITHOUT it and the cell says "+ option", "+ gap" or "+ value". The 45 counts the QA review found off were corrected from
  its script output (`.claude/state/qa-T-004/out_c5.txt`); every line written or changed in the second pass was counted
  by hand letter by letter, because no script could be run in that session - the QA scripts must be re-run on this file.
  The binding test is `audit:text-fits` with the real font (UI-34, C.2a); lines within 2 characters of a budget are listed
  in "Lines at the edge" at the end.
- No narration is assumed (SCENES rule 10). If narration is recorded later it reads the panel lines; no extra narration
  text exists. The emergency number is never spoken from a recording that cannot be replaced with the string.
- The paper worksheet (pre / post questions Q1 to Q6, the level IV task) is NOT in this file: SCENES E.1 gives intents
  only and assigns the wording to `docs/lesson/WORKSHEET.md`.

## How to read the tables

- String id: `<step id>.<kind code>.<n>`; the step id is the part before the first dot (`S1-02`, `C1-01`). Strings that
  belong to no step use a group code: `SH` shell page, `LA` launch panel, `SYS` system panels, `CALM`, `LIM`, `WRAP`,
  `BAR` control bar, `MENU`, `TCH` teacher page, `NAV` shared buttons, `PRED` prediction protocol, `STRIP` label-strip
  fields, `NOTE` strip notes, `LIFE` the life-message pages, `LOG` the log and the "what we simplified" pages, `FOOT`
  the foot of a picture at another magnification (UI-31), `TAG` retired gauge tags (St `retired`: never copied, not
  counted).
- Kind codes: `ttl` title, `pan` line(s) of a full panel, `cap` caption of a task step, `btn` button or target label,
  `ans` answer, `fbr` feedback after the right choice or after the test, `fbw` feedback after a wrong choice (what to
  look for), `h1` hint 1 (hints 2 and 3 are an outline and a sound: no text, UI-86; ONE exception since 2026-12-04,
  kind `h2`: the hint-2 line of a HOLD step, which names the tap tab while it pulses, UI_RULES J.12 ruling 2 - row
  NAV.h2.1), `fld` label-strip field, `note`
  label-strip note, `call` callout, `card` picture-card label, `tag` gauge tag, `menu`, `tch` teacher page, `sys`
  system message, `log` log page, `tmpl` template with a placeholder, `fig` the lines under the picture of a figure
  page (UI_RULES C.2a figure layout: up to 2 BODY lines; added in the second pass for the labels that were written as
  multi-line "notes").
- Declared exceptions to "the id's kind code equals the Kind column" (QA 1.1; the ids are kept because other documents
  cite them): `TCH.tmpl.1` to `.8` are kind `tch` (teacher-page rows with a value); `LOG.simp.1` to `.17` are kind `log`
  (the "what we simplified" pages). Code that needs the kind reads the Kind column, never the id.
- Mongolian column: `<br>` is a line break written by the script (a newline in code; UI-35: no automatic wrapping).
  Thousands: ruling R-5 requires a NO-BREAK SPACE (U+00A0) between digit groups («20 000», QA 6.2). This file shows an
  ordinary space there (the editing tools of this project turn U+00A0 into U+0020, so the file cannot be trusted to
  keep it); the rule for the code is: when a string is copied, every space between two digits becomes U+00A0, and a
  placeholder is filled the same way. `audit:text-style` should assert it.
- Len: characters per line, in order. Budgets (UI_RULES C.2a, binding since 380bd76; the first draft's own budgets are
  withdrawn): BODY line of a panel, caption, hint, feedback, log or figure 43 fit, PLAN 40, never above 45; title 25 (a
  second title line only when the body has at most 2 lines); buttons in one row 22 TOGETHER, one button alone 24; word
  answer 23, sentence answer 39 (plan 36), never both kinds in one question; card label line 7 (four cards), 11 (three),
  17 (two), up to 3 lines, and in the card layout the lines above the cards plus the label lines are at most 5; callout 2
  lines of 17; label strip row 1: the four VALUES 36 characters TOGETHER behind drawn icons; row 2: ONE note line, PLAN
  44 (49 fit); control bar ONE word each, 4 / 7 / 7; list rows (menu, teacher page): one item 24, two items 22 together,
  a setting with a drawn switch 18. Question layout: up to 2 BODY lines above the answers; a wrong-choice line, "written
  to your log" and a text hint REPLACE those lines (UI-82, UI-83). `OVER (+n)` = the wording is n characters over its
  budget; a short form follows after "SHORT:". After the second pass no row is marked OVER (section 18).
- F / G: the FACTS row behind every number or factual claim; the GLOSSARY row of every term. `F-xxx(label)` cites a
  Disputed or Unverifiable row for the LABEL its lesson-use cell prescribes or allows (FACTS Rules, exception added
  2026-12-03): the string states the limit, not the unconfirmed value. Any other citation of such a row is an error.
  Ages of the invented patient (since Update 01, 2026-12-05: Bat's grandfather - 15, 50 years later, 65; Bat himself is
  about 15; 50 for the other person of S5-02) are design values inside the stage ages of F-159 and the choice of F-183
  (Simplification 25); they cite F-159 and F-183. (Before Update 01: Dorj - 15, 37 years later, 52.)
- St: `final` = final-pending-human; `PROV` = PROVISIONAL-human, because a word of a provisional glossary row (named
  in the G column with an asterisk) is used. Every row of both kinds still needs the human read.

Placeholders (Latin letters in braces are never shown; the build replaces them)

| Placeholder | Filled from | Example used for the counts |
|---|---|---|
| `{EMERGENCY_NUMBER}` | the ONE string of FACTS F-138 / GLOSSARY G-152 | `103` (3 characters; `112` must fit the same layouts) |
| `{N}` | thinning constant of the simulation (F-148: 78,375 / full-detail red instances), rounded to two figures as S1 part G.6 says. DEFAULT tier P100 (device check DC-020): Scene 1 about 310, Scenes 2-3 about 520; P50 fallback 640 / 1,000; P25 up to about 2,200 - always four digits or fewer | `310` in Scene 1, `520` in Scenes 2-3 (the default; the worst case of section 5 is any four-digit N, i.e. a fallback tier) |
| `{F}` | slow-motion factor of the simulation (F-151) | `5 000` |
| `{BEAT}` | minutes one heartbeat lasts at `{F}` (F-152) | `71` |
| `{K}`, `{KF}` | enlargement of the cholesterol particles / of the fibrin threads actually drawn | `100`, `10` |
| `{MAG}` | magnification of the view | `20 000` |
| `{MO}` | months of the patient's life that pass in one second of the running age-dial step (F-153 formula; SCENES I.7 B: one label "1 second = 20 months" for all runs) | `20` |
| `{Y}` | the same in whole years; used (template STRIP.fld.time.9) only when whole years are within about 5 % of the computed value (QA 3.3: 1.7 years shown as «2» would be 18 % too high) | `2` |
| `{PMAG}` | a picture's own magnification for its FOOT (UI-31): drawn size on the panel over real size at the picture centre, two significant figures, computed by the build | `8 800` (S1-07 picture, S1 D.7) |
| `{BAR}` | length of a picture's drawn scale bar, in the unit written after it | `10` |
| `{CM}` | centimetres of the real field that 1 m of a picture stands for, = 100 / the picture's magnification, two significant figures, computed by the build (added 2026-12-04, review bio-2026-12-04-T-006-scenes45 R-3: the Scene 4 artery picture alone in view) | `25` (at 4×) |
| `{R}` | replay factor of the clot, computed from the authored animation lengths (F-154 formula), two significant figures | `47` |
| `{FIT}`, `{n1}` to `{n3}` | random three-digit numbers of the fit check: `{FIT}` on the test line, `{n1}` to `{n3}` on the three number cards (one of them equals `{FIT}`) | `482` |
| `{P}` | the label of the option the student chose, in the shared template PRED.tmpl.1 | - |
| `{SEEN}` | the "you saw" line of a prediction, in the shared template PRED.tmpl.2 | - |
| `{P0}`, `{P1}`, `{P1x}`, `{P2}`, `{P2x}`, `{P3}`, `{P3b}`, `{P4a}`, `{P4b}` | the label of the option chosen in that prediction (P5 is retired: S5-03 is a question with a key since SCENES' third revision) | - |
| `{MMAG}` | (Update 01 round 2) magnification of the step's ACTIVE exhibit in the model room, computed: the cutaway's M (F-185; 40), or the hearts' model magnification at S3-11 and S4-06 (art K.3.1: 3) - never the cutaway's value over a step about the hearts | `40` (counts use the literal `{MMAG}`, 6) |
| `{CN}` | (round 2) enlargement N of the cells drawn in the cutaway against the model, = drawn size / (7.8 um x M), two significant figures (F-185 (a): about 43 at 1.55 m) | `43` (counts use `{CN}`, 4) |
| `{LW}` | (round 2) width of the cutaway's healthy lumen in cm = 0.3 x M (F-029, F-185) | `12` (counts use `{LW}`, 4) |
| `{MM}` | (round 2) millimetres of real artery per 1 m of the cutaway = 1000 / M | `25` |
| `{LMAG}` | (round 2) the magnifier lens's own magnification, computed from its drawn size (F-185 (g); design about 3,000) | `3 000` |
| `{P0h}` | (round 2) the label of the option chosen in prediction P0h (S0-07) | - |
| `{PV2}`, `{PV4}` | (Update 02, section 38) the label of the option chosen in prediction PV2 (V2-01) / PV4 (V4-01) | - |
| `{PN}` | (Update 02, section 38) how many times the capsule is larger than a red cell, computed (capsule diameter / drawn red-cell diameter, two significant figures); used ONLY under the fallback scale (a) of SCENES V.5 | `13` (counts use `{PN}`, 4) |
| `{GAP}` | the gap of a recap sentence (drawn as a line; filled with the chosen word). Ruling of 2026-12-04 (bio T-005 review): the line is a DRAWN BASELINE RULE (an underline blank) at least as wide as the longest answer of the question, never the dash glyph «—»: the label strip uses «—» for "none / not applicable" (STRIP.fld.thin.2, .3), so «цагаан эс —» cues the wrong answer «байхгүй» ("absent"). If a glyph is unavoidable, five low lines «_____» (U+005F, only if UI-37 lists it) | - |
| `{LOG_CODE}` | six digits in two groups of three | `123 456` |
| `{ROUTE}`, `{PAUSE}`, `{LAST}`, `{STOP}`, `{DONE}`, `{CALM}`, `{MIN}`, `{LENS}` | presets and counters of the teacher page | - |
| `{i}` | (section 45, route V4) the number of the question on the page, 1-5 (QUIZ.ttl.tmpl) | `1` |
| `{S}` | (section 45) first-try right answers of the 5-question check, 0-5; a skipped question is not right (QUIZ.score.tmpl) | `4` |
| `{SAVED}` | (section 46, slice B) the share of the endangered muscle saved in the model, in per cent: one of 50, 20, 15, 10 - the four classes of FACTS F-229, chosen by the model minutes from the blockage to the reopening (review bio-2026-12-12 A.3); never computed from the student's hand speed, never a running value (RESC.tmpl.1) | `50` |
| `{TW}` | (section 46, slice C) how many of the 100 people a twin stands for had a coronary event in the model's ten years: a FIXED count by the number of the twin's healthy tokens - 11 / 9 / 7 / 5 for 0 / 1 / 2 / 3 (11 and 5 are the published contrast of FACTS F-232 (B), rounded; 9 and 7 are authored between them and carry TWIN.note.4). The same on every run; only WHO is marked is drawn anew (ruling R-1 of `docs/reviews/bio-2026-12-12-hands-slices-build.md`, 2026-12-12, which withdraws the binomial draw of review A.4) (TWIN.tmpl.1) | `11` |

## Rulings made while writing (binding for the code and the other documents)

R-1 Form of address and of commands. The student is addressed as «чи» (one young person; friendly), never «та», and
every instruction is in the friendly polite imperative «-аарай / -ээрэй / -оорой» («дараарай», «олоорой»), never the
bare stem («дар», «ол»). No exception is left (second pass): the armed skip is a drawn mark on the control, and its
words are the hint line BAR.h1.1 «Алгасах уу? Дахин дараарай.» (UI-56, C.2a budget 10). GLOSSARY section 3 says this. The teacher decides whether «та» and the textbook form «... уу» are wanted
instead (question T-1 below); the change would lengthen almost every instruction by 3 to 5 characters.

R-2 LDL. The abbreviation is NOT shown to the student, in any alphabet (UI-37: no Latin letter; GLOSSARY G-066). The
student reads «холестерин зөөвөрлөдөг жижиг хэсэг» at first use and «холестерины жижиг хэсэг» afterwards (short form
added to G-066). The SCENES extension label `[TERM: LDL]` of S2-03 is therefore not scripted. The teacher guide names
the particle once, with the abbreviation the national guideline prints for the blood value, «БНЛП», and the Latin
letters in brackets.

R-3 Thinning label (sim note S1, C-01). C-01 proposes "about 1 of N shown near you, fewer farther away; the haze
stands for the rest; in real blood you would see only about 10-40 cm ahead". Accepted in substance, placed in four
places because the strip's four values share 36 characters (UI-52, C.2a budget 8): (a) the strip VALUE
`STRIP.fld.thin.1` gives the NEAR value only, «1/{N}», behind a drawn red-cell icon; (b) its sentence form, the note
NOTE.note.24 «Ойр: {N} улаан эсээс 1-ийг зурсан.», is the note of the step in which the value changes; (c) the caption
of S1-07 says what it means with "you see"; (d) the log pages `LOG.simp.1` and `LOG.simp.2` carry all clauses (near
value, farther away fewer, the haze stands for the red cells and platelets not drawn, 10-40 cm).
Conditions: N is the value at the distance where single cells can be told apart (the scan window), read from the same
constant as the simulation, and it changes with the scene and the device tier, so the field is a template. The label
names red cells only (FACTS Ruling P: a group with platelets in it is not called "cells"); FACTS F-148 requires that
platelets and white cells are thinned by the same share, or the label must say so.

R-4 The magnification sign and the equals sign. The strip uses «×» (U+00D7) after the number and «=» in the scale
bar, as GLOSSARY section 2 says; in the strip value the «=» has no spaces around it («1 м=50 мкм», QA re-check M-1).
UI-37 (second revision, a closed list) allows both: «×» only after a number, «=» for the scale value; what remains is
`audit:font-glyphs` with the bundled font. If the font lacks either glyph, the fallbacks are in the rows `STRIP.fld.mag`
and `STRIP.fld.scale` (words only) - but both are longer and break the 36 of row 1 in the worst case (section 5), so
with this budget the font MUST carry the two glyphs.

R-5 Numbers. Digits; thousands with a non-breaking space («20 000», «5 000»; «1000» without a space, as on a
microscope; and, in the strip value `STRIP.fld.thin.1` only, N without a space: «1/1100», QA re-check M-1 - the build
asserts N <= 9 999 there, F-148 makes it several hundred); no decimal on screen anywhere in this file; ranges with a hyphen («10-40 см»). No guideline minute
target, no dose, no pressure UNIT and no mortality figure in any row; the one pressure statement is a multiple of the
air pressure around us, on the stent step only (S4-05.cap.2, F-123). Every label that carries a COMPUTED factor
(thinning `{N}`, slow motion `{F}`, age clock `{Y}`, replay `{R}`) is a template: no such number is typed into a string. The only minutes in student text are the
«20 орчим минут» of F-114, always inside "in animal experiments" and followed by the call line (S3-06.cap.1 to .cap.3;
the skip form S3-06.pan.4), the «15 орчим минут» of the laboratory clot model (F-103: "about a quarter of an hour") and
the `{BEAT}` minutes of one slowed heartbeat (F-152).

R-6 The emergency number appears only as `{EMERGENCY_NUMBER}`, always alone after a colon or on a line of its own,
never with a case ending. No other row contains the digits.

R-7 New terms. A row that introduces a term for the first time says "NEW TERM" in the gloss; the term is set in weight
700 (UI-47). Where a first-use sentence did not fit the caption of its task step, it is a page of its own BEFORE the
task (S0-06, S2-03, S4-01, S4-02, S4-03, S4-04, S4-05): this adds seven page turns to the time plan (see the end).

R-8 Platelet (FACTS Ruling P). No row says «ялтас эс» or asks «аль эс». The question of S3-02 is "what sticks first";
the name question of the scanner is «Энэ юу вэ?» ("what is this?"). Log labels say «Ялган таньсан зүйл», not "cells". A
group that includes platelets is written out («эс, ялтас»), never «эс» alone (QA 7.2).

R-9 First use on EVERY route (second pass, QA finding 3). The first string that shows one of the fixed words on a route
carries its first-use form. Where the main route's first-use string is not on a route, that route gets a ROUTE VARIANT,
a row that is shown only there and says so in its gloss: S2-90.pan.1 and .pan.2 (plaque and cap, short route),
S2-04.cap.0 (plaque, jury demo), S3-05.cap.0 (clot, jury demo), S3-90.pan.1 and .pan.2 (clot and heart attack, teacher skip of Scene 3), S4-04.cap.0 (guide wire, short route
and demo). The platelet's bracket moved into its answer label S1-02.ans.3, the first place every route shows the word.
The stent is not named on the demo route (LOG.simp.14 no longer names it). The menu is the one place where a scene
name may precede a first use (MENU.menu.6 to .8: list rows of 24 characters cannot hold brackets); the catheter is
written «уян гуурс» there too.
Routes (SCENES fourth revision c67724c, B.4; re-timed in the fifth revision, D-014): `route=full` (main), `route=short`,
`route=demo` (jury demo, about 7 minutes - 6 min 53 s measured by the driver for page 1 of S5-04 - now WITH S3-01, so
S3-05.cap.0 is a reserve row) and `route=demo5` (its shorter form WITHOUT the Scene 4 block, about 6 minutes - 5 min 52 s
measured; no longer promised as a 5-minute form, D-014; S5-04 page 1 only; the story ends at the call). demo5 meets no
term of Scene 4; every first use it needs is the demo's.

---

## 1. Shell page and launch panel

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| SH.ttl.1 | ttl | Судасны дотор | 13 | Inside the vessel (lesson title) | - | G-021 | final |
| SH.sys.1 | sys | Туршилтын хувилбар | 18 | Trial version (shell only; removed before release: not drawn since D-065) | - | G-141 | final |
| SH.btn.1 | btn | Эхлэх | 5 | Start | - | G-147* | PROV |
| SH.sys.2 | sys | Бэлэн боллоо | 12 | Ready | - | - | final |
| SH.sys.3 | sys | Ачаалж байна | 12 | Loading | - | - | final |
| SH.sys.4 | sys | Ачаалж чадсангүй. Хуудсыг дахин ачаална уу. | 43 | Could not load. Reload the page. | - | - | final |
| SH.btn.2 | btn | Виртуал орчинд орох | 19 | Enter the virtual environment (page button) | - | G-148* | PROV |
| SH.btn.3 | btn | Гарах | 5 | Exit | - | G-147* | PROV |
| SH.sys.5 | sys | Энэ хөтөч виртуал орчныг дэмжихгүй байна | 40 | This browser does not support the virtual environment | - | G-148* | PROV |
| SH.sys.6 | sys | Эхлүүлж чадсангүй. Багшдаа хэлээрэй. | 36 | Could not start. Tell your teacher. (UI-105) | - | - | final |
| LA.pan.1 | pan | Өмнөх сурагч цааш явах уу,<br>шинэ сурагч эхлэх үү? | 26 / 21 | Will the earlier student go on, or will a new student start? (UI-98; neither pre-selected). Second pass after the QA re-check: two lines, so that its verbs match the two shorter buttons below | - | G-159*, G-160* | PROV |
| LA.btn.1 | btn | Цааш явах | 9 | Go on (the earlier student, where they were). Was «Үргэлжлүүлэх» (12): the pair was 23 of the 22 of a button row (C.2a budget 3, QA re-check). Now 9 + 11 = 20: ONE button row, no layout exception needed. Same words as the fit-check button of G-159 | - | G-159* | PROV |
| LA.btn.2 | btn | Шинэ сурагч | 11 | New student (same row as LA.btn.1; pair 20 of 22) | - | G-160* | PROV |
| LA.pan.2 | pan | Өмнөх тэмдэглэл устана. Итгэлтэй байна уу? | 42 | The earlier log will be erased. Are you sure? | - | G-158* | PROV |
| LA.btn.3 | btn | Тийм | 4 | Yes | - | - | final |
| LA.btn.4 | btn | Үгүй | 4 | No | - | - | final |
| LA.tmpl.1 | tmpl | Тохиргоо: {ROUTE}, амралт {PAUSE} секунд | 26 + value | Presets in force: route, pause length (review LD-18). Route names: «бүтэн» full, «богино» short, «үзүүлэх» demo (`route=demo`, about 7 minutes, D-014), «богино үзүүлэх» the shorter demo without Scene 4 (`route=demo5`, about 6 minutes; no longer promised as a 5-minute form, D-014; SCENES B.4; with it and a pause of 60: 42). «богино үзүүлэх» ("short demo") names no duration and stays true: no change to the string | - | G-145* | PROV |

Existing strings in `src/lesson/strings.js` (read 2026-12-03; no source edit made)

| Key | Today | Ruling | Reason |
|---|---|---|---|
| `title` | «Судасны дотор» | stays (SH.ttl.1) | - |
| `shellNote` | «Туршилтын хувилбар» | stays until release, then removed (SH.sys.1) | shell-only note |
| `start` | «ЭХЛЭХ» | CHANGES to «Эхлэх» (SH.btn.1) | RU-04 and `audit:text-style`: no string in all capitals |
| `ready` | «Бэлэн боллоо» | stays (SH.sys.2) | - |
| `loading` | «Ачаалж байна» | stays (SH.sys.3) | - |
| `loadFailed` | «Ачаалж чадсангүй. Хуудсыг дахин ачаална уу.» | stays (SH.sys.4) | 43 characters: one line, at the edge |
| `enterVr` | «ВИРТУАЛ ОРЧИНД ОРОХ» | CHANGES to «Виртуал орчинд орох» (SH.btn.2) | RU-04 |
| `exitVr` | «ГАРАХ» | CHANGES to «Гарах» (SH.btn.3) | RU-04 |
| `vrUnsupported` | «Энэ хөтөч виртуал орчныг дэмжихгүй байна» | stays (SH.sys.5) | - |

New keys the shell needs from this section: SH.sys.6, LA.*.

## 2. Always-present controls, shared buttons, the prediction protocol

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| BAR.btn.1 | btn | Цэс | 3 | Back to menu. Control bar: ONE word, at most 4 characters (UI-50, C.2a budget 10). The full name «Цэс рүү буцах» is the wording of the captions that teach the control | - | G-144* | PROV |
| BAR.btn.2 | btn | Тайван | 6 | Calm view. ONE word, at most 7 (full name «Тайван горим»: CALM.ttl.1, S0-03) | - | G-157* | PROV |
| BAR.btn.3 | btn | Алгасах | 7 | Skip step. ONE word, at most 7 (full name «Алхам алгасах») | - | G-143 | final |
| BAR.h1.1 | h1 | Алгасах уу? Дахин дараарай. | 27 | Skip? Press again. The hint line of the reading panel while "Skip step" is armed (UI-56); the control itself shows a drawn armed mark and keeps its word. Replaces the first draft's bar label «Дахин дар» (BAR.btn.4, withdrawn: it broke the polite imperative and the one-word bar) | - | G-143 | final |
| NAV.btn.1 | btn | Дараах | 6 | Next | - | G-159* | PROV |
| NAV.btn.2 | btn | Буцах | 5 | Back | - | G-159* | PROV |
| NAV.btn.3 | btn | Үргэлжлүүлэх | 12 | Continue | - | G-147* | PROV |
| NAV.btn.4 | btn | Дуусгах | 7 | Finish | - | G-159* | PROV |
| NAV.btn.5 | btn | Тэмдэглэлд хадгалах | 19 | Save to log. Fits only ALONE in its row (24, C.2a budget 3), which is how the recap pages use it; in a row with a partner the short form «Хадгалах» (8) is used | - | G-158* | PROV |
| NAV.fbr.1 | fbr | Тэмдэглэлд хадгаллаа. | 21 | Saved to the log. | - | G-158* | PROV |
| PRED.fbr.1 | fbr | Тэмдэглэлд бичигдлээ. | 21 | Written to your log (UI-83; no right / wrong) | - | G-158* | PROV |
| PRED.tmpl.1 | tmpl | Чиний таамаглал: {P} | 17 + option | You predicted: ... | - | G-142 | final |
| PRED.tmpl.2 | tmpl | Чиний харсан нь: {SEEN} | 17 + text | You saw: ... | - | - | final |
| PRED.fbr.2 | fbr | Таамаглаагүй | 12 | No prediction (after a skip) | - | G-142 | final |
| PRED.h1.1 | h1 | Таамаглахад л болно: буруу хариулт үгүй. | 40 | Hint 1 and hint 3 of EVERY prediction (UI-86): a guess is enough: there is no wrong answer. (Missing in the first draft, QA finding 10) | - | G-142 | final |
| NAV.h2.1 | h2 | Барихгүй дарахыг сонгоорой. | 27 | Choose "tap instead of hold". ADDED 2026-12-04 (review bio-2026-12-04-T-006-scenes45 R-2; T-006 API notes J.12): the hint-2 line of EVERY hold step (S1-07, S4-03, S4-04, S4-05), shown while the tap tab `Cockpit_TapTab` pulses (UI-86 outline). The tab carries a drawn mark only (UI-43); this line names it with the words of its menu item MENU.menu.16 «Барихгүй дарах» (the verbal noun in the accusative), so the tab, the menu and the preset share one name. Polite imperative (R-1). Within the 29 of a hint line beside the built button (UI_RULES J.10 ruling 9). Replaces the stop-gap use of MENU.menu.16 as the hint line | - | G-167* | PROV |

## 3. Calm view, system panels, time limits

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| CALM.ttl.1 | ttl | Тайван горим | 12 | Calm view | - | G-157* | PROV |
| CALM.pan.1 | pan | Энд юу ч хөдлөхгүй. Тайван амьсгалаарай.<br>Бэлэн болмогцоо үргэлжлүүлээрэй. | 40 / 32 | Nothing moves here. Breathe calmly. Continue when you are ready. (Two lines since the second pass, so that the calm panel holds CALM.pan.3 after the blockage. DECIDED DEFAULT (QA re-check m-5, recorded by the UI owner in UI_RULES in the same pass): from the blockage on (S3-05 to the end of S4-06) and in C2-01 the calm panel may hold 4 text lines - title + CALM.pan.1 (2) + CALM.pan.3 (2), or C2-01.pan.1 (2) + CALM.pan.3 (2) - with the button row below (19.8 of 21.7 degrees, C.2a); in Scene 3 that row holds two buttons (NAV.btn.3 + CALM.btn.1, 19 of 22). The way out is the aimed «Үргэлжлүүлэх» NAV.btn.3, UI-21) | - | - | final |
| CALM.pan.2 | pan | Засрахгүй бол шилээ авч, багшдаа хэлээрэй. | 42 | If it does not get better, take the headset off and tell your teacher. Added after 60 s in the calm view (UI-24); it REPLACES line 2 of CALM.pan.1, so the panel never grows past 4 lines | - | G-161* | PROV |
| CALM.btn.1 | btn | Зургаар | 7 | As a diagram (second button of the calm panel, Scene 3 only; UI-24). Shortened from «Зургаар үзэх» so that the pair with NAV.btn.3 «Үргэлжлүүлэх» is 19 of the 22 a button row holds. The second button on the Scene 3 calm panel is the decided default of the QA re-check m-5 (the UI owner records it in UI_RULES' system layout; it was "one button at most") | - | - | final |
| CALM.pan.4 | pan | Хичээл түр зогссон. | 19 | The lesson is paused. CONDITIONAL (UI-24): only if the pilot shows that a pause after the blockage is read as "his heart has stopped"; it then replaces line 1 of CALM.pan.3 | - | - | final |
| SYS.sys.1 | sys | Удирдлага харагдахгүй байна.<br>Удирдлагаа гартаа аваарай. | 28 / 26 | No controller is seen. Pick up your controller. (UI-23) | - | G-162* | PROV |
| SYS.sys.2 | sys | Түр хүлээгээрэй. Хөдлөлгүй суугаарай. | 37 | Wait a moment. Sit still. (head tracking lost) | - | - | final |
| SYS.sys.3 | sys | Суудалдаа налж суугаарай. | 25 | Sit back in your seat. (UI-109, caption line) | - | - | final |
| SYS.ttl.1 | ttl | Эргээд тавтай морил | 19 | Welcome back (UI-96) | - | - | final |
| SYS.sys.4 | sys | Энэ алхам эхнээсээ эхэлнэ. | 26 | This step starts again from its beginning. | - | G-143 | final |
| WRAP.pan.1 | pan | Хичээл дуусах дөхлөө.<br>Одоо хамгийн чухал хэсгийг үзнэ. | 21 / 32 | The lesson is nearly over. Now you will see the most important part. (28-minute notice, SCENES G-24) | - | - | final |
| WRAP.note.1 | note | Сүүлчийн хэсэг | 14 | Last part. NOT USED: UI-27 has no standing label and SCENES I.7 settled G-24 so; kept as a reserve string only | - | - | final |
| LIM.ttl.1 | ttl | Хичээл дууслаа | 14 | The lesson has ended (30-minute stop, UI-28) | - | - | final |
| LIM.pan.1 | pan | Виртуал шилээ аажуухан тайлаарай.<br>Чиний тэмдэглэлийн код: {LOG_CODE} | 33 / 31 | Take off the headset slowly. Your log code: ... | - | G-161*, G-158* | PROV |

## 4. Student menu and teacher page

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| MENU.ttl.1 | ttl | Цэс | 3 | Menu | - | G-144* | PROV |
| MENU.menu.1 | menu | Үргэлжлүүлэх | 12 | Continue where you were (first item) | - | G-147* | PROV |
| MENU.menu.2 | menu | Үзэгдлийг дахин эхлэх | 21 | Start this scene again (one list item alone: 24, C.2a budget 12) | - | G-163* | PROV |
| MENU.menu.3 | menu | Үзэгдэл сонгох | 14 | Choose a scene | - | G-163* | PROV |
| MENU.menu.4 | menu | Загварын өрөө | 13 | Scene 0: The model room. CHANGED 2026-12-05 (Update 01 round 2, U-8; was «Бэлтгэл», Preparation); the same words as ROOM.ttl.1. RELEASE CONDITION (section 34): the new text is kept; it ships only together with the model room (D-025 item 6: no Update 01 release before the teacher's read, and that release carries the room). Until then the student build that reads it is never released. If a student build WITHOUT the room is ever released (a fix of the live Scenes 0-5), it keeps «Бэлтгэл» (7, the old row text in git) - a menu item must never name a room the student cannot find | - | G-184* | PROV |
| MENU.menu.5 | menu | Цусны урсгал | 12 | Scene 1: Blood flow. (Second pass: "healthy" removed - we are inside the artery of Bat's grandfather (Dorj's until Update 01), which carries early deposits, F-077; QA finding 8) | - | G-051 | final |
| MENU.menu.6 | menu | Олон жилийн хуримтлал | 21 | Scene 2: The build-up of many years. The menu may name a term before its first use (ruling R-9): a list row cannot hold the bracket | F-078 | G-067 | final |
| MENU.menu.7 | menu | Хагарлаас бүлэн хүртэл | 22 | Scene 3: From the rupture to the clot (ruling R-9 as above; no duration) | F-099, F-112(label) | G-074, G-086 | final |
| MENU.menu.8 | menu | Уян гуурс, баллон, стент | 24 | Scene 4: Flexible tube, balloon, stent. «Уян гуурс» in full (GLOSSARY G-096 has no short form); 24 = one list item alone | - | G-096, G-098, G-099 | final |
| MENU.menu.9 | menu | Дүгнэлт | 7 | Scene 5: Conclusion | - | - | final |
| MENU.menu.10 | menu | Голлуулах | 9 | Recentre | - | G-165* | PROV |
| MENU.menu.11 | menu | Дуу: хэвийн | 11 | Sound: normal | - | G-167* | PROV |
| MENU.menu.12 | menu | Дуу: намуухан | 13 | Sound: quiet | - | G-167* | PROV |
| MENU.menu.13 | menu | Дуу: унтраасан | 14 | Sound: off | - | G-167* | PROV |
| MENU.menu.14 | menu | Цохилтын дуу | 12 | Heartbeat sound: a setting with a drawn switch (C.2a budget 12: 18). On = heard; off = monitor only. Replaces the two first-draft items "Heartbeat: with sound" and "Heartbeat: monitor only" (MENU.menu.15, withdrawn) | - | G-167* | PROV |
| MENU.menu.16 | menu | Барихгүй дарах | 14 | Tap instead of hold: a setting with a drawn switch (18). The first draft's «Барихын оронд дарах» (19) was one over | - | G-167* | PROV |
| MENU.pan.1 | pan | Энэ үзэгдэл эхнээсээ эхэлнэ. | 28 | This scene will start from its beginning. (confirmation; buttons LA.btn.3, LA.btn.4) | - | G-163* | PROV |
| TCH.ttl.1 | ttl | Багшийн хуудас | 14 | Teacher page | - | G-164* | PROV |
| TCH.tmpl.1 | tch | Хувилбар: {ROUTE} | 10 + value | Route: full / short / demo / shorter demo without Scene 4 («бүтэн», «богино», «үзүүлэх», «богино үзүүлэх»; the last makes the row 24 of 24; `route=demo5` is about 6 minutes and no longer promised as a 5-minute form, D-014 - the Mongolian name states no duration and is unchanged) | - | - | final |
| TCH.tch.1 | tch | 3-р үзэгдэл: үзэх | 17 | Scene 3: play | - | G-163* | PROV |
| TCH.tch.2 | tch | 3-р үзэгдэл: зургаар | 20 | Scene 3: as a diagram | - | G-163* | PROV |
| TCH.tch.3 | tch | 3-р үзэгдэл: алгасах | 20 | Scene 3: skip | - | G-163* | PROV |
| TCH.tmpl.2 | tch | Амралт: {PAUSE} секунд | 15 + value | Calm pause: 60 / 45 / 0 seconds | - | G-145* | PROV |
| TCH.tmpl.3 | tch | Сануулах: {LAST} минут | 16 + value | Wrap-up notice at: ... minutes (can only be lowered) | - | - | final |
| TCH.tmpl.4 | tch | Зогсоох: {STOP} минут | 15 + value | Stop at: ... minutes (can only be lowered) | - | - | final |
| TCH.tch.4 | tch | Нэг төгсгөл: сорви ижил | 23 | One ending: the scar is the same whatever the student chose (FACTS ruling 3 on G-07) | F-116 | G-081* | PROV |
| TCH.tch.5 | tch | Үзэгдэл рүү очих | 16 | Go to scene | - | G-163* | PROV |
| TCH.tmpl.5 | tch | Хийсэн алхам: {DONE} | 14 + value | Steps done: ... | - | G-143 | final |
| TCH.tmpl.6 | tch | Тайван горим: {CALM} удаа | 19 + value | Calm view: ... times | - | G-157* | PROV |
| TCH.tmpl.7 | tch | Зүүсэн хугацаа: {MIN} минут | 22 + value | Headset time: ... minutes | - | - | final |
| TCH.tch.6 | tch | Сүүлийн зургаан код | 19 | The last six codes | - | - | final |
| TCH.tmpl.8 | tch | Линзний байрлал: {LENS} | 17 + value | Lens position (only if the browser reports it) | - | - | final |

The teacher's two spoken class commands (SCENES F.2; said by the teacher, shown nowhere): «Цонхоо харанхуй болго»
("make your window dark") and «Цонхоо нээ» ("open your window"). They belong in the teacher guide.

## 5. Label strip: values and notes

Row 1, the four VALUES (UI-52 as rewritten; C.2a budget 8: 36 characters for the four values TOGETHER, each behind a
drawn icon that stands for the caption word - a lens for magnification, a ruler for scale, a clock for time, a group of
red cells for thinning). Every value is read from the running simulation, never typed twice. The first draft's
sentence fields (14 to 23 characters each, 72 together in Scene 1) are gone: their words now live in the note row
(sentence forms NOTE.note.23 to .26, shown in the step in which a value changes, UI-52 (c)), in the captions at each
change and on the log pages.
Value forms that keep row 1 inside 36 (QA re-check M-1, decided default (a), 2026-12-03): the scale values have NO
spaces around «=» («1 м=50 мкм» 10, was 12), and the thinning value writes N WITHOUT the thousands space («1/1100» 6,
was 7; ruling R-5; the build asserts N <= 9 999 in this field). Worst-case values used below: F = «10 000» (the largest
factor DC-R4-01 tests), N = any four-digit value (>= 1 000), R = 140, {MO} = 20 (one label for every run, SCENES I.7 B).
Sums per view, example values first, the worst case in brackets:
- Scene 0 last mark: 7 + 10 + 7 + 1 = 25.
- Scene 1 real-speed seconds (S1-01): 7 + 10 + 10 + 5 = 32 (N >= 1 000: 33).
- Scene 1 slow motion, and the first clock of Scene 3 (same fields): 7 + 10 + 12 + 5 = 34 (F = 10 000 alone: 35;
  N >= 1 000 alone: 35; both: 7 + 10 + 13 + 6 = 36 - AT the budget, never over it; listed in section 18).
- Scene 2 run: 7 + 10 + 15 + 1 = 33.
- Scene 3 tear («Загвар»): 7 + 10 + 6 + 5 = 28 (N >= 1 000: 29).
- Scene 3 replay: 7 + 10 + 10 + 5 = 32 (R = 140 and N >= 1 000: 7 + 10 + 11 + 6 = 34).
- Scene 3 muscle clock: 7 + 10 + 11 + 5 = 33 (N >= 1 000: 34).
- Scene 4 model: 4 + 8 + 9 + 1 = 22; Scene 4 life-size picture: 2 + 12 + 9 + 1 = 24; Scene 4 artery picture alone in
  view at its own magnification (as built, 4×; STRIP.fld.scale.7): 2 + 9 + 9 + 1 = 21 (a two-digit {PMAG} and a
  one-digit {CM}: 3 + 9 + 9 + 1 = 22).
The true worst case of the lesson is therefore 36 of 36, in two views (Scene 1 slow motion, Scene 3 first clock) and
only when F = 10 000 AND N >= 1 000 together. The first draft's statement "keep N below 1 000" is withdrawn: it did not
cover F = 10 000 (QA re-check M-1). Conditions: a five-digit N, an F above 10 000, a magnification field above 7
characters or either word fallback of ruling R-4 breaks the 36; `audit:text-fits` must test the four fields at every
(F, N, R) the simulation can produce.

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| STRIP.fld.mag | fld | {MAG}× | 7 | Magnification value behind the lens icon: «20 000×» (also «1×», «10×», «100×», «1000×»). If the glyph audit refuses «×»: «{MAG} дахин» (12) | F-143, F-156 | - | final |
| STRIP.fld.scale.1 | fld | 1 м=50 мкм | 10 | Scale value at 20 000× behind the ruler icon: 1 m here = 50 micrometres. No spaces around «=» since the QA re-check (M-1; was «1 м = 50 мкм», 12). The word «бодит» ("in reality") is in the caption at the change (S0-06.cap.5) and on the log. Without «=»: «1 м нь 50 мкм» (13; breaks row 1 in the worst case, ruling R-4) | F-143 | G-128* | PROV |
| STRIP.fld.scale.2 | fld | 1 м=1 мм | 8 | Scale value at 1000× (same form as scale.1) | F-156 | - | final |
| STRIP.fld.scale.3 | fld | 1 м=1 см | 8 | Scale value at 100× (Scene 4 model; the map of Scene 2) | F-155, F-156 | - | final |
| STRIP.fld.scale.4 | fld | 1 м=10 см | 9 | Scale value at 10× | F-156 | - | final |
| STRIP.fld.scale.5 | fld | Бодит хэмжээ | 12 | Life size (1×). Bio T-006 preflight (2026-12-04): ONLY for a picture really drawn at true size; the Scene 4 screen picture is expected to be larger than life (its fork targets need it) and then states its computed magnification (S4-01.pan.1, FOOT.fld.mag) instead. NOT for the heart model of Scene 0 mark 0 unless that model is drawn at life size (about 12 x 8 x 6 cm, FACTS F-177); the model as built (22 x 27.5 x 20 cm) is not (bio T-005 review, 2026-12-04) | F-155, F-177 | G-126 | final |
| STRIP.fld.scale.6 | fld | 1 м=50 см | 9 | Scale value at 2× behind the ruler icon (added 2026-12-04, bio T-005 review): the heart MODEL of Scene 0 mark 0 drawn at twice life size (about 24 x 16 x 12 cm, F-177), with STRIP.fld.mag «2×». Same form as STRIP.fld.scale.1-4. Row 1 then: 2 + 9 + 6 («Загвар») + 1 = 18 of 36 | F-177, F-156 | - | final |
| STRIP.fld.scale.7 | fld | 1 м={CM} см | 9 with «25» | Scale value of a PICTURE that is the one exhibit in view (added 2026-12-04, review bio-2026-12-04-T-006-scenes45 R-3): the Scene 4 artery picture shown alone (one exhibit at a time, under a world fade) - 1 m of the picture stands for {CM} cm of the real field; with STRIP.fld.mag «{PMAG}×» (the value form, without «орчим», as STRIP.fld.time.3), both from the build's one computed value (0.64 m / 0.16 m = 4.0: «4×», «1 м=25 см»). Its FOOT («{BAR} мм», «{PMAG}× орчим») stays on the picture. Never typed | F-155, F-156 | - | final |
| STRIP.fld.time.1 | fld | Зогссон | 7 | Time value behind the clock icon: stopped. Only over a picture in which nothing changes (bio T-006 fix1 m-6). Route V ride (F-208 (22)): in the packed «Бодит цус» view only while the pod stands; while it travels the value is «{F}× удаан». V3.1 section: accepted at the blocked clot stop (the flow stands, q = 0, nothing moves) | - | - | final |
| STRIP.fld.time.2 | fld | Бодит хурд | 10 | Real speed: the real-speed seconds of S1-01, and the ROLLING white cell of S2-04, where the scene clock runs at 1× (FACTS F-153 as amended; the borrowed rolling speed is labelled by NOTE.note.15 in the note row) | F-040, F-153 | - | final |
| STRIP.fld.time.3 | fld | {F}× удаан | 12 | About F times slower - value only, without «орчим»: every sentence that names the factor says «орчим» (NOTE.note.23, the note at the change in S1-01 and in the first clock of Scene 3; LOG.simp.3), which FACTS F-151 as amended requires. The same value form is the BIG line of S1-01.cap.3 (UI-52). With «10 000»: 13. Also the first clock of Scene 3 (capture of the first platelets), with NOTE.note.13 | F-151(label) | G-129* | PROV |
| STRIP.fld.time.4 | fld | Секундэд {MO} сар | 15 | Time-lapse of Scene 2: {MO} months in one second, computed from the authored run lengths (F-153 formula; SCENES I.7 B: one label "1 second = 20 months" for every run). The withdrawn "45 days" may appear nowhere | F-153 | - | final |
| STRIP.fld.time.5 | fld | {R}× хурдан | 10 | Replay of the clot: about R times faster, R computed (47 with the lengths of S1 F.3; never typed). Value only: «орчим» stands in its sentence form NOTE.note.26 and on the log. With R = 140: 11. (First draft «{R} орчим дахин хурдан» was 21, over its own 20, QA 5a) | F-154 | G-130* | PROV |
| STRIP.fld.time.6 | fld | Хурдасгасан | 11 | Sped up: the muscle clock of S3-06, turned by hand, no factor (F-154 clock 3); the hours are named in the captions, the animal-data label is NOTE.note.11 | F-154 | G-130* | PROV |
| STRIP.fld.time.7 | fld | Товчилсон | 9 | Shortened: Scene 4 (the real inflation lasts longer, F-123; never "real time", F-155) and S2-04 from the moment the white cell stops (F-153, with NOTE.note.17) | F-123, F-153 | - | final |
| STRIP.fld.time.8 | fld | Загвар | 6 | During the tear of S3-03: model animation - no factor and no speed claim (F-154); its sentence is NOTE.note.19. (Missing in the first draft, QA check 8). ALSO (bio T-005 review, 2026-12-04): Scene 0 marks 0 to 3 of the dial (1×/2× heart model, 10×, 100×, 1000×), which are STILL model pictures - «Бодит хурд» there was false (a heart model that does not beat, cells at 1000× that do not move, "at real speed"). «Загвар» claims no clock, so the patient monitor may stay live with NOTE.note.25; «Зогссон» is NOT used for these marks, so that the monitor is not paused right after the patient's chest pain | F-099, F-154, F-156 | G-133 | final |
| STRIP.fld.time.9 | fld | Секундэд {Y} жил | 14 | Alternative to STRIP.fld.time.4, used only when whole years are within about 5 % of the computed value (QA 3.3) | F-153 | - | final |
| STRIP.fld.thin.1 | fld | 1/{N} | 5 | Thinning value behind the red-cell icon: 1 of N red cells drawn near you (ruling R-3; F-148). N is written WITHOUT the thousands space in this field (ruling R-5, QA re-check M-1): with N = 1100 «1/1100», 6 (was 7 with «1 100»). The note NOTE.note.24 keeps the space. Bio T-005 review (2026-12-04): wherever cells are drawn thinned, this field shows the value - never «—» (STRIP.fld.thin.2 is only for a picture with NO cells); if the strip is visible during the S1-07 hold, N = 1 («1/1»), because the shell is at true density | F-148 | - | final |
| STRIP.fld.thin.2 | fld | — | 1 | No cells in the picture (Scene 0 before cells are drawn): "not applicable". ALSO (2026-12-04, review bio-2026-12-04-T-006-scenes45 R-7): Scene 3 from the replay on (S3-04 run, S3-05 to S3-07) and the calm pause C2-01, where NO flowing cells are drawn (NOTE.note.7 in force) and the clot's red cells are a packed mass with surface cells, not a thinned population - «1/{N}» would claim a thinning the clot does not have. ALSO (bio 2026-12-10 lesson-v31 note N-1): the V3.1 section (L3, 100×) while its ENLARGED model cells are drawn (CN times, F-185): «1/{N}» would be read against true-size cells and is not used; the thinning is said in words by NOTE.note.30 and NOTE.note.35, which must both be in every turn cycle while those cells are drawn | - | - | final |
| STRIP.fld.thin.3 | fld | — | 1 | Scene 4: cells and platelets are too small to see at this magnification: "not applicable". The first draft's «Эс харагдахгүй» called a group with platelets "cells" (QA 7.2) | F-155 | - | final |

Row 2, the NOTE (one line; C.2a budget 9: PLAN 44, 49 fit; one at a time in the order of UI-52 (a) to (d)). Every note
is also on a "what we simplified" page of the log (section 14).

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| NOTE.note.1 | note | Гэрэл биднийх: артери дотор харанхуй. | 37 | X-01: the light is ours: it is dark inside an artery | - | G-022 | final |
| NOTE.note.2 | note | Улаан эсийн өнгийг тодруулж үзүүлэв. | 36 | X-04: the colour of the red cells is strengthened (only if the fallback palette is used) | F-008 | G-005 | final |
| NOTE.note.3 | note | Хоолойд хэмжсэн, амьд титэм судсанд биш. | 40 | X-05 (during the test of S1-06): measured in tubes, not in a living coronary artery. One line since the second pass (UI-52); the scope words "in tubes" and "not in a living coronary artery" are kept (science review AB-07); "artery-size" goes to the teacher guide | F-056 | G-026 | final |
| NOTE.note.4 | note | Лабораторийн будаг: бодит өнгө биш. | 35 | X-06: laboratory dye: not the real colour | F-022 | G-132, G-135 | final |
| NOTE.note.5 | note | Холестерины хэсгийг {K} дахин томруулав. | 40 | X-07: the cholesterol particles are drawn K times larger. The first draft's longer form with "colour added" (46) was over the plan of 44; the colour is said by NOTE.note.9, which follows it in turn | F-071 | G-066, G-125 | final |
| NOTE.note.6 | note | Фибриний утаслагийг {KF} дахин бүдүүн зурав. | 42 | X-08: fibrin threads drawn KF times thicker | F-109 | G-089 | final |
| NOTE.note.7 | note | Цусны урсгалыг нуусан. | 22 | Blood flow hidden (while a time-lapse or the replay runs). ALSO (bio T-005 review, 2026-12-04): Scene 0 mark 2 (100×) if the lumen is drawn as an empty, clear channel - real blood there is opaque within a millimetre of scene (F-011 x 100) - and S1-01 at real speed (cells hidden, streaks on the screen) | F-011 | G-051 | final |
| NOTE.note.8 | note | Өөр өсгөлт: эс, ялтас энд дэндүү жижиг. | 39 | X-10, Scene 4 standing note ONLY: another magnification: cells and platelets are too small here (a group with platelets is written out, Ruling P point 4; QA 7.2). Never with a picture in which cells are the subject (S1-05, S1-07, form (a) copies): there the note is NOTE.note.28 (consistency review S-5) | F-155 | G-124 | final |
| NOTE.note.9 | note | Өнгийг ялгахад зориулж нэмсэн. | 30 | Colours added to tell things apart (FACTS simplification 5; the label F-025 prescribes) | F-025(label) | - | final |
| NOTE.note.11 | note | Амьтны туршилтаар хэмжсэн; хүнд янз бүр. | 40 | Measured in animal experiments; in people it varies (the muscle clock of S3-06) | F-114 | - | final |
| NOTE.call.1 | call | Зүсэж,<br>өнгө нэмсэн | 6 / 11 | X-09 callout on the cut-away: cut open; colours added (two lines of at most 17, C.2a budget 6) | - | - | final |
| NOTE.call.2 | call | Цус авдаг | 9 | X-11 legend of the heart-muscle diagram: gets blood (every callout in sentence case, QA 6.3). Changed 2026-12-04 (bio T-006 preflight): was «Амьд» ("alive"), which is also true of the muscle that gets no oxygen but can still recover (NOTE.call.7) - two "alive" states could not be told apart; ART_BIBLE X-11 says "gets blood" | F-114 | G-001 | final |
| NOTE.call.7 | call | Хүчилтөрөгчгүй,<br>сэргэж болно | 15 / 12 | X-11 legend (S3-06 diagram, all marks; S4-06 page 1 until it turns into «Аварсан»): gets no oxygen - can still recover. ADDED 2026-12-04 (bio T-006 preflight): ART_BIBLE X-11 names this entry and SCRIPT had no string for it; without it the diagram at mark 1 shows the muscle beyond the clot as unchanged with no word for its state, and the saved / dead difference of S4-06 has no starting point. Two lines of at most 17 (C.2a budget 6). «сэргэх» as in S3-06.cap.1. The animal-data line NOTE.note.11 stands with it in S3-06 | F-114, F-115 | G-011 | final |
| NOTE.call.3 | call | Үхжсэн | 6 | X-11 legend: dead (necrosis) | F-114 | G-080 | final |
| NOTE.call.4 | call | Аварсан | 7 | X-11 legend (S4-06): saved | F-116 | - | final |
| NOTE.call.5 | call | Сорви | 5 | X-11 legend (S4-06): scar. Like S4-06.call.1 (the form shown), only from page 2 of S4-06, where S4-06.pan.1 gives the word its first use (QA re-check m-4) | F-128 | G-081* | PROV |
| NOTE.call.8 | call | Хялбарчилсан<br>зураг | 12 / 5 | Callout on the Scene 4 artery picture (S4-01, S4-03, S4-06) while it is in view: simplified drawing. ADDED 2026-12-04 (bio T-006 visuals review M-3; FACTS Simplification 38, F-160): the built picture is a drawn stick tree with placeholder anatomy, and S4-01.pan.1 says "this is how doctors see the vessels" - true of real contrast pictures, so a drawn one must say it is a simplified drawing. Same verb as LOG.ttl.1 «хялбарчилсан». Two lines of at most 17 (C.2a budget 6). Dropped only if a physician confirms the picture reads as a real contrast picture | F-160 | - | PROV |
| NOTE.note.23 | note | Цаг {F} орчим дахин удаан явна. | 33 | Sentence form of the slow-motion value (UI-52 (c)): time runs about F times slower. With «10 000»: 34. Shown in the step in which the factor changes (UI-52 (c)) - since the QA re-check m-6 also in S1-01 at the change to slow motion, because the caption S1-01.cap.3 now shows the value form as its BIG line; the monitor note NOTE.note.25 takes over after it. Also the first clock of Scene 3. It is the place F-151 names for «орчим» in S1-01 | F-151(label) | G-129* | PROV |
| NOTE.note.24 | note | Ойр: {N} улаан эсээс 1-ийг зурсан. | 34 | Sentence form of the thinning value: near you, 1 of N red cells is drawn (ruling R-3). With «1 100»: 36. Note of S1-07 before the hold, and of the first step of Scenes 2 and 3 in which N changes | F-148 | G-131, G-005 | final |
| NOTE.note.25 | note | Зүрхний цохилт: бодит хурд | 26 | The MONITOR NOTE of UI-52 (d): heartbeat: real speed. A note of the label strip, not a word on the instrument (UI-43, FACTS F-164 as amended; SCENES I.7 D, ruling on SQ-23). Always the note of S1-01 (after NOTE.note.23 at the change to slow motion, QA re-check m-6), S3-05 and S4-06 unless a note of class (a) is in force; otherwise a standing note that takes turns. Never "unchanged". Same words as the reserve tag TAG.tag.1. (Missing as a shown string in the first draft, QA finding 10) | F-164, F-152 | G-045 | final |
| NOTE.note.26 | note | Хурдасгасан: {R} орчим дахин хурдан. | 35 | Sentence form of the replay value: sped up about R times. With R = 140: 36. Note of S3-03 at the switch to the replay (the clock switches BEFORE the platelets change shape, F-154), unless NOTE.note.7 is in force | F-154 | G-130* | PROV |
| NOTE.note.28 | note | Энэ зураг өөр өсгөлттэй. | 24 | "This picture has a different magnification." The note of SCENES rule 9 / UI-31 / UI-52 WHILE a picture at another magnification than the strip's is shown - ONLY when the picture's computed {PMAG} differs from the strip's magnification by more than a quarter (bio T-005 review, 2026-12-04: the S1-05 stain figure as built computes «20 000× орчим», the strip's own value, so this note was false there; on that page the note is NOTE.note.4, the lab-dye label of the stained picture): the S1-07 still picture (P25 and the governor's fallback), the S1-05 slide card only if its PMAG really differs, the still copies of SCENES form (a) (S2-03 mechanism pages, the scan-plate copies), the cross-section map as a figure page. Its own value is the picture's FOOT (FOOT.fld.mag, FOOT.fld.scale). Added after the consistency review S-5; replaces NOTE.note.8 in every such place (NOTE.note.8's "cells and platelets are too small here" is false where cells are the subject) | F-143 | G-124 | final |

Picture FOOT (UI-31; consistency review S-5). Every picture that shows the scene at another magnification than the label
strip, or a squeezed field (the S1-07 picture), carries a foot inside its height: a drawn scale bar with its length and,
beside it, the picture's own magnification = drawn size on the panel over real size at the picture centre, computed by
the build, two significant figures, with «орчим» (S1 D.7: about 8,800x for a front-layer cell of S1-07; ART_BIBLE E.3
7,700-9,500x). Both are values at STRIP size, never typed.

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| FOOT.fld.mag | fld | {PMAG}× орчим | 12 | About PMAG times (the picture's own magnification; with «8 800»: 12; with «1 000»: 12). Word order as «{F} орчим дахин»: the number, then «орчим». 12 of 12: UI-31 as amended (magnification up to 12, scale value up to 8) - at the edge | F-143, F-155 | G-124 | final |
| FOOT.fld.scale | fld | {BAR} мкм | 6 | The length of the drawn scale bar (S1 D.7: «10 мкм»; the build chooses a round length that is 10 to 30 % of the picture width). With «10»: 6; with a millimetre bar the row is FOOT.fld.scale.2. Within UI-31's 12 | F-143 | G-128* | PROV |
| FOOT.fld.scale.2 | fld | {BAR} мм | 5 with «20» | The millimetre form of the scale-bar length (added 2026-12-04 as its own row, review bio-2026-12-04-T-006-scenes45 R-1; was only a note in FOOT.fld.scale): the Scene 4 artery picture («20 мм» on a 160 mm field = 12.5 % of its width, as built), the section map as a figure page, the S4-07 stented section. Same rule as FOOT.fld.scale: a round length 10 to 30 % of the picture width, computed, never typed. «мм» is the textbook unit (GLOSSARY section 2, units table: "safe") | F-143, F-155 | - | final |

Gauge tags of SOUND_LIST A.3: RETIRED (consistency review C-8, 2026-12-03; FACTS F-164 ruling 3: no tag on any
instrument, "not even a reserve one in the shipped build"). TAG.tag.1 to .3 stay below as RETIRED rows (St `retired`;
ids never reused); the string copier must skip them and they are not counted. The real-speed statement is NOTE.note.25
(strip), S1-01.cap.3 (caption) and LOG.simp.10 (log).

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| TAG.tag.1 | tag | Зүрхний цохилт: бодит хурд | 26 | RETIRED (consistency review C-8, 2026-12-03): never copied to the build. Heartbeat: real speed - shown instead as the strip note NOTE.note.25 | F-164 | G-045 | retired |
| TAG.tag.2 | tag | Хурдасгасан үед цохилт сонсогдохгүй | 35 | RETIRED (C-8): never copied to the build. During time-lapse the heartbeat is not played | F-153 | G-130* | retired |

---

## 6. Scene 0 - Preparation

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| S0-01.fld.1 | fld | {FIT} Ө О Ү У | 11 | The fit-check line at SMALL (1.2 degrees; UI_RULES J.9 ruling 1, UI-95): a three-digit number and the four test CAPITALS, nothing else - SMALL holds digits and capitals only, so the first draft's lead-in «Жижиг бичиг:» is gone (its words are in S0-01.pan.1). The order of the capitals may be shuffled by the build | - | - | final |
| S0-01.pan.1 | pan | Ижил тоотой картыг сонгоорой. Тоо, эсвэл<br>Ө/О, Ү/У ялгагдахгүй бол «Бүдэг» дараарай. | 40 / 42 | Choose the card with the same number. If the number, or Ө from О and Ү from У, cannot be told apart, press «Бүдэг» (the "I cannot read it" card S0-01.card.1, named by its first word). Decided default of 2026-12-03 (coordinator, after UI_RULES J.9): the lead-in names the letter test. Card layout: 2 lines above + 2 label lines = 4 of 5. «/» as "or" between letters (UI-37 allows the slash) | - | - | final |
| S0-01.card.1 | card | Бүдэг<br>байна | 5 / 5 | It is blurred (the "I cannot read it" card; the three other cards show `{n1}`, `{n2}`, `{n3}`) | - | - | final |
| S0-01.pan.2 | pan | Виртуал шилээ дээш, доош бага зэрэг<br>хөдөлгөж, хамгийн тод байрлалыг олоорой. | 35 / 40 | Help page 1: move the headset a little up and down and find the sharpest position. | - | G-161* | PROV |
| S0-01.pan.3 | pan | Толгойн оосроо чангалаарай.<br>Шил хөдлөхгүй, эвтэйхэн байх ёстой. | 27 / 35 | Help page 2: tighten the head strap. The headset should not move and should feel comfortable. | - | G-161* | PROV |
| S0-01.pan.4 | pan | Бүдэг хэвээр бол линзний зайг<br>тохируулахыг багшаасаа хүсээрэй. | 29 / 32 | Help page 3: if it is still blurred, ask your teacher to set the lens spacing. | - | - | final |
| S0-01.pan.5 | pan | Гараа өргөөрэй. Багш тусална. | 29 | Raise your hand. The teacher will help. (after the second failure) | - | - | final |
| S0-01.btn.1 | btn | Цааш явах | 9 | Go on: the named button offered with S0-01.pan.5 after the second failure; logs `fit_unconfirmed` (UI-95; "Skip step" is not taught as the way on here). Missing in the first draft (QA finding 10) | - | G-159* | PROV |
| S0-02.ttl.1 | ttl | Аль гараараа бичдэг вэ? | 23 | Which hand do you write with? | - | - | final |
| S0-02.pan.1 | pan | Удирдлагын цацрагийг товч руу чиглүүлж,<br>долоовор хурууны товчийг дараарай. | 39 / 34 | Point the ray of the controller at a button and press the button under your index finger. | - | G-162* | PROV |
| S0-02.btn.1 | btn | Зүүн гар | 8 | Left hand | - | - | final |
| S0-02.btn.2 | btn | Баруун гар | 10 | Right hand | - | - | final |
| S0-02.h1.1 | h1 | Цацраг товч дээр тусахад хүрээ гарна. | 37 | When the ray is on a button, an outline appears. | - | G-162* | PROV |
| S0-03.pan.1 | pan | Эрхий хурууны дугуй товчийг дарахад<br>тайван горим асна. Одоо дарж үзээрэй. | 35 / 37 | NEW TERM «тайван горим». Pressing the round button under your thumb turns on the calm view. Try it now. (The thumb button only ENTERS the calm view, UI-21; the way out is the aimed press of S0-03.pan.2) | - | G-157* | PROV |
| S0-03.pan.2 | pan | Юу ч хөдлөхгүй.<br>Буцахдаа доорх товчийг дараарай. | 15 / 32 | (lines of the calm panel in this step, replacing CALM.pan.1 once) Nothing moves. To go back, press the button below - NAV.btn.3 «Үргэлжлүүлэх» on the calm panel. SCENES I.7: S0-03 ends on this aimed "continue" (`calm_entered && select(UI_Calm_Continue)`); the first draft's "press again to go back" is withdrawn | - | - | final |
| S0-03.fbr.1 | fbr | Тайван горимыг хэдийд ч ашиглаж болно. | 38 | You can use the calm view at any time. | - | G-157* | PROV |
| S0-04.pan.1 | pan | Бат 9-р ангийн сурагч. Түүний өвөөд титэм<br>судасны нарийсал илэрчээ. Зохиомол хүмүүс.<br>Батад өвөөдөө тайлбарлахад нь туслаарай. | 41 / 42 / 39 | REWRITTEN 2026-12-05 (Update 01, D-018, U-1; was «Дорж, 52 настай. Ажил дээрээ цээжээр өвдөв. / Зохиомол хүн. Түүнд юу тохиолдсон бэ?»): Bat is a grade 9 student. A coronary artery narrowing has been found in his grandfather. Invented people. Help Bat explain it to his grandfather. The teacher's own story (slide 1); the parents abroad are NOT mentioned (U-1, FACTS Sensitivity note). "Invented people" stays on the first page (Simplification 25). «Түүний өвөө» right after «Бат» satisfies GLOSSARY section 3 (the grandfather named through Bat at his first mention). The full mission line ("how this disease forms - and what lowers the risk that it turns into a heart attack", F-193) is a new row of round 2 (lesson-designer's draft). Three BODY lines: the panel needs the explain layout (3 lines), not the two of the old row - the UI owner confirms | F-183, F-187 | G-061, G-026 | final |
| S0-04.card.1 | card | Нас: 65 | 7 | Patient card: age 65 (Bat's grandfather; design value, FACTS F-183; was 52) | F-183 | G-123 | final |
| S0-04.card.2 | card | Цээжээр өвдөх | 13 | Patient card: chest pain (a figure label, not a picture card: its budget is the UI owner's). Since Update 01 it stands for the grandfather's chest pain ON EFFORT (F-187); the stairs detail is shown by the two hearts (round 2) | F-135, F-187 | G-078 | final |
| S0-04.cap.1 | cap | Титэм судас зүрхний булчинд цус өгдөг.<br>Урд талаар нь уруудсан судсыг олоорой. | 38 / 38 | The coronary arteries supply the heart muscle with blood. Find the one that runs down the front of the heart. | F-027 | G-026, G-042 | final |
| S0-04.h1.1 | h1 | Зүрхний урд гадаргуу дээрх судсыг хараарай. | 43 | Look at the vessel on the front surface of the heart. | F-027 | G-038 | final |
| S0-04.fbw.1 | fbw | Энэ баруун титэм судас. Дахин хайгаарай. | 40 | This is the right coronary artery. Look again. | F-027 | G-026 | final |
| S0-04.fbw.2 | fbw | Энэ бол зүүн титэм судасны тойрох салаа. | 40 | This is the circumflex branch of the left coronary artery. («тойрох салаа»: the national guideline's word; the textbook's wording for this branch was not recorded in R6) | F-027 | G-027, G-039 | final |
| S0-04.fbr.1 | fbr | Зүүн титэм судасны өмнөд уруудах салаа.<br>Зүрхний урд талаар урууддаг. | 39 / 28 | NEW TERM «өмнөд уруудах салаа» (extension). The anterior descending branch of the left coronary artery. It runs down the front of the heart. (No territory is stated: FACTS has no source read for it.) Line 2 changed 2026-12-04 (T-006 step 1, text-fits against the built caption button, UI_RULES J.10 ruling 9: «Зүрхний урд талаар доош урууддаг.» measured 624 mm of 585.3): «доош» ("down") dropped - «уруудах» already means "to run downward"; no change of meaning. The term mark makes the build set the term in weight 700 (R-7, UI-47): re-run `text-fits` on line 1 | F-027 | G-028 | final |
| S0-04.fbr.2 | fbr | Энд «өмнөд» нь «урд талын» гэсэн үг.<br>Бид энэ судсан дотор орно. | 36 / 26 | Here «өмнөд» means "on the front side". We will go inside this vessel. (uses angle quotation marks: UI-37 audit) | - | G-028 | final |
| S0-05.pan.1 | pan | 20 000 дахин томруулахад нэг улаан эс<br>хэр том харагдах вэ? Зүгээр л таамаглаарай. | 37 / 43 | P0. Magnified 20 000 times, how big will one red cell look? Just guess. | F-143 | G-005, G-125 | final |
| S0-05.card.1 | card | Будааны<br>үр | 7 / 2 | A grain of rice | - | - | final |
| S0-05.card.2 | card | Зоос | 4 | A coin | - | - | final |
| S0-05.card.3 | card | Таваг | 5 | A plate | - | - | final |
| S0-05.card.4 | card | Ширээ | 5 | A table | - | - | final |
| S0-05.fbr.1 | fbr | Тэмдэглэлд бичигдлээ.<br>Таамаглалд буруу хариулт гэж байхгүй. | 21 / 37 | Written to your log. A guess has no wrong answer. (the only prediction that says so in words, review LD-10) | - | G-142, G-158* | PROV |
| S0-06.pan.1 | pan | 1 мкм (микрометр) нь 1 мм-ийн мянганы нэг. | 42 | NEW TERM «мкм». 1 micrometre is one thousandth of 1 mm. The unit is the one F-143 states the scale in. MOVED (QA re-check m-4; ruling R-7; SCENES c67724c): a full panel of its own BETWEEN THE THIRD AND THE FOURTH PRESS of the dial, i.e. before the unit is first shown at the last mark (S0-06.cap.5 and the strip value STRIP.fld.scale.1). The first draft put it after the last mark. The jury demo shows it too (SCENES B.4 since 72683e7; was "no micrometre page on the demo"), so «мкм» has its first use on every route. AS BUILT (ruled 2026-12-04, bio T-005 review): a full page with «Дараах» right after the third press, under the 1000× value line, then S0-06.cap.4 - accepted (the unit is first shown only at the fourth press) | F-143 | G-128* | PROV |
| S0-06.cap.1 | cap | Өсгөлтийн тохируулгыг дарж, дотогш ороорой.<br>Дарах бүрд зураг томорно. | 43 / 25 | Press the magnification dial and go inward. With every press the picture grows. | - | G-124, G-139 | final |
| S0-06.cap.2 | cap | Өсгөлт 10×<br>Зүрхний гадаргуу дээрх артери. | 10 / 30 | RETIRED 2026-12-05 (Update 01 round 2; never copied, not counted): the dial no longer has the 10× mark (SCENES U.6, C-2). Was: Magnification 10×. The artery on the surface of the heart. | F-156 | G-022, G-124 | retired |
| S0-06.cap.3 | cap | Өсгөлт 100×<br>Артерийн люмен. Өргөн нь 30 см болов. | 11 / 37 | RETIRED 2026-12-05 (Update 01 round 2; never copied, not counted): false for the 40× cutaway that is now the dial's first mark; replaced on every route by S0-06.cap.6 (section 32). Was: Magnification 100×. The lumen of the artery. It is now 30 cm wide. | F-156, F-029 | G-037 | retired |
| S0-06.cap.4 | cap | Өсгөлт 1000×<br>Улаан эс цэг шиг харагдана: микроскоп шиг. | 12 / 42 | Magnification 1000×. Red cells look like dots: as under the microscope. | F-156 | G-005, G-134 | final |
| S0-06.cap.5 | cap | Өсгөлт 20 000×<br>1 м=бодит 50 мкм. Цаг зогсов. | 14 / 29 | `btn: next` (ruling of 2026-12-04, bio T-005 review: the dial is at its last mark, so a "next" on this caption is the deliberate action that turns to S0-06.fbr.1). REWRITTEN line 2 (section 35, T-007 visual review): «1 м = бодит 50 мкм. Цаг зогссон.» was 32, over the 29 beside a button (J.10 ruling 9); «=» without spaces as in the strip (M-1), «зогсов» for «зогссон». Magnification 20 000×. 1 m = 50 micrometres in reality. Time stopped. The section 18 table now marks it `next` | F-143 | G-128* | PROV |
| S0-06.fbr.1 | fbr | Чиний харсан цэг бол энэ улаан эс. Өргөн нь<br>8 мкм орчим, энд 16 см орчим. | 43 / 29 | `btn: next` (shown as a caption, SCENES c67724c; line 2 within 33: the break moved and «Бодит» dropped - "here" carries the contrast; was 34 / 41). The dot you saw is this red cell. Its width is about 8 micrometres; here about 16 cm (F-144: 15.6 cm; "about" added, QA 3.2) | F-002, F-144 | G-005, G-128* | PROV |
| S0-06.fbr.2 | fbr | Чиний таамаглал: {P0}<br>Чиний харсан нь: жижиг тавгийн чинээ. | 17 + option / 37 | You predicted: ... You saw: the size of a small plate. | F-144 | - | final |
| S0-06.h1.1 | h1 | Тохируулга дээр чиглүүлээд дараарай. | 36 | Aim at the dial and press. | - | G-139 | final |

## 7. Scene 1 - Blood flow (first draft: "Flow in a healthy vessel"; see C1-01)

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| S1-01.cap.1 | cap | Цаг зогссон байна.<br>Цагийн тохируулгыг дарж, цусыг урсгаарай. | 18 / 41 | Time is stopped. Press the time dial and let the blood flow. | - | G-139 | final |
| S1-01.cap.2 | cap | Бодит хурд<br>Хананы дэргэд ч секундэд хэдэн зуун метр. | 10 (BIG) / 41 | CAPTION WITH A VALUE (UI-52, C.2a; QA re-check m-6): BIG line = the new time value, the same words as STRIP.fld.time.2; BODY: even near the wall: hundreds of metres per second. ("near the wall": F-149 gives hundreds of m/s near the wall, km/s mid-stream; QA 3.5). The first draft's "too fast for the eye" is dropped: the streak screen shows it. No caption button (the dial is the action) | F-149 | G-030 | final |
| S1-01.cap.3 | cap | {F}× удаан<br>Зүрх бодит хурдаар цохилсоор. | 12 (BIG) / 29 | BODY changed 2026-12-04 (T-006 step 1, text-fits, UI_RULES J.10 ruling 9: «Зүрх бодит хурдаараа цохилсоор.» measured 592.8 mm of 585.3 beside the built button): «хурдаараа» -> «хурдаар» (same meaning: "at real speed"); planned total 41. CAPTION WITH A VALUE (UI-52, C.2a; QA re-check m-6): BIG line = the new time value, the same words as STRIP.fld.time.3 (13 at «10 000»); BODY: the heart keeps beating at its real speed - the two-clocks statement; by the ruling on SQ-23 this caption, not a tag on the instrument, carries the words "real speed" (FACTS F-164 ruling 3). The factor in words, with «орчим» (F-151), is the strip note at the change, NOTE.note.23 (UI-52 (c)); the monitor note NOTE.note.25 follows it. "Follow a cell" is dropped (S1-02 asks the student to aim at a cell). BODY within 33, so it holds even if the optional second page S1-01.cap.4 is reached by a button here. Planned total 43 (was 81 of 80, QA re-check m-10) | F-151(label), F-152, F-164 | G-129* | PROV |
| S1-01.cap.4 | cap | Ийм удаан бол нэг цохилт {BEAT} минут болно. | 40 | At this slowness one heartbeat would take 71 minutes. (optional second page; the number follows `{F}`) | F-152 | G-045 | final |
| S1-01.h1.1 | h1 | Цагийн тохируулгыг дахин дараарай. | 34 | Press the time dial again. | - | G-139 | final |
| S1-02.cap.1 | cap | Нэг эс рүү чиглүүлээд дараарай:<br>таних багаж түүнийг зогсооно. | 31 / 29 | Aim at a cell and press: the scanner holds it still. | - | G-138* | PROV |
| S1-02.pan.1 | pan | Энэ юу вэ? | 10 | What is this? (the name question of every scan; never "which cell", ruling R-8) | - | - | final |
| S1-02.ans.1 | ans | Улаан эс | 8 | Red cell | - | G-005 | final |
| S1-02.ans.2 | ans | Цагаан эс | 9 | White cell | - | G-006 | final |
| S1-02.ans.3 | ans | Ялтас (тромбоцит) | 17 | Platelet (thrombocyte). FIRST USE on every route (ruling R-9; QA finding 3): this answer row is the first place any route shows the word (S1-02, and S1-03 on the jury demo, which reuses these answers); word answer 23 (C.2a budget 4). The bracket is shown on this answer label each time the name question is asked, and nowhere else | - | G-007 | final |
| S1-02.fbr.1 | fbr | Улаан эс: хүнхэр диск, бөөмгүй.<br>Хүчилтөрөгч зөөвөрлөдөг.<br>Ганцаараа бүдэг өнгөтэй, олуулаа улаан. | 31 / 24 / 39 | Red cell: a biconcave disc without a nucleus. It carries oxygen. Alone it is faintly coloured; many together are red. | F-001, F-010, F-008 | G-005, G-008, G-009, G-011 | final |
| S1-02.fbw.1 | fbw | Хэлбэрийг хараарай: хоёр талаасаа хонхор. | 41 | Look at its shape: dented on both sides. | F-001 | G-008 | final |
| S1-02.h1.1 | h1 | Дугуй диск хэлбэртэй эсийг сонгоорой. | 37 | Choose a cell shaped like a round disc. | F-001 | G-008 | final |
| S1-03.cap.1 | cap | Улаан эсээс хамаагүй жижгийг олоорой. | 37 | Find something much smaller than a red cell. | F-017 | G-005 | final |
| S1-03.fbr.1 | fbr | Ялтас: бөөмгүй, эсийн жижиг хэсэг.<br>Цус бүлэгнэхэд оролцдог. | 34 / 24 | Platelet: without a nucleus, a small piece of a cell. It takes part in clotting. (the textbook's own sentence, Bio IX p. 62; Ruling P. The bracket «(тромбоцит)» moved to the answer label S1-02.ans.3, which every route shows first) | F-158, F-100 | G-007, G-087 | final |
| S1-03.fbw.1 | fbw | Хэмжээг хараарай: улаан эсийн тал орчим. | 40 | Look at the size: about half of a red cell (F-017: "about half as wide as a red cell"; the first draft's "less than half" corrected, QA 3.2) | F-017, F-002 | G-005 | final |
| S1-03.h1.1 | h1 | Жижиг, зууван биеийг хайгаарай. | 31 | Look for a small, oval body. | F-017 | - | final |
| S1-04.cap.1 | cap | Нэг төрөл нь маш ховор. Олж чадах уу? | 37 | One kind is very rare. Can you find it? | F-015 | - | final |
| S1-04.h1.1 | h1 | Сум заасан зүгт бөөрөнхий эсийг хайгаарай. | 42 | Look for a round cell in the direction of the arrow. | F-020 | - | final |
| S1-04.fbr.1 | fbr | Цагаан эс: 700 орчим улаан эс тутамд 1.<br>Биеийг өвчин үүсгэгчээс хамгаалдаг. | 39 / 35 | White cell: 1 for about every 700 red cells ("about" of F-015 restored, QA 3.2). It defends the body against germs. | F-015, F-158 | G-006 | final |
| S1-04.fbw.1 | fbw | Хараарай: бөөрөнхий, гадаргуу нь барзгар. | 41 | Look: round, with a rough surface. | F-020, F-023 | G-038 | final |
| S1-05.cap.1 | cap | Гаднаас нь цагаан эсүүд адилхан харагдана.<br>Будах товчийг дарж, бөөмийг нь хараарай. | 42 / 40 | From outside, white cells look alike. Press the stain button and look at its nucleus. (Line 2 changed 2026-12-04, bio T-005 review: the target is drawn as a symbol (a dropper), so the caption must name the button and the action; the first line «Будагч бодис бөөмийг нь тод харуулдаг.» (38) said what a stain does but asked for no press. That a stain makes the nucleus visible is shown by the figure page and said by S1-05.fig.1 and S1-05.pan.1) | F-022 | G-006, G-009, G-135 | final |
| S1-05.btn.1 | btn | Будах | 5 | Stain. DRAWN AS A SYMBOL (a dropper with a drop), no word on the target (ruling of 2026-12-04): accepted because S1-05.cap.1 names it «Будах товч». The word stays as the target's accessible name and as the hint outline's referent | - | G-135 | final |
| S1-05.pan.1 | pan | Энэ бол будсан бэлдмэл дээрх эс.<br>Аль бөөм нь таарч байна вэ? | 32 / 27 | This is the cell as on a stained slide. Which nucleus matches? | F-022 | G-009, G-136 | final |
| S1-05.card.1 | card | Хэсэгтэй<br>бөөм | 8 / 4 | Lobed nucleus | F-022 | G-009 | final |
| S1-05.card.2 | card | Бөөрөнхий<br>бөөм | 9 / 4 | RETIRED 2026-12-04 (bio T-005 review; never copied to the build, not counted): Round nucleus. A round nucleus is the LYMPHOCYTE's; the monocyte's is indented / horseshoe-shaped (F-022), so matching a monocyte to this card taught a false fact. Replaced by S1-05.card.3 | F-022 | G-009 | retired |
| S1-05.card.3 | card | Бөөр хэлбэртэй<br>бөөм | 14 / 4 | Kidney-shaped nucleus (added 2026-12-04, replaces S1-05.card.2): the second card of S1-05, beside S1-05.card.1 (two cards: 17 a line, C.2a budget 5; card layout 2 + 2 = 4 of 5 lines). The answer for a MONOCYTE; drawn as a kidney / horseshoe outline, the same shape as the monocyte's stained picture. "Kidney-shaped" is the plain comparison for F-022's "indented or horseshoe-shaped"; it is not a textbook phrase read by anyone (no provisional glossary word, so St is final, but section 20 asks the teacher to read it). The old card's «Бөөрөнхий» ("round") is no longer on this page, so the two near-homographs «бөөр» / «бөөрөнхий» never meet | F-022 | G-009 | final |
| S1-05.fbr.1 | fbr | Энэ бол фагоцит: өвчин үүсгэгчийг<br>залгиж устгадаг цагаан эс.<br>Нэмэлт нэр: нейтрофил. | 33 / 26 / 22 | NEW TERM «фагоцит» (textbook term, Bio IX pp. 57, 61; G-012; mark added 2026-12-04, QA T-005 m-12: the build takes the bold term from this mark, not from a literal in the scene script). NEUTROPHIL only (ruling of 2026-12-04). This is a phagocyte: a white cell that swallows and destroys germs. Additional name: neutrophil (extension label, Q-32) | F-158, F-016 | G-012, G-013, G-015 | final |
| S1-05.fbr.2 | fbr | Энэ цагаан эс судаснаас гарвал<br>өвчин үүсгэгчийг залгиж устгадаг болно.<br>Нэмэлт нэр: моноцит. | 30 / 39 / 20 | MONOCYTE: the whole feedback page instead of S1-05.fbr.1 (changed 2026-12-04, bio T-005 review; was the third line «Нэмэлт нэр: моноцит.» under S1-05.fbr.1). When this white cell leaves the vessel, it swallows and destroys germs. Additional name: monocyte. Reason: the source read (OpenStax 18.4, re-read 2026-12-04) says monocytes "mature into macrophages that are phagocytic" after leaving the blood; it does not call the circulating monocyte a phagocyte. «макрофаг» is not named here (its first use is in Scene 2) | F-158 | G-013, G-016 | final |
| S1-05.fbw.1 | fbw | Бөөмийн хэлбэрийг дахин харьцуулаарай. | 38 | Compare the shape of the nucleus again. | F-022 | G-009 | final |
| S1-06.pan.1 | pan | Ялтас судасны аль хэсэгт байдаг вэ?<br>Таамаглаад нэг зургийг сонгоорой. | 35 / 33 | P1. In which part of the vessel are the platelets? Guess and choose one picture. | - | G-007 | final |
| S1-06.card.1 | card | Зөвхөн<br>хананд | 6 / 6 | Only at the wall | - | G-030 | final |
| S1-06.card.2 | card | Зөвхөн<br>голд | 6 / 4 | Only in the middle | - | - | final |
| S1-06.card.3 | card | Хаа сайгүй,<br>хананд олон | 11 / 11 | Everywhere, more at the wall | F-056 | G-057 | final |
| S1-06.cap.1 | cap | Ялтсыг харуулах товчийг дараарай. | 33 | Press the button that shows the platelets. | - | G-007 | final |
| S1-06.fbr.1 | fbr | Чиний таамаглал: {P1}<br>Ялтас хаа сайгүй бий,<br>хананы дэргэд арай олон. | 17 + option / 21 / 24 | You predicted: ... Platelets are everywhere, a little more near the wall. | F-056 | G-057 | final |
| S1-07.cap.1 | cap | Энд ихэнх улаан эсийг зураагүй. Бодит цусыг<br>харах бол товчийг бариарай. | 43 / 27 | `btn: tap` (the hold; UI_RULES C.2a rule 7: lines 2-3 within 33; the break moved, was 31 / 39). (FIXED step on every route, SCENES 70d339e.) Most red cells are not drawn here. To see real blood, hold the button. (No panel quotes N: it stands on the strip, STRIP.fld.thin.1) | F-148 | G-131 | final |
| S1-07.btn.1 | btn | Бодит цус | 9 | Real blood (the hold button; never "all cells"). DRAWN AS A SYMBOL (a block of packed red cells), no word on the target (ruling of 2026-12-04): accepted because S1-07.cap.1 names what it does («Бодит цусыг харах бол товчийг бариарай») and it is the only target in the read-out slot. The word stays as the accessible name | F-011 | G-131 | final |
| S1-07.cap.2 | cap | Цусны бараг тал нь улаан эс. Бодит цусанд<br>чи ердөө ийм л хол харна. | 41 / 25 | `btn: tap` (break moved, was 28 / 38). While held: almost half of your blood is red cells. In real blood you would see only this far. | F-013, F-011, F-147 | G-005 | final |
| S1-07.cap.3 | cap | Ганц улаан эс бүдэг өнгөтэй.<br>Олуулаа давхцахаар цус улаан. | 28 / 29 | `btn: next` (after the release; SCENES c67724c). After the release: one red cell alone is only faintly coloured. Blood is red where many of them overlap. (no hue is named) Line 2 changed 2026-12-04 (T-006 step 1, text-fits, UI_RULES J.10 ruling 9: «Тэрбумаараа давхцахаар цус улаан.» measured 632.8 mm of 585.3). A rewrap without a word change was possible, but "billions" was also loose science: along one line of sight a layer of about 20 cells (0.1 mm) already absorbs about 94 % of green light (F-008 recomputed: 0.88^22 = 0.06); billions are in the volume of a drop, not in the overlap. «Олуулаа» is the word of S1-02.fbr.1 («Ганцаараа бүдэг өнгөтэй, олуулаа улаан»), so the two lines now agree | F-008 | G-005 | final |
| S1-07.h1.1 | h1 | Товчийг 2 секунд бариарай. | 26 | Hold the button for 2 seconds. Changed 2026-12-04 (bio T-005 follow-up): the hint line of a `tap` caption stands beside the caption's button, about 29 since UI_RULES J.10 ruling 9 (was «Товчийг дараад 2 секунд бариарай.», 33); «дараад» ("press and") dropped. NOTE for the UI owner: as built, hint level 2 of S1-07 puts the 14-letter «Барихгүй дарах» (MENU.menu.16) into the caption's button place - about 23.5 degrees, leaving lines 2-3 only about 18 characters; that button needs a place of its own (bio T-005 follow-up m-16) | - | - | final |
| S1-08.pan.1 | pan | Цус хаана хамгийн хурдан урсдаг вэ? | 35 | P1x. Where does the blood flow fastest? | - | G-051 | final |
| S1-08.ans.1 | ans | Хананы дэргэд | 13 | Near the wall | - | G-030 | final |
| S1-08.ans.2 | ans | Судасны голд | 12 | In the middle of the vessel | - | - | final |
| S1-08.ans.3 | ans | Хаа сайгүй адилхан | 18 | The same everywhere | - | - | final |
| S1-08.cap.1 | cap | Тэмдэгт шугамыг суллаж, ажиглаарай. | 35 | NEW TERM «тэмдэгт шугам». Release the marker line and watch. | - | G-166* | PROV |
| S1-08.fbr.1 | fbr | Чиний таамаглал: {P1x}<br>Цус судасны голд хурдан,<br>хананы дэргэд удаан урсдаг. | 17 + option / 24 / 27 | You predicted: ... Blood flows fast in the middle of the vessel and slowly near the wall. | F-049 | G-054 | final |
| S1-09.pan.1 | pan | Цусанд улаан эс маш олон, ялтас хаа сайгүй,<br>харин цагаан эс {GAP}. | 43 / 17 + gap | Recap with a gap: In blood there are very many red cells, platelets are everywhere, but white cells are ... | F-015 | G-005, G-006, G-007 | final |
| S1-09.ans.1 | ans | ховор | 5 | rare (the right word) | F-015 | - | final |
| S1-09.ans.2 | ans | олон | 4 | many | - | - | final |
| S1-09.ans.3 | ans | байхгүй | 7 | absent | - | - | final |
| S1-09.fbw.1 | fbw | Хайхад хэр удсанаа санаарай. | 28 | Remember how long the search took. | - | - | final |
| S1-09.log.1 | log | Цус улаан эсээр дүүрэн.<br>Ялтас хаа сайгүй бий.<br>Цагаан эс ховор: 700 орчим улаан эсэд 1. | 23 / 21 / 40 | Takeaway of Scene 1: Blood is full of red cells. Platelets are everywhere. White cells are rare: 1 for about 700 red cells ("about" restored, QA 3.2). | F-013, F-056, F-015 | G-005, G-006, G-007 | final |

## 8. Calm pause 1

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| C1-01.ttl.1 | ttl | Амралт | 6 | Rest break | - | G-145* | PROV |
| C1-01.pan.1 | pan | Нүдээ амраагаарай.<br>Бодоорой: чи цусанд юу юу харсан бэ?<br>Олон жилд хана яаж өөрчлөгдөж болох вэ? | 18 / 36 / 39 | Rest your eyes. Think: what did you see in the blood? How could the wall change over many years? (button NAV.btn.3 after 45 s). Second pass, QA finding 8: the first draft said "this artery is healthy", which has no FACTS row and contradicts the story - we are inside the LAD of Bat's grandfather (Dorj's until Update 01; since then the artery has a known narrowing, F-187), and early deposits are common even at 15-19 (F-077). The new line retrieves Scene 1 and opens Scene 2 without a claim about the artery's state. SCENES C1-01 still quotes the old line (lesson-designer) | F-077 | G-030 | final |

## 9. Scene 2 - The build-up of many years

Strip while a dial step runs: value STRIP.fld.time.4 («Секундэд 20 сар», SCENES I.7 B), notes NOTE.note.7 and NOTE.note.12
in turn. In the close-up of S2-04 the strip follows the state of the cell (FACTS F-153 as amended): while it ROLLS the
time value is STRIP.fld.time.2 and the note NOTE.note.15, and the caption carries F-062's label (S2-04.cap.3); from the
moment it stops the time value is STRIP.fld.time.7 and the note NOTE.note.17. (First draft: three notes at once and a
two-line note, which the one-line note row of UI-52 cannot show; QA check 8.) The age read-out shows digits only (15,
25, 35, 45, 55, 65 since Update 01: design ages inside F-159, ending at Bat's grandfather's 65, F-183; was 15 to 52).

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| S2-01.cap.1 | cap | Батын өвөө 15 настай байхад чамтай чацуу,<br>бие нь зүгээр. Ханын дотрыг хараарай. | 41 / 37 | REWRITTEN 2026-12-05 (Update 01; was «Тэр 15 настай, чамтай чацуу. Бие нь зүгээр. / Тэмдэглэсэн ханын дотрыг хараарай.»): when Bat's grandfather was 15, your age, he felt fine. Look inside the wall. Reason: «Тэр 15 настай» would now be read as Bat, who is 15 himself; the age dial starts in the grandfather's youth (F-183). «Тэмдэглэсэн» ("marked") dropped for room: the marked part is outlined and the hint S2-01.h1.1 says «тэмдэглэсэн хэсэг» | F-077, F-159, F-183 | G-030, G-123 | final |
| S2-01.fbr.1 | fbr | Артерийн хана гурван давхраатай:<br>гадна, дунд, дотор давхраа. | 32 / 27 | The wall of an artery has three layers: outer, middle, inner. (revision of grade 8). Said while the cross-section MAP is outlined, at the map's own magnification (SCENES I.7 C): the wall window shows only the lining and the top of the inner layer | F-032 | G-031, G-032, G-033 | final |
| S2-01.fbr.2 | fbr | Дотор давхрааны эсийн доор аль хэдийн<br>хэдэн шар цэг байна: өөх. | 37 / 25 | NEW TERM «дотор давхрааны эс». Under the cells of the inner layer there are already a few yellow dots: fat. | F-035, F-077 | G-034, G-065 | final |
| S2-01.h1.1 | h1 | Ханын тэмдэглэсэн хэсэг рүү чиглүүлээрэй. | 41 | Aim at the marked part of the wall. | - | G-030 | final |
| S2-02.pan.1 | pan | Энэ ханад 30 жилд өөх хуримтлагдана.<br>Судасны люмен яаж өөрчлөгдөх вэ? | 36 / 32 | P2. Fat will build up in this wall over 30 years. How will the lumen of the vessel change? (30 years: design span of the story, inside the stage ages of F-159.) Line 1 shortened 2026-12-04 (was «...30 жилийн турш...», 43: overflowed the built panel by up to 2.6 mm with the real font, T-006 API notes); same meaning | F-078, F-159 | G-037, G-065 | final |
| S2-02.card.1 | card | Жигд<br>нарийсна | 4 / 8 | It narrows steadily | - | G-061 | final |
| S2-02.card.2 | card | Бараг<br>хэвээр | 5 / 6 | Almost the same (the picture shows the wall bulging outward) | F-085 | - | final |
| S2-02.card.3 | card | Өргөснө | 7 | It widens | - | - | final |
| S2-03.pan.1 | pan | Цусанд холестерин зөөвөрлөдөг<br>жижиг хэсгүүд бий. Тэд улаан эсээс<br>350 дахин жижиг. | 29 / 34 / 16 | NEW TERM «холестерин зөөвөрлөдөг жижиг хэсэг» (a page of its own before the task; the name LDL is not shown, ruling R-2). In blood there are small particles that carry cholesterol. They are 350 times smaller than a red cell. | F-071 | G-064, G-066 | final |
| S2-03.cap.1 | cap | Секундэд {MO} сар<br>Насны тохируулгыг дарж, 10 жил урагшлаарай. | 15 (BIG) / 43 | CAPTION WITH A VALUE (UI-52, C.2a; QA re-check m-6): BIG line = the new time value of the age clock, the same words as STRIP.fld.time.4 (one label for every run, SCENES I.7 B; or STRIP.fld.time.9 in whole years); BODY: press the age dial and go 10 years forward. The first draft's line "during the time-lapse the blood flow is hidden" is the strip note of the run, NOTE.note.7 (section 9), so the caption no longer repeats it (planned total 58; was 81 of 80, QA re-check m-10). («10» is the years of one dial step: the build must read it from the same constant as the sim, S1 B.4, or the string becomes a template - QA 3.1.) No caption button (the dial is the action) | F-153, F-159 | G-139 | final |
| S2-03.fig.1 | fig | Энд дотор давхраа бүтэн ч сул ажиллана.<br>Холестерины хэсэг эсээр дамжин үлдэнэ. | 39 / 38 | The two lines under the MECHANISM FIGURE page after the run (SCENES I.7 A and C: a still drawing of a few lining cells cut across at a higher magnification, with its foot): here the inner layer is unbroken but works weakly. The cholesterol particles pass through its cells and stay. (Replaces the captions S2-03.cap.2 and .cap.3 of the first draft; "in the wall" is shown by the drawing - line 2 with it was 44. Never "slip under", never "healthy lining".) | F-070, F-071 | G-033, G-066 | final |
| S2-03.fig.2 | fig | Шарх байх шаардлагагүй. | 23 | Second page of the same figure (one more "next"): no wound is needed. The figure layout holds two lines, so the third sentence of the mechanism gets its own page (lesson-designer: about 3 s more in S2-03) | F-070 | - | final |
| S2-03.cap.4 | cap | Ханан дотор шар зурвас үүслээ. Энэ нь<br>өөхний хуримтлал (товруу). | 37 / 26 | NEW TERM «өөхний хуримтлал (товруу)». A yellow streak has formed inside the wall. This is a fat deposit (plaque). CARRIES THE CAPTION'S BUTTON (QA re-check m-7): the last page of S2-03 ends with «Дараах» (SCENES S2-03 completes on `page == last`). Rewrapped 2026-12-04 (T-006 preflight, UI_RULES J.10 ruling 9: lines 2-3 beside the built button about 29; line 2 was 33): no word changed, «Энэ нь» moved to line 1, so the bold term stands whole on line 2 | F-077, F-078 | G-067 | final |
| S2-03.h1.1 | h1 | Насны тохируулгыг нэг удаа дараарай. | 36 | Press the age dial once. | - | G-139 | final |
| S2-04.cap.0 | cap | Энэ нь өөхний хуримтлал (товруу). | 33 | ROUTE VARIANT, jury demo only (ruling R-9; QA finding 3): the demo has no S2-03, so the first caption of S2-04 gives the plaque its first-use form before the cell rolls. Same sentence as S2-03.cap.4 (both «Энэ нь» since the QA re-check m-7; S2-03.cap.4 is wrapped differently since 2026-12-04, this one-line caption without a button is not) | F-077, F-078 | G-067 | final |
| S2-04.cap.3 | cap | Хулганад ажигласан; хүний титэм судсанд<br>хэзээ ч зураглаагүй. | 39 / 20 | Every route, WHILE THE CELL ROLLS: seen in mice; never filmed in a human coronary artery (the label F-062 requires). SCENES S2-04 puts the two labels of the rolling cell in the caption and on the strip; this one needs two lines, so it is the caption (it was NOTE.note.10, withdrawn) and the other is the note NOTE.note.15 | F-062 | G-026 | final |
| S2-04.pan.1 | pan | Хуримтлал дээр цагаан эс наалдлаа.<br>Чи энэ цагаан эс. Өөхийг цэвэрлээрэй. | 34 / 37 | Page 1, after the cell has stuck: a white cell has stuck on the deposit. You are this white cell. Clean up the fat. (line 1 was 45; the rolling has just been seen) | F-062, F-073 | G-006, G-059 | final |
| S2-04.btn.1 | btn | Дотогш орох | 11 | Go in | F-158 | G-060 | final |
| S2-04.cap.1 | cap | Өөхний дусал бүр рүү чиглүүлж, залгиарай. | 41 | Aim at each droplet of fat and swallow it. | F-073 | G-013, G-065 | final |
| S2-04.cap.2 | cap | Залгих бүрд шинэ өөх нэмэгдсээр байна. | 38 | With every swallow more fat has arrived. | F-074 | G-013 | final |
| S2-04.fbr.1 | fbr | Залгих энэ үйлийг фагоцитоз гэдэг.<br>Нэмэлт нэр: макрофаг. | 34 / 21 | This swallowing is called phagocytosis. Additional name: macrophage (extension label) | F-073, F-158 | G-013, G-017 | final |
| S2-04.btn.2 | btn | Ханаас гарах | 12 | Leave the wall | - | G-030 | final |
| S2-04.pan.2 | pan | Зөөж амжихаасаа илүү өөх ирсээр байна.<br>Эс энд үлдэж, бусад эсийг дуудна.<br>Хана улам зузаарна. | 38 / 33 / 19 | More fat keeps arriving than it can carry away. The cell stays here and calls other cells. The wall grows thicker. (never "cannot move", "trapped") | F-074 | G-065 | final |
| S2-04.fbr.2 | fbr | Энэ бол өөх залгисан цагаан эс. | 31 | This is a white cell that has swallowed fat. (the lesson's wording for the foam cell; no new word) | F-073 | G-018 | final |
| S2-04.h1.1 | h1 | Наалдсан цагаан эс рүү чиглүүлээд дараарай. | 43 | Aim at the white cell that has stuck and press. | - | G-059 | final |
| S2-05.cap.1 | cap | Насны тохируулгыг хоёр удаа дараарай. | 37 | RETIRED 2026-12-05 (Update 01 round 2; S2-05 is replaced by S2-11, whose captions are S2-11.cap.1 and .cap.4; never copied, not counted). Was: Press the age dial twice. | - | G-139 | retired |
| S2-05.cap.2 | cap | Ханан дотор зөөлөн өөхөн хэсэг томорно. | 39 | Mark 3: a soft fatty part grows inside the wall. | F-078, F-080 | G-072 | final |
| S2-05.cap.3 | cap | Түүнийг бүрхүүл хучлаа. Люменийг хараарай. | 42 | Mark 4. NEW TERM «бүрхүүл». A cap covers it. Look at the lumen. (never "firm"; the cap is never said or shown to thin) | F-079 | G-071*, G-037 | PROV |
| S2-05.cap.4 | cap | Бүрхүүл нь холбогч эдээс тогтоно. | 33 | The cap is made of connective tissue. (optional second line of the first use) | F-079 | G-071*, G-036 | PROV |
| S2-05.pan.1 | pan | Чиний таамаглал: {P2}<br>Люмен бараг өөрчлөгдөөгүй: хана гадагш<br>тэлсэн. Батын өвөөгийн бие зүгээр хэвээр. | 17 + option / 38 / 41 | You predicted: ... The lumen is almost unchanged: the wall has stretched outward. Bat's grandfather still feels well. (Update 01, 2026-12-05: «Доржийн» -> «Батын өвөөгийн»; a new page, so the grandfather is named through Bat) | F-085, F-065 | G-037, G-063 | final |
| S2-05.h1.1 | h1 | Насны тохируулгыг дахин дараарай. | 33 | Press the age dial again. | - | G-139 | final |
| S2-05.cap.5 | cap | Насны тохируулгыг нэг удаа дараарай. | 36 | RETIRED 2026-12-05 (Update 01 round 2; replaced on the demo by S2-11.cap.4; never copied, not counted). Was: ROUTE VARIANT, jury demo only (SCENES B.4: S2-05 starts at mark 3, one run to mark 4): press the age dial once. Replaces S2-05.cap.1 ("twice") on the demo; then S2-05.cap.3 and the figure page S2-05.pan.1 as on the main route. Same words as S2-03.h1.1 | - | G-139 | retired |
| S2-06.cap.1 | cap | Одоо люмен ч бас нарийслаа. | 27 | Now the lumen has narrowed too. | F-085 | G-037, G-061 | final |
| S2-06.pan.1 | pan | Аюул нь зөвхөн нарийслын хэмжээнд биш. | 38 | The danger is not only in how much it is narrowed. | F-092 | G-061 | final |
| S2-06.pan.2 | pan | Хуримтлал юунаас тогтох нь чухал:<br>нимгэн бүрхүүлийн доорх том, зөөлөн<br>өөхөн хэсэг. | 33 / 35 / 12 | What the deposit is made of matters: a big, soft fatty part under a thin cap. | F-092 | G-071*, G-072, G-073 | PROV |
| S2-06.cap.2 | cap | Энэ бүрхүүл 65 мкм-ээс нимгэн:<br>8 орчим улаан эсийн зузаан. | 30 / 27 | Inset (Update 01: the magnifier lens at the cap station of S2-11): this cap is thinner than 65 micrometres: the thickness of about 8 red cells. (a fact about this deposit at this age; nothing says it "became" thin). REWRITTEN line 2 (section 35): «...зузаантай.» (30) -> «...зузаан.» (27), because the build shows it with «Дараах» (mark `next`, 29 beside the button). CONDITION (T-007 visual review B3): shown only while the lens really shows the cap in section as a pale band beside a row of red cells (FACTS F-185 round 5) | F-086 | G-071*, G-128* | PROV |
| S2-07.ttl.1 | ttl | Эрсдэлт хүчин зүйл | 18 | RETIRED 2026-12-05 (Update 01 round 2: S2-07 leaves Scene 2, its run moves into S5-03 under S5-03.ttl.1; never copied, not counted). Was: Risk factors (the textbook term; "what raises the risk" would be «Эрсдэлийг юу нэмэгдүүлдэг вэ?», 29: over the title budget by 1) | F-130 | G-106 | retired |
| S2-07.pan.1 | pan | 15 настайд нь нэг зүйлийг өөрчилж,<br>цагийг дахин гүйлгээрэй. | 34 / 24 | RETIRED 2026-12-05 (Update 01 round 2: replaced by S5-03.pan.2, forward-looking for Bat; never copied, not counted). Was: Change one thing in his life at 15 and run the clock again. (15: design age, F-159) | F-131, F-159 | - | retired |
| S2-07.card.1 | card | Тамхи<br>татах | 5 / 5 | Smoking | F-130 | G-107 | final |
| S2-07.card.2 | card | Давс | 4 | Salt (the four-card label of G-116) | F-130 | G-116 | final |
| S2-07.card.3 | card | Дасгал | 6 | Exercise (the four-card label of G-114; «Дасгал хөдөлгөөн» has a word of 9 letters, over the 7 of four cards, C.2a budget 5 - as SCENES S2-07 says) | F-130 | G-114 | final |
| S2-07.card.4 | card | Удамшил | 7 | Heredity (drawn lock: cannot be switched) | F-132 | G-118 | final |
| S2-07.btn.1 | btn | Өнөөдөр хүртэл гүйлгэх | 22 | RETIRED 2026-12-05 (Update 01 round 2; never copied, not counted): in S5-03 the run is Bat's, who is 15 TODAY, so "run to today" would be false; replaced by S5-03.btn.1 «65 нас хүртэл гүйлгэх». Was: Run to today: the page turn of the card layout, ALONE in its button row (24, C.2a budget 3; card layout with a button row). With a partner the short form «Гүйлгэх» (7) | - | - | retired |
| S2-07.call.1 | call | Өвөөгийн зам | 12 | RETIRED 2026-12-05 (Update 01 round 2: replaced in S5-03 by S5-03.call.1 «Өөрчлөөгүй зам»; never copied, not counted). Was: Grandfather's path (Update 01, 2026-12-05; was «Доржийн зам»). One line on purpose: the build reads this row as one key (`src/ui/story-pages.js`), and «Батын өвөөгийн зам» (18) is over the callout's 17; the short «өвөө» is allowed because Scene 2 has already named him through Bat (S2-01.cap.1, S2-05.pan.1; GLOSSARY section 3 "afterwards in the same scene"). The «нь» of S2-07.pan.1 ("at his 15") now points to him. Sensitivity (FACTS Sensitivity note, Update 01): the two paths are directions, never "what grandfather did wrong" | - | - | retired |
| S2-07.call.2 | call | Өөр зам | 7 | Another path | - | - | final |
| S2-07.fig.1 | fig | Загвар: чиглэл нь бодит, хэмжээ нь жишээ.<br>Эрсдэлийг дунджаар өсгөж, бууруулна. | 41 / 36 | The two lines under the picture of page 2 (figure layout, C.2a: 2 BODY lines): model: the direction is real, the size is an illustration. They raise or lower the risk on average. Replaces S2-07.note.1 and .note.2 (withdrawn: three lines, one of 45). The fixed label of F-097 in its amended form; "nobody can calculate one person's deposit" is carried by "the size is an illustration" and said in full by the teacher guide | F-097(label), F-131 | G-133 | final |
| S2-07.pan.2 | pan | Удамшлыг өөрчилж болохгүй.<br>Гэр бүлийнхээ өвчнийг мэдэж, үзлэгт<br>хамрагдах шалтгаан энэ. | 26 / 35 / 23 | RETIRED 2026-12-05 (Update 01 round 2: S5-03.fbr.1 says it; never copied, not counted). Was: Heredity cannot be changed. That is a reason to know the illnesses in your family and to get checked. (no blame) | F-132 | G-118 | retired |
| S2-07.pan.3 | pan | Эрт үеийн өөрчлөлт эргэж багасаж болно,<br>хожуу үеийн хуримтлалыг удаашруулж болно. | 39 / 41 | Early changes can shrink again, and later deposits can be slowed. (optional closing line; the hopeful half of the message) | F-134 | G-067 | final |
| S2-07.h1.1 | h1 | Нэг картыг дарж, сольж үзээрэй. | 31 | RETIRED 2026-12-05 (Update 01 round 2, SCENES U.7; never copied, not counted). Was: Press a card and try switching it. | - | - | retired |
| S2-08.pan.1 | pan | Хуримтлал олон арван жил ханан дотор<br>томорч, люмен {GAP} нарийсдаг. | 36 / 25 + gap | Recap with a gap: the deposit grows inside the wall for decades, and the lumen narrows ... | F-085 | G-037, G-067 | final |
| S2-08.ans.1 | ans | хожуу | 5 | late (the right word) | F-085 | - | final |
| S2-08.ans.2 | ans | эрт | 3 | early | - | - | final |
| S2-08.ans.3 | ans | шууд | 4 | at once | - | - | final |
| S2-08.fbw.1 | fbw | Зүсэлтийн зураг дээрх люменийг санаарай. | 40 | Remember the lumen on the cross-section picture. | F-085 | G-037 | final |
| S2-08.log.1 | log | Өөхний хуримтлал олон арван жил ханан<br>дотор томордог. Люмен хожуу нарийсдаг.<br>Хүн юу ч мэдрэхгүй байж болно. | 37 / 38 / 30 | Takeaway of Scene 2: a fat deposit grows inside the wall for decades. The lumen narrows late. A person may feel nothing. | F-085, F-065 | G-067, G-037 | final |
| S2-09.pan.1 | pan | Хуримтлал хаана ихэвчлэн эхэлдэг вэ? | 36 | P2x (EXTRA). Where does a deposit usually start? Changed 2026-12-04 (was «...хамгийн амархан...», "most easily", 43: overflowed the built panel, T-006 API notes): "usually" is F-052's "mainly" and the word of the feedback S2-09.fbr.1 («Тэнд ихэвчлэн эхэлдэг.») | F-052 | G-067 | final |
| S2-09.ans.1 | ans | Шулуун хэсэгт | 13 | In a straight part | - | - | final |
| S2-09.ans.2 | ans | Салааны гадна ханад | 19 | At the outer wall of a branch | F-052 | G-039 | final |
| S2-09.ans.3 | ans | Салааны заагт | 13 | At the dividing edge of the branch | - | G-039 | final |
| S2-09.cap.1 | cap | Салаан дээр тэмдэгт шугамыг суллаарай. | 38 | Release the marker line at the branch. | - | G-166*, G-039 | PROV |
| S2-09.fbr.1 | fbr | Чиний таамаглал: {P2x}<br>Салааны гадна ханад урсгал удааширч,<br>чиглэлээ өөрчилдөг. Тэнд ихэвчлэн эхэлдэг. | 17 + option / 36 / 42 | You predicted: ... At the outer wall of a branch the flow slows and changes direction. That is where it usually starts. Changed 2026-12-04 (bio T-006 preflight): "That is where it starts" was absolute; F-052 says plaques sit MAINLY there (also on the inner wall of curves), so «ихэвчлэн» ("usually") is added and «байнга» dropped to keep the line within 43 (F-051: shear that changes direction) | F-051, F-052 | G-055 | final |
| S2-09.fig.1 | fig | Зураг: хүний титэм судсыг судалсны дагуу<br>зурсан; тооцоолол биш. | 40 / 22 | The two lines under the branch figure (was S2-09.note.1: a figure label, not a strip note, QA 5a). Label of the branch diagram (A-16; not "casts"): a drawing after studies of human coronary arteries; not a calculation. (the scope words "made transparent after death" are in the teacher guide) | F-052 | G-026 | final |
| S2-90.pan.1 | pan | 50 жилийн дараа: ханан дотор өөхний<br>хуримтлал (товруу) томорчээ. | 35 / 28 | Update 01 (2026-12-05): «37» -> «50» (15 to 65, Bat's grandfather, FACTS F-183; SCENES to adopt). Short-route bridge, page 1: 50 years later: inside the wall a fat deposit (plaque) has grown. Second pass (ruling R-9; QA finding 3): the short route has no S2-03, so this page gives the plaque its first-use form - otherwise the route met the word first in S4-04.fbr.1. (Until Update 01: 15 to 52 is 37, adopted by SCENES I.7) | F-078, F-159, F-183 | G-067, G-065 | final |
| S2-90.pan.2 | pan | Түүнийг нимгэн бүрхүүл хучжээ. | 30 | Page 2: a thin cap covers it - the cap's first use on the short route, on a page of its own (one new term per panel). A fact about this deposit at this age (F-086), never "it became thin" | F-079, F-086 | G-071*, G-073 | PROV |

Notes of the label strip that Scene 2 adds (same rules as section 5)

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| NOTE.note.12 | note | Ердийн нас; хүн бүрд хурдан, удаан өөр. | 39 | Beside the age read-out: typical ages; in each person it goes faster or slower. | F-159 | G-123 | final |
| NOTE.note.14 | note | Цэг бүр маш олон хэсгийг төлөөлнө. | 34 | Each dot stands for very many particles. (simplification 31; no number) | F-071 | G-066 | final |
| NOTE.note.15 | note | Өнхрөх хурдыг амьтны жижиг венээс авсан. | 40 | X-15, the note WHILE THE WHITE CELL ROLLS: rolling speed taken from small veins of animals (the label F-063 prescribes). The other label of the rolling cell is the caption S2-04.cap.3; the time value is STRIP.fld.time.2. (NOTE.note.16, "about real speed", is withdrawn: one note at a time, UI-52; FACTS F-153 as amended) | F-063(label) | G-023, G-058 | final |
| NOTE.note.17 | note | Товчилсон: биед хэдэн өдөр, долоо хоног. | 40 | X-17, from the moment the cell stops: shortened: in the body this takes several days, weeks (F-153: "days to weeks in all"). One line since the second pass (was 35 / 29) | F-153, F-076 | - | final |
| NOTE.note.27 | note | Ханаас сугалж ойртуулсан; өсгөлт ижил. | 38 | X-23 (ART_BIBLE, SCENES c67724c), the note WHILE THE LIFTED BLOCK is in view (S2-04 swallows, S2-05, S2-06): a piece lifted out of the wall and brought nearer; the magnification is the same. ART's working text "true size" is NOT translated as «бодит хэмжээ» (G-126 = life size, which would be false at 20 000×): it means the scene's own magnification. Added in the QA re-check pass | F-143 | G-030, G-124 | final |
| NOTE.call.6 | call | Ханаас сугалж,<br>ойртуулсан | 14 / 10 | X-23 callout on the lifted block: lifted out of the wall, brought nearer (two lines of at most 17, C.2a budget 6). Added in the QA re-check pass | - | G-030 | final |
| NOTE.note.18 | note | Өнгө солигдох нь химийн өөрчлөлтийн тэмдэг. | 43 | X-16: the colour change is a symbol for a chemical change (only if the particles change colour in the wall). The first draft's longer form (46) was over the plan of 44 | F-072 | - | final |

## 10. Scene 3 - From the rupture to the clot

Strip, one clock at a time (FACTS F-154 as amended): capture of the first platelets = value STRIP.fld.time.3 + note
NOTE.note.13; the tear = value STRIP.fld.time.8 «Загвар» + note NOTE.note.19; growth of the clot = value STRIP.fld.time.5
+ note NOTE.note.26 at the switch, then NOTE.note.7; the muscle clock = value STRIP.fld.time.6 + note NOTE.note.11. The
clock switches to the replay BEFORE the platelets change shape. From S3-05 to the end of S4-06 every calm panel (the
calm view, C2-01) carries CALM.pan.3 (SCENES I.7 D, ruling on SQ-24); the monitor note NOTE.note.25 is the note of S3-05
unless NOTE.note.7 is in force.

Route forms of Scene 3 (ruling R-9; SCENES B.4 and S3-06 "Skip"; updated to SCENES' fourth revision c67724c, I.8):
JURY DEMO (`route=demo`, and `route=demo5`, its shorter form without Scene 4 - about 6 minutes, no longer a 5-minute
promise, D-014) = S3-01 (the announcement page, which
also gives the clot its first use), S3-02, S3-03, S3-05 with its FIRST caption page S3-05.cap.2 only (`page == 1`;
S3-05.cap.0 is now a reserve row), then S3-06 in its two-page form - S3-06.pan.1 and the call question S3-06.pan.3 with
its answers and feedback; no P3b, no clock (the 20-minute caption never stands without the call sentence, so none of the
clock captions is shown). SKIP of S3-06 by the student = S3-06.pan.4, the clock's three captions on one page, beside the
heart-wall diagram in the read-out slot (not inside the panel). TEACHER SKIP of Scene 3 = S3-90.pan.1 and .pan.2.
DIAGRAM = S3-91.pan.1 to .pan.4, then S3-06 and S3-07.

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| S3-01.ttl.1 | ttl | Хагарлаас бүлэн хүртэл | 22 | RETIRED 2026-12-05 as the page title (Update 01 round 2, ruling L-5: the title of S3-01 is now STEP.ttl.3 «Алхам 3: Хагарал, бүлэн»; the same words live on as the menu row MENU.menu.7; never copied, not counted). Was: From the rupture to the clot (never "60 seconds", F-112: the title F-112 recommends). S3-01 is a FULL EXPLAIN PAGE (SCENES I.7): this title, the three BODY lines of S3-01.pan.1 and the button row S3-01.btn.1 + .btn.2 (8 + 12 = 20 of 22) | F-099, F-112(label) | G-074, G-086 | retired |
| S3-01.pan.1 | pan | Бүрхүүл хагарвал яах вэ? Эмч нар үүнээс<br>сэргийлэхийг хичээдэг. Загвараар үзье:<br>цусны бүлэн (тромб) үүснэ. Хэн ч өвдөхгүй. | 39 / 38 / 42 | REWRITTEN 2026-12-05 (Update 01, U-1: Scene 3 is a "what if", FACTS Simplification 44; was «Одоо бүрхүүл хагарч, цусны бүлэн / (тромб) үүснэ. Энэ бол загвар хөдөлгөөн. / Чиний өмнө хэн ч өвдөхгүй.»). NEW TERM «цусны бүлэн (тромб)» (still the clot's first use on every route that shows S3-01, ruling R-9). What if the cap cracks? Doctors try to prevent this. Let us look with a model: a blood clot (thrombus) forms. Nobody is in pain. Keeps the three duties of the old row (model, nobody in pain, the term) and adds the frame: conditional ("if it cracks"), and what doctors do about it (F-193) - not a forecast for Bat's grandfather, who is not named on this page. «Загвар» is G-133; the strip value «Загвар» of the tear follows | F-099, F-193 | G-071*, G-074, G-086, G-133, G-120, G-180 | PROV |
| S3-01.btn.1 | btn | Энд үзэх | 8 | Watch it here | - | - | final |
| S3-01.btn.2 | btn | Зургаар үзэх | 12 | Watch it as a diagram (the calm panel's button CALM.btn.1 is the short form «Зургаар», second pass) | - | - | final |
| S3-02.pan.1 | pan | Бүрхүүл хагарвал хагаралд хамгийн түрүүнд<br>юу наалдах вэ? | 41 / 14 | P3. If the cap cracks, what sticks to the crack first? ("what", never "which cell": Ruling P) | - | G-071*, G-074, G-059 | PROV |
| S3-02.card.1 | card | Улаан эс | 8 | Red cell | - | G-005 | final |
| S3-02.card.2 | card | Цагаан эс | 9 | White cell | - | G-006 | final |
| S3-02.card.3 | card | Ялтас | 5 | Platelet | - | G-007 | final |
| S3-03.cap.1 | cap | Цагийн тохируулгыг дарж, загвар<br>хөдөлгөөнийг эхлүүлээрэй. | 31 / 25 | Press the time dial and start the model animation. | - | G-139, G-133 | final |
| S3-03.cap.2 | cap | Бүрхүүл ирмэгээрээ хагарч, өөхөн хэсэг<br>цустай шүргэлцлээ. | 38 / 18 | The cap has cracked at its edge and the fatty part has met the blood. (a statement about this deposit; a general line says "usually at its edge") | F-099 | G-071*, G-072, G-074 | PROV |
| S3-03.cap.3 | cap | Наалдсан нэг ялтас руу чиглүүлээд дараарай. | 43 | Aim at one platelet that has stuck and press. | F-101 | G-007, G-059 | final |
| S3-03.fbr.1 | fbr | Идэвхжсэн ялтас: хэлбэрээ өөрчилж,<br>хананд зууралдлаа. | 34 / 18 | NEW TERM «идэвхжсэн ялтас». An activated platelet: it has changed shape and clings to the wall. (shown beside the smooth platelet of Scene 1) | F-018, F-101 | G-019* | PROV |
| S3-03.fbr.2 | fbr | Чиний таамаглал: {P3}<br>Ялтас хаа сайгүй, хананы дэргэд ч бий.<br>Тэд шарханд наалдахаар бүтсэн. | 17 + option / 38 / 30 | You predicted: ... Platelets are everywhere, also right at the wall. They are built to stick to a wound. (the wording F-059 prescribes; the CONTENT rests on the Confirmed rows F-056 - everywhere along the wall - and F-101 - they bind the exposed wound surface; F-059 itself is Disputed in its causal form and is not cited, QA finding 6) | F-056, F-101 | G-007 | final |
| S3-03.h1.1 | h1 | Цагийн тохируулгыг дахин дараарай. | 34 | Press the time dial again. (same string as S1-01.h1.1) | - | G-139 | final |
| S3-04.cap.1 | cap | Эхний бүлэн цайвар: ялтаснаас тогтсон. | 38 | DEEPEN. The first clot is pale: it is made of platelets. | F-107 | G-091 | final |
| S3-04.cap.2 | cap | Тохируулгыг дарж, хэдэн минут урагшлаарай. | 42 | Press the dial and go a few minutes forward. | F-103 | G-139 | final |
| S3-04.cap.3 | cap | Нэг утаслаг руу чиглүүлээд дараарай. | 36 | Aim at one thread and press. | - | G-089 | final |
| S3-04.fbr.1 | fbr | Фибриний утаслаг бүлэнг бэхэлнэ. Цусны нэг<br>уураг нарийн утаслаг болдог. | 42 / 28 | `btn: next` (shown as a caption, SCENES c67724c; break moved, was 32 / 38). NEW TERM «фибрин». Threads of fibrin fasten the clot. A protein of the blood turns into fine threads. | F-106, F-109 | G-089, G-086 | final |
| S3-05.cap.1 | cap | Тохируулгыг дахин дарж, урагшлаарай. | 36 | Press the dial again and go forward. | - | G-139 | final |
| S3-05.cap.0 | cap | Цусны бүлэн (тромб) люменийг бөглөлөө.<br>Улаан эсүүд торонд баригдсан. | 38 / 29 | RESERVE ROW, shown on no route since SCENES' fourth revision (c67724c: the demo now shows S3-01, which gives the clot its first use, and S3-05.cap.2 as its one caption page); kept, not withdrawn, in case the demo drops S3-01 again. Former use: ROUTE VARIANT, jury demo only (ruling R-9; QA finding 3), replacing S3-05.cap.2 so that the clot got its first-use form there: a blood clot (thrombus) has blocked the lumen. Red cells are caught in the net. CARRIES THE CAPTION'S BUTTON (QA re-check m-7): the demo has no second pages, so this one page ends with «Дараах» (SCENES S3-05 completes on a page turn) and line 2 holds 33 - the two sentences swapped and «утаслаг» dropped (the demo has no S3-04, where the threads are introduced; was 37 / 38) | F-107, F-108, F-113 | G-090, G-086, G-062 | final |
| S3-05.cap.2 | cap | Улаан эсүүд утаслаг торонд баригдлаа.<br>Люмен бөглөрлөө. | 37 / 16 | Red cells are caught in the net of threads. The lumen is blocked. (the heart attack is not named here). On the jury demo this is S3-05's only caption page (SCENES c67724c; the net was seen on the scan plate in S3-03). `btn: next` (dimmed until the quiet has passed) | F-107, F-108 | G-090, G-062, G-092 | final |
| S3-05.cap.3 | cap | Лабораторийн загварт 15 орчим минут;<br>өвчтөнд цагаас өдөр хүртэл. | 36 / 27 | Second page: about 15 minutes in a laboratory model; in a patient from hours up to days. Line 2 changed 2026-12-04 (T-006 preflight, UI_RULES J.10 ruling 9: beside the built button about 29; «өвчтөнд хэдэн цагаас хэдэн өдөр.» was 32); same meaning (F-104: the clot often builds up over hours or days). («15 орчим минут» is F-103's "about a quarter of an hour"; the measured 17 +/- 2.6 min lies within it - kept after QA 3.2) | F-103, F-104 | G-133, G-151 | final |
| S3-05.cap.4 | cap | Ийм бүлэн задарч, дахин үүсэж ч болно.<br>Батын өвөөгийн зүрх цохилсоор. | 38 / 30 | Update 01 (2026-12-05): line 2 was «Доржийн зүрх цохилсоор байна.» (29). Third page (page 2 of the two caption pages after the stage; SCENES completion `page == 2`): such a clot can also break up and form again. Bat's grandfather's heart keeps beating. (a sentence about the invented patient: no "usually" needed, F-164; the verb form «цохилсоор» without «байна» as S1-01.cap.3; the first mention of the grandfather in Scene 3, so named through Bat). Line 2 beside the caption's button: 30 against about 29 (UI_RULES J.10 ruling 9) - re-run `text-fits`; if it overflows: «Өвөөгийн зүрх цохилсоор.» (24), acceptable here only because the "what if" page S3-01 came first | F-104, F-164 | G-086 | final |
| S3-06.pan.1 | pan | Чи сонгодог зүрхний шигдээсийг (инфаркт)<br>харлаа: судлагдсан ихэнх тохиолдол ийм.<br>Ийм бүлэнгүйгээр ч шигдээс болж болно. | 40 / 39 / 38 | Part 1. NEW TERM «зүрхний шигдээс (инфаркт)». You have seen the classic heart attack (infarction): most cases that have been studied are like this. A heart attack can also happen without such a clot. (FN-52; said here once. Both sentences rest on the Confirmed rows F-113 and F-167; F-168, Unverifiable, is not cited - QA finding 6. On the jury demo this page is part 1 of the two-page form) | F-113, F-167 | G-079 | final |
| S3-06.pan.2 | pan | Бүлэнгийн цаадах зүрхний булчин<br>хүчилтөрөгчгүй боллоо. Тэр хэзээ үхжих вэ? | 31 / 42 | Part 2, P3b. The heart muscle beyond the clot has no oxygen. When does it die? Full form «зүрхний булчин» since the QA re-check m-8: the short route has no S0-04, so this is the first «булчин» there; after it the short form «булчин» is used (GLOSSARY G-042). Card layout: 2 lines above + 2 label lines = 4 of 5 | F-114 | G-042, G-011, G-080 | final |
| S3-06.card.1 | card | Тэр дороо,<br>бүгд | 10 / 4 | All of it, at once | - | - | final |
| S3-06.card.2 | card | Аажмаар,<br>олон цаг | 8 / 8 | Not at once: gradually, for many hours (the key; no minutes on a card - CONFIRMED against F-114, F-115) | F-114, F-115 | - | final |
| S3-06.card.3 | card | Хоногийн<br>дараа | 8 / 5 | Only after a day | - | - | final |
| S3-06.cap.1 | cap | Амьтны туршилтад булчин эхний 20 орчим<br>минутад сэргэх боломжтой байсан. | 38 / 32 | Part 3, mark 1: in animal experiments the muscle could still recover during about the first 20 minutes. (the only place the number stands; never without the next two captions) | F-114 | G-042 | final |
| S3-06.cap.2 | cap | Түүний дараа эсүүд үхжинэ: ханын дотор<br>талаас гадагш, цаг цагаар. | 38 / 26 | Mark 2: after that, cells die - from the inner side of the wall outward, hour after hour. | F-114, F-115 | G-080 | final |
| S3-06.cap.3 | cap | Үлдсэн хугацааг хэн ч мэдэхгүй. Эхлээд<br>түргэн тусламж дуудаарай. | 38 / 25 | Mark 3: nobody knows how much time is left. Call the ambulance first. Changed 2026-12-04 (review bio-2026-12-04-T-006-preview M-3): line 1 was «Энэ цаг хэзээ эхэлснийг мэдрэхгүй.» "you cannot feel when this clock started", which a student can read as "a heart attack is not felt" - against LIFE.pan.3 and S3-06.pan.3 (chest pain or pressure is the most common sign, F-135) and against the call message; the true point is that the time a person's muscle can wait is not known (animal figure, "varies in humans" on the strip, F-114). Line 2 and its button unchanged. Earlier history: changed 2026-12-04 (T-006 preflight, UI_RULES J.10 ruling 9: line 2 beside the built button about 29; it was 32): «хэн ч» dropped (the subject is the generic "you / one", which also covers the patient - Bat's grandfather since Update 01), «Эхлээд» moved to the end of line 1, so the glossary's call line «түргэн тусламж дуудаарай» (G-154) stands whole on line 2 and the sentence still says "first". (the call sentence in the glossary's action form G-154, instead of the first draft's «дуудлага хийнэ», QA 2c). CARRIES THE CAPTION'S BUTTON (QA re-check m-7): «Дараах» NAV.btn.1 leads to the P3b feedback page S3-06.fbr.1, so line 2 holds 33 - «Тиймээс» dropped (was 40); the call sentence keeps "first" | F-114, F-137 | G-154 | final |
| S3-06.fbr.1 | fbr | Чиний таамаглал: {P3b}<br>Амьтны туршилтад булчин шууд үхжээгүй.<br>Тиймээс эхлээд түргэн тусламж дуудаарай. | 17 + option / 38 / 40 | P3b "you predicted / you saw": You predicted: ... In animal experiments the muscle did not die at once. So call the ambulance first. Second pass, QA finding 1: the FACTS ruling on P3b requires that this feedback keeps "in animal experiments" and ENDS in the call sentence; it does both, and it is shown only after the three clock captions S3-06.cap.1 to .cap.3 (step order). The first draft's "so fast help saves muscle" (F-116) now stands in S3-06.fbw.1 and S4-06.fig.1. No minutes | F-114, F-137 | G-042, G-080, G-154 | final |
| S3-06.pan.4 | pan | Амьтны туршилтад зүрхний булчин 20 орчим<br>минутад сэргэх боломжтой, дараа нь үхжинэ.<br>Эхлээд түргэн тусламж дуудаарай. | 40 / 42 / 32 | QA re-check m-8: full form «зүрхний булчин» (a student who skips at part 1 on the short route meets «булчин» here first); «эхний» and «Тиймээс» dropped to make room (114 of the 120 planned). SKIP FORM of the clock part (SCENES S3-06 "Skip": the timeline at its last mark with its three captions on ONE page; QA check 8 found no string for it): in animal experiments the muscle could recover during about the first 20 minutes, then it dies. So call the ambulance first. A full panel (explain layout, 3 BODY lines) shown beside the heart-wall diagram, which stands in the read-out slot at its last mark (not inside the panel; SCENES c67724c), which shows "from the inside outward, over hours". Keeps both conditions of F-114: "in animal experiments" and the call sentence in the same panel | F-114, F-115, F-137 | G-042, G-080, G-154 | final |
| S3-06.pan.3 | pan | Батын өвөөгийн цээж өвдөж эсвэл дараад,<br>хүйтэн хөлс гарвал хажууд нь юу хийх вэ? | 39 / 40 | REWRITTEN 2026-12-05 (Update 01; was «Доржийн цээж өвдөж эсвэл дараад байна. / Хүйтэн хөлс гарлаа. Хажууд чи юу хийх вэ?»): if Bat's grandfather's chest hurt or felt pressed and a cold sweat came, what would you do beside him? Conditional, as the "what if" of S3-01 requires; "you" is implied by the question (the student, Bat's helper). Earlier gloss: Part 4, the call question: Dorj's chest hurts or feels pressed. A cold sweat has come. Beside him, what do you do? Second pass, QA finding 2: two BODY lines, as the question layout holds (C.2a; UI-34); "pain or pressure" kept (F-135: a mild pressure counts too); "in the middle of the chest" is on the LIFE pages. The two answers are SENTENCE answers (C.2a budget 4: 39) | F-135 | G-156*, G-078 | PROV |
| S3-06.ans.1 | ans | Түргэн тусламж дуудах: {EMERGENCY_NUMBER} | 26 with «103» | Call the ambulance: 103. A SENTENCE answer (C.2a budget 4: 39, plan 36; never mixed with word answers - S3-06.ans.2 is a sentence answer too); the action line of G-154 in the dictionary form; the number alone after the colon, read from the one string; 26 with «112» too | F-138, F-137 | G-152, G-153, G-154 | final |
| S3-06.ans.2 | ans | Амраад хүлээх | 13 | Rest and wait (sentence answer, as S3-06.ans.1) | - | - | final |
| S3-06.fbw.1 | fbw | Өвдөлт сул бол хүлээмээр санагдаж болно.<br>Эрт тусламж зүрхний илүү булчин аварна. | 40 / 39 | After "wait"; it REPLACES the two question lines (UI-82, C.2a), so it has two lines (QA finding 2): if the pain is mild, one may feel like waiting. Early help saves more heart muscle. (QA re-check m-8: on the jury demo, which has neither S0-04 nor P3b, this can be the first «булчин», so the full form; «Гэвч» dropped to make room.) No minutes; then the call is offered again. SCENES I.7 adopted this line's idea ("one may feel like waiting: the pain is sometimes mild"); "many people wait" has no FACTS row and is not said | F-135, F-116 | G-042 | final |
| S3-06.fbr.2 | fbr | Дуудлага хийлээ. Түргэн тусламж ирж явна. | 41 | The call is made. The ambulance is on its way. | F-137 | G-153 | final |
| S3-06.h1.1 | h1 | Цагийн тохируулгыг гурван удаа дараарай. | 40 | Press the clock dial three times. («Цагийн», the glossary form G-139; the first draft wrote «Цагны», QA finding 7) | - | G-139 | final |
| S3-07.pan.1 | pan | Хагаралд эхлээд {GAP} наалдаж, дараа нь<br>фибрин, улаан эс нэмэгдэн люменийг бөглөнө. | 34 + gap / 43 | Recap with a gap: first ... stick to the crack, then fibrin and red cells are added and block the lumen. | F-101, F-107 | G-074, G-089 | final |
| S3-07.ans.1 | ans | ялтас | 5 | platelets (the right word) | F-101 | G-007 | final |
| S3-07.ans.2 | ans | улаан эс | 8 | red cells | - | G-005 | final |
| S3-07.ans.3 | ans | цагаан эс | 9 | white cells | - | G-006 | final |
| S3-07.fbw.1 | fbw | Хагаралд наалдсан жижиг биеийг санаарай. | 40 | Remember the small body that stuck to the crack. | F-101 | G-074 | final |
| S3-07.log.1 | log | Хагаралд эхлээд ялтас, дараа нь фибрин,<br>улаан эс наалдана. Цус зогсоно.<br>Булчин олон цагийн турш үхжинэ. | 39 / 31 / 31 | Takeaway of Scene 3: first platelets, then fibrin and red cells stick to the crack. The blood stops. The muscle dies over many hours. | F-101, F-107, F-114 | G-007, G-089, G-080 | final |
| S3-07.btn.1 | btn | Нэмэлт | 6 | More | - | - | final |
| S3-07.pan.2 | pan | Шигдээс бүр хагарлаас эхэлдэггүй.<br>Задлан шинжилгээгээр 3 бүлэнгийн 1 орчим<br>хагаралгүй гадаргуугийн гэмтэлд үүссэн. | 33 / 40 / 39 | "More" page (optional): not every heart attack starts with a rupture. In autopsy studies about 1 clot in 3 formed on a surface injury without a rupture. Second pass: the scope word "autopsy" restored (FACTS: dropping it makes F-098 an unsupported statement; QA 3.6), "about" restored (QA 3.2), and the glossary wording of erosion «гадаргуугийн гэмтэл» (G-075) instead of «элэгдсэн давхраа» (QA finding 7). «задлан шинжилгээ» is a new provisional glossary row (G-169); the teacher guide prepares students who have lost a relative. Never "one heart attack in three" | F-098 | G-075, G-079, G-169* | PROV |
| S3-08.cap.1 | cap | Агшсан бүлэнд улаан эсүүд олон талт<br>хэлбэртэй болтол шахагджээ. | 35 / 27 | `btn: next` (SCENES c67724c; line 2 within 33, was 35: «болтлоо шахагдсан байжээ» became «болтол шахагджээ», the same reported past). EXTRA, OFF by default until the physician agrees. In contracted clots, red cells were found pressed into many-sided shapes. («Агшсан бүлэн», the glossary form G-093, instead of «Чангарсан», QA finding 7) | F-111 | G-093 | final |
| S3-08.note.1 | note | Хожим (хугацаа тодорхойгүй) | 27 | X-14: later (time not known); never "much later" | F-111 | - | final |
| S3-90.pan.1 | pan | Загварт цусны бүлэн (тромб) Батын өвөөгийн<br>артерийг бөглөв. Хэн нэгэн түргэн тусламж<br>дуудсан: {EMERGENCY_NUMBER} | 42 / 41 / 12 with «103» | REWRITTEN 2026-12-05 (Update 01; was «Цусны бүлэн (тромб) Доржийн артерийг / бөглөлөө. Хэн нэгэн түргэн тусламж / дуудсан: ...»). Teacher-skip bridge, page 1 (ROUTE VARIANT, ruling R-9; the clot's first-use form on this route): in the model a blood clot (thrombus) blocked Bat's grandfather's artery. Someone called the ambulance: 103. «Загварт» ("in the model") carries the "what if" frame on the route that skips S3-01 (FACTS Simplification 44). (the number last, after the colon, on its own line end; 12 with «112» too) | F-113, F-138, F-137 | G-086, G-022, G-153, G-133 | final |
| S3-90.pan.2 | pan | Загварт өвөөд зүрхний шигдээс (инфаркт)<br>болов. Ийм бүлэнгүйгээр ч шигдээс болдог.<br>Өвөө эмнэлэг рүү явж байна. | 39 / 41 / 28 | REWRITTEN 2026-12-05 (Update 01; was «Доржид зүрхний шигдээс (инфаркт) болов. / Шигдээс ийм бүлэнгүйгээр ч болж болно. / Дорж эмнэлэг рүү явж байна.»). Page 2 (ROUTE VARIANT): in the model grandfather has had a heart attack (infarction) - the first use of the term on this route, which never reaches S3-06. Heart attacks also happen without such a clot (F-113: said once on every route that names the heart attack; «болдог» "happens" instead of «болж болно» "can happen" for room - the same claim). Grandfather is on the way to hospital. He was named through Bat on page 1, so «өвөө» here; «Загварт» again because this page states the heart attack. Line 1 is a sentence about the invented patient, so "classic" is not needed there | F-113, F-167 | G-079, G-133 | final |
| S3-91.pan.1 | pan | Бүрхүүл ирмэгээрээ хагарлаа. | 28 | Diagram version, page 1: the cap cracked at its edge. | F-099 | G-071* | PROV |
| S3-91.pan.2 | pan | Ялтас наалдаж, цайвар бүлэн үүслээ. | 35 | Page 2: platelets stuck and a pale clot formed. | F-101, F-107 | G-007, G-091 | final |
| S3-91.pan.3 | pan | Фибрин, улаан эс нэмэгдэж, бүлэн улайлаа. | 41 | Page 3: fibrin and red cells were added and the clot turned red. | F-107, F-108 | G-089, G-092 | final |
| S3-91.pan.4 | pan | Люмен бөглөрч, цус зогслоо.<br>Батын өвөөгийн зүрх цохилсоор. | 27 / 30 | Update 01 (2026-12-05): line 2 was «Доржийн зүрх цохилсоор байна.»; now the same words as line 2 of S3-05.cap.4 (the diagram route's first mention of the grandfather, so named through Bat). Page 4: the lumen is blocked and the blood has stopped. Bat's grandfather's heart keeps beating. (Line 2 added after SCENES I.7 D, ruling on SQ-21: on this page the monitor stays LIVE, its flow bar falls while the needle beats on; same words as line 2 of S3-05.cap.4; a sentence about the invented patient, F-164) | F-113, F-164 | G-062 | final |

Notes of the label strip that Scene 3 adds

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| NOTE.note.13 | note | Ялтас хоорондын хүлээлтийг хассан. | 34 | With STRIP.fld.time.3 during the capture of the first platelets: waiting between platelets cut out. | F-154 | G-007 | final |
| NOTE.note.19 | note | Бүрхүүл хэр хурдан хагардгийг мэдэхгүй. | 39 | X-22, during the tear: how fast a cap cracks is not known. The words "model animation" are the time VALUE STRIP.fld.time.8 «Загвар» in the same moment. One line since the second pass (was 38 / 31) | F-099, F-154 | G-071* | PROV |
| NOTE.note.20 | note | Барьдаг уургийг шугамаар томруулж зурсан. | 41 | X-18: the catching protein is drawn enlarged, as a line (the real one is far too thin to see: "enlarged" says it). One line; «шугам» instead of «утас», which is the guide wire's short form (QA 9.1) | F-101 | G-125 | final |
| NOTE.note.21 | note | Хэмжилтийн хооронд бүлэнг бид зурсан. | 37 | Between the measurements we drew the clot (the size of the clot between the measured points of F-103 is drawn by us). One line (was 35 / 20) | F-103 | G-086 | final |

## 11. Calm pause 2

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| C2-01.pan.1 | pan | Түргэн тусламж ирж явна. Нүдээ амраагаарай.<br>Цус яагаад зогссоныг өөртөө хэлээрэй. | 43 / 37 | The ambulance is on its way. Rest your eyes. Tell yourself why the blood stopped. Title C1-01.ttl.1; below these two lines ALWAYS CALM.pan.3 (SCENES I.7 D: every calm panel from S3-05 to S4-06), which makes four BODY lines - allowed for the calm panel from the blockage on and in C2-01 (decided default, QA re-check m-5; UI_RULES records it). Shortened from three lines for that reason ("in one sentence" dropped) | - | G-153 | final |
| C2-01.pan.2 | pan | Дараа нь артерийг бүхэлд нь, эмч нарын<br>хардгаар харна: өсгөлт өөр болно. | 38 / 33 | RETIRED 2026-12-05 (Update 01 round 2: no change of magnification in the room; replaced by C2-01.pan.3; never copied, not counted). Was: Next you will see the whole artery, as doctors see it: the magnification will be different. | F-155 | G-022, G-124 | retired |

## 12. Scene 4 - Tube, balloon, stent

UPDATE 01 ROUND 2 (2026-12-05; D-024 item 3, FACTS F-155 as amended) - SUPERSEDES the 100× values below wherever the
model is meant: the Scene 4 model is the cutaway of the model room at its own M (40×). While it is the exhibit in view:
STRIP.fld.mag «{MMAG}×», STRIP.fld.scale.8 «1 м={MM} мм», STRIP.fld.time.7 «Товчилсон»; thinning: no value (the cutaway
has none, SCENES U.4); the note is the cutaway's NOTE.note.30 and NOTE.note.35 in turn if its enlarged cells are drawn,
NOTE.note.8 only if they are hidden (never NOTE.note.8 over drawn cells). The S4-01 picture, the S4-09 figure and the
heart-wall rules below are unchanged; S4-06 at the two hearts follows section 32 (STRIP.fld.time.10 on page 2).
Earlier text: Strip for the whole scene: values STRIP.fld.mag with «100», STRIP.fld.scale.3, STRIP.fld.time.7 («Товчилсон»: never "real
time"), STRIP.fld.thin.3 («—»); standing note NOTE.note.8, taking turns with the monitor note NOTE.note.25 (the note of
S4-06, UI-52); the picture of the coronary arteries carries STRIP.fld.scale.5 - bio T-006 preflight (2026-12-04): only
if it is really drawn at true size; otherwise it is a picture at its own magnification (UI-31: FOOT.fld.mag and
FOOT.fld.scale.2 in «мм»; S4-01.pan.1's BIG line). Every calm panel until the end of S4-06 carries CALM.pan.3.
ONE EXHIBIT AT A TIME (ruling R-4 of review bio-2026-12-04-T-006-scenes45, 2026-12-04; the build shows the picture and
the 100× model in turn under a world fade, never side by side): row 1 of the strip follows the exhibit in view. Picture
alone (S4-01 to S4-03 up to the wire's arrival, S4-06): STRIP.fld.mag «{PMAG}×» + STRIP.fld.scale.7 «1 м={CM} см»
(as built «4×», «1 м=25 см»), note NOTE.note.8 (true at 4× too); NOTE.note.28 is NOT shown then, because nothing at
another magnification than the strip's is in view. Model in view (S4-03.fbr.1 to S4-05, S4-07, S4-08): «100×» +
STRIP.fld.scale.3, note NOTE.note.8. A figure page at another magnification (S4-07 stented section, S4-09 strut at
1000×): its FOOT and NOTE.note.28 while it is shown - never NOTE.note.8 over the S4-09 figure, which DRAWS red cells.
The heart-wall diagram of S4-06 is a schematic with no magnification: no FOOT, no NOTE.note.28 (S4-06's note is
NOTE.note.25). The cut model carries NOTE.call.1 «Зүсэж, / өнгө нэмсэн» whenever it is in view (X-09; ruling R-5),
the picture NOTE.call.8 whenever it is in view. Routes without S4-01 and C2-01 (short route, jury demo) hear the new magnification in S4-04.cap.0.

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| S4-01.pan.1 | pan | Өсгөлт {PMAG}× орчим<br>Шинэ өсгөлт: эс, ялтас энд харагдахгүй.<br>Энэ бол титэм судасны зураг:<br>эмч нар судсыг ингэж хардаг. | 14 + value (BIG) / 39 / 28 / 28 | NEW TERM «титэм судасны зураг» (a page of its own before the task). BIG LINE CHANGED 2026-12-04 (bio T-006 preflight, blocker P-1): was «Бодит хэмжээ» ("life size"). A heart drawn at life size (12 cm, F-177) on the screen at 1.75 m is about 4 degrees across - far too small for the targets of S4-01 and the two forks of S4-03 (RU-11: 3 x 3 degrees, 1 degree apart) - so the screen picture will be drawn larger, and «Бодит хэмжээ» would then be the false label of B-2 again. The BIG line now states the screen picture's own magnification, computed by the build as for every picture (UI-31: drawn size over real size, two significant figures, «орчим»; with «4»: 16); the picture carries its FOOT (FOOT.fld.mag, FOOT.fld.scale in «мм»). If the build does draw the heart at true size, the old line «Бодит хэмжээ» (STRIP.fld.scale.5) returns. Earlier gloss: QA re-check m-6 (UI-52 holds): line 1 is the new scale value as a BIG line, the same words as STRIP.fld.scale.5 (life size: the picture of the coronary arteries, F-155); it stands in the place of the explain layout's title (BIG 3.9 degrees instead of TITLE 3.12: 18.3 of 21.7 degrees with three BODY lines and the button row - the UI owner confirms). Then: a new magnification: cells and platelets cannot be seen here (the group with platelets written out, QA 7.2). This is the picture of the coronary arteries: this is how doctors see the vessels. (never «рентген») | F-155 | G-126, G-102, G-124 | final |
| S4-01.cap.1 | cap | Цус хаана зогссон бэ? Тэр газрыг сонгоорой. | 43 | Where has the blood stopped? Choose that place. | F-113 | G-062 | final |
| S4-01.fbw.1 | fbw | Тэнд цус урсаж байна. Дахин хайгаарай. | 38 | The blood is flowing there. Look again. | - | - | final |
| S4-01.fbr.1 | fbr | Энд. Зүүн өмнөд уруудах салаа бөглөрчээ. | 40 | Here. The left anterior descending branch is blocked. | F-027 | G-028, G-062 | final |
| S4-01.h1.1 | h1 | Гэнэт төгссөн судсыг хайгаарай. | 31 | Look for the vessel that ends suddenly. | - | G-021 | final |
| S4-02.pan.1 | pan | Эмч урт, нарийн уян гуурсыг судсаар<br>дамжуулан зүрх рүү хүргэнэ. | 35 / 27 | DEEPEN. NEW TERM «уян гуурс». The doctor brings a long, thin flexible tube through a vessel to the heart. | F-122 | G-096 | final |
| S4-02.pan.2 | pan | Уян гуурс биед хаанаас орох вэ? | 31 | P4a. Where does the flexible tube enter the body? («Уян гуурс» in full: G-096 has no short form, QA finding 7) | - | G-096 | final |
| S4-02.card.1 | card | Цээж | 4 | Chest | - | - | final |
| S4-02.card.2 | card | Хүзүү | 5 | Neck | - | - | final |
| S4-02.card.3 | card | Бугуй | 5 | Wrist | F-122 | G-105 | final |
| S4-02.fbr.1 | fbr | Чиний таамаглал: {P4a}<br>Ихэвчлэн бугуйн артериар: судасны<br>цохилтоо тоолдог газраар. | 17 + option / 33 / 25 | You predicted: ... Usually through the artery at the wrist: the place where you count your pulse. ("usually" is required) | F-122, F-160 | G-029, G-046 | final |
| S4-03.pan.1 | pan | Эмч судсаар чиглүүлэгч утас явуулна.<br>Тэр мм-ийн гуравны нэг орчим зузаан. | 36 / 36 | MAIN. NEW TERM «чиглүүлэгч утас» (a page of its own). The doctor sends a guide wire through the vessel. It is about a third of a millimetre thick. Second pass: the tube is no longer named here - on the route where the pace keeper drops S4-02 (DEEPEN) this page would otherwise show «гуурс» without its first use and a second new term on one panel (QA findings 3 and 7) | F-125, F-122 | G-097 | final |
| S4-03.cap.1 | cap | Утсыг бөглөрөл рүү түлхээрэй.<br>Салаа бүрд замаа сонгоорой. | 29 / 27 | Push the wire to the blockage. At every branch choose your way. Line 2 changed 2026-12-04 (T-006 preflight, UI_RULES J.10 ruling 9: `tap` caption, line 2 beside the button about 29; was 31): «бүр дээр» -> «бүрд», same meaning | F-160 | G-097, G-062, G-039 | final |
| S4-03.btn.1 | btn | Урагшлуулах | 11 | Advance (hold) | - | - | final |
| S4-03.call.1 | call | Зам нь ихэвчлэн<br>бугуйгаас | 15 / 9 | On the body outline: the route is usually from the wrist. «ихэвчлэн» ("usually") is required in every such line (F-122; QA 7.1); two lines of at most 17 (C.2a budget 6) | F-122, F-160 | G-105 | final |
| S4-03.fbw.1 | fbw | Энэ бол баруун титэм судас. Утас буцлаа. | 40 | This is the right coronary artery. The wire has come back. | F-027 | G-026 | final |
| S4-03.fbw.2 | fbw | Энэ бол тойрох салаа. Утас буцлаа. | 34 | This is the circumflex branch. The wire has come back. | F-027 | G-039 | final |
| S4-03.fbr.1 | fbr | Утас бөглөрөлд хүрч, бүлэнг нэвтэллээ. | 38 | The wire has reached the blockage and passed through the clot. | F-123 | G-086, G-062 | final |
| S4-03.h1.1 | h1 | Товч барихад утас урагшилна. | 28 | While you hold the button the wire moves forward. (The hint line of a `btn: tap` caption: «дараад» dropped, was 38; 2026-12-04, UI_RULES J.10 ruling 9 - about 29 beside the built button: «Товчийг» -> «Товч», an unmarked object, was 31) | - | G-097 | final |
| S4-04.cap.0 | cap | Өсгөлт {MMAG}×<br>Чиглүүлэгч утас тавигдсан. | 14 (BIG, with the literal placeholder; 9 with «40») / 26 | BIG LINE CHANGED 2026-12-05 (Update 01 round 2, D-024 item 3, FACTS F-155 as amended): Scene 4's model is the cutaway at its own M (40×), so the value is the template of the cutaway, never a typed «100×». Earlier: BODY changed 2026-12-04 (T-006 preflight, UI_RULES J.10 ruling 9: the one BODY line beside the built button about 29; «Чиглүүлэгч утас бүлэнг нэвтэлжээ.» was 33): "The guide wire has been placed" - SCENES B.4's own wording ("names the wire already in place"); the picture shows the wire through the clot and S4-04.fbr.1 names the clot. Earlier gloss: ROUTE VARIANT, ONLY on routes without S4-01 and S4-03 (short route, jury demo; ruling R-9). CAPTION WITH A VALUE (UI-52, C.2a; QA re-check m-6): BIG line = the new magnification, the same form as the dial captions of S0-06 (STRIP.fld.mag «100×», F-155); BODY: the guide wire has passed through the clot (first use of the term there). These routes have neither S4-01 nor the calm pause C2-01 that announce the scale change (SCENES B.4: "names the wire already in place and the new magnification"): the BIG line now does it; "cells and platelets cannot be seen here" is the Scene 4 standing note NOTE.note.8, so the caption no longer repeats it. CARRIES THE CAPTION'S BUTTON (m-7): «Дараах» to the balloon page S4-04.pan.1, so the BODY line holds 33 (was 39 / 39) | F-155, F-125 | G-124, G-097, G-086 | final |
| S4-04.pan.1 | pan | Утсан дээр эвхсэн баллон байна.<br>Баллон бол хийлэхэд тэлдэг жижиг уут. | 31 / 37 | NEW TERM «баллон». On the wire there is a folded balloon. A balloon is a small bag that widens when it is pumped up. | F-123 | G-098 | final |
| S4-04.cap.1 | cap | Баллоныг тэмдэглэсэн зурвас хүртэл<br>хийлээрэй. Товчийг бариарай. | 34 / 28 | `btn: tap` (line 2 within 33: «дараад» dropped, was 35). Pump the balloon up to the marked band. Hold the button. (the band carries no number) | F-123 | G-098 | final |
| S4-04.btn.1 | btn | Хийлэх | 6 | Inflate (hold) | - | - | final |
| S4-04.cap.2 | cap | Энэ хэдэн секундэд артери бүрэн хаагдана. | 41 | While held: for these seconds the artery is completely closed. | F-123 | G-022 | final |
| S4-04.btn.2 | btn | Суллах | 6 | Deflate | - | - | final |
| S4-04.cap.3 | cap | Бодит баллоныг ихэвчлэн 15-30 секунд<br>хийлдэг. Энд товчилсон. | 36 / 23 | After "deflate", once: a real balloon is usually pumped up for 15-30 seconds. Here it is shortened. Changed 2026-12-04 (T-006 preflight): line 2 beside the built button about 29 (UI_RULES J.10 ruling 9; was 32), and «ихэвчлэн» ("usually") added - F-123 says "most operators inflate for 15-30 seconds", not every balloon | F-123, F-155 | G-098 | final |
| S4-04.fbr.1 | fbr | Бүлэн, хуримтлал хоёр хананд шахагдлаа. | 39 | The clot and the deposit have both been pressed against the wall. (not removed) | F-123 | G-086, G-067 | final |
| S4-04.h1.1 | h1 | Зүүг зурваст барьж байгаарай. | 29 | Keep the needle in the band. (Hint line of a `btn: tap` caption: within 33, was 37 «Зүү зурваст хүрмэгц тэнд нь бариарай.») | - | - | final |
| S4-05.pan.1 | pan | Одоо стент (тэлэгч): баллон дээр суулгасан<br>торон хоолой. Тэр судсанд үлдэнэ. | 42 / 33 | NEW TERM «стент (тэлэгч)» (never «судас тэлэгч»). Now the stent: a mesh tube mounted on a balloon. It stays in the vessel. | F-123, F-161 | G-099 | final |
| S4-05.cap.1 | cap | Стент хананд тултал баллоныг хийлээрэй. | 39 | Pump up the balloon until the stent rests against the wall. | F-123 | G-099, G-098 | final |
| S4-05.cap.2 | cap | Баллоныг агаарын даралтаас 10-16 орчим<br>дахин их даралтаар хийлдэг. | 38 / 27 | `btn: tap` (the stent's balloon is a hold; line 2 within 33: «эргэн тойрны» dropped and the break moved, was 39 / 39 - "air pressure" is the pressure of the air around us). The balloon is pumped up to about 10-16 times the air pressure ("about" of F-123 restored, QA 3.2). (the only pressure statement of the lesson: a multiple, no unit; FACTS F-123 approves it for this step. Drop the row if the physician objects to the range) | F-123 | G-098 | final |
| S4-05.btn.1 | btn | Татаж авах | 10 | Withdraw | - | - | final |
| S4-05.fbr.1 | fbr | Стент үлдэж, люменийг нээлттэй барина. | 38 | The stent stays and holds the lumen open. («стент тавих» is the name of the action: G-100, teacher guide) | F-123 | G-099, G-037 | final |
| S4-06.cap.0 | cap | Эмч зураг дээр харагддаг шингэн шахна.<br>Товчийг дарж, цусны замыг хараарай. | 38 / 35 | The doctor injects a liquid that shows up on the picture. Press the button and watch the path of the blood. SCENES I.7 A item 5: the contrast agent is DESCRIBED, not named (Scene 4 already brings four new terms on the core route); «тодосгогч бодис» (G-168) stays in the teacher guide. No new term on this caption | F-127 | G-051 | final |
| S4-06.btn.1 | btn | Урсгалыг харуулах | 17 | Show the flow (control-slot button; SCENES I.7: "the button reads 'show the flow'"; alone in its row, 24) | - | - | final |
| S4-06.cap.1 | cap | Цус судасны үзүүрт дахин хүрлээ. | 32 | Blood reaches the tip of the vessel again. (the second half of FN-41, flow in the small vessels, is NOT said) | F-127 | G-021 | final |
| S4-06.pan.1 | pan | Үхжсэн зүрхний булчин дахин бүтдэггүй.<br>Хожим тэнд сорви үүснэ. Сорви булчин биш. | 38 / 41 | NEW TERM «сорви». PAGE 2 of S4-06 (second pass): the same diagram with these two lines (figure layout, C.2a: 2 BODY lines): dead heart muscle is not rebuilt (full form «зүрхний булчин» since the QA re-check m-8: on the short route with the teacher's skip of Scene 3 this is the first «булчин» of the route). Later a scar forms there. A scar is not muscle. ("is not rebuilt", never "does not grow back"; "later", no duration.) Page 1 is the diagram with its fixed label S4-06.fig.1, which must stand wherever the drawn size can differ (G-07) - also on the jury demo, which shows page 1 only; "saved muscle" is the legend entry NOTE.call.4. The first draft put both texts on one page (five lines); this adds one page turn (lesson-designer). The scar's legend entry S4-06.call.1 (and NOTE.call.5) is shown on page 2 only, so the term appears first where it is explained (QA re-check m-4) | F-128, F-116 | G-081*, G-042, G-080 | PROV |
| S4-06.fig.1 | fig | Жишээ зураг: аврагдах хэсэг хүн бүрд өөр.<br>Дунджаар эрт тусламж илүүг аварна. | 41 / 34 | PAGE 1 of S4-06: the two lines under the diagram (was S4-06.note.1: a figure label, not a strip note, QA 5a). Fixed small line on the diagram: illustration: the part that is saved differs from person to person. On average, earlier help saves more. QA re-check m-8: «булчин» replaced by «хэсэг» ("part"; the legend entry «Аварсан» marks it), because page 1 is the jury demo's only page and there no full form «зүрхний булчин» comes first. The meaning of the F-116 / G-07 label is unchanged | F-116 | - | final |
| S4-06.call.1 | call | Сорви (хожим) | 13 | Legend entry: scar (later); the other entries are NOTE.call.2 to .4. Sentence case (QA re-check m-3). Shown on PAGE 2 of S4-06 only, together with S4-06.pan.1, which introduces the word (QA re-check m-4): page 1 - also the jury demo's only page - draws no scar and has no scar entry. NOTE.call.5 is the register (X-11) short form of the same entry and is never shown beside it | F-128 | G-081* | PROV |
| S4-06.pan.2 | pan | Энэ түүхэнд судас бүрэн нээгдэв.<br>Бодит амьдралд үргэлж тийм байдаггүй. | 32 / 37 | Closing page: in this story the artery opened completely. In real life it does not always. (no sentence says that a stent always restores the flow). REWRITTEN line 1 (section 35, T-007 visual review m-9): «Энэ түүхэнд эмчилгээ бүрэн үр дүнтэй болов.» ("the treatment worked completely") now stands right after the scar of state (d) on the page before: "completely" beside a scar that never contracts again can be read as "the heart is as good as new", or the scar as a failure of the treatment. What was complete is the reopening of the artery (F-127); the dead part stays a scar (F-192) | F-127, F-192 | G-021 | PROV |
| S4-07.pan.1 | pan | Люмен нээгдлээ. Хуримтлал алга болсон уу? | 41 | P4b. The lumen is open. Is the deposit gone? | - | G-037, G-067 | final |
| S4-07.ans.1 | ans | Тийм, авч хаясан | 16 | Yes, it was taken out | - | - | final |
| S4-07.ans.2 | ans | Үгүй, хананд хэвээр байна | 25 | No, it is still in the wall. The three answers of P4b are SENTENCE answers (C.2a budget 4: 39; never mixed with word answers) | F-123 | G-030 | final |
| S4-07.ans.3 | ans | Уусаж алга болсон | 17 | It dissolved | - | - | final |
| S4-07.btn.1 | btn | Харах | 5 | Look | - | - | final |
| S4-07.pan.2 | pan | Чиний таамаглал: {P4b}<br>Бүлэн, хуримтлал хананд шахагдаж үлдсэн.<br>Стент зөвхөн энэ нэг газрыг нээдэг. | 17 + option / 40 / 35 | Page 1, the P4b "you predicted / you saw" page: You predicted: ... Clot and deposit were pressed against the wall and remain. The stent opens only this one place. QA re-check m-2: written as every other feedback row (the template's words as line 1 of a 3-line string), so the page has 3 BODY lines, not 4; «Үгүй.» dropped. Line 1 with the longest option «Үгүй, хананд хэвээр байна»: 42 | F-123 | G-067, G-099 | final |
| S4-07.pan.3 | pan | Судасны өвчин хэвээр үлдэнэ: Батын өвөөд<br>одооноос эм, судасны арчилгаа хэрэгтэй.<br>Одоо юу үүнийг удаашруулж болох вэ? | 40 / 39 / 35 | REWRITTEN 2026-12-05 (Update 01; was «Судасны өвчин нь хэвээр үлдэнэ: Доржид / одооноос эм, судасны арчилгаа хэрэгтэй. / 30 жилийн өмнө юу үүнийг удаашруулах байв?»). Page 2: the disease of his vessels remains: from now on Bat's grandfather needs medicines and care for his vessels. What can slow it down now? The question now looks FORWARD (FACTS Sensitivity note, Update 01): asked about a classmate's grandfather, "what could have slowed it 30 years ago" is easily heard as blame; the forward question is the mission's (F-193) and is answered in Scene 5 with Bat's advice; "later plaques can be slowed" is F-134 (no "at any age"). «нь» dropped for room. (no drug named; never "cured", never "healthy again"; "care for his arteries", not "a changed way of life") | F-123, F-091, F-134, F-193 | G-021, G-182 | final |
| S4-08.pan.1 | pan | Баллон, стент хоёр люменийг нээдэг ч<br>хуримтлалыг {GAP}. | 36 / 13 + gap | Recap with a gap: the balloon and the stent open the lumen, but they ... the deposit. | F-123 | G-098, G-099 | final |
| S4-08.ans.1 | ans | арилгадаггүй | 12 | do not remove (the right word) | F-123 | - | final |
| S4-08.ans.2 | ans | арилгадаг | 9 | remove | - | - | final |
| S4-08.ans.3 | ans | уусгадаг | 8 | dissolve | - | - | final |
| S4-08.fbw.1 | fbw | Стентийн ард юу байсныг санаарай. | 33 | Remember what was behind the stent. | F-123 | G-099 | final |
| S4-08.log.1 | log | Баллон, стент люменийг энэ нэг газарт<br>нээдэг. Хуримтлал, өвчин хэвээр үлдэнэ.<br>Үхжсэн булчин дахин бүтдэггүй. | 37 / 39 / 30 | Takeaway of Scene 4: balloon and stent open the lumen at this one place. The deposit and the disease remain. Dead muscle is not rebuilt. | F-123, F-128 | G-098, G-099, G-067 | final |
| S4-09.pan.1 | pan | Ойроос харъя: стентийн торны нэг саваа<br>8-10 улаан эсийн зузаантай. | 38 / 27 | EXTRA. CHANGED 2026-12-04 (review bio-2026-12-04-T-006-scenes45 m-9): let us look closely: one bar (strut) of the stent's mesh is as thick as 8-10 red cells. Was «Эсийн өсгөлт рүү түр буцъя: ...» "back to the cell magnification for a moment": the built figure is at «1 000× орчим» (its FOOT), while "the cell magnification" the student came back FROM was 20 000× (Scenes 1-3) - "back to" named a magnification the picture does not have. The figure draws 10 red cells of 7.8 um face-on beside a 75 um strut (F-124: 60-81 um = 8-10 red-cell widths). Earlier: «Эсийн өсгөлт рүү түр буцъя: стентийн торны / нэг саваа 8-10 улаан эсийн зузаантай.» (42 / 37). «торны саваа» instead of «утас», which is the guide wire's short form (QA 9.1; teacher: is «саваа» the right word for a strut?) | F-124 | G-099, G-005, G-124 | final |
| S4-09.btn.1 | btn | Ойртуулах | 9 | Look closer (close with NAV.btn.2) | - | - | final |

## 13. Scene 5 - Conclusion

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| S5-01.pan.1 | pan | Түүхийг дарааллаар нь өрөөрэй. | 30 | RETIRED 2026-12-05 (Update 01 round 2: S5-01 is replaced by S5-05, section 32; the six S5-01 rows are never copied and not counted). Was: Put the story in order. | - | - | retired |
| S5-01.card.1 | card | Ханан<br>дахь<br>өөх | 5 / 4 / 3 | RETIRED (as S5-01.pan.1). Was: Fat inside the wall | F-078 | G-065 | retired |
| S5-01.card.2 | card | Нимгэн<br>бүрхүүл | 6 / 7 | RETIRED (as S5-01.pan.1). Was: Thin cap (over a soft part) | F-086 | G-071* | retired |
| S5-01.card.3 | card | Хагарал | 7 | RETIRED (as S5-01.pan.1). Was: Rupture (with platelets) | F-099 | G-074 | retired |
| S5-01.card.4 | card | Бүлэн | 5 | RETIRED (as S5-01.pan.1). Was: Clot (blocking the lumen) | F-107 | G-086 | retired |
| S5-01.fbw.1 | fbw | Хүрээлсэн хоёр картыг сольж үзээрэй. | 36 | RETIRED (as S5-01.pan.1). Was: Try swapping the two outlined cards. | - | - | retired |
| S5-02.pan.1 | pan | 50 настай хүний цээж өвдөж эсвэл дараад,<br>хүйтэн хөлс гарлаа. Чи эхлээд юу хийх вэ? | 40 / 41 | A 50-year-old's chest hurts or feels pressed, and a cold sweat has come. What do you do first? Second pass, QA finding 2: two BODY lines, as the question layout holds (C.2a; SCENES asks for "one line of text", which cannot hold the case). "Another person" is said by the age (Bat's grandfather is 65 since Update 01, F-183; Dorj was 52); 50 is a design value. The answers are SENTENCE answers (39) | F-135, F-159 | G-156*, G-078 | PROV |
| S5-02.ans.1 | ans | Түргэн тусламж дуудах: {EMERGENCY_NUMBER} | 26 with «103» | Call the ambulance: 103 (same string as S3-06.ans.1; the three answers of S5-02 are SENTENCE answers, C.2a budget 4: 39) | F-137, F-138 | G-152, G-153, G-154 | final |
| S5-02.ans.2 | ans | Ус өгөөд амраах | 15 | Give water and let them rest | - | - | final |
| S5-02.ans.3 | ans | Өнгөрөх эсэхийг хүлээх | 22 | Wait and see if it passes (no duration in the option) | - | - | final |
| S5-02.fbr.1 | fbr | Өнгөрөх болов уу гэж бүү хүлээгээрэй.<br>Тэр даруй түргэн тусламж дуудаарай: {EMERGENCY_NUMBER} | 37 / 39 with «103» | THE LIFE MESSAGE, after any choice: do not wait to see if it passes. Call the ambulance at once: 103. It REPLACES the two question lines (UI-82, C.2a), so it has two lines (QA finding 2; the first draft put the number on a third line); the number stands last, alone after the colon (R-6); 39 with «112» too. No "do not drive there yourself" (F-137) | F-137, F-138 | G-153, G-154, G-152 | final |
| LIFE.ttl.1 | ttl | Шигдээсийн шинж тэмдэг | 22 | Optional "more" pages: signs of a heart attack | F-135 | G-079 | final |
| LIFE.pan.1 | pan | Цээжээр өвдөх, эсвэл дараад, шахаад<br>байх мэт мэдрэмж.<br>Өвдөлт гар, мөр, эрүү, нуруу руу дамжих. | 35 / 17 / 40 | Page 1: pain in the chest, or a feeling of pressing or squeezing. Pain spreading to arm, shoulder, jaw or back. | F-135, F-174 | G-156* | PROV |
| LIFE.pan.2 | pan | Амьсгаадах, хүйтэн хөлс гарах,<br>дотор муухайрах.<br>Хүн бүрд бүх шинж илэрдэггүй. | 30 / 16 / 29 | Page 2: short of breath, cold sweat, feeling sick. Not everyone has all of the signs. | F-135 | G-156* | PROV |
| LIFE.pan.3 | pan | Зарим хүн цээжээр өвдөлгүй шигдээс болдог:<br>эмэгтэйчүүд арай олонтой. Гэхдээ хэнд ч<br>цээжээр өвдөх, дарах нь хамгийн түгээмэл. | 42 / 39 / 41 | Page 3: some people have a heart attack without chest pain: women somewhat more often. But in everyone chest pain or pressure is the most common. Line 1 changed 2026-12-04 (was «цээжний өвдөлтгүй», 43: overflowed the built panel, T-006 API notes): the verb form of G-078 «цээжээр өвдөх» in its "without" form «цээжээр өвдөлгүй», the same verb as line 3. If `audit:text-fits` still fails it: «Зарим хүнд шигдээс цээж өвдөлгүй болдог:» (40). The Mongolian biology teacher reads the form (section 20) | F-135, F-136 | G-156*, G-078 | PROV |
| S5-03.pan.1 | pan | Хүн алийг нь өөрчилж чадахгүй вэ? | 33 | REDESIGNED (SCENES I.7 A item 2; P5 retired): which of these can a person NOT change? A question with a key, not a prediction: the first draft's "most common among adults in Mongolia" had no answer key (F-140 is teacher-guide only, F-141 Unverifiable). Card layout with three cards (11 a line) | F-130, F-132 | - | final |
| S5-03.card.1 | card | Тамхи<br>татах | 5 / 5 | Smoking (a habit, F-130) | F-130 | G-107 | final |
| S5-03.card.2 | card | Давсны<br>хэрэглээ их | 6 / 11 | Much salt (the glossary form «давсны хэрэглээ», G-116; three-card label) | F-130, F-133 | G-116 | final |
| S5-03.card.3 | card | Удамшил | 7 | Heredity: THE KEY (F-130: hereditary factors are among the conditions people do not choose; F-132). Carries the drawn lock of S2-07 | F-130, F-132 | G-118 | final |
| S5-03.fbr.1 | fbr | Удамшлыг өөрчилж болохгүй.<br>Нөгөө хоёр нь өөрчилж болох зуршил.<br>Гэр бүлээ мэдэх нь үзлэгт орох шалтгаан. | 26 / 35 / 40 | After ANY choice (no right / wrong sound beyond the usual press feedback; it replaces the question line): heredity cannot be changed. The other two are habits that can be changed. Knowing your family is a reason to get checked. Blame-free: habits, never faults; the heredity line points to a check-up (as S2-07.pan.2). Card layout: 3 lines + 2 label lines = 5 (C.2a) | F-130, F-131, F-132 | G-118 | final |
| S5-04.ttl.1 | ttl | Чиний тэмдэглэл | 15 | Your log ("medic's" is not translated) | - | G-158* | PROV |
| S5-04.pan.1 | pan | Таамаглал бол таамаг: эрдэмтэд ч өөрийнхөө<br>таамаглалыг ингэж шалгадаг. | 42 / 27 | Predictions are guesses: scientists check theirs in the same way. | - | G-142 | final |
| S5-04.call.1 | call | Хадгалсан<br>өгүүлбэр | 9 / 8 | Page 1 label: sentences saved (two lines of at most 17, C.2a budget 6) | - | - | final |
| S5-04.call.2 | call | Таамаглал | 9 | Page 1 label: predictions | - | G-142 | final |
| S5-04.call.3 | call | Ялган таньсан<br>зүйл | 13 / 4 | Page 1 label: things identified (not "cells": Ruling P); the glossary verb «ялган таних» (G-137, QA 2c) | - | G-137 | final |
| S5-04.tmpl.1 | tmpl | Тэмдэглэлийн код: {LOG_CODE} | 25 | Log code: 123 456 (the glossary form «тэмдэглэлийн код», G-158, QA 2c; the six digits at BIG size, C.2a budget 13) | - | G-158* | PROV |
| S5-04.pan.2 | pan | Виртуал шилээ аажуухан тайлаарай. | 33 | Take off the headset slowly. (finish panel; button NAV.btn.4) | - | G-161* | PROV |

## 14. The log: "what we simplified" (FN-51; optional pages of S5-04, one thought per page)

Every simplification below was also labelled where it was in view. Title on each page: LOG.ttl.1.

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| LOG.ttl.1 | ttl | Бид юуг хялбарчилсан бэ? | 24 | What did we simplify? | - | - | final |
| LOG.simp.1 | log | Улаан эс: чиний ойр {N} тутмын 1-ийг,<br>цаашлах тусам бүр цөөнийг зурсан. | 37 / 33 | Red cells: near you 1 of every N was drawn, farther away fewer still. (ruling R-3) | F-148 | G-131, G-005 | final |
| LOG.simp.2 | log | Манан нь зураагүй эс, ялтсыг төлөөлнө.<br>Бодит цусанд 10-40 см л цааш харагдана. | 38 / 39 | The haze stands for the cells and platelets not drawn (the group written out, QA 7.2; F-148 thins platelets too). In real blood one sees only 10-40 cm ahead. | F-011, F-147, F-148 | - | final |
| LOG.simp.3 | log | Цагийг {F} орчим дахин удаашруулсан,<br>заримыг хурдасгаж, хүлээлтийг хассан. | 38 / 37 | Time was slowed about F times, some parts were sped up, and waiting was cut out. (line 2 was 44) | F-151(label), F-153, F-154 | G-129*, G-130* | PROV |
| LOG.simp.4 | log | Эмчилгээний алхмуудыг товчилсон:<br>бодит баллон 15-30 секунд хийлээтэй байдаг. | 32 / 43 | The steps of the treatment were shortened: a real balloon stays pumped up for 15-30 seconds. | F-123, F-155 | G-098 | final |
| LOG.simp.5 | log | Холестерины хэсэг, фибриний утаслагийг<br>томруулав. Цэг бүр маш олныг төлөөлнө. | 38 / 38 | Cholesterol particles and fibrin threads were drawn enlarged. Each dot stands for very many. | F-071, F-109 | G-066, G-089, G-125 | final |
| LOG.simp.6 | log | Өөр өөр өсгөлт ашигласан.<br>Артерид гэрэлгүй: гэрлийг бид нэмсэн. | 25 / 37 | Different magnifications were used (changed 2026-12-04, bio T-006 preflight: "two" was false - the dial of Scene 0, 20 000×, the 100× model and the screen picture of Scene 4 each have their own). There is no light inside an artery: we added the light. | F-143, F-155 | G-124, G-022 | final |
| LOG.simp.7 | log | Өнгийг ялгахад зориулж нэмсэн.<br>Зарим хэмжээг зураач ойролцоолж авсан. | 30 / 38 | Colours were added to tell things apart. Some sizes were estimated by the artist. (X-12; both are the labels the two Unverifiable rows allow. Line 2 also covers the authored length of the deposit in Scene 3's form (c), extended along the vessel to the seat's station: FACTS F-084 as amended in the QA re-check pass) | F-025(label), F-084(label) | - | final |
| LOG.simp.8 | log | Урсгал энгийн дүрмээр: голд хурдан,<br>хананд удаан. Бүрэн тооцоолол биш. | 35 / 34 | The flow followed a simple rule: fast in the middle, slow at the wall. Not a full calculation. (simplification 32) | F-049 | G-054 | final |
| LOG.simp.9 | log | Цагаан эс хайхад нэгийг ойр өнгөрүүлсэн.<br>Харьцаа хэвээр: 700 орчим улаан эсэд 1. | 40 / 39 | While you searched for a white cell we let one pass near you. The ratio stayed: 1 for about 700 red cells. (simplification 30; "about" restored, QA 3.2) | F-015 | G-006 | final |
| LOG.simp.10 | log | Зүрхний цохилтыг бодит хурдаар сонсгосон.<br>Шатнаас бусад үед нэг жигд. Шигдээсийн<br>үед зүрх ихэвчлэн цохилсоор байдаг. | 41 / 38 / 35 | CHANGED 2026-12-05 (Update 01 round 2, FN-U-S2; FACTS F-164 ruling 1 and Simplification 26 as amended): the heartbeat was played at real speed; except on the stairs, at one steady rate. During a heart attack the heart usually goes on beating. («Шатнаас бусад үед» "at times other than the stairs": teacher question 31.) Earlier text «Зүрхний цохилтыг бодит хурдаар, нэг жигд / сонсгосон. Шигдээсийн үед зүрх ихэвчлэн / цохилсоор байдаг.» became false when "stairs" raised the rate. Earlier gloss: The heartbeat was played at real speed and at one steady rate. During a heart attack the heart usually goes on beating. ("usually" is required; SQ-23: this page and S1-01.cap.3 carry "real speed") | F-164, F-152 | G-045, G-079 | final |
| LOG.simp.11 | log | Хүн артери дотор суугаад чагнаж чадахгүй.<br>Энд байгаа бүх дууг компьютер үүсгэсэн;<br>нэгийг нь ч биеэс бичиж аваагүй. | 41 / 39 / 32 | No person can sit inside an artery and listen. Every sound here was made by the computer; none was recorded from a body. (F-166 as corrected by R10) | F-166 | G-022 | final |
| LOG.simp.12 | log | Шигдээс ийм бүлэнгүйгээр ч болж болно.<br>Энэ түүхэнд эмчилгээ бүрэн үр дүнтэй болов;<br>бодит амьдралд үргэлж тийм байдаггүй. | 38 / 43 / 37 | What the story leaves out: a heart attack can also happen without such a clot. In this story the treatment works completely; in real life it does not always. | F-113, F-127 | G-079, G-086 | final |
| LOG.simp.13 | log | Бат, түүний өвөө хоёр зохиомол хүмүүс.<br>Түүх нь ердийн, гэхдээ бодит биш.<br>Хагарлын хэсэг нь «хэрэв» гэсэн загвар. | 38 / 33 / 39 | REWRITTEN 2026-12-05 (Update 01; was «Дорж бол зохиомол хүн. Түүний түүх / ердийн боловч бодит биш.»): Bat and his grandfather are invented people. The story is typical, but not real. The part with the crack is a "what if" model. (FACTS Simplifications 25 and 44; angle quotation marks as UI-37 allows) | - | G-133, G-180 | final |
| LOG.simp.14 | log | Орхисон зүйлс: хананы лугшилт,<br>эмчилгээний хүндрэл гэх мэт. | 30 / 28 | Left out (X-13): the pulsing of the wall, complications of treatment, and more. Second pass: "the drug on the stent" moved to the teacher guide - the jury demo has no stent step, so this page would have named the stent with no first use (QA finding 3; ruling R-9) | F-152, F-123 | - | final |
| LOG.simp.15 | log | Зарим зүйлийг хүний титэм судсанд биш,<br>хоолой, хулгана, амьтны венд ажигласан.<br>Зүрхний булчингийн цагийг амьтанд хэмжсэн. | 38 / 39 / 42 | Measured elsewhere (added, QA finding 9): some things were observed not in a human coronary artery but in tubes, in mice, in animal veins. The heart-muscle clock was measured in animals (full form since the QA re-check m-8: the log pages can be opened on the jury demo, where no full form comes first). Covers the strip notes and labels NOTE.note.3 (tubes), S2-04.cap.3 (mice; was NOTE.note.10), NOTE.note.15 (animal veins) and NOTE.note.11 (animal experiments) | F-056, F-062, F-063(label), F-114 | G-026, G-023 | final |
| LOG.simp.16 | log | Бүрхүүл хэр хурдан хагардгийг мэдэхгүй.<br>Хэмжилтийн хооронд бүлэнг бид зурсан. | 39 / 37 | Not known, drawn by us (added, QA finding 9): how fast a cap cracks is not known. Between the measurements we drew the clot. Covers NOTE.note.19 and NOTE.note.21 | F-099, F-154, F-103 | G-071*, G-086 | PROV |
| LOG.simp.17 | log | Барьдаг уургийг шугамаар томруулж зурсан.<br>Өнгө солигдох нь химийн өөрчлөлтийн тэмдэг. | 41 / 43 | Drawn as symbols (added, QA finding 9): the catching protein is drawn enlarged, as a line. A colour change is a symbol for a chemical change. Covers NOTE.note.20 and NOTE.note.18 (the second line only if that colour change is used in Scene 2) | F-101, F-072 | G-125 | final |
| LOG.simp.18 | log | Ханын хэсгийг сугалж, ойртуулж үзүүлсэн.<br>Өсгөлт ижил: хэмжээг нь өөрчлөөгүй. | 40 / 35 | Brought nearer (X-23; added in the QA re-check pass): a piece of the wall was lifted out and shown nearer. Same magnification: its size was not changed. Covers NOTE.note.27 and NOTE.call.6 (FACTS Simplification 35) | F-143 | G-030, G-124 | final |

## 15. Additions to sections 3 and 5 (rulings on SQ-23 and SQ-24; science review labels)

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| CALM.pan.3 | pan | Дэлгэц түр зогссон.<br>Батын өвөөгийн зүрх цохилсоор байна. | 19 / 36 | Update 01 (2026-12-05): line 2 was «Доржийн зүрх цохилсоор байна.» (29); the gloss's "Dorj" reads "Bat's grandfather". SQ-24, as SCENES I.7 D rules it: ALWAYS on every calm panel from S3-05 to the end of S4-06 - the calm view (below CALM.pan.1's two lines) and the calm pause C2-01 (below C2-01.pan.1); the 4 text lines this makes are the decided default of the QA re-check m-5 - not only if a pilot shows a misreading: the monitor is paused. Dorj's heart goes on beating. Not in the diagram route S3-91, whose monitor stays LIVE (page 4 says line 2 itself). The monitor is drawn with a pause mark and a frozen, dimmed needle (UI-44's word; "trace" withdrawn, F-164 3b); a flat line is drawn nowhere | F-164 | - | final |
| TAG.tag.3 | tag | Урсгалыг хараахан хэмжээгүй | 27 | RETIRED (consistency review C-8): never copied to the build. Was a reserve (instruments carry no words): flow not measured yet - the state of the flow indicator between the first balloon and the contrast run; drawn as an empty, dashed bar, never as zero | F-127 | G-051 | retired |
| S1-05.fig.1 | fig | Бэлдмэл дээр эс хавтгайрч, будагдсан.<br>Урсаж буй цусанд арай жижиг, будаггүй. | 37 / 38 | X-06, the two lines under the stain FIGURE page of S1-05 (F-022 as amended, A-7; was S1-05.note.1 in three lines, QA 5a): on the slide the cell is flattened and dyed. In flowing blood it is somewhat smaller and has no dye. (NOTE.note.4 is its strip short form) | F-022, F-020 | G-135, G-136 | final |
| S1-04.fbr.2 | fbr | Цагаан эс хайхад нэгийг ойр өнгөрүүлсэн.<br>Энд зурсанд ч 700 орчим улаан эсэд<br>1 цагаан эс ногдоно. | 40 / 34 / 20 | Card line after the find (simplification 30, review FM-10; full panel). While you searched for a white cell, one was let pass near you. Among what is drawn here, too, there is 1 white cell for about 700 red cells. Line 1 ADDED 2026-12-04 (bio T-005 review, ruling C-02 as built in S1 D.5): Simplification 30 requires BOTH clauses on screen at the find; the steering clause had been left to the log page LOG.simp.9 only (same words as its line 1). It covers the build-time placement of the one white lane in front of the seat and the repeat (the same cell steered past again): one cell, near you, counts unchanged. ("about" restored, QA 3.2; "what is drawn": the drawn group includes platelets, Ruling P point 4, QA 7.2) | F-015, F-060 | G-005, G-006 | final |
| NOTE.note.22 | note | Гэрэл биднийх: артери дотор гэрэл байхгүй. | 42 | X-01 in the reviewed wording ("There is no light inside an artery. We added the lamp."): replaces NOTE.note.1 if «харанхуй» ("dark") is judged frightening | - | G-022 | final |

---

## 16. Predictions: where each one is asked and answered

| Prediction | Question | Options | Recorded line | "You predicted / you saw" |
|---|---|---|---|---|
| P0 | S0-05.pan.1 | S0-05.card.1-4 | S0-05.fbr.1 | S0-06.fbr.2 |
| P1 | S1-06.pan.1 | S1-06.card.1-3 | PRED.fbr.1 | S1-06.fbr.1 |
| P1x (EXTRA) | S1-08.pan.1 | S1-08.ans.1-3 | PRED.fbr.1 | S1-08.fbr.1 |
| P2 | S2-02.pan.1 | S2-02.card.1-3 | PRED.fbr.1 | S2-05.pan.1 |
| P2x (EXTRA) | S2-09.pan.1 | S2-09.ans.1-3 | PRED.fbr.1 | S2-09.fbr.1 |
| P3 | S3-02.pan.1 | S3-02.card.1-3 | PRED.fbr.1 | S3-03.fbr.2 |
| P3b | S3-06.pan.2 | S3-06.card.1-3 (no minutes: CONFIRMED) | PRED.fbr.1 | S3-06.fbr.1 |
| P4a | S4-02.pan.2 | S4-02.card.1-3 | PRED.fbr.1 | S4-02.fbr.1 |
| P4b | S4-07.pan.1 | S4-07.ans.1-3 | PRED.fbr.1 | S4-07.pan.2 (its line 1 is the template's words with `{P4b}`) |
| (P5 retired) | S5-03 is a question with a key since SCENES' third revision: S5-03.pan.1, cards S5-03.card.1-3, feedback S5-03.fbr.1 after any choice | - | - | - |

Every prediction: hint 1 and hint 3 are PRED.h1.1 «Таамаглахад л болно: буруу хариулт үгүй.» (UI-86); "Skip step" is
never outlined in a prediction. P3b's "you saw" line S3-06.fbr.1 follows the three clock captions and ends in the call
sentence (FACTS ruling on P3b). On the jury demo P3b is not asked.

Pre / post questions Q1 to Q6: not in this file (SCENES E.1 holds intents; the wording belongs to `docs/lesson/WORKSHEET.md`).

## 17. Counts

446 strings after the second pass (hand tally: 431 - 12 withdrawn + 27 added; the QA scripts must recount). By kind:
pan 77, cap 59, card 35, btn 34, fbr 34, ans 29, note 26, log 21, h1 20, fld 19, menu 15, fbw 15, tch 14, ttl 13,
call 12, sys 10, fig 6, tmpl 4, tag 3 (reserve, not shown). OVER budget: 0 (section 18). PROVISIONAL-human: 90 (a
provisional glossary word is used); the other 356 are final-pending-human. All 446 await the human read.
QA re-check pass (section 25, part 2) - SUPERSEDES the figures above: 449 strings (3 added for X-23: NOTE.note.27,
NOTE.call.6, LOG.simp.18; none withdrawn; S3-05.cap.0 is a reserve row, still counted). By kind: pan 77, cap 59, card 35,
btn 34, fbr 34, ans 29, note 27, log 22, h1 20, fld 19, menu 15, fbw 15, tch 14, ttl 13, call 13, sys 10, fig 6, tmpl 4,
tag 3. PROVISIONAL-human 90 (S2-03.cap.1 PROV -> final: its G-130 word left with the line it was in); final 359.
Consistency-review fixes (docs/reviews/qa-2026-12-03-consistency.md) - SUPERSEDE the line above: 449 LIVE strings plus 3
RETIRED rows (TAG.tag.1 to .3, St `retired`, not counted, never copied). Added: FOOT.fld.mag, FOOT.fld.scale,
NOTE.note.28. By kind (live): pan 77, cap 59, card 35, btn 34, fbr 34, ans 29, note 28, log 22, h1 20, fld 21, menu 15,
fbw 15, tch 14, ttl 13, call 13, sys 10, fig 6, tmpl 4 (tag 0). PROVISIONAL-human 90 (TAG.tag.2 left, FOOT.fld.scale
with «мкм» came in); final 359. OVER: 0 (FOOT.fld.mag 12 of 12 after UI-31's amendment).

Withdrawn ids (never reused; the numbering gaps are deliberate): BAR.btn.4 (now the hint BAR.h1.1), MENU.menu.15 (now
the switch of MENU.menu.14), NOTE.note.10 (now the caption S2-04.cap.3), NOTE.note.16 (one note at a time; FACTS F-153
as amended), S1-05.note.1, S2-07.note.1, S2-07.note.2, S2-09.note.1, S4-06.note.1 (now the figure lines S1-05.fig.1,
S2-07.fig.1, S2-09.fig.1, S4-06.fig.1), S2-03.cap.2 and .cap.3 (now the mechanism figure S2-03.fig.1 and .fig.2),
S5-03.card.4 (S5-03 redesigned).

## 18. Strings OVER budget (the interaction engineer settles these)

NO row is marked OVER. FOOT.fld.mag «{PMAG}× орчим» is 12 of 12 since UI-31 was amended (magnification up to 12,
scale value up to 8; FOOT.fld.scale 6 of 8); both are at or near the edge. How each first-draft OVER row
was settled (no table of ids here, so that the QA structure check finds none):
- The three control-bar names are now the one-word strings themselves («Цэс» 3, «Тайван» 6, «Алгасах» 7; C.2a budget
  10); the armed skip is a drawn mark and its words are the hint BAR.h1.1.
- «Тэмдэглэлд хадгалах» (19) and «Өнөөдөр хүртэл гүйлгэх» (22) stand ALONE in their button rows (24); with a partner the
  short forms «Хадгалах» and «Гүйлгэх».
- The heartbeat setting is one switch row «Цохилтын дуу» (12 of 18); «Барихгүй дарах» 14; «Үзэгдлийг дахин эхлэх» 21.
- The slow-motion and replay values are value forms (12 and 10) in the 36 of the strip's row 1; their sentences, with
  «орчим», are notes.
- The two long notes take their short forms (40, 43); every note is one line.
- Card labels: «Дасгал» (four cards); S5-03 has three new cards (11 a line); S5-01.card.1 takes a third line.

Conditions after the QA re-check (2026-12-03), for the UI owner (xr-interaction-engineer):
- Strip row 1: SETTLED by value forms (decided default (a) of M-1): worst case 36 of 36 (section 5), only with F =
  10 000 and a four-digit N together; it holds only while «×» and «=» pass `audit:font-glyphs` (ruling R-4) and N <= 9 999.
- Calm panel: SETTLED by the decided default of m-5 (the UI owner records it): from the blockage on and in C2-01 the calm
  panel may hold 4 text lines, and in Scene 3 two buttons (NAV.btn.3 + CALM.btn.1 = 19 of 22).
- Launch pair: SETTLED in this file: LA.btn.1 «Цааш явах» 9 + LA.btn.2 «Шинэ сурагч» 11 = 20 of 22, one button row.
- NEW, for the UI owner to confirm: S4-01.pan.1 starts with a BIG value line in the place of the explain layout's title
  (QA re-check m-6; 1 + 3.9 + 0.6 + 6.72 + 0.6 + 4.5 + 1 = 18.3 of 21.7 degrees).
- Figure pages that carry a picture and two lines: S2-03 (two pages), S2-07 page 2, S2-09, S4-06 (pages 1 and 2), S1-05.
- Callouts now break into two lines where they were 18 (NOTE.call.1, S4-03.call.1, S5-04.call.1, S5-04.call.3).

Value captions (QA re-check m-6; UI-52 holds as written): every caption shown when a scale value changes starts with the
new value as a BIG line (budget 11: 22) and has ONE BODY line (the "caption with a value" layout; the hint replaces the
BODY line, the BIG line stays). S0-06.cap.4 to .cap.6: «Өсгөлт 1000×», «Өсгөлт 20 000×», «Өсгөлт {MMAG}×» (11-14; the
marks 10× and 100× are retired, section 32.6); S1-01.cap.2 «Бодит
хурд» (10); S1-01.cap.3 «{F}× удаан» (12, 13 at «10 000»); S2-03.cap.1 «Секундэд {MO} сар» (15; «Секундэд {Y} жил» 14);
S4-04.cap.0 «Өсгөлт 100×» (11); S4-01.pan.1 «Өсгөлт {PMAG}× орчим» (14 + value; was «Бодит хэмжээ» until the bio
T-006 preflight; a full panel with the value in the title's place). Route V (section 40): V4-04.cap.1 and V6-01.cap.1
«Өсгөлт {MMAG}×» (14).

CAPTION BUTTON MARKS (UI_RULES C.2a rule 7 / J.9 ruling 7; QA re-check m-7). This table IS the `btn:` mark of every
string shown in the caption layout (one place, so that `audit:text-fits` can read it; rows changed for it also say the
mark in their gloss). Taken from the "Caption buttons" paragraphs of SCENES c67724c (after each scene's "Layout" line).
`next` and `tap`: line 1 holds 43, lines 2 and 3 (the hint line included) 33; in a value caption so marked the one BODY
line holds 33. `none`: 43 / 43 / hint 43. SUPERSEDED for `next` / `tap` on 2026-12-04 by UI_RULES J.10 ruling 9: lines
2-3 (and a value caption's BODY line) are measured against the BUILT button less 1 degree - planning number 29 beside a
button of up to 12.5 degrees («Дараах» is 11.2). Every `next` / `tap` line below is now 29 or less (counts in brackets;
lines of 29: S0-06.fbr.1, S1-01.cap.3, S1-07.cap.3, S3-05.cap.4, S4-04.h1.1 - at the edge, the measured audit decides).
A wider button (the 14-letter «Барихгүй дарах» of "tap instead of hold", about 23.5 degrees) leaves only about 18
characters: it must not stand in the caption's button place (bio T-005 follow-up m-16).
| Mark | Strings (longest line 2, or the one line) |
|---|---|
| `next` | S0-04.fbr.1 (28), S0-04.fbr.2 (26), S0-06.fbr.1 (29), S1-01.cap.3 (29; value caption, when S1-01.cap.4 follows), S1-01.cap.4 (one line 40), S1-07.cap.3 (29), S2-01.fbr.1 (27), S2-01.fbr.2 (25), S2-03.cap.4 (26), S2-04.fbr.1 (21), S2-04.fbr.2 (one line 31), S2-05.cap.3 (one line 42), S2-05.cap.4 (one line 33), S3-03.fbr.1 (18), S3-04.fbr.1 (28), S3-05.cap.2 (16), S3-05.cap.3 (27), S3-05.cap.4 (29), S3-06.cap.3 (25), S3-08.cap.1 (27), S4-03.fbr.1 (one line 38), S4-04.cap.0 (26; value caption), S4-04.cap.3 (23), S4-05.fbr.1 (one line 38), S4-06.cap.1 (one line 32); Update 01 (section 34): S0-07.fbr.1 (20), S0-09.cap.1 (28), S0-09.fbr.2 (27), S2-11.cap.2 (14), S3-11.fbr.1 (26), S3-12.fbr.1 (27), S3-12.fbr.2 (29), S4-06.fbr.2 (one line 25), S5-05.fbr.2 (23), S5-05.fbr.5 (one line 35; the last piece); section 35: S0-06.cap.5 (29; value caption), S2-06.cap.2 (27; in the lens of S2-11), S4-06.cap.4 (23), S4-06.cap.5 (25); section 36: S0-09.cap.3 (25), S0-09.fbr.1 (18; the build already shows it with "next", SCENES U.14); section 37: S4-06.fig.2 (at the hearts each of its two lines is its own one-line caption with "next": 38, 40); section 40 (route V, pack u02): V1-02.fbr.1 (27), V2-02.fbr.2 (one line 40), V3-02.fbr.1 (24), V5-04.fbr.1 (16) |
| `tap` | S1-07.cap.1 (27), S1-07.cap.2 (25), S4-03.cap.1 (27), S4-04.cap.1 (28), S4-04.cap.2 (one line 41), S4-05.cap.1 (one line 39), S4-05.cap.2 (27); their hint lines S1-07.h1.1 (26), S4-03.h1.1 (28), S4-04.h1.1 (29) |
| `none` | S0-04.cap.1, S0-06.cap.1, .cap.4, .cap.6 (value captions .cap.4, .cap.6; .cap.6 completes by the dial), S1-01.cap.1, S1-01.cap.2 (value), S1-02.cap.1, S1-03.cap.1, S1-04.cap.1, S1-05.cap.1, S1-06.cap.1, S1-08.cap.1, S2-01.cap.1, S2-03.cap.1 (value), S2-04.cap.0, .cap.1, .cap.2, .cap.3, S2-05.cap.2, S2-06.cap.1, S2-09.cap.1, S3-03.cap.1, .cap.2, .cap.3, S3-04.cap.1, .cap.2, .cap.3, S3-05.cap.1, S3-06.cap.1, .cap.2, S4-01.cap.1, S4-06.cap.0; section 35: S4-10.pan.1 (36 / 31, shown in the caption layout so the cut heart stays in view; completes by the second press on the cross-cut target); section 37: S5-05.fbr.1 (38), S5-05.fbr.3 (40), S5-05.fbr.4 (33) (each one line, shown as line 1 of the next bin's caption, no button; it ends with the next bin press; SCENES U.15), S5-05.cap.2 (35; line 2 of those captions and of the wrong-bin caption); section 40 (route V, pack u02; shown in the explain layout with «Дараах» in its button row, NEVER as a caption with «Дараах» beside line 2; longest line 2): V2-02.fbr.1 (40), V4-02.fbr.1 (38), V4-03.fbr.1 (33), V4-04.fbr.1 (42), V4-05.fbr.1 (34), V4-05.fbr.2 (32), V5-03.fbr.1 (40), V5-05.fbr.1 (38), V5-05.fbr.3 (39), V6-03.fbr.1 (35) |
| (reserve) | S3-05.cap.0 (shown on no route; 29, fits `next`) |
S2-06.cap.2 is not named in SCENES' paragraph; marked `none` here (the dial reveal), and its lines (30 / 30) fit `next`
too. Lines changed for these marks in this pass: S0-06.fbr.1, S1-07.cap.1 to .cap.3, S3-04.fbr.1, S3-06.cap.3,
S3-08.cap.1, S4-04.cap.1, S4-05.cap.2, S4-03.h1.1, S4-04.h1.1 (each says so in its gloss).

Planned totals (QA re-check m-10; C.2a budget 1: caption 80, full panel 120 planned, each line 43 fit): S1-01.cap.3 is now
43 and S2-03.cap.1 58 (value captions). LIFE.pan.3 stays 122 of 120 (42 / 39 / 41 since section 29; was 123), JUSTIFIED: the 120 is a planning
figure derived from the 40-character line plan, which allows for automatic word breaks filling a line to about nine
tenths; every line here is broken by hand (UI-35: no automatic wrapping) and each fits the 43 of budget 1, which is what
`audit:text-fits` tests. It is an optional "more" page with a title, read without a task. If the audit fails it, line 2
drops «Гэхдээ» and line 3 becomes «Гэхдээ хэнд ч цээжээр өвдөх нь элбэг.» - a physician must approve that change.

Lines at the edge (within 2 characters of their C.2a budget; BODY 43 fit / plan 40, caption line 2 with a button 33; hand
counts - check these first with `audit:text-fits`):
- BODY lines of 43: S0-06.fbr.1, S1-07.cap.1, SH.sys.4, S0-04.pan.1, S0-04.h1.1, S0-05.pan.1, S0-06.cap.1, S1-09.pan.1, S2-01.cap.1,
  S2-03.cap.1, S2-04.h1.1, S3-03.cap.3, S3-07.pan.1, S4-01.cap.1, S4-06.pan.2,
  C2-01.pan.1, LOG.simp.4, LOG.simp.12, LOG.simp.17. (S2-02.pan.1, S2-09.pan.1, S5-01.fbw.1 and LIFE.pan.3 left this list
  on 2026-12-04, section 29: measured overflow with the real font; LIFE.pan.3 line 1 is now 42.)
- BODY lines of 42: S0-01.pan.1, S3-04.fbr.1, CALM.pan.2, LA.pan.2, S0-06.cap.4, S0-06.pan.1, S1-04.h1.1, S1-05.cap.1, S2-05.cap.3, S3-04.cap.2,
  S3-06.pan.2, S3-06.pan.4, S4-05.pan.1, S4-07.pan.3, S4-09.pan.1, S5-04.pan.1, LOG.simp.15; with the longest option:
  S4-07.pan.2 line 1 (42, «Үгүй, хананд хэвээр байна»).
- BODY lines of 41: S1-07.cap.2, S1-01.cap.1, S1-01.cap.2, S1-02.fbw.1, S1-04.fbw.1, S2-01.h1.1, S2-04.cap.1,
  S2-07.fig.1, S2-07.pan.3, S3-02.pan.1, S3-06.pan.3, S3-06.fbr.2, S3-91.pan.3, S4-04.cap.2, S4-06.fig.1, S4-06.pan.1,
  S4-07.pan.1, S5-02.pan.1, LOG.simp.11.
- Caption line 2 beside the button: the 33 of the first passes is superseded by UI_RULES J.10 ruling 9 (about 29,
  measured against the built button; 2026-12-04). Lines at 29: S0-06.fbr.1, S1-01.cap.3, S1-07.cap.3, S3-05.cap.4,
  S4-04.h1.1; at 28: S0-04.fbr.1, S3-04.fbr.1, S4-04.cap.1, S4-03.h1.1. Rewritten for it on 2026-12-04: S0-04.fbr.1,
  S1-01.cap.3, S1-07.cap.3, S1-07.h1.1, S2-03.cap.4, S3-05.cap.3, S3-06.cap.3, S4-03.cap.1, S4-03.h1.1, S4-04.cap.0,
  S4-04.cap.3 (section 27). New line-1 lengths at the edge: S2-09.fbr.1 line 3 (42), S3-06.cap.3 line 1 (41).
- Other budgets: strip row 1 (36 of 36 in the worst case, section 5), NOTE.note.18 (43 of the note plan 44),
  MENU.menu.8 (24 of 24), TCH.tmpl.1 with «богино үзүүлэх» (24 of 24), S2-07.btn.1 (22 of 24), S5-03.card.2 (11 of 11), S1-06.card.3 (11 of 11); S2-06 callout
  wording if used as a callout («8 улаан эсийн зузаан», 20: over 17 - it must break into two lines).
(The QA re-check's `out_c5.txt` lists the lines of 41-43 by script; this list adds them, QA re-check m-11.)

## 19. Strings that use a PROVISIONAL word (by glossary row)

| Glossary row | Word | Where |
|---|---|---|
| G-019 | «идэвхжсэн ялтас» | S3-03.fbr.1 |
| G-071 | «бүрхүүл» (cap) | S2-05.cap.3, .cap.4, S2-06.pan.2, .cap.2, S2-90.pan.2, S3-01.pan.1, S3-02.pan.1, S3-03.cap.2, S3-91.pan.1, S5-01.card.2, NOTE.note.19, LOG.simp.16 |
| G-073 | «нимгэн бүрхүүл» | S2-06.pan.2 (through G-071) |
| G-081 | «сорви» | S4-06.pan.1, S4-06.call.1, NOTE.call.5, TCH.tch.4 |
| G-128 | «мкм» | STRIP.fld.scale.1, S0-06.cap.5, .pan.1, .fbr.1, S2-06.cap.2, FOOT.fld.scale |
| G-129, G-130 | «удаан / удаашруулсан», «хурдасгасан / хурдан» | STRIP.fld.time.3, .5, .6, NOTE.note.23, .26, S1-01.cap.3, LOG.simp.3 (TAG.tag.2 retired; S2-03.cap.1 left the list in the QA re-check: its value line has no G-129 / G-130 word) |
| G-169 | «задлан шинжилгээ» (autopsy; added in the second pass) | S3-07.pan.2 |
| G-138 | «таних багаж» | S1-02.cap.1 |
| G-144, G-145, G-147, G-148 | menu, rest, start / continue / exit, virtual environment | SH.*, BAR.btn.1, NAV.btn.3, MENU.ttl.1, MENU.menu.1, C1-01.ttl.1, TCH.tmpl.2 |
| G-156 | the warning signs | S3-06.pan.3, S5-02.pan.1, LIFE.pan.1 to .3 |
| G-157 to G-167 | calm view, log, next / back / finish / go on, new student, headset, controller, scene, teacher page, recentre, marker line, settings | BAR.btn.2, CALM.*, NAV.*, PRED.fbr.1, LA.*, LIM.pan.1, S0-01.pan.2, .pan.3, S0-01.btn.1, S0-02.*, S0-03.*, S0-05.fbr.1, MENU.*, TCH.*, S1-08.cap.1, S2-09.cap.1, S5-04.* |
| G-168 | «тодосгогч бодис» | no string since the second pass (teacher guide only; SCENES I.7) |

## 20. Strings a Mongolian biology teacher must read (with the question)

- T-1 Every instruction: is «чи» with «-аарай» right for grade 8-9, or does the school want «та» / «... уу»? (ruling R-1)
- T-2 S1-03.fbr.1, S3-02.pan.1, S5-04.call.3: the platelet is never called a cell («Энэ юу вэ?», «юу наалдах вэ?», «Таньсан зүйл»). Does that agree with how you teach «Биологи IX» p. 62?
- T-3 S0-06.pan.1 and every «мкм»: is the unit known in grade 8-9, written this way? Is «20 000×» read correctly?
- T-4 S2-03.pan.1, .cap.2: «холестерин зөөвөрлөдөг жижиг хэсэг» with no name. Is that enough, or does the class need a name?
- T-5 S2-03.cap.4: «өөхний хуримтлал (товруу)». Does «товруу» help or confuse (dental plaque)?
- T-6 S2-05.cap.3, S2-06.pan.2: «бүрхүүл» for the cap and «өөхөн хэсэг» for the core. Understandable without a picture?
- T-7 S2-04.pan.2: "the helper becomes part of the problem" in three lines. Is the meaning clear, and blame-free?
- T-8 S2-07.pan.2: the heredity sentence. Could a student with a sick parent hear it as a threat?
- T-9 S3-06.pan.1: «сонгодог зүрхний шигдээс» for "the classic heart attack". Is «сонгодог» the right word, or «ердийн», «түгээмэл хэлбэрийн»?
- T-10 S3-06.cap.1 to .cap.3: can a 13-year-old hold "in animal experiments ... about 20 minutes" without hearing "20 safe minutes"?
- T-11 S1-07.cap.3: «Олуулаа давхцахаар цус улаан» (since 2026-12-04; was «Тэрбум(аараа) ...», "billions", which
  overstated how many cells overlap along one line of sight). Natural Mongolian?
- T-12 S0-04.fbr.1, .fbr.2: the long artery name and the gloss of «өмнөд». Keep, or use «зүүн титэм судас» only?
- T-13 All interface words of G-157 to G-167 (bulk tick): «виртуал шил», «удирдлага», «үзэгдэл», «голлуулах», «тэмдэгт шугам».
- T-14 (rewritten in Update 01) Your own story people «Бат» and «Батын өвөө» (65), the line «Зохиомол хүмүүс», and the
  "what if" frame of Scene 3 (S3-01.pan.1, S3-90.pan.1, LOG.simp.13): clear to grade 9, and kind to a student who lives
  with an ill grandparent? Natural Mongolian: «Түүний өвөөд ... нарийсал илэрчээ» (S0-04.pan.1), «Бүрхүүл хагарвал яах
  вэ?» (S3-01.pan.1), «Загварт» (S3-90), «цохилсоор» without «байна» (S3-05.cap.4, S3-91.pan.4)?
- T-15 Label load: Scene 2 and Scene 3 show up to three strip notes in turn. Too much to read?
- T-16 (second pass) S4-09.pan.1 «стентийн торны нэг саваа»: is «саваа» the right word for one bar (strut) of the
  stent's mesh? («утас» is kept for the guide wire.)
- T-17 S3-07.pan.2 «задлан шинжилгээ» (autopsy, G-169): known to grade 9, and acceptable on an optional page for a class
  in which some students have lost a relative?
- T-18 S5-03 (new question): «Хүн алийг нь өөрчилж чадахгүй вэ?» and the feedback «Нөгөө хоёр нь өөрчилж болох зуршил.»
  - natural, and blame-free for a student whose parent smokes? «Гэр бүлээ мэдэх» for "knowing your family's illnesses"?
- T-19 The strip value forms «1/{N}» (thinning), «{F}× удаан», «Секундэд 20 сар», «Товчилсон», «Загвар», «—»: does a
  13-year-old read them behind icons without the caption word?
- T-20 S3-06.pan.3 and S5-02.pan.1 lost "in the middle of the chest" to fit two lines; «цээж ... дараад» for "pressure":
  clear?
- T-21 (QA re-check pass) NOTE.note.27, NOTE.call.6, LOG.simp.18: is «Ханаас сугалж ойртуулсан» natural for "a piece
  lifted out of the wall and brought nearer" (or «тасалж»)? S0-01.pan.1: is «Ө/О, Ү/У ялгагдахгүй бол «Бүдэг» дараарай»
  clear to a 13-year-old (the slash as "or")? LA.pan.1 «Өмнөх сурагч цааш явах уу, шинэ сурагч эхлэх үү?» natural?
  S4-06.fig.1 «аврагдах хэсэг» for "the part that is saved"?
- T-22 (bio T-005 review, 2026-12-04) S1-05.card.3 «Бөөр хэлбэртэй бөөм» for the monocyte's indented / horseshoe
  nucleus: is this how grade 9 (or the grade 11 book) describes it? S1-05.fbr.2 «Энэ цагаан эс судаснаас гарвал өвчин
  үүсгэгчийг залгиж устгадаг болно.» natural? S1-05.cap.1 line 2 «Будах товчийг дарж, бөөмийг нь хараарай.» and
  S1-04.fbr.2 line 1 «Цагаан эс хайхад нэгийг ойр өнгөрүүлсэн.» (who let it pass is unsaid): clear?
- T-23 (bio T-006 preflight, 2026-12-04) S2-06.cap.2 «8 орчим улаан эсийн зузаантай» and S4-09.pan.1 «8-10 улаан эсийн
  зузаантай»: the comparison means red cells laid SIDE BY SIDE (their width, 7.8 µm; F-086, F-124), but «эсийн
  зузаан» can be read as the THICKNESS of a red cell (about 2 µm), which would make the cap four times too thin. The
  inset draws the row of cells (picture rule), but is there a clearer word: «8 улаан эс зэрэгцүүлсэн өргөн» / «8 улаан
  эсийн голчтой тэнцүү»? The rewrapped captions S3-06.cap.3 «Энэ цаг хэзээ эхэлснийг мэдрэхгүй. Эхлээд / түргэн
  тусламж дуудаарай.», S2-03.cap.4 «... үүслээ. Энэ нь / өөхний хуримтлал (товруу).», S3-05.cap.3 «өвчтөнд цагаас өдөр
  хүртэл.» and S4-04.cap.0 «Чиглүүлэгч утас тавигдсан.»: natural?
- T-24 (bio T-006 visuals review, 2026-12-04) NOTE.call.8 «Хялбарчилсан зураг» on the drawn picture of the coronary
  arteries: is "simplified drawing" the natural way to say it («Хялбарчилсан зураг» or «Хялбаршуулсан зураг»)? And
  S2-04.cap.1 «өөхний дусал» ("droplet of fat") for what the white cell swallows: acceptable as a school simplification
  of "clumps of changed fat particles"?
- T-25 (bio T-006 preview review, 2026-12-04, section 29) natural? LIFE.pan.3 line 1 «Зарим хүн цээжээр өвдөлгүй шигдээс
  болдог:» ("without chest pain", the converb of G-078's verb); S2-02.pan.1 «Энэ ханад 30 жилд өөх хуримтлагдана.»;
  S2-09.pan.1 «Хуримтлал хаана ихэвчлэн эхэлдэг вэ?»; S5-01.fbw.1 «Хүрээлсэн хоёр картыг сольж үзээрэй.»; S3-06.cap.3
  «Үлдсэн хугацааг хэн ч мэдэхгүй.» ("nobody knows how much time is left"). And the proposed S2-04.fbr.1 line 2
  «Нэмэлт: энэ эсийг макрофаг гэдэг.» against the current «Нэмэлт нэр: макрофаг.»: which reads clearly as "this cell
  is called a macrophage"?
- T-26 (bio T-006 scenes 4-5 review, 2026-12-04, section 30) natural? NAV.h2.1 «Барихгүй дарахыг сонгоорой.» (the
  menu label «Барихгүй дарах» used as a verbal noun in the accusative, so the tab is named by the menu's words); S4-09.pan.1
  «Ойроос харъя: стентийн торны нэг саваа / 8-10 улаан эсийн зузаантай.»; the strip value «1 м=25 см» (STRIP.fld.scale.7).

## 21. Strings a physician must read

- S3-06.pan.1 (F-113 against F-168: "most cases that have been studied"; heart attack without such a clot); S3-90.pan.2
  (the same sentence on the teacher-skip route).
- S3-06.cap.1 to .cap.3, S3-06.fbr.1, S3-06.pan.4, NOTE.note.11 (the animal-experiment timeline as said to a lay person;
  the P3b feedback now ends "So call the ambulance first"; the one-page skip form compresses the three captions).
- S3-06.pan.3, S5-02.pan.1, LIFE.pan.1 to .3 (public wording of the signs; "women somewhat more often").
- S5-02.fbr.1, S3-06.ans.1 (the life message; whether "do not drive there yourself" may be added for Mongolia; 103 against 112).
- S3-06.fbw.1 ("if the pain is mild one may feel like waiting"; "early help saves more muscle").
- S3-07.pan.2 (erosion: "about 1 clot in 3"; «задлан шинжилгээгээр», autopsy, restored as the scope word).
- S4-02.fbr.1 ("usually" the wrist), S4-03.call.1 ("the route usually from the wrist"), S4-04.cap.3 ("usually"
  15-30 seconds, since 2026-12-04), S4-07 page 2 map (other deposits marked in his arteries, F-181),
  S4-05.cap.2 (about 10-16 times air pressure), S4-05.pan.1 (stent "(тэлэгч)").
- S4-06.cap.0 (the contrast agent described as "a liquid that shows up on the picture"; the word «тодосгогч бодис» is
  in the teacher guide only).
- Scene 4 pictures as built (review bio-2026-12-04-T-006-scenes45 M-1, m-6): the drawn artery picture (both coronary
  arteries filled from one tube; where the two openings sit on the root of the aorta; the LAD stump) and the S4-07
  stented section (how much of the deposit stays visible after a stent).
- S4-06.pan.1 ("is not rebuilt"; scar "later"), S4-06.pan.2, S4-07.pan.2, .pan.3 ("medicines and care for his vessels"; no drug named).
- S2-03.fig.1 ("unbroken but works weakly"; particles "pass through its cells and stay"), S2-04.pan.2 (cells "stay"),
  S2-06.cap.2 (65 micrometres, 8 red cells), S2-07.pan.3 (early changes can shrink).
- S5-03.fbr.1 (smoking and much salt as "habits that can be changed"; heredity cannot be changed).
- S3-05.cap.3, .cap.4 (laboratory quarter of an hour; hours to days; the clot can break up and form again).
- S3-08.cap.1 (the EXTRA step stays off until you agree), LOG.simp.10, .11, CALM.pan.3 (heart "usually" keeps beating; the paused monitor).
- S0-04.fbw.2, S4-03.fbw.2 («тойрох салаа»), S0-04.fbr.1 (course of the artery; no territory stated).

## 22. Coverage: step id -> number of strings

| Step | n | Step | n | Step | n | Step | n | Step | n |
|---|---|---|---|---|---|---|---|---|---|
| S0-01 | 8 | S1-05 | 9 | S2-05 | 7 | S3-05 | 5 | S4-05 | 5 |
| S0-02 | 5 | S1-06 | 6 | S2-06 | 4 | S3-06 | 16 | S4-06 | 7 |
| S0-03 | 3 | S1-07 | 5 | S2-07 | 13 | S3-07 | 8 | S4-07 | 7 |
| S0-04 | 9 | S1-08 | 6 | S2-08 | 6 | S3-08 | 2 | S4-08 | 6 |
| S0-05 | 6 | S1-09 | 6 | S2-09 | 7 | S3-90 | 2 | S4-09 | 2 |
| S0-06 | 9 | C1-01 | 2 | S2-90 | 2 | S3-91 | 4 | S5-01 | 6 |
| S1-01 | 5 | S2-01 | 4 | S3-01 | 4 | C2-01 | 2 | S5-02 | 5 (+ LIFE 4) |
| S1-02 | 8 | S2-02 | 4 | S3-02 | 4 | S4-01 | 5 | S5-03 | 5 |
| S1-03 | 4 | S2-03 | 6 | S3-03 | 6 | S4-02 | 6 | S5-04 | 7 (+ LOG 19) |
| S1-04 | 5 | S2-04 | 11 | S3-04 | 4 | S4-03 | 8 | | |
| | | | | | | S4-04 | 9 | | |

All 50 step rows of SCENES have strings (second pass, hand tally): 295 step strings, 22 on the LIFE and LOG pages, 129
shared (shell and launch 17, controls and protocol 15, calm / system / limits 15, menu 17, teacher page 15, strip values
18, strip notes and legend 29, reserve tags 3) = 446. QA re-check pass: 295 step strings, 23 on the LIFE and LOG pages
(LOG.simp.18), 131 shared (strip notes and legend 31: NOTE.note.27, NOTE.call.6) = 449. Consistency fixes: 295 + 23 +
131 shared (strip values and foot 20: + FOOT.fld.mag, .scale; strip notes and legend 32: + NOTE.note.28; tags 0: three
retired) = 449 live. Steps also use the shared buttons NAV.* and the templates PRED.*.
Route variants counted with their steps: S2-04.cap.0, S2-05.cap.5, S3-05.cap.0 (jury demo), S2-90.pan.1, .pan.2 (short
route), S3-90.pan.1, .pan.2 (teacher skip), S4-04.cap.0 (short route and demo), S3-06.pan.4 (skip form).

## 23. What in SCENES could not be scripted, or was scripted differently, and why

State after SCENES' third revision (5528227, part I.7): points 1, 2, 3, 9 and 10 were adopted or redesigned by SCENES,
and the strings follow; the list is kept so the history can be read.

1. S2-03 extension label `[TERM: LDL]`: not scripted (ruling R-2). SCENES I.7: DROPPED.
2. S3-06 "many people wait, because the pain is unclear": no FACTS row. SCENES I.7 ADOPTED this file's idea; the string
   is now two lines (S3-06.fbw.1: "if the pain is mild one may feel like waiting; early help saves more muscle").
3. S5-03 (P5) had no key. SCENES I.7 REDESIGNED it: "Which of these can a person NOT change?" with smoking, much salt,
   heredity; key heredity (F-130, F-132; FACTS FN-24 as amended). Scripted as S5-03.pan.1, .card.1-3, .fbr.1; P5 retired.
4. S3-08: scripted, OFF by default (FACTS ruling 4; physician).
5. S4-05 pressure: scripted as a multiple of air pressure without a unit (F-123). The gauge band of S4-04 has no number.
6. S4-06 second half of FN-41 (flow in the small vessels): not said (F-129 Unverifiable).
7. S0-04 / S4-01: no region of the heart is named as fed by the artery (F-176: not in a source read).
8. Sound: no panel line "Listen: the rush comes after the double beat" (SCENES I.3: teacher guide only); gauge tags are
   reserve strings only (TAG.*). The words "Heartbeat: real speed" ARE now shown, as the strip's monitor note
   NOTE.note.25 (SCENES I.7 D; UI-52), which is not a word on the instrument.
9. S2-90 says "37 years later" (15 to 52). SCENES I.7: adopted.
10. S4-03 wrong turns: SCENES I.7 ALIGNED the forks with this file - fork 1 left or right coronary opening (wrong turn:
    the right coronary artery, S4-03.fbw.1), fork 2 front branch or circumflex branch (wrong turn: the circumflex branch,
    S4-03.fbw.2; F-027, F-160). No diagonal branch is named.
13. SCENES I.7 changes to strings, all applied: S0-03 ends on an aimed "continue" (S0-03.pan.2; the thumb button only
    enters, UI-21); S2-03 has a mechanism figure page (S2-03.fig.1, .fig.2); S3-01 is a full explain page (title, three
    lines, two buttons - no wording change); S3-05 page 2 is S3-05.cap.4; S3-91.pan.4 adds "Dorj's heart goes on
    beating"; CALM.pan.3 on every calm panel from S3-05 to S4-06 and C2-01 (C2-01.pan.1 and CALM.pan.1 shortened to make
    room); S4-06 describes the contrast agent (S4-06.cap.0, .btn.1); jury-demo forms of S2-05 (S2-05.cap.5), S3-06 (the
    two-page form, no new string) and S4-06 (page 1 = the diagram with S4-06.fig.1); WRAP.note.1 not used.
14. Where SCENES (or this file's first draft) and FACTS disagreed, FACTS won: (a) P3b's "you saw" line: FACTS' ruling on
    P3b requires "in animal experiments" and the call sentence at the end - S3-06.fbr.1 now has both. (b) SCENES' S4-06 page 1 puts the scar sentence and the
    "illustration" label on one page; the label F-097 / G-07 requires must stand with every drawing of a size that can
    differ, so page 1 carries the label and page 2 the scar sentence (one more page). (c) SCENES C1-01 and the Scene 1
    title still say "healthy"; no FACTS row says Dorj's artery is healthy and F-077 makes early lesions common at 15-19:
    the strings drop the word (C1-01.pan.1, MENU.menu.5). (d) SCENES S2-04 wants "about real speed" while the cell rolls;
    with one note at a time FACTS F-153 was amended - the time value says "Real speed" (the clock runs at 1×) and F-063's
    label carries the borrowed speed.
15. Not scriptable as SCENES wrote it: S5-02 "a new case as ONE line of text" - the case needs two lines (S5-02.pan.1);
    S0-04 page 1 "in one sentence" - two short lines kept for "an invented person" (Sensitivity note).
11. The fit-check letters of UI-95 (the Cyrillic test set) are the UI owner's; S0-01.fld.1 gives only the lead-in.
12. Teacher-guide sentences (F-162, F-164, F-165, F-166 wordings; the textbook bridges of FN-44) are not student strings
    and are not in this file.

## 24. Consequences for the other documents

QA re-check pass (2026-12-03; supersedes the second pass's points where they differ):
- SCENES (lesson-designer): (1) S0-06: the micrometre page S0-06.pan.1 stands between the third and the fourth press
  (DONE in c67724c); the demo now shows it too (CLOSED: SCENES B.4, 72683e7), so «мкм» has its first use on every
  route. (2) S4-06: page 1 draws no scar and has no scar legend
  entry; the scar and «Сорви (хожим)» appear on page 2 with S4-06.pan.1. (3) S1-01 at slow motion: the strip note is
  NOTE.note.23 (the factor with «орчим») at the change, then the monitor note; the caption is a value caption whose BODY
  line is the heart sentence ("follow a cell" dropped). (4) S2-03: the caption before the press is a value caption (the
  age-clock value as BIG line); "the blood flow is hidden" is the strip note NOTE.note.7 of the run. (5) S4-04 on the short
  route and the demo: BIG line «Өсгөлт 100×» + the wire sentence; "cells and platelets cannot be seen" is NOTE.note.8.
  (6) Caption buttons as listed in section 18: if a step not listed there gets a page turn, tell this file's owner.
  (7) The "healthy" wording of C1-01 and the Scene 1 title (QA re-check m-9): CLOSED in SCENES (Scene 1 "Blood flow",
  as MENU.menu.5 «Цусны урсгал»).
- UI_RULES (xr-interaction-engineer): (1) record the calm-panel default of m-5 (4 text lines from the blockage on and in
  C2-01; two buttons in Scene 3). (2) Confirm the BIG value line in the title place of the explain layout (S4-01.pan.1).
  (3) Strip row 1: worst case now 36 of 36; «×» and «=» become required glyphs (the word fallbacks of R-4 no longer fit);
  the value form without spaces around «=» and N without the thousands space in «1/{N}» (ruling R-5); a build assertion
  N <= 9 999. (4) The launch pair is one button row (20 of 22); no list-row exception is needed.
- ART_BIBLE (cell-lookdev-artist): the S4-06 diagram: no scar on page 1; scar region and «Сорви (хожим)» on page 2; the
  frozen monitor reading in paused states is a dimmed NEEDLE (F-164 3b; "trace" withdrawn).
- SOUND_LIST (sound-designer): SQ-23 is closed by the decided default - no words on any instrument; the real-speed
  statement is NOTE.note.25, S1-01.cap.3 and LOG.simp.10 (FACTS F-164 ruling 3 as re-worded).

Second pass (the first pass's list follows, marked "first pass").
- SCENES (lesson-designer): (1) C1-01 and the Scene 1 title still say "healthy" (point 14 c). (2) New pages: S2-03 has
  two mechanism figure pages (one more "next", about 3 s); S4-06 has one more figure page (label on page 1, scar sentence
  on page 2, about 4 s); S3-90 and S2-90 are two pages each (S2-90's 15 s target holds about 4 s of reading more). (3) Route variants to wire into the step tables: S2-04.cap.0 and
  S2-05.cap.5 and S3-05.cap.0 (jury demo), S4-04.cap.0 now also names the new magnification (short route and demo),
  S3-06.pan.4 (skip form). (4) The jury demo skips S3-01, so the student never gets the warning "this is a model
  animation; nobody is in pain in front of you" before the tear (RC-15 asks for an announcement at least 2 s before):
  the presenter says it, or the demo shows S3-01.pan.1. (5) S4-03 no longer names the tube on its first-use page.
  (6) The muscle clock's one-page skip form needs the diagram at its last mark beside it.
- UI_RULES (xr-interaction-engineer): see section 18, "Conditions that remain" - strip row 1 worst case 39 of 36; two
  buttons on the Scene 3 calm panel; the launch pair as two list rows; the strip's thinning value «1/{N}» and the
  em dash «—» for "not applicable" need `audit:font-glyphs`, as «×», «=» and «/» do; the NO-BREAK SPACE rule for digits
  (How to read) needs `audit:text-style`.
- QA scripts (qa-verifier): `c1_structure.py` hard-codes the first draft's stated kind counts and has no kind `fig` in
  `parse.py` KINDS; `c5_budgets.py` encodes the withdrawn SCRIPT budgets (button 12, field 20, note 45, menu 26) and has
  no example for `{MO}`; `c9_terms.py` lists the routes of SCENES at 70d339e (the demo has no S2-03 and no S3-01, which is
  what this pass assumes). They need those updates before their output means anything for this file.
- First pass: SCENES: seven first-use pages before tasks (S0-06, S2-03, S4-01, S4-02, S4-03, S4-04, S4-05) and the
  first-use page of S4-06 add about 8 page turns (roughly 40-60 s in all) to the time plan; points 2, 3, 9, 10 above.
  (Since SCENES I.7 the S4-06 page has no new term.)
- First pass, UI_RULES: settled by C.2a (time value forms, one-word bar names, one-line notes, budgets for two cards);
  «×», «=» and «» need the glyph audit (UI-37); the calm panel gets CALM.pan.3 in states after the blockage.
- SOUND_LIST: SQ-23 - no word tag on the instrument; the words live in S1-01.cap.3, LOG.simp.10 and, since SCENES I.7,
  the strip's monitor note NOTE.note.25. SQ-24 - the monitor is drawn paused (pause mark, frozen dimmed needle), never
  flat, with CALM.pan.3 on every calm panel from S3-05 to S4-06. Second heart sound at 320 ms (280-340);
  the far-stream swell rises from a continuing lower level; A.3 card line becomes LOG.simp.11 ("No person can sit ...").
- ART_BIBLE: register texts follow NOTE.note.1 to .26 (X-05 now one line; X-14 "later (time not known)"; X-15 as the
  note and the mice label as the caption S2-04.cap.3; X-17 as the time values «Бодит хурд» / «Товчилсон» with NOTE.note.17;
  X-18 drawn "as a line"; X-21 scripted; X-22 «Загвар» with NOTE.note.19; X-19 only if the cut-away depth is compressed;
  X-20 uses the value forms STRIP.fld.mag and STRIP.fld.thin.1 on the stills); core yellow, never brown; one dye tint on
  the slide card (F-175); no region marked on the heart (F-176); the scar legend entry reads «Сорви (хожим)»; the stent
  strut is «торны саваа», never «утас».
- S1 flow note: gauge step at 320 ms (f_s = 0.373), not 280 ms; labels are templates `{N}`, `{F}`, `{MO}` (or `{Y}`),
  `{R}`; the age-dial step length «10 жил» of S2-03.cap.1 must come from the same constant as the sim.

## 25. Second pass, 2026-12-03: what changed and why

Inputs: `docs/reviews/qa-2026-12-03-SCRIPT.md` (QA, verdict FAIL) and SCENES I.7 (5528227). Owner of the change: the
biomedical-content-expert; FACTS and GLOSSARY were changed in the same pass (their headers list it). No line was read
by a native speaker, teacher or physician; the QA scripts could not be run in this session (no shell), so every new
count is a hand count and the scripts must be re-run (with the updates listed in section 24).

QA finding -> what was done:
1. P3b feedback: S3-06.fbr.1 keeps "in animal experiments" and ends in the call sentence (FACTS ruling on P3b).
2. Life-message and call questions: S3-06.pan.3 and S5-02.pan.1 have two lines; the wrong-choice line S3-06.fbw.1 and
   the life message S5-02.fbr.1 have two lines and REPLACE the question lines.
3. First use on every route (ruling R-9): platelet bracket in the answer label S1-02.ans.3; plaque S2-90.pan.1 (short
   route, with the cap on S2-90.pan.2) and S2-04.cap.0 (demo);
   clot S3-05.cap.0 (demo) and S3-90.pan.1 (teacher skip); heart attack S3-90.pan.2 (teacher skip); catheter not named on
   S4-03.pan.1 (route without S4-02) and always «уян гуурс»; stent not named on the log (LOG.simp.14). The menu keeps
   scene names without brackets (accepted and recorded).
4. Label strip: value forms behind icons (STRIP.fld.*), 36 together in the normal case (section 5, with the worst case
   39 flagged); the sentence forms are notes NOTE.note.23 to .26; tear value STRIP.fld.time.8 added.
5. Control bar: «Цэс», «Тайван», «Алгасах» are the strings; the armed skip's words are the hint BAR.h1.1; GLOSSARY G-143,
   G-144, G-157 approve the one-word forms.
6. Disputed / Unverifiable citations: FACTS now allows a row's prescribed LABEL, cited `F-xxx(label)` (NOTE.note.9,
   NOTE.note.15, LOG.simp.3, LOG.simp.7, S1-01.cap.3, STRIP.fld.time.3, NOTE.note.23, S2-07.fig.1, S3-01.ttl.1,
   MENU.menu.7, LOG.simp.15); S3-03.fbr.2 cites F-056, F-101; S3-06.pan.1 cites F-113, F-167; the lesson-use cells of
   F-025, F-063, F-084, F-097, F-112, F-151 name the label.
7. Glossary deviations: «Цагийн тохируулга» (S3-06.h1.1), «Агшсан бүлэн» (S3-08.cap.1), «гадаргуугийн гэмтэл»
   (S3-07.pan.2), «Давсны хэрэглээ» (S5-03.card.2; the «Даралт ихсэх» card is gone with the redesign), «уян гуурс»
   everywhere; GLOSSARY declares the short forms in use («насны тохируулга», «тохируулга», «шигдээс», «үхжих», «утас»,
   «дасгал», «давс», «бэлдмэл», «Ялган таньсан зүйл»).
8. C1-01.pan.1 no longer says "this artery is healthy"; MENU.menu.5 is «Цусны урсгал».
9. Log pages LOG.simp.15 to .17 carry the eight notes that were on no "what we simplified" page.
10. New strings: PRED.h1.1 (prediction hint), S0-01.btn.1 («Цааш явах»), NOTE.note.25 (monitor note, shown), CALM.pan.4
    (conditional "the lesson is paused").
Minors applied: 45 hand counts corrected from the QA script output; 1.1 kind-code exceptions declared; 1.2 G cell of
S2-06.pan.2; 1.3 placeholders declared; 2b citations for design ages and the micrometre page; 3.1 design-value
citations (F-159); 3.2 "about" restored (S1-04.fbr.1, .fbr.2, S1-09.log.1, LOG.simp.9, S3-07.pan.2, S4-05.cap.2,
S0-06.fbr.1, S1-03.fbw.1; S3-05.cap.3 kept as F-103's "quarter of an hour"); 3.3 months for the age clock ({MO}); 3.5
"near the wall" in S1-01.cap.2; 3.6 "autopsy" in S3-07.pan.2; 4.1 GLOSSARY token; 5a/5b budgets (section 18); 6.2
no-break space rule; 6.3 callouts in sentence case; 6.4 full stops; 7.1 "usually" on S4-03.call.1; 7.2 groups with
platelets written out; 9.1 «утас» kept for the wire only; 10 F-164 points to LOG.simp.10, stale FACTS lines updated.
Not done: 6.1 (`src/dev/audit.js`, QA-owned, outside this file).

### 25 part 2. QA re-check pass, 2026-12-03 (T-004 step 10)

Input: `docs/reviews/qa-2026-12-03-SCRIPT-recheck.md` (verdict PASS WITH FIXES) and the coordinator's decided defaults
(M-1 option (a); m-5 and m-6 as below; SOUND_LIST SQ-23 "instruments carry no words"; "needle", not "trace"). Same
owner; FACTS and GLOSSARY changed in the same pass (their headers / count paragraphs list it). Hand counts only, letter
by letter for every line touched; no QA script was run. No new medical claim; no number without its FACTS row; no digits
103 / 112 in a Mongolian cell.

| QA id | What was done |
|---|---|
| M-1 | Strip value forms: STRIP.fld.scale.1-4 without spaces around «=» (10 / 8 / 8 / 9); STRIP.fld.thin.1 writes N without the thousands space (ruling R-5; build asserts N <= 9 999). Section 5 recomputed per view: worst case 36 of 36 (Scene 1 slow motion and Scene 3 first clock, F = 10 000 with a four-digit N); "keep N below 1 000" withdrawn. Ruling R-4: the word fallbacks no longer fit, so «×» and «=» are in effect required |
| M-2 | GLOSSARY: G-168's last four cells moved back from the G-169 row; both rows 8 cells; current count paragraph rewritten (169 rows) |
| (launch pair) | LA.btn.1 «Цааш явах» (9, G-159) + LA.btn.2 «Шинэ сурагч» (11) = 20 of 22; LA.pan.1 reworded to match the verbs (26 / 21) |
| m-1 | Placeholders: STRIP.fld.time.10 -> .9 |
| m-2 | S4-07.pan.2 is a 3-line feedback string with «Чиний таамаглал: {P4b}» as line 1 (42 with the longest option / 40 / 35); «Үгүй.» dropped; section 16 row P4b updated |
| m-3 | S4-06.call.1 «Сорви (хожим)» |
| m-4 | «сорви»: S4-06.call.1 and NOTE.call.5 only on page 2 with S4-06.pan.1. «мкм»: S0-06.pan.1 moved before the press that first shows the unit - between the third and the fourth press, as SCENES c67724c places it (ruling R-7) |
| m-5 | Notes of CALM.pan.1, CALM.btn.1, CALM.pan.3, C2-01.pan.1 and section 18 state the decided default (4 text lines from the blockage on and in C2-01; two buttons in Scene 3); no string changed |
| m-6 | Value captions with the new value as BIG line: S1-01.cap.2 «Бодит хурд» / 41; S1-01.cap.3 «{F}× удаан» / «Зүрх бодит хурдаараа цохилсоор.» 31 (the factor with «орчим» is the note NOTE.note.23 at the change; F-151, F-152 amended to say so); S2-03.cap.1 «Секундэд {MO} сар» / 43 (PROV -> final); S4-01.pan.1 «Бодит хэмжээ» above its three lines; S4-04.cap.0 «Өсгөлт 100×» / 33. S0-06.cap.2-5 already had the form |
| m-7 | Section 18 table "Caption buttons": 8 captions carry the caption's button; S2-03.cap.4 (and S2-04.cap.0, same words) «Энэ нь ...» 33, S3-05.cap.0 swapped 38 / 29, S3-06.cap.3 line 2 «Эхлээд түргэн тусламж дуудаарай.» 32, S4-04.cap.0 33; the other captions with line 2 over 33 are listed with the reason they carry no button |
| m-8 | GLOSSARY G-042 declares the short form «булчин». Full form placed where a route meets the word first: S3-06.pan.2 (short route), S3-06.pan.4 (skip at part 1), S3-06.fbw.1 (demo), S4-06.pan.1 (short route with Scene 3 skipped), LOG.simp.15; S4-06.fig.1 now says «аврагдах хэсэг» (page 1 is the demo's only page). Main and DEEPEN-dropped routes meet the full form in S0-04.cap.1 |
| m-9 | Not this file (SCENES) |
| m-10 | S1-01.cap.3 now 43, S2-03.cap.1 58; LIFE.pan.3 (123 of 120) justified in section 18, with a fallback wording for the physician |
| m-11 | "Lines at the edge" rewritten with the 21 lines QA listed and the lines changed in this pass |
| F-164 | Ruling 3 re-worded (no words on any instrument; real speed in NOTE.note.25, S1-01.cap.3, LOG.simp.10; TAG.tag.1 unshown reserve); 3b "needle"; the CALM.pan.3 note and section 24 say "needle" |

Later in the same pass (coordinator messages after SCENES c67724c, UI_RULES J.9, S1 J.6, ART_BIBLE 7f902e3):
| Source | What was done |
|---|---|
| UI_RULES J.9 ruling 7, SCENES "Caption buttons" | Section 18 table of `btn:` marks for every caption-layout string; lines 2-3 of `next` / `tap` captions within 33: S0-06.fbr.1, S1-07.cap.1-3, S3-04.fbr.1, S3-08.cap.1, S4-04.cap.1, S4-05.cap.2 (and earlier S2-03.cap.4, S3-06.cap.3, S4-04.cap.0); hint lines S4-03.h1.1 (31), S4-04.h1.1 (29) |
| UI_RULES J.9 ruling 1, UI-95; coordinator default | S0-01.fld.1 «{FIT} Ө О Ү У» (digits and capitals only at SMALL); S0-01.pan.1 «Ижил тоотой картыг сонгоорой. Тоо, эсвэл / Ө/О, Ү/У ялгагдахгүй бол «Бүдэг» дараарай.» (40 / 42) |
| SCENES c67724c (I.8) | S0-06.pan.1 between the third and fourth press (demo: open point); S3-05.cap.0 a reserve row; Scene 3 route forms (demo with S3-01, S3-05.cap.2 only; skip form beside the diagram in the read-out slot); `route=demo5` in R-9 and the route names («богино үзүүлэх», LA.tmpl.1, TCH.tmpl.1) |
| S1 J.6; PERF_BUDGET after DC-020 | `{N}` examples 310 (Scene 1) and 520 (Scenes 2-3) at the DEFAULT tier P100; P50 fallback 640 / 1,000 (F-148: 78,375 / count); FACTS F-148, Simplification 1, the Numbers list and A-1 recomputed. S1-07 strings checked against its two forms (full shell at P100 and P50, still picture at P25; the reduced shell is withdrawn): they hold for both (no number, no form-specific wording) |
| ART_BIBLE X-23 | NOTE.note.27, NOTE.call.6, LOG.simp.18 (new); FACTS Simplification 35 |
| ART_BIBLE X-12, form (c) | LOG.simp.7 and FACTS F-084 cover the authored length of the Scene 3 deposit |
| UI-37 closed list | No SCRIPT string uses a character outside it (QA check 6 found only «×», «=», «/», «»», all now listed; the new strings use letters, digits, space, «. , ; : / ×» and guillemets) |

Counts after this pass: 449 strings (3 added, none withdrawn; S3-05.cap.0 reserve), PROV 90 / final 359, section 22
295 + 23 + 131.

Consistency review (docs/reviews/qa-2026-12-03-consistency.md), fixes in this file: S-1 stray pipes in S3-04.fbr.1 and
S3-08.cap.1 removed (8 cells again); S-2 ruling R-4 reworded (UI-37 lists «×» and «=»; only the font-glyph check
remains); S-3 S3-90.pan.2 Len 39 / 38 / 27; S-4 section 24 items (micrometre page on the demo, "healthy") marked closed,
and the S0-06.pan.1 gloss; S-5 FOOT.fld.mag (12 of 12 after UI-31's amendment), FOOT.fld.scale, NOTE.note.28 added, NOTE.note.8
restricted to Scene 4; C-8 TAG.tag.1 to .3 retired. Counts: 449 live + 3 retired rows; note 28, fld 21, tag 0; PROV 90 /
final 359; OVER 0.

## 26. Third pass, 2026-12-04: content review of the built Scenes 0-1 (T-005 step 3)

Input: `docs/reviews/bio-2026-12-04-T-005-scenes01.md` (this owner's review of every page of the main route,
`docs/research/evidence/T-005/pages/`). Hand counts, letter by letter. No new number; no digits 103 / 112.

| Row | What was done |
|---|---|
| `{GAP}` | Drawn as a baseline blank as wide as the longest answer, never «—» (the strip's "none" sign cued «байхгүй») |
| S0-06.cap.5 | `btn: next` ruled in (the build's "next" on the last-mark caption); no text change |
| S1-04.fbr.2 | Line 1 «Цагаан эс хайхад нэгийг ойр өнгөрүүлсэн.» (40) added: Simplification 30's steering clause on screen; covers ruling C-02 as built (S1 D.5: build placement and repeat) |
| S1-05.cap.1 | Line 2 «Будах товчийг дарж, бөөмийг нь хараарай.» (40): names the symbol target and the action |
| S1-05.btn.1, S1-07.btn.1 | Symbols accepted (glosses) |
| S1-05.card.2 | RETIRED (round nucleus = lymphocyte); S1-05.card.3 «Бөөр хэлбэртэй / бөөм» (14 / 4) added for the monocyte |
| S1-05.fbr.1, .fbr.2 | fbr.1 neutrophil only; fbr.2 is now the monocyte's whole page (30 / 39 / 20): a monocyte eats germs after it leaves the vessel (OpenStax 18.4) |
| STRIP.fld.scale.6 | «1 м=50 см» (9) added for a 2× heart model (F-177) |
| STRIP.fld.scale.5, .time.8, .thin.1, NOTE.note.7, NOTE.note.28 | Glosses: «Бодит хэмжээ» not for the 2× model; «Загвар» for the still marks 0-3 of Scene 0; «1/{N}» wherever thinned cells are drawn (never «—»), «1/1» in the S1-07 hold; note 7 for an empty 100× channel; note 28 only when PMAG differs from the strip by more than a quarter |

Counts after this pass: 451 live rows (S1-05.card.3, STRIP.fld.scale.6 added) + 4 retired (S1-05.card.2 joins the three
TAG rows); OVER 0. Section 20 gains T-22.

## 27. Fourth pass, 2026-12-04: caption lines beside the built button; T-006 preflight

Inputs: the `text-fits` failures measured on the built caption button (UI_RULES J.10 ruling 9: lines 2-3 of a `next` /
`tap` caption about 29 characters / 585.3 mm beside a button of up to 12.5 degrees), QA T-005 m-12, and this owner's
preflight of Scenes 2-5 (`docs/reviews/bio-2026-12-04-T-006-preflight.md`). Hand counts, letter by letter; the measured
audit is binding. No new number; no digits 103 / 112; no row added or retired.

| Row | What was done |
|---|---|
| S0-04.fbr.1 | Line 2 «Зүрхний урд талаар урууддаг.» (28; was 33, 624 mm): «доош» dropped (redundant with «уруудах»). Gloss now carries `NEW TERM «өмнөд уруудах салаа»` (the build sets it bold: re-measure line 1) |
| S1-01.cap.3 | BODY «Зүрх бодит хурдаар цохилсоор.» (29; was 31, 592.8 mm) |
| S1-07.cap.3 | Line 2 «Олуулаа давхцахаар цус улаан.» (29; was 33, 632.8 mm). Science, not only width: "billions overlap" overstated the overlap (about 20 cells along a 0.1 mm path already make it red, F-008); same word as S1-02.fbr.1 |
| S1-07.h1.1 | «Товчийг 2 секунд бариарай.» (26; was 33): hint line beside the button |
| S1-05.fbr.1 | Gloss: `NEW TERM «фагоцит»` (QA T-005 m-12) |
| S2-03.cap.4 | Rewrapped, no word changed: 37 / 26 (line 2 was 33) |
| S2-09.fbr.1 | Line 3 «чиглэлээ өөрчилдөг. Тэнд ихэвчлэн эхэлдэг.» (42): "usually" (F-052 "mainly") |
| S3-05.cap.3 | Line 2 «өвчтөнд цагаас өдөр хүртэл.» (27; was 32) |
| S3-06.cap.3 | «Энэ цаг хэзээ эхэлснийг мэдрэхгүй. Эхлээд / түргэн тусламж дуудаарай.» (41 / 25; line 2 was 32) |
| S4-03.cap.1, S4-03.h1.1 | «Салаа бүрд замаа сонгоорой.» (27), «Товч барихад утас урагшилна.» (28) |
| S4-04.cap.0 | BODY «Чиглүүлэгч утас тавигдсан.» (26; was 33) |
| S4-04.cap.3 | «Бодит баллоныг ихэвчлэн 15-30 секунд / хийлдэг. Энд товчилсон.» (36 / 23): "usually" (F-123 "most operators") |
| NOTE.call.2 | «Цус авдаг» (gets blood; was «Амьд» "alive", which the at-risk muscle also is) - ART_BIBLE X-11's word |
| NOTE.call.7 | ADDED «Хүчилтөрөгчгүй, / сэргэж болно» (15 / 12): X-11's "gets no oxygen - can still recover", missing until now |
| S4-01.pan.1 | BIG line «Өсгөлт {PMAG}× орчим» (was «Бодит хэмжээ»): a screen picture large enough for the fork targets is not life size; STRIP.fld.scale.5 and the section 12 header restricted to a truly life-size picture |
| LOG.simp.6 | «Өөр өөр өсгөлт ашигласан.» (was "two magnifications") |
| Section 18 | Button table counts; the 33 of C.2a rule 7 superseded by J.10 ruling 9; the wide «Барихгүй дарах» button flagged |
| Section 20, 21 | T-11 updated, T-23 added; the physician list names S4-04.cap.3 and the S4-07 map |

Counts: 452 live rows (NOTE.call.7 added; call 14) + 4 retired; OVER 0. `src/lesson/strings.js` must be regenerated
(`node tools/strings-from-script.mjs`; its `--check` fails until then, since the hash covers the whole file).

## 28. Fifth pass, 2026-12-04: review of the built Scene 2-4 visuals (T-006 Wave 3A)

Input: `docs/reviews/bio-2026-12-04-T-006-visuals.md`. One row added, no row changed or retired, no number added.

| Row | What was done |
|---|---|
| NOTE.call.8 | ADDED «Хялбарчилсан / зураг» (12 / 5), PROV: the Scene 4 artery picture is a drawn simplified picture (FACTS Simplification 38, F-160). The Mongolian biology teacher reads the word (section 20) |

Rulings that change no string but bind the placement of existing ones: S2-04 while the cell rolls - NOTE.note.7
«Цусны урсгалыг нуусан.» takes turns with NOTE.note.15 (the flow is hidden for the roll, FACTS F-153 ruling B-3).
Not done in this pass (routed here by T-006 API notes, not part of this review): the four 43-character lines that
overflow by 0.5-2.6 mm (S2-02.pan.1, S2-09.pan.1, S5-01.fbw.1, LIFE.pan.3).

Counts: 453 live rows (call 15) + 4 retired; OVER 0. `src/lesson/strings.js` must be regenerated again.

## 29. Sixth pass, 2026-12-04: four overflowing lines; review of the Scenes 2-3 preview as built

Inputs: T-006 API notes (four 43-character lines overflow the built panel by 0.5-2.6 mm with the real font; measured
budget 42) and `docs/reviews/bio-2026-12-04-T-006-preview.md`. Hand counts, letter by letter; `audit:text-fits` is
binding. No row added or retired; no number added or changed; no digits 103 / 112 touched.

| Row | What was done |
|---|---|
| S2-02.pan.1 | Line 1 «Энэ ханад 30 жилд өөх хуримтлагдана.» (36; was 43): «30 жилийн турш» -> «30 жилд», same meaning |
| S2-09.pan.1 | «Хуримтлал хаана ихэвчлэн эхэлдэг вэ?» (36; was 43): "usually" replaces "most easily" - F-052's "mainly", the word of S2-09.fbr.1 |
| S5-01.fbw.1 | «Хүрээлсэн хоёр картыг сольж үзээрэй.» (36; was 43) |
| LIFE.pan.3 | Line 1 «Зарим хүн цээжээр өвдөлгүй шигдээс болдог:» (42; was 43): G-078's verb in its "without" form; fallback (40) in the gloss. Page total 122 of 120, still justified (section 18) |
| S3-06.cap.3 | Line 1 «Үлдсэн хугацааг хэн ч мэдэхгүй. Эхлээд» (38; was 41): preview review M-3 - the old line could be read as "a heart attack is not felt" |

Proposed, NOT applied (minor; the lesson owner decides whether it rides with this regeneration): S2-04.fbr.1 line 2
«Нэмэлт нэр: макрофаг.» -> «Нэмэлт: энэ эсийг макрофаг гэдэг.» (33) - after the phagocytosis sentence "additional name"
can be read as a second name for the swallowing (preview review m-6).

Counts: 453 live rows + 4 retired; OVER 0. `src/lesson/strings.js` must be regenerated (`node tools/strings-from-script.mjs`).

## 30. Seventh pass, 2026-12-04: review of Scenes 4-5 as built (and C2-01, the Scene 3 map)

Input: `docs/reviews/bio-2026-12-04-T-006-scenes45.md` (the preview captures `fin-dev_play-preview_1-limit_2200-pages_1-
wrong_1--115` to `--186`) and the lesson-designer's open asks. Hand counts, letter by letter; `audit:text-fits` is
binding. No number added or changed; no digits 103 / 112 touched.

| Row | What was done |
|---|---|
| `{CM}` | Placeholder added: 100 / the picture's magnification, computed |
| STRIP.fld.scale.7 | ADDED «1 м={CM} см» (9 with «25»): the scale value while the Scene 4 artery picture is the one exhibit in view (R-3) |
| FOOT.fld.scale.2 | ADDED «{BAR} мм» (5 with «20»): the millimetre foot as its own row (R-1); FOOT.fld.scale's gloss points to it |
| NAV.h2.1 | ADDED «Барихгүй дарахыг сонгоорой.» (27), kind `h2` (declared in "How to read"): the hint-2 line of every hold step, naming the tap tab with MENU.menu.16's words (R-2). PROV (G-167) |
| S4-09.pan.1 | «Ойроос харъя: стентийн торны нэг саваа / 8-10 улаан эсийн зузаантай.» (38 / 27): "back to the cell magnification" named 20 000× over a figure drawn at 1 000× (m-9) |
| STRIP.fld.thin.2 | Gloss: also Scene 3 from the replay on and C2-01 (no flowing cells drawn; the clot is a mass, not a thinned population) (R-7) |
| Section 5 sums, section 12 header | Row 1 for the picture alone: 2 + 9 + 9 + 1 = 21; the strip follows the exhibit in view; NOTE.note.28 only for figure pages at another magnification; NOTE.call.1 on the cut model, NOTE.call.8 on the picture (R-4, R-5) |

Counts: 456 live rows (fld 24: 22 + STRIP.fld.scale.7 + FOOT.fld.scale.2; h2 1) + 4 retired; OVER 0.
PROVISIONAL-human: NAV.h2.1 joins. `src/lesson/strings.js` must be regenerated (`node tools/strings-from-script.mjs`);
`src/scenes/scene1.js` and `src/scenes/scene4.js` then pass `STRINGS['NAV.h2.1']` as `tabLine` instead of MENU.menu.16.
Section 20 (Mongolian biology teacher) gains: NAV.h2.1 (is the accusative «дарахыг» natural after a label word?) and
S4-09.pan.1 («Ойроос харъя»).

## 31. Eighth pass, 2026-12-05: Update 01 round 1 - Bat and his grandfather replace Dorj; Scene 3 as a "what if"

Inputs: `MASTER_PROMPT_UPDATE_01.md` (D-018, U-1), task T-007 Wave A round 1, FACTS group K (F-183 to F-193), GLOSSARY
group 11 (G-170 to G-184) and section 3 (the story people), `docs/reviews/bio-2026-12-05-U01-corrections.md`. Row ids are
kept. Hand counts, letter by letter; `audit:text-fits` is binding. No digits 103 / 112 touched. NO rows for the new steps
of Update 01 (model room, cutaway, two hearts, fragments, build-the-model, mission line): they come in round 2 from the
lesson-designer's draft `docs/lesson/U01-new-lines-draft.md`, reviewed into this file.

| Row | What was done |
|---|---|
| S0-04.pan.1 | Bat, his grandfather's narrowing, «Зохиомол хүмүүс», "help Bat explain" (41 / 42 / 39; was 2 lines). THREE lines now: `src/scenes/scene0.js` reads `lines('S0-04.pan.1')`, so the panel must have room for a third BODY line (explain layout) |
| S0-04.card.1, .card.2 | «Нас: 65» (F-183); card 2 unchanged, gloss: chest pain on effort (F-187) |
| S2-01.cap.1 | «Батын өвөө 15 настай байхад чамтай чацуу, / бие нь зүгээр. Ханын дотрыг хараарай.» (41 / 37): «Тэр 15 настай» would now mean Bat |
| S2-05.pan.1 | «Батын өвөөгийн бие зүгээр хэвээр» (line 3: 41) |
| S2-07.call.1 | «Өвөөгийн зам» (12, one line: one key in the build) |
| S2-90.pan.1 | «50 жилийн дараа» (15 to 65) |
| S3-01.pan.1 | The "what if" frame: «Бүрхүүл хагарвал яах вэ? Эмч нар үүнээс / сэргийлэхийг хичээдэг. Загвараар үзье: / цусны бүлэн (тромб) үүснэ. Хэн ч өвдөхгүй.» (39 / 38 / 42) - model, nobody in pain and the clot's first use kept |
| S3-05.cap.4, S3-91.pan.4 | line 2 «Батын өвөөгийн зүрх цохилсоор.» (30; was 29 - re-run `text-fits` on S3-05.cap.4, fallback in its gloss) |
| S3-06.pan.3 | Conditional call question about Bat's grandfather (39 / 40) |
| S3-90.pan.1, .pan.2 | «Загварт» frames the teacher-skip bridge; Bat's grandfather; F-113's line kept as «Ийм бүлэнгүйгээр ч шигдээс болдог.» (42 / 41 / 12; 39 / 41 / 28) |
| S4-07.pan.3 | Bat's grandfather; the question looks forward: «Одоо юу үүнийг удаашруулж болох вэ?» (40 / 39 / 35) |
| LOG.simp.13 | Invented people, typical story, the crack part a «хэрэв» model (38 / 33 / 39; was 2 lines - the log page reader must take a third line) |
| CALM.pan.3 | «Батын өвөөгийн зүрх цохилсоор байна.» (line 2: 36) |
| Glosses only | MENU.menu.5, C1-01.pan.1, S3-06.cap.3, S5-02.pan.1 (Dorj -> Bat's grandfather); "How to read" ages; section 9 age read-out (15 ... 65); section 20 T-14 |

Counts: 456 live rows + 4 retired (unchanged: no row added or retired); OVER 0. Rows with a changed number of lines:
S0-04.pan.1 (2 -> 3) and LOG.simp.13 (2 -> 3); S2-07.call.1 stays one line. `src/lesson/strings.js` must be regenerated
(`node tools/strings-from-script.mjs`) - not run by this agent; after it the keys `S0-04.pan.1/3` and `LOG.simp.13/3`
exist and the consumers must show them. Dependents outside this file: SCENES (B.1 hook "a man of 52", S2 age marks,
S2-90 "37 years"), CONCEPT, the teacher guide, SOUND_LIST cue texts naming Dorj, the sim's age schedule (F-153, F-183).

## 32. Ninth pass, 2026-12-05: Update 01 round 2 - the lesson-designer's new lines, reviewed

Inputs: `docs/lesson/U01-new-lines-draft.md` (67 lines; retired by this pass - this section is now the only source),
`docs/lesson/SCENES.md` part U (sixth revision), D-018 to D-024, FACTS F-183 to F-194 as amended in round 2, GLOSSARY
G-170 to G-185. Review and every change to the designer's wording: `docs/reviews/bio-2026-12-05-U01-round2.md` part 1.
Draft ids are kept. Lengths: the draft's script counts for lines taken unchanged (placeholders counted as their literal
text); lines rewritten here were counted by hand, letter by letter - `audit:text-fits` is binding. Every row below is an
AI agent's Mongolian: ALL need the biology teacher's read; the rows a physician must also read are listed at the end.

Result: 67 draft lines - 56 approved as written (6 of them with a usage condition in the gloss), 11 rewritten, 0
vetoed - plus 4 rows of this reviewer (NOTE.note.35, STRIP.fld.scale.8, S5-03.btn.1, CALM.pan.5) = 71 new rows.

### 32.1 The model room, the strip, the step badges

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| ROOM.ttl.1 | ttl | Загварын өрөө | 13 | The model room: title of Scene 0 (and MENU.menu.4) | - | G-184* | PROV |
| ROOM.cap.1 | cap | Өсгөлт {MMAG}×<br>Загварын өрөөнд буцлаа. | 14 / 23 | CAPTION WITH A VALUE (UI-52 (c)): BIG line = the magnification of the step's ACTIVE exhibit; back in the model room. Line 1 of the first caption after each return (S2-02, S2-11, S3-11). CONDITION (review part 1, L-1): at S2-02 and S2-11 the active exhibit is the cutaway (40); at S3-11 it is the HEARTS (their own value, art K.3.1: 3) - never «40×» over a step about the hearts | F-185, F-177 | G-124, G-184* | PROV |
| NOTE.note.30 | note | Загварт эс, ялтсыг {CN} дахин томруулж зурсан. | 46 (44 with «43») | REWRITTEN (designer: «Эсийг {CN} дахин том, бодитоос цөөн зурсан.»). In the model, cells and platelets are drawn CN times enlarged. «Загварт» says the factor is against the MODEL (without it a student reads "20 times larger than real"); platelets written out (Ruling P point 4); «томруулж» is G-125's verb. The "far fewer" half is NOTE.note.35, shown in turn. Strip note while the cutaway is the active exhibit; within the 49 fit, at the 44 plan with a two-digit N | F-185 | G-125, G-133, G-005, G-007 | final |
| NOTE.note.35 | note | Бодит цусанд эс, ялтас үүнээс хавьгүй олон. | 43 | NEW (this reviewer): in real blood there are far more cells and platelets than this. Takes turns with NOTE.note.30 while the cutaway is the active exhibit (F-185 label, Simplification 39) | F-185, F-011 | G-005, G-007 | final |
| NOTE.note.32 | note | Загвар бүр өөрийн өсгөлттэй. | 28 | Each model has its own magnification: when the hearts and the cutaway are both in view and no class-(a) note is due (ruling on N-7: row 1 of the strip follows the active exhibit; each stand carries its digits plate) | F-185, F-177 | G-124, G-133 | final |
| NOTE.note.33 | note | Загварт: хэрэв бүрхүүл хагарсан бол. | 36 | In the model: if the cap had cracked. Standing note while the grandfather's heart is in state (c) or (d). D-040 (2026-12-07, section 39): on route V also at level L1 whenever the IN-BODY heart is in state (c), (c) reopened or (d), at least every other turn of the strip (V.note.14 and the overlay notes take the turns between); never at L0 | Simplification 44 | G-071*, G-180 | PROV |
| NOTE.note.31 | note | Загвар: хэр бага нь хүн бүрд өөр. | 33 | Model: how much less differs from person to person. While the patient's gauge is shown (S3-11, S4-06) | F-189 | - | final |
| NOTE.note.34 | note | Булчин доторх нарийн судсыг томруулав. | 38 | The very small vessels in the muscle are drawn enlarged. While the receiving vessels are drawn (inset or lens) | F-190 | G-125 | final |
| STRIP.fld.time.10 | fld | Хэдэн сарын дараа | 17 | Time value of heart state (d): months later (the scar takes weeks to months; the stent is placed within hours) | F-192 | - | final |
| STRIP.fld.scale.8 | fld | 1 м={MM} мм | 9 with «25» | NEW (this reviewer): scale value of the cutaway: 1 m of the model = MM mm of real artery (25 at 40×; no decimal, R-5). Same form as STRIP.fld.scale.1-7. Row 1 in the room with the cutaway: «40×» 3 + 9 + «1 000× удаан» 12 + no thinning value = 24 of 36 | F-185 | - | final |
| STEP.ttl.1 | ttl | Алхам 1: Цус, холестерин | 24 | REWRITTEN (designer: «Алхам 1: Холестерин»). Step 1: blood, cholesterol. Title of the S1-02 name question and of S2-03.pan.1. Reason: over the question "What is this?" with red cell / white cell / platelet as answers, "Step 1: Cholesterol" invites the teacher's-slide misconception that cholesterol (fat cells) is one of the blood cells (correction 1); «Цус» first keeps both halves of her step | F-071 | G-001, G-064, G-143 | final |
| STEP.ttl.2 | ttl | Алхам 2: Ханан дахь өөх | 23 | Step 2: fat in the wall (title of S2-02 at the model) | F-070 | G-030, G-065, G-143 | final |
| STEP.ttl.3 | ttl | Алхам 3: Хагарал, бүлэн | 23 | Step 3: crack, clot. RULING L-5: the TITLE of S3-01 (S3-01.ttl.1 retired from that page; the menu keeps MENU.menu.7). «бүлэн» stands above its first-use form on the same page, as the old title did | F-099 | G-074, G-086, G-143 | final |
| STEP.ttl.4 | ttl | Алхам 4: Хоёр үр дагавар | 24 | Step 4: two outcomes (the teacher's words); BIG line 1 of S3-12.cap.1 | F-190, F-191 | G-143 | final |
| STEP.ttl.5 | ttl | Алхам 5: Загвар, зөвлөгөө | 25 | Step 5: model, advice; title of S5-05.pan.1 | - | G-133, G-143 | final |
| CALM.pan.5 | pan | Загвар түр зогссон.<br>Батын өвөөгийн зүрх цохилсоор байна. | 19 / 36 | NEW (this reviewer; SOUND_LIST FN-U-S5): the ROOM form of CALM.pan.3 - the model is paused; Bat's grandfather's heart keeps beating. On every calm panel in the model room from S3-05 to the end of S4-06 (where the frozen hearts would otherwise read as stopped); CALM.pan.3 stays the form inside the capsule. A sentence about the invented patient: no "usually" (F-164) | F-164 | G-133 | final |

### 32.2 Scene 0: the dial, the two hearts, the cutaway

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| S0-06.cap.6 | cap | Өсгөлт {MMAG}×<br>Энд загварт люмен {LW} см өргөн. | 14 / 32 | REWRITTEN line 2 (designer: «Загварт люмен {LW} см өргөн.»). The dial's first mark is the cutaway: magnification M; here, in the model, the lumen is LW cm wide (12 at 40×). «Энд» ("here"): the descent starts at the upstream station, where the lumen is 3.0 mm; at the plaque's throat the model's lumen is far narrower. Replaces S0-06.cap.3 on every route | F-185, F-029 | G-124, G-037, G-133 | final |
| S0-07.cap.1 | cap | Зүүнд эрүүл зүрх. Баруунд Батын өвөөгийн<br>зүрх. Цусан хангамжийн товчийг дараарай. | 40 / 40 | Left: a healthy heart. Right: Bat's grandfather's heart. Press the blood-supply button (a drop on the heart pad) | - | G-178, G-179 | final |
| S0-07.h1.1 | h1 | Дусал зурсан товчийг дараарай. | 30 | Press the button with the drop. | - | - | final |
| S0-07.fbr.1 | fbr | Амарч байхад хоёр зүрхэнд цус хүрэлцэнэ,<br>нарийсалтай ч гэсэн. | 40 / 20 | At rest both hearts get enough blood, even with the narrowing. | F-187, F-065 | G-177*, G-061 | PROV |
| S0-07.pan.1 | pan | Өвөө шатаар өгсвөл зүрхний булчинд нь юу<br>болох вэ? Таамаглаарай. | 40 / 23 | P0h. If grandfather climbs the stairs, what happens in his heart muscle? Make a guess. («Өвөө»: Bat named on S0-07.cap.1) | - | G-042, G-176*, G-142 | PROV |
| S0-07.ans.1 | ans | Хоёр зүрх адил хангалттай цус авна | 34 | Both hearts get enough blood, the same | - | - | final |
| S0-07.ans.2 | ans | Нэг хэсэгт нь цус хүрэлцэхгүй | 29 | One part of his heart does not get enough (the key) | F-187 | G-179 | final |
| S0-07.ans.3 | ans | Нарийсал нь бөглөрөл болно | 26 | REWRITTEN (designer: «Амарч байхаасаа бага цус авна», "it gets less blood than at rest"). The narrowing becomes a blockage: the misconception of correction 6, which S0-07.pan.2 answers. The designer's option could not be scored false (behind a very tight narrowing the inner layer may get less on effort; FACTS F-187 round 2) | F-187 | G-061, G-062 | final |
| S0-07.cap.2 | cap | Шатны товчийг дараарай. | 23 | Press the stairs button (steps symbol; G-176's button name «Шатаар өгсөх») | - | G-176* | PROV |
| S0-07.fbr.2 | fbr | Чиний таамаглал: {P0h}<br>Шатаар өгсөхөд зүрх илүү их цус шаардана.<br>Нарийссан судас бүгдийг хүргэж чадсангүй. | 22 / 41 / 41 | REWRITTEN lines 2-3 (designer: «...зүрх илүү их цус хэрэгтэй.» / «Нарийссан судас түүнийг хүргэж чадсангүй.»). You predicted: ... On the stairs the heart requires more blood. The narrowed artery could not deliver all of it. Line 2: «зүрх ... хэрэгтэй» lacks the dative («зүрхэнд», which makes 44); «шаардана» ("requires") fits. Line 3: "could not deliver it" said NONE of the extra arrived; at 70-80 % some reserve is left (F-065), so "not all of it". Demo form: lines 2-3 only | F-187, F-188, F-184 | G-176*, G-061 | PROV |
| S0-07.pan.2 | pan | Тиймээс шатаар өгсөхөд цээж нь өвддөг.<br>Нарийсал нь бөглөрөл гэсэн үг биш. | 38 / 34 | REWRITTEN line 1 (designer: «Тиймээс шатаар өгсөхөд цээж өвдөнө.»). That is why HIS chest hurts on the stairs. A narrowing does not mean a blockage. «нь» makes it the grandfather's symptom, not "stairs make chests hurt". The rest half ("the pain goes with rest") is deliberately NOT said to students: the life message is "do not wait to see if it passes" (S5-02, F-137); the teacher guide carries it (FACTS F-187 round 2) | F-187 | G-078, G-061, G-062 | final |
| S0-07.cap.3 | cap | 1 баруун титэм судас 2 зүүн титэм судас<br>3 тойрох салаа 4 зүүн өмнөд уруудах салаа | 39 / 41 | REWRITTEN line 2 (designer: «...4 өмнөд уруудах салаа», 36). Legend of the heart's digit markers (free tool "labels"): 1 right coronary artery, 2 left coronary artery, 3 circumflex branch, 4 left anterior descending branch - «зүүн» added: G-028's short form. NO second legend page: the diagonal and septal branches are not named on screen (G-185, ruling L-3); the diagonal branches are drawn without digits. CONDITION: the tool is offered only after S0-04.fbr.1 on the route (the first use of «өмнөд уруудах салаа»), so not on the short route or the demo | F-027 | G-026, G-027, G-028, G-039 | final |
| S0-09.cap.1 | cap | Батын өвөөгийн титэм судсыг уртааш зүссэн<br>загвар. Урсгалыг ажиглаарай. | 41 / 28 | Bat's grandfather's coronary artery as a lengthwise cut model. Watch the flow. (btn: next; G-174 first-use form) | F-185 | G-174*, G-026 | PROV |
| S0-09.fbr.1 | fbr | Энэ хэмжээнд бодит цус битүү улаан,<br>эс нь харагдахгүй. | 35 / 18 | REWRITTEN (designer: «...бодит цус бараан улаан,»). At this scale real blood is opaque red; its cells cannot be seen. Shown when «Бодит цус» (S1-07.btn.1 reused) is pressed. "Dark red" was false for an artery (F-010: oxygen-rich blood is bright red; "never draw arterial blood dark") - the error was this reviewer's own F-185 wording, now corrected. «битүү» ("solid, not see-through"): teacher question 29 | F-185, F-011, F-010 | G-131 | final |
| S0-09.cap.2 | cap | Томруулагчийг тэмдэглэсэн газар руу<br>чиглүүлээд дараарай. | 35 / 20 | Aim the magnifier at the marked spot and press. | - | G-175* | PROV |
| S0-09.h1.1 | h1 | Загварын дугуй тэмдэг рүү чиглүүлээрэй. | 39 | Aim at the round mark on the model. | - | G-133 | final |
| S0-09.fbr.2 | fbr | Томруулагч энэ газрыг эсийн хэмжээнд<br>харуулна. Одоо тийшээ орно. | 36 / 27 | `btn: next` (shown as a caption, section 34: line 2 was «харуулж байна. Одоо тийшээ орно.» 32, measured 612.7 mm over the 585.3 beside the button; «харуулна», the plain present, says the same). The magnifier shows this spot at the size of cells. Now we go there. The lens carries its OWN strip values (its computed magnification, about 3,000×, F-185 (g); never "20 000×") | F-185, F-143 | G-175* | PROV |

### 32.3 Scene 2 at the model (S2-11)

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| S2-11.cap.1 | cap | Насны тохируулгыг дөрвөн удаа дараарай.<br>Загварыг ажиглаарай. | 39 / 20 | Press the age dial four times (marks 35, 45, 55, 65). Watch the model. | F-183, F-153 | G-139 | final |
| S2-11.cap.4 | cap | Насны тохируулгыг хоёр удаа дараарай. | 37 | ROUTE VARIANT, jury demo: from mark 45, two presses (55, 65); takes the role of S2-05.cap.5 | F-183 | G-139 | final |
| S2-11.cap.2 | cap | Өнөөдөр: нарийн хэсэгт цус хамаагүй<br>хурдан урсана. | 35 / 14 | Today: in the narrow part the blood flows much faster. (mark 65, after S2-06.cap.1) | F-186, F-064 | G-056 | final |
| S2-11.fbr.1 | fbr | Нарийслын цаана, хананы дэргэд цус<br>удааширч, буцаж эргэнэ. | 34 / 23 | Just after the narrowing, near the wall, the blood slows and turns back. Shown ONLY inside the magnifier lens (D-020 (2)); free tool. CONDITION: while it is shown the strip note is NOTE.note.3 «Хоолойд хэмжсэн, амьд титэм судсанд биш.» (the scope words of F-186) | F-186 | G-055 | final |
| S2-11.cap.3 | cap | Томруулагчийг бүрхүүл рүү чиглүүлээрэй. | 39 | Aim the magnifier at the cap. (the lens then holds S2-06.cap.2) | F-086 | G-071*, G-175* | PROV |

### 32.4 Scene 3 at the model (S3-11, S3-12)

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| S3-11.cap.1 | cap | Загварт: бөглөрлийн дараах зүрх.<br>Өвөөгийн зүрхийг сонгоорой. | 32 / 27 | In the model: the heart after the blockage. Select grandfather's heart. (After ROOM.cap.1 with the HEARTS' magnification; «Өвөөгийн»: Bat named earlier in Scene 3 on every route that reaches S3-11) | F-189 | G-180, G-062, G-178 | final |
| S3-11.fbr.1 | fbr | Бөглөрлийн цаадах булчин бараг агшихгүй.<br>Эрүүл зүрхнээс бага шахна. | 40 / 26 | `btn: next` (shown as a caption beside the hearts, section 34: line 2 was «Нэг цохилтод эрүүл зүрхнээс бага шахна.» 39, measured 723.8 mm over 585.3). "Per beat" now stands only on the gauge beside each heart («Нэг цохилтод шахах цус», G-172), which the student reads with this line; the comparison with the healthy heart, the point of the round-2 rewrite, is kept. Shorter line 2: the muscle beyond the blockage barely contracts; it pushes less than the healthy heart. Earlier history: REWRITTEN line 2 (designer: «Зүрх нэг цохилтод бага цус шахаж байна.»). The muscle beyond the blockage barely contracts. Per beat it pushes less than the healthy heart. «бага цус» alone reads "little blood"; F-189's model is about two thirds; "less than the healthy heart" is the comparison the gauges show. The gauge's own words «Нэг цохилтод шахах цус» name the blood | F-189, F-188, F-184 | G-181, G-172* | PROV |
| S3-12.cap.1 | cap | Цагийн тохируулгыг дарж, бүлэн жижиг<br>байх үеийг үзээрэй. | 36 / 19 | Press the time dial and see the time when the clot was still small (a partial clot with blood flowing past). BIG line 1 before it: STEP.ttl.4 | F-190 | G-139, G-086 | final |
| S3-12.fbr.1 | fbr | Хэлтэрхий (эмбол) урсгалаар булчинд орж,<br>нарийн судсыг бөглөж болно. | 40 / 27 | NEW TERM «эмбол» (G-084, first use; the bracket form as «(тромб)»). `btn: next` (shown as a caption, section 34: was «Жижиг хэлтэрхий (эмбол) урсгалаар явж, / булчин доторх нарийн судсыг бөглөж болно.» 38 / 41, line 2 measured 777 mm over 585.3). A fragment (embolus) can go with the flow into the muscle and block very small vessels. «Жижиг» dropped (the step shows a small clot and its fragment; size is not the claim); "with the flow", "into the muscle", "very small vessels" and "can" kept. NOTE.note.34 «Булчин доторх нарийн судсыг томруулав.» stands on the strip at the same time | F-190 | G-084, G-170* | PROV |
| S3-12.cap.2 | cap | Дахин дараарай: өөр нэг жижиг хагарал. | 38 | Press again: another small crack (one whose clot does not block). | F-191 | G-074 | final |
| S3-12.fbr.2 | fbr | Ийм хагарал эдгэрч болно. Бүлэн хучигдаж,<br>хуримтлал нэг алхам зузаарна. | 41 / 29 | `btn: next` (shown as a caption, section 34: was «Жижиг хагарал эдгэрч болно. Бүлэн нь / хучигдаж, хуримтлал нэг алхам зузаарна.» 36 / 39, line 2 measured 730.7 mm over 585.3). «Ийм» ("such a") points back to S3-12.cap.2's «өөр нэг жижиг хагарал», so it is still the SMALL crack that can heal, never any crack; «нь» dropped (same meaning). Line 2 at 29: about 545 mm by the row's own measured width per letter; the audit decides; if it fails, return the row to this reviewer (dropping «нэг» is not approved: "one step" ties to the step badges). Was: A small crack can heal. The clot is covered over and the deposit grows a step thicker. (teacher question 30: «алхам» against the badges) | F-191, F-088 | G-171*, G-067 | PROV |
| S3-12.pan.1 | pan | Хуримтлал ингэж алхам алхмаар томорч<br>болно. Хүн үүнийг мэдрэхгүй байж болно. | 36 / 39 | A deposit can grow like this, step by step. A person may not feel it. (never "it healed, so it is safe") | F-088, F-191 | G-067 | final |

### 32.5 Calm pause 2, Scene 4, Scene 5

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| C2-01.pan.3 | pan | Дараа нь эмч нар бөглөрсөн судсыг хэрхэн<br>нээдгийг харна. | 40 / 15 | Next you will see how doctors open a blocked artery. (replaces C2-01.pan.2) | - | G-062 | final |
| S4-06.cap.3 | cap | Зүүнд эрүүл зүрх. Баруунд Батын өвөөгийн<br>зүрх. | 40 / 5 | ROUTE VARIANT, routes without S0-07: left a healthy heart, right Bat's grandfather's heart. | - | G-178 | final |
| S4-06.cap.2 | cap | Батын өвөөгийн зүрхийг сонгож, эрүүл<br>зүрхтэй харьцуулаарай. | 36 / 22 | REWRITTEN (designer: «Өвөөгийн зүрхийг сонгоод, эрүүл зүрхтэй / харьцуулаарай.»). Select Bat's grandfather's heart and compare it with the healthy heart. On the main route this is the FIRST mention of the grandfather in Scene 4, so he is named through Bat (GLOSSARY section 3: a bare «өвөө» never comes first) | F-189 | G-178 | final |
| S4-06.fbr.2 | fbr | Сорвитой хэсэг агшдаггүй. | 25 | The part with the scar does not contract. (after S4-06.pan.1, the scar's first use; time value STRIP.fld.time.10) | F-192, F-128 | G-081*, G-181 | PROV |
| S4-10.pan.1 | pan | Ховдлыг хөндлөн зүссэн загвар. Сорви<br>цайвар, арай нимгэн, агшдаггүй. | 36 / 31 | EXTRA. The ventricles cut across. The scar is pale, a little thinner, and does not contract. (extent and thickness: FACTS F-192 round 2) | F-192 | G-043, G-174*, G-081*, G-181 | PROV |
| S5-05.pan.1 | pan | «Хэрэв» гэсэн загвар дууслаа.<br>Өнөөдөр Батын өвөөгийн судас нарийссан ч<br>бөглөрөөгүй. | 29 / 40 / 12 | REWRITTEN (designer: «Загвар дууслаа. Өнөөдөр Батын өвөөгийн / судас нарийссан ч бөглөрөөгүй.»). The "what if" model is over. Today Bat's grandfather's artery is narrowed, not blocked. «Загвар дууслаа» alone ("the model is over") clashes with the next page, where the student BUILDS a model, and with the cutaway that stays in view; «"Хэрэв" гэсэн загвар» is LOG.simp.13's name for it (G-180). Title STEP.ttl.5; explain layout, 3 BODY lines; hearts in state (a), no scar | F-187, F-192 | G-180, G-061, G-062 | final |
| S5-05.cap.1 | cap | Батад туслаарай: дараагийн хэсгийн савыг<br>түүхийн дарааллаар сонгоорой. | 40 / 29 | Help Bat: choose the bin of the next piece in story order. (no word on a bin) | - | G-183 | final |
| S5-05.name.1 | cap | Холестерин | 10 | Name of the hovered bin, the caption's third line (G-183) | F-071 | G-064 | final |
| S5-05.name.2 | cap | Цагаан эс | 9 | As above | F-073 | G-006 | final |
| S5-05.name.3 | cap | Ялтас | 5 | As above (never a cell, Ruling P) | F-100 | G-007 | final |
| S5-05.name.4 | cap | Фибрин | 6 | As above | F-106 | G-089 | final |
| S5-05.name.5 | cap | Улаан эс | 8 | As above | F-107 | G-005 | final |
| S5-05.name.6 | cap | Судасны хана | 12 | As above: the pre-placed wall (never «утас», G-183) | - | G-030 | final |
| S5-05.fbr.1 | fbr | Холестерин ханан дотор нэвтэрч үлдлээ. | 38 | Cholesterol passed into the wall and stayed (the piece is accepted only inside the wall) | F-071, F-070 | G-064 | final |
| S5-05.fbr.2 | fbr | Цагаан эс хананд орж, өөх залгиж үлдлээ.<br>Дээр нь бүрхүүл үүслээ. | 40 / 23 | The white cell went into the wall, swallowed fat and stayed. A cap formed over it. | F-073, F-079 | G-006, G-071* | PROV |
| S5-05.fbr.3 | fbr | Бүрхүүл хагарч, ялтас хагаралд наалдлаа. | 40 | The cap cracked and platelets stuck to the crack. | F-099, F-101 | G-071*, G-007, G-074 | PROV |
| S5-05.fbr.4 | fbr | Фибриний утаслаг бүлэнг бэхэллээ. | 33 | Fibrin threads fastened the clot. | F-106 | G-089, G-086 | final |
| S5-05.fbr.5 | fbr | Улаан эс баригдаж, люмен бөглөрлөө. | 35 | Red cells were caught and the lumen was blocked. | F-107 | G-005, G-037 | final |
| S5-05.fbw.1 | fbw | Түүхэнд юу түрүүлж болсныг санаарай. | 36 | Remember what happened first in the story. | - | - | final |
| S5-05.h1.1 | h1 | Эхлээд юу ханан дотор орсныг санаарай. | 38 | Remember what went into the wall first. CONDITION: hint 1 only while the FIRST piece is pending (later it would point at the wrong piece); for the later pieces hint 1 is S5-05.fbw.1 | - | G-030 | final |
| S5-05.pan.2 | pan | Чи загвараа угсарлаа.<br>Ангидаа үүнийгээ тайлбарлаарай. | 21 / 31 | You have built your model. Explain it in class. | - | G-133 | final |
| S5-03.ttl.1 | ttl | Батын зөвлөгөө | 14 | Bat's advice (title of the merged S5-03) | F-193 | - | final |
| S5-03.pan.2 | pan | Бат 15 настай, чамтай чацуу. Түүний<br>амьдралд нэг зүйлийг сольж, гүйлгээрэй. | 35 / 39 | Bat is 15, your age. Switch one thing in his life and run the model. CONDITIONS (review part 2, S-6): the button is S5-03.btn.1, never S2-07.btn.1 ("run to today" is false for a 15-year-old); the cards never show Bat as a smoker (the change is towards the healthier choice: never starting, less salt, more movement); the unchanged path ends in a TYPICAL deposit for 65, never the grandfather's tight narrowing; S2-07.fig.1 stands with the run | F-193, F-097(label), F-130, F-077 | G-106 | final |
| S5-03.btn.1 | btn | 65 нас хүртэл гүйлгэх | 21 | NEW (this reviewer): run to age 65. The page turn of the card layout, alone in its button row (24). Replaces S2-07.btn.1 in S5-03 | F-183 | - | final |
| S5-03.call.1 | call | Өөрчлөөгүй зам | 14 | The path without the change (the second label stays S2-07.call.2 «Өөр зам») | F-097(label) | - | final |
| S5-04.pan.3 | pan | Ангидаа урьдчилан сэргийлэх гурван<br>дүрэм бичиж, гэрийнхэндээ зөвлөөрэй. | 34 / 36 | In class: write three prevention rules and give advice to someone at home. (every route) | F-193 | G-120 | final |

### 32.6 Existing rows changed or retired in this pass

| Row | What was done |
|---|---|
| MENU.menu.4 | «Бэлтгэл» -> «Загварын өрөө» (13; PROV, G-184) |
| S4-04.cap.0 | BIG line «Өсгөлт 100×» -> «Өсгөлт {MMAG}×» (Scene 4 on the cutaway, D-024 item 3, F-155) |
| LOG.simp.10 | "one steady rate" -> "except on the stairs, one steady rate" (41 / 38 / 35; FN-U-S2) |
| Section 12 header | the Scene 4 strip follows the cutaway (STRIP.fld.scale.8, NOTE.note.30 / .35; NOTE.note.8 only if the cells are hidden) |
| Retired (18; St `retired`, never copied, not counted) | S0-06.cap.2, S0-06.cap.3, S2-05.cap.1, S2-05.cap.5, S2-07.ttl.1, S2-07.pan.1, S2-07.pan.2, S2-07.h1.1, S2-07.btn.1, S2-07.call.1, S3-01.ttl.1, C2-01.pan.2, S5-01.pan.1, S5-01.card.1 to .card.4, S5-01.fbw.1 |
| Reused unchanged by the new steps | S0-04.cap.1, S0-06.cap.1, .cap.4, .pan.1, .cap.5, .fbr.1; S1-07.btn.1; S2-02.pan.1; S2-05.cap.2, .cap.3, .pan.1, .h1.1; S2-06.cap.1, .pan.1, .pan.2, .cap.2; S2-07.card.1-4, .call.2, .fig.1, .pan.3; S4-06.fig.1, .pan.1, .call.1, .pan.2; S4-07.pan.3; S5-03.pan.1, .card.1-3, .fbr.1; NOTE.note.3 (with S2-11.fbr.1); the healthy gauge «Нэг цохилтод: 70 орчим мл» (G-172) |

Counts: 509 live rows (456 - 18 retired + 71 new) + 22 retired rows; OVER 0. New PROVISIONAL rows: 18 (plus MENU.menu.4).
Lines at the edge (within 2 of a budget): NOTE.note.30 (46 with the literal placeholder, 44 with N = 43; plan 44, fit 49),
NOTE.note.35 (43 of the 44 plan), S0-07.cap.3 line 2 (41), S0-07.fbr.2 lines 2-3 (41), S0-09.cap.1 line 1 (41), S3-12.fbr.1
line 2 (41), LOG.simp.10 line 1 (41). `src/lesson/strings.js` must be regenerated with the new rows (not run by this
agent); the retired keys must leave it.

Rows a PHYSICIAN must also read (besides the teacher, who reads all): S0-07.fbr.1, S0-07.fbr.2, S0-07.pan.2, S0-07.ans.2,
S0-07.ans.3 (rest against effort, angina, "a narrowing is not a blockage"); S0-09.fbr.1 (blood colour and opacity);
S2-11.cap.2, S2-11.fbr.1 (flow in and after a narrowing); S3-11.fbr.1, NOTE.note.31 (wall motion, blood per beat);
S3-12.fbr.1, S3-12.fbr.2, S3-12.pan.1, NOTE.note.34 (embolus; healed crack); S4-06.fbr.2, S4-10.pan.1, STRIP.fld.time.10
(scar); S5-05.pan.1 ("narrowed, not blocked"); S5-03.pan.2 with its run (risk paths for a 15-year-old); LOG.simp.10,
CALM.pan.5 (the heartbeat statements).

## 33. Tenth pass, 2026-12-05: Update 01 round 4 - S5-03 hint and switch lines, S4-06 pages after finding S-2

Inputs: `docs/lesson/SCENES.md` part U seventh revision (commit 8fdafcb; U.6 S4-06 and S5-03, U.10 N-13 and N-14), FACTS
F-116, F-130, F-189, F-192, F-193 and the new F-195, FACTS ruling 3 on G-07. Rulings and reasons:
`docs/reviews/bio-2026-12-05-U01-round4.md` rulings 1 and 2. Lengths counted by hand, letter by letter (`audit:text-fits`
is binding). Every row is an AI agent's Mongolian: ALL need the biology teacher's read; S4-06.fig.2 and NOTE.note.36 also
the physician's.

### 33.1 New rows

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| S5-03.h1.1 | h1 | Нэг картыг дарж, сольж үзээрэй. | 31 | NEW (round 4; the text of the retired S2-07.h1.1, as SCENES N-14 proposed): press a card and try switching it. CONDITION: hint 1 only while NO card is switched; once one is switched the hint ladder goes straight to hint 2 (the pulsing outline on S5-03.btn.1, no text, UI-86). Replaces the question lines, as every text hint does (UI-82) | - | - | final |
| S5-03.fbr.2 | fbr | Бат хэзээ ч тамхи татаж эхлэхгүй.<br>Одоо загварыг гүйлгээрэй. | 33 / 25 | NEW: Bat never starts smoking. Now run the model. Shown when the smoking card (S2-07.card.1) is switched; it REPLACES the two lines of S5-03.pan.2 (card layout: 2 lines + the 2 label lines = 4 of 5). The switched state is "never starts" in words, so the unswitched face is never read as "Bat smokes" and the switch never as "quits" (F-193 forward-looking; SCENES U.2 item 9). The card's own label stays «Тамхи / татах» (a switched label such as «Эхлэхгүй», 8, is over the four-card budget of 7) | F-130, F-193 | G-107 | final |
| S5-03.fbr.3 | fbr | Бат давс бага хэрэглэнэ.<br>Одоо загварыг гүйлгээрэй. | 24 / 25 | NEW: Bat eats little salt. Now run the model. When the salt card (S2-07.card.2) is switched; same place and rule as .fbr.2 | F-130, F-133, F-193 | G-116 | final |
| S5-03.fbr.4 | fbr | Бат илүү их дасгал хөдөлгөөн хийнэ.<br>Одоо загварыг гүйлгээрэй. | 35 / 25 | NEW: Bat takes more exercise. Now run the model. When the exercise card (S2-07.card.3) is switched; same place and rule. The heredity card is locked: a press on it shows the drawn lock and no line (S5-03.fbr.1 says the heredity sentence on page 2). If more than one card is switched, the line of the LAST switched card stands; when every card is switched back, S5-03.pan.2 returns | F-130, F-193 | G-114 | final |
| S4-06.fig.2 | fig | Цус хүрсэн ч энэ хэсэг бараг агшихгүй.<br>Амьд үлдсэн хэсэг сэргэхэд хугацаа орно. | 38 / 40 | NEW (round 4, SCENES N-13 after finding S-2): PAGE 1 of S4-06 at the hearts (state (c) reopened; also the jury demo's only page): blood reaches it, but this part barely contracts. The part that stayed alive takes time to recover. Two BODY lines beside the hearts (on the diagram fallback, the figure's two lines). «хэсэг», not «булчин», for the demo route (QA re-check m-8). It REPLACES S4-06.fig.1 on page 1 at the hearts: page 1 draws nothing of a choice-dependent size, so the G-07 label would point at nothing; that label is NOTE.note.36 in state (d). No duration (F-195: days to weeks, teacher guide); never "all of it recovers" | F-195, F-189 | G-181 | final |
| S4-06.pan.3 | pan | Дунджаар эрт тусламж илүүг аварна. | 34 | NEW: on average, earlier help saves more (the second line of S4-06.fig.1, now its own row). PAGE 3 of S4-06 at the hearts, line 1, followed by the two lines of S4-06.pan.2 (explain layout: 3 BODY lines) | F-116 | - | final |
| NOTE.note.36 | note | Жишээ: сорвины хэмжээ хүн бүрд өөр. | 35 | NEW: illustration: the size of the scar differs from person to person. The G-07 label (FACTS ruling 3) in the strip, because the strip follows the VIEW, not the page: in every view of heart state (d) - S4-06 pages 2 and 3, S4-10 - in turn with NOTE.note.33 and NOTE.note.31. Never before S4-06.pan.1 (first use of «сорви»), like NOTE.call.5. Kept with `scar=one` too (still true of real people) | F-116, F-192 | G-081* | PROV |

### 33.2 Rows whose use changed (text unchanged)

| Row | Change |
|---|---|
| S4-06.fig.1 | At the hearts it is no longer shown (page 1: S4-06.fig.2; its G-07 meaning: NOTE.note.36 in state (d); its second line: S4-06.pan.3 on page 3). It stays, unchanged, on the heart-wall DIAGRAM fallback, whose page 1 draws the saved and the dead part |
| S4-06.pan.1, S4-06.call.1, S4-06.fbr.2 | Page 2 at the hearts (state (d)): S4-06.pan.1 with the legend entry S4-06.call.1, then S4-06.fbr.2 as the third BODY line (explain layout) - as SCENES U.6 orders them |
| S4-06.pan.2 | Page 3 at the hearts, after S4-06.pan.3 |

Counts: 516 live rows (509 + 7 new) + 22 retired rows; OVER 0; new PROVISIONAL rows: 1 (NOTE.note.36). Line at the
edge: S4-06.fig.2 line 2 (40, at the plan of 40; fit 43). `src/lesson/strings.js` must be regenerated with the 7 new rows (not run by this agent).
Questions for the biology teacher (in addition to section 20): are the three switch lines natural for a 15-year-old, and
does «Бат хэзээ ч тамхи татаж эхлэхгүй» read as a choice, not as a lecture? Is «Амьд үлдсэн хэсэг сэргэхэд хугацаа орно»
clear? Physician: S4-06.fig.2 (stunned muscle in plain words, F-195) and NOTE.note.36.

## 34. Eleventh pass, 2026-12-05: Update 01 B1 part 1 follow-up - section 18 marks, four caption lines, the menu name

Input: the lesson-designer's B1 part 1 (commit 66d9391; findings: the strings tool fails on four retired ids in the
section 18 table, new captions with a "next" lack marks, four feedback rows overflow as captions, MENU.menu.4 in the
student build). Note in `docs/reviews/bio-2026-12-05-U01-round4.md` (follow-up). Lengths counted by hand, letter by
letter; widths estimated from each row's own measured mm per letter; `audit:text-fits` is binding.

| Row | What was done |
|---|---|
| Section 18 `none` | Retired ids removed: S0-06.cap.2, S0-06.cap.3 (the range «.cap.1 to .cap.5» is now «.cap.1, .cap.4, .cap.5»), S2-05.cap.1, S2-05.cap.5 |
| Section 18 `next` | Added: S0-07.fbr.1, S0-09.cap.1, S0-09.fbr.2, S2-11.cap.2, S3-11.fbr.1, S3-12.fbr.1, S3-12.fbr.2, S4-06.fbr.2, S5-05.fbr.1 to .fbr.5 (each the way the build shows it, with the "next" button) |
| S0-09.fbr.2 | Line 2 «харуулж байна.» -> «харуулна.»: 36 / 27 (was 36 / 32, 612.7 mm). Same meaning |
| S3-11.fbr.1 | Line 2 «Нэг цохилтод эрүүл зүрхнээс бага шахна.» -> «Эрүүл зүрхнээс бага шахна.»: 40 / 26 (was 39, 723.8 mm). "Per beat" is carried by the gauge «Нэг цохилтод шахах цус» beside each heart; the comparison with the healthy heart stays |
| S3-12.fbr.1 | «Хэлтэрхий (эмбол) урсгалаар булчинд орж, / нарийн судсыг бөглөж болно.» 40 / 27 (was 38 / 41, 777 mm). NEW TERM «эмбол» kept; flow, muscle, very small vessels and "can" kept; «Жижиг» dropped |
| S3-12.fbr.2 | «Ийм хагарал эдгэрч болно. Бүлэн хучигдаж, / хуримтлал нэг алхам зузаарна.» 41 / 29 (was 36 / 39, 730.7 mm). «Ийм» keeps it the small crack of S3-12.cap.2 |
| MENU.menu.4 | Text kept «Загварын өрөө»; release condition added to the gloss (ships only with the room, D-025 item 6; a build without the room keeps «Бэлтгэл») |

No row added or retired: 516 live rows + 22 retired rows; OVER 0. Science unchanged in all four rewrites (FACTS rows
F-185, F-189, F-190, F-191 unaffected). The three rewritten Scene 3 lines are already on the physician's list (section 32)
and, like every Update 01 row, need the biology teacher's read. Lines at the edge: S3-12.fbr.2 line 2 (29), S3-12.fbr.1
and S0-09.fbr.2 line 2 (27); S3-12.fbr.1 line 2 leaves the section 32 edge list. `src/lesson/strings.js` must be
regenerated with `node tools/strings-from-script.mjs` (the file hash changes with any SCRIPT edit; not run by this agent).
Owed, not changed here (they would change the generated META): S0-06.cap.5's gloss says `btn: next` but the table marks it
`none` (the table wins in the tool; its line 2 is 32, over 29 beside a button); S0-06.cap.6 (a value caption) is in neither
the table nor the "Value captions" paragraph, which still names the retired S0-06.cap.2 and .cap.3 (the tool skips them).
(Settled in section 35.)

## 35. Twelfth pass, 2026-12-05: T-007 Wave C visual review of the integrated Update 01 (commit 4eb39c3)

Input: the B2 hand-back (three SCRIPT items owed, SCENES U.14) and the review
`docs/reviews/bio-2026-12-05-T-007-visual.md` (captures `.shots/b2r-main2--*` looked at). Lengths counted by hand,
letter by letter; `audit:text-fits` is binding.

### 35.1 The three items owed by B2

| Item | Ruling |
|---|---|
| (1) µm form of the lens scale | NEW row STRIP.fld.scale.9 «1 м={UM} мкм» (below). The lens strip reads «1 м=333 мкм» at 3 000×, never «1 м=0,33 мм» (no decimal comma on the strip, R-5). On the main route S0-09 comes before S0-06, so the symbol «мкм» is seen on the lens before S0-06.pan.1 explains it: accepted under the condition in the row |
| (2) S0-06.cap.5 / .cap.6 marks | S0-06.cap.5 is `next` (the 2026-12-04 ruling stands; its line 2 rewritten to 29: «1 м=бодит 50 мкм. Цаг зогсов.»). S0-06.cap.6 is `none` (a value caption; the dial press is the action, as built). The "Value captions" paragraph names S0-06.cap.4 to .cap.6; the retired .cap.2 and .cap.3 are gone from it and from the table |
| (3) S4-06 page 2 at the hearts | The full panel is NOT accepted at the hearts: it hides the heart in state (d) - the scar the page is about (finding M-3). Page 2 becomes TWO captions with «Дараах», like page 1: S4-06.cap.4 (S4-06.pan.1 line 1 + its first sentence of line 2; first use of «сорви») then S4-06.cap.5 («Сорви булчин биш.» + S4-06.fbr.2). The scar legend entry S4-06.call.1 stands from S4-06.cap.4 on. Page 3 (S4-06.pan.3 + S4-06.pan.2) stays a full panel (a conclusion; the hearts were seen). The diagram fallback keeps S4-06.pan.1 + S4-06.fbr.2 on its figure page. One press more (+1.5 s) |

### 35.2 New rows

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| STRIP.fld.scale.9 | fld | 1 м={UM} мкм | 11 with «333» | NEW (B2 item 1): scale value of the magnifier lens: 1 m in the lens = UM micrometres of the real spot. UM = 1 000 000 / LMAG, where LMAG is the magnification SHOWN on the same strip (two significant figures, FACTS F-185 (g)), rounded to a whole number: «1 м=333 мкм» at «3 000×». Used whenever 1 m stands for less than 1 mm (LMAG above 1 000); the cutaway and the hearts keep STRIP.fld.scale.8 «1 м={MM} мм»; no decimal comma anywhere (R-5). Row 1 with the lens: «3 000×» 6 + 11 + «300× удаан» 10 + «1/22» 4 = 31 of 36. CONDITION (G-128 first use): on the main route the lens (S0-09) comes before S0-06.pan.1 explains «мкм»; the scale bar on the lens rim carries the same value, so the unit is SEEN first at S0-09 and EXPLAINED at S0-06.pan.1 about a minute later - accepted (a unit symbol on an instrument, not a term in a sentence; G-128 is PROVISIONAL-human: the teacher decides «мкм» or mm only) | F-185 | G-128* | PROV |
| S4-06.cap.4 | cap | Үхжсэн зүрхний булчин дахин бүтдэггүй.<br>Хожим тэнд сорви үүснэ. | 38 / 23 | NEW TERM «сорви». PAGE 2 of S4-06 AT THE HEARTS, caption 1 of 2 (B2 item 3): dead heart muscle is not rebuilt. Later a scar forms there. The heart is in state (d) "months later" (STRIP.fld.time.10) and stays in view; the legend entry S4-06.call.1 appears with this caption. Same words as S4-06.pan.1 (which stays for the diagram fallback); never both on one route | F-128, F-192 | G-081*, G-042, G-080 | PROV |
| S4-06.cap.5 | cap | Сорви булчин биш.<br>Сорвитой хэсэг агшдаггүй. | 17 / 25 | PAGE 2 AT THE HEARTS, caption 2 of 2: a scar is not muscle. The part with the scar does not contract. (the last sentence of S4-06.pan.1 and the line of S4-06.fbr.2, joined; on the hearts route S4-06.fbr.2 is not shown separately) | F-128, F-192 | G-081*, G-181 | PROV |
| ROOM.call.1 | call | Цус хүрэлцэнэ | 13 | NEW (T-007 visual review M-2): legend entry of the supply overlay on the two hearts: gets enough blood (= no overlay). Shown in a legend plate beside the hearts (UI layer, placed by xr; never a word on the heart itself) whenever the overlay is on or stands (states (b), (c), S3-12 spots, (c) reopened, (d)). Same verb as S0-07.fbr.1 «цус хүрэлцэнэ» | F-187, F-184 | G-179 | PROV |
| ROOM.call.2 | call | Цус хүрэлцэхгүй | 15 | Legend entry of the supply overlay: does not get enough blood (= single hatching with the dashed outline; ART_BIBLE K.3.6). The same code for the stairs shortfall (b), the territory beyond the block (c) and the S3-12 spots (F-190 round 4: "the legend's 'too little blood'"). Same words as S0-07.ans.2 | F-187, F-189, F-190 | G-179 | PROV |

### 35.3 Changed rows

| Row | What was done |
|---|---|
| S0-06.cap.5 | Line 2 «1 м = бодит 50 мкм. Цаг зогссон.» (32) -> «1 м=бодит 50 мкм. Цаг зогсов.» (29); mark `next` |
| S2-06.cap.2 | Line 2 «8 орчим улаан эсийн зузаантай.» (30) -> «8 орчим улаан эсийн зузаан.» (27); mark `none` -> `next` (the build shows it with «Дараах» in the lens of S2-11); condition: only while the lens shows the cap in section |
| S4-06.pan.2 | Line 1 «Энэ түүхэнд эмчилгээ бүрэн үр дүнтэй болов.» (43) -> «Энэ түүхэнд судас бүрэн нээгдэв.» (32): what was complete is the reopening, not the heart (review m-9); final -> PROV (teacher read) |
| S4-10.pan.1 | No text change; shown in the CAPTION layout without a button (mark `none`, 43 / 43): the full panel hid the cut heart it describes (review M-3) |
| Section 18 | `next`: + S0-06.cap.5, S2-06.cap.2, S4-06.cap.4, S4-06.cap.5. `none`: S0-06.cap.5 -> S0-06.cap.6, S2-06.cap.2 out, S4-10.pan.1 in. "Value captions": S0-06.cap.4 to .cap.6 |

Rows: 521 live (516 + 5 new) + 22 retired. Science: FACTS F-185, F-153, F-190, F-191 got round 5 notes (lens content,
the room's time label, the heart during S3-12); no confidence changed. All new and changed rows are AI Mongolian and need
the biology teacher's read (section 20); ROOM.call.1 / .2 and S4-06.cap.4 / .5 go on the physician's list with S4-06.fig.2.
`src/lesson/strings.js` must be regenerated with `node tools/strings-from-script.mjs` (the main session runs it).

## 36. Thirteenth pass, 2026-12-06: the «Бодит цус» stand named before its first press (T-007)

Input: xr's stand target (`src/core/true-blood-stand.js`: a placard of packed red discs on the cutaway's top edge, no
word on it; one press toggles the model between the enlarged drawn cells and the opaque red real-blood face, S0-09.fbr.1
while on), D-033 item 3, SCENES U.14 ("owed: a SCRIPT row that names the stand before its first press", UI-43 / UI-68),
FACTS F-185 (d). The lesson-designer proposed «Тавиур дээрх «Бодит цус»-ыг дарж үзээрэй.» Lengths counted by hand,
letter by letter; `audit:text-fits` is binding.

### 36.1 New row

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| S0-09.cap.3 | cap | Загвар дээрх «Бодит цус» товчийг дарж,<br>бодит цусыг харж үзээрэй. | 38 / 25 | NEW: press the «Бодит цус» ("Real blood") button on the model and have a look at real blood. `btn: next` (a caption with "next"; the press on the stand is the free alternative). Names the symbol target before its first press (UI-43 / UI-68; S1-07.btn.1 ruling). Pattern of S0-07.cap.2 «Шатны товчийг дараарай» and S1-07.cap.1 (name of the target + «товчийг»; then what it shows in plain words). CONDITIONS: (1) on every route the stand is offered (`offerTrueBlood(true)`) only from the moment this row is shown, never before; on the main route it is the page right after S0-09.cap.1. (2) The row completes by «Дараах» OR by the first press "on": after S0-09.fbr.1 and its «Дараах» the step goes on to S0-09.cap.2 - this row is never shown again while the real blood is on (it would invite a press that has already been made). (3) Later steps in the room keep the stand as a free tool without naming it again (named once on the route) | F-185 | G-131, G-133 | final |

### 36.2 Rulings on the proposed wording

| Point | Ruling |
|---|---|
| «Тавиур» | NOT used. It is a shelf or rack in everyday Mongolian, it is in no GLOSSARY row, and the room already has things a student would call that (the hearts' stands, the bench shelf and the bin racks of S5-05). What the student sees is a small sign with red discs, pressed like the other targets: the lesson's word for such a target is «товч» (S0-07.cap.2, S1-07.cap.1). Its place is given by «Загвар дээрх» ("on the model"; «загвар» is G-174's short form after S0-09.cap.1, as in S0-09.h1.1) |
| «Бодит цус»-ыг | NOT used. A case ending hyphenated onto a quoted name is hard to read for a 14-year-old and splits the name the student must match; the name stands unchanged in apposition before «товчийг» («Бодит цус» exactly, G-131, S1-07.btn.1) |
| «дарж үзээрэй» | Kept in spirit: line 2 «харж үзээрэй» ("have a look") is the friendly invitation (R-1) and says what the press shows, so the name is tied to its meaning; «бодит цус» lower case on line 2, as in S1-07.cap.1 |
| Toggle back | Not written (no room: a third line «Дахин дарвал буцна.» would make 82 of the planned 80). The stand's chosen state (thick outline and mark, UI-80) shows that it is on; S0-09.fbr.1 is shown while it is on |

### 36.3 Changed marks

| Row | What was done |
|---|---|
| Section 18 `next` | + S0-09.cap.3 (25) and S0-09.fbr.1 (18). S0-09.fbr.1 was in no mark list although SCENES U.14 and the build (`withTrueBlood`, `caption(..., { withNext: true })`) show it with «Дараах»; no text change |

Timing and routes (for the lesson-designer and the main session): one page more, about 4 s of reading (63 / 15) + 1.5 s
for the press, about 6 s. Main route: 25:49 (commit f3f7071) + about 6 s = about 25:55, under the 26:00 of D-033 (2).
Jury demo: 7:25 + 6 s would pass its 7:30; the demo's S0-09 (.cap.2, .fbr.2 only) may therefore keep the stand HIDDEN
instead of showing this row - scientifically acceptable, because the room's honesty labels stand as D-033 (1) builds
them: NOTE.note.30 «Загварт эс, ялтсыг {CN} дахин томруулж зурсан.» alone in every frame in which the model's cells are
drawn and the lens is closed, and NOTE.note.35 «Бодит цусанд эс, ялтас үүнээс хавьгүй олон.» while the lens is open;
the demo keeps S0-09.cap.2 / .fbr.2, which open the lens, so NOTE.note.35 is read at least once (F-185 (k)). (Corrected
2026-12-06, bio E-003 re-check: the first wording said NOTE.note.35 stood whenever the cutaway was the active exhibit,
which neither D-033 (1) nor the build does.) If the demo keeps the stand, it shows this row first and the designer trims the time elsewhere. Short route: no
S0-09; a route that offers the stand without S0-09 shows this row first (condition 1).

Rows: 522 live (521 + 1 new) + 22 retired; OVER 0. Science unchanged (F-185 (d) already rules the real-blood face; no
FACTS row changed). Not on the physician's list (no medical claim). Biology teacher's read (section 20): is «товч» right
for a sign standing on the model, and does «Загвар дээрх «Бодит цус» товчийг дарж,» read naturally? `src/lesson/strings.js`
must be regenerated with `node tools/strings-from-script.mjs` (new key S0-09.cap.3; META gains `btn: 'next'` on
S0-09.cap.3 and S0-09.fbr.1; the main session runs it).

## 37. Fourteenth pass, 2026-12-06: section 18 marks matched to the build (QA re-check r-6, T-007)

Input: `docs/reviews/qa-2026-12-06-T-007-recheck.md` r-6 and the `text-fits` "caption marks differing" list of its run
(`.shots/qa-recheck-20261206/A-main-tb.txt`: S5-05.fbr.1, .fbr.3, .fbr.4 SCRIPT `next`, built `none`; S4-06.fig.2 twice,
SCRIPT `none`, built `next`); the build read in `src/scenes/scene5.js` (S5-05 with the kit) and `src/scenes/scene4.js`
(heartPages). No existing text changed; marks, plus one new row (37.1). `text-fits` PASS on that run.

| Row | Built form | Fit | Ruling |
|---|---|---|---|
| S5-05.fbr.1, .fbr.3, .fbr.4 | One-line feedback that stays as LINE 1 of the next bin's caption (no button; that page ends with the next bin press), SCENES U.15, D-033 (2) | 38, 40, 33 of the 43 of line 1 without a button | Build right: the feedback stays in view while the student picks the next bin, one press fewer per piece. Mark `next` -> `none` |
| S5-05.fbr.2, .fbr.5 | Own caption with «Дараах»: .fbr.2 has two lines, .fbr.5 is the last piece | 40 / 23 (line 2 within 29 beside the button); 35 one line | Unchanged, `next` |
| S4-06.fig.2 | At the hearts each line is its own one-line caption with «Дараах» (finding S-2; the pattern section 35.1 (3) adopted for page 2) | 38 and 40 of the 43 of line 1 | Build right. Mark `next` added (a fig row; the diagram fallback keeps its figure page) |

Without the kit (the stub run, `U.bins.live` false) S5-05 still shows all five feedback rows with «Дараах»; each fits as
one line (43), so the stub would only list the three rows as differing marks again - not a text defect.

Found while reading the built S5-05 caption (minor, for the lesson-designer; not changed here): the composed caption borrows
line 2 of S5-05.cap.1, «түүхийн дарааллаар сонгоорой.», which starts in lower case after a full sentence on line 1
(«Холестерин ханан дотор нэвтэрч үлдлээ.» / «түүхийн ...») and has no object once line 1 of S5-05.cap.1 is gone. The
wrong-piece caption (S5-05.fbw.1 + the same line) has the same fault. Proposed fix: a new caption row used as line 2 of
both composed captions, «Түүхийн дарааллаар савыг сонгоорой.» (35 of 43; "choose the bin in story order"; «савыг»
as in S5-05.cap.1, G-183). APPROVED by the main session (2026-12-06, after b2b5304) and added as S5-05.cap.2 below; the
lesson-designer wires it.

### 37.1 New row

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| S5-05.cap.2 | cap | Түүхийн дарааллаар савыг сонгоорой. | 35 | NEW (QA r-6 follow-up): choose the bin in story order. LINE 2 of the two composed S5-05 captions, replacing the borrowed line 2 of S5-05.cap.1 (lower case, no object): (1) after a one-line feedback, S5-05.fbr.1, .fbr.3 or .fbr.4 as line 1 + this row; (2) after a wrong bin, S5-05.fbw.1 as line 1 + this row. Never shown alone; the first piece keeps S5-05.cap.1 whole. Mark `none` (no button; the page ends with a bin press); 35 of the 43 of line 2 without a button. The hovered bin's name (S5-05.name.*) stays the third line | - | G-183 | final |

Rows: 523 live (522 + 1 new) + 22 retired; OVER 0. No FACTS row affected (an instruction, no claim). Biology teacher's
read (section 20, with every Update 01 row): does «Түүхийн дарааллаар савыг сонгоорой.» read naturally after a feedback
sentence? `src/lesson/strings.js` must be regenerated with `node tools/strings-from-script.mjs` (new key S5-05.cap.2
with `btn: 'none'`; META: `btn` of S5-05.fbr.1, .fbr.3, .fbr.4 becomes `none`, S4-06.fig.2 gains `btn: 'next'`; the
SCRIPT hash changes; the main session runs it). Wiring for the lesson-designer in `src/scenes/scene5.js` (S5-05 kit
path): both composed captions take `STRINGS['S5-05.cap.2']` as line 2 instead of `lines('S5-05.cap.1')[1]`.

## 38. Fifteenth pass, 2026-12-07: Update 02 round 2 - the route V lines (T-008 Wave A round 2)

Inputs: `docs/lesson/V02-lines-draft.md` (75 rows; retired by this pass - this section is now the only source of the
route V lines), `docs/lesson/SCENES.md` part V (eighth revision), D-036, D-037, FACTS F-198 to F-209 and the round 2
clauses of F-153, F-162, F-166, F-198, F-199, F-201, F-204, F-207, F-208 (Simplifications 50, 52, 54, 55 amended, 56
added), GLOSSARY G-187 to G-200. Review, every change to the designer's wording and the reasons:
`docs/reviews/bio-2026-12-07-V02-round2.md` part 1. Draft ids are kept. Lengths: counted by hand, letter by letter
(code points, spaces and punctuation included; placeholders as their literal text); four of the draft's counts were off
by one and are corrected here (V1-01.cap.1 line 2 38, V.note.6 31, V6-03.fbr.1 line 1 40, V2-01.ans.2 24 as a phrase
answer). `audit:text-fits` is binding. Every Mongolian line is an AI agent's: ALL need the biology teacher's read.

Result: 75 draft rows - 19 reuse existing rows unchanged (no new row; table 38.3), 3 are pointers to shared rows (no new
row), 53 become 55 rows here (the draft rows V.note.1a / .1b and V.legend.1 / .2 are split into two rows each; the
composed V4-04.cap.1 is written out): 49 approved as written (several with a usage condition in the gloss), 6 rewritten
(V.note.1b, V.note.2, V.note.4, V1-01.h1.1, V4-04.fbr.1, V5-05.fbr.1); plus 5 rows of this reviewer (V.note.1c,
V.note.6, V.note.10, V.cap.1, V4-05.fbr.2) = 60 new rows. 0 vetoed.

ROUTING (D-037, binding for the build, not for this file): these rows use the new group `V` and the step prefixes
`V0-` to `V7-`, which `tools/strings-from-script.mjs` does NOT copy today (`GROUPS`, `STEP_PREFIXES`). They must reach
the app only through the route string filter of D-037 (or a string chunk outside the main chunk), never by simply adding
`V` to the main table. `src/lesson/strings.js` must be regenerated after this pass (`node tools/strings-from-script.mjs`,
the main session runs it); until the filter exists the regenerated file is unchanged except for the SCRIPT hash.

### 38.1 Shared rows of route V (buttons, menu, calm line, strip notes, legend, the ride caption, the value line)

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| V.btn.1 | btn | Явах | 4 | Go: starts a ride (a deliberate press; the motion begins 1.0-1.5 s after the cue, UI-145). Pair with V.btn.2: 17 of 22. Starting is allowed, steering never (F-207, G-199) | F-207 | - | final |
| V.btn.2 | btn | Цонхоор харах | 13 | Watch from the window: the ride's still alternative (one world fade to the arrival; private, never logged as a refusal) | - | - | final |
| V.btn.4 | btn | Судсанд орох | 12 | Go into the artery: the entry press of V3-01 and V6-03 (route marker, then one world fade). Alone in its row (24) | F-207 | G-021 | final |
| V.menu.1 | menu | Капсулаар аялах | 15 | Ride in the capsule: menu switch (off = every ride is a world fade; preset `ride=fade`). A setting with a drawn switch: 15 of 18 | F-208 | G-197* | PROV |
| V.calm.1 | pan | Аялал зогслоо. | 14 | The ride has stopped: line 1 of the calm panel after a calm press in a ride; CALM.pan.1 stays as lines 2-3. On «Үргэлжлүүлэх» the student is back at the still start pose | - | - | final |
| V.note.1a | note | Гэрэл нь судасны цохилтыг харуулна. | 35 | The light shows the pulse (Simplification 52). In turn with V.note.1b while the pulse light runs on the body. CONDITION: the light runs in the arteries only - from the aortic root AND the pulmonary trunk - one sweep per beat (F-204 (2), (7)) | F-204 | G-046, G-196 | final |
| V.note.1b | note | Зураас нь цус тасралтгүй урсахыг харуулна. | 42 | REWRITTEN (draft: «Цус өөрөө тасралтгүй урсдаг.», 28, bio's working text of round 1). The streaks show that the blood flows all the time. Labels the streaks of ART_BIBLE V.2.6 variant B (Simplification 56; blood has no streaks) and keeps the true point (continuous flow, F-204). Parallel to V.note.1a: the light = the pulse, the streaks = the flow. Used only if streaks are drawn; otherwise V.note.1c | F-204, F-205 | G-200, G-196 | final |
| V.note.1c | note | Цус өөрөө тасралтгүй урсдаг. | 28 | NEW (reserve; round 1 working text): the blood itself flows all the time. Replaces V.note.1b ONLY if the body's flow is drawn without visible streaks | F-204 | G-196 | final |
| V.note.2 | note | Зөвхөн том судсуудыг харуулав. | 30 | REWRITTEN (draft «Зөвхөн гол судсуудыг харуулав.», bio's round 1 text): only the large vessels are shown. «гол судас» is the textbook's word for the AORTA (G-025): «гол судсууд» reads as "the aortas" | F-198 | G-021 | final |
| V.note.6 | note | Биед судас үүнээс хавьгүй олон. | 31 | NEW (the second sentence of Simplification 50, which the draft sent to "the next turn" without an id): the body has far more vessels than this. Optional turn after V.note.2 (it may be dropped where the body is in view for less than about 25 s, e.g. the jury demo; V.note.2 may not) | F-198 | G-021 | final |
| V.note.3 | note | Капсул улаан эсээс {PN} дахин том. | 34 | The capsule is PN times larger than a red cell. ONLY under the fallback scale (a) of SCENES V.5 (a generic capsule at the built 20,000×); never under the default (b), where the capsule has a red cell's diameter | F-002, F-208 | G-197* | PROV |
| V.note.4 | note | Хулганад харсан; хүний артерид зураглаагүй. | 43 | REWRITTEN (draft «Хулганад ажигласан, хүнд зураглаагүй.», 37): seen in mice; not filmed in a human artery. The draft's "never filmed in a PERSON" widened F-062's scope, which is a human coronary ARTERY; «хүний артерид» stays close to the row and fits the 44 of a note («хүний титэм судсанд» would make 49). Strip form of S2-04.cap.3 while the white cells stick and enter the wall (V4-03) | F-062 | G-022 | final |
| V.note.5 | note | Улаан эс эргэлдэж, нугардаг; капсул тэгш. | 41 | Red cells tumble and bend; the capsule stays level (short form of Simplification 55's label). While a ride plays and at its stop pose | F-005, F-208 | G-005, G-197* | PROV |
| V.note.7 | note | Нарийн судсыг бүдүүн зурсан. | 28 | Thin vessels are drawn thicker (Simplification 51): in every frame in which a body vessel is drawn more than about 1.25 times its true width | F-199, F-200 | G-021 | final |
| V.note.8 | note | Нэг улаан эсийг хэт томруулж зурсан. | 36 | One red cell, drawn far larger: the route marker of V3-01 (Simplification 54). CHANGED CONDITION: the time value with it is «Загвар» (STRIP.fld.time.8), NOT «Товчилсон» - the real trip takes about one beat, so a 4 s marker is slower than reality (F-207 round 2) | F-207, F-002 | G-005 | final |
| V.note.9 | note | Бодит цусанд улаан эсүүд бараг шүргэлцэнэ. | 42 | In real blood the red cells almost touch. With «1/{N}» (STRIP.fld.thin.1) in every ride frame, and as the caption line of V3-03 after the true-density press (the same text in the caption layout: 42 of 43) | F-011, F-148, F-208 | G-005 | final |
| V.note.10 | note | Ярианаас бусад дууг компьютер үүсгэсэн. | 39 | CHANGED 2026-12-10 (D-050, `docs/reviews/bio-2026-12-10-narration.md` N-5; was «Бүх дууг компьютер үүсгэсэн.», 28, false once the owner's recorded voice ships): every sound except the speech was made by the computer. True with the voice on and with the voice-off preset (no speech then). Teacher read: «Ярианаас бусад» clear? NEW (FN-V-S4, F-166): all sounds were made by the computer. A turn in the body view, where the heartbeat is first heard; on route V the log's sound page LOG.simp.11 is optional, so this is the line every student reads | F-166 | - | final |
| V.legend.1 | legend | Улаан: хүчилтөрөгч ихтэй цус | 28 | Legend of the body view, line 1 beside its bright red swatch: red: oxygen-rich blood (Simplification 53). Never «артери» / «вен» on the legend | F-206, F-010 | G-195, G-011 | final |
| V.legend.2 | legend | Хүрэн улаан: хүчилтөрөгч багатай цус | 36 | Legend line 2 beside the dark red-plum swatch: dark red: oxygen-poor blood | F-206, F-010 | G-195, G-011 | final |
| V.ride.cap.1 | cap | Капсул бол зохиомол. Жинхэнэ улаан эсэд<br>хүн суух зай байхгүй. | 39 / 21 | The capsule is made up: a real red cell has no room for a person (Simplification 55). Stands from the still start pose through every ride to the stop (UI-48), with V.btn.1 / V.btn.2; it also covers the pod's stretched thickness (ART_BIBLE X-38: no own line) | F-208, F-002 | G-197*, G-005 | PROV |
| V.cap.1 | cap | Өсгөлт {MAG}× | 13 | NEW (value line, UI-52 (c), SCRIPT section 18 "Value captions"): the BIG line of the first caption after every change of magnification on route V - the heart stage (its computed factor; D-040: level L1, the in-body heart seen closer, M computed, F-200; also at each return from the cutaway or the cell scale to L1, and at L0 «1×» when the layout of the finish allows), each ride (M = capsule diameter / 7.8 um, computed: «Өсгөлт 310 000×», 15, at 2.4 m), the return to the wall (20 000), the cutaway (its {MMAG}). Above V.ride.cap.1 at a ride's start pose if the layout allows a BIG line over two BODY lines (UI owner); otherwise its own caption page before «Явах» is live. No scale value «1 м=...» in a ride (F-208 (16)) | F-143, F-208 | G-124 | final |

### 38.2 Step rows of route V

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| V1-01.cap.1 | cap | Энэ бол хүний биеийн тунгалаг загвар.<br>Зүрхнээс цус гарах судсыг олж дараарай. | 37 / 38 | NEW TERM «хүний биеийн тунгалаг загвар». This is a see-through model of the human body (nobody's body, G-187). Find a vessel where blood leaves the heart and press it. Both great arteries (aorta, pulmonary trunk) are right | F-198, F-206 | G-187, G-041, G-021 | final |
| V1-01.h1.1 | h1 | Гэрэл зүрхнээс гарч буй судсыг олоорой. | 39 | REWRITTEN (draft «Зүрхний дээрээс гарах судсыг заагаарай.»): find the vessel along which the light leaves the heart. The draft's cue "the top of the heart" does not separate the arteries from the veins that join the heart there (superior vena cava, pulmonary veins); the pulse light starts only in the two great arteries (F-204 (2), (7)) - a cue of position and motion, never of colour (V-1) | F-204, F-198 | G-041, G-021 | final |
| V1-01.fbw.1 | fbw | Энэ вен: цус зүрх рүү буцаж байна. | 34 | This is a vein: here blood is going back to the heart (after a press on any vein, the pulmonary veins included; the cue is the direction, never the colour). Then choose again (rule 6) | F-198 | G-023 | final |
| V1-02.fbr.1 | fbr | Зүрх цохилох бүрд цусыг артери руу шахна.<br>Вен цусыг зүрх рүү буцаана. | 41 / 27 | With every beat the heart pushes blood into the arteries. Veins return the blood to the heart. Line 2 REWRITTEN 2026-12-08 (section 40; was «Вен цусыг буцааж зүрх рүү авчирна.», 34; same meaning) so that the row fits a caption with «Дараах» (`btn: next`, line 2 at most 29): the body view at L0 takes no full panel (UI_RULES UI-151). Two terms on one page ACCEPTED: both are grade 8 revision (Bio VIII p. 40, Б8.2ж), not new terms; true for the lung vessels too | F-198, F-202, F-188 | G-022, G-023, G-041 | final |
| V2-01.cap.1 | cap | Зүрхийг дарж, ойроос хараарай. | 30 | Press the heart to look closer (the zoom press body -> heart, UI-153) | - | G-041 | final |
| V2-01.pan.1 | pan | Зүрхний булчин цусаа хаанаас авдаг вэ? | 38 | Prediction PV2: where does the heart muscle get its blood? (never scored when made) | F-027 | G-042 | final |
| V2-01.ans.1 | ans | Зүрхний доторх цуснаас | 22 | From the blood inside the heart (the misconception of worksheet A1). Fair as the other option: the muscle as a whole is fed by its coronary arteries (F-027); the thin inner lining's own supply from the chambers is not taught and not claimed false on screen. PHRASE answers of PV2 use the sentence budget (39); never mixed with word answers | F-027 | G-041 | final |
| V2-01.ans.2 | ans | Гадаргуу дээрх судаснаас | 24 | From vessels on its surface (the key; F-027: the coronaries run on the surface). Sentence budget (39), as .ans.1 | F-027 | G-021 | final |
| V2-02.cap.1 | cap | Урд талаар нь уруудсан судсыг олоорой. | 38 | Find the vessel that runs down the front (S0-04.cap.1 line 2, unchanged), at the large heart alone; the LAD is the only vessel inside the target (F-196 art rule). D-040 (section 39): "the large heart alone" now reads "the in-body heart at level L1" | F-027, F-184 | - | final |
| V2-02.fbr.1 | fbr | Чиний таамаглал: {PV2}<br>Зүрхний титэм судас булчинд цус хүргэнэ. | 22 + option / 40 | NEW TERM «зүрхний титэм судас». You predicted: ... The coronary artery brings blood to the muscle (main route) | F-027 | G-026, G-042 | final |
| V2-02.fbr.2 | fbr | Зүрхний титэм судас булчинд цус хүргэнэ. | 40 | NEW TERM «зүрхний титэм судас». The same line without the prediction (short route and jury demo, which have no V2-01) | F-027 | G-026, G-042 | final |
| V3-01.cap.1 | cap | Өвөө 15 настай байхад, чамтай чацуу.<br>Улаан эс шиг жижиг болсноо төсөөлөөрэй. | 36 / 39 | When grandfather was 15, your age. Imagine you have become as small as a red cell (never "you are a red cell", V-3). With V.btn.4. Line 1 is a time-setting phrase, as a film caption; Bat's grandfather was named through Bat on V0-03 on every route | F-183, F-207 | G-005 | final |
| V3-02.pan.1 | pan | Хөршүүдийн аль нь хамгийн жижиг вэ? | 35 | Which of your neighbours is the smallest? Three picture cards without words (red cell, white cell, platelet). CONDITION: the three stills are drawn at ONE magnification (the ride's), true size ratios (F-002, F-017, F-020) - otherwise the question has no true answer | F-002, F-017, F-020 | - | final |
| V3-02.fbw.1 | fbw | Зургийн хэмжээг харьцуулаарай. | 30 | Compare the sizes in the pictures (after a wrong card, rule 6; true only under the condition of .pan.1) | - | - | final |
| V3-02.fbr.1 | fbr | Ялтас (тромбоцит): эсийн жижиг хэсэг.<br>Цус бүлэгнэхэд оролцоно. | 37 / 24 | NEW TERM «ялтас (тромбоцит)». Platelet (thrombocyte): a small piece of a cell. It takes part in clotting (Ruling P; G-007's first-use line shortened) | F-100, F-158, F-017 | G-007, G-087 | final |
| V3-03.cap.1 | cap | «Бодит цус» товчийг дараарай. | 29 | Press the «Бодит цус» button (S1-07.btn.1, a press here): the true-density moment every route with a ride keeps (V-8, F-148). Feedback: V.note.9's text as the caption line | F-148, F-011 | G-131 | final |
| V4-01.pan.1 | pan | Олон жилд өөх хаана хуримтлагдах вэ? | 36 | Prediction PV4: over many years, where will fat build up? (word answers .ans.1 / .ans.2) | F-070, F-071 | G-065 | final |
| V4-01.ans.1 | ans | Ханан дээр | 10 | On the wall (the teacher's slide wording; correction row 2) | F-070 | G-030 | final |
| V4-01.ans.2 | ans | Ханан дотор | 11 | Inside the wall (the key) | F-070, F-071 | G-030 | final |
| V4-02.fbr.1 | fbr | Чиний таамаглал: {PV4}<br>Холестерин ханан дотор нэвтэрч үлдлээ. | 22 + option / 38 | You predicted: ... Cholesterol passed into the wall and stayed (line 2 = S5-05.fbr.1, unchanged). V3.1 (bio 2026-12-09 Q-B): line 2 ALONE is approved as the caption of the 25 stop of W4 (no prediction on V3.1), shown only while the yellowed inner layer is in view and the channel is still open | F-070, F-071 | G-064 | final |
| V4-03.fbr.1 | fbr | Цагаан эс хананд орж, өөх залгиж үлдлээ.<br>Энэ нь өөхний хуримтлал (товруу). | 40 / 33 | NEW TERM «өөхний хуримтлал (товруу)». The white cell went into the wall, swallowed fat and stayed. This is a fatty deposit (plaque). (line 1 = S5-05.fbr.2 line 1; line 2 = S2-04.cap.0.) Strip V.note.4 while the cells enter; NOTE.note.12 beside the age read-out (F-153 round 8) | F-073, F-062, F-067, F-159 | G-006, G-013, G-067 | final |
| V4-04.cap.1 | cap | Өсгөлт {MMAG}×<br>Насны тохируулгыг хоёр удаа дараарай. | 14 / 37 | Value caption: BIG «Өсгөлт 40×» (the cutaway's computed M); press the age dial twice (S2-11.cap.4, unchanged): 35 -> 45 (V4-04), 45 -> 65 (V4-05). Each run carries its own computed time label (F-153 round 8 (a)) | F-185, F-183, F-153 | G-124, G-139 | final |
| V4-04.fbr.1 | fbr | Хуримтлал гадагшаа томорсон тул судас<br>бараг нарийсаагүй. Дээр нь бүрхүүл үүслээ. | 37 / 42 | NEW TERM «бүрхүүл». REWRITTEN (draft «Хана гадагш товойж, судас нарийсаагүй. / Дээр нь бүрхүүл үүслээ.»): the deposit grew outward, so the vessel has hardly narrowed. A cap formed over it. At 45 the channel is ALMOST unchanged (F-085; the designer's own question 4): «бараг»; «тул» gives the reason (G-063 wording «хуримтлал эхлээд гадагшаа томордог») | F-085, F-079, F-159 | G-067, G-063, G-071* | PROV |
| V4-05.fbr.1 | fbr | Өвөө өнөөдөр 65: судас нь нарийссан.<br>Нарийсал нь бөглөрөл гэсэн үг биш. | 36 / 34 | Grandfather today, 65: his artery has narrowed. A narrowing does not mean a blockage (line 2 = S0-07.pan.2 line 2) | F-187, F-183 | G-061, G-062 | final |
| V4-05.fbr.2 | fbr | Өвөө өнөөдөр 65: судас нь нарийссан.<br>Хуримтлалын дээр бүрхүүл үүссэн. | 36 / 32 | NEW TERM «бүрхүүл». NEW (jury demo only, `route=demo`, where V4-04 is not shown): grandfather today, 65: his artery has narrowed. A cap has formed over the deposit. Without it the demo's next page (V5-01, "what if the cap cracks?") names a cap the student never met; "a narrowing is not a blockage" is still said on the demo by S5-05.pan.1 (V7-01) | F-187, F-079, F-183 | G-061, G-067, G-071* | PROV |
| V5-03.fbr.1 | fbr | Чиний таамаглал: {P3}<br>Бүрхүүл хагарч, ялтас хагаралд наалдлаа. | 22 + option / 40 | You predicted: ... The cap cracked and platelets stuck to the crack (line 2 = S5-05.fbr.3, unchanged) | F-099, F-101 | G-071*, G-007, G-074 | PROV |
| V5-04.fbr.1 | fbr | Фибрин, улаан эс нэмэгдэж, бүлэн улайлаа.<br>Судас бөглөрлөө. | 41 / 16 | Fibrin and red cells were added and the clot turned red. The artery is blocked (line 1 = S3-91.pan.3; line 2 new, without «люмен», which would be a second new term) | F-106, F-107 | G-089, G-092, G-062 | final |
| V5-05.cap.1 | cap | Загварт: бөглөрлийн дараах зүрх.<br>Зүрхийг сонгоорой. | 32 / 18 | In the model: the heart after the blockage. Select the heart. (line 1 = S3-11.cap.1 line 1.) The LARGE HEART alone, never the body or a view with the body's outline (V-16, F-198 round 2 (e)). SUPERSEDED BY D-040 (section 39): shown on the IN-BODY heart at level L1 (the heart large, the chest outline faint, the head out of view), never at L0; NOTE.note.33 in the strip's turns; wording unchanged («Загварт» frames it) | F-189 | G-180, G-062, G-041 | final |
| V5-05.fbr.1 | fbr | Бөглөрлийн цаадах булчинд цус дутагдах<br>тул үхжинэ: зүрхний шигдээс (инфаркт). | 38 / 38 | NEW TERM «зүрхний шигдээс (инфаркт)». REWRITTEN (draft «Бөглөрлийн цаадах булчинд цус хүрэхгүй. / Энэ бол зүрхний шигдээс (инфаркт).»): beyond the blockage the muscle lacks blood, so it dies: a heart attack (infarction). Two reasons: (1) "no blood reaches" overstates F-027 (very small connections; the designer's question 3), and «бараг» made 45; «цус дутагдах» is the textbook's phrase (G-076, Bio IX p. 55) and matches the overlay legend ("too little blood"); (2) the draft equated "too little blood" with a heart attack - but the stairs (V4-06) are too little blood WITHOUT a heart attack (F-187: "the narrowing is a small heart attack" is a forbidden wording). A heart attack is muscle DYING for want of blood (F-167, F-113): «үхжинэ» (G-080, as S3-07.log.1). No time is stated (F-114 stays in the teacher guide) | F-113, F-167, F-184, F-189 | G-076, G-080, G-079, G-042 | final |
| V5-05.fbr.2 | fbr | Ийм бүлэнгүйгээр ч шигдээс болж болно.<br>Батын өвөөгийн зүрх цохилсоор. | 38 / 30 | A heart attack can also happen without such a clot (S3-06.pan.1 line 3). Bat's grandfather's heart keeps beating (S3-05.cap.4 line 2; F-164, no "usually" for the invented patient). D-040 (section 39): NOT USED ON ROUTE V - the heart in view is the body model's, so a line naming it as the grandfather's makes the model the grandfather; route V shows V5-05.fbr.3. The row stays for the Update 01 route | F-113, F-164 | G-079 | final |
| V6-01.cap.1 | cap | Өсгөлт {MMAG}×<br>Баллоныг товч барьж хийлээрэй. | 14 / 30 | NEW TERM «баллон». Value caption (the cutaway's M) and: hold the button to inflate the balloon (the balloon is seen on the wire). Strip «Товчилсон». CONDITION: after the hold, S4-04.cap.3 («Бодит баллоныг ихэвчлэн 15-30 секунд / хийлдэг. Энд товчилсон.») is shown once on the main and short routes (Simplification 24's label; review finding S-9). V3.1 W7 (bio 2026-12-10 lesson-v31 item 2): line 2 alone stands under V6-01.cap.2 (one three-line panel) from the start of the balloon hold to its stop; NOT during the stent hold (the balloon is already full and the lever shows the stent): there V6-01.cap.2 alone with hint V5-04.h1.1 | F-123, F-155 | G-124, G-098 | final |
| V6-02.fbr.1 | fbr | Стент үлдэж, судсыг нээлттэй барина. | 36 | The stent stays and holds the artery open (S4-05.fbr.1 without «люмен») | F-123 | G-099, G-021 | final |
| V6-03.cap.1 | cap | Цус дахин урслаа. Цустай хамт урсацгаая. | 40 | The blood flows again. Let us flow along with the blood (G-199; never "go", "swim", "steer"). With V.btn.4; ride 3 runs downstream of the stent on unbroken wall, no stent, deposit or clot in view (V-10) | F-123, F-208 | G-199 | final |
| V6-03.fbr.1 | fbr | Бүлэн, товруу хананд шахагдаж үлдсэн.<br>Стент зөвхөн энэ нэг газрыг нээдэг. | 37 / 35 | CHANGED 2026-12-11 (section 45.4; was «Бүлэн, хуримтлал ...», 40): «товруу» on route V after the first-use pair (G-067 D-053 ruling). The clot and the plaque were pressed into the wall and stayed. The stent opens only this one place (S4-07.pan.2 lines 2-3, unchanged; the draft's 39 was a miscount) | F-123, F-181 | G-086, G-067, G-099 | final |
| V7-03.pan.1 | pan | Бат 15 настай, чамтай чацуу. Гурван<br>картыг дарж, зөвлөгөөг уншаарай. | 35 / 32 | Bat is 15, your age. Press the three cards and read the advice (title S5-03.ttl.1; cards S2-07.card.1-4, heredity locked). Forward-looking, never blame (F-193) | F-193, F-130 | G-106 | final |
| V7-03.fbr.1 | fbr | Бат хэзээ ч тамхи татаж эхлэхгүй. | 33 | Bat never starts smoking (S5-03.fbr.2 line 1) | F-130, F-193 | G-107 | final |
| V7-03.fbr.2 | fbr | Бат давс бага хэрэглэнэ. | 24 | Bat eats little salt (S5-03.fbr.3 line 1) | F-130, F-133, F-193 | G-116 | final |
| V7-03.fbr.3 | fbr | Бат илүү их дасгал хөдөлгөөн хийнэ. | 35 | Bat takes more exercise (S5-03.fbr.4 line 1) | F-130, F-193 | G-114 | final |
| V7-03.fbr.4 | fbr | Удамшлыг өөрчилж болохгүй. | 26 | Heredity cannot be changed (press on the locked card; completes nothing; S5-03.fbr.1 line 1) | F-132 | G-118 | final |

### 38.3 Draft rows that reuse existing rows (no new row) and pointers

| Draft id | Existing rows used unchanged | Ruling |
|---|---|---|
| V0-01.*, V0-02.*, V0-03.pan.1 | S0-01 rows; S0-03.pan.1, .pan.2, .fbr.1; S0-04.pan.1 | Confirmed. S0-04.pan.1 names «титэм судасны нарийсал» before V2-02 gives «зүрхний титэм судас»: accepted as the diagnosis's name, introduced by the teacher's slide 1 (TEACHER_GUIDE 0.2) |
| V3-02.cap.1, V5-02.cap.1 | V.ride.cap.1 (pointer) | Confirmed; «Чи улаан эс.» and «Өнөөдөр, 65 нас. Хуримтлал руу явцгаая.» stay withdrawn |
| V3-03.fbr.1 | V.note.9's text in the caption layout (pointer) | Confirmed (42 of 43) |
| V4-02.cap.1, V4-03.cap.1 | S2-03.cap.1 | Confirmed; each run's «{MO}» computed from that run (F-153 round 8) |
| V4-06.* | S0-07.cap.2, S0-07.fbr.2 lines 2-3, S0-07.pan.2 line 1, ROOM.call.1 / .2 | Confirmed, on the LARGE HEART alone (F-198 round 2 (e)). D-040 (section 39): at level L1 on the in-body heart with V.note.13 standing; page 3 is V4-06.pan.1 instead of S0-07.pan.2 |
| V5-01.*, V5-02.pan.1 | STEP.ttl.3, S3-01.pan.1, S3-01.btn.1 / .2; S3-02.pan.1, .card.1-3 | Confirmed (the "what if" frame and "nobody is in pain" kept) |
| V5-04.cap.1 | S3-05.cap.1 | Confirmed |
| V5-06.*, V5-90.*, V5-91.* | STEP.ttl.4, S3-12 rows, NOTE.note.34; S3-90.pan.1-2; S3-91.pan.1-4 | Confirmed |
| V6-01.pan.1, V6-01.fbr.1, V6-02.cap.1, V6-03.fbr.2 | C2-01.pan.3; S4-04.fbr.1; S4-05.pan.1 (stent first use); S4-06.pan.2 | Confirmed; add S4-04.cap.3 after the balloon (V6-01.cap.1 condition) |
| V7-01.*, V7-02.*, V7-04.* | STEP.ttl.5, S5-05.pan.1; S5-02 rows; S5-04.pan.3, the log page 1, S5-04.pan.2 | Confirmed (V-18: today, the call, the class task on every route) |

### 38.4 Notes and counts

Strip notes by view on route V (one note at a time, UI-52; none disappears, V-18; the designer orders the turns):
the body - V.note.1a, V.note.1b (or .1c), V.note.2, V.note.7, V.note.10, optional V.note.6, the legend V.legend.1 / .2
standing; the route marker - V.note.8 with «Загвар»; every ride - V.note.9 with «1/{N}», NOTE.note.23 at its start,
V.note.5, NOTE.note.25, and NOTE.note.1 once per route; the wall runs - NOTE.note.7, NOTE.note.5 (and .14; V.note.20
right after .5 wherever enlarged red cells are also in view, section 43), NOTE.note.12,
V.note.4 while the white cells enter; the cutaway, the crack, the clot and the large heart - their reviewed notes
(NOTE.note.30, .19, .21, .33) as in SCENES V.6.

Lines beside a «Дараах» button (UI_RULES J.10 ruling 9, about 29): if these rows are shown in the caption layout with
the button, their line 2 is too long and they need the `none` mark (the next press elsewhere) or the explain layout -
V1-02.fbr.1 (34), V2-02.fbr.1 (40), V4-02.fbr.1 (38), V4-03.fbr.1 (33), V4-04.fbr.1 (42), V4-05.fbr.1 (34), V4-05.fbr.2
(32), V5-03.fbr.1 (40), V5-05.fbr.1 (38), V5-05.fbr.2 (30), V6-03.fbr.1 (35). The marks of section 18 are not set for
route V in this pass (the lesson-designer proposes them with the build; the tool reads V ids once the filter exists).
(Settled in section 40, 2026-12-08.)

Rows: 523 live before + 60 new = 583 live + 22 retired; OVER 0. PROV rows added: V.menu.1, V.note.3, V.note.5,
V.ride.cap.1 (G-197*), V4-04.fbr.1, V4-05.fbr.2, V5-03.fbr.1 (G-071*). Physician's read (as section 21; listed here, not
repeated there): V5-05.fbr.1 (heart attack defined as muscle dying for want of blood) and V1-02.fbr.1. Biology
teacher's read (as section 20; listed here): every row of this section, with these questions: «капсул» (GLOSSARY question 34); «зураас» and «том судсууд» (question
38); «Улаан эс шиг жижиг болсноо төсөөлөөрэй» natural?; «Өвөө 15 настай байхад, чамтай чацуу.» as a caption phrase;
«... цус дутагдах / тул үхжинэ» - is the muscle read as the subject?; «Цонхоор харах» for "watch from the window".

## 39. Sixteenth pass, 2026-12-07: D-040 - the heart stays in the body (the in-body "what if", the ECG-like trace, the ribs)

Inputs: DECISIONS D-036 to D-040; `docs/reviews/bio-2026-12-07-V02-plan.md` (V-16), `docs/reviews/bio-2026-12-07-V02-round2.md`
(S-4, R-10) and its section "D-040 re-ruling" (the rulings behind every row here); SCENES part V; FACTS F-164, F-187,
F-189, F-195, F-198 to F-208 and the new F-210 (ECG), F-211 (rib cage); GLOSSARY G-187, G-201, G-202. Lengths counted by
hand, letter by letter (code points, spaces and punctuation included). `audit:text-fits` is binding. Every Mongolian line
is an AI agent's: ALL need the biology teacher's read (GLOSSARY questions 39, 40); V.note.14 and the trace also the
physician's (question 41).

What changes for the rows of section 38 (glosses updated in place; no wording changed): V2-02.cap.1, V3-01's marker,
V4-06.*, V5-05.cap.1, V7-01 to V7-04 are shown on the IN-BODY heart at level L1 (the heart seen closer, the whole body
world enlarged by M, F-200), not on a separate large heart; V5-05.fbr.2 is NOT used on route V (V5-05.fbr.3 replaces it);
NOTE.note.33 also stands at L1 in the in-body "what if" states; V.cap.1 also gives L1's computed M.

Routing: the new ids use group `V` (the D-037 route string filter, as section 38).

### 39.1 New rows

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| V.note.11 | note | Шугам нь зүрхний цахилгаан бичлэгийн загвар. | 44 | NEW TERM (descriptive, everyday words) «зүрхний цахилгаан бичлэг». The line is a model of the heart's electrical recording (ECG; Simplification 57). In the strip's turns whenever the trace is in view (L0 and L1); first from V1-02 (V1-01's screen carries the body's term). At the plan of 44 (fit 49). Never a word on the screen panel itself (instruments carry no words, UI-43) | F-210 | G-201 | final |
| V.note.12 | note | Хүний биеийн загвар: хэний ч бие биш. | 37 | Model of a human body: nobody's body (D-040 (2): "label the body as a model"). In the body's note turns at L0 (V1 and the finish) and at least once in each visit to L1 in which the heart shows a story state (V4-06, V5-05, V7-01). The body is never named, addressed or called a person (G-187) | F-198 | G-187, G-133 | final |
| V.note.13 | note | Загварт: Батын өвөөгийнх шиг нарийсал. | 38 | In the model: a narrowing like Bat's grandfather's. The framing of the "today" case on the in-body heart: standing note (in turn with the overlay and trace notes) at L1 in V4-06 (stairs) and V7-01 to V7-04, together with the locator ring on the LAD at the place (the narrowing is inside the wall and cannot be seen from outside, F-085). Never together with NOTE.note.33 (the "what if"). It also names Bat on the screen of V4-06.pan.1, whose «өвөөгийн» is otherwise bare (Sensitivity note, Update 01 rule 2). Alternative for the teacher: «...нарийсалтай.» (41) | F-187, F-183, F-085 | G-133, G-061, G-178 | final |
| V.note.14 | note | Ийм бөглөрөлд бичлэг өөрчлөгдөж болно. | 38 | With such a blockage the recording can change. In turn with NOTE.note.33 at V5-05 (L1, state (c)) while the trace shows the simplified ST elevation (F-210 ruling (4)). "Can", never "always" or "shows a heart attack": the ECG may be normal (ESC 2023); students do not read ECGs (teacher guide, F-210 (9)) | F-210 | G-201, G-062 | final |
| V5-05.fbr.3 | fbr | Ийм бүлэнгүйгээр ч шигдээс болж болно.<br>Шигдээсийн үед зүрх ихэвчлэн цохилсоор. | 38 / 39 | ROUTE V FORM of V5-05.fbr.2 (D-040): a heart attack can also happen without such a clot (line 1 = V5-05.fbr.2 line 1, unchanged). During a heart attack the heart usually keeps beating (F-164: "usually" REQUIRED in the general sentence; it keeps the sentence true for students who lost a relative whose heart stopped). Replaces "Bat's grandfather's heart keeps beating", because the heart in view is now the body model's: naming it as the grandfather's makes the model the grandfather. The model's heart keeps beating on screen (rate 70, F-164 ruling 1). Line 2 is over the about 29 beside «Дараах»: `none` mark or the explain layout (as .fbr.2) | F-113, F-164 | G-079, G-041 | final |
| V4-06.pan.1 | pan | Тиймээс өгсөхөд өвөөгийн цээж өвддөг.<br>Нарийсал нь бөглөрөл гэсэн үг биш. | 37 / 34 | ROUTE V FORM of S0-07.pan.2 (D-040): that is why grandfather's chest hurts when he climbs. A narrowing does not mean a blockage (line 2 = S0-07.pan.2 line 2, unchanged). At L1 the model's chest outline is in view, so S0-07.pan.2's «цээж нь» ("his chest") could be read as the MODEL's chest hurting; the pain is named as the grandfather's (F-187: his effort pain), the model shows no pain. «өгсөхөд» alone after S0-07.fbr.2 line 2 «Шатаар өгсөхөд ...»; Bat is named on the same screen by V.note.13. The rest half of angina ("the pain goes with rest") stays out of student text (F-187 round 2) | F-187 | G-078, G-061, G-062 | final |

| V.note.15 | note | Зураасыг удаашруулж зурсан. | 27 | ADDED (coordinator follow-up, ART_BIBLE V.9.5): the streaks are drawn slower. In the strip's turns at L2 (the LAD on the in-body heart, about 5x), where the LAD's true mean speed x M is over xr's 10 degrees per second, so every streak of the level is drawn at one reduced factor while the heart, the trace and the sound stay real time (FACTS F-204 (11), Simplification 59); also at any other level where streaks are uniformly slowed. Not needed where only the systolic peaks are capped (F-204 (10)). Same form as Simplification 52's «Цохилтыг удаашруулж зурсан.» | F-204, F-042 | G-200 | final |

LEVELS (coordinator follow-up, ART_BIBLE V.9.4.1): in this section "L1" means the heart-close levels L1 (chest in situ,
about 2.5x) AND L2 (the LAD on the in-body heart, about 5x); the story states live at L2 and may persist at L1; L0 never
shows them. On route V V.note.2 is NOT used (the art's twigs make it false, FACTS F-198 (h)); V.note.6 takes its place in
the body's turns.

### 39.2 Rows reused on the in-body heart (no new row) and the states that may appear there

| State on the in-body heart (L1 only; never at L0) | Rows | Condition |
|---|---|---|
| Generic / healthy (V2-01, V2-02, V3-01) | V2-01.*, V2-02.*, V3-01.cap.1, V.note.8 | Trace normal; no framing note needed (V3-01's caption sets the time "when grandfather was 15") |
| Today, narrowed, at rest (V7-01 to V7-04) | STEP.ttl.5, S5-05.pan.1, S5-02.*, V7-03.*, S5-04.* | V.note.13 standing; locator ring at the place; trace normal; overlay (if on) «Цус хүрэлцэнэ» everywhere (F-187) |
| Today, on the stairs (V4-06, DEEPEN) | S0-07.cap.2, S0-07.fbr.2 lines 2-3, V4-06.pan.1, ROOM.call.1 / .2 | V.note.13 standing; heart, sound and trace to 100 per minute and back (F-188); overlay shortfall in the LAD territory beyond the narrowing; trace shape unchanged; the body does not move, climb, breathe faster, sweat or change colour |
| "What if": blocked (V5-05) | V5-05.cap.1, V5-05.fbr.1, V5-05.fbr.3, NOTE.note.33, V.note.14, ROOM.call.1 / .2 | NOTE.note.33 every other turn; state (c) of F-189 (D-040 clause); trace with the simplified ST elevation already present after the fade; calm panels CALM.pan.5 |
| "What if": reopened (only if a route adds it; NOT on route V by default) | S4-06.fig.2 lines as captions, NOTE.note.33 | Blood flows again beyond the place (streaks resume), the territory still barely contracts, the overlay turns to «Цус хүрэлцэнэ» (F-189 round 2 (2), F-195); the trace panel is absent (F-210 (5)) |
| "What if": months later, scar (only if a route adds it; NOT on route V by default) | S4-06.cap.4, S4-06.cap.5, STRIP.fld.time.10, NOTE.note.33, NOTE.note.36 | Scar per F-192 (pale patch where full-thickness near the apex, sheen kept, a little thinner, no bulge); the trace panel is absent; the return to "today" (V7-01) is a world fade, never a visible healing |

### 39.3 Counts

Rows: 583 live + 7 new (V.note.15 added after the coordinator's follow-up) = 590 live + 22 retired; OVER 0. PROV rows added: none (no provisional glossary word; the
teacher still reads every wording, questions 39-40). No row retired (V5-05.fbr.2 and S0-07.pan.2 stay for the Update 01
route). Lines beside a «Дараах» button over about 29: V5-05.fbr.3 (39), V4-06.pan.1 is a panel. Biology teacher's read:
all six rows. Physician's read: V.note.14 with the trace (question 41) and V5-05.fbr.3 line 2.

## 40. Seventeenth pass, 2026-12-08: route V caption marks, the demo V4-05 caption (T-008 Wave B)

Input: SCENES part V ninth revision (the S-13 paragraph after V.6, V.4a, the demo row of V.7), bio round 2 finding S-13,
`src/lesson/plan-u02.js` (the u02 skeleton), `src/scenes/pages.js` (`caption()`: a row marked `next` gets «Дараах», any
other row none), `tools/strings-from-script.mjs` (two packs, main and u02; marks checked per pack; `idsIn` needs a step id,
so group rows such as the route V value line or the ride caption cannot be named in the section 18 table and are not).
Lengths counted by hand, letter by letter; `audit:text-fits` is binding.

### 40.1 The marks

| Rows | Ruling |
|---|---|
| V2-02.fbr.1, V4-02.fbr.1, V4-03.fbr.1, V4-04.fbr.1, V4-05.fbr.1, V4-05.fbr.2, V5-03.fbr.1, V5-05.fbr.1, V5-05.fbr.3, V6-03.fbr.1 | The designer's proposal CONFIRMED: mark `none`, shown in the EXPLAIN layout (the full panel, «Дараах» in its button row below the lines; with a value, the "full panel with a value" layout). Every line is within 43. Never a caption with «Дараах» beside line 2 (J.10 ruling 9: about 29); `caption()` gives a `none` row no button, so as a caption the step would have no forward press. Not split into two one-line captions either: V4-04.fbr.1 and V5-05.fbr.1 are ONE sentence over two lines, and a second page beginning «бараг ...» or «тул үхжинэ ...» repeats the lower-case fault of section 37 |
| V1-02.fbr.1 | NOT the explain layout: the body view at L0 takes no full panel (UI_RULES UI-151: it would hide the chest and the heart, the pulse light and the returning blood the row describes). Line 2 rewritten «Вен цусыг буцааж зүрх рүү авчирна.» (34) -> «Вен цусыг зүрх рүү буцаана.» (27, "veins return the blood to the heart"; same claim, F-198, F-202), so the row is a caption with «Дараах»: mark `next` (41 / 27). Ten rows remain under `none`, not eleven |
| V2-02.fbr.2, V3-02.fbr.1, V5-04.fbr.1 | Added `next` (each ends its step with "next", SCENES V.6, and fits: one line 40; 37 / 24; 41 / 16), so `audit:text-fits` does not list them as differing marks when built as captions |
| Value captions | V4-04.cap.1 and V6-01.cap.1 (BIG «Өсгөлт {MMAG}×») added to the "Value captions" paragraph: the generated META gains `valueLine`, which `caption()` reads; the plan's `value: 'row'` and META then agree |

CONDITIONS for the explain layout (binding for the build; the bio visual review of Wave C checks them on captures):
1. The panel opens only AFTER the thing its lines describe has been in view: the run, the crack or the clot replay
   finished (the world still at least 1 s), and at L2 the LAD territory overlay with its legend in view at least about
   2 s after the press (V2-02.fbr.1, V5-05.fbr.1, V5-05.fbr.3). The panel zone reaches +9.5 degrees and the in-body heart
   is centred about +7 (UI-153): the panel covers most of the heart, as at the hearts in section 35.1 (3).
2. Nothing changes under the panel (no run, crack, clot, fade or state change while it stands); after «Дараах» the same
   view is back before anything else happens.
3. The prediction rows (V2-02.fbr.1, V4-02.fbr.1, V5-03.fbr.1) keep «Чиний таамаглал: {P}» as line 1 of the same panel.
4. The new terms of V4-03.fbr.1, V4-04.fbr.1, V4-05.fbr.2 and V5-05.fbr.1 are set in weight 700 on the panel (UI-47).
5. The value line belongs to the FIRST page after a fade (V.4): at V5-03 «Өсгөлт 20 000×» stands on the caption of the
   crack stage, before the crack; the skeleton's `value: 'W'` on the feedback page is a stub placement, not the build's.
If xr finds a panel placement that hides an exhibit while the student needs it, the row comes back here for a rewrap;
the layout is not changed silently.

### 40.2 The demo V4-05 caption (`route=demo`, `route=demo5`: no V4-04, one press 35 -> 65)

APPROVED, no new row: the route V value line «Өсгөлт {MAG}×» as the BIG line (the cutaway's computed M, the same value
as the strip, 40 by design) and S2-03.h1.1 «Насны тохируулгыг нэг удаа дараарай.» (36, "press the age dial once") as the
ONE BODY line, unchanged; a value caption marked `none` (the dial press is the action, no button), so the BODY line holds
43. A hint row used as a caption's line is the pointer pattern of section 38.3 (V3-03 shows V.note.9's text). V4-04.cap.1
is REJECTED here: "press twice" is a false instruction where one press goes 35 -> 65.
Conditions: (1) the age read-out on the dial shows 35 before the press and 65 after it, so the 30 years are seen; (2) the
run's time value on the strip is computed from its own 30 years and seconds (S-10, F-153 round 8 (a)); no line that
says "10 years" (S2-03.cap.1) is on this page; (3) hint 1 of this page is the same line again (no other text), hint 2
the dial's outline; (4) V4-05.fbr.2 follows (the cap's first use on the demo, S-5).
Considered and not taken: a new row «Өсгөлт {MMAG}×<br>Насны тохируулгыг дарж, 30 жил урагшлаарай.» (14 / 43): at the
edge of 43, and a typed «30» must equal the run's constant (QA 3.1) - the read-out already shows the jump.

### 40.3 Counts, readers, regeneration

Rows: 590 live + 22 retired, unchanged (no row added or retired); one text change (V1-02.fbr.1 line 2); OVER 0. FACTS:
no row changed (F-198, F-202 behind V1-02.fbr.1; F-153, F-183 behind the demo caption). Biology teacher's read (section
20): is «Вен цусыг зүрх рүү буцаана.» natural? V1-02.fbr.1 stays on the physician's list (claim unchanged).
The main session regenerates BOTH string packs with `node tools/strings-from-script.mjs` (then `--check`; not run by
this agent): `src/lesson/strings.js` (main: only the SCRIPT hash changes - no main-pack row or mark changed) and
`src/lesson/strings-u02.js` (u02: the new V1-02.fbr.1 line 2; `btn: 'next'` on V1-02.fbr.1, V2-02.fbr.2, V3-02.fbr.1,
V5-04.fbr.1; `btn: 'none'` on the ten rows of 40.1; `valueLine` on V4-04.cap.1, V6-01.cap.1).
For the lesson-designer (SCENES is theirs): the S-13 paragraph after V.6 and the V1-02 row ("line 2 is 34") follow this
section; the comment "PROPOSED for bio" on the demo V4-05 page in `src/lesson/plan-u02.js` can say "approved, SCRIPT 40.2".

## 41. Eighteenth pass, 2026-12-09: EXPERIENCE-V3 (D-046, T-009) - the route V experience lines

Inputs: `docs/lesson/EXPERIENCE-V3.md` (425e79d) part 6 (NEW-1 to NEW-4) and every reused row in its beats B0-B7.
Review, reasons and the rulings behind every row: `docs/reviews/bio-2026-12-09-experience-v3.md`. Lengths counted by
hand, letter by letter (code points, spaces and punctuation; placeholders as literal text, `{EMERGENCY_NUMBER}` as «103»);
`audit:text-fits` is binding. Every Mongolian line is an AI agent's: ALL 14 rows need the biology teacher's read
(questions below). Routing: group `V` and steps `V4-` to `V7-` (the u02 pack, D-037). These rows are for the V3 flow
(`?preview=1&u02=1&v3=1`); route V keeps its section 38-40 rows until the owner accepts V3.

### 41.1 New rows

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| V4-02.cap.2 | cap | Товчийг барьж, цагийг урагшлуулаарай. | 37 | NEW-1 APPROVED as written: hold the button to move time forward. B3, with the age lever; each stretch stops by itself (25, 35, 45, 65). Strip: «Секундэд {MO} сар» computed per stretch (F-153 round 8 (a)), NOTE.note.12 beside the age read-out at every stop | F-153, F-159 | - | final |
| V5-04.h1.1 | h1 | Товчийг барьж, юу болохыг хараарай. | 35 | NEW-2 CHANGED (draft «Товчийг барьж, бүлэн үүсэхийг хараарай.»): hold the button and watch what happens. Hint 1 of the B4 clot hold (not a page). A hint can appear before V5-04.fbr.2 gives «цусны бүлэн (тромб)» its first use, so it names nothing | - | - | final |
| V6-01.cap.2 | cap | Эмч ихэвчлэн бугуйн артериар урт, нарийн<br>уян гуурс оруулдаг. | 40 / 19 | NEW-3 CHANGED (draft «... бугуйгаар урт, нарийн / уян гуурс оруулдаг.»). NEW TERM «уян гуурс». Doctors usually put a long, thin flexible tube in through the artery at the wrist. «бугуйн артериар» as G-096's first-use sentence: "through the wrist" alone can be read as a vein (a drip) or the skin. «ихэвчлэн» required (F-122). B6 at L1 while the tube is held forward (strip «Товчилсон»; NOTE.note.33 in turn); the tube follows arteries only (FACTS F-122 V3 clause). V3.1 (bio 2026-12-09 Q-B): also approved at L3 (the section) as the entry caption of W7, on condition that the balloon arrives on its own visible shaft over the wire (so «уян гуурс» names something the student sees, not the bare wire; the caption stays until that shaft is in view) and the wire is drawn at its computed thickness (0.36 mm x M, F-125); strip «Товчилсон», NOTE.note.33 in turn | F-122 | G-096, G-105, G-022 | final |
| V6-02.fbr.2 | fbr | Стент (тэлэгч) бол торон хоолой.<br>Тэр үлдэж, судсыг нээлттэй барина. | 32 / 34 | NEW-4 CHANGED (draft «Стент (тэлэгч) үлдэж, судсыг нээлттэй барина.» = 45, over 43, and no definition at first use). NEW TERM «стент (тэлэгч)». A stent is a mesh tube. It stays and holds the artery open (G-099: «... торон хоолой»; F-123). After the stent hold. Line 2 over the about 29 beside «Дараах»: mark `none`, explain layout (section 40.1 conditions) | F-123, F-161 | G-099, G-021 | final |
| V5-03.fbr.2 | fbr | Бүрхүүл хагарч, ялтас (тромбоцит)<br>хагаралд наалдлаа. | 33 / 18 | REPLACES S5-05.fbr.3 on V3. NEW TERM «ялтас (тромбоцит)» (the bracket is the first-use form, R-9; V3-02.fbr.1, the old first use, is cut). The cap cracked and platelets (thrombocytes) stuck to the crack. After the crack (B4); strip NOTE.note.19 with «Загвар», NOTE.note.33 | F-099, F-101 | G-071*, G-007, G-074 | PROV |
| V5-04.fbr.2 | fbr | Улаан эс баригдаж, цусны бүлэн (тромб)<br>судсыг бөглөлөө. | 38 / 16 | REPLACES V5-04.fbr.1 on V3. NEW TERM «цусны бүлэн (тромб)» (S3-01.pan.1, the old first use, is cut). Red cells were caught; a blood clot (thrombus) blocked the artery. «Фибрин» is NOT named: it would be an unexplained second new term; the threads are seen (NOTE.note.6, NOTE.note.21 in the strip turns). Mark `next` (line 2 within 29) | F-106, F-107, F-108 | G-005, G-086, G-062 | final |
| V5-05.fbr.4 | fbr | Бөглөрлийн цаадах булчинд цус дутагдах<br>тул үхжинэ: зүрхний шигдээс (инфаркт).<br>Шигдээсийн үед зүрх ихэвчлэн цохилсоор. | 38 / 38 / 39 | The one B5 page (Q3): V5-05.fbr.1 unchanged + V5-05.fbr.3 line 2. NEW TERM «зүрхний шигдээс (инфаркт)». Beyond the blockage the muscle lacks blood, so it dies: a heart attack (infarction). During a heart attack the heart usually keeps beating («ихэвчлэн» REQUIRED, F-164; Sensitivity note). Line 1 of V5-05.fbr.3 is the strip note V.note.16. Explain layout, `none`; opens only after the overlay and its legend have been in view about 2 s (40.1 condition 1) | F-113, F-167, F-189, F-164 | G-076, G-080, G-079, G-042 | final |
| V6-03.fbr.3 | fbr | Бүлэн, товруу хананд шахагдаж үлдсэн.<br>Стент зөвхөн энэ нэг газрыг нээдэг.<br>Бодит амьдралд үргэлж ийм амжилттай биш. | 37 / 35 / 40 | CHANGED 2026-12-11 (section 45.4; was «Бүлэн, хуримтлал ...», 40): «товруу» on route V after the first-use pair (G-067 D-053 ruling); narration №29 re-recorded. The B7 page after ride 3 (replaces "V6-03.fbr.1 line 2 + S4-06.pan.2"). The clot and the deposit were pressed into the wall and stayed. The stent opens only this one place. In real life it is not always this successful. Line 1 is required (the deposit and the disease remain, SCENES rule 14 (g)); line 3 is self-contained, so S4-06.pan.2's line 1 is not needed. Explain layout, `none` | F-123, F-127, F-181 | G-086, G-067, G-099 | final |
| V7-02.fbr.2 | fbr | Том хүний цээж өвдвөл бүү хүлээгээрэй.<br>Тэр даруй түргэн тусламж дуудаарай: {EMERGENCY_NUMBER} | 38 / 39 with «103» | THE LIFE MESSAGE on the V3 final page at L0, after S5-05.pan.1 line 1 (3 BODY lines with «Дуусгах»). If an adult's chest hurts, do not wait. Call the ambulance at once: 103 (line 2 = S5-02.fbr.1 line 2 unchanged; the number last, alone after the colon, R-6). REPLACES S5-02.fbr.1 here: without S5-02's question its «Өнгөрөх болов уу ...» had no subject. "Adult" keeps the call for the heart-attack picture of F-135 (not every child's chest ache); teacher reads «Том хүний» | F-135, F-137, F-138 | G-078, G-153, G-154, G-152 | final |
| V.calm.2 | pan | Загвар түр зогссон.<br>Зүрх нь зогсоогүй, зөвхөн зураг зогссон. | 19 / 40 | REPLACES CALM.pan.5 on V3 (no grandfather in the headset): the model is paused. Its heart has not stopped; only the picture has stopped. On every calm panel while a "what if" state is in view (B4 from the crack to B7 at L2): a heart frozen by the calm view must not read as a heart that stopped (F-164; Sensitivity note) | F-164 | G-133 | final |
| V.note.16 | note | Ийм бүлэнгүйгээр ч шигдээс болж болно. | 38 | Strip form of V5-05.fbr.3 line 1 (Q3): a heart attack can also happen without such a clot (SCENES rule 14 (b): said once). In the B5 turns with NOTE.note.33, V.note.14, V.note.12, from the moment the overlay is in view. V3.1 (bio 2026-12-10 lesson-v31 D-3): W6 waits for a press before its page, so this note enters the turns only AFTER V5-05.fbr.4 has been shown (the first use of «шигдээс»); before that the blocked heart's turns are NOTE.note.33, V.note.14, V.note.12 | F-113, F-167 | G-079 | final |
| V.note.17 | note | Ихэвчлэн баллоныг 15-30 секунд хийлдэг. | 39 | Strip form of S4-04.cap.3 (Q3): usually the balloon is inflated for 15-30 seconds. With the time value «Товчилсон» (STRIP.fld.time.7) during and after the balloon hold; «ихэвчлэн» required (F-123 "most operators") | F-123, F-155 | G-098 | final |
| V.note.18 | note | Цус хүрсэн ч энэ хэсэг бараг агшихгүй. | 38 | Strip form of S4-06.fig.2 line 1: blood reaches it, but this part barely contracts. B7 at L2 in state "(c) reopened", in turn with NOTE.note.33; the overlay turns to «Цус хүрэлцэнэ» gradually; the trace panel is ABSENT (F-210 (5)) | F-195, F-189 | G-181 | final |
| V.note.19 | note | Хүн бүрийн судас ингэж нарийсдаггүй. | 36 | Not everyone's artery narrows like this. B3, in the strip from the 45 stop and standing at 65 with NOTE.note.12 (FACTS Sensitivity note: no personal forecast, F-097; F-159 are population statements). Needed because the story of a named patient left the headset (D-046) and the age run starts at the student's own age | F-159, F-097, F-183 | G-061 | final |

### 41.2 Reused rows in V3 (no new row)

Approved unchanged in their V3 places (review part 4): S0-01 rows; S0-03.pan.1 and the calm panel; V1-02.fbr.1 line 1;
V2-02.fbr.2; V3-01.cap.1 line 2 with V.ride.cap.1 and the BIG line V.cap.1 (both rides); V6-03.cap.1 with V.ride.cap.1;
V3-03.cap.1 (V.note.9 on the strip); V4-01.pan.1, .ans.1, .ans.2; V4-02.fbr.1; V4-03.fbr.1 line 2 (35); V4-05.fbr.2 line 2
(45; also the demo's 65 stop); V4-05.fbr.1 line 2 (65); NOTE.note.33's text as the B4 caption with S3-01.btn.1;
V6-01.cap.1 (both lines); S5-05.pan.1 line 1 (final page). NOT used on V3: V3-01.cap.1 line 1, V4-05.fbr.1 / .2 line 1
(grandfather), V5-04.fbr.1, V5-05.fbr.1 / .3 as separate pages, V5-05.fbr.2, V.note.13, CALM.pan.5, S4-04.cap.3 as a
caption, S4-06.pan.2, S5-02.fbr.1 alone. Strip notes required per beat: review part 3 (E-6, E-7) and part 1 (R1-a, R1-b,
R1-d).

V3.1 as built (ebdfc1f), NEW USES approved by `docs/reviews/bio-2026-12-10-lesson-v31.md` (no text changed): hint 1 lines
V2-01.cap.1 (W1, press the heart), V2-02.cap.1 (W2, the LAD at L2, the only vessel inside the target), V5-05.cap.1 line 2
alone (W6, the target is the whole heart; NOTE.note.33 frames the "what if" in the strip), V5-04.h1.1 (W7 stent hold);
V6-01.cap.2 + V6-01.cap.1 line 2 as one panel during the balloon hold only (see V6-01.cap.1); V.btn.4 under V6-03.fbr.3
after its 10 s (ride 3 on unbroken wall, F-208 (12), (18)); V4-03.fbr.1 line 2 at the demo's 35 stop (the lens in view).

### 41.3 Counts, readers, regeneration

Rows: 590 live + 14 new = 604 live + 22 retired; OVER 0. PROV added: V5-03.fbr.2 (G-071*). Biology teacher's read: all 14
rows, with these questions - «урагшлуулаарай» natural for "move time forward"?; «Том хүний цээж өвдвөл» or «Насанд хүрсэн
хүний ...» (longer)?; «зөвхөн зураг зогссон» for "only the picture stopped"?; «Улаан эс баригдаж, цусны бүлэн ... судсыг
бөглөлөө» - is the clot read as the subject?; «Хүн бүрийн судас ингэж нарийсдаггүй» clear and not frightening? Physician:
V7-02.fbr.2 (adult scope of the call line), V5-05.fbr.4 line 3, V.note.18. The main session regenerates the u02 pack with
`node tools/strings-from-script.mjs` once the V3 plan names these ids (not run by this agent).

## 42. Nineteenth pass, 2026-12-10: narration (D-050, T-009) - spoken forms and the route V Scene 3 presets

Review: `docs/reviews/bio-2026-12-10-narration.md`. Input: `docs/lesson/NARRATION.md` (404195e).

### 42.1 Spoken-form rules (audio only; the screen text does not change)

1. A first-use bracket «A (B)» is spoken «A буюу B» (one recording, no pause convention). Screen keeps the bracket (R-9).
2. «Ө/О, Ү/У» is spoken «Ө, О, Ү, У». Quotation marks are not spoken (light emphasis). A colon is a short pause.
3. `{EMERGENCY_NUMBER}` is never inside a line's audio: the line ends at the colon; the number is the file of the CURRENT
   string, spoken digit by digit as dialled («103» = «нэг тэг гурав», GLOSSARY G-152). No file for the current string =
   no number audio (never a stale number). No 112 file is recorded or shipped (F-138 rule 4).

### 42.2 New and changed rows

V5-91 replaces S3-91 and V5-90 replaces S3-90 on route V only (S3-91, S3-90 stay for Update 01): route V3.1 never
introduces Bat's grandfather, «люмен» or «фибрин», and under `s3=diagram` / `s3=skip` the first uses of V5-03.fbr.2,
V5-04.fbr.2 (and, on skip, V5-05.fbr.4) are not shown, so these pages carry the bracket forms.

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| V5-91.pan.1 | pan | Бүрхүүл ирмэгээрээ хагарлаа. | 28 | = S3-91.pan.1 unchanged (the cap cracked at its edge); own id so the V plan names only V rows | F-099 | G-071* | PROV |
| V5-91.pan.2 | pan | Ялтас (тромбоцит) наалдаж,<br>цайвар бүлэн үүслээ. | 26 / 20 | NEW TERM «Ялтас (тромбоцит)» (bio 2026-12-11 look-pass D-4: first use on `s3=diagram`, so the build bolds it). Platelets (thrombocytes) stuck and a pale clot formed (S3-91.pan.2 with the first-use bracket) | F-101, F-107 | G-007, G-091 | final |
| V5-91.pan.3 | pan | Улаан эс баригдаж, бүлэн улайлаа. | 33 | Red cells were caught and the clot turned red. «Фибрин» not named (as V5-04.fbr.2); the threads are drawn | F-107, F-108 | G-092 | final |
| V5-91.pan.4 | pan | Цусны бүлэн (тромб) судсыг бөглөлөө.<br>Загварын зүрх цохилсоор. | 36 / 24 | NEW TERM «Цусны бүлэн (тромб)» (bio 2026-12-11 look-pass D-4: first use on `s3=diagram`). A blood clot (thrombus) blocked the artery. The model's heart keeps beating (replaces «Люмен ...» and «Батын өвөөгийн ...»; F-164, Sensitivity note) | F-106, F-107, F-164 | G-005, G-086, G-062 | final |
| V5-90.pan.1 | pan | Загварт бүрхүүл хагарч,<br>цусны бүлэн (тромб) судсыг бөглөлөө. | 23 / 36 | NEW TERM «цусны бүлэн (тромб)» (bio 2026-12-11 look-pass D-4: first use on `s3=skip`; lower case as in the line). In the model the cap cracked and a blood clot (thrombus) blocked the artery. W5-90 = this page, then V5-05.fbr.4 unchanged (the core idea and «шигдээс» first use; strip V.note.16 after it, as on the main route). No call line here: the life message stays at W8 (V7-02.fbr.2) | F-099, F-106 | G-071*, G-005, G-086 | PROV |
| V.simp.11 | log | Хүн артери дотор суугаад чагнаж чадахгүй.<br>Ярианаас бусад дууг компьютер үүсгэсэн;<br>нэгийг нь ч биеэс бичиж аваагүй. | 41 / 39 / 32 | Route V form of LOG.simp.11 (optional log page): no person can sit inside an artery and listen; every sound except the speech was made by the computer; none was recorded from a body | F-166 | G-022 | final |

Changed in place: V.note.10 (section 41 table above; «Ярианаас бусад дууг компьютер үүсгэсэн.», 39).

### 42.3 Counts, readers, regeneration

Rows: +6 new (V5-91.pan.1-4, V5-90.pan.1, V.simp.11), 1 changed (V.note.10). Plan-u02: W5-91 rows ->
V5-91.pan.1-4; W5-90 rows -> V5-90.pan.1, V5-05.fbr.4 (V.note.16 in its strip); LOG.simp.11 -> V.simp.11 on route V.
Teacher read: all 6 new rows, V.note.10, and «буюу» as the spoken bracket. The main session regenerates the u02 pack
(`node tools/strings-from-script.mjs`; not run by this agent); `audit:text-fits` binding for V.note.10 (39) and the
two-line pages.

## 43. Twentieth pass, 2026-12-11: D-051 section particles and the D-052 wall close-up (T-009)

Review: `docs/reviews/bio-2026-12-11-d051.md`. Also applied the same day: the look-pass review's D-4 (NEW TERM marks in
the glosses of V5-91.pan.2, V5-91.pan.4 and V5-90.pan.1, section 42.2 above; `docs/reviews/bio-2026-12-11-look-pass.md`).

### 43.1 New rows

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| V.note.20 | note | Үнэндээ тэд улаан эсээс 350 дахин жижиг. | 40 | In reality they are 350 times smaller than a red cell (Simplification 60). DIRECTLY after NOTE.note.5 in the same turn cycle, never alone («тэд» = the particles NOTE.note.5 names; the pattern of S2-03.pan.1 line 3), in every cycle in which enlarged cholesterol particles AND enlarged red cells are in view (route V section: the 25 and 35 stops and any paused hold; the close-up only if a red cell is drawn there, F-217 (7)) | F-071 | G-066, G-005 | PROV |
| V.note.21 | note | Дотор давхрааны эсийг зузаан зурсан. | 36 | The cells of the inner layer are drawn thicker (Simplification 61). In the wall close-up's turns ONLY if the lining's thin part is drawn thicker than 2 µm x M (F-217 (2)); pattern of V.note.7 | F-212, F-217 | G-034 | PROV |

Turn order in the wall close-up (D-052; the lesson-designer sets the timing, one note at a time, UI-52): NOTE.note.7
(standing first: the channel is drawn without cells), NOTE.note.5 (K computed against the close-up's M), NOTE.note.14,
NOTE.note.12 beside the age read-out, V.note.21 if needed. On the section at the 25 and 35 stops: NOTE.note.5 ->
V.note.20 -> NOTE.note.14, with NOTE.note.30 / NOTE.note.35 (F-185 (m)) and NOTE.note.12 in the same cycle. No caption
or narration line changes: V4-02.fbr.1 line 2 «Холестерин ханан дотор нэвтэрч үлдлээ.» stays the student line of the
step.

### 43.2 Counts, readers

Rows: 610 live + 2 new = 612 live + 22 retired; OVER 0. PROV added: V.note.20, V.note.21. Biology teacher's read: is
«тэд» clear when the note follows NOTE.note.5 on the strip, or is «Холестерины хэсэг улаан эсээс 350 дахин жижиг.» wanted even
though it runs over the 44 plan (46; fit 49)?; «зузаан зурсан» natural for "drawn thicker"? The main session regenerates the u02 pack
(`node tools/strings-from-script.mjs`; not run by this agent).

## 44. Twenty-first pass, 2026-12-11: the wall close-up's entry caption (D-052, T-009)

Review: `docs/reviews/bio-2026-12-11-closeup.md` item 2. Draft: `docs/lesson/V02-lines-draft.md` part 4 (lesson-designer).

### 44.1 New row

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| V4-02.cap.3 | cap | Ойроос: судасны ханын дотор тал.<br>Нэг эгнээ эсийг дотор давхрааны эс гэнэ. | 32 / 40 | Closer: the inner side of the vessel wall. The single row of cells is called the cells of the inner layer. NEW TERM «дотор давхрааны эс» on route V (its first use there; G-034 lesson sentence folded into one line; «хавтгай» left out because the cells are drawn thicker, V.note.21). The wall close-up's FIRST page (W4, L3W), under the BIG value V.cap.1 «Өсгөлт {MAG}×» (M = WALL_MAGNIFICATION, computed), from the end of the fade in for its reading allowance or until narration №46 ends; then V4-02.cap.2 with the lever. Line 1 is true for the view (the lining, the inner layer, the elastic sheet and a sliver of the middle layer are the inner part of the wall; «судасны хана» G-030, «дотор тал» as S3-06.cap.2). Line 2: «нэг эгнээ» as G-034 and Bio XI p. 87 (one layer of cells; in the cut edge it shows as one row). The term should be marked on the lining (the top sheet), never on the middle layer's rows of cut muscle cells. FALLBACK, one line, only if the main session wants one page: «Ойроос: нэг эгнээ дотор давхрааны эс.» (37, "Closer: one row of inner-layer cells.") - xr to measure the wrap first. Teacher read: «Ойроос:» (a heading with a colon) or «Ойроос харъя:» (as S4-09.pan.1; line 1 then 38) - no difference in meaning; the narration №46 says the same words as the page | F-212, F-035, F-033, F-217 | G-030, G-034, G-124 | PROV |

### 44.2 Narration (NARRATION.md is the lesson-designer's file; the text is given here so that the page and the voice agree)

№46, file W4-01_V4-02-cap-3.m4a, row V4-02.cap.3: «Ойроос: судасны ханын дотор тал. Нэг эгнээ эсийг дотор давхрааны эс
гэнэ.» (about 5 s; the value «3000×» is never spoken, D-050 (2)). If the teacher picks «Ойроос харъя:» for the page, the
narration says «Ойроос харъя: ...» too.

### 44.3 Counts, readers

Rows: 612 live + 1 new = 613 live + 22 retired; OVER 0. PROV added: V4-02.cap.3. Biology teacher's read: «Ойроос:» or
«Ойроос харъя:»; is «нэг эгнээ эс» clear for the top sheet when the middle layer also shows rows of cells? The
lesson-designer adds 'V4-02.cap.3' to the W4-01 rows of plan-u02.js; the main session regenerates the u02 pack
(`node tools/strings-from-script.mjs`; not run by this agent).

## 45. Twenty-second pass, 2026-12-11: route V4 - the teacher's lesson and the V4 interface words (D-053, D-054, T-010)

Inputs: `docs/lesson/V4-TEACHER-PLAN.md` (25e9161) part 3 (3.1 story lines, 3.2 end lines, 3.3 «товруу» rewrites, 3.4
long answers) and part 4 (gate list); `docs/lesson/V4-DESIGN-SPEC.md` (6bffd03) parts 1.2-1.4, 2.2-2.4, 4.5 (the
`[TERM]` places); `docs/reviews/bio-2026-12-11-teacher-spec.md` (the BIO wordings); FACTS F-218 to F-223 and the
dated clauses of this pass (F-035, F-077, F-113, F-223); GLOSSARY G-203 to G-211. Review, every change to the
designer's wording and the rulings on the gate list: `docs/reviews/bio-2026-12-11-v4-script.md`.

STATUS OF THIS SECTION: every row is `PROV` - besides the provisional glossary words (marked with an asterisk in the G
column) it means here "the biology teacher's read is pending" (D-025 item 6, D-053): no row of this section may reach
a released build before that read. Every Mongolian line is an AI agent's.

Lengths: counted by hand, letter by letter (code points, spaces and punctuation; placeholders as their literal text
unless a value is given). The plan's counts of the quiz stems included bio's printed number «1. » (3 characters); the
stems here carry no number (the title QUIZ.ttl.tmpl shows it), so they are 3 shorter. `audit:text-fits` is binding.

IDS AND PACKS (for the main session and qa; `tools/` is not this agent's): the ids are the plan's, except where the plan's
id cannot be parsed by `tools/strings-from-script.mjs` (its ID pattern needs three dot-separated parts): `QUIZ.retry` ->
`QUIZ.retry.1`, `QUIZ.h1` -> `QUIZ.h1.1`. The plan gave no ids for the habit lines shown after a choice: they are
`HAB.fbr.h1`, `.h3`, `.h4`, `.h5` (bio's H-numbers); the closing H6 is the plan's `HAB.fbr.1`. New groups and step prefixes
of this section are copied by NO pack today: the u02 pack needs the groups `STEPV`, `KEY`, `RISK`, `HAB`, `QUIZ`, `END`
and the step prefixes `W0-`, `W2-`, `W3-`, `W4-` added to its lists (D-037: never to the main pack). The interface words
of 45.3 use the group `V` (already in the u02 pack).

Declared kinds (the code reads the Kind column, never the id): `STEPV.exp.*` are `fbr` (the step's explanation after
its act); `KEY.*` are `pan`; `QUIZ.<n>.q` `pan`, `.a` / `.b` / `.c` (and `.d` for Q4, Q5 since D-064, section 49) `ans`, `.right` `fbr`, `.wrong` `fbw`;
`QUIZ.score.<band>` `fbr`. New kinds: `badge` (the «Алхам N: ...» short form, pause-panel progress row, budget 24),
`plate` (a name on the step plate beside its drawn badge disc, D-054 (2): budget 14, one line), `hd` (a column
heading of the sort page). Placeholders new in this pass: `{i}` (number of the question, 1-5) and `{S}` (first-try
right answers, 0-5).

### 45.1 Story lines (W0-W8)

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| W0-03.ttl.1 | ttl | Өнөөдрийн зорилго | 17 | Today's goal. Title of the goal page (W0-03, after the fit check and the calm page); also the BIG title of the welcome card if xr merges them (design 2.4: budget 22). A welcome card BEFORE the fit check carries only SH.ttl.1 and SH.btn.1: no reading line before the fit is confirmed | - | - | PROV |
| W0-03.pan.1 | pan | Зүрхний титэм судас яагаад нарийсдгийг<br>олж мэдээд, урьдчилан сэргийлж сурцгаая. | 38 / 40 | NEW TERM «Зүрхний титэм судас». Let's find out why the heart's coronary artery narrows and learn to prevent it (the teacher's objective, bio teacher-spec 5.4). APPROVED as written. First use on every route (main, short, demo show this page); V2-02.fbr.2 stays the line that says what the artery does. With SH.btn.1 «Эхлэх» | F-027, F-223 | G-026, G-061 | PROV |
| W0-03.pan.2 | pan | Судас хэрхэн нарийсдгийг 5 алхмаар<br>загвар дээр өөрөө үзүүлнэ.<br>Төгсгөлд нь 5 асуултад хариулна. | 34 / 26 / 32 | You will show on a model, in 5 steps, how an artery narrows. At the end you answer 5 questions. APPROVED (the model framing of bio teacher-spec 1.3 item 4). Main route only; line 3 only where the route has the quiz in VR (`quiz=vr`); with `quiz=paper` or `off` lines 1-2 alone | F-159 | G-143, G-150* | PROV |
| W2-01.cap.3 | cap | Титэм судас зүрхний гадаргуугаар явдаг. | 39 | CHANGED (plan «... гадаргуу дээгүүр явдаг.», 43): the coronary arteries run along the surface of the heart (outcome 1; the quiz Q1 key). Shorter so that the page under V2-02.fbr.2 stays within the plan; same claim. Line 2 of the W2 end page, after V2-02.fbr.2, only while the LAD on the front of the heart is in view | F-223, F-027, F-177 | G-026, G-038 | PROV |
| W3-01.note.1 | note | Энэ судас нарийсаагүй, цус чөлөөтэй урсана. | 43 | CHANGED (plan «Эрүүл судас: суваг нь чөлөөтэй.»): this artery is not narrowed; blood flows freely. Strip, ride 1 at 15. Two reasons: «суваг» for the lumen is on G-037's avoid list (one term per concept), and «эрүүл» is not said of the model at 15 (F-077: early changes are common at 15-19; by W4-04 the model has also had step 1) | F-077, F-085, F-159 | G-061 | PROV |
| STEPV.ttl.1 | ttl | Алхам 1: Дотор давхраа муу ажиллана | 35 | Step 1: the inner lining works less well. BIO (teacher-spec 1.2). Over the title budget (25): NEVER drawn as a title on the headset; it is the narration of the step's start and the worksheet's heading. On screen: STEPV.plate.1 (step plate) and STEPV.badge.1 (pause panel) | F-218, F-070 | G-143, G-203 | PROV |
| STEPV.ttl.2 | ttl | Алхам 2: Холестерин ханан дотор хуримтлагдана | 45 | Step 2: cholesterol gathers inside the wall. BIO. Narration and worksheet only (as .ttl.1) | F-070, F-071, F-215 | G-143, G-064, G-030 | PROV |
| STEPV.ttl.3 | ttl | Алхам 3: Цагаан эс оролцож, товруу үүснэ | 40 | Step 3: white cells join in; a plaque forms. BIO. Narration and worksheet only. Its spoken «товруу» comes in the same step as the written first-use pair of STEPV.exp.3 | F-073, F-074, F-075 | G-143, G-006, G-067 | PROV |
| STEPV.ttl.4 | ttl | Алхам 4: Товруу томорч, судас нарийсна | 38 | Step 4: the plaque grows; the artery narrows. BIO. Narration and worksheet only | F-085, F-088, F-187 | G-143, G-067, G-061 | PROV |
| STEPV.ttl.5 | ttl | Алхам 5: Товруу хагарч, бүлэн үүснэ | 35 | Step 5: the plaque cracks; a clot forms. BIO. Narration and worksheet only; spoken only AFTER the "what if" entry page (NOTE.note.33's text with S3-01.btn.1), never before it (bio teacher-spec 1.3 item 6) | F-099, F-107 | G-143, G-074, G-086 | PROV |
| STEPV.badge.1 | badge | Алхам 1: Дотор давхраа | 22 | Step 1: the inner lining. Short form (bio teacher-spec 1.2) for the pause panel's progress row (design 2.3, budget 24) and any place that names the step with its number in words | F-218 | G-143, G-033 | PROV |
| STEPV.badge.2 | badge | Алхам 2: Холестерин | 19 | Step 2: cholesterol | F-070 | G-143, G-064 | PROV |
| STEPV.badge.3 | badge | Алхам 3: Цагаан эс | 18 | Step 3: white cells | F-073 | G-143, G-006 | PROV |
| STEPV.badge.4 | badge | Алхам 4: Нарийсал | 17 | Step 4: narrowing | F-085, F-187 | G-143, G-061 | PROV |
| STEPV.badge.5 | badge | Алхам 5: Хагарал, бүлэн | 23 | Step 5: crack, clot (the plate shows it only inside the "what if" frame, with NOTE.note.33 on the strip) | F-099 | G-143, G-074, G-086 | PROV |
| STEPV.plate.1 | plate | Дотор давхраа | 13 | The step plate's name beside the drawn badge disc «1» (D-054 (2); the digit is drawn, so the name has no «Алхам N:») | F-218 | G-033 | PROV |
| STEPV.plate.2 | plate | Холестерин | 10 | Plate name, step 2 | F-070 | G-064 | PROV |
| STEPV.plate.3 | plate | Цагаан эс | 9 | Plate name, step 3 | F-073 | G-006 | PROV |
| STEPV.plate.4 | plate | Нарийсал | 8 | Plate name, step 4 | F-085, F-187 | G-061 | PROV |
| STEPV.plate.5 | plate | Хагарал, бүлэн | 14 | Plate name, step 5 (W5, W6-01, W6-02) | F-099 | G-074, G-086 | PROV |
| W4-01.cap.1 | cap | Дотор давхраа дээр дарж, загварыг<br>эхлүүлээрэй. | 33 / 12 | Press the inner lining to start the model. APPROVED. Shown after V4-02.cap.3 (which stays the close-up's FIRST page on every route that has the close-up; a route without the close-up shows V4-02.cap.3 line 2 on the section before this page, so «дотор давхрааны эс» of STEPV.exp.1 is never unexplained). CONDITIONS (art, sim; FACTS F-035 dated clause): the patch is the branch-site patch whose cells are ALREADY rounder and not lined up when the close-up opens (disturbed flow shapes them, F-035) and it carries its target mark from the page start; the press never turns long cells into round ones and never tears or marks a wound; it changes a model mark labelled «Загвар» and, in the sim, how many particles are held at the patch (F-218). Strip: NOTE.note.7 standing; no reward cue (SND-STATE only) | F-218, F-035 | G-033 | PROV |
| W4-01.h1.1 | h1 | Тодруулсан эсүүд дээр дараарай. | 31 | Press the highlighted cells. APPROVED on the condition above (the patch is marked from the page start, so "highlighted" is true at hint 1; hint 2 pulses that mark) | - | - | PROV |
| STEPV.exp.1 | fbr | Тамхи, цусны даралт ихсэх, чихрийн шижин,<br>цусан дахь холестерин ихсэх үед дотор<br>давхрааны эс муу ажилладаг. | 41 / 37 / 27 | With smoking, high blood pressure, diabetes and high blood cholesterol the lining cells work less well. BIO step 1 sentence 1. After the press of W4-01 (narrated). The step's other two sentences are the strip notes STEPV.note.1a and .1b (split CONFIRMED: both REQUIRED, in the strip's turns from this page until the end of W4-02) | F-218, F-130, F-070 | G-107, G-109, G-111, G-110, G-034, G-203 | PROV |
| STEPV.note.1a | note | Ялангуяа судас салаалсан газар болдог. | 38 | CHANGED (plan «Ялангуяа судас салаалсан газар.», a fragment): it happens above all where the artery branches. A strip note must read alone, so it has its verb | F-051, F-052, F-035 | G-039 | PROV |
| STEPV.note.1b | note | Дотор давхраа урагдаагүй, бүтэн хэвээр. | 39 | CHANGED (plan «Эс урагдахгүй, бүтэн хэвээр.», no subject for «бүтэн»): the inner lining is not torn; it stays whole. Corrects the "torn lining" model (F-070, F-071; G-203 avoids «урагдах» as a statement, never as this denial) | F-070, F-071 | G-033, G-203 | PROV |
| STEPV.exp.2 | fbr | Холестерин зөөвөрлөдөг жижиг хэсгүүд дотор<br>давхрааны эсээр нэвтэрч, ханан дотор үлдэж<br>хуримтлагдана. | 42 / 42 / 14 | NEW TERM «Холестерин зөөвөрлөдөг жижиг хэсгүүд». Tiny particles that carry cholesterol pass through the lining cells and stay, gathering inside the wall. BIO step 2 (G-066 first use on route V). At the 25 stop in the close-up; on route V4 it replaces V4-02.fbr.1 line 2. The strip's NOTE.note.5, NOTE.note.14 and V.note.20 may stand during the hold before it (labels of a drawn exaggeration, not a term's introduction): checked, they agree with it («холестерины хэсэг» is G-066's short form) | F-070, F-071, F-072, F-215 | G-066, G-034, G-030 | PROV |
| W4-03.cap.1 | cap | Цагаан эс цуснаас ирж, дотор давхраанд<br>наалдлаа. Түүнийг дарж үзээрэй. | 38 / 31 | A white cell has come from the blood and stuck to the lining. Press it. APPROVED. CONDITIONS (sim, art): the cell rolls only along the lining AT the patch (rolling belongs to an activated lining, not to the healthy wall); strip V.note.4 while it rolls, waits and enters; no reward cue | F-073, F-062 | G-006, G-033 | PROV |
| W4-03.h1.1 | h1 | Цагаан эс дээр дараарай. | 24 | Press the white cell. APPROVED | - | G-006 | PROV |
| STEPV.exp.3 | fbr | Цагаан эс хананд орж, өөрчлөгдсөн<br>холестериныг залгина. Үрэвсэл намждаггүй<br>тул өөхний хуримтлал (товруу) үүснэ. | 33 / 40 / 36 | NEW TERM «өөхний хуримтлал (товруу)». White cells enter the wall and swallow the changed cholesterol. The inflammation does not settle, so a fatty deposit (plaque) forms. BIO step 3. At the 35 stop on the section; on route V4 it replaces V4-03.fbr.1. From here route V4 says «товруу» (G-067 D-053 ruling) | F-073, F-074, F-075, F-062, F-159 | G-006, G-064, G-070, G-067 | PROV |
| STEPV.exp.4a | fbr | Товруу олон жил томорно. Эхлээд хана<br>гадагшаа товойж, судас бараг нарийсдаггүй.<br>Дээр нь бүрхүүл үүснэ. | 36 / 42 / 22 | NEW TERM «бүрхүүл». The plaque grows for many years. At first the wall bulges outward and the artery hardly narrows. A cap forms over it. BIO step 4. At the 45 stop; on route V4 it replaces V4-04.fbr.1 / V4-05.fbr.2. A route without a 45 stop shows it at 65 BEFORE STEPV.exp.4b (the cap is named on every route before the "what if" says «бүрхүүл») | F-085, F-088, F-079, F-159 | G-067, G-063, G-071* | PROV |
| STEPV.exp.4b | fbr | Хожим нь судас нарийсна.<br>Нарийсал нь бөглөрөл гэсэн үг биш. | 24 / 34 | Later the artery narrows. A narrowing does not mean a blockage. BIO step 4 (sentence 3 + the optional line, kept). At the 65 stop; replaces V4-05.fbr.1 on route V4 (C-18: no grandfather). REQUIRED with it on the strip: V.note.19 and NOTE.note.12 (no named patient any more, so the population framing must stand) | F-187, F-085, F-159 | G-061, G-062 | PROV |
| W4-04.cap.1 | cap | 15 нас дахь судастай харьцуулж үзээрэй. | 39 | CHANGED (plan «Эрүүл судастай харьцуулж үзээрэй.»): compare it with the artery at age 15. Not «эрүүл» (as W3-01.note.1): the state shown at 15 is the model after step 1. With W4-04.btn.1 | F-159, F-183, F-077 | - | PROV |
| W4-04.btn.1 | btn | Харьцуулах | 10 | Compare. APPROVED. Alone in its row | - | - | PROV |
| W4-04.call.1 | call | 15 нас:<br>нарийсаагүй | 7 / 11 | CHANGED (plan «15 нас: эрүүл»): age 15: not narrowed. Callout on the section while the covered swap shows 15 | F-085, F-159, F-183 | G-061 | PROV |
| W4-04.call.2 | call | 65 нас:<br>нарийссан | 7 / 9 | CHANGED to match .call.1 (plan «65 нас: нарийссан», one line, same words): age 65: narrowed | F-187, F-183 | G-061 | PROV |
| KEY.ath.1 | pan | Артерийн судасны хатуурал (атеросклероз):<br>артерийн ханан дотор товруу үүсч,<br>олон жил томордог өвчин. | 41 / 33 / 24 | NEW TERM «Артерийн судасны хатуурал (атеросклероз)». Atherosclerosis: a disease in which a plaque forms inside the artery wall and grows for many years. BIO key term 2, with «товруу» alone (known since STEPV.exp.3): one bracket pair on the panel. W4-04 end, at least 8 s. Never "the artery turns hard" anywhere (F-223, F-080) | F-223, F-070, F-088 | G-068, G-067, G-030 | PROV |
| STEPV.note.5 | note | Бүлэн судсыг гэнэт бөглөж болно. | 32 | NEW (bio, the plan's 3.1 offer taken): a clot can block an artery suddenly. Strip, W5, from V5-04.fbr.2 (the block) to the end of W5. The teacher's "sudden" is the contrast with the decades of steps 1-4 (F-113); "can", never "will" (F-191) | F-113, F-107, F-191 | G-086, G-062 | PROV |
| KEY.emb.1 | pan | Бүлэнгээс жижиг хэлтэрхий салж, урсгалаар<br>зөөгдөн зүрхний булчин доторх маш нарийн<br>судсыг бөглөж болно. Үүнийг эмбол гэнэ. | 41 / 40 / 39 | NEW TERM «эмбол». A small piece can break off the clot, be carried by the flow and block very small vessels inside the heart muscle. This is called an embolus. BIO step 5c. W6-02, under the still drawing (labelled «Загвар»), AFTER the heart attack page (V5-05.fbr.4) - never shown as its cause (bio teacher-spec 2.1). With NAV.btn.3. NOTE.note.33 stays on the strip | F-190 | G-084, G-170*, G-086, G-042 | PROV |

### 45.2 End lines (W9-W12): risk factors, one habit, five questions, thanks

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| RISK.ttl.1 | ttl | Эрсдэлт хүчин зүйл | 18 | NEW TERM «Эрсдэлт хүчин зүйл». Risk factors: title of the sort page (= the retired S2-07.ttl.1 text, G-106) | F-130, F-219 | G-106 | PROV |
| RISK.pan.1 | pan | Үүнийг өөрчилж болох уу? | 24 | Can this be changed? The question above each card. APPROVED. "Changed" means changed, treated or controlled by people, families, doctors and society (F-131, F-219) | F-131, F-219 | G-204 | PROV |
| RISK.hd.1 | hd | Өөрчилж болох | 13 | CHANGED (plan: the full G-204 heading, 32): can be changed - G-204's own short heading, under the title RISK.ttl.1, so the page still reads as the full heading. The full headings stay on the worksheet | F-219 | G-204 | PROV |
| RISK.hd.2 | hd | Өөрчилж болохгүй | 16 | CHANGED (plan: full heading, 35): cannot be changed (G-204 short heading) | F-219 | G-204 | PROV |
| RISK.btn.1 | btn | Болно | 5 | Yes, it can (drawn open lock). Pair 13 of 22 | - | G-204 | PROV |
| RISK.btn.2 | btn | Болохгүй | 8 | No, it cannot (drawn closed lock) | - | G-204 | PROV |
| RISK.note.1 | note | Эрсдэлт хүчин зүйл хэний ч буруу биш. | 37 | A risk factor is nobody's fault (bio sensitivity note). APPROVED. Shown once on the sort page (before the first card or with RISK.pan.2). «буруу» here means fault, not the forbidden feedback word of G-150: qa's "no «Буруу»" check is for feedback rows | F-131, F-219 | G-106 | PROV |
| RISK.card.1 | card | Тамхи татах,<br>тамхины утаа | 12 / 12 | Smoking, others' smoke. BIO. Key: can be changed. Feedback .fbr.3 / .fbw.3 (CHANGED from the plan's .fbr.1 / .fbw.1: others' smoke is not the student's "habit"; a child cannot always choose the air at home, F-221) | F-130, F-219, F-221 | G-107 | PROV |
| RISK.card.2 | card | Архины<br>хэрэглээ | 6 / 8 | Alcohol use. BIO. Key: can be changed; feedback .fbr.1 / .fbw.1 | F-130, F-219 | G-117 | PROV |
| RISK.card.3 | card | Цусны даралт<br>ихсэх | 12 / 5 | High blood pressure. BIO. Key: can be changed; .fbr.2 / .fbw.2 | F-130, F-133, F-219 | G-109 | PROV |
| RISK.card.4 | card | Цусан дахь<br>холестерин ихсэх | 10 / 16 | High blood cholesterol. BIO. Key: can be changed; .fbr.2 / .fbw.2 | F-130, F-134, F-219 | G-110 | PROV |
| RISK.card.5 | card | Чихрийн шижин<br>(эмчилж, хяналтад<br>байлгаж болно) | 13 / 17 / 14 | Diabetes (can be treated and kept under control). BIO D-5: the gloss is part of the card, always. Key: can be changed; .fbr.2 / .fbw.2 | F-220, F-219 | G-111 | PROV |
| RISK.card.6 | card | Хөдөлгөөний<br>хомсдол | 11 / 7 | Physical inactivity. BIO. Key: can be changed; .fbr.1 / .fbw.1 | F-130, F-219, F-222 | G-113 | PROV |
| RISK.card.7 | card | Эрүүл бус хооллолт<br>(давс их, жимс,<br>ногоо бага) | 18 / 15 / 11 | Unhealthy diet (much salt, little fruit and vegetables). BIO. Key: can be changed; .fbr.1 / .fbw.1. No food, dish or family named (F-141) | F-130, F-133, F-193 | G-209*, G-116 | PROV |
| RISK.card.8 | card | Илүүдэл жин | 11 | Overweight. BIO (G-206). Key: can be changed; .fbr.3 / .fbw.3 (no word about a body). Picture: never a body (G-206) | F-130, F-219 | G-206* | PROV |
| RISK.card.9 | card | Нас | 3 | Age. Key: cannot be changed; .fbr.4 / .fbw.4 | F-132, F-219 | G-123 | PROV |
| RISK.card.10 | card | Удамшил (гэр бүлд<br>зүрхний өвчин байх) | 17 / 19 | Heredity (heart disease in the family). BIO. Key: cannot be changed; .fbr.5 / .fbw.5 | F-132, F-219 | G-118 | PROV |
| RISK.fbr.1 | fbr | Зөв. Зуршлыг өөрчилж болно. | 27 | Right. A habit can be changed. Cards 2, 6, 7 | F-131, F-193 | G-150*, G-204 | PROV |
| RISK.fbr.2 | fbr | Зөв. Эмчилж, хяналтад байлгаж болно. | 36 | Right. It can be treated and kept under control. Cards 3, 4, 5 | F-133, F-219, F-220 | G-150*, G-204 | PROV |
| RISK.fbr.3 | fbr | Зөв. Үүнийг өөрчилж болно. | 26 | Right. This can be changed. Cards 1 and 8 | F-219, F-221 | G-150*, G-204 | PROV |
| RISK.fbr.4 | fbr | Зөв. Насыг хэн ч өөрчилж чадахгүй. | 34 | Right. No one can change age. Card 9 | F-132 | G-150*, G-123 | PROV |
| RISK.fbr.5 | fbr | Зөв. Удамшлыг өөрчилж болохгүй.<br>Гэр бүлээ мэдэх нь үзлэгт орох шалтгаан. | 31 / 40 | Right. Heredity cannot be changed. Knowing your family is a reason to get checked (line 2 = S5-03.fbr.1 line 3). Card 10 | F-132 | G-150*, G-118 | PROV |
| RISK.fbw.1 | fbw | Энэ бол өөрчилж болох зуршил. | 29 | This is a habit that can be changed (after «Болохгүй» on cards 2, 6, 7). The card then goes to its right column (never into the wrong one) | F-131, F-193 | G-204 | PROV |
| RISK.fbw.2 | fbw | Үүнийг эмчилж, хяналтад байлгаж болно. | 38 | This can be treated and kept under control (wrong on 3, 4, 5) | F-133, F-219, F-220 | G-204 | PROV |
| RISK.fbw.3 | fbw | Үүнийг өөрчилж болно. | 21 | This can be changed (wrong on 1 and 8) | F-219, F-221 | G-204 | PROV |
| RISK.fbw.4 | fbw | Насыг хэн ч өөрчилж чадахгүй. | 29 | No one can change age (wrong on 9) | F-132 | G-123 | PROV |
| RISK.fbw.5 | fbw | Удамшлыг өөрчилж болохгүй.<br>Гэр бүлээ мэдэх нь үзлэгт орох шалтгаан. | 26 / 40 | NEW id (the plan composed it from V7-03.fbr.4 + S5-03.fbr.1 line 3): heredity cannot be changed. Knowing your family is a reason to get checked. Wrong on 10 | F-132 | G-118 | PROV |
| RISK.pan.2 | pan | Ихэнх эрсдэлийг хамтдаа багасгаж болно. | 39 | Most risks can be lowered together. APPROVED (8 of the 10 cards; "together" = people, families, doctors and society, F-131). After the last card | F-131, F-193, F-219 | G-106 | PROV |
| HAB.pan.1 | pan | Зүрхээ хамгаалах нэг зуршил сонгоорой. | 38 | Choose one habit that protects your heart. APPROVED (the plan's 37 was one short) | F-193 | - | PROV |
| HAB.card.1 | card | Өдөр бүр<br>хөдлөх | 8 / 6 | Move every day. APPROVED (side-card row with a picture; the card breaks at spaces). After the choice: HAB.fbr.h1 | F-222 | - | PROV |
| HAB.card.2 | card | Тамхинаас<br>хол байх | 9 / 8 | Keep away from tobacco. APPROVED. After the choice: HAB.fbr.h3 | F-130, F-221 | G-107 | PROV |
| HAB.card.3 | card | Жимс, ногоо<br>илүү, давс бага | 11 / 15 | More fruit and vegetables, less salt. APPROVED. After the choice: HAB.fbr.h4 | F-133, F-193 | G-116 | PROV |
| HAB.card.4 | card | Гэр бүлтэйгээ<br>хуваалцах | 13 / 9 | Share with your family. APPROVED. After the choice: HAB.fbr.h5 | F-193 | - | PROV |
| HAB.fbr.h1 | fbr | Өдөр бүр дунджаар нэг цаг орчим гүйж,<br>тоглож, идэвхтэй хөдлөөрэй. | 37 / 27 | BIO H1: be active - run, play - about an hour a day on average («дунджаар» and «орчим» required, F-222) | F-222 | - | PROV |
| HAB.fbr.h3 | fbr | Тамхи татаж эхлэхгүй байгаарай.<br>Тамхины утаанаас хол байгаарай. | 31 / 31 | BIO H3: don't start smoking. Keep away from tobacco smoke | F-130, F-221, F-193 | G-107 | PROV |
| HAB.fbr.h4 | fbr | Жимс, ногоо илүү идэж, давсыг багасгаарай. | 42 | BIO H4: eat more fruit and vegetables and less salt | F-133, F-193 | G-116 | PROV |
| HAB.fbr.h5 | fbr | Сурсан зүйлээ гэр бүлтэйгээ хуваалцаарай.<br>Том хүмүүс цусны даралт, холестеринээ<br>эмчид шалгуулж болно. | 41 / 37 / 21 | BIO H5: share what you learned with your family. Adults can have their blood pressure and cholesterol checked by a doctor | F-193 | G-109, G-064 | PROV |
| HAB.fbr.1 | fbr | Зүрхээ хамгаалах зуршил одооноос эхэлдэг. | 41 | BIO H6: habits that protect your heart start now. The closing line after every choice | F-077, F-134 | - | PROV |
| QUIZ.ttl.tmpl | tmpl | Мэдлэгээ шалгая: {i}/5 | 22 (20 with «1/5») | Let's check what you know: 1/5. Title of each question page (the number lives here, not in the stem) | - | G-150* | PROV |
| QUIZ.1.q | pan | Зүрхний титэм судас голчлон хаана<br>байрладаг вэ? | 33 / 13 | BIO Q1: where do the coronary arteries mainly run? D-064 (2026-12-14, source: the teacher's slide 11, Q1 «Титэм судас хаана байрладаг вэ?»): text KEPT - the first-use form «Зүрхний титэм судас» and «голчлон» ("mainly") stay, because small branches do run inside the muscle (F-223) and without "mainly" option c could be argued | F-027, F-223 | G-026 | PROV |
| QUIZ.1.a | ans | Зүрхний дотор талд, цусан дунд | 30 | Inside the heart, in the blood (wrong). D-064: the teacher's A «Зүрхний дотор талд» + «цусан дунд», which says the chambers are meant (as written, "the inner side" could be the muscle, where small branches run, F-223). Was «Ховдол, тосгуурын дотор, цусан дунд» | F-027, F-223 | - | PROV |
| QUIZ.1.b | ans | Зүрхний гадна талд | 18 | On the outside of the heart (KEY b). D-064: the teacher's B verbatim. Was «Зүрхний гадаргуу дээр» (same claim) | F-223, F-177 | - | PROV |
| QUIZ.1.c | ans | Гадна талд ч, дотор цусан дунд ч | 32 | Both on the outside and inside, in the blood (wrong: no coronary artery runs in the blood of a chamber). D-064: the teacher's C «Зүрхний гадна дотор талд»; «цусан дунд» makes it false - as written ("outside and inside") it is arguable, since small branches run inside the muscle (F-223, F-190). Was «Зүрхний хавхлагууд дээр» | F-223, F-190 | - | PROV |
| QUIZ.1.right | fbr | Зөв. Титэм судас зүрхний гадаргуу<br>дээгүүр явдаг. Жижиг салаа булчинд ордог. | 33 / 41 | Right. The coronary arteries run over the surface of the heart; small branches go into the muscle. BIO, re-broken (the plan put «явдаг.» alone at the start of line 2) and «нь ... дотор» shortened to «булчинд» (same claim) | F-223, F-190 | G-150*, G-026, G-038, G-039, G-042 | PROV |
| QUIZ.1.wrong | fbw | Цусан дунд титэм судас байхгүй. | 31 | There is no coronary artery in the blood (true for both wrong options a and c; does not name the key). D-064 (2026-12-14). Was «Титэм судас зүрхний гадна талаар явдаг.» (39), whose history follows: CHANGED to one line (bio: «Титэм судас гол судаснаас эхэлж, зүрхний гадна талаар явдаг.», 59): the coronary arteries run on the outside of the heart. Every wrong line is ONE line followed by QUIZ.retry.1 (the page holds 2 feedback lines); the aorta origin stays in the teacher's review | F-223, F-177 | G-026 | PROV |
| QUIZ.2.q | pan | Титэм судас зүрхийг юугаар<br>хангадаг вэ? | 26 / 12 | With what do the coronary arteries supply the heart? D-064 (2026-12-14, source: the teacher's Q2 «Титэм судасны үндсэн үүрэг юу вэ?»): re-cut so that «Зүрхийг», which the teacher repeats in every option, stands once in the stem (her option c with it is 40, over the plate's 39); the worksheet keeps her stem and options (review). Was «Зүрхний титэм судасны үндсэн / үүрэг юу вэ?» | F-027, F-223 | G-026 | PROV |
| QUIZ.2.a | ans | Зөвхөн шим бодисоор | 19 | Only with nutrients (wrong). D-064: the teacher's A «Зүрхийг шим бодисоор хангах» + «Зөвхөн»: without "only" it is TRUE (the blood brings nutrients too), so a, b and c would all be right. Was «Зүрхний булчинг цусаар хангах» | F-223, F-010 | G-208* | PROV |
| QUIZ.2.b | ans | Зөвхөн хүчилтөрөгчөөр | 21 | Only with oxygen (wrong). D-064: the teacher's B «Зүрхийг хүчилтөрөгчөөр хангах» + «Зөвхөн» (same reason). Was «Ховдлоос цусыг бүх биед хүргэх» | F-223, F-010 | G-011 | PROV |
| QUIZ.2.c | ans | Шим бодис, хүчилтөрөгчөөр | 25 | With nutrients and oxygen (KEY c). D-064: the teacher's C in her order («Зүрхийг ... хангах» is in the stem). Was «Зүрхний булчингаас цусыг буцаах» | F-223, F-010 | G-208*, G-011 | PROV |
| QUIZ.2.right | fbr | Зөв. Титэм судас зүрхний булчинд<br>хүчилтөрөгч, шим бодистой цус хүргэдэг. | 32 / 39 | BIO: right. The coronary arteries bring oxygen- and nutrient-rich blood to the heart muscle | F-027, F-223, F-010 | G-150*, G-011, G-208*, G-042 | PROV |
| QUIZ.2.wrong | fbw | Цус хүчилтөрөгч ч, шим бодис ч зөөдөг. | 38 | The blood carries both oxygen and nutrients (answers the "only" of a and b; true for either). D-064 (2026-12-14). Was «Энэ бол гол судас эсвэл венийн үүрэг.» | F-010, F-223 | G-011, G-208* | PROV |
| QUIZ.3.q | pan | Судасны хатуурлын (атеросклерозын) үед<br>юу болдог вэ? | 38 / 13 | BIO Q3: what happens in atherosclerosis? (short form + bracket, introduced by KEY.ath.1). D-064 (2026-12-14): text KEPT; the teacher's «Атросклерозын үед» is the G-068 form with its spelling fixed and the question word added | F-223 | G-068 | PROV |
| QUIZ.3.a | ans | Зөвхөн цус өтгөрнө | 18 | Only the blood thickens (wrong). D-064 (2026-12-14): REPLACES the teacher's A «Судасны хана гэмтэнэ» ("the wall is damaged"), which is TRUE in part (step 1, the lining works less well, F-218; the growing plaque damages the wall, F-070) and so cannot be a wrong answer; this is bio's 2026-12-11 distractor, shortened. Was «Зөвхөн цус өтгөрнө, хана хэвээр» | F-070 | - | PROV |
| QUIZ.3.b | ans | Судас хэвийн байна | 18 | The artery stays normal (wrong). D-064: the teacher's B verbatim (her full stop dropped, as on every plate). Was «Судас ямар ч өөрчлөгдөхгүй» | F-070, F-085 | - | PROV |
| QUIZ.3.c | ans | Судасны ханан дотор товруу үүснэ | 32 | A plaque forms inside the artery wall (KEY c). D-064: the teacher's C with «хананд» -> «ханан дотор» (inside, not on: G-067, QUIZ.3.right). Was «Ханан дотор товруу үүсч, томорно» | F-070, F-071, F-088 | G-030, G-067 | PROV |
| QUIZ.3.right | fbr | Зөв. Товруу ханан дээр биш, ханан дотор<br>үүсч олон жил томордог. | 39 / 23 | BIO: right. The plaque forms not on the wall but inside it and grows for many years | F-070, F-071, F-088 | G-150*, G-067, G-030 | PROV |
| QUIZ.3.wrong | fbw | Энэ өвчний үед ханан дотор товруу үүсдэг. | 41 | CHANGED to one line (bio «Судасны хатуурлын үед ханан дотор товруу / үүсдэг.»): in this disease a plaque forms inside the wall | F-070, F-223 | G-067, G-030 | PROV |
| QUIZ.4.q | pan | Товруу хагарахад юу болдог вэ? | 30 | What happens when a plaque cracks? D-064 (2026-12-14, source: the teacher's Q4 «Судсан дээрх үрэвсэл товруу даралт ихсэх үед, эсвэл өөрөө аяндаа хагардаг. Үүнийг»): cut to its question. «Судсан дээрх» (ON the vessel) is false (inside the wall, F-070, G-067); «үрэвсэл товруу» names the lump "inflammation" (G-070); «даралт ихсэх үед» has no FACTS row and reads as "pressure or effort breaks it" (F-237, bio U01 corrections item 3). One line, so the 4-plate page has height to spare. Worksheet form in the review. Was «Титэм судсанд товруу хагарч бүлэн үүсвэл / юу болж болох вэ?» | F-099, F-113 | G-067, G-074 | PROV |
| QUIZ.4.a | ans | Ялтас хагаралд наалдана | 23 | Platelets stick to the crack (TRUE; part of the key d). D-064: the teacher's A «Буэгнэлтийн эс барьж авна» ("clotting cells catch it"): a platelet is not a cell (G-007 avoid list «цусны бүлэгнэлтийн эс», Ruling P) and the platelets are caught AT the crack (F-101; S5-05.fbr.3 wording). Was «Судас бөглөрч, шигдээс болж болно» | F-101, F-158 | G-007, G-074 | PROV |
| QUIZ.4.b | ans | Цус бүлэгнэж, бүлэн үүснэ | 25 | The blood clots and a clot forms (TRUE; part of d). D-064: the teacher's B «Бүлэгнэлт үүсдэг» as a full sentence with its subject. Was «Ямар ч эрсдэлгүй» | F-100, F-106, F-107 | G-087, G-086 | PROV |
| QUIZ.4.c | ans | Үүссэн бүлэнг тромб гэнэ | 24 | The clot that forms is called a thrombus (TRUE; part of d). D-064: the teacher's C «Тромб гэж нэрлэдэг» follows «Үүнийг» and so says the CRACK is called a thrombus - false; the subject is now the clot (G-086 naming sentence, as KEY.emb.1 «Үүнийг эмбол гэнэ»). Was «Чихрийн шижин үүснэ» | F-100, F-107 | G-086 | PROV |
| QUIZ.4.d | ans | Дээрх гурав бүгд үнэн | 21 | All three above are true (KEY d). D-064: the teacher's «A+B+C» without letters - no letter is drawn on a plate and Latin letters are outside UI-37. ALWAYS the last plate (options are never shuffled). «үнэн», not «зөв» (that is the feedback word) | F-101, F-106, F-107 | G-214* | PROV |
| QUIZ.4.right | fbr | Зөв. Ялтас хагаралд наалдаж, цус<br>бүлэгнэнэ. Энэ бүлэнг тромб гэнэ. | 32 / 33 | Right. Platelets stick to the crack and the blood clots. This clot is called a thrombus. D-064 (2026-12-14). Was «Зөв. Бүлэн судсыг бөглөвөл цаадах булчин / цус дутагдаж үхжинэ.» (the blockage now closes QUIZ.5.right) | F-101, F-106, F-107 | G-150*, G-007, G-087, G-086 | PROV |
| QUIZ.4.wrong | fbw | Энэ ч үнэн, бусад нь ч үнэн. | 28 | This one is true, and so are the others. Each of a, b, c is TRUE, so the line never calls the choice false; it points to d without naming it. D-064 (2026-12-14). Was «Бүлэн судсыг бөглөж, шигдээс үүсгэж болно.» | F-101, F-106, F-107 | G-150* | PROV |
| QUIZ.5.q | pan | Бүлэн (тромб) юунд хүргэж болох вэ? | 35 | What can a clot (thrombus) lead to? D-064 (2026-12-14, source: the teacher's Q5 «Тромб нь ямар үр дагаварт хүргэх вэ?»): «бүлэн» with the bracket (G-086: «тромб» never alone as the subject); "can" added - no outcome is certain (F-191). One line. Worksheet: «Цусны бүлэн (тромб) ямар үр дагаварт хүргэж болох вэ?». Was the risk-factor question «Аль нь өөрчилж болох / эрсдэлт хүчин зүйл вэ?» (dropped by D-064) | F-113, F-190, F-191 | G-086 | PROV |
| QUIZ.5.a | ans | Хэлтэрхий салж, эмбол болно | 27 | A piece breaks off and becomes an embolus (TRUE; part of d). D-064: the teacher's A «Тромбууд салж эмбол үүсгэнэ»: a PIECE breaks off (F-190, KEY.emb.1), not whole clots. Was «Нас» | F-190 | G-170*, G-084 | PROV |
| QUIZ.5.b | ans | Хананд үлдэж, товруу томорно | 28 | It stays on the wall and the plaque grows (TRUE; part of d: a small clot that does not block is covered over and becomes part of the plaque, F-191). D-064: REWRITES the teacher's B «Тромбууд эргэж судасны хананд сууна» - «эргэж» ("comes back") says a piece travels and returns to settle, which is false (F-191: a travelling fragment does not settle and start a plaque); her meaning is her step 4 outcome 2, the healed crack (bio U01 corrections item 5). Was «Удамшил» | F-191, F-088 | G-030, G-067 | PROV |
| QUIZ.5.c | ans | Судас бөглөрнө | 14 | The artery gets blocked (TRUE; part of d). D-064: the teacher's C verbatim. Was «Хөдөлгөөний хомсдол» | F-113, F-107 | G-062 | PROV |
| QUIZ.5.d | ans | Дээрх гурав бүгд үнэн | 21 | All three above are true (KEY d). As QUIZ.4.d | F-113, F-190, F-191 | G-214* | PROV |
| QUIZ.5.right | fbr | Зөв. Гурвуулаа тохиолдож болно.<br>Судас бөглөрвөл шигдээс болж болно. | 31 / 35 | Right. All three can happen. If the artery is blocked, a heart attack can happen («шигдээс» short form after V5-05.fbr.4; never "death"). D-064 (2026-12-14). Was «Зөв. Хөдөлгөөнөө нэмбэл эрсдэл буурна. / Нас, удамшлыг өөрчилж болохгүй.» | F-113, F-190, F-191 | G-150*, G-062, G-079 | PROV |
| QUIZ.5.wrong | fbw | Энэ ч, бусад нь ч болж болно. | 29 | This one can happen, and the others too (each of a, b, c is TRUE; never calls the choice false). D-064 (2026-12-14). Was «Нас, удамшлыг хэн ч өөрчилж чадахгүй.» | F-190, F-191 | G-150* | PROV |
| QUIZ.retry.1 | fbw | Дахин сонгоорой. | 16 | Choose again (plan id `QUIZ.retry`). Line 2 under EVERY QUIZ.<n>.wrong; the chosen answer is dimmed; never «Буруу» (G-150) | - | G-150* | PROV |
| QUIZ.h1.1 | h1 | Нэг хариултыг сонгоорой. | 24 | Choose one answer (plan id `QUIZ.h1`). Hint 1 of a question page | - | G-150* | PROV |
| QUIZ.score.tmpl | tmpl | Зөв хариулт: {S} / 5 | 20 (18 with «4») | Right answers: S / 5 (first try only; a skipped question counts as not answered). No case suffix after the number (R-5). Never a pass / fail; private (not shown to others, no ranking) | - | G-150* | PROV |
| QUIZ.score.5 | fbr | Гайхалтай! Чи бүгдийг нь зөв хариуллаа. | 39 | Great! You answered all of them right. Score 5 | - | G-150* | PROV |
| QUIZ.score.34 | fbr | Сайн байна! Үлдсэнийг нь ангидаа ярилцъя. | 41 | Good! Let's talk about the rest in class. Score 3-4 | - | - | PROV |
| QUIZ.score.02 | fbr | Чи их зүйл харлаа. Ангидаа хамт давтъя. | 39 | You saw a lot. Let's go over it together in class. Score 0-2 (encouraging; never "you failed") | - | - | PROV |
| END.pan.1 | pan | Баярлалаа! Чи өнөөдөр зүрхээ хамгаалах<br>аргад суралцлаа. | 38 / 16 | Thank you! Today you learned ways to protect your heart. APPROVED. W12, about 5 s, before V7-02.fbr.2 (the call stays the LAST line). S5-05.pan.1 line 1 («"Хэрэв" гэсэн загвар дууслаа.») does NOT stand here: it closes the "what if" where the what-if ends (W8-01, the first page back in the body), see the review | F-193 | - | PROV |

### 45.3 Interface words of V4 (D-054; design spec `[TERM]` places) - group `V`

Reused unchanged (no new row): handle label BAR.btn.2 «Тайван»; pause panel title CALM.ttl.1, advice CALM.pan.1 (from
the tear on V.calm.2; after 60 s CALM.pan.2 replaces line 2); Continue NAV.btn.3; Skip tile and chip BAR.btn.3 with
BAR.h1.1 when armed; restart confirmation buttons LA.btn.3 «Тийм» / LA.btn.4 «Үгүй»; W5 tile CALM.btn.1 «Зургаар»;
settings rows V.menu.1 «Капсулаар аялах» and MENU.menu.16 «Барихгүй дарах»; the sound segments are drawn speakers (their
spoken names MENU.menu.11-13 in the teacher guide); settings «Буцах» NAV.btn.2; the W0 calm page keeps S0-03.pan.2 and
S0-03.fbr.1 after V.pan.1; welcome card (if before the fit check) SH.ttl.1 + SH.btn.1; end card END.pan.1, V7-02.fbr.2,
NAV.btn.4 (the optional three habit tiles of design 2.4 are not used: W10 holds the habits).

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| V.pan.1 | pan | Зүүн доорх дугуй товч эсвэл эрхий хурууны<br>товчийг дарахад тайван горим асна.<br>Одоо дарж үзээрэй. | 41 / 34 / 18 | NEW TERM «тайван горим». The round button at the bottom left or a thumb button turns on the calm view. Try it now. Route V4 form of S0-03.pan.1 (W0 calm page, design 1.2: the handle AND the thumb buttons). True only while the handle is fixed bottom left for every student (not mirrored, design 1.2) | - | G-157* | PROV |
| V.pan.2 | pan | Энэ хэсэг эхнээсээ эхэлнэ. | 26 | This part will start again from its beginning: the restart confirmation of the pause panel (replaces MENU.pan.1 «үзэгдэл» on route V). «хэсэг», not «алхам»: on route V4 «Алхам» names only the teacher's five steps, and a restart can be of the ride or the quiz (G-163 keeps «хэсэг» for "part of") | - | G-163* | PROV |
| V.btn.5 | btn | Дахин | 5 | Again: the Restart tile's label beside its drawn restart icon (design 2.3, at most 8). Alternative for the teacher: «Эхнээс» (6) | - | G-211* | PROV |
| V.menu.2 | menu | Тохиргоо | 8 | Settings: the gear tile's label and the settings page header | - | G-210* | PROV |
| V.menu.3 | menu | Дуу | 3 | Sound: the name of the three-segment sound row (drawn speaker icons: normal / soft / off) | - | G-167* | PROV |
| V.plate.1 | plate | Зорилго | 7 | Goal: chapter name on the step plate, W0 (drawn chapter icon instead of a digit, design 2.2) | - | - | PROV |
| V.plate.2 | plate | Биеийн загвар | 13 | Body model: W1 (G-187: the body is a model, nobody's body) | F-198 | G-187 | PROV |
| V.plate.3 | plate | Титэм судас | 11 | Coronary artery: W2 (after W0-03.pan.1 named it) | F-027 | G-026 | PROV |
| V.plate.4 | plate | Судсан дотор | 12 | Inside the artery: W3 approach and arrival (the plate is not shown in the pod) | F-208 | G-021 | PROV |
| V.plate.5 | plate | Судсыг нээх | 11 | Opening the artery: W7 (the rescue) | F-123 | G-021 | PROV |
| V.plate.6 | plate | Биед буцах | 10 | Back to the body: W8 | - | - | PROV |
| V.plate.7 | plate | Эрсдэл | 6 | Risk: W9 (the everyday word; RISK.ttl.1 gives the term) | F-130 | - | PROV |
| V.plate.8 | plate | Эрүүл зуршил | 12 | Healthy habit: W10 | F-193 | - | PROV |
| V.plate.9 | plate | 5 асуулт | 8 | 5 questions: W11 (also the plan's chip «5 асуулт») | - | G-150* | PROV |
| V.plate.10 | plate | Төгсгөл | 7 | End: W12 | - | - | PROV |

### 45.4 Rows changed in this pass (route V; «товруу», bio teacher-spec defect 15)

- V6-03.fbr.3 line 1 and V6-03.fbr.1 line 1: «Бүлэн, хуримтлал хананд шахагдаж үлдсэн.» -> «Бүлэн, товруу хананд шахагдаж
  үлдсэн.» (37; the plan's 36 was one short). Changed in place in sections 38.2 and 41.1. Narration №29 is re-recorded.
- Not changed, NOT USED on route V4 (they stay for the V3.1 build until V4 replaces it): V4-02.fbr.1, V4-03.fbr.1,
  V4-04.fbr.1, V4-05.fbr.1, V4-05.fbr.2 (replaced by STEPV.exp.2, .exp.3, .exp.4a, .exp.4b). After those, no route V4
  row says «хуримтлал» except the first-use pair in STEPV.exp.3 (checked against every V, NOTE and V5-9x row).

### 45.5 Rulings for the build (binding; the review gives the reasons)

1. No reward for a disease step: no SND-V4-NOTED, -RIGHT, halo, Mint or «Зөв» from the first press of W4-01 to the end
   of W6-02 (the window of qa's `no-disease-reward`). SND-V4-NOTED ("understood") may sit only on: the W2 end page, the
   W7 page after V6-02.fbr.2, RISK.pan.2, the habit page, END.pan.1. Never on STEPV.exp.*, KEY.ath.1, KEY.emb.1.
2. V.note.16 is the required "without such a clot" line: CONFIRMED as a strip note. It enters the strip as the FIRST turn
   after V5-05.fbr.4 appears and W6-01 cannot complete before it has stood at least 4 s.
3. Step 5a / 5b keep the approved rows V5-03.fbr.2, V5-04.fbr.2, V5-05.fbr.4 (+ V5-04.h1.1, NOTE.note.33, S3-01.btn.1);
   bio's 5a / 5b sentences go to the teacher guide and worksheet; STEPV.note.5 carries "suddenly".
4. Strip notes that stay REQUIRED on route V4: V.note.4 while a white cell rolls, waits or enters (W4-03); V.note.19 and
   NOTE.note.12 at the 45 and 65 stops; NOTE.note.33 through W5-W7 at L2; V.note.12 when the heart shows a story state.
5. Quiz page: stem <= 2 lines; three answer plates (each one line within 39 in this table); feedback <= 2 lines (right =
   QUIZ.<n>.right; wrong = QUIZ.<n>.wrong + QUIZ.retry.1). The long bio forms of 3.4 are the worksheet's. D-064
   (2026-12-14, section 49): Q4 and Q5 have FOUR plates, `.d` always last (never shuffled); every plate of the five
   questions is one line (at most 32); the stems of Q4 and Q5 are one line.

### 45.6 Counts, readers, regeneration

Rows: 613 live + 129 new = 742 live + 22 retired; 2 rows changed (V6-03.fbr.1, V6-03.fbr.3); OVER 0 (lines of 42-43:
W3-01.note.1 43 of the note plan 44; STEPV.exp.2 42 / 42; STEPV.exp.4a line 2 42; HAB.fbr.h4 42; QUIZ.4.wrong 42).
New: 45.1 38 rows, 45.2 76 rows, 45.3 15 rows. Every new row is PROV (teacher read pending). Biology teacher's read: every
row of this section, with GLOSSARY questions 42-50 and the questions of the review part 6. Physician's read: STEPV.exp.1
(risk factors and the lining), STEPV.exp.3 («үрэвсэл намждаггүй»), KEY.emb.1, QUIZ.4.right, HAB.fbr.h5. The main session
adds the new groups and prefixes to the u02 pack (above) and regenerates (`node tools/strings-from-script.mjs`; not run
by this agent).

## 46. Twenty-third pass, 2026-12-12: hands-on prompts for the three slices behind `hands=1` (D-055, D-056, T-011)

Inputs: DECISIONS D-055 and D-056 (slices A "the beating heart in your hands", B "you are the doctor", C "the twin
experiment"; the coordinator's list of intents), `docs/lesson/V5-CANDIDATE-MECHANICS.md`, FACTS group O (F-224 to F-241)
and GLOSSARY as it stands (no new glossary row: every word is an existing row or an everyday word). Review with the
rulings and the constants the prompts rest on: `docs/reviews/bio-2026-12-12-hands-on-mechanics.md` (Part A).

STATUS OF THIS SECTION: every row is `PROV` - the biology teacher's read is pending (D-025 item 6), and nothing of this
section may reach a released build before it. Every Mongolian line is an AI agent's. The slices are behind `hands=1`
and are tried by an adult first (D-056 (7)).

Budget of this section (the coordinator's, for prompts read while the hands are busy): at most 28 characters per line
and at most 2 lines; a strip note is ONE line of at most 28. Counted by hand, letter by letter (code points, spaces and
punctuation; a placeholder with its example value). `audit:text-fits` is binding.

IDS AND PACKS (for the main session; `tools/` is not this agent's): three new groups, `HAND`, `RESC`, `TWIN`; every id
has three dot-separated parts and parses with the tool's ID pattern. The u02 pack needs the three groups added to its
list (D-037: never to the main pack). Kinds: only existing ones (`cap`, `pan`, `fbr`, `note`, `btn`, `tmpl`, `fig`).
Placeholders new in this pass: `{SAVED}` and `{TW}` (table at the top; `{P}` could not be used for the per cent: it is
the prediction template's).

### 46.1 Slice A - the heart in the hand, the pinched artery (group `HAND`)

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| HAND.cap.1 | cap | Зүрхний загварыг<br>гартаа аваарай. | 16 / 15 | Take the heart model in your hand. The grab makes a COPY: the body's own heart stays in its place and goes on beating (review defect 3) | F-226, F-177 | G-133 | PROV |
| HAND.note.1 | note | Загвар: хэний ч зүрх биш. | 25 | Strip note while the copy is held: a model, nobody's heart (short form of V.note.12 for the heart) | F-226 | G-133 | PROV |
| HAND.cap.2 | cap | Цохилтыг нь мэдрээрэй.<br>Тайван үед минутад 70 орчим. | 22 / 28 | Feel its beat. At rest about 70 a minute. The haptic tick is the lesson's one beat clock made touchable; «орчим» required (F-040) | F-040, F-202, F-226 | G-046 | PROV |
| HAND.cap.3 | cap | Тодруулсан судас бол<br>зүрхний титэм судас. | 20 / 20 | The highlighted vessels are the coronary arteries. Shown while the arteries (not the veins) carry the highlight; the first use of the term on a route that has not shown W0-03 | F-027, F-223 | G-026 | PROV |
| HAND.cap.4 | cap | Тэд зүрхний булчинг<br>цусаар хангадаг. | 19 / 16 | They supply the heart muscle with blood (outcome line L1 of the teacher-spec review, shortened) | F-027, F-223 | G-042 | PROV |
| HAND.cap.5 | cap | Энэ титэм судсыг хавчаарай. | 27 | Pinch this coronary artery. Teacher reads «хавчаарай» (to clamp); alternative «шахаарай» | F-224 | G-026 | PROV |
| HAND.cap.6 | cap | Зураас: цус хүрэлцэхгүй.<br>20 орчим секунд ажиглаарай. | 24 / 27 | The stripes: not enough blood. Watch for about 20 seconds. CHANGED 2026-12-12 (build review `bio-2026-12-12-hands-slices-build.md`, defects 5 and 6; it read «Хавчсаар байгаарай. / 20 орчим секунд хүлээгээрэй.», "keep pinching": the built artery latches at the shut, and the overlay stood unnamed for 20 s). Line 1 names the supply overlay in the legend's own words (ROOM.call.2), from the shut on, with the legend plate (ROOM.call.1, .2) in view; line 2 ONLY when the experiment runs in real time (F-224: the motion falls between about 10 and 30 s; at about 20 s the weakening is seen); in a shortened build line 2 is dropped | F-224, F-189 | G-179 | PROV |
| HAND.fbr.5 | fbr | Цус ирэхгүй: энэ хэсгийн<br>агшилт суларч байна. | 24 / 20 | NEW 2026-12-12 (build review, defect 3). No blood arrives: the contraction of this part is weakening. At the event `motion-fell` = the MIDPOINT of the fall (contraction about half, about 20 s shut; F-224: abnormal wall motion begins 19 +/- 8 s after the block). True from the start of the fall to the floor | F-224, F-184, F-189 | G-048, G-042 | PROV |
| HAND.fbr.1 | fbr | Цус ирэхгүй: булчингийн<br>энэ хэсэг бараг агшихгүй. | 23 / 25 | No blood arrives: this part of the muscle barely contracts. Gloss CHANGED 2026-12-12 (build review, defect 3): shown ONLY when the contraction has reached its floor (event `motion-floor`, about 30 s shut), never at the midpoint; with the supply overlay and its legend in view. «бараг агшихгүй» (G-181), never «зогссон» | F-224, F-184, F-189 | G-181, G-042 | PROV |
| HAND.fbr.2 | fbr | Энэ бол зүрхний шигдээс биш:<br>булчин үхжээгүй. | 28 / 16 | This is not a heart attack: the muscle has not died. Optional second page of the pinch; only where the class already knows the term (first-use form «зүрхний шигдээс (инфаркт)», G-079) | F-113, F-187, F-224 | G-079, G-080 | PROV |
| HAND.cap.7 | cap | Суллаарай: цус буцаж ирнэ. | 26 | Let go: the blood returns. Gloss CHANGED 2026-12-12 (build review, defect 6): only where letting go IS the act - slice B's let-down of the balloon; in slice A only if its control opens on release (as built the artery latches and letting go does nothing: HAND.cap.8) | F-224 | - | PROV |
| HAND.cap.8 | cap | Дахин дарж судсыг нээгээрэй:<br>цус буцаж ирнэ. | 28 / 15 | NEW 2026-12-12 (build review, defect 6). Press again to open the artery: the blood returns. Slice A as built: the artery latched at the shut; the NEXT press opens it | F-224 | G-021 | PROV |
| HAND.fbr.3 | fbr | Агшилт хэдэн арван<br>секундийн дараа сэргэнэ. | 18 / 24 | The contraction recovers after some tens of seconds (begins about 17 s after release, back within about a minute) | F-224 | G-048 | PROV |
| HAND.fbr.4 | fbr | Жинхэнэ бөглөрөл ингэж<br>амархан арилдаггүй. | 22 / 19 | A real blockage does not go away this easily. REQUIRED after every release (review A.1): without it the pinch teaches "it passes, so wait" | F-104, F-137, F-224 | G-062 | PROV |
| HAND.note.2 | note | Загвар: хугацаа нь бодит. | 25 | Strip note of the pinch: a model; the timing is real. ONLY when the times of review A.1 are played unshortened (strip time value «Бодит хурд»); in a shortened build the value is «Товчилсон» and this note is not shown | F-224 | G-133 | PROV |
| HAND.note.3 | note | Хүн дээр хэмжсэн хугацаа. | 25 | Strip note in turn: times measured in people (during balloon treatment: teacher guide) | F-224 | - | PROV |

### 46.2 Slice B - wire, balloon, stent, the result (group `RESC`)

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| RESC.pan.1 | pan | Загвар тохиолдол:<br>эмчийн ажлыг туршаарай. | 17 / 23 | A model case: try the doctor's work. The frame of the slice (a training case inside the "what if"; NOTE.note.33 in the strip turns). Never "save grandfather" (review defect 5) | Simplification 44 | G-133, G-180 | PROV |
| RESC.cap.1 | cap | Эмч ихэвчлэн бугуйн<br>артериар ордог. | 19 / 15 | The doctor usually goes in through the artery at the wrist. «ихэвчлэн» required (F-122). Words of V6-01.cap.2 without the tube | F-122, F-228 | G-105, G-022 | PROV |
| RESC.cap.2 | cap | Чиглүүлэгч утас: замыг<br>заадаг маш нарийн утас. | 22 / 23 | NEW TERM «чиглүүлэгч утас». The guide wire: a very thin wire that shows the way (G-097's sentence, shortened). Alone on its prompt | F-125, F-228 | G-097 | PROV |
| RESC.cap.3 | cap | Утсыг гараараа урагш<br>зөөлөн түлхээрэй. | 20 / 17 | Push the wire forward gently with your hand («Утсыг ... түлхээрэй» as S4-03.cap.1) | F-228, F-160 | G-097 | PROV |
| RESC.cap.4 | cap | Бугуйгаа эргүүлж үзүүрийг<br>салаа руу чиглүүлээрэй. | 25 / 23 | Turn your wrist to point the tip into the branch (the bent tip turns with the wire; the fork is front branch against side branch, F-160) | F-228, F-160 | G-039 | PROV |
| RESC.cap.5 | cap | Утсыг бүлэнгийн цаана<br>гартал явуулаарай. | 21 / 18 | Advance the wire until it is beyond the clot | F-120, F-161, F-228 | G-086 | PROV |
| RESC.cap.6 | cap | Баллон: хийлэхэд тэлдэг<br>жижиг уут. | 23 / 10 | NEW TERM «баллон». The balloon: a small bag that widens when it is pumped up (S4-04.pan.1 line 2). Alone on its prompt. Teacher guide: it is filled with liquid, not air (F-228; review defect 15) | F-123, F-228 | G-098 | PROV |
| RESC.cap.7 | cap | Гараа шахаж баллоныг<br>хийлээрэй. | 20 / 10 | Squeeze your hand to pump up the balloon | F-123, F-228 | G-098 | PROV |
| RESC.cap.8 | cap | Зүүг ногоон бүсэд<br>барьж байгаарай. | 17 / 16 | Keep the needle in the green band | F-123 | - | PROV |
| RESC.cap.9 | cap | Агаарын даралтаас 10-16<br>орчим дахин их даралт. | 23 / 22 | A pressure about 10-16 times the air pressure (S4-05.cap.2 shortened). ONLY on the stent step; a first balloon's band carries no number (F-161). Drop the row if the physician objects to the range | F-123 | G-098 | PROV |
| RESC.cap.10 | cap | Энэ үед артери бүрэн<br>хаагдана. | 20 / 9 | At this time the artery is completely closed (S4-04.cap.2 shortened), while the balloon is held up | F-123, F-228 | G-022 | PROV |
| RESC.cap.11 | cap | Баллоныг ихэвчлэн 15-30<br>секунд хийлдэг. | 23 / 15 | A balloon is usually kept pumped up for 15-30 seconds (S4-04.cap.3 without «Энд товчилсон»: where the hold is shortened the strip's time value is «Товчилсон»). Once, after the release | F-123, F-228 | G-098 | PROV |
| RESC.pan.2 | pan | Стент (тэлэгч): торон<br>хоолой. Тэр судсанд үлдэнэ. | 21 / 27 | NEW TERM «стент (тэлэгч)». The stent: a mesh tube. It stays in the vessel (S4-05.pan.1 / V6-02.fbr.2 shortened). Alone on its prompt | F-123, F-161, F-228 | G-099 | PROV |
| RESC.fbr.1 | fbr | Стент үлдлээ.<br>Цус дахин урслаа. | 13 / 17 | The stent has stayed. The blood flows again (words of V6-02.fbr.1 and V6-03.cap.1) | F-123 | G-099 | PROV |
| RESC.fbr.2 | fbr | Товруу хананд шахагдсан.<br>Арилаагүй, өвчин хэвээр. | 24 / 24 | The plaque is pressed into the wall. It is not gone; the disease remains. REQUIRED after every run (the meaning of V6-03.fbr.1 line 1) | F-123, F-181 | G-067 | PROV |
| RESC.fbr.3 | fbr | Стент энэ нэг газрыг л<br>нээсэн. Эмчилгээ үргэлжилнэ. | 22 / 28 | The stent opened only this one place. The treatment goes on (V6-03.fbr.1 line 2 and F-123's "medicines and care from now on") | F-123, F-181 | G-099 | PROV |
| RESC.tmpl.1 | tmpl | Аюулд орсон булчингийн<br>{SAVED}% орчим нь аврагдлаа. | 22 / 23 with «50» | About {SAVED} % of the ENDANGERED muscle was saved. Shown ONCE, on the result page; {SAVED} is one of 50, 20, 15, 10 (review A.3); never "of the heart"; never a number that ticks during play (a bar may move). With RESC.note.1 and RESC.note.2 in the strip | F-229, F-115 | G-042 | PROV |
| RESC.note.1 | note | Загвар: хүн бүрд өөр байна. | 27 | Strip note with the result: a model; it is different in each person | F-229, F-115 | G-133 | PROV |
| RESC.note.2 | note | 70 өвчтөний судалгаанаас. | 25 | Strip note in turn: from a study of 70 patients | F-229 | - | PROV |
| RESC.fbr.4 | fbr | Тусламж эрт ирэх тусам<br>дунджаар илүү булчин аварна. | 22 / 28 | The sooner help comes, the more muscle is saved, on average («дунджаар» required: S4-06.fig.1's meaning) | F-116, F-229 | - | PROV |
| RESC.cap.12 | cap | Цаг бөглөрсөн мөчөөс<br>эхэлсэн, дуудсанаас биш. | 20 / 24 | The clock started at the moment of the blockage, not at the call (review defect 8). Beside the mission clock when it first appears; as built (2026-12-12) no clock is drawn and the line stands directly after the call: accepted, it is the lesson's reason to call at once | F-114, F-230 | G-062 | PROV |
| RESC.fbr.5 | fbr | Том хүний цээж өвдвөл<br>бүү хүлээгээрэй. | 21 / 16 | If an adult's chest hurts, do not wait (V7-02.fbr.2 line 1, the same words re-broken) | F-135, F-137 | G-078 | PROV |
| RESC.fbr.6 | fbr | Тэр даруй түргэн тусламж<br>дуудаарай: {EMERGENCY_NUMBER} | 24 / 14 with «103» | Call the ambulance at once: 103 (V7-02.fbr.2 line 2, the same words re-broken; the number last, alone after the colon, R-6; ONE changeable string, F-138, never typed, never baked into a recording). Directly after RESC.fbr.5; the LAST line of the slice | F-137, F-138 | G-153, G-152 | PROV |
| RESC.pan.3 | pan | Хэрэв удаан хүлээж байж<br>дуудсан бол яах вэ? | 23 / 19 | NEW 2026-12-12 (build review `bio-2026-12-12-hands-slices-build.md`, defect 2). What if they had called only after waiting a long time? The PREMISE of the replay, on its offer page. No number of hours (it would be read as a deadline: F-121, F-169). Without this row on screen no replay is offered | F-229, F-116 | - | PROV |
| RESC.note.4 | note | Энэ удаа: тэр даруй дуудсан. | 28 | NEW 2026-12-12 (defect 2). Strip note beside the FIRST result: this time, called at once | F-229 | - | PROV |
| RESC.note.3 | note | Энэ удаа: хожуу дуудсан. | 24 | NEW 2026-12-12 (defect 2). Strip note through the whole replay and beside its result: this time, called late | F-229 | - | PROV |
| RESC.fbr.7 | fbr | Ялгаа нь гарт биш,<br>хожуу дуудсанд байна. | 18 / 21 | NEW 2026-12-12 (defect 2). The difference is not in the hands; it is in the late call. REQUIRED directly after the replay's result line (RESC.tmpl.1): the outcome is never put on the student (review A.3; Sensitivity note) | F-229, F-116 | - | PROV |
| RESC.note.5 | note | Гар дахь багаж: загвар. | 23 | NEW 2026-12-12 (build review, defect 12). Strip note in turn while a tool is on the tray: the tool in the hand is a model (the handle's wire is drawn about 5 times thicker than a real one; the real pump is a screw syringe with a gauge: teacher guide) | F-125, F-228 | G-133 | PROV |

### 46.3 Slice C - the twins (group `TWIN`)

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| TWIN.pan.1 | pan | 15 настай ихэр хоёр.<br>Тус бүрд нь зуршил өгөөрэй. | 20 / 27 | Two twins aged 15. Give each of them habits. The twins look the same; only the tokens differ | F-232 | G-123 | PROV |
| TWIN.pan.2 | pan | Ихэр бүр ижил зуршилтай<br>100 хүнийг төлөөлнө. | 23 / 20 | Each twin stands for 100 people with the same habits. REQUIRED before the lever (review defect 1: never one twin, one fate) | F-232, F-131 | - | PROV |
| TWIN.cap.1 | cap | Насны тохируулгыг татаарай:<br>50 жил өнгөрнө. | 27 / 15 | Pull the age control: 50 years pass («насны тохируулга», G-139; the strip's time value is computed from the run, F-153) | F-153, F-183 | G-139 | PROV |
| TWIN.cap.2 | cap | Хоёр судсыг харьцуулаарай. | 26 | Compare the two arteries | F-097(label), F-233 | G-021 | PROV |
| TWIN.fig.1 | fig | Загвар: чиглэл нь бодит,<br>хэмжээ нь жишээ. | 24 / 16 | Model: the direction is real, the size is an illustration (S2-07.fig.1 line 1, the fixed label of F-097, re-broken). REQUIRED under the two arteries, with V.note.19 and NOTE.note.12 in the strip turns | F-097(label), F-131 | G-133 | PROV |
| TWIN.tmpl.1 | tmpl | Дунд насны 10 жилд 100-аас<br>{TW} орчим нь зүрхээр өвдөв. | 26 / 26 with «11» | In ten years of middle age, of 100, about {TW} fell ill with the heart ("coronary event" = heart attack, a treatment to reopen a coronary artery, or coronary death, F-232: teacher and physician read «зүрхээр өвдөв»; no line says the marked people lived). CHANGED 2026-12-12 by ruling R-1: {TW} is the group's FIXED count (11 / 9 / 7 / 5 for 0 / 1 / 2 / 3 healthy tokens), so «орчим» is REQUIRED (the number is the study's rate, not one group's outcome); one line per twin's group | F-232, F-242 | - | PROV |
| TWIN.fbr.1 | fbr | Зуршил эрсдэлийг өөрчилнө.<br>Хэн өвдөхийг шийдэхгүй. | 26 / 23 | Habits change the risk. They do not decide who falls ill. REQUIRED with the counts | F-131, F-232 | G-106 | PROV |
| TWIN.fbr.2 | fbr | Дахин ажиллуулахад хэн нь<br>өвдөх нь өөрчлөгдөнө. | 25 / 21 | When you run it again, WHO falls ill changes - and the count does NOT (gloss changed 2026-12-12 by ruling R-1; it read "about the same"): what chance means. For a rerun with unchanged chips; followed by TWIN.fbr.4 | F-232 | - | PROV |
| TWIN.fbr.4 | fbr | Харин эрсдэл нь хэвээр. | 23 | NEW 2026-12-12 (R-1). But the risk stays the same. Directly after TWIN.fbr.2: the LAST line of every re-shuffle (a re-shuffled risk picture lowered adults' intentions to live healthily in one experiment, F-242). Never after a swap of one habit for another (then TWIN.fbr.6) | F-232, F-242 | G-106 | PROV |
| TWIN.fbr.5 | fbr | Ижил зуршил, ижил эрсдэл.<br>Өвдсөн хүмүүс нь өөр. | 25 / 21 | NEW 2026-12-12 (R-1). The same habits, the same risk. The people who fell ill are others. ONLY when the two twins carry IDENTICAL chips (equal counts over different marked figures) | F-232 | G-106 | PROV |
| TWIN.fbr.6 | fbr | Загвар зуршлын тоог л<br>тооцно: аль нь гэдгийг биш. | 21 / 27 | NEW 2026-12-12 (R-1). The model counts only the NUMBER of habits, not which ones. When the two twins (or two runs) have the same number of chips but different ones: never "the same risk" as a finding about two different habits (in the study they did not weigh the same, F-232) | F-232, F-231 | G-133 | PROV |
| TWIN.btn.1 | btn | Зуршлын тоог өөрчилж,<br>дахин туршаарай. | 21 / 16 | Change the NUMBER of habits and try again. CHANGED 2026-12-12 (R-1; it read «Нэг зуршлыг сольж, / дахин туршаарай.», "change one habit": a swap of one habit for another changes no number in this model) | F-232, F-234 | - | PROV |
| TWIN.fbr.3 | fbr | Удамшлыг өөрчилж болохгүй.<br>Эрсдэлийг бууруулж болно. | 26 / 25 | Heredity cannot be changed. The risk can be lowered (line 1 as V7-03.fbr.4). For the fixed heredity token | F-132, F-232 | G-118 | PROV |
| TWIN.note.1 | note | Эрсдэл хэний ч буруу биш. | 25 | Strip note: risk is nobody's fault (RISK.note.1 shortened) | F-131, F-219 | G-106 | PROV |
| TWIN.note.2 | note | 11 ба 5: АНУ-ын судалгаа. | 25 | Strip note with the counts: 11 and 5 are from a study in the USA. CHANGED 2026-12-12 (R-1; it read «Тоо: АНУ-ын судалгаанаас.»): the note names its numbers, so it is true whatever stands on screen; «ба», not a comma («11, 5» reads as the decimal 11,5). In the turn whenever a group with 0 or 3 habits shows its count | F-232 | - | PROV |
| TWIN.note.3 | note | Удамшлын эрсдэл өндөр бүлэг. | 28 | Strip note in turn: a group with a high hereditary risk (the stratum the published counts belong to) | F-232 | G-118 | PROV |
| TWIN.note.4 | note | 9 ба 7: завсрын жишээ тоо. | 26 | NEW 2026-12-12 (R-1). Strip note: 9 and 7 are illustration numbers in between (authored, not measured). REQUIRED in the turn whenever a group with 1 or 2 habits shows its count; teacher reads «завсрын жишээ тоо» | F-232, F-097(label) | - | PROV |
| TWIN.note.5 | note | Загварт зуршлын тоо л чухал. | 28 | NEW 2026-12-12 (R-1). Strip note with TWIN.fbr.6: in the model only the number of habits matters | F-232 | G-133 | PROV |
| TWIN.note.6 | note | Судас: бүлгийн нэг жишээ. | 25 | NEW 2026-12-12 (build review, defect 14). Strip note in turn while the two arteries stand under their groups: the artery is ONE example from the group, not every member's artery (F-233 asked for a spread of three; one sample with this note and TWIN.fig.1 is the accepted form) | F-233, F-097(label) | G-021 | PROV |

### 46.4 Rows reused as they are (no new row)

- Habit tokens of the twins: HAB.card.1 «Өдөр бүр / хөдлөх», HAB.card.2 «Тамхинаас / хол байх», HAB.card.3 «Жимс,
  ногоо / илүү, давс бага» (token ON = the twin's group has the habit). HAB.card.4 is not a twin token.
- Fixed tokens on both twins: RISK.card.9 «Нас», RISK.card.10 «Удамшил (гэр бүлд / зүрхний өвчин байх)».
- A sort by dropping (M-17), if it is built: RISK.card.1 to .10, RISK.hd.1, RISK.hd.2, RISK.note.1 and the feedback
  mapping of section 45 unchanged (cards 5 and 7 have three lines; every line is within 28).
- Strip values: «Бодит хурд» (the real-time pinch), «Товчилсон» (STRIP.fld.time.7: slice B and a shortened pinch),
  «Бодит хэмжээ» (a 12 cm heart). Strip notes at the strip's own budget: NOTE.note.33 (the "what if"), NOTE.note.12 and
  V.note.19 (the lever), V.note.12 (the body).
- The approved V6 rows and the call line (V6-02.fbr.1, V6-03.fbr.1, V7-02.fbr.2, S4-04.cap.2, S4-04.cap.3,
  S4-05.cap.2) are longer than 28 characters: their words are re-broken into the RESC rows named in the table.
- Added 2026-12-12 by the build review (`docs/reviews/bio-2026-12-12-hands-slices-build.md`, Part 2):
  - The legend of the supply overlay, ROOM.call.1 «Цус хүрэлцэнэ» and ROOM.call.2 «Цус хүрэлцэхгүй», stands while the
    pinch's overlay is on (from the shut until it has cleared): ART_BIBLE K.3.6, never the base alone.
  - The chips of the twin beat are NAMED once each by their own rows, when a hand first takes or rests on the kind:
    HAB.card.1, .2, .3, RISK.card.9, RISK.card.10 (pictures alone do not name an experiment's variables).
  - The strip while the twin lab stands: STRIP.fld.mag «50×» and STRIP.fld.scale.8 «1 м=20 мм» (both computed);
    clock STRIP.fld.time.1 «Зогссон» at the set-up and whenever the picture stands still before 65,
    STRIP.fld.time.6 «Хурдасгасан» only while the handle is in a hand and the age runs, and once a result stands
    STRIP.fld.time.9 «Секундэд {Y} жил» when the rounded value is within 5 % of the computed one, else
    STRIP.fld.time.4 «Секундэд {MO} сар» (Y = 50 years / the seconds in which the age ran); fourth field «—».
  - HAND.cap.7 is the let-down line of slice B (RESC has no row of its own for it).

### 46.5 Rulings for the build (binding; the review gives the reasons and the numbers)

1. Slice A: the hand holds a COPY; the body keeps its heart. No change of the muscle's colour. The times of review A.1,
   in real time where possible. HAND.fbr.4 after every release. The beat never stops, stumbles or speeds up.
2. Slice B: inside the "what if" (RESC.pan.1, NOTE.note.33); the model patient lives in every ending. {SAVED} is one of
   50, 20, 15, 10, decided by when help was called, never by the speed of the student's hands; shown once; a bar only
   during play. RESC.fbr.2 after every run. No reward cue for the clot or the tear; stars for skill only.
3. Slice C: TWIN.pan.2 before the lever; TWIN.fig.1 under the arteries; 100 figures per twin (never 10); the two twins
   look the same. CHANGED 2026-12-12 by ruling R-1 (`docs/reviews/bio-2026-12-12-hands-slices-build.md`): the count is
   FIXED by the number of healthy tokens - 11 / 9 / 7 / 5 for 0 / 1 / 2 / 3 - and is the same on every run; only WHO
   is marked is drawn again. No number a student sees is random; the twin with more habits never shows the same or a
   higher count; no tally. Which line follows which result: the table in that review, 1.3.
4. One new term per prompt: RESC.cap.2, RESC.cap.6, RESC.pan.2 and HAND.cap.3 each stand alone.
5. No student ever mimes smoking, holds a cigarette or enters his or her own habits.
6. Added 2026-12-12 by the build review (Part 2 of the review named in ruling 3), binding:
   - Slice A: the body's own heart shows NOTHING of the pinch (the copy has its own state; ART_BIBLE V.9.7: no
     overlay on the in-body heart at L0). The overlay never stands without its legend. HAND.fbr.5 at the midpoint
     of the fall, HAND.fbr.1 only at the floor. The heard beat is the same in every state; only the felt beat
     weakens. An instruction names the act the control really takes (HAND.cap.8 while the artery latches).
   - Slice B: the replay "called later" is offered only with RESC.pan.3 on its page, RESC.note.3 in the strip
     through it and RESC.fbr.7 directly after its result; RESC.note.4 beside the first result. A Calm press never
     counts against the student. Only the default dial (0-20, band 10-16) is shown. The wire's gain and the hands'
     share of the model clock are feel values: no line names a distance, a ratio or the minutes.
   - Slice C: TWIN.tmpl.1 is the FIRST line of every result, with the digits (the count is for ten years, not for
     the fifty of the pull). The five chips are named once each. TWIN.note.6 in the strip's turns. Nothing further
     ever happens to a marked figure.

### 46.6 Counts, readers, regeneration

Rows: 742 live + 50 new = 792 live + 22 retired; no existing row changed; OVER 0 (lines of exactly 28: HAND.cap.2 line 2,
HAND.cap.6 line 2, HAND.fbr.2 line 1, RESC.fbr.3 line 2, RESC.fbr.4 line 2, TWIN.tmpl.1 line 2 with a two-digit count,
TWIN.note.3). New: 46.1 14 rows, 46.2 23 rows, 46.3 13 rows. Biology teacher's read: every row; in particular
«хавчаарай» (HAND.cap.5), «аюулд орсон булчин» (RESC.tmpl.1), «зүрхээр өвдөв» (TWIN.tmpl.1), «насны тохируулгыг
татаарай» (TWIN.cap.1), «хийлэх» for a balloon that holds liquid (RESC.cap.6, .7, .11). After ruling R-1 (2026-12-12,
later the same day): 46.3 has 18 rows (5 new: TWIN.fbr.4, .5, .6, TWIN.note.4, .5; text changed: TWIN.tmpl.1,
TWIN.btn.1, TWIN.note.2; gloss changed: TWIN.fbr.2); rows 797 live + 22 retired; OVER 0; TWIN.tmpl.1 is no longer a
line of exactly 28 (26 / 26), TWIN.note.5 is (28). Teacher also reads «завсрын жишээ тоо» (TWIN.note.4) and «тооцно»
(TWIN.fbr.6). After Part 2 of the build review (2026-12-12): 8 more new rows - 46.1 HAND.fbr.5, HAND.cap.8 (16 rows);
46.2 RESC.pan.3, RESC.fbr.7, RESC.note.3, RESC.note.4, RESC.note.5 (28 rows); 46.3 TWIN.note.6 (19 rows) - text
changed: HAND.cap.6; gloss changed: HAND.fbr.1, HAND.cap.7, RESC.cap.12; rows 805 live + 22 retired; OVER 0; lines of
exactly 28 now also HAND.cap.8 line 1 and RESC.note.4, and no longer HAND.cap.6 line 2 (27). Teacher also reads
«Зураас» (HAND.cap.6), «суларч байна» (HAND.fbr.5), «дахин дарж» (HAND.cap.8), «хүлээж байж дуудсан» (RESC.pan.3),
«гар дахь багаж» (RESC.note.5); physician also HAND.fbr.5 and RESC.fbr.7. The pack is regenerated by the main session.
Physician's read: HAND.fbr.1 to
.4, RESC.cap.9 to .11, RESC.tmpl.1 with its notes, RESC.fbr.2 to .4, TWIN.tmpl.1. The main session adds the groups
`HAND`, `RESC`, `TWIN` to the u02 pack and regenerates (`node tools/strings-from-script.mjs`; not run by this agent).

## 47. Twenty-fourth pass, 2026-12-12: hands-on prompts, phase 2 - the white cell, time and measuring, the platelets (D-060, T-012)

Inputs: DECISIONS D-057 (the hand grammar: take, squeeze, drag; the tray) and D-060; `docs/lesson/V5-HANDS-ON-STUDY.md`
B.3 (beats H3 to H9); FACTS F-238, F-085, F-101, F-107, F-224, F-236 and the new rows F-243 to F-247. Review with the
rulings, the constant tables and the order of the lines per beat: `docs/reviews/bio-2026-12-12-hands-phase2.md`.

STATUS OF THIS SECTION: every row is `PROV` - the biology teacher's read is pending (D-025 item 6), and nothing of this
section may reach a released build before it. Every Mongolian line is an AI agent's. Nothing of these beats is built
yet; they sit behind `hands=1` and are tried by an adult first.

Budget (as section 46): at most 28 characters per line and at most 2 lines; a strip note is ONE line of at most 28.
Counted by hand, letter by letter (code points, spaces and punctuation; a placeholder with its example value).
`audit:text-fits` is binding.

IDS AND PACKS (for the main session): six new groups - `WCEL` (H5), `TIME` (H6), `PLAT` (H7), `EFRT` (H3), `RELS` (H4),
`RND2` (H9) - to be added to the u02 pack's list (D-037: never to the main pack); every id has three dot-separated
parts. Kinds: existing ones only (`cap`, `pan`, `fbr`, `note`, `tmpl`, `h1`). New placeholder: `{W}` (the caliper's
read-out in millimetres: ONE decimal, decimal comma, computed from the snapped points and the one constant M, never
typed; «3,0», «1,8», «0,8»).

### 47.1 H5 - be the white cell (group `WCEL`)

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| WCEL.cap.1 | cap | Цагаан эс цуснаас ирлээ.<br>Түүнийг аваарай. | 24 / 16 | A white cell has come from the blood. Take it. Shown when the cell has rolled ON THE LINING AT THE PATCH and stopped at a seam; strip V.note.4 from the rolling to the end of the beat | F-073, F-062 | G-006 | PROV |
| WCEL.cap.2 | cap | Шахаж, хоёр эсийн завсраар<br>хананд оруулаарай. | 26 / 18 | Squeeze, and bring it into the wall between two cells (the two LINING cells at the seam; they part at their junction and close behind it) | F-073, F-158, F-238 | G-030 | PROV |
| WCEL.fbr.1 | fbr | Дотор давхраа бүтэн хэвээр:<br>эсүүд ардаас нь хаагдлаа. | 27 / 25 | The inner lining is still whole: the cells have closed behind it. REQUIRED after the passage (the lining is never left open, F-070) | F-070, F-073, F-158 | G-033 | PROV |
| WCEL.cap.3 | cap | Эсийг холестерин дээр<br>аваачаад шахаж залгиулаарай. | 21 / 28 | Bring the cell onto the cholesterol and squeeze to make it swallow. «холестерин» = the changed cholesterol gathered INSIDE the wall (G-066), drawn as enlarged clumps: NOTE.note.5 / NOTE.note.14 in the strip's turns. Never a food fat | F-072, F-073 | G-064, G-013 | PROV |
| WCEL.h1.1 | h1 | Гараа хөдөлгөж эсийг<br>зөөгөөрэй. | 20 / 10 | Hint 1: move your hand to carry the cell | - | - | PROV |
| WCEL.fbr.2 | fbr | Залгих бүрд эс томорч,<br>удаан хөдөлнө. | 22 / 14 | With every swallow the cell grows and moves more slowly. After the 2nd swallow | F-238, F-075 | G-013 | PROV |
| WCEL.fbr.3 | fbr | Зөөж амжихаас нь илүү их<br>холестерин ирсээр байна. | 24 / 24 | More cholesterol keeps arriving than it can carry away (F-074's approved sentence). When 6 or more droplets wait, or after the 3rd swallow. Never "it cannot get rid of the fat" | F-074, F-243 | G-064 | PROV |
| WCEL.fbr.4 | fbr | Эс дүүрч, хөдлөх нь багасаж,<br>ханан дотор үлдлээ. | 28 / 19 | The cell has filled, moves less, and has stayed inside the wall. At FULL. "Moves less and stays", never "cannot leave" (F-238 (3)); strip V.note.4 and WCEL.note.1 in turn | F-238, F-073 | G-030 | PROV |
| WCEL.fbr.5 | fbr | Тэр бусад цагаан эсийг<br>дуудна. Тэд цуснаас ирнэ. | 22 / 25 | It calls other white cells. They come from the blood. With the three arrivals (each rolls at the patch only and enters between lining cells by itself) | F-074, F-073, F-076 | G-006 | PROV |
| WCEL.fbr.6 | fbr | Ингэж өөхний хуримтлал<br>(товруу) үүснэ. | 22 / 15 | NEW TERM «өөхний хуримтлал (товруу)» (first use on a hands route; alone on its prompt). This is how a fatty deposit (plaque) forms. From here the route says «товруу» (G-067 D-053 ruling). STEPV.exp.3 stays the narration and worksheet sentence | F-073, F-074, F-075 | G-067 | PROV |
| WCEL.fbr.7 | fbr | Үүнийг гар биш,<br>ирэх хэмжээ шийдсэн. | 15 / 20 | THE END LINE, REQUIRED LAST: this was decided not by the hand but by the amount that arrives (F-238 (5); the same sentence that takes the blame off a patient). Never replaced by a score, a time or "try again to do better" | F-238, F-074 | - | PROV |
| WCEL.note.1 | note | Эсийн өсгөвөрт ч харсан. | 24 | Strip note from the first swallow, in turn with V.note.4: also seen in cell cultures. The two notes together are the required label "seen in cell cultures and in mice" for "moves less and stays" (F-238) | F-238 | G-006 | PROV |
| WCEL.note.2 | note | Загварт их холестерин ирнэ. | 27 | Strip note of round 1, from the first droplet: in the model much cholesterol arrives (the supply is set by the MODEL before the round - the four causes of STEPV.exp.1 - not by the player and not by a food) | F-238, F-218 | G-133, G-064 | PROV |

### 47.2 H6 - turn time, measure, try to wipe (group `TIME`)

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| TIME.cap.1 | cap | Тохируулгыг эргүүлээрэй:<br>нэг эргэлт 10 жил. | 24 / 18 | Turn the dial: one turn is 10 years. «тохируулга» = the age dial (G-139 short form); forward only | F-183, F-153 | G-139 | PROV |
| TIME.cap.2 | cap | Судасны дотор өргөнийг<br>хэмжээрэй. | 22 / 10 | Measure the inner width of the artery (lining to lining; «люмен» is not introduced on this route and «суваг» is on G-037's avoid list: G-213). At the 45 and the 65 stop, and for the "before" at 25 | F-085, F-244 | G-213, G-212 | PROV |
| TIME.h1.1 | h1 | Хэмжигчийн хоёр үзүүрийг<br>хананд хүргээрэй. | 24 / 17 | Hint 1: bring the two ends of the measuring tool to the walls | - | G-212 | PROV |
| TIME.tmpl.1 | tmpl | Дотор өргөн: {W} мм | 19 with «3,0» | The caliper's read-out: inner width, W mm. Computed (model metres x 1000 / M), one decimal, decimal comma; «3,0» at 25, 35 and 45, «0,8» at 65 (true 0.75), «3,0» at the healthy part at every age | F-085, F-185, F-244 | G-213 | PROV |
| TIME.tmpl.2 | tmpl | Гадна өргөн: {W} мм | 19 with «3,9» | OPTIONAL read-out with the jaws on the OUTER contour of the wall: outer width, W mm; computed from the drawn contour. It shows that the outside grew first (F-085) | F-085 | G-213 | PROV |
| TIME.fbr.1 | fbr | 45 нас: дотор өргөн хэвээр.<br>Хана гадагшаа товойжээ. | 27 / 23 | Age 45: the inner width is unchanged. The wall has bulged outward. Only after the student's own read-out at 45 AND a "before" number seen on the caliper; strip NOTE.note.12, V.note.19 | F-085, F-159 | G-063, G-030 | PROV |
| TIME.fbr.2 | fbr | Товрууны дээр бүрхүүл<br>үүсчээ. | 21 / 7 | NEW TERM «бүрхүүл» [PROVISIONAL G-071] (alone on its prompt). A cap has formed over the plaque. At the 45 stop; required before the "what if" names the cap (NOTE.note.33) | F-079 | G-071*, G-067 | PROV |
| TIME.fbr.3 | fbr | 65 нас: судас нарийсчээ.<br>Нарийсал бол бөглөрөл биш. | 24 / 26 | Age 65: the artery has narrowed. A narrowing is not a blockage (STEPV.exp.4b in 28). After the read-out at 65; strip NOTE.note.12, V.note.19 | F-187, F-085 | G-061, G-062 | PROV |
| TIME.fbr.4 | fbr | Өргөний дөрөвний нэг орчим<br>үлджээ. | 26 / 7 | OPTIONAL: about a quarter of the WIDTH is left (0.75 of 3.0 mm). Only with the to-scale section at 65 in view; never as a per cent and never "three quarters closed" (F-066) | F-187, F-066, F-089 | G-213 | PROV |
| TIME.cap.3 | cap | Товрууг хуруугаараа арчиж<br>үзээрэй. | 25 / 8 | Try to wipe the plaque off with your finger. At 65, the channel drawn empty (NOTE.note.7) | F-236 | G-067 | PROV |
| TIME.fbr.5 | fbr | Арилсангүй. Товруу нь<br>бүтэн дотор давхрааны доор. | 21 / 27 | It did not come off. The plaque is under the whole inner lining. REQUIRED after the wipe | F-070, F-071, F-236 | G-067, G-033 | PROV |
| TIME.fbr.6 | fbr | Арчиж ч, угааж ч арилахгүй.<br>Харин удаашруулж болно. | 27 / 23 | It does not go away by wiping or by rinsing. But it can be slowed. REQUIRED directly after TIME.fbr.5 (the hopeful half in the same beat, F-236 (2)) | F-236, F-134 | - | PROV |
| TIME.fbr.7 | fbr | Эмчилгээгээр бага зэрэг<br>багасч, бат бөх болдог. | 23 / 23 | OPTIONAL third line: with treatment it gets a little smaller and sturdier (less fat, a thicker cap: teacher guide). No drug name. Physician reads «бат бөх» | F-236 | - | PROV |
| TIME.pan.1 | pan | Артерийн судасны хатуурал<br>(атеросклероз) | 25 / 14 | NEW TERM «Артерийн судасны хатуурал (атеросклероз)» (the term of KEY.ath.1, alone on its prompt). At the end of H6 | F-223 | G-068 | PROV |
| TIME.pan.2 | pan | Ханан дотор товруу үүсч,<br>олон жил томордог өвчин. | 24 / 24 | Directly after TIME.pan.1, the two together at least 8 s: a disease in which a plaque forms inside the wall and grows for many years (KEY.ath.1's words). Never "the artery turns hard" | F-223, F-070, F-088 | G-067, G-030 | PROV |
| TIME.note.1 | note | Хэмжсэн нь загварын тоо. | 24 | Strip note while the caliper shows a value: what you measured is the model's number (the model's sizes are authored; NOTE.note.12 and V.note.19 stand beside it) | F-085, F-097(label) | G-133 | PROV |

### 47.3 H7 - be the platelets, the callback, the embolus (group `PLAT`)

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| PLAT.cap.1 | cap | Ялтас (тромбоцит):<br>эсийн маш жижиг хэсэг. | 18 / 22 | NEW TERM «ялтас (тромбоцит)» (alone on its prompt). A platelet: a very small piece of a cell (G-007's sentence, shortened; never called a cell, Ruling P). After the announced tear (V5-91.pan.1 fits 28 and is reused), with the platelets on the tray | F-017, F-158 | G-007 | PROV |
| PLAT.cap.2 | cap | Гурван ялтсыг хагарал дээр<br>тавиарай. | 26 / 9 | Place three platelets on the crack (they hold only on the opened core and the torn rim) | F-101, F-099 | G-007, G-074 | PROV |
| PLAT.h1.1 | h1 | Ялтсыг хагарал дээр<br>аваачаарай. | 19 / 11 | Hint 1: carry the platelet onto the crack | - | G-007 | PROV |
| PLAT.fbr.1 | fbr | Бүтэн дотор давхраанд<br>ялтас наалддаггүй. | 21 / 18 | Platelets do not stick to whole lining. Once, when a platelet was let go anywhere but the crack (it is carried on by the flow; no "wrong" cue) | F-101, F-038 | G-033, G-007 | PROV |
| PLAT.fbr.2 | fbr | Наалдсан ялтас бусдыгаа<br>дуудаж, бөөгнөрнө. | 23 / 18 | The platelets that stuck call the others and clump. After the third | F-101 | G-007 | PROV |
| PLAT.fbr.3 | fbr | Одоо энэ нь өөрөө томорно. | 26 | Now it grows by itself. While the mass grows without the hand (pale first, then threads, then red: F-107) | F-101, F-106, F-107 | - | PROV |
| PLAT.fbr.4 | fbr | Цусны бүлэн (тромб) судсыг<br>бөглөлөө. | 26 / 9 | NEW TERM «цусны бүлэн (тромб)» (alone on its prompt). A blood clot (thrombus) has blocked the artery (V5-04.fbr.2's second half). At the shut; STEPV.note.5 enters the strip | F-106, F-107, F-113 | G-086, G-062 | PROV |
| PLAT.fbr.5 | fbr | Биеийн шарх битүүлэх арга<br>энд судсыг бөглөв. | 25 / 18 | The body's way of sealing a wound has blocked the artery here (F-100's frame). REQUIRED after PLAT.fbr.4: the subject is the body's repair, never the student | F-100, F-113 | - | PROV |
| PLAT.cap.3 | cap | Зүрхний загвараа хараарай. | 26 | Look at your heart model (the copy on the tray; HAND.note.1 while it is held) | F-226 | G-133 | PROV |
| PLAT.fbr.6 | fbr | Чиний хавчсан үеийнх шиг:<br>цус хүрэлцэхгүй. | 25 / 16 | LIKE when you pinched: not enough blood (the legend's words, ROOM.call.2; the legend plate in view). A comparison of two pictures, never of two deeds. On a route without the pinch of H1: HAND.cap.6 line 1 instead | F-224, F-184, F-189 | G-179 | PROV |
| PLAT.fbr.7 | fbr | Харин энэ бөглөрөл гараар<br>нээгдэхгүй. | 25 / 11 | But this blockage cannot be opened by hand. Also the one answer to a press on the copy's artery | F-104, F-123 | G-062 | PROV |
| PLAT.fbr.8 | fbr | Бөглөрөл удвал цаадах<br>булчин үхжиж эхэлнэ. | 21 / 20 | If the blockage lasts, the muscle beyond it begins to die. No minutes (F-114, F-174); "muscle", never a person; from the overlay on, best once the weakening is seen | F-113, F-114, F-184 | G-062, G-042, G-080 | PROV |
| PLAT.fbr.9 | fbr | Энэ бол зүрхний шигдээс<br>(инфаркт). | 23 / 10 | NEW TERM «зүрхний шигдээс (инфаркт)» (alone on its prompt). This is a heart attack (infarction). V.note.16 enters the strip after it and stands at least 4 s | F-113, F-167 | G-079 | PROV |
| PLAT.fbr.10 | fbr | Шигдээсийн үед зүрх<br>ихэвчлэн цохилсоор. | 19 / 19 | During a heart attack the heart usually keeps beating (V5-05.fbr.4 line 3; «ихэвчлэн» REQUIRED) | F-164 | G-079 | PROV |
| PLAT.fbr.11 | fbr | Бүлэнгийн хэлтэрхий зүрхний<br>нарийн судсыг бөглөж болно. | 27 / 27 | A piece of the clot can block thin vessels of the heart. With the 8 s picture of an EARLIER moment (a clot that does not fill the channel; «Загвар»); after PLAT.fbr.10, never as the cause of the heart attack | F-190 | G-086, G-021 | PROV |
| PLAT.fbr.12 | fbr | Үүнийг эмбол гэнэ. | 18 | NEW TERM «эмбол» (alone on its prompt). This is called an embolus. KEY.emb.1 stays the worksheet sentence | F-190 | G-084 | PROV |
| PLAT.note.1 | note | Биед ялтсыг урсгал авчирна. | 27 | Strip note while platelets are on the tray or the glove: in the body the flow brings the platelets (the hand stands for the flow) | F-101, F-056 | G-007, G-051 | PROV |
| PLAT.note.2 | note | Гурав гэдэг нь жишээ тоо. | 25 | Strip note in turn: "three" is an illustration number | F-101 | - | PROV |

### 47.4 H3, H4, H9 (groups `EFRT`, `RELS`, `RND2`; ruled briefly, to be re-read when these beats are specified)

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| EFRT.cap.1 | cap | Гараа шахаарай: загварын<br>зүрх хурдан цохилно. | 24 / 20 | Squeeze your hand: the model's heart beats faster (the one "stairs" state) | F-188 | G-133 | PROV |
| EFRT.fbr.1 | fbr | Цус их урсахад энэ артери<br>бага зэрэг өргөслөө. | 25 / 20 | When more blood flowed, this artery widened a little (about a tenth of its width, drawn true) | F-235, F-233 | G-022 | PROV |
| EFRT.fbr.2 | fbr | Эдгээр хүчин зүйлтэй үед<br>артери бага өргөснө. | 24 / 20 | With these factors the artery widens less (the four tokens of STEPV.exp.1, put on the board by the MODEL, never by the student's hand) | F-235, F-233, F-245 | G-106, G-022 | PROV |
| EFRT.fbr.3 | fbr | Дотор давхраа бүтэн, гэхдээ<br>муу ажиллаж байна. | 27 / 18 | The lining is whole, but it works less well (step 1's idea; STEPV.exp.1 stays the narration) | F-218, F-070 | G-033, G-203 | PROV |
| EFRT.note.1 | note | Том хүний артерид хэмжсэн. | 26 | Strip note: measured in adults' arteries (arm and coronary arteries); time value «Товчилсон»; TWIN.fig.1 under the two pictures | F-235, F-245 | G-022 | PROV |
| RELS.cap.1 | cap | Холестерин зөөвөрлөдөг жижиг<br>хэсгүүдийг цусанд суллаарай. | 28 / 28 | NEW TERM «холестерин зөөвөрлөдөг жижиг хэсэг» (G-066 first-use form). Release the tiny particles that carry cholesterol into the blood (INTO THE BLOOD beside the lining: the hand never pushes a particle into or through the lining) | F-070, F-071, F-215 | G-066 | PROV |
| RELS.cap.2 | cap | Нэг удаа энд, нэг удаа<br>тэмдэглэсэн хэсэгт. | 22 / 19 | Once here, once at the marked patch | F-052, F-072 | - | PROV |
| RELS.fbr.1 | fbr | Хэсгүүдийг дотор давхрааны<br>эс дамжуулж нэвтрүүлнэ. | 26 / 23 | The lining cells carry the particles through (through the cell, never between cells or through a gap) | F-215 | G-034 | PROV |
| RELS.fbr.2 | fbr | Энд цөөн нь үлдэв.<br>Тэмдэглэсэн хэсэгт олон нь. | 18 / 27 | Here few stayed. At the marked patch, many | F-072, F-246 | - | PROV |
| RELS.fbr.3 | fbr | Холестерин ханан дээр биш,<br>ханан дотор хуримтлагдана. | 26 / 26 | Cholesterol gathers not on the wall but inside it | F-070, F-071 | G-064, G-030 | PROV |
| RELS.note.1 | note | Туулайд хэмжсэн ялгаа. | 22 | Strip note with the two counts: a difference measured in rabbits (the counts themselves are illustration numbers: TWIN.fig.1) | F-246 | - | PROV |
| RND2.cap.1 | cap | Өөрчилж болох хүчин зүйлийг<br>самбараас аваарай. | 27 / 18 | Take the factors that can be changed off the board (the four cause tokens; age and heredity are locked) | F-219, F-131 | G-204, G-106 | PROV |
| RND2.fbr.6 | fbr | Энэ хүчин зүйл багаслаа:<br>эрсдэл буурна. | 24 / 14 | This factor has been reduced: the risk falls (changed, treated or kept under control by people, families and doctors; never "cured") | F-219, F-231 | G-106 | PROV |
| RND2.fbr.5 | fbr | Насыг хэн ч өөрчилж<br>чадахгүй. | 19 / 9 | No one can change age (RISK.fbw.4 re-broken); for the locked age token. The locked heredity token: TWIN.fbr.3 | F-132 | G-123 | PROV |
| RND2.fbr.1 | fbr | Хүчин зүйл цөөрөхөд хананд<br>бага холестерин үлдэнэ. | 26 / 23 | With fewer factors, less cholesterol stays in the wall (the link between the board and the supply of the white-cell job) | F-218, F-072 | G-106, G-064 | PROV |
| RND2.cap.2 | cap | Цагаан эсийн ажлыг дахин<br>хийж үзээрэй. | 24 / 13 | Do the white cell's job again | F-238 | G-006 | PROV |
| RND2.note.1 | note | Одоо бага холестерин ирнэ. | 26 | Strip note of a low-supply round: now little cholesterol arrives | F-238 | G-064 | PROV |
| RND2.note.2 | note | 2-р удаа: эхнээс нь дахин. | 26 | Strip note of round 2: the second time, again from the start (the model is run AGAIN from the beginning with a lower load; it is not the first artery being healed) | F-236, F-097(label) | - | PROV |
| RND2.fbr.2 | fbr | Бага ирэхэд эс зөөж амжина:<br>дүүрэхгүй, хөдөлгөөнтэй. | 27 / 24 | When less arrives the cell keeps up: it does not fill and stays mobile | F-238, F-243 | - | PROV |
| RND2.cap.3 | cap | Эс одоо ханаас гарч чадна:<br>гаргаад үзээрэй. | 26 / 16 | The cell can now leave the wall: take it out (seen in mice: V.note.4 stands) | F-238 | G-030 | PROV |
| RND2.fbr.3 | fbr | Эрсдэл багассан ч тэг биш:<br>товруу удаан өснө. | 26 / 18 | The risk is lower but not zero: the plaque grows slowly. REQUIRED with the round-2 section at 65 (never an artery without a deposit); TWIN.fig.1 under the two sections | F-097(label), F-232, F-236 | G-067 | PROV |
| RND2.fbr.4 | fbr | Үүссэн товрууг зуршил<br>арилгахгүй: удаашруулна. | 21 / 24 | A habit does not remove a plaque that has formed: it slows it. REQUIRED once in H9 (against "healthy habits cure a plaque") | F-236, F-134 | G-067 | PROV |

### 47.5 Rows reused as they are (no new row)

- H5: V.note.4 (from the rolling to the end), NOTE.note.15 with «Бодит хурд» while the cell rolls, NOTE.note.17 with
  «Товчилсон» from the take on, NOTE.note.5 and NOTE.note.14 (V.note.20 only if a red cell is drawn), NOTE.note.7,
  STEPV.plate.3. STEPV.exp.3 is narration and worksheet (longer than 28).
- H6: NOTE.note.12 and V.note.19 (required at the 45 and 65 stops), NOTE.note.7, STRIP.fld.time.1, .6, .9, .4 by the
  rule of the twin strip, STEPV.plate.4. STEPV.exp.4a, .4b and KEY.ath.1 are narration and worksheet.
- H7: NOTE.note.33 (standing), S3-01.btn.1, V5-91.pan.1 «Бүрхүүл ирмэгээрээ хагарлаа.» (28), NOTE.note.19 with
  «Загвар» during the tear, NOTE.note.30, NOTE.note.6, NOTE.note.26 / NOTE.note.21 with the computed replay value,
  STEPV.note.5, ROOM.call.1 and ROOM.call.2 (the legend whenever the copy's overlay is on), HAND.note.1, HAND.fbr.5 /
  HAND.fbr.1 by state, HAND.cap.6 line 1 on a route without H1, V.note.16 (after PLAT.fbr.9), V.note.12 and V.note.14
  at L1 / L2, NOTE.note.34 with an inset of the receiving vessels, STEPV.plate.5, V.calm.2 on a Calm panel. After H7
  the call: RESC.cap.12 in H8, or RESC.fbr.5 / .6 on a route without H8.
- H3 / H4 / H9: RISK.card.1, .3, .4, .5 (the four cause tokens; card 5 always with its gloss), RISK.card.9, .10 (locked),
  TWIN.fbr.3, TWIN.fig.1, NOTE.note.5, NOTE.note.14, WCEL rows for the second white-cell round, RISK.note.1.

### 47.6 Rulings for the build (binding; the review gives the reasons and the numbers)

1. H5: the cell is the SAME in both rounds; only the supply differs and it is set before the round. Round 1 fills for
   every player, a low-supply round never fills for any player (two audit inequalities, review 1.3). No points, no
   counter, no reward or fail cue. The lining closes behind the cell. WCEL.fbr.7 is the last line.
2. H6: the caliper shows the model's value in millimetres, computed; no per cent, no flow meter, no «эрүүл». "As before"
   needs a number the student has seen. The wipe changes nothing and never scrapes; TIME.fbr.5 and .6 follow it.
3. H7: platelets hold only on the tear patch; the growth after the third needs no hand; the tear is never caused by
   the hand and never played in the hand. Every sentence of the callback has the clot, the blockage or the body's
   repair as its subject. The embolus picture is an earlier moment with blood still passing the clot.
4. One new term per prompt: WCEL.fbr.6, TIME.fbr.2, TIME.pan.1, PLAT.cap.1, PLAT.fbr.4, PLAT.fbr.9, PLAT.fbr.12,
   RELS.cap.1 each stand alone.
5. Feedback is not reward: one tick of fixed strength and the neutral tone for every hand act of H5 to H7; nothing
   that rises with a count; nothing at FULL or at the shut.

### 47.7 Counts, readers, regeneration

Rows: 805 live + 69 new = 874 live + 22 retired; no existing row changed; OVER 0. New: 47.1 13 rows, 47.2 16 rows, 47.3
18 rows, 47.4 22 rows (EFRT 5, RELS 6, RND2 11). Lines of exactly 28: WCEL.cap.3 line 2, WCEL.fbr.4 line 1,
RELS.cap.1 both lines. Biology teacher's read: every row; in particular «хоёр эсийн завсраар» (WCEL.cap.2),
«залгиулаарай» (WCEL.cap.3), «хөдлөх нь багасаж» (WCEL.fbr.4), «ирэх хэмжээ» (WCEL.fbr.7), «эсийн өсгөвөр»
(WCEL.note.1), «дотор өргөн» and «хэмжигч» (TIME.cap.2, TIME.h1.1; GLOSSARY G-212, G-213), «товойжээ» (TIME.fbr.1),
«арчиж ч, угааж ч» (TIME.fbr.6), «биеийн шарх битүүлэх арга» (PLAT.fbr.5), «хавчсан үеийнх шиг» (PLAT.fbr.6),
«удвал» (PLAT.fbr.8), «өргөслөө» (EFRT.fbr.1), «цөөрөхөд» (RND2.fbr.1). Physician's read: WCEL.fbr.3, .4, .7;
TIME.fbr.1, .6, .7; PLAT.fbr.2, .5, .8 to .11; EFRT.fbr.2; RND2.fbr.3, .4. The main session adds the groups `WCEL`,
`TIME`, `PLAT`, `EFRT`, `RELS`, `RND2` to the u02 pack and regenerates (not run by this agent).

## 48. Twenty-fifth pass, 2026-12-13: the owner's first try - the ride task, H7 threads, H4, the habits from 15 (D-063, T-013)

Inputs: D-063; FACTS F-246 (D-063 clause) and the new rows F-248 to F-251. Rulings, constants and the order of the lines:
`docs/reviews/bio-2026-12-13-owner-try-1.md`. Written BEFORE the lesson-designer's V6 design was reviewed: the
designer may re-order, drop or ask for other wording; any new wording comes back to bio.

STATUS: every row `PROV` (the biology teacher's read is pending, D-025 item 6); every Mongolian line is an AI agent's
draft. Budget as section 47: at most 28 characters per line, at most 2 lines; a strip note one line of at most 28;
counted by hand (code points, spaces and punctuation). `audit:text-fits` is binding. New groups for the u02 pack:
`RIDE`, `FIBR`, `CLOT`, `HABT`, `HB15` (never the main pack); three rows added to `RELS`. A second pass the same day
answered the committed design V6 b399b91 (rows marked "V6 BQ-..." in their gloss).

### 48.1 Ride 1 - look, point, log (group `RIDE`)

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| RIDE.pan.2 | pan | Цус хаана хамгийн хурдан<br>урсдаг вэ? | 24 / 10 | PREDICTION before «Явах»: where does the blood flow fastest? (S1-08.pan.1 re-cut for 28). Answers: the final rows S1-08.ans.1 «Хананы дэргэд», .2 «Судасны голд» (key), .3 «Хаа сайгүй адилхан». No "wrong"; answered on arrival for everyone | F-049 | G-051 | PROV |
| RIDE.pan.1 | pan | Аялалд аль нь хамгийн цөөн<br>таарах вэ? | 26 / 10 | RESERVE prediction (only if the designer prefers counts): which will you meet least on the ride? Answers S1-02.ans.1-3; key «Цагаан эс»; answer RIDE.fbr.3 | F-015 | G-005 | PROV |
| RIDE.cap.1 | cap | Аялалд эдгээрийг олж,<br>заагаарай. | 21 / 10 | On the ride find these and point at them (the log board: S1-02.ans.1 «Улаан эс», S1-02.ans.3 «Ялтас (тромбоцит)» - the bracket's first use on the hands route, S1-02.ans.2 «Цагаан эс», RIDE.ans.1; optional RIDE.ans.2) | F-249 | - | PROV |
| RIDE.ans.1 | ans | Чамаас түрүүлэх эс | 18 | RETIRED 2026-12-13 (V6 b399b91, UI-150; never copied, not counted): nothing "ahead" can be ticked at the still arrival; the speed item is watched (RIDE.cap.3). Was: log item, a cell that gets ahead of you | F-049, F-208 | - | retired |
| RIDE.ans.2 | ans | Дотор давхраа | 13 | OPTIONAL log item: the inner layer (the lining below the pod). First use on the route if shown here | F-035, F-032 | G-033 | PROV |
| RIDE.cap.2 | cap | Чамаас түрүүлж буй эсийг<br>заагаарай. | 24 / 10 | RETIRED 2026-12-13 (main-session comfort decision, UI-150: no world target while the ride moves; never copied, not counted). Replaced by RIDE.cap.3 (watch). Was: point at a cell that is getting ahead of you | F-208 | - | retired |
| RIDE.cap.3 | cap | Чамаас түрүүлж буй эсийг<br>ажиглаарай. | 24 / 11 | Watch a cell that is getting ahead of you (it is farther from the wall). During the motion, ONLY after RIDE.fbr.6; no target, no pick; answered on arrival (RIDE.fbr.9). Not shown with `ride=fade` (V6 BQ-A2) | F-208, F-049 | - | PROV |
| RIDE.go.1 | cap | Одоо явж, шалгаарай. | 20 | Now go and check. After the arrow token is in a slot of the flow card, before «Явах» (V6 BQ-A2) | F-249 | - | PROV |
| RIDE.h1.0 | h1 | Сумыг аваад нэг нүхэнд<br>тавиарай. | 22 / 9 | Hint at the flow card: take the arrow and put it in one slot (V6 A1) | - | - | PROV |
| RIDE.h1.1 | h1 | Жижиг, гөлгөр дискийг<br>хайгаарай. | 21 / 10 | Hint for the platelet item: look for a small, smooth disc (a resting platelet; never "cell") | F-017, F-158 | - | PROV |
| RIDE.fbr.6 | fbr | Хана хөдлөхгүй: чи цустай<br>хамт урсаж байна. | 25 / 17 | REQUIRED before or with any speed line: the wall does not move; you flow with the blood (the sliding lining is the fastest thing in view and would otherwise teach "fast at the wall") | F-208, F-049 | G-030 | PROV |
| RIDE.fbr.7 | fbr | Хананаас холдох тусам<br>цус хурдан урсана. | 21 / 18 | The farther from the wall, the faster the blood flows. After the student points at a cell getting ahead | F-049, F-208 | G-054 | PROV |
| RIDE.fbr.1 | fbr | Улаан эс хамгийн олон:<br>хүнхэр диск, бөөмгүй. | 22 / 21 | Arrival page: red cells are by far the most; a dented disc without a nucleus | F-015, F-001 | G-005, G-008, G-009 | PROV |
| RIDE.fbr.2 | fbr | Ялтас улаан эсээс жижиг,<br>20 улаан эс тутамд 1 орчим. | 24 / 27 | Arrival page: a platelet is smaller than a red cell; about 1 for every 20 red cells (real blood; 1 per 15 drawn is inside the normal range) | F-017, F-015 | G-007, G-005 | PROV |
| RIDE.fbr.3 | fbr | Цагаан эс ховор: 700 орчим<br>улаан эс тутамд 1. | 26 / 18 | Arrival page: white cells are rare: 1 for about every 700 red cells (S1-04.fbr.1 line 1 re-cut) | F-015 | G-006 | PROV |
| RIDE.fbr.4 | fbr | Урсахдаа улаан эстэй<br>ойролцоо хэмжээтэй. | 20 / 19 | OPTIONAL with option B: while flowing it is about the size of a red cell (corrects the "giant" picture of slides) | F-020 | G-005 | PROV |
| RIDE.fbr.5 | fbr | Энд цагаан эс тааралдсангүй:<br>тэд ховор. | 28 / 10 | OPTION A only (no white cell drawn): no white cell was met here: they are rare. Then RIDE.fbr.3. "Not met" is the right log answer | F-015, F-148 | G-006 | PROV |
| RIDE.fbr.8 | fbr | Дотор давхраа: нэг эгнээ<br>хавтгай эс, урсгал дагуу. | 24 / 25 | OPTIONAL: the inner layer: one row of flat cells, along the flow (straight segment) | F-035, F-032 | G-033, G-034 | PROV |
| RIDE.fbr.9 | fbr | Цус судасны голд хурдан,<br>хананы дэргэд удаан урсдаг. | 24 / 27 | Answer to RIDE.pan.2 on arrival, under the student's highlighted card (S1-08.fbr.1 lines 2-3; G-054's wording) | F-049 | G-054 | PROV |
| RIDE.fbr.10 | fbr | Зүрх бодит хурдаар цохилно;<br>энд {F} орчим дахин удаан. | 27 / 28 with «2 200» | The designer's heartbeat-lamp log line with «орчим» added (F-151: every sentence that states the factor says «орчим»): the heart beats at real speed; here (time is) about F times slower. {F} = the ride's K, computed. The lamp is an instrument; nothing in the world pulses | F-151(label), F-152, F-208 | G-045 | PROV |
| RIDE.note.1 | note | Цагаан эсийг нэмж зурсан. | 25 | OPTION B: a white cell was added (one cell for the search; 1 per 240 drawn against about 1 per 700 in life). Stands from the moment it is in view to the arrival page | F-015, F-148 | G-006 | PROV |

### 48.2 H7 - threads by hand (group `FIBR`) and H4 (one `RELS` row)

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| FIBR.cap.1 | cap | Фибрин: цусны уургаас үүсэх<br>нарийн утаслаг. | 27 / 15 | NEW TERM «фибрин» (alone; a textbook word, Bio IX pp. 62-63). Fibrin: a fine thread formed from a protein of the blood. After PLAT.fbr.2 | F-106, F-109 | G-089 | PROV |
| FIBR.cap.2 | cap | Ялтас хооронд утаслаг<br>татаарай. | 21 / 9 | Draw threads between the platelets (anchor to anchor on the clot; FIBR.note.1 stands) | F-106, F-248 | G-007, G-089 | PROV |
| FIBR.h1.1 | h1 | Нэг ялтсаас нөгөө рүү<br>гараа чирээрэй. | 21 / 15 | Hint: drag your hand from one platelet to another | - | G-007 | PROV |
| FIBR.fbr.1 | fbr | Утаслаг тор үүсч байна. | 23 | A net of threads is forming. After the first thread | F-106, F-109 | G-090 | PROV |
| FIBR.fbr.2 | fbr | Тор урсгалаар ирсэн улаан<br>эсийг барьж авлаа. | 25 / 18 | The net has caught red cells that the flow brought (caught, never "stuck": «наалдах» is not used for red cells) | F-106, F-107, F-100 | G-090, G-005 | PROV |
| FIBR.fbr.3 | fbr | Тор ба улаан эс нэмэгдэх<br>тусам дотор өргөн багасна. | 24 / 26 | The more net and red cells, the smaller the inner width. After stage 2. CHANGED 2026-12-14 (build read D-5; was «...тусам судас нарийсна.»: "the artery narrows" can be read as the wall squeezing, the same fix as CLOT.fbr.1, V6 BQ-C2) | F-107, F-154 | G-090, G-213 | PROV |
| FIBR.fbr.4 | fbr | Утаслаг ялтсуудын дээр<br>үүснэ. | 22 / 6 | Threads form on the platelets. Once, when a drag starts or ends on whole lining, the unbroken cap or mid-stream (no thread forms; no "wrong" cue) | F-248, F-106 | G-089, G-007 | PROV |
| FIBR.note.1 | note | Биед утаслаг өөрөө үүснэ. | 25 | Strip note while the hand draws threads: in the body the threads form by themselves (the hand marks where; it is not a force) | F-248, F-106 | G-089 | PROV |
| FIBR.note.2 | note | Нэг утаслаг олныг төлөөлнө. | 27 | Strip note in turn: one thread stands for many (six by hand is an illustration number). NOTE.note.6 with its computed KF takes the other turns | F-109 | G-089 | PROV |
| FIBR.note.3 | note | Өсөлтийн хурдыг бид зурсан. | 27 | NEW 2026-12-14 (build read D-1): we drew how fast it grows. The model-time note of H7+ with «Загвар» from the plug to PLAT.fbr.4, in place of NOTE.note.21, which names «бүлэн» before its term page. No term in it | F-105, F-154, F-250 | - | PROV |
| RELS.note.2 | note | Цусанд тэд үргэлж байдаг. | 25 | H4 strip note while the dots are on the tray or the glove: they are always in the blood (a normal part of blood; the hand is a researcher's release, not a poison) | F-070, F-071 | - | PROV |
| RELS.note.3 | note | Цэгийн тоо нь жишээ. | 20 | NEW 2026-12-14 (build read D-4): the number of dots is an example (the fixed counts 2 / 1 / 1 and 5 / 1 / 4 are authored; the direction is RELS.note.1's). With RELS.fbr.1, while the dots' fates stand; the one-line form of TWIN.fig.1 for the strip | F-246, F-250 | - | PROV |
| RELS.cap.3 | cap | Хаана олон нь үлдэх вэ?<br>Заагаад дараарай. | 23 / 17 | The guess (unscored, no answer cue): where will many of them stay? Point and press. AFTER RELS.cap.1 (the term it refers to), before RELS.cap.2 (V6 BQ-B1). «үлдэх» = stay: the lesson is holding (F-246 D-063 clause) | F-246, F-072 | - | PROV |
| RELS.h1.1 | h1 | Суллагчийг аваад цагираг<br>руу заагаарай. | 24 / 14 | Hint: take the releaser and point at the ring (the puff goes INTO THE BLOOD above the place; «суллагч» = the tool, teacher's read) | F-215 | - | PROV |
| CLOT.fbr.1 | fbr | Ялтсууд хагарлыг бүрхэж,<br>дотор өргөн багаслаа. | 24 / 21 | After the first measurement in H7+ (C1): the platelets covered the crack, and the inner width became smaller (read-out about «0,6» after H6's «0,8»). Bio's fix of the draft «...судас нарийслаа» (could read as the wall squeezing) (V6 BQ-C2) | F-101, F-107 | G-007, G-213 | PROV |
| CLOT.fbr.4 | fbr | Дотор өргөн үлдсэнгүй. | 22 | At the shut (C6), the caliper's marks meeting, NO digits: no inner width is left (F-244: a total blockage is not stated as "0 mm") (V6 BQ-C2) | F-244, F-107 | G-213 | PROV |

### 48.3 H9 / HT - the habits from 15 (group `HB15`)

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| HB15.fbr.1 | fbr | Тамхи татахгүй, утаанаас нь<br>хол байвал эрсдэл буурна. | 27 / 25 | No tobacco and staying away from its smoke lowers the risk (HAB.card.2; replaces HAB.fbr.h3 on the hands route) | F-221, F-231, F-232, F-193 | G-107, G-106 | PROV |
| HB15.fbr.2 | fbr | Дунджаар өдөрт нэг цаг орчим<br>хөдөлбөл эрсдэл буурна. | 28 / 23 | Moving about an hour a day on average lowers the risk («дунджаар», «орчим» required; HAB.card.1; replaces HAB.fbr.h1) | F-222, F-231, F-193 | G-106 | PROV |
| HB15.fbr.3 | fbr | Жимс, ногоо илүү, давс бага<br>идвэл эрсдэл буурна. | 27 / 20 | Eating more fruit and vegetables and little salt lowers the risk (HAB.card.3; replaces HAB.fbr.h4). No food, dish or family named | F-193, F-133, F-231 | G-116, G-106 | PROV |
| HB15.fbr.4 | fbr | Даралт ихсэхийг мэдэрдэггүй:<br>хэмжүүлж л мэднэ. | 28 / 16 | High blood pressure is not felt: you only know it by having it measured (HAB.card.4, first line) | F-239 | G-109 | PROV |
| HB15.fbr.6 | fbr | Гэр бүлдээ хэлээрэй: том хүн<br>даралтаа хэмжүүлж болно. | 28 / 24 | Tell your family: adults can have their blood pressure measured (HAB.card.4, second line; replaces HAB.fbr.h5 on the hands route) | F-239, F-193 | G-109 | PROV |
| HB15.fbr.5 | fbr | Зуршил бүр эрсдэл бууруулна. | 28 | Each habit lowers the risk. ONLY after a choice of HAB.card.1-3 (not after HAB.card.4) | F-232 | G-106 | PROV |
| HB15.note.1 | note | Том хүмүүсийн судалгаанаас. | 27 | Strip note with HB15.fbr.1-3: from studies of adults | F-231, F-232 | - | PROV |
| HB15.pan.1 | pan | Эрсдэл бууруулах нэг зуршил<br>сонгоорой. | 27 / 10 | Choose one habit that lowers the risk. Optional; the "next" is always visible. CHANGED 2026-12-14 (build read D-6; was HAB.pan.1 re-broken, «Зүрхээ хамгаалах ...»: "protects" reads as a certainty, F-251 "lowers the risk") | F-193, F-232 | G-106 | PROV |
| HB15.fbr.7 | fbr | Эрсдэл бууруулах зуршил<br>одооноос эхэлдэг. | 23 / 17 | Habits that lower the risk start now. The closing line after every choice. CHANGED 2026-12-14 (build read D-6; was «Зүрхээ хамгаалах зуршил ...») | F-077, F-134, F-232 | G-106 | PROV |
| HB15.fbr.8 | fbr | Давс бага, хөдөлгөөн их.<br>Даралтыг хэмжиж л мэднэ. | 24 / 24 | Back of the bench token «Цусны даралт ихсэх» (V6 Part C): little salt, much movement. Blood pressure is known only by measuring (replaces the designer's adult-addressed «Томчууд ... шалгуулаарай») | F-239, F-133 | G-109 | PROV |
| HB15.fbr.9 | fbr | Гэр бүлдээ хэлээрэй: томчууд<br>холестеринээ шалгуулна. | 28 / 23 | Back of the token «Цусан дахь холестерин ихсэх»: tell your family: adults have their cholesterol checked (the student's own act is sharing, HAB.card.4; no claim that food lowers it - no row) | F-193, F-134 | G-064 | PROV |
| HB15.fbr.10 | fbr | Өдөр бүр хөдлөх нь эрүүл<br>мэндэд тустай. | 24 / 14 | Back of the token «Илүүдэл жин» (V6 BQ-D2, in place of the designer's HABT.fbr.8; the move pictogram only, the neutral "turned" mark, never "reduced"): moving every day is good for health. NO weight word, no body, no food advice to 13-15-year-olds on weight (G-206; body-image risk at this age) | F-222 | - | PROV |
| HB15.fbr.11 | fbr | Эмчилж, хяналтад байлгаж<br>болно. | 24 / 6 | Back of the token «Чихрийн шижин (...)»: it can be treated and kept under control (RISK.fbr.2 without «Зөв.»). NOT "moving also helps" (a classmate may have type 1, which nobody can prevent; F-220) | F-220 | G-111 | PROV |
| HB15.fbr.12 | fbr | Архи хэрэглэж эхлэхгүй<br>байгаарай. | 22 / 10 | Do not start drinking. V6 b399b91 keeps alcohol OFF the hands board (accepted, BQ-D3): this line is for the teacher guide and the worksheet, and for a tenth token only if one is ever added. Never in the twin count | F-252, F-130 | G-117 | PROV |
| HABT.cap.1 | cap | Ихэнх хүчин зүйлийн ард<br>бууруулах арга бий. | 23 / 19 | H9 D1: behind most factors there is a way to lower them (a habit, or help from families and doctors). Bio's fix of the draft «...түүнийг бууруулах зуршил бий» (every factor, a habit: false for 3, 4, 5, age, heredity) (V6 BQ-D4) | F-219, F-232, F-251 | - | PROV |
| HB15.card.1 | card | Юу ч өөрчлөөгүй | 15 | Label on twin A's board (the same nine tokens B's board began with): nothing changed. In place of a cover; A never reads as "the bad twin" - same body, face, colours (V6 BQ-D1). Fallback: the cover «Загварын ачаалал» | F-251, F-232 | - | PROV |

### 48.4 Rows reused as they are (no new row)

- Ride: V.ride.cap.1, V.cap.1, V.note.5, V.note.9, NOTE.note.2 (only with a strengthened colour), NOTE.note.9 (only if
  platelets are tinted), NOTE.note.23, NOTE.note.24, NOTE.note.25, V3-03.cap.1, S1-07.btn.1, S1-02.ans.1-3, S1-08.ans.1-3.
- H7: section 47.3 in the order of the review 2.2 (PLAT.fbr.3 moves after the last hand stage); NOTE.note.33, NOTE.note.6
  (KF computed), NOTE.note.21 with «Загвар», NOTE.note.30, STEPV.note.5.
- H4: RELS.cap.1-2, RELS.fbr.1-3, RELS.note.1, NOTE.note.5, NOTE.note.14, NOTE.note.12, TWIN.fig.1.
- Habits: HAB.card.1-4, RISK.card.1, .3, .4, .5 (with its gloss), .9, .10, RND2.fbr.5, TWIN.fbr.1, .3, .6, TWIN.note.5,
  TWIN.pan.2, TWIN.tmpl.1, TWIN.note.2, .4, .6, TWIN.fig.1, RND2.fbr.3, .4, RISK.note.1, EFRT.note.1 (same-day pictures).

### 48.5 Counts, readers, regeneration

Rows: 874 live + 49 new live = 923 live; 22 + 2 = 24 retired; no row outside section 48 changed. Written: 48.1 21 rows
(RIDE.cap.2 and RIDE.ans.1 retired the same day: UI-150, the speed item is watched), 48.2 14 rows (FIBR 9, RELS 3,
CLOT 2), 48.3 16 rows (HB15 15, HABT 1). Second pass the same day against the committed design V6 b399b91 (review
section "Answers to the V6 open questions"): RIDE.cap.3, RIDE.go.1, RIDE.h1.0, RELS.cap.3, RELS.h1.1, CLOT.fbr.4 are the
designer's DRAFT lines accepted; CLOT.fbr.1 and HABT.cap.1 are bio's fixes of the designer's drafts; HB15.card.1 is
new (twin A's board). The designer's HABT.fbr.8 is NOT approved (BQ-D2: HB15.fbr.10 instead). Token backs in use:
HB15.fbr.1-4, .6, .10, .11, RND2.fbr.6 (token 4), RND2.fbr.5, TWIN.fbr.3; HB15.fbr.8, .9 are reserves; HB15.fbr.12 is for
the teacher guide (alcohol is off the hands board). ID NOTE: the ids of this section stand; the first V6 draft's
RIDE.* / CLOT.* texts were never written here. New groups for the u02 pack: `CLOT`, `HABT` (with `RIDE`, `FIBR`,
`HB15`).
Lines of exactly 28: RIDE.fbr.5 line 1, RIDE.fbr.10 line 2, HB15.fbr.2 line 1, HB15.fbr.4 line 1, HB15.fbr.5, HB15.fbr.6
line 1, HB15.fbr.9 line 1. Teacher's read added by the second pass: «ажиглаарай» (RIDE.cap.3), «нүхэнд» (RIDE.h1.0),
«суллагч» (RELS.h1.1), «Ихэнх ... арга бий» (HABT.cap.1), «Юу ч өөрчлөөгүй» (HB15.card.1).
Biology teacher's read: every row; in particular «Чамаас түрүүлэх эс» (RIDE.ans.1), «Хананаас холдох тусам»
(RIDE.fbr.7), «тааралдсангүй» (RIDE.fbr.5), «эгнээ» (RIDE.fbr.8), «утаслаг татаарай» (FIBR.cap.2), «өөрөө үүснэ»
(FIBR.note.1), «эрсдэл буурна» (HB15.fbr.1-3), «мэдэрдэггүй» (HB15.fbr.4). Physician's read: RIDE.fbr.2, .4, FIBR.cap.1,
FIBR.fbr.2, .4, HB15.fbr.4, .5. The main session adds `RIDE`, `FIBR`, `HB15` to the u02 pack and regenerates.

### 48.6 Build read, 2026-12-14 (`docs/reviews/bio-2026-12-14-owner-try-1-build-read.md`)

Two rows new (FIBR.note.3, RELS.note.3), three rows changed (FIBR.fbr.3, HB15.pan.1, HB15.fbr.7); all PROV, counted by
hand, each line <= 28. Live total 925. The main session regenerates `src/lesson/strings-hands.js` (groups FIBR, RELS,
HB15). Teacher's read added: «Өсөлтийн хурдыг» (FIBR.note.3), «Эрсдэл бууруулах зуршил» (HB15.pan.1, .fbr.7).

## 49. Twenty-sixth pass, 2026-12-14: the teacher's five quiz questions replace W11 (D-064, T-014)

Inputs: D-064; the teacher's slide 11 «МЭДЛЭГЭЭ ШАЛГАЯ», transcribed verbatim in `docs/agent/tasks/T-014-teacher-quiz.md`
(the SOURCE of every question: the teacher wrote them); FACTS F-010, F-070, F-099 to F-101, F-106, F-107, F-113, F-190,
F-191, F-223 (dated clauses of this pass in F-191 and F-223); GLOSSARY G-007, G-068, G-086 (clauses), G-214 (new).
Review, every change from the teacher's text and the worksheet forms: `docs/reviews/bio-2026-12-14-teacher-quiz.md`.

Rows changed IN PLACE in section 45.2 (ids kept, so the build's row list stays): QUIZ.1.a, .b, .c, .wrong; QUIZ.2.q, .a,
.b, .c, .wrong; QUIZ.3.a, .b, .c; QUIZ.4.q, .a, .b, .c, .right, .wrong; QUIZ.5.q, .a, .b, .c, .right, .wrong. New rows:
QUIZ.4.d, QUIZ.5.d (kind `ans`). Glosses only: QUIZ.1.q, QUIZ.3.q. Unchanged: QUIZ.1.right, QUIZ.2.right, QUIZ.3.right,
QUIZ.3.wrong, QUIZ.ttl.tmpl, QUIZ.retry.1, QUIZ.h1.1, QUIZ.score.*. Each row's gloss says what it was.

KEY (the teacher's keys, all kept): 1 b, 2 c, 3 c, 4 d, 5 d. The build key `V4_QUIZ.key` becomes
{ 1: 'b', 2: 'c', 3: 'c', 4: 'd', 5: 'd' }; `.d` plates only on Q4 and Q5.

STATUS: every row `PROV` - the questions are the teacher's, the wording of each row is this agent's; the biology
teacher reads the final rows (in particular «Гадна талд ч, дотор цусан дунд ч», «Зөвхөн цус өтгөрнө», «Үүссэн бүлэнг
тромб гэнэ», «Хананд үлдэж, товруу томорно», «Дээрх гурав бүгд үнэн») and a physician reads QUIZ.4.right, QUIZ.5.b and
QUIZ.5.right. Lengths counted by hand (code points). Every plate is ONE line (longest 32: QUIZ.1.c, QUIZ.3.c); stems of
Q4, Q5 one line (30, 35); feedback <= 2 lines, longest line 38 (QUIZ.2.wrong). Rows: 925 live + 2 new = 927 live. The
main session regenerates `src/lesson/strings-u02.js` (group QUIZ is in the u02 pack already).

