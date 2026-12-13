/**
 * @file World fade, calm glass and full-fade veil (owner:
 * xr-interaction-engineer; the fog patch that applies the mix to the world
 * materials belongs to src/render, ART_BIBLE B.2 "The glass").
 *
 * UI_RULES UI-08 (world fade: the world OUTSIDE the cockpit goes to the
 * haze colour and back; cockpit, panels, strip and bar stay), UI-09 (full
 * fade: everything, used only to place the seat frame), UI-10 (swaps only
 * under a complete fade), UI-13 (calm glass: Glass Calm, by a ramp).
 *
 * The world fade and the calm glass are NOT a layer over the view: they are
 * one uniform mix inside the world materials' fog code, the same amount for
 * every fragment whatever its distance:
 *
 *   colour = mix( colour, uWorldFadeColor, uWorldFade );
 *   colour = mix( colour, uCalmGlassColor, uCalmGlass );
 *
 * `WORLD_MIX_UNIFORMS` are shared uniform objects: src/render's fog patch
 * (and any world material) references THESE objects, so one write here
 * reaches every program. `applyWorldMix(material)` patches a stock
 * material for dev scenes and stand-ins until the render patch exists.
 *
 * The veil (full fade only) is the one head-attached object allowed by
 * UI-12: a featureless inside-out sphere on the camera.
 *
 * API:
 *   WORLD_MIX_UNIFORMS, applyWorldMix(material)
 *   startWorldFade({ onSwap, holdS, color }) -> Promise<boolean>  (refused while one
 *                                    runs, or while the guard says no; `color`
 *                                    hex, default HAZE_COLOR)
 *   addWorldFadeGuard(fn) -> remover  one more guard (the approach)
 *   setWorldFadeGuard(fn)            fn() -> true when a world fade may start
 *                                    (src/core/ride.js: no world fade while
 *                                    `Ride_Root` moves, UI-145); null clears
 *   isWorldFadeRunning(), worldFadePhase()
 *   whenWorldFadeIdle() -> Promise<void>  resolves when no world fade runs
 *   createVeil(camera), setVeil(amount), rampVeil(target, seconds) -> Promise
 *   updateFades(deltaSeconds)        once per frame (after updateSessionState)
 *   addWorldMixSink(fn)              fn(worldFade, worldColor, calmGlass, calmColor)
 *                                    is called whenever an amount changed: the
 *                                    render module's fog patch hooks in here
 *                                    (src/render/fog.js setWorldMix / setCalmMix)
 *   FADE_OUT_S, FADE_IN_S, HAZE_COLOR, GLASS_CALM_COLOR
 */
import * as THREE from 'three';

import {
	CALM_GLASS_IN_S,
	CALM_GLASS_OUT_S,
	getSessionState,
} from './session-state.js';

/** ART_BIBLE C.3: Blood Haze (world fade), Glass Calm (calm states). */
export const HAZE_COLOR = 0x831914;
export const GLASS_CALM_COLOR = 0x2c2a2e;
/** UI-08: out 0.25-0.5 s; hold 0.1-1.0 s; in 0.25-0.5 s. */
export const FADE_OUT_S = 0.35;
export const FADE_IN_S = 0.35;
const HOLD_MIN_S = 0.1;
const HOLD_MAX_S = 1.0;

export const WORLD_MIX_UNIFORMS = {
	uWorldFade: { value: 0 },
	uWorldFadeColor: { value: new THREE.Color(HAZE_COLOR) },
	uCalmGlass: { value: 0 },
	uCalmGlassColor: { value: new THREE.Color(GLASS_CALM_COLOR) },
};

/**
 * Patches a stock material so that the world mix applies to it (dev scenes
 * and stand-ins). Same chunk the render module's fog patch must contain.
 */
export function applyWorldMix(material) {
	material.onBeforeCompile = (shader) => {
		Object.assign(shader.uniforms, WORLD_MIX_UNIFORMS);
		shader.fragmentShader = shader.fragmentShader
			.replace(
				'void main() {',
				'uniform float uWorldFade;\nuniform vec3 uWorldFadeColor;\n' +
					'uniform float uCalmGlass;\nuniform vec3 uCalmGlassColor;\nvoid main() {',
			)
			.replace(
				'#include <dithering_fragment>',
				'#include <dithering_fragment>\n' +
					'gl_FragColor.rgb = mix( gl_FragColor.rgb, uWorldFadeColor, uWorldFade );\n' +
					'gl_FragColor.rgb = mix( gl_FragColor.rgb, uCalmGlassColor, uCalmGlass );',
			);
	};
	material.customProgramCacheKey = () => 'world-mix';
	material.needsUpdate = true;
	return material;
}

// ── World fade (UI-08, UI-10, UI-11) ────────────────────────────────────

let phase = 'idle'; // idle | out | hold | in
let phaseT = 0;
let holdS = HOLD_MIN_S;
let swapFn = null;
let swapDone = false;
let resolveFade = null;
const fadeLog = [];

/**
 * One world fade: out, `onSwap()` in the frame the fade is complete
 * (UI-10; it may return a promise, the hold waits for it up to 1.0 s and
 * then shows the world anyway), in. Refused (resolves false) while another
 * fade runs.
 * @returns {Promise<boolean>} true when the fade has come back in
 */
let fadeGuard = null;

/** UI-145: a guard that may refuse a world fade (the ride while it moves). */
export function setWorldFadeGuard(fn) {
	fadeGuard = typeof fn === 'function' ? fn : null;
}

/** More guards beside the ride's slot (T-009, D-047: the approach of
 *  src/core/approach.js: no world fade while the body world glides).
 *  Returns the remover. */
const extraGuards = new Set();
export function addWorldFadeGuard(fn) {
	extraGuards.add(fn);
	return () => extraGuards.delete(fn);
}
function guardsAllow() {
	if (fadeGuard && !fadeGuard()) return false;
	for (const g of extraGuards) if (!g()) return false;
	return true;
}

export function startWorldFade({ onSwap = null, holdS: hold = HOLD_MIN_S, color = null } = {}) {
	if (phase !== 'idle') return Promise.resolve(false);
	if (!guardsAllow()) {
		fadeLog.push({ t: round(performance.now() / 1000), event: 'refused' });
		return Promise.resolve(false);
	}
	// One colour per fade, constant while it runs (UI-08): Blood Haze by
	// default; a room <-> inside crossing passes Glass Calm (ART K.1.3,
	// src/render/environment.js `fadeColor`).
	WORLD_MIX_UNIFORMS.uWorldFadeColor.value.setHex(color === null || color === undefined ? HAZE_COLOR : color);
	phase = 'out';
	phaseT = 0;
	holdS = Math.min(HOLD_MAX_S, Math.max(HOLD_MIN_S, hold));
	swapFn = onSwap;
	swapDone = false;
	fadeLog.push({ t: round(performance.now() / 1000), event: 'fade-out' });
	return new Promise((resolve) => {
		resolveFade = resolve;
	});
}

export function isWorldFadeRunning() {
	return phase !== 'idle';
}

const idleWaiters = [];
/** Resolves at once if no world fade runs, else when the running one ends. */
export function whenWorldFadeIdle() {
	if (phase === 'idle') return Promise.resolve();
	return new Promise((resolve) => idleWaiters.push(resolve));
}

export function worldFadePhase() {
	return phase;
}

export function getFadeLog() {
	return fadeLog.slice();
}

function round(n) {
	return Math.round(n * 1000) / 1000;
}

function stepWorldFade(dt) {
	const u = WORLD_MIX_UNIFORMS.uWorldFade;
	if (phase === 'idle') return;
	phaseT += dt;
	if (phase === 'out') {
		u.value = Math.min(1, phaseT / FADE_OUT_S);
		if (u.value >= 1) {
			phase = 'hold';
			phaseT = 0;
			// The swap runs in the first frame with the fade complete.
			try {
				const r = swapFn ? swapFn() : null;
				if (r && typeof r.then === 'function') {
					r.then(
						() => (swapDone = true),
						() => (swapDone = true),
					);
				} else swapDone = true;
			} catch (err) {
				console.error('[PAGE_ERROR] world fade swap failed:', err);
				swapDone = true;
			}
			fadeLog.push({ t: round(performance.now() / 1000), event: 'swap' });
		}
	} else if (phase === 'hold') {
		u.value = 1;
		if ((phaseT >= holdS && swapDone) || phaseT >= HOLD_MAX_S) {
			phase = 'in';
			phaseT = 0;
			fadeLog.push({ t: round(performance.now() / 1000), event: 'fade-in' });
		}
	} else if (phase === 'in') {
		u.value = Math.max(0, 1 - phaseT / FADE_IN_S);
		if (u.value <= 0) {
			phase = 'idle';
			fadeLog.push({ t: round(performance.now() / 1000), event: 'done' });
			if (fadeLog.length > 100) fadeLog.splice(0, fadeLog.length - 100);
			const done = resolveFade;
			resolveFade = null;
			if (done) done(true);
			while (idleWaiters.length && phase === 'idle') idleWaiters.shift()();
		}
	}
}

// ── Calm glass (UI-13) ──────────────────────────────────────────────────

function stepCalmGlass(dt) {
	const u = WORLD_MIX_UNIFORMS.uCalmGlass;
	const target = getSessionState().glass;
	if (u.value < target) u.value = Math.min(target, u.value + dt / CALM_GLASS_IN_S);
	else if (u.value > target) u.value = Math.max(target, u.value - dt / CALM_GLASS_OUT_S);
}

// ── Veil (UI-09, full fade) ─────────────────────────────────────────────

let veil = null;
let veilTarget = 0;
let veilRate = 0;
let veilResolve = null;

/** The featureless veil on the camera (UI-12: the only head-attached object). */
export function createVeil(camera) {
	if (veil) return veil;
	const material = new THREE.MeshBasicMaterial({
		color: HAZE_COLOR,
		side: THREE.BackSide,
		transparent: true,
		opacity: 0,
		depthTest: false,
		depthWrite: false,
		toneMapped: false,
	});
	veil = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 8), material);
	veil.name = 'Veil_FullFade';
	veil.renderOrder = 100000;
	veil.frustumCulled = false;
	veil.visible = false;
	camera.add(veil);
	return veil;
}

/** Sets the veil at once (0 or 1 in one frame: `reset`, tracking loss). */
export function setVeil(amount) {
	if (!veil) return;
	veil.material.opacity = amount;
	veil.visible = amount > 0;
	veilTarget = amount;
	veilRate = 0;
}

export function veilAmount() {
	return veil ? veil.material.opacity : 0;
}

/** Ramps the veil to `target` over `seconds`; resolves when it is there. */
export function rampVeil(target, seconds) {
	if (!veil) return Promise.resolve();
	if (veilResolve) veilResolve();
	veilTarget = target;
	veilRate = seconds > 0 ? 1 / seconds : Infinity;
	return new Promise((resolve) => {
		veilResolve = resolve;
	});
}

function stepVeil(dt) {
	if (!veil || veilRate === 0) return;
	const m = veil.material;
	const step = veilRate * dt;
	if (m.opacity < veilTarget) m.opacity = Math.min(veilTarget, m.opacity + step);
	else m.opacity = Math.max(veilTarget, m.opacity - step);
	veil.visible = m.opacity > 0;
	if (m.opacity === veilTarget) {
		veilRate = 0;
		const done = veilResolve;
		veilResolve = null;
		if (done) done();
	}
}

const sinks = [];
let sentFade = -1;
let sentCalm = -1;

/**
 * Hook for the render module: called with (worldFade 0-1, its colour,
 * calmGlass 0-1, its colour) in every frame in which an amount changed,
 * and once at registration.
 */
export function addWorldMixSink(fn) {
	sinks.push(fn);
	const u = WORLD_MIX_UNIFORMS;
	fn(u.uWorldFade.value, u.uWorldFadeColor.value, u.uCalmGlass.value, u.uCalmGlassColor.value);
}

/**
 * Once per frame. Long frames are clamped (UI-113): a 2 s stall never cuts
 * a ramp.
 */
export function updateFades(delta) {
	const dt = Math.min(Math.max(delta, 0), 1 / 30);
	stepWorldFade(dt);
	stepCalmGlass(dt);
	stepVeil(dt);
	const u = WORLD_MIX_UNIFORMS;
	if (u.uWorldFade.value !== sentFade || u.uCalmGlass.value !== sentCalm) {
		sentFade = u.uWorldFade.value;
		sentCalm = u.uCalmGlass.value;
		for (let i = 0; i < sinks.length; i++)
			sinks[i](sentFade, u.uWorldFadeColor.value, sentCalm, u.uCalmGlassColor.value);
	}
}
