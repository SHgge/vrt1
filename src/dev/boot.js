/**
 * @file Entry of the lazily loaded dev chunk (owner: qa-verifier).
 *
 * `src/index.js` imports this file with a dynamic `import()` ONLY when
 * `getDevParams()` returned non-null, so none of it runs - or is even
 * downloaded - for a normal visit.
 *
 * Order: hide DOM overlays (shot mode) -> `hello` report to the Mac
 * (only with `fps=1`, `xrinfo=1` or `dev=sweep`: the channel check at
 * page load) -> frame-time read-out and headset read-out (`xrinfo=1`,
 * src/dev/xr-info.js) -> instance sweep (`dev=sweep`, src/dev/sweep.js:
 * built and compiled before anything enters XR) -> tone / clay -> desktop
 * camera preset OR emulated XR session -> optional scripted press -> wait
 * for rendered frames -> wait for the headset read-out (both timing
 * windows, about 20 s) and for the sweep (all its stages) -> optional
 * audit -> exactly one `[SHOT_READY] <json>` console line that
 * `tools/shot.sh` waits for.
 */

import * as THREE from 'three';

import { applyClay, applyDebugView, applyTone } from './debug-views.js';
import { sendHello, startXrInfo } from './xr-info.js';
import { markBoot } from './probes.js';
import { runAudit } from './audit.js';
import { startAuditRun } from './audit-run.js';
import { startFpsHud } from './fps-hud.js';
import { startPageCapture } from './page-capture.js';
import { startSweep } from './sweep.js';
import { warmObjects } from '../render/warmup.js';

const DEFAULT_READY_FRAMES = 30;
const XR_ENTER_TIMEOUT_MS = 8000;
const CONTROLLER_MODEL_TIMEOUT_MS = 6000;
/** The headset read-out needs its settle wait (6 s at most), two 3 s
 *  windows 10 s apart and one POST (5 s at most). */
const XRINFO_TIMEOUT_MS = 30000;
/** On top of the sweep's own estimate of its length. */
const SWEEP_MARGIN_MS = 20000;
/** The `hello` report is one small POST to the server the page came from. */
const HELLO_TIMEOUT_MS = 3000;
/** A dev scene's own scripted run (`done`, src/dev/scene-blank.js) may take this long. */
const DEV_SCENE_DONE_TIMEOUT_MS = 180000; // T-013: the H7+ platelets selftest runs about 116 s

/** Reference-space types the session granted, in order (measured by
 *  wrapping `XRSession.requestReferenceSpace`, not assumed). */
const grantedReferenceSpaces = [];

function watchReferenceSpaces() {
	const proto = window.XRSession && window.XRSession.prototype;
	if (!proto || proto.__devWatched) return;
	const original = proto.requestReferenceSpace;
	proto.requestReferenceSpace = function requestReferenceSpace(type) {
		return original.call(this, type).then((space) => {
			grantedReferenceSpaces.push(type);
			return space;
		});
	};
	proto.__devWatched = true;
}

function hasMesh(root) {
	let found = false;
	root.traverse((obj) => {
		if (obj.isMesh) found = true;
	});
	return found;
}

/** Waits until both hands are connected and their controller models have
 *  arrived (they are fetched after the session starts). */
async function waitForControllers(controllers) {
	const start = performance.now();
	const loaded = () =>
		['left', 'right'].every(
			(hand) => controllers[hand] && hasMesh(controllers[hand].mesh),
		);
	while (!loaded() && performance.now() - start < CONTROLLER_MODEL_TIMEOUT_MS) {
		await new Promise((resolve) => setTimeout(resolve, 100));
	}
	return loaded();
}

/** Resolves after `count` renders of the main scene. Counting uses
 *  `scene.onAfterRender`, which the app itself does not use. */
function waitFrames(scene, count) {
	return new Promise((resolve) => {
		let left = Math.max(1, count | 0);
		const previous = scene.onAfterRender;
		scene.onAfterRender = function onAfterRender(...args) {
			previous.apply(this, args);
			left--;
			if (left <= 0) {
				scene.onAfterRender = previous;
				resolve();
			}
		};
	});
}

function hideDomOverlays() {
	const style = document.createElement('style');
	style.id = 'dev-shot-style';
	style.textContent =
		// The dev server's compile-error overlay (another writer's file
		// failed lint while a long capture runs; the page itself keeps its
		// bundle: "Reload prevented") must not cover the captured frames.
		'#VRButton, #loading-overlay, #webpack-dev-server-client-overlay { display: none !important; }';
	document.head.appendChild(style);
}

function round(n, digits = 3) {
	const f = Math.pow(10, digits);
	return Math.round(n * f) / f;
}

/**
 * Starts the immersive session through the page's own session button, so
 * the same code path runs as for a student. Works only with the emulator:
 * a real browser refuses a session request without a user gesture.
 */
async function enterEmulatedXR({ scene, renderer }) {
	if (!window.xrdevice) {
		return {
			presenting: false,
			error: 'no emulator (native WebXR needs a user gesture)',
		};
	}
	watchReferenceSpaces();
	const start = performance.now();
	let button = null;
	while (performance.now() - start < XR_ENTER_TIMEOUT_MS) {
		button = document.getElementById('VRButton');
		if (button && button.dataset.state === 'enter') break;
		await waitFrames(scene, 1);
	}
	if (!button || button.dataset.state !== 'enter') {
		return {
			presenting: false,
			error: `VR button not ready: state "${button ? button.dataset.state : 'missing'}"`,
		};
	}
	button.click();
	while (
		!renderer.xr.isPresenting &&
		performance.now() - start < XR_ENTER_TIMEOUT_MS
	) {
		await new Promise((resolve) => setTimeout(resolve, 50));
	}
	if (!renderer.xr.isPresenting)
		return { presenting: false, error: 'session did not start' };
	await waitFrames(scene, 5);
	return { presenting: true };
}

function describeXR({ camera, renderer, controllers }) {
	const eye = new THREE.Vector3();
	camera.getWorldPosition(eye);
	const session = renderer.xr.getSession();
	const hands = [];
	for (const hand of ['left', 'right']) {
		const c = controllers[hand];
		if (!c) continue;
		const source = c.raySpace.userData.xrInputSource;
		hands.push({
			hand,
			visible: c.raySpace.visible && c.gripSpace.visible,
			sameSourceOnRayAndGrip:
				!!source && source === c.gripSpace.userData.xrInputSource,
			profiles: source ? Array.from(source.profiles || []) : [],
			hasGamepad: !!c.gamepad,
			modelLoaded: hasMesh(c.mesh),
		});
	}
	return {
		presenting: renderer.xr.isPresenting,
		// Measured: the last type the session granted to three.js.
		referenceSpace: grantedReferenceSpaces.length
			? grantedReferenceSpaces[grantedReferenceSpaces.length - 1]
			: 'unknown',
		eye: eye.toArray().map((n) => round(n)),
		inputSources: session ? session.inputSources.length : 0,
		hands,
	};
}

/** World-space centre of a panel button (from its canvas rectangle). */
function buttonWorldPoint(panel, id) {
	const button = panel.buttons.find((b) => b.id === id);
	if (!button) return null;
	const u = (button.x + button.w / 2) / panel.canvasW;
	const v = 1 - (button.y + button.h / 2) / panel.canvasH;
	const { width, height } = panel.mesh.geometry.parameters;
	return panel.mesh.localToWorld(
		new THREE.Vector3((u - 0.5) * width, (v - 0.5) * height, 0),
	);
}

/**
 * `press=start`: presses the launch button the way a student does - in XR
 * by aiming the emulated controller (`hand=left|right`) and pulling its
 * trigger, on desktop by a real `click` event at the button's pixel.
 */
async function pressLaunch(
	{ scene, camera, renderer, controllers },
	launch,
	params,
) {
	const result = { target: 'start', launched: false };
	const point = buttonWorldPoint(launch.panel, 'start');
	if (!point)
		return { ...result, error: 'start button not found on the panel' };

	if (renderer.xr.isPresenting) {
		const hand = params.hand === undefined ? 'right' : params.hand;
		result.hand = hand;
		if (hand !== 'left' && hand !== 'right')
			return { ...result, error: `unknown hand "${hand}" (left, right)` };
		const device = window.xrdevice.controllers[hand];
		const from = new THREE.Vector3(hand === 'left' ? -0.2 : 0.2, 1.0, -0.3);
		const aim = new THREE.Quaternion().setFromRotationMatrix(
			new THREE.Matrix4().lookAt(from, point, new THREE.Vector3(0, 1, 0)),
		);
		device.position.set(from.x, from.y, from.z);
		device.quaternion.set(aim.x, aim.y, aim.z, aim.w);
		await waitFrames(scene, 4);
		result.hovered = launch.panel.hoveredButton === 'start';

		// Count haptic requests on this hand's actuator.
		let pulses = 0;
		const c = controllers[hand];
		const source = c && c.raySpace.userData.xrInputSource;
		// The emulated gamepad has no haptic actuator: give it a counting
		// stand-in, so the app's own pulse() path is exercised. Whether a
		// real controller vibrates is a device check.
		const gamepad = source && source.gamepad;
		let actuator = null;
		if (gamepad) {
			actuator = {
				pulse: () => {
					pulses++;
					return Promise.resolve(true);
				},
			};
			try {
				Object.defineProperty(gamepad, 'hapticActuators', {
					value: [actuator],
					configurable: true,
				});
			} catch {
				actuator = null;
			}
		}
		device.updateButtonValue('trigger', 1);
		await waitFrames(scene, 3);
		device.updateButtonValue('trigger', 0);
		await waitFrames(scene, 4);
		result.hapticPulses = actuator ? pulses : null;
	} else {
		result.hand = 'mouse';
		const ndc = point.clone().project(camera);
		const rect = renderer.domElement.getBoundingClientRect();
		const init = {
			bubbles: true,
			clientX: rect.left + ((ndc.x + 1) / 2) * rect.width,
			clientY: rect.top + ((1 - ndc.y) / 2) * rect.height,
		};
		renderer.domElement.dispatchEvent(new MouseEvent('mousemove', init));
		await waitFrames(scene, 2);
		result.hovered = launch.panel.hoveredButton === 'start';
		renderer.domElement.dispatchEvent(new MouseEvent('click', init));
		await waitFrames(scene, 2);
	}
	result.launched = launch.isLaunched();
	return result;
}

/**
 * @param {{
 *   globals: { scene: object, camera: object, renderer: object, player: object,
 *     controllers: object, controls?: object },
 *   params: object,
 *   frameHooks: Array<(delta: number) => void>,
 *   launch: object,
 * }} options
 */
/**
 * Loads `src/dev/scene-<name>.js` and calls its `startDevScene`. Names are
 * lower-case letters, digits and hyphens; anything else is refused.
 * @returns {Promise<{ ready?: Promise<boolean>, report?: () => object, error?: string }>}
 */
async function loadDevScene(name, globals, frameHooks, options) {
	if (!/^[a-z0-9-]+$/.test(name))
		return { error: `dev mode "${name}" is not a valid scene name` };
	let mod;
	try {
		mod = await import(
			/* webpackChunkName: "dev-scene-[request]" */ `./scene-${name}.js`
		);
	} catch {
		return {
			error: `unknown dev mode "${name}" (known: sweep, or a file src/dev/scene-${name}.js)`,
		};
	}
	if (typeof mod.startDevScene !== 'function')
		return { error: `src/dev/scene-${name}.js has no startDevScene()` };
	try {
		return (await mod.startDevScene(globals, frameHooks, options)) || {};
	} catch (err) {
		return { error: `dev=${name}: ${err && err.message ? err.message : err}` };
	}
}

export async function bootDev({ globals, params, frameHooks, launch }) {
	const { scene, renderer } = globals;
	const notes = [];
	const report = { ok: true };
	markBoot('dev.boot');
	const sweepMode = params.dev === 'sweep';

	if (params.shot) hideDomOverlays();
	// The read-outs talk to the Mac: say hello first, so that the channel
	// is proven (or seen to fail) before the headset goes on.
	const hello =
		params.fps || params.xrinfo || params.dev !== undefined
			? sendHello(params)
			: null;
	const fpsHud = params.fps
		? startFpsHud(globals, frameHooks, { hello })
		: null;
	let xrInfo = null;
	if (params.xrinfo) {
		// Before the session exists, so that the granted reference space
		// and three.js's session-start warnings are seen on a headset too.
		watchReferenceSpaces();
		xrInfo = startXrInfo(globals, frameHooks, {
			params,
			referenceSpaces: grantedReferenceSpaces,
			hello,
		});
	}
	let sweep = null;
	let devScene = null;
	let pageCapture = null;
	let auditRun = null;
	if (sweepMode) {
		watchReferenceSpaces();
		sweep = startSweep(globals, frameHooks, {
			params,
			referenceSpaces: grantedReferenceSpaces,
			hello,
		});
	} else if (params.dev !== undefined) {
		// `dev=play&pages=1`: the playthrough's frame hooks go through the
		// page capture, which holds them while it takes each page
		// (src/dev/page-capture.js).
		let sceneHooks = frameHooks;
		// `dev=play&audit=1`: the audits that watch every frame of the run
		// (src/dev/audit-run.js) start before the driver acts.
		if (params.dev === 'play' && params.audit && globals.lesson)
			auditRun = startAuditRun(globals, frameHooks);
		// `qa=restart` / `qa=restart0` use the same hold of the driver for the
		// menu-restart checks, without the captures.
		const pq = params.query || {};
		if (
			params.dev === 'play' &&
			(pq.pages === '1' || pq.qa) &&
			globals.lesson
		) {
			pageCapture = startPageCapture(globals, frameHooks, {
				params,
				capture: pq.pages === '1',
			});
			sceneHooks = pageCapture.sceneHooks;
		}
		// Any other dev mode is a dev scene in its own file,
		// src/dev/scene-<name>.js (contract: src/dev/scene-blank.js), so that
		// each owner adds a scene without touching this file.
		devScene = await loadDevScene(String(params.dev), globals, sceneHooks, {
			params,
			hello,
		});
		if (devScene.error) {
			report.ok = false;
			notes.push(devScene.error);
		}
	}
	if (params.invalid && params.invalid.length) {
		report.ok = false;
		notes.push(`not a number: ${params.invalid.join(', ')}`);
	}

	// One rendered frame first, so everything starts from the state a
	// student sees.
	await waitFrames(scene, 1);

	const tone = applyTone(renderer, params);
	if (tone) {
		report.tone = tone;
		if (tone.error) report.ok = false;
	}
	if (params.clay) report.clayMeshes = applyClay(scene);

	// The sweep's scene is built and compiled before the session starts.
	if (sweep && !(await sweep.ready)) {
		report.ok = false;
		notes.push('sweep: the scene could not be built');
	}
	if (devScene && devScene.ready && !(await devScene.ready)) {
		report.ok = false;
		notes.push(`dev=${params.dev}: the scene could not be built`);
	}
	// Everything the dev scene built after the boot warm-up compiles now,
	// before the session (PERF_BUDGET E.3; src/render/warmup.js).
	if (devScene) await warmObjects();
	if (pageCapture) {
		await pageCapture.idle();
		report.pages = pageCapture.report();
		for (const c of report.pages.checks || [])
			if (!c.pass) {
				report.ok = false;
				notes.push(`qa ${c.id}: ${c.problems.join('; ')}`);
			}
		if (report.pages.errors.length) {
			report.ok = false;
			notes.push(...report.pages.errors.map((e) => `pages: ${e}`));
		}
	}
	if (devScene && devScene.report) report.devScene = devScene.report();
	// Built (or failed): the session button may show now (src/dev/params.js).
	const devHold = document.getElementById('dev-scene-hold');
	if (devHold) devHold.remove();

	if (params.xr) {
		if (params.view || params.part)
			notes.push('view/part ignored with xr=1: the headset pose is the camera');
		const entered = await enterEmulatedXR(globals);
		if (!entered.presenting) {
			report.ok = false;
			notes.push(`xr: ${entered.error}`);
		} else if (!(await waitForControllers(globals.controllers))) {
			report.ok = false;
			notes.push(
				'xr: both controllers with their models did not arrive within ' +
					`${CONTROLLER_MODEL_TIMEOUT_MS} ms (a missing model file?)`,
			);
		}
	} else {
		const view = applyDebugView(globals, params);
		if (view) {
			report.view = view;
			if (view.error) report.ok = false;
		}
	}

	if (params.press) {
		if (params.press !== 'start') {
			notes.push(`unknown press target "${params.press}" (known: start)`);
			report.ok = false;
		} else {
			report.press = await pressLaunch(globals, launch, params);
			if (!report.press.launched) report.ok = false;
		}
	}

	// A dev scene with a scripted run of its own is reported and captured
	// after it (`done`: a promise; src/dev/scene-hands.js).
	if (devScene && devScene.done)
		await Promise.race([
			devScene.done,
			new Promise((resolve) => setTimeout(resolve, DEV_SCENE_DONE_TIMEOUT_MS)),
		]);

	const frames = Number.isFinite(params.frames)
		? params.frames
		: DEFAULT_READY_FRAMES;
	await waitFrames(scene, frames);

	// The playthrough enters the session itself (without xr=1).
	if (params.xr || (params.dev === 'play' && renderer.xr.isPresenting))
		report.xr = describeXR(globals);
	if (fpsHud) {
		// The read-out redraws twice per second: give it one more turn so
		// the session lines are the ones reported and captured.
		await new Promise((resolve) => setTimeout(resolve, 700));
		report.fps = { lines: fpsHud.lines, fits: fpsHud.fits };
		// Motion windows with their V-R6 / AP-3 verdicts (emulator: INFO).
		const windows = fpsHud.windowsNow();
		if (windows.length) report.fps.windows = windows;
		// Present only after a report to the Mac was attempted (10 s into
		// the session): a normal capture is over before that.
		if (fpsHud.reports) report.fps.reports = fpsHud.reports;
		if (!fpsHud.fits) {
			report.ok = false;
			notes.push('fps read-out does not fit its canvas');
		}
		if (fpsHud.error) {
			report.ok = false;
			notes.push(`fps read-out failed: ${fpsHud.error}`);
		}
	}

	if (xrInfo) {
		if (renderer.xr.isPresenting) {
			if (!(await xrInfo.whenDone(XRINFO_TIMEOUT_MS))) {
				report.ok = false;
				notes.push(
					`xrinfo: the read-out did not finish within ${XRINFO_TIMEOUT_MS} ms`,
				);
			}
			// Two more frames, so the panel with the "report saved" line is
			// the one that is captured.
			await waitFrames(scene, 2);
		} else {
			notes.push('xrinfo: needs an XR session (add xr=1, or enter VR)');
		}
		report.xrinfo = xrInfo.headline();
		if (report.xrinfo.error) {
			report.ok = false;
			notes.push(`xrinfo: collection failed: ${report.xrinfo.error}`);
		}
		// Not a failure of the capture: a flagged window is a result.
		for (const w of report.xrinfo.windows || [])
			if (w && w.flags.length)
				notes.push(
					`xrinfo: timing window ${w.index} is flagged: ${w.flags.join('; ')}`,
				);
		if (report.xrinfo.panel && !report.xrinfo.panel.fits) {
			report.ok = false;
			notes.push('xrinfo panel does not fit its canvas');
		}
	}

	if (sweep) {
		if (renderer.xr.isPresenting) {
			const limit = sweep.expectedMs + SWEEP_MARGIN_MS;
			if (!(await sweep.whenDone(limit))) {
				report.ok = false;
				notes.push(`sweep: not complete (${sweep.state.phase})`);
			}
			// The last report's POST, then the panel that says so.
			await new Promise((resolve) => setTimeout(resolve, 600));
			await waitFrames(scene, 2);
		} else {
			notes.push('sweep: needs an XR session (add xr=1, or enter VR)');
		}
		report.sweep = sweep.headline();
		if (report.sweep.error) report.ok = false;
	}

	if (hello) report.hello = await hello.whenSettled(HELLO_TIMEOUT_MS);

	if (params.audit) {
		const audit = runAudit(globals, {
			view: report.view ? report.view.name : null,
			xr: report.xr || null,
			// A dev scene may bring rows of its own (`auditRows`).
			run: auditRun
				? auditRun.finish()
				: devScene && typeof devScene.auditRows === 'function'
					? devScene.auditRows()
					: null,
		});
		console.log(`[AUDIT] ${JSON.stringify(audit)}`);
	}

	const info = renderer.info;
	report.frames = frames;
	report.render = {
		calls: info.render.calls,
		triangles: info.render.triangles,
		lines: info.render.lines,
		points: info.render.points,
	};
	report.memory = {
		geometries: info.memory.geometries,
		textures: info.memory.textures,
	};
	report.programs = info.programs ? info.programs.length : null;
	report.canvas = [renderer.domElement.width, renderer.domElement.height];
	if (notes.length) report.notes = notes;
	console.log(`[SHOT_READY] ${JSON.stringify(report)}`);
}
