#!/bin/bash
# The project's definition of green.  Usage: bash tools/check.sh [--quick]
#   lint   eslint over src/ (eslintrc-format config, so ESLINT_USE_FLAT_CONFIG=false is required)
#   build  webpack development build into .claude/state/check-dist (never dist/); skipped by --quick
#   WARN   non-fatal hygiene warnings (STATE.md / CLAUDE.md size, branch is main)
# Exit 0 only if lint and build pass.

. "$(CDPATH= cd -- "$(dirname "$0")" > /dev/null 2>&1 && pwd)/env.sh" || exit 1
[ -f "$ROOT/package.json" ] && cd "$ROOT" || { echo "FAIL setup: repo root not found (ROOT='$ROOT')"; exit 1; }

QUICK=0
[ "$1" = "--quick" ] && QUICK=1
FAILED=0

if ! command -v node >/dev/null 2>&1 || [ ! -x node_modules/.bin/eslint ] || [ ! -x node_modules/.bin/webpack ]; then
	echo "FAIL setup: node or node_modules missing (source tools/env.sh && npm install)"
	exit 1
fi

# (a) lint
t=$SECONDS
out="$(ESLINT_USE_FLAT_CONFIG=false NODE_NO_WARNINGS=1 node_modules/.bin/eslint -c eslint.config.cjs src 2>&1)"
rc=$?
if [ $rc -eq 0 ]; then
	n="$(printf '%s\n' "$out" | sed -n 's/.* problems* (0 errors, \([0-9]*\) warning.*/\1/p' | tail -n 1)"
	echo "PASS lint (${n:-0} warnings, $((SECONDS - t)) s)"
else
	FAILED=1
	echo "FAIL lint (exit $rc, $((SECONDS - t)) s) - errors only:"
	ESLINT_USE_FLAT_CONFIG=false NODE_NO_WARNINGS=1 node_modules/.bin/eslint --quiet -c eslint.config.cjs src 2>&1 | tail -n 60
fi

# (b) build
if [ $QUICK -eq 1 ]; then
	echo "SKIP build (--quick)"
else
	t=$SECONDS
	out="$(NODE_NO_WARNINGS=1 node_modules/.bin/webpack --mode development --output-path "$ROOT/.claude/state/check-dist" --stats errors-only 2>&1)"
	rc=$?
	if [ $rc -eq 0 ]; then
		echo "PASS build ($((SECONDS - t)) s, output .claude/state/check-dist)"
	else
		FAILED=1
		echo "FAIL build (exit $rc, $((SECONDS - t)) s):"
		printf '%s\n' "$out" | tail -n 60
	fi
fi

# (b2) font subset coverage (D-027): every student character is in the shipped subset faces
out="$(NODE_NO_WARNINGS=1 node tools/font-coverage.mjs "$ROOT" 2>&1)"
rc=$?
printf '%s\n' "$out" | head -n 12
[ $rc -eq 0 ] || FAILED=1

# (b3) the fps read-out's motion-window judge (src/dev/motion-judge.js) equals judgeMotionWindow
out="$(NODE_NO_WARNINGS=1 node tools/motion-judge-check.mjs "$ROOT" 2>&1)"
rc=$?
printf '%s\n' "$out" | head -n 4
[ $rc -eq 0 ] || FAILED=1

# (c) non-fatal warnings
lines() { [ -f "$1" ] && wc -l < "$1" | tr -d ' ' || echo 0; }
[ -f docs/agent/STATE.md ] || echo "WARN docs/agent/STATE.md is missing - rebuild it from git log and the task files"
n="$(lines docs/agent/STATE.md)"
[ "$n" -gt 60 ] && echo "WARN docs/agent/STATE.md is $n lines (limit 60) - rewrite it shorter"
# src/lesson/strings.js generated from SCRIPT.md (T-007 recheck: SCRIPT edited without a regeneration).
# --check writes nothing; a stale file is a WARN (it may differ only in the SCRIPT hash line).
if [ -f tools/strings-from-script.mjs ]; then
	sout="$(NODE_NO_WARNINGS=1 node tools/strings-from-script.mjs --check 2>&1)"
	printf '%s\n' "$sout" | grep -q '^FAIL' && echo "WARN src/lesson/strings.js is stale against docs/content/SCRIPT.md - the lesson owner runs: node tools/strings-from-script.mjs"
fi
n="$(lines CLAUDE.md)"
[ "$n" -gt 150 ] && echo "WARN CLAUDE.md is $n lines (limit 150)"
[ "$(git symbolic-ref --short -q HEAD 2>/dev/null)" = "main" ] && echo "WARN current branch is main - switch to dev before committing"

if [ $FAILED -eq 0 ]; then
	echo "GREEN in $SECONDS s"
	exit 0
fi
echo "RED in $SECONDS s"
exit 1
