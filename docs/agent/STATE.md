# STATE (overwrite whole file; <=60 lines)

Updated: 2026-12-03 13:06 +0800 | HEAD at update: ad41bb2 (+ this commit) | Branch: dev

## Now

Phase: 1 (research and content lock) - APPROVED by the owner (D-006). Wave A (research) is starting. See docs/agent/PLAN.md.
Active tasks: T-002 -> docs/agent/tasks/T-002-phase1-research-wave-a.md (research, fact-checks)
T-003 -> docs/agent/tasks/T-003-device-readout-tools.md (dev-only ?xrinfo=1 + report channel; quest-render-engineer building)
Delegated/background (one file each under docs/research/ unless said otherwise):
- fact-checking (independent realism-researcher, REFUTE; verdict column being filled): R1-blood-and-wall-appearance.md,
  R2-haemodynamics-numbers.md, R4-comfort-ui-adolescents.md, R6-curriculum-fit.md.
- building: quest-render-engineer on T-003 step 1 (src/dev/xr-info.js, boot.js, params.js, fps-hud.js, webpack.config.cjs,
  tools/device-report.sh, tools/shot.sh). It does not commit; qa-verifier reviews next.
- done: R3 fact-checked. Queued fact-checks: R5 (after R1 and R2 are back), R7 (when a slot frees).
An investigated report without verdicts and with no agent running = relaunch its fact-check (T-002 notes).

## Uncommitted work expected

docs/research/R*.md while agents write; for T-003: src/dev/*, webpack.config.cjs, tools/device-report.sh, tools/shot.sh.
Local dev is ahead of origin/dev (not pushed: every push needs the owner's OK).

## Next (ordered)

1. As each report returns with Status: investigated - read it, wip-commit, start its independent REFUTE fact-check
   (a different realism-researcher agent), commit the result. R1, R2, R6 first (they block Wave B).
2. Launch R7 (classroom delivery) when a slot frees up.
3. T-002 step 7: open T-003 (Wave B: FACTS / GLOSSARY / SCRIPT, art bible, budget, UI rules, sound list, sim note).
   Then Wave C review and GATE 1 (stop and present).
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
