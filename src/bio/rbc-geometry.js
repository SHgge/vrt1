/**
 * @file Red-cell geometry from the analytic biconcave profile (owner: cell-lookdev-artist).
 *
 * ART_BIBLE D.1 item 2: a lathe of the Evans-Fung profile
 *   z(r) = +/- D0 sqrt( 1 - 4 r^2 / D0^2 ) ( a0 + a1 r^2 / D0^2 + a2 r^4 / D0^4 )
 * [R3 CL-18], evaluated at load, normals from its derivative. The classic
 * coefficients (a0 0.0518, a1 2.0026, a2 -4.491) give a centre / rim ratio
 * of 0.31, a shape measured in salt solution; the science review fixed the
 * ratio at 0.55 (F-003, answer 1). So `a0` is set for a 1.375 um centre and
 * the polynomial part is rescaled by one factor `c` (bisection) until the
 * rim is 2.5 um thick (F-002; S1 D.6). Load-time assertion: diameter, rim,
 * ratio and a volume of 94 +/- 14 um^3 (F-004).
 *
 * The cell axis is +Y; the diameter lies in XZ; units are scene metres.
 * Each vertex carries `aThick` = local thickness / rim thickness for the
 * thickness tint of cell-material.js.
 *
 * LODs (D.1 item 5; triangles per cell): scan 960 (lathe 24 x 22), full 288
 * (16 x 11), medium 80 (10 x 6), low 12 (a double hexagon whose dimple is
 * shaded in the fragment shader, never a billboard).
 */
import * as THREE from 'three';

import { M_PER_UM, SIZES } from './palette.js';

const CLASSIC = { a0: 0.0518, a1: 2.0026, a2: -4.491 };

function solveProfile() {
	const D0 = SIZES.rbcDiameter / M_PER_UM; // um
	const rim = SIZES.rbcRim / M_PER_UM;
	const centre = rim * SIZES.rbcDimpleRatio;
	const a0 = centre / (2 * D0);
	const thickness = (c, u) =>
		2 *
		D0 *
		Math.sqrt(Math.max(0, 1 - 4 * u)) *
		(a0 + c * (CLASSIC.a1 * u + CLASSIC.a2 * u * u));
	const maxThickness = (c) => {
		let best = 0;
		let bestU = 0;
		for (let i = 0; i <= 2000; i++) {
			const u = (0.25 * i) / 2000;
			const t = thickness(c, u);
			if (t > best) {
				best = t;
				bestU = u;
			}
		}
		return { t: best, r: Math.sqrt(bestU) * D0 };
	};
	let lo = 0;
	let hi = 3;
	for (let k = 0; k < 50; k++) {
		const mid = (lo + hi) / 2;
		if (maxThickness(mid).t < rim) lo = mid;
		else hi = mid;
	}
	const c = (lo + hi) / 2;
	const a1 = c * CLASSIC.a1;
	const a2 = c * CLASSIC.a2;
	// Volume by rings (um^3).
	let volume = 0;
	const n = 4000;
	for (let i = 0; i < n; i++) {
		const r = ((i + 0.5) / n) * (D0 / 2);
		const u = (r * r) / (D0 * D0);
		volume += thickness(c, u) * 2 * Math.PI * r * (D0 / 2 / n);
	}
	const crest = maxThickness(c);
	const result = {
		diameterUm: D0,
		rimUm: crest.t,
		rimRadiusUm: crest.r,
		centreUm: thickness(c, 0),
		ratio: thickness(c, 0) / crest.t,
		volumeUm3: volume,
		a0,
		a1,
		a2,
		c,
	};
	result.ok =
		Math.abs(result.diameterUm - 7.8) < 1e-6 &&
		Math.abs(result.rimUm - 2.5) < 0.01 &&
		Math.abs(result.ratio - 0.55) < 0.005 &&
		Math.abs(result.volumeUm3 - 94) <= 14;
	return result;
}

const SOLVED = solveProfile();
if (!SOLVED.ok)
	console.error('[bio] red-cell profile assertion failed', SOLVED);

const f = (n) => n.toFixed(6);

/** The solved profile; `glsl` holds the constants for the low disc. */
export const RBC_PROFILE = Object.freeze({
	diameter: SIZES.rbcDiameter,
	rim: SIZES.rbcRim,
	assertion: Object.freeze({
		ok: SOLVED.ok,
		diameterUm: SOLVED.diameterUm,
		rimUm: +SOLVED.rimUm.toFixed(4),
		centreUm: +SOLVED.centreUm.toFixed(4),
		ratio: +SOLVED.ratio.toFixed(4),
		volumeUm3: +SOLVED.volumeUm3.toFixed(2),
		rimRadiusUm: +SOLVED.rimRadiusUm.toFixed(3),
		a0: +SOLVED.a0.toFixed(5),
		polyScale: +SOLVED.c.toFixed(5),
	}),
	glsl: Object.freeze({
		a0: f(SOLVED.a0),
		a1: f(SOLVED.a1),
		a2: f(SOLVED.a2),
		// half thickness (in rim units) = scale * sqrt(1 - rho^2) * P
		scale: f(SOLVED.diameterUm / (SIZES.rbcRim / M_PER_UM)),
		// surface slope dz/dr from the slope in (rho, rim units)
		slopeScale: f(SIZES.rbcRim / (SIZES.rbcDiameter / 2)),
	}),
});

/** Half thickness (um) and its derivative along phi, where r = R sin(phi). */
function profileAt(phi) {
	const D0 = SOLVED.diameterUm;
	const s = Math.sin(phi);
	const co = Math.cos(phi);
	const u = (s * s) / 4;
	const P = SOLVED.a0 + SOLVED.a1 * u + SOLVED.a2 * u * u;
	const dP = SOLVED.a1 + 2 * SOLVED.a2 * u;
	return {
		r: (D0 / 2) * s,
		z: D0 * co * P,
		dr: (D0 / 2) * co,
		dz: D0 * (-s * P + co * dP * ((s * co) / 2)),
	};
}

/**
 * A lathe of the profile: `around` segments round the axis, `profile`
 * segments from pole to pole. Triangles: 2 * around * (profile - 1).
 */
function buildLathe(around, profile) {
	const positions = [];
	const normals = [];
	const thick = [];
	const index = [];
	const rimUm = SIZES.rbcRim / M_PER_UM;
	const push = (x, y, z, nx, ny, nz, t) => {
		positions.push(x * M_PER_UM, y * M_PER_UM, z * M_PER_UM);
		const l = Math.hypot(nx, ny, nz) || 1;
		normals.push(nx / l, ny / l, nz / l);
		thick.push(t);
	};
	// Ring j = 1 .. profile-1; poles separate.
	const top = profileAt(0);
	push(0, top.z, 0, 0, 1, 0, (2 * top.z) / rimUm);
	for (let j = 1; j < profile; j++) {
		const phi = (Math.PI * j) / profile;
		const upper = phi <= Math.PI / 2;
		const p = profileAt(upper ? phi : Math.PI - phi);
		const y = upper ? p.z : -p.z;
		// Normal in (radial, axial): (-dz, dr), mirrored on the lower half.
		const nr = -p.dz;
		const ny = upper ? p.dr : -p.dr;
		for (let i = 0; i < around; i++) {
			const a = (2 * Math.PI * i) / around;
			const ca = Math.cos(a);
			const sa = Math.sin(a);
			push(p.r * ca, y, p.r * sa, nr * ca, ny, nr * sa, (2 * p.z) / rimUm);
		}
	}
	const bottomIndex = 1 + (profile - 1) * around;
	push(0, -top.z, 0, 0, -1, 0, (2 * top.z) / rimUm);
	const ring = (j, i) => 1 + (j - 1) * around + (i % around);
	for (let i = 0; i < around; i++) index.push(0, ring(1, i + 1), ring(1, i));
	for (let j = 1; j < profile - 1; j++) {
		for (let i = 0; i < around; i++) {
			const a = ring(j, i);
			const b = ring(j, i + 1);
			const c = ring(j + 1, i);
			const d = ring(j + 1, i + 1);
			index.push(a, b, c, b, d, c);
		}
	}
	for (let i = 0; i < around; i++)
		index.push(bottomIndex, ring(profile - 1, i), ring(profile - 1, i + 1));
	const geometry = new THREE.BufferGeometry();
	geometry.setAttribute(
		'position',
		new THREE.Float32BufferAttribute(positions, 3),
	);
	geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
	geometry.setAttribute('aThick', new THREE.Float32BufferAttribute(thick, 1));
	geometry.setIndex(index);
	return geometry;
}

/** The 12-triangle low disc: two hexagon fans (top +Y, bottom -Y). */
function buildLowDisc() {
	const R = SIZES.rbcDiameter / 2;
	const positions = [];
	const normals = [];
	const index = [];
	for (const side of [1, -1]) {
		const base = positions.length / 3;
		positions.push(0, 0, 0);
		normals.push(0, side, 0);
		for (let i = 0; i < 6; i++) {
			const a = (Math.PI / 3) * i;
			positions.push(R * Math.cos(a), 0, R * Math.sin(a));
			normals.push(0, side, 0);
		}
		for (let i = 0; i < 6; i++) {
			const b = base + 1 + i;
			const c = base + 1 + ((i + 1) % 6);
			if (side > 0) index.push(base, c, b);
			else index.push(base, b, c);
		}
	}
	const geometry = new THREE.BufferGeometry();
	geometry.setAttribute(
		'position',
		new THREE.Float32BufferAttribute(positions, 3),
	);
	geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
	geometry.setAttribute(
		'aThick',
		new THREE.Float32BufferAttribute(new Float32Array(positions.length / 3), 1),
	);
	geometry.setIndex(index);
	return geometry;
}

/** Triangles per cell of each red-cell LOD (ART_BIBLE D.1 item 5). */
export const RBC_LODS = Object.freeze({
	scan: { around: 24, profile: 22, triangles: 960 },
	full: { around: 16, profile: 11, triangles: 288 },
	medium: { around: 10, profile: 6, triangles: 80 },
	low: { triangles: 12 },
});

/**
 * A NEW geometry for one red-cell LOD (each InstancedMesh needs its own,
 * because the per-instance attribute aBioVar lives on the geometry).
 * @param {'scan'|'full'|'medium'|'low'} lod
 */
export function createRbcGeometry(lod) {
	const spec = RBC_LODS[lod];
	if (!spec) throw new Error(`createRbcGeometry: unknown lod "${lod}"`);
	const geometry =
		lod === 'low' ? buildLowDisc() : buildLathe(spec.around, spec.profile - 1);
	geometry.name = `Geo_RBC_${lod}`;
	geometry.computeBoundingSphere();
	return geometry;
}
