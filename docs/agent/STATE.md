# STATE (overwrite whole file; <=60 lines)

Updated: 2026-12-12 01:20 +0800 | HEAD at update: 6691533 (+ this commit) | Branch: dev

## Now
LIVE on GitHub Pages (PR #1-#4): https://shgge.github.io/vrt1/ (Scenes 0-1), ?preview=1 (Scenes 0-5, 0566917).
Route V (`?preview=1&u02=1`) is the lesson under work; nothing of it is released.

OWNER IS AWAY (left 2026-12-12 00:05): MacBook on BATTERY (38% at 2026-12-12 01:20 +0800). Instruction: keep working until the battery
  ends; where a question would be asked take the better option and go on (D-056). Keep-awake watchdog:
  scratchpad/keep-awake.sh (caffeinate; sleeps the Mac after 40 min without Claude activity; log beside it).
  Battery discipline: check.sh, selftests, single dev shots; no full-route audits unless needed; commit every green step.
ACTIVE: T-011 (D-055..D-057): docs/agent/tasks/T-011-hands-on-study.md. The owner found V4 "too boring, like a
  recording; children want to try things with their own hands". DIRECTION (D-057): concept 3 «Чиний гарт» of
  docs/lesson/V5-HANDS-ON-STUDY.md (beats H1..H11), built beat by beat behind `hands=1` (hands=0 = V4, the fallback).
  Bio's F-224..F-241 bind: no colour change, no clock score, group of 100, the hand only removes risk tokens.
T-010 (D-053/D-054) is BUILT as V4: lesson d4a10c9, ee13696; audits 26/26; route V gate 500,344 of 505,000 B gzip.
HEADSET TEST: port 8082, worktree scratchpad/headset-test @ 0e05ca0, LAN https://192.168.0.164:8082/?preview=1&u02=1&fps=1
  (DEV_PORT=8082 bash tools/dev.sh start|stop there; the LAN address changes; servers die if the Mac powers off).

## Next (ordered)

1. Commit each builder's set as it hands back (verify alone: worktree of HEAD + the set + node_modules symlink, check.sh).
2. xr milestone 1 (src/core/hands.js + ?dev=hands) -> commit -> send xr slice A (H1 the heart in your hands: D-058 (1),
   lesson study C.3, strings HAND.*), world wiring in u02-world.js; then lesson-designer scripts the beat.
3. Then slice B (H8 rescue by hand: src/sim/rescue-v5.js, art's wire handle and inflator, strings RESC.*), then C / H5.
4. Move 8082 to each green commit; Mongolian status to the owner in the chat with the link `?preview=1&u02=1&hands=1`.
5. At battery <= 12 %: stop launching, commit, rewrite STATE, final message. V4's QA findings M-1..M-4 are still open.

## Uncommitted work expected

- Studies DONE and committed: R14 ae1ebd5, lesson study 26c785a, bio a9c2abf (+ D-058), synthesis (this commit).
- HANDS LAYER COMMITTED 0e05ca0 (src/core/hands.js, ?dev=hands 34/34; glove kit in progress included). Free-play link for
  the headset: https://<LAN>:8082/?dev=hands . V4 regression at 0e05ca0 (hands=0, main): 27/27 PASS incl. no-grab.
- COMMITTED tonight: art kit + linked hand heart ad94abe; sim heart-squeeze 5578cde, rescue-v5 1288b12, twin-model 6691533.
- BUILD RUNNING (snapshot refs/wip/20261212-012020), one file set each:
  xr#1 -> SLICE A world side: src/scenes/u02-world.js, src/core/* (new hands-heart.js), src/dev/scene-hands.js,
    audit-run.js, UI_RULES J.23, DEVICE_CHECKS, evidence T-011/heart. Then it wires B and C into u02-world.js.
  lesson -> H1 script behind hands=1 + QA M-1 / m-1: plan-u02.js, u02-lesson.js, scene-play.js, NARRATION, SCENES.
  xr#2 -> SLICE B module: src/scenes/hands-rescue.js, src/dev/scene-hands-rescue.js, evidence T-011/rescue, UI_RULES J.24.
  xr#3 -> SLICE C module: src/scenes/twin-lab.js, src/dev/scene-twin-lab.js, evidence T-011/twin, UI_RULES J.25.
  sound -> src/audio/*, SOUND_LIST part U (SND-HAND-BEAT at the ear, squeeze / gauge layers).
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
