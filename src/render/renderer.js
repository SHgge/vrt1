/**
 * @file Renderer set-up (owner: quest-render-engineer).
 *
 * Phase 0 shell values. Every number here is PROVISIONAL until
 * docs/agent/PERF_BUDGET.md is approved at Gate 1 and measured on a
 * Quest 3S (device checks): antialiasing, pixel ratio cap, foveation,
 * framebuffer scale, tone mapping.
 */
import * as THREE from 'three';

/** Desktop pixel-ratio cap. Has no effect on the XR framebuffer. */
const MAX_PIXEL_RATIO = 1.5;
/** Fixed foveation level asked from the XR compositor (0 = off, 1 = max). */
const FOVEATION = 1.0;

/**
 * @param {HTMLElement} container element that receives the canvas
 * @returns {THREE.WebGLRenderer}
 */
export function createRenderer(container) {
	const renderer = new THREE.WebGLRenderer({
		antialias: true,
		powerPreference: 'high-performance',
	});
	renderer.setPixelRatio(Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO));
	renderer.setSize(window.innerWidth, window.innerHeight);
	renderer.outputColorSpace = THREE.SRGBColorSpace;
	renderer.toneMapping = THREE.NoToneMapping;
	renderer.xr.enabled = true;
	// 'local-floor': y = 0 is the real floor, so a seated student gets their
	// real eye height and the cockpit seat can be placed in metres.
	renderer.xr.setReferenceSpaceType('local-floor');
	if (typeof renderer.xr.setFoveation === 'function') {
		renderer.xr.setFoveation(FOVEATION);
	}
	container.appendChild(renderer.domElement);
	return renderer;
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
 * Shell lighting: one key light plus a hemisphere fill. The real lighting
 * model (cockpit headlight + plasma haze ambient) is an art-bible decision.
 */
export function createShellLights() {
	const group = new THREE.Group();
	group.name = 'Lights';
	const hemi = new THREE.HemisphereLight(0xbfd4e6, 0x1a1f26, 1.1);
	hemi.name = 'Light_Hemisphere';
	const key = new THREE.DirectionalLight(0xffffff, 1.6);
	key.name = 'Light_Key';
	key.position.set(0.8, 2.4, 1.2);
	group.add(hemi, key);
	return group;
}
