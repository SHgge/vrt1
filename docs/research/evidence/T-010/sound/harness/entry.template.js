// Offline renders of the T-010 V4 cues and the END music (SOUND_LIST T). ROOT is replaced per tree.
import { MUSIC, MUSIC_STEP, REWARD_CUES } from '__ROOT__/src/audio/u02-sound.js';
import { buildGraph } from '__ROOT__/src/audio/graph.js';
import { createAudioCore } from '__ROOT__/src/audio/core.js';
import { CUES } from '__ROOT__/src/audio/cues.js';

const RATE = 48000;
const OUT_RATE = 24000;
const REF_DBFS = -33;

async function renderRaw(seconds, steps) {
	const ctx = new OfflineAudioContext(2, Math.ceil(seconds * RATE), RATE);
	const g = buildGraph(ctx, { cut: 0, keepNoise: true });
	const core = createAudioCore(g);
	const nodes0 = g.counts.total;
	const Q = 128 / RATE;
	let k = 0;
	let maxEv = 0;
	const log = [];
	const tick = (c) => {
		core.setClock(c, 0, true);
		while (k < steps.length && steps[k][0] <= c) {
			const r = steps[k][1](core);
			if (r !== undefined) log.push([Math.round(steps[k][0] * 100) / 100, r]);
			k++;
		}
		core.pump(c, 0, true, 64);
		core.updatePlace();
		maxEv = Math.max(maxEv, core.stats.eventsLastPump);
	};
	tick(0);
	let last = 0;
	for (let c = 0.01; c < seconds - 0.05; c += 0.01) {
		const q = Math.round(c / Q) * Q;
		if (q <= last) continue;
		last = q;
		ctx.suspend(q).then(() => {
			tick(q);
			ctx.resume();
		});
	}
	const buf = await ctx.startRendering();
	return { buf, maxEv, log, nodes: nodes0, voicesStolen: core.stats.voicesStolen };
}

function wav(buf, from) {
	const a = buf.getChannelData(0);
	const b = buf.getChannelData(1);
	const i0 = Math.floor(from * RATE);
	const n = Math.floor((a.length - i0) / 2);
	const out = new DataView(new ArrayBuffer(44 + n * 4));
	const str = (o, s) => { for (let i = 0; i < s.length; i++) out.setUint8(o + i, s.charCodeAt(i)); };
	str(0, 'RIFF'); out.setUint32(4, 36 + n * 4, true); str(8, 'WAVE'); str(12, 'fmt ');
	out.setUint32(16, 16, true); out.setUint16(20, 1, true); out.setUint16(22, 2, true);
	out.setUint32(24, OUT_RATE, true); out.setUint32(28, OUT_RATE * 4, true); out.setUint16(32, 4, true); out.setUint16(34, 16, true);
	str(36, 'data'); out.setUint32(40, n * 4, true);
	for (let i = 0; i < n; i++) {
		const j = i0 + 2 * i;
		const l = 0.25 * (a[j - 1] || 0) + 0.5 * a[j] + 0.25 * (a[j + 1] || 0);
		const r = 0.25 * (b[j - 1] || 0) + 0.5 * b[j] + 0.25 * (b[j + 1] || 0);
		out.setInt16(44 + i * 4, Math.max(-32767, Math.min(32767, Math.round(l * 32767))), true);
		out.setInt16(46 + i * 4, Math.max(-32767, Math.min(32767, Math.round(r * 32767))), true);
	}
	return out.buffer;
}

const db = (p) => 10 * Math.log10(Math.max(p, 1e-20));
const r1 = (x) => Math.round(x * 10) / 10;
/** RMS, loudest 100 ms, sample peak, first sound (> -70 dBFS) and the steepest 5 ms rise (dB) in [t0, t1). */
function measure(buf, t0, t1) {
	const a = buf.getChannelData(0);
	const b = buf.getChannelData(1);
	const i0 = Math.floor(t0 * RATE);
	const i1 = Math.min(a.length, Math.floor(t1 * RATE));
	let sq = 0;
	let peak = 0;
	for (let i = i0; i < i1; i++) {
		sq += 0.5 * (a[i] * a[i] + b[i] * b[i]);
		peak = Math.max(peak, Math.abs(a[i]), Math.abs(b[i]));
	}
	const m = Math.floor(0.1 * RATE);
	let mx = 0;
	for (let s = i0; s + m <= i1; s += Math.floor(m / 4)) {
		let w = 0;
		for (let i = s; i < s + m; i++) w += 0.5 * (a[i] * a[i] + b[i] * b[i]);
		mx = Math.max(mx, w / m);
	}
	const f = Math.floor(0.005 * RATE);
	let prev = -200;
	let rise = 0;
	let first = -1;
	let lastLoud = -1;
	for (let s = i0; s + f <= i1; s += f) {
		let w = 0;
		for (let i = s; i < s + f; i++) w += 0.5 * (a[i] * a[i] + b[i] * b[i]);
		const d = db(w / f);
		if (d > -70 && first < 0) first = (s - i0) / RATE;
		if (d > -70) lastLoud = (s - i0) / RATE;
		if (prev > -70 && d - prev > rise) rise = d - prev;
		prev = d;
	}
	return { rmsRelRef: r1(db(sq / Math.max(1, i1 - i0)) - REF_DBFS), max100msRelRef: r1(db(mx) - REF_DBFS), peakDbfs: r1(db(peak * peak)), firstSoundS: r1(first * 100) / 100, audibleForS: lastLoud < 0 ? 0 : r1((lastLoud - first) * 10) / 10, steepest5msRiseDb: r1(rise) };
}

const trig = (id, v = null) => (c) => c.trigger(id, v, 0, 1, 1);
const W = 1.6;
const SHEET = [
	['SND-STATE', 'mark'], ['SND-STATE', 'stop'], ['SND-COMPARE'], ['SND-QUIZ-RIGHT'], ['SND-QUIZ-OTHER'], ['SND-SORT'], ['SND-HABIT'], ['SND-SCORE'], ['SND-PAUSE'], ['SND-RESUME'],
	['SND-UI-DONE'], ['SND-UI-PRESS'], ['SND-UI-RETRY'], ['SND-UI-PAGE'],
];
const music = (c) => c.trigger(MUSIC, null, 0, 1, 1, null, 0, Infinity);
const room = [[0, (c) => c.startSession()], [0, (c) => c.setLevel(0, { heart: false, cue: false })]];

async function run() {
	const out = { rewardCues: REWARD_CUES, musicStep: MUSIC_STEP, compiled: {} };
	for (const [id] of SHEET) if (CUES[id]) out.compiled[id] = { bus: CUES[id].bus, level: CUES[id].level, index: CUES[id].index, lengthS: r1(CUES[id].variants[CUES[id].defaultVariant].length * 100) / 100 };
	// 1. Each cue alone (window 0 a warm-up), no session: silence around it.
	{
		const steps = [[0.05, trig('SND-UI-PAGE')], ...SHEET.map(([id, v], i) => [(i + 1) * W + 0.05, trig(id, v)])];
		const secs = (SHEET.length + 1) * W;
		const r = await renderRaw(secs, steps);
		out.cues = { maxEventsPerPump: r.maxEv, nodes: r.nodes, accepted: r.log.map((x) => x[1]) };
		SHEET.forEach(([id, v], i) => (out.cues[v ? `${id}:${v}` : id] = measure(r.buf, (i + 1) * W, (i + 2) * W)));
		await fetch('/save?name=v4-cues', { method: 'POST', body: wav(r.buf, W) });
	}
	// 2. The music alone (30 s), with a calm view at 30 s (the ticker must stop), then 2 s of quiet.
	{
		const steps = [[0.5, music], [30.0, (c) => (c.setSession('calm'), c.tickerActive(MUSIC))], [31.0, (c) => c.tickerActive(MUSIC)], [32.0, (c) => c.setSession('running')], [32.5, (c) => c.trigger('SND-STATE', null, 0, 1, 1)]];
		const r = await renderRaw(34, steps);
		out.musicAlone = { maxEventsPerPump: r.maxEv, log: r.log, loop1: measure(r.buf, 0.5, 0.5 + 32 * MUSIC_STEP), loop2: measure(r.buf, 0.5 + 32 * MUSIC_STEP, 30), afterCalm: measure(r.buf, 30.4, 32) };
		await fetch('/save?name=end-music-alone', { method: 'POST', body: wav(r.buf, 0) });
	}
	// 3. The END room: room tone, the music, a sort card, a right answer, an other answer, the habit, the score.
	{
		const steps = [...room, [2.0, music], [8.0, trig('SND-SORT')], [11.0, trig('SND-QUIZ-OTHER')], [14.0, trig('SND-QUIZ-RIGHT')], [17.0, trig('SND-HABIT')], [20.0, trig('SND-SCORE')], [24.0, trig('SND-PAUSE')], [24.0, (c) => c.setSession('calm')], [27.0, trig('SND-RESUME')], [27.0, (c) => c.setSession('running')], [28.0, music]];
		const r = await renderRaw(32, steps);
		out.endRoom = {
			maxEventsPerPump: r.maxEv,
			voicesStolen: r.voicesStolen,
			log: r.log,
			roomOnly: measure(r.buf, 0.8, 2.0),
			roomAndMusic: measure(r.buf, 2.5, 7.9),
			sort: measure(r.buf, 8.0, 9.0),
			other: measure(r.buf, 11.0, 12.0),
			right: measure(r.buf, 14.0, 15.0),
			habit: measure(r.buf, 17.0, 18.0),
			score: measure(r.buf, 20.0, 22.0),
			pauseAndCalm: measure(r.buf, 24.0, 26.9),
			resume: measure(r.buf, 27.0, 28.0),
			whole: measure(r.buf, 0, 32),
		};
		await fetch('/save?name=end-room', { method: 'POST', body: wav(r.buf, 0) });
	}
	// 4. Calm: a world cue (SND-STATE) is refused, a ui cue (SND-PAUSE) plays.
	{
		const steps = [[0, (c) => c.setSession('calm')], [0.5, trig('SND-STATE')], [1.0, trig('SND-PAUSE')], [1.5, (c) => c.trigger(MUSIC, null, 0, 1, 1, null, 0, Infinity)]];
		const r = await renderRaw(2.5, steps);
		out.calm = { log: r.log };
	}
	await fetch('/save?name=v4-levels', { method: 'POST', body: JSON.stringify(out, null, 1) });
	await fetch('/done', { method: 'POST' });
}
run().catch(async (e) => {
	await fetch('/done?err=' + encodeURIComponent(String((e && e.stack) || e)), { method: 'POST' });
});
