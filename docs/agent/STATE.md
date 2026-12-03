# STATE (overwrite whole file; <=60 lines)

Updated: 2026-12-03 14:51 +0800 | HEAD at update: 2feda4d (+ this commit) | Branch: dev

## Now

Phase: 1 (research and content lock) - APPROVED by the owner (D-006). Wave A is DONE (R1-R7 all fact-checked, T-002 done), Wave B is running. See docs/agent/PLAN.md.
Active tasks (docs/agent/tasks/): T-003-device-readout-tools.md (dev-only ?xrinfo=1 + report channel; QA review FAILED it, fixes running),
T-004-phase1-content-lock-wave-b.md (Wave B: FACTS first, then the other documents).
Research reports docs/research/R1..R9: all FACT-CHECKED. Defaults for the decisions they raise: BACKLOG Q-08..Q-46 (D-009).
Delegated/background (no agent running + file half done = relaunch and tell it to CONTINUE the file):
- biomedical-content-expert: writes docs/content/SCRIPT.md (step 2b) and applies the 22 FACTS amendments (A-1..A-22) of
  docs/reviews/bio-2026-12-03-ART_BIBLE-S1.md (DONE c1c214a: both approve with changes) to docs/content/FACTS.md.
- lesson-designer: expert's wording conflicts + science review (S1-07 becomes a fixed step) -> docs/lesson/SCENES.md.
- cell-lookdev-artist: applies the science review and docs/reviews/render-2026-12-03-ART_BIBLE.md to docs/art/ART_BIBLE.md.
- hemodynamics-sim-engineer: applies the science review to docs/research/S1-kinematic-flow-model.md.
- quest-render-engineer (budget): 272 platelets, fixed true-density step, sound cost review -> docs/agent/PERF_BUDGET.md.
- sound-designer: applies FACTS F-162..166 and SCENES part I.3 to docs/audio/SOUND_LIST.md.
- realism-researcher (REFUTE): F-162..166 and the time-lapse factors -> docs/research/R10-sound-facts-refute-check.md.
- xr-interaction-engineer: applies docs/reviews/lesson-2026-12-03-UI_RULES.md, PERF_BUDGET E.5, S1 table -> docs/agent/UI_RULES.md.
- quest-render-engineer (fixes), T-003 step 2: QA defects in src/dev/*, webpack.config.cjs, tools/*; evidence in the task file.

## Uncommitted work expected

- SOURCE files of T-003 (src/dev/*, webpack.config.cjs, tools/*) while the fix agent works: never `git add -A`; commit them
  only after its hand-back and a green `bash tools/check.sh`. Documents the agents above are writing. Commit documents with
  `git add docs/research docs/agent docs/content docs/lesson docs/art docs/audio docs/reviews`.
- Local dev is ahead of origin/dev (not pushed: every push needs the owner's OK).

## Next (ordered)

1. T-003 fixes back: re-run check.sh, shot.sh xr xrinfo=1 and the crash request; commit; tell the owner the one URL
   (DC-014..017 are queued in DEVICE_CHECKS.md). Then T-003 step 4: `?dev=sweep` per PERF_BUDGET G.2-G.4.
2. SCRIPT back: qa-verifier checks every number against FACTS and every term against GLOSSARY; science review of SCENES.
3. When the nine document agents above are back: commit each; R10 results into FACTS (expert); one consistency pass
   by qa-verifier over FACTS / GLOSSARY / SCRIPT / SCENES / UI_RULES / ART_BIBLE / S1 / PERF_BUDGET / SOUND_LIST.
4. T-004 step 10: CONCEPT.md section 2 from FACTS "Concept corrections"; AGENTS.md comfort lines per UI_RULES part J;
   BACKLOG / DECISIONS sync; GATE 1 summary (R5 "What we may say to a jury"); STOP and present.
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
