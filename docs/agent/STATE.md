# STATE (overwrite whole file; <=60 lines)

Updated: 2026-12-13 23:05 +0800 | HEAD at update: 1a1c22f | Branch: dev

## Now
LIVE on GitHub Pages (PR #1-#5): https://shgge.github.io/vrt1/ (Scenes 0-1); PR #5 merged 2026-12-13 (5a17ab3), deploy OK.
Route V LIVE: ?preview=1&u02=1&hands=1&route=hands (short), ?preview=1&u02=1&hands=1 (full), ?preview=1&u02=1 (V4).
  Live check: all three links load headless (canvas up, overlay gone, no page error); live v/ bundles = local prod bytes.

MODEL ROUTING (D-061, binding): docs/agent/MODEL_ROUTING.md + CLAUDE.md. Main session on Opus, fast mode off; agents have
  a `model:`; Fable only by explicit override; at most 3 agents at once; hand-backs in .claude/state/handbacks/.
RELEASE TODAY (D-062): ALL GATES GREEN at 0bee9fa:
  - check.sh GREEN; route audits: hands=1 route=hands hs=world 36/36, hands=1 route=main hs=world 36/36, route=main 27/27.
  - perf.sh --prod --state shell: GREEN, student JS gzip 501,086 <= 505,000; headset path 2,303,769 <= 2,400,000.
  - bio release read docs/reviews/bio-2026-12-13-hands-phase2-release-read.md: H5 PASS, H6 PASS, H7 PASS WITH FIX (fixed 4682e24).
  - release/2026-12-13 pushed and merged by the owner (PR #5).
T-012 (D-060) done except the headset check. ACTIVE: T-013 (D-063, owner's first try): docs/agent/tasks/T-013-owner-try-1.md
  - H1 pinch failed, HT stall, blockage by hand needs more to do, habits fuller, the ride needs a purpose.
  DONE: design b399b91; bio + SCRIPT 48 63f9081; strings 8a59603; H1 pinch + H1/HT stall fix af6309d (DC-100/101);
  art hands-kit3 fce99ad; sims habit-model / platelet threads / ldl-release / ride-log 1a1c22f.
  RUNNING (marker set): xr fix2 (same grip/stall fix in H5-H8 + W12 Finish: hands-white/time/platelets/rescue,
  hands-beats, u02-lesson); xr H9 bench (new src/scenes/hands-bench.js); xr H4 release (new src/scenes/hands-release.js).
  Hand-backs: .claude/state/handbacks/T-013-xr-{fix2,bench,release}.md.
  NEXT: commit fix2 -> offer the owner a hotfix release (pinch/stall); xr H7+ in hands-platelets.js; one xr wiring
  agent (world.hands.bench / .release, H7+ threads:true); ride H2 last; lesson scripts; qa rows; gates; bio read in place.
  Sim open points for bio: caught red cells 3/5/8 as running totals; diabetes mark 'turned'; family token lines.
HEADSET TEST: DEV_PORT=8082 bash tools/dev.sh start (main tree). Links: `?preview=1&u02=1&hands=1&route=hands`, `...&hands=1`.

## Next (ordered)

1. Headset: open the live links on the headset (adult first, D-047): DC-092..DC-099.
2. Not proven by audit: the hand-played H6 wipe path (TIME.fbr.5 -> .6) needs a `handstub=1` run (qa hand-back).
3. Stopgap to replace: u02-lesson.js hides the section blood by name (Model_Cutaway_Flow) for the H7 embolus picture;
   xr should add world.cut.setFlowHidden(on). V4 W6-02 lacks NOTE.note.34 too (bio R-4 note).
4. Later: H3, H4, H9, H10, H11; narration; the teacher's read of SCRIPT 45-47 (rows still PROV).

## Uncommitted work expected

- None of ours. Not ours, leave alone: MASTER_PROMPT.md, st1.txt, st2.txt, src/lesson/emergency.js (final newline).
- Three T-013 agents are running (see Now).

## Open risks the owner accepts by releasing

- SCRIPT 45-47 rows are PROV (no biology teacher / physician read yet, D-025 item 6).
- No adult headset check of hands=1 (D-047); frame time on the Quest is not measured (perf counts bytes only).

## Waiting on user

- The headset try of `hands=1`; review of D-056..D-062; narration; the teacher's read.

## Do not

- Never commit on or push to main. No student-facing medical text or number without a FACTS row and bio review.
- Never copy, trace, embed or commit the teacher's pptx pictures (.claude/state/teacher-ppt/) or yt-ref stills.
- No CC BY-SA/NC/ND assets. Never `pkill -f cdp-shot.js`. Never delete headset reports in .claude/state/device-reports/.

## Environment notes

- Node: ~/.local/opt/node-v20.20.2-darwin-arm64 (source tools/env.sh). Dev server: bash tools/dev.sh start|status (8081).
- Byte gate = bash tools/perf.sh --prod (v/ route-V bundle); in a worktree set DEV_PORT so it has its own server and lock.
- Verify a file set alone: worktree of HEAD + the set + node_modules symlink, then bash tools/check.sh.
- Agents cannot be resumed across accounts or after a limit stop: brief a fresh one from the tree and the hand-back file.
