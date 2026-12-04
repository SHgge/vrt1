# BACKLOG (index; edited by the main session only)

- Nothing here that touches `src/` beyond the shell is implemented until the owner chooses it or approves its phase (D-004).
  Research, docs and tooling do not need a choice.
- A task file `docs/agent/tasks/T-xxx-<slug>.md` is created when an item becomes active; put its T-id in `Status`.
- P: P0 = blocks a gate or teaches something false, P1 = realism and enablers, P2 = polish and expansion.
- Gate: `none` | `user` (a separate owner decision) | `device` (a Quest check before it can be marked done) | `phase:N`.
- Status: `todo` | `chosen` | `in-progress T-xxx` | `review` | `done <hash>` | `dropped`.
- ID prefixes: H housekeeping / tooling, D delivery, P phase work, Q question for the owner.

## Owner decisions wanted (from `docs/CONCEPT.md` section 7 and Phase 0)

| ID | Question | Recommendation | Status |
|---|---|---|---|
| Q-01 | Headsets per class: Variant A (one each) or B (station rotation)? | Design for A, keep the short route for B | default taken (D-008) |
| Q-02 | Grade (8 or 9) and the lesson date; pilot date at least one week earlier | - | answered: grades 8-9, January 2027 (D-007); exact day not needed (D-008: competition entry) |
| Q-03 | New GitHub repository (name, public or private, account) for this lesson | New public repository `VRArteryLab` under the account that owns VRBioLab | answered: `SHgge/vrt1`, public (D-005) |
| Q-04 | Narrative: keep "nano-medic saves Dorj, 52"? | Keep | default taken (D-008) |
| Q-05 | Who reviews the medical content: a biology teacher, a physician? | Both, before Gate 1 closes | default taken (D-008): agents review; a human teacher / physician review is recommended to the owner at GATE 1, not required |
| Q-06 | Bundle an open-licence (SIL OFL) Cyrillic font, although the rule says "CC0 assets"? | Yes, one family, with a licence row | default taken (D-008) |
| Q-07 | Mongolian mirrors / summary lines of agent documents, as in VR BioLab? | Only for owner-facing deliverables on request | default taken (D-008) |

## Design defaults taken from the research (D-008 / D-009: not asked; presented for approval at GATE 1)

Source = the "Decisions needed from the owner" list of each fact-checked report (R1-R7, all fact-checked 2026-12-03).

| ID | Question (report item) | Default taken | Settled by |
|---|---|---|---|
| Q-08 | Cell density honesty: real blood blocks the view after about one cell (R1-1, R2 D-d, R3) | Thinned population with an on-screen label; ONE short "true density" moment if the instance sweep (E-R3-02) shows headroom | GATE 1; device (sweep) |
| Q-09 | Palette (R1-2) | Real-colour palette (pale translucent cells, milky wall, yellow fat) with labelled clarity tints; fallback = labelled red tint if students do not read it as blood | experiment R1-a in Phase 2 |
| Q-10 | White-cell identification in the scanner task (R1-3) | Labelled "stain mode" that reveals the nucleus | GATE 1 |
| Q-11 | Contracted clot with polyhedral red cells (R1-4) | Include as one time-lapse step WITHOUT a duration, only if biomedical review agrees; else fresh clot only | biomedical review (FACTS) |
| Q-12 | Glycocalyx (R1-5) | Omit from the scene; one line in the teacher guide | - |
| Q-13 | Which artery (R2 D-a) | Left anterior descending (LAD), named on screen | GATE 1 |
| Q-14 | Time presentation and the heartbeat (R2 D-b, R4-8, R4-9) | Time dial; near the seat steady (mean) flow at a provisional 5,000x slower; heartbeat carried by sound and the patient monitor only; the distant-core surge is REMOVED (science review C-06, 2026-12-03: it may never be switched on). On paper (UI_RULES A.3, S1 C.4): 5,000x passes in both viewing directions and at the upstream shoulder; 3,000x is marginal looking up and fails at the shoulder and with a 1.70 m eye | device DC-R4-01 at 10,000x / 3,000x / 1,000x |
| Q-15 | Near-wall behaviours (R2 D-c) | No clear plasma band and no rolling on healthy wall; KEEP a mild labelled platelet excess near the wall (1.2-1.5x) and 10-30% fewer red cells there. Arteriole side-trip: not in the first build | GATE 1 |
| Q-16 | Scene 3 title and clock (R2 D-e) | Rename from "The 60 seconds" to a neutral title ("From crack to clot", Mongolian wording in SCRIPT); labelled replay; muscle counter starts after about 20 minutes and runs for hours | GATE 1 |
| Q-17 | Mild-stenosis sentence (R2 D-f) | Use the R2 Q10 part B wording with the two fact-check adjustments | biomedical review (FACTS) |
| Q-18 | Second research pass with full texts / a physician (R2 D-g, R1-6) | No second pass now; the open list goes to the human reviewers named at GATE 1; unverifiable numbers stay off screen | GATE 1 |
| Q-19 | Dev-only experiment scaffolding before GATE 1 (R3) | Allowed: E-R3-01 (read-out) and E-R3-02 (instance sweep), dev-only and inert without URL parameters (T-003) | done by D-004 wording |
| Q-20 | Frame-rate target (R3) | Request 90 Hz and measure; explicit 72 Hz fallback | device DC-002 |
| Q-21 | Imported textures (R3) | 100% procedural, no KTX2 pipeline | revisit if look-dev shows a gap |
| Q-22 | three.js version (R3) | Stay on r165; revisit only if CPU-bound after instancing | - |
| Q-23 | Age and accounts (R4-1) | Lesson assumes students are 13+; younger or unfit students follow on the cast screen; account type is the school's matter (teacher guide) | teacher guide |
| Q-24 | Small eye spacing (R4-2) | Fit check at launch (a number-matching task with a named "go on" button, UI-95) plus the cast-screen alternative | pilot |
| Q-25 | Rest pattern (R4-3) | Two calm pauses of about a minute (after Scene 1/2 and Scene 3/4); headset time at most 30 minutes | GATE 1 |
| Q-26 | Text budget (R4-4) | Measured budgets of UI_RULES C.2a: body line 43 fit / 40 planned, title 25, sentence answer 39, control bar one word 4 / 7 / 7, strip note 44; long text is paged | UI_RULES; device (legibility) |
| Q-27 | Narration (R4-5) | Text is the main channel; recorded Mongolian narration is optional and added last | Phase 4 |
| Q-28 | Hygiene, content notice and opt-out (R4-6, R4-7) | Recommended to the school in the teacher guide; no app work | teacher guide |
| Q-29 | Target grade (R6-1) | Design for grade 9 (objective Б9.2и, «Биологи IX» 2.4.2); grade 8 = enrichment use of the same build | GATE 1 |
| Q-30 | Lesson length (R6-2) | 40-minute core plan (order А/491) plus an optional extension; CONCEPT's 45 minutes is corrected | GATE 1 |
| Q-31 | Human reviewers (R6-3) - the ONE item that needs the owner in person | Asked at GATE 1: a biology teacher and a physician for 5 words (catheter, endothelium, one-word "plaque", «стенд»/«стент», «бортого»/«баллон»). Until then these words are marked PROVISIONAL in GLOSSARY / SCRIPT | owner at GATE 1 |
| Q-32 | Cell names beyond the grade 9 textbook (R6-4) | Textbook word first, scientific name second and marked as an extension («нейтрофил», «моноцит», «макрофаг» from «Биологи XI») | teacher review |
| Q-33 | Spelling (R6-5) | «ялтас» (with «тромбоцит» once), «холестерин», «артери», «хавхлаг» | teacher review |
| Q-34 | Statistics for students and the parent note (R6-6, R6-7) | Statistics on the worksheet only, with year and source (the "safe to print" list of R6); parent note and Scene 3 opt-out recommended in the teacher guide | Phase 4 |
| Q-35 | Offline layer (R7 D-a) | Yes: service worker with a Workbox precache, built in Phase 4 (touches src/, webpack, one build dependency); never called "offline-capable" before device checks R7-DC-01 / 02 pass | Phase 4; device |
| Q-36 | Final address (R7 D-b) | Freeze `https://<account>.github.io/<repo>/`; no custom domain, no short link | first release (D-02) |
| Q-37 | Developer Mode on one demo headset (R7 D-c) - needs the owner: an adult's verified Meta developer account on that headset, started weeks ahead | Recommended to the owner at GATE 1; the lesson works without it (it only enables the cable fallback and wired cast) | owner at GATE 1 |
| Q-38 | Accounts on school headsets, demo network, filming permission (R7 D-d, D-h, D-i) | The school's / owner's matter; listed in the teacher guide and the demo checklist, no app work | Phase 4 |
| Q-39 | Presenter mode (R7 D-e) | Yes: a desktop presenter view is the primary jury picture; any wireless cast is a rehearsed bonus | Phase 4 (plan), GATE 1 |
| Q-40 | Medic's log for the teacher (R7 D-f) | On the headset and on paper only; no data leaves the device | - |
| Q-41 | Controller model fallback (R7 D-g) | `generic-trigger` models and the dev chunk stay out of the headset precache | Phase 4 |
| Q-42 | Which competition, deadline, criteria (R5) | Unknown and not chased (D-008); build against the generic self-check J1-J10 of R5 Q7 | when the owner names it |
| Q-43 | Try the comparable titles on the headset (R5) | Optional owner task: "Understanding Heart Attack" (Meta Quest), The Body VR, Coronary Quest; until then the entry says only what their own pages state and "we found none that combines ..." - never "first" or "only" | owner, optional |
| Q-44 | Pilot with pre / post questions (R5; the main differentiator once measured) | Yes: worksheet pre / post in SCENES part E; needs the owner or a teacher to run it; a null result is reported too | Phase 4 |
| Q-45 | English for an international jury (R5) | Lesson stays Mongolian; English in the capture video subtitles and the entry sheet | when the competition is known |
| Q-46 | Erosion sentence; stent claims limited to the acute case (R5, content) | biomedical-content-expert words it in FACTS / SCRIPT | biomedical review |

## Housekeeping and tooling

| ID | P | Title | Owner | Gate | Status |
|---|---|---|---|---|---|
| H-01 | P1 | `tools/perf.sh`: headless frame-cost and draw-call report against PERF_BUDGET.md (named in AGENTS.md, not built yet) | qa-verifier, quest-render-engineer | phase:1 (needs the budget) | todo |
| H-02 | P1 | Bundled Cyrillic font for canvas panels, verified glyphs for all Mongolian letters; today panels use the system font. The font decides every budget of UI_RULES C.2a: measure its advance first. Prefer tall capitals and x-height: capitals of 0.76 em clear the comfort figure at body 1.6 degrees and 15.2 px per degree without a scale change (UI_RULES J.9) | lesson-designer, quest-render-engineer | user (Q-06) | todo |
| H-03 | P1 | String check tool: every student-facing string is Cyrillic, no Latin look-alike letters, terms in GLOSSARY.md; the allowed characters are exactly the closed list of UI-37 (align `src/dev/audit.js:54`); `audit:strip-fit` (label strip row 1 at every worst-case value, S1 constants) runs inside `tools/check.sh` | qa-verifier | phase:1 | todo |
| H-04 | P1 | `tools/check.sh --prod`: production build size report and a served-production XR smoke test (done by hand in T-001) | qa-verifier | none | todo |
| H-05 | P2 | Migrate ESLint from the deprecated eslintrc format to flat config | quest-render-engineer | none | todo |
| H-06 | P2 | Drop the 3.9 MiB `generic-trigger` fallback models from the deploy if the device check shows Quest 3S never asks for them | quest-render-engineer | device (DC-003) | todo |
| H-07 | P1 | Scripted lesson playthrough driver (total time, every step reachable, skip everywhere, menu return resets state) | qa-verifier | phase:2 | todo |
| H-08 | P1 | Request the frame rate explicitly (`session.updateTargetFrameRate`) once DC-002 shows what the headset offers | quest-render-engineer | device (DC-002) | todo |
| H-09 | P1 | Audit blind spots (QA T-001 defect 9): sample the button and title rectangles, count `UI_*` / sprite / head-locked blockers, ignore invisible materials, test panel corners and facing for the view angle | qa-verifier | phase:2 (with the first real panels) | todo |
| H-10 | P2 | Capture tool input checks (QA T-001 defect 11, rest): `frames` / `fov` ranges, `seat view=hero` and `seat xr=1` conflicts; a lock directory without a pid file blocks captures for 5 minutes | qa-verifier | none | todo |
| H-11 | P1 | Per-frame allocations (QA T-001 defect 6): drop or replace `GamepadWrapper.update()`, redraw only the changed button on hover instead of the whole 2048 x 1024 canvas | xr-interaction-engineer, quest-render-engineer | device (DC-011) | todo |
| H-12 | P1 | Load the controller models before the session starts, so a network drop between page load and entering VR does not leave rays without models (QA T-001 observation) | xr-interaction-engineer | device (DC-013) | todo |
| H-14 | P2 | Capture driver and service / shared workers (QA re-check N2): a page with a service worker never reaches `[SHOT_READY]`, a SharedWorker's request is not seen. Must be solved before D-04 (offline build) adds a service worker | qa-verifier | D-04 | todo |
| H-15 | P1 | Session button edge cases (QA re-check observations): a refused session request shows the student nothing; a double click on exit starts a new session in the emulator | xr-interaction-engineer | phase:2 | todo |
| H-16 | P0 | Shared origin with the sibling lesson on the same github.io account: never `localStorage.clear()`, "delete all caches" or "unregister all service workers"; prefix every storage key and cache name with the lesson id (R7 Q1.7b, fact-checked) | quest-render-engineer, lesson-designer | phase:2 | todo |
| H-17 | P1 | Copy device checks R7-DC-01..22 and DC-R4-01 into DEVICE_CHECKS.md with the T-003 read-out steps | main session | none | done (index in DEVICE_CHECKS.md, DC-014..017 queued) |
| H-13 | P2 | `guard-main.sh` only guards Claude Code and cannot resolve variables, aliases or scripts (8 documented cases); real protection is the GitHub branch rule (DELIVERY step 6b) | owner | user | todo |
| H-18 | P0 | Phase 2: the wall-work layout of UI_RULES UI-17 (caption moves up, wall target zone, worked wall at 4.2-6.1 m) and a nearer form for beads and threads (still copy, lifted block or side slope; SCENES names it per step) | xr-interaction-engineer, lesson-designer, cell-lookdev-artist | GATE 1 | todo |
| H-19 | P1 | Phase 2: the patient monitor `Cockpit_Monitor` in zone M with LIVE and PAUSED drawings, driven by the audio engine's beat clock (UI-44, SOUND_LIST B.2) | xr-interaction-engineer, sound-designer | GATE 1 | todo |
| H-20 | P1 | Phase 2: one session-state source with a watchdog in `src/core` (UI-96) that the audio engine and the calm view read | xr-interaction-engineer | GATE 1 | todo |
| H-21 | P1 | Phase 2: the per-page hint ladder (UI-86) and an audit that checks it against SCRIPT's character counts; run `audit:text-fits` on SCRIPT rows before any string goes into code (UI-37 character set) | lesson-designer, qa-verifier | H-02 | todo |
| H-22 | P1 | Owner request 2026-12-04 00:28 ("not now"): the Scene 0 heart looks fake; make it a realistic 3D heart - anatomical shape (ventricles, atria, great vessels, the left coronary artery and its front branch on the surface, fat along the grooves), wet muscle material per ART_BIBLE, readable at its 1.6 m distance, inside PERF_BUDGET. Options: (a) procedural high-detail mesh in src/bio built from reference anatomy, (b) a CC0 / openly licensed anatomical model with a licence row in docs/art/ASSETS.md and a biomedical check of its anatomy. Do after GATE 2 unless the owner says otherwise | cell-lookdev-artist, biomedical-content-expert | user (owner said later) | todo |

## Delivery

| ID | P | Title | Owner | Gate | Status |
|---|---|---|---|---|---|
| D-01 | P0 | Create the GitHub repository and give this Mac push access (see `docs/agent/DELIVERY.md`) | owner | user (Q-03) | done: repository created (D-005), `dev` pushed at afe0c10, push access works |
| D-02 | P0 | First release branch so that Pages serves the shell; verify the live URL and the offline behaviour | main session + owner merge | user | todo |
| D-03 | P1 | QR code and short link for the lesson URL, printed in the teacher guide | lesson-designer | D-02 | todo |
| D-04 | P1 | Offline / installable build (service worker) decision after R7 | quest-render-engineer | phase:1 (R7) | todo |

## Phase work

| ID | P | Title | Owner | Gate | Status |
|---|---|---|---|---|---|
| P-01 | P0 | Phase 1 research tracks R1-R7 | realism-researcher | user (GATE 0) | done (T-002): all seven fact-checked 2026-12-03 |
| P-02 | P0 | FACTS, GLOSSARY, SCRIPT | biomedical-content-expert | user (GATE 0) | done (T-004); approved at GATE 1 (D-012) |
| P-03 | P0 | ART_BIBLE, PERF_BUDGET, UI_RULES, scene timing, sound list, sim design note | cell-lookdev-artist, quest-render-engineer, lesson-designer, xr-interaction-engineer, sound-designer, hemodynamics-sim-engineer | user (GATE 0) | done (T-004); approved at GATE 1 (D-012) |
| P-04 | P0 | Phase 2 vertical slice: Scene 0 + Scene 1 at final quality (foundations per owner with dev scenes, then integration, QA, device checks) | all owners; main session integrates | user (GATE 2) | in-progress T-005 |
