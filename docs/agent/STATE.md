# STATE (overwrite whole file; <=60 lines)

Updated: 2026-12-11 20:29 +0800 | HEAD at update: 25e9161 (+ this commit) | Branch: dev

## Now
LIVE on GitHub Pages (PR #1-#4): https://shgge.github.io/vrt1/ (Scenes 0-1), ?preview=1 (Scenes 0-5, 0566917).
T-006 released; waits on the owner's headset run (DC-033 stopwatch, DC-032 fps, DC-031 text, DC-023/024; DC-023..039).

ACTIVE: T-010 director/teacher feedback (D-053): docs/agent/tasks/T-010-director-teacher-feedback.md.
Previous: T-008 Update 02 (D-036, owner headset feedback 2026-12-07): docs/agent/tasks/T-008-update02-simpler-body-ride.md.
  D-046 experience first / WOW -> T-009 (docs/agent/tasks/T-009-experience-wow-pass.md).
  D-047/D-048 wave 2 DONE; LESSON V3.1 BUILT ebdfc1f (W0-W8).
  D-050 owner records MN narration: sheet docs/lesson/NARRATION.md (1de12d8, bio 8ae5049). Ref video stills: scratchpad/yt-ref (never commit).
  xr D-049 DONE 5783f34 (section 1.30 m ~60 deg, tilt 15, UI under it, wide card, L2 heart 2.3 m; L0 8% closer only proposed).
  Sound burst fix afa115e. Route V audit 22/22 (lesson 14a6522).
  HEADSET 06:41Z (8082 @25d964a): approach in/out PASS, ride one 29 ms hitch -> FIXED 37656a0 (packed geometries
  warmed at boot); re-run DC-W3-RIDE; qa window fields DONE 70488d1.
  HEADSET TEST: port 8082, worktree scratchpad/headset-test @ 6b673e1 (DEV_PORT=8082 bash tools/dev.sh there).
  u01 34/35 under load (qa F-8): rerun quiet before release. Byte gate = perf.sh --prod (PERF_BUDGET E.1.0).
T-007 Update 01 is CODE-COMPLETE on dev at 3cfbcf2 (Status: review) and is the base for Update 02.

## Next (ordered)

1. T-008/T-009: owner headset on 8082 (close-up DC-079, section DC-077), narration files (D-050) -> sound integration.
2. Biology teacher reads new student lines (SCRIPT 31-43), TEACHER_GUIDE, WORKSHEET (D-025 item 6: no release before).
3. Then: fix what they find; release/* branch for the owner to merge (each push needs the owner's OK).

## Uncommitted work expected

- D-051/D-052 commits since 053826e: d408d86, ff4c970, 2e98201 (M 145), a6d0fdc, 7cd4994, 3c607b2 (close-up wired).
  art D-052 close-up DONE a6d0fdc (M 3000, lining 4 um -> V.note.21; xr: tilt 30). sim close-up particles DONE 7cd4994.
- xr close-up wired DONE 3c607b2 (L3W, audits 23/23). Owner headset 08:35-09:00Z on 2e98201: 90 fps, approach + ride PASS.
- lesson DONE 1500ef3 (DRAFT V4-02.cap.3 + №46). sound DONE 8d11a5e (L3W step pair 4: headset ear check
  with DC-079). bio close-up DONE e9575dd (PASS-WITH-FIXES).
- T-009 close-up DONE (a93615f, 61a7fa0, 6b673e1). T-010 wave 1 DONE (bio 5aa22ac, design 6bffd03 + D-054, plan 25e9161).
- WAVE 2a RUNNING: bio -> SCRIPT 45 + GLOSSARY/FACTS + review v4-script; xr -> src/core, src/ui, u02-world, stage, upload-gate,
  audit-run, UI_RULES, DCs; art -> src/bio/* (+v4-pictures.js, pod), scene-u02-art, ART_BIBLE V.14; sim -> src/sim/*,
  scene-wallcu-ldl; sound -> src/audio/*, SOUND_LIST; render -> webpack/tools/PERF_BUDGET (+ .claude/state patch).
  NEXT: regenerate strings after bio; lesson wiring (plan-u02, u02-lesson, route, log, docs); qa; render; bio build review. Open: bio amend F-153 (g)
  (sinking from ~20); xr age read-out on the lever plate (then NOTE.note.12 returns); qa prod-build audit names.
  render GLSL minifier DONE 6f199b2 (gzip -4.2 kB; qa: audit line-width row fails on prod builds, terser names).
  bio DONE 4d8ad02 (M rule: use 165 not 160; V.note.20 after NOTE.note.5 -> lesson; close-up rules D-5 sent to art).
- NEXT: sim particle paths in the close-up, xr close-up level + fades, lesson W4 pages, render cost, refresh 8082, link.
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
