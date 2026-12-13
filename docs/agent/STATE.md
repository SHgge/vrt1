# STATE (overwrite whole file; <=60 lines)

Updated: 2026-12-13 17:21 +0800 | HEAD at update: 445307e (+ this commit) | Branch: dev

## Now
LIVE on GitHub Pages (PR #1-#4): https://shgge.github.io/vrt1/ (Scenes 0-1), ?preview=1 (Scenes 0-5, 0566917).
Route V (`?preview=1&u02=1`) is the lesson under work; nothing of it is released.

MODEL ROUTING (D-061, binding): docs/agent/MODEL_ROUTING.md + CLAUDE.md. Main session on Opus (`/model opus`), fast mode
  off; agents have a `model:` (opus builders and bio, sonnet qa and research); Fable only by explicit override; at most
  3 agents at once; narrow briefs; hand-backs in .claude/state/handbacks/ (local, git-ignored); a new session per phase.
RELEASE TODAY (D-062): scope freeze, gates (audits, perf --prod, bio read), release/2026-12-13, owner's push OK.
ACTIVE: T-012 (D-060): docs/agent/tasks/T-012-hands-phase2.md - hands beats H5 white cell, H6 time wheel / measure / wipe,
  H7 platelets, behind `hands=1` (hands=0 = V4, untouched). Direction D-057 «Чиний гарт»: docs/lesson/V5-HANDS-ON-STUDY.md.
BUILT and committed behind `hands=1` (T-011; nothing felt on a headset yet): hands layer src/core/hands.js; H0-01
  onboarding; H1-01 heart in your hands; H8-01 you are the doctor; HT-01 twin experiment; `route=hands`. Route audits at
  e2feab5: hands=1 route=hands 30/30, hands=1 main 30/30, hands=0 main 27/27. Bio binds: D-058, D-059.
HEADSET TEST: port 8082 serves the main working tree (the old headset-test worktree was deleted with the old scratchpad).
  Restart: DEV_PORT=8082 bash tools/dev.sh start (in the repo). The LAN address changes.
  `?preview=1&u02=1&hands=1`; free play ?dev=hands, ?dev=hands&slice=heart, ?dev=hands-rescue, ?dev=twin-lab.

## Next (ordered)

1. Collect the three running agents (below): read each hand-back file, verify the set alone, commit.
2. Then launch (opus): xr H7 src/scenes/hands-platelets.js + dev scene (brief: bio phase2 Part 3, sim platelet-crew.js,
   kit2 createPlateletChip, pattern hands-rescue.js / twin-lab.js aimed let-go, slice A copy for the callback).
3. Then ONE xr agent wires H5 / H6 / H7 into src/core/hands-world.js + src/scenes/u02-world.js (world.hands.white / .time /
   .platelets); ONE lesson-designer scripts the beats (SCRIPT 47 rows WCEL / TIME / PLAT are in the u02 pack); ONE sonnet
   qa-verifier adds audit rows and runs the three route audits. Bio (opus) reviews the built beats from the frames.
4. Owner's headset verdict on `hands=1` (DC-092..DC-096). perf.sh --prod has not run since the hands work.
5. Later: H3, H4, H9 (bio ruled them in phase2 Part 4), H10, H11; narration; the teacher's read of SCRIPT 45-47.

## Uncommitted work expected

- Committed today: sim 75812c3, H7 module 66c7afd (26/26), H6 module 5e30cd3 (32/32), H5 module 1050224 (27/27).
- Committed: world wiring 8ef516a (47/47), lesson beats + lazy strings pack 8b65d6e. No agent is running.
- AUDITS @ 8b65d6e: hands=0 main 27/27 PASS; hands=1 route=hands and main FAIL 4 rows each (text-fits H5/H6 captions,
  u02-body-clear H7 figure page behind section cells, u02-wall-closeup / u02-v4-world judge V4 in H5/H6 frames). perf --prod
  RED: gzip 506,007 > 505,000; shell state gave no [PERF] line. The old scratchpad (headset-test worktree) is GONE; 8082 now
  serves the main tree (node pid 17119).
- RUNNING (agents-running marker set): lesson -> text-fits + H7 figure page (hands-beats.js, u02-lesson.js, plan-u02.js);
  qa (sonnet) -> audit-run.js rows know H5-H7; render -> byte headroom >= 4 kB + perf shell state (webpack, tools, lazy boundaries).
  Hand-backs: .claude/state/handbacks/T-012-{lesson-fix,qa,render}.md
- NEXT for the release: three route audits on the merged tree; bio read of the new beats' lines in place (opus, short);
  release/2026-12-13 branch; ask the owner's push OK (teacher's read and headset check still open, D-062).
- Not ours, leave alone: MASTER_PROMPT.md, st1.txt, st2.txt, src/lesson/emergency.js (final newline).

## Waiting on user

- The headset try of `hands=1` (an adult first); review of D-056..D-061; narration; the teacher's read; push OK for a release.

## Do not

- Never commit on or push to main. No student-facing medical text or number without a FACTS row and bio review.
- Never copy, trace, embed or commit the teacher's pptx pictures (.claude/state/teacher-ppt/) or yt-ref stills.
- No CC BY-SA/NC/ND assets. Never `pkill -f cdp-shot.js`. Never delete headset reports in .claude/state/device-reports/.

## Environment notes

- Node: ~/.local/opt/node-v20.20.2-darwin-arm64 (source tools/env.sh). Dev server: bash tools/dev.sh start|status (8081).
- Byte gate = bash tools/perf.sh --prod (v/ route-V bundle). Strings: node tools/strings-from-script.mjs (main session only).
- Verify a file set alone: worktree of HEAD + the set + node_modules symlink, then bash tools/check.sh.
- Agents cannot be resumed across accounts or after a limit stop: brief a fresh one from the tree and the hand-back file.
