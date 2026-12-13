# Bio review 2026-12-11 - D-053: the biology teacher's lesson content (objective, steps, terms, risk factors, quiz)

Reviewer: biomedical-content-expert. Task: T-010 Wave 1 (D-053). Read: `AGENTS.md`, `docs/agent/STATE.md`, DECISIONS
D-053, `docs/lesson/feedback/2026-12-11-director-teacher.md` (teacher Naraa's text, Mongolian in Latin letters, and the
main session's English reading), `docs/agent/tasks/T-010-director-teacher-feedback.md`, `docs/content/FACTS.md`,
`GLOSSARY.md`, `SCRIPT.md` (sections 32, 38), `docs/reviews/bio-2026-12-05-U01-corrections.md`. New sources were read
on 2026-12-11 through the fetch tool (PubMed abstracts through NCBI E-utilities; WHO, AHA and OpenStax pages). No human
has read any of this. Every Mongolian line below is an AI agent's draft: ALL need the teacher's read (her own words were
kept wherever they were true). Lengths are not counted here: the lesson-designer counts them (`audit:text-fits` binds).

The teacher's text is the spine of D-053 and most of it is right. Her objective, her four outcomes, her five key terms
and her sequence follow the grade 9 textbook and the science. What follows corrects one causal arrow (step 1), removes
three quiz ambiguities, completes the risk-factor list and fixes words to the glossary.

Verdict: **PASS-WITH-FIXES**. No blocker. Five majors (D-1 to D-5) must be fixed before any of these lines reaches
SCRIPT.md; the minors may be fixed in the same pass.

Files changed by this review: `docs/content/FACTS.md` (group N, rows F-218 to F-223; dated clauses in F-027, F-070,
F-130, F-190), `docs/content/GLOSSARY.md` (rows G-203 to G-209 added; G-061, G-064, G-067, G-068, G-070, G-079, G-084,
G-086, G-111, G-113, G-118 changed; questions 42-48). No SCRIPT row was written (the lesson-designer drafts the flow in
parallel); the lines here go to SCRIPT after the designer places them and this reviewer checks them in place.

---

## Part 1. The five steps

### 1.1 Step 1: which way the arrow points

Teacher: «1 судасны дотор ханын үйл ажиллагаа алдагдан цусны даралт ихсэх» - "the inner lining of the vessel stops
working properly, blood pressure rises".

Ruling: the arrow is the wrong way round for this lesson. High blood pressure is one of the CAUSES (risk factors) that go
with a lining that works less well; it is not a step that follows from the plaque's first change.

Evidence (FACTS F-218, new):
- Risk factors cause the lining to work less well: "Many of the risk factors that predispose to atherosclerosis can also
  cause endothelial dysfunction"; "endothelial dysfunction is an early marker for atherosclerosis" (Davignon and Ganz
  2004, Circulation, abstract).
- High blood pressure goes with an impaired lining: "Endothelium-mediated vasodilation is impaired in patients with
  essential hypertension" (Panza et al. 1990, N Engl J Med, abstract).
- The reverse direction (a poor lining raises blood pressure) is debated: in MESA, 1,869 adults without hypertension
  followed for a median 4.8 years, "reduced FMD was not an independent predictor of hypertension incidence" (Shimbo et
  al. 2010, Hypertension, abstract); a 2022 review says the lining's faults "may precede the development of
  hypertension" (Gallo, Volpe, Savoia 2022, Front Med, full text in part). So the two can feed each other, but nothing
  read supports "the lining fails, then blood pressure rises" as a stage of a plaque.
- The lining's fault at the first stage is LOCAL (at branch points with slow, turning flow, F-051, F-052) and the lining
  stays unbroken (F-070, F-071). A local fault at one spot of one artery does not raise the blood pressure of the body.
- The textbook already lists high blood pressure as a risk factor (G-109, «Биологи IX» p. 55; table on p. 53).

Why it matters: a student who learns "plaque -> high blood pressure" will think high blood pressure is a harmless
consequence, and the risk-factor half of the lesson loses its first item.

True, simple step 1 (also the wording of F-218): smoking, high blood pressure, diabetes and high blood cholesterol go
with a lining that works less well, above all where the artery branches; the lining is not torn.

### 1.2 The recommended steps (titles and one-line explanations)

Format of the title: «Алхам N: ...» (G-143). One new term per panel (GLOSSARY section 1): the panel that introduces a
term says so in the last column. Two bracket pairs (class B) never share a panel, so step 5 is three panels.

| Step | Title (MN) | Title (EN) | Explanation (MN) | Explanation (EN) | New term on the panel | FACTS |
|---|---|---|---|---|---|---|
| 1 | «Алхам 1: Дотор давхраа муу ажиллана» | Step 1: The inner lining works less well | «Тамхи, цусны даралт ихсэх, чихрийн шижин, цусан дахь холестерин ихсэх үед дотор давхрааны эс муу ажилладаг. Ялангуяа судас салаалсан газар. Эс урагдахгүй, бүтэн хэвээр.» | With smoking, high blood pressure, diabetes and high blood cholesterol, the lining cells work less well - above all where the artery branches. The cells are not torn; the lining stays whole. | none («дотор давхраа» is grade 8, class C; G-203 wording) | F-218, F-070, F-071, F-051, F-052, F-130 |
| 2 | «Алхам 2: Холестерин ханан дотор хуримтлагдана» | Step 2: Cholesterol gathers inside the wall | «Холестерин зөөвөрлөдөг жижиг хэсгүүд дотор давхрааны эсээр нэвтэрч, ханан дотор үлдэж хуримтлагдана.» | Tiny particles that carry cholesterol pass through the lining cells and stay, gathering inside the wall. | «холестерин зөөвөрлөдөг жижиг хэсэг» (G-066 first use) | F-070, F-071, F-072, F-215 |
| 3 | «Алхам 3: Цагаан эс оролцож, товруу үүснэ» | Step 3: White cells join in; a plaque forms | «Цагаан эс хананд орж, өөрчлөгдсөн холестериныг залгина. Үрэвсэл намждаггүй тул өөхний хуримтлал (товруу) үүснэ.» | White cells enter the wall and swallow the changed cholesterol. The inflammation does not settle down, so a fatty deposit (plaque) forms. | «өөхний хуримтлал (товруу)» (G-067; the title's «товруу» stands above its first-use form on the same panel, as STEP.ttl.3 did) | F-073, F-074, F-075, F-062, F-159 |
| 4 | «Алхам 4: Товруу томорч, судас нарийсна» | Step 4: The plaque grows; the artery narrows | «Товруу олон жил томорно. Эхлээд хана гадагшаа товойж, судас бараг нарийсдаггүй; хожим нь судас нарийсна. Дээр нь бүрхүүл үүснэ.» Optional last line: «Нарийсал нь бөглөрөл гэсэн үг биш.» | The plaque grows for many years. At first the wall bulges outward and the artery hardly narrows; later it narrows. A cap forms over it. (Optional: a narrowing does not mean a blockage.) | «бүрхүүл» (G-071, PROV) | F-085, F-088, F-079, F-159, F-187 |
| 5a | «Алхам 5: Товруу хагарч, бүлэн үүснэ» | Step 5: The plaque cracks; a clot forms | «Нимгэн бүрхүүл хагарвал ялтас хагаралд наалдаж, цусны бүлэн (тромб) үүснэ.» | If the thin cap cracks, platelets stick to the crack and a blood clot (thrombus) forms. | «цусны бүлэн (тромб)» (G-086) | F-099, F-101, F-107, F-108 |
| 5b | (same title) | | «Бүлэн судсыг гэнэт бөглөж болно. Цаадах булчин цус дутагдаж үхжинэ: зүрхний шигдээс (инфаркт).» | The clot can suddenly block the artery. The muscle beyond it gets too little blood and dies: a heart attack (infarction). | «зүрхний шигдээс (инфаркт)» (G-079) | F-113, F-184, F-189; no minutes (F-114) |
| 5c | (same title; optional panel or the teacher's oral step) | | «Бүлэнгээс жижиг хэлтэрхий салж, урсгалаар зөөгдөн зүрхний булчин доторх маш нарийн судсыг бөглөж болно. Үүнийг эмбол гэнэ.» | A small piece can break off the clot, be carried by the flow and block very small vessels inside the heart muscle. This is called an embolus. | «эмбол» (G-084); «хэлтэрхий» (G-170, PROV) is a plain word there | F-190 |

Badge (short) forms if the step badge has no room: «Алхам 1: Дотор давхраа», «Алхам 2: Холестерин», «Алхам 3: Цагаан
эс», «Алхам 4: Нарийсал», «Алхам 5: Хагарал, бүлэн».

Required once on the route, after 5b (F-113, F-098): «Ийм бүлэнгүйгээр ч шигдээс болж болно.» (existing SCRIPT
V5-05.fbr.2 line 1). Teacher guide: a small crack can also heal and leave the plaque a step thicker (F-191); in about one
clot in three in autopsy series of sudden death the plaque had no crack, only a worn surface (F-098).

Step-by-step notes:
- Step 2: the teacher's «LDL холестрин судасны хананд» says "in/to the wall" (dative). The point of the step is INSIDE the
  wall, under the lining (F-070; correction 2 of the U01 review), so «ханан дотор». "LDL" in Latin letters cannot be on
  the headset (AGENTS.md: student strings are Cyrillic; G-066 ruling R-2). The teacher says "LDL" in class; the teacher
  guide gives «LDL = бага нягттай липопротеин; эмч нар БНЛП гэж бичдэг» and says that it is the cholesterol carried in these
  particles that gathers. Spelling «холестерин» (G-064), not «холестрин».
- Step 3: «үрэвслийн эс» (the teacher's "inflammatory cells") is not a lesson term: it can be heard as "infected cells".
  The cells are white cells (monocytes that become macrophages, F-073); «үрэвсэл» stays the name of the process (G-070).
  The plaque is not built by white cells alone: muscle cells of the wall build the cap (F-079) - that is step 4's cap.
- Step 4: the teacher's "the plaque grows and the channel narrows" is true but skips the years in which the wall bulges
  outward and the channel stays open (F-085: in 136 left main arteries the channel area held until the plaque filled
  about 40 % of the area inside the elastic sheet). Without that line the class keeps the wrong "pipe slowly clogs" model,
  which F-092 and F-113 exist to correct.
- Step 5: "can suddenly block" is right (the teacher wrote «болзошгүй», "possible": keep the "can"). A crack does not
  always block (F-191) and a heart attack does not always start with a crack (F-098, F-113).

### 1.3 Rules for the "do the narrowing yourself" interaction (teacher's item 5)

The science of the interaction, whatever the designer builds:
1. Order fixed 1 -> 5. A press advances the model; a wrong order can be offered only as an unscored prediction.
2. Particles go THROUGH the lining INTO the wall (F-215), never onto its surface. White cells come FROM THE BLOOD through
   the lining (F-073 ruling M-1).
3. The wall bulges outward first; the channel narrows only later (F-085). Each age run carries its time label
   (F-153) and "typical ages; in each person faster or slower" (F-159).
4. Framing: the student builds a MODEL of what happens in many people over decades. Never "make Bat's grandfather sick",
   no score that rises with the plaque, no reward sound or cheerful cue for a step of disease (the director's
   "positive sounds" go to correct predictions and to the habit cards, never to plaque growth, a crack or a clot).
5. Risk cards may change the growth speed in DIRECTION only, with the F-097 label.
6. Step 5 is the "what if" (G-180; F-183 sensitivity): the grandfather has a narrowing, not a heart attack.

---

## Part 2. Key terms

| # | Teacher's term (Latin letters) | Approved Mongolian (first use / short) | EN | Status, source | Note |
|---|---|---|---|---|---|
| 1 | zvrhnii titem sudas nariisal | «зүрхний титэм судасны нарийсал» / «нарийсал» | coronary artery narrowing | G-061, textbook (Bio IX p. 54); the disease: G-069 «зүрхний титэм судас нарийсах өвчин» | the genitive «судасны» is required in the noun phrase |
| 2 | arteriin sudasnii hatuural ateroskleroz | «артерийн судасны хатуурал (атеросклероз)» / «судасны хатуурал» | atherosclerosis | G-068, textbook: Bio IX pp. 52, 54 prints «артерийн судасны хатуурал-атеросклероз» (R6). The teacher's form IS the textbook's | «артерийн хатуурал» (without «судасны») is not the printed form: avoid (one term). "Hardening" is the disease's name (OpenStax: "a hardening of the arteries that involves the accumulation of plaque", F-223); the lesson never says the whole artery turns hard - the dangerous core is soft (F-080) |
| 3 | zvrhnii shigdees infact | «зүрхний шигдээс (инфаркт)» / «шигдээс» | heart attack (myocardial infarction) | G-079, textbook (Bio IX pp. 52, 54, 56) | spelling «инфаркт» (the draft's "infact" lacks the р) |
| 4 | tsusnii bvlen tromb | «цусны бүлэн (тромб)» / «бүлэн» | blood clot (thrombus) | G-086, textbook (Bio IX pp. 52, 55) | exactly the glossary's form |
| 5 | bvlgenesen tromboos salsan jijig helterhii imboll | «эмбол»; first-use line below | embolus | G-084, textbook (Bio IX pp. 52, 55); «хэлтэрхий» G-170 (PROV) | spelling «эмбол» |

First-use lines (wording for review; FACTS in brackets):
- «Артерийн судасны хатуурал (атеросклероз): артерийн ханан дотор өөхний хуримтлал (товруу) үүсч, олон жил томордог өвчин.»
  - Atherosclerosis: a disease in which a fatty deposit (plaque) forms inside the artery wall and grows for many years.
  (F-223, F-070, F-088.) Careful: this panel then carries two bracket pairs - show it where «товруу» is already known
  (after step 3), or drop the bracket after «өөхний хуримтлал».
- «Зүрхний шигдээс (инфаркт): зүрхний булчингийн нэг хэсэг цус дутагдаж үхжих.» - a part of the heart muscle dies for
  want of blood. (F-113, F-167.) Never "the heart stops" (F-164).
- «Цусны бүлэн (тромб): судсан дотор ялтас, фибриний утаслаг, улаан эсээс тогтсон бөөгнөрөл.» - a clump of platelets,
  fibrin threads and red cells inside a vessel. (F-100, F-108; platelets are not called cells, Ruling P.)
- «Эмбол: бүлэн эсвэл товруугаас салж, цусаар зөөгдөн жижиг судсыг бөглөдөг хэлтэрхий.» - a piece that breaks off a
  clot or a plaque, is carried by the blood and blocks a small vessel. (F-190.)

### 2.1 Embolus in a coronary heart-attack story: relevant, but second

- Relevant and true (F-190): in 25 autopsies of sudden coronary death pieces had broken off the clot in 73 % and blocked
  "small intramyocardial arteries" with "microinfarcts"; a review calls coronary microembolisation spontaneous in acute
  coronary syndromes (and possible during catheter treatment - teacher guide only).
- Second, not the main event: the classic heart attack is the clot that closes the artery AT the crack (F-113, F-107).
  The embolus blocks VERY SMALL vessels further on and kills small patches of muscle. The order on screen is 5a, 5b,
  then (optionally) 5c - never the embolus as THE cause of the heart attack.
- The teacher's definition "a small piece broken off a clot" is right for this story; the true general word is wider (a
  piece of clot OR plaque material carried by the blood), hence the first-use line above. A travelling piece does not
  settle and start a new plaque (correction 5 of the U01 review).
- Not for grade 9 on screen: emboli from the heart to the brain (stroke) after a heart attack - true in general, no row,
  and it would add a second disease and fear.

---

## Part 3. Risk factors

Ruling: the teacher's list is correct in what it contains. Four fixes: one wording (diabetes), two additions (overweight;
second-hand smoke and alcohol named under "harmful habits"), one teacher-guide item (male sex). Sources: F-219 (AHA
2024 page, WHO fact sheet), F-130, F-131, F-132, F-133, F-220 (WHO diabetes), F-221 (WHO tobacco).

Headings (G-204): «Өөрчилж болох эрсдэлт хүчин зүйл» / «Өөрчилж болохгүй эрсдэлт хүчин зүйл». The teacher's
«өөрчлөгдөх боломжгүй» is passive ("cannot change by itself"); the active form matches the approved card line
«Удамшлыг өөрчилж болохгүй» (V7-03.fbr.4). "Can be changed" means changed, treated or controlled - by people, families,
doctors and society (F-131) - never "your fault".

| Teacher's item | Recommended card (MN) | EN | Verdict | Rows |
|---|---|---|---|---|
| tamhi bolon hort zurshil | «Тамхи татах, тамхины утаа» and «Архины хэрэглээ» (or one card «Тамхи, архи зэрэг хорт зуршил») | smoking and others' smoke; alcohol use | true; name the items (the group word alone is vague); second-hand smoke added | F-130, F-219, F-221; G-107, G-117, G-205 |
| tsusnii daralt ihseh | «Цусны даралт ихсэх» | high blood pressure | true (can be lowered and controlled) | F-130, F-133, F-218; G-109 |
| LDL holistrin ihseh | «Цусан дахь холестерин ихсэх» | high blood cholesterol | true; no Latin letters on the headset | F-130, F-134, F-219; G-110 |
| chihriin shijin ovchin | «Чихрийн шижин (эмчилж, хяналтад байлгаж болно)» | diabetes (can be treated and kept under control) | true ONLY with the gloss: type 1 cannot be prevented, type 2 often can; a student in the class may have diabetes | F-220, F-219; G-111 |
| hudulguunii dutagdal | «Хөдөлгөөний хомсдол» | physical inactivity | true; glossary word «хомсдол» (G-113), not «дутагдал» | F-130, F-219, F-222 |
| ervvl bus hoollolt | «Эрүүл бус хооллолт (давс их, жимс, ногоо бага)» | unhealthy diet (much salt, little fruit and vegetables) | true; name the parts, never a food or a family's cooking (F-141) | F-130, F-133, F-193; G-209 |
| (missing) | «Илүүдэл жин» | overweight | ADD: WHO and AHA list it; the grade 9 textbook's own table lists «таргалалт» (Bio IX p. 53, G-112). Word gently: the risk, never a body | F-130, F-219; G-206, G-112 |
| nas | «Нас» | age | true | F-132, F-219 |
| udamshil, ger bvliin tvvh | «Удамшил (гэр бүлд зүрхний өвчин байх)» | heredity (heart disease in the family) | true | F-132, F-219; G-118 |
| (missing) | teacher guide and worksheet key only: «эрэгтэй хүйс» | male sex | true (AHA), but NOT on the headset and never prompted (F-132 round 4): "men on average get it earlier; women get heart attacks too" | F-132, F-219; G-207 |
| (missing) | teacher guide only: stress, air pollution | stress; polluted air | true (INTERHEART psychosocial factors; WHO air pollution) but circumstances, not a 14-year-old's choice; no card | F-130, F-131; G-115 |

Not allowed: "diabetes is caused by eating sweets"; "fat people get heart attacks"; "salty milk tea / fatty meat cause
it" (F-141); any card that names a relative's habit; a number for how much a factor speeds the plaque (F-097).

---

## Part 4. The knowledge check (5 questions)

The teacher's answer key is kept (1b, 2a, 3c, 4a, 5c). The rewritten options make exactly one answer defensible. Every
wrong-answer line gives the reason (G-150: never «Буруу» alone). No platelet is called a cell (Ruling P); no grade 11
name is scored.

**Q1** - defect: option c "outside and inside" is defensible (the large coronary arteries run on the surface, their small
branches go into the muscle - F-223, F-190), and option a "inside the heart" is ambiguous (inside the chambers? inside
the muscle?).
- «1. Зүрхний титэм судас голчлон хаана байрладаг вэ?» - Where do the coronary arteries mainly run?
- a) «Ховдол, тосгуурын дотор, цусан дунд» - inside the ventricles and atria, in the blood
- b) «Зүрхний гадаргуу дээр» - on the surface of the heart (KEY)
- c) «Зүрхний хавхлагууд дээр» - on the heart valves
- Right: «Зөв. Титэм судас зүрхний гадаргуу дээгүүр явдаг. Жижиг салаа нь булчин дотор ордог.»
- Wrong: «Титэм судас гол судаснаас эхэлж, зүрхний гадна талаар явдаг.»
- Rows: F-027, F-223, F-177, F-190. Terms: G-026, G-043, G-044, G-040, G-038, G-039, G-025.

**Q2** - defect: b "delivers oxygen to the heart" is also true (the coronary arteries bring oxygen-rich blood), so two
answers are right; c "delivers only nutrients" is wrong only because of «зөвхөн».
- «2. Зүрхний титэм судасны үндсэн үүрэг юу вэ?» - What is the main job of the coronary arteries?
- a) «Зүрхний булчинг хүчилтөрөгч, шим бодистой цусаар хангах» - supply the heart muscle with blood rich in oxygen and
  nutrients (KEY; it now contains the teacher's b and c)
- b) «Ховдлоос цусыг бүх биед хүргэх» - carry blood from the ventricles to the whole body (the aorta's job)
- c) «Зүрхний булчингаас цусыг зүрх рүү буцаах» - return blood from the heart muscle to the heart (the veins' job)
- Right: «Зөв. Титэм судас зүрхний булчинд хүчилтөрөгч, шим бодистой цус хүргэдэг.»
- Wrong: «Бүх биед цус хүргэдэг нь гол судас, цусыг буцаадаг нь вен.»
- Rows: F-027, F-223, F-010, F-198, F-196. Terms: G-026, G-042, G-011, G-208, G-025, G-023.

**Q3** - defect: a "only the wall is damaged" is half-true (the wall IS changed) and turns on «зөвхөн»; a student who
understood the lesson can argue for it.
- «3. Судасны хатуурлын (атеросклерозын) үед юу болдог вэ?» - What happens in atherosclerosis?
- a) «Зөвхөн цус өтгөрч, судасны хана өөрчлөгддөггүй» - only the blood thickens; the wall does not change
- b) «Судас ямар ч өөрчлөлтгүй, хэвийн хэвээр байдаг» - the vessel stays normal (the teacher's b)
- c) «Судасны ханан дотор товруу үүсч, олон жил томордог» - a plaque forms inside the wall and grows for many years (KEY)
- Right: «Зөв. Товруу ханан дээр биш, ханан дотор үүсч олон жил томордог.»
- Wrong: «Судасны хатуурлын үед ханан дотор товруу үүсдэг.»
- Rows: F-070, F-071, F-085, F-088, F-223. Terms: G-068, G-067, G-030.

**Q4** - defects: a "becomes a heart attack" is stated as certain (a small crack can heal, F-191); b "no risk" is the
right wrong option only if it says "no risk at all" (a healed crack is "nothing happened" and would otherwise be
arguable).
- «4. Титэм судсанд товруу хагарч бүлэн үүсвэл юу болж болох вэ?» - If a plaque in a coronary artery cracks and a clot
  forms, what can happen?
- a) «Бүлэн судсыг бөглөж, зүрхний шигдээс болж болно» - the clot can block the artery and cause a heart attack (KEY)
- b) «Ямар ч эрсдэлгүй» - there is no risk at all
- c) «Чихрийн шижин үүснэ» - diabetes develops (wrong: diabetes is a risk factor, not a result; F-220)
- Right: «Зөв. Бүлэн судсыг бөглөвөл цаадах булчин цус дутагдаж үхжинэ.»
- Wrong: «Хагарал дээрх бүлэн судсыг бөглөж, зүрхний шигдээс үүсгэж болно.»
- Rows: F-099, F-113, F-191, F-220. Terms: G-067, G-074, G-086, G-062, G-079, G-111.

**Q5** - no ambiguity. Only the glossary word changes (G-113).
- «5. Аль нь өөрчилж болох эрсдэлт хүчин зүйл вэ?» - Which is a risk factor that can be changed?
- a) «Нас» - age; b) «Удамшил» - heredity; c) «Хөдөлгөөний хомсдол» - physical inactivity (KEY)
- Right: «Зөв. Хөдөлгөөнөө нэмбэл эрсдэл буурна. Нас, удамшлыг өөрчилж болохгүй.»
- Wrong: «Нас, удамшлыг хэн ч өөрчилж чадахгүй. Дахин сонгоорой.»
- Rows: F-132, F-193, F-219, F-222. Terms: G-106, G-204, G-123, G-118, G-113.

Sensitivity for the check: some students have lost a relative to a heart attack. Q4's feedback speaks of muscle, never
of a person dying; no question asks about death; no score is shown as a pass / fail of health.

---

## Part 5. Statements for the outcomes

### 5.1 Outcome 1 - where the coronary arteries are and what they do

| # | MN | EN | Rows |
|---|---|---|---|
| L1 | «Зүрхний титэм судас зүрхний булчинг цусаар хангадаг.» | The coronary arteries supply the heart muscle with blood. | F-027, F-223 |
| L2 | «Баруун, зүүн хоёр титэм судас гол судасны (аортын) эхэнд, хавхлагын дээрээс эхэлдэг.» | The right and left coronary arteries start at the beginning of the aorta, just above its valve. | F-027, F-160, F-223 |
| L3 | «Тэд зүрхний гадаргуу дээгүүр явж, салаалдаг. Жижиг салаа нь булчин дотор ордог.» | They run over the surface of the heart and branch; small branches go into the muscle. | F-177, F-223, F-190 |
| L4 | «Зүүн титэм судасны өмнөд уруудах салаа зүрхний урд талаар доош урууддаг.» | The front branch of the left coronary artery runs down the front of the heart. | F-027, G-028 |
| L5 | «Нэг салаа бөглөрвөл тэр салааны тэжээдэг булчинд цус дутагдана.» | If one branch is blocked, the muscle it feeds gets too little blood. | F-027, F-184 |
| L6 (teacher guide) | «Зүүн титэм судсаар цус голчлон зүрх сулрах үед (диастол) урсдаг.» | Blood flows through the left coronary artery mainly while the heart relaxes. | F-045 |

L2 carries the class B pair «гол судас (аорт)»: no other new term on that panel. Not allowed: "the heart muscle gets no
blood from its chambers" (V2-01.ans.1 note).

### 5.2 Outcome 2 - healthy and narrowed artery compared

| Point | Healthy (MN / EN) | Narrowed (MN / EN) | Rows |
|---|---|---|---|
| Lining | «Дотор давхрааны эс сайн ажилладаг» - the lining cells work well | «Товруун дээрх дотор давхраа муу ажилладаг, цагаан эс наалддаг» - over the plaque the lining works less well; white cells stick | F-035, F-037, F-038, F-062, F-070 |
| Wall | «Хана гурван давхраатай, товруугүй» - three layers, no plaque | «Дотор давхраанд товруу: өөх, цагаан эс, бүрхүүл, зөөлөн гүн хэсэг» - a plaque in the inner layer: fat, white cells, a cap, a soft deep part | F-032, F-073, F-079, F-080 |
| Channel | «Люмен өргөн, дугуй» - wide, round channel | «Люмен нарийссан; эхлээд хана гадагшаа товойдог» - the channel is narrowed; first the wall bulged outward | F-085, F-029 |
| Flow | «Цус голдоо хурдан, хананы дэргэд удаан урсна» - fast in the middle, slow at the wall | «Нарийн хэсгээр цус маш хурдан, цаана нь удааширч эргэж буцна» - very fast through the narrow part, slow and turning back just after | F-049, F-064, F-186 |
| Supply | «Ачаалалтай үед ч цус хүрэлцэнэ» - enough blood even on effort | «Амарч байхад хүрэлцэнэ, ачаалалтай үед хүрэлцэхгүй: цээж өвдөж болно» - enough at rest, not on effort: the chest may hurt | F-065, F-187 |
| Feeling | - | «Олон жил мэдрэгдэхгүй байж болно» - may not be felt for many years | F-092 |
| Danger | - | «Бүрхүүл хагарвал бүлэн үүсч болно» - if the cap cracks, a clot can form | F-099, F-113 |

Not allowed: "the narrowing is a small heart attack" (F-187); a percentage of narrowing on screen (F-066); a claim that
the healthy lining "prevents clotting" (true in physiology, no row read here).

### 5.3 Outcome 4 - habits (positive, not frightening)

Polite imperative throughout (GLOSSARY section 3). Forward-looking; never "if you don't, you will die"; never aimed at a
family member's habit.

| # | MN | EN | Rows |
|---|---|---|---|
| H1 | «Өдөр бүр дунджаар нэг цаг орчим гүйж, тоглож, идэвхтэй хөдлөөрэй.» | Be active - run, play - about an hour a day on average. | F-222 |
| H2 | «Бага ч гэсэн хөдлөх нь огт хөдлөхгүй байснаас дээр.» | A little movement is better than none. | F-222 |
| H3 | «Тамхи татаж эхлэхгүй байгаарай. Тамхины утаанаас хол байгаарай.» | Don't start smoking. Keep away from tobacco smoke. | F-130, F-221, F-193 |
| H4 | «Жимс, ногоо илүү идэж, давсыг багасгаарай.» | Eat more fruit and vegetables and less salt. | F-133, F-193 |
| H5 | «Сурсан зүйлээ гэр бүлтэйгээ хуваалцаарай. Том хүмүүс цусны даралт, холестеринээ эмчид шалгуулж болно.» | Share what you learned with your family. Adults can have their blood pressure and cholesterol checked by a doctor. | F-193 |
| H6 | «Зүрхээ хамгаалах зуршил одооноос эхэлдэг.» | Habits that protect your heart start now. | F-077, F-134 |
| H7 | «Цээжээр өвдөх, дарах мэт мэдрэмж төрвөл өнгөрөх болов уу гэж бүү хүлээгээрэй. Тэр даруй түргэн тусламж дуудаарай: {EMERGENCY_NUMBER}» | Chest pain or pressure: don't wait to see if it passes. Call the ambulance at once: {number}. | F-135, F-137, F-138; G-156 (PROV) |

H1: "on average" and "about" are required (WHO states an average across the week); never a rule a child fails. H7:
the number is the token of G-152, never typed; F-138's re-check rule applies before release.

### 5.4 The objective (teacher's item 1)

«Зүрхний титэм судас нарийсах өвчний шалтгааныг илрүүлж, урьдчилан сэргийлэх арга эзэмшинэ» is true and fits Б9.2и.
One nuance for the teacher guide: the disease has several causes acting together (F-131), so «шалтгаан, эрсдэлт хүчин
зүйлсийг» is more exact than «шалтгааныг» - her choice.

---

## Part 6. Defect list

1. **major D-1 - step 1 causal direction.** Wrong: "lining stops working -> blood pressure rises". Evidence: F-218
   (Davignon 2004; Panza 1990; Shimbo 2010; Gallo 2022), F-070, F-130. Replacement: step 1 row of 1.2.
2. **major D-2 - Q2 has two right answers** (b "delivers oxygen" is true). Evidence: F-027, F-010, F-223. Replacement:
   Q2 in Part 4.
3. **major D-3 - Q1 option c is defensible** (small branches lie inside the muscle). Evidence: F-223, F-190.
   Replacement: Q1 in Part 4.
4. **major D-4 - Q3 option a is half-true.** Evidence: F-070, F-085. Replacement: Q3 in Part 4.
5. **major D-5 - diabetes as "modifiable" without a gloss.** Type 1 cannot be prevented (F-220); a student with
   diabetes would hear blame. Replacement: «Чихрийн шижин (эмчилж, хяналтад байлгаж болно)».
6. minor - Q4 option a stated as certain; b arguable after a healed crack (F-191). Replacement: Q4 in Part 4.
7. minor - overweight missing from the risk list (WHO, AHA, Bio IX p. 53). Replacement: «Илүүдэл жин» (G-206).
8. minor - "harmful habits" names no item; second-hand smoke missing (F-221). Replacement: Part 3 row 1.
9. minor - step 2 "in the wall" (dative) where "inside the wall" is meant; "LDL" in Latin letters. Replacement: step 2
   row; teacher guide sentence of 1.2.
10. minor - step 3 «үрэвслийн эс». Replacement: «цагаан эс» (G-006); «үрэвсэл» for the process (G-070).
11. minor - step 4 skips outward growth (F-085). Replacement: step 4 row.
12. minor - step 5 needs three panels (one new term each) and the "without a clot" line (F-113). Replacement: 5a-5c and
    the required line in 1.2.
13. minor - spellings: «инфаркт», «эмбол», «атеросклероз», «холестерин» (teacher: infact, imboll, holistrin).
14. minor - one word per concept: «хөдөлгөөний хомсдол» (G-113), not «...дутагдал»; «артерийн судасны хатуурал», not
    «артерийн хатуурал».
15. minor - «товруу» as the main word: the teacher uses it in steps 3-5 and in Q3-Q4; G-067 kept it to a bracket. RULING
    (G-067, D-053 clause): on route V after D-053 the short form is «товруу», after the first-use pair «өөхний хуримтлал
    (товруу)» in step 3. The lesson-designer rewrites the route V rows that say «хуримтлал» in the same pass so that the
    route uses one word (examples: V4-03.fbr.1 line 2 is the first-use pair already; V4-04.fbr.1, V4-05.fbr.2,
    V6-03.fbr.1 say «хуримтлал»). The Update 01 route keeps «хуримтлал». If the teacher prefers «хуримтлал» (question
    42), the swap goes the other way and the quiz says «өөхний хуримтлал».
16. minor - the interaction's framing and sounds (1.3 items 4-6).

## Part 7. Rows affected

FACTS added (group N, all Confirmed, self-researched, no second check): F-218 (step 1: risk factors and the lining; the
debated direction), F-219 (risk factors that can and cannot be changed), F-220 (diabetes: what can be prevented),
F-221 (second-hand smoke), F-222 (activity for ages 5-17), F-223 (coronary arteries: where they run, what they supply;
the name "hardening"). Dated clauses: F-027 (pointer to F-223), F-070 (step 1 wording), F-130 (teacher's list), F-190
(embolus as the key term). Rows now 223 (Confirmed 187, Disputed 8, Unverifiable 28).

GLOSSARY added: G-203 (the lining works less well), G-204 (can / cannot be changed), G-205 «хорт зуршил» (PROV),
G-206 «илүүдэл жин» (PROV), G-207 «эрэгтэй хүйс» (teacher guide / worksheet), G-208 «шим бодис» (PROV), G-209
«эрүүл бус хооллолт» (PROV). Changed without a change of status: G-061, G-064, G-067 (D-053 short form «товруу» on
route V), G-068 (first-use full form), G-070, G-079, G-084 (first-use line), G-086, G-111, G-113, G-118. Questions
42-48 added. Rows now 209.

SCRIPT: no row written. To come after the designer places them: the step titles and lines (1.2), key-term lines (2),
risk cards (3), the five questions with their feedback (4), the outcome lines (5). The route V rows named in defect 15.

## Part 8. Questions for the teacher (also GLOSSARY section 4, questions 42-48)

42. «товруу» as the short word on the new route (after «өөхний хуримтлал (товруу)» once): yes / keep «хуримтлал».
43. Headings «Өөрчилж болох / Өөрчилж болохгүй эрсдэлт хүчин зүйл» instead of «өөрчлөгдөх боломжгүй»: fine / ____.
44. «хорт зуршил» with its items named: fine / ____.
45. «илүүдэл жин» on a card for 14-year-olds: fine / ____ / leave it to your oral lesson.
46. Step 1 title «Дотор давхраа муу ажиллана» - natural Mongolian / ____ (your own «дотор ханын үйл ажиллагаа
    алдагдах» is true; the lesson's layer word is «дотор давхраа», G-033).
47. Quiz: the rewritten options of Q1-Q4 still test what you wanted: yes / ____.
48. «шим бодис» and «эрүүл бус хооллолт»: the words your class uses: yes / ____.

## Sensitivity note for the teacher guide (carry into TEACHER_GUIDE)

Some students have lost a parent or grandparent to a heart attack or live with someone who has heart disease. Step 5
and Q4 can touch them: they are a model, and the grandfather in the story lives. Some students have diabetes (often
type 1, which nobody can prevent), some carry more weight, many live with smokers. Risk factors are circumstances and
habits that people, families and doctors can change together - never anyone's fault, never a judgement of a family.
