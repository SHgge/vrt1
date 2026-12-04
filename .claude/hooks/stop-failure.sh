#!/bin/bash
# StopFailure hook: the turn died on an API error (rate limit, billing, ...). Output is ignored.
# Writes .claude/state/interrupted and snapshots tracked changes to refs/wip/<timestamp> with
# git stash create, which touches neither the working tree nor the staged content.
# session-start.sh shows both to the next session. Always exits 0.
PATH="$PATH:/usr/bin:/bin:/usr/local/bin:/opt/homebrew/bin"
ROOT="$(cd "$(dirname "$0")/../.." 2>/dev/null && pwd)"
[ -n "$ROOT" ] && cd "$ROOT" 2>/dev/null || exit 0

INPUT=""
[ -t 0 ] || INPUT="$(cat 2>/dev/null)"
# json_get <key>: top-level string value from the hook input (jq if present, else sed).
json_get() {
	if command -v jq >/dev/null 2>&1; then
		printf '%s' "$INPUT" | jq -r --arg k "$1" '.[$k] // empty | tostring' 2>/dev/null
	else
		printf '%s' "$INPUT" | tr '\n' ' ' | sed -E -n 's/.*"'"$1"'"[[:space:]]*:[[:space:]]*"(([^"\\]|\\.)*)".*/\1/p'
	fi
}

mkdir -p .claude/state 2>/dev/null || exit 0
F=.claude/state/interrupted

# Header first, so something useful exists even if this hook is killed half way.
{
	echo "Interrupted: $(date '+%Y-%m-%d %H:%M:%S %z')"
	err="$(printf '%s' "$(json_get error)" | tr '\n' ' ' | cut -c1-300)"
	det="$(printf '%s' "$(json_get error_details)" | tr '\n' ' ' | cut -c1-300)"
	[ -n "$err$det" ] && echo "Error: $err${det:+ ($det)}"
	sid="$(json_get session_id)"
	[ -n "$sid" ] && echo "Session: $sid"
	tp="$(json_get transcript_path)"
	[ -n "$tp" ] && echo "Transcript: $tp"
} 2>/dev/null > "$F"

git rev-parse --is-inside-work-tree >/dev/null 2>&1 || exit 0
{
	echo "Branch: $(git symbolic-ref --short -q HEAD || echo '(detached)')  HEAD: $(git rev-parse --short HEAD)"

	S="$(git stash create 2>/dev/null)" || S=""
	case "$S" in *[!0-9a-f]*) S="" ;; esac  # with unmerged paths it prints "<file>: needs merge" on stdout
	ref=""
	if [ -n "$S" ]; then
		ref="refs/wip/$(date +%Y%m%d-%H%M%S)"
		# Reuse the latest snapshot when the content is identical (repeated failures).
		prev="$(git for-each-ref refs/wip --sort=-refname --count=1 --format='%(refname)')"
		if [ -n "$prev" ] && [ "$(git rev-parse "$prev^{tree}")" = "$(git rev-parse "$S^{tree}")" ]; then
			ref="$prev"
		else
			git update-ref "$ref" "$S" || ref=""
		fi
	fi
	if [ -n "$ref" ]; then
		echo "WIP snapshot of tracked changes: $ref (inspect: git stash show -p $ref)"
	elif [ -z "$S" ] && git diff --quiet HEAD 2>/dev/null; then
		echo "WIP snapshot: none (no tracked changes)"
	else
		echo "WIP snapshot: FAILED (unmerged paths or a locked index?); the changes are still in the working tree"
	fi

	echo "-- git status --short"
	git status --short | head -60
	echo "-- git diff --stat HEAD"
	git diff --stat HEAD | tail -30
	echo "-- untracked files (NOT in the WIP snapshot)"
	git ls-files --others --exclude-standard | head -100
} 2>/dev/null >> "$F"
exit 0
