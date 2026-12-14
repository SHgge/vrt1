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
#   dev=play        the scripted playthrough of Scenes 0-1 (src/dev/scene-play.js) runs first and
#                   the audit is taken at its end, with the assertions that watched every frame of
#                   the run (src/dev/audit-run.js: controls-always-present, texture-uploads,
#                   monitor, label-strip, text-fits, line-width, strip-fit, head-keepout,
#                   flow-angular-speed). The driver enters XR itself (no view, no xr=1); it passes
#                   its own options on: hand=left route=short skips=S0-04,S1-05 white=any.
#                   Takes 2-4 minutes (timeout 15 minutes).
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
		-h | --help) sed -n '2,25p' "$0" | sed 's/^# \{0,1\}//'; exit 0 ;;
		view=*) VIEW="${1#view=}"; shift ;;
		xr=1) VIEW="xr"; shift ;;
		*=*) PARAMS="$PARAMS $1"; shift ;;
		*) echo "unknown argument '$1'"; sed -n '4,5p' "$0" | sed 's/^# \{0,1\}//'; exit 2 ;;
	esac
done

# The playthrough enters the session itself and runs for minutes.
TIMEOUT_ARGS=""
case " $PARAMS " in
	*" dev=play "*)
		[ "$VIEW" = "seat" ] && VIEW=""
		[ "$VIEW" = "xr" ] && { echo "audit.sh: dev=play enters XR itself; drop xr=1"; exit 2; }
		TIMEOUT_ARGS="--timeout ${AUDIT_TIMEOUT_MS:-1500000}" ;;
esac

TAB="$(printf '\t')"
JSON="$ROOT/.shots/audit.json"
# Each run captures under its own name and only then takes the shared
# audit.log / audit.png names: a run whose capture never started (the
# shot lock not given within 5 minutes) must not read the PREVIOUS run's
# [AUDIT] line from a left-over audit.log (QA 2026-12-09: a route V
# "demo" result was the "short" run's), nor another agent's.
OUT="audit-run-$$"
LOG="$ROOT/.shots/$OUT.log"
rm -f "$JSON" "$LOG" "$ROOT/.shots/$OUT.png"

# shellcheck disable=SC2086  # PARAMS is a list of key=value words
shot_out="$(bash "$ROOT/tools/shot.sh" --out "$OUT" $TIMEOUT_ARGS "$VIEW" audit=1 $PARAMS 2>&1)"
shot_rc=$?
[ -f "$ROOT/.shots/$OUT.png" ] && mv -f "$ROOT/.shots/$OUT.png" "$ROOT/.shots/audit.png"
if [ -f "$LOG" ]; then
	mv -f "$LOG" "$ROOT/.shots/audit.log"
	LOG="$ROOT/.shots/audit.log"
fi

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
