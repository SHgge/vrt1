# STATE (overwrite whole file; <=60 lines)

Updated: 2026-12-03 19:59 +0800 | HEAD at update: c0153f8 (+ this commit) | Branch: dev

## Now

Phase: 2 (vertical slice: Scene 0 + Scene 1) - APPROVED at GATE 1 (D-012, owner "continue" on 2026-12-03).
Active task: docs/agent/tasks/T-005-phase2-vertical-slice.md (step 0 done: generic dev-scene loader; step 1 = Wave 2A).
Closed for review: T-003 (device read-out tools), T-004 (Phase 1 content lock); GATE 1 summary docs/agent/GATE1.md.
Delegated/background (all Opus; Fable out of quota until 2026-12-09) - Wave 2A, one owner per directory, each with its
own dev scene src/dev/scene-<name>.js; nobody edits src/dev/boot.js or params.js; only quest-render-engineer may touch
src/index.js (renderer set-up, warm-up). If one is not running and its files are half done: relaunch that owner (opus)
with T-005 step 1x and tell it to CONTINUE from disk.
- 1a lesson-designer: DONE, committed ab71b27 (Inter 4.1 OFL, src/ui layouts, strings from SCRIPT, ?dev=text = DC-021).
  Open: label-strip row 1 is 622.7 of 608.4 mm with a four-digit N (P25 only) - routed to xr (UI_RULES owner).
- 1b sim: DONE a49beec; ?dev=flowcomfort b258d1d = DC-022 (DC-R4-01) for the owner.
- 1c bio: DONE e07755b (?dev=cells); look first-pass (white cell, wall), L-experiments owed.
- 1d xr-interaction-engineer: src/core cockpit, input, haptics, session state, calm, dial, control bar; ?dev=cockpit.
- 1e render: DONE 40eb38b (tier, governor, fog, warm-up, perf.sh). API in T-005 notes.
- 1f sound-designer: DONE, committed db36b46 (engine, ?dev=audio). Wiring notes in T-005.

## Uncommitted work expected

- Why uncommitted: only xr-interaction-engineer (src/core, scene-cockpit, UI_RULES strip fix) is still writing.
- Safety snapshot of the whole working tree (no branch, working tree untouched): refs/wip/20261203-195101 (5dab1a3).
- Local dev is ahead of origin/dev (not pushed: every push needs the owner's OK).

## Next (ordered)

1. Each 2A hand-back: re-run check.sh and its dev scene (`bash tools/shot.sh --timeout 120000 xr dev=<name>`), look at
   the PNG, commit; route interface notes to the other owners.
2. Owner has DC-021 (text ladder) and DC-022 (flow comfort) in DEVICE_CHECKS; read results with device-report / owner text.
3. Wave 2B (T-005 step 2): lesson-designer step engine + src/scenes/scene0.js, scene1.js; main session wires index.js.
4. Wave 2C reviews, device checks, GATE 2.

## Waiting on user

- Nothing blocking. Optional: push of dev; Pages source + main protection (DELIVERY.md 5-6b); DC-015 / DC-017.
- D-008: apart from the gates, push, main and discarding work, take defaults without asking.

## Do not

- Never commit on or push to main; no push at all without the owner's OK (D-001). No local main exists - do not create it.
  No student-facing medical text or number without a FACTS row and biomedical-content-expert review; strings come from
  SCRIPT only. Never call a headset-only fact verified.

## Environment notes

- Node: ~/.local/opt/node-v20.20.2-darwin-arm64 (not on PATH; tools/*.sh source tools/env.sh). Dev server: bash tools/dev.sh
  start -> https://localhost:8081, headset https://192.168.0.15:8081/ (en0; was 192.168.2.15 earlier on 2026-12-03 - use the address `bash tools/dev.sh status` prints). Live reload is off: reload by hand.
- origin = https://github.com/SHgge/vrt1.git (public). No gh CLI; push works (osxkeychain). .shots/ is scratch; cited
  evidence is published to docs/research/evidence/<T-id>/. Custom subagents: .claude/agents/ (loaded at session start).
- Headset reports: .claude/state/device-reports/ (never delete headset files); copies in device-reports-headset/ (67).
