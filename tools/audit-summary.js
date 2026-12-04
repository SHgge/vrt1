#!/usr/bin/env node
// Pretty-printer for the [AUDIT] JSON of src/dev/audit.js (owner: qa-verifier). No dependencies.
//
// Usage: node tools/audit-summary.js <audit.json>          human summary
//        node tools/audit-summary.js --json <audit.json>   the same object, indented
// Exit:  0 no assertion failed | 1 at least one failed | 3 unreadable input

'use strict';

const fs = require('fs');

const args = process.argv.slice(2);
const jsonOnly = args[0] === '--json';
const file = jsonOnly ? args[1] : args[0];
let audit;
try {
	audit = JSON.parse(fs.readFileSync(file, 'utf8'));
} catch (err) {
	console.error(`audit-summary: cannot read ${file}: ${err.message}`);
	process.exit(3);
}

const failed = (audit.assertions || []).filter((a) => a.pass === false);

if (jsonOnly) {
	console.log(JSON.stringify(audit, null, '\t'));
	process.exit(failed.length ? 1 : 0);
}

function pad(value, width, right) {
	const text = String(value);
	if (text.length >= width) return text;
	const fill = ' '.repeat(width - text.length);
	return right ? fill + text : text + fill;
}

const lines = [];
const state = audit.state || {};
const xr = state.xr;
lines.push(
	xr
		? `frame: emulated XR (presenting ${xr.presenting}, eye ${JSON.stringify(xr.eye)}, ${xr.inputSources} input sources)`
		: `frame: desktop, view ${state.view || '(app default)'}`,
);

const t = audit.totals || {};
lines.push('');
lines.push('scene totals (visible meshes)');
lines.push(
	`  meshes ${t.meshes}  triangles ${t.triangles}  materials ${t.materials}  |  ` +
		`draw calls ${t.drawCalls}  rendered triangles ${t.renderedTriangles}  |  ` +
		`geometries ${t.geometries}  textures ${t.textures}  programs ${t.programs}`,
);

const inventory = audit.inventory || [];
if (inventory.length) {
	lines.push('');
	lines.push('named objects (Cockpit_*, UI_*, Artery_*, Cell_*)');
	lines.push(`  ${pad('name', 30)}${pad('meshes', 8, true)}${pad('tris', 9, true)}${pad('mats', 6, true)}   size mm (x, y, z)`);
	for (const row of inventory) {
		lines.push(
			`  ${pad(row.name, 30)}${pad(row.meshes, 8, true)}${pad(row.triangles, 9, true)}${pad(row.materials, 6, true)}   ` +
				(row.sizeMm ? row.sizeMm.join(' x ') : '-'),
		);
	}
}

lines.push('');
lines.push('assertions');
for (const a of audit.assertions || []) {
	lines.push(`  ${a.pass ? 'PASS' : 'FAIL'}  ${pad(a.id, 22)} ${a.detail || ''}`);
}
lines.push('');
lines.push(
	failed.length
		? `${failed.length} assertion(s) FAILED: ${failed.map((a) => a.id).join(', ')}`
		: `all ${(audit.assertions || []).length} assertions pass`,
);

console.log(lines.join('\n'));
process.exit(failed.length ? 1 : 0);
