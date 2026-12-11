# STATE (overwrite whole file; <=60 lines)

Updated: 2026-12-12 03:07 +0800 | HEAD at update: b8f1b2b (+ this commit) | Branch: dev

## Now
LIVE on GitHub Pages (PR #1-#4): https://shgge.github.io/vrt1/ (Scenes 0-1), ?preview=1 (Scenes 0-5, 0566917).
Route V (`?preview=1&u02=1`) is the lesson under work; nothing of it is released.

OWNER IS AWAY (left 2026-12-12 00:05): MacBook on BATTERY (31% at 2026-12-12 03:07 +0800). Instruction: keep working until the battery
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

- COMMITTED tonight: studies (R14 ae1ebd5, lesson 26c785a, bio a9c2abf, synthesis df320a2); hands layer 0e05ca0; kit ad94abe;
  sim 5578cde, 1288b12, 6691533; SLICE A ef60844 + baf0a71 + ace9d21; modules B a87703d, C 42a502a; sound 18fc220.
  Links on 8082: lesson `?preview=1&u02=1&hands=1`; free play ?dev=hands, ?dev=hands&slice=heart, ?dev=hands-rescue, ?dev=twin-lab.
- BIO BUILD REVIEW b8f1b2b (docs/reviews/bio-2026-12-12-hands-slices-build.md): PASS-WITH-FIXES, 18 defects. FIX ROUND RUNNING
  (agents mid-edit; snapshot refs/wip/20261212-030727), one file set each:
  lesson -> H8-01, HT-01, `route=hands` + defects #2 (replay premise), #3, #6, #7, #8, #12, #14, #17: src/lesson/*,
    src/scenes/u02-lesson.js, src/dev/scene-play.js, docs/lesson/*.
  xr#1 -> #4 (unlinked hand heart: the body's heart shows nothing of the pinch), #5 (overlay legend), #9 (Calm is not a band
    leave), #15 (twin strip clock), UI_RULES J.26, device-check ids: src/core/*, src/scenes/u02-world.js, hands-rescue.js.
  art -> #10 (wire handle must not read as a syringe), #13, #16, #18: src/bio/hands-kit.js, scene-u02-art.js, ART_BIBLE.
  Done and committed: world wiring 4713569, fixed twin counts 1487830, twin lab follow-up 4b28fc7.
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
