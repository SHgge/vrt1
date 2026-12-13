/**
 * @file Slice A, "the heart in your hands" (owner: xr-interaction-engineer;
 * T-011, D-056 (4) A, D-057, D-058 (1); UI_RULES J.24; bio review
 * 2026-12-12 part A.1). Loaded only with `hands=1`, in the hands layer's
 * lazy chunk (src/scenes/u02-world.js imports it dynamically).
 *
 * What it is: a LIFE-SIZE COPY of the body's heart (the art's
 * `createHandHeart`) on a still STAND in front of the student, the hands
 * layer's verbs on it, and the sim's pinch logic (src/sim/heart-squeeze.js,
 * bio's constants) between the student's finger and the picture.
 *
 * NOTHING OF THE PINCH REACHES THE BODY'S OWN HEART (bio build review
 * 2026-12-12 defect 4; D-058 (1); ART_BIBLE V.9.7: no overlay on the
 * in-body heart at L0). The copy draws with its OWN material instance of the
 * heart's program (`linked: false`: the same source and defines, so no new
 * program); everything but the hand's own values (`uHand`, the artery's
 * mark) is copied from the body's heart every frame, so the copy is that
 * heart as it stands now, on the one beat clock (the phase uniform is
 * shared). The supply overlay is read through its LEGEND (defect 5; ART
 * K.3.6): `onOverlay(on)` from the shut until the overlay has cleared (the
 * world shows the room's own legend plate, ROOM.call.1-2).
 *
 * ONE HAND IS ENOUGH. The mapping (UI_RULES J.24):
 *   TAKE      aim at the copy on its stand (it lights up) and press EITHER
 *             finger button: it comes to the hand and sits on the palm. It
 *             is STICKY: the hand may open, it stays.
 *   FEEL      one lub-dub per beat of the body's own beat clock in the hand
 *             that holds it (`hands.heartbeat(hand, out.beat)`: weaker while
 *             the LAD's muscle is down, never stopped, never another rate),
 *             and HEARD at the copy (src/audio/hands-sound.js SND-HAND-BEAT:
 *             the same sound in every state, F-162; only the tick weakens).
 *   TURN      the wrist: the copy follows the hand rigidly.
 *   SQUEEZE   the TRIGGER of the holding hand is the fingers on the marked
 *             artery (the LAD), analog: the artery narrows with it; nothing
 *             else changes until it is nearly shut. At 0.9 it is SHUT and
 *             LATCHES: the finger may let go (UI-67: nobody holds a trigger
 *             for 20 s). The NEXT trigger press (after the finger has let
 *             go) opens it. After 60 s it opens by itself (bio).
 *   PUT BACK  a GRIP press (after the grip has been open once): the copy
 *             eases back to its stand; a shut artery opens with it.
 *   CALM      the hands layer lets the copy go where it is; under the
 *             complete glass it is put back on its stand (a covered swap);
 *             the pinch is frozen and opens when the view is live again.
 * The trigger only squeezes after it has been fully open once since the
 * take, so the press that TOOK the heart never pinches it.
 *
 * Nothing here draws text or changes a tissue colour. The lesson gets
 * events and flags; the strip's clock key is `labelKey` ('realSpeed' at the
 * default time scale 1, 'shortened' with a factor: bio A.1).
 *
 *   const heart = createHandsHeart({ hands, heart: body.heart,
 *     beatIndex: () => driver.state.beatIndex, parent, emit, canEnter?,
 *     onActive?, onOverlay?, timeScale? });
 *   heart.enter() -> boolean   the copy on its stand, coronary arteries lit,
 *                              the LAD marked, the pinch reset; `onActive(
 *                              true)` (the world hides the ECG trace and
 *                              reads the strip clock from `labelKey`)
 *   heart.leave()              everything off and as before
 *   heart.skip()               "Skip step": artery open, copy on its stand,
 *                              `done` set
 *   heart.update(delta)        once per frame, AFTER the hands layer
 *   heart.blockedView          H7's callback (T-012): the `heart` interface
 *                              of src/scenes/hands-platelets.js (object,
 *                              radius, showBlocked(h), update(h), hide(), on)
 *   heart.status() -> object
 *   flags (read only): active, taken, shut, fell, floored, released, done
 *     (shut and released once, or skipped), held ('left' | 'right' | null),
 *     shutNow, labelKey; `table` (the sim's HEART_SQUEEZE) and `timeScale`
 *   events, `emit(what, extra)`: 'heart-taken' { hand, how }, 'artery-shut',
 *     'motion-fell', 'motion-floor', 'artery-open' { auto },
 *     'motion-returning', 'motion-back',
 *     'heart-back' { why: 'put' | 'calm' | 'skip' }
 *
 * THE FALL COUNTS AS SEEN AT ITS MIDPOINT. 'motion-fell' (and the flag
 * `fell`) come when the fed area's contraction first drops to the midpoint
 * of its fall (`HEART_SLICE.fellAt` = 0.55: the sim's curve at 20 s without
 * blood, so about 20 s after the shut at time scale 1, the "about 20
 * seconds" of HAND.cap.6; F-224: 19 +/- 8 s). The floor, 30 s after the
 * shut, is its own event 'motion-floor' (flag `floored`). Both only ever
 * happen while the artery is shut: the muscle's debt grows at no other time.
 */
import * as THREE from 'three';

import { HANDS, standDock } from './hands.js';
import { HEART_SQUEEZE, SQUEEZE_EVENT, createHeartSqueeze, squeezeMotion } from '../sim/heart-squeeze.js';
import { MARK_COLORS, markMaterial, markMesh } from './room-marks.js';
import { WORLD_MIX_UNIFORMS } from './fade.js';
import { createHandHeart } from '../bio/hands-kit.js';
import { getSessionState } from './session-state.js';
import { handsSound } from '../audio/hands-sound.js';

export const HEART_SLICE = Object.freeze({
	id: 'Hand_Heart',
	/** Grab sphere round the copy's centre (the heart is about 12 x 8 x 6 cm). */
	radiusM: 0.07,
	/** The stand: where the copy rests and where it is looked at (UI_RULES
	 *  J.23 ruling 5: 0.5-0.6 m from E). Below the in-body heart and between
	 *  the reading card and the strip from E and from E - 0.10 (J.24). */
	stand: Object.freeze({ distM: 0.55, elevDeg: -20, yawDeg: 0 }),
	/** The ring under the copy on its stand. */
	ringM: Object.freeze({ inner: 0.04, outer: 0.047, below: 0.085 }),
	/** Let go, the copy starts back to its stand after this. */
	dockDelayS: 0.25,
	/** The trigger squeezes only after it has been this open since the take;
	 *  the same value ends the "opening" after a latch (the sim's re-arm). */
	armBelow: HEART_SQUEEZE.rearmBelow,
	/** 'motion-fell': the contraction factor at the midpoint of the sim's
	 *  fall (its curve at the middle of fallFrom .. fallTo = 20 s without
	 *  blood: 0.55). It fires again only after the motion has come back to
	 *  more than `fellBand` above it (a new fall, never a flutter). */
	fellAt: squeezeMotion((HEART_SQUEEZE.fallFrom + HEART_SQUEEZE.fallTo) / 2),
	fellBand: 0.02,
});

const E = SQUEEZE_EVENT;

/**
 * @param {{ hands: object, heart: object, beatIndex: () => number,
 *   parent: THREE.Object3D, emit?: (what: string, extra?: object) => void,
 *   canEnter?: () => boolean, onActive?: (on: boolean) => void,
 *   onOverlay?: (on: boolean) => void, timeScale?: number }} o
 *   hands: the layer of src/core/hands.js; heart: the body's heart
 *   (`createBody().heart`); parent: a still seat-frame object
 */
export function createHandsHeart({ hands, heart, beatIndex, parent, emit = () => {}, canEnter = () => true, onActive = () => {}, onOverlay = () => {}, timeScale = undefined }) {
	const S = HEART_SLICE;
	const copy = createHandHeart(heart, { linked: false });
	// The copy's own uniforms that follow the body's heart: every one but the
	// hand's (`uHand`, the mark), the renderer's fog values and the objects
	// both materials share (the beat's phase, the flow, the room's light).
	const mirror = [];
	for (const key of Object.keys(heart.material.uniforms)) {
		const from = heart.material.uniforms[key];
		const to = copy.material.uniforms[key];
		if (!to || to === from || key === 'uHand' || key === 'uLocatorOn' || key.indexOf('fog') === 0) continue;
		mirror.push(to, from);
	}
	const isMath = (v) => !!v && (v.isVector2 || v.isVector3 || v.isVector4 || v.isColor || v.isMatrix3 || v.isMatrix4);
	function syncBase() {
		for (let i = 0; i < mirror.length; i += 2) {
			const to = mirror[i];
			const v = mirror[i + 1].value;
			if (to.value === v) continue;
			if (isMath(v) && isMath(to.value)) to.value.copy(v);
			else if (Array.isArray(v) && Array.isArray(to.value)) {
				for (let j = 0; j < v.length; j++) {
					if (isMath(v[j]) && isMath(to.value[j])) to.value[j].copy(v[j]);
					else to.value[j] = v[j];
				}
			} else to.value = v;
		}
	}
	const pinch = createHeartSqueeze({ main: true, timeScale });
	const out = pinch.out;
	const dock = standDock(S.stand.distM, S.stand.elevDeg, S.stand.yawDeg, false);
	dock.quaternion = new THREE.Quaternion();

	const root = new THREE.Group();
	root.name = 'Hand_Heart_Root';
	root.visible = false;
	parent.add(root);
	copy.group.position.copy(dock.position);
	root.add(copy.group);
	const ringGeo = new THREE.RingGeometry(S.ringM.inner, S.ringM.outer, 40, 1);
	ringGeo.rotateX(-Math.PI / 2);
	const ring = markMesh(ringGeo, markMaterial(MARK_COLORS.dim), 'Hand_Heart_Stand');
	ring.position.copy(dock.position);
	ring.position.y -= S.ringM.below;
	root.add(ring);

	const locatorOn = copy.material.uniforms.uLocatorOn;
	let active = false;
	/** The supply overlay stands (from the shut until it has cleared). */
	let overlayOn = false;
	let registered = false;
	/** Cumulative flags of one visit (reset by enter). */
	let taken = false;
	let everShut = false;
	let fell = false;
	let released = false;
	let skipped = false;
	/** The motion is at or under the midpoint of its fall (this dip). */
	let low = false;
	/** 'follow' the finger | 'latched' shut | 'opening' until the finger has let go. */
	let latch = 'follow';
	let fingerArmed = false;
	let fingerLetGo = false;
	let input = 0;
	let lastBeat = -1;
	let pendingHome = false;
	const counts = { takes: 0, beats: 0, shuts: 0, falls: 0, opens: 0, autoOpens: 0, homes: 0 };
	const log = [];
	function say(what, extra) {
		log.push(extra ? `${what}:${JSON.stringify(extra)}` : what);
		if (log.length > 40) log.shift();
		try {
			emit(what, extra);
		} catch (err) {
			console.error('[PAGE_ERROR] hands heart event handler failed:', err);
		}
	}

	function show(k) {
		copy.setNarrowing(out.narrowing * k);
		copy.setSupply(out.overlayLevel * k);
		copy.setMotion(1 - (1 - out.motion) * k);
	}

	function register() {
		if (registered) return;
		registered = true;
		hands.addGrabbable({
			id: S.id,
			object: copy.group,
			radius: S.radiusM,
			pull: true,
			sticky: 'grip',
			seat: copy.grip,
			dock,
			dockDelayS: S.dockDelayS,
			enabled: () => active,
			onGrab: (hand, how) => {
				taken = true;
				counts.takes++;
				latch = 'follow';
				fingerLetGo = false;
				// The press that took it never pinches: the trigger must open first.
				fingerArmed = hands.squeeze(hand).trigger < S.armBelow;
				// The copy's own beat is heard at the copy from now on.
				handsSound.beat(copy.group, out.beat);
				say('heart-taken', { hand, how });
			},
			onRelease: (_hand, why) => {
				handsSound.drop();
				if (why === 'calm' || why === 'hidden') pendingHome = true;
			},
			onDock: () => say('heart-back', { why: 'put' }),
		});
	}
	function unregister() {
		if (!registered) return;
		registered = false;
		hands.removeGrabbable(S.id);
	}

	/** Covered: nobody can see a swap (the calm glass or a world fade is
	 *  complete, or the session is not visible). */
	function covered() {
		return WORLD_MIX_UNIFORMS.uCalmGlass.value >= 1 || WORLD_MIX_UNIFORMS.uWorldFade.value >= 1 || getSessionState().visibility !== 'visible';
	}

	function home(why) {
		pendingHome = false;
		if (hands.holderOf(S.id)) hands.release(S.id, 'forced');
		if (hands.home(S.id)) {
			counts.homes++;
			say('heart-back', { why });
		}
	}

	function update(delta) {
		if (!active) return;
		const state = getSessionState();
		const calm = state.calm || state.visibility !== 'visible' || !hands.enabled;
		const holder = hands.holderOf(S.id);
		input = 0;
		if (holder && !calm) {
			const t = hands.squeeze(holder).trigger;
			if (!fingerArmed) fingerArmed = t < S.armBelow;
			if (latch === 'latched') {
				input = 1;
				if (t < HANDS.openAt) fingerLetGo = true;
				else if (fingerLetGo && t >= HANDS.closeAt) latch = 'opening';
				if (latch === 'opening') input = 0;
			} else if (latch === 'opening') {
				if (t < S.armBelow) latch = 'follow';
			} else if (fingerArmed) input = t;
		} else if (!holder) {
			// Not in a hand: the fingers are off the artery.
			latch = 'follow';
			fingerArmed = false;
			fingerLetGo = false;
		}
		const ev = pinch.update(delta, input, calm).events;
		if (ev & E.shut) {
			latch = 'latched';
			fingerLetGo = false;
			everShut = true;
			counts.shuts++;
			say('artery-shut');
		}
		// The fall counts as SEEN at its midpoint (about 20 s shut), once per
		// fall; the floor, 10 s later, is its own event.
		if (low) {
			if (out.motion > S.fellAt + S.fellBand) low = false;
		} else if (out.motion <= S.fellAt) {
			low = true;
			fell = true;
			counts.falls++;
			say('motion-fell');
		}
		if (ev & E.down) say('motion-floor');
		if (ev & E.autoOpen) {
			latch = 'opening';
			released = true;
			counts.autoOpens++;
			say('artery-open', { auto: true });
		} else if (ev & E.open) {
			released = true;
			counts.opens++;
			say('artery-open', { auto: false });
		}
		if (ev & E.returning) say('motion-returning');
		if (ev & E.back) say('motion-back');
		syncBase();
		show(1);
		// The overlay is read through its legend (bio build review 5).
		if (out.overlay > 0 !== overlayOn) {
			overlayOn = !overlayOn;
			onOverlay(overlayOn);
		}
		// The squeeze's own quiet tone follows the finger (never the blood's).
		handsSound.squeeze(out.narrowing, out.flow, copy.group);
		// One lub-dub per beat of the body's own clock, in the holding hand:
		// felt (weaker while the area is down) and heard at the copy (the
		// same in every state: F-162).
		const b = beatIndex();
		if (b !== lastBeat) {
			lastBeat = b;
			if (holder && !calm) {
				if (hands.heartbeat(holder, out.beat)) counts.beats++;
				handsSound.beat(copy.group, out.beat);
			}
		}
		if (pendingHome && covered()) home('calm');
	}

	/**
	 * H7's callback (T-012; bio 3.3): the copy on its stand shows the block
	 * of the "what if" (the platelets module's `heart` interface). The
	 * artery is shut at the model's block, the supply overlay follows the
	 * sim's `out.heart` (overlayLevel, motion) and is read through the
	 * room's legend (`onOverlay(true)`); no colour change, no grabbable of
	 * slice A (the module's own invisible press proxy sits at `object`: a
	 * press there changes nothing). The body's own heart shows nothing.
	 */
	let blockedOn = false;
	function showHeld(h) {
		copy.setNarrowing(1);
		copy.setSupply(h ? h.overlayLevel : 0);
		copy.setMotion(h ? h.motion : 1);
	}
	const blockedView = {
		object: copy.group,
		radius: S.radiusM,
		showBlocked(h) {
			if (active) api.leave();
			blockedOn = true;
			copy.group.position.copy(dock.position);
			copy.group.quaternion.copy(dock.quaternion);
			root.visible = true;
			syncBase();
			copy.setCoronaryGlow(1);
			copy.setMarked(true);
			showHeld(h);
			if (!overlayOn) {
				overlayOn = true;
				onOverlay(true);
			}
		},
		update(h) {
			if (!blockedOn) return;
			syncBase();
			showHeld(h);
		},
		hide() {
			if (!blockedOn) return;
			blockedOn = false;
			show(0);
			copy.setCoronaryGlow(0);
			locatorOn.value = 0;
			root.visible = false;
			if (overlayOn) {
				overlayOn = false;
				onOverlay(false);
			}
		},
		get on() {
			return blockedOn;
		},
	};

	const api = {
		id: S.id,
		copy,
		root,
		ring,
		dock,
		pinch,
		blockedView,
		/** Bio's table of the pinch (seconds at time scale 1) and the factor in
		 *  force: for the lesson's waits, so that it needs no import of the sim. */
		table: HEART_SQUEEZE,
		timeScale: out.timeScale,
		enter() {
			if (active) return true;
			if (!canEnter()) return false;
			blockedView.hide();
			pinch.reset();
			taken = everShut = fell = released = skipped = false;
			low = false;
			latch = 'follow';
			fingerArmed = fingerLetGo = pendingHome = false;
			lastBeat = beatIndex();
			active = true;
			register();
			hands.home(S.id);
			root.visible = true;
			syncBase();
			copy.setCoronaryGlow(1);
			copy.setMarked(true);
			show(1);
			onActive(true);
			return true;
		},
		leave() {
			if (!active) return;
			if (hands.holderOf(S.id)) hands.release(S.id, 'forced');
			unregister();
			active = false;
			handsSound.stop();
			pinch.reset();
			low = false;
			show(0);
			copy.setCoronaryGlow(0);
			locatorOn.value = 0;
			if (overlayOn) {
				overlayOn = false;
				onOverlay(false);
			}
			copy.group.position.copy(dock.position);
			copy.group.quaternion.copy(dock.quaternion);
			root.visible = false;
			pendingHome = false;
			onActive(false);
		},
		skip() {
			if (!active) return false;
			pinch.skip();
			low = false;
			latch = 'follow';
			fingerArmed = fingerLetGo = false;
			skipped = true;
			released = true;
			show(1);
			// The copy goes to its stand at once: call it under a page change or a fade.
			home('skip');
			return true;
		},
		update,
		get active() {
			return active;
		},
		get taken() {
			return taken;
		},
		get shut() {
			return everShut;
		},
		get shutNow() {
			return out.shut;
		},
		/** The contraction has dropped to the midpoint of its fall at least
		 *  once in this visit ('motion-fell'). */
		get fell() {
			return fell;
		},
		/** It has reached its floor at least once ('motion-floor'). */
		get floored() {
			return out.fell;
		},
		get released() {
			return released;
		},
		get done() {
			return skipped || (everShut && released);
		},
		get held() {
			return active ? hands.holderOf(S.id) : null;
		},
		get labelKey() {
			return out.labelKey;
		},
		status() {
			const g = hands.getGrabbable(S.id);
			return {
				active,
				taken,
				shut: everShut,
				shutNow: out.shut,
				fell,
				floored: out.fell,
				fellAt: S.fellAt,
				released,
				done: skipped || (everShut && released),
				skipped,
				held: active ? hands.holderOf(S.id) : null,
				state: g ? g.state : null,
				atDock: g ? g.atDock : null,
				latch,
				fingerArmed,
				input: Math.round(input * 100) / 100,
				labelKey: out.labelKey,
				timeScale: out.timeScale,
				pinch: {
					narrowing: Math.round(out.narrowing * 1000) / 1000,
					overlay: out.overlay,
					overlayLevel: Math.round(out.overlayLevel * 1000) / 1000,
					motion: Math.round(out.motion * 1000) / 1000,
					beat: Math.round(out.beat * 1000) / 1000,
					shutSeconds: Math.round(out.shutSeconds * 10) / 10,
					sinceOpen: Math.round(out.sinceOpen * 10) / 10,
					pinches: out.pinches,
					autoOpens: out.autoOpens,
					recovered: out.recovered,
				},
				uHand: copy.material.uniforms.uHand.value.toArray().map((v) => Math.round(v * 1000) / 1000),
				/** The body's own heart: nothing of the pinch (all 0, always). */
				bodyHand: heart.material.uniforms.uHand.value.toArray(),
				linked: copy.material === heart.material,
				overlayOn,
				blocked: blockedOn,
				counts: { ...counts },
				log: log.slice(-16),
			};
		},
		dispose() {
			api.leave();
			parent.remove(root);
			ringGeo.dispose();
			ring.material.dispose();
			if (hands.features.heart === api) delete hands.features.heart;
		},
	};
	hands.features.heart = api;
	return api;
}
