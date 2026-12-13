# Bio review 2026-12-12 - D-060 (T-012): rulings, constants and prompts for the hands beats H5, H6, H7 (and briefly H3, H4, H9)

Reviewer: biomedical-content-expert. Task: T-012 step 1 (bio rulings and SCRIPT section 47 before anything is built).
Read: AGENTS.md, T-012, DECISIONS D-055 to D-060, `docs/lesson/V5-HANDS-ON-STUDY.md` (B.0, B.3, B.7, C.2), my reviews
`bio-2026-12-12-hands-on-mechanics.md` and `bio-2026-12-12-hands-slices-build.md`, FACTS F-062, F-065, F-070 to F-080,
F-084, F-085, F-097, F-099 to F-107, F-183, F-185, F-187, F-190, F-215, F-218, group O (F-224 to F-242), SCRIPT sections
45 and 46, GLOSSARY, and the built values in `src/sim/params.js` (MONOCYTE, AGE_SCHEDULE_U01, REMODEL_LIMIT),
`src/sim/age-u01.js` (sectionU01), `src/sim/closeup-white.js`, `src/sim/params-v31.js` (SECTION_SCALE 3.625, M 145).
New sources read today through the fetch tool (PubMed abstracts and PMC full text in part through NCBI E-utilities; the
tool returns short quotations, not whole texts): rows F-243 to F-246. NOTHING was run and nothing of these beats is
built: every value below is a value to build to, and every Mongolian line is an AI agent's draft (PROV).

Verdict on the beats as proposed in the lesson study: **PASS-WITH-FIXES**. H5, H6 and H7 are each TRUE ONLY AS A
LABELLED MODEL, on the conditions and constants below. No beat is vetoed. Legend: T = true as shown; M = true only as
a labelled model; F = false as written, with the fix.

Order of this file (the builders wait in this order): Part 1 H5, Part 2 H6, Part 3 H7, Part 4 H3 / H4 / H9 (brief),
Part 5 defects to avoid, Part 6 device checks to queue, Part 7 files and rows, Part 8 not known.

---

## Part 1. H5 "be the white cell" (step 3; replaces W4-03)

### 1.1 Ruling: M

The student's hand stands for what the cell does by itself (it crawls, squeezes through, swallows: F-238 (7)). True
on eight conditions; the first is the one the brief asked for in its exact form.

1. **The supply decides the ending; the hand cannot (F-238 (5), F-074).** Exact form: the CELL is the same in both
   rounds (same capacity, same swallowing, same hand-on of cholesterol); only the SUPPLY differs, and it is set by the
   model before the round starts. In round 1 the supply is without limit and faster than the cell's hand-on for every
   possible player, so the cell fills whatever the hand does; in round 2 the whole supply is smaller than the cell's
   capacity, so the cell can never fill whatever the hand does. Both statements are inequalities of table 1.3 and
   must be an audit row. Speed changes only how many seconds the round takes; no second is shown or scored.
2. The cell comes FROM THE BLOOD, is taken only where it has rolled and stopped on the lining AT THE PATCH, and passes
   BETWEEN two lining cells, which close behind it. The lining is whole before, during and after (F-073 M-1, F-158).
3. What it swallows is CHANGED CHOLESTEROL that was carried through the lining cells and gathered INSIDE the wall
   (F-072, F-215), drawn as enlarged clumps under NOTE.note.5 / NOTE.note.14. Never fat from a named food.
4. "Moves less and stays" (F-238 (3)), never "cannot leave", "is trapped for ever", "dies". Label in the strip:
   V.note.4 «Хулганад харсан; хүний артерид зураглаагүй.» standing from the rolling to the end, and from the first
   swallow in turn with the new WCEL.note.1 «Эсийн өсгөвөрт ч харсан.» (the two together are the required
   "seen in cell cultures and in mice"; the brief's one-line form is 31 characters and does not fit a 28 note).
5. No points, counter, bar, star or reward cue for swallowing, for filling or for the plaque (teacher-spec 1.3; 45.5
   ruling 1). The cell's SIZE is the only read-out.
6. End state calm: the cell rests in the wall, others arrive. No "game over", no fail tone, no dimming, no death.
7. The same white cell is never called by another name on screen (no «макрофаг», no «хөөсөн эс»: the lesson's word
   is «цагаан эс», G-006; the extension label S2-04.fbr.1 is not used on route V).
8. Time: «Бодит хурд» while the cell rolls (as built, NOTE.note.15), «Товчилсон» from the take on with
   NOTE.note.17 (days to weeks, F-153).

### 1.2 The cell (the same in round 1 and round 2; copy these)

| Constant | Value | Row / status |
|---|---|---|
| Cells under the hand | exactly 1 | F-185 (c) |
| Fresh diameter | 8 um (as built, `MONOCYTE.diameterUm`) | F-020, F-021 |
| Where it can be taken | only after it has rolled (15 um/s, as built) and stopped at a seam of the PATCH; never on lining outside the patch | F-062, F-073 |
| Take (press at the cell) | the cell flattens a little (0.8, as built) and follows the glove ALONG THE PATCH'S SURFACE only; the hand cannot lift it into the blood or slide it onto lining outside the patch | F-062 |
| Entry (squeeze) | squeeze >= 0.3 raises the passage 0 -> 1 at 1/3 per second (3 s in all, as built); letting go pauses it, it never reverses; only at a seam between two lining cells of the patch (snap to the nearest) | F-073 M-1, F-158 |
| The lining during entry | the two cells part at their junction no wider than the squeezed cell and are closed again within 1 s after it; no gap, tear, mark or changed cell remains; then line WCEL.fbr.1 | F-070, F-238 (1) |
| Where it works | in the inner layer, between the lining's underside and the inner elastic sheet; never through the sheet, never back into the blood in round 1 | F-080, F-212 |
| Droplet | a clump of changed cholesterol; 3.75 um (as built in S2-04; art estimate, no size on screen); pale Lipid Yellow | F-072, F-084(label) |
| Droplets reach the wall | each is carried THROUGH a lining cell of the patch and then gathers below; never through a gap, never on the lining's surface | F-215 |
| Swallow | the cell overlaps a droplet AND squeeze >= 0.5: the swallow starts and finishes by itself | F-073 |
| Swallow seconds by load before it (L = 0..4) | 1.2 / 1.5 / 1.9 / 2.4 / 3.0 (authored; each under the 5 s of UI-67) | authored |
| Load L | whole number 0..5; +1 per swallow; FULL at 5 | authored |
| Diameter by L = 0..5 | 8 / 11 / 14 / 17 / 20 / 23.4 um (23.4 = 3 red-cell widths, as built `foamDiameterUm`); drawn = um x the block's M | F-084 (art estimate), F-075 |
| Look by L | pale yellow droplets visible inside, more with each load; outline stays ruffled; never brown, never burst | F-075, F-094 |
| Mobility by L = 0..5 (top speed towards the hand = value x xr's comfort speed) | 1.0 / 0.8 / 0.6 / 0.4 / 0.25 / 0.1 | F-238 (3); values authored |
| At FULL | 0.1 for 3 s, then the cell rests where it is and leaves the glove; it cannot be taken again | F-238 (3), (4) |
| Hand-on of cholesterol (BOTH rounds, the same) | every 15 s of beat time while L is 1..4 the load falls by 1: one small pale dot leaves the cell and drifts out of the block on the deep side; no words, no cue | F-074, F-243; period authored |
| Assist (a white cell needs no hand to swallow) | if no swallow has started for 3 s and a droplet waits, the nearest droplet drifts to the cell and is swallowed | F-073; authored |
| Calm, pause, a covered put-back | every timer stands; nothing is lost or counted | - |
| Skip | jumps to the end state of the round, with the same lines | - |

### 1.3 The supply (the only thing that differs between the rounds)

| | Round 1 = H5 (the model's four causes on) | Round 2, low supply (H9; which supply applies: table 4.3) |
|---|---|---|
| Strip note naming it | WCEL.note.2 «Загварт их холестерин ирнэ.» | RND2.note.1 «Одоо бага холестерин ирнэ.» |
| Waiting at the start | 3 | 1 |
| Arrival | one every 2.5 s, without limit | one every 5 s; 3 in all (the first included) |
| Most droplets waiting in view | 10 (PERF D.3 keeps 12 with the one being swallowed and the one handed on) | 3 |
| Ending | FULL (L = 5): the cell rests; at least 6 droplets wait (if fewer, the rest arrive within 2 s); 3 more white cells are called | no droplet left and L <= 2: the exit is offered (RND2.cap.3); nothing is called |
| Why no hand can change the ending (audit) | the slowest player is the assist alone: one swallow per 3 + 3 s at most = 1/6 per s, more than the hand-on of 1/15 per s, so L reaches 5 for everyone | the whole supply is 3, under the capacity of 5: L can never reach 5 |
| Expected length (not shown, not scored) | about 25 s with an active hand (one hand-on is seen), at most about 60 s with an idle one | about 20-25 s |

### 1.4 "Calls others": what may be shown

| Item | Value | Row |
|---|---|---|
| When | at FULL, round 1 only (with a supply of table 4.3 that fills: its own number) | F-074 |
| Sign of the call | optional: ONE soft outline ring spreading from the cell, about 1.5 s, the neutral tick. Never a speech mark, a face, an exclamation mark, an alarm tone or a colour flash | authored |
| How many | 3 (as built `followers`) | F-076 (mice) |
| Their route | each appears on the lining AT THE PATCH (from the blood), rolls there only, stops at a seam, passes between two lining cells by itself (the lining closes), settles DOWNWARD to a waiting droplet and takes it (drawn to L = 2) | F-073 M-1 |
| Spacing | one every 3 s | authored |
| Never | a cell rising out of the deeper wall; rolling outside the patch; a cell that divides, bursts or dies on screen; more than the one hand cell under the student's control | F-073, F-080 |
| Strip | V.note.4, NOTE.note.17, WCEL.note.1 in turn | F-062, F-153 |

### 1.5 Feedback is not reward (ruling (f) of the study's B.7, for all three beats)

Allowed on every hand act of a disease step: the thing's own change of shape, ONE haptic tick of fixed strength and
the neutral SND-STATE, identical for the first and the last act. Not allowed: a pitch, strength or brightness that
rises with the count; a halo, sparkle, Mint, «Зөв», a star; a counter or a filling bar of droplets or platelets; a
fanfare at FULL or at the block - and equally no sad or failing sound there. The window of qa's `no-disease-reward`
covers H5, H6 and H7 whole.

### 1.6 What the student is never told or shown in H5

- "You lost", "too slow", "faster", "try harder", a second try offered as a chance to do better (round 2 is offered
  only as a round with a different SUPPLY).
- "The cell cannot get rid of the fat" (it does hand cholesterol on: F-074, F-243); "the cell is greedy / bad / wants".
- "You made the plaque"; any number of droplets swallowed; any praise for swallowing.
- "This fat comes from what the person ate"; a food, a dish, a body. The supply is the model's setting.
- That this happens in the student's own arteries (F-077 tone); that it was filmed in a human artery (V.note.4).
- A white cell dying (it is told once, calmly, in the teacher guide: "later such cells die and their fat becomes the
  soft core", F-080).

### 1.7 Lines of H5, in order (SCRIPT 47.1; all PROV)

WCEL.cap.1 (take) -> WCEL.cap.2 (squeeze through) -> WCEL.fbr.1 (the lining is whole) -> WCEL.cap.3 (swallow) ->
after the 2nd swallow WCEL.fbr.2 (grows, moves more slowly) -> when 6 or more droplets wait, or after the 3rd
swallow, WCEL.fbr.3 (more arrives than it can carry away) -> at FULL WCEL.fbr.4 (full, moves less, stayed) ->
WCEL.fbr.5 with the three arrivals -> WCEL.fbr.6 (NEW TERM «өөхний хуримтлал (товруу)», alone) -> **the end
line, REQUIRED last: WCEL.fbr.7 «Үүнийг гар биш, / ирэх хэмжээ шийдсэн.»** (not the hand: the amount that arrives
decided this). STEPV.exp.3 stays the narration and the worksheet sentence of the step; STEPV.plate.3 on the plate.
Then the covered change to the section at 35 (the yellow streak), as today.

---

## Part 2. H6 "turn time, measure, try to wipe" (step 4; replaces W4-04)

### 2.1 Rulings

| Act | Ruling | Conditions |
|---|---|---|
| Time dial turned by hand, 25 -> 65 | M | Forward only (J.22 ruling 4). The ages are typical ages of a model, never a forecast: NOTE.note.12 and V.note.19 stand at the 45 and the 65 stop (45.5 ruling 4). Growth is uneven (the built jumps at 41 and 59, F-088) |
| Measuring the inner width with a caliper | M (my M-07) | The read-out is the MODEL's value in real millimetres, computed from the snapped points and the one constant M; strip note TIME.note.1. What makes it true to practice: doctors state a narrowing as the narrowest inner width against the width of the healthy part beside it (new row F-244) |
| "At 45 as wide as before, at 65 narrowed" | T for the model, M for people | F-085: the channel kept its size until the plaque filled about 40 % of the area inside the elastic sheet (a trend across hearts, left main artery, autopsy). The model is built exactly so (`REMODEL_LIMIT` 0.4; burden 0.40 at 45) |
| Wipe test | T (my M-09) | Nothing comes off, because the plaque is inside the wall under a whole lining (F-070, F-071, F-236). The finger never scrapes. The hopeful half comes in the same beat |
| A flow meter, a per cent, the word «эрүүл», a "danger" read-out | F | Flow at rest does not fall with the narrowing (F-065); a per cent without "of the width" is misread (F-066, F-089); the artery at 15 or 25 is not called healthy (F-077); narrowing does not measure danger (F-092) |

### 2.2 The time dial

| Constant | Value | Row / status |
|---|---|---|
| Name on screen | «тохируулга» (G-139; never «дугуй», «дамар») | G-139 |
| Range | 25 -> 65, forward only; a backward turn does nothing and is not answered with a "wrong" cue | F-183, J.22 |
| Gear | one whole turn = 10 years; four turns in all | authored |
| Top rate | the age follows the hand at no more than 5 years per second (a faster turn is not followed faster; nothing rewards speed) | authored |
| Required stops | 45 and 65: the age holds there until the measurement of that stop is made (or skipped) | F-085, F-187 |
| Growth between the marks | the built schedule: burden at the throat 0.20 / 0.30 / 0.40 / 0.78 / 0.9625 at 25 / 35 / 45 / 55 / 65, jumps at 41 and 59, cap forming 40-45 | F-085, F-088, F-183 (as built, `AGE_SCHEDULE_U01`) |
| Strip clock | the rule of the twin strip (build review 2.5): «Хурдасгасан» only while the hand turns and the age runs; «Зогссон» whenever the picture stands; after a stop «Секундэд {Y} жил» if the rounded value is within 5 % of the computed one, else «Секундэд {MO} сар» | F-153, F-154 |
| Strip notes at the 45 and 65 stops | NOTE.note.12, V.note.19 (both required), TIME.note.1, NOTE.note.7 while the channel is drawn empty | F-159, F-097 |

### 2.3 The caliper and the values (true millimetres of the model; lumen 3.0 mm; M 145 as built)

Stations: A = the healthy part upstream of the plaque (at least 0.5 mm from its shoulder); B = the throat (40 % of
the plaque's length from its upstream shoulder, as built `throatShare`). Each jaw snaps to the nearest point of the
LINING SURFACE on a line across the artery at the station (generous window; no precision asked).

| Age | Burden at B | Inner width at B (mm) | Shown | Inner width at A | Width inside the elastic sheet at B (mm) | Drawn inner width at B, M 145 |
|---|---|---|---|---|---|---|
| 25 | 0.20 | 3.00 | «3,0» | 3.0 | 3.35 | 43.5 cm |
| 35 | 0.30 | 3.00 | «3,0» | 3.0 | 3.59 | 43.5 cm |
| 45 | 0.40 | 3.00 | «3,0» | 3.0 | 3.87 | 43.5 cm |
| 55 | 0.78 | 1.82 | «1,8» | 3.0 | 3.87 | 26.3 cm |
| 65 | 0.9625 | 0.75 | «0,8» | 3.0 | 3.87 | 10.9 cm |

(Recomputed by hand from `sectionU01`: up to a burden of 0.4 the lumen share is 1 and the elastic-sheet share is
1 / (1 - b); beyond it the lumen share is (1 - b) / 0.6; widths are 3.0 mm x the square root of the share.)

| Constant | Value | Row / status |
|---|---|---|
| Read-out | TIME.tmpl.1 «Дотор өргөн: {W} мм»; W = distance of the two snapped points in model metres x 1000 / M, ONE decimal, decimal comma, rounded half up (add 1e-6 before rounding so that 0.75 shows «0,8»); computed, never typed | F-185 (s), F-244 |
| Audit | W at B = 3.0 at 25, 35 and 45 (within 2 %), 0.75 at 65 (within 5 %); W at A = 3.0 at every age | F-085 |
| The "before" | must be a NUMBER THE STUDENT HAS SEEN on the caliper: either the student's own first measurement at 25 (recommended: it also teaches the tool on the easy case) or station A measured at 45. A sentence alone ("as before") is not enough | F-244 |
| Measurements the beat needs | at B at 45 and at B at 65 (plus the "before"); more are free and change nothing | - |
| Outside width (optional, the best proof of F-085) | TIME.tmpl.2 «Гадна өргөн: {W} мм», jaws on the OUTER contour of the wall, computed from the drawn contour; expected: at 45 about 0.9 mm more at B than at A (the model's rule above), unchanged from 45 to 65 | F-085 |
| The caliper itself | touches, never dents, presses or marks the wall | F-070 |
| May be said from the numbers | "the same as before" at 45 (TIME.fbr.1); "narrowed" at 65 (TIME.fbr.3); optional and only with the section in view: "about a quarter of the WIDTH is left" (TIME.fbr.4; 0.75 / 3.0) | F-085, F-187, F-066 |
| May NOT be read off or said | a per cent; "three quarters closed" (heard as the opening's area: a quarter of the width leaves about 1/16 of the area - teacher guide only); less blood at rest; "blocked"; "dangerous from x mm"; «эрүүл» for 25; anyone's own artery | F-065, F-066, F-089, F-092, F-077 |

### 2.4 The wipe test

| Constant | Value | Row / status |
|---|---|---|
| When | at 65, after the second measurement, before the "what if" | - |
| Act | a drag of the glove's fingertip along the lining over the plaque; any direction; counted when it has covered about half of the plaque's length (authored); the assist ray does the same | - |
| What happens | nothing: the fingertip rides on the smooth surface; no dent, scratch, smear, flake or particle; the lining stays whole; no platelet or cell reacts; a caliper left in place still reads the same | F-070, F-071, F-236 (1) |
| Never | a tool that scrapes or opens the lining (a scraped lining would truly make platelets stick: F-101, another lesson); plaque drawn ON the lining; a "cleaning" animation, even a failed one that leaves a cleaner patch | F-236 |
| Channel | drawn empty, NOTE.note.7 standing | F-011 |
| Honest wording (required, in this order) | TIME.fbr.5 «Арилсангүй. Товруу нь / бүтэн дотор давхрааны доор.» then TIME.fbr.6 «Арчиж ч, угааж ч арилахгүй. / Харин удаашруулж болно.»; optional third TIME.fbr.7 (with treatment a little smaller and sturdier) | F-236 (2), F-134 |
| Never said | "it can never change"; "medicine dissolves it"; "food or a drip cleans the vessels"; a drug name | F-236 |

### 2.5 Lines of H6, in order (SCRIPT 47.2; all PROV)

TIME.cap.1 (turn the dial: one turn = 10 years) -> [the "before": TIME.cap.2 at 25 with TIME.tmpl.1] -> 45 stop:
TIME.cap.2, TIME.tmpl.1, then TIME.fbr.1 (the inner width is unchanged; the wall has bulged outward), then
TIME.fbr.2 (NEW TERM «бүрхүүл», alone; it must be shown before the "what if" names the cap) -> 65 stop: TIME.cap.2,
TIME.tmpl.1, then TIME.fbr.3 (narrowed; a narrowing is not a blockage), optional TIME.fbr.4 -> TIME.cap.3 (wipe) ->
TIME.fbr.5 -> TIME.fbr.6 (-> TIME.fbr.7) -> **the term: TIME.pan.1 «Артерийн судасны хатуурал / (атеросклероз)»
(NEW TERM, alone) followed by TIME.pan.2 «Ханан дотор товруу үүсч, / олон жил томордог өвчин.»; the two together
stand at least 8 s** (the words of KEY.ath.1, re-broken for 28). Never "the artery turns hard" (F-223, F-080).
STEPV.exp.4a / .4b stay the narration and the worksheet sentences; STEPV.plate.4 on the plate.

---

## Part 3. H7 "be the platelets", the callback on the heart copy, the embolus (step 5, inside the "what if")

### 3.1 Rulings

| Item | Ruling | Why, and the condition |
|---|---|---|
| Placing platelets by hand | M | In the body nothing places a platelet: the flow carries platelets past everywhere, and they are caught where the wound is, within thousandths of a second (F-101). The hand stands for the flow. Condition: strip note PLAT.note.1 «Биед ялтсыг урсгал авчирна.» while platelets are on the tray or the glove |
| Where they hold | T | ONLY on the exposed surface: the opened core and the torn rim of the cap (F-101 ruling B-1; the sim's one tear patch). On whole lining, on the unbroken cap and in mid-stream a released platelet does not hold: it is carried on by the flow. That refusal is itself true and worth one line (PLAT.fbr.1) |
| "Three" | M | An authored number with no meaning; strip note PLAT.note.2 «Гурав гэдэг нь жишээ тоо.» |
| The plug then grows by itself and closes the channel | T as a sequence, M in time | Caught platelets change shape, cling and call more (F-101); the first mass is pale (F-107); threads form over it and hold red cells; the clot reddens and grows up- and downstream until the channel is shut (F-106, F-107). The growth must NOT need the hand and must not depend on how fast the three were placed. Time: the clot clock of the V4 holds (replay factor computed, F-154; "about a quarter of an hour in a laboratory model", F-103) |
| The crack | not the hand's | Announced, far, side-on, on the big model (RC-15); «Загвар» with NOTE.note.19; a pressure of the hand, a push or a squeeze never causes it (F-237). A near copy, if one is used for placing, shows the crack already open, as a still |
| The callback on the heart copy | M | The copy shows what slice A showed, with the same real times (F-224), now caused by the model's clot. It is a comparison of two PICTURES, never of two deeds |
| The embolus after a closed channel | F as a continuous shot | Nothing flows past a clot that fills the channel, so no piece can be carried on (F-190 round 2 (2)). Fix: 3.4 |

### 3.2 Platelets by hand (copy these)

| Constant | Value | Row / status |
|---|---|---|
| Frame | NOTE.note.33 standing through the whole beat; entry by the existing "what if" page (S3-01.btn.1) and the announced tear; STEPV.plate.5 | Simplification 44, RC-15 |
| On the tray | 5 resting platelets: smooth discs, at the model's enlargement (NOTE.note.30 in the strip's turns); a taken one is replaced | F-017, F-020, F-185 |
| Never called | a cell (Ruling P): the first-use line is PLAT.cap.1 «Ялтас (тромбоцит): / эсийн маш жижиг хэсэг.» | F-158, G-007 |
| Needed | 3 placed (authored) | - |
| Holds on | the tear patch only (opened core + torn rim), the ONE patch shared by sim and art; a release anywhere inside it or within one platelet width of its outline snaps onto it | F-101 B-1 (audit `capture-on-patch`) |
| A release anywhere else | the platelet does not hold; it is carried downstream and ends inside the piece (nothing is drawn beyond an end face); no "wrong" cue; PLAT.fbr.1 once | F-101, F-185 (s) (8) |
| A placed platelet | within 0.5 s it is spiked and clings (the activated shape of S3-03); ONE neutral tick; no word of praise | F-101 |
| The hand never | pushes a platelet into the core, widens the crack, rubs the lining, or holds a platelet against whole lining until it sticks | F-099, F-101 |
| After the third (t = 0), by itself | 0-1 s the three cling; 1-6 s passing platelets are caught ON them: a pale mass covers the patch (no red yet); 4-9 s fine threads over the mass (drawn, not named; NOTE.note.6 with its computed factor); 7-14 s red cells are held, the clot reddens and grows upstream and downstream; at 14 s the channel is shut and the flow stands (q = 0). Seconds authored; Calm holds them | F-101, F-106, F-107 |
| The flow while it grows | still passes until 14 s; faster through the remaining gap; no whirl | F-064, F-186 |
| Strip clock | as the V4 clot holds: the replay value «{R}× хурдан» computed from the played length (never typed) with NOTE.note.26 / NOTE.note.21 in turn; «Зогссон» once the flow stands | F-103, F-154 |
| Lines | PLAT.fbr.2 (they call the others and clump) after the third; PLAT.fbr.3 (it now grows by itself) during the growth; PLAT.fbr.4 at the shut (NEW TERM «цусны бүлэн (тромб)», alone); PLAT.fbr.5 (the body's way of sealing a wound has blocked the artery here); STEPV.note.5 in the strip from the shut | F-100, F-107, F-113 |
| No reward | 1.5 applies: the same tick for each platelet; nothing at the shut | 45.5 ruling 1 |

### 3.3 The callback on the heart copy

| Constant | Value | Row / status |
|---|---|---|
| When | after PLAT.fbr.5, with the section still in view far | - |
| The copy on the tray | its artery is SHUT at the model's block (the LAD beyond the first diagonal) and the slice A sim runs from that moment with its own times: supply overlay and legend (ROOM.call.1, .2) within 1 s over the muscle beyond the block; the fed area's contraction falling from 10 s to 30 s to 0.1; felt beat down to 0.67 at the floor; rate 70, regular; heard beat unchanged; colour unchanged; ECG hidden; «Бодит хурд» | F-224, F-184, F-189 |
| A press on the copy's artery | changes nothing; it is answered once by PLAT.fbr.7 «Харин энэ бөглөрөл гараар / нээгдэхгүй.»; no "wrong" cue; the copy does not reopen in H7 (it reopens in H8 after the stent, with the area still weak: F-195) | F-104, F-123 |
| The body's own heart | at L0 nothing of this; at L1 / L2 state (c) under the existing rules (legend, NOTE.note.33 at least every other turn, V.note.12, V.note.14 if the trace is in view) | D-040, ART_BIBLE V.9.7 |
| How the callback is phrased | PLAT.cap.3 «Зүрхний загвараа хараарай.» -> PLAT.fbr.6 «Чиний хавчсан үеийнх шиг: / цус хүрэлцэхгүй.» (LIKE when you pinched: the same picture; on a route without H1 use HAND.cap.6 line 1 instead) -> PLAT.fbr.7 -> PLAT.fbr.8 «Бөглөрөл удвал цаадах / булчин үхжиж эхэлнэ.» (if the blockage lasts, the muscle beyond begins to die: no minutes) -> PLAT.fbr.9 (NEW TERM «зүрхний шигдээс (инфаркт)», alone) -> PLAT.fbr.10 (the heart usually keeps beating; «ихэвчлэн» required) | F-113, F-114, F-164 |
| When PLAT.fbr.8 may appear | from the overlay on (it is conditional, so true at any moment); recommended once the weakening is seen (`motion-fell`, about 20 s). HAND.fbr.5 / HAND.fbr.1 may be reused by state | F-224 |
| Strip | V.note.16 enters as the first turn after PLAT.fbr.9 and stands at least 4 s before the beat can complete (45.5 ruling 2); NOTE.note.33; HAND.note.1 while the copy is held | F-113, F-167 |
| Never said or implied | "you gave the heart a heart attack"; "your platelets did this"; "you blocked it" - the subject of every sentence is the clot, the blockage or the body's repair, never the student; a number of minutes; "the heart stops"; "wait and see" (the next beat is the call) | Sensitivity note, F-164, F-137 |

### 3.4 The embolus moment (8 s)

| Constant | Value | Row / status |
|---|---|---|
| Place in the order | after PLAT.fbr.10 (clot, then heart attack, then embolus); never as the cause of the heart attack | F-190 (D-053) |
| Picture | an EARLIER moment, reached by a covered change or shown as an inset, time value «Загвар»: a clot that does NOT fill the channel, blood passing it, ONE piece leaving its downstream face and carried out through the far end of the piece in about 3 s. The W6-02 drawing may be reused | F-190 round 2 (2), round 5 |
| Never | a piece leaving the shut channel; the full clot seen shrinking; the piece lodging in a drawn side branch; spots on the heart copy while it shows the blocked state; a second alarm | F-190 |
| If the receiving vessels are drawn | inset only, with NOTE.note.34 | F-190 |
| Lines | PLAT.fbr.11 «Бүлэнгийн хэлтэрхий зүрхний / нарийн судсыг бөглөж болно.» then PLAT.fbr.12 «Үүнийг эмбол гэнэ.» (NEW TERM, alone); KEY.emb.1 stays the worksheet and narration sentence. Alternative: the teacher's oral step by preset | F-190, G-084 |

### 3.5 Lines of H7, in order (SCRIPT 47.3; all PROV)

[existing "what if" entry and the announced tear; V5-91.pan.1 «Бүрхүүл ирмэгээрээ хагарлаа.» fits 28 and is reused]
-> PLAT.cap.1 (NEW TERM platelet, alone) -> PLAT.cap.2 (place three on the crack) -> PLAT.fbr.1 (only if one was
released on whole lining) -> PLAT.fbr.2 -> PLAT.fbr.3 -> PLAT.fbr.4 (NEW TERM clot) -> PLAT.fbr.5 -> PLAT.cap.3 ->
PLAT.fbr.6 -> PLAT.fbr.7 -> PLAT.fbr.8 -> PLAT.fbr.9 (NEW TERM heart attack) -> PLAT.fbr.10 -> PLAT.fbr.11 ->
PLAT.fbr.12 (NEW TERM embolus). Four new terms, each alone on its prompt, as on route V4 (three are the teacher's
key terms). The call line follows in H8 (RESC.cap.12) or, on a route without H8, RESC.fbr.5 / .6 directly.

---

## Part 4. Brief rulings on H3, H4, H9 (they come next; prompts in SCRIPT 47.4)

### 4.1 H3 - the effort test as step 1's act (N-43): M

True in direction: an artery whose lining works well widens a little when more blood flows; with risk factors it
widens less (F-233 arm artery of children and adults; F-235 smooth coronary segments on exercise; new row F-245:
coronary arteries and the number of risk factors). It is the measurable meaning of "the lining works less well".

| Constant | Value | Row / status |
|---|---|---|
| Effort | ONE fixed state, the built `stairs` rate; squeeze >= 0.5 switches it on, release eases it back | F-188 |
| Artery without the four tokens | inner width +0.10 of its resting value (0.10-0.14) while the flow is up, drawn TRUE (about 4 cm on the 43.5 cm channel); a thin ghost outline of the resting width may stand if the change cannot be seen; never exaggerated | F-233, F-235 |
| Artery with the four tokens | +0.03 (0-0.05); never narrower than at rest | F-245, F-235 |
| The four tokens | RISK.card.1, .3, .5 (always with its gloss), .4 = STEPV.exp.1's list; put on the board by the MODEL, never by the student's hand | F-218 |
| The contrast | "without / with these factors" on the same artery; never "healthy place / diseased place", never the student's own arteries | F-245 |
| Lining at the branch patch | rounder, not lined up, whole - in BOTH runs (flow shapes the cells, F-035; the tokens do not change their shape) | F-035, F-070 |
| Labels | «Товчилсон» (the real widening follows within about a minute), EFRT.note.1, TWIN.fig.1 | F-097(label) |
| Never | a colour change; pain; an artery that narrows on effort at this step; "effort is dangerous"; a plaque changing during the test | F-235 |

### 4.2 H4 - the release test for step 2: M

| Constant | Value | Row / status |
|---|---|---|
| The hand's act | releases one puff of 10 dots INTO THE BLOOD beside the lining; the hand never touches the lining with a particle | F-215 |
| Two places | beside the patch (long, lined-up lining cells) and at the patch | F-052, F-035 |
| What every dot does | most are carried on by the flow; a dot that crosses is carried THROUGH one lining cell (in at the top, out at the underside; the cell stays whole) | F-215, F-217 |
| Authored counts per 10 | beside the patch: 2 cross, 1 leaves the wall again, 1 stays; at the patch: 5 cross, 1 leaves again, 4 stay | direction F-072, F-246; sizes authored |
| Labels | NOTE.note.5, NOTE.note.14, RELS.note.1, TWIN.fig.1; then the dial 15 -> 25 as built (they gather) | F-071, F-153 |
| Never | a particle pushed in by the hand, lying on the lining, passing between cells or through a hole; "nothing enters elsewhere"; a ratio on screen | F-070, F-215 |

### 4.3 H9 - round 2: the tokens come off, the white-cell job again: M

The wording that avoids "healthy habits cure a plaque" rests on four rules. (1) Round 2 is the model run AGAIN FROM
THE START with fewer factors (RND2.note.2); the section of round 1 at 65 stays beside it, unchanged - nothing is seen
healing. (2) A token that comes off is a factor "reduced": changed, treated or kept under control by people, families
and doctors (three of the four are treated by doctors); never the student's own life. (3) Never none: age and heredity
are locked, droplets still arrive, and the round-2 section at 65 still carries a deposit (RND2.fbr.3). (4) Once, in
words: a habit does not remove a plaque that has formed; it slows it (RND2.fbr.4; F-236).

| Tokens removed (of the 4) | Supply of the white-cell round | Ending | Cells called | g for the section (effective age = 15 + g x (age - 15)) | Inner width at "65" (authored, under TWIN.fig.1) |
|---|---|---|---|---|---|
| 0 | table 1.3, round 1 | fills | 3 | 1.0 | 0.75 mm |
| 1 | 3 waiting, one every 3.5 s, no limit | fills (later) | 2 | 0.925 | about 1.1 mm |
| 2 | 2 waiting, one every 5 s, no limit | fills (later still) | 1 | 0.85 | about 1.7 mm |
| 3 | table 1.3, low: 3 in all, one every 5 s | keeps up; may leave | 0 | 0.775 | about 2.0 mm |
| 4 | 2 in all, one every 6 s | keeps up; may leave | 0 | 0.7 | about 2.5 mm |

- The same two inequalities hold in every row (no limit and at least one swallow per 6 s against 1 per 15 s = fills;
  a total under 5 = cannot fill). The g values continue the twin model's (1.0 to 0.7); the widths follow from the
  built schedule and are illustration sizes: the caliper may show them only with TWIN.fig.1 under the two sections.
- "May leave" (RND2.cap.3): offered when no droplet is left and the load is 2 or less; the cell is carried out of
  the block at its edge or deep side; no line says where it goes; V.note.4 stands (seen in mice, F-238).
- Praise is allowed at the END of round 2 for the choice (a learning moment: SND-V4-NOTED, Mint), never during the
  swallowing and never as "you beat round 1".
- The two groups of 100: only a whole published contrast may be shown as counts (F-232). The twin lab's 11 / 9 / 7 /
  5 belong to its three habit chips, not to these four tokens; a count for the four tokens needs contrast (A) of
  F-232 with its own rows, which are not written in this pass. Until then H9 shows no group count of its own.

---

## Part 5. Defects to avoid (pre-build; each is a way one of these beats becomes false)

1. **blocker (H5, sim) - an ending the hand can change.** Any round-1 run that does not fill, or any low-supply run
   that fills. Evidence: F-238 (5). Fix: the two inequalities of 1.3 as audit rows, run with an idle and a fastest
   scripted hand.
2. **blocker (H5, H7, lesson / sound / xr) - a count, bar, rising tone or praise for droplets or platelets**, or a
   fail tone at FULL. Evidence: teacher-spec 1.3, 45.5 ruling 1. Fix: 1.5.
3. **blocker (H7, sim / art) - a platelet that holds on whole lining**, or a plug whose growth waits for the hand.
   Evidence: F-101 B-1. Fix: 3.2; audit `capture-on-patch` extended to hand-placed platelets.
4. **blocker (H7, xr / lesson) - the tear caused by or played in the hand**; any line with the student as the
   subject of the blockage. Evidence: RC-15, F-237, Sensitivity note. Fix: 3.1, 3.3.
5. major (H5, art / sim) - the lining left open, marked or torn after the passage; a droplet entering through a gap
   or lying on the lining; a follower rising from the deep wall or rolling outside the patch. Evidence: F-070, F-215,
   F-073 M-1. Fix: 1.2, 1.4.
6. major (H5, lesson) - "cannot leave", "trapped", "the cell died", "you lost", "faster"; round 2 offered as a chance
   to play better. Evidence: F-238 (3), (4). Fix: 1.6; WCEL.fbr.7 last.
7. major (H6, xr / lesson) - a typed caliper value; a per cent; a flow meter; "as before" without a number the
   student saw; «эрүүл», «люмен», «суваг». Evidence: F-244, F-065, F-066, F-077. Fix: 2.3.
8. major (H6, art) - the channel narrowing before 45, the outer contour not bulging between 25 and 45, plaque drawn
   on the lining, a wipe that leaves any mark or a cleaner patch. Evidence: F-085, F-236. Fix: 2.2 to 2.4.
9. major (H6, lesson) - the wipe without its hopeful half (TIME.fbr.6), or with "it never changes" / "medicine
   dissolves it". Evidence: F-236 (2).
10. major (H7, art / xr) - the blocked state on the body's heart at L0; the overlay on the copy without its legend;
    a copy that can be opened by a press; a muscle colour change. Evidence: F-224 build clause, ART_BIBLE V.9.7.
11. major (H7, art / lesson) - an embolus leaving a shut channel, lodging in a drawn branch, or told before the
    heart-attack line. Evidence: F-190. Fix: 3.4.
12. major (H7, lesson) - the heart-attack line as an instant fact ("the muscle dies") or with minutes; a heart that
    stops; V.note.16 missing. Evidence: F-114, F-164, 45.5 ruling 2. Fix: PLAT.fbr.8 to .10.
13. minor (all) - more than one new term on a prompt; a platelet called «эс»; the droplets called a food fat; the
    dial called «дугуй»; the time value «Бодит хурд» over a shortened act.
14. minor (H9) - a round-2 artery without any deposit; tokens the student puts ON; a group count for the four
    tokens. Fix: 4.3.

## Part 6. Device checks to queue (ids for the main session to assign after DC-096; an adult first)

| Check | Beat | Question |
|---|---|---|
| a | H5 | Can the falling mobility (1.0 -> 0.1) be FELT as "the cell follows less", or does it read as lag of the headset? If it reads as lag, the cell needs a visible effort cue (shape drag), not a faster follow |
| b | H5 | Is the passage between two lining cells readable at the block's distance (the lining visibly whole afterwards)? Is working at the tray block comfortable for 60-90 s (near work, UI-70 envelope)? |
| c | H5 | Do 3 to 10 waiting droplets and three arriving cells stay inside RC-05 / RC-06 (nothing fast near the eyes)? |
| d | H6 | Are the caliper's digits legible (DC-UI-01 rule) and is 0.75 mm against 3.0 mm (10.9 against 43.5 cm) seen at a glance? Is the outward bulge between 25 and 45 noticed without being told? |
| e | H6 | Four turns of the dial with one hand: comfortable for a seated child, no large arm circles (the 30 x 30 x 25 cm box)? |
| f | H6 | Does the wipe on a far or a tray section feel like touching the surface (tick) without suggesting that something should come off? |
| g | H7 | Is the platelet's refusal on whole lining understood as "it does not stick here" and not as a missed grab? |
| h | H7 | With the copy on the tray and the section far: is the callback seen (overlay with legend within 1 s, weakening at about 20 s), and is the 0.67 haptic beat felt? (shares DC-092 to DC-096 of slice A) |
| i | H7 | Is the tear at its distance calm for a 13-15-year-old with platelets in the hand (Scene 3 skip path still works by preset)? |

## Part 7. Files and rows changed

- `docs/reviews/bio-2026-12-12-hands-phase2.md` (this file).
- `docs/content/FACTS.md`: new rows F-243 (cholesterol handed on), F-244 (how a narrowing is stated; the model's
  widths), F-245 (risk factors and coronary widening), F-246 (retention at plaque-prone places), F-247 (derived:
  the constants of H5 to H7); dated D-060 pointers in F-101 and F-238; the stray blank line before F-242 removed;
  row count 247 (Confirmed 210, Disputed 8, Unverifiable 29).
- `docs/content/SCRIPT.md`: section 47 (69 rows, all PROV; groups WCEL 13, TIME 16, PLAT 18, EFRT 5, RELS 6, RND2 11;
  placeholder `{W}`). No existing row changed.
- `docs/content/GLOSSARY.md`: G-212 «хэмжигч» (provisional), G-213 «судасны дотор өргөн» (descriptive); counts; usage
  notes for G-139, G-066, G-007.
- Not mine, for their owners: DEVICE_CHECKS (Part 6), ART_BIBLE V.16 (1.2, 1.4, 2.3, 2.4, 3.2, 3.4), UI_RULES if the
  near block of wall is allowed on the tray, NARRATION (a block for section 47), audits (Part 5 items 1, 3, 7), the
  placeholder table at the top of SCRIPT if the generator needs `{W}` declared there (the main session's tool).
- Teacher guide (text for lesson-designer; English source): "In step 3 your hand played a white cell. It filled
  because more cholesterol arrived than one cell can pass on - not because anyone was slow. White cells do pass
  cholesterol on; later, cells that stay die and their fat becomes the soft core. In step 4 you measured what doctors
  measure: the narrowest inner width against the healthy part beside it. A quarter of the width leaves about a
  sixteenth of the opening. Nothing wipes or rinses a plaque off: it is inside the wall, under the lining; it can be
  slowed, shrunk a little and made safer. In step 5 your hand stood for the flow that brings platelets; in the body
  nobody places them. Three is not a real number: thousands gather. The clot is the body's way of sealing a wound,
  in the wrong place."

## Part 8. Not known after this review

- Every number marked authored (the capacity 5, the 15 s hand-on, the arrival times, the mobility steps, the 14 s of
  the clot, the counts of 4.2, the g values) is a design value: none is measured, and none may be said or shown.
- How fast a white cell in a human plaque hands cholesterol on; whether filled white cells "move less" in a living
  human artery (cultures and mice only: the labels say so).
- Vita 1990: the number of patients and the sentence that the arteries looked smooth were not in the quotations the
  tool returned; Schwenke and Carew 1989: the abstract is cut at 400 words. Both should be read in full before a
  release that shows H3 or H4.
- Whether a 10 % widening (H3) can be seen in the headset; whether 13-15-year-olds read «дотор өргөн» as intended.
- Every Mongolian row of section 47 is unread by a human; the biology teacher's and the physician's reads are listed
  in SCRIPT 47.7.
