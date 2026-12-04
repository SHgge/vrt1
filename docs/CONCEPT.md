# Concept: "Inside the Artery — How a Heart Attack Happens" (WebXR biology lesson)

Status: version 2 (2026-12-03), rewritten after the Phase 1 research and content lock; NOT yet approved by the owner (GATE 1).
Version 1 (the proposal of the same day) is in git history; every sentence it changed is listed in `docs/content/FACTS.md`,
section "Concept corrections". Sibling project: `../VRbioMicroscopeDev` (VR BioLab).
Audience: EBS school biology, grade 8–9; the curriculum objective is grade 9 (Б9.2и; «Биологи IX», 2.4.2) (D-009, Q-list in
`docs/agent/BACKLOG.md`). Length: one lesson = 40 minutes (ministry order А/491), at most 30 minutes in the headset.
Hardware: Meta Quest 3S, Quest Browser, WebXR. The lesson is a competition entry (D-008).

This file is the overview. The binding documents are: `docs/content/FACTS.md` (every claim and number), `GLOSSARY.md` and
`SCRIPT.md` (every word a student reads), `docs/lesson/SCENES.md` (every step and its time), `docs/agent/UI_RULES.md`
(comfort and input), `docs/art/ART_BIBLE.md` (look), `docs/research/S1-kinematic-flow-model.md` (motion),
`docs/agent/PERF_BUDGET.md` (cost), `docs/audio/SOUND_LIST.md` (sound). Where this overview and one of them differ, they win.
Nothing has been verified on a headset, and no Mongolian line has been read by a teacher or a physician.

## 1. One sentence

The student becomes a "nano-medic" inside the left coronary artery of a patient: they see how blood really flows, watch a
fatty plaque grow in the wall over 37 years in a time-lapse, follow a crack in the plaque becoming a clot that closes the
artery (the classic heart attack), and then reopen the artery with a catheter, a balloon and a stent.

Key link: **the magnification dial**. In grade 7 the students looked at blood cells under a microscope (BioLab). Here a dial
goes 1× → 10× → 100× → 1,000× → 20,000×, each step a fade to a still picture, and they enter those cells' world.

## 2. Science that must be shown correctly

Every number has a sourced row in `docs/content/FACTS.md` (176 rows; research reports R1–R10, each checked by a second,
independent reader). Still owed: a human biology teacher and a physician.

Blood flow (the lesson artery is the front branch of the left coronary artery, 3.0 mm wide)
- Red blood cells: biconcave discs without a nucleus, about 7.8 µm across. One cell alone is only faintly coloured; blood is
  red because billions overlap.
- Blood is crowded: at true density the view would end about 12 cm in front of the glass. So the cells are thinned (1 of
  about N shown, N computed and stated on screen), and ONE fixed step shows the true density.
- Red cells fill the whole artery right up to the wall. There is NO cell-free plasma layer in an artery this size.
- Platelets (discs about half a red-cell width) are everywhere, only a little more frequent near the wall (1.2–1.5 times).
  A platelet is a piece of a cell, not a cell (the textbook says so). About 1 platelet per 20 red cells.
- White blood cells are rare (about 1 per 700 red cells) and are simply carried along a healthy wall; they do not roll on it.
- Flow is smooth: fastest in the centre, slowest at the wall. It pulses with the heartbeat, but at the slow motion needed to
  see single cells one heartbeat would last over an hour, so the cells near the seat move steadily and the heartbeat is
  carried by sound and the patient monitor.
- Most of the left artery's flow comes while the heart relaxes (after the second heart sound).
- At branches and bends there are sheltered spots with slow, changing flow; plaques tend to start there.

Plaque (atherosclerosis), over decades
1. At sheltered spots the lining is unbroken but works less well. LDL particles are carried through it and get stuck in the
   wall. No wound is needed. Smoking, high blood pressure, diabetes and a high LDL level make this more likely.
2. The stuck particles change chemically and clump.
3. White cells (monocytes) roll, stick, enter the wall and swallow the fat (seen in mice; never filmed in a human coronary
   artery). More fat keeps arriving than they can carry away; they stay and call more cells: the lesson's main "aha".
4. A soft yellow fatty core forms under a cap of fibres. The plaque grows inside the wall and pushes it outward first, so the
   channel barely narrows for years and the person feels well.
5. What makes a plaque dangerous is what it is made of: a large soft core under a thin cap.

The classic heart attack
1. The thin cap tears. (Not every heart attack starts with a tear, and a heart attack can also happen without such a clot;
   said once.)
2. Platelets are caught on the tear within thousandths of a second and pile up: first a pale plug.
3. A blood protein turns into fine threads (fibrin) that weave a net; red cells are caught and the clot turns dark red and
   closes the artery. About a quarter of an hour in a laboratory model; hours to days in a patient. Never "60 seconds".
4. The muscle behind the clot gets no oxygen. In animal experiments it could still recover during roughly the first 20
   minutes; then cells die hour after hour. Nobody knows how much time is left, so the call comes first.
5. Treatment: the ambulance team; the artery is reopened with a catheter (usually through the wrist artery), a balloon and
   a stent. The stent opens this one place; the disease remains. Dead muscle is not rebuilt; scar closes the gap.
6. Life message: pain or pressure in the chest, pain spreading to arm, shoulder, jaw or back, shortness of breath, cold
   sweat. Do not wait to see if it passes: call the ambulance at once. The number is ONE changeable string (103 as of
   2026-12-03, re-checked on two official pages before every release; a move to 112 is decided but not in service).

Honest scale and time (always on screen, read from the simulation's own constants)
- Scene 1: "Magnification 20,000× · 1 m here = 50 thousandths of a millimetre · Time about 5,000× slower · Red cells
  thinned: 1 of about N shown". At 20,000× a red cell is 16 cm and the artery a tunnel 60 m wide.
- 5,000× is provisional: the comfort arithmetic passes at 5,000× and fails at 1,000×; a headset test settles it (DC-R4-01).
- Scene 2 time-lapse and Scene 3 replay state their computed factor; Scene 4 (100×) says "steps shortened".
- Every deliberate exaggeration is labelled (LDL particles and fibrin threads drawn too large, mouse data, model animation).
- No one can sit inside an artery and listen: every sound is made by the computer, and the lesson says so.

## 3. The 40-minute lesson

Variant A (one headset per student): 3 minutes introduction (patient story: "Dorj, 52, chest pain at work"), 28 minutes
headset budget, 9 minutes class discussion and worksheet. The headset part is planned at 25 minutes 20 seconds (design target, not
measured), with two calm pauses of 60 seconds, a notice at 28 minutes and a hard stop at 30.

| Part | Target | What |
|---|---|---|
| Scene 0 | 3 min 45 s | Fit check, controls, the patient and his monitor, the dial descent in four fades |
| Scene 1 | 4 min 10 s | Blood flow: identify cells, predict and test speed at wall and centre, true density |
| Pause 1 | 1 min | Calm view |
| Scene 2 | 5 min 10 s | Plaque from age 15 to 52: where it starts, the clean-up cell, the age dial, two life paths |
| Scene 3 | 3 min 50 s | From crack to clot: predict what sticks first, the clot, the muscle clock, the call |
| Pause 2 | 1 min | Calm view |
| Scene 4 | 4 min 30 s | Guide wire, balloon, stent; flow returns; what the stent does not cure |
| Scene 5 | 1 min 55 s | Life message, questions, the medic's log, "what we simplified" |

Variant B (few headsets, stations): a short route of about 10 minutes per student. Jury route: about 7 minutes by a link preset (`route=demo`, 6:53 measured by the scripted driver, D-014); `route=demo5` (without Scene 4, about 6 minutes measured) stays as a route but is no longer promised as a 5-minute form; neither rehearsed.
Scene 3 can be skipped by the teacher (a student may have lost a relative to a heart attack; the teacher guide says so).

## 4. How it is experienced

- Seated in a cockpit whose frame never moves; the wall beyond it is still as well. No locomotion, no flight, no visible
  zoom: scale and scene changes are fades. No vignette.
- Slow, sparse cells in front of the still wall; "Calm view" (one press, any time) stops all motion and resumes in place.
- One controller in either hand (or the mouse): aim, press, hold. No hand tracking, no grabbing, no thumbstick.
- Always present: "Back to menu", "Calm view", "Skip step". A step completes only by a deliberate action.
- Predict, then test, in every scene; a medic's log per student.
- The teacher has link presets, spoken commands and a long-press teacher page. There is no remote control (no server).
- Everything is procedural: no downloaded models or sounds. Presenter view on a screen for the class and the jury (Phase 4).

## 5. What may be said to a jury

See `docs/research/R5-comparable-products.md`, "What we may say to a jury". Comparable products exist; never "first" or "only". The honest
differences: every claim sourced and independently checked, every simplification labelled on screen, a measured pre / post
learning design, Mongolian curriculum terms, runs from a link without installation.

## 6. Lessons from VR BioLab, turned into rules

| What happened in BioLab | Rule here, from day one |
|---|---|
| No exit from Explore mode, no way to skip a step the night before the lesson | "Back to menu", "Calm view" and "Skip step" always present |
| Steps completed by themselves | A step completes only by a deliberate student action |
| A callout pointed at the wrong object | Callouts attach to named objects; the audit checks them |
| Hand motion read along world axes | All input is read relative to the user's view |
| Haptics never fired | Controller set-up happens once, centrally; haptics are in the device checks |
| A VR-only trigger used the wrong coordinate frame | Automated checks in the emulated XR frame as well as desktop; device checks queued |
| Emoji rendered as empty boxes | No emoji; Cyrillic font verified on canvas |
| A development bundle was deployed; assets loaded from a CDN | Production build; everything bundled; offline cache in Phase 4 |
| Deploy the night before | Repository, Pages and release path prepared in Phase 0 |
| Lesson date announced the day before | Pilot with 2–3 students before the lesson |
| STATE.md + git + agents survived quota cut-offs | Reused wholesale (it has already survived one cut-off here) |
| Desktop checks do not prove frame time, comfort or legibility | Device-check queue from the start; the headset reports its numbers to the Mac by itself |

## 7. Decisions for the owner at GATE 1

1. Approve (or change) the design defaults Q-08 onward in `docs/agent/BACKLOG.md` and decisions D-009, D-010.
2. Name a biology teacher and a physician to read the Mongolian text and the open questions of GLOSSARY and FACTS.
3. Run the headset read-out (DC-014 to DC-017) so the performance budget stops being a hypothesis.
4. Developer Mode on one demo headset (optional; jury kit).
