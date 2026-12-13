#!/bin/bash
# Budget report: COUNTS against docs/agent/PERF_BUDGET.md D.5 (owner: quest-render-engineer, thresholds
# with qa-verifier; specification PERF_BUDGET G.6). It never claims a speed: frame time, GPU time and
# missed frames need the headset (`?fps=1`, the sweep, DEVICE_CHECKS).
#
# Usage:
#   bash tools/perf.sh [--state <id> | all] [--tier p25|p50|p100] [--seconds 20] [--settle 3]
#                      [--prod] [--json] [--save <file>] [--no-fail] [key=value ...]
#
#   --state     a D.5 state id (S0, S1-work, ...) or `shell` (the page as loaded; INFO for the per-state
#               limits). `all` (default) = shell plus every state the page offers a preset for.
#               A preset comes from the dev scene named by of=<scene>: its startDevScene result may hold
#               `perfStates: { '<id>': async () => boolean }` (src/dev/scene-budget.js).
#   --tier      population tier for the run (default: D.5 `default_tier`). The default tier is checked
#               against each state's `triangles_<tier>`; another tier against `tier_ceiling_triangles`
#               (the state rows are then INFO lines), as G.6 says.
#   --seconds   measured seconds per state, after the settle and the in-session warm-up (default 20)
#   --prod      also build production into .claude/state/perf-prod (dist/ is not touched) and check
#               main_chunk_bytes, main_chunk_gzip_bytes, student_js_bytes / student_js_gzip_bytes (main
#               chunk + its BOOT chunks), headset_path_bytes, lazy chunks reachable on the student path
#               that are not boot chunks (0) and copies of three.js in the main chunk (1). The chunk graph
#               comes from webpack's stats (.shots/perf-prod-stats.json): the student path is every chunk
#               reachable from the entry without entering an `emulator*`, `dev*` or `boot-preview*` chunk
#               (PERF_BUDGET E.1). `preview_chunk_off_student_path` names the preview chunk: async, its
#               entry modules in no student chunk, not in the student-JS sums; every state run also
#               checks that a page without `preview=1` never fetched it.
#               With the ROUTE V BUNDLE (webpack.config.cjs: a production build is `full` + `route-v`, the
#               latter under v/), the gate rows are the v/ files and the full bundle's main chunk has its own
#               rows; `--env nolean` builds (one bundle) are measured as before.
#   --json      print only the JSON
#   --save      also copy the JSON there
#   --no-fail   print and exit 0
#   key=value   extra URL parameters for the page, e.g. of=cells (the dev scene to measure)
#
# The page is loaded in emulated XR: ?shot=1&xr=1&dev=budget&state=..&secs=..[&tier=..][&key=value]
# (src/dev/scene-budget.js prints one `[PERF] <json>` line), one Chrome per state, through
# tools/cdp-shot.js, under the same lock as tools/shot.sh.
#
# Output: one line per check: PASS|FAIL|INFO|SKIP <state> <metric> <value> [<= <limit>] [- note]
#         last line: PERF GREEN|RED (<n> fail) - counts only; frame time is NOT measured here
#         JSON: .shots/perf.json; per state .shots/perf-<state>.json and .log; screenshot .shots/perf-<state>.png
# Exit:   0 green (or --no-fail) | 1 red | 2 usage | 3 the page did not reach a state / produced no [PERF]
#         (the driver's reason and the page's first errors are printed under that line)
# PERF_LOAD_MS (environment, default 180000): the page's load + warm-up allowance per state on top of
#         settle + seconds. Alone, the shell state's whole run took 71 s on 2026-12-13 (about 45 s of
#         load and warm-up), so the old 60 s left little room: with audits or shots of other sessions
#         running (a worktree does not share this tree's lock) the run hit the timeout: "no [PERF] line
#         (driver exit 3)" = cdp-shot.js timeout or page error, now printed.

. "$(CDPATH= cd -- "$(dirname "$0")" > /dev/null 2>&1 && pwd)/env.sh" || exit 3
[ -f "$ROOT/package.json" ] || { echo "perf.sh: repo root not found (ROOT='$ROOT')"; exit 3; }
cd "$ROOT" || exit 3

STATE="all"
TIER=""
SECS=20
SETTLE=3
PROD=0
JSON_ONLY=0
SAVE=""
NO_FAIL=0
EXTRA=""
usage() { sed -n '2,39p' "$0" | sed 's/^# \{0,1\}//'; }
while [ $# -gt 0 ]; do
	case "$1" in
		--state) STATE="$2"; [ -n "$STATE" ] || { usage; exit 2; }; shift 2 ;;
		--tier)
			case "$2" in p25 | p50 | p100) TIER="$2" ;; *) echo "--tier must be p25, p50 or p100"; exit 2 ;; esac
			shift 2 ;;
		--seconds)
			case "$2" in '' | *[!0-9]*) echo "--seconds needs a whole number"; exit 2 ;; esac
			SECS="$2"; shift 2 ;;
		--settle)
			case "$2" in '' | *[!0-9]*) echo "--settle needs a whole number"; exit 2 ;; esac
			SETTLE="$2"; shift 2 ;;
		--prod) PROD=1; shift ;;
		--json) JSON_ONLY=1; shift ;;
		--save) SAVE="$2"; [ -n "$SAVE" ] || { echo "--save needs a file"; exit 2; }; shift 2 ;;
		--no-fail) NO_FAIL=1; shift ;;
		-h | --help) usage; exit 0 ;;
		*=*)
			case "$1" in
				*[!A-Za-z0-9._:=-]*) echo "parameter '$1' has characters outside A-Za-z0-9._:-"; exit 2 ;;
				shot=* | xr=* | dev=* | state=* | secs=* | tier=* | settle=*) echo "'$1' is set by perf.sh itself"; exit 2 ;;
			esac
			EXTRA="$EXTRA&$1"; shift ;;
		*) echo "unknown argument '$1'"; usage; exit 2 ;;
	esac
done
case "$STATE" in *[!A-Za-z0-9-]*) echo "--state: letters, digits and '-' only"; exit 2 ;; esac

SHOTS="$ROOT/.shots"
LOAD_MS="${PERF_LOAD_MS:-180000}"
case "$LOAD_MS" in '' | *[!0-9]*) echo "PERF_LOAD_MS must be a whole number of milliseconds"; exit 2 ;; esac
LOCK="$ROOT/.claude/state/shot.lock"
BUDGET_DOC="$ROOT/docs/agent/PERF_BUDGET.md"
TAB="$(printf '\t')"
mkdir -p "$SHOTS" || exit 3
[ -x "$CHROME" ] || { echo "perf.sh: Chrome not found at $CHROME"; exit 3; }

# ── Lock (shared with tools/shot.sh: one headless Chrome at a time) ──────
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
		if [ -n "$owner" ] && ! kill -0 "$owner" 2>/dev/null; then rm -rf "$LOCK"; continue; fi
		[ $waited -ge 300 ] && { echo "perf.sh: another capture (pid ${owner:-?}) has held the lock for 5 minutes"; return 1; }
		sleep 2
		waited=$((waited + 2))
	done
	echo $$ > "$LOCK/pid"
	HAVE_LOCK=1
}

# run_state <id> -> writes .shots/perf-<id>.json; returns 0 if a [PERF] line came
run_state() {
	local id="$1" query json log png rc
	query="shot=1&xr=1&dev=budget&state=$id&secs=$SECS&settle=$SETTLE${TIER:+&tier=$TIER}$EXTRA"
	json="$SHOTS/perf-$id.json"
	log="$SHOTS/perf-$id.log"
	png="$SHOTS/perf-$id.png"
	rm -f "$json" "$log" "$png"
	TMP_PROFILE="$(mktemp -d "${TMPDIR:-/tmp}/vrarterylab-perf.XXXXXX")" || return 1
	[ $JSON_ONLY -eq 1 ] || echo "running state $id ($SECS s + settle; $DEV_URL/?$query)" >&2
	node "$ROOT/tools/cdp-shot.js" --chrome "$CHROME" --profile "$TMP_PROFILE" --url "$DEV_URL/?$query" \
		--png "$png" --log "$log" --wait-for '[PERF]' --timeout $(( (SECS + SETTLE) * 1000 + LOAD_MS )) --seed 1 --offline 1
	rc=$?
	rm -rf "$TMP_PROFILE"
	TMP_PROFILE=""
	[ -f "$log" ] || : > "$log"
	grep -a -m 1 "^log${TAB}\[PERF\] " "$log" | sed 's/^.*\[PERF\] //' > "$json"
	# Console errors and missing files of the run go into the JSON's side file for the evaluator.
	grep -a -E "^(error|exception|http|failed|external)${TAB}" "$log" | cut -c1-300 > "$SHOTS/perf-$id.errors"
	if [ ! -s "$json" ]; then
		# The driver's own reason (tools/cdp-shot.js writes it as the log's `driver` line: a timeout, the dev
		# boot's [PAGE_ERROR], Chrome) and the page's first errors, so a red run says why without a re-run.
		echo "perf.sh: state $id produced no [PERF] line (driver exit $rc; log ${log#$ROOT/})" >&2
		grep -a -E "^driver${TAB}" "$log" | tail -n 1 | cut -c1-300 | sed 's/^/  /' >&2
		grep -a -E "^(error|exception)${TAB}" "$log" | head -n 3 | cut -c1-300 | sed 's/^/  /' >&2
		rm -f "$json"
		return 1
	fi
	return 0
}

# ── Production build (optional) ───────────────────────────────────────────
PROD_DIR=""
if [ $PROD -eq 1 ]; then
	PROD_DIR="$ROOT/.claude/state/perf-prod"
	[ $JSON_ONLY -eq 1 ] || echo "building production into ${PROD_DIR#$ROOT/}" >&2
	rm -f "$SHOTS/perf-prod-stats.json"
	if ! NODE_NO_WARNINGS=1 node_modules/.bin/webpack --mode production --output-path "$PROD_DIR" --json "$SHOTS/perf-prod-stats.json" > "$SHOTS/perf-prod-build.log" 2>&1; then
		echo "perf.sh: production build failed (log .shots/perf-prod-build.log)"
		exit 3
	fi
fi

bash "$ROOT/tools/dev.sh" status > /dev/null 2>&1 || bash "$ROOT/tools/dev.sh" start >&2 || { echo "perf.sh: dev server is not answering"; exit 3; }
acquire_lock || exit 3

STATES_RUN=""
UNREACHED=0
if [ "$STATE" = "all" ]; then
	if run_state shell; then
		STATES_RUN="shell"
		offered="$(node -e 'const r=JSON.parse(require("fs").readFileSync(process.argv[1],"utf8"));console.log((r.statesOffered||[]).filter(s=>s!=="shell").join(" "))' "$SHOTS/perf-shell.json")"
		for s in $offered; do
			case "$s" in *[!A-Za-z0-9-]*) continue ;; esac
			if run_state "$s"; then STATES_RUN="$STATES_RUN $s"; else UNREACHED=1; fi
		done
	else
		UNREACHED=1
	fi
else
	if run_state "$STATE"; then STATES_RUN="$STATE"; else UNREACHED=1; fi
fi
rm -rf "$LOCK"; HAVE_LOCK=0

# ── Evaluation (node) ───────────────────────────────────────────────────
node - "$BUDGET_DOC" "$SHOTS" "$PROD_DIR" "${TIER:-}" "$JSON_ONLY" "$UNREACHED" $STATES_RUN <<'NODE'
'use strict';
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const [docPath, shots, prodDir, tierArg, jsonOnlyArg, unreachedArg, ...states] = process.argv.slice(2);
const jsonOnly = jsonOnlyArg === '1';
const lines = [];
const checks = [];
let fails = 0;
let unreached = unreachedArg === '1';

function line(status, state, metric, value, limit, note) {
	if (status === 'FAIL') fails++;
	checks.push({ status, state, metric, value, limit: limit === undefined ? null : limit, note: note || null });
	let text = `${status} ${state} ${metric} ${typeof value === 'object' ? JSON.stringify(value) : value}`;
	if (limit !== undefined && limit !== null) text += ` <= ${limit}`;
	if (note) text += ` - ${note}`;
	lines.push(text);
}
const atMost = (state, metric, value, limit, note, soft) =>
	line(value <= limit ? 'PASS' : soft ? 'INFO' : 'FAIL', state, metric, value, limit, note);

// D.5 block: a missing key is a FAIL, never a default.
const doc = fs.readFileSync(docPath, 'utf8');
const m = doc.match(/<!-- perf-budget:begin -->\s*```\n([\s\S]*?)```\s*<!-- perf-budget:end -->/);
const budget = { state: {}, tier_ceiling_triangles: {} };
if (!m) line('FAIL', '-', 'D.5-block', 'not found', undefined, docPath);
else
	for (const raw of m[1].split('\n')) {
		const parts = raw.trim().split(/\s+/);
		if (!parts[0]) continue;
		const value = (v) => (v !== undefined && /^-?[0-9.]+$/.test(v) ? Number(v) : v);
		if (parts[0] === 'state') {
			const row = {};
			for (let i = 2; i + 1 < parts.length; i += 2) row[parts[i]] = value(parts[i + 1]);
			budget.state[parts[1]] = row;
		} else if (parts[0] === 'tier_ceiling_triangles') budget.tier_ceiling_triangles[parts[1]] = value(parts[2]);
		else budget[parts[0]] = value(parts[1]);
	}
const need = (key) => {
	if (budget[key] === undefined) {
		line('FAIL', '-', `D.5 key ${key}`, 'missing');
		return NaN;
	}
	return budget[key];
};
const tier = tierArg || budget.default_tier;

// One report per state.
const reports = {};
for (const s of states) {
	try {
		reports[s] = JSON.parse(fs.readFileSync(path.join(shots, `perf-${s}.json`), 'utf8'));
	} catch (err) {
		line('FAIL', s, 'report', 'unreadable', undefined, err.message);
	}
}

// The render module mirrors the block (src/render/budget.js).
const first = reports[states[0]];
if (first && first.budgetModule) {
	const diffs = [];
	const cmp = (a, b, at) => {
		if (typeof a === 'object' && a && typeof b === 'object' && b) {
			for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) cmp(a[k], b[k], `${at}.${k}`);
		} else if (a !== b) diffs.push(`${at}: doc ${a} / module ${b}`);
	};
	cmp(budget, first.budgetModule, 'D.5');
	line(diffs.length ? 'FAIL' : 'PASS', '-', 'budget-module-mirrors-D.5', diffs.length ? diffs.slice(0, 6).join('; ') : 'identical');
}

for (const s of states) {
	const r = reports[s];
	if (!r) continue;
	if (!r.stateReached) {
		unreached = true;
		line('FAIL', s, 'state-reached', false, undefined, r.stateNote);
		continue;
	}
	const isShell = s === 'shell';
	// `T-*` = a transition window across world fades (render review U01 section 8 item 2): no D.5 row of
	// its own; the R-room row is shown as INFO, the counts must stay constant and nothing may compile.
	const isTransition = /^T-/.test(s);
	const row = isShell ? budget.state.S0 : isTransition ? budget.state['R-room'] || budget.state.S0 : budget.state[s];
	if (!row) {
		line('FAIL', s, 'state-in-D.5', 'missing');
		continue;
	}
	const ref = isShell ? 'S0 row, shell = INFO' : isTransition ? 'R-room row, transition = INFO' : `state ${s}`;
	const soft = isShell || isTransition;
	let errs = '';
	try {
		errs = fs.readFileSync(path.join(shots, `perf-${s}.errors`), 'utf8').trim();
	} catch (_e) {
		// no side file
	}
	line(errs ? 'FAIL' : 'PASS', s, 'console-errors-and-missing-files', errs ? errs.split('\n').length : 0, 0, errs ? errs.split('\n')[0] : undefined);
	line(r.presenting && r.sessionWarmBeforeWindow ? 'PASS' : 'FAIL', s, 'in-emulated-session-after-warmup', !!(r.presenting && r.sessionWarmBeforeWindow));
	line('INFO', s, 'tier', r.tier, undefined, `window ${r.windowS} s, ${r.frames} frames`);

	// Triangles: the default tier against the state row, another tier against its ceiling (G.6).
	const tri = r.render.trianglesMax;
	const own = row[`triangles_${tier}`];
	if (tier === budget.default_tier) {
		atMost(s, 'triangles_per_frame', tri, own, ref, soft);
	} else {
		atMost(s, 'triangles_per_frame', tri, budget.tier_ceiling_triangles[tier], `tier ceiling ${tier}`, soft);
		if (own !== undefined) atMost(s, `triangles_per_frame (row ${tier})`, tri, own, ref, true);
	}
	atMost(s, 'draws_per_frame', r.render.callsMax, row.draws, ref, soft);
	atMost(s, 'draws_per_frame (hard)', r.render.callsMax, need('draws_hard'));
	line(r.render.callsMax <= budget.draws_target ? 'PASS' : 'INFO', s, 'draws_per_frame (target)', r.render.callsMax, budget.draws_target);
	// D.3 "in use": the programs the window's draws used (useProgram), against the state row; the
	// resident list (everything warmed at boot, E.3) against the lesson total.
	if (r.programs.usedInWindow !== undefined)
		atMost(s, 'programs (in use)', r.programs.usedInWindow, row.programs, `${ref}; resident ${r.programs.end}`, soft);
	else line('FAIL', s, 'programs (in use)', 'not measured (old probe)');
	atMost(s, 'programs (resident, lesson total)', r.programs.end, need('programs_total'));
	line(r.programs.changed ? 'FAIL' : 'PASS', s, 'programs-constant-in-window', `${r.programs.start} -> ${r.programs.end} (min ${r.programs.min}, max ${r.programs.max})`);
	const sw = r.warm && r.warm.session;
	if (sw && sw.ok !== null && sw.ok !== undefined)
		line(sw.ok ? 'PASS' : 'FAIL', s, 'warm-counts-unchanged-since-session-warmup', `programs ${sw.programs.join('->')}, textures ${sw.textures.join('->')}, geometries ${sw.geometries.join('->')}`, undefined, sw.newPrograms && sw.newPrograms.length ? `new: ${sw.newPrograms.map((p) => p.name || p.type).join(', ')}` : undefined);
	else line('FAIL', s, 'warm-counts-unchanged-since-session-warmup', 'no session baseline', undefined, sw && sw.reason);
	// What the session's own warm frames had to add (E.3 step 7: allowed under the veil, but a program there
	// means the boot / late pass of src/render/warmup.js missed it: INFO, named).
	const wf = sw && sw.warmFrames;
	if (wf) {
		const added = wf.programs[1] - wf.programs[0] + (wf.textures[1] - wf.textures[0]) + (wf.geometries[1] - wf.geometries[0]);
		line(added === 0 ? 'PASS' : 'INFO', s, 'nothing-compiled-or-uploaded-in-session-warm-frames', `programs ${wf.programs.join('->')}, textures ${wf.textures.join('->')}, geometries ${wf.geometries.join('->')}; registered roots drawn ${wf.registeredDraws} time(s)`, undefined, wf.newPrograms && wf.newPrograms.length ? `compiled under the veil: ${wf.newPrograms.map((p) => p.name || p.type).join(', ')}` : undefined);
	} else line('INFO', s, 'nothing-compiled-or-uploaded-in-session-warm-frames', 'not reported (old warm-up module)');
	const late = r.warm && r.warm.late;
	if (late && late.before && late.after)
		line('INFO', s, 'late-warm-pass (objects built after the boot warm-up)', `programs ${late.before.programs}->${late.after.programs}, textures ${late.before.textures}->${late.after.textures}, geometries ${late.before.geometries}->${late.after.geometries}; ${late.objectsShown} shown, ${late.textures} textures, registry ${late.registry}, ${late.ms} ms`);
	// E.1 / T-006: the PREVIEW chunk (boot-preview, `?preview=1` links only) must never be fetched on the student path.
	// Route V (T-008, `?preview=1&u02=1`, src/scenes/lesson-app.js): it fetches `boot-u02` and NEITHER
	// `boot-preview` nor `boot-room` (it builds only what it uses; PERF_BUDGET E.1 "Release ledger").
	if (Array.isArray(r.chunksFetched)) {
		const previewAsked = /[?&]preview=1(&|$)/.test(r.page || '');
		const u02Asked = previewAsked && /[?&]u02=1(&|$)/.test(r.page || '');
		const got = r.chunksFetched.filter((f) => /^boot-preview/.test(f));
		if (u02Asked) {
			const wrong = r.chunksFetched.filter((f) => /^boot-(preview|room)/.test(f));
			const u02Got = r.chunksFetched.some((f) => /^boot-u02/.test(f));
			line(u02Got && !wrong.length ? 'PASS' : 'FAIL', s, 'route_v_chunks (u02=1: boot-u02 fetched, boot-preview / boot-room not)', `scripts fetched: ${r.chunksFetched.join(', ')}`);
		} else if (previewAsked) line(got.length ? 'PASS' : 'FAIL', s, 'preview_chunk_fetched_with_preview=1', got.join(', ') || 'none', undefined, 'the page asked for the preview');
		else line(got.length ? 'FAIL' : 'PASS', s, 'preview_chunk_off_student_path (runtime)', got.length ? got.join(', ') : 'boot-preview not fetched', undefined, `scripts fetched: ${r.chunksFetched.join(', ')}`);
	} else line('FAIL', s, 'preview_chunk_off_student_path (runtime)', 'not measured (old probe)');
	const boot = r.warm && r.warm.boot;
	if (boot && boot.controllers)
		line(boot.controllers.factories > 0 && boot.controllers.loaded.length > 0 ? 'PASS' : 'FAIL', s, 'controller-models-warmed', `${boot.controllers.mode}: ${boot.controllers.loaded.join(', ') || 'none'}; pinned ${boot.controllers.pinned.length}`, undefined, boot.notes && boot.notes.length ? boot.notes.join('; ') : undefined);
	else line('FAIL', s, 'controller-models-warmed', 'no boot warm-up report');
	if (r.texturesInUse)
		atMost(s, 'texture_mib (in use)', r.texturesInUse.mib, row.texture_mib, `${ref}; ${r.texturesInUse.count} textures bound in the window, by owner ${JSON.stringify(r.texturesInUse.byOwner)}`, soft);
	else line('FAIL', s, 'texture_mib (in use)', 'not measured (old probe)');
	atMost(s, 'texture_mib (resident)', r.ledger.textureMiB, need('texture_mib_resident'), r.ledger.textureMiBByOwner ? `by owner ${JSON.stringify(r.ledger.textureMiBByOwner)}` : undefined);
	// D.5 / D-016: the state row is geometry IN USE (buffers of the window's draws, src/render/ledger.js
	// measureGeometryInUse); the resident total of every scene built at boot is checked against geometry_mib_resident.
	const gu = r.geometryInUse;
	if (gu)
		atMost(s, 'geometry_mib (in use)', gu.mib, row.geometry_mib, `${ref}; ${gu.count} geometries drawn in the window (${gu.instanced} instanced), largest ${gu.list.slice(0, 3).map((g) => `${g.object || g.geometry} ${g.mib}`).join(', ') || 'none'}`, soft);
	else line('FAIL', s, 'geometry_mib (in use)', 'not measured (old probe)');
	atMost(s, 'geometry_mib (resident)', r.ledger.geometryMiB, need('geometry_mib_resident'));
	atMost(s, 'largest_texture_px', Math.max(...r.ledger.largestTexture), 2048, 'E.4');
	atMost(s, 'cpu_instances', r.instances.cpuDriven, row.cpu_instances, ref, soft);
	// UI-39 / E.5: 0 uploads per frame in the STEADY state; an upload on a content change (step, page,
	// hint, answer) is an EVENT: at most texture_uploads_event_per_frame in a frame, at most
	// texture_upload_bytes_max bytes, never in a frame that starts a world fade or steps the governor
	// (the scan-lock frame is the lesson's: audit:texture-uploads). Steady state = no texture uploaded
	// in two consecutive frames and at most texture_upload_events_per_s upload frames per second.
	const u = r.uploads;
	if (u.textureEvents) {
		const ev = u.textureEvents;
		const perS = r.windowS > 0 ? u.textureUploadFrames / r.windowS : 0;
		const steadyOk = u.textureSameTextureConsecutive === 0 && perS <= need('texture_upload_events_per_s');
		need('texture_uploads_per_frame');
		line(steadyOk ? 'PASS' : isTransition ? 'INFO' : 'FAIL', s, 'texture_uploads_per_frame (steady state)', `${u.textureSameTextureConsecutive} texture(s) re-uploaded in the next frame, ${u.textureUploadFrames} upload frame(s) in ${r.windowS} s`, undefined, `steady state ${budget.texture_uploads_per_frame} = no re-upload in the next frame and <= ${budget.texture_upload_events_per_s} upload frame per s`);
		atMost(s, 'texture_uploads_per_frame (event)', u.texturePerFrameMax, need('texture_uploads_event_per_frame'), ev.length ? ev.slice(0, 4).map((e) => `${(e.ms / 1000).toFixed(1)} s ${e.bytes} B ${e.texture}`).join('; ') + (ev.length > 4 ? `; +${ev.length - 4}` : '') : '0 in the window');
		atMost(s, 'texture_upload_bytes (largest event)', u.textureBytesLargest, need('texture_upload_bytes_max'), 'S_max of E.5 rule 7 / UI-39');
		atMost(s, 'texture_uploads_in_forbidden_frames', u.textureInForbiddenFrames, 0, 'fade-start or governor-step frame (E.5 rule 6)');
		if (u.textureEventsDropped) line('INFO', s, 'texture_upload_events_not_listed', u.textureEventsDropped);
	} else atMost(s, 'texture_uploads_per_frame', u.texturePerFrameMax, need('texture_uploads_per_frame'), `${u.textureTotal} in the window (old probe: no events)`);
	if (r.network) {
		const late = r.network.fetchesAfterSessionStart;
		if (r.network.sessionStartedAt === null) line('FAIL', s, 'network_fetches_in_session', 'no session start recorded');
		else atMost(s, 'network_fetches_in_session', late.length, need('network_fetches_in_session'), late.length ? late.slice(0, 4).map((f) => `${f.url} at +${f.startMs} ms`).join('; ') : 'E.1: nothing fetched after the session started');
	} else line('FAIL', s, 'network_fetches_in_session', 'not measured (old probe)');
	atMost(s, 'buffer_bytes_per_frame', r.uploads.bufferBytesPerFrameMax, 64 * row.cpu_instances, `64 B x cpu_instances; mean ${r.uploads.bufferBytesPerFrameMean}`, soft);
	atMost(s, 'fullscreen_passes (render targets in the window)', r.renderTargetsInWindow, need('fullscreen_passes'));
	atMost(s, 'blended_fullview_layers', r.features.transparentFullView.length, need('blended_fullview_layers'), r.features.transparentFullView.map((t) => `${t.name || '?'} ${t.deg} deg`).join(', ') || undefined);
	const f = r.features;
	line(!f.shadowMapEnabled && f.shadowCasters === 0 ? 'PASS' : 'FAIL', s, 'no-shadow-map', `enabled ${f.shadowMapEnabled}, casters ${f.shadowCasters}`);
	line(!f.environment ? 'PASS' : 'FAIL', s, 'no-scene-environment', f.environment);
	line(f.transmissionMaterials === 0 ? 'PASS' : 'FAIL', s, 'no-transmission', f.transmissionMaterials);
	line(!f.logarithmicDepthBuffer ? 'PASS' : 'FAIL', s, 'no-logarithmic-depth', f.logarithmicDepthBuffer);
	const lightTypes = f.lights.map((l) => l.type).sort().join('+');
	line(lightTypes === 'DirectionalLight+HemisphereLight' ? 'PASS' : 'FAIL', s, 'lights-exactly-key-and-hemisphere', lightTypes || 'none', undefined, 'part C row 16');
	line(f.toneMapping === 5 ? 'PASS' : 'FAIL', s, 'tone-mapping-custom', f.toneMapping, undefined, 'part C row 5 (5 = CustomToneMapping)');
	line(f.outputColorSpace === 'srgb' ? 'PASS' : 'FAIL', s, 'output-srgb', f.outputColorSpace);
	line('INFO', s, 'fog', f.fog || 'none', undefined, 'part C row 15: one THREE.Fog from boot (src/render/fog.js createSceneFog; set by the integration)');
	line('INFO', s, 'foveation-requested', f.foveation, undefined, 'the emulator has no layer: value set, effect unverified');
	line('INFO', s, 'frame-rate-request', `${f.frameRate.requested} -> ${f.frameRate.outcome}`);
	line(r.instances.zeroScaleInsideCount === 0 ? 'PASS' : 'FAIL', s, 'no-zero-scale-instance-inside-count', r.instances.zeroScaleInsideCount);
	const fl = r.instances.flowing;
	if (fl.red > 0) {
		const ratio = fl.platelets / fl.red;
		const ok = Math.abs(ratio - budget.platelets_per_red) <= 0.05 * budget.platelets_per_red;
		line(ok ? 'PASS' : 'FAIL', s, 'platelets_per_red', Math.round(ratio * 10000) / 10000, `${budget.platelets_per_red} +/- 5 %`);
	} else line('SKIP', s, 'platelets_per_red', 'no flowing Cell_* red instances');
	line('INFO', s, 'instances', `red ${fl.red}, platelets ${fl.platelets}, white ${fl.white}, cpu-driven ${r.instances.cpuDriven}, instanced meshes ${r.instances.meshes.length}`);
	if (isTransition) {
		const c = r.counts;
		const same = c.textures[0] === c.textures[1] && c.geometries[0] === c.geometries[1] && !r.programs.changed;
		line(same ? 'PASS' : 'FAIL', s, 'transition-counts-constant', `programs ${r.programs.start}->${r.programs.end}, textures ${c.textures.join('->')}, geometries ${c.geometries.join('->')}`, undefined, r.stateNote);
	}
	// Update 01 (render review U01 section 8; qa-verifier T-007 Wave C): only when the page built the room.
	const u1 = r.u01;
	if (u1) {
		const allowed = (p) => p.program === 'Bio_HeartModel' || p.materials.some((m) => /^Room_/.test(m));
		const bad = u1.uniquePrograms.filter((p) => !allowed(p));
		line(bad.length ? 'FAIL' : 'PASS', s, 'update01-unique-programs', u1.uniquePrograms.length, undefined, u1.uniquePrograms.map((p) => `${p.program} [${p.materials.join(', ')}]`).join('; ') + (bad.length ? ` - NOT allowed: ${bad.map((p) => p.program).join(', ')}` : ' - subset of {Bio_HeartModel, the room atlas}'));
		const hs = u1.heartShared;
		line(hs.geometry && hs.program && hs.phase ? 'PASS' : 'FAIL', s, 'heart-shared', JSON.stringify(hs));
		line(u1.fog.fogNot1.length ? 'FAIL' : 'PASS', s, 'fog-amount-room', `${u1.fog.roomMaterials} room materials; fog amount neither 0 (fog off) nor 1: ${u1.fog.fogNot1.length}`, undefined, `fog off (must be marks / UI plates only, UI-122): ${u1.fog.fogOff.join(', ') || 'none'}` + (u1.fog.fogNot1.length ? `; not 1: ${u1.fog.fogNot1.join(', ')}` : ''));
		line(r.features.transparentFullView.length ? 'FAIL' : 'PASS', s, 'no-exhibit-glass', r.features.transparentFullView.length, 0, r.features.transparentFullView.map((t) => `${t.name || '?'} ${t.deg} deg`).join(', ') || undefined);
		line(u1.materialSwaps.length ? 'FAIL' : 'PASS', s, 'no-material-swap', u1.materialSwaps.length, 0, (u1.materialSwaps.join(', ') || 'no mesh changed its material in the window') + (u1.meshesAddedInWindow.length ? `; meshes added in the window: ${u1.meshesAddedInWindow.join(', ')}` : ''));
		const cl = u1.clipping;
		line(!cl.localClippingEnabled && cl.rendererPlanes === 0 && !cl.materials.length ? 'PASS' : 'FAIL', s, 'no-clipping', JSON.stringify(cl));
		line(u1.stencil.materialsWriting.length ? 'FAIL' : 'PASS', s, 'features.stencil', JSON.stringify(u1.stencil), undefined, 'FAIL if any material writes the stencil without decision P-2 (context attribute reported only)');
		line('INFO', s, 'u01-room-state', `cutaway ${u1.roomState.cutaway}, heart ${u1.roomState.heart}, lens ${u1.roomState.lens}, inRoom ${u1.roomState.inRoom}, visible ${u1.roomState.visible}`);
	}
	const h = r.heap;
	line('SKIP', s, 'heap_growth_kb_per_min', h.growthKbPerMin === null ? 'unavailable' : h.growthKbPerMin, budget.heap_growth_kb_per_min, 'no forced collection in this driver (needs CDP HeapProfiler.collectGarbage): a raw reading, not the E.6 test');
	const t = r.desktopTrend;
	line('INFO', s, 'desktop-frame-ms (trend only)', `mean ${t.intervalMeanMs}, p95 ${t.intervalP95Ms}, max ${t.intervalMaxMs}; cpu p95 ${t.cpu && t.cpu.p95Ms}`, undefined, 'NOT the headset: frame time needs ?fps=1 on the Quest');
	line('INFO', s, 'governor', r.governor.enabled ? `on, ${r.governor.stepsTaken} steps` : 'off');
}

// Production build.
const prod = {};
if (prodDir) {
	const files = [];
	const walk = (dir) => {
		for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
			const p = path.join(dir, e.name);
			if (e.isDirectory()) walk(p);
			else files.push({ rel: path.relative(prodDir, p), bytes: fs.statSync(p).size });
		}
	};
	walk(prodDir);
	const gz = (rel) => zlib.gzipSync(fs.readFileSync(path.join(prodDir, rel)), { level: 9 }).length;
	// THE ROUTE V BUNDLE (webpack.config.cjs, PERF_BUDGET E.1.0 "LEDGER 2026-12-11 V4 SPLIT"): a production
	// build is two compilations, `full` (every link but route V; files at the top) and `route-v` (the page
	// loader gives it to `preview=1&u02=1` links whose `dev` is absent or `play`; files under v/). The gate
	// rows below are the route V bundle's; the full bundle's main chunk keeps its own rows ("full bundle").
	// A build without the route V bundle (`--env nolean`, or an older config) is measured as before.
	let stats = null;
	let fullStats = null;
	try {
		const all = JSON.parse(fs.readFileSync(path.join(shots, 'perf-prod-stats.json'), 'utf8'));
		const kids = Array.isArray(all.children) && all.children.length ? all.children : null;
		stats = kids ? kids.find((c) => c.name === 'route-v') || kids[0] : all;
		fullStats = kids ? kids.find((c) => c.name === 'full') || kids[0] : all;
	} catch (err) {
		line('FAIL', 'prod', 'webpack-stats', 'unreadable', undefined, err.message);
	}
	const routeV = !!(stats && stats.name === 'route-v');
	const mainRel = routeV ? 'v/index.bundle.js' : 'index.bundle.js';
	prod.routeVBundle = routeV;
	line('INFO', 'prod', 'route_v_bundle', routeV ? 'yes: the gate is v/ (route V links); the full bundle (every other link) is checked as "full bundle"' : 'no: one bundle for every link');
	const main = files.find((f) => f.rel === mainRel);
	if (!main) line('FAIL', 'prod', 'main_chunk_bytes', `${mainRel} not found`);
	else {
		const buf = fs.readFileSync(path.join(prodDir, main.rel));
		prod.main = main.bytes;
		prod.mainGzip = zlib.gzipSync(buf, { level: 9 }).length;
		atMost('prod', 'main_chunk_bytes', prod.main, need('main_chunk_bytes'));
		atMost('prod', 'main_chunk_gzip_bytes', prod.mainGzip, need('main_chunk_gzip_bytes'));
		const marker = 'THREE.WebGLRenderer: Context Lost.';
		const copies = buf.toString('utf8').split(marker).length - 1;
		line(copies === 1 ? 'PASS' : 'FAIL', 'prod', 'three_copies_in_main_chunk', copies, undefined, 'must be 1');
	}
	// The chunk graph (E.1): the student path is every chunk reachable from the entry without entering
	// an emulator* or dev* chunk (those load only without native WebXR or with a dev parameter).
	// On it, every chunk but the entry must be a BOOT chunk (`boot-*`: fetched and awaited before the
	// warm-up and the VR button; the probe's network_fetches_in_session proves none comes later).
	// D-056 (T-011): the `hands` chunk (src/core/hands*.js, src/bio/hands-kit.js, src/lesson/hands-beats.js) is fetched only by
	// links with `hands=1`; it is OFF the default student path until the owner makes the hands form the lesson. Its size is
	// then part of the gate and V4's page flow leaves (PERF_BUDGET ledger to be written by render).
	const offName = (names) => names.some((n) => /^(emulator|dev|hands)/.test(n));
	// The PREVIEW chunk (T-006: Scenes 2-3 behind `?preview=1`, src/scenes/lesson-app.js) is a boot chunk
	// for the links that ask for it and OFF the student path: never in the student-JS sums, and checked by
	// name below (async, its modules in no student chunk) and at run time (never fetched without the flag).
	// Update 01 (T-007): `boot-room` is loaded only by `?preview=1&u01=1` links (src/scenes/lesson-app.js,
	// async): off the student path like the preview until Update 01 is released.
	const PREVIEW = /^boot-(preview|room)/;
	const isPreview = (names) => names.some((n) => PREVIEW.test(n));
	const reach = (st) => {
		const out = new Map();
		if (!st) return out;
		const byId = new Map(st.chunks.map((c) => [c.id, c]));
		const queue = st.chunks.filter((c) => c.entry || c.initial);
		for (const c of queue) out.set(c.id, c);
		while (queue.length) {
			const c = queue.shift();
			for (const id of c.children || []) {
				const child = byId.get(id);
				if (!child || out.has(id) || offName(child.names || []) || isPreview(child.names || [])) continue;
				out.set(id, child);
				queue.push(child);
			}
		}
		return out;
	};
	const reachable = reach(stats);
	const studentFiles = new Set();
	const lazy = [];
	for (const c of reachable.values()) {
		for (const f of c.files || []) if (/\.js$/.test(f)) studentFiles.add(f);
		if (!(c.entry || c.initial) && !(c.names || []).some((n) => /^boot-/.test(n))) lazy.push((c.files || [])[0] || `chunk ${c.id}`);
	}
	line(lazy.length === 0 ? 'PASS' : 'FAIL', 'prod', 'lazy_chunks_on_student_path (not boot-*)', lazy.length, 0, lazy.join(', ') || undefined);
	// The preview chunk(s), by name.
	const moduleNames = (c) => {
		const out = [];
		const walk = (ms) => {
			for (const m of ms || []) {
				if (m.name) out.push(m.name);
				walk(m.modules);
			}
		};
		walk(c.modules);
		return out;
	};
	const previewChunks = stats ? stats.chunks.filter((c) => isPreview(c.names || [])) : [];
	prod.preview = [];
	if (stats && previewChunks.length === 0) line('INFO', 'prod', 'preview_chunk_off_student_path', 'no boot-preview chunk in this build');
	for (const c of previewChunks) {
		const file = (c.files || []).find((f) => /\.js$/.test(f)) || `chunk ${c.id}`;
		const bytes = fs.existsSync(path.join(prodDir, file)) ? fs.statSync(path.join(prodDir, file)).size : 0;
		// The modules the preview imports (its origins), resolved from the importing module's folder.
		const entryModules = [...new Set((c.origins || []).filter((o) => o.moduleName && o.request).map((o) => './' + path.posix.normalize(path.posix.join(path.posix.dirname(o.moduleName), o.request))))];
		const inStudent = [];
		for (const sc of reachable.values()) {
			const names = new Set(moduleNames(sc));
			for (const m of entryModules) if (names.has(m)) inStudent.push(`${m} in ${(sc.files || [])[0] || sc.id}`);
		}
		const problems = [];
		if (c.initial || c.entry) problems.push('initial / entry chunk');
		if (reachable.has(c.id)) problems.push('reachable as a student-path chunk');
		problems.push(...inStudent);
		prod.preview.push({ file, bytes, gzip: bytes ? gz(file) : 0, modules: entryModules });
		line(problems.length ? 'FAIL' : 'PASS', 'prod', 'preview_chunk_off_student_path', `${file} ${bytes} B (gzip ${bytes ? gz(file) : 0} B)`, undefined, problems.length ? problems.join('; ') : `async only, loaded by ${[...new Set((c.origins || []).map((o) => o.moduleName))].join(', ')}; its entry modules ${entryModules.map((m) => m.replace(/^.*\//, '')).join(', ')} are in no student chunk; not in the student-JS sums`);
	}
	// shared-module-once (render review U01 section 8 item 9): no module in two student-path chunks, and
	// none of the student chunks' modules again in the preview chunk (it would ship twice to a preview visit).
	if (stats) {
		const where = new Map();
		const add = (c, tag) => {
			for (const m of moduleNames(c)) {
				if (/^(webpack|\(webpack)/.test(m) || /\/node_modules\/webpack\//.test(m)) continue;
				if (!where.has(m)) where.set(m, new Set());
				where.get(m).add(tag);
			}
		};
		for (const c of reachable.values()) add(c, (c.files || [])[0] || `chunk ${c.id}`);
		for (const c of previewChunks) add(c, (c.files || [])[0] || `chunk ${c.id}`);
		const twice = [...where.entries()].filter(([, v]) => v.size > 1);
		line(twice.length ? 'FAIL' : 'PASS', 'prod', 'shared-module-once', twice.length, 0, twice.length ? twice.slice(0, 8).map(([m, v]) => `${m.replace(/^.*\/src\//, 'src/')} in ${[...v].join(' + ')}`).join('; ') : `${where.size} modules, each in one student or preview chunk`);
	}
	const boot = [...studentFiles].filter((f) => f !== mainRel);
	prod.bootChunks = boot.map((f) => ({ file: f, bytes: fs.statSync(path.join(prodDir, f)).size, gzip: gz(f) }));
	prod.studentJs = [...studentFiles].reduce((sum, f) => sum + fs.statSync(path.join(prodDir, f)).size, 0);
	prod.studentJsGzip = [...studentFiles].reduce((sum, f) => sum + gz(f), 0);
	atMost('prod', 'student_js_bytes', prod.studentJs, need('student_js_bytes'), `main + boot chunks: ${prod.bootChunks.map((b) => `${b.file} ${b.bytes}`).join(', ') || 'none'}`);
	atMost('prod', 'student_js_gzip_bytes', prod.studentJsGzip, need('student_js_gzip_bytes'), `each file gzipped alone: ${prod.bootChunks.map((b) => `${b.file} ${b.gzip}`).join(', ') || 'none'}`);
	// RELEASE LEDGER (PERF_BUDGET E.1, T-009): the release is route V (D-036); a route V visit fetches the
	// main chunk + boot-scene1 + boot-shared + boot-u02 = exactly the student-JS sum above, so the two
	// student_js lines ARE the release gate. The headroom lines say what later work may still add.
	line('INFO', 'prod', 'release_headroom (route V = the student-JS sum)', `raw ${need('student_js_bytes') - prod.studentJs} B, gzip ${need('student_js_gzip_bytes') - prod.studentJsGzip} B, main chunk ${need('main_chunk_bytes') - (prod.main || 0)} B / gzip ${need('main_chunk_gzip_bytes') - (prod.mainGzip || 0)} B`);
	if (routeV && fullStats) {
		// The full bundle (every link but route V; byte for byte the one-bundle build of before).
		const fullMain = files.find((f) => f.rel === 'index.bundle.js');
		if (!fullMain) line('FAIL', 'prod', 'main_chunk_bytes (full bundle)', 'index.bundle.js not found');
		else {
			prod.full = { main: fullMain.bytes, mainGzip: gz(fullMain.rel) };
			atMost('prod', 'main_chunk_bytes (full bundle: every other link)', prod.full.main, need('main_chunk_bytes'));
			atMost('prod', 'main_chunk_gzip_bytes (full bundle)', prod.full.mainGzip, need('main_chunk_gzip_bytes'));
			const fullFiles = new Set();
			for (const c of reach(fullStats).values()) for (const f of c.files || []) if (/\.js$/.test(f)) fullFiles.add(f);
			prod.full.routeVJs = [...fullFiles].reduce((sum, f) => sum + fs.statSync(path.join(prodDir, f)).size, 0);
			prod.full.routeVJsGzip = [...fullFiles].reduce((sum, f) => sum + gz(f), 0);
			line('INFO', 'prod', 'route V JS on the full bundle (route V links with another dev scene; not the gate)', `${prod.full.routeVJs} B, gzip ${prod.full.routeVJsGzip} B (${[...fullFiles].join(' + ')}); the route V bundle saves ${prod.full.routeVJs - prod.studentJs} B / gzip ${prod.full.routeVJsGzip - prod.studentJsGzip} B`);
			const fullPreview = fullStats.chunks.filter((c) => isPreview(c.names || [])).map((c) => (c.files || []).find((f) => /\.js$/.test(f))).filter(Boolean);
			prod.preview = fullPreview.map((file) => ({ file, bytes: fs.statSync(path.join(prodDir, file)).size, gzip: gz(file) }));
			prod.studentJsForAll = prod.full.routeVJs;
			prod.studentJsGzipForAll = prod.full.routeVJsGzip;
		}
	}
	if (prod.preview.length) {
		// Every route at once (Update 01 room and the Scenes 2-5 preview as well): NOT a release gate since
		// route V became the student build (D-036); kept so a decision to ship them too sees its price.
		const base = routeV && prod.full ? prod.full.routeVJs : prod.studentJs;
		const baseGzip = routeV && prod.full ? prod.full.routeVJsGzip : prod.studentJsGzip;
		const withPreview = base + prod.preview.reduce((sum, p) => sum + p.bytes, 0);
		atMost('prod', 'student_js_bytes with boot-preview and boot-room as well (every route; not the release gate)', withPreview, need('student_js_bytes'), `INFO: ${prod.preview.map((p) => `${p.file} ${p.bytes}`).join(', ')} off the route V path`, true);
		prod.allRoutes = { studentJs: withPreview, studentJsGzip: baseGzip + prod.preview.reduce((sum, p) => sum + p.gzip, 0) };
		atMost('prod', 'student_js_gzip_bytes with boot-preview and boot-room as well (not the release gate)', prod.allRoutes.studentJsGzip, need('student_js_gzip_bytes'), 'INFO', true);
	}
	// With the route V bundle, the full bundle's files (top-level JS and its licence file) are not on the
	// route V path: a route V visit fetches v/ and the shared assets only.
	const offPath = (rel) =>
		/\.map$/.test(rel) ||
		(routeV && /\.js$/.test(rel) && !studentFiles.has(rel)) ||
		(routeV && rel === 'index.bundle.js.LICENSE.txt') ||
		(/\.chunk\.js$/.test(rel) && !studentFiles.has(rel)) ||
		/^assets\/xr-profiles\/generic-trigger\/.*\.glb$/.test(rel);
	const chunks = files.filter((f) => /\.chunk\.js$/.test(f.rel));
	prod.headsetPath = files.filter((f) => !offPath(f.rel)).reduce((s, f) => s + f.bytes, 0);
	atMost('prod', 'headset_path_bytes', prod.headsetPath, need('headset_path_bytes'), 'every file but source maps, chunks off the student path and the pinned generic-trigger models');
	const bigAssets = files.filter((f) => !offPath(f.rel) && !/\.js$/.test(f.rel) && f.bytes > 30000).map((f) => `${f.rel} ${f.bytes}`);
	line('INFO', 'prod', 'headset_path_assets_over_30kB', bigAssets.join(', ') || 'none');
	line('INFO', 'prod', 'headset_path_headroom', `${need('headset_path_bytes') - prod.headsetPath} B; non-JS files on the path ${prod.headsetPath - prod.studentJs} B`);
	if (prod.preview.length) atMost('prod', 'headset_path_bytes with boot-preview and boot-room as well (every route; not the release gate)', prod.headsetPath + prod.preview.reduce((sum, p) => sum + p.bytes, 0), need('headset_path_bytes'), 'INFO', true);
	line('INFO', 'prod', 'chunks', chunks.map((f) => `${f.rel} ${f.bytes}${studentFiles.has(f.rel) ? ' (student path)' : ''}`).join(', ') || 'none');
}

if (unreached) line('FAIL', '-', 'states', 'a state was not reached or produced no [PERF] line');
const summary = `PERF ${fails ? 'RED' : 'GREEN'} (${fails} fail) - counts only; frame time is NOT measured here`;
const out = { tier, states, checks, prod, reports, summary };
fs.writeFileSync(path.join(shots, 'perf.json'), JSON.stringify(out, null, '\t'));
if (jsonOnly) console.log(JSON.stringify(out, null, '\t'));
else {
	for (const l of lines) console.log(l);
	console.log(summary);
}
process.exit(unreached ? 3 : fails ? 1 : 0);
NODE
rc=$?
[ -n "$SAVE" ] && { mkdir -p "$(dirname "$SAVE")" && cp "$SHOTS/perf.json" "$SAVE" || { echo "perf.sh: could not write $SAVE"; exit 3; }; }
[ $JSON_ONLY -eq 1 ] || echo "json: .shots/perf.json${SAVE:+  (saved: $SAVE)}"
[ $NO_FAIL -eq 1 ] && exit 0
exit $rc
