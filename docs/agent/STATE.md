# STATE (overwrite whole file; <=60 lines)

Updated: 2026-12-03 15:22 +0800 | HEAD at update: 4f9105e (+ this commit) | Branch: dev

## Now

Phase: 1 (research and content lock) - APPROVED by the owner (D-006). Wave A is DONE (R1-R7 all fact-checked, T-002 done), Wave B is running. See docs/agent/PLAN.md.
Active tasks (docs/agent/tasks/): T-003-device-readout-tools.md (dev-only ?xrinfo=1 + report channel: fixed after QA; `?dev=sweep` being built),
T-004-phase1-content-lock-wave-b.md (Wave B: FACTS first, then the other documents).
Research reports docs/research/R1..R10: all FACT-CHECKED. Defaults for the decisions they raise: BACKLOG Q-08..Q-46 (D-009).
Delegated/background. All six agents were cut off by the usage limit at 15:04 (wip commit 636b7f8) and RESUMED at 15:15
with SendMessage. If none is running: relaunch the owner agent, tell it to CONTINUE the file (state at the cut-off below).
- biomedical-content-expert: docs/content/SCRIPT.md has sections 1-8 (shell .. calm pause 1) of about 16; Scenes 2-5,
  predictions, simplification pages, end sections are MISSING. Its header cites GLOSSARY rows G-157..G-167 that are NOT in
  GLOSSARY.md yet. FACTS.md: science-review amendments A-1..A-5 applied, A-6..A-22 and R10 (F-162 still says 280 ms;
  F-165, F-166, F-164) NOT yet. SCENES changed after it started (70d339e): rows listed in T-004 notes.
- xr-interaction-engineer: docs/agent/UI_RULES.md revision barely begun (header names a part J.8 that does not exist yet):
  apply docs/reviews/lesson-2026-12-03-UI_RULES.md (LD-01..26, five kept conflicts), PERF_BUDGET E.5, the S1 table.
- cell-lookdev-artist: docs/art/ART_BIBLE.md NOT touched yet: apply docs/reviews/bio-2026-12-03-ART_BIBLE-S1.md and
  docs/reviews/render-2026-12-03-ART_BIBLE.md.
- DONE since the resume: S1 note (de8c67a) and SOUND_LIST (1460b3e), both revised after the science review and R10.
- quest-render-engineer, T-003 step 4: building `?dev=sweep` (PERF_BUDGET G.2-G.4) NOW: src/dev/* (new probes.js, edits to
  params.js, xr-info.js ...) and tools/* are uncommitted until its hand-back + a green check.sh + my own re-run. The owner
  may open ?xrinfo=1 on the Quest meanwhile: the agent was told to keep every saved state compiling and working.

## Uncommitted work expected

- Only what a running agent is writing (documents above; src/dev/* and tools/* once the sweep build runs: never
  `git add -A`, commit source only after the hand-back and a green `bash tools/check.sh`). Commit documents with
  `git add docs/research docs/agent docs/content docs/lesson docs/art docs/audio docs/reviews`.
- Local dev is ahead of origin/dev (not pushed: every push needs the owner's OK).

## Next (ordered)

1. T-003 steps 2-3 DONE (e4b1b6b, emulator-verified); the owner has the URL for DC-014..017
   (https://192.168.2.15:8081/?xrinfo=1, then `bash tools/device-report.sh --device`). Sweep back: verify, commit.
2. SCRIPT back: qa-verifier checks every number against FACTS and every term against GLOSSARY.
3. All documents back: one consistency pass by qa-verifier over FACTS / GLOSSARY / SCRIPT / SCENES / UI_RULES / ART_BIBLE /
   S1 / PERF_BUDGET / SOUND_LIST; open cross-document points are in the T-004 task notes. SCENES (70d339e): 25:05 of 28:00.
4. T-004 step 10: CONCEPT.md section 2 from FACTS "Concept corrections"; AGENTS.md comfort lines per UI_RULES part J;
   BACKLOG / DECISIONS sync; GATE 1 summary (R5 "What we may say to a jury"); STOP and present.

## Waiting on user

- Nothing blocks the work. D-008: the lesson is a competition entry; do NOT ask the owner planning or other non-blocking
  questions - take the recommended default, record it, continue. Ask only for: git push, main, discarding work, the gates.
- Optional for the owner: Pages source + main protection (DELIVERY.md 5-6b); device checks DC-001..DC-017 (all pending).

## Do not

- Never commit on or push to main; no push at all without the owner's OK (D-001). No local main exists - do not create it.
  Nothing in src/ beyond the shell and dev-only tools before GATE 1 (D-004). No student-facing medical text or number
  without a FACTS row and biomedical-content-expert review. Never call a headset-only fact verified.

## Environment notes

- Node: ~/.local/opt/node-v20.20.2-darwin-arm64 (not on PATH; tools/*.sh source tools/env.sh).
- Dev server: bash tools/dev.sh start -> https://localhost:8081, headset address printed (Wi-Fi is en0 here: 192.168.2.15).
  Live reload is off: reload the page by hand to get a new build.
- origin = https://github.com/SHgge/vrt1.git (public). No gh CLI; push works (osxkeychain). .shots/ is scratch; cited
  evidence is published to docs/research/evidence/<T-id>/. Custom subagents: .claude/agents/ (loaded at session start).
