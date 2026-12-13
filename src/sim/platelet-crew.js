/**
 * @file "Be the platelets", then the picture on the heart copy: the logic
 * of beat H7 (owner: hemodynamics-sim-engineer; T-012 wave 1; D-060 (1);
 * candidate mechanics own idea 5 / M-08; bio review 2026-12-12 hands-phase2
 * Part 3, tables 3.2 and 3.3: "copy these"; FACTS F-101 ruling B-1, F-099,
 * F-103, F-106, F-107, F-154, F-224, F-189, F-190). Pure arithmetic: no
 * three.js, no clock of its own, nothing allocated per frame; the scene
 * drives it from the student's hands.
 *
 * A labelled model inside the "what if" (NOTE.note.33). In the body nothing
 * places a platelet: the flow carries platelets past everywhere and they are
 * caught where the wound is (F-101). THE HAND STANDS FOR THE FLOW:
 *
 *   WAIT     the crack is not open yet (the announced tear is the lesson's
 *            and happens far, on the big model: never in the hand, never
 *            caused by it - RC-15, F-237). A released platelet is carried on.
 *   PLACE    a platelet released ON THE TEAR PATCH - inside it or within one
 *            platelet width of its outline - snaps onto it, turns spiked and
 *            clings (0.5 s). Released anywhere else - whole lining, the
 *            unbroken cap, mid-stream - it does not hold: the flow carries it
 *            on. That is no mistake and has no cue; it is a fact for the
 *            lesson (PLAT.fbr.1 once).
 *   PLUG     after the THIRD (an illustration number) the clot forms BY
 *            ITSELF and needs no hand: 0-1 s the three cling, 1-6 s passing
 *            platelets are caught on them (a pale mass), 4-9 s fine threads,
 *            7-14 s red cells are held and the clot reddens and grows up-
 *            and downstream; at 14 s the channel is shut.
 *   BLOCKED  the flow stands (q = 0). On the lesson's cue the heart copy
 *            shows what the pinch of slice A showed, with the same real
 *            times - and this time no hand can let go: a press changes
 *            nothing (PLAT.fbr.7), and the copy does not reopen in this beat.
 *
 * The far model is NOT a new clot: it is the section story's own
 * (src/sim/section-v31.js), driven by two values of this file - the way
 * rescue-v5.js drives the tools with `toolsV`:
 *   (1) the clot   whenever o.clotFillChanged:
 *                    story.clotHold.hold.seek(o.clotFill);
 *                    story.setClot(o.clotFill, { live: o.clotLive });
 *                    if (o.clotLive) cutFlow.setClock('clotLapse', o.R, true);
 *                  `clotFill` is the story's fill (clot time T / 17 min of
 *                  the laboratory model, clotCurves): it runs 0 -> 1 in the
 *                  14 s at ONE rate, so the replay factor is one number, R =
 *                  17 min / 14 s = 73, computed from the played length and
 *                  never typed (F-154; the story's own «130×» belongs to its
 *                  8 s hold - hence the setClock line). With that one rate
 *                  the laboratory curves put the first build-up at 0.8 s, the
 *                  red part's start at 7.1 s and the shut at 14 s: bio's
 *                  authored seconds. While it grows the flowing cells are
 *                  hidden as in the V4 clot holds (one clock at a time); the
 *                  frame of the shut is { live: false }: the story's stop,
 *                  every cell stands - or call world.cut.setClot(1) there,
 *                  which also blocks the model's flow sound.
 *   (2) the tear   OPTIONAL, to keep the far model's first platelets in step
 *                  with the hand: the lesson plays its tear only to
 *                  `geometry.tearBefore` (no platelet on the far model yet)
 *                  and then, whenever o.tearVChanged, world.cut.setTear(
 *                  o.tearV): two of the story's six first platelets stick
 *                  with every placed one, and the value is 1 within half a
 *                  second of the third (the clot's first value comes after
 *                  it). The price: between `tearBefore` and 1 the story is
 *                  in its tear state («Загвар», the far cells stand, the
 *                  crack drawn a little over half open) for as long as the
 *                  placing takes. Without it the lesson plays the tear to 1
 *                  as today and the far model shows its six from the start.
 *
 *   const crew = createPlateletCrew({ crackX: CUTAWAY.crackX });
 *   crew.release(x, a) -> PLATELET_RESULT   (the hand let a platelet go at x)
 *   crew.place(slot)   -> the same for one of `geometry.slots`
 *   per frame: const o = crew.update(dt, cracked, calm);
 *   crew.showCopy()  the lesson's cue for the heart copy (after PLAT.fbr.5)
 *   crew.press()     a press on the copy's artery: counted, changes nothing
 *   crew.reset(); crew.skip() (-> BLOCKED); crew.status()
 *
 * Frame: x along the vessel in metres of the model the hand works on (the
 * flow runs towards +x), `a` across the patch if the scene has it. No
 * points, no count on screen, no cue at the shut (bio 1.5, 3.2): `haptic`
 * is ONE tick of fixed strength for a platelet that holds.
 */
import { CLOT_T, MAX_STEP_SECONDS, MODEL_ENLARGEMENT, MODEL_MAGNIFICATION, MODEL_M_PER_MM, PLATELET_DIAMETER_UM } from './params.js';
import { HEART_SQUEEZE, squeezeMotion } from './heart-squeeze.js';
import { SECTION_HOLDS, SECTION_SCALE } from './params-v31.js';
import { clotCurves } from './clot.js';

/**
 * Every constant of the beat. "bio" = the value of the review's tables 3.2
 * and 3.3 (copied); "design" = a feel value that claims nothing. The heart
 * copy's times are HEART_SQUEEZE's (slice A's, F-224) and the story's tear
 * and clot are SECTION_HOLDS' and CLOT_T's: not typed here.
 */
export const PLATELET_CREW = Object.freeze({
	/** Platelets the hand places: three - an authored number with no meaning
	 *  (bio; strip note PLAT.note.2). */
	required: 3,
	/** Resting platelets on the tray; a taken one is replaced (bio; the
	 *  scene's and the kit's - nothing here depends on it). */
	tray: 5,
	/** The ONE tear patch, along the vessel in real mm from the crack: where
	 *  the section story sticks its own first platelets (section-v31.js
	 *  `place()`: crack - 0.008 .. crack + 0.03 m of the 40x model; typed
	 *  once more because that file imports three.js - audits-v31 V-50 fails
	 *  if a story platelet lies outside it). The opened core and the torn
	 *  rim (F-101 B-1). */
	patchMm: Object.freeze([-0.2, 0.75]),
	/** Model metres per real mm of the frame the hand works in: the 40x
	 *  section model's own (the scene passes `scale` for a near copy). */
	scale: MODEL_M_PER_MM,
	/** One platelet width as DRAWN in that frame (NOTE.note.30: the model's
	 *  enlargement N; 3.6 um x 40 x N / SECTION_SCALE): a release within
	 *  this of the patch's outline still snaps onto it (bio). */
	plateletWidth: (PLATELET_DIAMETER_UM * 1e-6 * MODEL_MAGNIFICATION * MODEL_ENLARGEMENT) / SECTION_SCALE,
	/** A placed platelet is spiked and clings within this (bio). */
	spikeSeconds: 0.5,
	/** After the third, by itself (bio, seconds authored; Calm holds them):
	 *  the windows of what is seen, and the shut. */
	plug: Object.freeze({
		cling: Object.freeze([0, 1]),
		pale: Object.freeze([1, 6]),
		threads: Object.freeze([4, 9]),
		red: Object.freeze([7, 14]),
		shutSeconds: 14,
	}),
	/** A platelet that does not hold is carried downstream and is gone
	 *  inside the piece, this far past the crack and after this long - design
	 *  (bio: "ends inside the piece"; pass `endX`). At most this many are
	 *  drawn at once. */
	carry: Object.freeze({ seconds: 2.5, endMm: 4, slots: 3 }),
	/** Places for `place(slot)`, real mm from the crack - design: two on
	 *  whole lining upstream, three on the patch, two on the unbroken cap
	 *  downstream (the scene may pass its own `slots`). */
	slotsMm: Object.freeze([-1.5, -0.7, 0, 0.3, 0.6, 1.4, 2.2]),
	/** The optional tear value eases to its next step at this rate (a
	 *  second): about 0.4 s a platelet; after the third at the second rate,
	 *  so that it is whole within half a second - design. */
	tearPerSecond: 0.4,
	tearPerSecondAtThird: 1,
	/** ONE tick of fixed strength for a platelet that holds; none for one
	 *  that is carried on, none at the shut (bio 1.5, 3.2). Strength: design. */
	haptic: Object.freeze({ tick: 0.3 }),
});

export const PLATELET_PHASES = Object.freeze(['WAIT', 'PLACE', 'PLUG', 'BLOCKED']);
const PH = Object.freeze({ WAIT: 0, PLACE: 1, PLUG: 2, BLOCKED: 3 });

/** What a release did (the return of `release` / `place`). */
export const PLATELET_RESULT = Object.freeze({
	/** Nothing: Calm, or the flow stands (the scene puts it back on the tray). */
	none: 0,
	/** It holds on the tear patch (one of the three). */
	holds: 1,
	/** It does not hold here: the flow carries it on. Never a "wrong". */
	carried: 2,
	/** On the patch after the third: caught on the growing mass, as the
	 *  passing ones are. It adds nothing: the clot needs no hand. */
	joins: 3,
});

/** What happened in a frame (`out.events`, bits; several may be set). */
export const PLATELET_EVENT = Object.freeze({
	/** The crack is open: platelets may hold (PLAT.cap.2). */
	cracked: 1,
	/** A platelet holds on the patch. */
	placed: 2,
	/** A platelet was carried on by the flow (PLAT.fbr.1, once). */
	carried: 4,
	/** The third holds: from here the clot forms by itself (PLAT.fbr.2). */
	third: 8,
	/** The pale mass begins / the threads / the red part (PLAT.fbr.3). */
	pale: 16,
	threads: 32,
	red: 64,
	/** The channel is shut, the flow stands (PLAT.fbr.4, PLAT.fbr.5). */
	shut: 128,
	/** The heart copy shows the block (PLAT.cap.3, PLAT.fbr.6). */
	copyShown: 256,
	/** Its supply overlay is fully on. */
	overlayOn: 512,
	/** The fed area's contraction has reached its floor (PLAT.fbr.8). */
	motionFell: 1024,
	/** A press on the copy's artery: nothing changes (PLAT.fbr.7, once). */
	pressed: 2048,
});

const P = PLATELET_CREW;
const TEAR = SECTION_HOLDS.tear;
/** Laboratory minutes of the whole clot (F-103: 17) and the ONE replay
 *  factor of the 14 s: lab seconds / played seconds (F-154). */
const T_END = CLOT_T.closed;
export const PLATELET_REPLAY = (T_END * 60) / P.plug.shutSeconds;

/** Ramp 0..1 over a window [from, to] of seconds. */
function ramp(win, t) {
	const v = (t - win[0]) / (win[1] - win[0]);
	return v > 0 ? (v < 1 ? v : 1) : 0;
}

/** The story's tear value that shows the far model's first platelets in
 *  step with `placed` hand platelets: two of its six with each, 1 with the
 *  third; with none, just under the first one's (section-v31: a platelet
 *  sticks when the tear passes its key). */
export function tearForPlaced(placed) {
	const n = Math.round((placed * TEAR.platelets) / P.required);
	if (n >= TEAR.platelets) return 1;
	if (n <= 0) return TEAR.from - 0.01;
	return TEAR.from + ((1 - TEAR.from) * (n - 0.5)) / TEAR.platelets;
}

/**
 * @param {{ crackX?: number, scale?: number, plateletWidth?: number,
 *   across?: number[], slots?: number[], endX?: number, timeScale?: number,
 *   main?: boolean }} [options]
 *   crackX: x of the crack in the hand's frame (default 0; the far section:
 *   CUTAWAY.crackX); scale: model metres per real mm (default the 40x
 *   model's); plateletWidth: one drawn platelet in that frame; across:
 *   [a0, a1] of the patch if releases carry an `a`; slots: x of the places
 *   for place(slot); endX: where a carried platelet is gone; timeScale and
 *   main: the heart copy's, as createHeartSqueeze (default real time, the
 *   main LAD).
 */
export function createPlateletCrew(options = {}) {
	const E = PLATELET_EVENT;
	const R = PLATELET_RESULT;
	const H = HEART_SQUEEZE;
	const K = options.scale > 0 ? options.scale : P.scale;
	const XC = Number.isFinite(options.crackX) ? options.crackX : 0;
	const W = options.plateletWidth > 0 ? options.plateletWidth : (P.plateletWidth * K) / P.scale;
	const X0 = XC + P.patchMm[0] * K;
	const X1 = XC + P.patchMm[1] * K;
	const A = Array.isArray(options.across) ? options.across : null;
	const END = Number.isFinite(options.endX) ? options.endX : XC + P.carry.endMm * K;
	const slotList = Array.isArray(options.slots) ? options.slots.slice() : P.slotsMm.map((mm) => XC + mm * K);
	const NR = P.required;
	const NCARRY = P.carry.slots;
	if (!(X1 - X0 >= NR * W)) throw new Error('platelet-crew: the tear patch is too short for the platelets');
	const want = Number.isFinite(options.timeScale) ? options.timeScale : H.timeScale;
	const k = want < H.minTimeScale ? H.minTimeScale : want > 1 ? 1 : want;
	const beatFloor = options.main === false ? H.beatSide : H.beatMain;
	const curve = {};

	const s = { ph: PH.WAIT, placed: 0, plugT: 0, tearV: tearForPlaced(0), pending: 0, hap: 0, shown: false, hT: 0, level: 0, on: false, fell: false, carryNext: 0, t: 0, crackT: -1 };
	const cfx = new Float64Array(NCARRY);
	const cq = new Float64Array(NCARRY);

	const out = {
		phase: PLATELET_PHASES[0],
		cracked: false,
		/** Platelets that hold, 0..required; where each holds (snapped onto
		 *  the patch) and how far it is spiked 0..1. */
		placed: 0,
		required: NR,
		holds: { count: NR, x: new Float32Array(NR), a: new Float32Array(NR), level: new Float32Array(NR) },
		/** Platelets on their way downstream with the flow: level 1 -> 0 as
		 *  each is carried out of sight inside the piece (0: none). */
		carried: { count: NCARRY, x: new Float32Array(NCARRY), a: new Float32Array(NCARRY), level: new Float32Array(NCARRY) },
		/** Seconds since the third platelet (0..14); what is seen, 0..1 each
		 *  (bio's windows): the three cling, the pale mass, the threads, the
		 *  red part. */
		plugSeconds: 0,
		cling: 0,
		pale: 0,
		threads: 0,
		red: 0,
		/** The story's clot: fill 0..1 (clot time / 17 min), its change this
		 *  frame, live = a growth frame (cells hidden, «{R}× хурдан»), the
		 *  clot time in laboratory minutes and the replay factor. */
		clotFill: 0,
		clotFillChanged: false,
		clotLive: false,
		clotT: 0,
		R: PLATELET_REPLAY,
		/** The story's tear value for the far model's first platelets
		 *  (optional, see the file's head) and its change this frame. */
		tearV: s.tearV,
		tearVChanged: false,
		/** Open share of the channel the plaque left (1 .. 0) and the flow of
		 *  the laboratory curve (clotCurves): it still passes until the shut. */
		open: 1,
		flow: 1,
		/** The channel is shut and the flow stands. */
		blocked: false,
		/** The heart copy: the fields of heart-squeeze's `out`, so the scene
		 *  feeds its copy the same way - but nothing here follows a finger.
		 *  shown: the lesson's cue has come. */
		heart: { shown: false, narrowing: 0, flow: 1, shut: false, overlay: 0, overlayLevel: 0, motion: 1, beat: 1, debt: 0, shutSeconds: 0, fell: false, labelKey: k === 1 ? 'realSpeed' : 'shortened', timeScale: k },
		/** 0..1: the copy's supply overlay (= heart.overlayLevel). */
		callback: 0,
		/** The channel is shut and the copy shows it. */
		done: false,
		/** Strip time for the section: null = the section's own (slow
		 *  motion), 'fast' = «{R}× хурдан» with this file's R, 'still' =
		 *  «Зогссон» (the model's timeMode words). */
		timeMode: null,
		/** The fixed tick on the frame after a platelet has held, else 0. */
		haptic: 0,
		events: 0,
		calm: false,
		/** Plain counts for the lesson log - never shown, never a score. */
		facts: { placed: 0, carried: 0, beforeCrack: 0, joined: 0, presses: 0, seconds: 0, placeSeconds: -1, shutAt: -1, skipped: false },
	};
	const F = out.facts;
	const holds = out.holds;
	const carried = out.carried;
	const heart = out.heart;

	/** On the patch: inside it or within one platelet width of its outline
	 *  (F-101 B-1; bio 3.2). */
	function onPatch(x, a) {
		if (!(x >= X0 - W && x <= X1 + W)) return false;
		return !A || a === undefined || (a >= A[0] - W && a <= A[1] + W);
	}

	/** The place on the patch nearest to x that is a platelet width clear
	 *  of the ones that hold already. */
	function snap(x) {
		const lo = X0 + W / 2;
		const hi = X1 - W / 2;
		const x0 = x < lo ? lo : x > hi ? hi : x;
		for (let n = 0; n < 64; n++) {
			// x0, then one width to either side, then two, ...
			const d = ((n + 1) >> 1) * W * (n & 1 ? 1 : -1);
			const c = x0 + d;
			if (c < lo - 1e-12 || c > hi + 1e-12) continue;
			let free = true;
			for (let i = 0; i < s.placed; i++) if (Math.abs(holds.x[i] - c) < W - 1e-9) free = false;
			if (free) return c;
		}
		return x0;
	}

	function carry(x, a) {
		const i = s.carryNext;
		s.carryNext = (i + 1) % NCARRY;
		cfx[i] = x;
		cq[i] = 0;
		carried.x[i] = x;
		carried.a[i] = a === undefined ? 0 : a;
		carried.level[i] = 1;
		F.carried++;
		s.pending |= E.carried;
		return R.carried;
	}

	/**
	 * The hand has let a platelet go at x (and `a` across, if the scene has
	 * it). Event time. Returns a PLATELET_RESULT; the events follow in the
	 * next update.
	 */
	function release(x, a) {
		if (out.calm || s.ph === PH.BLOCKED || !Number.isFinite(x)) return R.none;
		if (s.ph === PH.WAIT) {
			// The lining is whole: nothing holds a platelet (F-101).
			F.beforeCrack++;
			return carry(x, a);
		}
		if (!onPatch(x, a)) return carry(x, a);
		if (s.ph === PH.PLUG) {
			F.joined++;
			return R.joins;
		}
		const i = s.placed;
		holds.x[i] = snap(x);
		holds.a[i] = !A || a === undefined ? 0 : a < A[0] ? A[0] : a > A[1] ? A[1] : a;
		holds.level[i] = 0;
		s.placed++;
		F.placed++;
		s.pending |= E.placed;
		s.hap = P.haptic.tick;
		if (s.placed >= NR) {
			// The third: from here the clot forms by itself.
			s.ph = PH.PLUG;
			s.plugT = 0;
			F.placeSeconds = s.crackT < 0 ? 0 : s.t - s.crackT;
			s.pending |= E.third;
		}
		write();
		return R.holds;
	}

	function write() {
		const t = s.plugT;
		const G = P.plug;
		out.phase = PLATELET_PHASES[s.ph];
		out.cracked = s.ph !== PH.WAIT;
		out.placed = s.placed;
		out.plugSeconds = t;
		const growing = s.ph >= PH.PLUG;
		out.cling = growing ? ramp(G.cling, t) : 0;
		out.pale = growing ? ramp(G.pale, t) : 0;
		out.threads = growing ? ramp(G.threads, t) : 0;
		out.red = growing ? ramp(G.red, t) : 0;
		const fill = growing ? (t < G.shutSeconds ? t / G.shutSeconds : 1) : 0;
		out.clotFill = fill;
		out.clotT = fill * T_END;
		out.clotLive = s.ph === PH.PLUG;
		clotCurves(out.clotT, curve);
		out.open = curve.d;
		out.flow = s.ph === PH.BLOCKED ? 0 : curve.q;
		out.blocked = s.ph === PH.BLOCKED;
		out.tearV = s.tearV;
		out.timeMode = s.ph === PH.PLUG ? 'fast' : s.ph === PH.BLOCKED ? 'still' : null;
		// The copy: shut at the model's block from the cue on; the times of
		// the pinch (F-224), but it follows no finger and never opens.
		heart.shown = s.shown;
		heart.shut = s.shown;
		heart.narrowing = s.shown ? 1 : 0;
		heart.flow = s.shown ? 0 : 1;
		heart.overlay = s.shown ? 1 : 0;
		heart.overlayLevel = s.level;
		heart.debt = s.shown ? Math.min(H.fallTo, s.hT / k) : 0;
		heart.motion = squeezeMotion(heart.debt);
		heart.beat = 1 - ((1 - beatFloor) * (1 - heart.motion)) / (1 - H.floor);
		heart.shutSeconds = s.shown ? s.hT : 0;
		heart.fell = s.fell;
		out.callback = s.level;
		out.done = s.ph === PH.BLOCKED && s.level >= 1;
		F.seconds = s.t;
	}

	/**
	 * Per frame. `cracked`: the lesson's tear has opened (it latches: a
	 * crack does not close); `dt` in seconds (clamped after a hitch); `calm`
	 * true = every timer stands and no release counts. Returns `out` (the
	 * same object every frame).
	 */
	function update(dt, cracked, calm) {
		out.events = 0;
		out.haptic = 0;
		out.clotFillChanged = out.tearVChanged = false;
		out.calm = !!calm;
		if (calm || !(dt > 0)) return out;
		const h = dt > MAX_STEP_SECONDS ? MAX_STEP_SECONDS : dt;
		let ev = s.pending;
		s.pending = 0;
		out.haptic = s.hap;
		s.hap = 0;
		s.t += h;
		if (s.ph === PH.WAIT && cracked) {
			s.ph = PH.PLACE;
			s.crackT = s.t;
			ev |= E.cracked;
		}
		for (let i = 0; i < s.placed; i++) if (holds.level[i] < 1) holds.level[i] = Math.min(1, holds.level[i] + h / P.spikeSeconds);
		// The ones the flow carries on: downstream, and out of sight inside
		// the piece.
		for (let i = 0; i < NCARRY; i++) {
			if (!(carried.level[i] > 0)) continue;
			cq[i] += h / P.carry.seconds;
			if (cq[i] >= 1) {
				carried.level[i] = 0;
				continue;
			}
			carried.x[i] = cfx[i] + (Math.max(END, cfx[i]) - cfx[i]) * cq[i];
			carried.level[i] = cq[i] < 0.5 ? 1 : 2 * (1 - cq[i]);
		}
		// The far model's first platelets, in step with the hand (optional).
		const target = s.ph === PH.WAIT ? s.tearV : tearForPlaced(s.placed);
		if (s.tearV < target) {
			s.tearV = Math.min(target, s.tearV + (s.ph >= PH.PLUG ? P.tearPerSecondAtThird : P.tearPerSecond) * h);
			out.tearVChanged = true;
		}
		if (s.ph === PH.PLUG) {
			// By itself: the 14 s run whatever the hands do.
			const G = P.plug;
			const was = s.plugT;
			s.plugT = Math.min(G.shutSeconds, was + h);
			// The story takes the clot once its tear is whole (it is within
			// half a second of the third; nothing has built up by then).
			out.clotFillChanged = s.tearV >= 1;
			if (was < G.pale[0] && s.plugT >= G.pale[0]) ev |= E.pale;
			if (was < G.threads[0] && s.plugT >= G.threads[0]) ev |= E.threads;
			if (was < G.red[0] && s.plugT >= G.red[0]) ev |= E.red;
			if (s.plugT >= G.shutSeconds) {
				s.ph = PH.BLOCKED;
				F.shutAt = s.t;
				ev |= E.shut;
			}
		} else if (s.ph === PH.BLOCKED && s.shown) {
			// The copy's clock: the overlay's ramp in real seconds, the
			// muscle's in the seconds of the unshortened event (F-224).
			s.hT += h;
			s.level = Math.min(1, s.level + h / H.overlayOnSeconds);
			if (!s.on && s.level >= 1) {
				s.on = true;
				ev |= E.overlayOn;
			}
			if (!s.fell && s.hT / k >= H.fallTo) {
				s.fell = true;
				ev |= E.motionFell;
			}
		}
		out.events = ev;
		write();
		return out;
	}

	function reset() {
		s.ph = PH.WAIT;
		s.placed = s.plugT = s.pending = s.hap = s.hT = s.level = s.carryNext = s.t = 0;
		s.crackT = -1;
		s.tearV = tearForPlaced(0);
		s.shown = s.on = s.fell = false;
		holds.x.fill(0);
		holds.a.fill(0);
		holds.level.fill(0);
		carried.x.fill(0);
		carried.a.fill(0);
		carried.level.fill(0);
		cfx.fill(0);
		cq.fill(0);
		F.placed = F.carried = F.beforeCrack = F.joined = F.presses = 0;
		F.placeSeconds = F.shutAt = -1;
		F.skipped = false;
		out.events = 0;
		out.haptic = 0;
		out.calm = false;
		out.clotFillChanged = out.tearVChanged = false;
		write();
	}

	write();
	return {
		out,
		/** The patch and the places for the art and the scene (the hand's
		 *  frame, model metres). `tearBefore`: play the lesson's tear to here
		 *  if `tearV` drives the far model. */
		geometry: Object.freeze({
			crackX: XC,
			patch: Object.freeze([X0, X1]),
			across: A ? Object.freeze(A.slice()) : null,
			plateletWidth: W,
			endX: END,
			slots: Object.freeze(slotList),
			slotOnPatch: Object.freeze(slotList.map((x) => onPatch(x))),
			tearBefore: tearForPlaced(0),
			shutSeconds: P.plug.shutSeconds,
			R: PLATELET_REPLAY,
		}),
		update,
		release,
		/** The same for one of `geometry.slots` (anything else: nothing). */
		place(slot) {
			return Number.isInteger(slot) && slot >= 0 && slot < slotList.length ? release(slotList[slot]) : R.none;
		},
		/** The lesson's cue (after PLAT.fbr.5): the heart copy shows the
		 *  block from now on. False before the channel is shut. */
		showCopy() {
			if (s.ph !== PH.BLOCKED || out.calm) return false;
			if (!s.shown) {
				s.shown = true;
				s.pending |= E.copyShown;
				write();
			}
			return true;
		},
		/** A press on the copy's artery: counted, answered by an event, and
		 *  nothing changes - this blockage does not open by hand. Always false. */
		press() {
			if (!s.shown || out.calm) return false;
			F.presses++;
			s.pending |= E.pressed;
			return false;
		},
		reset,
		/** "Skip step": the channel shut at once - the three hold (the ones
		 *  not placed yet at the patch's free places), the story's values at
		 *  their ends (`clotFillChanged`, `tearVChanged` are set: push them);
		 *  the heart copy still waits for its cue. */
		skip() {
			if (s.ph !== PH.BLOCKED) {
				for (let n = 0; s.placed < NR; n++) {
					holds.x[s.placed] = snap(X0 + ((n + 0.5) * (X1 - X0)) / NR);
					holds.a[s.placed] = A ? (A[0] + A[1]) / 2 : 0;
					s.placed++;
				}
				holds.level.fill(1);
				carried.level.fill(0);
				s.ph = PH.BLOCKED;
				s.plugT = P.plug.shutSeconds;
				s.tearV = 1;
				F.shutAt = s.t;
			}
			s.pending = 0;
			s.hap = 0;
			F.skipped = true;
			out.events = 0;
			out.haptic = 0;
			write();
			out.clotFillChanged = out.tearVChanged = true;
		},
		/** A copy of the outputs (audits, dev read-outs; allocates). */
		status() {
			return Object.assign({}, out, {
				holds: { count: NR, x: holds.x.slice(), a: holds.a.slice(), level: holds.level.slice() },
				carried: { count: NCARRY, x: carried.x.slice(), a: carried.a.slice(), level: carried.level.slice() },
				heart: Object.assign({}, heart),
				facts: Object.assign({}, F),
			});
		},
	};
}

/**
 * Self-test of the platelet beat (event time, allocates; no GPU, no
 * three.js: runs in the browser inside selftestV31 as V-46..V-49 and under
 * node).
 * @returns {{ pass: boolean, rows: Record<string, { key: string, pass:
 *   boolean, value: object, line: string }>, numbers: object }}
 */
export function auditPlateletCrew() {
	const E = PLATELET_EVENT;
	const R = PLATELET_RESULT;
	const H = HEART_SQUEEZE;
	const G = P.plug;
	const eps = 1e-9;
	const r3 = (v) => Math.round(v * 1000) / 1000;
	const rows = {};
	const add = (key, pass, value, line) => (rows[key] = { key, pass: !!pass, value, line });
	const run = (crew, seconds, hz, each, cracked = true, t0 = 0) => {
		const n = Math.round(seconds * hz);
		for (let i = 1; i <= n; i++) {
			const o = crew.update(1 / hz, cracked, false);
			if (each) each(o, t0 + i / hz);
		}
		return t0 + n / hz;
	};
	const names = (bits) => Object.keys(E).filter((n) => bits & E[n]);
	/** A crew with the crack open and `n` platelets on the patch. */
	const placedCrew = (n, options) => {
		const crew = createPlateletCrew(options);
		crew.update(1 / 90, true, false);
		const g = crew.geometry;
		for (let i = 0; i < n; i++) crew.release(g.patch[0] + ((i + 0.5) * (g.patch[1] - g.patch[0])) / 3);
		return crew;
	};

	/* ---- platelets hold only on the tear patch ---- */
	{
		const bad = { before: 0, where: 0, snap: 0, overlap: 0, slots: 0, spike: 0, tick: 0, calm: 0, across: 0, noCue: 0 };
		const g = createPlateletCrew().geometry;
		const w = g.plateletWidth;
		// Before the crack nothing holds anywhere: the lining is whole.
		{
			const crew = createPlateletCrew();
			crew.update(1 / 90, false, false);
			for (let i = 0; i <= 40; i++) if (crew.release(g.patch[0] - 0.05 + (i / 40) * (g.patch[1] - g.patch[0] + 0.1)) !== R.carried) bad.before++;
			const o = crew.update(1 / 90, false, false);
			if (o.placed !== 0 || o.facts.beforeCrack !== 41 || o.facts.carried !== 41 || !(o.events & E.carried) || o.events & E.placed || o.haptic !== 0 || o.phase !== 'WAIT') bad.before++;
		}
		// With the crack open, a release at every place along the piece: it
		// holds exactly when it is inside the patch or within one platelet
		// width of its outline - and then it lies ON the patch.
		let held = 0;
		let carried = 0;
		for (let i = 0; i <= 400; i++) {
			const x = g.patch[0] - 0.06 + (i / 400) * (g.patch[1] - g.patch[0] + 0.16);
			const crew = createPlateletCrew();
			crew.update(1 / 90, true, false);
			const res = crew.release(x);
			const want = x >= g.patch[0] - w && x <= g.patch[1] + w;
			if ((res === R.holds) !== want || (res === R.carried) === want) bad.where++;
			const o = crew.update(1 / 90, true, false);
			if (res === R.holds) {
				held++;
				if (o.holds.x[0] < g.patch[0] - 1e-7 || o.holds.x[0] > g.patch[1] + 1e-7 || Math.abs(o.holds.x[0] - Math.min(g.patch[1] - w / 2, Math.max(g.patch[0] + w / 2, x))) > 1e-7) bad.snap++;
				// One tick of the one strength, on the next frame only.
				if (o.haptic !== P.haptic.tick || !(o.events & E.placed) || o.placed !== 1) bad.tick++;
				if (crew.update(1 / 90, true, false).haptic !== 0) bad.tick++;
			} else {
				carried++;
				// Carried on: downstream only, fading, gone inside the piece; no
				// tick, no other cue, nothing held.
				if (o.haptic !== 0 || o.placed !== 0 || names(o.events).join() !== 'carried') bad.noCue++;
				let last = x;
				let gone = false;
				run(crew, P.carry.seconds + 0.2, 90, (q) => {
					if (q.carried.level[0] > 0 && (q.carried.x[0] < last - 1e-7 || q.carried.x[0] > Math.max(g.endX, x) + 1e-7)) bad.noCue++;
					if (q.carried.level[0] > 0) last = q.carried.x[0];
					else gone = true;
					if (q.haptic !== 0 || q.events !== 0) bad.noCue++;
				});
				if (!gone) bad.noCue++;
			}
		}
		// Three at one place: each a platelet width clear of the others, all
		// on the patch; within 0.5 s each is spiked.
		{
			const crew = createPlateletCrew();
			crew.update(1 / 90, true, false);
			const x = (g.patch[0] + g.patch[1]) / 2;
			for (let i = 0; i < 3; i++) if (crew.release(x) !== R.holds) bad.overlap++;
			const o = crew.update(1 / 90, true, false);
			for (let i = 0; i < 3; i++) {
				if (o.holds.x[i] < g.patch[0] || o.holds.x[i] > g.patch[1]) bad.overlap++;
				for (let j = 0; j < i; j++) if (Math.abs(o.holds.x[i] - o.holds.x[j]) < w - 1e-7) bad.overlap++;
			}
			run(crew, P.spikeSeconds, 90);
			if (crew.out.holds.level.some((l) => l !== 1)) bad.spike++;
		}
		// The places of place(slot): the patch's take, the others do not.
		{
			if (g.slots.length !== 7 || g.slotOnPatch.join() !== 'false,false,true,true,true,false,false') bad.slots++;
			const crew = createPlateletCrew();
			crew.update(1 / 90, true, false);
			const got = g.slots.map((_, i) => crew.place(i));
			if (got.join() !== [R.carried, R.carried, R.holds, R.holds, R.holds, R.carried, R.carried].join() || crew.place(7) !== R.none || crew.place(-1) !== R.none || crew.place(1.5) !== R.none) bad.slots++;
		}
		// With an `across`, the patch is a patch in both directions.
		{
			const crew = createPlateletCrew({ across: [-0.01, 0.01] });
			crew.update(1 / 90, true, false);
			const x = (g.patch[0] + g.patch[1]) / 2;
			if (crew.release(x, 0.02) !== R.carried || crew.release(x, 0.01 + 0.9 * w) !== R.holds || crew.release(x, -0.005) !== R.holds || Math.abs(crew.out.holds.a[0] - 0.01) > 1e-7) bad.across++;
		}
		// Calm: no release counts.
		{
			const crew = createPlateletCrew();
			crew.update(1 / 90, true, false);
			crew.update(1 / 90, true, true);
			if (crew.release((g.patch[0] + g.patch[1]) / 2) !== R.none || crew.place(3) !== R.none || crew.out.placed !== 0 || crew.out.facts.carried !== 0) bad.calm++;
		}
		add('patch', Object.values(bad).every((v) => v === 0) && held > 0 && carried > 0, { bad, releasesAlongThePiece: 401, held, carried, patchMm: P.patchMm, plateletWidthModelMm: r3(w * 1000), plateletWidthRealMm: r3(w / P.scale) }, 'platelets by hand: before the crack nothing holds anywhere (the lining is whole); with the crack open, of 401 releases along the piece a platelet holds exactly when it is inside the tear patch or within one platelet width of its outline, and it then lies ON the patch (F-101 B-1: the opened core and the torn rim, the one patch of sim and art); anywhere else it is carried downstream, fades and is gone inside the piece - no tick, no other event, nothing a "wrong"; three released at one place hold a platelet width apart and are spiked within 0.5 s; a platelet that holds gives ONE tick of the one strength; of the seven places of place(slot) the three on the patch take; Calm: no release counts');
	}

	/* ---- the plug only after the third, and then by itself ---- */
	{
		const bad = { early: 0, start: 0, rate: 0, windows: 0, order: 0, flow: 0, events: 0, hands: 0, pace: 0, joins: 0, replay: 0 };
		// None, one or two placed, 60 s: nothing grows.
		for (let n = 0; n < 3; n++) {
			const crew = placedCrew(n);
			run(crew, 60, 90, (o) => {
				if (o.clotFill !== 0 || o.clotFillChanged || o.blocked || o.phase !== 'PLACE' || o.pale !== 0 || o.red !== 0 || o.flow !== 1 || o.timeMode !== null) bad.early++;
			});
			if (crew.out.placed !== n || Math.abs(crew.out.tearV - tearForPlaced(n)) > eps) bad.early++;
		}
		// The third: 14 s, at one rate, whatever the hands do meanwhile.
		const seen = {};
		const timeline = (meddle, hz = 90) => {
			const crew = placedCrew(3);
			const g = crew.geometry;
			const at = {};
			let lastFill = 0;
			let lastOpen = 1;
			let lastFlow = 1;
			let frames = 0;
			run(crew, 20, hz, (o, t) => {
				frames++;
				if (meddle && frames % 7 === 0) {
					// Platelets thrown at the patch and beside it, a press, the cue.
					const res = crew.release(frames % 14 === 0 ? g.patch[0] + 0.01 : g.patch[1] + 0.05);
					if (o.phase === 'PLUG' && res !== (frames % 14 === 0 ? R.joins : R.carried)) bad.joins++;
					if (o.phase === 'BLOCKED' && res !== R.none) bad.joins++;
					crew.press();
				}
				for (const n of names(o.events)) if (!(n in at)) at[n] = t;
				if (o.clotFill < lastFill - eps || o.open > lastOpen + eps || o.flow > lastFlow + eps) bad.order++;
				if (o.phase === 'PLUG') {
					// One rate: fill = t / 14; the clot time is the laboratory's.
					if (Math.abs(o.clotFill - o.plugSeconds / G.shutSeconds) > eps || Math.abs(o.clotT - o.clotFill * CLOT_T.closed) > eps || o.clotFillChanged !== (o.tearV >= 1) || (o.plugSeconds > 0.6 && !o.clotFillChanged) || !o.clotLive || o.timeMode !== 'fast' || o.R !== PLATELET_REPLAY) bad.rate++;
					// The flow still passes until the shut (the last frame's value
					// may round to nothing).
					if ((o.plugSeconds < G.shutSeconds - 0.05 && !(o.flow > 0)) || o.blocked) bad.flow++;
					// Bio's windows: no pale mass before 1 s, no red before 7 s.
					if ((o.plugSeconds < G.pale[0] - eps && o.pale !== 0) || (o.plugSeconds < G.red[0] - eps && o.red !== 0) || (o.plugSeconds < G.threads[0] - eps && o.threads !== 0) || (o.plugSeconds >= G.pale[1] && o.pale !== 1) || (o.plugSeconds >= G.cling[1] && o.cling !== 1)) bad.windows++;
				}
				if (o.phase === 'BLOCKED' && (o.clotFill !== 1 || o.flow !== 0 || o.open !== 0 || !o.blocked || o.clotLive || o.timeMode !== 'still' || o.red !== 1 || o.threads !== 1)) bad.flow++;
				lastFill = o.clotFill;
				lastOpen = o.open;
				lastFlow = o.flow;
			});
			return { at, facts: crew.status().facts };
		};
		const quiet = timeline(false);
		const busy = timeline(true);
		const slow = timeline(false, 72);
		seen.quiet = Object.fromEntries(Object.entries(quiet.at).map(([n, t]) => [n, r3(t)]));
		const near = (t, want, hz = 90) => Math.abs(t - want) <= 1.5 / hz;
		// third at the first frame, then pale 1 s, threads 4 s, red 7 s, shut 14 s.
		if (!near(quiet.at.third, 0) || !near(quiet.at.pale, 1) || !near(quiet.at.threads, 4) || !near(quiet.at.red, 7) || !near(quiet.at.shut, 14) || 'copyShown' in quiet.at) bad.events++;
		// The hands change nothing of it; nor does the frame rate.
		for (const n of ['pale', 'threads', 'red', 'shut']) {
			if (busy.at[n] !== quiet.at[n]) bad.hands++;
			if (!near(slow.at[n], quiet.at[n], 72)) bad.pace++;
		}
		if (!(busy.facts.joined > 0) || !(busy.facts.carried > 0) || busy.facts.placed !== 3 || busy.facts.presses !== 0) bad.hands++;
		// The growth does not depend on how fast the three were placed.
		for (const gap of [0, 0.3, 20]) {
			const crew = createPlateletCrew();
			const g = crew.geometry;
			let t = run(crew, 0.1, 90);
			let third = -1;
			let shut = -1;
			for (let i = 0; i < 3; i++) {
				crew.release(g.patch[0] + ((i + 0.5) * (g.patch[1] - g.patch[0])) / 3);
				t = run(crew, gap + 1 / 90, 90, (o, tt) => {
					if (o.events & E.third) third = tt;
					if (o.events & E.shut) shut = tt;
				}, true, t);
			}
			run(crew, 16, 90, (o, tt) => {
				if (o.events & E.shut) shut = tt;
			}, true, t);
			if (!near(shut - third, G.shutSeconds) || Math.abs(crew.out.facts.placeSeconds - 2 * (gap + 1 / 90)) > 0.12) bad.pace++;
		}
		// The replay factor is the laboratory's 17 min over the 14 s played;
		// with it the laboratory curves agree with bio's seconds: nothing
		// builds in the first second, the red part starts at 7 s.
		const curveAt = (sec) => clotCurves((sec / G.shutSeconds) * CLOT_T.closed, {});
		const closedAt = (sec) => 1 - curveAt(sec).d;
		const redFrom = 0.25;
		if (Math.abs(PLATELET_REPLAY - (CLOT_T.closed * 60) / G.shutSeconds) > eps || Math.round(PLATELET_REPLAY) !== 73 || closedAt(0.8) !== 0 || !(closedAt(1.2) > 0) || !(closedAt(6.9) < redFrom) || !(closedAt(7.3) > redFrom) || curveAt(14).q !== 0 || !(curveAt(13.9).q > 0)) bad.replay++;
		add('plug', Object.values(bad).every((v) => v === 0), { bad, eventsAtSeconds: seen.quiet, R: r3(PLATELET_REPLAY), closedShareAt: { s1: r3(closedAt(1)), s6: r3(closedAt(6)), s7: r3(closedAt(7)), s10: r3(closedAt(10)), s14: closedAt(14) }, meddling: busy.facts }, 'the plug: with none, one or two platelets nothing grows in 60 s; with the third the clot forms BY ITSELF - the story\'s fill runs 0 -> 1 in 14 s at one rate (clot time = fill x 17 laboratory minutes; replay factor 17 min / 14 s = 73, computed), the pale mass from 1 s, the threads from 4 s, the red part from 7 s, the shut at 14 s (bio 3.2), and with that one rate the laboratory curves agree: no build-up in the first second, the closed share passes the story\'s start of the red part at 7 s, q = 0 at 14 s and not before; fill never falls, the flow passes until the shut and is 0 from it; platelets thrown at the patch meanwhile only join, beside it they are carried on, and neither they nor the frame rate nor the pace of the first three move a single event (F-101, F-103, F-107, F-154)');
	}

	/* ---- the heart copy: the pinch's picture, and no hand opens it ---- */
	{
		const bad = { early: 0, overlay: 0, motion: 0, beat: 0, press: 0, never: 0, scale: 0, side: 0, label: 0 };
		// Before the shut the cue is refused and the copy shows nothing.
		{
			const crew = placedCrew(3);
			run(crew, 5, 90);
			if (crew.showCopy() !== false || crew.press() !== false || crew.out.heart.shown || crew.out.heart.overlay !== 0 || crew.out.callback !== 0) bad.early++;
			run(crew, 10, 90);
			// Shut, but no cue yet: still nothing on the copy, 30 s long.
			run(crew, 30, 90, (o) => {
				if (o.heart.shown || o.heart.overlayLevel !== 0 || o.heart.motion !== 1 || o.heart.beat !== 1 || o.done) bad.early++;
			});
			if (!crew.out.blocked) bad.early++;
		}
		const copy = (options, presses) => {
			const crew = placedCrew(3, options);
			run(crew, 14.1, 90);
			const ok = crew.showCopy();
			const at = {};
			const trace = [];
			let minMotion = 1;
			let frames = 0;
			run(crew, 200, 90, (o, t) => {
				frames++;
				if (presses && frames % 30 === 0 && crew.press() !== false) bad.press++;
				for (const n of names(o.events)) if (!(n in at)) at[n] = t;
				const hh = o.heart;
				if (!hh.shown || !hh.shut || hh.narrowing !== 1 || hh.flow !== 0 || hh.overlay !== 1 || !o.blocked || o.flow !== 0 || o.clotFill !== 1) bad.never++;
				if (hh.motion < H.floor - eps || hh.motion > 1 || hh.beat < H.beatMain - eps || hh.beat > 1 || hh.overlayLevel < 0 || hh.overlayLevel > 1) bad.motion++;
				if (hh.motion < minMotion) minMotion = hh.motion;
				if (frames % 90 === 0) trace.push(r3(hh.overlayLevel), r3(hh.motion), r3(hh.beat));
			});
			return { ok, at, trace: trace.join(), end: crew.status(), minMotion };
		};
		const plain = copy({}, false);
		const pressed = copy({}, true);
		const tk = 1 / 90;
		// The overlay within a second; the contraction whole for 10 s, at its
		// floor of 0.1 from 30 s; the felt beat down to 0.67; real speed.
		if (!plain.ok || Math.abs(plain.at.copyShown - tk) > tk || Math.abs(plain.at.overlayOn - H.overlayOnSeconds) > 2 * tk || plain.at.overlayOn > 1) bad.overlay++;
		if (Math.abs(plain.at.motionFell - H.fallTo) > 2 * tk || Math.abs(plain.minMotion - H.floor) > eps || Math.abs(plain.end.heart.motion - 0.1) > eps || !plain.end.heart.fell) bad.motion++;
		if (Math.abs(plain.end.heart.beat - 47 / 70) > eps || plain.end.heart.labelKey !== 'realSpeed' || !plain.end.done) bad.beat++;
		{
			const crew = placedCrew(3);
			run(crew, 14.1, 90);
			crew.showCopy();
			run(crew, H.fallFrom, 90);
			if (crew.out.heart.motion !== 1 || crew.out.heart.beat !== 1) bad.motion++;
			run(crew, 10, 90);
			if (!(crew.out.heart.motion < 0.6 && crew.out.heart.motion > 0.5)) bad.motion++;
		}
		// A press: counted, answered, and the picture is the same frame for
		// frame; 200 s on it has not opened.
		if (pressed.trace !== plain.trace || pressed.end.facts.presses < 500 || !('pressed' in pressed.at) || plain.end.facts.presses !== 0 || 'pressed' in plain.at || pressed.end.heart.shutSeconds < 199) bad.press++;
		// One shortening factor, as the pinch's: the muscle's times scale,
		// the overlay's ramp does not; a side branch leaves the beat whole.
		const half = copy({ timeScale: 0.5 }, false);
		if (Math.abs(half.at.motionFell - H.fallTo * 0.5) > 2 * tk || Math.abs(half.at.overlayOn - H.overlayOnSeconds) > 2 * tk || half.end.heart.labelKey !== 'shortened' || createPlateletCrew({ timeScale: 0.01 }).out.heart.timeScale !== H.minTimeScale) bad.scale++;
		const side = copy({ main: false }, false);
		if (side.end.heart.beat !== 1 || Math.abs(side.end.heart.motion - H.floor) > eps) bad.side++;
		// No field of a colour, here or on the copy.
		if ([...Object.keys(plain.end), ...Object.keys(plain.end.heart)].some((key) => /colou?r|pale$|tint|grey|gray/i.test(key) && key !== 'pale')) bad.label++;
		add('copy', Object.values(bad).every((v) => v === 0), { bad, atSecondsAfterTheCue: Object.fromEntries(Object.entries(plain.at).map(([n, t]) => [n, r3(t)])), end: { motion: r3(plain.end.heart.motion), beat: r3(plain.end.heart.beat), presses: pressed.end.facts.presses } }, 'the heart copy: before the shut the cue is refused, and without the cue the copy shows nothing; from the cue its artery is shut at the model\'s block and the pinch\'s picture runs with the pinch\'s own real times (F-224) - the supply overlay fully on within a second, the fed area\'s contraction whole for 10 s and at its floor of 0.1 from 30 s, the felt beat down to 47 / 70, «Бодит хурд»; a press on its artery is counted and answered and changes nothing (the same picture frame for frame with 600 presses), and after 200 s it has not opened; one shortening factor scales the muscle\'s times only, a side branch leaves the beat whole; no output is a colour');
	}

	/* ---- bounds, determinism, Calm, skip, reset ---- */
	{
		const bad = { range: 0, notFinite: 0, twin: 0, calm: 0, calmTwin: 0, skip: 0, reset: 0, tear: 0, words: 0 };
		// A restless seeded pair of hands for 120 s.
		const trace = (seed, calmAt) => {
			let v = seed >>> 0;
			const r = () => ((v = (Math.imul(v, 1103515245) + 12345) >>> 0) / 4294967296);
			const crew = createPlateletCrew();
			const g = crew.geometry;
			const sum = [];
			let lastTear = crew.out.tearV;
			for (let i = 1; i <= 120 * 90; i++) {
				if (calmAt && i === calmAt) {
					const was = crew.status();
					for (let n = 0; n < 200; n++) {
						const o = crew.update(1 / 90, true, true);
						if (!o.calm || o.events !== 0 || o.haptic !== 0 || o.clotFillChanged || o.tearVChanged) bad.calm++;
						if (crew.release(g.patch[0] + 0.01) !== R.none || crew.showCopy() !== false || crew.press() !== false) bad.calm++;
					}
					const after = crew.status();
					after.calm = was.calm = false;
					was.events = was.haptic = 0;
					was.clotFillChanged = was.tearVChanged = false;
					if (JSON.stringify(after) !== JSON.stringify(was)) bad.calm++;
				}
				const o = crew.update(1 / 90, i > 270, false);
				// The hands act between the frames.
				const u = r();
				if (u < 0.01) crew.release(g.patch[0] - 0.05 + r() * (g.patch[1] - g.patch[0] + 0.15));
				else if (u < 0.012) crew.showCopy();
				else if (u < 0.02) crew.press();
				const nums = [o.plugSeconds, o.cling, o.pale, o.threads, o.red, o.clotFill, o.clotT, o.tearV, o.open, o.flow, o.callback, o.haptic, o.heart.overlayLevel, o.heart.motion, o.heart.beat, o.heart.debt];
				for (const x of nums) if (!Number.isFinite(x)) bad.notFinite++;
				if (o.placed < 0 || o.placed > 3 || o.clotFill < 0 || o.clotFill > 1 || o.cling < 0 || o.cling > 1 || o.pale < 0 || o.pale > 1 || o.threads < 0 || o.threads > 1 || o.red < 0 || o.red > 1 || o.open < 0 || o.open > 1 || o.flow < 0 || o.flow > 1 || o.tearV < g.tearBefore - eps || o.tearV > 1 || o.tearV < lastTear - eps || (o.haptic !== 0 && o.haptic !== P.haptic.tick) || o.callback < 0 || o.callback > 1 || o.heart.motion < H.floor - eps || o.heart.motion > 1 || o.heart.beat < H.beatMain - eps || o.heart.beat > 1) bad.range++;
				// The hand's platelets always lie on the patch; the plug needs three.
				for (let n = 0; n < o.placed; n++) if (o.holds.x[n] < g.patch[0] - 1e-7 || o.holds.x[n] > g.patch[1] + 1e-7 || o.holds.level[n] < 0 || o.holds.level[n] > 1) bad.range++;
				if ((o.clotFill > 0 || o.blocked) && o.placed !== 3) bad.range++;
				if (o.done !== (o.blocked && o.callback >= 1) || (o.heart.shown && !o.blocked)) bad.range++;
				lastTear = o.tearV;
				if (i % 90 === 0) sum.push(o.phase, o.placed, r3(o.clotFill), r3(o.tearV), r3(o.callback), r3(o.heart.motion), o.facts.carried, o.facts.joined);
			}
			return { key: sum.join(), end: crew.status() };
		};
		const a = trace(5, 0);
		const b = trace(5, 0);
		const c = trace(5, 3000);
		if (a.key !== b.key || JSON.stringify(a.end) !== JSON.stringify(b.end)) bad.twin++;
		if (a.key !== c.key) bad.calmTwin++;
		// Calm in every phase: the timers stand.
		for (const at of [0.5, 3, 10, 20]) {
			const crew = placedCrew(at < 1 ? 1 : 3);
			run(crew, at, 90);
			if (at > 15) crew.showCopy();
			run(crew, 2, 90);
			const was = crew.status();
			for (let n = 0; n < 900; n++) crew.update(1 / 90, true, true);
			const after = crew.status();
			after.calm = was.calm = false;
			was.events = was.haptic = 0;
			was.clotFillChanged = was.tearVChanged = false;
			if (JSON.stringify(after) !== JSON.stringify(was)) bad.calm++;
		}
		// The optional tear value: just under the story's first platelet with
		// none placed, 1 with the third, never back.
		if (!(tearForPlaced(0) < SECTION_HOLDS.tear.from) || tearForPlaced(3) !== 1 || !(tearForPlaced(1) < tearForPlaced(2)) || !(tearForPlaced(2) < 1) || createPlateletCrew().geometry.tearBefore !== tearForPlaced(0)) bad.tear++;
		{
			const crew = placedCrew(3);
			let changes = 0;
			run(crew, 3, 90, (o) => {
				if (o.tearVChanged) changes++;
			});
			if (crew.out.tearV !== 1 || changes < 10) bad.tear++;
		}
		// Skip from every phase: the channel shut, three on the patch, the
		// story's values at their ends and flagged; the copy waits for its cue.
		for (const [n, after, cracked] of [[0, 0, false], [0, 1, true], [2, 1, true], [3, 5, true], [3, 15, true]]) {
			const crew = createPlateletCrew();
			const g = crew.geometry;
			crew.update(1 / 90, cracked, false);
			for (let i = 0; i < n; i++) crew.release(g.patch[0] + 0.004 + 0.012 * i);
			run(crew, after, 90, null, cracked);
			crew.skip();
			const o = crew.status();
			if (o.phase !== 'BLOCKED' || !o.blocked || o.placed !== 3 || o.clotFill !== 1 || o.flow !== 0 || o.tearV !== 1 || !o.clotFillChanged || !o.tearVChanged || o.clotLive || !o.facts.skipped || o.events !== 0 || o.heart.shown || o.done || o.timeMode !== 'still') bad.skip++;
			for (let i = 0; i < 3; i++) {
				if (o.holds.x[i] < g.patch[0] || o.holds.x[i] > g.patch[1] || o.holds.level[i] !== 1) bad.skip++;
				for (let j = 0; j < i; j++) if (Math.abs(o.holds.x[i] - o.holds.x[j]) < g.plateletWidth - 1e-7) bad.skip++;
			}
			// Then the cue works as after a played beat.
			if (!crew.showCopy()) bad.skip++;
			run(crew, 2, 90);
			if (!crew.out.done || crew.out.callback !== 1) bad.skip++;
			crew.reset();
			if (JSON.stringify(crew.status()) !== JSON.stringify(createPlateletCrew().status())) bad.reset++;
		}
		// No key or event is a word of a score or a verdict.
		const crew = createPlateletCrew();
		const words = [...Object.keys(crew.out), ...Object.keys(crew.out.facts), ...Object.keys(crew.out.heart), ...Object.keys(E), ...Object.keys(R), ...PLATELET_PHASES, ...Object.keys(P)].flatMap((w) => (w === w.toUpperCase() ? w.split('_') : w.split(/(?=[A-Z])/)).map((p) => p.toLowerCase()));
		const hit = words.filter((w) => /^(score|scores|point|points|reward|bonus|star|stars|win|won|lose|lost|fail|failed|miss|missed|wrong|right|good|bad|best|worst|fault|blame|fast|slow)$/.test(w) && w !== 'fast');
		if (hit.length) bad.words++;
		add('bounds', Object.values(bad).every((v) => v === 0), { bad, end: { phase: a.end.phase, placed: a.end.placed, carried: a.end.facts.carried, joined: a.end.facts.joined, presses: a.end.facts.presses }, tearByPlaced: [0, 1, 2, 3].map((n) => r3(tearForPlaced(n))), judging: hit }, 'platelet beat, a restless seeded pair of hands for 120 s: every output finite and inside its range, the hand\'s platelets always on the patch, no clot without the three, the optional tear value never back; the same hands give the same beat frame for frame; 200 Calm frames in the middle - and 10 s of Calm in every phase - change nothing, no release, cue or press counts in Calm, and the beat goes on as if they had not been; skip() from every phase gives the shut channel with three platelets on the patch and the story\'s values at their ends, flagged for the scene, and the copy still waits for its cue; reset() is a fresh beat; no key or event is a word of a score or a verdict');
	}

	const list = Object.values(rows);
	return { pass: list.every((r) => r.pass), rows, numbers: { table: PLATELET_CREW, R: PLATELET_REPLAY, rows: list.map((r) => ({ key: r.key, pass: r.pass })) } };
}
