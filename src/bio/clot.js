/**
 * @file Scene 3 structures: the side slope of the deposit (form c), the
 * hero cap with the tear, captured and activated platelets with the
 * catching thread, the pale mound, fibrin, trapped red cells and the dark
 * red mass (owner: cell-lookdev-artist). ART_BIBLE A.4 (c), D.2, D.10,
 * D.11; S1 E.7, F.2a, F.3.
 *
 * ONE relief function (deposit-shape.js `depositHeight`, or src/sim's own
 * passed as `heightAt`) builds the slope, the cap, the clot footprint and
 * every placement, so the drawn face and S1's lane lift H_dep agree.
 *
 * Clock: everything of the clot is a function of the clot time T in
 * MINUTES of the laboratory model (S1 F.3; src/sim owns T and the replay
 * factor): `clot.setTime(T)` sets ONE shared uniform and the `count` of
 * the birth-sorted instanced meshes. Stage anchors are S1's (F.3 table):
 * no build-up before 1 min, pale mound 1-7.6 min, threads from 3 min,
 * red part 7.6-17 min (sheltered pocket from 12 min, bulk later).
 *
 * Names: Artery_DepositSlope, Artery_HeroCap (the tear), Cell_Platelet_
 * Captured, Cell_Platelet_Tether, Cell_Platelet_Active, Clot_Mound,
 * Clot_Fibrin, Clot_TrappedRBC, Clot_DarkMass; groups Artery_Deposit,
 * Clot_Root. Exaggeration hooks: Clot_Fibrin 'enlarged' (X-08, factor
 * FIBRIN.factor), Cell_Platelet_Tether 'enlarged' (X-18),
 * Artery_HeroCap 'model-animation' (X-22), Cell_Platelet_Active
 * 'art-estimate' (spikes, X-12), Clot_Root 'art-estimate' (growth
 * between the measured points, X-12).
 */
import * as THREE from 'three';

import {
	CRACK,
	DEPOSIT,
	TEAR_FLOOR_DEPTH,
	TEAR_PATCH,
	capThinness,
	depositHeight,
	depositSurface,
	smooth01,
} from './deposit-shape.js';
import { LUMEN_VEIL, createTissueMaterial } from './tissue-material.js';
import { SIZES } from './palette.js';
import { addBioVertexHook } from './motion-hook.js';
import { createCellMaterial } from './cell-material.js';
import { createRbcGeometry } from './rbc-geometry.js';
import { fillBioVar } from './cells.js';
import { seededRandom } from './noise.js';

/** Where the wall is replaced by the slope (createWall cutouts). Edges on
 *  the middle ring's 0.4 m and the far ring's 0.8 m grids. */
export const DEPOSIT_CUTOUT = Object.freeze({ x0: -21.6, x1: 21.6, s0: 2.4, s1: 24.8 });
/** The hero cap's rectangle on the face (x along, a across, metres). */
export const HERO_RECT = Object.freeze({ x0: -1.05, x1: 1.05, a0: 3.3, a1: 4.3 }); // tear moved 0.2 m up (UI_RULES J.12)
/** Cap thickness at the tear: about 0.5 m (F-087: 23 um; art guidance). */
const FLAP_THICK = TEAR_FLOOR_DEPTH - 0.01;

/** Fibrin as drawn (D.11, AB-17): width capped at 2 cm, true 0.1-0.2 um
 *  = 2-4 mm of scene; the label of X-08 reads `factor`. */
export const FIBRIN = Object.freeze({
	drawnWidthM: 0.02,
	trueWidthM: 0.003,
	factor: Math.round(0.02 / 0.003),
});

/** Clot instance capacities per tier (D.11 item 5; PB D.2). */
export const CLOT_TIERS = Object.freeze({
	p100: { active: 600, fibrin: 3000, trapped: 400 },
	p50: { active: 300, fibrin: 1500, trapped: 200 },
	p25: { active: 150, fibrin: 750, trapped: 100 },
});

/** Stage anchors in minutes of the laboratory model (S1 F.3). */
export const CLOT_ANCHORS = Object.freeze({
	plugStart: 1,
	fibrinStart: 3,
	redStart: 7.6,
	pocket: 12,
	collapse: 13.8,
	occluded: 17,
});

function grid(list0, list1) {
	return { u: list0, v: list1 };
}

function range(a, b, step) {
	const out = [];
	for (let t = a; t < b - 1e-6; t += step) out.push(+t.toFixed(4));
	return out;
}

/** Tensor grid (no T-junctions): fine near the stage, coarse far. */
function slopeLists() {
	const xs = [
		...range(-21.6, -8, 1.2),
		...range(-8, -3, 0.4),
		...range(-3, 3, 0.15),
		...range(3, 8, 0.4),
		...range(8, 21.6, 1.2),
		21.6,
	];
	const as = [...range(2.4, 4.6, 0.1), ...range(4.6, 9, 0.3), ...range(9, 24.8, 0.9), 24.8];
	return grid(xs, as);
}

const tmpP = [0, 0, 0];
const tmpN = [0, 0, 0];

/**
 * The side slope (form c) and the hero cap with the tear.
 * @param {object} o
 * @param {object} o.textures  getTissueTextures()
 * @param {THREE.Texture} o.paving
 * @param {THREE.Texture} o.pavingDisordered
 * @param {(s: number, a: number) => number} [o.heightAt]  default depositHeight
 */
export function createDepositSlope(o) {
	const heightAt = o.heightAt || depositHeight;
	const group = new THREE.Group();
	group.name = 'Artery_Deposit';
	const eye = [0, 1.2, 0];
	// --- the slope ---
	const { u: xs, v: as } = slopeLists();
	const pos = [];
	const nor = [];
	const sec = [];
	const thin = [];
	const idx = [];
	for (let j = 0; j < as.length; j++)
		for (let i = 0; i < xs.length; i++) {
			depositSurface(xs[i], as[j], tmpP, tmpN, heightAt);
			pos.push(...tmpP);
			nor.push(...tmpN);
			sec.push(xs[i], as[j], 1, 1);
			thin.push(capThinness(xs[i], as[j]));
		}
	const W = xs.length;
	const far = (k) => Math.hypot(pos[k * 3] - eye[0], pos[k * 3 + 1] - eye[1], pos[k * 3 + 2] - eye[2]) > 21.2;
	for (let j = 0; j < as.length - 1; j++)
		for (let i = 0; i < W - 1; i++) {
			const cx = (xs[i] + xs[i + 1]) / 2;
			const ca = (as[j] + as[j + 1]) / 2;
			if (cx > HERO_RECT.x0 && cx < HERO_RECT.x1 && ca > HERO_RECT.a0 && ca < HERO_RECT.a1) continue;
			const a = j * W + i;
			const b = a + 1;
			const c = a + W;
			const d = c + 1;
			if (far(a) && far(b) && far(c) && far(d)) continue;
			idx.push(a, c, b, b, c, d);
		}
	const slopeGeo = new THREE.BufferGeometry();
	slopeGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
	slopeGeo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
	slopeGeo.setAttribute('aSection', new THREE.Float32BufferAttribute(sec, 4));
	slopeGeo.setAttribute('aThin', new THREE.Float32BufferAttribute(thin, 1));
	slopeGeo.setIndex(idx);
	slopeGeo.computeBoundingSphere();
	const slopeMat = createTissueMaterial({
		kind: 'section',
		textures: o.textures,
		paving: o.paving,
		pavingDisordered: o.pavingDisordered,
		name: 'Bio_Tissue_section_slope',
		doubleSide: true,
		bloodVeil: LUMEN_VEIL,
	});
	// Lining over a plaque: disordered (D.5), yellow through the thin cap.
	slopeMat.uniforms.uLook.value.set(0, 0, 0.85, 0.75);
	const slope = new THREE.Mesh(slopeGeo, slopeMat);
	slope.name = 'Artery_DepositSlope';
	slope.renderOrder = 52;
	group.add(slope);

	// --- the hero cap (the tear), 2 morph targets as attributes ---
	const hero = buildHeroCap(heightAt);
	const heroMat = createTissueMaterial({
		kind: 'section',
		textures: o.textures,
		paving: o.paving,
		pavingDisordered: o.pavingDisordered,
		name: 'Bio_Tissue_section_heroCap',
		defines: { TISSUE_MORPH2: '' },
		alphaToCoverage: true,
		doubleSide: true,
		bloodVeil: LUMEN_VEIL,
	});
	heroMat.uniforms.uLook.value.set(0, 0, 0.85, 0.75);
	// Walls of the tear are all cap (0.5 m); the core lies under them.
	heroMat.uniforms.uLayers.value.set(0.015, FLAP_THICK + 0.015, FLAP_THICK + 0.02, 0);
	const heroCap = new THREE.Mesh(hero, heroMat);
	heroCap.name = 'Artery_HeroCap';
	heroCap.userData.exaggeration = 'model-animation'; // X-22
	heroCap.renderOrder = 51;
	group.add(heroCap);

	return {
		group,
		slope,
		heroCap,
		heightAt,
		/** The tear opening, 0 intact to 1 open (authored, no time claim:
		 *  X-22). Split first, the flap lifts a little in the second half.
		 *  Every flap vertex moves along the stream (+-X), across the view:
		 *  the lift is at most half of the sideways motion (RC-15, D.10). */
		setTearOpen(t) {
			heroMat.uniforms.uMorph.value.set(
				smooth01(t * 1.4),
				smooth01((t - 0.35) / 0.65),
			);
		},
		stats() {
			return {
				slope: slopeGeo.index.count / 3,
				heroCap: hero.index.count / 3,
				draws: 2,
			};
		},
	};
}

/** The hero cap: top of the cap over HERO_RECT with the crack, the torn
 *  walls and the exposed core floor. aMorphA = split, aMorphB = lift. */
function buildHeroCap(heightAt) {
	const step = 0.05;
	const cols = Math.round((HERO_RECT.x1 - HERO_RECT.x0) / step);
	const rows = Math.round((HERO_RECT.a1 - HERO_RECT.a0) / step);
	const crackCol = Math.round((CRACK.x - HERO_RECT.x0) / step);
	const P = { pos: [], nor: [], sec: [], thin: [], ma: [], mb: [], na: [], nb: [], idx: [] };
	const open = (a) => (a > CRACK.a0 && a < CRACK.a1 ? Math.pow(Math.sin((Math.PI * (a - CRACK.a0)) / (CRACK.a1 - CRACK.a0)), 0.7) : 0);
	const push = (p, n, s, t, ma, mb, nb) => {
		P.pos.push(...p);
		P.nor.push(...n);
		P.sec.push(...s);
		P.thin.push(t);
		P.ma.push(...ma);
		P.mb.push(...mb);
		P.na.push(0, 0, 0);
		P.nb.push(...nb);
		return P.pos.length / 3 - 1;
	};
	// side: -1 left (upstream) half, +1 right (downstream, the flap).
	const morphs = (x, a, side, n) => {
		const w = open(a);
		const fx = Math.exp(-Math.abs(x - CRACK.x) / 0.3);
		const fl = Math.exp(-Math.abs(x - CRACK.x) / 0.18);
		const split = side < 0 ? -0.12 * w * fx : 0.2 * w * fx;
		const ma = [split, 0, 0];
		const lift = side > 0 ? w * fl : 0;
		const mb = [0.1 * lift + n[0] * 0.06 * lift, n[1] * 0.06 * lift, n[2] * 0.06 * lift];
		const nb = [0.45 * lift, 0, 0];
		return { ma, mb, nb };
	};
	const top = [];
	for (let j = 0; j <= rows; j++) {
		top.push([]);
		for (let i = 0; i <= cols; i++) {
			const x = HERO_RECT.x0 + i * step;
			const a = HERO_RECT.a0 + j * step;
			depositSurface(x, a, tmpP, tmpN, heightAt);
			const sides = i === crackCol && open(a) > 0 ? [-1, 1] : [x <= CRACK.x ? -1 : 1];
			const ids = {};
			for (const side of sides) {
				const m = morphs(x, a, side, tmpN);
				ids[side] = push([...tmpP], [...tmpN], [x, a, 1, 1], capThinness(x, a), m.ma, m.mb, m.nb);
			}
			top[j].push(ids);
		}
	}
	const id = (j, i, side) => top[j][i][side] ?? top[j][i][side < 0 ? 1 : -1];
	// Skirt round the rectangle: the slope's coarser grid meets this one
	// with T-junctions; a strip hanging 6 cm under the edge hides the
	// hairline gaps (as wall.js does between its rings).
	const ring = [];
	for (let i = 0; i <= cols; i++) ring.push([0, i]);
	for (let j = 1; j <= rows; j++) ring.push([j, cols]);
	for (let i = cols - 1; i >= 0; i--) ring.push([rows, i]);
	for (let j = rows - 1; j >= 1; j--) ring.push([j, 0]);
	const skirt = ring.map(([j, i]) => {
		const x = HERO_RECT.x0 + i * step;
		const a = HERO_RECT.a0 + j * step;
		depositSurface(x, a, tmpP, tmpN, heightAt);
		const t = push([...tmpP], [...tmpN], [x, 0.02, 0, 1], 0, [0, 0, 0], [0, 0, 0], [0, 0, 0]);
		const b = push([tmpP[0] - tmpN[0] * 0.06, tmpP[1] - tmpN[1] * 0.06, tmpP[2] - tmpN[2] * 0.06], [...tmpN], [x, 0.06, 0, 1], 0, [0, 0, 0], [0, 0, 0], [0, 0, 0]);
		return [t, b];
	});
	for (let k = 0; k < skirt.length; k++) {
		const [a, b] = skirt[k];
		const [c, d] = skirt[(k + 1) % skirt.length];
		P.idx.push(a, b, c, b, d, c);
	}
	for (let j = 0; j < rows; j++)
		for (let i = 0; i < cols; i++) {
			const side = i < crackCol ? -1 : 1;
			const a = id(j, i, side);
			const b = id(j, i + 1, side);
			const c = id(j + 1, i, side);
			const d = id(j + 1, i + 1, side);
			P.idx.push(a, c, b, b, c, d);
		}
	// Torn walls along the crack, both sides, down to the core floor.
	for (const side of [-1, 1]) {
		const wall = [];
		for (let j = 0; j <= rows; j++) {
			const a = HERO_RECT.a0 + j * step;
			if (open(a) <= 0 && !(a >= CRACK.a0 - 1e-6 && a <= CRACK.a1 + 1e-6)) {
				wall.push(null);
				continue;
			}
			depositSurface(CRACK.x, a, tmpP, tmpN, heightAt);
			const n = [...tmpN];
			const p = [...tmpP];
			const m = morphs(CRACK.x, a, side, n);
			const wn = [-side, 0, 0];
			const tId = push(p, wn, [a, 0, 3, 0], 0, m.ma, m.mb, m.nb);
			const bp = [p[0] - n[0] * FLAP_THICK, p[1] - n[1] * FLAP_THICK, p[2] - n[2] * FLAP_THICK];
			const bId = push(bp, wn, [a, FLAP_THICK, 3, FLAP_THICK], 0, m.ma, [m.mb[0] * 0.5, m.mb[1] * 0.5, m.mb[2] * 0.5], m.nb);
			wall.push([tId, bId]);
		}
		for (let j = 0; j < rows; j++) {
			if (!wall[j] || !wall[j + 1]) continue;
			const [a, b] = wall[j];
			const [c, d] = wall[j + 1];
			P.idx.push(a, b, c, b, d, c);
		}
	}
	// Exposed core floor (face 4) under the crack.
	const fc = 18;
	const fr = 14;
	const base = P.pos.length / 3;
	for (let j = 0; j <= fr; j++)
		for (let i = 0; i <= fc; i++) {
			const x = CRACK.x - 0.45 + (0.9 * i) / fc;
			const a = CRACK.a0 - 0.05 + ((CRACK.a1 - CRACK.a0 + 0.1) * j) / fr;
			depositSurface(x, a, tmpP, tmpN, heightAt);
			const d = FLAP_THICK + 0.01;
			push(
				[tmpP[0] - tmpN[0] * d, tmpP[1] - tmpN[1] * d, tmpP[2] - tmpN[2] * d],
				[...tmpN],
				[x, 0, 4, a],
				0,
				[0, 0, 0],
				[0, 0, 0],
				[0, 0, 0],
			);
		}
	for (let j = 0; j < fr; j++)
		for (let i = 0; i < fc; i++) {
			const a = base + j * (fc + 1) + i;
			P.idx.push(a, a + fc + 1, a + 1, a + 1, a + fc + 1, a + fc + 2);
		}
	const g = new THREE.BufferGeometry();
	g.setAttribute('position', new THREE.Float32BufferAttribute(P.pos, 3));
	g.setAttribute('normal', new THREE.Float32BufferAttribute(P.nor, 3));
	g.setAttribute('aSection', new THREE.Float32BufferAttribute(P.sec, 4));
	g.setAttribute('aThin', new THREE.Float32BufferAttribute(P.thin, 1));
	g.setAttribute('aMorphA', new THREE.Float32BufferAttribute(P.ma, 3));
	g.setAttribute('aMorphB', new THREE.Float32BufferAttribute(P.mb, 3));
	g.setAttribute('aMorphNA', new THREE.Float32BufferAttribute(P.na, 3));
	g.setAttribute('aMorphNB', new THREE.Float32BufferAttribute(P.nb, 3));
	g.setIndex(P.idx);
	g.computeBoundingSphere();
	return g;
}

/* ------------------------------------------------------------------ */
/* Platelets: captured (lens -> spiky ball) and activated on the mound */
/* ------------------------------------------------------------------ */

const LENS_A = SIZES.plateletWidth / 2; // 3.6 cm
const LENS_B = SIZES.plateletThickness / 2; // 1 cm
/** Ball of the same volume as the lens: about 2.4 um, 4.8 cm (D.2, W-12). */
const BALL_R = Math.cbrt(LENS_A * LENS_A * LENS_B);
/** Spikes about as long as the ball is wide (art estimate, X-12). */
const SPIKE_LEN = 2 * BALL_R * 0.9;

/**
 * Platelet geometry with spikes that exist from the start (D.2 item 2):
 * attributes aDir (unit direction), aSpike (1 at a spike tip). The hook
 * of `plateletClotHook` moves lens -> ball and pushes the spikes out by the
 * per-instance aActivate. `fixed` = 1 bakes the fully activated shape
 * (the mound-surface platelets: 20-sided ball, 4 spikes, 32 triangles).
 */
export function createPlateletSpikeGeometry({ detail = 1, spikes = 6, fixed = null, seed = 3 } = {}) {
	const ico = new THREE.IcosahedronGeometry(1, detail);
	const ip = ico.attributes.position;
	const dirs = [];
	const spikeFlag = [];
	const index = [];
	// Non-indexed icosahedron: merge identical vertices by key.
	const map = new Map();
	for (let i = 0; i < ip.count; i++) {
		const v = new THREE.Vector3().fromBufferAttribute(ip, i).normalize();
		const key = `${v.x.toFixed(4)},${v.y.toFixed(4)},${v.z.toFixed(4)}`;
		let k = map.get(key);
		if (k === undefined) {
			k = dirs.length / 3;
			map.set(key, k);
			dirs.push(v.x, v.y, v.z);
			spikeFlag.push(0);
		}
		index.push(k);
	}
	const random = seededRandom(seed);
	for (let s = 0; s < spikes; s++) {
		const z = random() * 1.6 - 0.8;
		const t = random() * Math.PI * 2;
		const r = Math.sqrt(1 - z * z);
		const d = new THREE.Vector3(r * Math.cos(t), z, r * Math.sin(t));
		const u = new THREE.Vector3().crossVectors(d, Math.abs(d.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0)).normalize();
		const w = new THREE.Vector3().crossVectors(d, u);
		const tip = dirs.length / 3;
		dirs.push(d.x, d.y, d.z);
		spikeFlag.push(1);
		const ring = [];
		for (let k = 0; k < 3; k++) {
			const ang = (k / 3) * Math.PI * 2;
			const b = d.clone().addScaledVector(u, 0.16 * Math.cos(ang)).addScaledVector(w, 0.16 * Math.sin(ang)).normalize();
			ring.push(dirs.length / 3);
			dirs.push(b.x, b.y, b.z);
			spikeFlag.push(0);
		}
		for (let k = 0; k < 3; k++) index.push(ring[k], ring[(k + 1) % 3], tip);
	}
	const n = dirs.length / 3;
	const pos = new Float32Array(n * 3);
	const nor = new Float32Array(n * 3);
	const act = fixed === null ? 0 : fixed;
	for (let i = 0; i < n; i++) {
		const dx = dirs[i * 3];
		const dy = dirs[i * 3 + 1];
		const dz = dirs[i * 3 + 2];
		const lens = [dx * LENS_A, dy * LENS_B, dz * LENS_A];
		const rr = spikeFlag[i] ? BALL_R + SPIKE_LEN : BALL_R;
		const ball = [dx * rr, dy * rr, dz * rr];
		for (let c = 0; c < 3; c++) pos[i * 3 + c] = lens[c] + (ball[c] - lens[c]) * act;
		nor[i * 3] = dx;
		nor[i * 3 + 1] = dy;
		nor[i * 3 + 2] = dz;
	}
	ico.dispose();
	const g = new THREE.BufferGeometry();
	g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
	g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
	g.setAttribute('aDir', new THREE.Float32BufferAttribute(dirs, 3));
	g.setAttribute('aSpike', new THREE.Float32BufferAttribute(spikeFlag, 1));
	g.setIndex(index);
	g.computeBoundingSphere();
	return g;
}

/**
 * The ONE platelet hook of the clot (activated platelets on the mound AND
 * the six captured heroes share its program; T-006 program pass):
 *   lens -> spiky ball by the per-instance aActivate (0-1), and
 *   growth in over aBirth.y minutes from aBirth.x on the shared clock.
 * The mound's platelets carry aActivate = 1; the heroes carry
 * aBirth = (-1e9, 1) (always born).
 */
function plateletClotHook(material, clock) {
	return addBioVertexHook(material, 'bio-platelet-clot', {
		pars: /* glsl */ `
attribute vec3 aDir;
attribute float aSpike;
attribute float aActivate;
attribute vec2 aBirth;
uniform float uClock;`,
		main: /* glsl */ `
	{
		float w = clamp( aActivate, 0.0, 1.0 );
		vec3 lensP = aDir * vec3( ${LENS_A.toFixed(5)}, ${LENS_B.toFixed(5)}, ${LENS_A.toFixed(5)} );
		float rr = ${BALL_R.toFixed(5)} + aSpike * ${SPIKE_LEN.toFixed(5)} * smoothstep( 0.3, 1.0, w );
		bioPos = mix( lensP, aDir * rr, w );
		vec3 lensN = normalize( aDir / vec3( ${(LENS_A * LENS_A).toExponential(4)}, ${(LENS_B * LENS_B).toExponential(4)}, ${(LENS_A * LENS_A).toExponential(4)} ) );
		bioNormal = normalize( mix( lensN, aDir, w ) );
		float born = clamp( ( uClock - aBirth.x ) / max( aBirth.y, 1e-3 ), 0.0, 1.0 );
		bioPos *= born * born * ( 3.0 - 2.0 * born );
	}`,
		uniforms: { uClock: clock },
	});
}

/** Birth hook on a cell material: grows in over aBirth.y minutes from
 *  aBirth.x on the shared clock; `trap` also darkens a red cell (BIO_TRAP). */
function birthHook(material, clock, trap) {
	return addBioVertexHook(material, trap ? 'bio-birth-trap' : 'bio-birth', {
		pars: /* glsl */ `
attribute vec2 aBirth;
uniform float uClock;`,
		main: /* glsl */ `
	{
		float born = clamp( ( uClock - aBirth.x ) / max( aBirth.y, 1e-3 ), 0.0, 1.0 );
		born = born * born * ( 3.0 - 2.0 * born );
		bioPos *= born;
		${trap ? 'bioTrap = 0.4 + 0.45 * clamp( ( uClock - aBirth.x ) / 1.5, 0.0, 1.0 );' : ''}
	}`,
		uniforms: { uClock: clock },
	});
}

/* ------------------------------------------------------------------ */
/* The clot                                                            */
/* ------------------------------------------------------------------ */

function lumpAt(phi, u, seed) {
	return (
		0.55 * Math.sin(phi * 3 + seed) * Math.cos(u * 4.1 + seed * 0.7) +
		0.3 * Math.sin(phi * 7 + 2 * seed + u * 3) +
		0.15 * Math.sin(phi * 13 + u * 9 + seed)
	);
}

/**
 * A grown mass on the face: footprint ellipse (cx, ca, rx, ra), dome of
 * height h, lumps; aBase = the footprint on the deposit, aOrder = when a
 * vertex rises (0-1 of uGrow). Returns arrays to merge.
 */
function buildMass(heightAt, spec, out) {
	const { cx, ca, rx, ra, h, seed, rings = 14, segs = 40, order, taper = 0, side = 0, dome = 0.75 } = spec;
	const base0 = out.pos.length / 3;
	const fulls = [];
	for (let r = 0; r <= rings; r++) {
		const u = r / rings;
		for (let k = 0; k < segs; k++) {
			const phi = (k / segs) * Math.PI * 2;
			// Irregular outline; a red tail narrows away from the mound.
			const edge = 1 + 0.2 * lumpAt(phi, 0.5, seed) + 0.08 * Math.sin(phi * 9 + seed * 3);
			const narrow = 1 - taper * Math.max(0, side * Math.cos(phi)) * u;
			const x = cx + rx * u * Math.cos(phi) * edge;
			const a = ca + ra * u * Math.sin(phi) * edge * narrow;
			depositSurface(x, a, tmpP, tmpN, heightAt);
			const hh = h * Math.pow(Math.max(0, 1 - u * u), dome) * (1 + 0.16 * lumpAt(phi, u, seed)) + 0.012;
			const full = [tmpP[0] + tmpN[0] * hh, tmpP[1] + tmpN[1] * hh, tmpP[2] + tmpN[2] * hh];
			out.pos.push(...full);
			out.base.push(tmpP[0] + tmpN[0] * 0.012, tmpP[1] + tmpN[1] * 0.012, tmpP[2] + tmpN[2] * 0.012);
			out.baseN.push(...tmpN);
			out.order.push(Math.min(1, Math.max(0, order(x, a, u))));
			fulls.push({ x, a, u, phi, p: full, n: [...tmpN], h: hh });
		}
	}
	for (let r = 0; r < rings; r++)
		for (let k = 0; k < segs; k++) {
			const a = base0 + r * segs + k;
			const b = base0 + r * segs + ((k + 1) % segs);
			const c = a + segs;
			const d = b + segs;
			out.idx.push(a, b, c, b, d, c);
		}
	return fulls;
}

function massGeometry(out) {
	const g = new THREE.BufferGeometry();
	g.setAttribute('position', new THREE.Float32BufferAttribute(out.pos, 3));
	g.setIndex(out.idx);
	g.computeVertexNormals();
	g.setAttribute('aBase', new THREE.Float32BufferAttribute(out.base, 3));
	g.setAttribute('aBaseNormal', new THREE.Float32BufferAttribute(out.baseN, 3));
	g.setAttribute('aOrder', new THREE.Float32BufferAttribute(out.order, 1));
	g.computeBoundingSphere();
	return g;
}

const newMass = () => ({ pos: [], base: [], baseN: [], order: [], idx: [] });

/** A three-sided open prism along +Y from 0 to 1 (6 triangles), radius r. */
function threadGeometry(r) {
	const pos = [];
	const nor = [];
	for (const y of [0, 1])
		for (let k = 0; k < 3; k++) {
			const ang = (k / 3) * Math.PI * 2;
			pos.push(Math.cos(ang) * r, y, Math.sin(ang) * r);
			nor.push(Math.cos(ang), 0, Math.sin(ang));
		}
	const idx = [];
	for (let k = 0; k < 3; k++) {
		const a = k;
		const b = (k + 1) % 3;
		idx.push(a, b + 3, b, a, a + 3, b + 3);
	}
	const g = new THREE.BufferGeometry();
	g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
	g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
	g.setIndex(idx);
	return g;
}

const Y = new THREE.Vector3(0, 1, 0);

/** Matrix of a segment from p0 to p1 (prism along +Y, length scaled). */
function segmentMatrix(p0, p1, m, q, v, s) {
	v.set(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]);
	const len = v.length();
	q.setFromUnitVectors(Y, v.normalize());
	s.set(1, len, 1);
	return m.compose(new THREE.Vector3(p0[0], p0[1], p0[2]), q, s);
}

/**
 * The clot on the tear (D.11), every part birth-sorted on one clock.
 * @param {object} o
 * @param {object} o.textures  getTissueTextures()
 * @param {'p100'|'p50'|'p25'} [o.tier]
 * @param {(s: number, a: number) => number} [o.heightAt]
 */
export function createClot(o) {
	const heightAt = o.heightAt || depositHeight;
	const tier = CLOT_TIERS[o.tier || 'p100'];
	const A = CLOT_ANCHORS;
	const random = seededRandom(1234);
	const clock = { value: 0 };
	const group = new THREE.Group();
	group.name = 'Clot_Root';
	group.userData.exaggeration = 'art-estimate'; // growth between the measured points, X-12
	const tear = DEPOSIT.tear;

	// Pale mound on the tear (rises 1 -> 7.6 min, centre first).
	const moundOut = newMass();
	const moundPts = buildMass(heightAt, {
		cx: tear.x, ca: tear.a, rx: 0.85, ra: 0.62, h: 0.42, seed: 1.3,
		order: (_x, _a, u) => 0.65 * u,
	}, moundOut);
	const moundMat = createTissueMaterial({ kind: 'mound', textures: o.textures, defines: { TISSUE_GROW_MESH: '' }, doubleSide: true, bloodVeil: LUMEN_VEIL });
	const mound = new THREE.Mesh(massGeometry(moundOut), moundMat);
	mound.name = 'Clot_Mound';
	mound.renderOrder = 40;

	// Red part where the blood slowed: downstream and upstream lobes,
	// growing away from the mound (7.6 -> 17 min).
	const darkOut = newMass();
	const darkPts = [];
	for (const side of [1, -1])
		darkPts.push(
			...buildMass(heightAt, {
				// domed red masses rising off the face, not flat sheets
				// (review m-7 / m-9; the channel itself is taught on the map)
				cx: tear.x + side * 1.15, ca: tear.a - 0.04, rx: side > 0 ? 1.25 : 1.0, ra: 0.55, h: side > 0 ? 0.55 : 0.45, seed: side > 0 ? 2.1 : 4.7, taper: 0.45, side, dome: 0.5,
				order: (x) => 0.75 * Math.min(1, Math.max(0, (Math.abs(x - tear.x) - 0.55) / 1.5)),
			}, darkOut).map((p) => ({ ...p, side })),
		);
	const darkMat = createTissueMaterial({ kind: 'dark', textures: o.textures, defines: { TISSUE_GROW_MESH: '' }, doubleSide: true, bloodVeil: LUMEN_VEIL });
	const dark = new THREE.Mesh(massGeometry(darkOut), darkMat);
	dark.name = 'Clot_DarkMass';
	dark.renderOrder = 41;

	const riseTime = (order, start, span) => start + span * ((order + 0.35 * 0.9) / 1.35);

	// Activated platelets on the mound surface (D.2 item 5, D.11 b).
	const activeGeo = createPlateletSpikeGeometry({ detail: 0, spikes: 4, fixed: 1 });
	const activeMat = plateletClotHook(createCellMaterial({ kind: 'platelet', lod: 'active' }), clock);
	activeMat.side = THREE.DoubleSide;
	const activeRows = [];
	for (let i = 0; i < tier.active; i++) {
		const p = moundPts[Math.floor(random() * moundPts.length)];
		if (p.u > 0.95) {
			i--;
			continue;
		}
		const lift = 0.018;
		activeRows.push({
			birth: Math.max(A.plugStart + 0.05, riseTime(0.65 * p.u, A.plugStart, A.redStart - A.plugStart)) + random() * 0.3,
			p: [p.p[0] + p.n[0] * lift + (random() - 0.5) * 0.05, p.p[1] + p.n[1] * lift, p.p[2] + p.n[2] * lift + (random() - 0.5) * 0.05],
		});
	}
	const active = birthSorted(activeGeo, activeMat, activeRows, 'Cell_Platelet_Active', 0.25, random, 'platelet');
	activeGeo.setAttribute('aActivate', new THREE.InstancedBufferAttribute(new Float32Array(active.instanceMatrix.count).fill(1), 1));
	active.userData.exaggeration = 'art-estimate'; // spike number and length, X-12

	// Fibrin net (D.11 c; F-106, F-109): long, nearly straight threads
	// draped over and through the masses, most starting from a point of an
	// earlier thread (three threads at a junction); first where the clot
	// meets the wall, then through and round the mass. Each thread is a
	// chord between two points of the mass, its 4 points laid on the
	// surface (with a per-thread offset: some run inside, most just over).
	const all = [...moundPts.map((p) => ({ ...p, kind: 'mound' })), ...darkPts.map((p) => ({ ...p, kind: 'dark' }))];
	const nearestSample = (q) => {
		let best = all[0];
		let bd = Infinity;
		for (const c of all) {
			const d = (c.p[0] - q[0]) ** 2 + (c.p[1] - q[1]) ** 2 + (c.p[2] - q[2]) ** 2;
			if (d < bd) {
				bd = d;
				best = c;
			}
		}
		return best;
	};
	// Review m-2 / m-9: threads DRAPED through the masses, not sticks on
	// them - six segments with a slight sag and sideways wander, each end
	// either on a junction with an earlier thread or sunk inside the mass
	// (no free ends in the blood); new threads start more often where the
	// red cells are held (F-107: the net is densest in the red parts).
	const SEGS = 6;
	const SINK = -0.03;
	const strandsWanted = Math.ceil(tier.fibrin / SEGS);
	const strands = [];
	const birthOf = (smp) => {
		const heightShare = Math.min(1, Math.max(0, smp.h / 0.42));
		return smp.kind === 'mound'
			? A.fibrinStart + (A.redStart - A.fibrinStart) * (0.1 + 0.8 * heightShare) * (0.8 + 0.4 * random())
			: riseTime(0.75 * Math.min(1, Math.max(0, (Math.abs(smp.x - tear.x) - 0.55) / 1.5)), A.redStart, A.occluded - A.redStart) + random() * 0.6;
	};
	const darkSamples = all.filter((c) => c.kind === 'dark' && c.u < 0.95);
	const sideV = [0, 0, 0];
	for (let k = 0; k < strandsWanted; k++) {
		let p0;
		let smp0;
		let b0;
		let joined = false;
		if (strands.length && random() < 0.55) {
			const host = strands[Math.floor(random() * strands.length)];
			const at = 1 + Math.floor(random() * (SEGS - 1));
			p0 = host.pts[at];
			smp0 = host.smp;
			b0 = host.birth + 0.15 + random() * 0.4;
			joined = true;
		} else {
			smp0 = random() < 0.6 && darkSamples.length ? darkSamples[Math.floor(random() * darkSamples.length)] : all[Math.floor(random() * all.length)];
			if (smp0.u > 0.95) {
				k--;
				continue;
			}
			p0 = smp0.p.map((v, c) => v + smp0.n[c] * SINK);
			b0 = birthOf(smp0);
		}
		let smp1 = null;
		for (let t = 0; t < 20 && !smp1; t++) {
			const c = all[Math.floor(random() * all.length)];
			const d = Math.hypot(c.p[0] - p0[0], c.p[1] - p0[1], c.p[2] - p0[2]);
			if (d > 0.25 && d < 0.7 && c.u < 0.95) smp1 = c;
		}
		if (!smp1) continue;
		// height over the surface along the thread: rises over the lumps,
		// sags between, ends sunk; sideways wander perpendicular to it
		const lift = random() < 0.25 ? -0.015 : 0.012 + random() * 0.03;
		const wander = (random() - 0.5) * 0.09;
		const waves = 1 + Math.floor(random() * 2);
		const chord = [0, 1, 2].map((c) => smp1.p[c] - p0[c]);
		const pts = [p0];
		for (let i = 1; i <= SEGS; i++) {
			const t = i / SEGS;
			const q = [0, 1, 2].map((c) => p0[c] + chord[c] * t);
			const near = nearestSample(q);
			// sideways: n x chord
			sideV[0] = near.n[1] * chord[2] - near.n[2] * chord[1];
			sideV[1] = near.n[2] * chord[0] - near.n[0] * chord[2];
			sideV[2] = near.n[0] * chord[1] - near.n[1] * chord[0];
			const sl = Math.hypot(sideV[0], sideV[1], sideV[2]) || 1;
			const w = wander * Math.sin(Math.PI * t * waves);
			const h = i === SEGS ? SINK : lift * Math.sin(Math.PI * t) * (0.7 + 0.3 * Math.sin(7 * t + k));
			pts.push([0, 1, 2].map((c) => near.p[c] + near.n[c] * h + (sideV[c] / sl) * w + (q[c] - near.p[c]) * 0.08));
		}
		const birth = Math.max(b0, birthOf(smp1) - 1.5);
		strands.push({ pts, smp: smp0, birth, joined });
	}
	const fibRows = [];
	for (const st of strands)
		for (let i = 0; i < SEGS; i++) fibRows.push({ birth: st.birth + i * 0.1, p0: st.pts[i], p1: st.pts[i + 1] });
	fibRows.sort((x, y) => x.birth - y.birth);
	const fibGeo = threadGeometry(FIBRIN.drawnWidthM / 2 / Math.cos(Math.PI / 6) * 0.95);
	const fibCap = fibRows.length;
	const fibBirth = new Float32Array(fibCap * 2);
	fibGeo.setAttribute('aBirth', new THREE.InstancedBufferAttribute(fibBirth, 2));
	const fibMat = createTissueMaterial({ kind: 'fibrin', textures: o.textures, defines: { TISSUE_BIRTH: '', TISSUE_GROW_LENGTH: '' }, doubleSide: true, bloodVeil: LUMEN_VEIL });
	fibMat.uniforms.uClock = clock;
	const fibrin = new THREE.InstancedMesh(fibGeo, fibMat, Math.max(1, fibCap));
	fibrin.name = 'Clot_Fibrin';
	fibrin.frustumCulled = false;
	fibrin.userData.exaggeration = 'enlarged'; // X-08
	fibrin.userData.exaggerationFactor = FIBRIN.factor;
	{
		const m = new THREE.Matrix4();
		const q = new THREE.Quaternion();
		const v = new THREE.Vector3();
		const s = new THREE.Vector3();
		fibRows.forEach((r, i) => {
			fibrin.setMatrixAt(i, segmentMatrix(r.p0, r.p1, m, q, v, s));
			fibBirth[i * 2] = r.birth;
			fibBirth[i * 2 + 1] = 0.25;
		});
	}
	// All-white instance colour (tint x 1): the program of the scan plate's
	// net (USE_INSTANCING_COLOR), no look change (T-006 R-2).
	fibrin.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(Math.max(1, fibCap) * 3).fill(1), 3);
	fibrin.userData.births = Float32Array.from(fibRows.map((r) => r.birth));
	fibrin.renderOrder = 44;

	// Trapped red cells in front of the dark mass (D.11 d): the sheltered
	// pocket behind the mass first (12 min), the bulk as the flow collapses.
	const trapRows = [];
	for (let i = 0; i < tier.trapped; i++) {
		const p = darkPts[Math.floor(random() * darkPts.length)];
		if (p.u > 0.97) {
			i--;
			continue;
		}
		const rise = riseTime(0.75 * Math.min(1, Math.max(0, (Math.abs(p.x - tear.x) - 0.55) / 1.5)), A.redStart, A.occluded - A.redStart);
		const pocket = p.side > 0 && Math.abs(p.x - tear.x) < 1.3;
		const birth = Math.max(rise, pocket ? A.pocket + random() * 2 : A.collapse + random() * (A.occluded - A.collapse));
		const lift = 0.004; // half sunk into the mass: never a loose ball of discs
		trapRows.push({ birth, p: [p.p[0] + p.n[0] * lift, p.p[1] + p.n[1] * lift, p.p[2] + p.n[2] * lift], n: p.n });
	}
	const trapGeo = createRbcGeometry('medium');
	const trapMat = birthHook(createCellMaterial({ kind: 'rbc', lod: 'trapped', trap: true }), clock, true);
	const trapped = birthSorted(trapGeo, trapMat, trapRows, 'Clot_TrappedRBC', 0.4, random, 'rbc');

	group.add(mound, dark, active, fibrin, trapped);

	// The six captured platelets and their catching threads (S1 F.3
	// CAPTURE / ACTIVATE): CPU-moved heroes. Default places: round the
	// tear on the cap; src/sim moves them with setCaptured().
	const capGeo = createPlateletSpikeGeometry({ detail: 1, spikes: 7, seed: 9 });
	const actAttr = new THREE.InstancedBufferAttribute(new Float32Array(6), 1);
	capGeo.setAttribute('aActivate', actAttr);
	const capBioVar = new THREE.InstancedBufferAttribute(new Float32Array(6 * 4), 4);
	fillBioVar(capBioVar, 'platelet', 77);
	capGeo.setAttribute('aBioVar', capBioVar);
	const capBirth = new Float32Array(6 * 2);
	for (let i = 0; i < 6; i++) capBirth.set([-1e9, 1], i * 2);
	capGeo.setAttribute('aBirth', new THREE.InstancedBufferAttribute(capBirth, 2));
	const capMat = plateletClotHook(createCellMaterial({ kind: 'platelet', lod: 'captured' }), clock);
	capMat.side = THREE.DoubleSide;
	const captured = new THREE.InstancedMesh(capGeo, capMat, 6);
	captured.name = 'Cell_Platelet_Captured';
	captured.frustumCulled = false;
	// Same program as the fibrin net (TISSUE_BIRTH + GROW_LENGTH): the
	// tethers are simply always born (T-006 program pass).
	const tetherMat = createTissueMaterial({ kind: 'fibrin', textures: o.textures, defines: { TISSUE_BIRTH: '', TISSUE_GROW_LENGTH: '' }, doubleSide: true, bloodVeil: LUMEN_VEIL });
	const tetherGeo = threadGeometry(0.008);
	tetherGeo.setAttribute('aBirth', new THREE.InstancedBufferAttribute(new Float32Array(6 * 2).map((_, k) => (k % 2 ? 1 : -1e9)), 2));
	const tether = new THREE.InstancedMesh(tetherGeo, tetherMat, 6);
	tether.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(6 * 3).fill(1), 3); // white: the net's program
	tether.name = 'Cell_Platelet_Tether';
	tether.frustumCulled = false;
	tether.userData.exaggeration = 'enlarged'; // X-18 catching protein drawn as a thread
	group.add(captured, tether);
	const heroM = new THREE.Matrix4();
	const heroQ = new THREE.Quaternion();
	const heroV = new THREE.Vector3();
	const heroS = new THREE.Vector3(1, 1, 1);
	const heroN = new THREE.Vector3();
	const heroP = new THREE.Vector3();
	/** Places hero i: position and surface normal (arrays), activation
	 *  0-1 (lens -> spiky ball), tether on/off. No allocation. */
	function setCaptured(i, p, n, activation, tetherOn) {
		heroN.set(n[0], n[1], n[2]).normalize();
		heroQ.setFromUnitVectors(Y, heroN);
		heroP.set(p[0], p[1], p[2]);
		captured.setMatrixAt(i, heroM.compose(heroP, heroQ, heroS));
		actAttr.setX(i, activation);
		// thread from the underside to the surface, trailing upstream
		const r = LENS_B + (BALL_R - LENS_B) * activation;
		const p0 = [p[0] - n[0] * r * 0.8, p[1] - n[1] * r * 0.8, p[2] - n[2] * r * 0.8];
		// along the paste floor, trailing upstream (X-18: drawn as a thread)
		const p1 = [p[0] - 0.07 - n[0] * r * 0.95, p[1] - n[1] * r * 0.95, p[2] - n[2] * r * 0.95];
		segmentMatrix(p0, p1, heroM, heroQ, heroV, heroS);
		if (!tetherOn) heroM.makeScale(0, 0, 0);
		tether.setMatrixAt(i, heroM);
		heroS.set(1, 1, 1);
		captured.instanceMatrix.needsUpdate = true;
		tether.instanceMatrix.needsUpdate = true;
		actAttr.needsUpdate = true;
	}
	// The six caught platelets: on THE tear patch (deposit-shape.js
	// TEAR_PATCH, read by src/sim too), each on the exposed paste inside
	// the drawn opening, or at its torn rim: never on intact lining or the
	// flap's top (review B-1; F-101). The opening at full split spans
	// x - 0.12 w .. x + 0.20 w (w the crack profile at that a): an anchor
	// outside it is moved to 3 cm inside the rim.
	const capturePlaces = TEAR_PATCH.anchors.map((an) => {
		const w = an.a > CRACK.a0 && an.a < CRACK.a1 ? Math.pow(Math.sin((Math.PI * (an.a - CRACK.a0)) / (CRACK.a1 - CRACK.a0)), 0.7) : 0;
		const x = Math.min(CRACK.x + 0.2 * w - 0.03, Math.max(CRACK.x - 0.12 * w + 0.03, an.x));
		depositSurface(x, an.a, tmpP, tmpN, heightAt);
		const d = TEAR_FLOOR_DEPTH - LENS_B - 0.004;
		return {
			p: [tmpP[0] - tmpN[0] * d, tmpP[1] - tmpN[1] * d, tmpP[2] - tmpN[2] * d],
			n: [...tmpN],
			anchor: { x, a: an.a },
		};
	});

	const countBorn = (births, T) => {
		let lo = 0;
		let hi = births.length;
		while (lo < hi) {
			const mid = (lo + hi) >> 1;
			if (births[mid] <= T) lo = mid + 1;
			else hi = mid;
		}
		return lo;
	};
	const clot = {
		group,
		mound,
		dark,
		active,
		fibrin,
		trapped,
		captured,
		tether,
		clock,
		capturePlaces,
		setCaptured,
		/** Clot time T in minutes of the laboratory model (S1 F.3). */
		setTime(T) {
			clock.value = T;
			moundMat.uniforms.uGrow.value = Math.min(1, Math.max(0, (T - A.plugStart) / (A.redStart - A.plugStart)));
			darkMat.uniforms.uGrow.value = Math.min(1, Math.max(0, (T - A.redStart) / (A.occluded - A.redStart)));
			mound.visible = T > A.plugStart;
			dark.visible = T > A.redStart;
			active.count = countBorn(active.userData.births, T);
			fibrin.count = countBorn(fibrin.userData.births, T);
			trapped.count = countBorn(trapped.userData.births, T);
			// heroes: caught at T = 0 (tether), shape change over the first minute
			const w = Math.min(1, Math.max(0, T / 1));
			for (let i = 0; i < 6; i++) setCaptured(i, capturePlaces[i].p, capturePlaces[i].n, w, true);
		},
		stats() {
			const t = (m) => (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3;
			return {
				tier: o.tier || 'p100',
				capacities: { active: active.userData.births.length, fibrin: fibCap, trapped: trapped.userData.births.length },
				counts: { active: active.count, fibrin: fibrin.count, trapped: trapped.count },
				trianglesPerInstance: { active: t(active), fibrin: t(fibrin), trapped: t(trapped), captured: t(captured), tether: t(tether) },
				triangles: {
					mound: t(mound),
					dark: t(dark),
					active: active.count * t(active),
					fibrin: fibrin.count * t(fibrin),
					trapped: trapped.count * t(trapped),
					heroes: 6 * (t(captured) + t(tether)),
				},
				fibrinThreads: strands.length,
				fibrinFactor: FIBRIN.factor,
			};
		},
	};
	clot.setTime(0);
	return clot;
}

/** An instanced cell mesh whose rows are sorted by birth (count = born). */
function birthSorted(geometry, material, rows, name, span, random, kind) {
	rows.sort((a, b) => a.birth - b.birth);
	const n = Math.max(1, rows.length);
	const births = new Float32Array(n * 2);
	geometry.setAttribute('aBirth', new THREE.InstancedBufferAttribute(births, 2));
	const bioVar = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4);
	fillBioVar(bioVar, kind, 55);
	geometry.setAttribute('aBioVar', bioVar);
	const mesh = new THREE.InstancedMesh(geometry, material, n);
	mesh.name = name;
	mesh.frustumCulled = false;
	const m = new THREE.Matrix4();
	const q = new THREE.Quaternion();
	const e = new THREE.Euler();
	const s = new THREE.Vector3(1, 1, 1);
	const v = new THREE.Vector3();
	const nn = new THREE.Vector3();
	rows.forEach((r, i) => {
		if (r.n) {
			// lying on the surface, tilted a little
			nn.set(r.n[0], r.n[1], r.n[2]);
			q.setFromUnitVectors(Y, nn);
			e.set((random() - 0.5) * 1.0, random() * 6.28, (random() - 0.5) * 1.0);
			q.multiply(new THREE.Quaternion().setFromEuler(e));
		} else {
			e.set(random() * 6.28, random() * 6.28, random() * 6.28);
			q.setFromEuler(e);
		}
		v.set(r.p[0], r.p[1], r.p[2]);
		mesh.setMatrixAt(i, m.compose(v, q, s));
		births[i * 2] = r.birth;
		births[i * 2 + 1] = span;
	});
	mesh.userData.births = Float32Array.from(rows.map((r) => r.birth));
	return mesh;
}
