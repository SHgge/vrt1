#!/bin/bash
# Stop hook: blocks the stop ONCE (stop_hook_active guards the loop) when uncommitted files under
# src/, tools/, .claude/ or docs/ are newer than docs/agent/STATE.md, i.e. work was done but the
# handoff state was not updated. Prints {"decision":"block","reason":...}; always exits 0.
PATH="$PATH:/usr/bin:/bin:/usr/local/bin:/opt/homebrew/bin"
ROOT="$(cd "$(dirname "$0")/../.." 2>/dev/null && pwd)"
[ -n "$ROOT" ] && cd "$ROOT" 2>/dev/null || exit 0

INPUT=""
[ -t 0 ] || INPUT="$(cat 2>/dev/null)"
if command -v jq >/dev/null 2>&1; then
	active="$(printf '%s' "$INPUT" | jq -r '.stop_hook_active // false' 2>/dev/null)"
else
	active="$(printf '%s' "$INPUT" | tr '\n' ' ' | sed -n 's/.*"stop_hook_active"[[:space:]]*:[[:space:]]*\([a-z]*\).*/\1/p')"
fi
[ "$active" = true ] && exit 0

STATE=docs/agent/STATE.md
[ -f "$STATE" ] || exit 0
# Token economy (D-061): while background agents are mid-edit the main session touches
# .claude/state/agents-running after it has listed them in STATE.md. Their uncommitted files are then
# expected, and blocking at every stop only forces snapshot turns. The marker expires after 3 hours,
# so a forgotten marker cannot hide work for long; the main session removes it at the last hand-back.
MARK=.claude/state/agents-running
if [ -f "$MARK" ] && [ -n "$(find "$MARK" -mmin -180 2>/dev/null)" ]; then exit 0; fi
git rev-parse --is-inside-work-tree >/dev/null 2>&1 || exit 0

count=0; list=""; skip=""
while IFS= read -r -d '' e; do
	if [ -n "$skip" ]; then skip=""; continue; fi
	f="${e:3}"
	case "${e:0:2}" in R*|C*) skip=1 ;; esac  # with -z a rename/copy is followed by its old path
	case "$f" in .claude/state/*|"$STATE") continue ;; esac
	# Research reports and reviews are written continuously by background agents while the main
	# session is idle; blocking on them would fire at every stop. The main session commits them
	# at its checkpoints (AGENTS.md: subagents do not commit).
	case "$f" in docs/research/R[0-9]*.md|docs/reviews/*.md) continue ;; esac
	# The same holds for the design documents each owner agent drafts in the background
	# (Phase 1 Wave B and later): STATE.md lists who is writing which file.
	case "$f" in
		docs/content/*.md|docs/art/*.md|docs/audio/*.md|docs/lesson/*.md|docs/research/S[0-9]*.md) continue ;;
		docs/agent/UI_RULES.md|docs/agent/PERF_BUDGET.md) continue ;;
	esac
	[ -f "$f" ] && [ "$f" -nt "$STATE" ] || continue
	count=$((count + 1))
	[ "$count" -le 5 ] && list="${list:+$list, }$f"
done < <(git status --porcelain -z -uall -- src tools .claude docs 2>/dev/null)
[ "$count" -gt 0 ] || exit 0

[ "$count" -gt 5 ] && list="$list (+$((count - 5)) more)"
reason="$count uncommitted file(s) are newer than $STATE: $list. Before stopping: tick the step in the active task file under docs/agent/tasks/, then rewrite $STATE (write it last), and commit on dev if the step is coherent (run bash tools/check.sh first). If it cannot be committed yet, record why in STATE.md."
reason="$(printf '%s' "$reason" | tr -d '\000-\037' | sed 's/\\/\\\\/g; s/"/\\"/g')"
[ -n "$reason" ] && printf '{"decision":"block","reason":"%s"}\n' "$reason"
exit 0
