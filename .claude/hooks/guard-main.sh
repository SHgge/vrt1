#!/bin/bash
# PreToolUse(Bash) hook: protects main (it auto-deploys). Blocks with exit 2 + one stderr line:
#   - git commit / merge / rebase / cherry-pick / revert while the branch is main
#   - git push that targets main (explicit refspec, --all/--mirror, or the default push from main)
#   - creating, moving or deleting the local branch main without a commit: git branch [-f|-m] main,
#     git update-ref refs/heads/main, git fetch <remote> <src>:main, git worktree add <dir> main
#   - gh pr merge (the owner merges releases)
# Follows "cd x", "git -C x" and "git switch/checkout <branch>" inside the same command line.
# Commits in a different repository (scratch clone, git init) are not blocked; pushes are checked everywhere.
# An accident guard, not a security boundary: git aliases, scripts and $variables are not resolved.
# Everything else, and any internal error, exits 0.
# GUARD_BRANCH_OVERRIDE=<branch> fakes the current branch (for tests only).
PATH="$PATH:/usr/bin:/bin:/usr/local/bin:/opt/homebrew/bin"
LC_ALL=C
ROOT="$(cd "$(dirname "$0")/../.." 2>/dev/null && pwd)"
[ -n "$ROOT" ] || exit 0

INPUT=""
[ -t 0 ] || INPUT="$(cat 2>/dev/null)"
if command -v jq >/dev/null 2>&1; then
	CMD="$(printf '%s' "$INPUT" | jq -r '.tool_input.command // empty' 2>/dev/null)"
	DIR="$(printf '%s' "$INPUT" | jq -r '.cwd // empty' 2>/dev/null)"
else
	# No jq: take the "command" string with sed and undo the common JSON escapes.
	flat="$(printf '%s' "$INPUT" | tr '\n' ' ')"
	CMD="$(printf '%s' "$flat" | sed -E -n 's/.*"command"[[:space:]]*:[[:space:]]*"(([^"\\]|\\.)*)".*/\1/p')"
	DIR="$(printf '%s' "$flat" | sed -E -n 's/.*"cwd"[[:space:]]*:[[:space:]]*"(([^"\\]|\\.)*)".*/\1/p')"
	SOH=$'\001'; NL=$'\n'; BS='\'; DQ='"'
	CMD=${CMD//\\\\/$SOH}; CMD=${CMD//\\n/$NL}; CMD=${CMD//\\t/ }; CMD=${CMD//\\\"/$DQ}; CMD=${CMD//$SOH/$BS}
fi
[ -d "$DIR" ] || DIR="$ROOT"

# Cheap exit for the vast majority of Bash calls.
case "$CMD" in *git*|*gh*) ;; *) exit 0 ;; esac
case "$CMD" in *commit*|*merge*|*rebase*|*cherry-pick*|*revert*|*push*|*branch*|*update-ref*|*fetch*|*worktree*) ;; *) exit 0 ;; esac

# Drop heredoc bodies (commit messages etc.) so their text is never parsed as commands.
# A "body" whose delimiter line never comes was not a heredoc (e.g. "a << b" in quotes): keep it.
CMD="$(printf '%s\n' "$CMD" | awk '
	hd != "" { t = $0; sub(/^[ \t]+/, "", t); if (t == hd) { hd = ""; buf = "" } else buf = buf $0 "\n"; next }
	{
		print
		l = $0; gsub(/<<</, "", l)
		if (match(l, /<<-?[ \t]*[\047"\\]?[A-Za-z_][A-Za-z0-9_.-]*/)) {
			hd = substr(l, RSTART, RLENGTH); sub(/^<<-?[ \t]*[\047"\\]?/, "", hd); buf = ""
		}
	}
	END { if (hd != "") printf "%s", buf }' 2>/dev/null)"

SW=""  # branch selected by "git switch/checkout" earlier in the same command line
PV=""  # the branch that switch left, for a later "git switch -"

deny() {
	echo "guard-main: BLOCKED ($1). main auto-deploys to GitHub Pages: never commit on or push to main. Work on dev (git switch dev) and commit there." >&2
	exit 2
}

cur_branch() {  # $1 = directory the git command runs in
	if [ -n "$SW" ]; then printf '%s' "$SW"
	elif [ -n "${GUARD_BRANCH_OVERRIDE:-}" ]; then printf '%s' "$GUARD_BRANCH_OVERRIDE"
	else git -C "$1" symbolic-ref --short -q HEAD 2>/dev/null
	fi
}

other_repo() {  # $1 = directory; true only when it is provably inside a different repository
	local a b
	a="$(git -C "$ROOT" rev-parse --git-common-dir 2>/dev/null)" || return 1
	b="$(git -C "$1" rev-parse --git-common-dir 2>/dev/null)" || return 1
	a="$(cd "$ROOT" 2>/dev/null && cd "$a" 2>/dev/null && pwd -P)"
	b="$(cd "$1" 2>/dev/null && cd "$b" 2>/dev/null && pwd -P)"
	[ -n "$a" ] && [ -n "$b" ] && [ "$a" != "$b" ]
}

resolve_dir() {  # $1 = base dir, $2 = path as written; prints the directory if it exists
	local p="$2"
	case "$p" in
		/*) ;;
		"~"*) p="$HOME${p#\~}" ;;
		*) p="$1/$p" ;;
	esac
	[ -d "$p" ] && printf '%s' "$p"
}

# check: inspects one simple command, whose words are in W[].
check() {
	local i=0 n=${#W[@]} w="" d="$DIR" sub="" br t j=0
	while [ $i -lt $n ]; do  # skip shell keywords and wrappers
		w="${W[$i]}"
		case "$w" in
			if|then|else|elif|do|while|until|'!'|'{'|time|command|builtin|exec|nohup|sudo|env) ;;
			[A-Za-z_]*=*|-*) ;;  # VAR=value prefixes, and options of the wrappers above (env -i, time -p)
			timeout|gtimeout|nice|caffeinate|xargs|stdbuf)  # wrappers with own arguments: jump to "git"
				j=$((i + 1))
				while [ $j -lt $n ]; do case "${W[$j]}" in git|*/git) break ;; esac; j=$((j + 1)); done
				[ $j -lt $n ] || return 0
				i=$j; w="${W[$i]}"; break ;;
			*) break ;;
		esac
		i=$((i + 1))
	done
	[ $i -lt $n ] || return 0

	case "$w" in
		cd|pushd)
			t="$(resolve_dir "$DIR" "${W[$((i + 1))]}")"
			[ -n "$t" ] && { DIR="$t"; SW=""; PV=""; }
			return 0 ;;
		bash|sh|zsh|*/bash|*/sh|*/zsh)
			while [ $((i + 1)) -lt $n ]; do
				i=$((i + 1))
				case "${W[$i]}" in -c|-[a-z]*c) t="${W[$((i + 1))]}"; scan "$t"; return 0 ;; esac
			done
			return 0 ;;
		eval)
			t="${W[*]:$((i + 1))}"; scan "$t"; return 0 ;;
		gh|*/gh)
			[ "${W[$((i + 1))]}" = pr ] && [ "${W[$((i + 2))]}" = merge ] && deny "gh pr merge: the owner merges releases into main"
			return 0 ;;
		git|*/git) ;;
		*) return 0 ;;
	esac

	i=$((i + 1))
	while [ $i -lt $n ]; do  # git's own options, up to the subcommand
		w="${W[$i]}"
		case "$w" in
			-C) i=$((i + 1)); t="$(resolve_dir "$d" "${W[$i]}")"; [ -n "$t" ] && d="$t" ;;
			-c|--git-dir|--work-tree|--namespace|--config-env) i=$((i + 1)) ;;
			-*) ;;
			*) sub="$w"; break ;;
		esac
		i=$((i + 1))
	done
	j=$((i + 1))

	case "$sub" in
		commit|merge|rebase|cherry-pick|revert)
			if [ "$sub" != commit ]; then  # backing out of a half-done operation is always allowed
				for w in "${W[@]:$j}"; do case "$w" in --abort|--quit) return 0 ;; esac; done
			fi
			# A commit on another repository's main (scratch clone, git init) cannot deploy anything.
			[ "$(cur_branch "$d")" = main ] && ! other_repo "$d" && deny "git $sub while on main"
			;;
		switch|checkout)
			local nb="" cnt=0 old
			old="$(cur_branch "$d")"
			while [ $j -lt $n ]; do
				w="${W[$j]}"
				case "$w" in
					--) cnt=9; break ;;  # paths follow: not a branch switch
					-c|-C|-b|-B|--create|--force-create|--orphan) nb="${W[$((j + 1))]}"; cnt=-1; break ;;
					-) nb="${PV:-$(git -C "$d" rev-parse --abbrev-ref '@{-1}' 2>/dev/null)}"; cnt=-1; break ;;
					-*) ;;
					*) cnt=$((cnt + 1)); [ $cnt = 1 ] && nb="$w" ;;
				esac
				j=$((j + 1))
			done
			if [ $cnt = -1 ]; then [ -n "$nb" ] && { SW="$nb"; PV="$old"; }
			elif [ $cnt = 1 ]; then
				if [ "$nb" = main ] || git -C "$d" show-ref --verify -q "refs/heads/$nb" 2>/dev/null; then SW="$nb"; PV="$old"; fi
			fi
			;;
		push)
			local pos=0 explicit=0 dst
			while [ $j -lt $n ]; do
				w="${W[$j]}"
				case "$w" in
					--all|--mirror|--branches) deny "git push $w also pushes main" ;;
					--repo) j=$((j + 1)); [ $pos = 0 ] && pos=1 ;;  # --repo names the remote: what follows are refspecs
					--repo=*) [ $pos = 0 ] && pos=1 ;;
					-o|--push-option|--receive-pack|--exec) j=$((j + 1)) ;;
					-*) ;;
					*)
						pos=$((pos + 1))
						if [ $pos -gt 1 ]; then  # first positional is the remote, the rest are refspecs
							explicit=1
							dst="${w#+}"
							[ "$dst" = : ] && deny "git push with the matching refspec ':' also pushes main"
							case "$dst" in *:*) dst="${dst##*:}" ;; esac
							dst="${dst#refs/heads/}"
							case "$dst" in
								HEAD|@|*'$'*) dst="$(cur_branch "$d")" ;;  # a $variable / $(...) refspec counts as the current branch
								*'*'*) case main in $dst) deny "git push refspec $w also pushes main" ;; esac ;;
							esac
							[ "$dst" = main ] && deny "git push to main"
						fi ;;
				esac
				j=$((j + 1))
			done
			if [ $explicit = 0 ]; then
				br="$(cur_branch "$d")"
				[ "$br" = main ] && deny "git push from main without an explicit non-main refspec"
				# On another branch the default push can still reach main through configuration.
				case "$(git -C "$d" rev-parse --abbrev-ref "${br}@{push}" 2>/dev/null)" in
					*/main) deny "the push target of $br is main" ;;
				esac
				[ "$(git -C "$d" config --get push.default 2>/dev/null)" = matching ] && deny "push.default=matching also pushes main"
			fi
			;;
		branch)
			# main is created by the owner with the first release, never by an agent.
			local first="" move=0 list=0 any=0
			for w in "${W[@]:$j}"; do
				case "$w" in
					-l|--list|--contains|--no-contains|--merged|--no-merged|--show-current|--points-at) list=1 ;;
					-m|-M|-c|-C|--move|--copy) move=1 ;;
					-*) ;;
					*) [ -z "$first" ] && first="$w"; [ "$w" = main ] && any=1 ;;
				esac
			done
			if [ $list = 0 ] && ! other_repo "$d"; then
				[ "$first" = main ] && deny "git branch creating, moving or deleting main"
				[ $move = 1 ] && [ $any = 1 ] && deny "git branch renaming or copying to main"
			fi
			;;
		update-ref)
			if ! other_repo "$d"; then
				for w in "${W[@]:$j}"; do [ "$w" = refs/heads/main ] && deny "git update-ref on refs/heads/main"; done
			fi
			;;
		fetch|pull)
			if ! other_repo "$d"; then
				for w in "${W[@]:$j}"; do
					case "${w#+}" in *:main|*:refs/heads/main) deny "git $sub writing the local branch main" ;; esac
				done
			fi
			;;
		worktree)
			local adding=0
			for w in "${W[@]:$j}"; do
				[ "$w" = add ] && { adding=1; continue; }
				[ $adding = 1 ] && [ "$w" = main ] && ! other_repo "$d" && deny "git worktree add for main"
			done
			;;
	esac
	return 0
}

# scan: quote-aware split of a command line into simple commands; calls check for each.
# Separators: newline ; | & ( ) and backtick. Redirections are dropped.
flush_word() {
	[ $has = 1 ] || return 0
	if [ $skip = 1 ]; then skip=0
	elif [ $redir = 1 ]; then case "$word" in *[\<\>\&]) skip=1 ;; esac
	else W[${#W[@]}]="$word"
	fi
	word=""; has=0; redir=0
}
end_cmd() {
	flush_word; skip=0
	[ ${#W[@]} -gt 0 ] && check
	W=()
}
scan() {
	local s="$1" n i=0 c nx rest seg q="" word="" has=0 redir=0 skip=0
	n=${#s}
	W=()
	while [ $i -lt $n ]; do
		if [ -n "$q" ]; then  # inside quotes: take the whole literal run at once (long messages)
			rest=${s:$i}
			case "$q" in "'") seg=${rest%%\'*} ;; A) seg=${rest%%[\'\\]*} ;; *) seg=${rest%%[\"\\]*} ;; esac
			word="$word$seg"; i=$((i + ${#seg}))
		fi
		c="${s:$i:1}"; i=$((i + 1))
		if [ "$q" = "'" ]; then
			q=""
		elif [ "$q" = A ]; then  # $'...': a backslash escapes the next character
			if [ "$c" = \\ ]; then word="$word${s:$i:1}"; i=$((i + 1)); else q=""; fi
		elif [ "$q" = '"' ]; then
			case "$c" in
				\\)
					nx="${s:$i:1}"
					case "$nx" in '"'|\\|'$'|'`') word="$word$nx"; i=$((i + 1)) ;; *) word="$word$c" ;; esac ;;
				*) q="" ;;
			esac
		else
			case "$c" in
				"'"|'"')
					q="$c"; has=1
					case "$c$word" in "'"*'$') q=A; word="${word%?}" ;; esac ;;
				\\)
					nx="${s:$i:1}"; i=$((i + 1))
					[ "$nx" = $'\n' ] || { word="$word$nx"; has=1; } ;;
				' '|$'\t') flush_word ;;
				'#')
					if [ $has = 1 ]; then word="$word$c"
					else while [ $i -lt $n ] && [ "${s:$i:1}" != $'\n' ]; do i=$((i + 1)); done
					fi ;;
				'<'|'>')
					# "main>log": the word ends where the redirection starts, unless it is an fd number
					if [ $has = 1 ] && [ $redir = 0 ]; then case "$word" in *[!0-9]*) flush_word ;; esac; fi
					word="$word$c"; has=1; redir=1 ;;
				'&')
					case "$word" in *[\<\>]) nx='>' ;; *) nx="${s:$i:1}" ;; esac
					if [ "$nx" = '>' ]; then
						[ $redir = 0 ] && flush_word  # "main&>log"
						word="$word$c"; has=1; redir=1
					else end_cmd; fi ;;
				$'\n'|';'|'|'|'('|')'|'`') end_cmd ;;
				*) word="$word$c"; has=1 ;;
			esac
		fi
	done
	end_cmd
}

if [ ${#CMD} -ge 20000 ]; then  # too long for the plain-bash scanner: coarse answer instead
	[ "$(cur_branch "$DIR")" = main ] && deny "very long command that mentions git while on main; run the git step on its own"
	printf '%s\n' "$CMD" | grep -Eq 'git[^|;&]*[[:space:]]push[[:space:]][^|;&]*(main|--all|--mirror|--branches)' 2>/dev/null &&
		deny "very long command that seems to push to main; run the git step on its own"
	exit 0
fi
scan "$CMD"
exit 0
