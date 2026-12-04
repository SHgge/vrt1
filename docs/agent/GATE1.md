# GATE 1 - Phase 1 result for the owner's approval

Date: 2026-12-03. Branch `dev`, not pushed (local `dev` is about 145 commits ahead of `origin/dev`).
MASTER_PROMPT, GATE 1: "I approve facts, script, art direction and budget. Nothing in src/ beyond the shell before this."
Nothing in `src/` was built beyond the shell and dev-only tools (D-004).

## What is presented

| Item | Document | State |
|---|---|---|
| Facts | `docs/content/FACTS.md` (every claim and number with its source; research R1-R10 each fact-checked by a second reader) | Agent-reviewed; no human teacher or physician has read it |
| Script | `docs/content/SCRIPT.md` (449 student strings, Mongolian), `GLOSSARY.md` | QA PASS (0 strings over budget, 0 bad characters, first use on 12 routes); 90 strings PROVISIONAL until a human reads them; teacher / physician questions T-1..T-20 |
| Lesson plan | `docs/lesson/SCENES.md`, `docs/CONCEPT.md` (+ `.mn.md`) | Main route 25:20 of the 28-minute headset budget; short route 10:05; jury demo 6:00 (5:00 form without Scene 4). Design targets, not measured |
| Comfort and UI | `docs/agent/UI_RULES.md` | 135 rules, sizes recomputed at the measured 15.2 px per degree |
| Art direction | `docs/art/ART_BIBLE.md`, `docs/research/S1-kinematic-flow-model.md`, `docs/audio/SOUND_LIST.md` | Procedural only; eye 1.20 m above the wall; nearer forms where beads and threads are too small |
| Budget | `docs/agent/PERF_BUDGET.md` | Measured on the owner's Quest (DC-014/016/018/019/020) |

## What the research changed in the brief (overrides MASTER_PROMPT Phase 2 wording)

- No cell-free plasma band and no white-cell rolling on a healthy wall in a 3 mm artery; platelets everywhere, only
  1.2-1.5 times denser near the wall. MASTER_PROMPT's "axial migration, cell-free layer, margination, rolling" is replaced.
- Blood is opaque at true density: cells are thinned and the label says so (1 of about 310 at the default tier); one step
  shows the true density.
- The heartbeat is not seen in the cells (at the needed slow motion one beat lasts over an hour): it is carried by sound
  and the patient monitor. Slow motion about 5,000x is provisional until the comfort check DC-R4-01.
- A clot does not form in 60 seconds; "20 minutes" only with "in animal experiments".

## Headset measurements (Quest, 2026-12-03, placeholder cells, not the real art)

- 90 Hz held up to 1.35 million triangles per frame; the knee was not reached. P100 (587 k) is the default tier.
- Draw calls: ceiling 140, target 100 per frame (about 5 microseconds each). Texture plan 84.8 of 96 MiB.
- The true-density step runs as a full shell at P100 and P50. Shader-compile stalls traced to a fallback controller model.
- Not measured yet: real shaders and haze, heat over 25 minutes, comfort, text legibility by eye (DC-UI-01 first: body
  text 1.6 degrees has no margin at the measured density).

## The owner is asked to

1. Approve facts, script, art direction and budget (or name what to change).
2. Approve the defaults taken without asking: D-009 (BACKLOG Q-08 onward), D-010 (comfort rules), D-011 (closing defaults).
3. Confirm that FACTS overrides the MASTER_PROMPT Phase 2 wording above.
4. Name a biology teacher and a physician to read the Mongolian text and questions T-1..T-20, or accept agent review only
   for now (recommended: a teacher read before the pilot).
5. Optional: the jury slot length (6 or 5 minutes); allow a push of `dev` to GitHub.

After approval: Phase 2 (Scene 0 + Scene 1 vertical slice), then GATE 2 on the headset.
Reviews: `docs/reviews/qa-2026-12-03-SCRIPT-recheck.md`, `docs/reviews/qa-2026-12-03-consistency.md`.
