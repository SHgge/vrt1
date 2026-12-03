# STATE (overwrite whole file; <=60 lines)

Updated: 2026-12-03 13:21 +0800 | HEAD at update: f9b793b (+ this commit) | Branch: dev

## Now

Phase: 1 (research and content lock) - APPROVED by the owner (D-006). Wave A is closing, Wave B has started. See docs/agent/PLAN.md.
Active tasks: T-002 -> docs/agent/tasks/T-002-phase1-research-wave-a.md (research, fact-checks)
T-003 -> docs/agent/tasks/T-003-device-readout-tools.md (dev-only ?xrinfo=1 + report channel; quest-render-engineer building)
T-004 -> docs/agent/tasks/T-004-phase1-content-lock-wave-b.md (Wave B: FACTS first, then the other documents)
Research reports (docs/research/): FACT-CHECKED: R1, R2, R3, R4, R6. Fact-check running (independent realism-researcher,
REFUTE, verdict column being filled): R5-comparable-products.md, R7-classroom-delivery.md. An investigated report without verdicts and with no agent running = relaunch its fact-check.
Delegated/background, other:
- biomedical-content-expert on T-004 step 1: writes docs/content/FACTS.md from R1 + R2 (only that file).
- biomedical-content-expert (a second one) on T-004 step 2a: docs/content/GLOSSARY.md from R6 (only that file).
- lesson-designer on T-004 step 3: docs/lesson/SCENES.md (scene step list, 40-minute timing; only that file).
- quest-render-engineer on T-003 step 1 (src/dev/xr-info.js, boot.js, params.js, fps-hud.js, webpack.config.cjs,
  tools/device-report.sh, tools/shot.sh). It does not commit; qa-verifier reviews next.

## Uncommitted work expected

- T-003 files (src/dev/xr-info.js, boot.js, params.js, fps-hud.js, webpack.config.cjs, tools/device-report.sh,
  tools/shot.sh, .claude/skills/shots/SKILL.md): NOT committed on purpose - the quest-render-engineer agent is still
  writing them; they are committed only after it hands back and the main session has verified them.
- docs/research/R5, R7, docs/content/*, docs/lesson/* while agents write. Commit documents with
  `git add docs/research docs/agent docs/content docs/lesson` (never `git add -A` while the T-003 agent is working).
- Local dev is ahead of origin/dev (not pushed: every push needs the owner's OK).

## Next (ordered)

1. As each fact-check returns: check the report's Status line, tick the T-002 step, commit. SCRIPT.md (T-004 step 2b)
   starts when FACTS, GLOSSARY and SCENES are all back; R4 is back, so UI_RULES (step 4) can start once the scene list exists; open conflict to settle in
   FACTS / SCENES: slow-motion factor near the seat (R2 says about 1,000x to follow a cell, R4 comfort rules need
   about 3,200x or slower) - default until a headset test (DC-R4-01): 5,000x near the seat, steady flow; R7 unblocks the deploy.yml / DELIVERY fixes (step 8).
2. When FACTS.md is back: read it, commit, launch T-004 steps 3, 5, 7 in parallel (scene list, art bible, sound list, sim note).
3. When the T-003 agent returns: verify its evidence (check.sh, shot.sh xr xrinfo=1, device-report.sh), qa-verifier review,
   fix, commit, add device-check rows, tell the owner the one URL to open on the Quest.
4. T-002 step 7 (owner decisions -> BACKLOG with defaults), then T-004 Wave C reviews and GATE 1 (stop and present).
5. If the owner reports device-check results: copy them into DEVICE_CHECKS.md; fix what fails.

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
