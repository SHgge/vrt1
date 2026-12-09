# STATE (overwrite whole file; <=60 lines)

Updated: 2026-12-09 14:37 +0800 | HEAD at update: c14f21e (+ this commit) | Branch: dev

## Now

LIVE on GitHub Pages (PR #1-#4): https://shgge.github.io/vrt1/ (Scenes 0-1), ?preview=1 (Scenes 0-5, 0566917).
T-006 released; waits on the owner's headset run (DC-033 stopwatch, DC-032 fps, DC-031 text, DC-023/024; DC-023..039).

ACTIVE: T-008 Update 02 (D-036, owner headset feedback 2026-12-07): docs/agent/tasks/T-008-update02-simpler-body-ride.md.
  12-15 min, transparent standing body with vessels + beating heart, safe red-cell ride, minimal bright room, logo.
  Wave A DONE (main 12:16, short 9:36, demo 5:40; rides as fades until adult test DC-UI-30). Owner: Powder (D-038),
  MakeHuman body (D-039/D-041, E-004 ca81826), heart IN the body (D-040, bio re-rule 5943d39).
  WAVE B (T-008 step 5) DONE: render ea1d9bc, lesson 7ba8bd6, sim 244e65e (D-042), audio 1d83c32, SCRIPT 1957b97.
  art 60fd1e0 (body, tree 22 k tris, pod, ride wall; looked at L0/L1: sparse, thorny twigs, angular tubes -> proposed
  art polish pass), core 38a8c04 (levels, ride ctrl, ECG; RIDE_MOTION_APPROVED=false). WAVE B DONE.
  Art polish DONE dca01cd (425 segments, smooth, tapered twigs, clearer veins, visible skin; still sparser than SciePro).
  B2 wiring DONE eb74ad7: route V runs end to end on real objects (rides as fades). Nothing running.
  Owner looked (2026-12-09): panels cover the body/heart; wants the capsule ride -> D-043. RUNNING: xr route V panel
  layout off the body + UI polish (panels / buttons) + `ride=motion` adult-test flag (src/core, src/ui, stage/u02
  scene files, UI_RULES). Glass body x1.2 c14f21e (D-044). Owner asked why a capsule without a ride: offered to
  open the ride for all after his own test of `ride=motion` (DC-UI-30).
  caffeinate restarted 2026-12-09 13:58 (6 h). If a session ends: re-launch missing owners.
T-007 Update 01 is CODE-COMPLETE on dev at 3cfbcf2 (Status: review) and is the base for Update 02.
- Runs behind `?preview=1&u01=1` (dev server: bash tools/dev.sh start; LAN address from status). Live site untouched.
- QA recheck df308cc: preview PASS-WITH-DEVICE-CHECK; MJ-1 closed 6f6a5de; r-1/r-3/r-4/r-6 fixed; r-2 accepted (D-035).
- Numbers: audits 17/17, 23/23, 35/35 on every u01 route; 39 of 40 programs; R-lens 100 draws; release projection
  student JS 1,594,292 / gzip 502,679 (rows 1.6 MB / 505 kB), headset path 2,356,725 of 2,400,000 B.
- Timing (driver model): main w/o EXTRA 25:56 on "next", 26:03 with the stand press (D-035 accepted); demo 7:25.
- Bio: all Update 01 science reviewed (reviews bio-2026-12-05-*); E-003 gates pass on desktop (1f6747b).

## Next (ordered)

1. T-008: bio round 2 + R13 licence -> E-004 body (Blender, MakeHuman base if CC0) -> lesson fixes -> Wave B build (flag ?preview=1&u02=1; route string filter first, D-037) ->
   Wave C -> adult ride test DC-UI-30.
2. Biology teacher reads every Update 01 student line (SCRIPT sections 31-37), TEACHER_GUIDE.md and WORKSHEET.md
   (D-025 item 6: no release before that). Physician read of the rows bio listed, if one is available.
3. Then: fix what they find; release/* branch for the owner to merge (each push needs the owner's OK).
Open minor: fov-16 vessel-end specks (art); Inter-*.woff2 deletion needs owner OK; r-5 Cockpit_Sill (DC-057).

## Uncommitted work expected

- Why uncommitted (14:37): xr layout / UI polish agent mid-edit; snapshot refs/wip/20261209-143734.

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
