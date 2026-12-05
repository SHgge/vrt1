# STATE (overwrite whole file; <=60 lines)

Updated: 2026-12-06 00:12 +0800 | HEAD at update: 817a622 (+ this commit) | Branch: dev

## Now

LIVE on GitHub Pages (PR #1-#4): https://shgge.github.io/vrt1/ (Scenes 0-1), ?preview=1 (Scenes 0-5, 0566917).
T-006 released; waits on the owner's headset run (DC-033 stopwatch, DC-032 fps, DC-031 text, DC-023/024; DC-023..039).
ACTIVE: T-007 Update 01 (D-018..D-034), docs/agent/tasks/T-007-update01-teacher-lesson.md; brief MASTER_PROMPT_UPDATE_01.md.
Whole Update 01 runs behind `?preview=1&u01=1` (main / short / demo / demo5). Done and committed: Wave A, B1, B2,
Wave C reviews (QA 2264030 FAIL-for-release; bio c870582), the full fix round (render fac553c, sound b7ebcf9,
sim 88fa8ea, art 613e4eb, xr 1f38099 + 52636f3, lesson f3f7071), heart E-003 in the lesson (D-034; art 7720c32 +
41a4e7e; bio E-003 4a2db3d). Main tree check GREEN at f3f7071. Timing (driver): main w/o EXTRA 25:49, demo 7:25.
Dev server restarted 00:03 with the new webpack config. Progress estimate ~88 %.

RUNNING:
1. xr: bio E3-3 gate (spots 0.3-0.4 deg vs >= 0.65; scar a sliver) -> turn the hearts (HEARTS.showLeftBorderDeg),
   src/core/* only; captures of S3-12 mark 1 and state (d).
2. bio row S0-09.cap.3 DONE 817a622 (strings regenerated). lesson-designer wires it (src/scenes, src/ui; demo hides
   the stand at S0-09 to stay <= 7:30).
If a session ends: snapshot, re-launch the missing one with the same brief (T-007 step 6 notes).

## Next (ordered)

1. Commit 1 and 2 (regenerate strings.js after bio). Lesson wires the stand caption row if needed.
2. QA recheck (qa-verifier): audit tweaks owed (fragment-lapse /удаан/ exception, build-piece motion exemption,
   legend naming `UI_RoomLegend_*` vs rest-frame rule, short-route true-size expectation, driver press on the stand),
   full audits, perf --prod, routes, captures; render re-measures R-lens draws (110 vs 102).
3. Bio re-check of the E-003 fu-* captures (E3-1 cut ends) and E3-3 after the turn.
4. Then GATE: owner headset run (DC-040..054), biology teacher reads Update 01 text (D-025 item 6), release offer.

## Uncommitted work expected

- Why uncommitted (00:12): xr heart turn and lesson stand-caption wiring mid-edit; snapshot refs/wip/20261206-001244. Not ours: MASTER_PROMPT.md trailing newline; st1.txt / st2.txt.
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
