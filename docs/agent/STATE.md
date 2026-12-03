# STATE (overwrite whole file; <=60 lines)

Updated: 2026-12-03 17:17 +0800 | HEAD at update: dc0e3a4 (+ this commit) | Branch: dev

## Now

Phase: 1 (research and content lock) - APPROVED by the owner (D-006). Waves A, B, C and the follow-up round DONE; the
final consistency pass is running, then the GATE 1 summary and STOP.
Active tasks (docs/agent/tasks/): T-003-device-readout-tools.md (status review; DC-020 DONE: all stages valid, A7 holds,
full shell holds, compile source = fallback controller model; PERF_BUDGET G.0b committed),
T-004-phase1-content-lock-wave-b.md (step 10: consistency pass, GATE 1 summary, STOP).
Committed in the follow-up round: SOUND_LIST e99b692; SCENES c67724c / f14f354 / cea69ba; UI_RULES bda2cc1 / 0555cf5;
S1 869c723 / cff7ea0; ART_BIBLE 7f902e3 / 2e81660; PERF_BUDGET 7f902e3 / d433f55; SCRIPT / GLOSSARY / FACTS ac9b847
(449 strings; Scene 3 S1 items signed, F-154); D-011 + DEVICE_CHECKS index + AGENTS.md + BACKLOG 1b658cf; DC-020 2516baa.
Delegated/background (all Opus; Fable out of quota until 2026-12-09): ONE agent running.
- qa-verifier: final consistency pass -> docs/reviews/qa-2026-12-03-consistency.md; also edits src/dev/audit.js (UI-37
  closed list), tools/device-report.sh (drop reduced-shell branch), .claude/state/qa-T-004/*. If it died mid-way:
  relaunch qa-verifier (opus) with T-004 step 10 and tell it to CONTINUE its review file.
All document owners are DONE and committed (last: dc0e3a4). DC-020 DONE: P100 is the default tier (D-011 update).

## Uncommitted work expected

- Only the qa-verifier's files above (commit source only after a green tools/check.sh). Never git add -A.
- Local dev is ahead of origin/dev (not pushed: every push needs the owner's OK).

## Next (ordered)

1. Consistency pass back: commit; route its findings to the owners (small, mechanical) or fix in one more round.
2. GATE 1 summary (facts, script, art direction, budget; R5 "What we may say to a jury"; D-009 / D-010 / D-011 defaults;
   owner decisions: biology teacher + physician readers, MASTER_PROMPT Phase 2 wording, jury slot length); STOP.

## Waiting on user

- Nothing blocks the work. D-008: do NOT ask the owner non-blocking questions - take the default, record it, continue.
  Ask only for: git push, main, discarding work, the gates.
- Optional: Pages source + main protection (DELIVERY.md 5-6b); DC-015 / DC-017.

## Do not

- Never commit on or push to main; no push at all without the owner's OK (D-001). No local main exists - do not create it.
  Nothing in src/ beyond the shell and dev-only tools before GATE 1 (D-004). No student-facing medical text or number
  without a FACTS row and biomedical-content-expert review. Never call a headset-only fact verified.

## Environment notes

- Node: ~/.local/opt/node-v20.20.2-darwin-arm64 (not on PATH; tools/*.sh source tools/env.sh). Dev server: bash tools/dev.sh
  start -> https://localhost:8081, headset https://192.168.2.15:8081/ (en0). Live reload is off: reload by hand.
- origin = https://github.com/SHgge/vrt1.git (public). No gh CLI; push works (osxkeychain). .shots/ is scratch; cited
  evidence is published to docs/research/evidence/<T-id>/. Custom subagents: .claude/agents/ (loaded at session start).
- Headset reports: .claude/state/device-reports/ (never delete headset files); copies in device-reports-headset/ (67).
