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

// Burst scan (T-009 holdParam fix): a running cut-off ramp cut at "now" by the core's own writes.
// f: the tool chain's cut-off (core.curve -> holdParam); m: the section's flow (setModelFlow -> writeModel);
// r: a calm view at points of a ride (rideCut -> the bed's cut-off schedule held).
const fr = (c) => c.graph.tool.bp.frequency;
const TS1 = new Float32Array(1);
const VS1 = new Float32Array(1);
const F = (v) => (c) => {
	TS1[0] = 0.4;
	VS1[0] = v;
	c.curve(fr(c), 0, TS1, VS1, 1);
};
const M = (f) => (c) => c.setModelFlow({ flow: f }, 0.4);
const RIDE = { delay: 1.0, easeIn: 3, cruise: 3, easeOut: 2.5, curve: 'smoothstep' };
const SCEN = [
	['f0', 3, 1.7, [...room(3, false), [3.800, F(295)], [4.000, F(290)]]],
	['f1', 3, 1.725, [...room(3, false), [3.825, F(295)], [4.025, F(290)]]],
	['f2', 3, 1.75, [...room(3, false), [3.850, F(295)], [4.050, F(290)]]],
	['f3', 3, 1.775, [...room(3, false), [3.875, F(295)], [4.075, F(290)]]],
	['f4', 3, 1.8, [...room(3, false), [3.900, F(295)], [4.100, F(290)]]],
	['f5', 3, 1.825, [...room(3, false), [3.925, F(295)], [4.125, F(290)]]],
	['f6', 3, 1.85, [...room(3, false), [3.950, F(295)], [4.150, F(290)]]],
	['f7', 3, 1.875, [...room(3, false), [3.975, F(295)], [4.175, F(290)]]],
	['f8', 3, 1.9, [...room(3, false), [4.000, F(295)], [4.200, F(290)]]],
	['f9', 3, 1.925, [...room(3, false), [4.025, F(295)], [4.225, F(290)]]],
	['f10', 3, 1.95, [...room(3, false), [4.050, F(295)], [4.250, F(290)]]],
	['f11', 3, 1.975, [...room(3, false), [4.075, F(295)], [4.275, F(290)]]],
	['f12', 3, 2.0, [...room(3, false), [4.100, F(295)], [4.300, F(290)]]],
	['f13', 3, 2.025, [...room(3, false), [4.125, F(295)], [4.325, F(290)]]],
	['f14', 3, 2.05, [...room(3, false), [4.150, F(295)], [4.350, F(290)]]],
	['f15', 3, 2.075, [...room(3, false), [4.175, F(295)], [4.375, F(290)]]],
	['f16', 3, 2.1, [...room(3, false), [4.200, F(295)], [4.400, F(290)]]],
	['f17', 3, 2.125, [...room(3, false), [4.225, F(295)], [4.425, F(290)]]],
	['f18', 3, 2.15, [...room(3, false), [4.250, F(295)], [4.450, F(290)]]],
	['f19', 3, 2.175, [...room(3, false), [4.275, F(295)], [4.475, F(290)]]],
	['f20', 3, 2.2, [...room(3, false), [4.300, F(295)], [4.500, F(290)]]],
	['f21', 3, 2.225, [...room(3, false), [4.325, F(295)], [4.525, F(290)]]],
	['f22', 3, 2.25, [...room(3, false), [4.350, F(295)], [4.550, F(290)]]],
	['f23', 3, 2.275, [...room(3, false), [4.375, F(295)], [4.575, F(290)]]],
	['f24', 3, 2.3, [...room(3, false), [4.400, F(295)], [4.600, F(290)]]],
	['f25', 3, 2.325, [...room(3, false), [4.425, F(295)], [4.625, F(290)]]],
	['f26', 3, 2.35, [...room(3, false), [4.450, F(295)], [4.650, F(290)]]],
	['f27', 3, 2.375, [...room(3, false), [4.475, F(295)], [4.675, F(290)]]],
	['f28', 3, 2.4, [...room(3, false), [4.500, F(295)], [4.700, F(290)]]],
	['f29', 3, 2.425, [...room(3, false), [4.525, F(295)], [4.725, F(290)]]],
	['f30', 3, 2.45, [...room(3, false), [4.550, F(295)], [4.750, F(290)]]],
	['f31', 3, 2.475, [...room(3, false), [4.575, F(295)], [4.775, F(290)]]],
	['f32', 3, 2.5, [...room(3, false), [4.600, F(295)], [4.800, F(290)]]],
	['f33', 3, 2.525, [...room(3, false), [4.625, F(295)], [4.825, F(290)]]],
	['f34', 3, 2.55, [...room(3, false), [4.650, F(295)], [4.850, F(290)]]],
	['f35', 3, 2.575, [...room(3, false), [4.675, F(295)], [4.875, F(290)]]],
	['f36', 3, 2.6, [...room(3, false), [4.700, F(295)], [4.900, F(290)]]],
	['f37', 3, 2.625, [...room(3, false), [4.725, F(295)], [4.925, F(290)]]],
	['f38', 3, 2.65, [...room(3, false), [4.750, F(295)], [4.950, F(290)]]],
	['f39', 3, 2.675, [...room(3, false), [4.775, F(295)], [4.975, F(290)]]],
	['f40', 3, 2.7, [...room(3, false), [4.800, F(295)], [5.000, F(290)]]],
	['f41', 3, 2.725, [...room(3, false), [4.825, F(295)], [5.025, F(290)]]],
	['f42', 3, 2.75, [...room(3, false), [4.850, F(295)], [5.050, F(290)]]],
	['f43', 3, 2.775, [...room(3, false), [4.875, F(295)], [5.075, F(290)]]],
	['f44', 3, 2.8, [...room(3, false), [4.900, F(295)], [5.100, F(290)]]],
	['f45', 3, 2.825, [...room(3, false), [4.925, F(295)], [5.125, F(290)]]],
	['f46', 3, 2.85, [...room(3, false), [4.950, F(295)], [5.150, F(290)]]],
	['f47', 3, 2.875, [...room(3, false), [4.975, F(295)], [5.175, F(290)]]],
	['m0', 3, 1.7, [...room(3, false), [3.800, M(0.8)], [4.000, M(0.6)]]],
	['m1', 3, 1.75, [...room(3, false), [3.850, M(0.8)], [4.050, M(0.6)]]],
	['m2', 3, 1.8, [...room(3, false), [3.900, M(0.8)], [4.100, M(0.6)]]],
	['m3', 3, 1.85, [...room(3, false), [3.950, M(0.8)], [4.150, M(0.6)]]],
	['m4', 3, 1.9, [...room(3, false), [4.000, M(0.8)], [4.200, M(0.6)]]],
	['m5', 3, 1.95, [...room(3, false), [4.050, M(0.8)], [4.250, M(0.6)]]],
	['m6', 3, 2.0, [...room(3, false), [4.100, M(0.8)], [4.300, M(0.6)]]],
	['m7', 3, 2.05, [...room(3, false), [4.150, M(0.8)], [4.350, M(0.6)]]],
	['m8', 3, 2.1, [...room(3, false), [4.200, M(0.8)], [4.400, M(0.6)]]],
	['m9', 3, 2.15, [...room(3, false), [4.250, M(0.8)], [4.450, M(0.6)]]],
	['m10', 3, 2.2, [...room(3, false), [4.300, M(0.8)], [4.500, M(0.6)]]],
	['m11', 3, 2.25, [...room(3, false), [4.350, M(0.8)], [4.550, M(0.6)]]],
	['m12', 3, 2.3, [...room(3, false), [4.400, M(0.8)], [4.600, M(0.6)]]],
	['m13', 3, 2.35, [...room(3, false), [4.450, M(0.8)], [4.650, M(0.6)]]],
	['m14', 3, 2.4, [...room(3, false), [4.500, M(0.8)], [4.700, M(0.6)]]],
	['m15', 3, 2.45, [...room(3, false), [4.550, M(0.8)], [4.750, M(0.6)]]],
	['m16', 3, 2.5, [...room(3, false), [4.600, M(0.8)], [4.800, M(0.6)]]],
	['m17', 3, 2.55, [...room(3, false), [4.650, M(0.8)], [4.850, M(0.6)]]],
	['m18', 3, 2.6, [...room(3, false), [4.700, M(0.8)], [4.900, M(0.6)]]],
	['m19', 3, 2.65, [...room(3, false), [4.750, M(0.8)], [4.950, M(0.6)]]],
	['m20', 3, 2.7, [...room(3, false), [4.800, M(0.8)], [5.000, M(0.6)]]],
	['m21', 3, 2.75, [...room(3, false), [4.850, M(0.8)], [5.050, M(0.6)]]],
	['m22', 3, 2.8, [...room(3, false), [4.900, M(0.8)], [5.100, M(0.6)]]],
	['m23', 3, 2.85, [...room(3, false), [4.950, M(0.8)], [5.150, M(0.6)]]],
	['r0', 3, 2.9, [...room(4), [4.2, (c) => c.startRide(RIDE)], [5.200, (c) => c.setSession('calm')]]],
	['r1', 3, 3.3, [...room(4), [4.2, (c) => c.startRide(RIDE)], [5.600, (c) => c.setSession('calm')]]],
	['r2', 3, 3.7, [...room(4), [4.2, (c) => c.startRide(RIDE)], [6.000, (c) => c.setSession('calm')]]],
	['r3', 3, 4.1, [...room(4), [4.2, (c) => c.startRide(RIDE)], [6.400, (c) => c.setSession('calm')]]],
	['r4', 3, 4.5, [...room(4), [4.2, (c) => c.startRide(RIDE)], [6.800, (c) => c.setSession('calm')]]],
	['r5', 3, 4.9, [...room(4), [4.2, (c) => c.startRide(RIDE)], [7.200, (c) => c.setSession('calm')]]],
	['r6', 3, 5.3, [...room(4), [4.2, (c) => c.startRide(RIDE)], [7.600, (c) => c.setSession('calm')]]],
	['r7', 3, 5.7, [...room(4), [4.2, (c) => c.startRide(RIDE)], [8.000, (c) => c.setSession('calm')]]],
	['r8', 3, 6.1, [...room(4), [4.2, (c) => c.startRide(RIDE)], [8.400, (c) => c.setSession('calm')]]],
	['r9', 3, 6.5, [...room(4), [4.2, (c) => c.startRide(RIDE)], [8.800, (c) => c.setSession('calm')]]],
	['r10', 3, 6.9, [...room(4), [4.2, (c) => c.startRide(RIDE)], [9.200, (c) => c.setSession('calm')]]],
	['r11', 3, 7.3, [...room(4), [4.2, (c) => c.startRide(RIDE)], [9.600, (c) => c.setSession('calm')]]],
	['r12', 3, 7.7, [...room(4), [4.2, (c) => c.startRide(RIDE)], [10.000, (c) => c.setSession('calm')]]],
	['r13', 3, 8.1, [...room(4), [4.2, (c) => c.startRide(RIDE)], [10.400, (c) => c.setSession('calm')]]],
	['r14', 3, 8.5, [...room(4), [4.2, (c) => c.startRide(RIDE)], [10.800, (c) => c.setSession('calm')]]],
	['r15', 3, 8.9, [...room(4), [4.2, (c) => c.startRide(RIDE)], [11.200, (c) => c.setSession('calm')]]]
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
