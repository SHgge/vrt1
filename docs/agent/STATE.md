# STATE (overwrite whole file; <=60 lines)

Updated: 2026-12-05 21:30 +0800 | HEAD at update: 613e4eb (+ this commit) | Branch: dev

## Now

LIVE on GitHub Pages (PR #1-#4): https://shgge.github.io/vrt1/ (Scenes 0-1), ?preview=1 (Scenes 0-5, 0566917).
T-006 released; waits on the owner's headset run (DC-033 stopwatch, DC-032 fps, DC-031 text, DC-023/024; DC-023..039).
ACTIVE: T-007 Update 01 (D-018..D-030), docs/agent/tasks/T-007-update01-teacher-lesson.md; brief MASTER_PROMPT_UPDATE_01.md.
Done: Wave A (docs); Wave B1 (7 parts); Wave B2 4eb39c3: whole Update 01 runs behind `?preview=1&u01=1` on main /
short / demo / demo5; audits 17/17 + 23/23; check GREEN. Driver timing: main 26:56 (28:16 with S0-01 at 90 s, ~16 s
over the 28:00 cap), demo 8:03 vs ~7:11 design. Captures looked at: .shots/b2r-main2--011-S0-07-p1.png (room, hearts,
cutaway, pad, controls) and ..--173-S4-04-p5.png (balloon on the 40x cutaway). Progress estimate ~80 % (told the owner 21:1x).

RUNNING (disjoint files):
1. Heart: E-002 committed 3ba2677 (baked, 224 kB GLB + 2 x 512^2 WebP). Owner: "improve more"; headset limit 2.4 MB;
   E-001 GLB to go (D-032 7d7f683). bio E-002 review DONE 7c8e682 (H1-H12 -> E-003). RUNNING: artist E-003
   (tools/blender/*, src/assets/models/heart-*, src/bio/heart-model.js + heart-glb.js, src/dev/scene-u01-heart-{ab,e002}.js,
   experiments/E-003*, evidence/E-003/, ASSETS.md). Then show the owner E-003 sheets (open the images). Owner idea (YouTube "Heart Attack 3D Animation",
   look-only): heart UPRIGHT anatomical, great vessels continue + branch + fade, no visible stand -> sent to E-003.
2. Wave C reviews DONE: QA 2264030 (FAIL for release, 8 major, 10 minor; preview may stay), bio c870582 (B1-B4).
   D-033 rulings, DC-044..049 queued (a9e6373). FIX ROUND RUNNING (one agent per directory):
   lesson (src/scenes, src/ui, src/lesson, docs/lesson); xr (src/core, api-core, UI_RULES); art-fix (src/bio lens,
   cutaway, room, model-material, new build pieces / S4 tools, scene-u01-bio, api-bio, ART_BIBLE); sim (src/sim,
   scene-u01-sim, api-sim). DONE: render fac553c (2.31 MB, DC-050), sound b7ebcf9, sim 88fa8ea (lens
   section, no zero-size), art-fix 613e4eb (lens patches, kit, S4 tools; R-lens 110 draws vs 102 to re-measure).
If a session ends: snapshot, then re-launch the missing ones with the same file lists (briefs in T-007 step 6 below).

## Next (ordered)

1. Verify each hand-back alone in a worktree, commit per owner.
2. Fix round from QA + bio (owners: lesson, art for kit bins / build pieces / Scene 4 wire+balloon at 40x / small-vessel
   inset, render review of perf numbers). Timing: decide which cut pays the 16 s and the demo's 50 s.
3. E-002 sheets to the owner (open the images); owner picks the heart; then integrate (lesson + art).
4. Device checks DC-040..042 + new ones; teacher read of Update 01 text (D-025 item 6); then release offer.

## Uncommitted work expected

- Why uncommitted (21:30): lesson, xr and E-003 agents mid-edit. Snapshot refs/wip/20261205-213026
  (+ untracked copies in .claude/state/wip/20261205-213026/). Restart dev server when quiet (new webpack config).
- Owner OK needed to delete the full Inter-Medium.woff2 / Inter-Bold.woff2 (no longer shipped since the subset).

## Waiting on user

- Headset run of the T-006 device checks. Biology teacher read of the Update 01 text before any release (D-025 item 6).
- Peer session vrtosolheartattack-02 agreed not to commit while T-007 runs; it messages this session instead.
- Any push needs the owner's OK; never main. Releases: release/* branch, owner merges.

## Do not

- Never commit on or push to main. No student-facing medical text or number without a FACTS row and bio review.
- Never copy, trace, embed or commit the teacher's pptx pictures (.claude/state/teacher-ppt/). No CC BY-SA/NC/ND assets.

## Environment notes

- Node: ~/.local/opt/node-v20.20.2-darwin-arm64 (source tools/env.sh). Dev server: bash tools/dev.sh start|status
  (LAN address changes: 172.20.10.2 / 192.168.1.24 / ...). Live reload off.
- Blender 5.3: /Applications/Blender.app/Contents/MacOS/Blender, headless only (-b --factory-startup -P script).
- origin = https://github.com/SHgge/vrt1.git (public). No gh CLI; push works (osxkeychain). Pages deploy on main.
- Verify a set alone: git worktree add <scratch> HEAD, copy the set, symlink node_modules, bash tools/check.sh.
- Headset reports: .claude/state/device-reports/ (never delete). Teacher guide: docs/lesson/TEACHER_GUIDE.md.
