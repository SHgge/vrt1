#!/bin/bash
# PostToolUse(Edit|Write) hook: reminds the agent to checkpoint when more than 5 files are
# dirty, or the tree is dirty and the last commit is over 20 minutes old.
# At most one nudge per 10 minutes (.claude/state/last-nudge). Always exits 0.
PATH="$PATH:/usr/bin:/bin:/usr/local/bin:/opt/homebrew/bin"
ROOT="$(cd "$(dirname "$0")/../.." 2>/dev/null && pwd)"
[ -n "$ROOT" ] && cd "$ROOT" 2>/dev/null || exit 0
git rev-parse --is-inside-work-tree >/dev/null 2>&1 || exit 0

# Subagents must not commit (AGENTS.md), so the nudge is for the main session only:
# hook input carries "agent_id" only when the tool call came from a subagent.
if [ ! -t 0 ]; then
	case "$(cat 2>/dev/null)" in *'"agent_id"'*) exit 0 ;; esac
fi

THROTTLE=.claude/state/last-nudge
now="$(date +%s)"
if [ -f "$THROTTLE" ]; then
	m="$(stat -f %m "$THROTTLE" 2>/dev/null || stat -c %Y "$THROTTLE" 2>/dev/null)"
	[ -n "$m" ] && [ $((now - m)) -lt 600 ] && exit 0
fi

n="$(git status --porcelain -uall 2>/dev/null | wc -l | tr -d ' ')"
[ "${n:-0}" -gt 0 ] 2>/dev/null || exit 0
last="$(git log -1 --format=%ct 2>/dev/null)"
mins=$(( (now - ${last:-$now}) / 60 ))

if [ "$n" -gt 5 ] || [ "$mins" -gt 20 ]; then
	mkdir -p .claude/state 2>/dev/null && touch "$THROTTLE" 2>/dev/null
	printf '{"hookSpecificOutput":{"hookEventName":"PostToolUse","additionalContext":"Checkpoint now: %s uncommitted files, last commit %s min ago. Tick the task file step, run bash tools/check.sh, update docs/agent/STATE.md and commit on dev."}}\n' "$n" "$mins"
fi
exit 0
