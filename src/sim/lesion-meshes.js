/**
 * @file Drawn parts of Scenes 2-3 that the simulation moves (owner:
 * hemodynamics-sim-engineer; S1 G.3; PERF_BUDGET D.2, D.3).
 *
 * GPU, built once, no buffer written after the build:
 *   Lesion_LDL_Blood     enlarged LDL beads riding near-wall lanes (flow)
 *   Lesion_LDL_Wall      beads in the wall, sorted by entry age; count =
 *                        entered by the age clock; state from the age
 *   Clot_Platelets       activated platelets laid on the growing mound
 *   Clot_RedCells        trapped red cells
 *   Artery_Fibrin        fibrin segments (three-sided prisms), each grows
 *                        from its first end after its birth
 *   (count = number born at clot time T: PERF_BUDGET D.3 condition 2)
 * CPU heroes (matrices rewritten while they move; at most 6 + 5 + 12):
 *   Cell_Platelet_Captured / Cell_Platelet_Active / Clot_Tether
 *   Cell_White_Adherent (world) / Cell_White_Adherent_Block, Lesion_Droplet
 * PLACEHOLDERS (userData.placeholder = true; to be replaced by src/bio):
 *   Artery_Deposit, Lesion_Streak, Artery_TearPatch, Artery_CapFlap,
 *   Clot_Mass, Lesion_CellBlock, and the geometry and materials of
 *   Lesion_LDL_*, Artery_Fibrin, Clot_Tether, Lesion_Droplet and the
 *   spiky ball of Clot_Platelets / Cell_Platelet_Active.
 * Frame of every mesh: the flow group (seat frame, wall at y = 0 under E).
 */
import * as THREE from 'three';

import {
	CAPTURE,
	DEPOSIT,
	FIBRIN_DRAWN_M,
	LDL_DRAWN_M,
	LDL_TIMING,
	LUMEN_D,
	LUMEN_R,
	STREAK,
} from './params.js';
import { FLOW_DIR, arteryToSeat } from './flow.js';
import { depositHeight } from './plaque.js';
import { flowUniforms } from './population.js';

const PLACEHOLDER_COLOR = {
	deposit: 0xe7cf8a,
	streak: 0xf0c84a,
	ldl: 0xf3d36a,
	ldlChanged: 0xd9a21e,
	tear: 0xe9df9a,
	flap: 0xf2ece0,
	clotPale: 0xe6e2da,
	clotRed: 0x6e1410,
	fibrin: 0xf1ebdc,
	droplet: 0xf2c43c,
	block: 0xe9dfd2,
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
/* Placeholder surfaces                                                */
/* ------------------------------------------------------------------ */

/** The deposit relief as a strip of wall (placeholder for src/bio). */
export function createDepositPlaceholder() {
	const ns = 24;
	const na = 64;
	const s0 = -24;
	const s1 = 24;
	const a0 = DEPOSIT.margin - 0.3;
	const a1 = 26;
	const geo = new THREE.PlaneGeometry(1, 1, ns, na);
	const mat = lambert('Placeholder_Deposit', PLACEHOLDER_COLOR.deposit, {
		side: THREE.DoubleSide,
	});
	const mesh = placeholder(new THREE.Mesh(geo, mat));
	mesh.name = 'Artery_Deposit';
	const p = [0, 0, 0];
	mesh.userData.setT = (T) => {
		const pos = geo.attributes.position;
		for (let j = 0; j <= na; j++)
			for (let i = 0; i <= ns; i++) {
				const s = s0 + ((s1 - s0) * i) / ns;
				const a = a0 + ((a1 - a0) * j) / na;
				seat(s, Math.max(0.004, depositHeight(s, a, T)), a, p);
				pos.setXYZ(j * (ns + 1) + i, p[0], p[1], p[2]);
			}
		pos.needsUpdate = true;
		geo.computeVertexNormals();
		geo.computeBoundingSphere();
		mesh.visible = T > 0;
	};
	mesh.userData.setT(0);
	return mesh;
}

/** The streak footprint (placeholder): an elliptic patch on the wall that
 *  turns yellow with the streak share. */
export function createStreakPlaceholder() {
	const geo = new THREE.CircleGeometry(1, 40);
	geo.rotateX(-Math.PI / 2);
	const mat = lambert('Placeholder_Streak', PLACEHOLDER_COLOR.streak, {
		transparent: true,
		opacity: 0,
		depthWrite: false,
	});
	const mesh = placeholder(new THREE.Mesh(geo, mat));
	mesh.name = 'Lesion_Streak';
	const p = [0, 0, 0];
	seat(0, 0.03, STREAK.a, p);
	mesh.position.set(p[0], p[1], p[2]);
	mesh.rotation.x = STREAK.a / LUMEN_R;
	mesh.scale.set(STREAK.halfS, 1, STREAK.halfA);
	mesh.renderOrder = 60;
	mesh.userData.setShare = (share) => {
		mat.opacity = Math.min(0.85, 1.6 * share);
		mesh.visible = share > 0.01;
	};
	mesh.userData.setShare(0);
	return mesh;
}

/* ------------------------------------------------------------------ */
/* LDL beads (S2-03)                                                   */
/* ------------------------------------------------------------------ */

const LDL_UNIFORMS = { ldlAge: { value: 15 } };

/**
 * @param {ReturnType<import('./monocyte.js').buildLdlSchedule>} schedule
 * @param {{ seeThrough?: boolean }} [o] seeThrough: draw the wall beads over
 *   the wall (DEV ONLY stand-in for src/bio's wall window)
 */
export function createLdlMeshes(schedule, o = {}) {
	const r = LDL_DRAWN_M / 2;
	const base = new THREE.OctahedronGeometry(r, 0);
	// Blood beads: on lanes, moved by flowG like every free cell.
	const gb = new THREE.InstancedBufferGeometry();
	gb.index = base.index;
	gb.setAttribute('position', base.attributes.position);
	gb.setAttribute('normal', base.attributes.normal);
	gb.setAttribute('ldlLane', new THREE.InstancedBufferAttribute(schedule.blood.lanes, 4));
	gb.instanceCount = schedule.blood.count;
	const mb = lambert('Placeholder_LDL_Blood', PLACEHOLDER_COLOR.ldl);
	mb.onBeforeCompile = (shader) => {
		shader.uniforms.flowG = flowUniforms.flowG;
		shader.uniforms.flowDep = flowUniforms.flowDep;
		shader.uniforms.flowDep2 = flowUniforms.flowDep2;
		shader.vertexShader = shader.vertexShader
			.replace(
				'void main() {',
				`uniform float flowG;
uniform vec4 flowDep;
attribute vec4 ldlLane;
uniform vec2 flowDep2;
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
}
void main() {`,
			)
			.replace(
				'#include <begin_vertex>',
				`#include <begin_vertex>
	{
		float y0 = ldlLane.x;
		float a = ldlLane.y;
		float s = -20.0 + mod( ldlLane.z + y0 * ( 1.0 - y0 / ${LUMEN_D.toFixed(1)} ) * flowG + 20.0, 40.0 );
		float rr = ${LUMEN_R.toFixed(1)} - y0 - ldlDep( s, a );
		float th = a / ${LUMEN_R.toFixed(1)};
		transformed += vec3( ${FLOW_DIR.toFixed(1)} * s, ${LUMEN_R.toFixed(1)} - rr * cos( th ), -rr * sin( th ) );
	}`,
			);
	};
	mb.customProgramCacheKey = () => 'ldl-blood-2';
	const blood = placeholder(new THREE.Mesh(gb, mb));
	blood.name = 'Lesion_LDL_Blood';
	blood.frustumCulled = false;

	// Wall beads: count = entered; position, tint from the age clock.
	const gw = new THREE.InstancedBufferGeometry();
	gw.index = base.index;
	gw.setAttribute('position', base.attributes.position);
	gw.setAttribute('normal', base.attributes.normal);
	gw.setAttribute('ldlPlace', new THREE.InstancedBufferAttribute(schedule.wall.place, 4));
	gw.setAttribute('ldlEntry', new THREE.InstancedBufferAttribute(schedule.wall.entry, 1));
	gw.instanceCount = 0;
	const clusterVecs = [];
	for (let c = 0; c < STREAK.clusters; c++)
		clusterVecs.push(new THREE.Vector2(schedule.clusters[2 * c], schedule.clusters[2 * c + 1]));
	const mw = lambert('Placeholder_LDL_Wall', 0xffffff, {
		depthTest: !o.seeThrough,
	});
	const cA = new THREE.Color(PLACEHOLDER_COLOR.ldl);
	const cB = new THREE.Color(PLACEHOLDER_COLOR.ldlChanged);
	mw.onBeforeCompile = (shader) => {
		shader.uniforms.ldlAge = LDL_UNIFORMS.ldlAge;
		shader.uniforms.ldlClusters = { value: clusterVecs };
		shader.uniforms.ldlColA = { value: cA };
		shader.uniforms.ldlColB = { value: cB };
		shader.vertexShader = shader.vertexShader
			.replace(
				'void main() {',
				`uniform float ldlAge;
uniform vec2 ldlClusters[ ${STREAK.clusters} ];
uniform vec3 ldlColA;
uniform vec3 ldlColB;
attribute vec4 ldlPlace;
attribute float ldlEntry;
varying vec3 vLdlColor;
float ldlS( float x ) { x = clamp( x, 0.0, 1.0 ); return x * x * ( 3.0 - 2.0 * x ); }
void main() {`,
			)
			.replace(
				'#include <begin_vertex>',
				`#include <begin_vertex>
	{
		float t = ldlAge - ldlEntry;
		// CROSSING through a lining cell, then HELD under it (F-070, F-071).
		float y = mix( 0.05, -ldlPlace.z, ldlS( t / ${LDL_TIMING.cross.toFixed(2)} ) );
		// CLUMPED (F-072): drawn together towards a cluster centre.
		vec2 own = ldlPlace.xy;
		vec2 c = ldlClusters[ int( ldlPlace.w ) ];
		float v = ldlS( ( t - ${LDL_TIMING.clump.toFixed(2)} ) / ${LDL_TIMING.clumpTake.toFixed(2)} );
		vec2 sa = mix( own, c + 0.18 * ( own - c ), v );
		float rr = ${LUMEN_R.toFixed(1)} - y;
		float th = sa.y / ${LUMEN_R.toFixed(1)};
		transformed += vec3( ${FLOW_DIR.toFixed(1)} * sa.x, ${LUMEN_R.toFixed(1)} - rr * cos( th ), -rr * sin( th ) );
		// CHANGED (F-072; label "colour change is a symbol").
		vLdlColor = mix( ldlColA, ldlColB, ldlS( ( t - ${LDL_TIMING.change.toFixed(2)} ) / 0.5 ) );
	}`,
			);
		shader.fragmentShader = shader.fragmentShader
			.replace('void main() {', 'varying vec3 vLdlColor;\nvoid main() {')
			.replace(
				'vec4 diffuseColor = vec4( diffuse, opacity );',
				'vec4 diffuseColor = vec4( diffuse * vLdlColor, opacity );',
			);
	};
	mw.customProgramCacheKey = () => `ldl-wall-${o.seeThrough ? 1 : 0}`;
	const wall = placeholder(new THREE.Mesh(gw, mw));
	wall.name = 'Lesion_LDL_Wall';
	wall.frustumCulled = false;
	if (o.seeThrough) wall.renderOrder = 70;
	return {
		blood,
		wall,
		/** Age clock in; count = entered (no buffer write). */
		setAge(age) {
			LDL_UNIFORMS.ldlAge.value = age;
			gw.instanceCount = schedule.entered(age);
		},
		dispose() {
			base.dispose();
			gb.dispose();
			gw.dispose();
			mb.dispose();
			mw.dispose();
		},
	};
}

/* ------------------------------------------------------------------ */
/* Clot (S3-03 .. S3-05)                                               */
/* ------------------------------------------------------------------ */

/** Spiky ball of an activated platelet (placeholder for src/bio): an
 *  icosahedron with six of its faces raised to points; 2.4 um across. */
export function createSpikyPlateletGeometry(diameter = CAPTURE.activeDiameterUm * 0.02) {
	const ico = new THREE.IcosahedronGeometry(diameter / 2, 0);
	const p = ico.attributes.position;
	const out = [];
	const v = new THREE.Vector3();
	const a = new THREE.Vector3();
	const b = new THREE.Vector3();
	const c = new THREE.Vector3();
	for (let f = 0; f < p.count / 3; f++) {
		a.fromBufferAttribute(p, 3 * f);
		b.fromBufferAttribute(p, 3 * f + 1);
		c.fromBufferAttribute(p, 3 * f + 2);
		if (f % 3 === 0) {
			v.copy(a).add(b).add(c).multiplyScalar(1 / 3).setLength(diameter * 0.95);
			for (const [m, n] of [
				[a, b],
				[b, c],
				[c, a],
			])
				out.push(m.x, m.y, m.z, n.x, n.y, n.z, v.x, v.y, v.z);
		} else out.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
	}
	const g = new THREE.BufferGeometry();
	g.setAttribute('position', new THREE.Float32BufferAttribute(out, 3));
	g.computeVertexNormals();
	g.name = 'Geo_Platelet_Active_Placeholder';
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

/** Tear patch and flap (placeholders for src/bio's ruptured patch). */
export function createTearPlaceholder(frame, length = 1.6, width = 0.8) {
	const group = new THREE.Group();
	group.name = 'Artery_TearSite';
	group.matrixAutoUpdate = false;
	group.matrix.copy(frame);
	const patchGeo = new THREE.CircleGeometry(1, 32);
	patchGeo.rotateX(-Math.PI / 2);
	const patch = placeholder(
		new THREE.Mesh(patchGeo, lambert('Placeholder_TearPatch', PLACEHOLDER_COLOR.tear)),
	);
	patch.name = 'Artery_TearPatch';
	patch.scale.set(length / 2, 1, width / 2);
	patch.position.y = 0.01;
	const flapGeo = new THREE.BoxGeometry(length, 0.08, width * 0.6);
	flapGeo.translate(0, 0.04, width * 0.3);
	const flapMat = lambert('Placeholder_CapFlap', PLACEHOLDER_COLOR.flap);
	const flap = placeholder(new THREE.Mesh(flapGeo, flapMat));
	flap.name = 'Artery_CapFlap';
	// Hinged on the upslope edge of the patch.
	flap.position.set(0, 0.02, -width / 2);
	group.add(patch, flap);
	return {
		group,
		/** cue 0..1 (outline pulse), tear 0..1 (opening). */
		update(cue, tear) {
			patch.visible = tear > 0.02;
			patch.scale.set((length / 2) * Math.max(0.05, tear), 1, (width / 2) * Math.max(0.05, tear));
			flap.rotation.x = -0.6 * tear;
			flap.position.z = -width / 2 - 0.05 * tear;
			flapMat.emissive.setRGB(0.25 * cue * (1 - tear), 0.22 * cue * (1 - tear), 0.1 * cue * (1 - tear));
		},
		dispose() {
			patchGeo.dispose();
			flapGeo.dispose();
			flapMat.dispose();
			patch.material.dispose();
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
/* Monocyte (S2-04)                                                    */
/* ------------------------------------------------------------------ */

/** The hero in the world, the cell block with the hero, followers and
 *  droplets (block frame: a Group the lesson may move). */
export function createMonocyteMeshes(look) {
	const world = new THREE.InstancedMesh(look.geometry.clone(), look.material, 1);
	world.geometry.setAttribute('aBioVar', bioVarAttribute(1, 21));
	world.name = 'Cell_White_Adherent';
	world.frustumCulled = false;
	world.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
	world.userData.cpuDriven = true;
	const blockFrame = new THREE.Group();
	blockFrame.name = 'Lesion_CellBlock_Frame';
	// Default place: in the world window, front about 3 m from E (SCENES
	// S2-04, ART_BIBLE A.4 form (b)); the lesson owns the final place.
	blockFrame.position.set(0, 0.95, -3.4);
	const boxGeo = new THREE.BoxGeometry(1.5, 1.0, 0.9);
	boxGeo.translate(0, -0.5, 0);
	const box = placeholder(
		new THREE.Mesh(
			boxGeo,
			lambert('Placeholder_CellBlock', PLACEHOLDER_COLOR.block, {
				transparent: true,
				opacity: 0.35,
				depthWrite: false,
			}),
		),
	);
	box.name = 'Lesion_CellBlock';
	const cellsGeo = look.geometry.clone();
	const bv = bioVarAttribute(5, 23);
	bv.setUsage(THREE.DynamicDrawUsage);
	cellsGeo.setAttribute('aBioVar', bv);
	const cells = new THREE.InstancedMesh(cellsGeo, look.material, 5);
	cells.name = 'Cell_White_Adherent_Block';
	cells.frustumCulled = false;
	cells.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
	cells.userData.cpuDriven = true;
	const dGeo = new THREE.IcosahedronGeometry(0.09, 1);
	const dMat = lambert('Placeholder_Droplet', PLACEHOLDER_COLOR.droplet);
	const droplets = placeholder(new THREE.InstancedMesh(dGeo, dMat, 12));
	droplets.name = 'Lesion_Droplet';
	droplets.frustumCulled = false;
	droplets.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
	droplets.userData.cpuDriven = true;
	blockFrame.add(box, cells, droplets);
	blockFrame.visible = false;
	const m = new THREE.Matrix4();
	const v = new THREE.Vector3();
	const sv = new THREE.Vector3();
	const qI = new THREE.Quaternion();
	const p = [0, 0, 0];
	const dp = [0, 0, 0, 0];
	const r0 = look.nominalRadius;
	return {
		world,
		blockFrame,
		meshes: [world, cells, droplets, box],
		/** Writes the matrices from the task state (5 + 12 + 1 instances). */
		update(task) {
			const st = task.state;
			const inBlock = ['MACROPHAGE', 'ENGULFING', 'STUCK_WAIT', 'STUCK'].includes(st.state);
			world.visible = !inBlock && st.state !== 'FLOWING' && st.state !== 'DONE';
			blockFrame.visible = inBlock;
			if (world.visible) {
				seat(st.s, Math.max(-0.3, st.y), st.a, p);
				m.compose(v.set(p[0], p[1], p[2]), qI, sv.set(1, st.flatten, 1));
				world.setMatrixAt(0, m);
				world.instanceMatrix.needsUpdate = true;
				world.geometry.attributes.aBioVar.array[0] = 8 / 8.3;
			}
			if (!inBlock) return;
			const arr = bv.array;
			m.makeTranslation(task.heroAt[0], task.heroAt[1], task.heroAt[2]);
			cells.setMatrixAt(0, m);
			arr[0] = st.radius / r0;
			let n = 1;
			for (let i = 0; i < st.followers.length; i++) {
				const f = st.followers[i];
				if (f <= 0) continue;
				const at = task.followerAt[i];
				m.makeTranslation(at[0], at[1] * f + 0.3 * (1 - f), at[2]);
				cells.setMatrixAt(n, m);
				arr[4 * n] = 8 / 8.3;
				n++;
			}
			if (st.division > 0) {
				// One macrophage divides: a daughter beside the first follower.
				const at = task.followerAt[0];
				m.makeTranslation(at[0] - 0.2 * st.division, at[1] - 0.05, at[2] + 0.15 * st.division);
				cells.setMatrixAt(n, m);
				arr[4 * n] = (8 / 8.3) * (0.7 + 0.3 * st.division);
				n++;
			}
			cells.count = n;
			cells.instanceMatrix.needsUpdate = true;
			bv.needsUpdate = true;
			let k = 0;
			for (let i = 0; i < task.dropletTotal; i++) {
				task.dropletAt(i, dp);
				if (dp[3] <= 0) continue;
				m.compose(v.set(dp[0], dp[1], dp[2]), qI, sv.set(dp[3], dp[3], dp[3]));
				droplets.setMatrixAt(k++, m);
			}
			droplets.count = k;
			droplets.instanceMatrix.needsUpdate = true;
		},
		dispose() {
			world.geometry.dispose();
			cellsGeo.dispose();
			dGeo.dispose();
			dMat.dispose();
			boxGeo.dispose();
			box.material.dispose();
		},
	};
}
