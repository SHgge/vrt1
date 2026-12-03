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
now 169 rows). What changed is listed in section 25 at the end.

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
  fields, `NOTE` strip notes, `LIFE` the life-message pages, `LOG` the log and the "what we simplified" pages, `TAG`
  reserve gauge tags.
- Kind codes: `ttl` title, `pan` line(s) of a full panel, `cap` caption of a task step, `btn` button or target label,
  `ans` answer, `fbr` feedback after the right choice or after the test, `fbw` feedback after a wrong choice (what to
  look for), `h1` hint 1 (hints 2 and 3 are an outline and a sound: no text, UI-86), `fld` label-strip field, `note`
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
  Ages of the invented patient (15, 37 years later, 52; 50 for the other person of S5-02) are design values inside the
  stage ages of F-159 (Simplification 25); they cite F-159.
- St: `final` = final-pending-human; `PROV` = PROVISIONAL-human, because a word of a provisional glossary row (named
  in the G column with an asterisk) is used. Every row of both kinds still needs the human read.

Placeholders (Latin letters in braces are never shown; the build replaces them)

| Placeholder | Filled from | Example used for the counts |
|---|---|---|
| `{EMERGENCY_NUMBER}` | the ONE string of FACTS F-138 / GLOSSARY G-152 | `103` (3 characters; `112` must fit the same layouts) |
| `{N}` | thinning constant of the simulation (F-148), rounded as S1 part G.6 says | `290` |
| `{F}` | slow-motion factor of the simulation (F-151) | `5 000` |
| `{BEAT}` | minutes one heartbeat lasts at `{F}` (F-152) | `71` |
| `{K}`, `{KF}` | enlargement of the cholesterol particles / of the fibrin threads actually drawn | `100`, `10` |
| `{MAG}` | magnification of the view | `20 000` |
| `{MO}` | months of the patient's life that pass in one second of the running age-dial step (F-153 formula; SCENES I.7 B: one label "1 second = 20 months" for all runs) | `20` |
| `{Y}` | the same in whole years; used (template STRIP.fld.time.10) only when whole years are within about 5 % of the computed value (QA 3.3: 1.7 years shown as «2» would be 18 % too high) | `2` |
| `{R}` | replay factor of the clot, computed from the authored animation lengths (F-154 formula), two significant figures | `47` |
| `{FIT}`, `{n1}` to `{n3}` | random three-digit numbers of the fit check: `{FIT}` on the test line, `{n1}` to `{n3}` on the three number cards (one of them equals `{FIT}`) | `482` |
| `{P}` | the label of the option the student chose, in the shared template PRED.tmpl.1 | - |
| `{SEEN}` | the "you saw" line of a prediction, in the shared template PRED.tmpl.2 | - |
| `{P0}`, `{P1}`, `{P1x}`, `{P2}`, `{P2x}`, `{P3}`, `{P3b}`, `{P4a}`, `{P4b}` | the label of the option chosen in that prediction (P5 is retired: S5-03 is a question with a key since SCENES' third revision) | - |
| `{GAP}` | the gap of a recap sentence (drawn as a line; filled with the chosen word) | - |
| `{LOG_CODE}` | six digits in two groups of three | `123 456` |
| `{ROUTE}`, `{PAUSE}`, `{LAST}`, `{STOP}`, `{DONE}`, `{CALM}`, `{MIN}`, `{LENS}` | presets and counters of the teacher page | - |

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
bar, as GLOSSARY section 2 says. UI-37 does not list «×» at all and allows «=» only after `audit:font-glyphs`. If
either is refused, the fallbacks are in the rows `STRIP.fld.mag` and `STRIP.fld.scale` (words only).

R-5 Numbers. Digits; thousands with a non-breaking space («20 000», «5 000»; «1000» without a space, as on a
microscope); no decimal on screen anywhere in this file; ranges with a hyphen («10-40 см»). No guideline minute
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

---

## 1. Shell page and launch panel

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| SH.ttl.1 | ttl | Судасны дотор | 13 | Inside the vessel (lesson title) | - | G-021 | final |
| SH.sys.1 | sys | Туршилтын хувилбар | 18 | Trial version (shell only; removed before release) | - | G-141 | final |
| SH.btn.1 | btn | Эхлэх | 5 | Start | - | G-147* | PROV |
| SH.sys.2 | sys | Бэлэн боллоо | 12 | Ready | - | - | final |
| SH.sys.3 | sys | Ачаалж байна | 12 | Loading | - | - | final |
| SH.sys.4 | sys | Ачаалж чадсангүй. Хуудсыг дахин ачаална уу. | 43 | Could not load. Reload the page. | - | - | final |
| SH.btn.2 | btn | Виртуал орчинд орох | 19 | Enter the virtual environment (page button) | - | G-148* | PROV |
| SH.btn.3 | btn | Гарах | 5 | Exit | - | G-147* | PROV |
| SH.sys.5 | sys | Энэ хөтөч виртуал орчныг дэмжихгүй байна | 40 | This browser does not support the virtual environment | - | G-148* | PROV |
| SH.sys.6 | sys | Эхлүүлж чадсангүй. Багшдаа хэлээрэй. | 36 | Could not start. Tell your teacher. (UI-105) | - | - | final |
| LA.pan.1 | pan | Үргэлжлүүлэх үү, шинэ сурагч уу? | 32 | Continue, or a new student? (UI-98; neither pre-selected) | - | G-147*, G-160* | PROV |
| LA.btn.1 | btn | Үргэлжлүүлэх | 12 | Continue (where you were). With LA.btn.2 the pair is 23, one over the 22 of a button row (C.2a budget 3): the two are set as two rows of the LIST layout (24 each), which UI-98's "neither pre-selected" also suits - UI owner to confirm | - | G-147* | PROV |
| LA.btn.2 | btn | Шинэ сурагч | 11 | New student (list row, see LA.btn.1) | - | G-160* | PROV |
| LA.pan.2 | pan | Өмнөх тэмдэглэл устана. Итгэлтэй байна уу? | 42 | The earlier log will be erased. Are you sure? | - | G-158* | PROV |
| LA.btn.3 | btn | Тийм | 4 | Yes | - | - | final |
| LA.btn.4 | btn | Үгүй | 4 | No | - | - | final |
| LA.tmpl.1 | tmpl | Тохиргоо: {ROUTE}, амралт {PAUSE} секунд | 26 + value | Presets in force: route, pause length (review LD-18). Route names: «бүтэн» full, «богино» short, «үзүүлэх» demo | - | G-145* | PROV |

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

## 3. Calm view, system panels, time limits

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| CALM.ttl.1 | ttl | Тайван горим | 12 | Calm view | - | G-157* | PROV |
| CALM.pan.1 | pan | Энд юу ч хөдлөхгүй. Тайван амьсгалаарай.<br>Бэлэн болмогцоо үргэлжлүүлээрэй. | 40 / 32 | Nothing moves here. Breathe calmly. Continue when you are ready. (Two lines since the second pass, so that the calm panel holds CALM.pan.3 after the blockage: title + at most 4 BODY lines + the button row, the explain layout with its spare line, C.2a. The way out is the aimed «Үргэлжлүүлэх» NAV.btn.3, UI-21) | - | - | final |
| CALM.pan.2 | pan | Засрахгүй бол шилээ авч, багшдаа хэлээрэй. | 42 | If it does not get better, take the headset off and tell your teacher. Added after 60 s in the calm view (UI-24); it REPLACES line 2 of CALM.pan.1, so the panel never grows past 4 lines | - | G-161* | PROV |
| CALM.btn.1 | btn | Зургаар | 7 | As a diagram (second button of the calm panel, Scene 3 only; UI-24). Shortened from «Зургаар үзэх» so that the pair with NAV.btn.3 «Үргэлжлүүлэх» is 19 of the 22 a button row holds; the system layout allows ONE button (C.2a), so the UI owner must allow this second one (QA 5b) | - | - | final |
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
| MENU.menu.4 | menu | Бэлтгэл | 7 | Scene 0: Preparation | - | - | final |
| MENU.menu.5 | menu | Цусны урсгал | 12 | Scene 1: Blood flow. (Second pass: "healthy" removed - we are inside Dorj's artery, which carries early deposits, F-077; QA finding 8) | - | G-051 | final |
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
| TCH.tmpl.1 | tch | Хувилбар: {ROUTE} | 10 + value | Route: full / short / demo («бүтэн», «богино», «үзүүлэх») | - | - | final |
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
change and on the log pages. Sums per view (example values; worst case in brackets): Scene 0 last mark 7 + 12 + 7 + 1 =
27; Scene 1 slow motion 7 + 12 + 12 + 5 = 36 (F = 10 000 and N = 1 100: 7 + 12 + 13 + 7 = 39 - three over; the UI owner
must then drop the spaces around «=» or narrow the icons, or the build must keep N below 1 000); Scene 2 run
7 + 12 + 15 + 1 = 35; Scene 3 replay 7 + 12 + 10 + 5 = 34 (R = 140: 35); muscle clock 7 + 12 + 11 + 5 = 35; Scene 4
model 4 + 10 + 9 + 1 = 24.

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| STRIP.fld.mag | fld | {MAG}× | 7 | Magnification value behind the lens icon: «20 000×» (also «1×», «10×», «100×», «1000×»). If the glyph audit refuses «×»: «{MAG} дахин» (12) | F-143, F-156 | - | final |
| STRIP.fld.scale.1 | fld | 1 м = 50 мкм | 12 | Scale value at 20 000× behind the ruler icon: 1 m here = 50 micrometres. The word «бодит» ("in reality") is in the BIG caption line at the change (S0-06.cap.5) and on the log. Without «=»: «1 м нь 50 мкм» (13) | F-143 | G-128* | PROV |
| STRIP.fld.scale.2 | fld | 1 м = 1 мм | 10 | Scale value at 1000× | F-156 | - | final |
| STRIP.fld.scale.3 | fld | 1 м = 1 см | 10 | Scale value at 100× (Scene 4 model; the map of Scene 2) | F-155, F-156 | - | final |
| STRIP.fld.scale.4 | fld | 1 м = 10 см | 11 | Scale value at 10× | F-156 | - | final |
| STRIP.fld.scale.5 | fld | Бодит хэмжээ | 12 | Life size (1×; the picture of the coronary arteries in Scene 4) | F-155 | G-126 | final |
| STRIP.fld.time.1 | fld | Зогссон | 7 | Time value behind the clock icon: stopped | - | - | final |
| STRIP.fld.time.2 | fld | Бодит хурд | 10 | Real speed: the real-speed seconds of S1-01, and the ROLLING white cell of S2-04, where the scene clock runs at 1× (FACTS F-153 as amended; the borrowed rolling speed is labelled by NOTE.note.15 in the note row) | F-040, F-153 | - | final |
| STRIP.fld.time.3 | fld | {F}× удаан | 12 | About F times slower - value only, without «орчим»: every sentence that names the factor says «орчим» (S1-01.cap.3 at the change, NOTE.note.23, LOG.simp.3), which FACTS F-151 as amended requires. With «10 000»: 13. Also the first clock of Scene 3 (capture of the first platelets), with NOTE.note.13 | F-151(label) | G-129* | PROV |
| STRIP.fld.time.4 | fld | Секундэд {MO} сар | 15 | Time-lapse of Scene 2: {MO} months in one second, computed from the authored run lengths (F-153 formula; SCENES I.7 B: one label "1 second = 20 months" for every run). The withdrawn "45 days" may appear nowhere | F-153 | - | final |
| STRIP.fld.time.5 | fld | {R}× хурдан | 10 | Replay of the clot: about R times faster, R computed (47 with the lengths of S1 F.3; never typed). Value only: «орчим» stands in its sentence form NOTE.note.26 and on the log. With R = 140: 11. (First draft «{R} орчим дахин хурдан» was 21, over its own 20, QA 5a) | F-154 | G-130* | PROV |
| STRIP.fld.time.6 | fld | Хурдасгасан | 11 | Sped up: the muscle clock of S3-06, turned by hand, no factor (F-154 clock 3); the hours are named in the captions, the animal-data label is NOTE.note.11 | F-154 | G-130* | PROV |
| STRIP.fld.time.7 | fld | Товчилсон | 9 | Shortened: Scene 4 (the real inflation lasts longer, F-123; never "real time", F-155) and S2-04 from the moment the white cell stops (F-153, with NOTE.note.17) | F-123, F-153 | - | final |
| STRIP.fld.time.8 | fld | Загвар | 6 | During the tear of S3-03: model animation - no factor and no speed claim (F-154); its sentence is NOTE.note.19. (Missing in the first draft, QA check 8) | F-099, F-154 | G-133 | final |
| STRIP.fld.time.9 | fld | Секундэд {Y} жил | 14 | Alternative to STRIP.fld.time.4, used only when whole years are within about 5 % of the computed value (QA 3.3) | F-153 | - | final |
| STRIP.fld.thin.1 | fld | 1/{N} | 5 | Thinning value behind the red-cell icon: 1 of N red cells drawn near you (ruling R-3; F-148). With N = «1 100»: 7 | F-148 | - | final |
| STRIP.fld.thin.2 | fld | — | 1 | No cells in the picture (Scene 0 before cells are drawn): "not applicable" | - | - | final |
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
| NOTE.note.7 | note | Цусны урсгалыг нуусан. | 22 | Blood flow hidden (while a time-lapse or the replay runs) | - | G-051 | final |
| NOTE.note.8 | note | Өөр өсгөлт: эс, ялтас энд дэндүү жижиг. | 39 | X-10, Scene 4 standing note: another magnification: cells and platelets are too small here (a group with platelets is written out, Ruling P point 4; QA 7.2) | F-155 | G-124 | final |
| NOTE.note.9 | note | Өнгийг ялгахад зориулж нэмсэн. | 30 | Colours added to tell things apart (FACTS simplification 5; the label F-025 prescribes) | F-025(label) | - | final |
| NOTE.note.11 | note | Амьтны туршилтаар хэмжсэн; хүнд янз бүр. | 40 | Measured in animal experiments; in people it varies (the muscle clock of S3-06) | F-114 | - | final |
| NOTE.call.1 | call | Зүсэж,<br>өнгө нэмсэн | 6 / 11 | X-09 callout on the cut-away: cut open; colours added (two lines of at most 17, C.2a budget 6) | - | - | final |
| NOTE.call.2 | call | Амьд | 4 | X-11 legend of the heart-muscle diagram: alive (every callout in sentence case, QA 6.3) | F-114 | - | final |
| NOTE.call.3 | call | Үхжсэн | 6 | X-11 legend: dead (necrosis) | F-114 | G-080 | final |
| NOTE.call.4 | call | Аварсан | 7 | X-11 legend (S4-06): saved | F-116 | - | final |
| NOTE.call.5 | call | Сорви | 5 | X-11 legend (S4-06): scar | F-128 | G-081* | PROV |
| NOTE.note.23 | note | Цаг {F} орчим дахин удаан явна. | 33 | Sentence form of the slow-motion value (UI-52 (c)): time runs about F times slower. With «10 000»: 34. Shown in the step in which the factor changes when the caption does not already say it (S1-01 says it in S1-01.cap.3, and its note is the monitor note) | F-151(label) | G-129* | PROV |
| NOTE.note.24 | note | Ойр: {N} улаан эсээс 1-ийг зурсан. | 34 | Sentence form of the thinning value: near you, 1 of N red cells is drawn (ruling R-3). With «1 100»: 36. Note of S1-07 before the hold, and of the first step of Scenes 2 and 3 in which N changes | F-148 | G-131, G-005 | final |
| NOTE.note.25 | note | Зүрхний цохилт: бодит хурд | 26 | The MONITOR NOTE of UI-52 (d): heartbeat: real speed. A note of the label strip, not a word on the instrument (UI-43, FACTS F-164 as amended; SCENES I.7 D, ruling on SQ-23). Always the note of S1-01, S3-05 and S4-06 unless a note of class (a) is in force; otherwise a standing note that takes turns. Never "unchanged". Same words as the reserve tag TAG.tag.1. (Missing as a shown string in the first draft, QA finding 10) | F-164, F-152 | G-045 | final |
| NOTE.note.26 | note | Хурдасгасан: {R} орчим дахин хурдан. | 35 | Sentence form of the replay value: sped up about R times. With R = 140: 36. Note of S3-03 at the switch to the replay (the clock switches BEFORE the platelets change shape, F-154), unless NOTE.note.7 is in force | F-154 | G-130* | PROV |

Gauge tags of SOUND_LIST A.3: RESERVE ONLY. SCENES I.3 rules that instruments carry no words (UI-43), so none of these
is shown in the default build; they are written so that the wording exists if that ruling changes.

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| TAG.tag.1 | tag | Зүрхний цохилт: бодит хурд | 26 | Heartbeat: real speed (never "unchanged") | F-164 | G-045 | final |
| TAG.tag.2 | tag | Хурдасгасан үед цохилт сонсогдохгүй | 35 | During time-lapse the heartbeat is not played | F-153 | G-130* | PROV |

---

## 6. Scene 0 - Preparation

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| S0-01.fld.1 | fld | Жижиг бичиг: {FIT} | 16 | Small print: 482 (the test line at the smallest size; the letters of the test set of UI-95 follow it, chosen by the UI owner) | - | - | final |
| S0-01.pan.1 | pan | Жижиг бичгээр бичсэн тоог уншаад,<br>ижил тоотой картыг сонгоорой. | 33 / 29 | Read the number written in small print and choose the card with the same number. | - | - | final |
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
| S0-04.pan.1 | pan | Дорж, 52 настай. Ажил дээрээ цээжээр өвдөв.<br>Зохиомол хүн. Түүнд юу тохиолдсон бэ? | 43 / 37 | Dorj, aged 52. At work he had chest pain. An invented person. What has happened to him? (52 is a design value, FACTS Simplification 25, inside the stage ages of F-159. SCENES asks for one sentence; two short lines are kept because "an invented person" must stand on the first page, FACTS Sensitivity note) | F-159 | G-078, G-123 | final |
| S0-04.card.1 | card | Нас: 52 | 7 | Patient card: age 52 (design value, as S0-04.pan.1) | F-159 | G-123 | final |
| S0-04.card.2 | card | Цээжээр өвдөх | 13 | Patient card: chest pain (a figure label, not a picture card: its budget is the UI owner's) | F-135 | G-078 | final |
| S0-04.cap.1 | cap | Титэм судас зүрхний булчинд цус өгдөг.<br>Урд талаар нь уруудсан судсыг олоорой. | 38 / 38 | The coronary arteries supply the heart muscle with blood. Find the one that runs down the front of the heart. | F-027 | G-026, G-042 | final |
| S0-04.h1.1 | h1 | Зүрхний урд гадаргуу дээрх судсыг хараарай. | 43 | Look at the vessel on the front surface of the heart. | F-027 | G-038 | final |
| S0-04.fbw.1 | fbw | Энэ баруун титэм судас. Дахин хайгаарай. | 40 | This is the right coronary artery. Look again. | F-027 | G-026 | final |
| S0-04.fbw.2 | fbw | Энэ бол зүүн титэм судасны тойрох салаа. | 40 | This is the circumflex branch of the left coronary artery. («тойрох салаа»: the national guideline's word; the textbook's wording for this branch was not recorded in R6) | F-027 | G-027, G-039 | final |
| S0-04.fbr.1 | fbr | Зүүн титэм судасны өмнөд уруудах салаа.<br>Зүрхний урд талаар доош урууддаг. | 39 / 33 | NEW TERM (extension). The anterior descending branch of the left coronary artery. It runs down the front of the heart. (No territory is stated: FACTS has no source read for it.) | F-027 | G-028 | final |
| S0-04.fbr.2 | fbr | Энд «өмнөд» нь «урд талын» гэсэн үг.<br>Бид энэ судсан дотор орно. | 36 / 26 | Here «өмнөд» means "on the front side". We will go inside this vessel. (uses angle quotation marks: UI-37 audit) | - | G-028 | final |
| S0-05.pan.1 | pan | 20 000 дахин томруулахад нэг улаан эс<br>хэр том харагдах вэ? Зүгээр л таамаглаарай. | 37 / 43 | P0. Magnified 20 000 times, how big will one red cell look? Just guess. | F-143 | G-005, G-125 | final |
| S0-05.card.1 | card | Будааны<br>үр | 7 / 2 | A grain of rice | - | - | final |
| S0-05.card.2 | card | Зоос | 4 | A coin | - | - | final |
| S0-05.card.3 | card | Таваг | 5 | A plate | - | - | final |
| S0-05.card.4 | card | Ширээ | 5 | A table | - | - | final |
| S0-05.fbr.1 | fbr | Тэмдэглэлд бичигдлээ.<br>Таамаглалд буруу хариулт гэж байхгүй. | 21 / 37 | Written to your log. A guess has no wrong answer. (the only prediction that says so in words, review LD-10) | - | G-142, G-158* | PROV |
| S0-06.cap.1 | cap | Өсгөлтийн тохируулгыг дарж, дотогш ороорой.<br>Дарах бүрд зураг томорно. | 43 / 25 | Press the magnification dial and go inward. With every press the picture grows. | - | G-124, G-139 | final |
| S0-06.cap.2 | cap | Өсгөлт 10×<br>Зүрхний гадаргуу дээрх артери. | 10 / 30 | Magnification 10×. The artery on the surface of the heart. | F-156 | G-022, G-124 | final |
| S0-06.cap.3 | cap | Өсгөлт 100×<br>Артерийн люмен. Өргөн нь 30 см болов. | 11 / 37 | Magnification 100×. The lumen of the artery. It is now 30 cm wide. | F-156, F-029 | G-037 | final |
| S0-06.cap.4 | cap | Өсгөлт 1000×<br>Улаан эс цэг шиг харагдана: микроскоп шиг. | 12 / 42 | Magnification 1000×. Red cells look like dots: as under the microscope. | F-156 | G-005, G-134 | final |
| S0-06.cap.5 | cap | Өсгөлт 20 000×<br>1 м = бодит 50 мкм. Цаг зогссон. | 14 / 32 | Magnification 20 000×. 1 m = 50 micrometres in reality. Time is stopped. | F-143 | G-128* | PROV |
| S0-06.pan.1 | pan | 1 мкм (микрометр) нь 1 мм-ийн мянганы нэг. | 42 | NEW TERM «мкм». 1 micrometre is one thousandth of 1 mm. (a page of its own after the last mark; the unit is the one F-143 states the scale in) | F-143 | G-128* | PROV |
| S0-06.fbr.1 | fbr | Чиний харсан цэг бол энэ улаан эс.<br>Бодит өргөн 8 мкм орчим, энд 16 см орчим. | 34 / 41 | The dot you saw is this red cell. Its real width is about 8 micrometres; here about 16 cm (F-144: 15.6 cm; "about" added, QA 3.2) | F-002, F-144 | G-005, G-128* | PROV |
| S0-06.fbr.2 | fbr | Чиний таамаглал: {P0}<br>Чиний харсан нь: жижиг тавгийн чинээ. | 17 + option / 37 | You predicted: ... You saw: the size of a small plate. | F-144 | - | final |
| S0-06.h1.1 | h1 | Тохируулга дээр чиглүүлээд дараарай. | 36 | Aim at the dial and press. | - | G-139 | final |

## 7. Scene 1 - Blood flow (first draft: "Flow in a healthy vessel"; see C1-01)

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| S1-01.cap.1 | cap | Цаг зогссон байна.<br>Цагийн тохируулгыг дарж, цусыг урсгаарай. | 18 / 41 | Time is stopped. Press the time dial and let the blood flow. | - | G-139 | final |
| S1-01.cap.2 | cap | Бодит хурд: нүд гүйцэхгүй хурдан.<br>Хананы дэргэд ч секундэд хэдэн зуун метр. | 33 / 41 | Real speed: too fast for the eye. Even near the wall: hundreds of metres per second. ("near the wall" restored: F-149 gives hundreds of m/s near the wall, km/s mid-stream; QA 3.5) | F-149 | G-030 | final |
| S1-01.cap.3 | cap | {F} орчим дахин удаан: эсийг дагаарай.<br>Дэлгэц дээр зүрх бодит хурдаараа цохилно. | 40 / 41 | About 5 000 times slower: follow a cell. (line 1 was 43, and 44 at «10 000»: over the 43 that fit; now 41 at «10 000») On the monitor the heart beats at its real speed. (the two-clocks statement; by the ruling on SQ-23 this caption, not a tag on the instrument, carries the words "real speed"; the strip's note in this step is the monitor note NOTE.note.25) | F-151(label), F-152, F-164 | G-129* | PROV |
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
| S1-05.cap.1 | cap | Гаднаас нь цагаан эсүүд адилхан харагдана.<br>Будагч бодис бөөмийг нь тод харуулдаг. | 42 / 38 | From outside, white cells look alike. A stain shows the nucleus clearly. (the target «Будах» is S1-05.btn.1) | F-022 | G-006, G-009, G-135 | final |
| S1-05.btn.1 | btn | Будах | 5 | Stain | - | G-135 | final |
| S1-05.pan.1 | pan | Энэ бол будсан бэлдмэл дээрх эс.<br>Аль бөөм нь таарч байна вэ? | 32 / 27 | This is the cell as on a stained slide. Which nucleus matches? | F-022 | G-009, G-136 | final |
| S1-05.card.1 | card | Хэсэгтэй<br>бөөм | 8 / 4 | Lobed nucleus | F-022 | G-009 | final |
| S1-05.card.2 | card | Бөөрөнхий<br>бөөм | 9 / 4 | Round nucleus (two cards: 17 a line, C.2a budget 5) | F-022 | G-009 | final |
| S1-05.fbr.1 | fbr | Энэ бол фагоцит: өвчин үүсгэгчийг<br>залгиж устгадаг цагаан эс.<br>Нэмэлт нэр: нейтрофил. | 33 / 26 / 22 | This is a phagocyte: a white cell that swallows and destroys germs. Additional name: neutrophil (extension label, Q-32) | F-158, F-016 | G-012, G-013, G-015 | final |
| S1-05.fbr.2 | fbr | Нэмэлт нэр: моноцит. | 20 | (third line instead, if the scanned cell is a monocyte) Additional name: monocyte | F-158 | G-016 | final |
| S1-05.fbw.1 | fbw | Бөөмийн хэлбэрийг дахин харьцуулаарай. | 38 | Compare the shape of the nucleus again. | F-022 | G-009 | final |
| S1-06.pan.1 | pan | Ялтас судасны аль хэсэгт байдаг вэ?<br>Таамаглаад нэг зургийг сонгоорой. | 35 / 33 | P1. In which part of the vessel are the platelets? Guess and choose one picture. | - | G-007 | final |
| S1-06.card.1 | card | Зөвхөн<br>хананд | 6 / 6 | Only at the wall | - | G-030 | final |
| S1-06.card.2 | card | Зөвхөн<br>голд | 6 / 4 | Only in the middle | - | - | final |
| S1-06.card.3 | card | Хаа сайгүй,<br>хананд олон | 11 / 11 | Everywhere, more at the wall | F-056 | G-057 | final |
| S1-06.cap.1 | cap | Ялтсыг харуулах товчийг дараарай. | 33 | Press the button that shows the platelets. | - | G-007 | final |
| S1-06.fbr.1 | fbr | Чиний таамаглал: {P1}<br>Ялтас хаа сайгүй бий,<br>хананы дэргэд арай олон. | 17 + option / 21 / 24 | You predicted: ... Platelets are everywhere, a little more near the wall. | F-056 | G-057 | final |
| S1-07.cap.1 | cap | Энд ихэнх улаан эсийг зураагүй.<br>Бодит цусыг харах бол товчийг бариарай. | 31 / 39 | (FIXED step on every route, SCENES 70d339e.) Most red cells are not drawn here. To see real blood, hold the button. (No panel quotes N: it stands on the strip, STRIP.fld.thin.1) | F-148 | G-131 | final |
| S1-07.btn.1 | btn | Бодит цус | 9 | Real blood (the hold button; never "all cells") | F-011 | G-131 | final |
| S1-07.cap.2 | cap | Цусны бараг тал нь улаан эс.<br>Бодит цусанд чи ердөө ийм л хол харна. | 28 / 38 | While held: almost half of your blood is red cells. In real blood you would see only this far. | F-013, F-011, F-147 | G-005 | final |
| S1-07.cap.3 | cap | Ганц улаан эс бүдэг өнгөтэй.<br>Тэрбум тэрбумаараа давхцахаар цус улаан. | 28 / 40 | After the release: one red cell alone is only faintly coloured. Blood is red because billions of them overlap. (no hue is named) | F-008 | G-005 | final |
| S1-07.h1.1 | h1 | Товчийг дараад 2 секунд бариарай. | 33 | Press the button and hold it for 2 seconds. | - | - | final |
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
| C1-01.pan.1 | pan | Нүдээ амраагаарай.<br>Бодоорой: чи цусанд юу юу харсан бэ?<br>Олон жилд хана яаж өөрчлөгдөж болох вэ? | 18 / 36 / 39 | Rest your eyes. Think: what did you see in the blood? How could the wall change over many years? (button NAV.btn.3 after 45 s). Second pass, QA finding 8: the first draft said "this artery is healthy", which has no FACTS row and contradicts the story - we are inside Dorj's LAD, and early deposits are common even at 15-19 (F-077). The new line retrieves Scene 1 and opens Scene 2 without a claim about the artery's state. SCENES C1-01 still quotes the old line (lesson-designer) | F-077 | G-030 | final |

## 9. Scene 2 - The build-up of many years

Strip while a dial step runs: value STRIP.fld.time.4 («Секундэд 20 сар», SCENES I.7 B), notes NOTE.note.7 and NOTE.note.12
in turn. In the close-up of S2-04 the strip follows the state of the cell (FACTS F-153 as amended): while it ROLLS the
time value is STRIP.fld.time.2 and the note NOTE.note.15, and the caption carries F-062's label (S2-04.cap.3); from the
moment it stops the time value is STRIP.fld.time.7 and the note NOTE.note.17. (First draft: three notes at once and a
two-line note, which the one-line note row of UI-52 cannot show; QA check 8.) The age read-out shows digits only (15,
25, 35, 45, 52: design ages inside F-159).

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| S2-01.cap.1 | cap | Тэр 15 настай, чамтай чацуу. Бие нь зүгээр.<br>Тэмдэглэсэн ханын дотрыг хараарай. | 43 / 34 | He is 15, your age. He feels fine. Look inside the marked wall. (line 2 shortened from 44, QA 5b; the aim is taught by the hint S2-01.h1.1) | F-077, F-159 | G-030, G-123 | final |
| S2-01.fbr.1 | fbr | Артерийн хана гурван давхраатай:<br>гадна, дунд, дотор давхраа. | 32 / 27 | The wall of an artery has three layers: outer, middle, inner. (revision of grade 8). Said while the cross-section MAP is outlined, at the map's own magnification (SCENES I.7 C): the wall window shows only the lining and the top of the inner layer | F-032 | G-031, G-032, G-033 | final |
| S2-01.fbr.2 | fbr | Дотор давхрааны эсийн доор аль хэдийн<br>хэдэн шар цэг байна: өөх. | 37 / 25 | NEW TERM «дотор давхрааны эс». Under the cells of the inner layer there are already a few yellow dots: fat. | F-035, F-077 | G-034, G-065 | final |
| S2-01.h1.1 | h1 | Ханын тэмдэглэсэн хэсэг рүү чиглүүлээрэй. | 41 | Aim at the marked part of the wall. | - | G-030 | final |
| S2-02.pan.1 | pan | Энэ ханад 30 жилийн турш өөх хуримтлагдана.<br>Судасны люмен яаж өөрчлөгдөх вэ? | 43 / 32 | P2. Fat will build up in this wall for 30 years. How will the lumen of the vessel change? (30 years: design span of the story, inside the stage ages of F-159) | F-078, F-159 | G-037, G-065 | final |
| S2-02.card.1 | card | Жигд<br>нарийсна | 4 / 8 | It narrows steadily | - | G-061 | final |
| S2-02.card.2 | card | Бараг<br>хэвээр | 5 / 6 | Almost the same (the picture shows the wall bulging outward) | F-085 | - | final |
| S2-02.card.3 | card | Өргөснө | 7 | It widens | - | - | final |
| S2-03.pan.1 | pan | Цусанд холестерин зөөвөрлөдөг<br>жижиг хэсгүүд бий. Тэд улаан эсээс<br>350 дахин жижиг. | 29 / 34 / 16 | NEW TERM «холестерин зөөвөрлөдөг жижиг хэсэг» (a page of its own before the task; the name LDL is not shown, ruling R-2). In blood there are small particles that carry cholesterol. They are 350 times smaller than a red cell. | F-071 | G-064, G-066 | final |
| S2-03.cap.1 | cap | Насны тохируулгыг дарж, 10 жил урагшлаарай.<br>Хурдасгасан үед цусны урсгалыг нуусан. | 43 / 38 | Press the age dial and go 10 years forward. During the time-lapse the blood flow is hidden. («10» is the years of one dial step: the build must read it from the same constant as the sim, S1 B.4, or the string becomes a template - QA 3.1) | F-153, F-159 | G-130*, G-139 | PROV |
| S2-03.fig.1 | fig | Энд дотор давхраа бүтэн ч сул ажиллана.<br>Холестерины хэсэг эсээр дамжин үлдэнэ. | 39 / 38 | The two lines under the MECHANISM FIGURE page after the run (SCENES I.7 A and C: a still drawing of a few lining cells cut across at a higher magnification, with its foot): here the inner layer is unbroken but works weakly. The cholesterol particles pass through its cells and stay. (Replaces the captions S2-03.cap.2 and .cap.3 of the first draft; "in the wall" is shown by the drawing - line 2 with it was 44. Never "slip under", never "healthy lining".) | F-070, F-071 | G-033, G-066 | final |
| S2-03.fig.2 | fig | Шарх байх шаардлагагүй. | 23 | Second page of the same figure (one more "next"): no wound is needed. The figure layout holds two lines, so the third sentence of the mechanism gets its own page (lesson-designer: about 3 s more in S2-03) | F-070 | - | final |
| S2-03.cap.4 | cap | Ханан дотор шар зурвас үүслээ.<br>Энэ бол өөхний хуримтлал (товруу). | 30 / 34 | NEW TERM «өөхний хуримтлал (товруу)». A yellow streak has formed inside the wall. This is a fat deposit (plaque). | F-077, F-078 | G-067 | final |
| S2-03.h1.1 | h1 | Насны тохируулгыг нэг удаа дараарай. | 36 | Press the age dial once. | - | G-139 | final |
| S2-04.cap.0 | cap | Энэ бол өөхний хуримтлал (товруу). | 34 | ROUTE VARIANT, jury demo only (ruling R-9; QA finding 3): the demo has no S2-03, so the first caption of S2-04 gives the plaque its first-use form before the cell rolls. Same words as line 2 of S2-03.cap.4 | F-077, F-078 | G-067 | final |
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
| S2-05.cap.1 | cap | Насны тохируулгыг хоёр удаа дараарай. | 37 | Press the age dial twice. | - | G-139 | final |
| S2-05.cap.2 | cap | Ханан дотор зөөлөн өөхөн хэсэг томорно. | 39 | Mark 3: a soft fatty part grows inside the wall. | F-078, F-080 | G-072 | final |
| S2-05.cap.3 | cap | Түүнийг бүрхүүл хучлаа. Люменийг хараарай. | 42 | Mark 4. NEW TERM «бүрхүүл». A cap covers it. Look at the lumen. (never "firm"; the cap is never said or shown to thin) | F-079 | G-071*, G-037 | PROV |
| S2-05.cap.4 | cap | Бүрхүүл нь холбогч эдээс тогтоно. | 33 | The cap is made of connective tissue. (optional second line of the first use) | F-079 | G-071*, G-036 | PROV |
| S2-05.pan.1 | pan | Чиний таамаглал: {P2}<br>Люмен бараг өөрчлөгдөөгүй: хана гадагш<br>тэлсэн. Доржийн бие зүгээр хэвээр. | 17 + option / 38 / 34 | You predicted: ... The lumen is almost unchanged: the wall has stretched outward. Dorj still feels well. | F-085, F-065 | G-037, G-063 | final |
| S2-05.h1.1 | h1 | Насны тохируулгыг дахин дараарай. | 33 | Press the age dial again. | - | G-139 | final |
| S2-05.cap.5 | cap | Насны тохируулгыг нэг удаа дараарай. | 36 | ROUTE VARIANT, jury demo only (SCENES B.4: S2-05 starts at mark 3, one run to mark 4): press the age dial once. Replaces S2-05.cap.1 ("twice") on the demo; then S2-05.cap.3 and the figure page S2-05.pan.1 as on the main route. Same words as S2-03.h1.1 | - | G-139 | final |
| S2-06.cap.1 | cap | Одоо люмен ч бас нарийслаа. | 27 | Now the lumen has narrowed too. | F-085 | G-037, G-061 | final |
| S2-06.pan.1 | pan | Аюул нь зөвхөн нарийслын хэмжээнд биш. | 38 | The danger is not only in how much it is narrowed. | F-092 | G-061 | final |
| S2-06.pan.2 | pan | Хуримтлал юунаас тогтох нь чухал:<br>нимгэн бүрхүүлийн доорх том, зөөлөн<br>өөхөн хэсэг. | 33 / 35 / 12 | What the deposit is made of matters: a big, soft fatty part under a thin cap. | F-092 | G-071*, G-072, G-073 | PROV |
| S2-06.cap.2 | cap | Энэ бүрхүүл 65 мкм-ээс нимгэн:<br>8 орчим улаан эсийн зузаантай. | 30 / 30 | Inset: this cap is thinner than 65 micrometres: about as thick as 8 red cells. (a fact about this deposit at this age; nothing says it "became" thin) | F-086 | G-071*, G-128* | PROV |
| S2-07.ttl.1 | ttl | Эрсдэлт хүчин зүйл | 18 | Risk factors (the textbook term; "what raises the risk" would be «Эрсдэлийг юу нэмэгдүүлдэг вэ?», 29: over the title budget by 1) | F-130 | G-106 | final |
| S2-07.pan.1 | pan | 15 настайд нь нэг зүйлийг өөрчилж,<br>цагийг дахин гүйлгээрэй. | 34 / 24 | Change one thing in his life at 15 and run the clock again. (15: design age, F-159) | F-131, F-159 | - | final |
| S2-07.card.1 | card | Тамхи<br>татах | 5 / 5 | Smoking | F-130 | G-107 | final |
| S2-07.card.2 | card | Давс | 4 | Salt (the four-card label of G-116) | F-130 | G-116 | final |
| S2-07.card.3 | card | Дасгал | 6 | Exercise (the four-card label of G-114; «Дасгал хөдөлгөөн» has a word of 9 letters, over the 7 of four cards, C.2a budget 5 - as SCENES S2-07 says) | F-130 | G-114 | final |
| S2-07.card.4 | card | Удамшил | 7 | Heredity (drawn lock: cannot be switched) | F-132 | G-118 | final |
| S2-07.btn.1 | btn | Өнөөдөр хүртэл гүйлгэх | 22 | Run to today: the page turn of the card layout, ALONE in its button row (24, C.2a budget 3; card layout with a button row). With a partner the short form «Гүйлгэх» (7) | - | - | final |
| S2-07.call.1 | call | Доржийн зам | 11 | His path | - | - | final |
| S2-07.call.2 | call | Өөр зам | 7 | Another path | - | - | final |
| S2-07.fig.1 | fig | Загвар: чиглэл нь бодит, хэмжээ нь жишээ.<br>Эрсдэлийг дунджаар өсгөж, бууруулна. | 41 / 36 | The two lines under the picture of page 2 (figure layout, C.2a: 2 BODY lines): model: the direction is real, the size is an illustration. They raise or lower the risk on average. Replaces S2-07.note.1 and .note.2 (withdrawn: three lines, one of 45). The fixed label of F-097 in its amended form; "nobody can calculate one person's deposit" is carried by "the size is an illustration" and said in full by the teacher guide | F-097(label), F-131 | G-133 | final |
| S2-07.pan.2 | pan | Удамшлыг өөрчилж болохгүй.<br>Гэр бүлийнхээ өвчнийг мэдэж, үзлэгт<br>хамрагдах шалтгаан энэ. | 26 / 35 / 23 | Heredity cannot be changed. That is a reason to know the illnesses in your family and to get checked. (no blame) | F-132 | G-118 | final |
| S2-07.pan.3 | pan | Эрт үеийн өөрчлөлт эргэж багасаж болно,<br>хожуу үеийн хуримтлалыг удаашруулж болно. | 39 / 41 | Early changes can shrink again, and later deposits can be slowed. (optional closing line; the hopeful half of the message) | F-134 | G-067 | final |
| S2-07.h1.1 | h1 | Нэг картыг дарж, сольж үзээрэй. | 31 | Press a card and try switching it. | - | - | final |
| S2-08.pan.1 | pan | Хуримтлал олон арван жил ханан дотор<br>томорч, люмен {GAP} нарийсдаг. | 36 / 25 + gap | Recap with a gap: the deposit grows inside the wall for decades, and the lumen narrows ... | F-085 | G-037, G-067 | final |
| S2-08.ans.1 | ans | хожуу | 5 | late (the right word) | F-085 | - | final |
| S2-08.ans.2 | ans | эрт | 3 | early | - | - | final |
| S2-08.ans.3 | ans | шууд | 4 | at once | - | - | final |
| S2-08.fbw.1 | fbw | Зүсэлтийн зураг дээрх люменийг санаарай. | 40 | Remember the lumen on the cross-section picture. | F-085 | G-037 | final |
| S2-08.log.1 | log | Өөхний хуримтлал олон арван жил ханан<br>дотор томордог. Люмен хожуу нарийсдаг.<br>Хүн юу ч мэдрэхгүй байж болно. | 37 / 38 / 30 | Takeaway of Scene 2: a fat deposit grows inside the wall for decades. The lumen narrows late. A person may feel nothing. | F-085, F-065 | G-067, G-037 | final |
| S2-09.pan.1 | pan | Хуримтлал хаана хамгийн амархан эхэлдэг вэ? | 43 | P2x (EXTRA). Where does a deposit start most easily? | F-052 | G-067 | final |
| S2-09.ans.1 | ans | Шулуун хэсэгт | 13 | In a straight part | - | - | final |
| S2-09.ans.2 | ans | Салааны гадна ханад | 19 | At the outer wall of a branch | F-052 | G-039 | final |
| S2-09.ans.3 | ans | Салааны заагт | 13 | At the dividing edge of the branch | - | G-039 | final |
| S2-09.cap.1 | cap | Салаан дээр тэмдэгт шугамыг суллаарай. | 38 | Release the marker line at the branch. | - | G-166*, G-039 | PROV |
| S2-09.fbr.1 | fbr | Чиний таамаглал: {P2x}<br>Салааны гадна ханад урсгал удааширч,<br>чиглэлээ байнга өөрчилдөг. Тэнд эхэлдэг. | 17 + option / 36 / 40 | You predicted: ... At the outer wall of a branch the flow slows and keeps changing direction. That is where it starts. | F-051, F-052 | G-055 | final |
| S2-09.fig.1 | fig | Зураг: хүний титэм судсыг судалсны дагуу<br>зурсан; тооцоолол биш. | 40 / 22 | The two lines under the branch figure (was S2-09.note.1: a figure label, not a strip note, QA 5a). Label of the branch diagram (A-16; not "casts"): a drawing after studies of human coronary arteries; not a calculation. (the scope words "made transparent after death" are in the teacher guide) | F-052 | G-026 | final |
| S2-90.pan.1 | pan | 37 жилийн дараа: ханан дотор өөхний<br>хуримтлал (товруу) томорчээ. | 35 / 28 | Short-route bridge, page 1: 37 years later: inside the wall a fat deposit (plaque) has grown. Second pass (ruling R-9; QA finding 3): the short route has no S2-03, so this page gives the plaque its first-use form - otherwise the route met the word first in S4-04.fbr.1. (15 to 52 is 37; SCENES adopted "37 years later", I.7) | F-078, F-159 | G-067, G-065 | final |
| S2-90.pan.2 | pan | Түүнийг нимгэн бүрхүүл хучжээ. | 30 | Page 2: a thin cap covers it - the cap's first use on the short route, on a page of its own (one new term per panel). A fact about this deposit at this age (F-086), never "it became thin" | F-079, F-086 | G-071*, G-073 | PROV |

Notes of the label strip that Scene 2 adds (same rules as section 5)

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| NOTE.note.12 | note | Ердийн нас; хүн бүрд хурдан, удаан өөр. | 39 | Beside the age read-out: typical ages; in each person it goes faster or slower. | F-159 | G-123 | final |
| NOTE.note.14 | note | Цэг бүр маш олон хэсгийг төлөөлнө. | 34 | Each dot stands for very many particles. (simplification 31; no number) | F-071 | G-066 | final |
| NOTE.note.15 | note | Өнхрөх хурдыг амьтны жижиг венээс авсан. | 40 | X-15, the note WHILE THE WHITE CELL ROLLS: rolling speed taken from small veins of animals (the label F-063 prescribes). The other label of the rolling cell is the caption S2-04.cap.3; the time value is STRIP.fld.time.2. (NOTE.note.16, "about real speed", is withdrawn: one note at a time, UI-52; FACTS F-153 as amended) | F-063(label) | G-023, G-058 | final |
| NOTE.note.17 | note | Товчилсон: биед хэдэн өдөр, долоо хоног. | 40 | X-17, from the moment the cell stops: shortened: in the body this takes several days, weeks (F-153: "days to weeks in all"). One line since the second pass (was 35 / 29) | F-153, F-076 | - | final |
| NOTE.note.18 | note | Өнгө солигдох нь химийн өөрчлөлтийн тэмдэг. | 43 | X-16: the colour change is a symbol for a chemical change (only if the particles change colour in the wall). The first draft's longer form (46) was over the plan of 44 | F-072 | - | final |

## 10. Scene 3 - From the rupture to the clot

Strip, one clock at a time (FACTS F-154 as amended): capture of the first platelets = value STRIP.fld.time.3 + note
NOTE.note.13; the tear = value STRIP.fld.time.8 «Загвар» + note NOTE.note.19; growth of the clot = value STRIP.fld.time.5
+ note NOTE.note.26 at the switch, then NOTE.note.7; the muscle clock = value STRIP.fld.time.6 + note NOTE.note.11. The
clock switches to the replay BEFORE the platelets change shape. From S3-05 to the end of S4-06 every calm panel (the
calm view, C2-01) carries CALM.pan.3 (SCENES I.7 D, ruling on SQ-24); the monitor note NOTE.note.25 is the note of S3-05
unless NOTE.note.7 is in force.

Route forms of Scene 3 (ruling R-9; SCENES B.4 and S3-06 "Skip"): JURY DEMO = S3-02, S3-03, S3-05 with S3-05.cap.0
instead of .cap.2 (the clot's first use) and no second pages, then S3-06 in its two-page form - S3-06.pan.1 and the call
question S3-06.pan.3 with its answers and feedback; no P3b, no clock (the 20-minute caption never stands without the
call sentence, so none of the clock captions is shown). SKIP of S3-06 by the student = S3-06.pan.4, the clock's three
captions on one page. TEACHER SKIP of Scene 3 = S3-90.pan.1 and .pan.2. DIAGRAM = S3-91.pan.1 to .pan.4, then S3-06
and S3-07.

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| S3-01.ttl.1 | ttl | Хагарлаас бүлэн хүртэл | 22 | From the rupture to the clot (never "60 seconds", F-112: the title F-112 recommends). S3-01 is a FULL EXPLAIN PAGE (SCENES I.7): this title, the three BODY lines of S3-01.pan.1 and the button row S3-01.btn.1 + .btn.2 (8 + 12 = 20 of 22) | F-099, F-112(label) | G-074, G-086 | final |
| S3-01.pan.1 | pan | Одоо бүрхүүл хагарч, цусны бүлэн<br>(тромб) үүснэ. Энэ бол загвар хөдөлгөөн.<br>Чиний өмнө хэн ч өвдөхгүй. | 32 / 40 / 26 | NEW TERM «цусны бүлэн (тромб)». Next the cap cracks and a blood clot (thrombus) forms. This is a model animation. Nobody is in pain in front of you. | F-099 | G-071*, G-074, G-086, G-133 | PROV |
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
| S3-04.fbr.1 | fbr | Фибриний утаслаг бүлэнг бэхэлнэ.<br>Цусны нэг уураг нарийн утаслаг болдог. | 32 / 38 | NEW TERM «фибрин». Threads of fibrin fasten the clot. A protein of the blood turns into fine threads. | F-106, F-109 | G-089, G-086 | final |
| S3-05.cap.1 | cap | Тохируулгыг дахин дарж, урагшлаарай. | 36 | Press the dial again and go forward. | - | G-139 | final |
| S3-05.cap.0 | cap | Улаан эсүүд утаслаг торонд баригдлаа.<br>Цусны бүлэн (тромб) люменийг бөглөлөө. | 37 / 38 | ROUTE VARIANT, jury demo only (ruling R-9; QA finding 3): replaces S3-05.cap.2 on the demo, which has no S3-01, so that the clot gets its first-use form there: red cells are caught in the net of threads. A blood clot (thrombus) has blocked the lumen. | F-107, F-108, F-113 | G-090, G-086, G-062 | final |
| S3-05.cap.2 | cap | Улаан эсүүд утаслаг торонд баригдлаа.<br>Люмен бөглөрлөө. | 37 / 16 | Red cells are caught in the net of threads. The lumen is blocked. (the heart attack is not named here) | F-107, F-108 | G-090, G-062, G-092 | final |
| S3-05.cap.3 | cap | Лабораторийн загварт 15 орчим минут;<br>өвчтөнд хэдэн цагаас хэдэн өдөр. | 36 / 32 | Second page: about 15 minutes in a laboratory model; hours to days in a patient. («15 орчим минут» is F-103's "about a quarter of an hour"; the measured 17 +/- 2.6 min lies within it - kept after QA 3.2) | F-103, F-104 | G-133, G-151 | final |
| S3-05.cap.4 | cap | Ийм бүлэн задарч, дахин үүсэж ч болно.<br>Доржийн зүрх цохилсоор байна. | 38 / 29 | Third page (page 2 of the two caption pages after the stage; SCENES completion `page == 2`): such a clot can also break up and form again. Dorj's heart goes on beating. (a sentence about the invented patient: no "usually" needed) | F-104, F-164 | G-086 | final |
| S3-06.pan.1 | pan | Чи сонгодог зүрхний шигдээсийг (инфаркт)<br>харлаа: судлагдсан ихэнх тохиолдол ийм.<br>Ийм бүлэнгүйгээр ч шигдээс болж болно. | 40 / 39 / 38 | Part 1. NEW TERM «зүрхний шигдээс (инфаркт)». You have seen the classic heart attack (infarction): most cases that have been studied are like this. A heart attack can also happen without such a clot. (FN-52; said here once. Both sentences rest on the Confirmed rows F-113 and F-167; F-168, Unverifiable, is not cited - QA finding 6. On the jury demo this page is part 1 of the two-page form) | F-113, F-167 | G-079 | final |
| S3-06.pan.2 | pan | Бүлэнгийн цаадах булчин хүчилтөрөгчгүй<br>боллоо. Тэр хэзээ үхжих вэ? | 38 / 27 | Part 2, P3b. The muscle beyond the clot has no oxygen. When does it die? | F-114 | G-042, G-011, G-080 | final |
| S3-06.card.1 | card | Тэр дороо,<br>бүгд | 10 / 4 | All of it, at once | - | - | final |
| S3-06.card.2 | card | Аажмаар,<br>олон цаг | 8 / 8 | Not at once: gradually, for many hours (the key; no minutes on a card - CONFIRMED against F-114, F-115) | F-114, F-115 | - | final |
| S3-06.card.3 | card | Хоногийн<br>дараа | 8 / 5 | Only after a day | - | - | final |
| S3-06.cap.1 | cap | Амьтны туршилтад булчин эхний 20 орчим<br>минутад сэргэх боломжтой байсан. | 38 / 32 | Part 3, mark 1: in animal experiments the muscle could still recover during about the first 20 minutes. (the only place the number stands; never without the next two captions) | F-114 | G-042 | final |
| S3-06.cap.2 | cap | Түүний дараа эсүүд үхжинэ: ханын дотор<br>талаас гадагш, цаг цагаар. | 38 / 26 | Mark 2: after that, cells die - from the inner side of the wall outward, hour after hour. | F-114, F-115 | G-080 | final |
| S3-06.cap.3 | cap | Энэ цаг хэзээ эхэлснийг хэн ч мэдрэхгүй.<br>Тиймээс эхлээд түргэн тусламж дуудаарай. | 40 / 40 | Mark 3: nobody can feel when this clock started. So call the ambulance first. (the call sentence in the glossary's action form G-154, instead of the first draft's «дуудлага хийнэ», QA 2c) | F-114, F-137 | G-154 | final |
| S3-06.fbr.1 | fbr | Чиний таамаглал: {P3b}<br>Амьтны туршилтад булчин шууд үхжээгүй.<br>Тиймээс эхлээд түргэн тусламж дуудаарай. | 17 + option / 38 / 40 | P3b "you predicted / you saw": You predicted: ... In animal experiments the muscle did not die at once. So call the ambulance first. Second pass, QA finding 1: the FACTS ruling on P3b requires that this feedback keeps "in animal experiments" and ENDS in the call sentence; it does both, and it is shown only after the three clock captions S3-06.cap.1 to .cap.3 (step order). The first draft's "so fast help saves muscle" (F-116) now stands in S3-06.fbw.1 and S4-06.fig.1. No minutes | F-114, F-137 | G-042, G-080, G-154 | final |
| S3-06.pan.4 | pan | Амьтны туршилтад булчин эхний 20 орчим<br>минутад сэргэх боломжтой, дараа нь үхжинэ.<br>Тиймээс эхлээд түргэн тусламж дуудаарай. | 38 / 42 / 40 | SKIP FORM of the clock part (SCENES S3-06 "Skip": the timeline at its last mark with its three captions on ONE page; QA check 8 found no string for it): in animal experiments the muscle could recover during about the first 20 minutes, then it dies. So call the ambulance first. Shown beside the heart-wall diagram at its last mark, which shows "from the inside outward, over hours". Keeps both conditions of F-114: "in animal experiments" and the call sentence in the same panel | F-114, F-115, F-137 | G-042, G-080, G-154 | final |
| S3-06.pan.3 | pan | Доржийн цээж өвдөж эсвэл дараад байна.<br>Хүйтэн хөлс гарлаа. Хажууд чи юу хийх вэ? | 38 / 41 | Part 4, the call question: Dorj's chest hurts or feels pressed. A cold sweat has come. Beside him, what do you do? Second pass, QA finding 2: two BODY lines, as the question layout holds (C.2a; UI-34); "pain or pressure" kept (F-135: a mild pressure counts too); "in the middle of the chest" is on the LIFE pages. The two answers are SENTENCE answers (C.2a budget 4: 39) | F-135 | G-156*, G-078 | PROV |
| S3-06.ans.1 | ans | Түргэн тусламж дуудах: {EMERGENCY_NUMBER} | 26 with «103» | Call the ambulance: 103. A SENTENCE answer (C.2a budget 4: 39, plan 36; never mixed with word answers - S3-06.ans.2 is a sentence answer too); the action line of G-154 in the dictionary form; the number alone after the colon, read from the one string; 26 with «112» too | F-138, F-137 | G-152, G-153, G-154 | final |
| S3-06.ans.2 | ans | Амраад хүлээх | 13 | Rest and wait (sentence answer, as S3-06.ans.1) | - | - | final |
| S3-06.fbw.1 | fbw | Өвдөлт сул бол хүлээмээр санагдаж болно.<br>Гэвч эрт тусламж илүү булчин аварна. | 40 / 36 | After "wait"; it REPLACES the two question lines (UI-82, C.2a), so it has two lines (QA finding 2): if the pain is mild, one may feel like waiting. But early help saves more muscle. No minutes; then the call is offered again. SCENES I.7 adopted this line's idea ("one may feel like waiting: the pain is sometimes mild"); "many people wait" has no FACTS row and is not said | F-135, F-116 | G-042 | final |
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
| S3-08.cap.1 | cap | Агшсан бүлэнд улаан эсүүд олон талт<br>хэлбэртэй болтлоо шахагдсан байжээ. | 35 / 35 | EXTRA, OFF by default until the physician agrees. In contracted clots, red cells were found pressed into many-sided shapes. («Агшсан бүлэн», the glossary form G-093, instead of «Чангарсан», QA finding 7) | F-111 | G-093 | final |
| S3-08.note.1 | note | Хожим (хугацаа тодорхойгүй) | 27 | X-14: later (time not known); never "much later" | F-111 | - | final |
| S3-90.pan.1 | pan | Цусны бүлэн (тромб) Доржийн артерийг<br>бөглөлөө. Хэн нэгэн түргэн тусламж<br>дуудсан: {EMERGENCY_NUMBER} | 36 / 34 / 12 with «103» | Teacher-skip bridge, page 1 (ROUTE VARIANT, ruling R-9; QA finding 3: the clot had no first-use form on this route): a blood clot (thrombus) has blocked Dorj's artery. Someone called the ambulance: 103. (the number last, after the colon, on its own line end; 12 with «112» too) | F-113, F-138, F-137 | G-086, G-022, G-153 | final |
| S3-90.pan.2 | pan | Доржид зүрхний шигдээс (инфаркт) болов.<br>Шигдээс ийм бүлэнгүйгээр ч болж болно.<br>Дорж эмнэлэг рүү явж байна. | 38 / 38 / 26 | Page 2 (ROUTE VARIANT): Dorj has had a heart attack (infarction) - the first use of the term on this route, which never reaches S3-06. A heart attack can also happen without such a clot (F-113: said once on every route that names the heart attack). Dorj is on the way to hospital. Line 1 is a sentence about the invented patient, so "classic" is not needed there | F-113, F-167 | G-079 | final |
| S3-91.pan.1 | pan | Бүрхүүл ирмэгээрээ хагарлаа. | 28 | Diagram version, page 1: the cap cracked at its edge. | F-099 | G-071* | PROV |
| S3-91.pan.2 | pan | Ялтас наалдаж, цайвар бүлэн үүслээ. | 35 | Page 2: platelets stuck and a pale clot formed. | F-101, F-107 | G-007, G-091 | final |
| S3-91.pan.3 | pan | Фибрин, улаан эс нэмэгдэж, бүлэн улайлаа. | 41 | Page 3: fibrin and red cells were added and the clot turned red. | F-107, F-108 | G-089, G-092 | final |
| S3-91.pan.4 | pan | Люмен бөглөрч, цус зогслоо.<br>Доржийн зүрх цохилсоор байна. | 27 / 29 | Page 4: the lumen is blocked and the blood has stopped. Dorj's heart goes on beating. (Line 2 added after SCENES I.7 D, ruling on SQ-21: on this page the monitor stays LIVE, its flow bar falls while the needle beats on; same words as line 2 of S3-05.cap.4; a sentence about the invented patient, F-164) | F-113, F-164 | G-062 | final |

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
| C2-01.pan.1 | pan | Түргэн тусламж ирж явна. Нүдээ амраагаарай.<br>Цус яагаад зогссоныг өөртөө хэлээрэй. | 43 / 37 | The ambulance is on its way. Rest your eyes. Tell yourself why the blood stopped. Title C1-01.ttl.1; below these two lines ALWAYS CALM.pan.3 (SCENES I.7 D: every calm panel from S3-05 to S4-06), which makes four BODY lines - the explain layout with its spare line (C.2a). Shortened from three lines for that reason ("in one sentence" dropped) | - | G-153 | final |
| C2-01.pan.2 | pan | Дараа нь артерийг бүхэлд нь, эмч нарын<br>хардгаар харна: өсгөлт өөр болно. | 38 / 33 | Next you will see the whole artery, as doctors see it: the magnification will be different. | F-155 | G-022, G-124 | final |

## 12. Scene 4 - Tube, balloon, stent

Strip for the whole scene: values STRIP.fld.mag with «100», STRIP.fld.scale.3, STRIP.fld.time.7 («Товчилсон»: never "real
time"), STRIP.fld.thin.3 («—»); standing note NOTE.note.8, taking turns with the monitor note NOTE.note.25 (the note of
S4-06, UI-52); the picture of the coronary arteries carries STRIP.fld.scale.5. Every calm panel until the end of S4-06
carries CALM.pan.3. Routes without S4-01 and C2-01 (short route, jury demo) hear the new magnification in S4-04.cap.0.

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| S4-01.pan.1 | pan | Шинэ өсгөлт: эс, ялтас энд харагдахгүй.<br>Энэ бол титэм судасны зураг:<br>эмч нар судсыг ингэж хардаг. | 39 / 28 / 28 | NEW TERM «титэм судасны зураг» (a page of its own before the task). A new magnification: cells and platelets cannot be seen here (the group with platelets written out, QA 7.2). This is the picture of the coronary arteries: this is how doctors see the vessels. (never «рентген») | F-155 | G-102, G-124 | final |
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
| S4-03.cap.1 | cap | Утсыг бөглөрөл рүү түлхээрэй.<br>Салаа бүр дээр замаа сонгоорой. | 29 / 31 | Push the wire to the blockage. At every branch choose your way. | F-160 | G-097, G-062, G-039 | final |
| S4-03.btn.1 | btn | Урагшлуулах | 11 | Advance (hold) | - | - | final |
| S4-03.call.1 | call | Зам нь ихэвчлэн<br>бугуйгаас | 15 / 9 | On the body outline: the route is usually from the wrist. «ихэвчлэн» ("usually") is required in every such line (F-122; QA 7.1); two lines of at most 17 (C.2a budget 6) | F-122, F-160 | G-105 | final |
| S4-03.fbw.1 | fbw | Энэ бол баруун титэм судас. Утас буцлаа. | 40 | This is the right coronary artery. The wire has come back. | F-027 | G-026 | final |
| S4-03.fbw.2 | fbw | Энэ бол тойрох салаа. Утас буцлаа. | 34 | This is the circumflex branch. The wire has come back. | F-027 | G-039 | final |
| S4-03.fbr.1 | fbr | Утас бөглөрөлд хүрч, бүлэнг нэвтэллээ. | 38 | The wire has reached the blockage and passed through the clot. | F-123 | G-086, G-062 | final |
| S4-03.h1.1 | h1 | Товчийг дараад барихад утас урагшилна. | 38 | While you press and hold the button the wire moves forward. | - | G-097 | final |
| S4-04.cap.0 | cap | Шинэ өсгөлт: эс, ялтас энд харагдахгүй.<br>Чиглүүлэгч утас бүлэнг нэвтэлсэн байна. | 39 / 39 | ROUTE VARIANT, ONLY on routes without S4-01 and S4-03 (short route, jury demo; ruling R-9): a new magnification: cells and platelets cannot be seen here. The guide wire has passed through the clot (first use of the term there). Line 1 added because these routes have neither S4-01 nor the calm pause C2-01 that announce the scale change (SCENES B.4: "names the wire already in place and the new magnification"); line 2 shortened from 44 | F-155, F-125 | G-124, G-097, G-086 | final |
| S4-04.pan.1 | pan | Утсан дээр эвхсэн баллон байна.<br>Баллон бол хийлэхэд тэлдэг жижиг уут. | 31 / 37 | NEW TERM «баллон». On the wire there is a folded balloon. A balloon is a small bag that widens when it is pumped up. | F-123 | G-098 | final |
| S4-04.cap.1 | cap | Баллоныг тэмдэглэсэн зурвас хүртэл<br>хийлээрэй. Товчийг дараад бариарай. | 34 / 35 | Pump the balloon up to the marked band. Press and hold the button. (the band carries no number) | F-123 | G-098 | final |
| S4-04.btn.1 | btn | Хийлэх | 6 | Inflate (hold) | - | - | final |
| S4-04.cap.2 | cap | Энэ хэдэн секундэд артери бүрэн хаагдана. | 41 | While held: for these seconds the artery is completely closed. | F-123 | G-022 | final |
| S4-04.btn.2 | btn | Суллах | 6 | Deflate | - | - | final |
| S4-04.cap.3 | cap | Бодит баллоныг 15-30 секунд хийлсэн<br>байлгадаг. Энд алхмыг товчилсон. | 35 / 32 | After "deflate", once: a real balloon is kept pumped up for 15-30 seconds. Here the step is shortened. | F-123, F-155 | G-098 | final |
| S4-04.fbr.1 | fbr | Бүлэн, хуримтлал хоёр хананд шахагдлаа. | 39 | The clot and the deposit have both been pressed against the wall. (not removed) | F-123 | G-086, G-067 | final |
| S4-04.h1.1 | h1 | Зүү зурваст хүрмэгц тэнд нь бариарай. | 37 | When the needle reaches the band, hold it there. | - | - | final |
| S4-05.pan.1 | pan | Одоо стент (тэлэгч): баллон дээр суулгасан<br>торон хоолой. Тэр судсанд үлдэнэ. | 42 / 33 | NEW TERM «стент (тэлэгч)» (never «судас тэлэгч»). Now the stent: a mesh tube mounted on a balloon. It stays in the vessel. | F-123, F-161 | G-099 | final |
| S4-05.cap.1 | cap | Стент хананд тултал баллоныг хийлээрэй. | 39 | Pump up the balloon until the stent rests against the wall. | F-123 | G-099, G-098 | final |
| S4-05.cap.2 | cap | Баллоныг эргэн тойрны агаарын даралтаас<br>10-16 орчим дахин их даралтаар хийлдэг. | 39 / 39 | The balloon is pumped up to about 10-16 times the pressure of the air around us ("about" of F-123 restored, QA 3.2). (the only pressure statement of the lesson: a multiple, no unit; FACTS F-123 approves it for this step. Drop the row if the physician objects to the range) | F-123 | G-098 | final |
| S4-05.btn.1 | btn | Татаж авах | 10 | Withdraw | - | - | final |
| S4-05.fbr.1 | fbr | Стент үлдэж, люменийг нээлттэй барина. | 38 | The stent stays and holds the lumen open. («стент тавих» is the name of the action: G-100, teacher guide) | F-123 | G-099, G-037 | final |
| S4-06.cap.0 | cap | Эмч зураг дээр харагддаг шингэн шахна.<br>Товчийг дарж, цусны замыг хараарай. | 38 / 35 | The doctor injects a liquid that shows up on the picture. Press the button and watch the path of the blood. SCENES I.7 A item 5: the contrast agent is DESCRIBED, not named (Scene 4 already brings four new terms on the core route); «тодосгогч бодис» (G-168) stays in the teacher guide. No new term on this caption | F-127 | G-051 | final |
| S4-06.btn.1 | btn | Урсгалыг харуулах | 17 | Show the flow (control-slot button; SCENES I.7: "the button reads 'show the flow'"; alone in its row, 24) | - | - | final |
| S4-06.cap.1 | cap | Цус судасны үзүүрт дахин хүрлээ. | 32 | Blood reaches the tip of the vessel again. (the second half of FN-41, flow in the small vessels, is NOT said) | F-127 | G-021 | final |
| S4-06.pan.1 | pan | Үхжсэн булчин дахин бүтдэггүй.<br>Хожим тэнд сорви үүснэ. Сорви булчин биш. | 30 / 41 | NEW TERM «сорви». PAGE 2 of S4-06 (second pass): the same diagram with these two lines (figure layout, C.2a: 2 BODY lines): dead muscle is not rebuilt. Later a scar forms there. A scar is not muscle. ("is not rebuilt", never "does not grow back"; "later", no duration.) Page 1 is the diagram with its fixed label S4-06.fig.1, which must stand wherever the drawn size can differ (G-07) - also on the jury demo, which shows page 1 only; "saved muscle" is the legend entry NOTE.call.4. The first draft put both texts on one page (five lines); this adds one page turn (lesson-designer). The scar's legend entry S4-06.call.1 may be held back to page 2 so the term is explained where it first appears | F-128, F-116 | G-081*, G-042, G-080 | PROV |
| S4-06.fig.1 | fig | Жишээ зураг: аврагдах булчин хүн бүрд өөр.<br>Дунджаар эрт тусламж илүүг аварна. | 42 / 34 | PAGE 1 of S4-06: the two lines under the diagram (was S4-06.note.1: a figure label, not a strip note, QA 5a). Fixed small line on the diagram: illustration: how much muscle is saved differs from person to person. On average, earlier help saves more. | F-116 | G-042 | final |
| S4-06.call.1 | call | сорви (хожим) | 13 | Legend entry: scar (later); the other entries are NOTE.call.2 to .4 | F-128 | G-081* | PROV |
| S4-06.pan.2 | pan | Энэ түүхэнд эмчилгээ бүрэн үр дүнтэй болов.<br>Бодит амьдралд үргэлж тийм байдаггүй. | 43 / 37 | Closing page: in this story the treatment works completely. In real life it does not always. (no sentence says that a stent always restores the flow) | F-127 | - | final |
| S4-07.pan.1 | pan | Люмен нээгдлээ. Хуримтлал алга болсон уу? | 41 | P4b. The lumen is open. Is the deposit gone? | - | G-037, G-067 | final |
| S4-07.ans.1 | ans | Тийм, авч хаясан | 16 | Yes, it was taken out | - | - | final |
| S4-07.ans.2 | ans | Үгүй, хананд хэвээр байна | 25 | No, it is still in the wall. The three answers of P4b are SENTENCE answers (C.2a budget 4: 39; never mixed with word answers) | F-123 | G-030 | final |
| S4-07.ans.3 | ans | Уусаж алга болсон | 17 | It dissolved | - | - | final |
| S4-07.btn.1 | btn | Харах | 5 | Look | - | - | final |
| S4-07.pan.2 | pan | Үгүй. Бүлэн, хуримтлал хананд шахагдсан.<br>Хуримтлал байсаар байна: стент зөвхөн<br>энэ нэг газрыг нээдэг. | 40 / 37 / 22 | Page 1 (with "You predicted: {P4b}" above it): No. Clot and deposit are pressed against the wall. The deposit is still there: the stent opens only this one place. | F-123 | G-067, G-099 | final |
| S4-07.pan.3 | pan | Судасны өвчин нь хэвээр үлдэнэ: Доржид<br>одооноос эм, судасны арчилгаа хэрэгтэй.<br>30 жилийн өмнө юу үүнийг удаашруулах байв? | 38 / 39 / 42 | Page 2: the disease of his vessels remains: from now on Dorj needs medicines and care for his vessels. What could have slowed it 30 years ago? (no drug named; never "cured", never "healthy again"; "care for his arteries", not "a changed way of life"; "30 years ago" is the design span of the story, F-159) | F-123, F-091, F-134, F-159 | G-021 | final |
| S4-08.pan.1 | pan | Баллон, стент хоёр люменийг нээдэг ч<br>хуримтлалыг {GAP}. | 36 / 13 + gap | Recap with a gap: the balloon and the stent open the lumen, but they ... the deposit. | F-123 | G-098, G-099 | final |
| S4-08.ans.1 | ans | арилгадаггүй | 12 | do not remove (the right word) | F-123 | - | final |
| S4-08.ans.2 | ans | арилгадаг | 9 | remove | - | - | final |
| S4-08.ans.3 | ans | уусгадаг | 8 | dissolve | - | - | final |
| S4-08.fbw.1 | fbw | Стентийн ард юу байсныг санаарай. | 33 | Remember what was behind the stent. | F-123 | G-099 | final |
| S4-08.log.1 | log | Баллон, стент люменийг энэ нэг газарт<br>нээдэг. Хуримтлал, өвчин хэвээр үлдэнэ.<br>Үхжсэн булчин дахин бүтдэггүй. | 37 / 39 / 30 | Takeaway of Scene 4: balloon and stent open the lumen at this one place. The deposit and the disease remain. Dead muscle is not rebuilt. | F-123, F-128 | G-098, G-099, G-067 | final |
| S4-09.pan.1 | pan | Эсийн өсгөлт рүү түр буцъя: стентийн торны<br>нэг саваа 8-10 улаан эсийн зузаантай. | 42 / 37 | EXTRA. Back to the cell magnification for a moment: one bar (strut) of the stent's mesh is as thick as 8-10 red cells. «торны саваа» instead of «утас», which is the guide wire's short form (QA 9.1; teacher: is «саваа» the right word for a strut?) | F-124 | G-099, G-005, G-124 | final |
| S4-09.btn.1 | btn | Ойртуулах | 9 | Look closer (close with NAV.btn.2) | - | - | final |

## 13. Scene 5 - Conclusion

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| S5-01.pan.1 | pan | Түүхийг дарааллаар нь өрөөрэй. | 30 | Put the story in order. | - | - | final |
| S5-01.card.1 | card | Ханан<br>дахь<br>өөх | 5 / 4 / 3 | Fat inside the wall (three label lines: four cards hold 7 a line, C.2a budget 5; the first draft's line «дахь өөх» was 8) | F-078 | G-065 | final |
| S5-01.card.2 | card | Нимгэн<br>бүрхүүл | 6 / 7 | Thin cap (over a soft part) | F-086 | G-071* | PROV |
| S5-01.card.3 | card | Хагарал | 7 | Rupture (with platelets) | F-099 | G-074 | final |
| S5-01.card.4 | card | Бүлэн | 5 | Clot (blocking the lumen) | F-107 | G-086 | final |
| S5-01.fbw.1 | fbw | Хүрээлсэн хоёр картын байрыг сольж үзээрэй. | 43 | Try swapping the two outlined cards. | - | - | final |
| S5-02.pan.1 | pan | 50 настай хүний цээж өвдөж эсвэл дараад,<br>хүйтэн хөлс гарлаа. Чи эхлээд юу хийх вэ? | 40 / 41 | A 50-year-old's chest hurts or feels pressed, and a cold sweat has come. What do you do first? Second pass, QA finding 2: two BODY lines, as the question layout holds (C.2a; SCENES asks for "one line of text", which cannot hold the case). "Another person" is said by the age (Dorj is 52); 50 is a design value. The answers are SENTENCE answers (39) | F-135, F-159 | G-156*, G-078 | PROV |
| S5-02.ans.1 | ans | Түргэн тусламж дуудах: {EMERGENCY_NUMBER} | 26 with «103» | Call the ambulance: 103 (same string as S3-06.ans.1; the three answers of S5-02 are SENTENCE answers, C.2a budget 4: 39) | F-137, F-138 | G-152, G-153, G-154 | final |
| S5-02.ans.2 | ans | Ус өгөөд амраах | 15 | Give water and let them rest | - | - | final |
| S5-02.ans.3 | ans | Өнгөрөх эсэхийг хүлээх | 22 | Wait and see if it passes (no duration in the option) | - | - | final |
| S5-02.fbr.1 | fbr | Өнгөрөх болов уу гэж бүү хүлээгээрэй.<br>Тэр даруй түргэн тусламж дуудаарай: {EMERGENCY_NUMBER} | 37 / 39 with «103» | THE LIFE MESSAGE, after any choice: do not wait to see if it passes. Call the ambulance at once: 103. It REPLACES the two question lines (UI-82, C.2a), so it has two lines (QA finding 2; the first draft put the number on a third line); the number stands last, alone after the colon (R-6); 39 with «112» too. No "do not drive there yourself" (F-137) | F-137, F-138 | G-153, G-154, G-152 | final |
| LIFE.ttl.1 | ttl | Шигдээсийн шинж тэмдэг | 22 | Optional "more" pages: signs of a heart attack | F-135 | G-079 | final |
| LIFE.pan.1 | pan | Цээжээр өвдөх, эсвэл дараад, шахаад<br>байх мэт мэдрэмж.<br>Өвдөлт гар, мөр, эрүү, нуруу руу дамжих. | 35 / 17 / 40 | Page 1: pain in the chest, or a feeling of pressing or squeezing. Pain spreading to arm, shoulder, jaw or back. | F-135, F-174 | G-156* | PROV |
| LIFE.pan.2 | pan | Амьсгаадах, хүйтэн хөлс гарах,<br>дотор муухайрах.<br>Хүн бүрд бүх шинж илэрдэггүй. | 30 / 16 / 29 | Page 2: short of breath, cold sweat, feeling sick. Not everyone has all of the signs. | F-135 | G-156* | PROV |
| LIFE.pan.3 | pan | Зарим хүн цээжний өвдөлтгүй шигдээс болдог:<br>эмэгтэйчүүд арай олонтой. Гэхдээ хэнд ч<br>цээжээр өвдөх, дарах нь хамгийн түгээмэл. | 43 / 39 / 41 | Page 3: some people have a heart attack without chest pain: women somewhat more often. But in everyone chest pain or pressure is the most common. | F-135, F-136 | G-156*, G-078 | PROV |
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
| LOG.simp.6 | log | Хоёр өөр өсгөлт ашигласан.<br>Артерид гэрэлгүй: гэрлийг бид нэмсэн. | 26 / 37 | Two different magnifications were used. There is no light inside an artery: we added the light. | F-143, F-155 | G-124, G-022 | final |
| LOG.simp.7 | log | Өнгийг ялгахад зориулж нэмсэн.<br>Зарим хэмжээг зураач ойролцоолж авсан. | 30 / 38 | Colours were added to tell things apart. Some sizes were estimated by the artist. (X-12; both are the labels the two Unverifiable rows allow) | F-025(label), F-084(label) | - | final |
| LOG.simp.8 | log | Урсгал энгийн дүрмээр: голд хурдан,<br>хананд удаан. Бүрэн тооцоолол биш. | 35 / 34 | The flow followed a simple rule: fast in the middle, slow at the wall. Not a full calculation. (simplification 32) | F-049 | G-054 | final |
| LOG.simp.9 | log | Цагаан эс хайхад нэгийг ойр өнгөрүүлсэн.<br>Харьцаа хэвээр: 700 орчим улаан эсэд 1. | 40 / 39 | While you searched for a white cell we let one pass near you. The ratio stayed: 1 for about 700 red cells. (simplification 30; "about" restored, QA 3.2) | F-015 | G-006 | final |
| LOG.simp.10 | log | Зүрхний цохилтыг бодит хурдаар, нэг жигд<br>сонсгосон. Шигдээсийн үед зүрх ихэвчлэн<br>цохилсоор байдаг. | 40 / 39 / 17 | The heartbeat was played at real speed and at one steady rate. During a heart attack the heart usually goes on beating. ("usually" is required; SQ-23: this page and S1-01.cap.3 carry "real speed") | F-164, F-152 | G-045, G-079 | final |
| LOG.simp.11 | log | Хүн артери дотор суугаад чагнаж чадахгүй.<br>Энд байгаа бүх дууг компьютер үүсгэсэн;<br>нэгийг нь ч биеэс бичиж аваагүй. | 41 / 39 / 32 | No person can sit inside an artery and listen. Every sound here was made by the computer; none was recorded from a body. (F-166 as corrected by R10) | F-166 | G-022 | final |
| LOG.simp.12 | log | Шигдээс ийм бүлэнгүйгээр ч болж болно.<br>Энэ түүхэнд эмчилгээ бүрэн үр дүнтэй болов;<br>бодит амьдралд үргэлж тийм байдаггүй. | 38 / 43 / 37 | What the story leaves out: a heart attack can also happen without such a clot. In this story the treatment works completely; in real life it does not always. | F-113, F-127 | G-079, G-086 | final |
| LOG.simp.13 | log | Дорж бол зохиомол хүн. Түүний түүх<br>ердийн боловч бодит биш. | 34 / 24 | Dorj is an invented person. His story is typical, not real. (simplification 25) | - | - | final |
| LOG.simp.14 | log | Орхисон зүйлс: хананы лугшилт,<br>эмчилгээний хүндрэл гэх мэт. | 30 / 28 | Left out (X-13): the pulsing of the wall, complications of treatment, and more. Second pass: "the drug on the stent" moved to the teacher guide - the jury demo has no stent step, so this page would have named the stent with no first use (QA finding 3; ruling R-9) | F-152, F-123 | - | final |
| LOG.simp.15 | log | Зарим зүйлийг хүний титэм судсанд биш,<br>хоолой, хулгана, амьтны венд ажигласан.<br>Булчингийн цагийг амьтанд хэмжсэн. | 38 / 39 / 34 | Measured elsewhere (added, QA finding 9): some things were observed not in a human coronary artery but in tubes, in mice, in animal veins. The muscle clock was measured in animals. Covers the strip notes and labels NOTE.note.3 (tubes), S2-04.cap.3 (mice; was NOTE.note.10), NOTE.note.15 (animal veins) and NOTE.note.11 (animal experiments) | F-056, F-062, F-063(label), F-114 | G-026, G-023 | final |
| LOG.simp.16 | log | Бүрхүүл хэр хурдан хагардгийг мэдэхгүй.<br>Хэмжилтийн хооронд бүлэнг бид зурсан. | 39 / 37 | Not known, drawn by us (added, QA finding 9): how fast a cap cracks is not known. Between the measurements we drew the clot. Covers NOTE.note.19 and NOTE.note.21 | F-099, F-154, F-103 | G-071*, G-086 | PROV |
| LOG.simp.17 | log | Барьдаг уургийг шугамаар томруулж зурсан.<br>Өнгө солигдох нь химийн өөрчлөлтийн тэмдэг. | 41 / 43 | Drawn as symbols (added, QA finding 9): the catching protein is drawn enlarged, as a line. A colour change is a symbol for a chemical change. Covers NOTE.note.20 and NOTE.note.18 (the second line only if that colour change is used in Scene 2) | F-101, F-072 | G-125 | final |

## 15. Additions to sections 3 and 5 (rulings on SQ-23 and SQ-24; science review labels)

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| CALM.pan.3 | pan | Дэлгэц түр зогссон.<br>Доржийн зүрх цохилсоор байна. | 19 / 29 | SQ-24, as SCENES I.7 D rules it: ALWAYS on every calm panel from S3-05 to the end of S4-06 - the calm view (below CALM.pan.1's two lines) and the calm pause C2-01 (below C2-01.pan.1) - not only if a pilot shows a misreading: the monitor is paused. Dorj's heart goes on beating. Not in the diagram route S3-91, whose monitor stays LIVE (page 4 says line 2 itself). The monitor is drawn with a pause mark and a frozen, dimmed trace; a flat line is drawn nowhere | F-164 | - | final |
| TAG.tag.3 | tag | Урсгалыг хараахан хэмжээгүй | 27 | RESERVE (instruments carry no words): flow not measured yet - the state of the flow indicator between the first balloon and the contrast run; drawn as an empty, dashed bar, never as zero | F-127 | G-051 | final |
| S1-05.fig.1 | fig | Бэлдмэл дээр эс хавтгайрч, будагдсан.<br>Урсаж буй цусанд арай жижиг, будаггүй. | 37 / 38 | X-06, the two lines under the stain FIGURE page of S1-05 (F-022 as amended, A-7; was S1-05.note.1 in three lines, QA 5a): on the slide the cell is flattened and dyed. In flowing blood it is somewhat smaller and has no dye. (NOTE.note.4 is its strip short form) | F-022, F-020 | G-135, G-136 | final |
| S1-04.fbr.2 | fbr | Энд зурсанд ч 700 орчим улаан эсэд<br>1 цагаан эс ногдоно. | 34 / 20 | Card line after the find (simplification 30, review FM-10): among what is drawn here, too, there is 1 white cell for about 700 red cells. ("about" restored, QA 3.2; "the cells drawn" became "what is drawn": the drawn group includes platelets, Ruling P point 4, QA 7.2) | F-015 | G-005, G-006 | final |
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
| P4b | S4-07.pan.1 | S4-07.ans.1-3 | PRED.fbr.1 | S4-07.pan.2 (with PRED.tmpl.1 above it) |
| (P5 retired) | S5-03 is a question with a key since SCENES' third revision: S5-03.pan.1, cards S5-03.card.1-3, feedback S5-03.fbr.1 after any choice | - | - | - |

Every prediction: hint 1 and hint 3 are PRED.h1.1 «Таамаглахад л болно: буруу хариулт үгүй.» (UI-86); "Skip step" is
never outlined in a prediction. P3b's "you saw" line S3-06.fbr.1 follows the three clock captions and ends in the call
sentence (FACTS ruling on P3b). On the jury demo P3b is not asked.

Pre / post questions Q1 to Q6: not in this file (SCENES E.1 holds intents; the wording belongs to `docs/lesson/WORKSHEET.md`).

## 17. Counts

446 strings after the second pass (hand tally: 431 - 12 withdrawn + 27 added; the QA scripts must recount). By kind:
pan 77, cap 59, card 35, btn 34, fbr 34, ans 29, note 26, log 21, h1 20, fld 19, menu 15, fbw 15, tch 14, ttl 13,
call 12, sys 10, fig 6, tmpl 4, tag 3 (reserve, not shown). OVER budget: 0 (section 18). PROVISIONAL-human: 91 (a
provisional glossary word is used); the other 355 are final-pending-human. All 446 await the human read.

Withdrawn ids (never reused; the numbering gaps are deliberate): BAR.btn.4 (now the hint BAR.h1.1), MENU.menu.15 (now
the switch of MENU.menu.14), NOTE.note.10 (now the caption S2-04.cap.3), NOTE.note.16 (one note at a time; FACTS F-153
as amended), S1-05.note.1, S2-07.note.1, S2-07.note.2, S2-09.note.1, S4-06.note.1 (now the figure lines S1-05.fig.1,
S2-07.fig.1, S2-09.fig.1, S4-06.fig.1), S2-03.cap.2 and .cap.3 (now the mechanism figure S2-03.fig.1 and .fig.2),
S5-03.card.4 (S5-03 redesigned).

## 18. Strings OVER budget (the interaction engineer settles these)

After the second pass NO row is over its UI_RULES C.2a budget and no row is marked OVER. How each first-draft OVER row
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

Conditions that remain (for the UI owner, xr-interaction-engineer):
- Strip row 1 at F = 10 000 together with N of 1 000 or more is 37-39 characters, over 36 (section 5).
- The calm panel of Scene 3 has two buttons (NAV.btn.3 + CALM.btn.1 = 19 of 22), while the system layout allows one.
- LA.btn.1 + LA.btn.2 = 23 of the 22 of a button row: proposed as two list rows (24 each).
- Figure pages that carry a picture and two lines: S2-03 (two pages), S2-07 page 2, S2-09, S4-06 (pages 1 and 2), S1-05.
- Callouts now break into two lines where they were 18 (NOTE.call.1, S4-03.call.1, S5-04.call.1, S5-04.call.3).

Lines at the edge (within 2 characters of the C.2a budget, BODY 43 fit / plan 40; hand counts - check these first with
`audit:text-fits`): SH.sys.4 (43), CALM.pan.2 (42), S0-04.pan.1 (43), S0-04.h1.1 (43), S0-05.pan.1 (43), S0-06.cap.1
(43), S0-06.fbr.1 (41), S1-01.cap.2 (41), S1-01.cap.3 (41 at «10 000»), S1-02.fbw.1 (41), S1-09.pan.1 (43),
S2-01.cap.1 (43), S2-02.pan.1 (43), S2-03.cap.1 (43), S2-04.h1.1 (43), S2-07.fig.1 (41), S2-09.pan.1 (43),
S3-03.cap.3 (43), S3-06.pan.3 (41), S3-06.pan.4 (42), S3-07.pan.1 (43), S4-01.cap.1 (43), S4-06.fig.1 (42),
S4-06.pan.1 (41), S4-06.pan.2 (43), S4-09.pan.1 (42), S5-01.fbw.1 (43), S5-02.pan.1 (41), C2-01.pan.1 (43), LIFE.pan.3
(43), LOG.simp.4 (43), LOG.simp.12 (43), LOG.simp.17 (43), NOTE.note.18 (43 of the note plan 44), MENU.menu.8 (24 of
24), S2-07.btn.1 (22 of 24), S5-03.card.2 (11 of 11), S1-06.card.3 (11 of 11); S2-06 callout wording if used as a
callout («8 улаан эсийн зузаан», 20: over 17 - it must break into two lines).

## 19. Strings that use a PROVISIONAL word (by glossary row)

| Glossary row | Word | Where |
|---|---|---|
| G-019 | «идэвхжсэн ялтас» | S3-03.fbr.1 |
| G-071 | «бүрхүүл» (cap) | S2-05.cap.3, .cap.4, S2-06.pan.2, .cap.2, S2-90.pan.2, S3-01.pan.1, S3-02.pan.1, S3-03.cap.2, S3-91.pan.1, S5-01.card.2, NOTE.note.19, LOG.simp.16 |
| G-073 | «нимгэн бүрхүүл» | S2-06.pan.2 (through G-071) |
| G-081 | «сорви» | S4-06.pan.1, S4-06.call.1, NOTE.call.5, TCH.tch.4 |
| G-128 | «мкм» | STRIP.fld.scale.1, S0-06.cap.5, .pan.1, .fbr.1, S2-06.cap.2 |
| G-129, G-130 | «удаан / удаашруулсан», «хурдасгасан / хурдан» | STRIP.fld.time.3, .5, .6, NOTE.note.23, .26, S1-01.cap.3, S2-03.cap.1, LOG.simp.3, TAG.tag.2 |
| G-169 | «задлан шинжилгээ» (autopsy; added in the second pass) | S3-07.pan.2 |
| G-138 | «таних багаж» | S1-02.cap.1 |
| G-144, G-145, G-147, G-148 | menu, rest, start / continue / exit, virtual environment | SH.*, LA.*, BAR.btn.1, NAV.btn.3, MENU.ttl.1, MENU.menu.1, C1-01.ttl.1, TCH.tmpl.2 |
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
- T-11 S1-07.cap.3: «Тэрбум тэрбумаараа давхцахаар цус улаан». Natural Mongolian?
- T-12 S0-04.fbr.1, .fbr.2: the long artery name and the gloss of «өмнөд». Keep, or use «зүүн титэм судас» only?
- T-13 All interface words of G-157 to G-167 (bulk tick): «виртуал шил», «удирдлага», «үзэгдэл», «голлуулах», «тэмдэгт шугам».
- T-14 Patient name «Дорж», age 52, and the line "an invented person": acceptable?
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

## 21. Strings a physician must read

- S3-06.pan.1 (F-113 against F-168: "most cases that have been studied"; heart attack without such a clot); S3-90.pan.2
  (the same sentence on the teacher-skip route).
- S3-06.cap.1 to .cap.3, S3-06.fbr.1, S3-06.pan.4, NOTE.note.11 (the animal-experiment timeline as said to a lay person;
  the P3b feedback now ends "So call the ambulance first"; the one-page skip form compresses the three captions).
- S3-06.pan.3, S5-02.pan.1, LIFE.pan.1 to .3 (public wording of the signs; "women somewhat more often").
- S5-02.fbr.1, S3-06.ans.1 (the life message; whether "do not drive there yourself" may be added for Mongolia; 103 against 112).
- S3-06.fbw.1 ("if the pain is mild one may feel like waiting"; "early help saves more muscle").
- S3-07.pan.2 (erosion: "about 1 clot in 3"; «задлан шинжилгээгээр», autopsy, restored as the scope word).
- S4-02.fbr.1 ("usually" the wrist), S4-03.call.1 ("the route usually from the wrist"), S4-04.cap.3 (15-30 seconds),
  S4-05.cap.2 (about 10-16 times air pressure), S4-05.pan.1 (stent "(тэлэгч)").
- S4-06.cap.0 (the contrast agent described as "a liquid that shows up on the picture"; the word «тодосгогч бодис» is
  in the teacher guide only).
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
| S1-03 | 4 | S2-03 | 6 | S3-03 | 6 | S4-02 | 6 | S5-04 | 7 (+ LOG 18) |
| S1-04 | 5 | S2-04 | 11 | S3-04 | 4 | S4-03 | 8 | | |
| | | | | | | S4-04 | 9 | | |

All 50 step rows of SCENES have strings (second pass, hand tally): 295 step strings, 22 on the LIFE and LOG pages, 129
shared (shell and launch 17, controls and protocol 15, calm / system / limits 15, menu 17, teacher page 15, strip values
18, strip notes and legend 29, reserve tags 3) = 446. Steps also use the shared buttons NAV.* and the templates PRED.*.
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
  the strip's monitor note NOTE.note.25. SQ-24 - the monitor is drawn paused (pause mark, frozen dimmed trace), never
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

