# STATE (overwrite whole file; <=60 lines)

Updated: 2026-12-04 09:31 +0800 | HEAD at update: (merge of origin/main) | Branch: dev

## Now

Phase: 2 (vertical slice: Scene 0 + Scene 1) - APPROVED at GATE 1 (D-012, owner "continue" on 2026-12-03).
Active task: docs/agent/tasks/T-005-phase2-vertical-slice.md (steps 0-1 DONE: Wave 2A all committed; step 2 = Wave 2B).
Closed for review: T-003 (device read-out tools), T-004 (Phase 1 content lock); GATE 1 summary docs/agent/GATE1.md.
Delegated/background (all Opus). Wave 2B DONE 1985c44 (Scenes 0-1 in the student build; ?dev=play ok:true, 15 steps).
Wave 2C: DONE and committed - render probes 0c2ab5c + integration edits 3cb5fe9 (main chunk 227 kB gzip, PERF GREEN),
core c1ff1c2 (aim-cone scan, dial setToLast, rod), sim white assist 25c3252, capture set 1b55c85, biomedical review
8c5b721 (FAIL 4 blockers) + F-148 ruling 06507b2, qa audits + review 1a5bd55 (FAIL 3 majors), art pass 3826ca4, core fog
fixes db54e74 + ba163fd (rest-frame-not-mixed PASSES). Fix round DONE 50b98df (dev=play ok:true, 17 of 18 audits, PERF GREEN;
left: text-fits on 3 SCRIPT lines + S1-05.fbr.1 term mark -> biomedical; perf of=play fine).
Then: lesson-designer applies the returned edits to src/scenes / index.js; GATE 2 prep.

## Uncommitted work expected

- Why uncommitted (at the time above): the lesson-designer fix round is mid-edit (check.sh red until it finishes).
- Snapshots: refs/wip/20261204-003549 (2C), refs/wip/20261203-222127, refs/wip/20261203-195101.
- Local dev is ahead of origin/dev (not pushed: every push needs the owner's OK).

## Next (ordered)

1. Each 2C hand-back: verify (check.sh, dev=play ok:true, look at PNGs), commit, route edits to lesson-designer.
2. Then device checks for the owner (student path on the headset, DC-021, DC-022) and GATE 2.
3. Owner device checks waiting whenever convenient: DC-021 (?dev=text) and DC-022 (?dev=flowcomfort), address from
   `bash tools/dev.sh status` (now 192.168.2.15).

## Waiting on user

- OWNER PRESENTS TODAY 2026-12-04 16:00 (answer: no slides, show the VR work; demo by GitHub Pages). With that OK,
  dev pushed (afe0c10..50b98df) and release/2026-12-04-demo pushed. Owner merged PR #1 (3b7bc7b) and set Pages to
  GitHub Actions; deploy run succeeded 01:29Z; https://shgge.github.io/vrt1/ loads (headless: launch panel, all files
  200). release/2026-12-04-demo had to join main's GitHub-made README commit (f353ddf). Agents never push main.
- Earlier plan: Told (08:45): not everything can be finished; target = Scenes 0-1 demo working
  and committed by about 12:00, owner headset test 12:00-13:30, freeze 14:00, Mongolian slides. Asked: what the
  presentation needs (slides / headset demo / both, audience) and where the demo runs (Mac dev server on the same
  Wi-Fi, or GitHub Pages - needs the owner's OK for push and main).

- Owner request recorded for later: BACKLOG H-22 realistic 3D heart (after GATE 2).
- Nothing blocking. Optional: push of dev; Pages source + main protection (DELIVERY.md 5-6b); DC-015 / DC-017.
- D-008: apart from the gates, push, main and discarding work, take defaults without asking.

## Do not

- Never commit on or push to main; no push at all without the owner's OK (D-001). No local main exists - do not create it.
  No student-facing medical text or number without a FACTS row and biomedical-content-expert review; strings come from
  SCRIPT only. Never call a headset-only fact verified.

## Environment notes

- Node: ~/.local/opt/node-v20.20.2-darwin-arm64 (not on PATH; tools/*.sh source tools/env.sh). Dev server: bash tools/dev.sh
  start -> https://localhost:8081, headset https://192.168.2.15:8081/ (changes with the network: also seen 192.168.0.15, 172.20.10.4 - use the address `bash tools/dev.sh status` prints). Live reload is off: reload by hand.
- origin = https://github.com/SHgge/vrt1.git (public). No gh CLI; push works (osxkeychain). .shots/ is scratch; cited
  evidence is published to docs/research/evidence/<T-id>/. Custom subagents: .claude/agents/ (loaded at session start).
- Headset reports: .claude/state/device-reports/ (never delete headset files); copies in device-reports-headset/ (67).
