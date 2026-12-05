# STATE (overwrite whole file; <=60 lines)

Updated: 2026-12-05 16:32 +0800 | HEAD at update: 872bd3d (+ this commit) | Branch: dev

## Now

LIVE on GitHub Pages (owner merged PR #1-#4): https://shgge.github.io/vrt1/ = Scenes 0-1;
https://shgge.github.io/vrt1/?preview=1 = Scenes 0-5 preview (0566917, PR #4 merged 14:00).
T-006 released; step 4 waits only on the owner's headset run (priority DC-033 stopwatch, DC-032 fps, DC-031 text,
DC-023/024 comfort; full list DC-023..039), then GATE 3 summary. T-005: GATE 2 / DC-021 / DC-022 still open.

ACTIVE: T-007 Update 01 (D-018; brief MASTER_PROMPT_UPDATE_01.md): docs/agent/tasks/T-007-update01-teacher-lesson.md.
Wave A round 1 DONE (all seven committed: 86a1fa8 9eece5f 4a689a9 c54d417 491270e afe2f66 e8c3889).
Decisions taken under D-008: D-019 logo (owner asked), D-020 room/seat/eddy-in-lens, D-021 render plan (40 programs,
barrel lens, JS levers), D-022 heart licence (procedural first, CC BY only), D-023 grandfather 65 + one plaque 70-80 %
+ cutaway 40x / N=20, D-024 lesson defaults (part U steps, cuts, S5-05 one press per piece, cutaway = Scene 4 model).
Device checks queued: DC-040..042 (Update 01 groups; need the Wave B build).
Wave A DONE (round 2 bio 26a9c87 D-025, art e8990bf; round 3 art c41045b, lesson 8fdafcb). GATE U1 given (2877773, 15:20).
D-026: barrel lens; Wave B started. Wave B1 RUNNING (launched 15:34), seven agents, disjoint files (T-007 step 5):
  artist src/bio/* + src/dev/scene-u01-bio.js; sim src/sim/* + scene-u01-sim.js; xr src/core/* + scene-u01-core.js;
  sound src/audio/* + scene-audio.js / scene-u01-audio.js; render src/render/*, webpack, package.json, PERF_BUDGET;
  lesson src/lesson/*, src/ui/*, src/scenes/*, docs/lesson/* (strings regen, Dorj -> Bat live scenes, skeleton);
  bio round 4 docs/content/* + docs/reviews/bio-2026-12-05-U01-round4.md. API notes: docs/agent/tasks/T-007-api-*.md.
  If a session ends: snapshot (git stash create + update-ref refs/wip/<ts>), then re-launch from T-007 step 5.
NEXT: verify each set alone (worktree) and commit per owner; then B2 integration by the lesson-designer.

## Uncommitted work expected

- Why uncommitted (16:32): art (src/bio, T-007-api-bio.md) and sound (src/audio, T-007-api-audio.md) agents still
  writing (heart-model.js 16:31, api-audio 16:31); half-done, not committable. Committed B1:
  render 1373dbe, sim ec55a41, lesson p1 66d9391, tool f87a368, core 730f5b4, SCRIPT+strings 3a7f058. Snapshot refs/wip/20261205-163205.
- Not ours, left alone: MASTER_PROMPT.md trailing newline; st1.txt / st2.txt (scratch).
- Older snapshots: refs/wip/20261205-162842, 20261205-031044, 20261205-022149, 20261205-001942, 20261204-172800 and older.

## Waiting on user

- Headset run of the T-006 device checks (steps given in chat 2026-12-05 14:0x).
- Blender MCP proposal (chat 16:3x, not started): after B1, connect Blender MCP with asset downloads off; experiment
  E-xxx Blender heart (bpy script in tools/blender/, GLB meshopt, <=20 k tris, baked vertex attributes) vs procedural;
  if it wins, D-027 amends D-022; room bake second. Waits on the owner's yes.
- GATE U1: the owner may overrule D-020..D-024 when the summary arrives.
- Any push needs the owner's OK; agents never push or merge main. Releases: release/* branch, owner merges.

## Do not

- Never commit on or push to main. No student-facing medical text or number without a FACTS row and
  biomedical-content-expert review; strings come from SCRIPT only. Never call a headset-only fact verified.
- Never copy, trace, embed or commit the teacher's pptx pictures (.claude/state/teacher-ppt/, gitignored).
- No CC BY-SA / NC / ND assets (D-022).

## Environment notes

- Node: ~/.local/opt/node-v20.20.2-darwin-arm64 (tools/*.sh source tools/env.sh). Dev server: bash tools/dev.sh start;
  LAN address from `bash tools/dev.sh status` (it changes: 192.168.2.15 / 192.168.0.15 / 172.20.10.4). Live reload off.
- origin = https://github.com/SHgge/vrt1.git (public). No gh CLI; push works (osxkeychain). Pages: Actions on push to main.
- Verify a set alone: git worktree add <scratch> HEAD, copy the set, symlink node_modules, bash tools/check.sh.
- Headset reports: .claude/state/device-reports/ (never delete headset files); copies in device-reports-headset/.
- Teacher guide: docs/lesson/TEACHER_GUIDE.md (new); old PDF ~/Desktop/Sudasny_dotor_VR_hicheel_bagshid.pdf.
