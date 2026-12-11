# STATE (overwrite whole file; <=60 lines)

Updated: 2026-12-12 01:25 +0800 | HEAD at update: baf0a71 (+ this commit) | Branch: dev

## Now
LIVE on GitHub Pages (PR #1-#4): https://shgge.github.io/vrt1/ (Scenes 0-1), ?preview=1 (Scenes 0-5, 0566917).
Route V (`?preview=1&u02=1`) is the lesson under work; nothing of it is released.

OWNER IS AWAY (left 2026-12-12 00:05): MacBook on BATTERY (38% at 2026-12-12 01:25 +0800). Instruction: keep working until the battery
  ends; where a question would be asked take the better option and go on (D-056). Keep-awake watchdog:
  scratchpad/keep-awake.sh (caffeinate; sleeps the Mac after 40 min without Claude activity; log beside it).
  Battery discipline: check.sh, selftests, single dev shots; no full-route audits unless needed; commit every green step.
ACTIVE: T-011 (D-055..D-057): docs/agent/tasks/T-011-hands-on-study.md. The owner found V4 "too boring, like a
  recording; children want to try things with their own hands". DIRECTION (D-057): concept 3 «Чиний гарт» of
  docs/lesson/V5-HANDS-ON-STUDY.md (beats H1..H11), built beat by beat behind `hands=1` (hands=0 = V4, the fallback).
  Bio's F-224..F-241 bind: no colour change, no clock score, group of 100, the hand only removes risk tokens.
T-010 (D-053/D-054) is BUILT as V4: lesson d4a10c9, ee13696; audits 26/26; route V gate 500,344 of 505,000 B gzip.
HEADSET TEST: port 8082, worktree scratchpad/headset-test @ baf0a71, LAN https://192.168.0.164:8082/?preview=1&u02=1&fps=1
  (DEV_PORT=8082 bash tools/dev.sh start|stop there; the LAN address changes; servers die if the Mac powers off).

## Next (ordered)

1. Commit each builder's set as it hands back (verify alone: worktree of HEAD + the set + node_modules symlink, check.sh).
2. When xr#1 (slice A world) and lesson (H1 script) are both in: one hands=1 run + one hands=0 regression, then commit.
3. xr#1 then wires slice B (hands-rescue.js) and slice C (twin-lab.js) into u02-world.js; lesson scripts them (RESC.*, TWIN.*).
4. Move 8082 to each green commit; Mongolian status to the owner in the chat with the link `?preview=1&u02=1&hands=1`.
5. At battery <= 12 %: stop launching, commit, rewrite STATE, final message.

## Uncommitted work expected

- Studies committed: R14 ae1ebd5, lesson 26c785a, bio a9c2abf, synthesis df320a2.
- HANDS LAYER 0e05ca0 (src/core/hands.js; ?dev=hands 34/34; V4 regression hands=0 27/27). Free play: https://<LAN>:8082/?dev=hands
- COMMITTED tonight: kit + hand heart ad94abe; sim 5578cde, 1288b12, 6691533; SLICE A world ef60844 + lesson H0/H1 baf0a71.
  Links (8082 @ baf0a71): lesson `?preview=1&u02=1&hands=1`; free play `?dev=hands` and `?dev=hands&slice=heart`.
  Route audits running on 8082: hands=1 then hands=0 (main) -> scratchpad/audit-hands1-main.txt, audit-hands0-main.txt.
- BUILD RUNNING (snapshot refs/wip/20261212-012503), one file set each:
  xr#1 -> motion-fell at the midpoint, world.hands.hint, V4 QA M-2 / M-3 / M-4 / m-5 (src/core, src/ui, u02-world.js,
    stage.js); then it wires slices B and C into u02-world.js.
  xr#2 -> SLICE B module: src/scenes/hands-rescue.js, src/dev/scene-hands-rescue.js, evidence T-011/rescue, UI_RULES J.25.
  xr#3 -> SLICE C module: src/scenes/twin-lab.js, src/dev/scene-twin-lab.js, evidence T-011/twin, UI_RULES J.26.
  sound -> src/audio/*, SOUND_LIST part U (SND-HAND-BEAT at the ear, squeeze / gauge layers).
  Then lesson: H8 (rescue) and the twin beat scripts + a short `route=hands`.
- V4 QA 773868c FAIL: M-1 quiz double count (lesson, in work), M-2 habit card 4 cut off, M-3 settings button, M-4 step plate (xr).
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
