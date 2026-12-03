# STATE (overwrite whole file; <=60 lines)

Updated: 2026-12-03 12:19 +0800 | HEAD at update: 5bc4b84 (+ this commit) | Branch: dev

## Now

Phase: 1 (research and content lock) - APPROVED by the owner (D-006). Wave A (research) is starting. See docs/agent/PLAN.md.
Active tasks: T-002 -> docs/agent/tasks/T-002-phase1-research-wave-a.md (batch 1 = R1, R2, R6)
Delegated/background: three realism-researcher agents, launched right after this commit, one report each:
docs/research/R1-blood-and-wall-appearance.md, R2-haemodynamics-numbers.md, R6-curriculum-fit.md.
If a report is missing or still "Status: draft" and no agent is running, relaunch it (T-002 "Notes for the next agent").

## Uncommitted work expected

docs/research/R1-*.md, R2-*.md, R6-*.md while their agents write (the main session wip-commits them).
Local dev is ahead of origin/dev (not pushed: every push needs the owner's OK).

## Next (ordered)

1. T-002 steps 1-4: as each of R1, R2, R6 returns - read it, wip-commit, start its independent REFUTE fact-check
   (a different realism-researcher agent), commit the result.
2. T-002 steps 5-6: batch 2 (R3, R4), batch 3 (R5, R7), same pipeline.
3. T-002 step 7: copy the owner decisions the reports raise into BACKLOG; open T-003 (Wave B: FACTS / GLOSSARY / SCRIPT, art
   bible, budget, UI rules, sound list, sim note). Then Wave C review and GATE 1 (stop and present).
4. If the owner reports device-check results: copy them into DEVICE_CHECKS.md; fix what fails.

## Waiting on user

- Nothing blocks the work. D-008: the lesson is a competition entry; do NOT ask the owner planning or other non-blocking
  questions - take the recommended default, record it, continue. Ask only for: git push, main, discarding work, the gates.
- Optional for the owner: GitHub Pages source and main protection (docs/agent/DELIVERY.md steps 5-6b); device checks
  DC-001..DC-013 on the Quest 3S (docs/agent/DEVICE_CHECKS.md) - all pending, all unverified.

## Do not

- Never commit on or push to main; no push at all without the owner's OK (D-001). No local main exists - do not create it.
- Nothing in src/ beyond the shell before GATE 1 (D-004). src/core/cockpit.js and src/lesson/strings.js are placeholders.
- No student-facing medical text or number without a FACTS row and biomedical-content-expert review.
- Never call a headset-only fact verified.

## Environment notes

- Node: ~/.local/opt/node-v20.20.2-darwin-arm64 (not on PATH; tools/*.sh source tools/env.sh).
- Dev server: bash tools/dev.sh start -> https://localhost:8081, headset address printed (Wi-Fi is en0 here: 192.168.2.15).
  Live reload is off: reload the page by hand to get a new build.
- origin = https://github.com/SHgge/vrt1.git (public). No gh CLI; push works (credential.helper osxkeychain).
- .shots/ is scratch (240 files kept); cited evidence is published to docs/research/evidence/<T-id>/.
- Custom subagents (.claude/agents/) are loaded at session start; if a session does not list them, brief a general-purpose
  agent to read and follow the agent file.
