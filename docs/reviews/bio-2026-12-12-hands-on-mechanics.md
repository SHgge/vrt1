# Bio review 2026-12-12 - D-055 / D-056 (T-011): which hands-on mechanics are true, the numbers for three slices, ten mechanics of my own, five misconceptions

Reviewer: biomedical-content-expert. Task: T-011 step 1 (bio rulings) and, by the coordinator's priority change under
D-056, the constants and prompts for the three slices behind `hands=1` (A heart in the hands, B you are the doctor, C the
twin experiment). Read: AGENTS.md, STATE.md, `docs/agent/tasks/T-011-hands-on-study.md`, DECISIONS D-053, D-055, D-056,
`docs/lesson/V5-CANDIDATE-MECHANICS.md` (M-01 to M-25), `docs/reviews/bio-2026-12-11-teacher-spec.md`,
`docs/reviews/bio-2026-12-11-v4-script.md`, `docs/content/FACTS.md` (groups A to N, Concept corrections, Sensitivity
note), SCRIPT sections 12, 38, 41, 45, GLOSSARY rows for the tools. New sources were read on 2026-12-11 and 2026-12-12
through the fetch tool (PubMed abstracts through NCBI E-utilities; OpenStax, WHO, NHS, British Heart Foundation,
MedlinePlus, American Heart Association pages); the tool returns short quotations and numbers, not whole texts. No human
has read any of this. Every Mongolian line is an AI agent's draft and needs the biology teacher's read.

Earlier rulings stand: no reward for a disease event; the five steps in the teacher's order and wording; one new term per
screen; the heart attack is a "what if" on a model of nobody; no blame, no forecast, no deaths shown.

Verdict on the candidate list: **PASS-WITH-FIXES**. No mechanic is vetoed as an idea. Nine contain a statement that is
false as written (defects 1 to 9 in Part E; 1 to 4 concern tonight's slices and are binding for the build).

Files changed: `docs/content/FACTS.md` (group O: rows F-224 to F-241, 17 Confirmed and 1 Unverifiable; dated clauses in
F-052, F-073, F-097, F-115, F-123; F-138 re-checked 2026-12-12 - both official pages still show 103 and no 112; rows now
241), `docs/content/SCRIPT.md` (section 46: groups HAND, RESC, TWIN, 50 new rows, all PROV; placeholders `{SAVED}`,
`{TW}`). GLOSSARY: not changed (no new term; every word used is an existing row or an everyday word).

---

## Part A. Numbers for the three slices of D-056 (copy these; each value names its row)

### A.1 Slice A - M-02 / M-03: the heart in the hand, the pinched artery

Ruling: TRUE only as a labelled model of "too little blood". Three fixes to D-056's wording:
1. "Pull it out of the body" -> the grab makes a COPY. The body's heart stays in its place and keeps beating; the hand
   holds a heart MODEL (E-003 wall colours, short cut vessel ends, no blood leaving it). An emptied chest reads as death
   and breaks the closed loop of F-198 rule (1). Note HAND.note.1 while it is held.
2. "Pales" is not built: no row supports a colour change of the muscle within seconds (F-241). The supply overlay of
   F-189 (dashed outline, single hatch) shows "too little blood"; the MOTION shows the effect.
3. The release needs its sentence (HAND.fbr.4): a real blockage does not go away like this.

| Constant | Value | Source / status |
|---|---|---|
| Time scale | 1 (REAL time; strip «Бодит хурд», note HAND.note.2) | F-224: the real event lasts seconds, so nothing is shortened |
| Artery counts as closed | analog squeeze at or above about 0.9 (authored) | - |
| Supply overlay on | 0-1 s after the full pinch, over the muscle BEYOND the pinch | diagram of supply; F-186, F-189 |
| Contraction weight starts to fall | 10 s after the full pinch | F-224 (19 +/- 8 s) |
| Contraction weight at its floor | 30 s; floor 0.1 (0-0.2), never below 0 (no outward bulge) | F-224, F-189 round 2 |
| Longest pinch | 60 s, then the model opens by itself | F-224 ("as long as 1 minute") |
| Overlay off | 1-2 s after release | authored (flow is back at once) |
| Motion starts to return | 17 s after release | F-224 (17 +/- 8 s) |
| Motion fully back | 60 s after release (up to 120 allowed) | F-224 ("within minutes") |
| Haptic beat while the LAD's muscle is down | 0.67-0.8 of its normal strength; a side branch: 1.0 | authored from F-189 |
| Beat rate and rhythm | 70 per minute, regular, never changed, never stopped | F-040, F-164 |
| Muscle colour | unchanged | F-241, F-190 round 2 (1) |
| ECG-like trace | hidden during the experiment | F-210 (5), (7) |
| Territory with a firm edge | LAD only: front wall of the left ventricle, front of the dividing wall, the tip; only beyond the pinch | F-184, F-225 |
| Other arteries (if pinchable) | soft-edged "typical" area, unscored | F-225 |
| Heart size in the hand | 12 cm = «Бодит хэмжээ»; larger: strip shows the computed factor | F-177, F-226 |

If the build must shorten: scale ALL five times by one factor (not below 0.25), strip «Товчилсон», drop HAND.note.2 and
the "20" of HAND.cap.6. Real time is recommended: the 20 s of waiting is the lesson.
Optional and true: a PARTIAL pinch changes nothing at rest until the artery is almost closed, and shows a shortfall only
on effort (F-065, F-187).
Never implied: "you gave the heart a heart attack" (HAND.fbr.2 says the opposite); "it recovers, so wait and see"; any
rule in minutes; a stopped or stumbling heart.

### A.2 Slice B - M-14 / M-15: wire and balloon

Ruling: TRUE only as a labelled model (strip «Товчилсон», never "real time", F-155), inside the "what if" frame
(RESC.pan.1 and NOTE.note.33). The patient is a model case, awake, and lives in every ending.

| Constant | Value | Source / status |
|---|---|---|
| Access | usually the artery at the wrist; arm artery -> subclavian -> aorta -> LEFT coronary opening; arteries only; no skin entry, needle or cut drawn | F-122, F-160, F-228 |
| Guide tube | already seated at the left opening (the left / right choice is made with the tube, not with the wire) | F-160 |
| Wire thickness | 0.36 mm x M | F-125 |
| Wire tip | a bent tip (art estimate: about 30-45 degrees over the last 2-3 mm; no number on screen) | F-228 |
| Twist | wrist roll = tip rotation, gain 1 | F-228 (review page; patent text as pointer) |
| Push | hand travel = wire travel in MODEL metres (gain 1); real distance = hand travel / M | F-155 |
| Fork the student steers | front branch (LAD) against side branch (circumflex) at the end of the left main; target LAD | F-160 |
| Block | on the LAD after the first diagonal | F-160, F-184 |
| "Crossed" | wire tip about 5 mm (real) beyond the far end of the clot (authored) | F-228 ("beyond the narrowed area"), F-120 |
| Pushing into the wall | the wire only stops; optional hint; no tear, hole or bleeding ever | F-228 |
| Gauge range | 0-20 times the air pressure (atmospheres) | F-123 |
| Green band, stent step | 10-16, WITH the number (RESC.cap.9) | F-123 |
| Target mark | 12 | F-123 (nominal 11-12), F-228 (bench: 12) |
| Amber | 16-18; the gauge stops at 18; no burst is drawn | F-123 (rated burst 16-18) |
| Green band, first balloon (if there is one) | the same drawn band WITHOUT numbers | F-161, F-126 |
| Hold | real 15-30 s (default 20); if shortened: at least 5 s, with RESC.cap.11 and «Товчилсон» | F-123, F-228 (20-30 s) |
| While the balloon is up | the artery is completely blocked (RESC.cap.10); the muscle beyond gets no blood for those seconds | F-228, F-224 |
| Balloon content | liquid, not air (teacher guide; nothing on screen says "air") | F-228 |
| Stent | 3.0 mm wide, about 13 mm long on the section (covers the 10 mm plaque with a landing at both ends); it stays; plaque and clot are pressed against the wall, the plaque's area kept | F-185 (b), F-123 |
| After release | flow resumes over about 1 s; the muscle beyond still barely contracts | F-189, F-195 |

### A.3 Slice B - M-16: "heart muscle saved" as a labelled model

Ruling (refines F-115): a per-cent value is allowed ONCE, on the result line RESC.tmpl.1, as "about {SAVED} % of the
ENDANGERED muscle" - never "of the heart" (half a heart lost would be false and frightening) - with the strip notes
RESC.note.1 and RESC.note.2. During play only a BAR may move; no ticking number. The curve is one study of patients
(F-229), not the dog curve.

| Model minutes from the start of the blockage to the reopening | Share of the endangered muscle saved | {SAVED} shown | Scar size (relative) |
|---|---|---|---|
| 90 or less | 0.52 | 50 | 1 |
| over 90 to 150 | 0.21 | 20 | 1.5 |
| over 150 to 360 | 0.16 | 15 | 1.6 |
| over 360 to 720 | 0.11 | 10 | 2.2 |

- Smoothing for the bar only: a linear blend across 30 model minutes centred on each limit (75-105, 135-165, 345-375).
  Between the measured groups the curve is drawn by us; the number shown is always one of 50, 20, 15, 10.
- The minute limits are NEVER on screen (they are times to the balloon in one hospital's patients and would be read as
  deadlines: F-121, F-114, F-169). The mission clock shows model time under «Товчилсон».
- WHAT DRIVES THE CLOCK (binding): the class is decided by WHEN HELP WAS CALLED, not by how fast a child's hands are.
  The study does not resolve seconds in the catheter room, and a number that falls while a student fumbles a wire is
  invented and puts the outcome on the child (Sensitivity note). Authored chain, never shown: ambulance 15 model minutes
  after the call, first contact to wire 60 (inside the printed national targets, F-169). Presets: called at once ->
  reopened at about 75 (50); waited 45 minutes -> 120 (20); waited two hours -> 195 (15); waited six hours -> 435 (10).
  The hands part is "steps shortened" and adds a fixed share of the 60; it cannot move a run across a limit.
- "Replay to beat it" = replay with an EARLIER CALL: the same doctor, the same hands, 15 -> 50. That is the life
  message, and it is true. Skill gets STARS (wire never forced, right branch, needle in the green band for the hold).
- The line that treatment does not undo the disease: RESC.fbr.2 and RESC.fbr.3 after every run (the approved long form
  is V6-03.fbr.3). And the table's own truth: even the best class saves only about half.
- Not allowed: a per-minute loss rate (F-241); "golden hour = 60 minutes"; 100 %; a fail state in which the patient
  dies; a leaderboard of saved muscle; a reward cue for the clot or the tear.

### A.4 Slice C - M-06 / M-18: the twin experiment as "risk, not fate"

Ruling: FALSE if one twin = one fate, or if a habit sets one person's plaque size (F-097 stands). TRUE as a labelled
model when each twin STANDS FOR A GROUP (TWIN.pan.2 is required before the lever) and the result is a COUNT in that group.

| Constant | Value | Source / status |
|---|---|---|
| Group size shown per twin | 100 figures (10 x 10). NOT 10: the sourced contrast is 11 against 5 per 100, which 10 figures cannot show. Smallest honest fallback: 20 with fixed counts 2 and 1 | F-232 |
| Habit tokens (each on / off, per twin) | moves every day (HAB.card.1); keeps away from tobacco smoke (HAB.card.2); more fruit and vegetables, less salt (HAB.card.3) | F-232, F-231 |
| Fixed tokens on BOTH twins (cannot be removed) | age (RISK.card.9, the lever) and heredity (RISK.card.10) | F-132, F-232 |
| No token for | body weight, alcohol, named foods, cigarettes in the student's hand | teacher-spec part 3, F-131, F-141 |
| h | number of healthy tokens, 0-3 | - |
| p (coronary event in ten years of middle age) | h = 0: 0.107 and h = 3: 0.051 (PUBLISHED: people with a high hereditary risk, USA); h = 1: 0.09, h = 2: 0.07 (AUTHORED between the two) | F-232 (B) |
| Count per run | SUPERSEDED 2026-12-12 (later the same day) by ruling R-1 of `bio-2026-12-12-hands-slices-build.md`: the count is FIXED, k = 11 / 9 / 7 / 5 for h = 0 / 1 / 2 / 3, the same on every run; only WHO is affected is redrawn. (As first written, and withdrawn: "k = Binomial(100, p), clamp 1-30" - two drawn groups of 100 overlap so far that the group with more habits showed the same or a higher count in 9 to 39 % of runs) | F-232, F-242 |
| Result line | TWIN.tmpl.1 with {TW} = k; strip notes TWIN.note.2 and TWIN.note.3 | F-232 |
| Artery of each twin (direction only) | effective age = 15 + g x (age - 15) on the lesson's existing age schedule; g = 1.0 / 0.9 / 0.8 / 0.7 for h = 0 / 1 / 2 / 3 (AUTHORED); never 0: the healthy twin's artery also has a deposit | F-097(label), F-233 |
| Label under the two arteries | TWIN.fig.1 (required), V.note.19 and NOTE.note.12 in the strip | F-097, F-159 |
| Lever | 15 -> 65; strip time value computed from the run (F-153 formula) | F-153, F-183 |
| Both twins look the same | same body, same clothes; only the tokens differ | Sensitivity note |

Rough size of each factor (token card or teacher guide; ONE at a time, with "about"; never multiplied or added):

| Factor | Direction and rough size (groups of adults) | Row |
|---|---|---|
| Tobacco smoke | heart attacks about 3 times as common in smokers; about 1.2-1.6 times in others' smoke | F-231 |
| Stopping | after a year the risk is about half that of a person who still smokes; after many years close to a never-smoker's | F-234 |
| High blood pressure | about 2 times (each 20 mm Hg of the upper value about doubles it) | F-231 |
| Diabetes | about 2 times (card only with its gloss, F-220) | F-231 |
| Unfavourable blood fats | about 3 times (highest against lowest fifth) | F-231 |
| Regular activity | about one seventh to one fifth fewer | F-231 |
| Fruit and vegetables daily | about three in ten fewer | F-231 |
| Heredity | about 1.9 times (top against bottom fifth of a genetic score); healthy habits about halve the risk also there | F-232 |
| All measured risk factors at 50 | rest-of-life risk about 5 of 100 men with none, about 69 of 100 with two or more (women 8 and 50) | F-232 (A) |

M-18 ("build a healthy day"): a day is a habit only when the lever repeats it for years; ONE day changes nothing in an
artery. A day may state only: about 60 minutes of movement on average; at least 400 g of fruit and vegetables; less
than 5 g of salt "(adults)"; no tobacco smoke (F-240, F-222, F-133, F-221). Neutral pictures of amounts; no dish.

Never implied: blame ("he smoked, so it is his fault"); certainty in either direction (never 0 of 100, never 100 of
100); a forecast for the student or a family; the student's own habits entered; "rewrite the future" as a promise; a
good twin and a bad twin as characters.

---

## Part B. Rulings M-01 to M-25

Legend: T = true as shown; M = true only as a labelled model; F = false or misleading as written (the fix follows).

| Id | Ruling | What is wrong, and what makes it true | Minimum label on screen | FACTS |
|---|---|---|---|---|
| M-01 hands, gloves | no claim | A glove at 20,000x would be about as wide as one red cell: let the strip say what the glove measures (own idea 10) | the scale strip | F-143, F-185 |
| M-02 hold the heart | T at life size | A COPY, not an extraction; no blood; one beat clock; no weight claimed | HAND.note.1; «Бодит хэмжээ» | F-226, F-177 |
| M-03 pinch an artery | M (one F) | "pales" F -> overlay and motion; real timing (A.1); release line; never "a heart attack" | HAND.note.2, overlay legend | F-224, F-225, F-189 |
| M-04 be the heart | M | Preferred: each press triggers one beat (what the pacemaker does). The model's heart goes on when the student stops. LEFT coronary streaks surge at the RELEASE. No trace, no link to chest compressions | «Загвар» | F-226, F-045, F-204 |
| M-05 dye test | M | Fast middle, slow wall: true. "Swirl" -> a slow zone that turns back, on the OUTER wall of the branch. Dye from a thin tube, never a needle through the wall | «{F}x удаан»; "seen in arteries studied in the laboratory" | F-049, F-052, F-186 |
| M-06 twins | F as written -> M | A.4 | TWIN.pan.2, TWIN.fig.1, TWIN.note.2, .3 | F-231 to F-234, F-097 |
| M-07 measure | M (one F) | Read millimetres; say "of the width"; show that the OUTSIDE grew first. A flow meter that falls with the narrowing AT REST is false: at rest the same, on effort not | «Загвар»; no «эрүүл» for 15 | F-085, F-065, F-064, F-089 |
| M-08 cap test | M | A finger push is the wrong load: the same beat stretches both caps; the thin cap over a big soft core tears at its shoulder. In the "what if"; no reward | NOTE.note.33, NOTE.note.19 with «Загвар» | F-237, F-086, F-099 |
| M-09 wipe | T | Nothing comes off: it is inside the wall under a whole lining. The tool never scrapes. Same beat: slowed, a little shrunk, made safer | «Загвар» | F-236, F-070, F-134 |
| M-10 exercise, smoke | M (two F) | Immediate and true: pulse and flow up; a healthy artery widens a little; after smoke it widens LESS. F: "works better" at once (weeks); white cells sticking in seconds (animals only) | «Товчилсон»; animal label as V.note.4 | F-235, F-188, F-233 |
| M-11 be the white cell | M | Approved in principle (F-073). The SUPPLY decides the ending, not the student's skill; "cannot leave" -> "moves less and stays"; calm end state; no points for swallowing | V.note.4 form; «Товчилсон»; NOTE.note.5 | F-238, F-073 to F-076, F-080 |
| M-12 ride with a job | tagging T; oxygen F as placed | Nothing is exchanged through an artery wall. Model: loaded in the lungs' fine network, unloaded in the heart muscle's; one token = about a billion molecules; it leaves by itself | "one dot = about a billion" (new line at the SCRIPT pass) | F-227, F-207, F-208 |
| M-13 call | T (one F) | The clock started at the blockage, not at the call. Signs as cards on a faceless figure. Keypad = the one string. DO-NOT list below | {EMERGENCY_NUMBER}; NOTE.note.33 | F-230, F-135, F-137, F-138 |
| M-14 wire | M | A.2 | «Товчилсон»; RESC.pan.1 | F-228, F-122, F-125, F-160 |
| M-15 balloon | M | A.2 | RESC.cap.9, RESC.cap.11 | F-228, F-123, F-161 |
| M-16 score | F as a ticking per cent -> M | A.3 | RESC.note.1, RESC.note.2 | F-229, F-115, F-116 |
| M-17 sort by dropping | T | The D-053 list and feedback mapping unchanged (RISK.card.1-10). Token pictures: no brand, no dish, no body. After the sort: TWIN.fbr.3 | RISK.note.1 | F-219 to F-221 |
| M-18 healthy day | F for "one day" -> M | A.4 | TWIN.fig.1 | F-240, F-222, F-133 |
| M-19 quiz as actions | T | One defensible target each (below) | - | F-223, F-184, F-070, F-113 |
| M-20 build the plaque | M | Fixed order 1-5 on a bench; places below; no reward for steps 3-5; step 5 in the "what if" | «Загвар» | F-070 to F-085, F-099, F-215 |
| M-21 passthrough | T at life size | The heart beside the student's own fist is true. Never anchor a body or a heart on a classmate. On the student's own chest only with "a model, not your heart" | «Бодит хэмжээ» | F-177, F-201 |
| M-22 "save grandfather" | F as a story | The emergency becomes a TRAINING CASE on a model of nobody, in the "what if"; the grandfather stays alive with a narrowing (the teacher's story). "Travel back" = how a plaque grows in many people, never what he did wrong. "Rewrite" = lower the risk of a group | RESC.pan.1, NOTE.note.33 | Sensitivity note, F-183, F-193 |
| M-23 game feel | conditions | Stars for skill and knowledge only. Disease-step actions get a neutral tick, never a flourish. No leaderboard of outcomes. No alarm colours or tones on the clock | - | teacher-spec 1.3, F-164 |
| M-24 scanner | T | GLOSSARY names only; no vein or great-vessel names; a platelet is not called a cell; at most about five new words in the set | - | F-196, F-197, Ruling P |
| M-25 less text | conditions | The honesty labels stay in the scene (they cannot move to the worksheet). The emergency number stays visible text, never only in a recording | the strip | F-138, D-050 |

Notes on the items the coordinator named (beyond Part A):

**M-04 "be the heart".** May claim: one squeeze is one beat of about 70 ml in an adult at rest; 70 squeezes are about
5 litres, about all the blood, in about a minute; about 100,000 beats a day; the arteries' flow surges and never stops
between squeezes; the left coronary artery gets most of its blood when the hand LETS GO. May not claim: that anything
outside the heart squeezes it; that the heart stops when the student stops (the model's heart carries on at 70 by
itself: "the heart starts every beat itself"); a force of a beat ("like a tennis ball": F-241); any rate for chest
compressions. Hand-driven sounds are true: lub at the squeeze, dub at the release (F-162).

**M-05 dye.** The honest origin: researchers made real coronary arteries transparent in the laboratory and filmed
particles in them; slow, turning flow and the deposits lay on the outer walls of branches and the inner side of bends,
and the dividing edge was spared (F-052). Test to build: "where does the dye stay longest?" - prediction, then the dye.
Not allowed: a whirlpool or turbulence; "fast flow damages the wall" (it is the SLOW zone); "cholesterol settles out
like mud" (it is carried through the lining cells, F-215). Link: doctors also inject a dye to see arteries on X-ray.

**M-08 cap.** True and surprising: the plaque that narrows MORE can be under LESS stress (24.8 down to 4.7 in the model
of F-237); narrowing does not measure danger (F-092). Not allowed: "a cap under 65 micrometres breaks"; "a thick cap is
safe" (one clot in three forms without a tear, F-098); "exercise, a cough or a push breaks it".

**M-09 wipe.** What really changes a plaque: early streaks can shrink again (F-078); long, strong lowering of blood
cholesterol shrank plaques by about a hundredth of the artery's wall volume in one to two years, lowered their fat and
thickened the cap (about 63 against 33 micrometres in a year in one trial); a small trial of changed habits moved the
narrowing from 40.0 to 37.8 % while the comparison group went from 42.7 to 46.1 % (F-236). A stent presses it aside
(F-123). Teacher guide answer for "vessel-cleaning" foods, drinks or drips: the deposit is inside the wall, under the
lining; nothing rinses it out.

**M-10.** Within seconds to minutes (may be shown, «Товчилсон» if compressed): effort - pulse and flow up, healthy
artery wider (about a tenth in arm arteries, 14 % in normal coronary segments); smoke, also others' smoke for half an
hour - the artery widens less and the coronary reserve falls (4.4 to 3.4 in healthy non-smokers). Weeks: four weeks of
training improved the lining's test results. Years: risk (F-231). The student's OWN pulse really rises: let them count
it. The student never mimes smoking; the smoke is in the air round the model. Arm pumping is optional (a button works
too): some students have asthma or heart conditions.

**M-11.** End state in truth: the fat-filled cell stays, calls more cells, later dies, and its fat becomes the soft
core. The design rule that keeps it true: at a low supply of cholesterol the cell keeps up and can leave; at a high
supply it fills however well the student plays. Otherwise the game teaches "the white cell did not try hard enough".

**M-12.** The framing is worth keeping at body and heart scale: the heart muscle takes about three quarters of the
oxygen from its blood already at rest (a resting arm or leg muscle about a third), so more work needs MORE FLOW - the
reason a narrowed artery hurts on effort.

**M-13.** Signs (three lines at most): pain, pressure or tightness in the middle of the chest; pain spreading to an arm,
the shoulder, the jaw or the back; short of breath, cold sweat, feeling sick or faint. Not everyone has all of them.
First action: call {EMERGENCY_NUMBER} at once (103 on both official pages on 2026-12-12), tell an adult, say where you
are and what you see, stay, let the person sit, do what the dispatcher says. NOT taught: waiting or any "20 minutes";
giving a tablet (aspirin included), food or drink; taking or walking the person to hospital; being talked out of the
call; "cough CPR"; chest compressions (not this lesson: a heart attack is not a stopped heart, and resuscitation is
learned on a manikin with an instructor); judging the pain; any home remedy first.

**M-17 to M-20.** M-19 targets: Q1 touch any large artery on the heart's surface (a vein gets "this is a vein: it
carries blood back"); Q2 touch the muscle the LAD feeds beyond a mark; Q3 put the plaque INSIDE the wall under the
lining (not on the lining, not in the channel, not in the middle layer); Q4 "what blocks the artery SUDDENLY?" - the
clot (the plaque alone gets "the plaque narrows; the sudden block is the clot on it"); Q5 the sort, or "which GROUP has
the higher risk". The paper quiz keeps the teacher's key. M-20 places: lining whole on top throughout; particles
THROUGH the lining cells into the deep inner layer; white cells from the blood side, between lining cells; the cap ABOVE
the fat, built by muscle cells of the wall; the wall bulges OUTWARD first; the crack at the shoulder; platelets only on
the exposed surface. Each wrong place a student may try is one of the misconceptions of Part D.

Steps of the teacher's spine and the mechanics that carry them: step 1 (the lining works less well, at branches) M-05,
M-10; step 2 (cholesterol inside the wall) M-09, M-20; step 3 (white cells, plaque) M-11; step 4 (grows, narrows, cap)
M-07, own idea 1; step 5 (crack, clot; "what if") M-08, own idea 5, M-13. The rescue (M-14 to M-16) lies outside the
teacher's objective and inside the skippable "what if": the lesson must be complete without it.

---

## Part C. Ten hands-on mechanics of my own (all true; ranked)

| # | Mechanic | What the hands do | Why it is true, and the label | FACTS |
|---|---|---|---|---|
| 1 | Dye and X-ray frame | Squeeze a syringe of dye into the tube, hold a frame over the heart: it shows only the channel's shadow. At 45 the picture looks normal although the plaque is large; in the "what if" the dye stops at the block - find it; after the stent it fills | An X-ray picture shows the channel, not the wall; the wall bulges outward first; earlier pictures of later culprits looked mild. Label "a measured picture, not a photograph" | F-085, F-091, F-096, F-127, F-228 |
| 2 | Your own pulse runs the model | Feel your pulse at the neck or wrist and tap it; the model heart takes your rate. Move, tap again | The student's real measurement; effort raises the rate. No range is called normal (F-209). "Your count, not a doctor's measurement" | F-202, F-188 |
| 3 | True-size bench | In passthrough or at 1x: hold the heart beside your own fist; an artery 3-4 mm; a stent about 3 x 13-18 mm; a wire a third of a millimetre; a red cell - invisible | Every object at its sourced size: «Бодит хэмжээ». It shows why the lesson magnifies | F-177, F-028, F-123, F-125, F-002 |
| 4 | Effort dial | Turn "work" up by hand: the open artery's flow follows to about three times; the narrowed one stays flat and the overlay shows the shortfall; back to rest it is gone | Rest flow is the same from 17 to 87 % narrowing; the reserve is what is lost. No "the pain goes with rest" line for students | F-065, F-187, F-227 |
| 5 | Lift one lining tile | In the "what if": uncover a patch of the wall; platelets stick THERE and nowhere else. Switch on "the team gave aspirin": no new platelets join, the clot stays | Platelets bind the exposed surface; a clot can start without a tear; aspirin stops clumping and dissolves nothing. Aspirin is what the team gives, never the student | F-101, F-038, F-098, F-117, F-118 |
| 6 | Listen like a doctor | Put a stethoscope on the model's chest: lub-dub. Put a probe on the LAD: the rush comes AFTER the double beat. On the narrowing: nothing | The sounds are valves closing; left coronary flow comes in the relaxation; a narrowed coronary artery is not heard. "All sounds except the speech are made by the computer" | F-162, F-045, F-165, F-166 |
| 7 | Blood-pressure cuff | Pump the cuff on the model's arm, let the air out: the tapping appears and vanishes | The real method; "about 120 over 80 (adults)"; most people with high pressure feel nothing - it can only be measured | F-239, F-166 |
| 8 | Oxygen route | Trace with a finger: lungs (turns bright) -> left heart -> aorta -> its first branch, the coronary artery -> heart muscle -> vein (dark) -> right heart -> lungs | The colour follows the oxygen; the heart feeds itself first, from outside; about a minute round the body on average | F-206, F-207, F-203, F-227 |
| 9 | Squeeze a red cell through | Fold a soft red cell through the narrowest vessel with the analog trigger | Capillaries are 5-10 micrometres, a red cell 7.8: it folds. A bench model only: a capillary flow scene needs its own review | F-227, F-001, F-002 |
| 10 | The glove is the ruler | At every magnification the strip says what your glove would measure in reality | Computed from the one constant M: at 20,000x about one red cell wide | F-143, F-185 (s), F-217 |

Not to build (reason): chest compressions or a defibrillator in the headset (a different emergency; no force feedback;
"no collapse" rule); a personal risk calculator (no chart exists for teenagers, F-232); a tennis-ball "force of the
heart" (F-241).

---

## Part D. The five misconceptions the hands-on design should break

| # | Misconception | The truth (rows) | Mechanics that break it | The trap to avoid |
|---|---|---|---|---|
| 1 | "A greasy pipe": plaque is fat stuck ON the inside, the pipe slowly closes, and that is the heart attack | It grows INSIDE the wall under a whole lining; the wall bulges outward first; the sudden block is a clot on a cracked plaque (F-070, F-085, F-092, F-113) | M-09, M-07 (outside width), M-20, own 1 | a lump drawn on the lining; a channel that narrows from the first year |
| 2 | "Fate or fault": smokers get it, healthy people cannot, heredity decides, whoever gets it did it to himself | Risk is a count in a group; several causes and chance; habits about halve it even with a strong hereditary risk (F-131, F-231, F-232) | the 100-twin model with re-runs; the fixed tokens; TWIN.fbr.1, .3 | one twin with one fate; 0 or 100; a good and a bad twin |
| 3 | "A heart attack = the heart stops", so nothing can be done - or: lie down, take a pill, it will pass | Part of the muscle gets no blood; the heart usually keeps beating; help that comes sooner saves more; call at once (F-113, F-164, F-229, F-137) | M-03 (one territory, still beating), M-13, the call-time replay of A.3 | a pinch that "recovers, so wait"; a clock that starts at the call; any 20-minute rule |
| 4 | "The doctor fixes it": the stent cleans the artery; medicine, food or a drip can wash the vessels | The stent presses the plaque aside in one place; the disease, other plaques and the scar remain; even the fastest rescue saved about half; a plaque can only be slowed, a little shrunk and made safer (F-123, F-181, F-229, F-236) | M-15 end lines, the {SAVED} table, M-09 | 100 %; an artery that looks 15 again after the stent |
| 5 | "You would feel it": a narrowing, high blood pressure or high cholesterol are noticed; it is an old people's disease | Silent for decades; rest flow is normal even with a large narrowing; the first changes are common in the teens; high blood pressure is not felt (F-065, F-077, F-213, F-233, F-239) | the lever that starts at the student's own age, own 4, own 7, own 1 | calling the artery at 15 "healthy"; a narrowing that makes a sound (F-165) |

Cheap evidence for the competition: ask these five as unscored predictions before the headset and again after (the
worksheet is the lesson-designer's file). How common they are among Mongolian grade 8-9 students is not known.

---

## Part E. Defect list (against `docs/lesson/V5-CANDIDATE-MECHANICS.md` and D-056 (4))

1. **blocker (slice C) - one twin, one fate.** M-06 / D-056 C compare two single arteries as the result of habits.
   Evidence: F-097 (no growth number for one person), F-131, F-232. Replacement: A.4 (each twin stands for 100; counts;
   TWIN.pan.2 and TWIN.fig.1 required; 100 figures, not 10).
2. **blocker (slice B) - a per-cent score driven by the student's hand speed.** Evidence: F-229 (four classes by time
   to the balloon; nothing about seconds in the catheter room), F-115, Sensitivity note. Replacement: A.3 (class by the
   time of the call; one result line; bar only during play; stars for skill).
3. **major (slice A) - "pull the heart out of the body".** Evidence: F-198 rule (1), Sensitivity note (no death
   imagery). Replacement: the grab makes a copy; the body's heart stays and beats; HAND.note.1.
4. **major (slice A) - "the muscle pales".** Evidence: F-241 (no source), F-190 round 2 (1). Replacement: overlay and
   motion with the times of A.1; no colour change.
5. **major - M-22 "save grandfather" as a real emergency.** Evidence: Sensitivity note, F-183, teacher-spec 1.3 item 6.
   Replacement: a training case on a model of nobody (RESC.pan.1), inside the "what if".
6. **major - M-10 "the lining works better" at once; "white cells start to stick" after a puff.** Evidence: F-235.
   Replacement: widening / widening less as the immediate effects; sticking only with an animal label or on the age lever.
7. **major - M-12 oxygen picked up and delivered inside the artery ride.** Evidence: F-227, F-207. Replacement: lungs'
   and heart muscle's fine networks, at body scale; the token leaves by itself.
8. **major - M-13 "the clock starts" at the call.** Evidence: F-114, F-230. Replacement: RESC.cap.12.
9. **major - M-18 "the twin's artery responds" to one day.** Evidence: F-088, F-097. Replacement: years on the lever;
   direction only.
10. major - M-08 the finger's push as the cause of the tear. Evidence: F-182, F-237. Replacement: one beat, two caps.
11. major - M-07 a flow meter that falls with the narrowing at rest; an undefined per cent. Evidence: F-065, F-066,
    F-089. Replacement: millimetres, "of the width", rest against effort.
12. major - M-04 coronary flow drawn with the squeeze; a heart that stops with the student. Evidence: F-045, F-164.
    Replacement: surge at the release in the left coronary artery; the model's heart carries on.
13. minor - M-05 "swirl"; a syringe needle through the wall. Evidence: F-052, F-070. Replacement: slow zone that turns
    back; dye from a thin tube in the stream.
14. minor - M-11 "you cannot leave"; an ending decided by skill. Evidence: F-238, F-074. Replacement: "moves less and
    stays"; the supply decides.
15. minor - the verb «хийлэх» for the balloon suggests air; the balloon holds liquid (F-228). The approved rows keep it
    (S4-04.pan.1 explains the balloon as a bag that widens); question for the teacher and the physician at the next
    SCRIPT pass: keep «хийлэх» or say «тэлэх». Teacher guide sentence now: "filled with liquid, not air".
16. minor - M-24 names for veins and great vessels (F-196, F-197); M-23 a leaderboard of outcomes.

---

## Part F. SCRIPT section 46 (written; all PROV)

New ids. HAND.cap.1 to .7, HAND.fbr.1 to .4, HAND.note.1 to .3. RESC.pan.1, .2; RESC.cap.1 to .12; RESC.fbr.1 to .6;
RESC.tmpl.1; RESC.note.1, .2. TWIN.pan.1, .2; TWIN.cap.1, .2; TWIN.fig.1; TWIN.tmpl.1; TWIN.fbr.1 to .3; TWIN.btn.1;
TWIN.note.1 to .3. Placeholders: `{SAVED}` (50, 20, 15 or 10; `{P}` is taken by the prediction template) and `{TW}`.
Every line is at most 28 characters and at most 2 lines, counted by hand. The u02 pack needs the groups `HAND`, `RESC`,
`TWIN` (the main session's edit).
Reused as they are: HAB.card.1, .2, .3 (the three habit tokens), RISK.card.9 and .10 (the fixed tokens), RISK.card.1 to
.10 for M-17 (cards 5 and 7 have three lines), STRIP values «Бодит хурд», «Товчилсон», «Бодит хэмжээ», notes
NOTE.note.33, NOTE.note.12, V.note.19. The approved V6 rows and the call line are longer than 28 characters, so their
words are re-broken into new rows: RESC.fbr.1 (V6-02.fbr.1 + V6-03.cap.1), RESC.fbr.2 / .3 (V6-03.fbr.1), RESC.fbr.5 /
.6 (V7-02.fbr.2, same words), RESC.cap.9 (S4-05.cap.2), RESC.cap.10 (S4-04.cap.2), RESC.cap.11 (S4-04.cap.3).

## Part G. Rows affected, and what the humans must read

FACTS added: F-224 (blocked for seconds: timing), F-225 (territories), F-226 (heart numbers), F-227 (oxygen), F-228
(catheter treatment as experienced), F-229 (time and muscle by MRI), F-230 (bystander: do and do not), F-231 (effect
sizes), F-232 (risk as counts; doctors' charts), F-233 (the young), F-234 (stopping smoking; e-cigarettes), F-235
(minutes, weeks, years), F-236 (shrink, stabilise), F-237 (cap stress), F-238 (white cells stay), F-239 (blood
pressure), F-240 (daily amounts), F-241 (claims nobody read; Unverifiable). Dated clauses: F-052, F-073, F-097, F-115,
F-123. F-138: re-checked 2026-12-12.

Physician: F-224 (the times and the "no colour change"), F-225 (territories), F-228 (steering, liquid, pressures),
F-229 (the four classes as a model), F-230 (what a child is told), F-232 (the wording "coronary event"), HAND.fbr.2,
RESC.tmpl.1. Biology teacher: every line of section 46; «хавчаарай» for the pinch; «зүрхээр өвдөв» for a coronary
event; «аюулд орсон булчин» for the muscle at risk; «насны тохируулгыг татаарай» for the lever.
Not checked: Mongolian figures for any risk number (none was read); which WHO chart region covers Mongolia; what a 103
dispatcher asks first.
