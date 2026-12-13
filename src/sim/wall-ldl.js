/**
 * @file Cholesterol-carrying particles in route V's wall close-up (owner:
 * hemodynamics-sim-engineer; T-009, D-052; FACTS F-070, F-071, F-072,
 * F-153 (f)-(j), F-215, F-216, F-217; ART_BIBLE V.13; bio review
 * docs/reviews/bio-2026-12-11-d051.md item 3 and D-5).
 *
 * The close-up (src/bio/wall-closeup.js, M 3,000) shows the lining cells,
 * the inner layer and the inner elastic sheet; no blood cells (F-217 (7)).
 * Each particle, drawn ENLARGED (NOTE.note.5, K computed below):
 *   1. arrives with the flow (+x) over the lining from the channel zone,
 *      above every nucleus, and settles on a cell's top surface at one of
 *      the art's crossing spots (`zones.crossings`: a cell's thin part,
 *      >= 4 um from any junction);
 *   2. passes THROUGH that cell: a small dimple, then down through the cell
 *      body and out of its underside; on the cut edge it shows inside the
 *      drawn sheet; the cell stays whole (F-215, F-217 (4): no gap, hole or
 *      junction route, never along a cell edge);
 *   3. rests just under the lining (held, F-072);
 *   4. sinks to the DEEP band above the elastic sheet (F-216; never below
 *      it) and, from 5 years after its entry (LDL_TIMING.clump), merges
 *      into the art's pale droplets over 2 years (clumpTake).
 * The droplets' amount (`closeUp.setParams({ gather })`) is DRIVEN by the
 * particles: it grows exactly as the gold dots shrink into it (opts.gather
 * 'art' keeps the art's own 13 -> 25 schedule instead).
 *
 * Lining state (V4 step 1, T-010; F-070, F-072, F-218; bio teacher-spec 1.3
 * item 2): `setLiningState(0..1)`. Only part of the arrivals enter and stay;
 * the others pass over the lining with the blood and never touch it. Beside
 * the patch (and everywhere at state 0) `heldShare[0]` of them enter; over
 * the patch (`patchUm`, or the art's `zones.patch`) the share rises to
 * `heldShare[1]` at state 1. The 5 % before 15 are all in (the few that
 * entered before step 1). Every particle that enters goes THROUGH a lining
 * cell INTO the wall; none rests on the surface: at the still ages (15, the
 * press of step 1; 25, the white cell) no entry is in its touch and no
 * particle is drawn in the channel (as the section at its stops).
 *
 * Time: every place is a PURE FUNCTION of the one age clock (W4's close-up
 * hold 15 -> 25; a seek or skip sets it; it may go back): no timer of its
 * own (F-153 (j)). A crossing lasts `crossYears` of drawn age (1.2, accepted
 * F-153 (f); at most about 1.5, F-217 (9)); it is made visible by the HOLD's
 * rate: at the proposed WALL_LDL.holdYearsPerSecond 0.75 («Секундэд 9 сар»)
 * one crossing takes 1.6 s on screen. At Calm view nothing is written.
 *
 * Counts: F-153's shares (5 % before 15, 70 % at 15-25, 25 % over 25-65,
 * the same per-year rates), scaled to the close-up: `perYear` at 15-25 is
 * the crossing spots' capacity (each spot used in turn, the next particle at
 * a spot only after the last one has left the lining and its rest place),
 * so one dot here stands for fewer real particles than one on the section;
 * every dot still stands for very many (NOTE.note.14).
 *
 *   const ldl = createWallCloseUpLdl(cu, { distance: 1.3 });
 *   per frame: ldl.update(age)     // writes only when the age changes
 *   ldl.setCalm(on)                // Calm view: nothing written
 *   ldl.labels.K / .Klabel         // NOTE.note.5 {K} against WALL_MAGNIFICATION
 *   ldl.particleAt(i, age, out)    // CPU (audits)
 *
 * ONE InstancedMesh 'WallCU_LDL' under `cu.anchors.particles` (one draw,
 * 80 triangles a particle), the LDL Gold ShaderMaterial of ldl-entry.js
 * (same source: 0 new programs). Preallocated; update() allocates nothing.
 */
import * as THREE from 'three';

import { AGE_SCHEDULE_U01, DEFAULT_SEED, LDL_TIMING, LDL_TRUE_NM, SEED_MASK } from './params.js';
import { LDL_ENTRY, createParticleMaterial } from './ldl-entry.js';
import { SECTION_PLACE } from '../bio/cutaway.js';
import { WALL_MAGNIFICATION } from '../bio/wall-closeup.js';
import { createRng } from './hash.js';
import { smooth01 } from './flow.js';
import { twoFigures } from './lanes.js';

/**
 * Design values (claim nothing; shares are F-153's, timing LDL_TIMING's).
 *   perYear       drawn entries per year at 15-25 (the 70 % span)
 *                 (V4: 3.6, a quarter to three quarters of them enter)
 *   firstAge      earliest drawn entry (the 5 % before 15)
 *   lastAge       last drawn entry span (25-31 at the 25 % share: two entries,
 *                 arriving as the hold ends; later ones are never seen)
 *   holdTo        the close-up's last age (W4: the view fades back at 25)
 *   arriveYears   from the channel to the touch on a cell
 *   crossYears    touch -> under the lining (F-153 (f): 1.2; <= 1.5, F-217 (9))
 *   dwell         share of the crossing spent settled on the top surface
 *   dimple        how far it presses into the surface, particle radii
 *   restYears     held just under the lining before it sinks
 *   sinkYears     down to the deep band (entry + cross + rest + sink = clump)
 *                 crossYears, restYears, sinkYears come from LDL_ENTRY (1.2,
 *                 0.8, 3.0): the section's sinkers keep the same phases, so
 *                 the two views agree at 25 (bio close-up C-7)
 *   drawnShare    drawn diameter / zones.maxParticleM (F-217 (3): <= 1)
 *   edgeUm        spots this near an end face are not used
 *   arriveUm      start of the arrival upstream of the spot (with the flow)
 *   startY / startZ  start in the channel zone (shares of its height / depth)
 *   touchZ        touch point behind the cut edge, particle radii (on the
 *                 front cell's top surface); cutZ: in front of the cut face
 *   hoverUm       clearance over the tallest nucleus until over the spot
 *   restUm        rest band under restY0 (um)
 *   deep          share range of the deep band (restY1 -> deepY0)
 *   sinkSpreadUm  sideways spread while sinking (so a spot's dots do not stack)
 *   holdYearsPerSecond  PROPOSAL for the W4 close-up hold (xr / lesson set
 *                 it): 0.75 years/s = «Секундэд 9 сар», 15 -> 25 in 13.3 s,
 *                 one crossing 1.2 / 0.75 = 1.6 s on screen
 *   patchUm       x of step 1's patch (um; art's zones.patch wins): 4 of 8 spots
 *   heldShare     LDL_ENTRY's: entering share beside / at the patch (state 1)
 *   passUm        how far a passing particle goes along the flow (um)
 *   stillClear    an entry this close before a still age is moved earlier
 */
export const WALL_LDL = Object.freeze({
	perYear: 3.6,
	firstAge: 12,
	lastAge: 31,
	holdTo: 25,
	arriveYears: 2.0,
	crossYears: LDL_ENTRY.crossYears,
	dwell: 0.25,
	dimple: 0.15,
	restYears: LDL_ENTRY.sinkAfter - LDL_ENTRY.crossYears,
	sinkYears: LDL_ENTRY.sinkYears,
	drawnShare: 0.97,
	edgeUm: 15,
	arriveUm: Object.freeze([35, 55]),
	startY: Object.freeze([0.55, 0.9]),
	startZ: Object.freeze([0.2, 0.45]),
	touchZ: -0.6,
	cutZ: 1.05,
	hoverUm: 0.5,
	restUm: 2,
	deep: Object.freeze([0.1, 0.8]),
	sinkSpreadUm: 10,
	holdYearsPerSecond: 0.75,
	patchUm: Object.freeze([-120, 120]),
	heldShare: LDL_ENTRY.heldShare,
	passUm: 50,
	stillClear: 0.6,
});

/** The proposed close-up hold (createHold(from, stops, seconds) form). */
export const WALL_LDL_HOLD = Object.freeze({ from: 15, stops: Object.freeze([25]), seconds: Object.freeze([10 / WALL_LDL.holdYearsPerSecond]) });

/** Phases of a particle (status, audits). */
export const WALL_LDL_PHASE = Object.freeze({ none: 0, arrive: 1, cross: 2, rest: 3, sink: 4, deep: 5, pass: 6 });

/** Entries of the schedule: [{ from, to, count, perYear }] (F-153 shares). */
export function wallLdlSpans(cfg = WALL_LDL) {
	const e = AGE_SCHEDULE_U01.ldlEntry;
	const rate70 = e.from15to25 / 10;
	const rateBefore = e.before15 / (15 - cfg.firstAge);
	const rateAfter = e.from25 / (e.lastAge - 25);
	const n = (rate, years) => Math.round((cfg.perYear * rate * years) / rate70);
	return [
		[cfg.firstAge, 15, Math.round((cfg.perYear * 10 * e.before15) / e.from15to25)],
		[15, 25, Math.round(cfg.perYear * 10)],
		[25, cfg.lastAge, n(rateAfter, cfg.lastAge - 25)],
	]
		.filter(([, , c]) => c > 0)
		.map(([a, b, c]) => ({ from: a, to: b, count: c, perYear: c / (b - a), rateShare: a < 15 ? rateBefore : a < 25 ? rate70 : rateAfter }));
}

/** Top of the art's wavy elastic sheet at x (drawn m) for an inner layer T
 *  (um): the shader's line (model-material.js, code 42), drawn metres. */
export function wallSheetTopY(x, Tum, K) {
	const px = x / K;
	return -(Tum + 1.1 * Math.sin(px * 0.15) + 0.35 * Math.sin(px * 0.41 + 1.3)) * K;
}

/**
 * @param {object} closeUp  createWallCloseUp(...) (zones, layers, anchors,
 *   setAge, setParams)
 * @param {{ seed?: number, materials?: boolean, distance?: number,
 *   gather?: 'sim'|'art' }} [options]  distance: slant distance from E (m)
 *   for the angular numbers; materials false = no mesh (audits)
 */
export function createWallCloseUpLdl(closeUp, options = {}) {
	const cfg = WALL_LDL;
	const seed = (options.seed === undefined ? DEFAULT_SEED : options.seed) & SEED_MASK;
	const distance = options.distance > 0 ? options.distance : SECTION_PLACE.R;
	const driveGather = options.gather !== 'art';
	const Z = closeUp.zones;
	const ch = Z.channel;
	const lin = Z.lining;
	/** Drawn metres per micrometre (the close-up's own scale). */
	const K = WALL_MAGNIFICATION * 1e-6;
	const rP = (cfg.drawnShare * Z.maxParticleM) / 2;
	const drawnM = 2 * rP;
	const tm = LDL_TIMING;
	const tCross = cfg.crossYears;
	const tRest = tCross + cfg.restYears;
	const tDeep = tRest + cfg.sinkYears;
	const tMerge = Math.max(tDeep, tm.clump);
	const tEnd = tMerge + tm.clumpTake;

	// Crossing spots: the art's, away from the end faces, room for the arrival.
	const half = ch.x1;
	const spots = Z.crossings.map((c) => c.x).filter((x) => Math.abs(x) <= half - cfg.edgeUm * K && x - cfg.arriveUm[0] * K >= ch.x0 + rP).sort((a, b) => a - b);
	if (!spots.length) throw new Error('wall-ldl: no usable crossing spot');
	const S = spots.length;
	// Visit the spots in a spread order (step ~0.618 S, coprime with S).
	let step = Math.max(1, Math.round(0.618 * S));
	const gcd = (a, b) => (b ? gcd(b, a % b) : a);
	while (S > 1 && gcd(step, S) !== 1) step++;
	// The patch of step 1 (the art's if it names one) and its spots.
	const P = Z.patch || { x0: cfg.patchUm[0] * K, x1: cfg.patchUm[1] * K };
	const inPatch = spots.map((x) => x >= P.x0 && x <= P.x1);

	// Layers at an age from a table (art's layers(), sampled once: no art
	// call and no allocation per frame).
	const AGE0 = cfg.firstAge - 2;
	const AGE1 = cfg.lastAge + tEnd + 1;
	const DA = 0.05;
	const NA = Math.ceil((AGE1 - AGE0) / DA) + 1;
	const tab = new Float32Array(NA * 5); // T um, ielY, restY0, restY1, deepY0
	{
		const l = {};
		for (let k = 0; k < NA; k++) {
			closeUp.layers(AGE0 + k * DA, l);
			tab.set([l.T / K, l.ielY, l.restY0, l.restY1, l.deepY0], 5 * k);
		}
	}
	const lay = { T: 0, ielY: 0, restY0: 0, restY1: 0, deepY0: 0 };
	function layersAt(age, out) {
		const f = Math.min(NA - 1, Math.max(0, (age - AGE0) / DA));
		const k = Math.min(NA - 2, Math.floor(f));
		const w = f - k;
		const a = 5 * k;
		out.T = tab[a] + (tab[a + 5] - tab[a]) * w;
		out.ielY = tab[a + 1] + (tab[a + 6] - tab[a + 1]) * w;
		out.restY0 = tab[a + 2] + (tab[a + 7] - tab[a + 2]) * w;
		out.restY1 = tab[a + 3] + (tab[a + 8] - tab[a + 3]) * w;
		out.deepY0 = tab[a + 4] + (tab[a + 9] - tab[a + 4]) * w;
		return out;
	}

	const spans = wallLdlSpans(cfg);
	const n = spans.reduce((a, s) => a + s.count, 0);
	const entry = new Float32Array(n);
	const spot = new Uint8Array(n);
	const sx = new Float32Array(n); // arrival start (drawn m)
	const sy = new Float32Array(n);
	const sz = new Float32Array(n);
	const restDy = new Float32Array(n); // below restY0 - r
	const deepF = new Float32Array(n); // share of the deep band
	const sideX = new Float32Array(n); // sideways offset while sinking
	const keep = new Float32Array(n); // held if keep < the spot's share
	{
		const visits = [0, 0]; // per class (beside, patch): even shares
		const rng = createRng((seed ^ 0x3c1d) >>> 0);
		let i = 0;
		for (const s of spans)
			for (let k = 0; k < s.count; k++, i++) {
				let e = s.from + ((k + 0.2 + 0.6 * rng()) / s.count) * (s.to - s.from);
				// never on the surface at a still age (15, 25): inside the
				// cell by then
				for (const t of [15, cfg.holdTo]) if (e > t - cfg.stillClear && e < t) e = t - cfg.stillClear;
				entry[i] = e;
				spot[i] = (i * step) % S;
				keep[i] = (0.11 + 0.618034 * visits[+inPatch[spot[i]]]++) % 1;
				const x = spots[spot[i]];
				const dx = Math.min(cfg.arriveUm[0] + (cfg.arriveUm[1] - cfg.arriveUm[0]) * rng(), (x - ch.x0 - rP) / K);
				sx[i] = x - dx * K;
				sy[i] = ch.y0 + rP + (ch.y1 - ch.y0 - 2 * rP) * (cfg.startY[0] + (cfg.startY[1] - cfg.startY[0]) * rng());
				sz[i] = ch.z0 * (cfg.startZ[0] + (cfg.startZ[1] - cfg.startZ[0]) * rng());
				restDy[i] = cfg.restUm * K * rng();
				deepF[i] = cfg.deep[0] + (cfg.deep[1] - cfg.deep[0]) * rng();
				sideX[i] = (rng() - 0.5) * 2 * cfg.sinkSpreadUm * K;
			}
	}
	const hover = lin.nucleusTopY + rP + cfg.hoverUm * K;
	const zTouch = cfg.touchZ * rP;
	const zCut = cfg.cutZ * rP;
	const yTouch = rP * (1 - cfg.dimple);
	let lining = 1;
	const held = (i) => entry[i] < 15 || keep[i] < cfg.heldShare[0] + (inPatch[spot[i]] ? (cfg.heldShare[1] - cfg.heldShare[0]) * lining : 0);

	/**
	 * Particle i at `age` (CPU, pure): out { x, y, z, s (scale 0..1), phase,
	 * spot (index into `spots`, -1 none) }. `l` optional layers at the age.
	 */
	function particleAt(i, age, out, l) {
		const a = age - entry[i];
		out.phase = WALL_LDL_PHASE.none;
		out.s = 0;
		out.spot = spot[i];
		const x = spots[spot[i]];
		out.x = x;
		out.y = 0;
		out.z = zCut;
		if (a < -cfg.arriveYears || a >= tEnd) return out;
		// in the channel: not drawn at a still age (15, 25)
		const still = Math.abs(age - 15) < 1e-6 || age >= cfg.holdTo - 1e-6;
		if (!held(i)) {
			// Passes over the lining with the blood, never touching it.
			if (a >= 0 || still) return out;
			const u = 1 + a / cfg.arriveYears;
			out.x = sx[i] + cfg.passUm * K * u;
			out.y = sy[i];
			out.z = sz[i];
			out.s = smooth01(u / 0.2) * (1 - smooth01((u - 0.6) / 0.4));
			out.phase = WALL_LDL_PHASE.pass;
			return out;
		}
		if (a < 0) {
			if (still) return out;
			// Arrival: along the flow over the cells, coming forward to the
			// front edge, high over every nucleus until over the spot, then
			// down onto the cell's top surface.
			const u = 1 + a / cfg.arriveYears;
			const k = smooth01(u / 0.85);
			out.x = sx[i] + (x - sx[i]) * k;
			out.z = sz[i] + (zTouch - sz[i]) * k;
			out.y = u < 0.85 ? hover + (sy[i] - hover) * (1 - k) : hover + (rP - hover) * smooth01((u - 0.85) / 0.15);
			out.s = smooth01(u / 0.2);
			out.phase = WALL_LDL_PHASE.arrive;
			return out;
		}
		const L = l || layersAt(age, lay);
		const yRest = L.restY0 - rP - restDy[i];
		if (a < tCross) {
			// Settled on the surface (a small dimple), then through the cell
			// body and out of its underside, forward into the cut edge.
			const u = a / tCross;
			if (u < cfg.dwell) {
				out.y = rP + (yTouch - rP) * smooth01(u / cfg.dwell);
				out.z = zTouch;
			} else {
				const k = smooth01((u - cfg.dwell) / (1 - cfg.dwell));
				out.y = yTouch + (yRest - yTouch) * k;
				out.z = zTouch + (zCut - zTouch) * smooth01(k / 0.35);
			}
			out.s = 1;
			out.phase = WALL_LDL_PHASE.cross;
			return out;
		}
		out.z = zCut;
		out.s = 1;
		if (a < tRest) {
			out.y = yRest;
			out.phase = WALL_LDL_PHASE.rest;
			return out;
		}
		const yDeep = L.restY1 + (L.deepY0 - L.restY1) * deepF[i];
		if (a < tDeep) {
			const k = smooth01((a - tRest) / cfg.sinkYears);
			out.y = yRest + (yDeep - yRest) * k;
			out.x = x + sideX[i] * k;
			out.phase = WALL_LDL_PHASE.sink;
			return out;
		}
		out.y = yDeep;
		out.x = x + sideX[i];
		out.phase = WALL_LDL_PHASE.deep;
		out.s = 1 - smooth01((a - tMerge) / tm.clumpTake);
		return out;
	}

	/** Droplets' amount 0..1 at an age: the merged share of the particles,
	 *  1 at the close-up's last age (pure; allocates nothing). */
	function mergedAt(age) {
		let m = 0;
		for (let i = 0; i < n; i++) if (held(i)) m += smooth01((age - entry[i] - tMerge) / tm.clumpTake);
		return m;
	}
	const mergedNorm = Math.max(1e-6, mergedAt(cfg.holdTo));
	function gatherAt(age) {
		return Math.min(1, mergedAt(age) / mergedNorm);
	}

	/* ---- the mesh ---- */
	let mesh = null;
	let material = null;
	let geometry = null;
	if (options.materials !== false) {
		geometry = new THREE.IcosahedronGeometry(rP, 1);
		geometry.deleteAttribute('uv');
		geometry.deleteAttribute('normal');
		material = createParticleMaterial();
		mesh = new THREE.InstancedMesh(geometry, material, n);
		mesh.name = 'WallCU_LDL';
		mesh.count = 0;
		mesh.visible = false;
		mesh.frustumCulled = false;
		mesh.renderOrder = 45;
		mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
		mesh.userData.exaggeration = 'enlarged';
		closeUp.anchors.particles.add(mesh);
	}

	const rec = { x: 0, y: 0, z: 0, s: 0, phase: 0, spot: -1 };
	const drawnPos = new Float32Array(3 * n);
	const drawnScale = new Float32Array(n);
	const drawnPhase = new Uint8Array(n);
	const trueM = ((LDL_TRUE_NM.min + LDL_TRUE_NM.max) / 2) * 1e-9;
	const Kx = drawnM / (trueM * WALL_MAGNIFICATION);
	const gatherParams = { gather: 0 };
	const state = { age: -1, lining: -1, drawn: 0, arriving: 0, crossing: 0, inWall: 0, gather: 0, calm: false, writes: 0 };

	const api = {
		mesh,
		count: n,
		spans,
		spots,
		radius: rP,
		drawnM,
		drawnDeg: (2 * Math.atan(rP / distance) * 180) / Math.PI,
		distance,
		state,
		drawnPos,
		drawnScale,
		drawnPhase,
		/** Per-particle data and the phase ends (years after the touch). */
		data: { entry, spot, keep, inPatch, patch: P, held, times: Object.freeze({ arrive: -cfg.arriveYears, cross: tCross, rest: tRest, deep: tDeep, merge: tMerge, end: tEnd }) },
		labels: {
			/** NOTE.note.5 {K}: drawn / (true 20.5 nm x the close-up's M). */
			K: Kx,
			Klabel: twoFigures(Kx),
			magnification: WALL_MAGNIFICATION,
			get inView() {
				return state.drawn > 0;
			},
		},
		particleAt,
		layersAt,
		gatherAt,
		setCalm(on) {
			state.calm = !!on;
		},
		/** Step 1 (V4): the lining at the patch 0 working .. 1 works less
		 *  well. Call it at 15 (the press; skip = 1): nothing drawn at 15
		 *  depends on it; the hold 15 -> 25 then holds more at the patch. */
		setLiningState(v) {
			lining = Math.max(0, Math.min(1, +v || 0));
		},
		/** Writes the particles (and the droplets' amount) for `age`, only
		 *  on a change; nothing while calm. Returns true when it wrote. */
		update(age, force = false) {
			if (state.calm && !force) return false;
			if (!force && age === state.age && lining === state.lining) return false;
			state.age = age;
			state.lining = lining;
			layersAt(age, lay);
			let m = 0;
			let arriving = 0;
			let crossing = 0;
			let inWall = 0;
			const arr = mesh ? mesh.instanceMatrix.array : null;
			for (let i = 0; i < n; i++) {
				particleAt(i, age, rec, lay);
				if (rec.s <= 0.02) continue;
				drawnPos[3 * m] = rec.x;
				drawnPos[3 * m + 1] = rec.y;
				drawnPos[3 * m + 2] = rec.z;
				drawnScale[m] = rec.s;
				drawnPhase[m] = rec.phase;
				if (rec.phase === WALL_LDL_PHASE.arrive || rec.phase === WALL_LDL_PHASE.pass) arriving++;
				else if (rec.phase === WALL_LDL_PHASE.cross) crossing++;
				else inWall++;
				if (arr) {
					const o = 16 * m;
					arr[o] = rec.s;
					arr[o + 1] = 0;
					arr[o + 2] = 0;
					arr[o + 3] = 0;
					arr[o + 4] = 0;
					arr[o + 5] = rec.s;
					arr[o + 6] = 0;
					arr[o + 7] = 0;
					arr[o + 8] = 0;
					arr[o + 9] = 0;
					arr[o + 10] = rec.s;
					arr[o + 11] = 0;
					arr[o + 12] = rec.x;
					arr[o + 13] = rec.y;
					arr[o + 14] = rec.z;
					arr[o + 15] = 1;
				}
				m++;
			}
			state.drawn = m;
			state.arriving = arriving;
			state.crossing = crossing;
			state.inWall = inWall;
			state.writes++;
			if (mesh) {
				mesh.count = m;
				mesh.visible = m > 0;
				// the whole small buffer (at most 16 x count floats): no update
				// range object per write
				if (m > 0) mesh.instanceMatrix.needsUpdate = true;
			}
			if (driveGather) {
				// the close-up at this age first (a no-op if the caller set it),
				// then the droplets' amount from the particles
				closeUp.setAge(age);
				state.gather = gatherAt(age);
				gatherParams.gather = state.gather;
				closeUp.setParams(gatherParams);
			}
			return true;
		},
		/** Numbers for the audit and the report. */
		status() {
			return {
				age: state.age,
				lining,
				drawn: state.drawn,
				arriving: state.arriving,
				crossing: state.crossing,
				inWall: state.inWall,
				of: n,
				gather: Math.round(state.gather * 100) / 100,
				K: Kx,
				Klabel: api.labels.Klabel,
				drawnMm: Math.round(drawnM * 1e4) / 10,
				drawnDeg: Math.round(api.drawnDeg * 1000) / 1000,
				spots: S,
			};
		},
		dispose() {
			if (mesh) mesh.removeFromParent();
			if (geometry) geometry.dispose();
			if (material) material.dispose();
		},
	};
	return api;
}
