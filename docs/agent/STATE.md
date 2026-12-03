# STATE (overwrite whole file; <=60 lines)

Updated: 2026-12-03 10:41 +0800 | HEAD at update: 22b75d8 (+ this commit) | Branch: dev

## Now

Phase: 0 (bootstrap) - DONE and reviewed (PASS-WITH-DEVICE-CHECK). GATE 0 PRESENTED to the owner; waiting for the decision.
Active tasks: T-001 -> docs/agent/tasks/T-001-phase0-bootstrap.md (steps 1-7 done; step 8 = record the owner's GATE 0 answers)
Delegated/background: none.

## Uncommitted work expected

None.

## Next (ordered)

1. Wait for the owner's GATE 0 decision. Record every answer as D-005+ in DECISIONS.md, tick T-001 step 8, set T-001 to done.
2. Only after the owner approves Phase 1: open T-002 (research wave A, docs/agent/PLAN.md: R1, R2, R6 first) and launch
   realism-researcher per track; nothing in src/ beyond the shell.
3. If the owner reports device-check results: copy them into DEVICE_CHECKS.md and T-001; fix what fails.

## Waiting on user

- GATE 0 decision: approve Phase 1 (research and content lock).
- Open questions Q-01..Q-07 in docs/agent/BACKLOG.md (headsets per class, grade and dates, GitHub repository, narrative,
  medical reviewers, bundled OFL font, Mongolian mirrors).
- GitHub: create the repository, give this Mac push access, protect main (docs/agent/DELIVERY.md steps 1-6b).
- Device checks DC-001..DC-013 on the Quest 3S (docs/agent/DEVICE_CHECKS.md) - all pending, all unverified.

## Do not

- Never commit on or push to main; no push at all without the owner's OK (D-001). main does not exist yet - do not create it.
- Nothing in src/ beyond the shell before GATE 1 (D-004). src/core/cockpit.js and src/lesson/strings.js are placeholders.
- No student-facing medical text or number without a FACTS row and biomedical-content-expert review.
- Never call a headset-only fact verified.

## Environment notes

- Node: ~/.local/opt/node-v20.20.2-darwin-arm64 (not on PATH; tools/*.sh source tools/env.sh).
- Dev server: bash tools/dev.sh start -> https://localhost:8081, headset address printed (Wi-Fi is en0 here: 192.168.2.15).
  Live reload is off: reload the page by hand to get a new build.
- No GitHub credentials and no gh CLI on this Mac; no git remote.
- .shots/ is scratch (240 files kept); cited evidence is published to docs/research/evidence/<T-id>/.
- Custom subagents (.claude/agents/) are loaded at session start; if a session does not list them, brief a general-purpose
  agent to read and follow the agent file.
