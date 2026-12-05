#!/usr/bin/env node
/**
 * Font subset coverage (owner: qa-verifier; D-027: "the font subset must re-run whenever SCRIPT gains new
 * characters (qa-verifier adds a check)"). Every character of every student string (src/lesson/strings.js)
 * and of every non-ASCII string literal in src/scenes, src/ui, src/core, src/lesson and src/bio must lie in
 * the code points the shipped faces were cut to (src/ui/fonts/Inter-*.subset.woff2). The list below is the
 * `--unicodes` of the pyftsubset command in docs/agent/tasks/T-007-api-render.md section 4.2 item 6; when
 * the subset is re-cut with more code points, update both together.
 *
 * Usage: node tools/font-coverage.mjs [repo root]     Exit 0 covered | 1 a character is missing
 */
import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';

const root = path.resolve(process.argv[2] || path.join(path.dirname(new URL(import.meta.url).pathname), '..'));
const SUBSET = 'U+0020-007E,U+00A0-00BF,U+00D7,U+00F7,U+0400-045F,U+04AE-04AF,U+04E8-04E9,U+2010-2027,U+2030,U+2039-203A,U+2116,U+2190-2193,U+2212,U+2248,U+2264-2265';
const ranges = SUBSET.split(',').map((r) => r.replace('U+', '').split('-').map((h) => parseInt(h, 16)));
const covered = (c) => ranges.some(([a, b]) => c >= a && c <= (b === undefined ? a : b));
const missing = new Map();
const note = (ch, where) => {
	if (!missing.has(ch)) missing.set(ch, new Set());
	missing.get(ch).add(where);
};
const { STRINGS } = await import(pathToFileURL(path.join(root, 'src/lesson/strings.js')).href);
let n = 0;
for (const [k, v] of Object.entries(STRINGS)) {
	if (typeof v !== 'string') continue;
	n++;
	for (const ch of v) if (!covered(ch.codePointAt(0))) note(ch, k);
}
let files = 0;
for (const dir of ['src/scenes', 'src/ui', 'src/core', 'src/lesson', 'src/bio']) {
	for (const f of fs.readdirSync(path.join(root, dir))) {
		if (!f.endsWith('.js')) continue;
		files++;
		const text = fs.readFileSync(path.join(root, dir, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
		for (const m of text.matchAll(/(['`])((?:(?!\1)[^\n])*[^\x00-\x7f](?:(?!\1)[^\n])*)\1/g))
			for (const ch of m[2]) {
				const c = ch.codePointAt(0);
				if (c > 127 && !covered(c)) note(ch, `${dir}/${f}`);
			}
	}
}
if (missing.size) {
	console.log(`FAIL font-coverage: ${missing.size} character(s) outside the font subset:`);
	for (const [ch, where] of missing) console.log(`  U+${ch.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')} ${ch}  ${[...where].slice(0, 6).join(', ')}`);
	process.exit(1);
}
console.log(`PASS font-coverage (${n} strings, ${files} source files: every character in the subset)`);
