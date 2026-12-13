# CLAUDE.md

@AGENTS.md
@docs/agent/STATE.md

Claude Code specifics (CLI and the VS Code extension):

- Specialist subagents are in `.claude/agents/`. Delegate by name; brief each one with the task file path, the files it may
  touch and the done-when criteria. Run independent agents in parallel only when their files do not overlap.
- Hooks and skills are copied from `../VRbioMicroscopeDev/.claude/` in Phase 0 (session-start, guard-main, checkpoint-nudge,
  stop-guard, stop-failure; skills resume-work, checkpoint, handoff, shots, experiment) and adapted to this project's names.
- `docs/agent/STATE.md` may not exist before Phase 0; if the import is empty, start with Phase 0 of `MASTER_PROMPT.md`.
- Model routing (D-061, binding; full rules in `docs/agent/MODEL_ROUTING.md`): every agent in `.claude/agents/` has a
  `model:`: `opus` for the builders and for `biomedical-content-expert`, `sonnet` for `qa-verifier` and
  `realism-researcher`; use `haiku` (Agent tool `model`) for search-only tasks. Fable only for system-shaping
  decisions, by an explicit `model: fable` with the reason in the brief. The main session runs on Opus (`/model opus`),
  fast mode off. At most 3 agents at once; briefs name the files and sections to read; every agent writes its hand-back
  to `.claude/state/handbacks/<task>-<agent>.md`. While agents are mid-edit, `touch .claude/state/agents-running` (the
  stop hook then does not ask for a state rewrite; the marker expires after 3 hours) and remove it at the last hand-back.
  Start a new session at each phase boundary instead of one long conversation.
