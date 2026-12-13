# SCENES - scene-by-scene step list, completion conditions and timing (owner: lesson-designer)

Status of this file: DRAFT for GATE 1 (T-004 step 3, revised in steps 9 and 10). Parts done: conventions, A, B, C (all scenes and both calm pauses), D, E, F, G, H, I - complete. Reviews received and owed: part H.5.
Revised 2026-12-03 after UI_RULES, SOUND_LIST and ART_BIBLE (14:29 +0800; what changed, by step id: part I.5; rulings on the other drafts: part I).
Revised again 2026-12-03 (15:02 +0800) after `docs/content/FACTS.md` and `GLOSSARY.md` at commit cdcbf98 (R9 and R8 applied; Ruling P) and the science review `docs/reviews/bio-2026-12-03-ART_BIBLE-S1.md` (c1c214a): what changed, by step id: part I.6; the new totals: part H.1.
Revised a third time 2026-12-03 (15:49 +0800) after `docs/content/SCRIPT.md` (8f6eb28), the revised `docs/agent/UI_RULES.md` (380bd76: the five conflicts settled, J.4 and J.8), `docs/research/S1-kinematic-flow-model.md` (de8c67a), `docs/art/ART_BIBLE.md` (8e2c0c6) and `docs/audio/SOUND_LIST.md` (1460b3e): what changed, by step id, and every ruling: part I.7.
Revised a fourth time 2026-12-03 (17:05 +0800; T-004 step 10) after the SCRIPT second pass (1738f97), its QA re-check (66681ca) and SOUND_LIST (e99b692): what changed, by step id, the new route totals and every decided default: part I.8.
Revised a sixth time 2026-12-05 (14:28 +0800; T-007 Wave A round 1) for Update 01 / decision D-018 (the school teacher's lesson, Bat and his grandfather, the model room, the cutaway artery model, the two hearts): every change is in the new part U (read it first); parts B and H are re-timed; in part C each changed row carries "U01" in its tier cell. Where part U and an older part disagree, part U wins. New student lines are drafts in `docs/lesson/U01-new-lines-draft.md` until the biomedical-content-expert moves them into SCRIPT.
Revised a seventh time 2026-12-05 (T-007 Wave A round 3) after the science review `docs/reviews/bio-2026-12-05-U01-round2.md` (SCRIPT section 32, commit 26a9c87; decisions D-024, D-025): the draft file is retired (SCRIPT section 32 governs every new line), S3-12 is MAIN, the eight major findings and the rulings are applied in part U, B.0, B.4, D.4, D.6 and H; every change, by finding id, and the new timing: part U.13.
Revised an eighth time 2026-12-07 (18:58 +0800; T-008 Wave A round 1) for Update 02 / decision D-036 (the owner's headset feedback: 12-15 minutes in the headset, a transparent standing body, rides as a red cell): the new part V is the plan for the Update 02 lesson (route flag `u02=1`) and is read FIRST; part U stays in force only for the Update 01 route (`u01=1`) and is marked superseded where V replaces it. New student lines are drafts in `docs/lesson/V02-lines-draft.md` until the biomedical-content-expert moves them into SCRIPT.
Revised 2026-12-12 (01:22 +0800; T-011 phase 1b, D-057, D-058) for the first V5 hand beats behind `hands=1`: the new part Y (H0-01, H1-01 as built; read it before X when `hands=1` is on the link). Part X stays in force for everything else and for `hands=0`.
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

## Y. Route V5 as built: the hand beats H0-01, H1-01, H8-01, HT-01 and the short route `route=hands` (T-011, 2026-12-12; only with `hands=1` on `?preview=1&u02=1`)

Design: `docs/lesson/V5-HANDS-ON-STUDY.md` C.3 (concept «Чиний гарт», D-057), bio's rulings D-058, D-059 and reviews
`docs/reviews/bio-2026-12-12-hands-on-mechanics.md` (A.1 to A.4) and `docs/reviews/bio-2026-12-12-hands-slices-build.md`
(ruling R-1; the 18 defects of the build, of which 2, 3, 6, 7, 8, 12, 14 and 17 are the lesson's and are applied here),
rows SCRIPT 46 (groups HAND, RESC, TWIN, all PROV). Plan as data: `src/lesson/plan-u02.js` (steps `H0-01`, `H1-01`,
`H8-01`, `HT-01`, fields `hands` and `beat`, `V5_H1`); scripts `src/lesson/hands-beats.js` (in the hands layer's lazy
chunk, with `V5_H8`, `V5_HT`); glue `src/scenes/u02-lesson.js`; the world's side `world.hands` (xr:
`src/core/hands-world.js`, `src/core/hands-heart.js`, `src/scenes/hands-rescue.js`, `src/scenes/twin-lab.js`) and the
logic `src/sim/heart-squeeze.js`, `rescue-v5.js`, `twin-model.js` (sim).

With `hands=1` AND the world's hands surface there (`world.hands.on`), H0-01 and H1-01 are played and W1-01 and W2-01
are not offered. Without the surface the route falls back to W1-01 / W2-01; with `hands=0` the two hand beats are not in
the route at all (no record, no byte of their script). The glide to the heart is dropped in the hands form: the copy of
the heart in the hand does its work, and W3-01 follows with ONE fade from the body into the pod (ruling of this
designer, V5 study C.2; the owner may ask for it back: one line at the end of H1-01).

### Y.1 Steps and their completion conditions (every one a deliberate act, UI-77 as amended for the hands, UI_RULES J.23)

| Step | Routes | Level | What the student does (completes when) | Text shown (SCRIPT rows) | Plate |
|---|---|---|---|---|---|
| H0-01 | all (`hands=1`, and only if the world offers `hands.onboard`) | room | takes the glowing ball and puts it in the ring (`hands: onboard-done`); the pair rests 0.6 s and goes | none (the world shows the gesture; hint cue at hint 2, the Skip outline at hint 3) | V.plate.1 |
| H1-01 | all (`hands=1`) | L0 | the body appears (one fade); takes the life-size copy of its heart (`heart-taken`); shuts the marked coronary artery with the finger (`artery-shut`; it latches); the fall of the fed area's motion is SEEN (`motion-fell`: since ace9d21 the MIDPOINT of the fall, about 20 s after the shut in real time; the floor at 30 s is its own event `motion-floor`); opens it again (`artery-open`, by the hand or by the model at its longest pinch) | one HAND line at a time (Y.2); strip notes HAND.note.1 / .2 / .3 pinned with their lines | V.plate.3 |

Completion of H1-01 needs the fall to have been seen (this designer's call; the coordinator left it open): a release
before `motion-fell` shows HAND.fbr.4 and asks for the pinch again (the sim keeps the muscle's debt, so the second
pinch is shorter); after two such releases the Skip chip is out. Skip (pause handle, Skip twice): `heart.skip()`, the
copy away, the body shown, V.note.11 on. No reward cue anywhere in the beat: the lesson plays SND-STATE `stop` at the
fall and nothing else (bio teacher-spec 1.3 item 4); the shut and the open have the world's own hands sound since
18fc220 (`src/audio/hands-sound.js`), so the lesson's `mark` at the shut was dropped (2026-12-12). Hints 1 and 2 are
drawn by the world (`world.hands.hint`, ace9d21: a pulsing ring, three soft ticks, a ghost hand at hint 2).

### Y.2 The lines of H1-01, in order (never a page turn; at most one on screen)

| Line | On screen | Ends | Strip note |
|---|---|---|---|
| HAND.cap.1 | the copy on its stand, not in a hand (also after a put-back or a calm view) | `heart-taken` | - (HAND.note.1 on a second take) |
| HAND.cap.2, HAND.cap.3, HAND.cap.4 | once, after the first take | its reading time each (6.2, 5.3, 4.9 s), or a shut artery at once | HAND.note.1 |
| HAND.cap.5 | the copy in a hand, the artery open | `artery-shut` | HAND.note.1 |
| HAND.cap.6 (line 1 names the stripes in the legend's words; line 2, the "20 seconds", only at time scale 1) | the artery shut and latched (the world shows the overlay and its legend) | `motion-fell`, or an opening before it | HAND.note.2 |
| HAND.fbr.5 ("the contraction of this part is weakening") | the fall SEEN: `motion-fell`, the midpoint, about 20 s shut (the lesson's SND-STATE `stop` here) | `motion-floor`, or the opening | HAND.note.3 |
| HAND.fbr.1 ("barely contracts") | ONLY at the floor: `motion-floor`, about 30 s shut | its reading time (6.0 s), or the opening | HAND.note.3 |
| HAND.cap.8 ("press again to open the artery") | still shut after HAND.fbr.1 | `artery-open` | HAND.note.2 |
| HAND.fbr.4 | after EVERY opening (bio A.1), also the early one | its reading time (5.4 s) | HAND.note.1 |
| HAND.fbr.3 | after HAND.fbr.4, when the fall had been seen | `motion-returning` + 3 s (or the sim's `returnFrom` + 3 s after the opening: 20 s in real time), at least its reading time | HAND.note.3 |

Changed 2026-12-12 after bio's review of the build (defects 3 and 6): the fall is named in two true steps (HAND.fbr.5
at the midpoint, HAND.fbr.1 only at the floor); the artery LATCHES, so no line says "keep pinching" or "let go": the
opening is the next press, asked for by HAND.cap.8 after the floor (the hand may open at any time after the fall; the
beat completes with the opening). HAND.cap.7 («Суллаарай») is no longer a line of H1-01 (it is the let-down of H8-01).
Not shown: HAND.fbr.2 («Энэ бол зүрхний шигдээс биш ...»): on this route «зүрхний шигдээс» has its first use only in
W6-01 (bio D-3). In a shortened build (time scale under 1) HAND.note.2 and HAND.note.3 give way to HAND.note.1 and
HAND.cap.6 shows line 1 only. A new pinch and opening during the last two lines starts both again.

Log (`log.data.v4`, no pose: UI-88): `h0` { s, atS }; `h1` { firstS (first line to the take), atS (lesson seconds at
the take), handS (seconds with the copy in a hand: the lesson's view of "hand active"), shutS, beatS, pinches, early,
fell, floor (the floor was reached), auto, timeScale, skipped }. A finer count of hand activity (trigger above 0.1, palm speed) belongs to the layer.

### Y.3 Measured on the desktop driver (2026-12-12 01:11-01:20 +0800; headless Chrome, emulated XR; four short runs to `stop=W3-01`)

The driver's emulated controllers cannot take or squeeze. Run 1 and 2 use the driver's stand-in for `world.hands`
(`handstub=1`: the same names, flags and events, nothing drawn; fall 2.5 s after the shut and return 2 s after the
release instead of 30 s and 17 s), so they test the LESSON's side only. The hand path itself is xr's audit row.

| Run | Link options | H0-01 | H1-01 | Then |
|---|---|---|---|---|
| 1 | `hands=1 handstub=1` | done, 1 act | done: 47.4 s, 10 lines, 387 characters, 3 acts (take, shut, open); log `pinches 1, early 0, fell true, handS 46.5, shutS 8.7` | W3-01's ride page after one fade L0 -> L4 |
| 2 | `hands=1 handstub=early` | done | done: 53.9 s, 13 lines, 502 characters, 5 acts; `pinches 2, early 1, fell true` (HAND.fbr.4 after the early release, HAND.cap.5 again) | as run 1 |
| 3 | `hands=1` (the world's own surface as it stood at 01:18, uncommitted) | skipped by the pause handle | skipped by the pause handle with HAND.cap.1 on screen; `heart.skip()` and `leave()` ran | as run 1; no error |
| 4 | (no `hands`) | not in the route | not in the route; W1-01 and W2-01 done (12.4 s with the glide) | as V4 |

All four: driver `ok:true`, no error, no stuck step; `bash tools/check.sh` GREEN; `strings-from-script --check` PASS
(u02 269 rows). In real time the floor of H1-01 is about 74 s (three watched lines 16 s, the fall 30 s, HAND.fbr.1 6 s,
the tail 20 s, the fade) plus the student's own take, pinch and release: the design target is 100 s.

NOT verified: the beat on the world's own surface with a hand (events in real time, the latch, a put-back, a calm
view while holding); hints (the world has no `hands.hint` yet, so hint 1 and 2 are a sound only); text fit of the HAND
lines on the L0 side card (`u02-text-fits` was not run); a full route with `hands=1`; QA fixes M-1 and m-1 (built, not
re-run: they need a full route). Nothing on a headset.

Since then (not re-measured here): the coordinator's full-route runs at baf0a71 passed (hands=1 28 of 28 through the
skip path, hands=0 27 of 27); the world draws hints (`hands.hint`, ace9d21); `motion-fell` is the MIDPOINT of the fall,
so the real-time floor of H1-01 is about 64 s (the fall about 20 s, not 30).

### Y.4 H8-01 "you are the doctor": the rescue by hand, in place of W7-01 (SCRIPT 46.2; bio A.2, A.3; UI_RULES J.25, J.27)

Offered with `hands=1` while `world.hands.rescue` is there (routes main, short, demo, hands; not demo5, as W7-01);
otherwise W7-01 is played, also when the surface says no for 5 s (the step record then shows no act and the todo list
names it). A MODEL CASE inside the "what if": RESC.pan.1 first with NOTE.note.33 pinned on the strip; never "save
grandfather"; the model patient lives in every ending. From L2 the student's own press on the artery's ring leads to the
section, as in W7-01; the route `hands` arrives with the section already blocked (Y.6).

| Step | Level | What the student does (completes when) | Text shown | Plate |
|---|---|---|---|---|
| H8-01 | L3 | pokes the emergency number on the pad (`called`), takes the wire's handle and pushes the wire beyond the clot (`wire-across`), takes the inflator and squeezes until the needle has stood in the green band for the hold (`stent-open`), lets go (`let-down`); the stent stays and the flow returns (`flow-back`); then reads the result and the takeaway; ONE replay is offered | one RESC line at a time (table below); strip NOTE.note.33, RESC.note.1 to RESC.note.5 | V.plate.5 |

The lines follow the hands (`say` in `src/lesson/hands-beats.js`): a line to READ keeps its reading time (2 s + 1 s per
12 characters) even when the hand is already ahead; a line that ASKS stays until its act and is left out when the act
is done already; a CONTEXT line is left out or cut when its moment has passed.

| Line | Kind | On screen | Ends |
|---|---|---|---|
| RESC.pan.1 (NOTE.note.33) | read, once | the tray has come: the frame | reading time |
| RESC.fbr.5 | read | before the call | reading time (left out when the call is already made) |
| RESC.fbr.6 | ask `call` | the pad's line (no other row asks for the call: see Y.8) | `called` |
| RESC.cap.12 | read | after the call; first line of the replay | reading time |
| RESC.cap.1 | context, once | while the wire is not across | reading time |
| RESC.cap.2 | read, once (new term, alone) | before any line that says «утас» | reading time |
| RESC.cap.3 | ask `wire` | the handle not taken | `wire-taken` |
| RESC.cap.5 | ask `push` | the wire not across | `wire-across` |
| RESC.cap.6 | read, once (new term, alone) | the balloon rides in | reading time |
| RESC.cap.7 | ask `pump` / `squeeze` | the needle has not been in the band | the first `band-in` |
| RESC.cap.8 | ask `squeeze` | while the hold counts (a `band-out` changes nothing on screen) | `stent-open` |
| RESC.pan.2 | read, once (new term, alone) | the stent is open | reading time |
| RESC.cap.10, RESC.cap.9 | context, once each | only while the balloon is still up (a student who keeps squeezing) | reading time, or the let-down |
| HAND.cap.7 | ask `release` | still squeezing after those | `let-down` |
| RESC.cap.11 | read, once | after the release, while the balloon empties and leaves (3 s in the sim); if the flow is back already: after RESC.fbr.1 | reading time |
| RESC.fbr.1 | read | the flow is back (the world plays its own flow-return sound; the lesson plays nothing) | reading time |
| RESC.fbr.2, RESC.fbr.3 | read, after EVERY run (required) | - | reading time each |
| RESC.tmpl.1 with {SAVED} (RESC.note.4: "this time: called at once") | read, once per run | the result: `result.saved` = 50 after the student's own call | reading time |
| offer page: RESC.pan.3, the replay's PREMISE in words ("what if they had called only after waiting a long time?"), strip RESC.note.1, buttons «Дахин» (V.btn.5) and «Дараах» | choice | only on routes main (not more than 60 s behind) and hands, and only while the string tables have RESC.pan.3; the tray is put away first (a hand over a tray has no ray) | a press |
| the replay: RESC.cap.12, RESC.cap.7, RESC.cap.8, HAND.cap.7, RESC.fbr.1, RESC.fbr.2, RESC.fbr.3, RESC.tmpl.1 (15), every line with RESC.note.3 ("this time: called late") pinned on the strip | as above | `enter({ waitMinutes: 120, start: 'balloon' })` under ONE world fade: the call is made, the wire lies across, the same hands do the balloon | as above |
| RESC.fbr.7 (RESC.note.3) | read, REQUIRED directly after the replay's result | "the difference is not in the hands; it is in the late call" | reading time |
| RESC.fbr.4 (RESC.note.2; without an offer page RESC.note.1) | read | after the last result | reading time |
| RESC.fbr.5 (RESC.note.2 if not shown yet), RESC.fbr.6 | read | the call, LAST | reading time each |

Strip: NOTE.note.33 pinned with RESC.pan.1; while a tool is on the tray (from the call to the flow's return) RESC.note.5
("the tool in the hand is a model") takes every other turn of the strip (bio defect 12), the world's own notes the
turns between; after the result the notes above stand pinned with their lines.

How the replay is framed (bio A.3: a model; nobody's fault; never the student's speed; the clock started at the
blockage; bio's blocker 2 of the build review: "50, then 15" must never read as the child's own hands): the student's
own call was made at once, so the first result is the best class (50) and the strip says so (RESC.note.4). The offer
page asks the "what if" in words (RESC.pan.3; no number of hours: it would read as a deadline) and «Дахин» is a free
choice. The replay opens with RESC.cap.12 (the clock started at the blockage, not at the call), carries RESC.note.3
("this time: called late") on the strip with EVERY line, the student does only the balloon again (the same hands, the
same work), the result line shows 15, and RESC.fbr.7 follows at once: the difference is not in the hands. Nothing
compares the two runs as the student's performances: no score, no star, no cue; `saved` is read from the surface and
never computed from the hands. Without the row RESC.pan.3 in the string tables no replay is offered (`V5_H8.premiseRow`).

Skip (pause handle, Skip twice): `rescue.skip()` reopens the section at once (if no run stood: W7-01's end state), the
tray away. The Skip chip also comes out by itself after the needle has left the band six times (`V5_H8.skipAfterBandOuts`). Log `v4.h8`: `firstS` (first line to the first hand act), `atS`, `beatS`, `acts`, per run { `waitMin`,
`saved`, `handS`, `keys`, `strokes`, `tries` (needle into the band), `bandOut`, `skill` (the sim's three flags) },
`replay`, `skipped`. Not built: stars for skill and the bar (the surface draws none and no row names them); RESC.cap.4
(the fork: no fork is drawn, `skill.rightBranch` is null).

### Y.5 HT-01 "the twin experiment", in place of W9-01 and W10-01 (SCRIPT 46.3 as changed by bio ruling R-1, D-059; UI_RULES J.26, J.27)

Offered with `hands=1` while `world.hands.twin` is there (all routes); otherwise W9-01 (and W10-01) are played. The lab
stands at L3 in the section's place: ONE world fade there (the surface's own) and one back to the body at the end. No
step needs a ray press while the lab stands (J.26 ruling 11): the rerun's line is a line, not a button.

| Step | Level | What the student does (completes when) | Text shown | Plate |
|---|---|---|---|---|
| HT-01 | L3 | (the "what if" is closed first: S5-05.pan.1 line 1, «Дараах») gives each of two twins 0-3 healthy habit chips, pulls the age handle (50 years): ONE finished pull with at least one chip on a twin (`result` with hA + hB >= 1) completes the beat; a rerun is offered, never required | one TWIN line at a time (below); strip TWIN.note.1-6, V.note.19, NOTE.note.12 | V.plate.7 |

| Line | On screen | Ends |
|---|---|---|
| TWIN.pan.1 (ask `chip`; TWIN.note.1) | the lab has come, the handle held back (`enter({ pull: false })`) | the first `chip-placed`; with no chip: hint 1, hint 2, then 4 s more and the beat goes on |
| TWIN.pan.2 (TWIN.note.1) | REQUIRED before the lever: "each twin stands for 100 people with the same habits" | its reading time in one piece (a line that came in between starts it again); then `setPullAllowed(true)` |
| TWIN.cap.1 (ask `pull`; NOTE.note.12) | the handle is free | the pull's `result` |
| HAB.card.1 / .2 / .3, RISK.card.9 / .10 in between (TWIN.note.1) | a chip's NAME, the first time a hand places that kind (`chip-placed`) or tries a fixed one (`locked-try`): an experiment's variables have names (bio defect 8) | reading time, then the line in force again |
| TWIN.fbr.3 / RISK.fbw.4 in between (TWIN.note.1) | after its name: the fixed heredity / age chip was tried (`locked-try`), once each | reading time, then the line in force again |

After EVERY result, in this order (bio ruling R-1, 1.3, and defect 7: the count's scope FIRST, as the digits appear):

| Line | When | Ends |
|---|---|---|
| TWIN.tmpl.1 with {TW} = `result.kA`, then with `result.kB` (ONE line when the two counts are equal) | every result | reading time each |
| TWIN.fig.1 (TWIN.note.6: "the artery is one example from the group") | every result (required: the label under the two arteries) | reading time |
| TWIN.cap.2 (V.note.19) | first result only | reading time |
| TWIN.fbr.1 | the twins differ in the NUMBER of habits | reading time |
| TWIN.fbr.5 | the twins have IDENTICAL chips (`result.sameChips`) | reading time |
| TWIN.fbr.6 (TWIN.note.5) | the same number, other chips (also when the chips are not known to the lesson); and after a rerun in which a twin kept its number with other chips (never TWIN.fbr.4 there) | reading time |
| TWIN.fbr.2, then TWIN.fbr.4 | a rerun with unchanged chips (`result.unchanged`); TWIN.fbr.4 is the last line of the re-shuffle | reading time each |
| TWIN.btn.1 as a line | with a chip: the offer, for 10 s (`V5_HT.offerS`); without any chip on either twin: an ask (`chip`) until a chip is changed | a chip changed or the handle pulled (the lab's own covered reset; then TWIN.cap.1 again), or the 10 s |
| TWIN.fbr.3 (TWIN.note.1) | last; a rerun begun while it stands still counts | reading time |

Strip notes with the result's lines, one per line that has none of its own, in this order: the group's own note with
its count (TWIN.note.2 "11 and 5: a study in the USA" for a group with 0 or 3 habits, TWIN.note.4 "9 and 7: illustration
numbers" for 1 or 2), TWIN.note.3 always; a note that found no line is pinned with the rerun's line. Which chips a twin
has: the result's own `chipsA` / `chipsB` and the lab's findings `sameChips` / `unchanged` (4b28fc7); where an event
lacks them, the lesson's own count of the chip events. The counts are the lab's (`result.kA`, `result.kB`: fixed 11 /
9 / 7 / 5 by the number of chips, D-059); the lesson never computes one. After the third result (main, more than 60 s
behind: the second) no further rerun is offered. No cue for either count.

Skip (pause handle, Skip twice): "Skip step" skips the hands' work, not the finding. With the lab standing and no
result on its display, the lab finishes the run at once with the chips that lie in the slots (`twin.skip({ keep: true })`
under ONE cover) and the result gets its required lines (TWIN.tmpl.1 per group, TWIN.fig.1, the finding line); a second
Skip leaves them. A result that stood already is left as it is. Then one fade back to the body (the lab goes with the
level change). Log `v4.ht`: `firstS`, `atS`, `handS`, `beatS`, `acts`, `chips`, `removed`, `locked`, `pulls`, per result
{ `hA`, `hB`, `kA`, `kB`, `A`, `B`, `same`, `unchanged` }, `reruns`, `skipped`, `byLab` (the last run is the lab's own
after a Skip).

Two rules meet here and both are kept: bio's "one run completes the beat, no tally, no minimum number of runs" and the
coordinator's "completion needs at least one chip on a twin". A pull without any chip is a true result under R-1 (11 and
11, TWIN.fbr.5) but leaves outcome O4 untouched, so its result asks for a chip (TWIN.btn.1) and one more pull; the Skip
chip is out after two such results.

### Y.6 The short route `route=hands` and what each beat falls back to

`?preview=1&u02=1&hands=1&route=hands` (any other link with `route=hands` gets `demo`): for the owner's first headset
test and for a jury. Steps and design seconds (the demo's): W0-01 the fit check 10, H0-01 20, H1-01 80, W3-01 the ride
45 (ride 1: 20 s), H8-01 115, HT-01 80, W12-01 20 = 370 s (6:10) without the replay and without a rerun; with both about
7:30. No W0-02, W0-03, W4, W5, W6, W8, W10, no quiz (`quiz=off`). The ride's own fade sets the section to 65 years,
inside the "what if", blocked (`blockedState`), so the healthy section is never seen and RESC.pan.1 frames the case; the
"what if" is closed by S5-05.pan.1 line 1 back in the body before the twins (bio v4-script defect 3), then one fade to
the lab. «зүрхний шигдээс» has no first use on this route (W6 is not played): V.note.16 stays off and no line of the
route uses the term.

Each hand beat names the V4 steps it stands for (`beat` in `plan-u02.js`); a V4 step is offered exactly when its beat
is not playable (no `hands=1`, no surface for it, or the surface said no): H1-01 for W1-01 and W2-01, H8-01 for W7-01,
HT-01 for W9-01 and W10-01 (W10-01 is not on the hands route). The moments' budgets and the pace keeper's planned
seconds follow the form in force. On route main with all hand beats the design sum is 1,193 s (19.9 minutes: V4's
1,133 + H0 30 + H1 100 - 105 + H8 150 - 105 + HT 110 - 120), one minute over the 19-minute wrap-up preset: the pace
keeper's cuts (W6-02, the replay, the reruns) apply, and the preset is the owner's to move.

### Y.7 Measured on the desktop driver, the short route (2026-12-12 17:11-17:24 +0800; headless Chrome, emulated XR; `dev=play preview=1 u02=1 hands=1 route=hands`)

The emulated controllers cannot take, poke or squeeze. Three short runs, all driver `ok:true`, no error, no stuck step,
every step with an act; `bash tools/check.sh` GREEN and `strings-from-script --check` PASS (u02 282 rows) on the tree.

| Run | Surface | What played | Result |
|---|---|---|---|
| D | the driver's stand-in (`handstub=1`: same names, flags and events, nothing drawn, short times) | every beat by its lines: H1 take, shut, HAND.fbr.5 at the fall, HAND.fbr.1 at the floor, HAND.cap.8, open; H8 the call, wire, balloon with one slip out of the band, let-down, result 50, RESC.pan.3 and «Дахин», the replay with RESC.note.3 on every line, result 15, RESC.fbr.7, RESC.fbr.4, the call last; HT two chips on twin B (names shown), the heredity chip tried (RISK.card.10, TWIN.fbr.3), TWIN.pan.2 read whole before the handle, result 11 / 7, a rerun unchanged (TWIN.fbr.2, TWIN.fbr.4), a rerun after a swap (TWIN.fbr.6 with TWIN.note.5), TWIN.fbr.3 last | 7 steps done, 353 s of lesson time (H1 49 s, the ride 26 s, H8 135 s with the replay, HT 135 s with two reruns) |
| E | the world's own (`world.hands` as it stood in the working tree at 17:19, other agents' edits uncommitted) | every hand beat left by the student's Skip once its tray / lab was in: `heart.skip()`, `rescue.skip()` (the section reopened), `twin.skip({ keep: true })` under one cover, then TWIN.tmpl.1 (11), TWIN.fig.1 with TWIN.note.6, TWIN.fbr.5 | 3 done, 4 skipped, 59 s; log `ht.runs` = the lab's run (11 / 11, `byLab`) |
| F | the world's own, `hs=world` (the hands' work done by the surface's own `skip()` at the line that asks for the first act) | H8-01 and HT-01 PLAYED on the real surface's events and `result`: RESC.pan.1 to RESC.tmpl.1 (50, from `result.saved`), the offer page («Дараах»), RESC.fbr.4, the call; the lab's own fade in, TWIN.pan.1 (no chip: hints 1 and 2, then on), TWIN.pan.2, TWIN.cap.1, result 11 / 5 from `result.kA` / `kB` with `chipsA` / `chipsB`, TWIN.fbr.1, the offer, TWIN.fbr.3, one fade back to the body | 5 done (H8-01 78 s, HT-01 91 s), H0 / H1 skipped, 206 s |

In Node: `route=hands` gives `hands` only with `preview=1&u02=1&hands=1`, else `demo`; the plan's sum on the route is
370 s with all beats (250 s where neither the rescue nor the lab is there: W7-01 and W9-01 stand in); route main sums
1,133 s without the hand beats (V4, unchanged) and 1,193 s with them.

NOT verified: anything with a real hand (the pad, the wire, the hold in the band, a chip carried, the pull; Calm in the
middle of each; a put-down and a second take); the replay on the world's own surface (`enter({ waitMinutes: 120, start:
'balloon' })` was only played on the stand-in); the fallbacks W7-01 / W9-01 on the route `hands`; a full route with
`hands=1` or `hands=0` after this round (the coordinator's audits); text fit of the RESC and TWIN lines at L3
(`u02-text-fits` not run); whether a 13-year-old reads one caption while the hands work; every time above is the
driver's, not a student's. Nothing on a headset.

### Y.8 Open points of the hand beats (for the coordinator, bio and xr)

1. The chips are named when a hand first PLACES a kind (or tries a fixed one): the lab sends no "taken" event, so the
   name cannot come at the take (bio defect 8 asked for "takes or rests on"). xr: a `chip-taken` event would move it.
2. The fork (RESC.cap.4) and the stars for skill are not built: no fork is drawn and no row names a star.
3. The route `hands` is 370 s by the plan; with the replay and one rerun a student is at about 7:30. If six minutes is
   a hard limit for a jury, the replay goes first (`V5_H8.replayOn`).
4. The voice: block Д / Е of `docs/lesson/NARRATION.md` list the files; nothing is wired (the hand beats are silent
   captions). With the hands busy and the eyes on the far display, the spoken line matters more here than anywhere.
5. Device checks to queue (the coordinator's file): can one caption be read during the hold in the band; is the fall
   at the midpoint visible on a 12 cm heart (bio 2.9); is 30 s to the floor bearable; does the 36 s of TWIN.pan.1
   without a chip (hint 1, hint 2, 4 s) feel too long.
6. The Skip chip of H8-01 counts the slice's `band-out` events: if a Calm press during the hold is still reported as
   one (bio defect 9, in xr's and sim's hands), it counts towards the chip until that is fixed there.

### Y.9 T-012: H5-01, H6-01, H7-01 (steps 3-5 by hand; SCRIPT 47; bio 2026-12-12 hands-phase2 Parts 1-3)

Scripts in `src/lesson/hands-beats.js` (one caption at a time, no page turn; the strings pack
`src/lesson/strings-hands.js` loads with them in the lazy chunk `hands`), plan rows in `src/lesson/plan-u02.js`. Each
beat stands BEFORE the V4 steps it replaces and gives way to them when its surface is missing or says no (5 s).

| Beat | In place of | Surface (feature-detected) | Completes when (every act deliberate) | Skip |
|---|---|---|---|---|
| H5-01 step 3 | W4-03 | `world.hands.white` at L3W (the close-up of W4-02, or entered from the section at 15 on route hands) | cell-taken && cell-in && a swallow && FULL (typical supply: whatever the hand does) && the three called (or 12 s), then WCEL.fbr.6, WCEL.fbr.7 LAST; one fade back to the section | `white.skip()` under one cover + WCEL.fbr.4, .6, .7 not yet shown |
| H6-01 step 4 | W4-04 | `world.hands.time` at L3, `enter({ fromAge })` = the section's age in 25..45, else 25 under one cover | measured (the "before") && stop 45 && measured B && stop 65 && measured B && wipe-done, then TIME.fbr.5, .6 and TIME.pan.1 + .2 >= 8 s | `time.skip()` under one cover + TIME.fbr.2, .3, .6 (after a .5), the term |
| H7-01 step 5 | W5-01, W6-01, W6-02 (`s3=play` only) | `world.hands.platelets` at L3 inside the "what if" | «Энд үзэх» && tear && 3 platelet-held (plug-start) && blocked && callback, lines to PLAT.fbr.9, PLAT.fbr.10 with V.note.16 >= 4 s, tray away, the embolus drawing with PLAT.fbr.11, .12 (>= 8 s) | `platelets.skip()` under one cover (or the V4 blocked state) + PLAT.fbr.4, .9, .10 not yet shown |

Lines in order: H5 WCEL.cap.1 (with «Өсгөлт») -> cap.2 -> fbr.1 -> cap.3 -> fbr.2 (2nd swallow) -> fbr.3 (3rd swallow or
6 waiting) -> fbr.4 (FULL) -> fbr.5 (the arrivals) -> fbr.6 (term) -> fbr.7. H6 TIME.cap.2 -> tmpl.1 {W} (the before;
the wheel is locked until it is measured, so the before comes before TIME.cap.1) -> cap.1 -> [45] cap.2 -> tmpl.1 ->
fbr.1 -> fbr.2 (term) -> cap.1 -> [65] cap.2 -> tmpl.1 -> fbr.3 (-> fbr.4 main) -> cap.3 -> fbr.5 -> fbr.6 (-> fbr.7
main) -> pan.1 -> pan.2. H7 [entry page, cue in the tray's cover, crack 2.5 s later] V5-91.pan.1 -> PLAT.cap.1 -> cap.2
(PLAT.fbr.1 once between when a platelet is carried on) -> fbr.2 -> fbr.3 -> [shut] fbr.4 -> fbr.5 -> [copy] cap.3 ->
fbr.6 (HAND.cap.6 line 1 without an H1 pinch) -> fbr.7 (at once on a press on the copy) -> fbr.8 -> fbr.9 -> fbr.10 ->
[earlier picture] fbr.11 -> fbr.12. Strip notes are pinned per line (H5: V.note.4 in turn with NOTE.note.17,
WCEL.note.2, from the first swallow WCEL.note.1; H6: NOTE.note.7 / TIME.note.1 in the layer, NOTE.note.12 and V.note.19
at the stops; H7: NOTE.note.33, NOTE.note.19 with the crack, PLAT.note.1 / .2 with the tray, STEPV.note.5 from the shut,
HAND.note.1 with the copy, V.note.16 after PLAT.fbr.9). No count, no reward cue; the lesson plays only the RC-15 cue.
Hint asks to the world (`hands.hint(what, level)`): 'white-take', 'white-in', 'white-swallow', 'measure', 'turn',
'wipe', 'platelet'; hint 1 also puts the row WCEL.h1.1 / TIME.h1.1 / PLAT.h1.1 in the page's hint line.

Log (`v4.h5` / `h6` / `h7`, never shown, never a score): h5 { firstS, atS, handS, beatS, acts, supply, swallowed, byHand,
handedOn, called, ending, load, letGo, seamMiss, byModel, skipped }; h6 { firstS, atS, beatS, acts, readings, wheel,
widths { 25, 45, 65 } as shown, turns, wiped, byModel, skipped }; h7 { firstS, atS, beatS, acts, taken, placed, carried,
presses, placeS, byModel, skipped }. The calm panel's "as a diagram" during H7: the beat gives way, W5-91 then W6-01 /
W6-02 (V4).

Route `hands` (design seconds, the demo's): W0-01 10, H0-01 20, H1-01 80, W3-01 45, H5-01 70, H6-01 80, H7-01 100, H8-01
115, HT-01 80, W12-01 20 = 620 s (10:20) without the H8 replay and a twin rerun. The ride no longer sets the blocked
section when H5-H7 are played (H5 needs the section at 15; H7 leaves it blocked for H8). If 10 minutes is a hard limit,
cut first the H8 replay on this route (`V5_H8.replayOn`, about 35 s), then the embolus picture of H7 on this route
(about 10 s; the teacher says it, bio 3.4's alternative). Measured on the stand-in: Y.10.

## X. Route V4 as built: the teacher's lesson in the seen story (T-010, 2026-12-11; replaces W on `?preview=1&u02=1`)

Design: `docs/lesson/V4-TEACHER-PLAN.md` 2.2 (option A) as amended by bio `docs/reviews/bio-2026-12-11-v4-script.md`
(three binding majors: step 1's press changes only the «Загвар» marks and the held share; the "what if" closes at
W8-01; the u02 pack groups). Rows: SCRIPT 45 (all PROV, teacher's read pending). Plan as data: `src/lesson/plan-u02.js`
(`U02_STEPS`, `V4_RISK`, `V4_HABITS`, `V4_QUIZ`, `V4_PLATE`, `V4_TIMES`, `V4_PACE`); scripts `src/scenes/u02-lesson.js`;
world `src/scenes/u02-world.js` (xr c0c0531 + 11617f6: step plate, Skip chip, END state, the close-up's two acts,
compare); cues `src/audio/u02-sound.js` (sound 7263a0e); pictures `src/bio/v4-pictures.js` (art c435caa). Part W stays
as the record of V3.1 (W8-02 is gone; its rows moved to W8-01 and W12-01).

### X.1 Steps and their completion conditions (every one a deliberate act, UI-77)

| Step | Routes | Level | What the student does (completes when) | Text shown (SCRIPT rows) | Plate |
|---|---|---|---|---|---|
| W0-01 | all | room | as S0-01 | S0-01 rows | - |
| W0-02 | main, short | room | the handle or a thumb button (calm), «Үргэлжлүүлэх» in the pause panel, «Дараах» | V.pan.1; calm panel S0-03.pan.2; S0-03.fbr.1 | V.plate.1 |
| W0-03 | all | room | main: «Дараах», «Эхлэх»; short, demo: «Эхлэх» | W0-03.ttl.1 + W0-03.pan.1; main page 2 W0-03.pan.2 (line 3 only with `quiz=vr`) | V.plate.1 |
| W1-01 | all | L0 | presses `Body_Heart` | V1-02.fbr.1 l1 (hint V2-01.cap.1) | V.plate.2 |
| W2-01 | all | L0 -> L2 | the approach; presses `Model_Heart_LAD`; the "understood" tone | V2-02.fbr.2 + W2-01.cap.3 (hint V2-02.cap.1) | V.plate.3 |
| W3-01 | all | L4 -> L3 | «Явах», «Бодит цус» (as V3.1) | as W.1; strip W3-01.note.1 (first turn of the ride, then every other turn) | V.plate.4 (not drawn in the pod) |
| W4-01 | all | L3 -> L3W | after the dwell one fade into the close-up; reads V4-02.cap.3 (watch); presses the marked patch `Closeup_Lining_Site` (marked from the page start, hint 2 lifts it fully); SND-STATE `mark`; the marks ease in 1.5 s | V4-02.cap.3 (value «Өсгөлт 3000×»); W4-01.cap.1 (hint W4-01.h1.1); STEPV.exp.1 (watch, its reading time); strip STEPV.note.1a / .1b every other turn to the end of W4-02 | 1 |
| W4-02 | all | L3W | holds the lever 15 -> 25 (main, short three stretches; demo one, to 18.75); SND-STATE `stop` at every stop | V4-02.cap.2 (value on the first page); STEPV.exp.2 at the last stop (watch) | 2 |
| W4-03 | all | L3W -> L3 | the white cell rolls along the patch and stops; presses it `Cell_White_Closeup` (a press while it rolls waits for its stop); it goes in (SND-STATE `mark`); one fade back; holds 25 -> 35 | W4-03.cap.1 once it has stopped (hint W4-03.h1.1); V4-02.cap.2 with the section's value; STEPV.exp.3 at 35 (stays while the next hold is live); strip V.note.4 alone while it rolls, waits, enters (the world's) | 3 |
| W4-04 | all | L3 | holds 35 -> 45 -> 65 (demo 35 -> 65); main: «Харьцуулах» twice (the section at 15, back at 65; SND-COMPARE each) | STEPV.exp.4a at 45 (demo: at 65 first), STEPV.exp.4b at 65; W4-04.cap.1 + W4-04.btn.1; W4-04.call.1 / .call.2 on the card; KEY.ath.1 (>= max(8 s, its reading time) before W5's page); strip V.note.19 (world) + NOTE.note.12 (lesson) from 45 | 4 |
| W5-01 | all (s3 play, diagram) | L3 | «Энд үзэх» (the Skip chip out on this page); the tear; two clot holds (SND-STATE `stop` at each) | NOTE.note.33; V5-03.fbr.2; V5-04.fbr.2; strip STEPV.note.5 from the block to the end of W5 | 4, then 5 after «Энд үзэх» |
| W5-91 / W5-90 | private | L3 | as W | as W; W5-90 pins V.note.16 after V5-05.fbr.4 | 5 |
| W6-01 | all (s3 play, diagram) | L3 -> L2 | the heart ring, then `Model_Heart_Patient_L2`; SND-STATE `stop` (never SND-UI-DONE); returns only after V.note.16 stood 4 s | V5-05.fbr.4 (>= 10 s); strip: V.note.16 pinned as the first turn until the next page | 5 |
| W6-02 | main, short (pace: dropped > 90 s behind) | L2, glass closed | «Дараах» on the embolus drawing «Загвар»; «Үргэлжлүүлэх» on KEY.emb.1 after >= 6 s of the beat | KEY.emb.1 | 5 |
| W7-01 | main, short, demo | L2 -> L3 | as W; SND-STATE `stop` at the wire and balloon stops; the "understood" tone with V6-02.fbr.2 | as W (V6-03.fbr.3 now «Бүлэн, товруу ...») | V.plate.5 |
| W8-01 | all | L3 / L4 / L2 -> L0 | as W, then «Үргэлжлүүлэх» on the closing line (also on its skip path) | S5-05.pan.1 line 1 (the "what if" closes, bio defect 3) | V.plate.6 |
| W9-01 | all | END | one fade into the END state (body out, music on); per card «Болно» / «Болохгүй»; the card lands in its own column; «Үргэлжлүүлэх» | RISK.ttl.1, RISK.pan.1 (feedback row before a choice), RISK.card.n, RISK.fbr / .fbw by bio's routing (1, 8 -> 3; 2, 6, 7 -> 1; 3, 4, 5 -> 2; 9 -> 4; 10 -> 5), heads RISK.hd.1 / .2; last page RISK.pan.2 + RISK.note.1 (the "understood" tone) | V.plate.7 |
| W10-01 | main, short (pace: dropped > 150 s behind) | END | presses one habit card (SND-HABIT), «Дараах», «Үргэлжлүүлэх» (the "understood" tone) | HAB.pan.1 + four cards with art's pictograms; HAB.fbr.h1 / h3 / h4 / h5; HAB.fbr.1 | V.plate.8 |
| W11-01..05 | `quiz=vr` (main default) | END | chooses one answer; right: Mint + check, SND-QUIZ-RIGHT; other: the answer dims, SND-QUIZ-OTHER, the reason + QUIZ.retry.1, one more choice; after a second other the key is shown; «Дараах» 2.5 s after | QUIZ.ttl.tmpl {i}, QUIZ.n.q, .a / .b / .c, .right or .wrong (+ QUIZ.retry.1); hint 1 QUIZ.h1.1 in the feedback row | V.plate.9 |
| W11-06 | `quiz=vr` | END | «Үргэлжлүүлэх» (SND-SCORE, the same for every band) | QUIZ.score.tmpl {S} (first try right) + QUIZ.score.5 / .34 / .02 | V.plate.9 |
| W12-01 | all (also under `stop`) | END -> L0 | one fade back (the body at rest); END.pan.1 (the "understood" tone, about 6.5 s, watch); «Дуусгах» on the call | END.pan.1, then V7-02.fbr.2 with 103 (the call, last) | V.plate.10 |

The "understood" tone (SND-UI-DONE) plays ONLY on: the W2 end page, V6-02.fbr.2, RISK.pan.2, the habit page, END.pan.1
(SCRIPT 45.5 ruling 1). From W4-01's start to W6-02's end no cue of REWARD_CUES plays (checked by the audit row
`u02-v4-lesson`). The step plate changes silently (J.21 ruling 7).

Presets (src/lesson/route.js): `quiz=vr|paper|off` (defaults main vr, short paper, demo off); `last=19` (from then only
W11 when the quiz is in VR, and W12; the "what if" is closed first if it is open); `stop=22` (the running step is left,
only W12 with the call follows); maxima 28 / 30. Pace keeper (main): wire pre-placed > 90 s behind at W7, no ride 3 > 60 s
behind at W8 (V3.1); embolus dropped > 90 s behind at W6-02; 4 risk cards > 120 s behind at W9; W10 dropped > 150 s behind.

Lesson strip layer (bio Part 4, 45.5 ruling 4): the lesson wraps `stage.setStrip` and, on the beats that need a note the
world does not give (W3-01.note.1, STEPV.note.1a / .1b, NOTE.note.12, STEPV.note.5, V.note.16 pinned), shows its note on
every other page turn and the world's own notes, in order, on the turns between; the world's pinned notes (V.note.4,
V.note.9) are never replaced. A world API (`setLessonNotes`) is requested from xr to replace the wrapper.

Log (src/lesson/log.js): `quiz` (first answer per question and whether it was the key), `sort` (first choice per card),
`v4.score`, `v4.habit`, `v4.compare`; step seconds as before (`steps`).

Fixed 2026-12-12 after `docs/reviews/qa-2026-12-11-v4.md` (built, NOT re-run: both need a full route): M-1 the score
counts a question's first try only on its FIRST visit (a «Дахин» in W11 asks the questions again and no longer adds to
the score); m-1 the rail marks step 5 seen when the chapter after it begins (W7, or W8 on demo5).

### X.2 Measured on the desktop driver (`dev=play preview=1 u02=1`, headless Chrome, emulated XR, 2026-12-11)

The driver acts as soon as it can (a fast student): `active` = lesson seconds the build itself takes (fades, holds,
watched pages), `model` = active + 15 characters per second + 1.5 s per press (the SCENES "s" model). Real classroom
time is a device check (DC-033 kind) and has not been measured.

| Step | main: status, active / model / design s | short: status, active / model / design s | demo: status, active / model / design s |
|---|---|---|---|
| W0-01 | done, 1 / 10 / 55 | done, 1 / 9 / 45 | done, 1 / 10 / 10 |
| W0-02 | done, 1 / 15 / 20 | done, 1 / 15 / 20 | - |
| W0-03 | done, 1 / 17 / 25 | done, 1 / 9 / 15 | done, 1 / 9 / 10 |
| W1-01 | done, 1 / 2 / 50 | done, 1 / 2 / 30 | done, 1 / 2 / 20 |
| W2-01 | done, 12 / 19 / 55 | done, 12 / 19 / 50 | done, 12 / 19 / 40 |
| W3-01 | done, 36 / 47 / 60 | done, 36 / 47 / 45 | done, 25 / 37 / 45 |
| W4-01 | done, 25 / 42 / 35 | done, 25 / 42 / 30 | done, 25 / 42 / 20 |
| W4-02 | done, 27 / 50 / 75 | done, 27 / 50 / 35 | done, 16 / 28 / 30 |
| W4-03 | done, 16 / 24 / 60 | done, 16 / 24 / 55 | done, 16 / 24 / 35 |
| W4-04 | done, 26 / 65 / 88 | done, 19 / 50 / 60 | done, 24 / 51 / 40 |
| W5-01 | done, 26 / 44 / 90 | done, 26 / 44 / 90 | done, 26 / 44 / 60 |
| W5-91 | - | - | - |
| W5-90 | - | - | - |
| W6-01 | done, 8 / 11 / 55 | done, 8 / 11 / 45 | done, 8 / 11 / 45 |
| W6-02 | done, 12 / 32 / 20 | done, 12 / 31 / 20 | - |
| W7-01 | done, 26 / 51 / 105 | done, 20 / 42 / 60 | done, 25 / 47 / 50 |
| W8-01 | done, 48 / 74 / 70 | done, 25 / 32 / 40 | done, 25 / 32 / 35 |
| W9-01 | done, 62 / 164 / 85 | done, 28 / 73 / 35 | done, 22 / 59 / 25 |
| W10-01 | done, 2 / 23 / 35 | done, 2 / 23 / 25 | - |
| W11-01 | done, 5 / 32 / 22 | - | - |
| W11-02 | done, 5 / 32 / 22 | - | - |
| W11-03 | done, 5 / 33 / 22 | - | - |
| W11-04 | done, 5 / 31 / 22 | - | - |
| W11-05 | done, 5 / 24 / 22 | - | - |
| W11-06 | done, 1 / 7 / 15 | - | - |
| W12-01 | done, 8 / 19 / 25 | done, 8 / 19 / 20 | done, 8 / 19 / 20 |

Totals: main: active 362 s, model 868 s (14:27), design 1133 s (18:53), driver wall 367.7 s, ok True []; short: active 267 s, model 542 s (9:02), design 720 s (12:00), driver wall 273.4 s, ok True []; demo: active 235 s, model 434 s (7:14), design 485 s (8:05), driver wall 240.5 s, ok True []

Reading the numbers: `active` is what the build itself takes; `model` adds reading at 15 characters per second and
1.5 s per press. The END beats' model seconds are high because every sort card and quiz page counts its whole page
again (W9 main 164 against 85 designed): a real student reads only the new card; the classroom stopwatch run (DC-033
kind) decides. Audits (`bash tools/audit.sh dev=play preview=1 u02=1 route=<r> limit=1800`): main 25 PASS / 1 FAIL,
short 25 / 1, demo 26 / 0; the one FAIL is `line-width` on the embolus drawing (art's fibre strokes 0.09 degree and
dotted path 0.075 degree, src/bio/v4-pictures.js; demo does not show W6-02). Presets run (`last=4 stop=6 quizwrong=2:3x
sortwrong=1 habit=3`): the wrap-up fired in W8-01, W9 and W10 were dropped, the five questions and W12 followed; Q2 wrong
then right, Q3 two others then the key shown; score 3 logged; `stop` did not fire inside the run (untested).

## W. Route V3.1 as built: one seen story, no questions (T-009 step 3, 2026-12-10; replaces V.6 on `?preview=1&u02=1`)

Design: `docs/lesson/EXPERIENCE-V3.md` (V3.1, beats W0-W8; D-046, D-047, D-048). Bio rulings obeyed:
`docs/reviews/bio-2026-12-09-experience-v31.md`, `docs/reviews/bio-2026-12-10-section-v312.md`. Plan as data:
`src/lesson/plan-u02.js`; scripts: `src/scenes/u02-lesson.js`; world: `src/scenes/u02-world.js` (the sim's section
story `createSectionStory` drives the section from the hold lever). Part V below stays as the record of the T-008
route; its step ids V0-01 .. V7-04 are gone from the build (rollback = the commit before T-009 step 3).

### W.1 Steps and their completion conditions (every one a deliberate act, UI-77)

| Step | Routes | Level | What the student does (completes when) | Text shown (SCRIPT rows) |
|---|---|---|---|---|
| W0-01 | all | room | as S0-01: chooses the fit card with the shown number | S0-01 rows |
| W0-02 | main, short | room | as S0-03: the thumb button (calm view), then «Үргэлжлүүлэх» | S0-03.pan.1, S0-03.fbr.1 |
| W1-01 | all | L0 | the body appears (one fade); presses the heart `Body_Heart` (hint 1 line V2-01.cap.1, hint 2 the ring) | after the press V1-02.fbr.1 line 1 (stays through the approach) |
| W2-01 | all | L0 -> L2 | one eased approach (`approachTo('lad')`; a fade in the fade form); presses `Model_Heart_LAD` (hint 1 V2-02.cap.1, hint 2 the ring) | V2-02.fbr.2 at the end of the approach |
| W3-01 | all | L4 | one fade into the pod; «Явах» (or «Цонхоор харах»); about 12 s into the travel «Бодит цус» (pressed: packed view 4 s while travelling; in the fade form or if the ride ends first: at the still arrival); then one fade into the section at age 15 | V.cap.1 BIG + V.ride.cap.1 with «Явах» / «Цонхоор харах»; V3-03.cap.1 with «Бодит цус» |
| W4-01 | all | L3 -> L3W -> L3 | D-052 (xr 3c607b2): after the section's dwell one world fade (lesson cause, cockpit still) into the wall close-up L3W (M = WALL_MAGNIFICATION, 3000); holds the lever (hourglass) three times there, 15 -> 25 in stretches of about 4.4 s at 0.75 y/s (demo once, 5 s, 15 -> 18.75); at the last close-up stop its page stays about 2 s, then one fade back to the section at that age; holds on to the section's stops 35, 45, 65 (demo: 35, 65); release keeps the age; `tap=1` one press each; completes at 65 (the fades never complete anything) | close-up entry V.cap.1 BIG «Өсгөлт 3000×» + V4-02.cap.2 (naming caption V4-02.cap.3 proposed, V02-lines-draft part 4); at 25 V4-02.fbr.1 l2 in the close-up, then with the section's V.cap.1 BIG after the fade back; 35 V4-03.fbr.1 l2; 45 V4-05.fbr.2 l2; 65 V4-05.fbr.1 l2 (demo: back on the section V.cap.1 BIG + V4-02.cap.2; 35 V4-03.fbr.1 l2, 65 V4-05.fbr.2 l2). Close-up strip: «3000×», no scale value, «Секундэд {MO} сар», NOTE.note.5 (K against M 3000), V.note.21, NOTE.note.7, NOTE.note.12; section 25 / 35 stops: NOTE.note.5 -> V.note.20 -> NOTE.note.14 |
| W5-01 | all (s3 play, diagram) | L3 | «Энд үзэх» (s3=diagram: «Үргэлжлүүлэх» -> W5-91); 2 s cue, the tear (3 s, no clock); holds the lever (clot symbol) twice: pale head, block | NOTE.note.33 + «Энд үзэх»; V5-03.fbr.2 during the hold (hint 1 V5-04.h1.1); V5-04.fbr.2 at the block; calm panel V.calm.2 from the tear to the way out |
| W5-91 | private | L3 | the four drawings (preset or the calm panel's "as a diagram") | S3-91.pan.1-4 |
| W5-90 | private (s3 skip) | L3 | the bridge pages | S3-90.pan.1-2 |
| W6-01 | all (s3 play, diagram) | L3 -> L2 | presses the heart ring `Section_Heart` (one fade to L2 blocked; overlay and legend fade in); presses the still area `Model_Heart_Patient_L2` (hint 1 V5-05.cap.1 line 2) | V5-05.fbr.4 after >= 2 s of overlay; stays >= 10 s and until the next press |
| W7-01 | main, short, demo | L2 -> L3 | presses the section ring `Model_Heart_LAD` (fade to L3); holds the lever: wire (main only), balloon, stent; the balloon deflates and withdraws by itself, the flow returns | V.cap.1 BIG + V6-01.cap.2; from the balloon V6-01.cap.2 + V6-01.cap.1 l2 (hint 1 at the stent V5-04.h1.1); V6-02.fbr.2 at the stent; V6-03.fbr.3 when the flow is back (>= 10 s) |
| W8-01 | all | L3 / L4 / L2 -> L0 | main: «Судсанд орох» on V6-03.fbr.3, ride 3 (18 s, «Явах»), fade to L2 reopened; short / demo: the heart ring `Section_Heart`; demo5: from W6's L2; then the body ring `Body_Return` -> the approach out (`approachTo('body')`) | V.cap.1 BIG + V6-03.cap.1 + V.ride.cap.1 (main); strip V.note.18 at L2 |
| W8-02 | all (also the wrap-up `last=`) | L0 | «Дуусгах» | S5-05.pan.1 line 1 + V7-02.fbr.2 («103» from emergency.js) |

Always present: Back to menu, Calm view, Skip step (the split bar); every step has a skip path that puts the world into the
state the step would have produced. Pace keeper (main): more than 90 s behind at W7 -> the wire pre-placed; more than
60 s behind at W8 -> no ride 3 (the heart ring instead). Never dropped: the true-density press, the tear, W6, the call.

### W.2 Measured on the desktop driver (`dev=play preview=1 u02=1`, headless Chrome, emulated XR, 2026-12-10)

See the hand-back of T-009 step 3 and `docs/research/evidence/T-009/lesson/`; the driver acts as soon as it can
(a fast student). Real classroom time is a device check (DC-033 kind) and has not been measured.

## V. Update 02: the short lesson - the body, the heart, rides as a red cell (ninth revision, 2026-12-08)

Written 2026-12-07 (T-008 Wave A round 1) for decision D-036 (the owner's headset test of Update 01). Ninth revision
2026-12-08 (T-008 Wave B): the bio round 2 findings S-1 to S-13 (`docs/reviews/bio-2026-12-07-V02-round2.md` part 2) and
its D-040 re-ruling (ruling 5, its 17 replacements, with the ART_BIBLE V.9 follow-up: the story states live at L2) are
applied. Status: DRAFT; the u02 route skeleton exists behind `?preview=1&u02=1` (src/lesson/plan-u02.js), nothing of the
worlds is built or measured. Student lines are SCRIPT sections 38-39 (ids V*-xx.*; the draft file
`docs/lesson/V02-lines-draft.md` is retired) or existing SCRIPT rows reused unchanged. Where this part and an older part disagree for the Update 02 lesson, THIS PART
WINS; part U stays the plan of the Update 01 route. Written in parallel with the other Wave A owners (bio FACTS rows,
xr ride limits and room layout, art look, render budget, sound): every place that waits for them says so (V.11).

### V.1 The owner's feedback and what this part does with it

| The owner said (D-036, paraphrased) | Part V |
|---|---|
| Too complicated and long; children may get bored | Headset part about 11-12 minutes of design targets for a mid-pace student (V.7), inside the owner's 12-15 minutes for the slow one; 27-29 steps instead of 42 (49 with EXTRA); about 57 presses; no calm pause, no scene recap, no scan task, no dial descent |
| The core message short and clear | Seven moments, each one idea and one takeaway line: the heart pumps blood through the body; the heart muscle has its own arteries; blood is cells, and they almost touch; fat goes INTO the wall and white cells stay there; the cap cracks, a clot blocks, the muscle beyond gets no blood; doctors can open it, but the deposit stays; three rules and the call |
| Show up close how it forms | Moment 4 is watched at cell scale at the wall where the deposit grows (fat in, white cells in) and then on the cutaway (the wall bulges, a cap forms, today's narrowing); moment 5 at the deposit's shoulder |
| A human body with its vessels and the beating heart pumping blood, instead of the table | Moment 1 (and the finish) happens at the see-through body model (G-187, nobody's body): the E-003 heart beating at true size, blood coloured by oxygen with a legend, a light that shows the pulse in the arteries while the blood itself flows all the time (bio V-1, V-2); the zoom is body -> heart -> artery by world fades and a labelled route marker (V-6); D-040: the heart stays in the body, the zoom goes to the SAME heart closer (levels L0-L4, V.4a) |
| "As if you became one cell and travel" | "Imagine you are as small as a red cell" (bio V-3): three rides of 15-18 s in the capsule (V.5), near the wall of the LAD, with the blood, nothing steering; the capsule frame always visible, Calm always works, a still alternative on every ride; one true-density moment (V3-03) |
| Children's eyes; minimal bright room | One exhibit at a time; text mostly one line; the room and logo are the art and xr owners' (D-036 items 4-5) |

Inputs folded in on 2026-12-07 after the first draft: UI_RULES part V (UI-140 to UI-156, J.16; commit a2b831b;
`docs/reviews/xr-2026-12-07-V02-layout.md`) and the bio plan review
`docs/reviews/bio-2026-12-07-V02-plan.md` (V-1 to V-20; FACTS F-198 to F-209, Simplifications 50-55; GLOSSARY G-187
to G-199). Where this part and those rulings differ, the rulings win.

### V.2 The story frame and what must stay on every route

Bat and his grandfather stay (part U.2 items 1-9 hold unless named here), told in one panel at the start (V0-03 =
S0-04.pan.1, "invented people" on the first page) and in one short line later (V3-01: "when grandfather was 15, your
age"; V4-05: "grandfather today, 65"). Moment 5 is the "what if" model, opened by S3-01.pan.1 and closed by S5-05.pan.1
(V7-01); NOTE.note.33 stands on the strip whenever the grandfather's heart shows the blockage.

The body is NOBODY (G-187): «хүний биеийн тунгалаг загвар», a generic adult model - no name, no face, no sex-specific
anatomy, no age signs (neither Bat nor a 65-year-old), standing calmly, its heart always beating, no blood outside the
vessels, never moving or changing colour. D-040: there is no separate large heart. The heart stays in the body; the
story states are DISPLAYED on the in-body heart, only at level L2 (the LAD on the in-body heart, the head out of view;
persisting at L1 allowed; never L0), the way a teacher shows a case on a classroom model: «Загварт: Батын өвөөгийнх шиг
нарийсал.» (V.note.13) for today's narrowing and the stairs, NOTE.note.33 for the 'what if'; V.note.12 says the model is
nobody's body. No line calls the model a person or names the heart in view as the grandfather's (bio D-040 re-ruling 1).
Bat's advice (V7-03) looks forward (F-193); he is never
shown as a smoker. The parents-abroad detail stays in the teacher's introduction only.

Kept on EVERY route, the jury demo included (bio V-18, a blocker if cut): the emergency line with {EMERGENCY_NUMBER}
(V7-02); "invented people" on the first page (V0-03) and the "what if" frame of the crack (V5-01); the grandfather alive
and shown TODAY at the end (V7-01); the model label V.note.12 (D-040); the honesty labels of every view that is kept (strip notes take turns, never
disappear); the "what if" part skippable (V5-90, V5-91); the teacher guide's sensitivity paragraph; and on every route
with a ride, one true-density moment (V3-03; bio V-8, F-148).

### V.3 The seven moments and the teacher's five steps

| Moment | The idea (takeaway) | The teacher's step (12.pptx) | Steps | Design s (main; DEEPEN in brackets) |
|---|---|---|---|---|
| V0 Arrival | (controls) The picture is sharp; the calm view stops everything; Bat's story | Slide 1 (the story) | V0-01, V0-02, V0-03 | 95 |
| V1 The body | With every beat the heart pushes blood into the arteries; veins bring it back | (grade 8 revision, Б8.2ж; slide 3 prelude) | V1-01, V1-02 | 45 |
| V2 The heart (L1, then L2) | The heart muscle gets its blood from its own coronary arteries | Slide 3 | V2-01, V2-02 | 50 |
| V3 Ride 1: healthy artery at 15 | Blood is cells that almost touch; the platelet is a small piece of a cell | Алхам 1 (blood) | V3-01, V3-02, V3-03 | 81 |
| V4 Fifty years | Cholesterol goes INTO the wall; white cells go in and stay; the wall bulges first, a cap forms; today it is narrowed, not blocked | Алхам 1-2; slide 12 | V4-01 to V4-05 (V4-06) | 100 (+30) |
| V5 The cap cracks (a "what if") | Platelets stick at the crack; fibrin and red cells make the clot; the artery is blocked; the muscle beyond gets no blood: a heart attack | Алхам 3 (Алхам 4 as DEEPEN); slides 4, 13 | V5-01 to V5-05 (V5-06) | 128 (+35) |
| V6 Doctors open it | A balloon opens it, a stent holds it; the deposit stays; it is not always this successful | (not in the slides; extension LO6) | V6-01 to V6-03 | 80 |
| V7 Today, and three rules | Back to today; do not wait, call; three prevention rules; explain it in class | Алхам 5 | V7-01 to V7-04 | 92 |

The step badges (STEP.ttl.1-5) stay as titles where a full panel opens a group: STEP.ttl.3 on V5-01, STEP.ttl.4 on V5-06,
STEP.ttl.5 on V7-01. STEP.ttl.1 and STEP.ttl.2 have no full panel to stand on in moments 3-4 (V3-02.pan.1 and V4-01.pan.1
are question layouts without a title row, U.14): default, they are the BIG line 1 of V3-01.cap.1 and V4-02.cap.1 instead
of nothing (UI owner to confirm the BIG line may hold a badge; otherwise the badges for steps 1-2 are dropped on route V
and the teacher names them in class).

### V.4 Place, rhythm and fades

- The room: bright, minimal (art and xr, D-036 item 5). D-045 (owner, 2026-12-09): in the room (L0-L3) the student is
  OUT of the capsule and looks at the body from outside; the still frame is the console, the ECG monitor, the reading
  card, the label strip and the control bar, which never move, and every panel stands about 1.70 m away at the same
  angular size (UI_RULES UI-149, UI-168, J.19). The capsule - red-cell-shaped, named «капсул» on screen (G-197;
  «бүхээг» stays the word of the Update 01 cockpit) - appears only for the rides (L4), inside the ride's world fade. The see-through body stands on a low plinth about 2 m ahead (J.16 ruling 8). The
  school logo is the art and xr owners'; no student text depends on it.
- One exhibit at a time (SCRIPT section 12 R-4): the body (L0: moment 1 and the finish), the in-body heart at L1 / L2
  (moments 2 and 3's route marker at L2; the states of V4-06, V5-05 and V7-01 to V7-04 at L2, never L0), the cutaway at
  40× (L3: moments 4 middle, 5 start, 6), the artery at cell scale (L4 rides; the wall work of moments 4 and 5 at the
  built 20,000×, "W"). Every change between them is ONE world fade (UI-08, UI-10; never a flight, never a visible zoom).
  Each stage states its own magnification on the strip (bio V-19: the body «1×», a real adult height of 1.70 m, R-12;
  L1 / L2 their computed M (the whole body world enlarged, F-200); the ride its computed M) and, at the first caption
  after EVERY change of magnification, in and out, as the BIG line V.cap.1 «Өсгөлт {MAG}×» (UI-52 (c); bio S-6, D-040
  ruling 4: also at V3-02's and V5-02's start poses, at V4-01 and V5-03 «Өсгөлт 20 000×», at every return to L2 and at
  the finish «1×» when its layout allows). Before every fade inward a locator ring on the current level marks where the
  next level is (the heart at L0; the LAD place at L1 and L2), with no word on it.
- The order of places on the main route: body L0 (V1) -> L1, the in-body heart closer (V2-01) -> L2, the LAD on the
  in-body heart (V2-02; the route marker of V3-01) -> ride 1 in the LAD at 15 (L4; V3-02, V3-03) -> the wall at 20,000×
  (W; V4-01 to V4-03) -> cutaway (L3; V4-04, V4-05) [-> L2 for the stairs, V4-06 DEEPEN] -> cutaway (V5-01) -> ride 2
  in the LAD at 65 upstream of the deposit (V5-02) -> the deposit's shoulder at 20,000× (V5-03, V5-04) -> L2 (V5-05)
  [-> cutaway for step 4, V5-06 DEEPEN] -> cutaway (V6-01, V6-02) -> ride 3 downstream (V6-03) -> L2 (V7-01 to V7-04)
  -> L0, the whole body, for the finish. About 14 world fades on the main route (17 with DEEPEN); each is 0.5-2 s and
  inside the step seconds.
- The in-body heart keeps the U.4 states and ONE cycle driver for the heart, the sound and the ECG-like trace (bio
  V-17): (a) rest; (b) the stairs (V4-06 only, 100 per minute, about 8 beats up and 12 down, F-188); (c) after the
  blockage, in the model (V5-05: the territory beyond the block barely contracts; the supply overlay with its legend,
  never colour alone). States (b) and (c) are shown ONLY at L2 (persisting at L1 allowed); at L0 the heart is always seen
  at rest. '(c) reopened' and (d) are NOT shown on route V (if ever added: SCRIPT 39.2). The gauges and the healthy
  second heart are not on route V.
- The body (bio V-1, V-2, V-13 to V-15, round 2 R-2 to R-4, R-10 to R-12; art draws it): colour by OXYGEN, with the
  legend V.legend.1-2 («Улаан: хүчилтөрөгч ихтэй цус» / «Хүрэн улаан: хүчилтөрөгч багатай цус»), never «артери» /
  «вен» as colour names; the blood a continuous moving stream in every vessel, drawn as surging streaks (variant B,
  V.note.1b); the light that shows the pulse leaves BOTH great arteries with each beat - from the aortic root into the
  body's arteries, from the pulmonary trunk into the lungs - fading in the small arteries; never in veins, the capillary
  haze or round the loop (S-2; V.note.1a); a closed loop; the lungs REQUIRED (two faint outlines with the pulmonary
  arteries and veins, R-10 (a)); thin vessels drawn thicker (V.note.7); the art draws twigs, so V.note.6 «Биед судас
  үүнээс хавьгүй олон.» replaces V.note.2 on route V (F-198 (h)); the heart at true size in the middle of the chest,
  behind the lower breastbone, its apex to the body's left (the student's right; R-12). Faint rib outlines and the skin
  outline (F-211: the front and side arcs of ribs 1-10, symmetric, breastbone in front of the heart, no other bones,
  softly faded where they cross the heart at L1, hidden at L2). The ECG-like trace on a screen beside the body (not on
  it): F-210; strip V.note.11 from V1-02 on (not on V1-01's screen); normal at rest, rate only on the stairs, the
  simplified raised ST only in V5-05; never flat, never in rides, at the wall or on the cutaway. The body's note turns:
  V.note.1a, V.note.1b, V.note.6, V.note.7, V.note.10, V.note.12 (and V.note.11 from V1-02); the legend standing (S-8).
  The cues of V1-01 are direction, position and the pulse light leaving the heart, never colour; a press on a vein says
  so in words (V1-01.fbw.1).

### V.4a The levels (bio D-040 ruling 4 with the ART_BIBLE V.9.4.1 names; design values, xr rules distances and factors)

| Level | What is drawn | Strip value and value caption | Steps | Notes in turn |
|---|---|---|---|---|
| L0 the body | The body 1.70 m at about 2 m; vessels, lungs, ribs 1-10, skin outline; the heart at true size | «1×»; V.cap.1 «Өсгөлт 1×» at the finish if its layout allows; no scale value; time «Бодит хурд» only if streaks and light run at real speed, else «Загвар» | V1-01, V1-02, V2-01 (start), V7-04 (finish) | as the body bullet above; never a story state |
| L1 chest in situ | The whole body world drawn M times larger round the still student (design 2.5×); head out of view; parts far from the chest faded out, never cut | «{M}×» computed (heart length drawn / 12 cm, two significant figures); V.cap.1 | V2-01 (after the heart press) | V.note.7, V.note.11; a story state may persist here from L2 |
| L2 the LAD on the in-body heart | The front of the heart (design 5×), the LAD as a red blood column in the front groove, skin and ribs drawn away, lungs' inner outlines | «{M}×» computed; V.cap.1 | V2-02, V3-01 (route marker), V4-06, V5-05, V7-01 to V7-04 | V.note.15 while streaks are slowed; V.note.11; the state notes of SCRIPT 39.2 (V.note.13, NOTE.note.33, V.note.14, V.note.12) |
| L3 cutaway | The LAD segment cut open, 40× as built (K.2); its place marked at L2 before the fade | «{MMAG}×», «1 м={MM} мм», its time values | V4-04, V4-05, V5-01, V5-06, V6-01, V6-02, V6-03 (start and end) | NOTE.note.30, NOTE.note.12 in the runs; no trace |
| W wall at cell scale | 20,000× as built in Scenes 2-3 | as Scenes 2-3; V.cap.1 «Өсгөлт 20 000×» at V4-01 and V5-03 | V4-01 to V4-03, V5-02 (end) to V5-04 | NOTE.note.7, NOTE.note.5 / .14, NOTE.note.12, V.note.4 while white cells enter; no trace |
| L4 ride | M = 2.4 m / 7.8 um, about 310,000× (computed, two significant figures) | «{M}×», «{F}× удаан», «1/{N}»; V.cap.1 at each start pose; NO scale value | V3-02, V3-03, V5-02, V6-03 | V.ride.cap.1, V.note.9, NOTE.note.23 at the start, V.note.5, NOTE.note.25, NOTE.note.1 once per route; no trace |

Rules for every level: each level is held whole (no half-zoomed frame); one fade per change with the still UI frame
(D-045: the capsule only at L4);
the locator ring before each fade inward; L2 is where the "what if" and "today" states live (never L0); an optional
intermediate level is allowed only with its own computed M and value caption.

### V.5 The rides

Three rides, each started by a deliberate press on «Явах» (V.btn.1), each with the still alternative «Цонхоор харах»
(V.btn.2) on the same caption, which reaches the same arrival by one world fade. Nothing in a ride is required to learn
the step: a student who never rides misses no line and no question. Bio's rulings that shape them: the capsule is a
made-up device, "imagine you are as small as a red cell", never "you are a red cell" (V-3; V.ride.cap.1 stands during
every ride); the capsule is carried by the blood and NOTHING steers - the student may start, stop (calm), skip, or
choose which cell to follow, never steer (V-7; verbs of G-199); neighbours keep pace and drift apart only slowly
(V-4); rides only in the LAD and its left main trunk, near the wall (about 10-100 um from the lining; bio S-11, R-9: the art's
3-4 m above the wall at about 310,000× is 10-13 um), no ride in the
chambers, the valve, the aorta or capillaries (V-10, V-11); no ride shows a narrowing, a clot or a blockage (V-10);
nothing in a ride pulses with the heartbeat (V-9: at the ride's slow motion one beat lasts many minutes).

Into the artery (V-6; UI-153; bio S-1, R-5, D-040 ruling 5 item 6): after the press on «Судсанд орох» (V.btn.4) in
V3-01, at L2 on the in-body heart, through a drawn window of the outflow and the aortic root (the marker never crosses
solid muscle, a closed valve or a wall), a marker («Нэг улаан эсийг хэт томруулж зурсан.», V.note.8; time value
«Загвар», STRIP.fld.time.8, never «Товчилсон»: the real trip takes about one beat, so a slow marker is slower than
reality) follows one red cell's route: out of the left ventricle with a contraction, into the aortic root, into the left
coronary opening as the heart relaxes, down the left main trunk into the LAD. Preferred timing: one trip per beat on the
real-time clock, a new marker on each of 3-4 beats (about 7 degrees in 0.9 s; xr checks RC-05); slower only under
«Загвар», still leaving in a squeeze and entering in a relaxation. Then ONE world fade to ride 1's still START pose. No
continuous flight from the aorta.

The sequence of every ride (UI-145): a world fade to the still START pose; the value line V.cap.1 «Өсгөлт {M}×» above
V.ride.cap.1 if the UI owner allows a BIG line over two BODY lines, else as its own caption page before «Явах» is live
(bio S-6); the start target («Явах» on V.ride.cap.1) is live after 1 s of stillness; the press starts a cue (a sound and a drawn countdown mark) and the motion begins
1.0-1.5 s later; at the stop the world stays still at least 1 s; the ARRIVAL COMPLETES NOTHING - the step's next
press does (the question, or "next"). While the ride root moves nothing in the world is a target (UI-150).

Until the adult ride test DC-UI-30 passes, every ride is built and shipped in its FADE form: the «Явах» press
gives one world fade from the start pose to the stop pose, with the same captions, questions and labels. Part V's
timing therefore works in both forms (V.7, row `ride=fade`), and nothing a student must learn is in the motion.

| Ride | Step | Where | Length (design) | What the student sees | Ends at |
|---|---|---|---|---|---|
| 1 | V3-02 | The healthy LAD, near the wall, grandfather aged 15 | 18 s | The capsule moves with the blood along a straight stretch; red cells as large as the capsule keep pace beside it, a few drift slowly back (nearer the wall) or ahead; platelets among them; the unbroken lining slides past below; no white cell rolls on the healthy wall (F-060) | Still in the lane; the size question, then the true-density moment (V3-03); then a world fade to the wall at 20,000× (V4-01) |
| 2 | V5-02 | The same LAD at 65, upstream of the deposit, where the wall is still unbroken | 16 s | As ride 1, at 65: the same lane, the same neighbours; no deposit, narrowing or clot in view | Still in the lane; a world fade to the deposit's shoulder at 20,000× (the cap side-on at 3 m or more, RC-15), where P3 is asked |
| 3 | V6-03 | The LAD downstream of the stent, after the reopening | 15 s | Blood flows again; the same calm lane; no stent, deposit or clot in view (V-10) | Still in the lane; a world fade to the cutaway for the takeaway pages |

Limits the ride must meet (D-036 item 3): UI_RULES part V, UI-140 to UI-150 (committed a2b831b), is binding and wins
over anything here; the points below are the ones the lesson depends on. The adult headset test DC-UI-30 gates every
student ride.

- The capsule is the cockpit of every ride (D-045: shown only at L4, switched on and off inside the ride's world fades)
  and never moves; a ride slides the vessel past it along seat-forward
  (J.16 rulings 1-2). The student FACES FORWARD, along the travel (J.16 ruling 3).
- Straight: one direction for the whole ride, along the artery's axis; no turn, no roll, no pitch, no bob, no shake; no
  ride through a narrowing, a branch or a bend (J.16 ruling 5, bio V-10). Eased in and out, 12-20 s, speed limited by
  the ratio v / d (J.16 ruling 4). At most three rides; at least 60 s of other steps between two rides (on the main
  route the rides are about 3 minutes apart).
- Every ride step is a task step with an entry, a start press and a press after the stop (UI-145): entry by
  «Судсанд орох» (V3-01, V6-03) or «Энд үзэх» (V5-01); the start press is «Явах»; after the stop the step's question
  or "next". Total ride motion on the main route 49 s (at most 60, UI-144); ride 1 has the lowest v / d of the lesson
  (UI-144); the true-density moment V3-03 is a still moment with the ride stopped.
- The capsule frame (a red cell's rim: art) is visible through the whole ride, including the lower edge (RC-04); the
  control bar, the strip and the caption stand still in it (UI-14).
- Nothing approaches the face; neighbours that would enter the keep-out sphere fade (UI-07); no cell crosses the path
  ahead.
- The strip during a ride (bio S-7, R-6): «{M}×» (computed); the time value «{F}× удаан» (STRIP.fld.time.3, F = K
  computed from the same constants, bio V-9; never "real speed") with NOTE.note.23 («орчим») at each ride's start;
  «1/{N}» with V.note.9 («Бодит цусанд улаан эсүүд бараг шүргэлцэнэ.»); the notes in turn V.note.5 (red cells tumble and
  bend; the capsule stays level), NOTE.note.25 (the heartbeat at real speed: the two-clocks line), NOTE.note.1 (the
  lamp) once per route, and, only under the fallback scale (a), V.note.3. NO scale value in a ride (1,000,000 / 310,000
  is not a whole number of um, and «мкм» is explained nowhere on route V). No ECG trace in a ride (F-210 (6)).

Calm, menu and skip during a ride (J.16 ruling 7):

- Calm press (any face button or the bar target) or "Back to menu": the glass closes by its fade at once and the ride
  stops under the closed glass. The calm panel adds V.calm.1 «Аялал зогслоо.»; on «Үргэлжлүүлэх» the student is back at
  the ride's still START, and nothing moves again until a new press: the caption offers «Явах» and «Цонхоор харах»
  again. After a calm view in a ride, the session's later rides are offered as fades (their caption then shows «Явах»
  alone, which starts the fade). This replaces UI-22's "replay from the first frame" for rides.
- Skip (two presses, rule 3): one world fade to the arrival; the step is logged `skipped`; the arrival question is still
  offered (the step's takeaway needs it); a second skip skips the question too.
- Taking the headset off mid-ride (F.3): the ride stops at once as in the calm view.
- Teacher controls: link preset `ride=fade` (J.16's name) turns every ride into its still alternative; the student menu
  has the same switch as an item (J.16); the teacher page offers it for one headset. Nobody is asked why. The route
  marker and the true-density moment stay on `ride=fade` (no motion of the student in either).

Scale of the rides (V.12 O-V3; bio R-6, S-11). Default (b), the one J.16 and bio V-3 both describe: the capsule has a
red cell's outline and EXACTLY a neighbour's size; the ride's world is drawn at M = capsule diameter / 7.8 um, computed
by the build with two significant figures (xr's diameter 2.4 m, UI-149: about 310,000×, «310 000×»). Each ride is entered and left by a world fade; the wall work after ride 1 (V4-01 to V4-03) and ride 2 (V5-03,
V5-04) happens at the built cell scale of Scenes 2-3 (20,000×) after one more fade, with the new value on the strip.
Fallback (a), if the new scale is too costly for sim, art or render: the rides use the built 20,000× artery and the
capsule is a generic capsule (bio V-3: "called a capsule only", its size factor stated by V.note.3, «{PN}» computed).

### V.6 The steps

Columns: "Line" = the English meaning of the page(s) and the row ids (Mongolian in SCRIPT sections 38-39). "Does" = the
single deliberate action that completes the step (rule 1: nothing completes by looking, waiting or being near). Every
step has the hint ladder of rule 2 (timers start at arrival in a ride step), "Skip step" (two presses), "Calm view" and
"Back to menu" (rule 3, F.1). Tiers as in the Conventions (SHORT = every route; MAIN = full lesson; DEEPEN = dropped by
the pace keeper). Routes: m = main (`route=full`), s = short (`route=short`), d = jury demo (`route=demo`); "form" = a
shorter form on that route.

| Step (tier) | Sees | Line (English; draft ids) | Does (completes the step) | Completes when | s | Routes | Skip puts | Comfort |
|---|---|---|---|---|---|---|---|---|
| **V0-01 (SHORT)** Fit check | The bright room from outside any capsule (D-045; the pod is shown only in rides, UI-149); the plinth still EMPTY (the body appears at V1-01, so no full panel of V0 stands in front of it, UI-151) | S0-01 rows unchanged | Choose the card with the matching number | as S0-01 | 60 (incl. putting the headset on; d 10) | m s d | as S0-01 | UI-95 |
| **V0-02 (SHORT)** Calm view | The glass opens on the bright room, the plinth empty | S0-03 rows unchanged (needed before the first ride) | Press a thumb button, then «Үргэлжлүүлэх» | as S0-03 | 20 | m s | as S0-03 | RC-12 |
| **V0-03 (SHORT)** Bat's story | Same (a full panel; the body is not yet in view) | V0-03.pan.1 = S0-04.pan.1 (Bat, the narrowing, invented people, help him explain) | "next" (one world fade: the body appears on the plinth) | `select(UI_Next)` | 15 | m s d | Shows the panel | - |
| **V1-01 (SHORT)** The body | L0: the see-through body model (G-187); the heart beats at 70 per minute at true size; the blood flows in every vessel as streaks, coloured by oxygen with its legend; the pulse light leaves both great arteries with each beat; lungs, faint ribs; the ECG-like trace on its screen beside the body (no note for it on this screen) | V1-01.cap.1: this is a see-through model of the human body; find a vessel where blood leaves the heart. Hint V1-01.h1.1 (find the vessel where the light leaves the heart; L-4); a vein pressed: V1-01.fbw.1. Strip (S-8) in turn: V.note.1a, V.note.1b, V.note.6, V.note.7, V.note.10, V.note.12; legend V.legend.1-2 standing | Aim + trigger on a great artery leaving the heart (aorta or pulmonary trunk: one target zone of 3 degrees or more at the heart's top; xr) | `select(Body_Artery_Exit)` | 30 | m s d | Outlines the aorta and shows V1-02 | Body 2 m away on its plinth; periodic motion only; the pulse light small in view |
| **V1-02 (SHORT)** Arteries out, veins back | The chosen artery outlined; the pulse light sweeps out along the arteries; the blood flows back in the veins | V1-02.fbr.1: with every beat the heart pushes blood into the arteries; veins bring it back to the heart (line 2 is 34: mark `none` or the explain layout, S-13). Strip adds V.note.11 (the trace) | "next" | `select(UI_Next)` | 15 | m s (not d: the presenter says it) | - | - |
| **V2-01 (MAIN)** Where does the heart muscle get its blood? | L0 with the locator ring round the heart; after the press on the heart ONE world fade to L1: the same heart in the body, closer (the whole body world enlarged by M; ribs and skin faint; heart about +7 degrees, UI-153); V.cap.1 with L1's M; beating, the coronary arteries on its surface; the trace normal | V2-01.cap.1 (look closer: press the heart); then V2-01.pan.1 + .ans.1-2 (prediction PV2; rule 7) | Aim + trigger on the heart (a still proxy, UI-151), then choose an answer | `select(Body_Heart) && predict(PV2)` | 25 | m | Fade to L1; logs "no prediction" | One press + one fade (UI-153); rate 70 |
| **V2-02 (SHORT)** Its own arteries | L2: one world fade from L1 on the step's first press (on s and d, which have no V2-01, entered here from L0 by V2-01.cap.1 and the press on the body's heart, one fade L0 -> L2); V.cap.1 with L2's M; the LAD as a red blood column in the front groove; after the press on the LAD, the territory it feeds is shown with the supply overlay and its legend; V.note.15 in the strip's turns while the streaks are slowed | V2-02.cap.1: find the vessel that runs down the front. Then V2-02.fbr.1 (m; line 2 is 40: `none` or the explain layout, S-13) or .fbr.2 (s, d): the coronary artery brings blood to the muscle | Aim + trigger on the LAD (digit marker 4 outlined from hint 2), then "next" | `select(Model_Heart_LAD) && select(UI_Next)` | 25 (s 25, d 23: with the heart press) | m s d (form) | Outlines the LAD, shows the feedback | Overlay steady, a legend, never colour alone |
| **V3-01 (SHORT)** Into the artery at 15 | L2, the LAD outlined; after the press the route marker (V.5, V.note.8 with the time value «Загвар») follows one red cell from the left ventricle through a drawn window of the outflow and the aortic root into the LAD - one trip per beat, repeated on 3-4 beats (S-1, R-5) - then ONE world fade to ride 1's still START pose in the LAD | V3-01.cap.1: when grandfather was 15, your age; imagine you have become as small as a red cell. Button V.btn.4 «Судсанд орох» (go into the artery) | Press «Судсанд орох» | `select(UI_Enter_Artery)` | 18 (marker 3-4 beats) | m s d | Marker skipped; fade to the START pose | The second zoom press of UI-153 (heart -> artery); the marker moves at the heart's scale, the student does not |
| **V3-02 (SHORT)** Ride 1, and the smallest neighbour | The still START pose at L4 (UI-145: the start target live after 1 s of stillness); ride 1 (V.5); the still stop; then three still picture cards drawn at one magnification (true size ratios, or the question has no true answer) | V.cap.1 «Өсгөлт {M}×» (S-6), then V.ride.cap.1 (the capsule is made up; a real red cell has no room for a person) with the buttons «Явах» / «Цонхоор харах»; it stands through the ride. After the stop (still at least 1 s) V3-02.pan.1 (which neighbour is the smallest?), fbw V3-02.fbw.1, fbr V3-02.fbr.1 (platelet: a small piece of a cell; it takes part in clotting) | Press «Явах» (cue, motion 1.0-1.5 s later) or «Цонхоор харах» (one fade to the stop pose); the arrival completes nothing; then choose the platelet card (rule 6), then "next" | `ride_arrived(1) && choose(UI_Card_Platelet) && select(UI_Next)` | 48 (ride 18) | m s d | Fade to the stop pose; shows .fbr.1 | UI-140 to UI-150; ride 1 has the lowest v / d of the lesson (UI-144); the cards are stills (RU-13) |
| **V3-03 (SHORT)** Real blood | Still in the lane; after the press the thinned view fills with touching red cells (a STILL true-density view, as S1-07's still form; the capsule packed among them), then back to the thinned view | V3-03.cap.1: press the «Бодит цус» button; V3-03.fbr.1 (in real blood the red cells almost touch) | Press «Бодит цус» (S1-07.btn.1; a press, not a hold), then "next" | `true_blood(on) && select(UI_Next)` | 15 | m s d | Shows the true-density still and .fbr.1 | Nothing moves in the true-density view; the still shell rule of UI-07 (fade within 0.5 m of the head) |
| **V4-01 (SHORT)** On the wall or in it? | W: docked at the wall at 20,000×, age 15; the lining below, unbroken | V.cap.1 «Өсгөлт 20 000×» as the first caption after the fade (S-6); then V4-01.pan.1 + .ans.1-2 (prediction PV4: over many years, where will fat build up? on the wall / inside the wall) | Choose an answer | `predict(PV4)` | 15 | m s d | Logs "no prediction" | - |
| **V4-02 (SHORT)** Ten years: fat goes in | The age dial in the control slot; during the run the blood is still haze (RC-11), tiny particles (enlarged, NOTE.note.14) pass through the unbroken lining and stay inside the wall | V4-02.cap.1 (S2-03.cap.1: «Секундэд {MO} сар», {MO} computed from THIS run's years and seconds, S-10; press the age dial, ten years forward); then V4-02.fbr.1 (you predicted ...; cholesterol passed into the wall and stayed; line 2 38: `none` or explain, S-13). Strip (S-8) in turn: NOTE.note.7, NOTE.note.5 / .14, NOTE.note.12 beside the age read-out | Dial step, then "next" | `dial(Cockpit_AgeDial) == 25 && select(UI_Next)` | 20 | m s d | Sets mark 25, shows .fbr.1 | Growing surface <= 5 deg/s, >= 1.5 m (RC-11); heartbeat rests while the dial runs |
| **V4-03 (SHORT)** Ten more years: white cells stay | A run: white cells stick to the lining over the spot, squeeze in, swallow fat and stay; a yellow streak inside the wall | V4-03.cap.1 (same caption, {MO} of this run, S-10); V4-03.fbr.1 (the white cell went into the wall, swallowed fat and stayed; this is a fatty deposit (plaque); line 2 33: `none` or explain, S-13). Strip V.note.4 (seen in mice; not filmed in a human artery) while they enter; NOTE.note.7, NOTE.note.5 / .14, NOTE.note.12 in turn (S-8) | Dial step, then "next" | `dial(Cockpit_AgeDial) == 35 && select(UI_Next)` | 20 | m s d | Sets mark 35, shows .fbr.1 | As V4-02 |
| **V4-04 (SHORT)** The cutaway at 45 | World fade to the cutaway (L3, 40×, one exhibit) at age 35 | V4-04.cap.1 (BIG «Өсгөлт 40×»; press the age dial twice); after the first run V4-04.fbr.1 (the deposit grew outward, so the vessel has almost not narrowed; a cap formed over it; L-5). Each run's label from its own years (S-10). Strip NOTE.note.30, NOTE.note.12 (S-8) | Dial step (35 -> 45) | `dial(Cockpit_AgeDial) == 45` | 25 | m s (not d) | Sets mark 45, shows .fbr.1 | U.4 cutaway rules (K raised in narrowed states, NOTE.note.30) |
| **V4-05 (SHORT)** Today, 65 | The cutaway runs to today: the throat 70-80 % narrowed (D-023), blood much faster in it | V4-05.fbr.1 (grandfather today, 65: his artery has narrowed; a narrowing does not mean a blockage). On `route=demo` (no V4-04, so the cap is not yet named) V4-05.fbr.2 instead (grandfather today, 65: his artery has narrowed; a cap formed over the deposit; S-5; "a narrowing is not a blockage" is still said by S5-05.pan.1 in V7-01). The run's label from its own years: 20 years (m, s) or 30 years (d), S-10. Strip NOTE.note.30, NOTE.note.12 | Dial step (45 -> 65), then "next" | `dial(Cockpit_AgeDial) == 65 && select(UI_Next)` | 20 | m s d (d: one press 35 -> 65, V4-04 not shown) | Sets mark 65, shows .fbr.1 | As V4-04 |
| **V4-06 (DEEPEN)** The stairs | World fade to L2 (the in-body heart; V.note.13 standing with the locator ring at the place; the body never moves); the heart pad's stairs target; heart, sound and trace to 100 per minute and back; trace shape unchanged | S0-07.cap.2; then S0-07.fbr.2 lines 2-3 (on the stairs the heart requires more blood; the narrowed artery could not deliver all of it); then V4-06.pan.1 (that is why grandfather's chest hurts when he climbs; a narrowing is not a blockage). Legend ROOM.call.1-2; V.note.12 once in the visit | Press the stairs target, then "next" twice | `select(UI_Heart_Stairs) && page == last` | 30 | m | Shows the stairs state and the last page | 100 per minute, about 8 beats up and 12 down (F-188); the overlay never pulses; one driver for heart, sound and trace |
| **V5-01 (SHORT)** What if the cap cracks? | The cutaway at today | STEP.ttl.3 + S3-01.pan.1 (doctors try to prevent it; let us see in a model; a clot forms; nobody is in pain). Buttons S3-01.btn.1 «Энд үзэх» (ride 2) / .btn.2 «Зургаар үзэх» (the diagram version V5-91, private) | Press either button | `select(UI_S3_Here) \|\| select(UI_S3_Diagram)` | 15 | m s d | Fade to the shoulder station, then V5-02's question | RC-15 (announced); the private choice of F.5 |
| **V5-02 (SHORT)** Ride 2, and P3 | Ride 2's still START pose in the LAD at 65, upstream, the wall unbroken (entered from V5-01 by one fade); ride 2 (V.5); the still stop; then one world fade to the deposit's shoulder at 20,000× (the cap side-on at 3 m or more) | V.cap.1 «Өсгөлт {M}×» (S-6), V.ride.cap.1 with «Явах» / «Цонхоор харах». At the shoulder S3-02.pan.1 + S3-02.card.1-3 (P3: what sticks to the crack first?) | Press «Явах» or «Цонхоор харах»; after the stop "next" (one fade to the shoulder); then choose a card | `ride_arrived(2) && select(UI_Next) && predict(P3)` | 38 (ride 16; d: no ride, a fade, 12) | m s d (form) | Fade to the shoulder; logs "no prediction" | UI-140 to UI-150; no narrowing in the ride (UI-141, bio V-10); the deposit's slope rises into the world window (UI-17 (c)) |
| **V5-03 (SHORT)** The crack | After a 2 s cue (sound and a drawn mark at the cap's edge), the cap cracks at its edge, the fatty core meets the blood, platelets stick at the crack and change shape | V.cap.1 «Өсгөлт 20 000×» as the first caption after the fade (S-6); V5-03.fbr.1 (you predicted ...; the cap cracked and platelets stuck to the crack; line 2 40: `none` or explain, S-13). Strip NOTE.note.19 during the tear, STRIP.fld.time.8 | "next" (after the stage) | `stage_done(V5-03) && select(UI_Next)` | 25 | m s d | Cracked state with platelets, shows .fbr.1 | Rupture >= 3 m, side-on, cue >= 2 s (RC-15) |
| **V5-04 (SHORT)** The clot blocks it | The time dial; a replay: fibrin threads, red cells caught, the clot turns red and closes the channel; nothing moves beyond it | S3-05.cap.1 (press the dial again); V5-04.fbr.1 (fibrin and red cells were added, the clot turned red; the artery is blocked). Strip «{R}× хурдан» (STRIP.fld.time.5), NOTE.note.21 | Dial step, then "next" | `dial(Cockpit_TimeDial) == blocked && select(UI_Next)` | 25 | m s d | Blocked state, shows .fbr.1 | The clot grows away from the student; replay <= 12 s (rule 4) |
| **V5-05 (SHORT)** The heart attack | World fade to L2 (never L0: the whole body is never in view in state (c)) in state (c): the muscle beyond the block barely contracts, never bulges, the overlay shows the shortfall with its legend (never a tissue colour change); the rest beats at 70, one steady rate (F-164); the LAD as a blood column, the plug at the throat (the V.9.7 sequence under «Загвар», or the finished state after the fade); beyond the clot the LAD's streaks stop, its colour unchanged; the trace shows the simplified ST elevation, already present | V5-05.cap.1 (in the model: the heart after the blockage; select the heart); V5-05.fbr.1 (beyond the blockage the muscle lacks blood, so it dies: a heart attack (infarction); S-3, L-6); V5-05.fbr.3 (a heart attack can also happen without such a clot; during a heart attack the heart usually keeps beating; D-040). Strip NOTE.note.33 every other turn, V.note.14 and the overlay legend between; V.note.12 once | Aim + trigger on the heart (`Model_Heart_Patient` keeps its name; the target is the in-body heart at L2), then "next" twice | `select(Model_Heart_Patient) && page == last` | 25 | m s d | State (c), shows .fbr.2 | No gore; the region does not bulge (F-189); calm panels carry CALM.pan.5 from V5-04 to the end of V6-02 |
| **V5-06 (DEEPEN)** The teacher's step 4 | World fade to the cutaway; the time dial with two picture marks | STEP.ttl.4 + S3-12.cap.1, .fbr.1, .cap.2, .fbr.2 (as U.5 S3-12 and U.15; .pan.1 not shown) | Dial step, "next", dial step, "next" | `dial(Cockpit_TimeDial) == mark 2 && page == last` | 35 | m | Healed, thicker deposit; shows .fbr.2 | As U.5 S3-12 |
| **V6-01 (SHORT)** The balloon | World fade (from the body, or from V5-06's cutaway) to the cutaway, blocked, the wire already in place | C2-01.pan.3 (next you will see how doctors open a blocked artery); V6-01.cap.1 (BIG «Өсгөлт 40×»; hold the button to inflate the balloon); S4-04.fbr.1 (the clot and the deposit were pressed against the wall); on m and s then S4-04.cap.3 (a real balloon is usually inflated 15-30 s; S-9). Strip STRIP.fld.time.7 «Товчилсон» | "next"; hold «Хийлэх» (S4-04.btn.1; at most 5 s; `tap=1` makes it press-start, press-stop) | `select(UI_Next) && balloon_inflated` | 25 | m s d | Pressed state, shows S4-04.fbr.1 | UI-67 holds |
| **V6-02 (SHORT)** The stent | The balloon with the stent on it at the narrowing | S4-05.pan.1 as a caption (the stent's first use); V6-02.fbr.1 (the stent stays and holds the artery open). The balloon deflates and withdraws by itself (an authored run of at most 3 s) | Hold «Хийлэх» | `stent_placed` | 15 | m s d | Stent in place, shows .fbr.1 | As V6-01 |
| **V6-03 (MAIN)** Ride 3, and what stays | The cutaway after the stent; then ride 3's still START pose downstream of the stent; ride 3 (V.5); the still stop; then one world fade back to the cutaway; no ECG trace in view (F-210 (6)) | V6-03.cap.1 (the blood flows again; let us flow along with the blood) with «Судсанд орох»; V.cap.1 «Өсгөлт {M}×» (S-6), V.ride.cap.1 with «Явах» / «Цонхоор харах»; back at the cutaway V.cap.1 «Өсгөлт 40×», V6-03.fbr.1 (the clot and the deposit were pressed into the wall and stayed; the stent opens only this one place; line 2 35: `none` or explain, S-13) and V6-03.fbr.2 = S4-06.pan.2 (in this story the artery opened completely; in real life not always) | «Судсанд орох»; «Явах» or «Цонхоор харах»; after the stop "next" (fade back); "next" twice | `ride_arrived(3) && page == last` | 40 (ride 15) | m; s form (no ride: the two pages at the cutaway, 15) | Back at the cutaway, shows .fbr.2 | UI-140 to UI-150; no stent, deposit or clot seen from the capsule |
| **V7-01 (SHORT)** Back to today | World fade to L2, the in-body heart today (state (a) at rest; V.note.13 standing with the locator ring at the place; trace normal); NOTE.note.33 gone; L2's M on the strip (the panel's title row holds STEP.ttl.5, so V.cap.1 is not drawn as its BIG line: UI owner to confirm, else V.cap.1 as its own caption before the panel); V.note.12 once | STEP.ttl.5 + S5-05.pan.1 (the "what if" model is over; today his artery is narrowed, not blocked) | "next" | `select(UI_Next)` | 12 | m s d (bio V-18) | Shows the panel | - |
| **V7-02 (SHORT)** Do not wait: call | L2, the in-body heart at rest above the panel (O-V9); V.note.13 standing | S5-02.pan.1, .ans.1-3 (a 50-year-old's chest hurts, cold sweat: what do you do first?), then S5-02.fbr.1 (do not wait; call at once: {EMERGENCY_NUMBER}) | Choose any answer, then "next" | `choose(UI_Ans_*) && select(UI_Next)` | 25 | m s d | Shows S5-02.fbr.1 | - |
| **V7-03 (MAIN)** Bat's advice: three rules | L2; four picture cards (smoking, salt, exercise, heredity with a drawn lock) | S5-03.ttl.1 + V7-03.pan.1 (Bat is 15, your age; press the three cards and read the advice); a pressed card turns and its line replaces the panel lines: V7-03.fbr.1-3; the locked card shows V7-03.fbr.4 and completes nothing | Press the three switchable cards (any order), then "next" | `cards_turned == 3 && select(UI_Next)` | 30 | m | Turns the three cards | Cards never show Bat smoking (U.2 item 9) |
| **V7-04 (SHORT)** Explain it in class | L2; the log page; at «Дуусгах» one world fade to L0 (the whole body, «1×») for the finish panel (a caption-sized panel) | S5-04.pan.3 (in class: write three prevention rules and advise someone at home); the log page 1 (predictions PV2, PV4, P3 beside what was seen, S5-04.call.1-3); "what we simplified" pages optional (S5-04 pages, LOG.simp.*, plus the V notes); S5-04.pan.2 | "next", then «Дуусгах» (NAV.btn.4) | `select(UI_Finish)` | 25 (d: log page 1 only, 8) | m s d (form) | Shows the finish panel | - |

Caption layouts (bio S-13; UI_RULES J.10 ruling 9): the feedback rows whose line 2 is longer than about 29 beside a
«Дараах» button - V1-02.fbr.1, V2-02.fbr.1, V4-02.fbr.1, V4-03.fbr.1, V4-04.fbr.1, V4-05.fbr.1, V4-05.fbr.2, V5-03.fbr.1,
V5-05.fbr.1, V5-05.fbr.3, V6-03.fbr.1 - are shown in the explain layout (the full panel with «Дараах» below the lines).
Proposed SCRIPT section 18 mark for each: `none` (for biomedical-content-expert to enter; the tool copies V marks once
they are in the table). The u02 skeleton already shows them so.

No ECG trace in view in any ride, at the wall (W) or on the cutaway (L3), or during the clot replay (bio D-040 ruling 3,
F-210 (6)); it shows only at L0, L1 and L2.

Bridges and the diagram (no new strings): V5-90 (`s3=skip`, teacher): S3-90.pan.1, .pan.2 at the cutaway in place of
V5-01 to V5-06, 20 s; V5-91 (the private diagram choice in V5-01 or on the calm panel): S3-91.pan.1-.pan.4 in place of
V5-02 to V5-04 (no ride 2), about 35 s, then V5-05 as usual.

Driver-method lengths are not estimated here (characters / 15 + 1.5 s per press + the authored seconds of the rides and
runs): the build's driver run gives them in Wave B, and the class stopwatch (DC-033 for route V) decides.

### V.7 Routes and timing (design targets; nothing measured)

| Route | Steps | Design s | Against | Note |
|---|---|---|---|---|
| Main (`route=full`, `u02=1`), DEEPEN offered | 29 | 736 = 12:16 | wrap-up 14:00 (V.9), owner's 12-15 min | V0 95, V1 45, V2 50, V3 81, V4 130, V5 163, V6 80, V7 92; 3 rides, 49 s of motion; about 13 world fades |
| Main, the pace keeper's DEEPEN dropped (V4-06, V5-06) | 27 | 671 = 11:11 | same | a student 60 s or more behind at the V4 or V5 boundary |
| Short (`route=short`, station rotation) | 25 | 576 = 9:36 | a 12-minute round: about 45 s on, 40 s off, 59 s slack | no V2-01, V4-06, V5-06, V7-03; V6-03 without ride 3 (15 s); V0-01 at 45 s; rides 1 and 2, the true-density moment |
| Jury demo (`route=demo`) | 21 | about 340 = 5:40 | "about 5 minutes" (O-V7) | V0-01 10, V0-03 10, V1-01 22, V2-02 23 (with the heart press), V3-01 12, V3-02 41 (ride 1), V3-03 12, V4-01 12, V4-02 16, V4-03 16, V4-05 14 (one press 35 -> 65), V5-01 12, V5-02 12 (no ride), V5-03 20, V5-04 20, V5-05 18, V6-01 20, V6-02 12, V7-01 10, V7-02 20, V7-04 page 1 8; the presenter shows the calm button and says "arteries out, veins back" |
| Jury demo without V6 (`route=demo5`) | 19 | about 308 = 5:08 | a 5-minute slot (for a strict 5:00, V4-01 leaves the demo: 296 = 4:56) | keeps every V-18 item: ends with today, the call and the log page |
| Main with `s3=skip` | 24 | 593 = 9:53 (V5-01 to V5-06, 163, replaced by V5-90, 20) | - | no ride 2; V6 continues at the cutaway |
| Main with the diagram version of V5 | 27 | 683 = 11:23 (V5-02 to V5-04, 88, replaced by V5-91, 35) | - | no ride 2 |
| Main with `ride=fade` - THE SHIPPED FORM until DC-UI-30 passes | 29 | about 693 = 11:33 (each ride replaced by a fade of about 2 s: -43 s); 628 = 10:28 without DEEPEN | wrap-up 14:00 | same lines, questions and presses; marker and true-density moment kept |

Where the main route sits: 11:11-12:16 of design targets for a mid-pace student (10:28-11:33 in the fade form). Students
slower than the design pace (an assumption of about a quarter slower, to be replaced by the pilot's numbers) reach
about 14:00-15:20; the wrap-up
at 14:00 catches the slowest before the call. If the class stopwatch shows the main route over 14:00 for the median
student, the cuts are, in this order: (1) V6-03 to its short form (ride 3 out, -20 s); (2) V2-01 out (the prediction
moves to the worksheet, -20 s); (3) V4-04 folded into V4-05 as on the demo (-25 s). Ride 1, V3-03, V4-01 to V4-03,
V5-01, V5-03 to V5-05, V7-01 and V7-02 are never cut (bio V-8, V-18).

Presses on the main route (counted from the "Does" column, DEEPEN included): about 57, of which 3 predictions, 4
find-or-choose identifications (V1-01, the heart in V2-01, V2-02, V3-02), 1 true-density press, 1 call question, 3 rule
cards, 5 dial steps (7 with V5-06), 2 holds, 2 artery entries, 3 ride starts; the rest are "next" and the fit check.

### V.8 Update 01: what is kept and what is cut on route V

| Update 01 piece | On route V | Reason |
|---|---|---|
| E-003 heart (D-034) | KEPT: inside the body only, at L0, L1 and L2 (no separate large heart, D-040) | The owner's beating heart; one heart model for everything |
| Cutaway at 40× and its states (U.4) | KEPT: V4-04, V4-05 (45, 65), V5-01, V5-06, V6-01, V6-02 | The only place the whole deposit, the outward growth and today's narrowing are seen at once; Scene 4's model since D-024 (3) |
| The two hearts side by side, the gauges, the heart pad's labels and cross-cut | CUT as steps; the body's heart shows states (a), (b), (c) at L2 only. The stairs stay as V4-06 (DEEPEN) | One heart in the body is the owner's picture; the comparison and the gauges are reading load; the U.4 states are reused |
| S0-07 rest and stairs with P0h | Stairs reused as V4-06 (DEEPEN), no P0h | "A narrowing is not a blockage" is said at V4-05 on every route; the stairs explain the grandfather's pain for those with time |
| Magnifier lens (S0-09, S2-11) | CUT on route V (stays in the code for `u01=1`) | The rides give the cell scale directly; the lens duplicates it and adds a tool; open question O-V5 |
| «Бодит цус» stand (S0-09), S1-07 true density | S1-07 KEPT as V3-03 (a press, still view; every route with a ride, bio V-8); the cutaway stand is cut | The thinned ride is approved only with a true-density moment (F-148, science review SH-01) |
| Dial descent S0-06, P0 (S0-05) | CUT: world fades body -> heart -> artery, the value on the strip | Four presses and a page of micrometres for one idea; D-036 asks zoom by fades |
| Scene 1 scan tasks S1-01 to S1-09 | CUT; ride 1 and one size question (V3-02) carry LO2 in part | The owner's "too complicated"; LO2's full classification moves to the worksheet (A2 / B2); "the white cell is the rarest, about 1 for 700" is taught in the class discussion (bio S-12, TEACHER_GUIDE 0.5) |
| S2-04 "be the white cell" game | CUT; V4-03 shows it as a watched run | The ride is the new embodiment; one embodiment per lesson is enough for 12 minutes |
| S2-02 P2 (lumen after 30 years) | REPLACED by PV4 (on or in the wall?), the teacher's own misconception (correction row 2); outward growth said at V4-04 | The sharper and simpler contrast |
| S3-03 scan of an activated platelet, S3-04 pale clot, S3-06 muscle clock and P3b | CUT; the crack and the clot are watched (V5-03, V5-04); the time idea is the call (V7-02); "the sooner it is opened, the more muscle is saved" is taught in class (bio S-12, TEACHER_GUIDE 0.5) | Reading load; the minutes of F-114 need the "animal experiments" sentence, too long for route V; the teacher guide keeps it |
| S3-11 the hearts after the blockage | KEPT as V5-05 on the body's heart (at L2 only; never L0) | The consequence for the heart is the mission's second half |
| S3-12 step 4 (fragment, healed crack) | KEPT as V5-06, DEEPEN (was MAIN, ruling L-1); always in the class (paper model, worksheet B4 г) | The teacher's step 4 stays in her lesson; in 12 minutes it is the first thing to give back to the class |
| S3-91 diagram version, S3-90 skip bridge | KEPT (V5-91, V5-90) | Sensitivity (F.5, RC-16) |
| Calm pauses C1-01, C2-01 | CUT | Flow is on screen far less than 10 minutes (RC-13); the calm view is always one press away |
| Scene 4 S4-01 angiogram, S4-02 wrist, S4-03 wire, S4-06 hearts after the stent, S4-07 P4b, S4-08 recap, S4-09 / S4-10 | CUT; V6 keeps balloon, stent and the two honest takeaways | Extension content (LO6); the wire is already in place; "the deposit stays" and "not always" are said as lines |
| S5-05 build the model | CUT from the headset; the class builds the teacher's paper model in step 5 (TEACHER_GUIDE) | 65-90 s and five presses; the paper model is the same retrieval with hands, and the owner wants the class discussion longer |
| S5-03 two life paths run | CUT; the cards stay as three rules (V7-03) | The run takes 35 s and needs the F-097 label; the three rules are the teacher's step 5 |
| S5-02 the call, S5-04 log with the class task | KEPT (V7-02, V7-04) | The life message; the bridge to the class |
| Scene recaps (rule 8: S1-09, S2-08, S3-07, S4-08) | CUT on route V; each step's feedback line is the takeaway; the log page shows the three predictions | The class step 5 is the recap |
| Story card S0-04 page 1 | KEPT unchanged (V0-03) | Reviewed; carries "invented people" |
| Model room, table, logo poster | REPLACED by the bright room and the body (art, xr; D-036 items 4-5) | Owner |

### V.9 Rules of the Conventions that change on route V

1. Rule 8 (a recap at the end of Scenes 1-4) does not apply; every step's feedback is its takeaway (V.8).
2. Calm pauses: none (V.8). Rule 4 (calm view) holds, with the ride exception of V.5.
3. Wrap-up and stop: the route's own presets `last=14` (wrap-up at 14:00 of headset time) and `stop=16`; the teacher
   can lower them (UI-28); the 28 / 30 limits stay the absolute maxima. The wrap-up order of the Conventions holds: if
   V7-02 (the call) has not been reached, it is offered, then V7-04.
4. Pace keeper: a student 60 s or more behind the cumulative design time at the V4 or V5 boundary gets that moment
   without its DEEPEN step (V4-06, V5-06). It never drops a ride (the student can choose the window instead), a
   prediction or anything in V4.
5. EXTRA steps: none on route V (no student waits idle in 12 minutes).
6. Rule 9 (label strip) holds; route V adds the notes and the legend of SCRIPT section 38.1 and 39.1 (bio's working text
   of Simplifications 50-55 among them) and uses the room values of U.4 / UI-121 at the cutaway, L1's and L2's computed M
   (F-200 D-040 clause), 1× at the body (1.70 m, a real adult height; bio V-13, V-19, R-12), and the ride's
   computed M and K. In the body view the notes take turns (V.4 body bullet: pulse light, streaks, far more vessels,
   thin vessels thickened, sounds, the model label; the trace from V1-02); none disappears (bio V-18). V.note.2 is not
   used on route V (V.note.6 instead).
7. Rule 2 (hints) holds; in a ride step the timers start at the arrival.

### V.10 Learning outcomes on route V

LO1: V2 (taught), worksheet B1 (checked); the body (V1) is grade 8 revision, worksheet A1 б / B1 б. LO2: V3-02 (the platelet; red and white cells seen in the ride and in V4-03),
worksheet B2. LO3: V4-01 to V4-05 (and V4-06), worksheet B3, B part 1 boxes 1-2, the class paper model. LO4: V5-03 to
V5-05 (and V5-06), worksheet B4, B part 1 boxes 3-4. LO5: V4-05 (narrowing is not blockage), V7-02, V7-03, worksheet B5
and B part 2. LO6: V6. The mission sentence stays measured by the open question B6 (part E), not by a click.

### V.11 Notes for the other owners

- biomedical-content-expert: DONE (round 2 and the D-040 re-ruling, SCRIPT 38-39). Was: round 2 on the lines draft (its open questions 2-5 and 7; 1 and 6 settled by the V02
  plan review); whether this part applies V-1 to V-20 as ruled (the body is nobody and never carries the "what if";
  the route marker; rides near the wall, no narrowing in view; V3-03; V-18 on the demo); the split forms of the
  two-sentence labels; the heart-position line of V-15 if the art shows the apex (not used as a student line here).
- xr-interaction-engineer: UI_RULES part V (a2b831b) against V.5 and V.6 (tell the main session where they still
  differ); the body's target zones (V1-01: the arteries at the heart's top; V5-05: the heart); the cutaway and the
  in-body heart at L2 one at a time in front of the body; ride 3's start pose downstream of the stent (UI-141: no plaque within 20 m ahead); the read
  pages of V7 (S5-05.pan.1, S5-02, the rule cards, the log are full panels in front of the body, which J.16 asks to
  avoid: default, the body dims behind them, O-V9); the badge question of V.3; `last=14`, `stop=16`.
- D-040 additions (bio ruling 5 item 14, follow-up: L2): art - ribs 1-10 (F-211), the ECG panel look (no alarm
  colours, no numbers, no grid labels, constant sweep in seconds), L1 / L2 as the whole world enlarged, the body's lower
  parts faded above the floor, the window of the outflow and root at L2, the locator rings, the LAD blood column and
  plug (V.9.7); xr - L1 / L2 placement of the heart and panels (O-V9 now "below the in-body heart at L2"), the ECG panel
  position (beside, never on, the body), the target `Model_Heart_Patient` on the in-body heart; sound - no monitor beep,
  the trace is silent; sim - the trace on the one driver (P, QRS, T order; ST raise in (c) only; rate ramp on the
  stairs); qa - replaces "the 'what if' never on the body" with: story states only at L2 (persisting at L1), never at
  L0; NOTE.note.33 present in every (c) frame; V.note.13 in V4-06 and V7; the trace never flat (also in calm), absent in
  (c) reopened and (d), not in rides, wall or cutaway; L1 / L2 scale the whole body world uniformly.
- cell-lookdev-artist: the capsule as a red cell's rim; the body by bio V-1, V-2, V-13 to V-16 (colour by oxygen with
  the legend, a continuous stream, the pulse light in arteries only, a closed loop, lung outlines, thickened thin
  vessels, the heart at true size); the route marker at L2 through a window of the outflow and root; the in-body heart at L2
  with the LAD and its territory overlay; the ride lane near the wall (about 10-100 um from the lining; lining cells, neighbours as large as the capsule); the true-density
  still of V3-03 at the ride scale; the bright room.
- hemodynamics-sim-engineer: the ride as a reference frame moving with the local flow in the near-wall lane (bio F-208:
  neighbours keep pace and drift slowly by shear; K computed from the same constants) at the ride scale of V.5
  (default (b)); the route marker's timing (out with a contraction, into the coronary opening as the heart relaxes); the age runs 15 -> 25 -> 35 inside and 35 -> 45 -> 65 on the cutaway
  (F-153 amended: two inside runs of ten years, then 10 and 20 years on the model).
- quest-render-engineer: the body (see-through, vessels, pulse light, ribs, lungs) with the E-003 heart in it, L1 / L2
  as the body world enlarged, the ECG panel, the cutaway, the 20,000× wall, and the ride scale in one session, inside D-016; no lens on route V.
- sound-designer: the body's heartbeat at real speed on the one cycle driver; a calm ride sound that never pulses with
  the heartbeat (bio V-9, F-152) and is silent in the calm view; the cue 2 s before the crack (RC-15); nothing for the
  stairs except U.10 N-8.
- qa-verifier: audit hooks `ride_arrived(n)`, `true_blood(on)`, `select(Body_*)`, `select(Model_Heart_Patient)`, the
  V-18 list present on every route (the call, "invented people", the "what if" frame, today at the end, the labels, the
  skip), the D-040 list in the first bullet, the ride's limits (`audit:rig-static` stays strict for
  `Player` and `Cockpit_Root`; only `Ride_Root` may translate, only inside a ride step, along one axis, UI-140), every V step reachable and skippable, the route
  totals of V.7 by the driver.

### V.12 Open questions (defaults taken under D-008; nothing waits)

- O-V1 (owner) Main route 11:11-12:16 of design targets for a mid-pace student (10:28-11:33 while rides are fades).
  Default: keep it short; the slack serves the slow students (V.7). Alternative: give back the two-hearts comparison or the
  lens as EXTRA for students who are ahead.
- O-V2 (owner, teacher) Step 4 (S3-12) is DEEPEN on route V. Default: yes, and the class does it with the paper model.
- O-V3 (owner, xr, art, sim, render) The rides' scale: default (b), the capsule has a red cell's outline and exactly a
  neighbour's size, M = capsule diameter / 7.8 um, computed (2.4 m: about 310,000×; bio V-3, R-6, S-11, J.16); fallback (a),
  the built 20,000× artery and a generic capsule with its size factor stated by V.note.3 (V.5). The capsule's diameter
  is xr's and art's (bio open question 1).
- O-V4 (xr) Facing during a ride: SETTLED by UI_RULES J.16 ruling 3 (forward).
- O-V5 (owner) The magnifier lens is not on route V. Default: cut; it stays on `u01=1`.
- O-V6 (UI owner) The badges STEP.ttl.1 and .2 as BIG lines (V.3). Default: yes if UI_RULES allows, else dropped on
  route V.
- O-V7 (owner) The jury demo is about 5:40 (`route=demo`) or 5:08 (`route=demo5`, without V6; 4:56 without V4-01);
  both keep every V-18 item. Default: `route=demo5` for a strict 5-minute slot, `route=demo` otherwise.
- O-V8 (teacher) Is the worksheet's B4 г (the healed crack) still scored when V5-06 was dropped? Default: as the W-2
  rule of the worksheet key: only if the class built step 4 on paper.
- O-V9 (xr) Body steps are task steps with captions (UI-151). Default taken: V0's full panels stand before the body
  appears (the plinth empty until V1-01); every full panel after V1 (V2-01 at L1, V7-01 to V7-04 at L2) stands at L1 / L2,
  below the in-body heart (UI-153: the heart about +7 degrees, grown away from the caption). xr to confirm that a full
  panel there leaves the heart in view; otherwise V7-02 to V7-04 go to a closed-glass reading view.
- O-V10 (teacher, bio) «капсул» (G-197, provisional) for the red-cell-shaped cockpit of route V, «бүхээг» kept for the
  Update 01 cockpit; one vehicle word for the whole lesson if the teacher prefers (G-197 alternative).

### V.13 Reviews owed for this revision

| Reviewer | What |
|---|---|
| biomedical-content-expert | V02-lines-draft.md round 2 (35 rows of new wording, 10 rows of the expert's own working text to confirm in their fitted form); the science of every "Sees" cell of V.6; V.8 (no science lost that a student line still needs); the teacher guide's part 0 and the worksheet's new item 1 б |
| xr-interaction-engineer | V.5 against UI_RULES part V (calm and skip in a ride, `ride=fade`, the ride scale), V.4 (fades, one exhibit at a time), V.9 items 3-4, the targets of V1-01 and V5-05 |
| quest-render-engineer | The body + heart + cutaway + cell scale in one route inside D-016 |
| qa-verifier | Completion conditions of V.6 machine-checkable; V.7 arithmetic; every reused id exists in SCRIPT |
| biomedical-content-expert (Wave C) | The bio re-check of the built L0 / L1 / L2 views, the trace in all states and the ribs (D-040 ruling 5 item 16) |

### V.14 Built on route V (T-008 Wave B2, 2026-12-08; desktop and emulated XR only, nothing on a headset)

The steps are scripted in `src/scenes/u02-lesson.js` on the world of `src/scenes/u02-world.js` (core body room, level
controller, ride controller, age and replay dials; art body, flow, pod, ride wall, cutaway; sim cardiac driver, LAD
story, ride neighbours, cutaway blood; render environments per level; audio per level). Each step completes by the
student's own input; the condition as wired (event names of the engine):

| Step | Completes when (as built) | Place | Not yet as V.6 says |
|---|---|---|---|
| V0-01, V0-02 | S0-01's and S0-03's own scripts (fit card; calm by a thumb button, then «Үргэлжлүүлэх», «Дараах») | room, plinth empty | - |
| V0-03 | `press(next)`, then one world fade: the body appears, the beat goes live at its heart | room -> L0 | - |
| V1-01 | `select(Body_Artery_Exit)` (find page; the ring at hint 2) | L0 | no vein target, so V1-01.fbw.1 is never shown |
| V1-02 | `press(next)`; V.note.11 joins the strip turns from here | L0 | - |
| V2-01 | `select(Body_Heart)` -> one fade L0 -> L1 (a press: one level) -> `press(pv2-*)` (PV2 logged) | L0, L1 | V.cap.1 at L1 (the question layout has no BIG line; the strip shows «2,5×») |
| V2-02 | m: `select(Model_Heart_LAD)` at L1 -> one fade -> L2, `press(next)`; s, d: `select(Body_Heart)` at L0 -> one fade L0 -> L2, `select(Model_Heart_LAD)` at L2, `press(next)` | L1/L0, L2 | the LAD territory overlay after the press (the sim shows it only when blocked) |
| V3-01 | `press(enter-artery)` «Судсанд орох» -> one fade to ride 1's START | L2 -> L4 | the route marker (no art piece) |
| V3-02 | `press(ride-go)` «Явах» or `press(ride-window)` «Цонхоор харах» (both one fade while RIDE_MOTION_APPROVED is false), `ride arrived`, `press(card-platelet)` (one scale: red 7.8, white 7, platelet 3.6 um; a wrong card shows V3-02.fbw.1), `press(next)` | L4 | the ride page is the full panel (two buttons) |
| V3-03 | `press(true-blood)` «Бодит цус» (sim setTrueDensity: the still view, 1/1 on the strip), `press(next)` on V.note.9 | L4 | - |
| V4-01 | `press(pv4-*)` (PV4 logged) | L3 (cutaway at 15) | W (20 000×) not composed: asked at the cutaway |
| V4-02, V4-03 | `agedial` to 25 / 35 (one run of 6 s, {MO} = 20 of THIS run), run end, `press(next)` | L3 | the inside of the wall at 20 000× (W) |
| V4-04 | `agedial` to 45, run end, `press(next)` on V4-04.fbr.1 | L3 | - |
| V4-05 | `agedial` to 65 (m, s: 20 years, {MO} 40; d: 35 -> 65, {MO} 60) under S2-03.h1.1, run end, `press(next)` | L3 | - |
| V4-06 | `press(stairs)` (UI_Heart_Stairs, control slot), 4 s of the climb, `press(next)` twice | L2, state today + stairs | - |
| V5-01 | `press(s3-here)` or `press(s3-diagram)` (divert to V5-91); the "what if" frame (NOTE.note.33) from here to V7-01 | L3 | - |
| V5-02 | m, s: ride 2 as V3-02, `press(next)`, one fade to the cutaway; all: `press(p3-*)` (P3 logged) | L4 -> L3 | the shoulder at 20 000× |
| V5-03 | a 2 s cue, the crack and the pale clot on the cutaway, `press(next)` | L3 | at 20 000×; NOTE.note.19 |
| V5-04 | `replaydial` mark 3 (the red stretch, 12 s, «{R}× хурдан» from the sim's REPLAY), run end, `press(next)` | L3 | - |
| V5-05 | `select(Model_Heart_Patient)` on the in-body heart at L2 (proxy `Model_Heart_Patient_L2`; the V.9.7 sequence plays under «Загвар»; raised ST on the trace; the supply legend), `press(next)` twice | L2, blocked | V.cap.1 (V5-05.cap.1 has two lines: the BIG line would drop line 2) |
| V5-06 | `press(next)` four times | L3 | the two-mark time dial |
| V5-90, V5-91 | `press(next)` / `press(continue)` through the bridge or the four drawings | L3 | - |
| V6-01 | `press(next)`, hold the balloon button 3 s (`tap=1`: one press), `press(next)` (m, s: twice) | L3, wire -> balloon | the 40× catheter tools (states only) |
| V6-02 | hold the balloon button, the stent, 2.5 s, restored, `press(next)` | L3 | as V6-01 |
| V6-03 | m: `press(enter-artery)`, ride 3 as V3-02, `press(next)`, one fade back; all: `press(next)` twice | L4 -> L3 | - |
| V7-01 | `press(next)` | L2, today | V.cap.1 (the title row holds STEP.ttl.5) |
| V7-02 | `press(case-*)`, `press(next)` | L2 | - |
| V7-03 | three cards turned (`press(risk-1..3)`; the locked card shows .fbr.4 and completes nothing), `press(next)` | L2 | - |
| V7-04 | m, s: `press(next)`; `press(finish)` «Дуусгах» -> one fade to L0; the end panel carries «Өсгөлт 1×» | L2 -> L0 | the log page |

The monitor stands from V0-01 on (D-045: on the still UI frame, 1.70 m); its trace appears with the body (V1-01), runs on the one cardiac driver (faster
on the stairs, the raised ST only in V5-05) and is absent at L3 and L4. Pages with their own button (V3-01, V3-03, V6-03,
the ride page) use the explain layout (SCRIPT 18 marks them `none`).
Presets as built: `ride=fade` (core's preset, applied at boot), the menu switch «Капсулаар аялах» (V.menu.1),
`last=` (default 14) and `stop=` (default 16) minutes of headset time: from `last` on only V7-02 and V7-04 are offered;
at `stop` the running step is skipped and the stop panel shows. The strip: L0 «1×», L1 / L2 the body world's built
factor at two figures, time «Бодит хурд» at L0 and «Загвар» at L1 / L2 (the streaks are slowed, V.note.15) or while the
LAD sequence plays; L3 «40×», «1 м=25 мм», the run's «Секундэд {MO} сар», the replay's factor; L4 «310 000×», no scale
value, «{F}× удаан» (K 2 200, NOTE.note.23 in the turns), «1/{N}» (32 at p50; «Зогссон» and 1/1 in the true-density
view). Notes take turns per page (UI-48).

Open from the build (for the owners named):
- bio + xr: L1's built factor is 2.5: «2,5×» on the strip and in V.cap.1 keeps bio ruling 4's two significant figures
  but breaks SCRIPT R-5 (no decimal on screen); the whole number «3×» would be 20 % off. Either a whole L1 factor (xr's
  solver) or a ruled decimal comma.
- xr / UI (O-V9): in the desktop and emulated-XR frames every FULL panel at L2 (feedback rows in the explain layout,
  V7-01, V7-02, V7-03) stands in front of the in-body heart and hides it; captions leave it in view. V5-05's state (c)
  is seen during its caption only.
- xr, 2026-12-09 (D-043; UI_RULES V.3a / V.6, J.18): O-V9 CLOSED in layout. At L0-L3 every caption, full, question and
  card page stands on the side READING CARD (control side, yaw 9.5..30.5, top +4, growing down to -18.25 or to -9.25
  above an instrument; a tall page raises its top up to +12); the strip stands under the ECG monitor on the read-out
  side; the stairs / dials / balloon and the tap tab stand side by side under the card; the control bar splits round the
  legs (Menu, Calm left, Skip right) for the whole route. The step scripts did not change: `stage.show(kind, ...)`
  routes the page; `world.goTo` switches the layout in the fade's swap. The card breaks SCRIPT lines at spaces; lines that
  take 3 rows or more and pages that need the 1.4-degree size are listed by the driver report (`stage.report()` panels
  `long`, `compact`) for bio / lesson-designer. The calm panel and the menu keep the full-panel place; L4 (the ride)
  keeps the standard layout and its page leaves the window while the world moves (`ride=motion`). Route V's panels are
  drawn in the LIGHT style (V.6).

## U. Update 01: the teacher's lesson, the model room, the cutaway, the two hearts (sixth revision, 2026-12-05)

SUPERSEDED BY PART V (2026-12-07, D-036) for the Update 02 lesson. Part U stays the binding plan of the Update 01 route
(`?preview=1&u01=1`, committed and built at 3cfbcf2) until the owner retires that route; where part V reuses a part-U step,
exhibit, state or string, part V names it, and part U's rules for that piece (U.2 story rules, U.4 exhibit states and
strip notes, the SCRIPT conditions) still apply to it. Part V's list of what is kept and cut is V.8.

Written 2026-12-05 (T-007 Wave A round 1) for decision D-018 (`MASTER_PROMPT_UPDATE_01.md`, requirements U-1 to U-9),
and aligned with what Wave A has already settled: FACTS F-183 to F-193, GLOSSARY G-170 to G-184 and the SCRIPT rewrite
of section 31 (commit afe2f66), the room-layout review `docs/reviews/xr-2026-12-05-U01-room-layout.md`, the science
review `docs/reviews/bio-2026-12-05-U01-corrections.md`, and decisions D-019 (school logo), D-020 (room layout), D-021
(render plan), D-022 (heart model), D-023 (grandfather 65; one plaque, 70-80 % narrowed at its throat; cutaway 40×).
Status: DRAFT; nothing here is built, nothing is measured on a headset. Every new student line is now a SCRIPT row
(`docs/content/SCRIPT.md` section 32, reviewed in `docs/reviews/bio-2026-12-05-U01-round2.md`); the draft file
`docs/lesson/U01-new-lines-draft.md` is retired and the ids below are SCRIPT's. Seventh revision (round 3): U.13.
Where this part and an older part of this document disagree, THIS PART WINS; parts B and H are re-timed below and in
place. In part C, every changed step carries "U01" in its tier cell and points here; the new steps exist only in U.5.

Markers used in the whole document from this revision on: **U01-NEW** (a new step id), **U01-CHANGED** (same id, the
action, place, text, tier or target changed), **U01-RETIRED** (the id is never used again; its strings may be reused by
another step, named in U.7). No step id was renumbered.

### U.1 What changed, in short

1. Story (U-1). The patient Dorj is replaced by Bat (grade 9, the students' peer) and his grandfather (65, F-183), whose
   coronary artery has narrowed - the teacher's slide 1. Scenes 1-2 are the grandfather's artery today; Scene 3 is a
   framed model of "what if the cap cracks"; Scene 4 is how doctors open a blocked artery (the model goes on); Scene 5 is
   "back to today", Bat's explanation (build the model) and the advice.
2. Spine (U-2). The teacher's five steps («Алхам 1» to «Алхам 5») map onto the scene steps (U.3); their names stand as
   panel titles at the start of each group, so a student who built the paper model recognises them.
3. The model room and its rhythm (U-3, U-4, U-8). Scene 0 is a calm school anatomy room with the lengthwise cut model of
   the LAD on a stand and the two beating hearts. The student sits in the capsule (the existing cockpit, frame still)
   docked at the table (D-020). Each scene goes model -> inside (cell scale, through the cockpit) -> back to the model.
   Model checkpoints replace the still figure pages of Scene 2 (map, cap inset) and the heart-wall diagram pages of S4-06.
4. The teacher's step 4 (U-5) is the new step S3-12, tier MAIN (ruling L-1, D-025 (1); it was DEEPEN in the sixth
   revision).
5. Scene 5 "build the model" (U-6) is the new step S5-05 and replaces S5-01; the two life paths of S2-07 move into S5-03
   ("Bat's advice"), forward-looking (F-193), next to the classroom rules task.
6. Time (U-7). The main route stays at 1,520 s = 25 min 20 s of design targets; the driver-method estimate is about
   1,291 s = 21 min 31 s after the round 3 wording (about 22 min 52 s with the headset put on; the measured run of
   D-017 was 1,367 s with three EXTRA steps in it). Every addition (+175 s) is paid by a listed cut (-175 s; U.9).
   Headset cap 28 minutes, stop 30. S3-12 MAIN (round 3) changes no design second; it shrinks what the pace keeper can
   drop from 100 s to 70 s (U.13).

### U.2 The story frame (binding for SCRIPT, the teacher guide, the worksheet, the sound list)

1. Bat (grade 9) and his grandfather are invented and are said to be so on the first page (SCRIPT S0-04.pan.1, which
   also carries the mission "help Bat explain it to his grandfather"). The grandfather is 65 (F-183, D-023): the age
   dial of Scene 2 runs 15 -> 65 in five runs of ten years (marks 25, 35, 45, 55, 65; one time-lapse label, F-153;
   the burden at each mark: U.4, cutaway states, ruling L-7). He is never shown as a photograph or a life-size person
   (RC-16); the story card is a drawing.
2. Scenes 1-2: the grandfather's artery today. Scene 1 sits at a spot upstream of his deposit (the wall in view is drawn
   without a deposit, as before: a design choice, not a claim). Scene 2 runs from age 15 to today on the model. His
   narrowing today is LARGE at the plaque's narrowest point (about 70-80 % of the diameter on the cutaway and the map, no
   number on screen; D-023 option B, F-187), which is why he has chest pain on the stairs; the cell-scale scenes stay at
   the plaque's edge.
3. Scene 3: a model of what doctors try to prevent. SCRIPT S3-01.pan.1 (rewritten by the expert) opens it: "What if the
   cap cracks? Doctors try to prevent it. Let us see in a model ..." (G-180). From there to the end of Scene 4 every line
   about him stands inside that frame («Загварт ...»), and while his heart is in state (c), (c) reopened or (d) the
   strip carries the standing note NOTE.note.33 ("in the model: if the cap had cracked"). Nothing says or suggests that
   it will happen. Every calm panel in the room from S3-05 to the end of S4-06 carries CALM.pan.5 ("the model is
   paused; Bat's grandfather's heart keeps beating"; FN-U-S5), so the frozen hearts never read as stopped.
4. Scene 4: how doctors open a blocked artery (the model goes on). The scarred heart (state (d)) carries the time value
   "months later" (F-192) and exists only inside this "what if".
5. Scene 5 opens with "back to today" (S5-05.pan.1): the "what if" model is over (never "the model is over": the
   student builds a model on the next page); his artery is narrowed, not blocked; the hearts
   return to state (a) without a scar and the cutaway to today's state. Advice looks forward, never "if only he had"
   (F-193); the verbs are "lower the risk", "help prevent".
6. The parents-in-Korea detail of slide 1 stays in the teacher's class introduction only, never in headset text, the
   worksheet or the log (U-1).
7. F.5 (students with an affected relative) stands; items 9 and 10 are added there for this story.
8. The patient monitor carries the grandfather's heartbeat, from the same cycle driver as the two hearts (F-040). The
   stairs are the ONLY rate change of the lesson: 100 per minute for both hearts and the monitor on one clock, about 8
   beats to get there and 12 to come down (F-188, FN-U-S2, Simplifications 26 and 46, D-025 (4)); one steady rate
   otherwise, and from S3-05 on (F-164). Every rule of this document that still names "Dorj" reads "Bat's grandfather".
9. Bat himself (S5-03, finding S-3): he is 15 TODAY, so his run is "run to age 65" (S5-03.btn.1), never "run to
   today"; the cards never show him as a smoker (every change is towards the healthier choice: never starting, less
   salt, more movement); his unchanged path ends in a TYPICAL deposit for 65 (F-077), never in his grandfather's tight
   narrowing (F-097: nobody can calculate one person's plaque). S2-07.fig.1 stands under the run.

### U.3 The teacher's five steps as the spine (U-2)

| The teacher's lesson (12.pptx) | What the student does in the headset | Step ids | Science difference (bio review part 1; teacher guide section 5) |
|---|---|---|---|
| Slide 1, hook: Bat, his grandfather, the diagnosis, "help Bat explain" | The story card with the mission | S0-04 page 1 | Parents abroad: class introduction only (row 10) |
| Slides 2 / 14, title | Lesson title, menu | - | - |
| Slide 3: heart with labelled coronary arteries; a normal artery | The two hearts; find the LAD on a heart; artery names (free tool, digit legend S0-07.cap.3: four names only, the diagonal and septal branches never named on screen, G-185; offered only after S0-04.fbr.1) | S0-04 page 2, S0-07 | - |
| Slide 4: blocked branch cut lengthwise; anterior infarct | The cutaway and the magnifier; the dial descent from it; the hearts after the blockage and after the stent | S0-09, S0-06; S3-11, S4-06 | Row 6: a narrowing is not yet a heart attack (rest vs stairs, S0-07) |
| Slides 5-6: materials, safety | The bins of "build the model" look like the kit; named by what each piece stands for | S5-05 | Row 9; fibrin added (not in the kit) |
| Алхам 1: cholesterol arrives with the blood cells | Blood inside the artery; the particles that carry cholesterol | S1-01 to S1-09; S2-03 page 1 | Row 1: not "fat cells", particles about 1/350 of a red cell |
| Алхам 2: a fatty layer on the wall; white cells settle on it | P2 at the model (age 15); inside the wall; the white cell; the decades on the model | S2-02, S2-01, S2-03, S2-04, S2-11, S2-08 | Row 2: the deposit grows INSIDE the wall; white cells stick, squeeze in and stay |
| Алхам 3: the plaque cracks, clotting cells catch the pieces, a clot forms | The "what if" frame; the crack; platelets, fibrin, red cells; the blockage; the heart attack, the muscle clock, the call; the hearts after the blockage | S3-01 to S3-07 (S3-91), S3-11 | Row 3: platelets (cell fragments) stick AT the crack; the clot forms in place |
| Алхам 4: emboli; two outcomes (block a vessel, settle on the wall again) | A fragment carried away into very small vessels; another, small crack that heals and makes the deposit a step thicker | S3-12 (MAIN, ruling L-1) | Rows 4-5: a second event; "settles again" = a healed crack built into the plaque |
| (not in the slides) | How doctors open a blocked artery | S4-01 to S4-08 | Extension (LO6) |
| Алхам 5: explain the model; can it be prevented; write rules and advise others | Back to today; build the model; a new case; Bat's advice; the log's classroom task; then the class | S5-05, S5-02, S5-03, S5-04; class minutes 30-40 | - |
| Slide 12: four cross-sections, healthy to almost closed | The cutaway's end ring and the P2 cards | S2-02, S2-11 | Outward growth first (F-085); row 7: cells drawn far too large |
| Slide 13: platelets, thrombus, fibrin threads | The scan plate of S3-03 / S3-04; the cutaway's clot state; the lens | S3-03, S3-04, S3-11 | Row 8: the textbook's words, not the picture's Russian labels |

The step badges («Алхам N», U-2). The teacher's step names stand as the TITLE of the first full panel of each group
(SCRIPT STEP.ttl.1 to STEP.ttl.5, section 32.1); where a group starts with a caption, the badge is its BIG line 1, as a value line
(UI-52 (c)). The menu lists the scenes with their badges as the right-hand item of each row (UI owner: list budget).
No badge is a standing label: it is read once per group (part D: nothing counts down on screen).

| Badge | SCRIPT id | Shown first at | Group |
|---|---|---|---|
| «Алхам 1: Цус, холестерин» (rewritten R-2: never "cholesterol" alone over the blood-cell question) | STEP.ttl.1 | S1-02 name question (first full panel of Scene 1); again on S2-03.pan.1 | Scene 1, S2-03 page 1 |
| «Алхам 2: Ханан дахь өөх» | STEP.ttl.2 | S2-02 (title of the question page) | S2-02, S2-01, S2-03 run on, S2-04, S2-11, S2-08 |
| «Алхам 3: Хагарал, бүлэн» | STEP.ttl.3 | S3-01 (its title; S3-01.ttl.1 retired from the page, MENU.menu.7 unchanged; ruling L-5) | S3-01 to S3-07, S3-11 |
| «Алхам 4: Хоёр үр дагавар» | STEP.ttl.4 | S3-12.cap.1 (BIG line) | S3-12 |
| «Алхам 5: Загвар, зөвлөгөө» | STEP.ttl.5 | S5-05.pan.1 (title) | S5-05, S5-02, S5-03, S5-04 |

Scene 0 and Scene 4 carry no badge (no numbered step of the teacher's for them); Scene 0's title is «Загварын өрөө»
(ROOM.ttl.1).

### U.4 The model room, the exhibits and the rhythm

Place (layout ruled by xr-interaction-engineer: `docs/reviews/xr-2026-12-05-U01-room-layout.md`, UI_RULES UI-18, UI-19,
part L; D-020): the student sits in the capsule (the existing cockpit; its frame never moves, RC-01) docked at the
demonstration table from the first frame; the room is the world outside the glass. Every exhibit stands in the world
window on a stand, inside the target band above the caption: the cutaway model straight ahead (cut face at 1.55 m, yaw
0, elevation about +3, facing E; its end ring on an arm above it), the healthy heart left (yaw -16.5, 1.80 m) and the
grandfather's heart right (yaw +16.5), a "blood pushed per beat" gauge above each heart, the school logo poster (D-019)
on the right wall, the window on the left wall. The cutaway's size follows F-185 / D-023 / D-025 (2): 40×; its 0.60 m
cut face holds 15 mm of artery (upstream 3 mm, the whole plaque 10 mm with a 7-8 mm core, downstream 2 mm; ruling C-2);
the drawn cells are about 43 times too large for the model (N computed by the build from the drawn size at the 1.55 m
distance, two significant figures, ruling C-1; never typed); about 1,000 times slower. Everything a student must press lies
within yaw -20.5 to +20.5 and elevation -2 to +10. No word stands on an exhibit (xr review 1.3): heart and artery names
are in the captions (artery names as a legend to digit markers, UI-123), the enlargement and the "what if" are strip
notes, the gauges carry digits only and only the healthy one shows a number (G-172, F-189).

Moving content in the room: the slow blood in the cutaway (steady, never pulsing with the hearts, F-185), the two beating
hearts, and the magnifier picture when open; all small in view (about 5 % of it, xr review 2). The slow back-eddy just
after the narrowing is shown ONLY inside the magnifier lens until device check DC-UI-29 passes (D-020 (2)); on the model
the cells only slow and spread after the narrowing. The calm view stops all three and closes the glass over the room;
from S3-05 to the end of S4-06 its panel in the room carries CALM.pan.5 (finding S-12; CALM.pan.3 stays the form inside
the capsule).

Going inside and coming back (xr review 3). Going inside is the dial descent S0-06 (world fades only, UI-08, UI-10),
started from the magnifier station of S0-09. Coming back is ONE world fade to the room; the room is restored in the
scene's RESULT state, the lens closed, the toggles reset; the first caption carries the magnification of the step's
ACTIVE exhibit as its BIG value line (ROOM.cap.1, UI-52 (c)): the cutaway (40) at S2-02 and S2-11, the HEARTS (their
own value, art K.3.1: 3) at S3-11 - never «40×» over a step about the hearts (SCRIPT ROOM.cap.1 condition). The calm pause C1-01 makes the swap from the artery to the room behind its opaque
glass, so Scene 2 opens at the model without a fade of its own.

The rhythm, scene by scene:

| Scene | Model checkpoint before | Inside (cell scale) | Back at the model |
|---|---|---|---|
| 0 | S0-04 (story; find the LAD on a heart), S0-07 (two hearts: rest, stairs), S0-09 (cutaway, magnifier) | S0-06 (descent) | - |
| 1 | (S0-09) | S1-01 to S1-09 | C1-01 (swap behind the glass) |
| 2 | S2-02 (age 15, prediction P2 on the end ring) | S2-01, S2-03, S2-04 | S2-11 (the decades, today's large narrowing, magnifier on the cap), S2-08 |
| 3 | S3-01 ("what if"), S3-02 (P3) | S3-03, S3-04, S3-05, S3-06 | S3-11 (hearts after the blockage), S3-12 (fragment, healing), S3-07 |
| C2-01 | in the room; the artery-picture screen is set up behind the opaque glass | - | - |
| 4 | the room: the screen and the cutaway in turn ("one exhibit at a time", SCRIPT section 12 R-4); the hearts in S4-06 | - | S4-01 to S4-08 |
| 5 | the room; for S5-05 the hearts move to the back shelf and the kit bins stand in their places (xr review 4.3) | - | S5-05, S5-02, S5-03, S5-04 |

Settled (O-5; D-024 (3), ruling L-6, finding S-9): the cutaway IS the model of Scene 4 (one exhibit for the wire, the
balloon and the stent) at its 40×. F-155 is amended (wire 1.4 cm, stent 12 cm x 52 cm, strut 2.4-3.2 mm, a red cell
invisible at true size); S4-04.cap.0 reads «Өсгөлт {MMAG}×»; the strip row 1 is «{MMAG}×», «1 м={MM} мм»
(STRIP.fld.scale.8, 25 at 40×) and «Товчилсон»; the strip note is NOTE.note.30 / NOTE.note.35 in turn while the enlarged
cells are drawn, NOTE.note.8 only while they are hidden.

The cutaway's states (U-3; each deterministic and seekable for shots and audits, names `Model_*`):

| State | Where it is shown |
|---|---|
| Today: deposit inside the wall, LARGE narrowing at its throat (D-023), flow much faster in the throat | S0-09, S0-06 (first mark), S3-01, S3-02, S5-05 page 1 |
| Age 15: a fatty streak inside the wall | S2-02 |
| Marks of the age schedule (F-153 as amended: LDL entry 25 % at 25-65, five equal ten-year runs, one label; burden targets of ruling L-7, built by the hemodynamics-sim-engineer): 25 streak and the white-cell gathering, channel unchanged; 35 the core, channel unchanged; 45 the cap, the deposit about 40 % of the area inside the elastic sheet, the wall bulging outward, the channel still almost unchanged (F-085); 55 the throat visibly narrowed; 65 = today, the throat 70-80 % of the diameter (D-023); the shoulder station of Scenes 2-3 about 29 % (F-165) | S2-03 (25, inside), S2-11 |
| Clot stages (crack, pale clot, red clot, blocked, no flow beyond) | follow the inside of S3-03 to S3-05; shown at S3-11 |
| Partial clot with blood flowing past; a small fragment carried out through the far end (very small vessels drawn larger in an inset or the lens, F-190) | S3-12 mark 1 |
| Another, small crack whose clot does not block, covered over; the deposit a step thicker | S3-12 mark 2 (F-191) |
| Wire, balloon, stent; flow back with the deposit still in the wall | S4-03 to S4-07 (O-5 settled) |
| Healthy bare wall as the build frame; the five pieces placed in order | S5-05 |
| Bat's two paths, run from 15 to 65 (S5-03.btn.1): "the path without the change" (S5-03.call.1) ends in a TYPICAL deposit for 65 (F-077), never the grandfather's tight narrowing; "another path" (S2-07.call.2) is a smaller, slower-growing deposit (finding S-5; nothing about the cap); both under S2-07.fig.1 (direction real, size an illustration, F-097) | S5-03 page 1 |

The two hearts (U-4; F-184 to F-189, F-192): one cycle driver for both and for the monitor. States: (a) rest, alike
(S0-07 part 1; every return to the room; S5-05); (b) stairs: both rates rise (about 100 per minute), the supply overlay
shows the grandfather's LAD territory short of blood (a steady tint with a drawn legend, never pulsing, never colour
alone), no change of wall motion by default (bio part 2 item 12) (S0-07 part 2); the stairs rate is 100 per minute for
both hearts and the monitor, about 8 beats up and 12 down, the only rate change of the lesson (finding S-14, F-188);
(c) after the blockage, in the model: the territory beyond the block barely contracts, the patient's gauge bar is
shorter (S3-11); in S3-12, at mark 1, a few small spots appear in the LAD territory in the supply-overlay code (2-3 spots of about 2-2.5 cm on the model, each centred on a hatch line; round 4 ruling 4) (single
hatching with the dashed outline, read through the overlay's drawn legend) - the muscle colour does NOT change (finding S-1, F-190: a visible
colour change of muscle takes hours, and small muscle deaths lie inside the wall); (c) reopened, right after the
contrast run of S4-06 (page 1): the wall motion of (c) unchanged - the territory still barely contracts - and only the
supply overlay shows the blood reaching it again (finding S-2, F-189: no row supports an immediate recovery after hours of blockage; page 1 says why (S4-06.fig.2, F-195)); (d) after the stent, in the model, "months later" (STRIP.fld.time.10): the saved muscle contracts again,
the scar is pale and still, the bar part way back (S4-06 page 2; the EXTRA S4-10 cuts the ventricles across). Recovery
of contraction is shown ONLY in state (d). The heart pad in the control slot has four drawn targets (labels, supply, stairs,
cross-cut; xr review 4.2); selecting a heart is a press on it.

The magnifier (U-3; D-021, D-022: a lens drawn in the normal eye passes, no render target, no stencil): five fixed
stations along the open channel; a press on a station opens one round lens in place (12 degrees outer, UI-04, UI-14)
showing the cell-scale view at that station with its own strip values: its magnification computed from its drawn size
(design about 3,000×: a red cell about 23 mm, 0.9 degree; never «20 000×», which would make a red cell half the lens),
its own slow motion, its own computed 1/N, and a scale bar (finding S-4, ruling C-3, F-185 (g), D-025 (2)); a press on
the lens closes it. As a step it is used twice (S0-09, the upstream station; S2-11, the cap); at every checkpoint it is
also a free tool (the station just after the narrowing shows the back-eddy, S2-11.fbr.1, and while it does the strip
note is NOTE.note.3, the scope words of F-186). The lens is closed when S0-09 completes, so the dial of S0-06 counts
up from the model's 40× and never steps down from the lens (finding S-11).

Free tools (they complete nothing, rule 1; logged as counts only): the magnifier, «Бодит цус» on the cutaway's stand
(S1-07.btn.1 reused: a flat opaque RED face in the cut plane - never dark or maroon (F-010), no spill or wet highlight,
no grain that reads as particles (ruling A-3); S0-09.fbr.1 «битүү улаан»), the supply overlay, the artery labels (digit
markers with the one caption legend S0-07.cap.3, four names; offered only after S0-04.fbr.1 on the route, so not on the
short route or the demo; finding S-10, ruling L-3), "stairs" outside S0-07, selecting a heart, the cross-cut outside S4-10.

Label strip in the room (UI-121): row 1 gives the values of the exhibit the step names (the cutaway: «40×», «1 м=25 мм»
(STRIP.fld.scale.8), "about 1,000× slower", no thinning value; the hearts: their own scale, "real speed"); each stand
carries a drawn plate with its digits; NOTE.note.30 and NOTE.note.35 in turn while the cutaway is the active exhibit
(cells drawn N times enlarged in the model; real blood holds far more), NOTE.note.32 when both kinds are in view (N-7),
NOTE.note.33 in heart states (c), (c) reopened and (d), NOTE.note.31 while the patient's gauge is shown, NOTE.note.36 in every view of state (d) (the G-07 label), NOTE.note.34
while the very small vessels are drawn larger (inset or lens), NOTE.note.3 while the lens shows the back-eddy. The S3-12
spots on the heart are read through the supply overlay's own drawn legend, not through a note.

### U.5 New steps (same columns as part C, plus the route)

| Step (tier) | Sees | Does | Completes when | Panel says (intent; SCRIPT ids, section 32) | Term | Facts | s | Skip | Comfort | Route |
|---|---|---|---|---|---|---|---|---|---|---|
| **S0-07 (MAIN) U01-NEW** The two hearts: rest, then the stairs | The healthy heart (left) and Bat's grandfather's heart (right) on their stands, beating alike with the monitor; the heart pad in the control slot (the stairs target dimmed until the prediction is made) | aim + trigger on the supply target (a drop): both hearts get the supply overlay with its legend; "next"; choose P0h (three sentence answers); aim + trigger on the stairs target: both rates rise to 100 per minute over about 8 beats (12 to come down), the monitor and the heartbeat follow on one clock, the grandfather's LAD territory shows the shortfall; "next" through the feedback and the takeaway page | `select(UI_Heart_Supply) && predict(P0h) && select(UI_Heart_Stairs) && page == last` | S0-07.cap.1, .fbr.1 (at rest both get enough, even with the narrowing); .pan.1 + .ans.1-3 (P0h; .ans.2 is the key, .ans.3 "the narrowing becomes a blockage" is the misconception .pan.2 answers); .cap.2; .fbr.2 (on the stairs the heart requires more blood; the narrowed artery could not deliver all of it); .pan.2 (that is why HIS chest hurts on the stairs; a narrowing does not mean a blockage - "the pain goes with rest" is never said to students, F-137; the teacher guide carries it with its safety sentence). Free tool after S0-04.fbr.1 only: the labels with the one legend .cap.3 (four names; diagonal and septal branches never named, G-185). Reason: slides 3-4 made real; correction row 6; P0h replaces P0 as Scene 0's prediction, so the scene keeps hook, prediction, action, observation, takeaway | - (phrases only) | F-065, F-184, F-187, F-188 | 40 | Shows the stairs state with the overlay and the takeaway page; logs "no prediction" | Two small hearts 1.8 m away, periodic motion only, the rate change a ramp of about 8 beats; the overlay steady, a legend, never colour alone; the heartbeat never alarming (U-9) | main; demo form (no P0h: .cap.2, the stairs, .fbr.2 lines 2-3, .pan.2) |
| **S0-09 (MAIN) U01-NEW** The artery cut open, and the magnifier | The cutaway: Bat's grandfather's LAD cut lengthwise in today's state (deposit inside the wall, large narrowing), the end ring above it, enlarged cells moving slowly in the open channel; the upstream station marked; «Бодит цус» on the stand from S0-09.cap.3 on (SCRIPT section 36) | "next" on the first caption; on S0-09.cap.3 (names the stand) "next" OR a press on the stand ("on": S0-09.fbr.1, "next"; then on to .cap.2, .cap.3 is not shown again); aim at the marked station and press: the lens opens there and shows the Scene 1 view of that spot at the lens's own computed magnification (about 3,000×, with its scale bar; finding S-4); "next"; at completion the lens closes (finding S-11) | `select(UI_Next) && (select(UI_Next) \|\| true_blood(on)) && magnifier_open(Model_Cutaway_Station_1) && select(UI_Next)` | S0-09.cap.1 (a lengthwise cut model of his artery; watch the flow), .cap.3 (press the «Бодит цус» button on the model and have a look at real blood; offers the stand), .cap.2 (aim the magnifier), .fbr.2 (the magnifier shows this spot at cell size; we go there now); strip NOTE.note.30 and NOTE.note.35 in turn. Free tool from .cap.3 on: «Бодит цус» -> .fbr.1 (at this scale real blood is opaque red - «битүү улаан», never dark; its cells cannot be seen); named once on the route, never before .cap.3, kept as a free tool in later room steps without naming it again. Reason: the owner's main visual (U-3); the honesty pattern of S1-07 for the model; the lens is the doorway of S0-06 | - (G-174 phrase) | F-033, F-185 (no cell-free band F-054 / F-055; ratios F-015) | 25 -> 31 (.cap.3: one page, about 6 s) | Opens the lens at the station and shows .fbr.2 | Moving cells only in the model's channel and the lens, both small; lens 12 degrees (UI-04), fades in place; cutaway 1.55 m (UI-42) | main; demo form (.cap.2 and .fbr.2 only; the stand stays hidden) |
| **S2-11 (MAIN) U01-NEW** Back to the model: the decades pass (replaces S2-05 and S2-06) | After the world fade, the room: the cutaway at mark 25 (the streak of S2-03 and the white-cell gathering of S2-04 inside the wall, at model scale), the end ring beside a thin outline of the age-15 ring; the age dial in the control slot | dial step four times (marks 35, 45, 55, 65; while a run plays, the model's blood is still haze): 35 the soft core grows inside the wall; 45 a cap covers it, the wall bulges outward and the channel hardly changes (cut face and ring; the deposit about 40 % of the area inside the elastic sheet, ruling L-7); "next" on the "you predicted / you saw" page; 55 the throat visibly narrowed; 65 = today: the throat 70-80 % of the diameter, the blood much faster in the throat; then aim the magnifier at the cap station and press: the lens shows the cap at cell scale beside a row of red cells; "next" through two pages | `dial(Cockpit_AgeDial) == mark 65 && magnifier_open(Model_Cutaway_Station_Cap) && page == last` | ROOM.cap.1 + S2-11.cap.1; S2-05.cap.2 (35); S2-05.cap.3 (45, first use of the cap); S2-05.pan.1 (tests P2, expert's rewrite); S2-06.cap.1 (55); S2-11.cap.2 (65); S2-11.cap.3; S2-06.cap.2 in the lens; S2-06.pan.1, .pan.2. Free tool: the station after the throat -> S2-11.fbr.1 (the back-eddy, lens only, D-020; strip note NOTE.note.3 while it is shown). ROOM.cap.1 carries the cutaway's 40×. Reason: tests P2 where the whole deposit is visible at once; slide 12 made real; the figure pages go (U-2, U-7) | `[TERM: fibrous cap]` (first use at 45, as before) | F-085, F-086, F-183, F-186, F-153, F-159 | 70 | Sets mark 65, opens the lens on the cap, shows S2-06.pan.2 | RC-11 on the model: a growing surface 1.55 m away and at most 5 degrees per second, the model's blood hidden while a run plays; the model's K raised in narrowed states (UI-19); heartbeat rests and the monitor is PAUSED while the dial runs | main; demo form (arrives at 45 with the P2 page, S2-11.cap.4, two presses, S2-11.cap.2; no lens) |
| **S3-11 (MAIN) U01-NEW** Back to the model: the hearts after the blockage | After the world fade, the room: the cutaway blocked (the red clot closes the channel, nothing moves beyond it); the grandfather's heart in state (c): the territory beyond the block barely contracts while the rest beats; the gauges above the hearts (a number on the healthy one only) | aim + trigger on the grandfather's heart; "next" | `select(Model_Heart_Patient) && select(UI_Next)` | ROOM.cap.1 with the HEARTS' own magnification (3×, never «40×») + S3-11.cap.1 (in the model: the heart after the blockage; select his heart), .fbr.1 (the muscle beyond the blockage barely contracts; per beat it pushes less than the healthy heart); strip NOTE.note.33, NOTE.note.31. Reason: the consequence for the whole heart (LO4, level III), slide 4's anterior infarct without a cadaver look; S3-06's diagram keeps the time course, the hearts show what it means for pumping | - | F-184, F-188, F-189 | 25 | Shows state (c) with .fbr.1 | A model on a stand, no gore; the region does not bulge (F-189); one steady rate (F-164); calm panels in the room carry CALM.pan.5 (finding S-12) | main; diagram route (after S3-91, S3-06); not short, demo or `s3=skip` |
| **S3-12 (MAIN since round 3, ruling L-1) U01-NEW** The teacher's step 4: a fragment, and a crack that heals | The cutaway; the time dial in the control slot with two marks drawn as pictures (a small piece; a covered crack) | dial step: the model goes back to a partial clot with blood flowing past it; a small piece breaks from it and is carried out through the model's far end; an inset (or the lens) shows very small vessels in the heart muscle, drawn larger, one of them blocked; on the grandfather's heart a few small spots in the supply-overlay code (single hatching with the dashed outline) in the LAD territory - the muscle colour does not change (finding S-1, F-190); "next"; dial step: at ANOTHER, small crack a small clot that does not block is covered over and built into the deposit, now a step thicker (cut face and ring); "next" through the takeaway page | `dial(Cockpit_TimeDial) == mark 2 && page == last` | STEP.ttl.4 as BIG line 1 of S3-12.cap.1; .fbr.1 (a small fragment (embolus) can travel with the flow and block very small vessels in the muscle); NOTE.note.34; .cap.2; .fbr.2 (a small crack can heal; covered over; a step thicker); .pan.1 (deposits can grow like this; a person may not feel it). Reason: students who built the paper model expect step 4; correction rows 4-5 | `[TERM: embolus]` «эмбол» (G-084, first use in S3-12.fbr.1 with the bracket form; kept on screen, ruling L-2; never shown on a route without S3-12) | F-190, F-191, F-088, F-184 | 30 | Shows the healed, thicker deposit and .pan.1 | The piece moves slowly with the model's flow, along the model, away from the student; nothing frightening; the spots are the overlay's code with its legend, never a colour change of the muscle | main (MAIN: never dropped by the pace keeper); diagram route as main; not short, demo, `s3=skip` |
| **S4-10 (EXTRA) U01-NEW** The ventricles cut across | The grandfather's model heart in state (d) ("months later") and the cross-cut target of the pad | aim + trigger on the cross-cut target: the selected heart is replaced in place by its cut form (0.3 s cross-fade), the pale, a little thinner scar beside living muscle that thickens with the beat; press again to go back | `select(UI_Heart_CrossCut) && select(UI_Heart_CrossCut)` | S4-10.pan.1 (pale, a little thinner, does not contract). Reason: U-4 EXTRA; the honest outcome in depth | - (scar named in S4-06) | F-192, F-128 | 25 | Not offered | A model cut, no blood, no gore (art bible) | EXTRA only (after S4-06) |
| **S5-05 (MAIN) U01-NEW** Back to today; build the model (replaces S5-01) | Page 1: the room, the hearts back in state (a) without a scar, the cutaway back to today. Then: under one world fade the bench is set for building (xr review 4.3): the hearts on the back shelf, two racks of kit bins in their places (look of the classroom kit, no words on them), the bare cutaway frame with the wall already in place | "next" on page 1; then for each story step aim + trigger on the bin of the piece that comes next: it appears on the model in place by a 0.2 s fade (no flight) and the model plays that step (an authored run of at most 3 s, then still); a one-line feedback; five correct pieces (cholesterol INSIDE the wall; white cells through the lining - the cap then forms -; platelets at the crack; fibrin; red cells); "next" on the end page | `build_complete == 5 && select(UI_Next)`. Out of order: S5-05.fbw.1, the piece stays in its bin; after two wrong choices the wrong bins dim (rule 6) | STEP.ttl.5 + S5-05.pan.1 (the "what if" model is over; today Bat's grandfather's artery is narrowed, not blocked; three BODY lines); S5-05.cap.1 (help Bat: choose the bin of the next piece in story order); the bin names S5-05.name.1-6 in the caption's third line while the ray is on a bin (G-183); .fbr.1-5, .fbw.1; hint 1 is .h1.1 only while the FIRST piece is pending, .fbw.1 for the later pieces (SCRIPT condition); .pan.2 (you built your model; explain it in class). Reason: U-6; retrieval of the whole chain (LO3 + LO4) as S5-01 did, with the classroom kit, so the paper model and the VR model are one model. Recorded: the first order given | - | F-071, F-073, F-079, F-099, F-100, F-106, F-107, F-187, F-192 | 65 | Plays the five placements in 6 s and shows the end page | Nothing carried, nothing moves towards the student (UI-14); placement sounds (U-9); bins 8 x 3.3 degrees (RU-11) | main; not short or demo |

Driver-method estimates for the new steps (characters / 15 + 1.5 s per press + authored animation; the method of B.4,
not a measurement): S0-07 about 32 s, S0-09 13, S2-11 62.5, S3-11 18, S3-12 25, S4-10 15, S5-05 57 (round 3: S5-05.pan.1
grew by 13 characters to three lines).

S5-05 interaction (O-4, settled by D-024 (2): one press per piece): this document asks for ONE press per piece (the
bin), which is "placed by aim + press" (U-6). The xr review (4.3) proposes choose-then-place (a press on the bin, then a press on the model's drop zone), which
makes the placement itself the deliberate act; it costs about 25 s more (about 90 s for six pieces with the wall). If
it is taken, S5-05 becomes 90 s and the first cut is H.2 item 3 (S5-02 to the worksheet).

### U.6 Changed steps

| Step | Tier | What changes (U01-CHANGED) | s (old -> new) | Routes |
|---|---|---|---|---|
| S0-01, S0-02, S0-03 | unchanged | The place is the room (capsule docked at the table); action and text unchanged | same | same |
| S0-04 | MAIN | Page 1: SCRIPT S0-04.pan.1 as rewritten by the expert (Bat, the narrowing, «Зохиомол хүмүүс», the mission; three lines, explain layout) with the patient card (S0-04.card.1 «Нас: 65», .card.2); page 2: find the LAD on EITHER beating heart in the room (`select(Model_Heart_Healthy_LAD) or select(Model_Heart_Patient_LAD)`) instead of the still model in front of the cockpit; S0-04.cap.1 and the feedback rows unchanged; the monitor begins on page 1 (grandfather's heartbeat) | 35 | main (the demo has no S0-04: the presenter tells the story in one sentence) |
| S0-05 | MAIN -> EXTRA | P0 is offered before S0-06 only to a student who is ahead; S0-06.fbr.2 is shown only if P0 was made | 20 -> off the main route | EXTRA |
| S0-06 | SHORT | Starts at the mark "model" (the cutaway, 40×; caption S0-06.cap.6 «...Энд загварт люмен {LW} см өргөн.» - "here": the upstream station - in place of S0-06.cap.3; S0-06.cap.2 and .cap.3 retired); the lens of S0-09 is closed when S0-09 completes, so the dial counts up from the model's 40× (finding S-11); TWO presses: 1000× (dots, as under the microscope), then 20,000×, with the micrometre page between them; the marks 1× and 10× are gone (the hearts and the cutaway are in the room); the first fade starts from the magnifier station (on routes without S0-09 from the outlined station). Completion unchanged: `dial(Cockpit_MagDial) == last mark`. Driver estimate about 31-34 s | 45 -> 35 | main, short, demo |
| S1-05 | DEEPEN -> EXTRA | Stain mode offered only when ahead | 35 -> off the main route | EXTRA |
| C1-01 | MAIN | Behind the opaque glass the world swaps from the artery to the room (UI-13); text unchanged | 60 | main |
| S2-02 | MAIN | Moved BEFORE S2-01 and asked at the model: the cutaway set back to age 15, its end ring the picture the cards show; ROOM.cap.1 first (the cutaway's 40×); title STEP.ttl.2; text unchanged (S2-02.pan.1 "30 years" = 15 to 45 checked against the amended schedule, ruling L-7: at 45 the channel is still almost unchanged, so P2's key holds; S2-90.pan.1 "50 years" = 15 to 65 holds too); after the choice a world fade takes the student inside for S2-01 | 20 -> 25 | main; demo |
| S2-01 | MAIN | Now after S2-02 (inside); text as the expert rewrote it (Bat's grandfather at 15) | 25 | main |
| S2-08 | MAIN | At the model (after S2-11); unchanged | 20 | main |
| S2-90 | short route bridge | Shown at the model: the cutaway runs from 15 to today under its two pages ("50 years later", expert's rewrite) | 15 | short |
| S3-01 | SHORT | At the model; text as the expert rewrote it (S3-01.pan.1: the "what if" frame, the clot's first use, "nobody is in pain"); title STEP.ttl.3 «Алхам 3: Хагарал, бүлэн» (ruling L-5; S3-01.ttl.1 retired from the page; the menu keeps MENU.menu.7) | 20 | every route that shows S3-01 |
| S3-02 | SHORT | Asked at the model; then a world fade inside | 15 | same |
| S3-05, S3-06, S3-90, S3-91 | as before | Texts as the expert rewrote them (Bat's grandfather, «Загварт»); after S3-91: S3-06, S3-11, S3-12, S3-07 | same | same |
| S3-07 | MAIN | At the model, after S3-12 | 20 | main |
| C2-01 | MAIN | In the room; no scale change any more (C2-01.pan.3 replaces .pan.2); behind the opaque glass the artery-picture screen is set up | 60 | main |
| S4-01 | MAIN | In the room (screen on the second shell); unchanged | 25 | main |
| S4-02 | DEEPEN -> EXTRA | Offered only when ahead; where it is not offered the tube is not named (as today when the pace keeper drops it) | 25 -> off the main route | EXTRA |
| S4-03 | MAIN -> DEEPEN | ONE fork instead of two (left or right coronary artery; the front branch is reached without a second choice), two stretches of at most 5 s; where it is not offered, S4-04.cap.0 names the magnification and the wire (as on the short route) | 60 -> 40 | main (DEEPEN) |
| S4-04, S4-05 | SHORT | The model is the cutaway in the room (its blocked state; O-5 settled, D-024 (3)): S4-04.cap.0 «Өсгөлт {MMAG}×» (40); strip «{MMAG}×», «1 м={MM} мм» (STRIP.fld.scale.8), «Товчилсон»; NOTE.note.30 / .35 while the enlarged cells are drawn, NOTE.note.8 only while they are hidden (finding S-9, F-155 amended) | same | same |
| S4-06 | SHORT | Pages 1-2 shown beside the two hearts instead of the heart-wall diagram figure pages (the diagram stays the fallback until the hearts are built): S4-06.cap.0, .btn.1 and .cap.1 as before (the contrast run); then, on routes without S0-07, S4-06.cap.3 first; S4-06.cap.2 (Bat's grandfather named through Bat, R-10) and a press on the grandfather's heart; page 1: the heart in state (c) reopened - the territory STILL barely contracts, only the supply overlay shows the blood reaching it again (finding S-2); its two BODY lines are S4-06.fig.2 (blood reaches it but this part barely contracts; the part that stayed alive takes time to recover, F-195); S4-06.fig.1 is NOT shown at the hearts (round 4 ruling 2); page 2: the hearts in state (d) with "months later" (STRIP.fld.time.10): the saved muscle contracts, the scar is pale and still; S4-06.pan.1 (first use of the scar) with the legend entry S4-06.call.1, then S4-06.fbr.2 as the third BODY line; page 3: S4-06.pan.3 then S4-06.pan.2. In every view of state (d) the strip adds NOTE.note.36 in turn with NOTE.note.33 and .31. The diagram fallback keeps S4-06.fig.1 on its page 1. Recovery of contraction is shown only in state (d). Completion: `select(UI_Contrast) && select(Model_Heart_Patient) && page == 3`. Measured 38.6 s before; one more press | 40 -> 45 | main, short, demo (page 1 at the hearts) |
| S4-07 | MAIN | "Look" turns the cutaway's cut face to the stent (deposit and clot pressed behind the mesh) instead of a figure page; page 2 is the expert's forward-looking S4-07.pan.3 ("what can slow it now?"), the bridge into Scene 5 | 35 | main |
| S5-03 | MAIN | "Bat's advice": page 1 the four cards of S2-07 (S2-07.card.1-4) under S5-03.ttl.1 + .pan.2 ("Bat is 15, your age: switch one thing in his life and run the model"); the button is S5-03.btn.1 «65 нас хүртэл гүйлгэх» ("run to age 65"; never S2-07.btn.1 "run to today", retired: Bat is 15 today - finding S-3); it plays both paths from 15 to 65 on the cutaway with S2-07.fig.1: "the path without the change" (S5-03.call.1) ends in a TYPICAL deposit for 65 (F-077), never the grandfather's tight narrowing; "another path" (S2-07.call.2) a smaller, slower-growing deposit (finding S-5); the panel diagram is the fallback. The cards never show Bat as a smoker: every switch is towards the healthier choice (never starting, less salt, more movement); heredity stays locked. Hint 1: S5-03.h1.1 (SCRIPT 33.1; only while no card is switched). A switched card replaces S5-03.pan.2 with its line: S5-03.fbr.2 (smoking: never starts), .fbr.3 (salt), .fbr.4 (exercise); heredity locked, no line. Page 2 the old S5-03 question and key (S5-03.pan.1, .card.1-3, .fbr.1); page 3 S2-07.pan.3. Completion: `cards_changed >= 1 && select(UI_Run_Path) && choose(UI_Risk_*) && page == last` | 20 -> 35 | main |
| S5-04 | SHORT | Adds S5-04.pan.3 (the classroom task: three prevention rules, advise someone at home) before "finish", on every route | 25 -> 30 | all routes |

### U.7 Retired steps (U01-RETIRED)

| Step | Replaced by | Strings |
|---|---|---|
| S2-05 | S2-11 | S2-05.cap.2, .cap.3, .pan.1, .h1.1 reused by S2-11; .cap.1, .cap.5 retired (S2-11.cap.1, .cap.4) |
| S2-06 | S2-11 | S2-06.cap.1, .pan.1, .pan.2, .cap.2 reused by S2-11 (the cap inset becomes the lens) |
| S2-07 (as a Scene 2 step) | S5-03 | S2-07.card.1-4, .call.2, .fig.1, .pan.3 reused by S5-03; .ttl.1, .pan.1, .pan.2, .h1.1, .btn.1, .call.1 retired (S5-03.fbr.1 says the heredity line; .btn.1 and .call.1 replaced by S5-03.btn.1 and S5-03.call.1; .h1.1's text is S5-03.h1.1) |
| S5-01 | S5-05 | S5-01.* retired (S5-01.pan.1, .card.1-4, .fbw.1) |

Other strings retired by SCRIPT section 32.6 (no step retired with them): S0-06.cap.2 and .cap.3 (the marks 1× and 10×;
S0-06.cap.6 instead), S3-01.ttl.1 (STEP.ttl.3 instead), C2-01.pan.2 (C2-01.pan.3 instead). SCRIPT now has 509 live rows;
`src/lesson/strings.js` must be regenerated and the retired keys must leave it (Wave B).

The window block of S2-05 / S2-06 (nearer form (b)) stays in the code until S2-11 is built and then goes; the cell
block of S2-04 stays.

### U.8 The main route in order (design seconds; tiers)

Scene 0: S0-01 (SHORT, 90), S0-02 (MAIN, 15), S0-03 (SHORT, 20), S0-04 (MAIN, 35), S0-07 (MAIN, 40), S0-09 (MAIN, 25),
[S0-05 EXTRA], S0-06 (SHORT, 35) = 260.
Scene 1: S1-01 (25), S1-02 (30), S1-03 (30), S1-04 (MAIN, 35), [S1-05 EXTRA], S1-06 (40), S1-07 (35), [S1-08 EXTRA],
S1-09 (20) = 215.
C1-01 (60).
Scene 2: S2-02 (25), S2-01 (25), S2-03 (40), S2-04 (70), S2-11 (70), S2-08 (20), [S2-09 EXTRA] = 250.
Scene 3: S3-01 (20), S3-02 (15), S3-03 (40), S3-04 (DEEPEN, 30), S3-05 (35), S3-06 (70), S3-11 (MAIN, 25), S3-12
(MAIN, 30), S3-07 (20) = 285.
C2-01 (60).
Scene 4: S4-01 (25), [S4-02 EXTRA], S4-03 (DEEPEN, 40), S4-04 (35), S4-05 (30), S4-06 (45), [S4-10 EXTRA], S4-07 (35),
S4-08 (20), [S4-09 EXTRA] = 230.
Scene 5: S5-05 (65), S5-02 (30), S5-03 (35), S5-04 (30) = 160.

Counted steps: 42 (SHORT 18, MAIN 22, DEEPEN 2); EXTRA 7 (S0-05, S1-05, S1-08, S2-09, S4-02, S4-09, S4-10; S3-08 stays
off in the default build). Pace keeper's DEEPEN steps: S3-04, S4-03 (70 s; sixth revision S3-04, S3-12, S4-03, 100 s;
fourth revision S1-05, S3-04, S4-02, 90 s). S3-12 is MAIN since round 3 (ruling L-1, D-025 (1)).

### U.9 Timing (re-time of parts B and H for Update 01)

Design targets (the "s" columns) and the driver method (characters / 15 + 1.5 s per press + authored animation; the
measured column is the T-006 QA recheck run `docs/research/evidence/T-006/qa/a-main-play.json`, which played the EXTRA
steps S1-08, S2-09, S4-09 because it was ahead, and counts S0-01 without putting the headset on). Nothing here is
measured with a student or on the headset.

| Part | Design s before | Design s now | Budget s now | Driver s measured before (D-017 run) | Driver s estimated now (round 3 wording) |
|---|---|---|---|---|---|
| Scene 0 The model room | 225 | 260 | 290 | 129.4 (incl. S0-05 15.9) | 138.0 |
| Scene 1 Blood flow | 250 | 215 | 260 | 212.8 (incl. S1-05 31.6, EXTRA S1-08 30.1) | 151.4 |
| Calm pause 1 | 60 | 60 | 60 | 61.1 | 61.1 |
| Scene 2 Many years | 310 | 250 | 290 | 307.3 (incl. S2-07 42.6, EXTRA S2-09 31.9) | 234.6 |
| Scene 3 What if the cap cracks | 230 | 285 | 305 | 242.4 | 286.7 |
| Calm pause 2 | 60 | 60 | 60 | 77.9 | 77.9 |
| Scene 4 Opening the artery | 270 | 230 | 250 | 269.3 (incl. S4-02 25.5, EXTRA S4-09 15.7) | 217.8 |
| Scene 5 Bat's explanation | 115 | 160 | 165 | 62.6 | 123.7 |
| **Total** | **1,520 = 25:20** | **1,520 = 25:20** | **1,680 = 28:00** | **1,362.8 (D-017: 1,367.0 = 22.8 min)** | **1,291.2 = 21:31** |

Slack inside the 28-minute budget: 160 s, plus 2 minutes to the 30-minute stop. With S0-01 counted at its design 90 s
(putting the headset on), the driver estimate is about 1,372 s = 22:52. Round 3 (U.13) moved the driver estimate by
+2.2 s (33 more characters to read in the rewritten SCRIPT rows) and no design second. Scene 3 is the tightest: its
driver estimate (286.7 s) already reaches its design target (285 s), because S3-05 and S3-06 run over their targets (D-017: accepted
until the class stopwatch run DC-033 decides).

Additions (design s): S0-07 +40, S0-09 +25, S2-02 +5, S3-11 +25, S3-12 +30, S4-06 +5, S5-03 +15, S5-04 +5, S5-05 +25
against S5-01 = **+175 s**. (S2-11 replaces S2-05 + S2-06 at the same 70 s.)

Cuts that pay for them (design s), each with what is lost:

| # | Cut | Saves | What is lost, and where it goes |
|---|---|---|---|
| C-1 | S0-05 (P0, the size of one red cell) MAIN -> EXTRA | 20 | The first prediction moves to S0-07 (P0h); the grade 7 link stays in the 1000× caption of S0-06 |
| C-2 | S0-06 four presses -> two (marks 1× and 10× given by the room) | 10 | Two fades; the heart and its artery are seen in the room instead |
| C-3 | S1-05 stain mode DEEPEN -> EXTRA | 35 | The grade 7 slide link and the "eater" idea for most students; the teacher guide carries it |
| C-4 | S2-05 + S2-06 (window block, map figure page, cap inset page) replaced by S2-11 at the model | 0 | The cut face at cell magnification (the lens shows the cap instead) and the map pages; one more dial run (five, F-183) is paid inside |
| C-5 | S2-07 leaves Scene 2; its heredity page dropped (S5-03 says it); its cards and run go to S5-03 | 65 (Scene 2) | Prevention moves to the end (S5-03 +15); net saving 50 |
| C-6 | S4-02 (entry at the wrist) DEEPEN -> EXTRA | 25 | The pulse link; the tube is not named on the main route (as today when it is dropped) |
| C-7 | S4-03 two forks -> one, MAIN -> DEEPEN | 20 | The second branch choice; the LO1 re-check stays in S4-01 |
| | **Total** | **175** | |

Check: 1,520 + 175 - 175 = 1,520 s. Every changed target is at or above its driver estimate, except Scene 3's two
D-017 steps (S3-05, S3-06), kept as decided there.

Routes (design targets; driver estimates in brackets):

| Route | Seconds | Against | Slack |
|---|---|---|---|
| Main (`route=full`) | 1,520 = 25:20 (driver about 1,291; about 1,372 with the headset put on) | 28:00 wrap-up | 160 s, plus 2 min to 30:00 |
| Main with the DEEPEN steps dropped (pace keeper) | 1,450 = 24:10 (S3-04, S4-03: 70 s; S3-12 is MAIN since round 3) | 28:00 | 230 s |
| Main with every EXTRA (80-minute version) | 1,730 = 28:50 (S0-05 20, S1-05 35, S1-08 40, S2-09 45, S4-02 25, S4-09 20, S4-10 25) | 28:00 | OVER by 50 s: in the double period EXTRA steps are offered as the pace keeper allows, never all |
| Scene 3 skipped by the teacher (`s3=skip`) | 1,255 = 20:55 (Scene 3, 285, replaced by S3-90, 20) | 28:00 | - |
| Diagram version of Scene 3 | 1,440 = 24:00 (S3-91, 40, in place of S3-02 to S3-05, 120) | 28:00 | - |
| Short route (`route=short`) | 605 = 10:05 (driver about 513) | 12-minute round, 45 s on and 40 s off | 30 s (as before) |
| Jury demo (`route=demo`) | about 431 s = 7:11 by the driver method (431.4 after the round 3 wording, +0.9 s), about 7:21 with the simplification page (measured before: 413 s) | about 7 minutes | none |
| Jury demo without Scene 4 (`route=demo5`) | about 366 s = 6:06 (measured before: 352.5 s) | about 6 minutes | none |

The short route: S0-01 (30), S0-03 (20), S0-06 (35, from the cutaway mark), S1-01, S1-02, S1-03, S1-06, S1-07, S1-09
(180), S2-90 at the model (15), S3-01 (20), S3-02, S3-03, S3-05, S3-06 (160), S4-04 (40, with S4-04.cap.0), S4-05 (30),
S4-06 (45, at the hearts, with S4-06.cap.3), S5-04 (30) = 605 s. It sees the cutaway at the first dial mark, at S2-90
and through Scene 4, and the two hearts in S4-06; S0-07 and S0-09 are not on it (adding S0-09 would cost 25 s of the
30 s of slack).

### U.10 Notes for the expert and the other owners

Status after the science review of round 2 (`docs/reviews/bio-2026-12-05-U01-round2.md`, D-025) in brackets.

- N-1 (biomedical-content-expert) S3-12 tier. [RESOLVED: MAIN, ruling L-1, D-025 (1).] It is the teacher's step 4, so
  students who built the paper model expect it, the healed crack (F-191, F-088) explains how the grandfather's narrowing
  grew in steps, and the worksheet asks it (B4 г). The heart attack chain (S3-05 -> S3-06) is not interrupted: the step
  comes after the call and the hearts (S3-11). The pace keeper keeps S3-04 and S4-03 (70 s).
- N-2 (expert, hemodynamics-sim-engineer, artist) Order and scale of the two outcomes: the fragment is shown from a
  PARTIAL clot with blood flowing past (nothing flows beyond a full blockage), it leaves through the model's far end,
  and the very small vessels it blocks are drawn larger with NOTE.note.34 (inset or lens); the healed crack is ANOTHER,
  small crack whose clot does not block. [Confirmed by the review; ART_BIBLE K.2.5 state 9 (the fragment lodging in the
  visible side branch after the blocked state) and the K row "Microemboli specks ... Scar Pale" still say otherwise -
  for the artist, routed by the coordinator; on the heart the S3-12 spots use the supply-overlay code, finding S-1.]
- N-3 (expert) «эмбол» gets its first use in S3-12.fbr.1 with the bracket form (G-084). [RESOLVED: kept on screen,
  ruling L-2.] On routes without S3-12 the word is never shown.
- N-4 (expert, artist) The supply overlay, the region that barely contracts and the scar use F-184's territory beyond the
  block, never named on screen ("one part", "the muscle beyond the blockage"). [Scar extent: ruling A-7.]
- N-5 (xr) Heart and artery names follow UI-123 (digit markers, ONE caption legend S0-07.cap.3); the stand plates of the
  first draft of this part are withdrawn (no word on an exhibit). [RESOLVED: no second legend page; the diagonal and
  septal branches are not named on screen (ruling L-3, G-185: teacher guide only, a physician to write the names); the
  labels tool is offered only after S0-04.fbr.1 on the route.]
- N-6 (render) The lens follows D-021 / D-022; its open state completes a step only where U.5 says so. It states its
  own computed magnification (about 3,000×), slow motion, 1/N and a scale bar (finding S-4, ruling C-3).
- N-7 (xr, expert) Two exhibits at different magnifications in one view (hearts, cutaway) meet the one-value strip:
  UI-121's plates and NOTE.note.32. [RESOLVED for row 1: the strip and ROOM.cap.1 follow the step's ACTIVE exhibit; the
  hearts carry their own value (3×).]
- N-8 (sound-designer, sim) One cycle driver: "stairs" raises the rate of the hearts, the monitor and the heartbeat
  together to 100 per minute (about 8 beats up, 12 down), the only rate change (F-188, FN-U-S2); from S3-05 on one
  steady rate is kept (F-164); the model's blood never pulses, and the cutaway's flow sound does not change with the
  narrowing (FN-U-S1; inside the lens `speed` may follow the drawn cells, `swirl` 0 everywhere; D-025 (5)).
- N-9 (xr) S5-05: one press per piece [RESOLVED, D-024 (2)]. The wall is pre-placed (the teacher's step 1 named by the
  hover line S5-05.name.6), which saves one placement.
- N-10 (all) Scene 2 is now about formation only (the teacher's steps 1-2); prevention (S2-07's paths) is in S5-03,
  forward-looking for Bat (F-193). "Nothing in Scene 2 is dropped by the pace keeper" still holds.
- N-11 (qa-verifier) New audit hooks: `magnifier_open(station)`, `build_complete`, `select(Model_Heart_*)`, the heart
  state ((a), (b), (c), (c) reopened, (d)) and the cutaway state readable for shots; every new step reachable and
  skippable; NOTE.note.30 present in every frame with the model's cells and the lens closed, NOTE.note.35 while the
  lens is open (D-033 (1)); «Бодит цус» on the stand; the lens closed after S0-09; CALM.pan.5 on calm panels in the
  room from S3-05 to the end of S4-06; the total timing per route.
- N-12 (expert, render) [RESOLVED: D-024 (3), ruling L-6.] F-155 and S4-04.cap.0 follow the cutaway's 40×.
- N-13 (expert) S4-06.fig.1 and finding S-2 (open, round 3). Page 1 now shows NO difference between saved and dead
  muscle (state (c) reopened: everything beyond the block still barely contracts); the drawn size that can differ from
  student to student (the scar, larger after "wait" in S3-06; G-07) first appears on page 2. G-07 wants its label with
  every drawing of such a size. Default taken: S4-06.fig.1 stays on page 1 as SCRIPT's gloss says (it is also the demo's
  only page) and stays visible under the hearts on page 2; if the two BODY lines of page 2 (S4-06.pan.1) leave no room,
  the expert decides which line moves. [RESOLVED round 4 ruling 2: page 1 S4-06.fig.2; G-07 label NOTE.note.36 in the
  strip in state (d); S4-06.pan.3 on page 3; fig.1 only on the diagram fallback.]
- N-14 (expert) S5-03 and finding S-3: the tobacco card (S2-07.card.1 «Тамхи татах») names a factor, not Bat's habit;
  its switched state is drawn as "never starts" and its unswitched face never pictures Bat smoking. Default: no new
  label; if the expert wants the switched state named in words, SCRIPT adds the row. Hint 1 of S5-03 is proposed as
  S5-03.h1.1 with the retired S2-07.h1.1 text (finding S-13). [RESOLVED round 4 ruling 1: S5-03.h1.1 added; the switched
  state named in words by S5-03.fbr.2-4.]

### U.11 Open questions (defaults taken under D-008; nothing waits for an answer)

- O-1 (owner) Settled: the school logo poster (D-019, D-020 (3)).
- O-2 (owner) Variant H gives the headset 5:00-30:00. The main route is 25:20 of design targets including putting the
  headset on, so a class at the design pace takes the headsets off at about 30:20; slower students are wrapped up by the
  28-minute mark (class minute 33 at the latest). Settled by default, D-024 (4); the teacher starts step 5 at 30:00 with
  the students who are done.
- O-3 (owner) The jury demo is about 7:11 (7:21 with the simplification page) by the driver method, not yet measured;
  it shows the two hearts (stairs), the cutaway with the magnifier, the decades on the cutaway, the balloon and the
  hearts after the stent (page 1: the flow back on the overlay). Settled by default, D-024 (5): "about 7 minutes".
- O-4 (xr) Settled, D-024 (2): one press per piece (65 s).
- O-5 (expert, xr, artist) Settled, D-024 (3): the cutaway is the model of Scene 4.
- O-6 (owner; bio part 5 question 1) S3-12 MAIN removes 30 s from what the pace keeper can drop. Default taken, D-025
  (1); the cost and what pays if the pilot runs long: U.13.
- O-7 (owner; bio part 5 question 3) The worksheet homework keeps the F-170 shares of DEATHS, labelled, with the case
  shares offered as the alternative data set (D-025 (3); WORKSHEET, TEACHER_GUIDE section 2.1).

### U.12 Reviews owed for this revision

| Reviewer | What |
|---|---|
| biomedical-content-expert | Seventh revision (round 3): that findings S-1 to S-14, T-1 to T-11, W-1 to W-5 and rulings L-1 to L-7, C-1 to C-3 are applied as ruled (U.13 table); N-13 (S4-06.fig.1 on page 2) and N-14 (the tobacco card; S5-03.h1.1 row); the teacher guide's new Mongolian sentences (sections 4, 5, 6, 9, 10) and the worksheet's rewritten items (A3 в, A5 б, B3 в, B5 б, the homework) |
| xr-interaction-engineer | U.4 against the layout review; the lens closing at S0-09's completion; ROOM.cap.1 following the active exhibit (3× at S3-11); CALM.pan.5 in the room; the badge rule of U.3 |
| quest-render-engineer | The demo and main routes' exhibit states inside D-021 (the cutaway's narrowed states, the hearts incl. (c) reopened and the S3-12 overlay spots, the lens at about 3,000×) |
| sound-designer | U-9 cues for S0-07 (100 per minute, about 8 beats up, 12 down), the cutaway's flow sound (no change with the narrowing, FN-U-S1), S5-05 placement sounds |
| hemodynamics-sim-engineer | The age schedule's burden targets (ruling L-7: F-153 constant and the S1 F.2 profile); the S3-12 partial clot and the fragment leaving through the far end |
| qa-verifier | Completion conditions of U.5 and U.6 are machine-checkable; the arithmetic of U.8, U.9 and U.13; every id named in part U exists in SCRIPT section 32 or is marked "proposed"; the audit hooks (N-11) |

### U.13 Seventh revision (T-007 Wave A round 3, 2026-12-05): the science review of round 2 applied

Input: `docs/reviews/bio-2026-12-05-U01-round2.md` (PASS-WITH-FIXES), SCRIPT section 32 (commit 26a9c87), D-024, D-025.
The draft `docs/lesson/U01-new-lines-draft.md` is retired; every id in part U is now a SCRIPT row, S5-03.h1.1 included (SCRIPT 33). No step id was added, retired or renumbered in this revision.

Timing after round 3 (design targets; driver estimates by the method of U.9; nothing measured with students):

| Route | Design s | Against | Slack | Driver estimate |
|---|---|---|---|---|
| Main (`route=full`) | 1,520 = 25:20 (unchanged: S3-12's 30 s were already counted) | 28:00 | 160 s, plus 2 min to the 30:00 stop | 1,291.2 s = 21:31 (+2.2 s); 1,372 s = 22:52 with the headset put on |
| Main, the pace keeper's DEEPEN steps dropped | 1,450 = 24:10 (S3-04 30, S4-03 40; was 1,420 with S3-12) | 28:00 | 230 s | - |
| `s3=skip` / diagram version of Scene 3 | 1,255 / 1,440 (unchanged; S3-12 stays on the diagram route) | 28:00 | - | - |
| Short route (`route=short`) | 605 = 10:05 (unchanged; no S3-12) | 12-minute round | 30 s | about 513 s |
| Jury demo (`route=demo`) | about 7:11 (driver 431.4 s, +0.9 s), 7:21 with the simplification page | about 7 minutes | none | DC-033 / DC-T6-11 owed |
| Jury demo without Scene 4 (`route=demo5`) | about 6:06 | about 6 minutes | none | - |

What S3-12 MAIN costs and what pays if the pilot runs long. The design total does not move, so no cut is needed now:
the 160 s of slack stand. What shrinks is the pace keeper's reserve: a student 90 s behind at a scene boundary now
loses only S3-04 (30 s, at the Scene 3 boundary) and S4-03 (40 s, at the Scene 4 boundary) = 70 s instead of 100 s. The
rest of such a lag is carried by the 2 minutes between the 28-minute wrap-up and the 30-minute stop (H.3). If the class
stopwatch run (DC-033) shows the main route over 28:00, what pays is, in this order (H.2): (1) item 3, S5-02 and S5-03
leave the headset and become worksheet items (65 s; the worksheet already holds both: A5 / B5, side B part 2); (2) item
4, S2-11 without the magnifier (about 15 s); (3) item 5, Scene 4 shortened to S4-04, S4-05, S4-06 (about 120 s). S3-12
itself is not cut: the teacher's step 4 and the worksheet's B4 г) depend on it. Scene 3 keeps its 20 s of slack against
the 286.7 s driver estimate (S3-05 and S3-06 over their targets, D-017): its first relief stays S3-04 (DEEPEN).

What changed, by finding (review part 2; rulings part 3.4):

| Finding / ruling | Where in this document |
|---|---|
| S-1 pale specks -> supply-overlay hatching, muscle colour unchanged | U.4 (the two hearts, state (c) in S3-12), U.5 S3-12 |
| S-2 no recontraction on S4-06 page 1; recovery only in state (d) | U.4 (new state "(c) reopened"), U.6 S4-06 |
| S-3 S5-03.btn.1 "run to age 65"; Bat 15 today, never a smoker; his unchanged path ends in a typical deposit for 65 | U.2 item 9, U.4 (cutaway states), U.6 S5-03, U.7, D.4 |
| S-4 the lens shows its own computed ~3,000× with a scale bar | U.4 (magnifier), U.5 S0-09, U.10 N-6 |
| S-5 "another path" = a smaller, slower-growing deposit (no "thicker cap") | U.4 (cutaway states), U.6 S5-03 |
| S-6 STEP.ttl.1 «Алхам 1: Цус, холестерин» | U.3 |
| S-7 / L-1 S3-12 MAIN; pace keeper S3-04, S4-03 (70 s) | U.1, U.3, U.5, U.8, U.9, U.10 N-1, B.0.1, H.1, H.2, H.3 |
| S-8 / C-1, C-2 N about 43 (computed); 15 mm window with a 10 mm plaque | U.4 (place) |
| S-9 / L-6 Scene 4 on the cutaway: strip «{MMAG}×», «1 м={MM} мм», «Товчилсон»; NOTE.note.30 / .35 or NOTE.note.8 | U.4, U.6 S4-04 |
| S-10 / L-3 one legend; no diagonal or septal names; tool after S0-04.fbr.1 | U.3, U.4 (free tools), U.5 S0-07, U.10 N-5 |
| S-11 lens closed at S0-09's completion | U.4 (magnifier), U.5 S0-09, U.6 S0-06 |
| S-12 CALM.pan.5 in the room, S3-05 to the end of S4-06 | U.2 item 3, U.4, U.5 S3-11 |
| S-13 S5-03 hint 1 | U.6 S5-03 (S5-03.h1.1 proposed), U.10 N-14 |
| S-14 stairs 100 per minute, about 8 beats up and 12 down, the only rate change | U.2 item 8, U.4, U.5 S0-07, U.10 N-8 |
| L-2 «эмбол» kept | U.5 S3-12, U.10 N-3 |
| L-5 STEP.ttl.3 is the title of S3-01 | U.3, U.6 S3-01 |
| L-7 age schedule 25-65 and burden targets; S2-02 "30 years", S2-90 "50 years" stand | U.2 item 1, U.4 (cutaway states), U.5 S2-11, U.6 S2-02 |
| ROOM.cap.1 = the active exhibit's magnification (3× at S3-11) | U.4, U.5 S2-11 and S3-11 |
| SCRIPT rewrites R-1 to R-11 (wording in the intents) | U.5 S0-07, S0-09, S3-11, S5-05; U.6 S0-06, S4-06 |
| Retired strings (SCRIPT 32.6) | U.7 |
| T-7 "the grandfather is well today" -> "lives with his narrowing; no heart attack" | B.0.1 |
| D.6 bins instead of cards (consistency with U.5 and SCRIPT S5-05.cap.1) | D.6, H.3 |

Disagreements with the review: none on the science. Two open points are put to the expert as defaults (N-13
S4-06.fig.1 on page 2; N-14 the tobacco card and S5-03.h1.1).

### U.14 Build notes (T-007 Wave B2, 2026-12-05): what the build does where part U left a choice

Built behind `?preview=1&u01=1` only (src/scenes/u01-room.js composes the owners' parts; the student build and
`?preview=1` alone are unchanged and keep their audits). Choices made in the build, each inside part U:

- S4-06 page 1 at the hearts is TWO one-line captions with "next" (S4-06.fig.2 line 1, then line 2), not a full
  panel: a full panel stands in front of both hearts, and line 2 (40 characters) does not fit beside a caption button
  (29). The heart in state (c) reopened stays in view while the student reads about it (finding S-2). One press more.
  Pages 2 and 3 stay full panels (their text needs three BODY lines); the hearts are seen in state (d) only between
  them. Owed (expert): a page-2 wording that fits a caption, or the ruling that the full panel is accepted.
- STEP.ttl.1 is the title of the first FULL panel of Scene 1 that the route shows (S1-02.fbr.1; S1-03.fbr.1 on the
  demo): the name question is a question layout, which has no room for a title row (21.7 degrees used). STEP.ttl.2 is
  the title row of S2-02's card page (the card pictures give up 3.1 degrees). S5-03.ttl.1 titles S5-03's last page
  (S2-07.pan.3): the card page with its button row has no room for it.
- NOTE.note.34 is not shown: no inset or lens of the very small vessels is built (S3-12 mark 1 shows the fragment
  leaving and the spots on the heart only). The note returns with the inset (bio / sim owe it).
- The lens strip: «{LMAG}×», «1 м={MM} мм» with a decimal comma («1 м=0,33 мм» at 3,000×; SCRIPT has no µm form of
  STRIP.fld.scale.8 yet), the lens' own slow-motion factor and «1/{N}»; the notes are the room's (NOTE.note.30 names
  the MODEL's enlargement, the cutaway is still in view) and NOTE.note.3 while the lens shows the back-eddy.
- The build bench's strip shows «Цаг зогссон» (nothing flows on the bare frame).
- The kit's bins and the five pieces are plain stand-in shapes (named `Room_KitBinBody_*`, `Model_BuildPiece_*`, no
  word on them); the art owes their look. The 40× wire and balloon meshes of Scene 4 are owed too: the cutaway shows the
  treatment stages by its own states (wire, balloon, stent, restored).

Driver runs of this build (src/dev/scene-play.js, `preview=1&u01=1`, desktop emulated XR; model seconds = active +
characters / 15 + 1.5 s per press; S0-01 counted without putting the headset on; nothing measured with a student or on
the headset):

| Route | Steps | Model s (driver) | Design s | Note |
|---|---|---|---|---|
| main (`pause=60`) | 47 | 1,615.9 = 26:56 (1,696 = 28:16 with S0-01 at its design 90 s) | 1,520 = 25:20 | the EXTRA steps S0-05, S1-05, S1-08, S2-09, S4-09 played (the driver was ahead); scenes: 0 198.9, 1 214.4, C1 61.4, 2 304.1, 3 299.2, C2 77.4, 4 264.8, 5 195.7 |
| short | 19 | 528.3 = 8:48 | 605 | Scene 3 202.1 against 180 (S3-05, S3-06 over, as D-017) |
| demo | 18 | 483.3 = 8:03 | about 431 = 7:11 | over by about 50 s: S3-03 49.7 / 40, S4-04 39.0 / 35 |
| demo5 | 16 | 414.2 = 6:54 | about 366 = 6:06 | the demo without S4-04, S4-06 |

Over their design targets on the main route (driver): S0-07, S2-11 (five dial runs of 6 s and the lens), S3-05,
S3-06, S3-12, S4-03, S4-06, S5-05 (five placements with their runs and five feedback pages) and S5-03. If the class
stopwatch run (DC-033) confirms it, the cuts of U.13 apply in their order (H.2 item 3 first).


### U.15 Fix round (T-007 Wave C, 2026-12-05): what the build does now

Built behind `?preview=1&u01=1` (QA review qa-2026-12-05-T-007-u01, bio review bio-2026-12-05-T-007-visual, D-033).

- Label strip in the room (D-033 (1), UI-121): NOTE.note.30 stands ALONE in every frame in which the model's enlarged
  cells are drawn (from S0-01 on; S5-04 too); the other notes (NOTE.note.31 / .32 / .33 / .36, .7 / .12 during an
  age run) take the slot only while no model cells are in view. With the lens open: NOTE.note.35 (NOTE.note.3 while the
  back-eddy shows). The strip is uploaded before the panels in a frame (its note changes in the frame the exhibit does).
  Time values: an age run «Секундэд {MO} сар» / «Секундэд {Y} жил» from the run's own lengths (S2-11 dial 20 months,
  S2-90 and S5-03 runs 10 years per second); the S3-12 fragment run its lapse K («190× удаан», still slower than real);
  a placement of S5-05 «Загвар», the bench at rest «Зогссон». The lens: «3000×», «1 м=333 мкм» (STRIP.fld.scale.9),
  its own K and 1/N. One number rule for computed values: four digits plain, five grouped.
- «Бодит цус» (QA M-1, D-033 (3)): xr's stand target on the cutaway, a free tool wherever the cutaway shows open
  blood (not on the bench, not in Scene 4's tool states). Named once, by S0-09.cap.3 (SCRIPT section 36, T-007
  2026-12-06): the stand is offered only from the moment that page is shown (main route: the page after S0-09.cap.1),
  never before. S0-09.cap.3 completes by "next" OR by the first press "on" (S0-09.fbr.1, caption with "next", then on
  to S0-09.cap.2; .cap.3 is never shown again). On .cap.2 and .fbr.2 a press "on" shows .fbr.1, then that page again;
  later room steps keep the stand as a free tool and never name it. Skipping S0-09 before .cap.3 does not offer it.
  Not on the short route (no S0-09) and NOT on the jury demo (its S0-09 is .cap.2 and .fbr.2 only; the stand stays
  hidden, D-033 (2); the strip's honesty labels stand: NOTE.note.30 at the cutaway, NOTE.note.35 with the lens open
  on .fbr.2 - captured 2026-12-06; section 36 says NOTE.note.35 stands whenever the cutaway is active, the build shows
  it with the lens open, D-033 (1)).
- S0-07: the instruction caption goes when "stairs" is pressed; the settled shortfall stays in free view 3 s before the
  feedback panel (bio m-13). The feedback's «Чиний таамаглал: {P0h}» line is the panel's title plus the answer as BODY
  line 1 (QA m-1: the joined line was 847 of 824.7 mm).
- S2-11: the lens at the cap is offered when the lens can show the cap in section (sim / art fix round); S2-06.cap.2
  stands only while it does (`labels.capSection`).
- S3-12 (bio B1, QA M-2): page 1 is the explain layout, title STEP.ttl.4 with both lines of S3-12.cap.1, no button.
  Each dial mark changes the room under ONE world fade (never a visibly shrinking clot): mark 1 the partial clot with
  blood flowing past, the grandfather's heart at rest with only the 2-3 spots ('a-spots'); mark 2 the healed, thicker
  deposit and the heart at rest. The "what if" flag stays on (NOTE.note.33 whenever the strip slot is free).
- S4-06 / S4-10 (bio M-3, m-4, QA m-7): the heart goes to (c) reopened when the contrast run restores the flow; the
  angiography picture leaves the front under one world fade before the hearts' pages (the cutaway stays down too, so
  the hearts' notes can stand); page 2 is S4-06.cap.4 then S4-06.cap.5 (captions with "next"), the legend's scar row
  from cap.4 on; page 3 a full panel. S4-10 shows the hearts' strip and S4-10.pan.1 in the caption layout without a
  button.
- Gauges and legend (bio M-1, M-2): xr's bars above the hearts read the cycle driver's ml per beat (digits on the
  healthy heart only); the legend plate (ROOM.call.1, ROOM.call.2, S4-06.call.1) shows whenever the overlay is on or
  stands. S5-05 uses the art's kit (BUILD_PLAN: each placement plays the cutaway's own states; no piece rests in the
  lumen); one-line feedback rows stand as line 1 of the next bin's caption (as the wrong-piece caption does).
- The hearts are the E-003 upright baked hearts (D-034, src/bio/heart-glb.js); the procedural hearts stand in until
  the GLB has loaded inside the boot warm-up, and stay if it fails (`HEARTS_GLB` in u01-room.js). Scene 4 shows the
  art's 40x wire and balloon on the cutaway (the wire out from the contrast run on).
- Timing trims (D-033 (2)): S4-04 on routes without S4-03 heads its balloon page with S4-04.cap.0 (one page less);
  S4-04.fbr.1 and .cap.3 share one page; the demo has two droplets (B.4), its S2-11 carries ROOM.cap.1's value line
  on S2-11.cap.4 for both runs, S1-07 leaves the U01 demo (since SCRIPT section 36 the demo keeps the «Бодит цус» stand
  hidden too: no page names it there), and the demo ends without the classroom task page S5-04.pan.3 (it is for a class).

Driver runs of this build (src/dev/scene-play.js, desktop emulated XR, the committed sim / art / xr sets plus this
lesson set; model seconds as in U.14; nothing measured with a student or on the headset):

| Route | Model s (driver) | Limit (D-033 (2)) | Note |
|---|---|---|---|
| main, as played | 1,604.9 | - | the driver is always ahead, so EXTRA S0-05, S1-05, S1-08, S2-09, S4-09, S4-10 played (136.5 s) |
| main without EXTRA | 1,468.4; 1,548.9 = 25:49 with S0-01 at 90 s | 1,560 = 26:00 | S2-11 with the lens on the cap again; the E-003 GLB hearts fitted by xr's layout (a run on a loaded desktop read 1,569.8: every step 0.6-1.6 s longer at half the frame rate - a desktop artefact) |
| demo | 444.8 = 7:25 (445.2 with the GLB hearts) | 450 = 7:30 | without S1-07 and the classroom page |
| demo5 | 378.5 = 6:19 | - | |
| short | 534.2 = 8:54 | 605 | S2-90 now plays its 5 s run |
| main, as played, with S0-09.cap.3 (2026-12-06) | 1,611.9 | - | SCRIPT section 36 wired; EXTRA as above (136.5 s); S0-09 26.3 / 31 (4 pages, 4 presses) |
| main without EXTRA, with S0-09.cap.3 | 1,475.4; 1,555.9 = 25:56 with S0-01 at 90 s | 1,560 = 26:00 | +7.0 s against 25:49 (one page of 63 characters + one press); 4.1 s of slack left |
| demo, with S0-09.cap.3 wired | 445.1 = 7:25 | 450 = 7:30 | unchanged: the demo's S0-09 is .cap.2 and .fbr.2 only and keeps the stand hidden (12.5 s, 2 pages) |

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
| LO1 | points to the coronary arteries on a heart, picks out the one this lesson is about, and says what they do for the heart muscle | Б9.2и, level I | S0-04 (U01: on the two hearts of the room), S0-07 | S4-01 (finds the same artery again on the picture of the coronary arteries; S4-03 is DEEPEN since U01); paper Q1 | Yes (pp. 52-54). The name of the single artery is an extension |
| LO2 | tells a red cell, a platelet and a white cell apart by shape and gives one job of each (carrying, clotting, defence) | Б9.2к in part: blood-cell criterion А, levels I-II; revision of Б7.2ж | S1-02 to S1-06 | S3-02, S3-03 (uses it to predict and identify what sticks to the crack first); paper Q2 | Yes (pp. 57-63). Extension inside it: the scale statement and "blood is crowded, this view is thinned" (S0-05, S1-07) |
| LO3 | explains in the right order, in their own words, how a fatty deposit forms INSIDE the artery wall over decades (fat enters the wall, white cells follow and stay, the deposit grows outward first, the channel narrows late), and gives at least two habits and heredity as causes | Б9.2и first half, level II | S2-02, S2-01, S2-03, S2-04, S2-11 (U01); causes in S5-03 (U01: the life paths of the old S2-07) | S2-08, S5-05 (U01, build the model), S5-03; paper Q3 and the open question Q6 | Yes, simplified (pp. 54-55). Extension: growth inside the wall with the channel preserved; the named cell types |
| LO4 | explains what follows when the deposit breaks open: platelets stick first, fibrin threads and red cells make a clot, the blood stops, and the heart muscle beyond it does not die all at once: it begins after a delay and goes on for hours (`[FACT: FN-33 muscle injury timeline, measured in animal experiments]`) | Б9.2и, level III (consequences); blood-cell criterion А, level III terms «цус бүлэгнэх», «фагоцитоз» | S3-02 to S3-06, S3-11 (U01: the hearts after the blockage), S3-12 (U01, DEEPEN: fragments, healing) | S3-07, S5-05 (U01); paper Q4 and Q6 | Yes for the sequence (pp. 55, 62-63). The timeline corrects the textbook's 20-minute sentence (p. 56): teacher note needed |
| LO5 | judges what lowers the risk and what to do in the first minutes: chooses changes that slow the deposit, says which cause cannot be changed, and says "call `[FACT: FN-35 emergency number]` at once" with a reason; reads a small table of real numbers and draws one conclusion from a graph | Б9.2и second half, level III (evaluates prevention); level IV through the paper task only | S0-07 (U01: rest and effort), S3-06, S4-07, S5-03 (U01: Bat's advice with the life paths) | S5-02, S5-03; the classroom rules task (U01, worksheet); paper Q5; the data-to-graph task (homework in the 40-minute plan) | Prevention: yes (pp. 53, 56). The emergency call was not found in the textbook pages read: extension. Level IV is NOT reached inside the headset |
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

### B.0 Sixth revision (Update 01): the class plans now in force

The tables B.1 to B.3 below the line "History" are the plans of the fourth revision, kept for the record. From this
revision the default class plan is Variant H (hybrid; U-7), with a double-period version and a station-rotation version
in which the teacher's paper model is one station. The teacher-facing version of all three, in Mongolian, is
`docs/lesson/TEACHER_GUIDE.md` section 2.

#### B.0.1 Variant H, the 40-minute lesson, one headset per student (default)

The lesson before (5 minutes at its end, not part of the 40), as in B.1: topic and headset announced (content notice),
the private question about travel sickness and migraine, worksheet side A (pre-questions).

| Class minute | Where | What happens | Headset minutes (design) |
|---|---|---|---|
| 0:00-5:00 | Class, the teacher | The teacher's slide 1: Bat's story and the question "how does this disease form - and can it be prevented?" (the teacher may tell the parents-in-Korea detail; it is not in the headset). The two controls (trigger, calm-view button); "take the headset off if you feel unwell"; what will be seen ("a model of what could happen if the deposit cracked; nobody is hurt; in the story the grandfather lives with his narrowing today; he has not had a heart attack") | 0 |
| 5:00-9:20 | VR, Scene 0 | Headsets on, fit check, hand, calm view; the story card; the two hearts (rest, stairs); the cutaway and the magnifier; the dial descent | 4:20 |
| 9:20-12:55 | VR, Scene 1 | Blood inside the artery (Алхам 1) | 7:55 |
| 12:55-13:55 | VR, calm pause 1 | Glass opaque; the room comes back behind it | 8:55 |
| 13:55-18:05 | VR, Scene 2 | Age 15 at the model; inside the wall; the white cell; the decades on the model (Алхам 2) | 13:05 |
| 18:05-22:50 | VR, Scene 3 | "What if the cap cracks": crack, clot, the call; the hearts after the blockage; a fragment and a healed crack (Алхам 3, 4) | 17:50 |
| 22:50-23:50 | VR, calm pause 2 | Glass opaque; the screen is set up | 18:50 |
| 23:50-27:40 | VR, Scene 4 | How doctors open a blocked artery; the hearts after the stent | 22:40 |
| 27:40-30:20 | VR, Scene 5 | Back to today; build the model; a new case; Bat's advice; the log with the classroom task (Алхам 5) | 25:20 |
| 30:00-32:00 | Class | Headsets off (students still inside finish; the 28-minute wrap-up catches the slowest by minute 33). Two minutes in pairs: what did you see, how did it feel | - |
| 32:00-38:00 | Class, groups of 3-4 | The teacher's step 5: (1) explain the model to each other (the paper model if it was built in an earlier lesson, otherwise the worksheet drawing); (2) can coronary narrowing be prevented? (3) write three prevention rules on the worksheet | - |
| 38:00-40:00 | Class | Two groups read their rules; homework: advise someone at home with one rule and note their answer; the data-to-graph task (level IV); worksheets collected | - |

What moved out of the 40 minutes: the post-questions Q1-Q6 (side B) go to the first 5 minutes of the next lesson, or to
homework when no pilot is measured (the pilot needs them in class, E.3); the "four boxes" drawing becomes part of the
group explanation of step 5.

#### B.0.2 Double period (80 minutes): the teacher's paper model, then VR

Headset time stays at most 30 minutes; the paper model comes first, so that every student meets the VR steps as "my model,
seen from inside".

| Minute | What |
|---|---|
| 0-5 | Hook (slide 1) and the question; side A if not done the lesson before |
| 5-28 | The teacher's paper model, steps 1-4, with the kit (yarn, clay, foam, dried clay; scissors and glue safety, slide 6). Option offered in the teacher guide: split the red yarn into two strands (lining and outer wall) and put the yellow clay and the foam BETWEEN them, so the paper model already shows the deposit inside the wall (correction B-2) |
| 28-42 | VR block 1: Scenes 0-2 with calm pause 1 (design 13:05) and the EXTRA steps the pace keeper offers |
| 42-47 | Headsets OFF: compare the paper model with what VR showed for steps 1-2 (where does the fat go? who sits where?) |
| 47-60 | VR block 2: Scenes 3-5 with calm pause 2 (design 12:15) and EXTRA steps when ahead |
| 60-72 | Step 5 in groups: explain the model (now corrected), can it be prevented, three rules, advice for home |
| 72-80 | Post-questions Q1-Q6; collect |

#### B.0.3 Station rotation with few headsets (one headset for every three students)

Three groups, three stations, three rounds of 12 minutes, the same introduction (0:00-3:00, shortened slide 1).

| Station | What | Outcomes |
|---|---|---|
| A. Headset | The short route (U.9: 605 s = 10:05; 45 s on, 40 s off, 30 s slack); it sees the cutaway and, in Scene 4, the two hearts | LO2, LO4, LO6 |
| B. The teacher's paper model | Steps 1-4 with the kit on the worksheet (the corrected placement of the teacher guide offered); one student reads the step card, the others build; with a laptop, one student may drive Scene 2 in desktop mode instead | LO3, LO4 |
| C. Prevention desk | The pulse at the wrist; the risk-factor table; draft three prevention rules; the data-to-graph task | LO1, LO5 incl. level IV |

Step 5 as a whole class (explain the models, decide whether it can be prevented, agree on the rules) takes the first 10
minutes of the next lesson. Fewer headsets than one per three students: B.2's defaults below still apply.

History (fourth revision; superseded by B.0 where they differ):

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

### B.4 The jury demo route (about 7 minutes; sixth revision: cutaway and two hearts added, estimated)

Sixth revision (Update 01, D-018; IN FORCE - the fourth and fifth revisions below are history). The demo must show the
cutaway and the two hearts (U-7). Estimated by the driver method of the fifth revision (the per-step seconds measured
in the T-006 recheck where the step is unchanged; estimates where it is new or changed; not yet measured, DC-033 owed).
The story is told by the presenter in one sentence (no S0-04 on the demo; +10 s if the slot allows its page 1).

What the juror has experienced by about second 90: the two beating hearts and what the stairs do to the narrowed one
(model of the teacher's heart picture); the artery cut open lengthwise with blood flowing in it and the magnifier into
the cell scale; two presses of the magnification dial from that model into the artery; the time dial. Every action a single
aimed press, short lines only, never moved.

| Seconds (estimated) | Steps (in this order) | s per step (measured before / estimated now) | Why it is in the demo |
|---|---|---|---|
| 0-10 | S0-01 fit check | 9.5 / 9.5 | Comfort first |
| 10-28 | S0-07 demo form: "climb the stairs" on the two hearts, the shortfall, the takeaway (no P0h) | - / 18 | The owner's two hearts; correction B-6 |
| 28-41 | S0-09 demo form: the cutaway, the magnifier on the marked spot | - / 13 | The owner's cutaway; macro to micro |
| 41-73 | S0-06 from the cutaway mark: two presses, the micrometre page | 45.7 / 32 | Scale by the juror's own hand, no flight |
| 73-90 | S1-01 time dial | 17.5 / 17.5 | Honest time |
| 90-125 | S1-03 platelet (with the answers of S1-02); S1-07 true density | 16.5 + 18.6 | Mechanics = biology; the honesty moment |
| 125-225 | S2-02 at the model (P2 on the end ring); S2-04 white cell with TWO droplets (was three); S2-11 demo form (arrives at mark 45 with the P2 page, S2-11.cap.4, two presses to today's narrowing; no lens) | 15.6 / 17.1; 58.5 / 50.5; - / 32 | Predict-then-test on the model; the main surprise |
| 225-358 | S3-01 (the expert's "what if" page); S3-02; S3-03; S3-05 (first caption page); S3-06 demo form | 11.7 / 13; 13.6; 48.9; 31.5; 26.1 | RC-15 first; the life message; "a heart attack can also happen without such a clot" |
| 358-422 | S4-04 balloon on the cutaway (S4-04.cap.0); S4-06 page 1 beside the hearts, its illustration label | 39.1; 23.0 / 25 | Agency; the hearts after the stent |
| 422-431 | S5-04 page 1 (+ the simplification page, about 10 s) | 8.6 | Evidence of learning design |

Sum: 430.5 s = 7:11 to the end of S5-04 page 1, about 7:21 with the simplification page (fifth revision measured 413.0
s / about 7:03). `route=demo5` (without the Scene 4 block): about 366 s = 6:06; its story ends at the call, and the
juror sees the hearts only in S0-07. Route conditions for SCRIPT: the S0-07 demo form shows S0-07.fbr.2 without its
template line (a route-variant row may be needed); S4-06.cap.3 is not needed on the demo because S0-07 has named the
hearts.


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

The story frame (Q-04; U01: Bat and his grandfather replace Dorj, and the cockpit is the capsule docked in the model room - part U.2 and U.4): the student is a "nano-medic" in a cockpit that never moves. The patient is fictional and in the
third person; he is shown only as a diagram (RC-16); he survives.

### Scene 0 - Lobby and fit check (budget 4:00; U01: "The model room", budget 4:50, new steps S0-07 and S0-09, order S0-01, S0-02, S0-03, S0-04, S0-07, S0-09, S0-06 - part U)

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
| S0-04 (MAIN; U01-CHANGED: the expert's story page of Bat and his grandfather, the LAD found on either heart of the room - see U.6) | Page 1 (figure page): the patient card (age, "chest pain", a body diagram); the patient monitor appears, its needle begins to beat and the heartbeat is heard. Page 2 (task): the heart model in the world window with its coronary arteries drawn on the outside | "next"; then aim + trigger on the artery that runs down the front of the heart | `select(Cockpit_Heart_LAD)`. Another artery: the caption names it, the student tries again | Page 1: who the patient is, in one sentence. Page 2: "This heart feeds itself through these arteries. Find the one that runs down the front." After the hit: its name, and that these arteries feed the heart muscle itself (in the caption: the name is too long for a callout). No region of the heart is marked, hatched or named as fed by this one artery: no source has been read for it (FACTS F-027; science review AB-08). Reason: criterion level I asks the student to point at the coronary arteries and state their function; the student will have to find this artery again in Scene 4 | `[TERM: left anterior descending artery]` (extension) | `[FACT: FN-04 function of the coronary arteries; name and course of the lesson's artery. OPEN and not used by any step: the region this artery supplies]`, `[FACT: FN-45 heart rate used for sound and monitor]` | 35 | Highlights the artery, shows its name | Still model 1.0 m or more from the eye (UI-42). The monitor needle is the only thing that moves in Scene 0; the sound is anchored on the monitor, not on the model, which does not beat (SQ-01) |
| S0-05 (EXTRA since U01, was MAIN; cut C-1 of U.9) | A full panel (card layout) with four picture cards: a grain of rice, a coin, a dinner plate, a table | choose one | `predict(P0)` | "You will be magnified `[FACT: FN-01 main magnification]`. Guess: how big will ONE red cell look?" The word "guess" is there on purpose: this is the first prediction, and the panel says once, in words, that no answer is wrong (a pulsing hint cannot say it; review LD-10). Reason: commits the student to a scale idea before the dial shows it; it is the bridge to the grade 7 microscope lesson (Б7.2ж) | - | `[FACT: FN-03 red cell size and its size at the main magnification]` | 20 | Records "no prediction" | Card label lines of at most 7 characters, up to 3 lines, with four cards (UI_RULES C.2a budget 5) |
| S0-06 (SHORT; U01-CHANGED: starts at the cutaway mark, two presses, 35 s - see U.6) | The magnification dial in the control slot, with five marks drawn as pictures (heart, artery, channel, dots, cell). At each mark the world outside the glass is a STILL picture: the heart; the artery on its surface; the open channel of the artery; cells as dots, as under the school microscope, with one dot ringed; then hanging cells at full size, time stopped - the ringed dot is now a red cell in the same direction (the art bible's anchor through the fade). The label strip appears; at the last mark a 1 m scale rod (`Cockpit_ScaleRod`, without text) reaches out from the cockpit | dial step, four times | `dial(Cockpit_MagDial) == last mark` | Per mark, caption line 1: the new magnification at the largest text size; line 2: what you see. At the last mark: "The dot you saw is this red cell. You predicted a ... ." and the scale bar, shown by the rod. Reason: each mark is a separate press, so the student performs the scale change instead of being flown through it | `[TERM: magnification]` (revision) | `[FACT: FN-02]`, `[FACT: FN-01]`, `[FACT: FN-03]` | 45 | Sets the dial to the last mark with one fade; shows the scale bar line | RC-01, RC-10, UI-08, UI-11: each press is one fade of the world outside the glass (at most 0.5 s each way) while the cockpit and the panel stand still; the next press is locked for at least 1.0 s after the fade, so the four presses take at least 8 s; no zoom of the whole view. The heartbeat sounds more muffled at each mark and stops at the last (time stopped), where the monitor is drawn PAUSED. Each mark that shows cells carries its magnification line and, when cells are drawn separately, the thinning value (register X-20). The micrometre page of SCRIPT (`S0-06.pan.1`) comes between the third and the fourth press, as a page of its own turned by "next" (ruling on QA re-check m-4: a first-use page stands BEFORE the task that needs it, SCRIPT R-7; the unit first appears in the strip value «1 м = 50 мкм» and in `S0-06.cap.5` at the last mark). Counted in the 45 s; shown on the jury demo too (B.4; fifth revision default). Scene 1 begins with time stopped, so the first cell-scale view is still. DC-UI-05 |

Predict-then-test in Scene 0: P0 (size of one red cell), committed in S0-05, tested in S0-06 by a still red cell hanging
beside a grey outline of the chosen object. Recorded: the card chosen.

Scene 0 total: 225 s of 240 s (SHORT 155, MAIN 70).

### Scene 1 - Blood flow (budget 5:00; U01: budget 4:20, S1-05 EXTRA, badge «Алхам 1» - part U)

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
| S1-05 (EXTRA since U01, was DEEPEN; cut C-3 of U.9) | The white cell on the scan plate and a button "stain" beside it; after the press a figure page | aim + trigger on "stain": a figure page shows the scanned white cell and the same kind of cell as on a stained slide, flattened and dyed, side by side and reduced by ONE common factor, with the foot of UI-31 (scale bar and the picture's own magnification); the floating cell itself is not changed. Then, on a card page, choose the outline card with the matching nucleus (two cards) | `select(UI_Stain) && choose(UI_Type_*)` | "From outside, white cells look alike. A stain shows the nucleus clearly - as on your microscope slide." Then: this one is an eater of particles. Reason: honest about what can be seen; links to the stained slide of grade 7; introduces the idea of an "eater"; Scene 2 follows another eater, the monocyte, into the wall, and no card or label may suggest that the scanned cell was a monocyte (science review C-05) | `[TERM: phagocyte]` (textbook); second label `[TERM: neutrophil]` / `[TERM: monocyte]` (extension) | `[FACT: FN-13 stain mode: what a stain shows, nucleus shapes, share of each type; stain colour is not real colour]` | 35 | Shows the figure page with the name | Still pictures only. A slide card at smear size does not fit the read-out slot (a 40 cm disc against a slot of 17 x 20 cm): the figure page is UI_RULES' ruling (J.4, J.8 item 6). Strip notes in turn: "different magnification" and X-06. One dye tint until FACTS has a row for the colours (F-175). Card labels of up to 17 characters a line (two cards) |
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
| C1-01 (MAIN; U01-CHANGED: the room is swapped in behind the opaque glass - see U.6) | The cockpit glass turns opaque by a fade; one still panel; the room tone only (monitor drawn PAUSED, heartbeat silent) | Rests; may close the eyes. After 45 s a "continue" button appears, with one soft note and a short pulse in the controller; aim + trigger | `elapsed >= 45 s && select(UI_Continue)`, or skip. A thumb button during the pause does nothing: the student is already in a calm state (UI-21) | "Rest your eyes. Think: what did you see in the blood? How could the wall change over many years?" (SCRIPT `C1-01.pan.1`, three lines under the title `C1-01.ttl.1`; the first draft's "this artery is healthy" is withdrawn: no FACTS row, and F-077 makes early changes common at 15-19 - QA re-check m-9) Reason: a segment boundary with a question that makes the student retrieve Scene 1 and open Scene 2 (segmenting improved transfer in grade 6-7 pupils, R4 CL-60). The comfort effect of short pauses is not shown by any source read (R4 CL-32): the pause is kept for learning and prudence | - | - | 60 | Ends the pause at once and logs `pause_skipped` ("Skip step" is always available; UI-25; G-11 closed). The pause length is a preset: 60, 45 or 0 | RC-13, UI-13, UI-25. Nothing moves; this is the calm view with a thinking prompt |

### Scene 2 - The deposit over decades (budget 6:00; U01: budget 4:50, order S2-02 (at the model), S2-01, S2-03, S2-04, S2-11 (at the model), S2-08; S2-05, S2-06, S2-07 retired - part U)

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
| S2-01 (MAIN; U01-CHANGED: comes AFTER S2-02, inside; Bat's grandfather at 15 - see U.6) | The age dial at "15". The wall ahead looks smooth; a piece of it is marked. The small map in the read-out slot shows the whole artery cut across, with its three layers | aim + trigger on the marked piece of wall: it becomes the wall window, labelled as cut open, at true depth: the lining and, under it, the pale inner layer with a few yellow dots | `select(Artery_Wall_ScanZone)` | "He is 15 - your age - and feels fine. Look inside the wall." Then, with the map outlined: "The wall has three layers: outer, middle, inner." (on the MAP, at its own magnification - the window shows only the top of the inner layer). Then, at the window: "Under the cells of the inner layer there are already a few yellow dots: fat." Reason: the hook is personal without being about the student; it revises the three-layer wall of grade 8 (Б8.2ж) on the map, the one picture in which all three layers can be seen at once (the wall window shows only the lining and the top of the inner layer) | `[TERM: cells of the inner layer]` (G-034: a description; no international word on screen) | `[FACT: FN-16 wall layers and inner lining]`, `[FACT: FN-17 fatty streaks at teenage age]` | 25 | Opens the wall window | Wall-work layout: the marked wall 4.2-6.1 m ahead. Nearer form: none; the yellow dots are drawn as gatherings at least about 4 cm across (Scene 2 Place), so they are seen as dots, which is the observation. The window opens as a still change of material, not a motion. Callout on it: "cut open; colours added" (X-09). The map's magnification is digits on its frame (X-10) |
| S2-02 (MAIN; U01-CHANGED: asked first, at the model (age 15), 25 s - see U.6) | A full panel (card layout) with three picture cards of the artery cut across thirty years later: the channel narrowed steadily; the channel almost the same and the wall bulging outward; the channel wider | choose (P2) | `predict(P2)` | "Fat will build up in this wall for thirty years. What happens to the channel?" Reason: targets the commonest wrong picture (a lump growing into a pipe); the prediction must be made before the dial is touched. Picture cards: the key answer needs about 40 characters as text, and a drawing is clearer here than any sentence | - | - | 20 | Records "no prediction" | - |
| S2-03 (MAIN) | First an explain page: the cholesterol-carrying particles, with their size against a red cell. Then the age dial; enlarged fat particles in the blood near the wall ahead | "next"; dial step to the next decade (a run of 6.0 s): the particles are carried through the cells of the unbroken lining (never at a seam, never through a hole), gather under it, and a flat yellow streak forms in the wall window; then "next" through two figure pages | `select(UI_Next) && dial(Cockpit_AgeDial) == mark 2 && page == last` | Page before the task (SCRIPT `S2-03.pan.1`, first use): "In blood there are small particles that carry cholesterol. They are 350 times smaller than a red cell." Caption before the press: "Press the age dial and go 10 years forward. During the time-lapse the blood flow is hidden." After the run, TWO FIGURE PAGES of one still drawing (the mechanism, nearer form (a) of UI-17): a few lining cells cut across at a higher magnification, with its foot, in which particles are seen inside the cells and under them while the lining stays whole. Page 1 (`S2-03.fig.1`): "Here the inner layer is unbroken but works weakly. The particles pass through its cells and stay." Page 2 (`S2-03.fig.2`, one more "next"; the figure layout holds 2 lines): "No wound is needed." Last, at the window: "A yellow streak has formed inside the wall. This is a fat deposit (plaque)." (FACTS F-070, F-071: never "slip under", never "healthy lining".) Reason: the cause comes first; the mechanism cannot be seen in the world at any distance the layout gives (a 2 cm particle is a speck of 3-4 pixels at 4.2-6.1 m), so it is shown on a still picture, as RU-13 asks for shapes, and the world shows what can be seen there: the streak growing | `[TERM: cholesterol-carrying particle]` (G-066: a description; no name on screen, SCRIPT R-2); then `[TERM: fat deposit (plaque)]` (G-067) on its own page | `[FACT: FN-18 cholesterol-carrying particles enter and are retained in the wall; particle size; exaggeration factor]`, `[FACT: FN-20 stages of the deposit by decade]`, `[FACT: FN-25]` | 40 | Sets the dial to mark 2, shows the streak and the figure page | Wall-work layout. RC-11: the flow is replaced by still haze while the dial runs; the growing surface moves at most 5 degrees per second and stays at least 1.5 m away. Device check DC-R4-03. Nearer form (a) for the particles (Scene 2 Place); the streak itself is seen in the world. The 10 s added in the third revision are the first-use page and the figure page (SCRIPT R-7); the second figure page of the fourth revision fits the same 40 s (38 s by the arithmetic, part I.8) |
| S2-04 (MAIN) | Over the streak (and only there) a white cell rolls slowly along the lining ahead, stops and squeezes in at a seam between two lining cells; then the piece of wall around it as a lifted block | aim + trigger on the white cell ("go in"); the block appears; aim + trigger on each droplet (the cell swallows it and grows; after each swallow more droplets have arrived than before); then aim + trigger on "leave the wall" | `select(Cell_White_Adherent) && engulf_count == 4 && select(UI_Leave_Wall)` | While the cell rolls, its two labels are shown: the caption "Seen in mice; never filmed in a human coronary artery." (`S2-04.cap.3`, F-062) and the strip note "Rolling speed taken from small veins of animals." (`NOTE.note.15`, F-063's label; register X-15; one note at a time, so the mice label is the caption). Route variant (SCRIPT R-9): on the jury demo, which has no S2-03, the first caption is `S2-04.cap.0` "This is a fat deposit (plaque)." - the deposit's first-use form - before the cell rolls. Page 1: "You are this white cell. Clean up the fat." Page 2, after "leave": "More fat keeps arriving than it can carry away. It stays, calls more cells - and the wall grows thicker." (F-074; never "too full to move", "cannot move" or "trapped": science review SH-04.) Reason: the mechanic is the pathology; the student's own helper becomes part of the deposit (the lesson's main "aha"). Details in part D | `[TERM: phagocytosis]` (textbook); `[TERM: macrophage]` (extension, second label) | `[FACT: FN-19 white cell enters the wall, swallows fat, becomes a fat-filled cell and stays; such cells also multiply inside the deposit; sticking happens over the lesion, not on a wall without a deposit (F-060)]` | 70 | Plays the four swallows in 6 s and shows page 2 | Wall-work layout for the rolling, the stop and the entry: a white cell at 4.2-6.1 m is about 29-33 pixels (15.2 pixels per degree), enough to see it roll, stop and squeeze in (rolling 1.5 m at 0.2 m/s, about 7.5 s, real speed). The SWALLOWING is done on nearer form (b) of UI-17, the CELL BLOCK of art bible A.4: the roll is seen with the flow hidden (still haze; S1 B.4; NOTE.note.7 «Цусны урсгалыг нуусан.» taking turns with NOTE.note.15); then ONE world fade (about 1 s; no motion towards the face, RC-15) brings in a block of the wall around the cell, about 1.5 m along the stream, which stands still in the world window with its front about 3 m from the eye, labelled X-23 ("lifted out of the wall"); the flow stays hidden while the block is up, and the caption stands at its standard place (not wall work); the cell is then about 3 degrees (about 46 pixels) and grows, the droplets are about 1.5 degrees (about 23 pixels) and are taken with the aim cone (as the platelet of S1-03); no droplet is drawn larger than the art bible's sizes. After "leave" a second world fade (about 1 s) puts the block back and brings the flow back, and more cells are seen arriving at 4.2-6.1 m. No time limit. The time field follows the state (X-17) |
| S2-05 (U01-RETIRED: replaced by S2-11, U.5 and U.7) | Under a world fade at the start of the step, the WINDOW BLOCK (nearer form (b), art bible A.4: the piece of wall around the wall window, lifted out at the same magnification and true depth, 1.5 m deep, its cut face 4-5 m ahead, labelled X-23) replaces the shallow window; the small map in the read-out slot | dial step twice (two decades). After each (a run of 6.0 s): in the cut face of the block the deposit is larger, a cap covers the top of a soft yellow core; on the MAP the wall bulges outward and the channel bar barely moves (the bulge and the channel are map-only: art bible D.6). Then "next": the map as a figure page, with the ring of age 15 | `dial(Cockpit_AgeDial) == mark 4 && select(UI_Next)` | Before the presses: "Press the age dial twice." (`S2-05.cap.1`; route variant on the jury demo, which starts at mark 3: `S2-05.cap.5` "Press the age dial once."). Mark 3: "A soft fatty core grows inside the wall." Mark 4: "A cap covers it. Look at the channel." (not "firm": no line prepares a cap that later "became" thin, science review FM-08) Figure page: "You predicted ... . The channel is almost unchanged. He feels well." Reason: tests P2; replaces the concept's "mild narrowing" sentence with the R2 Q10 part B wording (Q-17), one sentence per panel | `[TERM: fibrous cap]` (extension; textbook phrase `[TERM: hard layer]`) | `[FACT: FN-20]`, `[FACT: FN-21 outward growth: channel preserved until the deposit fills a given share of the wall-bounded area; a person can feel well]`, `[FACT: FN-22 the cap: what makes it]` | 45 | Sets the dial to mark 4, shows the figure page | STANDARD layout (not wall-work: the upper caption place would cover the block). Nearer form (b), the window block (decided default after art bible A.4: a cut in the wall target zone shows at most 0.77 m below the lining, so the 1.1 m cap over the top of the core cannot be seen there at true depth). The block appears and later leaves only under a world fade (UI-08), never moves towards the student, stays at least 1.5 m away, and while it is in view the flow is hidden (it is hidden under the age dial anyway; RC-11). It stays through S2-06 and leaves under a world fade after S2-06's last page. Fallback if the block cannot be built: the notch at 7-11 m in the standard layout (a red cell 12-19 pixels). One world fade of about 1 s added: 35 s by the arithmetic for 45 |
| S2-06 (U01-RETIRED: replaced by S2-11, U.5 and U.7) | The window block of S2-05 and the small map (the last run is 4.2 s for seven years); then two figure pages: the map with the channel now narrower, and an inset in which the cap is drawn at true thickness next to a row of red cells for scale | dial step to the last mark (the patient's age today); then "next" twice | `dial(Cockpit_AgeDial) == mark 5 && page == 2` | Caption: "Now the channel narrows too." Page 1: "The danger is not only how narrow it is." Page 2: "It is what the deposit is made of: a big soft core under a thin cap." Reason: the second and third sentences of the Q10 part B wording, one sentence per page; sets up Scene 3. The thinness is stated by the measurement in the inset, as a fact about this deposit at this age; the cap is never drawn thinning (science review FM-08, C-16) | - | `[FACT: FN-22 thin cap: thickness in red-cell diameters]`, `[FACT: FN-23 the agreed mild-narrowing wording, sentence by sentence]` | 25 | Sets the dial to mark 5, shows page 2 | Standard layout with the window block of S2-05 (nearer form (b)); RC-11. The narrowing is seen on the map, not in the block. The block leaves under a world fade after page 2 (about 1 s: 25 s by the arithmetic for 25 - the tightest step of Scene 2; if the pilot shows it over, the fade moves into S2-07's first page turn) |
| S2-07 (U01-RETIRED as a Scene 2 step: its cards and run move into S5-03, U.6 and U.7) | Page 1 (card layout): four cards under the heading "what raises the risk" (for example tobacco, salt, exercise, heredity); the heredity card carries a drawn lock. Page 2 (figure page): two cross-sections side by side at his age today, "his path" and "another path". Page 3: one sentence | aim + trigger to switch at least one card, then "run to today" (the page turn); the second map redraws (5 s); "next" | `cards_changed >= 1 && select(UI_Run_Path) && select(UI_Next)` | Page 1: "Change something in his life at 15 and run the clock again." Page 2: the second deposit is smaller, its cap thicker; "model: the direction is real, the size is an illustration"; no cap thickness is printed for the second path (science review FM-12). Page 3: "Heredity cannot be switched - a reason to know your family and get checked." Reason: this is the second half of Б9.2и and criterion levels II-III (habits AND heredity; evaluating prevention). No blame: the cards are called "what raises the risk", not "what he did wrong". Details in part D | `[TERM: risk factor]` (textbook) | `[FACT: FN-24 risk factors: the list, which can be changed, the direction of each effect; the model's sizes are illustrative and labelled so]` | 65 | Runs the second path with one card switched | The run is a still diagram that redraws inside the panel, 5 s. The card layout of UI-34 has no button: "run to today" is its page turn (review LD-04). With four cards a label line holds 7 characters (up to 3 lines; C.2a budget 5): SCRIPT uses the short form «Дасгал» for exercise, and a name with a word of 9 to 11 letters would need a page of three cards; the button "run to today" is over the button budget in SCRIPT (section 18) and goes to the UI owner (review, section 3) |
| S2-08 (MAIN) | The log page for Scene 2: sentence with one gap | choose the word, "save to log" | `recap(S2) && select(UI_Log_Save)` | Takeaway: the deposit grows inside the wall for decades before the channel narrows. | - | `[FACT: FN-21]` | 20 | Saves the sentence | Still panel |
| S2-09 (EXTRA) | A figure page: the map one step further out, at a branching of the artery, with three places marked, and with the place of the cockpit marked just beyond the branch, on the wall opposite the dividing edge (science review SH-02) | choose where the deposit will start (P2x), then aim + trigger on "release tracer" at the branch and watch where it slows and keeps changing direction | `predict(P2x) && select(UI_Tracer_Branch)` | "Where does a deposit start most easily?" Reason: links flow to disease; EXTRA because it needs the tracer idea of S1-08 | - | `[FACT: FN-26 slow flow that keeps changing direction at the outer wall of a branch as the place where deposits start]` | 45 | Not offered | RC-07, UI-04: the slow, direction-changing flow is shown only inside the figure page, as a picture no wider than 15 degrees |
| S2-90 (short route only; U01-CHANGED: shown at the model, no "37 years" - see U.6) | Two still pages (figure layout) with the map at the patient's age today | aim + trigger on "next", then on "continue" | `page == 2 && select(UI_Continue)` | Page 1 (`S2-90.pan.1`): "37 years later: inside the wall a fat deposit (plaque) has grown." Page 2 (`S2-90.pan.2`): "A thin cap covers it." (15 to 52.) Route variant (SCRIPT R-9): the short route has no S2-03 and no S2-05, so page 1 gives the deposit and page 2 the cap their first-use forms, one new term per page. Reason: the bridge for station groups, who do Scene 2 at station B | `[TERM: fat deposit (plaque)]` (G-067), then `[TERM: fibrous cap]` (G-071), one per page | `[FACT: FN-21]`, `[FACT: FN-22]` | 15 | Continues | Still. 93 characters and two presses: about 9 s, inside the 15 s |

Predict-then-test in Scene 2: P2 (what happens to the channel), committed in S2-02 before any change, tested in S2-05
on the channel bar of the map. Recorded: the option chosen; in S2-07 also which cards were switched.

Scene 2 total: 310 s of 360 s (all MAIN; EXTRA and the bridge S2-90 not counted). Fourth revision: no target changed (the second mechanism page of S2-03 and the second page of S2-90 fit their targets). Third revision: S2-03 30 to 40 s (the first-use page and the mechanism page). Second revision: S2-03 25 to 30 s, S2-04 65 to 70 s. First revision:
S2-02 15 to 20 s, S2-06 20 to 25 s, S2-04 70 to 65 s, S2-07 70 to 65 s.

### Scene 3 - From crack to clot (budget 4:00; U01: "what if the cap cracks", budget 5:05, new steps S3-11 and S3-12 after S3-06 - part U)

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
| S3-01 (SHORT; U01-CHANGED: at the model, the expert's "what if" page, title badge - see U.6) | A still panel (explain layout) with a title, three lines and two buttons: "watch it here" and "watch it as a diagram" | choose | `select(UI_S3_Scene)` or `select(UI_S3_Diagram)`; the second leads to S3-91 | Title: "From the rupture to the clot." "Next the cap cracks and a blood clot (thrombus) forms. This is a model animation. Nobody is in pain in front of you." (SCRIPT `S3-01.pan.1`, first use of the clot term.) Reason: the student is told what is coming and chooses how to see it, privately and without giving a reason (R4 Q11, R6 recommendation 8). The choice is not shown on the cast screen or in the teacher summary. This page is on EVERY route that shows the tear, the jury demo included (fourth revision: RC-15 asks that the tear is announced, and the demo had dropped it); on the teacher-skip route (S3-90) there is no tear and no S3-01 | `[TERM: blood clot (thrombus)]` (G-086, a class B pair at first use) | - | 20 | Continues in the scene version | RC-15: announced at least 2 s before; RC-16. The two buttons give the same sound and the same pulse, so a neighbour cannot hear the choice (sound list H.5). Target 15 to 20 s: a full explain page takes about 11 s to read (UI_RULES hint table); the three lines are kept, because the warning is the reason for the step |
| S3-02 (SHORT; U01-CHANGED: asked at the model) | A full panel (card layout) with three picture cards: a red cell, a white cell and a platelet, each drawn as the student scanned it in Scene 1 | choose (P3) | `predict(P3)` | "If the cap cracks, what sticks to the crack first?" The question says "what", never "which cell": a platelet is not called a cell in this lesson (FACTS Ruling P; GLOSSARY G-007). Reason: the student must use what Scene 1 gave them (platelets are everywhere, also right at the wall). The feedback line comes with the test, in S3-03 | - | - | 15 | Records "no prediction" | 77 characters on the page: about 5 s of reading and one press; 20 to 15 s in this revision |
| S3-03 (SHORT) | Time dial with a "replay" mark. After the press: a 2 s cue (the cap outlined, a soft tone), then the cap tears at its edge and the soft core meets the blood; platelets that touch it are caught - a short catching thread (tether) is drawn at the moment each one catches - and change shape | dial step to "replay"; when the first platelets have been caught, scan one of them (the scan takes the nearest stuck platelet inside the aim cone: at 3-6 m a platelet is smaller than a target may be) | `dial(Cockpit_TimeDial) == replay && scan(Cell_Platelet_Active)` | Before: "Start the model animation." After the scan, the stuck platelet beside the smooth one from Scene 1: "It has changed shape and holds on." Then the "you predicted / you saw" page (rule 7) with one fixed line: "Platelets are everywhere, also right at the wall, and they are built to stick to a wound." (the feedback of FACTS F-059: it rests on what platelets are built for, not on the small excess at the wall). Reason: tests P3; the comparison on the scan plate turns "activated" from a word into a shape | `[TERM: activated platelet]` (textbook verb for "become active") | `[FACT: FN-27 where and how the cap tears; what is exposed]`, `[FACT: FN-28 platelet capture and shape change; time scale]` | 40 | Plays the crack, puts a spiky platelet on the scan plate | Wall-work layout or form (c) (Scene 3 Place). RC-15: side-on, at least 3 m away, unfolds over seconds, no sudden sound, nothing moves towards the face. Schematic materials, no gore. After the scan the replay runs its 2.6 s on behind the feedback page; on routes without S3-04 its 5.9 s stretch follows here, so that the pale mass has grown before S3-05 starts (S1 F.3, O-09), and the scan plate then changes to the still copy of the net (form (a), Scene 3 Place) with the strip note X-08. Nearer form: (c) preferred for the crack and the first platelets, (a) for the shape and, if drawn, the catching protein (X-18). No caption or hint asks the student to watch a platelet stop: at the wall a platelet already creeps at about 0.04 degrees per second, so a capture cannot be read from its motion; it is read from the tether drawn when it catches, the change of outline and the scan (S1 869c723, C.4 and F.3 CAPTURE). No step time changes. The time field follows the stage (Scene 3 label strip): no speed claim for the tear; "waiting between platelets cut out" for the first platelets (science review C-09, FM-09, FM-11). A calm view during the cue or the tear: when the glass clears, the first frame stands still for 1.0 s and the replay starts again from its 2 s cue (rule 4); during Scene 3 the calm panel also offers "continue as a diagram" (UI-24), which leads to S3-91 |
| S3-04 (DEEPEN) | A pale mass of platelets on the crack | dial step ("minutes later"; a stretch of 5.9 s): fine threads grow through and around the mass; then scan the clot: the scan plate shows a still piece of the net, enlarged, with its foot | `dial == stage 2 && scan(Artery_Fibrin)` | "The first clot is pale: it is made of platelets." After the scan: "Threads of fibrin fasten the clot. A protein of the blood turns into fine threads." Reason: corrects the usual red-lump picture (the clot is platelet-rich and pale first); fibrin is the textbook's own word, taught there for wounds and transferred here | `[TERM: fibrin]` (textbook) | `[FACT: FN-28 the first clot is platelet-rich and pale]`, `[FACT: FN-29 fibrin threads: origin, thickness against a red cell, exaggeration factor]`, `[FACT: FN-31]` | 30 | Shows stage 2 with the thread named | Wall-work layout or form (c). A thread, even at the science cap of 2 cm, is 3-6 pixels wide at every distance the layout gives: the threads are TAUGHT on the scan plate (form (a): a still copy at a higher magnification with the foot of UI-31), and the scan target is the clot as a whole (the nearest thread in the cone is taken). Flow is still haze during the replay (as RC-11): only the clot grows, slowly. 35 to 30 s in this revision (12.5 s of text, a stretch of 5.9 s, two presses) |
| S3-05 (SHORT) | The clot with its threads; the small map in the read-out slot; the patient monitor in zone M | dial step ("later"): the red stage plays for 12.0 s at the replay factor - red cells are caught where the blood has slowed, the clot turns dark red; on the small map the channel closes; during its last 4 s the flow bar of the monitor falls to zero while the needle goes on beating, and the flow sound thins and stops; then 4 s of only the heartbeat. Then "next" through two caption pages | `dial == stage 3 && page == 2`; "next" is dimmed until the quiet has passed (2 s press + 12 s stage + 4 s quiet = 18 s; 3 s of quiet in the demo) | Caption, read while the stage plays: "Red cells are caught in the net of threads. The channel is blocked." Second page: "About 15 minutes in a laboratory model; hours to days in a patient." Third page: "Such a clot can also break up and form again. Dorj's heart goes on beating." On routes without S3-04 nothing is added: the pale stage and the still copy of the net were seen in S3-03. Every route that reaches this step has shown S3-01, which gives the clot its first use, so the SCRIPT route variant `S3-05.cap.0` (written for a demo without S3-01) is not used (fourth revision). The jury demo shows the first caption page only (no second pages, B.4). The heart attack is not named in this step: S3-06 names it, as "the classic heart attack" (F-113). Reason: the visible end of the cause chain; the honest time label is the correction of the old title. The heart beating on over a silent artery works against the wrong idea that a heart attack means the heart stops at once (paper Q4) | `[TERM: blood clot]` (textbook; introduced in S3-01) | `[FACT: FN-30 red cells trapped where blood has slowed; the clot is red later]`, `[FACT: FN-31]`, `[FACT: FN-48 one steady heartbeat through the blockage, as a labelled simplification; "his heart keeps beating" may be said of this patient]` | 35 | Shows the blocked channel and the time spans | Wall-work layout or form (c): red cells are about 27 pixels at 5 m, 34-45 on the slope; no thread has to be read here (Scene 3 Place). The quiet is kept (ruling on SQ-16): it is followed by an action (S3-06); no held alarm tone (R4 Q11). The monitor is the seen twin of the quiet; from this step to the end of S4-06 every calm panel carries the line "The monitor is paused. Dorj's heart goes on beating." (rule 4). A calm view during the stage: it plays again from its start after 1.0 s of still first frame (rule 4). A calm view during the 4 s quiet: when the glass clears, the FULL quiet is held again (3 s on the demo) before "next" goes live (SOUND_LIST e99b692 B.3; decided default). 30 to 35 s in this revision: the 12 s stage of one replay factor (S1 O-09, default taken) |
| S3-06 (SHORT; U01-CHANGED: the call question inside the model frame, Bat beside his grandfather - see U.6) | Part 1 (explain page): two sentences. Part 2 (card layout): three picture cards. Part 3 (task): the clock dial in the control slot, its three marks drawn as clock faces without digits, and in the read-out slot a diagram of a piece of heart wall cut through - the muscle beyond the clot, outlined as a PART of the wall and not placed on a heart outline. Part 4 (question panel): two answers | "next". Then choose (P3b: when does the muscle beyond the clot die - all of it at once; not at once: it begins after a while and goes on for hours; only after a day). Then dial step three times along the clock, with one caption at each mark: at mark 1 the wall section is unchanged, at marks 2 and 3 it is hatched as dead from its inner side outward. Then choose "call the ambulance: `[FACT: FN-35]`" or "rest and wait" (sentence answers) | `select(UI_Next) && predict(P3b) && dial(Cockpit_ClockDial) >= mark 3 && select(UI_Call)`. "Rest and wait" gives one kind line in SCRIPT's wording ("one may feel like waiting: the pain is sometimes mild", F-135; the first draft's "many people wait" had no fact row), then the cost of delay as a direction and without any number of minutes ("the sooner the artery is reopened, the more muscle is saved", `[FACT: FN-34]`), and offers the call again | Part 1: "You have seen the classic heart attack - the kind found in most cases that have been studied. A heart attack can also happen without such a clot." (`[FACT: FN-52]`; the second sentence is said here, once, and stands on the simplification pages of the log.) Part 2: "The muscle beyond the clot gets no oxygen. When does it die?" Part 3, mark 1: "In animal experiments the muscle could still recover during roughly the first `[FACT: FN-33]`." Mark 2: "After that, cells die - from the inside of the wall outward, hour after hour." Mark 3: "Nobody can feel when that clock started. So the call comes first." Part 4: "He has pain or pressure in the middle of his chest and a cold sweat. What should the person beside him do?" Reason: the life message is an action the student performs, and the clock's last caption leads straight into it. The number of minutes stands in no answer card and on no dial mark: it appears once, in the mark 1 caption, with "in animal experiments", and the task cannot be left before the mark 3 caption (FACTS F-114: never without the animal-experiment words, never without the sentence about the call, never as a deadline or a safe time). "Pain or pressure", not "crushing pain": a mild pressure counts too (F-135). Recorded: P3b and the first choice | `[TERM: heart attack]` (textbook; first use with its second name in brackets, GLOSSARY G-079) | `[FACT: FN-52 the wording "classic heart attack" and the sentence on heart attacks without such a clot]`, `[FACT: FN-33 muscle injury timeline, measured in animal experiments: when death begins, how long it spreads, inner layer first]`, `[FACT: FN-34 warning signs; cost of delay, as a direction]`, `[FACT: FN-35 emergency number: the one string of rule 12]` | 70 | Skip form (SCRIPT `S3-06.pan.4`, route variant): the heart-wall diagram at its last mark stands in the read-out slot and, beside it, one explain page with the three clock captions in 3 lines ("in animal experiments", the 20 minutes and the call sentence together, as F-114 requires); then the call counts as made. The diagram stays in the slot and is not put inside the panel (a figure page holds only 2 lines). Jury demo form: part 1 and part 4 only (B.4) | RC-16: a diagram, no life-size or first-person suffering, no running counter and no number on the diagram (science review C-21, FM-14); the student moves the clock. P3b stays on picture cards (three cards: label lines of 11), because a drawn clock beside each answer helps; sentence answers of up to 39 characters would also fit now (UI_RULES C.2a budget 4). The call answer is a sentence answer row: SCRIPT `S3-06.ans.1` "Call the ambulance: 103" (26 characters; the number alone after a colon, read from the one string; it must fit with "112" too). Both the call made at once and the call made at the second offer get the same warm sound; "wait" gets the neutral press sound. The 20 s added to the target are the explain page and the three clock captions |
| S3-07 (MAIN; U01-CHANGED: at the model, after S3-11 and S3-12) | The log page for Scene 3 | choose the word, "save to log". A "more" button opens one extra line | `recap(S3) && select(UI_Log_Save)` | Takeaway: platelets first, then fibrin and red cells; the blood stops; muscle dies over hours. Extra line (optional page), in the wording of FACTS F-098: "Not every heart attack starts with a tear: `[FACT: FN-27 share of clots on an eroded surface, autopsy studies]`." If SCRIPT names the heart attack in the takeaway sentence, it is "the classic heart attack" (F-113). Reason: the erosion fact keeps the lesson honest without a second scene; it is also a teacher-guide note | - | `[FACT: FN-27]` | 20 | Saves the sentence | Still panel |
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
| C2-01 (MAIN; U01-CHANGED: in the room, no scale change, C2-01.pan.3 - see U.6) | The cockpit glass turns opaque by a fade. Behind it the scene changes to the treatment room and to a lower magnification | Rests. After 45 s "continue" appears; aim + trigger | `elapsed >= 45 s && select(UI_Continue)` | "The ambulance is on its way. Rest your eyes. Say to yourself in one sentence: why did the blood stop?" Then: "Next you will see the whole artery, as doctors do: a different magnification." Reason: a self-explanation prompt at a segment boundary; the scale change happens while nothing is visible, and is announced | - | - | 60 | As C1-01 | RC-13; RC-10, UI-10, UI-13: the change of scale happens while the glass is fully opaque, never as a zoom, and without a sound of its own. A calm state after the blockage: the panel adds "The monitor is paused. Dorj's heart goes on beating." (rule 4) |

### Scene 4 - Tube, balloon, mesh tube (budget 5:00; U01: in the model room, budget 4:10, S4-02 EXTRA, S4-03 DEEPEN, new EXTRA S4-10 - part U)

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
| S4-02 (EXTRA since U01, was DEEPEN; cut C-6 of U.9) | A full panel (card layout) with three picture cards of a body outline, each with one place marked: chest, neck, wrist | choose (P4a) | `predict(P4a)` | "The tube must reach the heart. Where does it enter the body?" After the choice: "Usually through the artery at the wrist - where you count your pulse." ("usually" is required in every such line: FACTS F-122) Reason: a surprise that connects to something every student has done (pulse counting, Б7.2е; «Биологи IX» p. 50) | `[TERM: flexible tube]` (G-096) | `[FACT: FN-37 entry at the wrist artery and the route to the heart]` | 25 | Shows the route | A route line on a diagram; no picture of a puncture (R4 Q11) |
| S4-03 (DEEPEN since U01 with one fork instead of two, 40 s - cut C-7 of U.9; was MAIN; tier changed from SHORT in the second revision: it carries the re-check of LO1, an outcome of the full lesson, and left the short route to pay for S1-07) | The artery-picture screen: first a small body outline with the route from the wrist, then the arteries of the heart with two forks | hold "advance" (control slot) to move the wire, in three stretches of at most 5 s each (to the heart, to the second fork, to the block); at each fork aim + trigger on a branch on the screen (left or right opening; then front branch or side branch) | `wire_at(UI_Angio_Block)`. Released: the wire stays where it is. A wrong branch: the wire slides back to the fork with one line saying where that branch goes | "Push the wire to the block. Choose the branch." Reason: the student uses LO1 under their own control; a wrong turn costs nothing but shows more anatomy. Recorded: wrong turns (count), never the time | `[TERM: guide wire]` (G-097: the official word with the plain word "wire" added; the ninth new term of the core route, H.4) | `[FACT: FN-37 branch anatomy for the two choices]`, `[FACT: FN-38 wire and tube diameters against the artery]` | 60 | Puts the wire at the block | The wire moves at one fixed speed while the trigger is held: no reward for speed, no arm movement; the ray may wander during the hold (UI-67). The first-use sentence for the wire is a page of its own before the task (`S4-03.pan.1`); it no longer names the tube (SCRIPT second pass: on the route where the pace keeper drops S4-02 the tube would have appeared without its first use and as a second new term on one page), so the tube is named only in S4-02 and not at all where S4-02 is not offered. On routes without this step (short route, demo) the first caption of S4-04 names the new magnification and the wire that is already in place (`S4-04.cap.0`; +5 s there) |
| S4-04 (SHORT) | The model: the wire through the clot, a folded balloon on it; the pressure gauge in the read-out slot, with a marked band | hold "inflate" (control slot): the needle reaches the band within 2 s; keep it there for 3 s, counted by three drawn ticks; then aim + trigger on "deflate" | `gauge_in_band >= 3 s && select(UI_Deflate)`. The gauge cannot pass the top of the band. Released early: the needle falls back; the ticks already earned stay | Route variant (SCRIPT R-9), only on routes without S4-01 and S4-03 (short route, jury demo), first: "A new magnification: cells and platelets cannot be seen here. The guide wire has passed through the clot." (`S4-04.cap.0`: these routes have neither S4-01 nor C2-01 to announce the scale change, and no S4-03 to name the wire.) Then, on every route: the balloon page (`S4-04.pan.1`, first use) and "Inflate the balloon into the marked band." While held: "For these seconds the artery is completely closed." After "deflate": "A real balloon stays pumped up for `[FACT: FN-39 real inflation time]`." - the real duration, named once (science review FM-03). The band carries no pressure number: the number belongs to S4-05 (expert ruling on G-09). Reason: force made visible: the clot and the deposit are pressed against the wall, not removed | `[TERM: balloon]` (G-098) | `[FACT: FN-39 real inflation time; artery closed during inflation]` | 35 | Shows the channel pressed open | Slow, small motion on a still model 1.0 m or more away. The longest hold of the lesson: 5 s (UI-67); DC-UI-09 asks whether that is tiring. No pressure value with a unit is shown until the glossary has the notation |
| S4-05 (SHORT) | A second balloon with the mesh tube folded on it, in place | hold "inflate" (at most 4 s) until the mesh tube is open against the wall; aim + trigger on "withdraw" | `stent_open && select(UI_Withdraw)`. Released early: the mesh tube stays as far open as it is (behaviour for biomedical review) | "Now the mesh tube, on a balloon of its own: `[FACT: FN-39 pressure, as a multiple of the air pressure around us]`. It stays and holds the channel open." Reason: the student sees why a balloon alone is not the end. Two steps are approved by the expert (G-09 ruled); any general sentence on the order says "usually" | `[TERM: stent]` (G-099) | `[FACT: FN-40 the stent: size, what it does, order of balloon and stent]` | 30 | Shows the mesh tube in place | As S4-04 |
| S4-06 (SHORT; U01-CHANGED: pages 1-2 beside the two hearts instead of the diagram, 45 s - see U.6) | The artery-picture screen and the patient monitor; then two figure pages with the heart-wall diagram of S3-06, then the closing page | aim + trigger on "show the flow": a liquid that shows up on the picture runs into the artery, which fills to its tip; the flow bar of the monitor leaves "not measured yet" and rises, and the flow sound returns, over about 3 s. Then "next": page 1, the diagram with the muscle that was saved and the part that died, under its fixed illustration label; "next": page 2, the same diagram with the scar; "next": page 3, the closing line | `select(UI_Contrast) && page == 3` | First caption (`S4-06.cap.0`): "The doctor injects a liquid that shows up on the picture. Press the button and watch the path of the blood." Then: "Blood reaches the tip again." Page 1 (figure page): the diagram with its legend WITHOUT the scar entry, and the two lines of its fixed label (`S4-06.fig.1`): "Illustration: how much muscle is saved differs from person to person. On average, earlier help saves more." (the label G-07 requires must stand with every drawing of a size that can differ). Page 2 (figure page, `S4-06.pan.1`, first use of the scar): "Dead muscle is not rebuilt. Later a scar forms there. A scar is not muscle." with the legend entry "scar (later)" added on this page (ruling on QA re-check m-4: the term is not shown before its first-use page). (FACTS F-128: "is not rebuilt", not "does not grow back"; dead muscle and scar are two legend entries and the scar is marked "later" - science review AB-18.) Page 3 (`S4-06.pan.2`): "In this story the treatment works completely. In real life it does not always." (science review C-10; no sentence says that a stent always restores the flow.) Reason: the honest ending (he lives, with a scar). The dead part is slightly larger if the student first chose "wait" in S3-06: the decision, not hand speed, carries "time is muscle" (G-07: approved by the expert as an illustration, with this label and a teacher preset for one fixed ending, F.2) | `[TERM: scar]`. NOT a term here: the contrast agent (G-168 «тодосгогч бодис») is described, not named (ruling in part I.7; the word stays in the teacher guide) | `[FACT: FN-41 goal of treatment: prompt flow to the tip]` (its second half, the flow in the small vessels, is Unverifiable in FACTS and is not said to students), `[FACT: FN-42 dead muscle becomes scar]` | 40 | Shows the reopened artery, the diagram and the closing line | A diagram (RC-16), hatched with a legend in words on the figure pages (X-11: gets blood; gets no oxygen - can still recover; dead muscle; and from page 2 scar, later) and the animal-data label where the clock of S3-06 is recalled. Fourth revision: 35 to 40 s and the completion condition `page == 3` (one more page turn; 36 s by the arithmetic, part I.8). Jury demo: page 1 only, whose label is required there too; the scar is not named on the demo. The loudest moment of the lesson is reached by a 3 s ramp, not by a hit; no fanfare, because the next page speaks of the muscle that died |
| S4-07 (MAIN; U01-CHANGED: "look" on the cutaway; page 2 the expert's forward-looking line - see U.6) | A question panel with three answers: yes, it was taken out; no, it is still in the wall; it dissolved. Then two figure pages: the model cut across at the mesh tube; the map with other places in his arteries marked | choose (P4b), then "look": the cut shows clot and deposit pressed flat against the wall behind the mesh, still there; then "next": the map marks other places in his arteries | `predict(P4b) && select(UI_Look_Wall) && select(UI_Next)` | "The channel is open. Is the deposit gone?" Page 1: "No. Clot and deposit are pressed against the wall. The deposit is still there: the mesh tube opens this one place." Page 2: "The disease in his arteries remains: he will need medicines and care for his arteries from now on. What could have slowed it thirty years ago?" (FACTS F-123: "care for his arteries", not "a changed way of life", so that the line cannot be heard as blame; never "the stent cures" or "the artery is healthy again"; no drug is named.) Reason: guards against "a stent cures it"; turns the student back to prevention, the second half of Б9.2и | - | `[FACT: FN-42 what the treatment does not do: clot and deposit stay, pressed aside; the stent opens one place and the disease remains; other deposits remain]` | 35 | Shows the cut, the map and the closing question | Still model and still map. The 10 s added to the target are the second page |
| S4-08 (MAIN) | The log page for Scene 4 | choose the word, "save to log" | `recap(S4) && select(UI_Log_Save)` | Takeaway: the balloon and mesh tube reopen the channel at this one place; they do not remove the deposit, cure the disease or bring back dead muscle. | - | `[FACT: FN-42]` | 20 | Saves the sentence | Still panel |
| S4-09 (EXTRA) | A figure page: one strut of the mesh tube on the wall at the magnification of Scenes 1-3, with red cells beside it | aim + trigger on "look closer" to open it, "back" to close | `inset_opened && inset_closed` | "Back to cell scale for a moment: one wire of the mesh is as thick as `[FACT: FN-40]` red cells." Reason: reconnects the two magnifications | - | `[FACT: FN-40 strut thickness in red-cell diameters]` | 20 | Not offered | A still inset on a screen; no change of the whole view |

Predict-then-test in Scene 4: P4a (where the tube enters), committed and tested in S4-02; P4b (is the deposit gone),
committed and tested in S4-07. Recorded: both options and the number of wrong branches in S4-03.

Scene 4 total: 270 s of 300 s (SHORT 105, MAIN 140, DEEPEN 25; EXTRA not counted). Fourth revision: S4-06 35 to 40 s (its scar sentence moved to a page of its own). Second revision: S4-03 is MAIN; S4-06 30 to 35 s, S4-07 25 to 35 s. First revision: S4-04 40 to 35 s and
S4-05 35 to 30 s (the holds are now at most 5 s and 4 s).

### Scene 5 - Debrief in the headset (budget 2:00; U01: "Bat's explanation", budget 2:45, order S5-05, S5-02, S5-03, S5-04; S5-01 retired - part U)

Purpose: the student retrieves the whole story once more, applies it to a new case, and sees their own predictions next
to what happened. The class debrief and the worksheet follow with the headsets off (part B).

Label strip: hidden; the treatment room is still.

| Step (tier) | Sees | Does | Completes when | Panel says (intent) | Term | Facts | s | Skip | Comfort |
|---|---|---|---|---|---|---|---|---|---|
| S5-01 (U01-RETIRED: replaced by S5-05 "build the model", U.5 and U.7) | Four picture cards in mixed order: fat inside the wall; soft core under a thin cap; crack with platelets; clot blocking the channel | aim + trigger on the cards in the order of the story (first, second, third, fourth) | `order_complete`. A wrong order: the two swapped cards are outlined, the student taps again | "Put the story in order." Reason: retrieval of the whole chain (LO3 + LO4) in under a minute. Recorded: the first order given | - | - | 40 | Shows the right order | Still cards, 3 degrees or more each |
| S5-02 (MAIN) | A new case in two lines of text (question layout; `S5-02.pan.1` - one line cannot hold the case) and three sentence answers; after the choice the two-line life message replaces the two question lines (`S5-02.fbr.1`) | choose | `choose(UI_Case_*)` | "A 50-year-old's chest hurts or feels pressed, and a cold sweat has come. What do you do first?" (two lines; "in the middle of the chest" is on the optional sign pages `LIFE.*`) (call the ambulance: `[FACT: FN-35]`; give water and let them rest; wait and see if it passes). After the choice, whatever it was: "Do not wait to see if it passes. Call the ambulance at once." - the default life message of FACTS F-137. It does NOT say "do not drive there yourself": that sentence is held back until a Mongolian physician confirms it for soums far from an ambulance post. An optional "more" page shows the three sign lines of F-135 and the sentence "Some people have a heart attack without chest pain - women somewhat more often than men. Chest pain or pressure is still the most common sign in women and in men." No minute target, dose or percentage of the national guideline stands in these lines (rule 14). Reason: transfer of LO5 to a case that is not the patient of the story. Recorded: the first choice | - | `[FACT: FN-34 warning signs]`, `[FACT: FN-35]` | 30 | Shows the answer and the life message | The call answer is the glossary's action line (G-154), as in S3-06 |
| S5-03 (MAIN; redesigned in the third revision; U01-CHANGED: "Bat's advice" takes the life paths of S2-07, 35 s - see U.6) | A card page with three cards: smoking; much salt; heredity (the heredity card with its drawn lock from S2-07) | choose | `choose(UI_Risk_*)` | "Which of these can a person NOT change?" After any choice: "Heredity cannot be changed. The other two are habits, and habits can change. Knowing your family is a reason to get checked." Reason: the first draft asked which factor is "most common among adults in Mongolia" and promised the real numbers on the worksheet, but FACTS has no figure that may be shown to students for any of the four cards (smoking, F-140, is teacher-guide only until the national survey is read; diet figures, F-141, are Unverifiable): the question had no answer key. The new question has a key in sourced rows (F-130: tobacco and an unhealthy diet are habits; hereditary factors are among the conditions people do not choose), retrieves the locked card of S2-07, and tests the second half of LO5 ("says which cause cannot be changed"). It is a question with a key, not a prediction: the id P5 is retired from the prediction list | - | `[FACT: FN-24 risk factors: which can be changed]` | 20 | Shows the answer | Three cards: label lines of up to 11 characters (UI_RULES C.2a budget 5). Blame-free: the cards are circumstances and habits, never "what he did wrong"; the heredity line points to a check-up, never to fault |
| S5-04 (SHORT; U01-CHANGED: adds the classroom-task page S5-04.pan.3 - see U.6) | The medic's log. Page 1 (figure page): drawn marks for the four lines saved, the predictions made and the kinds identified (red cell, white cell, platelet), and the log code - six digits in two groups of three. Further pages, optional ("next"): the four takeaway sentences; "you predicted / you saw" for each prediction; "what we simplified" (thinning; slow motion, time-lapse and what they cut out; shortened treatment steps; enlarged fat particles and threads; two magnifications; the lamp; added colours; sizes the artist had to estimate; one steady heartbeat; the sounds - "No one can listen from inside an artery. Every sound here is made by the computer; none was recorded in a body."; and what the story leaves out - "A heart attack can also happen without such a clot." "In this story the treatment works completely. In real life it does not always.") | Reads page 1, then aim + trigger on "finish", which is on every page. Nothing is written or copied while the headset is on | `select(UI_Finish)` | "Your log. Predictions are guesses - scientists check theirs the same way." Then: "Take off the headset slowly." Reason: the student sees progress (the log) and the limits of the model (the simplification pages). The demo route and students who are ahead open the further pages; every simplification was also labelled where it was in view | `[TERM: medic's log]` | `[FACT: FN-51 the approved list of simplifications, one line each]` | 25 | Goes to the finish panel | Still panel. "Finish" ends the session cleanly: the sound fades before the headset comes off, and the next person who puts the headset on is asked "continue / new student" (F.3). The student does NOT copy the code: with the headset off nobody sees a screen (ruling on UI_RULES J.7 item 10; E.2) |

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

### D.4 Two life paths (S2-07; U01: moved into S5-03 "Bat's advice", the run shown on the cutaway - part U.6)

U01 (seventh revision, finding S-3): the paths are Bat's, who is 15 today. The run is S5-03.btn.1 "run to age 65" on the
cutaway; the path without the change (S5-03.call.1) ends in a typical deposit for 65 (F-077), never in the grandfather's
tight narrowing; the other path (S2-07.call.2) is a smaller, slower-growing deposit; S2-07.fig.1 stands under both. The
cards never show Bat as a smoker: every switch is towards the healthier choice. The rows below are the S2-07 design,
history where they differ.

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

### D.6 Build the model (S5-05; U01-NEW)

| | |
|---|---|
| Rules | The wall (red yarn) is already on the bare cutaway. Two racks of kit bins drawn like the classroom kit stand in their places (xr review 4.3; no words on them: the hovered bin is named in the caption's third line, S5-05.name.1-6, G-183); the student presses the bin of the piece that comes next in the story (one press per piece, D-024 (2)). A correct piece fades onto the model and the model plays that step. Five pieces: cholesterol (clay), white cells (foam), platelets (dried clay), fibrin (white thread), red cells (red clay); the cap forms by itself after the white cells. (Seventh revision: bins, as U.5 and SCRIPT S5-05.cap.1 say; the card page of the first draft is withdrawn.) |
| Success | The five pieces in story order. |
| Medic's log | The first order given (as S5-01 recorded it); the number of out-of-order choices. |
| A struggling student | A piece out of order gets S5-05.fbw.1 ("remember what happened first in the story") and stays in its bin; hint 1 is S5-05.h1.1 only while the first piece is pending; after two wrong choices the wrong bins dim (rule 6); hint 2 pulses the right bin; "Skip step" plays the five placements. |
| Why it teaches | Retrieval of the whole chain (LO3 + LO4) with the same pieces the class uses on paper: the VR model and the paper model are one model, so the corrected science (inside the wall; platelets at the crack) carries over to the group explanation of step 5. |
| What was cut and why | Free placement on the model (aim at the piece, then at a place): twice the presses and a target the size of a slot, for no extra learning. |

## E. Assessment design

Default (Q-34 and the pacing of a 40-minute lesson): the pre / post questions are on PAPER. The headset holds only the
predictions and the debrief of Scene 5, which are formative («явцын үнэлгээ» in the wording of the assessment
recommendation R6 cites) and are not a test.

### E.1 The questions (same concepts before and after; side A before, side B after, with different pictures and order)

Intent only; the wording is written in Mongolian in `docs/lesson/WORKSHEET.md` after biomedical review. (U01: `WORKSHEET.md` is now drafted, with these items, the five teacher steps and the prevention-rules task of step 5; it owes the biomedical review.) Answer keys are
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
| Predictions P0h (U01), P1, P2, P3, P3b, P4a, P4b (and P0, P1x, P2x if offered); the answer to S5-03; the first order of S5-05 (U01) | the option chosen | Formative: what the class believed before each scene |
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
9. (U01) The story people, Bat and his grandfather, are invented and said to be so on the first page. Scene 3 and the
   heart states after it are framed as a model of "what if the cap cracks", never as the grandfather's fate; Scene 5
   opens "back to today", where he is well with a narrowed artery (part U.2).
10. (U01) Many students live with grandparents, some with parents working abroad: the parents detail of the teacher's
   slide stays in the class introduction (the teacher decides whether to tell it), never in the headset; the call
   question puts Bat beside his grandfather, which is the most useful form of the life message for these students.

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
| G-20 | The patient's name and age on the patient card | DECIDED by the owner in D-018 (U01): Bat (grade 9) and his grandfather, whose age the expert sets with a FACTS row; the card shows no habit and no judgement (part U.2) | settled; the expert for the age |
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

Sixth revision (Update 01, IN FORCE; the tables after it are the fourth revision's, kept as history). The full re-time,
with every addition, every cut (C-1 to C-7) and the driver estimates, is part U.9; the summary:

| Scene | Steps counted (SHORT / MAIN / DEEPEN) | EXTRA steps | Target s | Budget s | Slack s |
|---|---|---|---|---|---|
| 0 The model room | 7 (3 / 4 / 0) | 1 (S0-05, 20 s) | 260 | 290 | 30 |
| 1 Blood flow | 7 (6 / 1 / 0) | 2 (S1-05 35, S1-08 40) | 215 | 260 | 45 |
| Calm pause 1 | 1 (0 / 1 / 0) | 0 | 60 | 60 | 0 |
| 2 Many years | 6 (0 / 6 / 0) | 1 (S2-09, 45) | 250 | 290 | 40 |
| 3 What if the cap cracks | 9 (5 / 3 / 1) | 1 (S3-08, off by default) | 285 | 305 | 20 |
| Calm pause 2 | 1 (0 / 1 / 0) | 0 | 60 | 60 | 0 |
| 4 Opening the artery | 7 (3 / 3 / 1) | 3 (S4-02 25, S4-09 20, S4-10 25) | 230 | 250 | 20 |
| 5 Bat's explanation | 4 (1 / 3 / 0) | 0 | 160 | 165 | 5 |
| Total | 42 (18 / 22 / 2) | 8 (210 s with S3-08 off) | 1,520 = 25 min 20 s | 1,680 = 28 min | 160 = 2 min 40 s |

Routes: main 1,520 s (driver estimate about 1,291 s after round 3; the D-017 run measured 1,367 s with three EXTRA
steps); DEEPEN dropped 1,450 s (S3-04, S4-03; S3-12 is MAIN since round 3, U.13); every EXTRA 1,730 s (over 28:00, so
never all); `s3=skip` 1,255 s; diagram 1,440 s; short 605 s (30 s of slack in a 12-minute round); jury demo about 431 s
= 7:11 (7:21 with the simplification page); `demo5` about 366 s. New term on the core route: «эмбол» (S3-12, MAIN, the
teacher's word, G-084, kept by ruling L-2); the cutaway, the hearts and the magnifier use phrases (G-174 to G-181).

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

Sixth revision (Update 01; in force, replaces the list below where they differ):

1. EXTRA steps are never offered (S0-05, S1-05, S1-08, S2-09, S4-02, S4-09, S4-10): no loss to the outcomes.
2. The pace keeper's DEEPEN steps: S4-03 (the wire; S4-04.cap.0 then names it), S3-04 (pale clot and fibrin as a
   stage). Saves 70 s. (S3-12, the teacher's step 4, is MAIN since round 3 and is not on this list: ruling L-1.)
3. S5-02 and S5-03 leave the headset and become worksheet items; S5-05 and S5-04 stay. Saves 65 s of headset time.
4. S2-11 without the magnifier (the cap inset as a figure page instead). Saves about 15 s.
5. Scene 4 shortened to S4-04, S4-05, S4-06 (S4-04.cap.0). Saves about 120 s (extension content, LO6).
6. Never cut: the fit check, the calm-view rehearsal, S1-07, the predictions P2 and P3, the white-cell task, the muscle
   clock with its call (S3-06), the recaps, S0-07 (the narrowing is not yet a heart attack), S3-12 (the teacher's step
   4), S5-05.

History (fourth revision):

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

Sixth revision (Update 01), the new weak points first:

- Variant H leaves about 9 minutes 40 seconds after the headsets at the design pace, and none if a class runs to the
  28-minute wrap-up. Step 5 is the part that may not shrink (the teacher's lesson ends there), so the post-questions moved to the
  next lesson; if the pilot shows the headset part running long, the first move is H.2 item 3 (S5-02, S5-03 to paper).
- Scene 3 has 20 s of slack, and its driver estimate already equals its targets because S3-05 and S3-06 run over
  (D-017). The class stopwatch run (DC-033) decides; S3-04 (DEEPEN, 30 s) is the only thing the pace keeper drops
  there since S3-12 became MAIN (round 3, U.13).
- Each return to the room is a world fade and a value caption (S2-11, S3-11, and the room-to-inside fades of S2-02 and
  S3-02): about 6 s of fades in all, inside the targets, but not measured.
- Two beating hearts, a cutaway with moving blood and the magnifier are new frame cost and new moving content in view;
  neither the budget (D-016) nor comfort (RC-03, RC-05) is checked yet (quest-render-engineer, xr-interaction-engineer).
- The story frame adds reading: S0-04.pan.1 and S3-01.pan.1 have three lines each now (the expert's rewrite), and
  S0-07 adds a prediction and two feedback pages. A student who reads slowly loses about 15 s in Scene 0.
- The build-the-model bin flow (S5-05) is new interaction: whether students find the right bin from its kit look and
  the hover name in the caption's third line is a device check (DC-UI-01 family).
- The pace keeper's reserve is 70 s since round 3 (S3-12 MAIN): a student 90 s behind at a scene boundary is no longer
  fully caught up by dropped steps; the 2 minutes between the 28-minute wrap-up and the 30-minute stop carry the rest,
  and the pilot's first move if the class runs long is H.2 item 3 (U.13).
- The new lines rest on FACTS rows written in one round without a second check (F-183 to F-193, "self-researched"):
  a row the human reviewers refuse changes its line, not the step's place in the route.
- S5-05 stays at 65 s: one press per piece (D-024 (2)); the choose-then-place form (about 90 s) is not used.

History (fourth revision):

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
| All Wave A owners (Update 01) | OWED for the sixth revision | See part U.12 (biomedical-content-expert, xr-interaction-engineer, quest-render-engineer, sound-designer, qa-verifier) |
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
