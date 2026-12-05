/**
 * @file Instanced cell meshes for Scene 1 (owner: cell-lookdev-artist).
 *
 * Builds the InstancedMeshes of every cell class with its LOD geometry,
 * its material (cell-material.js) and the per-instance attribute aBioVar,
 * at the CEILING count of the tier; a tier or a governor step only lowers
 * `count` (ART_BIBLE D.0 item 5). Positions are NOT set here: src/sim moves
 * the populations in the vertex shader through the motion hook
 * (motion-hook.js); a look-dev scene may write instanceMatrix itself.
 *
 * Names (contract for audits and callouts): Cell_RBC_Full, Cell_RBC_Medium,
 * Cell_RBC_Low, Cell_Platelet_Detailed, Cell_Platelet_Simple,
 * Cell_Leuko_Detailed, Cell_Leuko_Simple; scan plate: Cell_RBC_Scan,
 * Cell_Platelet_Scan, Cell_Leuko_Scan.
 */
import * as THREE from 'three';

import {
	LEUKO_LODS,
	LEUKO_SIZE,
	PLATELET_LODS,
	createLeukoGeometry,
	createLeukoRuffleTexture,
	createPlateletGeometry,
} from './small-cells.js';
import { RBC_LODS, createRbcGeometry } from './rbc-geometry.js';
import { cellSize } from './shell-layout.js';
import { createCellMaterial } from './cell-material.js';
import { hash01 } from './noise.js';

/** Scene 1 ceilings per tier (ART_BIBLE D.1-D.3 item 5; F part, Scene 1). */
export const SCENE1_TIERS = Object.freeze({
	p100: {
		k: 1,
		rbcFull: 250,
		rbcMedium: 1200,
		rbcLow: 4000,
		plateletDetailed: 83,
		plateletSimple: 185,
		leukoDetailed: 4,
		leukoSimple: 4,
	},
	p50: {
		k: 0.5,
		rbcFull: 125,
		rbcMedium: 600,
		rbcLow: 2000,
		plateletDetailed: 41,
		plateletSimple: 93,
		leukoDetailed: 2,
		leukoSimple: 2,
	},
	p25: {
		k: 0.25,
		rbcFull: 63,
		rbcMedium: 300,
		rbcLow: 1000,
		plateletDetailed: 21,
		plateletSimple: 46,
		leukoDetailed: 1,
		leukoSimple: 1,
	},
});

/** Triangles per instance of a (kind, lod). */
export function trianglesPerCell(kind, lod) {
	const table = { rbc: RBC_LODS, platelet: PLATELET_LODS, leuko: LEUKO_LODS }[
		kind
	];
	return table[lod].triangles;
}

function geometryFor(kind, lod) {
	if (kind === 'rbc') return createRbcGeometry(lod);
	if (kind === 'platelet') return createPlateletGeometry(lod);
	return createLeukoGeometry(lod);
}

/**
 * Default per-instance variation (S1 D.6 ranges), from an integer hash of
 * (salt, index). src/sim may overwrite bioVar in the shader with its own
 * hash of (lane, index); the ranges are the same.
 * - rbc: size on 7.5-8.7 um (triangular, peak 7.8), thickness 0.94-1.04,
 *   colour jitter.
 * - platelet: size +/- 10 %.
 * - leuko: the type's size class (`types` cycles through it).
 */
export function fillBioVar(attribute, kind, salt = 0, types = null) {
	const a = attribute.array;
	for (let i = 0; i < attribute.count; i++) {
		const h = (n) => hash01(salt * 7919 + i * 131 + n);
		let size = 1;
		let flat = 1;
		if (kind === 'rbc') {
			size = cellSize(salt * 100003 + i);
			flat = 0.94 + 0.1 * h(2);
		} else if (kind === 'platelet') size = 0.9 + 0.2 * h(1);
		else if (types) size = LEUKO_SIZE[types[i % types.length]];
		a[i * 4] = size;
		a[i * 4 + 1] = flat;
		a[i * 4 + 2] = h(3) * 2 - 1;
		a[i * 4 + 3] = h(4);
	}
	attribute.needsUpdate = true;
}

/**
 * One instanced cell mesh.
 * @param {object} o
 * @param {'rbc'|'platelet'|'leuko'} o.kind
 * @param {string} o.lod   geometry LOD
 * @param {number} o.capacity  instances allocated (the P100 ceiling)
 * @param {THREE.Material} o.material
 * @param {string} o.name
 * @param {number} [o.salt]  variation seed
 * @param {string[]} [o.types]  white-cell types to cycle
 */
export function createCellMesh(o) {
	const geometry = geometryFor(o.kind, o.lod);
	const bioVar = new THREE.InstancedBufferAttribute(
		new Float32Array(o.capacity * 4),
		4,
	);
	fillBioVar(bioVar, o.kind, o.salt || 0, o.types || null);
	geometry.setAttribute('aBioVar', bioVar);
	const mesh = new THREE.InstancedMesh(geometry, o.material, o.capacity);
	mesh.name = o.name;
	mesh.frustumCulled = false; // positions come from the vertex shader
	mesh.userData.trianglesPerInstance = trianglesPerCell(o.kind, o.lod);
	mesh.userData.kind = o.kind;
	mesh.userData.lod = o.lod;
	return mesh;
}

/** Shared textures of the cell family (made once at boot). */
export function createCellTextures() {
	return { ruffle: createLeukoRuffleTexture() };
}

/**
 * The flowing populations of Scene 1 at P100 capacity, `count` set for the
 * tier. Group `Cell_Populations`. Render order per PB C note 4.
 * @param {{ tier?: 'p100'|'p50'|'p25', textures: object }} options
 */
export function createScene1Populations(options) {
	const tier = SCENE1_TIERS[options.tier || 'p100'];
	const cap = SCENE1_TIERS.p100;
	const { ruffle } = options.textures;
	const group = new THREE.Group();
	group.name = 'Cell_Populations';
	group.userData.exaggeration = 'thinned'; // X-02
	const spec = [
		['Cell_RBC_Full', 'rbc', 'full', 'rbcFull', 10, { nearFade: true }],
		['Cell_RBC_Medium', 'rbc', 'medium', 'rbcMedium', 30, {}],
		['Cell_RBC_Low', 'rbc', 'low', 'rbcLow', 40, {}],
		[
			'Cell_Platelet_Detailed',
			'platelet',
			'detailed',
			'plateletDetailed',
			30,
			{ nearFade: true },
		],
		['Cell_Platelet_Simple', 'platelet', 'simple', 'plateletSimple', 40, {}],
		[
			'Cell_Leuko_Detailed',
			'leuko',
			'detailed',
			'leukoDetailed',
			30,
			{ nearFade: true },
		],
		['Cell_Leuko_Simple', 'leuko', 'simple', 'leukoSimple', 40, {}],
	];
	const meshes = {};
	spec.forEach(([name, kind, lod, key, order, extra], i) => {
		const material = createCellMaterial({ kind, lod, ruffle, ...extra });
		const mesh = createCellMesh({
			kind,
			lod,
			capacity: cap[key],
			material,
			name,
			salt: i + 1,
			// F-016 mix, S1 D.3: 5 neutrophils, 3 lymphocytes among 8
			types:
				kind === 'leuko'
					? [
							'neutrophil',
							'lymphocyte',
							'neutrophil',
							'neutrophil',
							'lymphocyte',
							'neutrophil',
							'lymphocyte',
							'neutrophil',
						]
					: null,
		});
		mesh.count = tier[key];
		mesh.renderOrder = order;
		group.add(mesh);
		meshes[key] = mesh;
	});
	return { group, meshes, tier };
}

/** Scan-plate copies (highest mesh, count 1; D.0 item 8). */
export function createScanPlateMeshes(textures) {
	const out = {};
	for (const [key, kind, name] of [
		['rbc', 'rbc', 'Cell_RBC_Scan'],
		['platelet', 'platelet', 'Cell_Platelet_Scan'],
		['leuko', 'leuko', 'Cell_Leuko_Scan'],
	]) {
		const material = createCellMaterial({
			kind,
			lod: 'scan',
			ruffle: textures.ruffle,
			// The scan plate belongs to the cockpit (rest frame): fog amount 0,
			// so world fades and the calm glass do not mix it away (ART B.2,
			// UI-20), on the program of the near cells (T-006 R-1).
			restFrame: true,
		});
		const mesh = createCellMesh({
			kind,
			lod: 'scan',
			capacity: 1,
			material,
			name,
			types: ['neutrophil'],
		});
		mesh.renderOrder = 0;
		out[key] = mesh;
	}
	return out;
}
