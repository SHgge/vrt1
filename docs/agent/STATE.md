# STATE (overwrite whole file; <=60 lines)

Updated: 2026-12-05 14:12 +0800 | HEAD at update: 4c972cf (+ this commit) | Branch: dev

## Now

LIVE on GitHub Pages (owner merged PR #1-#4): https://shgge.github.io/vrt1/ = Scenes 0-1;
https://shgge.github.io/vrt1/?preview=1 = Scenes 0-5 preview (0566917, PR #4 merged 14:00).
T-006 released; its step 4 waits only on the owner's headset run (priority DC-033 stopwatch, DC-032 fps, DC-031 text,
DC-023/024 comfort; full list DC-023..039), then GATE 3 summary. T-005: GATE 2 / DC-021 / DC-022 still open.

ACTIVE: T-007 Update 01 (D-018, owner change request after the biology teacher's feedback):
docs/agent/tasks/T-007-update01-teacher-lesson.md; brief MASTER_PROMPT_UPDATE_01.md (U-1..U-9).
Teacher slides (stock images, references only, NEVER commit): .claude/state/teacher-ppt/ (index.txt maps slides).
Wave A round 1 (docs) launched 14:1x, seven agents in parallel, disjoint files (list in T-007 Intent):
  biomedical-content-expert, realism-researcher (R11), lesson-designer, cell-lookdev-artist, quest-render-engineer,
  xr-interaction-engineer, sound-designer. If a session ends: check git diff per file list, re-launch the missing ones.
NEXT: verify each hand-back, commit; round 2 = bio puts the lesson-designer's new lines into SCRIPT; GATE U1 summary.

## Uncommitted work expected

- Wave A agents' doc files (T-007 Intent list) while round 1 runs.
- Not ours, left alone: MASTER_PROMPT.md trailing newline; st1.txt / st2.txt (scratch).
- Snapshots: refs/wip/20261205-031044, 20261205-022149, 20261205-001942, 20261204-172800 and older.

## Waiting on user

- Headset run of the T-006 device checks (steps given in chat 2026-12-05 14:0x).
- (answered) logo: D-019, OctoLearn London School poster, src/assets/brand/octolearn-london-school.jpeg.
- Any push needs the owner's OK; agents never push or merge main. Releases: release/* branch, owner merges.

## Do not

- Never commit on or push to main. No student-facing medical text or number without a FACTS row and
  biomedical-content-expert review; strings come from SCRIPT only. Never call a headset-only fact verified.
- Never copy, trace, embed or commit the teacher's pptx pictures.

## Environment notes

- Node: ~/.local/opt/node-v20.20.2-darwin-arm64 (tools/*.sh source tools/env.sh). Dev server: bash tools/dev.sh start;
  LAN address from `bash tools/dev.sh status` (it changes: 192.168.2.15 / 192.168.0.15 / 172.20.10.4). Live reload off.
- origin = https://github.com/SHgge/vrt1.git (public). No gh CLI; push works (osxkeychain). Pages: Actions on push to main.
- Verify a set alone: git worktree add <scratch> HEAD, copy the set, symlink node_modules, bash tools/check.sh.
- Headset reports: .claude/state/device-reports/ (never delete headset files); copies in device-reports-headset/.
- Teacher guide previous copy: ~/Desktop/Sudasny_dotor_VR_hicheel_bagshid.pdf (Mongolian, 8 pages).
