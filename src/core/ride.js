/**
 * @file The ride controller: "ride as a red blood cell" (owner:
 * xr-interaction-engineer; D-036 (3); UI_RULES UI-140..UI-150, J.16, J.17;
 * docs/reviews/xr-2026-12-07-V02-layout.md part 1).
 *
 * THE ONE EXCEPTION to RC-01 and "never a flight": in a ride step the
 * VESSEL slides past the still pod. This module is the only writer of
 * `Ride_Root.position`, and it writes only its component along the ride
 * axis (seat-forward travel = the world moves towards +Z). `Player`,
 * `Cockpit_Root` and every `UI_*` object are never touched; `Ride_Root`
 * never rotates or scales.
 *
 * T-009 (D-047): route V rides are journeys of 12-30 s (ROUTE_V_RIDE_S:
 * 30 / 12 / 18 s; `start(source, { lengthS })`), and the preview of route
 * V runs them in motion by default (`routeVMotionPreview`; `ride=fade`
 * keeps the fades); RIDE_MOTION_APPROVED stays false for a student release.
 *
 * GATE (UI-140): motion exists only after the adult ride test DC-UI-30 has
 * passed and the main session has recorded it: `RIDE_MOTION_APPROVED` is
 * false until then, and every ride is ONE world fade from the still start
 * to the still arrival. Dev scenes may pass `allowUnapprovedMotion: true`
 * (the adult test itself, the audits); the lesson never does.
 *
 * A ride (motion form):
 *   enter()   under the fade into the ride level: root at the START pose;
 *             'arming' until the world has been still >= 1.0 s (UI-145)
 *   'ready'   `start(source)` is accepted (the caption's button or a
 *             cockpit target: a deliberate press, never waiting, looking or
 *             being near)
 *   'cue'     the press starts the cue (event `cue`: one sound, a drawn
 *             countdown mark, marks not digits, `cueProgress` 0..1); the
 *             motion begins `cueS` (1.2 s; 1.0-1.5) after the press
 *   'motion'  ease-in (smoothstep, 3 s), steady cruise, ease-out; no
 *             world target and no haptic during motion (UI-150)
 *   'stopped' still; after >= 1.0 s `arrived` (event `arrived`). ARRIVAL
 *             COMPLETES NOTHING: the step completes by the lesson's next
 *             press (UI-145)
 * Calm view mid-ride (UI-146): the calm glass ramps to opaque in 0.3 s
 * (session-state / fade.js) and FROM THE SAME FRAME the speed falls to 0 by
 * a 1.0 s smoothstep (seen through the clearing glass it drops at most
 * 22 %); under the complete glass with the speed 0 the root is set back to
 * the START pose; "continue" shows the still start and waits for a new
 * press; nothing moves by itself. Any calm view entered during a cue or a
 * motion sets the session flag `rideAsFade`: the session's LATER rides are
 * fades (the interrupted ride itself may be started again in motion, as
 * DC-UI-30 step 3 does).
 * Skip (`skip()`): during motion the speed eases to 0 over the profile's
 * ramp (an S-curve of `rampS`, 3 s: no glass hides it, so UI-143's
 * deceleration limit holds), then ONE world fade to the arrival; otherwise one world fade at once. No world
 * fade starts while the root moves (`setWorldFadeGuard`), except the calm
 * glass.
 *
 * Fade form (`ride=fade` preset, the menu switch «Капсулаар аялах» off,
 * `rideAsFade`, the UI-144 caps, or motion not approved): `start(source)`
 * makes ONE world fade from the start pose to the arrival pose with the
 * same captions; then 'stopped' -> `arrived` as above.
 *
 * Profile (UI-142..UI-144): `computeRideProfile(constants)` turns the
 * sim's constants and the comfort targets into the frozen profile, with K
 * and M for the strip and the limit checks. The SIM owns the constants
 * (D-042): the lesson passes `profileFor: (n) =>
 * computeRideProfile(rideProfileInputs(n))` (src/sim/ride.js: d 3.5 m,
 * K 2,200, rides 18 / 16 / 15 s, 3 s smoothstep ramps); the defaults here
 * are the UI_RULES planning values (dev only).
 *
 * The sim's ride (D-042: this controller is the ONLY writer of
 * `Ride_Root`): pass `simRide` (src/sim/ride.js `createRide`) and its
 * `root` as `root`. `enter(n)` calls `simRide.prepare(n)` under the fade;
 * every frame, after the root is written, `simRide.followRoot(head)` (head
 * = `getHead()` world position) so the neighbours' drift and spin follow
 * the root exactly. The sim's own driver (start / calm / reset) is NOT
 * used: calm, reset, skip are this controller's.
 *
 * Render (T-008-api-render.md, V-R5 / V-R6): `beginMotionWindow(name)` in
 * the frame the root first moves (end of the cue) and `endMotionWindow`
 * in the frame it is still again on EVERY path (arrival, the end of the
 * calm stop, the end of the skip stop, `leave()`; the headset taken off
 * is a calm state here: `paused` starts the same eased stop).
 *
 * Per frame: no allocation; one scalar written to `Ride_Root.position`.
 * A bounded log (preallocated) records the speed per frame for the
 * `ride-profile` audit.
 */
import { POD, rideMagnification } from './u02-layout.js';
import { WORLD_MIX_UNIFORMS, isWorldFadeRunning, setWorldFadeGuard, startWorldFade } from './fade.js';
import { beginMotionWindow, endMotionWindow } from '../render/motion-window.js';
import { getSessionState } from './session-state.js';

/** UI-140: flipped by the main session ONLY after the recorded DC-UI-30 pass. */
export const RIDE_MOTION_APPROVED = false;

/** UI-142..UI-146 limits (the audits read these). */
export const RIDE_LIMITS = Object.freeze({
	vdMax: 0.25,
	vdPlan: 0.2,
	vMax: 1.0,
	vPlan: 0.6,
	rampS: [2, 4],
	aMax: 0.5,
	adMax: 0.15,
	/** T-009 (D-047 (1), (4)): route V rides are real journeys: 12-30 s
	 *  (ride 1 30 s, ride 3 18 s; the sim's RIDE_V31.lengthBand: at 30 s
	 *  the front wrap point is 22.1 m ahead, 0.1 m inside the haze rule).
	 *  The 60 s per lesson stays. */
	lengthS: [12, 30],
	cruiseShareMin: 0.5,
	cueS: [1.0, 1.5],
	stillBeforeS: 1.0,
	stillAfterS: 1.0,
	calmStopS: 1.0,
	maxRides: 3,
	maxMotionS: 60,
	gapS: 60,
	dMin: 2.0,
});

/** F-208: time-mean wall shear rate of the lesson LAD (per second). */
export const WALL_SHEAR_RATE = 370;

function smoothstep(x) {
	const t = x <= 0 ? 0 : x >= 1 ? 1 : x;
	return t * t * (3 - 2 * t);
}
function smootherstep(x) {
	const t = x <= 0 ? 0 : x >= 1 ? 1 : x;
	return t * t * t * (t * (t * 6 - 15) + 10);
}

/**
 * The ride profile from the constants (computed once, frozen at the press).
 * d = laneUm x M (eye to the wall, near-wall lane); v = min(vd x d, vCap);
 * K = g / (v / d) (slow-motion factor of the strip, UI-142); M = pod / 7.8 um.
 * @returns {object} frozen profile with `ok` and `violations` (UI-142..144)
 */
export function computeRideProfile({
	laneUm = 20,
	podDiameterM = POD.diameterM,
	shearRate = WALL_SHEAR_RATE,
	vd = RIDE_LIMITS.vdPlan,
	vCap = RIDE_LIMITS.vPlan,
	rampS = 3,
	cruiseS = 12,
	cueS = 1.2,
	shape = 'smoothstep',
	wallDistanceM = null,
} = {}) {
	const M = rideMagnification(podDiameterM);
	const d = wallDistanceM !== null ? wallDistanceM : laneUm * 1e-6 * M;
	const v = Math.min(vd * d, vCap);
	const peakFactor = shape === 'smootherstep' ? 1.875 : 1.5;
	const peakA = (peakFactor * v) / rampS;
	const lengthS = 2 * rampS + cruiseS;
	const K = shearRate / (v / d);
	const violations = [];
	if (v / d > RIDE_LIMITS.vdMax + 1e-9) violations.push(`v/d ${(v / d).toFixed(3)} > ${RIDE_LIMITS.vdMax}`);
	if (v > RIDE_LIMITS.vMax + 1e-9) violations.push(`v ${v.toFixed(2)} > ${RIDE_LIMITS.vMax} m/s`);
	if (rampS < RIDE_LIMITS.rampS[0] || rampS > RIDE_LIMITS.rampS[1]) violations.push(`ramp ${rampS} s outside 2-4`);
	if (peakA > RIDE_LIMITS.aMax + 1e-9) violations.push(`peak a ${peakA.toFixed(2)} > ${RIDE_LIMITS.aMax}`);
	if (peakA / d > RIDE_LIMITS.adMax + 1e-9) violations.push(`peak a/d ${(peakA / d).toFixed(3)} > ${RIDE_LIMITS.adMax}`);
	if (lengthS < RIDE_LIMITS.lengthS[0] || lengthS > RIDE_LIMITS.lengthS[1]) violations.push(`length ${lengthS} s outside ${RIDE_LIMITS.lengthS[0]}-${RIDE_LIMITS.lengthS[1]}`);
	if (cruiseS / lengthS < RIDE_LIMITS.cruiseShareMin) violations.push('cruise < 50 %');
	if (cueS < RIDE_LIMITS.cueS[0] || cueS > RIDE_LIMITS.cueS[1]) violations.push(`cue ${cueS} s outside 1.0-1.5`);
	if (d < RIDE_LIMITS.dMin) violations.push(`d ${d.toFixed(2)} m < ${RIDE_LIMITS.dMin}`);
	return Object.freeze({
		laneUm,
		podDiameterM,
		M,
		d,
		v,
		vd: v / d,
		K,
		shearRate,
		rampS,
		cruiseS,
		lengthS,
		cueS,
		shape,
		peakA,
		peakAd: peakA / d,
		distanceM: v * (rampS + cruiseS),
		/** Angular speeds of a tunnel wall (V.1): anywhere, window edge (44), central 30. */
		flowDegS: {
			anywhere: (v / d) * (180 / Math.PI),
			windowEdge: (v / d) * Math.sin((44 * Math.PI) / 180) ** 2 * (180 / Math.PI),
			central: (v / d) * Math.sin((15 * Math.PI) / 180) ** 2 * (180 / Math.PI),
		},
		ok: violations.length === 0,
		violations,
	});
}

// ── Session ride settings (menu switch, preset, rideAsFade) ──────────────

const settings = { asCell: true, preset: null, rideAsFade: false, cause: 'boot' };
const settingListeners = new Set();
function publish(cause) {
	settings.cause = cause;
	for (const fn of settingListeners) fn(getRideSettings());
}

/** `ride=fade` in a route search string -> 'fade' (else null). */
export function parseRidePreset(search = '') {
	const q = new URLSearchParams(search);
	return q.get('ride') === 'fade' ? 'fade' : null;
}

/**
 * The ADULT ride test override (D-043 item 2; DC-UI-30): `ride=motion` in
 * the link runs the real capsule motion on route V although
 * RIDE_MOTION_APPROVED is false. Only where `devBuild` is true (the lesson
 * passes the build constant __DEV__, false in `npm run build:prod`, so the
 * student build can never turn it on); every limit of UI-140..UI-150, the
 * calm stop, the countdown and the ledger (UI-144) still apply; `ride=fade`
 * wins over it.
 */
export function parseRideMotionTest(search = '', devBuild = false) {
	if (!devBuild) return false;
	return new URLSearchParams(search).get('ride') === 'motion';
}

/** T-009 (D-047 (1)): the default ride lengths of route V (s): ride 1 the
 *  journey, ride 2 (cut in V3.1; kept short while the old step list runs),
 *  ride 3 "flow returns". A start may pass its own `lengthS`. */
export const ROUTE_V_RIDE_S = Object.freeze({ 1: 30, 2: 12, 3: 18 });

/**
 * D-047 (4): route V exists only behind `preview=1&u02=1`, and the preview
 * shows the motion NOW (the approach and the rides), in every build; the
 * preset `ride=fade` (and the menu switch, `rideAsFade`) keep the fades.
 * `RIDE_MOTION_APPROVED` stays false: a route V without `preview=1` (the
 * student release) needs DC-UI-30 and DC-UI-43 first.
 */
export function routeVMotionPreview(search = '') {
	const q = new URLSearchParams(search);
	return q.get('preview') === '1' && q.get('u02') === '1' && q.get('ride') !== 'fade';
}

/** The lesson calls this once at boot with the route's preset (UI-146). */
export function applyRidePreset(preset) {
	settings.preset = preset === 'fade' ? 'fade' : null;
	if (settings.preset === 'fade') settings.asCell = false;
	publish('preset');
}

/** The menu switch «Капсулаар аялах» (SCRIPT V.menu.1): on = rides in motion when allowed. */
export function setRideAsCell(on, cause = 'menu') {
	settings.asCell = !!on;
	if (on) settings.rideAsFade = false; // the student switched the ride back on
	publish(cause);
}

export function getRideSettings() {
	return { asCell: settings.asCell, preset: settings.preset, rideAsFade: settings.rideAsFade, cause: settings.cause };
}

export function subscribeRideSettings(fn) {
	settingListeners.add(fn);
	return () => settingListeners.delete(fn);
}

function setRideAsFadeFlag(cause) {
	if (settings.rideAsFade) return;
	settings.rideAsFade = true;
	publish(cause);
}

/** Test / dev only: back to the boot settings. */
export function resetRideSettings() {
	settings.asCell = true;
	settings.preset = null;
	settings.rideAsFade = false;
	publish('reset');
}

// ── The session's ride ledger (UI-144) ───────────────────────────────────

const ledger = { rides: 0, motionS: 0, lastStopAt: -Infinity };

export function getRideLedger() {
	return { rides: ledger.rides, motionS: Math.round(ledger.motionS * 100) / 100, lastStopAt: ledger.lastStopAt };
}

let moving = false;
setWorldFadeGuard(() => !moving);

const LOG_N = 4096;

/**
 * @param {{
 *   root: import('three').Object3D,      // Ride_Root (only its position along the axis is written)
 *   profile?: object,                    // computeRideProfile(...) result (fixed profile)
 *   profileFor?: (n: number, o?: { lengthS?: number }) => object,  // per ride number (and length)
 *   simRide?: object,                    // src/sim/ride.js createRide(): prepare(n), followRoot(head)
 *   getHead?: () => import('three').Vector3, // head world position for followRoot (scratch, read only)
 *   axis?: 'z',                          // the travel axis of the world (seat +Z = towards E)
 *   startPose?: number, arrivalPose?: number, // root offsets along the axis (m)
 *   allowUnapprovedMotion?: boolean,     // dev scenes only (UI-140 gate)
 *   spacingS?: number,                   // UI-144 gap (dev may lower it)
 *   onEvent?: (e: object) => void,
 *   fadeColor?: number,
 *   name?: string,
 * }} options
 */
export function createRideController({
	root,
	profile: profileIn = computeRideProfile(),
	profileFor = null,
	simRide = null,
	getHead = null,
	startPose = 0,
	arrivalPose = null,
	allowUnapprovedMotion = false,
	spacingS = RIDE_LIMITS.gapS,
	onEvent = () => {},
	fadeColor = null,
	name = 'ride',
}) {
	if (!root) throw new Error('createRideController: Ride_Root required');
	let profile = profileIn;
	let arrival = arrivalPose === null ? startPose + profile.distanceM : arrivalPose;
	let rideNumber = 1;
	let state = 'idle'; // idle | arming | ready | cue | motion | calm-stop | held | skip-stop | fading | stopped | arrived
	let stateT = 0;
	let pos = startPose;
	let speed = 0;
	let calmFrom = 0; // speed at the calm press
	let motionT = 0;
	let form = 'motion';
	let formWhy = '';
	let lastPressSource = null;
	let pressAt = -1;
	let motionStartAt = -1;
	let motionEndAt = -1;
	let prevSpeed = 0;
	let peakA = 0;
	let peakV = 0;
	let calmCount = 0;
	let restartedAfterCalm = false;
	let clock = 0;
	const logT = new Float32Array(LOG_N);
	const logV = new Float32Array(LOG_N);
	let logN = 0;
	const events = [];

	function emit(e) {
		e.ride = name;
		e.t = Math.round(clock * 1000) / 1000;
		events.push(e);
		if (events.length > 60) events.shift();
		onEvent(e);
	}
	function setPos(p) {
		pos = p;
		root.position.z = p;
		if (simRide && simRide.followRoot) simRide.followRoot(getHead ? getHead() : null);
	}
	let windowOpen = false;
	function setState(s) {
		state = s;
		stateT = 0;
		moving = s === 'motion' || s === 'calm-stop' || s === 'skip-stop';
		if (moving && !windowOpen) {
			windowOpen = true;
			beginMotionWindow(name);
		} else if (!moving && windowOpen) {
			windowOpen = false;
			endMotionWindow(name);
		}
	}
	function profileSpeed(t) {
		const v = profile.v;
		const r = profile.rampS;
		const ease = profile.shape === 'smootherstep' ? smootherstep : smoothstep;
		if (t < r) return v * ease(t / r);
		if (t < r + profile.cruiseS) return v;
		if (t < 2 * r + profile.cruiseS) return v * (1 - ease((t - r - profile.cruiseS) / r));
		return 0;
	}
	function decideForm() {
		const s = getRideSettings();
		if (!(RIDE_MOTION_APPROVED || allowUnapprovedMotion)) return ['fade', 'motion not approved (DC-UI-30)'];
		if (!profile.ok) return ['fade', `profile outside the limits: ${profile.violations.join('; ')}`];
		if (s.preset === 'fade') return ['fade', 'preset ride=fade'];
		if (!s.asCell) return ['fade', 'menu switch off'];
		if (s.rideAsFade && !restartedAfterCalm) return ['fade', 'rideAsFade (calm view in an earlier ride)'];
		if (!restartedAfterCalm) {
			if (ledger.rides >= RIDE_LIMITS.maxRides) return ['fade', 'UI-144: 3 rides already'];
			if (ledger.motionS + profile.lengthS > RIDE_LIMITS.maxMotionS + 1e-6) return ['fade', 'UI-144: 60 s of motion already'];
			if (clock - ledger.lastStopAt < spacingS && ledger.lastStopAt > -Infinity) return ['fade', 'UI-144: < 60 s since the last ride'];
		}
		return ['motion', ''];
	}
	function fadeTo(p, why) {
		setState('fading');
		const ok = startWorldFade({
			color: fadeColor === null ? undefined : fadeColor,
			onSwap: () => setPos(p),
		});
		ok.then((done) => {
			if (!done) {
				setState('ready');
				emit({ type: 'refused', why: 'world fade refused' });
				return;
			}
			setState('stopped');
			emit({ type: 'stopped', form: 'fade', why });
		});
	}
	function log(v) {
		if (logN < LOG_N) {
			logT[logN] = clock;
			logV[logN] = v;
			logN++;
		}
	}

	const ride = {
		root,
		profile,
		/** Under the fade into the ride level: ride `n` (1-3) at its still START pose (UI-145). */
		enter(n = rideNumber) {
			rideNumber = n;
			if (profileFor) {
				profile = profileFor(n);
				ride.profile = profile;
				arrival = arrivalPose === null ? startPose + profile.distanceM : arrivalPose;
			}
			if (simRide && simRide.prepare) simRide.prepare(n);
			pressAt = motionStartAt = motionEndAt = -1;
			peakA = peakV = 0;
			setPos(startPose);
			speed = 0;
			restartedAfterCalm = false;
			setState('arming');
			[form, formWhy] = decideForm();
			emit({ type: 'enter', form, why: formWhy });
		},
		/** Leaving the ride level (under a fade). */
		leave() {
			speed = 0;
			setState('idle');
		},
		get state() {
			return state;
		},
		get form() {
			return form;
		},
		get speed() {
			return speed;
		},
		get position() {
			return pos;
		},
		get moving() {
			return moving;
		},
		/** The start target may take a press (still >= 1.0 s, not calm, no fade). */
		get canStart() {
			return state === 'ready' && !getSessionState().calm && !isWorldFadeRunning();
		},
		get cueProgress() {
			return state === 'cue' ? Math.min(1, stateT / profile.cueS) : state === 'motion' || state === 'stopped' || state === 'arrived' ? 1 : 0;
		},
		get arrived() {
			return state === 'arrived';
		},
		/** The deliberate press (UI-145). Returns true if it started the cue or the fade. */
		start(source = null, { lengthS = null } = {}) {
			if (!ride.canStart) {
				emit({ type: 'refused', why: `state ${state}` });
				return false;
			}
			// T-009: the lesson may pick the ride's length at the press; the
			// profile is fixed from here (UI-140).
			if (lengthS && profileFor) {
				profile = profileFor(rideNumber, { lengthS });
				ride.profile = profile;
				arrival = arrivalPose === null ? startPose + profile.distanceM : arrivalPose;
			}
			lastPressSource = source;
			[form, formWhy] = decideForm();
			pressAt = clock;
			if (form === 'fade') {
				emit({ type: 'start', form, why: formWhy, source: source && (source.hand || source.kind) });
				fadeTo(arrival, formWhy);
				return true;
			}
			setState('cue');
			emit({ type: 'cue', cueS: profile.cueS, source: source && (source.hand || source.kind) });
			return true;
		},
		/** "Skip step": eased stop if moving, then ONE world fade to the arrival. */
		skip() {
			if (state === 'motion' || state === 'calm-stop') {
				calmFrom = speed;
				setState('skip-stop');
				emit({ type: 'skip-stop' });
				return true;
			}
			if (state === 'held') {
				// under the complete calm glass: the swap needs no fade (UI-10)
				setPos(arrival);
				setState('stopped');
				emit({ type: 'stopped', form: 'skip-under-glass' });
				return true;
			}
			if (state === 'fading' || state === 'stopped' || state === 'arrived' || state === 'idle') return false;
			fadeTo(arrival, 'skip');
			return true;
		},
		/** Once per frame (after updateCore: session state and fades are current). */
		update(delta) {
			const dt = Math.min(Math.max(delta, 0), 1 / 30);
			clock += dt;
			stateT += dt;
			const st = getSessionState();
			const calm = st.calm || st.paused;
			switch (state) {
				case 'arming':
					if (!calm && !st.animationsHeld && !isWorldFadeRunning() && stateT >= RIDE_LIMITS.stillBeforeS) {
						setState('ready');
						emit({ type: 'ready' });
					}
					if (calm || isWorldFadeRunning()) stateT = 0;
					break;
				case 'ready':
					if (calm) setState('held');
					break;
				case 'cue':
					if (calm) {
						calmCount++;
						setRideAsFadeFlag('calm-in-ride');
						setState('held');
						emit({ type: 'calm', during: 'cue' });
						break;
					}
					if (stateT >= profile.cueS) {
						setState('motion');
						motionT = 0;
						motionStartAt = clock;
						ledger.rides += restartedAfterCalm ? 0 : 1;
						emit({ type: 'motion-start', pressToMotionS: Math.round((clock - pressAt) * 1000) / 1000 });
					}
					break;
				case 'motion': {
					if (calm) {
						calmCount++;
						calmFrom = speed;
						setRideAsFadeFlag('calm-in-ride');
						setState('calm-stop');
						emit({ type: 'calm', during: 'motion', speed: Math.round(speed * 1000) / 1000 });
						break;
					}
					motionT += dt;
					ledger.motionS += dt;
					speed = profileSpeed(motionT);
					setPos(pos + speed * dt);
					if (motionT >= 2 * profile.rampS + profile.cruiseS) {
						speed = 0;
						setPos(arrival);
						motionEndAt = clock;
						ledger.lastStopAt = clock;
						setState('stopped');
						emit({ type: 'stopped', form: 'motion', lengthS: Math.round((motionEndAt - motionStartAt) * 1000) / 1000 });
					}
					break;
				}
				case 'calm-stop':
				case 'skip-stop': {
					// calm: 1.0 s behind the closing glass (UI-146); skip: the profile's ramp (UI-143)
					const k = Math.min(1, stateT / (state === 'calm-stop' ? RIDE_LIMITS.calmStopS : profile.rampS));
					speed = calmFrom * (1 - smoothstep(k));
					setPos(pos + speed * dt);
					if (state === 'calm-stop') ledger.motionS += dt;
					if (k >= 1) {
						speed = 0;
						ledger.lastStopAt = clock;
						if (state === 'skip-stop') {
							fadeTo(arrival, 'skip');
						} else setState('calm-stopped');
					}
					break;
				}
				case 'calm-stopped':
					// Reset to the start only under the COMPLETE glass (UI-10, UI-146).
					if (WORLD_MIX_UNIFORMS.uCalmGlass.value >= 1) {
						setPos(startPose);
						restartedAfterCalm = true;
						setState('held');
						emit({ type: 'reset-under-glass' });
					} else if (!calm) {
						// calm left before the glass closed: stay where it stopped, wait for a press
						setState('held');
					}
					break;
				case 'held':
					// Never moves by itself: back to 'arming' (still >= 1.0 s) once the calm is left.
					if (!calm) setState('arming');
					break;
				case 'stopped':
					if (stateT >= RIDE_LIMITS.stillAfterS && !calm) {
						setState('arrived');
						emit({ type: 'arrived' });
					}
					break;
				default:
					break;
			}
			const a = Math.abs(speed - prevSpeed) / (dt || 1);
			if (moving || speed > 0) {
				// UI-143 peak: the authored motion and the skip stop (the calm stop is UI-146's, behind the glass)
				if (state !== 'calm-stop' && a > peakA) peakA = a;
				if (speed > peakV) peakV = speed;
				log(speed);
			}
			prevSpeed = speed;
		},
		/** The speed log of the motion frames (audit; copies). */
		speedLog() {
			return { t: Array.from(logT.subarray(0, logN)), v: Array.from(logV.subarray(0, logN)) };
		},
		status() {
			return {
				name,
				state,
				form,
				formWhy,
				position: Math.round(pos * 1000) / 1000,
				speed: Math.round(speed * 1000) / 1000,
				moving,
				startPose,
				arrival: Math.round(arrival * 1000) / 1000,
				peakV: Math.round(peakV * 1000) / 1000,
				peakA: Math.round(peakA * 1000) / 1000,
				pressToMotionS: motionStartAt >= 0 ? Math.round((motionStartAt - pressAt) * 1000) / 1000 : null,
				lengthS: motionEndAt >= 0 ? Math.round((motionEndAt - motionStartAt) * 1000) / 1000 : null,
				calmCount,
				lastPress: lastPressSource && (lastPressSource.hand || lastPressSource.kind),
				settings: getRideSettings(),
				ledger: getRideLedger(),
				profile: { M: Math.round(profile.M), K: Math.round(profile.K), v: profile.v, d: Math.round(profile.d * 100) / 100, vd: Math.round(profile.vd * 1000) / 1000, ok: profile.ok, violations: profile.violations },
				events: events.slice(-20),
			};
		},
	};
	return ride;
}
