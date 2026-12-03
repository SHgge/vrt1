/**
 * VR Artery Lab - entry point (owner: lesson-designer).
 *
 * PHASE 0 SHELL: an empty cockpit, a launch panel and the XR plumbing.
 * No artery, no cells, no lesson steps - nothing of the lesson is built
 * in src/ before Gate 1 (AGENTS.md scope gate, DECISIONS D-004).
 *
 * Boot order: emulator (only without native WebXR) -> renderer, scene,
 * player rig, controllers -> cockpit -> launch panel -> frame loop ->
 * session button -> dev chunk (only with a dev URL parameter).
 */
import * as THREE from 'three';

import {
	SEATED_EYE_HEIGHT,
	addVRButton,
	createPlayerRig,
	installEmulatorIfNeeded,
	setupControllers,
	updateControllers,
} from './core/xr.js';
import {
	bindResize,
	createRenderer,
	createShellLights,
} from './render/renderer.js';

import { InteractionSystem } from './core/interactions.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { STRINGS } from './lesson/strings.js';
import { createCockpit } from './core/cockpit.js';
import { createLaunchPanel } from './ui/launch.js';
import { getDevParams } from './dev/params.js';
import { playUiConfirm } from './audio/engine.js';
import { pulse } from './core/haptics.js';

/** Neutral shell backdrop. The plasma haze colour is an art-bible decision. */
const BACKGROUND = 0x0b1016;

/** Dev URL parameters (src/dev/params.js). null for a normal visit: then
 *  nothing below changes and the dev chunk is never downloaded. */
const devParams = getDevParams();
const shotMode = !!(devParams && devParams.shot);

/** The page's own text comes from the string table (index.html holds a
 *  static copy for the moment before this script runs). */
function applyPageStrings() {
	document.title = STRINGS.title;
	const label = document.querySelector('#loading-overlay .label');
	if (label) label.textContent = STRINGS.loading;
}

/** Boot failed (no WebGL, a chunk that did not load): say so instead of
 *  spinning for ever. */
function showLoadFailure(err) {
	console.error('[PAGE_ERROR] boot failed:', err);
	const overlay = document.getElementById('loading-overlay');
	if (!overlay) return;
	overlay.classList.remove('hidden');
	overlay.classList.add('failed');
	const label = overlay.querySelector('.label');
	if (label) label.textContent = STRINGS.loadFailed;
}

let overlayDismissed = false;
function dismissLoadingOverlay() {
	if (overlayDismissed) return;
	overlayDismissed = true;
	const overlay = document.getElementById('loading-overlay');
	if (!overlay) return;
	overlay.classList.add('hidden');
	setTimeout(() => overlay.remove(), 700);
}

async function main() {
	applyPageStrings();
	const eyeHeight =
		devParams && Number.isFinite(devParams.eye)
			? devParams.eye
			: SEATED_EYE_HEIGHT;
	await installEmulatorIfNeeded({ devUI: !devParams, eyeHeight });

	const container = document.createElement('div');
	document.body.appendChild(container);

	const scene = new THREE.Scene();
	scene.name = 'Scene';
	scene.background = new THREE.Color(BACKGROUND);

	const camera = new THREE.PerspectiveCamera(
		60,
		window.innerWidth / window.innerHeight,
		0.05,
		200,
	);
	camera.name = 'Camera';
	camera.position.set(0, eyeHeight, 0);

	const renderer = createRenderer(container);
	bindResize(renderer, camera);

	const player = createPlayerRig(scene, camera);
	const controllers = setupControllers({ renderer, player });

	// Desktop only: a drag orbits the camera around the launch panel (it
	// leaves the seat). Has no effect in XR.
	const controls = new OrbitControls(camera, renderer.domElement);
	controls.target.set(0, eyeHeight - 0.08, -1.25);
	controls.enablePan = false;
	controls.update();
	// After src/render/renderer.js has put the desktop camera back.
	renderer.xr.addEventListener('sessionend', () => controls.update());

	scene.add(createShellLights());
	scene.add(createCockpit());

	const interactions = new InteractionSystem({
		renderer,
		camera,
		scene,
		container: renderer.domElement,
	});

	const launch = createLaunchPanel({
		scene,
		onLaunch: (controller) => {
			playUiConfirm();
			pulse(controller, 0.6, 50);
			launch.setLaunched();
		},
	});
	interactions.registerPanel(launch);

	const globals = { scene, camera, renderer, player, controllers, controls };
	/** Per-frame hooks added by the dev chunk; empty for a normal visit. */
	const frameHooks = [];

	const clock = new THREE.Clock();
	renderer.setAnimationLoop(() => {
		const delta = clock.getDelta();
		updateControllers(controllers);
		interactions.update();
		for (let i = 0; i < frameHooks.length; i++) frameHooks[i](delta);
		renderer.render(scene, camera);
		if (!overlayDismissed) dismissLoadingOverlay();
	});

	const vrButton = addVRButton(renderer, {
		enter: STRINGS.enterVr,
		exit: STRINGS.exitVr,
		unsupported: STRINGS.vrUnsupported,
	});
	if (shotMode) vrButton.style.display = 'none';

	if (devParams) {
		import(/* webpackChunkName: "dev" */ './dev/boot.js')
			.then((dev) =>
				dev.bootDev({ globals, params: devParams, frameHooks, launch }),
			)
			.catch((err) => console.error('[PAGE_ERROR] dev boot failed:', err));
	}
}

main().catch(showLoadFailure);
