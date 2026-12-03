# STATE (overwrite whole file; <=60 lines)

Updated: 2026-12-03 17:34 +0800 | HEAD at update: 99d0704 (+ this commit) | Branch: dev

## Now

Phase: 1 (research and content lock) - DONE. **GATE 1 is presented to the owner; work STOPS until the owner answers.**
Summary for the owner: docs/agent/GATE1.md (English) - presented in Mongolian in the conversation on 2026-12-03 17:34 +0800.
Task files: T-003-device-readout-tools.md (review; DC-014/016/018/019/020 done), T-004-phase1-content-lock-wave-b.md
(review: steps 1-10 done). Last reviews: docs/reviews/qa-2026-12-03-SCRIPT-recheck.md, qa-2026-12-03-consistency.md
(all findings fixed). tools/check.sh GREEN; audit.sh xr=1 7 of 7 (52af61e).
Key settled values: P100 default tier (measured, DC-020), N about 310 / 520; eye 1.20 m above the wall; 15.2 px per
degree; main route 25:20 of 28:00, short 10:05, jury 6:00 (demo5 5:00); 449 student strings (90 PROVISIONAL).
Delegated/background: none running.

## Uncommitted work expected

- None. Local dev is about 150 commits ahead of origin/dev (not pushed: every push needs the owner's OK).

## Next (ordered)

1. Wait for the owner's GATE 1 answer (approve facts, script, art direction, budget; defaults D-009 / D-010 / D-011;
   FACTS over MASTER_PROMPT Phase 2 wording; teacher + physician readers; jury slot length; push of dev).
2. If changes are asked: route each to its owner agent (model opus; Fable out of quota until 2026-12-09), re-run QA.
3. After approval: record it as a decision (D-012), mark Phase 1 approved in PLAN.md, open Phase 2 (Scene 0 + Scene 1
   vertical slice) with a task file; first jobs: bundled font (H-02), session warm-up incl. fallback controller models
   (PERF_BUDGET E.3), the text ladder dev scene for DC-UI-01, the flow-comfort dev scene for DC-R4-01.

## Waiting on user

- GATE 1 (blocking). Optional: push of dev; Pages source + main protection (DELIVERY.md 5-6b); DC-015 / DC-017.
- D-008: apart from the gates, push, main and discarding work, take defaults without asking.

## Do not

- Never commit on or push to main; no push at all without the owner's OK (D-001). No local main exists - do not create it.
  Nothing in src/ beyond the shell and dev-only tools before GATE 1 is approved (D-004). No student-facing medical text or
  number without a FACTS row and biomedical-content-expert review. Never call a headset-only fact verified.

## Environment notes

- Node: ~/.local/opt/node-v20.20.2-darwin-arm64 (not on PATH; tools/*.sh source tools/env.sh). Dev server: bash tools/dev.sh
  start -> https://localhost:8081, headset https://192.168.2.15:8081/ (en0). Live reload is off: reload by hand.
- origin = https://github.com/SHgge/vrt1.git (public). No gh CLI; push works (osxkeychain). .shots/ is scratch; cited
  evidence is published to docs/research/evidence/<T-id>/. Custom subagents: .claude/agents/ (loaded at session start).
- Headset reports: .claude/state/device-reports/ (never delete headset files); copies in device-reports-headset/ (67).
