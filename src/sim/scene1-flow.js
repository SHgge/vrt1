/**
 * @file The flowing blood of Scene 1, ready to add (owner:
 * hemodynamics-sim-engineer; T-005 wave 2B integration).
 *
 * One call builds the lane table of the tier (src/sim), puts the cells of
 * src/bio on it (createRbcGeometry / createPlateletGeometry /
 * createLeukoGeometry + createCellMaterial) and returns the named meshes
 * (`Cell_Red_Full`, `Cell_Red_Medium`, `Cell_Red_Low`,
 * `Cell_Platelet_Detailed`, `Cell_Platelet_Simple`, `Cell_White_<type>`)
 * in one group, with the travel clock.
 *
 *   const flow = createScene1Flow({ tier: getTier() });
 *   artery.add(flow.group);        // the frame with the wall at y = 0 under E
 *   each frame: flow.update(delta, headInGroupFrame);
 *   labels: flow.labels.N / Nlabel, flow.clock.state.K
 *   calm view: flow.setCalm(true / false); time dial: flow.setK(K)
 *   tier change (under a fade only): flow.dispose(), then a new one
 *
 * The frame-loop owner also sets src/bio's BIO_SHARED.uHeadPos (world
 * head) once per frame: the near dissolve of UI-07 is the bio material's.
 * Build cost: about 10-20 ms for the lanes plus the bio textures; no
 * per-frame allocation.
 */
import * as THREE from 'three';

import { DEFAULT_SEED, DEFAULT_TIER, K_DEFAULT } from './params.js';
import {
	LEUKO_SIZE,
	createLeukoGeometry,
	createLeukoRuffleTexture,
	createPlateletGeometry,
} from '../bio/small-cells.js';
import {
	applyFlowMotion,
	buildFlowGeometry,
	configureFlow,
	createFlowMesh,
	createFlowPopulation,
	updateFlowUniforms,
} from './population.js';
import { createCellMaterial } from '../bio/cell-material.js';
import { createFlowClock } from './flow.js';
import { createRbcGeometry } from '../bio/rbc-geometry.js';

function geometryFor(group) {
	if (group.kind === 'red') return createRbcGeometry(group.level);
	if (group.kind === 'platelet') return createPlateletGeometry(group.level);
	return createLeukoGeometry('detailed');
}

/**
 * @param {{ tier?: string, seed?: number, hull?: boolean, K?: number,
 *   uiKeepout?: boolean }} [options]
 */
export function createScene1Flow(options = {}) {
	const tier = options.tier || DEFAULT_TIER;
	const population = createFlowPopulation({
		tier,
		scene: 1,
		seed: options.seed === undefined ? DEFAULT_SEED : options.seed,
		hull: options.hull,
	});
	configureFlow({
		seed: population.seed,
		hull: population.hull,
		nearFade: true,
		shoulder: 1,
		uiKeepout: options.uiKeepout !== false,
	});
	const clock = createFlowClock({ K: options.K || K_DEFAULT });
	const group = new THREE.Group();
	group.name = 'Flow_Scene1';
	const ruffle = createLeukoRuffleTexture();
	const meshes = [];
	const owned = [ruffle];
	for (const g of population.groups) {
		const kind =
			g.kind === 'red' ? 'rbc' : g.kind === 'white' ? 'leuko' : 'platelet';
		const lod = g.kind === 'white' ? 'detailed' : g.level;
		const material = createCellMaterial({ kind, lod, nearFade: true, ruffle });
		const size = g.kind === 'white' ? LEUKO_SIZE[g.level] || 1 : 1;
		applyFlowMotion(material, { kind: g.kind, size });
		const base = geometryFor(g);
		const geometry = buildFlowGeometry(base, g);
		const mesh = createFlowMesh(geometry, material, g);
		group.add(mesh);
		meshes.push(mesh);
		owned.push(material, geometry, base);
	}
	let calm = false;
	return {
		group,
		meshes,
		population,
		clock,
		labels: population.labels,
		/** Per frame: advance G, write the two uniforms. No allocation. */
		update(delta, head) {
			const G = clock.update(delta);
			updateFlowUniforms(G, head || null);
			return G;
		},
		/** Time dial (ramped over 1 s, S1 G.4). */
		setK(K) {
			clock.setK(K);
		},
		/** Calm view (RC-12): counts to 0 (not drawn) and dG = 0 at once. */
		setCalm(on) {
			calm = !!on;
			clock.setRunning(!calm);
			for (const m of meshes) m.visible = !calm;
		},
		dispose() {
			group.removeFromParent();
			for (const o of owned) o.dispose();
		},
	};
}
