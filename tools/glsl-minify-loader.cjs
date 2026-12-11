/**
 * webpack loader: shrinks GLSL source strings in the PRODUCTION build only
 * (wired in webpack.config.cjs; PERF_BUDGET E.1.0 byte ledger). Owner:
 * quest-render-engineer. Development builds, shots and audits on the dev
 * server see the source as written.
 *
 * Two modes, one rule set ("whitespace and comments only"):
 *
 * 1. Project sources (default mode): ONLY template literals marked
 *    `/* glsl *\/` (the marker comment directly before the backtick). Inside
 *    such a template, in the text between `${...}` expressions:
 *      - `//` comments are removed when the comment's line ends inside the
 *        same text piece (a comment that runs into an expression is kept);
 *      - whitespace at the start of a line (after a newline) and at the end
 *        of a line (before a newline) is removed;
 *      - runs of blank lines become one newline.
 *    Nothing else changes: no identifier, number, operator spacing, `#define`
 *    / `#include` / `#if` line or newline between two non-blank lines is
 *    touched, so every directive keeps its own line and every search string
 *    that code later `.replace()`s inside a shader (e.g. 'float cf = cos(
 *    phi );', '#include <...>', 'void main() {') still matches. The
 *    template's first line (up to its first newline) is kept as written and
 *    a comment that ends the template without a newline is kept (code may
 *    concatenate the string). An expression that is only a string literal
 *    (the `${/* note *\/ ''}` comment idiom) is folded into the text first so
 *    that its line can be cleaned too. A template whose text holds a
 *    backslash or a GLSL block comment is left as written (no such template
 *    exists today; the build prints a warning if one appears).
 * 2. `{ three: true }` (three/build/three.module.js only): rule 1 for
 *    three's own `/* glsl *\/` templates (cube render target, PMREM), and
 *    the string values of the `ShaderChunk` object (three's chunks and the
 *    ShaderLib bodies; their comments are already removed by three's build)
 *    lose the whitespace at the start and the end of each line and their
 *    blank lines. three's runtime tolerates this: `#include` is matched
 *    with leading whitespace allowed and the unroll pattern with `\s+`.
 *
 * Parser: acorn (already installed as webpack's own parser; MIT).
 */
const path = require('path');

// acorn: webpack's own parser (MIT), resolved from webpack (no extra dependency).
const acorn = require(
	require.resolve('acorn', { paths: [require.resolve('webpack')] }),
);

const PARSE = {
	ecmaVersion: 'latest',
	sourceType: 'module',
	allowHashBang: true,
};

/** Every AST node with a string `type`, depth first. */
function visit(node, fn) {
	if (!node || typeof node.type !== 'string') return;
	fn(node);
	for (const key of Object.keys(node)) {
		const v = node[key];
		if (Array.isArray(v)) {
			for (const c of v) visit(c, fn);
		} else if (v && typeof v.type === 'string') visit(v, fn);
	}
}

/** Whitespace-only cleanup of one text piece of a GLSL template (raw text). */
function cleanPiece(text) {
	// `//` to the end of its line, only when that line ends in this piece.
	return text
		.replace(/\/\/[^\n]*(?=\n)/g, '')
		.replace(/\n[ \t]+/g, '\n')
		.replace(/[ \t]+\n/g, '\n')
		.replace(/\n{2,}/g, '\n');
}

/** A string literal's value that can be written as template text unchanged. */
function inlineable(node) {
	return (
		node.type === 'Literal' &&
		typeof node.value === 'string' &&
		!/[\\`\r]|\$\{/.test(node.value)
	);
}

function minifyTemplate(src, tpl, warn) {
	// Text pieces and opaque `${...}` pieces, literal expressions folded in.
	const parts = [{ text: tpl.quasis[0].value.raw }];
	for (let i = 0; i < tpl.expressions.length; i++) {
		const expr = tpl.expressions[i];
		const next = tpl.quasis[i + 1];
		if (inlineable(expr)) {
			parts[parts.length - 1].text += expr.value + next.value.raw;
		} else {
			parts.push({ code: src.slice(tpl.quasis[i].end, next.start) });
			parts.push({ text: next.value.raw });
		}
	}
	const texts = parts.filter((p) => 'text' in p);
	if (texts.some((p) => p.text.includes('\\') || p.text.includes('/*'))) {
		warn(
			`left as written (backslash or block comment in the GLSL text) at offset ${tpl.start}`,
		);
		return null;
	}
	// The template's first line (up to its first newline) stays as written:
	// code may append this string to other text.
	const head = texts[0].text.includes('\n')
		? texts[0].text.slice(0, texts[0].text.indexOf('\n'))
		: texts[0].text;
	let out = '';
	for (const p of parts) {
		if ('code' in p) out += p.code;
		else if (p === texts[0])
			out += head + cleanPiece(p.text.slice(head.length));
		else out += cleanPiece(p.text);
	}
	return `\`${out}\``;
}

function minifyProjectSource(src, warn) {
	if (!src.includes('glsl')) return src;
	const comments = [];
	const ast = acorn.parse(src, { ...PARSE, onComment: comments });
	const marks = comments.filter(
		(c) => c.type === 'Block' && c.value.trim() === 'glsl',
	);
	if (!marks.length) return src;
	const templates = [];
	visit(ast, (n) => {
		if (n.type === 'TemplateLiteral') templates.push(n);
	});
	const edits = [];
	for (const m of marks) {
		const tpl = templates.find(
			(t) => t.start >= m.end && /^\s*$/.test(src.slice(m.end, t.start)),
		);
		if (!tpl) continue;
		const replacement = minifyTemplate(src, tpl, warn);
		if (replacement !== null)
			edits.push({ start: tpl.start, end: tpl.end, text: replacement });
	}
	edits.sort((a, b) => b.start - a.start);
	let out = src;
	for (const e of edits)
		out = out.slice(0, e.start) + e.text + out.slice(e.end);
	return out;
}

function minifyThreeChunks(src, warn) {
	const ast = acorn.parse(src, PARSE);
	const names = new Set();
	const decls = new Map();
	for (const stmt of ast.body) {
		if (stmt.type !== 'VariableDeclaration') continue;
		for (const d of stmt.declarations) {
			if (d.id.type !== 'Identifier' || !d.init) continue;
			if (d.id.name === 'ShaderChunk' && d.init.type === 'ObjectExpression') {
				for (const p of d.init.properties) {
					if (p.value && p.value.type === 'Identifier') names.add(p.value.name);
				}
			} else if (
				d.init.type === 'Literal' &&
				typeof d.init.value === 'string'
			) {
				decls.set(d.id.name, d.init);
			}
		}
	}
	if (names.size < 100) {
		warn(
			`three.js ShaderChunk not found as expected (${names.size} entries); left as written`,
		);
		return src;
	}
	const edits = [];
	for (const name of names) {
		const lit = decls.get(name);
		if (!lit) continue;
		const v = lit.value
			.replace(/\n[ \t]+/g, '\n')
			.replace(/[ \t]+\n/g, '\n')
			.replace(/\n{2,}/g, '\n');
		if (v !== lit.value)
			edits.push({ start: lit.start, end: lit.end, text: JSON.stringify(v) });
	}
	edits.sort((a, b) => b.start - a.start);
	let out = src;
	for (const e of edits)
		out = out.slice(0, e.start) + e.text + out.slice(e.end);
	return out;
}

module.exports = function glslMinifyLoader(source) {
	const options = (this.getOptions && this.getOptions()) || {};
	const where = this.resourcePath
		? path.relative(process.cwd(), this.resourcePath)
		: '?';
	const warn = (msg) =>
		this.emitWarning(new Error(`glsl-minify ${where}: ${msg}`));
	const out = minifyProjectSource(source, warn);
	return options.three ? minifyThreeChunks(out, warn) : out;
};

module.exports.minifyProjectSource = minifyProjectSource;
module.exports.minifyThreeChunks = minifyThreeChunks;

/*
 * Self-check: `node tools/glsl-minify-loader.cjs` (exit 1 on any problem).
 * For every `/* glsl *\/` template in src/ and three.module.js, and every
 * ShaderChunk string, the text before and after must have the same
 * non-blank lines once `//` comments and whitespace runs are normalised
 * (expressions kept as their source), the same first line, and the JS
 * outside the templates must be byte-identical.
 */
if (require.main === module) {
	const fs = require('fs');
	const root = path.resolve(__dirname, '..');
	const threeFile = path.join(root, 'node_modules/three/build/three.module.js');
	const walk = (d) =>
		fs
			.readdirSync(d, { withFileTypes: true })
			.flatMap((e) =>
				e.isDirectory()
					? walk(path.join(d, e.name))
					: e.name.endsWith('.js')
						? [path.join(d, e.name)]
						: [],
			);
	const marked = (src) => {
		const comments = [];
		const ast = acorn.parse(src, { ...PARSE, onComment: comments });
		const all = [];
		visit(ast, (n) => {
			if (n.type === 'TemplateLiteral') all.push(n);
		});
		return comments
			.filter((c) => c.type === 'Block' && c.value.trim() === 'glsl')
			.map((m) =>
				all.find(
					(t) => t.start >= m.end && /^\s*$/.test(src.slice(m.end, t.start)),
				),
			)
			.filter(Boolean);
	};
	const cooked = (src, t) =>
		t.quasis
			.map((q, i) => {
				const e = t.expressions[i];
				if (!e) return q.value.cooked;
				const v =
					e.type === 'Literal' && typeof e.value === 'string'
						? e.value
						: ` @${src.slice(e.start, e.end)}@ `;
				return q.value.cooked + v;
			})
			.join('');
	const lines = (s) =>
		s
			.split('\n')
			.map((l) =>
				l
					.replace(/\/\/.*$/, '')
					.trim()
					.replace(/\s+/g, ' '),
			)
			.filter(Boolean)
			.join('\n');
	const outside = (src) => {
		let s = src;
		for (const t of marked(src).sort((a, b) => b.start - a.start))
			s = s.slice(0, t.start) + 'GLSL' + s.slice(t.end);
		return s;
	};
	const problems = [];
	let templates = 0;
	let before = 0;
	let after = 0;
	for (const file of [...walk(path.join(root, 'src')), threeFile]) {
		const src = fs.readFileSync(file, 'utf8');
		const out = minifyProjectSource(src, (m) => problems.push(`${file}: ${m}`));
		if (out === src) continue;
		const a = marked(src);
		const b = marked(out);
		if (a.length !== b.length) problems.push(`${file}: template count`);
		a.forEach((t, i) => {
			templates++;
			const x = cooked(src, t);
			const y = cooked(out, b[i]);
			before += x.length;
			after += y.length;
			if (lines(x) !== lines(y))
				problems.push(`${file}: template ${i} lines differ`);
			if (x.split('\n')[0] !== y.split('\n')[0])
				problems.push(`${file}: template ${i} first line differs`);
		});
		if (outside(src) !== outside(out))
			problems.push(`${file}: code outside the templates changed`);
	}
	const chunkStrings = (src) => {
		const ast = acorn.parse(src, PARSE);
		const names = [];
		const values = {};
		for (const st of ast.body) {
			if (st.type !== 'VariableDeclaration') continue;
			for (const d of st.declarations) {
				if (d.id.name === 'ShaderChunk')
					for (const p of d.init.properties) names.push(p.value.name);
				else if (
					d.init &&
					d.init.type === 'Literal' &&
					typeof d.init.value === 'string'
				)
					values[d.id.name] = d.init.value;
			}
		}
		return names.filter((n) => n in values).map((n) => [n, values[n]]);
	};
	const threeSrc = fs.readFileSync(threeFile, 'utf8');
	const c0 = chunkStrings(threeSrc);
	const c1 = new Map(
		chunkStrings(minifyThreeChunks(threeSrc, (m) => problems.push(m))),
	);
	let chunkBefore = 0;
	let chunkAfter = 0;
	for (const [n, v] of c0) {
		chunkBefore += v.length;
		chunkAfter += c1.get(n).length;
		if (lines(v) !== lines(c1.get(n)))
			problems.push(`ShaderChunk.${n} lines differ`);
	}
	console.log(
		`glsl-minify self-check: ${templates} /* glsl */ templates ${before} -> ${after} chars; ` +
			`${c0.length} ShaderChunk strings ${chunkBefore} -> ${chunkAfter} chars; ` +
			`${problems.length} problem(s)`,
	);
	for (const p of problems) console.log(`  ${p}`);
	process.exit(problems.length ? 1 : 0);
}
