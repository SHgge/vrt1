/**
 * @file Renderer set-up (owner: quest-render-engineer).
 *
 * docs/agent/PERF_BUDGET.md part C (the decisions; MEASURED values from
 * the headset read-outs M1, M2, M4, DC-020):
 *   1-2  MSAA: context `antialias: true` -> 4 samples on the projection
 *        layer, resolved in-tile (M1 `msaa.path`); no 2x exists in r165.
 *   3    framebuffer scale 1.0 (native, 1680 x 1760 per eye); 1.1 only by
 *        part C note 3. Set before the session (option `framebufferScale`).
 *   4    fixed foveation by scene kind, changed only at covered moments:
 *        src/render/foveation.js (0 at boot: Scene 0 is a still scene).
 *   5    `CustomToneMapping` from boot, its body patched to identity x
 *        `toneMappingExposure` (one exposure uniform for ART; L-12 decides
 *        the curve). Never changed at run time (it is in the program key).
 *        UI materials set `toneMapped: false`.
 *   6    sRGB output.
 *   15   one fog patch with the world-fade / calm-glass mix: fog.js.
 *   7    highp (three's default; no override).
 *   9-11 no stencil, no logarithmic depth, no shadow map - ever.
 *   18   no post-processing, no render target inside a frame.
 *   19   `sortObjects` true; owners set `renderOrder` per part C note 4.
 *   22   90 Hz requested once after the session starts (src/render/rate.js).
 *   23   'local-floor'.
 *   24   desktop pixel-ratio cap 1.5 (no effect in a session).
 *
 * Per-frame services (`updateRenderFrame`, called in the animation loop
 * before renderer.render): a pending warm pass and the in-session warm-up
 * (src/render/warmup.js), the frame-time governor
 * (src/render/governor.js) and the ride's motion-window record
 * (src/render/motion-window.js).
 */
import * as THREE from 'three';

import { RATE_GOAL, periodOf, requestFrameRate } from './rate.js';
import {
	beginSessionWarmup,
	endSessionWarmup,
	isSessionWarm,
	recordInputSources,
	runPendingWarmJob,
	setWarmTarget,
	updateSessionWarmup,
} from './warmup.js';
import { governorSession, startGovernor, updateGovernor } from './governor.js';

import { bindEnvironmentRenderer } from './environment.js';
import { initFoveation } from './foveation.js';
import { installFogChunks } from './fog.js';
import { updateMotionWindow } from './motion-window.js';

/** Desktop pixel-ratio cap. Has no effect on the XR framebuffer. */
const MAX_PIXEL_RATIO = 1.5;
/** Part C row 3: native eye buffer. */
const FRAMEBUFFER_SCALE = 1.0;

let toneMappingPatched = false;

/**
 * Part C row 5: the project's tone-mapping body. Identity times exposure
 * until ART experiment L-12 chooses a curve; then only this string changes.
 * Must run before the first program is compiled (it is, in createRenderer).
 */
function patchToneMapping() {
	if (toneMappingPatched) return;
	const chunk = THREE.ShaderChunk.tonemapping_pars_fragment;
	const stock = 'vec3 CustomToneMapping( vec3 color ) { return color; }';
	if (chunk.indexOf(stock) === -1) {
		console.error(
			'[render] CustomToneMapping chunk not found (three.js changed?)',
		);
		return;
	}
	THREE.ShaderChunk.tonemapping_pars_fragment = chunk.replace(
		stock,
		'vec3 CustomToneMapping( vec3 color ) { return toneMappingExposure * color; }',
	);
	toneMappingPatched = true;
}

/**
 * @param {HTMLElement} container element that receives the canvas
 * @param {{ framebufferScale?: number }} [options]
 * @returns {THREE.WebGLRenderer}
 */
export function createRenderer(container, options = {}) {
	patchToneMapping();
	// Part C row 15: the one fog patch (radial haze + world-fade and
	// calm-glass mix), before any material compiles.
	installFogChunks();
	const renderer = new THREE.WebGLRenderer({
		antialias: true,
		powerPreference: 'high-performance',
		stencil: false,
		logarithmicDepthBuffer: false,
	});
	renderer.setPixelRatio(Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO));
	renderer.setSize(window.innerWidth, window.innerHeight);
	renderer.outputColorSpace = THREE.SRGBColorSpace;
	renderer.toneMapping = THREE.CustomToneMapping;
	renderer.toneMappingExposure = 1.0;
	renderer.shadowMap.enabled = false;
	renderer.sortObjects = true;
	renderer.xr.enabled = true;
	// 'local-floor': y = 0 is the real floor, so a seated student gets their
	// real eye height and the cockpit seat can be placed in metres.
	renderer.xr.setReferenceSpaceType('local-floor');
	renderer.xr.setFramebufferScaleFactor(
		Number.isFinite(options.framebufferScale)
			? options.framebufferScale
			: FRAMEBUFFER_SCALE,
	);
	initFoveation(renderer, 'still');
	// World environments (fog values, foveation kind) are held until a
	// covered frame while a session runs (src/render/environment.js).
	bindEnvironmentRenderer(renderer);
	container.appendChild(renderer.domElement);
	return renderer;
}

/**
 * Session services that need the scene: frame-rate request, input-source
 * log, in-session warm-up, governor. Call once, after createRenderer.
 *
 * @param {{ renderer: THREE.WebGLRenderer, scene: THREE.Scene,
 *   frameRate?: number|null, governor?: boolean }} options
 *   frameRate: the rate asked for at session start (default 90; null = ask
 *   nothing, e.g. when a dev run asks its own). governor: false for
 *   measurement runs (PERF_BUDGET B.4).
 */
export function startRenderServices({
	renderer,
	scene,
	frameRate = RATE_GOAL,
	governor = true,
}) {
	startGovernor({ enabled: governor });
	setWarmTarget(renderer, scene);
	renderer.xr.addEventListener('sessionstart', () => {
		const session = renderer.xr.getSession();
		if (!session) return;
		recordInputSources(session);
		beginSessionWarmup(renderer, scene);
		governorSession(session);
		if (frameRate) requestFrameRate(session, frameRate);
	});
	renderer.xr.addEventListener('sessionend', () => {
		endSessionWarmup();
		governorSession(null);
	});
}

/**
 * Once per frame, BEFORE renderer.render. `time` is the animation-loop
 * time (the XR frame time in a session). No allocation.
 */
export function updateRenderFrame(time, renderer) {
	// A warm pass waiting for a loop frame (src/render/warmup.js): drawn
	// here, then overwritten by this frame's own render.
	runPendingWarmJob();
	if (!renderer.xr.isPresenting) return;
	updateSessionWarmup();
	if (isSessionWarm()) updateGovernor(time);
	// The ride's frame record (V-R6), whether or not the governor runs.
	updateMotionWindow(time, periodOf(renderer.xr.getSession()), renderer.info);
}

/**
 * Keeps the desktop canvas and camera in step with the window. The XR
 * framebuffer is owned by the session and must not be resized while
 * presenting.
 */
export function bindResize(renderer, camera) {
	function onWindowResize() {
		if (renderer.xr.isPresenting) return;
		camera.aspect = window.innerWidth / window.innerHeight;
		camera.updateProjectionMatrix();
		renderer.setSize(window.innerWidth, window.innerHeight);
	}
	window.addEventListener('resize', onWindowResize);

	// three.js writes the headset's field of view and head pose into the
	// desktop camera while presenting, and a window resize during the
	// session is skipped above: put all three right when the session ends
	// (otherwise the flat page shows wherever the student last looked).
	let desktopFov = camera.fov;
	const desktopPosition = camera.position.clone();
	const desktopQuaternion = camera.quaternion.clone();
	renderer.xr.addEventListener('sessionstart', () => {
		desktopFov = camera.fov;
		desktopPosition.copy(camera.position);
		desktopQuaternion.copy(camera.quaternion);
	});
	renderer.xr.addEventListener('sessionend', () => {
		camera.fov = desktopFov;
		camera.position.copy(desktopPosition);
		camera.quaternion.copy(desktopQuaternion);
		// isPresenting is still true inside this event.
		setTimeout(onWindowResize, 0);
	});
	return onWindowResize;
}

/**
 * Part C row 16: exactly two lights for the stock materials, one
 * hemisphere fill and one key; the number never changes (it is in the
 * program key). No light casts a shadow. Colours and intensities are the
 * art bible's to set (ART B.2); the count is this file's.
 */
export function createShellLights() {
	const group = new THREE.Group();
	group.name = 'Lights';
	const hemi = new THREE.HemisphereLight(0xbfd4e6, 0x1a1f26, 1.1);
	hemi.name = 'Light_Hemisphere';
	const key = new THREE.DirectionalLight(0xffffff, 1.6);
	key.name = 'Light_Key';
	key.position.set(0.8, 2.4, 1.2);
	key.castShadow = false;
	group.add(hemi, key);
	return group;
}
