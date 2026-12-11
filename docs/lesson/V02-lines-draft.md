# V02 lines draft - student text for SCENES part V (Update 02, D-036)

RETIRED 2026-12-08 (T-008 Wave B): moved into SCRIPT sections 38-39 (`docs/content/SCRIPT.md`; bio round 2 and the
D-040 re-ruling). SCRIPT is the only source of the route V lines; this file is kept as history and is not read by any tool.

Section 4 at the end (added 2026-12-11 17:03 +0800, D-052, T-009) is CLOSED as well: moved to SCRIPT section 44
(V4-02.cap.3, PROV pending the teacher; `docs/reviews/bio-2026-12-11-closeup.md` item 2). Kept as history.

Owner: lesson-designer. Status: DRAFT for the biomedical-content-expert (T-008 Wave A round 1, 2026-12-07). Nothing here
is final student text: every NEW line below must be reviewed and moved into `docs/content/SCRIPT.md` by the expert (Wave A
round 2), who may rewrite or veto any of them. When that is done this file is retired, as `U01-new-lines-draft.md` was.
Every Mongolian line was written by an AI agent; no teacher, physician or native-speaking editor has read it.

How to read:

- Ids are part V's step ids (`V3-02.fbr.1`); `V.*` ids are shared by several steps (buttons, strip notes, the ride's calm
  line). Kinds and budgets as in SCRIPT "How to read": cap = caption (2 lines, 40 planned / 43 fit per line), pan = full
  panel (3 lines), ans = sentence answer (39, plan 36) or word answer (23), btn (two in a row 22 together), note = the
  strip's note row (44), card = picture card label.
- Len = characters per line, counted by a script (Python `len`, placeholders counted as their literal text, `{PN}` as
  written). `audit:text-fits` stays binding.
- "Reuse" = an existing SCRIPT row used UNCHANGED (already reviewed); only its use is new. "Reuse, part" = one line of a
  reviewed row under a new id (the text unchanged, the row split). "NEW" = new wording, needs review.
- FACTS: the row the line rests on; "new row needed" = a claim FACTS does not hold yet (the expert writes it in Wave A).
- Glossary: the rows of the terms used; "*" = provisional term.

Counts (75 rows): 35 rows carry new wording of this designer (26 wholly NEW - buttons, answers, lines - and 9 that
join a new line to a reviewed one or shorten one); 10 rows take the biomedical-content-expert's working text of the
V02 plan review (`docs/reviews/bio-2026-12-07-V02-plan.md`, V-1 to V-14; Simplifications 50-55) unchanged or split to
fit; 10 rows are "reuse, part"; 20 rows reuse reviewed SCRIPT rows unchanged. One new term at most per page is the aim
(question 5 is the one doubtful page).

Revised the same day after the bio plan review (V-1 to V-20): «Чи улаан эс» withdrawn (V-3), the vehicle is «капсул»
(G-197); the light is the pulse, the blood flows all the time (V-2); the body's colour legend is by oxygen (V-1); the
route marker (V-6); a true-density moment V3-03 (V-8); ride 2 and ride 3 show no narrowing, clot or stent from the
capsule (V-10); verbs of the ride from G-199 (V-7).

## 1. Shared rows (buttons, the ride's calm line, strip notes)

| Id | Kind | Mongolian | Len | English meaning | FACTS topic | Glossary | Source |
|---|---|---|---|---|---|---|---|
| V.btn.1 | btn | Явах | 4 | Go (starts a ride; a deliberate press) | - | - | NEW |
| V.btn.2 | btn | Цонхоор харах | 13 | Watch from the window (the ride's still alternative: one world fade to the arrival point; private, never shown on the cast screen or in the log as a refusal). Pair with V.btn.1: 17 of 22 | - | - | NEW |
| V.btn.4 | btn | Судсанд орох | 12 | Go into the artery: the entry press of V3-01 and V6-03 (the zoom press heart -> artery of UI-153; the route marker, then one world fade to the ride's still start pose). Alone in its row (24) | F-207 | G-021 | NEW |
| V.menu.1 | menu | Капсулаар аялах | 15 | Ride in the capsule (the menu item of UI-146 / J.16, a drawn on / off toggle; off = every ride is a world fade; the preset `ride=fade` sets it off). Within UI-51's 6 menu items (UI owner) | - | G-197* | NEW |
| V.calm.1 | pan | Аялал зогслоо. | 14 | The ride has stopped. Line 1 of the calm panel after a calm press in a ride (CALM.pan.1 stays as lines 2-3); on «Үргэлжлүүлэх» the student is back at the ride's still start (UI_RULES J.16 ruling 7) | - | - | NEW |
| V.note.1a, V.note.1b | note | Гэрэл нь судасны цохилтыг харуулна.<br>Цус өөрөө тасралтгүй урсдаг. | 35 / 28 | The light shows the pulse. The blood itself flows all the time. Bio's label of Simplification 52 / G-196 (V-2), split into two strip notes shown in turn (the whole sentence, 64, is over the 44 of a note); or one caption line pair if the expert prefers. While the pulse light runs on the body | F-204, Simplification 52 | G-046, G-196 | Bio wording (V-2), split here |
| V.note.2 | note | Зөвхөн гол судсуудыг харуулав. | 30 | Only the main vessels are shown (first sentence of Simplification 50; the second, «Биед судас үүнээс хавьгүй олон.», 30, takes the next turn). Replaces this draft's earlier "the body is drawn see-through" | F-198, Simplification 50 | G-187 | Bio wording (V-14) |
| V.note.3 | note | Капсул улаан эсээс {PN} дахин том. | 34 (32 with «13») | The capsule is PN times larger than a red cell (PN computed). ONLY under the fallback scale (a) of SCENES V.5 (V-3: a capsule larger than its neighbours is called a capsule and its size factor is stated); under the default (b) the capsule has exactly a neighbour's size and this note is not shown | F-002, F-208 | G-197* | NEW |
| V.note.4 | note | Хулганад ажигласан, хүнд зураглаагүй. | 37 | Seen in mice; never filmed in a person. The strip form of S2-04.cap.3 while the white cells enter the wall (V4-03) | F-062, F-073 | - | NEW (short form of a reviewed caption) |
| V.note.5 | note | Улаан эс эргэлдэж, нугардаг; капсул тэгш. | 41 | Red cells tumble and bend; the capsule stays level. Short form of bio's V-5 label «Жинхэнэ улаан эс эргэлдэж, нугардаг; капсул тэгш явна.» (54, over the 44 of a note). While a ride plays | F-005, F-208 | G-005, G-197* | NEW (short form of bio V-5) |
| V.legend.1, V.legend.2 | legend | Улаан: хүчилтөрөгч ихтэй цус<br>Хүрэн улаан: хүчилтөрөгч багатай цус | 28 / 36 | The body view's colour legend BY OXYGEN (V-1, G-195; never «артери» / «вен» as colour names). A drawn legend plate with two colour swatches and a shape cue each (xr / art). Replaces this draft's earlier "blood in veins is dark red" note, which was false for the lung vessels | F-206, F-010 | G-195 | Bio wording (V-1) |
| V.note.7 | note | Нарийн судсыг бүдүүн зурсан. | 28 | Thin vessels are drawn thicker (Simplification 51). In every frame in which a body vessel is drawn more than about 1.25 times its true width | F-199, F-200 | - | Bio wording (V-13) |
| V.note.8 | note | Нэг улаан эсийг хэт томруулж зурсан. | 36 | One red cell, drawn far larger (the route marker of V3-01, Simplification 54); with the time value «Товчилсон» | F-207, F-002 | G-005 | Bio wording (V-6) |
| V.note.9 | note | Бодит цусанд улаан эсүүд бараг шүргэлцэнэ. | 42 | In real blood the red cells almost touch (V-8): with the thinning value «1/{N}» in every ride frame, and as the feedback of the true-density moment V3-03 | F-011, F-148 | G-005 | Bio wording (V-8) |
| V.ride.cap.1 | cap | Капсул бол зохиомол. Жинхэнэ улаан эсэд<br>хүн суух зай байхгүй. | 39 / 21 | The capsule is made up: a real red cell has no room for a person (Simplification 55, V-3). The caption that stands during EVERY ride (no text change during a ride, UI-48) | F-208, F-002 | G-197* | Bio wording (V-3) |

## 2. Step rows

| Id | Kind | Mongolian | Len | English meaning | FACTS topic | Glossary | Source |
|---|---|---|---|---|---|---|---|
| V0-01.* | - | (S0-01.fld.1, .pan.1-.pan.5, .card.1, .btn.1) | - | Fit check | - | - | Reuse |
| V0-02.* | - | (S0-03.pan.1, .pan.2, .fbr.1) | - | Calm view rehearsal; first use of «тайван горим» | - | G-157* | Reuse |
| V0-03.pan.1 | pan | (S0-04.pan.1: «Бат 9-р ангийн сурагч. Түүний өвөөд титэм / судасны нарийсал илэрчээ. Зохиомол хүмүүс. / Батад өвөөдөө тайлбарлахад нь туслаарай.») | 41 / 42 / 39 | The story in one panel: Bat, his grandfather's narrowing, invented people, the mission | F-183 | G-061 | Reuse |
| V1-01.cap.1 | cap | Энэ бол хүний биеийн тунгалаг загвар.<br>Зүрхнээс цус гарах судсыг олж дараарай. | 37 / 39 | This is a see-through model of the human body (FIRST USE of «хүний биеийн тунгалаг загвар», G-187: nobody's body). Find a vessel where blood leaves the heart and press it. Both great arteries at the heart's top (the aorta and the pulmonary trunk) are correct targets | F-198, F-206 | G-187, G-041, G-021 | NEW |
| V1-01.h1.1 | h1 | Зүрхний дээрээс гарах судсыг заагаарай. | 39 | Point at a vessel that leaves the top of the heart | F-197 (great vessels at the base) | G-041 | NEW |
| V1-01.fbw.1 | fbw | Энэ вен: цус зүрх рүү буцаж байна. | 34 | This is a vein: here blood is going back to the heart. (After a press on a vein, e.g. a vena cava or a pulmonary vein; the cue is the direction, never the colour, V-1; then choose again, rule 6) | F-198 | G-023 | NEW |
| V1-02.fbr.1 | fbr | Зүрх цохилох бүрд цусыг артери руу шахна.<br>Вен цусыг буцааж зүрх рүү авчирна. | 41 / 34 | With every beat the heart pushes blood into the arteries. Veins bring it back to the heart. (Replaces the earlier "arteries carry blood to the whole body", false for the lung arteries, V-1; two terms that are grade 8 revision, Bio VIII p. 40 - question 5) | F-198, F-188, F-204 | G-022, G-023 | NEW |
| V2-01.cap.1 | cap | Зүрхийг дарж, ойроос хараарай. | 30 | Press the heart to look closer (the zoom press body -> heart of UI-153; on routes without V2-01 it opens V2-02) | - | G-041 | NEW |
| V2-01.pan.1 | pan | Зүрхний булчин цусаа хаанаас авдаг вэ? | 38 | Prediction PV2: where does the heart muscle get its blood? | F-027 | G-042 | NEW |
| V2-01.ans.1 | ans | Зүрхний доторх цуснаас | 22 | From the blood inside the heart (the misconception of worksheet A1) | F-027 (to the expert: the thin innermost layer IS fed from the chamber; is this answer fair as the "other" option?) | G-041 | NEW |
| V2-01.ans.2 | ans | Гадаргуу дээрх судаснаас | 24 | From vessels on its surface (the key) | F-027 | G-021 | NEW |
| V2-02.cap.1 | cap | Урд талаар нь уруудсан судсыг олоорой. | 38 | Find the vessel that runs down the front (line 2 of S0-04.cap.1) | F-027, F-184 | - | Reuse, part |
| V2-02.fbr.1 | fbr | Чиний таамаглал: {PV2}<br>Зүрхний титэм судас булчинд цус хүргэнэ. | 41 max / 40 | You predicted: ... The coronary artery brings blood to the muscle. FIRST USE of «зүрхний титэм судас» on every route. Layout as S0-07.fbr.2 after QA m-1 (title + the answer as BODY line 1) | F-027 | G-026 | NEW |
| V2-02.fbr.2 | fbr | Зүрхний титэм судас булчинд цус хүргэнэ. | 40 | Short and demo form without the prediction line | F-027 | G-026 | NEW (line 2 of .fbr.1) |
| V3-01.cap.1 | cap | Өвөө 15 настай байхад, чамтай чацуу.<br>Улаан эс шиг жижиг болсноо төсөөлөөрэй. | 36 / 39 | When grandfather was 15, your age. Imagine you have become as small as a red cell (V-3: "imagine you are as small as a red cell", never "you are a red cell"). Button V.btn.4 «Судсанд орох»: the route marker (V.note.8) at the heart's scale, then one world fade to ride 1's still start pose (V-6, UI-153) | F-183, F-207 | G-005 | NEW |
| V3-02.cap.1 | - | (V.ride.cap.1 at the still start pose, with V.btn.1 «Явах» / V.btn.2 «Цонхоор харах»; it stands through the ride) | - | The capsule label stands from the start pose to the stop (UI-145, UI-48); the calm view is on the control bar (rehearsed in V0-02). The earlier draft «Чи улаан эс.» is WITHDRAWN (bio V-3) | F-208 | G-197* | Bio wording |
| V3-02.pan.1 | pan | Хөршүүдийн аль нь хамгийн жижиг вэ? | 35 | Which of your neighbours is the smallest? (three PICTURE cards without words: a red cell, a white cell, a platelet, as stills; "which one", never "which cell": Ruling P) | F-002, F-017, F-020 | - | NEW |
| V3-02.fbw.1 | fbw | Зургийн хэмжээг харьцуулаарай. | 30 | Compare the sizes in the pictures. (after a wrong card, rule 6) | - | - | NEW |
| V3-02.fbr.1 | fbr | Ялтас (тромбоцит): эсийн жижиг хэсэг.<br>Цус бүлэгнэхэд оролцоно. | 37 / 24 | Platelet (thrombocyte): a small piece of a cell. It takes part in clotting. FIRST USE of «ялтас (тромбоцит)» on every route | F-100, F-158, F-017 | G-007, G-087 | NEW |
| V3-03.cap.1 | cap | «Бодит цус» товчийг дараарай. | 29 | Press the «Бодит цус» button (S1-07.btn.1 reused): the true-density moment every route with a ride must keep (V-8, F-148) | F-148, F-011 | G-131 | NEW |
| V3-03.fbr.1 | fbr | (V.note.9 as a caption line: «Бодит цусанд улаан эсүүд бараг шүргэлцэнэ.») | 42 | In real blood the red cells almost touch | F-011, F-148 | G-005 | Bio wording |
| V4-01.pan.1 | pan | Олон жилд өөх хаана хуримтлагдах вэ? | 36 | Prediction PV4: over many years, where will fat build up? (word answers .ans.1 / .ans.2) | F-070, F-071 | G-065 | NEW |
| V4-01.ans.1 | ans | Ханан дээр | 10 | On the wall (the teacher's slide wording; correction row 2) | F-070 | G-030 | NEW |
| V4-01.ans.2 | ans | Ханан дотор | 11 | Inside the wall (the key) | F-070, F-071 | G-030 | NEW |
| V4-02.cap.1 | cap | (S2-03.cap.1: BIG «Секундэд {MO} сар» + «Насны тохируулгыг дарж, 10 жил урагшлаарай.») | 17 / 42 | The age dial: ten years forward | F-153, F-183 | G-139 | Reuse |
| V4-02.fbr.1 | fbr | Чиний таамаглал: {PV4}<br>Холестерин ханан дотор нэвтэрч үлдлээ. | 28 max / 38 | You predicted: ... Cholesterol passed into the wall and stayed. (line 2 = S5-05.fbr.1; the teacher's step 1) | F-070, F-071 | G-064 | Reuse, part (line 2) |
| V4-03.cap.1 | cap | (S2-03.cap.1 again, same value line) | - | Ten more years | F-153 | G-139 | Reuse |
| V4-03.fbr.1 | fbr | Цагаан эс хананд орж, өөх залгиж үлдлээ.<br>Энэ нь өөхний хуримтлал (товруу). | 40 / 33 | The white cell went into the wall, swallowed fat and stayed. This is a fatty deposit (plaque). Line 1 = S5-05.fbr.2 line 1; line 2 = S2-04.cap.0 (FIRST USE of «өөхний хуримтлал (товруу)»). Strip V.note.4 while the cells enter | F-073, F-062, F-067 | G-006, G-013, G-067 | Reuse, part |
| V4-04.cap.1 | cap | Өсгөлт {MMAG}×<br>Насны тохируулгыг хоёр удаа дараарай. | 14 / 37 | BIG value line (the cutaway's magnification, 40) and S2-11.cap.4: press the age dial twice | F-185, F-183 | G-124, G-139 | Reuse (ROOM.cap.1 line 1 + S2-11.cap.4) |
| V4-04.fbr.1 | fbr | Хана гадагш товойж, судас нарийсаагүй.<br>Дээр нь бүрхүүл үүслээ. | 38 / 23 | The wall has bulged outward; the vessel has not narrowed. A cap formed over it. (line 2 = S5-05.fbr.2 line 2; FIRST USE of «бүрхүүл»; "not narrowed" at 45: F-085 says the channel is almost unchanged - the expert may want «бараг нарийсаагүй», 44, over) | F-085, F-079 | G-063 (wording), G-071* | NEW (line 1) + Reuse, part |
| V4-05.fbr.1 | fbr | Өвөө өнөөдөр 65: судас нь нарийссан.<br>Нарийсал нь бөглөрөл гэсэн үг биш. | 36 / 34 | Grandfather today, 65: his artery has narrowed. A narrowing does not mean a blockage. (line 2 = S0-07.pan.2 line 2) | F-187, F-183, D-023 | G-061, G-062 | NEW (line 1) + Reuse, part |
| V4-06.* | - | (S0-07.cap.2; S0-07.fbr.2 lines 2-3; S0-07.pan.2 line 1) | - | DEEPEN, the stairs on the body's heart: press the stairs button; on the stairs the heart requires more blood, the narrowed artery could not deliver all of it; that is why his chest hurts on the stairs. Legend rows ROOM.call.1 / .2 | F-187, F-188 | G-176*, G-061 | Reuse |
| V5-01.* | - | (STEP.ttl.3; S3-01.pan.1; S3-01.btn.1 «Энд үзэх»; S3-01.btn.2 «Зургаар үзэх») | - | The "what if" frame, the clot's first use, "nobody is in pain"; «Энд үзэх» starts ride 2 (with `ride=off`: a world fade) | Simplification 44, F-099 | G-180, G-086 | Reuse |
| V5-02.cap.1 | - | (V.ride.cap.1 during ride 2) | - | Ride 2 runs along the unbroken upstream wall at 65 and shows no narrowing (V-10); "today, 65" was said by V4-05; the earlier draft «Өнөөдөр, 65 нас. Хуримтлал руу явцгаая.» is WITHDRAWN (it promised a ride to the deposit, and «явцгаая» suggests the capsule chooses where to go, V-7) | F-208 | G-197* | Bio wording |
| V5-02.pan.1 | - | (S3-02.pan.1 + S3-02.card.1-3) | - | Prediction P3 at the arrival: what sticks to the crack first? | F-099, F-101 | G-074 | Reuse |
| V5-03.fbr.1 | fbr | Чиний таамаглал: {P3}<br>Бүрхүүл хагарч, ялтас хагаралд наалдлаа. | 26 max / 40 | You predicted: ... The cap cracked and platelets stuck to the crack. (line 2 = S5-05.fbr.3) | F-099, F-101 | G-071*, G-007, G-074 | Reuse, part |
| V5-04.cap.1 | cap | (S3-05.cap.1: «Тохируулгыг дахин дарж, урагшлаарай.») | 36 | Press the dial again and go forward | F-154 | - | Reuse |
| V5-04.fbr.1 | fbr | Фибрин, улаан эс нэмэгдэж, бүлэн улайлаа.<br>Судас бөглөрлөө. | 41 / 16 | Fibrin and red cells were added and the clot turned red. The artery is blocked. (line 1 = S3-91.pan.3; line 2 NEW: «Люмен бөглөрлөө.» would bring «люмен» as a second new term) | F-106, F-107 | G-089, G-092, G-062 | Reuse, part + NEW (line 2) |
| V5-05.cap.1 | cap | Загварт: бөглөрлийн дараах зүрх.<br>Зүрхийг сонгоорой. | 32 / 18 | In the model: the heart after the blockage. Select the heart. (line 1 = S3-11.cap.1 line 1; line 2 NEW: the body has one heart) | F-189 | G-180, G-062 | Reuse, part + NEW (line 2) |
| V5-05.fbr.1 | fbr | Бөглөрлийн цаадах булчинд цус хүрэхгүй.<br>Энэ бол зүрхний шигдээс (инфаркт). | 39 / 34 | Beyond the blockage no blood reaches the muscle. This is a heart attack (infarction). FIRST USE of «зүрхний шигдээс (инфаркт)» | F-113, F-184, F-189 (to the expert: "no blood" against the tiny collateral flow of F-027) | G-079, G-042 | NEW |
| V5-05.fbr.2 | fbr | Ийм бүлэнгүйгээр ч шигдээс болж болно.<br>Батын өвөөгийн зүрх цохилсоор. | 38 / 30 | A heart attack can also happen without such a clot. Bat's grandfather's heart keeps beating. (line 1 = S3-06.pan.1 line 3, rule 14 (b); line 2 = S3-05.cap.4 line 2, F-164) | F-113, F-164 | G-079 | Reuse, part |
| V5-06.* | - | (STEP.ttl.4; S3-12.cap.1, .fbr.1, .cap.2, .fbr.2; NOTE.note.34) | - | DEEPEN: the teacher's step 4 - a fragment (embolus) and a small crack that heals | F-190, F-191 | G-084, G-171* | Reuse |
| V5-90.* | - | (S3-90.pan.1, .pan.2) | - | The teacher-skip bridge (`s3=skip`) | F-113 | - | Reuse |
| V5-91.* | - | (S3-91.pan.1-.pan.4) | - | The diagram version (private choice) | F-099, F-107 | - | Reuse |
| V6-01.pan.1 | - | (C2-01.pan.3: «Дараа нь эмч нар бөглөрсөн судсыг хэрхэн / нээдгийг харна.») | 40 / 15 | Next you will see how doctors open a blocked artery | - | G-062 | Reuse |
| V6-01.cap.1 | cap | Өсгөлт {MMAG}×<br>Баллоныг товч барьж хийлээрэй. | 14 / 30 | BIG value line (40) and: hold the button to inflate the balloon. FIRST USE of «баллон» (the model shows it on the wire; S4-04.pan.1's definition is not shown on route V) | F-123, F-155 | G-098 | NEW (line 2) |
| V6-01.fbr.1 | fbr | (S4-04.fbr.1: «Бүлэн, хуримтлал хоёр хананд шахагдлаа.») | 39 | The clot and the deposit were pressed against the wall | F-123 | - | Reuse |
| V6-02.cap.1 | - | (S4-05.pan.1: «Одоо стент (тэлэгч): баллон дээр суулгасан / торон хоолой. Тэр судсанд үлдэнэ.») | 41 / 32 | The stent's first use; as a caption with the hold button S4-04.btn.1 «Хийлэх» | F-123, F-161 | G-099 | Reuse |
| V6-02.fbr.1 | fbr | Стент үлдэж, судсыг нээлттэй барина. | 36 | The stent stays and holds the artery open. (S4-05.fbr.1 says «люменийг»; «люмен» is not used on route V) | F-123 | G-099 | NEW (variant of S4-05.fbr.1) |
| V6-03.cap.1 | cap | Цус дахин урслаа. Цустай хамт урсацгаая. | 40 | The blood flows again. Let us flow along with the blood (G-199 «цустай хамт урсана»; never "go", "swim", "steer"). Button V.btn.4 «Судсанд орох» (then V.ride.cap.1 with V.btn.1 / V.btn.2 at the start pose). Ride 3 runs downstream of the stent; no stent, deposit or clot is seen from the capsule (V-10) | F-123, F-208 | G-199 | NEW |
| V6-03.fbr.1 | fbr | Бүлэн, хуримтлал хананд шахагдаж үлдсэн.<br>Стент зөвхөн энэ нэг газрыг нээдэг. | 39 / 35 | The clot and the deposit were pressed into the wall and stayed. The stent opens only this one place. (S4-07.pan.2 lines 2-3) | F-123, F-181 | G-099 | Reuse, part |
| V6-03.fbr.2 | - | (S4-06.pan.2: «Энэ түүхэнд судас бүрэн нээгдэв. / Бодит амьдралд үргэлж тийм байдаггүй.») | 32 / 37 | In this story the artery opened completely. In real life it does not always. (rule 14 (g)) | F-128, F-127 | - | Reuse |
| V7-01.* | - | (STEP.ttl.5; S5-05.pan.1) | - | The "what if" model is over; today his artery is narrowed, not blocked | F-187 | G-180 | Reuse |
| V7-02.* | - | (S5-02.pan.1, .ans.1-3, .fbr.1) | - | The new case and THE LIFE MESSAGE: do not wait, call at once: {EMERGENCY_NUMBER} | F-135, F-137, F-138 | - | Reuse |
| V7-03.pan.1 | pan | Бат 15 настай, чамтай чацуу. Гурван<br>картыг дарж, зөвлөгөөг уншаарай. | 35 / 32 | Bat is 15, your age. Press the three cards and read the advice. Title S5-03.ttl.1; cards S2-07.card.1-4 (heredity locked) | F-193, F-130 | G-106 | NEW |
| V7-03.fbr.1 | fbr | Бат хэзээ ч тамхи татаж эхлэхгүй. | 33 | Bat never starts smoking. (line 1 of S5-03.fbr.2; the run line «Одоо загварыг гүйлгээрэй.» dropped: route V has no run) | F-130, F-193 | G-107 | Reuse, part |
| V7-03.fbr.2 | fbr | Бат давс бага хэрэглэнэ. | 24 | Bat eats little salt. (line 1 of S5-03.fbr.3) | F-130, F-133, F-193 | G-116 | Reuse, part |
| V7-03.fbr.3 | fbr | Бат илүү их дасгал хөдөлгөөн хийнэ. | 35 | Bat takes more exercise. (line 1 of S5-03.fbr.4) | F-130, F-193 | G-114 | Reuse, part |
| V7-03.fbr.4 | fbr | Удамшлыг өөрчилж болохгүй. | 26 | Heredity cannot be changed (press on the locked card; line 1 of S5-03.fbr.1; completes nothing) | F-132 | - | Reuse, part |
| V7-04.* | - | (S5-04.pan.3; S5-04.ttl.1 with the log page 1 labels S5-04.call.1-3; S5-04.pan.2) | - | The class task (three prevention rules, advise someone at home); the log; take the headset off slowly | F-193 | G-120 | Reuse |

## 3. Questions to the expert

1. SETTLED by bio V-3 (2026-12-07): «Чи улаан эс.» is withdrawn; V3-01.cap.1 line 2 says "imagine you have become as
   small as a red cell" and V.ride.cap.1 (Simplification 55) stands in every ride. Please check «болсноо төсөөлөөрэй».
2. V2-01.ans.1 «Зүрхний доторх цуснаас»: the innermost layer of the heart wall is fed from the chamber blood. Is the
   question fair as a prediction (never scored right or wrong when made), with V2-02.fbr.1 as the answer?
3. V5-05.fbr.1 «цус хүрэхгүй» ("no blood reaches"): F-027 says connections between branches are very small. Keep, or
   «цус бараг хүрэхгүй» (43, at the fit)?
4. V4-04.fbr.1 «судас нарийсаагүй» at age 45: F-085 "almost unchanged". A two-line rewrite is welcome.
5. V1-02.fbr.1 names artery and vein on one page: both are grade 8 revision (Bio VIII p. 40). One term per page, or two
   pages?
6. SETTLED by bio V-1, V-2, V-5, V-13, V-14 (Simplifications 50-55): the strip and legend rows of section 1 now carry
   the expert's working text; three are split or shortened to fit a 44-character note (V.note.1a/1b, V.note.5) - please
   confirm the split forms.
7. The ride's time value: each ride shows «{F}× удаан» (STRIP.fld.time.3) with the computed factor; no line claims the
   pod's speed is real.

## 4. CLOSED draft 2026-12-11: the D-052 wall close-up entry (T-009)

CLOSED 2026-12-11: accepted by biomedical-content-expert as drafted (`docs/reviews/bio-2026-12-11-closeup.md` item 2)
and moved to SCRIPT section 44 (row V4-02.cap.3, PROV; narration №46 in NARRATION.md). SCRIPT is the source; the
text below is history. Built in u02-lesson.js W4 (the close-up's first page) and plan-u02.js W4-01.

Context: xr 3c607b2 wired the wall close-up L3W (M = WALL_MAGNIFICATION = 3000, computed) into W4. At age 15, after the
section's dwell, one world fade into the close-up; the entry caption is today V.cap.1 BIG «Өсгөлт 3000×» +
V4-02.cap.2 «Товчийг барьж, цагийг урагшлуулаарай.» (`docs/research/evidence/T-009/wallcu-route/wcu-route-15-xr.jpg`).
Nothing on the page says WHAT the student now sees. In view (bio-2026-12-11-d051 part 3): the channel edge on top, the
single sheet of lining cells (drawn 4 µm with V.note.21 on the strip), the pale inner layer, the wavy elastic sheet,
a sliver of muscle. Intent (main session): "Closer: the inside of the artery wall - one layer of lining cells."
On route V3.1 «дотор давхрааны эс» has not been shown before (its first use on u01 is S2-01.fbr.2); V.note.21
«Дотор давхрааны эсийг зузаан зурсан.» uses it on this same view, so the caption should name it first. It is the
page's one new term.

| Id | Kind | Mongolian | Len | English gloss | F | G | Source |
|---|---|---|---|---|---|---|---|
| V4-02.cap.3 | cap | Ойроос: судасны ханын дотор тал.<br>Нэг эгнээ эсийг дотор давхрааны эс гэнэ. | 32 / 40 | Closer: the inner side of the vessel wall. The one row of cells is called the cells of the inner layer. NEW TERM «дотор давхрааны эс» on route V. Line 1: «Ойроос» as S4-09.pan.1 («Ойроос харъя:»), «ханын дотор тал» as S3-06.cap.2 («ханын дотор талаас»). Line 2: the GLOSSARY G-034 lesson sentence («... нэг эгнээ хавтгай эс бүрхдэг. Үүнийг дотор давхрааны эс гэнэ.») folded into one line; «хавтгай» (flat) left out for length (the cells are drawn thicker, V.note.21, so "flat" would be said beside a picture that is not). Shown with V.cap.1 BIG «Өсгөлт {MAG}×» (M = WALL_MAGNIFICATION) as the close-up's FIRST page, from the end of the fade in, for its reading allowance (readingAllowance(72) = 8 s in u02-lesson.js, or until narration №46 below has ended), then V4-02.cap.2 with the lever as today. Value + two lines = the three-line limit | F-212, F-035, F-033 | G-030, G-034, G-124 | NEW |
| V4-02.cap.3 (fallback, one line) | cap | Ойроос: нэг эгнээ дотор давхрааны эс. | 37 | Closer: one row of inner-layer cells. ONLY if the main session prefers one page: line 1 above V4-02.cap.2 (line 2) under the BIG value. Loses "the wall"; in the L3 card column a 37-character line wraps (as V4-02.cap.2 does in the frame above), so this form may run to four drawn lines: xr to measure first | F-212 | G-034, G-124 | NEW |

Proposed NARRATION.md line (D-050 format; the value «3000×» is never spoken, D-050 (2)):

| № | Файл | Мөр (ID) | Хэлэх текст | Сек | Хэзээ / өнгө |
|---|---|---|---|---|---|
| 46 | W4-01_V4-02-cap-3.m4a | V4-02.cap.3 \* | Ойроос: судасны ханын дотор тал. Нэг эгнээ эсийг дотор давхрааны эс гэнэ. | 5 | ШИНЭ. Ойрын зураг (3000×) гарахад, №15-ын өмнө. Гайхсан, тайван; «дотор давхрааны эс»-ийг бага зэрэг тодотгоно |

Playback (sound-designer): №46 plays once at the close-up's first page (main, short, demo); №15 follows when
V4-02.cap.2 appears; №16 at the close-up's last stop (25; main and short only - demo leaves the close-up at 18.75
with no stop line). Not on the section's entry (the section at 15 shows no caption before the fade). Totals of NARRATION
part 4 grow by one file, about 5 s, about 20 kB.

Questions:

1. (bio) Is «судасны ханын дотор тал» right for what the close-up shows (the lining, the inner layer, the elastic
   sheet, a sliver of the middle layer), or should line 1 say only «Ойроос: судасны хана.»? Default: as drafted.
2. (bio) G-034 caution: «дотор давхраа» is the whole intima; line 2 names only the CELLS («нэг эгнээ эс» = the top
   sheet), as N-2 asks. Is «нэг эгнээ» (one row) acceptable for a sheet seen in a cut, as Bio XI p. 87 uses it?
3. (teacher) «Ойроос:» with a colon (no verb) natural, or «Ойроос харъя:» (as S4-09.pan.1; line 1 then 38)?
4. (lesson, main session) Script change for u02-lesson.js W4 (not made here, src/scenes is not this agent's file
   today): after `cu.enter()`, show `cap(lines('V4-02.cap.3'), { value: world.magCaption() })` for
   readingAllowance(72) (8 s, or until №46 ends), then the existing V4-02.cap.2 page without the value; add
   'V4-02.cap.3' to W4-01 `rows` in plan-u02.js once the row is in SCRIPT (planRowIds() fails the build before that)
   and raise W4's `t` by 8 s (main 163, short 158, demo 77).

