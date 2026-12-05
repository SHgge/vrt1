/**
 * @file Drawn parts of Scenes 2-3 that the simulation moves (owner:
 * hemodynamics-sim-engineer; S1 G.3; PERF_BUDGET D.2, D.3, E.3).
 *
 * src/bio's meshes, moved by the sim (motion hook of bio/motion-hook.js):
 *   Cell_LDL (Cell_LDL_Near / _Far / _Halo)  bio/ldl.js beads: blood beads
 *                        on near-wall lanes (flow) and wall beads by entry
 *                        age, in ONE set (two programs: bead, halo)
 *   Artery_Deposit       bio/clot.js createDepositSlope from the sim's
 *                        relief (plaque.js depositHeight at plateau T)
 *   Cell_White_Adherent  bio/plaque.js macrophage hero in the world
 *   Artery_CellBlock     bio/plaque.js lifted cell block; on its cut face
 *                        Cell_Macrophage_Hero, Cell_Macrophage_Followers,
 *                        Cell_Macrophage_Droplets (CPU, at most 1 + 4 + 12)
 *   Geo of Cell_Platelet_Active: bio/clot.js createPlateletSpikeGeometry
 * GPU, built once (clot schedule; count = born at clot time T, PERF_BUDGET
 * D.3 condition 2): Clot_Platelets, Clot_RedCells, Artery_Fibrin.
 * CPU heroes of the capture: Cell_Platelet_Captured / _Active, Clot_Tether.
 * DEV-ONLY PLACEHOLDERS (userData.placeholder = true; the lesson draws
 * bio's clot, world3.js, and leaves these out of its graph): Clot_Mass,
 * Clot_Tether and the material of Artery_Fibrin.
 * Frame of every mesh: the flow group (seat frame, wall at y = 0 under E).
 */
import * as THREE from 'three';

import {
	CAPTURE,
	FIBRIN_DRAWN_M,
	LDL_TIMING,
	LUMEN_D,
	LUMEN_R,
	MONOCYTE,
	SCENE_M_PER_UM,
	STREAK,
} from './params.js';
import { FLOW_DIR, arteryToSeat } from './flow.js';
import { LDL, createLdlBeads } from '../bio/ldl.js';
import { createDepositSlope, createPlateletSpikeGeometry } from '../bio/clot.js';
import { createLiftedBlock, createMacrophageHero } from '../bio/plaque.js';
import { BLOCK_FACE_Z } from './monocyte.js';
import { SIZES } from '../bio/palette.js';
import { addBioVertexHook } from '../bio/motion-hook.js';
import { depositHeight } from './plaque.js';
import { flowUniforms } from './population.js';

const PLACEHOLDER_COLOR = {
	clotPale: 0xe6e2da,
	clotRed: 0x6e1410,
	fibrin: 0xf1ebdc,
};

function placeholder(mesh) {
	mesh.userData.placeholder = true;
	return mesh;
}

function lambert(name, color, extra = {}) {
	const m = new THREE.MeshLambertMaterial(Object.assign({ color }, extra));
	m.name = name;
	return m;
}

/** Seat-frame point of artery coordinates (s, height y above the healthy
 *  wall, arc a), no hull lift. */
function seat(s, y, a, out) {
	return arteryToSeat(s, y, a, false, out);
}

/* ------------------------------------------------------------------ */
/* Frames on the deposit relief                                        */
/* ------------------------------------------------------------------ */

/**
 * A local frame on the deposit surface at (s, a) for relief plateau T:
 * origin on the surface, x along the stream, y out of the surface into
 * the lumen, z along the surface across the stream (up the face).
 */
export function surfaceFrame(s, a, T, matrix = new THREE.Matrix4()) {
	const p = [0, 0, 0];
	const q = [0, 0, 0];
	const e = 0.01;
	seat(s, depositHeight(s, a, T), a, p);
	seat(s, depositHeight(s, a + e, T), a + e, q);
	const z = new THREE.Vector3(q[0] - p[0], q[1] - p[1], q[2] - p[2]).normalize();
	const x = new THREE.Vector3(FLOW_DIR, 0, 0);
	const y = new THREE.Vector3().crossVectors(z, x).normalize();
	// y must point into the lumen (towards the axis, +Y at the seat).
	if (y.y < 0 && Math.abs(y.y) > 1e-6) y.negate();
	z.crossVectors(x, y).normalize();
	matrix.makeBasis(x, y, z);
	matrix.setPosition(p[0], p[1], p[2]);
	return matrix;
}

/* ------------------------------------------------------------------ */
/* Deposit relief (src/bio's slope, S1 F.2a form c)                    */
/* ------------------------------------------------------------------ */

/** Lift of the drawn relief over an UNCUT wall (Scene 2 keeps its wall:
 *  the toe would fight the lining's baked relief for depth otherwise). */
const RELIEF_LIFT = 0.01;

/**
 * The deposit relief of plateau T drawn by src/bio (plaque slope and the
 * intact hero cap of clot.js createDepositSlope), built from the sim's
 * relief function (one relief: the lanes ride the same surface). For the
 * wall built WITH bio's DEPOSIT_CUTOUT pass lift = 0.
 * @param {{ textures: object, paving: THREE.Texture, pavingDisordered: THREE.Texture }} look
 * @param {number} T plateau (m)
 * @param {number} [lift]
 */
export function createDepositRelief(look, T, lift = RELIEF_LIFT) {
	const slope = createDepositSlope({
		textures: look.textures,
		paving: look.paving,
		pavingDisordered: look.pavingDisordered,
		heightAt: (s, a) => Math.max(lift, depositHeight(s, a, T)),
	});
	slope.setTearOpen(0);
	slope.T = T;
	slope.dispose = () => {
		for (const m of [slope.slope, slope.heroCap]) {
			m.geometry.dispose();
			m.material.dispose();
		}
	};
	return slope;
}

/* ------------------------------------------------------------------ */
/* LDL beads (S2-03): src/bio's beads, moved here                      */
/* ------------------------------------------------------------------ */

/**
 * ONE set of src/bio beads (createLdlBeads) carries both kinds, so the two
 * bead programs (bead, halo) are the only ones (PERF_BUDGET E.3):
 *   near (halo, capacity 200)  blood beads 0..199
 *   far  (capacity 1,300)      blood beads 200..499, then the wall beads
 *                              sorted by entry age (count = entered)
 * Per instance aLdlA / aLdlB:
 *   blood  (y0, a, phase, -) / (0, -): on a near-wall lane, moved by flowG
 *   wall   (s, a, depth, cluster) / (1, entry age): CROSSING -> HELD ->
 *          CHANGED (tint, bioVar.z) -> CLUMPED from the age clock
 * `blood.visible` / `wall.visible` are switches (uniform ldlShow), not
 * Object3Ds; the drawn group is `group` (bio's `Cell_LDL`).
 * @param {ReturnType<import('./monocyte.js').buildLdlSchedule>} schedule
 * @param {{ seeThrough?: boolean }} [o] seeThrough: draw the far beads over
 *   the wall (DEV ONLY)
 */
export function createLdlMeshes(schedule, o = {}) {
	const nb = schedule.blood.count;
	const nw = schedule.wall.count;
	const cap = { near: LDL.nearCapacity, far: LDL.farCapacity };
	const nearBlood = Math.min(nb, cap.near);
	const farBlood = nb - nearBlood;
	if (farBlood + nw > cap.far)
		throw new Error(`createLdlMeshes: ${farBlood + nw} beads over bio's far capacity ${cap.far}`);
	const clusterVecs = [];
	for (let c = 0; c < STREAK.clusters; c++)
		clusterVecs.push(new THREE.Vector2(schedule.clusters[2 * c], schedule.clusters[2 * c + 1]));
	const uniforms = {
		flowG: flowUniforms.flowG,
		flowDep: flowUniforms.flowDep,
		flowDep2: flowUniforms.flowDep2,
		ldlAge: { value: 15 },
		ldlShow: { value: new THREE.Vector2(1, 1) },
		ldlClusters: { value: clusterVecs },
	};
	const R = LUMEN_R.toFixed(1);
	const hook = (material) =>
		addBioVertexHook(material, 'sim-ldl-1', {
			uniforms,
			pars: /* glsl */ `
uniform float flowG;
uniform vec4 flowDep;
uniform vec2 flowDep2;
uniform float ldlAge;
uniform vec2 ldlShow;
uniform vec2 ldlClusters[ ${STREAK.clusters} ];
attribute vec4 aLdlA;
attribute vec2 aLdlB;
float ldlS( float x ) { x = clamp( x, 0.0, 1.0 ); return x * x * ( 3.0 - 2.0 * x ); }
// Twin of plaque.js depositHeight (population.js flowDeposit).
float ldlDep( float s, float a ) {
	float T = flowDep.x;
	if ( T <= 0.0 ) return 0.0;
	float m = flowDep.y + flowDep2.x * ( 0.6 * sin( s * 0.31 + 0.7 ) + 0.4 * sin( s * 0.83 + 2.1 ) );
	float d = a - m;
	if ( d <= 0.0 ) return 0.0;
	float w = flowDep.w;
	float lin = d < 2.0 * w ? flowDep.z * d * d / ( 4.0 * w ) : flowDep.z * ( d - w );
	float k = flowDep2.y;
	float h = max( k - abs( lin - T ), 0.0 ) / k;
	return min( lin, T ) - h * h * k * 0.25;
}`,
			main: /* glsl */ `
	{
		vec3 ldlP;
		float ldlOn;
		float ldlChange = 0.0;
		if ( aLdlB.x < 0.5 ) {
			// Blood: a near-wall lane, the parabola's speed (S1 E.5).
			float y0 = aLdlA.x;
			float a = aLdlA.y;
			float s = -20.0 + mod( aLdlA.z + y0 * ( 1.0 - y0 / ${LUMEN_D.toFixed(1)} ) * flowG + 20.0, 40.0 );
			float rr = ${R} - y0 - ldlDep( s, a );
			float th = a / ${R};
			ldlP = vec3( ${FLOW_DIR.toFixed(1)} * s, ${R} - rr * cos( th ), -rr * sin( th ) );
			ldlOn = ldlShow.x;
		} else {
			float t = ldlAge - aLdlB.y;
			// CROSSING through a lining cell, then HELD under it (F-070, F-071).
			float y = mix( 0.05, -aLdlA.z, ldlS( t / ${LDL_TIMING.cross.toFixed(2)} ) );
			// CLUMPED (F-072): drawn together towards a cluster centre.
			vec2 own = aLdlA.xy;
			vec2 c = ldlClusters[ int( aLdlA.w ) ];
			float v = ldlS( ( t - ${LDL_TIMING.clump.toFixed(2)} ) / ${LDL_TIMING.clumpTake.toFixed(2)} );
			vec2 sa = mix( own, c + 0.18 * ( own - c ), v );
			float rr = ${R} - y;
			float th = sa.y / ${R};
			ldlP = vec3( ${FLOW_DIR.toFixed(1)} * sa.x, ${R} - rr * cos( th ), -rr * sin( th ) );
			// CHANGED (F-072; label "colour change is a symbol", X-16).
			ldlChange = ldlS( ( t - ${LDL_TIMING.change.toFixed(2)} ) / 0.5 );
			ldlOn = ldlShow.y * step( 0.0, t );
		}
		bioInstance = mat4( 1.0 );
		bioInstance[ 3 ] = vec4( ldlP, 1.0 );
		// Size 1e-4 hides a bead (and its halo: bio's step( 0.05, size )).
		bioVar = vec4( mix( 1e-4, 1.0, ldlOn ), 1.0, ldlChange, bioVar.w );
	}`,
		});
	const beads = createLdlBeads({ hookMaterial: hook });
	const { near, far, halo } = beads;
	// Per-instance data (built once; never written again).
	const nearA = new Float32Array(4 * cap.near);
	const nearB = new Float32Array(2 * cap.near);
	const farA = new Float32Array(4 * cap.far);
	const farB = new Float32Array(2 * cap.far);
	const lanes = schedule.blood.lanes;
	for (let i = 0; i < nb; i++) {
		const inNear = i < nearBlood;
		const A = inNear ? nearA : farA;
		const k = inNear ? i : i - nearBlood;
		for (let c = 0; c < 4; c++) A[4 * k + c] = lanes[4 * i + c];
	}
	const place = schedule.wall.place;
	for (let i = 0; i < nw; i++) {
		const k = farBlood + i;
		for (let c = 0; c < 4; c++) farA[4 * k + c] = place[4 * i + c];
		farB[2 * k] = 1;
		farB[2 * k + 1] = schedule.wall.entry[i];
	}
	const nA = new THREE.InstancedBufferAttribute(nearA, 4);
	const nB = new THREE.InstancedBufferAttribute(nearB, 2);
	near.geometry.setAttribute('aLdlA', nA);
	near.geometry.setAttribute('aLdlB', nB);
	halo.geometry.setAttribute('aLdlA', nA);
	halo.geometry.setAttribute('aLdlB', nB);
	far.geometry.setAttribute('aLdlA', new THREE.InstancedBufferAttribute(farA, 4));
	far.geometry.setAttribute('aLdlB', new THREE.InstancedBufferAttribute(farB, 2));
	near.count = nearBlood;
	far.count = farBlood;
	if (o.seeThrough) {
		far.material.depthTest = false;
		far.renderOrder = 70;
	}
	const show = uniforms.ldlShow.value;
	function sync() {
		near.visible = show.x > 0.5 && nearBlood > 0;
		far.visible = show.x > 0.5 || show.y > 0.5;
	}
	/** Switch objects in place of the two placeholder meshes. */
	const blood = {
		name: 'Lesion_LDL_Blood',
		get visible() {
			return show.x > 0.5;
		},
		set visible(on) {
			show.x = on ? 1 : 0;
			sync();
		},
	};
	const wall = {
		name: 'Lesion_LDL_Wall',
		get visible() {
			return show.y > 0.5;
		},
		set visible(on) {
			show.y = on ? 1 : 0;
			sync();
		},
	};
	return {
		group: beads.group,
		near,
		far,
		halo,
		blood,
		wall,
		/** Age clock in; count = entered (no buffer write). */
		setAge(age) {
			uniforms.ldlAge.value = age;
			far.count = farBlood + schedule.entered(age);
		},
		stats: beads.stats,
		dispose() {
			for (const m of [near, far, halo]) {
				m.geometry.dispose();
				m.material.dispose();
			}
		},
	};
}

/* ------------------------------------------------------------------ */
/* Clot (S3-03 .. S3-05)                                               */
/* ------------------------------------------------------------------ */

/** Ball of an activated platelet in bio's geometry: the volume of the
 *  resting lens (review W-12), so 2.4 um across (CAPTURE.activeDiameterUm). */
const BIO_BALL_D = 2 * Math.cbrt((SIZES.plateletWidth / 2) ** 2 * (SIZES.plateletThickness / 2));

/**
 * The activated platelet (spiky ball) of src/bio (clot.js
 * createPlateletSpikeGeometry, fully activated: 80-sided ball, six spikes
 * about as long as the ball is wide, art estimate X-12), scaled to
 * `diameter` (ball, spikes excluded).
 */
export function createSpikyPlateletGeometry(diameter = CAPTURE.activeDiameterUm * SCENE_M_PER_UM) {
	const g = createPlateletSpikeGeometry({ detail: 1, spikes: 6, fixed: 1 });
	const k = diameter / BIO_BALL_D;
	if (Math.abs(k - 1) > 1e-3) {
		g.scale(k, k, k);
		g.computeBoundingSphere();
	}
	g.name = 'Geo_Platelet_Active';
	return g;
}

function bioVarAttribute(n, salt, size = 1) {
	const a = new Float32Array(4 * n);
	for (let i = 0; i < n; i++) {
		const h = Math.sin((i + 1) * 12.9898 + salt * 78.233) * 43758.5453;
		const f = h - Math.floor(h);
		a[4 * i] = size * (0.9 + 0.2 * f);
		a[4 * i + 1] = 1;
		a[4 * i + 2] = 2 * f - 1;
		a[4 * i + 3] = f;
	}
	return new THREE.InstancedBufferAttribute(a, 4);
}

/**
 * Clot instance meshes from a schedule (clot.js buildClotSchedule), in
 * the clot frame `frame` (Matrix4: clot frame -> flow group).
 * @param {object} schedule
 * @param {THREE.Matrix4} frame
 * @param {{ plateletGeometry: THREE.BufferGeometry, plateletMaterial:
 *   THREE.Material, redGeometry: THREE.BufferGeometry, redMaterial:
 *   THREE.Material }} look  (src/bio materials where they exist)
 */
export function createClotMeshes(schedule, frame, look) {
	const m = new THREE.Matrix4();
	const q = new THREE.Quaternion();
	const p = new THREE.Vector3();
	const one = new THREE.Vector3(1, 1, 1);
	function instanced(geometry, material, data, n, name, salt) {
		const g = geometry.clone();
		g.setAttribute('aBioVar', bioVarAttribute(n, salt));
		const mesh = new THREE.InstancedMesh(g, material, n);
		for (let i = 0; i < n; i++) {
			p.set(data.pos[3 * i], data.pos[3 * i + 1], data.pos[3 * i + 2]);
			q.set(data.rot[4 * i], data.rot[4 * i + 1], data.rot[4 * i + 2], data.rot[4 * i + 3]);
			m.compose(p, q, one).premultiply(frame);
			mesh.setMatrixAt(i, m);
		}
		mesh.instanceMatrix.needsUpdate = true;
		mesh.count = 0;
		mesh.name = name;
		mesh.frustumCulled = false;
		return mesh;
	}
	const platelets = instanced(
		look.plateletGeometry,
		look.plateletMaterial,
		schedule.platelets,
		schedule.counts.platelets,
		'Clot_Platelets',
		3,
	);
	const red = instanced(
		look.redGeometry,
		look.redMaterial,
		schedule.red,
		schedule.counts.red,
		'Clot_RedCells',
		5,
	);
	// Fibrin: a three-sided prism from y = 0 to 1, grown after its birth.
	const prism = new THREE.CylinderGeometry(1, 1, 1, 3, 1, true);
	prism.translate(0, 0.5, 0);
	const nf = schedule.counts.fibrin;
	const fg = new THREE.InstancedBufferGeometry();
	fg.index = prism.index;
	fg.setAttribute('position', prism.attributes.position);
	fg.setAttribute('normal', prism.attributes.normal);
	const fa = schedule.fibrin;
	const birth = new Float32Array(nf);
	for (let i = 0; i < nf; i++) birth[i] = fa.birth[i];
	const fm = new THREE.InstancedBufferAttribute(new Float32Array(16 * nf), 16);
	const A = new THREE.Vector3();
	const B = new THREE.Vector3();
	const d = new THREE.Vector3();
	const up = new THREE.Vector3(0, 1, 0);
	for (let i = 0; i < nf; i++) {
		A.set(fa.a[3 * i], fa.a[3 * i + 1], fa.a[3 * i + 2]).applyMatrix4(frame);
		B.set(fa.b[3 * i], fa.b[3 * i + 1], fa.b[3 * i + 2]).applyMatrix4(frame);
		d.subVectors(B, A);
		const len = d.length();
		q.setFromUnitVectors(up, d.normalize());
		m.compose(A, q, p.set(FIBRIN_DRAWN_M / 2, len, FIBRIN_DRAWN_M / 2));
		m.toArray(fm.array, 16 * i);
	}
	fg.setAttribute('fibMatrix', fm);
	fg.setAttribute('fibBirth', new THREE.InstancedBufferAttribute(birth, 1));
	fg.instanceCount = 0;
	const clotT = { value: 0 };
	const fmat = lambert('Placeholder_Fibrin', PLACEHOLDER_COLOR.fibrin);
	fmat.onBeforeCompile = (shader) => {
		shader.uniforms.clotT = clotT;
		shader.vertexShader = shader.vertexShader
			.replace(
				'void main() {',
				'uniform float clotT;\nattribute mat4 fibMatrix;\nattribute float fibBirth;\nvoid main() {',
			)
			.replace(
				'#include <beginnormal_vertex>',
				'#include <beginnormal_vertex>\n\tobjectNormal = normalize( mat3( fibMatrix ) * objectNormal );',
			)
			.replace(
				'#include <begin_vertex>',
				// Grows from its first end over 0.3 min of clot time.
				'#include <begin_vertex>\n\ttransformed.y *= clamp( ( clotT - fibBirth ) / 0.3, 0.0, 1.0 );\n\ttransformed = ( fibMatrix * vec4( transformed, 1.0 ) ).xyz;',
			);
	};
	fmat.customProgramCacheKey = () => 'fibrin-v1';
	const fibrin = new THREE.Mesh(fg, fmat);
	fibrin.name = 'Artery_Fibrin';
	fibrin.frustumCulled = false;
	fibrin.userData.placeholderLook = true;

	// The mass the instances sit on (placeholder for src/bio's mound and
	// dark mass): a half ellipsoid, pale then dark red (F-107).
	const massGeo = new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2);
	const massMat = lambert('Placeholder_ClotMass', PLACEHOLDER_COLOR.clotPale);
	const mass = placeholder(new THREE.Mesh(massGeo, massMat));
	mass.name = 'Clot_Mass';
	mass.matrixAutoUpdate = false;
	const pale = new THREE.Color(PLACEHOLDER_COLOR.clotPale);
	const dark = new THREE.Color(PLACEHOLDER_COLOR.clotRed);
	const sc = new THREE.Vector3();
	const mm = new THREE.Matrix4();
	return {
		platelets,
		red,
		fibrin,
		mass,
		meshes: [mass, platelets, red, fibrin],
		/** Clot curves in (clot.js clotCurves output); counts = born. */
		update(c, along, out, across, redAlong) {
			platelets.count = schedule.born(schedule.platelets.birth, c.T);
			red.count = schedule.born(schedule.red.birth, c.T);
			fg.instanceCount = schedule.born(schedule.fibrin.birth, c.T);
			clotT.value = c.T;
			const s = c.scale * 0.92;
			const ra = 1 + (redAlong - 1) * c.red;
			sc.set(Math.max(1e-4, s * along * ra), Math.max(1e-4, s * out), Math.max(1e-4, s * across));
			mm.makeScale(sc.x, sc.y, sc.z).premultiply(frame);
			mass.matrix.copy(mm);
			mass.visible = c.scale > 0.01;
			massMat.color.copy(pale).lerp(dark, c.red);
		},
		dispose() {
			for (const o of [platelets, red]) o.geometry.dispose();
			prism.dispose();
			fg.dispose();
			fmat.dispose();
			massGeo.dispose();
			massMat.dispose();
		},
	};
}

/** Six capture heroes: lens and spiky meshes, tethers (CPU matrices). */
export function createCaptureHeroes(look) {
	const n = CAPTURE.count;
	function mesh(geo, mat, name) {
		const g = geo.clone();
		g.setAttribute('aBioVar', bioVarAttribute(n, 11));
		const im = new THREE.InstancedMesh(g, mat, n);
		im.name = name;
		im.frustumCulled = false;
		im.count = 0;
		im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
		im.userData.cpuDriven = true;
		return im;
	}
	const lens = mesh(look.lensGeometry, look.lensMaterial, 'Cell_Platelet_Captured');
	const active = mesh(look.activeGeometry, look.activeMaterial, 'Cell_Platelet_Active');
	const tGeo = new THREE.CylinderGeometry(1, 1, 1, 4, 1, true);
	tGeo.translate(0, 0.5, 0);
	const tMat = lambert('Placeholder_Tether', 0xf4f0e6);
	const tether = placeholder(new THREE.InstancedMesh(tGeo, tMat, n));
	tether.name = 'Clot_Tether';
	tether.frustumCulled = false;
	tether.count = 0;
	tether.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
	tether.userData.cpuDriven = true;
	return { lens, active, tether, meshes: [lens, active, tether] };
}

/* ------------------------------------------------------------------ */
/* Monocyte (S2-04): src/bio's macrophage hero and cell block          */
/* ------------------------------------------------------------------ */

const R_MONO = (MONOCYTE.diameterUm * SCENE_M_PER_UM) / 2;
const R_FOAM = (MONOCYTE.foamDiameterUm * SCENE_M_PER_UM) / 2;
/** Swallow droplets: bio's size (7-8 cm, large enough to aim at; RU-11). */
const DROPLET_D = 0.075;
/** A cell on the cut face shows this share of its radius in front of it
 *  (bio plaque.js places its foam cells so: "protruding a third"). */
const BEHIND_FACE = 0.35;
/** States drawn in the block frame. ENTERING is one of them (QA M-2): the
 *  block is there from the call of goIn() / skip(), i.e. inside the world
 *  fade's swap, and the cell squeezes in at the top edge of its cut face. */
const IN_BLOCK = new Set(['ENTERING', 'MACROPHAGE', 'ENGULFING', 'STUCK_WAIT', 'STUCK']);
/** ENTERING in the block: share of the passage at which the cell is
 *  halfway through the lining (squeeze greatest; authored). */
const LINING_AT = 0.4;

/**
 * The hero in the world, and the lifted cell block (src/bio
 * createLiftedBlock 'cell', opaque) with the hero, the followers and the
 * droplets ON ITS CUT FACE (block frame: a Group the lesson may move;
 * monocyte.js BLOCK_FACE_Z = bio's cut face). One macrophage material for
 * the hero in the world and in the block (never both shown), a second
 * for the followers: both share ONE program (same key, same source); the
 * droplets are bio's lipid droplets. update(task) each frame;
 * setCalm(on): while on, the block frame stays hidden (calmHidden).
 * @param {{ textures: object, paving: THREE.Texture,
 *   pavingDisordered: THREE.Texture, ruffle?: THREE.Texture }} look
 */
export function createMonocyteMeshes(look) {
	const heroLook = createMacrophageHero({ textures: look.textures, ruffle: look.ruffle });
	const followLook = createMacrophageHero({ textures: look.textures, ruffle: look.ruffle });
	// Only the follower MATERIAL is used: one geometry for every cell.
	followLook.mesh.geometry.dispose();
	followLook.droplets.geometry.dispose();
	followLook.droplets.material.dispose();
	const geo = heroLook.mesh.geometry;
	function cpuMesh(material, n, name) {
		const im = new THREE.InstancedMesh(geo, material, n);
		im.name = name;
		im.frustumCulled = false;
		im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
		im.userData.cpuDriven = true;
		im.userData.exaggeration = 'art-estimate'; // foam-cell size, X-12
		return im;
	}
	const world = cpuMesh(heroLook.material, 1, 'Cell_White_Adherent');
	const hero = cpuMesh(heroLook.material, 1, 'Cell_Macrophage_Hero');
	const followers = cpuMesh(followLook.material, 4, 'Cell_Macrophage_Followers');
	followers.count = 0;
	followLook.setState({ foam: 0, lobes: 0.6, squeeze: 0 });
	const droplets = heroLook.droplets;
	droplets.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
	droplets.userData.cpuDriven = true;
	const block = createLiftedBlock({
		kind: 'cell',
		textures: look.textures,
		paving: look.paving,
		pavingDisordered: look.pavingDisordered,
	});
	if (Math.abs(block.dims.thick / 2 - BLOCK_FACE_Z) > 1e-6)
		throw new Error('createMonocyteMeshes: bio cell block face moved; update monocyte.js BLOCK_FACE_Z');
	const blockFrame = new THREE.Group();
	blockFrame.name = 'Lesion_CellBlock_Frame';
	// Default place: in the world window, front about 3 m from E (SCENES
	// S2-04, ART_BIBLE A.4 form (b)); the lesson owns the final place. The
	// tilt is bio's suggested pose (lining and cut face both seen).
	blockFrame.position.set(0, 1.45, -3.4);
	blockFrame.rotation.x = block.group.userData.suggestedPose.rotationX;
	blockFrame.add(block.group, hero, followers, droplets);
	blockFrame.visible = false;
	const m = new THREE.Matrix4();
	const v = new THREE.Vector3();
	const sv = new THREE.Vector3();
	const qI = new THREE.Quaternion();
	const qWall = new THREE.Quaternion();
	const axisX = new THREE.Vector3(1, 0, 0);
	const p = [0, 0, 0];
	const dp = [0, 0, 0, 0];
	const look1 = { foam: 0, lobes: 0, squeeze: 0 }; // reused (no allocation)
	/** Hidden by a calm view (setCalm); update() keeps the block hidden. */
	let calmHidden = false;
	let lastInBlock = false;
	/** Centre of a cell of radius r sitting on the cut face at (x, y). */
	function onFace(x, y, r, scale) {
		m.compose(v.set(x, y, BLOCK_FACE_Z - BEHIND_FACE * r), qI, sv.set(scale, scale, scale));
		return m;
	}
	return {
		world,
		hero,
		followers,
		droplets,
		block,
		blockFrame,
		meshes: [world, hero, followers, droplets, block.faces],
		/** Calm view: while on, the lifted block stays hidden (update()
		 *  does not show it); off shows it again if the task is in it. */
		setCalm(on) {
			calmHidden = !!on;
			blockFrame.visible = lastInBlock && !calmHidden;
		},
		/** Whether a calm view hides the block now. */
		get calmHidden() {
			return calmHidden;
		},
		/** Writes the matrices from the task state (1 + 1 + 4 + 12). */
		update(task) {
			const st = task.state;
			const inBlock = IN_BLOCK.has(st.state);
			world.visible = !inBlock && st.state !== 'FLOWING' && st.state !== 'DONE';
			lastInBlock = inBlock;
			blockFrame.visible = inBlock && !calmHidden;
			if (world.visible) {
				// The round monocyte; flattened on arrest (bio's squeeze is the
				// same thickness scale: 1 - 0.45 squeeze = flatten).
				look1.foam = 0;
				look1.lobes = 0;
				look1.squeeze = (1 - st.flatten) / 0.45;
				heroLook.setState(look1);
				seat(st.s, Math.max(-0.3, st.y), st.a, p);
				qWall.setFromAxisAngle(axisX, -st.a / LUMEN_R);
				m.compose(v.set(p[0], p[1], p[2]), qWall, sv.set(1, 1, 1));
				world.setMatrixAt(0, m);
				world.instanceMatrix.needsUpdate = true;
			}
			if (!inBlock) return;
			// Hero: from monocyte to foam cell, one step per droplet (F-084).
			const r = st.radius;
			const foam = Math.max(0, Math.min(1, (r - R_MONO) / (R_FOAM - R_MONO)));
			look1.foam = foam;
			look1.lobes = 0.7 * (1 - 0.5 * foam);
			look1.squeeze = 0;
			let heroY = task.heroAt[1];
			if (st.state === 'ENTERING') {
				// From resting flattened ON the lining (the top face, y = 0) at
				// the cut edge, through it, down to its place in the wall. The
				// centre is ON the lining exactly where the squeeze is greatest
				// (LINING_AT; bio review fix1 m-1): above it before, inside after.
				// Flattened from the first block frame (MONOCYTE.flatten, QA
				// n-1), never the round cell of a press right after the arrest.
				const f = st.enterF;
				const top = r * MONOCYTE.flatten;
				heroY =
					f < LINING_AT
						? top * (1 - f / LINING_AT)
						: task.heroAt[1] * ((f - LINING_AT) / (1 - LINING_AT));
				const sq0 = (1 - MONOCYTE.flatten) / 0.45;
				look1.squeeze =
					f < LINING_AT
						? sq0 + (1 - sq0) * (f / LINING_AT)
						: 1 - (f - LINING_AT) / (1 - LINING_AT);
			}
			heroLook.setState(look1);
			hero.setMatrixAt(0, onFace(task.heroAt[0], heroY, r, 1));
			hero.instanceMatrix.needsUpdate = true;
			let n = 0;
			// Called-in monocytes come FROM THE BLOOD through the lining
			// (F-073 ruling; bio review fix1 M-1): each enters at the top face,
			// already half through it (f from 0.1, never hanging above the
			// block), and settles down to its place - the hero's path.
			const fTop = R_MONO * MONOCYTE.flatten;
			// Division (F-076): two similar daughters, not a bud (m-2) - the
			// parent shrinks as the daughter grows out of it, both to 0.8 of
			// the diameter (half the volume) while they part, then grow back.
			const dv = st.division;
			const kDiv = dv <= 0 ? 1 : dv < 0.4 ? 1 - 0.2 * (dv / 0.4) : 0.8 + 0.2 * ((dv - 0.4) / 0.6);
			for (let i = 0; i < st.followers.length; i++) {
				const f = st.followers[i];
				if (f <= 0) continue;
				const at = task.followerAt[i];
				const g = 0.1 + 0.9 * f;
				const k = i === 0 ? kDiv : 1;
				followers.setMatrixAt(n++, onFace(at[0], fTop + (at[1] - fTop) * g, R_MONO * k, k));
			}
			if (dv > 0) {
				// The second daughter: from inside the first, moving off.
				// 3 mm behind it, so the two never z-fight while they overlap.
				const at = task.followerAt[0];
				onFace(at[0], at[1] - 0.19 * dv, R_MONO * kDiv, kDiv);
				m.elements[14] -= 0.003;
				followers.setMatrixAt(n++, m);
			}
			followers.count = n;
			followers.instanceMatrix.needsUpdate = true;
			let c = 0;
			for (let i = 0; i < task.dropletTotal; i++) {
				task.dropletAt(i, dp);
				if (dp[3] <= 0) continue;
				m.compose(v.set(dp[0], dp[1], dp[2]), qI, sv.setScalar((DROPLET_D / 2) * dp[3]));
				droplets.setMatrixAt(c++, m);
			}
			droplets.count = c;
			droplets.instanceMatrix.needsUpdate = true;
		},
		dispose() {
			geo.dispose();
			heroLook.material.dispose();
			followLook.material.dispose();
			droplets.geometry.dispose();
			droplets.material.dispose();
			block.faces.geometry.dispose();
			block.material.dispose();
		},
	};
}
