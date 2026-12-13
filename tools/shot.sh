#!/bin/bash
# Headless-Chrome screenshots of the running dev server (owner: qa-verifier; carried over from VR BioLab).
#
# Usage:
#   bash tools/shot.sh [--label <name>] [--timeout <ms>] <target> [key=value ...]
#   bash tools/shot.sh --publish <png> <dest.jpg>
#   bash tools/shot.sh --list
#
#   <target>   one view name (seat, hero, ... see --list), or
#              set:seat | set:cockpit | all      capture a group, or
#              xr                                enter the emulated XR session (IWER) and capture the
#                                                headset frame; same as the key xr=1, or
#              plain                             the app with NO dev parameter (what a student loads), or
#              key=value ...                     no view; e.g. part=Cockpit_Console az=90 el=20
#   key=value  extra dev parameters (src/dev/params.js): eye=1.1 press=start hand=left clay=1
#              tone=aces exposure=1 fov=40 frames=60 audit=1 fps=1; values may hold
#              A-Za-z0-9 . , _ : - (e.g. dev=play skips=S0-04,S1-05)
#              dev=play pages=1: one extra capture of every page the playthrough shows
#              (.shots/<name>--<NN>-<step>-p<page>[-what].png; src/dev/page-capture.js)
#   --label    file prefix, default "cur"; use e.g. before / after to keep sets apart
#   --timeout  real milliseconds to wait for the page's [SHOT_READY] line (default 45000)
#   --out      exact file base name instead of <label>-<view>-... (one capture only)
#   --publish  downsize a PNG to a 960 px wide JPEG (for docs/research/evidence or baseline)
#
# Output:  .shots/<label>-<view>[-key_value...].png  and  .log ("<kind><TAB><text>" per console event)
# Prints:  one "OK"/"FAIL" line per capture, the [SHOT_READY] JSON and any console errors.
# Exit:    0 only if every capture produced a PNG, reported [SHOT_READY] and logged no error.
#          2 = usage error. "plain" never prints [SHOT_READY]; it must instead have a canvas
#          and a dismissed loading overlay (the app started and rendered a frame).
# How:     tools/cdp-shot.js drives Chrome over the DevTools pipe in REAL time (the plain
#          "--screenshot --virtual-time-budget" command renders only 5-9 frames, see that file).
# Seed:    Math.random is seeded (SHOT_SEED=1 by default, SHOT_SEED=off to disable) so anything
#          the app randomises lands in the same place on every capture.
# Network: every request of the page and of its workers is watched (tools/cdp-shot.js). FAIL on
#          a request to any host but localhost ("external network request"), on an HTTP status
#          >= 400 ("a file of the app is missing") and on a request that did not complete.
#          Chrome also has no access to the internet (only localhost resolves); SHOT_ONLINE=1
#          lifts that block, the external-request FAIL stays.
#          Not covered: a request made after the capture (later than [SHOT_READY]).
# Limits:  one Chrome at a time (lock in .claude/state/shot.lock); each run gets its own
#          temporary --user-data-dir, removed afterwards; .shots/ is pruned to the newest 240
#          files (120 captures). Evidence a task cites must be published (--publish) to
#          docs/research/evidence/, .shots/ is scratch.

. "$(CDPATH= cd -- "$(dirname "$0")" > /dev/null 2>&1 && pwd)/env.sh" || exit 1
[ -f "$ROOT/package.json" ] || { echo "shot.sh: repo root not found (ROOT='$ROOT')"; exit 1; }

# Keep these two lists in step with VIEW_SETS in src/dev/debug-views.js.
SET_SEAT="seat seat-low seat-high"
SET_COCKPIT="hero front side top console"
OTHER_VIEWS="xr"
# Keep in step with src/dev/params.js: an unknown key would be ignored silently by the page.
# (xrinfo=1 = headset read-out, src/dev/xr-info.js; use it with the xr view. That capture takes about
# 20 s: a settle wait, two 3 s timing windows 10 s apart; it writes one hello and two xrinfo files
# into .claude/state/device-reports/. fps=1 writes one hello file.)
# (dev=sweep = instance sweep, src/dev/sweep.js, with its keys run k rate scale only secs fault; use it
# with the xr view and a --timeout longer than the run: 330000 for run 1 or run 2, 90000 for
# only=tiers. It writes one hello and one sweep file per stage.)
# preview / u01 / route / s3 / pause: the lesson link presets (src/lesson/route.js; T-006 / T-007), so a
# desktop or XR capture of the student page can show the preview scenes and the Update 01 room.
KNOWN_KEYS=" view part az el fov eye xr press hand clay tone exposure audit frames fps xrinfo dev run k rate scale only secs fault preview u01 route s3 pause "

SHOTS="$ROOT/.shots"
LOCK="$ROOT/.claude/state/shot.lock"
LABEL="cur"
TIMEOUT_MS=45000   # real time allowed for the page to report [SHOT_READY]
KEEP=240
OUT_NAME=""        # --out: fixed file base name (single capture only; used by tools/audit.sh)
# A fixed seed makes two captures of the same code pixel-comparable once the scenes randomise
# cell positions. SHOT_SEED=off gives the app its real randomness back.
SHOT_SEED="${SHOT_SEED:-1}"
SEED_ARGS=""
case "$SHOT_SEED" in
	off) ;;
	'' | *[!0-9]*) echo "SHOT_SEED must be a number or 'off'"; exit 2 ;;
	*) SEED_ARGS="--seed $SHOT_SEED" ;;
esac
OFFLINE_ARGS="--offline 1"
[ "${SHOT_ONLINE:-0}" = "1" ] && OFFLINE_ARGS=""
TAB="$(printf '\t')"

usage() {
	sed -n '2,40p' "$0" | sed 's/^# \{0,1\}//'
}

publish() {
	local src="$1" dest="$2"
	[ -f "$src" ] || { echo "publish: no such file: $src"; return 1; }
	[ -n "$dest" ] || { echo "publish: destination missing"; return 2; }
	mkdir -p "$(dirname "$dest")" || return 1
	sips -s format jpeg -s formatOptions 82 --resampleWidth 960 "$src" --out "$dest" > /dev/null 2>&1 \
		|| { echo "publish: sips failed for $src"; return 1; }
	echo "published $dest ($(wc -c < "$dest" | tr -d ' ') bytes)"
}

# ── Lock: one headless Chrome at a time (8 GB machine, several agents) ──
HAVE_LOCK=0
TMP_PROFILE=""
cleanup() {
	[ -n "$TMP_PROFILE" ] && [ -d "$TMP_PROFILE" ] && rm -rf "$TMP_PROFILE"
	[ $HAVE_LOCK -eq 1 ] && rm -rf "$LOCK"
}
trap cleanup EXIT
trap 'cleanup; exit 130' INT TERM

acquire_lock() {
	local waited=0 owner
	while ! mkdir "$LOCK" 2>/dev/null; do
		owner="$(cat "$LOCK/pid" 2>/dev/null)"
		if [ -n "$owner" ] && ! kill -0 "$owner" 2>/dev/null; then
			rm -rf "$LOCK"   # stale lock: its shell is gone
			continue
		fi
		if [ $waited -ge 300 ]; then
			echo "shot.sh: another capture (pid ${owner:-?}) has held $LOCK for 5 minutes - giving up"
			return 1
		fi
		sleep 2
		waited=$((waited + 2))
	done
	echo $$ > "$LOCK/pid"
	HAVE_LOCK=1
}

ensure_server() {
	if bash "$ROOT/tools/dev.sh" status > /dev/null 2>&1; then return 0; fi
	echo "dev server is down - starting it (tools/dev.sh start)"
	bash "$ROOT/tools/dev.sh" start
}

sanitize() {
	printf '%s' "$1" | tr -c 'A-Za-z0-9._-' '_'
}

# capture <view-or-empty> [key=value ...]   -> returns 0 ok, 1 failed
capture() {
	local view="$1"; shift
	local name="$LABEL" query="" kv key value png log rc waited ready errors warnings network need_ready=1
	local started="" missing=""

	if [ "$view" = "plain" ]; then
		name="$name-plain"
		need_ready=0
	else
		query="shot=1"
		if [ "$view" = "xr" ]; then
			name="$name-xr"
			query="$query&xr=1"
		elif [ -n "$view" ]; then
			name="$name-$(sanitize "$view")"
			query="$query&view=$view"
		fi
		for kv in "$@"; do
			key="${kv%%=*}"
			value="${kv#*=}"
			case "$kv" in
				*=*) ;;
				*) echo "FAIL $name: parameter '$kv' is not key=value"; return 1 ;;
			esac
			case "$key$value" in
				*[!A-Za-z0-9.,_:-]*) echo "FAIL $name: parameter '$kv' has characters outside A-Za-z0-9.,_:-"; return 1 ;;
			esac
			# A dev scene (dev=<name>, src/dev/scene-<name>.js) reads its own
			# options from params.query, so with dev= any key is passed through.
			case " $* " in
				*" dev="*) ;;
				*)
					case "$KNOWN_KEYS" in
						*" $key "*) ;;
						*) echo "FAIL $name: unknown parameter '$key' (known:$KNOWN_KEYS; any key with dev=<scene>)"; return 1 ;;
					esac ;;
			esac
			name="$name-$(sanitize "$key")_$(sanitize "$value")"
			query="$query&$key=$value"
		done
	fi
	[ -n "$OUT_NAME" ] && name="$OUT_NAME"
	png="$SHOTS/$name.png"
	log="$SHOTS/$name.log"
	rm -f "$png" "$log"

	TMP_PROFILE="$(mktemp -d "${TMPDIR:-/tmp}/vrarterylab-shot.XXXXXX")" || { echo "FAIL $name: mktemp"; return 1; }
	local t0=$SECONDS
	if [ $need_ready -eq 1 ]; then
		node "$ROOT/tools/cdp-shot.js" --chrome "$CHROME" --profile "$TMP_PROFILE" --url "$DEV_URL/?$query" \
			--png "$png" --log "$log" --wait-for '[SHOT_READY]' --timeout "$TIMEOUT_MS" $SEED_ARGS $OFFLINE_ARGS
	else
		node "$ROOT/tools/cdp-shot.js" --chrome "$CHROME" --profile "$TMP_PROFILE" --url "$DEV_URL/" \
			--png "$png" --log "$log" --timeout "$TIMEOUT_MS" $SEED_ARGS $OFFLINE_ARGS \
			--eval '({ canvas: !!document.querySelector("canvas"), overlayGone: !document.querySelector("#loading-overlay:not(.hidden)") })'
	fi
	rc=$?
	waited=$((SECONDS - t0))
	rm -rf "$TMP_PROFILE"
	TMP_PROFILE=""
	[ -f "$log" ] || : > "$log"

	# Log lines are "<kind><TAB><text>" (see tools/cdp-shot.js).
	ready="$(grep -a -m 1 "^log${TAB}\[SHOT_READY\] " "$log" | sed 's/^.*\[SHOT_READY\] //')"
	# The dev server reports another file's compile errors to every open page
	# ("[webpack-dev-server] ... Reload prevented"): the page keeps the bundle
	# it loaded, so these are listed, not counted as errors of the page.
	errors="$(grep -a -E "^(error|exception)${TAB}" "$log" | grep -a -v "^error${TAB}\[webpack-dev-server\]" | cut -c1-400)"
	local devserver
	devserver="$(grep -a -c "^error${TAB}\[webpack-dev-server\]" "$log")"
	warnings="$(grep -a -c "^warning${TAB}" "$log")"
	network="$(grep -a -c "^network${TAB}" "$log")"

	local fail=""
	[ -s "$png" ] || fail="no screenshot written (driver exit $rc)"
	[ -z "$fail" ] && [ $rc -eq 3 ] && fail="$(grep -a "^driver${TAB}" "$log" | tail -n 1 | cut -f2)"
	[ -z "$fail" ] && [ $rc -ne 0 ] && fail="capture driver exit $rc"
	[ -z "$fail" ] && [ $need_ready -eq 1 ] && [ -z "$ready" ] && fail="page never reported [SHOT_READY]"
	if [ -z "$fail" ] && [ $need_ready -eq 0 ]; then
		started="$(grep -a -m 1 "^eval${TAB}" "$log" | cut -f2)"
		case "$started" in
			*'"canvas":true'*'"overlayGone":true'*) ;;
			*) fail="the app did not start (no canvas, or the loading overlay never went away: ${started:-no answer})" ;;
		esac
	fi
	[ -z "$fail" ] && [ -n "$errors" ] && fail="console errors"
	local external
	external="$(grep -a -E "^external${TAB}|ERR_NAME_NOT_RESOLVED" "$log" | cut -c1-300)"
	missing="$(grep -a -E "^(http|failed)${TAB}" "$log" | grep -a -v "ERR_NAME_NOT_RESOLVED" | cut -c1-300)"
	[ -z "$fail" ] && [ -n "$external" ] && fail="external network request (everything must be bundled)"
	[ -z "$fail" ] && [ -n "$missing" ] && fail="a file of the app is missing or did not load"
	case "$ready" in
		*'"ok":false'*) [ -z "$fail" ] && fail="dev boot reported ok:false (see notes / view.error); first at: $(printf '%s' "$ready" | grep -a -o '.\{0,160\}"ok":false' | head -n 1 | cut -c1-200)" ;;
	esac

	if [ -z "$fail" ]; then
		echo "OK   ${png#$ROOT/}  (${waited} s; console: $warnings warnings, $network network messages)"
	else
		echo "FAIL ${png#$ROOT/}: $fail  (log: ${log#$ROOT/})"
	fi
	[ -n "$ready" ] && echo "     [SHOT_READY] $ready"
	[ -n "$errors" ] && printf '%s\n' "$errors" | sed 's/^/     /'
	[ -n "$external" ] && printf '%s\n' "$external" | sed 's/^/     /'
	[ -n "$missing" ] && printf '%s\n' "$missing" | sed 's/^/     /'
	[ "$devserver" -gt 0 ] && echo "     note: $devserver dev-server compile message(s) during the capture (a file changed on disk; the page kept the bundle it loaded): $(grep -a -m 1 "^error${TAB}\[webpack-dev-server\] ERROR" "$log" | cut -c1-200)"
	local takes
	takes="$(grep -a -c "^take${TAB}" "$log")"
	[ "$takes" -gt 0 ] && echo "     $takes mid-run capture(s): ${png%.png}--<name>.png"
	[ -z "$fail" ]
}

prune() {
	# Newest $KEEP files stay. File names are generated by sanitize(), so no spaces.
	local old
	old="$(cd "$SHOTS" && ls -t 2>/dev/null | tail -n +$((KEEP + 1)))"
	# Files only: a folder someone keeps in .shots/ is left alone (it printed "rm: ... is a directory").
	[ -n "$old" ] && (cd "$SHOTS" && printf '%s\n' "$old" | while IFS= read -r f; do [ -f "$f" ] && rm -f -- "$f"; done)
	:
}

# ── Arguments ────────────────────────────────────────────────────────────
while [ $# -gt 0 ]; do
	case "$1" in
		--label) LABEL="$(sanitize "$2")"; [ -n "$LABEL" ] || { usage; exit 2; }; shift 2 ;;
		--timeout)
			case "$2" in '' | *[!0-9]*) echo "--timeout needs milliseconds"; exit 2 ;; esac
			TIMEOUT_MS="$2"; shift 2 ;;
		--out) OUT_NAME="$(sanitize "$2")"; [ -n "$OUT_NAME" ] || { usage; exit 2; }; shift 2 ;;
		--publish) publish "$2" "$3"; exit $? ;;
		--list)
			echo "seat:    $SET_SEAT"
			echo "cockpit: $SET_COCKPIT"
			echo "other:   $OTHER_VIEWS plain"
			exit 0 ;;
		-h | --help) usage; exit 0 ;;
		--*) echo "unknown option $1"; usage; exit 2 ;;
		*) break ;;
	esac
done
[ $# -ge 1 ] || { usage; exit 2; }

TARGET="$1"
case "$TARGET" in
	*=*) TARGET="" ;;      # only key=value pairs: no view= in the URL
	*) shift ;;
esac

case "$TARGET" in
	set:seat) VIEWS="$SET_SEAT" ;;
	set:cockpit) VIEWS="$SET_COCKPIT" ;;
	all) VIEWS="$SET_SEAT $SET_COCKPIT $OTHER_VIEWS" ;;
	set:*) echo "unknown set '$TARGET' (set:seat, set:cockpit, all)"; exit 2 ;;
	*) VIEWS="$TARGET" ;;
esac

if [ ! -x "$CHROME" ]; then
	echo "shot.sh: Chrome not found at $CHROME"
	exit 1
fi
mkdir -p "$SHOTS" || exit 1
ensure_server || { echo "shot.sh: dev server is not answering at $DEV_URL"; exit 1; }
acquire_lock || exit 1

FAILED=0
COUNT=0
if [ -z "$VIEWS" ]; then
	capture "" "$@" || FAILED=$((FAILED + 1))
	COUNT=1
else
	for v in $VIEWS; do
		capture "$v" "$@" || FAILED=$((FAILED + 1))
		COUNT=$((COUNT + 1))
	done
fi
prune

if [ $COUNT -gt 1 ] || [ $FAILED -gt 0 ]; then
	echo "$((COUNT - FAILED))/$COUNT captures ok"
fi
[ $FAILED -eq 0 ]
