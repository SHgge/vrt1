# STATE (overwrite whole file; <=60 lines)

Updated: 2026-12-04 14:38 +0800 | HEAD at update: (merge of origin/main PR #3) | Branch: dev

## Now

LIVE on GitHub Pages (owner merged PR #1, #2, #3): https://shgge.github.io/vrt1/ = Scenes 0-1;
https://shgge.github.io/vrt1/?preview=1 = Scenes 0-5 preview (29a28e1). Owner presents TODAY 2026-12-04 16:00; owner's
headset test pending; GATE 2 owed. Phase 3 in parallel (D-013): docs/agent/tasks/T-006-phase3-scenes-2-5.md;
Wave 3A DONE (all APIs: docs/agent/tasks/T-006-api-notes.md); 3B Scenes 2-3 preview DONE. Reviews: bio visuals ace7a7c
(blockers fixed 34bbe53 / 7c5c630). T-005 in review (device checks). Closed: T-003, T-004.
Preview open items: Scene 3 caption covers the clot (UI-17), 52 programs vs 40, calm pause 1 not a calm mode, P-4 tap
button, nextLive / replay restart, S5-01.fbw.1 text-fits.
Owner said "continue" (after the preview went live): NO new release before the 16:00 presentation unless the owner
asks. RUNNING now (all Opus), one owner per directory; if one died, relaunch it with the same brief + CONTINUE:
- Scenes 0-5 PREVIEW DONE 29a28e1: main dev=play ok:true; preview 0-5 dev=play ok:true (352 s, re-run on the commit);
  audit.sh dev=play 17/17; PERF GREEN. Owner said release (14:3x): dev + release/2026-12-04-full-preview
  pushed (dev joined main's PR #2 merge first, src unchanged); owner merged PR #3 (903831f); deploy OK;
  live: main fetches no preview chunk; ?preview=1 = Scenes 0-5. Owner's headset test pending (presentation 16:00). Open: S4-04 full page hides
  the model, Scene 4 one exhibit at a time (owner / art decision), 46 programs vs 40, st1.txt / st2.txt agent scratch
  in the repo root (not committed).
- core J.12 DONE 30dbf11 (slope-stage caption, tap tab zone ST); edits owed by art / scenes in T-006-api-notes.md.
- sim placeholder swap DONE 5fd65ae (programs 52 -> 47; world2 edits routed to the lesson-designer).
- bio pass DONE becf809 (programs now 46 with Scenes 0-5 preview vs 40; ~19 left are stock cockpit / UI / core
  materials - for render + core / ui owners; angiogram forks fixed; tear at a 3.8).
- biomedical preview review DONE e66fc38 (nothing false; M-1 grey haze S2-07..09 -> artist, M-2 local clot vs
  «Люмен бөглөрлөө» -> lesson-designer; presenter sentences given to the owner). Overflow lines shortened.

## Uncommitted work expected

- Why uncommitted: the five running agents are mid-edit; each set committed after its hand-back + a worktree build.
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
