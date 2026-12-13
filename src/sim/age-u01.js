/**
 * @file The Update 01 age schedule and the plaque along the cutaway
 * (owner: hemodynamics-sim-engineer; T-007; F-153 as amended, F-183,
 * F-085, F-088, D-023, bio ruling L-7; S1 F.2 geometry rule).
 *
 * Pure functions of (age, healed step); no state, no allocation with `out`.
 *
 *   burdenThroatU01(age, heal)    burden at the throat (exact at the marks)
 *   plaqueShapeU01(xi)            0..1 along the plaque, 1 at the throat
 *   burdenAlongU01(xi, age, heal) burden at xi mm from the upstream shoulder
 *   plaqueAtU01(age, out)         the stage, core, foam, cap of the S1 F.2
 *                                 table on the six marks 15..65
 *   ageLabelsU01()                one time-lapse label for the five runs
 *   ldlEntryAgeU01(u)             entry age of a wall bead (F-153 shares)
 *
 * The live Scene 2 still reads AGE_MARKS / plaqueAt (15 -> 52); it moves
 * to this schedule in Wave B2 (one switch, see T-007-api-sim.md).
 */
import {
	AGE_SCHEDULE_U01,
	MODEL_FRAME,
	MODEL_LESION,
	REMODEL_LIMIT,
	SECONDS_PER_YEAR,
} from './params.js';
import { smooth01 } from './flow.js';

const S = AGE_SCHEDULE_U01;
const FIRST = S.marks[0];
const LAST = S.marks[S.marks.length - 1];

function interval(age) {
	for (let i = 0; i < S.marks.length - 2; i++) if (age < S.marks[i + 1]) return i;
	return S.marks.length - 2;
}

function atMarks(table, age) {
	if (age <= FIRST) return table[0];
	if (age >= LAST) return table[table.length - 1];
	const i = interval(age);
	const f = (age - S.marks[i]) / (S.marks[i + 1] - S.marks[i]);
	return table[i] + (table[i + 1] - table[i]) * f;
}

/** Burden at the throat on his path: piecewise linear between the marks
 *  with the jumps of F-088 inside (each a one-year smooth ramp), exact at
 *  every mark; `heal` 0..1 adds the healed small crack of S3-12 mark 2
 *  (F-191, MODEL_LESION.healStepDb). Never above 0.99. */
export function burdenThroatU01(age, heal = 0) {
	let b;
	if (age <= FIRST) b = S.burdenThroat[0];
	else if (age >= LAST) b = S.burdenThroat[S.burdenThroat.length - 1];
	else {
		const i = interval(age);
		const a0 = S.marks[i];
		const a1 = S.marks[i + 1];
		let jumps = 0;
		let done = 0;
		for (const j of S.jumps)
			if (j.age > a0 && j.age < a1) {
				jumps += j.db;
				done += j.db * smooth01(age - j.age + 0.5);
			}
		const lin = S.burdenThroat[i + 1] - S.burdenThroat[i] - jumps;
		b = S.burdenThroat[i] + (lin * (age - a0)) / (a1 - a0) + done;
	}
	b += MODEL_LESION.healStepDb * Math.max(0, Math.min(1, heal));
	return Math.min(0.99, b);
}

const THROAT_XI = MODEL_FRAME.plaqueMm * MODEL_FRAME.throatShare;

/** Plaque shape along the vessel, xi in mm from the upstream shoulder:
 *  sin^2 rise to the throat (40 % of the length), cos^2 fall to the
 *  downstream end (authored form of a focal plaque; F-080 lengths). */
export function plaqueShapeU01(xi) {
	if (xi <= 0 || xi >= MODEL_FRAME.plaqueMm) return 0;
	if (xi <= THROAT_XI) {
		const s = Math.sin((Math.PI / 2) * (xi / THROAT_XI));
		return s * s;
	}
	const c = Math.cos((Math.PI / 2) * ((xi - THROAT_XI) / (MODEL_FRAME.plaqueMm - THROAT_XI)));
	return c * c;
}

/** Burden at xi mm along the plaque. */
export function burdenAlongU01(xi, age, heal = 0) {
	return burdenThroatU01(age, heal) * plaqueShapeU01(xi);
}

/** xi (mm, upstream side) where the shape reaches `share` (bisection). */
export function upstreamXiForShare(share) {
	let lo = 0;
	let hi = THROAT_XI;
	for (let k = 0; k < 50; k++) {
		const mid = (lo + hi) / 2;
		if (plaqueShapeU01(mid) < share) lo = mid;
		else hi = mid;
	}
	return (lo + hi) / 2;
}

/** Lumen and inner elastic sheet for a burden (S1 F.2, F-085): shares of
 *  the healthy lumen AREA; radius factors are their square roots. */
export function sectionU01(b, out) {
	if (b <= REMODEL_LIMIT) {
		out.lumenShare = 1;
		out.ielShare = 1 / (1 - b);
	} else {
		out.lumenShare = (1 - b) / (1 - REMODEL_LIMIT);
		out.ielShare = 1 / (1 - REMODEL_LIMIT);
	}
	out.lumenR = Math.sqrt(out.lumenShare);
	out.ielR = Math.sqrt(out.ielShare);
	return out;
}

/** The plaque state at an age on the U01 schedule (fields of plaqueAt
 *  that the model uses; the throat and the shoulder station). */
export function plaqueAtU01(age, out = {}, heal = 0) {
	const a = Math.max(FIRST, Math.min(LAST, age));
	out.age = a;
	out.burdenThroat = burdenThroatU01(a, heal);
	let si = 0;
	for (let i = 0; i < S.marks.length; i++) if (a >= S.marks[i] - 1e-9) si = i;
	out.mark = si;
	out.stage = S.stage[si];
	out.coreShare = atMarks(S.coreShare, a);
	out.foamCells = Math.round(atMarks(S.foamCells, a));
	out.crystalShare = atMarks(S.crystalShare, a);
	out.capCover = smooth01((a - S.capFormAges[0]) / (S.capFormAges[1] - S.capFormAges[0]));
	out.capExists = out.capCover > 0;
	const sec = sectionU01(out.burdenThroat, {});
	out.throatLumenShare = sec.lumenShare;
	out.throatNarrowing = 1 - sec.lumenR;
	const bs = out.burdenThroat * plaqueShapeU01(upstreamXiForShare(S.shoulderBurden / S.burdenThroat[S.burdenThroat.length - 1]));
	out.shoulderBurden = bs;
	out.shoulderNarrowing = 1 - sectionU01(bs, sec).lumenR;
	return out;
}

/** ONE time-lapse label for the five runs (F-153 formula): factor and
 *  months per shown second; `spread` = largest relative difference of a
 *  run's factor from the mean (A-11 asks under 2 %). */
export function ageLabelsU01() {
	let years = 0;
	let secs = 0;
	for (let i = 0; i < S.runSeconds.length; i++) {
		years += S.marks[i + 1] - S.marks[i];
		secs += S.runSeconds[i];
	}
	const factor = (years * SECONDS_PER_YEAR) / secs;
	let spread = 0;
	for (let i = 0; i < S.runSeconds.length; i++) {
		const f = ((S.marks[i + 1] - S.marks[i]) * SECONDS_PER_YEAR) / S.runSeconds[i];
		spread = Math.max(spread, Math.abs(f / factor - 1));
	}
	return {
		marks: S.marks,
		runSeconds: S.runSeconds,
		ageFactor: factor,
		monthsPerSecond: (factor / SECONDS_PER_YEAR) * 12,
		spread,
	};
}

/** Entry age of a wall LDL bead for a uniform u in [0, 1) (F-153 shares:
 *  5 % before 15, 70 % at 15-25, 25 % at 25-65). Same form as
 *  buildLdlSchedule's line, with the U01 last age. */
export function ldlEntryAgeU01(u) {
	const e = S.ldlEntry;
	const a = e.before15;
	const b = a + e.from15to25;
	if (u < a) return 13 + 40 * u;
	if (u < b) return 15 + ((u - a) / e.from15to25) * 10;
	return 25 + ((u - b) / e.from25) * (e.lastAge - 25);
}
