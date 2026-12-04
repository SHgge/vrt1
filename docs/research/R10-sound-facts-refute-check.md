# R10 REFUTE check of FACTS rows F-162 to F-166   Status: fact-checked

Date: 2026-12-03   Agent: realism-researcher (independent fact-checker, REFUTE mode)   Fact-check: this report IS the fact-check of the rows   Domain review: pending (biomedical-content-expert applies the corrections; physician review pending)

Input: `docs/content/FACTS.md` as in the working tree on 2026-12-03 (HEAD cdcbf98, 174 rows), rows F-162 to F-166 (group I,
sound) and, for arithmetic only, F-153 and F-154 against `docs/research/S1-kinematic-flow-model.md` part J.2 (I-02, I-03) and
`docs/lesson/SCENES.md`. This report edits no other file.

Method limit (applies to every verdict): every page was read through a fetch tool that returns a model's reading of the page,
not the raw text. "Confirmed" means "this checker asked the tool for the exact statement and numbers on the primary page and
got them back with a short quote"; it does not mean "read by a human". Several pages that would have been the best sources
could not be opened (list in "Open questions / not found"); nothing in this report rests on a page that was not opened,
except where a line says "search summary only".

## Summary

- 5 rows checked: 1 Confirmed (F-164, with one word to add), 3 Imprecise (F-162, F-165, F-166), 1 correctly Unverifiable
  (F-163). 0 Refuted. Nothing the lesson plays or says is false; three teacher-guide sentences and one number need changing.
- F-162: the 0.27 s between the two sounds is the textbook's length of ventricular contraction, not a measured sound-to-sound
  interval. Measured valve-closure to valve-closure time in 1,969 healthy adults gives about 313 ms (men) to 327 ms (women)
  at 70 per minute. The default 280 ms (allowed 270-300) is at the short edge of normal: use 320 ms (allowed 280-340). The
  pause is then 1.7 times the gap, not "about twice". The flow statement (left artery, flow peaks in relaxation) held.
- F-163: stays Unverifiable. Two sources read point in opposite directions on pitch, and loudness depends on where the
  stethoscope is put. Keep every such sentence out of student and teacher text.
- F-164: both quotations are on the cited pages. A guideline adds that a SLOW pulse is common in the first hours, that 6-8%
  develop a dangerous fast rhythm, and that rhythm disturbances can occur at the moment the artery is reopened.
- F-165: "Narrowed heart arteries are not heard with a stethoscope" is false as an absolute: a clinical manual lists
  proximal coronary artery stenosis among the causes of a continuous murmur, and case reports since 1967 describe a diastolic
  murmur from a narrowed coronary artery. One acoustic device has United States market authorisation (2020), so "research
  tools" is out of date. The comparison of the throat Reynolds number with the pipe value of 2,000 is the wrong test.
  The ruling "no murmur in the lesson" stands on its other reasons.
- F-166: sound HAS been recorded inside the heart and the great arteries with catheter microphones (18 patients in one paper
  read). No recording inside a coronary artery was found. The student line is true of a person, not of instruments.
- Time-lapse: the arithmetic inside F-153 and F-154 is right, but their durations are not the ones in SCENES. Both rows
  should carry a formula. Numbers for the present step list are in the last section.

## Verdicts

| Row | Verdict | One-line reason |
|---|---|---|
| F-162 | Imprecise | Cited numbers are on the page; the sound-to-sound gap at 70 per minute is about 320 ms, not 280 ms; "pause twice as long" is 1.7 times |
| F-163 | Unverifiable (classification confirmed) | Sources read disagree on pitch; loudness depends on the listening site |
| F-164 | Confirmed | Both quotations found; add "slow" to "fast or uneven" in the teacher guide |
| F-165 | Imprecise | A murmur of coronary narrowing exists (rare); one device is authorised for clinical use; the Reynolds argument uses the wrong threshold |
| F-166 | Imprecise | Sound has been recorded inside the heart and great arteries by catheter; the rest is on the cited pages |
| F-153 (arithmetic) | Arithmetic right, premise outdated | 37 years in 300 s is not what SCENES shows; the factor is 9 to 13 times larger at 6 s per dial step |
| F-154 (arithmetic) | Arithmetic right, premise outdated | "17x in 60 s" and "360x" match no step of SCENES; about 35x for the clot, no factor for the muscle clock |

## Recommendations

| # | Recommendation | Impact | Cost | Risk | Confidence | Based on |
|---|---|---|---|---|---|---|
| 1 | F-165: replace the teacher-guide sentence "Narrowed heart arteries are not heard with a stethoscope" by the wording below ("as a rule ... not a sign doctors rely on") | H (a physician would object) | L | L | H | CL-09, CL-10 |
| 2 | F-162: second sound at 320 ms after the first (allowed 280-340) at 70 per minute; Claim text as below | M | L (one constant) | L | M-H | CL-02, CL-03 |
| 3 | F-153 and F-154: carry the formula, not a number; labels read the factor computed from the authored run lengths | H (two on-screen labels are wrong by a factor of 2 to 13) | L | L | H | arithmetic section |
| 4 | F-166: change the Claim sentence about recordings; keep the student line or use "No person can sit inside an artery and listen"; add one teacher-guide sentence | M | L | L | H | CL-13 |
| 5 | F-164: teacher guide "fast, slow or uneven"; keep "usually" | L | L | L | H | CL-06, CL-07 |
| 6 | F-165: drop the comparison with 2,000 or replace it as below | L (teacher guide and sim notes only) | L | L | M | CL-11, CL-12 |
| 7 | F-163: no change; add the two contradicting readings to the Source cell | L | L | L | H | CL-05 |

## Decisions needed from the owner

None. (Physician reviewer, when named: listen to the heartbeat cue on the headset and settle the timbre of F-163.)

## Findings per row

### F-162 Heart sounds: timing in the beat; left-artery flow after the second sound - IMPRECISE

What the cited source says (OpenStax 19.3, opened):
- The three durations are on the page: atrial systole "approximately 100 ms", ventricular systole "a total of 270 ms",
  ventricular diastole "approximately 430 ms". The page states neither the sum nor a heart rate (as the row says).
- S1 is "the closing of the atrioventricular valves", S2 "the closing of the semilunar valves"; "lub" and "dub" are on the page.
- Nothing on the page gives the time between the two sounds. "The two sounds lie about 0.27 s apart" is the row's inference
  from the length of ventricular contraction.

Attempt to refute the number:
- Copenhagen City Heart Study reference ranges (Alhakak et al., Clin Res Cardiol; 1,969 people free of cardiovascular
  disease, mean heart rate 63 +/- 10 per minute; opened in full text). From closure of the mitral valve to opening of the
  aortic valve (isovolumic contraction): 41 +/- 9 ms women, 38 +/- 10 ms men. From opening to closure of the aortic valve
  (ejection): 296 +/- 22 ms women, 286 +/- 23 ms men. Closure to closure, the two events that set off the two sounds:
  337 ms and 324 ms at 63 per minute.
- The same paper gives heart-rate corrections (corrected value = measured + slope x rate; slopes 1.51 and 1.38 ms per beat
  per minute for ejection, 0.18 and 0.15 for isovolumic contraction). Derived by this checker:

  | Heart rate | Women: 52 - 0.18 HR + 393 - 1.51 HR | Men: 48 - 0.15 HR + 372 - 1.38 HR |
  |---|---|---|
  | 60 per minute | 344 ms | 328 ms |
  | 63 (check against the measured table) | 337 ms (measured 41 + 296 = 337) | 324 ms (measured 38 + 286 = 324) |
  | 70 | 327 ms | 313 ms |
  | 75 | 318 ms | 305 ms |
  | 100 | 276 ms | 267 ms |

- A phonocardiography paper (Giordano and Knaflitz 2019, Sensors; opened) expects the second sound "approximately 300 ms
  after the first one" and the first sound to last 140 ms, citing a physiology textbook (Guyton and Hall) for both.
- Spread between healthy people: the 95% prediction interval of the ejection time alone is 242-338 ms. A gap of 280 ms is
  therefore inside the normal range for an individual, but about 40 ms (12%) shorter than the mean at 70 per minute, and the
  allowed range 270-300 ms lies wholly below the mean.
- Limit: the study measured valve movements by ultrasound, not sounds; the sounds begin at these valve events, so the
  interval between the onsets of the sounds is the same to within the timing error of either method (not quantified here).
  The classical phonocardiographic regression equations (Weissler 1968; Lewis 1977) could not be opened.

Other statements:
- "A pause about twice as long": at 857 ms per beat the pause is 577 ms after a 280 ms gap (2.1 times) but 537 ms after a
  320 ms gap (1.7 times). Write "clearly longer" or "about one and a half to two times as long".
- "The gap between the two sounds changes little with the heart rate" (in the lesson-use cell, "not read in a source"): now
  sourced. From 60 to 100 per minute the gap shortens by about 60-70 ms (a fifth) while the pause is halved (from about 660
  to about 330 ms). Correct as "changes much less than the pause".
- Left coronary flow after the second sound: Confirmed. Davies et al. 2006 (abstract opened): "Coronary blood flow peaks
  during diastole"; Hadjiloizou et al. 2008 (abstract opened): in the left main stem flow velocity "was predominantly
  diastolic", in the right coronary artery "similar in systole and diastole"; Goodwill et al. 2017 (full text, first part
  opened): the left ventricle receives "~80%" of its flow in diastole. That the peak falls in EARLY diastole is common
  textbook wording but is in none of the passages opened; the row does not claim it.

Verdict: Imprecise. Replacement Claim text:

> A healthy heartbeat is heard as two sounds. The first ("lub", S1) comes with the closing of the valves between the atria
> and the ventricles as the ventricles begin to contract; the second ("dub", S2) with the closing of the valves at the exits
> of the ventricles as they begin to relax. Textbook durations: contraction of the ventricles 270 ms, relaxation about
> 430 ms, contraction of the atria about 100 ms (together 800 ms, one beat at 75 per minute; sum and rate are arithmetic).
> Measured in 1,969 healthy adults, the time from the closing of the first pair of valves to the closing of the second is
> about 313 ms (men) to 327 ms (women) at 70 per minute (derived from the study's table and its heart-rate correction);
> individuals differ by tens of milliseconds. So the two sounds lie about 0.3 s apart and are followed by a pause one and a
> half to two times as long: lub - dub - pause. A faster heart shortens the pause far more than the gap. The left coronary
> artery receives most of its flow in that pause, after the second sound (F-045).

Replacement ruling: at 70 per minute (period 857 ms) the first sound starts at 0 ms, the second at 320 ms (allowed
280-340 ms), then nothing until 857 ms. Source to add: Alhakak et al., PMC11946970; Giordano and Knaflitz 2019, PMC6515005.

What a physician or physics teacher could object to:
1. The 280 ms default (above).
2. "The first sound IS the closing of the valves": the sound is the vibration of valves, blood and walls set off at
   closure. One paper opened (Liu et al. 2016) puts S1 at the moment the "already closed" valves "reach their elastic
   limit". The textbook wording is acceptable for school; do not sharpen it to "the valves slamming".
3. The student line "the rush comes after the double beat": true for the left artery, but flow there does not stop during
   contraction (about a fifth of it passes then, F-045). The far-stream swell must rise from a lower, continuing level, not
   from silence. This is a sound-design consequence, not a change of the row.

### F-163 Which heart sound is longer, lower or louder - UNVERIFIABLE (classification confirmed)

- OpenStax 19.3 (opened): nothing on pitch, loudness or duration of either sound. Confirmed.
- Merck Manual Professional, "Cardiac Auscultation" (opened twice; full review April 2025, updated September 2026): S1
  "is often split and has a high pitch"; and "diastolic sounds are low-pitched; they are softer in intensity and longer in
  duration", where the page's list of diastolic sounds begins with S2, S3 and S4. Read literally this is the opposite of
  the common description for pitch and length. (The sentence is most likely written with S3 and S4 in mind; that is this
  checker's opinion and cannot be settled from the page.)
- Giordano and Knaflitz 2019 (opened), citing Guyton and Hall: the first sound lasts 140 ms. No figure for the second.
- A cardiology teaching page (Healio "Heart Sounds", opened; a pointer, not a textbook): the mitral part of S1 is "loudest
  at the apex", the aortic part of S2 "loudest at the right upper sternal border". So "louder" has no answer without
  saying where the stethoscope is.
- Search summary only (page not found when opened): one review is reported to give S1 70-150 ms and 20-150 Hz, S2
  60-120 ms and 50-250 Hz. Not usable.

Verdict: Unverifiable stands. The row's handling is right: no sentence anywhere about which sound is longer, lower or
louder. The designer's timbre (second sound shorter, slightly higher, 4 dB quieter) agrees with the duration figure and with
the unread review, and disagrees with the literal Merck sentence: it stays a design choice. Suggested addition to the Source
cell: the Merck sentence about diastolic sounds and the site-dependence of loudness.

### F-164 The heart during a heart attack - CONFIRMED

- American Heart Association page (opened; last reviewed 11 December 2024): "The heart usually doesn't stop beating during a
  heart attack." Also on the page: "Many heart attacks don't lead to sudden cardiac arrest right away." Confirmed.
- MedlinePlus "Heart attack" (opened; reviewed 14 July 2024): "You may have a fast or uneven pulse."; "Abnormal heart
  rhythms can occur, and they can be life threatening." Confirmed.
- Attempt to refute, 2017 ESC guideline on ST-elevation infarction (Ibanez et al., Eur Heart J; sections 4.3 and 8.3
  opened): "6-8% of patients still develop haemodynamically significant VT or VF during this phase"; "Sinus bradycardia is
  common in the first hours of STEMI, especially in inferior MI"; atrial fibrillation in "up to 21%"; "VT or VF may occur
  at the time of restoration of coronary blood flow (reperfusion arrhythmias)"; and "Many deaths occur very early after
  STEMI onset due to ventricular fibrillation". None of this contradicts "usually keeps beating"; it supports "usually".
- No source opened gives a typical heart rate during a heart attack. The row's statement to that effect stands.

Verdict: Confirmed. Three small changes:
1. Teacher guide: "the pulse can be fast, slow or uneven" (a slow pulse is common in the first hours; the row has only
   "fast or uneven").
2. The Claim sentence "No source read ... says what happens to the rate when the artery is reopened" can become: "At the
   moment of reopening rhythm disturbances can occur (ESC 2017); no source read gives a change of rate." This strengthens
   ruling (5): the warmer heartbeat after reopening must stay undescribed.
3. Source to add: Ibanez et al. 2017, sections 4.3 and 8.3.

What a physician could object to: a steady 70 per minute in a man with a freshly blocked left anterior descending artery is
untypical (pain and fear usually raise the rate). The row already treats it as a labelled simplification and forbids the tag
"unchanged"; that is sufficient. The 2023 ESC and 2025 ACC/AHA guidelines were not opened.

### F-165 Does the narrowed artery make a sound? - IMPRECISE

What the cited sources say:
- OpenStax 19.3 (opened): "The term murmur is used to describe an unusual sound coming from the heart that is caused by the
  turbulent flow of blood." Confirmed. (The row's quotation drops "The term ... is used to describe"; harmless.)
- Semmlow and Rahalkar 2007 (abstract opened): sounds from "turbulent blood flow through partially occluded coronary
  arteries"; "very faint and surrounded by noise"; "sophisticated signal processing techniques". Confirmed. The abstract
  does NOT say when in the heartbeat the sounds occur.
- Winther et al. 2016 (full text opened): the two earlier devices - "a sensitivity of 90 % and specificity of 58 %" and "a
  sensitivity of 71 %, specificity of 64 %". Confirmed. "Diastolic murmurs from post-stenosis coronary turbulence reported
  already in the 1960s" - this supports "during the relaxation phase". The study's own device: 228 patients analysed,
  sensitivity 76%, specificity 59%, area under the curve 72%.

Attempt to refute:
1. Is a narrowed coronary artery ever heard with a stethoscope? Yes, rarely.
   - Merck Manual Professional, "Cardiac Auscultation" (opened twice), table "Etiology of Murmurs by Timing", section
     "Continuous": the list includes "Proximal coronary artery stenosis". The page does not explain it further.
   - Winther 2016 cites Dock and Zoneraich 1967, "A diastolic murmur arising in a stenosed coronary artery" (Am J Med
     42:617-619). PubMed (records opened, no abstracts) also lists Cheng 1970, "Diastolic murmur caused by coronary artery
     stenosis" (Ann Intern Med 72:543-546); Sangster and Oakley 1973, "Diastolic murmur of coronary artery stenosis" (Br
     Heart J 35:840-844); Aintablian et al. 1975. Titles only: the papers themselves could not be opened, so how the murmur
     was heard and how often is not confirmed by this check.
   - Consequence: the teacher-guide sentence "Narrowed heart arteries are not heard with a stethoscope" and the reason "is
     not something a doctor hears in an ordinary examination" are true as a rule and false as an absolute.
2. Are the acoustic devices only "research and screening tools"? No longer. United States Food and Drug Administration,
   De Novo database, DEN190047 (opened): "CADScor System", classification name "coronary artery disease risk indicator from
   acoustic heart signals", regulation 870.1420, decision "granted" on 24 November 2020. (A CE mark of 2015 is reported by a
   search summary of a NICE briefing; the page returned an error.) "Moderate accuracy" stands (figures above).
3. Is the Reynolds argument sound? The numbers are right; the test is not.
   - Recomputed: 1,050 x 0.139 x 0.003 / 0.0035 = 125 upstream; throat of a 50% diameter narrowing 2 x 125 = 250; of a 70%
     narrowing 125 / 0.3 = 417; diastolic peak 308 / 125 = 2.46 times more (616 and 1,027). All as in the row.
   - But roughly 2,000 is the threshold for a long straight pipe. Behind a constriction the jet breaks up much earlier:
     Costa et al. 2022 (abstract opened) measured critical Reynolds numbers of "470 +/- 27.5 and 395 +/- 10" (blood and a
     water-glycerol mixture, steady flow, eccentric narrowing); Ahmed and Giddens 1983 (abstract opened) worked at
     "Reynolds numbers ... in the range 500-2000" with narrowings of "25, 50 and 75% area reduction" and found turbulence
     behind the tighter ones at the higher values. Neither abstract says on which diameter the Reynolds number is based, so
     the lesson's throat values cannot be placed exactly against them.
   - Consequence: "below the roughly 2,000 at which pipe flow turns turbulent ... turbulence is expected only behind severe
     narrowings" is not supported as argued. What can be said: at the lesson's own narrowing (29% of the diameter, throat
     Reynolds number 125 / 0.71 = 176 at mean flow and about 430 at the diastolic peak) the flow is at or below the lowest
     critical value found; behind a 50-70% narrowing disturbed flow at the diastolic peak cannot be excluded.

Verdict: Imprecise. The ruling (no murmur, whistle or hiss at any degree of narrowing; the three conditions on the flow
bed) is unaffected: it rests on "not a sign anyone relies on" and on "narrowing does not announce itself", both of which
hold. Replacement Claim text:

> A murmur is "an unusual sound coming from the heart that is caused by the turbulent flow of blood"; in the school
> textbook it is a matter of the heart valves. Disturbed flow past a narrowing of a coronary artery can make sounds too,
> mainly during the relaxation phase, but they are much fainter than those of arteries near the skin (such as the neck
> arteries) and are masked by the valve sounds. Heard with a stethoscope they are a rarity: a clinical manual lists
> narrowing of the first part of a coronary artery among the causes of a continuous murmur, and single cases of a diastolic
> murmur from a narrowed coronary artery have been published since 1967 - it is not a sign doctors look for or rely on.
> Finding the sounds otherwise needs sensitive sensors on the chest and signal processing; the devices built for it have
> moderate accuracy (sensitivity 90%, 71% and 76%, specificity 58%, 64% and 59% in three reports), and one of them has been
> authorised for clinical use in the United States since 2020 as an aid, not as a test on its own. No source read gives a
> degree of narrowing from which a coronary artery is "noisy". For the lesson artery the derived Reynolds number in the
> throat is about 250 (50% narrowing) or 420 (70%) at mean flow and about 2.4 times more at the diastolic peak; flow behind
> a narrowing becomes disturbed at Reynolds numbers of a few hundred (about 400-500 in one experiment), far below the
> roughly 2,000 of a straight pipe (F-047), so these values do not show the flow to be smooth. At the lesson's own
> narrowing (29%) the throat value is about 180 at mean flow.

Replacement teacher-guide sentence: "As a rule a narrowed heart artery cannot be heard with a stethoscope; a murmur from
one is a rarity and not a sign doctors rely on." The research and clinical devices stay unmentioned to students.

What a physician or physics teacher could object to: the absolute "not heard" (above); "research tools" (above); the 2,000
threshold applied to a jet behind a narrowing (above). A physics teacher may also note that the approved bed behaviour
(band narrowing as the channel narrows) is the opposite of what faster flow would do to real flow noise; the row already
labels it a sonification of the gauge, which is enough as long as no text says "you can hear the narrowing".

### F-166 What can be heard of flowing blood, and with what - IMPRECISE

What the cited sources say:
- OpenStax 20.2 (opened): "Turbulent blood flow through the vessels can be heard as a soft ticking while measuring blood
  pressure"; "Initially, no sounds are heard since there is no blood flow through the vessels"; "blood is able to flow
  freely through the brachial artery and all sounds disappear". All three quotations confirmed.
- MedlinePlus "Doppler Ultrasound" (opened; last updated 13 November 2026): "The sound waves bounce off red blood cells in
  your bloodstream."; "You may hear whooshing sounds as the ultrasound device picks up the echoes". Confirmed. The page says
  nothing about pitch or frequency; that the whoosh is made by the device is the row's reading, and it is the right one: a
  physiology-methods paper (Herr et al. 2010, abstract opened) speaks of "audio signals from a clinical Doppler ultrasound
  imaging system". A physics-textbook sentence that the frequency difference between sent and returned ultrasound falls in
  the audible range was sought and not opened (site did not answer).

Attempt to refute "No one can listen from inside an artery" and "No source was found for a sound recording made inside an
artery":
- Intracardiac phonocardiography records sound with a microphone on a catheter inside the heart and the great vessels.
  Kambe et al. 1978 (Am Heart J 96:512-517; abstract opened): 18 patients; the murmurs "originated in the aorta, the
  pulmonary artery, and the outflow tract" of the right ventricle - loudest in the aorta near the valve in 14. Sabbah et
  al. 1980 (abstract opened): "Intracardiac sound was measured in six dogs", murmur "distal to the aortic valve". Shaver
  et al. 1986 (abstract opened): "Intracardiac sound and pressure recordings from high fidelity catheter-tipped
  micromanometers". A PubMed search returned 35 records for this family of terms.
- Among the twelve abstracts opened, none recorded sound inside a coronary artery. "No recording inside a coronary artery
  was found" is what can be said; "does not exist" is still a negative and is not claimed.

Verdict: Imprecise in one sentence of the Claim and in how far the student line reaches. Replace the last Claim sentence
"No source was found for a sound recording made inside an artery" by:

> Sound has been recorded inside the heart and the largest arteries (aorta, pulmonary artery) with microphones on
> catheters (intracardiac phonocardiography; 18 patients in one study read). No recording made inside a coronary artery was
> found.

Student line: "No one can listen from inside an artery. Every sound here is made by the computer; none was recorded in a
body." The second sentence is true and is the one that matters. The first is true of a person and is safer as "No person
can sit inside an artery and listen." Either form is acceptable if the teacher guide adds: "Doctors have recorded sounds
inside the heart and the largest arteries with microphones on catheters; the sounds of this lesson are not such recordings."

Teacher-guide sentence "freely flowing blood is silent to the stethoscope": supported by OpenStax for the arm artery. Two
refinements a physician would ask for: write "smoothly flowing"; and the list of what a doctor hears is incomplete -
murmurs at narrowed or leaking valves and sounds over narrowed neck arteries are also turbulent flow heard with a
stethoscope (the row F-165 itself names the neck arteries). Suggested: "... smoothly flowing blood is silent to the
stethoscope; turbulent flow, for example at a narrowed valve, can be heard."

Not checked: whether the cuff sounds are caused by turbulence or by the artery wall snapping open (the textbook says
turbulent flow; the row quotes the textbook correctly).

## Time-lapse arithmetic (F-153, F-154)

Constants: 1 year = 365.25 x 86,400 s = 31,557,600 s.

### F-153 (Scene 2)

- The row: 37 years in 300 s = 37 x 31,557,600 / 300 = 3,892,104, "3.9 million times", 1 s = 37 x 365.25 / 300 = 45.05 days.
  The arithmetic is right. The rolling figure is right too (5-50 um/s x 20,000 = 0.1-1 m/s).
- SCENES: Scene 2 has a budget of 360 s and steps that sum to 290 s, but the age clock runs ONLY while a dial step plays:
  S2-03 (one step, mark 1 to 2), S2-05 (two steps, to marks 3 and 4), S2-06 (one step, to mark 5). SCENES gives five marks
  without ages and gives no run length. S1 part F.2 sets the ages 15 / 25 / 35 / 45 / 52 and uses 6 s per step (both design
  choices).

| Reading | Years | Seconds | Factor | 1 second = |
|---|---|---|---|---|
| F-153 as written | 37 | 300 | 3.89 x 10^6 | 45 days |
| Lower bound from SCENES: the run fills the whole step budget of S2-03 | 10 | 25 | 1.26 x 10^7 | 0.40 years (146 days) |
| Lower bound: S2-05 | 20 | 45 | 1.40 x 10^7 | 0.44 years (162 days) |
| Lower bound: S2-06 | 7 | 25 | 8.84 x 10^6 | 0.28 years (102 days) |
| Lower bound: the three steps together | 37 | 95 | 1.23 x 10^7 | 0.39 years (142 days) |
| S1 design, a 10-year step | 10 | 6 | 5.26 x 10^7 | 1.67 years (20 months) |
| S1 design, the last step (45 to 52) | 7 | 6 | 3.68 x 10^7 | 1.17 years (14 months) |
| S1 design, all four runs | 37 | 24 | 4.87 x 10^7 | 1.54 years |
| S2-07 redraw of the second path (a diagram, not the scene) | 37 | 5 | 2.34 x 10^8 | 7.4 years |

- S1 I-02 ("ten years in a 6 s step is 5.3 x 10^7, 1 second = 1.7 years") is confirmed: 315,576,000 / 6 = 52,596,000.
- No reading of SCENES gives "about 4,000,000x, 1 second = 45 days": even the most generous one is 2.3 to 3.6 times
  larger, the S1 design 9.5 to 13.5 times larger.
- What the row should carry: the formula, with one worked example marked as an example.
  `A = years covered by the dial step x 31,557,600 / seconds the run lasts`; label "1 second = (years / seconds) years".
  At the S1 design: "Time-lapse about 50 million times FASTER: 1 second = 20 months" for the three 10-year steps. To keep
  ONE label for all four runs the last run should last 7 / 10 of the others (4.2 s for 7 years at 6 s per decade);
  otherwise the last run reads "about 37 million times: 1 second = 14 months". The redraw of S2-07 is a diagram inside a
  panel and should not carry the scene's time-lapse label.
- Dependents in FACTS.md that repeat the old number: the simplification table row 13 ("37 years of plaque growth in about
  5 minutes ... 1 second = 45 days"), the sim-parameter list ("F-153 age clock: 37 years in 300 s = 3.9 million times
  faster"), coverage row FN-25 (already says "recompute for the authored step length").

### F-154 (Scene 3)

1. Platelet capture: under 2 ms x 1,000 = 2 s; x 5,000 = 10 s. Right, and it follows the slow-motion constant.
2. Clot replay: 17 min x 60 / 60 s = 17. The arithmetic is right; no step of SCENES lasts 60 s. In SCENES the replay is
   split: S3-04 (DEEPEN, step budget 35 s) and S3-05 (step budget 30 s = 2 s press + 8 s fall and quiet + two caption
   pages). The only animation length SCENES states is "about 4 s" for the fall of the flow bar. S1 F.3 assigns the
   laboratory times (F-103): pale clot 1 to 7.6 min (6.6 min) in S3-04, red clot 7.6 to 17 min (9.4 min) in S3-05, and
   assumes 12 s and 15 s of animation.

| Reading | Laboratory time | Seconds shown | Factor |
|---|---|---|---|
| F-154 as written | 17 min | 60 | 17 |
| S1 at exactly 17x (check) | 1 + 6.6 + 9.4 min | 3.5 + 23.3 + 33.2 = 60 | 17 |
| S1 animation lengths, S3-04 | 6.6 min | 12 | 33 |
| S1 animation lengths, S3-05 | 9.4 min | 15 | 37.6 |
| S1 animation lengths, both stages | 16 min | 27 | 35.6 |
| Lower bound: animation fills the whole step, S3-04 | 6.6 min | 35 | 11.3 |
| Lower bound: animation fills the whole step, S3-05 | 9.4 min | 30 | 18.8 |
| Upper end: the red stage plays inside the 4 s fall of S3-05 | 9.4 min | 4 | 141 |
| S3-04 dropped by the pace keeper, its content folded into S3-05 | 16 min | 15 | 64 |

   S1 I-03 (33 and 38, label "about 35x") is confirmed for its assumed lengths. The factor differs by stage, by route (the
   pace keeper can drop S3-04) and by whatever lengths the animator finally authors, and can lie anywhere between about 11
   and about 140. The row should carry the formula: `A = laboratory minutes covered x 60 / seconds of animation`, computed
   per stage from the authored lengths. One label for both stages ("Replay, about 35x FASTER ...") is honest only if the
   two factors are within about 10% of each other: with 12 s for the pale stage the red stage needs 9.4 / 6.6 x 12 = 17 s.
3. Muscle clock: 6 h x 3,600 / 60 s = 360. The arithmetic is right; SCENES has no such run. In S3-06 the student turns the
   clock dial three times and RC-16 forbids a running counter; S1 lists "no automatic rate". The sentence "6 hours in 60 s
   is 360 times faster" should be removed; the label "Time-lapse: hours ..." carries no factor and is fine as it stands
   (better: "Clock turned by hand: hours").
- Dependents in FACTS.md that repeat the old numbers: F-103 lesson-use cell ("Here it is shown in 60 seconds"), the
  simplification table rows 20 ("shown in about 60 s ... about 17x FASTER") and 23 ("shown in about a minute"), the
  sim-parameter list ("clot replay 17x faster; muscle time-lapse 360x faster for 6 h in 60 s"), the label text in F-154.

## Claims table

| id | claim | source (all opened 2026-12-03 unless marked) | verdict |
|---|---|---|---|
| CL-01 | OpenStax 19.3 gives 100 ms, 270 ms, 430 ms and no sum, no rate, no sound-to-sound interval | OpenStax 19.3 | Confirmed |
| CL-02 | Healthy adults: isovolumic contraction 41 / 38 ms, ejection 296 / 286 ms (women / men) at 63 per minute; corrections 1.51 / 1.38 and 0.18 / 0.15 ms per beat per minute | Alhakak et al., PMC11946970 (first 100,000 characters) | Confirmed (one reading) |
| CL-03 | Valve closure to valve closure at 70 per minute: 327 ms women, 313 ms men | derived from CL-02 by this checker | Derived; checked against the measured table at 63 per minute |
| CL-04 | Second sound "approximately 300 ms" after the first; first sound lasts 140 ms | Giordano and Knaflitz 2019, PMC6515005 (citing a textbook) | Confirmed as quoted; secondary |
| CL-05 | S1 "has a high pitch"; "diastolic sounds are low-pitched ... softer ... longer", list headed by S2 | Merck Manual Professional, Cardiac Auscultation | Confirmed (read twice) |
| CL-06 | "The heart usually doesn't stop beating during a heart attack"; "fast or uneven pulse" | AHA page; MedlinePlus 000195 | Confirmed |
| CL-07 | 6-8% significant VT or VF; sinus bradycardia common in the first hours, especially inferior infarction; VT or VF may occur at reperfusion | Ibanez et al. 2017, sections 4.3, 8.3 | Confirmed |
| CL-08 | Device figures 90 / 58 and 71 / 64; own device 76 / 59, AUC 72%, 228 patients | Winther et al. 2016, PMC4737789 | Confirmed |
| CL-09 | "Proximal coronary artery stenosis" is listed as a cause of continuous murmur | Merck Manual Professional, table "Etiology of Murmurs by Timing" | Confirmed (read twice) |
| CL-10 | Case reports of a diastolic murmur from a narrowed coronary artery exist (1967, 1970, 1973, 1975) | PubMed records 6023006, 5437638, 4542336, 1057075 (titles only); Winther 2016 reference 2 | Confirmed that they exist; content Unverifiable |
| CL-11 | CADScor System: FDA De Novo granted 24 November 2020 | FDA De Novo database, DEN190047 | Confirmed |
| CL-12 | Critical Reynolds number behind a narrowing about 400-500 (one experiment); post-stenotic turbulence studied at 500-2,000 | Costa et al. 2022, PMID 34505131; Ahmed and Giddens 1983, PMID 6619168 (abstracts) | Confirmed as quoted; definition of the Reynolds number not in the abstracts |
| CL-13 | Sound recorded by catheter inside the aorta and pulmonary artery in 18 patients | Kambe et al. 1978, PMID 696570 (abstract) | Confirmed |
| CL-14 | Korotkoff and Doppler quotations of F-166 | OpenStax 20.2; MedlinePlus Doppler Ultrasound | Confirmed |
| CL-15 | Left coronary flow "peaks during diastole"; left main stem "predominantly diastolic"; about 80% diastolic | Davies 2006, Hadjiloizou 2008 (abstracts); Goodwill 2017 (first part) | Confirmed; "early" diastole not in the passages read |

## Sources read

"Page" = the page or record itself was fetched and questioned; "summary" = only a search-engine summary was seen. All on
2026-12-03.

| Source | URL | Read as |
|---|---|---|
| OpenStax Anatomy and Physiology 2e, 19.3 Cardiac Cycle | https://openstax.org/books/anatomy-and-physiology-2e/pages/19-3-cardiac-cycle | page |
| OpenStax Anatomy and Physiology 2e, 20.2 Blood Flow, Blood Pressure, and Resistance | https://openstax.org/books/anatomy-and-physiology-2e/pages/20-2-blood-flow-blood-pressure-and-resistance | page |
| Alhakak et al., Age- and sex-based normal reference ranges of the cardiac time intervals: the Copenhagen City Heart Study, Clin Res Cardiol 114:430-442 (online 2023) | https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pmc&id=11946970 | page (full text, first 100,000 of 133,864 characters) |
| Giordano and Knaflitz, A Novel Method for Measuring the Timing of Heart Sound Components through Digital Phonocardiography, Sensors 2019;19:1868 | https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pmc&id=6515005 | page (full text, first 100,000 characters, read twice) |
| Liu et al., An open access database for the evaluation of heart sound algorithms, Physiol Meas 2016;37:2181-2213 | https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pmc&id=7199391 | page (first part) |
| Merck Manual Professional, Cardiac Auscultation (full review April 2025) | https://www.merckmanuals.com/professional/cardiovascular-disorders/approach-to-the-cardiac-patient/cardiac-auscultation | page (two readings) |
| Healio, Heart Sounds Topic Review (teaching page; pointer only) | https://www.healio.com/cardiology/learn-the-heart/cardiology-review/topic-reviews/heart-sounds | page |
| Binks, Cardiovascular Pathophysiology for Pre-Clinical Students, 5.1 Heart sounds and murmurs (open textbook; nothing on S1 against S2) | https://med.libretexts.org/Courses/Virginia_Tech_Carilion_School_of_Medicine/Cardiovascular_Pathophysiology_for_Pre-Clinical_Students_(Binks)/05%3A_Heart_Sounds_and_Murmurs/5.01%3A_Heart_sounds_and_murmurs | page |
| Goodwill et al., Regulation of Coronary Blood Flow, Compr Physiol 2017;7:321-382 | https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pmc&id=5966026 | page (first 100,000 of about 1,160,000 characters) |
| Davies et al. 2006, Circulation 113:1768-1778 | https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pubmed&id=16585389&rettype=abstract&retmode=text | abstract |
| Hadjiloizou et al. 2008, Am J Physiol Heart Circ Physiol 295:H1198-H1205 | https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pubmed&id=18641272&rettype=abstract&retmode=text | abstract |
| American Heart Association, Heart Attack and Sudden Cardiac Arrest Differences (reviewed 11 Dec 2024) | https://www.heart.org/en/health-topics/heart-attack/about-heart-attacks/heart-attack-or-sudden-cardiac-arrest-how-are-they-different | page |
| MedlinePlus Medical Encyclopedia, Heart attack (reviewed 14 July 2024) | https://medlineplus.gov/ency/article/000195.htm | page |
| Ibanez et al., 2017 ESC Guidelines for acute myocardial infarction with ST-segment elevation, Eur Heart J 39:119-177 | https://academic.oup.com/eurheartj/article/39/2/119/4095042 | page (characters 0-100,000 and 150,000-250,000 of 316,400) |
| Semmlow and Rahalkar 2007, Annu Rev Biomed Eng 9:449-469 | https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pubmed&id=17425468&rettype=abstract&retmode=text | abstract |
| Winther et al. 2016, Int J Cardiovasc Imaging 32:235-245 | https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pmc&id=4737789 | page (full text) |
| PubMed records: Dock and Zoneraich 1967; Sangster and Oakley 1973; Cheng 1970; Aintablian et al. 1975 | https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pubmed&id=4542336,6023006&rettype=abstract&retmode=text and the same with id=1057075,5437638 | citation records only (no abstracts exist) |
| FDA De Novo database, DEN190047, CADScor System | https://www.accessdata.fda.gov/scripts/cdrh/cfdocs/cfpmn/denovo.cfm?id=DEN190047 | page |
| Ahmed and Giddens 1983, J Biomech 16:505-516; Giddens et al. 1976 | https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pubmed&id=6619168,1277401,4748502,4732939&rettype=abstract&retmode=text | abstracts |
| Costa et al. 2022, J Biomech Eng 144:031008; Jain 2020; Ghalichi et al. 1998; Jones and Fronek 1988 | https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pubmed&id=34505131,31359287,10474655,3253276&rettype=abstract&retmode=text | abstracts |
| MedlinePlus Medical Test, Doppler Ultrasound (updated 13 Nov 2026) | https://medlineplus.gov/lab-tests/doppler-ultrasound/ | page |
| Herr et al. 2010, Am J Physiol Heart Circ Physiol (Doppler audio signals) | https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pmc&id=2867441 | abstract |
| Kambe et al. 1978, Am Heart J 96:512-517; Sabbah et al. 1980, Am Heart J 100:77-80; ten further records on intracardiac phonocardiography | https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pubmed&id=696570,7189957&rettype=abstract&retmode=text | abstracts |
| NICE Medtech innovation briefing MIB174 (CE mark of the acoustic device) | https://www.nice.org.uk/advice/mib174/chapter/Regulatory-information | summary only (page returned an error) |
| Review said to give S1 20-150 Hz, 70-150 ms and S2 50-250 Hz, 60-120 ms | not identified | summary only; not used |

## Open questions / not found

- Could not be opened (access refused, verification page or no answer): Weissler et al. 1968 and Lewis et al. 1977
  (the classical regression equations of the systolic time intervals, Circulation); NCBI Bookshelf (StatPearls "Physiology,
  Heart Sounds"; Walker's "Clinical Methods", chapters on the first and second heart sound); the Virginia Tech pressbooks
  copy; the full text of Sangster and Oakley 1973 and Dock and Zoneraich 1967; the FDA decision summary (PDF fetched but not
  readable here); a university page on Doppler physics; Ramanathan and Skinner 2005 (paywall); the 2023 ESC and 2025 ACC/AHA
  guidelines (not attempted).
- Not found in anything opened: a textbook sentence comparing the pitch, length and loudness of the two heart sounds in
  normal hearts (F-163); a typical heart rate during a heart attack; how often a coronary murmur is heard; the Reynolds
  number, with its definition, at which flow behind a coronary narrowing turns turbulent in pulsing flow; a sound recording
  from inside a coronary artery; the words "early diastole" for the peak of left coronary flow.
- The interval of CL-03 comes from valve movements seen by ultrasound, in a Danish adult population; the lesson's patient
  is one invented man. The number is a population mean, not a constant.

## Review notes (domain agent)

Pending: biomedical-content-expert.
