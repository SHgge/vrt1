/**
 * webpack loader: drops the `completes:` documentation strings of the route V
 * lesson plan (src/lesson/plan-u02.js `U02_STEPS`) in the PRODUCTION build
 * only (wired in webpack.config.cjs; PERF_BUDGET E.1.0 byte ledger
 * 2026-12-13). Owner: quest-render-engineer. Development builds, shots and
 * audits on the dev server see the source as written.
 *
 * Why it is safe: `completes` is prose for the people who read the plan (what
 * a student does to finish the step); NO code reads it - not the lesson, not
 * the engine, not src/dev (checked 2026-12-13: `grep -rn completes src tools`
 * finds only the property definitions and comments). Should code ever read
 * it, list that file's need in PERF_BUDGET and remove this loader from the
 * config (or the file from its `test`): the student path then simply grows.
 *
 * Rule: in the module given to it, every object-literal Property whose key is
 * the identifier or string `completes` and whose value is a plain string
 * literal or a template literal whose `${}` are only plain names or literals
 * (reading them has no effect; e.g. the quiz rows' `${n}`) is removed, together with
 * the comma that follows it. Nothing else changes (computed keys, shorthand,
 * methods, spread and any non-literal value are left as written). A source
 * acorn cannot parse passes through unchanged with a webpack warning (the
 * build's own parser then reports the real error).
 *
 * Parser: acorn (already installed as webpack's own parser; MIT).
 */
const acorn = require('acorn');

const KEY = 'completes';

function keyName(p) {
	if (p.computed) return null;
	if (p.key.type === 'Identifier') return p.key.name;
	if (p.key.type === 'Literal' && typeof p.key.value === 'string') return p.key.value;
	return null;
}

function isDocValue(v) {
	if (v.type === 'Literal' && typeof v.value === 'string') return true;
	// A template whose `${}` are plain names or literals (reading them has no effect).
	return v.type === 'TemplateLiteral' && v.expressions.every((e) => e.type === 'Identifier' || e.type === 'Literal');
}

/** Ranges [start, end) to cut: the property and its following comma (and the blanks up to it). */
function cuts(source) {
	const ast = acorn.parse(source, { ecmaVersion: 'latest', sourceType: 'module', allowHashBang: true });
	const out = [];
	const walk = (node) => {
		if (!node || typeof node.type !== 'string') return;
		if (node.type === 'ObjectExpression') {
			for (const p of node.properties) {
				if (p.type !== 'Property' || p.kind !== 'init' || p.method || p.shorthand) continue;
				if (keyName(p) !== KEY || !isDocValue(p.value)) continue;
				let end = p.end;
				const m = /^\s*,/.exec(source.slice(end));
				if (m) end += m[0].length;
				out.push([p.start, end]);
			}
		}
		for (const k of Object.keys(node)) {
			const v = node[k];
			if (Array.isArray(v)) for (const c of v) walk(c);
			else if (v && typeof v.type === 'string') walk(v);
		}
	};
	walk(ast);
	return out;
}

/** The source without the plan's `completes` strings (exported for tests). */
function stripPlanDocs(source) {
	const list = cuts(source).sort((a, b) => b[0] - a[0]);
	let s = source;
	for (const [a, b] of list) s = s.slice(0, a) + s.slice(b);
	return { source: s, removed: list.length };
}

module.exports = function planDocsLoader(source) {
	try {
		return stripPlanDocs(source).source;
	} catch (err) {
		this.emitWarning(new Error(`plan-docs-loader: ${this.resourcePath} left as written (${err.message})`));
		return source;
	}
};
module.exports.stripPlanDocs = stripPlanDocs;
