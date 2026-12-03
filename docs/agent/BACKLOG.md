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

## Housekeeping and tooling

| ID | P | Title | Owner | Gate | Status |
|---|---|---|---|---|---|
| H-01 | P1 | `tools/perf.sh`: headless frame-cost and draw-call report against PERF_BUDGET.md (named in AGENTS.md, not built yet) | qa-verifier, quest-render-engineer | phase:1 (needs the budget) | todo |
| H-02 | P1 | Bundled Cyrillic font for canvas panels, verified glyphs for all Mongolian letters; today panels use the system font | lesson-designer, quest-render-engineer | user (Q-06) | todo |
| H-03 | P1 | String check tool: every student-facing string is Cyrillic, no Latin look-alike letters, terms in GLOSSARY.md | qa-verifier | phase:1 | todo |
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
| H-13 | P2 | `guard-main.sh` only guards Claude Code and cannot resolve variables, aliases or scripts (8 documented cases); real protection is the GitHub branch rule (DELIVERY step 6b) | owner | user | todo |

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
| P-01 | P0 | Phase 1 research tracks R1-R7 | realism-researcher | user (GATE 0) | in-progress T-002 |
| P-02 | P0 | FACTS, GLOSSARY, SCRIPT | biomedical-content-expert | user (GATE 0) | todo |
| P-03 | P0 | ART_BIBLE, PERF_BUDGET, UI_RULES, scene timing, sound list, sim design note | cell-lookdev-artist, quest-render-engineer, lesson-designer, xr-interaction-engineer, sound-designer, hemodynamics-sim-engineer | user (GATE 0) | todo |
