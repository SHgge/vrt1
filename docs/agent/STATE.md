# STATE (overwrite whole file; <=60 lines)

Updated: 2026-12-04 00:40 +0800 | HEAD at update: 4f5bf77 (+ this commit) | Branch: dev

## Now

Phase: 2 (vertical slice: Scene 0 + Scene 1) - APPROVED at GATE 1 (D-012, owner "continue" on 2026-12-03).
Active task: docs/agent/tasks/T-005-phase2-vertical-slice.md (steps 0-1 DONE: Wave 2A all committed; step 2 = Wave 2B).
Closed for review: T-003 (device read-out tools), T-004 (Phase 1 content lock); GATE 1 summary docs/agent/GATE1.md.
Delegated/background (all Opus). Wave 2B DONE 1985c44 (Scenes 0-1 in the student build; ?dev=play ok:true, 15 steps).
Wave 2C RUNNING (T-005 step 3), one owner per directory; if one died, relaunch it (opus) with T-005 step 3 + CONTINUE:
- qa-verifier: capture set docs/research/evidence/T-005/pages/ FIRST, then audits in src/dev/audit.js, shot.sh commas,
  review -> docs/reviews/qa-2026-12-04-T-005-slice.md. Capture set DONE 1b55c85 (55 frames + README).
- biomedical-content-expert RUNNING: review of every frame + owed sign-offs -> docs/reviews/bio-2026-12-04-T-005-scenes01.md
  and docs/content edits.
- quest-render-engineer: main chunk gzip 290.6 of 280 kB, per-state probe counts, event uploads (src/render, webpack,
  tools/perf.sh, PERF_BUDGET); edits for index.js / scenes come back as instructions.
- xr-interaction-engineer: dial last-mark + world-fade option, scan / aim-cone target kind, scale rod at the right
  cheek, veil open time (src/core).
- sim white-cell assist DONE 25c3252 (wiring queued for lesson-designer in T-005 Notes).
- cell-lookdev-artist: platelet highlight, near red cells overhead, white cell / wall / haze / shell look, world0 notes
  (src/bio, ART_BIBLE).
Then: lesson-designer applies the returned edits to src/scenes / index.js; GATE 2 prep.

## Uncommitted work expected

- Why uncommitted (at the time above): the five Wave 2C agents are mid-edit in src/core, src/dev (audit.js, boot.js,
  scene-cells.js), src/bio, src/sim, src/render, tools; each set is committed after its hand-back + green check.sh. Snapshots: refs/wip/20261204-003549 (2C), refs/wip/20261203-222127, refs/wip/20261203-195101.
- Local dev is ahead of origin/dev (not pushed: every push needs the owner's OK).

## Next (ordered)

1. Each 2C hand-back: verify (check.sh, dev=play ok:true, look at PNGs), commit, route edits to lesson-designer.
2. Then device checks for the owner (student path on the headset, DC-021, DC-022) and GATE 2.
3. Owner device checks waiting whenever convenient: DC-021 (?dev=text) and DC-022 (?dev=flowcomfort), address from
   `bash tools/dev.sh status` (now 172.20.10.4).

## Waiting on user

- Owner request recorded for later: BACKLOG H-22 realistic 3D heart (after GATE 2).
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
