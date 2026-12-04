/**
 * @file The lesson as one object for src/index.js (owner: lesson-designer):
 * the stage, the worlds of Scenes 0 and 1, the step engine, the route
 * preset and the medic's log, all built at boot (everything in the scene
 * graph, hidden, before the warm-up: PERF_BUDGET E.3).
 *
 *   const lesson = await createLessonApp({ renderer, scene, camera, cockpit, interactions });
 *   lesson.start()            after the launch press (Scene 0, S0-01)
 *   lesson.update(delta)      once per frame, after updateCore
 *   lesson.report()           records, log, panels (dev driver, shots)
 */
import * as THREE from 'three';

import { STRINGS, fill } from '../lesson/strings.js';
import { createEngine } from '../lesson/engine.js';
import { createLog } from '../lesson/log.js';
import { createP0Outlines } from './p0-outline.js';
import { createScene0 } from './scene0.js';
import { createStage } from './stage.js';
import { createWorld0 } from './world0.js';
import { getTier } from '../render/tier.js';
import { playCue } from '../audio/engine.js';
import { routeFromLocation } from '../lesson/route.js';

/**
 * Scene 1 is a BOOT chunk (PERF_BUDGET E.1): its fetch starts when the main
 * chunk runs this module, it downloads while the main chunk builds the shell,
 * and createLessonApp awaits it before anything is built, i.e. before the
 * warm-up and the VR button. Nothing is fetched after the session starts.
 * The no-op catch only keeps an early failure from being reported twice;
 * the await below still throws it (index.js shows the load failure).
 */
const scene1Chunk = Promise.all([
	import(/* webpackChunkName: "boot-scene1" */ './world1.js'),
	import(/* webpackChunkName: "boot-scene1" */ './scene1.js'),
]);
scene1Chunk.catch(() => {});

/**
 * @param {{ renderer, scene, camera, cockpit, interactions }} o
 */
export async function createLessonApp({ renderer, scene, camera, cockpit, interactions }) {
	const [{ createWorld1 }, { createScene1 }] = await scene1Chunk;
	const t0 = performance.now();
	const route = routeFromLocation();
	const log = createLog({ route });
	const stage = createStage({ scene, interactions, cockpit });

	const world1 = createWorld1({ renderer, scene, tier: getTier() });
	scene.add(world1.root);
	// The ringed dot of the microscope mark points at the red cell that
	// hangs in the same direction at the last mark (ART anchor through the
	// fade), above the panels in zone W (bio review M-4).
	const eye = new THREE.Vector3(0, 1.2, 0);
	const ringDir = world1.anchorPos.clone().sub(eye).normalize();
	const world0 = createWorld0({ ringDir });
	// S0-06.fbr.2: the predicted object at real size beside that cell.
	const p0Outlines = createP0Outlines({ cellPos: world1.anchorPos, eye });
	world1.root.add(p0Outlines.group);
	scene.add(world0.root);
	world0.show(0);

	// S1-07's picture form, rendered once now (outside any session).
	let pictureMs = null;
	try {
		const pic = world1.renderPicture();
		pictureMs = pic.ms;
	} catch (err) {
		console.error('[lesson] shell picture failed:', err);
	}

	const env = { stage, world0, world1, p0Outlines, log, scene, camera, cockpit, interactions, route };
	const scene0 = createScene0(env);
	const scene1 = createScene1(env);
	scene0.boot();

	let ended = false;
	const engine = createEngine({
		scenes: [scene0, scene1],
		route,
		log,
		hooks: {
			skipHint: (on) => stage.bar.setHinted('skip', on),
			hintCue: (level) => {
				if (level === 1) playCue('SND-UI-HINT1');
			},
			onEnd: () => {
				ended = true;
				// "Skip step" has no meaning on the end panel: dimmed, not
				// removed (UI-50; QA m-6).
				stage.bar.setEnabled('skip', false);
				// End of the slice: the stop panel with the log code (LIM).
				stage.show('system', {
					title: STRINGS['LIM.ttl.1'],
					body: fill('LIM.pan.1', { LOG_CODE: log.data.code }),
					buttons: [],
				});
			},
		},
	});
	stage.setEmitter((e) => {
		if (e.type === 'skip') return engine.skip();
		if (e.type === 'restart-scene') return engine.restartScene();
		return engine.emit(e);
	});

	const buildMs = Math.round(performance.now() - t0);
	let started = false;
	return {
		stage,
		engine,
		log,
		world0,
		world1,
		scenes: { 0: scene0, 1: scene1 },
		route,
		get started() {
			return started;
		},
		get ended() {
			return ended;
		},
		start() {
			if (started) return;
			started = true;
			stage.bar.setEnabled('skip', true);
			engine.start().catch((err) => console.error('[PAGE_ERROR] lesson failed:', err));
		},
		update(delta) {
			const t = performance.now() / 1000;
			engine.update(delta);
			stage.update(delta, t);
			if (world1.root.visible) world1.update(delta, camera);
			scene1.update(delta);
			stage.endFrame();
		},
		report() {
			return {
				route,
				buildMs,
				pictureMs,
				state: engine.state(),
				records: engine.records,
				log: log.data,
				ui: stage.report(),
				labels: { N: world1.labels.N, Nlabel: world1.labels.Nlabel, simNlabel: world1.labels.simNlabel, tier: world1.labels.tier },
				world0: world0.placement,
			};
		},
	};
}
