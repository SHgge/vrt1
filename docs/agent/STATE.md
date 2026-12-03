# STATE (overwrite whole file; <=60 lines)

Updated: 2026-12-03 11:25 +0800 | HEAD at update: fb42bd8 (+ this commit) | Branch: dev

## Now

Phase: 0 (bootstrap) - DONE and reviewed (PASS-WITH-DEVICE-CHECK). GATE 0 PRESENTED; the owner has answered one point so far:
the repository (D-005: https://github.com/SHgge/vrt1, public, added as origin). Phase 1 is NOT yet approved.
Active tasks: T-001 -> docs/agent/tasks/T-001-phase0-bootstrap.md (steps 1-7 done; step 8 = record the owner's GATE 0 answers)
Delegated/background: none.

## Uncommitted work expected

None.

## Next (ordered)

1. Owner's OK to push dev (asked 2026-12-03 11:25). On "yes": git push -u origin dev, verify with git ls-remote, record in T-001.
   Never push or merge main; origin/main exists (README only, unrelated history) - see docs/agent/DELIVERY.md "Status".
2. Owner's GATE 0 decision on Phase 1. Record every answer as D-006+ in DECISIONS.md, tick T-001 step 8, set T-001 to done.
3. Only after the owner approves Phase 1: open T-002 (research wave A, docs/agent/PLAN.md: R1, R2, R6 first) and launch
   realism-researcher per track; nothing in src/ beyond the shell.
4. If the owner reports device-check results: copy them into DEVICE_CHECKS.md and T-001; fix what fails.

## Waiting on user

- OK to push dev to origin (public repository).
- GATE 0 decision: approve Phase 1 (research and content lock).
- Open questions Q-01, Q-02, Q-04..Q-07 in docs/agent/BACKLOG.md (headsets per class, grade and dates, narrative, medical
  reviewers, bundled OFL font, Mongolian mirrors).
- GitHub: Pages source = GitHub Actions, protect main (docs/agent/DELIVERY.md steps 5-6b).
- Device checks DC-001..DC-013 on the Quest 3S (docs/agent/DEVICE_CHECKS.md) - all pending, all unverified.

## Do not

- Never commit on or push to main; no push at all without the owner's OK (D-001). No local main exists - do not create it.
- Nothing in src/ beyond the shell before GATE 1 (D-004). src/core/cockpit.js and src/lesson/strings.js are placeholders.
- No student-facing medical text or number without a FACTS row and biomedical-content-expert review.
- Never call a headset-only fact verified.

## Environment notes

- Node: ~/.local/opt/node-v20.20.2-darwin-arm64 (not on PATH; tools/*.sh source tools/env.sh).
- Dev server: bash tools/dev.sh start -> https://localhost:8081, headset address printed (Wi-Fi is en0 here: 192.168.2.15).
  Live reload is off: reload the page by hand to get a new build.
- origin = https://github.com/SHgge/vrt1.git (public). No gh CLI; push credentials untested (credential.helper osxkeychain).
- .shots/ is scratch (240 files kept); cited evidence is published to docs/research/evidence/<T-id>/.
- Custom subagents (.claude/agents/) are loaded at session start; if a session does not list them, brief a general-purpose
  agent to read and follow the agent file.
