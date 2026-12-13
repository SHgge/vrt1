/**
 * @file "Be the white cell", played in rounds: the logic of beat H5 and of
 * round 2 in H9 (owner: hemodynamics-sim-engineer; T-012 wave 1; D-060 (1),
 * D-057 (1); candidate mechanic M-11; bio review 2026-12-12 hands-phase2
 * Part 1, tables 1.2-1.5: "copy these"; FACTS F-238 (1)-(7), F-073 ruling
 * M-1, F-074, F-076, F-084, F-158, F-062, F-063, F-072, F-215, F-243). Pure
 * arithmetic: no three.js, no clock of its own, nothing allocated per frame;
 * the scene drives it from the student's hand.
 *
 * A labelled model (F-238: seen in cell cultures and in mice). The hand
 * stands for what the cell does by itself (it crawls, squeezes through,
 * swallows). ONE white cell at the wall block of the tray, seen from the side:
 *
 *   ROLLING     the cell comes from the blood and rolls on the lining at the
 *               patch by itself (15 um/s, F-063) to a seam, and stops.
 *   ON_LINING   stopped at the seam: now it can be taken. Taken, it flattens
 *               a little and follows the glove ALONG THE PATCH'S SURFACE
 *               only. A squeeze slides it onto the nearest seam.
 *   ENTERING    at the seam the squeeze raises the passage 0 -> 1 (3 s in
 *               all); letting go pauses it, it never runs back. The two
 *               lining cells part for it and are closed behind it: never
 *               through a cell, never a tear (F-158, F-238 (1), F-070).
 *   IN_WALL     it crawls after the hand, more slowly with every load.
 *               Clumps of changed cholesterol ("droplets", drawn enlarged)
 *               come through the lining cells and gather below, at the
 *               round's SUPPLY. A squeeze while the cell touches a droplet
 *               swallows it (the swallow finishes by itself); a cell needs no
 *               hand to swallow: after 3 s without one the nearest droplet
 *               drifts to it. Every 15 s the cell hands one load on.
 *   FILLED      load 5: the cell "moves less and stays" (F-238 (3)): for 3 s
 *               it barely follows, then it rests where it is and leaves the
 *               glove. It calls three white cells, which come FROM THE BLOOD,
 *               roll at the patch, pass between two lining cells and settle
 *               DOWNWARD (F-073 M-1, F-074, F-076). The calm end state of
 *               round 1: nothing here is a "game over".
 *   KEEPING_UP  (round 2) the whole supply has come, no droplet is left and
 *               the load is 2 or less: the exit is offered.
 *   LEAVING     back out between two lining cells, by the same squeeze.
 *   LEFT        on the lining again.
 *
 * THE RULE THAT MAKES THE GAME TRUE (F-238 (5); bio 1.1 (1), binding): the
 * cell is the SAME in both rounds - the same capacity, the same swallowing,
 * the same hand-on. Only the SUPPLY differs, and it is set before the round:
 *   typical  without limit, and the slowest possible player - the assist
 *            alone, one swallow in 3 + 3 s at most - still takes up faster
 *            than the cell hands on (one in 15 s): the load reaches 5 for
 *            every hand. A quick hand only gets there sooner.
 *   low      the whole supply is 3 droplets, under the capacity of 5: the
 *            load can never reach 5, whatever the hand does.
 * Both are inequalities of the table (row 'table' of the self-test); a supply
 * whose ending a hand could change is refused. Speed changes only how many
 * seconds a round takes, and no second is shown or scored: `facts` are plain
 * counts for the lesson log, and `haptic` is ONE tick of fixed strength for
 * an act of the hand - the same for the first and the last (bio 1.5).
 *
 * Frame: the wall block's 2D face, METRES OF THE MODEL (um of the real wall
 * x `scale`): x along the lining (the flow's direction), 0 at the block's
 * middle; y = depth INTO the wall, 0 at the lining's surface on the blood
 * side (so the cell on the lining has y = -radius, in the channel).
 *
 *   const game = createWhiteGame({ supply: 'typical', seed });
 *   per frame: const o = game.update(dt, handX, handY, squeeze, calm);
 *     handX, handY: where the glove wants the cell - pass them only while the
 *     cell is ON the glove (else NaN); the first frame with them at a
 *     `takeable` cell is the take.
 *     o.state                      one of WHITE_STATES
 *     o.x, o.y, o.radius, o.size   the cell (size = radius / start radius)
 *     o.load, o.fill, o.follow     0..5; 0..1 (drawn); share of the speed
 *     o.takeable, o.taken          may be taken / is on the glove
 *     o.roll, o.flat               roll angle (rad), flattening 0.8..1
 *     o.seam, o.through, o.seamOpen, o.seamsOpen[]   the passage
 *     o.engulf                     0..1 while a droplet is being swallowed
 *     o.drops { count, x, y, state, level }   preallocated; DROPLET states
 *     o.waiting                    droplets that wait in the wall now
 *     o.called, o.calledIn, o.callRing, o.calls { x, y, radius, state, ... }
 *     o.canLeave, o.done, o.labelKey, o.haptic, o.events, o.facts
 *   game.geometry (metres, for the art); game.reset({ supply, seed });
 *   game.skip(); game.status()
 *
 * Calm view: pass calm = true and every timer stands; nothing moves, is lost
 * or counted.
 */
import { DEFAULT_SEED, MAX_STEP_SECONDS, MONOCYTE, RED_DIAMETER_UM } from './params.js';
import { hash32, unit } from './hash.js';
import { smooth01 } from './flow.js';

/**
 * Every constant of the game. Lengths are micrometres of the real wall,
 * seconds are seconds of play. "bio" = the value of the review's tables
 * 1.2-1.4 (copied); "design" = a feel value that claims nothing and that
 * the scene may replace; PROVISIONAL = not ruled yet.
 */
export const WHITE_GAME = Object.freeze({
	/** Strip time key: «Бодит хурд» while the cell rolls by itself
	 *  (NOTE.note.15), «Товчилсон» from the take on (NOTE.note.17: days to
	 *  weeks) - bio 1.1 (8). */
	labelKey: Object.freeze({ rolling: 'realSpeed', taken: 'shortened' }),
	/** The block - design, PROVISIONAL until the art's block exists (pass
	 *  `block` to createWhiteGame and the game plays on that one). */
	block: Object.freeze({
		/** Model metres per um: the wall close-up's 3,000x (WALL_K of src/bio/
		 *  wall-closeup.js, typed once more because that file imports
		 *  three.js; audits-v31 V-45 fails if the two differ). 96 um = 29 cm on
		 *  the tray. The scene may pass its own `scale` ("the block's M"). */
		scale: 0.003,
		/** Along the lining: four rounded patch cells of 24 um (F-035: 10-30
		 *  um wide, not lined up at a branch site). Seams at -24, 0, +24 um.
		 *  The whole block is patch (`patchUm`: [x0, x1] if it is not). */
		widthUm: 96,
		cellUm: 24,
		/** The lining as DRAWN, 4 times its true 1 um (V.note.21, as the wall
		 *  close-up; F-212). */
		liningUm: 4,
		/** Depth of the inner layer shown under the lining's surface. The game
		 *  treats its bottom as the limit of the cell's work: the cell stays
		 *  in the inner layer, never through the elastic sheet (bio 1.2). */
		depthUm: 60,
		/** Droplets gather in this band of depth (F-072, F-215, F-216). */
		bandUm: Object.freeze([14, 54]),
		/** The cell appears this far upstream of the seam it rolls to. */
		rollUm: 42,
	}),
	cell: Object.freeze({
		/** A fresh cell from the blood, 8 um (bio; F-020, F-021). */
		diameterUm: MONOCYTE.diameterUm,
		/** The roll on the lining, um/s (bio "as built"; inside F-063's
		 *  5-50; closeup-white.js). Only at the patch. */
		rollUmPerS: 15,
		/** Taken, it flattens a little (bio "as built"). Seconds: design. */
		flatten: MONOCYTE.flatten,
		flattenSeconds: 0.6,
		/** Entry: a squeeze of at least this raises the passage at
		 *  1 / enterSeconds a second; letting go pauses, never reverses (bio:
		 *  0.3; 3 s in all, as built). The same on the way out. */
		enterAt: 0.3,
		enterSeconds: MONOCYTE.enterSeconds,
		/** Swallow: the cell touches a droplet AND the squeeze is at least
		 *  this; it then finishes by itself (bio). */
		swallowAt: 0.5,
		/** Seconds of a swallow by the load before it, L = 0..4 (bio,
		 *  authored; each under UI-67's 5 s). */
		swallowSeconds: Object.freeze([1.2, 1.5, 1.9, 2.4, 3.0]),
		/** FULL at this load; +1 per swallow (bio). */
		capacity: 5,
		/** Diameter by load 0..5, um; 23.4 = three red-cell widths (bio;
		 *  F-084 art estimate, no size on screen; F-075). */
		diameterByLoadUm: Object.freeze([8, 11, 14, 17, 20, MONOCYTE.foamDiameterUm]),
		/** Mobility by load 0..5: the share of the top speed towards the hand
		 *  (bio; F-238 (3), values authored). */
		mobility: Object.freeze([1.0, 0.8, 0.6, 0.4, 0.25, 0.1]),
		/** At FULL the cell follows at the last mobility for this long, then
		 *  rests where it is and leaves the glove for good (bio). */
		fullSeconds: 3,
		/** Hand-on, BOTH rounds the same: while the load is 1..4 it falls by
		 *  one every 15 s; one small pale dot leaves the cell and drifts out
		 *  on the deep side (bio; F-074, F-243; period authored). The dot's
		 *  seconds: design. */
		handOnEverySeconds: 15,
		handOnDotSeconds: 2,
		/** Assist: no swallow started for this long while a droplet waits ->
		 *  the nearest droplet drifts to the cell and is swallowed (bio). */
		assistAfterSeconds: 3,
		/** Top speed towards the hand, um/s of play - design: "xr's comfort
		 *  speed" (bio 1.2); pass `speed` (model m/s) to replace it. 3.6 cm/s
		 *  on the tray at 3,000x. */
		crawlUmPerS: 12,
		/** After the take the finger must first come back under this before a
		 *  squeeze counts (the take is the same finger) - design. */
		releaseBelow: 0.2,
		/** "Touches a droplet": the two outlines within this - design (no
		 *  precision asked). */
		reachUm: 2,
		/** The way out begins within this of the lining's underside - design. */
		leaveReachUm: 4,
	}),
	droplet: Object.freeze({
		/** A clump of changed cholesterol, 3.75 um (bio; S2-04 as built;
		 *  F-084(label); enlarged: NOTE.note.5 / NOTE.note.14). */
		diameterUm: 3.75,
		/** Instances: the most that wait (10), the one being swallowed and
		 *  the one handed on (bio 1.3; PERF_BUDGET D.3: 12). */
		slots: 12,
		/** It comes THROUGH a lining cell - never at a seam, never on the
		 *  surface - and gathers below (bio; F-215): it appears under the
		 *  lining at least `seamKeepUm` from a seam and settles to its place
		 *  in `arriveSeconds` - design. */
		arriveSeconds: 1.5,
		seamKeepUm: 5,
	}),
	/**
	 * The supply: the ONLY thing that differs between the rounds (bio 1.3).
	 *   atStart       droplets that wait when the cell arrives
	 *   everySeconds  one more arrives this often once the cell is in the wall
	 *   total         in all, the first ones included (Infinity: no limit)
	 *   waitingMax    most that wait in view at once
	 *   waitingAtFull at least this many wait at FULL (the rest arrive at once)
	 *   calls         white cells called at FULL
	 * A supply must either have no limit (and then arrive faster than the
	 * cell hands on) or be under the cell's capacity.
	 * `typical` is round 1 and `low` the low supply of table 1.3. The three
	 * others are the rows of table 4.3 (H9: 1, 2 and 4 of the four tokens
	 * removed; brief rulings): of them bio gives the start, the period, the
	 * limit and the cells called; `waitingAtFull` = 2 per called cell (as
	 * round 1's 6 for 3) and `lowest.atStart` 1 are PROVISIONAL.
	 */
	supply: Object.freeze({
		typical: Object.freeze({ atStart: 3, everySeconds: 2.5, total: Infinity, waitingMax: 10, waitingAtFull: 6, calls: MONOCYTE.followers }),
		less1: Object.freeze({ atStart: 3, everySeconds: 3.5, total: Infinity, waitingMax: 10, waitingAtFull: 4, calls: 2 }),
		less2: Object.freeze({ atStart: 2, everySeconds: 5, total: Infinity, waitingMax: 10, waitingAtFull: 2, calls: 1 }),
		low: Object.freeze({ atStart: 1, everySeconds: 5, total: 3, waitingMax: 3, waitingAtFull: 0, calls: 0 }),
		lowest: Object.freeze({ atStart: 1, everySeconds: 6, total: 2, waitingMax: 2, waitingAtFull: 0, calls: 0 }),
	}),
	/** The supply by the number of tokens removed, 0..4 (bio 4.3). */
	byTokensRemoved: Object.freeze(['typical', 'less1', 'less2', 'low', 'lowest']),
	/** Round 2's exit is offered when no droplet is left and the load is at
	 *  most this (bio 1.3). */
	exitLoad: 2,
	/** The called cells (bio 1.4): one every 3 s after the optional ring of
	 *  about 1.5 s; each rolls `rollUm` at the patch to its seam (design),
	 *  passes by itself and takes droplets to a load of 2. */
	calls: Object.freeze({ everySeconds: 3, ringSeconds: 1.5, load: 2, rollUm: 18 }),
	/** ONE tick of fixed strength for an act of the hand - take, through
	 *  the lining, a swallow begun by the hand, out again; identical for the
	 *  first and the last; none at FULL or for a called cell (bio 1.5). The
	 *  strength itself: design (xr's). */
	haptic: Object.freeze({ tick: 0.3 }),
});

/** The states in their order (`out.state` is the name). */
export const WHITE_STATES = Object.freeze(['ROLLING', 'ON_LINING', 'ENTERING', 'IN_WALL', 'FILLED', 'KEEPING_UP', 'LEAVING', 'LEFT']);
const ST = Object.freeze({ ROLLING: 0, ON_LINING: 1, ENTERING: 2, IN_WALL: 3, FILLED: 4, KEEPING_UP: 5, LEAVING: 6, LEFT: 7 });

/**
 * State of a droplet slot (`out.drops.state[i]`), with `level` 0..1:
 * arriving 0 -> 1 (it comes down from under a lining cell and gathers),
 * waiting 1, swallowing 1 -> 0 (it moves into a cell), handedOn 1 -> 0 (the
 * small pale dot that leaves the cell on the deep side).
 */
export const DROPLET = Object.freeze({ none: 0, arriving: 1, waiting: 2, swallowing: 3, handedOn: 4 });

/** State of a called cell (`out.calls.state[i]`). */
export const CALLED = Object.freeze({ none: 0, rolling: 1, passing: 2, inWall: 3, settled: 4 });

/** What happened in a frame (`out.events`, bits; several may be set). */
export const WHITE_EVENT = Object.freeze({
	/** The cell has stopped at a seam: it can be taken (WCEL.cap.1). */
	stopped: 1,
	/** It is on the glove (WCEL.cap.2). */
	taken: 2,
	/** It is on a seam and the passage has begun. */
	entering: 4,
	/** It is in the wall; the lining has closed behind it (WCEL.fbr.1). */
	inWall: 8,
	/** A droplet has come through the lining. */
	arrived: 16,
	/** A swallow has begun (by the hand or by the assist) / is complete. */
	swallowing: 32,
	swallowed: 64,
	/** One load has been handed on (the small pale dot). */
	handedOn: 128,
	/** Load 5: it moves less and stays (WCEL.fbr.4). */
	filled: 256,
	/** It rests and has left the glove. */
	rests: 512,
	/** It has called one more white cell (WCEL.fbr.5). */
	called: 1024,
	/** Round 2: the exit is offered (RND2.cap.3). */
	keepingUp: 2048,
	/** The cell has started back out / is out. */
	leaving: 4096,
	left: 8192,
	/** The round's end state is complete (every called cell has settled; or
	 *  LEFT) - then WCEL.fbr.6, WCEL.fbr.7. */
	done: 16384,
});

/** The record of a supply, by name or as given; refuses one whose ending a
 *  hand could change (bio 1.1 (1)). */
function supplyOf(supply) {
	const C = WHITE_GAME.cell;
	const S = typeof supply === 'string' ? WHITE_GAME.supply[supply] : supply;
	if (!S || !(S.everySeconds > 0) || !(S.atStart >= 0) || !(S.waitingMax >= S.atStart)) throw new Error(`white-game: supply must be ${Object.keys(WHITE_GAME.supply).join(' or ')} (or a record of that form), got "${supply}"`);
	if (S.total !== Infinity && !(S.total < C.capacity && S.total >= S.atStart)) throw new Error('white-game: a supply is either without limit or under the cell\'s capacity (the supply decides the ending, never the hand)');
	if (S.total === Infinity && !(S.everySeconds < C.handOnEverySeconds)) throw new Error('white-game: a supply without limit must arrive faster than the cell hands on');
	if (S.total === Infinity && !(S.waitingAtFull + 1 <= WHITE_GAME.droplet.slots && S.waitingMax + 2 <= WHITE_GAME.droplet.slots)) throw new Error('white-game: more droplets than slots');
	return S;
}

/** True when this supply fills every cell (no limit); false when no cell
 *  can fill (under the capacity). There is no third kind. */
export function supplyFills(supply) {
	return supplyOf(supply).total === Infinity;
}

/** Linear look-up of a per-load table at a load 0..5 (may lie between two
 *  loads while a droplet is on its way in or a dot on its way out). */
function byLoad(table, load) {
	const n = table.length - 1;
	const l = load > 0 ? (load < n ? load : n) : 0;
	const i = l < n ? Math.floor(l) : n - 1;
	return table[i] + (table[i + 1] - table[i]) * (l - i);
}

/** Mobility of a cell with a load 0..5 (bio 1.2; between two loads: linear). */
export function whiteMobility(load) {
	return byLoad(WHITE_GAME.cell.mobility, load);
}

/** Diameter in um of a cell with a load 0..5 (bio 1.2). */
export function whiteDiameterUm(load) {
	return byLoad(WHITE_GAME.cell.diameterByLoadUm, load);
}

/**
 * @param {{ supply?: 'typical' | 'low' | string | object, seed?: number,
 *   scale?: number, speed?: number, block?: object }} [options]
 *   supply: the round (default 'typical'; any name of WHITE_GAME.supply, e.g.
 *   WHITE_GAME.byTokensRemoved[n]; or a record of that form); seed: where the droplets gather; scale: model metres per um
 *   (default the block's); speed: the top speed towards the hand in model
 *   m/s (xr's comfort speed; default the table's); block: the art's own
 *   block in um, any of WHITE_GAME.block's keys, `seamsUm` (the seams' x) and
 *   `patchUm` ([x0, x1]).
 */
export function createWhiteGame(options = {}) {
	const T = WHITE_GAME;
	const C = T.cell;
	const E = WHITE_EVENT;
	const D = DROPLET;
	const B = Object.assign({}, T.block, options.block);
	const K = options.scale > 0 ? options.scale : B.scale;
	const SPEED = options.speed > 0 ? options.speed / K : C.crawlUmPerS;
	const X0 = -B.widthUm / 2;
	const X1 = B.widthUm / 2;
	const P0 = Array.isArray(B.patchUm) ? Math.max(X0, B.patchUm[0]) : X0;
	const P1 = Array.isArray(B.patchUm) ? Math.min(X1, B.patchUm[1]) : X1;
	const LIN = B.liningUm;
	const FLOOR = B.depthUm;
	const R0 = C.diameterUm / 2;
	const RF = C.diameterByLoadUm[C.capacity] / 2;
	const RD = T.droplet.diameterUm / 2;
	const N = T.droplet.slots;
	const CAP = C.capacity;
	const NC = MONOCYTE.followers;
	const RATE = 1 / C.enterSeconds;
	const seamList = [];
	if (Array.isArray(B.seamsUm)) for (const x of B.seamsUm) seamList.push(x);
	else for (let x = X0 + B.cellUm; x < X1 - 1e-9; x += B.cellUm) seamList.push(x);
	// The seams of the PATCH: the only places a cell passes (bio 1.2).
	const patchSeams = seamList.filter((x) => x > P0 + R0 && x < P1 - R0);
	if (!patchSeams.length) throw new Error('white-game: the patch needs at least one seam inside it');
	if (!(FLOOR - LIN > 2 * RF) || !(B.bandUm[1] - B.bandUm[0] > 2 * RD) || !(B.bandUm[0] >= LIN + RD)) throw new Error('white-game: the block is too shallow for a full cell');
	const NS = patchSeams.length;
	const seams = new Float64Array(patchSeams);
	const FIRST = NS >> 1;
	// Strata of the droplet band: one place per slot, jittered at each arrival.
	const bandH = B.bandUm[1] - B.bandUm[0];
	const cols = Math.max(1, Math.round(Math.sqrt((N * (X1 - X0)) / bandH)));
	const rows = Math.ceil(N / cols);

	let seed = (options.seed === undefined ? DEFAULT_SEED : options.seed) >>> 0;
	let supply = options.supply === undefined ? 'typical' : options.supply;
	let S = supplyOf(supply);

	const s = { st: 0, x: 0, y: 0, load: 0, shown: 0, r: R0, roll: 0, flat: 1, taken: false, armed: false, wasSq: false, p: 0, seam: FIRST, sliding: false, due: 0, arrived: 0, spawned: 0, sw: -1, swDur: 1, assist: 0, hoT: 0, shrink: -1, fullT: 0, resting: false, callT: 0, called: 0, t: 0, wallT: 0, doneSent: false };
	/** Droplets, um: where each is, where it started and where it settles;
	 *  its progress; who swallows it (-1 the hand's cell, 0.. a called one,
	 *  -2 nobody). */
	const dx = new Float64Array(N);
	const dy = new Float64Array(N);
	const dfx = new Float64Array(N);
	const dfy = new Float64Array(N);
	const dtx = new Float64Array(N);
	const dty = new Float64Array(N);
	const dq = new Float64Array(N);
	const downer = new Int8Array(N);
	/** Called cells, um. */
	const cx = new Float64Array(NC);
	const cy = new Float64Array(NC);
	const cp = new Float64Array(NC);
	const cload = new Float64Array(NC);
	const csw = new Int8Array(NC);
	const cdur = new Float64Array(NC);
	let ev = 0;
	let hap = 0;

	const out = {
		state: WHITE_STATES[0],
		supply: typeof supply === 'string' ? supply : 'custom',
		/** The cell's centre and radius, model metres; size = radius / start. */
		x: 0,
		y: 0,
		radius: R0 * K,
		size: 1,
		/** Whole loads 0..5; fill 0..1 as DRAWN (it rises while a droplet
		 *  goes in and falls while a dot goes out); the share of its top speed
		 *  it has (0 when it rests or is not on the glove's lead). */
		load: 0,
		fill: 0,
		follow: 0,
		/** The cell may be taken; it is on the glove. */
		takeable: false,
		taken: false,
		/** Roll angle on the lining (rad); flattening 0.8..1. */
		roll: 0,
		flat: 1,
		/** The seam of the passage in force or of the last one; how far
		 *  through 0 (blood side) .. 1 (in the wall); how far that seam stands
		 *  open 0..1 (0 again once the cell is through); and every seam of the
		 *  patch (a called cell opens its own). */
		seam: FIRST,
		through: 0,
		seamOpen: 0,
		seamsOpen: new Float32Array(NS),
		/** 0..1 while the hand's cell swallows a droplet. */
		engulf: 0,
		drops: { count: N, x: new Float32Array(N), y: new Float32Array(N), state: new Uint8Array(N), level: new Float32Array(N) },
		/** Droplets that wait in the wall now (arriving ones included). */
		waiting: 0,
		/** White cells called so far, how many have settled, the optional
		 *  ring 0..1 at the call, and each called cell for drawing. */
		called: 0,
		calledIn: 0,
		callRing: 0,
		calls: { count: NC, x: new Float32Array(NC), y: new Float32Array(NC), radius: new Float32Array(NC), state: new Uint8Array(NC), seam: new Int8Array(NC), through: new Float32Array(NC), load: new Uint8Array(NC) },
		/** Round 2: a squeeze at the lining's underside takes the cell out. */
		canLeave: false,
		/** The round's end state is complete. */
		done: false,
		labelKey: T.labelKey.rolling,
		/** The fixed tick on a frame where an act of the hand took effect,
		 *  else 0. */
		haptic: 0,
		events: 0,
		calm: false,
		/** Plain counts for the lesson log - never shown, never a score.
		 *  Seconds are seconds of play (-1: not happened). */
		facts: { swallowed: 0, byHand: 0, byItself: 0, handedOn: 0, seamTries: 0, seamSlides: 0, pauses: 0, leaveTries: 0, seconds: 0, wallSeconds: 0, takenAt: -1, enteredAt: -1, filledAt: -1, keptUpAt: -1, leftAt: -1, doneAt: -1, seamIn: -1, seamOut: -1, skipped: false },
	};
	const F = out.facts;
	const drops = out.drops;
	const calls = out.calls;

	function nearestSeam(x) {
		let at = 0;
		for (let i = 1; i < NS; i++) if (Math.abs(seams[i] - x) < Math.abs(seams[at] - x)) at = i;
		return at;
	}

	function countWaiting() {
		let n = 0;
		for (let i = 0; i < N; i++) if (drops.state[i] === D.arriving || drops.state[i] === D.waiting) n++;
		return n;
	}

	/** Droplets of the supply still in the block (not the handed-on dot). */
	function countLeft() {
		let n = 0;
		for (let i = 0; i < N; i++) if (drops.state[i] !== D.none && drops.state[i] !== D.handedOn) n++;
		return n;
	}

	function freeSlot(from) {
		let i = from % N;
		for (let k = 0; k < N; k++) {
			if (drops.state[i] === D.none) return i;
			i = (i + 1) % N;
		}
		return -1;
	}

	function put(i, x, y, state, level) {
		dx[i] = x;
		dy[i] = y;
		drops.x[i] = x * K;
		drops.y[i] = y * K;
		drops.state[i] = state;
		drops.level[i] = level;
	}

	/** One more droplet of the supply, in a free slot's own part of the band
	 *  (slot and jitter from the seed and the arrival's number). `there`:
	 *  already gathered (the ones that wait at the start); else it comes
	 *  down from under a lining cell. False = no room. */
	function spawn(there) {
		const id = hash32((seed ^ Math.imul(s.spawned + 1, 0x9e3779b9)) >>> 0);
		const i = freeSlot(id);
		if (i < 0) return false;
		s.spawned++;
		s.arrived++;
		const sx = i % cols;
		const sy = (i / cols) | 0;
		let x = X0 + ((sx + 0.15 + 0.7 * unit(id, 1)) * (X1 - X0)) / cols;
		const y = B.bandUm[0] + RD + ((sy + 0.1 + 0.8 * unit(id, 2)) * (bandH - 2 * RD)) / rows;
		x = x < X0 + RD ? X0 + RD : x > X1 - RD ? X1 - RD : x;
		dtx[i] = x;
		dty[i] = y;
		downer[i] = -2;
		dq[i] = 0;
		if (there) {
			put(i, x, y, D.waiting, 1);
			return true;
		}
		// Through a lining cell: under its body, never under a seam (F-215).
		let fx = x;
		const keep = T.droplet.seamKeepUm;
		for (let k = 0; k < seamList.length; k++) {
			const d = fx - seamList[k];
			if (Math.abs(d) < keep) fx = seamList[k] + (d >= 0 ? keep : -keep);
		}
		dfx[i] = fx < X0 + RD ? X0 + RD : fx > X1 - RD ? X1 - RD : fx;
		dfy[i] = LIN + RD;
		put(i, dfx[i], dfy[i], D.arriving, 0);
		return true;
	}

	/** A droplet starts into a cell (`owner` -1: the hand's; else a called one). */
	function beginSwallow(i, owner) {
		drops.state[i] = D.swallowing;
		downer[i] = owner;
		dfx[i] = dx[i];
		dfy[i] = dy[i];
		dq[i] = 0;
	}

	/** Moves every droplet that is on a way: down from the lining, or out on
	 *  the deep side (the ones on their way into a cell move with that cell). */
	function moveDroplets(h) {
		for (let i = 0; i < N; i++) {
			const st = drops.state[i];
			if (st === D.arriving) {
				dq[i] += h / T.droplet.arriveSeconds;
				const q = dq[i] < 1 ? dq[i] : 1;
				const e = smooth01(q);
				put(i, dfx[i] + (dtx[i] - dfx[i]) * e, dfy[i] + (dty[i] - dfy[i]) * e, q >= 1 ? D.waiting : D.arriving, q);
			} else if (st === D.handedOn) {
				dq[i] += h / C.handOnDotSeconds;
				if (dq[i] >= 1) put(i, 0, 0, D.none, 0);
				else put(i, dfx[i], dfy[i] + (dty[i] - dfy[i]) * dq[i], D.handedOn, 1 - dq[i]);
			}
		}
	}

	function shownLoad() {
		const up = s.sw >= 0 ? smooth01(dq[s.sw]) : 0;
		const down = s.shrink >= 0 ? 1 - smooth01(s.shrink) : 0;
		const l = s.load + up + down;
		return l < CAP ? l : CAP;
	}

	function write() {
		const st = s.st;
		const inside = st === ST.IN_WALL || st === ST.KEEPING_UP;
		out.state = WHITE_STATES[st];
		out.x = s.x * K;
		out.y = s.y * K;
		out.radius = s.r * K;
		out.size = s.r / R0;
		out.load = s.load;
		out.fill = s.shown / CAP;
		out.follow = !s.taken ? 0 : st === ST.ON_LINING ? 1 : inside ? whiteMobility(s.shown) : st === ST.FILLED && !s.resting ? C.mobility[CAP] : 0;
		out.takeable = !s.taken && st === ST.ON_LINING;
		out.taken = s.taken;
		out.roll = s.roll;
		out.flat = s.flat;
		out.seam = s.seam;
		out.through = s.p;
		out.seamOpen = (st === ST.ENTERING || st === ST.LEAVING) && s.p > 0 && s.p < 1 ? Math.sin(Math.PI * s.p) : 0;
		for (let i = 0; i < NS; i++) out.seamsOpen[i] = i === s.seam ? out.seamOpen : 0;
		let inN = 0;
		for (let c = 0; c < NC; c++) {
			const cs = calls.state[c];
			const open = cs === CALLED.passing && cp[c] > 0 && cp[c] < 1 ? Math.sin(Math.PI * cp[c]) : 0;
			if (open > out.seamsOpen[calls.seam[c]]) out.seamsOpen[calls.seam[c]] = open;
			calls.x[c] = cx[c] * K;
			calls.y[c] = cy[c] * K;
			const l = cload[c] + (csw[c] >= 0 ? smooth01(dq[csw[c]]) : 0);
			calls.radius[c] = cs === CALLED.none ? 0 : (whiteDiameterUm(l) / 2) * K;
			calls.through[c] = cp[c];
			calls.load[c] = cload[c];
			if (cs === CALLED.settled) inN++;
		}
		out.engulf = s.sw >= 0 ? Math.min(1, dq[s.sw]) : 0;
		out.waiting = countWaiting();
		out.called = s.called;
		out.calledIn = inN;
		out.callRing = st === ST.FILLED && S.calls > 0 && s.callT < T.calls.ringSeconds ? s.callT / T.calls.ringSeconds : 0;
		out.canLeave = st === ST.KEEPING_UP;
		out.done = st === ST.LEFT || (st === ST.FILLED && s.resting && inN === S.calls);
		out.labelKey = st === ST.ROLLING || (st === ST.ON_LINING && !s.taken) ? T.labelKey.rolling : T.labelKey.taken;
		F.seconds = s.t;
		F.wallSeconds = s.wallT;
	}

	/** The cell's size for its load, and the cell kept inside the wall. */
	function grow() {
		s.shown = shownLoad();
		s.r = whiteDiameterUm(s.shown) / 2;
		const r = s.r;
		s.x = s.x < X0 + r ? X0 + r : s.x > X1 - r ? X1 - r : s.x;
		s.y = s.y < LIN + r ? LIN + r : s.y > FLOOR - r ? FLOOR - r : s.y;
	}

	/** Towards (tx, ty) at no more than `speed`; true when there. */
	function moveTo(tx, ty, speed, h) {
		const ddx = tx - s.x;
		const ddy = ty - s.y;
		const dist = Math.hypot(ddx, ddy);
		const lim = speed * h;
		if (dist <= lim) {
			s.x = tx;
			s.y = ty;
			return true;
		}
		s.x += (ddx * lim) / dist;
		s.y += (ddy * lim) / dist;
		return false;
	}

	/** ROLLING: by itself, at the patch only, to its seam; then it stops. */
	function rolling(h) {
		const sx = seams[s.seam];
		const lim = C.rollUmPerS * h;
		const mv = sx - s.x > lim ? lim : sx - s.x;
		s.x += mv;
		s.roll -= mv / R0;
		if (s.x >= sx - 1e-12) {
			s.x = sx;
			s.st = ST.ON_LINING;
			ev |= E.stopped;
		}
	}

	/** ON_LINING: still until it is taken; then along the patch's surface
	 *  with the glove; a squeeze slides it onto the nearest seam. */
	function onLining(h, hx, held, pressing, rising) {
		if (!s.taken) {
			if (!held) return;
			s.taken = true;
			F.takenAt = s.t;
			ev |= E.taken;
			hap = T.haptic.tick;
		}
		if (s.flat > C.flatten) s.flat = Math.max(C.flatten, s.flat - ((1 - C.flatten) * h) / C.flattenSeconds);
		if (rising) {
			F.seamTries++;
			s.seam = nearestSeam(s.x);
			s.sliding = true;
			if (Math.abs(seams[s.seam] - s.x) > 1e-9) F.seamSlides++;
		}
		if (!pressing) s.sliding = false;
		const lo = P0 + R0;
		const hi = P1 - R0;
		const tx = s.sliding ? seams[s.seam] : !held ? s.x : hx < lo ? lo : hx > hi ? hi : hx;
		const was = s.x;
		const there = moveTo(tx, s.y, SPEED, h);
		s.roll -= (s.x - was) / R0;
		if (s.sliding && there) {
			// On the seam, between two lining cells: the passage may begin.
			s.sliding = false;
			s.st = ST.ENTERING;
			s.p = 0;
			ev |= E.entering;
		}
	}

	/** ENTERING / LEAVING: on rails at the seam's own x; the squeeze drives
	 *  the passage, letting go pauses it, it never runs back. */
	function passage(h, dir, pressing, falling) {
		const r = s.r;
		if (falling) F.pauses++;
		if (pressing) s.p += dir * RATE * h;
		const done = dir > 0 ? s.p >= 1 : s.p <= 0;
		s.p = s.p > 1 ? 1 : s.p < 0 ? 0 : s.p;
		s.x = seams[s.seam];
		s.y = -r + (LIN + 2 * r) * smooth01(s.p);
		// Round again as it comes through.
		s.flat = dir > 0 ? C.flatten + (1 - C.flatten) * smooth01(s.p) : 1;
		if (!done) return;
		hap = T.haptic.tick;
		if (dir > 0) {
			s.st = ST.IN_WALL;
			s.y = LIN + r;
			s.flat = 1;
			s.wallT = 0;
			s.due = S.everySeconds;
			s.assist = 0;
			F.seamIn = s.seam;
			F.enteredAt = s.t;
			ev |= E.inWall;
		} else {
			s.st = ST.LEFT;
			s.y = -r;
			s.taken = false;
			F.seamOut = s.seam;
			F.leftAt = F.doneAt = s.t;
			ev |= E.left | E.done;
			s.doneSent = true;
		}
	}

	/** The waiting droplet nearest to (x, y) that nobody has; within `reach`
	 *  of it if `reach` is not negative. -1: none. */
	function nearestWaiting(x, y, reach) {
		let at = -1;
		let best = 0;
		for (let i = 0; i < N; i++) {
			if (drops.state[i] !== D.waiting || downer[i] !== -2) continue;
			const d = Math.hypot(dx[i] - x, dy[i] - y);
			if ((reach < 0 || d <= reach) && (at < 0 || d < best)) {
				at = i;
				best = d;
			}
		}
		return at;
	}

	/** The supply: one more droplet when it is due. A supply without limit
	 *  only shows `waitingMax` at once; a small one waits for room. */
	function arrivals(h) {
		s.due -= h;
		while (s.due <= 0) {
			if (s.arrived >= S.total) {
				s.due = Infinity;
				return;
			}
			if (countWaiting() < S.waitingMax && spawn(false)) ev |= E.arrived;
			else if (S.total !== Infinity) {
				s.due = 0;
				return;
			}
			s.due += S.everySeconds;
		}
	}

	/** IN_WALL / KEEPING_UP: the cell at work. */
	function working(h, hx, hy, held, sq, pressing, rising) {
		s.wallT += h;
		arrivals(h);
		moveDroplets(h);
		// The way out (round 2 only): at the lining's underside the squeeze
		// slides the cell under the nearest seam, then the passage runs back.
		const top = LIN + s.r;
		if (rising && s.sw < 0 && s.y - top <= C.leaveReachUm && nearestWaiting(s.x, s.y, s.r + RD + C.reachUm) < 0) {
			if (s.st === ST.KEEPING_UP) {
				s.seam = nearestSeam(s.x);
				s.sliding = true;
			} else F.leaveTries++;
		}
		if (!pressing) s.sliding = false;
		if (s.sliding) {
			if (moveTo(seams[s.seam], top, SPEED * whiteMobility(s.shown), h)) {
				s.sliding = false;
				s.st = ST.LEAVING;
				s.p = 1;
				ev |= E.leaving;
			}
			return;
		}
		// The crawl after the hand: the more it holds, the slower.
		if (held) {
			const lo = X0 + s.r;
			const hi = X1 - s.r;
			const bot = FLOOR - s.r;
			moveTo(hx < lo ? lo : hx > hi ? hi : hx, hy < top ? top : hy > bot ? bot : hy, SPEED * whiteMobility(s.shown), h);
		}
		// The swallow in force: the droplet moves into the cell by itself.
		if (s.sw >= 0) {
			const i = s.sw;
			dq[i] += h / s.swDur;
			if (dq[i] >= 1) {
				put(i, 0, 0, D.none, 0);
				s.sw = -1;
				s.load++;
				F.swallowed++;
				ev |= E.swallowed;
			} else {
				const e = smooth01(dq[i]);
				put(i, dfx[i] + (s.x - dfx[i]) * e, dfy[i] + (s.y - dfy[i]) * e, D.swallowing, 1 - dq[i]);
			}
			s.assist = 0;
		} else {
			// By the hand: it touches a droplet and the finger squeezes. By
			// itself: nothing begun for 3 s while a droplet waits - the
			// nearest one drifts to the cell (a white cell needs no hand).
			let i = sq >= C.swallowAt && held ? nearestWaiting(s.x, s.y, s.r + RD + C.reachUm) : -1;
			const byHand = i >= 0;
			if (i < 0) {
				const any = nearestWaiting(s.x, s.y, -1);
				s.assist = any >= 0 ? s.assist + h : 0;
				if (s.assist >= C.assistAfterSeconds) i = any;
			}
			if (i >= 0 && s.load < CAP) {
				beginSwallow(i, -1);
				s.sw = i;
				s.swDur = C.swallowSeconds[s.load < CAP - 1 ? s.load : CAP - 1];
				s.assist = 0;
				ev |= E.swallowing;
				if (byHand) {
					F.byHand++;
					hap = T.haptic.tick;
				} else F.byItself++;
			}
		}
		// The hand-on: the same in both rounds.
		if (s.shrink >= 0) {
			s.shrink += h / C.handOnDotSeconds;
			if (s.shrink >= 1) s.shrink = -1;
		}
		if (s.load >= 1 && s.load < CAP) {
			s.hoT += h;
			if (s.hoT >= C.handOnEverySeconds) {
				s.hoT -= C.handOnEverySeconds;
				s.load--;
				s.shrink = 0;
				F.handedOn++;
				ev |= E.handedOn;
				// One small pale dot leaves on the deep side (drawn if a slot is free).
				const i = freeSlot(0);
				if (i >= 0) {
					dfx[i] = s.x;
					dfy[i] = s.y;
					dty[i] = FLOOR + 2 * RD;
					dq[i] = 0;
					downer[i] = -2;
					put(i, s.x, s.y, D.handedOn, 1);
				}
			}
		} else if (s.load === 0) s.hoT = 0;
		grow();
		if (s.load >= CAP) {
			// FULL: it moves less and stays (F-238 (3), (4)).
			s.st = ST.FILLED;
			s.fullT = 0;
			s.callT = 0;
			s.shrink = -1;
			grow();
			F.filledAt = s.t;
			ev |= E.filled;
			// "More arrives than it can carry away": at least this many wait.
			for (let need = S.waitingAtFull - countWaiting(); need > 0; need--) if (spawn(false)) ev |= E.arrived;
		} else if (s.st === ST.IN_WALL && S.total !== Infinity && s.arrived >= S.total && s.sw < 0 && countLeft() === 0 && s.load <= T.exitLoad) {
			s.st = ST.KEEPING_UP;
			F.keptUpAt = s.t;
			ev |= E.keepingUp;
		}
	}

	/** One called cell: from the blood, at the patch, through its seam by
	 *  itself, then DOWN to a waiting droplet (bio 1.4; F-073 M-1). */
	function calledCell(c, h) {
		const st = calls.state[c];
		if (st === CALLED.rolling) {
			const sx = seams[calls.seam[c]];
			cx[c] = Math.min(sx, cx[c] + C.rollUmPerS * h);
			if (cx[c] >= sx) calls.state[c] = CALLED.passing;
		} else if (st === CALLED.passing) {
			cp[c] = Math.min(1, cp[c] + RATE * h);
			cy[c] = -R0 + (LIN + 2 * R0) * smooth01(cp[c]);
			if (cp[c] >= 1) calls.state[c] = CALLED.inWall;
		} else if (st === CALLED.inWall) {
			if (csw[c] >= 0) {
				const i = csw[c];
				dq[i] += h / cdur[c];
				if (dq[i] >= 1) {
					put(i, 0, 0, D.none, 0);
					csw[c] = -1;
					cload[c]++;
					if (cload[c] >= T.calls.load) calls.state[c] = CALLED.settled;
				} else {
					const e = smooth01(dq[i]);
					put(i, dfx[i] + (cx[c] - dfx[i]) * e, dfy[i] + (cy[c] - dfy[i]) * e, D.swallowing, 1 - dq[i]);
				}
				cy[c] = Math.max(cy[c], LIN + whiteDiameterUm(cload[c] + (csw[c] >= 0 ? smooth01(dq[csw[c]]) : 0)) / 2);
				return;
			}
			const r = whiteDiameterUm(cload[c]) / 2;
			const i = nearestWaiting(cx[c], cy[c], -1);
			if (i < 0) return;
			const ddx = dx[i] - cx[c];
			const ddy = dy[i] - cy[c];
			const dist = Math.hypot(ddx, ddy);
			if (dist <= r + RD + 1e-6) {
				beginSwallow(i, c);
				csw[c] = i;
				cdur[c] = C.swallowSeconds[cload[c]];
				return;
			}
			const lim = Math.min(dist - r - RD, SPEED * whiteMobility(cload[c]) * h);
			cx[c] += (ddx * lim) / dist;
			cy[c] = Math.max(LIN + r, cy[c] + (ddy * lim) / dist);
		}
	}

	/** FILLED: it barely follows for 3 s, then rests; it calls the others. */
	function filled(h, hx, hy, held) {
		s.wallT += h;
		arrivals(h);
		moveDroplets(h);
		s.fullT += h;
		if (!s.resting) {
			if (held) {
				const top = LIN + s.r;
				const lo = X0 + s.r;
				const hi = X1 - s.r;
				const bot = FLOOR - s.r;
				moveTo(hx < lo ? lo : hx > hi ? hi : hx, hy < top ? top : hy > bot ? bot : hy, SPEED * C.mobility[CAP], h);
			}
			if (s.fullT >= C.fullSeconds) {
				// It rests where it is and leaves the glove; it is not taken again.
				s.resting = true;
				s.taken = false;
				ev |= E.rests;
			}
		}
		s.callT += h;
		const c = T.calls;
		while (s.called < S.calls && s.called < NC && s.callT >= c.ringSeconds + s.called * c.everySeconds) {
			const k = s.called++;
			const seam = (F.seamIn + 1 + k) % NS;
			calls.seam[k] = seam;
			calls.state[k] = CALLED.rolling;
			cx[k] = Math.max(P0 + R0, seams[seam] - c.rollUm);
			cy[k] = -R0;
			cp[k] = 0;
			cload[k] = 0;
			csw[k] = -1;
			ev |= E.called;
		}
		let inN = 0;
		for (let k = 0; k < NC; k++) {
			calledCell(k, h);
			if (calls.state[k] === CALLED.settled) inN++;
		}
		if (s.resting && inN === S.calls && !s.doneSent) {
			s.doneSent = true;
			F.doneAt = s.t;
			ev |= E.done;
		}
	}

	/**
	 * Per frame. `handX`, `handY`: where the glove wants the cell (the
	 * block's frame, model metres) while the cell is on the glove - NaN (or
	 * nothing) when it is not; `squeeze` 0..1; `dt` in seconds (clamped after
	 * a hitch); `calm` true = every timer stands. Returns `out` (the same
	 * object every frame).
	 */
	function update(dt, handX, handY, squeeze, calm) {
		out.events = 0;
		out.haptic = 0;
		out.calm = !!calm;
		if (calm || !(dt > 0)) return out;
		const h = dt > MAX_STEP_SECONDS ? MAX_STEP_SECONDS : dt;
		const sq = squeeze > 0 ? (squeeze < 1 ? squeeze : 1) : 0;
		const held = Number.isFinite(handX) && Number.isFinite(handY);
		const hx = held ? handX / K : s.x;
		const hy = held ? handY / K : s.y;
		ev = 0;
		hap = 0;
		s.t += h;
		const st = s.st;
		// The take is the same finger: a squeeze counts once it has let go.
		if (!s.armed && s.taken && sq < C.releaseBelow) s.armed = true;
		const pressing = s.armed && s.taken && held && sq >= C.enterAt;
		const rising = pressing && !s.wasSq;
		const falling = !pressing && s.wasSq;
		s.wasSq = pressing;
		if (st === ST.ROLLING) rolling(h);
		else if (st === ST.ON_LINING) onLining(h, hx, held, pressing, rising);
		else if (st === ST.ENTERING) passage(h, 1, pressing, falling);
		else if (st === ST.LEAVING) passage(h, -1, pressing, falling);
		else if (st === ST.IN_WALL || st === ST.KEEPING_UP) working(h, hx, hy, held, s.armed ? sq : 0, pressing, rising);
		else if (st === ST.FILLED) filled(h, hx, hy, held);
		out.events = ev;
		out.haptic = hap;
		write();
		return out;
	}

	/** A fresh round; `next.supply` / `next.seed` change the round (round 2
	 *  is `reset({ supply: 'low' })`). */
	function reset(next) {
		if (next && next.supply !== undefined) {
			S = supplyOf(next.supply);
			supply = next.supply;
			out.supply = typeof supply === 'string' ? supply : 'custom';
		}
		if (next && next.seed !== undefined) seed = next.seed >>> 0;
		s.st = ST.ROLLING;
		s.seam = FIRST;
		s.x = Math.max(P0 + R0, seams[FIRST] - B.rollUm);
		s.y = -R0;
		s.r = R0;
		s.load = s.shown = s.roll = s.p = s.due = s.arrived = s.spawned = s.assist = s.hoT = s.fullT = s.callT = s.called = s.t = s.wallT = 0;
		s.flat = 1;
		s.sw = s.shrink = -1;
		s.swDur = 1;
		s.taken = s.armed = s.wasSq = s.sliding = s.resting = s.doneSent = false;
		drops.state.fill(0);
		drops.level.fill(0);
		drops.x.fill(0);
		drops.y.fill(0);
		dx.fill(0);
		dy.fill(0);
		dfx.fill(0);
		dfy.fill(0);
		dtx.fill(0);
		dty.fill(0);
		dq.fill(0);
		cx.fill(0);
		cy.fill(0);
		cp.fill(0);
		cload.fill(0);
		cdur.fill(0);
		downer.fill(-2);
		csw.fill(-1);
		calls.state.fill(0);
		calls.seam.fill(0);
		for (let i = 0; i < S.atStart; i++) spawn(true);
		F.swallowed = F.byHand = F.byItself = F.handedOn = F.seamTries = F.seamSlides = F.pauses = F.leaveTries = 0;
		F.takenAt = F.enteredAt = F.filledAt = F.keptUpAt = F.leftAt = F.doneAt = F.seamIn = F.seamOut = -1;
		F.skipped = false;
		out.events = 0;
		out.haptic = 0;
		out.calm = false;
		write();
	}

	/** "Skip step": the round's end state at once, with the same picture -
	 *  a supply without limit: the cell full and resting in the wall, the
	 *  called cells settled, droplets waiting; a small supply: the cell back
	 *  on the lining, no droplet left. `facts.skipped` says so. */
	function skip() {
		const inside = s.st === ST.IN_WALL || s.st === ST.KEEPING_UP || s.st === ST.FILLED;
		const seam = F.seamIn >= 0 ? F.seamIn : s.seam;
		s.seam = seam;
		s.sw = s.shrink = -1;
		s.sliding = false;
		s.taken = false;
		s.flat = 1;
		drops.state.fill(0);
		drops.level.fill(0);
		downer.fill(-2);
		calls.state.fill(0);
		csw.fill(-1);
		if (S.total === Infinity) {
			s.st = ST.FILLED;
			s.load = CAP;
			s.p = 1;
			if (!inside) {
				s.x = seams[seam];
				s.y = (B.bandUm[0] + B.bandUm[1]) / 2;
			}
			grow();
			s.resting = true;
			s.fullT = C.fullSeconds;
			s.called = Math.min(S.calls, NC);
			s.callT = T.calls.ringSeconds + S.calls * T.calls.everySeconds;
			if (F.seamIn < 0) F.seamIn = seam;
			for (let k = 0; k < s.called; k++) {
				// Each under its own seam, clear of the hand's cell, its droplets taken.
				const at = (seam + 1 + k) % NS;
				const r = whiteDiameterUm(T.calls.load) / 2;
				calls.seam[k] = at;
				calls.state[k] = CALLED.settled;
				cload[k] = T.calls.load;
				cp[k] = 1;
				cx[k] = seams[at];
				cy[k] = Math.abs(seams[at] - s.x) < s.r + r && s.y - s.r - LIN < 2 * r + 1 ? FLOOR - r : LIN + r + 2;
			}
			for (let i = 0; i < S.waitingAtFull; i++) spawn(true);
		} else {
			s.st = ST.LEFT;
			s.load = 0;
			s.shown = 0;
			s.r = R0;
			s.p = 0;
			s.x = seams[seam];
			s.y = -R0;
			s.arrived = S.total;
			F.seamOut = seam;
		}
		s.doneSent = true;
		F.skipped = true;
		out.events = 0;
		out.haptic = 0;
		write();
	}

	reset();
	return {
		out,
		/** The block for the art, model metres (y = depth into the wall). */
		geometry: Object.freeze({
			scale: K,
			x0: X0 * K,
			x1: X1 * K,
			patch: Object.freeze([P0 * K, P1 * K]),
			/** The lining's underside; the limit of the cell's work below. */
			liningY: LIN * K,
			floorY: FLOOR * K,
			bandY: Object.freeze([B.bandUm[0] * K, B.bandUm[1] * K]),
			/** The patch's seams (indices as `out.seam`); every join of the block. */
			seams: Object.freeze(patchSeams.map((x) => x * K)),
			joins: Object.freeze(seamList.map((x) => x * K)),
			startX: s.x * K,
			radius: R0 * K,
			radiusFull: RF * K,
			dropRadius: RD * K,
			speed: SPEED * K,
			slots: N,
			calls: NC,
		}),
		update,
		reset,
		skip,
		/** A copy of the outputs (audits, dev read-outs; allocates). */
		status() {
			return Object.assign({}, out, {
				seamsOpen: out.seamsOpen.slice(),
				drops: { count: N, x: drops.x.slice(), y: drops.y.slice(), state: drops.state.slice(), level: drops.level.slice() },
				calls: { count: NC, x: calls.x.slice(), y: calls.y.slice(), radius: calls.radius.slice(), state: calls.state.slice(), seam: calls.seam.slice(), through: calls.through.slice(), load: calls.load.slice() },
				facts: Object.assign({}, F),
			});
		},
	};
}

/**
 * Self-test of the white-cell game (event time, allocates; no GPU, no
 * three.js: runs in the browser inside selftestV31 as V-40..V-44 and under
 * node). Players are scripted hands that read only `out` and `geometry`.
 * @returns {{ pass: boolean, rows: Record<string, { key: string, pass:
 *   boolean, value: object, line: string }>, numbers: object }}
 */
export function auditWhiteGame() {
	const T = WHITE_GAME;
	const C = T.cell;
	const E = WHITE_EVENT;
	const D = DROPLET;
	const eps = 1e-9;
	const r2 = (v) => Math.round(v * 100) / 100;
	const rows = {};
	const add = (key, pass, value, line) => (rows[key] = { key, pass: !!pass, value, line });
	const rnd = (seed) => {
		let v = seed >>> 0;
		return () => ((v = (Math.imul(v, 1103515245) + 12345) >>> 0) / 4294967296);
	};

	/* ---- scripted hands: step(o, g, t) writes hand.x, hand.y, hand.sq ---- */
	const makeHand = (kind, seed = 7) => {
		const r = rnd(seed);
		const hand = { x: NaN, y: NaN, sq: 0, ox: 0, oy: 0, kind };
		let pick = -1;
		let pickT = -1;
		let takenT = -1;
		let lets = kind === 'clumsy' ? 2 : 0;
		let pauseTo = -1;
		const nearSeam = (o, g) => g.seams.reduce((a, x) => (Math.abs(x - o.x) < Math.abs(a - o.x) ? x : a), g.seams[0]);
		hand.step = (o, g, t) => {
			const st = o.state;
			hand.sq = 0;
			if (st === 'ROLLING' || st === 'LEFT' || (st === 'FILLED' && !o.taken)) {
				hand.x = hand.y = NaN;
				return;
			}
			if (st === 'ON_LINING') {
				if (!o.taken) {
					// The take: the glove at the cell, the finger pressed.
					hand.x = o.x;
					hand.y = o.y;
					hand.sq = 1;
					takenT = t;
					return;
				}
				hand.y = o.y;
				// The finger lets go after the take; a clumsy hand then drags the
				// cell off its seam before it squeezes.
				if (kind === 'clumsy' && t < takenT + 2) hand.x = g.seams[1] + 11 * g.scale;
				else hand.sq = t >= takenT + 0.5 ? 1 : 0;
				return;
			}
			if (st === 'ENTERING' || st === 'LEAVING') {
				// The clumsy hand lets go twice on the way through.
				if (lets > 0 && pauseTo < 0 && o.through > 0.3 * (3 - lets)) {
					pauseTo = t + 0.7;
					lets--;
				}
				if (t < pauseTo) return;
				pauseTo = -1;
				hand.sq = 1;
				return;
			}
			if (kind === 'idle') {
				// On the glove, the hand does nothing more.
				hand.x = o.x;
				hand.y = o.y;
				return;
			}
			if (kind === 'runner' || (o.canLeave && kind !== 'stays')) {
				// To the lining's underside, then squeeze (in pulses for a runner).
				hand.x = kind === 'runner' ? nearSeam(o, g) : o.x;
				hand.y = 0;
				const there = o.y - (g.liningY + o.radius) < 1e-7;
				hand.sq = there && (kind !== 'runner' || Math.floor(t * 2) % 2 === 0) ? 1 : 0;
				return;
			}
			const dr = o.drops;
			if (kind === 'away') {
				// As far from the droplets as the block allows; never a squeeze.
				let mx = 0;
				let n = 0;
				for (let i = 0; i < dr.count; i++)
					if (dr.state[i] === D.waiting || dr.state[i] === D.arriving) {
						mx += dr.x[i];
						n++;
					}
				hand.x = n && mx / n > 0 ? g.x0 : g.x1;
				hand.y = g.liningY;
				return;
			}
			if (kind === 'clumsy') {
				// A new aim every 4 s, beside the droplet; a squeeze by the clock.
				if (t - pickT > 4 || pick < 0 || dr.state[pick] === D.none) {
					pickT = t;
					pick = -1;
					const from = Math.floor(r() * dr.count);
					for (let k = 0; k < dr.count && pick < 0; k++) if (dr.state[(from + k) % dr.count] === D.waiting) pick = (from + k) % dr.count;
					hand.ox = (r() - 0.5) * 3 * g.dropRadius;
					hand.oy = (r() - 0.5) * 3 * g.dropRadius;
				}
				if (pick >= 0) {
					hand.x = dr.x[pick] + hand.ox;
					hand.y = dr.y[pick] + hand.oy;
				}
				hand.sq = t % 2.5 < 0.4 ? 0.6 : 0;
				return;
			}
			// A perfect hand: to the nearest droplet, the finger down all the time.
			let at = -1;
			let best = 0;
			for (let i = 0; i < dr.count; i++) {
				if (dr.state[i] !== D.waiting && dr.state[i] !== D.arriving) continue;
				const d = Math.hypot(dr.x[i] - o.x, dr.y[i] - o.y);
				if (at < 0 || d < best) {
					at = i;
					best = d;
				}
			}
			if (at >= 0) {
				hand.x = dr.x[at];
				hand.y = dr.y[at];
			}
			hand.sq = 1;
		};
		return hand;
	};
	/** Plays `seconds` at `hz`; each(o, t) after every frame; stops early
	 *  when stop(o) says so. Returns the end time. */
	const play = (game, hand, seconds, hz, each, stop) => {
		const n = Math.round(seconds * hz);
		for (let i = 1; i <= n; i++) {
			const t = i / hz;
			hand.step(game.out, game.geometry, t);
			const o = game.update(1 / hz, hand.x, hand.y, hand.sq, false);
			if (each) each(o, t);
			if (stop && stop(o)) return t;
		}
		return seconds;
	};
	const round = (supply, kind, seconds = 240, hz = 90, seed = 61203) => {
		const game = createWhiteGame({ supply, seed });
		const hand = makeHand(kind);
		const seen = { states: [game.out.state], maxLoad: 0, maxWaiting: 0, canLeave: 0, ev: 0, hapticKinds: new Set(), ticks: 0 };
		play(game, hand, seconds, hz, (o) => {
			if (o.state !== seen.states[seen.states.length - 1]) seen.states.push(o.state);
			if (o.load > seen.maxLoad) seen.maxLoad = o.load;
			if (o.waiting > seen.maxWaiting) seen.maxWaiting = o.waiting;
			if (o.canLeave) seen.canLeave++;
			seen.ev |= o.events;
			if (o.haptic > 0) {
				seen.hapticKinds.add(o.haptic);
				seen.ticks++;
			}
		});
		const o = game.status();
		return { supply, kind, state: o.state, done: o.done, states: seen.states.join(' > '), load: o.load, maxLoad: seen.maxLoad, maxWaiting: seen.maxWaiting, canLeaveFrames: seen.canLeave, ev: seen.ev, called: o.called, calledIn: o.calledIn, waiting: o.waiting, size: o.size, follow: o.follow, taken: o.taken, hapticKinds: [...seen.hapticKinds], ticks: seen.ticks, facts: o.facts, callLoads: Array.from(o.calls.load) };
	};

	/* ---- the table: bio's numbers, and the two inequalities ---- */
	{
		const bad = { cell: 0, supply: 0, inequality: 0, block: 0, words: 0 };
		// Typed here once more, on purpose (bio 1.2-1.4).
		if (C.diameterUm !== 8 || C.rollUmPerS !== 15 || C.flatten !== 0.8 || C.enterAt !== 0.3 || C.enterSeconds !== 3 || C.swallowAt !== 0.5 || C.swallowSeconds.join() !== '1.2,1.5,1.9,2.4,3' || C.capacity !== 5 || C.diameterByLoadUm.map(r2).join() !== '8,11,14,17,20,23.4' || C.mobility.join() !== '1,0.8,0.6,0.4,0.25,0.1' || C.fullSeconds !== 3 || C.handOnEverySeconds !== 15 || C.assistAfterSeconds !== 3 || T.droplet.diameterUm !== 3.75 || T.droplet.slots !== 12 || T.exitLoad !== 2) bad.cell++;
		const ty = T.supply.typical;
		const lo = T.supply.low;
		if (ty.atStart !== 3 || ty.everySeconds !== 2.5 || ty.total !== Infinity || ty.waitingMax !== 10 || ty.waitingAtFull !== 6 || ty.calls !== 3 || lo.atStart !== 1 || lo.everySeconds !== 5 || lo.total !== 3 || lo.waitingMax !== 3 || lo.calls !== 0 || T.calls.everySeconds !== 3 || T.calls.load !== 2 || ty.waitingAtFull !== ty.calls * T.calls.load) bad.supply++;
		// Round 1: the slowest player is the assist alone, one swallow in
		// 3 + 3 s at most - still faster than the hand-on of one in 15 s, and
		// the supply brings them faster than that. Round 2: the whole supply
		// is under the capacity. A supply between the two is refused.
		const slowest = 1 / (C.assistAfterSeconds + Math.max(...C.swallowSeconds));
		const handOn = 1 / C.handOnEverySeconds;
		if (!(slowest > handOn) || !(1 / ty.everySeconds > slowest) || !(lo.total < C.capacity) || !supplyFills('typical') || supplyFills('low')) bad.inequality++;
		// The full cell: 2-4 red-cell widths (F-238 (3), F-084); sizes rise and
		// mobility falls with every load; every swallow under UI-67's 5 s.
		const widths = C.diameterByLoadUm[C.capacity] / RED_DIAMETER_UM.mode;
		for (let l = 1; l <= C.capacity; l++) if (!(C.diameterByLoadUm[l] > C.diameterByLoadUm[l - 1]) || !(C.mobility[l] < C.mobility[l - 1])) bad.cell++;
		if (!(widths >= 2 && widths <= 4) || !(C.rollUmPerS >= 5 && C.rollUmPerS <= 50) || Math.max(...C.swallowSeconds) > 5 || Math.abs(whiteMobility(2.5) - 0.5) > eps || Math.abs(whiteDiameterUm(0.5) - 9.5) > eps || whiteMobility(9) !== 0.1 || whiteDiameterUm(-1) !== 8) bad.cell++;
		const g = createWhiteGame().geometry;
		if (g.seams.length !== 3 || Math.abs(g.x1 - g.x0 - T.block.widthUm * T.block.scale) > eps || !(g.floorY - g.liningY > 2 * g.radiusFull) || !(g.bandY[0] > g.liningY) || !(g.startX < g.seams[1])) bad.block++;
		// No key, state or event is a word of a score or of a verdict.
		const game = createWhiteGame();
		const words = [...Object.keys(game.out), ...Object.keys(game.out.facts), ...Object.keys(game.out.calls), ...Object.keys(E), ...Object.keys(D), ...Object.keys(CALLED), ...WHITE_STATES, ...Object.keys(T), ...Object.keys(C), ...Object.keys(ty)].flatMap((w) => (w === w.toUpperCase() ? w.split('_') : w.split(/(?=[A-Z])/)).map((p) => p.toLowerCase()));
		const judging = /^(score|scores|point|points|reward|bonus|star|stars|win|won|lose|lost|fail|failed|over|dead|die|died|good|bad|best|worst|wrong|right|fault|blame|fast|slow)$/;
		if (T.byTokensRemoved.join() !== 'typical,less1,less2,low,lowest' || T.byTokensRemoved.some((n) => !T.supply[n]) || T.supply.less1.everySeconds !== 3.5 || T.supply.less1.calls !== 2 || T.supply.less2.atStart !== 2 || T.supply.less2.everySeconds !== 5 || T.supply.less2.calls !== 1 || T.supply.lowest.total !== 2 || T.supply.lowest.everySeconds !== 6) bad.supply++;
		const hit = words.filter((w) => judging.test(w));
		if (hit.length) bad.words++;
		let refused = 0;
		const between = { atStart: 3, everySeconds: 2.5, total: 8, waitingMax: 8, waitingAtFull: 0, calls: 0 };
		for (const call of [() => createWhiteGame({ supply: 'high' }), () => createWhiteGame({ supply: between }), () => supplyFills(Object.assign({}, between, { total: 5 })), () => createWhiteGame({ block: { seamsUm: [] } }), () => createWhiteGame({ block: { depthUm: 20 } })]) {
			try {
				call();
			} catch {
				refused++;
			}
		}
		add('table', Object.values(bad).every((v) => v === 0) && refused === 5, { bad, swallowsPerSecond: { slowestPlayer: r2(slowest), handOn: r2(handOn), typicalArrives: r2(1 / ty.everySeconds) }, lowTotal: lo.total, capacity: C.capacity, fullRedWidths: r2(widths), seamsMm: g.seams.map((x) => r2(x * 1000)), judging: hit, refused }, 'white cell game: the table holds bio\'s numbers (review 2026-12-12 hands-phase2 1.2-1.4: 8 um, roll 15 um/s, entry at a squeeze of 0.3 in 3 s, swallow at 0.5 in 1.2 / 1.5 / 1.9 / 2.4 / 3.0 s, capacity 5, diameters 8 / 11 / 14 / 17 / 20 / 23.4 um, mobility 1 / 0.8 / 0.6 / 0.4 / 0.25 / 0.1, hand-on every 15 s, assist after 3 s; typical 3 at the start, one every 2.5 s, no limit, 10 in view, 6 at FULL, 3 called; low 1 at the start, one every 5 s, 3 in all) and its two inequalities (F-238 (5)): the slowest possible player, the assist alone (one swallow in 6 s), outruns the hand-on (one in 15 s), and the low supply (3) is under the capacity (5); a supply between the two is refused; the full cell is 3 red-cell widths (F-084: no number on screen); no key, state or event is a word of a score or a verdict');
	}

	/* ---- the supply decides the ending: typical ---- */
	const typicalRows = ['perfect', 'clumsy', 'idle', 'away', 'runner'].map((kind) => round('typical', kind));
	{
		const bad = { notFilled: 0, order: 0, left: 0, called: 0, late: 0, stays: 0, waiting: 0, tick: 0, facts: 0 };
		const [perfect, clumsy, idle, away, runner] = typicalRows;
		for (const q of typicalRows) {
			if (q.state !== 'FILLED' || !q.done || q.load !== C.capacity || q.states !== 'ROLLING > ON_LINING > ENTERING > IN_WALL > FILLED') bad.notFilled++;
			// Never back into the blood in round 1, whatever the hand does.
			if (q.canLeaveFrames || q.ev & (E.keepingUp | E.leaving | E.left)) bad.left++;
			if (q.called !== 3 || q.calledIn !== 3 || q.callLoads.join() !== '2,2,2' || !(q.ev & E.called) || !(q.ev & E.done) || !(q.ev & E.rests)) bad.called++;
			// It rests: off the glove, no follow, three red-cell widths.
			if (q.follow !== 0 || q.taken || Math.abs(q.size - C.diameterByLoadUm[5] / C.diameterUm) > 1e-6) bad.stays++;
			if (q.maxWaiting > T.supply.typical.waitingMax || q.facts.swallowed !== q.facts.byHand + q.facts.byItself || q.facts.swallowed !== C.capacity + q.facts.handedOn) bad.waiting++;
			// One strength for every tick (bio 1.5).
			if (q.hapticKinds.length !== 1 || q.hapticKinds[0] !== T.haptic.tick) bad.tick++;
		}
		// A quick hand only fills SOONER; the assist alone is the slowest, and
		// a hand that keeps the cell away from every droplet is no slower.
		const wall = (q) => q.facts.filledAt - q.facts.enteredAt;
		if (!(wall(perfect) < wall(clumsy) && wall(clumsy) <= wall(idle) && wall(away) <= wall(idle) + 0.1 && wall(runner) <= wall(idle) + 0.1)) bad.order++;
		if (wall(idle) > 60 || wall(perfect) > 35 || idle.facts.byHand !== 0 || away.facts.byHand !== 0 || !(perfect.facts.byHand >= 4) || !(runner.facts.leaveTries > 3)) bad.late++;
		if (clumsy.facts.seamSlides !== 1 || clumsy.facts.pauses !== 2 || perfect.facts.seamSlides !== 0 || perfect.facts.pauses !== 0 || perfect.facts.seamTries !== 1) bad.facts++;
		// The other supplies without limit (H9, bio 4.3: one or two tokens
		// removed): they fill too, for the quick and for the idle hand - never
		// sooner than round 1 - and call fewer cells.
		const fewer = {};
		let lastQuick = wall(perfect);
		let lastIdle = wall(idle);
		for (const name of ['less1', 'less2']) {
			const quick = round(name, 'perfect');
			const still = round(name, 'idle');
			const calls = T.supply[name].calls;
			for (const q of [quick, still]) if (q.state !== 'FILLED' || !q.done || q.load !== C.capacity || q.called !== calls || q.calledIn !== calls || q.canLeaveFrames) bad.notFilled++;
			if (!supplyFills(name) || wall(quick) < lastQuick - 0.1 || wall(still) < lastIdle - 0.1 || !(wall(quick) < wall(still)) || wall(still) > 90) bad.order++;
			lastQuick = wall(quick);
			lastIdle = wall(still);
			fewer[name] = { quick: r2(wall(quick)), idle: r2(wall(still)), called: calls };
		}
		add('typical', Object.values(bad).every((v) => v === 0), { bad, secondsInWallToFull: { perfect: r2(wall(perfect)), clumsy: r2(wall(clumsy)), idle: r2(wall(idle)), away: r2(wall(away)), runner: r2(wall(runner)) }, byHand: { perfect: perfect.facts.byHand, clumsy: clumsy.facts.byHand, idle: idle.facts.byHand, away: away.facts.byHand, runner: runner.facts.byHand }, byItself: { perfect: perfect.facts.byItself, clumsy: clumsy.facts.byItself, idle: idle.facts.byItself, away: away.facts.byItself, runner: runner.facts.byItself }, handedOn: { perfect: perfect.facts.handedOn, clumsy: clumsy.facts.handedOn, idle: idle.facts.handedOn }, leaveTries: runner.facts.leaveTries, fewerTokens: fewer, doneAtSeconds: { perfect: r2(perfect.facts.doneAt), idle: r2(idle.facts.doneAt) }, states: perfect.states }, 'white cell, TYPICAL supply (round 1): a perfect hand, a clumsy one (drags the cell off its seam, lets go twice in the lining, aims beside the droplets, squeezes by the clock), one that does nothing in the wall, one that keeps the cell away from the droplets and one that only tries to leave ALL end FILLED at load 5 - the cell never gets back to the blood (every try is counted, nothing happens), it rests off the glove at three red-cell widths and its three called cells settle at load 2; the quick hand only fills SOONER (inside 35 s), the hand that does nothing is the slowest and inside 60 s, and no hand is slower than that; swallowed = 5 + handed on; never more than 10 droplets wait; every tick has one strength; the supplies with one and with two tokens removed (bio 4.3) fill as well, for the quick and for the idle hand, never sooner than round 1, and call 2 and 1 cells (F-238 (5), F-074; bio 1.3, 1.5)');
	}

	/* ---- the supply decides the ending: low ---- */
	const lowRows = ['perfect', 'clumsy', 'stays', 'idle', 'away'].map((kind) => round('low', kind));
	{
		const bad = { filled: 0, ceiling: 0, keepUp: 0, left: 0, idle: 0, stays: 0 };
		const [perfect, clumsy, stays, idle, away] = lowRows;
		for (const q of lowRows) {
			// Whatever the hand does, the cell never fills and calls nobody.
			if (/FILLED/.test(q.states) || q.ev & (E.filled | E.called | E.rests) || q.called) bad.filled++;
			if (!(q.maxLoad <= T.supply.low.total) || q.maxWaiting > T.supply.low.waitingMax || q.facts.swallowed !== T.supply.low.total) bad.ceiling++;
			// The exit is offered to every hand: no droplet left, load 2 or less.
			if (!(q.facts.keptUpAt > 0) || !(q.ev & E.keepingUp) || q.waiting !== 0 || q.load > T.exitLoad) bad.keepUp++;
		}
		for (const q of [perfect, clumsy, away]) if (q.state !== 'LEFT' || !q.done || !(q.facts.leftAt > q.facts.keptUpAt) || q.facts.seamOut < 0 || q.states !== 'ROLLING > ON_LINING > ENTERING > IN_WALL > KEEPING_UP > LEAVING > LEFT' || q.facts.doneAt !== q.facts.leftAt) bad.left++;
		const kept = (q) => q.facts.keptUpAt - q.facts.enteredAt;
		if (!(kept(perfect) <= kept(idle)) || kept(idle) > 30 || kept(perfect) < 10) bad.keepUp++;
		// Hands that stay or do nothing: the exit stays offered; nothing ends
		// by itself, and the cell hands on what it holds.
		for (const q of [stays, idle]) if (q.state !== 'KEEPING_UP' || q.done || q.load !== 0 || q.facts.handedOn !== 3) bad.stays++;
		if (idle.facts.byHand !== 0 || idle.facts.byItself !== 3 || away.facts.byHand !== 0) bad.idle++;
		// Four tokens removed (bio 4.3): 2 droplets in all - the same ending.
		const least = ['perfect', 'idle'].map((kind) => round('lowest', kind));
		for (const q of least) if (supplyFills('lowest') || /FILLED/.test(q.states) || q.maxLoad > 2 || q.facts.swallowed !== 2 || !(q.facts.keptUpAt > 0) || q.called) bad.ceiling++;
		if (least[0].state !== 'LEFT' || least[1].state !== 'KEEPING_UP') bad.left++;
		add('low', Object.values(bad).every((v) => v === 0), { bad, exitOfferedAfterSecondsInWall: { perfect: r2(kept(perfect)), clumsy: r2(kept(clumsy)), idle: r2(kept(idle)), away: r2(kept(away)) }, maxLoad: { perfect: perfect.maxLoad, clumsy: clumsy.maxLoad, stays: stays.maxLoad, idle: idle.maxLoad }, leftAtSeconds: { perfect: r2(perfect.facts.leftAt), clumsy: r2(clumsy.facts.leftAt) }, states: perfect.states }, 'white cell, LOW supply (round 2): no hand fills the cell - the load never passes 3 (the whole supply), nothing is called; for a perfect hand, a clumsy one, one that stays, one that does nothing and one that keeps away the exit is offered once no droplet is left and the load is 2 or less (inside 30 s in the wall); the perfect, the clumsy and the keeping-away hand then take the cell out through a seam to LEFT; a hand that stays keeps the offer and the cell hands on what it holds; the supply with four tokens removed (2 in all, bio 4.3) ends the same way (F-238 (5); bio 1.3)');
	}

	/* ---- the lining: only at a seam, never a tear; the others' route ---- */
	{
		const bad = { through: 0, offSeam: 0, notClosed: 0, slide: 0, pause: 0, reverse: 0, untaken: 0, patch: 0, dropSeam: 0, dropSurface: 0, calledRoute: 0, calledRise: 0, passageS: 0, leave: 0 };
		const g0 = createWhiteGame().geometry;
		// Before it has stopped the cell cannot be taken; untaken it never moves
		// off its seam and no squeeze counts.
		{
			const game = createWhiteGame();
			let o = game.out;
			for (let i = 0; i < 90; i++) o = game.update(1 / 90, 0, 0, 1, false);
			if (o.state !== 'ROLLING' || o.taken || o.takeable || o.labelKey !== 'realSpeed') bad.untaken++;
			for (let i = 0; i < 90 * 5; i++) o = game.update(1 / 90, NaN, NaN, 1, false);
			if (o.state !== 'ON_LINING' || o.taken || !o.takeable || o.x !== g0.seams[1] || o.facts.seamTries !== 0) bad.untaken++;
			// The take itself (the same finger) is not a squeeze.
			for (let i = 0; i < 90 * 3; i++) o = game.update(1 / 90, o.x, o.y, 1, false);
			if (o.state !== 'ON_LINING' || !o.taken || o.facts.seamTries !== 0 || o.labelKey !== 'shortened' || Math.abs(o.flat - C.flatten) > eps) bad.untaken++;
		}
		// A squeeze at every place of the patch's surface: the cell first
		// slides onto the nearest seam, and passes there and nowhere else.
		let slides = 0;
		for (let k = 0; k <= 60; k++) {
			const game = createWhiteGame({ seed: k });
			const x = g0.x0 - 0.01 + ((g0.x1 - g0.x0 + 0.02) * k) / 60;
			let o = game.out;
			for (let i = 0; i < 90 * 4; i++) o = game.update(1 / 90, NaN, NaN, 0, false);
			for (let i = 0; i < 90 * 9; i++) o = game.update(1 / 90, x, -0.05, 0, false);
			// Along the surface only: never lifted into the blood, never off the patch.
			if (o.y !== -o.radius || o.x < g0.patch[0] + o.radius - eps || o.x > g0.patch[1] - o.radius + eps || o.state !== 'ON_LINING') bad.patch++;
			const at = o.x;
			const want = g0.seams.reduce((a, sx) => (Math.abs(sx - at) < Math.abs(a - at) ? sx : a), g0.seams[0]);
			let entered = NaN;
			for (let i = 0; i < 90 * 8 && o.state !== 'IN_WALL'; i++) {
				o = game.update(1 / 90, x, 0.02, 1, false);
				if (o.state === 'ENTERING' && Number.isNaN(entered)) entered = o.x;
				if (o.state === 'ON_LINING' && o.y !== -o.radius) bad.through++;
			}
			if (o.state !== 'IN_WALL' || !(Math.abs(entered - want) < eps) || Math.abs(o.x - want) > eps) bad.slide++;
			if (o.facts.seamSlides) slides++;
		}
		// Whole rounds, every frame: a cell's body is inside the lining only
		// during a passage and only at a seam's own x; every seam is shut when
		// no cell is in it; a droplet never comes through a seam and is never
		// on the lining's surface; a called cell comes from the blood side at
		// the patch, passes at its seam and never rises again.
		const watch = (o, g, mem) => {
			const inBand = o.y > -o.radius + 1e-12 && o.y < g.liningY + o.radius - 1e-12;
			const passing = o.state === 'ENTERING' || o.state === 'LEAVING';
			if (inBand && !passing) bad.through++;
			if (inBand && Math.abs(o.x - g.seams[o.seam]) > 1e-12) bad.offSeam++;
			if (!passing && o.seamOpen !== 0) bad.notClosed++;
			if ((o.state === 'IN_WALL' || o.state === 'KEEPING_UP' || o.state === 'FILLED') && o.y < g.liningY + o.radius - 1e-12) bad.through++;
			let open = 0;
			for (let i = 0; i < g.seams.length; i++) if (o.seamsOpen[i] > 1e-6) open++;
			let passers = passing && o.through > 0 && o.through < 1 ? 1 : 0;
			for (let c = 0; c < o.calls.count; c++) {
				const st = o.calls.state[c];
				const was = mem.state[c];
				if (st < was) bad.calledRoute++;
				if (st === CALLED.passing && o.calls.through[c] > 0 && o.calls.through[c] < 1) passers++;
				if (st === CALLED.rolling && (Math.abs(o.calls.y[c] + g.radius) > 1e-7 || o.calls.x[c] < g.patch[0] || o.calls.x[c] > g.seams[o.calls.seam[c]] + 1e-7)) bad.calledRoute++;
				if (st === CALLED.passing && Math.abs(o.calls.x[c] - g.seams[o.calls.seam[c]]) > 1e-7) bad.calledRoute++;
				if (st >= CALLED.inWall && o.calls.y[c] < g.liningY + o.calls.radius[c] - 1e-7) bad.calledRise++;
				if (st !== CALLED.none && was === CALLED.none && st !== CALLED.rolling) bad.calledRoute++;
				mem.state[c] = st;
			}
			if (open > passers) bad.notClosed++;
			for (let k = 0; k < o.drops.count; k++) {
				const st = o.drops.state[k];
				if (st === D.none) continue;
				if (o.drops.y[k] < g.liningY + g.dropRadius - 1e-7) bad.dropSurface++;
				if (st === D.arriving && o.drops.level[k] < 0.02 && g.joins.some((sx) => Math.abs(o.drops.x[k] - sx) < (T.droplet.seamKeepUm - 0.05) * g.scale)) bad.dropSeam++;
			}
		};
		for (const [supply, kind] of [['typical', 'perfect'], ['typical', 'clumsy'], ['typical', 'runner'], ['low', 'perfect'], ['low', 'clumsy']]) {
			const game = createWhiteGame({ supply });
			const mem = { state: [0, 0, 0] };
			play(game, makeHand(kind), 150, 90, (o) => watch(o, game.geometry, mem));
			if (supply === 'typical' && (mem.state.join() !== '4,4,4' || game.out.calls.load.join() !== '2,2,2')) bad.calledRoute++;
			if (supply === 'low' && mem.state.join() !== '0,0,0') bad.calledRoute++;
		}
		// The passage: 3 s of squeeze in all; letting go pauses it for as long
		// as the finger is away and it never runs back.
		{
			const game = createWhiteGame();
			let o = game.out;
			for (let i = 0; i < 90 * 4; i++) o = game.update(1 / 90, NaN, NaN, 0, false);
			for (let i = 0; i < 3; i++) o = game.update(1 / 90, o.x, o.y, 0, false);
			let squeezed = 0;
			let last = 0;
			for (let i = 0; i < 90 * 60 && o.state !== 'IN_WALL'; i++) {
				const sq = i % 180 < 45 ? 0.31 : 0.29;
				const was = o.state;
				o = game.update(1 / 90, o.x, o.y, sq, false);
				if (was === 'ENTERING' && sq >= C.enterAt) squeezed++;
				if (o.through < last - eps) bad.reverse++;
				if (was === 'ENTERING' && sq < C.enterAt && Math.abs(o.through - last) > eps) bad.pause++;
				last = o.through;
			}
			if (o.state !== 'IN_WALL' || Math.abs(squeezed / 90 - C.enterSeconds) > 0.03 || o.facts.pauses < 5) bad.passageS++;
		}
		// Leaving: only when the exit is offered, only from the lining's
		// underside, and out through a seam.
		{
			const game = createWhiteGame({ supply: 'low' });
			play(game, makeHand('stays'), 200, 90, null, (o) => o.canLeave);
			let o = game.out;
			const mid = (game.geometry.seams[0] + game.geometry.seams[1]) / 2;
			// Deep in the wall a squeeze opens nothing.
			for (let i = 0; i < 90 * 8; i++) o = game.update(1 / 90, mid, game.geometry.floorY, i > 600 ? 1 : 0, false);
			if (o.state !== 'KEEPING_UP') bad.leave++;
			for (let i = 0; i < 90 * 6; i++) o = game.update(1 / 90, mid, 0, 0, false);
			for (let i = 0; i < 90 * 12 && o.state !== 'LEFT'; i++) {
				o = game.update(1 / 90, mid, 0, 1, false);
				if (o.state === 'LEAVING' && Math.abs(o.x - game.geometry.seams[o.seam]) > 1e-12) bad.leave++;
			}
			if (o.state !== 'LEFT' || o.y !== -o.radius || o.taken || !o.done) bad.leave++;
		}
		add('lining', Object.values(bad).every((v) => v === 0) && slides > 40, { bad, squeezesAlongThePatch: 61, slidOntoTheNearestSeam: slides }, 'white cell at the lining: before it has stopped at its seam the cell cannot be taken, and the take is not a squeeze; taken, it moves along the patch\'s surface only (never lifted into the blood, never off the patch); from 61 places a squeeze first slides it onto the NEAREST seam and it passes there and nowhere else - the passage takes 3 s of squeeze in all, pauses while the finger is away and never runs back; on every frame of five whole rounds a cell\'s body is inside the lining only during a passage and only at a seam\'s own x, and every seam is shut when no cell is in it (never through a cell, never a tear: F-158, F-238 (1), F-070); droplets come down from under a lining cell, never at a seam and never on the surface (F-215); each called cell appears on the lining at the patch, rolls to its seam, passes there by itself, never rises again and ends at load 2 (F-073 M-1); the way out exists only when the exit is offered, from the lining\'s underside, through a seam');
	}

	/* ---- bounds, determinism, Calm, skip, reset ---- */
	{
		const bad = { range: 0, notFinite: 0, drops: 0, jump: 0, twin: 0, seedSame: 0, hz: 0, calm: 0, calmTwin: 0, skip: 0, reset: 0, roundTwo: 0 };
		// A restless seeded hand, both supplies, 240 s each.
		const trace = (supply, seed, hz, calmAt) => {
			const game = createWhiteGame({ supply, seed });
			const g = game.geometry;
			const r = rnd(seed * 7919 + 1);
			const rc = rnd(seed + 5);
			let hx = 0;
			let hy = 0;
			let sq = 0;
			let hold = 0;
			const sum = [];
			let px = game.out.x;
			let py = game.out.y;
			const top = Math.max(C.rollUmPerS, C.crawlUmPerS, ((T.block.liningUm + C.diameterByLoadUm[5]) * 1.6) / C.enterSeconds) * g.scale;
			const n = 240 * hz;
			for (let i = 1; i <= n; i++) {
				if (hold-- <= 0) {
					hold = Math.floor(r() * hz * 1.5);
					hx = r() < 0.1 ? NaN : g.x0 - 0.02 + (g.x1 - g.x0 + 0.04) * r();
					hy = -0.02 + (g.floorY + 0.04) * r();
					sq = r() < 0.4 ? 0 : r();
				}
				if (calmAt && i === calmAt) {
					// 200 calm frames in the middle: nothing may move or count.
					const was = game.status();
					let o = game.out;
					for (let k = 0; k < 200; k++) {
						o = game.update(1 / hz, rc() * 0.3, rc() * 0.2, rc(), true);
						if (!o.calm || o.events !== 0 || o.haptic !== 0) bad.calm++;
					}
					const after = game.status();
					after.calm = was.calm = false;
					was.events = was.haptic = 0;
					if (JSON.stringify(after) !== JSON.stringify(was)) bad.calm++;
				}
				const o = game.update(1 / hz, hx, hy, sq, false);
				const nums = [o.x, o.y, o.radius, o.size, o.fill, o.follow, o.roll, o.flat, o.through, o.seamOpen, o.engulf, o.haptic, o.callRing, o.facts.seconds, o.facts.wallSeconds];
				for (const v of nums) if (!Number.isFinite(v)) bad.notFinite++;
				const inWall = o.state === 'IN_WALL' || o.state === 'KEEPING_UP' || o.state === 'FILLED';
				if (o.fill < 0 || o.fill > 1 || o.follow < 0 || o.follow > 1 || (o.haptic !== 0 && o.haptic !== T.haptic.tick) || o.engulf < 0 || o.engulf > 1 || o.through < 0 || o.through > 1 || o.seamOpen < 0 || o.seamOpen > 1 || o.callRing < 0 || o.callRing > 1 || o.flat < C.flatten - eps || o.flat > 1 || o.radius < g.radius - eps || o.radius > g.radiusFull + eps || o.x < g.x0 + g.radius - eps || o.x > g.x1 - g.radius + eps || o.called < o.calledIn || o.called > g.calls || o.load < 0 || o.load > C.capacity || o.waiting > T.supply[supply].waitingMax) bad.range++;
				if (inWall && (o.y > g.floorY - o.radius + eps || o.y < g.liningY + o.radius - eps || o.x < g.x0 + o.radius - eps || o.x > g.x1 - o.radius + eps)) bad.range++;
				// The cell never jumps: at most its fastest speed, a little more
				// while it grows against an edge.
				if (Math.hypot(o.x - px, o.y - py) > top / hz + 1e-7) bad.jump++;
				px = o.x;
				py = o.y;
				let used = 0;
				for (let k = 0; k < o.drops.count; k++) {
					const stt = o.drops.state[k];
					if (stt === D.none) continue;
					used++;
					if (o.drops.level[k] < 0 || o.drops.level[k] > 1 || o.drops.x[k] < g.x0 - eps || o.drops.x[k] > g.x1 + eps || !Number.isFinite(o.drops.y[k])) bad.drops++;
					// A droplet that waits lies in its band, under the lining.
					if (stt === D.waiting && (o.drops.y[k] < g.bandY[0] - 1e-7 || o.drops.y[k] > g.bandY[1] + 1e-7)) bad.drops++;
				}
				if (used > T.droplet.slots) bad.drops++;
				if (i % hz === 0) sum.push(o.state, r2(o.x * 1000), r2(o.y * 1000), r2(o.fill), o.waiting, o.facts.swallowed, o.facts.seamTries, o.called);
			}
			return { key: sum.join(), end: game.status() };
		};
		const numbers = {};
		for (const supply of ['typical', 'low']) {
			const a = trace(supply, 11, 90, 0);
			const b = trace(supply, 11, 90, 0);
			const c = trace(supply, 12, 90, 0);
			const d = trace(supply, 11, 90, 4000);
			// The same seed and the same hand: the same round, frame for frame;
			// another seed: other places; Calm in the middle changes nothing.
			if (a.key !== b.key || JSON.stringify(a.end) !== JSON.stringify(b.end)) bad.twin++;
			if (a.key === c.key) bad.seedSame++;
			if (a.key !== d.key) bad.calmTwin++;
			numbers[supply] = { state: a.end.state, load: a.end.load, swallowed: a.end.facts.swallowed, byHand: a.end.facts.byHand, seamTries: a.end.facts.seamTries, pauses: a.end.facts.pauses };
		}
		// 72 and 90 frames a second: the same ending at about the same time.
		for (const supply of ['typical', 'low']) {
			const ends = [72, 90].map((hz) => round(supply, 'idle', 200, hz));
			const key = supply === 'typical' ? 'filledAt' : 'keptUpAt';
			if (ends[0].state !== ends[1].state || ends[0].states !== ends[1].states || Math.abs(ends[0].facts[key] - ends[1].facts[key]) > 0.5) bad.hz++;
			numbers[`${supply}At72and90`] = ends.map((q) => r2(q.facts[key]));
		}
		// Skip: the round's end state from anywhere; reset: a fresh round.
		for (const supply of ['typical', 'low'])
			for (const after of [0, 2, 6, 9, 20, 60]) {
				const game = createWhiteGame({ supply });
				play(game, makeHand('perfect'), after, 90);
				game.skip();
				const o = game.status();
				const g = game.geometry;
				if (!o.done || !o.facts.skipped || o.events !== 0 || o.seamOpen !== 0 || o.engulf !== 0 || o.taken || o.takeable) bad.skip++;
				if (supply === 'typical' && (o.state !== 'FILLED' || o.load !== 5 || o.fill !== 1 || o.called !== 3 || o.calledIn !== 3 || o.y < g.liningY + o.radius - eps || o.y > g.floorY - o.radius + eps || o.follow !== 0 || o.waiting !== T.supply.typical.waitingAtFull || o.calls.load.join() !== '2,2,2')) bad.skip++;
				if (supply === 'low' && (o.state !== 'LEFT' || o.fill !== 0 || o.y !== -o.radius || o.called !== 0 || o.waiting !== 0)) bad.skip++;
				// Nothing ends twice and the cell stays where it rests.
				for (let i = 0; i < 900; i++) game.update(1 / 90, 0.1, 0.1, i % 2, false);
				const later = game.status();
				if (later.state !== o.state || later.x !== o.x || later.y !== o.y || later.load !== o.load || !later.done || later.facts.swallowed !== o.facts.swallowed) bad.skip++;
				game.reset();
				const fresh = game.status();
				const first = createWhiteGame({ supply }).status();
				if (JSON.stringify(fresh) !== JSON.stringify(first) || fresh.state !== 'ROLLING' || fresh.facts.skipped) bad.reset++;
			}
		// Round 2 on the same game: reset({ supply: 'low' }) is a low round.
		{
			const game = createWhiteGame({ supply: 'typical' });
			play(game, makeHand('perfect'), 120, 90);
			const one = game.status();
			game.reset({ supply: 'low' });
			const fresh = JSON.stringify(game.status());
			play(game, makeHand('perfect'), 120, 90);
			const two = game.status();
			if (one.state !== 'FILLED' || two.state !== 'LEFT' || two.supply !== 'low' || fresh !== JSON.stringify(createWhiteGame({ supply: 'low' }).status())) bad.roundTwo++;
		}
		add('bounds', Object.values(bad).every((v) => v === 0), { bad, numbers }, 'white cell game, a restless seeded hand for 240 s on both supplies (the glove on and off the cell): every output finite and inside its range (fill, follow 0..1; the haptic 0 or the one tick; the radius between the fresh and the full cell\'s; the cell inside the block and, in the wall, between the lining and the window\'s bottom; every waiting droplet in its band; never more droplets than the supply shows or than there are slots), the cell never jumps; the same seed and hand give the same round frame for frame, another seed other droplets; 200 Calm frames change nothing and the round goes on as if they had not been; 72 and 90 frames a second end the same way within half a second; skip() gives the round\'s end state from anywhere (typical: FILLED and resting with its three settled cells and six droplets waiting; low: LEFT, no droplet) and nothing happens after it; reset() is a fresh round and reset({ supply: \'low\' }) is round 2');
	}

	const list = Object.values(rows);
	return { pass: list.every((r) => r.pass), rows, numbers: { table: WHITE_GAME, typical: typicalRows, low: lowRows, rows: list.map((r) => ({ key: r.key, pass: r.pass })) } };
}
