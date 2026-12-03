# STATE (overwrite whole file; <=60 lines)

Updated: 2026-12-03 13:48 +0800 | HEAD at update: f89ccee (+ this commit) | Branch: dev

## Now

Phase: 1 (research and content lock) - APPROVED by the owner (D-006). Wave A is DONE (R1-R7 all fact-checked, T-002 done), Wave B is running. See docs/agent/PLAN.md.
Active tasks (docs/agent/tasks/): T-003-device-readout-tools.md (dev-only ?xrinfo=1 + report channel; QA review running),
T-004-phase1-content-lock-wave-b.md (Wave B: FACTS first, then the other documents).
Research reports docs/research/R1..R7: all FACT-CHECKED. Defaults for the decisions they raise: BACKLOG Q-08..Q-46 (D-009).
Delegated/background (no agent running + file half done = relaunch and tell it to CONTINUE the file):
- hemodynamics-sim-engineer on T-004 step 7b: docs/research/S1-kinematic-flow-model.md (new; only that file).
- realism-researcher (REFUTE) on the FACTS rows the expert researched itself (groups F, G, F-070..075, F-158..161)
  and on the emergency number (103 versus a reported move to 112) -> docs/research/R9-facts-refute-check.md.
- realism-researcher: reads the Ministry of Health heart-attack guideline (110 scanned pages, rendered to
  <session scratchpad>/moh-pages/p001..p110.jpg; source URL in T-004 notes) -> docs/research/R8-moh-guideline-terms.md.
- xr-interaction-engineer on T-004 step 4: docs/agent/UI_RULES.md from R4 + SCENES (only that file).
- sound-designer on T-004 step 7a: docs/audio/SOUND_LIST.md (new; only that file).
- cell-lookdev-artist on T-004 step 5: docs/art/ART_BIBLE.md from R1, R3, R5 (only that file).
- qa-verifier on T-003 step 2: reviews commit cb7dd6a (read-out built, emulator-verified only), writes
  docs/reviews/qa-2026-12-03-T-003.md; it edits no source. Fixes are the main session's next job.

## Uncommitted work expected

- docs/content/*, docs/art/*, docs/audio/*, docs/agent/UI_RULES.md, docs/reviews/qa-*-T-003.md while agents write. Commit documents with
  `git add docs/research docs/agent docs/content docs/lesson docs/art docs/audio docs/reviews`.
- Local dev is ahead of origin/dev (not pushed: every push needs the owner's OK).

## Next (ordered)

1. DONE: SCENES.md (c0d6661), GLOSSARY.md (d84ecc9, 32 provisional terms), FACTS.md (f89ccee: 161 rows, 130 confirmed,
   8 disputed, 23 unverifiable; emergency number F-138 is a placeholder). Slow-motion factor near the seat: provisional
   5,000x, steady flow (F-151), settled on the headset (DC-R4-01).
2. When R8 and R9 are back: biomedical-content-expert applies them to GLOSSARY and FACTS, then writes SCRIPT.md (step 2b).
   When ART_BIBLE is back: PERF_BUDGET per-scene allocations (step 6, quest-render-engineer).
3. When the T-003 QA review returns: fix its findings, commit, add device-check rows to DEVICE_CHECKS.md, tell the owner
   the one URL to open on the Quest (https://<mac-ip>:8081/?xrinfo=1; then `bash tools/device-report.sh`).
4. T-004 Wave C reviews, then GATE 1 (stop and present; R5 "What we may say to a jury" feeds the summary).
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
