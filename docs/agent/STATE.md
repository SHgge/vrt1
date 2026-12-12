# STATE (overwrite whole file; <=60 lines)

Updated: 2026-12-12 17:04 +0800 | HEAD at update: 2e34342 (+ this commit) | Branch: dev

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
  resumed (no transcripts), so fresh agents continue from the working tree. MacBook on BATTERY (28% at 2026-12-12 17:04 +0800).
HEADSET TEST: port 8082, worktree /private/tmp/claude-501/s/705057195461/scratchpad/headset-test @ 025f4f5, LAN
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
- FIX ROUND RUNNING, fresh agents continuing the cut-off ones' uncommitted edits (snapshot refs/wip/20261212-170443):
  lesson-designer -> H8-01 (rescue), HT-01 (twins), `route=hands`, bio #2, #3, #6, #7, #8, #12, #14, #17:
    src/lesson/*, src/scenes/u02-lesson.js, src/dev/scene-play.js, docs/lesson/*.
  xr-interaction-engineer -> bio #4 (unlinked hand heart; in the diff, unverified), #5 (legend; in the diff), #9, #15,
    UI_RULES J.26, device-check ids: src/core/*, src/scenes/u02-world.js, hands-rescue.js, twin-lab.js, scene-hands*.js,
    audit-run.js, UI_RULES, DEVICE_CHECKS.
  cell-lookdev-artist -> bio #10 (wire handle), #13, #16, #18: src/bio/hands-kit.js, src/dev/scene-u02-art.js, ART_BIBLE.
- V4 QA 773868c: M-1..M-4, m-1, m-5 fixed and proven on the route; m-2, m-3, m-4, m-6 open.
- Not ours, leave alone: MASTER_PROMPT.md, st1.txt, st2.txt, src/lesson/emergency.js (final newline).

## Waiting on user

- The headset try of `hands=1` (an adult first) and the review of D-056..D-059. Narration recordings; the biology
  teacher's read (SCRIPT 45, 46); push OK for any release.

## Do not

- Never commit on or push to main. No student-facing medical text or number without a FACTS row and bio review.
- Never copy, trace, embed or commit the teacher's pptx pictures (.claude/state/teacher-ppt/) or yt-ref stills.
- No CC BY-SA/NC/ND assets. Never `pkill -f cdp-shot.js`. Never delete headset reports in .claude/state/device-reports/.

## Environment notes

- Node: ~/.local/opt/node-v20.20.2-darwin-arm64 (source tools/env.sh). Dev server: bash tools/dev.sh start|status (8081).
- Byte gate = bash tools/perf.sh --prod (reads the v/ route-V bundle; the `hands` chunk is off the default path).
- Strings: node tools/strings-from-script.mjs (main session only). Scratchpad of this session:
  /private/tmp/claude-501/s/463191181114/scratchpad (the old one, 705057195461, holds headset-test and audit logs).
- Battery discipline: check.sh, selftests, single shots; full-route audits only by the main session.
- Commit trailer: Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>.
