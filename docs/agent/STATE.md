# STATE (overwrite whole file; <=60 lines)

Updated: 2026-12-03 17:12 +0800 | HEAD at update: ac9b847 (+ this commit) | Branch: dev

## Now

Phase: 1 (research and content lock) - APPROVED by the owner (D-006). Waves A, B, C and the follow-up round DONE; the
last small cross-asks are running, then the consistency pass, then GATE 1.
Active tasks (docs/agent/tasks/): T-003-device-readout-tools.md (DC-020 DONE on the headset: all stages valid, A7 holds,
full shell holds, compile source = right controller material; PERF_BUDGET entry running),
T-004-phase1-content-lock-wave-b.md (step 10: consistency pass, GATE 1 summary, STOP).
Committed in the follow-up round: SOUND_LIST e99b692; SCENES c67724c / f14f354 / cea69ba; UI_RULES bda2cc1 / 0555cf5;
S1 869c723 / cff7ea0; ART_BIBLE 7f902e3 / 2e81660; PERF_BUDGET 7f902e3 / d433f55; SCRIPT / GLOSSARY / FACTS ac9b847
(449 strings; Scene 3 S1 items signed, F-154); D-011 + DEVICE_CHECKS index + AGENTS.md + BACKLOG 1b658cf; DC-020 2516baa.
Delegated/background (all Opus; Fable out of quota until 2026-12-09). Each was resumed for a small last item and hands
back one paragraph; if one died mid-edit, relaunch the owner agent (model opus) with the item from the T-004 notes:
- quest-render-engineer: PERF_BUDGET with DC-020 (D.5 -> p100?, S1-07 form per tier, draw limits, E.3 warm-up of the
  controller materials); tells which numbers elsewhere change with P100 as default (N about 310 / 520).
- lesson-designer: SCENES demo micrometre page, S1-01 "next", S1-07 foot 8,800x, m-9 check.
- xr-interaction-engineer: UI_RULES S4-01 BIG line in title place, btn table in SCRIPT s.18 read by text-fits.
- cell-lookdev-artist: ART_BIBLE Picture 2 wording, bead figure factor, S4-06 page 1, X-23 wording, needle.
- sound-designer: SOUND_LIST facts-owner corrections (ENGULF, moment 3, A.3 sentences 2 and 4, row 182).

## Uncommitted work expected

- Only those five files (PERF_BUDGET, SCENES, UI_RULES, ART_BIBLE, SOUND_LIST) while their agents write. Never git add -A.
- Local dev is ahead of origin/dev (not pushed: every push needs the owner's OK).

## Next (ordered)

1. Commit each hand-back. If P100 becomes the default, route the changed figures (N labels) to their owners.
2. Consistency pass by qa-verifier over FACTS / GLOSSARY / SCRIPT / SCENES / UI_RULES / ART_BIBLE / S1 / PERF_BUDGET /
   SOUND_LIST: re-run .claude/state/qa-T-004 scripts (449 strings, kind fig, btn table, new routes), align
   src/dev/audit.js:54 to UI-37, list remaining contradictions (T-004 notes list the QA items).
3. GATE 1 summary (facts, script, art direction, budget; R5 "What we may say to a jury"; D-009 / D-010 / D-011 defaults;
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
