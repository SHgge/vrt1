#!/bin/bash
# Prints the read-outs the headset (or the emulator) sent to this Mac (owner: qa-verifier with
# quest-render-engineer; task T-003, experiment E-R3-01).
#
# Usage:
#   bash tools/device-report.sh [--kind xrinfo|fps|hello|sweep] [--device] [--all | --json]
#
#   (no option)   the newest read-out in a readable aligned form: headline first (emulator or device,
#                 sender, GPU string, layer path and size, frame rates, MSAA resolve path, the settle
#                 wait and both timing windows, the E-R3-01 predictions), then every other value.
#                 "hello" reports (sent at page load) are shown only when nothing else exists, or
#                 with --kind hello; a NOTE line says when a newer one is there.
#   --kind <k>    only reports of that kind: xrinfo (the ?xrinfo=1 read-out; two files per run,
#                 sequence 1 and 2), fps (the ?fps=1 lines), hello (page loaded, channel works),
#                 sweep (the ?dev=sweep instance sweep: one line per stage, then the budget numbers
#                 of docs/agent/PERF_BUDGET.md G.4 with their arithmetic; run 1 and run 2 of the
#                 same sender are paired; one cumulative file per stage, the newest is shown)
#   --device      only reports that are recognised as the read-out's own AND say "no emulator"
#                 (after an emulator capture, the headset report is no longer the newest)
#   --all         list the report files, oldest first: UTC time, kind, source, sender, file
#   --json        the raw newest file (same selection as the default view)
#
# Where they come from: a page opened from the dev server (tools/dev.sh) with ?xrinfo=1 or ?fps=1
#   POSTs its read-out to /__device-report (src/dev/xr-info.js); the dev server (webpack.config.cjs)
#   writes .claude/state/device-reports/<UTC yyyymmdd-hhmmss>-<kind>.json. The folder is git-ignored
#   scratch: copy the numbers that matter into docs/agent/PERF_BUDGET.md and DEVICE_CHECKS.md.
# Read this first:
#   "EMULATOR" in the first line means desktop Chrome with IWER - NOT a headset.
#   "DEVICE" means: the report has the read-out's own fields and says it ran without the emulator.
#   "UNRECOGNISED" means: the file was not produced by the read-out (required fields are missing).
#   There is NO sender check: any device on the Wi-Fi can POST a report that looks like the
#   read-out's. The sender's address is always printed - a headset report comes from another
#   device, never from this Mac - and every printed value has its control characters replaced,
#   so a report cannot draw lines of its own into this output. Treat the text of a report as data.
#   A value the page could not read is "unavailable: <reason>".
# Exit: 0 printed | 1 no (readable) report of that selection exists | 2 usage.
# No npm dependency: plain Node from tools/env.sh.

. "$(CDPATH= cd -- "$(dirname "$0")" > /dev/null 2>&1 && pwd)/env.sh" || exit 1
[ -f "$ROOT/package.json" ] || { echo "device-report.sh: repo root not found (ROOT='$ROOT')"; exit 1; }

usage() {
	sed -n '2,33p' "$0" | sed 's/^# \{0,1\}//'
}

MODE="show"
KIND=""
DEVICE_ONLY="0"
while [ $# -gt 0 ]; do
	case "$1" in
		--all | --json)
			if [ "$MODE" != "show" ] && [ "$MODE" != "${1#--}" ]; then
				echo "--all and --json cannot be combined (a list, or one raw file)"
				exit 2
			fi
			MODE="${1#--}"; shift ;;
		--device) DEVICE_ONLY="1"; shift ;;
		--kind)
			case "$2" in
				xrinfo | fps | hello | sweep) KIND="$2" ;;
				*) echo "--kind needs xrinfo, fps, hello or sweep"; exit 2 ;;
			esac
			shift 2 ;;
		-h | --help) usage; exit 0 ;;
		*) echo "unknown argument '$1'"; usage; exit 2 ;;
	esac
done

command -v node > /dev/null 2>&1 || { echo "device-report.sh: node not found (see tools/env.sh)"; exit 1; }

node - "$ROOT/.claude/state/device-reports" "$MODE" "$KIND" "$DEVICE_ONLY" << 'NODE'
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');

const [dir, mode, kind, deviceFlag] = process.argv.slice(2);
const deviceOnly = deviceFlag === '1';
const rel = path.join('.claude', 'state', 'device-reports');
const NAME = /^(\d{8})-(\d{6})-([a-z0-9]+)(?:-(\d+))?\.json$/;
const WIDTH = 110;
const MAX_VALUE_CHARS = 2000;

// ── Nothing a report says may reach the terminal unfiltered ──────────────
// Control characters (ESC, CR, LF, ...), format characters (bidi overrides,
// zero-width, BOM) and line / paragraph separators become a visible escape.
const UNSAFE = /[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu;
const BACKSLASH = String.fromCharCode(92);
function clean(text) {
	return String(text).replace(UNSAFE, (c) => `${BACKSLASH}u${c.codePointAt(0).toString(16).padStart(4, '0')}`);
}
/** The ONLY way a line is printed: one line, cleaned. Lines are kept and written in one
 *  synchronous go by finish(), so that an exit cannot cut the output short. */
const output = [];
function print(line) {
	output.push(clean(line));
}
function finish(code) {
	let text = output.join('\n') + (output.length ? '\n' : '');
	while (text.length) {
		try {
			text = text.slice(fs.writeSync(1, text));
		} catch (err) {
			if (err.code === 'EAGAIN') continue;
			break; // EPIPE: the reader (e.g. head) has gone
		}
	}
	process.exit(code);
}

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const UNAVAILABLE = 'unavailable';
const isNa = (v) => typeof v === 'string' && v.indexOf(UNAVAILABLE) === 0;
const missing = `${UNAVAILABLE}: not in the report`;

// ── Files ────────────────────────────────────────────────────────────────
let names = [];
try {
	names = fs.readdirSync(dir).filter((name) => NAME.test(name));
} catch (_err) {
	names = [];
}

function when(name) {
	const m = NAME.exec(name);
	const d = m[1];
	const t = m[2];
	return `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6)} ${t.slice(0, 2)}:${t.slice(2, 4)}:${t.slice(4)} UTC`;
}

/** What the read-out itself always writes; a file without them was not produced by it. */
function missingFields(report, fileKind) {
	const miss = [];
	const need = (ok, name) => {
		if (!ok) miss.push(name);
	};
	if (!isObj(report)) return ['a JSON object'];
	need(report.kind === fileKind, `kind "${fileKind}"`);
	need(report.schema === 1 || report.schema === 2, 'schema');
	need(typeof report.emulator === 'boolean', 'emulator');
	need(typeof report.source === 'string', 'source');
	need(typeof report.collectedAt === 'string' && !Number.isNaN(Date.parse(report.collectedAt)), 'collectedAt');
	const agent = isObj(report.page) ? report.page.userAgent : report.userAgent;
	need(typeof agent === 'string' && agent.length > 0, fileKind === 'fps' ? 'userAgent' : 'page.userAgent');
	if (report.error === true) {
		need(Array.isArray(report.collectionErrors) && report.collectionErrors.length > 0, 'collectionErrors');
	} else if (fileKind === 'xrinfo') {
		const section = (v) => isObj(v) || isNa(v);
		need(section(report.session), 'session');
		need(section(report.webgl), 'webgl');
		need(section(report.timing), 'timing');
		need((Array.isArray(report.predictions) && report.predictions.length === 12) || isNa(report.predictions), 'predictions');
		need(Array.isArray(report.unavailable), 'unavailable');
		need(Array.isArray(report.collectionErrors), 'collectionErrors');
	} else if (fileKind === 'fps') {
		need(Array.isArray(report.lines), 'lines');
		need(isObj(report.timing), 'timing');
	} else if (fileKind === 'hello') {
		need(isObj(report.page), 'page');
	} else if (fileKind === 'sweep') {
		need(report.run === 1 || report.run === 2, 'run');
		need(Array.isArray(report.stages), 'stages');
		need(Array.isArray(report.stagesPlanned), 'stagesPlanned');
		need(Array.isArray(report.collectionErrors), 'collectionErrors');
	}
	return miss;
}

const ownAddresses = new Set();
for (const list of Object.values(os.networkInterfaces())) for (const item of list || []) ownAddresses.add(item.address);

/** "192.168.2.40 (another device on the network)": the one fact about the sender. */
function senderOf(server) {
	const raw = typeof server.remoteAddress === 'string' ? server.remoteAddress : '';
	if (!raw) return { address: '?', where: 'unknown', text: '? (the file has no sender address)' };
	const address = raw.replace(/^::ffff:/, '');
	if (address === '127.0.0.1' || address === '::1') return { address, where: 'loopback', text: `${address} (this Mac)` };
	if (ownAddresses.has(address)) return { address, where: 'own', text: `${address} (this Mac, through its network address)` };
	return { address, where: 'other', text: `${address} (another device on the network)` };
}

function load(name) {
	const m = NAME.exec(name);
	const entry = { name, stamp: `${m[1]}-${m[2]}`, kind: m[3], n: m[4] ? parseInt(m[4], 10) : 1, server: {}, report: {}, receivedAt: '', broken: null };
	try {
		const stored = JSON.parse(fs.readFileSync(path.join(dir, name), 'utf8'));
		if (!isObj(stored)) throw new Error('not a JSON object');
		entry.server = isObj(stored.server) ? stored.server : {};
		entry.report = stored.report;
		if (typeof entry.server.receivedAt === 'string') entry.receivedAt = entry.server.receivedAt;
	} catch (err) {
		entry.broken = err.message;
	}
	entry.sender = senderOf(entry.server);
	if (entry.broken) {
		entry.label = 'UNREADABLE';
		entry.missing = [];
	} else {
		entry.missing = missingFields(entry.report, entry.kind);
		entry.label = entry.missing.length ? 'UNRECOGNISED' : entry.report.emulator ? 'EMULATOR' : 'DEVICE';
	}
	return entry;
}

// Oldest first. The name carries the second; within one second the server's own
// arrival time decides (a later "-2" file sorts BEFORE the first by name), then the counter.
const entries = names.map(load).sort((a, b) => {
	if (a.stamp !== b.stamp) return a.stamp < b.stamp ? -1 : 1;
	if (a.receivedAt !== b.receivedAt) return a.receivedAt < b.receivedAt ? -1 : 1;
	if (a.n !== b.n) return a.n - b.n;
	return a.name < b.name ? -1 : a.name > b.name ? 1 : 0;
});

let chosen = entries;
if (kind) chosen = chosen.filter((e) => e.kind === kind);
if (deviceOnly) chosen = chosen.filter((e) => e.label === 'DEVICE');
if (!chosen.length) {
	const what = `${deviceOnly ? 'headset (DEVICE) ' : ''}${kind ? kind + ' ' : ''}report`;
	print(`no ${what} in ${rel}/`);
	if (deviceOnly && entries.length) print(`(${entries.length} other report file${entries.length === 1 ? '' : 's'}: bash tools/device-report.sh --all)`);
	print('Open https://<this Mac>:8081/?xrinfo=1 (or ?fps=1) from the dev server and enter VR;');
	print('"bash tools/dev.sh status" prints the address for the headset.');
	finish(1);
}

function sourceText(entry) {
	if (entry.label === 'EMULATOR') return 'EMULATOR (IWER) - desktop Chrome, NOT a headset';
	if (entry.label === 'DEVICE') return 'DEVICE (native WebXR, no emulator)';
	if (entry.label === 'UNREADABLE') return `UNREADABLE (${entry.broken})`;
	return `UNRECOGNISED (not produced by the read-out): missing ${entry.missing.join(', ')}`;
}

function sequenceOf(entry) {
	const r = entry.report;
	if (!isObj(r)) return '';
	if (r.error === true) return 'error';
	if (typeof r.sequence === 'number') return `#${r.sequence}`;
	return '';
}

if (mode === 'all') {
	const rows = chosen.map((e) => [when(e.name), e.kind, sequenceOf(e), e.label, `from ${e.sender.text}`, e.name]);
	const widths = [0, 1, 2, 3, 4].map((i) => rows.reduce((max, r) => Math.max(max, clean(r[i]).length), 0));
	for (const r of rows) print(r.map((cell, i) => (i < 5 ? clean(cell).padEnd(widths[i] + 2) : cell)).join(''));
	print(`${chosen.length} report${chosen.length === 1 ? '' : 's'} in ${rel}/${deviceOnly ? ' (headset reports only)' : ''}`);
	finish(0);
}

// The newest readable one. Without --kind a hello report (page load) does not hide a read-out.
const warnings = [];
function newestReadable(list) {
	for (let i = list.length - 1; i >= 0; i--) {
		if (!list[i].broken) return list[i];
		warnings.push(`WARNING: ${rel}/${list[i].name} is not readable JSON (${list[i].broken}) - skipped, showing the next newest`);
	}
	return null;
}
let shown = null;
if (!kind) shown = newestReadable(chosen.filter((e) => e.kind !== 'hello'));
if (!shown) shown = newestReadable(kind ? chosen : chosen.filter((e) => e.kind === 'hello'));
if (!shown) {
	for (const line of warnings) print(line);
	print(`no readable report in ${rel}/ (${chosen.length} file${chosen.length === 1 ? '' : 's'} could not be parsed)`);
	finish(1);
}

if (mode === 'json') {
	// Re-serialised (JSON.stringify escapes the C0 control characters and line breaks; indented
	// with spaces) and printed line by line through the same filter as everything else: what the
	// filter replaces becomes the JSON escape of the same character, so the output is still JSON.
	for (const line of JSON.stringify({ server: shown.server, report: shown.report }, null, 2).split('\n')) print(line);
	finish(0);
}

const { server, sender } = shown;
const report = isObj(shown.report) ? shown.report : {};

function scalar(v) {
	if (v === null || v === undefined) return 'null';
	if (Array.isArray(v)) return v.length ? v.map(scalar).join(', ') : '(none)';
	let text = typeof v === 'object' ? JSON.stringify(v) : String(v);
	if (text.length > MAX_VALUE_CHARS) text = `${text.slice(0, MAX_VALUE_CHARS)} ... (${text.length - MAX_VALUE_CHARS} more characters)`;
	return text;
}

/** Prints "label  value", the value wrapped under itself. */
function row(label, value, pad) {
	const indent = ' '.repeat(pad + 2);
	const room = Math.max(30, WIDTH - pad - 2);
	// Cleaned BEFORE wrapping: a line break inside a value is an escape by now.
	const words = clean(scalar(value)).split(' ');
	const lines = [];
	let line = '';
	for (const word of words) {
		if (line && (line + ' ' + word).length > room) {
			lines.push(line);
			line = word;
		} else {
			line = line ? line + ' ' + word : word;
		}
	}
	lines.push(line);
	print(clean(label).padEnd(pad) + '  ' + lines[0]);
	for (let i = 1; i < lines.length; i++) print(indent + lines[i]);
}

function table(rows) {
	const pad = Math.min(48, rows.reduce((max, r) => Math.max(max, clean(r[0]).length), 0));
	for (const [label, value] of rows) row(label, value, pad);
}

function heading(text) {
	print('');
	print(`-- ${text} ${'-'.repeat(Math.max(3, WIDTH - text.length - 4))}`);
}

/** Flattens an object into [path, value] rows; arrays of scalars stay on one row. */
function flatten(value, prefix, out) {
	if (Array.isArray(value)) {
		if (value.every((item) => item === null || typeof item !== 'object')) out.push([prefix, value]);
		else value.forEach((item, i) => flatten(item, `${prefix}[${i}]`, out));
	} else if (value && typeof value === 'object') {
		const keys = Object.keys(value);
		if (!keys.length) out.push([prefix, '{}']);
		for (const key of keys) flatten(value[key], prefix ? `${prefix}.${key}` : key, out);
	} else {
		out.push([prefix, value]);
	}
	return out;
}

function stats(s) {
	if (!isObj(s)) return isNa(s) ? s : `${UNAVAILABLE}: not in the report`;
	return (
		`mean ${scalar(s.meanMs)} | p50 ${scalar(s.p50Ms)} | p95 ${scalar(s.p95Ms)} | p99 ${scalar(s.p99Ms)} | max ${scalar(s.maxMs)} | min ${scalar(s.minMs)} ms over ${scalar(s.frames)} frames` +
		(s.coveredMs !== undefined ? ` (${scalar(s.coveredMs)} ms)` : '') +
		`; missed ${scalar(s.missed)}` +
		(s.overwritten ? ` (${scalar(s.overwritten)} older intervals overwritten)` : '')
	);
}

function get(object, dotted) {
	let value = object;
	for (const key of dotted.split('.')) {
		if (isNa(value)) return value;
		if (value === null || typeof value !== 'object') return undefined;
		value = value[key];
	}
	return value === null ? undefined : value;
}

const pick = (dotted) => {
	const value = get(report, dotted);
	return value === undefined ? missing : value;
};

// ── First lines: what it is, who sent it ─────────────────────────────────
for (const line of warnings) print(line);
print(`${shown.kind.toUpperCase()} report - ${sourceText(shown)}`);
table([
	['file', `${rel}/${shown.name}`],
	['received', `${when(shown.name)} from ${sender.text}; host ${scalar(server.host || '?')}, ${scalar(server.bytes || '?')} bytes`],
	['collected (page clock)', report.collectedAt || missing],
]);
if (shown.label === 'DEVICE' && sender.where !== 'other') {
	print(`NOTE: this report says "no emulator" but was sent from ${sender.where === 'unknown' ? 'an unknown address' : 'this Mac itself'}: a headset report comes from another device.`);
}
if (shown.label === 'UNRECOGNISED') {
	print('NOTE: anything on the network can POST to the dev server; nothing below is a measurement of the read-out.');
	const good = chosen.filter((e) => e.label === 'DEVICE' || e.label === 'EMULATOR');
	if (good.length) print(`NOTE: the newest report that IS the read-out's: ${rel}/${good[good.length - 1].name} (${good[good.length - 1].label})`);
}
if (!deviceOnly && shown.label !== 'DEVICE') {
	const device = chosen.filter((e) => e.label === 'DEVICE' && (kind || e.kind !== 'hello'));
	if (device.length) {
		const last = device[device.length - 1];
		print(`NOTE: ${device.length} headset (DEVICE) report${device.length === 1 ? '' : 's'} older than this one, the newest ${rel}/${last.name} from ${last.sender.text} - show it with --device`);
	}
}
if (!kind && shown.kind !== 'hello') {
	const later = chosen.slice(chosen.indexOf(shown) + 1).filter((e) => e.kind === 'hello' && !e.broken);
	if (later.length) {
		const last = later[later.length - 1];
		print(`NOTE: a newer hello report exists (${when(last.name)}, ${last.label}, from ${last.sender.text}): that page was loaded, but no read-out from it has arrived (VR not entered, or still measuring).`);
	}
}

const errorRow = ['collection errors', Array.isArray(report.collectionErrors) && report.collectionErrors.length ? report.collectionErrors : 'none'];

function rest(skip) {
	heading('everything else');
	const left = { ...report };
	for (const key of skip) delete left[key];
	table(flatten(left, '', []));
}

if (shown.label === 'UNRECOGNISED') {
	// Not laid out as a read-out: forged rows must not look like headline or prediction rows.
	heading('content, as sent (NOT a read-out: unverified)');
	table(flatten(shown.report, 'report', []));
	finish(0);
}

if (report.error === true) {
	heading('the read-out FAILED and sent this error report');
	table([errorRow, ['phase', pick('phase')], ['user agent', get(report, 'page.userAgent') || report.userAgent || missing]]);
	rest(['kind', 'collectionErrors', 'collectedAt']);
	finish(0);
}

if (shown.kind === 'hello') {
	heading('headline (page loaded; the report channel works)');
	table([
		['user agent', pick('page.userAgent')],
		['page', pick('page.url')],
		['secure context', pick('page.secureContext')],
		['WebXR', `navigator.xr ${scalar(pick('xr.navigatorXr'))}; immersive-vr supported: ${scalar(pick('xr.immersiveVrSupported'))}`],
		['dev parameters', pick('page.devParameters')],
		['report kept from the last page load', pick('storedReportFromLastLoad')],
	]);
	rest(['kind', 'collectedAt']);
	finish(0);
}

const settleShort = (settle) =>
	isObj(settle) ? `waited ${scalar(settle.ms)} ms; controller models loaded: ${scalar(settle.controllerModelsLoaded)}; timed out: ${scalar(settle.timedOut)}` : settle === undefined ? missing : settle;

if (shown.kind === 'sweep') {
	// ── The instance sweep (docs/agent/PERF_BUDGET.md G.2-G.4) ─────────────
	const num = (v, digits = 2) => (typeof v === 'number' && Number.isFinite(v) ? String(Math.round(v * 10 ** digits) / 10 ** digits) : '?');
	const big = (v) => (typeof v === 'number' && Number.isFinite(v) ? Math.round(v).toLocaleString('en-US') : '?');
	const stagesOf = (r) => (isObj(r) && Array.isArray(r.stages) ? r.stages.filter(isObj) : []);
	const byId = (r) => {
		const map = {};
		for (const s of stagesOf(r)) if (typeof s.id === 'string') map[s.id] = s;
		return map;
	};
	const seriesOf = (s) => {
		const t = isObj(s) && isObj(s.timing) ? s.timing : {};
		const series = t[t.basis === 'callback' ? 'callback' : 'xrFrameTime'];
		return isObj(series) ? series : null;
	};
	const missOf = (s) => {
		const series = seriesOf(s);
		return series && typeof series.missed === 'number' && series.frames > 0 ? series.missed / series.frames : NaN;
	};
	const periodOf = (s) => (isObj(s) && isObj(s.timing) && typeof s.timing.periodMs === 'number' ? s.timing.periodMs : NaN);
	const holdsOf = (s) => isObj(s) && isObj(s.holds) && s.holds.value === true;
	// B.2 line 5. An invalid stage neither holds nor fails: nothing about the load is derived from it
	// (headset run M4: an invalid A0 was read as the knee, and invalid C stages gave a "bound by" verdict).
	const validOf = (s) => isObj(s) && s.valid === true;
	const trianglesOf = (s) => (isObj(s) && isObj(s.render) && typeof s.render.triangles === 'number' ? s.render.triangles : NaN);
	const callsOf = (s) => (isObj(s) && isObj(s.render) && typeof s.render.calls === 'number' ? s.render.calls : NaN);
	const stepOf = (r) => {
		const step = get(r, 'page.performanceNowStepMs');
		return typeof step === 'number' ? step : 0;
	};
	// G.3: with a coarse timer only the mean of the cpu block means anything.
	const cpuName = (r) => (stepOf(r) > 0.1 ? 'meanMs' : 'p50Ms');
	const cpuOf = (r, s) => (isObj(s) && isObj(s.cpu) && typeof s.cpu[cpuName(r)] === 'number' ? s.cpu[cpuName(r)] : NaN);
	const describeRun = (r) => `run ${scalar(r.run)}, ${stagesOf(r).length} of ${Array.isArray(r.stagesPlanned) ? r.stagesPlanned.length : '?'} stages, complete ${scalar(r.complete)}`;

	// The other run of the pair (run 1 gives the tier and the B stages, run 2 the C to F stages):
	// the newest complete one of the same kind of source, from the same address.
	const otherRun = report.run === 2 ? 1 : 2;
	const partner =
		entries
			.filter((e) => e !== shown && e.kind === 'sweep' && !e.broken && e.label === shown.label && isObj(e.report) && e.report.error !== true)
			.filter((e) => e.report.run === otherRun && e.report.complete === true && e.sender.address === sender.address && !e.report.options?.only)
			.pop() || null;
	const run1 = report.run === 2 ? (partner ? partner.report : null) : report;
	const run2 = report.run === 2 ? report : partner ? partner.report : null;

	const emulatorNote = shown.label === 'DEVICE' ? '' : ' (EMULATOR: these prove the mechanics only - no number below is a result)';
	if (report.complete !== true) print(`WARNING: this report is NOT complete (${describeRun(report)}${report.endedEarly ? `; ${scalar(report.endedEarly)}` : ''}): the run was still going, or died.`);
	if (report.shortened === true) print(`WARNING: the stages were ${scalar(get(report, 'stageSeconds.measured'))} s long, not 15 s (secs= in the URL): a test of the mechanics, not a measurement.`);
	if (Array.isArray(report.notes)) for (const note of report.notes) print(`NOTE (from the page): ${scalar(note)}`);

	heading(`run${emulatorNote}`);
	const viewList = get(report, 'views.list');
	const target = get(report, 'three.xrRenderTarget');
	table([
		['run', `${describeRun(report)}; each stage ${scalar(get(report, 'stageSeconds.settle'))} s settle + ${scalar(get(report, 'stageSeconds.measured'))} s measured; skipped: ${scalar(report.skipped)}`],
		['options (URL)', isObj(report.options) ? Object.keys(report.options).map((key) => `${key} ${scalar(report.options[key])}`).join(', ') : missing],
		['k_fail / kneeFound', `${scalar(report.kFail)} / ${scalar(report.kneeFound)}${report.kFailStored === true ? ' (stored on the device for run 2)' : ''}`],
		['k_ref', report.kRef === null || report.kRef === undefined ? 'not used in this run' : `${scalar(report.kRef)}, from ${scalar(report.kRefFrom)}`],
		['GPU (unmasked renderer)', pick('webgl.unmaskedRenderer')],
		['user agent', pick('page.userAgent')],
		['layer path, foveation read back', `${scalar(pick('layer.path'))}; layer.fixedFoveation ${scalar(pick('layer.fixedFoveation'))}`],
		['eye viewports', Array.isArray(viewList) ? viewList.map((v) => (isObj(v) && Array.isArray(v.viewport) ? `${scalar(v.viewport[2])} x ${scalar(v.viewport[3])}` : '(not a view)')).join(' | ') : pick('views')],
		['XR render target', isObj(target) ? `${scalar(target.width)} x ${scalar(target.height)}, samples ${scalar(target.samples)}` : target === undefined ? missing : target],
		['MSAA resolve path (derived)', `${scalar(pick('msaa.path'))}; context antialias ${scalar(pick('webgl.contextAttributes.antialias'))}`],
		['frame rate', `${scalar(pick('session.frameRate'))} Hz of ${scalar(pick('session.supportedFrameRates'))}; rate request: ${isObj(report.rateRequest) && report.rateRequest.asked !== null ? `asked ${scalar(report.rateRequest.asked)}, ${scalar(report.rateRequest.result)}, frameRate ${scalar(report.rateRequest.frameRateBefore)} -> ${scalar(report.rateRequest.frameRateAfter)}` : 'none'}`],
		['performance.now() step', `${scalar(pick('page.performanceNowStepMs'))} ms (cpu figures below use ${cpuName(report)})`],
		['scene (arithmetic)', isObj(report.scene) ? `discs ${scalar(report.scene.discTriangles)} triangles (${scalar(report.scene.discVertices)} vertices), buffers ${scalar(report.scene.bufferInstances)} instances, wall ${scalar(report.scene.wallTriangles)} triangles, shells ${scalar(get(report, 'scene.shellTriangles.full'))} (full) / ${scalar(get(report, 'scene.shellTriangles.reduced'))} (F2 reference, withdrawn form) triangles per eye, programs when ready ${scalar(report.scene.programsAtReady)}, at the first stage ${scalar(report.scene.programsAtFirstStage)}${typeof report.scene.programsAtFirstStage === 'number' && report.scene.programsAtFirstStage > report.scene.programsAtReady ? ' (MORE: something compiled in the session)' : ''}` : pick('scene')],
		['controller warm-up', isObj(report.scene) && isObj(report.scene.controllerWarmup) ? `models ${scalar(report.scene.controllerWarmup.models)}, rays ${scalar(report.scene.controllerWarmup.rays)}${Array.isArray(report.scene.controllerWarmup.notes) && report.scene.controllerWarmup.notes.length ? `; ${scalar(report.scene.controllerWarmup.notes)}` : ''}` : isObj(report.scene) ? scalar(report.scene.controllerWarmup) : missing],
		['settle before the first stage', settleShort(report.settle)],
		['boot (ms since navigation)', isObj(report.boot) ? `response end ${scalar(get(report, 'boot.navigation.responseEnd'))}, DOM ready ${scalar(get(report, 'boot.navigation.domContentLoadedEventEnd'))}; marks: ${isObj(report.boot.marks) ? Object.keys(report.boot.marks).map((key) => `${key} ${scalar(report.boot.marks[key])}`).join(', ') : '?'}` : pick('boot')],
		['JS heap', isObj(report.memory) ? `used ${big(report.memory.usedJSHeapSize)} of ${big(report.memory.totalJSHeapSize)} bytes (limit ${big(report.memory.jsHeapSizeLimit)})` : pick('memory')],
		['WebGL context lost', isObj(report.contextLost) ? `${scalar(report.contextLost.lost)} time(s), restored ${scalar(report.contextLost.restored)}, lost now: ${scalar(report.contextLost.isContextLost)}` : pick('contextLost')],
		errorRow,
	]);

	heading('stages (triangles and calls per frame = both eyes; P = frame period; miss = intervals over 1.5 P)');
	const columns = ['id', 'k', 'near/mid/far', 'tri/frame', 'calls', 'P ms', 'p95 ms', 'miss %', 'cpu p50/p95', 'fov', 'pose', 'result'];
	const rows = stagesOf(report).map((s) => {
		const series = seriesOf(s);
		const p = isObj(s.params) ? s.params : {};
		const change = [p.groups === 2 ? `groups 2 (back drawn ${num(100 * s.backGroupsDrawnShare, 0)} %)` : '', p.shade === 'flat' ? 'shade flat' : '', p.vs === 'lite' ? 'vs lite' : '', p.extraDraws ? `+${scalar(p.extraDraws)} meshes` : '', isObj(s.viewport) && s.viewport.requested < 1 ? `viewport scale ${scalar(s.viewport.requested)}: read back ${Array.isArray(s.viewport.readBack) ? s.viewport.readBack.map((v) => (Array.isArray(v) ? v.join(' x ') : '?')).join(' | ') : '?'}, took effect ${scalar(s.viewport.tookEffect)}` : '', p.cpuInstances ? `+${scalar(p.cpuInstances)} cpu` : '', p.shell && p.shell !== 'none' ? `${scalar(p.shell)} shell` : ''].filter(Boolean).join(', ');
		return [
			scalar(s.id),
			scalar(p.k),
			Array.isArray(p.instances) ? p.instances.map(scalar).join('/') : '?',
			big(trianglesOf(s)),
			scalar(callsOf(s)),
			num(periodOf(s)),
			series ? num(series.p95Ms) : '?',
			num(100 * missOf(s)),
			isObj(s.cpu) ? `${num(s.cpu.p50Ms)}/${num(s.cpu.p95Ms)}` : '?',
			`${scalar(p.foveation)}>${isNa(s.foveationApplied) ? '?' : scalar(s.foveationApplied)}`,
			isObj(s.pose) ? `${scalar(s.pose.target)} ${num(100 * s.pose.inToleranceShare, 0)}%` : '?',
			`${holdsOf(s) ? 'HOLDS' : `FAILS ${isObj(s.holds) ? scalar(s.holds.failed) : '?'}`}${change ? ` [${change}]` : ''}`,
		];
	});
	const widths = columns.map((name, i) => rows.reduce((max, r) => Math.max(max, clean(r[i]).length), name.length));
	const line = (cells) => cells.map((cell, i) => (i < cells.length - 1 ? clean(cell).padEnd(widths[i] + 2) : cell)).join('');
	print(line(columns));
	for (const r of rows) print(line(r));
	if (!rows.length) print('(no stage has been recorded)');
	print('fov = asked > read back from the layer; cpu = ms from the start of the animation-frame callback to the return of renderer.render.');

	// ── G.4: from the reports to budget numbers ────────────────────────────
	heading(`derived values, PERF_BUDGET G.4${emulatorNote}`);
	const out = [];
	if (partner) out.push(['pair', `this report and ${rel}/${partner.name} (${describeRun(partner.report)}${partner.report.shortened === true ? ', SHORT stages' : ''})`]);
	else out.push(['pair', `no complete run ${otherRun} report from the same sender: only what run ${scalar(report.run)} alone decides is derived`]);

	let tier = null;
	let drift = null;
	if (run1) {
		const one = byId(run1);
		const a = stagesOf(run1).filter((s) => typeof s.id === 'string' && s.id[0] === 'A');
		const rate = a.length && isObj(a[0].timing) ? a[0].timing.frameRate : '?';
		if (one.G && one.A4 && !(validOf(one.G) && validOf(one.A4))) {
			out.push(['9 drift (G against A4)', `not decided: ${[one.A4, one.G].filter((s) => !validOf(s)).map((s) => scalar(s.id)).join(' and ')} not valid (B.2 line 5)`]);
		} else if (one.G && one.A4) {
			const dMiss = missOf(one.G) - missOf(one.A4);
			const dP95 = (seriesOf(one.G) || {}).p95Ms - (seriesOf(one.A4) || {}).p95Ms;
			drift = dMiss > 0.01 || dP95 > 0.5;
			out.push(['9 drift (G against A4)', `missed share ${num(missOf(one.A4), 4)} -> ${num(missOf(one.G), 4)} (limit +0.01), p95 ${num((seriesOf(one.A4) || {}).p95Ms)} -> ${num((seriesOf(one.G) || {}).p95Ms)} ms (limit +0.5): ${drift ? 'DRIFT - the factor of line 3 is 0.60 and the 5-minute ?fps=1 run is mandatory' : 'no drift flag'}`]);
		} else {
			out.push(['9 drift (G against A4)', 'not decided: stages A4 and G are not both in the run-1 report']);
		}
		// The first VALID stage that does not hold; the knee is the last stage before it that holds.
		const firstFail = a.findIndex((s) => validOf(s) && !holdsOf(s));
		const before = firstFail === -1 ? a : a.slice(0, firstFail);
		const held = before.filter((s) => holdsOf(s));
		const invalid = before.filter((s) => !validOf(s)).map((s) => scalar(s.id));
		if (invalid.length) out.push(['2 invalid A stages', `${invalid.join(', ')}: neither hold nor fail (B.2 line 5); skipped for the knee`]);
		if (!a.length) {
			out.push(['2 T_knee', 'not derived: the run-1 report has no group-A stage']);
		} else if (firstFail === 0) {
			out.push(['2 T_knee', `NONE: the first group-A stage (${scalar(a[0].id)}, ${big(trianglesOf(a[0]))} triangles) does not hold - ${scalar(get(a[0], 'holds.failed'))}. No budget can be derived (G.4 line 1, B.2 calibration rule).`]);
		} else if (!held.length) {
			out.push(['2 T_knee', `NONE: no group-A stage holds validly${firstFail === -1 ? '' : ` before ${scalar(a[firstFail].id)}`}. No budget can be derived from this run; repeat it (PERF_BUDGET G.1).`]);
		} else {
			const last = held[held.length - 1];
			const knee = trianglesOf(last);
			const factor = drift ? 0.6 : 0.7;
			const budget = factor * knee;
			out.push(['2 T_knee', `${big(knee)} triangles per frame at ${scalar(rate)} Hz = stage ${scalar(last.id)}, ${firstFail === -1 ? `the last group-A stage of the run; every stage holds, so this is a LOWER BOUND (kneeFound ${scalar(run1.kneeFound)})` : `the last that holds before ${scalar(a[firstFail].id)} (${scalar(get(a[firstFail], 'holds.failed'))})`}`]);
			out.push(['3 T_budget', `${num(factor, 2)} x ${big(knee)} = ${big(budget)} triangles per frame`]);
			tier = budget >= 587000 ? 'P100' : budget >= 421000 ? 'P50' : budget >= 283000 ? 'P25' : 'below P25';
			const states = [['S1 working', 67.3, 226.2], ['S2 worst', 141.3, 138.3], ['S3 before the replay', 92.3, 138.3], ['S3 replay', 110.8, 88.4]];
			const kMax = states.map(([name, f, v]) => `${name} ( ${num(budget / 2000, 1)} - ${f} ) / ${v} = ${num((budget / 2000 - f) / v)}`);
			out.push(['4 tier', `${tier} (rule B.3 line 3: P100 needs 587,000, P50 421,000, P25 283,000 triangles per frame)${tier === 'below P25' ? ' - the lesson does not fit at this rate: rule B.3 line 5' : ''}`]);
			out.push(['4 k_max per state', `${kMax.join('; ')} (k triangles per eye)`]);
			if (run1.options && run1.options.only) out.push(['', 'from an only=tiers run: three stages, so T_knee is one of 420 k / 614 k / 852 k or a lower bound']);
		}
	}

	// S1-07 form by the decided table of PERF_BUDGET D.2 (2026-12-03): the FULL shell at P100 and P50 when F1 holds by
	// the strict line, the picture form otherwise and always at P25. The reduced shell is withdrawn (S1, F-148); F2 is
	// printed as a measured reference only and decides nothing.
	const formRow = (f1, f2) => {
		const strict = (s) => holdsOf(s) && missOf(s) < 0.005;
		const text = (name, s) => (s ? `${name} ${strict(s) ? 'HOLDS' : 'fails'} (missed share ${num(missOf(s), 4)}, limit 0.005${holdsOf(s) ? '' : `; ${scalar(get(s, 'holds.failed'))}`})` : `${name} not run`);
		let form;
		if (!f1) form = 'picture form until run 2 has measured F1';
		else if (!tier) form = 'picture form until run 1 gives the tier (the full shell needs P100 or P50 and F1)';
		else if ((tier === 'P100' || tier === 'P50') && strict(f1)) form = 'FULL shell';
		else form = 'PICTURE form';
		return ['7 true-density step S1-07', `${form}${tier ? ` at tier ${tier}` : ''}; ${text('F1', f1)}; ${f2 ? `${text('F2', f2)} - a measured reference only (no reduced shell: PERF_BUDGET D.2)` : 'F2 not run (a reference only)'}`];
	};

	if (run2) {
		const two = byId(run2);
		const p = periodOf(two.R1);
		const step = stepOf(run2);
		const name = cpuName(run2);
		if (two.R1 && two.D1 && two.D2) {
			const dCpu = cpuOf(run2, two.D2) - cpuOf(run2, two.D1);
			const dCalls = callsOf(two.D2) - callsOf(two.D1);
			const cap = 200;
			if (!(dCalls > 0)) {
				out.push(['5 c_draw', `not derived: calls( D2 ) - calls( D1 ) = ${scalar(dCalls)}`]);
			} else if (!(dCpu >= 0.05) || !(dCpu >= 2 * step)) {
				out.push(['5 c_draw', `NOT RESOLVED: cpu( D2 ) - cpu( D1 ) = ${num(cpuOf(run2, two.D2), 3)} - ${num(cpuOf(run2, two.D1), 3)} = ${num(dCpu, 3)} ms (${name}) is under 0.05 ms or under twice the timer step (${scalar(step)} ms) -> draw-call limit = the cap, ${cap} per frame`]);
			} else {
				const cDraw = dCpu / dCalls;
				const room = 0.18 * p - cpuOf(run2, two.R1);
				const limit = Math.min(cap, callsOf(two.R1) + Math.floor(room / cDraw));
				out.push(['5 c_draw', `( ${num(cpuOf(run2, two.D2), 3)} - ${num(cpuOf(run2, two.D1), 3)} ms ) / ( ${scalar(callsOf(two.D2))} - ${scalar(callsOf(two.D1))} calls ) = ${num(cDraw * 1000, 2)} microseconds per draw call (${name})`]);
				out.push(['5 draw-call limit', `calls( R1 ) + floor( ( 0.18 x ${num(p)} - ${num(cpuOf(run2, two.R1), 3)} ) / c_draw ) = ${scalar(callsOf(two.R1))} + ${Math.floor(room / cDraw)} -> ${limit} per frame (cap ${cap})`]);
			}
		} else {
			out.push(['5 c_draw', 'not derived: stages R1, D1 and D2 are not all in the run-2 report']);
		}
		if (two.E1 && two.E2) {
			const dCpu = cpuOf(run2, two.E2) - cpuOf(run2, two.E1);
			const cHero = dCpu / 700;
			// 0.6 ms of the 1.0 ms simulation line at 90 Hz: the same share of the period at another rate.
			const share = Number.isFinite(p) ? (0.6 * p) / (1000 / 90) : 0.6;
			if (!(dCpu > 0)) out.push(['6 c_hero', `NOT RESOLVED: cpu( E2 ) - cpu( E1 ) = ${num(dCpu, 3)} ms (${name}) -> maximum = the cap, 1,000`]);
			else out.push(['6 c_hero', `( ${num(cpuOf(run2, two.E2), 3)} - ${num(cpuOf(run2, two.E1), 3)} ms ) / 700 = ${num(cHero * 1000, 3)} microseconds per instance (${name}); maximum = floor( ${num(share, 3)} ms / c_hero ) = ${Math.floor(share / cHero)} -> ${Math.min(1000, Math.floor(share / cHero))} (cap 1,000)${Math.floor(share / cHero) < 300 ? ' - UNDER 300: the 50 / 100 / 300 of D.3 are re-cut' : ''}`]);
		} else {
			out.push(['6 c_hero', 'not derived: stages E1 and E2 are not both in the run-2 report']);
		}
		out.push(formRow(two.F1, two.F2));
		if (two.C5 && isObj(two.C5.viewport)) {
			const v = two.C5.viewport;
			const took = v.tookEffect === true;
			out.push(['C5 viewport scale', `asked ${scalar(v.requested)} via ${scalar(v.wrapped)}; path ${scalar(v.path)}; read back ${Array.isArray(v.readBack) ? v.readBack.map((x) => (Array.isArray(x) ? x.join(' x ') : '?')).join(' | ') : '?'} against expected ${Array.isArray(v.expected) ? v.expected.join(' x ') : '?'} (full ${Array.isArray(v.fullSize) ? v.fullSize.join(' x ') : '?'}): ${took ? `TOOK EFFECT (fragment share ${scalar(v.fragmentShare)}); C5 ${holdsOf(two.C5) ? 'HOLDS' : `missed ${num(missOf(two.C5), 4)} against ${num(missOf(two.R0), 4)} in R0`} - fallback step 8 may use it` : `did NOT take effect (${scalar(v.tookEffect)}) - fallback step 8 may not rely on it`}`]);
		} else if (Array.isArray(run2.skipped) && run2.skipped.includes('C5')) {
			out.push(['C5 viewport scale', 'SKIPPED on this device: session.globals.requestViewportScale is not true (see the NOTE lines)']);
		} else {
			out.push(['C5 viewport scale', 'not in this run-2 report']);
		}
	} else {
		out.push(['5 c_draw, 6 c_hero', 'not derived: they need run 2 (?dev=sweep&run=2)']);
		out.push(formRow(null, null));
	}

	// Line 8: what the load is bound by, at k_fail / k_ref.
	{
		const one = run1 ? byId(run1) : {};
		const two = run2 ? byId(run2) : {};
		const aRef = run1 ? stagesOf(run1).find((s) => typeof s.id === 'string' && s.id[0] === 'A' && isObj(s.params) && s.params.k === run1.kFail) : null;
		const better = (s, ref) => {
			if (!s || !ref) return null;
			if (holdsOf(s)) return true;
			const before = missOf(ref);
			return before > 0 && missOf(s) <= before / 2;
		};
		const say = (name, s, ref, refName) => (s && ref ? `${name} ${holdsOf(s) ? 'HOLDS' : `missed ${num(missOf(s), 4)} against ${num(missOf(ref), 4)} in ${refName}${better(s, ref) ? ' (halved)' : ''}`}` : `${name} not available`);
		const b1 = better(one.B1, aRef);
		const b2 = better(one.B2, aRef);
		const c2 = better(two.C2, two.R0);
		const c3 = better(two.C3, two.R0);
		const c4 = better(two.C4, two.R0);
		const aName = aRef ? scalar(aRef.id) : 'the A stage at k_fail';
		out.push(['8 facts', `${say('B1', one.B1, aRef, aName)}; ${say('B2', one.B2, aRef, aName)}; ${say('C1', two.C1, two.R0, 'R0')}; ${say('C2', two.C2, two.R0, 'R0')}; ${say('C3', two.C3, two.R0, 'R0')}; ${say('C4', two.C4, two.R0, 'R0')}`]);
		const failing = [aRef, two.R0].filter((s) => s && !holdsOf(s));
		const cpuBound = failing.filter((s) => isObj(s.cpu) && s.cpu.p95Ms > 0.36 * periodOf(s));
		let verdict;
		if (run1 && run2 && run1.kFail !== run2.kRef) out.push(['', `NOTE: run 2 ran at k_ref ${scalar(run2.kRef)}, run 1 found k_fail ${scalar(run1.kFail)}: the two halves of the test are at different loads`]);
		const unusable = [aRef, one.B1, one.B2, two.R0, two.C2, two.C3, two.C4].filter((s) => s && !validOf(s));
		if (unusable.length) {
			verdict = `not decided: ${unusable.map((s) => scalar(s.id)).join(', ')} not valid (B.2 line 5); no bound is derived from invalid stages`;
		} else if (!failing.length && (aRef || two.R0)) {
			verdict = `nothing to diagnose: ${[aRef ? `${aName} holds` : '', two.R0 ? 'R0 holds' : ''].filter(Boolean).join(' and ')} - no stage fails at this k${run1 && run1.kneeFound === false ? ' (kneeFound false: every stage of group A held on this device)' : ''}`;
		} else if (cpuBound.length) {
			verdict = `CPU-BOUND: cpu p95 ${cpuBound.map((s) => `${num(s.cpu.p95Ms)} ms in ${scalar(s.id)}`).join(', ')} is over 0.36 x P = ${num(0.36 * periodOf(cpuBound[0]))} ms - neither GPU test means anything until that is fixed`;
		} else if (b1 === null || c2 === null) {
			verdict = `not decided: the test needs B1 and B2 of run 1 AND C2, C3 and C4 of run 2 (${b1 === null ? 'run 1 stages missing' : 'run 2 stages missing'})`;
		} else {
			const vertex = (b1 || b2) && !c2;
			const fragment = (c2 || c3) && !b1;
			verdict = vertex && fragment ? 'BOTH vertex- and fragment-bound: the ladder is walked in its written order' : vertex ? `VERTEX-BOUND${c4 ? ', and VERTEX-SHADER-BOUND (C4): the far mesh gets a reduced vertex path first' : ''}: ladder steps 2-4; lane-group culling is headroom only` : fragment ? 'FRAGMENT-BOUND: ladder step 1 and a cheaper cell shader (C3 is the upper bound of what that buys)' : `no test passes (B1 ${b1}, B2 ${b2}, C2 ${c2}, C3 ${c3}, C4 ${c4}): not decided by these stages`;
		}
		out.push(['8 bound by', verdict]);
	}
	table(out);

	rest(['kind', 'collectedAt', 'collectionErrors', 'stages', 'notes', 'boot', 'views']);
	finish(0);
}

const settleText = (settle) =>
	isObj(settle)
		? `waited ${scalar(settle.ms)} ms (${scalar(settle.frames)} frames); controller models loaded: ${scalar(settle.controllerModelsLoaded)}, seen at ${scalar(settle.modelsLoadedMs)} ms; timed out: ${scalar(settle.timedOut)}. Rule: ${scalar(settle.rule)}`
		: isNa(settle)
			? settle
			: `${UNAVAILABLE}: schema 1 report - there was NO settle wait: the statistics start at the session start and may contain the controller-model load`;

if (shown.kind === 'fps') {
	heading('headline');
	const lines = Array.isArray(report.lines) ? report.lines : [];
	const flags = get(report, 'timing.flags');
	table([
		['read-out line 1', lines[0] || missing],
		['read-out line 2', lines[1] || missing],
		['read-out line 3', lines[2] || missing],
		['report number', `${scalar(report.sequence)} of at most ${scalar(report.reportMax === undefined ? 10 : report.reportMax)}, ${scalar(report.sessionSeconds)} s into the session${report.trigger === 'motion-window-end' ? ' (sent because a motion window closed)' : ''}`],
		['session frame rate', pick('timing.frameRate')],
		['settle', settleText(get(report, 'timing.settle'))],
		['window', `${scalar(pick('timing.windowMs'))} ms`],
		['XR frame intervals', stats(get(report, 'timing.xrFrameTime'))],
		['loop callback intervals', stats(get(report, 'timing.callback'))],
		['cpu per frame', isObj(report.cpu) ? `mean ${scalar(report.cpu.meanMs)} | p50 ${scalar(report.cpu.p50Ms)} | p95 ${scalar(report.cpu.p95Ms)} | max ${scalar(report.cpu.maxMs)} ms over ${scalar(report.cpu.frames)} frames, from ${scalar(report.cpu.from)} to ${scalar(report.cpu.to)}` : report.cpu === undefined ? `${UNAVAILABLE}: a report from before the cpu block existed` : report.cpu],
		['WebGL context lost', isObj(report.contextLost) ? `${scalar(report.contextLost.lost)} time(s)` : report.contextLost === undefined ? missing : report.contextLost],
		['FLAGS', Array.isArray(flags) ? (flags.length ? flags : 'none') : missing],
		['draw calls / triangles', `${scalar(pick('render.calls'))} / ${scalar(pick('render.triangles'))} (previous frame, both eyes)`],
		errorRow,
	]);
	motionWindowRows();
	rest(['kind', 'lines', 'timing', 'sequence', 'sessionSeconds', 'collectedAt', 'collectionErrors', 'motionWindows', 'trigger', 'reportMax']);
	finish(0);
}

/**
 * Motion windows (src/render/motion-window.js via src/dev/fps-hud.js; PERF_BUDGET D.7 V-R6, D.8 AP-3): every
 * window of the SAME page load (same pageLoadedAt and sender, any fps report of it), the newest record of each
 * window kept, oldest first. A report keeps at most 8 windows; the merge recovers the ones it has overwritten.
 */
/**
 * The ride-hitch diagnostics of one window (src/render/motion-window.js, render review 2026-12-10 part 3.3):
 * when the longest interval ended, renderer.info resource changes inside the window, and whether the longest
 * interval followed one. Reports from before 37656a0 lack them: said so, never guessed.
 */
function windowDiagnostics(w) {
	if (w.resourceChanges === undefined && w.maxAtMs === undefined && w.maxAfterChange === undefined)
		return '; diagnostics: not in this report (sent before 37656a0)';
	const at = typeof w.maxAtMs === 'number' && w.maxAtMs >= 0 ? `${(w.maxAtMs / 1000).toFixed(3)} s after the window opened` : 'no interval yet';
	const rc = typeof w.resourceChanges === 'number' ? `${w.resourceChanges}${w.resourceChanges > 0 ? ' (V-R5 wants 0)' : ''}` : scalar(w.resourceChanges);
	const after = w.maxAfterChange === true ? 'YES (the longest frame was a compile / first-upload frame)' : w.maxAfterChange === false ? 'no' : scalar(w.maxAfterChange);
	return `; longest at ${at}; resourceChanges ${rc}; longest after a change: ${after}`;
}

/**
 * renderer.info counts (report.render: geometries / programs / textures) of the newest report of this page load
 * sent BEFORE the window opened and the oldest sent AFTER it closed (DC-070: "render.geometries the same before
 * and after the ride"). Report times are sessionSeconds; the window's are sessionS + durationS.
 */
function resourcesAround(w, entries) {
	if (!(typeof w.sessionS === 'number') || w.open !== false) return '';
	const end = w.sessionS + (Number(w.durationS) || 0);
	const timed = entries
		.map((e) => e.report)
		.filter((r) => isObj(r) && typeof r.sessionSeconds === 'number' && isObj(r.render))
		.sort((a, b) => a.sessionSeconds - b.sessionSeconds);
	let before = null;
	let after = null;
	for (const r of timed) {
		if (r.sessionSeconds <= w.sessionS) before = r;
		else if (r.sessionSeconds >= end && !after) after = r;
	}
	const counts = (r) => `geometries ${scalar(r.render.geometries)} / programs ${scalar(r.render.programs)} / textures ${scalar(r.render.textures)} (report at ${scalar(r.sessionSeconds)} s)`;
	if (!before || !after) return `; render counts around the window: ${before ? '' : 'no report before it'}${!before && !after ? ', ' : ''}${after ? '' : 'no report after it'}`;
	const keys = ['geometries', 'programs', 'textures'];
	const diff = keys.filter((k) => before.render[k] !== after.render[k]);
	return `; render before ${counts(before)}, after ${counts(after)}: ${diff.length ? `CHANGED (${diff.join(', ')})` : 'same'}`;
}

function motionWindowRows() {
	const mw = report.motionWindows;
	heading('motion windows (approach glides, rides) - PERF_BUDGET D.8 AP-3 / D.7 V-R6');
	if (mw === undefined) {
		print(`${UNAVAILABLE}: a report from before the motion-window read-out existed`);
		return;
	}
	if (!isObj(mw) || !Array.isArray(mw.list)) {
		print(`${UNAVAILABLE}: motionWindows is not an object with a list`);
		return;
	}
	const rules = isObj(mw.rules) ? mw.rules : {};
	const page = report.pageLoadedAt;
	const same = chosen.filter(
		(e) => !e.broken && e.label === shown.label && e.sender.address === shown.sender.address && isObj(e.report) && e.report.pageLoadedAt === page && isObj(e.report.motionWindows) && Array.isArray(e.report.motionWindows.list),
	);
	const byKey = new Map();
	for (const e of same.indexOf(shown) >= 0 ? same : same.concat([shown]))
		for (const w of e.report.motionWindows.list) if (isObj(w)) byKey.set(`${w.id}@${w.startS}`, w);
	const list = [...byKey.values()].sort((a, b) => (Number(a.startS) || 0) - (Number(b.startS) || 0));
	table([
		['rules', `missed / frames < ${scalar(rules.missedRatioBelow)}; longest interval < ${scalar(rules.longestIntervalBelowPeriods)} periods; p95 <= ${scalar(rules.p95AtMostPeriods)} periods (${scalar(rules.source)})`],
		['judged on', shown.label === 'DEVICE' ? scalar(rules.judgedOn) : `${shown.label}: INFO only, not a headset result`],
		['merged from', `${same.length} fps report(s) of this page load (${scalar(page)})`],
	]);
	if (!list.length) {
		print('no motion window recorded in this page load (no approach glide or ride has started)');
		return;
	}
	const rows = list.map((w) => [
		`${scalar(w.id)} at ${w.sessionS === undefined || w.sessionS === null ? `page ${scalar(w.startS)}` : `session ${scalar(w.sessionS)}`} s`,
		`${scalar(w.verdict)}: ${scalar(w.durationS)} s, ${scalar(w.frames)} frames, missed ${scalar(w.missed)} (ratio ${scalar(w.missedRatio)}), longest ${scalar(w.maxIntervalMs)} ms = ${scalar(w.maxPeriods)} P, p95 ${scalar(w.p95Periods)} P, period ${scalar(w.periodMs)} ms, pauses ${scalar(w.pauses)}` +
			(Array.isArray(w.failing) && w.failing.length ? `; failing: ${w.failing.join('; ')}` : '') +
			(w.note ? `; NOTE ${scalar(w.note)}` : '') +
			windowDiagnostics(w) +
			resourcesAround(w, same.indexOf(shown) >= 0 ? same : same.concat([shown])),
	]);
	table(rows);
	const changed = list.filter((w) => typeof w.resourceChanges === 'number' && w.resourceChanges > 0);
	if (changed.length)
		print(
			`WARNING (V-R5): ${changed.length} window(s) changed renderer.info programs / geometries / textures while the world moved (${changed.map((w) => `${scalar(w.id)} ${w.resourceChanges}x`).join(', ')}): a compile or first upload inside the window; DC-070 wants resourceChanges 0`,
		);
	const closed = list.filter((w) => w.open === false);
	const fails = closed.filter((w) => w.pass === false);
	const open = list.length - closed.length;
	print(
		`SUMMARY: ${closed.length} closed window(s), ${closed.length - fails.length} pass, ${fails.length} fail` +
			(open ? `, ${open} still open (partial, not judged)` : '') +
			(shown.label === 'DEVICE' ? '' : ' - EMULATOR numbers: INFO only'),
	);
}

// xrinfo (and sweep, until it has a view of its own: rows simply say "not in the report")
const layer = report.layer;
let layerText = missing;
if (isNa(layer)) layerText = layer;
else if (isObj(layer) && layer.path === 'projection') layerText = `projection layer (WebXR Layers) ${scalar(layer.textureWidth)} x ${scalar(layer.textureHeight)}`;
else if (isObj(layer)) layerText = `${scalar(layer.path)} ${scalar(layer.framebufferWidth)} x ${scalar(layer.framebufferHeight)}`;
const viewList = get(report, 'views.list');
let eyes = missing;
if (isNa(report.views)) eyes = report.views;
else if (Array.isArray(viewList))
	eyes =
		`${scalar(get(report, 'views.count'))} views: ` +
		viewList
			.map((v) => {
				if (!isObj(v)) return `(not a view: ${scalar(v)})`;
				return `${scalar(v.eye)} ${Array.isArray(v.viewport) ? `${scalar(v.viewport[2])} x ${scalar(v.viewport[3])} at ${scalar(v.viewport[0])},${scalar(v.viewport[1])}` : scalar(v.viewport)}`;
			})
			.join(' | ');
const msaa = report.msaa;
const msaaInputs = isObj(msaa) && isObj(msaa.inputs) ? msaa.inputs : {};
const timing = report.timing;
const windows = isObj(timing) && Array.isArray(timing.windows) ? timing.windows : null;

function windowText(w) {
	if (!isObj(w)) return isNa(w) ? w : missing;
	const basis = typeof w.basis === 'string' ? w.basis : 'xrFrameTime';
	return `${stats(w[basis])} [${basis}; window ${scalar(w.windowMs)} ms opened ${scalar(w.openedMs)} ms after the session start; restarts ${Array.isArray(w.restarts) && w.restarts.length ? scalar(w.restarts) : 'none'}]`;
}

const timingRows = [];
if (windows) {
	timingRows.push(['settle before window 1', settleText(timing.settle)]);
	timingRows.push(['frame period', `${scalar(pick('timing.periodMs'))} ms; missed = ${scalar(pick('timing.missedMeans'))}`]);
	windows.forEach((w, i) => {
		timingRows.push([`frame timing, window ${i + 1}`, windowText(w)]);
		if (isObj(w) && Array.isArray(w.flags) && w.flags.length) timingRows.push([`  window ${i + 1} FLAGS`, w.flags]);
		if (isObj(w) && isObj(w.callback)) timingRows.push([`  window ${i + 1} loop callback`, stats(w.callback)]);
		if (isObj(w) && w.cpu !== undefined) timingRows.push([`  window ${i + 1} cpu per frame`, isObj(w.cpu) ? `mean ${scalar(w.cpu.meanMs)} | p50 ${scalar(w.cpu.p50Ms)} | p95 ${scalar(w.cpu.p95Ms)} | max ${scalar(w.cpu.maxMs)} ms over ${scalar(w.cpu.frames)} frames (callback start to the return of renderer.render)` : w.cpu]);
	});
	timingRows.push(['session visibility changes', Array.isArray(timing.visibilityChanges) && timing.visibilityChanges.length ? timing.visibilityChanges : 'none']);
} else {
	const basis = get(report, 'timing.basis');
	timingRows.push(['settle', settleText(undefined)]);
	timingRows.push(['frame timing', typeof basis === 'string' ? `${stats(get(report, `timing.${basis}`))} [${basis}, period ${scalar(pick('timing.periodMs'))} ms, window ${scalar(pick('timing.windowMs'))} ms]` : pick('timing')]);
}

heading('headline');
table([
	['sequence', report.sequence === 2 ? '2 of 2 (both timing windows)' : report.sequence === 1 ? '1 of 2 (the same report follows again with the second timing window, about 13 s later)' : scalar(report.sequence === undefined ? 'schema 1: a single report' : report.sequence)],
	['GPU (unmasked renderer)', pick('webgl.unmaskedRenderer')],
	['GPU vendor', pick('webgl.unmaskedVendor')],
	['WebGL', `${scalar(pick('webgl.version'))} | GLSL ${scalar(pick('webgl.shadingLanguageVersion'))}`],
	['user agent', pick('page.userAgent')],
	['layer path and size', layerText],
	['eye viewports', eyes],
	['depth', `the browser offers a depth-stencil texture: ${scalar(pick('msaa.inputs.depthStencilTextureSupplied'))}; layer.ignoreDepthValues ${scalar(pick('layer.ignoreDepthValues'))} (three.js takes the texture only when this is not true)`],
	['frame rate', `${scalar(pick('session.frameRate'))} Hz of ${scalar(pick('session.supportedFrameRates'))}; updateTargetFrameRate ${scalar(pick('session.updateTargetFrameRate'))}`],
	['MSAA resolve path (derived)', isObj(msaa) ? `${scalar(msaa.path)} - ${scalar(msaa.reason)}` : isNa(msaa) ? msaa : missing],
	['MSAA inputs (facts)', isObj(msaa) ? `target samples ${scalar(msaaInputs.targetSamples)}, MAX_SAMPLES ${scalar(msaaInputs.maxSamples)}, bound framebuffer SAMPLES ${scalar(msaaInputs.boundFramebufferSamples)}, render-to-texture extension ${scalar(msaaInputs.extensionListed)}, "extension was disabled" warnings ${scalar(msaaInputs.disabledWarningCount)}, agrees with three.js internals ${scalar(msaa.agreesWithThreeInternals)}` : isNa(msaa) ? msaa : missing],
	['foveation', `layer.fixedFoveation ${scalar(pick('layer.fixedFoveation'))} (what is applied); three.js asked for ${scalar(pick('three.foveation'))}`],
	...timingRows,
	['draw calls / triangles', `${scalar(pick('three.info.calls'))} / ${scalar(pick('three.info.triangles'))} (previous frame, both eyes; of these the read-out's own panel: ${scalar(pick('readOut.drawCalls'))} calls)`],
	['reference space', pick('session.referenceSpace')],
	['panel in the headset', isObj(report.panel) ? `text ${scalar(report.panel.textDeg)} degrees high, ${scalar(report.panel.rows)} rows, fits ${scalar(report.panel.fits)}` : isNa(report.panel) ? report.panel : missing],
	errorRow,
]);

if (Array.isArray(report.predictions)) {
	heading(`E-R3-01 predictions${shown.label === 'DEVICE' ? '' : ` (${shown.label} values: not headset results)`}`);
	for (const p of report.predictions) {
		if (!isObj(p)) continue;
		row(`${scalar(p.id).padStart(2)} ${scalar(p.verdict).padEnd(6)}`, `${scalar(p.claim)}  ->  ${scalar(p.actual)}`, 9);
	}
}

if (Array.isArray(report.unavailable)) {
	heading(`unavailable (${report.unavailable.length})`);
	for (const line of report.unavailable) print(scalar(line));
}

rest(['kind', 'predictions', 'unavailable', 'collectedAt', 'collectionErrors']);
finish(0);
NODE
