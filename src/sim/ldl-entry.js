/**
 * @file Cholesterol-carrying particles entering the wall on the route V
 * section during the age hold (owner: hemodynamics-sim-engineer; T-009,
 * D-051 (2); FACTS F-070, F-071, F-153, F-159, F-183; GLOSSARY G-066: no
 * name on screen; ART_BIBLE X-07 'enlarged', LDL Gold).
 *
 * What it shows: while the age hold runs 15 -> 25 (and, much more sparsely,
 * on to 35) particles drawn ENLARGED come along the lower wall of the
 * channel, cross the UNBROKEN lining (no wound: F-070, F-071) at the cut
 * face and STAY in the wall: just under the lining where the art draws the
 * fatty streak (src/bio/model-material.js, streak band) and, from about 20,
 * the ones above the core's place sink to where the core forms (CORE_LENS)
 * and fade into it. Each dot stands for very many particles (NOTE.note.14).
 * The sinkers keep the wall close-up's phases (wall-ldl.js, same constants):
 * rest under the lining until `sinkAfter` years after the entry, then down
 * to the deep inner layer over `sinkYears` (F-216), so the section at 25
 * after the close-up's fade shows them deep as the close-up did (bio
 * 2026-12-11 close-up review C-7).
 *
 * Time: every position is a PURE FUNCTION of the drawn age (model.params.
 * age, which the age hold, the dial, a seek and a skip all set) - never a
 * timer of its own. So the particles move only while the age moves (the
 * time-lapse rate of the hold), go back if the age goes back, and stand at
 * Calm view (the hold stops; this module also writes nothing while calm).
 * The few in the channel are drawn only while an age run plays (model.state
 * .ageRun: the flowing cells are hidden then); at a stop, where the blood is
 * shown in slow motion, a particle standing still in the stream would be
 * wrong, so they are not drawn there.
 *
 * Schedule (F-153 as amended, AGE_SCHEDULE_U01.ldlEntry: 5 % before 15,
 * 70 % at 15-25, 25 % at 25-65): `perYear` drawn entries per year at 15-25,
 * the other spans at the same shares per year; entries drawn up to 35
 * (D-051). Per particle, years of age after its entry (LDL_TIMING: rest
 * until clumping at 5, taking 2 more): drift along the wall `driftYears`
 * before the entry, cross the lining in `crossYears`, rest, gather.
 *
 *   const ldl = createLdlEntry(cutFlow, { distance: SECTION_V31.R });
 *   per frame: ldl.update();            // reads the model's age, writes on change
 *   ldl.labels.K / .Klabel              // NOTE.note.5 {K}: drawn / (true x M)
 *   ldl.labels.inView                   // a particle is drawn now
 *   ldl.particleAt(i, age, lumen, out)  // CPU (audits)
 *   ldl.setLiningState(0..1)            // V4 step 1 (default 1 = as before)
 *
 * Lining state (V4 step 1, T-010; F-070, F-072): the section's entries are
 * all over the plaque (the patch). From 15 on, at state 1 every scheduled
 * entry is drawn (as before); at state 0 only heldShare[0] / heldShare[1]
 * of them (the close-up's ratio, wall-ldl.js): fewer enter where the lining
 * still works. The 5 % before 15 are always in. At the 15 stop the channel
 * shows none, so the press changes nothing drawn there.
 *
 * ONE InstancedMesh 'Model_LDL_Entry' (one draw, 20 triangles a particle),
 * a small unlit ShaderMaterial with the fog chunks (world fade and calm
 * glass reach it). Preallocated; update() allocates nothing.
 */
import * as THREE from 'three';

import { AGE_SCHEDULE_U01, DEFAULT_SEED, LDL_TIMING, LDL_TRUE_NM, MODEL_LUMEN_R, SEED_MASK } from './params.js';
import { CUTAWAY, SECTION_PLACE, cutawayAgeParams } from '../bio/cutaway.js';
import { CORE_LENS } from '../bio/model-material.js';
import { addFogUniforms } from '../render/fog.js';
import { createRng } from './hash.js';
import { smooth01 } from './flow.js';
import { twoFigures } from './lanes.js';

/**
 * Design values (claim nothing; the schedule's shares are F-153's).
 *   perYear     drawn entries per year at 15-25 (the 70 % span)
 *   firstAge    earliest drawn entry (the 5 % before 15: already in the wall at 15)
 *   lastAge     last drawn entry (D-051: sparsely on to 35)
 *   driftYears  along the wall before the entry; driftRoomM its length in room metres
 *   liftR       start height over the lining, particle radii
 *   crossYears  crossing the lining: drawn 1.2 years (F-153 authored 0.6),
 *               bio 2026-12-11 (F-153 (f))
 *   drawnDeg    drawn diameter in degrees at the section's distance
 *   zone        x of the crossings, model m: inside the art's streak band
 *               (GLSL: -0.14 < x < 0.1) and over the plaque
 *   streakDepth depth of the art's streak band under the lumen surface, model m
 *   sinkLens    the core lens share above which a resting particle sinks
 *   sinkAfter   years after the entry a sinker leaves its rest under the
 *               lining: the close-up's crossYears + restYears (WALL_LDL
 *               reads it from here: one schedule for both views)
 *   sinkYears   years down to the deep inner layer (WALL_LDL.sinkYears)
 *   sinkFrom    sinks that START from this age on go to the core's place:
 *               20 (bio 2026-12-11 close-up C-7, "sinkFrom about 20": deep
 *               by 25 like the close-up; F-153 (g) was 24-25; the core
 *               appears between 25 and 35, CORE_LENS). Earlier entries over
 *               the core's place gather into the streak (gone before 25)
 *   coreFade    [from, years]: the ones in the core's place stay there,
 *               seen at the 35 stop, and fade into the growing core after
 *               it, all gone by from + years = 40 (F-153 (g); the core grows
 *               to 45, CORE_LENS)
 */
export const LDL_ENTRY = Object.freeze({
	perYear: 4.2,
	firstAge: 12,
	lastAge: 35,
	driftYears: 2.5,
	driftRoomM: 0.045,
	liftR: 5,
	crossYears: 1.2,
	drawnDeg: 0.4,
	zone: Object.freeze([-0.13, 0.09]),
	streakDepth: 0.0045,
	sinkLens: 0.5,
	sinkAfter: 2.0,
	sinkYears: 3.0,
	sinkFrom: 20,
	coreFade: Object.freeze([35, 5]),
	/** Share of the drawn arrivals that enter and stay: [beside the patch or
	 *  a working lining, at the patch after step 1] (design, bio to rule;
	 *  direction F-072: held selectively at plaque-prone sites). */
	heldShare: Object.freeze([0.25, 0.75]),
});

/** Phases of a particle (status, audits). */
export const LDL_PHASE = Object.freeze({ none: 0, drift: 1, cross: 2, rest: 3, gather: 4 });

const smoothstep = (a, b, x) => smooth01((x - a) / (b - a));

/** Core lens share at x for an inner-layer thickness T (model-material.js GLSL). */
function lensAt(x, T) {
	const L = CORE_LENS;
	return smoothstep(L.a - L.ra, L.a, x) * (1 - smoothstep(L.b, L.b + L.rb, x)) * smoothstep(0.008, 0.025, T);
}

/** Entries of the schedule: [from, to, count]. */
export function ldlEntrySpans(cfg = LDL_ENTRY) {
	const e = AGE_SCHEDULE_U01.ldlEntry;
	const rate70 = e.from15to25 / 10;
	const rateBefore = e.before15 / (15 - cfg.firstAge);
	const rateAfter = e.from25 / (e.lastAge - 25);
	const n = (rate, years) => Math.round((cfg.perYear * rate * years) / rate70);
	return [
		[cfg.firstAge, 15, Math.round((cfg.perYear * 10 * e.before15) / e.from15to25)],
		[15, 25, Math.round(cfg.perYear * 10)],
		[25, cfg.lastAge, Math.max(1, n(rateAfter, cfg.lastAge - 25))],
	].map(([a, b, c]) => ({ from: a, to: b, count: c, perYear: c / (b - a), rateShare: a < 15 ? rateBefore : a < 25 ? rate70 : rateAfter }));
}

const VERTEX = /* glsl */ `
#include <common>
#include <fog_pars_vertex>
varying vec3 vN;
void main() {
	vec4 mvPosition = modelViewMatrix * instanceMatrix * vec4( position, 1.0 );
	vN = normalize( normalMatrix * mat3( instanceMatrix ) * position );
	gl_Position = projectionMatrix * mvPosition;
	#include <fog_vertex>
}
`;

const FRAGMENT = /* glsl */ `
#include <common>
#include <fog_pars_fragment>
uniform vec3 uCol;
uniform vec3 uRim;
varying vec3 vN;
void main() {
	float f = clamp( normalize( vN ).z, 0.0, 1.0 );
	vec3 c = mix( uRim, uCol, smoothstep( 0.2, 0.75, f ) ) * ( 0.86 + 0.14 * f );
	gl_FragColor = vec4( c, 1.0 );
	#include <colorspace_fragment>
	#include <fog_fragment>
}
`;

/** LDL Gold (ART_BIBLE C.1, X-07) with a darker amber rim so a dot reads
 *  on the pale lining and on the yellow streak (art may replace it). Also
 *  the wall close-up's particles (wall-ldl.js): one source, one program. */
export function createParticleMaterial() {
	const uniforms = addFogUniforms({
		uCol: { value: new THREE.Color().setHex(0xf4cb4e, THREE.SRGBColorSpace) },
		uRim: { value: new THREE.Color().setHex(0x9a6512, THREE.SRGBColorSpace) },
		uFogAmount: { value: 1 },
	});
	const m = new THREE.ShaderMaterial({ name: 'Sim_LDL_Entry', uniforms, vertexShader: VERTEX, fragmentShader: FRAGMENT, fog: true, toneMapped: false });
	m.userData.exaggeration = 'enlarged';
	return m;
}

/**
 * @param {object} model  createCutawayFlow(...) with `art` (route V section)
 * @param {{ seed?: number, materials?: boolean, distance?: number }} [options]
 *   distance: the section's slant distance from E (m; xr's SECTION_V31.R)
 *   for the drawn size; materials false = no mesh (audits).
 */
export function createLdlEntry(model, options = {}) {
	const cfg = LDL_ENTRY;
	const seed = (options.seed === undefined ? DEFAULT_SEED : options.seed) & SEED_MASK;
	const scale = model.sectionScale || 1;
	const distance = options.distance > 0 ? options.distance : SECTION_PLACE.R;
	const drawnRoomM = 2 * distance * Math.tan(((cfg.drawnDeg / 2) * Math.PI) / 180);
	/** Particle radius in model metres (the frame is drawn `scale` larger). */
	const rP = drawnRoomM / 2 / scale;
	const driftM = cfg.driftRoomM / scale;
	const ends = model.ends || [CUTAWAY.xMin, CUTAWAY.xMax];
	const lw = CUTAWAY.lineWidth;
	const dLin = lw * 0.6;
	const R0 = MODEL_LUMEN_R;
	const tm = LDL_TIMING;
	const restEnd = tm.clump;
	const gatherYears = tm.clumpTake;

	const spans = ldlEntrySpans(cfg);
	const n = spans.reduce((a, s) => a + s.count, 0);
	const entry = new Float32Array(n);
	const ex = new Float32Array(n);
	const restF = new Float32Array(n);
	const coreD = new Float32Array(n); // > 0: sinks to this depth
	const endAge = new Float32Array(n); // last age it is drawn
	const zIn = new Float32Array(n);
	const keep = new Float32Array(n);
	const hs = cfg.heldShare;
	let lining = 1;
	const held = (i) => entry[i] < 15 || keep[i] * hs[1] < hs[0] + (hs[1] - hs[0]) * lining;

	// Section numbers through the art's JS twin (same as the drawn face).
	const sec = {};
	const artP = { age: 15, crack: 0, pale: 0, red: 0, block: 0, heal: 0, healStep: 0.04, stentOpen: 0, struts: 0, streakOff: 0 };
	const agePar = {};
	function sectionAt(x, age) {
		artP.age = age;
		if (model.artSection) {
			model.artSection(x, artP, sec);
			return sec;
		}
		// No art section (an audit with art: false): a straight tube and the
		// age table's inner layer.
		cutawayAgeParams(age, agePar);
		sec.lumenBottom = -R0;
		sec.T = agePar.intima;
		return sec;
	}

	// Entries: stratified in age per span, spread along the zone by the
	// golden ratio (even, never two crossings at one spot), seeded jitter.
	{
		const rng = createRng((seed ^ 0x1d1e) >>> 0);
		// Inside the drawn piece (route V: SECTION_PIECE through the model's
		// ends, D-051), drift start included, and over the plaque.
		const x0 = Math.max(cfg.zone[0], ends[0] + driftM + 0.02, CUTAWAY.plaqueStart + 0.02);
		const x1 = Math.min(cfg.zone[1], ends[1] - 0.02, CUTAWAY.plaqueEnd - 0.02);
		const core35 = cutawayAgeParams(35, {});
		const grow = Math.min(1, Math.max(0, core35.coreShare * 2));
		let i = 0;
		let g = rng();
		for (const s of spans)
			for (let k = 0; k < s.count; k++, i++) {
				entry[i] = s.from + ((k + 0.2 + 0.6 * rng()) / s.count) * (s.to - s.from);
				keep[i] = (0.3 + 0.618034 * i) % 1;
				g = (g + 0.6180339887) % 1;
				ex[i] = x0 + (x1 - x0) * g;
				restF[i] = 0.3 + 0.45 * rng();
				zIn[i] = (2 + 3 * rng()) * rP;
				// Sinks to the core's place if it rests above it and gathers
				// once the core forms: depth in the core's upper part at 35.
				const T = sectionAt(ex[i], 35).T;
				const lens = lensAt(ex[i], T);
				if (lens >= cfg.sinkLens && entry[i] + cfg.sinkAfter >= cfg.sinkFrom) {
					const bot = T * (1 - CORE_LENS.gap);
					const top = bot - Math.max(bot - 0.3 * T, 0) * grow * lens;
					coreD[i] = top + 0.35 * (bot - top);
				} else coreD[i] = 0;
				// Sinkers: in the core's place until the core takes them (all
				// gone by coreFade end); the others gather into the streak.
				endAge[i] = coreD[i] > 0 ? cfg.coreFade[0] + cfg.coreFade[1] : entry[i] + restEnd + gatherYears;
			}
	}

	/** Rest depth under the lining at age (inside the streak band and above
	 *  the inner elastic sheet; the band is thin at 15). */
	function restDepth(i, T) {
		const lo = dLin + 0.5 * rP;
		const hi = Math.max(lo, Math.min(cfg.streakDepth, T) - 0.5 * rP);
		return lo + (hi - lo) * restF[i];
	}

	/** Scale of a sinker at age: whole until coreFade[0], gone by its end. */
	function fadeIntoCore(age) {
		return 1 - smooth01((age - cfg.coreFade[0]) / cfg.coreFade[1]);
	}

	/**
	 * Particle i at `age` (CPU, pure): out { x, y, z, s (scale 0..1), phase,
	 * lumenBottom, depth (below the lining surface, < 0 above it) }.
	 * `lumen` false: a particle still in the channel is not drawn (s 0).
	 */
	function particleAt(i, age, lumen, out) {
		const a = age - entry[i];
		out.phase = LDL_PHASE.none;
		out.s = 0;
		out.x = ex[i];
		out.z = rP * 1.05;
		out.depth = 0;
		if (a < -cfg.driftYears || age >= endAge[i] || !held(i)) {
			out.y = 0;
			out.lumenBottom = 0;
			return out;
		}
		const x = ex[i];
		if (a < 0) {
			// Drift: along the wall towards the entry spot, coming down from
			// the stream onto the lining and out of the channel's depth to the
			// cut plane.
			const u = 1 + a / cfg.driftYears;
			out.x = x - driftM * (1 - u);
			const S = sectionAt(out.x, age);
			out.lumenBottom = S.lumenBottom;
			const k = smooth01(u);
			out.y = S.lumenBottom + rP * (1.0 + cfg.liftR * (1 - k));
			out.z = -zIn[i] * (1 - k) + rP * 1.05 * k;
			out.depth = S.lumenBottom - out.y;
			out.phase = LDL_PHASE.drift;
			out.s = lumen ? smooth01(u / 0.25) : 0;
			return out;
		}
		const S = sectionAt(x, age);
		out.lumenBottom = S.lumenBottom;
		const dRest = restDepth(i, S.T);
		if (a < cfg.crossYears) {
			// Held at the lining a moment, then carried through it.
			const u = a / cfg.crossYears;
			const k = smooth01((u - 0.2) / 0.8);
			const d = -rP + (dRest + rP) * k;
			out.depth = d;
			out.y = S.lumenBottom - d;
			out.phase = LDL_PHASE.cross;
			out.s = coreD[i] > 0 ? fadeIntoCore(age) : 1;
			return out;
		}
		const sinker = coreD[i] > 0;
		if (a < (sinker ? cfg.sinkAfter : restEnd)) {
			out.depth = dRest;
			out.y = S.lumenBottom - dRest;
			out.phase = LDL_PHASE.rest;
			out.s = sinker ? fadeIntoCore(age) : 1;
			return out;
		}
		// Gather: into the streak where it rests (shrinks), or down to the
		// core's place on the close-up's phases (sinkAfter, sinkYears), where
		// it stays until the core grows round it (coreFade, 35 -> 40).
		let d = dRest;
		if (sinker) {
			d = dRest + (Math.min(coreD[i], S.T - rP) - dRest) * smooth01((a - cfg.sinkAfter) / cfg.sinkYears);
			out.s = fadeIntoCore(age);
		} else out.s = 1 - smooth01((a - restEnd) / gatherYears);
		out.depth = d;
		out.y = S.lumenBottom - d;
		out.phase = LDL_PHASE.gather;
		return out;
	}

	/* ---- the mesh ---- */
	let mesh = null;
	let material = null;
	let geometry = null;
	if (options.materials !== false) {
		geometry = new THREE.IcosahedronGeometry(rP, 0);
		geometry.deleteAttribute('uv');
		geometry.deleteAttribute('normal');
		material = createParticleMaterial();
		mesh = new THREE.InstancedMesh(geometry, material, n);
		mesh.name = 'Model_LDL_Entry';
		mesh.count = 0;
		mesh.visible = false;
		mesh.frustumCulled = false;
		mesh.renderOrder = 45;
		mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
		mesh.userData.exaggeration = 'enlarged';
		model.group.add(mesh);
	}

	const rec = { x: 0, y: 0, z: 0, s: 0, phase: 0, lumenBottom: 0, depth: 0 };
	const drawnPos = new Float32Array(3 * n);
	const drawnScale = new Float32Array(n);
	const drawnPhase = new Uint8Array(n);
	const K = drawnRoomM / (((LDL_TRUE_NM.min + LDL_TRUE_NM.max) / 2) * 1e-9 * model.labels.magnification);
	const state = { age: -1, lumen: false, lining: -1, drawn: 0, inWall: 0, inLumen: 0, calm: false, writes: 0 };

	const api = {
		mesh,
		count: n,
		spans,
		radius: rP,
		drawnRoomM,
		state,
		drawnPos,
		drawnScale,
		drawnPhase,
		/** Per-particle data (audits). */
		data: { entry, ex, coreD, endAge, ends, driftM, held },
		labels: {
			/** NOTE.note.5 {K}: drawn / (true size x the section's M). */
			K,
			Klabel: twoFigures(K),
			get inView() {
				return state.drawn > 0;
			},
		},
		particleAt,
		setCalm(on) {
			state.calm = !!on;
		},
		/** Step 1 (V4): 0 the lining works .. 1 works less well (default). */
		setLiningState(v) {
			lining = Math.max(0, Math.min(1, +v || 0));
		},
		/** Writes the drawn particles for the model's age (only on a change;
		 *  nothing while calm). Returns true when it wrote. */
		update(force = false) {
			if ((state.calm || model.state.calm) && !force) return false;
			const age = model.params.age;
			const lumen = !!model.state.ageRun;
			if (!force && age === state.age && lumen === state.lumen && lining === state.lining) return false;
			state.age = age;
			state.lining = lining;
			state.lumen = lumen;
			let m = 0;
			let inWall = 0;
			let inLumen = 0;
			const arr = mesh ? mesh.instanceMatrix.array : null;
			for (let i = 0; i < n; i++) {
				particleAt(i, age, lumen, rec);
				if (rec.s <= 0.02) continue;
				drawnPos[3 * m] = rec.x;
				drawnPos[3 * m + 1] = rec.y;
				drawnPos[3 * m + 2] = rec.z;
				drawnScale[m] = rec.s;
				drawnPhase[m] = rec.phase;
				if (rec.phase === LDL_PHASE.drift) inLumen++;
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
			state.inWall = inWall;
			state.inLumen = inLumen;
			state.writes++;
			if (mesh) {
				mesh.count = m;
				mesh.visible = m > 0;
				if (m > 0) {
					mesh.instanceMatrix.clearUpdateRanges();
					mesh.instanceMatrix.addUpdateRange(0, 16 * m);
					mesh.instanceMatrix.needsUpdate = true;
				}
			}
			return true;
		},
		/** Numbers for the audit and the report. */
		status() {
			return { age: state.age, drawn: state.drawn, inWall: state.inWall, inLumen: state.inLumen, of: n, K: api.labels.Klabel, radiusMm: Math.round(rP * 1e4) / 10 };
		},
		dispose() {
			if (mesh) mesh.removeFromParent();
			if (geometry) geometry.dispose();
			if (material) material.dispose();
		},
	};
	return api;
}
