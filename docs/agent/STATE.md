# STATE (overwrite whole file; <=60 lines)

Updated: 2026-12-10 15:10 +0800 | HEAD at update: 8ae5049 (+ this commit) | Branch: dev

## Now
LIVE on GitHub Pages (PR #1-#4): https://shgge.github.io/vrt1/ (Scenes 0-1), ?preview=1 (Scenes 0-5, 0566917).
T-006 released; waits on the owner's headset run (DC-033 stopwatch, DC-032 fps, DC-031 text, DC-023/024; DC-023..039).

ACTIVE: T-008 Update 02 (D-036, owner headset feedback 2026-12-07): docs/agent/tasks/T-008-update02-simpler-body-ride.md.
  12-15 min body + heart + ride; waves A/B/B2/polish DONE (eb74ad7, dca01cd); D-043 6591ec1; D-044 c14f21e.
  D-046 experience first / WOW -> T-009 (docs/agent/tasks/T-009-experience-wow-pass.md).
  D-047 approach, real ride, lengthwise section, no questions, no ring; V3.1 doc 17646b3; D-048 slate. DONE: art cb6a932 (section v31, ride pass 2), xr b980bea (approach, ride 30/18 s, hold lever, no ring,
  D-048 room, ECG out of main; audits 21/21, 35/35, 23/23), sim 1a6a6d6 (stent widens only, ride 240 cells, label 1/32->1/21).
  Render DONE c169457 (main 972,447 PASS); QA 0049f4c (motion windows, DC-069..072). LESSON V3.1 BUILT ebdfc1f: W0-W8 on route V,
  audit 21/21, driver 4 routes x motion/fade 0 errors (desktop). xr DONE bda6d15 (section 45.7 deg max by moving; 51.6 needs J.20 ruling 10 layout),
  art balloon DONE ce040ed (+D-6/D-7; bio to re-look full balloon), sound (approach/lever/tool cues: src/audio + u02-lesson.js), bio b93bc70 PASS-WITH-FIXES:
  D-1/D-3/D-4 -> xr; AFTER sound: lesson D-2, D-5, setInfarctShown after V5-05.fbr.4, W8 page height (xr will give numbers).
  D-050: owner records MN narration -> NARRATION 404195e, bio 8ae5049 («буюу», 103 spoken); lesson applying
  (NARRATION, plan-u02, TEACHER_GUIDE, CONCEPT.mn). Owner ref video (YouTube Lj7gM6eIDu0, stills in scratchpad/yt-ref, never commit) -> art look pass RUNNING.
  D-049 (owner 14:54): subjects closer -> xr RUNNING (section ~1.1-1.3 m, card below, L0-L2 closer if safe; evidence closer/).
  HEADSET 06:41Z (8082 @25d964a): approach in/out PASS, ride one 29 ms hitch -> render RUNNING (reviews/render-2026-12-10-ride-hitch.md).
  HEADSET TEST server: port 8082 from frozen worktree scratchpad/headset-test @ 25d964a (DEV_PORT=8082 bash tools/dev.sh stop there).
  Re-launch any missing agent (T-009 step 3). Owner headset: DC-UI-30, DC-065..074.
  u01 34/35 under load (qa F-8): rerun quiet before release. Byte gate = perf.sh --prod (PERF_BUDGET E.1.0 LEDGER 2026-12-10); wave-2 code -> boot-u02.
T-007 Update 01 is CODE-COMPLETE on dev at 3cfbcf2 (Status: review) and is the base for Update 02.
- Runs behind `?preview=1&u01=1` (dev server: bash tools/dev.sh start; LAN address from status). Live site untouched.
- Numbers: audits 17/17, 23/23, 35/35 on every u01 route; 39 of 40 programs; R-lens 100 draws; release projection
  student JS 1,594,292 / gzip 502,679 (rows 1.6 MB / 505 kB), headset path 2,356,725 of 2,400,000 B.
- Bio: all Update 01 science reviewed (reviews bio-2026-12-05-*); E-003 gates pass on desktop (1f6747b).

## Next (ordered)

1. T-008: bio round 2 + R13 licence -> E-004 body (Blender, MakeHuman base if CC0) -> lesson fixes -> Wave B build (flag ?preview=1&u02=1; route string filter first, D-037) ->
   Wave C -> adult ride test DC-UI-30.
2. Biology teacher reads every Update 01 student line (SCRIPT sections 31-37), TEACHER_GUIDE.md and WORKSHEET.md
   (D-025 item 6: no release before that). Physician read of the rows bio listed, if one is available.
3. Then: fix what they find; release/* branch for the owner to merge (each push needs the owner's OK).
Open minor: fov-16 specks; Inter-*.woff2 deletion (owner OK); r-5 Cockpit_Sill (DC-057). ECG colour question unanswered.

## Uncommitted work expected

- xr (src/core, side-panel, u02-world, UI_RULES, DEVICE_CHECKS), art (src/bio), lesson (plan-u02, docs/lesson), render (src/render, ride warm-up), sound (src/audio, u02-lesson.js, SOUND_LIST). Not committable until each reports. Snapshot refs/wip/20261210-151008. MASTER_PROMPT.md, st1/st2.txt not ours.

## Waiting on user

- Headset run (T-006 DC-023..039 and Update 01 DC-040..058); biology teacher read; push OK for any release.

## Do not

- Never commit on or push to main. No student-facing medical text or number without a FACTS row and bio review.
- Never copy, trace, embed or commit the teacher's pptx pictures (.claude/state/teacher-ppt/). No CC BY-SA/NC/ND assets.
- Never `pkill -f cdp-shot.js` (kills other agents' captures).

## Environment notes

- Node: ~/.local/opt/node-v20.20.2-darwin-arm64 (source tools/env.sh). Dev server: bash tools/dev.sh start|status
  (LAN address changes; restart after webpack config changes). Live reload off.
- Blender 5.3: /Applications/Blender.app/Contents/MacOS/Blender, headless only; heart: tools/blender/heart.py + heart_bake.py.
- origin = https://github.com/SHgge/vrt1.git (public). No gh CLI; push works (osxkeychain). Pages deploy on main.
- Verify a set alone: worktree of HEAD + the set + node_modules symlink, check.sh. Headset reports: .claude/state/device-reports/.
