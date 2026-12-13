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
 *                     ONE slice at a time: enter() of any slice is refused
 *                     while another is on. A level change away puts H5 /
 *                     H6 / H7 away by itself (`away(level)` from the
 *                     level's exit, and the update's own check)
 *   hands.update(delta, enabled)   once per frame after the core's input:
 *                     `enabled` false while the world glides or rides
 *   hands.status()
 * Events go out through `emit(what, extra, action)`: `action` true for the
 * student's own acts (taken, shut, opened by hand, put back, ball in ring).
 * Sound (src/audio/hands-sound.js, in this chunk only): every grabbable's
 * take, put (dock or zone) and near; slice A adds its beat and squeeze.
 */
import * as THREE from 'three';
import * as kit from '../bio/hands-kit.js';
import * as kit2 from '../bio/hands-kit2.js';

import { AGE_LABEL_TOLERANCE, lapseValue, magValue, scaleValue, thinValue, twoFigures } from '../scenes/strip-values.js';
import { CUTAWAY, STATES as CUT_STATES, cutawaySection } from '../bio/cutaway.js';
import { STRINGS, fill } from '../lesson/strings.js';
import { WORLD_MIX_UNIFORMS, startWorldFade, whenWorldFadeIdle } from './fade.js';
import { createOnboardingPair, startHands } from './hands.js';
import { ROOM_MIST } from '../render/environment.js';
import { createHandsHeart } from './hands-heart.js';
import { createHandsHint } from './hands-hint.js';
import { createHandsPlatelets } from '../scenes/hands-platelets.js';
import { createHandsRescue } from '../scenes/hands-rescue.js';
import { createHandsTime } from '../scenes/hands-time.js';
import { createHandsWhite } from '../scenes/hands-white.js';
import { createTwinLab } from '../scenes/twin-lab.js';
import { getSessionState } from './session-state.js';
import { handsSound } from '../audio/hands-sound.js';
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
	function clockValue() {
		const c = lab.clock;
		if (c === 'running') return STRINGS['STRIP.fld.time.6'];
		if (c !== 'result') return STRINGS['STRIP.fld.time.1'];
		const y = lab.result.yearsPerSecond;
		const whole = Math.round(y);
		if (whole >= 1 && Math.abs(whole - y) / y <= AGE_LABEL_TOLERANCE) return fill('STRIP.fld.time.9', { Y: whole })[0];
		return fill('STRIP.fld.time.4', { MO: Math.max(1, twoFigures(12 * y)) })[0];
	}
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

/**
 * H7 "be the platelets" at L3 inside the "what if" (T-012; J.31, RC-15).
 * `spec`: { story, cutFlow, cutaway, canEnter() (L3, the section drawn),
 * prepare() (the section as the "what if" finds it: 65, cap whole, no
 * clot, no tool), setTear(p, first) (the story's tear and the state name),
 * blocked() (the shut: state name and sound), pushStrip() }. `heart` is
 * slice A's blocked view of the copy (src/core/hands-heart.js
 * `blockedView`: the overlay with the room's legend, a press changes
 * nothing; the body's own heart shows nothing).
 */
function createWorldPlatelets({ layer, root, emit, spec, heart, renderer, camera, busy }) {
	const { story, cutFlow, cutaway } = spec;
	const sec = {};
	const local = new THREE.Vector3();
	const tear = { on: false, t: 0, target: 0, done: false };
	let shutSeen = false;
	/** The strip's clock key while the beat is on: null | 'fast' | 'still'. */
	let clock = null;
	const section = {
		crackX: CUTAWAY.crackX,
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
	const mod = createHandsPlatelets({ hands: layer, kit: kit2, section, heart, renderer, camera, onEvent: relay(emit) });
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
		mod.enter(options || {});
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

/**
 * @param {{ renderer: object, scene: object, camera: object,
 *   interactions: object, parent: THREE.Object3D, heart: object,
 *   beatIndex: () => number, emit: (what: string, extra: object | undefined, action: boolean) => void,
 *   log?: (line: string) => void, canEnterHeart?: () => boolean,
 *   heartStays?: () => boolean, onHeartActive?: (on: boolean) => void,
 *   onHeartOverlay?: (on: boolean) => void,
 *   timeScale?: number, rescue?: object | null, twin?: object | null }} o
 *   parent: a still seat-frame object of the world; heart: the body's heart;
 *   timeScale: the pinch's one shortening factor (default 1: real time);
 *   rescue / twin / white / time / platelets: the world's parts of slices B
 *   and C and of H5, H6, H7 (see createWorldRescue, createWorldTwin,
 *   createWorldWhite, createWorldTime, createWorldPlatelets); left out, the
 *   slice is not built
 */
export function createWorldHands({ renderer, scene, camera, interactions, parent, heart, beatIndex, emit, log = () => {}, canEnterHeart = () => true, heartStays = () => true, onHeartActive = () => {}, onHeartOverlay = () => {}, timeScale = undefined, rescue = null, twin = null, white = null, time = null, platelets = null }) {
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
	const plateApi = platelets ? createWorldPlatelets({ layer, root, emit, spec: platelets, heart: slice.blockedView, renderer, camera, busy: () => busyOf.platelets() }) : null;
	all.push(slice, rescueApi, twinApi, whiteApi, timeApi, plateApi);
	const busyOf = { heart: busy(slice), rescue: busy(rescueApi), twin: busy(twinApi), white: busy(whiteApi), time: busy(timeApi), platelets: busy(plateApi) };
	const hint = createHandsHint({ layer, scene, renderer, camera, parent: root, createGlove: kit.createGlove, heart: slice, pair: () => pair, rescue: rescueApi, twin: twinApi ? twinApi.module : null });
	return {
		on: true,
		layer,
		heart: slice,
		rescue: rescueApi,
		twin: twinApi,
		white: whiteApi,
		time: timeApi,
		platelets: plateApi,
		/** True while H6 or H7 stands on the section (the world keeps its lever and dials away). */
		get sectionBusy() {
			return !!((timeApi && timeApi.active) || (plateApi && plateApi.active));
		},
		/** The world leaves `level` (its covered swap): the slices staged there are put away. */
		away(level) {
			if (level === 'L3W' && whiteApi) whiteApi.away();
			if (level === 'L3') {
				if (timeApi) timeApi.away();
				if (plateApi) plateApi.away();
			}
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
		hint: (what, level) => hint.set(what, level),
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
			hint.update(delta);
		},
		status: () => ({ on: true, enabled: layer.enabled, onboarded, heart: slice.status(), rescue: rescueApi ? rescueApi.status() : null, twin: twinApi ? twinApi.status() : null, white: whiteApi ? whiteApi.status() : null, time: timeApi ? timeApi.status() : null, platelets: plateApi ? plateApi.status() : null, hint: hint.status(), layer: layer.status() }),
	};
}
