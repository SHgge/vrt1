# STATE (overwrite whole file; <=60 lines)

Updated: 2026-12-03 17:01 +0800 | HEAD at update: 9379ca8 (+ this commit) | Branch: dev

## Now

Phase: 1 (research and content lock) - APPROVED by the owner (D-006). Waves A, B and C DONE; last follow-up round running.
Active tasks (docs/agent/tasks/): T-003-device-readout-tools.md (steps 1-5 DONE; only DC-020 on the headset is left),
T-004-phase1-content-lock-wave-b.md (step 9 DONE; step 10: follow-ups, consistency pass, GATE 1 summary, STOP).
PERF_BUDGET G.0a (52064b5): P100 provisional, P50 the default until DC-020 stage A7 holds validly; draws 140 / 100;
S1-07 picture form until DC-020; session warm-up E.3 step 7. Sweep fixes 341b1f0 (emulator-checked only).
SOUND_LIST follow-ups DONE (e99b692); its asks routed to the running owners (T-004 notes; "needle" wording decided).
Delegated/background (all Opus: Fable agents are out of quota until 2026-12-09). If one is not running and its file is
half done: relaunch the owner agent (model opus) and tell it to CONTINUE its file; the briefs' defaults are in T-004 step 9.
- biomedical-content-expert: SCRIPT / GLOSSARY / FACTS (QA re-check M-1, M-2, m-1..m-11, LA buttons, F-164 + "needle";
  review of SOUND_LIST S2-04 / jury moment 3 / A.3 sentences in its hand-back).
- xr-interaction-engineer: UI_RULES (15.2 px/deg, calm panel, caption button rule, glyph set, strip texture size, the
  sound designer's monitorLive / UI-44 / UI-96 / haptic / UI-86 / DC-SND-15 items).
- lesson-designer: SCENES (m-9 "healthy", route variants, jury RC-15 warning, S5-02, stale times, nearer forms, S3-05
  quiet, S3-91 page 4 timers, S1-07 time stop, SQ-05).
- cell-lookdev-artist: ART_BIBLE (eye 1.20 m, pixel table, cockpit cover 25 %, PAUSED monitor "needle", slide card).
- hemodynamics-sim-engineer: S1 (eye 1.20 m, N, no hover, forward table, S3-05 replay).

## Uncommitted work expected

- The running agents' files above (UI_RULES, ART_BIBLE, FACTS, GLOSSARY, SCRIPT, SCENES, S1): not committed because they
  are mid-edit; each is committed after its hand-back. Never `git add -A`.
- Local dev is ahead of origin/dev (not pushed: every push needs the owner's OK).

## Next (ordered)

1. As each agent hands back: check its summary, commit its file, route its asks (to the consistency pass if small).
2. DC-020 (owner told 16:56, optional before GATE 1): when reports arrive, quest-render-engineer flips D.5 if A7 holds.
3. All back: one consistency pass by qa-verifier over FACTS / GLOSSARY / SCRIPT / SCENES / UI_RULES / ART_BIBLE / S1 /
   PERF_BUDGET / SOUND_LIST, plus `src/dev/audit.js` allowed characters (UI-37), PERF E.7 quoting SOUND_LIST D.6, and
   queue DC-SND-01..15 in DEVICE_CHECKS (T-004 notes).
4. T-004 step 10: BACKLOG / DECISIONS sync (today's defaults as D-011), CONCEPT.md/.mn.md numbers, GATE 1 summary
   (R5 "What we may say to a jury"); STOP and present GATE 1 to the owner.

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
