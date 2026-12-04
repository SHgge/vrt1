# STATE (overwrite whole file; <=60 lines)

Updated: 2026-12-04 15:07 +0800 | HEAD at update: 19d308e (+ this commit) | Branch: dev

## Now

LIVE on GitHub Pages (owner merged PR #1, #2, #3): https://shgge.github.io/vrt1/ = Scenes 0-1;
https://shgge.github.io/vrt1/?preview=1 = Scenes 0-5 preview (29a28e1). Owner presents TODAY 2026-12-04 16:00; owner's
headset test pending; GATE 2 owed. Phase 3 in parallel (D-013): docs/agent/tasks/T-006-phase3-scenes-2-5.md;
Wave 3A DONE (all APIs: docs/agent/tasks/T-006-api-notes.md); 3B Scenes 2-3 preview DONE. Reviews: bio visuals ace7a7c
(blockers fixed 34bbe53 / 7c5c630). T-005 in review (device checks). Closed: T-003, T-004.
Preview open items: Scene 3 caption covers the clot (UI-17), 52 programs vs 40, calm pause 1 not a calm mode, P-4 tap
button, nextLive / replay restart, S5-01.fbw.1 text-fits.
RUNNING (Wave 3C, all Opus; if one died, relaunch with the same brief + CONTINUE):
- qa-verifier: capture set of Scenes 2-5 (evidence/T-006/pages), audits on every preview route, perf per Scene 2-4
  state, code review -> docs/reviews/qa-2026-12-04-T-006-preview.md.
- biomedical Scenes 4-5 review DONE e03b0e9 (nothing false; angiogram openings M-1, strip follows the exhibit R-3).
- Teacher text (Mongolian, scene by scene): owner wants only a PDF -> exported to ~/Desktop/Sudasny_dotor_VR_hicheel_bagshid.pdf
  (8 pages, checked). Owner asked to delete the Claude Doc B1sN7YZJnkXu6CshsWJz5b: the Docs connector refused (owner
  deletes it under Artifacts, or asks again and we use delete_artifact). Not deleted yet.
Then: one fix round by the owners; owner's headset feedback first when it arrives. Earlier done items: see git log.

## Uncommitted work expected

- Why uncommitted: qa-verifier (still running at 15:07) is writing its capture set (evidence/T-006/pages) and the
  src/dev audit files (audit-run.js, audit.js, page-capture.js); commit them after its hand-back. st1/st2.txt = agent scratch.
- Snapshots: refs/wip/20261204-130216 (4-5 / fixes),  refs/wip/20261204-082302, refs/wip/20261204-003549, refs/wip/20261203-222127, refs/wip/20261203-195101.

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
