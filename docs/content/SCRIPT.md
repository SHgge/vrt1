# SCRIPT (owner: biomedical-content-expert)

Status: DRAFT for GATE 1 - not read by a native speaker or a teacher
Written 2026-12-03 (T-004 step 2b) against `docs/lesson/SCENES.md` (commit 70d339e, 50 step rows; sections 1-8 were
written against 09930f1 and then checked against the reworded rows), `docs/content/FACTS.md` (176 rows: science-review
amendments A-1 to A-22 and the refute check R10 applied) and `docs/content/GLOSSARY.md` (commit cdcbf98, plus the rows
G-157 to G-168 and four row changes made for this file),
`docs/agent/UI_RULES.md` (budgets of UI-34, UI-46, UI-50, UI-52), `docs/art/ART_BIBLE.md` (register X-01 to X-14),
`docs/audio/SOUND_LIST.md` A.3 and `docs/research/S1-kinematic-flow-model.md` (C-01).

What this file is: every string a student (or the teacher, on the headset) can read, in Mongolian Cyrillic, with an
English gloss. It is the single source the code copies strings from. Nothing here is implemented.

Honest limits of this draft
- Every Mongolian line was written by an AI agent. No native speaker, teacher or physician has read one of them.
- Character counts were made BY HAND (spaces and punctuation included; a placeholder is counted with the example value
  named in the row or in "Placeholders"). A count can be wrong by one or two. The binding test is `audit:text-fits` with
  the real font (UI-34); lines within 2 characters of a budget are listed in "Lines at the edge" at the end.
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
  system message, `log` log page, `tmpl` template with a placeholder.
- Mongolian column: `<br>` is a line break written by the script (a newline in code; UI-35: no automatic wrapping).
- Len: characters per line, in order. Budgets: panel and caption line 45 (plan 40); title 28; button in a row of two
  12; stacked answer 26; card label line 8 (four cards) or 11 (three cards), two lines; callout 20; strip field 20;
  control bar 10. `OVER (+n)` = the correct wording is n characters over its budget; the shortest acceptable short
  form follows in the same cell after "SHORT:" with its own length.
- F / G: the FACTS row behind every number or factual claim; the GLOSSARY row of every term.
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
| `{Y}` | years of the patient's life that pass in one second of the running age-dial step (F-153 formula; one decimal place is not shown: rounded to a whole number or given in months) | `2` |
| `{R}` | replay factor of the clot, computed from the authored animation lengths (F-154 formula), two significant figures | `47` |
| `{FIT}`, `{n1}` to `{n3}` | random three-digit numbers of the fit check | `482` |
| `{P0}` ... `{P5}`, `{P1x}`, `{P2x}`, `{P3b}`, `{P4a}`, `{P4b}` | the label of the option the student chose | - |
| `{GAP}` | the gap of a recap sentence (drawn as a line; filled with the chosen word) | - |
| `{LOG_CODE}` | six digits in two groups of three | `123 456` |
| `{ROUTE}`, `{PAUSE}`, `{LAST}`, `{STOP}`, `{DONE}`, `{CALM}`, `{MIN}`, `{LENS}` | presets and counters of the teacher page | - |

## Rulings made while writing (binding for the code and the other documents)

R-1 Form of address and of commands. The student is addressed as «чи» (one young person; friendly), never «та», and
every instruction is in the friendly polite imperative «-аарай / -ээрэй / -оорой» («дараарай», «олоорой»), never the
bare stem («дар», «ол»). One exception for space: the armed skip label «Дахин дар» (control bar, 10 characters).
GLOSSARY section 3 is changed to say this. The teacher decides whether «та» and the textbook form «... уу» are wanted
instead (question T-1 below); the change would lengthen almost every instruction by 3 to 5 characters.

R-2 LDL. The abbreviation is NOT shown to the student, in any alphabet (UI-37: no Latin letter; GLOSSARY G-066). The
student reads «холестерин зөөвөрлөдөг жижиг хэсэг» at first use and «холестерины жижиг хэсэг» afterwards (short form
added to G-066). The SCENES extension label `[TERM: LDL]` of S2-03 is therefore not scripted. The teacher guide names
the particle once, with the abbreviation the national guideline prints for the blood value, «БНЛП», and the Latin
letters in brackets.

R-3 Thinning label (sim note S1, C-01). C-01 proposes "about 1 of N shown near you, fewer farther away; the haze
stands for the rest; in real blood you would see only about 10-40 cm ahead". Accepted in substance, placed in three
places because a strip field holds 20 characters: (a) the strip field `STRIP.fld.thin` gives the NEAR value only,
«{N} улаан эсээс 1»; (b) the caption of S1-07 says the sentence with "you see"; (c) the log pages `LOG.simp.1` to
`LOG.simp.3` carry all three clauses (near value, farther away fewer, the haze stands for the cells not drawn, 10-40 cm).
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
«20 орчим минут» of F-114, always inside "in animal experiments" and followed by the call line, the «15 орчим минут»
of the laboratory clot model (F-103) and the `{BEAT}` minutes of one slowed heartbeat (F-152).

R-6 The emergency number appears only as `{EMERGENCY_NUMBER}`, always alone after a colon or on a line of its own,
never with a case ending. No other row contains the digits.

R-7 New terms. A row that introduces a term for the first time says "NEW TERM" in the gloss; the term is set in weight
700 (UI-47). Where a first-use sentence did not fit the caption of its task step, it is a page of its own BEFORE the
task (S0-06, S2-03, S4-01, S4-02, S4-03, S4-04, S4-05): this adds seven page turns to the time plan (see the end).

R-8 Platelet (FACTS Ruling P). No row says «ялтас эс» or asks «аль эс». The question of S3-02 is "what sticks first";
the name question of the scanner is «Энэ юу вэ?» ("what is this?"). Log labels say «Таньсан зүйл», not "cells".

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
| LA.btn.1 | btn | Үргэлжлүүлэх | 12 | Continue (where you were) | - | G-147* | PROV |
| LA.btn.2 | btn | Шинэ сурагч | 11 | New student | - | G-160* | PROV |
| LA.pan.2 | pan | Өмнөх тэмдэглэл устана. Итгэлтэй байна уу? | 42 | The earlier log will be erased. Are you sure? | - | G-158* | PROV |
| LA.btn.3 | btn | Тийм | 4 | Yes | - | - | final |
| LA.btn.4 | btn | Үгүй | 4 | No | - | - | final |
| LA.tmpl.1 | tmpl | Тохиргоо: {ROUTE}, амралт {PAUSE} секунд | 34 | Presets in force: route, pause length (review LD-18). Route names: «бүтэн» full, «богино» short, «үзүүлэх» demo | - | G-145* | PROV |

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
| BAR.btn.1 | btn | Цэс рүү буцах | OVER (+3): 13. SHORT: «Цэс» 3 | Back to menu (control bar, budget 10) | - | G-144* | PROV |
| BAR.btn.2 | btn | Тайван горим | OVER (+2): 12. SHORT: «Тайван» 6 | Calm view (control bar) | - | G-157* | PROV |
| BAR.btn.3 | btn | Алхам алгасах | OVER (+3): 13. SHORT: «Алгасах» 7 | Skip step (control bar) | - | G-143 | final |
| BAR.btn.4 | btn | Дахин дар | 9 | Press again (the armed skip, UI-56) | - | - | final |
| NAV.btn.1 | btn | Дараах | 6 | Next | - | G-159* | PROV |
| NAV.btn.2 | btn | Буцах | 5 | Back | - | G-159* | PROV |
| NAV.btn.3 | btn | Үргэлжлүүлэх | 12 | Continue | - | G-147* | PROV |
| NAV.btn.4 | btn | Дуусгах | 7 | Finish | - | G-159* | PROV |
| NAV.btn.5 | btn | Тэмдэглэлд хадгалах | OVER (+7): 19. SHORT: «Хадгалах» 8 | Save to log (button in a row of two, budget 12) | - | G-158* | PROV |
| NAV.fbr.1 | fbr | Тэмдэглэлд хадгаллаа. | 21 | Saved to the log. | - | G-158* | PROV |
| PRED.fbr.1 | fbr | Тэмдэглэлд бичигдлээ. | 21 | Written to your log (UI-83; no right / wrong) | - | G-158* | PROV |
| PRED.tmpl.1 | tmpl | Чиний таамаглал: {P} | 17 + option | You predicted: ... | - | G-142 | final |
| PRED.tmpl.2 | tmpl | Чиний харсан нь: {SEEN} | 17 + text | You saw: ... | - | - | final |
| PRED.fbr.2 | fbr | Таамаглаагүй | 12 | No prediction (after a skip) | - | G-142 | final |

## 3. Calm view, system panels, time limits

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| CALM.ttl.1 | ttl | Тайван горим | 12 | Calm view | - | G-157* | PROV |
| CALM.pan.1 | pan | Энд хараарай. Тайван амьсгалаарай.<br>Энд юу ч хөдлөхгүй.<br>Бэлэн болмогцоо үргэлжлүүлээрэй. | 34 / 19 / 32 | Look here. Breathe calmly. Nothing moves here. Continue when you are ready. | - | - | final |
| CALM.pan.2 | pan | Засрахгүй бол шилээ тайлж, багшдаа хэлээрэй. | 44 | If it does not get better, take the headset off and tell your teacher. (added after 60 s, UI-24) | - | G-161* | PROV |
| CALM.btn.1 | btn | Зургаар үзэх | 12 | Watch as a diagram (second button, Scene 3 only; UI-24) | - | - | final |
| SYS.sys.1 | sys | Удирдлага харагдахгүй байна.<br>Удирдлагаа гартаа аваарай. | 28 / 26 | No controller is seen. Pick up your controller. (UI-23) | - | G-162* | PROV |
| SYS.sys.2 | sys | Түр хүлээгээрэй. Хөдлөлгүй суугаарай. | 37 | Wait a moment. Sit still. (head tracking lost) | - | - | final |
| SYS.sys.3 | sys | Суудалдаа налж суугаарай. | 25 | Sit back in your seat. (UI-109, caption line) | - | - | final |
| SYS.ttl.1 | ttl | Эргээд тавтай морил | 19 | Welcome back (UI-96) | - | - | final |
| SYS.sys.4 | sys | Энэ алхам эхнээсээ эхэлнэ. | 26 | This step starts again from its beginning. | - | G-143 | final |
| WRAP.pan.1 | pan | Хичээл дуусах дөхлөө.<br>Одоо хамгийн чухал хэсгийг үзнэ. | 21 / 32 | The lesson is nearly over. Now you will see the most important part. (28-minute notice, SCENES G-24) | - | - | final |
| WRAP.note.1 | note | Сүүлчийн хэсэг | 14 | Last part (the strip label UI-27 asks for instead; kept until G-24 is settled) | - | - | final |
| LIM.ttl.1 | ttl | Хичээл дууслаа | 14 | The lesson has ended (30-minute stop, UI-28) | - | - | final |
| LIM.pan.1 | pan | Виртуал шилээ аажуухан тайлаарай.<br>Чиний тэмдэглэлийн код: {LOG_CODE} | 33 / 32 | Take off the headset slowly. Your log code: ... | - | G-161*, G-158* | PROV |

## 4. Student menu and teacher page

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| MENU.ttl.1 | ttl | Цэс | 3 | Menu | - | G-144* | PROV |
| MENU.menu.1 | menu | Үргэлжлүүлэх | 12 | Continue where you were (first item) | - | G-147* | PROV |
| MENU.menu.2 | menu | Энэ үзэгдлийг дахин эхлэх | 25 | Start this scene again | - | G-163* | PROV |
| MENU.menu.3 | menu | Үзэгдэл сонгох | 14 | Choose a scene | - | G-163* | PROV |
| MENU.menu.4 | menu | Бэлтгэл | 7 | Scene 0: Preparation | - | - | final |
| MENU.menu.5 | menu | Эрүүл судасны урсгал | 20 | Scene 1: Flow in a healthy vessel | - | G-021, G-051 | final |
| MENU.menu.6 | menu | Олон жилийн хуримтлал | 21 | Scene 2: The build-up of many years | F-078 | G-067 | final |
| MENU.menu.7 | menu | Хагарлаас бүлэн хүртэл | 22 | Scene 3: From the rupture to the clot | F-112 | G-074, G-086 | final |
| MENU.menu.8 | menu | Гуурс, баллон, стент | 20 | Scene 4: Tube, balloon, stent | - | G-096, G-098, G-099 | final |
| MENU.menu.9 | menu | Дүгнэлт | 7 | Scene 5: Conclusion | - | - | final |
| MENU.menu.10 | menu | Голлуулах | 9 | Recentre | - | G-165* | PROV |
| MENU.menu.11 | menu | Дуу: хэвийн | 11 | Sound: normal | - | G-167* | PROV |
| MENU.menu.12 | menu | Дуу: намуухан | 13 | Sound: quiet | - | G-167* | PROV |
| MENU.menu.13 | menu | Дуу: унтраасан | 14 | Sound: off | - | G-167* | PROV |
| MENU.menu.14 | menu | Зүрхний цохилт: дуутай | 22 | Heartbeat: with sound | - | G-045, G-167* | PROV |
| MENU.menu.15 | menu | Зүрхний цохилт: зөвхөн дэлгэц | OVER (+3): 29. SHORT: «Зүрхний цохилт: дуугүй» 22 | Heartbeat: monitor only (SHORT: "silent") | - | G-045, G-167* | PROV |
| MENU.menu.16 | menu | Барихын оронд дарах | 19 | Tap instead of hold | - | G-167* | PROV |
| MENU.pan.1 | pan | Энэ үзэгдэл эхнээсээ эхэлнэ. | 28 | This scene will start from its beginning. (confirmation; buttons LA.btn.3, LA.btn.4) | - | G-163* | PROV |
| TCH.ttl.1 | ttl | Багшийн хуудас | 14 | Teacher page | - | G-164* | PROV |
| TCH.tmpl.1 | tch | Хувилбар: {ROUTE} | 10 + value | Route: full / short / demo («бүтэн», «богино», «үзүүлэх») | - | - | final |
| TCH.tch.1 | tch | 3-р үзэгдэл: үзэх | 17 | Scene 3: play | - | G-163* | PROV |
| TCH.tch.2 | tch | 3-р үзэгдэл: зургаар | 20 | Scene 3: as a diagram | - | G-163* | PROV |
| TCH.tch.3 | tch | 3-р үзэгдэл: алгасах | 20 | Scene 3: skip | - | G-163* | PROV |
| TCH.tmpl.2 | tch | Амралт: {PAUSE} секунд | 18 | Calm pause: 60 / 45 / 0 seconds | - | G-145* | PROV |
| TCH.tmpl.3 | tch | Сануулах: {LAST} минут | 18 | Wrap-up notice at: ... minutes (can only be lowered) | - | - | final |
| TCH.tmpl.4 | tch | Зогсоох: {STOP} минут | 17 | Stop at: ... minutes (can only be lowered) | - | - | final |
| TCH.tch.4 | tch | Нэг төгсгөл: сорви ижил | 23 | One ending: the scar is the same whatever the student chose (FACTS ruling 3 on G-07) | F-116 | G-081* | PROV |
| TCH.tch.5 | tch | Үзэгдэл рүү очих | 16 | Go to scene | - | G-163* | PROV |
| TCH.tmpl.5 | tch | Хийсэн алхам: {DONE} | 14 + value | Steps done: ... | - | G-143 | final |
| TCH.tmpl.6 | tch | Тайван горим: {CALM} удаа | 19 + value | Calm view: ... times | - | G-157* | PROV |
| TCH.tmpl.7 | tch | Зүүсэн хугацаа: {MIN} минут | 22 + value | Headset time: ... minutes | - | - | final |
| TCH.tch.6 | tch | Сүүлийн зургаан код | 19 | The last six codes | - | - | final |
| TCH.tmpl.8 | tch | Линзний байрлал: {LENS} | 17 + value | Lens position (only if the browser reports it) | - | - | final |

The teacher's two spoken class commands (SCENES F.2; said by the teacher, shown nowhere): «Цонхоо харанхуй болго»
("make your window dark") and «Цонхоо нээ» ("open your window"). They belong in the teacher guide.

## 5. Label strip: fields and notes

Fields (UI-52: four fields of at most 20 characters; every value is read from the running simulation).

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| STRIP.fld.mag | fld | Өсгөлт {MAG}× | 14 | Magnification 20 000× (also 1×, 10×, 100×, 1000×). Fallback without the sign: «{MAG} дахин өсгөсөн» 20 | F-143, F-156 | G-124 | final |
| STRIP.fld.scale.1 | fld | 1 м = бодит 50 мкм | 18 | Scale bar at 20 000×: 1 m here = 50 micrometres in reality. Fallback without «=»: «1 м нь бодит 50 мкм» 19 | F-143 | G-128* | PROV |
| STRIP.fld.scale.2 | fld | 1 м = бодит 1 мм | 16 | Scale bar at 1000× | F-156 | G-126 | final |
| STRIP.fld.scale.3 | fld | 1 м = бодит 1 см | 16 | Scale bar at 100× (Scene 4 model; the map of Scene 2) | F-155, F-156 | G-126 | final |
| STRIP.fld.scale.4 | fld | 1 м = бодит 10 см | 17 | Scale bar at 10× | F-156 | G-126 | final |
| STRIP.fld.scale.5 | fld | Бодит хэмжээ | 12 | Life size (1×; the picture of the coronary arteries in Scene 4) | F-155 | G-126 | final |
| STRIP.fld.time.1 | fld | Цаг зогссон | 11 | Time stopped | - | - | final |
| STRIP.fld.time.2 | fld | Бодит хурд | 10 | Real speed | F-040 | - | final |
| STRIP.fld.time.3 | fld | {F} орчим дахин удаан | OVER (+3): 23. SHORT: «{F} дахин удаан» 17 (only if the caption in view says «орчим») | About 5 000 times slower ("about" is required: FACTS F-151 as amended, A-5). Also the first clock of Scene 3 (capture of the first platelets), with NOTE.note.13 | F-151 | G-129* | PROV |
| STRIP.fld.time.4 | tmpl | 1 секунд = {Y} жил | 16 | Time-lapse of Scene 2: 1 second = Y years, computed from the authored length of the running dial step (1.7 at 10 years in 6 s: shown as «2 жил» or as «20 сар» - the build picks the unit that needs no decimal). The withdrawn "45 days" may appear nowhere | F-153 | G-130* | PROV |
| STRIP.fld.time.5 | tmpl | {R} орчим дахин хурдан | 19 | Replay of the clot: about R times faster, R computed (47 in the revised sim note; never a typed number) | F-154 | G-130* | PROV |
| STRIP.fld.time.6 | fld | Хурдасгасан: цагаар | 19 | Sped up: by hours (the muscle clock of S3-06) | F-154 | G-130* | PROV |
| STRIP.fld.time.7 | fld | Алхмыг товчилсон | 16 | Steps shortened (Scene 4: the real inflation lasts longer, F-123) | F-123 | - | final |
| STRIP.fld.thin.1 | fld | {N} улаан эсээс 1 | 17 | 1 of N red cells (near value; ruling R-3). With N = «1 100»: 19 | F-148 | G-131 | final |
| STRIP.fld.thin.2 | fld | Сийрэгжүүлээгүй | 15 | Not thinned (Scene 0 before cells are drawn) | - | G-131 | final |
| STRIP.fld.thin.3 | fld | Эс харагдахгүй | 14 | Cells not visible (Scene 4: "not applicable") | F-155 | - | final |

Notes (one at a time, SCENES rule 9; UI-52 gives no length: these are written to the 45 of a body line).

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| NOTE.note.1 | note | Гэрэл биднийх: артери дотор харанхуй. | 37 | X-01: the light is ours: it is dark inside an artery | - | G-022 | final |
| NOTE.note.2 | note | Улаан эсийн өнгийг тодруулж үзүүлэв. | 37 | X-04: the colour of the red cells is strengthened (only if the fallback palette is used) | F-008 | G-005 | final |
| NOTE.note.3 | note | Артерийн чинээ хоолойд хэмжсэн;<br>амьд титэм судсанд хэмжээгүй. | 31 / 29 | X-05, full text (science review AB-07: the second half is the half that matters): measured in artery-size tubes; not measured in a living coronary artery (during the test of S1-06). Two lines | F-056 | G-026 | final |
| NOTE.note.4 | note | Лабораторийн будаг: бодит өнгө биш. | 35 | X-06: laboratory dye: not the real colour | F-022 | G-132, G-135 | final |
| NOTE.note.5 | note | Холестерины хэсэг: {K} дахин том, өнгө нэмсэн. | OVER (+1) when {K} has three digits: 46. SHORT: «Холестерины хэсгийг {K} дахин томруулав.» 40 | X-07: cholesterol particles drawn K times larger, colour added (SHORT drops "colour added": then NOTE.note.9 must follow) | F-071 | G-066, G-125 | final |
| NOTE.note.6 | note | Фибриний утаслагийг {KF} дахин бүдүүн зурав. | 42 | X-08: fibrin threads drawn KF times thicker | F-109 | G-089 | final |
| NOTE.note.7 | note | Цусны урсгалыг нуусан. | 22 | Blood flow hidden (while a time-lapse or the replay runs) | - | G-051 | final |
| NOTE.note.8 | note | Өөр өсгөлт: эс энд харагдахгүй жижиг. | 37 | X-10, Scene 4 standing note: another magnification: cells are too small to see here | F-155 | G-124 | final |
| NOTE.note.9 | note | Өнгийг ялгахад зориулж нэмсэн. | 30 | Colours added to tell things apart (FACTS simplification 5) | F-025 | - | final |
| NOTE.note.10 | note | Хулганад ажигласан; хүний титэм судсанд<br>хэзээ ч зураглаагүй. | 39 / 20 | Seen in mice; never filmed in a human coronary artery (the sticking white cell of S2-04). Two lines: needs the note field to allow it, or it moves to the caption | F-062 | G-026 | final |
| NOTE.note.11 | note | Амьтны туршилтаар хэмжсэн; хүнд янз бүр. | 40 | Measured in animal experiments; in people it varies (the muscle clock of S3-06) | F-114 | - | final |
| NOTE.call.1 | call | Зүсэж, өнгө нэмсэн | 18 | X-09 callout on the cut-away: cut open; colours added | - | - | final |
| NOTE.call.2 | call | амьд | 4 | X-11 legend of the heart-muscle diagram: alive | F-114 | - | final |
| NOTE.call.3 | call | үхжсэн | 6 | X-11 legend: dead (necrosis) | F-114 | G-080 | final |
| NOTE.call.4 | call | аварсан | 7 | X-11 legend (S4-06): saved | F-116 | - | final |
| NOTE.call.5 | call | сорви | 5 | X-11 legend (S4-06): scar | F-128 | G-081* | PROV |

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
| S0-02.ttl.1 | ttl | Аль гараараа бичдэг вэ? | 23 | Which hand do you write with? | - | - | final |
| S0-02.pan.1 | pan | Удирдлагын цацрагийг товч руу чиглүүлж,<br>долоовор хурууны товчийг дараарай. | 40 / 34 | Point the ray of the controller at a button and press the button under your index finger. | - | G-162* | PROV |
| S0-02.btn.1 | btn | Зүүн гар | 8 | Left hand | - | - | final |
| S0-02.btn.2 | btn | Баруун гар | 10 | Right hand | - | - | final |
| S0-02.h1.1 | h1 | Цацраг товч дээр тусахад хүрээ гарна. | 37 | When the ray is on a button, an outline appears. | - | G-162* | PROV |
| S0-03.pan.1 | pan | Эрхий хурууны дугуй товчийг дарахад<br>тайван горим асна. Одоо дарж үзээрэй. | 35 / 37 | NEW TERM «тайван горим». Pressing the round button under your thumb turns on the calm view. Try it now. | - | G-157*, G-162* | PROV |
| S0-03.pan.2 | pan | Юу ч хөдлөхгүй. Дахин дарвал буцна. | 35 | (line added to the calm panel in this step) Nothing moves. Press again to go back. | - | - | final |
| S0-03.fbr.1 | fbr | Тайван горимыг хэдийд ч ашиглаж болно. | 38 | You can use the calm view at any time. | - | G-157* | PROV |
| S0-04.pan.1 | pan | Дорж, 52 настай. Ажил дээрээ цээжээр өвдөв.<br>Зохиомол хүн. Түүнд юу тохиолдсон бэ? | 43 / 37 | Dorj, aged 52. At work he had chest pain. An invented person. What has happened to him? | simplification 25 | G-078, G-123 | final |
| S0-04.card.1 | card | Нас: 52 | 7 | Patient card: age 52 | - | G-123 | final |
| S0-04.card.2 | card | Цээжээр өвдөх | 13 | Patient card: chest pain (a figure label, not a picture card: its budget is the UI owner's) | F-135 | G-078 | final |
| S0-04.cap.1 | cap | Титэм судас зүрхний булчинг цусаар хангадаг.<br>Зүрхний урд талаар уруудсан судсыг олоорой. | 44 / 43 | The coronary arteries supply the heart muscle with blood. Find the one that runs down the front of the heart. | F-027 | G-026, G-042 | final |
| S0-04.h1.1 | h1 | Зүрхний урд гадаргуу дээрх судсыг хараарай. | 43 | Look at the vessel on the front surface of the heart. | F-027 | G-038 | final |
| S0-04.fbw.1 | fbw | Энэ бол баруун титэм судас. Дахин хайгаарай. | 44 | This is the right coronary artery. Look again. | F-027 | G-026 | final |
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
| S0-06.pan.1 | pan | 1 мкм (микрометр) нь 1 мм-ийн мянганы нэг. | 42 | NEW TERM «мкм». 1 micrometre is one thousandth of 1 mm. (a page of its own after the last mark) | - | G-128* | PROV |
| S0-06.fbr.1 | fbr | Чиний харсан цэг бол энэ улаан эс.<br>Бодит өргөн нь 8 мкм орчим, энд 16 см. | 34 / 38 | The dot you saw is this red cell. Its real width is about 8 micrometres; here 16 cm. | F-002, F-144 | G-005, G-128* | PROV |
| S0-06.fbr.2 | fbr | Чиний таамаглал: {P0}<br>Чиний харсан нь: жижиг тавгийн чинээ. | 17 + option / 37 | You predicted: ... You saw: the size of a small plate. | F-144 | - | final |
| S0-06.h1.1 | h1 | Тохируулга дээр чиглүүлээд дараарай. | 36 | Aim at the dial and press. | - | G-139 | final |

## 7. Scene 1 - Flow in a healthy vessel

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| S1-01.cap.1 | cap | Цаг зогссон байна.<br>Цагийн тохируулгыг дарж, цусыг урсгаарай. | 18 / 41 | Time is stopped. Press the time dial and let the blood flow. | - | G-139 | final |
| S1-01.cap.2 | cap | Бодит хурд: нүд гүйцэхгүй хурдан.<br>Энд эс секундэд хэдэн зуун метр өнгөрнө. | 33 / 40 | Real speed: too fast for the eye. Here a cell passes at hundreds of metres per second. | F-149 | - | final |
| S1-01.cap.3 | cap | {F} орчим дахин удаан: эсийг дагаж болно.<br>Дэлгэц дээр зүрх бодит хурдаараа цохилно. | 43 / 41 | About 5 000 times slower: now a cell can be followed. On the monitor the heart beats at its real speed. (the two-clocks statement; by the ruling on SQ-23 this caption, not a tag on the instrument, carries the words "real speed") | F-151, F-152, F-164 | G-129* | PROV |
| S1-01.cap.4 | cap | Ийм удаан бол нэг цохилт {BEAT} минут болно. | 40 | At this slowness one heartbeat would take 71 minutes. (optional second page; the number follows `{F}`) | F-152 | G-045 | final |
| S1-01.h1.1 | h1 | Цагийн тохируулгыг дахин дараарай. | 34 | Press the time dial again. | - | G-139 | final |
| S1-02.cap.1 | cap | Нэг эс рүү чиглүүлээд дараарай:<br>таних багаж түүнийг зогсооно. | 31 / 29 | Aim at a cell and press: the scanner holds it still. | - | G-138* | PROV |
| S1-02.pan.1 | pan | Энэ юу вэ? | 10 | What is this? (the name question of every scan; never "which cell", ruling R-8) | - | - | final |
| S1-02.ans.1 | ans | Улаан эс | 8 | Red cell | - | G-005 | final |
| S1-02.ans.2 | ans | Цагаан эс | 9 | White cell | - | G-006 | final |
| S1-02.ans.3 | ans | Ялтас | 5 | Platelet | - | G-007 | final |
| S1-02.fbr.1 | fbr | Улаан эс: хүнхэр диск, бөөмгүй.<br>Хүчилтөрөгч зөөвөрлөдөг.<br>Ганцаараа бүдэг өнгөтэй, олуулаа улаан. | 31 / 24 / 39 | Red cell: a biconcave disc without a nucleus. It carries oxygen. Alone it is faintly coloured; many together are red. | F-001, F-010, F-008 | G-005, G-008, G-009, G-011 | final |
| S1-02.fbw.1 | fbw | Хэлбэрийг нь хараарай: хоёр талаасаа хонхор. | 44 | Look at its shape: dented on both sides. | F-001 | G-008 | final |
| S1-02.h1.1 | h1 | Дугуй диск хэлбэртэй эсийг сонгоорой. | 37 | Choose a cell shaped like a round disc. | F-001 | G-008 | final |
| S1-03.cap.1 | cap | Улаан эсээс хамаагүй жижгийг олоорой. | 37 | Find something much smaller than a red cell. | F-017 | G-005 | final |
| S1-03.fbr.1 | fbr | Ялтас (тромбоцит): бөөмгүй,<br>эсийн жижиг хэсэг.<br>Цус бүлэгнэхэд оролцдог. | 27 / 18 / 24 | Platelet (thrombocyte): without a nucleus, a small piece of a cell. It takes part in clotting. (the textbook's own sentence, Bio IX p. 62; Ruling P) | F-158, F-100 | G-007, G-087 | final |
| S1-03.fbw.1 | fbw | Хэмжээг хараарай: улаан эсийн талаас бага. | 42 | Look at the size: less than half of a red cell. | F-017, F-002 | G-005 | final |
| S1-03.h1.1 | h1 | Жижиг, зууван биеийг хайгаарай. | 31 | Look for a small, oval body. | F-017 | - | final |
| S1-04.cap.1 | cap | Нэг төрөл нь маш ховор. Олж чадах уу? | 37 | One kind is very rare. Can you find it? | F-015 | - | final |
| S1-04.h1.1 | h1 | Сум заасан зүгт бөөрөнхий эсийг хайгаарай. | 42 | Look for a round cell in the direction of the arrow. | F-020 | - | final |
| S1-04.fbr.1 | fbr | Цагаан эс: 700 улаан эс тутамд 1.<br>Биеийг өвчин үүсгэгчээс хамгаалдаг. | 33 / 35 | White cell: 1 for every 700 red cells. It defends the body against germs. | F-015, F-158 | G-006 | final |
| S1-04.fbw.1 | fbw | Хараарай: бөөрөнхий, гадаргуу нь барзгар. | 41 | Look: round, with a rough surface. | F-020, F-023 | G-038 | final |
| S1-05.cap.1 | cap | Гаднаас нь цагаан эсүүд адилхан харагдана.<br>Будагч бодис бөөмийг нь тод харуулдаг. | 42 / 38 | From outside, white cells look alike. A stain shows the nucleus clearly. (the target «Будах» is S1-05.btn.1) | F-022 | G-006, G-009, G-135 | final |
| S1-05.btn.1 | btn | Будах | 5 | Stain | - | G-135 | final |
| S1-05.pan.1 | pan | Энэ бол будсан бэлдмэл дээрх эс.<br>Аль бөөм нь таарч байна вэ? | 32 / 27 | This is the cell as on a stained slide. Which nucleus matches? | F-022 | G-009, G-136 | final |
| S1-05.card.1 | card | Хэсэгтэй<br>бөөм | 8 / 4 | Lobed nucleus | F-022 | G-009 | final |
| S1-05.card.2 | card | Бөөрөнхий<br>бөөм | 9 / 4 | Round nucleus (two cards: the budget per line is not given by UI-34; 9 would be over the 8 of four cards) | F-022 | G-009 | final |
| S1-05.fbr.1 | fbr | Энэ бол фагоцит: өвчин үүсгэгчийг<br>залгиж устгадаг цагаан эс.<br>Нэмэлт нэр: нейтрофил | 33 / 26 / 21 | This is a phagocyte: a white cell that swallows and destroys germs. Additional name: neutrophil (extension label, Q-32) | F-158, F-016 | G-012, G-013, G-015 | final |
| S1-05.fbr.2 | fbr | Нэмэлт нэр: моноцит | 19 | (third line instead, if the scanned cell is a monocyte) Additional name: monocyte | F-158 | G-016 | final |
| S1-05.fbw.1 | fbw | Бөөмийн хэлбэрийг дахин харьцуулаарай. | 37 | Compare the shape of the nucleus again. | F-022 | G-009 | final |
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
| S1-08.cap.1 | cap | Тэмдэгт шугамыг суллаж, ажиглаарай. | 36 | NEW TERM «тэмдэгт шугам». Release the marker line and watch. | - | G-166* | PROV |
| S1-08.fbr.1 | fbr | Чиний таамаглал: {P1x}<br>Цус судасны голд хурдан,<br>хананы дэргэд удаан урсдаг. | 17 + option / 24 / 27 | You predicted: ... Blood flows fast in the middle of the vessel and slowly near the wall. | F-049 | G-054 | final |
| S1-09.pan.1 | pan | Цусанд улаан эс маш олон, ялтас хаа сайгүй,<br>харин цагаан эс {GAP}. | 43 / 22 | Recap with a gap: In blood there are very many red cells, platelets are everywhere, but white cells are ... | F-015 | G-005, G-006, G-007 | final |
| S1-09.ans.1 | ans | ховор | 5 | rare (the right word) | F-015 | - | final |
| S1-09.ans.2 | ans | олон | 4 | many | - | - | final |
| S1-09.ans.3 | ans | байхгүй | 7 | absent | - | - | final |
| S1-09.fbw.1 | fbw | Хайхад хэр удсанаа санаарай. | 28 | Remember how long the search took. | - | - | final |
| S1-09.log.1 | log | Цус улаан эсээр дүүрэн.<br>Ялтас хаа сайгүй бий.<br>Цагаан эс ховор: 700 улаан эсэд 1. | 23 / 21 / 34 | Takeaway of Scene 1: Blood is full of red cells. Platelets are everywhere. White cells are rare: 1 for 700 red cells. | F-013, F-056, F-015 | G-005, G-006, G-007 | final |

## 8. Calm pause 1

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| C1-01.ttl.1 | ttl | Амралт | 6 | Rest break | - | G-145* | PROV |
| C1-01.pan.1 | pan | Нүдээ амраагаарай.<br>Бодоорой: энэ артери эрүүл байна.<br>Олон жилийн дараа юу өөрчлөгдөж болох вэ? | 18 / 33 / 41 | Rest your eyes. Think: this artery is healthy. What could change after many years? (button NAV.btn.3 after 45 s) | - | G-022 | final |

## 9. Scene 2 - The build-up of many years

Strip while a dial step runs: STRIP.fld.time.4 with NOTE.note.7 and NOTE.note.12; in the close-up of S2-04 the notes follow
the state of the cell (NOTE.note.10, .15, .16, .17). The age read-out shows digits only (15, 25, 35, 45, 52: design ages
inside F-159).

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| S2-01.cap.1 | cap | Тэр 15 настай, чамтай чацуу. Бие нь зүгээр.<br>Тэмдэглэсэн ханыг сонгож, дотор нь хараарай. | 43 / 44 | He is 15, your age. He feels fine. Choose the marked wall and look inside it. | F-077, F-159 | G-030, G-123 | final |
| S2-01.fbr.1 | fbr | Артерийн хана гурван давхраатай:<br>гадна, дунд, дотор давхраа. | 32 / 27 | The wall of an artery has three layers: outer, middle, inner. (revision of grade 8) | F-032 | G-031, G-032, G-033 | final |
| S2-01.fbr.2 | fbr | Дотор давхрааны эсийн доор аль хэдийн<br>хэдэн шар цэг байна: өөх. | 37 / 25 | NEW TERM «дотор давхрааны эс». Under the cells of the inner layer there are already a few yellow dots: fat. | F-035, F-077 | G-034, G-065 | final |
| S2-01.h1.1 | h1 | Ханын тэмдэглэсэн хэсэг рүү чиглүүлээрэй. | 41 | Aim at the marked part of the wall. | - | G-030 | final |
| S2-02.pan.1 | pan | Энэ ханад 30 жилийн турш өөх хуримтлагдана.<br>Судасны люмен яаж өөрчлөгдөх вэ? | 43 / 32 | P2. Fat will build up in this wall for 30 years. How will the lumen of the vessel change? | F-078 | G-037, G-065 | final |
| S2-02.card.1 | card | Жигд<br>нарийсна | 4 / 8 | It narrows steadily | - | G-061 | final |
| S2-02.card.2 | card | Бараг<br>хэвээр | 5 / 6 | Almost the same (the picture shows the wall bulging outward) | F-085 | - | final |
| S2-02.card.3 | card | Өргөснө | 7 | It widens | - | - | final |
| S2-03.pan.1 | pan | Цусанд холестерин зөөвөрлөдөг<br>жижиг хэсгүүд бий. Тэд улаан эсээс<br>350 дахин жижиг. | 29 / 35 / 16 | NEW TERM «холестерин зөөвөрлөдөг жижиг хэсэг» (a page of its own before the task; the name LDL is not shown, ruling R-2). In blood there are small particles that carry cholesterol. They are 350 times smaller than a red cell. | F-071 | G-064, G-066 | final |
| S2-03.cap.1 | cap | Насны тохируулгыг дарж, 10 жил урагшлаарай.<br>Хурдасгасан үед цусны урсгалыг нуусан. | 44 / 38 | Press the age dial and go 10 years forward. During the time-lapse the blood flow is hidden. | F-153, F-159 | G-130*, G-139 | PROV |
| S2-03.cap.2 | cap | Энд дотор давхраа бүтэн ч сул ажиллана.<br>Жижиг хэсгүүд эсээр нь дамжиж ханад үлдэнэ. | 40 / 43 | Here the inner layer is unbroken but works weakly. The small particles pass through its cells and stay in the wall. (never "slip under", never "healthy lining") | F-070, F-071 | G-033, G-066 | final |
| S2-03.cap.3 | cap | Шарх байх шаардлагагүй. | 23 | No wound is needed. | F-070 | - | final |
| S2-03.cap.4 | cap | Ханан дотор шар зурвас үүслээ.<br>Энэ бол өөхний хуримтлал (товруу). | 30 / 35 | NEW TERM «өөхний хуримтлал (товруу)». A yellow streak has formed inside the wall. This is a fat deposit (plaque). | F-077, F-078 | G-067 | final |
| S2-03.h1.1 | h1 | Насны тохируулгыг нэг удаа дараарай. | 36 | Press the age dial once. | - | G-139 | final |
| S2-04.pan.1 | pan | Хуримтлал дээгүүр цагаан эс өнхөрч, наалдлаа.<br>Чи энэ цагаан эс. Өөхийг цэвэрлээрэй. | 45 / 37 | Over the deposit a white cell has rolled and stuck. You are this white cell. Clean up the fat. (while the cell rolls the strip shows NOTE.note.10, .15 and .16) | F-062, F-073 | G-006, G-058, G-059 | final |
| S2-04.btn.1 | btn | Дотогш орох | 11 | Go in | F-158 | G-060 | final |
| S2-04.cap.1 | cap | Өөхний дусал бүр рүү чиглүүлж, залгиарай. | 41 | Aim at each droplet of fat and swallow it. | F-073 | G-013, G-065 | final |
| S2-04.cap.2 | cap | Залгих бүрд шинэ өөх нэмэгдсээр байна. | 39 | With every swallow more fat has arrived. | F-074 | G-013 | final |
| S2-04.fbr.1 | fbr | Залгих энэ үйлийг фагоцитоз гэдэг.<br>Нэмэлт нэр: макрофаг | 34 / 20 | This swallowing is called phagocytosis. Additional name: macrophage (extension label) | F-073, F-158 | G-013, G-017 | final |
| S2-04.btn.2 | btn | Ханаас гарах | 12 | Leave the wall | - | G-030 | final |
| S2-04.pan.2 | pan | Зөөж амжихаасаа илүү өөх ирсээр байна.<br>Эс энд үлдэж, бусад эсийг дуудна.<br>Хана улам зузаарна. | 38 / 33 / 19 | More fat keeps arriving than it can carry away. The cell stays here and calls other cells. The wall grows thicker. (never "cannot move", "trapped") | F-074 | G-065 | final |
| S2-04.fbr.2 | fbr | Энэ бол өөх залгисан цагаан эс. | 31 | This is a white cell that has swallowed fat. (the lesson's wording for the foam cell; no new word) | F-073 | G-018 | final |
| S2-04.h1.1 | h1 | Наалдсан цагаан эс рүү чиглүүлээд дараарай. | 44 | Aim at the white cell that has stuck and press. | - | G-059 | final |
| S2-05.cap.1 | cap | Насны тохируулгыг хоёр удаа дараарай. | 37 | Press the age dial twice. | - | G-139 | final |
| S2-05.cap.2 | cap | Ханан дотор зөөлөн өөхөн хэсэг томорно. | 39 | Mark 3: a soft fatty part grows inside the wall. | F-078, F-080 | G-072 | final |
| S2-05.cap.3 | cap | Түүнийг бүрхүүл хучлаа. Люменийг хараарай. | 42 | Mark 4. NEW TERM «бүрхүүл». A cap covers it. Look at the lumen. (never "firm"; the cap is never said or shown to thin) | F-079 | G-071*, G-037 | PROV |
| S2-05.cap.4 | cap | Бүрхүүл нь холбогч эдээс тогтоно. | 33 | The cap is made of connective tissue. (optional second line of the first use) | F-079 | G-071*, G-036 | PROV |
| S2-05.pan.1 | pan | Чиний таамаглал: {P2}<br>Люмен бараг өөрчлөгдөөгүй: хана гадагш<br>тэлсэн. Доржийн бие зүгээр хэвээр. | 17 + option / 38 / 34 | You predicted: ... The lumen is almost unchanged: the wall has stretched outward. Dorj still feels well. | F-085, F-065 | G-037, G-063 | final |
| S2-05.h1.1 | h1 | Насны тохируулгыг дахин дараарай. | 33 | Press the age dial again. | - | G-139 | final |
| S2-06.cap.1 | cap | Одоо люмен ч бас нарийслаа. | 28 | Now the lumen has narrowed too. | F-085 | G-037, G-061 | final |
| S2-06.pan.1 | pan | Аюул нь зөвхөн нарийслын хэмжээнд биш. | 39 | The danger is not only in how much it is narrowed. | F-092 | G-061 | final |
| S2-06.pan.2 | pan | Хуримтлал юунаас тогтох нь чухал:<br>нимгэн бүрхүүлийн доорх том, зөөлөн<br>өөхөн хэсэг. | 33 / 35 / 12 | What the deposit is made of matters: a big, soft fatty part under a thin cap. | F-092 | G-072, G-073* | PROV |
| S2-06.cap.2 | cap | Энэ бүрхүүл 65 мкм-ээс нимгэн:<br>8 орчим улаан эсийн зузаантай. | 31 / 31 | Inset: this cap is thinner than 65 micrometres: about as thick as 8 red cells. (a fact about this deposit at this age; nothing says it "became" thin) | F-086 | G-071*, G-128* | PROV |
| S2-07.ttl.1 | ttl | Эрсдэлт хүчин зүйл | 18 | Risk factors (the textbook term; "what raises the risk" would be «Эрсдэлийг юу нэмэгдүүлдэг вэ?», 29: over the title budget by 1) | F-130 | G-106 | final |
| S2-07.pan.1 | pan | 15 настайд нь нэг зүйлийг өөрчилж,<br>цагийг дахин гүйлгээрэй. | 34 / 24 | Change one thing in his life at 15 and run the clock again. | F-131 | - | final |
| S2-07.card.1 | card | Тамхи<br>татах | 5 / 5 | Smoking | F-130 | G-107 | final |
| S2-07.card.2 | card | Давс | 4 | Salt | F-130 | G-116 | final |
| S2-07.card.3 | card | Дасгал<br>хөдөлгөөн | OVER (+1): 6 / 9. SHORT: «Дасгал» 6 | Exercise | F-130 | G-114 | final |
| S2-07.card.4 | card | Удамшил | 7 | Heredity (drawn lock: cannot be switched) | F-132 | G-118 | final |
| S2-07.btn.1 | btn | Өнөөдөр хүртэл гүйлгэх | OVER (+10): 22. SHORT: «Гүйлгэх» 7 | Run to today (the page turn of the card layout) | - | - | final |
| S2-07.call.1 | call | Доржийн зам | 11 | His path | - | - | final |
| S2-07.call.2 | call | Өөр зам | 7 | Another path | - | - | final |
| S2-07.note.1 | note | Загвар: чиглэл нь бодит, хэмжээ нь жишээ. | 41 | Model: the direction is real, the size is an illustration. | F-097 | G-133 | final |
| S2-07.note.2 | note | Нэг хүний хуримтлалыг хэн ч тооцож чадахгүй.<br>Эдгээр эрсдэлийг дунджаар өсгөж, бууруулна. | 45 / 43 | Nobody can calculate one person's deposit. These raise or lower the risk on average. (the fixed label of F-097) | F-097, F-131 | G-067 | final |
| S2-07.pan.2 | pan | Удамшлыг өөрчилж болохгүй.<br>Гэр бүлийнхээ өвчнийг мэдэж, үзлэгт<br>хамрагдах шалтгаан энэ. | 26 / 35 / 23 | Heredity cannot be changed. That is a reason to know the illnesses in your family and to get checked. (no blame) | F-132 | G-118 | final |
| S2-07.pan.3 | pan | Эрт үеийн өөрчлөлт эргэж багасаж болно,<br>хожуу үеийн хуримтлалыг удаашруулж болно. | 39 / 41 | Early changes can shrink again, and later deposits can be slowed. (optional closing line; the hopeful half of the message) | F-134 | G-067 | final |
| S2-07.h1.1 | h1 | Нэг картыг дарж, сольж үзээрэй. | 31 | Press a card and try switching it. | - | - | final |
| S2-08.pan.1 | pan | Хуримтлал олон арван жил ханан дотор<br>томорч, люмен {GAP} нарийсдаг. | 37 / 25 + gap | Recap with a gap: the deposit grows inside the wall for decades, and the lumen narrows ... | F-085 | G-037, G-067 | final |
| S2-08.ans.1 | ans | хожуу | 5 | late (the right word) | F-085 | - | final |
| S2-08.ans.2 | ans | эрт | 3 | early | - | - | final |
| S2-08.ans.3 | ans | шууд | 4 | at once | - | - | final |
| S2-08.fbw.1 | fbw | Зүсэлтийн зураг дээрх люменийг санаарай. | 40 | Remember the lumen on the cross-section picture. | F-085 | G-037 | final |
| S2-08.log.1 | log | Өөхний хуримтлал олон арван жил ханан<br>дотор томордог. Люмен хожуу нарийсдаг.<br>Хүн юу ч мэдрэхгүй байж болно. | 37 / 38 / 29 | Takeaway of Scene 2: a fat deposit grows inside the wall for decades. The lumen narrows late. A person may feel nothing. | F-085, F-065 | G-067, G-037 | final |
| S2-09.pan.1 | pan | Хуримтлал хаана хамгийн амархан эхэлдэг вэ? | 44 | P2x (EXTRA). Where does a deposit start most easily? | F-052 | G-067 | final |
| S2-09.ans.1 | ans | Шулуун хэсэгт | 13 | In a straight part | - | - | final |
| S2-09.ans.2 | ans | Салааны гадна ханад | 19 | At the outer wall of a branch | F-052 | G-039 | final |
| S2-09.ans.3 | ans | Салааны заагт | 13 | At the dividing edge of the branch | - | G-039 | final |
| S2-09.cap.1 | cap | Салаан дээр тэмдэгт шугамыг суллаарай. | 38 | Release the marker line at the branch. | - | G-166*, G-039 | PROV |
| S2-09.fbr.1 | fbr | Чиний таамаглал: {P2x}<br>Салааны гадна ханад урсгал удааширч,<br>чиглэлээ байнга өөрчилдөг. Тэнд эхэлдэг. | 17 + option / 37 / 40 | You predicted: ... At the outer wall of a branch the flow slows and keeps changing direction. That is where it starts. | F-051, F-052 | G-055 | final |
| S2-09.note.1 | note | Зураг: хүний титэм судсыг судалсны дагуу<br>зурсан; тооцоолол биш. | 40 / 22 | Label of the branch diagram (A-16; not "casts"): a drawing after studies of human coronary arteries; not a calculation. (the scope words "made transparent after death" are in the teacher guide) | F-052 | G-026 | final |
| S2-90.pan.1 | pan | 37 жилийн дараа: нимгэн бүрхүүлийн<br>доор, ханан дотор өөх хуримтлагджээ. | 34 / 36 | Short-route bridge: 37 years later: fat has built up inside the wall, under a thin cap. (SCENES says "forty years"; 15 to 52 is 37) | F-078, F-086 | G-071*, G-065 | PROV |

Notes of the label strip that Scene 2 adds (same rules as section 5)

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| NOTE.note.12 | note | Ердийн нас; хүн бүрд хурдан, удаан өөр. | 39 | Beside the age read-out: typical ages; in each person it goes faster or slower. | F-159 | G-123 | final |
| NOTE.note.14 | note | Цэг бүр маш олон хэсгийг төлөөлнө. | 34 | Each dot stands for very many particles. (simplification 31; no number) | F-071 | G-066 | final |
| NOTE.note.15 | note | Өнхрөх хурдыг амьтны жижиг венээс авсан. | 40 | X-15, second label while the white cell rolls: rolling speed taken from small veins of animals. | F-063 | G-023, G-058 | final |
| NOTE.note.16 | note | Ойролцоогоор бодит хурд | 23 | X-17, time note ONLY while the cell rolls: about real speed. | F-153 | - | final |
| NOTE.note.17 | note | Товчилсон: биед энэ нь хэдэн өдрөөс<br>хэдэн долоо хоног үргэлжилнэ. | 35 / 29 | X-17, from the moment the cell stops: shortened: in the body this takes days to weeks. | F-153, F-076 | - | final |
| NOTE.note.18 | note | Өнгөний өөрчлөлт нь химийн өөрчлөлтийн тэмдэг. | OVER (+1): 46. SHORT: «Өнгө солигдох нь химийн өөрчлөлтийн тэмдэг.» 43 | X-16: the colour change is a symbol for a chemical change (only if the particles change colour in the wall). | F-072 | - | final |

## 10. Scene 3 - From the rupture to the clot

Strip, one clock at a time (FACTS F-154 as amended): capture of the first platelets = STRIP.fld.time.3 + NOTE.note.13; the
tear = no time field value («Загвар хөдөлгөөн» in the field, NOTE.note.19 as the note); growth of the clot =
STRIP.fld.time.5 + NOTE.note.7; the muscle clock = STRIP.fld.time.6 + NOTE.note.11. The clock switches to the replay
BEFORE the platelets change shape.

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| S3-01.ttl.1 | ttl | Хагарлаас бүлэн хүртэл | 22 | From the rupture to the clot (never "60 seconds", F-112) | F-112 | G-074, G-086 | final |
| S3-01.pan.1 | pan | Одоо бүрхүүл хагарч, цусны бүлэн<br>(тромб) үүснэ. Энэ бол загвар хөдөлгөөн.<br>Чиний өмнө хэн ч өвдөхгүй. | 32 / 40 / 26 | NEW TERM «цусны бүлэн (тромб)». Next the cap cracks and a blood clot (thrombus) forms. This is a model animation. Nobody is in pain in front of you. | F-099 | G-071*, G-074, G-086, G-133 | PROV |
| S3-01.btn.1 | btn | Энд үзэх | 8 | Watch it here | - | - | final |
| S3-01.btn.2 | btn | Зургаар үзэх | 12 | Watch it as a diagram (same string as CALM.btn.1) | - | - | final |
| S3-02.pan.1 | pan | Бүрхүүл хагарвал хагаралд хамгийн түрүүнд<br>юу наалдах вэ? | 41 / 14 | P3. If the cap cracks, what sticks to the crack first? ("what", never "which cell": Ruling P) | - | G-071*, G-074, G-059 | PROV |
| S3-02.card.1 | card | Улаан эс | 8 | Red cell | - | G-005 | final |
| S3-02.card.2 | card | Цагаан эс | 9 | White cell | - | G-006 | final |
| S3-02.card.3 | card | Ялтас | 5 | Platelet | - | G-007 | final |
| S3-03.cap.1 | cap | Цагийн тохируулгыг дарж, загвар<br>хөдөлгөөнийг эхлүүлээрэй. | 31 / 25 | Press the time dial and start the model animation. | - | G-139, G-133 | final |
| S3-03.cap.2 | cap | Бүрхүүл ирмэгээрээ хагарч, өөхөн хэсэг<br>цустай шүргэлцлээ. | 38 / 18 | The cap has cracked at its edge and the fatty part has met the blood. (a statement about this deposit; a general line says "usually at its edge") | F-099 | G-071*, G-072, G-074 | PROV |
| S3-03.cap.3 | cap | Наалдсан нэг ялтас руу чиглүүлээд дараарай. | 43 | Aim at one platelet that has stuck and press. | F-101 | G-007, G-059 | final |
| S3-03.fbr.1 | fbr | Идэвхжсэн ялтас: хэлбэрээ өөрчилж,<br>хананд зууралдлаа. | 34 / 18 | NEW TERM «идэвхжсэн ялтас». An activated platelet: it has changed shape and clings to the wall. (shown beside the smooth platelet of Scene 1) | F-018, F-101 | G-019* | PROV |
| S3-03.fbr.2 | fbr | Чиний таамаглал: {P3}<br>Ялтас хаа сайгүй, хананы дэргэд ч бий.<br>Тэд шарханд наалдахаар бүтсэн. | 17 + option / 38 / 30 | You predicted: ... Platelets are everywhere, also right at the wall. They are built to stick to a wound. (the fixed feedback of F-059) | F-059, F-056 | G-007 | final |
| S3-03.h1.1 | h1 | Цагийн тохируулгыг дахин дараарай. | 34 | Press the time dial again. (same string as S1-01.h1.1) | - | G-139 | final |
| S3-04.cap.1 | cap | Эхний бүлэн цайвар: ялтаснаас тогтсон. | 38 | DEEPEN. The first clot is pale: it is made of platelets. | F-107 | G-091 | final |
| S3-04.cap.2 | cap | Тохируулгыг дарж, хэдэн минут урагшлаарай. | 42 | Press the dial and go a few minutes forward. | F-103 | G-139 | final |
| S3-04.cap.3 | cap | Нэг утаслаг руу чиглүүлээд дараарай. | 36 | Aim at one thread and press. | - | G-089 | final |
| S3-04.fbr.1 | fbr | Фибриний утаслаг бүлэнг бэхэлнэ.<br>Цусны нэг уураг нарийн утаслаг болдог. | 33 / 38 | NEW TERM «фибрин». Threads of fibrin fasten the clot. A protein of the blood turns into fine threads. | F-106, F-109 | G-089, G-086 | final |
| S3-05.cap.1 | cap | Тохируулгыг дахин дарж, урагшлаарай. | 36 | Press the dial again and go forward. | - | G-139 | final |
| S3-05.cap.2 | cap | Улаан эсүүд утаслаг торонд баригдлаа.<br>Люмен бөглөрлөө. | 38 / 16 | Red cells are caught in the net of threads. The lumen is blocked. (the heart attack is not named here) | F-107, F-108 | G-090, G-062, G-092 | final |
| S3-05.cap.3 | cap | Лабораторийн загварт 15 орчим минут;<br>өвчтөнд хэдэн цагаас хэдэн өдөр. | 36 / 32 | Second page: about 15 minutes in a laboratory model; hours to days in a patient. | F-103, F-104 | G-133, G-151 | final |
| S3-05.cap.4 | cap | Ийм бүлэн задарч, дахин үүсэж ч болно.<br>Доржийн зүрх цохилсоор байна. | 39 / 29 | Such a clot can also break up and form again. Dorj's heart goes on beating. (a sentence about the invented patient: no "usually" needed) | F-104, F-164 | G-086 | final |
| S3-06.pan.1 | pan | Чи сонгодог зүрхний шигдээсийг (инфаркт)<br>харлаа: судлагдсан ихэнх тохиолдол ийм.<br>Ийм бүлэнгүйгээр ч шигдээс болж болно. | 40 / 39 / 38 | Part 1. NEW TERM «зүрхний шигдээс (инфаркт)». You have seen the classic heart attack (infarction): most cases that have been studied are like this. A heart attack can also happen without such a clot. (FN-52; said here once) | F-113, F-168 | G-079 | final |
| S3-06.pan.2 | pan | Бүлэнгийн цаадах булчин хүчилтөрөгчгүй<br>боллоо. Тэр хэзээ үхжих вэ? | 38 / 27 | Part 2, P3b. The muscle beyond the clot has no oxygen. When does it die? | F-114 | G-042, G-011, G-080 | final |
| S3-06.card.1 | card | Тэр дороо,<br>бүгд | 10 / 4 | All of it, at once | - | - | final |
| S3-06.card.2 | card | Аажмаар,<br>олон цаг | 8 / 8 | Not at once: gradually, for many hours (the key; no minutes on a card - CONFIRMED against F-114, F-115) | F-114, F-115 | - | final |
| S3-06.card.3 | card | Хоногийн<br>дараа | 8 / 5 | Only after a day | - | - | final |
| S3-06.cap.1 | cap | Амьтны туршилтад булчин эхний 20 орчим<br>минутад сэргэх боломжтой байсан. | 38 / 32 | Part 3, mark 1: in animal experiments the muscle could still recover during about the first 20 minutes. (the only place the number stands; never without the next two captions) | F-114 | G-042 | final |
| S3-06.cap.2 | cap | Түүний дараа эсүүд үхжинэ: ханын дотор<br>талаас гадагш, цаг цагаар. | 38 / 26 | Mark 2: after that, cells die - from the inner side of the wall outward, hour after hour. | F-114, F-115 | G-080 | final |
| S3-06.cap.3 | cap | Энэ цаг хэзээ эхэлснийг хэн ч мэдрэхгүй.<br>Тиймээс эхлээд дуудлага хийнэ. | 40 / 30 | Mark 3: nobody can feel when this clock started. So the call comes first. | F-114, F-137 | G-154 | final |
| S3-06.fbr.1 | fbr | Чиний таамаглал: {P3b}<br>Булчин тэр дороо үхжихгүй. Тиймээс<br>хурдан тусламж булчинг аварна. | 17 + option / 34 / 30 | You predicted: ... The muscle does not die at once. So fast help saves muscle. | F-114, F-116 | G-042 | final |
| S3-06.pan.3 | pan | Дорж цээжний голоор өвдөж, эсвэл дараад<br>байна, хүйтэн хөлс гарлаа.<br>Хажууд нь байгаа хүн юу хийх вэ? | 39 / 26 / 32 | Part 4. Dorj has pain or pressure in the middle of his chest, and a cold sweat. What should the person beside him do? | F-135 | G-156*, G-078 | PROV |
| S3-06.ans.1 | ans | Түргэн тусламж дуудах: {EMERGENCY_NUMBER} | 26 with «103» | Call the ambulance: 103 (the action line of G-154 in the dictionary form, which fits the 26 of an answer; the number alone after the colon) | F-138, F-137 | G-152, G-153, G-154 | final |
| S3-06.ans.2 | ans | Амраад хүлээх | 13 | Rest and wait | - | - | final |
| S3-06.fbw.1 | fbw | Хүлээмээр санагдаж болно: өвдөлт заримдаа<br>сул байдаг. Гэвч судсыг эрт нээх тусам<br>олон булчин аврагдана. | 41 / 38 / 22 | After "wait": one may feel like waiting: the pain is sometimes mild. But the earlier the artery is opened, the more muscle is saved. (no minutes; then the call is offered again. SCENES words it "many people wait, because the pain is unclear": "many people wait" has NO FACTS row, so the line says only what F-135 carries - a mild pressure counts too) | F-135, F-116 | G-042 | final |
| S3-06.fbr.2 | fbr | Дуудлага хийлээ. Түргэн тусламж ирж явна. | 41 | The call is made. The ambulance is on its way. | F-137 | G-153 | final |
| S3-06.h1.1 | h1 | Цагны тохируулгыг гурван удаа дараарай. | 39 | Press the clock dial three times. | - | G-139 | final |
| S3-07.pan.1 | pan | Хагаралд эхлээд {GAP} наалдаж, дараа нь<br>фибрин, улаан эс нэмэгдэн люменийг бөглөнө. | 34 + gap / 43 | Recap with a gap: first ... stick to the crack, then fibrin and red cells are added and block the lumen. | F-101, F-107 | G-074, G-089 | final |
| S3-07.ans.1 | ans | ялтас | 5 | platelets (the right word) | F-101 | G-007 | final |
| S3-07.ans.2 | ans | улаан эс | 8 | red cells | - | G-005 | final |
| S3-07.ans.3 | ans | цагаан эс | 9 | white cells | - | G-006 | final |
| S3-07.fbw.1 | fbw | Хагаралд наалдсан жижиг биеийг санаарай. | 41 | Remember the small body that stuck to the crack. | F-101 | G-074 | final |
| S3-07.log.1 | log | Хагаралд эхлээд ялтас, дараа нь фибрин,<br>улаан эс наалдана. Цус зогсоно.<br>Булчин олон цагийн турш үхжинэ. | 40 / 31 / 31 | Takeaway of Scene 3: first platelets, then fibrin and red cells stick to the crack. The blood stops. The muscle dies over many hours. | F-101, F-107, F-114 | G-007, G-089, G-080 | final |
| S3-07.btn.1 | btn | Нэмэлт | 6 | More | - | - | final |
| S3-07.pan.2 | pan | Шигдээс бүр хагарлаас эхэлдэггүй.<br>Эмгэг судлалын судалгаанд 3 бүлэнгийн 1 нь<br>хагаралгүй, элэгдсэн давхраан дээр байв. | 33 / 43 / 40 | "More" page: not every heart attack starts with a rupture. In pathology studies 1 clot in 3 lay on a worn lining without a rupture. (FACTS says "autopsy studies": «эмгэг судлалын» is the gentler true word; the teacher guide says autopsy) | F-098 | G-075, G-079 | final |
| S3-08.cap.1 | cap | Чангарсан бүлэнд улаан эсүүд олон талт<br>хэлбэртэй болтлоо шахагдсан байжээ. | 38 / 35 | EXTRA, OFF by default until the physician agrees. In clots that had pulled tight, red cells were found pressed into many-sided shapes. | F-111 | G-093 | final |
| S3-08.note.1 | note | Хожим (хугацаа тодорхойгүй) | 27 | X-14: later (time not known); never "much later" | F-111 | - | final |
| S3-90.pan.1 | pan | Бүлэн Доржийн артерийг бөглөлөө.<br>Хэн нэгэн түргэн тусламж дуудсан: {EMERGENCY_NUMBER}<br>Тэр эмнэлэг рүү явж байна. | 32 / 36 with «103» / 26 | Teacher-skip bridge: a clot has blocked Dorj's artery. Someone called the ambulance: 103. He is on the way to hospital. | F-113, F-138 | G-086, G-022, G-153 | final |
| S3-91.pan.1 | pan | Бүрхүүл ирмэгээрээ хагарлаа. | 28 | Diagram version, page 1: the cap cracked at its edge. | F-099 | G-071* | PROV |
| S3-91.pan.2 | pan | Ялтас наалдаж, цайвар бүлэн үүслээ. | 35 | Page 2: platelets stuck and a pale clot formed. | F-101, F-107 | G-007, G-091 | final |
| S3-91.pan.3 | pan | Фибрин, улаан эс нэмэгдэж, бүлэн улайлаа. | 41 | Page 3: fibrin and red cells were added and the clot turned red. | F-107, F-108 | G-089, G-092 | final |
| S3-91.pan.4 | pan | Люмен бөглөрч, цус зогслоо. | 27 | Page 4: the lumen is blocked and the blood has stopped. | F-113 | G-062 | final |

Notes of the label strip that Scene 3 adds

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| NOTE.note.13 | note | Ялтас хоорондын хүлээлтийг хассан. | 34 | With STRIP.fld.time.3 during the capture of the first platelets: waiting between platelets cut out. | F-154 | G-007 | final |
| NOTE.note.19 | note | Загвар хөдөлгөөн: бүрхүүл бодитоор хэр<br>хурдан хагардаг нь тодорхойгүй. | 38 / 31 | During the tear: model animation: how fast a real cap tears is not known. Time field then reads «Загвар хөдөлгөөн» (16) | F-099, F-154 | G-071*, G-133 | PROV |
| NOTE.note.20 | note | Барьж буй уураг: утас шиг зурсан;<br>бодит нь харагдахгүй нарийн. | 33 / 28 | X-18: the catching protein: drawn as a thread; the real one is too thin to see. | F-101 | - | final |
| NOTE.note.21 | note | Хэмжсэн цэгүүдийн хооронд бүлэнгийн<br>өсөлтийг бид зурсан. | 35 / 20 | Card line (log): between the measured points the growth of the clot is drawn by us. | F-103 | G-086 | final |

## 11. Calm pause 2

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| C2-01.pan.1 | pan | Түргэн тусламж ирж явна. Нүдээ амраагаарай.<br>Өөртөө нэг өгүүлбэрээр хэлээрэй:<br>цус яагаад зогссон бэ? | 43 / 32 / 22 | The ambulance is on its way. Rest your eyes. Say to yourself in one sentence: why did the blood stop? (title: C1-01.ttl.1; the monitor is drawn as paused, CALM.pan.3) | - | G-153 | final |
| C2-01.pan.2 | pan | Дараа нь артерийг бүхэлд нь, эмч нарын<br>хардгаар харна: өсгөлт өөр болно. | 38 / 33 | Next you will see the whole artery, as doctors see it: the magnification will be different. | F-155 | G-022, G-124 | final |

## 12. Scene 4 - Tube, balloon, stent

Strip for the whole scene: STRIP.fld.mag with «100», STRIP.fld.scale.3, STRIP.fld.time.7 («Алхмыг товчилсон»: never "real
time"), STRIP.fld.thin.3, standing note NOTE.note.8; the picture of the coronary arteries carries STRIP.fld.scale.5.

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| S4-01.pan.1 | pan | Шинэ өсгөлт: эс энд харагдахгүй.<br>Энэ бол титэм судасны зураг:<br>эмч нар судсыг ингэж хардаг. | 32 / 29 / 28 | NEW TERM «титэм судасны зураг» (a page of its own before the task). A new magnification: cells cannot be seen here. This is the picture of the coronary arteries: this is how doctors see the vessels. (never «рентген») | F-155 | G-102, G-124 | final |
| S4-01.cap.1 | cap | Цус хаана зогссон бэ? Тэр газрыг сонгоорой. | 44 | Where has the blood stopped? Choose that place. | F-113 | G-062 | final |
| S4-01.fbw.1 | fbw | Тэнд цус урсаж байна. Дахин хайгаарай. | 38 | The blood is flowing there. Look again. | - | - | final |
| S4-01.fbr.1 | fbr | Энд. Зүүн өмнөд уруудах салаа бөглөрчээ. | 40 | Here. The left anterior descending branch is blocked. | F-027 | G-028, G-062 | final |
| S4-01.h1.1 | h1 | Гэнэт төгссөн судсыг хайгаарай. | 31 | Look for the vessel that ends suddenly. | - | G-021 | final |
| S4-02.pan.1 | pan | Эмч урт, нарийн уян гуурсыг судсаар<br>дамжуулан зүрх рүү хүргэнэ. | 35 / 27 | DEEPEN. NEW TERM «уян гуурс». The doctor brings a long, thin flexible tube through a vessel to the heart. | F-122 | G-096 | final |
| S4-02.pan.2 | pan | Гуурс биед хаанаас орох вэ? | 27 | P4a. Where does the tube enter the body? | - | G-096 | final |
| S4-02.card.1 | card | Цээж | 4 | Chest | - | - | final |
| S4-02.card.2 | card | Хүзүү | 5 | Neck | - | - | final |
| S4-02.card.3 | card | Бугуй | 5 | Wrist | F-122 | G-105 | final |
| S4-02.fbr.1 | fbr | Чиний таамаглал: {P4a}<br>Ихэвчлэн бугуйн артериар: судасны<br>цохилтоо тоолдог газраар. | 17 + option / 33 / 25 | You predicted: ... Usually through the artery at the wrist: the place where you count your pulse. ("usually" is required) | F-122, F-160 | G-029, G-046 | final |
| S4-03.pan.1 | pan | Гуурсны өмнө чиглүүлэгч утас явна.<br>Тэр мм-ийн гуравны нэг орчим зузаан. | 34 / 36 | MAIN. NEW TERM «чиглүүлэгч утас» (a page of its own). A guide wire goes ahead of the tube. It is about a third of a millimetre thick. | F-125 | G-097, G-096 | final |
| S4-03.cap.1 | cap | Утсыг бөглөрөл рүү түлхээрэй.<br>Салаа бүр дээр замаа сонгоорой. | 29 / 31 | Push the wire to the blockage. At every branch choose your way. | F-160 | G-097, G-062, G-039 | final |
| S4-03.btn.1 | btn | Урагшлуулах | 11 | Advance (hold) | - | - | final |
| S4-03.call.1 | call | Бугуйгаас зүрх рүү | 18 | On the body outline: from the wrist to the heart | F-160 | G-105 | final |
| S4-03.fbw.1 | fbw | Энэ бол баруун титэм судас. Утас буцлаа. | 40 | This is the right coronary artery. The wire has come back. | F-027 | G-026 | final |
| S4-03.fbw.2 | fbw | Энэ бол тойрох салаа. Утас буцлаа. | 34 | This is the circumflex branch. The wire has come back. | F-027 | G-039 | final |
| S4-03.fbr.1 | fbr | Утас бөглөрөлд хүрч, бүлэнг нэвтэллээ. | 38 | The wire has reached the blockage and passed through the clot. | F-123 | G-086, G-062 | final |
| S4-03.h1.1 | h1 | Товчийг дараад барихад утас урагшилна. | 38 | While you press and hold the button the wire moves forward. | - | G-097 | final |
| S4-04.cap.0 | cap | Чиглүүлэгч утас бүлэнг аль хэдийн нэвтэлжээ. | 44 | ONLY on routes without S4-03 (short route, demo): the guide wire has already passed through the clot. (first use of the term there) | F-125 | G-097, G-086 | final |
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
| S4-05.cap.2 | cap | Баллоныг эргэн тойрны агаарын даралтаас<br>10-16 дахин их даралтаар хийлдэг. | 39 / 33 | The balloon is pumped up to 10-16 times the pressure of the air around us. (the only pressure statement of the lesson: a multiple, no unit; FACTS F-123 approves it for this step. Drop the row if the physician objects to the range) | F-123 | G-098 | final |
| S4-05.btn.1 | btn | Татаж авах | 10 | Withdraw | - | - | final |
| S4-05.fbr.1 | fbr | Стент үлдэж, люменийг нээлттэй барина. | 38 | The stent stays and holds the lumen open. («стент тавих» is the name of the action: G-100, teacher guide) | F-123 | G-099, G-037 | final |
| S4-06.cap.0 | cap | Тодосгогч бодис шахахад цус хүрсэн<br>судас зураг дээр тодорно. Товчийг дараарай. | 34 / 43 | NEW TERM «тодосгогч бодис». When contrast agent is injected, the vessels that blood reaches show up on the picture. Press the button. | F-127 | G-168*, G-102 | PROV |
| S4-06.btn.1 | btn | Тодосгогч | 9 | Contrast | - | G-168* | PROV |
| S4-06.cap.1 | cap | Цус судасны үзүүрт дахин хүрлээ. | 32 | Blood reaches the tip of the vessel again. (the second half of FN-41, flow in the small vessels, is NOT said) | F-127 | G-021 | final |
| S4-06.pan.1 | pan | Аврагдсан булчин. Үхжсэн булчин дахин<br>бүтдэггүй: хожим бие тэр зайг сорвиор<br>нөхнө. Сорви бол булчин биш. | 37 / 37 / 29 | NEW TERM «сорви». Saved muscle. Dead muscle is not rebuilt: later the body fills that gap with a scar. A scar is not muscle. ("is not rebuilt", never "does not grow back"; "later", no duration) | F-128, F-116 | G-081*, G-042, G-080 | PROV |
| S4-06.note.1 | note | Жишээ зураг: аврагдах булчин хүн бүрд өөр.<br>Дунджаар эрт тусламж илүүг аварна. | 43 / 34 | Fixed small line on the diagram: illustration: how much muscle is saved differs from person to person. On average, earlier help saves more. | F-116 | G-042 | final |
| S4-06.call.1 | call | сорви (хожим) | 13 | Legend entry: scar (later); the other entries are NOTE.call.2 to .4 | F-128 | G-081* | PROV |
| S4-06.pan.2 | pan | Энэ түүхэнд эмчилгээ бүрэн үр дүнтэй болов.<br>Бодит амьдралд үргэлж тийм байдаггүй. | 43 / 37 | Closing page: in this story the treatment works completely. In real life it does not always. (no sentence says that a stent always restores the flow) | F-127 | - | final |
| S4-07.pan.1 | pan | Люмен нээгдлээ. Хуримтлал алга болсон уу? | 41 | P4b. The lumen is open. Is the deposit gone? | - | G-037, G-067 | final |
| S4-07.ans.1 | ans | Тийм, авч хаясан | 16 | Yes, it was taken out | - | - | final |
| S4-07.ans.2 | ans | Үгүй, хананд хэвээр байна | 25 | No, it is still in the wall | F-123 | G-030 | final |
| S4-07.ans.3 | ans | Уусаж алга болсон | 17 | It dissolved | - | - | final |
| S4-07.btn.1 | btn | Харах | 5 | Look | - | - | final |
| S4-07.pan.2 | pan | Үгүй. Бүлэн, хуримтлал хананд шахагдсан.<br>Хуримтлал байсаар байна: стент зөвхөн<br>энэ нэг газрыг нээдэг. | 41 / 37 / 22 | Page 1 (with "You predicted: {P4b}" above it): No. Clot and deposit are pressed against the wall. The deposit is still there: the stent opens only this one place. | F-123 | G-067, G-099 | final |
| S4-07.pan.3 | pan | Судасны өвчин нь хэвээр үлдэнэ: Доржид<br>одооноос эм, судасны арчилгаа хэрэгтэй.<br>30 жилийн өмнө юу үүнийг удаашруулах байв? | 38 / 39 / 42 | Page 2: the disease of his vessels remains: from now on Dorj needs medicines and care for his vessels. What could have slowed it 30 years ago? (no drug named; never "cured", never "healthy again"; "care for his arteries", not "a changed way of life") | F-123, F-091, F-134 | G-021 | final |
| S4-08.pan.1 | pan | Баллон, стент хоёр люменийг нээдэг ч<br>хуримтлалыг {GAP}. | 37 / 12 + gap | Recap with a gap: the balloon and the stent open the lumen, but they ... the deposit. | F-123 | G-098, G-099 | final |
| S4-08.ans.1 | ans | арилгадаггүй | 12 | do not remove (the right word) | F-123 | - | final |
| S4-08.ans.2 | ans | арилгадаг | 9 | remove | - | - | final |
| S4-08.ans.3 | ans | уусгадаг | 8 | dissolve | - | - | final |
| S4-08.fbw.1 | fbw | Стентийн ард юу байсныг санаарай. | 33 | Remember what was behind the stent. | F-123 | G-099 | final |
| S4-08.log.1 | log | Баллон, стент люменийг энэ нэг газарт<br>нээдэг. Хуримтлал, өвчин хэвээр үлдэнэ.<br>Үхжсэн булчин дахин бүтдэггүй. | 37 / 39 / 30 | Takeaway of Scene 4: balloon and stent open the lumen at this one place. The deposit and the disease remain. Dead muscle is not rebuilt. | F-123, F-128 | G-098, G-099, G-067 | final |
| S4-09.pan.1 | pan | Эсийн өсгөлт рүү түр буцъя: стентийн нэг<br>утас 8-10 улаан эсийн зузаантай. | 40 / 32 | EXTRA. Back to the cell magnification for a moment: one wire of the stent is as thick as 8-10 red cells. | F-124 | G-099, G-005, G-124 | final |
| S4-09.btn.1 | btn | Ойртуулах | 9 | Look closer (close with NAV.btn.2) | - | - | final |

## 13. Scene 5 - Conclusion

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| S5-01.pan.1 | pan | Түүхийг дарааллаар нь өрөөрэй. | 30 | Put the story in order. | - | - | final |
| S5-01.card.1 | card | Ханан<br>дахь өөх | 5 / 8 | Fat inside the wall | F-078 | G-065 | final |
| S5-01.card.2 | card | Нимгэн<br>бүрхүүл | 6 / 7 | Thin cap (over a soft part) | F-086 | G-071* | PROV |
| S5-01.card.3 | card | Хагарал | 7 | Rupture (with platelets) | F-099 | G-074 | final |
| S5-01.card.4 | card | Бүлэн | 5 | Clot (blocking the lumen) | F-107 | G-086 | final |
| S5-01.fbw.1 | fbw | Хүрээлсэн хоёр картын байрыг сольж үзээрэй. | 43 | Try swapping the two outlined cards. | - | - | final |
| S5-02.pan.1 | pan | Өөр нэг хүн, 50 настай: цээжний голоор<br>өвдөж, эсвэл дарж, хүйтэн хөлс гарчээ.<br>Чи хамгийн түрүүнд юу хийх вэ? | 38 / 38 / 30 | Another person, aged 50: pain or pressure in the middle of the chest, a cold sweat. What do you do first? | F-135 | G-156*, G-078 | PROV |
| S5-02.ans.1 | ans | Түргэн тусламж дуудах: {EMERGENCY_NUMBER} | 26 with «103» | Call the ambulance: 103 (same string as S3-06.ans.1) | F-137, F-138 | G-152, G-153, G-154 | final |
| S5-02.ans.2 | ans | Ус өгөөд амраах | 15 | Give water and let them rest | - | - | final |
| S5-02.ans.3 | ans | Өнгөрөх эсэхийг хүлээх | 22 | Wait and see if it passes (no duration in the option) | - | - | final |
| S5-02.fbr.1 | fbr | Өнгөрөх болов уу гэж бүү хүлээгээрэй.<br>Тэр даруй түргэн тусламж дуудаарай:<br>{EMERGENCY_NUMBER} | 37 / 35 / 3 | THE LIFE MESSAGE, after any choice: do not wait to see if it passes. Call the ambulance at once: 103. (the number alone on its line; no "do not drive there yourself") | F-137, F-138 | G-153, G-154, G-152 | final |
| LIFE.ttl.1 | ttl | Шигдээсийн шинж тэмдэг | 22 | Optional "more" pages: signs of a heart attack | F-135 | G-079 | final |
| LIFE.pan.1 | pan | Цээжээр өвдөх, эсвэл дараад, шахаад<br>байх мэт мэдрэмж.<br>Өвдөлт гар, мөр, эрүү, нуруу руу дамжих. | 34 / 17 / 40 | Page 1: pain in the chest, or a feeling of pressing or squeezing. Pain spreading to arm, shoulder, jaw or back. | F-135, F-174 | G-156* | PROV |
| LIFE.pan.2 | pan | Амьсгаадах, хүйтэн хөлс гарах,<br>дотор муухайрах.<br>Хүн бүрд бүх шинж илэрдэггүй. | 30 / 16 / 29 | Page 2: short of breath, cold sweat, feeling sick. Not everyone has all of the signs. | F-135 | G-156* | PROV |
| LIFE.pan.3 | pan | Зарим хүн цээжний өвдөлтгүй шигдээс болдог:<br>эмэгтэйчүүд арай олонтой. Гэхдээ хэнд ч<br>цээжээр өвдөх, дарах нь хамгийн түгээмэл. | 43 / 39 / 41 | Page 3: some people have a heart attack without chest pain: women somewhat more often. But in everyone chest pain or pressure is the most common. | F-135, F-136 | G-156*, G-078 | PROV |
| S5-03.pan.1 | pan | Монголын насанд хүрэгчдэд эдгээрийн аль нь<br>хамгийн түгээмэл вэ? Бодит тоо ажлын<br>хуудсанд бий. | 42 / 36 / 13 | P5. Which of these is most common among adults in Mongolia? The real numbers are on your worksheet. (no statistic in VR) | F-140 | - | final |
| S5-03.card.1 | card | Тамхи<br>татах | 5 / 5 | Smoking | F-140 | G-107 | final |
| S5-03.card.2 | card | Даралт<br>ихсэх | 6 / 5 | High blood pressure | F-130 | G-109 | final |
| S5-03.card.3 | card | Хөдөлгөөн<br>бага | OVER (+1): 9 / 4. SHORT: «Бага<br>хөдлөх» 4 / 6 | Little physical activity | F-130 | G-113 | final |
| S5-03.card.4 | card | Давс<br>их | 4 / 2 | Much salt | F-133 | G-116 | final |
| S5-04.ttl.1 | ttl | Чиний тэмдэглэл | 15 | Your log ("medic's" is not translated) | - | G-158* | PROV |
| S5-04.pan.1 | pan | Таамаглал бол таамаг: эрдэмтэд ч өөрийнхөө<br>таамаглалыг ингэж шалгадаг. | 42 / 27 | Predictions are guesses: scientists check theirs in the same way. | - | G-142 | final |
| S5-04.call.1 | call | Хадгалсан өгүүлбэр | 18 | Page 1 label: sentences saved | - | - | final |
| S5-04.call.2 | call | Таамаглал | 9 | Page 1 label: predictions | - | G-142 | final |
| S5-04.call.3 | call | Таньсан зүйл | 12 | Page 1 label: things identified (not "cells": Ruling P) | - | G-137 | final |
| S5-04.tmpl.1 | tmpl | Код: {LOG_CODE} | 12 | Code: 123 456 | - | G-158* | PROV |
| S5-04.pan.2 | pan | Виртуал шилээ аажуухан тайлаарай. | 33 | Take off the headset slowly. (finish panel; button NAV.btn.4) | - | G-161* | PROV |

## 14. The log: "what we simplified" (FN-51; optional pages of S5-04, one thought per page)

Every simplification below was also labelled where it was in view. Title on each page: LOG.ttl.1.

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| LOG.ttl.1 | ttl | Бид юуг хялбарчилсан бэ? | 24 | What did we simplify? | - | - | final |
| LOG.simp.1 | log | Улаан эс: чиний ойр {N} тутмын 1-ийг,<br>цаашлах тусам бүр цөөнийг зурсан. | 37 / 33 | Red cells: near you 1 of every N was drawn, farther away fewer still. (ruling R-3) | F-148 | G-131, G-005 | final |
| LOG.simp.2 | log | Манан нь зураагүй эсүүдийг төлөөлнө.<br>Бодит цусанд 10-40 см л цааш харагдана. | 36 / 39 | The haze stands for the cells not drawn. In real blood one sees only 10-40 cm ahead. | F-011, F-147 | - | final |
| LOG.simp.3 | log | Цагийг {F} орчим дахин удаашруулсан,<br>зарим хэсэгт хурдасгасан, хүлээлтийг хассан. | 38 / 44 | Time was slowed about F times, sped up in some parts, and waiting was cut out. | F-151, F-153, F-154 | G-129*, G-130* | PROV |
| LOG.simp.4 | log | Эмчилгээний алхмуудыг товчилсон:<br>бодит баллон 15-30 секунд хийлээтэй байдаг. | 32 / 43 | The steps of the treatment were shortened: a real balloon stays pumped up for 15-30 seconds. | F-123, F-155 | G-098 | final |
| LOG.simp.5 | log | Холестерины хэсэг, фибриний утаслагийг<br>томруулж зурсан. Цэг бүр маш олныг төлөөлнө. | 38 / 44 | Cholesterol particles and fibrin threads were drawn enlarged. Each dot stands for very many. | F-071, F-109 | G-066, G-089, G-125 | final |
| LOG.simp.6 | log | Хоёр өөр өсгөлт ашигласан.<br>Артери дотор гэрэл үгүй: гэрлийг бид нэмсэн. | 26 / 43 | Two different magnifications were used. There is no light inside an artery: we added the light. | F-143, F-155 | G-124, G-022 | final |
| LOG.simp.7 | log | Өнгийг ялгахад зориулж нэмсэн.<br>Зарим хэмжээг зураач ойролцоолж авсан. | 30 / 38 | Colours were added to tell things apart. Some sizes were estimated by the artist. (X-12) | F-025, F-084 | - | final |
| LOG.simp.8 | log | Урсгал энгийн дүрмээр хөдөлсөн: голд хурдан,<br>хананд удаан. Бүрэн тооцоолол биш. | 44 / 33 | The flow followed a simple rule: fast in the middle, slow at the wall. Not a full calculation. (simplification 32) | F-049 | G-054 | final |
| LOG.simp.9 | log | Цагаан эс хайхад нэгийг нь чиний ойр<br>өнгөрүүлсэн. Харьцаа нь хэвээр: 700-д 1. | 36 / 40 | While you searched for a white cell we let one pass near you. The ratio stayed: 1 to 700. (simplification 30) | F-015 | G-006 | final |
| LOG.simp.10 | log | Зүрхний цохилтыг бодит хурдаар, нэг жигд<br>сонсгосон. Шигдээсийн үед зүрх ихэвчлэн<br>цохилсоор байдаг. | 40 / 39 / 17 | The heartbeat was played at real speed and at one steady rate. During a heart attack the heart usually goes on beating. ("usually" is required; SQ-23: this page and S1-01.cap.3 carry "real speed") | F-164, F-152 | G-045, G-079 | final |
| LOG.simp.11 | log | Хүн артери дотор суугаад чагнаж чадахгүй.<br>Энд байгаа бүх дууг компьютер үүсгэсэн;<br>нэгийг нь ч биеэс бичиж аваагүй. | 41 / 39 / 32 | No person can sit inside an artery and listen. Every sound here was made by the computer; none was recorded from a body. (F-166 as corrected by R10) | F-166 | G-022 | final |
| LOG.simp.12 | log | Шигдээс ийм бүлэнгүйгээр ч болж болно.<br>Энэ түүхэнд эмчилгээ бүрэн үр дүнтэй болов;<br>бодит амьдралд үргэлж тийм байдаггүй. | 38 / 43 / 37 | What the story leaves out: a heart attack can also happen without such a clot. In this story the treatment works completely; in real life it does not always. | F-113, F-127 | G-079, G-086 | final |
| LOG.simp.13 | log | Дорж бол зохиомол хүн. Түүний түүх<br>ердийн боловч бодит биш. | 35 / 24 | Dorj is an invented person. His story is typical, not real. (simplification 25) | - | - | final |
| LOG.simp.14 | log | Орхисон зүйлс: хананы лугшилт, стентийн эм,<br>эмчилгээний хүндрэл гэх мэт. | 44 / 28 | Left out (X-13): the pulsing of the wall, the drug on the stent, complications of treatment, and more. | F-152, F-123 | G-099 | final |

## 15. Additions to sections 3 and 5 (rulings on SQ-23 and SQ-24; science review labels)

| Id | Kind | Mongolian | Len | English gloss | F | G | St |
|---|---|---|---|---|---|---|---|
| CALM.pan.3 | pan | Дэлгэц түр зогссон.<br>Доржийн зүрх цохилсоор байна. | 19 / 29 | SQ-24: one line on the calm panel and the calm pause in every state AFTER the blockage (from S3-05 to S4-06): the monitor is paused. Dorj's heart goes on beating. The monitor is drawn with a pause mark and a frozen, dimmed trace; a flat line is drawn nowhere | F-164 | - | final |
| TAG.tag.3 | tag | Урсгалыг хараахан хэмжээгүй | 27 | RESERVE (instruments carry no words): flow not measured yet - the state of the flow indicator between the first balloon and the contrast run; drawn as an empty, dashed bar, never as zero | F-127 | G-051 | final |
| S1-05.note.1 | note | Бэлдмэл дээр эс хавтгайрч, будагдсан.<br>Урсаж буй цусанд эс арай жижиг,<br>будгийн өнгө байхгүй. | 37 / 31 / 21 | X-06, full text on the slide card (F-022 as amended, A-7): on the slide the cell is flattened and dyed. In flowing blood the cell is somewhat smaller, and the dye colours are not there. (NOTE.note.4 is its strip short form) | F-022, F-020 | G-135, G-136 | final |
| S1-04.fbr.2 | fbr | Зурсан эсүүдийн дунд ч 700 улаан эсэд<br>1 цагаан эс ногдоно. | 37 / 20 | Card line after the find (simplification 30, review FM-10): among the cells drawn, too, there is 1 white cell for 700 red cells. | F-015 | G-005, G-006 | final |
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
| P5 | S5-03.pan.1 | S5-03.card.1-4 | PRED.fbr.1 | on the paper worksheet only |

Pre / post questions Q1 to Q6: not in this file (SCENES E.1 holds intents; the wording belongs to `docs/lesson/WORKSHEET.md`).

## 17. Counts

431 strings. By kind: pan 73, cap 57, card 36, btn 34, fbr 33, ans 29, note 29, log 18, h1 18, menu 16, fld 15, fbw 15,
tch 14, ttl 13, call 12, sys 10, tmpl 6, tag 3 (reserve, not shown). OVER budget: 11. PROVISIONAL-human: 90 (a
provisional glossary word is used); the other 341 are final-pending-human. All 431 await the human read.

## 18. Strings OVER budget (the interaction engineer settles these)

| Id | Budget | Correct wording | Over | Short form |
|---|---|---|---|---|
| BAR.btn.1 | 10 | «Цэс рүү буцах» 13 | +3 | «Цэс» 3 |
| BAR.btn.2 | 10 | «Тайван горим» 12 | +2 | «Тайван» 6 |
| BAR.btn.3 | 10 | «Алхам алгасах» 13 | +3 | «Алгасах» 7 |
| NAV.btn.5 | 12 | «Тэмдэглэлд хадгалах» 19 | +7 | «Хадгалах» 8 |
| S2-07.btn.1 | 12 | «Өнөөдөр хүртэл гүйлгэх» 22 | +10 | «Гүйлгэх» 7 |
| MENU.menu.15 | 26 (assumed) | «Зүрхний цохилт: зөвхөн дэлгэц» 29 | +3 | «Зүрхний цохилт: дуугүй» 22 |
| STRIP.fld.time.3 | 20 | «{F} орчим дахин удаан» 23 | +3 | «{F} дахин удаан» 17, only with «орчим» in the caption in view. Preferred: widen the time field to 24 |
| NOTE.note.5 | 45 | «Холестерины хэсэг: {K} дахин том, өнгө нэмсэн.» 46 at three digits | +1 | «Холестерины хэсгийг {K} дахин томруулав.» 40 |
| NOTE.note.18 | 45 | «Өнгөний өөрчлөлт нь химийн өөрчлөлтийн тэмдэг.» 46 | +1 | «Өнгө солигдох нь химийн өөрчлөлтийн тэмдэг.» 43 |
| S2-07.card.3 | 8 per line | «Дасгал / хөдөлгөөн» 6 / 9 | +1 | «Дасгал» 6 |
| S5-03.card.3 | 8 per line | «Хөдөлгөөн / бага» 9 / 4 | +1 | «Бага / хөдлөх» 4 / 6 |

Not counted as OVER but outside what UI_RULES defines: notes of two lines (NOTE.note.3, .10, .17, .19, .20, .21); the
three-line slide note S1-05.note.1; two-card labels of S1-05 (9 characters); the answer S3-06.ans.1 / S5-02.ans.1 is
exactly 26 with «103» and with «112».

Lines at the edge (within 2 characters of the budget; hand counts - check these first with `audit:text-fits`):
SH.sys.4, CALM.pan.2, S0-04.pan.1, S0-04.cap.1, S0-04.h1.1, S0-04.fbw.1, S0-05.pan.1, S0-06.cap.1, S1-01.cap.3,
S1-02.fbw.1, S1-09.pan.1, S2-01.cap.1, S2-02.pan.1, S2-03.cap.1, S2-03.cap.2, S2-04.pan.1 (45), S2-04.h1.1,
S2-07.note.2 (45), S2-09.pan.1, S3-03.cap.3, S3-07.pan.1, S3-07.pan.2, C2-01.pan.1, S4-01.cap.1, S4-04.cap.0,
S4-06.cap.0, S4-06.note.1, S4-06.pan.2, S4-07.ans.2 (25), S5-01.fbw.1, LIFE.pan.3, LOG.simp.3 to .6, .8, .12, .14,
S2-06 callout wording if used as a callout («8 улаан эсийн зузаан», 20).

## 19. Strings that use a PROVISIONAL word (by glossary row)

| Glossary row | Word | Where |
|---|---|---|
| G-019 | «идэвхжсэн ялтас» | S3-03.fbr.1 |
| G-071 | «бүрхүүл» (cap) | S2-05.cap.3, .cap.4, S2-06.pan.2, .cap.2, S2-90.pan.1, S3-01.pan.1, S3-02.pan.1, S3-03.cap.2, S3-91.pan.1, S5-01.card.2, NOTE.note.19 |
| G-073 | «нимгэн бүрхүүл» | S2-06.pan.2 (through G-071) |
| G-081 | «сорви» | S4-06.pan.1, S4-06.call.1, NOTE.call.5, TCH.tch.4 |
| G-128 | «мкм» | STRIP.fld.scale.1, S0-06.cap.5, .pan.1, .fbr.1, S2-06.cap.2 |
| G-129, G-130 | «удаан / удаашруулсан», «хурдасгасан / хурдан» | STRIP.fld.time.3 to .6, S1-01.cap.3, S2-03.cap.1, LOG.simp.3, TAG.tag.2 |
| G-138 | «таних багаж» | S1-02.cap.1 |
| G-144, G-145, G-147, G-148 | menu, rest, start / continue / exit, virtual environment | SH.*, LA.*, BAR.btn.1, NAV.btn.3, MENU.ttl.1, MENU.menu.1, C1-01.ttl.1, TCH.tmpl.2 |
| G-156 | the warning signs | S3-06.pan.3, S5-02.pan.1, LIFE.pan.1 to .3 |
| G-157 to G-167 | calm view, log, next / back / finish, new student, headset, controller, scene, teacher page, recentre, marker line, settings | BAR.btn.2, CALM.*, NAV.*, PRED.fbr.1, LA.*, LIM.pan.1, S0-01.pan.2, .pan.3, S0-02.*, S0-03.*, S0-05.fbr.1, MENU.*, TCH.*, S1-08.cap.1, S2-09.cap.1, S5-04.* |
| G-168 | «тодосгогч бодис» | S4-06.cap.0, S4-06.btn.1 |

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

## 21. Strings a physician must read

- S3-06.pan.1 (F-113 against F-168: "most cases that have been studied"; heart attack without such a clot).
- S3-06.cap.1 to .cap.3, S3-06.fbr.1, NOTE.note.11 (the animal-experiment timeline as said to a lay person).
- S3-06.pan.3, S5-02.pan.1, LIFE.pan.1 to .3 (public wording of the signs; "women somewhat more often").
- S5-02.fbr.1, S3-06.ans.1 (the life message; whether "do not drive there yourself" may be added for Mongolia; 103 against 112).
- S3-06.fbw.1 ("the earlier the artery is opened, the more muscle is saved"; "the pain is sometimes mild").
- S3-07.pan.2 (erosion: "1 clot in 3"; «эмгэг судлалын судалгаа» for autopsy studies).
- S4-02.fbr.1 ("usually" the wrist), S4-04.cap.3 (15-30 seconds), S4-05.cap.2 (10-16 times air pressure), S4-05.pan.1 (stent "(тэлэгч)").
- S4-06.cap.0, .btn.1 («тодосгогч бодис»: the word used in the catheter room).
- S4-06.pan.1 ("is not rebuilt"; scar "later"), S4-06.pan.2, S4-07.pan.2, .pan.3 ("medicines and care for his vessels"; no drug named).
- S2-03.cap.2 ("unbroken but works weakly"), S2-04.pan.2 (cells "stay"), S2-06.cap.2 (65 micrometres, 8 red cells), S2-07.pan.3 (early changes can shrink).
- S3-05.cap.3, .cap.4 (laboratory quarter of an hour; hours to days; the clot can break up and form again).
- S3-08.cap.1 (the EXTRA step stays off until you agree), LOG.simp.10, .11, CALM.pan.3 (heart "usually" keeps beating; the paused monitor).
- S0-04.fbw.2, S4-03.fbw.2 («тойрох салаа»), S0-04.fbr.1 (course of the artery; no territory stated).

## 22. Coverage: step id -> number of strings

| Step | n | Step | n | Step | n | Step | n | Step | n |
|---|---|---|---|---|---|---|---|---|---|
| S0-01 | 7 | S1-05 | 9 | S2-05 | 6 | S3-05 | 4 | S4-05 | 5 |
| S0-02 | 5 | S1-06 | 6 | S2-06 | 4 | S3-06 | 15 | S4-06 | 7 |
| S0-03 | 3 | S1-07 | 5 | S2-07 | 14 | S3-07 | 8 | S4-07 | 7 |
| S0-04 | 9 | S1-08 | 6 | S2-08 | 6 | S3-08 | 2 | S4-08 | 6 |
| S0-05 | 6 | S1-09 | 6 | S2-09 | 7 | S3-90 | 1 | S4-09 | 2 |
| S0-06 | 9 | C1-01 | 2 | S2-90 | 1 | S3-91 | 4 | S5-01 | 6 |
| S1-01 | 5 | S2-01 | 4 | S3-01 | 4 | C2-01 | 2 | S5-02 | 5 (+ LIFE 4) |
| S1-02 | 8 | S2-02 | 4 | S3-02 | 4 | S4-01 | 5 | S5-03 | 5 |
| S1-03 | 4 | S2-03 | 6 | S3-03 | 6 | S4-02 | 6 | S5-04 | 7 (+ LOG 15) |
| S1-04 | 5 | S2-04 | 9 | S3-04 | 4 | S4-03 | 8 | | |
| | | | | | | S4-04 | 9 | | |

All 50 step rows of SCENES have strings: 288 step strings, 19 on the LIFE and LOG pages, 124 shared (shell and launch 17,
controls and protocol 14, calm / system / limits 14, menu 18, teacher page 15, strip fields 16, strip notes and legend 27,
reserve tags 3). Steps also use the shared buttons NAV.* and the templates PRED.*.

## 23. What in SCENES could not be scripted, or was scripted differently, and why

1. S2-03 extension label `[TERM: LDL]`: not scripted (ruling R-2: no abbreviation on screen in any alphabet).
2. S3-06 "many people wait, because the pain is unclear": "many people wait" has no FACTS row. Scripted as "one may feel
   like waiting: the pain is sometimes mild" (F-135). SCENES needs a fact need for the stronger sentence, or this wording.
3. S5-03 (P5): the four cards are scripted, but FACTS holds a confirmed Mongolian figure only for smoking (F-140; the
   diet figures F-141 are Unverifiable). Until the worksheet has a sourced figure for each of the four cards, the question
   "which is most common" has no key. The cards must be exactly the factors the worksheet prints.
4. S3-08: scripted, OFF by default (FACTS ruling 4; physician).
5. S4-05 pressure: scripted as a multiple of air pressure without a unit (F-123). The gauge band of S4-04 has no number.
6. S4-06 second half of FN-41 (flow in the small vessels): not said (F-129 Unverifiable).
7. S0-04 / S4-01: no region of the heart is named as fed by the artery (F-176: not in a source read).
8. Sound: no panel line "Listen: the rush comes after the double beat" (SCENES I.3: teacher guide only); gauge tags are
   reserve strings only (TAG.*).
9. S2-90 says "37 years later", not "forty years later" (15 to 52).
10. Wrong-branch lines of S4-03 name the right coronary artery and the circumflex branch; the route "front branch or side
    branch" beyond that (a diagonal branch) is not named: FACTS has no row for it. If the second fork is LAD against a
    diagonal branch, S4-03.fbw.2 must be reworded by this agent after a FACTS row exists.
11. The fit-check letters of UI-95 (the Cyrillic test set) are the UI owner's; S0-01.fld.1 gives only the lead-in.
12. Teacher-guide sentences (F-162, F-164, F-165, F-166 wordings; the textbook bridges of FN-44) are not student strings
    and are not in this file.

## 24. Consequences for the other documents

- SCENES: seven first-use pages before tasks (S0-06, S2-03, S4-01, S4-02, S4-03, S4-04, S4-05) and the first-use page of
  S4-06 («тодосгогч бодис») add about 8 page turns (roughly 40-60 s in all) to the time plan; points 2, 3, 9, 10 above;
  S4-06 gains a new term (contrast agent), so the count of new terms of the core route rises by one.
- UI_RULES: the time field needs 23-24 characters, or the short form (section 18); control-bar labels need the short
  forms; strip notes of two lines must be allowed (six notes) or those notes move into captions; «×» and «=» and «»
  need the glyph audit (UI-37); card labels for two cards (S1-05) need a stated budget; the calm panel gets the line
  CALM.pan.3 in states after the blockage.
- SOUND_LIST: SQ-23 - no word tag on the instrument; the words live in S1-01.cap.3 and LOG.simp.10. SQ-24 - the monitor
  is drawn paused (pause mark, frozen dimmed trace), never flat, with CALM.pan.3. Second heart sound at 320 ms (280-340);
  the far-stream swell rises from a continuing lower level; A.3 card line becomes LOG.simp.11 ("No person can sit ...").
- ART_BIBLE: register texts follow NOTE.note.1 to .22 (X-05 full text; X-14 "later (time not known)"; X-15 to X-18 and
  X-21 scripted; X-19 only if the cut-away depth is compressed; X-20 uses STRIP.fld.mag and STRIP.fld.thin.1 on the
  stills); core yellow, never brown; one dye tint on the slide card (F-175); no region marked on the heart (F-176);
  the scar legend entry reads «сорви (хожим)».
- S1 flow note: gauge step at 320 ms (f_s = 0.373), not 280 ms; labels are templates `{N}`, `{F}`, `{Y}`, `{R}`.

