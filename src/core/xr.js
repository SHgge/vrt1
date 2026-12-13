/**
 * @file XR session plumbing (owner: xr-interaction-engineer).
 *
 *   - installEmulatorIfNeeded(): on browsers without WebXR (desktop,
 *     headless Chrome) installs the IWER runtime as a Quest 3 so the same
 *     session code runs everywhere. The emulator is a lazy chunk: a real
 *     headset never downloads it.
 *   - createPlayerRig(): the `Player` group that owns the camera and the
 *     controllers. It never moves by itself (comfort rule: no artificial
 *     locomotion; the cockpit frame is the rest frame).
 *   - setupControllers(): the ONE place where `connected` / `disconnected`
 *     are handled and `userData.xrInputSource` is assigned, for the ray
 *     space and the grip space alike. Haptic helpers read it from there.
 *     (VR BioLab lesson T-005 L3: late listeners never saw the event.)
 *   - addVRButton(): the page button that starts and ends the immersive
 *     session. Its labels come from the caller (src/lesson/strings.js):
 *     three.js's own VRButton has fixed English text, and every string a
 *     student reads is Mongolian.
 *   - handsFromLocation(), setHandsLayer(), getHandsLayer(): the switch and
 *     the one registry of the HANDS LAYER (`hands=1`, D-056, UI_RULES J.23).
 *     The layer itself is src/core/hands.js, imported only when the switch
 *     is on (a lazy chunk); without it nothing here changes anything.
 */
import * as THREE from 'three';

import { GamepadWrapper } from 'gamepad-wrapper';
import { XRControllerModelFactory } from 'three/addons/webxr/XRControllerModelFactory.js';

/** Eye height used for the desktop camera and the emulated headset:
 *  a seated 13-year-old (AGENTS.md: seated eye height ~1.1-1.35 m). */
export const SEATED_EYE_HEIGHT = 1.2;

/** `hands=1` on the link: the hands layer is loaded and started (D-056;
 *  default off: route V4 as it is). */
export function handsFromLocation(search = typeof location !== 'undefined' ? location.search : '') {
	return new URLSearchParams(search).get('hands') === '1';
}

let handsLayer = null;
/** src/core/hands.js registers the page's one hands layer here. */
export function setHandsLayer(layer) {
	handsLayer = layer || null;
}
/** The running hands layer, or null (no `hands=1`, or not started yet). */
export function getHandsLayer() {
	return handsLayer;
}

/** Controller models are served from the bundle, never from a CDN. */
const XR_PROFILES_PATH = './assets/xr-profiles';

/** Emulated controller rest pose: hands on the lap, slightly forward. */
const EMULATED_HAND = { x: 0.16, y: 0.95, z: -0.32 };
const EMULATED_HAND_TILT = [0.1477, 0.0247, -0.0038, 0.9887];

/**
 * @param {{ devUI?: boolean, eyeHeight?: number }} [options]
 * @returns {Promise<object|null>} the IWER XRDevice, or null with native WebXR
 */
export async function installEmulatorIfNeeded(options = {}) {
	const { devUI = false, eyeHeight = SEATED_EYE_HEIGHT } = options;
	let native = false;
	if (navigator.xr) {
		try {
			native = await navigator.xr.isSessionSupported('immersive-vr');
		} catch {
			native = false;
		}
	}
	if (native) return null;

	const { XRDevice, metaQuest3 } = await import(
		/* webpackChunkName: "emulator" */ 'iwer'
	);
	const xrDevice = new XRDevice(metaQuest3);
	xrDevice.installRuntime();
	xrDevice.fovy = (75 / 180) * Math.PI;
	xrDevice.ipd = 0;
	xrDevice.position.set(0, eyeHeight, 0);
	const { x, y, z } = EMULATED_HAND;
	xrDevice.controllers.right.position.set(x, y, z);
	xrDevice.controllers.right.quaternion.set(...EMULATED_HAND_TILT);
	xrDevice.controllers.left.position.set(-x, y, z);
	xrDevice.controllers.left.quaternion.set(...EMULATED_HAND_TILT);
	// Scripted checks (tools/, src/dev/) drive the emulated device through this.
	window.xrdevice = xrDevice;

	if (__DEV__ && devUI) {
		const { DevUI } = await import(
			/* webpackChunkName: "emulator-devui" */ '@iwer/devui'
		);
		new DevUI(xrDevice);
	}
	return xrDevice;
}

/**
 * @returns {THREE.Group} the player rig, already holding the camera
 */
export function createPlayerRig(scene, camera) {
	const player = new THREE.Group();
	player.name = 'Player';
	scene.add(player);
	player.add(camera);
	return player;
}

/**
 * @returns {{ left: object|null, right: object|null }} live table of the
 *   connected controllers: `{ raySpace, gripSpace, mesh, gamepad }`
 */
export function setupControllers({ renderer, player }) {
	const factory = new XRControllerModelFactory();
	factory.setPath(XR_PROFILES_PATH);
	// The controllers belong to the rest frame: never fogged, so the world
	// fade and the calm glass do not mix them away (ART_BIBLE B.2, UI-20).
	// The warm-up (src/render/warmup.js) clears the flag on the cached
	// models BEFORE it compiles them; this hook only catches a model that
	// was not warmed (it changes nothing on a warmed one, so no program is
	// compiled in the session, PERF_BUDGET E.3).
	factory.onLoad = (scene) => unfogModel(scene);
	const controllers = { left: null, right: null };

	for (let i = 0; i < 2; i++) {
		const raySpace = renderer.xr.getController(i);
		const gripSpace = renderer.xr.getControllerGrip(i);
		raySpace.name = `Controller_Ray_${i}`;
		gripSpace.name = `Controller_Grip_${i}`;
		const mesh = factory.createControllerModel(gripSpace);
		gripSpace.add(mesh);
		player.add(raySpace, gripSpace);
		raySpace.visible = false;
		gripSpace.visible = false;

		gripSpace.addEventListener('connected', (e) => {
			const source = e.data;
			raySpace.visible = true;
			gripSpace.visible = true;
			raySpace.userData.xrInputSource = source;
			gripSpace.userData.xrInputSource = source;
			if (source.handedness === 'left' || source.handedness === 'right') {
				controllers[source.handedness] = {
					raySpace,
					gripSpace,
					mesh,
					gamepad: source.gamepad ? new GamepadWrapper(source.gamepad) : null,
				};
			}
		});
		gripSpace.addEventListener('disconnected', (e) => {
			const source = e.data;
			raySpace.visible = false;
			gripSpace.visible = false;
			raySpace.userData.xrInputSource = null;
			gripSpace.userData.xrInputSource = null;
			if (source && controllers[source.handedness]) {
				controllers[source.handedness] = null;
			}
		});
	}
	return controllers;
}

/** `fog = false` on every material of a loaded controller model. */
export function unfogModel(root) {
	root.traverse((object) => {
		const list = Array.isArray(object.material) ? object.material : object.material ? [object.material] : [];
		for (const m of list) {
			if (m.fog === false) continue;
			m.fog = false;
			m.needsUpdate = true;
		}
	});
}

/** Call once per frame before the lesson reads any button. */
export function updateControllers(controllers) {
	if (controllers.left && controllers.left.gamepad) {
		controllers.left.gamepad.update();
	}
	if (controllers.right && controllers.right.gamepad) {
		controllers.right.gamepad.update();
	}
}

/** Session features asked for, as three.js's own VRButton does: the floor
 *  reference space, and WebXR Layers so that the Quest Browser gives
 *  three.js a projection layer. */
const SESSION_INIT = {
	optionalFeatures: ['local-floor', 'bounded-floor', 'layers'],
};

const VR_BUTTON_STYLE =
	'position:absolute;bottom:20px;left:50%;transform:translateX(-50%);' +
	'min-width:150px;padding:12px 18px;border:1px solid #fff;border-radius:4px;' +
	'background:rgba(0,0,0,0.35);color:#fff;font:normal 13px sans-serif;' +
	'text-align:center;opacity:0.85;outline:none;z-index:999;';

/**
 * Adds the page button that starts / ends the immersive session.
 * Element id `VRButton`; `data-state` is `checking`, `enter`, `exit` or
 * `unsupported` (scripted checks read the state, never the label).
 *
 * @param {THREE.WebGLRenderer} renderer
 * @param {{ enter: string, exit: string, unsupported: string }} labels
 * @returns {HTMLButtonElement}
 */
export function addVRButton(renderer, labels) {
	const button = document.createElement('button');
	button.id = 'VRButton';
	button.type = 'button';
	button.style.cssText = VR_BUTTON_STYLE;
	let session = null;
	let starting = false;

	function setState(state) {
		button.dataset.state = state;
		button.textContent = labels[state] || '';
		button.disabled = state === 'unsupported';
		button.style.cursor = state === 'unsupported' ? 'auto' : 'pointer';
		button.style.display = state === 'checking' ? 'none' : '';
	}

	function onSessionEnded() {
		session.removeEventListener('end', onSessionEnded);
		session = null;
		setState('enter');
	}

	button.addEventListener('click', () => {
		if (session) {
			session.end();
			return;
		}
		if (starting) return;
		starting = true;
		navigator.xr
			.requestSession('immersive-vr', SESSION_INIT)
			.then(async (started) => {
				// Set before the await: the session can end while three.js is
				// still setting it up, and onSessionEnded reads it.
				session = started;
				started.addEventListener('end', onSessionEnded);
				await renderer.xr.setSession(started);
				if (session === started) setState('exit');
			})
			.catch((err) => console.error('[PAGE_ERROR] XR session failed:', err))
			.finally(() => {
				starting = false;
			});
	});

	setState('checking');
	document.body.appendChild(button);
	if (!navigator.xr) {
		setState('unsupported');
	} else {
		navigator.xr
			.isSessionSupported('immersive-vr')
			.then((supported) => setState(supported ? 'enter' : 'unsupported'))
			.catch(() => setState('unsupported'));
	}
	return button;
}
