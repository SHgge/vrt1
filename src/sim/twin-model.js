/**
 * @file The twin experiment as "risk, not fate": the logic of slice C
 * (owner: hemodynamics-sim-engineer; T-011 step 3c; D-056 (4) C, D-058
 * (3); candidate mechanics M-06, M-18; bio review 2026-12-12 part A.4;
 * FACTS F-232, F-231, F-233, F-097, F-132). Pure arithmetic: no three.js;
 * called when a token or a run changes, never per frame.
 *
 * Bio's ruling (binding): FALSE if one twin is one fate, or if a habit sets
 * one person's plaque; TRUE as a labelled model when each twin STANDS FOR A
 * GROUP OF 100 people with the same habits (TWIN.pan.2) and the result is a
 * COUNT in that group. So this file has no output for one person:
 *   - a twin is a set of tokens. The student only ever gives one of three
 *     habits (moves every day, keeps away from tobacco smoke, more fruit
 *     and vegetables with less salt); age and heredity are fixed on both
 *     twins; nothing else is a token (no body weight, no alcohol, no food by
 *     name, no cigarette: asking for one throws);
 *   - only the NUMBER h of habits counts, never which ones (F-231: the
 *     factors are never multiplied or added; F-097: nobody can calculate
 *     one person's plaque);
 *   - the group's count: k of 100 with a coronary event in ten years of
 *     middle age, k = Binomial(100, p(h)) held inside 1..30, drawn again
 *     from a seed on every run together with WHICH figures are marked:
 *     that is what chance means (TWIN.fbr.2). p(0) and p(3) are a published
 *     contrast, the two between are authored;
 *   - the artery, in direction only (label TWIN.fig.1): effective age =
 *     15 + g(h) x (age - 15) on the section's own age schedule; never
 *     without a deposit.
 *
 *   const a = evaluateTwin(['move']);            // h 1, p 0.09, g 0.9, lookAt65 60
 *   const age = twinEffectiveAge(a.h, leverAge); // -> cutaway / story age
 *   const marked = new Uint8Array(100);
 *   const k = drawTwinGroup(a.h, runSeed, marked, 0);   // twin 0 or 1
 *   compareTwins(a, b)  -> { events: 'fewer' | 'more' | 'same', ... }
 */
import { SECTION_HOLDS } from './params-v31.js';
import { createRng } from './hash.js';

/** The age control of the section story: 15 -> 65 (F-183, F-153). */
const AGE_FROM = SECTION_HOLDS.age.from;
const AGE_TO = SECTION_HOLDS.age.stops[SECTION_HOLDS.age.stops.length - 1];

/**
 * Every number of the twin experiment (bio review 2026-12-12 part A.4,
 * "copy these"; D-058 (3)).
 */
export const TWIN_MODEL = Object.freeze({
	/** Figures per twin's group: 100 (10 x 10) and NOT 10: the published
	 *  contrast is 11 against 5 per 100, which 10 figures cannot show
	 *  (bio A.4; F-232). */
	groupSize: 100,
	/** The smallest honest fallback (bio A.4): 20 figures with FIXED counts
	 *  2 and 1 for no and for three habits; the two between are authored
	 *  as p is (20 x 0.09 and 20 x 0.07, rounded). Only WHO is drawn. */
	fallback: Object.freeze({ size: 20, counts: Object.freeze([2, 2, 1, 1]) }),
	/** The habit tokens, on / off per twin: SCRIPT HAB.card.1, .2, .3 by
	 *  the icon names of src/bio/v4-pictures.js (bio A.4; F-232, F-231).
	 *  HAB.card.4 ('share') is not a twin token. */
	habits: Object.freeze(['move', 'noSmoke', 'fruit']),
	/** Fixed on BOTH twins, cannot be removed: age (RISK.card.9, the
	 *  lever) and heredity (RISK.card.10) (F-132, F-232; TWIN.fbr.3). */
	fixed: Object.freeze(['age', 'family']),
	/** p of a coronary event in ten years of middle age for h = 0..3
	 *  habits. PUBLISHED: h = 0 (0.107) and h = 3 (0.051), people with a
	 *  high hereditary risk, USA (F-232 (B): 10.7 % against 5.1 %; strip
	 *  notes TWIN.note.2, .3). AUTHORED between the two: h = 1 (0.09) and
	 *  h = 2 (0.07). */
	p: Object.freeze([0.107, 0.09, 0.07, 0.051]),
	published: Object.freeze([true, false, false, true]),
	/** A drawn count stays inside these (bio A.4): never 0 of 100, never
	 *  100 of 100. */
	countMin: 1,
	countMax: 30,
	/** The artery, direction only: effective age = 15 + g x (age - 15) for
	 *  h = 0..3 (AUTHORED, bio A.4; label TWIN.fig.1 = the fixed label of
	 *  F-097; direction from F-233). Never 0: every twin has a deposit. */
	g: Object.freeze([1.0, 0.9, 0.8, 0.7]),
	/** Rough size of each token's factor in groups of adults, for the
	 *  token's CARD or the teacher guide: ONE at a time, with "about",
	 *  NEVER multiplied or added (bio A.4; F-231, F-232) - and no part of p
	 *  or g above. `times`: as common as without; `fewer`: share fewer. */
	about: Object.freeze({
		/** Heart attacks about 3 times as common in smokers; about 1.2-1.6
		 *  times in others' smoke (F-231). */
		noSmoke: Object.freeze({ row: 'F-231', timesInSmokers: 3, timesInOthersSmoke: Object.freeze([1.2, 1.6]) }),
		/** Regular activity: about one seventh to one fifth fewer (F-231). */
		move: Object.freeze({ row: 'F-231', fewer: Object.freeze([1 / 7, 1 / 5]) }),
		/** Fruit and vegetables daily: about three in ten fewer (F-231). */
		fruit: Object.freeze({ row: 'F-231', fewer: 0.3 }),
		/** Heredity: about 1.9 times, top against bottom fifth of a genetic
		 *  score; habits about halve the risk there too (F-232). */
		family: Object.freeze({ row: 'F-232', times: 1.9 }),
	}),
});

const M = TWIN_MODEL;
/** Every twin token: the three habits, then the two fixed ones. */
export const TWIN_TOKENS = Object.freeze([...M.habits, ...M.fixed]);
/** Scratch of the draw (event time; one group at a time). */
const DRAW = new Float32Array(M.groupSize);

function checkH(h) {
	if (!Number.isInteger(h) || h < 0 || h >= M.p.length) throw new Error(`twin-model: h must be 0..${M.p.length - 1}, got ${h}`);
	return h;
}

/**
 * The age the section shows for a twin with h habits when the lever
 * stands at `age` (15..65): 15 + g(h) x (age - 15). Direction only
 * (TWIN.fig.1); never under the lever's start, never without a deposit
 * once the lever has moved.
 */
export function twinEffectiveAge(h, age) {
	const g = M.g[checkH(h)];
	const a = age > AGE_FROM ? (age < AGE_TO ? age : AGE_TO) : AGE_FROM;
	return AGE_FROM + g * (a - AGE_FROM);
}

/**
 * One twin = one group. `tokens`: an array or a set of token ids; the
 * fixed ones may be left out or given, they are always on. Anything that
 * is not a twin token throws (the student never gives a risk).
 * Writes `out` (pass the same object again: nothing is allocated then).
 *   h          habits on, 0..3 - the only thing that counts
 *   p          share of the group with a coronary event in ten years of
 *              middle age; expected = 100 p; published: the value is one
 *              end of the published contrast (else authored between)
 *   riskRatio  p against the group with no habit (1 .. about a half)
 *   g          the artery's factor; lookAt65 = the section age at 65
 *   tokens     [{ id, kind: 'habit' | 'fixed', on, fixed }] in the order
 *              of TWIN_TOKENS
 */
export function evaluateTwin(tokens, out = {}) {
	let mask = 0;
	if (tokens)
		for (const id of tokens) {
			const i = M.habits.indexOf(id);
			if (i >= 0) mask |= 1 << i;
			else if (!M.fixed.includes(id)) throw new Error(`twin-model: "${id}" is not a twin token (only ${TWIN_TOKENS.join(', ')})`);
		}
	const h = (mask & 1) + ((mask >> 1) & 1) + ((mask >> 2) & 1);
	out.mask = mask;
	out.h = h;
	out.p = M.p[h];
	out.expected = M.groupSize * M.p[h];
	out.published = M.published[h];
	out.riskRatio = M.p[h] / M.p[0];
	out.g = M.g[h];
	out.lookAt65 = twinEffectiveAge(h, AGE_TO);
	if (!out.tokens) out.tokens = TWIN_TOKENS.map((id) => ({ id, kind: M.fixed.includes(id) ? 'fixed' : 'habit', on: false, fixed: M.fixed.includes(id) }));
	for (let i = 0; i < out.tokens.length; i++) out.tokens[i].on = i >= M.habits.length || !!(mask & (1 << i));
	return out;
}

/**
 * One run of one group: marks WHO of the group has the event and returns
 * how many, k. `marked`: a Uint8Array of 100 (k = Binomial(100, p(h)),
 * held inside 1..30) or of 20 (the fallback: the fixed count). The same
 * (seed, twin) gives the same people; a new seed gives other people and
 * about the same count; `twin` 0 / 1 keeps the two groups of a run apart.
 * For one (seed, twin) a group with more habits never marks a figure that
 * fewer habits left unmarked.
 */
export function drawTwinGroup(h, seed, marked, twin = 0) {
	checkH(h);
	const n = marked.length;
	if (n !== M.groupSize && n !== M.fallback.size) throw new Error(`twin-model: a group has ${M.groupSize} figures (fallback ${M.fallback.size}), got ${n}`);
	const rng = createRng(((seed >>> 0) ^ Math.imul((twin | 0) + 1, 0x9e3779b9)) >>> 0);
	for (let i = 0; i < n; i++) DRAW[i] = rng();
	const p = n === M.groupSize ? M.p[h] : -1;
	let k = 0;
	for (let i = 0; i < n; i++) {
		marked[i] = DRAW[i] < p ? 1 : 0;
		k += marked[i];
	}
	// Never 0 and never a crowd; the fallback keeps its fixed count.
	const fixed = n === M.groupSize ? -1 : M.fallback.counts[h];
	return holdCount(marked, k, fixed < 0 ? M.countMin : fixed, fixed < 0 ? M.countMax : fixed);
}

/** Holds the count of a marked group inside least..most: the figures with
 *  the lowest draws join, those with the highest leave (DRAW = the group's
 *  draws). Returns the count. */
function holdCount(marked, k, least, most) {
	const n = marked.length;
	while (k < least) {
		let at = -1;
		for (let i = 0; i < n; i++) if (!marked[i] && (at < 0 || DRAW[i] < DRAW[at])) at = i;
		marked[at] = 1;
		k++;
	}
	while (k > most) {
		let at = -1;
		for (let i = 0; i < n; i++) if (marked[i] && (at < 0 || DRAW[i] > DRAW[at])) at = i;
		marked[at] = 0;
		k--;
	}
	return k;
}

/**
 * Group b against group a (two results of evaluateTwin): the direction of
 * the count and of the deposit, in words that judge nobody, and the sizes
 * of the model. `published`: both groups are the ends of the published
 * contrast (about 11 against 5 of 100); otherwise one of them is authored.
 */
export function compareTwins(a, b, out = {}) {
	out.events = b.p < a.p ? 'fewer' : b.p > a.p ? 'more' : 'same';
	out.deposit = b.g < a.g ? 'smaller' : b.g > a.g ? 'larger' : 'same';
	out.riskRatio = b.p / a.p;
	out.lookGapYears = a.lookAt65 - b.lookAt65;
	out.published = a.published && b.published;
	return out;
}

/**
 * Self-test of the twin model (event time, allocates; no GPU, no three.js:
 * runs in the browser inside selftestV31 as V-34..V-37 and under node).
 * @returns {{ pass: boolean, rows: Record<string, { key: string, pass:
 *   boolean, value: object, line: string }>, numbers: object }}
 */
export function auditTwinModel() {
	const eps = 1e-12;
	const r3 = (v) => Math.round(v * 1000) / 1000;
	const rows = {};
	const add = (key, pass, value, line) => (rows[key] = { key, pass: !!pass, value, line });
	const subsets = [];
	for (let m = 0; m < 8; m++) subsets.push(M.habits.filter((_, i) => m & (1 << i)));

	/* ---- the table is the review's; the artery is never without a deposit ---- */
	{
		const bad = { range: 0, ageOrder: 0, ageStart: 0, noDeposit: 0, hOrder: 0 };
		// Typed here once more, on purpose (bio A.4).
		const table =
			M.groupSize === 100 && M.fallback.size === 20 && M.fallback.counts.join() === '2,2,1,1' && M.habits.join() === 'move,noSmoke,fruit' && M.fixed.join() === 'age,family' && M.p.join() === '0.107,0.09,0.07,0.051' && M.published.join() === 'true,false,false,true' && M.countMin === 1 && M.countMax === 30 && M.g.join() === '1,0.9,0.8,0.7' && AGE_FROM === 15 && AGE_TO === 65 && TWIN_TOKENS.join() === 'move,noSmoke,fruit,age,family';
		const looks = [];
		for (let h = 0; h < 4; h++) {
			looks.push(twinEffectiveAge(h, AGE_TO));
			let last = -1;
			for (let age = 0; age <= 80; age += 0.5) {
				const e = twinEffectiveAge(h, age);
				if (!(e >= AGE_FROM - eps && e <= AGE_TO + eps)) bad.range++;
				if (e < last - eps) bad.ageOrder++;
				// Never without a deposit: once the lever has moved the section has too.
				if (age > AGE_FROM && age <= AGE_TO && !(e > AGE_FROM)) bad.noDeposit++;
				if (h > 0 && e > twinEffectiveAge(h - 1, age) + eps) bad.hOrder++;
				last = e;
			}
			if (twinEffectiveAge(h, AGE_FROM) !== AGE_FROM) bad.ageStart++;
		}
		add('table', Object.values(bad).every((v) => v === 0) && table && looks.join() === '65,60,55,50', { bad, table, lookAt65: looks, p: M.p, g: M.g }, 'twins: the table holds the review\'s numbers (100 figures, fallback 20 with 2 / 2 / 1 / 1; habits move, noSmoke, fruit; age and family fixed; p 0.107 / 0.09 / 0.07 / 0.051 with only the two ends published; counts 1..30; g 1.0 / 0.9 / 0.8 / 0.7); the section age at 65 is 65 / 60 / 55 / 50; the effective age stays inside 15..65, never runs back with the lever, starts at 15 for every twin, is never above a twin with fewer habits and never without a deposit once the lever has moved (F-097 label, F-233)');
	}

	/* ---- tokens: only the number of habits counts; fixed stay; nothing else is a token ---- */
	{
		const bad = { count: 0, moreRaises: 0, whichMatters: 0, fixedOff: 0, inputForm: 0, accepted: 0, reuse: 0, noDeposit: 0 };
		const byH = [[], [], [], []];
		for (const set of subsets) {
			const e = evaluateTwin(set);
			if (e.h !== set.length || e.p !== M.p[e.h] || e.g !== M.g[e.h] || e.published !== (e.h === 0 || e.h === 3) || Math.abs(e.expected - 100 * e.p) > eps) bad.count++;
			byH[e.h].push(e);
			// The fixed tokens are on whatever is given; the habits as given.
			for (const t of e.tokens) {
				if (t.fixed !== M.fixed.includes(t.id) || (t.fixed && (!t.on || t.kind !== 'fixed')) || (!t.fixed && (t.on !== set.includes(t.id) || t.kind !== 'habit'))) bad.fixedOff++;
			}
			// One more habit never raises the share, the factor or the look.
			for (const id of M.habits) {
				if (set.includes(id)) continue;
				const more = evaluateTwin([...set, id]);
				if (more.h !== e.h + 1 || more.p > e.p || more.g > e.g || more.lookAt65 > e.lookAt65 || more.riskRatio > e.riskRatio) bad.moreRaises++;
			}
			// The same group whatever the form of the input.
			const forms = [new Set(set), [...set].reverse(), [...set, ...set], [...set, 'age'], ['family', ...set, 'age'], new Set([...set, 'family'])];
			for (const f of forms) {
				const x = evaluateTwin(f);
				if (x.h !== e.h || x.mask !== e.mask || x.p !== e.p || x.g !== e.g || JSON.stringify(x.tokens) !== JSON.stringify(e.tokens)) bad.inputForm++;
			}
			if (!(e.lookAt65 > AGE_FROM) || !(e.g > 0) || !(e.p > 0)) bad.noDeposit++;
		}
		// Which habits does not matter: every group of the same h is the same.
		for (const list of byH) for (const e of list) if (e.p !== list[0].p || e.g !== list[0].g || e.lookAt65 !== list[0].lookAt65 || e.riskRatio !== list[0].riskRatio) bad.whichMatters++;
		// Nothing else is a token: every risk icon, the fourth habit card, a
		// typed word, a bare string.
		const refused = [];
		for (const id of ['smoke', 'alcohol', 'pressure', 'cholesterol', 'diabetes', 'inactive', 'diet', 'weight', 'share', 'cigarette', 'Move', '']) {
			try {
				evaluateTwin(['move', id]);
				bad.accepted++;
			} catch {
				refused.push(id);
			}
		}
		for (const wrong of ['move', 7]) {
			try {
				evaluateTwin(wrong);
				bad.accepted++;
			} catch {
				refused.push(String(wrong));
			}
		}
		// No tokens at all is the group with no habit; `out` is used again.
		const out = {};
		const first = evaluateTwin(null, out);
		const list = first.tokens;
		const again = evaluateTwin(M.habits, out);
		if (first !== out || again !== out || again.tokens !== list || again.h !== 3 || evaluateTwin().h !== 0 || evaluateTwin([]).h !== 0) bad.reuse++;
		add('tokens', Object.values(bad).every((v) => v === 0) && refused.length === 14, { bad, refused, groups: byH.map((l) => l.length) }, 'twins: only the NUMBER of habits counts (all groups with the same number are the same group; F-231: never multiplied or added; F-097); one more habit never raises the share, the artery\'s factor or the section age; age and family are on whether they are given or not; the same group for an array, a set, any order and repeats; nothing else is a token - every risk icon, the fourth habit card and any other word throw (the student never gives a risk)');
	}

	/* ---- the draw: a count in a group, other people every run ---- */
	{
		const bad = { notSame: 0, clamp: 0, sum: 0, mean: 0, spread: 0, samePeople: 0, twinsSame: 0, notSubset: 0, fallback: 0, size: 0 };
		const marked = new Uint8Array(M.groupSize);
		const other = new Uint8Array(M.groupSize);
		const stats = [];
		const N = 4000;
		for (let h = 0; h < 4; h++) {
			let sum = 0;
			let sq = 0;
			let lo = 100;
			let hi = 0;
			const seen = new Set();
			for (let seed = 1; seed <= N; seed++) {
				const k = drawTwinGroup(h, seed, marked, 0);
				let n = 0;
				for (let i = 0; i < marked.length; i++) n += marked[i];
				if (n !== k) bad.sum++;
				if (k < M.countMin || k > M.countMax) bad.clamp++;
				sum += k;
				sq += k * k;
				lo = Math.min(lo, k);
				hi = Math.max(hi, k);
				if (seed <= 300) seen.add(marked.join(''));
				// The same seed gives the same people; the other twin others.
				if (seed <= 50) {
					const k2 = drawTwinGroup(h, seed, other, 0);
					if (k2 !== k || other.some((v, i) => v !== marked[i])) bad.notSame++;
					drawTwinGroup(h, seed, other, 1);
					if (!other.some((v, i) => v !== marked[i])) bad.twinsSame++;
					// One more habit never marks a figure the fewer habits left out.
					if (h < 3) {
						drawTwinGroup(h + 1, seed, other, 0);
						if (other.some((v, i) => v && !marked[i])) bad.notSubset++;
					}
				}
			}
			const mean = sum / N;
			const sd = Math.sqrt(sq / N - mean * mean);
			const want = 100 * M.p[h];
			const wantSd = Math.sqrt(want * (1 - M.p[h]));
			if (Math.abs(mean - want) > 0.25) bad.mean++;
			if (Math.abs(sd / wantSd - 1) > 0.1) bad.spread++;
			if (seen.size < 295) bad.samePeople++;
			stats.push({ h, mean: r3(mean), expected: r3(want), sd: r3(sd), binomialSd: r3(wantSd), least: lo, most: hi, differentPeopleOf300: seen.size });
		}
		// The clamp itself, on a rigged draw: a seed that marks nobody at the
		// lowest share still marks one (found by search, so it is a real seed).
		let zeroSeed = -1;
		for (let seed = 1; seed <= 200000 && zeroSeed < 0; seed++) {
			const rng = createRng(((seed >>> 0) ^ Math.imul(1, 0x9e3779b9)) >>> 0);
			let any = false;
			for (let i = 0; i < M.groupSize && !any; i++) any = Math.fround(rng()) < M.p[3];
			if (!any) zeroSeed = seed;
		}
		const kZero = zeroSeed < 0 ? -1 : drawTwinGroup(3, zeroSeed, marked, 0);
		if (zeroSeed < 0 || kZero !== M.countMin) bad.clamp++;
		// ... and both limits on a rigged group (no real run comes near 30):
		// draws 0, 0.01, 0.02 ..., every second figure marked = 50 of 100.
		for (let i = 0; i < M.groupSize; i++) {
			DRAW[i] = i / M.groupSize;
			marked[i] = i % 2 ? 0 : 1;
		}
		const kTop = holdCount(marked, 50, M.countMin, M.countMax);
		let left = 0;
		for (let i = 0; i < M.groupSize; i++) {
			left += marked[i];
			// The 30 lowest of the marked stay: the even figures 0 .. 58.
			if (marked[i] !== (i % 2 === 0 && i < 2 * M.countMax ? 1 : 0)) bad.clamp++;
		}
		marked.fill(0);
		const kLow = holdCount(marked, 0, M.countMin, M.countMax);
		if (kTop !== M.countMax || left !== M.countMax || kLow !== M.countMin || marked[0] !== 1 || marked.indexOf(1, 1) !== -1) bad.clamp++;
		// The fallback of 20: fixed counts, other people every run.
		const small = new Uint8Array(M.fallback.size);
		const smallSeen = new Set();
		for (let h = 0; h < 4; h++)
			for (let seed = 1; seed <= 100; seed++) {
				const k = drawTwinGroup(h, seed, small, 0);
				let n = 0;
				for (let i = 0; i < small.length; i++) n += small[i];
				if (k !== M.fallback.counts[h] || n !== k) bad.fallback++;
				if (h === 0) smallSeen.add(small.join(''));
			}
		if (smallSeen.size < 50) bad.fallback++;
		// Any other group size, or an h outside 0..3, is refused.
		for (const call of [() => drawTwinGroup(0, 1, new Uint8Array(10)), () => drawTwinGroup(4, 1, marked), () => drawTwinGroup(-1, 1, marked), () => twinEffectiveAge(1.5, 40)]) {
			try {
				call();
				bad.size++;
			} catch {
				// refused, as it should be
			}
		}
		add('draw', Object.values(bad).every((v) => v === 0), { bad, runs: N, stats, zeroSeed, kAtZeroSeed: kZero, riggedLimits: [kLow, kTop] }, 'twins: a run marks k of the 100 figures of a group, k = Binomial(100, p) held inside 1..30 (never 0 of 100, never 100): over 4,000 runs the mean count is 100 p (10.7 / 9 / 7 / 5.1) with the spread of chance, the same seed marks the same people, another seed other people (what chance means, TWIN.fbr.2), the two twins of one run are two groups, and for one seed more habits never mark a figure that fewer habits left out; the fallback of 20 keeps its fixed counts 2 / 2 / 1 / 1 and still draws who; a group of 10 is refused (F-232)');
	}

	/* ---- two groups compared: direction, the published contrast, no judging word ---- */
	{
		const bad = { direction: 0, published: 0, ratio: 0, words: 0, aboutUsed: 0, onePerson: 0 };
		const none = evaluateTwin([]);
		const all = evaluateTwin(M.habits);
		const one = evaluateTwin(['fruit']);
		const c = compareTwins(none, all);
		const back = compareTwins(all, none);
		const same = compareTwins(one, evaluateTwin(['move']));
		const mid = compareTwins(none, one);
		if (c.events !== 'fewer' || c.deposit !== 'smaller' || back.events !== 'more' || back.deposit !== 'larger' || same.events !== 'same' || same.deposit !== 'same' || mid.events !== 'fewer') bad.direction++;
		// Only the two ends are a published contrast: about 11 against 5 of 100.
		if (!c.published || !back.published || mid.published || same.published || Math.round(none.expected) !== 11 || Math.round(all.expected) !== 5) bad.published++;
		// "Habits about halve the risk" (F-232), never to nothing.
		if (Math.abs(c.riskRatio - 0.051 / 0.107) > eps || c.riskRatio < 0.4 || c.riskRatio > 0.55 || !(all.p > 0) || c.lookGapYears !== 15 || same.riskRatio !== 1 || same.lookGapYears !== 0) bad.ratio++;
		// No word that judges a person or a group, in any id or output.
		const words = [...TWIN_TOKENS, 'habit', 'fixed', c.events, c.deposit, back.events, back.deposit, same.events, ...Object.keys(none), ...Object.keys(none.tokens[0]), ...Object.keys(c), ...Object.keys(M), ...Object.keys(M.about)];
		const judging = /good|bad|best|worst|better|worse|health|sick|fault|blame|guilt|lazy|fat|wrong|right|win|lose|fail|score|fate|doom|safe|danger/i;
		const hit = words.filter((w) => judging.test(String(w)));
		if (hit.length) bad.words++;
		// The rough sizes are card data only: p and g do not move with them.
		for (const id of Object.keys(M.about)) if (!TWIN_TOKENS.includes(id) || !/^F-\d+$/.test(M.about[id].row)) bad.aboutUsed++;
		if (evaluateTwin(['noSmoke']).p !== evaluateTwin(['move']).p || evaluateTwin(['noSmoke']).p !== evaluateTwin(['fruit']).p) bad.aboutUsed++;
		// No output for one person: no field that names a person's outcome.
		if (Object.keys(none).some((k) => /person|fate|attack|event$|age$/i.test(k) && k !== 'lookAt65')) bad.onePerson++;
		add('compare', Object.values(bad).every((v) => v === 0), { bad, noneAgainstAll: c, wordsChecked: words.length, judging: hit, riskRatio: r3(c.riskRatio) }, 'twins compared: more habits give "fewer" and "smaller", fewer habits "more" and "larger", the same number "same"; only no habit against all three is the published contrast (about 11 against 5 of 100, F-232 (B)), any other pair has an authored value; with all three habits the share is about half and never nothing, the section age at 65 is 15 years lower; no id and no output is a word that judges anybody; the rough sizes of the single factors are card data and move neither p nor g');
	}

	const list = Object.values(rows);
	return { pass: list.every((r) => r.pass), rows, numbers: { table: TWIN_MODEL, rows: list.map((r) => ({ key: r.key, pass: r.pass })) } };
}
