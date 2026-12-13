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
 * never touched. Route V4 (T-010, V4-TEACHER-PLAN 2.5): the FIRST answer
 * of each of the five questions (`quiz`, never a response time), the score
 * (first try right, a skipped question not counted), the risk-factor sort
 * choices (`sort`, the first choice per card), the habit chosen and how
 * often the compare was pressed (`v4`). Route V5 hand beats (`hands=1`,
 * src/lesson/hands-beats.js; the measures of V5-HANDS-ON-STUDY C.4, never a
 * pose, UI-88): `v4.h0` { s: seconds the first pair took, atS: lesson
 * seconds at its end } and `v4.h1` { firstS: seconds from the first line to
 * the take, atS: lesson seconds at the take, handS: seconds with the copy
 * in a hand, shutS: seconds the artery was shut, beatS, pinches, early
 * (releases before the fall), fell, auto (opened by the model), timeScale,
 * skipped }; `v4.h8` { firstS: seconds from the first line to the first
 * hand act, atS, beatS, acts, runs: per run { waitMin (the model's wait
 * before the call), saved (decided by the call alone, never a score),
 * handS, keys, strokes, tries (times the needle came into the band),
 * bandOut, skill { wire, branch, needle } }, replay (a second run was
 * taken), skipped }; `v4.ht` { firstS, atS, handS, beatS, acts, chips
 * (placed), removed, locked (a fixed chip tried), pulls, runs: per result
 * { hA, hB, kA, kB, A, B (each twin's chips as a key), same, unchanged (the
 * lab's own findings: identical chips; the chips of the result before) },
 * reruns, skipped, byLab (after a Skip: the last run is the lab's own
 * finished run with the chips that lay in the slots) }. T-012 (plain counts,
 * never shown, never a score; `byModel` = the surface's own end state
 * stood in for the hands): `v4.h5` { firstS, atS, handS (seconds with the
 * white cell in a hand), beatS, acts, supply, swallowed, byHand, handedOn,
 * called, ending, load, letGo, seamMiss, byModel, skipped }; `v4.h6`
 * { firstS, atS, beatS, acts, readings, wheel (takes of the wheel), widths
 * { 25, 45, 65 } as the caliper showed them, turns, wiped, byModel, skipped };
 * `v4.h7` { firstS, atS, beatS, acts, taken, placed, carried (let go off the
 * crack), presses (on the copy), placeS, byModel, skipped }.
 * A six-digit log code (LIM.pan.1) lets the teacher match a worksheet to a
 * headset.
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
		quiz: {},
		sort: {},
		v4: {},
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
		/** Route V4: the first answer of question n ('a' | 'b' | 'c') and
		 *  whether it was the key; later answers are not kept. */
		quizFirst(n, option, right) {
			if (data.quiz[n]) return false;
			data.quiz[n] = { option, right: !!right };
			save();
			return true;
		},
		/** Route V4: the first choice on a risk card ('can' | 'cannot'). */
		sortChoice(card, choice, right) {
			if (data.sort[card]) return false;
			data.sort[card] = { choice, right: !!right };
			save();
			return true;
		},
		/** Route V4: one value of the V4 beats (score, habit, compare, ...). */
		v4(key, value) {
			data.v4[key] = value;
			save();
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
