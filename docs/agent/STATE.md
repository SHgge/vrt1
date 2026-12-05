# STATE (overwrite whole file; <=60 lines)

Updated: 2026-12-05 19:02 +0800 | HEAD at update: 0b638c3 (+ this commit) | Branch: dev

## Now: RESUMED 18:23 (owner "continue"; paused 17:25-18:23). check GREEN on the stopped tree.

LIVE on GitHub Pages (PR #1-#4): https://shgge.github.io/vrt1/ (Scenes 0-1), ?preview=1 (Scenes 0-5, 0566917).
T-006 released; waits on the owner's headset run (DC-033 stopwatch, DC-032 fps, DC-031 text, DC-023/024; DC-023..039).
ACTIVE: T-007 Update 01 (D-018..D-028), docs/agent/tasks/T-007-update01-teacher-lesson.md; brief MASTER_PROMPT_UPDATE_01.md.
Done: Wave A (docs), Wave B1 (all 7 parts committed: render 1373dbe, sim ec55a41, lesson p1 66d9391, core 730f5b4,
audio 913411f, bio 0bd6b51; SCRIPT 18 + strings 3a7f058). Progress estimate ~60 %.

RE-LAUNCHED 18:23 from the stopped tree (both agents resume their own half-done files; nothing committed yet):
1. Wave B2 lesson-designer (T-007 step 5b/5c): integrating room, hearts, cutaway, lens, build game, routes behind
   ?preview=1&u01=1; font subset (D-027). It was waiting for the main-route playthrough when stopped.
   Half-done files: docs/lesson/{SCENES,TEACHER_GUIDE,WORKSHEET}.md, src/dev/scene-play.js, src/scenes/{lesson-app,
   scene0,scene2,scene3,scene4,scene5,stage,strip-values,u01-exhibits,world0,world2,world3,world4}.js, new
   src/scenes/u01-room.js, src/ui/font.js, src/ui/story-pages.js, new src/ui/fonts/Inter-{Bold,Medium}.subset.woff2.
2. E-001 committed a243364; owner: "barely different from the code heart, more research, more realism" -> D-029.
   RUNNING: realism-researcher R12 (docs/research/R12-heart-realism.md); cell-lookdev-artist E-002 high-poly bake
   to maps (tools/blender/*, src/assets/models/*, src/bio/heart-model.js + heart-glb.js, src/dev/scene-u01-heart-ab.js,
   experiments/E-002, evidence/E-002); bio E-001 review DONE 0b638c3 (APPROVE-WITH-FIXES, F1-F9 -> E-002).
   B2 lesson-designer told not to touch heart-model.js / heart-glb.js.

## How to resume (next session, after the Resume protocol)

1. Do NOT discard the half-done files. Run `bash tools/check.sh`; note RED/GREEN (half-done edits may be RED).
2. Re-launch lesson-designer: "T-007 Wave B2, resume: the working tree holds your stopped mid-run edits (list in
   STATE); read git diff first, finish steps 1-4 of the B2 brief in T-007 5b/5c, verify, hand back". Same file rules.
3. E-001: if the bio review is missing, re-launch bio with the E-001 evidence; then the art fix pass (new files only
   while B2 runs).
4. Verify each set alone in a worktree, commit per owner; then Wave C (qa-verifier, bio visual + heart sheet, render).

## Uncommitted work expected

- Why uncommitted (19:02): B2 lesson-designer and E-002 artist are mid-edit; R12 researcher writing. Bio E-001 review
  committed 0b638c3 (fixes F1-F9 routed to E-002).
  Snapshot (tracked changes) refs/wip/20261205-190209; untracked new files copied to .claude/state/wip/20261205-190209/.
- Not ours, left alone: MASTER_PROMPT.md trailing newline; st1.txt / st2.txt (scratch). A Blender app window (pid
  68870, no args, open ~1 h) is not ours - the owner's or the peer session's.

## Waiting on user

- Headset run of the T-006 device checks. Biology teacher read of the Update 01 text before any release (D-025 item 6).
- Peer session vrtosolheartattack-02 agreed not to commit while T-007 runs; it messages this session instead.
- Any push needs the owner's OK; never main. Releases: release/* branch, owner merges.

## Do not

- Never commit on or push to main. No student-facing medical text or number without a FACTS row and bio review.
- Never copy, trace, embed or commit the teacher's pptx pictures (.claude/state/teacher-ppt/). No CC BY-SA/NC/ND assets.

## Environment notes

- Node: ~/.local/opt/node-v20.20.2-darwin-arm64 (source tools/env.sh). Dev server: bash tools/dev.sh start|status.
- Blender 5.3: /Applications/Blender.app/Contents/MacOS/Blender, headless only (-b --factory-startup -P script).
- origin = https://github.com/SHgge/vrt1.git (public). No gh CLI; push works (osxkeychain). Pages deploy on main.
- Verify a set alone: git worktree add <scratch> HEAD, copy the set, symlink node_modules, bash tools/check.sh.
- Headset reports: .claude/state/device-reports/ (never delete). Teacher guide: docs/lesson/TEACHER_GUIDE.md.
