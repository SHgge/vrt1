/**
 * @file The story of the lengthwise section on route V3.1 (owner:
 * hemodynamics-sim-engineer; T-009 wave 2, D-047; EXPERIENCE-V3.1 W4, W5,
 * W7; bio rulings 2026-12-09 V3 part 2 and V3.1 Q-A, Q-C; FACTS F-153
 * round 8, F-154 V3.1 (9)-(11), F-185 round 8 (l)-(m), F-099, F-101,
 * F-107, F-123, F-159). Imported only by route V code (boot-u02 chunk).
 *
 * Everything is driven by HOLD progress (no clock of its own except the
 * 3 s after the stent): the caller (xr's hold lever) says when a hold
 * begins and how many seconds it was held this frame; the story says
 * when a stop is reached. One clock per frame (F-154): during a hold the
 * flowing cells are hidden and the strip reads the hold's lapse value;
 * at a stop the flow is shown again in slow motion («{F}× удаан»).
 *
 *   const story = createSectionStory(cutFlow, {
 *     materials: createCutawayCellMaterials({ ruffle }),  // a 2nd set
 *     onArt: (p) => cutaway.setParams(p),                 // art numbers
 *   });
 *   W4: story.age.begin(); per frame story.age.advance(dtHeld) -> stop
 *       index or -1; story.age.release() on a release between stops
 *   W5: story.setTear(p) 0..1 (the lesson plays it, about 3 s);
 *       story.clot.begin(); story.clot.advance(dtHeld) -> stop or -1
 *       (also story.setClot(fill, { live }) directly; cutFlow.setClot too)
 *   W7: story.tools.begin(); story.tools.advance(dtHeld) -> 0 wire across,
 *       1 balloon open, 2 stent open; then story.update(dt) per frame
 *       plays the balloon's deflation and withdrawal and the flow return
 *   story.labels   R, Rlabel, MO, F (strip values, computed)
 *   story.status() numbers for the audit
 */
import { BALLOON_PRESS, MODEL_SIZE_FACTOR, clotShape, flowOfNarrowing, modelCellRadius, xOfXi, xiOfX } from './cutaway.js';
import {
	CLOT_T,
	DEFAULT_SEED,
	MODEL_END_FADE,
	MODEL_FRAME,
	MODEL_LESION,
	MODEL_LUMEN_R,
	MODEL_TABLE_SIZE,
	SEED_MASK,
} from './params.js';
import { applyFlowMotion, buildFlowGeometry, createFlowMesh, createFlowUniformSet } from './population.js';
import { burdenAlongU01, sectionU01 } from './age-u01.js';
import { CUTAWAY } from '../bio/cutaway.js';
import { SECTION_HOLDS } from './params-v31.js';
import { clotCurves } from './clot.js';
import { createCellMaterial } from '../bio/cell-material.js';
import { createPlateletGeometry } from '../bio/small-cells.js';
import { createRbcGeometry } from '../bio/rbc-geometry.js';
import { createRng } from './hash.js';
import { smooth01 } from './flow.js';
import { twoFigures } from './lanes.js';

const R0 = MODEL_LUMEN_R;
const NT = MODEL_TABLE_SIZE;
const X0 = MODEL_FRAME.xStart;
const X1 = MODEL_FRAME.xEnd;
const DX = (X1 - X0) / (NT - 1);
const T_END = CLOT_T.closed;

/* ------------------------------------------------------------------ */
/* Holds: a value runs from a start through stops, stretch by stretch  */
/* ------------------------------------------------------------------ */

/**
 * A hold timeline (UI-67): `begin()` at each press, `advance(dt)` with the
 * seconds held this frame; returns the index of the stop reached (the
 * value then waits there until the next begin()) or -1. Release keeps the
 * value. Deterministic: the value depends only on the seconds held.
 */
export function createHold(from, stops, seconds) {
	const h = {
		from,
		stops,
		seconds,
		value: from,
		/** Stretch in force (the next stop's index); stops.length = done. */
		stretch: 0,
		waiting: false,
		running: false,
		/** Rate of the stretch in force, value per held second. */
		get rate() {
			const i = Math.min(h.stretch, stops.length - 1);
			return (stops[i] - (i ? stops[i - 1] : from)) / seconds[i];
		},
		get done() {
			return h.stretch >= stops.length;
		},
		begin() {
			if (h.done) return false;
			h.waiting = false;
			h.running = true;
			return true;
		},
		advance(dt) {
			if (!h.running || h.waiting || h.done || !(dt > 0)) return -1;
			const i = h.stretch;
			h.value = Math.min(stops[i], h.value + h.rate * dt);
			if (h.value >= stops[i] - 1e-9) {
				h.value = stops[i];
				h.stretch++;
				h.waiting = true;
				h.running = false;
				return i;
			}
			return -1;
		},
		release() {
			h.running = false;
		},
		/** Jump (skip, seek): the value and the stretch it lies in. */
		seek(v) {
			h.value = Math.max(from, Math.min(stops[stops.length - 1], v));
			let i = 0;
			while (i < stops.length && h.value >= stops[i] - 1e-9) i++;
			h.stretch = i;
			h.waiting = i > 0 && h.value === stops[i - 1];
			h.running = false;
		},
	};
	return h;
}

/** Stretches of the age hold with their «Секундэд {MO} сар» (F-153 round
 *  8 (a): each from its own years and seconds). */
export function ageHoldTable(cfg = SECTION_HOLDS.age) {
	return cfg.stops.map((to, i) => {
		const from = i ? cfg.stops[i - 1] : cfg.from;
		const years = to - from;
		return { from, to, years, seconds: cfg.seconds[i], MO: Math.round((years * 12) / cfg.seconds[i]) };
	});
}

/** The clot hold (F-154 V3.1 (10)): stops as fill (T / 17 min), the factor
 *  R of each stretch (lab seconds / held seconds) and the label. */
export const CLOT_HOLD = (() => {
	const c = SECTION_HOLDS.clot;
	const fills = c.stopsT.map((T) => T / T_END);
	const R = c.stopsT.map((T, i) => ((T - (i ? c.stopsT[i - 1] : 0)) * 60) / c.seconds[i]);
	return Object.freeze({
		fills: Object.freeze(fills),
		seconds: c.seconds,
		R: Object.freeze(R),
		Rlabel: Object.freeze(R.map(twoFigures)),
		/** Largest spread of the stretch factors (bio: within about 10 %). */
		spread: Math.max(...R) / Math.min(...R) - 1,
	});
})();

/**
 * The clot at clot time T as numbers for the art's section (src/bio/
 * cutaway.js `cutawaySection`: the drawn fill at the clot's core is
 * max(0.45 pale, 0.72 red, block)): c = 1 - d(T) is the share of the
 * channel's diameter the clot closes (clotCurves, F-103). The pale head
 * grows first; the red part (and its downstream tail, F-107) starts after
 * the pale-head stop; the block (equal to c from about c 0.76) closes the
 * rest. Every value rises with
 * T (monotone). Also the curves (o, q of the laboratory model, red share).
 */
export function clotArtParams(T, out = {}) {
	const k = clotCurves(Math.max(0, Math.min(T_END, T)), out);
	const c = 1 - k.d;
	out.c = c;
	out.crack = 1;
	out.pale = Math.min(1, c / 0.45);
	out.red = Math.min(1, Math.max(0, (c - 0.25) / 0.47));
	out.block = c * smooth01((c - 0.5) / 0.3);
	/** Drawn fill at the core (what the art's formula gives). */
	out.drawn = Math.max(0.45 * out.pale, 0.72 * out.red, out.block);
	return out;
}

/** Tools of W7 at hold progress p (0..1) of step 0 wire, 1 balloon, 2
 *  stent (F-123; bio V3.1 Q-B: the balloon arrives on its shaft first).
 *  The stent opens from what the full balloon pressed (BALLOON_PRESS) to
 *  1, so the channel never narrows between the balloon and the stent. */
export function toolsAt(step, p, out = {}, x0 = X0) {
	const t = SECTION_HOLDS.tools;
	const q = Math.max(0, Math.min(1, p));
	const wireEnd = xOfXi(MODEL_FRAME.plaqueMm + 1);
	// The wire enters at the model's upstream face (route V: the piece's,
	// D-051), from just outside it.
	const wireStart = x0 - 2 * MODEL_END_FADE;
	out.wireX = step === 0 ? wireStart + (wireEnd - wireStart) * smooth01(q) : wireEnd;
	out.balloonArrive = step < 1 ? 0 : step === 1 ? Math.min(1, q / t.arrive) : 1;
	out.balloonOpen = step < 1 ? 0 : step === 1 ? smooth01((q - t.arrive) / (1 - t.arrive)) : 1;
	out.stentOpen = step < 2 ? 0 : BALLOON_PRESS + (1 - BALLOON_PRESS) * smooth01(q);
	return out;
}

/* ------------------------------------------------------------------ */
/* The story                                                           */
/* ------------------------------------------------------------------ */

/** Floor (clot top) and lumen of the section at x for clot params p. */
function surfaceAt(model, artParams, x, p, out) {
	if (model.artSection) {
		const a = artParams;
		a.crack = p.crack;
		a.pale = p.pale;
		a.red = p.red;
		a.block = p.block;
		model.artSection(x, a, out);
		out.floor = out.clotTop;
		out.bottom = out.lumenBottom;
		return out;
	}
	const s = sectionU01(burdenAlongU01(xiOfX(x), 65, 0), out);
	const r = s.lumenR * R0;
	out.r = r;
	out.yl = R0 - r;
	out.bottom = out.yl - r;
	out.floor = out.bottom + 2 * r * p.c * clotShape(xiOfX(x));
	return out;
}

/**
 * @param {object} model  createCutawayFlow(...) (route V: scale SECTION_SCALE)
 * @param {{ materials?: object|false, onArt?: (p: object) => void,
 *   seed?: number, demo?: boolean }} [options]
 *   materials: { rbc, platelet } NEW instances for the clot's own cells
 *   (same programs as the flowing ones: createCutawayCellMaterials once
 *   more), false = no meshes (audits).
 */
export function createSectionStory(model, options = {}) {
	const seed = (options.seed === undefined ? DEFAULT_SEED : options.seed) & SEED_MASK;
	const onArt = typeof options.onArt === 'function' ? options.onArt : null;
	const cf = model.cellFactor || 1;
	const clotP = clotArtParams(0, {});
	const holds = SECTION_HOLDS;
	const ageCfg = options.demo ? holds.ageDemo : holds.age;
	const ageTable = ageHoldTable(ageCfg);

	/* ---- the clot's own cells: fixed places, born by progress ---- */
	const nTear = holds.tear.platelets;
	const nPlt = holds.caught.platelets + holds.caught.redStagePlatelets;
	const nRed = holds.caught.red;
	const cells = {
		platelet: { kind: 'platelet', name: 'Model_Clot_Platelet', count: nPlt, drawn: 0, key: new Float32Array(nPlt), laneData: new Float32Array(4 * nPlt), slotData: new Float32Array(4 * nPlt), pos: new Float32Array(3 * nPlt) },
		red: { kind: 'red', name: 'Model_Clot_Red', count: nRed, drawn: 0, key: new Float32Array(nRed), laneData: new Float32Array(4 * nRed), slotData: new Float32Array(4 * nRed), pos: new Float32Array(3 * nRed) },
	};
	let placed = false;
	// One uniform set with a straight healthy tube, travel 0: every lane
	// keeps its x exactly (the chunk's `keep` branch) - the cells stand.
	const U = createFlowUniformSet();
	const M = model.uniforms;
	for (const k of ['flowHull', 'flowUi', 'flowHead', 'flowHull2', 'flowDep', 'flowAssist', 'flowLumen']) U[k].value.copy(M[k].value);
	U.flowModel.value.set(1, 0, X0, DX);
	U.flowModel2.value.set(R0, (NT - 1) * DX, (NT - 1) * DX, MODEL_END_FADE);
	U.flowModel3.value.set(-10, 0, 0, 0);
	U.flowModel4.value.set(0, X1, 0, 0);
	for (let k = 0; k < NT; k++) {
		U.flowTabA.value[k] = k * DX;
		U.flowTabB.value[k] = k * DX;
		U.flowTabR.value[k] = 1;
	}
	U.flowG.value = 0;
	// Placed at build: the meshes get their data once, nothing is uploaded
	// while they are in view (PERF_BUDGET D.8); growth = instance count.
	place();
	const group = { meshes: [], owned: [] };
	if (options.materials !== false && model.meshes.length) {
		const mats = options.materials || {};
		for (const g of [cells.platelet, cells.red]) {
			let mat = g.kind === 'red' ? mats.rbc : mats.platelet;
			if (!mat) {
				mat = createCellMaterial({ kind: g.kind === 'red' ? 'rbc' : 'platelet', lod: g.kind === 'red' ? 'low' : 'detailed', nearFade: true, nearFadeRange: [-1, -2], redden: [0, 1, 0] });
				group.owned.push(mat);
			}
			applyFlowMotion(mat, { kind: g.kind, size: cf * MODEL_SIZE_FACTOR, uniforms: U });
			const base = g.kind === 'red' ? createRbcGeometry('low') : createPlateletGeometry('detailed');
			const geo = buildFlowGeometry(base, g);
			geo.instanceCount = 0;
			const mesh = createFlowMesh(geo, mat, g);
			mesh.renderOrder = g.kind === 'red' ? 40 : 30;
			mesh.visible = false;
			model.group.add(mesh);
			group.meshes.push(mesh);
			g.mesh = mesh;
			group.owned.push(geo, base);
		}
	}

	/** Lane (rho, psi, phase) of a fixed model point (x, y, z): the chunk's
	 *  mode 1 inverted for the straight tube (RL = R0, centre y 0). */
	function encode(g, i, x, y, z, rc, id) {
		const r = Math.max(rc + 1e-6, Math.hypot(y, z));
		const Ra = R0 - rc;
		const rho = Math.sqrt(Math.max(0, (r * r - rc * rc) / Math.max(Ra * Ra - rc * rc, 1e-12)));
		const ang = Math.asin(Math.min(1, rc / r));
		const fi = Math.atan2(-z, y);
		g.laneData[4 * i] = rho;
		g.laneData[4 * i + 1] = Math.max(0, Math.min(1, (fi - ang) / (Math.PI - 2 * ang)));
		g.laneData[4 * i + 2] = (x - X0) / (X1 - X0);
		g.laneData[4 * i + 3] = id;
		g.slotData[4 * i + 1] = 1;
		g.pos[3 * i] = x;
		g.pos[3 * i + 1] = y;
		g.pos[3 * i + 2] = z;
	}

	/**
	 * Places once (event time, deterministic): the first platelets on the
	 * torn surface at the crack (keys = tear progress), the pale head's
	 * platelets and then the red part's red cells and few platelets on the
	 * clot's top surface at their birth (keys 1 + T / 17): a cell is
	 * caught where the growing surface reaches it, and is buried by it
	 * later (F-101, F-107). Inside the open half, behind the cut plane.
	 */
	function place() {
		if (placed) return;
		placed = true;
		const rng = createRng((seed ^ 0xc107) >>> 0);
		// The clot sits on the 65-year plaque (W5 follows the 65 stop).
		const artBase = Object.assign({}, model.profile.artParams || {}, { age: 65, heal: 0, stentOpen: 0, struts: 0 });
		const sec = {};
		const p = {};
		// The crack and the red part: the art's places, else the sim's own.
		const xc = model.artSection ? CUTAWAY.crackX : xOfXi(MODEL_LESION.crackXi);
		const red0 = model.artSection ? xc + 0.025 : xOfXi(MODEL_LESION.clotCoreXi[0]);
		const red1 = model.artSection ? xc + 0.18 : xOfXi(MODEL_LESION.clotXi1 - 0.4);
		const put = (g, i, key, xLo, xHi, tLo, tHi, lift) => {
			const rc = modelCellRadius(g.kind, 0, cf);
			for (let n = 0; n < 60; n++) {
				const x = xLo + (xHi - xLo) * rng();
				const T = tLo + (tHi - tLo) * (key < 1 ? 0 : rng());
				clotArtParams(T, p);
				p.c = p.drawn;
				if (key < 1) p.pale = p.red = p.block = p.c = 0;
				surfaceAt(model, artBase, x, p, sec);
				if (key >= 1 && g.kind === 'red' && sec.floor - sec.bottom < 0.8 * rc && n < 59) continue;
				// Depth behind the cut, then the surface there: the clot's flat
				// top or the channel's curved wall, whichever is higher.
				const z = -rc - Math.max(0, 0.7 * sec.r - 2 * rc) * rng();
				const wall = sec.yl - Math.sqrt(Math.max(0, sec.r * sec.r - z * z));
				const y = Math.max(sec.floor, wall) + lift * rc;
				if (Math.hypot(y - sec.yl, z) > sec.r - 0.6 * rc && n < 59) continue;
				encode(g, i, x, y, z, rc, 900 + i + (g.kind === 'red' ? 100 : 0));
				g.key[i] = key < 1 ? key : 1 + T / T_END;
				return;
			}
		};
		const pl = cells.platelet;
		const head = holds.clot.stopsT[0];
		for (let i = 0; i < nPlt; i++) {
			if (i < nTear) put(pl, i, holds.tear.from + ((1 - holds.tear.from) * i) / nTear, xc - 0.008, xc + 0.03, 0, 0, 0.4);
			else if (i < holds.caught.platelets) put(pl, i, 1, xc - 0.015, xc + 0.05, 0.3, head, 0.2);
			else put(pl, i, 1, xc + 0.03, xc + 0.16, head, T_END - 0.5, 0.2);
		}
		for (let i = 0; i < nRed; i++) put(cells.red, i, 1, red0, red1, head + 0.3, T_END - 0.5, -0.1);
		for (const g of [pl, cells.red]) sortByKey(g);
	}

	function sortByKey(g) {
		const order = Array.from({ length: g.count }, (_, i) => i).sort((a, b) => g.key[a] - g.key[b] || a - b);
		const copy = (arr, w) => {
			const c = arr.slice();
			for (let i = 0; i < g.count; i++) for (let k = 0; k < w; k++) arr[w * i + k] = c[w * order[i] + k];
		};
		copy(g.key, 1);
		copy(g.laneData, 4);
		copy(g.slotData, 4);
		copy(g.pos, 3);
	}

	let progress = 0; // 0..1 the tear, 1..2 the clot (1 + fill)
	function syncBorn() {
		for (const g of [cells.platelet, cells.red]) {
			let n = 0;
			while (n < g.count && g.key[n] <= progress + 1e-6) n++;
			g.drawn = n;
			if (g.mesh) {
				g.mesh.geometry.instanceCount = n;
				g.mesh.visible = n > 0;
			}
		}
	}

	function pushArt(patch) {
		if (onArt) onArt(patch);
	}

	/* ---- the flow's narrowing while hidden (sound, audit) ---- */
	const nsec = {};
	function narrowingNow() {
		let minOpen = 1;
		const artBase = model.profile.artParams;
		for (let k = 0; k < NT; k++) {
			const x = X0 + k * DX;
			surfaceAt(model, artBase || {}, x, clotP, nsec);
			const open = model.artSection ? Math.max(0, nsec.lumenTop - nsec.clotTop) / (2 * R0) : (nsec.r / R0) * (1 - clotP.c * clotShape(xiOfX(x)));
			if (open < minOpen) minOpen = open;
		}
		return 1 - minOpen;
	}

	const story = {
		cells,
		meshes: group.meshes,
		uniforms: U,
		ageTable,
		/** Clot time T (minutes) and fill (T / 17) in force; the tear. */
		T: 0,
		fill: 0,
		tear: 0,
		/** Flow share while the cells are hidden (from the drawn section). */
		q: 1,
		narrowing: 0,
		calm: false,
		/** The art's clot numbers in force (clotArtParams). */
		clot: null,
		age: null,
		tools: null,
		labels: {
			/** «{R}× хурдан» of the clot hold stretch in force. */
			get R() {
				return model.state.R;
			},
			get Rlabel() {
				return twoFigures(model.state.R);
			},
			/** Drawn / true size at the section's M of what the art draws (KF
			 *  of NOTE.note.6 for threads, K of NOTE.note.5 for particles;
			 *  F-185 round 8 (l): from the one M). drawnM in room metres. */
			enlargement(drawnM, trueUm) {
				return drawnM / (trueUm * 1e-6 * model.labels.magnification);
			},
			/** «Секундэд {MO} сар» of the age stretch in force. */
			get MO() {
				return ageTable[Math.min(story.age.hold.stretch, ageTable.length - 1)].MO;
			},
			/** «{F}× удаан» of the flow shown at a stop (the model's K). */
			get F() {
				return model.labels.Klabel;
			},
			get timeMode() {
				return model.labels.timeMode;
			},
		},

		/** The tear 0..1 (authored, no clock; F-154 V3.1 (9)): «Загвар»,
		 *  the cells stand while it opens; the first platelets stick. */
		setTear(p) {
			story.tear = Math.max(0, Math.min(1, p));
			if (story.fill <= 0) progress = story.tear;
			const opening = story.tear > 0 && story.tear < 1;
			model.setClock(opening ? 'modelAnimation' : null, 0, !opening);
			// The crack does not change the channel: no geometry rebuild.
			model.params.crack = story.tear;
			if (model.profile.artParams) model.profile.artParams.crack = story.tear;
			syncBorn();
			pushArt({ crack: story.tear });
		},

		/**
		 * The clot at fill 0..1 (clot time T = fill x 17 min, clotCurves).
		 * live true = a hold runs: flowing cells hidden, strip «{R}×
		 * хурдан» (R of the stretch the fill lies in). live false = the flow
		 * shown at this fill in slow motion (a stop: the cells re-laid for
		 * the drawn channel; q = 0 at the block, every cell stands).
		 */
		setClot(fill, { live = false } = {}) {
			const f = Math.max(0, Math.min(1, fill));
			story.fill = f;
			story.T = f * T_END;
			clotArtParams(story.T, clotP);
			story.clot = clotP;
			if (story.tear < 1) story.tear = 1;
			progress = 1 + f;
			const patch = { crack: 1, pale: clotP.pale, red: clotP.red, block: clotP.block, clot: clotP.drawn };
			if (live) {
				let i = 0;
				while (i < CLOT_HOLD.fills.length - 1 && f > CLOT_HOLD.fills[i] + 1e-9) i++;
				model.setClock('clotLapse', CLOT_HOLD.R[i], true);
				if (!model.state.flowHidden) model.setFlowHidden(true);
				model.setState(patch);
			} else {
				model.setClock(null, 0, true);
				model.setState(patch);
				if (model.state.flowHidden) model.setFlowHidden(false);
			}
			story.narrowing = narrowingNow();
			story.q = model.state.flowHidden ? flowOfNarrowing(story.narrowing) : model.state.q;
			syncBorn();
			pushArt({ crack: 1, pale: clotP.pale, red: clotP.red, block: clotP.block });
		},

		/** Calm view: the after-stent timeline waits (holds are the caller's). */
		setCalm(on) {
			story.calm = !!on;
		},

		/** Per frame: the after-stent timeline (deflate, withdraw, flow back). */
		update(dt) {
			const t = story.tools;
			if (story.calm || !(dt > 0) || t.afterT < 0) return;
			const c = holds.tools;
			t.afterT += Math.min(dt, 0.1);
			const d = Math.min(1, t.afterT / c.deflateSeconds);
			const w = Math.min(1, Math.max(0, (t.afterT - c.deflateSeconds) / c.withdrawSeconds));
			if (t.state.balloonOpen > 0) {
				t.state.balloonOpen = 1 - smooth01(d);
				model.setBalloon(t.state.balloonOpen);
			}
			t.state.withdraw = smooth01(w);
			pushArt({ tools: t.state });
			if (w >= 1) {
				t.afterT = -1;
				model.flowReturn();
				t.flowBack = true;
			}
		},

		/** Numbers for the audit (no allocation-free promise: event time). */
		status() {
			return {
				T: story.T,
				fill: story.fill,
				tear: story.tear,
				drawn: clotP.drawn,
				narrowing: story.narrowing,
				q: story.q,
				R: model.state.R,
				timeMode: model.labels.timeMode,
				stuck: { platelets: cells.platelet.drawn, red: cells.red.drawn },
				age: story.age.hold.value,
				tools: Object.assign({}, story.tools.state),
			};
		},
		dispose() {
			for (const m of group.meshes) m.removeFromParent();
			for (const o of group.owned) o.dispose();
		},
	};

	/* ---- W4: the age hold ---- */
	const ageHold = createHold(ageCfg.from, ageCfg.stops, ageCfg.seconds);
	story.age = {
		hold: ageHold,
		get value() {
			return ageHold.value;
		},
		/** A press on the lever: the blood hides, the decades run (F-153). */
		begin() {
			if (!ageHold.begin()) return false;
			model.setAgeRun(true);
			return true;
		},
		/** Seconds held this frame -> the stop index reached or -1. At a
		 *  stop the flow is shown at the new age in slow motion. */
		advance(dt) {
			const was = ageHold.value;
			const i = ageHold.advance(dt);
			if (ageHold.value !== was) {
				model.setAge(ageHold.value);
				pushArt({ age: ageHold.value });
			}
			if (i >= 0) model.setAgeRun(false);
			return i;
		},
		/** A release between stops: the age stays; the flow is shown. */
		release() {
			ageHold.release();
			if (model.state.ageRun) model.setAgeRun(false);
		},
		seek(age) {
			ageHold.seek(age);
			model.setAge(ageHold.value);
			pushArt({ age: ageHold.value });
		},
	};
	/* ---- W4-04 (V4): compare with the healthy artery ---- */
	let cmpAge = null;
	/** compare(true): the section shown at the hold's start (15), compare
	 *  (false): back to the age it had. A jump both ways (the caller covers
	 *  it with the world fade; never a run back in view); the hold keeps its
	 *  value and stretch. Returns the age shown. */
	story.comparing = false;
	story.compare = (on) => {
		if (on && cmpAge === null) {
			cmpAge = model.params.age;
			story.age.release();
		} else if (on || cmpAge === null) return model.params.age;
		const a = on ? ageHold.from : cmpAge;
		if (!on) cmpAge = null;
		story.comparing = !!on;
		model.setAge(a);
		pushArt({ age: a });
		return a;
	};

	/* ---- W5: the clot hold ---- */
	const clotHold = createHold(0, CLOT_HOLD.fills, CLOT_HOLD.seconds);
	story.clot = clotP;
	story.clotHold = {
		hold: clotHold,
		begin() {
			if (!clotHold.begin()) return false;
			story.setClot(clotHold.value, { live: true });
			return true;
		},
		advance(dt) {
			const i = clotHold.advance(dt);
			if (clotHold.running || i >= 0) story.setClot(clotHold.value, { live: i < 0 });
			return i;
		},
		release() {
			clotHold.release();
			story.setClot(clotHold.value, { live: false });
		},
	};

	/* ---- W7: wire, balloon, stent ---- */
	const toolHold = createHold(0, [1, 2, 3], holds.tools.seconds);
	const toolX0 = model.ends ? model.ends[0] : X0;
	const toolState = toolsAt(0, 0, { withdraw: 0 }, toolX0);
	story.tools = {
		hold: toolHold,
		state: toolState,
		afterT: -1,
		flowBack: false,
		begin() {
			return toolHold.begin();
		},
		/** Seconds held -> 0 wire across, 1 balloon open, 2 stent open, -1. */
		advance(dt) {
			const i = toolHold.advance(dt);
			story.tools.set(toolHold.value);
			return i;
		},
		/** Progress 0..3 (wire, balloon, stent) directly (skip, shots). A
		 *  stop's value ends its step: 2 = the balloon open, the stent not
		 *  yet on it; the stent's hold starts just after. */
		set(v) {
			const step = Math.max(0, Math.min(2, Math.ceil(v) - 1));
			toolsAt(step, v - step, toolState, toolX0);
			model.setWire(toolState.wireX);
			if (step >= 1) model.setBalloon(toolState.balloonOpen);
			if (step >= 2 && toolState.stentOpen > 0) model.setStent(toolState.stentOpen);
			if (v >= 3 && story.tools.afterT < 0 && !story.tools.flowBack) story.tools.afterT = 0;
			pushArt({ tools: toolState, stentOpen: step >= 2 ? toolState.stentOpen : BALLOON_PRESS * toolState.balloonOpen, struts: toolState.stentOpen > 0 ? 1 : 0 });
		},
	};

	model.setClot = story.setClot;
	model.setTear = story.setTear;
	syncBorn();
	return story;
}
