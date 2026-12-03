#!/bin/bash
# Prints the read-outs the headset (or the emulator) sent to this Mac (owner: qa-verifier with
# quest-render-engineer; task T-003, experiment E-R3-01).
#
# Usage:
#   bash tools/device-report.sh [--kind xrinfo|fps] [--all | --json]
#
#   (no option)   the newest report in a readable aligned form: headline first (emulator or device,
#                 GPU string, layer path and size, frame rates, MSAA resolve path, frame timing, the
#                 E-R3-01 predictions), then every other value
#   --kind <k>    only reports of that kind: xrinfo (the ?xrinfo=1 read-out) or fps (the ?fps=1 lines)
#   --all         list the report files, oldest first: UTC time, kind, emulator or device, sender
#   --json        the raw newest file
#
# Where they come from: a page opened from the dev server (tools/dev.sh) with ?xrinfo=1 or ?fps=1
#   POSTs its read-out to /__device-report (src/dev/xr-info.js); the dev server (webpack.config.cjs)
#   writes .claude/state/device-reports/<UTC yyyymmdd-hhmmss>-<kind>.json. The folder is git-ignored
#   scratch: copy the numbers that matter into docs/agent/PERF_BUDGET.md and DEVICE_CHECKS.md.
# Read this first: "EMULATOR" in the first line means desktop Chrome with IWER - NOT a headset.
#   A value the page could not read is "unavailable: <reason>".
# Exit: 0 printed | 1 no report (of that kind) exists | 2 usage.
# No npm dependency: plain Node from tools/env.sh.

. "$(CDPATH= cd -- "$(dirname "$0")" > /dev/null 2>&1 && pwd)/env.sh" || exit 1
[ -f "$ROOT/package.json" ] || { echo "device-report.sh: repo root not found (ROOT='$ROOT')"; exit 1; }

usage() {
	sed -n '2,21p' "$0" | sed 's/^# \{0,1\}//'
}

MODE="show"
KIND=""
while [ $# -gt 0 ]; do
	case "$1" in
		--all) MODE="all"; shift ;;
		--json) MODE="json"; shift ;;
		--kind)
			case "$2" in
				xrinfo | fps) KIND="$2" ;;
				*) echo "--kind needs xrinfo or fps"; exit 2 ;;
			esac
			shift 2 ;;
		-h | --help) usage; exit 0 ;;
		*) echo "unknown argument '$1'"; usage; exit 2 ;;
	esac
done

command -v node > /dev/null 2>&1 || { echo "device-report.sh: node not found (see tools/env.sh)"; exit 1; }

node - "$ROOT/.claude/state/device-reports" "$MODE" "$KIND" << 'NODE'
'use strict';
const fs = require('fs');
const path = require('path');

const [dir, mode, kind] = process.argv.slice(2);
const rel = path.join('.claude', 'state', 'device-reports');
const NAME = /^(\d{8})-(\d{6})-([a-z0-9]+)(?:-\d+)?\.json$/;

let files = [];
try {
	files = fs.readdirSync(dir).filter((name) => NAME.test(name));
} catch (_err) {
	files = [];
}
// The names start with the UTC time: alphabetical order is time order.
files.sort();
if (kind) files = files.filter((name) => NAME.exec(name)[3] === kind);
if (!files.length) {
	console.log(`no ${kind ? kind + ' ' : ''}report in ${rel}/`);
	console.log('Open https://<this Mac>:8081/?xrinfo=1 (or ?fps=1) from the dev server and enter VR;');
	console.log('"bash tools/dev.sh status" prints the address for the headset.');
	process.exit(1);
}

function load(name) {
	try {
		const stored = JSON.parse(fs.readFileSync(path.join(dir, name), 'utf8'));
		return { server: stored.server || {}, report: stored.report || {} };
	} catch (err) {
		return { server: {}, report: {}, broken: err.message };
	}
}

function when(name) {
	const m = NAME.exec(name);
	const d = m[1];
	const t = m[2];
	return `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6)} ${t.slice(0, 2)}:${t.slice(2, 4)}:${t.slice(4)} UTC`;
}

function sourceOf(report) {
	if (report.emulator === true) return 'EMULATOR (IWER) - desktop Chrome, NOT a headset';
	if (report.emulator === false) return 'DEVICE (native WebXR, no emulator)';
	return 'unknown source (the report has no "emulator" field)';
}

if (mode === 'all') {
	for (const name of files) {
		const { server, report, broken } = load(name);
		const source = broken ? `unreadable: ${broken}` : report.emulator === true ? 'EMULATOR' : report.emulator === false ? 'DEVICE' : 'unknown';
		console.log(`${when(name)}  ${NAME.exec(name)[3].padEnd(8)}${source.padEnd(10)}from ${String(server.remoteAddress || '?').padEnd(18)}${name}`);
	}
	console.log(`${files.length} report${files.length === 1 ? '' : 's'} in ${rel}/`);
	process.exit(0);
}

const newest = files[files.length - 1];
if (mode === 'json') {
	process.stdout.write(fs.readFileSync(path.join(dir, newest), 'utf8'));
	process.exit(0);
}

const { server, report, broken } = load(newest);
if (broken) {
	console.log(`${rel}/${newest} is not readable JSON: ${broken}`);
	process.exit(1);
}

const UNAVAILABLE = 'unavailable';
const isNa = (v) => typeof v === 'string' && v.indexOf(UNAVAILABLE) === 0;
const WIDTH = 110;

function scalar(v) {
	if (v === null || v === undefined) return 'null';
	if (Array.isArray(v)) return v.length ? v.map(scalar).join(', ') : '(none)';
	if (typeof v === 'object') return JSON.stringify(v);
	return String(v);
}

/** Prints "label  value", the value wrapped under itself. */
function row(label, value, pad) {
	const indent = ' '.repeat(pad + 2);
	const room = Math.max(30, WIDTH - pad - 2);
	const words = scalar(value).split(' ');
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
	console.log(label.padEnd(pad) + '  ' + lines.join('\n' + indent));
}

function table(rows) {
	const pad = Math.min(48, rows.reduce((max, r) => Math.max(max, r[0].length), 0));
	for (const [label, value] of rows) row(label, value, pad);
}

function heading(text) {
	console.log('');
	console.log(`-- ${text} ${'-'.repeat(Math.max(3, WIDTH - text.length - 4))}`);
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
	if (!s || isNa(s)) return s || `${UNAVAILABLE}: not in the report`;
	return `mean ${s.meanMs} | p50 ${s.p50Ms} | p95 ${s.p95Ms} | p99 ${s.p99Ms} | max ${s.maxMs} | min ${s.minMs} ms over ${s.frames} frames; missed ${scalar(s.missed)}` + (s.overwritten ? ` (${s.overwritten} older intervals overwritten)` : '');
}

function get(object, dotted) {
	let value = object;
	for (const key of dotted.split('.')) {
		if (value === null || value === undefined || isNa(value)) return value === null ? undefined : value;
		value = value[key];
	}
	return value;
}

const missing = `${UNAVAILABLE}: not in the report`;
const pick = (dotted) => {
	const value = get(report, dotted);
	return value === undefined ? missing : value;
};

console.log(`${String(report.kind || '?').toUpperCase()} report - ${sourceOf(report)}`);
table([
	['file', `${rel}/${newest}`],
	['received', `${when(newest)} from ${server.remoteAddress || '?'} (host ${server.host || '?'}, ${server.bytes || '?'} bytes)`],
	['collected (page clock)', report.collectedAt || missing],
]);

if (report.kind === 'fps') {
	heading('headline');
	const lines = Array.isArray(report.lines) ? report.lines : [];
	table([
		['read-out line 1', lines[0] || missing],
		['read-out line 2', lines[1] || missing],
		['read-out line 3', lines[2] || missing],
		['report number', `${scalar(report.sequence)} of at most 10, ${scalar(report.sessionSeconds)} s into the session`],
		['session frame rate', pick('timing.frameRate')],
		['XR frame intervals', stats(get(report, 'timing.xrFrameTime'))],
		['loop callback intervals', stats(get(report, 'timing.callback'))],
		['draw calls / triangles', `${scalar(pick('render.calls'))} / ${scalar(pick('render.triangles'))} (previous frame, both eyes)`],
	]);
	heading('everything else');
	const rest = { ...report };
	for (const key of ['kind', 'lines', 'timing', 'sequence', 'sessionSeconds', 'collectedAt']) delete rest[key];
	table(flatten(rest, '', []));
	process.exit(0);
}

// xrinfo (and any unknown kind: headline rows simply say "not in the report")
const layer = report.layer;
let layerText = missing;
if (isNa(layer)) layerText = layer;
else if (layer && layer.path === 'projection') layerText = `projection layer (WebXR Layers) ${scalar(layer.textureWidth)} x ${scalar(layer.textureHeight)}`;
else if (layer) layerText = `${scalar(layer.path)} ${scalar(layer.framebufferWidth)} x ${scalar(layer.framebufferHeight)}`;
const viewList = get(report, 'views.list');
let eyes = missing;
if (isNa(report.views)) eyes = report.views;
else if (Array.isArray(viewList))
	eyes = `${scalar(get(report, 'views.count'))} views: ` + viewList.map((v) => `${scalar(v.eye)} ${Array.isArray(v.viewport) ? `${v.viewport[2]} x ${v.viewport[3]} at ${v.viewport[0]},${v.viewport[1]}` : scalar(v.viewport)}`).join(' | ');
const msaa = report.msaa;
const basis = get(report, 'timing.basis');

heading('headline');
table([
	['GPU (unmasked renderer)', pick('webgl.unmaskedRenderer')],
	['GPU vendor', pick('webgl.unmaskedVendor')],
	['WebGL', `${scalar(pick('webgl.version'))} | GLSL ${scalar(pick('webgl.shadingLanguageVersion'))}`],
	['user agent', pick('page.userAgent')],
	['layer path and size', layerText],
	['eye viewports', eyes],
	['depth handed to three.js', `layer.ignoreDepthValues ${scalar(pick('layer.ignoreDepthValues'))}; depth-stencil texture supplied: ${scalar(pick('msaa.inputs.depthStencilTextureSupplied'))}`],
	['frame rate', `${scalar(pick('session.frameRate'))} Hz of ${scalar(pick('session.supportedFrameRates'))}; updateTargetFrameRate ${scalar(pick('session.updateTargetFrameRate'))}`],
	['MSAA resolve path (derived)', isNa(msaa) || !msaa ? msaa || missing : `${scalar(msaa.path)} - ${scalar(msaa.reason)}`],
	['MSAA inputs (facts)', isNa(msaa) || !msaa ? msaa || missing : `target samples ${scalar(msaa.inputs.targetSamples)}, MAX_SAMPLES ${scalar(msaa.inputs.maxSamples)}, bound framebuffer SAMPLES ${scalar(msaa.inputs.boundFramebufferSamples)}, render-to-texture extension ${scalar(msaa.inputs.extensionListed)}, "extension was disabled" warnings ${scalar(msaa.inputs.disabledWarningCount)}, agrees with three.js internals ${scalar(msaa.agreesWithThreeInternals)}`],
	['foveation', `three.js ${scalar(pick('three.foveation'))}; layer.fixedFoveation ${scalar(pick('layer.fixedFoveation'))}`],
	['frame timing', basis ? `${stats(get(report, `timing.${basis}`))} [${basis}, period ${scalar(pick('timing.periodMs'))} ms, window ${scalar(pick('timing.windowMs'))} ms]` : pick('timing')],
	['draw calls / triangles', `${scalar(pick('three.info.calls'))} / ${scalar(pick('three.info.triangles'))} (previous frame, both eyes)`],
	['reference space', pick('session.referenceSpace')],
	['panel in the headset', report.panel ? `text ${scalar(report.panel.textDeg)} degrees high, ${scalar(report.panel.rows)} rows, fits ${scalar(report.panel.fits)}` : missing],
	['collection errors', Array.isArray(report.collectionErrors) && report.collectionErrors.length ? report.collectionErrors : 'none'],
]);

if (Array.isArray(report.predictions)) {
	heading(`E-R3-01 predictions${report.emulator ? ' (EMULATOR values: not headset results)' : ''}`);
	for (const p of report.predictions) row(`${String(p.id).padStart(2)} ${String(p.verdict).padEnd(6)}`, `${p.claim}  ->  ${scalar(p.actual)}`, 9);
}

if (Array.isArray(report.unavailable)) {
	heading(`unavailable (${report.unavailable.length})`);
	for (const line of report.unavailable) console.log(line);
}

heading('everything else');
const rest = { ...report };
for (const key of ['kind', 'predictions', 'unavailable', 'collectedAt', 'collectionErrors']) delete rest[key];
table(flatten(rest, '', []));
NODE
