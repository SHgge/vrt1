# AGENTS.md — VR Artery Lab ("Inside the Artery")

Instructions for every AI coding agent working in this repository (Claude Code, GitHub Copilot agent mode, Codex, Cursor).
Read this whole file, then `docs/agent/STATE.md`, before changing anything.

## What this is

A WebXR biology lesson for Mongolian school students (EBS, grade 8–9; curriculum objective of grade 9) that fits one
40-minute class (at most 30 minutes in the headset): inside a coronary artery,
students see how blood really flows, how a fatty plaque grows over decades, how a ruptured plaque becomes a clot that causes a
heart attack, and how a catheter and stent reopen the artery. The lesson concept is `docs/CONCEPT.md`; the master brief is
`MASTER_PROMPT.md`.

- Target device: Meta Quest 3S, Quest Browser, immersive-vr. 90 fps (11.1 ms) is the goal; 72 fps is the floor.
- Stack (same as the sibling project `../VRbioMicroscopeDev`): plain JavaScript ES modules, Three.js 0.165, webpack 5,
  troika-three-text only where needed, IWER for emulated XR on desktop. No framework (no React, no A-Frame) unless the owner decides.
- Everything visual is procedural code or CC0 assets with a licence row. No unlicensed downloads.
- Deploy: GitHub Pages from `main`. Students open the lesson by link or QR code.
- Development happens across several AI accounts and sessions in this same folder. All project state lives in repository files
  and git, never in a conversation, an account or a home directory.

## Realism bar (what "realistic" means here)

A view is "realistic" only when all three hold:
1. **Scientifically true**: shape, size ratio, count ratio, position and behaviour of every cell and structure match
   `docs/content/FACTS.md` (sourced, reviewed). Deliberate exaggerations are labelled on screen.
2. **Looks like the real thing**: compared side by side with the reference images listed in `docs/art/ART_BIBLE.md`
   (SEM, histology, intravital microscopy, intravascular imaging, high-end medical animation), a biologist would recognise
   each structure without its label.
3. **Runs on the headset**: inside `docs/agent/PERF_BUDGET.md` on a Quest 3S, comfortable for a 13–15-year-old for 25+ minutes.

A beautiful view that teaches something false fails. A correct view that drops frames fails.

## Hard rules

- NEVER commit to `main` and never push to `main` (it auto-deploys). Work on the local `dev` branch. Releases go through a
  `release/*` branch that the OWNER merges.
- Never discard uncommitted work (`git checkout .`, `git restore .`, `git reset --hard`, `git clean`, `git stash drop`) without the owner's OK.
- Any `git push`, and deleting files the owner did not ask to delete, need the owner's OK.
- Scope gate: research, docs, tooling and agents may be done autonomously; implementing backlog items in `src/` requires the owner's
  choice (recorded as a decision `D-xxx`) or an approved phase in `docs/agent/PLAN.md`.
- Medical and biological content (facts, numbers, labels, narration, student text, quiz answers) changes only after
  `biomedical-content-expert` review. That agent has a veto on scientific errors.
- Every student-facing string is Mongolian Cyrillic, using terms from `docs/content/GLOSSARY.md`. Everything else
  (code, comments, docs, agent files, commit messages) is English. No emoji anywhere in the app.
- Subagents do not commit and do not edit `docs/agent/STATE.md`, `docs/agent/BACKLOG.md` or `docs/agent/DECISIONS.md`;
  the main session is the only committer.
- One writer per file at a time. The main session serialises edits to shared files.
- Never claim something is verified without the evidence (command output, screenshot you looked at, device-check result).

## Resume protocol — at the start of EVERY session, before any edit

1. Read `docs/agent/STATE.md` and every task file it names under `docs/agent/tasks/`.
2. Run `git status --short && git log --oneline -8`; make sure the branch is `dev`.
3. If git and STATE.md disagree, git is the truth: fix STATE.md first and say so.
4. If `.claude/state/interrupted` exists, the last session died mid-turn: read it, inspect `git diff`, decide whether to finish
   or park the half-done step, then delete the marker.
5. Run `bash tools/check.sh`. If it is red, making it green is the first job.
6. Tell the owner in about 5 lines: where we are, what is uncommitted, what happens next. Then continue without waiting.

## Checkpoint protocol — sessions end without warning (token quota)

- BEFORE editing: write the intent (files, approach, done-when) into a task file from `docs/agent/tasks/_TEMPLATE.md` and point STATE.md at it.
- After each coherent step: tick it in the task file, run `bash tools/check.sh`, commit as `type(scope): message [T-xxx]`.
- Never hold more than ~20 minutes or ~5 files of uncommitted work.
- STATE.md is rewritten whole (never patched), stays under 60 lines.
- Background or delegated work is listed in STATE.md with its output files so a new session knows what to re-launch.
- Timestamps come from `date`, never from an estimate.

## Commands (created in Phase 0; Node may not be on PATH — see `tools/env.sh`)

- `bash tools/dev.sh start|stop|status` — HTTPS dev server on port 8081 (LAN address printed for the headset)
- `bash tools/check.sh` — lint + build; the definition of green (`--quick` = lint only)
- `bash tools/shot.sh <view> [key=value …]` — headless screenshots into `.shots/` (desktop and emulated-XR frames)
- `bash tools/audit.sh` — scene audit with assertions (scale ratios, cell counts, callout anchors, draw calls, triangles)
- `bash tools/perf.sh` — headless frame-cost and draw-call report against `docs/agent/PERF_BUDGET.md`
- `npm run build:prod` — the only build that may be released

## Planned source layout and ownership

| Path | Owner agent |
|---|---|
| `src/lesson/*` (flow, steps, scene scripts, Mongolian strings), `src/ui/*`, `src/index.*` | `lesson-designer` |
| `src/sim/*` (flow field, cell agents, margination, rolling, plaque growth, clotting) | `hemodynamics-sim-engineer` |
| `src/bio/*` (procedural cell, tissue, plaque, fibrin geometry; materials; shaders), `docs/art/*` | `cell-lookdev-artist` |
| `src/core/*` (input, interactions, cockpit, comfort, haptics, catheter controls) | `xr-interaction-engineer` |
| `src/render/*` (renderer, lighting, fog, foveation, LOD), `webpack.config.cjs`, `package.json`, `docs/agent/PERF_BUDGET.md` | `quest-render-engineer` |
| `src/audio/*` | `sound-designer` |
| `src/scenes/*` (composition of each scene) | `lesson-designer` for logic, `cell-lookdev-artist` for look; main session arbitrates |
| `tools/*`, `src/dev/*`, `docs/reviews/qa-*` | `qa-verifier` |
| `docs/content/*`, `docs/reviews/bio-*` | `biomedical-content-expert` (never edits `src/`) |
| `docs/research/*` | `realism-researcher` |

Agent definitions live in `.claude/agents/` (Claude Code reads them from the VS Code extension and the CLI).

## Review pipeline for any change

owner agent → `qa-verifier` (always) → domain gate (`biomedical-content-expert` for anything a student sees, reads or hears;
`quest-render-engineer` for anything that draws or animates per frame; `xr-interaction-engineer` for anything that moves the
camera or the world) → main session commits.

## Code conventions

- Tabs, single quotes, trailing commas (Prettier). Unsorted import members are an ESLint error and break the build.
- Factory functions (`createX`, `startX` / `stopX` / `updateX`) with module-level state; classes only where Three.js needs them.
- Scene objects are found by name (`Artery_*`, `Cell_*`, `Cockpit_*`, `UI_*`); callouts and audits use these names. Renaming breaks lookups.
- No per-frame allocations in update loops; preallocate scratch vectors and typed arrays. No per-frame canvas or texture uploads.
- Large populations (cells, particles, fibrin) are `InstancedMesh` or GPU-animated; never one mesh per cell.
- Dev-only code lives in `src/dev/` behind URL query parameters and is inert without them.
- Fonts, controller models and all assets are bundled locally; the lesson must work on a weak school network.

## Comfort and classroom rules (non-negotiable)

- The student is seated or standing still inside a cockpit whose frame never moves. No artificial locomotion.
- Scale and scene changes are world fades with the cockpit still and visible: never a flight, never a visible zoom. The
  camera never rolls or turns by itself. Exception by the owner (D-047, route V only): an eased world approach to the
  heart and a real capsule ride, with a still near frame, Calm view ending motion, a fade-only preset and an adult
  headset check before student release.
- Moving cells are slow and sparse in front of a stationary wall (limits RC-05 / RC-06 of `docs/agent/UI_RULES.md`); fast
  content appears only hazed or on a cockpit screen. No vignette. A one-press "Calm view" stops all motion in every scene.
- Every scene always shows "Back to menu", "Calm view" and "Skip step"; every step completes only by a deliberate student
  action. Route V (D-053/D-054): one always-visible pause handle replaces the bar; one press (or a thumb button) is Calm and
  opens the pause panel with Skip and Back; Skip also appears by itself when a step waits. There is no remote teacher control (no server): the teacher uses link presets, spoken commands and the teacher page.
- Text: minimum angular size, line width and contrast as defined in `docs/agent/UI_RULES.md` (sizes in degrees, checked
  against the measured 15.2 px per degree of the headset); legible for a seated child (eye height ~1.1–1.35 m). Legibility
  itself is a device check (DC-UI-01), never assumed from a desktop screenshot.
- No gore. The rupture and the clot are scientific, not frightening. Scene 3 can be skipped by the teacher.

## What desktop checks do NOT prove

Headless Chrome proves build, console errors, composition, proportions, materials, counts and draw calls. Real frame time,
stereo scale, comfort, text legibility, haptics and the feel of aim, press and hold need the owner on the headset — queue them in
`docs/agent/DEVICE_CHECKS.md` and report them as unverified until a result arrives.

## Map of docs

- `MASTER_PROMPT.md` — the brief that drives the whole build, with phases and gates
- `docs/CONCEPT.md` — the lesson concept (Mongolian version: `docs/CONCEPT.mn.md`)
- `docs/agent/STATE.md` — where we are now (read first)
- `docs/agent/PLAN.md`, `BACKLOG.md`, `DECISIONS.md`, `DEVICE_CHECKS.md`, `PERF_BUDGET.md`, `UI_RULES.md`, `journal/YYYY-MM.md`, `tasks/T-xxx-*.md`
- `docs/content/FACTS.md` (every scientific claim with its source and reviewer), `GLOSSARY.md` (approved EN↔MN terms), `SCRIPT.md` (all student-facing text and narration)
- `docs/art/ART_BIBLE.md` — reference boards, palette, material and lighting rules per structure
- `docs/research/R*.md` — research reports; `docs/reviews/` — reviewer outputs

## Language

Repository documents and agent instructions: English. Student-facing app text and narration: Mongolian Cyrillic.
Reply to the owner in the language the owner writes in.
