/**
 * @file The dials of Scenes 2 and 3 that step through TIME, not scale
 * (owner: xr-interaction-engineer). All three are the dial of
 * src/core/dial.js (one press per mark, the whole face one target, no
 * backward step, UI-68) WITHOUT a world fade (they change no scale), and
 * each step can play an authored animation on a run clock
 * (src/core/run-clock.js: paused in every calm state and put back to its
 * first frame under the opaque glass, UI-22). The dial is locked while its
 * run plays and for 1.2 s after it (UI-68, J.10 ruling 5).
 *
 *   createAgeDial      Scene 2 (`Cockpit_AgeDial`, SCENES S2-01..S2-06):
 *                      five marks drawn as the ages 15 25 35 45 52 (digits
 *                      at BODY size, UI-43 budget 7), a time-lapse run per
 *                      step (6.0 / 6.0 / 6.0 / 4.2 s, S1 F.2, decided),
 *                      the heartbeat RESTS during every run (monitor
 *                      PAUSED; SCENES Scene 2 layout, SQ-04) and comes
 *                      back when the run ends; the lesson's lock-outs
 *                      (`setLimit`: mark 2 in S2-03, 4 in S2-05, 5 in
 *                      S2-06); the jury demo starts at mark 3 (`set(2)`)
 *   createReplayDial   Scene 3 (`Cockpit_TimeDial`, S3-03..S3-05, S3-08):
 *                      marks drawn as symbols: rest (a square), replay (a
 *                      turning arrow), minutes later (one chevron), later
 *                      (two chevrons) and, only when the EXTRA S3-08 is on,
 *                      a fifth (three chevrons). Each step plays its stage
 *                      on the run clock; the heartbeat goes ON during the
 *                      replay (SQ-04). `runTail(seconds)` plays a second
 *                      part of the same stage that the lesson starts later
 *                      (the 2.6 s after the scan of S3-03, S1 F.3)
 *   createClockDial    Scene 3 (`Cockpit_ClockDial`, S3-06): a rest mark
 *                      and three marks drawn as clock faces WITHOUT digits
 *                      (science review C-21: no number on the dial); a
 *                      press steps at once (no run), locked 1.2 s
 *
 * Common API of the three (the magnification dial's, plus):
 *   dial.group, dial.index, dial.locked, dial.marks, dial.log, dial.rect()
 *   dial.show(on), dial.place(side), dial.setHinted(on), dial.tick(t)
 *   dial.set(i), dial.reset(), dial.setLimit(n), dial.limit
 *   dial.running        a run of this dial plays (or waits in a pause)
 *   dial.runT           seconds into the current run (0 in a pause's still
 *                       first frame)
 *   dial.skipTo(i) -> Promise<void>   the skip path: a run in progress is
 *                       finished (`onRunFrame(end)`, `onRunEnd`), then
 *                       every mark up to i gets `onRunFrame(i, end, end, 0)`
 *                       and `onRunEnd(i, { skipped: true })` in order, and
 *                       the pointer stands at i; no fade of its own (the
 *                       lesson wraps it in a world fade where the world
 *                       would jump in view, UI-10)
 *   dial.timeLapse      (age dial) { monthsPerSecond, yearsPerSecond,
 *                       sameForAll }: computed from the ages and the run
 *                       lengths, for the label "1 second = 20 months"
 * Callbacks (all optional): onRunStart(i, source), onRunFrame(i, t,
 *   seconds, dt), onRunRestart(i) (the still first frame after a pause),
 *   onRunEnd(i, { skipped }), onSettled(i) (the lock-out has ended).
 */
import { AGE_MARKS, AGE_RUN_SECONDS } from '../sim/params.js';
import { DIAL_FACE, createMagDial } from './dial.js';
import { FONT_STACK, fontReady } from '../ui/font.js';
import { createRunClock } from './run-clock.js';
import { setHeartbeatRest } from './session-state.js';

/** The ages on the dial and the run lengths have one source, src/sim/params.js
 *  (QA m-9); re-exported here for the callers that import them from core. */
export { AGE_MARKS, AGE_RUN_SECONDS };
/** S1 F.3 (decided) at the one replay factor 47: the pale stage 1.3 s
 *  before the scan of S3-03 and 2.6 s after it (`runTail`), 5.9 s for
 *  S3-04, 12.0 s for S3-05. The cue (2 s, RC-15) and the tear are the
 *  lesson's: it passes the whole first stage as `stageSeconds[1]`. */
export const REPLAY_STAGE_SECONDS = Object.freeze({ capture: 1.3, captureTail: 2.6, net: 5.9, red: 12.0 });
const CUE_S = 2.0;
const TEAR_S = 3.0;

const DEG = Math.PI / 180;
const TEXT = '#F2EFE6';
const DIM = '#B9C1C9';
const CANVAS = 256;
/** 8-degree face on a 256 canvas: 32 px per degree; BODY 1.6 degrees. */
const PX_PER_DEG = CANVAS / 8;
const BODY_PX = Math.round(1.6 * PX_PER_DEG);

function faceRing(ctx, layout, r = CANVAS * 0.46) {
	ctx.strokeStyle = DIM;
	ctx.lineWidth = 6;
	ctx.beginPath();
	ctx.arc(layout.centre, layout.centre, r, 0, Math.PI * 2);
	ctx.stroke();
}

/**
 * Shared engine: a no-fade dial whose step plays an authored run.
 * `runFor(index)` gives the run's seconds (0 = no run).
 */
function createRunDial({
	interactions,
	side,
	name,
	id,
	markAngles,
	runFor,
	restHeartbeat,
	ringRadius,
	pointerScale,
	drawFace,
	onRunStart,
	onRunFrame,
	onRunRestart,
	onRunEnd,
	onSettled,
}) {
	let runIndex = -1;
	const clock = createRunClock({
		name,
		onFrame: (t, dt) => onRunFrame && runIndex >= 0 && onRunFrame(runIndex, t, clock.seconds, dt),
		onRestart: () => onRunRestart && runIndex >= 0 && onRunRestart(runIndex),
	});
	function restOn(on) {
		if (restHeartbeat) setHeartbeatRest(`${name}-run`, on);
	}
	function play(index, seconds, source) {
		runIndex = index;
		if (onRunStart) onRunStart(index, source);
		if (!(seconds > 0)) {
			if (onRunEnd) onRunEnd(index, { skipped: false });
			return null;
		}
		restOn(true);
		return clock.start(seconds).then((ok) => {
			restOn(false);
			if (ok && onRunEnd) onRunEnd(index, { skipped: false });
			return ok;
		});
	}
	const dial = createMagDial({
		interactions,
		side,
		id,
		name,
		markAngles,
		fade: false,
		waitStep: true,
		ringRadius,
		pointerScale,
		drawFace,
		onStep: (index, source) => play(index, runFor(index), source),
		onSettled: (index) => onSettled && onSettled(index),
	});
	// The engine's extras on the dial object (getters stay live).
	Object.defineProperties(dial, {
		running: { enumerable: true, get: () => clock.running },
		runT: { enumerable: true, get: () => clock.t },
		runClock: { enumerable: false, get: () => clock },
	});
	dial.skipTo = async (target) => {
		const to = Math.max(0, Math.min(dial.marks - 1, Math.round(target)));
		if (clock.running) clock.finish(); // onRunEnd of the running mark via its promise
		await Promise.resolve();
		for (let m = dial.index + 1; m <= to; m++) {
			const seconds = runFor(m);
			runIndex = m;
			if (onRunFrame) onRunFrame(m, seconds, seconds, 0);
			if (onRunEnd) onRunEnd(m, { skipped: true });
		}
		restOn(false);
		dial.set(to);
	};
	/** A second part of the current mark's stage (S3-03 after the scan). */
	dial.runTail = (seconds) => {
		if (runIndex < 0) return Promise.resolve(false);
		restOn(true);
		return clock.start(seconds).then((ok) => {
			restOn(false);
			return ok;
		});
	};
	return dial;
}

/** Evenly spread mark angles over +-spread degrees. */
function spread(n, half) {
	const out = [];
	for (let i = 0; i < n; i++) out.push(n === 1 ? 0 : -half + (2 * half * i) / (n - 1));
	return out;
}

// ── Label spacing of digit marks (the age dial) ─────────────────────────

/** Ink box of a digit label of the bundled font (Inter Medium, MEASURED
 *  2026-12-05 in Chrome with src/ui/fonts/Inter-Medium.subset.woff2: the
 *  widest two-digit ink of 15..65 is 1.148 em ("45"), digit ink height
 *  0.75 em). Kept a little above the measurement; `ageFace` checks the
 *  real ink against it when it draws the digits. */
const DIGIT_INK_EM = 0.58;
const DIGIT_INK_H_EM = 0.76;
/** Clear space between two labels' ink boxes (0.25 degree = 8 px; the
 *  T-006 five-mark dial has 9.7 px at its tightest pair) and between the
 *  next-mark ring and another label's ink (2 px; T-006: 3.4 px). */
const LABEL_GAP_PX = 8;
const RING_GAP_PX = 2;
/** The marks keep +-110 degrees (the T-006 look) when they fit there; a
 *  dial with more marks spreads wider, at most to +-165 degrees. */
const AGE_HALF_MIN = 110;
const AGE_HALF_MAX = 165;

function labelBox(text) {
	return { hw: (String(text).length * DIGIT_INK_EM * BODY_PX) / 2, hh: (DIGIT_INK_H_EM * BODY_PX) / 2 };
}

/** Distance from point (px, py) to the box of half size (hw, hh) at (bx, by); 0 inside. */
function pointBoxDistance(px, py, bx, by, hw, hh) {
	const dx = Math.max(0, Math.abs(px - bx) - hw);
	const dy = Math.max(0, Math.abs(py - by) - hh);
	return Math.hypot(dx, dy);
}

/**
 * True when, at these mark angles, no two labels come closer than
 * LABEL_GAP_PX (axis-aligned ink boxes, BODY size) and the next-mark ring,
 * wherever it stands, keeps RING_GAP_PX from every other label.
 */
function labelsClear(labels, angles, ringOuterPx) {
	const R = DIAL_FACE.markRadiusPx;
	const pts = angles.map((a) => ({ x: R * Math.sin(a * DEG), y: -R * Math.cos(a * DEG) }));
	const boxes = labels.map(labelBox);
	for (let i = 0; i < pts.length; i++) {
		for (let j = 0; j < pts.length; j++) {
			if (i === j) continue;
			const sepX = Math.abs(pts[i].x - pts[j].x) - boxes[i].hw - boxes[j].hw;
			const sepY = Math.abs(pts[i].y - pts[j].y) - boxes[i].hh - boxes[j].hh;
			if (j > i && Math.max(sepX, sepY) < LABEL_GAP_PX) return false;
			// The ring is drawn around mark i (i >= 1: it marks the NEXT mark).
			if (i >= 1 && pointBoxDistance(pts[i].x, pts[i].y, pts[j].x, pts[j].y, boxes[j].hw, boxes[j].hh) < ringOuterPx + RING_GAP_PX)
				return false;
		}
	}
	return true;
}

/**
 * Mark angles for digit labels: evenly spread over the smallest half-angle
 * from AGE_HALF_MIN up (0.5-degree steps) at which every label stays
 * clear (labelsClear). Throws when even AGE_HALF_MAX does not fit: the
 * digits stay at BODY size (UI-30, C.2a budget 7) and are never shrunk.
 */
export function digitMarkAngles(labels, ringRadiusM) {
	const ringOuterPx = (ringRadiusM + DIAL_FACE.ringLineM) / DIAL_FACE.metresPerPx;
	for (let half = AGE_HALF_MIN; half <= AGE_HALF_MAX; half += 0.5) {
		const angles = spread(labels.length, half);
		if (labelsClear(labels, angles, ringOuterPx)) return angles;
	}
	throw new Error(`age dial: ${labels.length} marks (${labels.join(' ')}) do not fit the 8-degree face at BODY size`);
}

// ── Age dial (Scene 2) ──────────────────────────────────────────────────

/**
 * Face: the ages as digits AT the mark places (each mark is its number;
 * BODY 1.6 degrees, at most 4 characters, UI-43), a short pointer from the
 * centre, the next mark ringed. Digits are drawn only after the bundled
 * font has settled (UI-36); before that the face shows dots.
 */
function ageFace(ages) {
	return (withDigits) => (ctx, layout) => {
		faceRing(ctx, layout);
		ctx.fillStyle = TEXT;
		ctx.textAlign = 'center';
		ctx.textBaseline = 'middle';
		ctx.font = `500 ${BODY_PX}px ${FONT_STACK}`;
		for (const m of layout.marks) {
			if (withDigits) {
				const label = String(ages[m.index]);
				ctx.fillText(label, m.x, m.y + 2);
				// The spacing of digitMarkAngles assumed this ink width: say
				// so if the font draws wider (once per redraw, never per frame).
				const ink = ctx.measureText(label);
				const w = ink.actualBoundingBoxLeft + ink.actualBoundingBoxRight;
				if (w > 2 * labelBox(label).hw + 0.5)
					console.warn(`[age dial] label ${label} ink ${w.toFixed(1)} px is wider than the layout's ${(2 * labelBox(label).hw).toFixed(1)} px`);
			} else {
				ctx.beginPath();
				ctx.arc(m.x, m.y, 8, 0, Math.PI * 2);
				ctx.fill();
			}
		}
		// Hub of the pointer.
		ctx.beginPath();
		ctx.arc(layout.centre, layout.centre, 9, 0, Math.PI * 2);
		ctx.fill();
	};
}

/**
 * @param {{ interactions: object, side?: number, ages?: number[],
 *   runSeconds?: number[], onRunStart?: Function, onRunFrame?: Function,
 *   onRunRestart?: Function, onRunEnd?: Function, onSettled?: Function,
 *   drawFace?: Function }} o
 */
export function createAgeDial(o) {
	const ages = o.ages || AGE_MARKS;
	const runSeconds = o.runSeconds || AGE_RUN_SECONDS;
	if (runSeconds.length !== ages.length - 1) throw new Error('age dial: one run per step');
	const face = ageFace(ages);
	// The ring encircles a two-digit number (34 px of the 256 canvas).
	const ringRadius = 0.0232;
	const dial = createRunDial({
		...o,
		side: o.side || 1,
		name: 'Cockpit_AgeDial',
		id: 'agedial',
		// +-110 degrees for the five T-006 marks (unchanged); six marks
		// (AGE_SCHEDULE_U01) spread wider so that 35 and 45 stay apart.
		markAngles: digitMarkAngles(ages, ringRadius),
		runFor: (i) => runSeconds[i - 1] || 0,
		restHeartbeat: true,
		ringRadius,
		pointerScale: 0.5,
		drawFace: o.drawFace || face(false),
	});
	if (!o.drawFace)
		fontReady.then(
			() => dial.redrawFace(face(true)),
			() => dial.redrawFace(face(true)),
		);
	// One label for every run (S1 F.2): years covered / seconds of the run.
	const rates = runSeconds.map((s, i) => (ages[i + 1] - ages[i]) / s);
	const yearsPerSecond = rates[0];
	dial.timeLapse = Object.freeze({
		yearsPerSecond,
		monthsPerSecond: yearsPerSecond * 12,
		sameForAll: rates.every((r) => Math.abs(r - yearsPerSecond) / yearsPerSecond < 0.01),
	});
	dial.ages = ages;
	return dial;
}

// ── Replay dial (Scene 3) ───────────────────────────────────────────────

function chevron(ctx, x, y, s) {
	ctx.moveTo(x - s * 0.5, y - s);
	ctx.lineTo(x + s * 0.5, y);
	ctx.lineTo(x - s * 0.5, y + s);
}

function replayFace(ctx, layout) {
	faceRing(ctx, layout);
	ctx.fillStyle = TEXT;
	ctx.strokeStyle = TEXT;
	ctx.lineWidth = 6;
	ctx.lineCap = 'round';
	ctx.lineJoin = 'round';
	for (const m of layout.marks) {
		const { x, y } = m;
		ctx.beginPath();
		if (m.index === 0) {
			ctx.fillRect(x - 13, y - 13, 26, 26);
			continue;
		}
		if (m.index === 1) {
			// Replay: an arc turning back with an arrow head.
			ctx.arc(x, y, 18, -0.3 * Math.PI, 1.3 * Math.PI);
			ctx.stroke();
			ctx.beginPath();
			const ax = x + 18 * Math.cos(-0.3 * Math.PI);
			const ay = y + 18 * Math.sin(-0.3 * Math.PI);
			ctx.moveTo(ax - 12, ay - 8);
			ctx.lineTo(ax + 2, ay + 1);
			ctx.lineTo(ax - 3, ay + 15);
			ctx.stroke();
			continue;
		}
		const n = m.index - 1; // 1, 2 or 3 chevrons: later and later
		const w = 15;
		for (let k = 0; k < n; k++) chevron(ctx, x + (k - (n - 1) / 2) * w, y, 15);
		ctx.stroke();
	}
	ctx.beginPath();
	ctx.arc(layout.centre, layout.centre, 9, 0, Math.PI * 2);
	ctx.fill();
}

/**
 * @param {{ interactions: object, side?: number, extra?: boolean,
 *   stageSeconds?: number[], onRunStart?: Function, onRunFrame?: Function,
 *   onRunRestart?: Function, onRunEnd?: Function, onSettled?: Function,
 *   drawFace?: Function }} o  `stageSeconds[i]` = the run of mark i
 *   (default: [0, cue 2 + tear 3 + capture 1.3, 5.9, 12.0, 0]); `extra`
 *   adds the fifth mark of S3-08 (off in the default build, Q-11)
 */
export function createReplayDial(o) {
	const marks = o.extra ? 5 : 4;
	const stage = o.stageSeconds || [
		0,
		CUE_S + TEAR_S + REPLAY_STAGE_SECONDS.capture,
		REPLAY_STAGE_SECONDS.net,
		REPLAY_STAGE_SECONDS.red,
		0,
	];
	return createRunDial({
		...o,
		side: o.side || 1,
		name: 'Cockpit_TimeDial',
		id: 'replaydial',
		markAngles: spread(marks, marks === 5 ? 110 : 100),
		runFor: (i) => stage[i] || 0,
		restHeartbeat: false,
		ringRadius: 0.019,
		pointerScale: 0.5,
		drawFace: o.drawFace || replayFace,
	});
}

// ── Clock dial (Scene 3, S3-06) ─────────────────────────────────────────

/** Three small clock faces, later and later (filled sector = time gone);
 *  no digits (science review C-21). The rest mark is a dot. */
function clockFace(ctx, layout) {
	faceRing(ctx, layout);
	const shares = [0, 0.25, 0.55, 0.85];
	for (const m of layout.marks) {
		const { x, y } = m;
		ctx.fillStyle = TEXT;
		ctx.strokeStyle = TEXT;
		ctx.lineWidth = 5;
		if (m.index === 0) {
			ctx.beginPath();
			ctx.arc(x, y, 7, 0, Math.PI * 2);
			ctx.fill();
			continue;
		}
		const r = 20;
		const share = shares[m.index] || 1;
		ctx.beginPath();
		ctx.arc(x, y, r, 0, Math.PI * 2);
		ctx.stroke();
		ctx.fillStyle = DIM;
		ctx.beginPath();
		ctx.moveTo(x, y);
		ctx.arc(x, y, r - 5, -Math.PI / 2, -Math.PI / 2 + share * 2 * Math.PI);
		ctx.closePath();
		ctx.fill();
		ctx.strokeStyle = TEXT;
		ctx.lineWidth = 4;
		ctx.beginPath();
		ctx.moveTo(x, y);
		const a = -Math.PI / 2 + share * 2 * Math.PI;
		ctx.lineTo(x + (r - 4) * Math.cos(a), y + (r - 4) * Math.sin(a));
		ctx.stroke();
	}
	ctx.fillStyle = TEXT;
	ctx.beginPath();
	ctx.arc(layout.centre, layout.centre, 9, 0, Math.PI * 2);
	ctx.fill();
}

/**
 * @param {{ interactions: object, side?: number, onRunStart?: Function,
 *   onRunEnd?: Function, onSettled?: Function, drawFace?: Function }} o
 *   a press calls onRunStart(i) and onRunEnd(i) at once (no run)
 */
export function createClockDial(o) {
	return createRunDial({
		...o,
		side: o.side || 1,
		name: 'Cockpit_ClockDial',
		id: 'clockdial',
		markAngles: spread(4, 100),
		runFor: () => 0,
		restHeartbeat: false,
		ringRadius: 0.0175,
		pointerScale: 0.45,
		drawFace: o.drawFace || clockFace,
	});
}
