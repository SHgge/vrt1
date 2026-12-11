# STATE (overwrite whole file; <=60 lines)

Updated: 2026-12-12 00:15 +0800 | HEAD at update: 773868c (+ this commit) | Branch: dev

## Now
LIVE on GitHub Pages (PR #1-#4): https://shgge.github.io/vrt1/ (Scenes 0-1), ?preview=1 (Scenes 0-5, 0566917).
Route V (`?preview=1&u02=1`) is the lesson under work; nothing of it is released.

OWNER IS AWAY (left 2026-12-12 00:05): MacBook on BATTERY (42% at 2026-12-12 00:15 +0800). Instruction: keep working until the battery
  ends; where a question would be asked take the better option and go on (D-056). Keep-awake watchdog:
  scratchpad/keep-awake.sh (caffeinate; sleeps the Mac after 40 min without Claude activity; log beside it).
  Battery discipline: check.sh, selftests, single dev shots; no full-route audits unless needed; commit every green step.
ACTIVE: T-011 (D-055, D-056): docs/agent/tasks/T-011-hands-on-study.md. The owner found V4 "too boring, like a
  recording; children want to try things with their own hands". Studies run AND a hands layer + three hands-on slices
  are being built behind `hands=1` (V4 with hands=0 unchanged = fallback): A heart in your hands, B rescue by hand,
  C twin experiment; then a short `route=hands`. Raw ideas: docs/lesson/V5-CANDIDATE-MECHANICS.md.
T-010 (D-053/D-054) is BUILT as V4: lesson d4a10c9, ee13696; audits 26/26; route V gate 500,344 of 505,000 B gzip.
HEADSET TEST: port 8082, worktree scratchpad/headset-test @ ee13696, LAN https://192.168.0.164:8082/?preview=1&u02=1&fps=1
  (DEV_PORT=8082 bash tools/dev.sh start|stop there; the LAN address changes; servers die if the Mac powers off).

## Next (ordered)

1. Commit each agent's set as it hands back (verify alone: worktree of HEAD + the set + node_modules symlink, check.sh).
2. After xr milestone 1 (hands.js API): send xr slice A (heart in hands, u02-world wiring); launch slice B
   (src/scenes/hands-rescue.js) and slice C (src/scenes/twin-lab.js) against the hands API + art kit + sim logic.
3. Bio lands SCRIPT section 46 (groups HAND / RESC / TWIN): add the groups to the u02 pack in
   tools/strings-from-script.mjs, regenerate, commit. Then lesson-designer: `route=hands` script.
4. Studies in: write docs/lesson/V5-STUDY-SYNTHESIS.md; Mongolian summary to the owner in the chat with the link
   `?preview=1&u02=1&hands=1&route=hands`; move 8082 to the newest green commit.
5. At battery <= 12 %: stop launching, commit, rewrite STATE, final message.

## Uncommitted work expected

- T-011 studies (docs): realism-researcher -> docs/research/R14-hands-on-engagement.md; lesson-designer ->
  docs/lesson/V5-HANDS-ON-STUDY.md; bio -> docs/reviews/bio-2026-12-12-hands-on-mechanics.md, FACTS, SCRIPT section 46.
- T-011 build: xr -> docs/reviews/xr-2026-12-12-hands-on-feasibility.md (short), src/core/hands.js, xr.js,
  interactions.js, haptics.js, src/dev/scene-hands.js, audit-run.js, UI_RULES J.23, DEVICE_CHECKS, evidence T-011/hands;
  art -> src/bio/hands-kit.js, heart-model.js, scene-u02-art.js, ART_BIBLE V.15, evidence T-011/art;
  sim -> src/sim/rescue-v5.js, src/sim/twin-model.js, audits-v31.js.
- V4 QA pass COMMITTED 773868c (verdict FAIL: M-1 quiz score double count on «Дахин» (lesson), M-2 habit card 4 cut off,
  M-3 settings button overflow, M-4 step plate over the embolus picture (xr); review docs/reviews/qa-2026-12-11-v4.md). Fix after the hands slices.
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
