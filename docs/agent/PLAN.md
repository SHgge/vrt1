# PLAN

The phases and gates are defined by `MASTER_PROMPT.md`; this file tracks them and holds the detailed plan of the next phase.
A phase is approved only when the owner says so at its gate (recorded in `DECISIONS.md`).

| Phase | Content | Gate | Status |
|---|---|---|---|
| 0 | Bootstrap, continuity system, app shell, delivery preparation | GATE 0 | done (T-001); GATE 0 passed 2026-12-03 (D-006) |
| 1 | Research R1-R10, FACTS / GLOSSARY / SCRIPT, art bible, budget, UI rules, scene timing | GATE 1 | approved (D-006); Waves A and B done, Wave C finishing (T-004); first headset read-out done (T-003) |
| 2 | Vertical slice: Scene 0 + Scene 1 at final quality | GATE 2 (headset) | not approved. NOTE for GATE 1: the MASTER_PROMPT wording of this phase ("axial migration, cell-free layer, margination, rolling, pulsatile flow") is overturned by the fact-checked research; the slice is built to FACTS / S1 / UI_RULES instead (no plasma band, mild platelet excess, no rolling on healthy wall, steady flow near the seat, heartbeat on the monitor). The owner confirms at GATE 1 |
| 3 | Scenes 2, 3, 4 and debrief, one task file per scene | GATE 3 per scene if the bar changes | not approved |
| 4 | Teacher guide, worksheet, teacher controls, release, pilot | GATE 4 | not approved |

## Phase 1 plan (approved at GATE 0, D-006)

Nothing in `src/` changes in Phase 1. Outputs are documents; every agent writes only the files it owns (`AGENTS.md` table).

### Wave A - research (parallel, no file overlap), agent `realism-researcher`

One report per track, template `docs/research/_TEMPLATE.md`, each ends fact-checked in REFUTE mode.

| Track | File | Questions it must answer | Feeds |
|---|---|---|---|
| R1 | `docs/research/R1-blood-and-wall-appearance.md` | Real shape, size, surface and colour of red cells, platelets (resting / activated), neutrophil, monocyte, lymphocyte, endothelium, fibrin, thrombus; coronary plaque histology (H&E, Movat), OCT / IVUS of thin-cap fibroatheroma; which colours are real, stain or false colour; reference image list with licences | ART_BIBLE, FACTS |
| R2 | `docs/research/R2-haemodynamics-numbers.md` | Epicardial coronary diameter by segment, velocity waveform (diastolic dominance), Reynolds / Womersley regime, wall shear stress, cell-free layer thickness in a 3 mm artery vs microvessels, margination, leukocyte rolling speed, time course of platelet adhesion and thrombus growth; what is honest at 20,000x and 10,000x slower | FACTS, sim model, on-screen scale labels |
| R3 | `docs/research/R3-realtime-techniques-quest.md` | Instancing thousands of animated cells in Three.js 0.165 / WebGL2, GPU vertex animation from data textures, fake subsurface scattering, haze, foveation, MSAA, framebuffer scale, KTX2, cost of post-processing on a tile-based GPU, Quest 3S frame-rate behaviour in Quest Browser. Starts from VR BioLab R2 (reviewed), does not repeat it | PERF_BUDGET |
| R4 | `docs/research/R4-comfort-ui-adolescents.md` | Vection from moving surroundings with a cockpit rest frame, safe flow speeds in the central view, session length for ages 13-15, manufacturer age guidance, text angular size and contrast in the Quest 3S, seated play | UI_RULES, comfort rules, teacher guide |
| R5 | `docs/research/R5-comparable-products.md` | VR / 3D medical-education titles and top medical animations of atherosclerosis and thrombosis: what they do well, where they are scientifically wrong | ART_BIBLE, lesson design |
| R6 | `docs/research/R6-curriculum-fit.md` | Grade 8-9 outcomes for circulation and health with their codes (the 2019 programme and the 2021 assessment book used in VR BioLab R6), textbook terms for blood, vessels, heart, heart attack; where one 45-minute lesson fits | GLOSSARY, SCRIPT, teacher guide |
| R7 | `docs/research/R7-classroom-delivery.md` | Offline / PWA on Quest Browser, managing many headsets, casting to a teacher screen, QR launch, what breaks on a weak school network | Phase 4, DELIVERY |

### Wave B - content lock (after R1, R2, R6 are fact-checked)

- `biomedical-content-expert`: `docs/content/FACTS.md` complete for every number the lesson uses (source, confidence, date);
  resolves the three "(verify)" items of `docs/CONCEPT.md`; `GLOSSARY.md`; full Mongolian `SCRIPT.md` with English gloss;
  Mongolian health statistics only with sources; the sensitivity note.
- `lesson-designer`: scene-by-scene step list with completion conditions and timing (27 minutes in VR, short route for
  station rotation); proposes wording into SCRIPT.md; `docs/agent/UI_RULES.md` with `xr-interaction-engineer`.
- `cell-lookdev-artist`: `docs/art/ART_BIBLE.md` - reference board and look rules per structure, palette, the declared lighting
  model, exaggeration labels.
- `quest-render-engineer`: `docs/agent/PERF_BUDGET.md` with per-scene allocations (draw calls, triangles, instances, texture
  memory, CPU ms for sim), the measurement plan and the first headset read-out (DC-002).
- `sound-designer`: `docs/audio/SOUND_LIST.md` draft (no code).
- `hemodynamics-sim-engineer`: one design note `docs/research/S1-kinematic-flow-model.md` - the equations, parameters and
  their FACTS rows, cost estimate. No code.

### Wave C - review and GATE 1

`biomedical-content-expert` reviews ART_BIBLE and the sim note for science; `quest-render-engineer` reviews ART_BIBLE for cost;
`qa-verifier` checks that every number in SCRIPT.md has a FACTS row and every term a GLOSSARY row. Then GATE 1: the owner
approves facts, script, art direction and budget.

### Order and cost control

Wave A runs as seven independent agents; if quota is short, run R1, R2, R6 first (they block Wave B), then R3, R4, then R5, R7.
Each report is written section by section and wip-committed by the main session, so a cut-off loses at most one section.
