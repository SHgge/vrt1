# STATE (overwrite whole file; <=60 lines)

Updated: 2026-12-14 13:20 +0800 | HEAD at update: a4e69f1 (+ this commit) | Branch: dev

## Now
LIVE on GitHub Pages (PR #1-#7): https://shgge.github.io/vrt1/ (Scenes 0-1). Route V with hands, live since PR #5/#6:
  `?preview=1&u02=1&hands=1&route=hands` (short), `?preview=1&u02=1&hands=1` (full), `?preview=1&u02=1` (V4).
MODEL ROUTING (D-061, binding): docs/agent/MODEL_ROUTING.md. Main on Opus; at most 3 agents; hand-backs in
  .claude/state/handbacks/. Owner's standing rule: take the better choice, record it, keep going (memory).

DONE: T-013 (D-063, owner's first try), released by PR #7 (merge f9f4fbc, deploy success, live links load):
  H2-01 scout ride, H4-01 release test, H7+ fibrin threads by hand, H9-01 habit bench (all behind hands=1).
  Gates at release: route=hands 42/42, hands=1 main 42/42, route=main 27/27, perf --prod 502,286 <= 505,000.
  audit.sh play timeout is AUDIT_TIMEOUT_MS (default 1500 s): route=hands with H4 + H7+ played takes ~15 min.
ACTIVE: T-014 (D-064) the teacher's five questions replace the W11 quiz: docs/agent/tasks/T-014-teacher-quiz.md.
  Built: 4-option page c6735e8; bio rows + key (1 b, 2 c, 3 c, 4 d, 5 d) 75d46b6; worksheet + teacher guide 01edd3f.
  Gates: route=main 27/27, hands=1 main 42/42, route=hands 42/42, perf --prod 502,339. release/2026-12-14-quiz cut,
  waiting for the owner's push OK.

## Next (ordered)

0. Push release/2026-12-14-quiz after the owner's OK, open the PR, check the deploy after the merge.
1. The owner's headset report (DC-100..107): read .claude/state/device-reports/, fix what it finds.
2. Open, not blocking: pointer ~3 s / Skip chip ~11 s at H2/H4/H9 asks not proven headless (u02-hands-way is
   report-only; device check or an hs=dawdle driver for H2/H4/H9); V4 W5-01 shows NOTE.note.21 before its term page
   (bio: outside the gate); hands-hint.js duplicate way rings; render review of the extra ring draw.

## Uncommitted work expected

- None of ours. Not ours, leave alone: MASTER_PROMPT.md, st1.txt, st2.txt, src/lesson/emergency.js (final newline).

## Open risks the owner accepted by releasing PR #7

- SCRIPT 45-48 rows are PROV (no biology teacher / physician read yet, D-025 item 6).
- No adult headset check of hands=1 (D-047; DC-092..DC-107); frame time on the Quest not measured.
- Dial turn, bench pull, thread drags and platelet placing by a real hand are unverified (driver finishes them).

## Waiting on user

- Headset try of the hotfix (DC-100/101) and new beats (DC-102, DC-104..107); review of D-056..D-063; narration.

## Do not

- Never commit on or push to main. No student-facing medical text or number without a FACTS row and bio review.
- Never copy, trace, embed or commit the teacher's pptx pictures (.claude/state/teacher-ppt/) or yt-ref stills.
- No CC BY-SA/NC/ND assets. Never `pkill -f cdp-shot.js`. Never delete headset reports in .claude/state/device-reports/.

## Environment notes

- Node: ~/.local/opt/node-v20.20.2-darwin-arm64 (source tools/env.sh). Dev server: bash tools/dev.sh start|status (8081).
- Byte gate = bash tools/perf.sh --prod (v/ route-V bundle, <= 505,000); in a worktree set DEV_PORT (own server, lock).
- Verify a file set alone: worktree of HEAD + the set + node_modules symlink, then bash tools/check.sh.
- No `gh` CLI: PRs via the GitHub API with the keychain credential (git credential fill; never print the token).
