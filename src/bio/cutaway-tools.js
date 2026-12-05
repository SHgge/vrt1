/**
 * @file Scene 4's tools on the cutaway at 40x: the guide wire and the
 * balloon (also the stent's delivery balloon) (owner: cell-lookdev-
 * artist). ART_BIBLE K.2.8; D-024 (3); FACTS F-123, F-125; the T-007 B2
 * owed list ("Scene 4 wire and balloon at 40x").
 *
 * ZERO new programs: the tools are drawn by the satin tool program of
 * src/bio/treatment.js (`TOOL_PLAIN`, resident in every Update 01 state as
 * `Bio_Tool_Wire`). Its sources are module-private, so the tools take a
 * live TOOL_PLAIN material (e.g. `world4.tw.wire.material`) and CLONE it:
 * a ShaderMaterial clone has the same sources and defines (same program
 * key); the world-fade / calm mix arrays are typed arrays and stay shared
 * by reference (src/render/fog.js); the tool's shape and light uniforms
 * are set here to the cutaway and the room's daylight (ROOM_SHARED, by
 * reference).
 *
 * Scale: the program's shapes are in the 100x model's units (its path
 * table spans x -1.8..+1.8, the wire radius 0.018 = 0.36 mm, F-125). The
 * tools hang in `Model_Root` under a group scaled 0.4 (= 40 / 100), so
 * every 100x length lands at the cutaway's 40x: wire 14.4 mm thick, the
 * balloon 12 cm full (3 mm, F-123 / K.2.8). The path table holds the
 * cutaway's lumen centre (`cutawaySection(...).yl`) for the blocked model
 * (`uPath`) and for the opened one (`uPathOpen`); `uOpen` blends.
 * The wire lies ON the channel axis, which is in the cut plane, so half of
 * it stands in front of the cut face; the balloon is drawn WHOLE, its near
 * half in front of the cut plane by up to 6 cm (K.2.8, the convention of
 * medical animation). Nothing is transparent.
 *
 * Names: Model_Tools (group), Device_Wire40, Device_Balloon40.
 * Exaggeration hook: none of its own (the cutaway's 'other-magnification'
 * 40x covers the tools: the size ratio tool / artery is true).
 *
 *   const tools = createCutawayTools({ cutaway, toolMaterial: tw.wire.material });
 *   tools.setStage('wire');                 // 'blocked' | 'wire' | 'balloon' | 'stent' | 'restored'
 *   tools.update(catheterValues);           // per frame in Scene 4 (no allocation)
 */
import * as THREE from 'three';

import { CUTAWAY, STATES, cutawaySection } from './cutaway.js';
import { ROOM_SHARED } from './lighting.js';
import { litAlbedo } from './palette.js';

/** 100x tool units -> 40x model metres. */
export const TOOL_SCALE = CUTAWAY.magnification / 100;

/** Tool layout in the 100x units of the tool program (x along the flow). */
export const TOOLS40 = Object.freeze({
	/** the model's ends in tool units */
	x0: CUTAWAY.xMin / TOOL_SCALE,
	x1: CUTAWAY.xMax / TOOL_SCALE,
	wireR: 0.018, // 0.36 mm (F-125)
	/** wire tip when fully advanced: through the clot, 2 cm (model) short
	 *  of the far end */
	tipEnd: (CUTAWAY.xMax - 0.06) / TOOL_SCALE,
	/** balloon over the plaque (10 mm shoulder to shoulder, K.2.1) */
	balloon: Object.freeze({ centre: (CUTAWAY.plaqueStart + CUTAWAY.plaqueEnd) / 2 / TOOL_SCALE, half: (CUTAWAY.plaqueEnd - CUTAWAY.plaqueStart) / 2 / TOOL_SCALE, taper: 0.08, folded: 0.03, full: CUTAWAY.r0 / TOOL_SCALE - 0.004 }),
	/** the stent's delivery balloon over the stent length (K.2.8) */
	/** (its cone ends stay inside the model: the model ends 2 cm after the
	 *  stent; nothing pokes out past the end fork) */
	stentBalloon: Object.freeze({ centre: (CUTAWAY.stentX0 + CUTAWAY.stentX1) / 2 / TOOL_SCALE, half: (CUTAWAY.stentX1 - CUTAWAY.stentX0) / 2 / TOOL_SCALE - 0.02, taper: 0.05, folded: 0.026, full: CUTAWAY.r0 / TOOL_SCALE - 0.002 }),
});

const smooth = (t) => {
	const x = Math.min(1, Math.max(0, t));
	return x * x * (3 - 2 * x);
};

/** A tube along +X (the tool program's own layout: angle in normal.yz). */
function tubeGeometry(x0, x1, r, around, along) {
	const pos = [];
	const nor = [];
	const idx = [];
	for (let i = 0; i <= along; i++) {
		const x = x0 + ((x1 - x0) * i) / along;
		for (let k = 0; k < around; k++) {
			const a = (k / around) * Math.PI * 2;
			pos.push(x, Math.cos(a) * r, Math.sin(a) * r);
			nor.push(0, Math.cos(a), Math.sin(a));
		}
	}
	for (let i = 0; i < along; i++)
		for (let k = 0; k < around; k++) {
			const a = i * around + k;
			const b = i * around + ((k + 1) % around);
			idx.push(a, b, a + around, b, b + around, a + around);
		}
	const g = new THREE.BufferGeometry();
	g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
	g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
	g.setIndex(idx);
	return g;
}

/** Path table of the tool program: 33 lumen-centre heights over x
 *  -1.8..+1.8 (tool units) for a cutaway parameter set. */
function pathTable(params, out) {
	const s = {};
	for (let i = 0; i <= 32; i++) {
		const xt = -1.8 + (3.6 * i) / 32;
		const xm = Math.min(CUTAWAY.xMax, Math.max(CUTAWAY.xMin, xt * TOOL_SCALE));
		cutawaySection(xm, params, s);
		out[i] = s.yl / TOOL_SCALE;
	}
	// a wire is stiff: it runs a smooth line along the channel, not every
	// corner of its centre (the table's samples lie 4.5 cm apart at 40x)
	for (let pass = 0; pass < 2; pass++) {
		let prev = out[0];
		for (let i = 1; i < 32; i++) {
			const cur = out[i];
			out[i] = 0.25 * prev + 0.5 * cur + 0.25 * out[i + 1];
			prev = cur;
		}
	}
	return out;
}

/**
 * @param {{ cutaway: object, toolMaterial: THREE.ShaderMaterial,
 *   driveModel?: boolean }} o
 *   `toolMaterial`: any live TOOL_PLAIN material of src/bio/treatment.js
 *   (`createTreatmentWorld().wire.material`); cloned twice, never changed.
 *   `driveModel`: the tools also open the cutaway while the balloon and
 *   the stent open (`setStage('balloon')` then sets the model to 'wire',
 *   `setStage('stent')` to 'balloon', and `update` writes `stentOpen` /
 *   `struts`); false = the lesson's `setState` owns the model and the
 *   tools only follow its opening.
 */
export function createCutawayTools({ cutaway, toolMaterial, driveModel = false }) {
	if (!toolMaterial || !toolMaterial.defines || !('TOOL_PLAIN' in toolMaterial.defines))
		throw new Error('createCutawayTools: needs a TOOL_PLAIN material of src/bio/treatment.js (e.g. world4.tw.wire.material)');
	const group = new THREE.Group();
	group.name = 'Model_Tools';
	group.scale.setScalar(TOOL_SCALE);
	const path = pathTable(STATES.wire, new Array(33).fill(0));
	const pathOpen = pathTable(STATES.stent, new Array(33).fill(0));
	const shared = { uOpen: { value: 0 }, uPath: { value: path }, uPathOpen: { value: pathOpen } };

	function make(name, kind, base, metal, gloss) {
		const m = toolMaterial.clone();
		m.name = name;
		const u = m.uniforms;
		u.uToolKind.value = kind;
		u.uBase.value = litAlbedo(base);
		u.uMetal.value = metal;
		u.uGloss.value = gloss;
		// the room's daylight, by reference (fixed; ART K.1.3)
		u.uLamp = ROOM_SHARED.uKeyColor;
		u.uLampDir = ROOM_SHARED.uKeyDir;
		u.uRoomUp = ROOM_SHARED.uSkyColor;
		u.uRoomDown = ROOM_SHARED.uGroundColor;
		u.uOpen = shared.uOpen;
		u.uPath = shared.uPath;
		u.uPathOpen = shared.uPathOpen;
		u.uTip.value = -9;
		u.uInflate.value = 0;
		u.uSlide.value = 0;
		m.userData.bio = { kind: 'tool', lod: 'TOOL_PLAIN', scale: '40x' };
		return m;
	}
	const T = TOOLS40;
	const wireMat = make('Bio_Tool_Wire40', 0, 0xaeb4b8, 0.85, 40);
	// the wire enters through the model's upstream cut end (the guide tube
	// stays at the coronary opening, outside the model: F-126, review m-5)
	const wire = new THREE.Mesh(tubeGeometry(T.x0 - 0.02, T.x1, T.wireR, 8, 160), wireMat);
	wire.name = 'Device_Wire40';
	const balMat = make('Bio_Tool_Balloon40', 2, 0xd4dcdd, 0.0, 30);
	const balloon = new THREE.Mesh(tubeGeometry(-1, 1, 1, 30, 40), balMat);
	balloon.name = 'Device_Balloon40';
	for (const m of [wire, balloon]) {
		m.frustumCulled = false;
		m.visible = false;
		group.add(m);
	}
	cutaway.group.add(group);

	const v = { tip: -9, balloon: 0, balloonOn: false, stentMode: false, slide: 0, base: 0 };
	const drive = { stentOpen: 0, struts: 0 };
	let stage = 'blocked';

	const tipAt = (s) => T.x0 - 0.12 + (T.tipEnd - T.x0 + 0.12) * smooth((s - 2 / 3) * 3);

	function setBalloonShape(stentMode) {
		const b = stentMode ? T.stentBalloon : T.balloon;
		balMat.uniforms.uBalloon.value.set(b.centre, b.half, b.taper);
		balMat.uniforms.uBalloonR.value.set(b.folded, b.full);
	}

	function apply() {
		// the wire follows the model's own opening (the path table holds the
		// blocked and the stented lumen centre; stentOpen 0..1 between)
		shared.uOpen.value = Math.min(1, Math.max(0, cutaway.params.stentOpen || 0));
		wireMat.uniforms.uTip.value = v.tip;
		wire.visible = v.tip > T.x0 - 0.1;
		balMat.uniforms.uInflate.value = v.balloon;
		balMat.uniforms.uSlide.value = v.slide;
		balloon.visible = v.balloonOn && v.slide > -2.5;
	}

	const api = {
		group,
		wire,
		balloon,
		materials: { wire: wireMat, balloon: balMat },
		get stage() {
			return stage;
		},
		/**
		 * A stage at rest (skips, restarts; the same names as
		 * treatment.js `setModel` plus 'restored'): 'blocked' no tool;
		 * 'wire' the wire through the block; 'balloon' wire + folded
		 * balloon over the plaque; 'stent' wire + the delivery balloon
		 * (inflated: the stent open); 'restored' the wire out, nothing
		 * left but the stent painted in the model.
		 */
		setStage(name) {
			stage = name;
			const order = ['blocked', 'wire', 'balloon', 'stent', 'restored'];
			const k = order.indexOf(name);
			if (k < 0) throw new Error(`cutaway tools: unknown stage "${name}"`);
			v.tip = k >= 1 && k <= 3 ? T.tipEnd : -9;
			v.balloonOn = name === 'balloon' || name === 'stent';
			v.stentMode = name === 'stent';
			setBalloonShape(v.stentMode);
			v.balloon = name === 'stent' ? 1 : 0;
			v.slide = 0;
			v.base = 0;
			if (driveModel && name === 'balloon') cutaway.setState('wire');
			if (driveModel && name === 'stent') cutaway.setState('balloon');
			apply();
		},
		/**
		 * Per frame in Scene 4 (no allocation): the catheter values of
		 * src/core/catheter.js (`wire.s`, `balloon.open | pressure`,
		 * `balloon.phase`, `stent.open | phase | withdrawT`). With
		 * `driveModel` the cutaway's opening follows the tools (`stentOpen`
		 * with the balloon up to the 'balloon' state's 0.85, kept at 70 %
		 * of it once the balloon was full, as treatment.js; then the stent
		 * to 1 with its struts), written with one reused object.
		 */
		update(cath) {
			if (!cath) return;
			const w = cath.wire;
			const b = cath.balloon;
			const sn = cath.stent;
			if (w && stage !== 'blocked' && w.s !== undefined) v.tip = tipAt(w.s);
			let open = null;
			if (b && stage === 'balloon') {
				const o = Math.min(1, b.open !== undefined ? b.open : b.pressure || 0);
				v.balloon = o;
				if (b.phase === 'full') v.base = Math.max(v.base, 0.7 * STATES.balloon.stentOpen);
				open = Math.max(v.base, STATES.balloon.stentOpen * o);
				drive.struts = 0;
			}
			if (sn && stage === 'stent') {
				const out = sn.phase === 'withdrawing' || sn.phase === 'withdrawn';
				const o = out ? 1 : sn.open || 0;
				v.balloon = out ? Math.max(0, 1 - (sn.withdrawT || 0) * 2) : o;
				v.slide = -3 * smooth(((sn.withdrawT || 0) - 0.3) / 0.7);
				if (sn.phase === 'withdrawn') v.slide = -3;
				open = STATES.balloon.stentOpen + (1 - STATES.balloon.stentOpen) * o;
				drive.struts = o > 0.02 ? 1 : 0;
			}
			if (open !== null && driveModel) {
				drive.stentOpen = open;
				cutaway.setParams(drive);
			}
			apply();
		},
		stats() {
			const t = (m) => m.geometry.index.count / 3;
			return {
				wire: t(wire),
				balloon: t(balloon),
				draws: (wire.visible ? 1 : 0) + (balloon.visible ? 1 : 0),
				programs: ['TOOL_PLAIN (Bio_Tool_Wire key; cloned)'],
				wireDiameterMm: +(2 * T.wireR * TOOL_SCALE * 1000).toFixed(1),
				balloonDiameterM: +(2 * T.balloon.full * TOOL_SCALE).toFixed(3),
			};
		},
		dispose() {
			group.removeFromParent();
			wire.geometry.dispose();
			balloon.geometry.dispose();
			wireMat.dispose();
			balMat.dispose();
		},
	};
	api.setStage('blocked');
	return api;
}
