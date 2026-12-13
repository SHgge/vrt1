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
import { CLOT_D_SIZEABLE, CLOT_T, MAX_STEP_SECONDS, MODEL_ENLARGEMENT, MODEL_MAGNIFICATION, MODEL_M_PER_MM, PLATELET_DIAMETER_UM, RED_DIAMETER_UM } from './params.js';
import { HEART_SQUEEZE, squeezeMotion } from './heart-squeeze.js';
import { SECTION_HOLDS, SECTION_SCALE } from './params-v31.js';
import { clotCurves, openDiameter } from './clot.js';
import { formatMm, measureChannel } from './channel-measure.js';
import { smooth01 } from './flow.js';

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
	/** H7+ (T-013, D-063; createPlateletCrew({ threads: true }) only - the
	 *  beat as built is untouched without it): after the three, the clump,
	 *  then the student draws fibrin threads in stages, the flow brings red
	 *  cells into the net, and the channel shuts by itself. "bio" = owner-
	 *  try review 2.2 and the answer BQ-C1 (copied; F-250); "design" = a
	 *  feel value that claims nothing. See createPlateletCrew's notes. */
	threads: Object.freeze({
		/** Stages and hand threads per stage: 3 x 2 = 6, an illustration
		 *  number (FIBR.note.2) (bio). */
		stages: 3,
		perStage: 2,
		/** No thread started for this long: one forms by itself between the
		 *  two nearest anchors; every player ends the same (bio). */
		assistS: 4,
		/** The DRAWN closed share of the channel: after the platelet plug,
		 *  then after each stage (bio 2.2, V6 b399b91; authored). */
		closed: Object.freeze([0.3, 0.5, 0.7, 0.85]),
		/** Red cells held in the net after each stage, IN ALL (3, then 5,
		 *  then 8; mostly on the up- and downstream faces, the part over the
		 *  tear stays pale) (bio; authored). */
		caught: Object.freeze([3, 5, 8]),
		/** From 0.85 to shut by itself (PLAT.fbr.3) (bio: about 4 s). */
		toShutS: 4,
		/** A stage's play once its two threads have formed: the model's finer
		 *  net round them, its red cells brought by the flow, the narrowing
		 *  (design). The plug grows to 0.3 over bio's pale window (1-6 s). */
		stagePlayS: 3,
		/** A thread forms along the drag in this long; the next one starts
		 *  forming no sooner than this after the last (a faster hand is not
		 *  followed faster; nothing is scored by speed) (design). */
		formS: 0.6,
		minGapS: 1.0,
		/** A red cell is carried in by the flow over this long, from this far
		 *  upstream of the clot (real mm) (design). */
		arriveS: 1.5,
		fromMm: 3,
		/** The generous snap: the clot and this many platelet widths round it
		 *  are anchors (design). */
		snapWidths: 1,
		/** H6's inner width at 65, real mm (the sim's value, 0.75): the
		 *  read-out is W = this x sqrt(1 - drawn closed share) (bio BQ-C1). */
		width65Mm: measureChannel(SECTION_HOLDS.age.stops[SECTION_HOLDS.age.stops.length - 1]).channelMm,
	}),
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
	/** H7+ only (`threads: true`). The clump covers the crack: drawn closed
	 *  share 0.3, the first measurement (C1, CLOT.fbr.1). In this mode
	 *  `threads` = the first thread has formed (FIBR.fbr.1) and `red` = the
	 *  first red cell is held (FIBR.fbr.2). */
	plugged: 4096,
	/** A thread has formed (one neutral tick for a hand's; FIBR.note.2 in
	 *  turn); `assisted` with it when it formed by itself. */
	formed: 8192,
	assisted: 16384,
	/** A drag that started or ended off the clot: no thread (FIBR.fbr.4,
	 *  the lesson shows it once; no "wrong" cue). */
	refused: 32768,
	/** A stage's net, red cells and narrowing have played (after stage 2:
	 *  FIBR.fbr.3). `out.stagesPlayed` says which. */
	stage: 65536,
});

/** What a drawn thread did (the return of `thread`; H7+ only). */
export const THREAD_RESULT = Object.freeze({
	/** Nothing: not open, Calm, the six are drawn, the channel is shut, or a
	 *  drag from an anchor to itself (the trace fades). */
	none: 0,
	/** A thread forms along the drag. */
	formed: 1,
	/** Started or ended off the clot (whole lining, the unbroken cap,
	 *  mid-stream): no thread forms (FIBR.fbr.4). */
	refused: 2,
});

/** Kinds of anchor a thread may start and end on (H7+). */
export const THREAD_ANCHOR = Object.freeze({ platelet: 0, mass: 1, rim: 2, thread: 3 });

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

/** H7+: the story's fill (clot time / 17 min) at which the laboratory
 *  curve's closed share 1 - d^2 is `o` (the inverse of clot.js
 *  openDiameter), so the far model shows the DRAWN closed share. */
export function fillOfClosedShare(o) {
	if (!(o > 0)) return 0;
	const d = Math.sqrt(Math.max(0, 1 - Math.min(1, o)));
	const T = d >= CLOT_D_SIZEABLE ? CLOT_T.firstBuild + ((1 - d) / (1 - CLOT_D_SIZEABLE)) * (CLOT_T.sizeable - CLOT_T.firstBuild) : CLOT_T.sizeable + (1 - d / CLOT_D_SIZEABLE) * (CLOT_T.closed - CLOT_T.sizeable);
	return T / CLOT_T.closed;
}

/** H7+: the read-out of H6's caliper for a drawn closed share (bio BQ-C1):
 *  W = 0.75 mm x sqrt(1 - share) - the round channel of equal open area is
 *  the sim's working only, never a word on screen. */
export function threadWidthMm(closed) {
	return P.threads.width65Mm * Math.sqrt(Math.max(0, 1 - Math.min(1, closed)));
}

/** H7+: NOTE.note.6's {KF} for a thread drawn `drawnM` wide in a frame of
 *  magnification M (fibrin 0.1-0.2 um, F-109): computed, never typed; at M
 *  145 a 2 mm strand is about 90 (bio 2.2). Two significant figures. */
export function fibrinThreadFactor(drawnM, magnification) {
	const kf = drawnM / (0.15e-6 * magnification);
	if (!(kf > 0)) return 0;
	const e = Math.pow(10, Math.floor(Math.log10(kf)) - 1);
	return Math.round(kf / e) * e;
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
	// H7+ (`threads: true`): threads, anchors, the net's red cells.
	const THR = options.threads === true;
	const TH = P.threads;
	const NT = TH.stages * TH.perStage;
	const NC = TH.caught[TH.caught.length - 1];
	/** Anchors: the three platelets, the mass, the two torn rims, the six threads. */
	const A_MASS = NR;
	const A_RIM = NR + 1;
	const A_THR = NR + 3;
	const NA = A_THR + NT;
	const SNAP = TH.snapWidths * W;
	/** One red cell as drawn in this frame (as plateletWidth). */
	const RW = ((RED_DIAMETER_UM.mode * 1e-6 * MODEL_MAGNIFICATION * MODEL_ENLARGEMENT) / SECTION_SCALE) * (K / P.scale);

	const s = { ph: PH.WAIT, placed: 0, plugT: 0, tearV: tearForPlaced(0), pending: 0, hap: 0, shown: false, hT: 0, level: 0, on: false, fell: false, carryNext: 0, t: 0, crackT: -1, thrOpen: false, plugged: false, formed: 0, idle: 0, drag: false, lastStart: -1e9, played: 0, playT: -1, closeT: -1, closed: 0, firstRed: false, tenths: -1 };
	const cfx = new Float64Array(NCARRY);
	const cq = new Float64Array(NCARRY);
	const tStart = new Float64Array(NT);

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
		/** The DRAWN closed share of the channel the plaque left (H7+: 0.3
		 *  after the plug, 0.5 / 0.7 / 0.85 after the stages, 1 at the shut;
		 *  else the laboratory curve's 1 - d^2). */
		closed: 0,
		/** H7+: the read-out of H6's caliper for the drawn share (bio BQ-C1):
		 *  mm = 0.75 x sqrt(1 - closed); shown «{W}» digits, null at the shut
		 *  (the marks meet, CLOT.fbr.4) and after a skip (no width after a
		 *  skip: available false, mm NaN). */
		width: { mm: P.threads.width65Mm, shown: formatMm(P.threads.width65Mm), available: true },
		/** H7+: the threads are open (the lesson's cue); the stage whose
		 *  threads are drawn now (1..3; 4 = all six drawn; 0 = not open);
		 *  stages played (0..3); the last closure runs. */
		threadsOpen: false,
		stage: 0,
		stagesPlayed: 0,
		closing: false,
		/** H7+: the threads (`formed` of 6): anchor ids at either end, their x
		 *  (and `a`) in the hand's frame, who made them (0 the hand, 1 by
		 *  itself, 2 the skip) and how far each has formed along its drag. */
		strands: { count: NT, formed: 0, a: new Int8Array(NT), b: new Int8Array(NT), x0: new Float32Array(NT), x1: new Float32Array(NT), a0: new Float32Array(NT), a1: new Float32Array(NT), by: new Uint8Array(NT), level: new Float32Array(NT) },
		/** H7+: the model's finer net round each stage's two threads, 0..1. */
		net: new Float32Array(TH.stages),
		/** H7+: red cells brought by the FLOW and held in the net (`held` of
		 *  8): where each is held (x; `side` -1 the upstream face, +1 the
		 *  downstream face - never over the tear), where the flow brings it
		 *  from (fromX, upstream) and how far it has come (level 0..1). The
		 *  hand never places, pushes or holds one. */
		caught: { count: NC, held: 0, x: new Float32Array(NC), a: new Float32Array(NC), side: new Int8Array(NC), fromX: new Float32Array(NC), level: new Float32Array(NC) },
		/** H7+: where a thread may start and end: the three platelets, the
		 *  mass, the two torn rims, each formed thread (x, a; kind
		 *  THREAD_ANCHOR; on = available now). */
		anchors: { count: NA, x: new Float32Array(NA), a: new Float32Array(NA), kind: new Uint8Array(NA), on: new Uint8Array(NA) },
		/** The fixed tick on the frame after a platelet has held, else 0. */
		haptic: 0,
		events: 0,
		calm: false,
		/** Plain counts for the lesson log - never shown, never a score. */
		facts: { placed: 0, carried: 0, beforeCrack: 0, joined: 0, presses: 0, seconds: 0, placeSeconds: -1, shutAt: -1, skipped: false, threadsHand: 0, threadsAssist: 0, refused: 0, widthCount: 0, widths: new Float32Array(4) },
	};
	const F = out.facts;
	const holds = out.holds;
	const carried = out.carried;
	const heart = out.heart;
	const strands = out.strands;
	const caught = out.caught;
	const anchors = out.anchors;
	const net = out.net;

	// The anchors' fixed parts and the red cells' places (H7+): the mass in
	// the middle of the patch, the torn rim at its two ends; red cells on the
	// up- and downstream faces in turn, a row further out every two.
	for (let i = 0; i < NA; i++) anchors.kind[i] = i < NR ? THREAD_ANCHOR.platelet : i === A_MASS ? THREAD_ANCHOR.mass : i < A_THR ? THREAD_ANCHOR.rim : THREAD_ANCHOR.thread;
	anchors.x[A_MASS] = (X0 + X1) / 2;
	anchors.x[A_RIM] = X0;
	anchors.x[A_RIM + 1] = X1;
	if (A) for (const i of [A_MASS, A_RIM, A_RIM + 1]) anchors.a[i] = (A[0] + A[1]) / 2;
	for (let j = 0; j < NC; j++) {
		const side = j & 1 ? 1 : -1;
		const row = j >> 1;
		caught.side[j] = side;
		caught.x[j] = side < 0 ? X0 - (row + 0.5) * 0.6 * RW : X1 + (row + 0.5) * 0.6 * RW;
		caught.a[j] = A ? A[0] + (((j * 0.618034) % 1) * (A[1] - A[0])) : 0;
		caught.fromX[j] = XC - TH.fromMm * K;
	}

	function anchorOk(id) {
		return Number.isInteger(id) && id >= 0 && id < NA && anchors.on[id] === 1;
	}

	/** Is there a thread between anchors i and j already? */
	function joined(i, j) {
		for (let n = 0; n < s.formed; n++) if ((strands.a[n] === i && strands.b[n] === j) || (strands.a[n] === j && strands.b[n] === i)) return true;
		return false;
	}

	/** A thread from anchor a to anchor b (by 0 the hand, 1 by itself, 2
	 *  the skip). It starts to form no sooner than minGapS after the last. */
	function formThread(a, b, by) {
		const i = s.formed;
		strands.a[i] = a;
		strands.b[i] = b;
		strands.x0[i] = anchors.x[a];
		strands.x1[i] = anchors.x[b];
		strands.a0[i] = anchors.a[a];
		strands.a1[i] = anchors.a[b];
		strands.by[i] = by;
		strands.level[i] = by === 2 ? 1 : 0;
		tStart[i] = by === 2 ? s.t : Math.max(s.t, s.lastStart + TH.minGapS);
		s.lastStart = tStart[i];
		const k = A_THR + i;
		anchors.x[k] = (strands.x0[i] + strands.x1[i]) / 2;
		anchors.a[k] = (strands.a0[i] + strands.a1[i]) / 2;
		anchors.on[k] = 1;
		s.formed++;
		strands.formed = s.formed;
		s.idle = 0;
		if (by === 0) F.threadsHand++;
		else if (by === 1) F.threadsAssist++;
		return i;
	}

	/** The assist's pair: the two nearest available anchors not yet joined
	 *  (ties: the lower ids), never two at the same place. */
	function assistThread(by) {
		let best = Infinity;
		let bi = A_MASS;
		let bj = A_RIM;
		for (let i = 0; i < NA; i++) {
			if (!anchors.on[i]) continue;
			for (let j = i + 1; j < NA; j++) {
				if (!anchors.on[j] || joined(i, j)) continue;
				// Never a thread's end to that same thread's middle.
				if (j >= A_THR && (strands.a[j - A_THR] === i || strands.b[j - A_THR] === i)) continue;
				const d = Math.abs(anchors.x[i] - anchors.x[j]) + Math.abs(anchors.a[i] - anchors.a[j]);
				if (d < 0.25 * W) continue;
				if (d < best - 1e-12) {
					best = d;
					bi = i;
					bj = j;
				}
			}
		}
		return formThread(bi, bj, by);
	}

	/** First and one-past-last red cell of stage k. */
	const caughtFrom = (k) => (k > 0 ? TH.caught[k - 1] : 0);

	/** One frame of the H7+ growth (inside the plug phase); returns ev. */
	function threadStep(h, ev) {
		const G = P.plug;
		const was = s.plugT;
		s.plugT += h;
		if (was < G.pale[0] && s.plugT >= G.pale[0]) ev |= E.pale;
		// The clump grows by itself to the plug's share over bio's pale window.
		if (!s.plugged) {
			s.closed = TH.closed[0] * ramp(G.pale, s.plugT);
			if (s.plugT >= G.pale[1]) {
				s.plugged = true;
				s.closed = TH.closed[0];
				ev |= E.plugged;
			}
		}
		// The threads form along their drags.
		for (let i = 0; i < s.formed; i++) {
			if (strands.level[i] >= 1) continue;
			const v = (s.t - tStart[i]) / TH.formS;
			strands.level[i] = v > 0 ? (v < 1 ? v : 1) : 0;
		}
		// No thread started for assistS: one forms by itself.
		// The clock is held while a stage plays (the student's 4 s start after it).
		if (s.thrOpen && s.plugged && s.formed < NT && !s.drag && s.playT < 0) {
			s.idle += h;
			if (s.idle >= TH.assistS) {
				if (s.formed === 0) ev |= E.threads;
				assistThread(1);
				ev |= E.formed | E.assisted;
			}
		}
		// Each stage plays once its two threads have formed, in order.
		if (s.plugged && s.played < TH.stages) {
			const k = s.played;
			const need = (k + 1) * TH.perStage;
			if (s.playT < 0 && s.formed >= need && strands.level[need - 1] >= 1 && strands.level[need - 2] >= 1) s.playT = 0;
			if (s.playT >= 0) {
				s.playT += h;
				const u = s.playT < TH.stagePlayS ? s.playT / TH.stagePlayS : 1;
				s.closed = TH.closed[k] + (TH.closed[k + 1] - TH.closed[k]) * smooth01(u);
				net[k] = u;
				const c0 = caughtFrom(k);
				const c1 = TH.caught[k];
				const n = c1 - c0;
				for (let j = c0; j < c1; j++) {
					const start = n > 1 ? ((j - c0) * (TH.stagePlayS - TH.arriveS)) / (n - 1) : 0;
					const v = (s.playT - start) / TH.arriveS;
					caught.level[j] = v > 0 ? (v < 1 ? v : 1) : 0;
					if (caught.level[j] >= 1 && j >= caught.held) {
						caught.held = j + 1;
						if (!s.firstRed) {
							s.firstRed = true;
							ev |= E.red;
						}
					}
				}
				if (u >= 1) {
					s.played++;
					s.playT = -1;
					s.idle = 0;
					ev |= E.stage;
				}
			}
		}
		// The last closure, by itself (PLAT.fbr.3).
		if (s.played >= TH.stages) {
			if (s.closeT < 0) s.closeT = 0;
			else s.closeT += h;
			const u = s.closeT < TH.toShutS ? s.closeT / TH.toShutS : 1;
			const c = TH.closed[TH.stages];
			s.closed = c + (1 - c) * smooth01(u);
			if (u >= 1) {
				s.closed = 1;
				s.ph = PH.BLOCKED;
				F.shutAt = s.t;
				ev |= E.shut;
			}
		}
		return ev;
	}

	/** The width read-out for the drawn share (no allocation unless the
	 *  shown tenths change). */
	function writeWidth(closed) {
		const w = out.width;
		w.available = !F.skipped;
		if (F.skipped) {
			w.mm = NaN;
			w.shown = null;
			s.tenths = -2;
			return;
		}
		w.mm = threadWidthMm(closed);
		if (closed >= 1 - 1e-9) {
			w.shown = null;
			s.tenths = -1;
			return;
		}
		const tenths = Math.floor((w.mm + 1e-6) * 10 + 0.5);
		if (tenths !== s.tenths) {
			s.tenths = tenths;
			w.shown = formatMm(w.mm);
		}
	}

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
		if (THR) {
			// H7+: the drawn closed share drives everything; «Загвар» with the
			// cells moving on the section's flow (never «{R}× хурдан» over
			// moving cells: clotLive stays false, F-154 (11)).
			let lv = 0;
			for (let i = 0; i < s.formed; i++) lv += strands.level[i];
			out.threads = lv / NT;
			let cl = 0;
			for (let j = 0; j < NC; j++) cl += caught.level[j];
			out.red = cl / NC;
			out.closed = s.closed;
			out.clotFill = fillOfClosedShare(s.closed);
			out.clotT = out.clotFill * T_END;
			out.clotLive = false;
			clotCurves(out.clotT, curve);
			out.open = Math.sqrt(1 - s.closed);
			out.timeMode = s.ph === PH.PLUG ? 'model' : s.ph === PH.BLOCKED ? 'still' : null;
			for (let i = 0; i < NR; i++) {
				anchors.on[i] = growing && i < s.placed ? 1 : 0;
				anchors.x[i] = holds.x[i];
				anchors.a[i] = holds.a[i];
			}
			anchors.on[A_MASS] = anchors.on[A_RIM] = anchors.on[A_RIM + 1] = growing ? 1 : 0;
			out.threadsOpen = s.thrOpen;
			out.stage = !s.thrOpen ? 0 : s.formed < NT ? Math.floor(s.formed / TH.perStage) + 1 : TH.stages + 1;
			out.stagesPlayed = s.played;
			out.closing = s.closeT >= 0 && s.ph === PH.PLUG;
		} else {
			out.threads = growing ? ramp(G.threads, t) : 0;
			out.red = growing ? ramp(G.red, t) : 0;
			const fill = growing ? (t < G.shutSeconds ? t / G.shutSeconds : 1) : 0;
			out.clotFill = fill;
			out.clotT = fill * T_END;
			out.clotLive = s.ph === PH.PLUG;
			clotCurves(out.clotT, curve);
			out.open = curve.d;
			out.closed = curve.o;
			out.timeMode = s.ph === PH.PLUG ? 'fast' : s.ph === PH.BLOCKED ? 'still' : null;
		}
		out.flow = s.ph === PH.BLOCKED ? 0 : curve.q;
		out.blocked = s.ph === PH.BLOCKED;
		out.tearV = s.tearV;
		writeWidth(out.closed);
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
		if (s.ph === PH.PLUG && THR) {
			// H7+: the clump, the stages, the last closure.
			out.clotFillChanged = s.tearV >= 1;
			ev = threadStep(h, ev);
		} else if (s.ph === PH.PLUG) {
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
		s.thrOpen = s.plugged = s.drag = s.firstRed = false;
		s.formed = s.idle = s.played = s.closed = 0;
		s.lastStart = -1e9;
		s.playT = s.closeT = s.tenths = -1;
		tStart.fill(0);
		for (const key of ['a', 'b', 'x0', 'x1', 'a0', 'a1', 'by', 'level']) strands[key].fill(0);
		strands.formed = 0;
		net.fill(0);
		caught.level.fill(0);
		caught.held = 0;
		for (let i = 0; i < NR; i++) anchors.x[i] = anchors.a[i] = 0;
		for (let i = A_THR; i < NA; i++) anchors.x[i] = anchors.a[i] = 0;
		anchors.on.fill(0);
		F.placed = F.carried = F.beforeCrack = F.joined = F.presses = 0;
		F.threadsHand = F.threadsAssist = F.refused = F.widthCount = 0;
		F.widths.fill(0);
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
				if (THR) {
					// H7+: the end state - six threads, the net, eight red cells
					// held, the channel shut; no width after a skip.
					s.plugged = true;
					write();
					while (s.formed < NT) assistThread(2);
					strands.level.fill(1);
					net.fill(1);
					caught.level.fill(1);
					caught.held = NC;
					s.firstRed = true;
					s.played = TH.stages;
					s.playT = -1;
					s.closeT = TH.toShutS;
					s.closed = 1;
				}
			}
			s.pending = 0;
			s.hap = 0;
			s.drag = false;
			F.skipped = true;
			out.events = 0;
			out.haptic = 0;
			write();
			out.clotFillChanged = out.tearVChanged = true;
		},
		/** H7+ (`threads: true`): the lesson's cue that the threads may be
		 *  drawn (after C1's measurement and FIBR.cap.1, FIBR.cap.2). Only
		 *  once the three hold (the plug phase). The assist's clock runs from
		 *  the plug's end. False otherwise. */
		openThreads() {
			if (!THR || s.ph !== PH.PLUG || out.calm) return false;
			if (!s.thrOpen) {
				s.thrOpen = true;
				s.idle = 0;
				write();
			}
			return true;
		},
		/** H7+: the anchor at a point the hand's ray hit ON THE CLOT (x along
		 *  the vessel, a across if the scene has it): the nearest available
		 *  anchor when the point lies on the clot or within the generous snap
		 *  round it; -1 elsewhere. The scene passes only hits on the clot
		 *  model or its anchor marks (whole lining, the unbroken cap and
		 *  mid-stream are -1 by the scene's own hit test). */
		anchorAt(x, a) {
			if (!THR || s.ph < PH.PLUG || !Number.isFinite(x) || x < X0 - SNAP || x > X1 + SNAP) return -1;
			if (A && Number.isFinite(a) && (a < A[0] - SNAP || a > A[1] + SNAP)) return -1;
			let best = -1;
			let bd = Infinity;
			for (let i = 0; i < NA; i++) {
				if (!anchors.on[i]) continue;
				const d = Math.abs(anchors.x[i] - x) + (A && Number.isFinite(a) ? Math.abs(anchors.a[i] - a) : 0);
				if (d < bd - 1e-12) {
					bd = d;
					best = i;
				}
			}
			return best;
		},
		/** H7+: a drag starts at anchor `id`: true if it is one (the assist's
		 *  clock stands while the hand drags). A drag that starts off the clot
		 *  returns false and still ends with thread(-1, ...). */
		beginThread(id) {
			if (!THR || !s.thrOpen || out.calm || s.ph !== PH.PLUG || s.formed >= NT || !anchorOk(id)) return false;
			s.drag = true;
			s.idle = 0;
			return true;
		},
		/** H7+: the drag ended; `a` and `b` are the anchors at its two ends
		 *  (-1: off the clot). A thread forms only from anchor to anchor
		 *  (F-248); a drag off the clot forms nothing (`refused`, FIBR.fbr.4;
		 *  no "wrong"). One tick of fixed strength for a formed thread. */
		thread(a, b) {
			s.drag = false;
			if (!THR || !s.thrOpen || out.calm || s.ph !== PH.PLUG || s.formed >= NT) return THREAD_RESULT.none;
			if (!anchorOk(a) || !anchorOk(b)) {
				F.refused++;
				s.pending |= E.refused;
				return THREAD_RESULT.refused;
			}
			if (a === b) return THREAD_RESULT.none;
			if (s.formed === 0) s.pending |= E.threads;
			formThread(a, b, 0);
			s.pending |= E.formed;
			s.hap = P.haptic.tick;
			write();
			return THREAD_RESULT.formed;
		},
		/** H7+: a drag let go without an end (the trace fades). */
		cancelThread() {
			s.drag = false;
		},
		/** H7+: the caliper's reading (C1 at the plug, C6 at the shut): the
		 *  width record of `out.width`, kept in facts.widths for the log. Null
		 *  in Calm. After a skip `available` is false: show no width. */
		measure() {
			if (out.calm) return null;
			if (F.widthCount < F.widths.length) F.widths[F.widthCount++] = out.width.mm;
			return out.width;
		},
		/** A copy of the outputs (audits, dev read-outs; allocates). */
		status() {
			return Object.assign({}, out, {
				holds: { count: NR, x: holds.x.slice(), a: holds.a.slice(), level: holds.level.slice() },
				carried: { count: NCARRY, x: carried.x.slice(), a: carried.a.slice(), level: carried.level.slice() },
				heart: Object.assign({}, heart),
				width: Object.assign({}, out.width),
				strands: Object.assign({}, strands, { a: strands.a.slice(), b: strands.b.slice(), x0: strands.x0.slice(), x1: strands.x1.slice(), a0: strands.a0.slice(), a1: strands.a1.slice(), by: strands.by.slice(), level: strands.level.slice() }),
				net: net.slice(),
				caught: Object.assign({}, caught, { x: caught.x.slice(), a: caught.a.slice(), side: caught.side.slice(), fromX: caught.fromX.slice(), level: caught.level.slice() }),
				anchors: Object.assign({}, anchors, { x: anchors.x.slice(), a: anchors.a.slice(), kind: anchors.kind.slice(), on: anchors.on.slice() }),
				facts: Object.assign({}, F, { widths: F.widths.slice() }),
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

/**
 * Self-test of H7+ (`threads: true`; T-013, D-063; bio owner-try 2.2 and
 * BQ-C1; FACTS F-250, F-248). Event time, allocates; no GPU, no three.js:
 * runs in the browser in `?dev=t013-sim` (and the H7 dev scene) and under
 * node. auditPlateletCrew stays the beat as built.
 * @returns {{ pass: boolean, rows: Record<string, { key: string, pass:
 *   boolean, value: object, line: string }>, numbers: object }}
 */
export function auditPlateletThreads() {
	const E = PLATELET_EVENT;
	const TR = THREAD_RESULT;
	const TH = P.threads;
	const hz = 90;
	const eps = 1e-9;
	const r3 = (v) => Math.round(v * 1000) / 1000;
	const rows = {};
	const add = (key, pass, value, line) => (rows[key] = { key, pass: !!pass, value, line });
	const names = (bits) => Object.keys(E).filter((n) => bits & E[n]);
	/** A thread-mode crew with the three placed (the plug starts). */
	const plugCrew = (options = {}) => {
		const crew = createPlateletCrew(Object.assign({ threads: true }, options));
		crew.update(1 / hz, true, false);
		const g = crew.geometry;
		for (let i = 0; i < 3; i++) crew.release(g.patch[0] + ((i + 0.5) * (g.patch[1] - g.patch[0])) / 3);
		return crew;
	};
	/**
	 * Play a crew to the shut. `hand`: null = an idle hand (the assist
	 * forms every thread); else a function(crew, t) called every frame that
	 * may draw. Records the frame times of events, widths at the stops, the
	 * first frame each thread starts forming, and the end status.
	 */
	const play = (hand, options) => {
		const crew = plugCrew(options);
		const at = {};
		const stops = [];
		const startAt = [];
		const bad = { fast: 0, live: 0, order: 0, flow: 0, fill: 0, redEarly: 0 };
		let lastClosed = 0;
		let t = 0;
		for (let i = 0; i < 120 * hz && !crew.out.blocked; i++) {
			t += 1 / hz;
			if (crew.out.plugSeconds >= 6 && !crew.out.threadsOpen) crew.openThreads();
			if (hand) hand(crew, t);
			const o = crew.update(1 / hz, true, false);
			for (const n of names(o.events)) {
				if (!(n in at)) at[n] = r3(t);
				if (n === 'plugged' || n === 'stage') stops.push({ at: n, t: r3(t), closed: r3(o.closed), mm: r3(o.width.mm), shown: o.width.shown, caught: o.caught.held, net: Array.from(o.net, r3).join() });
			}
			for (let k = 0; k < o.strands.formed; k++) if (startAt[k] === undefined && o.strands.level[k] > 0) startAt[k] = t;
			if (o.timeMode === 'fast') bad.fast++;
			if (o.clotLive) bad.live++;
			if (o.closed < lastClosed - eps) bad.order++;
			lastClosed = o.closed;
			// The flow passes until the last closure, the story's fill shows the
			// drawn share (1 - d^2 of the laboratory curve at its clot time).
			if (!o.closing && !o.blocked && !(o.flow === 1)) bad.flow++;
			if (o.blocked && o.flow !== 0) bad.flow++;
			const d = openDiameter(o.clotT);
			if (Math.abs(1 - d * d - o.closed) > 1e-6) bad.fill++;
			// Red cells only in a stage's play or after it, never more than the
			// stage's total.
			const allowed = TH.caught[Math.min(TH.stages - 1, o.stagesPlayed)];
			let shown = 0;
			for (let j = 0; j < 8; j++) if (o.caught.level[j] > 0) shown++;
			if (shown > allowed || (o.stagesPlayed === 0 && o.closed <= TH.closed[0] + eps && shown > 0)) bad.redEarly++;
		}
		return { crew, at, stops, startAt, bad, end: crew.status(), t };
	};

	/* ---- the order: plug 0.3, three stages, the shut; the widths computed ---- */
	{
		const bad = { plug: 0, wait: 0, stops: 0, widths: 0, shut: 0, events: 0, w65: 0, kf: 0, order: 0 };
		// The plug: 0.3 by itself over the pale window; without the cue it
		// waits there for a minute - no thread, no assist, no red cell.
		{
			const crew = plugCrew();
			let plugged = -1;
			for (let i = 1; i <= 66 * hz; i++) {
				const o = crew.update(1 / hz, true, false);
				if (o.events & E.plugged) plugged = i / hz;
			}
			const o = crew.out;
			if (Math.abs(plugged - P.plug.pale[1]) > 2 / hz || Math.abs(o.closed - 0.3) > eps || o.width.shown !== '0,6' || o.timeMode !== 'model') bad.plug++;
			if (o.strands.formed !== 0 || o.caught.held !== 0 || o.blocked || o.facts.threadsAssist !== 0 || o.stage !== 0) bad.wait++;
		}
		const idle = play(null);
		Object.values(idle.bad).forEach((v) => (bad.order += v));
		const want = [
			['plugged', 0.3, '0,6', 0],
			['stage', 0.5, '0,5', 3],
			['stage', 0.7, '0,4', 5],
			['stage', 0.85, '0,3', 8],
		];
		if (idle.stops.length !== 4) bad.stops++;
		for (let k = 0; k < want.length; k++) {
			const st = idle.stops[k];
			if (!st || st.at !== want[k][0] || Math.abs(st.closed - want[k][1]) > 1e-3 || st.shown !== want[k][2] || st.caught !== want[k][3]) bad.stops++;
		}
		// W = 0.75 x sqrt(1 - share): 0.627 / 0.530 / 0.411 / 0.290 (BQ-C1).
		const w = [0.3, 0.5, 0.7, 0.85].map((c) => r3(threadWidthMm(c)));
		if (Math.abs(TH.width65Mm - 0.75) > 1e-6) bad.w65++;
		if (w.join() !== '0.628,0.53,0.411,0.29' && w.join() !== '0.627,0.53,0.411,0.29') bad.widths++;
		// The shut: by itself about 4 s after the last stage, no digits, flow 0,
		// «Зогссон».
		const e = idle.end;
		if (!e.blocked || e.closed !== 1 || e.width.shown !== null || e.width.available !== true || e.width.mm !== 0 || e.timeMode !== 'still' || e.flow !== 0 || e.caught.held !== 8 || Array.from(e.net).join() !== '1,1,1' || e.strands.formed !== 6 || e.clotFill !== 1) bad.shut++;
		if (Math.abs(idle.at.shut - idle.stops[idle.stops.length - 1].t - TH.toShutS) > 0.05 || !(idle.at.threads > idle.at.plugged) || !(idle.at.red > idle.at.threads) || !(idle.at.shut > idle.at.red)) bad.events++;
		// NOTE.note.6's KF is computed: 2 mm drawn at M 145 -> 92 (bio: about 90).
		if (fibrinThreadFactor(0.002, 145) !== 92) bad.kf++;
		add('threads-order', Object.values(bad).every((v) => v === 0), { bad, stops: idle.stops, eventsAtSeconds: idle.at, widthsMm: w, kfAt145: fibrinThreadFactor(0.002, 145) }, 'H7+ order (bio 2.2, BQ-C1; F-250): after the three, the clump covers the crack BY ITSELF over bio\'s pale window to a drawn closed share of 0.3 (read-out «0,6») and waits there - no thread, no assist, no red cell - until the lesson opens the threads; then three stages of two threads, each followed by the model\'s net and red cells brought by the flow: closed 0.5 / 0.7 / 0.85 with «0,5» / «0,4» / «0,3» and 3 / 5 / 8 red cells held in all; then the shut by itself about 4 s later, the marks meeting with NO digits, the flow 0 and «Зогссон»; the read-out W = 0.75 mm (H6\'s width at 65, the sim\'s) x sqrt(1 - share), computed; the far model\'s fill always shows the drawn share; the closed share never falls; the flow passes in full until the last closure; «Загвар» for the whole hand phase, never «{R}× хурдан» and never a live clot hold over moving cells (F-154 (11)); NOTE.note.6\'s KF computed (2 mm at M 145: 92)');
	}

	/* ---- threads only from anchor to anchor on the clot ---- */
	{
		const bad = { before: 0, off: 0, on: 0, same: 0, where: 0, cue: 0, six: 0 };
		const crew = plugCrew();
		const g = crew.geometry;
		const W = g.plateletWidth;
		const snap = TH.snapWidths * W;
		// Before the cue nothing forms.
		if (crew.thread(3, 4) !== TR.none || crew.beginThread(3)) bad.before++;
		for (let i = 0; i < 6 * hz + 2; i++) crew.update(1 / hz, true, false);
		crew.openThreads();
		// 401 drags from a point along the piece to the mass: a thread forms
		// exactly when the point lies on the clot or within the snap round it.
		let formed = 0;
		let refused = 0;
		for (let i = 0; i <= 400; i++) {
			const x = g.patch[0] - 0.08 + (i / 400) * (g.patch[1] - g.patch[0] + 0.2);
			const test = plugCrew();
			for (let n = 0; n < 6 * hz + 2; n++) test.update(1 / hz, true, false);
			test.openThreads();
			const a = test.anchorAt(x);
			const res = test.thread(a, 3);
			const onClot = x >= g.patch[0] - snap && x <= g.patch[1] + snap;
			const o = test.update(1 / hz, true, false);
			if (onClot) {
				if (a < 0) bad.on++;
				// The mass itself (a drag from the mass to the mass) forms nothing.
				if (a === 3 ? res !== TR.none : res !== TR.formed) bad.on++;
				if (res === TR.formed) {
					formed++;
					if (o.haptic !== P.haptic.tick || !(o.events & E.formed) || o.events & E.assisted) bad.cue++;
					const sx = o.strands.x0[0];
					if (sx < g.patch[0] - snap - eps || sx > g.patch[1] + snap + eps) bad.where++;
				}
			} else {
				refused++;
				if (a !== -1 || res !== TR.refused || o.strands.formed !== 0 || o.haptic !== 0 || names(o.events).join() !== 'refused' || o.facts.refused !== 1) bad.off++;
			}
		}
		// A drag from an anchor to itself: nothing; begin off the clot: false.
		if (crew.thread(4, 4) !== TR.none || crew.beginThread(-1) || crew.thread(-1, -1) !== TR.refused) bad.same++;
		// After six, nothing more forms.
		const full = plugCrew();
		for (let n = 0; n < 6 * hz + 2; n++) full.update(1 / hz, true, false);
		full.openThreads();
		const pairs = [[0, 1], [1, 2], [3, 4], [4, 5], [0, 5], [2, 3]];
		for (const [p, q] of pairs) if (full.thread(p, q) !== TR.formed) bad.six++;
		if (full.thread(0, 2) !== TR.none || full.out.strands.formed !== 6) bad.six++;
		add('threads-anchor', Object.values(bad).every((v) => v === 0) && formed > 0 && refused > 0, { bad, drags: 401, formed, refused, snapModelMm: r3(snap * 1000) }, 'H7+ threads form only on the clot (F-248; bio 2.2): before the lesson\'s cue nothing forms; of 401 drags from points along the piece to the mass, a thread forms exactly when the start lies on the clot or within the generous snap round it, and then its end is on the clot; a drag that starts or ends on whole lining, the unbroken cap or mid-stream forms nothing - only the `refused` event (FIBR.fbr.4), no tick, no other cue, never a "wrong"; a hand thread gets ONE tick of the one strength; a drag from an anchor to itself forms nothing; after the six nothing more forms (no counter, nothing rises)');
	}

	/* ---- an idle hand ends exactly like a busy one; the hand never moves a red cell ---- */
	{
		const bad = { end: 0, red: 0, rate: 0, assist: 0, hand: 0 };
		const idle = play(null);
		// A busy hand: a thread every 0.3 s from anchor to anchor, drags off the
		// clot in between, more after the six.
		let k = 0;
		const busy = play((crew, t) => {
			if (!crew.out.threadsOpen || Math.round(t * hz) % 27 !== 0) return;
			k++;
			if (k % 3 === 0) crew.thread(-1, 3);
			else crew.thread(k % 3 === 1 ? 0 : 2, k % 2 ? 4 : 5);
		});
		const key = (e) => JSON.stringify([e.phase, e.blocked, e.closed, e.flow, e.clotFill, e.width.shown, e.width.available, e.caught.held, Array.from(e.caught.x), Array.from(e.caught.level), Array.from(e.net), e.strands.formed, Array.from(e.strands.level), e.done]);
		if (key(idle.end) !== key(busy.end)) bad.end++;
		// The red cells' places are the model's, the same in both.
		if (JSON.stringify(Array.from(idle.end.caught.x)) !== JSON.stringify(Array.from(busy.end.caught.x)) || JSON.stringify(Array.from(idle.end.caught.fromX)) !== JSON.stringify(Array.from(busy.end.caught.fromX))) bad.red++;
		for (let j = 0; j < 8; j++) {
			const x = idle.end.caught.x[j];
			const g = idle.crew.geometry;
			// On the up- or downstream face, never over the tear.
			if (x > g.patch[0] - 1e-9 && x < g.patch[1] + 1e-9) bad.red++;
		}
		// The idle hand: every thread by itself, the first 4 s after the plug.
		if (idle.end.facts.threadsAssist !== 6 || idle.end.facts.threadsHand !== 0 || Math.abs(idle.at.threads - idle.at.plugged - TH.assistS) > 2 / hz) bad.assist++;
		if (busy.end.facts.threadsHand !== 6 || busy.end.facts.refused < 1 || busy.end.facts.threadsAssist !== 0) bad.hand++;
		// A faster hand is not followed faster: the threads start forming at
		// least minGapS apart.
		for (let i = 1; i < busy.startAt.length; i++) if (busy.startAt[i] - busy.startAt[i - 1] < TH.minGapS - 1.5 / hz) bad.rate++;
		add('threads-idle', Object.values(bad).every((v) => v === 0), { bad, idleShutAtS: idle.at.shut, busyShutAtS: busy.at.shut, busyThreadStartsS: busy.startAt.map(r3), refused: busy.end.facts.refused }, 'H7+ the hand is never needed and never decides the ending (D-060 (3), bio 2.2): an idle hand (every thread formed by itself, the first 4 s after the plug) ends EXACTLY like a busy one - the same shut, closed share, flow, fill, net, the same eight red cells at the same places, the same width record; the red cells are brought by the flow to the model\'s places on the up- and downstream faces, never over the tear, and nothing the hand does moves one; a hand drawing every 0.3 s is not followed faster (threads start forming at least 1 s apart); drags off the clot meanwhile form nothing');
	}

	/* ---- H7+ pair choice and idle clock (T-013) ---- */
	{
		const bad = { ownMiddle: 0, gap: 0, none: 0 };
		const crew = plugCrew();
		let stageAt = -1;
		let formedBefore = 0;
		const gaps = [];
		let t = 0;
		for (let i = 0; i < 60 * hz && !crew.out.blocked; i++) {
			t += 1 / hz;
			if (crew.out.plugSeconds >= 6 && !crew.out.threadsOpen) crew.openThreads();
			const o = crew.update(1 / hz, true, false);
			if (o.events & E.stage) stageAt = t;
			if (o.strands.formed > formedBefore) {
				if (stageAt >= 0 && o.stagesPlayed < TH.stages) {
					gaps.push(r3(t - stageAt));
					stageAt = -1;
				}
				formedBefore = o.strands.formed;
			}
		}
		const o = crew.out;
		let first = -1;
		for (let k = 0; k < o.anchors.count; k++) if (o.anchors.kind[k] === THREAD_ANCHOR.thread) {
			first = k;
			break;
		}
		for (let n = 0; n < o.strands.formed; n++) {
			for (const [m, other] of [[o.strands.a[n], o.strands.b[n]], [o.strands.b[n], o.strands.a[n]]]) {
				if (m >= first && (o.strands.a[m - first] === other || o.strands.b[m - first] === other)) bad.ownMiddle++;
			}
		}
		if (o.strands.formed !== 6 || first < 0) bad.none++;
		// After each stage (1 and 2) the next thread is not made by itself before assistS.
		if (gaps.length < 2) bad.gap++;
		for (const g of gaps) if (g < TH.assistS - 2 / hz) bad.gap++;
		add('threads-pair-clock', Object.values(bad).every((v) => v === 0), { bad, gapsAfterStageS: gaps, assistS: TH.assistS }, 'H7+ idle assist: the automatic thread never joins a thread\'s end to that same thread\'s middle; the 4 s idle clock is held while a stage plays and starts again at its end, so after each of stages 1 and 2 the next automatic thread comes no sooner than assistS (T-013)');
	}

	/* ---- Calm, skip, reset, the beat as built without threads ---- */
	{
		const bad = { calm: 0, skip: 0, reset: 0, plain: 0, twin: 0, words: 0 };
		// Calm in every part: nothing moves, no act counts.
		for (const at of [2, 7, 12, 20, 30]) {
			const crew = plugCrew();
			for (let i = 0; i < at * hz; i++) {
				if (crew.out.plugSeconds >= 6) crew.openThreads();
				crew.update(1 / hz, true, false);
			}
			const was = crew.status();
			for (let i = 0; i < 10 * hz; i++) {
				crew.update(1 / hz, true, true);
				if (crew.thread(0, 4) !== TR.none || crew.beginThread(0) || crew.openThreads() || crew.measure() !== null) bad.calm++;
			}
			const now = crew.status();
			for (const s of [was, now]) {
				s.calm = false;
				s.events = s.haptic = 0;
				s.clotFillChanged = s.tearVChanged = false;
			}
			if (JSON.stringify(was) !== JSON.stringify(now)) bad.calm++;
		}
		// Skip from every part: shut, six threads, the net, eight red cells, no
		// width; the copy then works as after a played beat.
		for (const at of [0, 3, 8, 15, 25]) {
			const crew = plugCrew();
			for (let i = 0; i < at * hz; i++) {
				if (crew.out.plugSeconds >= 6) crew.openThreads();
				crew.update(1 / hz, true, false);
			}
			crew.skip();
			const o = crew.status();
			const m = crew.measure();
			if (!o.blocked || o.closed !== 1 || o.strands.formed !== 6 || o.caught.held !== 8 || Array.from(o.net).join() !== '1,1,1' || o.width.available || o.width.shown !== null || !Number.isNaN(o.width.mm) || !m || m.available || o.timeMode !== 'still' || !o.clotFillChanged || o.clotFill !== 1) bad.skip++;
			if (!crew.showCopy()) bad.skip++;
			crew.reset();
			if (JSON.stringify(crew.status()) !== JSON.stringify(createPlateletCrew({ threads: true }).status())) bad.reset++;
		}
		// Without `threads` the H7+ calls do nothing and nothing of it is drawn.
		{
			const crew = createPlateletCrew();
			crew.update(1 / hz, true, false);
			for (let i = 0; i < 3; i++) crew.release(crew.geometry.patch[0] + ((i + 0.5) * (crew.geometry.patch[1] - crew.geometry.patch[0])) / 3);
			crew.update(1 / hz, true, false);
			if (crew.openThreads() || crew.thread(0, 3) !== TR.none || crew.anchorAt(crew.geometry.patch[0]) !== -1 || crew.out.anchors.on.some((v) => v) || crew.out.strands.formed !== 0 || crew.out.timeMode !== 'fast') bad.plain++;
		}
		// The same acts give the same beat.
		const k1 = JSON.stringify(play(null).end);
		const k2 = JSON.stringify(play(null).end);
		if (k1 !== k2) bad.twin++;
		const crew = createPlateletCrew({ threads: true });
		const words = [...Object.keys(crew.out), ...Object.keys(crew.out.facts), ...Object.keys(crew.out.strands), ...Object.keys(crew.out.caught), ...Object.keys(TR), ...Object.keys(THREAD_ANCHOR), ...Object.keys(TH)].flatMap((w) => w.split(/(?=[A-Z])/).map((p) => p.toLowerCase()));
		const hit = words.filter((w) => /^(score|points?|reward|bonus|stars?|win|won|lose|lost|fail|failed|miss|missed|wrong|right|good|bad|best|worst|stick|sticky|built|blocked\w+)$/.test(w));
		if (hit.length) bad.words++;
		add('threads-bounds', Object.values(bad).every((v) => v === 0), { bad, judging: hit }, 'H7+ bounds: Calm in every part keeps everything standing and counts no thread, cue or measurement; skip() from every part gives the shut channel with the six threads, the net and the eight red cells and NO width (no width after a skip), and the heart copy then works as after a played beat; reset() is a fresh beat; without `threads: true` the beat is the one as built (no anchor, no thread, «{R}× хурдан» as before); the same acts give the same beat; no key is a word of a score, of "sticking" or of the student building the clot');
	}

	const list = Object.values(rows);
	return { pass: list.every((r) => r.pass), rows, numbers: { table: TH, rows: list.map((r) => ({ key: r.key, pass: r.pass })) } };
}
