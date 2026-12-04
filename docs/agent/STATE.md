# STATE (overwrite whole file; <=60 lines)

Updated: 2026-12-04 12:38 +0800 | HEAD at update: 94648d0 (+ this commit) | Branch: dev

## Now

Phase 2 slice LIVE on GitHub Pages: https://shgge.github.io/vrt1/ (owner merged PR #1 3b7bc7b; deploy run OK). Owner
presents it TODAY 2026-12-04 16:00; owner's headset test of the live demo pending. GATE 2 still owed.
Phase 3 STARTED in parallel before GATE 2 at the owner's request (D-013): docs/agent/tasks/T-006-phase3-scenes-2-5.md.
T-005 (slice) is in review: left = text-fits on 3 SCRIPT lines + S1-05.fbr.1 term mark (biomedical, running), device
checks. Closed: T-003, T-004.
Delegated/background - Wave 3A RUNNING (all Opus), one owner per directory; if one died, relaunch it with T-006 step 1 +
CONTINUE from disk:
- sim 3A DONE dff04f2 (?dev=sim3).
- bio Scenes 2-4 DONE 330b7f1 + 803b4ef (?dev=plaque-look). Wave 3A complete; all APIs in T-006-api-notes.md.
- render warm registry DONE 80f12e3 (52 programs with preview vs 40 limit: placeholders + bake clones to cut);
  visuals review DONE ace7a7c (PASS-WITH-FIXES; preview blockers B-1 + B-2 + M-1 FIXED 34bbe53; sim reads TEAR_PATCH /
  depositHeight DONE 7c5c630; B-3 flow hidden in the roll + P-0 notes -> 3B lesson-designer; then sim must read bio TEAR_PATCH).
- core 3A DONE 52247c9 (?dev=controls3).
- 3B Scenes 2-3 PREVIEW DONE ea6de01 (dev=play main ok:true, preview ok:true, PERF GREEN). Owner said yes (11:4x):
  dev + release/2026-12-04-preview pushed; owner merged PR #2 (bda9048); deploy OK; live: main page fetches no preview
  chunk, ?preview=1 fetches boot-preview (headless check, no errors). Headset test by the owner pending.
  Preview open items: Scene 3 caption covers the clot (UI-17 caption place), 52 programs vs 40 (sim placeholders),
  calm pause 1 not a calm mode, P-4 tap button, nextLive / replay restart, S5-01.fbw.1 text-fits.
- sound DONE aeadf82 (Scenes 2-5 cues; API in docs/agent/tasks/T-006-api-notes.md).
- lesson-designer 3A DONE 43185f5 (strings, 118 pages, skeletons, preview flag); hooks per scene in T-006-api-notes.md.
- biomedical DONE 1781cad (slice blockers closed, text-fits lines shortened, Phase 3 preflight review).
PRIORITY (owner asked for more at 16:00): Scenes 2-3 first in every owner (sent 09:4x); a rough PREVIEW behind
`?preview=1` may be offered at 14:00 if stable; the main route stays the published demo. Told the owner: 2-3 preview
about 50-60 %, 4-5 about 20 %, full quality not today.
Owner said "continue" (after the preview went live): NO new release before the 16:00 presentation unless the owner
asks. RUNNING now (all Opus), one owner per directory; if one died, relaunch it with the same brief + CONTINUE:
- lesson-designer: Scenes 4-5 into the preview + preview open items + SCENES S2-04 wording (src/scenes, src/ui,
  src/lesson, src/index.js, scene-play.js, docs/lesson/SCENES.md).
- xr-interaction-engineer: Scene 3 caption place ruling (UI-17) + P-4 tap button place (src/core, UI_RULES).
- hemodynamics-sim-engineer: swap sim placeholders for bio meshes inside src/sim (programs 52 -> <= 40).
- cell-lookdev-artist: programs (S1-07 bake clones, variant merge), angiogram forks M-2, minors (src/bio, ART_BIBLE).
- biomedical: 4 overflow lines + science review of the preview captures -> docs/reviews/bio-2026-12-04-T-006-preview.md.

## Uncommitted work expected

- Why uncommitted: the five running agents are mid-edit; each set committed after its hand-back + a worktree build.
- Snapshots: refs/wip/20261204-095435 (3A), refs/wip/20261204-082302, refs/wip/20261204-003549, refs/wip/20261203-222127, refs/wip/20261203-195101.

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
