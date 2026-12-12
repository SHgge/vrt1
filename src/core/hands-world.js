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

import { AGE_LABEL_TOLERANCE, magValue, scaleValue, thinValue, twoFigures } from '../scenes/strip-values.js';
import { STRINGS, fill } from '../lesson/strings.js';
import { WORLD_MIX_UNIFORMS, startWorldFade, whenWorldFadeIdle } from './fade.js';
import { createOnboardingPair, startHands } from './hands.js';
import { ROOM_MIST } from '../render/environment.js';
import { createHandsHeart } from './hands-heart.js';
import { createHandsHint } from './hands-hint.js';
import { createHandsRescue } from '../scenes/hands-rescue.js';
import { createTwinLab } from '../scenes/twin-lab.js';
import { getSessionState } from './session-state.js';
import { handsSound } from '../audio/hands-sound.js';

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
function createWorldTwin({ layer, root, emit, spec }) {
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
 * @param {{ renderer: object, scene: object, camera: object,
 *   interactions: object, parent: THREE.Object3D, heart: object,
 *   beatIndex: () => number, emit: (what: string, extra: object | undefined, action: boolean) => void,
 *   log?: (line: string) => void, canEnterHeart?: () => boolean,
 *   heartStays?: () => boolean, onHeartActive?: (on: boolean) => void,
 *   onHeartOverlay?: (on: boolean) => void,
 *   timeScale?: number, rescue?: object | null, twin?: object | null }} o
 *   parent: a still seat-frame object of the world; heart: the body's heart;
 *   timeScale: the pinch's one shortening factor (default 1: real time);
 *   rescue / twin: the world's parts of slices B and C (see
 *   createWorldRescue, createWorldTwin); left out, the slice is not built
 */
export function createWorldHands({ renderer, scene, camera, interactions, parent, heart, beatIndex, emit, log = () => {}, canEnterHeart = () => true, heartStays = () => true, onHeartActive = () => {}, onHeartOverlay = () => {}, timeScale = undefined, rescue = null, twin = null }) {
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
	const slice = createHandsHeart({ hands: layer, heart, beatIndex, parent: root, emit: say, canEnter: canEnterHeart, onActive: onHeartActive, onOverlay: onHeartOverlay, timeScale });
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
	const rescueApi = rescue ? createWorldRescue({ layer, root, emit, spec: rescue }) : null;
	const twinApi = twin ? createWorldTwin({ layer, root, emit, spec: twin }) : null;
	const hint = createHandsHint({ layer, scene, renderer, camera, parent: root, createGlove: kit.createGlove, heart: slice, pair: () => pair, rescue: rescueApi, twin: twinApi ? twinApi.module : null });
	return {
		on: true,
		layer,
		heart: slice,
		rescue: rescueApi,
		twin: twinApi,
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
			if (twinApi) twinApi.update(delta, !enabled || getSessionState().calm);
			hint.update(delta);
		},
		status: () => ({ on: true, enabled: layer.enabled, onboarded, heart: slice.status(), rescue: rescueApi ? rescueApi.status() : null, twin: twinApi ? twinApi.status() : null, hint: hint.status(), layer: layer.status() }),
	};
}
