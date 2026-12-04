#!/bin/bash
# Dev server wrapper.  Usage: bash tools/dev.sh start | stop [--force] | status
#   status  line 1 is exactly "up" or "down" (HTTP 200 from $DEV_URL/); exit 0 if up, 1 if down;
#           also prints the LAN address to open on the headset
#   start   no-op if already up; else nohup "npm run dev", wait <=60 s for HTTP 200
#   stop    kills only the server recorded in .claude/state/dev.pid (and its children);
#           a server started some other way is left alone unless --force is given
# State: .claude/state/dev.pid (pid + start time), .claude/state/dev.log
#        (suffix -<port> when DEV_PORT != 8081)

. "$(CDPATH= cd -- "$(dirname "$0")" > /dev/null 2>&1 && pwd)/env.sh" || exit 1
[ -f "$ROOT/package.json" ] || { echo "dev.sh: repo root not found (ROOT='$ROOT')"; exit 1; }
case "$DEV_PORT" in
	'' | *[!0-9]*) echo "dev.sh: DEV_PORT must be a number (got '$DEV_PORT')"; exit 2 ;;
esac

SFX=""
[ "$DEV_PORT" != "8081" ] && SFX="-$DEV_PORT"
PIDFILE="$ROOT/.claude/state/dev$SFX.pid"
LOG="$ROOT/.claude/state/dev$SFX.log"

is_up() {
	[ "$(curl -ks -m 3 -o /dev/null -w '%{http_code}' "$DEV_URL/" 2>/dev/null)" = "200" ]
}

# Address of this machine on the network the default route uses (Wi-Fi), for the headset.
lan_url() {
	local dev ip
	dev="$(route -n get default 2>/dev/null | awk '/interface:/{print $2}')"
	[ -n "$dev" ] && ip="$(ipconfig getifaddr "$dev" 2>/dev/null)"
	if [ -n "$ip" ]; then
		echo "headset: https://$ip:$DEV_PORT/  (same Wi-Fi; accept the certificate warning)"
	else
		echo "headset: no LAN address found (is Wi-Fi connected?)"
	fi
}

# Pids LISTENING on the port. (Plain "lsof -ti tcp:PORT" also returns clients, e.g. Chrome.)
listeners() {
	lsof -nP -iTCP:"$DEV_PORT" -sTCP:LISTEN -t 2>/dev/null | sort -u | tr '\n' ' ' | sed 's/ *$//'
}

# Start time of a pid (locale/timezone independent); empty if the process is gone.
proc_start() {
	LC_ALL=C TZ=UTC ps -o lstart= -p "$1" 2>/dev/null | sed 's/^ *//; s/ *$//'
}

# Pid file = line 1 pid, line 2 its start time. Prints the pid only if that exact process is
# still alive: a pid reused by another process (stale file, reboot) never counts as ours.
own_pid() {
	local p="" s=""
	[ -f "$PIDFILE" ] || return 1
	{
		IFS= read -r p
		IFS= read -r s
	} < "$PIDFILE"
	case "$p" in
		'' | 0 | *[!0-9]*) return 1 ;;
	esac
	[ -n "$s" ] || return 1
	kill -0 "$p" 2>/dev/null || return 1
	[ "$(proc_start "$p")" = "$s" ] || return 1
	echo "$p"
}

# Prints a pid and all of its descendants.
tree_pids() {
	local c
	echo "$1"
	for c in $(pgrep -P "$1" 2>/dev/null); do tree_pids "$c"; done
}

# TERM the given pids, wait up to 5 s, then KILL whatever is left.
kill_pids() {
	local i p left
	kill "$@" 2>/dev/null
	for i in 1 2 3 4 5 6 7 8 9 10; do
		left=""
		for p in "$@"; do kill -0 "$p" 2>/dev/null && left="$left $p"; done
		[ -z "$left" ] && return 0
		sleep 0.5
	done
	kill -9 $left 2>/dev/null
}

cmd_status() {
	local up=1 pid l
	if is_up; then up=0; echo "up"; else echo "down"; fi
	echo "url: $DEV_URL"
	if pid="$(own_pid)"; then
		echo "dev.sh pid: $pid (log: ${LOG#$ROOT/})"
	else
		echo "dev.sh pid: none (no live process in ${PIDFILE#$ROOT/})"
	fi
	l="$(listeners)"
	echo "listening on $DEV_PORT: ${l:-none}"
	lan_url
	return $up
}

cmd_start() {
	local pid l t
	if is_up; then
		echo "already up at $DEV_URL (listening pid: $(listeners)) - not starting a second server"
		return 0
	fi
	if pid="$(own_pid)"; then
		echo "dev.sh server (pid $pid) is running but not answering yet - waiting"
	else
		l="$(listeners)"
		if [ -n "$l" ]; then
			echo "port $DEV_PORT is held by pid $l (not started by dev.sh) but $DEV_URL/ is not answering 200 - not starting"
			return 1
		fi
		if ! command -v npm >/dev/null 2>&1; then
			echo "npm not found (expected under ~/.local/opt/node-v*/bin)"
			return 1
		fi
		cd "$ROOT" || return 1
		if [ "$DEV_PORT" = "8081" ]; then
			nohup npm run dev > "$LOG" 2>&1 < /dev/null &
		else
			nohup npm run dev -- --port "$DEV_PORT" > "$LOG" 2>&1 < /dev/null &
		fi
		pid=$!
		printf '%s\n%s\n' "$pid" "$(proc_start "$pid")" > "$PIDFILE"
		echo "started npm run dev (pid $pid), log ${LOG#$ROOT/}"
	fi
	t=$SECONDS
	while [ $((SECONDS - t)) -lt 60 ]; do
		if is_up; then
			echo "up at $DEV_URL after $((SECONDS - t)) s"
			lan_url
			return 0
		fi
		kill -0 "$pid" 2>/dev/null || break
		sleep 1
	done
	if kill -0 "$pid" 2>/dev/null; then
		echo "FAILED: no HTTP 200 from $DEV_URL/ within 60 s (pid $pid left running; 'bash tools/dev.sh stop' kills it)"
	else
		echo "FAILED: dev server process $pid exited"
		rm -f "$PIDFILE"
	fi
	echo "--- tail of ${LOG#$ROOT/} ---"
	tail -n 25 "$LOG" 2>/dev/null
	return 1
}

cmd_stop() {
	local pid pids l
	if pid="$(own_pid)"; then
		pids="$(tree_pids "$pid" | tr '\n' ' ')"
		kill_pids $pids
		echo "stopped dev.sh server (pids: $pids)"
	fi
	rm -f "$PIDFILE"
	l="$(listeners)"
	if [ -z "$l" ]; then
		[ -n "$pid" ] || echo "not running (nothing listening on $DEV_PORT)"
		return 0
	fi
	if [ "$1" = "--force" ]; then
		kill_pids $l
		echo "force-stopped pid(s) listening on $DEV_PORT: $l"
		return 0
	fi
	echo "a server is listening on $DEV_PORT (pid $l) but was not started by dev.sh - left alone."
	echo "To kill it anyway: bash tools/dev.sh stop --force"
	return 1
}

case "$1" in
	status) cmd_status ;;
	start) cmd_start ;;
	stop) cmd_stop "$2" ;;
	*)
		echo "usage: bash tools/dev.sh start | stop [--force] | status"
		exit 2
		;;
esac
