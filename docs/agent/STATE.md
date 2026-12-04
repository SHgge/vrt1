# STATE (overwrite whole file; <=60 lines)

Updated: 2026-12-05 02:54 +0800 | HEAD at update: 5536ff2 (+ this commit) | Branch: dev

## Now

LIVE on GitHub Pages (owner merged PR #1, #2, #3): https://shgge.github.io/vrt1/ = Scenes 0-1;
https://shgge.github.io/vrt1/?preview=1 = Scenes 0-5 preview (29a28e1). Owner's presentation (2026-12-04 16:00) is past; owner's
headset test pending; GATE 2 owed. Phase 3 in parallel (D-013): docs/agent/tasks/T-006-phase3-scenes-2-5.md;
Wave 3A DONE (all APIs: docs/agent/tasks/T-006-api-notes.md); 3B Scenes 2-3 preview DONE. Reviews: bio visuals ace7a7c
(blockers fixed 34bbe53 / 7c5c630). T-005 in review (device checks). Closed: T-003, T-004.
Preview open items: Scene 3 caption covers the clot (UI-17), 52 programs vs 40, calm pause 1 not a calm mode, P-4 tap
button, nextLive / replay restart, S5-01.fbw.1 text-fits.
QA review DONE 5ace60f: FAIL, 8 major / 21 minor (docs/reviews/qa-2026-12-04-T-006-preview.md). D-014 defaults (M-3, M-6).
Fix round 1 DONE: bio 687a35f, sim f97c4c4, lesson 46e060f (all 8 QA majors; audits: 4 FAIL = QA minors, as at HEAD).
Fix round 2 DONE: sim bb363ec, lesson 2ee2e29 (audits main + demo: only strip-fit FAIL, an audit limit -> qa), D-015.
RUNNING (Opus; relaunch with the same brief + CONTINUE if one died):
- qa-verifier: strip-fit reads row1Limits; scene-sim3 mono=enter|leave + mid-entry captures; re-run of all old checks
  and audits; DC-T6 rows into DEVICE_CHECKS -> docs/reviews/qa-2026-12-05-T-006-recheck.md, evidence/T-006/qa2/.
- render review DONE 978fb58 (APPROVE; plan 47 -> 39 programs) + D-016. Round 3 lesson DONE 0eb1154 (47 -> 44 programs, textures
  93.5 -> 63.1 MiB) + catheter fog 3d34651 (-> 43). render R-1 fog amount + geometry in use DONE 5536ff2
  (its scene-budget.js / perf.sh hunks wait with the QA hand-back).
  RUNNING artist R-1/R-2 + wall.js cache + look sign-off (then world3 restFrame line, main session). Device check DC-T6-R1 (boot time, programs) owed.
Bio fix-1 review DONE 1445c49 (all its fixes in bb363ec / 2ee2e29); bio still to confirm the S2-07 one-line card (D-015).
- biomedical Scenes 4-5 review DONE e03b0e9 (nothing false; angiogram openings M-1, strip follows the exhibit R-3).
- Teacher text (Mongolian, scene by scene): owner wants only a PDF -> exported to ~/Desktop/Sudasny_dotor_VR_hicheel_bagshid.pdf
  (8 pages, checked). The Claude Doc was deleted at the owner's request (15:1x); the PDF is the only copy.
Then: one fix round by the owners; owner's headset feedback first when it arrives. Earlier done items: see git log.

## Uncommitted work expected

- Why uncommitted: qa-verifier (src/dev, tools, DEVICE_CHECKS), render (src/render, perf.sh) editing (checked 02:21) MASTER_PROMPT.md: only a trailing newline
  dropped by someone else, left alone. st1/st2.txt = scratch, not ours.
- Snapshots: refs/wip/20261205-022149 (QA recheck + round 3 mid-edit), refs/wip/20261204-172800, refs/wip/20261204-130216 (4-5 / fixes),  refs/wip/20261204-082302, refs/wip/20261204-003549, refs/wip/20261203-222127, refs/wip/20261203-195101.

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
