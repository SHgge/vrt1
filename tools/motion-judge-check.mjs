#!/usr/bin/env node
// Equivalence check (owner: qa-verifier): src/dev/motion-judge.js `judgeWindowRecord` must give exactly the
// result of src/render/motion-window.js `judgeMotionWindow` for the same record (the dev mirror keeps the
// judge out of the production main chunk; see the header of src/dev/motion-judge.js).
//
// Usage: node tools/motion-judge-check.mjs [<repo root>]
// How:   the three source files are copied into a temporary folder marked "type": "module" (the repository
//        is CommonJS by default), records are made through the module's own begin / update / end API (real
//        histograms) plus edge cases, and both judges are compared field by field.
// Prints one PASS or FAIL line; exit 0 / 1.
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(process.argv[2] || join(dirname(fileURLToPath(import.meta.url)), '..'));
const tmp = mkdtempSync(join(tmpdir(), 'motion-judge-'));
let code = 1;
try {
	writeFileSync(join(tmp, 'package.json'), '{ "type": "module" }\n');
	for (const rel of ['src/render/motion-window.js', 'src/render/budget.js', 'src/dev/motion-judge.js']) {
		mkdirSync(dirname(join(tmp, rel)), { recursive: true });
		copyFileSync(join(root, rel), join(tmp, rel));
	}
	const mw = await import(pathToFileURL(join(tmp, 'src/render/motion-window.js')).href);
	const dev = await import(pathToFileURL(join(tmp, 'src/dev/motion-judge.js')).href);

	// Records through the real API: steady 90 Hz, jitter, single and double misses, pauses, 72 Hz,
	// an overflow interval (> 40 ms bin range), and an empty window.
	let seed = 7;
	const rand = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
	const plans = [
		{ id: 'steady', period: 1000 / 90, n: 900, miss: 0, jitter: 0.3 },
		{ id: 'one-miss', period: 1000 / 90, n: 900, miss: 1, jitter: 0.3 },
		{ id: 'many-miss', period: 1000 / 90, n: 600, miss: 40, jitter: 1.5 },
		{ id: 'double', period: 1000 / 90, n: 500, miss: 2, jitter: 0.2, factor: 3 },
		{ id: 'hz72', period: 1000 / 72, n: 700, miss: 3, jitter: 0.8 },
		{ id: 'overflow', period: 1000 / 90, n: 300, miss: 2, jitter: 0.2, factor: 5 },
		{ id: 'pause', period: 1000 / 90, n: 400, miss: 0, jitter: 0.2, pause: true },
		{ id: 'empty', period: 1000 / 90, n: 0, miss: 0, jitter: 0 },
	];
	const silent = console.error;
	console.error = () => {};
	for (const p of plans) {
		mw.beginMotionWindow(p.id);
		let t = 1000;
		mw.updateMotionWindow(t, p.period);
		for (let i = 0; i < p.n; i++) {
			let dt = p.period + (rand() - 0.5) * 2 * p.jitter;
			if (i % Math.max(1, Math.floor(p.n / Math.max(1, p.miss))) === 7 && p.miss) dt = p.period * (p.factor || 2);
			if (p.pause && i === 100) dt = 900;
			t += dt;
			mw.updateMotionWindow(t, p.period);
		}
		mw.endMotionWindow(p.id);
	}
	console.error = silent;
	const records = mw.getMotionWindows();
	const problems = [];
	const same = (a, b) => (Number.isNaN(a) && Number.isNaN(b)) || JSON.stringify(a) === JSON.stringify(b);
	for (const r of records) {
		const a = mw.judgeMotionWindow(r);
		const b = dev.judgeWindowRecord(r);
		for (const key of new Set([...Object.keys(a), ...Object.keys(b)]))
			if (!same(a[key], b[key])) problems.push(`${r.id}.${key}: render ${JSON.stringify(a[key])} vs dev ${JSON.stringify(b[key])}`);
	}
	const verdicts = records.map((r) => `${r.id} ${mw.judgeMotionWindow(r).pass ? 'pass' : 'fail'}`).join(', ');
	if (records.length !== plans.length) problems.push(`expected ${plans.length} records, got ${records.length}`);
	if (problems.length) {
		console.log(`FAIL motion-judge mirror (src/dev/motion-judge.js differs from judgeMotionWindow): ${problems.slice(0, 6).join('; ')}`);
	} else {
		console.log(`PASS motion-judge mirror (${records.length} records identical: ${verdicts})`);
		code = 0;
	}
} catch (err) {
	console.log(`FAIL motion-judge mirror: ${err && err.message ? err.message : err}`);
} finally {
	rmSync(tmp, { recursive: true, force: true });
}
process.exit(code);
