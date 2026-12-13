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
 *   warmtest=1  self-test of the warm-up registry (src/render/warmup.js):
 *           registers every top-level child of the scene and one DETACHED
 *           hidden mesh `Render_WarmTest` (a Lambert material, swapped to a
 *           Phong one by `userData.warmMaterials`) before the late pass;
 *           the report then shows both programs compiled before the
 *           session and the registered roots drawn in the warm frames.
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
	getSessionStartedAt,
	getWarmReport,
	isSessionWarm,
	registerWarmObjects,
	warmObjects,
} from '../render/warmup.js';
import { createCpuTimer, heapUsed } from './probes.js';
import { getTier, setTier } from '../render/tier.js';
import {
	measureGeometryInUse,
	measureResident,
	texturesByGlObject,
} from '../render/ledger.js';

import { BUDGET } from '../render/budget.js';
import { frameRateResult } from '../render/rate.js';
import { getFogAmount } from '../render/fog.js';
import { getFoveation } from '../render/foveation.js';
import { getGovernorState } from '../render/governor.js';
import { worldFadePhase } from '../core/fade.js';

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

/** What the window's draws actually used (PERF_BUDGET D.3 "in use"):
 *  every program passed to useProgram and every texture bound. Set.add of
 *  an object already in the set allocates nothing. */
const programsUsed = new Set();
const texturesBound = new Set();
/** Geometry drawn in the window (D.5 "geometry in use", D-016): each
 *  geometry with the first object that drew it. Map.has before set: no
 *  allocation once a geometry is known. */
const geometriesDrawn = new Map();

/** Records the geometry of every draw the renderer issues while counting.
 *  An instanced mesh with count 0 or an empty draw range issues no draw. */
function wrapRenderer(renderer) {
	const direct = renderer.renderBufferDirect;
	renderer.renderBufferDirect = function wrappedRenderBufferDirect(
		camera,
		scene,
		geometry,
		material,
		object,
		group,
	) {
		if (
			counting &&
			geometry &&
			!geometriesDrawn.has(geometry) &&
			!(object && object.isInstancedMesh && object.count === 0) &&
			geometry.drawRange.count !== 0
		)
			geometriesDrawn.set(geometry, object);
		return direct.call(this, camera, scene, geometry, material, object, group);
	};
}

/** Texture bound per unit (uploads go to the active unit's binding). */
const MAX_UNITS = 64;
const boundPerUnit = new Array(MAX_UNITS).fill(null);
let activeUnit = 0;
let unit0 = 0;

/** Upload events of the window (UI-39 / E.5 rules 6-7): preallocated ring;
 *  each event: frame index, ms into the window, bytes, the GL texture, and
 *  whether the frame was a forbidden one (fade start, governor step). */
const EVENT_MAX = 64;
const eventFrame = new Float64Array(EVENT_MAX);
const eventMs = new Float64Array(EVENT_MAX);
const eventBytes = new Float64Array(EVENT_MAX);
const eventForbidden = new Uint8Array(EVENT_MAX);
const eventTexture = new Array(EVENT_MAX).fill(null);
let eventCount = 0;
/** Uploads pending in this frame (moved into the ring by rollFrame). */
const pendingTexture = new Array(8).fill(null);
const pendingBytes = new Float64Array(8);
let pendingCount = 0;

function bytesOfSource(source) {
	if (!source) return 0;
	const w = source.videoWidth || source.naturalWidth || source.width || 0;
	const h = source.videoHeight || source.naturalHeight || source.height || 0;
	return w * h * 4;
}

function wrapGl(gl) {
	unit0 = gl.TEXTURE0;
	const wrap = (name, slotCalls, slotBytes, bytes) => {
		const original = gl[name];
		if (typeof original !== 'function') return;
		gl[name] = function wrappedGl(...args) {
			if (counting) {
				frameCount[slotCalls]++;
				if (slotBytes >= 0) {
					const n = bytes(args);
					frameCount[slotBytes] += n;
					// A texture upload: remember which texture (event list).
					if (slotCalls === 0 && pendingCount < pendingTexture.length) {
						pendingTexture[pendingCount] = boundPerUnit[activeUnit];
						pendingBytes[pendingCount] = n;
						pendingCount++;
					}
				}
			}
			return original.apply(this, args);
		};
	};
	const useProgram = gl.useProgram;
	gl.useProgram = function wrappedUseProgram(program) {
		if (counting && program) programsUsed.add(program);
		return useProgram.call(this, program);
	};
	const activeTexture = gl.activeTexture;
	gl.activeTexture = function wrappedActiveTexture(unit) {
		activeUnit = Math.min(MAX_UNITS - 1, Math.max(0, unit - unit0));
		return activeTexture.call(this, unit);
	};
	const bindTexture = gl.bindTexture;
	gl.bindTexture = function wrappedBindTexture(target, texture) {
		boundPerUnit[activeUnit] = texture;
		if (counting && texture) texturesBound.add(texture);
		return bindTexture.call(this, target, texture);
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

/**
 * @param {number} frame index of the frame whose render made the counts
 * @param {number} ms time of that frame into the window
 * @param {boolean} forbidden that frame started a fade or stepped the governor
 */
function rollFrame(frame, ms, forbidden) {
	for (let i = 0; i < pendingCount; i++) {
		if (eventCount < EVENT_MAX) {
			eventFrame[eventCount] = frame;
			eventMs[eventCount] = ms;
			eventBytes[eventCount] = pendingBytes[i];
			eventForbidden[eventCount] = forbidden ? 1 : 0;
			eventTexture[eventCount] = pendingTexture[i];
		}
		eventCount++;
		pendingTexture[i] = null;
	}
	pendingCount = 0;
	for (let i = 0; i < 5; i++) {
		totalCount[i] += frameCount[i];
		if (frameCount[i] > maxCount[i]) maxCount[i] = frameCount[i];
		frameCount[i] = 0;
	}
}

/** Frames with at least one texture upload. */
function countUploadFrames(events) {
	const frames = new Set();
	for (const e of events) frames.add(e.frame);
	return frames.size;
}

/** The upload events of the window, with names (end of the window only). */
function uploadEvents(byGl) {
	const out = [];
	const n = Math.min(eventCount, EVENT_MAX);
	for (let i = 0; i < n; i++) {
		const t = eventTexture[i] && byGl.get(eventTexture[i]);
		out.push({
			frame: eventFrame[i],
			ms: Math.round(eventMs[i]),
			bytes: eventBytes[i],
			forbiddenFrame: eventForbidden[i] === 1,
			texture: t
				? `${t.name || '(unnamed)'} [${t.user ? `${t.user.object || '?'} / ${t.user.material || '?'}` : '?'}] ${t.size ? t.size.join('x') : '?'}`
				: eventTexture[i]
					? 'a texture outside the scene graph'
					: 'unknown (no binding seen)',
			owner: t ? t.owner : null,
			sameAsPrevious:
				i > 0 &&
				eventTexture[i] !== null &&
				eventTexture[i] === eventTexture[i - 1] &&
				eventFrame[i] - eventFrame[i - 1] <= 1,
		});
	}
	return out;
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
		// Instanced draws come in two forms: InstancedMesh (count, matrices)
		// and a Mesh on an InstancedBufferGeometry whose vertex shader places
		// each instance (the flowing cells of src/sim: instanceCount).
		const geometry = object.geometry;
		const shaderPlaced =
			!object.isInstancedMesh &&
			!!geometry &&
			!!geometry.isInstancedBufferGeometry;
		if (!object.isInstancedMesh && !shaderPlaced) return;
		const name = object.name || '';
		let capacity = 0;
		if (shaderPlaced) {
			for (const key in geometry.attributes) {
				const a = geometry.attributes[key];
				if (a.isInstancedBufferAttribute)
					capacity = Math.max(capacity, a.count);
			}
		} else capacity = object.instanceMatrix.count;
		const count = shaderPlaced
			? Math.min(
					Number.isFinite(geometry.instanceCount)
						? geometry.instanceCount
						: capacity,
					capacity,
				)
			: object.count;
		out.instancedMeshes.push({
			name,
			count,
			capacity,
			placedBy: shaderPlaced ? 'shader' : 'matrices',
		});
		if (object.userData && object.userData.cpuDriven)
			out.cpuDrivenInstances += count;
		if (/^Cell_/.test(name) && !NOT_FLOWING.test(name)) {
			if (PLATELET.test(name)) out.flowing.platelets += count;
			else if (RED.test(name)) out.flowing.red += count;
			else if (WHITE.test(name)) out.flowing.white += count;
		}
		if (shaderPlaced) return; // no matrices to test (sim's own audits)
		for (let i = 0; i < count; i++) {
			object.getMatrixAt(i, m);
			if (Math.abs(m.determinant()) < 1e-12) out.zeroScaleInstances++;
		}
	});
	return out;
}


// ── Update 01 (T-007 Wave C, qa-verifier; render review U01 section 8) ──

const U01_NAME = /^(Room_|Model_|Heart_|Lens_|U01_)/;

function underU01(o, root) {
	for (let x = o; x; x = x.parent) if (x === root || U01_NAME.test(x.name || '')) return true;
	return false;
}

/** Material of every mesh of the scene (no-material-swap: compared at the
 *  end of the window). */
function materialSnapshot(scene) {
	const m = new Map();
	scene.traverse((o) => {
		if (o.isMesh) m.set(o, o.material);
	});
	return m;
}

/**
 * The checks of the render review's section 8 that a state can show:
 * programs only the room's objects use, the two hearts sharing one
 * program / geometry / phase, fog amounts of the room's materials,
 * material swaps in the window, clipping and stencil. Null without the room.
 */
function u01Report(globals, renderer, scene, matsAtStart) {
	const R = globals.lesson && globals.lesson.u01room;
	if (!R) return null;
	const props = renderer.properties;
	const progUse = new Map(); // program -> { u01, other, materials }
	const fogOff = [];
	const fogNot1 = [];
	let roomMaterials = 0;
	const stencilWrites = [];
	const clipMaterials = [];
	scene.traverse((o) => {
		if (!o.isMesh) return;
		const u01 = underU01(o, R.root);
		const ms = Array.isArray(o.material) ? o.material : [o.material];
		for (const mat of ms) {
			if (!mat) continue;
			if (mat.stencilWrite) stencilWrites.push(o.name || o.type);
			if (mat.clippingPlanes && mat.clippingPlanes.length) clipMaterials.push(o.name || o.type);
			const pr = props.get(mat).currentProgram;
			if (pr) {
				let e = progUse.get(pr);
				if (!e) progUse.set(pr, (e = { u01: 0, other: 0, materials: new Set() }));
				if (u01) e.u01++;
				else e.other++;
				if (e.materials.size < 4) e.materials.add(`${o.name || o.type}/${mat.name || mat.type}`);
			}
			if (u01 && o.name !== 'Veil_FullFade') {
				roomMaterials++;
				const a = getFogAmount(mat);
				if (mat.fog !== true) fogOff.push(`${o.name || o.type}/${mat.name || mat.type}`);
				else if (a !== 1) fogNot1.push(`${o.name || o.type}/${mat.name || mat.type}=${a}`);
			}
		}
	});
	const unique = [];
	for (const [pr, e] of progUse) if (e.u01 && !e.other) unique.push({ program: pr.name || '?', id: pr.id, materials: [...e.materials] });
	const H = R.heartModels;
	const ph = props.get(H.patient.material).currentProgram;
	const hh = props.get(H.healthy.material).currentProgram;
	const swaps = [];
	const added = [];
	if (matsAtStart) {
		scene.traverse((o) => {
			if (!o.isMesh) return;
			if (!matsAtStart.has(o)) {
				if (added.length < 8) added.push(o.name || o.type);
			} else if (matsAtStart.get(o) !== o.material && swaps.length < 12) swaps.push(o.name || o.type);
		});
	}
	const gl = renderer.getContext();
	const attrs = gl.getContextAttributes ? gl.getContextAttributes() : {};
	return {
		roomState: R.report(),
		uniquePrograms: unique,
		heartShared: {
			geometry: H.patient.mesh.geometry === H.healthy.mesh.geometry,
			program: !!ph && ph === hh,
			phase: H.patient.material.uniforms.uPhase === H.healthy.material.uniforms.uPhase,
			material: H.patient.material === H.healthy.material,
		},
		fog: { roomMaterials, fogOff: [...new Set(fogOff)].slice(0, 40), fogNot1: [...new Set(fogNot1)].slice(0, 40) },
		materialSwaps: swaps,
		meshesAddedInWindow: added,
		clipping: { localClippingEnabled: !!renderer.localClippingEnabled, rendererPlanes: (renderer.clippingPlanes || []).length, materials: clipMaterials.slice(0, 8) },
		stencil: { contextStencil: !!attrs.stencil, materialsWriting: stencilWrites.slice(0, 8) },
	};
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
	let secs = num(q.secs, DEFAULT_SECS);
	let settleMs = num(q.settle, DEFAULT_SETTLE_S) * 1000;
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
	// A dev scene is built AFTER the boot warm-up (src/index.js): warm it
	// now, before the session, as the student path warms every scene at
	// boot (PERF_BUDGET E.3; src/render/warmup.js `warmObjects`). For the
	// lesson itself (`of=play` or no `of`) this pass finds nothing new.
	let lateWarm = null;
	if (q.warmtest === '1') {
		const test = new THREE.Mesh(
			new THREE.BoxGeometry(0.1, 0.1, 0.1),
			new THREE.MeshLambertMaterial({ color: 0x808080 }),
		);
		test.name = 'Render_WarmTest';
		test.visible = false;
		test.userData.warmMaterials = [new THREE.MeshPhongMaterial({ color: 0x808080 })];
		registerWarmObjects(
			scene.children.filter((o) => !o.isCamera && o.name !== 'Player'),
		);
		registerWarmObjects(test);
		notes.push('warmtest: scene children and Render_WarmTest registered');
	}
	try {
		lateWarm = await warmObjects(null, { renderer, scene, camera });
	} catch (err) {
		notes.push(`late warm pass failed: ${err && err.message ? err.message : err}`);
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
				// A preset returns true / false, or { ok, window: { settle,
				// secs }, note } for a state that lasts only a few seconds
				// (QA m-19: S2-lapse is a 6 s age run): the window is then
				// clamped so that it lies inside the state.
				const res = await preset();
				stateReached = !!(res && typeof res === 'object' ? res.ok : res);
				stateNote = stateReached ? 'preset applied' : 'preset returned false';
				if (stateReached && res && typeof res === 'object' && res.window) {
					const w = res.window;
					if (Number.isFinite(w.settle)) settleMs = Math.min(settleMs, w.settle * 1000);
					if (Number.isFinite(w.secs)) secs = Math.min(secs, w.secs);
					stateNote += `; window held inside the state: settle ${settleMs / 1000} s, ${secs} s measured${res.note ? ` (${res.note})` : ''}`;
				}
			} catch (err) {
				stateNote = `preset failed: ${err && err.message ? err.message : err}`;
			}
		}
	}

	wrapGl(renderer.getContext());
	wrapRenderer(renderer);
	// E.1: nothing may be fetched after the session starts. The default
	// buffer (250 entries) could drop late entries: make room first.
	try {
		performance.setResourceTimingBufferSize(4000);
	} catch {
		notes.push('resource timing buffer could not be enlarged');
	}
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
	let matsAtStart = null;
	// Forbidden frames for uploads (UI-39 / E.5 rule 6): a frame in which a
	// world fade started or the governor stepped. The counts a hook reads
	// belong to the PREVIOUS frame's render, so the flag is carried one hook.
	let lastFadePhase = 'idle';
	let lastSteps = 0;
	let prevForbidden = false;
	const governorState = getGovernorState();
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
		matsAtStart = materialSnapshot(scene);
		frameCount.fill(0);
		totalCount.fill(0);
		maxCount.fill(0);
		programsUsed.clear();
		texturesBound.clear();
		geometriesDrawn.clear();
		eventCount = 0;
		pendingCount = 0;
		lastFadePhase = worldFadePhase();
		lastSteps = governorState.stepsTaken || 0;
		prevForbidden = false;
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
		rollFrame(render[6] - 1, lastNow - windowStart, prevForbidden);
		// Is THIS frame (whose render follows this hook) a forbidden one?
		const fadePhase = worldFadePhase();
		const steps = governorState.stepsTaken || 0;
		prevForbidden =
			(lastFadePhase === 'idle' && fadePhase !== 'idle') || steps !== lastSteps;
		lastFadePhase = fadePhase;
		lastSteps = steps;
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
		// In use in the window (D.3): programs passed to useProgram, textures
		// bound by the window's draws, summed with the ledger's bytes.
		const byGl = texturesByGlObject(renderer, scene);
		const used = { bytes: 0, count: 0, outsideGraph: 0, byOwner: {}, list: [] };
		for (const glTexture of texturesBound) {
			const t = byGl.get(glTexture);
			if (!t) {
				used.outsideGraph++;
				continue;
			}
			used.bytes += t.bytes;
			used.count++;
			used.byOwner[t.owner] = (used.byOwner[t.owner] || 0) + t.bytes;
			used.list.push({
				name: t.name,
				user: t.user
					? `${t.user.object || '?'} / ${t.user.material || '?'}`
					: '',
				owner: t.owner,
				size: t.size,
				mib: round(t.bytes / 1048576),
			});
		}
		used.list.sort((a, b) => b.mib - a.mib);
		for (const owner in used.byOwner)
			used.byOwner[owner] = round(used.byOwner[owner] / 1048576);
		const geometryInUse = measureGeometryInUse(geometriesDrawn);
		const usedPrograms = [];
		for (const program of info.programs)
			if (programsUsed.has(program.program))
				usedPrograms.push(program.name || program.type || '?');
		const events = uploadEvents(byGl);
		// E.1: every resource whose fetch started after the session began
		// (the dev report route excepted: it is the read-out channel itself).
		const sessionAt = getSessionStartedAt();
		const lateFetches = [];
		if (sessionAt >= 0)
			for (const entry of performance.getEntriesByType('resource'))
				if (
					entry.startTime >= sessionAt &&
					!/__device-report/.test(entry.name) &&
					!/^(data|blob):/.test(entry.name)
				)
					lateFetches.push({
						url: entry.name.replace(location.origin, ''),
						startMs: Math.round(entry.startTime - sessionAt),
						bytes: entry.transferSize || entry.encodedBodySize || 0,
					});
		// Every script chunk the page fetched (E.1: the preview chunk must
		// stay off the student path; tools/perf.sh names it).
		const chunksFetched = [];
		for (const entry of performance.getEntriesByType('resource'))
			if (/\.js(\?|$)/.test(entry.name))
				chunksFetched.push(entry.name.replace(location.origin, '').replace(/^.*\//, ''));
		const report = {
			schema: 2,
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
				usedInWindow: usedPrograms.length,
				usedNames: usedPrograms,
				usedOutsideList: programsUsed.size - usedPrograms.length,
			},
			texturesInUse: {
				mib: round(used.bytes / 1048576),
				count: used.count,
				outsideGraph: used.outsideGraph,
				byOwner: used.byOwner,
				list: used.list.slice(0, 40),
			},
			geometryInUse,
			network: {
				sessionStartedAt: sessionAt >= 0 ? Math.round(sessionAt) : null,
				fetchesAfterSessionStart: lateFetches,
			},
			counts: {
				textures: [texturesStart, info.memory.textures],
				geometries: [geometriesStart, info.memory.geometries],
			},
			warm: {
				boot: getWarmReport(),
				late: lateWarm,
				session: checkWarmState(renderer),
			},
			chunksFetched,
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
				textureEvents: events,
				textureEventsDropped: Math.max(0, eventCount - EVENT_MAX),
				textureUploadFrames: countUploadFrames(events),
				textureInForbiddenFrames: events.filter((e) => e.forbiddenFrame).length,
				textureSameTextureConsecutive: events.filter((e) => e.sameAsPrevious)
					.length,
				textureBytesLargest: events.reduce((m, e) => Math.max(m, e.bytes), 0),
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
			u01: u01Report(globals, renderer, scene, matsAtStart),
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
