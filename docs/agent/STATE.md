# STATE (overwrite whole file; <=60 lines)

Updated: 2026-12-13 19:10 +0800 | HEAD at update: 0bee9fa (+ this commit) | Branch: dev

## Now
LIVE on GitHub Pages (PR #1-#4): https://shgge.github.io/vrt1/ (Scenes 0-1), ?preview=1 (Scenes 0-5, 0566917).
Route V (`?preview=1&u02=1`) with the hands beats (`&hands=1`, short `&route=hands`) is READY TO RELEASE (D-062).

MODEL ROUTING (D-061, binding): docs/agent/MODEL_ROUTING.md + CLAUDE.md. Main session on Opus, fast mode off; agents have
  a `model:`; Fable only by explicit override; at most 3 agents at once; hand-backs in .claude/state/handbacks/.
RELEASE TODAY (D-062): ALL GATES GREEN at 0bee9fa:
  - check.sh GREEN; route audits: hands=1 route=hands hs=world 36/36, hands=1 route=main hs=world 36/36, route=main 27/27.
  - perf.sh --prod --state shell: GREEN, student JS gzip 501,086 <= 505,000; headset path 2,303,769 <= 2,400,000.
  - bio release read docs/reviews/bio-2026-12-13-hands-phase2-release-read.md: H5 PASS, H6 PASS, H7 PASS WITH FIX (fixed 4682e24).
  - Branch release/2026-12-13 cut from dev (local). WAITING: the owner's push OK, then a PR to main the owner merges.
T-012 (D-060) done except the headset check: docs/agent/tasks/T-012-hands-phase2.md (all four steps ticked).
HEADSET TEST: DEV_PORT=8082 bash tools/dev.sh start (main tree). Links: `?preview=1&u02=1&hands=1&route=hands`, `...&hands=1`.

## Next (ordered)

1. Owner's push OK -> `git push -u origin release/2026-12-13`, open PR release/2026-12-13 -> main (owner merges).
2. After the deploy: open the live links on the headset (adult first, D-047): DC-092..DC-099.
3. Not proven by audit: the hand-played H6 wipe path (TIME.fbr.5 -> .6) needs a `handstub=1` run (qa hand-back).
4. Stopgap to replace: u02-lesson.js hides the section blood by name (Model_Cutaway_Flow) for the H7 embolus picture;
   xr should add world.cut.setFlowHidden(on). V4 W6-02 lacks NOTE.note.34 too (bio R-4 note).
5. Later: H3, H4, H9, H10, H11; narration; the teacher's read of SCRIPT 45-47 (rows still PROV).

## Uncommitted work expected

- None of ours. Not ours, leave alone: MASTER_PROMPT.md, st1.txt, st2.txt, src/lesson/emergency.js (final newline).
- No agent is running (agents-running marker removed).

## Open risks the owner accepts by releasing

- SCRIPT 45-47 rows are PROV (no biology teacher / physician read yet, D-025 item 6).
- No adult headset check of hands=1 (D-047); frame time on the Quest is not measured (perf counts bytes only).

## Waiting on user

- Push OK for release/2026-12-13; the headset try of `hands=1`; review of D-056..D-062; narration; the teacher's read.

## Do not

- Never commit on or push to main. No student-facing medical text or number without a FACTS row and bio review.
- Never copy, trace, embed or commit the teacher's pptx pictures (.claude/state/teacher-ppt/) or yt-ref stills.
- No CC BY-SA/NC/ND assets. Never `pkill -f cdp-shot.js`. Never delete headset reports in .claude/state/device-reports/.

## Environment notes

- Node: ~/.local/opt/node-v20.20.2-darwin-arm64 (source tools/env.sh). Dev server: bash tools/dev.sh start|status (8081).
- Byte gate = bash tools/perf.sh --prod (v/ route-V bundle); in a worktree set DEV_PORT so it has its own server and lock.
- Verify a file set alone: worktree of HEAD + the set + node_modules symlink, then bash tools/check.sh.
- Agents cannot be resumed across accounts or after a limit stop: brief a fresh one from the tree and the hand-back file.
