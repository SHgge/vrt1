# STATE (overwrite whole file; <=60 lines)

Updated: 2026-12-03 09:55 +0800 | HEAD at update: baa831a | Branch: dev

## Now

Phase: 0 (bootstrap) - built, in review; GATE 0 not yet presented. See docs/agent/PLAN.md.
Active tasks: T-001 -> docs/agent/tasks/T-001-phase0-bootstrap.md (steps 1-6 done; step 7 = qa-verifier review; step 8 = GATE 0)
Delegated/background: qa-verifier review of the shell (T-001 step 7), launched 09:54 as a general-purpose agent briefed with
.claude/agents/qa-verifier.md. Output: docs/reviews/qa-2026-12-03-T-001.md (scratch in .claude/state/qa-T-001/). If that file is
missing or has no verdict, the review died with its session: launch it again with the same brief (T-001 step 7).

## Uncommitted work expected

None after this commit, except docs/reviews/qa-2026-12-03-T-001.md while the review is being written.

## Next (ordered)

1. T-001 step 7: independent qa-verifier review of the shell -> docs/reviews/qa-2026-12-03-T-001.md; fix blocker / major defects.
2. T-001 step 8: present GATE 0 to the owner (what exists, what needs the owner's GitHub / DNS action, Phase 1 research plan)
   and STOP. Record the owner's answers as D-005+ in DECISIONS.md.
3. After the owner approves Phase 1: open T-002 (research wave A, docs/agent/PLAN.md) and launch realism-researcher per track.

## Waiting on user

- GATE 0 decision: approve Phase 1 (research and content lock).
- Open questions Q-01..Q-07 in docs/agent/BACKLOG.md (headsets per class, grade and dates, GitHub repository, narrative,
  medical reviewers, bundled OFL font, Mongolian mirrors).
- GitHub: create the repository and give this Mac push access (docs/agent/DELIVERY.md steps 1-6).
- Device checks DC-001..DC-006 on the Quest 3S (docs/agent/DEVICE_CHECKS.md) - all pending, all unverified.

## Do not

- Never commit on or push to main; no push at all without the owner's OK (D-001). main does not exist yet - do not create it.
- Nothing in src/ beyond the shell before GATE 1 (D-004). src/core/cockpit.js and src/lesson/strings.js are placeholders.
- No student-facing medical text or number without a FACTS row and biomedical-content-expert review.
- Never call a headset-only fact verified.

## Environment notes

- Node: ~/.local/opt/node-v20.20.2-darwin-arm64 (not on PATH; tools/*.sh source tools/env.sh).
- Dev server: bash tools/dev.sh start -> https://localhost:8081, headset address printed (Wi-Fi is en0 here: 192.168.2.15).
- No GitHub credentials and no gh CLI on this Mac; no git remote.
- Custom subagents (.claude/agents/) are loaded at session start; if a session does not list them, brief a general-purpose
  agent to read and follow the agent file.
