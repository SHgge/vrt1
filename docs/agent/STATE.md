# STATE (overwrite whole file; <=60 lines)

Updated: 2026-12-12 17:47 +0800 | HEAD at update: f6a68e9 (+ this commit) | Branch: dev

## Now
LIVE on GitHub Pages (PR #1-#4): https://shgge.github.io/vrt1/ (Scenes 0-1), ?preview=1 (Scenes 0-5, 0566917).
Route V (`?preview=1&u02=1`) is the lesson under work; nothing of it is released.

ACTIVE: T-011 (D-055..D-059): docs/agent/tasks/T-011-hands-on-study.md. The owner found V4 "too boring, like a
  recording; children want to try things with their own hands". DIRECTION (D-057): concept 3 «Чиний гарт» of
  docs/lesson/V5-HANDS-ON-STUDY.md, built beat by beat behind `hands=1` (hands=0 = V4, the fallback). Synthesis of the
  studies: docs/lesson/V5-STUDY-SYNTHESIS.md. Bio binds (D-058, D-059): the heart is a copy, no colour change, no clock
  score, twins stand for 100 with FIXED counts 11 / 9 / 7 / 5, only healthy chips.
SESSION HISTORY: the owner left 2026-12-12 00:05 (D-056: decide and go on); the usage limit stopped everything at about
  03:15; the Mac slept at 04:05. The owner resumed at 17:00 on ANOTHER ACCOUNT ("continue"): the old agents cannot be
  resumed (no transcripts), so fresh agents continue from the working tree. MacBook on BATTERY (20% at 2026-12-12 17:47 +0800).
HEADSET TEST: port 8082, worktree /private/tmp/claude-501/s/705057195461/scratchpad/headset-test @ 5367223, LAN
  https://192.168.0.164:8082/ (DEV_PORT=8082 bash tools/dev.sh start|stop there; the address changes). Links:
  lesson `?preview=1&u02=1&hands=1`; free play ?dev=hands, ?dev=hands&slice=heart, ?dev=hands-rescue, ?dev=twin-lab.

## Next (ordered)

1. Commit each agent's set as it hands back (verify alone: worktree of HEAD + the set + node_modules symlink, check.sh).
2. When lesson and xr are both in: full-route audits on 8082 (move it to HEAD first): hands=1 route=main, hands=1
   route=hands, hands=0 route=main; fix what fails; then bash tools/perf.sh --prod once.
3. Move 8082 to the green commit; Mongolian summary to the owner with the link `?preview=1&u02=1&hands=1&route=hands`.
4. Then (owner's call): bio reads the built lesson beats; phases 2-4 of the lesson study (white cell, time wheel,
   platelets, round 2, the check by touching); narration sheet V5; the teacher's read of SCRIPT 45 and 46.

## Uncommitted work expected

- COMMITTED so far (T-011): studies ae1ebd5, 26c785a, a9c2abf, df320a2; hands layer 0e05ca0; kit ad94abe; sim 5578cde,
  1288b12, 6691533, 1487830; slice A ef60844, baf0a71, ace9d21; slice B a87703d; slice C 42a502a, 4b28fc7; world wiring
  4713569; sound 18fc220; bio build review b8f1b2b (18 defects; ruling R-1 16704bd).
- FIX ROUND DONE and committed: lesson b7a75e5 (H8-01, HT-01, route=hands), art b7db466 (pin vise, unlinked heart), xr 5367223
  (bio #4, #5, #9, #15; selftests heart 34/34, world 27/27, rescue 75/75, twin 45/45). No agent is running.
- ROUTE AUDITS at 5367223 (8082): hands=0 main 27/27 PASS. hands=1 main 27/28 and hands=1 route=hands 25/28: the failing rows
  (u02-v4-lesson, u02-wall-closeup, u02-v4-world) expect V4 beats those routes do not contain; no stuck step, no error.
- RUNNING: qa-verifier -> src/dev/audit-run.js (rows judge the route as planned; new row u02-hands-lesson), scene-play.js,
  docs/reviews/qa-2026-12-12-hands-audits.md; it re-runs the three audits on 8081.
- Open after that: bio's read of the built lesson beats (teacher-guide MN drafts, chip narration №134-138, the bed pictogram,
  the skipped-result strip «Зогссон»); perf.sh --prod; the `hands-heart` true-size audit row (qa).
- V4 QA 773868c: majors fixed and proven; m-2, m-3, m-4, m-6 open. Not ours: MASTER_PROMPT.md, st1/st2.txt, emergency.js EOF.

## Waiting on user

- The headset try of `hands=1` (an adult first) and the review of D-056..D-059. Narration recordings; the biology
  teacher's read (SCRIPT 45, 46); push OK for any release.

## Do not

- Never commit on or push to main. No student-facing medical text or number without a FACTS row and bio review.
- Never copy, trace, embed or commit the teacher's pptx pictures (.claude/state/teacher-ppt/) or yt-ref stills.
- No CC BY-SA/NC/ND assets. Never `pkill -f cdp-shot.js`. Never delete headset reports in .claude/state/device-reports/.

## Environment notes

- Node: ~/.local/opt/node-v20.20.2-darwin-arm64 (source tools/env.sh). Dev server: bash tools/dev.sh start|status (8081).
- Byte gate = bash tools/perf.sh --prod (v/ route-V bundle; the `hands` chunk is off the default path). Strings:
  node tools/strings-from-script.mjs (main session only). Battery: check.sh, selftests, single shots; route audits by main.
- Commit trailer: Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>.
