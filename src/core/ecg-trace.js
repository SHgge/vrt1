/**
 * @file The ECG-like trace on `Cockpit_Monitor` (owner: xr-interaction-
 * engineer; route V only; UI_RULES UI-157, J.17 ruling 5; look: ART_BIBLE
 * V.9.6; science: FACTS F-210, bio D-040 re-ruling 3 and follow-up A-2).
 *
 * What it draws: one generic lead in UI Cyan on the monitor's Panel Ink
 * face, a CONSTANT SWEEP IN SECONDS (bio A-2: the x axis is time, so a
 * faster heart shows its complexes closer together; never "beats per
 * sweep"), left to right, a small erase gap ahead of the head and a head
 * dot. P, QRS, T in the sourced order, timed against the ONE beat clock
 * (the first heart sound S1): P starts 160 ms and R peaks 40 ms before S1,
 * T peaks 250 ms after S1 and ends near the second sound (ms are design
 * values, bio A-2 accepted). States: 'normal' (every "today" and rest
 * view; the stairs change only the RATE, which the sweep shows by itself)
 * and 'raisedST' (the blocked state only: the segment after the spike
 * raised into the T wave, 18 % of R; bio ruling 3). Never a flat line,
 * never an irregular rhythm, never a number or a word.
 *
 * How (0 uploads per frame, 0 new programs, +2 draws on the monitor):
 *   - The window is sampled every `sampleS` along x (a fixed grid); the
 *     trace is a strip of thick segment quads (line width `lineM`, square
 *     caps so sharp turns have no notch) in TWO position buffers A and B.
 *     Sweep k is written into buffer k & 1.
 *   - Shown each frame: the NEW sweep (buffer k & 1) from the left edge to
 *     the head, and the OLD sweep (the other buffer) from head + gap to the
 *     right edge: two meshes, two `drawRange`s (geometry fields, no upload).
 *   - Writes happen ONLY when a beat arrives (about once per 0.6-0.9 s): the
 *     samples from the head to the next beat's T end are written into the
 *     buffer(s) of their sweep (one `addUpdateRange` each), always AHEAD of
 *     the head and never in the part of the other buffer that is on view.
 *     Showing the trace (or a state change under a fade) writes the whole
 *     window once.
 *   - The head dot is a small quad whose position is set from the template
 *     at the head (a matrix, no buffer write).
 * The material is the monitor's reading material: LIVE cyan, PAUSED (calm,
 * heartbeat rest) frozen where it is and dimmed by the monitor's colour
 * ramp under its pause mark; the trace is never cleared by a pause.
 *
 * ONE template (D-042, sim Wave B): the complex is the sim's
 * `ecgComplex(tau from S1, dub, st)` of src/sim/ecg.js with the per-beat
 * second-sound offset `dubOf(period)` of src/sim/cardiac.js, and the sweep
 * is the sim's `ECG.sweepSeconds` (2.571 s: three beats at 70). The local
 * `ecgTemplate` below is kept only as the dev cross-check of the shape.
 * The ST height is `ecgStHeight(level)` (18 % of R at level 1); a level
 * set while drawing (`setStLevel`, fed from the sim's `lad.stLevel`) is
 * taken by each NEWLY drawn complex (as the sim's recorder does).
 *
 * API:
 *   createEcgTrace({ material, width, height, centre, rHeight, baseline,
 *     line, gap, dot, sweepS, sampleS, source, template }) -> {
 *     group, update(delta)   (LIVE frames only; the monitor calls it),
 *     setVisible(on), setState('normal' | 'raisedST', { immediate }),
 *     status(), uploads (count of buffer writes) }
 *   ecgTemplate(x, st) the drawn complex in R units, x = seconds from R.
 *   source() -> { live, beatIndex, sinceBeat, period } read once per frame
 *     (src/audio getMonitorReading or the sim's cardiac driver `state`).
 */
import * as THREE from 'three';

import { SHELL_RADIUS, spanMetres } from './layout.js';
import { ecgComplex, ecgStHeight } from '../sim/ecg.js';
import { ECG } from './u02-layout.js';
import { ECG as SIM_ECG } from '../sim/params.js';
import { dubOf } from '../sim/cardiac.js';

/** The shared template in R time: x seconds from R, `st` in R units, `period` of the beat. */
export function simEcgTemplate(x, st, period) {
	return ecgComplex(x - ECG_R_BEFORE_S1, dubOf(period), st);
}

/** R peaks this long before the first sound S1 (ART_BIBLE V.9.6). */
export const ECG_R_BEFORE_S1 = 0.04;
/** The complex spans x in [P_START, T_END] seconds round R. */
export const ECG_P_START = -0.12;
export const ECG_T_END = 0.42;
/** Raised ST level in R units (bio ruling 3: 10-25 % of R). */
export const ECG_ST_RAISED = 0.18;

const QRS = [
	[-0.025, 0],
	[-0.012, -0.1],
	[0, 1],
	[0.018, -0.22],
	[0.04, 0],
];

function smooth(a, b, x) {
	const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
	return t * t * (3 - 2 * t);
}

/**
 * The drawn complex in R units at x seconds from R. `st` = raised ST level
 * (0 normal). P -0.12..-0.04 (12 %), Q, R, S (piecewise linear: a sharp,
 * narrow spike), J at +0.04, flat ST to +0.13, T +0.13..+0.37 (28 %,
 * slower rise, faster fall, peak +0.29 = 250 ms after S1). With `st` the
 * S returns to `st` instead of the baseline, the segment stays raised and
 * merges into the T, back to the baseline by +0.40.
 */
export function ecgTemplate(x, st = 0) {
	if (x < ECG_P_START || x > ECG_T_END) return 0;
	let y = 0;
	if (x <= -0.04) y += 0.12 * Math.sin((Math.PI * (x + 0.12)) / 0.08);
	if (x >= QRS[0][0] && x <= QRS[4][0]) {
		for (let i = 0; i < 4; i++) {
			const [x0, y0] = QRS[i];
			const [x1, y1raw] = QRS[i + 1];
			if (x >= x0 && x <= x1) {
				const y1 = i === 3 ? st : y1raw;
				y += y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
				break;
			}
		}
	}
	if (x > 0.04 && st > 0) y += st * (1 - smooth(0.3, 0.4, x));
	if (x >= 0.13 && x <= 0.37) {
		const b = x <= 0.29 ? 0.5 - 0.5 * Math.cos((Math.PI * (x - 0.13)) / 0.16) : 0.5 + 0.5 * Math.cos((Math.PI * (x - 0.29)) / 0.08);
		y += 0.28 * b;
	}
	return y;
}

const RING = 8;

export function createEcgTrace({
	material,
	width,
	height,
	centre = { x: 0, y: 0 },
	rHeight,
	baseline,
	line,
	gap,
	dot,
	sweepS = SIM_ECG.sweepSeconds,
	sampleS = 0.0025,
	source,
	template = simEcgTemplate,
}) {
	const N = Math.round(sweepS / sampleS);
	const dx = width / N;
	const x0 = centre.x - width / 2;
	const yBase = centre.y - height / 2 + baseline * height;
	const half = line / 2;
	const gapS = (gap / width) * sweepS;
	const horizonS = sweepS - gapS - 0.05;

	const group = new THREE.Group();
	group.name = 'Cockpit_Ecg';

	// Shared index buffer: N quads (0 1 2, 2 1 3).
	const index = new Uint16Array(N * 6);
	for (let i = 0; i < N; i++) {
		const v = i * 4;
		index.set([v, v + 1, v + 2, v + 2, v + 1, v + 3], i * 6);
	}
	const indexAttr = new THREE.BufferAttribute(index, 1);
	const bufs = [0, 1].map((k) => {
		const pos = new THREE.BufferAttribute(new Float32Array(N * 4 * 3), 3);
		pos.setUsage(THREE.DynamicDrawUsage);
		const geo = new THREE.BufferGeometry();
		geo.setAttribute('position', pos);
		geo.setIndex(indexAttr);
		geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(centre.x, centre.y, 0), Math.hypot(width, height));
		geo.setDrawRange(0, 0);
		const mesh = new THREE.Mesh(geo, material);
		mesh.name = `Cockpit_Ecg_Trace${k ? 'B' : 'A'}`;
		mesh.frustumCulled = false;
		mesh.position.z = 0.003;
		group.add(mesh);
		return { geo, pos, y: new Float32Array(N + 1), lo: Infinity, hi: -Infinity };
	});
	const dotMesh = new THREE.Mesh(new THREE.PlaneGeometry(dot, dot), material);
	dotMesh.name = 'Cockpit_Ecg_Head';
	dotMesh.position.z = 0.0035;
	group.add(dotMesh);

	// Beat ring (R times on the trace clock and their ST level).
	const beatR = new Float64Array(RING);
	const beatSt = new Float32Array(RING);
	const beatP = new Float32Array(RING);
	let beatCount = 0; // beats stored (<= RING), newest at (head - 1)
	let beatHead = 0;
	let predicted = false; // the newest entry is a prediction (next beat)
	let t = 0; // the trace clock (advances only in LIVE frames while shown)
	let lastIndex = -1;
	let period = 60 / 70;
	let stLevel = 0;
	let visible = false;
	let writtenUntil = -Infinity;
	let uploads = 0;
	let fallbackSince = 0;
	const reading = { live: false, beatIndex: -1, sinceBeat: 0, period: 60 / 70 };

	function pushBeat(r, st) {
		beatR[beatHead] = r;
		beatSt[beatHead] = st;
		beatP[beatHead] = period;
		beatHead = (beatHead + 1) % RING;
		beatCount = Math.min(RING, beatCount + 1);
	}
	function newestSlot() {
		return (beatHead + RING - 1) % RING;
	}
	/** Value in R units at trace time s (the newest beat whose P has begun). */
	function signal(s) {
		for (let k = 0; k < beatCount; k++) {
			const i = (beatHead + RING - 1 - k) % RING;
			const x = s - beatR[i];
			if (x >= ECG_P_START) return x <= ECG_T_END ? template(x, beatSt[i], beatP[i]) : 0;
		}
		return 0;
	}

	function writeQuad(b, i) {
		const ya = yBase + b.y[i] * rHeight;
		const yb = yBase + b.y[i + 1] * rHeight;
		const xa = x0 + i * dx;
		const xb = xa + dx;
		let ux = xb - xa;
		let uy = yb - ya;
		const len = Math.hypot(ux, uy) || 1;
		ux /= len;
		uy /= len;
		// square caps: extend each end by half the width along the segment
		const ax = xa - ux * half;
		const ay = ya - uy * half;
		const bx = xb + ux * half;
		const by = yb + uy * half;
		const nx = -uy * half;
		const ny = ux * half;
		const a = b.pos.array;
		const o = i * 12;
		a[o] = ax + nx;
		a[o + 1] = ay + ny;
		a[o + 2] = 0;
		a[o + 3] = ax - nx;
		a[o + 4] = ay - ny;
		a[o + 5] = 0;
		a[o + 6] = bx + nx;
		a[o + 7] = by + ny;
		a[o + 8] = 0;
		a[o + 9] = bx - nx;
		a[o + 10] = by - ny;
		a[o + 11] = 0;
		if (i < b.lo) b.lo = i;
		if (i > b.hi) b.hi = i;
	}
	function setSample(k, i, v) {
		const b = bufs[k & 1];
		b.y[i] = v;
		if (i > 0) writeQuad(b, i - 1);
		if (i < N) writeQuad(b, i);
	}
	function flush() {
		for (const b of bufs) {
			if (b.hi < b.lo) continue;
			b.pos.clearUpdateRanges();
			b.pos.addUpdateRange(b.lo * 12, (b.hi - b.lo + 1) * 12);
			b.pos.needsUpdate = true;
			uploads++;
			b.lo = Infinity;
			b.hi = -Infinity;
		}
	}
	/** Writes the samples of trace times [s0, s1] into their sweeps. */
	function writeTimes(s0, s1) {
		let i = Math.ceil(s0 / sampleS);
		const iEnd = Math.floor(s1 / sampleS);
		for (; i <= iEnd; i++) {
			const s = i * sampleS;
			const k = Math.floor(i / N);
			const j = i - k * N;
			const v = signal(s);
			setSample(k, j, v);
			if (j === 0) setSample(k - 1, N, v);
		}
		if (iEnd * sampleS > writtenUntil) writtenUntil = iEnd * sampleS;
	}

	function readSource() {
		const r = source ? source(reading) : null;
		return r || reading;
	}

	/** Beats backwards from the newest R at the current period: the whole window. */
	function prefill(rNewest) {
		beatCount = 0;
		beatHead = 0;
		const first = rNewest - Math.ceil((sweepS + 1) / period) * period;
		for (let r = first; r <= rNewest + 1e-9; r += period) pushBeat(r, stLevel);
		pushBeat(rNewest + period, stLevel);
		predicted = true;
		writtenUntil = -Infinity;
		writeTimes(t - sweepS - sampleS, Math.min(t + horizonS, rNewest + period + ECG_T_END + 0.05));
		flush();
	}

	function onBeat(rActual, p) {
		period = p;
		if (predicted) {
			beatR[newestSlot()] = rActual; // the prediction becomes the real beat
			beatSt[newestSlot()] = stLevel;
			beatP[newestSlot()] = p;
		} else pushBeat(rActual, stLevel);
		pushBeat(rActual + p, stLevel);
		predicted = true;
		writeTimes(t, Math.min(t + horizonS, rActual + p + ECG_T_END + 0.05));
		flush();
	}

	function show() {
		const k = Math.floor(t / sweepS);
		const h = t - k * sweepS;
		const ih = Math.min(N, Math.floor(h / sampleS));
		const nw = bufs[k & 1];
		const old = bufs[(k + 1) & 1];
		nw.geo.setDrawRange(0, ih * 6);
		const io = Math.min(N, Math.ceil((h + gapS) / sampleS));
		old.geo.setDrawRange(io * 6, Math.max(0, N - io) * 6);
		dotMesh.position.set(x0 + (h / sweepS) * width, yBase + signal(t) * rHeight, 0.0035);
	}

	function start() {
		const r = readSource();
		period = r.period > 0 ? r.period : period;
		lastIndex = r.live && r.beatIndex >= 0 ? r.beatIndex : -1;
		const since = r.live && r.beatIndex >= 0 ? r.sinceBeat : fallbackSince;
		prefill(t - since - ECG_R_BEFORE_S1);
		show();
	}

	group.visible = false;

	return {
		group,
		/** Once per LIVE frame (the monitor skips it while PAUSED: frozen). */
		update(delta) {
			if (!visible) return;
			const dt = Math.min(Math.max(delta, 0), 1 / 30);
			t += dt;
			const r = readSource();
			if (r.live && r.beatIndex >= 0) {
				if (r.beatIndex !== lastIndex) {
					lastIndex = r.beatIndex;
					onBeat(t - r.sinceBeat - ECG_R_BEFORE_S1, r.period > 0 ? r.period : period);
				}
			} else {
				// No beat clock (audio not unlocked): the trace's own clock at
				// the last period, so a LIVE trace never runs flat.
				fallbackSince += dt;
				if (fallbackSince >= period) {
					fallbackSince -= period;
					onBeat(t - fallbackSince - ECG_R_BEFORE_S1, r.period > 0 ? r.period : period);
				}
			}
			// Safety: never let the head reach unwritten samples (a late beat).
			if (t + 0.2 > writtenUntil) {
				const nr = beatR[newestSlot()];
				if (t > nr + ECG_P_START) {
					pushBeat(nr + period, stLevel);
					predicted = true;
				}
				writeTimes(Math.max(t, writtenUntil), Math.min(t + horizonS, beatR[newestSlot()] + ECG_T_END + 0.05));
				flush();
			}
			show();
		},
		setVisible(on) {
			on = !!on;
			if (on === visible) return;
			visible = on;
			group.visible = on;
			if (on) start();
		},
		get visible() {
			return visible;
		},
		/** 'normal' | 'raisedST'. `immediate` (under a fade): the whole window redrawn in that state. */
		setState(state, { immediate = false } = {}) {
			stLevel = state === 'raisedST' ? ecgStHeight(1) : 0;
			if (immediate && visible) {
				for (let i = 0; i < beatCount; i++) beatSt[i] = stLevel;
				writeTimes(t - sweepS - sampleS, writtenUntil);
				flush();
				show();
			}
		},
		/** The sim's `lad.stLevel` 0..1: each newly drawn complex takes it. */
		setStLevel(level) {
			stLevel = ecgStHeight(level);
		},
		get state() {
			return stLevel > 0 ? 'raisedST' : 'normal';
		},
		get uploads() {
			return uploads;
		},
		status() {
			const k = Math.floor(t / sweepS);
			return {
				visible,
				state: stLevel > 0 ? 'raisedST' : 'normal',
				sweepS,
				t: Math.round(t * 1000) / 1000,
				head: Math.round(((t - k * sweepS) / sweepS) * 1000) / 1000,
				sweep: k,
				periodS: Math.round(period * 1000) / 1000,
				beatsStored: beatCount,
				uploads,
				drawn: [bufs[0].geo.drawRange.count / 6, bufs[1].geo.drawRange.count / 6],
				samples: N,
			};
		},
	};
}

/**
 * The monitor's trace as route V builds it (UI-157; T-009: handed to
 * src/core/monitor.js as `createEcg` by the u02 chunk, so this module and
 * the sim's ECG stay out of the main chunk). Sizes from `ECG` at the shell.
 */
export function createMonitorEcg({ material, source }) {
	return createEcgTrace({
		material,
		width: spanMetres(ECG.widthDeg, SHELL_RADIUS),
		height: spanMetres(ECG.heightDeg, SHELL_RADIUS),
		centre: { x: spanMetres(ECG.centreDeg[0], SHELL_RADIUS), y: spanMetres(ECG.centreDeg[1], SHELL_RADIUS) },
		rHeight: spanMetres(ECG.rDeg, SHELL_RADIUS),
		baseline: ECG.baselineShare,
		line: spanMetres(ECG.lineDeg, SHELL_RADIUS),
		gap: spanMetres(ECG.gapDeg, SHELL_RADIUS),
		dot: spanMetres(ECG.dotDeg, SHELL_RADIUS),
		sweepS: ECG.sweepS,
		sampleS: ECG.sampleS,
		source,
	});
}
