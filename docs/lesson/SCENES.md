# SCENES - scene-by-scene step list, completion conditions and timing (owner: lesson-designer)

Status of this file: DRAFT for GATE 1 (T-004 step 3). Parts done: conventions, A, B, C (all scenes and both calm pauses), D, E, F, G, H - complete, not yet reviewed (reviews owed: biomedical-content-expert, xr-interaction-engineer, qa-verifier).
Written: 2026-12-03 (started 13:29 +0800). Nothing here is implemented; nothing in `src/` changes before GATE 1 (D-004).

What this document is: the learning design of the lesson, step by step, with a reason for every step. Code and
`docs/content/SCRIPT.md` will cite the step ids (`S1-03`). What it is not: the final student text (that is SCRIPT.md, Mongolian,
after biomedical review) and not a source of facts (that is `docs/content/FACTS.md`).

Inputs: `docs/CONCEPT.md` (written before the research), the design defaults Q-08..Q-34 in `docs/agent/BACKLOG.md`, and the
fact-checked reports R1, R2, R4, R6. R5 and R7 are not fact-checked: ideas taken from them are marked "idea from R5 / R7"
and are not facts.

## Conventions used in every part

Placeholders (no medical number or Mongolian term is written in this document):

- `[FACT: FN-xx short description]` = a number or claim that FACTS.md must supply. FN-xx is this document's need id; the
  full list is in part H ("Placeholder index"). The script writer binds each FN to a FACTS row (`F-xxx`).
- `[TERM: english term]` = a Mongolian term that GLOSSARY.md must supply. "(PROVISIONAL)" marks the five words that wait
  for the human reviewers (BACKLOG Q-31); "(extension)" marks a scientific name beyond the grade 9 textbook (Q-32).

Step ids: `S<scene>-<nn>`, stable. Calm pauses are `C1-01` and `C2-01`. A step that is removed keeps its number retired;
new steps get new numbers. Object names in completion conditions (`Cockpit_*`, `Cell_*`, `Artery_*`, `UI_*`) follow the
naming rule of `AGENTS.md`; the exact names are proposals for the code owners.

Step tiers (the mechanism behind the short route and behind pacing):

| Tier | Meaning | Full lesson (40 min) | Short route (stations) | 80-minute version | Dropped by the pace keeper |
|---|---|---|---|---|---|
| SHORT | The spine of the story; fits a 12-minute station round | yes | yes | yes | never |
| MAIN | Needed for an outcome of the full lesson | yes | no (the stations cover it on paper or on a laptop) | yes | never |
| DEEPEN | Deepens an outcome; the lesson still makes sense without it | yes | no | yes | yes, when the student is behind |
| EXTRA | Bonus observation | only if the student is at least 30 s ahead of the scene budget | no | yes | - |

Pace keeper (reason: a class of thirty never moves at one speed, and a teacher cannot help thirty headsets at once): the
app compares the student's elapsed time with the scene budget. A student who is ahead is offered EXTRA steps, so nobody
waits idle. A student who is more than 90 s behind at a scene boundary gets the next scene without its DEEPEN steps
(S1-05, S1-07, S3-04, S4-02: 120 s in all). Recaps, predictions that an outcome depends on, and everything in Scene 2
are never dropped: the slowest student needs them most. The pace keeper never completes a step for the student: it only
decides which steps are offered. What was not offered is written to the log as "not offered", never as "failed".

Input vocabulary (all of it works with ONE controller in EITHER hand; RU-12: controller ray and trigger, no dwell, no
hand tracking, no head ray):

| Word in the step tables | What the student physically does |
|---|---|
| aim + trigger | Points the ray at a target of 3 degrees or more (RU-11) and presses the trigger |
| dial step | aim + trigger on the next mark of a cockpit dial; one press = one mark. Gripping and turning the dial is an equivalent alternative (open question G-03) |
| hold | aim + trigger held down; releasing stops. A "tap instead of hold" option exists in the menu for students who cannot hold |
| scan | aim + trigger on a cell; the nearest cell inside a small cone round the ray is outlined first, so the student does not have to track it exactly. The scanned cell appears as a STILL copy on the cockpit scan plate (RU-13: no text on moving objects) |
| choose | aim + trigger on one answer button |

The dials and the scan plate sit in the middle of the cockpit console, so neither hand is favoured (this replaces the
concept's "left hand dial, right hand scanner").

Rules that hold for every step (so the step tables do not repeat them):

1. A step completes only by the deliberate action in its "does" column. Nothing completes by looking, by waiting or by
   being near something.
2. Hint ladder: after 15 s without the action a text hint appears on the panel; after 30 s the target is outlined and
   pulses (shape and sound, not colour alone). The numbers are starting values (open question G-12).
3. "Skip step" and "Back to menu" are always visible and never cover the task. Skip marks the step `skipped` in the log,
   puts the scene into the state the step would have produced, and still shows the step's takeaway line. The "skip"
   column says what state that is.
4. The calm view (RC-12) is one press away in every step, on the same control. It hides all moving content, lowers the
   sound and keeps the lesson state. Leaving it returns to the start of the current step.
5. Panel text budget (Q-26, RU-06): at most 3 lines of about 45 characters. A longer thought is split over pages; the
   student turns the page with aim + trigger. One idea per panel (RU-15); at most one new term per panel.
6. Wrong answers: a prediction is never right or wrong when it is made; every choice completes the prediction step. In
   a classification task the first choice is recorded; after a wrong choice the panel shows the feature to look for and
   the student chooses again. After two wrong choices the wrong buttons are dimmed. There is no fail state.
7. Predict-then-test protocol: (a) the question appears before the scene shows the answer; (b) the student commits by
   choosing; (c) the choice is locked and written to the medic's log; (d) the student performs the test; (e) the panel
   shows "You predicted ... / You saw ..." side by side, with no judgement word. Recorded: the option chosen, never a
   response time.
8. Recap protocol (RU-15; the one rule in R4 with evidence from this age group, CL-60): Scenes 1 to 4 each end with a
   recap that the student triggers: a one-sentence takeaway with one gap, three words to choose from, then "save to
   log". Scene 0 teaches controls and has nothing to recap; Scene 5 is the recap of the whole lesson.
9. Label strip: a fixed strip on the cockpit always shows magnification, scale bar, time mode, cell thinning and any
   exaggeration in force. Each scene section gives the strip's state.
10. No narration is assumed (Q-27: text first). If narration is added later it says the panel's idea and is silent
    while the student aims or scans.
11. Feedback wording is encouraging and blames nobody: not the student for a wrong guess, not the patient for his life.

## A. Learning outcomes

Curriculum anchor (R6, fact-checked; read by eye in the 2019 programme, printed p. 72, and in the 2021 assessment book
«Суурь, бүрэн дунд боловсролын хичээл, сургалтын үр дүнг үнэлэх шалгуур. Биологи», printed p. 41):

- Objective Б9.2и: «Зүрхний титэм судас нарийсах өвчний шалтгааныг тодруулан ойлгож, түүнээс урьдчилан сэргийлэх
  боломжуудыг таамаглан хэлэлцэх» (understand the causes of the disease in which the heart's coronary arteries narrow,
  and discuss ways of preventing it). Textbook: «Биологи IX» (3rd edition, 2019), section 2.4.2, pp. 52-56.
- Claimed in part only: Б9.2к «Цусны зөөвөрлөх үүргийг нарийвчлан задлан шинжлэх» (the clotting and defence roles of
  blood cells; not gas transport, not blood-test reading). Revision, not claimed as new: Б8.2ж, Б7.2ж.
- Not claimed: Б9.2з, Б8.2з, any code of the subject «Эрүүл мэнд».

Assessment-book criterion for Б9.2и, printed pp. 44-45 (level header «Гүйцэтгэлийн түвшин I / II / III / IV» on p. 44),
criterion А «Зүрхний титэм судас нарийсах өвчний үүсэх шалтгаан, урьдчилан сэргийлэх арга замыг тодорхойлдог»:

| Level | Mongolian wording as printed | English gloss |
|---|---|---|
| I | «Зүрхний титэм судсыг зурагт зааж, үүргийг тодорхойлдог» | Points to the coronary arteries in a picture and states their function |
| II | «Хүний амьдралын буруу хэвшил болон удамшлаас шалтгаалан зүрхний титэм судас нарийсах өвчин үүсдэг болохыг жишээгээр тайлбарладаг» | Explains with examples that the disease arises from unhealthy habits and from heredity |
| III | «Зүрхний титэм судасны нарийсал өвчнөөр өвдөхөд хүний биед гарах үр дагаврыг тайлбарлаж, түүнээс урьдчилан сэргийлэх арга замыг үнэлдэг» | Explains the consequences for the body and evaluates ways of prevention |
| IV | «Зүрхний титэм судасны нарийсал өвчний талаарх тоо баримт бүхий мэдээлэлд дүгнэлт хийж, график, хүснэгт хэлбэрээр илэрхийлдэг» | Draws conclusions from numerical information about the disease and shows them as a graph or table |

Criterion А for the blood cells (same pages), used for outcome LO2: level I «Цусны эсүүдийг зургаас таньж, эс тус бүрийн
өвөрмөц онцлогийг тоочдог» (recognises the blood cells in a picture and lists the features of each); level II «Цусны
эсүүдийн зөөвөрлөх, бүлэгнүүлэх, дархлааны үүргийг дүрслэн тодорхойлдог» (describes their transport, clotting and immune
roles); level III «Цусны эсүүдийн үүргийг окси болон карбоксигемоглобин, цус бүлэгнэх, фагоцитоз зэрэг нэр томьёог
оролцуулан тайлбарладаг» (explains the roles using terms such as clotting and phagocytosis). The lesson uses only
«цус бүлэгнэх» and «фагоцитоз» from level III; it does not teach the haemoglobin terms (and R6 flags the textbook's use
of «карбоксигемоглобин» for biomedical review).

The outcomes. Each is worded as something a teacher can see or read. "Taught" = where the student meets it; "checked" =
where the student must produce it. Paper items Q1-Q6 are the pre / post questions of part E.

| # | After the lesson the student ... | Objective and criterion level | Taught in | Checked in | In the grade 9 textbook? |
|---|---|---|---|---|---|
| LO1 | points to the coronary arteries on a heart, picks out the one this lesson is about, and says what they do for the heart muscle | Б9.2и, level I | S0-04 | S4-01, S4-03 (finds the same artery again on the X-ray picture); paper Q1 | Yes (pp. 52-54). The name of the single artery is an extension |
| LO2 | tells a red cell, a platelet and a white cell apart by shape and gives one job of each (carrying, clotting, defence) | Б9.2к in part: blood-cell criterion А, levels I-II; revision of Б7.2ж | S1-02 to S1-06 | S3-02, S3-03 (uses it to predict and identify the first cell at the crack); paper Q2 | Yes (pp. 57-63). Extension inside it: the scale statement and "blood is crowded, this view is thinned" (S0-05, S1-07) |
| LO3 | explains in the right order, in their own words, how a fatty deposit forms INSIDE the artery wall over decades (fat enters the wall, white cells follow and stay, the deposit grows outward first, the channel narrows late), and gives at least two habits and heredity as causes | Б9.2и first half, level II | S2-01 to S2-07 | S2-08, S5-01; paper Q3 and the open question Q6 | Yes, simplified (pp. 54-55). Extension: growth inside the wall with the channel preserved; the named cell types |
| LO4 | explains what follows when the deposit breaks open: platelets stick first, fibrin threads and red cells make a clot, the blood stops, and the heart muscle beyond it begins to die after `[FACT: FN-33 muscle injury timeline]` and goes on dying for hours | Б9.2и, level III (consequences); blood-cell criterion А, level III terms «цус бүлэгнэх», «фагоцитоз» | S3-02 to S3-06 | S3-07, S5-01; paper Q4 and Q6 | Yes for the sequence (pp. 55, 62-63). The timeline corrects the textbook's 20-minute sentence (p. 56): teacher note needed |
| LO5 | judges what lowers the risk and what to do in the first minutes: chooses changes that slow the deposit, says which cause cannot be changed, and says "call `[FACT: FN-35 emergency number]` at once" with a reason; reads a small table of real numbers and draws one conclusion from a graph | Б9.2и second half, level III (evaluates prevention); level IV through the paper task only | S2-07, S3-06, S4-07 | S5-02, S5-03; paper Q5; the data-to-graph task (homework in the 40-minute plan) | Prevention: yes (pp. 53, 56). The emergency call was not found in the textbook pages read: extension. Level IV is NOT reached inside the headset |
| LO6 (extension) | describes how a thin tube, a balloon and a mesh tube reopen the artery, and what they do not do (the deposit stays in the wall; dead muscle becomes scar) | none in grade 9; taught in «Биологи XI» p. 86 | S4-01 to S4-07 | S4-07, S4-08; optional paper item | No: beyond grade 9 |

Why these six and not more: Б9.2и has two halves (causes, prevention) and four criterion levels. LO1, LO3, LO4 and LO5
cover levels I to IV one by one; LO2 is the prior knowledge the story needs and the part of Б9.2к the lesson can
honestly claim; LO6 is the reason to be in a headset at the end (the student's own hands reopen the artery) and is
marked as extension so that no teacher is told it is examinable in grade 9.

The mission sentence ("explains in their own words how a plaque forms and why a heart attack happens") is LO3 + LO4. It
is measured by the open paper question Q6 with a rubric tied to levels I-III (part E), not by a click in the headset:
a click can show recognition, only the student's own sentences show explanation.

## B. Time plan

A lesson is 40 minutes (2019 study plan, order А/491; Q-30). Headset time is at most 30 minutes (Q-25, RC-13); this plan
uses 28. Flow is on screen for at most 10 minutes without a calm pause (RC-13 allows 15).

### B.1 The 40-minute lesson, one headset per student (design case, Q-01)

The lesson before (5 minutes at its end, not part of the 40): the teacher announces the topic and that a headset is used
(content notice, R6 recommendation 8), asks privately who gets travel sick or has migraines (R4), and hands out
worksheet side A with the pre-questions Q1-Q6 (part E).

| Class minute | Where | What happens | Headset minutes used |
|---|---|---|---|
| 0:00-1:00 | Class screen | Hook: the patient story as one picture and one question: a man of 52 has chest pain at work - what is happening inside the artery of his heart? | 0 |
| 1:00-2:00 | Class screen | Pre-training: four pictures with their names (red cell, platelet, white cell, artery wall with its channel). Reason: names learned before the headset leave attention free inside it (idea from R5, not fact-checked) | 0 |
| 2:00-3:00 | Class | The two controls (trigger, calm-view button), "take the headset off if you feel unwell", what will be seen (a deposit breaks, a clot forms, the patient is treated and lives). Headsets on | 0 |
| 3:00-7:00 | VR, Scene 0 | Fit check (S0-01, includes putting the headset on), controls, calm-view rehearsal, find the artery on the heart, first prediction, magnification dial down to cell scale | 4 |
| 7:00-12:00 | VR, Scene 1 | Healthy flow in the artery | 9 |
| 12:00-13:00 | VR, calm pause 1 (C1-01) | Shutters closed, nothing moves; one thinking prompt | 10 |
| 13:00-19:00 | VR, Scene 2 | The deposit over decades | 16 |
| 19:00-23:00 | VR, Scene 3 | From crack to clot | 20 |
| 23:00-24:00 | VR, calm pause 2 (C2-01) | Shutters closed; the magnification changes behind them | 21 |
| 24:00-29:00 | VR, Scene 4 | Tube, balloon, mesh tube | 26 |
| 29:00-31:00 | VR, Scene 5 | Debrief in the headset, medic's log | 28 |
| 31:00-33:00 | Class | Headsets off. Two minutes of talk in pairs: what did you see, how did it feel (R4 Q11) | - |
| 33:00-36:00 | Class, worksheet side B | Task 1: four empty boxes - draw or write, in your own words, how the heart attack happened | - |
| 36:00-39:30 | Class, worksheet side B | Post-questions Q1-Q6 (the same concepts as side A) | - |
| 39:30-40:00 | Class | Homework: the data-to-graph task (criterion level IV); worksheets collected | - |

Hard stops built into the app (teacher can change them before the lesson): at 28 minutes of headset time the cockpit
shows "last scene"; at 30 minutes the app goes to the calm view with the "take off your headset" panel and saves the
state. This is a safety limit, not a step completion: unfinished steps are logged as "not reached".

What does not fit into 40 minutes and where it went: the data-to-graph task (level IV) is homework; the "heart-friendly
day" task of the concept is dropped from the core plan and returns in the 80-minute version; the pre-questions moved to
the lesson before.

### B.2 Station rotation with few headsets (short route)

Works in one lesson when there is one headset for every three students (for example 10 headsets, 30 students). Three
groups, three stations, three rounds of 12 minutes; the teacher's introduction (B.1, minutes 0:00-3:00) is the same and
shows the whole four-picture story first, because the groups meet the stations in different orders.

| Class minute | What |
|---|---|
| 0:00-3:00 | Introduction as in B.1; groups go to their first station |
| 3:00-15:00 | Round 1 |
| 15:00-27:00 | Round 2 |
| 27:00-39:00 | Round 3 |
| 39:00-40:00 | Homework set; worksheets collected. The whole-class talk moves to the start of the next lesson |

| Station | Who is there | What they do | Outcomes |
|---|---|---|---|
| A. Headset (short route: 9 min 35 s of steps, about 45 s to put the headset on, about 40 s to take it off and wipe it, 1 minute of slack) | one group, one headset each | SHORT steps only: Scene 0 (S0-01, S0-03, S0-06), Scene 1 (S1-01, S1-02, S1-03, S1-06, S1-09), a one-panel bridge "forty years later" (S2-90), Scene 3 (S3-01, S3-02, S3-03, S3-05, S3-06), Scene 4 (S4-03 with one fork, S4-04, S4-05, S4-06), then the log and its code (S5-04). No calm pauses (under 10 minutes on the head; flow on screen about 5) | LO2, LO4, LO6 |
| B. The deposit over forty years | one group at a laptop running the same build in desktop mode (mouse), or with printed picture cards if there is no laptop | One student drives Scene 2 with the mouse; the others commit the prediction P2 on paper before the dial is turned, then fill in the wall drawing on the worksheet. With cards: put five cross-sections (ages 15 to 52) in order and mark where the channel first narrows | LO3 |
| C. The doctor's card | one group at their desks | Count the pulse at the wrist (the artery the tube will use in Scene 4); the risk-factor table of the worksheet (modelled on the textbook's own exercise, «Биологи IX» p. 53, not copied); the data-to-graph task with `[FACT: FN-43 Mongolian statistics for the worksheet]` | LO1, LO5 including level IV |

While waiting at station A (the minute before a headset is free): the incoming student reads the "what you will do"
card and writes prediction P3 (which cell sticks first) on the worksheet. The headset then asks the same question, so
every student has committed before seeing the answer.

Fewer headsets than one per three students: the short route does not fit into one lesson for everyone. Defaults, in
this order: (1) the 80-minute block with six rounds; (2) two lessons; (3) "class pilot" mode with 1-3 headsets: one
student pilots, the headset is cast to the class screen, the class commits each prediction with A / B / C cards before
the pilot acts, and the pilot changes at each scene (five pilots per lesson). In mode (3) only the pilots get the
embodied part; the worksheet and stations B and C carry the outcomes for everyone else, and this must be said in the
teacher guide.

A student who cannot or does not want to wear a headset (age under 13, lenses do not fit, unwell, personal reasons)
does station B twice or follows the cast screen; no reason is asked (Q-23, Q-24, R6 recommendation 8).

### B.3 Optional 80-minute version (double period)

Headset time stays at most 30 minutes; the extra time goes to the class, not to the headset.

| Minute | What |
|---|---|
| 0-10 | Introduction with pre-training; pre-questions (worksheet side A) if they were not done the lesson before |
| 10-26 | VR block 1: Scenes 0, 1, 2 with every step including EXTRA (S1-08 tracer, S2-09 branch); calm pause 1 between Scenes 1 and 2 (about 16 minutes) |
| 26-38 | Headsets OFF: the risk-factor table and the data-to-graph task (level IV) in pairs. This is a real break from the headset, which the 40-minute plan cannot offer |
| 38-51 | VR block 2: Scenes 3, 4, 5 with EXTRA steps (S3-08 if approved, S4-09) (about 13 minutes) |
| 51-56 | Talk in pairs, then two pairs report |
| 56-66 | Worksheet: the four boxes; "what could have slowed this deposit thirty years ago?" discussion (the second half of Б9.2и: «таамаглан хэлэлцэх») |
| 66-74 | The "heart-friendly day" task from the concept |
| 74-80 | Post-questions Q1-Q6; collect |

### B.4 The 5-minute jury demo route

Started from the menu as its own route ("Demo"), so a juror never sees a skipped step. No calm pauses (5 minutes). One
presenter stands beside the juror; the headset is cast to a screen for the other jurors.

What the juror must have experienced by second 60: (1) read one sharp line of text and confirmed it with one press - the
lesson respects the user; (2) turned the magnification dial four times and gone, by the juror's own hand and without any
flight, from a heart on the console to hanging cells inside the artery - the link to the school microscope; (3) turned
the time dial and seen the still cells start to drift while the label strip states the magnification, the slow-motion
factor and the thinning - honesty as a visible feature. By second 60 the juror has acted three times, has not read more
than three short panels and has not been moved.

| Seconds | Steps (in this order) | Why it is in the demo |
|---|---|---|
| 0-15 | S0-01 fit check (one press) | Comfort first; the calm-view control is shown as a single hint line instead of S0-03 |
| 15-45 | S0-06 dial descent | The "why VR" answer: scale you cannot hold on a slide |
| 45-65 | S1-01 time dial | Honest time; the artery comes alive by the juror's action |
| 65-110 | S1-03 scan and name a platelet; S1-07 true density (hold) | Mechanics = biology; the honesty moment no comparable product was found to have (idea from R5) |
| 110-170 | S2-02 prediction P2; S2-04 white-cell task (three droplets); S2-05 dial to the last decade before narrowing | Predict-then-test and the lesson's main surprise: the helper becomes the problem, and the channel hardly changes |
| 170-230 | S3-02 prediction P3; S3-03 the crack; S3-05 the blockage; S3-06 the call | The grounding from Scene 1 pays off; the life message is an action |
| 230-280 | S4-01 scale statement; S4-04 balloon; S4-06 flow returns | Agency: the juror reopens the artery; the scale change is stated, not hidden |
| 280-300 | S5-04 medic's log: the juror's predictions beside what happened, and the "what we simplified" card | Evidence of learning design in one screen |

The demo uses shortened forms of its steps (three droplets instead of four, one mark of the muscle clock, no second
pages) and preset states (the age dial starts with the fatty streak already there). The app text stays Mongolian (hard
rule). For a jury that does not read Mongolian the presenter hands over a one-page English gloss of the demo panels
(open question G-14).

## C. The scenes, step by step

Column guide. "Sees" = what is in front of the student. "Does" = the deliberate action that completes the step.
"Completes when" = the machine-checkable condition (event or state; names are proposals). "Panel says" = the intent in
English, not final text; every panel must fit 3 lines of about 45 characters, "2 pages" means the thought is split.
"Term" = the one new term the panel may introduce. "Facts" = what FACTS.md must supply. "s" = target seconds, including
reading. "Skip" = what "Skip step" does. "Comfort" = the R4 rule that the step depends on.

The story frame (Q-04): the student is a "nano-medic" in a cockpit that never moves. The patient is fictional and in the
third person; he is shown only as a diagram on a cockpit screen (RC-16); he survives.

### Scene 0 - Lobby and fit check (budget 4:00)

Purpose: make sure the picture is sharp and the student knows the three inputs and the calm view before anything moves,
then answer "where am I?" by going from the whole heart to cell scale in four steps the student takes by hand.

Label strip: magnification `[FACT: FN-02 magnification stops of the dial]` (changes at each dial step); time "real time";
thinning "none"; nothing moves in this scene.

Place: a still, softly lit room around the cockpit (no flow, no cells). A heart model the size of a football stands on
the console.

| Step (tier) | Sees | Does | Completes when | Panel says (intent) | Term | Facts | s | Skip | Comfort |
|---|---|---|---|---|---|---|---|---|---|
| S0-01 (SHORT) | The launch panel with one line of text at the smallest size the lesson uses, and two buttons | Puts the headset on, adjusts it, then chooses "I can read it" or "It is blurred" | `select(UI_Fit_Yes)`. `UI_Fit_No` opens a help page (move the headset up or down, strap, lens position, raise your hand) and returns to the question | "Can you read this line easily?" Reason for the step: about a third to a half of students of this age are below the narrowest lens setting (R4); a blurred lesson teaches nothing | - | - | 90 | Logs `fit_unconfirmed`, continues | RC-14. Panel at 1.25-1.75 m, centre below the eye line (RU-07, RU-10). Device check DC-R4-06 |
| S0-02 (MAIN) | Two large targets, left and right of the panel | Presses the trigger while aiming at the target on the side of the hand they write with | `select(UI_Hand_Left)` or `select(UI_Hand_Right)`; sets which side the scan plate read-out leans to | "Aim and press the trigger with your writing hand." Reason: teaches the one input of the lesson and makes left-handed use a first-class case, not a setting to find | - | - | 15 | Keeps the default (right) | RU-11 targets of 3 degrees or more; hover gives outline, sound and a short vibration (RU-12) |
| S0-03 (SHORT) | The calm-view control lights up; the panel names it | Presses the calm-view control once, sees the shutters close, presses it again | `calm_entered && calm_left` | "This button makes everything quiet. Try it. Use it any time." Reason: the exit must be learned before there is anything to exit from (R4 recommendation 4; DC-R4-08 asks that every student finds it without help) | `[TERM: calm view]` | - | 20 | Shows the control once, highlighted, and continues | RC-12: stillness within 1 s, state kept |
| S0-04 (MAIN) | The heart model with its coronary arteries drawn on the outside; the patient card on the cockpit screen (age, "chest pain", a diagram) | aim + trigger on the artery that runs down the front of the heart | `select(Cockpit_Heart_LAD)`. Another artery: its name is shown, the student tries again | "This heart feeds itself through these arteries. Find the one on the front wall." After the hit: its name and what it feeds. Reason: criterion level I asks the student to point at the coronary arteries and state their function; the student will have to find this artery again in Scene 4 | `[TERM: left anterior descending artery]` (extension) | `[FACT: FN-04 function of the coronary arteries; the LAD and the region it supplies]` | 30 | Highlights the artery, shows its name | Still model at 0.8-1.2 m; nothing moves |
| S0-05 (MAIN) | Four grey outlines beside the heart: a grain of rice, a coin, a dinner plate, a table | choose one | `predict(P0)` | "You will be magnified `[FACT: FN-01 main magnification]`. How big will ONE red cell look?" Reason: commits the student to a scale idea before the dial shows it; it is the bridge to the grade 7 microscope lesson (Б7.2ж) | - | `[FACT: FN-03 red cell size and its size at the main magnification]` | 20 | Records "no prediction" | - |
| S0-06 (SHORT) | The magnification dial with five marks. At each mark the view outside the cockpit is a STILL picture: the heart; the artery on its surface; the open channel of the artery; cells as dots, as under the school microscope; then hanging cells at full size, time stopped | dial step, four times | `dial(Cockpit_MagDial) == last mark` | One line per mark: what you see and the scale bar. At the last mark: "You predicted a ... . One red cell is as big as a ... here." Reason: each mark is a separate press, so the student performs the scale change instead of being flown through it | `[TERM: magnification]` (revision) | `[FACT: FN-02]`, `[FACT: FN-01]`, `[FACT: FN-03]` | 45 | Sets the dial to the last mark with one fade; shows the scale bar line | RC-01, RC-10: every dial step is a full fade of at most 0.5 s each way; no zoom of the whole view. Scene 1 begins with time stopped, so the first cell-scale view is still |

Predict-then-test in Scene 0: P0 (size of one red cell), committed in S0-05, tested in S0-06 by a still red cell hanging
beside the chosen outline. Recorded: the outline chosen.

Scene 0 total: 220 s of 240 s (SHORT 155, MAIN 65).

### Scene 1 - Healthy flow in the artery (budget 5:00)

Purpose: the student can tell the three cell types apart and say what each is for, has seen that real blood is crowded
and that this view is thinned, and knows where platelets are - the fact Scene 3 will need.

Label strip: magnification `[FACT: FN-01 main magnification and scale bar]`; time "stopped" on arrival, then
`[FACT: FN-05 slow-motion factor near the seat (provisional) and what one heartbeat lasts at that factor]`; thinning
`[FACT: FN-08 thinning factor: 1 of N red cells shown]`; note "platelet excess at the wall: measured in artery-size
tubes" while S1-06 is active. The heartbeat is NOT in the cell motion: it is a sound and a needle on a cockpit gauge
(Q-14) labelled with `[FACT: FN-07 the left coronary artery fills mainly while the heart relaxes]`.

Place: the cockpit sits near the wall of the artery, facing across the stream (RC-09). The wall and a still haze are
always visible behind the cells (RC-02).

| Step (tier) | Sees | Does | Completes when | Panel says (intent) | Term | Facts | s | Skip | Comfort |
|---|---|---|---|---|---|---|---|---|---|
| S1-01 (SHORT) | Cells hanging still. A time dial with three marks: stopped, real speed, slow motion | dial step to "real speed" (about 3 s: the real rhythm of the heartbeat is heard, the cockpit screen shows streaks, the far stream shimmers), then dial step to "slow motion" | `dial(Cockpit_TimeDial) == slow` | "Time is stopped. Start the blood." At real speed: "Too fast to see: `[FACT: FN-06]`." At slow motion: "Now you can follow a cell. One heartbeat would last `[FACT: FN-05]`." Reason: the student sets the time scale, so the slow motion is understood as a choice of the observer, not as how blood moves | `[TERM: slow motion]` | `[FACT: FN-06 real flow speed in the artery and what it becomes at this magnification]`, `[FACT: FN-05]`, `[FACT: FN-45 heart rate used for sound and gauge]` | 25 | Sets the dial to slow motion | Real speed is shown on the cockpit screen and in the hazed far stream only, never as un-hazed cells near the seat (RC-05, RC-06; open question G-02). Slow motion: steady flow, no pulse in the motion (RC-08). Device check DC-R4-01 decides the factor |
| S1-02 (SHORT) | Drifting cells, mostly discs | scan any disc, then choose its name from three buttons | `scan(Cell_Red) && choose(UI_Name_Red)` | "Aim at a cell and press: the scanner holds it still." Then: its shape, that it has no nucleus, its one job. Reason: first use of the scanner on the commonest cell, so the first try succeeds | `[TERM: red blood cell]` (revision) | `[FACT: FN-10 red cell: shape, no nucleus, job; colour of one cell against the colour of blood]`, `[FACT: FN-09 count ratio red : platelet : white]` | 30 | Puts a red cell on the scan plate with its name | The scanned copy is still while it is read (RU-13). No narration while aiming |
| S1-03 (SHORT) | The same view; the panel asks for the small ones | scan a small lens-shaped body, choose its name | `scan(Cell_Platelet) && choose(UI_Name_Platelet)` | "Find something much smaller than a red cell." Then: a cell fragment; its job is to start a clot. Reason: the platelet is the hero and the villain of Scene 3; the student must have held one | `[TERM: platelet]` (revision) | `[FACT: FN-11 platelet: size, resting shape, job]` | 30 | Puts a platelet on the scan plate | Targets smaller than 3 degrees are helped by the aim cone (RU-11) |
| S1-04 (MAIN) | Thousands of discs; somewhere one rounder, greyer cell. After 15 s an arrow on the scanner points towards the nearest one | scan the white cell, choose its name | `scan(Cell_White) && choose(UI_Name_White)` | "One kind is rare. Can you find it?" Then: "Only 1 in `[FACT: FN-09]`. It defends the body." Reason: the search is the lesson - rarity is felt, not told; the arrow guarantees an end | `[TERM: white blood cell]` (revision) | `[FACT: FN-09]`, `[FACT: FN-12 white cell: size and look when floating; job]` | 35 | Brings one white cell to the scan plate | The arrow keeps the search inside the forward cone (RU-09): no fast head turns. White cells are carried with the stream; none rolls on the healthy wall (Q-15) |
| S1-05 (DEEPEN) | The white cell on the scan plate; a button "stain"; two outline cards | aim + trigger on "stain" (the nucleus appears, with the note that the colour is a laboratory dye), then choose the card with the matching nucleus | `select(UI_Stain) && choose(UI_Type_*)` | "From outside, white cells look alike. In the laboratory a dye shows the nucleus - as on your microscope slide." Then: this one is an eater of particles. Reason: honest about what can be seen; links to the stained slide of grade 7; introduces the "eater" that Scene 2 follows into the wall | `[TERM: phagocyte]` (textbook); second label `[TERM: neutrophil]` / `[TERM: monocyte]` (extension) | `[FACT: FN-13 stain mode: what a stain shows, nucleus shapes, share of each type; stain colour is not real colour]` | 35 | Shows the stained cell with its name | Still object on the scan plate |
| S1-06 (SHORT) | A sketch of the artery cut across, with three answers: only at the wall; only in the middle; everywhere, a little more at the wall | choose (P1), then aim + trigger on "show platelets": every platelet in view gets an outline and a tick mark, and two bars appear (near the wall, further in) | `predict(P1) && select(UI_Show_Platelets)` | "Where are the platelets?" After the test: "You predicted ... . They are everywhere, and a little denser at the wall." Reason: this is the grounding for Scene 3's question "which cell is first at the crack?"; the weak, true form of the statement is used on purpose | - | `[FACT: FN-14 near-wall distribution: platelet excess, fewer red cells, no clear plasma band; "measured in artery-size tubes"]` | 40 | Shows the outlines and the bars | Outline and tick mark, not colour alone. The bars are still |
| S1-07 (DEEPEN, only if the instance sweep shows headroom, Q-08) | A lever "all cells". While it is held, time stops and the window fills with cells until the wall disappears behind the first layer | hold the lever for at least 2 s, then release | `hold(Cockpit_DensityLever) >= 2 s && released` | "You see 1 cell in `[FACT: FN-08]`. Hold to see them all." While held: "Real blood: you would see only this far." Reason: the lesson states its biggest simplification and lets the student undo it for a moment | - | `[FACT: FN-08 thinning factor and sight distance in whole blood]` | 25 | Shows a still picture of true density on the cockpit screen for 3 s | Time is stopped while the lever is held, so the dense view never moves (R4: following dense flow is a route to discomfort). Self-limiting: releasing ends it. Fallback if there is no headroom: the still picture |
| S1-08 (EXTRA) | A tracer button; three answers: fastest at the wall; in the middle; the same everywhere | choose (P1x), then aim + trigger on "release": a straight line of tracer across the stream bends into a curve | `predict(P1x) && select(UI_Tracer)` | "Where does the blood move fastest?" Then the curve with its label. Reason: the velocity profile is the classic "inside the flow" observation; it is EXTRA because no later step depends on it | `[TERM: tracer]` | `[FACT: FN-15 velocity profile: centre against wall]` | 40 | Not offered | The tracer line is at least 5 m away and thin; it moves at the slow-motion rate |
| S1-09 (SHORT) | The medic's log page for Scene 1: a sentence with one gap and three words | choose the word, then aim + trigger on "save to log" | `recap(S1) && select(UI_Log_Save)` | Takeaway: blood is crowded with red cells; platelets are everywhere; white cells are rare. Reason: RU-15 - a recap the student triggers | - | `[FACT: FN-09]` | 20 | Saves the full sentence to the log | Still panel; the flow dims behind it |

Predict-then-test in Scene 1: P1 (where the platelets are), committed and tested in S1-06. Recorded: the option chosen.
For students who are ahead: P1x (where the flow is fastest), S1-08.

Scene 1 total: 240 s of 300 s (SHORT 145, MAIN 35, DEEPEN 60; EXTRA not counted). The 60 s of slack are deliberate: this is the first scene with the
scanner.

### Calm pause 1 (C1-01, budget 1:00)

| Step (tier) | Sees | Does | Completes when | Panel says (intent) | Term | Facts | s | Skip | Comfort |
|---|---|---|---|---|---|---|---|---|---|
| C1-01 (MAIN) | The cockpit shutters close; a still panel; the heartbeat sound, quiet | Rests; may close the eyes. After 45 s a "continue" button appears; aim + trigger | `elapsed >= 45 s && select(UI_Continue)`, or skip | "Rest your eyes. Think: this artery is healthy. What could change it in forty years?" Reason: a segment boundary with a question that makes the student retrieve Scene 1 and open Scene 2 (segmenting improved transfer in grade 6-7 pupils, R4 CL-60). The comfort effect of short pauses is not shown by any source read (R4 CL-32): the pause is kept for learning and prudence | - | - | 60 | Ends the pause at once and logs `pause_skipped` ("Skip step" is always available; open question G-11). The teacher can set the length to 0 for a class | RC-13. Nothing moves; this is the calm view by design |

### Scene 2 - The deposit over decades (budget 6:00)

Purpose: the student can explain that the deposit is inside the wall, how it gets there (fat first, then the white
cells that come to clear it), that it grows for decades while the channel stays almost the same, and that habits and
heredity change how fast it grows. This scene carries the first half of Б9.2и.

Label strip: window on the wall at `[FACT: FN-01]`; the cross-section map on the console at
`[FACT: FN-46 magnification of the cross-section map]`, labelled as a different magnification; time
"time-lapse: `[FACT: FN-25 time-lapse factor: what one dial step covers]`" while the age dial runs, with the note "blood
flow hidden during time-lapse"; exaggeration "fat particles drawn `[FACT: FN-18]` times larger so you can see them".

Place: the same seat. The piece of wall that will change is on the far side of the channel or to one side, never the
wall beside the cockpit (RC-11). A "cross-section map" on the console shows the whole artery cut across, with a gauge
for the width of the channel; it is the only place where the whole deposit can be seen, because at cell scale it is far
larger than the view.

Wording note: until the human reviewers supply a one-word term, "plaque" is written with the textbook's own phrases
(`[TERM: plaque]` PROVISIONAL; fallback `[TERM: hardening of the artery - atherosclerosis]` and
`[TERM: cholesterol deposit]`, both in the official textbooks per R6).

| Step (tier) | Sees | Does | Completes when | Panel says (intent) | Term | Facts | s | Skip | Comfort |
|---|---|---|---|---|---|---|---|---|---|
| S2-01 (MAIN) | The age dial at "15". The wall looks smooth and healthy | aim + trigger on the marked piece of wall: it becomes a cut-away, labelled as such, showing the layers | `select(Artery_Wall_ScanZone)` | "He is 15 - your age - and feels fine. Look inside the wall." Then: three layers; under the thin inner lining there are already a few yellow dots. Reason: the hook is personal without being about the student; it revises the three-layer wall of grade 8 (Б8.2ж) | `[TERM: inner layer of the artery wall]` (textbook); `[TERM: endothelium]` only if released (PROVISIONAL) | `[FACT: FN-16 wall layers and inner lining]`, `[FACT: FN-17 fatty streaks at teenage age]` | 25 | Opens the cut-away | The cut-away is a still change of material, not a motion |
| S2-02 (MAIN) | The cross-section map with three answers: the channel narrows steadily from the start; the channel stays almost the same for years and the wall bulges outward; the channel gets wider | choose (P2) | `predict(P2)` | "Fat will build up in this wall for thirty years. What happens to the channel?" Reason: targets the commonest wrong picture (a lump growing into a pipe); the prediction must be made before the dial is touched | - | - | 15 | Records "no prediction" | - |
| S2-03 (MAIN) | Age dial; enlarged fat particles in the blood near the wall | dial step to the next decade: time-lapse, particles gather under the lining and a flat yellow streak forms | `dial(Cockpit_AgeDial) == mark 2` | "Fat particles slip under the lining and stay." Reason: the cause comes first; the textbook says the same in simpler words | `[TERM: cholesterol]` (textbook); `[TERM: LDL]` (extension, second label) | `[FACT: FN-18 cholesterol-carrying particles enter and are retained in the wall; particle size; exaggeration factor]`, `[FACT: FN-20 stages of the deposit by decade]`, `[FACT: FN-25]` | 25 | Sets the dial to mark 2, shows the streak | RC-11: the flow is replaced by still haze while the dial runs; the growing surface moves at most 5 degrees per second and stays at least 1.5 m away. Device check DC-R4-03 |
| S2-04 (MAIN) | Over the streak (and only there) a white cell sticks to the lining. Inside the cut-away: four fat droplets | aim + trigger on the white cell ("go in"); then aim + trigger on each droplet (the cell swallows it and grows; each swallow takes longer); then aim + trigger on "leave the wall" | `select(Cell_White_Adherent) && engulf_count == 4 && select(UI_Leave_Wall)` | Page 1: "You are this white cell. Clean up the fat." Page 2, after "leave": "Too full to move. It stays - and more follow." Reason: the mechanic is the pathology; the student's own helper becomes part of the deposit (the lesson's main "aha"). Details in part D | `[TERM: phagocytosis]` (textbook); `[TERM: macrophage]` (extension, second label) | `[FACT: FN-19 white cell enters the wall, swallows fat, becomes a fat-filled cell and stays; such cells also multiply inside the deposit; sticking happens over the lesion, not on healthy wall]` | 70 | Plays the four swallows in 6 s and shows page 2 | Droplets are still targets of 3 degrees or more inside the forward cone. No time limit. No "foam cell" word until GLOSSARY has one (`[TERM: foam cell]`: no Mongolian source found, R6) |
| S2-05 (MAIN) | The map and the window | dial step twice (two decades). After each: the deposit is larger, a firm layer covers a soft core, the wall bulges OUTWARD; the channel gauge barely moves | `dial(Cockpit_AgeDial) == mark 4` | Mark 3: "A soft fatty core grows inside the wall." Mark 4: "A firm cap covers it. Look at the channel." Then: "You predicted ... . The channel is almost unchanged. He feels well." Reason: tests P2; replaces the concept's "mild narrowing" sentence with the R2 Q10 part B wording (Q-17), one sentence per panel | `[TERM: fibrous cap]` (extension; textbook phrase `[TERM: hard layer]`) | `[FACT: FN-20]`, `[FACT: FN-21 outward growth: channel preserved until the deposit fills a given share of the wall-bounded area; a person can feel well]`, `[FACT: FN-22 the cap: what makes it]` | 45 | Sets the dial to mark 4, shows the comparison line | RC-11 as in S2-03 |
| S2-06 (MAIN) | The map: the channel now narrows; the cap is drawn at true thickness next to a row of red cells for scale | dial step to the last mark (the patient's age today) | `dial(Cockpit_AgeDial) == mark 5` | "Now the channel narrows too. The danger is not only how narrow, but what it is made of: a big soft core under a thin cap." Reason: the second and third sentences of the Q10 part B wording; sets up Scene 3 | - | `[FACT: FN-22 thin cap: thickness in red-cell diameters]`, `[FACT: FN-23 the agreed mild-narrowing wording, sentence by sentence]` | 20 | Sets the dial to mark 5 | RC-11 |
| S2-07 (MAIN) | The map splits in two: "his path" and "another path". Four cards on the console (for example tobacco, salt and blood pressure, activity, heredity); the heredity card carries a lock | aim + trigger to switch at least one card, then aim + trigger on "run to today" | `cards_changed >= 1 && select(UI_Run_Path)` | "Change something in his life at 15 and run the clock again." After the run: the second deposit is smaller, its cap thicker; "Heredity cannot be switched - a reason to know your family and get checked." Reason: this is the second half of Б9.2и and criterion levels II-III (habits AND heredity; evaluating prevention). No blame: the cards are called "what raises the risk", not "what he did wrong". Details in part D | `[TERM: risk factor]` (textbook) | `[FACT: FN-24 risk factors: the list, which can be changed, the direction of each effect; the model's sizes are illustrative and labelled so]` | 70 | Runs the second path with one card switched | The second run is shown on the map only (a still diagram that redraws), 5 s |
| S2-08 (MAIN) | The log page for Scene 2: sentence with one gap | choose the word, "save to log" | `recap(S2) && select(UI_Log_Save)` | Takeaway: the deposit grows inside the wall for decades before the channel narrows. | - | `[FACT: FN-21]` | 20 | Saves the sentence | Still panel |
| S2-09 (EXTRA) | The map zooms out one step (on the console screen only) to a branching of the artery; three places marked | choose where the deposit will start (P2x), then aim + trigger on "release tracer" at the branch and watch where it slows and swirls | `predict(P2x) && select(UI_Tracer_Branch)` | "Where does a deposit start most easily?" Reason: links flow to disease; EXTRA because it needs the tracer idea of S1-08 | - | `[FACT: FN-26 slow, swirling flow at the outer wall of a branch as the place where deposits start]` | 45 | Not offered | RC-07: the swirl is a local feature at least 5 m away, at most 20 degrees wide; shown on the console screen |
| S2-90 (short route only) | One still panel with the map at the patient's age today | aim + trigger on "continue" | `select(UI_Continue)` | "Forty years later: fat has built up inside the wall, under a thin cap." Reason: the bridge for station groups, who do Scene 2 at station B | - | `[FACT: FN-21]` | 15 | Continues | Still |

Predict-then-test in Scene 2: P2 (what happens to the channel), committed in S2-02 before any change, tested in S2-05
on the channel gauge. Recorded: the option chosen; in S2-07 also which cards were switched.

Scene 2 total: 290 s of 360 s (all MAIN; EXTRA and the bridge S2-90 not counted).

### Scene 3 - From crack to clot (budget 4:00)

The title is neutral (Q-16); the concept's "sixty seconds" is gone because a clot does not form in sixty real seconds
(R2 Q9). The scene is a labelled replay: the student advances it, and each stage states its real time span.

Purpose: the student can put the events in order (the cap cracks, platelets stick first and make a pale clot, fibrin
threads and trapped red cells make it red, the blood stops, the muscle beyond begins to die after a delay and goes on
dying for hours) and knows what to do in the first minutes.

Label strip: magnification `[FACT: FN-01]`; time changes with the stage: "slow motion" for the first platelets
(`[FACT: FN-28 capture of a platelet takes milliseconds]`), then "replay, speeded up:
`[FACT: FN-31 real time spans of clot growth: laboratory model and patients]`" with the note "blood flow hidden during
the replay"; exaggeration "fibrin threads drawn `[FACT: FN-29]` times thicker" if the art bible needs it; S3-06 runs on
the cockpit screen with its own clock in minutes and hours.

Place: the same seat. The cap that will crack is at least 3 m away and seen from the side (RC-15).

| Step (tier) | Sees | Does | Completes when | Panel says (intent) | Term | Facts | s | Skip | Comfort |
|---|---|---|---|---|---|---|---|---|---|
| S3-01 (SHORT) | A still panel with two buttons: "watch it here" and "watch it as a diagram" | choose | `select(UI_S3_Scene)` or `select(UI_S3_Diagram)`; the second leads to S3-91 | "Next: the cap cracks and a clot forms. It is a replay, not live. Nobody is hurt in front of you." Reason: the student is told what is coming and chooses how to see it, privately and without giving a reason (R4 Q11, R6 recommendation 8). The choice is not shown on the cast screen or in the teacher summary | - | - | 15 | Continues in the scene version | RC-15: announced at least 2 s before; RC-16 |
| S3-02 (SHORT) | The thin cap in the distance; three cell pictures from the student's own scan plate | choose (P3) | `predict(P3)` | "If the cap cracks, which cell sticks to the crack first?" Reason: the student must use what Scene 1 gave them (platelets are everywhere, a little denser at the wall) | - | - | 20 | Records "no prediction" | - |
| S3-03 (SHORT) | Time dial with a "replay" mark. After the press: a 2 s cue (the cap outlined, a soft tone), then the cap tears at its edge and the soft core meets the blood; platelets that touch it stay and change shape | dial step to "replay"; when the first platelets have stuck, scan one of them | `dial(Cockpit_TimeDial) == replay && scan(Cell_Platelet_Active)` | Before: "Start the replay." After the scan, the stuck platelet beside the smooth one from Scene 1: "It has changed shape and holds on. You predicted ... ." Reason: tests P3; the comparison on the scan plate turns "activated" from a word into a shape | `[TERM: activated platelet]` (textbook verb for "become active") | `[FACT: FN-27 where and how the cap tears; what is exposed]`, `[FACT: FN-28 platelet capture and shape change; time scale]` | 35 | Plays the crack, puts a spiky platelet on the scan plate | RC-15: side-on, at least 3 m away, unfolds over seconds, no sudden sound, nothing moves towards the face. Schematic materials, no gore |
| S3-04 (DEEPEN) | A pale mass of platelets on the crack | dial step ("minutes later"): fine threads grow through and around the mass; then scan one thread | `dial == stage 2 && scan(Artery_Fibrin)` | "The first clot is pale: it is made of platelets." After the scan: "Threads of fibrin tie it together." Reason: corrects the usual red-lump picture (the clot is platelet-rich and pale first); fibrin is the textbook's own word, taught there for wounds and transferred here | `[TERM: fibrin]` (textbook) | `[FACT: FN-28 the first clot is platelet-rich and pale]`, `[FACT: FN-29 fibrin threads: origin, thickness against a red cell, exaggeration factor]`, `[FACT: FN-31]` | 35 | Shows stage 2 with the thread named | Flow is still haze during the replay (same rule as RC-11): only the clot grows, slowly |
| S3-05 (SHORT) | The clot with its threads; the flow gauge on the cockpit | dial step ("later"): red cells are caught where the blood has slowed, the clot turns red and fills the channel; the flow gauge falls to zero; the heartbeat sound stays, the flow sound stops for a few seconds | `dial == stage 3` | "Red cells are caught in the net. The channel is blocked." Second page: the real time spans, and that such a clot can break up and form again. Reason: the visible end of the cause chain; the honest time label is the correction of the old title | `[TERM: blood clot]` (textbook) | `[FACT: FN-30 red cells trapped where blood has slowed; the clot is red later]`, `[FACT: FN-31]` | 30 | Shows the blocked channel and the time spans | The quiet lasts a few seconds and is followed by an action (S3-06); no held alarm tone (R4 Q11) |
| S3-06 (SHORT) | The cockpit screen: a heart diagram with the region this artery feeds marked; a clock dial in minutes and hours; then two buttons | choose (P3b: when does the muscle start to die - at once; after `[FACT: FN-33]`; after a day). dial step along the clock: the region stays unchanged at first, then greys from the inside outward over hours. Then choose "call `[FACT: FN-35]` now" or "wait and rest" | `predict(P3b) && dial(Cockpit_ClockDial) >= mark 3 && select(UI_Call)`. "Wait and rest" gives one kind line ("many people wait, because the pain is unclear", then the cost of delay from `[FACT: FN-34]`) and offers the call again | "The muscle beyond the clot gets no oxygen. When does it start to die?" After the clock: "Not at once. So fast help saves muscle." Then: "He has crushing chest pain and cold sweat. What should the person beside him do?" Reason: the life message is an action the student performs; the delay-then-hours timeline replaces both the concept's running counter and the textbook's 20-minute deadline. Recorded: P3b and the first choice | `[TERM: heart attack]` (textbook) | `[FACT: FN-33 muscle injury timeline: when death begins, how long it spreads, inner layer first]`, `[FACT: FN-34 warning signs; cost of delay]`, `[FACT: FN-35 emergency number]` | 45 | Shows the timeline at its last mark and the call made | RC-16: a diagram on a screen, no life-size or first-person suffering, no running counter; the student moves the clock |
| S3-07 (MAIN) | The log page for Scene 3 | choose the word, "save to log". A "more" button opens one extra line | `recap(S3) && select(UI_Log_Save)` | Takeaway: platelets first, then fibrin and red cells; the blood stops; muscle dies over hours. Extra line (optional page): "Not every clot starts with a crack: `[FACT: FN-27 share of clots on an eroded surface, autopsy studies]`." Reason: the erosion fact keeps the lesson honest without a second scene; it is also a teacher-guide note | - | `[FACT: FN-27]` | 20 | Saves the sentence | Still panel |
| S3-08 (EXTRA, only if biomedical review approves, Q-11) | The red clot on the scan plate | dial step ("much later"): the clot tightens and the trapped red cells are pressed into many-sided shapes; no duration is shown | `dial == stage 4` | "Later the clot pulls tight. The red cells are pressed out of shape." Reason: recent science that textbooks do not show; EXTRA because nothing depends on it | - | `[FACT: FN-32 contracted clot and many-sided red cells; no time course available]` | 25 | Not offered | Still object on the scan plate |
| S3-90 (teacher skip of Scene 3) | One still panel | aim + trigger on "continue" | `select(UI_Continue)` | "A clot has blocked his artery. Someone called `[FACT: FN-35]`. He is on the way to hospital." Reason: Scene 4 must make sense for a class that skips Scene 3 | - | `[FACT: FN-35]` | 10 | Continues | Still |
| S3-91 (diagram version, chosen in S3-01 or preset by the teacher) | Shutters closed; four still drawings on the cockpit screen, one at a time: crack, pale clot, red clot, blocked | aim + trigger on "next" three times; then S3-06 and S3-07 as above | `page == 4` | The same four takeaways as S3-03 to S3-05, one line each. Reason: the same learning content without the scene; the student is not marked as having done less | - | as S3-03 to S3-05 | 40 | Continues to S3-06 | Calm view state throughout |

Predict-then-test in Scene 3: P3 (which cell is first), committed in S3-02 before the replay, tested in S3-03. P3b
(when the muscle starts to die), committed and tested in S3-06. Recorded: both options, and the first choice between
calling and waiting.

Scene 3 total: 200 s of 240 s (SHORT 145, MAIN 20, DEEPEN 35; EXTRA and the variants S3-90, S3-91 not counted).

### Calm pause 2 (C2-01, budget 1:00)

| Step (tier) | Sees | Does | Completes when | Panel says (intent) | Term | Facts | s | Skip | Comfort |
|---|---|---|---|---|---|---|---|---|---|
| C2-01 (MAIN) | The shutters close. Behind them the scene changes to the hospital view and to a lower magnification | Rests. After 45 s "continue" appears; aim + trigger | `elapsed >= 45 s && select(UI_Continue)` | "The ambulance is on its way. Rest your eyes. Say to yourself in one sentence: why did the blood stop?" Then: "Next you will see the whole artery, as doctors do: a different magnification." Reason: a self-explanation prompt at a segment boundary; the scale change happens while nothing is visible, and is announced | - | - | 60 | As C1-01 | RC-13; RC-10: the scale change is hidden by the shutters, never shown as a zoom |

### Scene 4 - Tube, balloon, mesh tube (budget 5:00)

Purpose: the student reopens the artery with their own hands and can say what the treatment does and what it does not
do. Extension beyond grade 9 (LO6).

Label strip: magnification `[FACT: FN-36 magnification of Scene 4 and its scale bar]` with the standing note "different
magnification from Scenes 1-3: single cells are too small to see here"; time "steps shown shortened:
`[FACT: FN-39 real inflation time]`"; thinning "not applicable".

Place: the same cockpit frame, now in a quiet treatment room. In front: an X-ray-style screen of the heart's arteries,
and below it a still model of the blocked piece of artery cut lengthwise, in which the wire, balloon and mesh tube
appear. Nothing flows around the student. The three instrument names are PROVISIONAL (Q-31): until the human reviewers
decide, panels use descriptive phrases (`[TERM: thin flexible tube]`, `[TERM: small balloon]`,
`[TERM: metal mesh tube]`).

| Step (tier) | Sees | Does | Completes when | Panel says (intent) | Term | Facts | s | Skip | Comfort |
|---|---|---|---|---|---|---|---|---|---|
| S4-01 (MAIN) | The X-ray-style screen: the arteries of the heart filled with contrast; one of them stops short | aim + trigger on the place where the artery stops | `select(UI_Angio_Block)`. Another place: "the blood still gets through there", try again | "New magnification: `[FACT: FN-36]`. This is how doctors see the arteries. Where is the block?" Reason: says the scale change out loud; checks LO1 (the student finds the artery of Scene 0 again) | `[TERM: X-ray picture of the arteries]` | `[FACT: FN-36]`, `[FACT: FN-04]` | 25 | Marks the block | Still screen at 1.25-1.75 m |
| S4-02 (DEEPEN) | A body outline with three marked places: chest, neck, wrist | choose (P4a) | `predict(P4a)` | "The tube must reach the heart. Where does it enter the body?" After the choice: "Through the artery at the wrist - where you count your pulse." Reason: a surprise that connects to something every student has done (pulse counting, Б7.2е; «Биологи IX» p. 50) | `[TERM: catheter]` (PROVISIONAL) | `[FACT: FN-37 entry at the wrist artery and the route to the heart]` | 25 | Shows the route | A route line on a diagram; no picture of a puncture (R4 Q11) |
| S4-03 (SHORT) | The route on the body outline, then the X-ray screen with two forks | hold "advance" to move the wire along the route; at each fork aim + trigger on a branch (left or right opening; then front branch or side branch) | `wire_at(UI_Angio_Block)`. A wrong branch: the wire slides back to the fork with one line saying where that branch goes | "Push the wire to the block. Choose the branch." Reason: the student uses LO1 under their own control; a wrong turn costs nothing but shows more anatomy. Recorded: wrong turns (count), never the time | `[TERM: guide wire]` | `[FACT: FN-37 branch anatomy for the two choices]`, `[FACT: FN-38 wire and tube diameters against the artery]` | 60 | Puts the wire at the block | The wire moves at one fixed speed while the trigger is held: no reward for speed, no arm movement at all. Short route: one fork only (45 s) |
| S4-04 (SHORT) | The model: the wire through the clot, a folded balloon on it; a pressure gauge with a marked band | hold "inflate" until the needle is in the band and keep it there for 3 s; then aim + trigger on "deflate" | `gauge_in_band >= 3 s && select(UI_Deflate)`. The gauge cannot pass the top of the band | "Inflate the balloon: `[FACT: FN-39 pressure range]`." While held: "For these seconds the artery is completely closed." Reason: force made visible: the deposit and clot are pressed into the wall, not removed | `[TERM: balloon]` (PROVISIONAL) | `[FACT: FN-39 balloon pressure, real inflation time, artery blocked during inflation]` | 40 | Shows the channel pressed open | Slow, small motion on a still model at arm's length or more |
| S4-05 (SHORT) | A second balloon with the mesh tube folded on it, in place | hold "inflate" until the mesh tube is open against the wall; aim + trigger on "withdraw" | `stent_open && select(UI_Withdraw)` | "Now the mesh tube. It stays and holds the channel open." Reason: the student sees why a balloon alone is not the end. Whether this is one inflation or two is for biomedical review (open question G-09) | `[TERM: stent]` (PROVISIONAL) | `[FACT: FN-40 the stent: size, what it does, order of balloon and stent]` | 35 | Shows the mesh tube in place | As S4-04 |
| S4-06 (SHORT) | The X-ray screen and the heart diagram | aim + trigger on "contrast": the artery fills to its tip; the flow sound returns; the diagram shows the muscle that was saved and the part that became scar | `select(UI_Contrast)` | "Blood reaches the tip again." Then: "Saved muscle. And scar: dead heart muscle does not grow back." Reason: the honest ending (he lives, with a scar). The scar is slightly larger if the student first chose "wait" in S3-06: the decision, not hand speed, carries "time is muscle" (open question G-07) | `[TERM: scar]` | `[FACT: FN-41 goal of treatment: prompt flow to the tip; flow in the small vessels is not guaranteed]`, `[FACT: FN-42 dead muscle becomes scar]` | 30 | Shows the reopened artery and the diagram | Diagram on a screen (RC-16) |
| S4-07 (MAIN) | The model cut across at the mesh tube; three answers: yes, it was taken out; no, it is still in the wall; it dissolved | choose (P4b), then aim + trigger on "look": the cut shows the deposit pressed flat behind the mesh, still there; the map marks other places in his arteries | `predict(P4b) && select(UI_Look_Wall)` | "The channel is open. Is the deposit gone?" After: "It is still in the wall, and in other places too. What could have slowed it thirty years ago?" Reason: guards against "a stent cures it"; turns the student back to prevention, the second half of Б9.2и | - | `[FACT: FN-42 what the treatment does not do: the deposit stays; other deposits remain]` | 25 | Shows the cut and the closing question | Still model |
| S4-08 (MAIN) | The log page for Scene 4 | choose the word, "save to log" | `recap(S4) && select(UI_Log_Save)` | Takeaway: the balloon and mesh tube reopen the channel; they do not remove the deposit or bring back dead muscle. | - | `[FACT: FN-42]` | 20 | Saves the sentence | Still panel |
| S4-09 (EXTRA) | An inset on the console: one strut of the mesh tube on the wall at the magnification of Scenes 1-3, with red cells beside it | aim + trigger on the inset to open it, again to close | `inset_opened && inset_closed` | "Back to cell scale for a moment: one wire of the mesh is as thick as `[FACT: FN-40]` red cells." Reason: reconnects the two magnifications | - | `[FACT: FN-40 strut thickness in red-cell diameters]` | 20 | Not offered | A still inset on a screen; no change of the whole view |

Predict-then-test in Scene 4: P4a (where the tube enters), committed and tested in S4-02; P4b (is the deposit gone),
committed and tested in S4-07. Recorded: both options and the number of wrong branches in S4-03.

Scene 4 total: 260 s of 300 s (SHORT 165, MAIN 70, DEEPEN 25; EXTRA not counted).

### Scene 5 - Debrief in the headset (budget 2:00)

Purpose: the student retrieves the whole story once more, applies it to a new case, and sees their own predictions next
to what happened. The class debrief and the worksheet follow with the headsets off (part B).

Label strip: hidden; the treatment room is still.

| Step (tier) | Sees | Does | Completes when | Panel says (intent) | Term | Facts | s | Skip | Comfort |
|---|---|---|---|---|---|---|---|---|---|
| S5-01 (MAIN) | Four picture cards in mixed order: fat inside the wall; soft core under a thin cap; crack with platelets; clot blocking the channel | aim + trigger on the cards in the order of the story (first, second, third, fourth) | `order_complete`. A wrong order: the two swapped cards are outlined, the student taps again | "Put the story in order." Reason: retrieval of the whole chain (LO3 + LO4) in under a minute. Recorded: the first order given | - | - | 40 | Shows the right order | Still cards, 3 degrees or more each |
| S5-02 (MAIN) | A new case as one line of text and three answers | choose | `choose(UI_Case_*)` | "Another person, 50: crushing chest pain, cold sweat. What do you do first?" (call `[FACT: FN-35]`; give water and let them rest; wait an hour). Reason: transfer of LO5 to a case that is not the patient of the story. Recorded: the first choice | - | `[FACT: FN-34 warning signs]`, `[FACT: FN-35]` | 25 | Shows the answer | - |
| S5-03 (MAIN) | Four risk factors as cards | choose (P5) | `predict(P5)` | "Which of these is most common among adults in Mongolia? Your worksheet has the real numbers." Reason: a prediction made in the headset and tested on paper, with real data: it carries the student from the story to criterion level IV. No statistic is shown in VR (Q-34) | - | `[FACT: FN-43 Mongolian statistics for the worksheet]` (worksheet only) | 20 | Records "no prediction" | - |
| S5-04 (SHORT) | The medic's log: the four takeaway sentences (Scenes 1-4), the predictions "you predicted / you saw", the cells scanned, a "what we simplified" card (thinning, slow motion, enlarged fat particles, two magnifications), and a six-character log code | Writes the log code on the worksheet (after the headset is off, from the last screen, which stays up), then aim + trigger on "finish" | `select(UI_Finish)` | "Your log. Predictions are guesses - scientists check theirs the same way." Then: "Take off the headset slowly." Reason: the student sees progress (the log) and the limits of the model (the simplification card); the code links the anonymous log to the worksheet for the pilot (part E) | `[TERM: medic's log]` | - | 25 | Goes to the finish panel | Still panel; "finish" ends the session cleanly |

Predict-then-test in Scene 5: P5 (the commonest risk factor), committed in S5-03, tested on the worksheet graph task.
The log of S5-04 is the test of all earlier predictions shown together.

Scene 5 total: 110 s of 120 s (MAIN 85, SHORT 25).

## D. Mini-games and scoring

Scoring rules for the whole lesson (reason: a score that rewards speed makes thirty seated students swing their heads
and arms; a score that can be failed leaves the slowest student stuck when the bell rings):

- There are no points, no timer on screen and no ranking. Time is logged for the teacher and the pilot only, per step,
  and is never shown to the student or used in feedback.
- The student's progress display is the medic's log: one line per scene saved (4 lines), predictions made (up to 8),
  cells identified (up to 4 kinds). It counts what was done, not how fast or how right.
- Every task ends: by the student's action, by the hint ladder, or by "Skip step". None has a fail state.
- Mistakes are written neutrally ("first choice: ...") and are answered with what to look for, never with a penalty.

### D.1 The scanner and the classification task (S1-02 to S1-05, used again in S3-03 and S3-04)

| | |
|---|---|
| Rules | Aim, press: the nearest cell in the aim cone becomes a still copy on the scan plate. Three name buttons appear (two outline cards in stain mode). Choose the name. |
| Success | The right name is chosen for a red cell, a platelet and a white cell, and the stained white cell is matched to its nucleus outline (a DEEPEN step). |
| Medic's log | Kinds identified (red cell, platelet, white cell, type of white cell); for each, the first name chosen; whether the search arrow was needed for the white cell. |
| A struggling student | The aim cone forgives imprecise aiming; the hint ladder outlines a suitable cell after 30 s; the arrow ends the white-cell search; after two wrong names the wrong buttons dim. Worst case about 45 s per cell; "Skip step" puts the cell on the plate. |
| Why it teaches | Identification by shape and size is exactly the blood-cell criterion at level I, and the student does it on moving, life-like cells instead of a labelled drawing. The rare white cell makes the count ratio an experience. Stain mode states honestly that white-cell types cannot be told apart from outside, and ties the lesson to the stained slide of grade 7. Scanning returns in Scene 3, where the same tool shows what has changed (the platelet's shape), so the tool is an instrument of comparison, not a collecting game. |
| What was cut from the concept and why | "Scan 5 red cells, 2 platelets, 1 white cell": repetition without new information; one of each is enough to learn the tool, and the ratio is taught by the search and the label instead. |

### D.2 Show platelets (S1-06) and the tracer (S1-08, S2-09)

| | |
|---|---|
| Rules | Predict first. Then one press outlines every platelet in view and shows two bars (near the wall, further in). The tracer (EXTRA): one press releases a straight line of marked plasma across the stream; the student watches its shape change. |
| Success | A prediction was made and the test was run. There is no right answer to reach. |
| Medic's log | P1 (and P1x, P2x) as chosen, beside one line of what was seen. |
| A struggling student | Two presses in total; nothing to aim at precisely. |
| Why it teaches | It is a measurement, not a game: the student asks the scene a question and reads the answer. The weak, true statement ("everywhere, a little denser at the wall") is used on purpose; the bars carry the label "measured in artery-size tubes". |
| Is the dye kept? | The concept's dye task is kept only as the EXTRA tracer. Reason: after the research the near-seat flow is steady and slow, the velocity profile is no longer needed by any later step, and Scene 1 needs its seconds for the platelet question, on which Scene 3 depends. In the 80-minute version the tracer is a regular step. |

### D.3 The white-cell task in Scene 2 (S2-04)

| | |
|---|---|
| Rules | The student "is" one white cell that has stuck to the lining over the fatty streak. Press to go into the wall. Press on a fat droplet to swallow it; four droplets. Each swallow makes the cell larger and yellower and the next swallow slower (longer animation, lower sound). Then press "leave the wall": the cell does not move. New fat keeps arriving; more white cells follow. |
| Success | Four droplets swallowed and "leave" tried. The task cannot be lost: being stuck is the intended ending. |
| Medic's log | Droplets swallowed (0-4); that "leave" was tried; the takeaway line. |
| A struggling student | Droplets are large still targets in front; after 15 s the next one is named, after 30 s it pulses. Worst case about 90 s; "Skip step" plays it in 6 s with the same ending. |
| Why it teaches | The rule of the game is the rule of the disease: doing the helpful thing is what builds the deposit, and the slowing is felt in the controls. It answers the textbook's simpler sentence (a white cell follows the cholesterol into the wall) with a mechanism the student has performed, and it gives the word «фагоцитоз» of criterion level III an action. It removes blame: the body, not the patient, is doing this. |
| Limits stated to the student | One cell stands for a very large number; the droplets are drawn larger than life (label); the scene does not say the white cell "causes" the deposit - fat in the wall comes first (S2-03). |

### D.4 Two life paths (S2-07)

| | |
|---|---|
| Rules | Four cards. Switch at least one, run the clock again on the map, compare the two cross-sections at the patient's age today. The heredity card is locked. |
| Success | At least one card switched and the second path run. |
| Medic's log | Which cards were switched; the takeaway line. No judgement of the choice. |
| A struggling student | One press on any card and one on "run" is enough; the hint ladder outlines a card. |
| Why it teaches | It is the objective itself: Б9.2и asks the student to discuss prevention by supposing («таамаглан хэлэлцэх»), and criterion level II names both habits and heredity. The locked card says that not everything is a choice, which protects a student with a sick relative from the idea that the relative is to blame. |
| Honesty | FACTS gives directions, not sizes, for single risk factors in one person. The second path is therefore labelled "model: the direction is real, the size is an illustration". If FACTS cannot support even the direction for a card, the card is removed (open question G-08). |

### D.5 The rescue (S4-03 to S4-06) and the call (S3-06)

| | |
|---|---|
| Rules | Hold to advance the wire at a fixed speed; choose a branch at two forks; hold to inflate into a marked pressure band; hold to open the mesh tube; press to inject contrast. |
| Success | The wire reaches the block, the balloon is held in the band for 3 s, the mesh tube is open, the artery fills to its tip. |
| Medic's log | Wrong branches (count); the steps done; the takeaway line; the predictions P4a and P4b. |
| A struggling student | A wrong branch slides the wire back to the fork and names where that branch leads; after two wrong tries the right branch is outlined. The gauge cannot overshoot. Worst case about 4 minutes for the whole scene; every step can be skipped. |
| Why it teaches | Finding the artery twice (Scene 0 on the model, Scene 4 on the X-ray picture) is criterion level I done under the student's own control. Pressing the deposit flat instead of removing it, and then being asked whether it is gone (P4b), targets the belief that a stent is a cure. |
| "Faster rescue saves more muscle" (concept) | Removed as a hand-speed mechanic: it would reward fast arm movement and would blame the slow student for a larger scar. "Time is muscle" is carried instead by (a) the muscle clock the student turns in S3-06, and (b) the student's own decision there between calling at once and waiting; the scar on the diagram in S4-06 has two authored sizes that follow that decision. Both endings are survival, the feedback is one kind sentence, and the difference is labelled as an illustration (open question G-07). |

## E. Assessment design

Default (Q-34 and the pacing of a 40-minute lesson): the pre / post questions are on PAPER. The headset holds only the
predictions and the debrief of Scene 5, which are formative («явцын үнэлгээ» in the wording of the assessment
recommendation R6 cites) and are not a test.

### E.1 The questions (same concepts before and after; side A before, side B after, with different pictures and order)

Intent only; the wording is written in Mongolian in `docs/lesson/WORKSHEET.md` after biomedical review. Answer keys are
references to FACTS needs, not values.

| Item | Outcome, level | What the student is asked to do | Answer key | The wrong idea it is built to catch |
|---|---|---|---|---|
| Q1 | LO1, level I | On a drawing of the heart from outside: mark a coronary artery; finish the sentence "these arteries bring ... to ..." | `[FACT: FN-04]` | "The heart takes what it needs from the blood inside its chambers" |
| Q2 | LO2, blood-cell levels I-II | Three unlabelled drawings (disc with a dimple, small lens, round cell with a nucleus): name each and draw a line to its job. Then: which is the most common, which the rarest? | `[FACT: FN-09]`, `[FACT: FN-10]`, `[FACT: FN-11]`, `[FACT: FN-12]` | "Blood is a red liquid with a few cells in it"; "white cells are common" |
| Q3 | LO3, level II | (a) On an artery cut across, shade where the fatty deposit is at age 40. (b) "A man of 40 has a large deposit and feels well. Is that possible? Why?" (c) Tick the causes in a list that contains two habits, heredity and two things that are not causes | `[FACT: FN-21]`, `[FACT: FN-23]`, `[FACT: FN-24]` | "A plaque is dirt stuck on the inside of a pipe"; "you would feel it"; "it only comes from bad habits" |
| Q4 | LO4, level III | (a) Number four events in order. (b) Which blood cell is first at the crack? (c) When does the heart muscle beyond the clot begin to die: at once, after `[FACT: FN-33]`, after a day? | `[FACT: FN-27]`, `[FACT: FN-28]`, `[FACT: FN-30]`, `[FACT: FN-33]` | "The fat itself blocks the artery"; "the clot is made of fat"; "a heart attack means the heart stops at once" |
| Q5 | LO5, level III | (a) "Someone near you has crushing chest pain and cold sweat. What is the first thing you do, and why does time matter?" (b) Name one change at age 15 that would slow the deposit and one cause that cannot be changed | `[FACT: FN-34]`, `[FACT: FN-35]`, `[FACT: FN-24]` | "Let them rest and see"; "nothing can be done about heredity, so nothing matters" |
| Q6 (open) | LO3 + LO4, levels I-III | "Explain in three or four sentences, in your own words, how a heart attack happens." | Rubric below | Recognition without explanation |

Rubric for Q6 (0-4, one point for each idea the student states in their own words; mapped to the criterion levels so a
teacher can report in the official form): (1) the coronary artery feeds the heart muscle - level I; (2) a fatty deposit
builds up inside the artery wall over many years, helped by habits or heredity - level II; (3) it breaks open and a
clot of platelets, fibrin and red cells blocks the channel - level III; (4) the muscle beyond gets no oxygen and dies
over hours, so fast help matters - level III. Two markers score a sample of answers in the pilot to check that the
rubric is usable.

Optional item for LO6 (extension, post only, not counted in the gain): "The artery was reopened with a balloon and a
mesh tube. Is the deposit gone? Is the heart as it was before?" Key: `[FACT: FN-42]`.

Level IV task (homework in the 40-minute plan; in class at station C and in the 80-minute version): a table of four
real percentages with year and source (`[FACT: FN-43]`); draw a bar graph; write one conclusion; compare with the
prediction P5 made in the headset.

### E.2 What the app logs locally for the teacher

No names, no accounts, no network request, no analytics, nothing that identifies a person (idea from R7, not
fact-checked: anonymous progress in the browser's local storage under a project prefix). The log lives on the headset
until "new student" is pressed on the launch panel or the teacher clears it.

| Logged | Form | Used for |
|---|---|---|
| Route (full, short, demo, single scene), build id | text | Reading the other numbers correctly |
| Per step: offered or not offered; completed, skipped or not reached; seconds from step start to completion; whether hint 1 and hint 2 were shown | one row per step id | Timing per scene against part H; finding the steps where students get stuck |
| Predictions P0, P1, P2, P3, P3b, P4a, P4b, P5 (and P1x, P2x if offered) | the option chosen | Formative: what the class believed before each scene |
| Classification: first name chosen for each cell; search arrow used | per cell kind | Which cell is confused with which |
| Scene 2: droplets swallowed; cards switched. Scene 3: first choice between calling and waiting. Scene 4: wrong branches | counts and options | Discussion after the lesson |
| Comfort: fit check answer; number of calm-view uses and their total duration; headset-off pauses; the 28- and 30-minute limits reached | counts and seconds | The teacher sees who needed the calm view twice (R4: that student finishes on the cast screen); the pilot's comfort record |
| NOT logged or shown | - | Whether the diagram version of Scene 3 was chosen (kept only as session state, so the student's choice stays private); any free text; any voice; any wall-clock time; anything typed |

How the teacher reads it: the medic's log screen at the end of Scene 5 (the student's view), and a "teacher summary"
page opened from the launch panel by a long press on a small corner target (one screen: route, steps done, predictions,
calm-view uses). For the pilot: the six-character log code on the medic's log encodes the predictions and the
calm-view count; the student copies it onto the worksheet, so paper answers and headset choices can be matched without
the app ever knowing who the student is (open question G-06).

### E.3 How a pilot would show a learning gain

- Who: at least two grade 9 classes, at least one week before the lesson is shown to anyone as finished (concept rule).
  If a third class is available it has the textbook lesson on section 2.4.2 from the same teacher, as a comparison.
- When: side A at the end of the lesson before; side B in the last minutes of the lesson; if the school agrees, side A
  again one to two weeks later (delayed test: none of the comparable lessons found reports one - idea from R5).
- What is reported: per item and per outcome, the share of students correct before and after; the mean Q6 rubric score
  before and after with the share of students at each criterion level; the normalised gain (after minus before, over
  the room left to improve); for the comparison class, the same numbers. With two classes this is a description, not
  a proof; the write-up says so and gives the numbers of students.
- What is NOT reported as learning: enjoyment, presence, "I understood it better". These are collected in two extra
  lines on the worksheet and reported separately (immersive lessons reliably raise interest and unreliably raise
  scores - idea from R5).
- Comfort and delivery, from the logs and the teacher's notes: students who stopped, calm-view uses, fit-check
  failures, minutes per scene against part H, steps most often skipped.
- Decision rule for the build: an item whose "after" result is not better than "before" sends its scene back to the
  designer; a step skipped by more than a quarter of the students is redesigned or cut.

## F. Teacher controls and safety

### F.1 Always on screen

- "Back to menu" and "Skip step" sit at one fixed place on the cockpit console in every scene and every step, with
  targets at least 4 degrees high (RU-11), reachable by ray with either hand and with the mouse in desktop mode, never
  over the task. "Back to menu" asks for one confirming press, so a slip does not end a scene. The menu offers
  "continue where you were", "start this scene again", the list of scenes, the three routes (full, short, demo) and
  "new student" (clears the log).
- The calm-view control (RC-12) is at one fixed place and on one controller button, the same in every scene.
- The label strip (magnification, time mode, thinning, exaggerations).
- A "state line" at the edge of the console, for the cast screen: step id, minutes of headset time, calm-view uses
  (for example `S2-04 | 14 min | calm 0`). The teacher who casts a headset sees at a glance where that student is.

### F.2 What the teacher can do, and how

This build has no server and makes no network request (weak school network; no personal data). A teacher therefore
cannot press a button that reaches thirty headsets. The fixed rule "the teacher can skip remotely" (`UI_RULES.md`,
concept section 6) cannot be met as written without a network relay; this is open question G-01. The design below
gives the teacher the same powers by other means.

| Teacher wants to | Before the lesson (on each headset, "teacher summary" page of the launch panel) | During the lesson |
|---|---|---|
| Choose the route | Full / short / demo; pause length (60 s, 45 s, 0) | - |
| Skip Scene 3 for the class | Set "Scene 3: skip" (the bridge panel S3-90 is shown instead) | Says "menu, Scene 4": two presses per student; Scene 4 opens with the bridge panel S3-90 |
| Give ONE student the diagram version of Scene 3 without singling them out | Set "Scene 3: diagram" on that student's headset | Nothing: the student can also choose it alone in S3-01, and the choice is not shown on the cast screen |
| Pause everyone | - | Says "calm view": every student presses the control rehearsed in S0-03; the step timers stop. To go on: "calm view off" |
| Start a given scene | - | Says "menu, Scene N" |
| Move a stuck student on | - | Says "press Skip step", or presses it with the student's controller |
| See where a student is | - | Casts that headset: the state line shows the step |
| Stop one student | - | The student takes the headset off; the app pauses by itself (F.3) |

### F.3 A headset taken off in the middle of a step

- When the headset leaves the head the browser hides or ends the XR session (how the Quest Browser reports this is a
  device check; idea from R7, not fact-checked). On either signal the app stops the step timer, the headset-time
  counter and all motion, and saves the lesson state locally.
- When the headset is put on again: a still "welcome back" panel in the calm view; one press on "continue" restarts
  the CURRENT step from its beginning (steps already completed stay completed; a prediction already made stays
  locked). Nothing completes while the headset is off.
- If the session ended, the launch panel shows "continue where you were" first and "new student" second.
- After more than 10 minutes off, the launch panel asks which of the two is meant, so the next student in a station
  round does not inherit a log.
- Time with the headset off does not count towards the 30 minutes.

### F.4 Comfort and health rules that the lesson design enforces

- Seated, cockpit frame fixed (RC-01); every scale change is a fade or happens behind closed shutters (RC-10).
- Flow on screen for at most 10 minutes between calm pauses; headset time 28 minutes planned, 30 the hard limit (B.1).
- The calm view is taught before any flow (S0-03). A student who used it twice, or who reports nausea, headache or
  blurred sight, finishes on the cast screen; nobody is made to continue (R4 Q6).
- The fit check comes first (S0-01); a student who cannot get a sharp picture follows on the cast screen (Q-24).
- Nothing startles (RC-15); the patient is a diagram (RC-16).
- Students under 13, or unfit on the day, follow on the cast screen or at station B (Q-23).
- For the teacher guide (not app work): the questions to ask before the lesson, the warning signs a teacher can see,
  cleaning between groups, the content notice and the parent note (Q-28, Q-34), the glycocalyx line (Q-12), and the
  list of places where the lesson differs from the textbook and why
  (`[FACT: FN-44 textbook statements the lesson does not repeat, each with its replacement]`).

### F.5 Students with an affected relative

Cardiovascular disease is the first cause of death in the country (`[FACT: FN-43]`, teacher guide only), so in most
classes some student has lost or is caring for someone. The textbook itself asks students to look into their family
(«Биологи IX» p. 56), so the topic will reach them with or without this lesson. What the design does:

1. The topic and the use of a headset are announced the lesson before; a student may speak to the teacher in private.
2. The patient is fictional, in the third person, shown as a diagram, and he lives. The scar is stated as a fact and
   not dwelt on.
3. No step asks about the student's own family. The textbook's family task, if the teacher uses it, is private
   homework.
4. Scene 3 can be seen as a diagram or skipped, by the teacher's preset or by the student's own private choice in
   S3-01; the choice is not displayed or reported. A student who does not want the headset at all does station B or
   follows the cast screen, with the same worksheet.
5. Causes are never called faults. The white-cell task shows the body, not the patient, building the deposit; the
   heredity card is locked; the feedback for "wait and rest" is "many people wait, because the pain is unclear".
6. No counter of dying muscle, no alarm tone, no flat line. The muscle clock is a diagram the student turns by hand,
   and it is followed at once by the action that helps.
7. The lesson ends on what can be done: the call, the choices at 15, the check-up for those with heredity.
8. Two minutes of talk after the headsets come off, before any writing.

## G. Open design questions, each with the default taken

None of these is asked of the owner (D-008); each default stands until GATE 1 or the named check changes it.

| # | Question | Default taken in this document | Who or what settles it |
|---|---|---|---|
| G-01 | Remote teacher control (skip, pause, start a scene for all headsets) needs a network relay, which conflicts with "no network, no personal data, weak school Wi-Fi" | No remote control in the competition build: presets before the lesson, spoken commands, the calm view as "pause all" (F.2). `UI_RULES.md` should be reworded from "the teacher can skip remotely" to "the teacher can skip without touching the student's view" | main session and owner at GATE 1; R7 after its fact-check |
| G-02 | How to show "real speed" in S1-01 without breaking the flow-speed limits | On the cockpit screen and in the hazed far stream only, about 3 s; never as sharp cells near the seat | device check DC-R4-01 |
| G-03 | How a dial is turned | One press per mark (aim + trigger), because it works with one hand and is unmistakably deliberate; grip-and-turn as an equal alternative if `xr-interaction-engineer` finds it reliable | xr-interaction-engineer; device check |
| G-04 | Where the calm-view control lives | A fixed cockpit button low in the centre AND one controller button, the same in every scene | xr-interaction-engineer; DC-R4-08 |
| G-05 | When the pre-questions are answered | At the end of the lesson before (5 minutes), together with the content notice. Fallback: in the 80-minute version, minutes 0-10 | teacher, pilot |
| G-06 | Linking the anonymous headset log to the paper worksheet | A six-character log code that the student copies; no names in the app. Fallback: no link, class-level numbers only | owner at GATE 1 (privacy); R7 |
| G-07 | Should the size of the scar in S4-06 depend on the student's choice in S3-06 (call or wait)? | Yes, two authored sizes, both with survival, one kind sentence, labelled as an illustration. Fallback if reviewers find it hurtful: one fixed ending | biomedical-content-expert and the human teacher (sensitivity) |
| G-08 | The life-path model in S2-07 has no sourced size for any single risk factor | Directions only, labelled "the direction is real, the size is an illustration"; cards without a FACTS row for their direction are removed; heredity is a locked card | biomedical-content-expert (FACTS) |
| G-09 | Balloon and mesh tube: one inflation or two? | Two steps (S4-04 opens the channel, S4-05 places the mesh tube), because each then carries one idea | biomedical-content-expert, physician reviewer |
| G-10 | White-cell types in stain mode | Two outline cards with the textbook's words (the particle-eater and the lymphocyte); the scientific names appear only as second labels marked as extension (Q-32) | biomedical-content-expert; teacher review |
| G-11 | Can a student skip a calm pause? | Yes: "Skip step" stays available (hard rule) and logs `pause_skipped`; "continue" appears after 45 s; the teacher asks the class to stay in the pause. The RC-13 value of 60 s is a target, not enforced | pilot (DC-R4-09) |
| G-12 | Hint delays | Text hint after 15 s, outline and pulse after 30 s, in every step | lesson-designer in `UI_RULES.md`; pilot |
| G-13 | The Scene 4 view | A still cut-open model of the artery below an X-ray-style screen, at one lower magnification stated on the label strip; one optional cell-scale inset (S4-09) | cell-lookdev-artist, xr-interaction-engineer; FACTS for the magnification |
| G-14 | A jury that does not read Mongolian | The app stays Mongolian; a printed one-page English gloss of the demo route and English subtitles in the capture video | owner, when the competition is known |
| G-15 | The true-density moment (S1-07) depends on rendering headroom | Kept as a DEEPEN step with time stopped; if the instance sweep shows no headroom, a still picture on the cockpit screen replaces it | device (instance sweep, Q-08) |
| G-16 | The contracted clot (S3-08) | EXTRA, off until biomedical review approves it, shown without any duration | biomedical-content-expert (Q-11) |
| G-17 | Names for things the Mongolian sources do not name: "foam cell", "fibrous cap", "plaque" as one word, the three instruments | Descriptive phrases from the textbooks until GLOSSARY releases a term (Scene 2 wording note; Scene 4 place note) | human reviewers (Q-31); GLOSSARY |
| G-18 | Grade 8 classes | The same build; the teacher guide lists LO1 and LO2 as revision outcomes and the rest as enrichment, and claims no grade 8 code | teacher guide (Q-29) |
| G-19 | Pace-keeper thresholds (30 s ahead for EXTRA, 90 s behind for dropping DEEPEN steps) and the 28- and 30-minute limits | As written; all are settings the teacher summary page can change | pilot |
| G-20 | The patient's name and age on the patient card | Kept from the concept (Q-04); the card shows no habit and no judgement | owner at GATE 1 |

## H. Step count and time check

### H.1 Steps and seconds per scene

Target seconds are the sums of the "s" columns. "Slack" is the scene budget minus the targets: time for slower
readers, a second try, a hint. EXTRA steps, the bridge S2-90 and the variants S3-90 and S3-91 are not in the sums.

| Scene | Steps counted (SHORT / MAIN / DEEPEN) | EXTRA steps | Target s | Budget s (time plan B.1) | Slack s | Over budget? |
|---|---|---|---|---|---|---|
| 0 Lobby and fit check | 6 (3 / 3 / 0) | 0 | 220 | 240 | 20 | no |
| 1 Healthy flow | 8 (5 / 1 / 2) | 1 (40 s) | 240 | 300 | 60 | no |
| Calm pause 1 | 1 (0 / 1 / 0) | 0 | 60 | 60 | 0 | no |
| 2 The deposit over decades | 8 (0 / 8 / 0) | 1 (45 s) | 290 | 360 | 70 | no |
| 3 From crack to clot | 7 (5 / 1 / 1) | 1 (25 s) | 200 | 240 | 40 | no |
| Calm pause 2 | 1 (0 / 1 / 0) | 0 | 60 | 60 | 0 | no |
| 4 Tube, balloon, mesh tube | 8 (4 / 3 / 1) | 1 (20 s) | 260 | 300 | 40 | no |
| 5 Debrief | 4 (1 / 3 / 0) | 0 | 110 | 120 | 10 | no |
| Total | 43 (18 / 21 / 4) | 4 (130 s) | 1,440 = 24 min | 1,680 = 28 min | 240 = 4 min | no |

- Headset time: 28 minutes planned, 30 the limit: 2 minutes of margin on top of the 4 minutes of slack inside the
  scenes. With every EXTRA step (the 80-minute version) the targets come to 26 min 10 s.
- Class time: 3 + 28 + 9 = 40 minutes. The class part after the headset is only 9 minutes; this is the tightest place
  of the plan (see H.3).
- Short route: 575 s of SHORT steps = 9 min 35 s on the head (S0-01 counted at 30 s because the headset is already
  adjusted, S4-03 at 45 s with one fork, plus S2-90), inside a 12-minute station round.
- Jury demo: 300 s, 16 steps touched, most of them in a shortened form with preset states (B.4). The demo is the
  least certain timing in this document: it assumes a presenter at the juror's side. If a rehearsal runs over, S1-07 and
  S4-01 leave the demo first.
- Honest status: every number in this table is a design target. None is measured. They become measured values with
  the scripted playthrough driver (BACKLOG H-07) and a device check with students; until then "the plan holds" means
  "the arithmetic holds".

### H.2 What is cut first if a scene runs over in the pilot

In this order; each line says what is lost.

1. EXTRA steps are never offered (no loss to the outcomes).
2. The pace keeper's DEEPEN steps: S4-02 (entry at the wrist), S1-07 (true density), S1-05 (stain mode), S3-04 (pale
   clot and fibrin as its own stage; its content folds into one line of S3-05). Saves 120 s. Loss: two honesty moments
   and the grade 7 link.
3. Scene 5 leaves the headset: S5-01 to S5-03 become worksheet items; S5-04 stays. Saves 85 s of headset time and
   costs class time, so it only helps the 30-minute limit, not the 40 minutes.
4. S2-07 runs with one preset card instead of a free choice. Saves about 30 s. Loss: part of the "discuss prevention"
   half of Б9.2и moves to the worksheet.
5. Scene 4 is shortened to S4-03 (one fork), S4-04, S4-05, S4-06. Saves about 110 s. Loss: only extension content
   (LO6), which is why Scene 4 is cut before Scene 2 or Scene 3.
6. Never cut: the fit check, the calm-view rehearsal, the predictions P2 and P3, the white-cell task, the recaps.

### H.3 Where the plan is weakest

- Nine minutes of class time after the headset must hold the talk, the four boxes and six post-questions. If the
  pilot shows this is too little, the first move is cut number 3 in reverse: keep Scene 5 in the headset but move the
  post-questions to the start of the next lesson.
- Thirty students putting on headsets in one minute (inside S0-01's 90 s) assumes the headsets were adjusted and the
  page opened before the lesson (idea from R7, not fact-checked). Without that preparation the full route does not fit.
- Scene 2 has no step the pace keeper may drop, by design; it has the largest slack (70 s) instead.
- Reading speed for Mongolian text in the headset at this size is not known; every target includes reading time
  estimated from the 45 x 3 budget, to be checked with real strings (device check DC-005 and the pilot).

### H.4 Placeholder index

Facts that FACTS.md must supply (FN = this document's need id; the steps that use it):

| FN | What is needed | Used in |
|---|---|---|
| FN-01 | Main magnification of Scenes 1-3 and its scale bar | S0-05, S0-06, Scenes 1-3 label strip |
| FN-02 | The magnification stops of the dial descent and what is truly visible at each, including the width of the artery | S0-06 |
| FN-03 | Red cell size, and its apparent size at the main magnification | S0-05, S0-06 |
| FN-04 | What the coronary arteries do; the named artery and the part of the heart it feeds | S0-04, S4-01, Q1 |
| FN-05 | Slow-motion factor near the seat (provisional, Q-14) and how long one heartbeat lasts at that factor | S1-01, label strip |
| FN-06 | Real flow speed in this artery and what it becomes at the main magnification | S1-01 |
| FN-07 | The left coronary artery fills mainly while the heart relaxes (for the gauge and the sound) | Scene 1 label strip |
| FN-08 | Thinning factor (1 of N red cells drawn) and how far one can see into whole blood | S1-07, label strip |
| FN-09 | Count ratio red cells : platelets : white cells | S1-02, S1-04, S1-09, Q2 |
| FN-10 | Red cell: shape, no nucleus, job; colour of one cell against the colour of blood (waits for the expert's ruling) | S1-02, Q2 |
| FN-11 | Platelet: size, resting shape, job | S1-03, Q2 |
| FN-12 | White cell: size and look when floating, job | S1-04, Q2 |
| FN-13 | Stain mode: what a stain shows, nucleus shapes, share of each type, stain colour is not real colour | S1-05 |
| FN-14 | Near the wall: platelets everywhere and a little denser, fewer red cells, no clear plasma band, no rolling on healthy wall; the "measured in artery-size tubes" label | S1-06 |
| FN-15 | Velocity profile across the artery | S1-08 |
| FN-16 | Wall layers and the inner lining | S2-01 |
| FN-17 | Fatty streaks already present in teenagers | S2-01 |
| FN-18 | Cholesterol-carrying particles enter and stay in the wall; particle size; the enlargement factor used | S2-03, label strip |
| FN-19 | The white cell sticks over the lesion, enters, swallows fat, becomes a fat-filled cell and stays; such cells also multiply in the deposit | S2-04 |
| FN-20 | Stages of the deposit by decade; growth is uneven | S2-03, S2-05 |
| FN-21 | Outward growth: the channel is kept until the deposit fills a given share of the wall-bounded area; the person can feel well | S2-05, S2-08, S2-90, Q3 |
| FN-22 | The cap: what makes it; thin-cap thickness in red-cell diameters | S2-05, S2-06 |
| FN-23 | The agreed wording that replaces "mild narrowings cause heart attacks" (R2 Q10 part B with both adjustments) | S2-06, Q3 |
| FN-24 | Risk factors: the list, which can be changed, the direction of each effect; the note that sizes are illustrative | S2-07, Q3, Q5 |
| FN-25 | Time-lapse factor of Scene 2 (what one dial step covers) | Scene 2 label strip |
| FN-26 | Slow, swirling flow at a branch as the place where deposits start | S2-09 |
| FN-27 | Where and how the cap tears and what is exposed; the share of clots on an eroded surface without a tear (autopsy studies) | S3-03, S3-07, Q4 |
| FN-28 | Platelet capture and shape change with their time scale; the first clot is platelet-rich and pale | S3-03, S3-04, Q4 |
| FN-29 | Fibrin threads: origin, thickness against a red cell, the enlargement factor if used | S3-04, label strip |
| FN-30 | Red cells trapped where the blood has slowed; the clot is red later | S3-05, Q4 |
| FN-31 | Real time spans of clot growth (laboratory model, patients; may break up and re-form) and the replay label | S3-04, S3-05, label strip |
| FN-32 | Contracted clot and many-sided red cells (no time course) | S3-08 |
| FN-33 | Heart-muscle injury timeline: when death begins, how long it spreads, inner layer first | LO4, S3-06, Q4 |
| FN-34 | Warning signs of a heart attack; the cost of delay | S3-06, S5-02, Q5 |
| FN-35 | The emergency number, with a source | S3-06, S3-90, S5-02, Q5, LO5 |
| FN-36 | Magnification of Scene 4 and its scale bar | S4-01, label strip |
| FN-37 | Entry at the wrist artery, the route to the heart, the branch anatomy for the two forks | S4-02, S4-03 |
| FN-38 | Wire and tube diameters against the artery | S4-03 |
| FN-39 | Balloon: pressure range, real inflation time, artery closed during inflation | S4-04, label strip |
| FN-40 | Stent: size, what it does, order of balloon and stent, strut thickness in red-cell diameters | S4-05, S4-09 |
| FN-41 | Goal of treatment (prompt flow to the tip); flow in the small vessels is not guaranteed | S4-06 |
| FN-42 | What treatment does not do: the deposit stays, other deposits remain, dead muscle becomes scar | S4-06, S4-07, S4-08, optional paper item |
| FN-43 | Mongolian statistics with year and source (worksheet and teacher guide only) | S5-03 (worksheet), level IV task, F.5 |
| FN-44 | Textbook statements the lesson does not repeat, each with its replacement (for the teacher guide) | F.4 |
| FN-45 | Heart rate used for the sound and the gauge | S1-01 |
| FN-46 | Magnification of the cross-section map in Scene 2 | Scene 2 label strip |

Terms that GLOSSARY.md must supply:

| Group | Terms (English keys) |
|---|---|
| Revision terms, in the grade 7-9 textbooks | red blood cell; platelet; white blood cell; phagocyte; phagocytosis; magnification; cholesterol; inner layer of the artery wall; risk factor; fibrin; blood clot; heart attack; hardening of the artery - atherosclerosis; cholesterol deposit; hard layer; activated platelet (the textbook's verb) |
| Extension terms (second label, marked) | left anterior descending artery; neutrophil; monocyte; macrophage; LDL; fibrous cap |
| PROVISIONAL until the human reviewers decide (Q-31) | plaque (one word); endothelium; catheter; stent; balloon |
| No Mongolian source found | foam cell; guide wire; scar (of heart muscle); X-ray picture of the arteries; tracer |
| Descriptive stand-ins for Scene 4 | thin flexible tube; small balloon; metal mesh tube |
| Interface words | calm view; slow motion; medic's log; skip step; back to menu; continue; save to log; hint; prediction ("you predicted / you saw"); new student; finish; the names of the dial marks (stopped, real speed, replay) |

End of document.
