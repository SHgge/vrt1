# Bio review 2026-12-13 - D-063 (T-013 step 1): content rulings for the ride task, the blockage by hand (H4, H7 threads) and the habits from 15

Reviewer: biomedical-content-expert. Task: T-013 step 1 - rule what is TRUE before the lesson-designer's proposals
(`docs/lesson/V6-OWNER-TRY-1.md`, written in parallel) reach review. Read: T-013, D-058 to D-063, my reviews
`bio-2026-12-12-hands-phase2.md` (Parts 3, 4) and `bio-2026-12-13-hands-phase2-release-read.md`, `bio-2026-12-10-ride-density.md`;
FACTS F-001 to F-026, F-035, F-049, F-053 to F-060, F-099 to F-112, F-130 to F-134, F-144 to F-154, F-193, F-200 to F-209,
F-218 to F-247; SCRIPT sections 7 (Scene 1 task rows), 38 (route V ride rows), 45.2 (RISK / HAB), 46.3 (TWIN), 47; GLOSSARY
G-004 to G-094; built values in `src/sim/ride.js` (header), `src/sim/params-v31.js`, `src/lesson/plan-u02.js` (W3-01).
New sources read today (NCBI E-utilities, the fetch tool's short quotations): Hoffman and Monroe 2001 (new row F-248);
Schwenke and Carew 1989 abstract re-read - the half of the comparison that was missing (dated clause in F-246).
Nothing was run and no frame was looked at. Every Mongolian line below is an AI agent's DRAFT (SCRIPT section 48, PROV).

**Verdict: PASS-WITH-FIXES** for all three requests as content. Nothing is vetoed. Legend: T = true as shown;
M = true only as a labelled model; F = false as proposed, with the fix.

---

## Part 1. The ride (W3-01, ride 1, 30 s): what the student finds and understands

### 1.1 What the ride really shows (as built; the frame every observation must be true in)

The pod is carried WITH the blood, 3.5 m above the lining at M 310,000 (11 um from the wall, F-208 (14)); K 2,200
slower («{F}× удаан», NOTE.note.23); red cells thinned 1/{N} (P50: 1/21 near, computed; V.note.9 in every frame);
platelets 16 per 240 red cells (1 per 15, inside F-015's 1 per 11-36; no extra label, ride-density ruling 5); NO white
cell (0.34 expected); neighbours drift only by the shear - those farther from the wall drift AHEAD, those nearer fall
BACK (`src/sim/ride.js` header, F-208 (2)); the lining slides back at about 0.6 m/s (the pod's speed); no visible pulse
(one beat = 0.857 x 2,200 s = about 31 min, F-208 (19)); the heartbeat is heard at real speed (NOTE.note.25).

### 1.2 Rulings per candidate observation

| # | Observation | Ruling | Label that must stand while the student points | Plain sentence (SCRIPT 48.1) |
|---|---|---|---|---|
| O1 | Red cells: by far the most; a dented disc | T | «1/{N}» + V.note.9 (already in every frame); V.note.5 (they tumble and bend; the capsule stays level) in turn; NOTE.note.2 only if the cells' colour is strengthened | RIDE.fbr.1 «Улаан эс хамгийн олон: / хүнхэр диск, бөөмгүй.» (F-015, F-001) |
| O2 | Platelets: smaller (about half a red cell), far fewer | T | none new (1 per 15 drawn is inside the normal range); NOTE.note.9 if they are tinted to be found (F-025: real colour not sourced) | RIDE.fbr.2 «Ялтас улаан эсээс жижиг, / 20 улаан эс тутамд 1 орчим.» (F-017, F-015). The log label is S1-02.ans.3 «Ялтас (тромбоцит)» (see 1.5: first use) |
| O3 | White cells: rare | T as a COUNT; F as "find one" without a label | Option B (recommended): exactly ONE white cell is added for the search, and RIDE.note.1 «Цагаан эсийг нэмж зурсан.» stands from the moment it is in view to the answer (1 per 240 drawn is about 3 times the true share: a labelled count exaggeration, the precedent is Simplification 30). Option A (fallback): none drawn; the log item's right answer is "not met" (RIDE.fbr.5) | RIDE.fbr.3 «Цагаан эс ховор: 700 орчим / улаан эс тутамд 1.» (F-015); optional RIDE.fbr.4 «Урсахдаа улаан эстэй / ойролцоо хэмжээтэй.» (F-020: in flowing blood about as wide as a red cell - corrects the "giant" picture) |
| O4 | Speed by distance from the wall (the profile) | T - seen from inside as the shear drift, not as the whole parabola (the middle is 385 m away) | the time value «{F}× удаан» with NOTE.note.23 at the start (required anyway) | REQUIRED FIRST: RIDE.fbr.6 «Хана хөдлөхгүй: чи цустай / хамт урсаж байна.»; then RIDE.fbr.7 «Хананаас холдох тусам / цус хурдан урсана.» (F-049, F-208 (2)). Watching act (amended, UI-150): RIDE.cap.3 «Чамаас түрүүлж буй эсийг / ажиглаарай.»; RIDE.cap.2 (point) is retired |
| O5 | The lining (optional) | T | none if drawn milky-white and smooth (F-037); a tint needs "colours adjusted" | RIDE.fbr.8 «Дотор давхраа: нэг эгнээ / хавтгай эс, урсгал дагуу.» (F-035 straight segment, F-032) |
| O6 | The pulse | F as something seen in the ride's world | - | Not an observation to point at. Allowed as a LISTEN line only: the heart is heard at real speed (NOTE.note.25); the cells are slowed about {F} times, so nothing pulses here (F-152, F-208 (19)) - teacher guide or the arrival page, never "watch the blood pulse" |
| - | Real blood (the existing «Бодит цус» press) | T (as built) | V3-03.cap.1, V.note.9 | stays the sixth thing the ride asks; it already answers "why are so few drawn" |

**Why O4 needs RIDE.fbr.6 first (blocker if missing).** In the pod the fastest thing in view is the lining sliding
BACK. A student who watches it reads "near the wall is fastest" - the exact opposite of F-049. The sentence "the wall
does not move: you flow with the blood" must stand before or with any line about speed, and the speed item is asked as
"a cell that gets AHEAD of you" (it is farther from the wall), never "the fastest thing you see".

### 1.3 How many and when

- AMENDED after the main session's comfort decision (UI-150: no world target while the ride moves): the speed item is
  WATCHED during the motion (RIDE.cap.3) and answered on arrival; the log board holds red cell, platelet, white cell and
  the lining (optional), each ticked by aiming at a STILL neighbour at the arrival; the tick shows the NAME only (S1-02.ans.1-3, RIDE.ans.1). The explanatory sentences of 1.2 come on the
  ARRIVAL page after the motion stops (one page per two items, at most three pages) - less reading while moving, and
  it is the "answer after" of T-013 criterion 4.
- Nothing is scored by speed; a missed item is answered on the arrival page anyway; praise is allowed (this is a
  learning step, not a disease step).
- Sim constraint for O2 (truth, not only design): at least one platelet must pass within about 8 m of the eye during
  the cruise. Place it as one draw of the existing platelet population (its height drawn from F-056's near-wall
  density); the ratio 16 : 240 must not change. For option B, the one white cell: 1.9-2.5 m across (F-208 (21)),
  rough round surface (F-020, F-023), pale like the others, CARRIED at its height's speed and drifting by the shear like
  every neighbour - never rolling on the lining (F-060), never faster than the cells beside it; it enters the near view
  no earlier than about 10 s into the cruise.

### 1.4 The prediction (before «Явах») and its answer (on arrival)

Primary - asked before the ride: RIDE.pan.2 «Цус хаана хамгийн хурдан / урсдаг вэ?» with the final answer rows
S1-08.ans.1 «Хананы дэргэд», .2 «Судасны голд», .3 «Хаа сайгүй адилхан». Key: «Судасны голд». During the ride: RIDE.fbr.6,
RIDE.fbr.7. On arrival: the student's card highlighted and RIDE.fbr.9 «Цус судасны голд хурдан, / хананы дэргэд удаан
урсдаг.» (G-054's wording; F-049). (S1-08.pan.1 and S1-08.fbr.1 are final rows but do not fit 28 per line; RIDE.pan.2 and
RIDE.fbr.9 are their re-cut forms.) No "wrong" for any choice; the answer is given after the ride for everyone.
Reserve (if the designer prefers counts): RIDE.pan.1 «Аялалд аль нь хамгийн цөөн / таарах вэ?», key «Цагаан эс»,
answer RIDE.fbr.3. Students often equate small with rare (platelets); the answer corrects it.

### 1.5 Terms and one-term-per-screen

If the ride shows «Ялтас (тромбоцит)» and «цагаан эс», the ride becomes their first use on the hands route (today
PLAT.cap.1 and WCEL.cap.1). Both are grade 9 textbook words (Bio IX p. 58), so this is a recall, not new content, but
the bracket «(тромбоцит)» goes with the FIRST use (G-007): the ride's log label S1-02.ans.3 carries it; PLAT.cap.1 then
stays as written (its sentence "a very small piece of a cell" is still the first definition and is still needed).
«дотор давхраа» (O5) likewise. At most one such word per arrival page.

---

## Part 2. The blockage by hand

### 2.1 H4 "release test" - constants CONFIRMED for a build now, with three adjustments

Phase2 4.2 stands. Today's re-read of Schwenke and Carew 1989 (F-246 clause) closes my Part 8 condition for H4: the
abstract compares the branch sites with "the lesion-resistant, nonbranched areas" (about four times the permeability),
BUT "the permeability of the aortic arch, a susceptible site, was similar to that of the lesion-resistant" descending
aorta, and the focal build-up at ALL susceptible sites is put down to "localized differences in LDL retention and
diminished fractional rates of LDL degradation". So: more entry is shown only because the lesson's patch IS a branch
site (F-052); the common cause, and what the words must say, is HOLDING.

| Constant | Value | Row |
|---|---|---|
| Model age at the release | 15 (the dial starts there); the model's artery, never "yours" | F-077, F-183 |
| Act | one release = one puff of 10 dots INTO THE BLOOD beside the lining, at each of two places (beside the patch: long, lined-up lining cells; at the patch: rounder, not lined up); either order | F-215, F-035, F-052 |
| Counts per 10 (FIXED, the same on every repeat; only which dots is drawn) | beside: 2 cross, 1 leaves the wall again, 1 stays; at the patch: 5 cross, 1 leaves again, 4 stay | F-246 (branch site), F-072 |
| Crossing | THROUGH one lining cell (in at the top, out at the underside; the cell stays whole); never between cells, through a gap or pushed by the hand | F-215, F-071 |
| Time value while dots travel and cross | «Загвар» (no speed claim; no row gives a crossing time); then the dial: «Хурдасгасан» while turned, «Секундэд {Y} жил» / «{MO} сар» computed from the turn, «Зогссон» when still | F-153 (f), F-154 (9) form |
| Dial | 15 -> 25, ONE turn (the H6 gear: one turn = 10 years), forward only, at most 5 years/s | F-153, F-183 |
| At 25 | held dots gather in the deep inner layer at the patch, few beside it; the lining whole; the inner width unchanged (3.0 mm); NO white cell yet (they come in H5); nothing named «товруу» yet | F-085, F-153 (b), (g), F-216 |
| Labels | NOTE.note.5 (dots drawn K larger), NOTE.note.14 (each dot very many), RELS.note.1 (difference measured in rabbits), TWIN.fig.1, NOTE.note.12 at the dial; NEW RELS.note.2 «Цусанд тэд үргэлж байдаг.» while dots are on the tray or the glove (they are a normal part of blood; the hand is the researcher's release, not a poison) | F-071, F-246 |
| Lines | RELS.cap.1 (NEW TERM, alone) -> RELS.cap.2 -> RELS.fbr.1 -> RELS.fbr.2 -> dial -> RELS.fbr.3. RELS.fbr.2 says "stayed": correct (holding, not only entering) | F-072, F-246 |
| Never | a ratio on screen; "bad cholesterol"; a food; a dot lying on the lining; "nothing enters where the lining works well"; a reward cue per dot | F-070, F-215 |

### 2.2 H7 extended - the student draws fibrin threads: ruling M

**What is true** (F-100, F-106 to F-111, new F-248): after platelets gather on the tear, clotting proteins act in
overlapping stages - begun on tissue-factor-bearing cells at the wound, with "large amounts of thrombin ... generated on
the platelet surface" (F-248); thrombin turns the DISSOLVED blood protein fibrinogen into insoluble fibrin threads; the
threads form a three-dimensional net (three-way junctions, 0.1-0.2 um thick) over and between the platelets; red cells
carried by the flow are TRAPPED in the net (its openings are smaller than a red cell); the clot turns red and grows up-
and downstream where the blood has slowed; then the channel is shut (pale head first, then threads, then red: F-107).
The finished clot is mostly fibrin, not a ball of red cells (F-108).

**What the hand may stand for:** the place where the body's clotting chemistry makes a thread - a model of WHERE, never
a force. In the body nothing draws the threads (FIBR.note.1 «Биед утаслаг өөрөө үүснэ.» while the hand draws). The
red cells are brought by the FLOW; the hand never places, pushes or holds a red cell.

| Constant | Value | Row / status |
|---|---|---|
| Order | PLAT.fbr.2 (clump) -> FIBR.cap.1 (NEW TERM «фибрин», alone) -> FIBR.cap.2 (draw threads) -> 3 stages -> PLAT.fbr.3 (the last closure grows by itself) -> PLAT.fbr.4 (term clot) and the rest of 3.5 as ruled | F-107 |
| A thread | a drag that starts AND ends on an anchor: a caught platelet, the platelet mass, an existing thread or the torn rim (snap, generous window); the thread appears along the drag as a fine, slightly curved strand - it forms, it is not a rope pulled out of the hand or out of a platelet | F-106, F-248, F-109 |
| A drag that starts or ends on whole lining, the unbroken cap or in mid-stream | no thread forms (the trace fades); FIBR.fbr.4 «Утаслаг ялтсуудын дээр / үүснэ.» once; no "wrong" cue | F-248, F-101 |
| Stages | 3; two hand threads each (6 in all, authored; FIBR.note.2 «Нэг утаслаг олныг төлөөлнө.» in turn); after each pair the model adds the finer net round them (continuous, three-way junctions, no free ends) | F-109, authored |
| Assist (the hand is never needed) | if no thread is started for 4 s, one forms by itself between the two nearest anchors; the ending is the same for every player (audit row, as H5's) | D-060 (3), F-238 (5) form |
| Red cells after each stage (brought by the flow, held in the net) | 3 / 5 / 8 (authored), mostly on the up- and downstream faces; the part over the tear stays pale | F-107, F-108 |
| Narrowing (drawn) | closed share of the channel 0.3 after the plug, 0.5 / 0.7 / 0.85 after the stages (authored), then 1.0 by itself in about 4 s (PLAT.fbr.3); the read-out W = 0.75 mm x sqrt(1 - share), computed: about «0,6» / «0,5» / «0,4» / «0,3», no digits at the shut (V6 b399b91; F-154 (2)'s `openDiameter` curve stays an allowed alternative, never both in one build) | authored; F-154 (2) |
| Flow | passes all along, faster through the remaining gap (F-064), no whirl; the flow itself does not fall until the last closure (F-154 (3)); stands at the shut | F-064, F-154 |
| Time | V6 b399b91 takes «Загвар» + NOTE.note.21 for the whole hand phase (accepted). Allowed alternative: one computed «{R}× хурдан» with the flowing stream hidden (NOTE.note.7; only the clot's own platelets, threads and caught red cells drawn, F-154 (10)) and «Зогссон» at each stop, OR «Загвар» with NOTE.note.21 and cells moving (F-154 (11)); never «{R}× хурдан» over cells that move in slow motion | F-154 (10), (11) |
| Look | threads pale whitish; NOTE.note.6 «...{KF} дахин бүдүүн...» with KF COMPUTED from the drawn width, 0.15 um and the section's M (at M 145 a 2 mm strand is about 90x; never typed); caught red cells keep their disc shape (tightening, F-111, not shown) | F-109, F-111 |
| Feedback | one tick of fixed strength and the neutral tone per thread; no counter, bar, rising cue; nothing at the shut | phase2 1.5 |
| Lines | FIBR.fbr.1 after the first thread; FIBR.fbr.2 after the first red cells are held; FIBR.fbr.3 after stage 2 | SCRIPT 48.2 |

**Must never be implied (each a blocker):** that the student makes the disease, the clot or the heart attack ("you
built / blocked / did it"; any sentence with the student as the subject of the clot - phase2 3.3 holds); that a
thread, a held red cell or the shut is an achievement (no score, star, Mint, «Зөв», fanfare); that more or faster
hand work makes the heart attack worse or sooner; that red cells are sticky (verbs «барих / баригдах», never
«наалдах» for red cells); that fibrin is fat or cholesterol; that clotting is bad in itself (PLAT.fbr.5: the body's
wound sealing in the wrong place); minutes of real time; that the hand can undo it (PLAT.fbr.7); the student's own blood.

---

## Part 3. The habits from 15 (H9 / HT): what is true and what may be shown

### 3.1 The habits a 15-year-old can keep (ONLY factors with FACTS rows)

| Habit (card) | One sentence (SCRIPT 48.3, DRAFT) | Rows | What may be shown on the artery / twins |
|---|---|---|---|
| No tobacco, keep away from smoke (HAB.card.2) | HB15.fbr.1 «Тамхи татахгүй, утаанаас нь / хол байвал эрсдэл буурна.» | F-221, F-231, F-232, F-193 | Twins: one chip. Same-day picture allowed: after smoke in the air round the MODEL the artery widens LESS on the next effort (direction, «Товчилсон», EFRT.note.1, TWIN.fig.1; F-235). Teacher guide: the strongest of the four in the study (F-232) |
| Move about an hour a day on average (HAB.card.1) | HB15.fbr.2 «Дунджаар өдөрт нэг цаг орчим / хөдөлбөл эрсдэл буурна.» («дунджаар», «орчим» required) | F-222, F-231, F-193 | Twins: one chip. Same-day picture allowed: H3's widening with more flow (about 0.10, drawn true, «Товчилсон»; F-233, F-245) - "the lining at work", never "the plaque shrinks" |
| More fruit and vegetables, less salt (HAB.card.3) | HB15.fbr.3 «Жимс, ногоо илүү, давс бага / идвэл эрсдэл буурна.» | F-193, F-133, F-231 | Twins: one chip. NO same-day picture (none is sourced); over years direction only. No food, dish or family named (F-141) |
| Tell the family; adults can have blood pressure measured (HAB.card.4) | HB15.fbr.4 «Даралт ихсэхийг мэдэрдэггүй: / хэмжүүлж л мэднэ.» then HB15.fbr.6 «Гэр бүлдээ хэлээрэй: том хүн / даралтаа хэмжүүлж болно.» | F-239, F-193 | NOT a twin chip (no study arm): it changes no count and no artery. No number for a teen's pressure |

Strip with HB15.fbr.1-3: NEW HB15.note.1 «Том хүмүүсийн судалгаанаас.» (the evidence is in adults: F-231, F-232).
After a choice of HAB.card.1-3 only: HB15.fbr.5 «Зуршил бүр эрсдэл бууруулна.» (each of the four lifestyle factors went
with a lower risk, F-232 full-text clause).

**Alcohol** (revised after reading the designer's draft and WHO 2024, new F-252: "Even low levels of alcohol
consumption carry some risks"; 474,000 cardiovascular deaths in 2019; the young "disproportionately" harmed): "do not
start drinking" (HB15.fbr.12) is allowed as a token's back line; never in the twin COUNT (not one of F-232's four);
never "a little protects the heart" (F-131). **Not habit cards, with the reason:** weight - not a habit, and never a body (G-206); its habits are moving and food. Diabetes, high blood
pressure, high cholesterol - conditions, not habits: on H9's board they are "reduced by people, families and doctors"
(phase2 4.3); diabetes ALWAYS with its gloss (a classmate may have type 1, which nobody can prevent, F-220). Male sex -
teacher guide and worksheet only, never on the headset (F-132).

### 3.2 Locked: age and heredity

RISK.card.9 «Нас» and RISK.card.10 «Удамшил (...)», on both twins and on the H9 board, never removable; answered by
RND2.fbr.5 and TWIN.fbr.3 («Удамшлыг өөрчилж болохгүй. / Эрсдэлийг бууруулж болно.»). Locked tokens are never coloured
as bad and never "blamed".

### 3.3 Numbers that may be shown

- The twins' counts ONLY: 11 / 9 / 7 / 5 of 100 by the number of chips HAB.card.1-3, fixed, with TWIN.tmpl.1 («орчим»),
  TWIN.note.2 / .4, TWIN.fbr.6 / TWIN.note.5 (the model counts the number, not which), TWIN.pan.2 (each twin = 100).
- H9 round-2 widths "about 1.1 / 1.7 / 2.0 / 2.5 mm" (phase2 4.3) only under TWIN.fig.1; no group count of its own.
- "About an hour a day on average" (F-222). Nothing else: no F-231 ratio on the headset in this beat - an odds ratio
  beside "11 of 100" invites adding or multiplying them, which F-231 forbids; the teacher guide may use ONE at a time.

### 3.4 The "keep one habit" ending

- HAB.pan.1 re-broken for 28 («Зүрхээ хамгаалах нэг зуршил / сонгоорой.»), the four HAB.cards, then the habit's own line
  (3.1), then HAB.fbr.1 re-broken («Зүрхээ хамгаалах зуршил / одооноос эхэлдэг.»).
- Every choice is equal and right; praise allowed (a learning moment), never a score; the choice is private (never on
  the teacher page, never compared); choosing is OPTIONAL - the "next" is always visible and going on without a choice
  is fine (no "wrong", no reminder loop).
- Never: "promise", "you will be healthy", "this protects you" as a certainty (say "lowers the risk"); a line that
  implies a student who does not keep it will have a heart attack; any line about a smoking or ill family member;
  "it is never too late" for the student (F-234 stays adult / group wording, teacher guide).
- Sensitivity (teacher guide, required): some students have lost relatives to heart disease or live with smokers; the
  habits look forward and blame no one (RISK.note.1).

---

## Part 4. Defects to avoid (pre-build)

1. **blocker (ride, lesson / art)** - a speed item without RIDE.fbr.6, or worded "the fastest thing you see". Evidence
   1.2 (the sliding lining reads as "fast at the wall"); F-049. Fix: RIDE.fbr.6 first; RIDE.cap.3's wording.
2. **blocker (ride, sim)** - a white cell drawn without RIDE.note.1, rolling on the lining, or outpacing its neighbours;
   a platelet in a band on the wall. Evidence F-015, F-060, F-056. Fix: 1.3.
3. major (ride) - "watch the blood pulse"; any world motion in time with the heartbeat. F-152, F-208 (19).
4. **blocker (H7, lesson / xr)** - a thread that forms on whole lining or in mid-stream; red cells placed by the hand;
   the growth needing the hand (no assist); a count or rising cue. F-248, F-101, phase2 1.5.
5. **blocker (H7, lesson)** - any line with the student as the subject of the clot or the heart attack. Phase2 3.3.
6. major (H7) - «{R}× хурдан» over moving cells; a typed KF; red cells «наалдана». F-154 (11), F-109.
7. major (H4) - counts that vary between repeats; "more enters" as the only explanation. F-246 clause.
8. major (H9) - a habit card for alcohol or weight; a twin count that changes with HAB.card.4; an F-231 number beside
   the counts; diabetes without its gloss. F-131, F-232, F-220.
9. minor (older text, not route V hands) - S3-07.log.1 says red cells «наалдана» ("stick"); the same fix as 6 when that
   page is next touched.
10. major (H9, V6 b399b91) - HABT.fbr.8 points teen habits at weight; HABT.cap.1 says every factor has a habit. G-206,
    F-219, F-220. Fix: HB15.fbr.10; HABT.cap.1 as in BQ-D4.
11. minor (H4 / H7+ / H9, V6 b399b91) - RELS.cap.3 before the term; «судас нарийслаа» in CLOT.fbr.1; RND2.fbr.6 on
    the diabetes token. Fix: BQ-B1, BQ-C2 and the token backs in the Answers section.

## Part 5. Files and rows changed

- This file.
- `docs/content/FACTS.md`: new F-248 (coagulation on cell surfaces; Hoffman and Monroe 2001), F-249 (derived: the ride
  task), F-250 (derived: H7 threads and H4 build constants), F-251 (derived: habits from 15), F-252 (alcohol, WHO 2024);
  dated D-063 clause in F-246 (the comparison's second half; the arch exception); row count 252 (Confirmed 215,
  Disputed 8, Unverifiable 29).
- `docs/content/SCRIPT.md`: section 48 (PROV; 51 rows written, 49 live, 2 retired): RIDE 21 (RIDE.cap.2, RIDE.ans.1
  retired: UI-150), FIBR 9, RELS 3, CLOT 2, HB15 15, HABT 1 (HB15.pan.1 / HB15.fbr.7 = HAB.pan.1 / HAB.fbr.1 re-broken
  for 28). Live total 923.
- Second pass (V6 b399b91 answers): F-250 (the drawn shares and the computed widths are the build form), F-251 (the bench
  rules), F-252 (alcohol off the hands board) edited; 9 SCRIPT rows added (see the Answers section).
- Not mine: the arrival page and log board layout (xr / lesson), the sim's platelet placement and the optional white cell
  (sim), threads' look (art), audit rows for the H7 assist and the fixed H4 counts (qa), the teacher-guide lines above.

## Part 6. Not known after this review

- Whether 13-15-year-olds can point at slowly drifting cells in 30 s comfortably (device check; xr's earlier note:
  targets in a moving world are a known sickness trigger) - the arrival page carries the answers either way.
- The rate at which fibrin forms in a human coronary clot (F-105 stays Unverifiable): every H7 duration is authored.
- Every Mongolian line of section 48 is unread by a human (teacher and physician reads: SCRIPT 48.5).

## Conflicts with the designer's draft, reconciled (`docs/lesson/V6-OWNER-TRY-1.md`: first draft, then b399b91)

The design as committed (b399b91, its section 9) follows Parts 1-3. My first note on the FIRST draft had accepted some of
that draft's older forms: the `openDiameter` widths, «{R}× хурдан» with the stream hidden, a g per token, a count rule on
tokens 1 / 6 / 7 / 8, an alcohol token. Those forms were true, but they are WITHDRAWN as the build form. b399b91's forms
ship: authored closed shares, «Загвар», the twin model as built (11 / 9 / 7 / 5 by tokens 1, 6, 7) and alcohol off the
board. Still standing from the first note, all now in b399b91:
- RIDE.fbr.6 before any speed line (blocker; in A2).
- «орчим» on the heartbeat line.
- A platelet within about 8 m (A3 also keeps it in view at the arrival: agreed).
- «Загвар» for the H4 puff, not «Товчилсон» / NOTE.note.17.
- «фибрин» named with FIBR.cap.1; «утас» never used alone.
- No «бүлэн» before PLAT.fbr.4.
- The hand never makes the blood flow (the squeeze act is gone).
- Id collision: the ids of SCRIPT 48 stand.

## Answers to the V6 open questions (b399b91), one ruling each

- **BQ-A1 ACCEPTED.** The card's arrows follow F-049's roughly parabolic profile over the half-channel: zero at the
  wall, longest at the middle line and rising steadily between (audit `ride-answer`). Label «Загвар»; no number, no unit,
  no pulsing, no whirl. Optional and true: a small pod mark at the wall end (the pod rode about 11 um from the wall of a
  1.5 mm half-channel); it ties the watch line to the answer.
- **BQ-A2 ACCEPTED.** RIDE.cap.3 «Чамаас түрүүлж буй эсийг / ажиглаарай.» (24 / 11), only after RIDE.fbr.6. RIDE.go.1
  «Одоо явж, шалгаарай.» (20), once the token is in a slot. RIDE.h1.0 «Сумыг аваад нэг нүхэнд / тавиарай.» (22 / 9).
  RIDE.cap.2 and RIDE.ans.1 are retired: nothing is pointed at while the ride moves, and nothing "ahead" can be ticked
  when the world is still. RIDE.fbr.7 stays a statement of fact. With `ride=fade` the watch line is dropped; RIDE.fbr.9
  on the card is still true.
- **BQ-A3.** A LISTEN line at the arrival is allowed, but it must carry «орчим» (F-151): SCRIPT RIDE.fbr.10 «Зүрх бодит
  хурдаар цохилно; / энд {F} орчим дахин удаан.» (27 / 28 with «2 200»), with {F} = the strip's K, computed. The draft's
  «...энд эс {F} дахин удаан.» lacks «орчим», and with it the line does not fit 28 characters. Never with a pulse shown
  in the world. "One beat would last half an hour" belongs in the teacher guide only.
- **BQ-B1 ACCEPTED** as an unscored guess, with one change of order. RELS.cap.1 (the NEW TERM, alone) comes FIRST, then
  RELS.cap.3 «Хаана олон нь үлдэх вэ? / Заагаад дараарай.» (23 / 17), then RELS.cap.2. Before the term is shown, «олон
  нь» ("many of them") has nothing to refer to. «үлдэх» ("stay") is the right verb (it is about holding, F-246).
  RELS.h1.1 «Суллагчийг аваад цагираг / руу заагаарай.» (24 / 14) is accepted («суллагч» is a tool word for the
  teacher's read).
- **BQ-B2 ACCEPTED.** EFRT.fbr.3 at P2 is true without the effort test (F-218, F-070; the patch is a branch site,
  F-052). The plate may show 1, then 2. The line states the lining's condition only; never "damaged" or "broken" (the
  lining is whole).
- **BQ-B3 ACCEPTED.** TIME.cap.1 is first used in H4 (one turn = 10 years, 15 -> 25, F-183), and H6 need not repeat it.
  The strip's label is computed from the turn. The cap is 5 years a second or lower.
- **BQ-C1 ACCEPTED.** W = 0.75 mm x sqrt(1 - drawn closed share), computed by the sim: 0.627 -> «0,6», 0.530 -> «0,5»,
  0.411 -> «0,4», 0.290 -> «0,3». The first reading follows H6's «0,8» at 65 (0.75 rounded). The fall 0,8 -> 0,6 is
  caused by the plug alone, which is true in direction (F-101, F-107). Rules:
  - TIME.note.1 stands with every value; the time label is «Загвар» with NOTE.note.21.
  - No time is shown beside a width, and no width after a skip.
  - The sqrt (the round channel of equal open area) is the sim's working only, never a word on screen.
- **BQ-C2.** CLOT.fbr.4 «Дотор өргөн үлдсэнгүй.» (22) is ACCEPTED at the shut, with the marks meeting and no digits
  (F-244: doctors do not state a total blockage as "0 mm"). CLOT.fbr.1 is accepted WITH A FIX: «Ялтсууд хагарлыг
  бүрхэж, / дотор өргөн багаслаа.» (24 / 21). The read-out is the inner width (G-213, TIME.tmpl.1); «судас нарийслаа»
  can be read as the wall squeezing (spasm), which is not shown. Use «Зогссон» after the shut only while the section's
  picture stands still; otherwise keep «Загвар».
- **BQ-D1.** Twin A must not read as "the bad twin" (S-3). Preferred over the cover:
  - A's board shows the SAME nine tokens that B's board showed at the start ("both begin the same").
  - It carries the label HB15.card.1 «Юу ч өөрчлөөгүй» (15; "nothing changed").
  - A has the same body, face, posture and colours as B; A's tokens get no red tint; TWIN.pan.2 stands.
  - No line ever calls A unhealthy, lazy or careless.
  
  The cover «Загварын ачаалал» is an allowed fallback. It is true, but "the model's load" is harder for a 14-year-old
  to understand.
- **BQ-D2. HABT.fbr.8 is NOT APPROVED.** It points a 13-15-year-old's habits at body weight (G-206; body-image and
  dieting risk at this age), and no row says what food does to a teenager's weight. Token 8's back has the move pictogram
  only (no food, no body, no scale) and SCRIPT HB15.fbr.10 «Өдөр бүр хөдлөх нь эрүүл / мэндэд тустай.» (24 / 14). It
  gets the neutral "turned" mark, not "reduced". B's figure never changes shape.
- **BQ-D3 ACCEPTED: alcohol stays off the hands board.** Required instead: the teacher guide and the worksheet list all
  ten factors, alcohol among them, with F-252's message (HB15.fbr.12). A tenth token whose back says "on the sort page" is
  NOT allowed, because it points at a page this route does not play. If a tenth token is ever added, its back is
  HB15.fbr.12, and it stays outside the count.
- **BQ-D4.** The drafted HABT.cap.1 says EVERY factor has a habit behind it. That is false for tokens 3, 4 and 5 (they
  are lowered with help from families and doctors, not by a habit) and for age and heredity. FIX: HABT.cap.1 «Ихэнх
  хүчин зүйлийн ард / бууруулах арга бий.» (23 / 19; "behind most factors there is a way to lower them").
- **Token backs, final (V6 section 4 table):**
  - Tokens 1, 6, 7: as drafted (HB15.fbr.1-3 with HB15.note.1).
  - Token 3: HB15.fbr.4, then HB15.fbr.6 (HB15.fbr.8 kept as a reserve).
  - Token 4: RND2.fbr.6 with the family-and-doctor pictogram (HB15.fbr.9 kept as a reserve).
  - Token 5 (minor fix): HB15.fbr.11 «Эмчилж, хяналтад байлгаж / болно.» in place of RND2.fbr.6. Diabetes is kept under
    control, not "reduced"; a classmate may have type 1 (F-220).
  - Token 8: as in BQ-D2. Tokens 9 and 10: as drafted.

