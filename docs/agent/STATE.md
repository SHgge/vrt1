# STATE (overwrite whole file; <=60 lines)

Updated: 2026-12-08 02:05 +0800 | HEAD at update: 1ca61cf (+ this commit) | Branch: dev

## Now

LIVE on GitHub Pages (PR #1-#4): https://shgge.github.io/vrt1/ (Scenes 0-1), ?preview=1 (Scenes 0-5, 0566917).
T-006 released; waits on the owner's headset run (DC-033 stopwatch, DC-032 fps, DC-031 text, DC-023/024; DC-023..039).

ACTIVE: T-008 Update 02 (D-036, owner headset feedback 2026-12-07): docs/agent/tasks/T-008-update02-simpler-body-ride.md.
  12-15 min, transparent standing body with vessels + beating heart, safe red-cell ride, minimal bright room, logo.
  Wave A round 1 DONE (sound 27f6200, art 666635d, bio 5a152f6, render 3b56590 D-037, xr a2b831b, lesson c028f23):
  main 12:16, short 9:36, demo 5:40; 3 rides (49 s motion) shipped as fades until the adult ride test DC-UI-30.
  RUNNING: bio round 2 (lines into SCRIPT; docs/content/*, docs/reviews/bio-2026-12-07-V02-round2.md).
  GATE V1 given. Owner: backdrop Powder #AEBFCC (D-038); body shape from MakeHuman CC0 first (D-039, E-004), then
  Wave B. D-040: heart stays IN the body (SciePro-like in-situ look, look-only). Bio round 2 done 53e04e4.
  R13 62fd9b0 (D-041), art V.9 f4f0574, bio D-040 re-rule 5943d39, E-004 body ca81826 (MakeHuman CC0, 5.2 k tris).
  WAVE B RUNNING (started 2026-12-08, six owners, files in T-008 step 5): lesson (route string filter first, SCENES
  fixes, u02 skeleton), art (body / vessel tree / pod), sim (ride, blood column, ECG), xr (layout, levels, ride
  controller, ECG panel), render (controller PNGs, budget), sound (part V cues). caffeinate keeps the Mac awake 6 h.
  If a session ends: snapshot, re-launch missing owners with T-008 step 5 lines as the brief.
T-007 Update 01 is CODE-COMPLETE on dev at 3cfbcf2 (Status: review) and is the base for Update 02.
- Runs behind `?preview=1&u01=1` (dev server: bash tools/dev.sh start; LAN address from status). Live site untouched.
- Content: Bat + grandfather story, the teacher's five steps, model room with school logo, 40x lengthwise cutaway with
  lens (cap in section), two Blender-baked upright hearts (E-003, D-034) with rest / stairs / blocked / reopened /
  scar states, build-the-model game, S3-12 fragment + healed crack, Scene 4 on the cutaway. Decisions D-018..D-035.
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

- Why uncommitted (02:05): six Wave B agents mid-edit.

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
