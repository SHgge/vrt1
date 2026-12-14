# STATE (overwrite whole file; <=60 lines)

Updated: 2026-12-14 09:03 +0800 | HEAD at update: f61cf47 (+ this commit) | Branch: dev

## Now
LIVE on GitHub Pages (PR #1-#6): https://shgge.github.io/vrt1/ (Scenes 0-1). Route V with hands, live since PR #5/#6:
  `?preview=1&u02=1&hands=1&route=hands` (short), `?preview=1&u02=1&hands=1` (full), `?preview=1&u02=1` (V4).
MODEL ROUTING (D-061, binding): docs/agent/MODEL_ROUTING.md. Main on Opus; at most 3 agents; hand-backs in
  .claude/state/handbacks/. Owner's standing rule: take the better choice, record it, keep going (memory).

ACTIVE: T-013 (D-063, owner's first try): docs/agent/tasks/T-013-owner-try-1.md. All built and committed on dev, NOT
  released: H2-01 scout ride, H4-01 release test, H7+ fibrin threads by hand, H9-01 habit bench.
  - Since the last state: qa rows + driver 5f48bd8 (H4 guess and H7+ placing really played); D-3 fix 11f1756
    (PLAT.fbr.3 pins NOTE.note.6 with computed KF: lesson pins stand over the world's note list); hands-ride cites
    DC-102 4d9ef80; bio confirm D-3 PASS, D-8 lower-case fix f61cf47 (docs/reviews/bio-2026-12-14-owner-try-1-build-read.md).
  - audit.sh play timeout now AUDIT_TIMEOUT_MS (default 1500 s): route=hands with H4 + H7+ played takes ~15 min.
  - Gates: route=hands hs=world 42/42 at 11f1756 (threads row passes, H7+ played end to end for the first time).
  RUNNING when written (worktree scratchpad/wt-g2, DEV_PORT 8172, at f61cf47): hands=1 main audit, route=main (V4)
    audit, perf --prod. Outputs scratchpad/aud-hmain.txt, aud-v4.txt, perf.txt. If the session died: rerun them.

## Next (ordered)

1. Read the three gate results; fix anything red (route=main has flaked once at W6-02/W6-01: rerun before fixing).
2. Release branch release/2026-12-14 from dev; ask the owner's push OK (name the open risks below); owner merges;
   then check the deploy (three links load headless).
3. Open, not blocking: pointer ~3 s / Skip chip ~11 s at H2/H4/H9 asks not proven headless (u02-hands-way is
   report-only; device check or an hs=dawdle driver for H2/H4/H9); V4 W5-01 shows NOTE.note.21 before its term page
   (bio: outside the gate); hands-hint.js duplicate way rings; render review of the extra ring draw.

## Uncommitted work expected

- None of ours. Not ours, leave alone: MASTER_PROMPT.md, st1.txt, st2.txt, src/lesson/emergency.js (final newline).

## Open risks the owner accepts by releasing

- SCRIPT 45-48 rows are PROV (no biology teacher / physician read yet, D-025 item 6).
- No adult headset check of hands=1 (D-047; DC-092..DC-107); frame time on the Quest not measured.
- Dial turn, bench pull, thread drags and platelet placing by a real hand are unverified (driver finishes them).

## Waiting on user

- Headset try of the hotfix (DC-100/101) and new beats (DC-102, DC-104..107); push OK for the next release;
  review of D-056..D-063; narration.

## Do not

- Never commit on or push to main. No student-facing medical text or number without a FACTS row and bio review.
- Never copy, trace, embed or commit the teacher's pptx pictures (.claude/state/teacher-ppt/) or yt-ref stills.
- No CC BY-SA/NC/ND assets. Never `pkill -f cdp-shot.js`. Never delete headset reports in .claude/state/device-reports/.

## Environment notes

- Node: ~/.local/opt/node-v20.20.2-darwin-arm64 (source tools/env.sh). Dev server: bash tools/dev.sh start|status (8081).
- Byte gate = bash tools/perf.sh --prod (v/ route-V bundle, <= 505,000); in a worktree set DEV_PORT (own server, lock).
- Verify a file set alone: worktree of HEAD + the set + node_modules symlink, then bash tools/check.sh.
- No `gh` CLI: PRs via the GitHub API with the keychain credential (git credential fill; never print the token).
