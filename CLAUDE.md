# CLAUDE.md

@AGENTS.md
@docs/agent/STATE.md

Claude Code specifics (CLI and the VS Code extension):

- Specialist subagents are in `.claude/agents/`. Delegate by name; brief each one with the task file path, the files it may
  touch and the done-when criteria. Run independent agents in parallel only when their files do not overlap.
- Hooks and skills are copied from `../VRbioMicroscopeDev/.claude/` in Phase 0 (session-start, guard-main, checkpoint-nudge,
  stop-guard, stop-failure; skills resume-work, checkpoint, handoff, shots, experiment) and adapted to this project's names.
- `docs/agent/STATE.md` may not exist before Phase 0; if the import is empty, start with Phase 0 of `MASTER_PROMPT.md`.
