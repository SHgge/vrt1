#!/usr/bin/env node
/**
 * strings-from-script.mjs - generates src/lesson/strings.js from the rows of
 * docs/content/SCRIPT.md (owner: lesson-designer; T-005 step 1a, BACKLOG H-21).
 *
 * Student text is NEVER typed into code: every string of the app comes from
 * one SCRIPT row, copied here, with three mechanical changes only:
 *   - `<br>` becomes a line break: a row of n lines becomes the keys
 *     `<id>/1` .. `<id>/n` (single-line rows keep `<id>`), because the dev
 *     audit (src/dev/audit.js, no-emoji-in-strings) checks every value of
 *     STRINGS against the closed character list of UI_RULES UI-37, which
 *     has no line-break character;
 *   - every space between two digits becomes U+00A0 (SCRIPT "How to read":
 *     the file cannot keep a no-break space; ruling R-5);
 *   - rows with a placeholder (`{N}`, `{FIT}` ...) go to TEMPLATES, not to
 *     STRINGS; the build fills them (`fill()` in the generated file).
 * Retired rows (St `retired`) are skipped. The shell's old keys (title,
 * start, ...) are aliases of their SCRIPT rows (SCRIPT section 1 table).
 *
 * Checks (exit 1, nothing written): a character outside UI-37 in any copied
 * line (placeholders removed); a duplicate id; an alias whose row is missing;
 * a `btn:` mark (SCRIPT section 18) naming an id that has no row.
 *
 * ROUTE PACKS (D-037 item 4, render review V02 risk R-2; T-008): the rows
 * are split into packs by group / step prefix, one generated file each.
 *   main  src/lesson/strings.js - the shared groups and every T-006 /
 *         Update 01 row; in the MAIN chunk (the student build and the u01
 *         route read it as before). It also holds the API (lines, fill,
 *         groupDigits) and the tables STRINGS, TEMPLATES, META.
 *   u02   src/lesson/strings-u02.js - group `V` and the steps `V0-` to
 *         `V7-` (SCRIPT sections 38-39). It imports the main tables and
 *         ADDS its rows to them when the module runs; only the Update 02
 *         boot chunk (`boot-u02`, `?preview=1&u02=1`) imports it, so the
 *         main chunk does not grow by one row of Update 02. Code of that
 *         route reads its rows through the same STRINGS / lines() / fill()
 *         once the chunk is awaited (before anything is built).
 * A row is in exactly one pack (checked); a pack's ids may not repeat an
 * id of another pack. Button marks (SCRIPT section 18) are checked per
 * pack. Release (L-9): when a route becomes the student build, its pack
 * list here decides what the main chunk carries.
 *
 * Usage:
 *   node tools/strings-from-script.mjs           write every pack's file
 *   node tools/strings-from-script.mjs --check   exit 1 if a file is stale
 */
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPT = path.join(ROOT, 'docs/content/SCRIPT.md');

/** Which rows are copied: every scene (Scenes 0-1 since T-005 step 1a;
 *  Scenes 2-5, the calm pauses, the life pages and the log pages since
 *  T-006 step 1; the model room and the step badges, SCRIPT sections
 *  32-33, since T-007) and the shared groups. TCH (teacher page) is not
 *  copied yet; TAG rows are retired and never copied. */
const GROUPS = [
	'SH',
	'LA',
	'BAR',
	'NAV',
	'PRED',
	'CALM',
	'SYS',
	'WRAP',
	'LIM',
	'MENU',
	'STRIP',
	'NOTE',
	'FOOT',
	'LIFE',
	'LOG',
	'ROOM',
	'STEP',
];
const STEP_PREFIXES = ['S0-', 'S1-', 'C1-', 'S2-', 'S3-', 'C2-', 'S4-', 'S5-'];

/** The packs (see the header). `main` first: it carries the API and the
 *  aliases; every other pack registers into its tables. */
const PACKS = [
	{ name: 'main', out: 'src/lesson/strings.js', groups: GROUPS, prefixes: STEP_PREFIXES },
	{
		name: 'u02',
		out: 'src/lesson/strings-u02.js',
		// T-010 (SCRIPT 45, bio v4-script): the V4 groups and the W-step rows, u02 pack only (D-037).
		// T-011 (SCRIPT 46, bio hands-on-mechanics): the hands-on prompt groups HAND / RESC / TWIN.
		// T-012 (SCRIPT 47, bio hands-phase2): WCEL / TIME / PLAT / EFRT / RELS / RND2.
		groups: ['V', 'STEPV', 'KEY', 'RISK', 'HAB', 'QUIZ', 'END'],
		prefixes: ['V0-', 'V1-', 'V2-', 'V3-', 'V4-', 'V5-', 'V6-', 'V7-', 'W0-', 'W2-', 'W3-', 'W4-'],
		chunk: 'boot-u02',
		why: 'SCRIPT sections 38-39 and 45 (route V, `?preview=1&u02=1`)',
	},
	{
		name: 'hands',
		out: 'src/lesson/strings-hands.js',
		// D-062 (byte gate): the hands-on prompt groups of SCRIPT 46-47 load only with `hands=1`, in the lazy chunk
		// `hands` (src/lesson/hands-beats.js imports this pack), so the route V start bundle does not carry them.
		// T-013 (SCRIPT 48, bio owner-try-1): RIDE / FIBR / CLOT / HB15 / HABT (all beats behind hands=1).
		groups: ['HAND', 'RESC', 'TWIN', 'WCEL', 'TIME', 'PLAT', 'EFRT', 'RELS', 'RND2', 'RIDE', 'FIBR', 'CLOT', 'HB15', 'HABT'],
		prefixes: [],
		chunk: 'hands',
		why: 'SCRIPT sections 46-48 (the hands-on beats, `hands=1`)',
	},
];

/** Keys the shell already uses (src/index.js, src/ui/launch.js): alias -> row. */
const ALIASES = {
	title: 'SH.ttl.1',
	shellNote: 'SH.sys.1',
	start: 'SH.btn.1',
	ready: 'SH.sys.2',
	loading: 'SH.sys.3',
	loadFailed: 'SH.sys.4',
	enterVr: 'SH.btn.2',
	exitVr: 'SH.btn.3',
	vrUnsupported: 'SH.sys.5',
	startFailed: 'SH.sys.6',
};

/** UI_RULES UI-37, the same escapes as src/dev/audit.js ALLOWED_TEXT. */
const ALLOWED_CHAR =
	/^[\u0410-\u044F\u0401\u0451\u04E8\u04E9\u04AE\u04AF0-9 \u00A0.,:;!?()%\-\u2013\u2014/\u00D7=\u00AB\u00BB]$/;
const PLACEHOLDER = /\{([A-Za-z0-9_]+)\}/g;
const ID = /^[A-Z][A-Z0-9]*(?:-\d+)?\.[a-z0-9]+\.[A-Za-z0-9.]+$/;

function inPack(pack, id) {
	const group = id.split('.')[0];
	if (pack.groups.includes(group)) return true;
	return pack.prefixes.some((p) => group.startsWith(p));
}

function parseRows(md) {
	const rows = [];
	const lines = md.split('\n');
	for (let i = 0; i < lines.length; i++) {
		const line = lines[i];
		if (!line.startsWith('| ')) continue;
		const cells = line.split('|').slice(1, -1).map((c) => c.trim());
		if (cells.length < 8 || !ID.test(cells[0])) continue;
		const [id, kind, text] = cells;
		const status = cells[cells.length - 1];
		const gloss = cells.slice(4, cells.length - 3).join('|');
		rows.push({ id, kind, text, gloss, status, line: i + 1 });
	}
	return rows;
}

/** Ids named in one paragraph, with SCRIPT's short forms: `S0-06.cap.1 to
 *  .cap.5` (a range) and `S2-04.cap.0, .cap.1` (the step id carried over). */
function idsIn(text) {
	const out = [];
	const re = /([A-Z][A-Z0-9]*-\d+)?\.([a-z0-9]+)\.(\d+)(?:\s+to\s+\.([a-z0-9]+)\.(\d+))?/g;
	let step = null;
	let m;
	while ((m = re.exec(text))) {
		if (m[1]) step = m[1];
		if (!step) continue;
		const from = Number(m[3]);
		const to = m[5] ? Number(m[5]) : from;
		for (let n = from; n <= to; n++) out.push(`${step}.${m[2]}.${n}`);
	}
	return out;
}

function parseButtonMarks(md) {
	const marks = {};
	const start = md.indexOf('CAPTION BUTTON MARKS');
	if (start < 0) throw new Error('SCRIPT: "CAPTION BUTTON MARKS" table not found');
	const block = md.slice(start).split('\n');
	for (const line of block.slice(1, 40)) {
		const m = line.match(/^\| `(next|tap|none)` \| (.*) \|$/);
		if (!m) continue;
		for (const id of idsIn(m[2])) marks[id] = m[1];
	}
	return marks;
}

function parseValueCaptions(md) {
	const a = md.indexOf('Value captions (');
	const b = md.indexOf('CAPTION BUTTON MARKS');
	if (a < 0 || b < a) throw new Error('SCRIPT: "Value captions" paragraph not found');
	return new Set(idsIn(md.slice(a, b)));
}

/** SCRIPT shows U+0020 between digit groups; the code uses U+00A0. */
function nbspDigits(s) {
	return s.replace(/(\d) (?=\d)/g, '$1\u00A0');
}

function badChars(s) {
	const bad = new Set();
	for (const ch of s.replace(PLACEHOLDER, '')) if (!ALLOWED_CHAR.test(ch)) bad.add(ch);
	return [...bad].map((c) => `U+${c.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')}`);
}

function q(s) {
	return `'${s.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\u00A0/g, '\\u00A0')}'`;
}

function build(md, pack) {
	const wanted = (id) => inPack(pack, id);
	const hash = createHash('sha256').update(md).digest('hex').slice(0, 16);
	const rows = parseRows(md).filter((r) => r.status !== 'retired' && wanted(r.id));
	const marks = parseButtonMarks(md);
	const valueCaptions = parseValueCaptions(md);
	const errors = [];
	const strings = {};
	const templates = {};
	const meta = {};
	const seen = new Set();
	for (const r of rows) {
		if (seen.has(r.id)) errors.push(`${r.id}: duplicate id (line ${r.line})`);
		seen.add(r.id);
		const lines = r.text.split('<br>').map((s) => nbspDigits(s.trim()));
		for (const l of lines) {
			const bad = badChars(l);
			if (bad.length) errors.push(`${r.id} (line ${r.line}): characters outside UI-37: ${bad.join(' ')}`);
			if (!l.length) errors.push(`${r.id} (line ${r.line}): empty line`);
		}
		const placeholders = [...new Set([...r.text.matchAll(PLACEHOLDER)].map((m) => m[1]))];
		const term = r.gloss.match(/NEW TERM\s*«([^»]+)»/);
		const m = { kind: r.kind, lines: lines.length, status: r.status };
		if (placeholders.length) m.placeholders = placeholders;
		if (term) m.newTerm = nbspDigits(term[1]);
		if (marks[r.id]) m.btn = marks[r.id];
		if (valueCaptions.has(r.id)) m.valueLine = true;
		meta[r.id] = m;
		const target = placeholders.length ? templates : strings;
		if (lines.length === 1) target[r.id] = lines[0];
		else lines.forEach((l, i) => (target[`${r.id}/${i + 1}`] = l));
	}
	for (const id of Object.keys(marks)) {
		if (wanted(id) && !meta[id]) errors.push(`btn mark for ${id}: no such row`);
	}
	const aliases = {};
	if (pack.name === 'main')
		for (const [key, id] of Object.entries(ALIASES)) {
			if (strings[id] === undefined) errors.push(`alias ${key}: row ${id} missing or multi-line`);
			else aliases[key] = id;
		}
	return { pack, hash, strings, templates, meta, aliases, errors, count: rows.length };
}

function metaLine(id, m) {
	const parts = [`kind: ${q(m.kind)}`, `lines: ${m.lines}`, `status: ${q(m.status)}`];
	if (m.placeholders) parts.push(`placeholders: [${m.placeholders.map(q).join(', ')}]`);
	if (m.newTerm) parts.push(`newTerm: ${q(m.newTerm)}`);
	if (m.btn) parts.push(`btn: ${q(m.btn)}`);
	if (m.valueLine) parts.push('valueLine: true');
	return `\t${q(id)}: { ${parts.join(', ')} },`;
}

/** A pack other than main: its rows, added to the main tables on import. */
function renderPack({ pack, hash, strings, templates, meta }) {
	const out = [];
	out.push(`/**
 * @file Student-facing strings of one route pack - GENERATED, DO NOT EDIT
 * (owner: lesson-designer).
 *
 * Pack \`${pack.name}\`: ${pack.why}. Generated by
 * tools/strings-from-script.mjs from docs/content/SCRIPT.md (sha256
 * ${hash}...); \`--check\` fails when this file is stale.
 *
 * Importing this module ADDS its rows to STRINGS, TEMPLATES and META of
 * src/lesson/strings.js; read them with lines() / fill() as any row. Only
 * the boot chunk \`${pack.chunk}\` imports it (D-037 item 4: the main chunk
 * does not carry these rows). Same forms as strings.js: a row of n lines
 * is '<id>/1' .. '<id>/n'; spaces between digits are U+00A0.
 */
import { META, STRINGS, TEMPLATES } from './strings.js';
`);
	out.push('Object.assign(STRINGS, {');
	for (const [id, s] of Object.entries(strings)) out.push(`\t${q(id)}: ${q(s)},`);
	out.push('});\n');
	out.push('Object.assign(TEMPLATES, {');
	for (const [id, s] of Object.entries(templates)) out.push(`\t${q(id)}: ${q(s)},`);
	out.push('});\n');
	out.push('Object.assign(META, {');
	for (const [id, m] of Object.entries(meta)) out.push(metaLine(id, m));
	out.push('});\n');
	out.push(`/** The pack's name and row count (the route checks it is loaded). */
export const PACK = Object.freeze({ name: ${q(pack.name)}, rows: ${Object.keys(meta).length} });
`);
	return out.join('\n');
}

function render({ hash, strings, templates, meta, aliases }) {
	const out = [];
	out.push(`/**
 * @file Student-facing strings - GENERATED, DO NOT EDIT (owner: lesson-designer).
 *
 * Generated by tools/strings-from-script.mjs from docs/content/SCRIPT.md
 * (sha256 ${hash}...). Change the SCRIPT row (biomedical-content-expert),
 * then run \`node tools/strings-from-script.mjs\`; \`--check\` fails when this
 * file is stale.
 *
 * STRINGS: every copied row without a placeholder. A row of n lines is the
 *   keys '<id>/1' .. '<id>/n' (read them with lines(id)). The shell's old
 *   keys (title, start, ...) are aliases of their rows. Every value holds
 *   only the characters of UI_RULES UI-37 (src/dev/audit.js checks it).
 * TEMPLATES: rows with a placeholder; fill(id, values) returns the lines.
 * META: per row id: kind, line count, status (final / PROV), placeholders,
 *   newTerm (UI-47: set in weight 700), btn (caption-button mark of SCRIPT
 *   section 18: next / tap / none), valueLine (a caption with a value).
 * Spaces between digits are U+00A0 (SCRIPT ruling R-5).
 */
`);
	out.push('export const STRINGS = {');
	for (const [key, id] of Object.entries(aliases)) out.push(`\t${key}: ${q(strings[id])}, // ${id}`);
	for (const [id, s] of Object.entries(strings)) out.push(`\t${q(id)}: ${q(s)},`);
	out.push('};\n');
	out.push('export const TEMPLATES = {');
	for (const [id, s] of Object.entries(templates)) out.push(`\t${q(id)}: ${q(s)},`);
	out.push('};\n');
	out.push('export const META = {');
	for (const [id, m] of Object.entries(meta)) out.push(metaLine(id, m));
	out.push('};\n');
	out.push(`/**
 * The lines of a row (no placeholder), in order.
 * @param {string} id SCRIPT row id
 * @returns {string[]}
 */
export function lines(id) {
	const m = META[id];
	if (!m || m.placeholders) throw new Error(\`strings: no plain row \${id}\`);
	if (m.lines === 1) return [STRINGS[id]];
	const out = [];
	for (let i = 1; i <= m.lines; i++) out.push(STRINGS[\`\${id}/\${i}\`]);
	return out;
}

/**
 * The lines of a template row with its placeholders filled. Values are
 * formatted by the caller (see groupDigits); a space between two digits
 * becomes U+00A0. A missing value throws: nothing is shown half-filled.
 * @param {string} id SCRIPT row id
 * @param {Object<string, string|number>} values
 * @returns {string[]}
 */
export function fill(id, values) {
	const m = META[id];
	if (!m || !m.placeholders) throw new Error(\`strings: no template \${id}\`);
	const raw = [];
	if (m.lines === 1) raw.push(TEMPLATES[id]);
	else for (let i = 1; i <= m.lines; i++) raw.push(TEMPLATES[\`\${id}/\${i}\`]);
	return raw.map((line) =>
		line
			.replace(/\\{([A-Za-z0-9_]+)\\}/g, (_all, key) => {
				if (values[key] === undefined)
					throw new Error(\`strings: \${id} needs {\${key}}\`);
				return String(values[key]);
			})
			.replace(/(\\d) (?=\\d)/g, '$1\\u00A0'),
	);
}

/**
 * A whole number with its thousands grouped by U+00A0 (SCRIPT ruling R-5):
 * groupDigits(20000) = '20 000'. Four-digit numbers are grouped too
 * ('5 000') unless plain4 is set ('1000' as on a microscope, and N in the
 * thinning field STRIP.fld.thin.1, which is never grouped: use String(n)).
 * @param {number} n
 * @param {{ plain4?: boolean }} [options]
 */
export function groupDigits(n, { plain4 = false } = {}) {
	const s = String(Math.round(n));
	if (s.length < 4 || (plain4 && s.length === 4)) return s;
	return s.replace(/\\B(?=(\\d{3})+(?!\\d))/g, '\\u00A0');
}
`);
	return out.join('\n');
}

const check = process.argv.includes('--check');
const md = fs.readFileSync(SCRIPT, 'utf8');
const results = PACKS.map((pack) => build(md, pack));
const errors = results.flatMap((r) => r.errors.map((e) => `[${r.pack.name}] ${e}`));
// A row in two packs would be shipped twice and registered over itself.
for (const r of parseRows(md)) {
	if (r.status === 'retired') continue;
	const packs = PACKS.filter((p) => inPack(p, r.id)).map((p) => p.name);
	if (packs.length > 1) errors.push(`${r.id}: in more than one pack (${packs.join(', ')})`);
}
if (errors.length) {
	console.error(`FAIL strings-from-script: ${errors.length} problem(s)`);
	for (const e of errors) console.error(`  ${e}`);
	process.exit(1);
}
let stale = 0;
for (const result of results) {
	const { pack } = result;
	const out = path.join(ROOT, pack.out);
	const text = pack.name === 'main' ? render(result) : renderPack(result);
	if (check) {
		const current = fs.existsSync(out) ? fs.readFileSync(out, 'utf8') : '';
		if (current !== text) {
			stale++;
			console.error(`FAIL strings-from-script --check: ${pack.out} is stale; run node tools/strings-from-script.mjs`);
		}
	} else {
		fs.writeFileSync(out, text);
		console.log(
			`wrote ${pack.out} (pack ${pack.name}): ${result.count} rows, ${Object.keys(result.strings).length} string keys, ${Object.keys(result.templates).length} template keys`,
		);
	}
}
if (check) {
	if (stale) process.exit(1);
	console.log(`PASS strings-from-script --check (${results.map((r) => `${r.pack.name} ${r.count}`).join(', ')} rows)`);
}
