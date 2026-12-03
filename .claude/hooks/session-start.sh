#!/bin/bash
# SessionStart hook. stdout is injected into the new session's context
# (hard cap 10,000 chars, so everything is cut to 9000 bytes).
# Also puts Node on the session PATH via CLAUDE_ENV_FILE. Always exits 0.
PATH="$PATH:/usr/bin:/bin:/usr/local/bin:/opt/homebrew/bin"
ROOT="$(cd "$(dirname "$0")/../.." 2>/dev/null && pwd)"
[ -n "$ROOT" ] && cd "$ROOT" 2>/dev/null || exit 0

# Newest Node under ~/.local/opt (Node is not on PATH on this machine).
NODE_BIN="$(ls -d "$HOME"/.local/opt/node-v*/bin 2>/dev/null | sort -V 2>/dev/null | tail -1)"
[ -n "$NODE_BIN" ] || NODE_BIN="$(ls -d "$HOME"/.local/opt/node-v*/bin 2>/dev/null | tail -1)"
[ -x "$NODE_BIN/node" ] || NODE_BIN=""
NODE_NOTE="not exported: prefix commands with export PATH=\"$NODE_BIN:\$PATH\""
if [ -n "$NODE_BIN" ] && [ -n "${CLAUDE_ENV_FILE:-}" ]; then
	line="export PATH=\"$NODE_BIN:\$PATH\""
	if grep -qxF "$line" "$CLAUDE_ENV_FILE" 2>/dev/null || { printf '%s\n' "$line" >> "$CLAUDE_ENV_FILE"; } 2>/dev/null; then
		NODE_NOTE="on PATH for this session"
	fi
fi

body() {
	echo "== VR Artery Lab session bootstrap =="
	if git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
		branch="$(git symbolic-ref --short -q HEAD || echo '(detached)')"
		head="$(git rev-parse --short HEAD)"
		echo "Branch: $branch @ $head"
		if [ "$branch" = main ]; then
			echo "!!! WARNING: YOU ARE ON main (it auto-deploys). NEVER commit here. Run: git switch dev !!!"
		fi

		echo; echo "-- git status --short"
		st="$(git status --short)"
		if [ -z "$st" ]; then
			echo "(clean)"
		else
			n="$(printf '%s\n' "$st" | wc -l | tr -d ' ')"
			printf '%s\n' "$st" | head -25 | cut -c1-120
			[ "$n" -gt 25 ] && echo "... $n entries in total ($((n - 25)) not shown)"
		fi

		echo; echo "-- git log --oneline -8"
		git log --oneline -8 | cut -c1-100
	else
		echo "NOT a git repository: $ROOT"
	fi

	# STATE.md staleness: recorded hash vs real HEAD, and mtime vs uncommitted files under src/ + tools/
	# (committed changes are caught by the hash check, and a checkout or clone rewrites every mtime).
	echo
	S=docs/agent/STATE.md
	if [ -f "$S" ]; then
		why=""; note=""
		rec="$(sed -n 's/.*HEAD at update:[[:space:]]*\([0-9a-f]\{7,40\}\).*/\1/p' "$S" | head -1)"
		full="$(git rev-parse -q --verify HEAD)"
		if [ -z "$rec" ]; then
			why="no 'HEAD at update: <hash>' value found"
		elif [ -n "$full" ]; then
			# STATE.md is written just before the commit that contains it, so it is current
			# when it records HEAD itself or when the HEAD commit is the one that last changed it.
			last="$(git log -1 --format=%H -- "$S")"
			case "$full" in
				"$rec"*) ;;
				*) if [ "$last" != "$full" ]; then
						cnt="$(git rev-list --count "${last:-$rec}..HEAD")"
						why="it records HEAD $rec but HEAD is $head (${cnt:-?} commit(s) since STATE.md was last committed)"
					else
						note="; HEAD $head is the commit that saved it"
					fi ;;
			esac
		fi
		if [ -n "$full" ]; then
			newer="$( { git diff -z --name-only HEAD -- src tools; git ls-files -z -o --exclude-standard -- src tools; } |
				while IFS= read -r -d '' f; do
				[ -f "$f" ] && [ "$f" -nt "$S" ] && printf '%s\n' "$f"; done | head -40)"
		else
			newer="$(find src tools -type f ! -name .DS_Store -newer "$S" 2>/dev/null | head -40)"
		fi
		if [ -n "$newer" ]; then
			k="$(printf '%s\n' "$newer" | wc -l | tr -d ' ')"
			why="${why:+$why; }$k uncommitted file(s) under src/ or tools/ were modified after it ($(printf '%s\n' "$newer" | head -3 | tr '\n' ' ' | cut -c1-200))"
		fi
		if [ -n "$why" ]; then
			echo "STATE.md looks STALE: $why. Git is the truth: reconcile STATE.md first."
		else
			echo "STATE.md looks current (records HEAD $rec$note)"
		fi
	else
		echo "STATE.md looks STALE: $S is missing"
	fi

	I=.claude/state/interrupted
	if [ -f "$I" ]; then
		echo; echo "-- PREVIOUS SESSION WAS INTERRUPTED ($I, first 20 lines; delete the file once reconciled)"
		head -20 "$I" | cut -c1-160
	fi

	echo; echo "-- Task files with Status: in-progress or review"
	t="$(grep -l -E '^Status: (in-progress|review)' docs/agent/tasks/[!_]*.md 2>/dev/null | head -12)"
	if [ -n "$t" ]; then printf '%s\n' "$t"; else echo "(none)"; fi

	echo
	code="$(curl -ks -m 2 -o /dev/null -w '%{http_code}' https://localhost:8081/ 2>/dev/null)"
	case "$code" in
		""|000) echo "Dev server: down (https://localhost:8081 does not answer)" ;;
		*) echo "Dev server: up (https://localhost:8081, HTTP $code)" ;;
	esac
	if [ -n "$NODE_BIN" ]; then
		echo "Node: found $("$NODE_BIN/node" -v 2>/dev/null) at $NODE_BIN ($NODE_NOTE)"
	else
		echo "Node: NOT FOUND under ~/.local/opt/node-v*/bin"
	fi

	w="$(git for-each-ref refs/wip --sort=-refname --count=3 --format='%(refname) %(objectname:short) %(subject)')"
	if [ -n "$w" ]; then
		echo; echo "-- WIP snapshots, latest 3 (inspect: git stash show -p <ref>)"
		printf '%s\n' "$w" | cut -c1-140
	fi
}

# cut and head -c can split a multi-byte character (Mongolian text); drop the broken bytes.
utf8() { if command -v iconv >/dev/null 2>&1; then iconv -c -f UTF-8 -t UTF-8 2>/dev/null; else cat; fi; }

out="$(body 2>/dev/null)"
{
	printf '%s\n' "$out" | head -c 8700 | utf8
	if [ "$(printf '%s\n' "$out" | wc -c)" -gt 8700 ]; then
		printf '\n[... cut at 8700 bytes: run git status and read the files directly]\n'
	fi
	echo
	echo "Follow the Resume protocol in AGENTS.md before any edit."
} | head -c 9000
exit 0
