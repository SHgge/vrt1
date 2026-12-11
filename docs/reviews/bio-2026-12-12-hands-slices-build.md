# Bio review 2026-12-12 - T-011 slices as built: URGENT ruling R-1 on chance in the twin experiment; review of slices A, B, C and the art kit

Reviewer: biomedical-content-expert. Branch dev at 42a502a. Task from the coordinator under D-056's delegation (the
owner is away; nothing is released): (1) one urgent ruling, (2) a review of what was built behind `hands=1`.
This agent has no shell: nothing was run; the evidence is the frames under `docs/research/evidence/T-011/` and the
files' own text. No human has read any of this; every Mongolian line is an AI agent's draft (PROV) and needs the
biology teacher's read (D-025 item 6).

STATUS OF THIS FILE: **Part 1 (ruling R-1) is complete and binding.** Part 2 (slices A, B, C and the art kit) is NOT
WRITTEN YET - this file was saved early at the coordinator's request so that the builders can start on R-1. Until
Part 2 is written, nothing here is a verdict on slice A or slice B.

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

## Part 2. Review of the built slices - NOT WRITTEN YET

To be written when this agent is resumed: slice A (frames `heart/h1..h8`, hint frames, `art/05, 11, 12, 13`;
`src/sim/heart-squeeze.js`, `src/core/hands-heart.js`, `src/lesson/hands-beats.js`; NARRATION block Д; SOUND_LIST
part U), slice B (frames `rescue/01..09`; `src/sim/rescue-v5.js`, `src/scenes/hands-rescue.js`), slice C beyond R-1
(the builder's five choices), the art kit (`art/01..10`).
