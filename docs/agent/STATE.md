# STATE (overwrite whole file; <=60 lines)

Updated: 2026-12-14 14:46 +0800 | HEAD at update: 426f130 (+ this commit) | Branch: dev

## Now
LIVE on GitHub Pages (PR #1-#7): https://shgge.github.io/vrt1/ (Scenes 0-1). Route V with hands, live since PR #5/#6:
  `?preview=1&u02=1&hands=1&route=hands` (short), `?preview=1&u02=1&hands=1` (full), `?preview=1&u02=1` (V4).
MODEL ROUTING (D-061, binding): docs/agent/MODEL_ROUTING.md. Main on Opus; at most 3 agents; hand-backs in
  .claude/state/handbacks/. Owner's standing rule: take the better choice, record it, keep going (memory).

DONE (on dev, not released): T-014 (D-064) the teacher's five questions replace the W11 quiz (task file
  docs/agent/tasks/T-014-teacher-quiz.md; key 1 b, 2 c, 3 c, 4 d, 5 d). Gates were green at dac48be.
ACTIVE: T-015 embolus picture page hidden behind a dark slab (owner headset report): docs/agent/tasks/T-015-*.md.
  Cause: at L3 the section (U02_SectionScale, 1.3 m) stands nearer than the UI layer over the figure page; the closed
  glass darkens it. Fix 9f60cce: embolusRows hides the whole section under one cover. Shots looked at. DC-108 queued.
  Step 2 RUNNING: gates at 426f130 in worktrees scratchpad/wt-t15a (8173: route=hands) and wt-t15b (8174: route=main,
  hands=1, perf --prod); results scratchpad/t15-*.txt, t15-done.txt (script scratchpad/gates-t15.sh). If lost: re-run.
  release/2026-12-14-quiz (cut at dac48be, NOT pushed) is stale: delete it and cut release/2026-12-14b from dev.

## Next (ordered)

0. Gates green -> cut release/2026-12-14b (T-014 + T-015), ask the owner's push OK, open the PR, check the deploy.
1. The owner's headset report (DC-100..108): read .claude/state/device-reports/, fix what it finds.
2. Open, not blocking: pointer ~3 s / Skip chip ~11 s at H2/H4/H9 asks not proven headless; V4 W5-01 shows
   NOTE.note.21 before its term page; hands-hint.js duplicate way rings; render review of the extra ring draw;
   3-option quiz gap 0.6 deg (RU-11 asks 1.0); owner did not answer whether to hide route=hands from the teacher page.

## Uncommitted work expected

- None of ours. Not ours, leave alone: MASTER_PROMPT.md, st1.txt, st2.txt, src/lesson/emergency.js (final newline).

## Open risks (accepted with PR #7; the next release adds the quiz rows)

- SCRIPT 45-49 rows are PROV (no biology teacher / physician read yet, D-025 item 6); quiz Q5 b must be said aloud.
- No adult headset check of hands=1 (D-047; DC-092..DC-108); frame time on the Quest not measured.
- Dial turn, bench pull, thread drags and platelet placing by a real hand are unverified (driver finishes them).

## Waiting on user

- Push OK for the release; headset try (DC-100..108); review of D-056..D-064; narration.

## Do not

- Never commit on or push to main. No student-facing medical text or number without a FACTS row and bio review.
- Never copy, trace, embed or commit the teacher's pptx pictures (.claude/state/teacher-ppt/) or yt-ref stills.
- No CC BY-SA/NC/ND assets. Never `pkill -f cdp-shot.js`. Never delete headset reports in .claude/state/device-reports/.

## Environment notes

- Node: ~/.local/opt/node-v20.20.2-darwin-arm64 (source tools/env.sh). Dev server: bash tools/dev.sh start|status (8081).
- Byte gate = bash tools/perf.sh --prod (v/ route-V bundle, <= 505,000); in a worktree set DEV_PORT (own server, lock).
- Verify a file set alone: worktree of HEAD + the set + node_modules symlink, then bash tools/check.sh.
- audit.sh play timeout is AUDIT_TIMEOUT_MS (default 1500 s): route=hands with H4 + H7+ played takes ~15 min.
- No `gh` CLI: PRs via the GitHub API with the keychain credential (git credential fill; never print the token).
