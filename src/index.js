/**
 * VR Artery Lab - entry point (owner: lesson-designer; renderer set-up and
 * the session warm-up: quest-render-engineer).
 *
 * Phase 2 (D-012): the lesson of Scenes 0-1 (src/scenes/lesson-app.js).
 *
 * Boot order: emulator (only without native WebXR) -> renderer, scene, the
 * one fog, player rig, controllers -> cockpit -> core (input, session
 * state, placement, fades) -> launch panel -> audio -> the lesson, every
 * object in the graph and hidden -> frame loop -> warm-up -> session button
 * -> dev chunk (only with a dev URL parameter).
 *
 * Frame order: controllers -> core (input, session state, placement,
 * fades, bar and dials) -> lesson (steps, stage, worlds) -> head position
 * of the cell shaders -> audio -> monitor -> dev hooks -> render services
 * -> render.
 *
 * A dev SCENE (`?dev=<name>` other than `play`) gets the Phase-0 shell
 * without the lesson, as before: those scenes build their own world and
 * start src/core themselves. `?dev=play` runs the lesson with the scripted
 * playthrough (src/dev/scene-play.js). The student path loads no dev code.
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
import { addWorldMixSink, startWorldFade } from './core/fade.js';
import {
	bindResize,
	createRenderer,
	createShellLights,
	startRenderServices,
	updateRenderFrame,
} from './render/renderer.js';
import {
	bindSessionState,
	installAudioUnlock,
	playUiConfirm,
	prepareAudio,
	setListener,
	setMonitorAnchor,
	startAudioSession,
	updateAudio,
} from './audio/engine.js';
import { captureControllerModelFactories, warmUp, whenSessionWarm } from './render/warmup.js';
import { createSceneFog, setCalmMix, setWorldMix } from './render/fog.js';
import { getSessionState, subscribeSessionState } from './core/session-state.js';
import { setCoverRequester, setViewCovered } from './render/cover.js';
import { startCore, updateCore } from './core/core.js';

import { BIO_SHARED } from './bio/lighting.js';
import { InteractionSystem } from './core/interactions.js';
import { STRINGS } from './lesson/strings.js';
import { createCockpit } from './core/cockpit.js';
import { createLaunchPanel } from './ui/launch.js';
import { createLessonApp } from './scenes/lesson-app.js';
import { getDevParams } from './dev/params.js';
import { governorOffByUrl } from './render/governor.js';
import { pulse } from './core/haptics.js';

/** Neutral shell backdrop. The plasma haze colour is an art-bible decision. */
const BACKGROUND = 0x0b1016;

/** Dev URL parameters (src/dev/params.js). null for a normal visit: then
 *  nothing below changes and the dev chunk is never downloaded. */
const devParams = getDevParams();
const shotMode = !!(devParams && devParams.shot);
/** The lesson runs for a student and for every dev run that is not a dev
 *  scene of its own: `?dev=play` is the lesson with its driver, and the
 *  budget probe measures the student page (no `of=`) or the lesson's
 *  states (`of=play`). */
const devScene = devParams ? devParams.dev : undefined;
const devOf = devParams && devParams.query ? devParams.query.of : undefined;
const lessonOn =
	devScene === undefined ||
	devScene === 'play' ||
	(devScene === 'budget' && (devOf === undefined || devOf === 'play'));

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
	const emulated = await installEmulatorIfNeeded({
		devUI: !devParams,
		eyeHeight,
	});

	const container = document.createElement('div');
	document.body.appendChild(container);

	const scene = new THREE.Scene();
	scene.name = 'Scene';
	scene.background = new THREE.Color(BACKGROUND);

	const camera = new THREE.PerspectiveCamera(
		60,
		window.innerWidth / window.innerHeight,
		0.05,
		// PERF_BUDGET part C row 8: the haze is complete at 20 m and the
		// rooms are smaller; 60 m keeps depth precision for the near cells.
		60,
	);
	camera.name = 'Camera';
	camera.position.set(0, eyeHeight, 0);

	const renderer = createRenderer(container);
	bindResize(renderer, camera);
	// Measurement runs switch the governor off (PERF_BUDGET B.4), and so
	// does the desktop emulator (its frame pacing is not the headset's); a
	// dev run that asks its own frame rate (`rate=`) gets no 90 Hz request.
	const measuring =
		!!devParams &&
		!!(
			devParams.fps ||
			devParams.xrinfo ||
			devParams.dev === 'sweep' ||
			devParams.dev === 'budget'
		);
	startRenderServices({
		renderer,
		scene,
		frameRate: devParams && Number.isFinite(devParams.rate) ? null : 90,
		governor: !emulated && !measuring && !governorOffByUrl(),
	});
	// Before the controllers exist: the warm-up fills the model factory's
	// cache (PERF_BUDGET E.3 point 5).
	captureControllerModelFactories();

	const player = createPlayerRig(scene, camera);
	const controllers = setupControllers({ renderer, player });

	// Desktop only (no native WebXR, i.e. the emulator runs): a drag orbits
	// the camera around the launch panel (it leaves the seat). Loaded with
	// the emulator chunk, so the headset never downloads it (PERF_BUDGET E.1).
	let controls = null;
	if (emulated) {
		const { OrbitControls } = await import(
			/* webpackChunkName: "emulator" */ 'three/addons/controls/OrbitControls.js'
		);
		controls = new OrbitControls(camera, renderer.domElement);
		controls.target.set(0, eyeHeight - 0.08, -1.25);
		controls.enablePan = false;
		controls.update();
		// After src/render/renderer.js has put the desktop camera back.
		renderer.xr.addEventListener('sessionend', () => controls.update());
	}

	scene.add(createShellLights());
	const cockpit = createCockpit();
	scene.add(cockpit);

	// The lesson: core (input, session state, placement, fades) and the one
	// fog with its world-fade / calm-glass mix (PERF_BUDGET C row 15).
	let interactions;
	if (lessonOn) {
		scene.fog = createSceneFog();
		const core = startCore({ renderer, scene, camera, player, cockpit });
		interactions = core.interactions;
		addWorldMixSink((wf, wc, cg, cc) => {
			setWorldMix(wf, wc);
			setCalmMix(cg, cc);
			setViewCovered(wf >= 1 || cg >= 1);
		});
		setCoverRequester(() => startWorldFade({ holdS: 0.1 }));
	} else {
		interactions = new InteractionSystem({
			renderer,
			camera,
			scene,
			container: renderer.domElement,
		});
	}

	// Sound (SOUND_LIST D.5): the context is made by the first gesture.
	prepareAudio();
	installAudioUnlock(document);
	bindSessionState({ getSessionState, subscribeSessionState });
	setListener(camera);
	renderer.xr.addEventListener('sessionstart', () => startAudioSession());

	let lesson = null;
	const launch = createLaunchPanel({
		scene,
		onLaunch: (controller) => {
			playUiConfirm();
			pulse(controller, 0.6, 50);
			launch.setLaunched();
			if (!lesson) return;
			if (!renderer.xr.isPresenting) startAudioSession();
			// The launch panel stands in zone P: the lesson's first page
			// takes its place once the session's warm-up is done.
			launch.panel.mesh.visible = false;
			whenSessionWarm().then(() => lesson.start());
		},
	});
	interactions.registerPanel(launch);

	const globals = { scene, camera, renderer, player, controllers, controls, cockpit, interactions, launch, lesson: null };
	/** Per-frame hooks added by the dev chunk; empty for a normal visit. */
	const frameHooks = [];

	// Everything of Scenes 0-1 in the graph, hidden, BEFORE the warm-up.
	if (lessonOn) {
		lesson = await createLessonApp({ renderer, scene, camera, cockpit, interactions });
		globals.lesson = lesson;
		setMonitorAnchor(lesson.stage.monitor.group);
	}
	const monitor = lesson ? lesson.stage.monitor : null;
	const headPos = BIO_SHARED.uHeadPos.value;

	const clock = new THREE.Clock();
	renderer.setAnimationLoop((time) => {
		const delta = clock.getDelta();
		updateControllers(controllers);
		if (lesson) {
			updateCore(delta);
			lesson.update(delta);
			camera.getWorldPosition(headPos);
			updateAudio();
			monitor.update(delta);
		} else {
			interactions.update();
		}
		for (let i = 0; i < frameHooks.length; i++) frameHooks[i](delta);
		updateRenderFrame(time, renderer);
		renderer.render(scene, camera);
		if (!overlayDismissed) dismissLoadingOverlay();
	});

	// PERF_BUDGET E.3: every program compiled, every texture uploaded and
	// every controller model the factory can load warmed BEFORE the session
	// button exists. (Everything of every scene must be in the scene graph,
	// hidden, by this line.)
	await warmUp({ renderer, scene, camera });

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
