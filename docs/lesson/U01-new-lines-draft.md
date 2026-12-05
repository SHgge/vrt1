RETIRED: moved into SCRIPT section 32 on 2026-12-05; SCRIPT governs. (`docs/content/SCRIPT.md` section 32, commit
26a9c87; every change to the wording below: `docs/reviews/bio-2026-12-05-U01-round2.md` part 1. Do not copy from this
file; kept as history only.)

# U01 new student lines - draft for the biomedical-content-expert (owner of this draft: lesson-designer)

Status: DRAFT, T-007 Wave A round 1 (2026-12-05, revised after commit afe2f66). Not in SCRIPT, not reviewed, not to be
copied into `src/`. Every Mongolian line was written by an AI agent and has not been read by a native speaker, a teacher
or a physician. Round 2: the biomedical-content-expert reviews these lines (veto on science and wording) and moves the
accepted ones into `docs/content/SCRIPT.md` under these ids or ids of its own; this file is then retired.

Written against: `docs/lesson/SCENES.md` part U (sixth revision, Update 01 / D-018); FACTS F-183 to F-193, GLOSSARY
G-170 to G-184 and the SCRIPT rewrite of section 31 (commit afe2f66); `docs/reviews/bio-2026-12-05-U01-corrections.md`
part 2; `docs/reviews/xr-2026-12-05-U01-room-layout.md`; decisions D-019 to D-023. Every line belongs to a NEW step
(S0-07, S0-09, S2-11, S3-11, S3-12, S4-10, S5-05), to a changed step (S0-06, C2-01, S4-06, S5-03, S5-04), or to the
shared rows (`ROOM`, `STEP`, `NOTE`, `STRIP`).

## Rules followed (so the reviewer can check them)

- Address and commands as SCRIPT R-1: «чи», polite imperative «-аарай / -ээрэй / -оорой».
- Budgets of SCRIPT "How to read the tables" (UI_RULES C.2a): BODY line 43 fit, 40 plan; three lines are at 41
  (S0-07.fbr.2, S0-09.cap.1 line 1, S3-12.fbr.1 line 2), all within the fit; title 25; strip note 44; time value 20;
  sentence answer 39; callout 2 x 17. The only caption that ends with "next" is S0-09.cap.1 (line 2: 28, within 33).
- Counts are code points per `<br>` line, computed by a script; a placeholder is counted as its literal text (`{CN}` 4,
  `{MMAG}` 6, `{LW}` 4, `{P0h}` 5), longer than its value in every case.
- No word on an exhibit (xr review 1.3, UI-121, UI-123): the heart names live in the captions, the artery names are a
  caption legend for digit markers, the cutaway's enlargement and the "what if" frame are strip notes, the build bins
  are named in the caption's third line while the ray is on them.
- Bio vetoes applied (review part 2): «амарч байхад» for "at rest" (G-177; «тайван» is the calm view); «бараг агшихгүй»
  (G-181), never «зогссон»; "turns back", never "swirls" (F-186), and only inside the lens (D-020); the true-size button
  is «Бодит цус» (S1-07.btn.1 reused, F-185); the scar state carries "months later" (F-192); only the healthy gauge shows a
  number (G-172, F-189); build pieces named by what they stand for, never «утас» (G-183); no "if only he had" (F-193).
- Story names (GLOSSARY section 3, G-178): the grandfather is named through Bat («Батын өвөө») on the first mention of a
  panel that does not already name Bat; «Өвөөгийн» alone only after that on the same route.
- First use (SCRIPT R-9): no line shows «хуримтлал», «бүрхүүл», «бүлэн», «шигдээс», «сорви» before its first-use step
  on that route; «эмбол» gets its first use in S3-12.fbr.1 (G-084, now on screen).
- No number without a FACTS row: «15» (F-159 / F-183), the placeholders the build fills, and the digits 1-4 of the
  artery legend (marker numbers, not quantities).

## A. New lines

| Proposed id | Kind | Mongolian | Len | English meaning | FACTS | GLOSSARY | Step / route | Note |
|---|---|---|---|---|---|---|---|---|
| ROOM.ttl.1 | ttl | Загварын өрөө | 13 | The model room: title of Scene 0 and menu name (replaces MENU.menu.4 «Бэлтгэл») | - | G-184* | S0, menu | - |
| ROOM.cap.1 | cap | Өсгөлт {MMAG}×<br>Загварын өрөөнд буцлаа. | 14 / 23 | CAPTION WITH A VALUE (UI-52 (c)): BIG line = the cutaway's magnification (40 by F-185 / D-023); back in the model room. Line 1 of the first caption after each return (S2-02, S2-11, S3-11) | F-185 | G-124, G-184* | S2-02, S2-11, S3-11 | - |
| NOTE.note.30 | note | Эсийг {CN} дахин том, бодитоос цөөн зурсан. | 43 | Strip note while the cutaway is the active exhibit: cells drawn N times too large for this model, far fewer than in real blood (F-185's label; N computed, never typed; no callout on the model, xr review 1.3) | F-185 | G-125 | room | - |
| NOTE.note.32 | note | Загвар бүр өөрийн өсгөлттэй. | 28 | Strip note when the hearts and the cutaway are both in view: each model has its own magnification (each stand carries its digits plate, UI-121) | F-185, F-177 | G-124, G-133 | room | N-7 |
| NOTE.note.33 | note | Загварт: хэрэв бүрхүүл хагарсан бол. | 36 | Standing strip note while the grandfather's heart is in state (c) or (d): in the model, if the cap had cracked (replaces a plate on the stand: no word on an exhibit) | Simplification 44 | G-180 | S3-11, S4-06, S4-10 | U-1 frame |
| STRIP.fld.time.10 | fld | Хэдэн сарын дараа | 17 | Time value of state (d): months later (the scar takes weeks to months; the stent is placed within hours) | F-192 | - | S4-06 page 2, S4-10 | bio veto |
| STEP.ttl.1 | ttl | Алхам 1: Холестерин | 19 | Step 1: cholesterol (teacher's step name, short). Title of the first full panel of the group (the S1-02 name question; again on S2-03.pan.1) | - | G-064, G-143 | Scene 1, S2-03 | badge |
| STEP.ttl.2 | ttl | Алхам 2: Ханан дахь өөх | 23 | Step 2: fat in the wall (no «хуримтлал» before its first use, S2-03.cap.4) | F-070 | G-030, G-065, G-143 | S2-02 onward | badge |
| STEP.ttl.3 | ttl | Алхам 3: Хагарал, бүлэн | 23 | Step 3: crack, clot. Proposed as the title of S3-01 in place of S3-01.ttl.1 (the page that gives the clot its first use) | F-099 | G-074, G-086, G-143 | S3-01 | badge |
| STEP.ttl.4 | ttl | Алхам 4: Хоёр үр дагавар | 24 | Step 4: two outcomes (the teacher's words, slide 10); BIG line 1 of S3-12.cap.1 | F-190, F-191 | G-143 | S3-12 | badge |
| STEP.ttl.5 | ttl | Алхам 5: Загвар, зөвлөгөө | 25 | Step 5: model, advice; title of S5-05.pan.1 | - | G-133, G-143 | S5-05 | badge |
| S0-06.cap.6 | cap | Өсгөлт {MMAG}×<br>Загварт люмен {LW} см өргөн. | 14 / 28 | The dial's first mark is the cutaway: magnification M; in the model the lumen is W cm wide (12 at 40×; computed). Replaces S0-06.cap.3 («100×, 30 см»), false for a 40× model | F-185, F-029 | G-124, G-037 | S0-06 (every route) | - |
| S0-07.cap.1 | cap | Зүүнд эрүүл зүрх. Баруунд Батын өвөөгийн<br>зүрх. Цусан хангамжийн товчийг дараарай. | 40 / 40 | Left: a healthy heart. Right: Bat's grandfather's heart. Press the blood-supply button (a drop on the heart pad, xr review 4.2) | - | G-178, G-179 | S0-07 | no button on the caption |
| S0-07.h1.1 | h1 | Дусал зурсан товчийг дараарай. | 30 | Press the button with the drop. | - | - | S0-07 | - |
| S0-07.fbr.1 | fbr | Амарч байхад хоёр зүрхэнд цус хүрэлцэнэ,<br>нарийсалтай ч гэсэн. | 40 / 20 | At rest both hearts get enough blood, even with the narrowing. | F-187, F-065 | G-177, G-061 | S0-07 | «амарч байхад», not «тайван» |
| S0-07.pan.1 | pan | Өвөө шатаар өгсвөл зүрхний булчинд нь юу<br>болох вэ? Таамаглаарай. | 40 / 23 | P0h (new). If grandfather climbs the stairs, what happens in his heart muscle? Make a guess. | - | G-042, G-176, G-142 | S0-07 | question layout |
| S0-07.ans.1 | ans | Хоёр зүрх адил хангалттай цус авна | 34 | Both hearts get enough blood, the same | - | - | S0-07 | sentence answer |
| S0-07.ans.2 | ans | Нэг хэсэгт нь цус хүрэлцэхгүй | 29 | One part of his heart does not get enough (the key) | F-187 | G-179 | S0-07 | sentence answer |
| S0-07.ans.3 | ans | Амарч байхаасаа бага цус авна | 29 | It gets less blood than at rest (false: resting flow is kept, F-065) | F-065 | G-177 | S0-07 | sentence answer |
| S0-07.cap.2 | cap | Шатны товчийг дараарай. | 23 | Press the stairs button (steps symbol on the pad; its name «Шатаар өгсөх» is G-176's button) | - | G-176 | S0-07 | - |
| S0-07.fbr.2 | fbr | Чиний таамаглал: {P0h}<br>Шатаар өгсөхөд зүрх илүү их цус хэрэгтэй.<br>Нарийссан судас түүнийг хүргэж чадсангүй. | 22 / 41 / 41 | You predicted: ... On the stairs the heart needs more blood. The narrowed artery could not deliver it. (F-187's student wording; the region is the LAD territory, not named, F-184) | F-187, F-188, F-184 | G-176, G-061 | S0-07 | demo form: lines 2-3 only |
| S0-07.pan.2 | pan | Тиймээс шатаар өгсөхөд цээж өвдөнө.<br>Нарийсал нь бөглөрөл гэсэн үг биш. | 35 / 34 | That is why the chest hurts on the stairs. A narrowing does not mean a blockage. (correction B-6; the chest-pain card S0-04.card.2) | F-187 | G-078, G-061, G-062 | S0-07 (main, demo) | takeaway |
| S0-07.cap.3 | cap | 1 баруун титэм судас 2 зүүн титэм судас<br>3 тойрох салаа 4 өмнөд уруудах салаа | 39 / 36 | Legend of the heart's DIGIT MARKERS (free tool 'labels', xr UI-123: no word on an exhibit); a second press shows the next set (diagonal and septal branches: names for the expert) | F-027 | G-026, G-027, G-028, G-039 | free tool | names to confirm |
| S0-09.cap.1 | cap | Батын өвөөгийн титэм судсыг уртааш зүссэн<br>загвар. Урсгалыг ажиглаарай. | 41 / 28 | Bat's grandfather's coronary artery as a lengthwise cut model. Watch the flow. (btn: next; G-174 first-use form) | F-185 | G-174*, G-026 | S0-09 | line 2 within 33 |
| S0-09.fbr.1 | fbr | Энэ хэмжээнд бодит цус бараан улаан,<br>эс нь харагдахгүй. | 36 / 18 | At this scale real blood is dark red; its cells cannot be seen. (shown when the button «Бодит цус», S1-07.btn.1 reused, is pressed: opaque dark red without grains) | F-185, F-011 | G-131 | free tool | bio veto: «Бодит цус» |
| S0-09.cap.2 | cap | Томруулагчийг тэмдэглэсэн газар руу<br>чиглүүлээд дараарай. | 35 / 20 | Aim the magnifier at the marked spot and press. | - | G-175* | S0-09 | - |
| S0-09.h1.1 | h1 | Загварын дугуй тэмдэг рүү чиглүүлээрэй. | 39 | Aim at the round mark on the model. | - | G-133 | S0-09 | - |
| S0-09.fbr.2 | fbr | Томруулагч энэ газрыг эсийн хэмжээнд<br>харуулж байна. Одоо тийшээ орно. | 36 / 32 | The magnifier shows this spot at the size of cells. Now we go there. (the lens carries its own strip values, F-185) | F-185, F-143 | G-175* | S0-09 | - |
| S2-11.cap.1 | cap | Насны тохируулгыг дөрвөн удаа дараарай.<br>Загварыг ажиглаарай. | 39 / 20 | Press the age dial four times (marks 35, 45, 55, 65). Watch the model. | F-183, F-153 | G-139 | S2-11 | - |
| S2-11.cap.4 | cap | Насны тохируулгыг хоёр удаа дараарай. | 37 | ROUTE VARIANT, jury demo: the model arrives at mark 45 (P2 page first), then two presses (55, 65); takes the role of S2-05.cap.5 | F-183 | G-139 | S2-11 (demo) | - |
| S2-11.cap.2 | cap | Өнөөдөр: нарийн хэсэгт цус хамаагүй<br>хурдан урсана. | 35 / 14 | Today: in the narrow part the blood flows much faster. (mark 65, after S2-06.cap.1; F-186's student wording, first half) | F-186, F-064 | G-056 | S2-11 | - |
| S2-11.fbr.1 | fbr | Нарийслын цаана, хананы дэргэд цус<br>удааширч, буцаж эргэнэ. | 34 / 23 | Just after the narrowing, near the wall, the blood slows and turns back. Shown ONLY inside the magnifier lens (D-020 (2)); a free-tool line, completes nothing | F-186 | G-055 | S2-11 free tool | not «эргэлдэнэ» (swirl) |
| S2-11.cap.3 | cap | Томруулагчийг бүрхүүл рүү чиглүүлээрэй. | 39 | Aim the magnifier at the cap. (the lens then holds S2-06.cap.2) | F-086 | G-071*, G-175* | S2-11 | - |
| S3-11.cap.1 | cap | Загварт: бөглөрлийн дараах зүрх.<br>Өвөөгийн зүрхийг сонгоорой. | 32 / 27 | In the model: the heart after the blockage. Select grandfather's heart. (after ROOM.cap.1; NOTE.note.33 stands) | F-189 | G-180, G-062, G-178 | S3-11 | «Өвөөгийн» short form: Bat named earlier on the route |
| S3-11.fbr.1 | fbr | Бөглөрлийн цаадах булчин бараг агшихгүй.<br>Зүрх нэг цохилтод бага цус шахаж байна. | 40 / 39 | The muscle beyond the blockage barely contracts. The heart pushes less blood per beat. (only the healthy gauge shows a number, G-172) | F-189, F-188, F-184 | G-181, G-172 | S3-11 | - |
| NOTE.note.31 | note | Загвар: хэр бага нь хүн бүрд өөр. | 33 | Strip note while the patient's gauge is shown: model; how much less differs from person to person (F-189's label) | F-189 | - | S3-11, S4-06 | - |
| S3-12.cap.1 | cap | Цагийн тохируулгыг дарж, бүлэн жижиг<br>байх үеийг үзээрэй. | 36 / 19 | Press the time dial and see the moment when the clot was still small (a partial clot with blood flowing past it). BIG line 1 before it: STEP.ttl.4 | F-190 | G-139, G-086 | S3-12 | N-2 |
| S3-12.fbr.1 | fbr | Жижиг хэлтэрхий (эмбол) урсгалаар явж,<br>булчин доторх нарийн судсыг бөглөж болно. | 38 / 41 | A small fragment (embolus) can travel with the flow and block very small vessels inside the muscle. NEW TERM «эмбол» (G-084 first use) | F-190 | G-084, G-170* | S3-12 | one new term |
| NOTE.note.34 | note | Булчин доторх нарийн судсыг томруулав. | 38 | Strip note while the receiving vessel is drawn (inset or lens): the very small vessels in the muscle are drawn enlarged (F-190's label) | F-190 | G-125 | S3-12 | - |
| S3-12.cap.2 | cap | Дахин дараарай: өөр нэг жижиг хагарал. | 38 | Press again: another small crack (one whose clot does not block). | F-191 | G-074 | S3-12 | - |
| S3-12.fbr.2 | fbr | Жижиг хагарал эдгэрч болно. Бүлэн нь<br>хучигдаж, хуримтлал нэг алхам зузаарна. | 36 / 39 | A small crack can heal. The clot is covered over and the deposit grows a step thicker. (F-191's student wording) | F-191, F-088 | G-171*, G-067 | S3-12 | - |
| S3-12.pan.1 | pan | Хуримтлал ингэж алхам алхмаар томорч<br>болно. Хүн үүнийг мэдрэхгүй байж болно. | 36 / 39 | A deposit can grow like this, step by step. A person may not feel it. (never 'it healed, so it is safe') | F-088, F-191 | G-067 | S3-12 | - |
| C2-01.pan.3 | pan | Дараа нь эмч нар бөглөрсөн судсыг хэрхэн<br>нээдгийг харна. | 40 / 15 | Next you will see how doctors open a blocked artery. (replaces C2-01.pan.2: no change of magnification in the room) | - | G-062 | C2-01 | - |
| S4-06.cap.3 | cap | Зүүнд эрүүл зүрх. Баруунд Батын өвөөгийн<br>зүрх. | 40 / 5 | ROUTE VARIANT, routes without S0-07 (short): left a healthy heart, right Bat's grandfather's heart. | - | G-178 | S4-06 (short) | R-9 style |
| S4-06.cap.2 | cap | Өвөөгийн зүрхийг сонгоод, эрүүл зүрхтэй<br>харьцуулаарай. | 39 / 14 | Select grandfather's heart and compare it with the healthy heart. (before page 1, S4-06.fig.1) | F-189 | G-178 | S4-06 | - |
| S4-06.fbr.2 | fbr | Сорвитой хэсэг агшдаггүй. | 25 | The part with the scar does not contract. (after page 2, S4-06.pan.1, the scar's first use; time value STRIP.fld.time.10) | F-192, F-128 | G-081*, G-181 | S4-06 | - |
| S4-10.pan.1 | pan | Ховдлыг хөндлөн зүссэн загвар. Сорви<br>цайвар, арай нимгэн, агшдаггүй. | 36 / 31 | The ventricles cut across. The scar is pale, a little thinner, and does not contract. | F-192 | G-043, G-081*, G-181 | S4-10 (EXTRA) | - |
| S5-05.pan.1 | pan | Загвар дууслаа. Өнөөдөр Батын өвөөгийн<br>судас нарийссан ч бөглөрөөгүй. | 38 / 30 | The model is over. Today Bat's grandfather's artery is narrowed, not blocked. (title STEP.ttl.5; the hearts are back in state (a), no scar, F-192) | F-187, F-192 | G-061, G-062 | S5-05 page 1 | back to today |
| S5-05.cap.1 | cap | Батад туслаарай: дараагийн хэсгийн савыг<br>түүхийн дарааллаар сонгоорой. | 40 / 29 | Help Bat: choose the bin of the next piece in story order. (the kit bins of xr review 4.3; no word on a bin) | - | G-183 | S5-05 | - |
| S5-05.name.1 | cap | Холестерин | 10 | Name of the hovered bin, shown in the caption's third line (G-183: named by what it stands for; the kit material is named only in the teacher guide) | F-071 | G-064 | S5-05 | hover line |
| S5-05.name.2 | cap | Цагаан эс | 9 | As above | F-073 | G-006 | S5-05 | hover line |
| S5-05.name.3 | cap | Ялтас | 5 | As above (never a cell, Ruling P) | F-100 | G-007 | S5-05 | hover line |
| S5-05.name.4 | cap | Фибрин | 6 | As above | F-106 | G-089 | S5-05 | hover line |
| S5-05.name.5 | cap | Улаан эс | 8 | As above | F-107 | G-005 | S5-05 | hover line |
| S5-05.name.6 | cap | Судасны хана | 12 | As above: the pre-placed wall (never «утас», G-183) | - | G-030 | S5-05 | hover line |
| S5-05.fbr.1 | fbr | Холестерин ханан дотор нэвтэрч үлдлээ. | 38 | Cholesterol passed into the wall and stayed (accepted only inside the wall, bio part 2 item 10) | F-071 | G-064 | S5-05 | - |
| S5-05.fbr.2 | fbr | Цагаан эс хананд орж, өөх залгиж үлдлээ.<br>Дээр нь бүрхүүл үүслээ. | 40 / 23 | The white cell went into the wall, swallowed fat and stayed. A cap formed over it. | F-073, F-079 | G-006, G-071* | S5-05 | - |
| S5-05.fbr.3 | fbr | Бүрхүүл хагарч, ялтас хагаралд наалдлаа. | 40 | The cap cracked and platelets stuck to the crack. | F-099, F-100 | G-007, G-074 | S5-05 | - |
| S5-05.fbr.4 | fbr | Фибриний утаслаг бүлэнг бэхэллээ. | 33 | Fibrin threads fastened the clot. | F-106 | G-089, G-086 | S5-05 | - |
| S5-05.fbr.5 | fbr | Улаан эс баригдаж, люмен бөглөрлөө. | 35 | Red cells were caught and the lumen was blocked. | F-107 | G-005, G-037 | S5-05 | - |
| S5-05.fbw.1 | fbw | Түүхэнд юу түрүүлж болсныг санаарай. | 36 | Remember what happened first in the story. | - | - | S5-05 | - |
| S5-05.h1.1 | h1 | Эхлээд юу ханан дотор орсныг санаарай. | 38 | Remember what went into the wall first. | - | G-030 | S5-05 | - |
| S5-05.pan.2 | pan | Чи загвараа угсарлаа.<br>Ангидаа үүнийгээ тайлбарлаарай. | 21 / 31 | You have built your model. Explain it in class. | - | G-133 | S5-05 | end page |
| S5-03.ttl.1 | ttl | Батын зөвлөгөө | 14 | Bat's advice (title of the merged S5-03) | F-193 | - | S5-03 | - |
| S5-03.pan.2 | pan | Бат 15 настай, чамтай чацуу. Түүний<br>амьдралд нэг зүйлийг сольж, гүйлгээрэй. | 35 / 39 | Bat is 15, your age. Switch one thing in his life and run the model. (forward-looking for Bat and the class; never 'if only grandfather had', F-193; the four cards S2-07.card.1-4) | F-193, F-097(label), F-130 | G-106 | S5-03 page 1 | takes S2-07.pan.1 |
| S5-03.call.1 | call | Өөрчлөөгүй зам | 14 | Label of the first path in the run: the path without the change (replaces S2-07.call.1 «Өвөөгийн зам» in this use; the second label stays S2-07.call.2 «Өөр зам») | F-097(label) | - | S5-03 | - |
| S5-04.pan.3 | pan | Ангидаа урьдчилан сэргийлэх гурван<br>дүрэм бичиж, гэрийнхэндээ зөвлөөрэй. | 34 / 36 | In class: write three prevention rules and give advice to someone at home. (F-193's verbs are 'lower the risk', 'help prevent': the rules are the students' own) | F-193 | G-120 | S5-04 (every route) | - |

## B. Rows of SCRIPT that the new steps change (beyond the expert's Dorj -> Bat rewrite of section 31)

| Existing id | Why | Proposal |
|---|---|---|
| MENU.menu.4 «Бэлтгэл» | Scene 0 is the model room (U-8) | «Загварын өрөө» (= ROOM.ttl.1) |
| S0-04.pan.1 (expert's three lines) | Kept as page 1 of S0-04 (story and mission in one explain page); no new story rows are needed. The mission's "what lowers the risk" half (F-193) is said by S5-03 and S5-04, not on this page | none |
| S0-06.cap.3 «Өсгөлт 100× / ... 30 см» | False for the 40× cutaway that is now the dial's first mark (F-185, D-023) | replaced on every route by S0-06.cap.6; S0-06.cap.2 (10×) is no longer shown |
| S1-07.btn.1 «Бодит цус» | Reused as the cutaway's true-blood button (F-185 ruling) | reuse, plus S0-09.fbr.1 |
| S3-01.ttl.1 «Хагарлаас бүлэн хүртэл» | The Алхам 3 badge (U-2) | STEP.ttl.3 «Алхам 3: Хагарал, бүлэн» as the title, or keep the old title and show the badge on the menu only (expert's choice) |
| S2-02.pan.1 | Now asked at the model; "30 years" stays (15 -> 45 = mark 4, F-183) | none |
| S2-07.pan.1, .ttl.1, .pan.2, .h1.1 | S2-07 leaves Scene 2; its run moves into S5-03 with a forward-looking first page (S5-03.pan.2) | retired; S2-07.card.1-4, .btn.1, .call.2, .fig.1, .pan.3 reused in S5-03; S2-07.call.1 «Өвөөгийн зам» replaced there by S5-03.call.1 |
| S2-05.cap.1, .cap.5; S2-06 window-block use | S2-05 and S2-06 are replaced by S2-11 at the model | S2-05.cap.2, .cap.3, .pan.1 and S2-06.cap.1, .pan.1, .pan.2, .cap.2 reused in S2-11; S2-05.cap.1, .cap.5 retired; S2-11 has a demo form starting at mark 45 (S2-11.cap.4 takes the role of S2-05.cap.5) |
| C2-01.pan.2 | No change of magnification in the room | replaced by C2-01.pan.3 |
| S4-04.cap.0 «Өсгөлт 100×» | If Scene 4's model is the cutaway (U.4), the value is the cutaway's (40×); F-155 (Scene 4 at 100×) to be revisited | template «Өсгөлт {MMAG}×» (expert and F-155) |
| S4-07.pan.3 (expert's forward-looking page) | Kept as page 2 of S4-07: it leads into Scene 5 | none |
| S5-01.* | Replaced by S5-05 | retired |
| S5-03.pan.1, .card.1-3, .fbr.1 | Page 2 of the merged S5-03 | none |

Rows reused unchanged by the new steps: S0-04.cap.1 (the LAD on either heart), S0-06.cap.1, .cap.4, .pan.1, .cap.5,
.fbr.1; S2-05.cap.2, .cap.3, .pan.1; S2-06.cap.1, .pan.1, .pan.2, .cap.2 (the thin cap, now in the lens); S4-06.fig.1,
.pan.1, .call.1, .pan.2; G-172's gauge label and the healthy value «Нэг цохилтод: 70 орчим мл»; the strip templates for
the model's slow motion (STRIP.fld.time.3 with K_M) and the lens's own values.

## C. FACTS behind the lines (all rows now exist; "pending" items for round 2)

| Topic | Row | Lines |
|---|---|---|
| Grandfather 65, dial 15 -> 65 in five runs | F-183 | S2-11.cap.1 |
| LAD territory (not named on screen) | F-184 | S0-07.fbr.2, S3-11.fbr.1 |
| Cutaway 40×, N = 20, K_M = 1,000; true blood | F-185 | ROOM.cap.1, NOTE.note.30, S0-06.cap.6, S0-09.fbr.1, S0-09.fbr.2 |
| Flow in and after a narrowing | F-186 | S2-11.cap.2, S2-11.fbr.1 |
| Rest and effort, chest pain on the stairs | F-187 (+ F-065, F-188) | S0-07.fbr.1, .fbr.2, .pan.2, .ans.2, .ans.3 |
| Wall motion and blood per beat after the blockage | F-189 | S3-11.fbr.1, NOTE.note.31 |
| Microembolism | F-190 | S3-12.cap.1, .fbr.1, NOTE.note.34 |
| Healed crack | F-191, F-088 | S3-12.fbr.2, .pan.1 |
| Scar: months later, pale, thinner, does not contract | F-192, F-128 | STRIP.fld.time.10, S4-06.fbr.2, S4-10.pan.1 |
| What lowers the risk | F-193 | S5-03.pan.2, S5-04.pan.3 |
| Pending for the expert | - | the names of the diagonal and septal branches for the second legend page (S0-07.cap.3); whether F-155 (Scene 4 at 100×) becomes the cutaway's 40× |
