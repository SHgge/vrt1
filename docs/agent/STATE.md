# STATE (overwrite whole file; <=60 lines)

Updated: 2026-12-03 16:34 +0800 | HEAD at update: 0c9111b (+ this commit) | Branch: dev

## Now

Phase: 1 (research and content lock) - APPROVED by the owner (D-006). Wave A is DONE (R1-R7 all fact-checked, T-002 done), Wave B is running. See docs/agent/PLAN.md.
Active tasks (docs/agent/tasks/): T-003-device-readout-tools.md (dev-only ?xrinfo=1 + report channel: fixed after QA; `?dev=sweep` being built),
T-004-phase1-content-lock-wave-b.md (Wave B: FACTS first, then the other documents).
Research reports docs/research/R1..R10: all FACT-CHECKED. Defaults for the decisions they raise: BACKLOG Q-08..Q-46 (D-009).
Delegated/background. Fable-model agents are out of quota until 2026-12-09; from 15:58 new agents run on Opus (model
override). If none is running: relaunch the owner agent (model opus) and tell it to CONTINUE its file.
- qa-verifier (opus): re-check of the fixed SCRIPT (1738f97) with updated scripts in .claude/state/qa-T-004/ ->
  docs/reviews/qa-2026-12-03-SCRIPT-recheck.md. Then: lesson-designer and xr-interaction-engineer follow-ups (T-004 notes).
- DONE: sweep `?dev=sweep` (3b8eae8, emulator-verified; owner runs DC-018 / 019 = M4). S1 (de8c67a), SOUND_LIST (1460b3e), ART_BIBLE (8e2c0c6), UI_RULES (380bd76), PERF_BUDGET with the headset results
  (33de51a: 15 px per degree, not 18.3), SCENES + CONCEPT.mn.md (5528227), QA of SCRIPT (f641199). Open cross-document
  points: T-004 task notes.

## Uncommitted work expected

- Only what a running agent is writing (documents above; src/dev/* and tools/* once the sweep build runs: never
  `git add -A`, commit source only after the hand-back and a green `bash tools/check.sh`). Commit documents with
  `git add docs/research docs/agent docs/content docs/lesson docs/art docs/audio docs/reviews`.
- Local dev is ahead of origin/dev (not pushed: every push needs the owner's OK).

## Next (ordered)

1. Headset: DC-014 / 016 / 018 / 019 DONE (DEVICE_CHECKS "Results log"; 39 reports kept in device-reports-headset/).
   quest-render-engineer (opus) is entering the sweep in PERF_BUDGET (T-003 step 5): tier, draw limit, S1-07 form, the
   in-session compile, and whether a re-run (DC-020, stricter "look forward" instruction) is needed.
2. QA re-check back: last small fixes in SCRIPT / SCENES / UI_RULES (opus agents), then step 10.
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
