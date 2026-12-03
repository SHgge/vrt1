# STATE (overwrite whole file; <=60 lines)

Updated: 2026-12-03 23:42 +0800 | HEAD at update: 3380ec1 (+ this commit) | Branch: dev

## Now

Phase: 2 (vertical slice: Scene 0 + Scene 1) - APPROVED at GATE 1 (D-012, owner "continue" on 2026-12-03).
Active task: docs/agent/tasks/T-005-phase2-vertical-slice.md (steps 0-1 DONE: Wave 2A all committed; step 2 = Wave 2B).
Closed for review: T-003 (device read-out tools), T-004 (Phase 1 content lock); GATE 1 summary docs/agent/GATE1.md.
Delegated/background: owner resumed ("continue", 23:4x). RUNNING: lesson-designer (opus) CONTINUES T-005 step 2 from
the T-005 Notes first bullet (world0 heart, index.js wiring, shots, ?dev=play, audits, perf); edits src/lesson,
src/scenes, src/ui, src/index.js, src/dev/scene-play.js. If it died: relaunch it the same way.
- Wave 2A DONE and committed (ui ab71b27, sim a49beec / a227534, bio e07755b / 9a3e0ae / 57e3354, render 40eb38b, audio
  db36b46 / b82287b, core 480a7e7 / 1f8efd2, UI_RULES J.10 9a6e1ad). Dev scenes: ?dev=text (DC-021), ?dev=flowcomfort
  (DC-022), cells, cockpit, audio, budget.
- Wave 2B HALF DONE, committed as wip a0d9791 (green, not wired, never run). Resume steps: T-005 "Notes", first bullet.

## Uncommitted work expected

- The running agent's files above (commit after its hand-back + green check.sh). Snapshots of earlier half-states: refs/wip/20261203-195101, refs/wip/20261203-222127.
- Local dev is ahead of origin/dev (not pushed: every push needs the owner's OK).

## Next (ordered)

1. 2B hand-back: check shots and the playthrough myself, commit, route sign-offs and gaps.
2. Then Wave 2C (qa-verifier review + playthrough, biomedical review of screenshots, render perf review), device checks,
   GATE 2.
3. Owner device checks waiting whenever convenient: DC-021 (?dev=text) and DC-022 (?dev=flowcomfort), address from
   `bash tools/dev.sh status` (now 172.20.10.4).

## Waiting on user

- Nothing blocking. Optional: push of dev; Pages source + main protection (DELIVERY.md 5-6b); DC-015 / DC-017.
- D-008: apart from the gates, push, main and discarding work, take defaults without asking.

## Do not

- Never commit on or push to main; no push at all without the owner's OK (D-001). No local main exists - do not create it.
  No student-facing medical text or number without a FACTS row and biomedical-content-expert review; strings come from
  SCRIPT only. Never call a headset-only fact verified.

## Environment notes

- Node: ~/.local/opt/node-v20.20.2-darwin-arm64 (not on PATH; tools/*.sh source tools/env.sh). Dev server: bash tools/dev.sh
  start -> https://localhost:8081, headset https://172.20.10.4:8081/ (changes with the network: earlier 192.168.2.15, 192.168.0.15 - use the address `bash tools/dev.sh status` prints). Live reload is off: reload by hand.
- origin = https://github.com/SHgge/vrt1.git (public). No gh CLI; push works (osxkeychain). .shots/ is scratch; cited
  evidence is published to docs/research/evidence/<T-id>/. Custom subagents: .claude/agents/ (loaded at session start).
- Headset reports: .claude/state/device-reports/ (never delete headset files); copies in device-reports-headset/ (67).
