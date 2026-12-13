/**
 * @file "The release test": the logic of beat H4 (owner:
 * hemodynamics-sim-engineer; T-013 step 2, D-063; design
 * docs/lesson/V6-OWNER-TRY-1.md 3.1; bio review
 * docs/reviews/bio-2026-12-13-owner-try-1.md 2.1 "constants CONFIRMED" and
 * the answers BQ-B1..B3; FACTS F-246 (D-063 clause), F-250, F-215, F-072,
 * F-071, F-153, F-154, F-183, F-077). Pure arithmetic: no three.js, no
 * clock of its own, nothing allocated per frame; the scene drives it.
 *
 * A labelled model at age 15 in the wall close-up (never "your" artery).
 * The particles are ALWAYS in the blood (RELS.note.2): the hand only
 * releases a puff of 10 dots INTO THE BLOOD above one of two places - it
 * never pushes a dot into, onto or through the lining. What each puff does
 * is FIXED per place (bio 2.1, F-246: the counts are authored, the
 * direction sourced; only WHICH dots of the ten is drawn anew):
 *
 *   place 0 'beside'  beside the patch (long, lined-up lining cells):
 *                     2 cross, 1 of them leaves the wall again, 1 stays;
 *                     the other 8 are carried on by the flow
 *   place 1 'patch'   the patch (rounder cells, a branch site, F-052):
 *                     5 cross, 1 leaves again, 4 stay; 5 carried on
 *
 * A crossing goes THROUGH ONE lining cell at one of the art's crossing
 * spots (a cell's thin part; in at the top surface, out at the underside,
 * the cell whole: F-215) - never between cells, never through a gap. Each
 * crossing dot of a puff uses its own spot (one cell each). No dot ever
 * lies on the lining: the descent ends straight down over its spot and
 * runs on into the cell without a stop; a dot that is carried on never
 * comes nearer the surface than `hoverUm`. A dot that leaves again goes
 * back out through the SAME cell and is carried away. The ones that stay
 * rest just under the lining. Time while dots travel and cross: «Загвар»
 * (`timeMode` 'model'; no row gives a crossing time).
 *
 * Then THE DIAL (H6's gear, bio 2.1 / BQ-B3): one whole turn = 10 years,
 * 15 -> 25, forward only (a backward turn does nothing), the age follows
 * the hand at no more than `dial.followYearsPerSecond` (bio's cap is 5 a
 * second; the build caps at 0.75, the close-up's own hold rate, so that
 * its crossings stay visible - nothing rewards speed). The held dots sink
 * to the deep part of the inner layer and gather there (the close-up's
 * own schedule, LDL_TIMING / wall-ldl.js); the lining stays whole, the
 * width does not change, nothing is named «товруу», no white cell. The
 * close-up's OWN arrivals go on by themselves: drive it with
 * `wallLdl.update(o.age)` whenever o.ageChanged.
 *
 *   const rel = createLdlRelease({ places, lining, deep, units });  // the frame
 *   rel.guess(place)          the unscored pin (B1)            -> true
 *   rel.release(place)        the puff's let-go at a place     -> LDL_RESULT
 *   per frame: const o = rel.update(dt, wheelAngle, calm);
 *   rel.openDial()            the wheel comes (B5; both places played)
 *   rel.skip(); rel.reset(); rel.status()
 *
 * Frame: x along the vessel WITH the flow (+x), y up from the lining's top
 * surface (0; y < 0 inside the cell and the wall), z across (the cut face
 * at 0, behind it negative), in the scene's units: `units` scene units per
 * micrometre (default 1 = micrometres; the close-up passes its K). Every
 * authored distance below is in micrometres and is scaled by `units`.
 * Feedback: ONE tick of fixed strength at a let-go (`haptic`), the same for
 * every release; no cue per dot, no count, no ratio on screen (bio 2.1).
 */
import { CHANNEL_MEASURE, dialLapse } from './channel-measure.js';
import { DEFAULT_SEED, LDL_TIMING, MAX_STEP_SECONDS, SEED_MASK } from './params.js';
import { createRng, hash32 } from './hash.js';
import { smooth01 } from './flow.js';

/**
 * Every constant of the beat. "bio" = owner-try review 2.1 (copied);
 * "design" = a feel value that claims nothing.
 */
export const LDL_RELEASE = Object.freeze({
	/** The model's age at the release and at the dial's end: 15 -> 25, one
	 *  turn (bio 2.1; F-077, F-183). */
	ageFrom: 15,
	ageTo: 25,
	/** Dots in one puff (bio 2.1; each stands for very many, NOTE.note.14). */
	dots: 10,
	/** The two places, in the order of their index (bio 2.1; F-052). */
	places: Object.freeze(['beside', 'patch']),
	/** What a puff of 10 does at each place - FIXED on every repeat (bio
	 *  2.1, F-246 D-063 clause, F-250): cross = carried THROUGH a lining
	 *  cell into the wall; of those, leaves = go back out again, the rest
	 *  stay (held); the others are carried on by the flow. */
	fates: Object.freeze([Object.freeze({ cross: 2, leaves: 1, stays: 1 }), Object.freeze({ cross: 5, leaves: 1, stays: 4 })]),
	/** The play of one puff in seconds of «Загвар» (design; about 6 s,
	 *  V6 B2): the descent to the spot, the crossing, settling under the
	 *  lining; for a leaver a rest, the way back out and the carry away; a
	 *  dot carried on fades out of the piece. */
	play: Object.freeze({ driftS: 1.8, crossS: 1.2, settleS: 0.4, leaveRestS: 0.5, backS: 0.9, carryS: 1.2, passS: 3.6, fadeS: 0.5 }),
	/** Where things are, micrometres of the real tissue (design; the
	 *  close-up's own sizes where it has them, src/bio/wall-closeup.js):
	 *  the puff's centre above the place and upstream of its first spot;
	 *  its spread; the clearance over the surface of a dot that does not
	 *  cross (over the tallest nucleus, WALL_LDL.hoverUm + the nucleus rise);
	 *  the drawn lining (WALL_CLOSEUP.liningUm); rest under it
	 *  (WALL_LDL.restUm); how far a leaver / a passer goes downstream; the
	 *  sideways spread of the held ones while they sink (WALL_LDL
	 *  .sinkSpreadUm); the depth behind the cut face; the deep band at 25
	 *  (the close-up's layers(25): deepY0 -106 .. restY1 -133 um; the scene
	 *  passes its own `deep`). The puff starts 40 um upstream of a place's
	 *  first spot; with `bounds` (the piece's x0 .. x1) it is pulled in to
	 *  stay inside the piece (but at least 20 um upstream of that spot) and
	 *  a passer's / a leaver's path ends at the piece's downstream end. */
	frameUm: Object.freeze({ puffAboveUm: 14, puffUpstreamUm: 40, puffSpreadUm: Object.freeze([12, 4]), hoverUm: 6, liningUm: 4, restUm: 2, carryUm: 60, passUm: 260, sinkSpreadUm: 10, depthUm: Object.freeze([-6, -2]), deepUm: Object.freeze([-132, -106]) }),
	/** The held dots after their entry at 15, in years of the dial (the
	 *  close-up's schedule, typed once more because ldl-entry.js and
	 *  wall-ldl.js import three.js: LDL_ENTRY.sinkAfter - crossYears = 0.8
	 *  at rest, LDL_ENTRY.sinkYears = 3 sinking; then they gather into the
	 *  pale droplets from LDL_TIMING.clump = 5 years after entry over
	 *  LDL_TIMING.clumpTake = 2; F-153, F-216). The dev scene checks the two
	 *  typed values against ldl-entry.js. */
	held: Object.freeze({ restYears: 0.8, sinkYears: 3.0, gatherAfterYears: LDL_TIMING.clump, gatherYears: LDL_TIMING.clumpTake }),
	/** The dial: H6's gear (one turn = 10 years, the same slack) and the
	 *  follow rate. Bio's cap is 5 years a second (2.1); the build follows
	 *  at 0.75 = the close-up's own hold (WALL_LDL.holdYearsPerSecond,
	 *  «Секундэд 9 сар»: one crossing 1.6 s on screen) - design. */
	dial: Object.freeze({ turnYears: CHANNEL_MEASURE.dial.turnYears, followYearsPerSecond: 0.75, capYearsPerSecond: 5, slackRad: CHANNEL_MEASURE.dial.slackRad }),
	/** ONE tick of fixed strength at a let-go; none per dot (bio 2.1,
	 *  phase2 1.5). Strength: design. */
	haptic: Object.freeze({ tick: 0.3 }),
});

/** Where a dot is in its story (status, audits, the art). */
export const LDL_DOT = Object.freeze({ none: 0, drift: 1, cross: 2, settle: 3, rest: 4, back: 5, carried: 6, pass: 7, sink: 8, deep: 9 });
/** What a dot of a puff does (fixed counts per place, the draw picks which). */
export const LDL_FATE = Object.freeze({ pass: 0, leaves: 1, stays: 2 });
/** What a let-go did. */
export const LDL_RESULT = Object.freeze({
	/** Nothing: Calm, the dial has come, a puff still plays there, or not a
	 *  place (the scene keeps the puffer on the tray). */
	none: 0,
	/** A puff of 10 is in the blood above the place. */
	released: 1,
});
/** What happened in a frame (`out.events`, bits). */
export const LDL_EVENT = Object.freeze({
	/** The pin was set (B1). */
	guessed: 1,
	/** A puff went into the blood (the tick). */
	released: 2,
	/** The first dot of a puff enters a lining cell. */
	crossing: 4,
	/** A puff's play has ended (place in `out.lastPlace`). */
	played: 8,
	/** Both places have played at least once: RELS.fbr.1, RELS.fbr.2. */
	both: 16,
	/** The dial is open (the wheel came). */
	dialOpen: 32,
	/** The age starts to run / stands again. */
	runStart: 64,
	runStop: 128,
	/** 25 reached: RELS.fbr.3; H5 starts in the same close-up. */
	done: 256,
});

const C = LDL_RELEASE;
const PL = C.play;
const FU = C.frameUm;
const NP = C.places.length;
const ND = C.dots;
/** Seconds of a whole puff (the last leaver is gone). */
export const LDL_PLAY_SECONDS = PL.driftS + PL.crossS + PL.settleS + PL.leaveRestS + PL.backS + PL.carryS;

/** Fisher-Yates over `a` (event time) with the rng. */
function shuffle(a, n, rng) {
	for (let i = 0; i < n; i++) a[i] = i;
	for (let i = n - 1; i > 0; i--) {
		const j = Math.floor(rng() * (i + 1));
		const t = a[i];
		a[i] = a[j];
		a[j] = t;
	}
	return a;
}

/**
 * @param {{ seed?: number, units?: number, places?: Array<{ x: number,
 *   spots: Array<number | { x: number, z?: number }> }>, lining?: { bottom:
 *   number }, deep?: { y0: number, y1: number }, spotZ?: number, bounds?:
 *   { x0: number, x1: number } }} [options]
 *   units: scene units per micrometre (default 1). places: [beside, patch],
 *   each with its centre x and its crossing spots (the close-up's
 *   `zones.crossings` that lie at that place; one lining cell each; at
 *   least as many as the place's crossings). lining.bottom: the lining's
 *   underside (y < 0). deep: the band at 25 where the held dots gather
 *   (`closeUp.layers(25)`: deepY0 .. restY1). spotZ: z of a spot given as
 *   a number. bounds: the drawn piece along x (the close-up's
 *   `zones.window` x0 .. x1): no dot is ever drawn outside it.
 */
export function createLdlRelease(options = {}) {
	const E = LDL_EVENT;
	const R = LDL_RESULT;
	const P = LDL_DOT;
	const U = options.units > 0 ? options.units : 1;
	const seed = (options.seed === undefined ? DEFAULT_SEED : options.seed) & SEED_MASK;
	const spotZ = Number.isFinite(options.spotZ) ? options.spotZ : 0;
	const given = Array.isArray(options.places) ? options.places : null;
	const BX0 = options.bounds && Number.isFinite(options.bounds.x0) ? options.bounds.x0 : -Infinity;
	const BX1 = options.bounds && Number.isFinite(options.bounds.x1) ? options.bounds.x1 : Infinity;
	const places = [];
	for (let p = 0; p < NP; p++) {
		const g = given && given[p];
		const x = g && Number.isFinite(g.x) ? g.x : (p === 0 ? -200 : 0) * U;
		const raw = g && Array.isArray(g.spots) ? g.spots : [-80, -40, 0, 40, 80, 120].map((d) => x + d * U);
		const spots = raw.map((s) => (typeof s === 'number' ? { x: s, z: spotZ } : { x: s.x, z: Number.isFinite(s.z) ? s.z : spotZ })).sort((a, b) => a.x - b.x);
		if (spots.length < C.fates[p].cross) throw new Error(`ldl-release: place ${C.places[p]} needs ${C.fates[p].cross} crossing spots (one lining cell each), got ${spots.length}`);
		const puffX = Math.max(spots[0].x - FU.puffUpstreamUm * U, BX0 + FU.puffSpreadUm[0] * U);
		if (puffX > spots[0].x - 20 * U || spots[spots.length - 1].x > BX1) throw new Error(`ldl-release: place ${C.places[p]} lies too near the piece's end (the puff needs 32 um upstream of its first spot)`);
		places.push({ x, spots, puffX });
	}
	const TOP = 0;
	const BOTTOM = options.lining && options.lining.bottom < 0 ? options.lining.bottom : -FU.liningUm * U;
	const REST = BOTTOM - FU.restUm * U;
	const DEEP0 = options.deep && Number.isFinite(options.deep.y0) ? Math.min(options.deep.y0, options.deep.y1) : FU.deepUm[0] * U;
	const DEEP1 = options.deep && Number.isFinite(options.deep.y1) ? Math.max(options.deep.y0, options.deep.y1) : FU.deepUm[1] * U;
	if (!(DEEP1 < REST)) throw new Error('ldl-release: the deep band must lie below the rest place under the lining');
	const HOVER = FU.hoverUm * U;
	const PUFF_Y = FU.puffAboveUm * U;
	const YEARS_PER_RAD = C.dial.turnYears / (2 * Math.PI);
	const FOLLOW = Math.min(C.dial.followYearsPerSecond, C.dial.capYearsPerSecond);
	const N = NP * ND;

	// Per dot (slot = place x 10 + dot): its fate, spot, start and its own draws.
	const fate = new Uint8Array(N);
	const spotOf = new Int8Array(N);
	const sx = new Float32Array(N);
	const sy = new Float32Array(N);
	const sz = new Float32Array(N);
	const spread = new Float32Array(N);
	const deepY = new Float32Array(N);
	const order = new Int32Array(Math.max(ND, 16));
	const sOrder = new Int32Array(16);
	const s = { t: 0, age: C.ageFrom, wanted: C.ageFrom, anchor: NaN, last: NaN, backing: false, running: false, runS: 0, dial: false, done: false, pending: 0, hap: 0, changed: false, guess: -1, both: false };
	const playT = new Float64Array(NP);
	const live = new Uint8Array(NP);
	const played = new Uint8Array(NP);
	const count = new Int32Array(NP);
	const crossNoted = new Uint8Array(NP);

	const out = {
		/** The dots: 2 places x 10 slots; where each is (scene units), how
		 *  much of it is drawn (0 hidden .. 1), its LDL_DOT phase, its fate,
		 *  its place, its spot (index into geometry.places[p].spots; -1 none)
		 *  and how far it has gathered into the droplets (0..1). */
		dots: { count: N, x: new Float32Array(N), y: new Float32Array(N), z: new Float32Array(N), level: new Float32Array(N), phase: new Uint8Array(N), fate, place: new Uint8Array(N), spot: spotOf, gather: new Float32Array(N) },
		/** A puff plays at the place (0/1 each); each place has played once. */
		playing: new Uint8Array(NP),
		played,
		/** Both places have played at least once. */
		both: false,
		/** The last place whose puff started or ended (events). */
		lastPlace: -1,
		/** The unscored pin: -1 none, else the place. */
		guess: -1,
		/** The dial: open, the model's age 15..25, its change this frame, it
		 *  runs, the age the hand asked for, 25 reached. */
		dialOpen: false,
		age: C.ageFrom,
		ageChanged: false,
		running: false,
		wantedAge: C.ageFrom,
		done: false,
		/** Strip: 'model' («Загвар») while a puff plays; 'ageLapse'
		 *  («Хурдасгасан» with the lapse) while the age runs; 'still'
		 *  («Зогссон») otherwise. lapse: «Секундэд {Y} жил» / «{MO} сар» from
		 *  the run so far (computed, dialLapse of H6). */
		timeMode: 'still',
		lapse: { years: 0, seconds: 0, perSecond: 0, unit: 'months', value: 0 },
		/** The fixed tick on the frame after a let-go, else 0. */
		haptic: 0,
		events: 0,
		calm: false,
		/** Plain facts for the lesson log - never shown, never a score. */
		facts: { releases: count, guess: -1, wheelS: 0, backTurns: 0, seconds: 0, skipped: false },
	};
	const F = out.facts;
	const D = out.dots;

	/** A new draw of WHICH dots of the puff at place p do what. */
	function draw(p) {
		const rng = createRng(hash32((seed ^ Math.imul(p + 1, 0x9e3779b9) ^ Math.imul(count[p] + 1, 0x85ebca6b)) >>> 0));
		const f = C.fates[p];
		const pl = places[p];
		shuffle(order, ND, rng);
		shuffle(sOrder, pl.spots.length, rng);
		for (let k = 0; k < ND; k++) {
			const i = p * ND + order[k];
			fate[i] = k < f.leaves ? LDL_FATE.leaves : k < f.cross ? LDL_FATE.stays : LDL_FATE.pass;
			spotOf[i] = k < f.cross ? sOrder[k] : -1;
			sx[i] = pl.puffX + (2 * rng() - 1) * FU.puffSpreadUm[0] * U;
			sy[i] = PUFF_Y + (2 * rng() - 1) * FU.puffSpreadUm[1] * U;
			sz[i] = (FU.depthUm[0] + rng() * (FU.depthUm[1] - FU.depthUm[0])) * U;
			spread[i] = (2 * rng() - 1) * 0.5 * FU.sinkSpreadUm * U;
			deepY[i] = DEEP0 + rng() * (DEEP1 - DEEP0);
			D.place[i] = p;
		}
	}

	/** Position of dot i at play time t of its puff (no dial). */
	function placeDot(i, t) {
		const p = D.place[i];
		const fz = fate[i];
		if (fz === LDL_FATE.pass) {
			// Carried on by the flow: downstream, never nearer the surface than
			// the hover clearance, fading out of the piece.
			const u = t / PL.passS;
			if (u >= 1) return hide(i);
			D.x[i] = sx[i] + Math.min(FU.passUm * U, BX1 - sx[i]) * u;
			D.y[i] = Math.max(HOVER, sy[i]);
			D.z[i] = sz[i];
			D.level[i] = u < 1 - PL.fadeS / PL.passS ? 1 : (1 - u) / (PL.fadeS / PL.passS);
			D.phase[i] = P.pass;
			return;
		}
		const sp = places[p].spots[spotOf[i]];
		D.level[i] = 1;
		let k = t;
		if (k < PL.driftS) {
			// To straight above the spot at the hover height, then straight
			// down onto it: the touch is the start of the crossing, never a rest.
			const u = k / PL.driftS;
			const a = 0.8;
			if (u < a) {
				const v = smooth01(u / a);
				D.x[i] = sx[i] + (sp.x - sx[i]) * v;
				D.y[i] = Math.max(HOVER, sy[i]) + (HOVER - Math.max(HOVER, sy[i])) * v;
				D.z[i] = sz[i] + (sp.z - sz[i]) * v;
			} else {
				D.x[i] = sp.x;
				D.z[i] = sp.z;
				D.y[i] = HOVER * (1 - (u - a) / (1 - a));
			}
			D.phase[i] = P.drift;
			return;
		}
		k -= PL.driftS;
		D.x[i] = sp.x;
		D.z[i] = sp.z;
		if (k < PL.crossS) {
			// THROUGH the cell: top -> underside at the spot, the cell whole.
			D.y[i] = TOP + (BOTTOM - TOP) * (k / PL.crossS);
			D.phase[i] = P.cross;
			return;
		}
		k -= PL.crossS;
		if (k < PL.settleS) {
			D.y[i] = BOTTOM + (REST - BOTTOM) * (k / PL.settleS);
			D.phase[i] = P.settle;
			return;
		}
		k -= PL.settleS;
		if (fz === LDL_FATE.stays) {
			D.y[i] = REST;
			D.phase[i] = P.rest;
			return;
		}
		// Leaves the wall again: a short rest, back out through the SAME cell,
		// then carried away with the flow.
		if (k < PL.leaveRestS) {
			D.y[i] = REST;
			D.phase[i] = P.rest;
			return;
		}
		k -= PL.leaveRestS;
		if (k < PL.backS) {
			const u = k / PL.backS;
			const h = REST + (TOP - REST) * u;
			// Under the lining back to the spot, then through the cell upward.
			D.y[i] = h;
			D.phase[i] = P.back;
			return;
		}
		k -= PL.backS;
		if (k < PL.carryS) {
			// Up off the cell first, then away with the flow (never skimming
			// the surface).
			const u = k / PL.carryS;
			D.x[i] = sp.x + Math.min(FU.carryUm * U, BX1 - sp.x) * (u > 0.1 ? (u - 0.1) / 0.9 : 0);
			D.y[i] = TOP + (PUFF_Y - TOP) * smooth01(u / 0.4) + 1e-6 * U;
			D.level[i] = u < 1 - PL.fadeS / PL.carryS ? 1 : (1 - u) / (PL.fadeS / PL.carryS);
			D.phase[i] = P.carried;
			return;
		}
		hide(i);
	}

	function hide(i) {
		D.level[i] = 0;
		D.phase[i] = P.none;
		D.gather[i] = 0;
	}

	/** A held dot at the dial's age (entry at 15). */
	function heldAt(i, age) {
		const sp = places[D.place[i]].spots[spotOf[i]];
		const H = C.held;
		const y = age - C.ageFrom;
		D.level[i] = 1;
		D.z[i] = sp.z;
		if (y <= H.restYears) {
			D.x[i] = sp.x;
			D.y[i] = REST;
			D.phase[i] = P.rest;
			D.gather[i] = 0;
			return;
		}
		const u = Math.min(1, (y - H.restYears) / H.sinkYears);
		const v = smooth01(u);
		D.x[i] = sp.x + spread[i] * v;
		D.y[i] = REST + (deepY[i] - REST) * v;
		D.phase[i] = u < 1 ? P.sink : P.deep;
		D.gather[i] = smooth01((y - H.gatherAfterYears) / H.gatherYears);
	}

	function writePlace(p) {
		for (let k = 0; k < ND; k++) {
			const i = p * ND + k;
			if (!played[p] && !live[p]) hide(i);
			else if (live[p]) placeDot(i, playT[p]);
			else if (fate[i] === LDL_FATE.stays) heldAt(i, s.age);
			else hide(i);
		}
	}

	function write() {
		for (let p = 0; p < NP; p++) {
			out.playing[p] = live[p];
			writePlace(p);
		}
		out.both = s.both;
		out.guess = s.guess;
		out.dialOpen = s.dial;
		out.age = s.age;
		out.running = s.running;
		out.wantedAge = s.wanted;
		out.done = s.done;
		out.timeMode = live[0] || live[1] ? 'model' : s.running ? 'ageLapse' : 'still';
		F.guess = s.guess;
		F.seconds = s.t;
	}

	/** The unscored pin at a place (B1): no answer cue, may be moved. */
	function guess(p) {
		if (out.calm || !(p === 0 || p === 1) || s.dial) return false;
		s.guess = p;
		s.pending |= E.guessed;
		write();
		return true;
	}

	/** The puff's let-go at place p (0 beside, 1 patch). Event time. */
	function release(p) {
		if (out.calm || s.dial || !(p === 0 || p === 1) || live[p]) return R.none;
		draw(p);
		count[p]++;
		live[p] = 1;
		playT[p] = 0;
		crossNoted[p] = 0;
		out.lastPlace = p;
		s.pending |= E.released;
		s.hap = C.haptic.tick;
		write();
		return R.released;
	}

	/** The wheel comes (B5): only once both places have played. */
	function openDial() {
		if (out.calm || s.dial || !s.both || live[0] || live[1]) return false;
		s.dial = true;
		s.pending |= E.dialOpen;
		write();
		return true;
	}

	/**
	 * Per frame. `angle`: the wheel's accumulated angle in radians as the
	 * hand turns it (forward = rising; NaN while no hand is on it); `dt` in
	 * seconds (clamped after a hitch); `calm` true = nothing runs, no turn is
	 * saved up. Returns `out` (the same object every frame).
	 */
	function update(dt, angle, calm) {
		out.events = 0;
		out.haptic = 0;
		out.ageChanged = false;
		out.calm = !!calm;
		if (calm || !(dt > 0)) {
			// A turn made in Calm is not a turn: the grip moves with the wheel.
			if (Number.isFinite(angle) && Number.isFinite(s.last)) s.anchor += angle - s.last;
			else s.anchor = NaN;
			s.last = angle;
			return out;
		}
		const h = dt > MAX_STEP_SECONDS ? MAX_STEP_SECONDS : dt;
		let ev = s.pending;
		s.pending = 0;
		out.haptic = s.hap;
		s.hap = 0;
		if (s.changed) {
			s.changed = false;
			out.ageChanged = true;
		}
		s.t += h;
		for (let p = 0; p < NP; p++) {
			if (!live[p]) continue;
			playT[p] += h;
			if (!crossNoted[p] && playT[p] >= PL.driftS) {
				crossNoted[p] = 1;
				ev |= E.crossing;
			}
			if (playT[p] >= LDL_PLAY_SECONDS) {
				live[p] = 0;
				played[p] = 1;
				out.lastPlace = p;
				ev |= E.played;
				if (!s.both && played[0] && played[1]) {
					s.both = true;
					ev |= E.both;
				}
			}
		}
		// The dial's ratchet (H6's): forward counts, backward does nothing.
		s.last = angle;
		if (!s.dial || !Number.isFinite(angle)) s.anchor = s.dial && Number.isFinite(angle) ? angle : NaN;
		else if (!Number.isFinite(s.anchor)) s.anchor = angle;
		else {
			const d = angle - s.anchor;
			if (d > 0) {
				s.anchor = angle;
				s.backing = false;
				if (!s.done && s.wanted < C.ageTo) s.wanted = Math.min(C.ageTo, s.wanted + d * YEARS_PER_RAD);
			} else if (d < -C.dial.slackRad) {
				s.anchor = angle + C.dial.slackRad;
				if (!s.backing) F.backTurns++;
				s.backing = true;
			}
		}
		const was = s.running;
		const gap = s.wanted - s.age;
		if (gap > 0) {
			const step = FOLLOW * h;
			s.age = gap > step ? s.age + step : s.wanted;
			s.running = true;
			s.runS += h;
			F.wheelS += h;
			out.ageChanged = true;
			dialLapse(s.age - C.ageFrom, s.runS, out.lapse);
			if (s.age >= C.ageTo - 1e-9) {
				s.age = s.wanted = C.ageTo;
				s.running = false;
				s.done = true;
				ev |= E.done;
			}
		} else s.running = false;
		if (s.running && !was) ev |= E.runStart;
		if (!s.running && was && !(ev & E.done)) ev |= E.runStop;
		out.events = ev;
		write();
		return out;
	}

	function reset() {
		s.t = s.runS = s.pending = s.hap = 0;
		s.age = s.wanted = C.ageFrom;
		s.anchor = s.last = NaN;
		s.backing = s.running = s.dial = s.done = s.changed = s.both = false;
		s.guess = -1;
		playT.fill(0);
		live.fill(0);
		played.fill(0);
		count.fill(0);
		crossNoted.fill(0);
		fate.fill(0);
		spotOf.fill(-1);
		D.x.fill(0);
		D.y.fill(0);
		D.z.fill(0);
		D.place.fill(0);
		for (let p = 0; p < NP; p++) for (let k = 0; k < ND; k++) D.place[p * ND + k] = p;
		dialLapse(0, 0, out.lapse);
		out.lastPlace = -1;
		out.events = 0;
		out.haptic = 0;
		out.calm = false;
		out.ageChanged = false;
		F.wheelS = F.backTurns = 0;
		F.skipped = false;
		write();
	}

	reset();
	return {
		out,
		/** For the art and the scene: the places (centre x, the spots, the
		 *  puff's start), the lining's underside, the rest place, the deep band,
		 *  the hover clearance, one puff's seconds (scene units). */
		geometry: Object.freeze({
			places: Object.freeze(places.map((pl) => Object.freeze({ x: pl.x, puffX: pl.puffX, puffY: PUFF_Y, spots: Object.freeze(pl.spots.map((sp) => Object.freeze({ ...sp }))) }))),
			top: TOP,
			bottom: BOTTOM,
			rest: REST,
			deep: Object.freeze([DEEP0, DEEP1]),
			hover: HOVER,
			playSeconds: LDL_PLAY_SECONDS,
			units: U,
		}),
		update,
		guess,
		release,
		openDial,
		reset,
		/** "Skip step" (V6 B: `release.skip()` under one cover): both places'
		 *  end states (a place never released gets its first draw), the dial
		 *  at 25 and done; `ageChanged` is set: push it to the close-up. */
		skip() {
			for (let p = 0; p < NP; p++) {
				if (!played[p] && !live[p]) {
					draw(p);
					count[p]++;
				}
				live[p] = 0;
				played[p] = 1;
			}
			s.both = s.dial = s.done = true;
			s.age = s.wanted = C.ageTo;
			s.running = false;
			s.pending = s.hap = 0;
			s.changed = true;
			F.skipped = true;
			out.events = 0;
			out.haptic = 0;
			out.ageChanged = true;
			write();
		},
		/** A copy of the outputs (audits, dev read-outs; allocates). */
		status() {
			const d = {};
			for (const k of Object.keys(D)) d[k] = typeof D[k] === 'number' ? D[k] : D[k].slice();
			return Object.assign({}, out, { dots: d, playing: out.playing.slice(), played: played.slice(), lapse: Object.assign({}, out.lapse), facts: Object.assign({}, F, { releases: count.slice() }) });
		},
	};
}

/**
 * Self-test of the release test (event time, allocates; no GPU, no
 * three.js: runs in the browser in `?dev=t013-sim` and under node).
 * @returns {{ pass: boolean, rows: Record<string, { key: string, pass:
 *   boolean, value: object, line: string }>, numbers: object }}
 */
export function auditLdlRelease() {
	const E = LDL_EVENT;
	const P = LDL_DOT;
	const rows = {};
	const add = (key, pass, value, line) => (rows[key] = { key, pass: !!pass, value, line });
	const hz = 90;
	const r3 = (v) => Math.round(v * 1000) / 1000;
	const step = (rel, n, angle = NaN, calm = false, each = null) => {
		for (let i = 0; i < n; i++) {
			const o = rel.update(1 / hz, typeof angle === 'function' ? angle(i) : angle, calm);
			if (each) each(o, i);
		}
		return rel.out;
	};
	const playFrames = Math.ceil((LDL_PLAY_SECONDS + 0.2) * hz);

	/* ---- the fixed fates: 2 / 1 / 1 beside, 5 / 1 / 4 at the patch, every repeat ---- */
	{
		const bad = { counts: 0, held: 0, which: 0, spots: 0, repeatHeld: 0 };
		const seen = [new Set(), new Set()];
		for (let seed = 1; seed <= 12; seed++) {
			const rel = createLdlRelease({ seed });
			for (let rep = 0; rep < 8; rep++)
				for (let p = 0; p < 2; p++) {
					if (rel.release(p) !== LDL_RESULT.released) bad.counts++;
					const o = rel.out;
					const f = LDL_RELEASE.fates[p];
					let cross = 0;
					let leaves = 0;
					let stays = 0;
					const used = new Set();
					const key = [];
					for (let k = 0; k < 10; k++) {
						const i = p * 10 + k;
						if (o.dots.fate[i] !== LDL_FATE.pass) {
							cross++;
							used.add(o.dots.spot[i]);
							key.push(k);
						}
						if (o.dots.fate[i] === LDL_FATE.leaves) leaves++;
						if (o.dots.fate[i] === LDL_FATE.stays) stays++;
						if ((o.dots.fate[i] === LDL_FATE.pass) !== (o.dots.spot[i] < 0)) bad.spots++;
					}
					seen[p].add(key.join());
					if (cross !== f.cross || leaves !== f.leaves || stays !== f.stays) bad.counts++;
					// One lining cell per crossing dot.
					if (used.size !== cross) bad.spots++;
					step(rel, playFrames);
					let held = 0;
					for (let k = 0; k < 10; k++) if (o.dots.level[p * 10 + k] > 0) held++;
					// After the play only the ones that stay are drawn, at rest.
					if (held !== f.stays) bad.held++;
					for (let k = 0; k < 10; k++) {
						const i = p * 10 + k;
						if (o.dots.level[i] > 0 && (o.dots.phase[i] !== P.rest || o.dots.fate[i] !== LDL_FATE.stays)) bad.held++;
					}
				}
			// More releases changed nothing: one place's held = one puff's.
			let a = 0;
			let b = 0;
			for (let k = 0; k < 10; k++) {
				if (rel.out.dots.level[k] > 0) a++;
				if (rel.out.dots.level[10 + k] > 0) b++;
			}
			if (a !== 1 || b !== 4) bad.repeatHeld++;
		}
		// Only WHICH dots is drawn anew: over the repeats more than one choice.
		if (seen[0].size < 5 || seen[1].size < 5) bad.which++;
		// Puff height: the highest start (centre + spread) stays inside the close-up's blood strip (20 um).
		const topUm = LDL_RELEASE.frameUm.puffAboveUm + LDL_RELEASE.frameUm.puffSpreadUm[1];
		add('release-puff-height', LDL_RELEASE.frameUm.puffAboveUm === 14 && topUm <= 18, { puffAboveUm: LDL_RELEASE.frameUm.puffAboveUm, topUm }, 'H4 puff dots start 14 um (+-4) above the lining, never above the close-up\'s 20 um blood strip');
		add('release-fates', Object.values(bad).every((v) => v === 0), { bad, choicesSeen: [seen[0].size, seen[1].size], fates: LDL_RELEASE.fates }, 'H4 release test: over 12 seeds x 8 repeats at each place, a puff of 10 beside the patch ALWAYS gives 2 crossing (1 of them leaving the wall again, 1 staying) and at the patch ALWAYS 5 crossing (1 leaving, 4 staying) - only which dots of the ten is drawn anew; each crossing dot uses its own crossing spot (one lining cell each); after the play only the staying dots are drawn, at rest under the lining; a repeat replaces the place\'s puff, so more releases change nothing (1 and 4 held) (bio 2.1; F-246 D-063 clause, F-250: counts authored, direction sourced)');
	}

	/* ---- through one cell, never between cells, never resting on the lining ---- */
	{
		const bad = { between: 0, surface: 0, passTouch: 0, notThrough: 0, backSame: 0, order: 0, hand: 0, haptic: 0, timeMode: 0 };
		let frames = 0;
		let crossFrames = 0;
		for (let seed = 1; seed <= 6; seed++) {
			const rel = createLdlRelease({ seed });
			const g = rel.geometry;
			const eps = 1e-4;
			const surfaceRun = new Float64Array(20);
			const lastPhase = new Uint8Array(20);
			const cellX = new Float64Array(20).fill(NaN);
			for (const p of [1, 0]) {
				if (rel.release(p) !== LDL_RESULT.released) bad.order++;
				if (rel.release(p) !== LDL_RESULT.none) bad.order++;
				let ticks = 0;
				step(rel, playFrames, NaN, false, (o) => {
					frames++;
					if (o.haptic) ticks++;
					if (!!(o.playing[0] || o.playing[1]) !== (o.timeMode === 'model')) bad.timeMode++;
					for (let i = 0; i < 20; i++) {
						if (!(o.dots.level[i] > 0)) {
							surfaceRun[i] = 0;
							continue;
						}
						const y = o.dots.y[i];
						const ph = o.dots.phase[i];
						const pl = g.places[o.dots.place[i]];
						// Inside or under the lining: only at the dot's own spot (one
						// cell's thin part), the cell whole.
						if (y < g.top - eps) {
							crossFrames++;
							const sp = pl.spots[o.dots.spot[i]];
							if (o.dots.spot[i] < 0 || !sp || Math.abs(o.dots.x[i] - sp.x) > eps || Math.abs(o.dots.z[i] - sp.z) > eps) bad.between++;
							if (y > g.bottom && !(ph === P.cross || ph === P.back)) bad.notThrough++;
							if (ph === P.back) {
								if (Number.isFinite(cellX[i]) && Math.abs(cellX[i] - o.dots.x[i]) > eps) bad.backSame++;
							} else cellX[i] = o.dots.x[i];
						}
						// Never at rest on the surface: within 0.3 um of it for at most
						// a few frames on the way through.
						if (Math.abs(y - g.top) < 0.3 * g.units) surfaceRun[i] += 1 / hz;
						else surfaceRun[i] = 0;
						if (surfaceRun[i] > 0.15) bad.surface++;
						if (ph === P.pass && y < g.hover - eps) bad.passTouch++;
						lastPhase[i] = ph;
					}
				});
				if (ticks !== 1) bad.haptic++;
			}
			// The hand only says WHICH place: the same seed and order give the
			// same dots whatever the pin says (and whenever the guess was set).
			const a = createLdlRelease({ seed });
			const b = createLdlRelease({ seed });
			b.guess(1);
			a.release(0);
			b.release(0);
			step(a, 50);
			step(b, 50);
			b.guess(0);
			if (JSON.stringify(Array.from(a.out.dots.x)) !== JSON.stringify(Array.from(b.out.dots.x)) || JSON.stringify(Array.from(a.out.dots.y)) !== JSON.stringify(Array.from(b.out.dots.y))) bad.hand++;
		}
		add('release-paths', Object.values(bad).every((v) => v === 0) && crossFrames > 0, { bad, frames, crossFrames, playSeconds: r3(LDL_PLAY_SECONDS) }, 'H4 paths: every dot inside or under the lining is at its OWN crossing spot (a lining cell\'s thin part, x and z exactly the spot\'s), and inside the lining only while crossing down or back up - never between cells, never through a gap; a leaver goes back out through the same cell; no dot stays within 0.3 um of the surface longer than 0.15 s (no dot lies on the lining); a dot carried on never comes nearer the surface than the hover clearance; one tick per let-go and no other; «Загвар» exactly while a puff plays; the hand only chooses the place - the pin changes no dot (F-215, F-071, F-246; bio 2.1 "never")');
	}

	/* ---- the dial 15 -> 25: one turn, forward only, the held dots gather ---- */
	{
		const bad = { early: 0, back: 0, rate: 0, turn: 0, lapse: 0, gather: 0, calm: 0, release: 0, mode: 0, events: 0 };
		const rel = createLdlRelease({ seed: 3 });
		// The wheel does nothing before both places have played.
		if (rel.openDial()) bad.early++;
		step(rel, 90, (i) => i * 0.1);
		if (rel.out.age !== 15) bad.early++;
		rel.release(0);
		rel.release(1);
		let both = 0;
		step(rel, playFrames, NaN, false, (o) => {
			if (o.events & E.both) both++;
		});
		if (both !== 1 || !rel.out.both) bad.events++;
		if (!rel.openDial() || rel.release(0) !== LDL_RESULT.none) bad.release++;
		// A backward turn: nothing.
		step(rel, 90, (i) => -i * 0.05);
		if (rel.out.age !== 15 || rel.out.facts.backTurns < 1) bad.back++;
		// A fast whole turn in a third of a second: the age follows at 0.75 a second.
		let ang = -90 * 0.05;
		let maxRate = 0;
		let lastAge = 15;
		let doneAt = -1;
		let t = 0;
		step(
			rel,
			hz * 20,
			(i) => (i < 33 ? (ang += (2 * Math.PI) / 30) : ang),
			false,
			(o) => {
				t += 1 / hz;
				const r = (o.age - lastAge) * hz;
				if (r > maxRate) maxRate = r;
				if (o.age < lastAge - 1e-9) bad.back++;
				if (o.running !== (o.timeMode === 'ageLapse')) bad.mode++;
				lastAge = o.age;
				if (o.events & E.done) doneAt = t;
			},
		);
		if (maxRate > LDL_RELEASE.dial.followYearsPerSecond + 1e-6 || maxRate > LDL_RELEASE.dial.capYearsPerSecond) bad.rate++;
		if (rel.out.age !== 25 || !rel.out.done || Math.abs(doneAt - 10 / 0.75) > 0.05) bad.turn++;
		if (rel.out.lapse.unit !== 'months' || rel.out.lapse.value !== 9) bad.lapse++;
		// At 25: the held dots in the deep band, 1 beside, 4 at the patch.
		const g = rel.geometry;
		let deep = [0, 0];
		for (let i = 0; i < 20; i++) {
			if (!(rel.out.dots.level[i] > 0)) continue;
			if (rel.out.dots.phase[i] !== P.deep || rel.out.dots.y[i] > g.deep[1] + 1e-6 || rel.out.dots.y[i] < g.deep[0] - 1e-6 || rel.out.dots.gather[i] !== 1) bad.gather++;
			deep[rel.out.dots.place[i]]++;
		}
		if (deep.join() !== '1,4') bad.gather++;
		// More turning: nothing.
		step(rel, 90, (i) => ang + i * 0.1);
		if (rel.out.age !== 25) bad.turn++;
		// Calm stands mid-run.
		const c = createLdlRelease({ seed: 3 });
		c.skip();
		const c2 = createLdlRelease({ seed: 3 });
		c2.release(0);
		c2.release(1);
		step(c2, playFrames);
		c2.openDial();
		let a2 = 0;
		step(c2, 60, (i) => (a2 = i * 0.05));
		const was = c2.status();
		step(c2, 200, (i) => a2 + i * 0.05, true);
		const now = c2.status();
		was.calm = now.calm = false;
		was.events = now.events = 0;
		was.ageChanged = now.ageChanged = false;
		if (JSON.stringify(was) !== JSON.stringify(now)) bad.calm++;
		deep = [0, 0];
		for (let i = 0; i < 20; i++) if (c.out.dots.level[i] > 0) deep[c.out.dots.place[i]]++;
		add('release-dial', Object.values(bad).every((v) => v === 0) && deep.join() === '1,4' && c.out.done && c.out.ageChanged && c.out.facts.skipped, { bad, maxYearsPerSecond: r3(maxRate), doneAfterS: r3(doneAt), lapse: { ...rel.out.lapse }, skipHeld: deep }, 'H4 dial: shut until both places have played (then the puffer leaves: no more releases); a backward turn does nothing; one whole turn = 10 years, 15 -> 25, the age following at no more than 0.75 a second (the close-up\'s own hold rate, under bio\'s cap of 5) - a third-of-a-second turn takes 13.3 s, «Секундэд 9 сар» computed by H6\'s dialLapse; «Хурдасгасан» exactly while the age runs; at 25 the held dots lie in the deep band and have gathered, 1 beside the patch and 4 at it; turning on does nothing; Calm keeps everything standing and saves no turn; skip() gives 25 with the same 1 / 4 (bio 2.1, F-153, F-216, F-183)');
	}

	/* ---- determinism, reset, no score words ---- */
	{
		const bad = { twin: 0, reset: 0, words: 0, range: 0 };
		const run = (seed) => {
			const rel = createLdlRelease({ seed });
			const sum = [];
			let ang = 0;
			for (let i = 0; i < 40 * hz; i++) {
				if (i === 5) rel.guess(1);
				if (i === 20) rel.release(1);
				if (i === 400) rel.release(0);
				if (i === 1300) rel.openDial();
				if (i > 1300 && i < 1400) ang += 0.1;
				const o = rel.update(1 / hz, ang, false);
				for (let k = 0; k < 20; k++) if (!Number.isFinite(o.dots.x[k]) || !Number.isFinite(o.dots.y[k]) || o.dots.level[k] < 0 || o.dots.level[k] > 1) bad.range++;
				if (i % 45 === 0) sum.push(r3(o.age), o.timeMode, ...Array.from(o.dots.y).map(r3));
			}
			return { key: sum.join(), end: rel };
		};
		const a = run(9);
		const b = run(9);
		if (a.key !== b.key) bad.twin++;
		a.end.reset();
		if (JSON.stringify(a.end.status()) !== JSON.stringify(createLdlRelease({ seed: 9 }).status())) bad.reset++;
		const rel = createLdlRelease();
		const words = [...Object.keys(rel.out), ...Object.keys(rel.out.facts), ...Object.keys(E), ...Object.keys(LDL_DOT), ...Object.keys(LDL_FATE), ...Object.keys(LDL_RESULT), ...Object.keys(LDL_RELEASE)].flatMap((w) => w.split(/(?=[A-Z])/).map((p) => p.toLowerCase()));
		const hit = words.filter((w) => /^(score|points?|reward|bonus|stars?|win|won|lose|lost|fail|failed|miss|missed|wrong|right|good|bad|best|worst|ratio|percent|cholesterol|poison)$/.test(w));
		if (hit.length) bad.words++;
		// A piece that ends 25 um upstream of the first spot (the close-up's
		// cut crossing case): every drawn dot stays inside x0 .. x1.
		bad.piece = 0;
		{
			const x0 = -225;
			const x1 = 200;
			const pr = createLdlRelease({ seed: 3, places: [{ x: -165, spots: [-188, -143] }, { x: 0, spots: [-89, -35, 10, 55, 100] }], bounds: { x0, x1 } });
			pr.release(0);
			pr.release(1);
			for (let i = 0; i < 7 * hz; i++) {
				const o = pr.update(1 / hz, NaN, false);
				for (let k = 0; k < 20; k++) if (o.dots.level[k] > 0 && (o.dots.x[k] < x0 - 1e-9 || o.dots.x[k] > x1 + 1e-9)) bad.piece++;
			}
		}
		add('release-bounds', Object.values(bad).every((v) => v === 0), { bad, judging: hit }, 'H4 bounds: the same seed and acts give the same beat frame for frame; every output finite and in range; with bounds no dot is drawn outside the piece; reset() is a fresh beat; no key or event is a word of a score, a ratio or "bad cholesterol" (bio 2.1 "never")');
	}

	const list = Object.values(rows);
	return { pass: list.every((r) => r.pass), rows, numbers: { table: LDL_RELEASE, playSeconds: LDL_PLAY_SECONDS, rows: list.map((r) => ({ key: r.key, pass: r.pass })) } };
}
