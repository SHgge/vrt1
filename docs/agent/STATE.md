# STATE (overwrite whole file; <=60 lines)

Updated: 2026-12-11 11:45 +0800 | HEAD at update: d408d86 (+ this commit) | Branch: dev

## Now
LIVE on GitHub Pages (PR #1-#4): https://shgge.github.io/vrt1/ (Scenes 0-1), ?preview=1 (Scenes 0-5, 0566917).
T-006 released; waits on the owner's headset run (DC-033 stopwatch, DC-032 fps, DC-031 text, DC-023/024; DC-023..039).

ACTIVE: T-008 Update 02 (D-036, owner headset feedback 2026-12-07): docs/agent/tasks/T-008-update02-simpler-body-ride.md.
  12-15 min body + heart + ride; waves A/B/B2/polish DONE (eb74ad7, dca01cd); D-043 6591ec1; D-044 c14f21e.
  D-046 experience first / WOW -> T-009 (docs/agent/tasks/T-009-experience-wow-pass.md).
  D-047/D-048 wave 2 DONE (art cb6a932, xr b980bea, sim 1a6a6d6, render c169457, qa 0049f4c). LESSON V3.1 BUILT ebdfc1f (W0-W8).
  Since: xr bda6d15 (section 45.7 deg, bio D-1/3/4), art ce040ed (balloon), 480a2e1 (look pass from owner ref film; tilt 15 deg
  proposal to xr; bio to rule core paste + warm scatter), sound 1d3dcec, lesson bd4ba99 + 97b7216 (D-2; driver 3 paths ok).
  D-050 owner records MN narration: sheet docs/lesson/NARRATION.md (1de12d8, bio 8ae5049). Ref video stills: scratchpad/yt-ref (never commit).
  xr D-049 DONE 5783f34 (section 1.30 m ~60 deg, tilt 15, UI under it, wide card, L2 heart 2.3 m; L0 8% closer only proposed).
  Sound burst fix afa115e. Route V audit 22/22 (lesson 14a6522).
  HEADSET 06:41Z (8082 @25d964a): approach in/out PASS, ride one 29 ms hitch -> FIXED 37656a0 (packed geometries
  warmed at boot); re-run DC-W3-RIDE; qa window fields DONE 70488d1.
  HEADSET TEST server: port 8082 from frozen worktree scratchpad/headset-test @ 5783f34 (DEV_PORT=8082 bash tools/dev.sh stop there).
  u01 34/35 under load (qa F-8): rerun quiet before release. Byte gate = perf.sh --prod (PERF_BUDGET E.1.0 LEDGER 2026-12-10); wave-2 code -> boot-u02.
T-007 Update 01 is CODE-COMPLETE on dev at 3cfbcf2 (Status: review) and is the base for Update 02.
- Runs behind `?preview=1&u01=1`. Live site untouched.
- Numbers: audits 17/17, 23/23, 35/35 on every u01 route; 39 of 40 programs; R-lens 100 draws; release projection
  student JS 1,594,292 / gzip 502,679 (rows 1.6 MB / 505 kB), headset path 2,356,725 of 2,400,000 B.

## Next (ordered)

1. T-008: bio round 2 + R13 licence -> E-004 body (Blender, MakeHuman base if CC0) -> lesson fixes -> Wave B build (flag ?preview=1&u02=1; route string filter first, D-037) ->
   Wave C -> adult ride test DC-UI-30.
2. Biology teacher reads every Update 01 student line (SCRIPT sections 31-37), TEACHER_GUIDE.md and WORKSHEET.md
   (D-025 item 6: no release before that). Physician read of the rows bio listed, if one is available.
3. Then: fix what they find; release/* branch for the owner to merge (each push needs the owner's OK).
Open minor: fov-16 specks; Inter-*.woff2 deletion (owner OK); r-5 Cockpit_Sill (DC-057). ECG colour question unanswered.

## Uncommitted work expected

- Committed: art 053826e, lesson 14a6522, render review cdb1ada (AP-4 card upload in glide frame 1 + 2.55 MB card upload FAIL;
  patch .claude/state/render-d049-glide-upload.patch), art D-051 step 1 d408d86 (M 110 only; card band limits height).
- RUNNING, sim D-051 (uncommitted, mid-edit; snapshot refs/wip/20261211-151437): sim/ldl-entry.js, sim/cutaway.js (flow over SECTION_PIECE),
  audits-v31.js, params-v31 comment, u02-world.js wiring, evidence T-009/ldl.
- NEXT after sim: xr -> L3 card band lower/side so M ~160 fits; glide-upload patch; wide card split (UI_SideCard_Wide 855x340);
  stale comments. Then bio (M/labels, F-185, particles, look-pass review text), render cost, refresh 8082, send link to owner.
  MASTER_PROMPT/st1/st2/emergency.js not ours.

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
