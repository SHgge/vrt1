/**
 * @file Budget probe dev scene (owner: quest-render-engineer; read by
 * tools/perf.sh). Dev-only: loaded by `?dev=budget`, never in the student
 * build's main chunk.
 *
 * URL: `?shot=1&xr=1&dev=budget[&of=<scene>][&state=<id>][&tier=p100|p50|p25]
 *       [&secs=<n>][&settle=<s>]`
 *   of      another dev scene to measure (`src/dev/scene-<of>.js`); it is
 *           started exactly as src/dev/boot.js would start it. Without
 *           `of` the page itself (the shell / the student scene) is measured.
 *   state   a budget state of PERF_BUDGET D.5 (`S1-work`, ...). The scene
 *           named by `of` puts the page into it: its returned object may
 *           hold `perfStates: { '<id>': async () => boolean }`. Default
 *           `shell` (no preset; reported as INFO by tools/perf.sh).
 *   tier    sets the population tier before the scene is built.
 *   secs    measured seconds (default 20), after `settle` seconds (3) and,
 *           in a session, after the in-session warm-up (E.3 step 7).
 *
 * Prints ONE console line `[PERF] <json>` when the window ends: the
 * counts of PERF_BUDGET G.6 (per frame: the values renderer.info holds
 * after the previous frame's render, i.e. both eye passes in a session).
 * Frame milliseconds are the desktop's and a TREND only; frame time on
 * the headset is measured by `?fps=1` and the sweep, never here.
 *
 * The frame hook allocates nothing (counters in typed arrays).
 */
import * as THREE from 'three';

import {
	checkWarmState,
	getInputSourceLog,
	getWarmReport,
	isSessionWarm,
} from '../render/warmup.js';
import { createCpuTimer, heapUsed } from './probes.js';
import { getTier, setTier } from '../render/tier.js';

import { BUDGET } from '../render/budget.js';
import { frameRateResult } from '../render/rate.js';
import { getFoveation } from '../render/foveation.js';
import { getGovernorState } from '../render/governor.js';
import { measureResident } from '../render/ledger.js';

const DEFAULT_SECS = 20;
const DEFAULT_SETTLE_S = 3;
const RING = 8192;
const FULLVIEW_DEG = 60;
const SESSION_WAIT_MS = 20000;

function num(value, fallback) {
	const n = Number(value);
	return value !== undefined && value !== '' && Number.isFinite(n)
		? n
		: fallback;
}

function round(n, d = 2) {
	const f = Math.pow(10, d);
	return Math.round(n * f) / f;
}

// ── GL upload counters ─────────────────────────────────────────────────

/** [texCalls, texBytes, bufCalls, bufBytes, texAllocCalls] this frame. */
const frameCount = new Float64Array(5);
const totalCount = new Float64Array(5);
const maxCount = new Float64Array(5);
let counting = false;

function bytesOfSource(source) {
	if (!source) return 0;
	const w = source.videoWidth || source.naturalWidth || source.width || 0;
	const h = source.videoHeight || source.naturalHeight || source.height || 0;
	return w * h * 4;
}

function wrapGl(gl) {
	const wrap = (name, slotCalls, slotBytes, bytes) => {
		const original = gl[name];
		if (typeof original !== 'function') return;
		gl[name] = function wrappedGl(...args) {
			if (counting) {
				frameCount[slotCalls]++;
				if (slotBytes >= 0) frameCount[slotBytes] += bytes(args);
			}
			return original.apply(this, args);
		};
	};
	const texImage = (a) =>
		a.length >= 9 ? (a[3] || 0) * (a[4] || 0) * 4 : bytesOfSource(a[5]);
	const texSub = (a) =>
		a.length >= 9 ? (a[4] || 0) * (a[5] || 0) * 4 : bytesOfSource(a[6]);
	wrap('texImage2D', 0, 1, texImage);
	wrap('texSubImage2D', 0, 1, texSub);
	wrap('texImage3D', 0, 1, (a) => (a[3] || 0) * (a[4] || 0) * (a[5] || 1) * 4);
	wrap(
		'texSubImage3D',
		0,
		1,
		(a) => (a[5] || 0) * (a[6] || 0) * (a[7] || 1) * 4,
	);
	wrap('compressedTexImage2D', 0, 1, (a) => (a[6] ? a[6].byteLength || 0 : 0));
	wrap('texStorage2D', 4, -1, null);
	wrap('texStorage3D', 4, -1, null);
	wrap('bufferData', 2, 3, (a) =>
		typeof a[1] === 'number' ? a[1] : a[1] ? a[1].byteLength || 0 : 0,
	);
	wrap('bufferSubData', 2, 3, (a) => {
		const data = a[2];
		if (!data) return 0;
		const bpe = data.BYTES_PER_ELEMENT || 1;
		if (a.length >= 5 && a[4]) return a[4] * bpe;
		return (data.byteLength || 0) - (a[3] || 0) * bpe;
	});
}

function rollFrame() {
	for (let i = 0; i < 5; i++) {
		totalCount[i] += frameCount[i];
		if (frameCount[i] > maxCount[i]) maxCount[i] = frameCount[i];
		frameCount[i] = 0;
	}
}

// ── Scene walk (end of the window only) ─────────────────────────────────

function worldVisible(object) {
	for (let o = object; o; o = o.parent) if (!o.visible) return false;
	return true;
}

const RED = /red|rbc|erythro/i;
const PLATELET = /platelet|thrombo/i;
const WHITE = /white|leuk|neutro|mono|lymph|wbc/i;
const NOT_FLOWING = /activ|clot|trap|shell|density|still|picture/i;

/**
 * How wide a blended mesh is from the eye, in degrees, by its SMALLER
 * cross dimension (a long thin ray is not a full-view layer; a sheet or a
 * shell around the head is): the second-largest extent of its local
 * bounding box (times the world scale) seen from the nearest point of its
 * bounding sphere. 180 when the eye is inside the box.
 */
function coverDegrees(object, eye, sphere, local, scale) {
	const geometry = object.geometry;
	if (!geometry.boundingBox) geometry.computeBoundingBox();
	if (!geometry.boundingSphere) geometry.computeBoundingSphere();
	local.copy(eye);
	object.worldToLocal(local);
	if (geometry.boundingBox.containsPoint(local)) return 180;
	object.getWorldScale(scale);
	const box = geometry.boundingBox;
	const e = [
		(box.max.x - box.min.x) * Math.abs(scale.x),
		(box.max.y - box.min.y) * Math.abs(scale.y),
		(box.max.z - box.min.z) * Math.abs(scale.z),
	].sort((a, b) => a - b);
	sphere.copy(geometry.boundingSphere).applyMatrix4(object.matrixWorld);
	const d = Math.max(0.01, sphere.center.distanceTo(eye) - sphere.radius);
	return (2 * Math.atan(e[1] / 2 / d) * 180) / Math.PI;
}

function walkScene(scene, camera) {
	const out = {
		instancedMeshes: [],
		flowing: { red: 0, platelets: 0, white: 0 },
		cpuDrivenInstances: 0,
		zeroScaleInstances: 0,
		lights: [],
		shadowCasters: 0,
		transmissionMaterials: 0,
		transparentFullView: [],
		meshes: 0,
	};
	const eye = new THREE.Vector3();
	camera.getWorldPosition(eye);
	const sphere = new THREE.Sphere();
	const local = new THREE.Vector3();
	const scale = new THREE.Vector3();
	const m = new THREE.Matrix4();
	scene.traverse((object) => {
		if (object.isLight) {
			out.lights.push({
				name: object.name,
				type: object.type,
				visible: worldVisible(object),
			});
			if (object.castShadow) out.shadowCasters++;
		}
		if (!object.isMesh && !object.isPoints && !object.isLine) return;
		if (!worldVisible(object)) return;
		out.meshes++;
		const materials = Array.isArray(object.material)
			? object.material
			: [object.material];
		for (const material of materials) {
			if (!material) continue;
			if (material.transmission > 0) out.transmissionMaterials++;
			if (material.transparent && object.isMesh && object.geometry) {
				const deg = coverDegrees(object, eye, sphere, local, scale);
				if (deg > FULLVIEW_DEG)
					out.transparentFullView.push({
						name: object.name,
						deg: round(deg, 1),
					});
			}
		}
		if (!object.isInstancedMesh) return;
		const count = object.count;
		const name = object.name || '';
		out.instancedMeshes.push({
			name,
			count,
			capacity: object.instanceMatrix.count,
		});
		if (object.userData && object.userData.cpuDriven)
			out.cpuDrivenInstances += count;
		if (/^Cell_/.test(name) && !NOT_FLOWING.test(name)) {
			if (PLATELET.test(name)) out.flowing.platelets += count;
			else if (RED.test(name)) out.flowing.red += count;
			else if (WHITE.test(name)) out.flowing.white += count;
		}
		for (let i = 0; i < count; i++) {
			object.getMatrixAt(i, m);
			if (Math.abs(m.determinant()) < 1e-12) out.zeroScaleInstances++;
		}
	});
	return out;
}

// ── The scene ───────────────────────────────────────────────────────────

/**
 * @param {object} globals
 * @param {Array<(delta: number) => void>} frameHooks
 * @param {{ params: object, hello: Promise<unknown> | null }} options
 */
export async function startDevScene(globals, frameHooks, options) {
	const { renderer, scene, camera } = globals;
	const q = options.params.query || {};
	const secs = num(q.secs, DEFAULT_SECS);
	const settleMs = num(q.settle, DEFAULT_SETTLE_S) * 1000;
	const stateId = q.state || 'shell';
	const notes = [];
	if (q.tier) {
		try {
			setTier(q.tier, 'perf probe');
		} catch (err) {
			notes.push(err.message);
		}
	}

	let inner = null;
	if (q.of) {
		if (!/^[a-z0-9-]+$/.test(q.of) || q.of === 'budget' || q.of === 'sweep') {
			notes.push(`of=${q.of}: not a measurable dev scene`);
		} else {
			try {
				const mod = await import(
					/* webpackChunkName: "dev-scene-[request]" */ `./scene-${q.of}.js`
				);
				inner = (await mod.startDevScene(globals, frameHooks, options)) || {};
				if (inner.ready && !(await inner.ready))
					notes.push(`of=${q.of}: not built`);
			} catch (err) {
				notes.push(`of=${q.of}: ${err && err.message ? err.message : err}`);
			}
		}
	}
	const states = ['shell'];
	if (inner && inner.perfStates)
		for (const id of Object.keys(inner.perfStates)) states.push(id);

	let stateReached = stateId === 'shell';
	let stateNote = stateReached ? 'no preset (the page as loaded)' : '';
	if (!stateReached) {
		const preset = inner && inner.perfStates && inner.perfStates[stateId];
		if (!preset)
			stateNote = `no preset "${stateId}" (offered: ${states.join(', ')})`;
		else {
			try {
				stateReached = !!(await preset());
				stateNote = stateReached ? 'preset applied' : 'preset returned false';
			} catch (err) {
				stateNote = `preset failed: ${err && err.message ? err.message : err}`;
			}
		}
	}

	wrapGl(renderer.getContext());
	const targets = new Set();
	const setRenderTarget = renderer.setRenderTarget;
	renderer.setRenderTarget = function wrappedSetRenderTarget(target, ...rest) {
		if (counting && target && !target.isXRRenderTarget) targets.add(target);
		return setRenderTarget.call(this, target, ...rest);
	};
	const cpu = createCpuTimer(renderer, RING);
	const intervals = new Float32Array(RING);
	const info = renderer.info;
	const render = new Float64Array(8); // callsMax, callsMin, triMax, triMin, linesMax, pointsMax, frames, intervals
	let phase = 'wait';
	let phaseAt = performance.now();
	let lastNow = -1;
	let programsStart = 0;
	let programsMax = 0;
	let programsMin = 0;
	let texturesStart = 0;
	let geometriesStart = 0;
	let heapStart = -1;
	let windowStart = 0;
	let measuredSessionWarm = false;
	let resolveDone;
	const done = new Promise((resolve) => (resolveDone = resolve));

	function begin(now) {
		phase = 'measure';
		windowStart = now;
		render[0] = 0;
		render[1] = Infinity;
		render[2] = 0;
		render[3] = Infinity;
		render[4] = 0;
		render[5] = 0;
		render[6] = 0;
		render[7] = 0;
		programsStart = programsMax = programsMin = info.programs.length;
		texturesStart = info.memory.textures;
		geometriesStart = info.memory.geometries;
		heapStart = heapUsed();
		frameCount.fill(0);
		totalCount.fill(0);
		maxCount.fill(0);
		counting = true;
		cpu.start();
	}

	frameHooks.push(() => {
		const now = performance.now();
		cpu.hookStart(now);
		if (phase === 'wait') {
			const needSession = !!options.params.xr;
			const ready =
				!needSession || (renderer.xr.isPresenting && isSessionWarm());
			if (ready) {
				measuredSessionWarm = needSession;
				phase = 'settle';
				phaseAt = now;
			} else if (now - phaseAt > SESSION_WAIT_MS) {
				notes.push('no warm XR session within 20 s: measured without one');
				phase = 'settle';
				phaseAt = now;
			}
			return;
		}
		if (phase === 'settle') {
			if (now - phaseAt >= settleMs) begin(now);
			lastNow = now;
			return;
		}
		if (phase !== 'measure') return;
		// renderer.info now holds the previous frame (both eye passes).
		const r = info.render;
		if (r.calls > render[0]) render[0] = r.calls;
		if (r.calls < render[1]) render[1] = r.calls;
		if (r.triangles > render[2]) render[2] = r.triangles;
		if (r.triangles < render[3]) render[3] = r.triangles;
		if (r.lines > render[4]) render[4] = r.lines;
		if (r.points > render[5]) render[5] = r.points;
		render[6]++;
		const p = info.programs.length;
		if (p > programsMax) programsMax = p;
		if (p < programsMin) programsMin = p;
		rollFrame();
		if (lastNow >= 0 && render[7] < RING)
			intervals[render[7]++] = now - lastNow;
		lastNow = now;
		if (now - windowStart >= secs * 1000) {
			phase = 'done';
			counting = false;
			cpu.stop();
			resolveDone(now);
		}
	});

	done.then((end) => {
		const n = render[7];
		const sorted = Array.from(intervals.subarray(0, n)).sort((a, b) => a - b);
		const mean = n ? sorted.reduce((s, v) => s + v, 0) / n : 0;
		const heapEnd = heapUsed();
		const minutes = (end - windowStart) / 60000;
		const resident = measureResident(scene);
		const walk = walkScene(scene, camera);
		const frames = render[6] || 1;
		const report = {
			schema: 1,
			page: location.search,
			of: q.of || null,
			state: stateId,
			stateReached,
			stateNote,
			statesOffered: states,
			tier: getTier(),
			presenting: renderer.xr.isPresenting,
			sessionWarmBeforeWindow: measuredSessionWarm,
			emulator: !!window.xrdevice,
			windowS: round((end - windowStart) / 1000, 1),
			frames: render[6],
			render: {
				callsMax: render[0],
				callsMin: render[1] === Infinity ? 0 : render[1],
				trianglesMax: render[2],
				trianglesMin: render[3] === Infinity ? 0 : render[3],
				linesMax: render[4],
				pointsMax: render[5],
			},
			programs: {
				start: programsStart,
				end: info.programs.length,
				min: programsMin,
				max: programsMax,
				changed:
					programsMin !== programsMax || programsStart !== info.programs.length,
				names: info.programs.map((pr) => pr.name || pr.type || '?'),
			},
			counts: {
				textures: [texturesStart, info.memory.textures],
				geometries: [geometriesStart, info.memory.geometries],
			},
			warm: { boot: getWarmReport(), session: checkWarmState(renderer) },
			ledger: resident,
			instances: {
				meshes: walk.instancedMeshes,
				flowing: walk.flowing,
				cpuDriven: walk.cpuDrivenInstances,
				zeroScaleInsideCount: walk.zeroScaleInstances,
			},
			uploads: {
				texturePerFrameMax: maxCount[0],
				textureBytesPerFrameMax: maxCount[1],
				textureTotal: totalCount[0],
				bufferPerFrameMax: maxCount[2],
				bufferBytesPerFrameMax: maxCount[3],
				bufferBytesPerFrameMean: round(totalCount[3] / frames, 1),
				textureAllocations: totalCount[4],
			},
			renderTargetsInWindow: targets.size,
			features: {
				shadowMapEnabled: renderer.shadowMap.enabled,
				shadowCasters: walk.shadowCasters,
				lights: walk.lights,
				environment: !!scene.environment,
				transmissionMaterials: walk.transmissionMaterials,
				logarithmicDepthBuffer: !!renderer.capabilities.logarithmicDepthBuffer,
				toneMapping: renderer.toneMapping,
				outputColorSpace: renderer.outputColorSpace,
				fog: scene.fog
					? scene.fog.type || (scene.fog.isFogExp2 ? 'FogExp2' : 'Fog')
					: null,
				background: scene.background
					? scene.background.isColor
						? `#${scene.background.getHexString()}`
						: 'texture'
					: null,
				transparentFullView: walk.transparentFullView,
				foveation: getFoveation(),
				frameRate: frameRateResult(),
				maxAnisotropy: renderer.capabilities.getMaxAnisotropy(),
			},
			heap: {
				startBytes: heapStart,
				endBytes: heapEnd,
				growthKbPerMin:
					heapStart > 0 && heapEnd > 0 && minutes > 0
						? round((heapEnd - heapStart) / 1024 / minutes, 1)
						: null,
				forcedCollection: false,
			},
			desktopTrend: {
				note: 'desktop milliseconds: a trend against an earlier run on the same Mac, never a budget figure',
				intervalMeanMs: round(mean, 2),
				intervalP95Ms: n
					? round(sorted[Math.min(n - 1, Math.ceil(0.95 * n) - 1)], 2)
					: null,
				intervalMaxMs: n ? round(sorted[n - 1], 2) : null,
				cpu: cpu.summary(),
			},
			governor: { ...getGovernorState() },
			inputSources: getInputSourceLog(),
			budgetModule: BUDGET,
			notes,
		};
		console.log(`[PERF] ${JSON.stringify(report)}`);
	});

	return {
		ready: Promise.resolve(true),
		report: () => ({
			name: 'budget',
			of: q.of || null,
			state: stateId,
			stateReached,
			phase,
			secs,
		}),
	};
}
