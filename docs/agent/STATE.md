# STATE (overwrite whole file; <=60 lines)

Updated: 2026-12-12 02:46 +0800 | HEAD at update: 9611869 (+ this commit) | Branch: dev

## Now
LIVE on GitHub Pages (PR #1-#4): https://shgge.github.io/vrt1/ (Scenes 0-1), ?preview=1 (Scenes 0-5, 0566917).
Route V (`?preview=1&u02=1`) is the lesson under work; nothing of it is released.

OWNER IS AWAY (left 2026-12-12 00:05): MacBook on BATTERY (32% at 2026-12-12 02:46 +0800). Instruction: keep working until the battery
  ends; take the better option where a question would be asked (D-056). Keep-awake: scratchpad/keep-awake.sh (sleeps the Mac after
  40 min without Claude activity). Battery discipline: check.sh, selftests, single shots; commit every green step.
ACTIVE: T-011 (D-055..D-057): docs/agent/tasks/T-011-hands-on-study.md. The owner found V4 "too boring, like a
  recording; children want to try things with their own hands". DIRECTION (D-057): concept 3 «Чиний гарт» of
  docs/lesson/V5-HANDS-ON-STUDY.md (beats H1..H11), built beat by beat behind `hands=1` (hands=0 = V4, the fallback).
  Bio binds (D-058): the heart is a copy, no colour change, no clock score, twins stand for 100, only healthy chips.
T-010 (D-053/D-054) is BUILT as V4 (d4a10c9, ee13696; gate 500,344 of 505,000 B gzip).
HEADSET TEST: port 8082, worktree scratchpad/headset-test @ 025f4f5, LAN https://192.168.0.164:8082/?preview=1&u02=1&fps=1
  (DEV_PORT=8082 bash tools/dev.sh start|stop there; the LAN address changes; servers die if the Mac powers off).

## Next (ordered)

1. Commit each builder's set as it hands back (verify alone: worktree of HEAD + the set + node_modules symlink, check.sh).
2. Route audits at baf0a71 passed (hands=1 28/28, hands=0 27/27); re-run both after B and C are wired.
3. xr#1 then wires slice B (hands-rescue.js) and slice C (twin-lab.js) into u02-world.js; lesson scripts them (RESC.*, TWIN.*).
4. Move 8082 to each green commit; Mongolian status to the owner in the chat with the link `?preview=1&u02=1&hands=1`.
5. At battery <= 12 %: stop launching, commit, rewrite STATE, final message.

## Uncommitted work expected

- Studies committed: R14 ae1ebd5, lesson 26c785a, bio a9c2abf, synthesis df320a2. Hands layer 0e05ca0 (?dev=hands 34/34).
- COMMITTED tonight: kit + hand heart ad94abe; sim 5578cde, 1288b12, 6691533; SLICE A world ef60844 + lesson H0/H1 baf0a71.
  Links (8082 @ baf0a71): lesson `?preview=1&u02=1&hands=1`; free play `?dev=hands` and `?dev=hands&slice=heart`.
- BUILD RUNNING (agents mid-edit, not committable yet; snapshot refs/wip/20261212-024637), one file set each:
  xr#1 -> wiring SLICE B (module a87703d, note scratchpad/slice-b-wiring.md) and SLICE C (module 42a502a, note in its file
    comment) into u02-world.js as world.hands.rescue / world.hands.twin; hints; hands.js lift() zone fix; audit rows.
  bio -> ruling R-1 DONE 16704bd (D-059: twin counts FIXED 11 / 9 / 7 / 5, only who is redrawn); now Part 2: the review of
    slices A / B / C in docs/reviews/bio-2026-12-12-hands-slices-build.md.
  sim -> twin-model.js counts (R-1), audits-v31.js. xr#3 -> twin-lab.js result event with chip sets; re-capture result frames.
  Free play (8082 must be moved to HEAD): ?dev=hands, ?dev=hands&slice=heart, ?dev=hands-rescue, ?dev=twin-lab.
  sound DONE 18fc220 (handsSound; calls sent to xr#1 and xr#2; lesson must drop sndMark() at artery-shut).
  lesson -> H8-01 (rescue), HT-01 (twins), `route=hands`: src/lesson/*, u02-lesson.js, scene-play.js, docs/lesson/*.
- V4 QA 773868c: M-1..M-4, m-1, m-5 FIXED and proven on the route (baf0a71, ace9d21); m-2, m-3, m-4, m-6 open.
- Not ours, leave alone: MASTER_PROMPT.md, st1.txt, st2.txt, src/lesson/emergency.js (final newline).

## Waiting on user

- Review of D-056's choices and the hands-on slices on the headset (an adult first). Narration recordings; the
  biology teacher's read (SCRIPT 45, 46); push OK for any release.

## Do not

- Never commit on or push to main. No student-facing medical text or number without a FACTS row and bio review.
- Never copy, trace, embed or commit the teacher's pptx pictures (.claude/state/teacher-ppt/) or scratchpad/yt-ref stills.
- No CC BY-SA/NC/ND assets. Never `pkill -f cdp-shot.js`. Never delete headset reports in .claude/state/device-reports/.

## Environment notes

- Node: ~/.local/opt/node-v20.20.2-darwin-arm64 (source tools/env.sh). Dev server: bash tools/dev.sh start|status (8081).
- Byte gate = bash tools/perf.sh --prod (reads the v/ route-V bundle). Strings: node tools/strings-from-script.mjs (main session only).
- Verify a file set alone: worktree of HEAD + the set + node_modules symlink, then bash tools/check.sh.
- Commit trailer: Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>.
