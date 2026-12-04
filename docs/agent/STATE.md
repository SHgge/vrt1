# STATE (overwrite whole file; <=60 lines)

Updated: 2026-12-04 16:54 +0800 | HEAD at update: ca23323 (+ this commit) | Branch: dev

## Now

LIVE on GitHub Pages (owner merged PR #1, #2, #3): https://shgge.github.io/vrt1/ = Scenes 0-1;
https://shgge.github.io/vrt1/?preview=1 = Scenes 0-5 preview (29a28e1). Owner presents TODAY 2026-12-04 16:00; owner's
headset test pending; GATE 2 owed. Phase 3 in parallel (D-013): docs/agent/tasks/T-006-phase3-scenes-2-5.md;
Wave 3A DONE (all APIs: docs/agent/tasks/T-006-api-notes.md); 3B Scenes 2-3 preview DONE. Reviews: bio visuals ace7a7c
(blockers fixed 34bbe53 / 7c5c630). T-005 in review (device checks). Closed: T-003, T-004.
Preview open items: Scene 3 caption covers the clot (UI-17), 52 programs vs 40, calm pause 1 not a calm mode, P-4 tap
button, nextLive / replay restart, S5-01.fbw.1 text-fits.
QA review DONE 5ace60f: FAIL, 8 major / 21 minor (docs/reviews/qa-2026-12-04-T-006-preview.md). D-014 defaults (M-3, M-6).
RUNNING fix round 1 (all Opus; if one died, relaunch with the brief in T-006 step 3 + CONTINUE):
- lesson-designer: M-1, M-3, M-5, M-7, M-8 (world2), m-15, m-18, SCENES B.4 re-time -> evidence/T-006/fix1/.
- sim DONE f97c4c4 (M-2, M-8 sim side, m-9 via core re-export); m-10 followers + calm freeze routed to lesson-designer.
  Owed: bio + render review of the new squeeze-in, DC-T6-01 re-run.
- cell-lookdev-artist M-4 net copy DONE 687a35f (createScanPlateNet); wiring + m-4 fog sent to the lesson-designer.
  Owed for the net: biomedical review, render cost check, device legibility check.
- biomedical Scenes 4-5 review DONE e03b0e9 (nothing false; angiogram openings M-1, strip follows the exhibit R-3).
- Teacher text (Mongolian, scene by scene): owner wants only a PDF -> exported to ~/Desktop/Sudasny_dotor_VR_hicheel_bagshid.pdf
  (8 pages, checked). The Claude Doc was deleted at the owner's request (15:1x); the PDF is the only copy.
Then: one fix round by the owners; owner's headset feedback first when it arrives. Earlier done items: see git log.

## Uncommitted work expected

- Why uncommitted: fix-round-1 agents are still editing src/scenes, src/sim, src/bio and writing evidence/T-006/fix1 (checked 16:54; lesson-designer editing scene2/world2 for m-10 and the new sim API); commit after each hand-back. st1/st2.txt = scratch, not ours to commit.
- Snapshots: refs/wip/20261204-163640 (fix round 1 mid-edit), refs/wip/20261204-130216 (4-5 / fixes),  refs/wip/20261204-082302, refs/wip/20261204-003549, refs/wip/20261203-222127, refs/wip/20261203-195101.

## Next (ordered)

1. Each 3A hand-back: verify, commit, route APIs to the lesson-designer.
2. If the owner reports a demo problem: fix on dev, cut release/2026-12-04-demo-fix, owner merges (before 16:00).
3. Wave 3B integration, 3C reviews, device checks, release for GATE 3.

## Waiting on user

- Headset test of https://shgge.github.io/vrt1/ before 16:00 (steps given in chat). DC-021 / DC-022 still open.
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
