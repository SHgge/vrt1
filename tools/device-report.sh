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
#                 sweep (reserved for the instance sweep)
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
		['report number', `${scalar(report.sequence)} of at most 10, ${scalar(report.sessionSeconds)} s into the session`],
		['session frame rate', pick('timing.frameRate')],
		['settle', settleText(get(report, 'timing.settle'))],
		['window', `${scalar(pick('timing.windowMs'))} ms`],
		['XR frame intervals', stats(get(report, 'timing.xrFrameTime'))],
		['loop callback intervals', stats(get(report, 'timing.callback'))],
		['FLAGS', Array.isArray(flags) ? (flags.length ? flags : 'none') : missing],
		['draw calls / triangles', `${scalar(pick('render.calls'))} / ${scalar(pick('render.triangles'))} (previous frame, both eyes)`],
		errorRow,
	]);
	rest(['kind', 'lines', 'timing', 'sequence', 'sessionSeconds', 'collectedAt', 'collectionErrors']);
	finish(0);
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
