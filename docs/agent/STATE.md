# STATE (overwrite whole file; <=60 lines)

Updated: 2026-12-06 01:48 +0800 | HEAD at update: b2b5304 (+ this commit) | Branch: dev

## Now

LIVE on GitHub Pages (PR #1-#4): https://shgge.github.io/vrt1/ (Scenes 0-1), ?preview=1 (Scenes 0-5, 0566917).
T-006 released; waits on the owner's headset run (DC-033 stopwatch, DC-032 fps, DC-031 text, DC-023/024; DC-023..039).
ACTIVE: T-007 Update 01 (D-018..D-034), docs/agent/tasks/T-007-update01-teacher-lesson.md; brief MASTER_PROMPT_UPDATE_01.md.
Whole Update 01 runs behind `?preview=1&u01=1` (main / short / demo / demo5). Done and committed: Wave A, B1, B2,
Wave C reviews (QA 2264030 FAIL-for-release; bio c870582), the full fix round (render fac553c, sound b7ebcf9,
sim 88fa8ea, art 613e4eb, xr 1f38099 + 52636f3, lesson f3f7071), heart E-003 in the lesson (D-034; art 7720c32 +
41a4e7e; bio E-003 4a2db3d). Main tree check GREEN at f3f7071. Timing (driver): main w/o EXTRA 25:49, demo 7:25.
Dev server restarted 00:03 with the new webpack config.

DONE since: S0-09.cap.3 row 817a622 + wiring 632a81f (main 25:56, demo 7:25, stand hidden on demo); hearts turned
30 deg 7165dfe (spots >= 0.68 deg incl. outline, scar a patch; DC-055). Progress estimate ~92 %.
QA RECHECK DONE df308cc: ?preview=1&u01=1 PASS-WITH-DEVICE-CHECK; release FAIL only on MJ-1 (student JS 1,631,294
of 1,600,000; gzip 517,892 of 505,000; headset path 2,393,727 of 2,400,000). Audits 34/34 every u01 route; R-lens 100
draws; 39 programs. D-035: r-2 accepted (26:02 with stand press), MJ-1 by import fixes first, r-5 -> DC-057.
Bio re-check 1f6747b + art E3-12 fix 6d9cbed DONE. Progress estimate ~95 %.
RUNNING (last fixes, disjoint files):
1. lesson: MJ-1 room chunk off the sim barrel, r-1 legend only in hearts steps, r-4 cutaway frames hidden on hearts
   pages, SCENES n-3 (src/scenes, src/ui, src/lesson, SCENES.md).
2. xr: magnifier without the placeholder lens on the student path (src/core, scene-u01-core.js).
3. bio: r-6 marks DONE b2b5304; now adding the approved S5-05 line-2 row «Түүхийн дарааллаар савыг сонгоорой.»
   (docs/content/SCRIPT.md); then regenerate strings and the lesson wires it.
If a session ends: snapshot, re-launch with the same briefs (QA recheck review lists them).

## Next (ordered)

1. Commit the three; quest-render-engineer re-measures the release projection (MJ-1); then T-007 code-complete.
2. Then GATE: owner headset run (DC-040..055), biology teacher reads Update 01 text (D-025 item 6), release offer.

## Uncommitted work expected

- Why uncommitted (01:48): lesson, xr and bio last-fix agents mid-edit; snapshot refs/wip/20261206-014802.
- Owner OK needed to delete the full Inter-*.woff2 (not shipped since the subset).

## Waiting on user

- Headset run of the T-006 device checks; later DC-040..054 for Update 01.
- Biology teacher read of the Update 01 text before any release (D-025 item 6).
- Any push needs the owner OK; never main; release/* branch, owner merges. Peer session -02 does not commit (asked).

## Do not

- Never commit on or push to main. No student-facing medical text or number without a FACTS row and bio review.
- Never copy, trace, embed or commit the teacher's pptx pictures (.claude/state/teacher-ppt/). No CC BY-SA/NC/ND assets.
- Never `pkill -f cdp-shot.js` (kills other agents' captures).

## Environment notes

- Node: ~/.local/opt/node-v20.20.2-darwin-arm64 (source tools/env.sh). Dev server: bash tools/dev.sh start|status
  (LAN address changes; restart after webpack config changes). Live reload off.
- Blender 5.3: /Applications/Blender.app/Contents/MacOS/Blender, headless only (-b --factory-startup -P script).
- origin = https://github.com/SHgge/vrt1.git (public). No gh CLI; push works (osxkeychain). Pages deploy on main.
- Verify a set alone: worktree of HEAD + the set + node_modules symlink, check.sh. Headset reports: .claude/state/device-reports/.
