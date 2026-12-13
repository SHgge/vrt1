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
import { BODY_FLOW, REF_DBFS, RIDE_PLAN, gainToDb } from './mix.js';
import { buildAudioStats } from './stats.js';
import { buildGraph } from './graph.js';
import { createAudioCore } from './core.js';
import { setAudioStatsBuilder } from './engine.js';

// T-009: the engine's dev read-out lives in stats.js (dev chunks only).
setAudioStatsBuilder(buildAudioStats);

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
async function render(cut, seconds, steps, from, windows, perPump) {
	const { buf, maxEvents } = await renderRaw(cut, seconds, steps, perPump);
	if (!windows) return measure(buf, from, seconds);
	const out = { maxEventsPerPump: maxEvents };
	for (const [name, a, b] of windows) out[name] = measure(buf, a, b);
	return out;
}

/**
 * The rendered buffer of a scenario and the most events of one pump.
 * T-009: the core is driven INSIDE the render, every 10 ms on a 128-frame
 * quantum (OfflineAudioContext.suspend / resume), as the realtime engine
 * drives it: a node property set mid-run (a filter's TYPE: the tool chain's
 * band-pass for a tool or the wash, its low-pass for the cutaway's flow; the
 * far chain's low-pass for the body's flow) takes effect at its own time.
 * Scheduled all before startRendering() (until 2026-12-10), the LAST type set
 * held for the whole render, and the writes never met the render's "now".
 */
async function renderRaw(cut, seconds, steps, perPump) {
	const ctx = new OfflineAudioContext(2, Math.ceil(seconds * RATE), RATE);
	const g = buildGraph(ctx, { cut, keepNoise: true });
	const core = createAudioCore(g);
	const Q = 128 / RATE;
	let k = 0;
	let maxEvents = 0;
	let failed = null;
	const tick = (c) => {
		core.setClock(c, 0, true);
		while (k < steps.length && steps[k][0] <= c + 1e-6) {
			steps[k][1](core);
			k++;
		}
		// The real frame budget (64), so deferral is exercised too.
		const n = core.pump(c, 0, true, 64);
		if (n > maxEvents) maxEvents = n;
		// Update 01: the heartbeat's place (the engine calls this per frame).
		core.updatePlace();
		if (perPump) perPump(core);
	};
	tick(0);
	let last = 0;
	for (let c = 0.01; c < seconds - 0.005; c += 0.01) {
		const q = Math.round(c / Q) * Q;
		if (q <= last || q >= seconds) continue;
		last = q;
		ctx.suspend(q).then(() => {
			try {
				if (!failed) tick(q);
			} catch (err) {
				failed = err;
			} finally {
				ctx.resume();
			}
		});
	}
	const buf = await ctx.startRendering();
	if (failed) throw failed;
	return { buf, maxEvents };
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

/**
 * Update 01 (SOUND_LIST part I, QA-SND-7): every new one-shot alone, with
 * SND-UI-RETRY as the yardstick of the same measure (its design level is
 * -5); the stand heartbeat against the cockpit's ROOM state (both -8); the
 * window air alone (-22); the cutaway's flow at `speed` 1 and 2 through the
 * lens (2 must not be louder than 1 + 0.5 dB); the block, the return with
 * its pad, a second return (no pad: once per lesson); a stairs run (beat
 * indices, periods and the events per pump).
 */
export async function measureU01(cut = 0) {
	const sheet = [
		['SND-UI-RETRY', null],
		['SND-BUILD-NOTYET', null],
		['SND-BUILD-PLACE', 1],
		['SND-BUILD-PLACE', 7],
		['SND-LENS-OPEN', null],
		['SND-LENS-CLOSE', null],
		['SND-ROOM-DOCK', 'mark'],
		['SND-ROOM-UNDOCK', 'mark'],
	];
	const W = 1.2;
	// Window 0 is a warm-up (the first cue of a render read 1.5 dB low).
	const steps = sheet.map(([id, v], i) => [(i + 1) * W + 0.05, (c) => c.trigger(id, v, 0, 1, 1)]);
	const windows = sheet.map(([id, v], i) => [
		v === null ? id : `${id}:${v}`,
		(i + 1) * W,
		(i + 2) * W,
	]);
	const out = { cuesU01: await render(cut, (sheet.length + 1) * W, steps, 0, windows) };
	out.heartRoomMonitor = await render(cut, 4.2, [[0, (c) => c.setHeart('ROOM')]], 0, [['beats', 2.0, 4.2]]);
	out.heartStand = await render(
		cut,
		4.2,
		[[0, (c) => c.enterRoom({ heart: true, modelFlow: 0 })]],
		0,
		[['beats', 2.0, 4.2]],
	);
	out.roomAir = await render(
		cut,
		5,
		[[0, (c) => c.enterRoom({ heart: false, modelFlow: 0 })]],
		0,
		[['air', 2.5, 5]],
	);
	out.roomTone = await render(
		cut,
		4,
		[
			[0, (c) => c.startSession()],
			[0, (c) => c.enterRoom({ heart: false, modelFlow: 0 })],
		],
		0,
		[['toneAndAir', 2.5, 4]],
	);
	const lens = (speed) =>
		render(
			cut,
			4,
			[
				[0, (c) => c.enterRoom({ heart: false, modelFlow: 1 })],
				[0.6, (c) => c.lensChange(true, 1, speed)],
			],
			0,
			[['flow', 2.0, 4]],
		);
	out.modelFlowWhole = await render(
		cut,
		3,
		[[0, (c) => c.enterRoom({ heart: false, modelFlow: 1 })]],
		0,
		[['flow', 1.2, 3]],
	);
	out.modelFlowLensSpeed1 = await lens(1);
	out.modelFlowLensSpeed2 = await lens(2);
	out.modelFlowLensSpeed2.speed2MinusSpeed1Db =
		Math.round(
			(out.modelFlowLensSpeed2.flow.rmsDbfs - out.modelFlowLensSpeed1.flow.rmsDbfs) * 10,
		) / 10;
	let padPlays = 0;
	let padSkipped = 0;
	out.modelBlockReturn = await render(
		cut,
		24,
		[
			[0, (c) => c.enterRoom({ heart: false, modelFlow: 1 })],
			[1.5, (c) => c.modelBlock({})],
			[6, (c) => c.modelReturn({})],
			[19, (c) => c.modelReturn({})],
			[
				23.9,
				(c) => {
					padPlays = c.stats.padPlays;
					padSkipped = c.stats.padSkippedOnce;
				},
			],
		],
		0,
		[
			['flowBefore', 0.6, 1.5],
			['blockFirst2s', 1.5, 3.5],
			['blocked', 4.8, 5.9],
			['b4.0', 4.0, 4.5],
			['b4.5', 4.5, 5.0],
			['b5.0', 5.0, 5.5],
			['b5.5', 5.5, 6.0],
			['returnRise', 6, 9],
			['returnWithPad', 9, 13],
			['afterPad', 16, 18.9],
			['secondReturnNoPad', 22, 24],
		],
	);
	// The block alone in half-second windows (the closing's shape).
	const probe = [];
	for (let k = 0; k < 14; k++) probe.push([`t${(k * 0.5).toFixed(1)}`, k * 0.5, k * 0.5 + 0.5]);
	out.modelBlockShape = await render(
		cut,
		7,
		[
			[0, (c) => c.enterRoom({ heart: false, modelFlow: 1 })],
			[1.5, (c) => c.modelBlock({})],
		],
		0,
		probe,
	);
	out.modelBlockReturn.padPlays = padPlays;
	out.modelBlockReturn.padSkippedOnce = padSkipped;
	// A stairs run on the beat clock: up 8 beats, hold 2 s, down 12.
	const ring = new Map();
	let core = null;
	const r = await render(
		cut,
		22,
		[
			[
				0,
				(c) => {
					core = c;
					c.enterRoom({ heart: true, modelFlow: 1 });
				},
			],
			[1, (c) => c.setStairs(true, 2)],
		],
		0,
		[['whole', 0, 22]],
		(c) => {
			for (let k = 0; k < c.ringLen(); k++) {
				const i = (c.ringHead() + k) % c.ringTime.length;
				ring.set(c.ringIndex[i], [c.ringTime[i], c.ringPeriod[i], c.ringDub[i]]);
			}
		},
	);
	const idx = [...ring.keys()].sort((a, b) => a - b);
	let consecutive = true;
	let periodIsInterval = true;
	for (let i = 1; i < idx.length; i++) {
		if (idx[i] !== idx[i - 1] + 1) consecutive = false;
		const [t0, p0] = ring.get(idx[i - 1]);
		const [t1] = ring.get(idx[i]);
		if (Math.abs(t1 - t0 - p0) > 1e-6) periodIsInterval = false;
	}
	const rates = idx.map((i) => Math.round((600 / ring.get(i)[1])) / 10);
	const dubs = idx.map((i) => Math.round(ring.get(i)[2] * 1000));
	out.stairs = {
		maxEventsPerPump: r.maxEventsPerPump,
		beats: idx.length,
		consecutive,
		periodIsInterval,
		maxRate: Math.max(...rates),
		minDubMs: Math.min(...dubs),
		endEffort: core ? core.state.effort : null,
		rates,
		dubsMs: dubs,
	};
	return out;
}

/**
 * Update 02 (SOUND_LIST part V, QA-SND-8): the two ride cues alone next to
 * SND-UI-RETRY (the yardstick of I.9; design -5) and SND-MAG-STEP; the
 * beat at the body (BODY) against the cockpit's ROOM (both -8); the body's
 * flow alone (heartbeat bus off): its floor, its swell, where each swell
 * peaks inside the beat and that the floor never falls to silence; the
 * ride bed waiting, riding and after a ride of the planning profile; the
 * bright room's tone alone, its sum with the body, and the calm view in it.
 */
export async function measureU02(cut = 0) {
	const sheet = [
		['SND-UI-RETRY', null],
		['SND-UI-DONE', null],
		['SND-RIDE-START', null],
		['SND-RIDE-STOP', null],
		['SND-MAG-STEP', 1],
	];
	const W = 1.2;
	// Window 0 is a warm-up (the first cue of a render read 1.5 dB low).
	const steps = sheet.map(([id, v], i) => [(i + 1) * W + 0.05, (c) => c.trigger(id, v, 0, 1, 1)]);
	const windows = sheet.map(([id, v], i) => [v === null ? id : `${id}:${v}`, (i + 1) * W, (i + 2) * W]);
	const out = { cuesU02: await render(cut, (sheet.length + 1) * W, steps, 0, windows) };
	const bedBusOff = (c) => c.graph.buses.bed.gain.setValueAtTime(0, 0);
	out.heartRoomMonitor = await render(cut, 4.2, [[0, (c) => c.setHeart('ROOM')]], 0, [['beats', 2.0, 4.2]]);
	out.heartBody = await render(
		cut,
		4.2,
		[
			[0, bedBusOff],
			[0, (c) => c.setLevel(0, { heart: true, cue: false })],
		],
		0,
		[['beats', 2.0, 4.2]],
	);
	out.bodyFlow = await measureBodyFlow(cut);
	// A ride of the planning profile: press at 2.5 s, motion 3.7 to 21.7 s.
	let rideStats = null;
	const press = 2.5;
	const m0 = press + RIDE_PLAN.delay;
	const m1 = m0 + RIDE_PLAN.easeIn;
	const m2 = m1 + RIDE_PLAN.cruise;
	const m3 = m2 + RIDE_PLAN.easeOut;
	out.ride = await render(
		cut,
		m3 + 3,
		[
			[0, (c) => c.setLevel(4, { heart: false, cue: false })],
			[press, (c) => (rideStats = { started: c.startRide(RIDE_PLAN) })],
			[
				m3 + 2.9,
				(c) => {
					rideStats.stops = c.stats.rideStops;
					rideStats.eventsOfSchedule = c.stats.rideEventsMax;
					rideStats.bedWritesInRide = c.stats.bedWritesInRide;
				},
			],
		],
		0,
		[
			['waiting', 1.0, press - 0.05],
			['easeInMid', m0 + RIDE_PLAN.easeIn / 2 - 0.25, m0 + RIDE_PLAN.easeIn / 2 + 0.25],
			['riding', m1 + 1, m2 - 1],
			['ridingFirstHalf', m1 + 1, (m1 + m2) / 2],
			['ridingSecondHalf', (m1 + m2) / 2, m2 - 1],
			['after', m3 + 1, m3 + 2.9],
		],
	);
	Object.assign(out.ride, rideStats || {});
	const db = (w) => out.ride[w].rmsDbfs;
	out.ride.ridingMinusWaitingDb = Math.round((db('riding') - db('waiting')) * 10) / 10;
	out.ride.cruiseDriftDb = Math.round((db('ridingSecondHalf') - db('ridingFirstHalf')) * 10) / 10;
	out.ride.afterMinusWaitingDb = Math.round((db('after') - db('waiting')) * 10) / 10;
	out.roomToneBright = await render(
		cut,
		4,
		[
			[0, (c) => c.startSession()],
			[0, (c) => c.setLevel(0, { heart: false, cue: false })],
		],
		0,
		[['tone', 2.5, 4]],
	);
	out.roomWithBody = await render(
		cut,
		8,
		[
			[0, (c) => c.startSession()],
			[0, (c) => c.setLevel(0, { heart: true, cue: false })],
			[5, (c) => c.setSession('calm')],
		],
		0,
		[
			['body', 2.5, 5],
			['calm', 6, 8],
		],
	);
	return out;
}

/** SND-BODY-FLOW alone (heartbeat bus off): per beat, the swell's peak
 *  (40 ms RMS) and where it falls after the first sound, the floor between
 *  the swells, the quietest 20 ms after the fade-in (never silence). */
async function measureBodyFlow(cut) {
	const beats = new Map();
	const seconds = 7;
	const { buf, maxEvents } = await renderRaw(
		cut,
		seconds,
		[
			[0, (c) => c.setMonitorOnly(true)],
			[0, (c) => c.setLevel(0, { heart: true, cue: false })],
		],
		(c) => {
			for (let k = 0; k < c.ringLen(); k++) {
				const i = (c.ringHead() + k) % c.ringTime.length;
				beats.set(c.ringIndex[i], [c.ringTime[i], c.ringPeriod[i], c.ringDub[i]]);
			}
		},
	);
	const a = buf.getChannelData(0);
	const b = buf.getChannelData(1);
	const frame = Math.floor(0.02 * RATE);
	const n = Math.floor(a.length / frame);
	const env = new Float64Array(n);
	for (let f = 0; f < n; f++) {
		let w = 0;
		for (let i = f * frame; i < (f + 1) * frame; i++) w += 0.5 * (a[i] * a[i] + b[i] * b[i]);
		env[f] = w / frame;
	}
	const relRef = (p) => Math.round((10 * Math.log10(Math.max(p, 1e-20)) - REF_DBFS) * 10) / 10;
	const idx = [...beats.keys()].sort((x, y) => x - y);
	const rows = [];
	let peakSum = 0;
	let floorSum = 0;
	let counted = 0;
	let minAfterFade = Infinity;
	for (let j = 0; j < idx.length; j++) {
		const [tb, period, dub] = beats.get(idx[j]);
		const f0 = Math.floor(tb / 0.02);
		const f1 = Math.floor((tb + period) / 0.02);
		if (f1 + 1 >= n) break;
		let best = -1;
		let bestP = 0;
		for (let f = f0; f < f1; f++) {
			const p = 0.5 * (env[f] + env[f + 1]);
			if (p > bestP) {
				bestP = p;
				best = f;
			}
		}
		let fl = 0;
		let fn = 0;
		for (let f = Math.floor((tb + 0.55) / 0.02); f < Math.floor((tb + Math.min(period, 0.85)) / 0.02); f++) {
			fl += env[f];
			fn++;
		}
		const peakMs = Math.round(((best + 1) * 0.02 - tb) * 1000);
		rows.push({ beat: j, peakRelRefDb: relRef(bestP), peakAfterFirstSoundMs: peakMs, dubMs: Math.round(dub * 1000), floorRelRefDb: relRef(fl / Math.max(1, fn)) });
		if (j >= BODY_FLOW.fadeBeats) {
			peakSum += bestP;
			floorSum += fl / Math.max(1, fn);
			counted++;
			for (let f = f0; f < f1; f++) if (env[f] < minAfterFade) minAfterFade = env[f];
		}
	}
	const peaks = rows.slice(BODY_FLOW.fadeBeats);
	return {
		maxEventsPerPump: maxEvents,
		beats: rows,
		peakRelRefDb: relRef(peakSum / Math.max(1, counted)),
		floorRelRefDb: relRef(floorSum / Math.max(1, counted)),
		swellDb: Math.round((relRef(peakSum / Math.max(1, counted)) - relRef(floorSum / Math.max(1, counted))) * 10) / 10,
		quietest20msRelRefDb: relRef(minAfterFade),
		everyPeakBetweenTheSounds: peaks.length > 0 && peaks.every((r) => r.peakAfterFirstSoundMs > 0 && r.peakAfterFirstSoundMs < r.dubMs),
	};
}
