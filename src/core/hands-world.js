/**
 * @file Route V's side of the hands layer (owner: xr-interaction-engineer;
 * T-011, D-056; UI_RULES J.23, J.24): everything `world.hands` is, in ONE
 * module of the lazy chunk `hands`, so that src/scenes/u02-world.js carries
 * only a few lines for it and a link without `hands=1` fetches none of it.
 *
 *   const hands = createWorldHands({ renderer, scene, camera, interactions,
 *     parent, heart, beatIndex, emit, log, canEnterHeart, heartStays,
 *     onHeartActive });
 *   hands.on          true
 *   hands.layer       the layer of src/core/hands.js (gloves from the art's
 *                     kit, src/bio/hands-kit.js `createGlove`)
 *   hands.heart       slice A, src/core/hands-heart.js (it leaves by
 *                     itself if the world leaves the body levels while it
 *                     is on: `heartStays` false)
 *   hands.onboard()   the first-minute pair (a glowing ball to take, a ring
 *                     to put it in): resolves { reach, hand } when the ball
 *                     is in the ring; `hands.onboarded`; `clearOnboard()`.
 *                     The pair is BUILT here, hidden, so the boot warm-up
 *                     compiles it; `onboard()` only shows it
 *   hands.hint(what, level) -> boolean   a wordless hint for the act the
 *                     lesson waits for: what = 'onboard' | 'take' | 'pinch'
 *                     | 'open'; level 1 = a slow ring at the thing and
 *                     three soft ticks in the hand, 2 = also a ghost hand
 *                     showing the gesture, 0 = off (src/core/hands-hint.js)
 *   hands.update(delta, enabled)   once per frame after the core's input:
 *                     `enabled` false while the world glides or rides
 *   hands.status()
 * Events go out through `emit(what, extra, action)`: `action` true for the
 * student's own acts (taken, shut, opened by hand, put back, ball in ring).
 * Sound (src/audio/hands-sound.js, in this chunk only): every grabbable's
 * take, put (dock or zone) and near; slice A adds its beat and squeeze.
 */
import * as THREE from 'three';

import { createOnboardingPair, startHands } from './hands.js';
import { createGlove } from '../bio/hands-kit.js';
import { createHandsHeart } from './hands-heart.js';
import { createHandsHint } from './hands-hint.js';
import { handsSound } from '../audio/hands-sound.js';

/** The student's own acts (the lesson engine's `action` mark). */
const ACTS = new Set(['heart-taken', 'artery-shut', 'heart-back', 'onboard-done']);

/**
 * @param {{ renderer: object, scene: object, camera: object,
 *   interactions: object, parent: THREE.Object3D, heart: object,
 *   beatIndex: () => number, emit: (what: string, extra: object | undefined, action: boolean) => void,
 *   log?: (line: string) => void, canEnterHeart?: () => boolean,
 *   heartStays?: () => boolean, onHeartActive?: (on: boolean) => void,
 *   timeScale?: number }} o
 *   parent: a still seat-frame object of the world; heart: the body's heart;
 *   timeScale: the pinch's one shortening factor (default 1: real time)
 */
export function createWorldHands({ renderer, scene, camera, interactions, parent, heart, beatIndex, emit, log = () => {}, canEnterHeart = () => true, heartStays = () => true, onHeartActive = () => {}, timeScale = undefined }) {
	const root = new THREE.Group();
	root.name = 'Hands_Root';
	parent.add(root);
	const layer = startHands({
		renderer,
		scene,
		camera,
		interactions,
		createGlove,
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
	const slice = createHandsHeart({ hands: layer, heart, beatIndex, parent: root, emit: say, canEnter: canEnterHeart, onActive: onHeartActive, timeScale });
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
	const hint = createHandsHint({ layer, scene, renderer, camera, parent: root, createGlove, heart: slice, pair: () => pair });
	return {
		on: true,
		layer,
		heart: slice,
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
			hint.update(delta);
		},
		status: () => ({ on: true, enabled: layer.enabled, onboarded, heart: slice.status(), hint: hint.status(), layer: layer.status() }),
	};
}
