# STATE (overwrite whole file; <=60 lines)

Updated: 2026-12-05 14:05 +0800 | HEAD at update: 36a3bf1 (+ this commit) | Branch: dev

## Now

LIVE on GitHub Pages (owner merged PR #1-#4): https://shgge.github.io/vrt1/ = Scenes 0-1;
https://shgge.github.io/vrt1/?preview=1 = Scenes 0-5 preview (0566917, PR #4 merged 14:00;
  live chunk sizes = local build:prod of 0566917). Owner's presentation (2026-12-04 16:00) is past; owner's
headset test pending; GATE 2 owed. Phase 3 in parallel (D-013): docs/agent/tasks/T-006-phase3-scenes-2-5.md;
Wave 3A DONE (all APIs: docs/agent/tasks/T-006-api-notes.md); 3B Scenes 2-3 preview DONE. Reviews: bio visuals ace7a7c
(blockers fixed 34bbe53 / 7c5c630). T-005 in review (device checks). Closed: T-003, T-004.
T-006 step 3 (Wave 3C) DONE: QA 5ace60f -> fix rounds 1-4 (last e953e20) -> QA recheck 026f7e3 PASS-WITH-DEVICE-CHECK.
  On e953e20 (clean tree): check GREEN; audit preview main 23/23, student main 17/17; perf of=play preview=1 GREEN,
  39/40 programs, every state reached. Decisions D-014..D-017. Device checks DC-023..039 queued.
  Small owed: bio to note S2-07 one-line card (D-015) and S5-01 2-line label; flatten 0.8 ruling with DC-037.
Step 4: release DONE (PR #4, 3f5b6f2 on main). WAITING: owner headset run (priority DC-033 stopwatch, DC-032 fps,
  DC-031 text, DC-023/024 comfort; full list DC-023..039), then GATE 3 summary.
- biomedical Scenes 4-5 review DONE e03b0e9 (nothing false; angiogram openings M-1, strip follows the exhibit R-3).
- Teacher text (Mongolian, scene by scene): owner wants only a PDF -> exported to ~/Desktop/Sudasny_dotor_VR_hicheel_bagshid.pdf
  (8 pages, checked). The Claude Doc was deleted at the owner's request (15:1x); the PDF is the only copy.

## Uncommitted work expected

- Why uncommitted: nothing of ours. MASTER_PROMPT.md trailing newline and st1/st2.txt are not ours.
  dropped by someone else, left alone. st1/st2.txt = scratch, not ours.
- Snapshots: refs/wip/20261205-031044 (artist round 3 + round 4 mid-edit), refs/wip/20261204-172800, refs/wip/20261204-130216 (4-5 / fixes),  refs/wip/20261204-082302, refs/wip/20261204-003549, refs/wip/20261203-222127, refs/wip/20261203-195101.

## Next (ordered)

1. Each 3A hand-back: verify, commit, route APIs to the lesson-designer.
2. After round 2: qa-verifier re-run; then offer the owner a release (push needs the owner's OK).
3. Wave 3B integration, 3C reviews, device checks, release for GATE 3.

## Waiting on user

- Headset test of https://shgge.github.io/vrt1/ (steps given in chat). DC-021 / DC-022 still open.
- Any push needs the owner's OK; agents never push or merge main. Later releases: release/* branch, owner merges.
- Later: BACKLOG H-22 realistic heart.

## Do not

- Never commit on or push to main. No student-facing medical text or number without a FACTS row and
  biomedical-content-expert review; strings come from SCRIPT only. Never call a headset-only fact verified.

## Environment notes

- Node: ~/.local/opt/node-v20.20.2-darwin-arm64 (tools/*.sh source tools/env.sh). Dev server: bash tools/dev.sh start;
  LAN address from `bash tools/dev.sh status` (it changes: 192.168.2.15 / 192.168.0.15 / 172.20.10.4). Live reload off.
- origin = https://github.com/SHgge/vrt1.git (public); main had a GitHub-made README commit, joined in f353ddf / 4552927.
  No gh CLI; push works (osxkeychain). Pages: GitHub Actions on push to main.
- Verify a set alone: git worktree add <scratch> HEAD, copy the set, symlink node_modules, bash tools/check.sh.
- Headset reports: .claude/state/device-reports/ (never delete headset files); copies in device-reports-headset/.
