# STATE (overwrite whole file; <=60 lines)

Updated: 2026-12-03 22:40 +0800 | HEAD at update: 52171be (+ this commit) | Branch: dev

## Now

Phase: 2 (vertical slice: Scene 0 + Scene 1) - APPROVED at GATE 1 (D-012, owner "continue" on 2026-12-03).
Active task: docs/agent/tasks/T-005-phase2-vertical-slice.md (steps 0-1 DONE: Wave 2A all committed; step 2 = Wave 2B).
Closed for review: T-003 (device read-out tools), T-004 (Phase 1 content lock); GATE 1 summary docs/agent/GATE1.md.
Delegated/background (all Opus; Fable out of quota until 2026-12-09). If one is not running and its files are half
done: relaunch that owner (opus) with the T-005 step and tell it to CONTINUE from disk.
- Wave 2A DONE and committed: ui ab71b27, sim a49beec + flowcomfort b258d1d, bio e07755b, render 40eb38b, audio db36b46,
  core 480a7e7, UI_RULES J.10 9a6e1ad. Dev scenes: ?dev=text (DC-021), flowcomfort (DC-022), cells, cockpit, audio, budget.
- Wave 2B RUNNING (resumed 22:2x after the Mac slept and cut it off; snapshot refs/wip/20261203-222127): lesson-designer -
  step engine, src/scenes/scene0.js + scene1.js, src/index.js wiring, ?dev=play
  (edits src/lesson, src/scenes, src/ui, src/index.js, src/dev/scene-play.js).
- Follow-ups DONE: monitor + cockpit volume 1f8efd2, sim UI keep-out + createScene1Flow a227534, wall hole 9a3e0ae,
  shell cockpit cut 57e3354 (its look after the cut is NOT yet seen: main tree was red from 2B mid-edit), audio b82287b.

## Uncommitted work expected

- OWNER PAUSED THE WORK ("tvr zogsoogood heseg hugatsaani daraa vrgeljvvl"); the 2B agent was asked to finish its
  current edit and hand back. On resume: read its hand-back (or relaunch lesson-designer opus with T-005 step 2, CONTINUE).
- Why uncommitted (checked at the time above; 2B integration is mid-edit and check.sh is red until it finishes): src/core, src/bio, src/sim, src/lesson, src/scenes, src/ui, src/index.js
  and their dev scenes are mid-edit by lesson-designer (2B; check.sh may be red meanwhile); each set is committed after its hand-back + green check.sh.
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
