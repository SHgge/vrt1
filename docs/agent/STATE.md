# STATE (overwrite whole file; <=60 lines)

Updated: 2026-12-03 10:23 +0800 | HEAD at update: 4c80bcd | Branch: dev

## Now

Phase: 0 (bootstrap) - built, reviewed, fixed; re-check running; GATE 0 not yet presented. See docs/agent/PLAN.md.
Active tasks: T-001 -> docs/agent/tasks/T-001-phase0-bootstrap.md (steps 1-7 done; step 8 = GATE 0)
Delegated/background: the qa-verifier agent of the first review was resumed to re-check commit 4c80bcd (defects 1-3 and the
app-side changes). It appends a "Re-check (commit 4c80bcd)" section to docs/reviews/qa-2026-12-03-T-001.md. If that section
is missing, the re-check died with its session: brief a general-purpose agent with .claude/agents/qa-verifier.md, the report
and the table "QA review: what was done" in the task file.

## Uncommitted work expected

docs/reviews/qa-2026-12-03-T-001.md (the re-check section, written by the reviewer; the main session commits it).

## Next (ordered)

1. Read the re-check section; fix anything it still finds major or blocker; commit the report.
2. T-001 step 8: present GATE 0 to the owner (what exists, what needs the owner's GitHub / DNS action, Phase 1 research plan)
   and STOP. Record the owner's answers as D-005+ in DECISIONS.md.
3. After the owner approves Phase 1: open T-002 (research wave A, docs/agent/PLAN.md) and launch realism-researcher per track.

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
