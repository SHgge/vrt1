# STATE (overwrite whole file; <=60 lines)

Updated: 2026-12-03 14:12 +0800 | HEAD at update: b59517d (+ this commit) | Branch: dev

## Now

Phase: 1 (research and content lock) - APPROVED by the owner (D-006). Wave A is DONE (R1-R7 all fact-checked, T-002 done), Wave B is running. See docs/agent/PLAN.md.
Active tasks (docs/agent/tasks/): T-003-device-readout-tools.md (dev-only ?xrinfo=1 + report channel; QA review FAILED it, fixes running),
T-004-phase1-content-lock-wave-b.md (Wave B: FACTS first, then the other documents).
Research reports docs/research/R1..R7: all FACT-CHECKED. Defaults for the decisions they raise: BACKLOG Q-08..Q-46 (D-009).
Delegated/background (no agent running + file half done = relaunch and tell it to CONTINUE the file):
- hemodynamics-sim-engineer on T-004 step 7b: docs/research/S1-kinematic-flow-model.md (new; only that file).
- biomedical-content-expert: applies docs/research/R9-facts-refute-check.md (fact-checked: 32 confirmed, 6 imprecise,
  2 unverifiable, 0 refuted; 103 confirmed on two official pages) and the sound fact needs FN-A1..A4 to docs/content/FACTS.md.
- realism-researcher (second reader, REFUTE): re-reads the guideline pages behind docs/research/R8-moh-guideline-terms.md
  (R8 is INVESTIGATED: page images in the session scratchpad, see T-004 notes) and sets it to fact-checked.
- lesson-designer (Wave C): reviews docs/agent/UI_RULES.md (DONE, 130 rules) -> docs/reviews/lesson-2026-12-03-UI_RULES.md, and revises docs/lesson/SCENES.md.
- quest-render-engineer on T-004 step 6 + Wave C: docs/agent/PERF_BUDGET.md and docs/reviews/render-2026-12-03-ART_BIBLE.md.
- quest-render-engineer (second one) on T-003 step 2: fixes the 3 major + 8 minor defects of docs/reviews/qa-2026-12-03-T-003.md
  in src/dev/*, webpack.config.cjs, tools/device-report.sh, tools/cdp-shot.js, tools/shot.sh; appends evidence to the task file.

## Uncommitted work expected

- SOURCE files of T-003 (src/dev/*, webpack.config.cjs, tools/*) while the fix agent works: never `git add -A`; commit them
  only after its hand-back and a green `bash tools/check.sh`. Documents the agents above are writing. Commit documents with
  `git add docs/research docs/agent docs/content docs/lesson docs/art docs/audio docs/reviews`.
- Local dev is ahead of origin/dev (not pushed: every push needs the owner's OK).

## Next (ordered)

1. DONE: SCENES.md (c0d6661), GLOSSARY.md (d84ecc9, 32 provisional terms), FACTS.md (f89ccee: 161 rows, 130 confirmed,
   8 disputed, 23 unverifiable; emergency number F-138 is a placeholder). Slow-motion factor near the seat: provisional
   5,000x, steady flow (F-151), settled on the headset (DC-R4-01).
2. When R8 is fact-checked and FACTS has R9 applied: biomedical-content-expert applies R8 to GLOSSARY, then writes SCRIPT.md (2b).
   ART_BIBLE.md is DONE (9877cd3; reference images not looked at, all figures hypotheses; science review owed).
3. When the T-003 fixes return: re-run check.sh, shot.sh xr xrinfo=1 and the crash request, commit, then tell the owner the
   one URL (DC-014..017 are queued in DEVICE_CHECKS.md). SOUND_LIST.md is DONE (63 cues, all synthesised; reviews owed).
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
  evidence is published to docs/research/evidence/<T-id>/. Custom subagents: .claude/agents/ (loaded at session start).
