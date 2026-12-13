/**
 * @file "The habit bench": the logic of beat H9 (owner:
 * hemodynamics-sim-engineer; T-013 step 2, D-063; design
 * docs/lesson/V6-OWNER-TRY-1.md section 4; bio review
 * docs/reviews/bio-2026-12-13-owner-try-1.md Part 3 and the answers
 * BQ-D1..D4 with the final token backs, which override Part 3 where they
 * differ; FACTS F-251, F-232 (ruling R-1), F-231, F-252, F-220, F-239,
 * F-222, F-132). Pure state and events: no three.js, no clock, called
 * when a hand acts, never per frame.
 *
 * Two twins aged 15, each standing for a GROUP of 100 (TWIN.pan.2), carry
 * the SAME nine factor tokens, put on by the MODEL, never by the student.
 * The student only TAKES tokens OFF twin B's board; nothing is ever put on
 * (there is no call for it). Every token is two-sided: the factor on its
 * face (the RISK.card row as it stands), on its back the habit or the help
 * that lowers it; taking it turns it over and gives its back lines. Age and
 * heredity are LOCKED on both boards (a take wiggles them; their line
 * once). There is NO alcohol token (bio BQ-D3, F-252: the teacher guide
 * and the worksheet carry it) and no line about body weight: the weight
 * token's back is the move pictogram and HB15.fbr.10 only (BQ-D2, G-206).
 *
 * THE COUNT RULE (bio 3.3, R-1; design section 4: "no new arithmetic"):
 * the twins' arteries and counts are the twin model's AS BUILT
 * (src/sim/twin-model.js), driven ONLY by how many of the THREE habit
 * tokens are off B's board - token 1 (smoke -> 'noSmoke'), token 6
 * (inactivity -> 'move'), token 7 (diet -> 'fruit'): 0 / 1 / 2 / 3 habits
 * -> 11 / 9 / 7 / 5 of 100 (TWIN.tmpl.1 «орчим»). Twin A has 0 habits
 * (11), always. Tokens 3, 4, 5, 8 change no count and no artery (bio
 * defect 8); when any of them is off, TWIN.note.5 stands with the result.
 * The strip note of each count: TWIN.note.2 for a group with 0 or 3 habits
 * (the published ends), TWIN.note.4 with 1 or 2 (the ILLUSTRATION numbers
 * between). No F-231 number anywhere.
 *
 *   const bench = createHabitBench({ seed });
 *   bench.take(id)    -> the take's record { result: 'turned' | 'locked' |
 *                        'none', token, lines, note, mark, firstTry }
 *   bench.pull()      -> the result record (or null before 3 tokens are off)
 *   bench.ages(lever) -> { A, B } section ages for the age rail 15 -> 65
 *   bench.keep(card)  -> the pocket's lines (optional, HAB.card.1-4)
 *   bench.next()      -> 'ring' | 'skip' | 'next' (the go-on rule, D5)
 *   bench.skip(); bench.setCalm(on); bench.reset(); bench.status()
 */
import { TWIN_MODEL, drawTwinGroup, evaluateTwin, twinEffectiveAge } from './twin-model.js';

/**
 * The nine tokens, in board order (3 x 3, row by row; V4_RISK's main sort
 * order without alcohol - one fixed order for every student). Each:
 *   card     RISK.card.<card> on the face (the row as it stands; card 5
 *            keeps its gloss, card 8 its pictogram without a body)
 *   icon     the face pictogram (RISK_ICONS of src/bio/v4-pictures.js)
 *   back     the back pictogram (HABIT_ICONS; 'share' = the family-and-
 *            doctor pictogram of HAB.card.4); null for a locked token
 *   lines    SCRIPT rows of the back, in order (bio's final token backs)
 *   note     the strip note with those lines (HB15.note.1: from studies of
 *            adults - with HB15.fbr.1-3 only)
 *   habit    the twin model's habit this token's removal gives (only
 *            tokens 1, 6, 7), else null
 *   mark     what B's board shows where it was: 'habit' (it went to the
 *            rack), 'reduced' (3, 4: RND2.fbr.6's sense), 'turned' (the
 *            neutral mark: 5 is kept under control, 8 has no "reduced",
 *            BQ-D2 / token 5 fix), 'locked'
 */
export const HABIT_TOKENS = Object.freeze([
	Object.freeze({ id: 'inactive', card: 6, icon: 'inactive', back: 'move', lines: Object.freeze(['HB15.fbr.2']), note: 'HB15.note.1', habit: 'move', mark: 'habit', locked: false }),
	Object.freeze({ id: 'age', card: 9, icon: 'age', back: null, lines: Object.freeze(['RND2.fbr.5']), note: null, habit: null, mark: 'locked', locked: true }),
	Object.freeze({ id: 'smoke', card: 1, icon: 'smoke', back: 'noSmoke', lines: Object.freeze(['HB15.fbr.1']), note: 'HB15.note.1', habit: 'noSmoke', mark: 'habit', locked: false }),
	Object.freeze({ id: 'cholesterol', card: 4, icon: 'cholesterol', back: 'share', lines: Object.freeze(['RND2.fbr.6']), note: null, habit: null, mark: 'reduced', locked: false }),
	Object.freeze({ id: 'family', card: 10, icon: 'family', back: null, lines: Object.freeze(['TWIN.fbr.3']), note: null, habit: null, mark: 'locked', locked: true }),
	Object.freeze({ id: 'diet', card: 7, icon: 'diet', back: 'fruit', lines: Object.freeze(['HB15.fbr.3']), note: 'HB15.note.1', habit: 'fruit', mark: 'habit', locked: false }),
	Object.freeze({ id: 'pressure', card: 3, icon: 'pressure', back: 'share', lines: Object.freeze(['HB15.fbr.4', 'HB15.fbr.6']), note: null, habit: null, mark: 'reduced', locked: false }),
	Object.freeze({ id: 'weight', card: 8, icon: 'weight', back: 'move', lines: Object.freeze(['HB15.fbr.10']), note: null, habit: null, mark: 'turned', locked: false }),
	Object.freeze({ id: 'diabetes', card: 5, icon: 'diabetes', back: 'share', lines: Object.freeze(['HB15.fbr.11']), note: null, habit: null, mark: 'turned', locked: false }),
]);

/**
 * The bench's other numbers. Nothing here is a count: the counts are
 * TWIN_MODEL's.
 */
export const HABIT_BENCH = Object.freeze({
	/** Tokens off B's board before the age handle unlocks (design D2). */
	minOff: 3,
	/** The lever's run (twin-model / the section story: 15 -> 65). */
	ageFrom: 15,
	ageTo: 65,
	/** Twin A's board label (BQ-D1): the SAME nine tokens B began with. */
	boardLabelA: 'HB15.card.1',
	/** The pocket (D4, optional): HAB.card.1-4 -> its own lines, then
	 *  HB15.fbr.5 only after cards 1-3, then the closing HB15.fbr.7 (bio
	 *  3.1, 3.4; F-251). The panel: HB15.pan.1. */
	pocket: Object.freeze({
		pan: 'HB15.pan.1',
		cards: Object.freeze({
			1: Object.freeze({ icon: 'move', lines: Object.freeze(['HB15.fbr.2']), note: 'HB15.note.1', habit: true }),
			2: Object.freeze({ icon: 'noSmoke', lines: Object.freeze(['HB15.fbr.1']), note: 'HB15.note.1', habit: true }),
			3: Object.freeze({ icon: 'fruit', lines: Object.freeze(['HB15.fbr.3']), note: 'HB15.note.1', habit: true }),
			4: Object.freeze({ icon: 'share', lines: Object.freeze(['HB15.fbr.4', 'HB15.fbr.6']), note: null, habit: false }),
		}),
		each: 'HB15.fbr.5',
		closing: 'HB15.fbr.7',
	}),
	/** The required lines after a result (design D3, in this order after
	 *  the counts and the arteries' label). */
	after: Object.freeze(['RND2.fbr.3', 'RND2.fbr.4']),
});

const T = HABIT_TOKENS;
const B = HABIT_BENCH;
const NT = T.length;
const INDEX = Object.freeze(Object.fromEntries(T.map((t, i) => [t.id, i])));
/** The habit tokens, in the twin model's order (move, noSmoke, fruit). */
const HABIT_INDEX = Object.freeze(TWIN_MODEL.habits.map((h) => T.findIndex((t) => t.habit === h)));

/** The strip note for a group's count: the published ends or the
 *  illustration numbers between (R-1; TWIN.note.2 / TWIN.note.4). */
export function countNote(h) {
	return h === 0 || h === 3 ? 'TWIN.note.2' : 'TWIN.note.4';
}

/** Index of a token by id or index (-1 if none: alcohol, anything else). */
export function habitTokenIndex(id) {
	if (Number.isInteger(id)) return id >= 0 && id < NT ? id : -1;
	return Object.prototype.hasOwnProperty.call(INDEX, id) ? INDEX[id] : -1;
}

/**
 * @param {{ seed?: number }} [options] seed: which figures a run marks
 *   (drawTwinGroup; the COUNT never depends on it).
 */
export function createHabitBench(options = {}) {
	const seedBase = options.seed === undefined ? 1 : options.seed >>> 0;
	const s = { calm: false, pulled: false, skipped: false, unlocked: false, nextPress: 0, kept: 0, runs: 0, offOrder: 0 };
	const off = new Uint8Array(NT);
	const offAt = new Int8Array(NT);
	offAt.fill(-1);
	const tried = new Uint8Array(NT);
	const twinA = evaluateTwin([]);
	const twinB = evaluateTwin([]);
	const ageOut = { A: B.ageFrom, B: B.ageFrom };
	const markedA = new Uint8Array(TWIN_MODEL.groupSize);
	const markedB = new Uint8Array(TWIN_MODEL.groupSize);
	const takeOut = { result: 'none', token: null, index: -1, lines: null, note: null, mark: null, firstTry: false, off: 0, unlocked: false };
	const result = {
		/** Habits of each twin (A: always 0) and the group counts of 100
		 *  (TWIN_MODEL.counts: 11 / 9 / 7 / 5). */
		hA: 0,
		hB: 0,
		kA: TWIN_MODEL.counts[0],
		kB: TWIN_MODEL.counts[0],
		/** The strip note with each count (R-1: TWIN.note.2 / TWIN.note.4). */
		noteA: countNote(0),
		noteB: countNote(0),
		/** Any of tokens 3, 4, 5, 8 off: TWIN.note.5 stands with the result
		 *  (the model counts habits only). */
		modelNote: false,
		/** The finding line: TWIN.fbr.1 (the twins differ in the number of
		 *  habits) or TWIN.fbr.6 (the same number, other tokens). */
		finding: 'TWIN.fbr.6',
		/** The section ages at 65 (direction only, TWIN.fig.1). */
		lookA: twinEffectiveAge(0, B.ageTo),
		lookB: twinEffectiveAge(0, B.ageTo),
		/** Who of each group of 100 is marked this run (1 = marked). */
		markedA,
		markedB,
		/** The run's seed (a run draws only WHO, TWIN.fbr.2). */
		seed: 0,
		/** The lines in order (ids with their strip notes), for the lesson. */
		lines: [],
	};

	function habitsOff() {
		let h = 0;
		for (const i of HABIT_INDEX) h += off[i];
		return h;
	}

	function otherOff() {
		for (let i = 0; i < NT; i++) if (off[i] && !T[i].locked && !T[i].habit) return true;
		return false;
	}

	function offCount() {
		let n = 0;
		for (let i = 0; i < NT; i++) n += off[i];
		return n;
	}

	/** The habits B carries now, as twin-model tokens. */
	function bTokens() {
		const list = [];
		for (const i of HABIT_INDEX) if (off[i]) list.push(T[i].habit);
		return list;
	}

	/**
	 * A hand takes a token off B's board (press at it). Returns the same
	 * record every time:
	 *   'turned'  it comes off and turns over: `lines` (+ `note`) of its back;
	 *             B's board shows `mark` where it was
	 *   'locked'  age or heredity: it wiggles; `lines` only on the first try
	 *             (`firstTry`), afterwards none
	 *   'none'    already off, after the pull, in Calm, or not a token
	 *             (alcohol is none: it is not on the board)
	 */
	function take(id) {
		const i = habitTokenIndex(id);
		takeOut.result = 'none';
		takeOut.token = i >= 0 ? T[i] : null;
		takeOut.index = i;
		takeOut.lines = null;
		takeOut.note = null;
		takeOut.mark = null;
		takeOut.firstTry = false;
		if (i < 0 || s.calm || s.pulled) return finishTake();
		const t = T[i];
		if (t.locked) {
			takeOut.result = 'locked';
			takeOut.mark = 'locked';
			takeOut.firstTry = !tried[i];
			if (!tried[i]) {
				tried[i] = 1;
				takeOut.lines = t.lines;
			}
			return finishTake();
		}
		if (off[i]) return finishTake();
		off[i] = 1;
		offAt[i] = s.offOrder++;
		takeOut.result = 'turned';
		takeOut.lines = t.lines;
		takeOut.note = t.note;
		takeOut.mark = t.mark;
		if (!s.unlocked && offCount() >= B.minOff) s.unlocked = true;
		return finishTake();
	}

	function finishTake() {
		takeOut.off = offCount();
		takeOut.unlocked = s.unlocked;
		return takeOut;
	}

	/** One run of the twin lab with the tokens off now (event time). */
	function run() {
		evaluateTwin([], twinA);
		evaluateTwin(bTokens(), twinB);
		s.runs++;
		const seed = (seedBase + Math.imul(s.runs, 0x9e3779b9)) >>> 0;
		result.hA = twinA.h;
		result.hB = twinB.h;
		result.kA = drawTwinGroup(twinA.h, seed, markedA, 0);
		result.kB = drawTwinGroup(twinB.h, seed, markedB, 1);
		result.noteA = countNote(twinA.h);
		result.noteB = countNote(twinB.h);
		result.modelNote = otherOff();
		result.finding = twinA.h !== twinB.h ? 'TWIN.fbr.1' : 'TWIN.fbr.6';
		result.lookA = twinA.lookAt65;
		result.lookB = twinB.lookAt65;
		result.seed = seed;
		// The design's order (D3): the counts' scope first (A, then B; one
		// line when equal), the arteries' label, the finding, then the two
		// required lines. Notes in turn.
		const L = [];
		L.push({ id: 'TWIN.tmpl.1', values: { TW: result.kA }, note: result.noteA, twin: 'A' });
		if (result.kB !== result.kA) L.push({ id: 'TWIN.tmpl.1', values: { TW: result.kB }, note: result.noteB, twin: 'B' });
		L.push({ id: 'TWIN.fig.1', note: 'TWIN.note.6' });
		L.push({ id: result.finding, note: result.finding === 'TWIN.fbr.6' || result.modelNote ? 'TWIN.note.5' : 'TWIN.note.3' });
		for (const id of B.after) L.push({ id, note: null });
		result.lines = L;
		s.pulled = true;
		return result;
	}

	/** The age handle's pull: allowed once at least 3 tokens are off (null
	 *  before, and in Calm). A second pull gives the result that stands. */
	function pull() {
		if (s.calm) return null;
		if (s.pulled) return result;
		if (!s.unlocked) return null;
		return run();
	}

	/** The pocket (D4): optional, only from the result on, any of
	 *  HAB.card.1-4, every choice equal; a new choice replaces the old.
	 *  Private: never for the teacher page. Returns the lines or null. */
	function keep(card) {
		const c = B.pocket.cards[card];
		if (!c || s.calm || !s.pulled) return null;
		s.kept = card;
		const lines = c.lines.map((id) => ({ id, note: c.note }));
		if (c.habit) lines.push({ id: B.pocket.each, note: null });
		lines.push({ id: B.pocket.closing, note: null });
		return lines;
	}

	return {
		/** The tokens (board order), twin A's label, the bench numbers. */
		tokens: T,
		table: B,
		take,
		pull,
		/** The section ages for the lever at `lever` (15..65): A with 0 habits,
		 *  B with its habits (twinEffectiveAge; direction only, TWIN.fig.1).
		 *  The same record every call. */
		ages(lever) {
			ageOut.A = twinEffectiveAge(0, lever);
			ageOut.B = twinEffectiveAge(s.pulled ? result.hB : habitsOff(), lever);
			return ageOut;
		},
		keep,
		/** The NEXT plate / «Дараах» (D5): before the pull the first press
		 *  rings the handle ('ring'), the second is Skip ('skip': call
		 *  skip()); from the result on it goes on ('next'), pocket or not. */
		next() {
			if (s.pulled) return 'next';
			s.nextPress++;
			return s.nextPress >= 2 ? 'skip' : 'ring';
		},
		/** "Skip step" (V6 D: `bench.skip()` under one cover): the tokens
		 *  taken stay off; with none taken, tokens 1, 6, 7 come off by the
		 *  model; the run finishes with its required lines; the pocket stays
		 *  empty. Returns the result. */
		skip() {
			if (!s.pulled) {
				if (offCount() === 0) for (const i of HABIT_INDEX) off[i] = 1;
				s.unlocked = true;
				run();
			}
			s.skipped = true;
			return result;
		},
		setCalm(on) {
			s.calm = !!on;
		},
		reset() {
			off.fill(0);
			offAt.fill(-1);
			tried.fill(0);
			s.calm = s.pulled = s.skipped = s.unlocked = false;
			s.nextPress = s.kept = s.runs = s.offOrder = 0;
			markedA.fill(0);
			markedB.fill(0);
		},
		/** B's board (1 = still on), A's board (always all on), and the facts
		 *  for the lesson log (never shown, never a score; `kept` is private). */
		status() {
			return {
				boardB: Array.from(off, (v) => (v ? 0 : 1)),
				boardA: T.map(() => 1),
				labelA: B.boardLabelA,
				marks: T.map((t, i) => (t.locked ? 'locked' : off[i] ? t.mark : null)),
				offOrder: Array.from(offAt),
				habitsB: habitsOff(),
				unlocked: s.unlocked,
				pulled: s.pulled,
				result: s.pulled ? { ...result, markedA: undefined, markedB: undefined, lines: result.lines.map((l) => ({ ...l })) } : null,
				facts: { off: offCount(), clampedTries: tried.reduce((a, v) => a + v, 0), habits: habitsOff(), kA: s.pulled ? result.kA : -1, kB: s.pulled ? result.kB : -1, kept: s.kept, nextEarly: s.nextPress, skipped: s.skipped, runs: s.runs },
			};
		},
	};
}

/**
 * Self-test of the bench (event time, allocates; no GPU, no three.js: runs
 * in the browser in `?dev=t013-sim` and under node).
 * @returns {{ pass: boolean, rows: Record<string, { key: string, pass:
 *   boolean, value: object, line: string }>, numbers: object }}
 */
export function auditHabitBench() {
	const rows = {};
	const add = (key, pass, value, line) => (rows[key] = { key, pass: !!pass, value, line });
	const free = T.map((_t, i) => i).filter((i) => !T[i].locked);

	/* ---- the tokens: nine, no alcohol, no weight line, locked age and heredity ---- */
	{
		const bad = { count: 0, alcohol: 0, weight: 0, locked: 0, backs: 0, notes: 0, faces: 0 };
		if (T.length !== 9 || new Set(T.map((t) => t.id)).size !== 9 || new Set(T.map((t) => t.card)).size !== 9) bad.count++;
		if (T.some((t) => t.card === 2 || /alcohol/i.test(t.id) || /alcohol/i.test(t.icon)) || habitTokenIndex('alcohol') !== -1) bad.alcohol++;
		// The weight token: the move pictogram and HB15.fbr.10 only, the
		// neutral mark, no habit of the twin model (BQ-D2, G-206).
		const w = T[INDEX.weight];
		if (w.back !== 'move' || w.lines.join() !== 'HB15.fbr.10' || w.mark !== 'turned' || w.habit !== null || T.some((t) => t.lines.includes('HABT.fbr.8'))) bad.weight++;
		if (T.filter((t) => t.locked).map((t) => t.id).sort().join() !== 'age,family' || T[INDEX.age].lines.join() !== 'RND2.fbr.5' || T[INDEX.family].lines.join() !== 'TWIN.fbr.3') bad.locked++;
		// Bio's final backs: 1, 6, 7 HB15.fbr.1-3 with HB15.note.1; 3 HB15.fbr.4
		// then .6; 4 RND2.fbr.6; 5 HB15.fbr.11 (not RND2.fbr.6, F-220).
		const want = { 1: 'HB15.fbr.1', 6: 'HB15.fbr.2', 7: 'HB15.fbr.3', 3: 'HB15.fbr.4,HB15.fbr.6', 4: 'RND2.fbr.6', 5: 'HB15.fbr.11', 8: 'HB15.fbr.10' };
		for (const t of T) if (want[t.card] !== undefined && t.lines.join() !== want[t.card]) bad.backs++;
		for (const t of T) if ((t.note === 'HB15.note.1') !== [1, 6, 7].includes(t.card)) bad.notes++;
		for (const t of T) if ([3, 4, 5].includes(t.card) && t.back !== 'share') bad.backs++;
		if (T[INDEX.diabetes].mark !== 'turned' || T[INDEX.pressure].mark !== 'reduced' || T[INDEX.cholesterol].mark !== 'reduced') bad.backs++;
		const icons = ['smoke', 'pressure', 'cholesterol', 'diabetes', 'inactive', 'diet', 'weight', 'age', 'family'];
		if (T.map((t) => t.icon).sort().join() !== icons.sort().join()) bad.faces++;
		add('bench-tokens', Object.values(bad).every((v) => v === 0), { bad, board: T.map((t) => t.card) }, 'H9 tokens: nine on a 3 x 3 board (RISK.card 6, 9, 1, 4, 10, 7, 3, 8, 5), NO alcohol token (BQ-D3, F-252), the weight token\'s back is the move pictogram and HB15.fbr.10 only with the neutral mark and no habit (BQ-D2, G-206), age and heredity locked with RND2.fbr.5 / TWIN.fbr.3, the backs are bio\'s final ones (1, 6, 7: HB15.fbr.1-3 with HB15.note.1; 3: HB15.fbr.4 then .6; 4: RND2.fbr.6; 5: HB15.fbr.11, kept under control, F-220)');
	}

	/* ---- the count rule: only tokens 1, 6, 7; A always 0; nothing put on ---- */
	{
		const bad = { count: 0, a: 0, other: 0, notes: 0, finding: 0, lines: 0, model: 0, locked: 0, unlock: 0 };
		let subsets = 0;
		for (let mask = 0; mask < 1 << free.length; mask++) {
			const ids = free.filter((_, k) => mask & (1 << k));
			const bench = createHabitBench({ seed: mask + 1 });
			for (const i of ids) if (bench.take(i).result !== 'turned') bad.count++;
			// Locked ones never come off.
			if (bench.take('age').result !== 'locked' || bench.take('family').result !== 'locked') bad.locked++;
			const r = bench.pull();
			if (ids.length < HABIT_BENCH.minOff) {
				if (r !== null || bench.status().unlocked) bad.unlock++;
				continue;
			}
			subsets++;
			const h = ids.filter((i) => T[i].habit).length;
			const other = ids.some((i) => !T[i].habit);
			if (!r || r.hB !== h || r.kB !== TWIN_MODEL.counts[h] || r.markedB.reduce((a, v) => a + v, 0) !== r.kB) bad.count++;
			if (r.hA !== 0 || r.kA !== TWIN_MODEL.counts[0] || r.markedA.reduce((a, v) => a + v, 0) !== 11) bad.a++;
			if (r.noteA !== 'TWIN.note.2' || r.noteB !== (h === 0 || h === 3 ? 'TWIN.note.2' : 'TWIN.note.4')) bad.notes++;
			if (r.finding !== (h > 0 ? 'TWIN.fbr.1' : 'TWIN.fbr.6')) bad.finding++;
			if (r.modelNote !== other || (other && !r.lines.some((l) => l.note === 'TWIN.note.5'))) bad.model++;
			const ids2 = r.lines.map((l) => l.id);
			if (ids2[0] !== 'TWIN.tmpl.1' || ids2.slice(-2).join() !== 'RND2.fbr.3,RND2.fbr.4' || !ids2.includes('TWIN.fig.1') || r.lines.filter((l) => l.id === 'TWIN.tmpl.1').length !== (h > 0 ? 2 : 1)) bad.lines++;
			// The same habits with any of 3, 4, 5, 8 added: the same count and artery.
			const plain = createHabitBench({ seed: 7 });
			const habitIds = ids.filter((i) => T[i].habit);
			for (const i of habitIds) plain.take(i);
			for (const i of free) if (!T[i].habit && plain.status().facts.off < HABIT_BENCH.minOff) plain.take(i);
			const r2 = plain.pull();
			if (r2.kB !== r.kB || r2.lookB !== r.lookB) bad.other++;
			// A's board never changes; nothing can be put back on.
			const st = bench.status();
			if (st.boardA.some((v) => v !== 1) || st.labelA !== 'HB15.card.1' || 'put' in bench || 'add' in bench || 'place' in bench) bad.a++;
		}
		add('bench-count', Object.values(bad).every((v) => v === 0) && subsets === 99, { bad, subsetsWithAResult: subsets, counts: TWIN_MODEL.counts }, 'H9 count rule (bio 3.3, R-1; design 4): over every one of the 128 sets of the seven free tokens, the age handle unlocks only with at least 3 off, and then twin B\'s count is the twin model\'s 11 / 9 / 7 / 5 of 100 for 0 / 1 / 2 / 3 of the habit tokens 1, 6, 7 off - tokens 3, 4, 5, 8 never change a count or the artery; twin A is always 0 habits, 11 of 100, its board always the nine tokens with HB15.card.1; the run marks exactly the count; each count carries TWIN.note.2 (0 or 3: the published ends) or TWIN.note.4 (1 or 2: the illustration numbers between); the finding is TWIN.fbr.1 when the numbers differ, else TWIN.fbr.6, with TWIN.note.5 whenever a non-habit token is off; the lines start with the count and end RND2.fbr.3, RND2.fbr.4; age and heredity never come off; nothing is ever put on');
	}

	/* ---- the go-on rule, the pocket, skip, Calm ---- */
	{
		const bad = { next: 0, pocket: 0, skip: 0, calm: 0, ages: 0, private: 0 };
		{
			const b = createHabitBench();
			if (b.next() !== 'ring' || b.next() !== 'skip') bad.next++;
			const r = b.skip();
			// None taken: 1, 6, 7 off by the model.
			if (r.hB !== 3 || r.kB !== 5 || !b.status().facts.skipped || b.next() !== 'next' || b.status().facts.kept !== 0) bad.skip++;
		}
		{
			const b = createHabitBench();
			b.take('pressure');
			b.take('smoke');
			const r = b.skip();
			// Taken ones stay; with fewer than 3 the run still finishes.
			if (r.hB !== 1 || r.kB !== 9 || !r.modelNote || b.status().facts.off !== 2) bad.skip++;
		}
		{
			const b = createHabitBench();
			for (const id of ['smoke', 'inactive', 'diet']) b.take(id);
			if (b.keep(1) !== null) bad.pocket++;
			b.pull();
			if (b.next() !== 'next') bad.next++;
			const k1 = b.keep(1);
			const k4 = b.keep(4);
			if (!k1 || k1.map((l) => l.id).join() !== 'HB15.fbr.2,HB15.fbr.5,HB15.fbr.7' || k1[0].note !== 'HB15.note.1') bad.pocket++;
			if (!k4 || k4.map((l) => l.id).join() !== 'HB15.fbr.4,HB15.fbr.6,HB15.fbr.7') bad.pocket++;
			if (b.keep(5) !== null || b.keep(0) !== null) bad.pocket++;
			// No choice needed to go on.
			const c = createHabitBench();
			for (const id of ['smoke', 'weight', 'diabetes']) c.take(id);
			c.pull();
			if (c.next() !== 'next') bad.next++;
			// The ages: A at 65 = 65, B with 3 habits = 15 + 0.7 x 50 = 50.
			const a = b.ages(65);
			if (a.A !== 65 || Math.abs(a.B - 50) > 1e-9 || b.ages(15).B !== 15) bad.ages++;
		}
		{
			const b = createHabitBench();
			b.setCalm(true);
			if (b.take('smoke').result !== 'none' || b.pull() !== null || b.status().facts.off !== 0) bad.calm++;
			b.setCalm(false);
			for (const id of ['smoke', 'diet', 'cholesterol']) b.take(id);
			b.setCalm(true);
			if (b.pull() !== null) bad.calm++;
			b.setCalm(false);
			if (!b.pull() || b.take('weight').result !== 'none') bad.calm++;
			// A second pull gives the result that stands.
			if (b.pull().kB !== 7) bad.calm++;
		}
		// The keys say nothing of a score or of a body.
		const b = createHabitBench();
		const words = [...Object.keys(b), ...Object.keys(b.status()), ...Object.keys(b.status().facts), ...Object.keys(HABIT_BENCH), ...T.flatMap((t) => [t.mark, t.back || ''])].flatMap((w) => w.split(/(?=[A-Z])/).map((p) => p.toLowerCase()));
		const hit = words.filter((w) => /^(score|points?|reward|bonus|stars?|win|won|lose|lost|fail|wrong|right|good|bad|healthy|unhealthy|lazy|fat|diet|body|promise|cure)$/.test(w));
		if (hit.length) bad.private++;
		add('bench-flow', Object.values(bad).every((v) => v === 0), { bad, judging: hit }, 'H9 go-on rule and ending: before the pull NEXT rings the handle once, a second press is Skip; skip() keeps the tokens taken (none taken: 1, 6, 7 off by the model) and finishes the run with its lines, the pocket empty; from the result on NEXT goes on with or without a kept habit; the pocket takes HAB.card.1-4 only after the result, every choice equal, its lines with HB15.fbr.5 only after cards 1-3 and HB15.fbr.7 last; the artery ages are the twin model\'s (A 65 at 65, B 50 with three habits); Calm counts no take and no pull; after the pull the board is fixed; no key is a word of a score, a verdict or a body (bio 3.4, BQ-D1, D2)');
	}

	const list = Object.values(rows);
	return { pass: list.every((r) => r.pass), rows, numbers: { tokens: T.map((t) => ({ id: t.id, card: t.card, habit: t.habit })), counts: TWIN_MODEL.counts, rows: list.map((r) => ({ key: r.key, pass: r.pass })) } };
}
