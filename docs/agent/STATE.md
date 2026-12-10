# STATE (overwrite whole file; <=60 lines)

Updated: 2026-12-10 12:07 +0800 | HEAD at update: 0e7d465 (+ this commit) | Branch: dev

## Now
LIVE on GitHub Pages (PR #1-#4): https://shgge.github.io/vrt1/ (Scenes 0-1), ?preview=1 (Scenes 0-5, 0566917).
T-006 released; waits on the owner's headset run (DC-033 stopwatch, DC-032 fps, DC-031 text, DC-023/024; DC-023..039).

ACTIVE: T-008 Update 02 (D-036, owner headset feedback 2026-12-07): docs/agent/tasks/T-008-update02-simpler-body-ride.md.
  12-15 min, transparent standing body with vessels + beating heart, safe red-cell ride, minimal bright room, logo.
  Waves A, B, B2, art polish DONE (eb74ad7, dca01cd): route V runs end to end (rides as fades). Details: task file.
  D-043 layout DONE 6591ec1; glass x1.2 c14f21e (D-044). Owner 16:27: no capsule in the room, panels farther -> D-045.
  D-046 (17:05) experience first / backdrop / WOW ride+sound -> T-009 (docs/agent/tasks/T-009-experience-wow-pass.md).
  D-047 (18:08): approach motion, real ride, lengthwise section, no question panels, no console ring. V3.1 doc DONE 17646b3. Art pass 1 DONE 5fc96d2 (ride look, -15 kB);
  backdrop slate D-048. ART DONE cb6a932 (section v31 1 draw 18k tris, ride pass 2; L3 names Model_Cutaway/Model_Clot_*). RUNNING: xr a9fd990 (approach/ride/room, ECG out of main, F-1),
  sim (stentOpen drop fix, ride 160->240 depth cells, Jeffery compile), art a933046 again (bio 0e7d465 PASS-WITH-FIXES: core on IEL major, d-restored frame). Next: lesson build in u02-lesson.js.
  QA DONE 72c9020: u02 audit runs (19/21 FAIL F-1 L0 side panels over glass body, F-2 zoom 12.1 needs xr limit 14); audio 36/27/37 PASS;
  u01 34/35 under load (F-8): rerun on a quiet committed tree before release. Report docs/reviews/qa-2026-12-09-u02-audit.md.
  T-009 design doc DONE 425e79d; bio DONE 7c4a529 (no visual pulse in ride; lateral tumble <=10 deg/s). Sound DONE 2439021. Re-launch any agent that is missing.
  D-045 DONE a540e06 (pod only at L4, far UI 1.70 m, badge on console). Owner still to test ride=motion (DC-UI-30).
  Sim DONE a9fbf02 (section story API; qa to compile Jeffery shader: shot dev=u02-sim show=ride t=9). Render DONE 33ff3cb: slate live; ONE byte gate = perf.sh student JS 1,493,677 / gz 473,937 of 1.6 MB / 505 kB
  (old 1,599,811 withdrawn); main chunk over by 21.8 kB (fixes listed in PERF_BUDGET E.1.0). Wave-2 code -> boot-u02.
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
Open minor: fov-16 vessel-end specks (art); Inter-*.woff2 deletion needs owner OK; r-5 Cockpit_Sill (DC-057).

## Uncommitted work expected

- xr mid-edit (src/core, src/scenes/u02-*, src/ui/text.js, UI_RULES, DEVICE_CHECKS, dev scene-u02-core/scene-play, evidence approach/);
  sim (src/sim); art (src/bio, ART_BIBLE, scene-u02-art, evidence section/ride2). Not committable until each reports. Snapshot refs/wip/20261210-120058. MASTER_PROMPT.md, st1/st2.txt not ours.

## Waiting on user

- Headset run (T-006 DC-023..039 and Update 01 DC-040..058); biology teacher read; push OK for any release.
- Peer session vrtosolheartattack-02 agreed not to commit while T-007 ran; it messages this session instead.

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
