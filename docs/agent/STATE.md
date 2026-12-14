# STATE (overwrite whole file; <=60 lines)

Updated: 2026-12-14 15:40 +0800 | HEAD at update: bc5f385 (+ this commit) | Branch: dev

## Now
LIVE on GitHub Pages (PR #1-#8): https://shgge.github.io/vrt1/ (Scenes 0-1). Route V with hands:
  `?preview=1&u02=1&hands=1&route=hands` (short), `?preview=1&u02=1&hands=1` (full), `?preview=1&u02=1` (V4).
MODEL ROUTING (D-061, binding): docs/agent/MODEL_ROUTING.md. Main on Opus; at most 3 agents; hand-backs in
  .claude/state/handbacks/. Owner's standing rule: take the better choice, record it, keep going (memory).

DONE and LIVE by PR #8 (merge 32d5e38): T-014 (D-064) the teacher's five quiz questions (key 1 b, 2 c, 3 c, 4 d, 5 d)
  and T-015 embolus page fix (9f60cce: at L3 embolusRows hides the whole section; the section darkened by the closed
  glass stood over the figure page). Gates at 426f130: route=hands 42/42, hands=1 main 42/42, route=main 27/27,
  perf --prod 502,376 <= 505,000. Live v/boot-u02.chunk.js 450,911 B = local prod build; 3 live links load, 0 errors.
  Deploy note: the push run failed twice on a GitHub artifact race (not found; then 2 artifacts after a re-run).
  Do NOT re-run failed jobs of deploy.yml: start a fresh run (workflow_dispatch on main) instead. That run succeeded.

ACTIVE: T-016 (D-065) one link for the class: the bare https://shgge.github.io/vrt1/ opens `?preview=1&u02=1&hands=1`
  (bc5f385; local prod serve checked: bare -> v/ bundle + hands=1, 0 errors). Gates RUNNING at bc5f385 in
  scratchpad/wt-t16a (8173, hands=1) and wt-t16b (8174, route=main); results scratchpad/t16-*.txt, t16-done.txt;
  perf --prod 502,349 green. Then release/2026-12-14c -> PR -> owner merge -> deploy check of the bare URL.

## Next (ordered)

1. The owner's headset report (DC-100..108; DC-108 = embolus page re-check): read .claude/state/device-reports/.
2. Open, not blocking: pointer ~3 s / Skip chip ~11 s at H2/H4/H9 asks not proven headless; V4 W5-01 shows
   NOTE.note.21 before its term page; hands-hint.js duplicate way rings; render review of the extra ring draw;
   3-option quiz gap 0.6 deg (RU-11 asks 1.0); owner did not answer whether to hide route=hands from the teacher page.

## Uncommitted work expected

- None of ours. Not ours, leave alone: MASTER_PROMPT.md, st1.txt, st2.txt, src/lesson/emergency.js (final newline).

## Open risks the owner accepted by merging PR #8

- SCRIPT 45-49 rows are PROV (no biology teacher / physician read yet, D-025 item 6); quiz Q5 b must be said aloud.
- No adult headset check of hands=1 (D-047; DC-092..DC-108); frame time on the Quest not measured.
- Dial turn, bench pull, thread drags and platelet placing by a real hand are unverified (driver finishes them).

## Waiting on user

- Headset try (DC-100..108); review of D-056..D-064; narration; biology teacher's read of the quiz rows.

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
- Live-link check: node tools/cdp-shot.js --chrome <Chrome> --profile <tmp> --url <live url> --png --log --plain-wait 8000.
