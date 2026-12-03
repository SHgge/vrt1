# STATE (overwrite whole file; <=60 lines)

Updated: 2026-12-03 17:06 +0800 | HEAD at update: 7f902e3 (+ this commit) | Branch: dev

## Now

Phase: 1 (research and content lock) - APPROVED by the owner (D-006). Waves A, B and C DONE; last follow-up round running.
Active tasks (docs/agent/tasks/): T-003-device-readout-tools.md (steps 1-5 DONE; only DC-020 on the headset is left),
T-004-phase1-content-lock-wave-b.md (step 9 DONE; step 10: follow-ups, consistency pass, GATE 1 summary, STOP).
Follow-up round, DONE and committed: SOUND_LIST (e99b692), SCENES 4th revision (c67724c: main 25:20, short 10:05, jury
demo 6:00 + demo5 5:00), UI_RULES at 15.2 px/deg (bda2cc1), CONCEPT / CONCEPT.mn times (bda2cc1). Their asks of other
documents were routed by message to the running owners; the rest is in the T-004 notes (end of the file).
Delegated/background (all Opus: Fable agents are out of quota until 2026-12-09). If one is not running and its file is
half done: relaunch the owner agent (model opus) and tell it to CONTINUE its file; the briefs' defaults are in T-004 step 9
and the routed asks in the T-004 notes.
- biomedical-content-expert: SCRIPT / GLOSSARY / FACTS (QA re-check fixes + routed asks from SOUND, SCENES, UI_RULES).
- cell-lookdev-artist: ART_BIBLE (eye 1.20 m, 15.2 px/deg table, cover 25 %, PAUSED "needle", nearer forms, strip 1280x128).
- hemodynamics-sim-engineer: S1 (eye 1.20 m, N, no hover, forward table, S3-05 replay, strip-fit constants).
- quest-render-engineer (resumed): PERF_BUDGET E.4 / E.5 / E.7 / fallback 8 / M6 / D.2 stale items.
- DONE since 17:03: SCENES marks f14f354; D-011 etc. 1b658cf; S1 869c723; ART_BIBLE + PERF first pass 7f902e3. Resumed for small cross-asks (one paragraph each): lesson-designer (S2-05/06 window block, S2-04 fade, X-23, S3-03), xr (UI-31 foot = drawn size over real size), sim (ridge vs cheeks, Scene 3 slope station), artist, quest-render-engineer.

## Uncommitted work expected

- The running agents' files (SCRIPT, GLOSSARY, FACTS, ART_BIBLE, S1, PERF_BUDGET, SCENES): mid-edit, committed after
  each hand-back. Never `git add -A`.
- Local dev is ahead of origin/dev (not pushed: every push needs the owner's OK).

## Next (ordered)

1. As each agent hands back: check its summary, commit its file, route its asks.
2. All back: consistency pass by qa-verifier over FACTS / GLOSSARY / SCRIPT / SCENES / UI_RULES / ART_BIBLE / S1 /
   PERF_BUDGET / SOUND_LIST, plus its src/dev/audit.js and QA-script items (T-004 notes).
3. Main session (DEVICE_CHECKS, AGENTS.md, BACKLOG, D-011 DONE 1b658cf): the GATE 1 summary;
   STOP and present GATE 1 to the owner.
4. DC-020 (owner told 16:56, optional): when reports arrive, quest-render-engineer flips D.5 if A7 holds validly.

## Waiting on user

- Nothing blocks the work. D-008: do NOT ask the owner non-blocking questions - take the default, record it, continue.
  Ask only for: git push, main, discarding work, the gates.
- DC-020 (optional). Also optional: Pages source + main protection (DELIVERY.md 5-6b); DC-015 / DC-017.

## Do not

- Never commit on or push to main; no push at all without the owner's OK (D-001). No local main exists - do not create it.
  Nothing in src/ beyond the shell and dev-only tools before GATE 1 (D-004). No student-facing medical text or number
  without a FACTS row and biomedical-content-expert review. Never call a headset-only fact verified.

## Environment notes

- Node: ~/.local/opt/node-v20.20.2-darwin-arm64 (not on PATH; tools/*.sh source tools/env.sh). Dev server: bash tools/dev.sh
  start -> https://localhost:8081, headset https://192.168.2.15:8081/ (en0). Live reload is off: reload by hand.
- origin = https://github.com/SHgge/vrt1.git (public). No gh CLI; push works (osxkeychain). .shots/ is scratch; cited
  evidence is published to docs/research/evidence/<T-id>/. Custom subagents: .claude/agents/ (loaded at session start).
- Headset reports: .claude/state/device-reports/ (never delete headset files); copies in device-reports-headset/.
