# SCENES - scene-by-scene step list, completion conditions and timing (owner: lesson-designer)

Status of this file: DRAFT for GATE 1 (T-004 step 3, revised in steps 9 and 10). Parts done: conventions, A, B, C (all scenes and both calm pauses), D, E, F, G, H, I - complete. Reviews received and owed: part H.5.
Revised 2026-12-03 after UI_RULES, SOUND_LIST and ART_BIBLE (14:29 +0800; what changed, by step id: part I.5; rulings on the other drafts: part I).
Revised again 2026-12-03 (15:02 +0800) after `docs/content/FACTS.md` and `GLOSSARY.md` at commit cdcbf98 (R9 and R8 applied; Ruling P) and the science review `docs/reviews/bio-2026-12-03-ART_BIBLE-S1.md` (c1c214a): what changed, by step id: part I.6; the new totals: part H.1.
Revised a third time 2026-12-03 (15:49 +0800) after `docs/content/SCRIPT.md` (8f6eb28), the revised `docs/agent/UI_RULES.md` (380bd76: the five conflicts settled, J.4 and J.8), `docs/research/S1-kinematic-flow-model.md` (de8c67a), `docs/art/ART_BIBLE.md` (8e2c0c6) and `docs/audio/SOUND_LIST.md` (1460b3e): what changed, by step id, and every ruling: part I.7.
Revised a fourth time 2026-12-03 (17:05 +0800; T-004 step 10) after the SCRIPT second pass (1738f97), its QA re-check (66681ca) and SOUND_LIST (e99b692): what changed, by step id, the new route totals and every decided default: part I.8.
Written: 2026-12-03 (started 13:29 +0800). Nothing here is implemented; nothing in `src/` changes before GATE 1 (D-004). Nothing here is verified on a headset or with a student: every second, size and angle is a design value.

What this document is: the learning design of the lesson, step by step, with a reason for every step. Code and
`docs/content/SCRIPT.md` will cite the step ids (`S1-03`). What it is not: the final student text (that is SCRIPT.md, Mongolian,
after biomedical review) and not a source of facts (that is `docs/content/FACTS.md`).

Inputs: `docs/CONCEPT.md` (written before the research), the design defaults Q-08..Q-34 in `docs/agent/BACKLOG.md`, and the
fact-checked reports R1, R2, R4, R6. R5 and R7 are not fact-checked: ideas taken from them are marked "idea from R5 / R7"
and are not facts. The revision also read three drafts written against this file: `docs/agent/UI_RULES.md` (binding for
input, layout, text sizes and comfort; its rule ids `UI-xx` are cited below), `docs/audio/SOUND_LIST.md` and
`docs/art/ART_BIBLE.md`; and research report R9 for the emergency number. The review of UI_RULES from the teaching side
is `docs/reviews/lesson-2026-12-03-UI_RULES.md`; its findings are cited as `LD-xx`.

## Conventions used in every part

Placeholders (no medical number or Mongolian term is written in this document):

- `[FACT: FN-xx short description]` = a number or claim that FACTS.md must supply. FN-xx is this document's need id; the
  full list is in part H ("Placeholder index"). The script writer binds each FN to a FACTS row (`F-xxx`).
- `[CONFLICT UI-xx]` was the mark for text kept against a rule of `UI_RULES.md`. The five conflicts of the first
  revision (UI-22, UI-27, UI-34, UI-46, UI-51; G-21 to G-25) are all settled in UI_RULES J.8 as this document asked, so
  no mark is left. A new conflict would be marked the same way.
- `[TERM: english term]` = a Mongolian term that GLOSSARY.md must supply. "(PROVISIONAL)" marks the words that wait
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
(S1-05, S3-04, S4-02: 90 s in all; S1-07 is no longer among them - science review SH-01). Recaps, predictions that an outcome depends on, and everything in Scene 2
are never dropped: the slowest student needs them most. The pace keeper never completes a step for the student: it only
decides which steps are offered. What was not offered is written to the log as "not offered", never as "failed".

Wrap-up at the planned headset time (28 minutes; a preset that can only be lowered; UI-27, settled as asked): at the next step
boundary, and at the latest 60 s after the mark (the step in progress is then paused like the calm view and logged "not
reached"), one still panel says that the lesson is ending (one press). The wrap-up holds at most 60 s of targets; if fewer
than 60 s remain before the 30-minute stop, the call question is left out. Then, if the call of S3-06 has not been made, its
last part is offered (one bridging line as in S3-90 and the question "what should the person beside him do?"); then
the lesson goes to S5-04, the log. Steps that were not reached are logged "not reached". No standing "last scene" label
is shown anywhere (the SCRIPT string `WRAP.note.1` is not used). The reasons, accepted in UI_RULES J.8: (1) a standing "last scene" label is a countdown in all but name (part D: no
timer on screen), (2) the strip is the place for the truth about the view, and (3) a student who is far behind should
reach the life message and the log before the 30-minute stop, not be cut off in the middle of Scene 2 or 3.

Input vocabulary (all of it works with ONE controller in EITHER hand, or with the mouse; RU-12, UI-60: controller ray
and trigger; no dwell, no grab, no thumbstick, no hand tracking, no head ray). The numbers are those of `UI_RULES.md`
part E; none is verified on a headset:

| Word in the step tables | What the student physically does |
|---|---|
| aim + trigger | Points the ray at a target of 3 degrees or more (RU-11) and presses the trigger. "Continue", "next" and every answer are such targets. The press counts when the trigger is let go on the same target (UI-61) |
| dial step | aim + trigger anywhere on the dial face, which is one target of 8 degrees or more; one press = one mark. The next mark is outlined on the dial and named in the caption before the press. There is no backward step and, in the first build, no grip-and-turn (UI-68; G-03 closed) |
| hold | aim + trigger held down on a target of 4 degrees or more. Once the hold has begun the ray may wander; a slip shorter than 0.3 s is not a release; releasing stops. No step asks for one continuous hold longer than 5 s, and each hold row says what is kept after a release. "Tap instead of hold" (menu, teacher preset) turns every hold into press-to-start, press-to-stop (UI-67) |
| scan | aim + trigger near a cell: the cell nearest to the ray inside a cone of 3 degrees half-angle is outlined, stays the candidate for at least 0.3 s, and the press takes it. Only cells between 0.75 m and 10 m away that move slower than 20 degrees per second are offered (UI-63). The scanned cell appears as a STILL copy on the scan plate (RU-13: no text on moving objects) |
| choose | aim + trigger on one answer button or picture card. Answers are inert for 1.0 s after the panel appears (UI-61) |
| calm press | ENTERS a calm view: any face button (A, B, X, Y) of either controller, or the "Calm view" target on the control bar; the Space key on the desktop. The thumb buttons only ever make things calm: in a state that is already calm they do nothing. LEAVING is an aimed press on "continue" on the calm panel, or on the bar target (UI-21, revised; G-04 closed) |

Where things are (UI_RULES "Definitions" and part C). This replaces every "on the cockpit console" of the first draft:
the near console is nearer to the eyes than a ray target or a text may be (UI-42), so nothing is pressed or read on it.
The design eye E is 1.20 m above the cockpit floor, and in Scenes 1-3 the floor rests on the artery wall, so E is
1.20 m above the wall (UI_RULES UI-01 and "Definitions"; S1 uses 1.2 m; the art bible's 1.6-1.85 m is superseded by
this default, and every distance and pixel figure below is taken from E). Pixel figures use the measured eye buffer:
about 15.2 pixels per degree horizontally and 13.3 vertically straight ahead (PERF_BUDGET part C note 1, headset run
M1), not the 18.3 of R3. Seen from E, on a shell 1.25 m away:

- World window: the task in the world. During a task step nothing to read or press is in it.
- Reading panel, one at a time, in the layouts of UI_RULES C.2a. In a TASK step (the action is in the world or on an
  instrument) it is a caption: 2 lines (43 characters fit, 40 planned, 80 a caption) and a third, reserved line for the
  hint; a dial step that changes a scale value puts the new value as one BIG line 1. In a READ step it is a full panel:
  explain (title, up to 3 lines, a row of up to 2 buttons), question (up to 2 lines, up to 3 answer rows of a word or a
  sentence of up to 39 characters), card (up to 2 lines, 2 to 4 picture cards, an optional button row), list (the menu,
  the teacher page) or figure (below).
- Wall-work layout (UI-17, new): in a task step whose target is ON the wall, the caption stands at the upper caption
  place (centre at eye level) and the wall target zone below it is free, so the worked wall is 4.2 to 6.1 m away. In the
  standard layout the nearest wall a student can see straight ahead is 7.0 m away. The wall-work steps are named in the
  Layout lines of Scenes 2 and 3; part I.7 lists which of them NEED the wall that near.
- Figure page (UI-34 and UI-31, settled as asked): a full panel with one still picture up to 40 degrees wide, up to 2
  lines and a row of up to 2 buttons (picture 9.6 / 11.9 degrees high), or without a button row when the step's action
  is a hold or a dial (14.9 / 17.1 degrees). A picture at another magnification than the label strip states, or of a
  wider field than its own width, carries a FOOT: a drawn scale bar with its length and the picture's own
  magnification, both computed by the build; while it is shown the strip note says that the magnification differs.
  Used by the steps listed in G-22, and since this revision also by S1-05 and the still form of S1-07, and by the
  mechanism page of S2-03.
- Two instrument slots, left and right of the panel, one instrument each. The CONTROL slot is on the side of the
  writing hand chosen in S0-02 (UI-60) and holds what the student presses or holds: a dial, a hold button. The READ-OUT
  slot is on the other side and holds what the student reads: the scan plate, the small cross-section map, the small
  heart-muscle diagram, the pressure gauge, a small screen for the real-speed streaks. Instruments carry drawn marks
  and digits only; every word is in the reading panel (no text may sit more than 21 degrees to the side, UI-43).
- The patient monitor (`Cockpit_Monitor`; UI-44, settled as asked; ruling on SOUND_LIST SQ-19, part I.3): ONE
  read-only instrument in a zone of its own, zone M (yaw 22-30 on the read-out side), from S0-04 to the end; never a
  target, never moved, no word and no digit on it. Two readings: a needle that beats (the patient's heartbeat, always at
  real speed) and a bar for the flow in this artery. Two drawings: LIVE, and PAUSED - both readings frozen where they
  were, dimmed, under a drawn pause mark (two upright bars), never a flat line. PAUSED is drawn whenever the heartbeat
  sound rests: in every calm state (rule 4), while time is stopped, while the age dial runs and while S1-07 is held or its still picture is shown. The moving
  reading is called the "needle" in every document (never "trace"; decided default).
  Inside LIVE the flow bar has one more drawn form, "not measured yet" (an empty, dashed bar), between the first
  balloon and the contrast run of S4-06. The fallback of the first revision is not taken.
- Label strip and control bar: fixed, below the panel (rule 9 below; F.1).

Rules that hold for every step (so the step tables do not repeat them):

1. A step completes only by the deliberate action in its "does" column. Nothing completes by looking, hovering,
   waiting or being near something (UI-77).
2. Hint ladder (UI-86 and UI-48 as revised; G-12 closed). PER PAGE, not per step: the timers start when the page has
   faded in and its reading allowance R has passed, R = 2 s + 1 s per 12 characters of everything new on the page; on a
   page where something must be watched first (a run, a redraw, the quiet of S3-05) they start when the action becomes
   possible; after an accepted action that advances the step without a new page (a droplet of S2-04, a stretch of S4-03,
   a dial mark) the waits run again without R. They run only while the step is active. PRESS pages (the action is one
   press on a named or outlined target: next, an answer, a card, save, a named button, a dial step): hint 1 at R + 6 s,
   hint 2 at R + 16 s, hint 3 at R + 30 s. FIND pages (scan, aim at a place, a search, ordering, every hold, the fit
   check): R + 12 s, R + 26 s, R + 45 s. Hint 1 is one line (at most 43 characters) in the place its layout gives;
   hint 2 outlines and pulses the target, with a sound (shape and sound, not colour alone); in a hold step hint 2 also
   offers "tap instead of hold"; hint 3 outlines "Skip step" once. In a PREDICTION hint 1 is a fixed line in words ("a
   guess is enough: no answer is wrong"), hint 2 pulses the answers, hint 3 repeats the line, and the skip is never
   outlined. Hints never complete a step and are not written into the step targets; the pilot's per-step seconds
   replace both numbers (H.3).

3. "Back to menu", "Calm view" and "Skip step" are always visible on the control bar and never cover the task
   (UI-50). Skip needs two presses on the same control: the first arms it (a drawn armed mark on the target; the
   words "press again" in the hint line), the second (0.5 s to 5 s later) skips (UI-56). Skip marks the step `skipped` in the log, puts the scene into the state the step would have produced, and
   still shows the step's takeaway line. The "skip" column says what state that is. "Back to menu" opens the menu with
   one press, and opening it loses nothing (UI-51).
4. The calm view (RC-12) is one press away in every step (a thumb button or the bar target; leaving is an aimed press on
   "continue", rule of the input vocabulary). The cockpit glass turns opaque by a fade (no shutter sweeps across the
   view, UI-13), everything that moves is hidden, the sound goes down, and the lesson is PAUSED: leaving the calm view
   resumes the step where it was (UI-22). An authored animation that was running when the glass went opaque (a
   time-lapse run, a replay stage, the tracer, the wire sliding back; none is longer than about 12 s) is put back to its
   first frame under the opaque glass; when the glass has cleared that still first frame is held for 1.0 s, then it plays
   from its start, and the tear of S3-03 always from its 2 s cue (UI-22, settled as asked). Nothing the student did is
   undone and no step restarts. Reason: half an animation seen after a pause of a minute is not an observation, and
   RC-15 asks that the tear is announced.
   CALM STATES (UI_RULES part B; one behaviour for all): the calm view, both calm pauses, the open menu, the teacher page
   and the system panels. In each the heartbeat is silent, the room tone stays, and the monitor is drawn PAUSED (frozen
   readings, dimmed, a pause mark; never a flat line). After the blockage (from S3-05 to the end of S4-06, C2-01
   included) every calm panel adds one line: "The monitor is paused. Dorj's heart goes on beating." (SCRIPT
   `CALM.pan.3`; SOUND_LIST SQ-24). The diagram version S3-91 is NOT a calm state: its glass is closed, but its pages are
   steps with running timers (ruling on SQ-21 there); its heartbeat stays on and its monitor stays LIVE.
   The calm panel's layout (decided default; for the UI owner to write into UI_RULES C.2a, QA re-check m-5): the
   system layout with a title, up to 4 BODY lines and one button row. Up to the blockage it holds 2 lines
   (`CALM.pan.1`, or `CALM.pan.2` in place of its line 2 after 60 s). From S3-05 to the end of S4-06 it holds 4
   (`CALM.pan.1` + `CALM.pan.3`), and in C2-01 4 as well (`C2-01.pan.1` + `CALM.pan.3`). While a Scene 3 step is
   active its button row holds TWO buttons: "continue" and "as a diagram" (`NAV.btn.3` + `CALM.btn.1`, 19 of 22;
   UI-24), which leads to S3-91. Title + 4 lines + a button row is 19.8 of the 21.7 degrees of the panel (C.2a).

5. Text budget (UI_RULES C.2a; RU-06; Q-26): a BODY line holds 43 characters and is planned at 40; a caption holds 80
   planned characters, a full panel 120; a sentence over 80 that must stand in a caption gets an explain page of its own
   before the task (UI-49); a longer thought is split into at most 3 pages turned by a press; line breaks are written in
   the script. Short labels: title 25 (a second title line is allowed when the body has at most 2 lines); two buttons in
   a row 22 characters together (one alone 24); a word answer 23, a sentence answer 39 (planned 36), never both kinds in
   one question; card label lines of 7 (four cards), 11 (three cards) or 17 (two cards), up to 3 lines; a callout 2 lines
   of 17; digits on a dial or an instrument 4 (digits, "×", "%" only); the label strip's four values 36 together and its
   one note 44; the control bar one word each, 4 / 7 / 7 characters. One idea per panel (RU-15); at most one new term per
   panel (UI-47). No text changes on a timer (UI-48). No label is written in capitals only (RU-04; the three shell
   strings go to sentence case, SCRIPT `SH.btn.1`). Picture cards are used where a picture says more (P1, P2, P3, P4a,
   P3b), no longer because an answer row is too short.

6. Wrong answers: a prediction is never right or wrong when it is made; every choice completes the prediction step. In
   a classification task the first choice is recorded; after a wrong choice the lines of the panel are replaced by the
   feature to look for and the student chooses again. After two wrong choices the wrong buttons are dimmed. There is
   no fail state, no red, no buzzer (UI-82).
7. Predict-then-test protocol: (a) the question appears before the scene shows the answer; (b) the student commits by
   choosing; (c) the choice is locked, the panel says "written to your log" (UI-83); (d) the student performs the
   test; (e) the panel shows "You predicted ... / You saw ..." side by side, with no judgement word. Recorded: the
   option chosen, never a response time.
8. Recap protocol (RU-15; the one rule in R4 with evidence from this age group, CL-60): Scenes 1 to 4 each end with a
   recap that the student triggers: a takeaway sentence with one gap and three one-word answers (question layout: the
   gap sentence fits 2 lines), then a page with the whole takeaway (at most 3 lines) and "save to log". Scene 0
   teaches controls and has nothing to recap; Scene 5 is the recap of the whole lesson.
9. Label strip (UI-52 as revised): row 1 holds four VALUES behind drawn icons (magnification; scale "1 m here = ...";
   time mode and factor; thinning "1 of N"), 36 characters together; row 2 holds ONE note (44 characters). It is shown in
   Scenes 1 to 4 and in Scene 0 from S0-06. Every value is read from the running simulation. When a value changes, its
   field is outlined, the new value is line 1 of the caption at BIG size until the next press, and the note of that step
   is the value's sentence form. Order of the notes when several are in force: (a) what is hidden or speeded up, while a
   run plays ("blood flow hidden"); (b) the exaggeration in view (enlarged, thickened, tinted, "measured in tubes",
   "seen in mice") and "different magnification" while a picture with a foot is shown; (c) the sentence form of a value
   in the step in which it changed; (d) the standing notes, which take turns from step to step, never on a timer: the
   scene's own note (Scene 1: "the lamp is ours"; Scene 4: "different magnification") and the MONITOR NOTE "Heartbeat:
   real speed" (`[TERM: heartbeat: real speed]`; ruling on SQ-23 in part I.7: the words stand on the strip AND in the
   S1-01 caption and on the log page; never on the monitor). A displaced note comes back when the higher one ends, and
   every note is on the "what we simplified" pages of the log (S5-04). Each scene section gives the strip's state; part
   I.4 places every row of the art bible's label register.

10. No narration is assumed (Q-27: text first). If narration is added later it says the panel's idea and is silent
    while the student aims or scans.
11. Feedback wording is encouraging and blames nobody: not the student for a wrong guess, not the patient for his life.
12. The emergency number is ONE changeable string (`EMERGENCY_NUMBER`; the name is a proposal for the code owners),
    written `[FACT: FN-35]` in this document. Today it is "103" (research report R9: the capital's ambulance service
    and the regulator's numbering page, read 2026-12-03; a move to the single number 112 is decided but not in
    service). It is checked again in the week before every release. No panel, picture, sound or worksheet line holds
    the digits except through that string, and every layout that shows it must also fit "112".
13. Nothing in the lesson, the teacher guide or the worksheet promises remote control of the headsets: the build has
    no server (UI-90; G-01 closed).
14. Science wording that the biomedical-content-expert has ruled (FACTS at cdcbf98 and the science review at c1c214a;
    the expert has the veto) and that every "panel says" intent of this document follows: (a) a platelet is never
    called a cell in anything a student reads; a question, button or feedback line in which a platelet is an option
    or the answer says "what" or "which one"; a group that includes platelets is written out - red cells, white cells
    and platelets (Ruling P; object names such as `Cell_Platelet` are not student text). (b) The heart attack of the
    lesson is "the classic heart attack - the kind found in most cases that have been studied"; "a heart attack can
    also happen without such a clot" is said once (S3-06). (c) The number of minutes of the muscle timeline stands
    only in a sentence with "in animal experiments", is followed by the sentence about the call, and is never a
    deadline or a safe time. (d) No minute target, dose or percentage of the national guideline stands in a student
    line: FACTS rows F-167 to F-174 are teacher-guide material. (e) Entry at the wrist is "usually". (f) The lining
    over an early deposit is "unbroken", never "healthy"; fat particles are "carried through" it, never "slip
    under"; no wound is needed. (g) The treatment "opens this one place"; the disease remains; the story's complete
    success is said not to be the rule. (h) The thinning number is computed by the build and is quoted by no step;
    Scene 4 is never labelled "real time"; the cap is never shown or said to thin; no region of the heart is marked
    as fed by the lesson's artery until FACTS has a row for it.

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
| LO1 | points to the coronary arteries on a heart, picks out the one this lesson is about, and says what they do for the heart muscle | Б9.2и, level I | S0-04 | S4-01, S4-03 (finds the same artery again on the picture of the coronary arteries); paper Q1 | Yes (pp. 52-54). The name of the single artery is an extension |
| LO2 | tells a red cell, a platelet and a white cell apart by shape and gives one job of each (carrying, clotting, defence) | Б9.2к in part: blood-cell criterion А, levels I-II; revision of Б7.2ж | S1-02 to S1-06 | S3-02, S3-03 (uses it to predict and identify what sticks to the crack first); paper Q2 | Yes (pp. 57-63). Extension inside it: the scale statement and "blood is crowded, this view is thinned" (S0-05, S1-07) |
| LO3 | explains in the right order, in their own words, how a fatty deposit forms INSIDE the artery wall over decades (fat enters the wall, white cells follow and stay, the deposit grows outward first, the channel narrows late), and gives at least two habits and heredity as causes | Б9.2и first half, level II | S2-01 to S2-07 | S2-08, S5-01; paper Q3 and the open question Q6 | Yes, simplified (pp. 54-55). Extension: growth inside the wall with the channel preserved; the named cell types |
| LO4 | explains what follows when the deposit breaks open: platelets stick first, fibrin threads and red cells make a clot, the blood stops, and the heart muscle beyond it does not die all at once: it begins after a delay and goes on for hours (`[FACT: FN-33 muscle injury timeline, measured in animal experiments]`) | Б9.2и, level III (consequences); blood-cell criterion А, level III terms «цус бүлэгнэх», «фагоцитоз» | S3-02 to S3-06 | S3-07, S5-01; paper Q4 and Q6 | Yes for the sequence (pp. 55, 62-63). The timeline corrects the textbook's 20-minute sentence (p. 56): teacher note needed |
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
| 7:00-12:00 | VR, Scene 1 | Blood flow in the artery | 9 |
| 12:00-13:00 | VR, calm pause 1 (C1-01) | Cockpit glass opaque, nothing moves; one thinking prompt | 10 |
| 13:00-19:00 | VR, Scene 2 | The deposit over decades | 16 |
| 19:00-23:00 | VR, Scene 3 | From crack to clot | 20 |
| 23:00-24:00 | VR, calm pause 2 (C2-01) | Cockpit glass opaque; the magnification changes behind it | 21 |
| 24:00-29:00 | VR, Scene 4 | Tube, balloon, mesh tube | 26 |
| 29:00-31:00 | VR, Scene 5 | Debrief in the headset, medic's log | 28 |
| 31:00-33:00 | Class | Headsets off. Two minutes of talk in pairs: what did you see, how did it feel (R4 Q11) | - |
| 33:00-36:00 | Class, worksheet side B | Task 1: four empty boxes - draw or write, in your own words, how the heart attack happened | - |
| 36:00-39:30 | Class, worksheet side B | Post-questions Q1-Q6 (the same concepts as side A) | - |
| 39:30-40:00 | Class | Homework: the data-to-graph task (criterion level IV); worksheets collected | - |

Hard stops built into the app (presets; the teacher can lower them before the lesson, never raise them - UI-28): at 28
minutes of headset time the wrap-up of the pace keeper begins (conventions; UI-27); at 30 minutes the app
goes to the calm view with the "take off your headset slowly" panel, which shows the log code and has no "continue",
and saves the state. This is a safety limit, not a step completion: unfinished steps are logged as "not reached".
Headset time counts whenever the picture is on the student's eyes, the calm view, the menu and a pause called by the
teacher included (UI-26); it does not count while the headset is off.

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
| A. Headset (short route: 10 min 5 s of steps, about 45 s to put the headset on and answer "new student", about 40 s to take it off and wipe it, 30 s of slack) | one group, one headset each | SHORT steps only: Scene 0 (S0-01, S0-03, S0-06), Scene 1 (S1-01, S1-02, S1-03, S1-06, S1-07, S1-09), a two-page bridge "37 years later" (S2-90: the deposit and the cap get their first use there), Scene 3 (S3-01, S3-02, S3-03, S3-05, S3-06), Scene 4 (S4-04 with one extra caption, `S4-04.cap.0`, that names the new magnification and the wire already in place, S4-05, S4-06; S4-03 is tier MAIN since the second revision and is not on this route: its 45 s pay for S1-07), then the log (S5-04). The short route is a preset of the lesson link (`route=short`), not a menu item; on it the app asks "continue / new student" whenever the headset has been off for more than 30 s (F.3), so the next student of the round does not inherit a log. No calm pauses (under 10 minutes on the head; flow on screen about 5) | LO2, LO4, LO6 |
| B. The deposit over 37 years | one group at a laptop running the same build in desktop mode (mouse), or with printed picture cards if there is no laptop | One student drives Scene 2 with the mouse; the others commit the prediction P2 on paper before the dial is turned, then fill in the wall drawing on the worksheet. With cards: put five cross-sections (ages 15 to 52) in order and mark where the channel first narrows | LO3 |
| C. The doctor's card | one group at their desks | Count the pulse at the wrist (the artery the tube usually uses; Scene 4); the risk-factor table of the worksheet (modelled on the textbook's own exercise, «Биологи IX» p. 53, not copied); the data-to-graph task with `[FACT: FN-43 Mongolian statistics for the worksheet]` | LO1, LO5 including level IV |

While waiting at station A (the minute before a headset is free): the incoming student reads the "what you will do"
card and writes prediction P3 (what sticks to the crack first) on the worksheet. The headset then asks the same question, so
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

### B.4 The jury demo route (about 7 minutes, measured; the 5-minute form withdrawn)

Started by the lesson link with the demo preset (`route=demo`, or `route=demo5` for the shorter form without Scene 4) or from the
teacher page - routes are presets, not items of the student's menu (UI-91) - so a juror never sees a skipped step. No
calm pauses. One presenter stands beside the juror; the headset is cast to a screen for the other jurors.

Fourth revision (re-timed against the SCRIPT strings of the second pass, 1738f97): the first drafts' "5 minutes" did
not hold once the strings existed. Read at 15 characters per second with 1.5 s per press and the authored lengths of
S1 (the method of the step tables), the blocks below sum to 360 s, not 300 s; the third revision's 300 s left out the
reading of most feedback pages. The demo also lacked S3-01, so the juror met the tear without the announcement RC-15
asks for ("this is a model animation; nobody is in pain in front of you"); S3-01 is now in the demo, which also makes
the route variant `S3-05.cap.0` unnecessary (S3-01 gives the clot its first use). Default taken (D-008; the slot is
not known, G-14): the demo is 6 minutes; for a slot of 5 minutes the presenter uses the 5-minute form at the end of
this part. (Superseded by the fifth revision below.)

Fifth revision (T-006 fix round 1, decision D-014; QA review `docs/reviews/qa-2026-12-04-T-006-preview.md` M-6):
re-timed to the MEASURED driver run of the built demo instead of the arithmetic. The playthrough driver (`audit.sh
dev=play preview=1 route=demo`, unpaused; per step: active seconds of animation and lock-out + characters / 15 + 1.5 s
per press) gives 413.0 s = 6 min 53 s for page 1 of S5-04, about 7 minutes with its simplification page. The arithmetic
of the fourth revision left out the active time of S3-03 (the cue, the tear and the captures: 20.6 s before a word is
read) and of S3-05 (12 s stage, 3 s quiet and the press: 18.2 s), which the replay factor fixes, and the block fades of
S2-04. The jury demo is therefore NOT cut further now; it is about 7 minutes, and the driver reads nothing twice, never
searches and hears no presenter, so a juror with a presenter is slower still (device check DC-T6-11, a stopwatch run).
The 5-minute form is WITHDRAWN as a promise: `route=demo5` stays available as a route (the demo without the Scene 4
block), but it measures 352.5 s = 5 min 52 s and does not fit a strict 5-minute slot. No step, page or string changed
in this revision. The table below gives the measured seconds; the arithmetic of the fourth revision is kept in
brackets for comparison.

What the juror must have experienced by about second 73 (measured; 67 by the arithmetic): (1) read one sharp line of text and confirmed it with one
press - the lesson respects the user; (2) turned the magnification dial four times and gone, by the juror's own hand
and without any flight, from a heart model in front of the cockpit to hanging cells inside the artery - the link to
the school microscope; (3) turned the time dial and seen the still cells start to drift while the label strip states
the magnification, the slow-motion factor and the thinning - honesty as a visible feature. By then the juror has
acted three times, has not read more than three short panels and has not been moved.

| Seconds (measured) | Steps (in this order) | Measured s per step (fourth revision's arithmetic) | Why it is in the demo |
|---|---|---|---|
| 0-10 | S0-01 fit check (one press on the card with the matching number) | 9.5 (11) | Comfort first; the calm-view control is shown as a single hint line instead of S0-03 |
| 10-55 | S0-06 dial descent (four presses; no P0 on the demo; the micrometre page between the third and the fourth press, as on every route, so that «мкм» has its first use - fifth revision default) | 45.7 (34) | The "why VR" answer: scale you cannot hold on a slide |
| 55-73 | S1-01 time dial (two presses; the real-speed streaks last at most 3 s; "next" after the slow-motion caption) | 17.5 (19) | Honest time; the artery comes alive by the juror's action, and the heartbeat stays on the monitor at real speed |
| 73-108 | S1-03 scan and name a platelet, with the answers of S1-02 (the platelet's first use, `S1-02.ans.3`); S1-07 true density (hold, with its two sentences) | 16.5 + 18.7 (17 + 19) | Mechanics = biology; the honesty moment no comparable product was found to have (idea from R5). S1-07 is a fixed step of every route (science review SH-01) and does not leave the demo |
| 108-210 | S2-02 prediction P2; S2-04 white-cell task (first caption `S2-04.cap.0`, the deposit's first use; three droplets, on the cell block, with its two world fades; no term pages); S2-05 from mark 3 (`S2-05.cap.5`) on the window block, one run to mark 4, then its figure page | 15.6 + 58.4 + 28.5 (10 + 45 + 23) | Predict-then-test and the lesson's main surprise: the helper becomes the problem, and the channel hardly changes |
| 210-342 | S3-01 the announcement page (both buttons; the diagram choice works as on every route); S3-02 prediction P3; S3-03 the crack, the scan and the feedback; S3-05 the blockage (the red stage of 12 s, a quiet of 3 s, the first caption page only; `dial == stage 3 && page == 1`); S3-06 in its demo form: the "classic heart attack" page and the call question only (no P3b, no clock: the clock captions are not shown in part, because the 20-minute sentence never stands without the call sentence) | 11.8 + 13.6 + 48.9 + 31.5 + 26.1 (11 + 10 + 33 + 20 + 23) | RC-15 first; the grounding from Scene 1 pays off; the life message is an action; the sentence a physician on the jury will look for ("can also happen without such a clot") is there |
| 342-404 | S4-04 balloon (its first caption `S4-04.cap.0` names the new magnification and the wire already in place; the real inflation time is named); S4-06 flow returns, page 1 only (the diagram under its illustration label; the scar is not named on the demo, and the "in real life it does not always" line is on the simplification page shown in S5-04) | 39.1 + 23.0 (33 + 22) | Agency: the juror reopens the artery; the scale change is stated, not hidden |
| 404-423 | S5-04 medic's log: page 1 (the juror's predictions beside what happened) and the "what we simplified" page | 8.6 for page 1 (18); the simplification page about 10 more | Evidence of learning design in one screen |

Measured sum (fifth revision): 55.2 + 17.5 + 35.2 + 102.5 + 131.9 + 62.1 + 8.6 = 413.0 s = 6 min 53 s to the end of
S5-04 page 1, about 423 s = 7 min 3 s with the simplification page, before any presenter's words. Against the
fourth revision's blocks: Scenes 0-1 107.9 s for 105, Scene 2 102.5 for 80 (S2-04 58.4 for 45), Scene 3 131.9 for
100 (S3-03 48.9 for 33, S3-05 31.5 for 20), Scene 4 62.1 for 55. History (fourth revision, superseded): 12 + 35 + 20
+ 38 + 80 + 100 + 55 + 20 = 360 s = 6 min 0 s; by the arithmetic 348 s (11 + 34 + 19 + 36 + 78 +
97 + 55 + 18; the block fades of S2-04 and S2-05 add 3 s, the micrometre page 4 s, the "next" of S1-01 2 s), so 12 s
of slack, most of it for the presenter's words. The demo uses shortened forms of its steps (three droplets instead of four; no term and
second pages, except the first-use forms R-9 requires; S2-05 from mark 3; S3-05 with its first caption page and a quiet
of 3 s instead of 4 s; S3-06 without the muscle clock; S4-06 page 1) and preset states (the age dial starts with the
fatty streak already there). The four dial presses of S0-06 take at least 8 s by rule (UI-11); the Scene 3 block is
the longest part (131.9 s measured; its replay stages are fixed by the replay factor and are not shortened for the
demo). The app text stays Mongolian (hard rule).
For a jury that does not read Mongolian the presenter hands over a one-page English gloss of the demo panels (open
question G-14). Conditions for the code (QA re-check of SCRIPT, "conditions"): S1-03 uses the three answers of S1-02;
`S2-04.cap.0` is the first caption of S2-04; S3-05 shows `S3-05.cap.2`, and the strip note `NOTE.note.21` (which names
the clot) may stand there because S3-01 has given the clot its first use.

The shorter form (`route=demo5`; WITHDRAWN as a 5-minute promise in the fifth revision, D-014): the same route WITHOUT
the Scene 4 block, and S5-04 with page 1 only. Measured 352.5 s = 5 min 52 s (fourth revision's arithmetic: 12 + 35 + 20
+ 38 + 80 + 100 + 12 = 297 s); it does not fit a strict 5-minute slot and is offered only as "about 6 minutes, without
the treatment". The story then ends at the call (S3-06: "the ambulance is on its way") and the log; the presenter says
in one sentence that the full lesson goes on to the treatment. Reason for cutting Scene 4 and not Scene 2 or 3: Scene 4
is extension content (LO6), the cut order of H.2 item 5, while S2-04 and S3-03 carry the two mechanics the demo exists
to show. Neither form has been rehearsed with a presenter (DC-T6-11).

## C. The scenes, step by step

Column guide. "Sees" = what is in front of the student. "Does" = the deliberate action that completes the step.
"Completes when" = the machine-checkable condition (event or state; names are proposals). "Panel says" = the intent in
English, not final text: a caption (task step) must fit 2 lines (80 planned characters), a full panel (read step) 3 lines (120);
"pages" means the thought is split. "Term" = the one new term the panel may introduce. "Facts" = what FACTS.md must
supply. "s" = target seconds, including reading at about 15 characters per second and 1.5 s per press (a design
assumption, not measured; the hint timers use the slower allowance of rule 2). "Skip" = what "Skip step" does after its
two presses. "Comfort" = the R4 or UI_RULES rule that the step depends on. Each scene has a "Layout" line: which steps
are task steps and which are read steps, what stands in the two instrument slots, and (Scenes 2 and 3) which steps
use the wall-work layout. The "s" column counts the first-use pages that SCRIPT puts before a task (SCRIPT R-7).

The story frame (Q-04): the student is a "nano-medic" in a cockpit that never moves. The patient is fictional and in the
third person; he is shown only as a diagram (RC-16); he survives.

### Scene 0 - Lobby and fit check (budget 4:00)

Purpose: make sure the picture is sharp and the student knows the trigger press and the calm view before anything moves,
then answer "where am I?" by going from the whole heart to cell scale in four steps the student takes by hand.

Label strip: hidden until S0-06 (UI-52); from then on magnification `[FACT: FN-02 magnification stops of the dial]`
(changes at each dial step), time "real time", thinning "none". Nothing moves in the world in this scene. From S0-04
the needle of the patient monitor beats and the heartbeat is heard, at real speed (ruling on SQ-01, part I.3).

Place: a still, softly lit room around the cockpit (no flow, no cells). A heart model the size of a football stands in
front of the cockpit, in the world window, 1.0 m or more from the eye (UI-42); it is a model and does not beat.

Layout: read steps S0-01, S0-02, S0-05 and page 1 of S0-04; task steps S0-03, page 2 of S0-04, S0-06. Control slot:
the magnification dial (S0-06). Patient monitor: from S0-04 (on routes without S0-04: from S0-06).

Caption buttons (UI_RULES C.2a rule 7; SCRIPT marks the same in its glosses): a caption ends with "next" (`btn: next`) only where its page
is turned or its step completed by a press on the panel. Scene 0: `next` - the name lines after the hit in S0-04
(`S0-04.fbr.1`, `.fbr.2`) and the lines after the last mark in S0-06 (`S0-06.fbr.1`; the micrometre page and
`S0-06.fbr.2` are full panels with their own button); `none` - the S0-04 search caption (`S0-04.cap.1`) and every dial
caption of S0-06 (`S0-06.cap.1` to `.cap.5`). No hold in Scene 0, so no `tap`.

| Step (tier) | Sees | Does | Completes when | Panel says (intent) | Term | Facts | s | Skip | Comfort |
|---|---|---|---|---|---|---|---|---|---|
| S0-01 (SHORT) | The launch panel (card layout): one test line at SMALL size (1.2 degrees, UI-95; the first drafts' 1.0 degree is under the pixel floor of the measured eye buffer), within 5 degrees of straight ahead, that carries a random three-digit number and the capitals Ө О Ү У (the test pairs Ө / О and Ү / У of UI_RULES C.4; SMALL carries no lowercase); three number cards and a card "I cannot read it" | Puts the headset on, adjusts it, then chooses the card with the same number | `select(UI_Fit_Card)` with the matching number. A wrong card or "I cannot read it" opens the help pages (move the headset up or down, the strap, ask the teacher about the lens setting; at most 3 figure pages) and then a NEW number. After a second failure the panel says "raise your hand" and offers a named button "go on"; the log gets `fit_unconfirmed` (UI-95, revised). "Skip step" is not taught as the way on in the first step a student ever does | "Find the card with the same number." Reason for the step: about a third to a half of students of this age are below the narrowest lens setting (R4); a blurred lesson teaches nothing. Reason for the number instead of the first draft's "I can read it / It is blurred": a first-time user has never seen a sharp headset picture and says yes; digits do not test reading skill | - | - | 90 | Logs `fit_unconfirmed`, continues | RC-14, UI-95. The test line is at 1.2 degrees (SMALL), within 5 degrees of straight ahead; the student matches the number, and the four capitals are there so that a student who cannot tell Ө from О or Ү from У presses "I cannot read it" (whether the lead-in `S0-01.pan.1` should say so is for SCRIPT). A wrong card gets the neutral press sound, not the "look again" sound: it is information, not a mistake. Device checks DC-R4-06, DC-UI-01. Review finding LD-22: how many students fail is not known |
| S0-02 (MAIN) | A full panel with two buttons side by side: left hand, right hand | aim + trigger on the button for the hand they write with | `select(UI_Hand_Left)` or `select(UI_Hand_Right)`; it decides which instrument slot is the control slot, the dial side (UI-60) | "Aim and press the trigger with your writing hand." Reason: teaches the one input of the lesson and makes left-handed use a first-class case, not a setting to find | - | - | 15 | Keeps the default (control slot on the right) | RU-11 targets of 3 degrees or more; hover gives outline, sound and a short vibration (RU-12). Nothing else depends on the hand: every step works with either |
| S0-03 (SHORT) | The "Calm view" target on the control bar is outlined; a figure page shows a drawing of the controller with its round thumb buttons | calm press (a thumb button or the bar target): the glass turns opaque and the calm panel appears; then aim + trigger on "continue" on the calm panel | `calm_entered && select(UI_Calm_Continue)` | "The round button under your thumb makes everything quiet. Try it now." On the calm panel, once: "Nothing moves. Press continue to go back." After: "You can use the calm view at any time." Reason: the way in must be learned before there is anything to leave, and so must the way out, which is now an aimed press (UI-21: the thumb buttons only enter) | `[TERM: calm view]` | - | 20 | Outlines the control once and continues | RC-12, UI-20 to UI-22: stillness within 1 s; a pause, not a restart. The glass fades, no shutter moves (UI-13). DC-UI-06 asks how often a thumb button is pressed by accident; UI_RULES J.7 item 5 asks whether students find the aimed way back out (pilot) |
| S0-04 (MAIN) | Page 1 (figure page): the patient card (age, "chest pain", a body diagram); the patient monitor appears, its needle begins to beat and the heartbeat is heard. Page 2 (task): the heart model in the world window with its coronary arteries drawn on the outside | "next"; then aim + trigger on the artery that runs down the front of the heart | `select(Cockpit_Heart_LAD)`. Another artery: the caption names it, the student tries again | Page 1: who the patient is, in one sentence. Page 2: "This heart feeds itself through these arteries. Find the one that runs down the front." After the hit: its name, and that these arteries feed the heart muscle itself (in the caption: the name is too long for a callout). No region of the heart is marked, hatched or named as fed by this one artery: no source has been read for it (FACTS F-027; science review AB-08). Reason: criterion level I asks the student to point at the coronary arteries and state their function; the student will have to find this artery again in Scene 4 | `[TERM: left anterior descending artery]` (extension) | `[FACT: FN-04 function of the coronary arteries; name and course of the lesson's artery. OPEN and not used by any step: the region this artery supplies]`, `[FACT: FN-45 heart rate used for sound and monitor]` | 35 | Highlights the artery, shows its name | Still model 1.0 m or more from the eye (UI-42). The monitor needle is the only thing that moves in Scene 0; the sound is anchored on the monitor, not on the model, which does not beat (SQ-01) |
| S0-05 (MAIN) | A full panel (card layout) with four picture cards: a grain of rice, a coin, a dinner plate, a table | choose one | `predict(P0)` | "You will be magnified `[FACT: FN-01 main magnification]`. Guess: how big will ONE red cell look?" The word "guess" is there on purpose: this is the first prediction, and the panel says once, in words, that no answer is wrong (a pulsing hint cannot say it; review LD-10). Reason: commits the student to a scale idea before the dial shows it; it is the bridge to the grade 7 microscope lesson (Б7.2ж) | - | `[FACT: FN-03 red cell size and its size at the main magnification]` | 20 | Records "no prediction" | Card label lines of at most 7 characters, up to 3 lines, with four cards (UI_RULES C.2a budget 5) |
| S0-06 (SHORT) | The magnification dial in the control slot, with five marks drawn as pictures (heart, artery, channel, dots, cell). At each mark the world outside the glass is a STILL picture: the heart; the artery on its surface; the open channel of the artery; cells as dots, as under the school microscope, with one dot ringed; then hanging cells at full size, time stopped - the ringed dot is now a red cell in the same direction (the art bible's anchor through the fade). The label strip appears; at the last mark a 1 m scale rod (`Cockpit_ScaleRod`, without text) reaches out from the cockpit | dial step, four times | `dial(Cockpit_MagDial) == last mark` | Per mark, caption line 1: the new magnification at the largest text size; line 2: what you see. At the last mark: "The dot you saw is this red cell. You predicted a ... ." and the scale bar, shown by the rod. Reason: each mark is a separate press, so the student performs the scale change instead of being flown through it | `[TERM: magnification]` (revision) | `[FACT: FN-02]`, `[FACT: FN-01]`, `[FACT: FN-03]` | 45 | Sets the dial to the last mark with one fade; shows the scale bar line | RC-01, RC-10, UI-08, UI-11: each press is one fade of the world outside the glass (at most 0.5 s each way) while the cockpit and the panel stand still; the next press is locked for at least 1.0 s after the fade, so the four presses take at least 8 s; no zoom of the whole view. The heartbeat sounds more muffled at each mark and stops at the last (time stopped), where the monitor is drawn PAUSED. Each mark that shows cells carries its magnification line and, when cells are drawn separately, the thinning value (register X-20). The micrometre page of SCRIPT (`S0-06.pan.1`) comes between the third and the fourth press, as a page of its own turned by "next" (ruling on QA re-check m-4: a first-use page stands BEFORE the task that needs it, SCRIPT R-7; the unit first appears in the strip value «1 м = 50 мкм» and in `S0-06.cap.5` at the last mark). Counted in the 45 s; shown on the jury demo too (B.4; fifth revision default). Scene 1 begins with time stopped, so the first cell-scale view is still. DC-UI-05 |

Predict-then-test in Scene 0: P0 (size of one red cell), committed in S0-05, tested in S0-06 by a still red cell hanging
beside a grey outline of the chosen object. Recorded: the card chosen.

Scene 0 total: 225 s of 240 s (SHORT 155, MAIN 70).

### Scene 1 - Blood flow (budget 5:00)

Title as SCRIPT `MENU.menu.5` «Цусны урсгал» ("blood flow"). The first drafts' "healthy flow" is withdrawn (QA re-check
m-9; SCRIPT 23.14 c): no FACTS row says that Dorj's artery is healthy, and F-077 makes early changes common even at
15-19. Nothing in Scene 1 says or shows that the artery is healthy or diseased; the wall in view is drawn without a
deposit (a design choice, not a claim; Scene 2 shows where one grows).

Purpose: the student can tell red cells, white cells and platelets apart and say what each is for, has seen that real blood is crowded
and that this view is thinned, and knows where platelets are - the fact Scene 3 will need.

Label strip: magnification and scale bar `[FACT: FN-01 main magnification and scale bar]`; time "stopped" on arrival,
then `[FACT: FN-05 slow-motion factor near the seat (provisional) and what one heartbeat lasts at that factor]`;
thinning `[FACT: FN-08 thinning: about 1 of N red cells shown near you, fewer farther away; N is computed by the build at run time and no step text quotes it]`. Notes, one at a time (rule 9): the standing note "the
lamp is ours: it is dark inside an artery" (art bible X-01), taking turns with the monitor note "Heartbeat: real speed" (rule 9); while the figure page of S1-05 is shown "different magnification" and
"laboratory dye: not the real colour" in turn (X-06); during the test of S1-06 "platelet excess at the wall: measured in artery-size tubes, not in a living coronary artery" (X-05).
The heartbeat is NOT in the cell motion (Q-14): it is a sound and the needle of the patient monitor, both at real
speed. The monitor's second reading is the flow in this artery; in the real-speed seconds of S1-01 the flow bar swells
after each beat (`[FACT: FN-07 in this artery the blood flows mostly while the heart relaxes: the rush comes after the double beat]`; never "fills" - the artery is always full, FACTS F-045, F-162). No panel line says so:
the approved student line of F-162 stays in the teacher guide in this revision (ruling on SQ-18, part I.3).

Place: the cockpit sits near the wall of the artery, facing across the stream (RC-09). The wall and a still haze are
always visible behind the cells (RC-02).

Layout: task steps S1-01 to S1-04, the first half of S1-05, the second half of S1-06, S1-07, S1-08; read steps: the
name questions after each scan, the figure page and the outline cards of S1-05, the prediction of S1-06, S1-09. Control slot: the time dial
(S1-01), "show platelets" (S1-06), the hold button "real blood" (S1-07), the tracer button (S1-08). Read-out slot: a
small screen for the real-speed streaks (S1-01), the scan plate (S1-02 to S1-05), the two bars (S1-06).

Caption buttons (UI_RULES C.2a rule 7; SCRIPT marks the same in its glosses): Scene 1: `next` - `S1-01.cap.3` (it ends the step, or turns
to the optional second page) and `S1-01.cap.4` (shown only to a student who is ahead, like an EXTRA, and not counted
in the 25 s: 22 s by the arithmetic without it); `S1-07.cap.3` (after the release). `tap` - `S1-07.cap.1` and `.cap.2`
(the hold). `none` - `S1-01.cap.1`, `.cap.2` (dial), `S1-02.cap.1`, `S1-03.cap.1`, `S1-04.cap.1` (scans and the
search), `S1-05.cap.1` ("stain" is an instrument button), `S1-06.cap.1` ("show platelets", instrument), `S1-08.cap.1`
(tracer, instrument). The name questions, the "you predicted" pages and the recap are full panels.

| Step (tier) | Sees | Does | Completes when | Panel says (intent) | Term | Facts | s | Skip | Comfort |
|---|---|---|---|---|---|---|---|---|---|
| S1-01 (SHORT) | Cells hanging still. The time dial in the control slot with three marks drawn as symbols: stopped, real speed, slow motion | dial step to "real speed": for at most 3 s a small screen in the read-out slot shows streaks, the heartbeat and the rush of flow are heard at their real rhythm, and the far stream may shimmer in the haze; then the screen holds a still streak picture; if the student waits there, the monitor stays LIVE, the heartbeat and the far layer keep their rhythm 6 dB lower and the flow bar goes on swelling after each beat (ruling on SQ-25). Then dial step to "slow motion"; then "next" on the slow-motion caption (`btn: next`), and on the optional second page `S1-01.cap.4` if it is shown | `dial(Cockpit_TimeDial) == slow && select(UI_Next)` | At arrival: "Time is stopped. Start the blood." At real speed: "Too fast to see: `[FACT: FN-06]`." At slow motion (2 lines): "Slowed `[FACT: FN-05]` times: now you can follow a cell. The monitor still beats at real speed." Reason: the student sets the time scale, so the slow motion is understood as a choice of the observer, not as how blood moves. The last caption is the honesty statement about the two clocks; the sound list asked for it on the label strip, whose fields hold 20 characters | `[TERM: slow motion]` | `[FACT: FN-06 real flow speed in the artery and what it becomes at this magnification]`, `[FACT: FN-05]`, `[FACT: FN-45 heart rate used for sound and monitor]`, `[FACT: FN-07]` (monitor only) | 25 | Sets the dial to slow motion | UI-05 (G-02 closed): real speed is shown on a screen no wider than 15 degrees; in the world at most a hazed shimmer without direction, beyond 5 m, never streaks or sharp cells; at most 3 s. The owner runs this moment as its own case in DC-R4-01; if it fails, the screen alone remains. Slow motion: steady flow, no pulse in the motion (RC-08, UI-06). The time dial does not fade the world. DC-R4-01 decides the factor |
| S1-02 (SHORT) | Drifting cells, mostly discs; the empty scan plate in the read-out slot | scan any disc; then, on the question panel that replaces the caption, choose its name from three answers | `scan(Cell_Red) && choose(UI_Name_Red)` | Caption: "Aim at a cell and press: the scanner holds it still." After the name: its shape, that it has no nucleus, its one job. Reason: first use of the scanner on the commonest cell, so the first try succeeds | `[TERM: red blood cell]` (revision) | `[FACT: FN-10 red cell: shape, no nucleus, job; colour of one cell against the colour of blood]`, `[FACT: FN-09 count ratio red : platelet : white]` | 30 | Puts a red cell on the scan plate with its name on the panel | The scanned copy is still while it is read (RU-13). The scan plate carries no words: name and features are on the panel. No narration while aiming. If the red cells carry the fallback red tint (X-04), this panel says so. DC-UI-07 |
| S1-03 (SHORT) | The same view; the panel asks for the small ones | scan a small lens-shaped body, choose its name | `scan(Cell_Platelet) && choose(UI_Name_Platelet)` | "Find something much smaller than a red cell." Then: a cell fragment; its job is to start a clot. Reason: the platelet is the hero and the villain of Scene 3; the student must have held one | `[TERM: platelet]` (revision) | `[FACT: FN-11 platelet: size, resting shape, job]` | 30 | Puts a platelet on the scan plate | Targets smaller than 3 degrees are helped by the aim cone (RU-11). Route variant (SCRIPT R-9): on the jury demo, which has no S1-02, the name question is asked with the three answers of S1-02, so the platelet's first-use form (`S1-02.ans.3`, with its bracket) is shown there |
| S1-04 (MAIN) | Thousands of discs; somewhere one rounder, greyer cell. Hint 1 of this step is a drawn arrow at the edge of the caption that points towards the nearest one | scan the white cell, choose its name | `scan(Cell_White) && choose(UI_Name_White)` | "One kind is rare. Can you find it?" Then: "Among the cells drawn there is still about 1 white cell for every `[FACT: FN-09]` red cells. It defends the body." (wording of the science review, FM-10) Reason: the search is the lesson - rarity is felt, not told; the arrow guarantees an end | `[TERM: white blood cell]` (revision) | `[FACT: FN-09]`, `[FACT: FN-12 white cell: size and look when floating; job]` | 35 | Brings one white cell to the scan plate | The arrow comes 15 s after the reading allowance (rule 2) and keeps the search inside the forward cone (RU-09, UI-86): no fast head turns. White cells are carried with the stream; none rolls on the wall in view, which is drawn without a deposit (F-060: no rolling on the wall of a normal artery; Q-15). The number of white cells is not raised to shorten the search (art bible D.3); one white cell may be timed to pass the window, which changes the timing and not the count, and the after-find line discloses the ratio (science review C-02) |
| S1-05 (DEEPEN) | The white cell on the scan plate and a button "stain" beside it; after the press a figure page | aim + trigger on "stain": a figure page shows the scanned white cell and the same kind of cell as on a stained slide, flattened and dyed, side by side and reduced by ONE common factor, with the foot of UI-31 (scale bar and the picture's own magnification); the floating cell itself is not changed. Then, on a card page, choose the outline card with the matching nucleus (two cards) | `select(UI_Stain) && choose(UI_Type_*)` | "From outside, white cells look alike. A stain shows the nucleus clearly - as on your microscope slide." Then: this one is an eater of particles. Reason: honest about what can be seen; links to the stained slide of grade 7; introduces the idea of an "eater"; Scene 2 follows another eater, the monocyte, into the wall, and no card or label may suggest that the scanned cell was a monocyte (science review C-05) | `[TERM: phagocyte]` (textbook); second label `[TERM: neutrophil]` / `[TERM: monocyte]` (extension) | `[FACT: FN-13 stain mode: what a stain shows, nucleus shapes, share of each type; stain colour is not real colour]` | 35 | Shows the figure page with the name | Still pictures only. A slide card at smear size does not fit the read-out slot (a 40 cm disc against a slot of 17 x 20 cm): the figure page is UI_RULES' ruling (J.4, J.8 item 6). Strip notes in turn: "different magnification" and X-06. One dye tint until FACTS has a row for the colours (F-175). Card labels of up to 17 characters a line (two cards) |
| S1-06 (SHORT) | A full panel (card layout) with three picture cards of the artery cut across: platelets only at the wall; only in the middle; everywhere, a little more at the wall | choose (P1); then, with the window free again, aim + trigger on "show platelets" (control slot): every platelet in view gets an outline and a tick mark, and two bars appear in the read-out slot (near the wall, further in) | `predict(P1) && select(UI_Show_Platelets)` | "Where are the platelets?" After the test: "You predicted ... . They are everywhere, and a little denser at the wall." Reason: this is the grounding for Scene 3's question "what sticks to the crack first?"; the weak, true form of the statement is used on purpose (the Scene 3 feedback rests on what platelets are built for, F-059, not on this small excess). Picture cards, because a picture of the artery cut across says it better than the 35 characters of the true answer | - | `[FACT: FN-14 near-wall distribution: platelet excess, fewer red cells, no clear plasma band; "measured in artery-size tubes"]` | 40 | Shows the outlines and the bars | Outline and tick mark, not colour alone. The bars are still and carry no words. Strip note during the test (X-05). If far platelets are not drawn, the two bars are computed inside 12 m (science review SH-05) |
| S1-07 (SHORT; moved from DEEPEN in the second revision: science review SH-01 makes it a fixed step of every route and every render tier) | A hold button "real blood" in the control slot (the "lever" of the first draft; its first label "all cells" is gone: a platelet is not called a cell). While it is held, time stops and the window fills with STILL red cells until the wall disappears behind the first layer. On a render tier without headroom (instance sweep, Q-08) the same hold shows the same view as a still picture on a figure page without a button row (up to 40 x 14.9 degrees) with the foot of UI-31: a scale bar and the picture's own magnification (computed by the build as drawn size over real size, about 8,800x - UI-31 as amended, S1 D.7; the earlier "about 5,700" from the angle ratio is withdrawn), and one red cell marked at its true size in the picture | hold for at least 2 s, then release | `hold(Cockpit_DensityLever) >= 2 s && released`. Released earlier: the view clears and the 2 s start again (there is nothing to keep) | Before: "Most red cells are not drawn here. To see real blood, hold the button." While held: "Almost half of your blood is red cells. In real blood you would see only this far." After the release: "One red cell alone is only faintly coloured. Blood looks red because billions of them overlap." Reason: the thinned view alone teaches "a clear liquid with a few cells", and a label does not undo that picture (science review SH-01, FM-02); so the lesson's biggest simplification is undone once, by the student's own hand, on every route. No panel quotes the thinning number: it is computed by the build and stands on the label strip | - | `[FACT: FN-08 thinning, computed at run time; sight distance in whole blood]`, `[FACT: FN-53 share of blood volume that is red cells]`, `[FACT: FN-10]` (colour of one cell against the colour of blood) | 35 | Shows the still picture of true density for 3 s with the two sentences | Time is stopped while the button is held, and in the still-picture form while the picture is shown (SOUND_LIST e99b692; decided default), so the dense view never moves (R4: following dense flow is a route to discomfort); the heartbeat rests and the monitor is drawn PAUSED. Self-limiting: releasing ends it. The instance sweep decides only the form (still shell or still picture); both are the same step with the same completion condition. The pace keeper may not drop it |
| S1-08 (EXTRA) | A tracer button; three answers: fastest at the wall; in the middle; the same everywhere | choose (P1x), then aim + trigger on "release": a straight line of tracer across the stream bends into a curve | `predict(P1x) && select(UI_Tracer)` | "Where does the blood move fastest?" Then the curve with its label. Reason: the velocity profile is the classic "inside the flow" observation; it is EXTRA because no later step depends on it | `[TERM: tracer]` | `[FACT: FN-15 velocity profile: centre against wall]` | 40 | Not offered | The tracer line is at least 5 m away and thin; it moves at the slow-motion rate |
| S1-09 (SHORT) | The medic's log page for Scene 1: a sentence with one gap and three words | choose the word, then aim + trigger on "save to log" | `recap(S1) && select(UI_Log_Save)` | Takeaway: blood is crowded with red cells; platelets are everywhere; white cells are rare. Reason: RU-15 - a recap the student triggers | - | `[FACT: FN-09]` | 20 | Saves the full sentence to the log | Still panel; the flow dims behind it |

Predict-then-test in Scene 1: P1 (where the platelets are), committed and tested in S1-06. Recorded: the option chosen.
For students who are ahead: P1x (where the flow is fastest), S1-08.

Scene 1 total: 250 s of 300 s (SHORT 180, MAIN 35, DEEPEN 35; EXTRA not counted; second revision: S1-07 is SHORT and 25 to 35 s). The 50 s of slack are deliberate: this is the first scene with the
scanner.

### Calm pause 1 (C1-01, budget 1:00)

| Step (tier) | Sees | Does | Completes when | Panel says (intent) | Term | Facts | s | Skip | Comfort |
|---|---|---|---|---|---|---|---|---|---|
| C1-01 (MAIN) | The cockpit glass turns opaque by a fade; one still panel; the room tone only (monitor drawn PAUSED, heartbeat silent) | Rests; may close the eyes. After 45 s a "continue" button appears, with one soft note and a short pulse in the controller; aim + trigger | `elapsed >= 45 s && select(UI_Continue)`, or skip. A thumb button during the pause does nothing: the student is already in a calm state (UI-21) | "Rest your eyes. Think: what did you see in the blood? How could the wall change over many years?" (SCRIPT `C1-01.pan.1`, three lines under the title `C1-01.ttl.1`; the first draft's "this artery is healthy" is withdrawn: no FACTS row, and F-077 makes early changes common at 15-19 - QA re-check m-9) Reason: a segment boundary with a question that makes the student retrieve Scene 1 and open Scene 2 (segmenting improved transfer in grade 6-7 pupils, R4 CL-60). The comfort effect of short pauses is not shown by any source read (R4 CL-32): the pause is kept for learning and prudence | - | - | 60 | Ends the pause at once and logs `pause_skipped` ("Skip step" is always available; UI-25; G-11 closed). The pause length is a preset: 60, 45 or 0 | RC-13, UI-13, UI-25. Nothing moves; this is the calm view with a thinking prompt |

### Scene 2 - The deposit over decades (budget 6:00)

Purpose: the student can explain that the deposit is inside the wall, how it gets there (fat first, then the white
cells that come to clear it), that it grows for decades while the channel stays almost the same, and that habits and
heredity change how fast it grows. This scene carries the first half of Б9.2и.

Label strip: magnification `[FACT: FN-01]` (the window on the wall); time field "time-lapse:
`[FACT: FN-25 time-lapse factor: what one dial step covers]`" while the age dial runs, the slow-motion factor while it
rests. Notes, one at a time (rule 9): while a run plays "blood flow hidden"; while the enlarged fat particles are in
view "fat particles drawn `[FACT: FN-18]` times too large and coloured; each dot stands for very many" (X-07; science review C-12: the factor is the one the art really uses). On the wall window one callout: "cut open;
colours added" (X-09); the whole artery cut across (three layers, the bulge, the channel) is on the map only. The age dial carries the note "typical ages; in each person it goes faster or slower" (F-159; science review C-16). During the white-cell task of S2-04 the time field follows the state (science review FM-01; register X-17; FACTS F-153 as amended, SCRIPT 23.14 d): while the cell rolls, the value "real speed" (`STRIP.fld.time.2`; the scene clock runs at 1x) with the note "rolling speed taken from small veins of animals" (`NOTE.note.15`, F-063's label), and the mice label as the caption (`S2-04.cap.3`); from the moment it has stuck, the value "shortened" with the note "in the body: several days, weeks" (`STRIP.fld.time.7`, `NOTE.note.17`). If the fat particles change colour inside the wall, the note "colour change is a symbol for a chemical change" is shown while that colour is in view (X-16). The age dial runs are 6.0 s for each ten-year step and 4.2 s for the last step of seven years, under ONE label "1 second = 20 months" (S1 B.4, F.2; computed by the build). The cross-section map carries its own magnification
`[FACT: FN-46 magnification of the cross-section map]` as digits on its frame (X-10), and the caption of S2-01 calls
it a different magnification.

Place: the same seat, at the upstream shoulder of the place where the deposit will grow (S1 C.7). The worked piece of
wall lies straight ahead on the floor wall: in the WALL-WORK layout (UI-17) it is 4.2 to 6.1 m away, never the wall
beside the cockpit (RC-11), and a growing surface stays at least 1.5 m away and moves at most 5 degrees per second. What
the student sees there is a WALL WINDOW cut at TRUE depth (art bible D.6 option (a)): the lining, the inner layer with
its first yellow dots (a cut in the wall target zone shows at most 0.77 m below the lining: art bible A.4); from S2-05
on, in the WINDOW BLOCK lifted 4-5 m ahead (nearer form (b)), the cap at its true thickness and the TOP of the soft
core; its lower edge is a broken
edge with a tick ladder ("it goes on"). The three layers of the wall, the muscle, the outward bulge and the channel are
NOT in the window: at this magnification they lie metres below or far away. They are on the "cross-section map", which
shows the whole artery cut across, with a bar for the width of the channel, the lesson's deposit just beyond a branch
on the wall opposite the dividing edge (science review SH-02) with the place of the cockpit marked, and, as a thin
ring, the outline of the wall at age 15 (a dial has no backward step, UI-68, so the comparison is kept on the map). In
task steps the map is the small map in the read-out slot; at the reveals of S2-05 and S2-06 and in S2-07 it is the
picture of a figure page. It is the only place where the whole deposit can be seen.

What the wall-work distance shows (from E, 1.20 m above the wall; 15.2 pixels per degree, the third revision's
figures times 15.2 / 18.3): at 4.2-6.1 m a red cell is about 22-32 pixels and a white cell about 29-33; a fat
particle drawn 2 cm wide (art bible D.7) is a speck of 3-4 pixels and a fibrin thread at the science cap the same in
width. So NO step asks the student to see one particle in the world: where a particle must be seen, the step uses a
NEARER FORM of UI-17, chosen per step (part I.8 table): (a) a still copy on a figure page or on the scan plate, at a
higher magnification, with its foot; (b) a lifted block, a piece of wall at the same magnification and true depth
shown still under a world fade, with the flow hidden and the label X-23 - the CELL BLOCK about 3 m away (S2-04) or the
WINDOW BLOCK 4-5 m away (S2-05, S2-06; art bible A.4); (c) in Scene 3, the side slope of the deposit rising
ahead of the seat, 3-4 m away. In the world the particles are seen only as many gold specks that gather (S2-03) and as
yellow dots under the lining (S2-01), which the art draws as gatherings at least about 4 cm across (6 pixels at
6.1 m; a design request to cell-lookdev-artist, not a fact).

Layout: task steps S2-01, S2-03 and the roll of S2-04 in the WALL-WORK layout (caption at the upper place, worked wall
4.2-6.1 m); the swallowing part of S2-04 (the cell block, about 3 m) and the dial parts of S2-05 and S2-06 (the window
block, 4-5 m) in the STANDARD layout, because the upper caption place would cover a lifted block (art bible A.4 (b)); read steps S2-02,
the two mechanism pages of S2-03, the reveals of S2-05 and S2-06, S2-07, S2-08. Control slot: the age dial. Read-out slot: the small map. The age dial does not fade the
world: while it runs the flow gives way to still haze (RC-11), the heartbeat rests and the monitor is drawn PAUSED. In
S2-07 the heartbeat stays on during the 5 s redraw of the map: it is a diagram inside a panel, and the time mode of the
window does not change (ruling asked by SOUND_LIST B.3: confirmed).

Caption buttons (UI_RULES C.2a rule 7; SCRIPT marks the same in its glosses): Scene 2: `next` - the two lines after the window opens in
S2-01 (`S2-01.fbr.1` with the map outlined, `.fbr.2`), the streak line of S2-03 at the window (`S2-03.cap.4`, the
step's last page), the mark-4 caption of S2-05 (`S2-05.cap.3`, turned to the figure page; `.cap.4` when shown), the
swallow lines of S2-04 after the last droplet (`S2-04.fbr.1`, `.fbr.2`). `none` - `S2-01.cap.1` (aim at the wall),
`S2-03.cap.1`, `S2-05.cap.1` / `.cap.5`, `.cap.2`, `S2-06.cap.1` (dial), `S2-04.cap.0`, `.cap.3` (shown while the cell
rolls), `.cap.1`, `.cap.2` (aim at the droplets), `S2-09.cap.1` (instrument). "Go in" and "leave the wall" are buttons
of S2-04's panels, not caption buttons. No hold in Scene 2.

Wording note (GLOSSARY at cdcbf98, G-067): the student word for "plaque" is a descriptive phrase, "fatty deposit"
(short form "deposit"), with the clinicians' word once in brackets at first use; this document writes "deposit". Look
rules from the science review that bind the steps: the soft core is yellow, never brown (AB-05); the cap is never shown
or said to thin - it is "a cap" at dial mark 4 and "a thin cap" by measurement at the last mark (FM-08, C-16).

| Step (tier) | Sees | Does | Completes when | Panel says (intent) | Term | Facts | s | Skip | Comfort |
|---|---|---|---|---|---|---|---|---|---|
| S2-01 (MAIN) | The age dial at "15". The wall ahead looks smooth; a piece of it is marked. The small map in the read-out slot shows the whole artery cut across, with its three layers | aim + trigger on the marked piece of wall: it becomes the wall window, labelled as cut open, at true depth: the lining and, under it, the pale inner layer with a few yellow dots | `select(Artery_Wall_ScanZone)` | "He is 15 - your age - and feels fine. Look inside the wall." Then, with the map outlined: "The wall has three layers: outer, middle, inner." (on the MAP, at its own magnification - the window shows only the top of the inner layer). Then, at the window: "Under the cells of the inner layer there are already a few yellow dots: fat." Reason: the hook is personal without being about the student; it revises the three-layer wall of grade 8 (Б8.2ж) on the map, the one picture in which all three layers can be seen at once (the wall window shows only the lining and the top of the inner layer) | `[TERM: cells of the inner layer]` (G-034: a description; no international word on screen) | `[FACT: FN-16 wall layers and inner lining]`, `[FACT: FN-17 fatty streaks at teenage age]` | 25 | Opens the wall window | Wall-work layout: the marked wall 4.2-6.1 m ahead. Nearer form: none; the yellow dots are drawn as gatherings at least about 4 cm across (Scene 2 Place), so they are seen as dots, which is the observation. The window opens as a still change of material, not a motion. Callout on it: "cut open; colours added" (X-09). The map's magnification is digits on its frame (X-10) |
| S2-02 (MAIN) | A full panel (card layout) with three picture cards of the artery cut across thirty years later: the channel narrowed steadily; the channel almost the same and the wall bulging outward; the channel wider | choose (P2) | `predict(P2)` | "Fat will build up in this wall for thirty years. What happens to the channel?" Reason: targets the commonest wrong picture (a lump growing into a pipe); the prediction must be made before the dial is touched. Picture cards: the key answer needs about 40 characters as text, and a drawing is clearer here than any sentence | - | - | 20 | Records "no prediction" | - |
| S2-03 (MAIN) | First an explain page: the cholesterol-carrying particles, with their size against a red cell. Then the age dial; enlarged fat particles in the blood near the wall ahead | "next"; dial step to the next decade (a run of 6.0 s): the particles are carried through the cells of the unbroken lining (never at a seam, never through a hole), gather under it, and a flat yellow streak forms in the wall window; then "next" through two figure pages | `select(UI_Next) && dial(Cockpit_AgeDial) == mark 2 && page == last` | Page before the task (SCRIPT `S2-03.pan.1`, first use): "In blood there are small particles that carry cholesterol. They are 350 times smaller than a red cell." Caption before the press: "Press the age dial and go 10 years forward. During the time-lapse the blood flow is hidden." After the run, TWO FIGURE PAGES of one still drawing (the mechanism, nearer form (a) of UI-17): a few lining cells cut across at a higher magnification, with its foot, in which particles are seen inside the cells and under them while the lining stays whole. Page 1 (`S2-03.fig.1`): "Here the inner layer is unbroken but works weakly. The particles pass through its cells and stay." Page 2 (`S2-03.fig.2`, one more "next"; the figure layout holds 2 lines): "No wound is needed." Last, at the window: "A yellow streak has formed inside the wall. This is a fat deposit (plaque)." (FACTS F-070, F-071: never "slip under", never "healthy lining".) Reason: the cause comes first; the mechanism cannot be seen in the world at any distance the layout gives (a 2 cm particle is a speck of 3-4 pixels at 4.2-6.1 m), so it is shown on a still picture, as RU-13 asks for shapes, and the world shows what can be seen there: the streak growing | `[TERM: cholesterol-carrying particle]` (G-066: a description; no name on screen, SCRIPT R-2); then `[TERM: fat deposit (plaque)]` (G-067) on its own page | `[FACT: FN-18 cholesterol-carrying particles enter and are retained in the wall; particle size; exaggeration factor]`, `[FACT: FN-20 stages of the deposit by decade]`, `[FACT: FN-25]` | 40 | Sets the dial to mark 2, shows the streak and the figure page | Wall-work layout. RC-11: the flow is replaced by still haze while the dial runs; the growing surface moves at most 5 degrees per second and stays at least 1.5 m away. Device check DC-R4-03. Nearer form (a) for the particles (Scene 2 Place); the streak itself is seen in the world. The 10 s added in the third revision are the first-use page and the figure page (SCRIPT R-7); the second figure page of the fourth revision fits the same 40 s (38 s by the arithmetic, part I.8) |
| S2-04 (MAIN) | Over the streak (and only there) a white cell rolls slowly along the lining ahead, stops and squeezes in at a seam between two lining cells; then the piece of wall around it as a lifted block | aim + trigger on the white cell ("go in"); the block appears; aim + trigger on each droplet (the cell swallows it and grows; after each swallow more droplets have arrived than before); then aim + trigger on "leave the wall" | `select(Cell_White_Adherent) && engulf_count == 4 && select(UI_Leave_Wall)` | While the cell rolls, its two labels are shown: the caption "Seen in mice; never filmed in a human coronary artery." (`S2-04.cap.3`, F-062) and the strip note "Rolling speed taken from small veins of animals." (`NOTE.note.15`, F-063's label; register X-15; one note at a time, so the mice label is the caption). Route variant (SCRIPT R-9): on the jury demo, which has no S2-03, the first caption is `S2-04.cap.0` "This is a fat deposit (plaque)." - the deposit's first-use form - before the cell rolls. Page 1: "You are this white cell. Clean up the fat." Page 2, after "leave": "More fat keeps arriving than it can carry away. It stays, calls more cells - and the wall grows thicker." (F-074; never "too full to move", "cannot move" or "trapped": science review SH-04.) Reason: the mechanic is the pathology; the student's own helper becomes part of the deposit (the lesson's main "aha"). Details in part D | `[TERM: phagocytosis]` (textbook); `[TERM: macrophage]` (extension, second label) | `[FACT: FN-19 white cell enters the wall, swallows fat, becomes a fat-filled cell and stays; such cells also multiply inside the deposit; sticking happens over the lesion, not on a wall without a deposit (F-060)]` | 70 | Plays the four swallows in 6 s and shows page 2 | Wall-work layout for the rolling, the stop and the entry: a white cell at 4.2-6.1 m is about 29-33 pixels (15.2 pixels per degree), enough to see it roll, stop and squeeze in (rolling 1.5 m at 0.2 m/s, about 7.5 s, real speed). The SWALLOWING is done on nearer form (b) of UI-17, the CELL BLOCK of art bible A.4: the roll is seen with the flow hidden (still haze; S1 B.4; NOTE.note.7 «Цусны урсгалыг нуусан.» taking turns with NOTE.note.15); then ONE world fade (about 1 s; no motion towards the face, RC-15) brings in a block of the wall around the cell, about 1.5 m along the stream, which stands still in the world window with its front about 3 m from the eye, labelled X-23 ("lifted out of the wall"); the flow stays hidden while the block is up, and the caption stands at its standard place (not wall work); the cell is then about 3 degrees (about 46 pixels) and grows, the droplets are about 1.5 degrees (about 23 pixels) and are taken with the aim cone (as the platelet of S1-03); no droplet is drawn larger than the art bible's sizes. After "leave" a second world fade (about 1 s) puts the block back and brings the flow back, and more cells are seen arriving at 4.2-6.1 m. No time limit. The time field follows the state (X-17) |
| S2-05 (MAIN) | Under a world fade at the start of the step, the WINDOW BLOCK (nearer form (b), art bible A.4: the piece of wall around the wall window, lifted out at the same magnification and true depth, 1.5 m deep, its cut face 4-5 m ahead, labelled X-23) replaces the shallow window; the small map in the read-out slot | dial step twice (two decades). After each (a run of 6.0 s): in the cut face of the block the deposit is larger, a cap covers the top of a soft yellow core; on the MAP the wall bulges outward and the channel bar barely moves (the bulge and the channel are map-only: art bible D.6). Then "next": the map as a figure page, with the ring of age 15 | `dial(Cockpit_AgeDial) == mark 4 && select(UI_Next)` | Before the presses: "Press the age dial twice." (`S2-05.cap.1`; route variant on the jury demo, which starts at mark 3: `S2-05.cap.5` "Press the age dial once."). Mark 3: "A soft fatty core grows inside the wall." Mark 4: "A cap covers it. Look at the channel." (not "firm": no line prepares a cap that later "became" thin, science review FM-08) Figure page: "You predicted ... . The channel is almost unchanged. He feels well." Reason: tests P2; replaces the concept's "mild narrowing" sentence with the R2 Q10 part B wording (Q-17), one sentence per panel | `[TERM: fibrous cap]` (extension; textbook phrase `[TERM: hard layer]`) | `[FACT: FN-20]`, `[FACT: FN-21 outward growth: channel preserved until the deposit fills a given share of the wall-bounded area; a person can feel well]`, `[FACT: FN-22 the cap: what makes it]` | 45 | Sets the dial to mark 4, shows the figure page | STANDARD layout (not wall-work: the upper caption place would cover the block). Nearer form (b), the window block (decided default after art bible A.4: a cut in the wall target zone shows at most 0.77 m below the lining, so the 1.1 m cap over the top of the core cannot be seen there at true depth). The block appears and later leaves only under a world fade (UI-08), never moves towards the student, stays at least 1.5 m away, and while it is in view the flow is hidden (it is hidden under the age dial anyway; RC-11). It stays through S2-06 and leaves under a world fade after S2-06's last page. Fallback if the block cannot be built: the notch at 7-11 m in the standard layout (a red cell 12-19 pixels). One world fade of about 1 s added: 35 s by the arithmetic for 45 |
| S2-06 (MAIN) | The window block of S2-05 and the small map (the last run is 4.2 s for seven years); then two figure pages: the map with the channel now narrower, and an inset in which the cap is drawn at true thickness next to a row of red cells for scale | dial step to the last mark (the patient's age today); then "next" twice | `dial(Cockpit_AgeDial) == mark 5 && page == 2` | Caption: "Now the channel narrows too." Page 1: "The danger is not only how narrow it is." Page 2: "It is what the deposit is made of: a big soft core under a thin cap." Reason: the second and third sentences of the Q10 part B wording, one sentence per page; sets up Scene 3. The thinness is stated by the measurement in the inset, as a fact about this deposit at this age; the cap is never drawn thinning (science review FM-08, C-16) | - | `[FACT: FN-22 thin cap: thickness in red-cell diameters]`, `[FACT: FN-23 the agreed mild-narrowing wording, sentence by sentence]` | 25 | Sets the dial to mark 5, shows page 2 | Standard layout with the window block of S2-05 (nearer form (b)); RC-11. The narrowing is seen on the map, not in the block. The block leaves under a world fade after page 2 (about 1 s: 25 s by the arithmetic for 25 - the tightest step of Scene 2; if the pilot shows it over, the fade moves into S2-07's first page turn) |
| S2-07 (MAIN) | Page 1 (card layout): four cards under the heading "what raises the risk" (for example tobacco, salt, exercise, heredity); the heredity card carries a drawn lock. Page 2 (figure page): two cross-sections side by side at his age today, "his path" and "another path". Page 3: one sentence | aim + trigger to switch at least one card, then "run to today" (the page turn); the second map redraws (5 s); "next" | `cards_changed >= 1 && select(UI_Run_Path) && select(UI_Next)` | Page 1: "Change something in his life at 15 and run the clock again." Page 2: the second deposit is smaller, its cap thicker; "model: the direction is real, the size is an illustration"; no cap thickness is printed for the second path (science review FM-12). Page 3: "Heredity cannot be switched - a reason to know your family and get checked." Reason: this is the second half of Б9.2и and criterion levels II-III (habits AND heredity; evaluating prevention). No blame: the cards are called "what raises the risk", not "what he did wrong". Details in part D | `[TERM: risk factor]` (textbook) | `[FACT: FN-24 risk factors: the list, which can be changed, the direction of each effect; the model's sizes are illustrative and labelled so]` | 65 | Runs the second path with one card switched | The run is a still diagram that redraws inside the panel, 5 s. The card layout of UI-34 has no button: "run to today" is its page turn (review LD-04). With four cards a label line holds 7 characters (up to 3 lines; C.2a budget 5): SCRIPT uses the short form «Дасгал» for exercise, and a name with a word of 9 to 11 letters would need a page of three cards; the button "run to today" is over the button budget in SCRIPT (section 18) and goes to the UI owner (review, section 3) |
| S2-08 (MAIN) | The log page for Scene 2: sentence with one gap | choose the word, "save to log" | `recap(S2) && select(UI_Log_Save)` | Takeaway: the deposit grows inside the wall for decades before the channel narrows. | - | `[FACT: FN-21]` | 20 | Saves the sentence | Still panel |
| S2-09 (EXTRA) | A figure page: the map one step further out, at a branching of the artery, with three places marked, and with the place of the cockpit marked just beyond the branch, on the wall opposite the dividing edge (science review SH-02) | choose where the deposit will start (P2x), then aim + trigger on "release tracer" at the branch and watch where it slows and keeps changing direction | `predict(P2x) && select(UI_Tracer_Branch)` | "Where does a deposit start most easily?" Reason: links flow to disease; EXTRA because it needs the tracer idea of S1-08 | - | `[FACT: FN-26 slow flow that keeps changing direction at the outer wall of a branch as the place where deposits start]` | 45 | Not offered | RC-07, UI-04: the slow, direction-changing flow is shown only inside the figure page, as a picture no wider than 15 degrees |
| S2-90 (short route only) | Two still pages (figure layout) with the map at the patient's age today | aim + trigger on "next", then on "continue" | `page == 2 && select(UI_Continue)` | Page 1 (`S2-90.pan.1`): "37 years later: inside the wall a fat deposit (plaque) has grown." Page 2 (`S2-90.pan.2`): "A thin cap covers it." (15 to 52.) Route variant (SCRIPT R-9): the short route has no S2-03 and no S2-05, so page 1 gives the deposit and page 2 the cap their first-use forms, one new term per page. Reason: the bridge for station groups, who do Scene 2 at station B | `[TERM: fat deposit (plaque)]` (G-067), then `[TERM: fibrous cap]` (G-071), one per page | `[FACT: FN-21]`, `[FACT: FN-22]` | 15 | Continues | Still. 93 characters and two presses: about 9 s, inside the 15 s |

Predict-then-test in Scene 2: P2 (what happens to the channel), committed in S2-02 before any change, tested in S2-05
on the channel bar of the map. Recorded: the option chosen; in S2-07 also which cards were switched.

Scene 2 total: 310 s of 360 s (all MAIN; EXTRA and the bridge S2-90 not counted). Fourth revision: no target changed (the second mechanism page of S2-03 and the second page of S2-90 fit their targets). Third revision: S2-03 30 to 40 s (the first-use page and the mechanism page). Second revision: S2-03 25 to 30 s, S2-04 65 to 70 s. First revision:
S2-02 15 to 20 s, S2-06 20 to 25 s, S2-04 70 to 65 s, S2-07 70 to 65 s.

### Scene 3 - From crack to clot (budget 4:00)

The title is neutral (Q-16); the concept's "sixty seconds" is gone because a clot does not form in sixty real seconds
(R2 Q9). The scene is a labelled model animation, not a recording (science review FM-09): the student advances it, and each stage states what is true about its time.

Purpose: the student can put the events in order (the cap cracks, platelets stick first and make a pale clot, fibrin
threads and trapped red cells make it red, the blood stops, the muscle beyond begins to die after a delay and goes on
dying for hours) and knows what to do in the first minutes.

Label strip: magnification `[FACT: FN-01]`; the time field shows three clocks, one at a time (science review C-09,
FM-09): while the cap tears "model animation: how fast a real cap tears is not known" - no factor and no speed claim;
for the first platelets "slow motion - waiting between platelets cut out"
(`[FACT: FN-28 capture of a platelet takes milliseconds]`); for the growth of the clot (S3-04, S3-05) "speeded up" with
ONE factor computed by the build for the whole stage
(`[FACT: FN-31 real time spans of clot growth: laboratory model and patients]`) and the note "blood flow hidden".
Exaggerations: "fibrin threads drawn `[FACT: FN-29]` times thicker" if the art bible needs it (X-08); "catching protein -
drawn enlarged, as a line" (`NOTE.note.20`) while the scan-plate copy of S3-03 shows it (X-18; Place below). Time field: "model
animation" during the tear (X-22); "slow motion - waiting between platelets cut out" during the capture (X-21). The replay
runs at ONE computed factor (47 with the authored lengths of S1 F.3; the label reads the factor the build computes,
`STRIP.fld.time.5`, never a typed number - the "about 35x" of the science review's amendment 3 is superseded): 1.3 s before the scan and 2.6 s after it in S3-03,
5.9 s in S3-04, 12.0 s in S3-05. S3-06 has its own
clock dial, whose marks are drawn clock faces without digits, and a diagram of a piece of heart wall with a drawn
legend of its hatching (X-11) and the strip note "times measured in animal experiments; in people they vary".

Layout: read steps S3-01, S3-02, the explain page and the two questions of S3-06, S3-07; task steps S3-03, S3-04,
S3-05, the clock part of S3-06, S3-08. S3-03, S3-04 and S3-05 use the WALL-WORK layout. Control slot: the time dial
(S3-03 to S3-05, S3-08), the clock dial (S3-06). Read-out slot: the scan plate (S3-03, S3-04, S3-08), the small
cross-section map (S3-05: the channel closing, at the map's own magnification), the heart-wall diagram (S3-06). The
patient monitor in zone M carries the flow and the beat in S3-05.

Caption buttons (UI_RULES C.2a rule 7; SCRIPT marks the same in its glosses): Scene 3: `next` - the activated-platelet line after the
scan in S3-03 (`S3-03.fbr.1`), the fibrin line after the scan in S3-04 (`S3-04.fbr.1`), the three caption pages of
S3-05 (`S3-05.cap.2`, its "next" dimmed until the quiet has passed; `.cap.3`; `.cap.4`), the last clock caption of S3-06
(`S3-06.cap.3`, turned to the call question) and `S3-08.cap.1`. `none` - `S3-03.cap.1`, `S3-04.cap.1` with `.cap.2`
(one caption before the dial), `S3-05.cap.1`, `S3-06.cap.1`, `.cap.2` (dial), `S3-03.cap.2`, `.cap.3` (the tear, then
the scan; `.cap.3` replaces `.cap.2` when the first platelets have stuck, an event, not a timer), `S3-04.cap.3`
(scan). No hold in Scene 3.

Place: the same seat, at the upstream shoulder of the deposit (now 52 years old). The cap that will crack is seen from
the side, at least 3 m away (RC-15). Preferred: nearer form (c) of UI-17 - the side slope of the deposit rises ahead of
the seat, so that the cap's edge, the crack and the first platelets are 3 to 4 m away at about eye level; fallback: the
wall target zone, 4.2 to 6.1 m. At 5 m a platelet is about 12 pixels and an activated platelet about 8 (15.2 pixels
per degree; on the slope of form (c) at 3-4 m about 15-20 and 10-13): enough to see small bodies arrive and stay, not
enough to see their shape, which is why the shape is read on the scan plate (form (a)). A red cell is about 27 pixels
at 5 m and 34-45 on the slope. A fibrin thread at the science cap of 2 cm (art bible D.11) is 3-4 pixels wide at
4.2-6.1 m and 4-6 on the slope, and the catching protein of X-18 is thinner still: no step asks the student to see a
single thread in the world. The net is TAUGHT on the scan plate (form (a): the still copy of S3-04); on routes without
S3-04 the scan plate of S3-03 shows the same still copy once the 5.9 s stretch has played behind the feedback page, so
that the "net of threads" named in S3-05 has been seen on every route (no added words, no added press). The catching
protein is drawn, if at all, only on the scan-plate copy of S3-03. Whether form (c) fits the deposit's geometry is for
cell-lookdev-artist and S1 (part I.8); whether a 4-6 pixel thread reads as a continuous line is the art bible's L-6.
The channel cannot be seen closing from the seat (it is tens of metres wide at this magnification): the small map
shows it.

| Step (tier) | Sees | Does | Completes when | Panel says (intent) | Term | Facts | s | Skip | Comfort |
|---|---|---|---|---|---|---|---|---|---|
| S3-01 (SHORT) | A still panel (explain layout) with a title, three lines and two buttons: "watch it here" and "watch it as a diagram" | choose | `select(UI_S3_Scene)` or `select(UI_S3_Diagram)`; the second leads to S3-91 | Title: "From the rupture to the clot." "Next the cap cracks and a blood clot (thrombus) forms. This is a model animation. Nobody is in pain in front of you." (SCRIPT `S3-01.pan.1`, first use of the clot term.) Reason: the student is told what is coming and chooses how to see it, privately and without giving a reason (R4 Q11, R6 recommendation 8). The choice is not shown on the cast screen or in the teacher summary. This page is on EVERY route that shows the tear, the jury demo included (fourth revision: RC-15 asks that the tear is announced, and the demo had dropped it); on the teacher-skip route (S3-90) there is no tear and no S3-01 | `[TERM: blood clot (thrombus)]` (G-086, a class B pair at first use) | - | 20 | Continues in the scene version | RC-15: announced at least 2 s before; RC-16. The two buttons give the same sound and the same pulse, so a neighbour cannot hear the choice (sound list H.5). Target 15 to 20 s: a full explain page takes about 11 s to read (UI_RULES hint table); the three lines are kept, because the warning is the reason for the step |
| S3-02 (SHORT) | A full panel (card layout) with three picture cards: a red cell, a white cell and a platelet, each drawn as the student scanned it in Scene 1 | choose (P3) | `predict(P3)` | "If the cap cracks, what sticks to the crack first?" The question says "what", never "which cell": a platelet is not called a cell in this lesson (FACTS Ruling P; GLOSSARY G-007). Reason: the student must use what Scene 1 gave them (platelets are everywhere, also right at the wall). The feedback line comes with the test, in S3-03 | - | - | 15 | Records "no prediction" | 77 characters on the page: about 5 s of reading and one press; 20 to 15 s in this revision |
| S3-03 (SHORT) | Time dial with a "replay" mark. After the press: a 2 s cue (the cap outlined, a soft tone), then the cap tears at its edge and the soft core meets the blood; platelets that touch it are caught - a short catching thread (tether) is drawn at the moment each one catches - and change shape | dial step to "replay"; when the first platelets have been caught, scan one of them (the scan takes the nearest stuck platelet inside the aim cone: at 3-6 m a platelet is smaller than a target may be) | `dial(Cockpit_TimeDial) == replay && scan(Cell_Platelet_Active)` | Before: "Start the model animation." After the scan, the stuck platelet beside the smooth one from Scene 1: "It has changed shape and holds on." Then the "you predicted / you saw" page (rule 7) with one fixed line: "Platelets are everywhere, also right at the wall, and they are built to stick to a wound." (the feedback of FACTS F-059: it rests on what platelets are built for, not on the small excess at the wall). Reason: tests P3; the comparison on the scan plate turns "activated" from a word into a shape | `[TERM: activated platelet]` (textbook verb for "become active") | `[FACT: FN-27 where and how the cap tears; what is exposed]`, `[FACT: FN-28 platelet capture and shape change; time scale]` | 40 | Plays the crack, puts a spiky platelet on the scan plate | Wall-work layout or form (c) (Scene 3 Place). RC-15: side-on, at least 3 m away, unfolds over seconds, no sudden sound, nothing moves towards the face. Schematic materials, no gore. After the scan the replay runs its 2.6 s on behind the feedback page; on routes without S3-04 its 5.9 s stretch follows here, so that the pale mass has grown before S3-05 starts (S1 F.3, O-09), and the scan plate then changes to the still copy of the net (form (a), Scene 3 Place) with the strip note X-08. Nearer form: (c) preferred for the crack and the first platelets, (a) for the shape and, if drawn, the catching protein (X-18). No caption or hint asks the student to watch a platelet stop: at the wall a platelet already creeps at about 0.04 degrees per second, so a capture cannot be read from its motion; it is read from the tether drawn when it catches, the change of outline and the scan (S1 869c723, C.4 and F.3 CAPTURE). No step time changes. The time field follows the stage (Scene 3 label strip): no speed claim for the tear; "waiting between platelets cut out" for the first platelets (science review C-09, FM-09, FM-11). A calm view during the cue or the tear: when the glass clears, the first frame stands still for 1.0 s and the replay starts again from its 2 s cue (rule 4); during Scene 3 the calm panel also offers "continue as a diagram" (UI-24), which leads to S3-91 |
| S3-04 (DEEPEN) | A pale mass of platelets on the crack | dial step ("minutes later"; a stretch of 5.9 s): fine threads grow through and around the mass; then scan the clot: the scan plate shows a still piece of the net, enlarged, with its foot | `dial == stage 2 && scan(Artery_Fibrin)` | "The first clot is pale: it is made of platelets." After the scan: "Threads of fibrin fasten the clot. A protein of the blood turns into fine threads." Reason: corrects the usual red-lump picture (the clot is platelet-rich and pale first); fibrin is the textbook's own word, taught there for wounds and transferred here | `[TERM: fibrin]` (textbook) | `[FACT: FN-28 the first clot is platelet-rich and pale]`, `[FACT: FN-29 fibrin threads: origin, thickness against a red cell, exaggeration factor]`, `[FACT: FN-31]` | 30 | Shows stage 2 with the thread named | Wall-work layout or form (c). A thread, even at the science cap of 2 cm, is 3-6 pixels wide at every distance the layout gives: the threads are TAUGHT on the scan plate (form (a): a still copy at a higher magnification with the foot of UI-31), and the scan target is the clot as a whole (the nearest thread in the cone is taken). Flow is still haze during the replay (as RC-11): only the clot grows, slowly. 35 to 30 s in this revision (12.5 s of text, a stretch of 5.9 s, two presses) |
| S3-05 (SHORT) | The clot with its threads; the small map in the read-out slot; the patient monitor in zone M | dial step ("later"): the red stage plays for 12.0 s at the replay factor - red cells are caught where the blood has slowed, the clot turns dark red; on the small map the channel closes; during its last 4 s the flow bar of the monitor falls to zero while the needle goes on beating, and the flow sound thins and stops; then 4 s of only the heartbeat. Then "next" through two caption pages | `dial == stage 3 && page == 2`; "next" is dimmed until the quiet has passed (2 s press + 12 s stage + 4 s quiet = 18 s; 3 s of quiet in the demo) | Caption, read while the stage plays: "Red cells are caught in the net of threads. The channel is blocked." Second page: "About 15 minutes in a laboratory model; hours to days in a patient." Third page: "Such a clot can also break up and form again. Dorj's heart goes on beating." On routes without S3-04 nothing is added: the pale stage and the still copy of the net were seen in S3-03. Every route that reaches this step has shown S3-01, which gives the clot its first use, so the SCRIPT route variant `S3-05.cap.0` (written for a demo without S3-01) is not used (fourth revision). The jury demo shows the first caption page only (no second pages, B.4). The heart attack is not named in this step: S3-06 names it, as "the classic heart attack" (F-113). Reason: the visible end of the cause chain; the honest time label is the correction of the old title. The heart beating on over a silent artery works against the wrong idea that a heart attack means the heart stops at once (paper Q4) | `[TERM: blood clot]` (textbook; introduced in S3-01) | `[FACT: FN-30 red cells trapped where blood has slowed; the clot is red later]`, `[FACT: FN-31]`, `[FACT: FN-48 one steady heartbeat through the blockage, as a labelled simplification; "his heart keeps beating" may be said of this patient]` | 35 | Shows the blocked channel and the time spans | Wall-work layout or form (c): red cells are about 27 pixels at 5 m, 34-45 on the slope; no thread has to be read here (Scene 3 Place). The quiet is kept (ruling on SQ-16): it is followed by an action (S3-06); no held alarm tone (R4 Q11). The monitor is the seen twin of the quiet; from this step to the end of S4-06 every calm panel carries the line "The monitor is paused. Dorj's heart goes on beating." (rule 4). A calm view during the stage: it plays again from its start after 1.0 s of still first frame (rule 4). A calm view during the 4 s quiet: when the glass clears, the FULL quiet is held again (3 s on the demo) before "next" goes live (SOUND_LIST e99b692 B.3; decided default). 30 to 35 s in this revision: the 12 s stage of one replay factor (S1 O-09, default taken) |
| S3-06 (SHORT) | Part 1 (explain page): two sentences. Part 2 (card layout): three picture cards. Part 3 (task): the clock dial in the control slot, its three marks drawn as clock faces without digits, and in the read-out slot a diagram of a piece of heart wall cut through - the muscle beyond the clot, outlined as a PART of the wall and not placed on a heart outline. Part 4 (question panel): two answers | "next". Then choose (P3b: when does the muscle beyond the clot die - all of it at once; not at once: it begins after a while and goes on for hours; only after a day). Then dial step three times along the clock, with one caption at each mark: at mark 1 the wall section is unchanged, at marks 2 and 3 it is hatched as dead from its inner side outward. Then choose "call the ambulance: `[FACT: FN-35]`" or "rest and wait" (sentence answers) | `select(UI_Next) && predict(P3b) && dial(Cockpit_ClockDial) >= mark 3 && select(UI_Call)`. "Rest and wait" gives one kind line in SCRIPT's wording ("one may feel like waiting: the pain is sometimes mild", F-135; the first draft's "many people wait" had no fact row), then the cost of delay as a direction and without any number of minutes ("the sooner the artery is reopened, the more muscle is saved", `[FACT: FN-34]`), and offers the call again | Part 1: "You have seen the classic heart attack - the kind found in most cases that have been studied. A heart attack can also happen without such a clot." (`[FACT: FN-52]`; the second sentence is said here, once, and stands on the simplification pages of the log.) Part 2: "The muscle beyond the clot gets no oxygen. When does it die?" Part 3, mark 1: "In animal experiments the muscle could still recover during roughly the first `[FACT: FN-33]`." Mark 2: "After that, cells die - from the inside of the wall outward, hour after hour." Mark 3: "Nobody can feel when that clock started. So the call comes first." Part 4: "He has pain or pressure in the middle of his chest and a cold sweat. What should the person beside him do?" Reason: the life message is an action the student performs, and the clock's last caption leads straight into it. The number of minutes stands in no answer card and on no dial mark: it appears once, in the mark 1 caption, with "in animal experiments", and the task cannot be left before the mark 3 caption (FACTS F-114: never without the animal-experiment words, never without the sentence about the call, never as a deadline or a safe time). "Pain or pressure", not "crushing pain": a mild pressure counts too (F-135). Recorded: P3b and the first choice | `[TERM: heart attack]` (textbook; first use with its second name in brackets, GLOSSARY G-079) | `[FACT: FN-52 the wording "classic heart attack" and the sentence on heart attacks without such a clot]`, `[FACT: FN-33 muscle injury timeline, measured in animal experiments: when death begins, how long it spreads, inner layer first]`, `[FACT: FN-34 warning signs; cost of delay, as a direction]`, `[FACT: FN-35 emergency number: the one string of rule 12]` | 70 | Skip form (SCRIPT `S3-06.pan.4`, route variant): the heart-wall diagram at its last mark stands in the read-out slot and, beside it, one explain page with the three clock captions in 3 lines ("in animal experiments", the 20 minutes and the call sentence together, as F-114 requires); then the call counts as made. The diagram stays in the slot and is not put inside the panel (a figure page holds only 2 lines). Jury demo form: part 1 and part 4 only (B.4) | RC-16: a diagram, no life-size or first-person suffering, no running counter and no number on the diagram (science review C-21, FM-14); the student moves the clock. P3b stays on picture cards (three cards: label lines of 11), because a drawn clock beside each answer helps; sentence answers of up to 39 characters would also fit now (UI_RULES C.2a budget 4). The call answer is a sentence answer row: SCRIPT `S3-06.ans.1` "Call the ambulance: 103" (26 characters; the number alone after a colon, read from the one string; it must fit with "112" too). Both the call made at once and the call made at the second offer get the same warm sound; "wait" gets the neutral press sound. The 20 s added to the target are the explain page and the three clock captions |
| S3-07 (MAIN) | The log page for Scene 3 | choose the word, "save to log". A "more" button opens one extra line | `recap(S3) && select(UI_Log_Save)` | Takeaway: platelets first, then fibrin and red cells; the blood stops; muscle dies over hours. Extra line (optional page), in the wording of FACTS F-098: "Not every heart attack starts with a tear: `[FACT: FN-27 share of clots on an eroded surface, autopsy studies]`." If SCRIPT names the heart attack in the takeaway sentence, it is "the classic heart attack" (F-113). Reason: the erosion fact keeps the lesson honest without a second scene; it is also a teacher-guide note | - | `[FACT: FN-27]` | 20 | Saves the sentence | Still panel |
| S3-08 (EXTRA; approved by the expert as an EXTRA, off in the default build until the physician reviewer agrees, Q-11) | The red clot on the scan plate | dial step ("later"): the clot tightens and the trapped red cells are pressed into many-sided shapes; no duration is shown | `dial == stage 4` | "In clots that had pulled tight, red cells were found pressed into many-sided shapes." (the expert's wording; strip note "later (time not known)", never "much later") Reason: recent science that textbooks do not show; EXTRA because nothing depends on it | - | `[FACT: FN-32 contracted clot and many-sided red cells; no time course available]` | 25 | Not offered | Still object on the scan plate |
| S3-90 (teacher skip of Scene 3) | Two still pages (explain layout) | aim + trigger on "next", then on "continue" | `page == 2 && select(UI_Continue)` | Page 1 (`S3-90.pan.1`): "A blood clot (thrombus) has blocked Dorj's artery. Someone called the ambulance: `[FACT: FN-35]`." Page 2 (`S3-90.pan.2`): "Dorj has had a heart attack (infarction). A heart attack can also happen without such a clot. Dorj is on the way to hospital." Route variant (SCRIPT R-9): this route never reaches S3-01 or S3-06, so page 1 gives the clot and page 2 the heart attack their first-use forms, and page 2 says once that a heart attack can also happen without such a clot (F-113). Reason: Scene 4 must make sense for a class that skips Scene 3 | `[TERM: blood clot (thrombus)]`, then `[TERM: heart attack]`, one per page | `[FACT: FN-35]`, `[FACT: FN-52]` | 20 | Continues | Still. 184 characters and two presses: about 15 s (fourth revision: 10 to 20 s; not in the main total) |
| S3-91 (diagram version: chosen in S3-01, preset by the teacher, or chosen on the calm panel during Scene 3, UI-24) | The glass is closed (opaque); four still drawings, one per figure page: crack, pale clot, red clot, blocked; the patient monitor stays LIVE in zone M | "next" three times; then S3-06 and S3-07 as above | `page == 4` | The same four takeaways as S3-03 to S3-05, one line each; page 4 adds "Dorj's heart goes on beating." Reason: the same learning content without the scene; the student is not marked as having done less | - | as S3-03 to S3-05 | 40 | Continues to S3-06 | "Glass closed throughout", NOT a calm state: its pages are steps with running hint timers (UI_RULES part B). None of the crack, platelet, thread or blockage sounds is played. Ruling on SQ-21: the heartbeat goes on at the reading-duck level and the monitor stays LIVE; on page 4 its flow bar falls to zero while the needle beats on, and the hint timers of page 4 start only after the flow bar has finished falling (rule 2: the fall is something to be watched first; SOUND_LIST e99b692; decided default). Reason: the student who chose the diagram is the one most likely to read a paused monitor beside "the blood has stopped" as "his heart has stopped" (SQ-24); the paused drawing belongs to the calm states only |

Predict-then-test in Scene 3: P3 (what sticks to the crack first), committed in S3-02 before the replay, tested in S3-03. P3b
(when the muscle starts to die), committed and tested in S3-06. Recorded: both options, and the first choice between
calling and waiting.

Scene 3 total: 230 s of 240 s (SHORT 180, MAIN 20, DEEPEN 30; EXTRA and the variants S3-90, S3-91 not counted).
Fourth revision: no counted target changed; S3-90 10 to 20 s (two pages). Third revision: S3-01 15 to 20 s (a full explain page, UI_RULES hint table), S3-05 30 to 35 s (the 12 s red stage of one replay factor), paid for by S3-02 20 to 15 s (77 characters and one press) and S3-04 35 to 30 s (12.5 s of text, a 5.9 s stretch, two presses): the scene stays at 230 s with 10 s of slack. Second revision: S3-03 35 to 40 s (the feedback line of F-059), S3-06 50 to 70 s (the "classic heart attack" page and the three clock captions that F-113 and F-114 require). First revision: S3-06 45 to 50 s.

### Calm pause 2 (C2-01, budget 1:00)

| Step (tier) | Sees | Does | Completes when | Panel says (intent) | Term | Facts | s | Skip | Comfort |
|---|---|---|---|---|---|---|---|---|---|
| C2-01 (MAIN) | The cockpit glass turns opaque by a fade. Behind it the scene changes to the treatment room and to a lower magnification | Rests. After 45 s "continue" appears; aim + trigger | `elapsed >= 45 s && select(UI_Continue)` | "The ambulance is on its way. Rest your eyes. Say to yourself in one sentence: why did the blood stop?" Then: "Next you will see the whole artery, as doctors do: a different magnification." Reason: a self-explanation prompt at a segment boundary; the scale change happens while nothing is visible, and is announced | - | - | 60 | As C1-01 | RC-13; RC-10, UI-10, UI-13: the change of scale happens while the glass is fully opaque, never as a zoom, and without a sound of its own. A calm state after the blockage: the panel adds "The monitor is paused. Dorj's heart goes on beating." (rule 4) |

### Scene 4 - Tube, balloon, mesh tube (budget 5:00)

Purpose: the student reopens the artery with their own hands and can say what the treatment does and what it does not
do. Extension beyond grade 9 (LO6).

Label strip: magnification `[FACT: FN-36 magnification of Scene 4 and its scale bar]` with the standing note "different
magnification from Scenes 1-3: single cells are too small to see here"; time "steps shortened" - never "real time" (science review FM-03); the real
length of an inflation is named once, in a caption of S4-04; thinning "not applicable".

Place: the same cockpit frame, now in a quiet treatment room. In the world window, side by side and both still: a
screen with the picture of the coronary arteries (below: "the artery-picture screen"; it is drawn like a contrast
picture, but "X-ray" is not a student word - GLOSSARY G-102) (on a second shell 1.75 m from the eye, UI-41) and a model of the blocked
piece of artery cut lengthwise, 1.0 m or more from the eye, in which the wire, balloon and mesh tube appear; the one in
use is outlined (G-13, accepted by UI_RULES J.4). Nothing flows around the student.

Layout: task steps S4-01, S4-03 to S4-06; read steps S4-02, S4-07, S4-08, the three pages of S4-06 after the contrast run. Control slot: the
hold buttons "advance" and "inflate", the buttons "deflate", "withdraw", "contrast". Read-out slot: the pressure gauge
(S4-04, S4-05). The world of this scene is not wall work: the screen and the model are still exhibits at 1.75 m and
1.0 m or more. The patient monitor shows a beating needle and no flow until the first balloon has opened a channel; from then until the contrast run of S4-06 its flow bar is drawn hatched - the drawn sign for "not measured yet", not zero (science review FM-07). Instrument names after GLOSSARY at cdcbf98: the tube is `[TERM: flexible tube]` (G-096: a plain phrase, no clinical
word on screen), the wire `[TERM: guide wire]` (G-097), then `[TERM: balloon]` (G-098) and `[TERM: stent]` (G-099, first
use with its second name in brackets). The physician reviewer still reads them (Q-31).

Caption buttons (UI_RULES C.2a rule 7; SCRIPT marks the same in its glosses): Scene 4: `next` - `S4-04.cap.0` (route variant, turned to the
balloon page), `S4-04.cap.3` (after "deflate"), `S4-05.fbr.1`, `S4-03.fbr.1` (the wire at the block) and `S4-06.cap.1`
(turned to page 1 of the diagram). `tap` - `S4-03.cap.1` (advance), `S4-04.cap.1`, `.cap.2` (inflate), `S4-05.cap.1`,
`.cap.2` (the stent's balloon). `none` - `S4-01.cap.1` (aim at the screen) and `S4-06.cap.0` ("show the flow" is an
instrument button). "Deflate" and "withdraw" are instrument buttons. Scene 5 has no captions: all its pages are full
panels.

| Step (tier) | Sees | Does | Completes when | Panel says (intent) | Term | Facts | s | Skip | Comfort |
|---|---|---|---|---|---|---|---|---|---|
| S4-01 (MAIN) | The artery-picture screen: the arteries of the heart filled with contrast; one of them stops short | aim + trigger on the place where the artery stops | `select(UI_Angio_Block)`. Another place: "the blood still gets through there", try again | "New magnification: `[FACT: FN-36]`. This is how doctors see the arteries. Where is the block?" Reason: says the scale change out loud; checks LO1 (the student finds the artery of Scene 0 again) | `[TERM: picture of the coronary arteries]` (G-102: a plain phrase; one line where the screen first appears) | `[FACT: FN-36]`, `[FACT: FN-04]` | 25 | Marks the block | Still screen on the second shell at 1.75 m (UI-41) |
| S4-02 (DEEPEN) | A full panel (card layout) with three picture cards of a body outline, each with one place marked: chest, neck, wrist | choose (P4a) | `predict(P4a)` | "The tube must reach the heart. Where does it enter the body?" After the choice: "Usually through the artery at the wrist - where you count your pulse." ("usually" is required in every such line: FACTS F-122) Reason: a surprise that connects to something every student has done (pulse counting, Б7.2е; «Биологи IX» p. 50) | `[TERM: flexible tube]` (G-096) | `[FACT: FN-37 entry at the wrist artery and the route to the heart]` | 25 | Shows the route | A route line on a diagram; no picture of a puncture (R4 Q11) |
| S4-03 (MAIN; tier changed from SHORT in the second revision: it carries the re-check of LO1, an outcome of the full lesson, and left the short route to pay for S1-07) | The artery-picture screen: first a small body outline with the route from the wrist, then the arteries of the heart with two forks | hold "advance" (control slot) to move the wire, in three stretches of at most 5 s each (to the heart, to the second fork, to the block); at each fork aim + trigger on a branch on the screen (left or right opening; then front branch or side branch) | `wire_at(UI_Angio_Block)`. Released: the wire stays where it is. A wrong branch: the wire slides back to the fork with one line saying where that branch goes | "Push the wire to the block. Choose the branch." Reason: the student uses LO1 under their own control; a wrong turn costs nothing but shows more anatomy. Recorded: wrong turns (count), never the time | `[TERM: guide wire]` (G-097: the official word with the plain word "wire" added; the ninth new term of the core route, H.4) | `[FACT: FN-37 branch anatomy for the two choices]`, `[FACT: FN-38 wire and tube diameters against the artery]` | 60 | Puts the wire at the block | The wire moves at one fixed speed while the trigger is held: no reward for speed, no arm movement; the ray may wander during the hold (UI-67). The first-use sentence for the wire is a page of its own before the task (`S4-03.pan.1`); it no longer names the tube (SCRIPT second pass: on the route where the pace keeper drops S4-02 the tube would have appeared without its first use and as a second new term on one page), so the tube is named only in S4-02 and not at all where S4-02 is not offered. On routes without this step (short route, demo) the first caption of S4-04 names the new magnification and the wire that is already in place (`S4-04.cap.0`; +5 s there) |
| S4-04 (SHORT) | The model: the wire through the clot, a folded balloon on it; the pressure gauge in the read-out slot, with a marked band | hold "inflate" (control slot): the needle reaches the band within 2 s; keep it there for 3 s, counted by three drawn ticks; then aim + trigger on "deflate" | `gauge_in_band >= 3 s && select(UI_Deflate)`. The gauge cannot pass the top of the band. Released early: the needle falls back; the ticks already earned stay | Route variant (SCRIPT R-9), only on routes without S4-01 and S4-03 (short route, jury demo), first: "A new magnification: cells and platelets cannot be seen here. The guide wire has passed through the clot." (`S4-04.cap.0`: these routes have neither S4-01 nor C2-01 to announce the scale change, and no S4-03 to name the wire.) Then, on every route: the balloon page (`S4-04.pan.1`, first use) and "Inflate the balloon into the marked band." While held: "For these seconds the artery is completely closed." After "deflate": "A real balloon stays pumped up for `[FACT: FN-39 real inflation time]`." - the real duration, named once (science review FM-03). The band carries no pressure number: the number belongs to S4-05 (expert ruling on G-09). Reason: force made visible: the clot and the deposit are pressed against the wall, not removed | `[TERM: balloon]` (G-098) | `[FACT: FN-39 real inflation time; artery closed during inflation]` | 35 | Shows the channel pressed open | Slow, small motion on a still model 1.0 m or more away. The longest hold of the lesson: 5 s (UI-67); DC-UI-09 asks whether that is tiring. No pressure value with a unit is shown until the glossary has the notation |
| S4-05 (SHORT) | A second balloon with the mesh tube folded on it, in place | hold "inflate" (at most 4 s) until the mesh tube is open against the wall; aim + trigger on "withdraw" | `stent_open && select(UI_Withdraw)`. Released early: the mesh tube stays as far open as it is (behaviour for biomedical review) | "Now the mesh tube, on a balloon of its own: `[FACT: FN-39 pressure, as a multiple of the air pressure around us]`. It stays and holds the channel open." Reason: the student sees why a balloon alone is not the end. Two steps are approved by the expert (G-09 ruled); any general sentence on the order says "usually" | `[TERM: stent]` (G-099) | `[FACT: FN-40 the stent: size, what it does, order of balloon and stent]` | 30 | Shows the mesh tube in place | As S4-04 |
| S4-06 (SHORT) | The artery-picture screen and the patient monitor; then two figure pages with the heart-wall diagram of S3-06, then the closing page | aim + trigger on "show the flow": a liquid that shows up on the picture runs into the artery, which fills to its tip; the flow bar of the monitor leaves "not measured yet" and rises, and the flow sound returns, over about 3 s. Then "next": page 1, the diagram with the muscle that was saved and the part that died, under its fixed illustration label; "next": page 2, the same diagram with the scar; "next": page 3, the closing line | `select(UI_Contrast) && page == 3` | First caption (`S4-06.cap.0`): "The doctor injects a liquid that shows up on the picture. Press the button and watch the path of the blood." Then: "Blood reaches the tip again." Page 1 (figure page): the diagram with its legend WITHOUT the scar entry, and the two lines of its fixed label (`S4-06.fig.1`): "Illustration: how much muscle is saved differs from person to person. On average, earlier help saves more." (the label G-07 requires must stand with every drawing of a size that can differ). Page 2 (figure page, `S4-06.pan.1`, first use of the scar): "Dead muscle is not rebuilt. Later a scar forms there. A scar is not muscle." with the legend entry "scar (later)" added on this page (ruling on QA re-check m-4: the term is not shown before its first-use page). (FACTS F-128: "is not rebuilt", not "does not grow back"; dead muscle and scar are two legend entries and the scar is marked "later" - science review AB-18.) Page 3 (`S4-06.pan.2`): "In this story the treatment works completely. In real life it does not always." (science review C-10; no sentence says that a stent always restores the flow.) Reason: the honest ending (he lives, with a scar). The dead part is slightly larger if the student first chose "wait" in S3-06: the decision, not hand speed, carries "time is muscle" (G-07: approved by the expert as an illustration, with this label and a teacher preset for one fixed ending, F.2) | `[TERM: scar]`. NOT a term here: the contrast agent (G-168 «тодосгогч бодис») is described, not named (ruling in part I.7; the word stays in the teacher guide) | `[FACT: FN-41 goal of treatment: prompt flow to the tip]` (its second half, the flow in the small vessels, is Unverifiable in FACTS and is not said to students), `[FACT: FN-42 dead muscle becomes scar]` | 40 | Shows the reopened artery, the diagram and the closing line | A diagram (RC-16), hatched with a legend in words on the figure pages (X-11: gets blood; gets no oxygen - can still recover; dead muscle; and from page 2 scar, later) and the animal-data label where the clock of S3-06 is recalled. Fourth revision: 35 to 40 s and the completion condition `page == 3` (one more page turn; 36 s by the arithmetic, part I.8). Jury demo: page 1 only, whose label is required there too; the scar is not named on the demo. The loudest moment of the lesson is reached by a 3 s ramp, not by a hit; no fanfare, because the next page speaks of the muscle that died |
| S4-07 (MAIN) | A question panel with three answers: yes, it was taken out; no, it is still in the wall; it dissolved. Then two figure pages: the model cut across at the mesh tube; the map with other places in his arteries marked | choose (P4b), then "look": the cut shows clot and deposit pressed flat against the wall behind the mesh, still there; then "next": the map marks other places in his arteries | `predict(P4b) && select(UI_Look_Wall) && select(UI_Next)` | "The channel is open. Is the deposit gone?" Page 1: "No. Clot and deposit are pressed against the wall. The deposit is still there: the mesh tube opens this one place." Page 2: "The disease in his arteries remains: he will need medicines and care for his arteries from now on. What could have slowed it thirty years ago?" (FACTS F-123: "care for his arteries", not "a changed way of life", so that the line cannot be heard as blame; never "the stent cures" or "the artery is healthy again"; no drug is named.) Reason: guards against "a stent cures it"; turns the student back to prevention, the second half of Б9.2и | - | `[FACT: FN-42 what the treatment does not do: clot and deposit stay, pressed aside; the stent opens one place and the disease remains; other deposits remain]` | 35 | Shows the cut, the map and the closing question | Still model and still map. The 10 s added to the target are the second page |
| S4-08 (MAIN) | The log page for Scene 4 | choose the word, "save to log" | `recap(S4) && select(UI_Log_Save)` | Takeaway: the balloon and mesh tube reopen the channel at this one place; they do not remove the deposit, cure the disease or bring back dead muscle. | - | `[FACT: FN-42]` | 20 | Saves the sentence | Still panel |
| S4-09 (EXTRA) | A figure page: one strut of the mesh tube on the wall at the magnification of Scenes 1-3, with red cells beside it | aim + trigger on "look closer" to open it, "back" to close | `inset_opened && inset_closed` | "Back to cell scale for a moment: one wire of the mesh is as thick as `[FACT: FN-40]` red cells." Reason: reconnects the two magnifications | - | `[FACT: FN-40 strut thickness in red-cell diameters]` | 20 | Not offered | A still inset on a screen; no change of the whole view |

Predict-then-test in Scene 4: P4a (where the tube enters), committed and tested in S4-02; P4b (is the deposit gone),
committed and tested in S4-07. Recorded: both options and the number of wrong branches in S4-03.

Scene 4 total: 270 s of 300 s (SHORT 105, MAIN 140, DEEPEN 25; EXTRA not counted). Fourth revision: S4-06 35 to 40 s (its scar sentence moved to a page of its own). Second revision: S4-03 is MAIN; S4-06 30 to 35 s, S4-07 25 to 35 s. First revision: S4-04 40 to 35 s and
S4-05 35 to 30 s (the holds are now at most 5 s and 4 s).

### Scene 5 - Debrief in the headset (budget 2:00)

Purpose: the student retrieves the whole story once more, applies it to a new case, and sees their own predictions next
to what happened. The class debrief and the worksheet follow with the headsets off (part B).

Label strip: hidden; the treatment room is still.

| Step (tier) | Sees | Does | Completes when | Panel says (intent) | Term | Facts | s | Skip | Comfort |
|---|---|---|---|---|---|---|---|---|---|
| S5-01 (MAIN) | Four picture cards in mixed order: fat inside the wall; soft core under a thin cap; crack with platelets; clot blocking the channel | aim + trigger on the cards in the order of the story (first, second, third, fourth) | `order_complete`. A wrong order: the two swapped cards are outlined, the student taps again | "Put the story in order." Reason: retrieval of the whole chain (LO3 + LO4) in under a minute. Recorded: the first order given | - | - | 40 | Shows the right order | Still cards, 3 degrees or more each |
| S5-02 (MAIN) | A new case in two lines of text (question layout; `S5-02.pan.1` - one line cannot hold the case) and three sentence answers; after the choice the two-line life message replaces the two question lines (`S5-02.fbr.1`) | choose | `choose(UI_Case_*)` | "A 50-year-old's chest hurts or feels pressed, and a cold sweat has come. What do you do first?" (two lines; "in the middle of the chest" is on the optional sign pages `LIFE.*`) (call the ambulance: `[FACT: FN-35]`; give water and let them rest; wait and see if it passes). After the choice, whatever it was: "Do not wait to see if it passes. Call the ambulance at once." - the default life message of FACTS F-137. It does NOT say "do not drive there yourself": that sentence is held back until a Mongolian physician confirms it for soums far from an ambulance post. An optional "more" page shows the three sign lines of F-135 and the sentence "Some people have a heart attack without chest pain - women somewhat more often than men. Chest pain or pressure is still the most common sign in women and in men." No minute target, dose or percentage of the national guideline stands in these lines (rule 14). Reason: transfer of LO5 to a case that is not the patient of the story. Recorded: the first choice | - | `[FACT: FN-34 warning signs]`, `[FACT: FN-35]` | 30 | Shows the answer and the life message | The call answer is the glossary's action line (G-154), as in S3-06 |
| S5-03 (MAIN; redesigned in the third revision) | A card page with three cards: smoking; much salt; heredity (the heredity card with its drawn lock from S2-07) | choose | `choose(UI_Risk_*)` | "Which of these can a person NOT change?" After any choice: "Heredity cannot be changed. The other two are habits, and habits can change. Knowing your family is a reason to get checked." Reason: the first draft asked which factor is "most common among adults in Mongolia" and promised the real numbers on the worksheet, but FACTS has no figure that may be shown to students for any of the four cards (smoking, F-140, is teacher-guide only until the national survey is read; diet figures, F-141, are Unverifiable): the question had no answer key. The new question has a key in sourced rows (F-130: tobacco and an unhealthy diet are habits; hereditary factors are among the conditions people do not choose), retrieves the locked card of S2-07, and tests the second half of LO5 ("says which cause cannot be changed"). It is a question with a key, not a prediction: the id P5 is retired from the prediction list | - | `[FACT: FN-24 risk factors: which can be changed]` | 20 | Shows the answer | Three cards: label lines of up to 11 characters (UI_RULES C.2a budget 5). Blame-free: the cards are circumstances and habits, never "what he did wrong"; the heredity line points to a check-up, never to fault |
| S5-04 (SHORT) | The medic's log. Page 1 (figure page): drawn marks for the four lines saved, the predictions made and the kinds identified (red cell, white cell, platelet), and the log code - six digits in two groups of three. Further pages, optional ("next"): the four takeaway sentences; "you predicted / you saw" for each prediction; "what we simplified" (thinning; slow motion, time-lapse and what they cut out; shortened treatment steps; enlarged fat particles and threads; two magnifications; the lamp; added colours; sizes the artist had to estimate; one steady heartbeat; the sounds - "No one can listen from inside an artery. Every sound here is made by the computer; none was recorded in a body."; and what the story leaves out - "A heart attack can also happen without such a clot." "In this story the treatment works completely. In real life it does not always.") | Reads page 1, then aim + trigger on "finish", which is on every page. Nothing is written or copied while the headset is on | `select(UI_Finish)` | "Your log. Predictions are guesses - scientists check theirs the same way." Then: "Take off the headset slowly." Reason: the student sees progress (the log) and the limits of the model (the simplification pages). The demo route and students who are ahead open the further pages; every simplification was also labelled where it was in view | `[TERM: medic's log]` | `[FACT: FN-51 the approved list of simplifications, one line each]` | 25 | Goes to the finish panel | Still panel. "Finish" ends the session cleanly: the sound fades before the headset comes off, and the next person who puts the headset on is asked "continue / new student" (F.3). The student does NOT copy the code: with the headset off nobody sees a screen (ruling on UI_RULES J.7 item 10; E.2) |

Scene 5 has no prediction of its own since the third revision (S5-03 is a question with a key). The log of S5-04 is
the test of all earlier predictions shown together. The worksheet's level IV task carries its own prediction, written
on paper before the graph is drawn (E.1).

Scene 5 total: 115 s of 120 s (MAIN 90, SHORT 25). Second revision: S5-02 25 to 30 s (the life-message line).

## D. Mini-games and scoring

Scoring rules for the whole lesson (reason: a score that rewards speed makes thirty seated students swing their heads
and arms; a score that can be failed leaves the slowest student stuck when the bell rings):

- There are no points, no timer on screen and no ranking. Time is logged for the teacher and the pilot only, per step,
  and is never shown to the student or used in feedback.
- The student's progress display is the medic's log: one line per scene saved (4 lines), predictions made (up to 7),
  kinds identified (up to 4: red cell, platelet, white cell, type of white cell). It counts what was done, not how fast or how right.
- Every task ends by the student's action; the hint ladder leads towards it and "Skip step" is always there. None has a fail state.
- Mistakes are written neutrally ("first choice: ...") and are answered with what to look for, never with a penalty.

### D.1 The scanner and the classification task (S1-02 to S1-05, used again in S3-03 and S3-04)

| | |
|---|---|
| Rules | Aim, press: the nearest red cell, white cell or platelet in the aim cone becomes a still copy on the scan plate. Three name buttons appear (two outline cards in stain mode). Choose the name. |
| Success | The right name is chosen for a red cell, a platelet and a white cell, and the stained white cell is matched to its nucleus outline (a DEEPEN step). |
| Medic's log | Kinds identified (red cell, platelet, white cell, type of white cell); for each, the first name chosen; whether the search arrow was needed for the white cell. |
| A struggling student | The aim cone forgives imprecise aiming; hint 2 outlines a suitable cell; the arrow (hint 1) ends the white-cell search; after two wrong names the wrong buttons dim. Worst case about 75 s per cell now that the hints wait for the reading allowance (rule 2); "Skip step" (two presses) puts the cell on the plate. |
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
| Rules | The student "is" one white cell that has stuck to the lining over the fatty streak. Press to go into the wall. Press on a fat droplet to swallow it; four droplets. Each swallow makes the cell larger and yellower, and after each swallow more droplets have arrived than before. Then press "leave the wall": the cell stays (the mechanic is kept; it is never worded as "cannot move" or "trapped", science review SH-04). New fat keeps arriving; more white cells follow. |
| Success | Four droplets swallowed and "leave" tried. The task cannot be lost: staying is the intended ending. |
| Medic's log | Droplets swallowed (0-4); that "leave" was tried; the takeaway line. |
| A struggling student | Droplets are large still targets in front; hint 1 names the next one, hint 2 makes it pulse (rule 2). Worst case about 2 minutes; "Skip step" (two presses) plays it in 6 s with the same ending. |
| Why it teaches | The rule of the game is the rule of the disease: doing the helpful thing is what builds the deposit, and the student feels that the job cannot be finished: the number of droplets goes up, not down. It answers the textbook's simpler sentence (a white cell follows the cholesterol into the wall) with a mechanism the student has performed, and it gives the word «фагоцитоз» of criterion level III an action. It removes blame: the body, not the patient, is doing this. |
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
| Rules | Hold to advance the wire at a fixed speed; choose a branch at two forks; hold to inflate into a marked pressure band; hold to open the mesh tube; press to inject contrast. No hold is longer than 5 s; each step row says what a release keeps; "tap instead of hold" exists (UI-67). |
| Success | The wire reaches the block, the balloon is held in the band for 3 s, the mesh tube is open, the artery fills to its tip. |
| Medic's log | Wrong branches (count); the steps done; the takeaway line; the predictions P4a and P4b. |
| A struggling student | A wrong branch slides the wire back to the fork and names where that branch leads; after two wrong tries the right branch is outlined. The gauge cannot overshoot. Worst case about 4 minutes for the whole scene; every step can be skipped. |
| Why it teaches | Finding the artery twice (Scene 0 on the model, Scene 4 on the picture of the coronary arteries) is criterion level I done under the student's own control. Pressing the deposit flat instead of removing it, and then being asked whether it is gone (P4b), targets the belief that a stent is a cure. |
| "Faster rescue saves more muscle" (concept) | Removed as a hand-speed mechanic: it would reward fast arm movement and would blame the slow student for a larger scar. "Time is muscle" is carried instead by (a) the muscle clock the student turns in S3-06, and (b) the student's own decision there between calling at once and waiting; the scar on the diagram in S4-06 has two authored sizes that follow that decision. Both endings are survival, the feedback is one kind sentence, and the difference is labelled as an illustration (G-07: approved by the expert, with a fixed label and a teacher preset for one ending). |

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
| Q4 | LO4, level III | (a) Number four events in order. (b) What sticks to the crack first? (not "which blood cell": Ruling P) (c) When does the heart muscle beyond the clot die: all of it at once; not at once - it begins after a while and goes on for hours; only after a day? | `[FACT: FN-27]`, `[FACT: FN-28]`, `[FACT: FN-30]`, `[FACT: FN-33]` (the key gives no number of minutes without "in animal experiments") | "The fat itself blocks the artery"; "the clot is made of fat"; "a heart attack means the heart stops at once" |
| Q5 | LO5, level III | (a) "Someone near you has pain or pressure in the middle of the chest and a cold sweat. What is the first thing you do, and why does time matter?" (b) Name one change at age 15 that would slow the deposit and one cause that cannot be changed | `[FACT: FN-34]`, `[FACT: FN-35]`, `[FACT: FN-24]` | "Let them rest and see"; "nothing can be done about heredity, so nothing matters" |
| Q6 (open) | LO3 + LO4, levels I-III | "Explain in three or four sentences, in your own words, how the heart attack you saw in the lesson happened." (the lesson shows the classic kind, F-113) | Rubric below | Recognition without explanation |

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
prediction the student writes on the worksheet before drawing the graph (P5 of the first drafts is no longer asked in the headset).

### E.2 What the app logs locally for the teacher

No names, no accounts, no network request, no analytics, nothing that identifies a person (idea from R7, not
fact-checked: anonymous progress in the browser's local storage under a project prefix). The log lives on the headset
until "new student" is pressed on the launch panel or the teacher clears it.

| Logged | Form | Used for |
|---|---|---|
| Route (full, short, demo, single scene), build id | text | Reading the other numbers correctly |
| Per step: offered or not offered; completed, skipped or not reached; active seconds from step start to completion (calm view, menu and time off the head excluded, UI-88); which hints were shown | one row per step id | Timing per scene against part H; finding the steps where students get stuck |
| Predictions P0, P1, P2, P3, P3b, P4a, P4b (and P1x, P2x if offered); the answer to S5-03 | the option chosen | Formative: what the class believed before each scene |
| Classification: the first name chosen at each scan (red cell, platelet, white cell); search arrow used | per kind | Which kind is confused with which |
| Scene 2: droplets swallowed; cards switched. Scene 3: first choice between calling and waiting. Scene 4: wrong branches | counts and options | Discussion after the lesson |
| Comfort: fit check answer; number of calm-view uses and their total duration; headset-off pauses; the 28- and 30-minute limits reached | counts and seconds | The app only counts (uses shorter than 3 s separately, as probable slips, UI-88) and never ends a lesson because of them; the teacher decides (F.4). The pilot's comfort record |
| NOT logged or shown | - | Whether the diagram version of Scene 3 was chosen (kept only as session state, so the student's choice stays private); any free text; any voice; any wall-clock time; anything typed |

How the teacher reads it: the medic's log at the end of Scene 5 (the student's view), and the teacher page, opened in
any scene by a 3 s press on the small mark at the left end of the control bar (UI-55, UI-92): route, steps done,
predictions, calm-view uses, minutes of headset time, the presets.

The log code. The first draft said that the student copies a six-character code "after the headset is off, from the
last screen, which stays up". That cannot work: with the headset off nobody sees a screen, and the session is hidden.
Ruling (UI_RULES J.7 item 10; G-06):

- The code is six DIGITS in two groups of three (digits also keep the Cyrillic rule), shown on page 1 of the log and on
  the 30-minute panel (UI-28). It encodes the predictions, the first choice between calling and waiting, and the number
  of calm-view uses.
- The STUDENT never copies it, neither with the headset on (writing blind, a controller in the hand) nor "lifted"
  (the default UI_RULES took; thirty students peering under a headset is not a classroom procedure).
- The link to the paper is made on paper: every headset carries a number sticker; after taking the headset off the
  student writes that number, and in a station round the round (1, 2, 3), on the worksheet.
- The teacher page keeps the codes of the last six students of that headset in order, through "new student". In the
  pilot an adult copies them onto the sheets after the lesson (about 20 s per headset). Outside the pilot no link is
  made: class-level numbers only.
- The app still knows no name and no time of day. Asked of UI_RULES in the review (LD-20): the list of six codes on
  the teacher page, kept through "new student" (UI-92, UI-97).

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

### F.1 Always on screen (UI_RULES part D)

- The control bar, at one fixed place below the panel in every scene, step and state: "Back to menu", "Calm view",
  "Skip step". Targets of 12, 16.5 and 16.5 degrees by 4.5 (UI-50), each with a drawn icon and ONE word (at most 4 / 7 / 7 characters;
  proposals «Цэс», «Тайван», «Алгасах» for GLOSSARY: the full names are the menu title and the captions that teach the
  controls), reachable by the ray of either hand and by the mouse, never covered. A
  control without meaning in the current state is dimmed, not removed (UI-50).
- "Back to menu": one press opens the menu and pauses the lesson; nothing is lost, and the first item is "continue
  where you were". The student's menu holds: continue; start this scene again; the list of scenes; recentre; sound
  (normal / quiet / off) and heartbeat (sound / monitor only) - the ruling on SQ-12; tap instead of hold. "Start this
  scene again" and a jump to another scene ask for one confirming press (UI-51). The routes are presets, not menu
  items (UI-91). "New student" is NOT in the student's menu (UI-51, settled as asked): it is on the launch panel, in the
  hand-over question (UI-98) and on the teacher page only. Reason: it erases the student's predictions and log, on which the "you predicted / you saw"
  protocol and the formative record depend, and one confirming press does not stop a curious 14-year-old in the middle
  of a lesson.
- "Skip step": two presses (rule 3).
- The calm view: entered by the bar target or any thumb button, left by an aimed press on "continue" (or the bar
  target), the same in every scene (UI-21). The menu, the teacher page and the system panels are calm states too (rule 4).
- The label strip (rule 9) and, at its right end, drawn pips for the scenes and steps done: no digits, no clock, no
  score (UI-53).
- The state line for the cast screen: digits only, no minutes, no letters (UI-54). This removes the contradiction of
  the first draft between "no timer on screen" (part D) and a state line with minutes. Format proposed: the scene
  digit and two step digits, a space, the number of calm-view uses: `204 1` = step S2-04, one calm view. The calm
  pauses are `199` (after Scene 1) and `399` (after Scene 3). Minutes of headset time are on the teacher page only.
- The teacher mark: a small drawn square at the left end of the control bar; a 3 s press opens the teacher page in
  any scene and on the launch panel (UI-55).

### F.2 What the teacher can do, and how

This build has no server and makes no network request (weak school network; no personal data). A teacher cannot press
a button that reaches thirty headsets, and nothing in the app, the teacher guide or the worksheet says so (UI-90; G-01
closed: remote control is impossible without a server, and a relay would be a separate later decision, UI-94). The
teacher has three means: presets before the lesson, spoken commands of at most three presses, and the teacher page on
each headset.

Presets (UI-91) are set for a whole class by the lesson link itself (one QR code presets every headset) or on one
headset on its teacher page. Parameter names proposed by this document (the answer to UI_RULES J.7 item 8; Latin
letters, never shown on screen; a value outside its range is ignored, never raised; the names of the dev parameters
stay reserved):

| Parameter | Values | Default | Meaning |
|---|---|---|---|
| `route` | `full`, `short`, `demo`, `demo5` | `full` | B.1, B.2, B.4 (`demo` about 7 minutes, measured; `demo5` its shorter form without Scene 4, about 6 minutes) |
| `scene` | `0` to `5` | `0` | Start at this scene (the second lesson of a split; a single-scene visit) |
| `s3` | `play`, `diagram`, `skip` | `play` | Scene 3 for everyone who opens this link. For ONE student the diagram is set on that headset's teacher page, never by a link |
| `pause` | `60`, `45`, `0` | `60` | Length of the two calm pauses in seconds |
| `last`, `stop` | minutes, at most 28 and 30 | `28`, `30` | The wrap-up mark and the hard stop; they can only be lowered (UI-28) |
| `tap` | `1` | off | Tap instead of hold |
| `sound` | `normal`, `quiet`, `off` | `normal` | SQ-12 |
| `beat` | `sound`, `monitor` | `sound` | Heartbeat as a sound, or on the monitor only (SQ-12) |
| `scar` | `choice`, `one` | `choice` | The ending of S4-06: two authored sizes that follow the choice made in S3-06, or one fixed ending for everyone (a condition of the expert's ruling on G-07; the human teacher decides the default after the pilot) |
| `ask` | seconds | `600`; `30` on the short route | Time off the head after which the next wearer is asked "continue / new student" (F.3) |

Two requests go with the presets (review LD-18): the launch panel shows the presets in force, so that a preset left
over from yesterday's class is seen before the lesson starts; and a link without parameters means the defaults.

| Teacher wants to | Before the lesson | During the lesson |
|---|---|---|
| Choose the route, the pause length, the limits | Preset by link or teacher page | - |
| Skip Scene 3 for the class | `s3=skip` (the bridge panel S3-90 is shown instead) | Says "menu, Scene 4": three presses per student (menu, scene, confirm); Scene 4 opens with the bridge panel S3-90 |
| Give ONE student the diagram version of Scene 3 without singling them out | Teacher page of that student's headset | Nothing: the student can also choose it alone in S3-01 or on the calm panel during Scene 3; the choice is not on the cast screen or in the log (UI-93) |
| Pause everyone | - | Says "make your window dark": every student presses a thumb button; progress is kept (rule 4). The thumb buttons only ever ENTER a calm state, so a student who is already resting is not woken by it (UI-21). To go on: "press continue", an aimed press for each student. Earlier wording, kept for the record: the command named the state, not the button, because the button is a toggle: "press calm view" would open the window of a student who is already resting |
| Start a given scene | `scene=N` | Says "menu, Scene N": three presses |
| Move a stuck student on | - | Says "skip, twice", or does it with the student's controller |
| See where a student is | - | Casts that headset: the state line shows the step |
| Stop one student | - | The student takes the headset off; the app pauses by itself (F.3) |

### F.3 A headset taken off in the middle of a step

- When the headset leaves the head the browser hides or ends the XR session (how the Quest Browser reports this is a
  device check; idea from R7, not fact-checked). On either signal the app stops the step timer, the headset-time
  counter and all motion, and saves the lesson state locally.
- When the headset is put on again: a still "welcome back" panel in the calm view; one press on "continue" restarts
  the CURRENT step from its beginning (steps already completed stay completed; a prediction already made stays
  locked). Nothing completes while the headset is off (UI-96). This differs on purpose from the calm view, which
  resumes in place: a headset that was off has usually been off for a while.
- If the session ended, the launch panel shows "continue where you were" first and "new student" second.
- After more than the `ask` time off the head (10 minutes; 30 s on the short route, where the next student of a
  station round puts the same headset on within a minute or two), after "finish", and after every page load, the panel
  asks "continue where you were" or "new student" with neither pre-selected (UI-98), so the next student does not
  inherit a log. The 10 minutes of the first draft alone would have handed every station student the log of the one
  before.
- Time with the headset off does not count towards the 30 minutes. Time in the calm view, in the menu and in a pause
  called by the teacher does (UI-26).

### F.4 Comfort and health rules that the lesson design enforces

- Seated, cockpit frame fixed (RC-01); every scale change is a fade of the world outside the glass or happens behind the opaque glass (RC-10, UI-08, UI-13); no vignette (UI-29).
- Flow on screen for at most 10 minutes between calm pauses; headset time 28 minutes planned, 30 the hard limit (B.1).
- The calm view is taught before any flow (S0-03). The app only counts its uses and never ends a lesson because of
  them: it cannot tell a slip of the thumb or the teacher's class pause from a symptom (UI-24). The teacher decides: a
  student who reports nausea, headache or blurred sight, or who goes to the calm view a second time on their own,
  finishes on the cast screen; nobody is made to continue (R4 Q6).
- The fit check comes first (S0-01); a student who cannot get a sharp picture follows on the cast screen (Q-24).
- Nothing startles (RC-15); the patient is a diagram (RC-16).
- Students under 13, or unfit on the day, follow on the cast screen or at station B (Q-23).
- For the teacher guide (not app work): the questions to ask before the lesson, the warning signs a teacher can see,
  cleaning between groups, the content notice and the parent note (Q-28, Q-34), the glycocalyx line (Q-12), and the
  list of places where the lesson differs from the textbook and why
  (`[FACT: FN-44 textbook statements the lesson does not repeat, each with its replacement]`).
- Also for the teacher guide, from FACTS at cdcbf98 (none of it is student text; rule 14): "the lesson shows what the
  national guideline calls type 1", and the guideline's note on heart attacks without a blocking clot among Mongolians
  (F-167, F-168); the guideline's time targets only as "what the national guideline asks of the health service", with
  no flow chart, dose or routing reproduced (F-169, F-172); the one sentence on platelets and the textbook's two
  wordings (Ruling P, point 4); the bridge from the textbook's "damages the wall very slightly" to "an unbroken lining
  that works less well" (F-070); "all sounds are synthesised", with the instruments a doctor does listen with (F-166);
  "in a real heart attack the pulse can be fast or uneven; the lesson keeps one steady beat" (F-164); "in women,
  people with diabetes and older people the signs are often weaker and less clear" (F-174); "this treatment has been
  done in Mongolia since 1997" (F-171); and the open question to the physician whether "do not drive there yourself"
  may be said in soums far from an ambulance post (F-137).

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
   heredity card is locked; the feedback for "rest and wait" is "if the pain is mild, one may feel like waiting; but
   early help saves more muscle" (SCRIPT `S3-06.fbw.1`, F-135; the first draft's "many people wait" had no FACTS row).
6. No counter of dying muscle, no alarm tone, no flat line. The muscle clock is a diagram the student turns by hand,
   and it is followed at once by the action that helps.
7. The lesson ends on what can be done: the call, the choices at 15, the check-up for those with heredity.
8. Two minutes of talk after the headsets come off, before any writing.

## G. Open design questions, each with the default taken

None of these is asked of the owner (D-008); each default stands until GATE 1 or the named check changes it.

| # | Question | Default taken in this document | Who or what settles it |
|---|---|---|---|
| G-01 | Remote teacher control (skip, pause, start a scene for all headsets) | CLOSED (UI-90, UI-94): impossible without a server, not in this build, and no text may promise it. Presets by the lesson link or the teacher page, spoken commands of at most three presses, the calm view as "pause all" (F.2) | settled; a networked relay would be a separate later decision of the owner |
| G-02 | How to show "real speed" in S1-01 without breaking the flow-speed limits | CLOSED by UI-05: on a screen no wider than 15 degrees, at most 3 s; in the world at most a hazed shimmer beyond 5 m, never streaks or sharp cells | device check DC-R4-01 decides whether the shimmer stays |
| G-03 | How a dial is turned | CLOSED by UI-68: one press per mark anywhere on the dial face; no backward step; no grip-and-turn in the first build | device check DC-UI-05 |
| G-04 | Where the calm-view control lives | CLOSED by UI-21: the middle target of the control bar and ANY face button of either controller, the same in every scene | DC-UI-06 (accidental presses), DC-UI-11 (whether the browser delivers the buttons) |
| G-05 | When the pre-questions are answered | At the end of the lesson before (5 minutes), together with the content notice. Fallback: in the 80-minute version, minutes 0-10 | teacher, pilot |
| G-06 | Linking the anonymous headset log to the paper worksheet | RULED (E.2; UI_RULES J.7 item 10): six digits; the student never copies the code; headset number and round are written on paper; the teacher page keeps the last six codes and an adult copies them in the pilot. Fallback: no link, class-level numbers only | owner at GATE 1 (privacy); xr-interaction-engineer for UI-92 and UI-97 (review LD-20) |
| G-07 | Should the size of the scar in S4-06 depend on the student's choice in S3-06 (call or wait)? | RULED by the biomedical-content-expert (FACTS, "Rulings on the items SCENES left to this reviewer", item 3): approved as an illustration. Two authored sizes, both with survival, a moderate difference, no number or percentage, the fixed label "Illustration: how much muscle is saved differs from person to person. On average, earlier help saves more.", the kind line for "wait", and a teacher preset for one fixed ending (`scar=one`, F.2) | the human teacher decides the default after the pilot (sensitivity); physician (the muscle diagram, science review section 8) |
| G-08 | The life-path model in S2-07 has no sourced size for any single risk factor | Directions only, labelled "the direction is real, the size is an illustration"; cards without a FACTS row for their direction are removed; heredity is a locked card | biomedical-content-expert (FACTS) |
| G-09 | Balloon and mesh tube: one inflation or two? | RULED by the expert (same list, item 2): two steps, as written. Conditions taken over: "usually" in any general sentence on the order; "for these seconds the artery is completely closed" stays; the pressure number stands on the stent step only (S4-05) and the first gauge shows a band without a number (S4-04) | physician reviewer |
| G-10 | White-cell types in stain mode | Two outline cards with the textbook's words (the particle-eater and the lymphocyte); the scientific names appear only as second labels marked as extension (Q-32) | biomedical-content-expert; teacher review |
| G-11 | Can a student skip a calm pause? | CLOSED by UI-25: yes; "Skip step" stays available and logs `pause_skipped`; "continue" appears after 45 s; the pause length is a preset (60, 45, 0). A thumb button during a pause does nothing (UI-21, revised) | pilot (DC-R4-09) |
| G-12 | Hint delays | CLOSED by UI-86 and UI-48 as revised: per page, R = 2 s + 1 s per 12 characters; PRESS pages R + 6 / 16 / 30 s, FIND pages R + 12 / 26 / 45 s (rule 2). What it does to the slack: H.3 | pilot: the per-step seconds of the log replace the formula |
| G-13 | The Scene 4 view | ACCEPTED by UI_RULES J.4: a screen with the picture of the coronary arteries on a second shell at 1.75 m beside a still cut-open model 1.0 m or more away, at one lower magnification stated on the label strip; one optional cell-scale figure page (S4-09) | cell-lookdev-artist; FACTS for the magnification |
| G-14 | A jury that does not read Mongolian | The app stays Mongolian; a printed one-page English gloss of the demo route and English subtitles in the capture video | owner, when the competition is known |
| G-15 | The true-density moment (S1-07) | RULED by the science review (SH-01, FM-02): the thinned view is approved only together with a FIXED true-density step. S1-07 is tier SHORT: on every route and every render tier, as a still shell while the button is held or, without headroom, as a still picture, with the two sentences on the share of red cells and on the colour of blood. The pace keeper may not drop it | device (instance sweep, Q-08) decides the form only; biology teacher: where the floor of the thinning lies (section 8 of the review) |
| G-16 | The contracted clot (S3-08) | RULED by the expert (same list, item 4): approved as an EXTRA step with the note "later (time not known)" and no duration; off in the default build until the physician reviewer has agreed | physician reviewer (Q-11) |
| G-17 | Names for things the Mongolian sources do not name: "foam cell", "fibrous cap", "plaque" as one word, the three instruments | SETTLED for the most part by GLOSSARY at cdcbf98 (H.4): the deposit (G-067), the fat-filled white cell (G-018) and the tube (G-096) are descriptive phrases; guide wire, balloon, stent and the picture of the coronary arteries are official words of the national guideline (G-097 to G-099, G-102). Still PROVISIONAL: fibrous cap (G-071), scar (G-081), activated platelet (G-019) | human reviewers (Q-31) |
| G-18 | Grade 8 classes | The same build; the teacher guide lists LO1 and LO2 as revision outcomes and the rest as enrichment, and claims no grade 8 code | teacher guide (Q-29) |
| G-19 | Pace-keeper thresholds (30 s ahead for EXTRA, 90 s behind for dropping DEEPEN steps) and the 28- and 30-minute marks | As written; all are presets. The two time marks can only be lowered (UI-28). What happens at the 28-minute mark is G-24 | pilot |
| G-20 | The patient's name and age on the patient card | Kept from the concept (Q-04); the card shows no habit and no judgement | owner at GATE 1 |
| G-21 | The patient monitor as a third, fixed, read-only instrument | CLOSED by UI-44 (UI_RULES J.8): zone M, read-only, no words or digits, LIVE and PAUSED drawings; the fallback is not taken | settled; cell-lookdev-artist for the look |
| G-22 | The figure page, used by S0-01 (help pages), S0-03, S0-04, S1-05, S1-07 (still form), S2-03 (two mechanism pages), S2-05, S2-06, S2-07, S2-09, S2-90, S3-91, S4-06 (two figure pages), S4-07, S4-09, S5-04 | CLOSED by UI-34 and UI-31 (J.8): the figure layout with its heights, and a foot (scale bar and own magnification) when the picture's scale differs | settled |
| G-23 | After a calm view, does an interrupted animation go on from the middle or play again? | CLOSED by UI-22 (J.8): it is put back under the opaque glass, its first frame is held 1.0 s after the glass clears, then it plays from its start; the tear from its cue | settled; DC-UI-06 |
| G-24 | What happens at the 28-minute mark | CLOSED by UI-27 (J.8): a one-press notice at the next step boundary and at the latest 60 s after the mark, then the wrap-up (at most 60 s of targets; the call question only if 60 s or more remain), then the log; no standing label | settled; pilot |
| G-25 | Where "new student" lives | CLOSED by UI-51 (J.8): on the launch panel, in the hand-over question (UI-98) and on the teacher page; not in the student's menu | settled |
| G-26 | Names of the link presets (UI_RULES J.7 item 8) | The table in F.2 | xr-interaction-engineer; quest-render-engineer (the offline cache must serve the page whatever the query) |
| G-27 | Mongolian wording against the character budgets (now UI_RULES C.2a) | Picture cards where a picture helps; sentence answers up to 39; dial marks as pictures or digits; one-word bar names; short forms in SCRIPT section 18; a first-use sentence gets a page of its own where it does not fit a caption | biomedical-content-expert (SCRIPT; short forms in GLOSSARY); `audit:text-fits` on SCRIPT rows with the real font |
| G-28 | Heartbeat and monitor in the calm states | CLOSED by UI-20 and UI-44 (J.8), with one correction taken: in every calm state (rule 4) the heartbeat is silent, the room tone stays and the monitor is drawn PAUSED (frozen, dimmed, a pause mark), never as a live monitor with a still needle; after the blockage the calm panel adds `CALM.pan.3` (SQ-24) | settled; DC-SND-14 |

## H. Step count and time check

### H.1 Steps and seconds per scene

Target seconds are the sums of the "s" columns. "Slack" is the scene budget minus the targets: time for slower
readers, a second try, a hint. EXTRA steps, the bridge S2-90 and the variants S3-90 and S3-91 are not in the sums.

| Scene | Steps counted (SHORT / MAIN / DEEPEN) | EXTRA steps | Target s | Budget s (time plan B.1) | Slack s | Over budget? |
|---|---|---|---|---|---|---|
| 0 Lobby and fit check | 6 (3 / 3 / 0) | 0 | 225 | 240 | 15 | no |
| 1 Blood flow | 8 (6 / 1 / 1) | 1 (40 s) | 250 | 300 | 50 | no |
| Calm pause 1 | 1 (0 / 1 / 0) | 0 | 60 | 60 | 0 | no |
| 2 The deposit over decades | 8 (0 / 8 / 0) | 1 (45 s) | 310 | 360 | 50 | no |
| 3 From crack to clot | 7 (5 / 1 / 1) | 1 (25 s) | 230 | 240 | 10 | no |
| Calm pause 2 | 1 (0 / 1 / 0) | 0 | 60 | 60 | 0 | no |
| 4 Tube, balloon, mesh tube | 8 (3 / 4 / 1) | 1 (20 s) | 270 | 300 | 30 | no |
| 5 Debrief | 4 (1 / 3 / 0) | 0 | 115 | 120 | 5 | no |
| Total | 43 (18 / 22 / 3) | 4 (130 s) | 1,520 = 25 min 20 s | 1,680 = 28 min | 160 = 2 min 40 s | no |

Totals per route (fourth revision; design targets, none measured):

| Route | Headset seconds of steps | Against | Slack |
|---|---|---|---|
| Main (full lesson, `route=full`) | 1,520 s = 25 min 20 s | 28:00 wrap-up mark | 2 min 40 s, plus 2 min to the 30:00 stop |
| Main with every EXTRA step (80-minute version) | 1,650 s = 27 min 30 s | 28:00 | 30 s |
| Main with the DEEPEN steps dropped (pace keeper) | 1,430 s = 23 min 50 s (S1-05, S3-04, S4-02: 90 s) | 28:00 | - |
| Main with Scene 3 skipped by the teacher (`s3=skip`) | 1,310 s = 21 min 50 s (Scene 3, 230 s, replaced by S3-90, 20 s) | 28:00 | - |
| Main with the diagram version of Scene 3 | 1,440 s = 24 min 0 s (S3-91, 40 s, in place of S3-02 to S3-05, 120 s) | 28:00 | - |
| Short route (`route=short`) | 605 s = 10 min 5 s | 12-minute station round with 45 s on and 40 s off | 30 s |
| Jury demo (`route=demo`) | 413 s = 6 min 53 s MEASURED by the driver (about 7 min with the simplification page; fourth revision: 360 s) | the presenter's slot (about 7 min) | none |
| Jury demo, shorter form (`route=demo5`) | 352.5 s = 5 min 52 s MEASURED (fourth revision: 297 s); the 5-minute promise withdrawn (D-014) | about 6 min | none |

- Fourth revision of 2026-12-03 (SCRIPT second pass 1738f97; its QA re-check 66681ca). One step target changed:
  S4-06 +5 (its scar sentence is a page of its own: 36 s by the arithmetic). The new second mechanism page of S2-03
  (38 s for 40) and the second pages of S2-90 (about 9 s for 15) fit their targets; S3-90 goes from 10 to 20 s (two
  pages; not in the main sum). The total is 1,520 s = 25 min 20 s, inside 28:00 with 2 min 40 s of slack. The jury
  demo was re-timed from the strings and is 6 minutes (B.4). No step id was added, retired or renumbered.
- Third revision of 2026-12-03 (SCRIPT, UI_RULES, S1, ART_BIBLE, SOUND_LIST revised). Five step targets changed: S2-03
  +10 (the first-use page and the mechanism figure page), S3-01 +5 (a full explain page), S3-05 +5 (the 12 s red stage
  of one replay factor), S3-02 -5 and S3-04 -5 (re-timed against the SCRIPT strings). The scene sums moved by 0, 0, +10,
  0, 0, 0; the total was 1,515 s = 25 min 15 s (superseded by the fourth revision). Nothing was cut to
  stay inside 28:00; Scene 3 keeps its 10 s of slack only because S3-02 and S3-04 were re-timed. The other first-use
  pages that SCRIPT counts (S0-06, S4-01 to S4-06) already fit the targets of their steps when the SCRIPT strings are
  read at 15 characters per second (part I.7, table of checks). No step id was added, retired or renumbered.
- Second revision of 2026-12-03 (FACTS and GLOSSARY at cdcbf98; science review at c1c214a).

- First revision of 2026-12-03: eight step targets changed (S0-04 +5, S2-02 +5, S2-04 -5, S2-06 +5, S2-07 -5, S3-06 +5,
  S4-04 -5, S4-05 -5); the total stayed 1,440 s.
- Headset time: 28 minutes planned, 30 the limit: 2 minutes of margin on top of the 2 min 40 s of slack inside the
  scenes. With every EXTRA step (the 80-minute version) the targets come to 27 min 30 s.
- Class time: 3 + 28 + 9 = 40 minutes. The class part after the headset is only 9 minutes; this is the tightest place
  of the plan (see H.3).
- Short route: 605 s = 10 min 5 s on the head: every SHORT step (S0-01 counted at 30 s because the headset is already
  adjusted; S4-04 at 40 s with the caption that names the new magnification and the wire; S4-06 at 40 s) plus the
  two-page bridge S2-90: 95 + 180 + 15 + 180 + 110 + 25. Inside a 12-minute station round with 30 s of slack: see H.3.
- Jury demo (fifth revision, D-014): 413 s measured by the playthrough driver (about 7 min with the simplification
  page), 16 steps touched, most of them in a shortened form with preset states (B.4); the shorter form `demo5` drops
  the Scene 4 block (352.5 s measured; no longer promised as 5 minutes). These are the only measured numbers of this
  table, and still a reading model without a presenter: the stopwatch run DC-T6-11 is owed. S1-07 and S3-01 do not
  leave the demo (SH-01, RC-15).
- Honest status: every number in this table is a design target. None is measured. They become measured values with
  the scripted playthrough driver (BACKLOG H-07) and a device check with students; until then "the plan holds" means
  "the arithmetic holds".

### H.2 What is cut first if a scene runs over in the pilot

In this order; each line says what is lost.

1. EXTRA steps are never offered (no loss to the outcomes).
2. The pace keeper's DEEPEN steps: S4-02 (entry at the wrist), S1-05 (stain mode), S3-04 (pale clot and fibrin as its
   own stage; its 5.9 s stretch then plays at the end of S3-03). Saves 90 s. Loss: one honesty moment and the grade 7 link.
   S1-07 (true density) is no longer in this list: it is a fixed step (science review SH-01).
3. Scene 5 leaves the headset: S5-01 to S5-03 become worksheet items; S5-04 stays. Saves 90 s of headset time and
   costs class time, so it only helps the 30-minute limit, not the 40 minutes.
4. S2-07 runs with one preset card instead of a free choice. Saves about 30 s. Loss: part of the "discuss prevention"
   half of Б9.2и moves to the worksheet.
5. Scene 4 is shortened to its SHORT steps S4-04, S4-05, S4-06 (`S4-04.cap.0` names the new magnification and the
   wire). Saves about 160 s.
   Loss: only extension content (LO6) and the second look at LO1, which is why Scene 4 is cut before Scene 2 or
   Scene 3.
6. Never cut: the fit check, the calm-view rehearsal, the true-density step S1-07, the predictions P2 and P3, the
   white-cell task, the muscle clock with its call (S3-06), the recaps.

### H.3 Where the plan is weakest

- Nine minutes of class time after the headset must hold the talk, the four boxes and six post-questions. If the
  pilot shows this is too little, the first move is cut number 3 in reverse: keep Scene 5 in the headset but move the
  post-questions to the start of the next lesson.
- Thirty students putting on headsets in one minute (inside S0-01's 90 s) assumes the headsets were adjusted and the
  page opened before the lesson (idea from R7, not fact-checked). Without that preparation the full route does not fit.
- Scene 2 has no step the pace keeper may drop, by design; it has the largest slack (50 s) instead.
- Reading speed for Mongolian text in the headset at this size is not known. The targets assume about 15 characters
  per second (a design assumption); the hint timers of UI-48 allow 10 per second. Both are to be checked with real
  strings (device check DC-UI-01 and the pilot).
- The hint ladder (rule 2) is faster since the third revision: on a one-line page hint 1 comes inside a 15 s target; on
  a full explain page about 7 s after it. "Skip step" is outlined 39 to 54 s after a page appears. A PRESS page of 120
  characters waited out to the skip outline costs about 42 s, so three such steps use the 160 s of slack; the pace
  keeper then frees 90 s (DEEPEN steps), and the 2 minutes between the plan of 28 minutes and the stop at 30 hold the
  wrap-up. Checked against the pace keeper: a student 90 s behind at a scene boundary is about two waited-out pages
  behind, which is the point where dropping the next DEEPEN step helps (threshold kept, G-19). The numbers are UI_RULES'
  arithmetic (its hint table), not measured.

- Scene 3 has 10 s of slack for 230 s of steps, and its last step S3-06 is the longest reading task of the lesson (70 s:
  790 characters of SCRIPT on four parts, about 53 s of reading and seven presses). The pilot should time it first. If
  it runs over, S3-04 (DEEPEN, 30 s) goes first; the three clock captions and the call are never shortened (rule 14).
- The short route has 30 s of slack in a 12-minute round (10 min 5 s of steps, 45 s on, 40 s off). A fourth minute
  cannot be added: three rounds of 13 minutes do not fit the lesson. If the pilot shows that a round runs over, the
  first move is S0-06 with two dial marks instead of four on this route (about 15 s), not a cut in Scene 1 or 3.
- The Mongolian wordings of the glossary do not fit several label budgets (rule 5; G-27). SCRIPT now exists and its
  QA re-check counts 0 strings over a per-string budget of UI_RULES C.2a (code points, examples and worst cases); until
  the strings are measured with the real font (`audit:text-fits`), every "fits the panel" in part C is a count, not a
  measurement.
- The jury demo is about 7 minutes as measured by the driver (B.4, fifth revision; 6 minutes by the fourth revision's
  arithmetic), with its Scene 3 block at 131.9 s. There is no 5-minute form any more (D-014): for a strict 5-minute
  slot the demo does not fit without cutting steps, which needs a new decision.

### H.4 Placeholder index

Facts that FACTS.md must supply (FN = this document's need id; the steps that use it):

| FN | What is needed | Used in |
|---|---|---|
| FN-01 | Main magnification of Scenes 1-3 and its scale bar | S0-05, S0-06, Scenes 1-3 label strip |
| FN-02 | The magnification stops of the dial descent and what is truly visible at each, including the width of the artery | S0-06 |
| FN-03 | Red cell size, and its apparent size at the main magnification | S0-05, S0-06 |
| FN-04 | What the coronary arteries do; the name and course of the lesson's artery (covered: FACTS F-027). OPEN: the part of the heart that this one artery feeds - no source has been read (F-027; science review AB-08, amendment A-22). No step depends on it: S0-04 marks no region, and the muscle diagram of S3-06 and S4-06 is a piece of heart wall, not an area on a heart outline | S0-04, S4-01, Q1 |
| FN-05 | Slow-motion factor near the seat (provisional, Q-14) and how long one heartbeat lasts at that factor | S1-01, label strip |
| FN-06 | Real flow speed in this artery and what it becomes at the main magnification | S1-01 |
| FN-07 | In the left coronary artery the blood flows mostly while the heart relaxes: the rush comes after the double beat (FACTS F-045, F-162; never "fills" - the artery is always full). For the flow bar of the monitor and the sound. The approved student line "Listen: in this artery the rush comes after the double beat, while the heart relaxes" is not on a panel in this revision (I.3, SQ-18) | S1-01 (monitor), teacher guide |
| FN-08 | Thinning of red cells and how far one can see into whole blood. The number N of the label is computed by the build at run time from the instances really drawn (science review C-01, AB-02; settled in the consistency pass C-3: about 310 in Scene 1 and 520 in Scenes 2-3 at the default tier P100, about 640 / 1,000 at P50 - examples, not text), with two figures at most; no step text quotes a fixed N. Approved label: "Red cells thinned: about 1 of N shown near you, fewer farther away. The haze stands for the rest. In real blood you would see only about 10-40 cm ahead at this scale." It is longer than a strip field: the strip VALUE is «1/N» (`STRIP.fld.thin.1`; "about" stands in its sentence form, the note `NOTE.note.24`), the rest is said in S1-07 and on a simplification page | S1-07, label strip |
| FN-09 | Count ratio red cells : platelets : white cells | S1-02, S1-04, S1-09, Q2 |
| FN-10 | Red cell: shape, no nucleus, job; colour of one cell against the colour of blood (ruled: "one red cell alone is only faintly coloured; blood looks red because billions of them overlap"; no hue is named, and Q2 does not ask for one) | S1-02, S1-07, Q2 |
| FN-11 | Platelet: size, resting shape, job | S1-03, Q2 |
| FN-12 | White cell: size and look when floating, job | S1-04, Q2 |
| FN-13 | Stain mode: what a stain shows, nucleus shapes, share of each type, stain colour is not real colour | S1-05 |
| FN-14 | Near the wall: platelets everywhere and a little denser, fewer red cells, no clear plasma band, no rolling on a wall without a deposit (F-060); the "measured in artery-size tubes" label | S1-06 |
| FN-15 | Velocity profile across the artery | S1-08 |
| FN-16 | Wall layers and the inner lining | S2-01 |
| FN-17 | Fatty streaks already present in teenagers | S2-01 |
| FN-18 | Cholesterol-carrying particles enter and stay in the wall; particle size; the enlargement factor used | S2-03, label strip |
| FN-19 | The white cell sticks over the lesion, enters, swallows fat, becomes a fat-filled cell and stays; such cells also multiply in the deposit | S2-04 |
| FN-20 | Stages of the deposit by decade; growth is uneven | S2-03, S2-05 |
| FN-21 | Outward growth: the channel is kept until the deposit fills a given share of the wall-bounded area; the person can feel well | S2-05, S2-08, S2-90, Q3 |
| FN-22 | The cap: what makes it; thin-cap thickness in red-cell diameters | S2-05, S2-06 |
| FN-23 | The agreed wording that replaces "mild narrowings cause heart attacks" (R2 Q10 part B with both adjustments) | S2-06, Q3 |
| FN-24 | Risk factors: the list, which can be changed (the key of S5-03: hereditary factors are not chosen; tobacco and diet are habits), the direction of each effect; the note that sizes are illustrative | S2-07, S5-03, Q3, Q5 |
| FN-25 | Time-lapse factor of Scene 2 (what one dial step covers) | Scene 2 label strip |
| FN-26 | Slow flow that keeps changing direction at the outer wall of a branch (not at its dividing edge) as the place where deposits start; the map shows the lesson's deposit just beyond a branch (science review SH-02) | S2-09 |
| FN-27 | Where and how the cap tears and what is exposed; the share of clots on an eroded surface without a tear (autopsy studies) | S3-03, S3-07, Q4 |
| FN-28 | Platelet capture and shape change with their time scale; the first clot is platelet-rich and pale | S3-03, S3-04, Q4 |
| FN-29 | Fibrin threads: origin, thickness against a red cell, the enlargement factor if used | S3-04, label strip |
| FN-30 | Red cells trapped where the blood has slowed; the clot is red later | S3-05, Q4 |
| FN-31 | Real time spans of clot growth (laboratory model, patients; may break up and re-form) and the replay label | S3-04, S3-05, label strip |
| FN-32 | Contracted clot and many-sided red cells (no time course) | S3-08 |
| FN-33 | Heart-muscle injury timeline: when death begins, how long it spreads, inner layer first; measured in animal experiments and always said so (FACTS F-114) | LO4, S3-06, Q4 |
| FN-34 | Warning signs of a heart attack ("pain or pressure", FACTS F-135); the cost of delay as a direction, without a number of minutes | S3-06, S5-02, Q5 |
| FN-35 | The emergency number, with a source. One changeable string (rule 12): "103" today per research report R9; re-checked in the week before every release | S3-06, S3-90, S5-02, the wrap-up, Q5, LO5 |
| FN-36 | Magnification of Scene 4 and its scale bar | S4-01, label strip |
| FN-37 | Entry at the wrist artery, the route to the heart, the branch anatomy for the two forks | S4-02, S4-03 |
| FN-38 | Wire and tube diameters against the artery | S4-03 |
| FN-39 | Balloon: the real inflation time (named once, in S4-04); the artery is closed during inflation; the pressure of the stent's own balloon (S4-05 only) | S4-04, S4-05 |
| FN-40 | Stent: size, what it does, order of balloon and stent, strut thickness in red-cell diameters | S4-05, S4-09 |
| FN-41 | Goal of treatment (prompt flow to the tip). The second half - flow in the small vessels is not guaranteed - is Unverifiable in FACTS and is not said to students; the line "in this story the treatment works completely; in real life it does not always" stands instead (science review C-10) | S4-06 |
| FN-42 | What treatment does not do: clot and deposit are pressed aside and stay; the stent opens one place and the disease remains; other deposits remain; dead muscle is not rebuilt and later becomes scar | S4-06, S4-07, S4-08, optional paper item |
| FN-43 | Mongolian statistics with year and source (worksheet and teacher guide only; no longer the key of an in-headset question) | level IV task, F.5 |
| FN-44 | Textbook statements the lesson does not repeat, each with its replacement (for the teacher guide) | F.4 |
| FN-45 | Heart rate used for the sound and the monitor needle; one value for the whole lesson, kept steady through the blockage and the reopening as a labelled simplification (FACTS F-040, F-164) | S0-04, S1-01, every step with the monitor |
| FN-46 | Magnification of the cross-section map in Scene 2 | The map's frame (digits), S2-01 |
| FN-47 | The two heart sounds: where each falls in the beat at the rate of FN-45 (SOUND_LIST FN-A1). FACTS: F-162 (the spacing: covered; the sound list now places the second sound at 320 ms, inside the range of F-162 as amended) and F-163 (which sound is longer, lower or louder: Unverifiable; nothing is said about it) | Sound and monitor needle only; no student text |
| FN-48 | The heart during the blockage and after reopening (SOUND_LIST FN-A2). FACTS: F-164 - one steady rate throughout, as a labelled simplification; "During a heart attack the heart usually keeps beating" may be said ("usually" is required in the general sentence; a sentence about this patient needs none); never a faster, uneven or stopping beat | S3-05, S3-06, S4-06 (monitor, sound); S5-04 (simplification pages); teacher guide |
| FN-49 | Whether blood passing the narrowed channel makes a sound (SOUND_LIST FN-A3). FACTS: F-165 - no murmur, whistle or other "narrowing sound" anywhere in the lesson | Sound only (Scene 2, Scene 3) |
| FN-50 | The honesty sentence for sound (SOUND_LIST FN-A4). FACTS: F-166, approved for students in this form: "No one can listen from inside an artery. Every sound here is made by the computer; none was recorded in a body." Not approved: "nobody can hear blood" without "from inside an artery" | S5-04 (simplification pages), teacher guide |
| FN-51 | The approved list of what the lesson enlarges, thins, slows, speeds up, tints, cuts open, estimates and leaves out, one line each (ART_BIBLE register X-01 to X-14; part I.4) | S5-04 (simplification pages), teacher guide |
| FN-52 | The wording "the classic heart attack - the kind found in most cases that have been studied" and the sentence "a heart attack can also happen without such a clot" (FACTS F-113; F-167 and F-168 are teacher-guide material) | S3-06, S5-04 (simplification pages), Q6 |
| FN-53 | The share of blood volume that is red cells, for the sentence "almost half of your blood is red cells" (FACTS F-013) | S1-07 |

Terms that GLOSSARY.md must supply:

| Group | Terms (English keys) |
|---|---|
| Revision terms, in the grade 7-9 textbooks | red blood cell; platelet; white blood cell; phagocyte; phagocytosis; magnification; cholesterol; inner layer of the artery wall; risk factor; fibrin; blood clot; heart attack; hardening of the artery - atherosclerosis; cholesterol deposit; hard layer; activated platelet (the textbook's verb) |
| Extension terms (second label, marked) | left anterior descending artery; neutrophil; monocyte; macrophage; fibrous cap |
| PROVISIONAL until the human reviewers decide (Q-31), after GLOSSARY at cdcbf98 | fibrous cap (G-071); scar (G-081); activated platelet (G-019); micrometre (G-128); the interface words that GLOSSARY marks PROVISIONAL |
| Settled by GLOSSARY at cdcbf98 (listed here before as "provisional" or "no source found") | Official words of the national guideline (R8): guide wire (G-097), balloon (G-098), stent (G-099), picture of the coronary arteries (G-102; it replaces "X-ray picture"). Descriptive phrases: deposit for "plaque" (G-067), flexible tube for "catheter" (G-096), cells of the inner layer for "endothelium" (G-034), fat-filled white cell for "foam cell" (G-018), cholesterol-carrying particle for "LDL" (G-066: no name on screen). Not looked up in this revision: tracer |
| Explaining phrases for Scene 4 | flexible tube is the student word itself (G-096); "small balloon" and "metal mesh tube" remain as explaining phrases at first use |
| Interface words | calm view; slow motion; medic's log; skip step; back to menu; continue; save to log; hint; prediction ("you predicted / you saw"); new student; finish; next; back; the names of the dial marks (stopped, real speed, slow motion, model animation - the mark this document calls "replay"), said in captions only |
| Interface words added by the revision | one-word names of the three control-bar targets (4 / 7 / 7 characters, UI-50); "go on" (S0-01); "press continue" (the teacher's spoken command); "heartbeat: real speed" (the monitor note); "the monitor is paused" (`CALM.pan.3`); "press again" (the armed skip); "written to your log"; "a guess"; "raise your hand"; "welcome back"; the wrap-up notice; "continue as a diagram"; the teacher's two spoken commands ("make your window dark", "open your window"); the names of the menu settings (sound, heartbeat, tap instead of hold, recentre) |

New terms on the core route: nine. GLOSSARY ("Budget for the headset part") counts eight - micrometre, monocyte,
macrophage, cap, flexible tube, balloon, stent, scar - and, after R8, the guide wire (G-097) as the ninth, named in
S4-03 (on the short route and in the demo: by the first caption of S4-04). The contrast agent that SCRIPT scripts in
S4-06 (G-168) is NOT a tenth: S4-06 describes it ("a liquid that shows up on the picture") and the word stays in the
teacher guide (part I.7). The extension label "LDL" of the first drafts is dropped (SCRIPT R-2, GLOSSARY G-066). Each needs one line of explanation at its
first use; none shares a panel with another new term (rule 5).

First use on every route (SCRIPT ruling R-9; fourth revision). Where a route does not reach the step that gives a fixed
word its first-use form, a route variant gives it, and the step rows above name it: platelet `S1-02.ans.3` (on the
demo through S1-03, which reuses S1-02's answers); deposit (plaque) `S2-03.cap.4`, on the short route `S2-90.pan.1`,
on the demo `S2-04.cap.0`; cap `S2-05.cap.3`, on the short route `S2-90.pan.2`; clot `S3-01.pan.1` on every route
that shows the tear (the demo included since this revision), on the teacher-skip route `S3-90.pan.1`; heart attack
`S3-06.pan.1`, on the teacher-skip route `S3-90.pan.2`; guide wire `S4-03.pan.1`, on the short route and the demo
`S4-04.cap.0`; flexible tube only `S4-02` (DEEPEN: where S4-02 is not offered the tube is not named, and `S4-03.pan.1`
no longer names it); balloon `S4-04.pan.1`; stent `S4-05.pan.1` (not named on the demo); scar `S4-06.pan.1` on page 2
with its legend entry (not named on the demo); micrometre `S0-06.pan.1`, now between the third and the fourth dial press
(on the demo too). `S3-05.cap.0` is no longer used (B.4).

### H.5 Reviews received and owed

| Reviewer | State | What |
|---|---|---|
| xr-interaction-engineer (UI_RULES) | RECEIVED three times: UI_RULES J.4 (23 rows, first revision), the revised UI_RULES (380bd76: J.4 list and J.8 rulings), and J.9, which settled the fourth revision's asks (calm panel, caption buttons, fit-check line); applied in parts I.1, I.7 and I.8 | SETTLED by UI_RULES J.9 (rulings 3, 4, 6, 7, 11: the calm panel, strip row 1, the value-change captions, the caption buttons, the eye and the stage; the LA pair 20 of 22). Still OWED, on the headset only: the nearer forms (b) and (c) (DC-UI-17) |
| sound-designer (SOUND_LIST) | RECEIVED three times (SOUND_LIST H.5, SQ-01 to SQ-19; then SQ-21 to SQ-25; then the revision e99b692, B.3 and H.5, against the third revision of this file), ruled in parts I.3, I.7 and I.8 (the quiet of S3-05 re-held after a calm view; page 4 of S3-91 hints after the fall; time stopped in the still form of S1-07; SQ-05 closed with a default) | OWED: B.3 rows for the fourth revision only (the three pages of S4-06, S3-01 on the demo and `demo5`, the two pages of S2-90 and S3-90, the micrometre page between the third and fourth press) |
| cell-lookdev-artist (ART_BIBLE) | RECEIVED three times (register X-01 to X-14 and four questions; then X-15 to X-22, the true-depth wall window, the 7-11 m stage; then 7f902e3, A.4 with the per-step table, the cell and window blocks and X-23), ruled in parts I.4, I.7 and I.8 | OWED (part I.8 list B; the window block for S2-05 / S2-06 is now taken): the design eye 1.20 m above the wall (not 1.6-1.85 m) and the 4.2-6.1 m wall-work stage; the lifted block of S2-04; form (c) for Scene 3; the yellow dots of S2-01 as gatherings of at least about 4 cm; the scan-plate copy of the net on routes without S3-04; the two mechanism pages of S2-03; the S4-06 legend without the scar on page 1; the PAUSED and "not measured yet" drawings of the monitor; L-6 at 15.2 pixels per degree |
| biomedical-content-expert (FACTS, GLOSSARY, SCRIPT) | RECEIVED: FACTS and the science review (second revision, part I.6); SCRIPT first draft (third revision, I.7); SCRIPT second pass 1738f97 and its QA re-check (fourth revision, I.8) | OWED (part I.8 list C): the SCRIPT changes this revision asks for; a read of the reworded intents (S1-07, S2-03, S2-04, S3-02, S3-03, S3-06, S4-04 to S4-07, S5-02); the new S5-03 (F-130); S2-01 (the three layers on the map); G-08, G-10; what a released stent hold keeps (S4-05); F-164's "gauge tag" read as the strip note; FN-33 coverage note (P3b without minutes, I.6 item 1) |
| qa-verifier | RECEIVED: the QA re-check of SCRIPT (66681ca), which also read SCENES at 5528227 (m-9, routes) | OWED: that every completion condition is machine-checkable (changed in the first revision: S0-01, S2-05, S2-06, S2-07, S3-05, S4-06; in the second: S3-06, S4-06, S4-07; in the third: S0-03, S2-03, S3-05; in the fourth: S2-90, S3-90, S4-06, S3-05 on the demo); the arithmetic of H.1 and B.4; that no step id moved; `c9_terms.py` rebuilt from this revision's routes (S3-01 now on the demo, `demo5`, S4-03 without the tube) |
| Human reviewers (teacher, physician) | OWED (Q-31) | The provisional terms; the short interface words of G-27; sensitivity of G-07; the 6-minute jury demo (owner, G-14) |

## I. Rulings on the other drafts (revision of 2026-12-03)

### I.1 UI_RULES part J.4, row by row

"Accepted" = this document now says what the UI rule says.

| J.4 row (first-draft line) | Ruling | Where |
|---|---|---|
| Dial: whole face, press only (49; G-03) | Accepted | Input vocabulary; G-03 |
| Hold: ray free, 0.3 s grace, at most 5 s (50) | Accepted; each hold row now says what a release keeps | Input vocabulary; S1-07, S4-03, S4-04, S4-05 |
| Scan cone numbers (51) | Accepted | Input vocabulary |
| Nothing to read or press on the near console (54-55; 353; 601) | Accepted; "console" and "cockpit screen" replaced by the zones, the two slots and the figure page | "Where things are"; every scene's Layout line |
| Hint timers after a reading allowance; third hint (61-62; G-12) | Accepted, with a finding on the slack (LD-09) | Rule 2; H.3 |
| Skip: two presses. The menu is the confirmation (63-65; 603) | Accepted | Rule 3; F.1 |
| Calm view resumes in place (66-67) | Accepted, with one exception (UI-22, since settled as asked) | Rule 4; G-23 |
| Captions: 2 lines and a hint line (68-69) | Accepted | Rule 5; column guide of part C |
| Label strip: one note at a time (80-81) | Accepted; the order of notes is set here | Rule 9; I.4 |
| Fit check by a three-digit number (275) | Accepted | S0-01 |
| The writing hand decides the dial slot (276) | Accepted | S0-02 |
| The glass fades to opaque; no shutters (277; 323; 403) | Accepted | Rule 4; S0-03, C1-01, C2-01, S3-91, B.1, F.4 |
| Ray targets at 1.0 m or more (278; 425) | Accepted | S0-04, Scene 4 place, S4-04 |
| The real-speed moment restricted (303; G-02) | Accepted | S1-01; G-02 |
| The log code (449) | Ruled differently from the default UI_RULES took: digits yes, copying by the student no | E.2; S5-04; G-06 |
| "No timer on screen" against the state line (461-462; 608-609) | Accepted: digits only, no minutes | F.1 |
| Teacher long press in every scene (574) | Accepted | E.2; F.1 |
| Routes are presets, not menu items (604-605) | Accepted, and extended to "new student" (UI-51, since settled as asked) | F.1; F.2; B.4 |
| All four face buttons for the calm view (606; G-04) | Accepted | Input vocabulary; S0-03 |
| "Menu, Scene 4" is three presses (621) | Accepted | F.2 |
| Calm-view uses are only logged (646-647) | Accepted | F.4; E.2 |
| The time marks can only be lowered (166-168; G-19) | Accepted; the behaviour at 28 minutes is UI-27 as since settled | B.1; pace keeper; G-19, G-24 |
| The artery-picture screen and the model (G-13) | Accepted as UI_RULES accepted it | Scene 4 place |

### I.2 The three questions UI_RULES J.7 addresses to this document

- Item 8 (preset names): the table in F.2. The offline cache must serve the page whatever the query (quest-render-engineer).
- Item 9 (does "resume in place" hold for every step type?): yes for every step STATE - read steps, dial steps, scans,
  holds (ended as a release, with the progress the row names). Not for an authored animation that was cut in the
  middle: it plays again from its start, the tear from its cue (rule 4, UI-22). No step restarts.
- Item 10 (the log code): E.2.

### I.3 SOUND_LIST: the open questions and requests addressed here

| Question | Ruling | Consequence for the sound list |
|---|---|---|
| SQ-01 heartbeat in the lobby from S0-04, although "nothing moves in Scene 0" | YES, from page 1 of S0-04, when the patient card and the patient monitor appear (on routes without S0-04: from S0-06). The sentence in Scene 0 now reads "nothing moves in the world; the monitor needle is the only moving thing". Reason: the student meets the beat at life size and real time, which makes the later two-clocks statement easy | The sound is anchored on the monitor, not on the heart model: the model is a still model and does not beat. S0-01 to S0-03 stay silent, so the calm view is rehearsed before any heartbeat |
| SQ-04 heartbeat during time-lapse and replay | AGREED: silent while the age dial of Scene 2 runs; on, at real speed, during the replay of Scene 3 | No gauge tags in words: instruments carry no text (UI-43). The time field of the label strip names the mode; the monitor needle is still during a run and beats during the replay |
| SQ-12 settings "sound: normal / quiet / off" and "heartbeat: sound / gauge only" | YES to both, in the student's menu (no reason asked, nothing logged) and as presets `sound`, `beat` (F.2). "Gauge only" is called "monitor only" | "New student" returns them to the presets |
| SQ-16 the 4 s of quiet in S3-05 | KEPT: the quiet is the observation. "Next" is dimmed until it has passed; the hint timers wait. Since the third revision the step takes S1's replay stage: 2 s press, a 12 s red stage (the flow bar falls in its last 4 s), 4 s of quiet, so "next" is live after 18 s; target 35 s (the first draft's "30 s with an 8 s fall and quiet" is superseded) | 3 s in the demo, as proposed |
| SQ-18 a line "Listen: the rush comes after the double beat" on the real-speed caption of S1-01 | NO. A 3 s event cannot carry a second sentence; one idea per caption (RU-15); "listen" fails with the sound off and in a room of open-ear headsets; FACTS has since approved the line "Listen: in this artery the rush comes after the double beat, while the heart relaxes" (F-162), so this is a ruling on design, not a doubt about the fact | The statement lives in the flow bar of the monitor (it swells after each beat during the real-speed seconds) and in the teacher guide |
| SQ-19 heartbeat gauge and flow gauge: one instrument or two? | ONE instrument, the patient monitor (`Cockpit_Monitor`), with two readings: a beating needle and a flow bar. `Cockpit_HeartGauge` and `Cockpit_FlowGauge` are its two parts. The channel bar of the Scene 2 map and the pressure gauge of Scene 4 are different things | Its fixed place is zone M (UI-44), G-21 |
| H.5: the same press cue for both choices of S3-01 | AGREED | S3-01 |
| H.5: the notes of A.3 | The two-clocks sentence is the slow-motion caption of S1-01 (and, since the third revision, the monitor note of the label strip: rule 9). The "sounds are made by the computer" line is on the simplification pages of S5-04 (FN-50). Gauge tags in words: none. The teacher-guide paragraph: teacher guide | - |
| Fact needs FN-A1 to FN-A4 | Numbered FN-47 to FN-50 (H.4); FACTS rows F-162 to F-166 | - |
| Not asked, but changed by this revision | In every calm state the heartbeat is silent and the needle still (rule 4, G-28): proposed, for the sound-designer and xr-interaction-engineer to confirm. Leaving the calm view resumes in place (the cue text "back at the start of this step" no longer holds). "Back to menu" opens at once. Skip is two presses. A wrong fit-check card gets the neutral press cue. Hint 3 needs no sound | SOUND_LIST B.3, B.11, C.9 |

### I.4 ART_BIBLE: the label register and the four questions

Where each exaggeration of the register is stated. One note at a time on the strip (rule 9); nothing is stated in
words on an instrument. Every row of the art bible's register, X-01 to X-23, has its place and step below (X-19 is
not used).

| # | What | Stated where | Step |
|---|---|---|---|
| X-01 | The light is ours | Standing strip note of Scene 1 (lowest rank); simplification pages | from the last mark of S0-06; S5-04 |
| X-02 | Thinned cell density | Strip field "thinning", Scenes 1-3; undone by hand in S1-07 | S1-07 |
| X-03 | Slowed, time-lapse, replay | Strip field "time", Scenes 1-4; the two-clocks caption | S1-01, S2-03, S3-03 to S3-05 |
| X-04 | Red tint of red cells (fallback palette only) | On the name panel of S1-02 and on the simplification pages; a strip note only when no other note is in force | S1-02 |
| X-05 | Platelet excess measured in tubes | Strip note during the test | S1-06 |
| X-06 | Stain colours, the flattened cell on the slide card | Strip note while the slide card is shown | S1-05 |
| X-07 | Fat particles enlarged and coloured | Strip note while they are in view | S2-03 to S2-05 |
| X-08 | Fibrin threads thicker than true | Strip note while they are in view | S3-04, S3-05 |
| X-09 | Wall cut open, layers tinted | One callout on the wall window ("cut open; colours added"); the layers, the bulge and the channel are on the map only, whose frame carries its magnification (X-10) | S2-01, S2-04 |
| X-10 | Another magnification | Digits on the frame of the map and the caption of S2-01; in Scene 4 the strip field and the standing note | S2-01; Scene 4 |
| X-11 | Heart-muscle states as a diagram | A drawn legend of the hatching, single words | S3-06, S4-06 |
| X-12 | Sizes the artist had to estimate | One line on the simplification pages | S5-04 |
| X-13 | Left out on purpose | Teacher guide (Q-12 and F.4 already send the glycocalyx line there); one summary line on the simplification pages | S5-04 |
| X-14 | Contracted clot without a duration | Strip note "later (time not known)" (`S3-08.note.1`; the first draft's wording is withdrawn); no number | S3-08 |
| X-15 | Rolling monocyte; borrowed speed | The two lines "Seen in mice; never filmed in a human coronary artery" and "Rolling speed taken from small veins of animals", in the caption while the cell rolls (two notes cannot share the strip) | S2-04 |
| X-16 | Colour change of the particles in the wall | Strip note while the changed colour is in view | S2-03, S2-04 |
| X-17 | Close-up clock of the white cell | Strip time field by state (FACTS F-153 as amended): the value "real speed" while it rolls (with the note of X-15); "shortened" with the note "in the body: several days, weeks" from the stop on | S2-04 |
| X-18 | Catching protein drawn as a thread | Strip note "drawn enlarged, as a line" while it is in view; drawn, if at all, only on the scan-plate copy of S3-03 (nearer form (a); I.8) | S3-03 |
| X-19 | Cut-away depth shortened | Not used: the wall window is at true depth | - |
| X-20 | Stills of Scene 0 that show cells | Magnification line of each mark (the BIG line of the caption) and the thinning value where cells are drawn separately | S0-06 |
| X-21 | One white cell steered past the window; captures scheduled | The after-find panel of S1-04; the strip time field "waiting between platelets cut out" in S3-03; a simplification page | S1-04, S3-03, S5-04 |
| X-22 | The tear has no time claim | Strip time field "model animation" and the note "how fast a real cap tears is not known" during the tear | S3-03 |
| X-23 (lifted; art bible 7f902e3) | A piece of wall lifted out of its place and brought nearer, at the same magnification and true depth (the cell block and the window block of A.4 (b)) | One callout on the block and, while it is in view, a strip note of class (b) (rule 9); working text "Lifted out of the wall and brought nearer; true size" - SCRIPT writes the string and FACTS needs a simplification entry; it also goes on a simplification page (S5-04) | S2-04 (cell block), S2-05 and S2-06 (window block) |

The art bible's policy "the matching line is on the label strip while the object is in view" (B.5) cannot hold when two
are in view; rule 9 gives the order, and FN-51 asks FACTS for the approved list.

Its four questions to lesson-designer and xr-interaction-engineer (part J of the art bible), from the teaching side:

1. The raised sill and a label strip along it: the label strip is a zone on the shell 1.25 m away, not a part of the
   sill, which is too near to be read (UI-42). The engraved rule on the console edge may stay as a texture without
   any text the student must read.
2. The scale rod and the console rule as label hooks: the rod is kept as a still object without text (S0-06, last
   mark); the strip's scale-bar field draws the same rod beside its value, so the picture links them. No plate on the
   rod: it would be a second place for the same number.
3. Shutters as the calm view: no. The glass fades to opaque (UI-13); nothing sweeps across the view. Shutters are no
   longer part of the design in this document.
4. The Scene 0 anchor through the fade: yes, with one change: the app does not know where the student looks, so the
   anchor is a ringed dot at a fixed place in the still picture, which returns in the same direction as the hanging
   red cell (S0-06).

Also taken from the art bible: the slide card for stain mode (S1-05, now a figure page with one reduction factor and a
foot); the white-cell count is not raised for the search (S1-04); the wall window at true depth (Scene 2 Place).

### I.5 What changed in the first revision, by step id (history; the numbers after the second revision are in H.1 and I.6)

- Conventions: input vocabulary rewritten; "Where things are" new; rules 2, 3, 4, 5, 6, 7, 8, 9 changed; rules 12
  (emergency number) and 13 (no remote control) new; the wrap-up added to the pace keeper.
- Scene 0: S0-01 (number match), S0-02 (control slot), S0-03 (glass, thumb button), S0-04 (two pages; monitor and
  heartbeat start; 30 to 35 s), S0-05 (picture cards; "guess"), S0-06 (marks as pictures, ringed dot, scale rod, lock).
- Scene 1: S1-01 (real speed restricted; two-clocks caption), S1-02, S1-04 (the arrow is hint 1), S1-05 (slide card),
  S1-06 (picture cards), S1-07 (hold button). Unchanged: S1-03, S1-08, S1-09.
- Pauses: C1-01, C2-01 (glass, silent heartbeat, the calm toggle does nothing).
- Scene 2: S2-01 (callout), S2-02 (picture cards; 15 to 20 s), S2-03 (flow-hidden line), S2-04 (70 to 65 s), S2-05
  (reveal as a figure page; ring of age 15; completion needs "next"), S2-06 (two pages; 20 to 25 s), S2-07 (cards in
  the panel; 70 to 65 s), S2-09 (figure page). Unchanged: S2-08, S2-90.
- Scene 3: S3-01 (same cue for both buttons), S3-02 (picture cards), S3-03 (calm view: replay from the cue; diagram
  button), S3-05 (monitor; the quiet kept; completion needs "next"), S3-06 (three parts; 45 to 50 s; the number
  string), S3-91 (third way in). Unchanged: S3-04, S3-07, S3-08, S3-90.
- Scene 4: S4-01, S4-02 (picture cards), S4-03 (three stretches), S4-04 (hold defined; 40 to 35 s), S4-05 (35 to
  30 s), S4-06 (figure page; completion needs "next"), S4-07, S4-09. Unchanged: S4-08.
- Scene 5: S5-04 (pages; the code is not copied). Unchanged: S5-01, S5-02, S5-03.
- Parts: B.1 (hard stops), B.2 (short route 9 min 30 s; hand-over), B.4 (demo by link; re-added), D (worst cases),
  E.2 (log code), F.1 to F.4, G (G-01 to G-04, G-11, G-12 closed; G-06, G-13 ruled; G-21 to G-28 new), H.1, H.3, H.4
  (FN-47 to FN-51), H.5 and part I new.
- Step ids: none added, none retired, none renumbered.

### I.6 Second revision: FACTS and GLOSSARY at cdcbf98, science review at c1c214a

The biomedical-content-expert has the veto on scientific wording; every point below was applied. Where a point cost the
teaching design something, the science was kept and the step was redesigned; those places are marked "redesigned".

| Source | Point | What this document now says | Steps and parts |
|---|---|---|---|
| FACTS Ruling P, GLOSSARY G-007 | A platelet is not called a cell | Rule 14a. "What sticks to the crack first?"; the three cards are written out; the hold button is "real blood", not "all cells"; the log counts "kinds identified" | S3-02, S3-03, S1-06, S1-07, S5-04; LO2; B.2; D; E.1 Q4; E.2 |
| F-070, F-071 | Fat particles are carried through the cells of an unbroken lining that works less well; no wound | Two caption pages; "slip under" and "healthy" are gone | S2-01, S2-03 (+5 s) |
| F-074; review SH-04 | "More fat keeps arriving than they can carry away", never "too full to move" | Redesigned: the swallows no longer slow down; instead more droplets have arrived after each swallow, so the student feels a job that cannot be finished. "Leave the wall" is kept: the cell stays | S2-04, D.3 |
| F-113, F-167, F-168 | "The classic heart attack"; once, "a heart attack can also happen without such a clot" | A new explain page opens S3-06, the one step of Scene 3 that every route reaches; the sentence also stands on the simplification pages | S3-05, S3-06, S3-07, S5-04; Q6; FN-52 |
| F-114 | "In animal experiments ... roughly the first 20 minutes ... so the call comes first"; never a deadline | Redesigned: the number left the prediction P3b (its three answers are now "all at once / not at once, then for hours / only after a day", on picture cards) and stands only in the first clock caption, with "in animal experiments"; the third caption is the sentence about the call and leads into the call question. NOTE for the expert: the FACTS coverage note for FN-33 words the P3b answer with the number; this document keeps the number out of every answer because F-114 itself forbids the figure without the call sentence beside it | S3-06 (+20 s, completion condition changed); LO4; Q4 |
| F-135 | "Pain or pressure", not "crushing pain"; missing chest pain is not a women's exception | Case lines reworded; the sentence on missing chest pain is on an optional page of S5-02 and in the teacher guide | S3-06, S5-02, Q5 |
| F-138, G-154 | The call button reads the number from the one string | "Call the ambulance: `EMERGENCY_NUMBER`"; no minutes in the "wait" line: only "the sooner the artery is reopened, the more muscle is saved" | S3-06, S5-02 |
| F-122, F-160 | Wrist access "usually" | Rule 14e | S4-02, station C |
| GLOSSARY G-102, G-097 | «титэм судасны зураг», not "X-ray"; guide wire is a ninth core-route term | "Artery-picture screen" throughout; term count in H.4 | Scene 4 place, S4-01, S4-03, S4-06, D.5, G-13, H.4 |
| F-128 | "Is not rebuilt", not "does not grow back" | Reworded; dead muscle and scar are two legend entries, the scar "later" (review AB-18) | S4-06 |
| F-123 | "The stent opens this one place; the disease remains - medicines and care from now on" | A second page in S4-07; the takeaway of S4-08 | S4-07 (+10 s, completion condition changed), S4-08 |
| F-137 | No "do not drive there yourself"; default line "Do not wait to see if it passes. Call the ambulance at once." | The feedback line of S5-02 | S5-02 (+5 s) |
| F-027; review AB-08 | No region of the heart is marked as fed by the lesson's artery | S0-04 names the artery and what coronary arteries do; the muscle diagram is a piece of heart wall, not an area on a heart outline; FN-04 keeps the region as an OPEN need that no step uses | S0-04, S3-06, S4-06, FN-04 |
| F-045, F-162 | Not "fills": "in this artery the rush comes after the double beat, while the heart relaxes" | FN-07 reworded | Scene 1 intro, H.4 |
| F-162 to F-166 | Rows for the sound needs | FN-47 to FN-50 cite them; one steady heartbeat and the sound sentence are on the simplification pages | H.4, S3-05, S5-04 |
| F-167 to F-174 | Teacher-guide material only | Rule 14d; a teacher-guide list in F.4 | conventions, F.4 |
| Expert rulings on G-07, G-09, G-16, FN-10 | Approved with conditions | G rows closed; fixed illustration label and the preset `scar`; the pressure number only on the stent step; "later (time not known)" | S4-04, S4-05, S4-06, S3-08, F.2, G |
| Review SH-01, FM-02 | The thinned view is approved only with a FIXED true-density step | S1-07 is tier SHORT, on every route and render tier, with the two sentences (share of red cells; why blood is red). To keep the station round, S4-03 became MAIN and left the short route | S1-07 (+10 s), S4-03, B.2, B.4, H |
| Review FM-03 | Scene 4 is never "real time" | Strip: "steps shortened"; the real inflation time is named once | Scene 4 label strip, S4-04 |
| Review FM-01 | "Close-up at about real speed" only while the cell rolls | The time field follows the state; the two mouse labels are the caption while the cell rolls | Scene 2 label strip, S2-04 (+5 s) |
| Review C-09, FM-09, FM-11 | "Waiting between platelets cut out"; the tear has no speed claim | Three clocks, one at a time; "model animation", not "replay", in student text | Scene 3 label strip, S3-01, S3-03 |
| Review C-01, AB-02 | The thinning number is computed at run time | No step quotes N; FN-08 rewritten | Scene 1 label strip, S1-07, FN-08 |
| Review C-10 | "In this story the treatment works completely. In real life it does not always." | The closing page of S4-06 (every route) and a line of the simplification pages | S4-06 (+5 s, completion condition changed), S5-04 |
| Review FM-08, C-16, AB-05 | The cap is never shown or said to thin; the core is yellow, never brown | "A cap", then "a thin cap" by measurement; Scene 2 wording note | S2-05, S2-06, S2-07 |
| Review 5.2: register rows X-15 to X-21 and the legend of X-11 | New labels | X-15: the caption while the cell rolls (S2-04). X-16 ("colour change is a symbol for chemical change"): strip note while the changed colour is in view (S2-03, S2-04). X-17: the time field of S2-04. X-18: strip note in S3-03. X-19: only if the art bible shortens the depth of the cut. X-20: the label strip is shown from S0-06, so the stills that show cells carry magnification and thinning. X-21: the after-find line of S1-04 and the time field of S3-03. X-11: the legend words (gets blood; gets no oxygen - can still recover; dead muscle; scar, later) are written on the figure page of S4-06; in the read-out slot of S3-06 the legend is drawn and the captions carry the words, because instruments beyond yaw 21 carry no text (UI-43) | S0-06, S1-04, S2-03, S2-04, S3-03, S3-06, S4-06 |
| Review FM-07, FM-10, C-02, C-05, SH-02, SH-05 | Smaller points | Flow bar "not measured yet" between balloon and contrast; the white-cell ratio line; no monocyte label on the scanned cell; the deposit drawn just beyond a branch; bars inside 12 m | Scene 4 layout, S1-04, S1-05, S2-09, S1-06 |

What changed, by step id (second revision). Wording only: S0-04, S1-04, S1-05, S1-06, S2-01, S2-05, S2-06, S2-07,
S2-09, S3-01, S3-02, S3-05, S3-07, S3-08, S4-01, S4-02, S4-04, S4-05, S4-08, S5-04. Wording and seconds: S2-03 (25 to
30), S2-04 (65 to 70; mechanic redesigned), S3-03 (35 to 40), S5-02 (25 to 30). Wording, seconds and completion
condition: S3-06 (50 to 70), S4-06 (30 to 35), S4-07 (25 to 35). Tier: S1-07 (DEEPEN to SHORT; 25 to 35), S4-03 (SHORT to
MAIN). Unchanged: S0-01, S0-02, S0-03, S0-05, S0-06, S1-01, S1-02, S1-03, S1-08, S1-09, C1-01, S2-02, S2-08, S2-90,
S3-04, S3-90, S3-91, C2-01, S4-09, S5-01, S5-03. New fact needs: FN-52, FN-53. No step id was added, retired or
renumbered.

Not reconciled, for the main session and the expert:
1. P3b: this document keeps the number of minutes out of the answer cards (above). If the expert wants the number in
   the answer, the answer needs "in animal experiments" and more room than any answer layout of UI_RULES gives.
2. The total is 25 min 5 s, not 24:00, and Scene 3 has 10 s of slack (H.1, H.3). (Superseded: 25 min 15 s in the third
   revision, 25 min 20 s in the fourth; any "24:00" or "25:05" left in another document is stale.)
3. The short route has 40 s of slack per round and no longer lets the student steer the wire (H.3). (Superseded: 30 s
   since the fourth revision.)
4. The review file `docs/reviews/lesson-2026-12-03-UI_RULES.md` still says "21 of 43 steps" (LD-09); after this
   revision it is 17 of 43. That file was not edited in this revision.
5. Rule 9 of this document allows ONE strip note at a time; the science review asks for two labels while the white
   cell rolls. They are the caption of that moment instead (S2-04).
(Points 1 and 3 were answered after this list was written: SCRIPT confirmed P3b without minutes; point 2 and point 3
are restated with the third revision's numbers in H.1 and H.3.)

### I.7 Third revision: SCRIPT, the revised UI_RULES, S1, ART_BIBLE and SOUND_LIST

Nothing here is verified on a headset or with a student. Every second below is arithmetic on SCRIPT's strings at the
15 characters per second this document assumes, plus 1.5 s per press and the authored lengths of S1.

A. SCRIPT (8f6eb28; the biomedical-content-expert has the veto on wording)

| SCRIPT point | Ruling here | Where |
|---|---|---|
| 1 S3-06 "many people wait, because the pain is unclear" has no fact row | ADOPTED SCRIPT's line "one may feel like waiting: the pain is sometimes mild" (F-135); no new fact need | S3-06 |
| 2 P5 has no answer key | REDESIGNED: S5-03 asks "Which of these can a person NOT change?" with three cards (smoking, much salt, heredity); key in F-130; a question with a key, not a prediction; P5 retired. SCRIPT needs a new `S5-03.pan.1`, three cards and a feedback line; its four old cards are not used | S5-03, E.1, E.2, D, FN-24, FN-43 |
| 3 S2-90 says forty years | "37 years later" | S2-90, B.2 |
| 4 The "LDL" extension label | DROPPED (SCRIPT R-2; GLOSSARY G-066) | S2-03, H.4 |
| 5 S4-06 adds the term contrast agent (G-168) | AVOIDED: S4-06 describes it ("a liquid that shows up on the picture"); the button reads "show the flow"; the word stays in the teacher guide. Reason: Scene 4 already brings four new terms on the core route (wire, balloon, stent, scar), and a description needs no explaining line. SCRIPT `S4-06.cap.0` and `S4-06.btn.1` need rewording; if the expert keeps the term, it is the tenth core-route term and the target holds (the page is counted) | S4-06, H.4 |
| 6 Eight first-use pages before tasks (about 40-60 s) | COUNTED step by step (table below): S2-03 needed 10 s more; S0-06 and S4-01 to S4-06 already fit their targets with the SCRIPT strings | H.1 |
| 7 The second fork of S4-03 | ALIGNED with SCRIPT: fork 1 is the left or the right coronary opening (wrong turn: the right coronary artery); fork 2 is the split of the left coronary artery into its front branch and its circumflex branch (wrong turn: the circumflex branch, F-160). No diagonal branch is named or used | S4-03 |
| 8 The three shell strings in sentence case | Rule 5 | conventions |
| 9 Steps SCRIPT could not script (its section 23) | 1 LDL: dropped. 2 S3-06 line: adopted. 3 P5: redesigned. 4 S3-08 off: as written. 5 S4-05 pressure as a multiple: as written. 6 FN-41 second half: not said. 7 no region of the heart: as written (F-176). 8 no "listen" line: as written (I.3). 9 37 years: adopted. 10 forks: aligned. 11 fit-check letters: UI owner. 12 teacher-guide sentences: not student text | - |
| WRAP.note.1 ("last part" on the strip) | NOT USED: UI-27 has no standing label (G-24 settled) | pace keeper |

Table of checks (SCRIPT characters of the main reading path; seconds at 15 per second; presses at 1.5 s; authored
lengths from S1):

| Step | Characters | Reading | Presses and authored time | Sum | Target |
|---|---|---|---|---|---|
| S0-06 (with the micrometre page) | 424 | 28 | 4 dial presses with fades (at least 8 s) + 3 page turns | 41 | 45 |
| S2-03 (first-use page, mechanism page) | 333 | 22 | run 6.0 s + 6 presses | 37 | 40 |
| S2-04 | 337 | 22 | rolling about 7.5 s + entry 3 s + four swallows 11.4 s + 6 presses | 53 | 70 |
| S2-05 | 240 | 16 | two runs 12 s + 4 presses | 34 | 45 |
| S2-06 | 209 | 14 | last run 4.2 s + 4 presses | 24 | 25 |
| S3-01 | 120 | 8 | 1 press | 10 (the UI hint table reads 11 s for a full page) | 20 |
| S3-02 | 77 | 5 | 1 press | 7 | 15 |
| S3-03 | 292 | 19.5 | cue 2 s + tear about 3 s + capture about 5 s + 1.3 s + scan + 2 presses | 37 | 40 |
| S3-04 | 187 | 12.5 | stretch 5.9 s + 2 presses | 22 | 30 |
| S3-05 | 226 (36 read during the stage) | 13 | press + red stage 12 s + quiet 4 s + 2 page turns | 33 | 35 |
| S3-06 | 790 | 53 | 7 presses | 63 | 70 |
| S4-01 (first-use page) | 173 | 11.5 | 2 presses + aim | 16 | 25 |
| S4-03 (first-use page) | 168 | 11 | 3 holds of at most 5 s + 2 branch choices + 1 press | 36 | 60 |
| S4-04 (first-use page) | 328 | 22 | hold 2 s to the band + 3 s in it + 3 presses | 31.5 | 35 |
| S4-05 (first-use page) | 224 | 15 | hold at most 4 s + 2 presses | 22 | 30 |
| S4-06 (first-use page) | 292 + 77 note | 24.5 | flow return 3 s + 3 presses | 32 | 35 |
| S5-02 | 347 | 23 | 2 presses | 26 | 30 |

B. S1 (de8c67a): the step timings are settled with its lengths. Age dial: 6.0 s for each ten-year run, 4.2 s for the
last run of seven years, one label "1 second = 20 months" (Scene 2 label strip; S2-03, S2-05, S2-06). Replay at ONE
factor (47): 1.3 s + 2.6 s in S3-03, 5.9 s in S3-04, 12.0 s in S3-05 (O-09: the default, a 12 s red stage, is taken; the
first caption is read while it plays; "next" is live after about 18 s; S3-05 is 35 s). On routes without S3-04 its 5.9 s
stretch plays at the end of S3-03, behind the feedback page, so that S3-05 starts from the pale mass. S4-04 holds 3 s in
the band; the flow returns over 3 s in S4-06. The still form of S1-07 carries a foot with its own magnification (S1 O-11
answered by UI-31).

C. ART_BIBLE (8e2c0c6)

- X-14 corrected ("later (time not known)"); X-15 to X-22 each have a step (I.4); X-19 is not used.
- S2-01: the three layers are shown on the MAP; the wall window shows the lining and the top of the inner layer only.
  S2-05: the outward bulge and the channel are on the MAP; the window shows the cap at true thickness and the top of the
  core. The Scene 2 Place line says so.
- The slide card of S1-05 is a figure page (one reduction factor, a foot), as UI_RULES ruled; it no longer has to fit
  the read-out slot.
- The monitor's two drawings, PAUSED and "not measured yet", are conventions ("Where things are").
- The stage distance. The wall-work layout of UI-17 brings the worked wall to 4.2-6.1 m in every Scene 2-3 task step.
  Which of those steps NEED the wall that near to be teachable, and which would still teach at the standard 7-11 m:
  (The pixel figures of this table assume 18.3 pixels per degree and are superseded by the table in part I.8, which
  uses the measured 15.2 and names the nearer form for every step; its "NO" for S2-05 is superseded too: the cap over
  the core needs the window block, I.8 B.)

| Step | What must be seen in the world | Needs 4.2-6.1 m or nearer? | Nearer form used |
|---|---|---|---|
| S2-01 | the window opens; a few yellow dots under the lining | YES for the dots (they are the observation "it starts in teenagers"); the three layers are on the map | wall target zone |
| S2-03 | the yellow streak growing during the run | NO: the streak is large and teaches at 7-11 m. The mechanism (particles through the cells) cannot be seen at any distance | form (a): the mechanism figure page |
| S2-04 | a white cell rolling, stopping, squeezing in; then four swallows | YES for rolling, stop and entry (a white cell is about 35-40 px at 5 m, 20-25 px at 8-11 m). The swallows need NEARER than 4.2 m | form (b): the lifted block, front about 3 m |
| S2-05 | the deposit larger, a cap over the top of the core | NO: the cap is 1.1 m thick at true scale and reads at 7-11 m; the bulge is on the map | - |
| S2-06 | the last run | NO: the narrowing is on the map | - |
| S3-03 | the cap cracks; small bodies arrive and stay at the crack | YES: at 8 m a platelet is 9 px; at 5 m 14 px; on the slope of form (c) at 3-4 m about 20 px. The shape change is read on the scan plate | form (c) preferred, wall target zone as fallback; form (a) for the shape |
| S3-04 | a pale mass grows; threads | NEAR for the mass (YES at 4.2-6.1 m, NO need nearer); the threads are hairlines at every distance | form (a): the scan plate copy with a foot |
| S3-05 | red cells caught; the clot turns red | YES: a red cell is 33 px at 5 m, 20 px at 8 m; the closing channel is on the map | wall target zone or form (c) |

D. SOUND_LIST (1460b3e) and the facts owner's rulings

| Question | Ruling | Where |
|---|---|---|
| SQ-24 the monitor after the blockage in calm states | ADOPTED: the monitor is drawn PAUSED (pause mark, frozen dimmed readings, never a flat line), and every calm panel from S3-05 to the end of S4-06, C2-01 included, adds `CALM.pan.3` "The monitor is paused. Dorj's heart goes on beating." - always, not only if the pilot shows a misreading (UI-24 allows it; one line costs little and protects the student most at risk) | rule 4, C2-01, S3-05 |
| SQ-23 the words "Heartbeat: real speed" | BOTH places kept: the S1-01 slow-motion caption and the log page (`LOG.simp.10`), as the facts owner ruled, AND the reserved monitor note of the label strip (UI-52), which is not a tag on the instrument and so meets "no words on the monitor". The note is a standing note that takes turns; its wording is `[TERM: heartbeat: real speed]` from GLOSSARY. If the expert or the label load (SCRIPT T-15) argues against the strip, the strip note goes and the other two stay | rule 9; Scene 1 strip |
| SQ-21 S3-91 and the open menu | The open menu (and the teacher page and the system panels) ARE calm states: heartbeat silent, monitor PAUSED (UI_RULES part B). S3-91 is NOT: its glass is closed but its pages are steps; the heartbeat goes on at the reading-duck level, the monitor stays LIVE, and on page 4 its flow bar falls while the needle beats on, with the line "Dorj's heart goes on beating." This differs from the sound designer's default (silent, PAUSED, heartbeat back at S3-06). Reason: a paused monitor beside "the blood has stopped" is the SQ-24 misreading, in the version chosen by the student most likely to be hurt by it | S3-91, rule 4 |
| SQ-25 S1-01 after the 3 s of streaks, if the student waits | AGREED with the default: the monitor stays LIVE; heartbeat and far layer keep their rhythm 6 dB lower; the flow bar goes on swelling after each beat; the small screen holds its still picture. Reason: the monitor is always at real speed (the two-clocks idea); only the world is stilled | S1-01 |
| S2-07 heartbeat during the 5 s redraw | CONFIRMED: it stays on; the redraw is a diagram inside a panel and the window's time mode does not change | Scene 2 Layout |
| Second heart sound at 320 ms | Noted (FN-47): a sound-design value inside F-162 as amended; no student text depends on it | H.4 |

E. UI_RULES as revised (380bd76; J.4 and J.8): the five conflict marks are removed and G-21 to G-25 closed (rule
texts in conventions, B.1, F.1, G). Applied from its list: the thumb buttons only enter a calm state, the way out is an
aimed press (vocabulary, S0-03, C1-01, F.1, F.2); rule 2 (per-page ladder); rule 4 (1.0 s still first frame; the calm
states; PAUSED); rules 5 and 9 (budgets of C.2a; two-row strip; the monitor note); the wall-work layout (Places and
Layouts of Scenes 2 and 3; the table above); S1-07 and S1-05 as figure pages with a foot; "go on" in S0-01; S0-02 keeps
15 s with two lines, S3-01 goes to 20 s; bar widths and one-word names (F.1); the budgets wherever this document quoted
the old ones; S3-91 "glass closed".

Strings SCRIPT needs to change after this revision (for the expert): `S0-03.pan.2` ("Press continue to go back", the
way out is aimed); `S5-03.*` (new question, three cards, a feedback line); `S4-06.cap.0`, `S4-06.btn.1` (no term);
`S3-91.pan.4` (adds "Dorj's heart goes on beating", or reuses `S3-05.cap.4`); `S2-01.fbr.1` (said while the MAP is
outlined); `S2-03.cap.2`, `.cap.3` (now the lines of the mechanism figure page); `CALM.pan.3` (in every calm panel from
S3-05 to S4-06); the menu and bar names (one word each); `WRAP.note.1` (not used).

What changed, by step id (third revision). Wording and layout only: S0-01, S0-03 (completion condition:
`calm_entered && select(UI_Calm_Continue)`), S0-06, S1-01, S1-05, S1-07, C1-01, S2-01, S2-04, S2-05, S2-06, S2-07, S2-90,
S3-03, S3-06, S3-91, C2-01, S4-03, S4-06. Wording and seconds: S2-03 (30 to 40; completion condition), S3-01 (15 to 20),
S3-02 (20 to 15), S3-04 (35 to 30), S3-05 (30 to 35; completion condition `page == 2`). Redesigned: S5-03 (a question
with a key; P5 retired as a prediction). Unchanged: S0-02, S0-04, S0-05, S1-02, S1-03, S1-04, S1-06, S1-08, S1-09,
S2-02, S2-08, S2-09, S3-07, S3-08, S3-90, S4-01, S4-02, S4-04, S4-05, S4-07, S4-08, S4-09, S5-01, S5-02, S5-04. No
step id was added, retired or renumbered.

Not reconciled:
1. The 7-11 m stage: UI-17 gives 4.2-6.1 m, which teaches S2-01, S3-03 and S3-05; S2-04's swallows need the lifted block
   at about 3 m (form (b)) and S3-03 is best on the slope (form (c)). Both forms are composition choices for
   cell-lookdev-artist and S1 that nobody has drawn yet (UI_RULES J.7 item 10, DC-UI-17).
2. SQ-21: this document rules S3-91 LIVE; the sound list's default is PAUSED. The sound designer may object; UI-44 makes
   the monitor follow the sound either way.
3. CONCEPT.md section 3 still lists Scene 2 at 5 min and the headset part at 25 minutes; after this revision Scene 2 is
   5 min 10 s and the plan 25 min 15 s. (Since settled in CONCEPT v2; the fourth revision's numbers are in I.8.)
4. The jury demo fits 300 s only in the shortened forms written in B.4; it has never been rehearsed. (Superseded: the
   fourth revision re-timed it to 6 minutes, with a 5-minute form; B.4.)

### I.8 Fourth revision: SCRIPT second pass (1738f97), its QA re-check (66681ca), SOUND_LIST (e99b692), decided defaults

Written 2026-12-03, finished 17:05 +0800 (from `date`), T-004 step 10. Nothing here is verified on a headset or with a student; every
second is arithmetic on SCRIPT's strings at 15 characters per second, 1.5 s per press and S1's authored lengths.

A. What changed, by step id.
- Wording only: S1-03 (demo answers), S1-04 (no "healthy wall"), S1-07 (time stopped in the still form), C1-01 (the
  SCRIPT line, no "healthy"), S2-01 (map-only layers; dots as gatherings), S2-04 (labels as SCRIPT places them; demo
  caption `S2-04.cap.0`; pixels), S2-05 (`S2-05.cap.1` / `.cap.5`), S3-01 (on every route with the tear, the demo
  included), S3-03 (net copy on the plate on routes without S3-04), S3-04 (thread width), S3-05 (`S3-05.cap.0` not used;
  the quiet re-held after a calm view; pixels), S3-06 (skip form beside the diagram in the slot; demo form), S3-91
  (page-4 hints after the fall), S4-03 (the tube is not named), S4-04 (`S4-04.cap.0` with the magnification), S5-02
  (two lines).
- Wording, seconds and completion condition: S2-03 (two mechanism pages; still 40 s), S2-90 (two pages; `page == 2 &&
  select(UI_Continue)`; still 15 s), S3-90 (two pages; 10 to 20 s; `page == 2 && select(UI_Continue)`), S4-06 (three
  pages; 35 to 40 s; `page == 3`), S3-05 on the demo only (`page == 1`). S0-06: the micrometre page moves between the
  third and the fourth press (seconds unchanged).
- Parts: conventions (design eye; pixels per degree; calm-panel layout; needle), Scene 1 title, Scene 2 strip and
  Place, Scene 3 strip and Place, B.2, B.4 (re-timed; S3-01 added; `demo5`), F.2 (`route=demo5`), F.5 item 5, H.1 (route
  totals), H.2, H.3, H.4 (first use per route), H.5, I.3 (SQ-16), I.4 (X-09, X-14, X-17, X-18; the broken table
  joined), I.6 and I.7 (superseded numbers marked).
- Late follow-ups of the same revision (facts owner, art bible 7f902e3, S1 869c723): S1-01 completion `dial == slow &&
  select(UI_Next)` (its caption is `btn: next`; `S1-01.cap.4` only for a student who is ahead); S1-07's still form
  states the build's drawn-over-real magnification (about 8,800x, not 5,700); the micrometre page is on the jury demo
  too (demo arithmetic 348 s for 360); S2-04 / S2-05 / S2-06 lifted blocks with world fades; S3-03 capture read from the
  tether; FN-19's "healthy wall" reworded (m-9 now closed in every step row, title and C1-01).
- No step id was added, retired or renumbered. Totals: main 1,520 s = 25 min 20 s (was 25 min 15 s); short route
  605 s = 10 min 5 s (30 s of slack per round); jury demo 360 s (6 min; 348 s by the arithmetic), 5-minute form 297 s.

Table of checks for the changed steps (as I.7):

| Step | Characters | Reading | Presses and authored time | Sum | Target |
|---|---|---|---|---|---|
| S2-03 (two mechanism pages) | 324 | 21.6 | run 6.0 s + 7 presses | 38 | 40 |
| S2-90 (two pages) | 93 | 6.2 | 2 presses | 9 | 15 |
| S3-90 (two pages) | 184 | 12.3 | 2 presses | 15 | 20 |
| S4-06 (three pages) | 292 + 77 label | 24.5 | flow return 3 s + 4 presses | 36 | 40 |
| S5-02 (two-line case) | 347 | 23 | 2 presses | 26 | 30 |
| S2-04 (two world fades for the cell block) | 337 | 22 | as I.7 + 2 fades of about 1 s | 55 | 70 |
| S2-05 (window block fades in) | 240 | 16 | as I.7 + 1 fade | 35 | 45 |
| S2-06 (window block fades out) | 209 | 14 | as I.7 + 1 fade | 25 | 25 |
| S4-04 on the short route (`S4-04.cap.0`, 78) | 406 | 27 | hold 5 s + 3 presses | 36.5 | 40 |

B. The nearer form per wall-work step (task item: an LDL bead or a fibrin thread is a dot at every distance the layout
gives; 15.2 pixels per degree; E 1.20 m above the wall). A = still copy on a figure page or the scan plate, with a foot;
B = the lifted block about 3 m away; C = the side slope of the deposit, 3-4 m.

| Step | What must be seen | Size at the stage | Nearer form | Owner of the drawing |
|---|---|---|---|---|
| S2-01 | a few yellow dots under the lining | gatherings of at least about 4 cm: 6 pixels or more at 6.1 m | none (wall target zone) | cell-lookdev-artist |
| S2-03 | particles carried THROUGH the lining cells | a 2 cm bead is 3-4 pixels at 4.2-6.1 m: not readable | A (the two mechanism pages); the streak itself in the world | artist (the figure), S1 (the specks in the world) |
| S2-04 | the white cell rolls, stops, squeezes in; four swallows | white cell 29-33 pixels at 4.2-6.1 m; on the block cell 46 and droplets 23 | none for the roll; B (the cell block, about 3 m) for the swallows, with one world fade in (flow hidden) and one out (flow back) | artist, S1 |
| S2-05, S2-06 | the cap over the top of the core; the narrowing on the map | cap 1.1 m thick, deeper than the 0.77 m a cut in the wall target zone can show | B: the window block, 4-5 m, under the age dial (decided default after art bible A.4; fallback the notch at 7-11 m) | artist |
| S3-03 | the crack; small bodies are caught (read from the tether and the scan, never from a visible stop); their new shape | platelet 12 pixels at 5 m, 15-20 on the slope; activated 8 / 10-13 | C preferred (wall target zone fallback); A for the shape and the catching protein | artist, S1 |
| S3-04 | the pale mass; threads | a 2 cm thread is 3-4 pixels wide at 4.2-6.1 m, 4-6 on the slope | A (the scan-plate copy); the mass in the world | artist (L-6) |
| S3-05 | red cells caught; the clot turns red; the channel closes | red cell 27 pixels at 5 m, 34-45 on the slope | none (C if built); the channel on the map; the net was seen on the plate in S3-03 or S3-04 | artist |

C. Decided defaults recorded (no question to the owner, D-008):
1. Design eye E 1.20 m above the wall (UI_RULES UI-01; S1 1.2 m); the art bible's 1.6-1.85 m is superseded.
2. Instruments carry no words (I.3); "heartbeat: real speed" is the strip's monitor note `NOTE.note.25` and the S1-01
   caption `S1-01.cap.3` (and the log); FACTS F-164's "gauge tag" is read as that strip note.
3. Calm states: heartbeat silent, monitor PAUSED (rule 4). S3-91 is not a calm state: heartbeat on, monitor LIVE.
4. The calm panel holds up to 4 BODY lines from the blockage on and in C2-01, and two buttons while a Scene 3 step is
   active (rule 4).
5. S3-05 takes S1's replay stage: 12 s stage, "next" after 18 s; the label reads the computed factor (47 with S1's
   lengths), never "about 35x".
6. From SOUND_LIST e99b692: a calm view during S3-05's quiet re-holds the full quiet; page 4 of S3-91 starts its hint
   timers after the flow bar has fallen; time stops in the still-picture form of S1-07 (monitor PAUSED); the monitor's
   moving reading is the "needle" in every document.
7. SQ-05 (a faint pulse in the far layer at slow motion) CLOSED with a default: OFF. If device check DC-R4-04 keeps a
   visible far surge (Q-14), its statement ("far stream: the pulse is a symbol, not at the slowed speed") is a strip
   note of class (b) in the slow-motion steps of Scene 1, never a word on an instrument; SCRIPT then writes the string.
8. The micrometre page stands before the last dial press (QA m-4); the scar's legend entry waits for page 2 of S4-06.
9. The jury demo shows S3-01 (RC-15) and is 6 minutes; `demo5` is its 5-minute form without Scene 4.
10. From ART_BIBLE 7f902e3 (A.4) and S1 869c723: S2-05 and S2-06 use the window block (4-5 m, standard layout, flow
    hidden); S2-04 has a world fade between the roll (flow shown) and the cell block (flow hidden) and another back;
    the lifted blocks carry X-23; S3-03 never asks the student to watch a platelet stop - at the wall a captured
    platelet moves about 0.04 degrees per second, so capture is read from the tether drawn when it catches, the change
    of outline and the scan.

D. Asks of other documents (for the main session to route; this file does not edit them):
- SCRIPT (biomedical-content-expert): `S0-06.pan.1` gloss: between the third and the fourth press, not after the last
  mark; `S3-05.cap.0`: retire (S3-01 is now on the demo) or keep as a reserve row; the Scene 3 "Route forms" paragraph
  and `S3-06.pan.4` gloss: the demo now begins with S3-01, and the skip form stands beside the diagram in the read-out
  slot; `S4-06.call.1`: shown from page 2 only (and m-3's capital); `S3-05` on the demo shows `S3-05.cap.2` only; a
  `route=demo5` line where the routes are listed.
- FACTS (expert): F-164 lesson-use cell: "gauge tag" -> the strip note `NOTE.note.25` (rule: no word on an instrument).
- UI_RULES (xr-interaction-engineer): the calm-panel layout of rule 4 into C.2a (QA m-5); M-1 (strip row 1 worst case);
  m-6 (value-change captions); the nearer forms B and C in UI-17's text; `LA.btn.1` + `LA.btn.2`.
- ART_BIBLE (cell-lookdev-artist): E 1.20 m and the 4.2-6.1 m stage instead of 7-11 m (its A.3 and D.6 (a)); the table
  of B above; the S2-01 dots as gatherings; the scan-plate net copy; the legend of S4-06 in two stages; "needle".
- S1 (hemodynamics): the stage at 4.2-6.1 m and the slope of form C; the 5.9 s stretch plus the plate change on routes
  without S3-04 (already in S1 F.3); the still form of S1-07 stops time.
- SOUND_LIST (sound-designer): B.3 rows for the fourth revision (H.5).
- CONCEPT.md (main session): section 3 total 25 min 20 s, Scene 4 4 min 30 s, Scene 1 "Healthy flow" -> "Blood flow",
  the jury route "about 6 minutes (5-minute form without Scene 4)". CONCEPT.mn.md was updated in this pass for the times
  and the demo; its Scene 1 row still says «Эрүүл урсгал» ("healthy flow") and needs the same rewording (SCRIPT
  `MENU.menu.5` «Цусны урсгал») after the expert's read.
- QA (qa-verifier): `c9_terms.py` routes from this revision; the arithmetic of H.1 and B.4.

End of document.
