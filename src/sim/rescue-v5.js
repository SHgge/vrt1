/**
 * @file "You are the doctor" at the lengthwise section, driven by the hand:
 * the logic of slice B (owner: hemodynamics-sim-engineer; T-011 step 3c;
 * D-056 (4) B, D-058 (2); candidate mechanics M-14, M-15, M-16; bio review
 * 2026-12-12 parts A.2 and A.3; FACTS F-228, F-229, F-123, F-161, F-160,
 * F-155, F-224, F-169). Pure arithmetic: no three.js, no clock of its own,
 * nothing allocated per frame; the scene drives it from the student's hands.
 *
 * A labelled model, «Товчилсон», never "real time" (F-155, F-228), inside
 * the "what if" (RESC.pan.1): a training case on a model of nobody, who
 * lives in every ending. There is no fail state and no damage: a wire
 * pressed against the wall only stops, a needle above the band is only
 * flagged, a slow hand costs nothing.
 *
 *   WIRE     the hand pushes the wire handle (`wire` 0..1 = its travel; the
 *            tip follows 1:1 and may be pulled back). With a `branch` from
 *            the scene the tip enters the section only while it points into
 *            the front branch ('lad'); a push into the side branch ('cx') is
 *            counted and nothing else. While `contact` (the tip pressed
 *            against the wall) the wire does not advance. "Crossed": the
 *            tip 5 mm (real) beyond the far end of the clot.
 *   BALLOON  the balloon rides in over the wire by itself; then the needle
 *            follows the squeeze with a little lag. In-band seconds, IN
 *            TOTAL, open the balloon and then the stent on it; under the
 *            band nothing happens; above it a neutral flag (amber; the
 *            needle stops at 18, no burst).
 *   STENT    the stent is open on the full balloon. When the hand lets the
 *            pressure down the balloon empties and leaves by itself; the
 *            stent STAYS.
 *   DONE     the flow returns.
 *
 * The tools are NOT new art states: the outputs are the record of
 * section-v31 `toolsAt` plus its after-stent timeline (wireX,
 * balloonArrive, balloonOpen, stentOpen, withdraw) and the same art patch
 * the W7 story pushes. Two ways to show them, the same picture:
 *   (1) direct     cutaway.setParams(o.art);  cutFlow.setWire(o.tools.wireX);
 *                  if (o.toolsStep >= 1) cutFlow.setBalloon(o.tools.balloonOpen);
 *                  if (o.toolsStep >= 2) cutFlow.setStent(o.tools.stentOpen);
 *                  on RESCUE_EVENT.flowBack: world.cut.flowReturn()
 *   (2) the story  world.cut.setTools(o.toolsV) whenever o.toolsVChanged:
 *                  the W7 timeline value 0..3 of story.tools. It reaches 3
 *                  only at the let-down; from there the story's own update
 *                  plays the emptying and leaving and brings the flow back,
 *                  in step with this file (audits-v31 V-33 holds the two
 *                  equal). Never call it while the value stands: at 3 it
 *                  would fill the balloon again.
 *
 * THE RESULT (bio A.3, binding): the share of the endangered muscle that
 * was saved is decided ONLY by when help was called (`calledAfterMinutes`,
 * an action of the student before this slice), never by the hands: `saved`
 * is one of 50 / 20 / 15 / 10 from the first frame on. The mission clock
 * (`minutes`, model time) moves with the PROGRESS of the work, not with its
 * seconds, and ends at the same model minute however long the hands take.
 * What the hands did is reported as plain facts (`facts`, `skill`): tries,
 * seconds above the band, a wire pressed against the wall, the branch.
 *
 *   const rescue = createRescue({ x0: cutFlow.ends[0], calledAfterMinutes: 0 });
 *   per frame: const o = rescue.update(dt, wire, squeeze, calm, branch, contact);
 *   rescue.geometry (shares and the gauge's marks for the art); rescue.reset();
 *   rescue.skip(); rescue.status()
 */
import { MAX_STEP_SECONDS, MODEL_END_FADE, MODEL_FRAME, MODEL_LESION, MODEL_M_PER_MM, MODEL_PLAQUE_X0 } from './params.js';
import { SECTION_HOLDS } from './params-v31.js';
import { smooth01 } from './flow.js';

/**
 * Every constant of the rescue (bio review 2026-12-12 parts A.2 and A.3,
 * "copy these"; D-058 (2)). "design" = a feel value that claims nothing.
 * The tools' own seconds (the balloon's ride in, its emptying and leaving)
 * are SECTION_HOLDS.tools of params-v31.js: the W7 story's, not typed here.
 */
export const RESCUE_V5 = Object.freeze({
	/** Strip time key of the whole slice: «Товчилсон» (F-155, F-228, bio
	 *  A.2); with the real hold too: wire, ride-in and let-down are shortened. */
	labelKey: 'shortened',
	wire: Object.freeze({
		/** "Crossed": the tip this many REAL mm beyond the far end of the clot
		 *  (bio A.2, authored; F-228 "beyond the narrowed area"; F-120 counts
		 *  the reopening from the wire crossing). The far end is
		 *  MODEL_LESION.clotXi1; the wire then parks at W7's wire end. */
		crossMm: 5,
		/** A pull-back is counted when the tip has come back this share of
		 *  its travel from its farthest point (design). Pulling back is free. */
		pullBackShare: 0.03,
	}),
	gauge: Object.freeze({
		/** Range of the gauge: 0-20 times the air pressure (bio A.2; F-123). */
		fullAtm: 20,
		/** Green band of the stent step, WITH the number (RESC.cap.9): about
		 *  10-16 (F-123). A first balloon's band carries no number (F-161,
		 *  F-126): `zoneNumbered` is true only from the stent's own opening. */
		greenAtm: Object.freeze([10, 16]),
		/** Target mark (F-123: nominal 11-12; F-228: 12 in the bench study). */
		targetAtm: 12,
		/** Amber 16-18; the needle STOPS at 18 = the full squeeze; no burst
		 *  and no torn artery is ever drawn (bio A.2; F-123: rated burst 16-18). */
		stopAtm: 18,
		/** Lag of the needle behind the finger, seconds, rising and falling
		 *  (design). */
		riseTau: 0.25,
		fallTau: 0.35,
	}),
	hold: Object.freeze({
		/** In-band seconds IN TOTAL that open balloon and stent - shortened:
		 *  bio A.2 "at least 5 s, with RESC.cap.11 and «Товчилсон»"; UI-67:
		 *  no required hold over 5 s. */
		seconds: 5,
		/** Option `realHold`: the real 15-30 s, default 20 (F-123; F-228:
		 *  20-30 s). Still in total: the finger may rest (UI-67). */
		realSeconds: 20,
	}),
	tools: Object.freeze({
		/** Share of the stent's opening that the full balloon presses open: the
		 *  value of BALLOON_PRESS in ./cutaway.js (the art's STATES.balloon;
		 *  F-123), typed once more because that file imports three.js;
		 *  audits-v31 V-33 fails if the two differ. */
		balloonPress: 0.85,
	}),
	/** Suggested strength of the resistance in the hand: it grows with the
	 *  pressure from `floor` to `top` at the needle's stop, and is 0 under
	 *  `from` and whenever the gauge is not live (xr review 2026-12-12 (d):
	 *  0.1-0.7). A model cue: no text says a doctor feels the plaque (F-228). */
	haptic: Object.freeze({ floor: 0.1, top: 0.7, from: 0.02 }),
	/** The flow comes back over about 1 s (bio A.2; F-189, F-195: the muscle
	 *  beyond still barely contracts). */
	flowReturnSeconds: 1,
	result: Object.freeze({
		/** The authored chain, NEVER shown (bio A.3; inside the printed
		 *  national targets, F-169): the ambulance this long after the call;
		 *  first contact to the wire. Reopening = waited + 15 + 60. */
		ambulanceMinutes: 15,
		contactToWireMinutes: 60,
		/** Model minutes of those 60 that the mission clock runs through while
		 *  the hands work, by PROGRESS (bio A.3: "a fixed share of the 60") -
		 *  PROVISIONAL: the size of the share is not ruled; a quarter here. */
		handsMinutes: 15,
		/** The four presets of the call (bio A.3): minutes waited before it. */
		calledAfter: Object.freeze({ atOnce: 0, waited45: 45, waited2h: 120, waited6h: 360 }),
		/** Upper limits of the first three classes, model minutes from the
		 *  start of the blockage to the reopening, and the end of the last
		 *  (F-229: one study of 70 patients). NEVER on screen: they would be
		 *  read as deadlines (F-121, F-114, F-169). */
		limits: Object.freeze([90, 150, 360]),
		lastMinutes: 720,
		/** Share of the ENDANGERED muscle saved (never "of the heart"); the
		 *  {SAVED} of RESC.tmpl.1, shown once; the relative scar (F-229). */
		share: Object.freeze([0.52, 0.21, 0.16, 0.11]),
		saved: Object.freeze([50, 20, 15, 10]),
		scar: Object.freeze([1, 1.5, 1.6, 2.2]),
		/** For the BAR only: a linear blend across this many model minutes
		 *  centred on each limit (bio A.3: 75-105, 135-165, 345-375). */
		blendMinutes: 30,
	}),
});

export const RESCUE_PHASES = Object.freeze(['WIRE', 'BALLOON', 'STENT', 'DONE']);

/** What happened in a frame (`out.events`, bits; several may be set). */
export const RESCUE_EVENT = Object.freeze({
	/** The wire has crossed the clot (a real, counted moment: F-120, F-161). */
	wireAcross: 1,
	/** The balloon is in place; the gauge is live (RESC.cap.7, .8). */
	balloonIn: 2,
	/** The hold is met: the stent is open on the full balloon (RESC.pan.2). */
	stentOpen: 4,
	/** The hand has let the pressure down (RESC.cap.11, once). */
	letDown: 8,
	/** The balloon has left, the stent stays, the flow returns (RESC.fbr.1;
	 *  then RESC.fbr.2 - required after every run). */
	flowBack: 16,
	/** The tip has entered the front branch at the fork. */
	forkPassed: 32,
	/** A push into the side branch: counted, nothing else. */
	cxTry: 64,
	/** The tip has been pressed against the wall: the wire only stops. */
	wallStop: 128,
	/** The needle has entered / left the green band while the hold counts. */
	bandIn: 256,
	bandOut: 512,
});

const G = RESCUE_V5.gauge;
const R = RESCUE_V5.result;
const TOOLS = SECTION_HOLDS.tools;
/** The gauge's marks as shares of its range. */
const ZONE = Object.freeze([G.greenAtm[0] / G.fullAtm, G.greenAtm[1] / G.fullAtm]);
const STOP = G.stopAtm / G.fullAtm;
const TARGET = G.targetAtm / G.fullAtm;
/** The balloon's ride in over the wire (W7: the first `arrive` of its hold). */
const ARRIVE = TOOLS.arrive;
const ARRIVE_S = TOOLS.arrive * TOOLS.seconds[1];
const PRESS = RESCUE_V5.tools.balloonPress;
/** The story's tool timeline just under its end: the stent open on the
 *  full balloon. AT 3 section-v31 starts its own let-down, so 3 is given
 *  only when the hand has let the pressure down. */
const V_UP = 3 - 1e-6;

/** Inverse of smooth01 (the wire of `toolsAt` is eased by it; the hand's
 *  is not): smooth01(invSmooth01(s)) = s. */
function invSmooth01(s) {
	if (s <= 0) return 0;
	if (s >= 1) return 1;
	return 0.5 - Math.sin(Math.asin(1 - 2 * s) / 3);
}

/** Seconds of a frame `h` long that p spends above `L`, p running from p0
 *  towards `target` with time constant `tau` (p1 at the frame's end). */
function timeAbove(p0, p1, target, tau, h, L) {
	const a0 = p0 > L;
	const a1 = p1 > L;
	if (a0 === a1) return a0 ? h : 0;
	const t = -tau * Math.log((L - target) / (p0 - target));
	const tc = t > 0 ? (t < h ? t : h) : 0;
	return a1 ? h - tc : tc;
}

/** Model minutes from the start of the blockage to the reopening for a
 *  call made `calledAfterMinutes` after it (bio A.3: 0 -> 75, 45 -> 120,
 *  120 -> 195, 360 -> 435; held inside the study's 12 hours). */
export function rescueReopenMinutes(calledAfterMinutes) {
	const chain = R.ambulanceMinutes + R.contactToWireMinutes;
	const w = calledAfterMinutes > 0 ? calledAfterMinutes : 0;
	return (w < R.lastMinutes - chain ? w : R.lastMinutes - chain) + chain;
}

/** Class 0..3 of a reopening at `minutes` (F-229's four groups). */
export function rescueClass(minutes) {
	const L = R.limits;
	return minutes <= L[0] ? 0 : minutes <= L[1] ? 1 : minutes <= L[2] ? 2 : 3;
}

/** Fill of the BAR at model `minutes`: the classes' shares with a linear
 *  blend across `blendMinutes` at each limit (bio A.3; never a number on
 *  screen). Falls with the minutes, never rises. */
export function rescueBar(minutes) {
	let v = R.share[0];
	for (let i = 0; i < R.limits.length; i++) {
		const a = (minutes - (R.limits[i] - R.blendMinutes / 2)) / R.blendMinutes;
		v += (R.share[i + 1] - R.share[i]) * (a <= 0 ? 0 : a >= 1 ? 1 : a);
	}
	return v;
}

/**
 * @param {{ x0?: number, calledAfterMinutes?: number, realHold?: boolean }} [options]
 *   x0: the upstream face of the drawn piece, model metres (route V:
 *   cutFlow.ends[0]; default the whole model's), as `toolsAt` takes it;
 *   calledAfterMinutes: minutes the model's people waited before the call
 *   (RESCUE_V5.result.calledAfter; default 0 = at once); realHold: the real
 *   20 s in the band instead of the shortened 5.
 */
export function createRescue(options = {}) {
	const T = RESCUE_V5;
	const E = RESCUE_EVENT;
	const H = T.haptic;
	const x0 = Number.isFinite(options.x0) ? options.x0 : MODEL_FRAME.xStart;
	// The wire of section-v31 `toolsAt`: from just outside the upstream
	// face to 1 mm beyond the plaque.
	const wireFrom = x0 - 2 * MODEL_END_FADE;
	const wireTo = MODEL_PLAQUE_X0 + (MODEL_FRAME.plaqueMm + 1) * MODEL_M_PER_MM;
	const travel = wireTo - wireFrom;
	const crossX = Math.min(wireTo, MODEL_PLAQUE_X0 + (MODEL_LESION.clotXi1 + T.wire.crossMm) * MODEL_M_PER_MM);
	const crossShare = (crossX - wireFrom) / travel;
	/** The fork lies where the tip enters the drawn piece: all that is
	 *  upstream of the piece (the left main, the fork) is before it. */
	const forkShare = (x0 - wireFrom) / travel;
	const HOLD = options.realHold ? T.hold.realSeconds : T.hold.seconds;
	const AFTER_S = TOOLS.deflateSeconds + TOOLS.withdrawSeconds;
	const reopenAt = rescueReopenMinutes(Number.isFinite(options.calledAfterMinutes) ? options.calledAfterMinutes : 0);
	const called = reopenAt - R.ambulanceMinutes - R.contactToWireMinutes;
	const handsFrom = reopenAt - R.handsMinutes;
	const cls = rescueClass(reopenAt);

	const s = {
		phase: 0,
		/** Share 0..1 of the wire's travel the tip has; its farthest; where
		 *  the hand left it at the crossing. */
		wire: 0,
		peak: 0,
		parkFrom: 1,
		pulling: false,
		pullBacks: 0,
		forkOn: false,
		atFork: false,
		cxTry: false,
		cxTries: 0,
		contact: false,
		forcedSeconds: 0,
		forcedTimes: 0,
		arriveT: 0,
		pressure: 0,
		held: 0,
		inBand: false,
		tries: 0,
		leaves: 0,
		overSeconds: 0,
		/** Seconds since the let-down (-1 before); since the flow came back. */
		afterT: -1,
		flowT: -1,
		seconds: 0,
		skipped: false,
	};
	let ev = 0;

	const tools = { wireX: wireFrom, balloonArrive: 0, balloonOpen: 0, stentOpen: 0, withdraw: 0 };
	const out = {
		/** 'WIRE' | 'BALLOON' | 'STENT' | 'DONE' and its index 0..3. */
		phase: RESCUE_PHASES[0],
		phaseIndex: 0,
		/** Progress 0..1 of the phase in force (the wire's may go back); of
		 *  the whole rescue (never goes back). */
		progress: 0,
		overall: 0,
		events: 0,
		calm: false,
		/** The wire: share 0..1 of its travel the tip HAS (write it back to
		 *  the handle so that a stopped wire stops the hand's handle too);
		 *  held at the fork; pressed against the wall. */
		wire: 0,
		atFork: false,
		wallStop: false,
		/** The gauge: needle 0..1 of its range (stops at 0.9 = 18), the green
		 *  band and the target mark as shares, -1 under / 0 in / 1 above the
		 *  band, the neutral "too high" flag, whether the trigger is connected. */
		pressure: 0,
		zone: ZONE,
		target: TARGET,
		zoneState: -1,
		tooHigh: false,
		gaugeLive: false,
		/** The band's number (RESC.cap.9) belongs to the stent's own opening. */
		zoneNumbered: false,
		/** In-band seconds so far, in total, and as a share of the hold. */
		held: 0,
		holdProgress: 0,
		/** Suggested strength 0..1 of the resistance in the squeezing hand. */
		haptic: 0,
		/** The tools as section-v31 has them (`toolsAt` + the after-stent
		 *  timeline); the art patch of the W7 story; the W7 step 0 wire / 1
		 *  balloon / 2 stent; the story's timeline value 0..3. `toolsChanged`:
		 *  something of the record or the patch changed in this frame (way 1);
		 *  `toolsVChanged`: the timeline value did (way 2). */
		tools,
		art: { tools, stentOpen: 0, struts: 0 },
		toolsStep: 0,
		toolsV: 0,
		toolsChanged: false,
		toolsVChanged: false,
		/** The artery: fully blocked while a balloon is up (RESC.cap.10); the
		 *  flow 0..1 (0 until the balloon has left, then back in about 1 s). */
		balloonUp: false,
		flowBack: false,
		flow: 0,
		/** The mission clock: model minutes since the start of the blockage
		 *  (by progress, «Товчилсон»; RESC.cap.12), and the bar's fill there. */
		minutes: handsFrom,
		bar: rescueBar(handsFrom),
		/** The result, decided by the call alone: {SAVED} 50 / 20 / 15 / 10 of
		 *  the endangered muscle, its class 0..3, share and relative scar. */
		saved: R.saved[cls],
		savedClass: cls,
		savedShare: R.share[cls],
		scar: R.scar[cls],
		/** What the student did (plain facts; nothing here changes `saved`). */
		facts: {
			calledAfterMinutes: called,
			reopenedAtMinutes: reopenAt,
			/** Real seconds the hands worked (Calm view not counted). Not a
			 *  score: never shown as one (bio A.3). */
			seconds: 0,
			wirePullBacks: 0,
			/** A fork was in the slice (the scene gave a branch). */
			fork: false,
			cxTries: 0,
			forcedSeconds: 0,
			forcedTimes: 0,
			/** Times the needle came into the band until the hold was met;
			 *  times it left it; seconds above it. */
			balloonTries: 0,
			bandLeaves: 0,
			overSeconds: 0,
			skipped: false,
		},
		/** The three things a star may be given for (bio A.3: skill only);
		 *  null = not known yet or not asked in this slice. */
		skill: { wireNeverForced: null, rightBranch: null, needleKept: null },
		labelKey: T.labelKey,
	};

	/** One step of the needle towards the finger; while `counting` the
	 *  in-band time, the tries and the leaves are kept. */
	function stepGauge(h, squeeze, counting) {
		const sq = squeeze > 0 ? (squeeze < 1 ? squeeze : 1) : 0;
		const target = sq * STOP;
		const p0 = s.pressure;
		const tau = target > p0 ? G.riseTau : G.fallTau;
		const p1 = target + (p0 - target) * Math.exp(-h / tau);
		s.pressure = p1;
		const now = p1 > ZONE[0] && p1 <= ZONE[1];
		if (counting) {
			const above = timeAbove(p0, p1, target, tau, h, ZONE[1]);
			s.overSeconds += above;
			s.held += timeAbove(p0, p1, target, tau, h, ZONE[0]) - above;
			if (now && !s.inBand) {
				s.tries++;
				ev |= E.bandIn;
			} else if (!now && s.inBand) {
				s.leaves++;
				ev |= E.bandOut;
			}
		}
		s.inBand = now;
	}

	/** The gauge is off: the needle falls by itself. */
	function restGauge(h) {
		s.pressure *= Math.exp(-h / G.fallTau);
		if (s.pressure < 1e-4) s.pressure = 0;
		s.inBand = false;
	}

	function write() {
		const p = s.phase;
		// ---- the tools (section-v31 `toolsAt` and its after-stent timeline) ----
		let wireX;
		let arrive = 0;
		let open = 0;
		let stent = 0;
		let withdraw = 0;
		let step = 0;
		let v;
		if (p === 0) {
			wireX = wireFrom + travel * s.wire;
			v = invSmooth01(s.wire);
		} else {
			// Parked: eased from where the hand left it to W7's wire end while
			// the balloon rides in.
			wireX = wireFrom + travel * (s.parkFrom + (1 - s.parkFrom) * smooth01(s.arriveT / ARRIVE_S));
			step = 1;
			if (s.arriveT < ARRIVE_S) {
				arrive = s.arriveT / ARRIVE_S;
				v = 1 + ARRIVE * arrive;
			} else {
				// The in-band seconds play W7's timeline from the arrived
				// balloon (1 + arrive) to the open stent (3) at one speed.
				const q = ARRIVE + (2 - ARRIVE) * (s.held / HOLD);
				arrive = 1;
				if (q <= 1) open = smooth01((q - ARRIVE) / (1 - ARRIVE));
				else {
					step = 2;
					open = 1;
					stent = PRESS + (1 - PRESS) * smooth01(q - 1);
				}
				v = 1 + q < V_UP ? 1 + q : V_UP;
				if (s.afterT >= 0) {
					// Let down: the balloon empties and leaves; the stent stays.
					const d = Math.min(1, s.afterT / TOOLS.deflateSeconds);
					const w = Math.min(1, Math.max(0, (s.afterT - TOOLS.deflateSeconds) / TOOLS.withdrawSeconds));
					open = 1 - smooth01(d);
					withdraw = smooth01(w);
					v = 3;
				}
			}
		}
		const artOpen = step >= 2 ? stent : PRESS * open;
		const struts = stent > 0 ? 1 : 0;
		if (tools.wireX !== wireX || tools.balloonArrive !== arrive || tools.balloonOpen !== open || tools.stentOpen !== stent || tools.withdraw !== withdraw || out.art.stentOpen !== artOpen || out.art.struts !== struts) out.toolsChanged = true;
		if (out.toolsV !== v) out.toolsVChanged = true;
		tools.wireX = wireX;
		tools.balloonArrive = arrive;
		tools.balloonOpen = open;
		tools.stentOpen = stent;
		tools.withdraw = withdraw;
		out.art.stentOpen = artOpen;
		out.art.struts = struts;
		out.toolsStep = step;
		out.toolsV = v;
		// ---- phase, progress, the wire ----
		const up = p === 2 && s.afterT < 0;
		const live = (p === 1 && s.arriveT >= ARRIVE_S) || up;
		const progress = p === 0 ? Math.min(1, s.wire / crossShare) : p === 1 ? s.held / HOLD : p === 2 ? (s.afterT < 0 ? 0 : Math.min(1, s.afterT / AFTER_S)) : 1;
		out.phase = RESCUE_PHASES[p];
		out.phaseIndex = p;
		out.progress = progress;
		// How far the rescue has come: the wire's FARTHEST point counts, so
		// this (and the mission clock on it) never runs back.
		out.overall = p === 3 ? 1 : (p + (p === 0 ? Math.min(1, s.peak / crossShare) : progress)) / 3;
		out.wire = p === 0 ? s.wire : 1;
		out.atFork = s.atFork;
		out.wallStop = p === 0 && s.contact;
		// ---- the gauge ----
		out.pressure = s.pressure;
		out.zoneState = s.pressure > ZONE[1] ? 1 : s.pressure > ZONE[0] ? 0 : -1;
		out.tooHigh = live && out.zoneState === 1;
		out.gaugeLive = live;
		out.zoneNumbered = step >= 2 && p < 3;
		out.held = s.held;
		out.holdProgress = s.held / HOLD;
		out.haptic = live && s.pressure > H.from ? H.floor + ((H.top - H.floor) * s.pressure) / STOP : 0;
		// ---- the artery ----
		out.balloonUp = open > 0;
		out.flowBack = p === 3;
		out.flow = p === 3 ? smooth01(s.flowT / T.flowReturnSeconds) : 0;
		// ---- the mission clock (by progress) and the bar ----
		out.minutes = handsFrom + R.handsMinutes * out.overall;
		out.bar = rescueBar(out.minutes);
		// ---- what the student did ----
		const f = out.facts;
		f.seconds = s.seconds;
		f.wirePullBacks = s.pullBacks;
		f.fork = s.forkOn;
		f.cxTries = s.cxTries;
		f.forcedSeconds = s.forcedSeconds;
		f.forcedTimes = s.forcedTimes;
		f.balloonTries = s.tries;
		f.bandLeaves = s.leaves;
		f.overSeconds = s.overSeconds;
		f.skipped = s.skipped;
		const k = out.skill;
		k.wireNeverForced = s.skipped || p === 0 ? null : s.forcedTimes === 0;
		k.rightBranch = s.skipped || p === 0 || !s.forkOn ? null : s.cxTries === 0;
		k.needleKept = s.skipped || p < 2 ? null : s.leaves === 0;
	}

	/**
	 * Per frame. `wire` 0..1 where the hand has the wire handle; `squeeze`
	 * 0..1 the analog trigger; `calm` true = nothing moves or counts.
	 * Optional: `branch` 'lad' | 'cx' | null = where the tip points at the
	 * fork (leave it out, undefined, when the slice has no fork); `contact`
	 * true = the tip is pressed against the wall. Returns `out` (the same
	 * object every frame).
	 */
	function update(dt, wire, squeeze, calm, branch, contact) {
		out.events = 0;
		out.toolsChanged = out.toolsVChanged = false;
		out.calm = !!calm;
		if (calm || !(dt > 0)) {
			out.haptic = 0;
			return out;
		}
		const h = dt > MAX_STEP_SECONDS ? MAX_STEP_SECONDS : dt;
		ev = 0;
		if (s.phase === 0) {
			s.seconds += h;
			let to = wire > 0 ? (wire < 1 ? wire : 1) : 0;
			// The fork: the tip goes on only while it points into the front
			// branch. A push into the side branch is counted, nothing else.
			s.atFork = false;
			const before = s.wire <= forkShare;
			if (branch !== undefined) {
				s.forkOn = true;
				const pushes = to > forkShare && before;
				if (pushes && branch !== 'lad') {
					to = forkShare;
					s.atFork = true;
				}
				if (pushes && branch === 'cx') {
					if (!s.cxTry) {
						s.cxTry = true;
						s.cxTries++;
						ev |= E.cxTry;
					}
				} else s.cxTry = false;
			}
			// Pressed against the wall: the wire only stops (it may come back).
			if (contact) {
				if (!s.contact) {
					s.forcedTimes++;
					ev |= E.wallStop;
				}
				s.forcedSeconds += h;
				if (to > s.wire) to = s.wire;
			}
			s.contact = !!contact;
			// Pull-backs (free; a fact only).
			if (to >= s.peak) {
				s.peak = to;
				s.pulling = false;
			} else if (!s.pulling && to < s.peak - T.wire.pullBackShare) {
				s.pulling = true;
				s.pullBacks++;
			} else if (s.pulling && to >= s.peak - T.wire.pullBackShare / 2) s.pulling = false;
			if (s.forkOn && before && to > forkShare) ev |= E.forkPassed;
			s.wire = to;
			if (to >= crossShare) {
				s.phase = 1;
				s.parkFrom = to;
				s.arriveT = 0;
				s.contact = false;
				s.atFork = false;
				ev |= E.wireAcross;
			}
		} else if (s.phase === 1) {
			s.seconds += h;
			let rest = h;
			if (s.arriveT < ARRIVE_S) {
				const left = ARRIVE_S - s.arriveT;
				if (rest >= left) {
					s.arriveT = ARRIVE_S;
					rest -= left;
					ev |= E.balloonIn;
				} else {
					s.arriveT += rest;
					rest = 0;
				}
			}
			if (rest > 0) {
				stepGauge(rest, squeeze, true);
				if (s.held >= HOLD) {
					s.held = HOLD;
					s.phase = 2;
					ev |= E.stentOpen;
				}
			}
		} else if (s.phase === 2) {
			s.seconds += h;
			if (s.afterT < 0) {
				stepGauge(h, squeeze, false);
				if (s.pressure <= ZONE[0]) {
					s.afterT = 0;
					ev |= E.letDown;
				}
			} else {
				restGauge(h);
				s.afterT += h;
				if ((s.afterT - TOOLS.deflateSeconds) / TOOLS.withdrawSeconds >= 1) {
					s.phase = 3;
					s.flowT = 0;
					ev |= E.flowBack;
				}
			}
		} else {
			restGauge(h);
			if (s.flowT < T.flowReturnSeconds) s.flowT = Math.min(T.flowReturnSeconds, s.flowT + h);
		}
		out.events = ev;
		write();
		return out;
	}

	function reset() {
		s.phase = 0;
		s.wire = s.peak = 0;
		s.parkFrom = 1;
		s.pulling = s.forkOn = s.atFork = s.cxTry = s.contact = s.inBand = s.skipped = false;
		s.pullBacks = s.cxTries = s.forcedSeconds = s.forcedTimes = s.arriveT = s.pressure = s.held = s.tries = s.leaves = s.overSeconds = s.seconds = 0;
		s.afterT = s.flowT = -1;
		out.events = 0;
		out.calm = false;
		write();
		out.toolsChanged = out.toolsVChanged = true;
	}

	write();
	out.toolsChanged = out.toolsVChanged = false;
	return {
		out,
		/** Shares, marks and times for the art and the scene (fixed). */
		geometry: Object.freeze({ wireFrom, wireTo, crossX, crossShare, forkShare, zone: ZONE, target: TARGET, stop: STOP, holdSeconds: HOLD, arriveSeconds: ARRIVE_S, letDownSeconds: AFTER_S, reopenAtMinutes: reopenAt, clockFromMinutes: handsFrom }),
		update,
		reset,
		/** "Skip step": the stent in, the balloon gone, the flow back; the
		 *  result as the call decided it; no skill fact is claimed. */
		skip() {
			s.phase = 3;
			s.wire = s.peak = s.parkFrom = 1;
			s.arriveT = ARRIVE_S;
			s.held = HOLD;
			s.afterT = AFTER_S;
			s.flowT = T.flowReturnSeconds;
			s.pressure = 0;
			s.contact = s.atFork = s.inBand = false;
			s.skipped = true;
			out.events = 0;
			write();
			out.toolsChanged = out.toolsVChanged = true;
		},
		/** A deep copy of the outputs (audits, dev read-outs; allocates). */
		status() {
			return JSON.parse(JSON.stringify(out));
		},
	};
}

/**
 * Self-test of the rescue (event time, allocates; no GPU, no three.js: runs
 * in the browser inside selftestV31 as V-28..V-32 and under node). The
 * equality with the W7 story of section-v31 is audits-v31's own row V-33.
 * @returns {{ pass: boolean, rows: Record<string, { key: string, pass:
 *   boolean, value: object, line: string }>, numbers: object }}
 */
export function auditRescueV5() {
	const T = RESCUE_V5;
	const E = RESCUE_EVENT;
	const eps = 1e-9;
	const r3 = (v) => Math.round(v * 1000) / 1000;
	const rows = {};
	const add = (key, pass, value, line) => (rows[key] = { key, pass: !!pass, value, line });
	const names = (bits) => Object.keys(E).filter((n) => bits & E[n]);
	/** `seconds` of frames at `hz`; input(t) -> [wire, squeeze, branch, contact, calm]
	 *  for the frame that ends at t; each(o, t) after every frame. */
	const run = (m, input, seconds, hz, each, t0 = 0) => {
		const n = Math.round(seconds * hz);
		for (let i = 1; i <= n; i++) {
			const t = t0 + i / hz;
			const [wire, squeeze, branch, contact, calm] = input(t);
			const o = m.update(1 / hz, wire, squeeze, !!calm, branch, contact);
			if (each) each(o, t);
		}
		return t0 + n / hz;
	};
	/** A squeeze that stands in the band at the target mark. */
	const GOOD = TARGET / STOP;
	/** A plain mission: wire out in `wireS`, squeeze from `sqFrom` for
	 *  `sqFor`, then let go. Returns the log of events and the end time. */
	const mission = (m, { wireS = 2, sqFrom = 4, sqFor = 8, hz = 90, total = 22 } = {}, each) => {
		const log = [];
		run(m, (t) => [Math.min(1, t / wireS), t > sqFrom + eps && t <= sqFrom + sqFor + eps ? GOOD : 0], total, hz, (o, t) => {
			if (o.events) log.push({ t: r3(t), events: names(o.events) });
			if (each) each(o, t);
		});
		return log;
	};

	/* ---- the gates: no finish without the wire across and the hold met ---- */
	{
		const bad = { noWire: 0, underBand: 0, overBand: 0, shortHold: 0, noLetDown: 0, order: 0, phaseBack: 0, flowEarly: 0, finish: 0 };
		// (a) full squeeze for 20 s, the wire half way: nothing but a wire.
		const a = createRescue();
		run(a, () => [0.5, 1], 20, 90, (o) => {
			if (o.phase !== 'WIRE' || o.pressure !== 0 || o.held !== 0 || o.gaugeLive || o.haptic !== 0 || o.tools.balloonArrive !== 0 || o.tools.balloonOpen !== 0 || o.toolsV >= 1 || o.flowBack) bad.noWire++;
		});
		// (b) wire across, the needle under the band for 20 s: nothing opens.
		const b = createRescue();
		run(b, () => [1, 0.4], 20, 90, (o, t) => {
			if (t > 3 && (o.phase !== 'BALLOON' || o.held !== 0 || o.tools.balloonOpen !== 0 || o.zoneState !== -1 || o.tooHigh)) bad.underBand++;
		});
		// (c) the needle above the band for 20 s: flagged, nothing more opens
		// than its way up through the band gave.
		const c = createRescue();
		let cHeld = -1;
		run(c, () => [1, 1], 20, 90, (o, t) => {
			if (t > 3 && cHeld < 0) cHeld = o.held;
			if (t > 3 && (o.phase !== 'BALLOON' || !o.tooHigh || o.zoneState !== 1 || o.held !== cHeld || o.pressure > STOP + eps)) bad.overBand++;
		});
		if (!(cHeld > 0 && cHeld < 0.5) || c.out.facts.overSeconds < 16) bad.overBand++;
		// (d) in the band, a little short of the hold, then the rest.
		const d = createRescue();
		const hold = d.geometry.holdSeconds;
		let t = run(d, () => [1, 0], 2, 90);
		t = run(d, () => [1, GOOD], hold - 0.3, 90, null, t);
		t = run(d, () => [1, 0], 2, 90, null, t);
		if (d.out.phase !== 'BALLOON' || d.out.held >= hold || d.out.held < hold - 0.8 || d.out.tools.stentOpen >= 1) bad.shortHold++;
		let dEvents = 0;
		run(d, () => [1, GOOD], 1.5, 90, (o) => (dEvents |= o.events), t);
		if (d.out.phase !== 'STENT' || !(dEvents & E.stentOpen) || d.out.held !== hold || d.out.tools.stentOpen !== 1 || d.out.tools.balloonOpen !== 1 || d.out.art.struts !== 1) bad.shortHold++;
		// (e) the stent open, the hand never lets go: no end for a minute.
		run(d, () => [1, GOOD], 60, 90, (o) => {
			if (o.phase !== 'STENT' || o.flowBack || o.flow !== 0 || o.tools.withdraw !== 0 || o.events & E.flowBack) bad.noLetDown++;
		});
		// (f) a plain mission: every step in its order, once.
		const f = createRescue();
		let lastPhase = 0;
		let flowAtDone = -1;
		let flowEnd = -1;
		const log = mission(f, {}, (o, tt) => {
			if (o.phaseIndex < lastPhase) bad.phaseBack++;
			lastPhase = o.phaseIndex;
			if (o.phase !== 'DONE' && (o.flow !== 0 || o.flowBack)) bad.flowEarly++;
			if (o.events & E.flowBack) flowAtDone = tt;
			if (flowAtDone >= 0 && flowEnd < 0 && o.flow >= 1) flowEnd = tt - flowAtDone;
		});
		const order = log.map((l) => l.events.join('+')).join(',');
		if (order !== 'wireAcross,balloonIn,bandIn,stentOpen,letDown+bandOut,flowBack' && order !== 'wireAcross,balloonIn,bandIn,stentOpen,letDown,flowBack') bad.order++;
		const tOf = (name) => {
			const l = log.find((x) => x.events.includes(name));
			return l ? l.t : -1;
		};
		const letDownToEnd = tOf('flowBack') - tOf('letDown');
		if (f.out.phase !== 'DONE' || !f.out.flowBack || f.out.flow !== 1 || f.out.tools.balloonOpen !== 0 || f.out.tools.withdraw !== 1 || f.out.tools.stentOpen !== 1 || f.out.art.stentOpen !== 1 || f.out.art.struts !== 1 || f.out.overall !== 1 || Math.abs(letDownToEnd - f.geometry.letDownSeconds) > 0.03 || Math.abs(flowEnd - T.flowReturnSeconds) > 0.03) bad.finish++;
		add('gates', Object.values(bad).every((v) => v === 0), { bad, events: log, overBandHeldS: r3(cHeld), letDownToEndS: r3(letDownToEnd), flowBackS: r3(flowEnd), holdS: hold }, 'rescue gates: no balloon, no pressure and no end while the wire is not across (20 s of full squeeze); under the band nothing opens; above it only the neutral flag (the needle stops at 18); a hold a little short of its seconds opens no stent, the rest does; with the stent open nothing ends until the hand lets the pressure down; then the balloon empties and leaves in the W7 seconds, the stent stays, the flow returns in about 1 s (bio A.2); phases in order WIRE, BALLOON, STENT, DONE, never back');
	}

	/* ---- bounds under a restless hand; the table is the review's ---- */
	{
		const bad = { notFinite: 0, range: 0, channelDrops: 0, heldDrops: 0, phaseBack: 0, clockBack: 0, clockRange: 0, savedMoves: 0 };
		let seed = 20261213;
		const rnd = () => ((seed = (Math.imul(seed, 1103515245) + 12345) >>> 0) / 4294967296);
		const finished = [];
		for (let n = 0; n < 12; n++) {
			const m = createRescue({ x0: n % 2 ? -0.25 : undefined, calledAfterMinutes: [0, 45, 120, 360][n % 4], realHold: n % 5 === 4 });
			const g = m.geometry;
			let wire = 0;
			let squeeze = 0;
			let branch = n % 3 ? 'lad' : undefined;
			let contact = false;
			let hold = 0;
			let last = { art: 0, held: 0, phase: 0, minutes: m.out.minutes };
			const saved = m.out.saved;
			run(m, () => {
				if (hold-- <= 0) {
					hold = Math.floor(rnd() * 240);
					const r = rnd();
					// Mostly forward and mostly near the band, with every kind of
					// wrong input mixed in (out of range, not a number).
					wire = r < 0.1 ? NaN : r < 0.2 ? -1 : r < 0.3 ? 2 : Math.min(1, wire + rnd() * 0.5 - 0.1) || 0;
					squeeze = rnd() < 0.1 ? [NaN, -3, 7][Math.floor(rnd() * 3)] : rnd() < 0.6 ? GOOD + (rnd() - 0.5) * 0.3 : rnd();
					if (n % 3) branch = ['lad', 'cx', null, 'lad'][Math.floor(rnd() * 4)];
					contact = rnd() < 0.2;
				}
				return [wire, squeeze, branch, contact, rnd() < 0.02];
			}, 150, 90, (o) => {
				const nums = [o.progress, o.overall, o.wire, o.pressure, o.held, o.holdProgress, o.haptic, o.toolsV, o.flow, o.minutes, o.bar, o.tools.wireX, o.tools.balloonArrive, o.tools.balloonOpen, o.tools.stentOpen, o.tools.withdraw, o.art.stentOpen, o.facts.seconds, o.facts.forcedSeconds, o.facts.overSeconds];
				if (nums.some((v) => !Number.isFinite(v))) bad.notFinite++;
				const unit = [o.progress, o.overall, o.wire, o.holdProgress, o.flow, o.tools.balloonArrive, o.tools.balloonOpen, o.tools.stentOpen, o.tools.withdraw, o.art.stentOpen];
				if (unit.some((v) => v < 0 || v > 1)) bad.range++;
				if (o.pressure < 0 || o.pressure > STOP + eps || o.haptic < 0 || o.haptic > T.haptic.top + eps || o.toolsV < 0 || o.toolsV > 3 || o.tools.wireX < g.wireFrom - eps || o.tools.wireX > g.wireTo + eps || o.held > g.holdSeconds || (o.art.struts !== 0 && o.art.struts !== 1)) bad.range++;
				if (o.art.stentOpen < last.art - eps) bad.channelDrops++;
				if (o.held < last.held) bad.heldDrops++;
				if (o.phaseIndex < last.phase) bad.phaseBack++;
				if (o.minutes < last.minutes - eps) bad.clockBack++;
				if (o.minutes < g.clockFromMinutes - eps || o.minutes > g.reopenAtMinutes + eps || o.bar < R.share[3] - eps || o.bar > R.share[0] + eps) bad.clockRange++;
				if (o.saved !== saved || !R.saved.includes(o.saved)) bad.savedMoves++;
				last = { art: o.art.stentOpen, held: o.held, phase: o.phaseIndex, minutes: o.minutes };
			});
			finished.push(m.out.phase);
		}
		// The table IS bio's tables A.2 and A.3 (typed here once more, on purpose).
		const P = R.calledAfter;
		const table =
			G.fullAtm === 20 && G.greenAtm[0] === 10 && G.greenAtm[1] === 16 && G.targetAtm === 12 && G.stopAtm === 18 && T.hold.seconds === 5 && T.hold.realSeconds === 20 && T.wire.crossMm === 5 && T.tools.balloonPress === 0.85 && T.flowReturnSeconds === 1 && T.labelKey === 'shortened' &&
			R.ambulanceMinutes === 15 && R.contactToWireMinutes === 60 && R.handsMinutes > 0 && R.handsMinutes <= 15 && R.blendMinutes === 30 && R.lastMinutes === 720 && R.limits.join() === '90,150,360' && R.share.join() === '0.52,0.21,0.16,0.11' && R.saved.join() === '50,20,15,10' && R.scar.join() === '1,1.5,1.6,2.2' &&
			[P.atOnce, P.waited45, P.waited2h, P.waited6h].map(rescueReopenMinutes).join() === '75,120,195,435' && T.haptic.floor === 0.1 && T.haptic.top === 0.7 && ZONE[1] - ZONE[0] >= 0.25;
		add('bounds', Object.values(bad).every((v) => v === 0) && table && finished.filter((p) => p === 'DONE').length >= 3, { bad, table, finished, zone: ZONE, target: TARGET, stop: STOP }, 'rescue bounds: twelve restless runs (wrong and missing inputs, forks, wall contacts, calm frames, both holds, all four calls) keep every output finite and in range - needle 0 to its stop at 18, resistance 0 to 0.7, wire inside its travel; the opened channel never narrows again, the in-band seconds never fall, no phase goes back, the mission clock never runs back and stays inside its fixed model minutes, `saved` never changes; the table holds the review\'s numbers (gauge 0-20, band 10-16, mark 12, stop 18, hold 5 / 20 s, chain 15 + 60, 75 / 120 / 195 / 435 -> 50 / 20 / 15 / 10)');
	}

	/* ---- the result: the call alone decides; the hands never ---- */
	{
		const bad = { savedByHands: 0, clockEnd: 0, crossesLimit: 0, barRises: 0, barBlend: 0, moreWaitMore: 0, notOfFour: 0, numberTicks: 0 };
		const P = R.calledAfter;
		const per = {};
		for (const key of Object.keys(P)) {
			// A quick clean run and a slow clumsy one, the same call.
			const quick = createRescue({ calledAfterMinutes: P[key] });
			const slow = createRescue({ calledAfterMinutes: P[key] });
			const first = quick.out.saved;
			let barMin = 1;
			let barMax = 0;
			const watch = (o) => {
				if (o.saved !== first) bad.numberTicks++;
				if (rescueClass(o.minutes) !== o.savedClass) bad.crossesLimit++;
				barMin = Math.min(barMin, o.bar);
				barMax = Math.max(barMax, o.bar);
			};
			mission(quick, { wireS: 1, sqFrom: 2.5, sqFor: 7, total: 14 }, watch);
			// Slow: the wire back and forth, into the side branch, against the
			// wall, the needle in and out of the band, long rests.
			let t = run(slow, (tt) => [0.06 + 0.05 * Math.sin(tt), 0, 'cx', false], 20, 90, watch);
			t = run(slow, (tt) => [0.5 + 0.3 * Math.sin(tt), 0, 'lad', tt % 5 < 2], 40, 90, watch, t);
			t = run(slow, () => [1, 0, 'lad', false], 5, 90, watch, t);
			t = run(slow, (tt) => [1, tt % 4 < 1 ? GOOD : tt % 4 < 2 ? 1 : 0, 'lad', false], 120, 90, watch, t);
			run(slow, () => [1, 0, 'lad', false], 10, 90, watch, t);
			const q = quick.out;
			const w = slow.out;
			if (q.phase !== 'DONE' || w.phase !== 'DONE' || q.saved !== w.saved || q.savedClass !== w.savedClass || q.scar !== w.scar || q.facts.reopenedAtMinutes !== w.facts.reopenedAtMinutes) bad.savedByHands++;
			if (Math.abs(q.minutes - q.facts.reopenedAtMinutes) > eps || Math.abs(w.minutes - w.facts.reopenedAtMinutes) > eps || q.facts.reopenedAtMinutes !== P[key] + 75) bad.clockEnd++;
			if (!R.saved.includes(q.saved)) bad.notOfFour++;
			per[key] = { reopenedAt: q.facts.reopenedAtMinutes, saved: q.saved, scar: q.scar, barDuringHands: [r3(barMin), r3(barMax)], quickS: r3(q.facts.seconds), slowS: r3(w.facts.seconds), slowFacts: { cxTries: w.facts.cxTries, forcedS: r3(w.facts.forcedSeconds), tries: w.facts.balloonTries, leaves: w.facts.bandLeaves, overS: r3(w.facts.overSeconds) } };
		}
		// The bar over the whole day: it never rises; linear inside a blend.
		let last = 1;
		for (let m = 0; m <= 720; m += 0.25) {
			const v = rescueBar(m);
			if (v > last + eps) bad.barRises++;
			last = v;
		}
		const blend = [rescueBar(75), rescueBar(90), rescueBar(105), rescueBar(60), rescueBar(700)];
		if (Math.abs(blend[0] - 0.52) > eps || Math.abs(blend[1] - (0.52 + 0.21) / 2) > eps || Math.abs(blend[2] - 0.21) > eps || blend[3] !== 0.52 || Math.abs(blend[4] - 0.11) > eps) bad.barBlend++;
		// More waiting never saves more; any wait gives one of the four.
		let lastSaved = 100;
		for (let wait = 0; wait <= 900; wait += 5) {
			const o = createRescue({ calledAfterMinutes: wait }).out;
			if (o.saved > lastSaved) bad.moreWaitMore++;
			if (!R.saved.includes(o.saved) || o.facts.reopenedAtMinutes > R.lastMinutes) bad.notOfFour++;
			lastSaved = o.saved;
		}
		const ok = Object.values(bad).every((v) => v === 0) && per.atOnce.saved === 50 && per.waited45.saved === 20 && per.waited2h.saved === 15 && per.waited6h.saved === 10 && per.atOnce.slowS > 5 * per.atOnce.quickS && per.atOnce.slowFacts.cxTries > 0 && per.atOnce.slowFacts.forcedS > 0 && per.atOnce.slowFacts.leaves > 0;
		add('result', ok, { bad, per, blend: blend.map(r3) }, 'rescue result (bio A.3, F-229): `saved` is 50 / 20 / 15 / 10 for a call at once / after 45 min / 2 h / 6 h and is the same number from the first frame to the last, for a quick clean run and for a slow one with side-branch tries, a wire against the wall and the needle in and out of the band; the mission clock ends at the same model minute (wait + 75) however long the hands take and never crosses a class limit on the way; the bar never rises with the minutes and blends linearly over 30 model minutes at a limit; more waiting never saves more; never 100, never 0');
	}

	/* ---- the fork, the wall, the needle: counted, never punished ---- */
	{
		const bad = { cxPassed: 0, cxCount: 0, nullCounts: 0, ladBlocked: 0, noForkBlocked: 0, wallAdvanced: 0, wallTime: 0, wallBack: 0, pullBack: 0, skill: 0, haptic: 0, numbered: 0, exactHold: 0, total: 0 };
		// The fork: three pushes into the side branch, then the front branch.
		const m = createRescue({ x0: -0.25 });
		const fk = m.geometry.forkShare;
		let t = 0;
		for (let k = 0; k < 3; k++) {
			t = run(m, () => [0.5, 0, 'cx', false], 1, 90, (o) => {
				if (o.wire > fk + eps || !o.atFork || o.tools.wireX > -0.25 + eps) bad.cxPassed++;
			}, t);
			t = run(m, () => [fk, 0, 'cx', false], 0.5, 90, null, t);
		}
		if (m.out.facts.cxTries !== 3) bad.cxCount++;
		// Pointing at neither: held, not counted.
		t = run(m, () => [0.5, 0, null, false], 1, 90, (o) => {
			if (o.wire > fk + eps || !o.atFork) bad.cxPassed++;
		}, t);
		if (m.out.facts.cxTries !== 3) bad.nullCounts++;
		// Into the front branch: it goes on, and from there the branch does
		// not matter any more.
		let passed = 0;
		t = run(m, (tt) => [0.5, 0, tt < t + 0.2 ? 'lad' : 'cx', false], 1, 90, (o) => (passed |= o.events & E.forkPassed), t);
		if (!passed || Math.abs(m.out.wire - 0.5) > eps || m.out.atFork || m.out.facts.cxTries !== 3) bad.ladBlocked++;
		// The wall: 2 s pressed while the hand pushes on; the wire stands,
		// comes back when pulled, goes on when free.
		t = run(m, () => [0.8, 0, 'lad', true], 2, 90, (o) => {
			if (o.wire > 0.5 + eps || !o.wallStop) bad.wallAdvanced++;
		}, t);
		if (Math.abs(m.out.facts.forcedSeconds - 2) > 1e-6 || m.out.facts.forcedTimes !== 1) bad.wallTime++;
		t = run(m, () => [0.3, 0, 'lad', true], 0.5, 90, null, t);
		if (Math.abs(m.out.wire - 0.3) > eps) bad.wallBack++;
		if (m.out.facts.wirePullBacks !== 1) bad.pullBack++;
		t = run(m, () => [1, 0, 'lad', false], 3, 90, null, t);
		if (m.out.phase !== 'BALLOON' || m.out.skill.wireNeverForced !== false || m.out.skill.rightBranch !== false || m.out.skill.needleKept !== null) bad.skill++;
		// The needle: into the band, out above it, back: two tries, one leave.
		t = run(m, () => [1, GOOD, 'lad', false], 1.5, 90, (o) => {
			if (o.gaugeLive && o.pressure > T.haptic.from && Math.abs(o.haptic - (T.haptic.floor + ((T.haptic.top - T.haptic.floor) * o.pressure) / STOP)) > eps) bad.haptic++;
			if (o.zoneNumbered !== (o.toolsStep >= 2)) bad.numbered++;
		}, t);
		t = run(m, () => [1, 1, 'lad', false], 2, 90, null, t);
		t = run(m, () => [1, GOOD, 'lad', false], 6, 90, null, t);
		run(m, () => [1, 0, 'lad', false], 6, 90, null, t);
		const f = m.out.facts;
		if (m.out.phase !== 'DONE' || f.balloonTries !== 2 || f.bandLeaves !== 1 || !(f.overSeconds > 1) || m.out.skill.needleKept !== false) bad.skill++;
		// No fork in the slice (no branch given): nothing holds the wire.
		const plain = createRescue({ x0: -0.25 });
		mission(plain);
		const sk = plain.out.skill;
		if (plain.out.phase !== 'DONE' || plain.out.facts.fork || sk.rightBranch !== null || sk.wireNeverForced !== true || sk.needleKept !== true || plain.out.facts.balloonTries !== 1) bad.noForkBlocked++;
		// The hold is IN TOTAL and exact: one pulse of 2 s on the frame grid
		// gives the same in-band seconds as the needle's curve, at 72 and at 90.
		const lo = ZONE[0];
		const top = GOOD * STOP;
		const want = 2 + G.riseTau * Math.log((top - lo) / top) + G.fallTau * Math.log((top * (1 - Math.exp(-2 / G.riseTau))) / lo);
		const heldAt = {};
		for (const hz of [72, 90]) {
			const p = createRescue();
			run(p, (tt) => [1, tt > 2 + eps && tt <= 4 + eps ? GOOD : 0], 8, hz);
			heldAt[hz] = p.out.held;
			if (Math.abs(p.out.held - want) > 1e-6) bad.exactHold++;
		}
		// ... and visits add up: two of them, then a third meets the hold.
		const visits = createRescue();
		const pulse = (tt) => (tt > 2 + eps && tt <= 4 + eps) || (tt > 9 + eps && tt <= 11 + eps) || tt > 16 + eps;
		run(visits, (tt) => [1, pulse(tt) ? GOOD : 0], 15, 90);
		if (Math.abs(visits.out.held - 2 * want) > 1e-5 || visits.out.phase !== 'BALLOON') bad.total++;
		run(visits, (tt) => [1, pulse(tt) ? GOOD : 0], 4, 90, null, 15);
		if (visits.out.held !== visits.geometry.holdSeconds || visits.out.phase !== 'STENT' || visits.out.facts.balloonTries !== 3 || visits.out.facts.bandLeaves !== 2) bad.total++;
		add('skill', Object.values(bad).every((v) => v === 0), { bad, forkShare: r3(fk), crossShare: r3(m.geometry.crossShare), facts: { cxTries: f.cxTries, forcedSeconds: r3(f.forcedSeconds), forcedTimes: f.forcedTimes, wirePullBacks: f.wirePullBacks, balloonTries: f.balloonTries, bandLeaves: f.bandLeaves, overSeconds: r3(f.overSeconds) }, skill: m.out.skill, plainSkill: sk, pulseHeld: { want: r3(want), at72: heldAt[72], at90: heldAt[90] } }, 'rescue skill facts: with a branch from the scene the tip enters the piece only while it points into the front branch; each push into the side branch is counted once and costs nothing; pointing at neither holds without a count; a wire pressed against the wall only stops (it still comes back), and its seconds are kept; the needle\'s tries, leaves and seconds above the band are kept; without a branch nothing holds the wire; the three skill flags follow these facts; the resistance grows with the pressure (0.1 to 0.7); the band\'s number belongs to the stent\'s opening; the in-band seconds are counted exactly (72 and 90 frames a second agree with the needle\'s curve) and in total over several visits');
	}

	/* ---- Calm view; the same twice; a hitch; skip ---- */
	{
		const bad = { calmMoved: 0, calmHaptic: 0, afterCalm: 0, notSame: 0, hitch: 0, skip: 0, reset: 0 };
		const strip = (st) => {
			st.calm = false;
			st.haptic = 0;
			st.events = 0;
			st.toolsChanged = st.toolsVChanged = false;
			return JSON.stringify(st);
		};
		// Calm in each phase: 400 frames of anything change nothing.
		const stops = { wire: 0.6, ride: 2.6, hold: 6, up: 9.5, down: 13.2 };
		const frozenAt = {};
		for (const key of Object.keys(stops)) {
			const m = createRescue({ x0: -0.25 });
			run(m, (t) => [Math.min(1, t / 2), t > 4 + eps && t <= 12 + eps ? GOOD : 0, 'lad', false], stops[key], 90);
			frozenAt[key] = `${m.out.phase} ${r3(m.out.overall)}`;
			const before = strip(m.status());
			for (let i = 0; i < 400; i++) {
				const o = m.update(i % 5 ? 1 / 90 : 0.5, i % 2, i % 3 ? 1 : 0, true, i % 4 ? 'cx' : 'lad', i % 2 === 0);
				if (o.haptic !== 0 || o.events !== 0 || !o.calm || o.toolsChanged || o.toolsVChanged) bad.calmHaptic++;
			}
			if (strip(m.status()) !== before) bad.calmMoved++;
			// ... and the work goes on to its end afterwards.
			run(m, (t) => [1, t <= 9 ? GOOD : 0, 'lad', false], 16, 90);
			if (m.out.phase !== 'DONE') bad.afterCalm++;
		}
		// The same hands twice give the same numbers.
		const trace = () => {
			const m = createRescue({ x0: -0.25 });
			const got = [];
			mission(m, {}, (o, t) => {
				if (Math.round(t * 90) % 45 === 0) got.push(o.pressure, o.held, o.tools.wireX, o.tools.balloonOpen, o.tools.stentOpen, o.tools.withdraw, o.toolsV, o.haptic, o.minutes, o.flow);
			});
			return got;
		};
		const a = trace();
		const b = trace();
		if (a.length < 100 || a.some((v, i) => v !== b[i])) bad.notSame++;
		// A hitch: one frame of 5 s counts as the longest step.
		const hit = createRescue();
		run(hit, () => [1, 0], 1, 90);
		const before = hit.out.tools.balloonArrive;
		hit.update(5, 1, 0, false);
		if (Math.abs(hit.out.tools.balloonArrive - before - MAX_STEP_SECONDS / ARRIVE_S) > 1e-9) bad.hitch++;
		// Skip: the end state, the call's result, no skill claimed; reset.
		const sk = createRescue({ calledAfterMinutes: 45 });
		sk.update(1 / 90, 0.3, 0, false);
		sk.skip();
		const o = sk.out;
		if (o.phase !== 'DONE' || !o.flowBack || o.flow !== 1 || o.tools.stentOpen !== 1 || o.tools.balloonOpen !== 0 || o.tools.withdraw !== 1 || o.art.struts !== 1 || o.toolsV !== 3 || o.saved !== 20 || !o.facts.skipped || o.skill.wireNeverForced !== null || o.skill.needleKept !== null || !o.toolsChanged) bad.skip++;
		sk.reset();
		if (o.phase !== 'WIRE' || o.flowBack || o.tools.stentOpen !== 0 || o.held !== 0 || o.facts.skipped || o.saved !== 20 || o.toolsV !== 0) bad.reset++;
		add('calm', Object.values(bad).every((v) => v === 0), { bad, frozenAt, samples: a.length }, 'rescue: Calm view freezes the wire, the needle, the in-band seconds, the tools, the mission clock and the counted seconds in every phase (400 frames of any input change nothing, no event, no resistance) and the work goes on afterwards; the same hands give the same numbers twice; a hitch counts as one longest step; skip gives the end state with the call\'s result and claims no skill; reset starts again');
	}

	const list = Object.values(rows);
	return { pass: list.every((r) => r.pass), rows, numbers: { table: RESCUE_V5, zone: ZONE, target: TARGET, stop: STOP, rows: list.map((r) => ({ key: r.key, pass: r.pass })) } };
}
