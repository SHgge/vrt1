#!/bin/bash
# Shared environment. SOURCE this file (bash or zsh): source tools/env.sh
# Sets ROOT, puts node on PATH, exports CHROME / DEV_PORT / DEV_URL, creates .claude/state.
# Safe to source twice. Never calls exit and never changes shell options.

_env_src="${BASH_SOURCE[0]:-$0}"
# "CDPATH= cd ... >/dev/null": a user CDPATH must not redirect the cd or add output.
ROOT="$(CDPATH= cd -- "$(dirname "$_env_src")/.." > /dev/null 2>&1 && pwd)"
export ROOT

# Node is not on PATH on this machine: use the newest ~/.local/opt/node-v*/bin.
if ! command -v node >/dev/null 2>&1; then
	_env_node="$(find "$HOME/.local/opt" -maxdepth 2 -type d -path '*/node-v*/bin' 2>/dev/null | sort -V | tail -1)"
	if [ -n "$_env_node" ] && [ -x "$_env_node/node" ]; then
		PATH="$_env_node:$PATH"
	fi
fi
export PATH

export CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
# DEV_PORT can be overridden (e.g. DEV_PORT=8099) to run a second, throwaway server.
export DEV_PORT="${DEV_PORT:-8081}"
export DEV_URL="https://localhost:$DEV_PORT"

[ -d "$ROOT/.claude/state" ] || mkdir -p "$ROOT/.claude/state"
unset _env_src _env_node
:
