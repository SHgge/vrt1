/**
 * @file Dev-only camera presets and look overrides (owner: qa-verifier).
 *
 * Loaded only through `./boot.js` when a dev URL parameter is present.
 *
 * Two kinds of preset:
 *   - `subjects` + `dir`: the camera is placed along `dir` (world vector
 *     from the subject towards the camera) at the distance where the
 *     world `Box3` of the named objects fills `fill` of the frame. Nothing
 *     is hard-coded, so these keep working when the model changes.
 *   - `pos` + `target`: fixed world-space pose (student's-eye views).
 *
 * World facts: the student sits at the origin and looks towards -Z;
 * +X is the student's right; y = 0 is the floor. Seated eye height is
 * 1.10-1.35 m (AGENTS.md), 1.20 by default.
 */

import * as THREE from 'three';

const UP_Y = [0, 1, 0];
/** Top-down views cannot use +Y as "up": forward (-Z) is the top of the
 *  image instead. */
const UP_NEG_Z = [0, 0, -1];

export const VIEWS = {
	// What the student sees: three seated eye heights, wide field of view.
	seat: { pos: [0, 1.2, 0], target: [0, 1.1, -1.25], fov: 80 },
	'seat-low': { pos: [0, 1.1, 0], target: [0, 1.1, -1.25], fov: 80 },
	'seat-high': { pos: [0, 1.35, 0], target: [0, 1.1, -1.25], fov: 80 },
	// The cockpit from outside.
	hero: {
		subjects: ['Cockpit_Root'],
		dir: [0.75, 0.42, 1],
		fov: 35,
		fill: 0.95,
	},
	front: { subjects: ['Cockpit_Root'], dir: [0, 0.1, -1], fov: 35, fill: 0.9 },
	side: { subjects: ['Cockpit_Root'], dir: [1, 0.1, 0], fov: 35, fill: 0.9 },
	top: {
		subjects: ['Cockpit_Root'],
		dir: [0, 1, 0],
		fov: 35,
		up: UP_NEG_Z,
		fill: 0.95,
	},
	console: {
		subjects: ['Cockpit_Console'],
		dir: [0.5, 0.6, 1],
		fov: 35,
		fill: 0.7,
	},
};

export const VIEW_SETS = {
	seat: ['seat', 'seat-low', 'seat-high'],
	cockpit: ['hero', 'front', 'side', 'top', 'console'],
};

const _box = new THREE.Box3();
const _partBox = new THREE.Box3();
const _corner = new THREE.Vector3();

function round(n, digits = 4) {
	const f = Math.pow(10, digits);
	return Math.round(n * f) / f;
}

/** World Box3 of the first object with each name (scene-wide lookup). */
function boxOfNames(scene, names) {
	_box.makeEmpty();
	const missing = [];
	for (const name of names) {
		const obj = scene.getObjectByName(name);
		if (!obj) {
			missing.push(name);
			continue;
		}
		_partBox.setFromObject(obj);
		if (!_partBox.isEmpty()) _box.union(_partBox);
	}
	return { box: _box, missing };
}

/**
 * Camera position that makes `box` fill `fill` of the frame when looking
 * along -dir at the box centre.
 */
function frameBox(box, dirArr, upArr, fovDeg, aspect, fill) {
	const centre = box.getCenter(new THREE.Vector3());
	const dir = new THREE.Vector3().fromArray(dirArr).normalize();
	const up = new THREE.Vector3().fromArray(upArr);
	const fwd = dir.clone().negate();
	const right = new THREE.Vector3().crossVectors(fwd, up).normalize();
	const camUp = new THREE.Vector3().crossVectors(right, fwd).normalize();

	const tanV = Math.tan((fovDeg * Math.PI) / 360) * fill;
	const tanH = Math.tan((fovDeg * Math.PI) / 360) * aspect * fill;
	let dist = 0;
	for (let i = 0; i < 8; i++) {
		_corner
			.set(
				i & 1 ? box.max.x : box.min.x,
				i & 2 ? box.max.y : box.min.y,
				i & 4 ? box.max.z : box.min.z,
			)
			.sub(centre);
		const x = Math.abs(_corner.dot(right));
		const y = Math.abs(_corner.dot(camUp));
		const z = _corner.dot(dir); // > 0: corner is nearer to the camera
		dist = Math.max(dist, z + x / tanH, z + y / tanV);
	}
	return { pos: centre.clone().addScaledVector(dir, dist), target: centre };
}

function dirFromAngles(azDeg, elDeg) {
	const az = (azDeg * Math.PI) / 180;
	const el = (elDeg * Math.PI) / 180;
	return [
		Math.sin(az) * Math.cos(el),
		Math.sin(el),
		Math.cos(az) * Math.cos(el),
	];
}

/**
 * Applies `view=` / `part=` (plus `az`, `el`, `fov`) to the desktop camera.
 *
 * @returns {object|null} what was applied (for the `[SHOT_READY]` line),
 *   or `null` when neither `view` nor `part` was requested.
 */
export function applyDebugView(globals, params) {
	const { scene, camera, controls } = globals;
	if (!params.view && !params.part) return null;

	scene.updateMatrixWorld(true);

	let preset;
	let name;
	if (params.part) {
		name = `part:${params.part}`;
		preset = {
			subjects: [params.part],
			dir: [0.7, 0.45, 1],
			fov: 30,
			fill: 0.8,
		};
	} else {
		name = params.view;
		preset = VIEWS[params.view];
		if (!preset) {
			return {
				name,
				error: `unknown view "${params.view}"`,
				known: Object.keys(VIEWS),
			};
		}
	}

	const fov = Number.isFinite(params.fov) ? params.fov : preset.fov;
	let up = preset.up || UP_Y;
	let pos;
	let target;
	let missing = [];

	if (preset.subjects) {
		const found = boxOfNames(scene, preset.subjects);
		missing = found.missing;
		if (found.box.isEmpty()) {
			return {
				name,
				error: `no object named ${preset.subjects.join(', ')} in the scene`,
			};
		}
		let dir = preset.dir;
		if (Number.isFinite(params.az) || Number.isFinite(params.el)) {
			const el = Number.isFinite(params.el) ? params.el : 20;
			dir = dirFromAngles(Number.isFinite(params.az) ? params.az : 35, el);
			up = Math.abs(el) > 85 ? UP_NEG_Z : UP_Y;
		}
		const framed = frameBox(
			found.box,
			dir,
			up,
			fov,
			camera.aspect,
			preset.fill || 0.86,
		);
		pos = framed.pos;
		target = framed.target;
	} else {
		pos = new THREE.Vector3().fromArray(preset.pos);
		target = new THREE.Vector3().fromArray(preset.target);
	}

	const parent = camera.parent;
	const localPos = pos.clone();
	if (parent) {
		parent.updateWorldMatrix(true, false);
		parent.worldToLocal(localPos);
	}
	camera.position.copy(localPos);
	camera.up.fromArray(up);
	camera.fov = fov;
	camera.near = 0.01;
	camera.updateProjectionMatrix();
	camera.lookAt(target); // Object3D.lookAt takes a WORLD-space target
	camera.updateMatrixWorld(true);

	if (controls && controls.target) {
		// OrbitControls would otherwise pull the camera back to its own
		// target on the next update.
		const localTarget = target.clone();
		if (parent) parent.worldToLocal(localTarget);
		controls.target.copy(localTarget);
		controls.enabled = !params.shot;
	}

	const applied = {
		name,
		fov: round(fov, 2),
		pos: pos.toArray().map((n) => round(n)),
		target: target.toArray().map((n) => round(n)),
	};
	if (missing.length) applied.missing = missing;
	return applied;
}

/**
 * `clay=1`: one neutral grey material on every lit mesh, so form and
 * proportion can be judged without colour or texture. Unlit transparent
 * helpers (UI panels) and custom shaders are left alone.
 *
 * @returns {number} how many meshes were overridden
 */
export function applyClay(scene) {
	const clay = new THREE.MeshStandardMaterial({
		color: 0x9a9a9a,
		roughness: 0.75,
		metalness: 0.0,
	});
	clay.name = 'DevClay';
	let count = 0;
	scene.traverse((obj) => {
		if (!obj.isMesh || !obj.material) return;
		const first = Array.isArray(obj.material) ? obj.material[0] : obj.material;
		if (!first) return;
		if (first.isMeshBasicMaterial && first.transparent) return;
		if (first.isShaderMaterial || first.isSpriteMaterial) return;
		obj.material = clay;
		count++;
	});
	return count;
}

const TONE_MAPPINGS = {
	none: THREE.NoToneMapping,
	aces: THREE.ACESFilmicToneMapping,
	agx: THREE.AgXToneMapping,
	neutral: THREE.NeutralToneMapping,
};

/** `tone=` / `exposure=`. Returns what was applied, or `null`. */
export function applyTone(renderer, params) {
	let applied = null;
	if (params.tone !== undefined) {
		const mapping = TONE_MAPPINGS[params.tone];
		if (mapping === undefined) {
			return {
				error: `unknown tone "${params.tone}"`,
				known: Object.keys(TONE_MAPPINGS),
			};
		}
		renderer.toneMapping = mapping;
		applied = { tone: params.tone };
	}
	if (Number.isFinite(params.exposure)) {
		renderer.toneMappingExposure = params.exposure;
		applied = applied || {};
		applied.exposure = params.exposure;
	}
	return applied;
}
