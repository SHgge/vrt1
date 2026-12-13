# STATE (overwrite whole file; <=60 lines)

Updated: 2026-12-14 01:14 +0800 | HEAD at update: e103d94 (+ this commit) | Branch: dev

## Now
LIVE on GitHub Pages (PR #1-#6): https://shgge.github.io/vrt1/ (Scenes 0-1). Route V with hands, live since PR #5/#6:
  `?preview=1&u02=1&hands=1&route=hands` (short), `?preview=1&u02=1&hands=1` (full), `?preview=1&u02=1` (V4).
  PR #6 (hotfix e8e3caf): H1 pinch works, held tools stay, no stalls (V5_WAY). Deploy checked: links load headless.

MODEL ROUTING (D-061, binding): docs/agent/MODEL_ROUTING.md. Main on Opus; at most 3 agents; hand-backs in
  .claude/state/handbacks/. Owner's standing rule: take the better choice, record it, keep going (memory).

ACTIVE: T-013 (D-063, owner's first try): docs/agent/tasks/T-013-owner-try-1.md. Built and committed on dev, NOT released:
  - H2-01 scout ride (prediction card, still-moment pointing, option A = no white cell, "rare"), H4-01 release test,
    H7+ fibrin threads by hand (threads:true), H9-01 habit bench (replaces HT-01 with hands=1).
  - Commits: design b399b91, bio 63f9081, art fce99ad, sims 1a1c22f/299dd17/e607072/e5c73a8, modules 78e289f (H9)
    1701016 (H4) a4c4062 (H2) fa8efd7 (H7+), wiring ae8bf5e, lesson 7230df2, bio build read 040a671, bio fixes e103d94.
  - Gates at e103d94 (lesson agent, worktree): check GREEN; route=hands 36/36; route=main (V4) 27/27;
    perf --prod 502,239 <= 505,000 (2.7 kB headroom). hands=1 main: 2 rows failed at 7230df2 (audit scope, qa fixing).
  RUNNING when written: qa-verifier (audit-run.js, scene-play.js): rows u02-hands-ride/-release/-threads/-bench,
    the scope fix for u02-wall-closeup / u02-v4-world, a driver path that really plays H4 and H7+ threads.
    Hand-back .claude/state/handbacks/T-013-qa.md. WIP snapshot refs/wip/20261214-011404 (git stash show -p <ref>).

## Next (ordered)

1. If the qa agent is gone (session died): read T-013-qa.md if present; else restore its two files from
   refs/wip/20261214-011404 (git checkout <ref> -- src/dev/audit-run.js src/dev/scene-play.js), check, finish with a
   fresh sonnet qa agent from this brief. Verify alone in a worktree, commit.
2. Gates on HEAD: three route audits (hands=1 route=hands hs=world; hands=1 hs=world; route=main), perf --prod
   (worktree + own DEV_PORT). The H7+ thread path has NEVER played end to end: needs qa's driver path first.
3. Bio to confirm D-8 form (RIDE.cap.1 names as a comma list; e103d94 hand-back T-013-lesson-biofix.md).
4. Release branch release/2026-12-14 from dev; ask the owner's push OK (name the open risks below); owner merges.
5. Open: DC numbering (hands-ride header cites DC-104; queue has DC-102..107); V4 W5-01 shows NOTE.note.21 before
   its term page (bio: outside the gate); hands-hint.js duplicate way rings; render review of the extra ring draw.

## Uncommitted work expected

- src/dev/audit-run.js, src/dev/scene-play.js (qa, mid-edit). Not ours, leave alone: MASTER_PROMPT.md, st1.txt,
  st2.txt, src/lesson/emergency.js (final newline).

## Open risks the owner accepts by releasing

- SCRIPT 45-48 rows are PROV (no biology teacher / physician read yet, D-025 item 6).
- No adult headset check of hands=1 (D-047; DC-092..DC-107); frame time on the Quest not measured.

## Waiting on user

- Headset try of the hotfix (DC-100/101); push OK for the next release; review of D-056..D-063; narration.

## Do not

- Never commit on or push to main. No student-facing medical text or number without a FACTS row and bio review.
- Never copy, trace, embed or commit the teacher's pptx pictures (.claude/state/teacher-ppt/) or yt-ref stills.
- No CC BY-SA/NC/ND assets. Never `pkill -f cdp-shot.js`. Never delete headset reports in .claude/state/device-reports/.

## Environment notes

- Node: ~/.local/opt/node-v20.20.2-darwin-arm64 (source tools/env.sh). Dev server: bash tools/dev.sh start|status (8081).
- Byte gate = bash tools/perf.sh --prod (v/ route-V bundle); in a worktree set DEV_PORT so it has its own server and lock.
- Verify a file set alone: worktree of HEAD + the set + node_modules symlink, then bash tools/check.sh.
- No `gh` CLI: PRs via the GitHub API with the keychain credential (git credential fill; never print the token).
