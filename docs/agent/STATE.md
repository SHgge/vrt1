# STATE (overwrite whole file; <=60 lines)

Updated: 2026-12-05 16:33 +0800 | HEAD at update: 0bd6b51 (+ this commit) | Branch: dev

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
D-026 barrel lens; D-027 font subset. Wave B1 DONE (16:3x): render 1373dbe, sim ec55a41, lesson p1 66d9391,
  core 730f5b4, audio 913411f, bio 0bd6b51; SCRIPT 18 + strings 3a7f058; tool f87a368. API notes T-007-api-*.md.
  Room seat capture looked at (.shots/u01g-dev_u01-bio-look_seat.png): room, cutaway, ring, hearts, logo all present;
  hearts still look stylised (art: needs the bio side-by-side sheet).
Wave B2 RUNNING (lesson-designer alone in src/, T-007 step 5b/5c): wire room + new steps + build game + routes.
  If a session ends: snapshot, then re-launch lesson-designer with T-007 5b/5c and the API notes.
PEER SESSION: vrtosolheartattack-02 committed fa78ee9 (Blender MCP heart proposal, waits on the owner); asked it by
  message not to commit while B2 runs. A Blender decision would be D-028+.
NEXT: B2 hand-back -> verify, commit; Wave C (qa-verifier, bio visual review incl. heart sheet, render perf).

## Uncommitted work expected

- Wave B2 lesson-designer files while it runs.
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
