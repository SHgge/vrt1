/**
 * @file Label strip values from the running build (owner: lesson-designer;
 * UI_RULES UI-52, SCENES rule 9). Every value is read from the simulation
 * or the dial state, never typed: magnification, scale "1 m here = ...",
 * time mode and factor, thinning "1/N". Value forms: SCRIPT section 5
 * (`STRIP.fld.*`, no spaces round «=», no thousands space in 1/N).
 *
 * Scenes 2-4 (T-006 step 1d), each a formula of FACTS over the AUTHORED
 * lengths that the sim exports (the callers pass them; nothing is typed):
 *   age clock    F-153: months per second of a run = years x 12 / seconds;
 *                one label for all runs only if every run is within 5 %
 *                (SCENES I.7 B), whole years only within 5 % (SCRIPT {Y})
 *   replay       F-154: R = laboratory seconds covered / seconds shown, one
 *                factor for the whole replay only if the stage factors lie
 *                within 10 % of each other; two significant figures
 *   station      UI-16 / S1 C.7: near-wall speeds x (R0 / R_local)^3 at the
 *                seat; up to a 10 % diameter reduction K stays, beyond it
 *                K is raised to at least K x factor (shown on the strip)
 *   foot         UI-31: a picture's own magnification = drawn size on the
 *                panel / real size, two significant figures
 */
import { META, STRINGS, fill, groupDigits } from '../lesson/strings.js';

/** The dial's five magnifications (S0-06; F-156, F-143, F-177) and their
 *  scale values (1 m in the view = 1/mag m in reality). Mark 0 is the heart
 *  MODEL drawn at twice life size (world0.js HEART_MODEL_MAG, bio T-005
 *  review B-2). */
export const MAG_MARKS = Object.freeze([2, 10, 100, 1000, 20000]);
const SCALE_BY_MAG = {
	1: 'STRIP.fld.scale.5',
	2: 'STRIP.fld.scale.6',
	10: 'STRIP.fld.scale.4',
	100: 'STRIP.fld.scale.3',
	1000: 'STRIP.fld.scale.2',
	20000: 'STRIP.fld.scale.1',
};

export function magValue(mag) {
	return fill('STRIP.fld.mag', { MAG: groupDigits(mag, { plain4: true }) })[0];
}

export function scaleValue(mag) {
	const id = SCALE_BY_MAG[mag];
	// Update 01 models (the cutaway 40x, the hearts 3x): «1 м={MM} мм»
	// (STRIP.fld.scale.8), MM = 1000 / mag, computed, never typed.
	if (!id && mag > 0 && mag <= 1000 && META['STRIP.fld.scale.8']) return fill('STRIP.fld.scale.8', { MM: groupDigits(1000 / mag) })[0];
	if (!id) throw new Error(`strip: no scale value for ${mag}x`);
	return STRINGS[id];
}

/**
 * time: 'stopped' | 'real' | 'slow' (with the factor K) | 'model' (a still
 * model picture or the tear of S3-03: no clock claimed, STRIP.fld.time.8,
 * bio T-005 review M-1) | 'lapse' (the age clock, `lapse` from
 * ageClock()) | 'replay' (the clot replay, factor R) | 'sped' (the muscle
 * clock of S3-06, turned by hand, no factor: STRIP.fld.time.6) |
 * 'shortened' (Scene 4 and the stuck white cell of S2-04: time.7).
 */
export function timeValue(mode, K, extra = {}) {
	if (mode === 'stopped') return STRINGS['STRIP.fld.time.1'];
	if (mode === 'model') return STRINGS['STRIP.fld.time.8'];
	if (mode === 'real') return STRINGS['STRIP.fld.time.2'];
	if (mode === 'sped') return STRINGS['STRIP.fld.time.6'];
	if (mode === 'shortened') return STRINGS['STRIP.fld.time.7'];
	if (mode === 'lapse') return lapseValue(extra.lapse);
	if (mode === 'replay') return replayValue(extra.R);
	return fill('STRIP.fld.time.3', { F: groupDigits(K) })[0];
}

/** Thinning: '1/N' (N never grouped; 1 where cells are drawn at true
 *  density), or the dash when NO cells are drawn (SCRIPT STRIP.fld.thin.2);
 *  `scene4`: the dash of STRIP.fld.thin.3 (cells and platelets too small to
 *  see at this magnification). */
export function thinValue(N, { scene4 = false } = {}) {
	if (scene4) return STRINGS['STRIP.fld.thin.3'];
	if (!N) return STRINGS['STRIP.fld.thin.2'];
	return fill('STRIP.fld.thin.1', { N: String(Math.round(N)) })[0];
}

/** A number rounded to two significant figures (SCRIPT {R}, {PMAG}). */
export function twoFigures(n) {
	if (!(n > 0)) return 0;
	const p = Math.pow(10, Math.max(0, Math.floor(Math.log10(n)) - 1));
	return Math.round(n / p) * p;
}

/** Two significant figures, rounded UP (a factor that must be "at least"). */
function twoFiguresUp(n) {
	const p = Math.pow(10, Math.max(0, Math.floor(Math.log10(n)) - 1));
	return Math.ceil(n / p - 1e-9) * p;
}

/* ---- Scene 2: the age clock (FACTS F-153, SCENES I.7 B, SCRIPT {MO} {Y}) */

/** Share within which runs may share ONE label, and whole years may stand
 *  for the computed value (SCENES I.7 B; SCRIPT {Y}: about 5 %). */
export const AGE_LABEL_TOLERANCE = 0.05;

/**
 * The age clock's label from the authored runs of the age dial.
 * @param {{ years: number, seconds: number }[]} runs the dial's runs, in
 *   order (S1 F.2: three runs of 10 years in 6.0 s, one of 7 years in 4.2 s)
 * @returns {{ perRun: number[], uniform: boolean, MO: number, Y: number|null,
 *   factor: number }} months per second of each run; whether ONE label
 *   holds for all runs; the label's months (rounded) and whole years when
 *   they are within 5 %; the time-lapse factor A of F-153 for the mean run
 */
export function ageClock(runs) {
	if (!runs || !runs.length) throw new Error('strip: ageClock needs the dial runs');
	const perRun = runs.map((r) => (r.years * 12) / r.seconds);
	const lo = Math.min(...perRun);
	const hi = Math.max(...perRun);
	const totalYears = runs.reduce((a, r) => a + r.years, 0);
	const totalSeconds = runs.reduce((a, r) => a + r.seconds, 0);
	const mean = (totalYears * 12) / totalSeconds;
	const uniform = (hi - lo) / mean <= AGE_LABEL_TOLERANCE;
	const MO = Math.round(mean);
	const years = mean / 12;
	const wholeYears = Math.round(years);
	const Y = wholeYears >= 1 && Math.abs(wholeYears - years) / years <= AGE_LABEL_TOLERANCE ? wholeYears : null;
	return { perRun, uniform, MO, Y, factor: years * 31557600 };
}

/** The strip value of a running age-dial step: «Секундэд {MO} сар», or
 *  «Секундэд {Y} жил» when whole years are within 5 % (SCRIPT time.9). */
export function lapseValue(lapse) {
	if (!lapse) throw new Error('strip: lapse value needs ageClock()');
	if (lapse.Y) return fill('STRIP.fld.time.9', { Y: lapse.Y })[0];
	return fill('STRIP.fld.time.4', { MO: lapse.MO })[0];
}

/* ---- Scene 3: the replay of the clot (FACTS F-154, S1 F.3, SCRIPT {R}) */

/** Stage factors may share ONE label only within 10 % (F-154). */
export const REPLAY_TOLERANCE = 0.1;

/**
 * The replay factor from the authored stage lengths.
 * @param {{ fromMin: number, toMin: number, seconds: number }[]} stages the
 *   laboratory minutes each stage covers and its seconds of animation
 *   (S1 F.3: 0-1 min in 1.3 s, 1-3 in 2.6 s, 3-7.6 in 5.9 s, 7.6-17 in 12.0 s)
 * @returns {{ perStage: number[], uniform: boolean, R: number }} R: two
 *   significant figures of (laboratory seconds) / (seconds shown)
 */
export function replayFactor(stages) {
	if (!stages || !stages.length) throw new Error('strip: replayFactor needs the stages');
	const perStage = stages.map((s) => ((s.toMin - s.fromMin) * 60) / s.seconds);
	const lab = stages.reduce((a, s) => a + (s.toMin - s.fromMin) * 60, 0);
	const shown = stages.reduce((a, s) => a + s.seconds, 0);
	const R = twoFigures(lab / shown);
	const lo = Math.min(...perStage);
	const hi = Math.max(...perStage);
	return { perStage, uniform: (hi - lo) / lo <= REPLAY_TOLERANCE, R };
}

/** «{R}× хурдан» (STRIP.fld.time.5). */
export function replayValue(R) {
	if (!(R > 0)) throw new Error('strip: replay value needs R');
	return fill('STRIP.fld.time.5', { R: groupDigits(R) })[0];
}

/** The replay's sentence form, the note at the switch (NOTE.note.26). */
export function replayNote(R) {
	return fill('NOTE.note.26', { R: groupDigits(R) })[0];
}

/* ---- Scenes 2-3: the seat at the deposit's shoulder (UI-16, S1 C.7) ---- */

/** Up to this diameter reduction at the seat K is not raised (S1 C.7). */
export const STATION_MAX_REDUCTION = 0.1;

/** Near-wall speed factor at the seat: (R0 / R_local)^3. */
export function stationFactor(diameterRatio) {
	if (!(diameterRatio > 0)) throw new Error('strip: station needs the local diameter ratio');
	return Math.pow(1 / diameterRatio, 3);
}

/**
 * The slow-motion factor in force at the seat (UI-16): K itself while the
 * local diameter is reduced by at most 10 %; otherwise at least
 * K x (R0 / R_local)^3, rounded UP to two significant figures, which the
 * strip then shows (and the step changes only under a world fade).
 * @returns {{ K: number, factor: number, raised: boolean }}
 */
export function stationK(K, diameterRatio) {
	const factor = stationFactor(diameterRatio);
	if (1 - diameterRatio <= STATION_MAX_REDUCTION + 1e-9) return { K, factor, raised: false };
	return { K: twoFiguresUp(K * factor), factor, raised: true };
}

/* ---- UI-31: the foot of a picture at another magnification ------------- */

/**
 * The FOOT of a figure page from the picture's drawing scale.
 * @param {{ pxPerMetre: number }} panel the panel the picture is drawn on
 * @param {number} pxPerUm canvas pixels per micrometre of reality at the
 *   picture centre
 * @param {number} barUm the real length of the drawn scale bar (a round
 *   length the caller chooses: 10 to 30 % of the picture width)
 * @returns {{ scale: string, mag: string, barPx: number, pmag: number }}
 */
export function figureFoot(panel, pxPerUm, barUm) {
	const pmag = twoFigures((pxPerUm / panel.pxPerMetre) * 1e6);
	return {
		scale: fill('FOOT.fld.scale', { BAR: groupDigits(barUm, { plain4: true }) })[0],
		mag: fill('FOOT.fld.mag', { PMAG: groupDigits(pmag) })[0],
		barPx: barUm * pxPerUm,
		pmag,
	};
}

/** A round scale-bar length (1, 2 or 5 x 10^n um) of 10-30 % of `widthUm`. */
export function roundBarUm(widthUm) {
	const target = widthUm * 0.2;
	const p = Math.pow(10, Math.floor(Math.log10(target)));
	for (const m of [1, 2, 5, 10]) if (m * p >= target * 0.5 && m * p <= widthUm * 0.3) return m * p;
	return p;
}

/** SCRIPT NOTE.note.28: a picture "at another magnification" only when its
 *  computed PMAG differs from the strip's by more than a quarter (bio T-005
 *  review M-7). */
export function otherMagnification(pmag, stripMag) {
	return Math.abs(pmag - stripMag) / stripMag > 0.25;
}

/** The note sentence of the thinning (UI-52 (c)): NOTE.note.24. */
export function thinNote(N) {
	return fill('NOTE.note.24', { N: String(Math.round(N)) })[0];
}

/** The note sentence of the slow-motion factor (NOTE.note.23). */
export function slowNote(K) {
	return fill('NOTE.note.23', { F: groupDigits(K) })[0];
}

/** The strip in a calm state (UI-20, bio T-005 review M-6): the world is
 *  held, so the time value is «Зогссон»; the note row is empty because the
 *  monitor is paused. */
export function calmStrip(content) {
	if (!content) return content;
	const values = content.values.slice();
	values[2] = STRINGS['STRIP.fld.time.1'];
	return { values, note: '' };
}

/**
 * Row 1 and the note. `lapse` (from ageClock) for time 'lapse', `R` for
 * 'replay'; `scene4` for the dash of STRIP.fld.thin.3.
 */
export function stripContent({ mag, time, K, N, note, lapse, R, scene4 = false }) {
	return {
		values: [magValue(mag), scaleValue(mag), timeValue(time, K, { lapse, R }), thinValue(N, { scene4 })],
		note: note || '',
	};
}
