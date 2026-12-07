/**
 * @file The in-body heart's LAD at L2 (blood column, plug, overlay) and the
 * flow streak speeds and strip values per level of route V (owner:
 * hemodynamics-sim-engineer; T-008 Wave B; D-040; ART_BIBLE V.9.4, V.9.5,
 * V.9.7; FACTS F-189 D-040 clauses (i)-(vi), F-195, F-200, F-204 (10)-(13),
 * F-205, F-042, F-045, F-210 (4); UI_RULES UI-152).
 *
 *   const lad = createLadStory();          // own clock, seconds
 *   lad.setAge(65)                         // the column's narrowing (U01)
 *   lad.setState('blocked', { animate })   // 'open' | 'blocked' | 'reopened'
 *   lad.setLevel('L2')                     // overlay never at L0
 *   per frame: lad.update(delta)           // frozen in calm (setFrozen)
 *   lad.uniforms  uLadColumn, uLadFlow, uLadOverlay (the art's shader)
 *   lad.heart     { uniforms: uContract, uScar, uSupply; overlay } for the
 *                 in-body heart's Bio_HeartModel material (same names as
 *                 cardiac.js hearts), ramped in SECONDS (V.9.7)
 *   lad.stLevel   0..1 for ecg.setSt (comes in over the same seconds)
 *   lad.labels.timeMode  'model' while the sequence plays («Загвар»),
 *                 'real' otherwise («Бодит хурд»)
 *
 *   streakTable()        per level: one factor, per class mean / peak /
 *                        between-beat speeds (m/s in the body model's own
 *                        units, before the level's M), note15 flag
 *   streakSpeed(cls, level, phase) the speed at a beat phase (CPU twin of
 *                        the art's streak function)
 *   levelLabels(level)   magnification and time values of L0 / L1 / L2
 */
import * as THREE from 'three';

import { CARDIAC, LAD_STORY, MODEL_FRAME, STREAKS } from './params.js';
import { burdenThroatU01, sectionU01 } from './age-u01.js';
import { dubOf, ventricularSqueeze } from './cardiac.js';
import { smooth01 } from './flow.js';
import { twoFigures } from './lanes.js';

const DEG = Math.PI / 180;
const secTmp = {};

/** Diameter narrowing at the throat for an age on the U01 schedule (the
 *  cutaway's value: F-189 D-040 (i)). */
export function ladNarrowing(age, heal = 0) {
	sectionU01(burdenThroatU01(age, heal), secTmp);
	return 1 - secTmp.lumenR;
}

/** Ramp from a to b over `seconds`, t seconds after it started. */
function ramp(t, t0, seconds) {
	return smooth01((t - t0) / seconds);
}

/**
 * @param {{ age?: number }} [options]
 */
export function createLadStory(options = {}) {
	const S = LAD_STORY;
	const uniforms = {
		/** x diameter narrowing at the throat 0..1, y plaque length mm (the
		 *  column narrows over it, sin^2 to the throat at z of its length,
		 *  cos^2 beyond: age-u01.js plaqueShapeU01), z plug 0..1 (fill at
		 *  the throat, never a worm), w pulse light passes the spot 0/1..1. */
		uLadColumn: { value: new THREE.Vector4(0, MODEL_FRAME.plaqueMm, MODEL_FRAME.throatShare, 0) },
		/** Streak factors: x upstream of the spot, y beyond it (both x the
		 *  level's coronary speeds), z pulse light beyond the spot, w unused. */
		uLadFlow: { value: new THREE.Vector4(1, 1, 1, 0) },
		/** Overlay of the territory: x dashed outline 0..1, y hatch level
		 *  0..1, z overlay code (cardiac OVERLAY), w shown at this level 0/1. */
		uLadOverlay: { value: new THREE.Vector4(0, 0, 0, 0) },
	};
	const heart = {
		name: 'body',
		uniforms: {
			uContract: { value: new THREE.Vector4(1, 1, 1, 1) },
			uScar: { value: new THREE.Vector2(0, CARDIAC.scarThreshold) },
			uSupply: { value: new THREE.Vector4(0, 0, 0, 0) },
		},
		overlay: { lad: 0, lcx: 0, rca: 0, atria: 0, spots: 0, spotCount: 0 },
	};
	const state = {
		age: options.age === undefined ? 65 : options.age,
		name: 'open',
		level: 'L0',
		/** Seconds since the state change (sequence clock; frozen in calm). */
		t: 1e3,
		animate: false,
		frozen: false,
		narrowing: 0,
		plug: 0,
		upstream: 1,
		beyond: 1,
		pulseBeyond: 1,
		outline: 0,
		hatch: 0,
		contract: 1,
		stLevel: 0,
		/** The sequence is playing (strip «Загвар», F-189 (iv)). */
		playing: false,
		/** Seconds the whole sequence lasts. */
		duration: 0,
	};
	// Blocked sequence marks (V.9.7 order).
	const B0 = 0;
	const B1 = S.plugSeconds;
	const B2 = B1 + S.beyondSeconds;
	const B3 = B2 + S.outlineSeconds;
	const B4 = B3 + S.hatchSeconds;

	function evaluate() {
		const t = state.t;
		state.narrowing = ladNarrowing(state.age);
		if (state.name === 'open') {
			state.plug = 0;
			state.upstream = 1;
			state.beyond = 1;
			state.pulseBeyond = 1;
			state.outline = 0;
			state.hatch = 0;
			state.contract = 1;
			state.stLevel = 0;
			state.duration = 0;
		} else if (state.name === 'blocked') {
			const tt = state.animate ? t : 1e3;
			state.plug = ramp(tt, B0, S.plugSeconds);
			state.upstream = 1 - (1 - S.upstreamBlocked) * state.plug;
			state.beyond = 1 - ramp(tt, B1, S.beyondSeconds);
			state.pulseBeyond = state.plug > 0.5 ? 0 : 1;
			state.outline = ramp(tt, B2, S.outlineSeconds);
			state.hatch = ramp(tt, B3, S.hatchSeconds);
			state.contract = 1 + (S.ladWeight - 1) * ramp(tt, B3, S.hatchSeconds);
			state.stLevel = ramp(tt, 0, B4);
			state.duration = B4;
		} else {
			// Reopened (F-189 (v), F-195): the plug is gone with the stent,
			// the column open at the healthy radius (F-123), streaks resume
			// beyond over about 1 s; the territory keeps its single hatch and
			// barely contracts (stunned); the ECG panel is absent (F-210 (5)).
			const tt = state.animate ? t : 1e3;
			const open = ramp(tt, 0, S.reopenSeconds);
			state.narrowing *= 0;
			state.plug = 1 - open;
			state.upstream = S.upstreamBlocked + (1 - S.upstreamBlocked) * open;
			state.beyond = open;
			state.pulseBeyond = open > 0.5 ? 1 : 0;
			state.outline = 1;
			state.hatch = 1;
			state.contract = S.ladWeight;
			state.stLevel = 0;
			state.duration = S.reopenSeconds;
		}
		state.playing = state.animate && state.t < state.duration;
		const show = state.level === 'L1' || state.level === 'L2' ? 1 : 0;
		const code = state.name === 'open' ? 0 : 1;
		uniforms.uLadColumn.value.x = state.narrowing;
		uniforms.uLadColumn.value.z = state.plug;
		uniforms.uLadColumn.value.w = state.pulseBeyond;
		uniforms.uLadFlow.value.set(state.upstream, state.beyond, state.pulseBeyond, 0);
		uniforms.uLadOverlay.value.set(state.outline, state.hatch, code, show);
		heart.uniforms.uContract.value.x = state.contract;
		heart.uniforms.uSupply.value.x = show * state.hatch;
		heart.overlay.lad = show && code ? 1 : 0;
	}

	const api = {
		state,
		uniforms,
		heart,
		/** Age on the U01 schedule (under an age run or a fade only). */
		setAge(age) {
			state.age = age;
			evaluate();
		},
		/** 'open' | 'blocked' | 'reopened'; animate true = the V.9.7
		 *  sequence plays in front of the student (strip «Загвар»), false =
		 *  the finished state (after a world fade: «Бодит хурд»). */
		setState(name, { animate = false } = {}) {
			if (!['open', 'blocked', 'reopened'].includes(name)) throw new Error(`ladStory: unknown state "${name}"`);
			state.name = name;
			state.animate = !!animate;
			state.t = 0;
			evaluate();
		},
		/** 'L0' | 'L1' | 'L2' | 'L3' | 'ride': the overlay shows only at L1
		 *  and L2 (V.9.7: never at L0); changed under a fade only. */
		setLevel(level) {
			state.level = level;
			evaluate();
		},
		/** Calm: the overlay and every ramp hold where they are. */
		setFrozen(on) {
			state.frozen = !!on;
		},
		update(delta) {
			if (!state.frozen && delta > 0) state.t += Math.min(delta, 0.1);
			evaluate();
			return state;
		},
		/** Deterministic: t seconds after the state change. */
		seek(t) {
			state.t = Math.max(0, t);
			evaluate();
		},
		get stLevel() {
			return state.stLevel;
		},
		labels: {
			get timeMode() {
				return state.playing ? 'model' : 'real';
			},
			/** NOTE.note.33 in every "what if" frame (F-189 (vi)). */
			get whatIf() {
				return state.name !== 'open';
			},
		},
	};
	evaluate();
	return api;
}

/* ------------------------------------------------------------------ */
/* Streak speeds per level (F-204 (10)-(13), F-205, UI-152).           */
/* ------------------------------------------------------------------ */

/** Beat-phase weight of a class's surge, 0..1, at t seconds after S1 of a
 *  beat of `period` (systole: the ejection between S1 and S2; diastole:
 *  the coronary inflow after S2, F-204 (12), F-045; steady: 0). */
export function streakWave(wave, t, period) {
	const dub = dubOf(period);
	if (wave === 'systole') {
		if (t <= 0 || t >= dub) return 0;
		const s = Math.sin((Math.PI * t) / dub);
		return s * s;
	}
	if (wave === 'diastole') {
		// Inflow as the muscle relaxes: rises after S2 with the release of
		// the squeeze, falls through diastole (design shape).
		if (t <= dub) return 0;
		const u = (t - dub) / (period - dub);
		return Math.sin(Math.PI * Math.min(1, u)) * (1 - ventricularSqueeze(t, dub));
	}
	return 0;
}

function meanWave(wave, period) {
	const n = 400;
	let s = 0;
	for (let i = 0; i < n; i++) s += streakWave(wave, ((i + 0.5) / n) * period, period);
	return s / n;
}

/**
 * The streak table (F-204 (10)-(11)): per level the one factor f (1 where
 * every class in view keeps its true mean with a visible surge under the
 * cap), and per class the drawn mean, peak and between-beat speeds in the
 * body model's own m/s (the level's magnification M multiplies them on
 * screen; the shader uses s(t) = base + (peak - base) x wave(t)). The cap
 * at the class's nearest distance: capDegS x dist / M.
 */
export function streakTable({ period = 60 / CARDIAC.restRate, minSurge = STREAKS.minSurge, capDegS = STREAKS.capDegS } = {}) {
	const cap = capDegS * DEG;
	const out = {};
	for (const [level, L] of Object.entries(STREAKS.levels)) {
		const rows = {};
		// The level's factor: the largest f at which every class's mean, with
		// a surge of minSurge under the cap, fits (F-204 (11)).
		let f = 1;
		for (const [cls, dist] of Object.entries(L.dist)) {
			const C = STREAKS.classes[cls];
			const capLocal = (cap * dist) / L.M;
			const w = meanWave(C.wave, period);
			const mMax = C.wave === 'steady' ? capLocal : (capLocal * (1 + (minSurge - 1) * w)) / minSurge;
			if (C.mean > mMax) f = Math.min(f, mMax / C.mean);
		}
		// Two figures, rounded DOWN (never faster than the cap).
		if (f < 1) {
			const p = Math.pow(10, Math.floor(Math.log10(f)) - 1);
			f = +(Math.floor(f / p + 1e-9) * p).toPrecision(2);
		}
		for (const [cls, dist] of Object.entries(L.dist)) {
			const C = STREAKS.classes[cls];
			const capLocal = (cap * dist) / L.M;
			const m = C.mean * f;
			const w = meanWave(C.wave, period);
			let peak;
			let base;
			if (C.wave === 'steady') {
				peak = m;
				base = m;
			} else {
				// Peaks capped, means true (F-204 (10)); keeps moving between
				// beats (F-204 (4)); surge >= minSurge.
				peak = Math.min(C.peakRatio * m, capLocal);
				base = (m - peak * w) / (1 - w);
				if (base < STREAKS.minBetween * m) {
					base = STREAKS.minBetween * m;
					peak = (m - base * (1 - w)) / w;
				}
				if (peak < minSurge * base) {
					base = m / (1 + (minSurge - 1) * w);
					peak = minSurge * base;
				}
			}
			rows[cls] = {
				dist,
				trueMean: C.mean,
				mean: m,
				peak,
				base,
				wave: C.wave,
				waveMean: w,
				capLocal,
				meanDegS: ((m * L.M) / dist) / DEG,
				peakDegS: ((peak * L.M) / dist) / DEG,
				baseDegS: ((base * L.M) / dist) / DEG,
			};
		}
		// Which class sets the factor (report).
		let limitedBy = null;
		if (f < 1)
			for (const [cls, dist] of Object.entries(L.dist)) {
				const C = STREAKS.classes[cls];
				const capLocal = (cap * dist) / L.M;
				const w = meanWave(C.wave, period);
				const mMax = C.wave === 'steady' ? capLocal : (capLocal * (1 + (minSurge - 1) * w)) / minSurge;
				if (!limitedBy || mMax / C.mean < limitedBy.f) limitedBy = { cls, f: mMax / C.mean };
			}
		out[level] = { M: L.M, factor: f, note15: f < 1, limitedBy: limitedBy && limitedBy.cls, rows };
	}
	return out;
}

/** Drawn streak speed (model m/s) of a class at a level at t seconds after
 *  S1 (CPU twin of the art's shader function). */
export function streakSpeed(table, level, cls, t, period = 60 / CARDIAC.restRate) {
	const r = table[level].rows[cls];
	if (!r) return 0;
	return r.base + (r.peak - r.base) * streakWave(r.wave, t, period);
}

/** The streak rows as uniforms (vec4 per class: base, peak, wave code 0
 *  steady / 1 systole / 2 diastole, factor) for a level; set under the
 *  level's fade. Order: aorta, aortaDesc, coronary, artery, vein. */
export const STREAK_CLASS_ORDER = Object.freeze(['aorta', 'aortaDesc', 'coronary', 'artery', 'vein']);
export function streakUniformValues(table, level, out = new Float32Array(4 * STREAK_CLASS_ORDER.length)) {
	const T = table[level];
	STREAK_CLASS_ORDER.forEach((cls, i) => {
		const r = T.rows[cls];
		out[4 * i] = r ? r.base : 0;
		out[4 * i + 1] = r ? r.peak : 0;
		out[4 * i + 2] = r ? (r.wave === 'systole' ? 1 : r.wave === 'diastole' ? 2 : 0) : 0;
		out[4 * i + 3] = T.factor;
	});
	return out;
}

/**
 * Strip values of a level of route V (F-200, F-204 (11), F-208 (16)):
 * magnification (two figures; «Бодит хэмжээ» at L0 for the life-size body
 * only), the time value ('real' = «Бодит хурд»; the heart, the ECG and the
 * sound run at real time - a slowed clock is REJECTED, F-204 (11)) and
 * whether V.note.15 («Зураасыг удаашруулж зурсан.») must be in the turns.
 * `M` = the level's world scale as built (xr / art; default the design
 * value of STREAKS.levels). The ride's values: ride.labels.
 */
export function levelLabels(level, { M, table = streakTable() } = {}) {
	const L = STREAKS.levels[level];
	if (!L) throw new Error(`levelLabels: unknown level "${level}"`);
	const m = M || L.M;
	return {
		level,
		magnification: m,
		magnificationLabel: twoFigures(m),
		lifeSize: m === 1,
		timeMode: 'real',
		streakFactor: table[level].factor,
		note15: table[level].note15,
	};
}
