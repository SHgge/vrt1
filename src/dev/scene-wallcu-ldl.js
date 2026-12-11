/**
 * @file `?dev=wallcu-ldl` - the wall close-up's particles (owner:
 * hemodynamics-sim-engineer; T-009, D-052). Dev only (contract:
 * src/dev/scene-blank.js); the panel numbers are for the tester, not student
 * text. The close-up is the art's (src/bio/wall-closeup.js) placed as the
 * art's dev view places it (xr's D-049 section place, yaw 0, pivot at
 * WALL_CENTRE_Y); route V's level is xr's to wire.
 *
 * Options (params.query):
 *   age=<years>   the drawn age (default 15; 12..25)
 *   run=1         play the proposed close-up hold live from `age` to 25 at
 *                 rate=<years/s> (default WALL_LDL.holdYearsPerSecond)
 *   calm=<s>      in a live run: Calm view this many seconds after the start
 *   ctilt=<deg>   tilt towards the student (default xr's SECTION_V31.tilt)
 *   look=close    the lining's cut edge nearer (cx=<m> along the front edge,
 *                 default the crossing furthest along; pick=new the newest)
 *   gather=art    leave the droplets on the art's own schedule
 *   seye=<m>      eye height; seed=<n>
 *   lining=<0..1> V4 step 1 state (setLiningState; default 1)
 *   white=1       V4 step 3: the art's close-up white cell posed by the sim
 *                 (closeup-white.js), rolling at once; press=<s> presses it
 *                 that many seconds after it stops (none: it waits); wskip=1
 *                 places it in the wall
 */
import * as THREE from 'three';

import { LEVEL_ENVIRONMENT, applyEnvironment } from '../render/environment.js';
import { WALL_CENTRE_Y, createCloseupWhiteCell, createWallCloseUp } from '../bio/wall-closeup.js';
import { WALL_LDL, WALL_LDL_PHASE, createWallCloseUpLdl } from '../sim/wall-ldl.js';
import { applyRoomStockLights, setBioLightPreset } from '../bio/lighting.js';
import { SECTION_V31 } from '../core/u02-layout.js';
import { createCloseupWhite } from '../sim/closeup-white.js';

const DEG = Math.PI / 180;
const E = new THREE.Vector3(0, 1.2, 0);

export function startDevScene(globals, frameHooks, options) {
	const started = performance.now();
	const { scene, camera, controls } = globals;
	const q = (options.params && options.params.query) || {};
	const notes = [];
	const launch = scene.getObjectByName('UI_LaunchPanel');
	if (launch) launch.visible = false;
	applyRoomStockLights(scene.getObjectByName('Light_Key'), scene.getObjectByName('Light_Hemisphere'));
	setBioLightPreset('room');
	if (!scene.fog) scene.fog = new THREE.Fog(0xffffff, 60, 120);
	try {
		if (LEVEL_ENVIRONMENT.L3) applyEnvironment(scene, LEVEL_ENVIRONMENT.L3);
	} catch (e) {
		notes.push(`environment: ${e.message}`);
	}
	// the slate stage of L3 (D-048), nothing of the boot room
	scene.background = new THREE.Color(0x1d2733);
	scene.fog.color.setHex(0x1d2733);
	scene.fog.near = 60;
	scene.fog.far = 120;
	for (const c of scene.children) if (!c.isLight && !c.isCamera) c.visible = false;

	const age0 = q.age !== undefined ? Math.min(25, Math.max(12, Number(q.age))) : 15;
	const cu = createWallCloseUp({ age: age0 });
	const ldl = createWallCloseUpLdl(cu, { distance: SECTION_V31.R, seed: q.seed !== undefined ? Number(q.seed) : undefined, gather: q.gather === 'art' ? 'art' : 'sim' });
	if (q.lining !== undefined) ldl.setLiningState(Number(q.lining));
	// V4 step 3: the art's cell posed by the sim.
	let white = null;
	let pressAt = null;
	if (q.white === '1') {
		white = createCloseupWhite(cu, { cell: createCloseupWhiteCell(cu) });
		white.start();
		if (q.wskip === '1') white.skip();
		if (q.press !== undefined) pressAt = Number(q.press);
	}
	const tilt = q.ctilt !== undefined ? Number(q.ctilt) : SECTION_V31.tilt;
	const pivot = new THREE.Group();
	pivot.name = 'Dev_WallCU_LDL_Pivot';
	pivot.position.set(0, E.y + SECTION_V31.R * Math.sin(SECTION_V31.elev * DEG), -SECTION_V31.R * Math.cos(SECTION_V31.elev * DEG));
	pivot.rotation.x = (SECTION_V31.elev + tilt) * DEG;
	cu.group.position.y = -WALL_CENTRE_Y;
	pivot.add(cu.group);
	scene.add(pivot);

	const run = q.run === '1';
	const rate = Number(q.rate) > 0 ? Number(q.rate) : WALL_LDL.holdYearsPerSecond;
	const calmAt = q.calm !== undefined ? Number(q.calm) : null;
	let age = age0;
	let t = 0;
	ldl.update(age, true);
	let waited = 0;
	frameHooks.push((delta) => {
		if (white) {
			white.update(delta);
			if (white.state.name === 'ARRESTED' && pressAt !== null && (waited += delta) >= pressAt) white.press();
		}
		if (!run) return;
		t += delta;
		if (calmAt !== null && t >= calmAt) ldl.setCalm(true);
		if (ldl.state.calm) return; // Calm view: the hold stops, nothing moves
		age = Math.min(25, age + rate * Math.min(delta, 0.1));
		ldl.update(age);
	});

	// the camera: from E at the pivot; look=close at the newest crossing
	let pos = E.clone();
	if (q.seye) pos.y = Number(q.seye);
	pivot.updateWorldMatrix(true, true);
	let target = pivot.getWorldPosition(new THREE.Vector3());
	let fov = 60;
	if (q.look === 'close') {
		let cx = Number(q.cx);
		if (!Number.isFinite(cx)) {
			// the crossing furthest along (inside the cell or leaving it);
			// pick=new: the newest (just settled on the surface)
			cx = 0;
			const rec = {};
			const sign = q.pick === 'new' ? 1 : -1;
			let best = -Infinity;
			for (let i = 0; i < ldl.count; i++) {
				ldl.particleAt(i, age, rec);
				if (rec.phase === WALL_LDL_PHASE.cross && sign * ldl.data.entry[i] > best) {
					best = sign * ldl.data.entry[i];
					cx = rec.x;
				}
			}
		}
		const nrm = new THREE.Vector3(0, 0, 1).applyQuaternion(pivot.quaternion);
		target = cu.group.localToWorld(new THREE.Vector3(cx, -0.02, 0));
		pos = target.clone().addScaledVector(nrm, 0.45).add(new THREE.Vector3(0, 0.12, 0));
		fov = 30;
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

	return {
		ready: Promise.resolve(true),
		report: () => ({
			name: 'wallcu-ldl',
			age: Math.round(age * 1000) / 1000,
			run,
			rate,
			tilt,
			ldl: ldl.status(),
			white: white ? { state: white.state.name, label: white.state.labelKey, pose: Object.fromEntries(Object.entries(white.pose).map(([k, v]) => [k, typeof v === 'number' ? Math.round(v * 1e4) / 1e4 : v])), rollSeconds: white.rollSeconds } : null,
			spans: ldl.spans.map((s) => `${s.from}-${s.to}: ${s.count}`),
			closeUp: cu.stats(),
			mesh: ldl.mesh ? { name: ldl.mesh.name, count: ldl.mesh.count, triangles: (ldl.mesh.geometry.index ? ldl.mesh.geometry.index.count : ldl.mesh.geometry.attributes.position.count) / 3 } : null,
			sinceStartMs: Math.round(performance.now() - started),
			notes,
		}),
	};
}
