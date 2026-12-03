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
 */
import * as THREE from 'three';

import { GamepadWrapper } from 'gamepad-wrapper';
import { VRButton } from 'three/addons/webxr/VRButton.js';
import { XRControllerModelFactory } from 'three/addons/webxr/XRControllerModelFactory.js';

/** Eye height used for the desktop camera and the emulated headset:
 *  a seated 13-year-old (AGENTS.md: seated eye height ~1.1-1.35 m). */
export const SEATED_EYE_HEIGHT = 1.2;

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

/** Call once per frame before the lesson reads any button. */
export function updateControllers(controllers) {
	if (controllers.left && controllers.left.gamepad) {
		controllers.left.gamepad.update();
	}
	if (controllers.right && controllers.right.gamepad) {
		controllers.right.gamepad.update();
	}
}

/** Adds three.js's ENTER VR button (element id `VRButton`). */
export function addVRButton(renderer) {
	const button = VRButton.createButton(renderer);
	document.body.appendChild(button);
	return button;
}
