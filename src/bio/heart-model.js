/**
 * @file The two procedural heart models and their program `Bio_HeartModel`
 * (owner: cell-lookdev-artist). ART_BIBLE K.3 (rev 3); FACTS F-027, F-040,
 * F-177, F-184, F-187 to F-192, F-194, F-195; D-022 (procedural first);
 * render review U01 section 5; R11 item 5 (territory weights in the vertex
 * colour); bio round 4 item 4 / Simplification 48 (fragment spots).
 *
 * ONE shared geometry (at most 20 k triangles: ventricles, atria and
 * auricles, great vessels with flat caps, the coronary tree as swept
 * tubes, groove fat as lobulated ribbons), drawn by TWO instances of the
 * one new program `Bio_HeartModel` (1 draw each). A cut slice (about 2 k
 * triangles, same program) replaces the lower part IN PLACE for the
 * cross-cut form (K.3.7; no clipping plane: a uniform-gated discard).
 *
 * Per vertex:
 *   position  rest pose, heart frame: apex at the origin, the left
 *             ventricle's long axis +Y (base at y = HEART.ventricleLength),
 *             +X = the patient's left (the student's right), +Z = front
 *   color     vec4 territory weights (R11 item 5): R = the LAD territory
 *             BEYOND the plaque after the first diagonal (AHA segments 7,
 *             8, 13, 14, 17; F-184), G = circumflex, B = right coronary,
 *             A = atria. Soft border (about 1.5 cm on the model), rising
 *             from 0 at the border to 1 in the core.
 *   aBand     vec4: band code, baked cavity occlusion (1 = open), thin fat
 *             share over the muscle, scar surface weight (state d).
 * Beating (K.3.5, F-194): analytic in the vertex shader, no texture:
 * base descent (10 % of the length near the base, about 0 at the apex),
 * twist (apex +10, base -3 degrees), 3 % inward radial motion of the
 * ventricles, 5 % atrial squeeze; active terms scaled by the per-region
 * contraction `uContract` (vec4 multiplies the weights) and 0 in the scar.
 * The phase is ONE shared uniform object (`HEART_PHASE`, vec2 ventricular
 * and atrial squeeze 0-1) written once per frame by the cycle driver
 * (src/sim), e.g. with `heartBeatAmounts`.
 *
 * Overlay (K.3.6, X-30): single hatching / cross-hatching / stipple in
 * REST-POSE object coordinates (never swims), base darkened to Muscle
 * Dusk, dashed outline at the region border; 2-3 fragment spots (S3-12)
 * of about 2.2 cm, each centred ON a hatch line, dashed outline round
 * single hatching (bio round 4 item 4, Simplification 48; X-32). Locator
 * ring (K.3.2, bio A-9): dashed cyan circle round the narrowest point,
 * drawn by this program in rest coordinates (0 draws), never round the
 * tube. Scar (state d, F-192): segments 7, 8, 13, 14, 17 only, smaller
 * than the territory; on the surface only a pale patch near the apex,
 * slightly sunken, the heart's sheen kept; in the cut an inner band.
 *
 * Names: Heart_Healthy / Heart_Patient (groups), Heart_*_Pose, Heart_*_Model
 * (mesh), Heart_*_Slice (cut face mesh), Heart_*_Locator (anchor at the
 * narrowest point). Exaggeration hooks: 'other-magnification' (3x),
 * 'clarity-tint' and 'omitted' (painted arteries, no veins: X-28),
 * 'model-animation' (X-31); overlay 'diagram' (X-30); spots 'enlarged'.
 */
import * as THREE from 'three';

import { ROOM_SHARED } from './lighting.js';
import { U01_PALETTE } from './palette.js';
import { addFogUniforms } from '../render/fog.js';
import { seededRandom } from './noise.js';

const DEG = Math.PI / 180;

/** Heart model at 3x (F-177: 12 x 8 x 6 cm; K.3.1). Heart frame metres. */
export const HEART = Object.freeze({
	magnification: 3,
	ventricleLength: 0.25,
	semiX: 0.112,
	semiZ: 0.084,
	backFlatten: 0.84,
	/** anterior interventricular groove (the LAD) and posterior groove */
	grooveFront: 28,
	grooveBack: -170,
	/** mid-ventricle cut of the cross-cut form (K.3.7) */
	cutS: 0.45,
	/** bio E3-12: the cross-cut form is a clean ventricular slab - one
	 *  smooth plane under the atrioventricular groove (s 0.99) and under the
	 *  lowest atrial tissue (the left auricle's tip, s 0.81 in the E-003
	 *  GLB) takes away the atria, auricles, groove and vessel roots, so no
	 *  notched or half-discarded tissue shows behind the cut face; the slab
	 *  is s 0.45-0.8 (about 2.9 cm true) */
	cutTopS: 0.8,
	/** the coronary vessels stop this far (m, model) under that plane, so
	 *  the slab's edge is muscle and fat only, never a cut-open tube */
	cutTopVessel: 0.012,
	/** the narrowest point of the grandfather's plaque: on the LAD just
	 *  after the first diagonal (F-184, S4-01) */
	plaqueAt: Object.freeze({ theta: 30.5, s: 0.745 }),
	/** territory border softness in s and degrees (about 1.5 cm) */
	soft: 0.07,
});

/** Placement in the seat frame (xr 1.1): D 1.80, yaw -16.5 / +16.5,
 *  elevation +4, the LAD side to E, turned 15 degrees to show the left
 *  border; apex down and to the student's right. */
export const HEART_LAYOUT = Object.freeze({
	// D-034: 2.0 for the upright E-003 hearts (xr, src/core/room-layout.js
	// HEARTS.D; the GLB groups are then fitted by src/core/heart-fit.js)
	distance: 2.0,
	yaw: 16.5,
	elevation: 4,
	showLeftBorder: 15,
	tilt: 42,
	eye: Object.freeze([0, 1.2, 0]),
});

/** Beat amplitudes (F-194 ruled by bio A-6; design values inside them). */
export const HEART_BEAT = Object.freeze({
	baseDescent: 0.1, // of the heart length (36 mm at 3x for a 12 cm heart)
	twistApexDeg: 10,
	twistBaseDeg: -3,
	radialInward: 0.03,
	atrialSqueeze: 0.05,
	atrialLeadS: 0.1, // atria about 100 ms before the first sound (F-162)
	returnS: 0.2, // never shorter than 200 ms (K.3.5 comfort check)
});

/** ONE shared phase object (render 5): x ventricular squeeze 0-1, y atrial
 *  squeeze 0-1. The cycle driver writes it once per frame. */
export const HEART_PHASE = { value: new THREE.Vector2(0, 0) };

/**
 * Update 02 (T-008; ART_BIBLE V.9.1, V.9.5, V.9.7): ONE shared set of body
 * flow uniforms, written once per frame by src/bio/body-flow.js from the
 * cardiac driver (0 buffer writes). Read by every `Bio_HeartModel` instance
 * (the in-body heart's LAD and the vessel-tree band); inert on the Update 01
 * route (uVesselBlood 0, no band 7 geometry).
 *   uFlowX  x arterial travel, y venous travel, z coronary travel (m, true
 *           body metres, wrapped at 30 m), w streak strength 0..1
 *   uPulse  x pulse front along s (m), y lift 0..1, z half length (m), w 0
 */
export const HEART_FLOW = {
	uFlowX: { value: new THREE.Vector4(0, 0, 0, 1) },
	uPulse: { value: new THREE.Vector4(-9, 0, 0.35, 0) },
};

/**
 * Squeeze amounts at time `t` seconds after the first heart sound of the
 * current beat (period in seconds; 70/min = 0.857): ventricles squeeze
 * over the first-to-second-sound gap (about 320 ms at 70, 272 ms at 100,
 * FN-U-S2), return over 200 ms (cosine ease), rest; atria squeeze about
 * 100 ms before the first sound. No allocation with `out` (Vector2).
 */
export function heartBeatAmounts(t, period, out = new THREE.Vector2()) {
	const sq = period >= 0.8 ? 0.32 : 0.32 - (0.8 - period) * 0.24;
	const ease = (x) => 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, x)));
	const tt = ((t % period) + period) % period;
	let v = 0;
	if (tt < sq) v = ease(tt / sq);
	else if (tt < sq + HEART_BEAT.returnS) v = 1 - ease((tt - sq) / HEART_BEAT.returnS);
	// atria: squeeze from 0.17 s before the first sound to 0.03 s after
	const ta = (((t + 0.17) % period) + period) % period;
	const a = ta < 0.2 ? Math.sin((Math.PI * ta) / 0.2) : 0;
	return out.set(v, a);
}

/** Heart states (K.3.5): per-region contraction, scar, overlay defaults. */
export const HEART_STATES = Object.freeze({
	rest: { contract: [1, 1, 1, 1], scar: 0, overlay: 0, overlayMode: 1 },
	stairs: { contract: [1, 1, 1, 1], scar: 0, overlay: 1, overlayMode: 1 },
	blocked: { contract: [0.1, 1, 1, 1], scar: 0, overlay: 1, overlayMode: 1 },
	blockedLate: { contract: [0.1, 1, 1, 1], scar: 0, overlay: 1, overlayMode: 2 },
	/** (c'): blood back (overlay off), still barely contracts (F-195) */
	reopened: { contract: [0.1, 1, 1, 1], scar: 0, overlay: 0, overlayMode: 1 },
	/** (d) "Months later": the saved muscle contracts, the scar does not */
	monthsLater: { contract: [1, 1, 1, 1], scar: 1, overlay: 0, overlayMode: 3 },
});

/* ------------------------------------------------------------------ */
/* The surface of the ventricles                                        */
/* ------------------------------------------------------------------ */

const wrapDeg = (d) => ((((d + 180) % 360) + 360) % 360) - 180;
const sstep = (a, b, x) => {
	const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
	return t * t * (3 - 2 * t);
};
const gauss = (d, w) => Math.exp(-(d / w) * (d / w));

function profile(s) {
	const sc = 0.6;
	let p;
	if (s < sc) {
		const q = s / sc;
		p = Math.pow(Math.max(0, 1 - Math.pow(1 - q, 1.8)), 0.82);
	} else if (s <= 1) {
		const v = (s - sc) / (1 - sc);
		p = 1 - 0.16 * v * v;
	} else {
		const v = Math.min(1, (s - 1) / 0.14);
		p = 0.84 * Math.sqrt(Math.max(0, 1 - v * v));
	}
	// the atrioventricular groove
	return p * (1 - 0.06 * gauss(s - 0.985, 0.035));
}

/** Radius of the ventricles at azimuth theta (degrees from the front,
 *  + = patient's left) and height s (0 apex .. 1 base). */
function ventRadius(theta, s) {
	const t = theta * DEG;
	const back = Math.cos(t) < 0 ? HEART.backFlatten : 1;
	const ax = HEART.semiX;
	const az = HEART.semiZ * back;
	let r = 1 / Math.sqrt((Math.sin(t) / ax) ** 2 + (Math.cos(t) / az) ** 2);
	// the right ventricle fills the front and the right border; it does not
	// reach the apex (the apex is the left ventricle's)
	const rv = sstep(-130, -95, theta) * (1 - sstep(-5, 25, theta));
	r *= 1 + 0.12 * rv * sstep(0.12, 0.5, s);
	// a firmer acute margin (right border)
	r *= 1 + 0.025 * gauss(wrapDeg(theta + 98), 14) * sstep(0.2, 0.6, s);
	// grooves (the arteries lie in them, in fat)
	const groove = 0.011 * gauss(wrapDeg(theta - HEART.grooveFront), 9) + 0.008 * gauss(wrapDeg(theta - HEART.grooveBack), 10);
	r -= groove * sstep(0.03, 0.22, s) * (s > 1 ? 1 - sstep(1, 1.08, s) : 1);
	// the apex sits a little towards the patient's left
	return Math.max(0, r * profile(s));
}

/** Point on the ventricles (heart frame) at (theta, s), lifted outward. */
function ventPoint(theta, s, lift = 0, out = new THREE.Vector3()) {
	const t = theta * DEG;
	const r = ventRadius(theta, s) + lift;
	const shift = 0.018 * (1 - sstep(0, 0.6, s));
	return out.set(r * Math.sin(t) + shift, s * HEART.ventricleLength, r * Math.cos(t));
}

const _a = new THREE.Vector3();
const _b = new THREE.Vector3();
const _c = new THREE.Vector3();
const _d = new THREE.Vector3();
/** Outward normal of the ventricles at (theta, s) (finite differences). */
function ventNormal(theta, s, out = new THREE.Vector3()) {
	ventPoint(theta + 1, s, 0, _a);
	ventPoint(theta - 1, s, 0, _b);
	ventPoint(theta, Math.min(1.14, s + 0.01), 0, _c);
	ventPoint(theta, Math.max(0.0, s - 0.01), 0, _d);
	_a.sub(_b);
	_c.sub(_d);
	out.crossVectors(_a, _c).normalize();
	if (s < 0.02) out.set(0.15, -1, 0.05).normalize();
	return out;
}

/** Territory weights (R LAD beyond the plaque, G circumflex, B right
 *  coronary) at a surface point (F-184; never the base segments 1-2, the
 *  back wall or the right ventricle for R). */
function territory(theta, s, out = [0, 0, 0]) {
	const d = wrapDeg(theta - HEART.grooveFront);
	const k = HEART.soft;
	// mid and apical thirds, beyond the first diagonal: never the base
	const below = 1 - sstep(0.6 - k, 0.6 + k * 0.4, s);
	// bio E-001 F2: lateral edge 30 degrees from the groove at mid level, 50
	// towards the apex (never the bed of the first diagonal or the left
	// border); the RV side of the groove fades in over 6 degrees
	const e0 = 30 + 20 * (1 - sstep(0.25, 0.45, s));
	const ant = sstep(-6, 0, d) * (1 - sstep(e0, e0 + 14, d));
	const apex = 1 - sstep(0.07, 0.15, s);
	const top = 1 - sstep(0.98, 1.05, s);
	const R = Math.min(1, Math.max(ant * below, apex)) * top;
	const g = sstep(70, 88, d) * (1 - sstep(140, 160, d));
	const b = d < 0 ? 1 - sstep(-14, -4, d) : sstep(140, 160, d);
	const G = Math.max(0, Math.min(1 - R, g * (1 - apex) * top));
	const B = Math.max(0, Math.min(1 - R - G, b * (1 - apex * 0.9) * top));
	out[0] = R;
	out[1] = G;
	out[2] = B;
	return out;
}

/* ------------------------------------------------------------------ */
/* Geometry builder                                                     */
/* ------------------------------------------------------------------ */

/** The LAD course (theta, s); bio E-001 F5: it wraps the apex by crossing
 *  the tip and running a few cm up the posterior groove (-170 = 190). */
/** The second and third diagonals (theta, s). */
const D1_PAIRS = [[32, 0.8], [50, 0.72], [67, 0.6], [80, 0.48]];
// E-003 / bio E-002 H3 b: D2 a little higher, D3 nearer the apex (as
// tools/blender/heart.py), so 2 spots fit 1.5 cm clear of every vessel
const D2_PAIRS = [[28.5, 0.6], [46, 0.52], [63, 0.44], [76, 0.36]];
const D3_PAIRS = [[27, 0.28], [38, 0.19], [48, 0.11]];
const LAD_PAIRS = [[52, 0.995], [44, 0.95], [33, 0.84], [30.5, 0.745], [28.5, 0.62], [27.5, 0.42], [26.5, 0.22], [29, 0.1], [30, 0.04], [60, 0.012], [150, 0.012], [190, 0.03], [190, 0.07]];

/** Stand tilt about z (HEART_LAYOUT.tilt): bio E-001 F1 authors the great
 *  vessels in the DISPLAY frame (room vertical up, xd + = the patient's
 *  left) and turns them into the heart frame (same numbers as heart.py). */
const TILT = 42 * DEG;
function displayToHeart(xd, yd, z) {
	return new THREE.Vector3(xd * Math.cos(TILT) + yd * Math.sin(TILT), -xd * Math.sin(TILT) + yd * Math.cos(TILT), z);
}

const BAND = Object.freeze({ muscle: 0, atrium: 1, fat: 2, coronary: 3, vessel: 4, cap: 5, cut: 6 });

function createBuilder() {
	const P = [];
	const N = [];
	const C = [];
	const B = [];
	const I = [];
	let n = 0;
	return {
		vert(p, nrm, col, band) {
			P.push(p.x, p.y, p.z);
			N.push(nrm.x, nrm.y, nrm.z);
			C.push(col[0], col[1], col[2], col[3]);
			B.push(band[0], band[1], band[2], band[3]);
			return n++;
		},
		grid(cols, rows, closedU, f) {
			const base = n;
			const cu = closedU ? cols : cols + 1;
			for (let j = 0; j <= rows; j++) for (let i = 0; i < cu; i++) f(i, j);
			for (let j = 0; j < rows; j++)
				for (let i = 0; i < cols; i++) {
					const i1 = closedU ? (i + 1) % cols : i + 1;
					const a = base + j * cu + i;
					const b = base + j * cu + i1;
					const c = base + (j + 1) * cu + i;
					const d = base + (j + 1) * cu + i1;
					I.push(a, c, b, b, c, d);
				}
		},
		tri(a, b, c) {
			I.push(a, b, c);
		},
		get count() {
			return n;
		},
		finish(name) {
			// orient every triangle with its vertex normals (outward), so
			// the one-sided program culls the inside
			for (let t = 0; t < I.length; t += 3) {
				const [a, b, c] = [I[t] * 3, I[t + 1] * 3, I[t + 2] * 3];
				const ux = P[b] - P[a];
				const uy = P[b + 1] - P[a + 1];
				const uz = P[b + 2] - P[a + 2];
				const vx = P[c] - P[a];
				const vy = P[c + 1] - P[a + 1];
				const vz = P[c + 2] - P[a + 2];
				const nx = uy * vz - uz * vy;
				const ny = uz * vx - ux * vz;
				const nz = ux * vy - uy * vx;
				const mx = N[a] + N[b] + N[c];
				const my = N[a + 1] + N[b + 1] + N[c + 1];
				const mz = N[a + 2] + N[b + 2] + N[c + 2];
				if (nx * mx + ny * my + nz * mz < 0) {
					const tmp = I[t + 1];
					I[t + 1] = I[t + 2];
					I[t + 2] = tmp;
				}
			}
			const g = new THREE.BufferGeometry();
			g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
			g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
			g.setAttribute('color', new THREE.Float32BufferAttribute(C, 4));
			g.setAttribute('aBand', new THREE.Float32BufferAttribute(B, 4));
			g.setIndex(I);
			g.computeBoundingBox();
			g.computeBoundingSphere();
			// room for the beat (base descent, twist)
			g.boundingSphere.radius += 0.04;
			g.name = name;
			return g;
		},
	};
}

const ZERO4 = [0, 0, 0, 0];

function buildVentricles(bd) {
	const nT = 72;
	const nS = 52;
	const p = new THREE.Vector3();
	const nrm = new THREE.Vector3();
	const terr = [0, 0, 0];
	const rnd = seededRandom(17);
	const jitter = Array.from({ length: 64 }, () => rnd());
	bd.grid(nT, nS, true, (i, j) => {
		const theta = -180 + (360 * i) / nT;
		// denser near the apex and the base
		const u = j / nS;
		const s = 1.14 * (u < 0.5 ? 0.5 * Math.pow(2 * u, 1.25) : 1 - 0.5 * Math.pow(2 - 2 * u, 1.1));
		ventPoint(theta, s, 0, p);
		ventNormal(theta, s, nrm);
		territory(theta, s, terr);
		const d = wrapDeg(theta - HEART.grooveFront);
		const grooveMask = Math.max(gauss(d, 12), gauss(wrapDeg(theta - HEART.grooveBack), 12)) * sstep(0.05, 0.25, s);
		const occ = 1 - 0.22 * grooveMask - 0.32 * gauss(s - 1.0, 0.06) - 0.15 * sstep(1.03, 1.12, s);
		// thin fat over the right ventricle near the base and along the acute
		// margin (R11 Q2); none near the apex scar patch
		const rvFree = sstep(-150, -110, theta) * (1 - sstep(-30, 0, theta));
		const fat = Math.min(0.75, sstep(0.1, 0.75, 0.7 * rvFree * sstep(0.8, 0.96, s) + 0.6 * gauss(wrapDeg(theta + 98), 9) * sstep(0.35, 0.9, s) + 0.3 * rvFree * jitter[(i * 7 + j) % 64] * sstep(0.7, 0.95, s)));
		// scar surface patch (state d): inside R, near the apex only, front
		// of the left ventricle, irregular border (F-192, bio A-7)
		const wob = 0.04 * Math.sin(theta * 0.21) * Math.sin(s * 31) + 0.03 * Math.sin(theta * 0.47 + s * 13);
		const scar = sstep(0.62, 0.8, terr[0]) * (1 - sstep(0.2 + wob, 0.27 + wob, s)) * sstep(-8, 4, d) * (1 - sstep(55 + wob * 300, 72, d));
		bd.vert(p, nrm, [terr[0], terr[1], terr[2], 0], [BAND.muscle, occ, fat, scar]);
	});
}

/** An ellipsoid lobe (atrium, auricle) with optional wrinkles. */
function buildLobe(bd, o) {
	const nU = o.nU || 24;
	const nV = o.nV || 16;
	const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(...(o.rot || [0, 0, 0])));
	const p = new THREE.Vector3();
	const nrm = new THREE.Vector3();
	bd.grid(nU, nV, true, (i, j) => {
		const u = (2 * Math.PI * i) / nU;
		const v = Math.PI * (0.02 + (0.96 * j) / nV);
		const sx = Math.sin(v) * Math.cos(u);
		const sy = Math.cos(v);
		const sz = Math.sin(v) * Math.sin(u);
		let k = 1;
		if (o.wrinkle) k += o.wrinkle * Math.sin(u * 7 + v * 3) * Math.sin(v * 9) + o.wrinkle * 0.6 * Math.sin(u * 13);
		if (o.lobe) k += o.lobe * Math.sin(u * 3 + 1) * Math.sin(v);
		p.set(sx * o.r[0] * k, sy * o.r[1] * k, sz * o.r[2] * k).applyQuaternion(q).add(o.c);
		nrm.set(sx / o.r[0], sy / o.r[1], sz / o.r[2]).normalize().applyQuaternion(q);
		const occ = o.occ === undefined ? 0.9 : o.occ;
		bd.vert(p, nrm, [0, 0, 0, o.atrial === undefined ? 1 : o.atrial], [o.band, occ - (o.wrinkle ? 0.12 * Math.max(0, -Math.sin(u * 7 + v * 3)) : 0), 0, 0]);
	});
}

/** A swept tube along a curve, radius r(t), band, colour weights per
 *  ring from `weightAt(t)`; optional flat caps (Model Cap) at the ends. */
function buildTube(bd, o) {
	const curve = o.curve;
	const segs = o.segs;
	const radial = o.radial || 8;
	const frames = curve.computeFrenetFrames(segs, false);
	const p = new THREE.Vector3();
	const nrm = new THREE.Vector3();
	const c = new THREE.Vector3();
	const w = [0, 0, 0, 0];
	bd.grid(radial, segs, true, (i, j) => {
		const t = j / segs;
		curve.getPointAt(t, c);
		const a = (2 * Math.PI * i) / radial;
		const r = o.radius(t);
		nrm.copy(frames.normals[j]).multiplyScalar(Math.cos(a)).addScaledVector(frames.binormals[j], Math.sin(a)).normalize();
		p.copy(c).addScaledVector(nrm, r);
		if (o.weightAt) o.weightAt(t, w);
		const occ = o.occAt ? o.occAt(t) : 0.92;
		bd.vert(p, nrm, w, [o.band, occ, 0, 0]);
	});
	const cap = (t, sign) => {
		curve.getPointAt(t, c);
		const j = Math.round(t * segs);
		const tan = frames.tangents[j].clone().multiplyScalar(sign);
		const r = o.radius(t);
		const centre = bd.vert(c, tan, o.weightAt ? o.weightAt(t, [0, 0, 0, 0]) : ZERO4, [BAND.cap, 0.95, 0, 0]);
		const ring = [];
		for (let i = 0; i < radial; i++) {
			const a = (2 * Math.PI * i) / radial;
			nrm.copy(frames.normals[j]).multiplyScalar(Math.cos(a)).addScaledVector(frames.binormals[j], Math.sin(a));
			p.copy(c).addScaledVector(nrm, r * 1.01);
			ring.push(bd.vert(p, tan, ZERO4, [BAND.cap, 0.8, 0, 0]));
		}
		for (let i = 0; i < radial; i++) {
			const a = ring[i];
			const b = ring[(i + 1) % radial];
			if (sign > 0) bd.tri(centre, a, b);
			else bd.tri(centre, b, a);
		}
	};
	if (o.capEnd) cap(1, 1);
	if (o.capStart) cap(0, -1);
}

/** (theta, s) along a pair list at parameter t (by index, for weights). */
function pairAt(pairs, t) {
	const f = t * (pairs.length - 1);
	const i = Math.min(pairs.length - 2, Math.floor(f));
	const k = f - i;
	return [pairs[i][0] + (pairs[i + 1][0] - pairs[i][0]) * k, pairs[i][1] + (pairs[i + 1][1] - pairs[i][1]) * k];
}

/** Lobulated fat ribbon lying in a groove along (theta, s) pairs. */
function buildFatRibbon(bd, o) {
	const pairs = o.pairs;
	const segs = o.segs;
	const across = o.across || 6;
	const p = new THREE.Vector3();
	const nrm = new THREE.Vector3();
	const terr = [0, 0, 0];
	const L = HEART.ventricleLength;
	bd.grid(across, segs, false, (i, j) => {
		const t = j / segs;
		const [th, s] = o.closed ? [o.pairs[0][0] + (o.pairs[1][0] - o.pairs[0][0]) * t, o.pairs[0][1]] : pairAt(pairs, t);
		const [th2, s2] = o.closed ? [th + 1, s] : pairAt(pairs, Math.min(1, t + 0.01));
		const r = Math.max(0.02, ventRadius(th, s));
		// direction across the path in arc space -> parameter deltas
		let du = (th2 - th) * DEG * r;
		let dv = (s2 - s) * L;
		const len = Math.hypot(du, dv) || 1;
		du /= len;
		dv /= len;
		const k = (i / across) * 2 - 1;
		const w = o.width(t) / 2;
		const thK = th + ((-dv * w * k) / r) / DEG;
		const sK = s + (du * w * k) / L;
		const lobe = 0.3 * Math.sin(t * 61 + k * 3) * Math.sin(t * 23);
		const h = o.height(t) * Math.pow(Math.max(0, 1 - k * k), 0.45) * (1 + lobe) + 0.0008;
		ventPoint(thK, sK, h, p);
		ventNormal(thK, sK, nrm);
		territory(thK, sK, terr);
		bd.vert(p, nrm, [terr[0], terr[1], terr[2], 0], [BAND.fat, 0.85 + 0.15 * (1 - Math.abs(k)), 0, 0]);
	});
}

/** The whole heart (rest pose). Returns the geometry and anchor points. */
function buildHeartGeometry() {
	const bd = createBuilder();
	const L = HEART.ventricleLength;
	buildVentricles(bd);
	const V = (x, y, z) => new THREE.Vector3(x, y, z);
	// Atria and auricles (K.3.2): right atrium on the student's left with
	// its wrinkled ear over the aortic root; left auricle peeking out at
	// the upper left of the left ventricle beside the pulmonary trunk.
	buildLobe(bd, { c: V(-0.08, L + 0.03, -0.006), r: [0.066, 0.06, 0.07], band: BAND.atrium, lobe: 0.05, occ: 1 });
	buildLobe(bd, { c: V(0.012, L + 0.028, -0.078), r: [0.066, 0.042, 0.05], band: BAND.atrium, nU: 20, nV: 12, occ: 1 });
	buildLobe(bd, { c: V(-0.042, L + 0.04, 0.066), r: [0.052, 0.026, 0.02], rot: [0.25, -0.55, 0.3], band: BAND.atrium, wrinkle: 0.1, nU: 26, nV: 14, occ: 1 });
	buildLobe(bd, { c: V(0.105, L - 0.002, 0.036), r: [0.044, 0.02, 0.024], rot: [0.15, 0.6, -0.35], band: BAND.atrium, wrinkle: 0.1, nU: 22, nV: 12, occ: 1 });
	// Great vessels with flat matte caps (a teaching model, never an open
	// lumen): aorta arching over the pulmonary bifurcation, three branch
	// stubs; pulmonary trunk in front and to the left of the aorta; venae
	// cavae; four pulmonary vein stubs at the back.
	const vessel = (pts, r0, r1, segs, radial, capS, capE) => {
		const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
		buildTube(bd, {
			curve,
			segs,
			radial,
			band: BAND.vessel,
			radius: (t) => r0 + (r1 - r0) * t,
			occAt: (t) => 0.75 + 0.2 * sstep(0, 0.25, t),
			capStart: capS,
			capEnd: capE,
		});
		return curve;
	};
	const D = displayToHeart;
	const UP = D(0, 1, 0);
	const aorta = vessel([V(-0.012, L - 0.01, 0.015), D(-0.172, 0.215, 0.02), D(-0.182, 0.27, 0.014), D(-0.18, 0.318, -0.01), D(-0.158, 0.352, -0.05), D(-0.118, 0.364, -0.095), D(-0.086, 0.348, -0.135), D(-0.076, 0.31, -0.165), D(-0.079, 0.268, -0.174), D(-0.08, 0.24, -0.176)], 0.041, 0.034, 44, 18, false, true);
	// arch branches upright (brachiocephalic, left common carotid, left subclavian)
	const archPts = aorta.getSpacedPoints(160);
	const archAt = (xd) => {
		let best = archPts[0];
		let bd = 9;
		for (const p of archPts) {
			const dx = p.x * Math.cos(TILT) - p.y * Math.sin(TILT);
			const dy = p.x * Math.sin(TILT) + p.y * Math.cos(TILT);
			if (dy > 0.33 && Math.abs(dx - xd) < bd) {
				bd = Math.abs(dx - xd);
				best = p;
			}
		}
		return best;
	};
	for (const [xd, r, h, lean] of [[-0.16, 0.0165, 0.056, -0.006], [-0.126, 0.012, 0.054, 0], [-0.097, 0.013, 0.05, 0.008]]) {
		const a = archAt(xd);
		vessel([a.clone().addScaledVector(UP, -0.012), a.clone().addScaledVector(UP, h * 0.55).add(D(lean * 0.4, 0, 0.002)), a.clone().addScaledVector(UP, h).add(D(lean, 0, 0.003))], r, r * 0.9, 6, 10, false, true);
	}
	vessel([V(0.032, L - 0.06, 0.062), D(-0.11, 0.2, 0.095), D(-0.112, 0.236, 0.104), D(-0.104, 0.262, 0.076), D(-0.097, 0.277, 0.034)], 0.04, 0.036, 24, 16, false, false);
	vessel([D(-0.097, 0.277, 0.034), D(-0.066, 0.284, -0.003), D(-0.038, 0.279, -0.035)], 0.027, 0.024, 10, 12, false, true);
	vessel([D(-0.1, 0.276, 0.012), D(-0.15, 0.274, -0.056), D(-0.2, 0.272, -0.094), D(-0.252, 0.27, -0.104)], 0.026, 0.023, 12, 12, false, true);
	vessel([D(-0.262, 0.165, -0.01), D(-0.266, 0.245, -0.014), D(-0.268, 0.325, -0.018)], 0.03, 0.029, 10, 14, false, true);
	vessel([D(-0.24, 0.14, -0.05), D(-0.24, 0.085, -0.075), D(-0.242, 0.035, -0.085)], 0.028, 0.027, 6, 14, false, true);
	for (const [x0, y0, z0, x1, y1, z1] of [
		[-0.135, 0.235, -0.095, -0.09, 0.24, -0.122],
		[-0.135, 0.192, -0.095, -0.09, 0.19, -0.122],
		[-0.205, 0.235, -0.095, -0.25, 0.24, -0.128],
		[-0.205, 0.192, -0.095, -0.25, 0.19, -0.128],
	])
		vessel([D(x0, y0, z0), D((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), D(x1, y1, z1)], 0.014, 0.013, 5, 8, false, true);

	// Groove fat (K.3.2, F-177): the atrioventricular groove all round, the
	// anterior and posterior interventricular grooves, the acute margin.
	buildFatRibbon(bd, { pairs: [[-180, 0.975], [180, 0.975]], closed: true, segs: 96, width: () => 0.042, height: () => 0.013 });
	buildFatRibbon(bd, {
		pairs: [[44, 0.985], [33, 0.85], [29, 0.66], [28, 0.45], [27, 0.25], [29, 0.1]],
		segs: 44,
		width: (t) => 0.032 - 0.016 * t,
		height: (t) => 0.01 - 0.005 * t,
	});
	buildFatRibbon(bd, {
		pairs: [[-172, 0.985], [-171, 0.75], [-170, 0.5], [-168, 0.25], [-166, 0.12]],
		segs: 30,
		width: (t) => 0.028 - 0.014 * t,
		height: (t) => 0.009 - 0.004 * t,
	});
	buildFatRibbon(bd, { pairs: [[-96, 0.97], [-99, 0.75], [-102, 0.52], [-104, 0.36]], segs: 20, across: 4, width: (t) => 0.026 - 0.012 * t, height: (t) => 0.005 - 0.003 * t });

	// Coronary arteries (RIGHT-DOMINANT; K.3.2): painted tubes slightly
	// raised above the fat, tapering along their course.
	// The path is sampled densely in (theta, s) and mapped onto the surface,
	// so the tube follows the curvature (never a chord through the air);
	// in the grooves it lies half sunk in the fat (the LAD partly covered,
	// F-177), on the muscle it lies on the surface.
	const terr = [0, 0, 0];
	const artery = (pairs, r0, r1, segs, start = null, inFat = false) => {
		const pts = [];
		const n = segs * 2;
		for (let k = 0; k <= n; k++) {
			const [th, sv] = pairAt(pairs, k / n);
			const r = r0 + ((r1 - r0) * k) / n;
			const lift = (inFat ? 0.0085 * Math.min(1, sv / 0.3) : 0) + r * 0.55;
			pts.push(ventPoint(th, sv, lift));
		}
		if (start) pts.unshift(start.clone());
		const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
		buildTube(bd, {
			curve,
			segs,
			radial: 6,
			band: BAND.coronary,
			radius: (t) => r0 + (r1 - r0) * t,
			weightAt: (t, w) => {
				const [th, sv] = pairAt(pairs, start ? Math.max(0, t * 1.05 - 0.05) : t);
				territory(th, sv, terr);
				w[0] = terr[0];
				w[1] = terr[1];
				w[2] = terr[2];
				w[3] = 0;
				return w;
			},
			occAt: () => 0.95,
		});
		return curve;
	};
	const fatLift = (sv) => 0.0085 * Math.min(1, sv / 0.3);
	const LAD = LAD_PAIRS;
	artery(LAD, 0.0068, 0.0028, 56, V(0.018, L + 0.004, 0.04), true);
	artery(D1_PAIRS, 0.0042, 0.0022, 16);
	artery(D2_PAIRS, 0.0036, 0.002, 14);
	artery(D3_PAIRS, 0.003, 0.0018, 12);
	artery([[52, 0.995], [75, 0.995], [100, 0.99], [125, 0.98], [150, 0.97]], 0.006, 0.0035, 28, null, true);
	artery([[96, 0.99], [101, 0.82], [106, 0.62], [110, 0.42]], 0.004, 0.002, 14);
	artery([[-24, 0.995], [-55, 0.995], [-86, 0.995], [-116, 0.995], [-146, 0.99], [-171, 0.985]], 0.0068, 0.0045, 36, V(-0.024, L + 0.022, 0.052), true);
	artery([[-92, 0.99], [-98, 0.8], [-102, 0.6], [-104, 0.42]], 0.0035, 0.002, 12);
	artery([[-171, 0.985], [-171, 0.8], [-170, 0.55], [-168, 0.3], [-166, 0.15]], 0.0042, 0.0022, 22, null, true);
	// septal branches: only short origins that dive into the groove
	for (const s of [0.68, 0.52]) {
		const a = ventPoint(28, s, fatLift(s) + 0.002);
		const b = ventPoint(26, s - 0.04, -0.012);
		buildTube(bd, { curve: new THREE.CatmullRomCurve3([a, a.clone().lerp(b, 0.5), b]), segs: 3, radial: 5, band: BAND.coronary, radius: () => 0.0018, weightAt: (_t, w) => ((w[0] = 1), (w[1] = 0), (w[2] = 0), (w[3] = 0), w) });
	}
	const g = bd.finish('Heart_Geometry');
	const plaque = ventPoint(HEART.plaqueAt.theta, HEART.plaqueAt.s, fatLift(HEART.plaqueAt.s));
	const plaqueN = ventNormal(HEART.plaqueAt.theta, HEART.plaqueAt.s);
	return { geometry: g, plaque, plaqueN };
}

/** The cut face at mid-ventricle (K.3.7): a disc following the outline. */
function buildSliceGeometry() {
	const bd = createBuilder();
	const s = HEART.cutS;
	const nT = 72;
	const rows = [0, 0.3, 0.55, 0.75, 0.9, 1.0];
	const centre = new THREE.Vector3(0.012, s * HEART.ventricleLength, -0.006);
	const p = new THREE.Vector3();
	const q = new THREE.Vector3();
	const down = new THREE.Vector3(0, -1, 0);
	const terr = [0, 0, 0];
	bd.grid(nT, rows.length - 1, true, (i, j) => {
		const theta = -180 + (360 * i) / nT;
		ventPoint(theta, s, 0, q);
		p.copy(centre).lerp(q, rows[j]);
		p.y = centre.y;
		// region of this point of the cut (LV centre angle): segments 7, 8
		// (anterior, anteroseptal) = R
		const phi = Math.atan2(p.z - SLICE.lv[1], p.x - SLICE.lv[0]) / DEG;
		const r = sstep(45, 62, phi) * (1 - sstep(168, 185, phi < -90 ? phi + 360 : phi));
		territory(theta, s, terr);
		const R = Math.max(r * (1 - sstep(0.9, 1.0, rows[j]) * 0.0), rows[j] > 0.95 ? terr[0] : 0);
		const G = rows[j] > 0.95 ? terr[1] : Math.max(0, 1 - R) * sstep(-30, 10, -phi);
		const B = Math.max(0, 1 - R - G) * (rows[j] > 0.6 && p.x < 0 ? 1 : 0);
		bd.vert(p, down, [R, G, B, 0], [BAND.cut, rows[j], 0, 0]);
	});
	const g = bd.finish('Heart_Slice_Geometry');
	return g;
}


/* ------------------------------------------------------------------ */
/* The program                                                          */
/* ------------------------------------------------------------------ */

/** Cut-face layout (heart frame x, z at the cut; K.3.7): LV cavity centre
 *  and radius, RV crescent circle, LV outer circle (the septum's edge). */
const SLICE = Object.freeze({
	lv: [0.026, -0.002],
	lvR: 0.04,
	rv: [-0.05, 0.03],
	rvR: 0.046,
	lvOuterR: 0.07,
});

/** Hatch geometry at 1.80 m (K.3.6): lines about 1 cm wide, 3 cm apart. */
const HATCH = Object.freeze({ spacing: 0.028, halfWidth: 0.0048 });
/** Artery sections in the mid-ventricle cut (LAD front groove, the
 *  posterior descending branch of the right coronary at the back). */
const SLICE_ARTERIES = (() => {
	const a = ventPoint(HEART.grooveFront, HEART.cutS, 0.004);
	const b = ventPoint(HEART.grooveBack, HEART.cutS, 0.004);
	return { lad: [a.x, a.z], pda: [b.x, b.z] };
})();

const f5 = (v) => v.toFixed(5);

const VERTEX = /* glsl */ `
#include <common>
#include <fog_pars_vertex>
attribute vec4 aBand;
uniform vec2 uPhase;
uniform vec4 uContract;
uniform float uScar;
uniform float uTreeFloor;
uniform float uTreeWall;
uniform vec4 uFocus;
uniform vec4 uLadColumn;
uniform vec4 uLadGeo;
uniform float uLadWiden;
uniform float uLadSleeve;
uniform vec4 uHand;
varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying vec3 vRest;
varying vec4 vRegion;
varying vec4 vBand;
varying float vContractA;
varying vec2 vUv;
varying vec3 vM0;
varying vec3 vM1;
varying vec3 vM2;

void main() {
	vUv = uv;
	vec3 p = position;
	vec3 n = normal;
	${/* body vessel tree (band 7, Update 02): position = centreline, normal =
	   radial direction, aBand.z = true radius; the drawn radius never falls
	   under the floor angle (0.20 deg trunks, 0.15 deg branches and twigs,
	   UI-80) at this vertex's distance: X-35. No beat deformation. */ ''}
	if ( aBand.x > 6.5 ) {
		vec4 cw = modelMatrix * vec4( position, 1.0 );
		float sc = length( modelMatrix[ 0 ].xyz );
		${/* uv.y: the vertex's floor factor (vessel-tree.js: trunks 1.33,
		   veins 1.2 x their class, tapering towards spot ends and twig tips) */ ''}
		float fl = uTreeFloor * ( uv.y > 0.0 ? uv.y : ( color.r < 0.1 || ( color.r > 0.37 && color.r < 0.47 ) ? 1.33 : 1.0 ) );
		${/* L1 / L2: beyond the focus radius the tube thins to half and fades
		   into the room's clear colour (the fog colour, after the fog: the body
		   continues out of the view; never a cut end, never a needle); the
		   chest-wall vessels drawn away at L2 the same way (fo 1: not drawn) */ ''}
		float fo = uFocus.w > 0.0 ? smoothstep( uFocus.w * 0.7, uFocus.w, distance( position, uFocus.xyz ) ) : 0.0;
		fo = max( fo, uTreeWall * step( 1.5, color.b ) );
		float flR = fl * length( cameraPosition - cw.xyz ) / max( sc, 1e-5 );
		p = position + normal * max( aBand.z, flR ) * ( 1.0 - 0.5 * fo );
		vUv = vec2( uv.x, fo );
		vRest = position;
		vRegion = color;
		vBand = aBand;
		${/* band 7: how many floor widths wide the tube is drawn (1 = a thin
		   floor-sized line; the fragment keeps the rim to wider tubes) */ ''}
		vContractA = max( aBand.z, flR ) / max( flR, 1e-7 );
		vec4 tw = modelMatrix * vec4( p, 1.0 );
		vWorldPos = tw.xyz;
		vWorldNormal = normalize( mat3( modelMatrix ) * n );
		vM0 = vec3( 1.0, 0.0, 0.0 );
		vM1 = vec3( 0.0, 1.0, 0.0 );
		vM2 = vec3( 0.0, 0.0, 1.0 );
		vec4 mvPosition = viewMatrix * tw;
		gl_Position = projectionMatrix * mvPosition;
		#include <fog_vertex>
		return;
	}
	${/* the LAD's blood column narrows over the plaque (V.9.7, bio A-1; sim
	   uLadColumn.x = diameter narrowing at the throat): sin^2 up to the throat
	   at 0.4 of the plaque's length, cos^2 down beyond (age-u01 shape);
	   aBand.z = LAD s (m true), uLadGeo = (throat s, plaque length, radius)
	   L2 (body.js): the LAD's column drawn wider round the plaque place
	   (uLadWiden, 'enlarged' hook) so the narrowing reads from the seat;
	   back to the true width 2-3.5 cm (true) either side of the throat */ ''}
	if ( aBand.x > 2.5 && aBand.x < 3.5 && aBand.z > 0.0 && uLadGeo.w > 0.5 ) {
		float d = aBand.z - uLadGeo.x;
		float wid = 1.0 + ( uLadWiden - 1.0 ) * ( 1.0 - smoothstep( 0.02, 0.035, abs( d ) ) );
		float up = uLadGeo.y * 0.4;
		float dn = uLadGeo.y * 0.6;
		float prof = d < 0.0 ? pow( sin( 1.5708 * clamp( ( d + up ) / up, 0.0, 1.0 ) ), 2.0 ) : pow( cos( 1.5708 * clamp( d / dn, 0.0, 1.0 ) ), 2.0 );
		${/* with the plaque sleeve (uLadSleeve 1) the outer tube keeps its size
		   and the narrowed column is drawn as the red core inside it */ ''}
		p += normal * uLadGeo.z * ( ( wid - 1.0 ) - wid * uLadColumn.x * prof * ( 1.0 - uLadSleeve ) );
		${/* the hand copy's pinch (uHand.x, T-011): the column narrows further
		   at the same place, to nine tenths at most (never turned inside out) */ ''}
		p -= normal * uLadGeo.z * wid * prof * max( 0.0, 0.9 * uHand.x - uLadColumn.x * ( 1.0 - uLadSleeve ) );
	}
	float L = ${f5(HEART.ventricleLength)};
	float s = p.y / L;
	${/* great vessels and caps (bands 4, 5): R carries the E-003 fade-out of the
	   continued vessels (heart-glb.js), never a territory weight */ ''}
	vec4 w = aBand.x > 3.5 && aBand.x < 5.5 ? vec4( 0.0 ) : color;
	${/* per-vertex contraction: territories scaled by uContract; the scar 0 */ ''}
	float c = clamp( 1.0 - w.r * ( 1.0 - uContract.x ) - w.g * ( 1.0 - uContract.y ) - w.b * ( 1.0 - uContract.z ), 0.0, 1.0 );
	float scar = uScar * aBand.w;
	if ( aBand.x > 5.5 ) scar = uScar * w.r;
	c *= 1.0 - scar;
	${/* the hand copy's motion loss of the LAD's area (uHand.z, bio F-224) */ ''}
	c *= 1.0 - w.r * uHand.z;
	vContractA = c;
	float vent = ( 1.0 - w.a ) * ( 1.0 - smoothstep( 1.0, 1.12, s ) );
	float pv = uPhase.x;
	${/* twist about the long axis (apex +10, base -3 degrees), active */ ''}
	float tw = pv * mix( ${f5(HEART_BEAT.twistApexDeg * DEG)}, ${f5(HEART_BEAT.twistBaseDeg * DEG)}, clamp( s, 0.0, 1.0 ) ) * mix( 1.0, c, 0.8 ) * vent;
	float ct = cos( tw );
	float st = sin( tw );
	p.xz = mat2( ct, -st, st, ct ) * p.xz;
	n.xz = mat2( ct, -st, st, ct ) * n.xz;
	${/* small inward radial motion of the ventricles (never outward), active */ ''}
	vec2 h = normal.xz;
	float hl = length( h );
	if ( hl > 1e-4 ) p.xz -= ( h / hl ) * ${f5(HEART_BEAT.radialInward)} * 0.1 * pv * c * vent;
	${/* base descent towards a nearly still apex: passive for everyone */ ''}
	float desc = pow( clamp( s, 0.0, 1.0 ), 1.4 ) * ( s > 1.0 ? max( 0.0, 1.0 - ( s - 1.0 ) / 0.6 ) : 1.0 );
	p.y -= ${f5(HEART_BEAT.baseDescent * 0.36)} * pv * desc;
	${/* atria squeeze */ ''}
	p -= normal * ${f5(HEART_BEAT.atrialSqueeze * 0.06)} * uPhase.y * w.a;
	${/* scar slightly sunken where it shows on the surface (never a hole) */ ''}
	if ( aBand.x < 0.5 ) p -= normal * 0.0015 * uScar * aBand.w;
	vRest = position;
	vRegion = aBand.x > 3.5 && aBand.x < 5.5 ? color : w;
	vBand = aBand;
	vec4 wp = modelMatrix * vec4( p, 1.0 );
	vWorldPos = wp.xyz;
	vWorldNormal = normalize( mat3( modelMatrix ) * n );
	${/* heart frame (rest) -> world for the object-space normal map: the model
	   matrix after the beat's twist about the long axis */ ''}
	mat3 tw3 = mat3( ct, 0.0, -st, 0.0, 1.0, 0.0, st, 0.0, ct );
	mat3 m3 = mat3( modelMatrix ) * tw3;
	vM0 = m3[ 0 ];
	vM1 = m3[ 1 ];
	vM2 = m3[ 2 ];
	vec4 mvPosition = viewMatrix * wp;
	gl_Position = projectionMatrix * mvPosition;
	#include <fog_vertex>
}
`;

const FRAGMENT = /* glsl */ `
#include <common>
#include <fog_pars_fragment>
#include <dithering_pars_fragment>
uniform vec3 uKeyDir;
uniform vec3 uKeyColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uCol[ 12 ];
uniform vec2 uPhase;
uniform vec4 uContract;
uniform float uScar;
uniform vec4 uSupply;
uniform vec2 uOverlay; ${/* level 0-1, mode 1 single hatch, 2 cross, 3 stipple */ ''}
uniform vec4 uSpots[ 3 ];
uniform float uSpotsOn;
uniform vec4 uLocator; ${/* centre (rest), radius */ ''}
uniform vec3 uLocatorN;
uniform float uLocatorOn;
uniform vec3 uLocatorColor;
uniform vec2 uCut; ${/* on, cut height (rest) */ ''}
uniform float uDissolve;
${/* E-002 baked maps (uniform-gated, never a define: one program for every heart) */ ''}
uniform sampler2D uMapA; ${/* albedo (sRGB, lit palette values) with the fine cavity */ ''}
uniform sampler2D uMapN; ${/* object-space (heart frame, rest) normal * 0.5 + 0.5 */ ''}
uniform float uMapOn;
uniform vec3 uMapLit; ${/* 1 / lamp reference (litFrom) */ ''}
uniform float uArteryPaint; ${/* 0 natural colour .. 1 Coronary Paint (X-28) */ ''}
${/* Update 02 (V.9.1, V.9.5, V.9.7): vessels show their blood in the body */ ''}
uniform float uVesselBlood;
uniform vec3 uTreeCol[ 10 ];
uniform vec4 uFlowX;
uniform vec4 uPulse;
uniform vec4 uLadColumn; ${/* sim: narrowing 0..1, plaque mm, plug 0..1, pulse past the spot 0..1 */ ''}
uniform vec4 uLadFlow; ${/* sim: streaks upstream, beyond the spot, pulse beyond, - */ ''}
uniform vec4 uLadGeo; ${/* throat s (m true), plaque length (m true), LAD radius (model m), on 0/1 */ ''}
uniform float uOverlayEdge; ${/* dashed outline level (-1 = follow the overlay level) */ ''}
uniform float uLadSleeve; ${/* 1 = the plaque drawn as a pale sleeve round the narrowed column (L2) */ ''}
uniform vec3 uLadPlaque; ${/* its colour (Cap Ivory, lit) */ ''}
${/* the heart in the hand (T-011, D-056; hands-kit.js createHandHeart): x the
   LAD pinched shut 0..1, y supply overlay level, z motion lost by the LAD's
   area, w coronary glow. Each only ADDS to the story's own values (the
   larger shows); all 0 = exactly the picture without it. No tissue colour
   changes (bio F-224, F-241). */ ''}
uniform vec4 uHand;
varying vec2 vUv;
varying vec3 vM0;
varying vec3 vM1;
varying vec3 vM2;
varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying vec3 vRest;
varying vec4 vRegion;
varying vec4 vBand;
varying float vContractA;

float h31( vec3 p ) { return fract( sin( dot( p, vec3( 127.1, 311.7, 74.7 ) ) ) * 43758.5453 ); }

${/* distance (m) to the nearest hatch line centre in rest coordinates */ ''}
float hatchDist( vec3 p, vec3 dir ) {
	float S = ${f5(HATCH.spacing)};
	return abs( fract( dot( p, dir ) / S + 0.5 ) - 0.5 ) * S;
}

${/* streak dash 0..1 on a soft 30 % duty (s, travel and spacing in metres);
   lane (0..1 round the tube, the tree's uv.x) splits the tube into three
   staggered lanes, so the flow reads as fine flecks, never as rings */ ''}
float dashAt( float s, float x, float spacing, float phase, float lane ) {
	float l = floor( fract( lane ) * 3.0 );
	float u = fract( ( s - x ) / spacing + phase + l * 0.37 );
	float across = 1.0 - smoothstep( 0.25, 0.5, abs( fract( lane * 3.0 ) - 0.5 ) );
	return smoothstep( 0.0, 0.08, u ) * ( 1.0 - smoothstep( 0.2, 0.3, u ) ) * mix( 1.0, across, step( 0.0, lane ) );
}

void main() {
	int band = int( vBand.x + 0.5 );
	${/* band 7: vUv.y = the focus / wall fade (vertex): gone at the end */ ''}
	if ( band == 7 && vUv.y > 0.985 ) discard;
	${/* dithered dissolve (cut form swap, K.3.7): stable object-space noise */ ''}
	if ( uDissolve > 0.0 && h31( floor( vRest * 900.0 ) ) < uDissolve ) discard;
	${/* E-003 upright presentation: the continued great vessels fade out over
	   their last few cm (same stable object-space dither as the dissolve) */ ''}
	if ( ( band == 4 || band == 5 ) && vRegion.r > 0.001 && h31( floor( vRest * 900.0 ) + 17.0 ) < vRegion.r ) discard;
	${/* the cross-cut form: the part below the cut is not drawn
	   the cut form shows no great vessels (bands 4, 5): their continuations
	   would spread past the cutaway's ends and into zone M (xr, D-034); and
	   (bio E3-12) nothing above one smooth plane under the AV groove: a
	   clean ventricular slab, never frayed atria or auricle edges */ ''}
	if ( uCut.x > 0.5 && ( ( band != 6 && ( vRest.y < uCut.y || vRest.y > ${f5(HEART.cutTopS * HEART.ventricleLength)} - ( band == 3 ? ${f5(HEART.cutTopVessel)} : 0.0 ) ) ) || band == 4 || band == 5 ) ) discard;
	${/* maps sampled in uniform control flow (mip selection needs derivatives) */ ''}
	vec4 tA = texture2D( uMapA, vUv );
	vec4 tN = texture2D( uMapN, vUv );
	bool mapped = uMapOn > 0.5 && band != 6;
	vec3 mapAlb = tA.rgb * uMapLit;
	float occ = band == 7 ? 1.0 : vBand.y;
	vec3 albedo = uCol[ 0 ];
	float gloss = 1.0;
	bool unlit = false;
	if ( band == 0 ) {
		albedo = mapped ? mapAlb : mix( uCol[ 0 ], uCol[ 2 ] * 0.86, vBand.z );
		${/* scar: pale, fine fibrous streaks, the same sheen (F-192, bio A-8) */ ''}
		float scar = uScar * vBand.w;
		if ( scar > 0.001 ) {
			float streak = 0.9 + 0.1 * sin( vRest.x * 700.0 + vRest.y * 260.0 + sin( vRest.z * 400.0 ) * 2.0 );
			albedo = mix( albedo, uCol[ 6 ] * streak, smoothstep( 0.05, 0.6, scar ) );
		}
	} else if ( band == 1 ) {
		albedo = mapped ? mapAlb : uCol[ 1 ];
	} else if ( band == 2 ) {
		${/* lobulated groove fat: soft lobules, a slightly tighter sheen */ ''}
		float lob = sin( vRest.x * 520.0 + sin( vRest.z * 310.0 ) ) * sin( vRest.y * 470.0 + vRest.z * 300.0 );
		albedo = uCol[ 2 ] * ( 0.84 + 0.1 * lob );
		gloss = 1.25;
	} else if ( band == 3 ) {
		albedo = mapped ? mix( mapAlb, uCol[ 3 ], uArteryPaint ) : uCol[ 3 ];
		albedo = mix( albedo, uTreeCol[ 0 ], uVesselBlood );
		${/* coronary glow: Coronary Paint, lifted (X-28 TINT: label while on) */ ''}
		albedo = mix( albedo, uCol[ 3 ] * 1.25, uHand.w );
		gloss = 1.1;
	} else if ( band == 4 ) {
		albedo = mapped ? mapAlb : uCol[ 4 ];
		albedo = mix( albedo, uTreeCol[ vBand.z > 1.5 ? 1 : 0 ], uVesselBlood * step( 0.5, vBand.z ) );
		gloss = 0.35;
	} else if ( band == 5 ) {
		albedo = mapped ? mapAlb : uCol[ 5 ];
		albedo = mix( albedo, uTreeCol[ vBand.z > 1.5 ? 1 : 0 ], uVesselBlood * step( 0.5, vBand.z ) );
		gloss = 0.0;
	} else if ( band == 7 ) {
		${/* the blood in a see-through vessel: tier and oxygen pick the colour,
		   the twig ends fade to Network Mist (V.9.1) */ ''}
		int ci = int( vRegion.r * 16.0 + 0.5 );
		int tc = ci >= 6 ? ci - 6 : ci;
		albedo = mix( uTreeCol[ tc ], uTreeCol[ 6 ], vBand.w );
		${/* oxygen-rich (bright red) tubes carry a soft wet sheen, the dark
		   plum ones stay nearly matte: a second cue beside the value (V.10.1) */ ''}
		gloss = tc == 0 || tc == 2 ? 0.75 : tc == 4 ? 0.35 : 0.12;
	} else if ( band == 6 ) {
		${/* the cut face: a matte specimen face (K.3.7) */ ''}
		gloss = 0.0;
		vec2 q = vRest.xz;
		vec2 dl = q - vec2( ${f5(SLICE.lv[0])}, ${f5(SLICE.lv[1])} );
		float phi = atan( dl.y, dl.x ) / 0.0174533;
		float ant = smoothstep( 45.0, 62.0, phi ) * ( 1.0 - smoothstep( 168.0, 185.0, phi < -90.0 ? phi + 360.0 : phi ) );
		${/* the living ring thickens with the beat (mostly inward); the scar
		   does not; the scar wall is two thirds to three quarters as thick */ ''}
		float cLocal = mix( 1.0, mix( uContract.x, 0.0, uScar ), ant );
		float wob = 0.0025 * sin( phi * 0.05 + 1.3 ) + 0.0016 * sin( phi * 0.13 );
		float rCav = ${f5(SLICE.lvR)} * ( 1.0 - 0.24 * uPhase.x * cLocal ) + 0.009 * uScar * ant;
		float dLv = length( dl );
		vec2 dr = q - vec2( ${f5(SLICE.rv[0])}, ${f5(SLICE.rv[1])} );
		bool rv = length( dr ) < ${f5(SLICE.rvR)} * ( 1.0 - 0.15 * uPhase.x ) && dLv > ${f5(SLICE.lvOuterR)} && vBand.y < 0.86;
		albedo = uCol[ 0 ] * ( 0.9 + 0.1 * sin( phi * 3.1 + dLv * 900.0 ) );
		${/* scar: an inner band of the front wall and the front septum that
		   does not reach the outer side here (bio A-7); irregular border */ ''}
		float scarBand = uScar * ant * ( 1.0 - smoothstep( rCav + 0.011 + wob, rCav + 0.015 + wob, dLv ) );
		albedo = mix( albedo, uCol[ 6 ] * ( 0.92 + 0.08 * sin( phi * 9.0 + dLv * 1400.0 ) ), scarBand );
		${/* groove fat at the two grooves, with the artery sections */ ''}
		float thq = atan( q.x - 0.012, q.y + 0.006 ) / 0.0174533;
		float dF = mod( thq - ${f5(HEART.grooveFront)} + 540.0, 360.0 ) - 180.0;
		float dB = mod( thq - ${f5(HEART.grooveBack)} + 540.0, 360.0 ) - 180.0;
		float fat = smoothstep( 0.86, 0.93, vBand.y ) * max( exp( - dF * dF / 120.0 ), exp( - dB * dB / 120.0 ) );
		albedo = mix( albedo, uCol[ 2 ], fat );
		vec2 lad = q - vec2( ${f5(SLICE_ARTERIES.lad[0])}, ${f5(SLICE_ARTERIES.lad[1])} );
		vec2 pda = q - vec2( ${f5(SLICE_ARTERIES.pda[0])}, ${f5(SLICE_ARTERIES.pda[1])} );
		float art = min( length( lad ), length( pda ) );
		if ( art < 0.0045 ) albedo = art < 0.0024 ? uCol[ 7 ] : uCol[ 3 ];
		if ( dLv < rCav || rv ) { albedo = uCol[ 7 ]; unlit = true; }
	}
	${/* the clot's plug at the LAD's throat ("what if", V.9.7): dark red, paler
	   at its platelet-rich upstream head; never black */ ''}
	float ladD = vBand.z - uLadGeo.x;
	bool lad = band == 3 && vBand.z > 0.0 && uLadGeo.w > 0.5;
	float plug = 0.0;
	${/* L2 (body.js): the plaque in the see-through wall as a pale sleeve; the
	   blood column inside it is the red core whose width (across the tube as
	   seen) is the lumen's share of the diameter (V.10.1; bio to confirm) */ ''}
	if ( lad && uLadSleeve > 0.5 && uLadColumn.x > 0.0 ) {
		float up = uLadGeo.y * 0.4;
		float dn = uLadGeo.y * 0.6;
		float prof = ladD < 0.0 ? pow( sin( 1.5708 * clamp( ( ladD + up ) / up, 0.0, 1.0 ) ), 2.0 ) : pow( cos( 1.5708 * clamp( ladD / dn, 0.0, 1.0 ) ), 2.0 );
		float keep = 1.0 - uLadColumn.x * prof;
		float cv = dot( normalize( vWorldNormal ), normalize( cameraPosition - vWorldPos ) );
		float off = sqrt( max( 0.0, 1.0 - cv * cv ) );
		float sleeve = smoothstep( keep - 0.06, keep + 0.04, off ) * smoothstep( 0.02, 0.12, prof );
		albedo = mix( albedo, uLadPlaque, sleeve );
	}
	if ( lad && uLadColumn.z > 0.0 ) {
		${/* short, at the throat (about 6-7 mm true), never a growing worm */ ''}
		plug = ( 1.0 - smoothstep( 0.0028, 0.004, abs( ladD ) ) ) * uLadColumn.z;
		albedo = mix( albedo, mix( uTreeCol[ 9 ], uTreeCol[ 9 ] * 1.45, smoothstep( -0.0015, -0.0035, ladD ) ), plug );
	}
	${/* wet film strength per band (R12 Q2.6): fat wettest, muscle and veins
	   wet, atria a little less, great vessels glossy below the pericardial
	   reflection and satin above it, caps matte. Fat is told from muscle by
	   the albedo (fat G/R about 0.7 in linear light, muscle about 0.16). */ ''}
	float fatty = smoothstep( 0.3, 0.6, mapAlb.g / max( mapAlb.r, 0.001 ) );
	float wet = band == 7 ? 0.25 : band == 5 ? 0.0 : band == 4 ? mix( 0.32, 0.7, 1.0 - smoothstep( ${f5(HEART.ventricleLength + 0.035)}, ${f5(HEART.ventricleLength + 0.07)}, vRest.y ) ) : band == 3 ? 0.85 : mix( mix( 0.82, 1.0, fatty ), 0.72, vRegion.a );
	${/* E-003 (R12 Q2.6, bio E-002 H7 e): with the maps the adventitia above the
	   pericardial reflection is satin-matte (no plastic sheen), below it wet
	   bio E-003 n-1: the caval and pulmonary veins stay matte (H7) wherever
	   they lie: told from the arteries' adventitia by the baked albedo
	   (venous mauve-pink G/R about 0.63 in linear light, adventitia 0.84) */ ''}
	if ( mapped && band == 4 ) wet *= smoothstep( 0.7, 0.78, mapAlb.g / max( mapAlb.r, 0.001 ) );
	if ( mapped ) gloss = band == 4 ? 0.3 + 0.7 * smoothstep( 0.35, 0.7, wet ) : smoothstep( 0.0, 0.3, wet );
	if ( mapped && band == 4 ) wet *= smoothstep( 0.3, 0.7, wet );
	${/* the clot's plug is matte (no wet glint that would read as a light spot) */ ''}
	wet *= 1.0 - plug;
	gloss *= 1.0 - plug;
	albedo *= occ;
	${/* supply overlay (diagram, X-30): pattern + lightness, never hue alone */ ''}
	float level = max( uOverlay.x, uHand.y );
	float m = uOverlay.y > 2.5 ? uScar * ( band == 0 ? vBand.w : 0.0 ) : dot( vRegion, uSupply );
	m = max( m, vRegion.r * step( 0.001, uHand.y ) );
	float spot = 0.0;
	float spotEdge = 0.0;
	if ( uSpotsOn > 0.5 ) {
		for ( int i = 0; i < 3; i++ ) {
			float d = distance( vRest, uSpots[ i ].xyz );
			float r = uSpots[ i ].w;
			spot = max( spot, 1.0 - smoothstep( r - 0.0006, r, d ) );
			spotEdge = max( spotEdge, 1.0 - smoothstep( 0.0016, 0.0026, abs( d - r ) ) );
		}
	}
	vec3 hatchDir = normalize( vec3( 0.71, 0.71, 0.0 ) );
	float dash = step( 0.45, fract( dot( vRest, vec3( 0.58, 0.58, 0.58 ) ) / 0.018 ) );
	if ( band != 5 && band != 3 && band != 4 && band != 7 && ( max( level, uOverlayEdge ) > 0.001 || spot > 0.001 || spotEdge > 0.001 ) ) {
		float inR = smoothstep( 0.45, 0.6, m ) * level;
		float region = max( inR, spot );
		albedo = mix( albedo, uCol[ 8 ] * occ, 0.85 * region );
		float hd = hatchDist( vRest, hatchDir );
		float pattern = 1.0 - smoothstep( ${f5(HATCH.halfWidth - 0.0007)}, ${f5(HATCH.halfWidth)}, hd );
		if ( uOverlay.y > 1.5 && uOverlay.y < 2.5 && spot < 0.5 ) pattern = max( pattern, 1.0 - smoothstep( ${f5(HATCH.halfWidth - 0.0007)}, ${f5(HATCH.halfWidth)}, hatchDist( vRest, normalize( vec3( -0.71, 0.71, 0.0 ) ) ) ) );
		if ( uOverlay.y > 2.5 && spot < 0.5 ) pattern = 1.0 - smoothstep( 0.0028, 0.0036, length( fract( vRest / 0.016 ) - 0.5 ) * 0.016 );
		albedo = mix( albedo, uCol[ 9 ], pattern * region );
		${/* dashed outline at the border of the region and round each spot */ ''}
		float edge = max( uOverlayEdge >= 0.0 ? uOverlayEdge : level, uHand.y ) * ( 1.0 - smoothstep( 0.0, 1.8 * fwidth( m ), abs( m - 0.5 ) ) );
		albedo = mix( albedo, uCol[ 9 ], max( edge, spotEdge ) * dash );
	}
	vec3 N = normalize( vWorldNormal );
	vec3 V = normalize( cameraPosition - vWorldPos );
	if ( dot( N, V ) < 0.0 ) N = -N;
	vec3 Ng = N;
	${/* baked OBJECT-space normal (heart frame, rest pose; no tangents in the
	   GLB): turned by the twist and the model matrix. Its length after the
	   mip filter tells how varied the relief under the pixel is (Toksvig). */ ''}
	vec3 mapN = tN.xyz * 2.0 - 1.0;
	float nLen = length( mapN );
	vec3 Nm = normalize( mat3( vM0, vM1, vM2 ) * mapN );
	if ( dot( Nm, V ) < -0.2 ) Nm = Ng;
	${/* screen-space change of the shading normal (geometric specular AA) */ ''}
	vec3 dNx = dFdx( Nm );
	vec3 dNy = dFdy( Nm );
	if ( mapped ) N = Nm;
	${/* soft low-frequency surface undulation (no striation, R11 Q2) */ ''}
	else if ( band <= 2 ) N = normalize( N + 0.05 * vec3( sin( vRest.y * 70.0 + vRest.z * 31.0 ), sin( vRest.x * 63.0 ), sin( vRest.y * 57.0 + vRest.x * 40.0 ) ) );
	vec3 colour;
	if ( unlit ) {
		colour = albedo;
	} else {
		float ndl = dot( N, uKeyDir );
		${/* wrap lighting; with the maps the red wraps further than green and
		   blue (cheap subsurface scattering of muscle and fat) */ ''}
		vec3 wrapW = mapped ? mix( vec3( 0.5, 0.25, 0.2 ), vec3( 0.4, 0.35, 0.25 ), fatty ) : vec3( 0.35 );
		vec3 wrap = max( ( vec3( ndl ) + wrapW ) / ( 1.0 + wrapW ), 0.0 );
		vec3 fill = mix( uGroundColor, uSkyColor, 0.5 + 0.5 * N.y );
		colour = albedo * ( uKeyColor * wrap + fill * ( 0.55 + 0.45 * occ ) );
		${/* wet epicardium: broad low sheen from the analytic two-colour
		   reflection and a soft window lobe (F0 about 0.03; K.3.3, bio A-5) */ ''}
		float ndv = clamp( dot( N, V ), 0.0, 1.0 );
		float F = 0.03 + 0.42 * pow( 1.0 - ndv, 5.0 );
		vec3 R = reflect( -V, N );
		vec3 env = mix( uGroundColor, uSkyColor, smoothstep( -0.3, 0.6, R.y ) ) * 1.1;
		float lobe = pow( max( dot( R, uKeyDir ), 0.0 ), 22.0 );
		colour += gloss * occ * ( F * env * 0.8 + ( 0.05 + 0.6 * F ) * lobe * uKeyColor );
		if ( mapped ) {
			${/* wet film (R12 Q4.3): GGX, Kelemen visibility, Schlick F0 0.02
			   (water); film roughness 0.22 .. 0.11 from the baked mask,
			   widened by the screen-space normal change (Tokuyoshi-Kaplanyan,
			   variance 0.15, threshold 0.2) and by Toksvig from the mip-
			   shortened normal, so the many small highlights never crawl */ ''}
			float rough = mix( 0.22, 0.11, wet );
			float a2 = rough * rough * rough * rough;
			float kernel = min( 2.0 * 0.15 * ( dot( dNx, dNx ) + dot( dNy, dNy ) ), 0.2 );
			float toks = clamp( ( 1.0 - nLen ) / max( nLen, 0.001 ), 0.0, 0.5 );
			a2 = clamp( a2 + kernel + toks, 0.0, 1.0 );
			vec3 Hh = normalize( uKeyDir + V );
			float NdH = max( dot( N, Hh ), 0.0 );
			float NdL = max( dot( N, uKeyDir ), 0.0 );
			float LdH = max( dot( uKeyDir, Hh ), 0.05 );
			float dd = NdH * NdH * ( a2 - 1.0 ) + 1.0;
			float Dg = a2 / ( 3.14159 * dd * dd );
			float Fs = 0.02 + 0.98 * pow( 1.0 - LdH, 5.0 );
			float Fv = 0.02 + 0.98 * pow( 1.0 - ndv, 5.0 );
			vec3 envc = mix( uGroundColor, uSkyColor, smoothstep( -0.3, 0.6, R.y ) ) * 1.1;
			colour = colour * ( 1.0 - Fv * wet ) + wet * occ * ( uKeyColor * ( Dg * 0.25 / ( LdH * LdH ) * Fs * NdL ) + Fv * envc );
		}
	}
	${/* coronary glow: a steady self-lit share, so the arteries read in shade */ ''}
	if ( band == 3 ) colour += uHand.w * 0.3 * uCol[ 3 ];
	${/* flow streaks and the pulse light (V.9.5): lifted above the lit blood,
	   not darkened by the key; arteries outward, veins toward the heart */ ''}
	if ( band == 7 || lad ) {
		${/* pinched shut by the hand: nothing moves on beyond the place */ ''}
		float handOpen = 1.0 - smoothstep( 0.75, 1.0, uHand.x );
		float ndv = clamp( dot( N, V ), 0.0, 1.0 );
		int ci = band == 7 ? int( vRegion.r * 16.0 + 0.5 ) : 0;
		if ( band == 7 ) {
			${/* a round tube: the blood column a little deeper at the edges, and
			   the see-through wall showing as a soft pale rim where it is seen
			   edge-on (thicker artery walls: a brighter rim; V.10.1) */ ''}
			int tr = ci >= 6 ? ci - 6 : ci;
			float rim = pow( 1.0 - ndv, 3.0 );
			${/* only where the tube is drawn wider than about two floor widths: a
			   rim on a 2-3 px line would pale the whole line (thin pink sticks) */ ''}
			float wide = smoothstep( 1.4, 3.0, vContractA );
			colour *= 1.0 - ( 0.2 - 0.2 * ndv ) * ( 0.4 + 0.6 * wide );
			colour += uTreeCol[ 6 ] * uSkyColor * rim * ( tr == 0 || tr == 2 || tr == 4 ? 0.42 : 0.26 ) * ( 1.0 - vBand.w ) * wide;
		} else {
			colour *= 1.0 + 0.08 * pow( 1.0 - ndv, 3.0 );
		}
		bool veinFlow = ci >= 6;
		int ti = veinFlow ? ci - 6 : ci;
		float s = band == 7 ? vBand.y : vBand.z;
		float k = band == 7 ? vRegion.g : 1.0;
		float x = band == 7 ? ( veinFlow ? -uFlowX.y : uFlowX.x ) * k : uFlowX.z;
		float str = ( ti < 2 ? 1.0 : ti < 4 ? 0.6 : 0.0 ) * uFlowX.w * ( 1.0 - vBand.w );
		if ( lad ) str = uFlowX.w * mix( uLadFlow.x, uLadFlow.y * handOpen, step( uLadGeo.x, s ) );
		float dash = str > 0.0 ? dashAt( s, x, band == 7 ? 0.125 : 0.03, band == 7 ? vRegion.b : 0.0, band == 7 ? vUv.x : -1.0 ) * str : 0.0;
		vec3 fleck = uTreeCol[ ( ti == 1 || ti == 3 ) ? 8 : 7 ];
		colour = mix( colour, fleck * ( 0.75 + 0.25 * occ ), dash * 0.8 * ( 1.0 - plug ) );
		${/* pulse: a long soft cosine envelope at real speed (arteries only) */ ''}
		float pw = band == 7 ? vRegion.a : mix( 1.0, uLadFlow.z * handOpen, step( uLadGeo.x, s ) );
		float pd = s + ( lad ? 0.03 : 0.0 ) - uPulse.x;
		float env = abs( pd ) < uPulse.z ? 0.5 + 0.5 * cos( 3.14159 * pd / uPulse.z ) : 0.0;
		colour *= 1.0 + 0.3 * env * uPulse.y * pw * exp( -s / 1.6 ) * ( 1.0 - plug );
	}
	${/* locator ring (K.3.2, bio A-9): a dashed cyan circle round the spot,
	   lying over the surface (a darker gap inside the stroke), unlit */ ''}
	if ( uLocatorOn > 0.5 && band != 6 ) {
		vec3 dp = vRest - uLocator.xyz;
		vec3 t1 = normalize( cross( uLocatorN, vec3( 0.0, 1.0, 0.0 ) ) );
		vec3 t2 = cross( uLocatorN, t1 );
		vec2 uv = vec2( dot( dp, t1 ), dot( dp, t2 ) );
		float rr = length( uv );
		float near = 1.0 - smoothstep( 0.012, 0.03, abs( dot( dp, uLocatorN ) ) );
		float stroke = 1.0 - smoothstep( 0.0024, 0.003, abs( rr - uLocator.w ) );
		float gap = 1.0 - smoothstep( 0.0005, 0.0012, abs( rr - uLocator.w + 0.0036 ) );
		float dashes = step( 0.42, fract( atan( uv.y, uv.x ) / 6.2831853 * 9.0 ) );
		colour = mix( colour, colour * 0.55, gap * near * dashes );
		colour = mix( colour, uLocatorColor, stroke * near * dashes );
	}
	gl_FragColor = vec4( colour, 1.0 );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#ifdef USE_FOG
	if ( band == 7 ) gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, smoothstep( 0.0, 0.95, vUv.y ) );
	#endif
	#include <dithering_fragment>
}
`;


const COLOR_SLOTS = [
	U01_PALETTE.myocardium, // 0
	U01_PALETTE.atrium, // 1
	U01_PALETTE.grooveFat, // 2
	U01_PALETTE.coronaryPaint, // 3
	U01_PALETTE.greatVessel, // 4
	U01_PALETTE.modelCap, // 5
	U01_PALETTE.scarPale, // 6
	U01_PALETTE.chamberVoid, // 7
	U01_PALETTE.muscleDusk, // 8
	U01_PALETTE.overlayHatch, // 9
	0x000000, // 10
	0x000000, // 11
];

/** Update 02 tree colours (ART_BIBLE V.6, V.9.9, V.10.1; F-010): 0-5 T1 /
 *  T2 / T3 oxygen-rich then oxygen-poor, 6 Network Mist, 7 Flow Fleck, 8 Vein
 *  Fleck, 9 the clot's plug (D.11 Clot Dark). T-008 polish: the plum rows
 *  darker (hue 338-341, B/R 0.58-0.60: inside F-010's plum rule), the red
 *  branch and twig rows more saturated, so the two classes part by value.
 *  D-048 (T-009, the deep slate backdrop): the plum rows 1 / 3 / 5 lifted one
 *  step (#7A3447 / #8A3D52 / #96475C, hue 340-344, B/R 0.58-0.61, F-010)
 *  so they part from the slate by value and hue (ART_BIBLE V.11.1). */
const TREE_COLORS = [0xa8201a, 0x7a3447, 0xb82c22, 0x8a3d52, 0xc0443a, 0x96475c, 0xeadfdb, 0xe0483a, 0x7e3346, 0x5a1612];

function litFrom(hex) {
	const ref = new THREE.Color().setHex(0xfff6ea, THREE.SRGBColorSpace);
	const c = new THREE.Color().setHex(hex, THREE.SRGBColorSpace);
	return c.setRGB(c.r / ref.r, c.g / ref.g, c.b / ref.b);
}

/** 1 / the lamp reference of litFrom(): the baked albedo holds LIT palette
 *  values in sRGB (heart_bake.py), decoded by the sRGB texture. */
const MAP_LIT = (() => {
	const ref = new THREE.Color().setHex(0xfff6ea, THREE.SRGBColorSpace);
	return new THREE.Vector3(1 / ref.r, 1 / ref.g, 1 / ref.b);
})();

/** One `Bio_HeartModel` instance (own uniforms, shared phase and light).
 *  Baked maps (E-002): set `uMapA`, `uMapN` and `uMapOn` = 1 (heart-glb.js);
 *  without them the same program draws the procedural surface. */
export function createHeartMaterial() {
	const uniforms = addFogUniforms({
			uContract: { value: new THREE.Vector4(1, 1, 1, 1) },
			uScar: { value: 0 },
			uSupply: { value: new THREE.Vector4(1, 0, 0, 0) },
			uOverlay: { value: new THREE.Vector2(0, 1) },
			uSpots: { value: [new THREE.Vector4(), new THREE.Vector4(), new THREE.Vector4()] },
			uSpotsOn: { value: 0 },
			uLocator: { value: new THREE.Vector4(0, 0, 0, 0.02) },
			uLocatorN: { value: new THREE.Vector3(0, 0, 1) },
			uLocatorOn: { value: 0 },
			uLocatorColor: { value: new THREE.Color().setHex(0x62d6e8, THREE.SRGBColorSpace) },
			uCut: { value: new THREE.Vector2(0, HEART.cutS * HEART.ventricleLength) },
			uDissolve: { value: 0 },
			uMapA: { value: null },
			uMapN: { value: null },
			uMapOn: { value: 0 },
			uMapLit: { value: MAP_LIT },
			uArteryPaint: { value: 0 },
			uVesselBlood: { value: 0 },
			uTreeFloor: { value: Math.tan((0.15 * DEG) / 2) },
			uTreeWall: { value: 0 },
			uLadColumn: { value: new THREE.Vector4(0, 10, 0, 1) },
			uLadFlow: { value: new THREE.Vector4(1, 1, 1, 0) },
			uLadGeo: { value: new THREE.Vector4(0, 0.01, 0.0055, 0) },
			uLadWiden: { value: 1 },
			uLadSleeve: { value: 0 },
			uLadPlaque: { value: litFrom(0xe4dac6) },
			uOverlayEdge: { value: -1 },
			uFocus: { value: new THREE.Vector4(0, 0, 0, 0) },
			uHand: { value: new THREE.Vector4(0, 0, 0, 0) },
	});
	uniforms.uTreeCol = { value: TREE_COLORS.map((h) => litFrom(h)) };
	Object.assign(uniforms, HEART_FLOW);
	uniforms.uCol = { value: COLOR_SLOTS.map((h, i) => (i === 7 ? new THREE.Color().setHex(h, THREE.SRGBColorSpace) : litFrom(h))) };
	uniforms.uPhase = HEART_PHASE;
	Object.assign(uniforms, ROOM_SHARED);
	const material = new THREE.ShaderMaterial({
		name: 'Bio_HeartModel',
		uniforms,
		vertexShader: VERTEX,
		fragmentShader: FRAGMENT,
		vertexColors: true,
		fog: true,
		dithering: true,
		side: THREE.FrontSide,
	});
	material.userData.bio = { kind: 'heart-model', lod: 'all' };
	return material;
}

/* ------------------------------------------------------------------ */
/* The two hearts                                                       */
/* ------------------------------------------------------------------ */

let shared = null;

/** The resident geometry (built once per session, shared by both). */
function sharedGeometry() {
	if (!shared) {
		const h = buildHeartGeometry();
		const slice = buildSliceGeometry();
		const box = h.geometry.boundingBox;
		const centre = box.getCenter(new THREE.Vector3());
		shared = { ...h, slice, centre, size: box.getSize(new THREE.Vector3()) };
		shared.spots = seedHeartSpots(h.geometry, ladPolyline(), [diagPolyline(D1_PAIRS, 0.0042), diagPolyline(D2_PAIRS, 0.0036), diagPolyline(D3_PAIRS, 0.003)]);
	}
	return shared;
}

/** A diagonal on the surface (heart frame) for the spot rule (bio E-002 H3 b). */
function diagPolyline(pairs, r) {
	const points = [];
	for (let k = 0; k <= 40; k++) {
		const [th, sv] = pairAt(pairs, k / 40);
		points.push(ventPoint(th, sv, 0));
	}
	return { r, points };
}

/** The LAD course on the ventricles' surface (heart frame), for the spot rule. */
function ladPolyline() {
	const out = [];
	for (let k = 0; k <= 160; k++) {
		const [th, sv] = pairAt(LAD_PAIRS, k / 160);
		out.push(ventPoint(th, sv, 0));
	}
	return out;
}

/**
 * 2-3 fragment spots inside R > 0.85 on the front of the heart, each centre
 * ON a hatch line (bio round 4 item 4, Simplification 48), radius 1.1 cm
 * (2.2 cm across on the 3x model; X-32 "drawn larger"), seeded. Bio E-001
 * F3: only on the LV front wall (theta >= grooveFront + 8 = 36 degrees) and
 * at least 1.5 cm (model) from the LAD centreline (`lad`, heart frame), so a
 * spot never lies on the right ventricle or touches the artery or its fat.
 * Bio E-002 H3 b: also at least 0.011 + r + 0.004 m from every line of
 * `avoid` ([{ points, r }]: visible veins, D2 and D3), so no spot outline
 * touches a vessel. Shared by the procedural heart and the GLB hearts
 * (src/bio/heart-glb.js).
 */
const SPOT_SAMPLES = [
	[1 / 3, 1 / 3],
	[2 / 3, 1 / 6],
	[1 / 6, 2 / 3],
	[1 / 6, 1 / 6],
];
export function seedHeartSpots(g, lad, avoid = []) {
	const pos = g.attributes.position;
	const col = g.attributes.color;
	const band = g.attributes.aBand;
	const idx = g.index;
	const dir = new THREE.Vector3(0.71, 0.71, 0).normalize();
	const cand = [];
	const v = new THREE.Vector3();
	const L = HEART.ventricleLength;
	const test = (r) => {
		if (r < 0.85 || v.z < 0.03 || v.y < 0.04) return;
		const s = v.y / L;
		const theta = Math.atan2(v.x - 0.018 * (1 - sstep(0, 0.6, s)), v.z) / DEG;
		if (theta < HEART.grooveFront + 8) return;
		let near = Infinity;
		for (const p of lad) near = Math.min(near, p.distanceToSquared(v));
		if (near < 0.015 * 0.015) return;
		for (const a of avoid) {
			const lim = (0.015 + a.r) * (0.015 + a.r);
			for (const p of a.points) if (p.distanceToSquared(v) < lim) return;
		}
		// centred ON a hatch line: snap candidates within 4 mm of one onto it
		const d = dir.dot(v) / HATCH.spacing;
		const off = (d - Math.round(d)) * HATCH.spacing;
		if (Math.abs(off) > 0.004) return;
		cand.push(v.clone().addScaledVector(dir, -off));
	};
	// vertices and four points per triangle (centre and towards each corner)
	// of the muscle band: a coarse mesh has few vertices in the small region
	// the rule leaves, and the result must not depend on the tessellation
	for (let i = 0; i < pos.count; i++) {
		if (band.getX(i) !== BAND.muscle) continue;
		v.fromBufferAttribute(pos, i);
		test(col.getX(i));
	}
	if (idx)
		for (let t = 0; t < idx.count; t += 3) {
			const a = idx.getX(t);
			const b = idx.getX(t + 1);
			const c = idx.getX(t + 2);
			if (band.getX(a) !== BAND.muscle || band.getX(b) !== BAND.muscle || band.getX(c) !== BAND.muscle) continue;
			_a.fromBufferAttribute(pos, a);
			_b.fromBufferAttribute(pos, b);
			_c.fromBufferAttribute(pos, c);
			const rMin = Math.min(col.getX(a), col.getX(b), col.getX(c));
			for (const [wa, wb] of SPOT_SAMPLES) {
				v.copy(_a).multiplyScalar(wa).addScaledVector(_b, wb).addScaledVector(_c, 1 - wa - wb);
				test(rMin);
			}
		}
	// farthest-point choice (deterministic; E-003): start at the candidate
	// farthest from the candidates' centre, then add the candidate farthest
	// from those chosen while it is more than 4.5 cm away, up to 3; so the
	// small free region yields as many spots as fit (F-190: 2-3)
	const out = [];
	if (cand.length) {
		const mid = cand.reduce((m, c) => m.add(c), new THREE.Vector3()).multiplyScalar(1 / cand.length);
		out.push(cand.reduce((best, c) => (c.distanceToSquared(mid) > best.distanceToSquared(mid) ? c : best)));
		while (out.length < 3) {
			let best = null;
			let bestD = 0.045;
			for (const c of cand) {
				const d = Math.min(...out.map((o) => o.distanceTo(c)));
				if (d > bestD) {
					bestD = d;
					best = c;
				}
			}
			if (!best) break;
			out.push(best);
		}
	}
	return out.map((c) => new THREE.Vector4(c.x, c.y, c.z, 0.011));
}

/**
 * One heart on its stand pose. `side` -1 = healthy (student's left), +1 =
 * the grandfather's (right).
 */
function createHeart(name, side, geo) {
	const L = HEART_LAYOUT;
	const group = new THREE.Group();
	group.name = name;
	const yaw = side * L.yaw * DEG;
	const d = L.distance;
	group.position.set(Math.sin(yaw) * d, L.eye[1] + Math.tan(L.elevation * DEG) * d, -Math.cos(yaw) * d);
	const pose = new THREE.Group();
	pose.name = `${name}_Pose`;
	// face E (+Z towards the eye), turned to show the left border, apex down
	// and to the student's right
	pose.rotation.set(0, -yaw - L.showLeftBorder * DEG, L.tilt * DEG, 'YXZ');
	group.add(pose);
	const material = createHeartMaterial();
	const mesh = new THREE.Mesh(geo.geometry, material);
	mesh.name = `${name}_Model`;
	mesh.position.copy(geo.centre).negate();
	mesh.userData.exaggeration = ['other-magnification', 'clarity-tint', 'omitted', 'model-animation'];
	mesh.userData.magnification = HEART.magnification;
	pose.add(mesh);
	const slice = new THREE.Mesh(geo.slice, material);
	slice.name = `${name}_Slice`;
	slice.position.copy(mesh.position);
	slice.visible = false;
	pose.add(slice);
	const locator = new THREE.Object3D();
	locator.name = `${name}_Locator`;
	locator.position.copy(geo.plaque).add(mesh.position);
	pose.add(locator);
	const u = material.uniforms;
	u.uLocator.value.set(geo.plaque.x, geo.plaque.y, geo.plaque.z, 0.02);
	u.uLocatorN.value.copy(geo.plaqueN);
	geo.spots.forEach((s, i) => u.uSpots.value[i].copy(s));
	if (geo.spots.length < 3) for (let i = geo.spots.length; i < 3; i++) u.uSpots.value[i].set(0, -9, 0, 0);
	const restRotation = pose.quaternion.clone();
	// cut pose: the cut face (heart -Y) turned to E (normal within 30
	// degrees of the line to E, xr 4.2), the base up
	const cutQuaternion = (() => {
		const toEye = new THREE.Vector3(...L.eye).sub(group.position).normalize();
		const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), toEye);
		return q;
	})();
	const api = {
		group,
		pose,
		mesh,
		slice,
		material,
		locator,
		state: 'rest',
		/** Heart state (HEART_STATES): rest, stairs, blocked, blockedLate,
		 *  reopened (c'), monthsLater (d). Overlay level is the default of
		 *  the state; the overlay toggle (`setOverlay`) overrides it. */
		setState(state) {
			const s = HEART_STATES[state];
			if (!s) throw new Error(`heart: unknown state "${state}"`);
			u.uContract.value.fromArray(s.contract);
			u.uScar.value = s.scar;
			u.uOverlay.value.y = s.overlayMode;
			api.state = state;
		},
		/** Supply overlay level 0-1 (ramp it over >= 0.25 s, never with the
		 *  beat) and mode (1 single hatch, 2 cross-hatch, 3 stipple scar). */
		setOverlay(level, mode) {
			u.uOverlay.value.x = level;
			if (mode) u.uOverlay.value.y = mode;
		},
		/** Contraction per region (vec4: LAD beyond the plaque, circumflex,
		 *  right coronary, atria); the driver eases it over a few beats. */
		setContract(r, g = 1, b = 1, a = 1) {
			u.uContract.value.set(r, g, b, a);
		},
		setScar(v) {
			u.uScar.value = v;
		},
		/** S3-12 fragment spots (2-3, overlay code) on / off. */
		setSpots(on) {
			u.uSpotsOn.value = on ? 1 : 0;
		},
		/** Dashed cyan locator ring at the narrowest point (K.3.2). */
		setLocator(on) {
			u.uLocatorOn.value = on ? 1 : 0;
		},
		/** Cross-cut form (K.3.7): the lower part not drawn, the slice shown;
		 *  `posed` turns the cut face to E. Change it under the dissolve. */
		setCut(on, posed = true) {
			u.uCut.value.x = on ? 1 : 0;
			slice.visible = !!on;
			pose.quaternion.copy(on && posed ? cutQuaternion : restRotation);
		},
		/** Dithered dissolve 0 (shown) .. 1 (gone): the 0.3 s swap. */
		setDissolve(v) {
			u.uDissolve.value = v;
		},
		/** E-002 maps only: 0 natural artery colour .. 1 Coronary Paint
		 *  (X-28 TINT) for steps that ask the student to find the arteries. */
		setArteryPaint(v) {
			u.uArteryPaint.value = v;
		},
	};
	return api;
}

/**
 * The two hearts (K.3): one shared geometry, two instances of the one new
 * program. Both read HEART_PHASE (write it once per frame).
 */
export function createHeartModels() {
	const geo = sharedGeometry();
	const healthy = createHeart('Heart_Healthy', -1, geo);
	const patient = createHeart('Heart_Patient', 1, geo);
	const group = new THREE.Group();
	group.name = 'Heart_Root';
	group.add(healthy.group, patient.group);
	return {
		group,
		healthy,
		patient,
		geometry: geo.geometry,
		sliceGeometry: geo.slice,
		phase: HEART_PHASE,
		spots: geo.spots,
		/** size of the rest heart in the heart frame (m) */
		size: geo.size.clone(),
		stats() {
			return {
				triangles: geo.geometry.index.count / 3,
				sliceTriangles: geo.slice.index.count / 3,
				vertices: geo.geometry.attributes.position.count,
				draws: 2 + (healthy.slice.visible ? 1 : 0) + (patient.slice.visible ? 1 : 0),
				programs: ['Bio_HeartModel'],
				spots: geo.spots.length,
				sizeM: geo.size.toArray().map((x) => +x.toFixed(3)),
			};
		},
	};
}
