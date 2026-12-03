# Concept: "Inside the Artery — How a Heart Attack Happens" (WebXR biology lesson)

Status: proposal, not yet approved by the owner · Date: 2026-12-03 · Sibling project: `../VRbioMicroscopeDev` (VR BioLab, live at https://shgge.github.io/VRBioLab/)
Audience: EBS school biology, grade 8–9 (human circulation); the owner confirms the grade and the curriculum codes.
Length: one class period = 45 minutes. Hardware: Meta Quest 3S, Quest Browser, WebXR.

## 1. One sentence

The student becomes a "nano-medic" inside a coronary artery: they see how healthy blood really flows, watch a fatty plaque grow over
40 years in a few minutes, witness the 60 seconds in which a ruptured plaque becomes a blocking clot, and then reopen the artery
with a catheter and a stent.

Key link: **the magnification dial**. In grade 7 the students looked at blood cells under a microscope (curriculum code Б7.2ж,
BioLab research report R6). Here they turn a dial 1× → 10× → 100× → 1000× → 20,000× and enter those cells' world. Magnification
connects the two apps.

## 2. Science that must be shown correctly

Every number needs a cited source in `docs/content/FACTS.md` and sign-off by `biomedical-content-expert` (plus a human biology
teacher, ideally a physician). Items marked (verify) are commonly taught but not yet checked.

Healthy blood flow
- Red blood cells: biconcave discs ~7.5–8 µm across, ~2 µm thick at the rim; they concentrate in the centre of the stream and tumble.
  A thin cell-free plasma layer forms next to the wall.
- Platelets (~2–3 µm, resting = smooth disc) are pushed to the wall by the red cells (margination), so they reach an injury first.
- White blood cells are rare (about 1 per 600–700 red cells); they roll slowly along the wall and can stick and squeeze through it.
- Flow is laminar: fast in the centre, slow at the wall (parabolic profile). It pulses with every heartbeat.
- Coronary arteries fill mainly while the heart relaxes (diastole): during contraction the heart muscle squeezes its own vessels. (verify)
- At branch points the flow swirls and slows; plaques tend to form there.

Plaque (atherosclerosis), over decades
1. The endothelium is injured: smoking, high blood pressure (salt), diabetes, high LDL cholesterol.
2. LDL particles slip into the wall and become oxidised.
3. Monocytes roll, stick, enter the wall and become macrophages; they swallow oxidised LDL and turn into foam cells.
   The immune response meant to help makes it worse (the lesson's main "aha").
4. Fatty streak → lipid core with a fibrous cap made by smooth-muscle cells; possible cholesterol crystals and calcification.
5. Thin cap + large lipid core = vulnerable plaque.
- Many heart attacks start from plaques that did not narrow the artery much. (verify)

Heart attack (myocardial infarction), in minutes
1. The cap ruptures; collagen and lipid core meet the blood.
2. Platelets stick (via von Willebrand factor on collagen), activate (disc → spiky shape with pseudopods) and aggregate.
3. Fibrin threads weave a mesh that traps red cells → a red thrombus blocks the artery.
4. Downstream heart muscle gets no oxygen; cells start dying within tens of minutes. "Time is muscle."
5. Treatment: aspirin, clot-dissolving drugs, catheter (often through the wrist artery) with balloon and stent. Dead muscle does
   not regrow; it becomes scar (shown honestly).
6. Life message: crushing chest pain, pain spreading to arm or jaw, cold sweat → call **103** immediately.

Honest scale and time
- At 20,000× a red cell is ~15 cm, but the coronary lumen (~3.5 mm) becomes a ~70 m tunnel. The student stays near the wall; the
  centre disappears into haze.
- Real speeds are far too fast to see; time is slowed ~10,000×.
- Always on screen: "Magnification 20,000× · 1 m = 50 µm · Time 10,000× slower". Any deliberate exaggeration (for example LDL
  particles enlarged so they are visible) is labelled.

## 3. 45-minute structure

Variant A (one headset per student)

| Minutes | Where | What |
|---|---|---|
| 0–5 | Class (screen) | Patient story: "Dorj, 52, chest pain at work." Question: why? Headsets on |
| 5–9 | VR, Scene 0 | Cockpit / cath lab: learn pointer, grab, magnification dial |
| 9–15 | VR, Scene 1 | Healthy artery: classify cells, measure flow speed |
| 15–22 | VR, Scene 2 | Plaque from age 15 to 52: risk-factor cards, macrophage mini-game |
| 22–26 | VR, Scene 3 | The 60 seconds of a heart attack (predict, then witness) |
| 26–32 | VR, Scene 4 | Rescue: steer the guide wire, balloon, stent |
| 32–34 | VR, debrief | 3 questions, "medic's log" |
| 34–45 | Class | Headsets off, discussion, worksheet, "heart-friendly day menu" task |

About 27 minutes in VR with one short eyes-closed rest around minute 15.

Variant B (few headsets, station rotation): groups rotate every 10–12 minutes through a VR station (short route: Scenes 1 → 3 → 4)
cast to the teacher's screen, a microscope station (prepared blood slide drawing) and a "doctor's card" station (pulse, risk table).

## 4. Scenes

- **Scene 0 — Cockpit.** The student sits in a nano-vessel cockpit. The cockpit frame never moves, which is the main protection
  against motion sickness. Left hand: magnification dial. Right hand: scanner. "Back to menu" and "Skip step" are always visible.
- **Scene 1 — Healthy artery.** Dial through scales with fade transitions (no flying). Task "Count and classify": scan 5 red cells,
  2 platelets, 1 white cell (white cells are rare and hard to find). Task "Dye": release dye at the centre and at the wall, compare
  speeds. Heartbeat audio pushes the flow.
- **Scene 2 — 40 years in 5 minutes.** "Age clock" slider 15 → 52. Dorj's life cards (smoking, salty tea and fatty meat, little
  exercise, stress) can be switched on and off and change plaque growth speed; two life paths side by side. Mini-game: be a
  macrophage, swallow LDL, become a slow foam cell stuck in the wall. Task: release dye at a branch, predict where plaque grows,
  run the clock, check.
- **Scene 3 — The 60 seconds.** Next to a thin-capped plaque. The cap ruptures (not gory, schematic colours). Platelets turn spiky,
  stick, fibrin weaves, red cells get trapped, flow stops and sound goes quiet. Cockpit screen: heart-muscle region turns from
  pink to grey, "muscle lost" counter runs. Prediction question first: "Which cell arrives first?" (platelets, seen at the wall in Scene 1).
- **Scene 4 — Rescue.** On an angiography-style screen, steer the guide wire from the wrist to the heart, choosing the right branch
  (2–3 choices, gentle reset on mistakes). Inflate the balloon, place the stent, flow returns. Faster rescue saves more muscle.
  End: saved versus scarred muscle; "What could have stopped this plaque 30 years ago?"
- **Debrief.** Three ray-click questions; a per-student "medic's log" (cells classified, predictions, rescue time) visible to the teacher.

Sensitivity: a student may have lost a relative to a heart attack. The teacher guide warns about this; Scene 3 can be skipped.

## 5. Engagement ideas

Magnification dial shared with the microscope lesson; two life paths; play as a macrophage; predict → test in every scene;
time pressure in the rescue; teacher casting so students without headsets take part; Mongolian context (cardiovascular disease is
a leading cause of death in Mongolia; salty milk tea, fatty meat, smoking — numbers only with sources); the 103 rule.

## 6. Lessons from VR BioLab, turned into rules

| What happened in BioLab | Rule here, from day one |
|---|---|
| The night before the lesson: no exit from Explore mode, no way to skip a step (T-005 L4) | Every scene always shows "Back to menu" and "Skip step"; the teacher can skip remotely |
| Steps completed by themselves (L6) | A step completes only by a deliberate student action |
| A callout pointed at the wrong object (L5) | Callouts attach to named objects, never hard-coded coordinates; the audit checks them |
| Hand motion read along world axes (L2) | All input is read relative to the user's view |
| Haptics never fired (L3) | Controller set-up happens once, centrally; haptics are in the device checks |
| A VR-only trigger used the wrong coordinate frame (L9) | Automated checks in the emulated XR frame (IWER) as well as desktop; device checks queued |
| Emoji rendered as empty boxes (DC-016) | No emoji; Cyrillic font verified on canvas |
| A 6.9 MB development bundle was deployed; fonts and controller models load from a CDN | Production build; fonts and controller models bundled (weak school internet) |
| Deploy the night before: no GitHub credentials, Pages 404, domain needed DNS | Repo, Pages, QR code / short link ready in week 1 |
| Lesson date announced the day before | Pilot with 2–3 students at least one week before the lesson |
| STATE.md + git + agents survived quota cut-offs — worked well | Reuse that continuity system wholesale |
| Desktop checks do not prove frame time, comfort or legibility | Device-check queue from the start |

New risk: motion sickness (BioLab had almost no motion). Seated, stationary player in a cockpit; fades between scales; the camera
never rolls or turns by itself; fast flow only in the periphery; optional comfort vignette.

## 7. Open decisions for the owner

1. How many headsets per class → Variant A or B.
2. Grade (8 or 9) and lesson date.
3. Fork the BioLab repository, or copy its shell into a new repository.
4. Narrative: keep "nano-vessel, save Dorj", or another hero/form.
5. Who reviews the medical content (biology teacher, physician).
