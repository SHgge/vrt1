# STATE (overwrite whole file; <=60 lines)

Updated: 2026-12-03 13:28 +0800 | HEAD at update: cb7dd6a (+ this commit) | Branch: dev

## Now

Phase: 1 (research and content lock) - APPROVED by the owner (D-006). Wave A is closing, Wave B has started. See docs/agent/PLAN.md.
Active tasks (docs/agent/tasks/): T-002-phase1-research-wave-a.md (research, fact-checks), T-003-device-readout-tools.md
(dev-only ?xrinfo=1 + report channel), T-004-phase1-content-lock-wave-b.md (Wave B: FACTS first, then the other documents).
Research reports (docs/research/): FACT-CHECKED: R1, R2, R3, R4, R6. Fact-check running (independent realism-researcher,
REFUTE): R5-comparable-products.md, R7-classroom-delivery.md. Investigated, no verdicts, no agent running = relaunch.
Delegated/background, other:
- biomedical-content-expert on T-004 step 1: writes docs/content/FACTS.md from R1 + R2 (only that file).
- biomedical-content-expert (a second one) on T-004 step 2a: docs/content/GLOSSARY.md from R6 (only that file).
- lesson-designer on T-004 step 3: docs/lesson/SCENES.md (scene step list, 40-minute timing; only that file).
- qa-verifier on T-003 step 2: reviews commit cb7dd6a (read-out built, emulator-verified only), writes
  docs/reviews/qa-2026-12-03-T-003.md; it edits no source. Fixes are the main session's next job.

## Uncommitted work expected

- docs/research/R5, R7, docs/content/*, docs/lesson/*, docs/reviews/qa-*-T-003.md while agents write. Commit documents with
  `git add docs/research docs/agent docs/content docs/lesson docs/reviews`.
- Local dev is ahead of origin/dev (not pushed: every push needs the owner's OK).

## Next (ordered)

1. As each fact-check returns: check the report's Status line, tick the T-002 step, commit. SCRIPT.md (T-004 step 2b)
   starts when FACTS, GLOSSARY and SCENES are all back; R4 is back, so UI_RULES (step 4) can start once the scene list exists; open conflict to settle in
   FACTS / SCENES: slow-motion factor near the seat (R2 says about 1,000x to follow a cell, R4 comfort rules need
   about 3,200x or slower) - default until a headset test (DC-R4-01): 5,000x near the seat, steady flow; R7 unblocks the deploy.yml / DELIVERY fixes (step 8).
2. When FACTS.md is back: read it, commit, launch T-004 steps 3, 5, 7 in parallel (scene list, art bible, sound list, sim note).
3. When the T-003 QA review returns: fix its findings, commit, add device-check rows to DEVICE_CHECKS.md, tell the owner
   the one URL to open on the Quest (https://<mac-ip>:8081/?xrinfo=1; then `bash tools/device-report.sh`).
4. T-002 step 7 (owner decisions -> BACKLOG with defaults), then T-004 Wave C reviews and GATE 1 (stop and present).
   Device-check results from the owner at any time: copy them into DEVICE_CHECKS.md; fix what fails.

## Waiting on user

- Nothing blocks the work. D-008: the lesson is a competition entry; do NOT ask the owner planning or other non-blocking
  questions - take the recommended default, record it, continue. Ask only for: git push, main, discarding work, the gates.
- Optional for the owner: GitHub Pages source and main protection (docs/agent/DELIVERY.md steps 5-6b); device checks
  DC-001..DC-013 on the Quest 3S (docs/agent/DEVICE_CHECKS.md) - all pending, all unverified.

## Do not

- Never commit on or push to main; no push at all without the owner's OK (D-001). No local main exists - do not create it.
  Nothing in src/ beyond the shell and dev-only tools before GATE 1 (D-004). No student-facing medical text or number
  without a FACTS row and biomedical-content-expert review. Never call a headset-only fact verified.

## Environment notes

- Node: ~/.local/opt/node-v20.20.2-darwin-arm64 (not on PATH; tools/*.sh source tools/env.sh).
- Dev server: bash tools/dev.sh start -> https://localhost:8081, headset address printed (Wi-Fi is en0 here: 192.168.2.15).
  Live reload is off: reload the page by hand to get a new build.
- origin = https://github.com/SHgge/vrt1.git (public). No gh CLI; push works (osxkeychain). .shots/ is scratch; cited
  evidence is published to docs/research/evidence/<T-id>/.
- Custom subagents (.claude/agents/) load at session start; if not listed, brief a general-purpose agent with the agent file.
