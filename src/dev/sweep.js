/**
 * @file Dev-only instance sweep, `?dev=sweep` (owner: quest-render-engineer;
 * experiments E-R3-02 and E-R3-03; specification: docs/agent/PERF_BUDGET.md
 * parts G.2-G.4; task T-003 step 4). In the lazy dev chunk; it runs only
 * with `dev=sweep` in the URL.
 *
 * What it is: the Phase 0 shell (cockpit, launch panel, controllers) plus a
 * STAND-IN population - placeholder discs with exactly 288 / 80 / 12
 * triangles, a placeholder wall, a stand-in shader - shown in timed stages
 * (2 s settle + 15 s measured). After every stage one cumulative report of
 * kind `sweep` goes to the Mac (`bash tools/device-report.sh --kind sweep`
 * prints it and derives the budget numbers of G.4). Nothing here is lesson
 * art, and nothing a student sees: every word on its panel is dev text.
 *
 * Coordinates: the seat faces -Z; the stream runs along X (`s` = x);
 * `p` = distance from the "eye line" (the line through the design eye,
 * y = 1.2 m, parallel to X). The wall is the plane y = 0.
 *
 * Rules kept here:
 *   - Everything is built, uploaded and compiled BEFORE the session button
 *     is shown (src/dev/params.js hides it until `ready`).
 *   - Buffers are allocated once for k = 3; a stage only sets `count`,
 *     `visible`, a material and the foveation level.
 *   - The stage loop allocates nothing per frame and uploads nothing in a
 *     stage (group E's instance buffer excepted: that is what it measures).
 *     The panel and the page text are redrawn only between stages.
 *   - The frame hook is guarded (`guardHook`): an exception ends the sweep,
 *     never the session, and an error report is sent.
 */
import * as THREE from 'three';

import {
	SAMPLER_CAPACITY,
	captureConsole,
	collectSnapshot,
	createFrameSampler,
	createOutbox,
	createSettle,
	guardHook,
	identity,
	postErrorReport,
	windowFlags,
} from './xr-info.js';
import {
	collectBoot,
	collectMemory,
	contextLossOf,
	createCpuTimer,
	heapUsed,
	markBoot,
} from './probes.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// ── Constants of the specification (G.2) ───────────────────────────────

const SETTLE_MS = 2000;
const MEASURE_S = 15;
/** Design eye above the wall plane, and the radius nothing may enter. */
const EYE_Y = 1.2;
const KEEP_OUT = 0.75;
const DISC_RADIUS = 0.078;
const DISC_HALF = 0.025;
const K_MAX = 3;
/** Speed along the stream: 0.2 m/s at 3 m above the wall, linear. */
const SPEED_PER_M = 0.2 / 3;
const FOG_NEAR = 1;
const FOG_FAR = 20;
const BACKGROUND = 0x0b1016;
/** Pose tolerances in degrees (the mark: G.2; forward: chosen here). */
const MARK_TOLERANCE = 10;
const FORWARD_TOLERANCE = 20;
/** Every stage starts only after the head has been within its start cone
 *  for POSE_HOLD_MS (the mark: its tolerance; forward: half the validity
 *  cone), or after POSE_WAIT_MAX_MS (the stage then runs and is judged). */
const FORWARD_START = 10;
const POSE_HOLD_MS = 1000;
const POSE_WAIT_MAX_MS = 30000;
const MARK = [0, 0.004, -0.4];
/** The ring every "forward" stage asks the owner to look at: on the seat's
 *  forward axis at the design eye height, drawn over the cells. Green
 *  inside FORWARD_START, amber inside FORWARD_TOLERANCE, red outside. */
const TARGET = [0, EYE_Y, -4];
const TARGET_COLOURS = [0x4cff7a, 0xffd24a, 0xff6677];
/** In-session warm-up: frames drawn with every object un-culled before the
 *  first stage (PERF_BUDGET E.3 step 7). */
const WARM_FRAMES = 3;
const RATE_WAIT_MS = 3000;
const STORAGE_KEY = 'sweep.kFail';
const K_REF_DEFAULT = 1.5;

/**
 * The three detail tiers. `around` x `rings.length` x 2 = triangles;
 * closed meshes, so vertices = triangles / 2 + 2 (146 / 42 / 8).
 * `rings`: [radius, height] in units of the disc radius and half
 * thickness, top to bottom; `pole`: height of the two centre vertices.
 * `half` and `radius`: the region |s| <= half, p <= radius, outside the
 * region of the tier before.
 */
const TIERS = [
	{
		name: 'Near',
		triangles: 288,
		base: 250,
		half: 3,
		radius: 3,
		around: 24,
		pole: 0.55,
		rings: [
			[0.4, 0.75],
			[0.78, 1],
			[1, 0.4],
			[1, -0.4],
			[0.78, -1],
			[0.4, -0.75],
		],
		renderOrder: 10,
	},
	{
		name: 'Mid',
		triangles: 80,
		base: 1200,
		half: 8,
		radius: 8,
		around: 10,
		pole: 0.8,
		rings: [
			[0.62, 1],
			[1, 0.45],
			[1, -0.45],
			[0.62, -1],
		],
		renderOrder: 30,
	},
	{
		name: 'Far',
		triangles: 12,
		base: 4000,
		half: 20,
		radius: 20,
		around: 6,
		pole: 1,
		rings: [[1, 0]],
		renderOrder: 40,
	},
];

/** Stage C5: the viewport scale asked of both views in every frame. */
const VIEWPORT_SCALE = 0.8;

const stage = (id, k, change) => ({
	id,
	group: id[0],
	k,
	groups: 1,
	foveation: 0.5,
	shade: 'full',
	vs: 'full',
	pose: 'forward',
	viewportScale: 1,
	extraDraws: 0,
	cpuInstances: 0,
	shell: 'none',
	...change,
});

const RUN_1 = [
	stage('A0', 0),
	stage('A1', 0.25),
	stage('A2', 0.5),
	stage('A3', 0.8),
	stage('A4', 1),
	stage('A5', 1.25),
	stage('A6', 1.5),
	stage('A7', 1.8),
	stage('A8', 2.4),
	stage('A9', 3),
	stage('B1', 'kFail', { groups: 2 }),
	stage('B2', 'kFail', { pose: 'mark' }),
	stage('G', 1),
];
const TIERS_ONLY = ['A3', 'A5', 'A7'];
const RUN_2 = [
	stage('R0', 'kRef'),
	stage('C1', 'kRef', { foveation: 0 }),
	stage('C2', 'kRef', { foveation: 1 }),
	stage('C3', 'kRef', { shade: 'flat' }),
	stage('C4', 'kRef', { vs: 'lite' }),
	stage('R1', 0.5),
	stage('D1', 0.5, { extraDraws: 100 }),
	stage('D2', 0.5, { extraDraws: 200 }),
	stage('E1', 0.5, { cpuInstances: 300 }),
	stage('E2', 0.5, { cpuInstances: 1000 }),
	stage('F1', 0, { shell: 'full' }),
	stage('F2', 0, { shell: 'reduced' }),
	// Last: the headset kept the 0.8 of C5 for every later stage of the
	// first headset run (M4, defect S-1). It is undone now, and checked.
	stage('C5', 'kRef', { viewportScale: VIEWPORT_SCALE }),
];
const MAX_DRAWS = 200;
const MAX_HEROES = 1000;
/** True-density shells (budget D.2): discs on the 288 and the 80 mesh,
 *  platelet and white-cell stand-ins; `window` in degrees (half angles). */
const SHELLS = {
	full: { hi: 310, lo: 930, platelets: 62, white: 2, window: null },
	reduced: { hi: 158, lo: 474, platelets: 32, white: 1, window: [70, 50] },
};
const SHELL_INNER = 0.75;
const SHELL_OUTER = 1.11;

// ── Small helpers ──────────────────────────────────────────────────────

const NA = 'unavailable';
const DEG = 180 / Math.PI;

function round(n, digits = 2) {
	const f = Math.pow(10, digits);
	return Math.round(n * f) / f;
}

function errorText(err) {
	return err && err.message ? err.message : String(err);
}

/** Deterministic random numbers (mulberry32): the same scene every run. */
function randomFrom(seed) {
	let a = seed >>> 0;
	return function next() {
		a = (a + 0x6d2b79f5) >>> 0;
		let t = a;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

const pause = () => new Promise((resolve) => setTimeout(resolve, 0));

// ── Geometry ───────────────────────────────────────────────────────────

/**
 * A closed solid of revolution about Y: a pole, `rings.length` rings of
 * `around` vertices, a pole. Triangles = 2 x around x rings.length.
 * Attributes: position, normal (smooth), aThick (0 at the axis, 1 at the
 * rim; the stand-in for the thickness tint).
 */
function discGeometry(around, rings, pole, radius, half) {
	const count = around * rings.length + 2;
	const positions = new Float32Array(count * 3);
	const thick = new Float32Array(count);
	positions[1] = pole * half;
	let v = 1;
	for (const [r, h] of rings) {
		for (let i = 0; i < around; i++, v++) {
			const angle = (i / around) * 2 * Math.PI;
			positions[v * 3] = Math.cos(angle) * r * radius;
			positions[v * 3 + 1] = h * half;
			positions[v * 3 + 2] = Math.sin(angle) * r * radius;
			thick[v] = r;
		}
	}
	const bottom = v;
	positions[bottom * 3 + 1] = -pole * half;

	const indices = [];
	const at = (ring, i) => 1 + ring * around + (i % around);
	for (let i = 0; i < around; i++) indices.push(0, at(0, i + 1), at(0, i));
	for (let ring = 0; ring + 1 < rings.length; ring++) {
		for (let i = 0; i < around; i++) {
			const a = at(ring, i);
			const b = at(ring, i + 1);
			const c = at(ring + 1, i);
			const d = at(ring + 1, i + 1);
			indices.push(a, b, c, b, d, c);
		}
	}
	const last = rings.length - 1;
	for (let i = 0; i < around; i++)
		indices.push(bottom, at(last, i), at(last, i + 1));

	const geometry = new THREE.BufferGeometry();
	geometry.setIndex(new THREE.BufferAttribute(new Uint16Array(indices), 1));
	geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
	geometry.setAttribute('aThick', new THREE.BufferAttribute(thick, 1));
	geometry.computeVertexNormals();
	return geometry;
}

/**
 * A flat ring in the plane y = 0, facing +Y: 2 x around x across
 * triangles. (Built here because THREE.RingGeometry is not in the main
 * chunk, and this dev tool must not make that chunk grow.)
 */
function ringGeometry(inner, outer, around, across) {
	const row = around + 1;
	const positions = new Float32Array(row * (across + 1) * 3);
	const normals = new Float32Array(positions.length);
	for (let j = 0, v = 0; j <= across; j++) {
		const r = inner + ((outer - inner) * j) / across;
		for (let i = 0; i <= around; i++, v++) {
			const angle = (i / around) * 2 * Math.PI;
			positions[v * 3] = Math.cos(angle) * r;
			positions[v * 3 + 2] = Math.sin(angle) * r;
			normals[v * 3 + 1] = 1;
		}
	}
	const indices = new Uint16Array(around * across * 6);
	for (let j = 0, n = 0; j < across; j++) {
		for (let i = 0; i < around; i++) {
			const a = j * row + i;
			const c = a + row;
			indices[n++] = a;
			indices[n++] = a + 1;
			indices[n++] = c;
			indices[n++] = a + 1;
			indices[n++] = c + 1;
			indices[n++] = c;
		}
	}
	const geometry = new THREE.BufferGeometry();
	geometry.setIndex(new THREE.BufferAttribute(indices, 1));
	geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
	geometry.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
	return geometry;
}

/** The same vertices with a per-instance lane attribute of its own. */
function withLanes(base, lanes) {
	const geometry = new THREE.BufferGeometry();
	geometry.setIndex(base.index);
	for (const name of ['position', 'normal', 'aThick'])
		geometry.setAttribute(name, base.attributes[name]);
	geometry.setAttribute('aLane', new THREE.InstancedBufferAttribute(lanes, 4));
	return geometry;
}

const trianglesOf = (geometry) => geometry.index.count / 3;

// ── Shaders ────────────────────────────────────────────────────────────

/**
 * `vs=full` carries the arithmetic S1 H.2 lists for the real lane chunk:
 * one fract and one floor, a three-round 32-bit integer mix, two
 * sine-cosine pairs, a rotation of position and normal, a bend term, one
 * cosine (the hull height), two reads of a 64-entry uniform array with an
 * interpolation and one square root. `VS_LITE`: the instance transform and
 * the travel along s only. aLane = (laps per second, phase, region half
 * length S, inner gap g); S = 0 means "does not travel".
 */
const CELL_VERTEX = /* glsl */ `
attribute float aThick;
#ifdef USE_INSTANCING
attribute vec4 aLane;
#endif
uniform float uTravel;
uniform float uHull;
// The 64-entry narrowing table, packed as vec4[ 16 ] (budget D.3).
uniform vec4 uTable[16];
uniform vec3 uLamp;
varying vec3 vViewPosition;
varying vec3 vNormal;
varying vec3 vToLamp;
varying float vUp;
varying float vThick;
#ifdef NEAR_FADE
varying vec3 vWorld;
#endif

uint mixBits(uint x) {
	x ^= x >> 16; x *= 0x7feb352du;
	x ^= x >> 15; x *= 0x846ca68bu;
	x ^= x >> 16; x *= 0x9e3779b1u;
	return x ^ (x >> 15);
}

void main() {
	vec3 p = position;
	vec3 n = normal;
	vec4 world;
#ifdef USE_INSTANCING
	float moving = step(0.5, aLane.z);
	float span = aLane.z - aLane.w;
	float turn = aLane.y + aLane.x * uTravel;
	float lap = floor(turn);
	float u = fract(turn) * 2.0 * span;
	float s = u < span ? u - aLane.z : u - span + aLane.w;
	#ifndef VS_LITE
	uint h = mixBits(uint(gl_InstanceID) * 2654435761u + uint(lap));
	float h1 = float(h & 65535u) / 65535.0;
	float h2 = float(h >> 16) / 65535.0;
	float angle = 6.2831853 * h1 + moving * aLane.x * span * uTravel * 4.0;
	float sa = sin(angle);
	float ca = cos(angle);
	float azimuth = 6.2831853 * h2;
	vec3 axis = vec3(cos(azimuth) * 0.8, 0.6, sin(azimuth) * 0.8);
	float bend = 3.0 * (h1 - 0.5);
	n = normalize(vec3(n.x - 2.0 * bend * p.x * n.y, n.y, n.z));
	p.y += bend * p.x * p.x;
	p = p * ca + cross(axis, p) * sa + axis * dot(axis, p) * (1.0 - ca);
	n = n * ca + cross(axis, n) * sa + axis * dot(axis, n) * (1.0 - ca);
	float hull = uHull * (0.5 + 0.5 * cos(clamp(s, -3.1415927, 3.1415927)));
	float x = clamp(s / max(aLane.z, 1.0) * 0.5 + 0.5, 0.0, 1.0) * 62.999;
	int cell = int(x);
	int next = cell + 1;
	float t0 = uTable[cell >> 2][cell & 3];
	float t1 = uTable[next >> 2][next & 3];
	float squeeze = sqrt(mix(t0, t1, x - float(cell)));
	#endif
	world = instanceMatrix * vec4(p, 1.0);
	world.x += moving * (s - instanceMatrix[3].x);
	#ifndef VS_LITE
	world.y += moving * (hull + (squeeze - 1.0) * (instanceMatrix[3].y - ${EYE_Y.toFixed(1)}));
	world.z += moving * (squeeze - 1.0) * instanceMatrix[3].z;
	#endif
	n = mat3(instanceMatrix) * n;
#else
	world = vec4(p, 1.0);
#endif
	vec4 mv = modelViewMatrix * world;
	vViewPosition = mv.xyz;
	vNormal = normalMatrix * n;
	vToLamp = (viewMatrix * vec4(uLamp, 1.0)).xyz - mv.xyz;
	vUp = normalize(mat3(modelMatrix) * n).y;
	vThick = aThick;
#ifdef NEAR_FADE
	vWorld = (modelMatrix * world).xyz;
#endif
	gl_Position = projectionMatrix * mv;
}
`;

/**
 * `shade=full`: one lamp with range fall-off, hemisphere fill, wrap
 * diffuse, rim term, thickness tint from a per-vertex attribute, a
 * back-light term and radial linear fog. `SHADE_FLAT`: unlit, no fog.
 */
const CELL_FRAGMENT = /* glsl */ `
uniform vec3 uBase;
uniform vec3 uDeep;
uniform vec3 uLampColor;
uniform float uLampRange;
uniform vec3 uSky;
uniform vec3 uGround;
uniform vec3 uRim;
uniform vec3 uBack;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;
uniform vec3 uHead;
varying vec3 vViewPosition;
varying vec3 vNormal;
varying vec3 vToLamp;
varying float vUp;
varying float vThick;
#ifdef NEAR_FADE
varying vec3 vWorld;
#endif

void main() {
	vec3 albedo = mix(uDeep, uBase, vThick);
#ifdef SHADE_FLAT
	vec3 color = albedo;
#else
	vec3 N = normalize(vNormal);
	vec3 V = normalize(-vViewPosition);
	float distanceToLamp = length(vToLamp);
	vec3 L = vToLamp / distanceToLamp;
	float fall = clamp(1.0 - distanceToLamp / uLampRange, 0.0, 1.0);
	fall *= fall;
	float wrap = clamp((dot(N, L) + 0.4) / 1.4, 0.0, 1.0);
	vec3 fill = mix(uGround, uSky, 0.5 + 0.5 * vUp);
	float facing = 1.0 - clamp(dot(N, V), 0.0, 1.0);
	float rim = facing * facing * facing;
	float through = clamp(dot(V, -L), 0.0, 1.0);
	vec3 color = albedo * (uLampColor * wrap * fall + fill)
		+ uRim * rim * fall
		+ uBack * through * through * (1.0 - 0.6 * vThick) * fall;
	float fog = clamp((length(vViewPosition) - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
	color = mix(color, uFogColor, fog);
#endif
	float alpha = 1.0;
#ifdef NEAR_FADE
	// UI-07: the near cells fade out within 1 m of the live head; with
	// alphaToCoverage the alpha is a coverage mask, not a blend.
	alpha = smoothstep(${KEEP_OUT.toFixed(2)}, 1.0, distance(vWorld, uHead));
#endif
	gl_FragColor = vec4(color, alpha);
	#include <colorspace_fragment>
}
`;

const WALL_VERTEX = /* glsl */ `
uniform vec3 uLamp;
varying vec3 vViewPosition;
varying vec3 vToLamp;
varying vec3 vNormal;
varying vec2 vUv;
void main() {
	vec4 world = modelMatrix * vec4(position, 1.0);
	vec4 mv = viewMatrix * world;
	vViewPosition = mv.xyz;
	vToLamp = (viewMatrix * vec4(uLamp, 1.0)).xyz - mv.xyz;
	vNormal = normalMatrix * normal;
	vUv = world.xz * 0.25;
	gl_Position = projectionMatrix * mv;
}
`;

const WALL_FRAGMENT = /* glsl */ `
uniform sampler2D uMap;
uniform vec3 uLampColor;
uniform float uLampRange;
uniform vec3 uSky;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;
varying vec3 vViewPosition;
varying vec3 vToLamp;
varying vec3 vNormal;
varying vec2 vUv;
void main() {
	vec3 albedo = texture2D(uMap, vUv).rgb;
	float distanceToLamp = length(vToLamp);
	float fall = clamp(1.0 - distanceToLamp / uLampRange, 0.0, 1.0);
	float lit = clamp(dot(normalize(vNormal), vToLamp / distanceToLamp), 0.0, 1.0);
	vec3 color = albedo * (uLampColor * lit * fall * fall + uSky);
	float fog = clamp((length(vViewPosition) - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
	gl_FragColor = vec4(mix(color, uFogColor, fog), 1.0);
	#include <colorspace_fragment>
}
`;

// ── Scene ──────────────────────────────────────────────────────────────

/** The placeholder wall pattern: 1024 x 1024 RGBA, generated at load. */
function wallTexture(renderer) {
	const size = 1024;
	const data = new Uint8Array(size * size * 4);
	const random = randomFrom(7);
	for (let y = 0, i = 0; y < size; y++) {
		for (let x = 0; x < size; x++, i += 4) {
			// 8 x 16 cells, every second column shifted by half a cell.
			const cx = x / 128;
			const cy = y / 64 + (Math.floor(cx) & 1) * 0.5;
			const fx = Math.abs(cx - Math.floor(cx) - 0.5) * 2;
			const fy = Math.abs(cy - Math.floor(cy) - 0.5) * 2;
			const edge = Math.max(fx, fy);
			const shade =
				1 - 0.4 * edge * edge * edge * edge + (random() - 0.5) * 0.06;
			data[i] = 178 * shade;
			data[i + 1] = 104 * shade;
			data[i + 2] = 98 * shade;
			data[i + 3] = 255;
		}
	}
	const texture = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
	texture.colorSpace = THREE.SRGBColorSpace;
	texture.wrapS = THREE.RepeatWrapping;
	texture.wrapT = THREE.RepeatWrapping;
	texture.magFilter = THREE.LinearFilter;
	texture.minFilter = THREE.LinearMipmapLinearFilter;
	texture.generateMipmaps = true;
	texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
	texture.needsUpdate = true;
	return texture;
}

/**
 * Instances of one tier, uniformly random in its region from a fixed seed
 * and ordered by increasing p (lowering `count` removes the outermost).
 */
function placeTier(index, count) {
	const tier = TIERS[index];
	const inner = index > 0 ? TIERS[index - 1] : null;
	const random = randomFrom(1000 + index);
	const found = [];
	while (found.length < count) {
		const s = (random() * 2 - 1) * tier.half;
		const y = (random() * 2 - 1) * tier.radius;
		const z = (random() * 2 - 1) * tier.radius;
		const p = Math.hypot(y, z);
		// No lane passes within KEEP_OUT of the eye line, in any tier.
		if (p > tier.radius || p < KEEP_OUT) continue;
		// Above the wall plane, with room for the disc itself.
		if (y < -(EYE_Y - 0.1)) continue;
		if (inner && p <= inner.radius && Math.abs(s) < inner.half) continue;
		found.push({ s, y, z, p });
	}
	found.sort((a, b) => a.p - b.p);

	const matrices = new Float32Array(count * 16);
	const lanes = new Float32Array(count * 4);
	const back = new Uint8Array(count);
	const m = new THREE.Matrix4();
	const position = new THREE.Vector3();
	const quaternion = new THREE.Quaternion();
	const scale = new THREE.Vector3();
	for (let i = 0; i < count; i++) {
		const { s, y, z, p } = found[i];
		// A lane that crosses the inner region runs on both sides of it.
		const gap = inner && p <= inner.radius ? inner.half : 0;
		const span = tier.half - gap;
		const along = s < 0 || gap === 0 ? s + tier.half : span + s - gap;
		const speed = SPEED_PER_M * (y + EYE_Y);
		lanes[i * 4] = speed / (2 * span);
		lanes[i * 4 + 1] = along / (2 * span);
		lanes[i * 4 + 2] = tier.half;
		lanes[i * 4 + 3] = gap;
		back[i] = z > 0 ? 1 : 0;
		position.set(s, y + EYE_Y, z);
		randomQuaternion(quaternion, random);
		scale.setScalar(0.9 + 0.2 * random());
		m.compose(position, quaternion, scale).toArray(matrices, i * 16);
	}
	return { matrices, lanes, back };
}

function randomQuaternion(target, random) {
	const u = random();
	const v = random() * 2 * Math.PI;
	const w = random() * 2 * Math.PI;
	const a = Math.sqrt(1 - u);
	const b = Math.sqrt(u);
	return target.set(
		a * Math.sin(v),
		a * Math.cos(v),
		b * Math.sin(w),
		b * Math.cos(w),
	);
}

function instanced(name, geometry, material, matrices, renderOrder) {
	const count = matrices.length / 16;
	const mesh = new THREE.InstancedMesh(geometry, material, count);
	mesh.name = name;
	mesh.instanceMatrix.array.set(matrices);
	mesh.frustumCulled = false;
	mesh.matrixAutoUpdate = false;
	mesh.renderOrder = renderOrder;
	return mesh;
}

/**
 * Bounds of a tier's back group (z > 0) for the frustum test of stage B1.
 * One box would always meet the view: it would touch the plane z = 0
 * through the seat, a few centimetres from the camera. No lane lies
 * within KEEP_OUT of the eye line, so the part next to that plane is two
 * boxes, above and below the eye line, and the rest is a third.
 */
function backBoxes(tier) {
	const margin = 0.1;
	const slab = 0.3;
	const clear = Math.sqrt(KEEP_OUT * KEEP_OUT - slab * slab) - margin;
	const x = tier.half + margin;
	const top = EYE_Y + tier.radius + margin;
	const box = (y0, y1, z0, z1) =>
		new THREE.Box3(new THREE.Vector3(-x, y0, z0), new THREE.Vector3(x, y1, z1));
	return [
		box(0, top, slab, tier.radius + margin),
		box(EYE_Y + clear, top, -margin, slab),
		box(0, EYE_Y - clear, -margin, slab),
	];
}

/** Picks the rows of a tier whose `back` flag equals `side`. */
function sideOf(placed, side) {
	const rows = [];
	for (let i = 0; i < placed.back.length; i++)
		if (placed.back[i] === side) rows.push(i);
	const matrices = new Float32Array(rows.length * 16);
	const lanes = new Float32Array(rows.length * 4);
	rows.forEach((row, i) => {
		matrices.set(placed.matrices.subarray(row * 16, row * 16 + 16), i * 16);
		lanes.set(placed.lanes.subarray(row * 4, row * 4 + 4), i * 4);
	});
	return { matrices, lanes };
}

/** A static true-density shell: instance matrices near to far. */
function placeShell(spec, seed) {
	const random = randomFrom(seed);
	const limit = spec.window
		? [spec.window[0] / DEG, spec.window[1] / DEG]
		: null;
	const sample = (count) => {
		const found = [];
		while (found.length < count) {
			// A direction in the forward half sphere, a radius uniform in volume.
			const z = -random();
			const around = random() * 2 * Math.PI;
			const flat = Math.sqrt(1 - z * z);
			const x = flat * Math.cos(around);
			const y = flat * Math.sin(around);
			if (
				limit &&
				(Math.abs(Math.atan2(x, -z)) > limit[0] ||
					Math.abs(Math.asin(y)) > limit[1])
			)
				continue;
			const r = Math.cbrt(
				SHELL_INNER ** 3 + random() * (SHELL_OUTER ** 3 - SHELL_INNER ** 3),
			);
			found.push({ x: x * r, y: y * r + EYE_Y, z: z * r, r });
		}
		return found.sort((a, b) => a.r - b.r);
	};
	const m = new THREE.Matrix4();
	const position = new THREE.Vector3();
	const quaternion = new THREE.Quaternion();
	const one = new THREE.Vector3(1, 1, 1);
	const matricesOf = (rows) => {
		const out = new Float32Array(rows.length * 16);
		rows.forEach((row, i) => {
			position.set(row.x, row.y, row.z);
			randomQuaternion(quaternion, random);
			m.compose(position, quaternion, one).toArray(out, i * 16);
		});
		return out;
	};
	const discs = sample(spec.hi + spec.lo);
	return {
		hi: matricesOf(discs.slice(0, spec.hi)),
		lo: matricesOf(discs.slice(spec.hi)),
		platelets: matricesOf(sample(spec.platelets)),
		white: matricesOf(sample(spec.white)),
	};
}

/**
 * Builds every object of the sweep under one group. Nothing is added to
 * or removed from the scene after this.
 */
async function buildScene(renderer) {
	const root = new THREE.Group();
	root.name = 'Dev_Sweep_Root';

	const fogColor = new THREE.Color(BACKGROUND);
	// 64 entries = vec4[ 16 ]; all 1 (no narrowing): only the reads count.
	const table = new Float32Array(64).fill(1);
	const uniforms = {
		uTravel: { value: 0 },
		uHull: { value: 0.05 },
		uTable: { value: table },
		uLamp: { value: new THREE.Vector3(0, 1.7, -0.3) },
		uLampColor: { value: new THREE.Color(1.5, 1.35, 1.25) },
		uLampRange: { value: 14 },
		uSky: { value: new THREE.Color(0.2, 0.16, 0.17) },
		uGround: { value: new THREE.Color(0.07, 0.03, 0.03) },
		uBase: { value: new THREE.Color(0.62, 0.07, 0.06) },
		uDeep: { value: new THREE.Color(0.33, 0.03, 0.03) },
		uRim: { value: new THREE.Color(0.5, 0.2, 0.16) },
		uBack: { value: new THREE.Color(0.35, 0.08, 0.05) },
		uFogColor: { value: fogColor },
		uFogNear: { value: FOG_NEAR },
		uFogFar: { value: FOG_FAR },
		// World position of the live head (set every frame): the near fade.
		uHead: { value: new THREE.Vector3(0, EYE_Y, 0) },
	};
	const cellMaterial = (name, defines, near) =>
		new THREE.ShaderMaterial({
			name,
			uniforms,
			defines: near ? { ...defines, NEAR_FADE: 1 } : defines,
			vertexShader: CELL_VERTEX,
			fragmentShader: CELL_FRAGMENT,
			// The near tier only (budget G.2, UI-07): set from boot, so its
			// programs are compiled in the warm-up like every other.
			alphaToCoverage: near,
		});
	// [ mid and far tiers, near tier ]: three.js keys alphaToCoverage into
	// the program, so each variant has a near twin (6 programs in all).
	const materials = {
		full: [
			cellMaterial('Dev_Sweep_Cell', {}, false),
			cellMaterial('Dev_Sweep_Cell_Near', {}, true),
		],
		lite: [
			cellMaterial('Dev_Sweep_Cell_VsLite', { VS_LITE: 1 }, false),
			cellMaterial('Dev_Sweep_Cell_VsLite_Near', { VS_LITE: 1 }, true),
		],
		flat: [
			cellMaterial('Dev_Sweep_Cell_Flat', { SHADE_FLAT: 1 }, false),
			cellMaterial('Dev_Sweep_Cell_Flat_Near', { SHADE_FLAT: 1 }, true),
		],
	};

	// Wall: a flat disc in three rings and a closing dome, about 25 k.
	const wallMaterial = new THREE.ShaderMaterial({
		name: 'Dev_Sweep_Wall',
		uniforms: {
			uMap: { value: wallTexture(renderer) },
			uLamp: uniforms.uLamp,
			uLampColor: uniforms.uLampColor,
			uLampRange: uniforms.uLampRange,
			uSky: uniforms.uSky,
			uFogColor: uniforms.uFogColor,
			uFogNear: uniforms.uFogNear,
			uFogFar: uniforms.uFogFar,
		},
		vertexShader: WALL_VERTEX,
		fragmentShader: WALL_FRAGMENT,
		side: THREE.DoubleSide,
	});
	markBoot('sweep.texture');
	await pause();
	const wall = new THREE.Group();
	wall.name = 'Dev_Sweep_Wall';
	const ring = (name, inner, outer, around, across, order) => {
		const mesh = new THREE.Mesh(
			ringGeometry(inner, outer, around, across),
			wallMaterial,
		);
		mesh.name = name;
		// Just under the cockpit floor's top face (y = 0).
		mesh.position.y = -0.005;
		mesh.renderOrder = order;
		mesh.frustumCulled = false;
		wall.add(mesh);
	};
	ring('Dev_Sweep_Wall_Patch', 0, 8, 80, 80, 50);
	ring('Dev_Sweep_Wall_MidRing', 8, 14, 100, 40, 51);
	ring('Dev_Sweep_Wall_FarRing', 14, 22, 100, 10, 52);
	const dome = new THREE.Mesh(
		new THREE.SphereGeometry(22, 40, 26, 0, 2 * Math.PI, 0, Math.PI / 2),
		wallMaterial,
	);
	dome.name = 'Dev_Sweep_Wall_Shell';
	dome.renderOrder = 60;
	dome.frustumCulled = false;
	wall.add(dome);
	let wallTriangles = 0;
	for (const mesh of wall.children) wallTriangles += trianglesOf(mesh.geometry);
	root.add(wall);

	// Cells: per tier one mesh with everything, and a front / back pair
	// (stage B1) holding the same instances split by the sign of z.
	const bases = [];
	const tiers = [];
	for (let i = 0; i < TIERS.length; i++) {
		const tier = TIERS[i];
		const base = discGeometry(
			tier.around,
			tier.rings,
			tier.pole,
			DISC_RADIUS,
			DISC_HALF,
		);
		bases.push(base);
		const placed = placeTier(i, tier.base * K_MAX);
		const make = (suffix, part) =>
			instanced(
				`Dev_Sweep_Cells_${tier.name}${suffix}`,
				withLanes(base, part.lanes),
				materials.full[i === 0 ? 1 : 0],
				part.matrices,
				tier.renderOrder,
			);
		const entry = {
			all: make('', placed),
			front: make('_Front', sideOf(placed, 0)),
			back: make('_Back', sideOf(placed, 1)),
			backFlags: placed.back,
			boxes: backBoxes(tier),
		};
		tiers.push(entry);
		root.add(entry.all, entry.front, entry.back);
		await pause();
	}
	markBoot('sweep.cells');

	// Group D: separate meshes of 12 triangles, one geometry, one material.
	const draws = new THREE.Group();
	draws.name = 'Dev_Sweep_Draws';
	const drawGeometry = new THREE.BufferGeometry();
	drawGeometry.setIndex(bases[2].index);
	for (const name of ['position', 'normal', 'aThick'])
		drawGeometry.setAttribute(name, bases[2].attributes[name]);
	const random = randomFrom(31);
	for (let i = 0; i < MAX_DRAWS; i++) {
		const mesh = new THREE.Mesh(drawGeometry, materials.full[0]);
		mesh.name = `Dev_Sweep_Draw_${i}`;
		// The far band: p from 8 to 20 m, above the wall.
		const p = 8 + 12 * random();
		const angle = random() * Math.PI;
		mesh.position.set(
			(random() * 2 - 1) * 20,
			EYE_Y - 1 + Math.sin(angle) * p,
			Math.cos(angle) * p,
		);
		mesh.rotation.set(random() * 6, random() * 6, 0);
		mesh.updateMatrix();
		mesh.matrixAutoUpdate = false;
		mesh.frustumCulled = false;
		mesh.renderOrder = 41;
		draws.add(mesh);
	}
	root.add(draws);

	// Group E: instances of the 288 mesh written by the CPU every frame.
	const heroes = new THREE.InstancedMesh(
		bases[0],
		materials.full[1],
		MAX_HEROES,
	);
	heroes.name = 'Dev_Sweep_Heroes';
	heroes.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
	heroes.frustumCulled = false;
	heroes.matrixAutoUpdate = false;
	heroes.renderOrder = 11;
	const heroData = new Float32Array(MAX_HEROES * 7);
	for (let i = 0; i < MAX_HEROES; i++) {
		// In front of the seat, 2 to 3 m away, above the wall.
		const distance = 2 + random();
		const around = (random() - 0.5) * Math.PI;
		const up = random() * 0.6;
		heroData[i * 7] = Math.sin(around) * Math.cos(up) * distance;
		heroData[i * 7 + 1] = EYE_Y - 0.6 + Math.sin(up) * distance;
		heroData[i * 7 + 2] = -Math.cos(around) * Math.cos(up) * distance;
		const tilt = random() * Math.PI;
		const turn = random() * 2 * Math.PI;
		heroData[i * 7 + 3] = Math.sin(tilt) * Math.cos(turn);
		heroData[i * 7 + 4] = Math.cos(tilt);
		heroData[i * 7 + 5] = Math.sin(tilt) * Math.sin(turn);
		heroData[i * 7 + 6] = random();
	}
	root.add(heroes);

	// Group F: the two static true-density shells and their backdrop.
	const platelet = discGeometry(
		8,
		[
			[0.7, 0.8],
			[1, 0],
			[0.7, -0.8],
		],
		1,
		0.03,
		0.012,
	);
	const whiteRings = [];
	for (let i = 1; i <= 10; i++) {
		const latitude = (i / 11) * Math.PI;
		whiteRings.push([Math.sin(latitude), Math.cos(latitude)]);
	}
	const white = discGeometry(16, whiteRings, 1, 0.12, 0.12);
	const backdropMaterial = new THREE.MeshBasicMaterial({
		name: 'Dev_Sweep_Backdrop',
		color: 0x2a0a0c,
		side: THREE.BackSide,
	});
	const backdropGeometry = new THREE.SphereGeometry(1.4, 40, 26);
	const shells = {};
	const near = materials.full[1];
	let seed = 500;
	for (const key of Object.keys(SHELLS)) {
		const placed = placeShell(SHELLS[key], seed++);
		const group = new THREE.Group();
		group.name = `Dev_Sweep_Shell_${key}`;
		group.add(
			// Every disc of a shell is within 1.11 m: near cells, near material.
			instanced(`${group.name}_Hi`, bases[0], near, placed.hi, 10),
			instanced(`${group.name}_Lo`, bases[1], near, placed.lo, 11),
			instanced(
				`${group.name}_Platelets`,
				platelet,
				near,
				placed.platelets,
				12,
			),
			instanced(`${group.name}_White`, white, near, placed.white, 12),
		);
		const backdrop = new THREE.Mesh(backdropGeometry, backdropMaterial);
		backdrop.name = `${group.name}_Backdrop`;
		backdrop.position.y = EYE_Y;
		backdrop.renderOrder = 60;
		backdrop.frustumCulled = false;
		group.add(backdrop);
		let triangles = 0;
		for (const mesh of group.children)
			triangles += trianglesOf(mesh.geometry) * (mesh.count || 1);
		shells[key] = { group, triangles };
		root.add(group);
		await pause();
	}

	// The floor mark of stage B2.
	const mark = new THREE.Mesh(
		ringGeometry(0.035, 0.07, 24, 1),
		new THREE.MeshBasicMaterial({
			name: 'Dev_Sweep_Mark',
			color: 0xffd24a,
			toneMapped: false,
		}),
	);
	mark.name = 'Dev_Sweep_FloorMark';
	mark.position.fromArray(MARK);
	root.add(mark);

	// The forward target of every other stage (M4 defect S-3). In the
	// transparent pass, after everything else (the shell's launch panel,
	// transparent at renderOrder 10, sits on the same axis) and without a
	// depth test, so neither the cells nor the panel hide it. Its program
	// is compiled in the warm-up like every other.
	const target = new THREE.Mesh(
		ringGeometry(0.06, 0.11, 32, 1),
		new THREE.MeshBasicMaterial({
			name: 'Dev_Sweep_Target',
			color: TARGET_COLOURS[0],
			toneMapped: false,
			transparent: true,
			depthTest: false,
			depthWrite: false,
		}),
	);
	target.name = 'Dev_Sweep_ForwardTarget';
	target.position.fromArray(TARGET);
	// The ring is built facing +Y; this turns it to face the seat (+Z).
	target.rotation.x = Math.PI / 2;
	target.renderOrder = 9999;
	root.add(target);
	markBoot('sweep.geometry');

	return {
		root,
		uniforms,
		materials,
		wall,
		wallTriangles,
		tiers,
		draws,
		heroes,
		heroData,
		shells,
		mark,
		target,
		discTriangles: bases.map(trianglesOf),
		discVertices: bases.map((base) => base.attributes.position.count),
	};
}

// ── Viewport scale (stage C5) ──────────────────────────────────────────

/**
 * three.js r165 never calls `XRView.requestViewportScale`. This wraps the
 * two methods three.js asks for a view's viewport with - the sub-image of
 * the projection layer (`XRWebGLBinding.getViewSubImage`, the headset's
 * path) and `XRWebGLLayer.getViewport` (the emulator's) - so that, while
 * `scale[0]` < 1, the request is made on the view just BEFORE three.js
 * reads its viewport, in every frame. The viewport three.js gets back is
 * stored for every view in every frame (the read-back of stage C5).
 *
 * The Quest Browser KEEPS the last scale asked for (M4, defect S-1: the
 * stages after C5 rendered at 0.8). So once a scale under 1 has been asked,
 * the scale in force - 1 included - is asked of every view in every frame.
 *
 * Installed once per page; inert until a scale under 1 is asked (one
 * comparison per view). Neither wrapper can throw: the original is always
 * called.
 */
function createViewportScaler() {
	const scale = new Float32Array([1]);
	/** 1 once a scale under 1 has been asked in this page. */
	const asked = new Uint8Array(1);
	/** [ calls on the sub-image path, calls on the layer path, failed
	 *  requests, left width, left height, right width, right height ] */
	const seen = new Float64Array(7);
	const installed = [];
	const wrap = (owner, name, slot) => {
		if (!owner || typeof owner.prototype[name] !== 'function') return;
		const proto = owner.prototype;
		const original = proto[name];
		proto[name] = function devScaledViewport(first, second) {
			// getViewSubImage( layer, view ) | getViewport( view )
			const view = slot === 0 ? second : first;
			if (asked[0] === 1) {
				try {
					view.requestViewportScale(scale[0]);
				} catch {
					seen[2]++;
				}
			}
			const result = original.call(this, first, second);
			try {
				const viewport = slot === 0 ? result.viewport : result;
				const at = view.eye === 'right' ? 5 : 3;
				seen[slot]++;
				seen[at] = viewport.width;
				seen[at + 1] = viewport.height;
			} catch {
				// the frame matters more than the read-back
			}
			return result;
		};
		installed.push(`${owner.name || name}.${name}`);
	};
	try {
		if (typeof XRWebGLBinding !== 'undefined')
			wrap(XRWebGLBinding, 'getViewSubImage', 0);
		if (typeof XRWebGLLayer !== 'undefined')
			wrap(XRWebGLLayer, 'getViewport', 1);
	} catch {
		// a browser that refuses: C5 then reports that nothing was read
	}
	return {
		installed,
		set(value) {
			scale[0] = value;
			if (value < 1) asked[0] = 1;
		},
		/** Counters from now on. */
		reset() {
			seen.fill(0);
		},
		describe(requested) {
			const path =
				seen[0] > 0
					? 'XRWebGLBinding.getViewSubImage (projection layer)'
					: seen[1] > 0
						? 'XRWebGLLayer.getViewport'
						: 'neither was called (no viewport read back)';
			return {
				requested,
				wrapped: installed.slice(),
				path,
				readBack: [
					[seen[3], seen[4]],
					[seen[5], seen[6]],
				],
				failedRequests: seen[2],
			};
		},
	};
}

// ── Controller warm-up ─────────────────────────────────────────────────

/** The controller models src/core/xr.js loads when a controller connects
 *  (the Quest 3S profile; served from the bundle). */
const CONTROLLER_MODELS = [
	'./assets/xr-profiles/meta-quest-touch-plus/left.glb',
	'./assets/xr-profiles/meta-quest-touch-plus/right.glb',
];
const CONTROLLER_LOAD_MS = 8000;

/**
 * The headset showed one 44 ms frame in the session: the programs of the
 * controller rays and models were compiled there (they exist only after a
 * controller connects). Here the same materials are compiled before the
 * session: the rays by showing them for one compile, the models by
 * loading the same files and compiling a copy with the scene's lights.
 * three.js keys programs by material parameters, so the copy's program is
 * the one the real model gets. The copies are taken out of the scene but
 * never disposed: a disposed material releases its program. (The real
 * model's texture is a texture object of its own, uploaded when it is
 * first drawn: that upload cannot be done here.)
 *
 * @returns {Promise<{ models: object[], keep: object[], notes: string[] }>}
 */
async function warmControllers(scene, camera, renderer) {
	const notes = [];
	const keep = [];
	const rays = [];
	scene.traverse((object) => {
		if (/^Controller_Ray_/.test(object.name) && !object.visible)
			rays.push(object);
	});
	const holder = new THREE.Group();
	holder.name = 'Dev_Sweep_ControllerWarmup';
	holder.position.set(0, EYE_Y - 0.3, -0.5);
	const loader = new GLTFLoader();
	const loads = CONTROLLER_MODELS.map((url) =>
		Promise.race([
			loader.loadAsync(url),
			new Promise((_resolve, reject) =>
				setTimeout(
					() => reject(new Error(`no answer in ${CONTROLLER_LOAD_MS} ms`)),
					CONTROLLER_LOAD_MS,
				),
			),
		]).then(
			(gltf) => {
				holder.add(gltf.scene);
				keep.push(gltf.scene);
				return url.replace(/^.*xr-profiles\//, '');
			},
			(err) => {
				notes.push(`controller model ${url}: ${errorText(err)}`);
				return null;
			},
		),
	);
	const models = (await Promise.all(loads)).filter(Boolean);
	scene.add(holder);
	for (const ray of rays) ray.visible = true;
	try {
		renderer.compile(scene, camera);
		holder.traverse((object) => {
			if (object.isMesh && object.material && object.material.map)
				renderer.initTexture(object.material.map);
		});
	} finally {
		for (const ray of rays) ray.visible = false;
		scene.remove(holder);
	}
	return { models, rays: rays.length, keep, notes };
}

// ── Panel (dev text, redrawn only between stages) ──────────────────────

const PANEL_W = 0.9;
const PANEL_H = 0.25;
const PANEL_CANVAS = [1024, 284];
const PANEL_POSITION = [0, 1.5, -1.25];
const PANEL_FONT_PX = 38;

function createPanel(scene) {
	const canvas = document.createElement('canvas');
	canvas.width = PANEL_CANVAS[0];
	canvas.height = PANEL_CANVAS[1];
	const ctx = canvas.getContext('2d');
	const texture = new THREE.CanvasTexture(canvas);
	texture.colorSpace = THREE.SRGBColorSpace;
	texture.minFilter = THREE.LinearFilter;
	texture.generateMipmaps = false;
	const mesh = new THREE.Mesh(
		new THREE.PlaneGeometry(PANEL_W, PANEL_H),
		// Drawn over everything: the prompt must be readable through the
		// cells (the same few fragments in every stage).
		new THREE.MeshBasicMaterial({
			map: texture,
			toneMapped: false,
			depthTest: false,
			transparent: true,
		}),
	);
	mesh.name = 'Dev_Sweep_Panel';
	mesh.renderOrder = 10000;
	mesh.position.fromArray(PANEL_POSITION);
	scene.add(mesh);

	/** @param {Array<{ text: string, color?: string }>} lines at most 5
	 *  @param {boolean} arrow the "look down" pictogram */
	function draw(lines, arrow) {
		const [w, h] = PANEL_CANVAS;
		ctx.fillStyle = '#04080e';
		ctx.fillRect(0, 0, w, h);
		ctx.textAlign = 'left';
		ctx.textBaseline = 'middle';
		ctx.font = `${PANEL_FONT_PX}px monospace`;
		const room = arrow ? w - 190 : w - 40;
		lines.forEach((line, i) => {
			ctx.fillStyle = line.color || '#e6edf5';
			ctx.fillText(String(line.text), 20, 34 + i * 54, room);
		});
		if (arrow) {
			ctx.fillStyle = '#ffd24a';
			ctx.fillRect(w - 125, 30, 50, 120);
			ctx.beginPath();
			ctx.moveTo(w - 170, 150);
			ctx.lineTo(w - 30, 150);
			ctx.lineTo(w - 100, 254);
			ctx.closePath();
			ctx.fill();
		}
		texture.needsUpdate = true;
	}
	return { mesh, draw };
}

function createDom() {
	const pre = document.createElement('pre');
	pre.id = 'dev-sweep';
	pre.style.cssText =
		'position:fixed;left:8px;top:8px;z-index:1000;margin:0;padding:6px 8px;max-width:46vw;' +
		'max-height:calc(100vh - 100px);overflow:auto;background:rgba(0,0,0,0.72);color:#cfd8e6;' +
		'font:11px/1.35 monospace;white-space:pre-wrap;word-break:break-word';
	document.body.appendChild(pre);
	return pre;
}

function savedTime(file) {
	const m = /^\d{8}-(\d{2})(\d{2})(\d{2})-/.exec(String(file));
	return m ? `${m[1]}:${m[2]}:${m[3]} UTC` : String(file);
}

// ── Judging a stage (budget B.2) ───────────────────────────────────────

/**
 * Lines 1-3 of rule B.2 and the stage's own validity. The emulator flag is
 * NOT applied here (every emulator stage would fail and nothing after A1
 * would run): the report says `emulator` once, at the top.
 */
function judge(stats, cpu, periodMs, stepMs, invalid) {
	if (typeof stats !== 'object')
		return { value: false, failed: 'no frame interval was recorded' };
	if (invalid.length)
		return {
			value: false,
			failed: `line 5: not valid (${invalid.join('; ')})`,
		};
	const share = stats.missed / stats.frames;
	if (!(share < 0.01))
		return {
			value: false,
			failed: `line 1: missed / frames = ${round(share, 4)}, not under 0.010`,
		};
	if (!(stats.p95Ms <= 1.1 * periodMs))
		return {
			value: false,
			failed: `line 2: p95 ${stats.p95Ms} ms, over 1.10 x P = ${round(1.1 * periodMs)} ms`,
		};
	if (typeof cpu === 'object') {
		// A coarse timer makes the percentiles steps of itself (G.3).
		const coarse = stepMs > 0.1;
		const value = coarse ? cpu.meanMs : cpu.p95Ms;
		if (!(value <= 0.36 * periodMs))
			return {
				value: false,
				failed: `line 3: cpu ${coarse ? 'mean' : 'p95'} ${value} ms, over 0.36 x P = ${round(0.36 * periodMs)} ms`,
			};
	}
	return { value: true, failed: null };
}

// ── Entry ──────────────────────────────────────────────────────────────

/**
 * @param {{ scene: object, camera: object, renderer: object, controllers: object }} globals
 * @param {Array<(delta: number) => void>} frameHooks
 * @param {{ params: object, referenceSpaces?: string[], hello?: object }} options
 * @returns {{ ready: Promise<boolean>, expectedMs: number, state: object,
 *   headline: () => object, whenDone: (timeoutMs: number) => Promise<boolean> }}
 */
export function startSweep(
	{ scene, camera, renderer, controllers },
	frameHooks,
	options,
) {
	const params = options.params || {};
	captureConsole();
	const contextLoss = contextLossOf(renderer);
	const emulator = !!window.xrdevice;
	const run = params.run === 2 ? 2 : 1;
	const notes = [];
	if (params.run !== undefined && params.run !== 1 && params.run !== 2)
		notes.push(`run=${params.run} is not 1 or 2: run 1`);
	const measureS =
		Number.isFinite(params.secs) && params.secs >= 1 && params.secs <= 60
			? params.secs
			: MEASURE_S;
	const measureMs = measureS * 1000;
	let plan = run === 2 ? RUN_2 : RUN_1;
	if (params.only === 'tiers') {
		if (run === 1) plan = RUN_1.filter((s) => TIERS_ONLY.indexOf(s.id) !== -1);
		else notes.push('only=tiers belongs to run 1: ignored');
	} else if (params.only !== undefined) {
		notes.push(`only=${params.only} is not known (tiers): ignored`);
	}
	const fullRun1 = run === 1 && plan === RUN_1;
	// `fault=<stage id>`: one exception thrown in the stage loop when that
	// stage starts measuring (the test of the guard; dev text only).
	const faultAt =
		typeof params.fault === 'string' && params.fault ? params.fault : null;
	if (faultAt !== null && !plan.some((s) => s.id === faultAt))
		notes.push(`fault=${faultAt} is not a stage of this run: nothing thrown`);
	if (faultAt !== null)
		notes.push(`fault=${faultAt}: an exception is INJECTED`);

	// Options that act before the session.
	renderer.xr.setFoveation(0.5);
	let scale = 1;
	if (
		Number.isFinite(params.scale) &&
		params.scale >= 0.5 &&
		params.scale <= 2
	) {
		scale = params.scale;
		renderer.xr.setFramebufferScaleFactor(scale);
	} else if (params.scale !== undefined) {
		notes.push(`scale=${params.scale} is outside 0.5 to 2: 1.0`);
	}

	const sampler = createFrameSampler(renderer, frameHooks, SAMPLER_CAPACITY);
	const cpu = createCpuTimer(renderer, SAMPLER_CAPACITY);
	const settle = createSettle(controllers);
	const scaler = createViewportScaler();
	const panel = createPanel(scene);
	const dom = createDom();
	const hello = options.hello || null;

	const IDLE = 0;
	const PREPARE = 1;
	const RATE = 2;
	const WAIT_POSE = 3;
	const SETTLE = 4;
	const MEASURE = 5;
	const CLOSE = 6;
	const DONE = 7;
	const FAILED = 8;
	const WARM = 9;
	const PHASES = [
		'waiting for the session',
		'waiting for the controller models',
		'asking for the frame rate',
		'waiting for the pose',
		'settling',
		'measuring',
		'closing a stage',
		'done',
		'failed',
		'warming up in the session',
	];
	let phase = IDLE;
	let built = null;
	let index = -1;
	/** The stage in force, with k resolved. */
	let current = null;
	let currentK = 0;
	let currentInstances = [0, 0, 0];
	let kFail = null;
	let kneeFound = false;
	let heavyInARow = 0;
	let skipRestOfA = false;
	let kRef = null;
	let kRefFrom = null;
	let snapshot = null;
	let programsAtReady = 0;
	/** Programs when the controller models are in the session and the
	 *  first stage begins: more than at ready = compiled in the headset. */
	let programsAtFirstStage = null;
	let controllerWarmup = null;
	let kFailStored = false;
	/** renderer.info.render.frame when the sweep failed (the proof that
	 *  the session went on rendering after it). */
	let frameAtFailure = -1;
	let programsAtStart = 0;
	/** The program objects when a stage began measuring (copied once per
	 *  stage, not per frame): a program not in it was compiled in the stage. */
	let programsBefore = [];
	/** In-session warm-up (E.3 step 7): the objects un-culled for it, the
	 *  frames drawn so far, and what it added. */
	const warmCulled = [];
	let warmFrames = 0;
	let warmInfo = null;
	/** Colour level of the forward target in force (TARGET_COLOURS index). */
	let targetLevel = -1;
	let heapAtStart = -1;
	let heapAtEnd = -1;
	let lastRender = null;
	let stageVisibility = [];
	let complete = false;
	let endedEarly = null;
	const stages = [];
	const skipped = [];
	const errors = [];
	const waiters = [];
	const rateRequest = { asked: null };
	const state = { phase: PHASES[phase], error: null };

	/** Written every frame: in typed arrays, so that nothing is allocated.
	 *  clock: session start, start of the current phase, pose-hold start. */
	const clock = new Float64Array([-1, -1, -1]);
	const SESSION = 0;
	const SINCE = 1;
	const HOLD = 2;
	/** pose: pitch, yaw, error against the target (degrees);
	 *  sums of pitch and yaw, frames, frames in tolerance, frames with the
	 *  back groups drawn. */
	const pose = new Float64Array(8);
	const PITCH = 0;
	const YAW = 1;
	const OFF = 2;
	const SUM_PITCH = 3;
	const SUM_YAW = 4;
	const FRAMES = 5;
	const IN_TOLERANCE = 6;
	const BACK_DRAWN = 7;

	const frustum = new THREE.Frustum();
	const projection = new THREE.Matrix4();
	const heroMatrix = new THREE.Matrix4();
	const heroPosition = new THREE.Vector3();
	const heroQuaternion = new THREE.Quaternion();
	const heroAxis = new THREE.Vector3();
	const heroScale = new THREE.Vector3(1, 1, 1);
	const heroRange = { start: 0, count: 0 };

	const outbox = createOutbox(() => {
		// The panel is redrawn between stages only; after the last stage
		// nothing is measured any more.
		if (phase === DONE) drawStatus();
	});

	function setPhase(next, now) {
		phase = next;
		state.phase = PHASES[next];
		clock[SINCE] = now;
	}

	function release(ok) {
		while (waiters.length) waiters.pop()(ok);
	}

	// ── Stage state ──────────────────────────────────────────────────────

	function resolveK(spec) {
		if (spec.k === 'kFail') return kFail === null ? K_MAX : kFail;
		if (spec.k === 'kRef') return kRef;
		return spec.k;
	}

	/** Sets counts, visibility, materials and foveation; no allocation
	 *  beyond the three numbers it returns into `currentInstances`. */
	function applyStage(spec, k) {
		const shell = spec.shell !== 'none';
		const pair =
			spec.shade === 'flat'
				? built.materials.flat
				: spec.vs === 'lite'
					? built.materials.lite
					: built.materials.full;
		for (let i = 0; i < TIERS.length; i++) {
			const tier = built.tiers[i];
			const material = pair[i === 0 ? 1 : 0];
			const n = shell ? 0 : Math.round(TIERS[i].base * k);
			currentInstances[i] = n;
			let front = 0;
			if (spec.groups === 2)
				for (let j = 0; j < n; j++) if (tier.backFlags[j] === 0) front++;
			tier.all.material = material;
			tier.front.material = material;
			tier.back.material = material;
			tier.all.count = n;
			tier.all.visible = spec.groups === 1 && n > 0;
			tier.front.count = front;
			tier.front.visible = spec.groups === 2 && front > 0;
			tier.back.count = n - front;
			tier.back.visible = spec.groups === 2 && n - front > 0;
		}
		built.wall.visible = !shell;
		for (let i = 0; i < MAX_DRAWS; i++)
			built.draws.children[i].visible = i < spec.extraDraws;
		built.heroes.count = spec.cpuInstances;
		built.heroes.visible = spec.cpuInstances > 0;
		built.shells.full.group.visible = spec.shell === 'full';
		built.shells.reduced.group.visible = spec.shell === 'reduced';
		built.target.visible = spec.id !== 'idle' && spec.pose === 'forward';
		renderer.xr.setFoveation(spec.foveation);
		scaler.set(spec.viewportScale);
	}

	const IDLE_STAGE = stage('idle', 0);

	/** Emulator only: turns the emulated headset to the target, so that
	 *  a scripted run goes through stage B2 by itself. */
	function aimEmulator(target) {
		if (!emulator) return;
		const device = window.xrdevice;
		if (target === 'mark') {
			const angle = Math.atan2(device.position.y - MARK[1], -MARK[2]);
			device.quaternion.set(-Math.sin(angle / 2), 0, 0, Math.cos(angle / 2));
		} else {
			device.quaternion.set(0, 0, 0, 1);
		}
	}

	// ── Text ─────────────────────────────────────────────────────────────

	function remaining() {
		const left = plan.length - index;
		const seconds =
			Math.max(0, left) * ((SETTLE_MS + POSE_HOLD_MS) / 1000 + measureS);
		return `${Math.floor(seconds / 60)}:${String(Math.round(seconds % 60)).padStart(2, '0')}`;
	}

	function reportLine() {
		const sent = outbox.state;
		if (!hello || !hello.endpoint)
			return { text: 'no Mac link in this build', color: '#9fb0c4' };
		if (sent.submitted === 0) {
			const link = hello.state;
			return link.saved
				? { text: `Mac link OK (${savedTime(link.file)})`, color: '#7fe0c0' }
				: { text: `Mac link: ${link.reason}`, color: '#ffd24a' };
		}
		if (sent.saved)
			return {
				text: `report ${sent.submitted} saved ${savedTime(sent.file)}`,
				color: '#7fe0c0',
			};
		if (sent.sending || sent.reason === 'sending')
			return { text: `report ${sent.submitted}: sending`, color: '#9fb0c4' };
		return {
			text: `report ${sent.submitted} NOT saved: ${sent.reason}`,
			color: '#ff6677',
		};
	}

	function stageLine(record) {
		const t = record.timing;
		const s = typeof t.series === 'object' ? t.series : null;
		return (
			`${record.id.padEnd(3)} k ${String(record.params.k).padEnd(4)} ` +
			`tri ${String(record.render.triangles).padStart(8)} calls ${String(record.render.calls).padStart(4)} ` +
			(s
				? `p95 ${s.p95Ms} miss ${round((100 * s.missed) / s.frames, 1)}% `
				: 'no frames ') +
			`cpu ${typeof record.cpu === 'object' ? record.cpu.p50Ms : '?'} ` +
			(record.holds.value ? 'HOLDS' : `FAILS ${record.holds.failed}`)
		);
	}

	function drawStatus() {
		const title = {
			text: `SWEEP run ${run}${emulator ? ' - EMULATOR, not a headset' : ''}`,
			color: emulator ? '#ffd24a' : '#e6edf5',
		};
		const lines = [title];
		let arrow = false;
		if (phase === FAILED) {
			lines[0] = { text: `SWEEP run ${run} FAILED`, color: '#ff6677' };
			lines.push({ text: 'an error report was sent to the Mac' });
			lines.push({ text: errors[0] || '', color: '#ff6677' });
		} else if (phase === DONE) {
			lines.push({
				text: endedEarly
					? 'ended early'
					: `DONE: ${stages.length} stages${shortened ? ' (short: a test)' : ''}`,
				color: '#7fe0c0',
			});
			lines.push({
				text:
					kRef === null
						? `k_fail ${kFail}${kneeFound ? '' : ' (no knee found)'}`
						: `k_ref ${kRef}`,
			});
			lines.push(reportLine());
			lines.push({ text: 'you can take the headset off' });
		} else if (current) {
			lines.push({
				text: `stage ${current.id}  ${index + 1} of ${plan.length}  k ${currentK}`,
			});
			arrow = current.pose === 'mark';
			lines.push(
				arrow
					? { text: 'LOOK DOWN at the floor mark', color: '#ffd24a' }
					: { text: 'look at the RING, keep still (green = ok)' },
			);
			lines.push({ text: `about ${remaining()} left` });
			lines.push(reportLine());
		} else {
			lines.push({ text: `${plan.length} stages, about ${remaining()}` });
			lines.push({ text: 'enter VR, look at the RING ahead' });
			lines.push(reportLine());
		}
		panel.draw(lines, arrow);
		dom.textContent = [
			...lines.map((line) => line.text),
			...notes,
			'',
			...stages.map(stageLine),
			...(errors.length ? ['', `ERRORS: ${errors.join(' | ')}`] : []),
		].join('\n');
	}

	const shortened = measureS !== MEASURE_S;
	if (shortened)
		notes.push(
			`secs=${measureS}: stages are not ${MEASURE_S} s long - a test of the mechanics, not a measurement`,
		);

	// ── Report ───────────────────────────────────────────────────────────

	function buildReport() {
		const snap = snapshot || {};
		const out = {
			...identity('sweep'),
			run,
			complete,
			sequence: stages.length,
			stagesPlanned: plan.map((s) => s.id),
			stageSeconds: { settle: SETTLE_MS / 1000, measured: measureS },
			shortened,
			options: {
				run,
				only: params.only === 'tiers' && run === 1 ? 'tiers' : null,
				rate: Number.isFinite(params.rate) ? params.rate : null,
				scale,
				k: Number.isFinite(params.k) ? params.k : null,
				secs: measureS,
				fault: faultAt,
			},
			kFail,
			kneeFound,
			kFailStored,
			kRef,
			kRefFrom,
			skipped,
			rateRequest,
			endedEarly,
			notes,
			scene: built
				? {
						discTriangles: built.discTriangles,
						discVertices: built.discVertices,
						baseInstances: TIERS.map((tier) => tier.base),
						bufferInstances: TIERS.map((tier) => tier.base * K_MAX),
						wallTriangles: built.wallTriangles,
						shellTriangles: {
							full: built.shells.full.triangles,
							reduced: built.shells.reduced.triangles,
						},
						programsAtReady,
						programsAtFirstStage,
						inSessionWarm: warmInfo || `${NA}: not run`,
						controllerWarmup: controllerWarmup
							? {
									models: controllerWarmup.models,
									rays: controllerWarmup.rays,
									notes: controllerWarmup.notes,
								}
							: `${NA}: not run`,
					}
				: `${NA}: the scene was not built`,
			settle: settle.describe(),
			stages,
			collectionErrors: errors.concat(snap.collectionErrors || []),
		};
		for (const name of [
			'page',
			'webgl',
			'session',
			'layer',
			'views',
			'three',
			'msaa',
		])
			out[name] =
				snap[name] === undefined
					? `${NA}: the session state was not read (no stage ran)`
					: snap[name];
		// Read again for every report: they change during a run.
		out.boot = collectBoot();
		out.memory = collectMemory();
		out.contextLost = contextLoss.describe();
		return out;
	}

	function send() {
		outbox.submit(buildReport());
	}

	function fail(err, where) {
		const text = `${where}: ${errorText(err)}`;
		if (errors.length < 5) errors.push(text);
		if (phase === FAILED) return;
		const was = PHASES[phase];
		phase = FAILED;
		state.phase = PHASES[FAILED];
		state.error = text;
		frameAtFailure = renderer.info.render.frame;
		postErrorReport('sweep', errors, {
			sequence: 'error',
			run,
			phase: was,
			stage: current ? current.id : null,
			stagesDone: stages.map((s) => s.id),
		});
		// Take the load off the headset and say so; neither may throw on.
		try {
			restoreCulled();
			if (built) applyStage(IDLE_STAGE, 0);
			aimEmulator('forward');
		} catch (inner) {
			errors.push(`after the failure: ${errorText(inner)}`);
		}
		try {
			drawStatus();
		} catch (inner) {
			errors.push(`panel: ${errorText(inner)}`);
		}
		release(false);
	}

	// ── Per-frame work (no allocation) ───────────────────────────────────

	function readPose() {
		const head = renderer.xr.getCamera();
		const q = head.quaternion;
		const fx = -2 * (q.x * q.z + q.w * q.y);
		const fy = -2 * (q.y * q.z - q.w * q.x);
		const fz = -(1 - 2 * (q.x * q.x + q.y * q.y));
		pose[PITCH] = Math.asin(Math.max(-1, Math.min(1, fy))) * DEG;
		pose[YAW] = Math.atan2(-fx, -fz) * DEG;
		let cosine;
		if (current && current.pose === 'mark') {
			const p = head.position;
			const dx = MARK[0] - p.x;
			const dy = MARK[1] - p.y;
			const dz = MARK[2] - p.z;
			cosine =
				(fx * dx + fy * dy + fz * dz) / Math.sqrt(dx * dx + dy * dy + dz * dz);
		} else {
			cosine = -fz;
		}
		pose[OFF] = Math.acos(Math.max(-1, Math.min(1, cosine))) * DEG;
	}

	function moveHeroes(now) {
		const count = current.cpuInstances;
		const data = built.heroData;
		const attribute = built.heroes.instanceMatrix;
		const array = attribute.array;
		const seconds = now * 0.001;
		for (let i = 0; i < count; i++) {
			const o = i * 7;
			const angle = seconds * (0.5 + data[o + 6]) + data[o + 6] * 6.283;
			heroAxis.set(data[o + 3], data[o + 4], data[o + 5]);
			heroQuaternion.setFromAxisAngle(heroAxis, angle);
			heroPosition.set(
				data[o],
				data[o + 1] + 0.05 * Math.sin(angle),
				data[o + 2],
			);
			heroMatrix
				.compose(heroPosition, heroQuaternion, heroScale)
				.toArray(array, i * 16);
		}
		// One update range, kept and handed over again every frame.
		heroRange.count = count * 16;
		if (attribute.updateRanges.length === 0)
			attribute.updateRanges.push(heroRange);
		attribute.needsUpdate = true;
	}

	/** Stage B1: the back groups are drawn only while their box meets the
	 *  view (the camera of the frame before: one frame late at most). */
	function cullBack() {
		projection.multiplyMatrices(
			camera.projectionMatrix,
			camera.matrixWorldInverse,
		);
		frustum.setFromProjectionMatrix(projection);
		let drawn = false;
		for (let i = 0; i < TIERS.length; i++) {
			const tier = built.tiers[i];
			const visible =
				tier.back.count > 0 &&
				(frustum.intersectsBox(tier.boxes[0]) ||
					frustum.intersectsBox(tier.boxes[1]) ||
					frustum.intersectsBox(tier.boxes[2]));
			tier.back.visible = visible;
			if (visible) drawn = true;
		}
		if (drawn && phase === MEASURE) pose[BACK_DRAWN]++;
	}

	/** The forward target's colour: green inside FORWARD_START, amber inside
	 *  the validity cone, red outside. A uniform write on change only. */
	function colourTarget() {
		if (!built.target.visible) return;
		const level =
			pose[OFF] <= FORWARD_START ? 0 : pose[OFF] <= FORWARD_TOLERANCE ? 1 : 2;
		if (level === targetLevel) return;
		targetLevel = level;
		built.target.material.color.setHex(TARGET_COLOURS[level]);
	}

	// ── In-session warm-up (PERF_BUDGET E.3 step 7) ──────────────────────

	const uncull = (object) => {
		if (object.frustumCulled) {
			object.frustumCulled = false;
			warmCulled.push(object);
		}
	};

	/** Idempotent: puts back every frustumCulled flag the warm-up took. */
	function restoreCulled() {
		while (warmCulled.length) warmCulled.pop().frustumCulled = true;
	}

	/** Programs in the list now that were not in `before`: name (of the
	 *  first material that made it), type and the start of its key. */
	function programsSince(before) {
		const out = [];
		for (const program of renderer.info.programs)
			if (before.indexOf(program) === -1)
				out.push({
					name: program.name || '',
					type: program.type || '',
					cacheKey: String(program.cacheKey).slice(0, 240),
				});
		return out;
	}

	/** Once the controller models are in: every object of the scene is
	 *  drawn un-culled for WARM_FRAMES frames, so that whatever the session
	 *  added (the real controller models, their textures) is compiled and
	 *  uploaded here and not in the first stage that looks at it. */
	function startWarm(now) {
		const info = renderer.info;
		warmInfo = {
			frames: WARM_FRAMES,
			objectsUnculled: 0,
			programs: [info.programs.length, null],
			textures: [info.memory.textures, null],
			geometries: [info.memory.geometries, null],
			newPrograms: [],
		};
		programsBefore = info.programs.slice();
		scene.traverse(uncull);
		warmInfo.objectsUnculled = warmCulled.length;
		warmFrames = 0;
		setPhase(WARM, now);
	}

	function endWarm() {
		restoreCulled();
		const info = renderer.info;
		warmInfo.programs[1] = info.programs.length;
		warmInfo.textures[1] = info.memory.textures;
		warmInfo.geometries[1] = info.memory.geometries;
		warmInfo.newPrograms = programsSince(programsBefore);
	}

	// ── Stage loop ───────────────────────────────────────────────────────

	function nextStage(now) {
		for (;;) {
			index++;
			if (index >= plan.length) return finish(now);
			const spec = plan[index];
			if (spec.group === 'A' && skipRestOfA) {
				skipped.push(spec.id);
				continue;
			}
			if (spec.viewportScale < 1 && !viewportScaleOffered()) {
				skipped.push(spec.id);
				notes.push(
					`${spec.id} skipped: session.globals.requestViewportScale is not true (${JSON.stringify(snapshot && snapshot.session && snapshot.session.globals ? snapshot.session.globals.requestViewportScale : null)})`,
				);
				continue;
			}
			// Group A is over: k_fail is known from here on.
			if (run === 1 && spec.group !== 'A' && kFail === null) kFail = K_MAX;
			current = spec;
			currentK = resolveK(spec);
			applyStage(spec, currentK);
			aimEmulator(spec.pose);
			drawStatus();
			clock[HOLD] = -1;
			// Every stage waits for its pose (M4 defect S-3), not only B2.
			setPhase(WAIT_POSE, now);
			return undefined;
		}
	}

	function viewportScaleOffered() {
		return !!(
			snapshot &&
			snapshot.session &&
			snapshot.session.globals &&
			snapshot.session.globals.requestViewportScale === true
		);
	}

	function beginMeasure(now) {
		sampler.open();
		cpu.start();
		scaler.reset();
		pose[SUM_PITCH] = 0;
		pose[SUM_YAW] = 0;
		pose[FRAMES] = 0;
		pose[IN_TOLERANCE] = 0;
		pose[BACK_DRAWN] = 0;
		stageVisibility = [];
		programsAtStart = renderer.info.programs.length;
		programsBefore = renderer.info.programs.slice();
		heapAtStart = heapUsed();
		setPhase(MEASURE, now);
	}

	function endMeasure(now) {
		sampler.close();
		cpu.stop();
		heapAtEnd = heapUsed();
		// The numbers of the frame before this one: the last measured frame.
		const info = renderer.info;
		lastRender = {
			calls: info.render.calls,
			triangles: info.render.triangles,
			points: info.render.points,
			programs: info.programs.length,
			geometries: info.memory.geometries,
			textures: info.memory.textures,
		};
		setPhase(CLOSE, now);
	}

	/** What three.js got back as the eye viewports during the stage; for
	 *  C5 also whether the requested scale took effect. */
	/** The full eye viewport [w, h]: R0's read-back, else the snapshot's. */
	function fullViewport() {
		let full = null;
		for (const done of stages)
			if (done.id === 'R0' && done.viewport) full = done.viewport.readBack[0];
		const list =
			snapshot && snapshot.views && Array.isArray(snapshot.views.list)
				? snapshot.views.list
				: [];
		if (!(full && full[0] > 0) && list[0] && Array.isArray(list[0].viewport))
			full = [list[0].viewport[2], list[0].viewport[3]];
		return full && full[0] > 0 ? full : null;
	}

	function describeViewport() {
		const out = scaler.describe(current.viewportScale);
		if (current.viewportScale >= 1) return out;
		const full = fullViewport();
		if (!full) {
			out.tookEffect = `${NA}: no full-size viewport to compare with`;
			return out;
		}
		const scale = current.viewportScale;
		out.fullSize = full;
		out.expected = [Math.round(full[0] * scale), Math.round(full[1] * scale)];
		const [w, h] = out.readBack[0];
		out.tookEffect =
			Math.abs(w - out.expected[0]) <= 2 && Math.abs(h - out.expected[1]) <= 2;
		out.fragmentShare = round((w * h) / (full[0] * full[1]), 3);
		return out;
	}

	function recordStage(now) {
		const session = renderer.xr.getSession();
		let frameRate = null;
		try {
			frameRate = session.frameRate;
		} catch {
			frameRate = null;
		}
		let periodMs = frameRate > 0 ? 1000 / frameRate : 0;
		let periodFrom = 'session.frameRate';
		let series = sampler.summary(periodMs);
		let { basis, flags } = windowFlags(series, periodMs, measureMs);
		if (emulator || !(periodMs > 0)) {
			// The emulator presents at the desktop display's rate, whatever
			// session.frameRate says: its own median is the only period
			// against which "missed" means anything.
			const measured = series[basis];
			if (typeof measured === 'object') {
				periodMs = measured.p50Ms;
				periodFrom = emulator
					? 'the median interval of this stage (EMULATOR: the display rate of the desktop, not session.frameRate)'
					: 'the median interval of this stage (session.frameRate is not exposed)';
				series = sampler.summary(periodMs);
				({ basis, flags } = windowFlags(series, periodMs, measureMs));
			}
		}
		const stats = series[basis];
		const cpuStats = cpu.summary();
		const frames = pose[FRAMES];
		const inTolerance = frames > 0 ? pose[IN_TOLERANCE] / frames : 0;
		const tolerance =
			current.pose === 'mark' ? MARK_TOLERANCE : FORWARD_TOLERANCE;
		const programsChanged = lastRender.programs !== programsAtStart;
		const lost = contextLoss.lost();
		const invalid = [];
		if (programsChanged)
			invalid.push(
				`the program count went from ${programsAtStart} to ${lastRender.programs}`,
			);
		if (stageVisibility.length)
			invalid.push('the session did not stay visible');
		if (inTolerance < 0.9)
			invalid.push(
				`the pose was within ${tolerance} degrees of "${current.pose}" in only ${round(inTolerance * 100, 1)} % of the frames`,
			);
		if (lost > 0) invalid.push(`the WebGL context was lost ${lost} time(s)`);
		// M4 defect S-1: a stage that asks for the full viewport must get it.
		const viewport = describeViewport();
		const full = current.viewportScale >= 1 ? fullViewport() : null;
		const got = viewport.readBack[0];
		if (
			full &&
			got[0] > 0 &&
			(Math.abs(got[0] - full[0]) > 2 || Math.abs(got[1] - full[1]) > 2)
		)
			invalid.push(
				`the eye viewport was ${got[0]} x ${got[1]}, not the full ${full[0]} x ${full[1]}`,
			);
		for (const flag of flags) invalid.push(flag);
		const stepMs =
			snapshot &&
			snapshot.page &&
			typeof snapshot.page.performanceNowStepMs === 'number'
				? snapshot.page.performanceNowStepMs
				: 0;
		const holds = judge(stats, cpuStats, periodMs, stepMs, invalid);
		let cellTriangles = 0;
		for (let i = 0; i < TIERS.length; i++)
			cellTriangles += currentInstances[i] * TIERS[i].triangles;
		if (current.shell !== 'none')
			cellTriangles = built.shells[current.shell].triangles;
		let foveationApplied;
		try {
			const layer = renderer.xr.getBaseLayer();
			foveationApplied =
				layer &&
				layer.fixedFoveation !== undefined &&
				layer.fixedFoveation !== null
					? layer.fixedFoveation
					: `${NA}: layer.fixedFoveation is not exposed`;
		} catch (err) {
			foveationApplied = `${NA}: the read threw "${errorText(err)}"`;
		}
		const record = {
			id: current.id,
			params: {
				k: currentK,
				instances: currentInstances.slice(),
				triangles: TIERS.map((tier) => tier.triangles),
				groups: current.groups,
				foveation: current.foveation,
				shade: current.shade,
				vs: current.vs,
				extraDraws: current.extraDraws,
				cpuInstances: current.cpuInstances,
				shell: current.shell,
				// Arithmetic, for the comparison with render.triangles.
				cellTrianglesPerEye: cellTriangles,
			},
			pose: {
				target: current.pose,
				toleranceDeg: tolerance,
				meanPitchDeg: frames > 0 ? round(pose[SUM_PITCH] / frames, 1) : null,
				meanYawDeg: frames > 0 ? round(pose[SUM_YAW] / frames, 1) : null,
				inToleranceShare: round(inTolerance, 3),
			},
			render: lastRender,
			timing: {
				frameRate: frameRate === undefined ? null : frameRate,
				periodMs: round(periodMs, 3),
				periodFrom,
				basis,
				windowMs: series.windowMs,
				flags,
				xrFrameTime: series.xrFrameTime,
				callback: series.callback,
			},
			cpu: cpuStats,
			heap:
				heapAtStart >= 0
					? { usedStart: heapAtStart, usedEnd: heapAtEnd }
					: `${NA}: performance.memory is not exposed`,
			programsChanged,
			// M4 defect S-4: what was compiled inside the stage, by name.
			newPrograms: programsChanged ? programsSince(programsBefore) : [],
			foveationApplied,
			visibilityChanges: stageVisibility,
			contextLost: lost,
			valid: invalid.length === 0,
			holds,
		};
		record.viewport = viewport;
		if (current.groups === 2)
			record.backGroupsDrawnShare =
				frames > 0 ? round(pose[BACK_DRAWN] / frames, 3) : null;
		const share = typeof stats === 'object' ? stats.missed / stats.frames : 1;
		record.missedShare = round(share, 4);
		// For the page's own one-line summary (not sent twice).
		Object.defineProperty(record.timing, 'series', {
			value: stats,
			enumerable: false,
		});
		stages.push(record);

		if (run === 1 && current.group === 'A') {
			// Only a VALID stage that misses the rate is the knee; an invalid
			// one says nothing about the load (M4 defect S-2: an invalid A0
			// made k_fail 0, and B1 / B2 ran without cells).
			if (!holds.value && invalid.length === 0 && kFail === null) {
				kFail = currentK;
				kneeFound = true;
			}
			heavyInARow = share > 0.2 ? heavyInARow + 1 : 0;
			if (heavyInARow >= 2) skipRestOfA = true;
		}
		if (current.pose === 'mark') aimEmulator('forward');
		// The report after the last stage is sent by finish(), complete.
		if (index + 1 < plan.length) send();
		nextStage(now);
	}

	function finish(now) {
		if (run === 1 && kFail === null) kFail = K_MAX;
		complete = true;
		current = null;
		applyStage(IDLE_STAGE, 0);
		aimEmulator('forward');
		if (fullRun1 && !shortened && kFail > 0) {
			try {
				localStorage.setItem(STORAGE_KEY, String(kFail));
				kFailStored = true;
			} catch (err) {
				notes.push(`k_fail could not be stored for run 2: ${errorText(err)}`);
			}
		} else if (fullRun1 && !shortened) {
			// G.4 line 1: the shell alone did not hold. A run 2 at k 0 would
			// measure nothing of the cells, so it keeps its own default.
			notes.push(
				'A0 (the shell alone) did not hold: k_fail 0 is not stored; no budget can be derived from this run (G.4 line 1)',
			);
		}
		setPhase(DONE, now);
		send();
		drawStatus();
		release(true);
		return undefined;
	}

	function askForRate(now) {
		const session = renderer.xr.getSession();
		if (!Number.isFinite(params.rate)) return false;
		rateRequest.asked = params.rate;
		try {
			rateRequest.frameRateBefore = session.frameRate;
			if (typeof session.updateTargetFrameRate !== 'function') {
				rateRequest.result = 'session.updateTargetFrameRate is not a function';
				return false;
			}
			rateRequest.result = 'no answer yet';
			session
				.updateTargetFrameRate(params.rate)
				.then(() => {
					rateRequest.result = 'honoured';
				})
				.catch((err) => {
					rateRequest.result = `refused: ${errorText(err)}`;
				});
		} catch (err) {
			rateRequest.result = `refused: ${errorText(err)}`;
			return false;
		}
		setPhase(RATE, now);
		return true;
	}

	function onFrame() {
		const now = performance.now();
		cpu.hookStart(now);
		if (phase === IDLE || phase === DONE || phase === FAILED) return;
		if (!renderer.xr.isPresenting) return;
		built.uniforms.uTravel.value = (now - clock[SESSION]) * 0.001;
		// The head of the frame before (three.js updates the camera inside
		// render): one frame late, which does not change the cost.
		const head = camera.matrixWorld.elements;
		built.uniforms.uHead.value.set(head[12], head[13], head[14]);
		readPose();
		if (current !== null) {
			if (current.cpuInstances > 0) moveHeroes(now);
			if (current.groups === 2) cullBack();
			colourTarget();
		}
		const elapsed = now - clock[SINCE];
		if (phase === PREPARE) {
			if (settle.update(now)) startWarm(now);
		} else if (phase === WARM) {
			// startWarm's frame and the next ones were drawn un-culled.
			warmFrames++;
			if (warmFrames < WARM_FRAMES) return;
			endWarm();
			programsAtFirstStage = renderer.info.programs.length;
			snapshot = collectSnapshot(renderer, {
				params,
				referenceSpaces: options.referenceSpaces,
				lateStart: false,
			});
			if (!askForRate(now)) nextStage(now);
		} else if (phase === RATE) {
			if (rateRequest.result === 'no answer yet' && elapsed < RATE_WAIT_MS)
				return;
			if (rateRequest.result === 'no answer yet')
				rateRequest.result = `no answer within ${RATE_WAIT_MS} ms`;
			try {
				rateRequest.frameRateAfter = renderer.xr.getSession().frameRate;
			} catch {
				rateRequest.frameRateAfter = null;
			}
			nextStage(now);
		} else if (phase === WAIT_POSE) {
			const cone = current.pose === 'mark' ? MARK_TOLERANCE : FORWARD_START;
			if (pose[OFF] <= cone) {
				if (clock[HOLD] < 0) clock[HOLD] = now;
				if (now - clock[HOLD] >= POSE_HOLD_MS) setPhase(SETTLE, now);
			} else {
				clock[HOLD] = -1;
				// Nobody looked: the stage runs anyway and is judged.
				if (elapsed >= POSE_WAIT_MAX_MS) setPhase(SETTLE, now);
			}
		} else if (phase === SETTLE) {
			if (elapsed >= SETTLE_MS) beginMeasure(now);
		} else if (phase === MEASURE) {
			if (faultAt !== null && current.id === faultAt && pose[FRAMES] === 5)
				throw new Error(`fault injected by fault=${faultAt} (a test)`);
			pose[SUM_PITCH] += pose[PITCH];
			pose[SUM_YAW] += pose[YAW];
			pose[FRAMES]++;
			if (
				pose[OFF] <=
				(current.pose === 'mark' ? MARK_TOLERANCE : FORWARD_TOLERANCE)
			)
				pose[IN_TOLERANCE]++;
			if (elapsed >= measureMs) endMeasure(now);
		} else if (phase === CLOSE) {
			// The XR series gets its last interval one frame after close().
			if (sampler.settled() || elapsed > 500) recordStage(now);
		}
	}

	frameHooks.push(
		guardHook('sweep stage loop', onFrame, (err) => fail(err, 'stage loop')),
	);

	const guardedListener = (label, body) => (event) => {
		try {
			body(event);
		} catch (err) {
			fail(err, label);
		}
	};

	renderer.xr.addEventListener(
		'sessionstart',
		guardedListener('session start', () => {
			if (phase !== IDLE || built === null) return;
			markBoot('session.start');
			const now = performance.now();
			clock[SESSION] = now;
			settle.restart();
			setPhase(PREPARE, now);
			const session = renderer.xr.getSession();
			session.addEventListener(
				'visibilitychange',
				guardedListener('visibility listener', () => {
					if (phase !== SETTLE && phase !== MEASURE) return;
					stageVisibility.push(
						`${session.visibilityState} ${Math.round(performance.now() - clock[SINCE])} ms into ${PHASES[phase]}`,
					);
				}),
			);
		}),
	);
	renderer.xr.addEventListener(
		'sessionend',
		guardedListener('session end', () => {
			if (phase === IDLE || phase === DONE || phase === FAILED) return;
			endedEarly = `the session ended while ${PHASES[phase]}${current ? ` (stage ${current.id})` : ''}`;
			current = null;
			restoreCulled();
			if (built) applyStage(IDLE_STAGE, 0);
			aimEmulator('forward');
			phase = DONE;
			state.phase = PHASES[DONE];
			send();
			drawStatus();
			release(false);
		}),
	);

	// ── Build and warm-up, before the session button is shown ────────────

	async function prepare() {
		markBoot('sweep.build');
		dom.textContent = `SWEEP run ${run}: building ...`;
		built = await buildScene(renderer);
		scene.add(built.root);

		if (run === 2) {
			let stored = null;
			try {
				stored = localStorage.getItem(STORAGE_KEY);
			} catch {
				stored = null;
			}
			if (Number.isFinite(params.k)) {
				kRef = params.k;
				kRefFrom = 'k in the URL';
			} else if (stored !== null && Number.isFinite(Number(stored))) {
				kRef = Number(stored);
				kRefFrom = `localStorage ${STORAGE_KEY} (run 1 on this device)`;
			} else {
				kRef = K_REF_DEFAULT;
				kRefFrom = `the default (no k in the URL, no ${STORAGE_KEY} stored)`;
			}
			if (!(kRef >= 0 && kRef <= K_MAX)) {
				notes.push(`k_ref ${kRef} is outside 0 to ${K_MAX}: ${K_REF_DEFAULT}`);
				kRef = K_REF_DEFAULT;
			}
		}

		// Warm-up: every object visible at its full count, once with each
		// cell material, so that every program is compiled and every buffer
		// and texture is uploaded while the page is still flat.
		const everything = stage('warm', K_MAX, {
			groups: 2,
			extraDraws: MAX_DRAWS,
			cpuInstances: MAX_HEROES,
		});
		// The shell's own meshes outside the desktop view (the cockpit
		// below the seat) are drawn too, or their buffers would upload in
		// the first stage that looks at them (B2, looking down).
		const culled = [];
		scene.traverse((object) => {
			if (object.frustumCulled) {
				culled.push(object);
				object.frustumCulled = false;
			}
		});
		try {
			for (const change of [{}, { vs: 'lite' }, { shade: 'flat' }]) {
				applyStage({ ...everything, ...change }, K_MAX);
				for (const tier of built.tiers) tier.all.visible = true;
				built.shells.full.group.visible = true;
				built.shells.reduced.group.visible = true;
				renderer.compile(scene, camera);
				renderer.render(scene, camera);
				await pause();
			}
		} finally {
			for (const object of culled) object.frustumCulled = true;
		}
		// The controllers' rays and models (they appear only in the session).
		try {
			controllerWarmup = await warmControllers(scene, camera, renderer);
			for (const note of controllerWarmup.notes) notes.push(note);
		} catch (err) {
			notes.push(`controller warm-up failed: ${errorText(err)}`);
		}
		programsAtReady = renderer.info.programs.length;
		applyStage(
			plan[0],
			plan[0].k === 'kRef' ? kRef : plan[0].k === 'kFail' ? 0 : plan[0].k,
		);
		renderer.xr.setFoveation(0.5);
		built.mark.visible = fullRun1;
		markBoot('sweep.ready');
		drawStatus();
		// Now the session may start (src/dev/params.js hid the button).
		const hold = document.getElementById('dev-sweep-hold');
		if (hold) hold.remove();
		return true;
	}

	if (hello) hello.subscribe(() => phase === IDLE && built && drawStatus());

	const ready = prepare().catch((err) => {
		fail(err, 'build');
		return false;
	});

	// Every stage waits at least POSE_HOLD_MS for its pose.
	const stageMs = POSE_HOLD_MS + SETTLE_MS + measureMs;
	return {
		ready,
		/** The longest a complete run takes when the owner looks where asked;
		 *  one full wait for a pose (POSE_WAIT_MAX_MS) is included. */
		expectedMs:
			plan.length * stageMs +
			8000 +
			POSE_WAIT_MAX_MS +
			(Number.isFinite(params.rate) ? RATE_WAIT_MS : 0),
		state,
		headline() {
			return {
				phase: state.phase,
				run,
				emulator,
				complete,
				stagesPlanned: plan.length,
				stages: stages.map(stageLine),
				skipped,
				kFail,
				kneeFound,
				kRef,
				kRefFrom,
				rateRequest,
				programsAtReady,
				reports: {
					submitted: outbox.state.submitted,
					saved: outbox.state.files.slice(-2),
					lastSaved: outbox.state.saved,
					reason: outbox.state.reason,
				},
				notes,
				...(state.error
					? {
							error: state.error,
							framesRenderedSinceFailure:
								renderer.info.render.frame - frameAtFailure,
							presenting: renderer.xr.isPresenting,
						}
					: {}),
				...(endedEarly ? { endedEarly } : {}),
			};
		},
		/** Resolves true when the last stage is recorded, false when the
		 *  sweep failed, the session ended, or after `timeoutMs`. */
		whenDone(timeoutMs) {
			if (phase === DONE) return Promise.resolve(complete);
			if (phase === FAILED) return Promise.resolve(false);
			return new Promise((resolve) => {
				const timer = setTimeout(() => resolve(false), timeoutMs);
				waiters.push((ok) => {
					clearTimeout(timer);
					resolve(ok);
				});
			});
		},
	};
}
