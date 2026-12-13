/**
 * @file The V4 cues of SOUND_LIST part T, rendered offline for the
 * `?dev=u02-audio&selftest=1` self-test (owner: qa-verifier; dev only, loaded
 * only by src/dev/scene-u02-audio.js).
 *
 * The same method as the sound-designer's harness
 * (docs/research/evidence/T-010/sound/harness/entry.template.js): the real
 * `buildGraph` + `createAudioCore` in an OfflineAudioContext at 48 kHz, cut 0,
 * the core pumped every 10 ms inside the render. Three renders:
 *   cues   each V4 cue alone in its own 1.6 s window (SND-STATE both
 *          variants): loudest 100 ms rel. REF, sample peak, accepted
 *   music  the END music 12 s, a calm view at 10 s (the ticker must stop),
 *          then a music trigger inside the calm (must be refused)
 *   calm   a world cue (SND-STATE) refused in calm, a ui cue (SND-PAUSE)
 *          played in calm
 * Allocates freely: a dev measurement, never in the lesson.
 */
import { CUES } from '../audio/cues.js';
import { MUSIC } from '../audio/u02-sound.js';
import { buildGraph } from '../audio/graph.js';
import { createAudioCore } from '../audio/core.js';

const RATE = 48000;
const REF_DBFS = -33;
const W = 1.6;

/** SOUND_LIST T.1, "measured" column (dB rel. REF, loudest 100 ms, alone). Literals on purpose. */
export const V4_MEASURED = Object.freeze({
	'SND-STATE:mark': -12.3,
	'SND-STATE:stop': -18.3,
	'SND-COMPARE': -14.8,
	'SND-QUIZ-RIGHT': -7.9,
	'SND-QUIZ-OTHER': -11.9,
	'SND-SORT': -13.8,
	'SND-HABIT': -12.2,
	'SND-SCORE': -6.8,
	'SND-PAUSE': -17.5,
	'SND-RESUME': -18.2,
});
/** SOUND_LIST T.1 buses. */
export const V4_BUS = Object.freeze({
	'SND-STATE': 'world',
	'SND-COMPARE': 'ui',
	'SND-QUIZ-RIGHT': 'ui',
	'SND-QUIZ-OTHER': 'ui',
	'SND-SORT': 'ui',
	'SND-HABIT': 'ui',
	'SND-SCORE': 'ui',
	'SND-PAUSE': 'ui',
	'SND-RESUME': 'ui',
	[MUSIC]: 'world',
});

async function render(seconds, steps) {
	const ctx = new OfflineAudioContext(2, Math.ceil(seconds * RATE), RATE);
	const g = buildGraph(ctx, { cut: 0, keepNoise: true });
	const core = createAudioCore(g);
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
	return { buf, maxEv, log, nodes: g.counts.total };
}

const db = (p) => 10 * Math.log10(Math.max(p, 1e-20));
const r1 = (x) => Math.round(x * 10) / 10;
/** Loudest 100 ms (rel. REF), RMS (rel. REF) and sample peak (dBFS) in [t0, t1). */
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
	return { max100ms: r1(db(mx) - REF_DBFS), rms: r1(db(sq / Math.max(1, i1 - i0)) - REF_DBFS), peakDbfs: r1(db(peak * peak)) };
}

const SHEET = [['SND-STATE', 'mark'], ['SND-STATE', 'stop'], ['SND-COMPARE'], ['SND-QUIZ-RIGHT'], ['SND-QUIZ-OTHER'], ['SND-SORT'], ['SND-HABIT'], ['SND-SCORE'], ['SND-PAUSE'], ['SND-RESUME']];

/** The three renders; resolves to a plain report (or `{ error }`). */
export async function measureV4Cues() {
	const out = { compiled: {}, cues: {}, accepted: {} };
	for (const id of Object.keys(V4_BUS)) out.compiled[id] = CUES[id] ? { bus: CUES[id].bus, level: CUES[id].level } : null;
	{
		const trig = (id, v) => (c) => c.trigger(id, v || null, 0, 1, 1);
		const steps = [[0.05, trig('SND-UI-PAGE')], ...SHEET.map(([id, v], i) => [(i + 1) * W + 0.05, trig(id, v)])];
		const r = await render((SHEET.length + 1) * W, steps);
		out.nodes = r.nodes;
		out.maxEventsPerPump = r.maxEv;
		SHEET.forEach(([id, v], i) => {
			const key = v ? `${id}:${v}` : id;
			out.cues[key] = measure(r.buf, (i + 1) * W, (i + 2) * W);
			out.accepted[key] = r.log[i + 1] ? r.log[i + 1][1] : null;
		});
	}
	{
		const music = (c) => c.trigger(MUSIC, null, 0, 1, 1, null, 0, Infinity);
		const steps = [
			[0.5, music],
			[9.9, (c) => c.tickerActive(MUSIC)],
			[10.0, (c) => (c.setSession('calm'), c.tickerActive(MUSIC))],
			[10.5, (c) => c.tickerActive(MUSIC)],
			[11.0, music],
			[11.2, (c) => c.tickerActive(MUSIC)],
		];
		const r = await render(12.5, steps);
		out.music = { log: r.log, loud: measure(r.buf, 0.5, 9.9), afterCalm: measure(r.buf, 10.4, 12.4) };
	}
	{
		const steps = [
			[0, (c) => c.setSession('calm')],
			[0.5, (c) => c.trigger('SND-STATE', null, 0, 1, 1)],
			[1.0, (c) => c.trigger('SND-PAUSE', null, 0, 1, 1)],
		];
		const r = await render(2.0, steps);
		out.calm = { log: r.log, pause: measure(r.buf, 1.0, 1.9) };
	}
	return out;
}
