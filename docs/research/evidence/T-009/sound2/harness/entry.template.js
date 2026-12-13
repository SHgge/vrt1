// Offline renders of the T-009 lever / approach sounds (SOUND_LIST V.13). ROOT is replaced per tree.
// The real buildGraph + createAudioCore + the functions of src/audio/u02-sound.js, driven every 10 ms inside the render.
import {
	approachSound,
	approachStop,
	clotHoldStart,
	timeHoldStart,
	timeHoldStop,
	toolHoldStart,
	toolHoldStop,
} from '__ROOT__/src/audio/u02-sound.js';
import { buildGraph } from '__ROOT__/src/audio/graph.js';
import { createAudioCore } from '__ROOT__/src/audio/core.js';

const RATE = 48000;
const OUT_RATE = 24000;

/**
 * Drives the core every 10 ms INSIDE the render (OfflineAudioContext.suspend / resume at each 128-frame quantum):
 * a node property set mid-run (the tool chain's filter TYPE: band-pass for the wire and the wash, low-pass for the
 * section's flow and the approach) then takes effect at its own time. Driving the whole run before
 * startRendering() (the T-009/sound harness) leaves the LAST type set in force for the whole file.
 */
async function renderRaw(seconds, steps) {
	const ctx = new OfflineAudioContext(2, Math.ceil(seconds * RATE), RATE);
	const g = buildGraph(ctx, { cut: 0, keepNoise: true });
	const core = createAudioCore(g);
	const Q = 128 / RATE;
	let k = 0;
	let maxEv = 0;
	const tick = (c) => {
		core.setClock(c, 0, true);
		while (k < steps.length && steps[k][0] <= c) {
			steps[k][1](core);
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
	return { buf, maxEv };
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

const smooth = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
// The approach plan (src/core/approach.js: ramps 2.5 s, 5-10 s band).
const AP = { seconds: 9, rampS: 2.5 };
const at0 = 3.5;
const room = (lv, heart = true) => [[0, (c) => c.startSession()], [0, (c) => c.setLevel(lv, { heart, cue: false })]];
function approach(dirIn, from, to, cue = true) {
	return [
		// The glide's own level change (u02-world glide: one MAG-STEP pair, a fade of min(seconds, 4)).
		[at0, (c) => c.setLevel(to, { fade: 4, cue })],
		[at0 + 0.02, (c) => approachSound(c, dirIn, AP.seconds, AP.rampS)],
		[at0 + 0.02 + AP.seconds, (c) => approachStop(c, 0.05)],
	];
}
/** A held stretch of `secs` from t0 calling `each(c, p)` every 0.12 s (p = 0..1 of the stretch). */
function every(t0, secs, step, each) {
	const out = [];
	for (let t = step; t < secs; t += step) out.push([t0 + t, (c) => each(c, t / secs)]);
	return out;
}
const flow = { flow: 1 };
// As createU02Sound does (CLOT_SND): every 0.45 s, a 0.4 s ramp, none in the last 0.5 s of a stretch.
const thin = (c, overall) => {
	flow.flow = 1 - 0.6 * overall;
	c.setModelFlow(flow, 0.4);
};
const thinSteps = (t0, secs, from, span) => every(t0, secs - 0.5, 0.45, (c, p) => thin(c, from + span * ((p * (secs - 0.5)) / secs))).concat([[t0, (c) => thin(c, from)]]);
const balloonGauge = (p) => smooth((p - 0.35) / 0.65);

// [name, lead (s cut away), kept (s), steps]
const SCEN = [
	['approach-in', 3, 12, [...room(0), ...approach(true, 0, 2)]],
	['approach-out', 3, 12, [...room(2), ...approach(false, 2, 0)]],
	['approach-in-only', 3, 12, [[0, (c) => c.setLevel(0, { heart: false, cue: false })], ...approach(true, 0, 2, false)]],
	[
		'time-hold',
		3,
		10,
		[
			...room(3),
			[4.0, (c) => timeHoldStart(c, 0, 4)],
			[8.0, (c) => timeHoldStop(c)],
		],
	],
	[
		'time-hold-only',
		3,
		10,
		[[0, (c) => c.setLevel(3, { heart: false, cue: false })], [0, (c) => c.setModelFlow({ flow: 0 }, 0.4)], [4.0, (c) => timeHoldStart(c, 0, 4)], [8.0, (c) => timeHoldStop(c)]],
	],
	[
		'clot-hold',
		3,
		14,
		[
			...room(3),
			[4.0, (c) => clotHoldStart(c, 4)],
			...thinSteps(4.0, 4, 0, 0.5),
			[8.0, (c) => c.stopCue('SND-S3-FIBRIN')],
			[9.0, (c) => clotHoldStart(c, 4)],
			...thinSteps(9.0, 4, 0.5, 0.5),
			[13.0, (c) => c.stopCue('SND-S3-FIBRIN')],
			[13.0, (c) => c.modelBlock({})],
		],
	],
	[
		'tools',
		3,
		17,
		[
			...room(3),
			[0.5, (c) => c.modelBlock({ seconds: 0.5 })],
			[4.0, (c) => toolHoldStart(c, 'wire', 0, false)],
			[7.0, (c) => toolHoldStop(c, 'wire')],
			[7.8, (c) => toolHoldStart(c, 'inflate', 0, false)],
			...every(7.8, 4, 0.12, (c, p) => c.setToolGauge(balloonGauge(p), balloonGauge(p) >= 0.9)),
			[11.8, (c) => c.setToolGauge(1, true)],
			[11.82, (c) => toolHoldStop(c, 'inflate')],
			[12.6, (c) => toolHoldStart(c, 'stent', 0, false)],
			...every(12.6, 4, 0.12, (c, p) => c.setToolGauge(smooth(p), smooth(p) >= 0.9)),
			[16.6, (c) => c.setToolGauge(1, true)],
			[16.62, (c) => toolHoldStop(c, 'stent')],
			[16.85, (c) => c.trigger('SND-S4-DEFLATE', null, 0, 1, 1)],
			[18.1, (c) => c.trigger('SND-S4-WITHDRAW', null, 0, 1, 1)],
		],
	],
];

async function run() {
	const only = new URLSearchParams(location.search).get('only');
	const events = {};
	for (const [name, lead, kept, steps] of SCEN) {
		if (only && only !== name) continue;
		steps.sort((a, b) => a[0] - b[0]);
		const { buf, maxEv } = await renderRaw(lead + kept, steps);
		events[name] = maxEv;
		await fetch('/save?name=' + name, { method: 'POST', body: wav(buf, lead) });
	}
	await fetch('/save?name=events-per-pump', { method: 'POST', body: JSON.stringify(events) });
	await fetch('/done', { method: 'POST' });
}
run().catch(async (e) => {
	await fetch('/done?err=' + encodeURIComponent(String((e && e.stack) || e)), { method: 'POST' });
});
