# STATE (overwrite whole file; <=60 lines)

Updated: 2026-12-03 15:35 +0800 | HEAD at update: 0bde163 (+ this commit) | Branch: dev

## Now

Phase: 1 (research and content lock) - APPROVED by the owner (D-006). Wave A is DONE (R1-R7 all fact-checked, T-002 done), Wave B is running. See docs/agent/PLAN.md.
Active tasks (docs/agent/tasks/): T-003-device-readout-tools.md (dev-only ?xrinfo=1 + report channel: fixed after QA; `?dev=sweep` being built),
T-004-phase1-content-lock-wave-b.md (Wave B: FACTS first, then the other documents).
Research reports docs/research/R1..R10: all FACT-CHECKED. Defaults for the decisions they raise: BACKLOG Q-08..Q-46 (D-009).
Delegated/background. All six agents were cut off by the usage limit at 15:04 (wip commit 636b7f8) and RESUMED at 15:15
with SendMessage. If none is running: relaunch the owner agent, tell it to CONTINUE the file (state at the cut-off below).
- qa-verifier: mechanical check of docs/content/SCRIPT.md (DONE 8f6eb28: 431 strings; FACTS 176 rows, GLOSSARY 168) against
  FACTS / GLOSSARY / SCENES -> docs/reviews/qa-2026-12-03-SCRIPT.md (scratch in .claude/state/qa-T-004/).
- lesson-designer: final pass on docs/lesson/SCENES.md (asks of SCRIPT, S1, ART_BIBLE, SOUND_LIST) and rewrites
  docs/CONCEPT.mn.md as the Mongolian of docs/CONCEPT.md version 2 (DONE 879f2a8).
- xr-interaction-engineer: revising docs/agent/UI_RULES.md (lesson review LD-01..26, five kept conflicts, PERF_BUDGET E.5,
  S1 table, the ART_BIBLE stage-distance problem). At the cut-off its header named a part J.8 that did not exist yet.
- DONE since the resume: S1 note (de8c67a), SOUND_LIST (1460b3e), ART_BIBLE (8e2c0c6), all revised after their reviews.
  ART_BIBLE raises a zone problem (worked wall would stand 7-11 m away): sent to the UI_RULES agent; see T-004 notes.
- quest-render-engineer, T-003 step 4: building `?dev=sweep` (PERF_BUDGET G.2-G.4) NOW: src/dev/* (new probes.js, edits to
  params.js, xr-info.js ...) and tools/* are uncommitted until its hand-back + a green check.sh + my own re-run. The owner
  may open ?xrinfo=1 on the Quest meanwhile: the agent was told to keep every saved state compiling and working.

## Uncommitted work expected

- Only what a running agent is writing (documents above; src/dev/* and tools/* once the sweep build runs: never
  `git add -A`, commit source only after the hand-back and a green `bash tools/check.sh`). Commit documents with
  `git add docs/research docs/agent docs/content docs/lesson docs/art docs/audio docs/reviews`.
- Local dev is ahead of origin/dev (not pushed: every push needs the owner's OK).

## Next (ordered)

1. FIRST HEADSET RUN DONE 2026-12-03 15:29 (DC-014, DC-016: DEVICE_CHECKS.md "Results log", 0bde163): shell holds 90 Hz,
   eye 1680x1760, in-tile MSAA, 10 of 12 predictions pass. quest-render-engineer (budget instance) is entering it in
   PERF_BUDGET.md. Sweep build back: verify, commit (with the T-003 task file), then give the owner the sweep URLs.
2. QA of SCRIPT back: expert fixes; UI_RULES back: lesson-designer final SCENES pass (points in the T-004 notes).
3. All documents back: one consistency pass by qa-verifier over FACTS / GLOSSARY / SCRIPT / SCENES / UI_RULES / ART_BIBLE /
   S1 / PERF_BUDGET / SOUND_LIST; open cross-document points are in the T-004 task notes. SCENES (70d339e): 25:05 of 28:00.
4. T-004 step 10 (AGENTS.md + D-010 and CONCEPT.md v2 are DONE): CONCEPT.mn.md; BACKLOG / DECISIONS sync; GATE 1 summary (R5 "What we may say to a jury"); STOP and present.

## Waiting on user

- Nothing blocks the work. D-008: the lesson is a competition entry; do NOT ask the owner planning or other non-blocking
  questions - take the recommended default, record it, continue. Ask only for: git push, main, discarding work, the gates.
- Optional for the owner: Pages source + main protection (DELIVERY.md 5-6b); device checks: DC-014 / 016 done, the rest pending.

## Do not

- Never commit on or push to main; no push at all without the owner's OK (D-001). No local main exists - do not create it.
  Nothing in src/ beyond the shell and dev-only tools before GATE 1 (D-004). No student-facing medical text or number
  without a FACTS row and biomedical-content-expert review. Never call a headset-only fact verified.

## Environment notes

- Node: ~/.local/opt/node-v20.20.2-darwin-arm64 (not on PATH; tools/*.sh source tools/env.sh). Dev server: bash tools/dev.sh
  start -> https://localhost:8081, headset https://192.168.2.15:8081/ (en0). Live reload is off: reload by hand.
- origin = https://github.com/SHgge/vrt1.git (public). No gh CLI; push works (osxkeychain). .shots/ is scratch; cited
  evidence is published to docs/research/evidence/<T-id>/. Custom subagents: .claude/agents/ (loaded at session start).
