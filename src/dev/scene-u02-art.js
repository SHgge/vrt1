/**
 * @file `?dev=u02-art` - the Update 02 art set for the side-by-side sheet
 * (T-008 Wave B; owner: cell-lookdev-artist): the transparent body with its
 * vessel tree, lungs, kidneys and rib arcs (src/bio/body.js), the flow
 * streaks and the pulse light (src/bio/body-flow.js), the red-cell pod
 * (src/bio/pod.js) and the ride's wall (src/bio/wall.js createRideWall).
 * Dev only (contract: src/dev/scene-blank.js); inert without the URL
 * parameter. Placements of the levels: the design values of xr's solver
 * (src/core/u02-layout.js) for the in-body heart's numbers.
 *
 * Options (`params.query`):
 *   art=    L0 (default: the body in the bright room) | L1 (chest in situ) |
 *           L2 (the LAD on the in-body heart) | pod (the pod's inside with the
 *           body room beyond) | ride (the pod over the ride wall in the haze)
 *   look=   seat (default, from E) | close (a closer camera for detail
 *           critique: the heart at L0, the LAD at L2)
 *   lad=    healthy | age45 | today (default at L2) | blocked
 *   t=      fixed time after the first sound (s): a still frame of the
 *           beat, the surge and the pulse light (e.g. t=0.12)
 *   calm=1  calm view: streaks frozen, pulse light out
 *   pod=0   no pod in the L0 / L1 / L2 views (default: none; art=pod shows it)
 *   twigs=0 the tree without its seeded twigs
 *   shell=0 skin hidden
 *   room=xr the body in xr's real u02 room (src/core/u02-room.js: its floor,
 *           plinth, logo, xr's level placement, the environment's own
 *           background) instead of the dev stand-in; for the Room Mist
 *           measurement (V.9.4.4) and the look in the shipped setting
 * `report()`: programs, draws, triangles, the body's stats (skin parts and
 * draw ranges, tree tiers and twigs, table bytes), the flow's speeds and
 * caps for the level, the heart numbers and xr's level rows.
 */
import * as THREE from 'three';

import { HEART_PHASE, heartBeatAmounts } from '../bio/heart-model.js';
import { LAD_STATES, createBody } from '../bio/body.js';
import { LEVEL_ENVIRONMENT, applyEnvironment } from '../render/environment.js';
import { applyRoomStockLights, setBioLightPreset } from '../bio/lighting.js';
import { createBodyFlow } from '../bio/body-flow.js';
import { createPodHull } from '../bio/pod.js';
import { createRideWall } from '../bio/wall.js';
import { createU02Room } from '../core/u02-room.js';

const DEG = Math.PI / 180;
/** The level placements (design values of xr's solver, src/core/u02-layout.js
 *  solveBodyLevels, J.17 rulings 2-4, re-derived here so the art set builds
 *  alone): L0 the body on its 0.06 m plinth at D 2.0; L1 / L2 the whole body
 *  world `factor` times larger, the heart centre at (yaw of L0, elev, D). */
const BODY = Object.freeze({ D: 2.0, plinthM: 0.06, plinthRadiusM: 0.36 });
const LEVEL_PLACE = Object.freeze({
	L1: { factor: 2.5, elev: 5.6, D: 2.0 },
	L2: { factor: 5, elev: 5.65, D: 2.8 },
});

function placeLevels(heart) {
	const c = heart.centre;
	const L0 = { factor: 1, position: [0, BODY.plinthM, -BODY.D] };
	const h0 = [L0.position[0] + c[0], L0.position[1] + c[1], L0.position[2] + c[2]];
	const yaw = Math.atan2(h0[0], -h0[2]);
	const out = { L0 };
	for (const [k, v] of Object.entries(LEVEL_PLACE)) {
		const t = [v.D * Math.sin(yaw), E.y + v.D * Math.tan(v.elev * DEG), -v.D * Math.cos(yaw)];
		out[k] = { factor: v.factor, position: [t[0] - v.factor * c[0], t[1] - v.factor * c[1], t[2] - v.factor * c[2]] };
	}
	const elev = (p) => Math.atan2(p[1] - E.y, Math.hypot(p[0], p[2])) / DEG;
	return { ok: true, levels: out, rows: { L0: { heartElev: +elev(h0).toFixed(2) } } };
}
const E = new THREE.Vector3(0, 1.2, 0);
const POWDER = 0xaebfcc;
const WARM_WHITE = 0xeeeae4;
const FLOOR_ASH = 0xd3cdc4;
const PLINTH_CHALK = 0xe2ddd5;

/** Dev stand-in of the bright room (the u02 room is xr's / the room art):
 *  floor, a curved Powder cove behind the body, warm white elsewhere. */
function devRoom() {
	const g = new THREE.Group();
	g.name = 'Dev_U02Room';
	// unlit stand-ins at the palette's LIT target values (ART_BIBLE V.1.4),
	// so the sheet shows the planned backdrop, not this dev rig's light
	const flat = (color) => new THREE.MeshBasicMaterial({ color });
	const floor = new THREE.Mesh(new THREE.CircleGeometry(9, 64), flat(FLOOR_ASH));
	floor.rotation.x = -Math.PI / 2;
	floor.name = 'Dev_Floor';
	g.add(floor);
	const cove = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.2, 6, 64, 1, true, Math.PI - 0.95, 1.9), Object.assign(flat(POWDER), { side: THREE.BackSide }));
	cove.position.set(0, 3, 0);
	cove.name = 'Dev_Cove';
	g.add(cove);
	const walls = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 6, 64, 1, true), Object.assign(flat(WARM_WHITE), { side: THREE.BackSide }));
	walls.position.set(0, 3, 0);
	g.add(walls);
	return g;
}

export function startDevScene(globals, frameHooks, options) {
	const started = performance.now();
	const { scene, camera, renderer, controls } = globals;
	const q = (options.params && options.params.query) || {};
	const art = q.art || 'L0';
	const look = q.look || 'seat';
	const notes = [];
	const launch = scene.getObjectByName('UI_LaunchPanel');
	if (launch) launch.visible = false;
	applyRoomStockLights(scene.getObjectByName('Light_Key'), scene.getObjectByName('Light_Hemisphere'));
	const ride = art === 'ride';
	setBioLightPreset(ride ? 'inside' : 'room');
	// dev boot may have no fog; the route always has the one THREE.Fog (render)
	if (!scene.fog) {
		scene.fog = new THREE.Fog(0xffffff, 60, 120);
		notes.push('dev: THREE.Fog created');
	}
	try {
		applyEnvironment(scene, LEVEL_ENVIRONMENT[ride ? 'L4' : art === 'L1' ? 'L1' : art === 'L2' ? 'L2' : 'L0']);
	} catch (e) {
		notes.push(`environment: ${e.message}`);
	}
	const xrRoom = q.room === 'xr';
	if (!ride && !xrRoom) scene.background = new THREE.Color(WARM_WHITE);

	const root = new THREE.Group();
	root.name = 'Dev_U02Art';
	scene.add(root);
	const cockpit = scene.getObjectByName('Cockpit_Root');
	// the pod replaces the capsule's cheeks and hoop on the u02 route (xr)
	const showPod = art === 'pod' || ride || q.pod === '1';
	if (cockpit) {
		const frame = cockpit.getObjectByName('Cockpit_Frame');
		if (frame && showPod) frame.visible = false;
		if (!showPod && art !== 'L0') cockpit.visible = q.cockpit === '1';
	}
	let pod = null;
	if (showPod) {
		pod = createPodHull();
		root.add(pod.group);
	}

	const flow = createBodyFlow();
	const fixedT = q.t !== undefined && Number.isFinite(Number(q.t)) ? Number(q.t) : null;
	const period = 60 / 70;
	let t = fixedT === null ? 0 : fixedT;
	const state = { sinceBeat: 0, period, frozen: q.calm === '1' };
	frameHooks.push((delta) => {
		if (fixedT === null) t += delta;
		state.sinceBeat = ((t % period) + period) % period;
		if (!state.frozen) heartBeatAmounts(state.sinceBeat, period, HEART_PHASE.value);
		flow.update(fixedT === null ? delta : 0.0001, state);
	});

	let body = null;
	let wall = null;
	let levels = null;
	let heartNum = null;
	if (ride) {
		wall = createRideWall();
		root.add(wall.group);
	} else if (!xrRoom) {
		const room = devRoom();
		root.add(room);
		if (art !== 'L0' && art !== 'pod') {
			// L1 / L2: the studio cove only (the room falls away), V.3.3; the
			// fog colour = the backdrop, as on the route (the far tree fades
			// into the fog colour, heart-model.js band 7)
			room.children.forEach((c) => (c.visible = c.name === 'Dev_Cove'));
			scene.background = new THREE.Color(POWDER);
			if (scene.fog) scene.fog.color.setHex(POWDER);
		}
	}
	const plinth = new THREE.Mesh(new THREE.CylinderGeometry(BODY.plinthRadiusM, BODY.plinthRadiusM, BODY.plinthM, 48), new THREE.MeshStandardMaterial({ color: PLINTH_CHALK, roughness: 0.9 }));
	plinth.name = 'Dev_Plinth';

	const ready = ride
		? Promise.resolve(true).then(() => (setView(), true))
		: createBody({ twigs: q.twigs !== '0' })
				.then((b) => {
					body = b;
					heartNum = b.heartNumbers();
					levels = placeLevels(heartNum);
					const lvName = art === 'L1' || art === 'L2' ? art : 'L0';
					const tr = levels.levels[lvName];
					if (xrRoom) {
						// xr's room places Body_Root by its own solver and calls the
						// body's level hook (no interactions on the art sheet)
						const room = createU02Room({ interactions: { registerTarget() {}, unregisterTarget() {} }, cockpit: null, body: b.group, heart: heartNum });
						root.add(room.root);
						room.setLevel(lvName);
						notes.push(`room=xr: xr placement ok ${room.solved.ok}`);
					} else {
						b.group.position.fromArray(tr.position);
						b.group.scale.setScalar(tr.factor);
						root.add(b.group);
					}
					b.setLevel(lvName);
					if (q.shell === '0') b.skin.visible = false;
					if (lvName === 'L0' && !xrRoom) {
						plinth.position.set(0, BODY.plinthM / 2, -BODY.D);
						root.add(plinth);
					}
					const ladState = LAD_STATES[q.lad || (lvName === 'L2' ? 'today' : 'healthy')] || LAD_STATES.healthy;
					b.setLad({ narrowing: ladState.narrowing, plug: ladState.plug, beyond: ladState.plug ? 0 : 1 });
					flow.setLevel(lvName);
					setView();
					return true;
				})
				.catch((err) => {
					notes.push(`load failed: ${err.message}`);
					console.error(err);
					return false;
				});

	function setView() {
		let target = new THREE.Vector3(0, 1.0, -2);
		let fov = 72;
		let pos = E.clone();
		if (body && heartNum) {
			body.group.updateWorldMatrix(true, false);
			const h = body.group.localToWorld(new THREE.Vector3().fromArray(heartNum.centre));
			if (art === 'L0') {
				target = new THREE.Vector3(0, E.y - Math.tan(5 * DEG) * 2, -2);
				fov = 74;
				if (look === 'close') {
					pos = h.clone().add(new THREE.Vector3(0, 0.02, 0.55));
					target = h;
					fov = 30;
				}
			} else if (art === 'L1') {
				target = h.clone().add(new THREE.Vector3(0, -0.15, 0));
				fov = 70;
			} else if (art === 'L2') {
				target = h;
				fov = 56;
				if (look === 'close') {
					const s = body.group.localToWorld(new THREE.Vector3().fromArray(heartNum.spot));
					pos = s.clone().add(new THREE.Vector3(0.0, 0.05, 0.9));
					target = s;
					fov = 34;
				}
			} else if (art === 'pod') {
				target = new THREE.Vector3(0, 1.2, -2);
				fov = 96;
			}
		}
		if (ride) {
			target = new THREE.Vector3(0, 0.6, -4);
			fov = 96;
		}
		camera.position.copy(pos);
		camera.fov = Number(q.fov) || fov;
		camera.near = 0.02;
		camera.updateProjectionMatrix();
		camera.lookAt(target);
		if (controls && controls.target) {
			controls.target.copy(target);
			controls.update();
		}
	}
	setView();

	return {
		ready,
		report: () => {
			const info = renderer.info;
			const programs = (info.programs || []).map((p) => p.name);
			return {
				name: 'u02-art',
				art,
				look,
				body: body ? body.stats() : null,
				heart: heartNum,
				levels: levels ? { ok: levels.ok, rows: levels.rows, transforms: levels.levels } : null,
				flow: flow.report(),
				pod: pod ? pod.stats() : null,
				rideWall: wall ? wall.stats : null,
				lastFrame: { calls: info.render.calls, triangles: info.render.triangles, textures: info.memory.textures },
				programs: { total: programs.length, list: programs },
				buildMs: Math.round(performance.now() - started),
				notes,
			};
		},
	};
}
