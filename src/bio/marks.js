/**
 * @file Find-marks on a whole cell population: one camera-facing ring per
 * instance (owner: cell-lookdev-artist).
 *
 * ART_BIBLE D.0 item 7b and D.2 item 3: in S1-06 ("show platelets") the
 * platelets are found by the rim-colour highlight of the cell family AND by
 * marks drawn in ONE instanced quad mesh per source mesh: 2 triangles per
 * instance, unlit UI Cyan, fogged (a far platelet's mark hazes with it),
 * never in front of the UI plates. A platelet is 7.2 cm wide: about 10-20 px
 * at 3-8 m, where a silhouette rim alone cannot be seen (T-005 S1-06).
 *
 * Ring sizes are ANGULAR so the mark reads at every distance (UI-80: every
 * drawn line at least 0.15 degree wide): outer radius the larger of 1.7
 * platelet radii and 0.9 degree; stroke 0.22 degree. Antialiased by
 * alpha-to-coverage (MSAA on: PB C rows 1-2); no blending.
 *
 * The mark mesh is a CHILD of its source mesh, so it follows the source's
 * visibility (calm view, real speed, the true-density step) with no extra
 * wiring, and it moves exactly like its cell: it shares the source's
 * per-instance attributes (no copy) and the source material's vertex hook
 * (src/sim applyFlowMotion, contract in motion-hook.js), or the
 * instanceMatrix of a static InstancedMesh. `count` / `instanceCount` is
 * read from the source every frame (a tier or governor step only lowers it).
 *
 * Amount: `setCellHighlight(sourceMaterial, amount)` (cell-material.js) sets
 * the rim highlight AND the marks of that material; 0 = marks not drawn.
 *
 * Cost (P100, Scene 1): 268 platelets x 2 = 536 triangles, 2 draws per eye
 * (one per platelet mesh), only while the amount is above 0 (the meshes are
 * hidden at 0, so they cost nothing outside S1-06).
 */
import * as THREE from 'three';

import {
	BIO_MOTION_MAIN,
	BIO_MOTION_PARS,
	registerBioChunks,
} from './motion-hook.js';
import { PALETTE, SIZES, linearColor } from './palette.js';
import { BIO_SHARED } from './lighting.js';

const DEG = Math.PI / 180;
/** Smallest outer radius of a mark (degrees) and its stroke (UI-80). */
export const MARK_MIN_RADIUS_DEG = 0.9;
export const MARK_STROKE_DEG = 0.22;
/** Outer radius in platelet radii where the platelet itself is larger. */
const MARK_CELL_FACTOR = 1.7;
/** No mark on a cell nearer than this to the live head (it dissolves, UI-07). */
const MARK_NEAR_HIDE = 1.0;

const VERTEX = /* glsl */ `
#include <common>
#include <fog_pars_vertex>
attribute vec4 aBioVar;
uniform float uMarkAmount;
uniform vec3 uHeadPos;
uniform vec3 uMarkSize; ${/* cell radius (m), tan(min radius), tan(stroke) */ ''}
varying vec2 vQuad;
varying float vInner;
#include <${BIO_MOTION_PARS}>
void main() {
	vec3 bioPos = vec3( 0.0 );
	vec3 bioNormal = vec3( 0.0, 1.0, 0.0 );
	vec4 bioVar = aBioVar;
	#ifdef USE_INSTANCING
		mat4 bioInstance = instanceMatrix;
	#else
		mat4 bioInstance = mat4( 1.0 );
	#endif
	#include <${BIO_MOTION_MAIN}>
	float size = bioVar.x > 0.0 ? bioVar.x : 1.0;
	vec4 centre = modelMatrix * bioInstance * vec4( 0.0, 0.0, 0.0, 1.0 );
	vec4 mvCentre = viewMatrix * centre;
	float dist = length( mvCentre.xyz );
	float rCell = uMarkSize.x * size;
	float rOuter = max( rCell * ${MARK_CELL_FACTOR.toFixed(2)}, dist * uMarkSize.y );
	float stroke = dist * uMarkSize.z;
	vInner = 1.0 - stroke / rOuter;
	vQuad = position.xy;
	${/* Hidden: amount 0, a dissolved or UI-hidden cell (size from the hook
	   goes to ~0 there), a cell near the live head. */ ''}
	float show = step( 0.001, uMarkAmount ) * step( 0.45, size )
		* step( ${MARK_NEAR_HIDE.toFixed(2)}, distance( centre.xyz, uHeadPos ) );
	${/* In front of the cell (towards the eye) so the cell never cuts it. */ ''}
	vec3 toEye = - mvCentre.xyz / max( dist, 1e-4 );
	vec4 mvPosition = vec4( mvCentre.xyz + toEye * rCell + vec3( position.xy * rOuter * show, 0.0 ), 1.0 );
	gl_Position = projectionMatrix * mvPosition;
	#include <fog_vertex>
}
`;

const FRAGMENT = /* glsl */ `
#include <common>
#include <fog_pars_fragment>
uniform vec3 uMarkColor;
uniform float uMarkAmount;
varying vec2 vQuad;
varying float vInner;
void main() {
	float r = length( vQuad );
	float aa = max( fwidth( r ), 1e-4 );
	float ring = smoothstep( vInner - aa, vInner + aa, r ) * ( 1.0 - smoothstep( 1.0 - aa, 1.0 + aa * 0.5, r ) );
	if ( ring < 0.02 ) discard;
	gl_FragColor = vec4( uMarkColor, ring * min( uMarkAmount, 1.0 ) );
	#include <colorspace_fragment>
	#include <fog_fragment>
}
`;

function createMarkMaterial(source, amountUniform) {
	registerBioChunks();
	const uniforms = THREE.UniformsUtils.merge([
		THREE.UniformsLib.fog,
		{
			uMarkColor: { value: linearColor(PALETTE.uiCyan) },
			uMarkSize: {
				value: new THREE.Vector3(
					SIZES.plateletWidth / 2,
					Math.tan(MARK_MIN_RADIUS_DEG * DEG),
					Math.tan(MARK_STROKE_DEG * DEG),
				),
			},
		},
	]);
	uniforms.uMarkAmount = amountUniform;
	uniforms.uHeadPos = BIO_SHARED.uHeadPos;
	const material = new THREE.ShaderMaterial({
		name: `Bio_Marks_${source.name || 'cells'}`,
		uniforms,
		vertexShader: VERTEX,
		fragmentShader: FRAGMENT,
		fog: true,
		depthWrite: false,
		side: THREE.DoubleSide,
	});
	material.alphaToCoverage = true;
	// The motion of the source (src/sim's hook): same defines, the same
	// onBeforeCompile and program-key extension, called on this material.
	if (source.userData && source.userData.flow) {
		material.defines = Object.assign({}, source.defines);
		delete material.defines.BIO_RBC;
		delete material.defines.BIO_LOW_DISC;
		delete material.defines.BIO_LEUKO;
		delete material.defines.BIO_NEAR_FADE;
		delete material.defines.BIO_HAZE;
		material.onBeforeCompile = source.onBeforeCompile;
		material.customProgramCacheKey = source.customProgramCacheKey;
	}
	material.userData.bio = { kind: 'marks', lod: 'all' };
	return material;
}

function quadPositions() {
	return new THREE.Float32BufferAttribute(
		[-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0],
		3,
	);
}

/**
 * Adds a mark mesh under every source mesh (platelet meshes: sim flow
 * meshes or bio InstancedMeshes). Returns { meshes, setAmount(a), stats }.
 * The source materials get `userData.bioMarkAmount` (read by
 * setCellHighlight). Name of each mesh: `<source name>_Marks`.
 *
 * @param {THREE.Mesh[]} sources
 */
export function createCellMarks(sources) {
	const amount = { value: 0 };
	const meshes = [];
	let triangles = 0;
	for (const src of sources) {
		const sg = src.geometry;
		const material = createMarkMaterial(src.material, amount);
		src.material.userData.bioMarkAmount = amount;
		let mesh;
		if (src.isInstancedMesh) {
			const geometry = new THREE.BufferGeometry();
			geometry.setAttribute('position', quadPositions());
			geometry.setIndex([0, 1, 2, 0, 2, 3]);
			if (sg.attributes.aBioVar)
				geometry.setAttribute('aBioVar', sg.attributes.aBioVar);
			mesh = new THREE.InstancedMesh(geometry, material, src.instanceMatrix.count);
			mesh.instanceMatrix = src.instanceMatrix;
			mesh.count = src.count;
			mesh.onBeforeRender = () => {
				mesh.count = src.count;
			};
		} else {
			const geometry = new THREE.InstancedBufferGeometry();
			geometry.setAttribute('position', quadPositions());
			geometry.setIndex([0, 1, 2, 0, 2, 3]);
			for (const name of Object.keys(sg.attributes)) {
				const a = sg.attributes[name];
				if (a.isInstancedBufferAttribute) geometry.setAttribute(name, a);
			}
			geometry.instanceCount = sg.instanceCount;
			mesh = new THREE.Mesh(geometry, material);
			mesh.onBeforeRender = () => {
				geometry.instanceCount = sg.instanceCount;
			};
		}
		mesh.name = `${src.name}_Marks`;
		mesh.frustumCulled = false;
		mesh.matrixAutoUpdate = false;
		// After the wall (50-60): the marks do not write depth, so anything
		// opaque drawn later would cover them.
		mesh.renderOrder = 70;
		mesh.visible = false;
		mesh.userData.marks = true;
		src.add(mesh);
		meshes.push(mesh);
		triangles += 2 * (src.isInstancedMesh ? src.count : sg.instanceCount);
	}
	amount.onChange = (a) => {
		for (const m of meshes) m.visible = a > 0;
	};
	return {
		meshes,
		setAmount(a) {
			amount.value = a;
			amount.onChange(a);
		},
		stats: { draws: meshes.length, triangles },
	};
}
