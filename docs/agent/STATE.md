# STATE (overwrite whole file; <=60 lines)

Updated: 2026-12-12 18:25 +0800 | HEAD at update: e2feab5 (+ this commit) | Branch: dev

## Now
LIVE on GitHub Pages (PR #1-#4): https://shgge.github.io/vrt1/ (Scenes 0-1), ?preview=1 (Scenes 0-5, 0566917).
Route V (`?preview=1&u02=1`) is the lesson under work; nothing of it is released.

ACTIVE: T-011 (D-055..D-059): docs/agent/tasks/T-011-hands-on-study.md, steps 1-3 DONE; step 4 waits on the owner's headset.
  The owner found V4 "too boring, like a recording; children want to try things with their own hands". Studies and the
  decision: docs/lesson/V5-STUDY-SYNTHESIS.md (V4: the hand acts 12 % of the time, 0 story decisions). DIRECTION (D-057):
  concept 3 «Чиний гарт» of docs/lesson/V5-HANDS-ON-STUDY.md, built beat by beat behind `hands=1` (hands=0 = V4, untouched).
BUILT behind `hands=1` (all committed, nothing felt on a headset yet):
  hands layer src/core/hands.js (gloves, take, pull, float / dock, squeeze, poke, haptics); H0-01 onboarding; H1-01 the
  heart in your hands (src/core/hands-heart.js); H8-01 you are the doctor (src/scenes/hands-rescue.js); HT-01 the twin
  experiment (src/scenes/twin-lab.js); lesson scripts src/lesson/hands-beats.js; sound src/audio/hands-sound.js; kit
  src/bio/hands-kit.js; sim src/sim/heart-squeeze.js, rescue-v5.js, twin-model.js; short route `route=hands` (6-7 min).
  Bio binds (D-058, D-059): the heart is a copy and the body's heart shows nothing; no colour change; saved 50/20/15/10 by
  when help was called; twins stand for 100 with FIXED counts 11/9/7/5; only healthy chips; no reward for disease steps.
VERIFIED on desktop (emulated XR): route audits at e2feab5: hands=1 route=hands 30/30, hands=1 route=main 30/30,
  hands=0 route=main 27/27; dev selftests heart 34/34, world 27/27, rescue 75/75, twin lab 45/45, layer 35/35.
HEADSET TEST: port 8082, worktree /private/tmp/claude-501/s/705057195461/scratchpad/headset-test @ e2feab5, LAN
  https://192.168.0.164:8082/ (DEV_PORT=8082 bash tools/dev.sh start|stop there; the address changes; dies at power-off).
  Links: `?preview=1&u02=1&hands=1&route=hands` (short), `?preview=1&u02=1&hands=1` (whole lesson with the hands beats),
  free play ?dev=hands, ?dev=hands&slice=heart, ?dev=hands-rescue, ?dev=twin-lab. BOTH controllers; an adult first.
MacBook on BATTERY (14% at 2026-12-12 18:25 +0800): work may stop without warning; everything is committed.

## Next (ordered)

1. Owner's headset verdict on `hands=1` (DC-092 layer, DC-093 heart, DC-095 rescue, DC-096 twins, DC-094 hints): feel of
   the take, reach from a chair, the haptic beat, the low tray, the gauge, the pull; then fix what the owner finds.
2. Bio reads the BUILT beats (teacher-guide MN drafts in 0.12, narration №130-138, the bed pictogram for "little movement",
   the strip «Зогссон» after a skipped twin result); lesson: SND-UI-DONE lands on the first frames of H0-01 on route hands.
3. Phases 2-4 of the lesson study (C.3): H5 be the white cell, H6 time wheel / measure / wipe, H3, H4, H7 platelets,
   H9 round 2, H10 the check by touching, H11 result card. Each replaces its V4 beat behind hands=1.
4. bash tools/perf.sh --prod (not run since the hands work; the `hands` chunk is off the default path); qa: one
   `hands=1 route=hands handstub=1` run for the untested branches of u02-hands-lesson; V4 QA minors m-2, m-3, m-4, m-6.
5. Narration: the owner records №1-138 (docs/lesson/NARRATION.md; sound integration not built). The biology teacher
   reads SCRIPT 45 and 46 (D-025 item 6: no release before). Release only through release/* with the owner's push OK.

## Uncommitted work expected

- None from agents; no agent and no background run is active. Latest snapshot refs/wip (see git for-each-ref refs/wip).
- Not ours, leave alone: MASTER_PROMPT.md, st1.txt, st2.txt, src/lesson/emergency.js (final newline).

## Waiting on user

- The headset try of `hands=1` and the review of D-056..D-059 (taken under the owner's delegation while away).
- Narration recordings; the biology teacher's read; push OK for any release; ECG colour; Inter-*.woff2 deletion.

## Do not

- Never commit on or push to main. No student-facing medical text or number without a FACTS row and bio review.
- Never copy, trace, embed or commit the teacher's pptx pictures (.claude/state/teacher-ppt/) or yt-ref stills.
- No CC BY-SA/NC/ND assets. Never `pkill -f cdp-shot.js`. Never delete headset reports in .claude/state/device-reports/.

## Environment notes

- Node: ~/.local/opt/node-v20.20.2-darwin-arm64 (source tools/env.sh). Dev server: bash tools/dev.sh start|status (8081).
- Byte gate = bash tools/perf.sh --prod (v/ route-V bundle). Strings: node tools/strings-from-script.mjs (main session only).
- Verify a file set alone: worktree of HEAD + the set + node_modules symlink, then bash tools/check.sh.
- Subagents cannot be resumed across accounts: brief fresh ones from the working tree. Commit trailer: Claude Fable 5.2.
