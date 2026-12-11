# STATE (overwrite whole file; <=60 lines)

Updated: 2026-12-11 23:47 +0800 | HEAD at update: a9eab30 (+ this commit) | Branch: dev

## Now
LIVE on GitHub Pages (PR #1-#4): https://shgge.github.io/vrt1/ (Scenes 0-1), ?preview=1 (Scenes 0-5, 0566917).
Route V (`?preview=1&u02=1`) is the lesson under work; nothing of it is released.

ACTIVE: T-011 hands-on study (D-055): docs/agent/tasks/T-011-hands-on-study.md.
  The owner tried V4 and found it "too boring, like a recording; children want to try things with their own hands".
  V4 page-flow polish is STOPPED. Rule 8 of UI_RULES (aim / press / hold only; no grab, no hand tracking) is open.
  Raw ideas M-01..M-25: docs/lesson/V5-CANDIDATE-MECHANICS.md (not decisions).
T-010 (D-053/D-054, director + teacher feedback) is BUILT as V4: lesson d4a10c9, stroke fix ee13696; audits 26/26 on
  main / short / demo; route V gate 500,344 of 505,000 B gzip (v/ split c54d5f2). Task file T-010-director-teacher-feedback.md.
T-009 (D-046..D-052: closer section M 145, wall close-up M 3000) done up to 6b673e1. T-008 / T-007 are the bases.
HEADSET TEST: port 8082, worktree scratchpad/headset-test @ ee13696, LAN https://192.168.0.164:8082/?preview=1&u02=1&fps=1
  (DEV_PORT=8082 bash tools/dev.sh start|stop there; the LAN address changes). Last report 2026-12-11 08:35Z: 90 fps.
D-050: the owner records Mongolian narration (docs/lesson/NARRATION.md, now №1-83); no audio integration yet.

## Next (ordered)

1. T-011 step 1: collect the four studies, commit each, then write docs/lesson/V5-STUDY-SYNTHESIS.md and report to the
   owner in Mongolian: why V4 is passive (numbers), the options, ONE recommended concept, rules to amend, first slice.
2. T-011 step 3: build the first hands-on vertical slice on a dev link (owner: "build, do not ask"; dev-only until chosen).
3. Still owed from V4: qa findings, bio review of the V4 build, the teacher's read of SCRIPT 45 (D-025 item 6: no release
   before it), owner's push OK for any release.

## Uncommitted work expected

- RUNNING, T-011 studies (docs only, one file each):
  realism-researcher -> docs/research/R14-hands-on-engagement.md
  lesson-designer -> docs/lesson/V5-HANDS-ON-STUDY.md
  xr-interaction-engineer -> docs/reviews/xr-2026-12-12-hands-on-feasibility.md
  biomedical-content-expert -> docs/reviews/bio-2026-12-12-hands-on-mechanics.md (+ docs/content/FACTS.md rows)
- RUNNING, V4 QA pass (snapshot refs/wip/20261211-234724): qa-verifier -> tools/*, src/dev/* (audit-run, scene-play, page-capture,
  scene-u02-audio, v4-cue-levels), docs/agent/DEVICE_CHECKS.md, docs/reviews/qa-2026-12-11-v4.md, evidence T-010/qa.
- If an agent is lost, re-launch it from the brief in T-011 (studies) or T-010 (qa).
- Not ours, leave alone: MASTER_PROMPT.md, st1.txt, st2.txt, src/lesson/emergency.js (final newline).

## Waiting on user

- The direction after the study (T-011). Headset feedback on V4 details is superseded by D-055.
- Narration recordings; the biology teacher's read; push OK for any release; ECG colour; Inter-*.woff2 deletion.

## Do not

- Never commit on or push to main. No student-facing medical text or number without a FACTS row and bio review.
- Never copy, trace, embed or commit the teacher's pptx pictures (.claude/state/teacher-ppt/) or scratchpad/yt-ref stills.
- No CC BY-SA/NC/ND assets. Never `pkill -f cdp-shot.js` (kills other agents' captures).
- Never delete headset reports in .claude/state/device-reports/.

## Environment notes

- Node: ~/.local/opt/node-v20.20.2-darwin-arm64 (source tools/env.sh). Dev server: bash tools/dev.sh start|status (8081).
- Byte gate = bash tools/perf.sh --prod (reads the v/ route-V bundle). Strings: node tools/strings-from-script.mjs (main session only).
- Blender 5.3 headless: /Applications/Blender.app/Contents/MacOS/Blender. origin = https://github.com/SHgge/vrt1.git (public).
- Verify a file set alone: worktree of HEAD + the set + node_modules symlink, then bash tools/check.sh.
- Commit trailer from 2026-12-11 23:40: Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>.
