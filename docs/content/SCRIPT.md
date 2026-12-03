# SCRIPT (owner: biomedical-content-expert)

Status: DRAFT for GATE 1 - not read by a native speaker or a teacher
Written 2026-12-03 (T-004 step 2b) against `docs/lesson/SCENES.md` (commit 09930f1, 50 step rows), `docs/content/FACTS.md`
and `docs/content/GLOSSARY.md` (commit cdcbf98, plus the rows G-157 to G-167 and four row changes made for this file),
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
target, no dose, no pressure value, no mortality figure in any row. The only minutes in student text are the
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
| STRIP.fld.time.3 | fld | {F} дахин удаашруулсан | OVER (+4): 24. SHORT: «{F} дахин удаан» 17 | Slowed 5 000 times (SHORT: "5 000 times slower") | F-151 | G-129* | PROV |
| STRIP.fld.time.4 | fld | 1 секунд = 45 хоног | 19 | Time-lapse of Scene 2: 1 second = 45 days (recomputed from the authored run length) | F-153 | G-130* | PROV |
| STRIP.fld.time.5 | fld | 17 дахин хурдан | 15 | Replay of the clot: about 17 times faster | F-154 | G-130* | PROV |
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
| NOTE.note.3 | note | Артерийн чинээ хоолойд хэмжсэн. | 31 | X-05: measured in artery-size tubes (during the test of S1-06) | F-056 | - | final |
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
| S1-01.cap.3 | cap | {F} дахин удаашруулав: эсийг дагаж болно.<br>Дэлгэц дээр зүрх бодит хурдаараа цохилно. | 44 / 41 | NEW TERM «удаашруулах». Slowed 5 000 times: now a cell can be followed. On the monitor the heart beats at its real speed. (the two-clocks statement, SCENES I.3) | F-151, F-152 | G-129* | PROV |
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
| S1-07.cap.1 | cap | Чи {N} улаан эс тутмын 1-ийг харж байна.<br>Бүгдийг харах бол товчийг дараад бариарай. | 40 / 42 | You are seeing 1 of every N red cells. To see them all, press and hold the button. | F-148 | G-131 | final |
| S1-07.cap.2 | cap | Бодит цус ийм шигүү.<br>Чи ердөө 10-40 см л цааш харна. | 20 / 31 | Real blood is this dense. You would see only 10-40 cm ahead. (while held) | F-011, F-147 | - | final |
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

<!-- SCRIPT-PART-2 -->
