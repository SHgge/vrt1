/**
 * @file LDL beads of Scene 2, drawn about 50 times too large (owner:
 * cell-lookdev-artist). ART_BIBLE D.7, B.5 X-07 / X-16; S1 E.5, F.2.
 *
 * A marker, not a body: a plain bead, LDL Gold, almost unlit, with a small
 * soft ADDITIVE halo on the near beads only (one instanced draw of camera-
 * facing quads, about 0.8 x 0.8 degrees each, render review 17). Where a
 * bead is a dot (under 5 px, A.4) the halo is what makes it findable.
 *
 * Meshes (src/sim moves them through the motion hook of motion-hook.js;
 * a static look-dev may write instanceMatrix):
 *   Cell_LDL_Near   icosahedron, 20 triangles, capacity 200 (to about 4 m)
 *   Cell_LDL_Far    octahedron, 8 triangles, capacity 1,300 (4-10 m)
 *   Cell_LDL_Halo   child of Cell_LDL_Near, shares its instance data and
 *                   its hook; count follows the source
 * Per instance `aBioVar` = (size 1 = 2 cm, unused, CHANGE 0-1, seed):
 * bioVar.z is the chemical change shown as a tint towards Lipid Yellow
 * (X-16 "Colour change is a symbol for chemical change"); the hook may
 * overwrite it from the entry age against the age clock (S1 F.2).
 * Exaggeration: group `Cell_LDL` 'enlarged', factor LDL.factor (X-07).
 */
import * as THREE from 'three';

import {
	BIO_MOTION_MAIN,
	BIO_MOTION_PARS,
	registerBioChunks,
} from './motion-hook.js';
import { HAZE } from './haze.js';
import { litAlbedo } from './palette.js';

/** Drawn and true size (F-071: 18-23 nm, 0.4 mm at 20,000x). */
export const LDL = Object.freeze({
	drawnDiameterM: 0.02,
	trueDiameterM: 20.5e-9 * 20000,
	factor: Math.round(0.02 / (20.5e-9 * 20000)),
	nearCapacity: 200,
	farCapacity: 1300,
	haloDeg: 0.8,
});

const VERTEX = /* glsl */ `
#include <common>
#include <fog_pars_vertex>
attribute vec4 aBioVar;
varying float vChange;
varying vec3 vN;
#ifdef LDL_HALO
	uniform float uHaloTan;
	varying vec2 vQuad;
#endif
#include <${BIO_MOTION_PARS}>
void main() {
	vec3 bioPos = position;
	vec3 bioNormal = normal;
	vec4 bioVar = aBioVar;
	#ifdef USE_INSTANCING
		mat4 bioInstance = instanceMatrix;
	#else
		mat4 bioInstance = mat4( 1.0 );
	#endif
	#ifdef LDL_HALO
		bioPos = vec3( 0.0 );
	#endif
	#include <${BIO_MOTION_MAIN}>
	float size = bioVar.x > 0.0 ? bioVar.x : 1.0;
	vChange = clamp( bioVar.z, 0.0, 1.0 );
	mat4 toWorld = modelMatrix * bioInstance;
	#ifdef LDL_HALO
		vec4 mvCentre = viewMatrix * toWorld * vec4( 0.0, 0.0, 0.0, 1.0 );
		float r = max( length( mvCentre.xyz ) * uHaloTan, ${(LDL.drawnDiameterM * 1.5).toFixed(4)} ) * step( 0.05, size );
		vQuad = position.xy;
		vec4 mvPosition = vec4( mvCentre.xyz + vec3( position.xy * r, 0.0 ), 1.0 );
		vN = vec3( 0.0, 0.0, 1.0 );
	#else
		vec4 mvPosition = viewMatrix * toWorld * vec4( bioPos * size, 1.0 );
		vN = normalize( mat3( viewMatrix ) * mat3( toWorld ) * bioNormal );
	#endif
	gl_Position = projectionMatrix * mvPosition;
	#include <fog_vertex>
}
`;

const FRAGMENT = /* glsl */ `
#include <common>
#include <fog_pars_fragment>
uniform vec3 uGold;
uniform vec3 uChanged;
varying float vChange;
varying vec3 vN;
#ifdef LDL_HALO
	varying vec2 vQuad;
#endif
void main() {
	vec3 c = mix( uGold, uChanged, vChange );
	#ifdef LDL_HALO
		float r2 = dot( vQuad, vQuad );
		float a = exp( - r2 * 4.0 ) * 0.38;
		if ( a < 0.004 ) discard;
		gl_FragColor = vec4( c * a, 1.0 );
	#else
		${/* Almost unlit: a faint shading so the bead stays round, never a cell. */ ''}
		float shade = 0.82 + 0.18 * max( vN.z, 0.0 );
		gl_FragColor = vec4( c * shade, 1.0 );
	#endif
	#include <colorspace_fragment>
	#include <fog_fragment>
}
`;

function beadMaterial(halo) {
	registerBioChunks();
	const uniforms = THREE.UniformsUtils.merge([
		THREE.UniformsLib.fog,
		{
			uGold: { value: litAlbedo(0xf4cb4e) },
			uChanged: { value: litAlbedo(0xe0ae38).multiplyScalar(0.92) },
			uHaloTan: { value: Math.tan(((LDL.haloDeg / 2) * Math.PI) / 180) },
			uHazeStrength: { value: HAZE.strength.platelet },
		},
	]);
	const material = new THREE.ShaderMaterial({
		name: halo ? 'Bio_LDL_Halo' : 'Bio_LDL_Bead',
		defines: halo ? { LDL_HALO: '', BIO_HAZE: '' } : { BIO_HAZE: '' },
		uniforms,
		vertexShader: VERTEX,
		fragmentShader: FRAGMENT,
		fog: true,
		toneMapped: false,
	});
	if (halo) {
		material.transparent = true;
		material.blending = THREE.AdditiveBlending;
		material.depthWrite = false;
	}
	material.userData.bio = { kind: 'ldl', lod: halo ? 'halo' : 'bead' };
	return material;
}

function withBioVar(geometry, capacity) {
	const a = new Float32Array(capacity * 4);
	for (let i = 0; i < capacity; i++) {
		a[i * 4] = 1;
		a[i * 4 + 1] = 1;
		a[i * 4 + 3] = (i * 0.618034) % 1;
	}
	geometry.setAttribute('aBioVar', new THREE.InstancedBufferAttribute(a, 4));
	return geometry;
}

/**
 * The LDL beads. `hookMaterial(material, lod)` (optional) is called on each
 * bead material before the halo copies its hook: src/sim's applyFlowMotion
 * (or a look-dev placement). Returns { group, near, far, halo, stats }.
 */
export function createLdlBeads(options = {}) {
	const r = LDL.drawnDiameterM / 2;
	const group = new THREE.Group();
	group.name = 'Cell_LDL';
	group.userData.exaggeration = 'enlarged'; // X-07
	group.userData.exaggerationFactor = LDL.factor;
	const nearGeo = withBioVar(new THREE.IcosahedronGeometry(r, 0), LDL.nearCapacity);
	nearGeo.deleteAttribute('uv');
	const farGeo = withBioVar(new THREE.OctahedronGeometry(r, 0), LDL.farCapacity);
	farGeo.deleteAttribute('uv');
	const nearMat = beadMaterial(false);
	const farMat = beadMaterial(false);
	if (options.hookMaterial) {
		options.hookMaterial(nearMat, 'near');
		options.hookMaterial(farMat, 'far');
	}
	const near = new THREE.InstancedMesh(nearGeo, nearMat, LDL.nearCapacity);
	near.name = 'Cell_LDL_Near';
	const far = new THREE.InstancedMesh(farGeo, farMat, LDL.farCapacity);
	far.name = 'Cell_LDL_Far';
	for (const m of [near, far]) m.frustumCulled = false;
	// Halos: share the near beads' instance data and hook (as marks.js).
	const haloGeo = new THREE.BufferGeometry();
	haloGeo.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
	haloGeo.setIndex([0, 1, 2, 0, 2, 3]);
	haloGeo.setAttribute('aBioVar', nearGeo.attributes.aBioVar);
	const haloMat = beadMaterial(true);
	haloMat.onBeforeCompile = nearMat.onBeforeCompile;
	haloMat.customProgramCacheKey = nearMat.customProgramCacheKey;
	const halo = new THREE.InstancedMesh(haloGeo, haloMat, LDL.nearCapacity);
	halo.instanceMatrix = near.instanceMatrix;
	halo.name = 'Cell_LDL_Halo';
	halo.frustumCulled = false;
	halo.renderOrder = 75;
	halo.onBeforeRender = () => {
		halo.count = near.count;
	};
	near.add(halo);
	group.add(near, far);
	return {
		group,
		near,
		far,
		halo,
		stats() {
			return {
				near: near.count * 20,
				far: far.count * 8,
				halo: near.count * 2,
				draws: (near.count ? 2 : 0) + (far.count ? 1 : 0),
				factor: LDL.factor,
			};
		},
	};
}
