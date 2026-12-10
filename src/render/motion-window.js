/**
 * @file Motion windows: the frames in which the WORLD moves past the still
 * pod (the Update 02 cell ride, D-036, UI-140; owner: quest-render-engineer).
 *
 * docs/agent/PERF_BUDGET.md D.7 rules V-R5 and V-R6 (render review V02
 * section 2.6 and its addendum B):
 *   - V-R5: inside a window nothing may stutter the whole view: no governor
 *     step of any kind (src/render/governor.js asks `isMotionWindowActive`),
 *     no texture or buffer upload, no canvas redraw, no material swap, no
 *     allocation. Foveation, environment and tier changes already wait for a
 *     covered frame (src/render/cover.js), which a ride never has.
 *   - V-R6 (frame time; judged on the HEADSET only): a window PASSES when
 *       missed / frames < D.5 `ride_missed_ratio_max` (0.005; a missed frame
 *         is an interval longer than 1.5 periods, as B.2 and the read-out),
 *       no interval reaches `ride_interval_periods_max` (2.5) periods
 *         (= never two vsyncs missed in a row; one miss reads 2 P +- jitter),
 *       p95 <= `ride_p95_periods_max` (1.10) periods (B.2 line 2, calibrated
 *         on the idle shell, M2).
 *     ATW does not hide a missed frame in a translating world: the whole
 *     vessel judders. Headless desktop runs report these numbers as INFO
 *     only (the desktop is not the headset).
 *
 * Who calls what:
 *   - the approach (src/core/approach.js, T-009, PERF_BUDGET D.8 AP-3)
 *     calls `beginMotionWindow('approach-in' | 'approach-out')` in the
 *     frame the world first moves and `endMotionWindow` when it is still.
 *   - the ride driver (src/core, xr-interaction-engineer) calls
 *     `beginMotionWindow('ride-1')` in the frame the ride root first moves
 *     (after the countdown) and `endMotionWindow('ride-1')` in the frame it
 *     is still again (arrival, Calm view, Skip, headset off). An unmatched
 *     id or a second begin is refused with a console error, never thrown.
 *   - src/render/renderer.js `updateRenderFrame` calls
 *     `updateMotionWindow(time, periodMs)` once per XR frame.
 *   - read-outs (src/dev fps HUD, perf presets, audits) read
 *     `getMotionWindows()` and `judgeMotionWindow(record)`.
 *
 * No allocation per frame: the records and their histograms are made once
 * here; begin / end / update write numbers in place.
 */
import { BUDGET } from './budget.js';

/** Records kept (route V: two approaches and at most three rides, T-009
 *  PERF_BUDGET D.8 AP-3; dev loops reuse slots). */
const MAX_WINDOWS = 8;
/** Interval histogram: 0.25 ms bins up to 40 ms, the last bin = overflow. */
const BIN_MS = 0.25;
const BINS = 161;
const MISSED_FACTOR = 1.5;
/** Longer than this = a pause (system menu, tab hidden), not a frame. */
const PAUSE_MS = 500;

function makeRecord() {
	return {
		id: '',
		open: false,
		startMs: -1,
		endMs: -1,
		periodMs: 1000 / 90,
		frames: 0,
		missed: 0,
		pauses: 0,
		maxIntervalMs: 0,
		/** ms after the window opened at which the longest interval ended. */
		maxAtMs: -1,
		/** Frames in which renderer.info's programs, geometries or textures
		 *  count changed (a compile or a first upload inside the window;
		 *  V-R5 says 0; ride-hitch review 2026-12-10). */
		resourceChanges: 0,
		/** Whether the longest interval followed such a change. */
		maxAfterChange: false,
		histogram: new Uint32Array(BINS),
	};
}

const records = Array.from({ length: MAX_WINDOWS }, makeRecord);
let count = 0;
let next = 0;
let active = null;
let lastTime = -1;
/** renderer.info counts seen at the previous update (-1: not yet). */
let lastPrograms = -1;
let lastGeometries = -1;
let lastTextures = -1;

/** @returns {boolean} whether a motion window is open (a ride is moving). */
export function isMotionWindowActive() {
	return active !== null;
}

/** @returns {string} the id of the open window, '' if none */
export function getMotionWindowId() {
	return active ? active.id : '';
}

/**
 * Opens a window. Call in the frame the world first moves.
 * @param {string} id e.g. 'ride-1'
 * @returns {boolean} false if a window is already open
 */
export function beginMotionWindow(id) {
	if (active) {
		console.error(
			`[render] beginMotionWindow("${id}"): "${active.id}" is still open`,
		);
		return false;
	}
	const r = records[next];
	next = (next + 1) % MAX_WINDOWS;
	count = Math.min(MAX_WINDOWS, count + 1);
	r.id = String(id);
	r.open = true;
	r.startMs = performance.now();
	r.endMs = -1;
	r.frames = 0;
	r.missed = 0;
	r.pauses = 0;
	r.maxIntervalMs = 0;
	r.maxAtMs = -1;
	r.resourceChanges = 0;
	r.maxAfterChange = false;
	r.histogram.fill(0);
	active = r;
	lastTime = -1;
	lastPrograms = -1;
	return true;
}

/**
 * Closes the open window. Call in the frame the world is still again.
 * @param {string} id the id given to beginMotionWindow
 * @returns {boolean} false if no window with this id is open
 */
export function endMotionWindow(id) {
	if (!active || active.id !== String(id)) {
		console.error(
			`[render] endMotionWindow("${id}"): no such window is open (open: "${active ? active.id : ''}")`,
		);
		return false;
	}
	active.open = false;
	active.endMs = performance.now();
	active = null;
	lastTime = -1;
	return true;
}

/**
 * Once per XR frame (src/render/renderer.js), before this frame's render.
 * No allocation.
 * @param {number} time XR frame time, ms
 * @param {number} periodMs the display period in force
 * @param {object} [info] renderer.info: a change of its program, geometry
 *   or texture count since the last update = a compile or a first upload
 *   in the previous frame's render, the frame this interval measures
 */
export function updateMotionWindow(time, periodMs, info) {
	if (!active) return;
	if (periodMs > 0) active.periodMs = periodMs;
	let changed = false;
	if (info) {
		const p = info.programs ? info.programs.length : 0;
		const g = info.memory.geometries;
		const x = info.memory.textures;
		if (lastPrograms >= 0 && (p !== lastPrograms || g !== lastGeometries || x !== lastTextures)) {
			changed = true;
			active.resourceChanges++;
		}
		lastPrograms = p;
		lastGeometries = g;
		lastTextures = x;
	}
	if (lastTime < 0) {
		lastTime = time;
		return;
	}
	const interval = time - lastTime;
	lastTime = time;
	if (interval <= 0) return;
	if (interval > PAUSE_MS) {
		active.pauses++;
		return;
	}
	active.frames++;
	if (interval > MISSED_FACTOR * active.periodMs) active.missed++;
	if (interval > active.maxIntervalMs) {
		active.maxIntervalMs = interval;
		active.maxAtMs = performance.now() - active.startMs;
		active.maxAfterChange = changed;
	}
	const bin = Math.min(BINS - 1, Math.floor(interval / BIN_MS));
	active.histogram[bin]++;
}

/**
 * The records, oldest first (a new array: for read-outs, not per frame).
 * @returns {Array<object>}
 */
export function getMotionWindows() {
	const out = [];
	const first = count < MAX_WINDOWS ? 0 : next;
	for (let i = 0; i < count; i++) out.push(records[(first + i) % MAX_WINDOWS]);
	return out;
}

/** p-quantile of a record's intervals in ms (upper bin edge), or NaN. */
function quantileMs(record, q) {
	if (!record.frames) return NaN;
	const want = Math.ceil(q * record.frames);
	let seen = 0;
	for (let b = 0; b < BINS; b++) {
		seen += record.histogram[b];
		if (seen >= want) return (b + 1) * BIN_MS;
	}
	return record.maxIntervalMs;
}

/**
 * V-R6 for one record against the D.5 keys (headset reports only; a
 * desktop or emulator run is INFO).
 * @param {object} record from getMotionWindows()
 * @returns {{ id: string, frames: number, missedRatio: number,
 *   maxPeriods: number, p95Periods: number, pass: boolean,
 *   failing: string[] }}
 */
export function judgeMotionWindow(record) {
	const p = record.periodMs;
	const missedRatio = record.frames ? record.missed / record.frames : NaN;
	const maxPeriods = record.maxIntervalMs / p;
	const p95Periods = quantileMs(record, 0.95) / p;
	const failing = [];
	if (!(record.frames > 0)) failing.push('no frames');
	if (!(missedRatio < BUDGET.ride_missed_ratio_max))
		failing.push(`missed/frames ${missedRatio} >= ${BUDGET.ride_missed_ratio_max}`);
	if (!(maxPeriods < BUDGET.ride_interval_periods_max))
		failing.push(`longest interval ${maxPeriods.toFixed(2)} P >= ${BUDGET.ride_interval_periods_max} P`);
	if (!(p95Periods <= BUDGET.ride_p95_periods_max))
		failing.push(`p95 ${p95Periods.toFixed(3)} P > ${BUDGET.ride_p95_periods_max} P`);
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
