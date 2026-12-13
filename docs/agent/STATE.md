# STATE (overwrite whole file; <=60 lines)

Updated: 2026-12-14 00:45 +0800 | HEAD at update: 040a671 | Branch: dev

## Now
LIVE on GitHub Pages (PR #1-#6): https://shgge.github.io/vrt1/ (Scenes 0-1); PR #5 merged 2026-12-13 (5a17ab3), deploy OK.
Route V LIVE: ?preview=1&u02=1&hands=1&route=hands (short), ?preview=1&u02=1&hands=1 (full), ?preview=1&u02=1 (V4).
  Live check: all three links load headless (canvas up, overlay gone, no page error); live v/ bundles = local prod bytes.

MODEL ROUTING (D-061, binding): docs/agent/MODEL_ROUTING.md + CLAUDE.md. Main session on Opus, fast mode off; agents have
  a `model:`; Fable only by explicit override; at most 3 agents at once; hand-backs in .claude/state/handbacks/.
RELEASE TODAY (D-062): ALL GATES GREEN at 0bee9fa:
  - check.sh GREEN; route audits: hands=1 route=hands hs=world 36/36, hands=1 route=main hs=world 36/36, route=main 27/27.
  - perf --prod GREEN (501,086); bio release read H5/H6 PASS, H7 PASS WITH FIX; pushed and merged by the owner (PR #5).
T-012 (D-060) done except the headset check. ACTIVE: T-013 (D-063, owner's first try): docs/agent/tasks/T-013-owner-try-1.md
  - H1 pinch failed, HT stall, blockage by hand needs more to do, habits fuller, the ride needs a purpose.
  DONE: design b399b91; bio + SCRIPT 48 63f9081; strings 8a59603; H1 pinch + H1/HT stall fix af6309d (DC-100/101);
  art hands-kit3 fce99ad; sims habit-model / platelet threads / ldl-release / ride-log 1a1c22f.
  H9 bench 78e289f (28/28); H4 release 1701016 (38/38).
  H5-H8 grip/stall fix 4babc93. HOTFIX branch release/2026-12-13-fix @ 4babc93 (local): gates GREEN there - perf --prod
  501,134; audits 36/36, 36/36, 27/27. PR #6 merged (e8e3caf), deploy OK, live links load.
  H2 ride a4c4062 (37/37); sims fixes 299dd17, panorama e607072 (ride = option A, no white cell); H7+ threads fa8efd7
  (54/54), e5c73a8. WIRING ae8bf5e (world 68/68), b25f40f. LESSON BEATS 7230df2 (route=hands 36/36 ~13:00; V4 27/27); perf --prod 502,151.
  BIO BUILD READ 040a671: all PASS WITH FIX (D-1..D-8; majors D-1 «бүлэн» note, D-2 H4 term page, D-3 NOTE.note.6 KF).
  RUNNING (marker set): qa rows + driver plays H4/H7+ (audit-run.js, scene-play.js) T-013-qa.md; lesson bio fixes
  (hands-beats, plan-u02, u02-lesson, u02-world, hands-world) T-013-lesson-biofix.md. Then gates, release, owner OK.
  NEXT: qa rows; gates; bio read in place (sim open points below); release after the owner's OK. Battery: caffeinate on.
  Sim open points for bio: caught red cells 3/5/8 as running totals; diabetes mark 'turned'; family token lines.
HEADSET TEST: DEV_PORT=8082 bash tools/dev.sh start (main tree), `?preview=1&u02=1&hands=1&route=hands`.

## Next (ordered)

1. T-013 (see Now). Headset (adult first, D-047): DC-092..DC-101.
2. Open from T-012: H6 wipe path needs a `handstub=1` run; world.cut.setFlowHidden(on) to replace the by-name hide;
   V4 W6-02 lacks NOTE.note.34. Later: H3, H10, H11; narration; the teacher's read of SCRIPT 45-48 (PROV).

## Uncommitted work expected

- Mid-edit: src/dev/audit-run.js (qa). Not ours, leave alone: MASTER_PROMPT.md, st1.txt, st2.txt, src/lesson/emergency.js (final newline).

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
