/**
 * @file The medic's log (owner: lesson-designer; SCENES E.2, UI_RULES
 * UI-88 / UI-89 / UI-97).
 *
 * What is kept, on the headset only (no server, UI-90): the route, the
 * hand, the fit-check result, every prediction (the option chosen, never a
 * response time; protocol rule 7), the first choice of each classification,
 * the recap words, and per step: its status (done / skipped / not offered /
 * not reached), active seconds, the highest hint shown and the number of
 * presses. Saved under ONE key with the lesson's prefix; foreign keys are
 * never touched. A six-digit log code (LIM.pan.1) lets the teacher match a
 * worksheet to a headset.
 */

export const STORAGE_KEY = 'vrArteryLab.log.v1';

function code6(seed) {
	let h = seed >>> 0 || 1;
	h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0;
	h = Math.imul(h ^ (h >>> 13), 3266489909) >>> 0;
	const n = 100000 + (((h ^ (h >>> 16)) >>> 0) % 900000);
	const s = String(n);
	return `${s.slice(0, 3)}\u00A0${s.slice(3)}`;
}

/**
 * @param {{ route: string, now?: () => number }} options
 */
export function createLog({ route }) {
	const started = Date.now();
	const data = {
		version: 1,
		route,
		startedAt: new Date(started).toISOString(),
		code: code6(started ^ Math.floor(Math.random() * 1e9)),
		hand: null,
		fit: null,
		predictions: {},
		choices: {},
		recaps: {},
		steps: [],
	};
	function save() {
		try {
			if (typeof localStorage !== 'undefined')
				localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
			return true;
		} catch {
			return false;
		}
	}
	return {
		data,
		/** A prediction is recorded as the option chosen (rule 7). */
		predict(id, option) {
			data.predictions[id] = option;
			save();
		},
		/** The first choice of a classification task (rule 6). */
		firstChoice(stepId, option) {
			if (!(stepId in data.choices)) data.choices[stepId] = option;
		},
		recap(sceneId, word) {
			data.recaps[sceneId] = word;
			save();
		},
		set(key, value) {
			data[key] = value;
			save();
		},
		step(result) {
			data.steps.push(result);
			save();
		},
		/**
		 * Page 1 of the medic's log (S5-04; SCENES E.2): the recap lines
		 * saved, the predictions made (a skip records "no prediction",
		 * null) and the kinds identified by a scan and a name (S1-02 red
		 * cell, S1-03 platelet, S1-04 white cell, each only when its step
		 * was done, not skipped; Ruling P: "things identified").
		 */
		summary() {
			const done = new Set(data.steps.filter((s) => s.status === 'done').map((s) => s.id));
			const kinds = [
				['red', 'S1-02'],
				['platelet', 'S1-03'],
				['white', 'S1-04'],
			];
			return {
				saved: Object.values(data.recaps).filter((w) => w !== null && w !== undefined).length,
				recapScenes: Object.keys(data.recaps),
				predicted: Object.values(data.predictions).filter((p) => p !== null && p !== undefined).length,
				asked: Object.keys(data.predictions).length,
				identified: kinds.filter(([, id]) => done.has(id)).map(([k]) => k),
				code: data.code,
			};
		},
		save,
	};
}
