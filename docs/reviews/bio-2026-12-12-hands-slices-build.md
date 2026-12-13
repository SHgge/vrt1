# Bio review 2026-12-12 - T-011 slices as built: URGENT ruling R-1 on chance in the twin experiment; review of slices A, B, C and the art kit

Reviewer: biomedical-content-expert. Branch dev at 42a502a. Task from the coordinator under D-056's delegation (the
owner is away; nothing is released): (1) one urgent ruling, (2) a review of what was built behind `hands=1`.
This agent has no shell: nothing was run; the evidence is the frames under `docs/research/evidence/T-011/` and the
files' own text. No human has read any of this; every Mongolian line is an AI agent's draft (PROV) and needs the
biology teacher's read (D-025 item 6).

STATUS OF THIS FILE: complete. Part 1 (ruling R-1, saved first and adopted as D-059) is binding. Part 2 holds the
verdicts, 18 ranked defects (2 blockers, 6 majors, 10 minors), the rulings on every builder question, the label
strip of the twin lab, and the rows written for them.

Overall: **PASS-WITH-FIXES** for the three slices as a set, on two conditions that are vetoes until met: R-1 in the
sim (defect 1, in work) and no replay of the rescue without its premise in words (defect 2).

---

## Part 1. URGENT RULING R-1 - chance in the twin experiment

### 1.1 The ruling

**Form (a): the count is FIXED, only the people are redrawn.**

> RULE R-1. A twin with h healthy-habit chips shows k(h) = **11 / 9 / 7 / 5** marked figures of its 100 for
> h = 0 / 1 / 2 / 3 - the SAME on every run, for either twin, for every seed. Each run redraws only WHICH k(h) of the
> 100 figures are marked (independently for the two twins). No number a student sees is random.

The binomial draw of my review `bio-2026-12-12-hands-on-mechanics.md`, part A.4, row "Count per run"
(k = Binomial(100, p)), adopted as D-058 (3), is WITHDRAWN. The error was mine: I asked for "a few more or fewer" to
show chance and did not compute how far two draws of 100 overlap. The builder's measurement shows that the chance in
one draw is as large as the effect the lesson is about. Form (b) (tally) and form (c) (larger group) are not approved
for this lesson (1.2).

Verdict on slice C as built at 42a502a, for this point alone: **FAIL (blocker B-1)** until R-1 is in the sim. The
rest of slice C is reviewed in Part 2.

### 1.2 Why

**What is true.** The source gives a RATE measured in thousands of people: a standardized 10-year incidence of
coronary events of 10.7 % against 5.1 % (F-232 (B)). "About 11 of 100 against about 5 of 100" is that rate said in
people; it is what the study supports, and it is the standard way to show a risk (marked figures in a group of 100
raise the accuracy of people with low and with high numeracy: F-242). A binomial draw of one group of 100 adds a layer
of sampling noise that the source says nothing about - and then shows numbers the source never reported. With the
draw, the published pair (11 and 5) is on screen in roughly 2 runs of 100 (reviewer's arithmetic, not measured), so
the strip note TWIN.note.2 "the number comes from a study in the USA" is false in almost every run.

**What it teaches.** One run is what a student sees (one or two runs in the lesson). Measured by the builder over
20,000 seeds, and my own estimate for more runs (normal approximation with continuity correction; it gives 8.9 / 21.2
/ 38.8 % for one run against the measured 8.8 / 21.4 / 38.8 %, so it can be trusted to about a point; the multi-run
values are NOT measured):

| Habits compared | Expected counts | ONE run: the twin with MORE habits shows the same or a higher count | Tally over 3 runs | 5 runs | 10 runs | 20 runs |
|---|---|---|---|---|---|---|
| 0 against 3 (the published contrast) | 10.7 / 5.1 | 8.8 % (measured) | about 0.7 % | under 0.1 % | - | - |
| 0 against 2 | 10.7 / 7 | 21.4 % (measured) | about 6 % | about 2 % | about 0.2 % | - |
| 0 against 1 | 10.7 / 9 | 38.8 % (measured) | about 26 % | about 20 % | about 11 % | about 4 % |
| 1 against 2 | 9 / 7 | about 35 % | about 20 % | about 13 % | about 5 % | about 1 % |
| 2 against 3 | 7 / 5.1 | about 34 % | about 19 % | about 12 % | about 4 % | under 1 % |

- In a class of 30 that all run the published contrast once, two or three students see "healthy habits: no fewer, or
  more". The lesson's own next prompt (TWIN.btn.1, "change one habit and try again") is the worst case: one habit
  apart, one run in three is tied or reversed.
- The evidence frames show it. All three captured results have the larger deposit on the left twin (fewer habits) and
  the counts 7 against **8** (`twin/xr-t3-result.jpg`), 7 against **7** (`twin/xr-t5-rerun.jpg`) and 7 against 6
  (`twin/desktop-seat-result.jpg`). None shows the study's 11 against 5. In the first two the count CONTRADICTS the
  artery drawn directly under it (smaller deposit, more or as many people ill).
- A single reversed run teaches the opposite of the lesson's fifth outcome (prevention), and no later line can take
  it back: a 14-year-old believes the run he made with his own hands (people of every age over-read one small sample:
  the "law of small numbers", teacher-guide pointer only, not read for this review).
- Form (b) cannot repair it inside this lesson. A tally needs 3 runs for the published contrast and about 20 runs for
  a one-habit change before a wrong direction becomes rare; one run costs a deliberate pull of at least 2.5 s plus the
  cover and the reading (about 10-15 s, an estimate), and the whole lesson is 12-15 minutes. The first run - the one
  that is believed - would still be reversed as often as today.
- Form (c) fails the same way. With 1,000 figures per twin the published contrast is safe, but one habit apart is
  still tied or reversed in about 4 to 11 runs of 100 (same arithmetic), and 1,000 figures per twin cannot be read as
  people at 1.30 m (a figure would be about 0.3 degrees, 4-5 pixels at the headset's 15.2 px per degree).
- Form (a) keeps everything that was true in the idea: who falls ill is redrawn on every run (chance: "risk, not
  fate", F-131), the count is the study's, and two twins with the same chips show the SAME count with OTHER people -
  which is the cleanest picture of chance the slice can give (under the draw they showed two different counts, a
  difference that means nothing).

**One caution from the literature, which the rule carries (F-242).** In an online experiment with adults, a risk
picture whose marked figures re-shuffled ("animated randomness") brought risk perception closer to the risk but
"also led to lower scores on healthy lifestyle intentions"; a dynamic random format also gave "the highest subjective
uncertainty"; and randomly scattered figures are over-estimated when no number stands beside them. So: the marks
re-shuffle ONLY on the student's own rerun, never by themselves; the digit stays beside every group; and after every
re-shuffle the last line is about the risk that did NOT change (TWIN.fbr.4), not about luck.

### 1.3 The exact rule (binding; owners named)

**Sim - `src/sim/twin-model.js` (hemodynamics-sim-engineer).**
1. New constant: `TWIN_MODEL.counts = [11, 9, 7, 5]` (per 100, for h = 0..3) = `Math.round(100 * p[h])`. `p` stays as
   the documented source of the counts (0.107 and 0.051 published; 0.09 and 0.07 authored); NO draw uses `p` any
   more. `published` stays `[true, false, false, true]`.
2. `drawTwinGroup(h, seed, marked, twin)` with 100 figures marks EXACTLY `counts[h]` figures - the `counts[h]` lowest
   of the 100 seeded draws - and returns `counts[h]`. This is the path the fallback of 20 already takes
   (`holdCount(marked, k, fixed, fixed)` with `fixed = counts[h]`). Seed and twin handling unchanged: a new seed on
   every run marks other people; the two twins of one run are two independent groups; for one (seed, twin) more
   habits mark a subset of what fewer habits mark.
3. `evaluateTwin()` gains `count` (= `counts[h]`); `expected` (100 p) is documentation only and never shown.
4. Self-test: replace the mean / spread assertions of row `draw` by: for every h and every seed tested, k ===
   `counts[h]` and exactly k figures are marked; at least 295 different marked sets in 300 seeds (as now); the two
   twins of one seed differ (as now); the subset property (as now). New row `order`: for all 16 pairs (hA, hB) and
   every seed tested, sign(kA - kB) === sign(hB - hA) - so kA === kB exactly when hA === hB. Never 0, never 100 (as
   now; `countMin` / `countMax` may stay as assertions).
5. Fallback of 20 figures: unchanged (2 / 2 / 1 / 1, fixed).

**Scene - `src/scenes/twin-lab.js` (xr-interaction-engineer).**
6. No change of drawing is needed: the scene shows the sim's kA, kB and marks. Both digits appear together with the
   marks, as now; after a rerun with the same chips the SAME two digits return over OTHER marked figures.
7. The marks never re-shuffle by themselves: only a deliberate rerun (handle, chip change, `rerun()`) redraws them
   (as built; it must stay so - no idle animation of the marks, F-242).
8. The lesson must be able to tell IDENTICAL chips from the same NUMBER of chips (rows TWIN.fbr.5 and .6 below): give
   the `result` event the two chip sets (or masks) beside hA, hB - or the lesson tracks the chip events.
9. Re-capture the three result frames after the sim change. The present `twin/xr-t3-result.jpg` (7 against 8),
   `twin/xr-t5-rerun.jpg` (7 against 7) and `twin/desktop-seat-result.jpg` (7 against 6) stay in the evidence folder
   only as the record of blocker B-1; none may be used in the teacher guide, the worksheet or any competition
   material.

**Lesson - the twin beat (lesson-designer), every row SCRIPT 46.3, PROV.** One run completes the beat. No tally, no
run counter, no minimum number of runs.

| Situation after a result | Lines |
|---|---|
| Every result | the two digits in the scene; TWIN.tmpl.1 once per group (voice or caption: the designer's staging); TWIN.fig.1 under the arteries (required, as before); strip notes in turn: TWIN.note.3 always, TWIN.note.2 if a group has 0 or 3 habits, TWIN.note.4 if a group has 1 or 2 |
| The twins differ in the NUMBER of habits (hA != hB) | TWIN.fbr.1 (required with the counts, as before) |
| The twins have IDENTICAL chips | TWIN.fbr.5 (same habits, same risk; other people) |
| Same number, different chips (for example "moves" against "away from smoke") | TWIN.fbr.6, and TWIN.note.5 in the strip. NEVER "the same risk" as a finding about two different habits |
| Rerun with unchanged chips | TWIN.fbr.2, then TWIN.fbr.4 (the last line of every re-shuffle) |
| Rerun after a swap that left a twin's number unchanged | TWIN.fbr.6 (never TWIN.fbr.4: "the risk stays the same" would then be a false statement about two different habits) |
| Prompt for another run | TWIN.btn.1 (reworded: change the NUMBER of habits) |

**QA (qa-verifier).** Route / dev-scene audit row: over at least 200 seeds and all 16 chip-count pairs, the shown
counts are 11 / 9 / 7 / 5 by h; the twin with more habits never shows the same or a higher count; equal h shows equal
counts over different marked figures.

**Never, in any form on a student route:** a count that differs between two runs with the same chips; the same or a
higher count on the twin with more habits; 0 or 100; a tally; a count for one person; a moving count while the age
handle is pulled.

### 1.4 What a caption may claim after ONE run

| Form | May claim after one run | May not claim |
|---|---|---|
| (a) fixed counts (RULED) | The two counts with «орчим» and their scope: ten years of middle age; a study in the USA; a group with a high hereditary risk. The direction: fewer in the group with more healthy habits. TWIN.fbr.1: habits change the risk, they do not decide who falls ill. | "Exactly 11"; anything about one figure or one person ("these six were saved by their habits"); "prevents"; that an unmarked figure is safe; that the marked ones lived or died (1.6); that 9 and 7 were measured (TWIN.note.4 says they were not); that two different habits weigh the same (TWIN.fbr.6) |
| (b) binomial draw + tally (not approved) | Only "this time: k and k'; run it again". A direction only from the tally: after at least 3 runs for none against all three; never inside a lesson for a one-habit difference (about 20 runs). | "Fewer", "more" or any comparison after one run; the note "from a study" beside a drawn number |
| (c) 1,000 drawn per twin (not approved) | The direction for none against all three. | Any one-habit comparison (tied or reversed in about 4 to 11 runs of 100); and the figures cannot be read |

### 1.5 May a reversed single run be shown at all?

No. Not on a student route, not as a "surprise", not as a frame in the teacher guide, the worksheet or the
competition material. Reason: the lesson cannot give the 3 to 20 runs that put it right, the artery drawn under the
group says the opposite, and the screen would attribute to a study a pair of numbers the study never reported. Under
R-1 it cannot occur. A teacher who wants to show that small groups vary does it in the classroom with the paragraph
of 1.7 (coins, dice or cards), not in the headset.

### 1.6 SCRIPT 46.3 - rows changed and added by R-1 (all PROV; counted letter by letter, budget 28)

| Id | Change | Mongolian | Len | English gloss |
|---|---|---|---|---|
| TWIN.tmpl.1 | CHANGED («орчим» added; re-broken) | Дунд насны 10 жилд 100-аас<br>{TW} орчим нь зүрхээр өвдөв. | 26 / 26 with «11» | In ten years of middle age, of 100, about {TW} fell ill with the heart. {TW} = 11 / 9 / 7 / 5. «орчим» is now REQUIRED: the number is the study's rate (10.7 and 5.1 per 100), not one group's outcome |
| TWIN.fbr.2 | gloss only | (unchanged) Дахин ажиллуулахад хэн нь<br>өвдөх нь өөрчлөгдөнө. | 25 / 21 | When you run it again, WHO falls ill changes - and the count does NOT (it was "about the same") |
| TWIN.fbr.4 | NEW | Харин эрсдэл нь хэвээр. | 23 | But the risk stays the same. Directly after TWIN.fbr.2; the last line of every re-shuffle (F-242) |
| TWIN.fbr.5 | NEW | Ижил зуршил, ижил эрсдэл.<br>Өвдсөн хүмүүс нь өөр. | 25 / 21 | The same habits, the same risk. The people who fell ill are others. ONLY when the two twins' chips are identical |
| TWIN.fbr.6 | NEW | Загвар зуршлын тоог л<br>тооцно: аль нь гэдгийг биш. | 21 / 27 | The model counts only the NUMBER of habits, not which ones. For equal numbers with different chips |
| TWIN.btn.1 | CHANGED | Зуршлын тоог өөрчилж,<br>дахин туршаарай. | 21 / 16 | Change the NUMBER of habits and try again (was "change one habit": a swap of one habit for another changes nothing in this model and would read as "they weigh the same") |
| TWIN.note.2 | CHANGED | 11 ба 5: АНУ-ын судалгаа. | 25 | 11 and 5: a study in the USA. Names its numbers, so it is true whatever stands on screen («ба», not a comma: «11, 5» reads as the decimal 11,5) |
| TWIN.note.4 | NEW | 9 ба 7: завсрын жишээ тоо. | 26 | 9 and 7: illustration numbers in between. REQUIRED in the strip whenever a group with 1 or 2 habits shows its count |
| TWIN.note.5 | NEW | Загварт зуршлын тоо л чухал. | 28 | In the model only the number of habits matters. With TWIN.fbr.6 |

Placeholder `{TW}` (table at the top of SCRIPT): now "a fixed count by the number of healthy tokens, 11 / 9 / 7 / 5;
only who is marked is drawn anew". Ruling 3 of SCRIPT 46.5 follows. The pack is regenerated by the main session
(`node tools/strings-from-script.mjs`; not run by this agent): `src/lesson/strings-u02.js` still carries the old
TWIN.tmpl.1, TWIN.btn.1 and TWIN.note.2.

Two facts read today that the rows respect (full text of the study, F-232's dated clause):
- The study's "coronary event" is "a composite of coronary artery disease events that included myocardial
  infarction", "coronary revascularization, and death from coronary causes". So «зүрхээр өвдөв» stays an umbrella
  word, and NO line may say that the marked people lived (my F-232 cell said "had the event and lives": corrected
  there). Nothing is shown of a figure after its mark.
- "Each of the four healthy lifestyle factors was associated with a decreased risk of coronary events": no current
  smoking (hazard ratio 0.56), no obesity (0.66), regular physical activity (0.88), healthy diet (0.91). The factors
  do NOT weigh the same; the study reports counts only for its lifestyle groups ("favorable (at least three of the
  four healthy lifestyle factors)", "unfavorable (no or only one healthy lifestyle factor)"), so the model counts
  chips and says so (TWIN.fbr.6, TWIN.note.5). The 10-year rate of the "intermediate (two healthy lifestyle
  factors)" group is not in the text returned (it may be in the paper's Figure 3): 9 and 7 stay AUTHORED.

### 1.7 Teacher guide (text for lesson-designer; English source)

"The two counts are the result of a large study, said per 100 people: about 11 of 100 with none of the healthy
habits and about 5 of 100 with all of them had a coronary event (a heart attack, a treatment to reopen a coronary
artery, or death from coronary disease) in ten years of middle age; the people studied had a high hereditary risk and
lived in the USA. The numbers 9 and 7 for one and two habits are the lesson's own illustration between the two
measured values. In the study the habits did not weigh the same: not smoking counted most. The model fixes the count
and redraws only WHO is marked, because that is what the study can say: how many, never who. In a real group of
exactly 100 people the count would not be exactly 11: it would usually lie between about 5 and 17 (and between about
1 and 10 for the group of 5) [reviewer's arithmetic from the binomial distribution, to be confirmed by the sim's
harness before printing]. That is why such numbers come from studies of thousands of people and why one family's or
one village's experience proves nothing either way. If a student says 'my grandfather smoked and lived to 90': he is
one of the unmarked figures in the group of 11 - the picture has 89 of them."

### 1.8 Files and rows changed by R-1

- `docs/content/SCRIPT.md`: placeholder `{TW}`; section 46.3 rows TWIN.tmpl.1 (text), TWIN.fbr.2 (gloss), TWIN.btn.1
  (text), TWIN.note.2 (text); new rows TWIN.fbr.4, TWIN.fbr.5, TWIN.fbr.6, TWIN.note.4, TWIN.note.5; 46.5 ruling 3;
  46.6 counts.
- `docs/content/FACTS.md`: F-232 (confidence cell: the end point is now read; lesson-use cell: dated clause R-1 -
  fixed counts, the middle counts with their note, "and lives" withdrawn, the per-factor hazard ratios); new row
  F-242 (showing a risk as marked figures: fixed counts, random placement, animated re-draws); header and row count.
- `docs/reviews/bio-2026-12-12-hands-on-mechanics.md`: a dated pointer under table A.4 (row "Count per run"
  superseded).
- NOT mine, to be changed by their owners: DECISIONS D-058 (3) quotes the binomial draw (main session: amend or add a
  decision); `docs/lesson/V5-STUDY-SYNTHESIS.md` section 4 ("a count redrawn every run") and
  `docs/lesson/V5-HANDS-ON-STUDY.md` (lines about counts "redrawn at every run" / "about the same");
  `src/sim/twin-model.js` (header lines 20-24, the constant table, `drawTwinGroup`, the self-test);
  `src/lesson/strings-u02.js` (generated).

### 1.9 Sources read for R-1 (2026-12-12, through the fetch tool; it returns short quotations, not whole texts)

- Khera AV, Emdin CA, Drake I et al. Genetic risk, adherence to a healthy lifestyle, and coronary disease. N Engl J
  Med 2016;375(24):2349-2358, PMID 27959714; full text at https://pmc.ncbi.nlm.nih.gov/articles/PMC5338864/ (the
  quotations of 1.6).
- Galesic M, Garcia-Retamero R, Gigerenzer G. Using icon arrays to communicate medical risks: overcoming low
  numeracy. Health Psychol 2009;28(2):210-216, PMID 19290713 (abstract).
- Ancker JS, Weber EU, Kukafka R. Effect of arrangement of stick figures on estimates of proportion in risk
  graphics. Med Decis Making 2011;31(1):143-150, PMID 20671209 (abstract).
- Han PK, Klein WM, Killam B et al. Representing randomness in the communication of individualized cancer risk
  estimates. Patient Educ Couns 2012;86(1):106-113, PMID 21377311 (abstract).
- Witteman HO, Fuhrel-Forbis A, Wijeysundera HC et al. Animated randomness, avatars, movement, and personalization
  in risk graphics. J Med Internet Res 2014;16(3):e80, PMID 24642037 (abstract).
- The builder's measurement over 20,000 seeds (as reported to me by the coordinator; not re-run by me) and the three
  frames named in 1.2.

### 1.10 Not known

- Every probability beyond one run, and the ranges of 1.7, are my normal approximations; the sim's harness can
  measure them in a minute.
- The four communication studies are of ADULTS reading web pages; none is of 13-15-year-olds and none of a headset.
- Whether a Mongolian reader takes «зүрхээр өвдөв» as "had a coronary event" (teacher and physician; open since the
  first review) and «завсрын жишээ тоо» as "an illustration in between" (teacher).
- No Mongolian figure for any of these rates was read (as before).

---

## Part 2. Review of the built slices and the art kit

Looked at (every frame named was opened): `heart/h1-stand .. h8-end`, `h1b`, `h2b`, `h8b`; `art/01 .. 13` and
`art/numbers.txt`; `rescue/01 .. 09` and `rescue/selftest.txt`; `twin/` all ten frames. Read: `src/sim/heart-squeeze.js`
(whole logic), `src/core/hands-heart.js`, `src/sim/rescue-v5.js` (constants, gauge, clock), `src/scenes/hands-rescue.js`
(header, constants), `src/sim/twin-model.js`, `src/scenes/twin-lab.js` (header, constants), `src/core/hands-world.js`
(the twin strip), `src/lesson/hands-beats.js` as it stood when read (H1-01, H8-01, HT-01: it was being changed to
R-1 while I read), `src/bio/hands-kit.js` (header, the hand heart), `src/scenes/u02-world.js` (strip, legend, hands
block), NARRATION block Д, SOUND_LIST part U, ART_BIBLE K.3.6 and V.9.7. NOT done: nothing was run; no motion, sound,
haptics or stereo size was seen or felt (stills only); the thirteenth chip (little movement) is hidden in both chip
frames.

### 2.0 Verdicts

| Part | Verdict | Blockers | Majors |
|---|---|---|---|
| Slice A, the heart in your hands | PASS-WITH-FIXES | 0 | 4 (defects 3-6) |
| Slice B, you are the doctor | PASS-WITH-FIXES; the REPLAY "called later" is vetoed until defect 2 is fixed | 1, in the optional replay only | 0 |
| Slice C, the twin experiment | FAIL at 42a502a (defect 1 = R-1); with R-1 in the sim (D-059): PASS-WITH-FIXES, to be confirmed on re-captured frames | 1, being fixed | 2 (defects 7, 8) |
| Art kit | PASS-WITH-FIXES: nothing in it states a false fact; two shapes mislead (defects 10, 13) | 0 | shares defect 4 |

What is right and should not be touched: the copy on its own stand under a body that keeps its heart (frames h1, h8);
no change of the muscle's colour outside the overlay; the sim's times, floor, 60 s limit and "debt" (a flutter of the
finger cannot dodge the fall, nothing jumps); the flat flow until the artery is four fifths shut; the ECG hidden; the
rescue's result fixed by the call from the first frame and proved against a slow and a quick hand (selftest: 16 s
and 33 s, 50 and 15 by the call alone); a wire that only stops; no fail state; the call pad built from the one
changeable number; identical twins; age forward only; clamped age and heredity; marks by shape and tone.

### 2.1 Defects, ranked (owner per defect; rows of 2.6 are written into SCRIPT)

**Blockers**

1. **[C] Drawn counts** (R-1, Part 1). Owner: hemodynamics-sim-engineer, then xr (re-capture), lesson-designer. In
   work under D-059.
2. **[B] The replay has no stated premise, so "50, then 15" reads as the child's own hands.** What is built:
   after the first result the page offers «Дахин»; the second run enters with `waitMinutes: 120, start: 'balloon'`
   and ends on «... 15% орчим нь аврагдлаа»; the premise row `RESC.pan.3` did not exist, and the stand-in RESC.fbr.4
   ("the sooner help comes ...") does not say that THIS run was called late. Evidence: `hands-beats.js` (V5_H8,
   the offer page, `rescueLines(false)`); my A.3 ("the outcome is not put on the child", binding); Sensitivity note.
   Fix (rows supplied): RESC.pan.3 on the offer page; RESC.note.3 in the strip through the whole replay and beside
   its result; RESC.note.4 beside the FIRST result; RESC.fbr.7 directly after the replay's result line. Until the
   pack has them and the script shows them, no replay is offered. The built ORDER (the student's own call at once =
   50, then "what if later" = 15) is accepted: it keeps the first result true to what the student did.

**Majors**

3. **[A] «бараг агшихгүй» at the midpoint is not yet true.** `motion-fell` fires at contraction 0.55 (20 s shut) and
   the script then shows HAND.fbr.1 ("this part of the muscle barely contracts"); the floor (0.1) comes 10 s later
   and only if the artery stays shut. Evidence: `hands-heart.js` header ("THE FALL COUNTS AS SEEN AT ITS MIDPOINT",
   `fellAt` 0.55), `hands-beats.js` (HAND.fbr.1 on `motion-fell`); F-224: abnormal wall motion BEGINS 19 +/- 8 s
   after the block ("Hypokinesia, usually rapidly progressing"). The fault started in my own rows: HAND.cap.6 said
   "20 seconds" while the floor I specified is at 30 s. Fix: on `motion-fell` the new HAND.fbr.5 ("the contraction
   of this part is weakening": true from the start of the fall to the floor); HAND.fbr.1 ONLY on `motion-floor`.
   The beat may still complete on `motion-fell` plus the opening; if the adult test finds 30 s bearable, waiting
   for the floor gives the unmistakable picture (the designer's choice; both are true). Owner: lesson-designer.
4. **[A, art] The body's own heart mirrors the pinch.** The copy is "linked" (one more mesh on the body heart's own
   material), so at L0 the in-body heart shows the narrowing, the overlay and the fallen motion (frames
   `heart/h4-shut.jpg`, `h5-fell.jpg`, `art/13-body-heart-linked.jpg`; `hands-kit.js` "LINKED (default)"). Against:
   (i) my A.1 fix 1 and D-058 (1): the copy exists so that NOTHING happens to the body ("the body's own heart stays
   in place and beats on"); a mirrored body makes the student the one who cuts off the supply of the model body's
   heart; (ii) ART_BIBLE V.9.7: the overlay on the in-body heart is "NOT at L0: at 52 px the hatch cannot hold even
   one line, so it would read as a smudge, i.e. as an instant colour change", and "Wrong if: ... shows at L0";
   (iii) it is a blocked state outside the "what if" (NOTE.note.33: "never at L0"). Fix: the copy gets its own
   uniform set - `createHandHeart(heart, { linked: false })` exists (the same program, its own material instance);
   the in-body heart shows nothing of the pinch and beats whole. The coronary highlight may stay on both (it shows
   where these arteries are in the body). Owner: cell-lookdev-artist and xr-interaction-engineer; quest-render-
   engineer confirms that no program is added.
5. **[A] The overlay stands for about 20 s with no legend and no line that names it.** It comes on at the shut
   under HAND.cap.6 ("keep pinching, wait"); the legend plate (ROOM.call.1, ROOM.call.2) is shown only for the heart
   states at L1 / L2 (`u02-world.js`, `legend.show(overlay)`), never during the pinch. In the hand, at 0.3-0.5 m, the
   K.3.6 base ("darkened towards Muscle Dusk" under the hatch) is a large dusky striped patch (frames `h4`, `art/05`,
   `art/12`): without its legend it reads as "the muscle changed colour at once" - the claim A.1 fix 2 and F-241
   keep out. K.3.6: read through the legend, "never the base alone"; the HAND.fbr.1 row itself requires "the supply
   overlay and its legend in view". Fix: (a) the legend plate with the two entries stands from the shut until the
   overlay has cleared (owner: xr, world); (b) HAND.cap.6 is reworded: line 1 names the stripes in the legend's own
   words (owner: lesson-designer; row in 2.6).
6. **[A] Two instructions are false for the built control.** The artery LATCHES at the shut and opens at the NEXT
   press (`hands-heart.js`, SQUEEZE). HAND.cap.6 line 1 «Хавчсаар байгаарай.» (keep pinching) is not needed, and a
   student who relaxes and then "keeps pinching" opens the artery and gets the early-release line; HAND.cap.7
   «Суллаарай» (let go) does not open it - letting go does nothing. Fix, one of two: the script uses the new
   HAND.cap.8 ("press again to open the artery") in slice A and keeps HAND.cap.7 for slice B's let-down, where
   letting go IS the act; or xr changes the control so that a release opens. Owner: xr decides, lesson-designer
   uses the matching row.
7. **[C] The counts stand for seconds without their scope.** The digits and marks appear 0.3 s after the stop at
   "65"; the script's first lines are TWIN.cap.2 and TWIN.fig.1, and TWIN.tmpl.1 ("in ten years of middle age")
   comes third. Meanwhile the picture says "after 50 years, at 65: 11 of 100" - several times too low for a
   lifetime (F-232 (A): from age 50 for the rest of life about half of men and four in ten women, heart and vessel
   diseases together). Fix: TWIN.tmpl.1 for both groups is the FIRST line of every result, on screen (or spoken) as
   the digits appear; TWIN.fig.1 stands under the arteries as their label; TWIN.cap.2 follows. Owner:
   lesson-designer.
8. **[C] The five chips are never named.** The tray carries pictures only; TWIN.pan.1 says "habits". An apple
   stands for "more fruit and vegetables, less salt", the hourglass and the pedigree for age and heredity; the last
   two get words only if a student tries to pull them. An experiment whose variables have no names teaches less
   than its picture promises, and the fixed pair is the teacher's own outcome (what cannot be changed). Fix: the
   chip's own row is the line when a hand first takes (or rests on) each kind: HAB.card.1, .2, .3, RISK.card.9,
   RISK.card.10 (existing rows). Owner: lesson-designer; xr if a "near" event is needed.

**Minors**

9. [B] A Calm press during the hold counts as leaving the band (`bandLeaves`, `needleKept` false, and towards the
   Skip chip). Calm is the comfort control: using it may cost nothing, not even a flag. Fix: a leave caused by Calm
   (or by the covered put-back) is not counted. Owner: hemodynamics-sim-engineer, xr.
10. [B, art] The wire handle reads as a syringe with a needle: a clear teal barrel, a tapered nose, a thin wire
    out of its tip (`art/07`, `rescue/02`). A.2 draws no needle; some students fear them. Fix: a small pin vise -
    opaque, ridged, blunt at both ends, the wire visibly running THROUGH it. Owner: cell-lookdev-artist.
11. [B] One squeeze shows a bare balloon and then a stent that appears on it. True to the patient pages is: the
    stent "is already fitted onto a balloon and opens up as the balloon is inflated" (F-228). Preferred: the stent
    rides in on the balloon and opens with it (then the numbered band is the stent's for the whole hold, F-123; a
    first balloon's band may carry no number, F-161). Accepted as built under «Товчилсон» if that costs too much,
    with the teacher-guide sentence of 2.7. Owner: cell-lookdev-artist, hemodynamics-sim-engineer.
12. [B, art] The tray tools are models: the handle's wire is drawn about 5 times thicker than a real one
    (`hands-kit.js` header), the pump is a pistol grip (the real one is a screw syringe with a gauge). Nothing on
    screen says so. Fix: strip note RESC.note.5 in the turns while a tool is on the tray. Owner: lesson-designer.
13. [art] The second dial on the sheet (`art/08`, right: 0-4-8-12-16 with another band) must never reach a step:
    only the default dial (0-20, band 10-16) ships; a first-balloon step, if one is ever built, needs a band
    without numerals. Owner: cell-lookdev-artist (mark it as a parameter demonstration).
14. [C] One artery under 100 people reads as "the group's artery". F-233 asked for a spread of three; A.4 allowed
    one. Settled: ONE sample artery per group is accepted with TWIN.fig.1 under it and the new strip note
    TWIN.note.6 ("the artery: one example from the group"). Owner: lesson-designer (strip list of the beat).
15. [C] The strip's clock (2.5): the rate needs the lesson's own 5 % rule, and «Хурдасгасан» should not stand over
    a picture that stands still. Owner: xr (`hands-world.js`).
16. [A, art] The copy's true size cannot be checked: `numbers.txt` gives the box with the vessel stubs (14.1 x 15.7
    x 9.7 cm). Add the heart's own base-to-apex length and an audit row (0.12 m within a tenth, F-177). Until then
    "life size" is unverified. Owner: cell-lookdev-artist, qa-verifier.
17. [A] NARRATION block Д follows the rows: №89 and №90 change with HAND.cap.6; new files for HAND.fbr.5 and
    HAND.cap.8; №91 (HAND.fbr.1) plays only at the floor. Owner: lesson-designer.
18. [art] The chip for "little movement" could not be seen (hidden behind the hand in `art/10`, too small in
    `art/01`): not reviewed. Rule that applies: no body shape that shames, no brand, no dish.

### 2.2 Slice A - the builders' questions

| Question | Ruling |
|---|---|
| Does HAND.fbr.1 hold at `motion-fell` (the midpoint)? | No (defect 3). `motion-fell` -> HAND.fbr.5; `motion-floor` -> HAND.fbr.1. The line need not wait for the floor; the beat may complete at the midpoint |
| "Keep pinching" with a latched artery: reword? | Yes (defects 5, 6): new HAND.cap.6; HAND.cap.8 for the opening press |
| Spoken numbers «дал орчим», «хорь орчим секунд» | ACCEPTED. HAND.cap.6 line 2 is now spoken «Хорь орчим секунд ажиглаарай.» If the narrator naturally says «хорин орчим», that form stands (teacher's read) |
| FN-H-S1: may the HEARD beat weaken with the pinch? | NO, confirmed: one identical sound in every state (F-162: the sounds are valves closing; F-163: loudness is not sourced). `HAND_BEAT.follow` stays 0; the room beat likewise. Only the haptic beat follows the sim (0.67-1) |
| FN-H-S2: one heart heard, at the copy | YES as built: the same beat on the one clock, the room beat lowered and never cut |
| FN-H-S3: SND-SQUEEZE and SND-GAUGE as tones | YES as built: instrument tones, never called a sound of blood or of the body (F-165); the teacher-guide sentence of SOUND_LIST U.6 is accepted with the addition in 2.7 |

Checked against A.1 and found as ruled: real time (strip «Бодит хурд», HAND.note.2 and .3 only at time scale 1);
shut at 0.9; overlay ramp 0.5 s on and 1.5 s off; fall 10-30 s to 0.1; 60 s limit; return from 17 s, whole at 60 s;
haptic 0.67 at the floor on the main LAD, rate and rhythm the body's own clock; ECG hidden; HAND.fbr.4 after every
release, also the early one, the put-back and the Calm opening; HAND.fbr.2 left out on this route (accepted: the
term has no first use yet). The mark sits on the LAD's first part and the overlay lies only beyond it (`art/11`,
`art/12`).

### 2.3 Slice B - the builders' questions

| Question | Ruling |
|---|---|
| "Hand travel = model travel": the sim's model metres (about 5 strokes) or the drawn 145x section (about 19)? | The SIM's model metres, as built (0.10 m of hand = 2.5 mm of artery; 5-6 strokes). The gain is a feel value and claims nothing: no real distance exists at either choice. 19 strokes would be drill, not insight. Conditions: no line ever says "1:1" or names a distance; the strip keeps the section's own magnification and «Товчилсон» |
| `handsMinutes` = 15 of the 60 | ACCEPTED as authored, never shown. It is also the largest value that keeps the bar level while the hands work in all four presets (the 45-minute preset: 120 - 15 = 105 = the end of the first blend). Do not raise it |
| Nothing drawn above the green band | ACCEPTED. My amber sector was allowed, not required; a plain face is calmer. Never a red sector, never a burst; the needle's stop at 18 and the neutral tone are the cue |
| A Calm press during the hold counts as leaving the band | NOT accepted (defect 9) |
| One squeeze plays the balloon and then the stent's opening | ACCEPTED under «Товчилсон»; preferred form in defect 11 |

Checked and found as ruled: RESC.pan.1 with NOTE.note.33 first; the call line until the call; RESC.cap.12 after
it (the line stands without a drawn clock: it is the lesson's reason to call at once); each new term alone;
RESC.cap.10 and RESC.cap.9 only while the balloon is up and only at the stent; RESC.cap.11 once; RESC.fbr.2 and
.3 after every run; RESC.tmpl.1 once per run with RESC.note.1; no bar, clock, star or cue drawn; the call lines
last. No fork is drawn, so RESC.cap.4 and the twist stay unused (accepted). Gauge art: 0-20 in fives, band 10-16,
no unit, needle at 0 at rest (`art/09`); the plaque and the clot are pressed flat and stay (`rescue/05`, `06`).

### 2.4 Slice C - the builder's choices

| Choice | Ruling |
|---|---|
| The people stand ABOVE the arteries | ACCEPTED with TWIN.note.6 (defect 14) and TWIN.fig.1 under the arteries |
| One chip of each habit per twin | ACCEPTED: a habit is on or off for a group |
| Age read-out in drawn digits, steps of 5 | ACCEPTED: it is the lever's age, the same for both twins; the effective age is never shown; NOTE.note.12 and V.note.19 in the strip |
| Sections at M 50 («50×», «1 м=20 мм») | ACCEPTED: 40 x 1.25 = 50; 1000 / 50 = 20. Computed, never typed |
| Marks: a light tile and a dark figure | ACCEPTED: shape and tone, not hue. Condition: nothing else ever happens to a marked figure (it does not fall, fade, grey out or vanish), and the legend figure stays beside each digit |

Also right: the default of `skip()` is the published contrast; the handle is held back until TWIN.pan.2 was read;
the lesson's line table follows R-1 (as read in `twinLines`). A student who gives BOTH twins every habit (the kind
thing to do) gets TWIN.fbr.5 and the prompt TWIN.btn.1: true, and a small lesson in what a comparison needs.

### 2.5 The label strip while the twin lab stands (the coordinator's added item)

Ruling: the proposal is RIGHT in its three states, with two refinements. Exact strings (all existing rows):

| Field | When | String | Row |
|---|---|---|---|
| Magnification | always | «50×» (MAG computed: the art's 40 x the display's 1.25) | STRIP.fld.mag |
| Scale | always | «1 м=20 мм» (MM = 1000 / MAG) | STRIP.fld.scale.8 |
| Clock | setup at 15; the handle let go before 65; Calm | «Зогссон» | STRIP.fld.time.1 |
| Clock | the handle in a hand and the age running | «Хурдасгасан» | STRIP.fld.time.6 |
| Clock | a result stands | «Секундэд {Y} жил» when the rounded Y is within 5 % of the computed value; otherwise «Секундэд {MO} сар», MO = 12 x Y to two significant figures | STRIP.fld.time.9 / STRIP.fld.time.4 |
| Fourth field | always | «—» (no flowing cells are drawn) | STRIP.fld.thin.3 form |

- Y = 50 years / the seconds in which the age actually ran (a rest of the handle and Calm are not counted); the
  pull's own limit gives Y <= 20.
- Refinement 1 (the 5 % rule is the row's own, QA 3.3): as built, `Math.round` is used for every Y >= 1, which is
  up to a third off for a slow pull (1.5 -> «2»); and Y < 1 falls back to «Хурдасгасан» although a result stands -
  use months there too.
- Refinement 2: «Хурдасгасан» only while something runs. With the handle resting at 35 nothing moves: «Зогссон»
  (the row's rule: "only over a picture in which nothing changes" - and the reverse holds for «Хурдасгасан»).
- «Хурдасгасан» without a factor is right during the pull: the rate is the hand's and changes every moment
  (precedent: the hand-turned clock of S3-06, F-154). The rate after the result is the lesson's convention for a
  time-lapse just shown (F-153), so it may stand over the still result.
- Strip notes in turn: TWIN.note.1; by R-1 TWIN.note.2 / .3 / .4 / .5; TWIN.note.6; V.note.19; NOTE.note.12.
  The magnification belongs to the two section models; the people are pictograms and have no scale.

### 2.6 SCRIPT section 46 - rows changed and added in Part 2 (all PROV; counted letter by letter; budget 28)

| Id | Change | Mongolian | Len | English gloss |
|---|---|---|---|---|
| HAND.cap.6 | CHANGED | Зураас: цус хүрэлцэхгүй.<br>20 орчим секунд ажиглаарай. | 24 / 27 | The stripes: not enough blood (the legend's own words, ROOM.call.2). Watch for about 20 seconds. Line 2 only in real time. It read «Хавчсаар байгаарай. / 20 орчим секунд хүлээгээрэй.» |
| HAND.fbr.5 | NEW | Цус ирэхгүй: энэ хэсгийн<br>агшилт суларч байна. | 24 / 20 | No blood arrives: the contraction of this part is weakening. At `motion-fell` (the midpoint, about 20 s shut) |
| HAND.fbr.1 | gloss only | (unchanged) | 23 / 25 | ONLY at `motion-floor` (about 30 s shut), never at the midpoint |
| HAND.cap.8 | NEW | Дахин дарж судсыг нээгээрэй:<br>цус буцаж ирнэ. | 28 / 15 | Press again to open the artery: the blood returns. Slice A as built (the artery latches; the next press opens it) |
| HAND.cap.7 | gloss only | (unchanged) Суллаарай: цус буцаж ирнэ. | 26 | Where letting go IS the act: slice B's let-down; slice A only if its control is changed to open on release |
| RESC.pan.3 | NEW | Хэрэв удаан хүлээж байж<br>дуудсан бол яах вэ? | 23 / 19 | What if they had called only after waiting a long time? The premise on the replay's offer page. No number of hours: it would be read as a deadline |
| RESC.note.3 | NEW | Энэ удаа: хожуу дуудсан. | 24 | Strip note through the replay and beside its result: this time, called late |
| RESC.note.4 | NEW | Энэ удаа: тэр даруй дуудсан. | 28 | Strip note beside the FIRST result: this time, called at once |
| RESC.fbr.7 | NEW | Ялгаа нь гарт биш,<br>хожуу дуудсанд байна. | 18 / 21 | The difference is not in the hands; it is in the late call. REQUIRED directly after the replay's result line |
| RESC.note.5 | NEW | Гар дахь багаж: загвар. | 23 | Strip note while a tool is on the tray: the tool in the hand is a model (the wire drawn thicker, the pump simplified) |
| TWIN.note.6 | NEW | Судас: бүлгийн нэг жишээ. | 25 | Strip note with the two arteries: the artery is one example from the group |

Reused as they are (46.4): ROOM.call.1 and ROOM.call.2 (the legend while the pinch overlay is on); HAB.card.1 to
.3, RISK.card.9 and .10 (the chips' names in the twin beat); STRIP.fld.mag, STRIP.fld.scale.8, STRIP.fld.time.1,
.6, .9, .4 (the twin strip).

Spoken forms of the numbers in section 46, should these rows be recorded (AI draft; the narrator's natural form
stands): 70 орчим «дал орчим»; 20 орчим секунд «хорь орчим секунд»; 15 настай «арван таван настай»; 100 хүнийг
«зуун хүнийг»; 50 жил «тавин жил»; 10 жилд 100-аас {TW} орчим нь «арван жилд зуугаас арван нэг / ес / долоо / тав
орчим нь»; {SAVED}% орчим «тавин / хорин / арван таван / арван хувь орчим»; 10-16 орчим дахин «арваас арван зургаа
орчим дахин»; 15-30 секунд «арван таваас гучин секунд»; the emergency number as the existing NUM file.

### 2.7 Teacher guide (text for lesson-designer; English source)

- Slice A: "The striped patch is a diagram for 'not enough blood'; heart muscle does not change colour like this.
  The heart in the hand is a copy: nothing happens to the body's heart. Doctors see exactly this event for 20 to 30
  seconds every time a balloon is inflated in a coronary artery, and the muscle recovers. The beat you hear from the
  model is the same computer-made beat as the body's, brought close: it does not change when the artery is pinched.
  What changes is how the pinched area moves and the beat you feel - a model of a heart that pushes out a little
  less blood per beat while part of its wall is not working."
- Slice B: "The tools in the hand are models. The real pump is a screw syringe with a pressure gauge, turned by
  hand and filled with liquid, not air; the real wire is about a third of a millimetre thick. One inflation in the
  model stands for steps a doctor may do one after the other. The second run changes ONE thing: when help was
  called - not what the student's hands did."
- Slice C: the paragraph of 1.7, and: "The count is for ten years of middle age, not for the fifty years of the
  pull. Over the rest of life from age 50 the numbers are much larger: about half of men and four in ten women had
  some disease of the heart or the vessels in one large study in the USA."

### 2.8 Files and rows changed in Part 2

- `docs/content/SCRIPT.md`: 46.1 HAND.cap.6 (text), HAND.fbr.1 and HAND.cap.7 (gloss), new HAND.fbr.5, HAND.cap.8;
  46.2 RESC.cap.12 (gloss), new RESC.pan.3, RESC.fbr.7, RESC.note.3, RESC.note.4, RESC.note.5; 46.3 new
  TWIN.note.6; 46.4 (rows reused); 46.5 rulings 1 to 3 extended; 46.6 counts.
- `docs/content/FACTS.md`: dated clauses in F-224 (two lines for the fall; the body's heart untouched; the legend;
  the heard beat), F-228 (gain, tools as models, the band, one inflation, Calm), F-229 (the hands' share; the
  replay's premise), F-232 (the count's scope line first; the chips named), F-233 (one sample artery with its
  note); header.
- Not mine, for their owners: `docs/art/ART_BIBLE.md` V.15 (the unlinked copy; the torquer's shape; the second
  dial), `docs/lesson/NARRATION.md` block Д, `docs/audio/SOUND_LIST.md` U.6 (FN-H-S1 to S3 answered here),
  UI_RULES J.24 if the control changes, DEVICE_CHECKS (30 s to the floor: is it bearable; is the weakening at the
  midpoint visible at all on a 12 cm heart).

### 2.9 Not known after this review

- Whether a contraction of 0.55 in one area of a 12 cm heart can be SEEN in the headset. If it cannot, the beat
  must go to the floor before it says anything (device check; defect 3 then resolves to "wait for the floor").
- Whether the haptic change from 1 to 0.67 can be felt on a Quest controller.
- The copy's true length (defect 16); the thirteenth chip (defect 18).
- Every Mongolian row above is unread by a human: in particular «Зураас», «суларч байна», «хүлээж байж дуудсан»,
  «гар дахь багаж».
