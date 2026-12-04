/**
 * @file Offline measurement of the audio graph (owner: sound-designer).
 *
 * Imported only by the dev scene `?dev=audio` (src/dev/scene-audio.js), so
 * it lands in a dev chunk. It builds the same graph in OfflineAudioContexts
 * (no user gesture needed, no sound output) to report:
 *   - the node count of every cut step of SOUND_LIST D.6 (QA-SND-4);
 *   - rendered levels of the main states against SOUND_LIST C.2
 *     (the kernel of QA-SND-1; a scripted full playthrough comes later).
 */
import { REF_DBFS, gainToDb } from './mix.js';
import { buildGraph } from './graph.js';
import { createAudioCore } from './core.js';

const RATE = 48000;

/** Node counts of cut 0..6 (each graph built once, offline). */
export function countNodesPerCut() {
	const out = [];
	for (let cut = 0; cut <= 6; cut++) {
		const ctx = new OfflineAudioContext(2, 128, RATE);
		const g = buildGraph(ctx, { cut, keepNoise: true });
		out.push({ cut, ...g.counts });
	}
	return out;
}

/**
 * A scenario: a list of [clockTime, (core) => void] steps, rendered for
 * `seconds`; measured from `from` to the end.
 */
async function render(cut, seconds, steps, from, windows) {
	const ctx = new OfflineAudioContext(2, Math.ceil(seconds * RATE), RATE);
	const g = buildGraph(ctx, { cut, keepNoise: true });
	const core = createAudioCore(g);
	let k = 0;
	let maxEvents = 0;
	for (let c = 0; c <= seconds; c += 0.01) {
		core.setClock(c, 0, true);
		while (k < steps.length && steps[k][0] <= c) {
			steps[k][1](core);
			k++;
		}
		// The real frame budget (64), so deferral is exercised too.
		const n = core.pump(c, 0, true, 64);
		if (n > maxEvents) maxEvents = n;
	}
	const buf = await ctx.startRendering();
	if (!windows) return measure(buf, from, seconds);
	const out = { maxEventsPerPump: maxEvents };
	for (const [name, a, b] of windows) out[name] = measure(buf, a, b);
	return out;
}

function measure(buf, from, to) {
	const a = buf.getChannelData(0);
	const b = buf.getChannelData(1);
	const i0 = Math.floor(from * RATE);
	const i1 = Math.min(a.length, Math.floor(to * RATE));
	let sq = 0;
	let peak = 0;
	// Short-term: the loudest 400 ms window, stepped by 100 ms.
	const win = Math.floor(0.4 * RATE);
	const step = Math.floor(0.1 * RATE);
	let shortMax = 0;
	for (let i = i0; i < i1; i++) {
		const x = 0.5 * (a[i] * a[i] + b[i] * b[i]);
		sq += x;
		const p = Math.max(Math.abs(a[i]), Math.abs(b[i]));
		if (p > peak) peak = p;
	}
	for (let s = i0; s + win <= i1; s += step) {
		let w = 0;
		for (let i = s; i < s + win; i++) w += 0.5 * (a[i] * a[i] + b[i] * b[i]);
		if (w / win > shortMax) shortMax = w / win;
	}
	// Momentary: the loudest 100 ms window, stepped by 25 ms (the
	// "loudest moment" of a one-shot or a thump, C.2).
	const mwin = Math.floor(0.1 * RATE);
	const mstep = Math.floor(0.025 * RATE);
	let momMax = 0;
	for (let s = i0; s + mwin <= i1; s += mstep) {
		let w = 0;
		for (let i = s; i < s + mwin; i++) w += 0.5 * (a[i] * a[i] + b[i] * b[i]);
		if (w / mwin > momMax) momMax = w / mwin;
	}
	const rms = Math.sqrt(sq / Math.max(1, i1 - i0));
	const r = (x) => Math.round(x * 10) / 10;
	return {
		rmsDbfs: r(gainToDb(rms)),
		shortTermMaxDbfs: r(gainToDb(Math.sqrt(shortMax))),
		momentaryMaxDbfs: r(gainToDb(Math.sqrt(momMax))),
		momentaryRelRefDb: r(gainToDb(Math.sqrt(momMax)) - REF_DBFS),
		peakDbfs: r(gainToDb(peak)),
		relRefDb: r(gainToDb(rms) - REF_DBFS),
	};
}

/**
 * Renders the main states of Scenes 0-1 at cut `cut`. Targets (C.2):
 * bed at flow 1 about -33 dBFS RMS (REF); a scene -30..-27 LUFS; one cue
 * peak <= -14 dBFS; the sum below -10 dBFS.
 */
export async function measureLevels(cut = 0) {
	const out = { targets: { refDbfsRms: REF_DBFS, cuePeakMaxDbfs: -14, sumPeakMaxDbfs: -10 } };
	out.bedFlow1 = await render(
		cut,
		2.5,
		[[0, (c) => c.setBed({ flow: 1 }, 0.4)]],
		1.0,
	);
	out.roomTone = await render(cut, 3.0, [[0, (c) => c.startSession()]], 2.2);
	out.heartGauge = await render(
		cut,
		3.6,
		[[0, (c) => c.setHeart('GAUGE')]],
		2.0,
	);
	out.uiDone = await render(
		cut,
		0.6,
		[[0.05, (c) => c.trigger('SND-UI-DONE', null, 0, 1, 1)]],
		0,
	);
	out.uiPage = await render(
		cut,
		0.4,
		[[0.05, (c) => c.trigger('SND-UI-PAGE', null, 0, 1, 1)]],
		0,
	);
	out.scene1Slow = await render(
		cut,
		4.0,
		[
			[0, (c) => c.startSession()],
			[0, (c) => c.setTimeMode('slow')],
			[2.5, (c) => c.trigger('SND-UI-DONE', null, 0, 1, 1)],
			[2.9, (c) => c.trigger('SND-SCAN-LOCK', null, 0, 1, 1)],
		],
		2.2,
	);
	// The far layer alone at real speed: heartbeat bus off, bed at 0.
	// Targets (B.1): floor -6, swell peaks +4 dB relative to REF.
	out.farReal = await render(
		cut,
		2.4,
		[
			[0, (c) => c.setMonitorOnly(true)],
			[0, (c) => c.setTimeMode('stopped')],
			[0.2, (c) => c.setTimeMode('real')],
			[0.25, (c) => c.setBed({ flow: 0 }, 0.4)],
		],
		1.0,
	);
	Object.assign(out, await measurePhase3(cut));
	out.scene1Real = await render(
		cut,
		3.0,
		[
			[0, (c) => c.startSession()],
			[0, (c) => c.setTimeMode('stopped')],
			[0.5, (c) => c.setTimeMode('real')],
		],
		1.0,
	);
	return out;
}

/**
 * Phase 3 (Scenes 2-5): every new one-shot alone (no bed, no heartbeat,
 * no room tone), each in its own 2.4 s window: momentary (100 ms) max
 * relative to REF and the sample peak (C.2: no one-shot above REF, peak
 * <= -14 dBFS). Then the states: an age-dial run, the S3-05 stage / fall /
 * quiet, the return of S4-06, the bed on the model, the tools, the log
 * pad and the finish.
 */
export async function measurePhase3(cut = 0) {
	const sheet = [
		['SND-S2-ADHERE', null],
		['SND-S2-ENTER', null],
		['SND-S2-ENGULF', 4],
		['SND-S2-STUCK', null],
		['SND-S3-CUE', null],
		['SND-S3-CRACK', null],
		['SND-S3-PLATELET', null],
		['SND-S3-CLOCK', 3],
		['SND-S3-CLOCK', 0],
		['SND-S3-CALL', null],
		['SND-S4-WIRE', 'mark'],
		['SND-S4-SLIDEBACK', null],
		['SND-S4-CONTACT', null],
		['SND-S4-INFLATE', 'tick'],
		['SND-S4-DEFLATE', null],
		['SND-S4-STENT', 'seated'],
		['SND-S4-WITHDRAW', null],
		['SND-S5-ORDER', 4],
		['SND-SYS-30MIN', null],
	];
	const W = 2.4;
	const steps = sheet.map(([id, v], i) => [i * W + 0.05, (c) => c.trigger(id, v, 0, 1, 1)]);
	const windows = sheet.map(([id, v], i) => [v === null ? id : `${id}:${v}`, i * W, (i + 1) * W]);
	const cues = await render(cut, sheet.length * W, steps, 0, windows);
	const out = { cuesPhase3: cues };
	out.lapseDecades = await render(
		cut,
		7.5,
		[
			[0, (c) => c.startSession()],
			[0, (c) => c.enterScene(2)],
			[0.5, (c) => c.setRest(true)],
			[0.5, (c) => c.startLapse('decades', 6, 0)],
			[6.5, (c) => c.setRest(false)],
		],
		0,
		[
			['run', 1.2, 6.3],
			['after', 7.0, 7.5],
		],
	);
	out.fibrin = await render(
		cut,
		4,
		[[0.1, (c) => c.trigger('SND-S3-FIBRIN', null, 0, 1, 1, null, 0, 3.5)]],
		0,
		[['loop', 0.2, 3.6]],
	);
	// S3-05 at its real timings: stage 12 s (fall over 8-12), quiet 4 s.
	out.replayS305 = await render(
		cut,
		18,
		[
			[0, (c) => c.startSession()],
			[0, (c) => c.enterScene(3, { flow: 0.7 })],
			[1.0, (c) => c.startReplayStage({})],
		],
		0,
		[
			['stage', 2.0, 9.0],
			['fallFirst', 9.0, 11.0],
			['fallLast', 12.0, 13.0],
			['quiet', 13.2, 17.0],
			['whole', 0.5, 18],
		],
	);
	out.modelBedFlow1 = await render(
		cut,
		3,
		[
			[0, (c) => c.enterScene(4)],
			[0, (c) => c.setBed({ flow: 1 }, 0.4)],
		],
		0,
		[['steady', 1.2, 3]],
	);
	out.returnS406 = await render(
		cut,
		9,
		[
			[0, (c) => c.startSession()],
			[0, (c) => c.enterScene(4)],
			[0.5, (c) => c.flowReturn({})],
		],
		0,
		[
			['rise', 0.5, 4.0],
			['top', 3.2, 4.0],
			['settled', 6.5, 9.0],
			['whole', 0.5, 9.0],
		],
	);
	out.tools = await render(
		cut,
		8,
		[
			[0, (c) => c.enterScene(4, { heart: false })],
			[0.2, (c) => c.startTool('wire', 0)],
			[1.6, (c) => c.stopTool()],
			[2.2, (c) => c.startTool('inflate', 0)],
			[2.4, (c) => c.setToolGauge(0.5, false)],
			[3.0, (c) => c.setToolGauge(1, true)],
			[4.4, (c) => c.stopTool()],
			[5.2, (c) => c.startTool('stent', 0)],
			[5.4, (c) => c.setToolGauge(1, true)],
			[7.0, (c) => c.stopTool()],
		],
		0,
		[
			['wire', 0.5, 1.5],
			['inflateBand', 3.2, 4.3],
			['stentBand', 5.6, 6.9],
		],
	);
	out.logPad = await render(
		cut,
		4.2,
		[[0.1, (c) => c.trigger('SND-S5-LOG', null, 0, 1, 1)]],
		0,
		[['pad', 0, 4.2]],
	);
	out.finish = await render(
		cut,
		9,
		[
			[0, (c) => c.startSession()],
			[0, (c) => c.enterScene(5)],
			[1, (c) => c.setHeart('END')],
			[3.0, (c) => c.finish()],
		],
		0,
		[
			['before', 1.5, 3.0],
			['end', 8.6, 9.0],
		],
	);
	return out;
}
