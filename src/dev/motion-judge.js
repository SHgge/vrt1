/**
 * @file Dev-only judge of a motion-window record (owner: qa-verifier).
 *
 * An exact MIRROR of `judgeMotionWindow` in src/render/motion-window.js
 * (PERF_BUDGET D.7 V-R6, D.8 AP-3; the D.5 keys `ride_missed_ratio_max`,
 * `ride_interval_periods_max`, `ride_p95_periods_max` from
 * src/render/budget.js). Why a mirror: nothing in the student build calls
 * `judgeMotionWindow`, so the production build drops it from the main
 * chunk; the fps read-out (src/dev/fps-hud.js, `?fps=1`) calling it would
 * put it back (+711 B in the main chunk, measured 2026-12-10). This copy
 * lives in the dev chunk instead.
 *
 * `bash tools/check.sh` runs tools/motion-judge-check.mjs, which feeds both
 * judges the same records and FAILS on any difference: change both
 * together. If render ever moves `judgeMotionWindow` into a module that
 * only read-outs import, delete this file and import that one.
 */
import { BUDGET } from '../render/budget.js';

/** Histogram bin of src/render/motion-window.js (BIN_MS). */
const BIN_MS = 0.25;

/** p-quantile of a record's intervals in ms (upper bin edge), or NaN. */
function quantileMs(record, q) {
	if (!record.frames) return NaN;
	const want = Math.ceil(q * record.frames);
	const bins = record.histogram.length;
	let seen = 0;
	for (let b = 0; b < bins; b++) {
		seen += record.histogram[b];
		if (seen >= want) return (b + 1) * BIN_MS;
	}
	return record.maxIntervalMs;
}

/**
 * V-R6 for one record (from `getMotionWindows()`), the same result as
 * `judgeMotionWindow(record)`.
 * @param {object} record
 * @returns {{ id: string, frames: number, missedRatio: number,
 *   maxPeriods: number, p95Periods: number, pass: boolean,
 *   failing: string[] }}
 */
export function judgeWindowRecord(record) {
	const p = record.periodMs;
	const missedRatio = record.frames ? record.missed / record.frames : NaN;
	const maxPeriods = record.maxIntervalMs / p;
	const p95Periods = quantileMs(record, 0.95) / p;
	const failing = [];
	if (!(record.frames > 0)) failing.push('no frames');
	if (!(missedRatio < BUDGET.ride_missed_ratio_max))
		failing.push(
			`missed/frames ${missedRatio} >= ${BUDGET.ride_missed_ratio_max}`,
		);
	if (!(maxPeriods < BUDGET.ride_interval_periods_max))
		failing.push(
			`longest interval ${maxPeriods.toFixed(2)} P >= ${BUDGET.ride_interval_periods_max} P`,
		);
	if (!(p95Periods <= BUDGET.ride_p95_periods_max))
		failing.push(
			`p95 ${p95Periods.toFixed(3)} P > ${BUDGET.ride_p95_periods_max} P`,
		);
	return {
		id: record.id,
		frames: record.frames,
		missedRatio,
		maxPeriods,
		p95Periods,
		pass: failing.length === 0,
		failing,
	};
}
