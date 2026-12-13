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

import { STRINGS, fill, groupDigits } from '../lesson/strings.js';
import { U01_SCENE_BUDGETS, planSteps, u01FromLocation } from '../lesson/plan-u01.js';
import { isDemo, pauseLengthFromLocation, pauseWaitSeconds, previewFromLocation, routeFromLocation, u02FromLocation } from '../lesson/route.js';
import { createEngine } from '../lesson/engine.js';
import { createLog } from '../lesson/log.js';
import { createStage } from './stage.js';
import { getTier } from '../render/tier.js';
import { playCue } from '../audio/engine.js';
import { registerWarmObjects } from '../render/warmup.js';
import { setTapMode } from '../core/tap-tab.js';

/**
 * Scene 1 is a BOOT chunk (PERF_BUDGET E.1): its fetch starts when the main
 * chunk runs this module, it downloads while the main chunk builds the shell,
 * and createLessonApp awaits it before anything is built, i.e. before the
 * warm-up and the VR button. Nothing is fetched after the session starts.
 * The no-op catch only keeps an early failure from being reported twice;
 * the await below still throws it (index.js shows the load failure).
 * Scene 0's world, script and outlines ride in the same chunk (PERF_BUDGET
 * E.1.0, T-009: main chunk -30.4 kB; every route that builds Scene 0
 * fetches `boot-scene1` anyway, so the student-JS sum does not change).
 */
const scene1Chunk = Promise.all([
	import(/* webpackChunkName: "boot-scene1" */ './world1.js'),
	import(/* webpackChunkName: "boot-scene1" */ './scene1.js'),
	import(/* webpackChunkName: "boot-scene1" */ './world0.js'),
	import(/* webpackChunkName: "boot-scene1" */ './scene0.js'),
	import(/* webpackChunkName: "boot-scene1" */ './p0-outline.js'),
]);
scene1Chunk.catch(() => {});

/**
 * PREVIEW of Scenes 2-5 (T-006, `?preview=1` on the link): one more BOOT
 * chunk, fetched only when the link asks for it and awaited before
 * anything is built (so before the warm-up). Without the flag nothing of
 * it is fetched and the scene list is the published Scenes 0-1.
 */
const preview = previewFromLocation();
/**
 * Update 02 (T-008; `?preview=1&u02=1` only, it wins over `u01=1`): route V
 * - its plan, step scripts and strings (src/lesson/strings-u02.js, D-037
 * item 4) - in its own BOOT chunk `boot-u02`, fetched only then and
 * awaited before anything is built. It builds only what it uses: neither
 * the Scenes 2-5 preview chunk nor the Update 01 room is fetched.
 */
const u02 = u02FromLocation();
const u02Chunk = u02 ? import(/* webpackChunkName: "boot-u02" */ './u02-lesson.js') : null;
if (u02Chunk) u02Chunk.catch(() => {});
const previewChunk =
	preview && !u02
		? Promise.all([
			import(/* webpackChunkName: "boot-preview" */ './world2.js'),
			import(/* webpackChunkName: "boot-preview" */ './world3.js'),
			import(/* webpackChunkName: "boot-preview" */ './scene2.js'),
			import(/* webpackChunkName: "boot-preview" */ './scene3.js'),
			import(/* webpackChunkName: "boot-preview" */ './world4.js'),
			import(/* webpackChunkName: "boot-preview" */ './scene4.js'),
			import(/* webpackChunkName: "boot-preview" */ './scene5.js'),
			])
		: null;
if (previewChunk) previewChunk.catch(() => {});

/**
 * Update 01 (T-007 Wave B2; `?preview=1&u01=1` only): the model room, the
 * cutaway, the two hearts, the lens and the kit in their own BOOT chunk
 * `boot-room` (render 2.5), fetched with the preview and awaited before
 * anything is built (so before the warm-up).
 */
const roomChunk = preview && !u02 && u01FromLocation() ? import(/* webpackChunkName: "boot-room" */ './u01-room.js') : null;
if (roomChunk) roomChunk.catch(() => {});

/**
 * @param {{ renderer, scene, camera, cockpit, interactions }} o
 */
export async function createLessonApp({ renderer, scene, camera, cockpit, interactions }) {
	const [{ createWorld1 }, { createScene1 }, { createWorld0 }, { createScene0 }, { createP0Outlines }] = await scene1Chunk;
	// Route V (u02): its chunk (strings included) before anything is built.
	const u02mod = u02Chunk ? await u02Chunk : null;
	const t0 = performance.now();
	const route = routeFromLocation();
	// Teacher preset `tap=1`: "tap instead of hold" from the start (UI-67).
	if (typeof location !== 'undefined' && new URLSearchParams(location.search).get('tap') === '1') setTapMode(true, 'preset');
	const log = createLog({ route });
	// Route V: the ECG trace on the monitor and the menu switch (u02-lesson.js).
	const stage = createStage({ scene, interactions, cockpit, ...(u02mod ? u02mod.u02StageOptions() : {}) });

	const world1 = createWorld1({ renderer, scene, tier: getTier() });
	scene.add(world1.root);
	// The ringed dot of the microscope mark points at the red cell that
	// hangs in the same direction at the last mark (ART anchor through the
	// fade), above the panels in zone W (bio review M-4).
	const eye = new THREE.Vector3(0, 1.2, 0);
	const ringDir = world1.anchorPos.clone().sub(eye).normalize();
	// Condition C2 (render B1): the smear field is opaque; its soft edge
	// fades to the backdrop of the world it stands in.
	const world0 = createWorld0({ ringDir, edgeColor: roomChunk ? 0x2c2a2e : undefined });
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

	let engineRef = null;
	// The calm pauses' length is a link preset (SCENES F.2 `pause=`; QA m-7).
	const pauseSeconds = pauseWaitSeconds(pauseLengthFromLocation());
	// The Update 01 plan (T-007; `preview=1&u01=1` only, src/lesson/plan-u01.js).
	// `u01` holds the owners' exhibit parts once Wave B2 wires them; until
	// then the new steps run on the stubs of src/scenes/u01-exhibits.js.
	const u01Plan = !!previewChunk && u01FromLocation();
	let u01room = null;
	if (roomChunk) {
		const { createU01Room } = await roomChunk;
		u01room = createU01Room({ scene, stage, interactions, cockpit });
		u01room.boot();
	}
	const env = {
		stage,
		world0,
		world1,
		p0Outlines,
		log,
		scene,
		camera,
		cockpit,
		interactions,
		route,
		pauseSeconds,
		divert: (id) => engineRef && engineRef.divert(id),
		u01Plan,
		u01: u01room ? u01room.parts : undefined,
	};
	const scene0 = createScene0(env);
	const scene1 = createScene1(env);
	scene0.boot();

	// The preview's worlds and scripts (everything in the graph, hidden).
	let scenes = [scene0, scene1];
	const extra = {};
	if (previewChunk) {
		const [w2mod, w3mod, s2mod, s3mod, w4mod, s4mod, s5mod] = await previewChunk;
		const tier = getTier();
		// U01: the inside worlds leave the room in their own covered frame;
		// Scene 4 stands in the room on the cutaway (D-024 item 3).
		const room = u01room ? u01room.parts.room : null;
		const { world2, devices2 } = w2mod.createWorld2({ stage, interactions, world1, tier, room });
		const { world3, devices3 } = w3mod.createWorld3({ stage, interactions, world1, tier, demo: isDemo(route), room });
		const { world4, devices4 } = w4mod.createWorld4({ stage, interactions, world1, u01: u01room ? u01room.parts : null });
		scene.add(world2.root, world3.root, world4.root);
		// Hidden roots and the preview's cockpit devices: warmed before the
		// session (PERF_BUDGET E.3, src/render/warmup.js registry).
		registerWarmObjects([world2.root, world3.root, world4.root, ...world2.deviceObjects, ...world3.deviceObjects, ...world4.deviceObjects]);
		w2mod.restoreScene1Flow(world1);
		const { scene2, calmPause1 } = s2mod.createScene2({ ...env, world2, devices2, K: world1.K });
		const scene3 = s3mod.createScene3({ ...env, world3, devices3, K: world1.K });
		const { scene4, calmPause2 } = s4mod.createScene4({ ...env, world4, devices4, waitedFirst: () => scene3.waitedFirst });
		const scene5 = s5mod.createScene5({ ...env, world4, labels: { N: world1.labels.Nlabel, F: groupDigits(world1.K) } });
		scenes.push(calmPause1, scene2, scene3, calmPause2, scene4, scene5);
		// U01: every return to the room hides the inside worlds under the
		// complete fade (src/core room transit restore).
		if (room)
			room.onRestore(() => {
				world1.show(false);
				world2.show(false);
				world3.show(false);
			});
		Object.assign(extra, { world2, world3, world4, devices2, devices3, devices4, scene2, scene3, scene4, scene5, calmPause1, calmPause2 });
	}

	// The step lists: the T-006 ones (steps of the Update 01 plan removed),
	// or the plan's order, tiers and routes (SCENES U.8, U.6, U.7).
	for (const s of scenes) {
		s.steps = planSteps(s, u01Plan);
		if (u01Plan && U01_SCENE_BUDGETS[s.id] !== undefined) s.budget = U01_SCENE_BUDGETS[s.id];
	}

	// Route V (u02): the eight moments V0-V7 replace the scene list (their
	// steps are planned by src/lesson/plan-u02.js and scripted in
	// src/scenes/u02-lesson.js on the world of src/scenes/u02-world.js,
	// built and awaited here, before the warm-up). The T-006 room table is
	// not shown: the plinth stays empty until V1-01 (SCENES V.6).
	let u02lesson = null;
	if (u02mod) {
		world0.show(-1);
		u02lesson = await u02mod.createU02Lesson({ stage, route, scene, interactions, cockpit, camera, renderer, log, scene0 });
		scenes = u02lesson.scenes;
	}

	let ended = false;
	const engine = createEngine({
		scenes,
		route,
		log,
		// SCENES V.9 item 4: route V drops DEEPEN at 60 s behind.
		deepenBehindS: u02lesson ? u02lesson.deepenBehindS : undefined,
		hooks: {
			skipHint: (on) => stage.bar.setHinted('skip', on),
			hintCue: (level) => {
				if (level === 1) playCue('SND-UI-HINT1');
			},
			onEnd: () => {
				ended = true;
				// Scene 5 ends on its own finish panel (S5-04).
				if (extra.scene5) {
					stage.bar.setEnabled('skip', false);
					return;
				}
				// "Skip step" has no meaning on the end panel: dimmed, not
				// removed (UI-50; QA m-6).
				stage.bar.setEnabled('skip', false);
				// End of the slice: the stop panel with the log code (LIM).
				// Route V: the finish at L0 carries «Өсгөлт 1×» (V7-04).
				const value = u02lesson ? u02lesson.finishValue() : null;
				stage.show('system', {
					...(value ? { value } : { title: STRINGS['LIM.ttl.1'] }),
					body: fill('LIM.pan.1', { LOG_CODE: log.data.code }),
					buttons: [],
				});
			},
		},
	});
	engineRef = engine;
	if (u02lesson) u02lesson.bindEngine(engine);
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
		scenes: { 0: scene0, 1: scene1, 2: extra.scene2, 3: extra.scene3, 4: extra.scene4, 5: extra.scene5 },
		preview: previewChunk ? extra : null,
		route,
		u01Plan,
		u01room,
		u02: u02lesson,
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
			if (u01room) u01room.update(delta);
			if (u02lesson) u02lesson.update(delta, engine);
			if (extra.world2) {
				extra.world2.update(delta, camera);
				extra.world3.update(delta, camera);
				extra.world4.update(delta, camera, t);
			}
			stage.endFrame();
		},
		report() {
			return {
				route,
				buildMs,
				pictureMs,
				state: engine.state(),
				todo: extra.scene2
					? {
							scene2: extra.scene2.todo(),
							scene3: extra.scene3.todo(),
							scene4: extra.scene4.todo(),
							u01: u01Plan ? { 0: scene0.todo().u01, 3: extra.scene3.u01Todo(), 5: extra.scene5.todo().u01 } : undefined,
						}
					: undefined,
				plan: u02lesson ? 'u02' : u01Plan ? 'u01' : 't006',
				u02: u02lesson ? u02lesson.report() : undefined,
				room: u01room ? u01room.report() : undefined,
				world: extra.world2 ? { 2: extra.world2.state, 3: extra.world3.state, 4: extra.world4.state } : undefined,
				records: engine.records,
				log: log.data,
				ui: stage.report(),
				labels: { N: world1.labels.N, Nlabel: world1.labels.Nlabel, simNlabel: world1.labels.simNlabel, tier: world1.labels.tier },
				world0: world0.placement,
			};
		},
	};
}
