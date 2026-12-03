#!/bin/bash
# Scene audit: numbers and assertions from the running app (owner: qa-verifier).
#
# Usage:
#   bash tools/audit.sh [--no-fail] [--json] [--save <file.json>] [key=value ...]
#
#   (no arguments)  audits the scene from the `seat` camera (desktop frame)
#   xr=1            audits inside the emulated XR session instead (IWER headset frame)
#   key=value       other dev parameters, e.g. eye=1.1 press=start; view=<name> changes the
#                   camera used for the renderer draw-call numbers
#   --json          print only the raw JSON object (pretty-printed) instead of the summary
#   --save <file>   also copy the JSON there (e.g. docs/research/baseline/audit-shell.json)
#   --no-fail       exit 0 even when assertions fail (baseline capture)
#
# Output: summary on stdout; full JSON always in .shots/audit.json; screenshot .shots/audit.png
# Exit:   0 all assertions pass (or --no-fail) | 1 at least one assertion failed
#         3 the audit did not run (page error, no [AUDIT] line) | 2 usage
# Assertions are defined in src/dev/audit.js (list in its header comment).

. "$(CDPATH= cd -- "$(dirname "$0")" > /dev/null 2>&1 && pwd)/env.sh" || exit 3
[ -f "$ROOT/package.json" ] || { echo "audit.sh: repo root not found (ROOT='$ROOT')"; exit 3; }

NO_FAIL=0
JSON_ONLY=0
SAVE=""
VIEW="seat"
PARAMS=""
while [ $# -gt 0 ]; do
	case "$1" in
		--no-fail) NO_FAIL=1; shift ;;
		--json) JSON_ONLY=1; shift ;;
		--save) SAVE="$2"; [ -n "$SAVE" ] || { echo "--save needs a file"; exit 2; }; shift 2 ;;
		-h | --help) sed -n '2,18p' "$0" | sed 's/^# \{0,1\}//'; exit 0 ;;
		view=*) VIEW="${1#view=}"; shift ;;
		xr=1) VIEW="xr"; shift ;;
		*=*) PARAMS="$PARAMS $1"; shift ;;
		*) echo "unknown argument '$1'"; sed -n '4,5p' "$0" | sed 's/^# \{0,1\}//'; exit 2 ;;
	esac
done

TAB="$(printf '\t')"
LOG="$ROOT/.shots/audit.log"
JSON="$ROOT/.shots/audit.json"
rm -f "$JSON"

# shellcheck disable=SC2086  # PARAMS is a list of key=value words
shot_out="$(bash "$ROOT/tools/shot.sh" --out audit "$VIEW" audit=1 $PARAMS 2>&1)"
shot_rc=$?

if [ -f "$LOG" ]; then
	grep -a -m 1 "^log${TAB}\[AUDIT\] " "$LOG" | sed 's/^.*\[AUDIT\] //' > "$JSON"
fi
if [ ! -s "$JSON" ]; then
	rm -f "$JSON"
	echo "audit.sh: the page produced no [AUDIT] line"
	printf '%s\n' "$shot_out"
	exit 3
fi
if [ $shot_rc -ne 0 ]; then
	echo "audit.sh: capture reported a problem (the numbers below may be incomplete):"
	printf '%s\n' "$shot_out" | grep -v '\[SHOT_READY\]'
fi

if [ -n "$SAVE" ]; then
	# audit-summary exits 1 when an assertion failed; only an empty file means the write failed.
	mkdir -p "$(dirname "$SAVE")" && node "$ROOT/tools/audit-summary.js" --json "$JSON" > "$SAVE"
	[ -s "$SAVE" ] || { echo "audit.sh: could not write $SAVE"; exit 3; }
fi

if [ $JSON_ONLY -eq 1 ]; then
	node "$ROOT/tools/audit-summary.js" --json "$JSON"
	rc=$?
else
	node "$ROOT/tools/audit-summary.js" "$JSON"
	rc=$?
	echo "json: ${JSON#$ROOT/}${SAVE:+  (saved: $SAVE)}   screenshot: .shots/audit.png"
fi
[ $rc -eq 3 ] && exit 3
[ $shot_rc -ne 0 ] && exit 3
[ $NO_FAIL -eq 1 ] && exit 0
exit $rc
