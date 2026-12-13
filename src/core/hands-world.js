/**
 * @file Route V's side of the hands layer (owner: xr-interaction-engineer;
 * T-011, D-056; UI_RULES J.23, J.24): everything `world.hands` is, in ONE
 * module of the lazy chunk `hands`, so that src/scenes/u02-world.js carries
 * only a few lines for it and a link without `hands=1` fetches none of it.
 *
 *   const hands = createWorldHands({ renderer, scene, camera, interactions,
 *     parent, heart, beatIndex, emit, log, canEnterHeart, heartStays,
 *     onHeartActive, onHeartOverlay });
 *   hands.on          true
 *   hands.layer       the layer of src/core/hands.js (gloves from the art's
 *                     kit, src/bio/hands-kit.js `createGlove`)
 *   hands.heart       slice A, src/core/hands-heart.js (it leaves by
 *                     itself if the world leaves the body levels while it
 *                     is on: `heartStays` false). `onHeartOverlay(on)`: the
 *                     pinch's supply overlay stands on the copy (from the
 *                     shut until it has cleared): the world shows the
 *                     room's legend plate with it (bio build review 5)
 *   hands.onboard()   the first-minute pair (a glowing ball to take, a ring
 *                     to put it in): resolves { reach, hand } when the ball
 *                     is in the ring; `hands.onboarded`; `clearOnboard()`.
 *                     The pair is BUILT here, hidden, so the boot warm-up
 *                     compiles it; `onboard()` only shows it
 *   hands.hint(what, level) -> boolean   a wordless hint for the act the
 *                     lesson waits for: what = 'onboard' | 'take' | 'pinch'
 *                     | 'open' (slice A), 'call' | 'wire' | 'push' | 'pump'
 *                     | 'squeeze' | 'release' | 'balloon' (slice B), 'chip'
 *                     | 'pull' (slice C); level 1 = a slow ring at the
 *                     thing and three soft ticks in the hand, 2 = also a
 *                     ghost hand showing the gesture, 0 = off
 *                     (src/core/hands-hint.js)
 *   hands.rescue      slice B, "you are the doctor" (src/scenes/hands-rescue.js)
 *                     behind the lesson's contract; null without `rescue`:
 *                       enter({ waitMinutes }) -> boolean   only at the
 *                         section (L3); it makes the section blocked itself
 *                       leave(), skip() -> boolean (enters first if it must)
 *                       status(), target(), flags active, step, called,
 *                       across, stent, done, result
 *   hands.twin        slice C, "the twin experiment" (src/scenes/twin-lab.js),
 *                     staged AT L3 IN THE SECTION'S PLACE; null without `twin`:
 *                       enter(options?)   the handle held back
 *                         (`setPullAllowed(true)` after the lesson's line).
 *                         Called at L3 inside a COVERED frame (the lesson's
 *                         own fade or level change): at once, -> boolean.
 *                         Called in view: ONE world fade of its own from
 *                         wherever the world is, -> Promise<boolean>
 *                       leave()   the section back: at once in a covered
 *                         frame (-> boolean), else ONE fade (-> Promise);
 *                         a level change away needs no leave()
 *                       skip(options?), rerun(by?), setPullAllowed(on),
 *                       status(), flags active, phase, done, result;
 *                       strip() -> the four strip values while the lab
 *                       stands (its clock: `clockValue`, bio's ruling)
 *   hands.white       H5 "be the white cell" (src/scenes/hands-white.js),
 *                     staged AT L3W (the wall close-up); null without `white`:
 *                       enter({ supply }) -> boolean   at L3W only, at once
 *                         (call it in a covered frame); the close-up's own
 *                         white cell is hidden and held while it is on
 *                       leave(), skip(options?) -> boolean (enters first),
 *                       status(), flags active, done, held, labelKey, result
 *   hands.time        H6 "turn time, measure, try to wipe"
 *                     (src/scenes/hands-time.js) at L3 on the section,
 *                     before the tear; null without `time`:
 *                       enter({ fromAge }) -> boolean   at once (covered
 *                         frame: the section jumps to fromAge); the lever,
 *                         the dials and the compare stand away
 *                       leave(), skip(options?), status(), target(),
 *                       stripTime(), flags active, done, step, result
 *   hands.platelets   H7 "be the platelets" (src/scenes/hands-platelets.js)
 *                     at L3 inside the "what if"; null without `platelets`:
 *                       enter({ tearAfterS, callbackAfterS }) -> boolean
 *                         at once (covered frame: the section is set to
 *                         65, cap whole, no clot)
 *                       leave(), skip(options?), tearNow(), status(),
 *                       clock, flags active, done, phase, result. The
 *                       callback shows slice A's copy on its stand in its
 *                       blocked view (hands-heart.js `blockedView`)
 *                     T-013: built WITH the threads (H7+, H7_THREADS):
 *                       openThreads(), hint('platelet' | 'clot-measure' |
 *                       'thread'), target(what), flag threads; without the
 *                       lesson's cue the threads open THREADS_AFTER_S after
 *                       the plug (enter({ threadsAfterS: null }): only the cue)
 *   hands.bench       H9 "the habit bench" (src/scenes/hands-bench.js), on
 *                     slice C's part, staged AT L3 in the section's place (it
 *                     replaces HT-01); null without `twin` or with bench false:
 *                       enter(options?) / leave() as slice C's (covered frame
 *                         at once, else one fade of its own); away()
 *                       skip(), next(by), setPullAllowed(on), hint(what,
 *                       level), targets(), calm(on), status(), strip(),
 *                       flags active, phase, done, off, unlocked, kept,
 *                       result, ask ('token' | 'handle' | 'next'), way
 *   hands.release     H4 "the release test" (src/scenes/hands-release.js)
 *                     AT L3W; null without `release`:
 *                       enter({ seed }) -> boolean   at L3W only, at once
 *                         (covered frame: the close-up set to 15, the sim's
 *                         lining state 1, the close-up's V4 targets away)
 *                       leave(), skip(options?), noGuess(), openDial(),
 *                       releaseAt(k, how), guessAt(k), hint(what, level),
 *                       target(), status(), stripTime(), note(), flags
 *                       active, done, step, ask, way, result, anchors
 *   hands.ride        H2 "the scout ride" (src/scenes/hands-ride.js) AT L4;
 *                     null without `ride`:
 *                       want(options) before the lesson's fade into L4 (the
 *                         world's L4 swap then enters it: `arrive`), or
 *                         enter(options) -> boolean in that covered frame
 *                         (options: lengthS (default U02_RIDES ride 1 of the
 *                         route), white, seed; white undefined = the
 *                         panorama plan: option A when no place fits)
 *                       go(source) («Явах»), skip(), next(by), openLog(),
 *                       showAnswer(), tick(name), placeToken(slot),
 *                       hint(what, level), targets(), target(), status(),
 *                       note(), flags active, phase, done, ask, way,
 *                       option, handsOn, labelKey, result
 *   hands.hint(what, level) also passes every beat's own names to it:
 *                     'white-*' (H5), 'measure' | 'turn' | 'wipe' (H6),
 *                     'platelet' | 'clot-measure' | 'thread' (H7),
 *                     'bench-*' (H9), 'release-*' (H4), 'ride-*' (H2); each
 *                     beat's `way` is the name of its ask now
 *                     ONE slice at a time: enter() of any slice is refused
 *                     while another is on. A level change away puts H5 /
 *                     H6 / H7 / H9 / H4 / H2 away by itself (`away(level)`
 *                     from the level's exit, and the update's own check)
 *   hands.update(delta, enabled)   once per frame after the core's input:
 *                     `enabled` false while the world glides or rides
 *   hands.status()
 * Events go out through `emit(what, extra, action)`: `action` true for the
 * student's own acts (taken, shut, opened by hand, put back, ball in ring).
 * Sound (src/audio/hands-sound.js, in this chunk only): every grabbable's
 * take, put (dock or zone) and near; slice A adds its beat and squeeze.
 */
// T-013: the hands-on rows (RELS.note.2, RIDE.note.1 on the strip) with this chunk.
import '../lesson/strings-hands.js';
import * as THREE from 'three';
import * as kit from '../bio/hands-kit.js';
import * as kit2 from '../bio/hands-kit2.js';
import * as kit3 from '../bio/hands-kit3.js';

import { AGE_LABEL_TOLERANCE, lapseValue, magValue, scaleValue, thinValue, twoFigures } from '../scenes/strip-values.js';
import { CUTAWAY, STATES as CUT_STATES, cutawaySection } from '../bio/cutaway.js';
import { STRINGS, fill } from '../lesson/strings.js';
import { WORLD_MIX_UNIFORMS, startWorldFade, whenWorldFadeIdle } from './fade.js';
import { createHandsWhite, createWayPointer } from '../scenes/hands-white.js';
import { createOnboardingPair, startHands } from './hands.js';
import { ROOM_MIST } from '../render/environment.js';
import { createHandsBench } from '../scenes/hands-bench.js';
import { createHandsHeart } from './hands-heart.js';
import { createHandsHint } from './hands-hint.js';
import { createHandsPlatelets } from '../scenes/hands-platelets.js';
import { createHandsRelease } from '../scenes/hands-release.js';
import { createHandsRescue } from '../scenes/hands-rescue.js';
import { createHandsRide } from '../scenes/hands-ride.js';
import { createHandsTime } from '../scenes/hands-time.js';
import { createTwinLab } from '../scenes/twin-lab.js';
import { getSessionState } from './session-state.js';
import { handsSound } from '../audio/hands-sound.js';
import { hitPlane } from './room-marks.js';
import { planRideScout } from '../sim/ride-log.js';
import { rideSeconds } from '../lesson/plan-u02.js';
import { stationX } from '../sim/channel-measure.js';

/** The student's own acts (the lesson engine's `action` mark). */
const ACTS = new Set(['heart-taken', 'artery-shut', 'heart-back', 'onboard-done']);

/** Slice B's steps from which a flag of the lesson's contract stands. */
const RESCUE_ACROSS = new Set(['ride', 'balloon', 'after', 'flow', 'done']);
const RESCUE_STENT = new Set(['after', 'flow', 'done']);

/** A slice's event `{ type: 'hands', what, action, ... }` out through the world's `emit`. */
function relay(emit) {
	return (e) => {
		const extra = { ...e };
		delete extra.type;
		delete extra.what;
		delete extra.action;
		emit(e.what, extra, !!e.action);
	};
}

/**
 * Slice B on the world's section (UI_RULES J.25, J.27). `spec` is what only
 * the world can give: { story, cutFlow (the sim's section story and flow),
 * canEnter() (at the section, L3), blocked(replay) (its own state for a
 * blocked section: names, sound, the lever away, the strip), balloonDone(),
 * shortened(on) (the strip's «Товчилсон»), pushStrip() }. The `section`
 * below is the module author's adapter (proven line by line in
 * `?dev=hands-rescue`): the tools are drawn by the story's own timeline, and
 * the story's update brings the flow back (the world's flow-back block then
 * does the sound, the state name and the `section` event).
 */
function createWorldRescue({ layer, root, emit, spec }) {
	const { story, cutFlow } = spec;
	const tools = story.tools;
	let called = false;
	let across = false;
	let stent = false;
	const mod = createHandsRescue({
		hands: layer,
		kit,
		onEvent: relay(emit),
		section: {
			x0: cutFlow.ends[0],
			prepareBlocked() {
				const replay = tools.hold.value > 0 || tools.flowBack;
				if (replay) {
					// a replay: the tools of the last run out again
					cutFlow.seek('blocked', { t: 20 });
					tools.hold.seek(0);
					tools.afterT = -1;
					tools.flowBack = false;
					tools.state.withdraw = 0;
				}
				if (replay || story.tear < 1) story.setTear(1);
				story.clotHold.hold.seek(1);
				story.setClot(1, { live: false });
				tools.set(0);
				spec.blocked(replay);
			},
			apply(o) {
				if (!o.toolsVChanged) return;
				tools.hold.seek(o.toolsV);
				tools.set(o.toolsV);
				if (o.toolsV >= 2) spec.balloonDone();
			},
			reopen() {
				tools.hold.seek(3);
				tools.set(3);
				spec.balloonDone();
				for (let i = 0; i < 80 && !tools.flowBack; i++) story.update(0.1);
				spec.pushStrip();
			},
			setStripClock(key) {
				spec.shortened(!!key);
			},
		},
	});
	root.add(mod.group);
	/** The contract's flags: cumulative for one visit (reset by enter). */
	function note() {
		const s = mod.step;
		if (s === 'idle') return;
		if (s !== 'call') called = true;
		if (RESCUE_ACROSS.has(s)) across = true;
		if (RESCUE_STENT.has(s) || (s === 'balloon' && mod.out.phaseIndex >= 2)) stent = true;
	}
	function enter(options) {
		if (!spec.canEnter()) return false;
		called = across = stent = false;
		const ok = mod.enter(options);
		note();
		return ok;
	}
	return {
		module: mod,
		enter,
		leave: () => mod.leave(),
		/** "Skip step": the section reopened at once (entered first if it must be). */
		skip() {
			if (!mod.active && !enter()) return false;
			const ok = mod.skip();
			note();
			return ok;
		},
		status: () => ({ ...mod.status(), called, across, stent }),
		target: () => mod.target(),
		get active() {
			return mod.active;
		},
		get step() {
			return mod.step;
		},
		get called() {
			return called;
		},
		get across() {
			return across;
		},
		get stent() {
			return stent;
		},
		get done() {
			return mod.done;
		},
		get result() {
			return mod.result;
		},
		update(delta) {
			// The section has left the view: everything of the slice off.
			if (mod.active && !spec.canEnter()) mod.leave();
			mod.update(delta, false);
			note();
		},
	};
}

/** The strip's clock of a twin lab (slice C's, or the one inside H9's
 *  bench): see createWorldTwin. */
function labClockValue(lab) {
	const c = lab.clock;
	if (c === 'running') return STRINGS['STRIP.fld.time.6'];
	if (c !== 'result') return STRINGS['STRIP.fld.time.1'];
	const y = lab.result.yearsPerSecond;
	const whole = Math.round(y);
	if (whole >= 1 && Math.abs(whole - y) / y <= AGE_LABEL_TOLERANCE) return fill('STRIP.fld.time.9', { Y: whole })[0];
	return fill('STRIP.fld.time.4', { MO: Math.max(1, twoFigures(12 * y)) })[0];
}

/** Nobody sees a swap: a world fade or the calm glass is complete, or the session is hidden. */
const coveredNow = () => WORLD_MIX_UNIFORMS.uWorldFade.value >= 1 || WORLD_MIX_UNIFORMS.uCalmGlass.value >= 1 || getSessionState().visibility !== 'visible';
/** The world's view is live (no fade, no calm glass, no Calm): a drawn hint may show. */
const viewLive = () => !getSessionState().calm && WORLD_MIX_UNIFORMS.uWorldFade.value < 0.02 && WORLD_MIX_UNIFORMS.uCalmGlass.value < 0.02;

/**
 * Slice C staged at L3 in the section's place (UI_RULES J.26, J.27: its
 * display was laid out against the L3 UI band, so it stands there and not
 * in the END room). `spec` is the world's part: { goTo(to, opts) (its level
 * change), place(), pushStrip() and show(on) (IN A COVERED FRAME: the
 * section hidden or back with its sound, the lever, the dials and the
 * offered targets away, the strip pushed) }. Every change of what is in
 * view happens inside ONE world fade.
 */
function createWorldTwin({ layer, root, emit, spec, busy = () => false }) {
	const cover = (swap) => whenWorldFadeIdle().then(() => startWorldFade({ onSwap: swap, color: ROOM_MIST }));
	const lab = createTwinLab({ hands: layer, kit, onEvent: relay(emit), cover });
	root.add(lab.group);
	const mag = lab.layoutReport().magnification;
	/** The lab's phase and clock the strip was last pushed for. */
	let stripPhase = null;
	let stripClock = null;
	/**
	 * The strip's clock while the lab stands (bio build review 2026-12-12
	 * part 2.5; existing rows only): «Зогссон» at the set-up, with the handle
	 * resting before 65 and in a pause; «Хурдасгасан» only while the handle
	 * is in a hand and the age is running (no factor: the rate is the hand's
	 * and changes every moment); once the result of a pull stands, the rate
	 * of the time-lapse just shown: Y = 50 years / the seconds in which the
	 * age actually ran, as «Секундэд {Y} жил» only when the whole number is
	 * within 5 % of it (SCRIPT {Y}, QA 3.3), else «Секундэд {MO} сар» with
	 * MO = 12 x Y to two significant figures. A result of `skip()` has no
	 * rate (nothing ran): «Зогссон» over its still picture.
	 */
	const clockValue = () => labClockValue(lab);
	const swapIn = (options) => () => {
		lab.enter({ pull: false, ...(options || {}) });
		spec.show(true);
	};
	const swapOut = () => {
		lab.leave();
		if (spec.place() === 'L3') spec.show(false);
	};
	/** Nobody sees a swap: a world fade or the calm glass is complete, or the session is hidden. */
	const covered = () => WORLD_MIX_UNIFORMS.uWorldFade.value >= 1 || WORLD_MIX_UNIFORMS.uCalmGlass.value >= 1 || getSessionState().visibility !== 'visible';
	return {
		module: lab,
		/** Into the lab: at once inside a covered frame at L3 (the lesson's
		 *  own fade), else ONE world fade of its own (through the level
		 *  change when the world is elsewhere). */
		enter(options) {
			if (lab.active) return true;
			if (busy()) return false;
			const at = spec.place() === 'L3';
			if (at && covered()) {
				swapIn(options)();
				return lab.active;
			}
			return (at ? cover(swapIn(options)) : spec.goTo('L3', { cause: 'lesson', motion: 'fade', onSwap: swapIn(options) })).then(() => lab.active);
		},
		/** The section back: at once inside a covered frame, else ONE fade. */
		leave() {
			if (!lab.active) return true;
			if (covered()) {
				swapOut();
				return true;
			}
			return cover(swapOut).then(() => !lab.active);
		},
		/** The world leaves L3 (its level swap, covered): the lab off with it. */
		away() {
			if (lab.active) lab.leave();
		},
		skip: (options) => lab.skip(options),
		rerun: (by) => lab.rerun(by),
		setPullAllowed: (on) => lab.setPullAllowed(on),
		status: () => lab.status(),
		/** The strip while the lab stands: its own magnification and scale,
		 *  its clock (`clockValue`), no flowing cells. */
		strip: () => [magValue(mag), scaleValue(mag), clockValue(), thinValue(0)],
		get active() {
			return lab.active;
		},
		get phase() {
			return lab.phase;
		},
		get done() {
			return lab.done;
		},
		get result() {
			return lab.result;
		},
		update(delta, paused) {
			lab.update(delta, paused);
			// The strip's clock follows the lab's phase and clock (also after
			// skip() and rerun()): pushed at a change, never per frame.
			const clock = lab.clock;
			if (lab.phase !== stripPhase || clock !== stripClock) {
				stripPhase = lab.phase;
				stripClock = clock;
				if (lab.active) spec.pushStrip();
			}
		},
	};
}

/**
 * H5 "be the white cell" staged at L3W, the wall close-up (T-012; UI_RULES
 * J.31). The block on the tray is the near half, the close-up the far half;
 * while the beat is on the close-up's own white cell (V4 W4-03) is hidden
 * and held (bio 1.2: ONE cell under the hand). `spec` is the world's part:
 * { canEnter() (at L3W with the close-up drawn), closeup(on) (its own cell
 * hidden and held, its ray target off), pushStrip() }. `busy()` is true
 * while another slice is on (one slice at a time).
 */
function createWorldWhite({ layer, root, emit, spec, busy }) {
	const mod = createHandsWhite({ hands: layer, kit: kit2, onEvent: relay(emit) });
	root.add(mod.group);
	let label = null;
	function off() {
		if (!mod.active) return true;
		mod.leave();
		label = null;
		spec.closeup(false);
		spec.pushStrip();
		return true;
	}
	function enter(options) {
		if (mod.active) return true;
		if (!spec.canEnter() || busy()) return false;
		mod.enter(options || {});
		if (!mod.active) return false;
		spec.closeup(true);
		label = mod.labelKey;
		spec.pushStrip();
		return true;
	}
	return {
		module: mod,
		enter,
		leave: off,
		away: off,
		/** The round's end state at once (entered first if it must be): under a fade. */
		skip(options) {
			if (!mod.active && !enter(options)) return false;
			return mod.skip() !== false;
		},
		status: () => mod.status(),
		get active() {
			return mod.active;
		},
		get done() {
			return mod.done;
		},
		get result() {
			return mod.result;
		},
		get held() {
			return mod.held;
		},
		/** The sim's strip key ('realSpeed' | 'shortened'). */
		get labelKey() {
			return mod.labelKey;
		},
		update(delta, paused) {
			if (mod.active && !spec.canEnter()) off();
			mod.update(delta, paused);
			if (mod.active && mod.labelKey !== label) {
				label = mod.labelKey;
				spec.pushStrip();
			}
		},
	};
}

/**
 * H6 "turn time, measure, try to wipe" at L3 on the world's lengthwise
 * section (T-012; J.31). The world is the ONE writer of the age while the
 * beat is on: the lever, the dials and the compare stand away (`spec.show`).
 * `spec`: { story, cutaway (the art's model), canEnter() (L3, the section
 * drawn, before the tear), show(on) (in the frame of enter / leave: the
 * lever and the dials away), atStop(age) (the heart's age, the state
 * name), empty(on) (the channel drawn empty), pushStrip(), aimFree(hand) }.
 */
function createWorldTime({ layer, root, emit, spec, busy }) {
	const { story, cutaway } = spec;
	const scratch = {};
	/** The strip's clock while the beat is on: { key, lapse } (copied). */
	const clock = { key: null, lapse: null };
	const section = {
		art: { section: cutawaySection },
		setAge: (age) => story.age.seek(age),
		edges(station, top, bottom) {
			const x = stationX(station);
			const s = cutaway.sectionAt(x, scratch);
			cutaway.group.updateWorldMatrix(true, false);
			cutaway.group.localToWorld(top.set(x, s.lumenTop, 0));
			cutaway.group.localToWorld(bottom.set(x, s.lumenBottom, 0));
			return true;
		},
		lining(u, out) {
			const x = CUTAWAY.plaqueStart + u * (CUTAWAY.plaqueEnd - CUTAWAY.plaqueStart);
			const s = cutaway.sectionAt(x, scratch);
			cutaway.group.updateWorldMatrix(true, false);
			return cutaway.group.localToWorld(out.set(x, s.lumenBottom, 0));
		},
		setStripClock(key, lapse) {
			clock.key = key || null;
			clock.lapse = lapse ? { years: lapse.years, seconds: lapse.seconds, unit: lapse.unit, value: lapse.value } : null;
			spec.pushStrip();
		},
		setChannelEmpty: (on) => spec.empty(!!on),
		atStop: (age) => spec.atStop(age),
	};
	const mod = createHandsTime({ hands: layer, kit: kit2, section, onEvent: relay(emit), aimFree: spec.aimFree });
	root.add(mod.group);
	function off() {
		if (!mod.active) return true;
		mod.leave();
		clock.key = null;
		clock.lapse = null;
		spec.show(false);
		spec.pushStrip();
		return true;
	}
	function enter(options) {
		if (mod.active) return true;
		if (!spec.canEnter() || busy()) return false;
		spec.show(true);
		if (!mod.enter(options || {})) {
			spec.show(false);
			return false;
		}
		spec.pushStrip();
		return true;
	}
	return {
		module: mod,
		section,
		enter,
		leave: off,
		away: off,
		/** The section at 65 at once, the three readings (entered first if it must be): under a fade. */
		skip(options) {
			if (!mod.active && !enter(options)) return false;
			return mod.skip() !== false;
		},
		status: () => ({ ...mod.status(), clock: { ...clock } }),
		target: () => mod.target(),
		get active() {
			return mod.active;
		},
		get done() {
			return mod.done;
		},
		get step() {
			return mod.step;
		},
		get result() {
			return mod.result;
		},
		/** The strip's time value while the beat is on (null: the section's own). */
		stripTime() {
			if (!mod.active || !clock.key) return null;
			if (clock.key === 'ageLapse') return STRINGS['STRIP.fld.time.6'];
			const l = clock.lapse;
			if (l) return lapseValue(l.unit === 'years' ? { Y: l.value, MO: null } : { MO: l.value, Y: null });
			return STRINGS['STRIP.fld.time.1'];
		},
		update(delta, paused) {
			if (mod.active && !spec.canEnter()) off();
			mod.update(delta, paused);
		},
	};
}

/** Seconds the announced tear takes on the far section (the dev scene's value). */
const TEAR_PLAY_S = 2;

/** T-013 (D-063, bio owner-try 2.2): H7 is built WITH the threads (H7+,
 *  `threads: true` of src/scenes/hands-platelets.js). The ONE switch: false
 *  gives the H7 of T-012. A module without the option ignores it. */
const H7_THREADS = true;
/** H7+: seconds after the plug at which the threads open by themselves when
 *  the lesson passes no `threadsAfterS` and does not call `openThreads()`
 *  first (the dev scene's free-play value; design value, DC-105). */
const THREADS_AFTER_S = 6;

/**
 * H7 "be the platelets" at L3 inside the "what if" (T-012; J.31, RC-15).
 * `spec`: { story, cutFlow, cutaway, canEnter() (L3, the section drawn),
 * prepare() (the section as the "what if" finds it: 65, cap whole, no
 * clot, no tool), setTear(p, first) (the story's tear and the state name),
 * blocked() (the shut: state name and sound), pushStrip(),
 * redCellMaterial? (H7+: the held red cells' material, no flow hook) }.
 * `heart` is slice A's blocked view of the copy (src/core/hands-heart.js
 * `blockedView`: the overlay with the room's legend, a press changes
 * nothing; the body's own heart shows nothing). T-013: built with the
 * threads (H7_THREADS); the strip clock gains 'model' («Загвар») for the
 * hand phase of H7+.
 */
function createWorldPlatelets({ layer, root, emit, spec, heart, renderer, camera, busy, aimFree = null }) {
	const { story, cutFlow, cutaway } = spec;
	const sec = {};
	const local = new THREE.Vector3();
	const tear = { on: false, t: 0, target: 0, done: false };
	let shutSeen = false;
	/** The strip's clock key while the beat is on: null | 'fast' | 'still'. */
	let clock = null;
	const section = {
		crackX: CUTAWAY.crackX,
		// H7+ (threads, T-013): the drawn section's frame (the flow frame: x
		// along the vessel, z = 0 the cut face), the section as DRAWN now (the
		// art's live numbers) and a red-cell material without the flow hook.
		frame: cutFlow.group,
		cutAt: (x, out) => cutawaySection(x, cutaway.params, out),
		redCellMaterial: spec.redCellMaterial || null,
		pointAt(x, out) {
			cutawaySection(x, CUT_STATES.today, sec);
			local.set(x, sec.lumenBottom + 0.003, 0);
			cutaway.group.updateWorldMatrix(true, false);
			return out.copy(local).applyMatrix4(cutaway.group.matrixWorld);
		},
		lumenAt(x, out) {
			cutawaySection(x, CUT_STATES.today, sec);
			local.set(x, sec.yl, 0);
			cutaway.group.updateWorldMatrix(true, false);
			return out.copy(local).applyMatrix4(cutaway.group.matrixWorld);
		},
		prepare() {
			tear.on = tear.done = false;
			tear.t = 0;
			shutSeen = false;
			spec.prepare();
		},
		tear() {
			tear.on = true;
			tear.t = 0;
			tear.target = mod.crew.geometry.tearBefore;
			spec.setTear(0, true);
		},
		cracked: () => tear.done,
		apply(o) {
			if (o.tearVChanged) {
				tear.on = false;
				tear.done = true;
				story.setTear(o.tearV);
			}
			if (o.clotFillChanged) {
				tear.on = false;
				tear.done = true;
				story.clotHold.hold.seek(o.clotFill);
				story.setClot(o.clotFill, { live: o.clotLive });
				if (o.clotLive) cutFlow.setClock('clotLapse', o.R, true);
				if (o.clotFill >= 1 && !shutSeen) {
					shutSeen = true;
					spec.blocked();
				}
			}
		},
		setStripClock(key) {
			clock = key || null;
			spec.pushStrip();
		},
	};
	const mod = createHandsPlatelets({ hands: layer, kit: kit2, section, heart, renderer, camera, onEvent: relay(emit), threads: H7_THREADS, kit3, aimFree });
	root.add(mod.group);
	function off() {
		if (!mod.active) return true;
		mod.leave();
		tear.on = false;
		clock = null;
		spec.pushStrip();
		return true;
	}
	function enter(options) {
		if (mod.active) return true;
		if (!spec.canEnter() || busy()) return false;
		// H7+: without the lesson's own cue (`openThreads()`, or its
		// `threadsAfterS`) the threads open by themselves THREADS_AFTER_S after
		// the plug, so a lesson that does not script them never waits at 0.3.
		const o = { ...(options || {}) };
		if (mod.threads && !('threadsAfterS' in o)) o.threadsAfterS = THREADS_AFTER_S;
		mod.enter(o);
		if (!mod.active) return false;
		spec.pushStrip();
		return true;
	}
	return {
		module: mod,
		section,
		enter,
		leave: off,
		away: off,
		/** The section blocked at once, the callback shown (entered first if it must be): under a fade. */
		skip(options) {
			if (!mod.active && !enter(options)) return false;
			return mod.skip() !== false;
		},
		/** The lesson's own cue for the crack (else `tearAfterS` after enter). */
		tearNow: () => mod.tearNow(),
		/** H7+ (threads): the lesson's cue that the threads may be drawn
		 *  (false without threads, before the clump covers the crack, in Calm). */
		openThreads: () => (typeof mod.openThreads === 'function' ? mod.openThreads() : false),
		/** The way on: 'platelet' | 'clot-measure' | 'thread' (the module's own ring). */
		hint: (what, level) => mod.hint(what, level),
		/** -> { what, position (world), radius } | null for 'platelet' |
		 *  'clot-measure' | 'thread' (H7+; the SAME object every call). */
		target: (what) => (typeof mod.target === 'function' ? mod.target(what) : null),
		/** True when the module was built with the threads (H7+). */
		get threads() {
			return mod.threads === true;
		},
		/** H7+ (bio build read 2026-12-14 D-3): NOTE.note.6's {KF} at the
		 *  magnification M, from the kit's drawn thread width (`factorAt`),
		 *  once a thread is drawn; else 0. Never typed. */
		threadFactorAt(M) {
			const c = mod.active && mod.threads === true ? mod.parts.clot : null;
			const web = c ? c.web : null;
			return web && mod.crew.out.strands.formed > 0 ? web.factorAt(M) : 0;
		},
		status: () => ({ ...mod.status(), clock, tearPlay: { on: tear.on, done: tear.done, t: Math.round(tear.t * 100) / 100 } }),
		get active() {
			return mod.active;
		},
		get done() {
			return mod.done;
		},
		get phase() {
			return mod.phase;
		},
		get result() {
			return mod.result;
		},
		/** The strip's clock key while the beat is on (null: the section's own). */
		get clock() {
			return mod.active ? clock : null;
		},
		update(delta, paused) {
			if (mod.active && !spec.canEnter()) off();
			// The announced tear plays on the far section (stands in Calm).
			if (mod.active && tear.on && !paused) {
				tear.t = Math.min(TEAR_PLAY_S, tear.t + delta);
				spec.setTear((tear.t / TEAR_PLAY_S) * tear.target, false);
				if (tear.t >= TEAR_PLAY_S) {
					tear.on = false;
					tear.done = true;
					spec.pushStrip();
				}
			}
			mod.update(delta, paused);
		},
	};
}

/** The live eye into `out` (the XR camera while presenting). */
function eyeOf(renderer, camera, out) {
	const cam = renderer && renderer.xr && renderer.xr.isPresenting ? renderer.xr.getCamera() : camera;
	return cam.getWorldPosition(out);
}

/**
 * H9 "the habit bench" (T-013; src/scenes/hands-bench.js) staged at L3 in
 * the section's place, exactly as slice C's lab (it REPLACES HT-01's chip
 * set-up with `hands=1`; it holds the twin lab inside). `spec` is slice C's
 * world part (goTo, place, pushStrip, show). The bench and slice C's own
 * lab never stand together (both register the grabbable `Twin_Handle`): the
 * one-slice-at-a-time rule refuses the second.
 */
function createWorldBench({ layer, root, emit, spec, interactions, busy }) {
	const cover = (swap) => whenWorldFadeIdle().then(() => startWorldFade({ onSwap: swap, color: ROOM_MIST }));
	const bench = createHandsBench({ hands: layer, interactions, onEvent: relay(emit), cover });
	root.add(bench.group);
	const mag = bench.lab.layoutReport().magnification;
	let stripPhase = null;
	let stripClock = null;
	const swapIn = (options) => () => {
		bench.enter({ pull: false, ...(options || {}) });
		spec.show(true);
	};
	const swapOut = () => {
		bench.leave();
		if (spec.place() === 'L3') spec.show(false);
	};
	return {
		module: bench,
		/** As slice C's: at once inside a covered frame at L3 (-> boolean),
		 *  else ONE world fade of its own (-> Promise<boolean>). The handle is
		 *  held back (`pull: false`) until `setPullAllowed(true)`. */
		enter(options) {
			if (bench.active) return true;
			if (busy()) return false;
			const at = spec.place() === 'L3';
			if (at && coveredNow()) {
				swapIn(options)();
				return bench.active;
			}
			return (at ? cover(swapIn(options)) : spec.goTo('L3', { cause: 'lesson', motion: 'fade', onSwap: swapIn(options) })).then(() => bench.active);
		},
		leave() {
			if (!bench.active) return true;
			if (coveredNow()) {
				swapOut();
				return true;
			}
			return cover(swapOut).then(() => !bench.active);
		},
		away() {
			if (bench.active) bench.leave();
		},
		/** The finished run at once (call it under a cover). */
		skip: () => (bench.active ? bench.skip() !== false : false),
		/** The caption's «Дараах» ('ring' | 'skip' | 'next'). */
		next: (by = 'call') => bench.next(by),
		setPullAllowed: (on) => bench.setPullAllowed(on),
		/** The way on: 'bench-token' | 'bench-handle' | 'bench-next' | 'bench-pocket'. */
		hint: (what, level) => bench.hint(typeof what === 'string' && what.startsWith('bench-') ? what : null, level),
		targets: () => bench.targets(),
		calm: (on) => bench.calm(on),
		status: () => bench.status(),
		/** The strip while the bench stands: the lab's magnification, scale and clock. */
		strip: () => [magValue(mag), scaleValue(mag), labClockValue(bench.lab), thinValue(0)],
		get active() {
			return bench.active;
		},
		get phase() {
			return bench.phase;
		},
		get done() {
			return bench.done;
		},
		get off() {
			return bench.off;
		},
		get unlocked() {
			return bench.unlocked;
		},
		get kept() {
			return bench.kept;
		},
		get result() {
			return bench.result;
		},
		/** The act the beat waits for: 'token' | 'handle' | 'next' | null. */
		get ask() {
			return bench.active ? bench.ask : null;
		},
		/** The hint name for that act (for the lesson's V5_WAY pointer). */
		get way() {
			const a = bench.active ? bench.ask : null;
			return a ? `bench-${a}` : null;
		},
		update(delta, paused) {
			bench.update(delta, paused);
			const clock = bench.lab.clock;
			if (bench.phase !== stripPhase || clock !== stripClock) {
				stripPhase = bench.phase;
				stripClock = clock;
				if (bench.active) spec.pushStrip();
			}
		},
	};
}

/**
 * H4 "the release test" at L3W, the wall close-up (T-013; UI_RULES J.34;
 * src/scenes/hands-release.js). `spec`: { closeUp (the world's
 * createWallCloseUp), canEnter() (L3W with the close-up drawn), setAge(age)
 * (the close-up, its own particles and the world's close-up timeline at
 * that age), prepare(on) (on: the sim's lining state 1 at the patch, the
 * close-up's V4 targets and the lever away), pushStrip() }. The world draws
 * the way ring (`hint('release-<ask>')`: the module has none) and the
 * mouse's two place targets (a desktop only).
 */
function createWorldRelease({ layer, root, emit, spec, interactions, renderer, camera, aimFree, busy }) {
	/** The strip's clock while the beat is on: { key, lapse } (copied), and RELS.note.2. */
	const clock = { key: null, lapse: null };
	let near = false;
	const view = {
		closeUp: spec.closeUp,
		setAge: (age) => spec.setAge(age),
		setStripClock(key, lapse) {
			clock.key = key || null;
			clock.lapse = lapse ? { unit: lapse.unit, value: lapse.value } : null;
			spec.pushStrip();
		},
		setNear(on) {
			if (near === !!on) return;
			near = !!on;
			spec.pushStrip();
		},
	};
	const mod = createHandsRelease({ hands: layer, kit: kit2, kit3, view, onEvent: relay(emit), aimFree, renderer, camera });
	root.add(mod.group);
	// The mouse path (a desktop only: in a session the controllers act
	// through the module's own aim; a controller press here would act twice).
	if (interactions)
		for (let k = 0; k < 2; k++) {
			const pl = mod.parts.place[k];
			const mesh = hitPlane(2 * pl.rx, 0.2, `Release_MouseTarget_P${k + 1}`);
			mesh.position.set(pl.cx, -0.07, 0.004);
			spec.closeUp.anchors.particles.add(mesh);
			interactions.registerTarget({
				id: `Release_Place_${k}`,
				mesh,
				rect: { x: 0, y: 0, w: 2 * pl.rx, h: 0.2 },
				enabled: () => !renderer.xr.isPresenting && mod.active && !getSessionState().calm && (mod.step === 'guess' || mod.step === 'release' || mod.step === 'read'),
				onPress: (src) => {
					if (!src || src.kind !== 'mouse') return;
					if (mod.step === 'guess') mod.guessAt(k);
					else mod.releaseAt(k, 'call');
				},
			});
		}
	// The way on (V5_WAY): H5's ring, drawn at the module's own `target()`.
	const way = createWayPointer({ hands: layer, parent: root, name: 'Release', eye: (o) => eyeOf(renderer, camera, o) });
	const at = new THREE.Vector3();
	const wayName = () => {
		const a = mod.active ? mod.ask : null;
		return a && a !== 'wait' && a !== 'read' ? `release-${a}` : null;
	};
	function off() {
		if (!mod.active) return true;
		way.set(null, 0);
		mod.leave();
		clock.key = null;
		clock.lapse = null;
		near = false;
		spec.prepare(false);
		spec.pushStrip();
		return true;
	}
	function enter(options) {
		if (mod.active) return true;
		if (!spec.canEnter() || busy()) return false;
		spec.prepare(true);
		if (!mod.enter(options || {})) {
			spec.prepare(false);
			return false;
		}
		spec.pushStrip();
		return true;
	}
	return {
		module: mod,
		enter,
		leave: off,
		away: off,
		/** Both puffs' end states, the age 25, done (entered first if it must be): under a fade. */
		skip(options) {
			if (!mod.active && !enter(options)) return false;
			return mod.skip() !== false;
		},
		noGuess: () => mod.noGuess(),
		openDial: () => mod.openDial(),
		releaseAt: (k, how) => mod.releaseAt(k, how),
		guessAt: (k) => mod.guessAt(k),
		/** The way on: 'release-guess' | '-take' | '-aim' | '-squeeze' |
		 *  '-take-knob' | '-turn' | '-next' (shown while it is the ask), or
		 *  'release-way' (whatever the ask is); level 0 = off. */
		hint: (what, level) => way.set(typeof what === 'string' && what.startsWith('release-') ? what : null, level),
		target: () => mod.target(),
		status: () => ({ ...mod.status(), clock: { ...clock }, near, way: way.status() }),
		get anchors() {
			return mod.anchors;
		},
		get active() {
			return mod.active;
		},
		get done() {
			return mod.done;
		},
		get step() {
			return mod.step;
		},
		/** The act the beat waits for (the module's: 'guess' | 'take' | 'aim'
		 *  | 'squeeze' | 'wait' | 'read' | 'take-knob' | 'turn' | 'next' | null). */
		get ask() {
			return mod.active ? mod.ask : null;
		},
		/** The hint name for that act, null while nothing is to be done. */
		get way() {
			return wayName();
		},
		get result() {
			return mod.result;
		},
		/** The strip's time value while the beat is on (null: the close-up's own). */
		stripTime() {
			if (!mod.active || !clock.key) return null;
			if (clock.key === 'model') return STRINGS['STRIP.fld.time.8'];
			if (clock.key === 'ageLapse') return STRINGS['STRIP.fld.time.6'];
			const l = clock.lapse;
			if (l && l.value > 0) return lapseValue(l.unit === 'years' ? { Y: l.value, MO: null } : { MO: l.value, Y: null });
			return STRINGS['STRIP.fld.time.1'];
		},
		/** RELS.note.2 while the ten dots are on the tray or the glove (bio 2.1). */
		note() {
			return mod.active && near ? STRINGS['RELS.note.2'] || null : null;
		},
		update(delta, paused) {
			if (mod.active && !spec.canEnter()) off();
			mod.update(delta, paused);
			const w = way.what;
			const t = w && mod.active && !paused && layer.enabled && viewLive() && (w === 'release-way' || w === wayName()) ? mod.target() : null;
			if (t && t.object) way.draw(delta, t.object.getWorldPosition(at), t.radius, t.what, t.hand || 'both');
			else way.draw(delta, null);
		},
	};
}

/** H2's ask -> its hint name (src/scenes/hands-ride.js `hint`). */
const RIDE_WAY = Object.freeze({ take: 'ride-token', place: 'ride-slot', point: 'ride-cell', next: 'ride-next' });

/**
 * H2 "the scout ride" at L4 (T-013; UI_RULES J.33, J.34; src/scenes/
 * hands-ride.js). `spec`: { ride ({ controller, sim, start, skip }: the
 * world's ride), canEnter() (at L4), route (the ride's length: U02_RIDES
 * ride 1 on that route), white? (false: option A always), pushStrip() }.
 * Entered at the still START pose in the covered frame of the fade into L4:
 * the lesson calls `want()` before its level change (the world's L4 swap
 * then calls `arrive()`), or `enter()` itself in that frame. Its update
 * gets Calm only: the hands layer is off by design while the ride moves.
 */
function createWorldRide({ layer, root, emit, spec, interactions, renderer, camera, busy }) {
	const mod = createHandsRide({ hands: layer, kit3, ride: spec.ride, interactions, renderer, camera, lengthS: rideSeconds(1, spec.route), white: false, onEvent: relay(emit) });
	root.add(mod.group);
	let label = null;
	let wanted = null;
	/** The last panorama plan (status). */
	let probe = null;
	function off() {
		wanted = null;
		if (!mod.active) return true;
		mod.leave();
		label = null;
		spec.pushStrip();
		return true;
	}
	function enter(options) {
		if (mod.active) return true;
		if (!spec.canEnter() || busy()) return false;
		const o = { ...(options || {}) };
		if (!(o.lengthS > 0)) o.lengthS = rideSeconds(1, spec.route);
		if (o.white === undefined) {
			// T-013 (main session, e607072): the panorama pod is open all
			// round, so the added white cell must stay beyond the haze edge in
			// EVERY direction until cruise + 10 s; with no such place the plan
			// is option A (no white cell, RIDE.fbr.5): the decided form.
			probe = planRideScout(spec.ride.sim, { seconds: o.lengthS, panorama: true, seed: o.seed });
			o.white = spec.white !== false && !!probe.white;
		}
		wanted = null;
		mod.enter(o);
		label = mod.labelKey;
		spec.pushStrip();
		return mod.active;
	}
	return {
		module: mod,
		enter,
		leave: off,
		away: off,
		/** The beat comes with the NEXT fade into L4 (its covered frame). */
		want(options) {
			wanted = options === false ? null : { ...(options || {}) };
			return true;
		},
		get wanted() {
			return !!wanted;
		},
		/** The world's L4 swap (covered, after the ride's own enter). */
		arrive() {
			if (!wanted) return false;
			return enter(wanted);
		},
		/** «Явах»: the ride starts (no end fade: the student stays for the log). */
		go: (source) => mod.go(source),
		skip: () => (mod.active ? mod.skip() : false),
		next: (by) => mod.next(by),
		openLog: () => mod.openLog(),
		showAnswer: () => mod.showAnswer(),
		tick: (name, how) => mod.tick(name, how),
		placeToken: (slot, how) => mod.placeToken(slot, how),
		/** The way on: 'ride-token' | 'ride-slot' | 'ride-cell' | 'ride-next'
		 *  (nothing while the ride moves: UI-150). */
		hint: (what, level) => mod.hint(typeof what === 'string' && what.startsWith('ride-') ? what : null, level),
		targets: () => mod.targets(),
		target: () => mod.target(),
		status: () => ({ ...mod.status(), wanted: !!wanted, probe: probe ? { option: probe.option, white: !!probe.white, problems: probe.problems.slice() } : null }),
		get active() {
			return mod.active;
		},
		get phase() {
			return mod.phase;
		},
		get done() {
			return mod.done;
		},
		get ask() {
			return mod.active ? mod.ask : null;
		},
		/** The hint name for that act ('ride-token' ...), null while nothing is to be done by hand. */
		get way() {
			const a = mod.active ? mod.ask : null;
			return (a && RIDE_WAY[a]) || null;
		},
		get option() {
			return mod.option;
		},
		get handsOn() {
			return mod.active && mod.handsOn;
		},
		get labelKey() {
			return mod.labelKey;
		},
		get result() {
			return mod.result;
		},
		/** RIDE.note.1 while the added white cell is drawn (option B only). */
		note() {
			return mod.active && mod.labelKey ? STRINGS[mod.labelKey] || null : null;
		},
		update(delta) {
			if (mod.active && !spec.canEnter()) off();
			// CALM ONLY, never `!enabled`: the layer is off by design while the
			// ride moves (UI-150, J.33) and the beat must still follow it then.
			mod.update(delta, getSessionState().calm);
			if (mod.active && mod.labelKey !== label) {
				label = mod.labelKey;
				spec.pushStrip();
			}
		},
	};
}

/**
 * @param {{ renderer: object, scene: object, camera: object,
 *   interactions: object, parent: THREE.Object3D, heart: object,
 *   beatIndex: () => number, emit: (what: string, extra: object | undefined, action: boolean) => void,
 *   log?: (line: string) => void, canEnterHeart?: () => boolean,
 *   heartStays?: () => boolean, onHeartActive?: (on: boolean) => void,
 *   onHeartOverlay?: (on: boolean) => void,
 *   timeScale?: number, rescue?: object | null, twin?: object | null,
 *   white?: object | null, time?: object | null, platelets?: object | null,
 *   release?: object | null, ride?: object | null, bench?: boolean }} o
 *   parent: a still seat-frame object of the world; heart: the body's heart;
 *   timeScale: the pinch's one shortening factor (default 1: real time);
 *   rescue / twin / white / time / platelets / release / ride: the world's
 *   parts of slices B and C and of H5, H6, H7, H4, H2 (see
 *   createWorldRescue, createWorldTwin, createWorldWhite, createWorldTime,
 *   createWorldPlatelets, createWorldRelease, createWorldRide); left out,
 *   the slice is not built. bench (default true): H9 is built on slice C's
 *   part (createWorldBench)
 */
export function createWorldHands({ renderer, scene, camera, interactions, parent, heart, beatIndex, emit, log = () => {}, canEnterHeart = () => true, heartStays = () => true, onHeartActive = () => {}, onHeartOverlay = () => {}, timeScale = undefined, rescue = null, twin = null, white = null, time = null, platelets = null, release = null, ride = null, bench = true }) {
	const root = new THREE.Group();
	root.name = 'Hands_Root';
	parent.add(root);
	const layer = startHands({
		renderer,
		scene,
		camera,
		interactions,
		createGlove: kit.createGlove,
		onEvent: (e) => {
			log(`hands:${e.type}:${e.id || ''}:${e.hand || ''}`);
			// Every grabbable's own soft sounds (src/audio/hands-sound.js, SOUND_LIST part U).
			const g = e.id && layer.getGrabbable(e.id);
			if (!g) return;
			if (e.type === 'grab') handsSound.take(g.object);
			else if (e.type === 'dock' || e.type === 'drop') handsSound.put(g.object);
			else if (e.type === 'highlight') handsSound.near(g.object);
		},
	});
	const say = (what, extra) => emit(what, extra, ACTS.has(what) || (what === 'artery-open' && !(extra && extra.auto)));
	const slice = createHandsHeart({ hands: layer, heart, beatIndex, parent: root, emit: say, canEnter: () => canEnterHeart() && !busyOf.heart(), onActive: onHeartActive, onOverlay: onHeartOverlay, timeScale });
	let onboarded = false;
	let waiting = null;
	// Built hidden at boot (the warm-up compiles it); `onboard()` shows it.
	const pair = createOnboardingPair(layer, {
		parent: root,
		live: false,
		onDone: (r) => {
			onboarded = true;
			say('onboard-done', { hand: r.hand });
			const resolve = waiting;
			waiting = null;
			if (resolve) resolve(r);
		},
	});
	const rescueApi = rescue ? createWorldRescue({ layer, root, emit, spec: { ...rescue, canEnter: () => rescue.canEnter() && !busyOf.rescue() } }) : null;
	const twinApi = twin ? createWorldTwin({ layer, root, emit, spec: twin, busy: () => busyOf.twin() }) : null;
	/** ONE slice at a time: is any slice but `self` on? */
	const all = [];
	const busy = (self) => () => all.some((s) => s && s !== self && s.active);
	// T-012 (H6): a hand whose pointer is on a UI panel or owns a press does
	// not aim at the section (one press never does two things). The ray space
	// is the grip's sibling with the same input source (src/core/xr.js).
	const rays = { left: { grip: null, source: null, ray: null }, right: { grip: null, source: null, ray: null } };
	function rayOf(hand) {
		const grip = layer.gripOf(hand);
		if (!grip) return null;
		const r = rays[hand];
		const source = grip.userData.xrInputSource || null;
		if (r.grip !== grip || r.source !== source) {
			r.grip = grip;
			r.source = source;
			r.ray = null;
			const list = grip.parent ? grip.parent.children : null;
			if (source && list)
				for (let i = 0; i < list.length; i++)
					if (list[i] !== grip && list[i].userData.xrInputSource === source) {
						r.ray = list[i];
						break;
					}
		}
		return r.ray;
	}
	function aimFree(hand) {
		const ray = rayOf(hand);
		if (!ray || !interactions) return true;
		if (interactions.isPointerBusy(ray)) return false;
		const p = interactions.getPointer(ray);
		return !(p && (p.hover || p.hoverPanelId));
	}
	const whiteApi = white ? createWorldWhite({ layer, root, emit, spec: white, busy: () => busyOf.white() }) : null;
	const timeApi = time ? createWorldTime({ layer, root, emit, spec: { ...time, aimFree }, busy: () => busyOf.time() }) : null;
	const plateApi = platelets ? createWorldPlatelets({ layer, root, emit, spec: platelets, heart: slice.blockedView, renderer, camera, busy: () => busyOf.platelets(), aimFree }) : null;
	// T-013: H9 on slice C's part (after slice C's lab: its names are found first), H4 at L3W, H2 at L4.
	const benchApi = twin && bench ? createWorldBench({ layer, root, emit, spec: twin, interactions, busy: () => busyOf.bench() }) : null;
	const releaseApi = release ? createWorldRelease({ layer, root, emit, spec: release, interactions, renderer, camera, aimFree, busy: () => busyOf.release() }) : null;
	const rideApi = ride ? createWorldRide({ layer, root, emit, spec: ride, interactions, renderer, camera, busy: () => busyOf.ride() }) : null;
	all.push(slice, rescueApi, twinApi, whiteApi, timeApi, plateApi, benchApi, releaseApi, rideApi);
	const busyOf = { heart: busy(slice), rescue: busy(rescueApi), twin: busy(twinApi), white: busy(whiteApi), time: busy(timeApi), platelets: busy(plateApi), bench: busy(benchApi), release: busy(releaseApi), ride: busy(rideApi) };
	const hint = createHandsHint({ layer, scene, renderer, camera, parent: root, createGlove: kit.createGlove, heart: slice, pair: () => pair, rescue: rescueApi, twin: twinApi ? twinApi.module : null });
	/** T-013: the hint names each beat draws itself (src/core/hands-hint.js
	 *  knows slices A-C only); `hands.hint` passes every name to its owner. */
	const ways = [
		[whiteApi, (w) => w.startsWith('white-')],
		[timeApi, (w) => w === 'measure' || w === 'turn' || w === 'wipe'],
		[plateApi, (w) => w === 'platelet' || w === 'clot-measure' || w === 'thread'],
		[benchApi, (w) => w.startsWith('bench-')],
		[releaseApi, (w) => w.startsWith('release-')],
		[rideApi, (w) => w.startsWith('ride-')],
	];
	function hintAll(what, level) {
		const w = level > 0 && typeof what === 'string' ? what : null;
		let mine = false;
		for (const [s, owns] of ways) {
			if (!s) continue;
			const on = !!w && owns(w);
			const lv = on ? level : 0;
			if (s.hint) s.hint(on ? w : null, lv);
			else if (s.module && s.module.hint) s.module.hint(on ? w : null, lv);
			mine = mine || on;
		}
		const known = hint.set(mine ? null : what, mine ? 0 : level);
		return mine || known;
	}
	return {
		on: true,
		layer,
		heart: slice,
		rescue: rescueApi,
		twin: twinApi,
		white: whiteApi,
		time: timeApi,
		platelets: plateApi,
		bench: benchApi,
		release: releaseApi,
		ride: rideApi,
		/** True while H6 or H7 stands on the section (the world keeps its lever and dials away). */
		get sectionBusy() {
			return !!((timeApi && timeApi.active) || (plateApi && plateApi.active));
		},
		/** True while H4 stands at the close-up (the world's own age step, lever and V4 targets away). */
		get wallBusy() {
			return !!(releaseApi && releaseApi.active);
		},
		/** True while slice C's lab or H9's bench stands in the section's place. */
		get labOn() {
			return !!((twinApi && twinApi.active) || (benchApi && benchApi.active));
		},
		/** The strip of the lab that stands (slice C's or H9's). */
		labStrip() {
			return benchApi && benchApi.active ? benchApi.strip() : twinApi ? twinApi.strip() : null;
		},
		/** The layer may be on at L4 (H2 at a still pose: UI-150 as amended, J.33). */
		get rideHandsOn() {
			return !!(rideApi && rideApi.handsOn);
		},
		/** A beat's own time value for the strip at `level` (null: the world's). */
		stripTime(level) {
			return level === 'L3W' && releaseApi ? releaseApi.stripTime() : null;
		},
		/** A beat's own strip notes at `level` (RELS.note.2, RIDE.note.1). */
		notes(level) {
			const n = level === 'L3W' && releaseApi ? releaseApi.note() : level === 'L4' && rideApi ? rideApi.note() : null;
			return n ? [n] : [];
		},
		/** The world leaves `level` (its covered swap): the slices staged there are put away. */
		away(level) {
			if (level === 'L3W') {
				if (whiteApi) whiteApi.away();
				if (releaseApi) releaseApi.away();
			}
			if (level === 'L3') {
				if (timeApi) timeApi.away();
				if (plateApi) plateApi.away();
				if (benchApi) benchApi.away();
			}
			if (level === 'L4' && rideApi) rideApi.away();
		},
		/** The world has swapped to `level` (covered): a beat the lesson asked for comes. */
		arrive(level) {
			if (level === 'L4' && rideApi) rideApi.arrive();
		},
		root,
		onboard() {
			if (onboarded) return Promise.resolve({ reach: layer.reach(), hand: null });
			return new Promise((resolve) => {
				waiting = resolve;
				pair.start();
			});
		},
		get onboarded() {
			return onboarded;
		},
		clearOnboard() {
			pair.stop();
		},
		hint: hintAll,
		update(delta, enabled) {
			// The body's heart has left the view (a level change the lesson
			// did not close the slice for): everything of the slice off.
			if (slice.active && !heartStays()) slice.leave();
			layer.setEnabled(enabled);
			layer.update(delta);
			slice.update(delta);
			if (rescueApi) rescueApi.update(delta);
			const paused = !enabled || getSessionState().calm;
			if (twinApi) twinApi.update(delta, paused);
			// T-012: H5, H6, H7 (Calm and a gliding world pass through as `paused`).
			if (whiteApi) whiteApi.update(delta, paused);
			if (timeApi) timeApi.update(delta, paused);
			if (plateApi) plateApi.update(delta, paused);
			// T-013: H9, H4 (Calm and a gliding world as `paused`); H2 gets Calm only.
			if (benchApi) benchApi.update(delta, paused);
			if (releaseApi) releaseApi.update(delta, paused);
			if (rideApi) rideApi.update(delta);
			hint.update(delta);
		},
		status: () => ({ on: true, enabled: layer.enabled, onboarded, heart: slice.status(), rescue: rescueApi ? rescueApi.status() : null, twin: twinApi ? twinApi.status() : null, white: whiteApi ? whiteApi.status() : null, time: timeApi ? timeApi.status() : null, platelets: plateApi ? plateApi.status() : null, bench: benchApi ? benchApi.status() : null, release: releaseApi ? releaseApi.status() : null, ride: rideApi ? rideApi.status() : null, hint: hint.status(), layer: layer.status() }),
	};
}
