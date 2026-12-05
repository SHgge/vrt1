/**
 * @file The white-cell task of S2-04: one scripted monocyte rolls over the
 * streak, stops, squeezes in, swallows four droplets, stays; three more
 * arrive and one macrophage divides (owner: hemodynamics-sim-engineer;
 * S1 F.2 "Monocyte to foam cell"; F-062, F-063, F-073, F-074, F-076,
 * F-084, F-153).
 *
 * CPU, a handful of instances (PERF_BUDGET D.3: at most 100 CPU-moved in
 * Scene 2). Kind 2 of S1 A.1: order from the rows, every duration
 * authored (params MONOCYTE). The clock label FOLLOWS THE STATE (A-11):
 * only ROLLING is at real speed; from ARRESTED on, "shortened".
 *
 * Two frames:
 *   world  the artery frame of the flow group (s along the stream, y above
 *          the lining, a ahead): ROLLING, ARRESTED
 *   block  the lifted cell block (form (b) of UI-17; placed by the lesson,
 *          front about 3 m from the eye): origin at the centre of its top
 *          (the lining), x along the stream, y up, z towards the student;
 *          the cut face at z = BLOCK_FACE_Z.
 *          ENTERING (flattened on the lining from the first frame; held
 *          there while the fade-in clears, MONOCYTE.enterFadeClearSeconds,
 *          and then in full view, enterHoldSeconds; then the cell squeezes in
 *          through it at the top edge of the cut face, centre on the
 *          lining at the greatest squeeze, and sinks to its place: QA M-2,
 *          bio fix1 m-1; the block
 *          is drawn from the very call of goIn() / skip(), so the lesson's
 *          world fade swaps it in), MACROPHAGE, ENGULFING, STUCK_WAIT,
 *          STUCK; the droplets and the followers.
 *
 * Transitions the lesson may call (all return false when they do not
 * apply, none allocates):
 *   start()       FLOWING -> ROLLING
 *   goIn()        ARRESTED -> ENTERING (block frame from this call on)
 *   swallow(i)    MACROPHAGE -> ENGULFING
 *   leave()       STUCK_WAIT -> STUCK: the followers arrive and one
 *                 macrophage divides (about 5.5 s; followersDone())
 *   skip()        the rest of the sequence in about 6 s; from FLOWING,
 *                 ROLLING or ARRESTED it enters ENTERING AT ONCE (block
 *                 frame from this call on: wrap it in the world fade)
 *   finish()      ANY state -> DONE (idempotent; nothing drawn, flow back)
 *   reset()       ANY state -> FLOWING, a fresh task (scene restart)
 */
import { MAX_STEP_SECONDS, MONOCYTE, SCENE_M_PER_UM, STREAK } from './params.js';
import { smooth01 } from './flow.js';

export const MONOCYTE_STATES = Object.freeze([
	'FLOWING',
	'ROLLING',
	'ARRESTED',
	'ENTERING',
	'MACROPHAGE',
	'ENGULFING',
	'STUCK_WAIT',
	'STUCK',
	'DONE',
]);

const LABEL_OF = {
	FLOWING: null,
	ROLLING: 'realSpeed',
	ARRESTED: 'shortened',
	ENTERING: 'shortened',
	MACROPHAGE: 'shortened',
	ENGULFING: 'shortened',
	STUCK_WAIT: 'shortened',
	STUCK: 'shortened',
	DONE: null,
};

const R_START = (MONOCYTE.diameterUm * SCENE_M_PER_UM) / 2; // 0.08 m
const R_FOAM = (MONOCYTE.foamDiameterUm * SCENE_M_PER_UM) / 2; // 0.234 m
const DROPLET_TOTAL = MONOCYTE.droplets.reduce((a, b) => a + b, 0); // 12
/** ENTERING: still and flattened on the lining this long after the swap
 *  (the fade-in clears, then the visible hold; real seconds). 1.05 s. */
const ENTER_HOLD = MONOCYTE.enterFadeClearSeconds + MONOCYTE.enterHoldSeconds;
/** The followers' arrival and the division (STUCK): 4 steps of 1 s + 1.5 s. */
const FOLLOW_SECONDS = 4 * 1.0 + 1.5;
/** "Skip step": ONE factor on every authored duration after the hold, so
 *  that hold + scaled rest = MONOCYTE.skipSeconds (6 s): (6 - 1.05) /
 *  (3 + 11.4 + 5.5) = 0.249. */
const SKIP_SCALE =
	(MONOCYTE.skipSeconds - ENTER_HOLD) /
	(MONOCYTE.enterSeconds + MONOCYTE.engulfSeconds.reduce((a, b) => a + b, 0) + FOLLOW_SECONDS);
/** The block's cut face (src/bio createLiftedBlock 'cell': 0.8 m thick,
 *  cut face at z = +0.4; lesion-meshes.js checks it). The cells and the
 *  droplets of the block sit ON it, so the opaque block never hides them. */
export const BLOCK_FACE_Z = 0.4;
/** Where the hero sits on the face (x, y; z = the face, the drawing puts
 *  each cell a third of its size in front of it), the followers' places
 *  and where the droplets wait (block frame, m; authored). */
const HERO_AT = [0, -0.45, BLOCK_FACE_Z];
const FOLLOWER_AT = [
	[-0.5, -0.22, BLOCK_FACE_Z],
	[0.52, -0.28, BLOCK_FACE_Z],
	[0.32, -0.82, BLOCK_FACE_Z],
];

/** Droplet places round the hero on the cut face (block frame; centre on
 *  the face: half of each droplet shows), deterministic. */
function dropletPlace(i, out, k) {
	const t = i * 2.399963; // golden angle
	const r = 0.42 + 0.08 * ((i * 7) % 3);
	out[k] = HERO_AT[0] + r * Math.cos(t);
	out[k + 1] = HERO_AT[1] + r * 0.6 * Math.sin(t);
	out[k + 2] = BLOCK_FACE_Z;
}

/**
 * @param {{ s0?: number, a?: number }} [options] start of the roll along
 *   the stream (m) and its arc ahead of the seat (default: over the
 *   streak, params STREAK)
 */
export function createMonocyteTask(options = {}) {
	const s0 = options.s0 !== undefined ? options.s0 : -0.9;
	const a = options.a !== undefined ? options.a : STREAK.a;
	const drop = new Float32Array(3 * DROPLET_TOTAL);
	for (let i = 0; i < DROPLET_TOTAL; i++) dropletPlace(i, drop, 3 * i);
	const state = {
		state: 'FLOWING',
		stateT: 0,
		labelKey: null,
		/** Flow must be hidden: the close-up at real speed and the block
		 *  (S1 B.4: free cells would move at hundreds of m/s; F-149). */
		flowHidden: false,
		/** Hero in the world frame: s, height of its centre above the
		 *  lining (negative = inside the wall), a; flattening 1 = round. */
		s: s0,
		y: R_START,
		a,
		flatten: 1,
		/** Hero in the block frame. */
		block: Float32Array.from(HERO_AT),
		radius: R_START,
		yellow: 0,
		swallowed: 0,
		/** Droplets: arrived (visible) count, and progress of the one being
		 *  swallowed (index, 0..1). */
		dropletsArrived: MONOCYTE.droplets[0],
		dropletPos: drop,
		dropletEaten: new Uint8Array(DROPLET_TOTAL),
		engulfIndex: -1,
		engulfProgress: 0,
		/** ENTERING: progress 0..1 of the squeeze through the lining (1 from
		 *  MACROPHAGE on; the block frame draws it). */
		enterF: 0,
		/** Followers (STUCK): how far each has come in 0..1; division 0..1. */
		followers: new Float32Array(MONOCYTE.followers),
		division: 0,
		skipping: false,
		log: [],
		time: 0,
	};
	let acc = 0;
	let skipScale = 1;

	/** Back to the first state (no allocation: the arrays are refilled). */
	function resetState() {
		state.state = 'FLOWING';
		state.stateT = 0;
		state.labelKey = null;
		state.flowHidden = false;
		state.s = s0;
		state.y = R_START;
		state.a = a;
		state.flatten = 1;
		state.block[0] = HERO_AT[0];
		state.block[1] = HERO_AT[1];
		state.block[2] = HERO_AT[2];
		state.radius = R_START;
		state.yellow = 0;
		state.swallowed = 0;
		state.dropletsArrived = MONOCYTE.droplets[0];
		state.dropletEaten.fill(0);
		state.engulfIndex = -1;
		state.engulfProgress = 0;
		state.enterF = 0;
		state.followers.fill(0);
		state.division = 0;
		state.skipping = false;
		state.time = 0;
		acc = 0;
		skipScale = 1;
	}

	function enter(name) {
		state.state = name;
		state.stateT = 0;
		state.labelKey = LABEL_OF[name];
		state.flowHidden = name !== 'FLOWING';
		state.log.push({ state: name, t: state.time });
	}

	function tick(h) {
		state.time += h;
		state.stateT += h;
		const t = state.stateT;
		switch (state.state) {
			case 'ROLLING': {
				const len = MONOCYTE.rollLength;
				state.s = s0 + Math.min(len, MONOCYTE.rollSpeed * t);
				if (MONOCYTE.rollSpeed * t >= len) enter('ARRESTED');
				break;
			}
			case 'ARRESTED':
				state.flatten = 1 - (1 - MONOCYTE.flatten) * smooth01(t / 0.6);
				break;
			case 'ENTERING': {
				// Held flattened on the lining while the fade-in clears and
				// then in full view (bio fix1 m-1, QA n-1); then the passage.
				const f = smooth01((t - ENTER_HOLD) / (MONOCYTE.enterSeconds * skipScale));
				state.enterF = f;
				state.y = R_START * MONOCYTE.flatten * (1 - f) - 0.25 * f;
				if (f >= 1) enter('MACROPHAGE');
				break;
			}
			case 'MACROPHAGE':
				if (state.skipping) machine.swallow(state.swallowed);
				break;
			case 'ENGULFING': {
				const k = state.swallowed;
				const d = MONOCYTE.engulfSeconds[k] * skipScale;
				const f = smooth01(t / d);
				state.engulfProgress = f;
				const r0 = R_START + ((R_FOAM - R_START) * k) / 4;
				const r1 = R_START + ((R_FOAM - R_START) * (k + 1)) / 4;
				state.radius = r0 + (r1 - r0) * f;
				state.yellow = (k + f) / 4;
				if (f >= 1) {
					state.dropletEaten[state.engulfIndex] = 1;
					state.swallowed = k + 1;
					state.engulfIndex = -1;
					state.engulfProgress = 0;
					// More droplets have arrived than before (SCENES S2-04).
					state.dropletsArrived = Math.min(
						DROPLET_TOTAL,
						state.dropletsArrived + MONOCYTE.droplets[k + 1],
					);
					enter(state.swallowed >= 4 ? 'STUCK_WAIT' : 'MACROPHAGE');
				}
				break;
			}
			case 'STUCK_WAIT':
				if (state.skipping) machine.leave();
				break;
			case 'STUCK': {
				const step = 1.0 * skipScale; // FOLLOW_SECONDS: 4 steps + 1.5 s
				for (let i = 0; i < state.followers.length; i++)
					state.followers[i] = smooth01((t - i * step) / (1.5 * skipScale));
				state.division = smooth01((t - 4 * step) / (1.5 * skipScale));
				if (state.skipping && state.division >= 1) {
					state.skipping = false;
					skipScale = 1;
				}
				break;
			}
			default:
				break;
		}
	}

	const machine = {
		state,
		/** Followers' resting places and the division (block frame). */
		followerAt: FOLLOWER_AT,
		heroAt: HERO_AT,
		dropletTotal: DROPLET_TOTAL,
		/** Start the roll (after the world fade into the close-up). */
		start() {
			if (state.state !== 'FLOWING') return false;
			enter('ROLLING');
			return true;
		},
		/** The press "go in" on the arrested cell. */
		goIn() {
			if (state.state !== 'ARRESTED') return false;
			// Flattened on the lining from the first block frame, however
			// soon after the arrest the press came (QA n-1).
			state.flatten = MONOCYTE.flatten;
			enter('ENTERING');
			return true;
		},
		/** The press on droplet i (any arrived, uneaten droplet). */
		swallow(i) {
			if (state.state !== 'MACROPHAGE') return false;
			let k = i;
			if (k < 0 || k >= state.dropletsArrived || state.dropletEaten[k])
				for (k = 0; k < state.dropletsArrived; k++) if (!state.dropletEaten[k]) break;
			if (k >= state.dropletsArrived) return false;
			state.engulfIndex = k;
			enter('ENGULFING');
			return true;
		},
		/** The press "leave the wall": nothing leaves; the cell stays and
		 *  the followers arrive (F-074 wording; review SH-04). */
		leave() {
			if (state.state !== 'STUCK_WAIT') return false;
			enter('STUCK');
			return true;
		},
		/** Droplet position i at its current progress (block frame). */
		dropletAt(i, out) {
			const k = 3 * i;
			let f = 0;
			if (i === state.engulfIndex) f = state.engulfProgress;
			if (state.dropletEaten[i]) f = 1;
			out[0] = drop[k] + (HERO_AT[0] - drop[k]) * f;
			out[1] = drop[k + 1] + (HERO_AT[1] - drop[k + 1]) * f;
			out[2] = drop[k + 2] + (HERO_AT[2] - drop[k + 2]) * f;
			out[3] = state.dropletEaten[i] || i >= state.dropletsArrived ? 0 : 1 - 0.6 * f;
			return out;
		},
		/** "Skip step": the same sequence in about 6 s (S1 F.2). Before the
		 *  block (FLOWING, ROLLING, ARRESTED) the cell is put at the end of
		 *  its roll, arrested, and ENTERING starts AT ONCE: the block frame
		 *  is drawn from this call on, so the lesson calls skip() inside a
		 *  world fade's swap (QA M-2). Returns false once the task is
		 *  DONE or already skipping. */
		skip() {
			if (state.state === 'DONE' || state.skipping) return false;
			skipScale = SKIP_SCALE;
			state.skipping = true;
			if (state.state === 'FLOWING' || state.state === 'ROLLING' || state.state === 'ARRESTED') {
				state.s = s0 + MONOCYTE.rollLength;
				state.flatten = MONOCYTE.flatten;
				if (state.state === 'FLOWING') state.log.push({ state: 'ROLLING', t: state.time });
				enter('ENTERING');
			}
			return true;
		},
		update(dt) {
			if (!(dt > 0) || state.state === 'FLOWING' || state.state === 'DONE') return;
			acc += dt > MAX_STEP_SECONDS ? MAX_STEP_SECONDS : dt;
			const h = 1 / 90;
			let n = 0;
			while (acc >= h && n < 9) {
				tick(h);
				acc -= h;
				n++;
			}
		},
		/** The block leaves under a world fade after S2-04: the task ends,
		 *  its cells are no longer drawn and the flow may show again. Safe
		 *  from ANY state (before the roll, mid-roll, in the block, while a
		 *  skip runs, STUCK reached by a skip before goIn) and idempotent:
		 *  returns true when it ended the task, false when already DONE. */
		finish() {
			if (state.state === 'DONE') return false;
			state.skipping = false;
			skipScale = 1;
			acc = 0;
			state.engulfIndex = -1;
			state.engulfProgress = 0;
			enter('DONE');
			state.labelKey = null;
			state.flowHidden = false;
			return true;
		},
		/** A fresh task in its first state FLOWING (a scene restart, QA
		 *  M-5); the log is kept and marks the reset. Call it under a fade
		 *  when the block is up (the block goes at once). */
		reset() {
			resetState();
			state.log.push({ state: 'FLOWING', t: 0, reset: true });
		},
		/** The block is drawn for the current state (ENTERING to STUCK). */
		inBlock() {
			const n = state.state;
			return n === 'ENTERING' || n === 'MACROPHAGE' || n === 'ENGULFING' || n === 'STUCK_WAIT' || n === 'STUCK';
		},
		/** The followers have all arrived and the division has ended (STUCK,
		 *  about 5.5 s after leave(), 1.4 s in a skip): the moment the
		 *  block may go (QA m-10). */
		followersDone() {
			return state.state === 'STUCK' && state.division >= 1;
		},
		/** Is the roll inside the streak footprint (A-05, Scene 2)? */
		insideFootprint() {
			return (
				Math.abs(state.s) <= STREAK.halfS + 1e-6 &&
				Math.abs(state.a - STREAK.a) <= STREAK.halfA + 1e-6
			);
		},
	};
	return machine;
}

/**
 * LDL particles of S2-03 (S1 F.2, E.5; F-070 to F-072): schedule built
 * once from the seed. Wall beads carry an entry age and a target place
 * under the lining inside the streak footprint (sorted by entry age, so
 * the drawn `count` = the number entered by the age clock); blood beads
 * ride near-wall lanes over the worked wall (drawn while the flow shows).
 * The age clock decides each wall bead's state in the shader:
 *   CROSSING (through a lining cell, never a seam or a hole) -> HELD ->
 *   CHANGED (tint; label "colour change is a symbol") -> CLUMPED.
 * EATEN is shown on the lifted block (S2-04 droplets), not here.
 */
export function buildLdlSchedule(options = {}) {
	const rng = mulberry(((options.seed || 0) ^ 0x1d1) >>> 0);
	const nw = options.wall || 1000;
	const nb = options.blood || 500;
	const clusters = new Float32Array(2 * STREAK.clusters);
	for (let c = 0; c < STREAK.clusters; c++) {
		const t = c * 2.399963;
		const r = Math.sqrt((c + 0.5) / STREAK.clusters);
		clusters[2 * c] = r * Math.cos(t) * STREAK.halfS * 0.8;
		clusters[2 * c + 1] = STREAK.a + r * Math.sin(t) * STREAK.halfA * 0.8;
	}
	const entry = new Float32Array(nw);
	const place = new Float32Array(4 * nw); // s, a, depth, cluster
	for (let i = 0; i < nw; i++) {
		const u = (i + rng()) / nw;
		// 5 % before 15 (the "few yellow dots"), 70 % from 15 to 25, the
		// rest to 52 (authored; no row gives a rate).
		entry[i] = u < 0.05 ? 13 + 40 * u : u < 0.75 ? 15 + ((u - 0.05) / 0.7) * 10 : 25 + ((u - 0.75) / 0.25) * 27;
		const c = Math.floor(rng() * STREAK.clusters);
		// Inside the elliptic footprint, denser near the clusters.
		const rr = Math.sqrt(rng());
		const tt = 2 * Math.PI * rng();
		place[4 * i] = rr * Math.cos(tt) * STREAK.halfS;
		place[4 * i + 1] = STREAK.a + rr * Math.sin(tt) * STREAK.halfA;
		place[4 * i + 2] = STREAK.depthMin + (STREAK.depthMax - STREAK.depthMin) * rng();
		place[4 * i + 3] = c;
	}
	// Sort by entry age.
	const order = Array.from({ length: nw }, (_, i) => i).sort((x, y) => entry[x] - entry[y]);
	const e2 = new Float32Array(nw);
	const p2 = new Float32Array(4 * nw);
	order.forEach((j, i) => {
		e2[i] = entry[j];
		for (let k = 0; k < 4; k++) p2[4 * i + k] = place[4 * j + k];
	});
	// Blood beads: one per lane (y0 above the lining, a ahead), phase.
	const blood = new Float32Array(4 * nb);
	for (let i = 0; i < nb; i++) {
		blood[4 * i] = 0.05 + 1.2 * Math.pow(rng(), 1.5);
		blood[4 * i + 1] = 2.2 + 6 * rng();
		blood[4 * i + 2] = 40 * rng();
		blood[4 * i + 3] = i;
	}
	return {
		wall: { count: nw, entry: e2, place: p2 },
		blood: { count: nb, lanes: blood },
		clusters,
		/** Wall beads entered by `age` (the drawn count). */
		entered(age) {
			let lo = 0;
			let hi = nw;
			while (lo < hi) {
				const mid = (lo + hi) >> 1;
				if (e2[mid] <= age) lo = mid + 1;
				else hi = mid;
			}
			return lo;
		},
	};
}

/** Build-time generator (mulberry32). */
function mulberry(seed) {
	let s = seed || 1;
	return () => {
		s = (s + 0x6d2b79f5) >>> 0;
		let t = s;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}
