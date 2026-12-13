/**
 * @file V4 step 3 in the wall close-up (owner: hemodynamics-sim-engineer;
 * T-010, D-053; V4-TEACHER-PLAN W4-03; bio teacher-spec 1.3 item 2; FACTS
 * F-062, F-063 (label), F-073 ruling M-1, F-074, F-158, F-020 / F-021 size;
 * bio 2026-12-11 v4-script defect 18): one white cell from the blood rolls
 * on the lining's top surface ONLY AT THE PATCH (no rolling on the healthy
 * lining beside it), stops at a seam of the patch's front edge and waits for
 * the student's press; then it squeezes in between two lining cells (the
 * lining stays whole), takes up two droplets by itself and stays in the
 * wall. Strip while it rolls, waits and enters: V.note.4 (lesson). The S2-04 task (monocyte.js) cut down to this frame: its
 * constants (flatten, the hold on the lining, the passage seconds), its
 * fixed 90 Hz step and its clock labels.
 *
 * Frame: the close-up's (src/bio/wall-closeup.js; drawn metres, lining
 * surface y 0, x along the flow, z towards the student, cut face z 0). The
 * pose is written to the art's cell (createCloseupWhiteCell, src/bio/wall-
 * closeup.js: `setPose`, `setVisible`; called only on a change) in its
 * terms: { x, z (on the lining; z 0 = the front edge, where it enters), t
 * (0 on the lining .. 1 through it), engulf (0..1: 0-0.5 the first
 * droplet, 0.5-1 the second), roll (rad), y (extra depth once in: 0) } and
 * for the sim's own checks cy (its centre height, approximate), flat,
 * visible.
 *
 *   const white = createCloseupWhite(closeUp, { cell, onState });
 *   white.start()        IDLE -> ROLLING (the close-up at 25)
 *   white.press()        ARRESTED -> ENTERING (the student's press)
 *   white.skip()         any -> STUCK at once (placed, no animation)
 *   white.setCalm(on)    Calm view: nothing moves
 *   white.update(dt)     per frame (fixed 90 Hz steps, no allocation)
 *   white.reset()        -> IDLE (not drawn)
 *   white.state          { name, t, labelKey }; white.pose
 *
 * Clock label (strip): ROLLING 'realSpeed' (the rolling speed is F-063's,
 * label NOTE.note.15; F-062's "seen in mice"), from ARRESTED on
 * 'shortened'. The age clock stands at 25 the whole time.
 */
import { MAX_STEP_SECONDS, MONOCYTE } from './params.js';
import { WALL_K } from '../bio/wall-closeup.js';
import { smooth01 } from './flow.js';

/**
 * Design values (um of the real wall, seconds):
 *   diameterUm  model value 8 um (F-020, F-021: a floating monocyte; the
 *               art's radius wins)
 *   rollUmPerS  15 um/s: inside F-063's 5-50 (label NOTE.note.15 / V.note.4);
 *               about 5 s across the patch
 *   startUm     start inside the patch's upstream end (um after zones
 *               .patch.x0) and behind the front edge (z); it rolls to the
 *               patch seam furthest from every particle crossing spot
 *   atUm        the stop if the art names no seam (x, um)
 *   flatS       the flattening on arrest
 *   engulfS     the two droplets (passage hold 0.6 + 3 + 2 x 1.2 = 6 s)
 */
export const CLOSEUP_WHITE = Object.freeze({
	diameterUm: MONOCYTE.diameterUm,
	rollUmPerS: 15,
	startUm: Object.freeze([10, -15]),
	atUm: -17,
	flatS: 0.6,
	engulfS: Object.freeze([1.2, 1.2]),
});

const LABEL = { ROLLING: 'realSpeed', ARRESTED: 'shortened', ENTERING: 'shortened', ENGULFING: 'shortened', STUCK: 'shortened' };

/**
 * @param {object} closeUp  createWallCloseUp(...) (zones)
 * @param {{ cell?: { setPose(p: object): void, setVisible?: (v: boolean) => void },
 *   radius?: number, onState?: (name: string) => void }} [options]
 *   cell: the art's createCloseupWhiteCell() (none = pose only: audits)
 */
export function createCloseupWhite(closeUp, options = {}) {
	const c = CLOSEUP_WHITE;
	const K = WALL_K;
	const cell = options.cell || null;
	const r = options.radius || (c.diameterUm / 2) * K;
	const Z = closeUp.zones;
	const P = Z.patch || { x0: -100 * K };
	// The stop: the patch's seam furthest from every crossing spot.
	let xA = c.atUm * K;
	let best = -1;
	for (const x of Z.seams || []) {
		const d = Math.min(...Z.crossings.map((q) => Math.abs(q.x - x)));
		if (d > best) [best, xA] = [d, x];
	}
	const x0 = P.x0 + c.startUm[0] * K;
	const z0 = c.startUm[1] * K;
	const zA = 0;
	const rollLen = Math.hypot(xA - x0, zA - z0);
	const rollS = rollLen / (c.rollUmPerS * K);
	const holdS = MONOCYTE.enterHoldSeconds;
	const enterS = MONOCYTE.enterSeconds;
	const yIn = Z.lining.bottomY - r;
	const [e0, e1] = c.engulfS;
	const pose = { x: x0, z: z0, t: 0, engulf: 0, roll: 0, y: 0, cy: r, flat: 1, visible: false };
	const state = { name: 'IDLE', t: 0, labelKey: null, calm: false };
	let acc = 0;
	let dirty = true;

	function enter(name) {
		state.name = name;
		state.t = 0;
		state.labelKey = LABEL[name] || null;
		dirty = true;
		if (options.onState) options.onState(name);
	}

	/** The pose for the state and its seconds (pure). */
	function place() {
		const t = state.t;
		const n = state.name;
		pose.visible = n !== 'IDLE';
		if (n === 'IDLE' || n === 'ROLLING') {
			const f = Math.min(1, t / rollS);
			pose.x = x0 + (xA - x0) * f;
			pose.z = z0 + (zA - z0) * f;
			pose.cy = r;
			pose.roll = -(f * rollLen) / r;
			pose.flat = 1;
			pose.t = pose.engulf = 0;
			return;
		}
		pose.x = xA;
		pose.z = zA;
		pose.roll = -rollLen / r;
		pose.flat = 1 - (1 - MONOCYTE.flatten) * (n === 'ARRESTED' ? smooth01(t / c.flatS) : 1);
		const q = n === 'ARRESTED' ? 0 : n === 'ENTERING' ? smooth01((t - holdS) / enterS) : 1;
		pose.t = q;
		pose.cy = r * pose.flat * (1 - q) + yIn * q;
		pose.engulf = n === 'STUCK' ? 1 : n !== 'ENGULFING' ? 0 : t < e0 ? 0.5 * smooth01(t / e0) : 0.5 + 0.5 * smooth01((t - e0) / e1);
	}

	function tick(h) {
		state.t += h;
		const n = state.name;
		if (n === 'ROLLING' && state.t >= rollS) enter('ARRESTED');
		else if (n === 'ENTERING' && state.t >= holdS + enterS) enter('ENGULFING');
		else if (n === 'ENGULFING' && state.t >= e0 + e1) enter('STUCK');
		else if (n === 'STUCK' || (n === 'ARRESTED' && state.t > c.flatS)) return;
		dirty = true;
	}

	function write() {
		if (!dirty) return;
		dirty = false;
		place();
		if (cell) {
			cell.setPose(pose);
			if (cell.setVisible) cell.setVisible(pose.visible);
		}
	}

	const api = {
		state,
		pose,
		radius: r,
		/** Where it stops (close-up frame, drawn m; a patch seam), the roll's
		 *  start and its centre once in (approximate). */
		at: Object.freeze({ x: xA, z: zA, x0, z0, yIn }),
		rollSeconds: rollS,
		/** Seconds from the press to STUCK (about 6). */
		afterPressSeconds: holdS + enterS + e0 + e1,
		start() {
			if (state.name !== 'IDLE') return false;
			enter('ROLLING');
			write();
			return true;
		},
		press() {
			if (state.name !== 'ARRESTED') return false;
			enter('ENTERING');
			write();
			return true;
		},
		/** "Skip step": placed in the wall at once (STUCK). */
		skip() {
			if (state.name === 'STUCK') return false;
			acc = 0;
			enter('STUCK');
			write();
			return true;
		},
		reset() {
			acc = 0;
			enter('IDLE');
			write();
		},
		setCalm(on) {
			state.calm = !!on;
		},
		/** In the wall and staying (the lesson's white_in). */
		get done() {
			return state.name === 'STUCK';
		},
		update(dt) {
			if (state.calm || !(dt > 0) || state.name === 'IDLE') return;
			acc += Math.min(dt, MAX_STEP_SECONDS);
			const h = 1 / 90;
			for (let k = 0; acc >= h && k < 9; k++) {
				tick(h);
				acc -= h;
			}
			write();
		},
	};
	dirty = true;
	write();
	return api;
}
