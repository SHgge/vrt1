# STATE (overwrite whole file; <=60 lines)

Updated: 2026-12-05 14:58 +0800 | HEAD at update: 8b20b99 (+ this commit) | Branch: dev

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
Wave A round 2 RUNNING (launched 14:5x), disjoint files:
  biomedical-content-expert: 67 new lines from docs/lesson/U01-new-lines-draft.md into SCRIPT, rulings for sound /
    art / lesson questions; files docs/content/*, docs/reviews/bio-2026-12-05-U01-round2.md.
  cell-lookdev-artist: ART_BIBLE part K aligned with D-019..D-024 (40x, xr logo spot, no RTT lens); docs/art/*.
  If a session ends: git diff those files; re-launch the missing one with the T-007 round 2 list.
NEXT: commit round 2; lesson-designer fixes bio findings in docs/lesson/*; GATE U1 summary (10 lines) to the owner;
then Wave B (build; src/lesson/strings.js regenerate with the S0-04.pan.1 three-line panel).

## Uncommitted work expected

- Round 2 agents' files (above) while they run.
- Not ours, left alone: MASTER_PROMPT.md trailing newline; st1.txt / st2.txt (scratch).
- Snapshots: refs/wip/20261205-031044, 20261205-022149, 20261205-001942, 20261204-172800 and older.

## Waiting on user

- Headset run of the T-006 device checks (steps given in chat 2026-12-05 14:0x).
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
