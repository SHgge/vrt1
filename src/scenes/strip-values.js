/**
 * @file Label strip values from the running build (owner: lesson-designer;
 * UI_RULES UI-52, SCENES rule 9). Every value is read from the simulation
 * or the dial state, never typed: magnification, scale "1 m here = ...",
 * time mode and factor, thinning "1/N". Value forms: SCRIPT section 5
 * (`STRIP.fld.*`, no spaces round «=», no thousands space in 1/N).
 */
import { STRINGS, fill, groupDigits } from '../lesson/strings.js';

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
	if (!id) throw new Error(`strip: no scale value for ${mag}x`);
	return STRINGS[id];
}

/** time: 'stopped' | 'real' | 'slow' (with the factor K) | 'model' (a
 *  still model picture that claims no clock: Scene 0 marks 0-3, SCRIPT
 *  STRIP.fld.time.8, bio T-005 review M-1). */
export function timeValue(mode, K) {
	if (mode === 'stopped') return STRINGS['STRIP.fld.time.1'];
	if (mode === 'model') return STRINGS['STRIP.fld.time.8'];
	if (mode === 'real') return STRINGS['STRIP.fld.time.2'];
	return fill('STRIP.fld.time.3', { F: groupDigits(K) })[0];
}

/** Thinning: '1/N' (N never grouped; 1 where cells are drawn at true
 *  density), or the dash when NO cells are drawn (SCRIPT STRIP.fld.thin.2). */
export function thinValue(N) {
	if (!N) return STRINGS['STRIP.fld.thin.2'];
	return fill('STRIP.fld.thin.1', { N: String(Math.round(N)) })[0];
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

export function stripContent({ mag, time, K, N, note }) {
	return {
		values: [magValue(mag), scaleValue(mag), timeValue(time, K), thinValue(N)],
		note: note || '',
	};
}
