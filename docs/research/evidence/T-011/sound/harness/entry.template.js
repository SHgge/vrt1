// Offline renders of the hands layer's sounds (SOUND_LIST part U, T-011). __ROOT__ is replaced per tree.
// The real buildGraph + createAudioCore of src/audio, pumped every 10 ms inside the render; after each pump the
// module's own frame hook (handsFrame) runs, as engine.updateAudio does. The scene's calls are the real
// handsSound.* calls. playCue of the engine cannot reach an offline core, so the two squeeze marks and the
// one-shots are triggered on the core here, at the moment the module asks for them (its counts).
import '__ROOT__/src/audio/u02-sound.js';
import { GAUGE_SND, HAND_BEAT, SQUEEZE_SND, handsFrame, handsSound, placeBeat } from '__ROOT__/src/audio/hands-sound.js';
import { BEAT_PERIOD } from '__ROOT__/src/audio/mix.js';
import { buildGraph } from '__ROOT__/src/audio/graph.js';
import { createAudioCore } from '__ROOT__/src/audio/core.js';
import { CUES } from '__ROOT__/src/audio/cues.js';

const RATE = 48000;
const OUT_RATE = 24000;
const REF_DBFS = -33;
const only = new URLSearchParams(location.search).get('only');

/** A stand-in Object3D: identity attitude at (x, y, z). */
function thing(x = 0, y = 0, z = 0) {
	const e = new Float32Array(16);
	e[0] = e[5] = e[10] = e[15] = 1;
	e[12] = x;
	e[13] = y;
	e[14] = z;
	return { matrixWorld: { elements: e }, set(a, b, c) { e[12] = a; e[13] = b; e[14] = c; } };
}
const EAR_BACK = HAND_BEAT.earBackM;
/** The listener: the camera at the origin, looking down -Z. */
const head = thing(0, 0, 0);
/** Places of the copy, relative to the camera (metres). */
const ARM = [0.08, -0.28, -0.26]; // 0.448 m from the point between the ears
const EAR = [0.19, 0, EAR_BACK]; // beside the right ear, 0.19 m
const STAND = [0, -0.188, -0.517]; // on its stand, 0.55 m from the eye

async function renderRaw(seconds, steps, opt = {}) {
	const ctx = new OfflineAudioContext(2, Math.ceil(seconds * RATE), RATE);
	const g = buildGraph(ctx, { cut: 0, keepNoise: true });
	const core = createAudioCore(g);
	if (opt.noHeart) g.heart.place.node.disconnect();
	const nodes0 = g.counts.total;
	const Q = 128 / RATE;
	let k = 0;
	let maxEv = 0;
	const log = [];
	const beats = [];
	const trig0 = core.trigger;
	let clockNow = 0;
	core.trigger = (...a) => {
		const ok = trig0(...a);
		if (a[0] === 'SND-HAND-BEAT') beats.push({ at: Math.round(clockNow * 1000) / 1000, tb: Math.round(a[8] * 1000) / 1000, pan: Math.round(a[2] * 100) / 100, ampDb: Math.round(200 * Math.log10(a[4])) / 10, ok });
		return ok;
	};
	handsSound.stop();
	const tick = (c) => {
		clockNow = c;
		core.setClock(c, 0, true);
		while (k < steps.length && steps[k][0] <= c) {
			const r = steps[k][1](core, g);
			if (r !== undefined) log.push([Math.round(steps[k][0] * 100) / 100, r]);
			k++;
		}
		if (opt.each) opt.each(c, core, g);
		core.pump(c, 0, true, 64);
		core.updatePlace();
		handsFrame(core, head, c);
		// The module's playCue calls (refused by the engine's silent core, so never counted): detect the
		// squeeze's shut / open from its state and play the mark on this core.
		const now = handsSound.report();
		if (now.squeeze.shut !== tick.shut) {
			tick.shut = now.squeeze.shut;
			if (c > 0 && core.state.session === 'running') core.trigger('SND-SQUEEZE', tick.shut ? 'shut' : 'open', 0, 1, 1);
		}
		maxEv = Math.max(maxEv, core.stats.eventsLastPump);
	};
	tick.shut = false;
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
	return { buf, maxEv, log, beats, nodes: nodes0, nodesAfter: g.counts.total, voicesStolen: core.stats.voicesStolen, dropped: core.stats.cuesDropped, counts: handsSound.report().counts };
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
/** RMS, loudest 100 ms, sample peak, left and right RMS, first sound and steepest 5 ms rise in [t0, t1). */
function measure(buf, t0, t1) {
	const a = buf.getChannelData(0);
	const b = buf.getChannelData(1);
	const i0 = Math.floor(t0 * RATE);
	const i1 = Math.min(a.length, Math.floor(t1 * RATE));
	let sq = 0;
	let sl = 0;
	let sr = 0;
	let peak = 0;
	for (let i = i0; i < i1; i++) {
		sl += a[i] * a[i];
		sr += b[i] * b[i];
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
	for (let s = i0; s + f <= i1; s += f) {
		let w = 0;
		for (let i = s; i < s + f; i++) w += 0.5 * (a[i] * a[i] + b[i] * b[i]);
		const d = db(w / f);
		if (d > -70 && first < 0) first = (s - i0) / RATE;
		if (prev > -70 && d - prev > rise) rise = d - prev;
		prev = d;
	}
	const n = Math.max(1, i1 - i0);
	return { rmsRelRef: r1(db(sq / n) - REF_DBFS), max100msRelRef: r1(db(mx) - REF_DBFS), peakDbfs: r1(db(peak * peak)), leftRelRef: r1(db(sl / n) - REF_DBFS), rightRelRef: r1(db(sr / n) - REF_DBFS), firstSoundS: r1(first * 100) / 100, steepest5msRiseDb: r1(rise) };
}
/** Loudest 100 ms of each beat window [tb, tb + period) for the beats listed; and the onset (first sample over
 *  `thr`) after tb - 20 ms, in ms relative to tb. */
function perBeat(buf, times, thr = 2e-4) {
	const a = buf.getChannelData(0);
	const b = buf.getChannelData(1);
	return times.map((tb) => {
		const m = measure(buf, tb, tb + BEAT_PERIOD);
		let on = null;
		for (let i = Math.floor((tb - 0.02) * RATE); i < Math.floor((tb + 0.1) * RATE); i++) {
			if (Math.abs(a[i]) > thr || Math.abs(b[i]) > thr) {
				on = Math.round((i / RATE - tb) * 10000) / 10;
				break;
			}
		}
		return { tb: Math.round(tb * 1000) / 1000, max100: m.max100msRelRef, rms: m.rmsRelRef, left: m.leftRelRef, right: m.rightRelRef, onsetMs: on };
	});
}

const trig = (id, v = null, amp = 1) => (c) => c.trigger(id, v, 0, 1, amp);
const body = [[0, (c) => c.startSession()], [0, (c) => c.setLevel(0, { heart: true, cue: false })]];
const section = [[0, (c) => c.startSession()], [0, (c) => c.setLevel(3, { heart: true, cue: false })], [0.1, (c) => c.setModelFlow({ flow: 0 })]];
const lerp = (a, b, x) => a + (b - a) * Math.max(0, Math.min(1, x));
const smooth = (x) => { const u = Math.max(0, Math.min(1, x)); return u * u * (3 - 2 * u); };
/** The sim's rule in short (src/sim/clot.js flowOfNarrowing): flat to four fifths, then an authored fall to 0. */
const flowOf = (n) => (n <= 0.8 ? 1 : 1 - smooth((n - 0.8) / 0.2));
/** Calls beat() once per beat from t0 to t1 (the scene's haptic tick). */
function beater(t0, t1, copy, gain = () => 1) {
	let next = t0;
	return (c) => {
		if (c >= next && c < t1) {
			next += BEAT_PERIOD;
			handsSound.beat(copy, gain(c));
		}
	};
}
const save = (name, buf, from = 0) => fetch('/save?name=' + name, { method: 'POST', body: wav(buf, from) });

async function run() {
	const out = { rate: RATE, constants: { HAND_BEAT, SQUEEZE_SND, GAUGE_SND }, compiled: {} };
	for (const id of ['SND-HAND-BEAT', 'SND-HAND-NEAR', 'SND-HAND-TAKE', 'SND-HAND-PUT', 'SND-SQUEEZE', 'SND-WIRE-STOP']) {
		const q = CUES[id];
		out.compiled[id] = { bus: q.bus, level: q.level, prio: q.prio, index: q.index, variants: Object.fromEntries(Object.keys(q.variants).map((v) => [v, r1(q.variants[v].length * 100) / 100])) };
	}
	// The distance law, as the module computes it.
	out.distance = [0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.45, 0.5, 0.55, 0.626, 0.71, 1.0].map((d) => {
		const amp = placeBeat(head, thing(0, 0, EAR_BACK - d));
		return { m: d, levelDb: r1(HAND_BEAT.nearDb + 20 * Math.log10(amp)) };
	});
	out.places = { arm: { ampDb: r1(20 * Math.log10(placeBeat(head, thing(...ARM)))), pan: handsSound.report().beat.pan }, ear: { ampDb: r1(20 * Math.log10(placeBeat(head, thing(...EAR)))), pan: handsSound.report().beat.pan }, stand: { ampDb: r1(20 * Math.log10(placeBeat(head, thing(...STAND)))), pan: handsSound.report().beat.pan } };

	// 1. Each cue alone (window 0 a warm-up), no session: silence around it.
	if (!only || only === 'cues') {
		const W = 1.6;
		const SHEET = [
			['SND-HAND-NEAR'], ['SND-HAND-TAKE'], ['SND-HAND-PUT'], ['SND-SQUEEZE', 'shut'], ['SND-SQUEEZE', 'open'], ['SND-WIRE-STOP'], ['SND-HAND-BEAT'], ['SND-HAND-BEAT', null, 0.4444],
			['SND-STATE', 'mark'], ['SND-STATE', 'stop'], ['SND-UI-PRESS'], ['SND-UI-HOVER'], ['SND-S4-CONTACT'], ['SND-UI-DONE'],
		];
		const steps = [[0.05, trig('SND-UI-PAGE')], ...SHEET.map(([id, v, amp], i) => [(i + 1) * W + 0.05, trig(id, v, amp || 1)])];
		const r = await renderRaw((SHEET.length + 1) * W, steps);
		out.cues = { maxEventsPerPump: r.maxEv, nodes: r.nodes, accepted: r.log.map((x) => x[1]) };
		SHEET.forEach(([id, v, amp], i) => (out.cues[`${id}${v ? ':' + v : ''}${amp ? ' x' + amp : ''}`] = measure(r.buf, (i + 1) * W, (i + 2) * W)));
		await save('hands-cues', r.buf, W);
	}

	// 2. Calibration and sync: the room beat alone (GAUGE, -4) against the copy's beat alone at the same
	// nominal level (the heartbeat chain unplugged in the second render; the beat clock runs on).
	if (!only || only === 'cal') {
		const T = 12;
		const a = await renderRaw(T, [[0, (c) => c.setHeart('GAUGE')]]);
		// -4 on the heartbeat's scale = 1 dB under the near level: 0.2244 m.
		const d = HAND_BEAT.refM / Math.pow(10, (-4 - HAND_BEAT.nearDb) / 20);
		const copy = thing(0, 0, EAR_BACK - d);
		const b = await renderRaw(T, [[0, (c) => c.setHeart('GAUGE')]], { noHeart: true, each: beater(0.1, T, copy) });
		const times = b.beats.filter((x) => x.ok && x.tb > 4 && x.tb < T - 1.2).map((x) => x.tb);
		out.cal = {
			copyAtM: Math.round(d * 1000) / 1000,
			beatsWritten: b.beats.length,
			leadMs: { min: Math.round(Math.min(...b.beats.map((x) => (x.tb - x.at) * 1000))), max: Math.round(Math.max(...b.beats.map((x) => (x.tb - x.at) * 1000))) },
			room: { window: measure(a.buf, 4.5, 4.5 + 6 * BEAT_PERIOD), beats: perBeat(a.buf, times) },
			copy: { window: measure(b.buf, 4.5, 4.5 + 6 * BEAT_PERIOD), beats: perBeat(b.buf, times) },
			maxEventsPerPump: Math.max(a.maxEv, b.maxEv),
		};
		await save('beat-room-alone', a.buf, 4);
		await save('beat-copy-alone', b.buf, 4);
	}

	// 2b. The two beats together without the room's noise layers (no session): the room beat at BODY (-8)
	// alone, then under the copy at an arm's length (from 5 s), at the right ear (13-21 s), back.
	if (!only || only === 'duo') {
		const copy = thing(...ARM);
		const beat = beater(5.0, 27.0, copy);
		const each = (c) => {
			const x = c < 21 ? smooth(c - 13) : 1 - smooth(c - 21);
			copy.set(lerp(ARM[0], EAR[0], x), lerp(ARM[1], EAR[1], x), lerp(ARM[2], EAR[2], x));
			beat(c);
		};
		const r = await renderRaw(31, [[0, (c) => c.setHeart('BODY')]], { each });
		const all = [];
		for (let tb = 0.25 + 3 * BEAT_PERIOD; tb < 30; tb += BEAT_PERIOD) all.push(tb);
		const pb = perBeat(r.buf, all);
		const band = (t0, t1) => {
			const x = pb.filter((p) => p.tb >= t0 && p.tb < t1);
			const f = (key) => ({ min: Math.min(...x.map((p) => p[key])), max: Math.max(...x.map((p) => p[key])), mean: r1(x.reduce((q, p) => q + p[key], 0) / x.length) });
			return { n: x.length, max100: f('max100'), left: f('left'), right: f('right'), onsetMs: f('onsetMs') };
		};
		out.duo = { maxEventsPerPump: r.maxEv, room_alone: band(2.8, 4.9), copy_arm: band(7, 12.9), copy_ear: band(14.2, 20.9), copy_arm_again: band(22.2, 26.5), room_again: band(28.6, 30), perBeat: pb };
		await save('beat-duo', r.buf, 2);
	}

	// 3. Slice A, the mix at L0: the body's room, then the copy taken (6 s), at an arm's length, to the right
	// ear (14-15 s), there for 6 s, back (21-22 s), put back (25 s).
	if (!only || only === 'h1') {
		const copy = thing(...ARM);
		const beat = beater(6.0, 25.0, copy);
		const each = (c) => {
			const x = c < 21 ? smooth(c - 14) : 1 - smooth(c - 21);
			copy.set(lerp(ARM[0], EAR[0], x), lerp(ARM[1], EAR[1], x), lerp(ARM[2], EAR[2], x));
			beat(c);
		};
		const steps = [...body, [6.0, trig('SND-HAND-TAKE')], [25.0, () => handsSound.put(copy)], [25.0, trig('SND-HAND-PUT')], [5.9, (c, g) => r1(g.buses.heart.gain.value * 1000) / 1000], [8, (c, g) => r1(g.buses.heart.gain.value * 1000) / 1000], [27, (c, g) => r1(g.buses.heart.gain.value * 1000) / 1000]];
		steps.sort((p, q) => p[0] - q[0]);
		const r = await renderRaw(31, steps, { each });
		const tb = r.beats.filter((x) => x.ok).map((x) => x.tb);
		out.h1 = {
			maxEventsPerPump: r.maxEv, voicesStolen: r.voicesStolen, heartBus: r.log, counts: r.counts,
			beats: r.beats.length, beatsAccepted: r.beats.filter((x) => x.ok).length,
			before: measure(r.buf, 2.8, 5.9),
			held_arm: measure(r.buf, 8, 14),
			at_ear: measure(r.buf, 16, 21),
			back_arm: measure(r.buf, 22.2, 24.9),
			after: measure(r.buf, 27, 30.5),
			perBeat: perBeat(r.buf, tb).map((x, i) => ({ ...x, pan: r.beats.filter((y) => y.ok)[i].pan, ampDb: r.beats.filter((y) => y.ok)[i].ampDb })),
			whole: measure(r.buf, 0, 31),
		};
		await save('h1-heart-in-hand', r.buf, 2);
	}

	// 4. Slice A, the squeeze in the mix: the copy held at an arm's length from 4 s; the finger closes the
	// artery to four fifths (8-11 s), holds (to 13 s), shuts it (13-14.5 s); shut to 22 s; let go.
	const squeezeAt = (c, t0) => {
		const t = c - t0;
		if (t < 0) return [0, 1];
		const n = t < 3 ? 0.8 * (t / 3) : t < 5 ? 0.8 : t < 6.5 ? 0.8 + 0.2 * ((t - 5) / 1.5) : t < 14 ? 1 : 0;
		return [n, flowOf(n)];
	};
	if (!only || only === 'squeeze') {
		const copy = thing(...ARM);
		const beat = beater(4.0, 26, copy);
		const each = (c) => {
			beat(c);
			const [n, f] = squeezeAt(c, 8);
			handsSound.squeeze(n, f, copy);
		};
		const r = await renderRaw(27, [...body], { each });
		out.squeezeMix = {
			maxEventsPerPump: r.maxEv, voicesStolen: r.voicesStolen, counts: r.counts,
			held: measure(r.buf, 4.8, 8),
			squeezing_flat: measure(r.buf, 9, 13),
			closing: measure(r.buf, 13, 14.5),
			shut_mark: measure(r.buf, 14.5, 15.2),
			shut: measure(r.buf, 16, 22),
			open_mark: measure(r.buf, 22, 22.8),
			after: measure(r.buf, 23, 26.5),
		};
		await save('h1-squeeze-mix', r.buf, 2);
		// ... and alone (no session, no beat): the layer's own level and its marks.
		const each2 = (c) => {
			const [n, f] = squeezeAt(c, 1);
			handsSound.squeeze(n, f, copy);
		};
		const s = await renderRaw(18, [], { each: each2 });
		out.squeezeAlone = {
			maxEventsPerPump: s.maxEv, counts: s.counts,
			first_touch: measure(s.buf, 1.0, 1.6),
			flat_low: measure(s.buf, 1.6, 2.4),
			flat_at_four_fifths: measure(s.buf, 4.2, 6),
			closing: measure(s.buf, 6, 7.5),
			shut_mark: measure(s.buf, 7.5, 8.2),
			shut: measure(s.buf, 8.5, 15),
			open_mark: measure(s.buf, 15, 15.8),
			after: measure(s.buf, 16, 17.5),
		};
		await save('squeeze-alone', s.buf, 0);
	}

	// 5. Slice B: the gauge alone, then in the section's room (L3, the flow blocked): wire stops at 3 and 4 s,
	// the gauge from 6 s (under the band, in it, above it, in it, let down), the flow back at 22 s.
	const gaugeAt = (c, t0) => {
		const t = c - t0;
		const p = t < 0 ? 0 : t < 1 ? 0.4 * t : t < 3 ? 0.4 : t < 3.6 ? lerp(0.4, 0.6, (t - 3) / 0.6) : t < 7 ? 0.6 : t < 7.6 ? lerp(0.6, 0.86, (t - 7) / 0.6) : t < 9.5 ? 0.86 : t < 10.1 ? lerp(0.86, 0.62, (t - 9.5) / 0.6) : t < 12 ? 0.62 : t < 13 ? lerp(0.62, 0, t - 12) : 0;
		return [p, p > 0.8 ? 1 : p > 0.5 ? 0 : -1];
	};
	if (!only || only === 'gauge') {
		const dial = thing(0.12, -0.3, -0.3);
		const each = (c) => {
			const [p, z] = gaugeAt(c, 1);
			handsSound.gauge(p, z, dial);
		};
		const s = await renderRaw(16, [], { each });
		out.gaugeAlone = {
			maxEventsPerPump: s.maxEv, counts: s.counts,
			rising: measure(s.buf, 1.1, 2),
			under: measure(s.buf, 2.4, 4),
			in_band: measure(s.buf, 5, 8),
			above: measure(s.buf, 9, 10.5),
			in_again: measure(s.buf, 11.4, 13),
			let_down: measure(s.buf, 13, 14),
			after: measure(s.buf, 14.6, 15.8),
		};
		await save('gauge-alone', s.buf, 0);
		const each2 = (c) => {
			const [p, z] = gaugeAt(c, 6);
			handsSound.gauge(p, z, dial);
		};
		const steps = [...section, [3.0, trig('SND-WIRE-STOP')], [4.0, trig('SND-WIRE-STOP')], [19.3, trig('SND-S4-DEFLATE')], [20.5, trig('SND-S4-WITHDRAW')], [22.0, (c) => c.modelReturn({})]];
		const r = await renderRaw(30, steps, { each: each2 });
		out.rescueMix = {
			maxEventsPerPump: r.maxEv, voicesStolen: r.voicesStolen, counts: r.counts, log: r.log,
			room_blocked: measure(r.buf, 1.5, 2.9),
			wire_stop: measure(r.buf, 3.0, 3.6),
			under: measure(r.buf, 7.4, 9),
			in_band: measure(r.buf, 10, 13),
			above: measure(r.buf, 14, 15.5),
			in_again: measure(r.buf, 16.4, 18),
			after_let_down: measure(r.buf, 19.6, 20.4),
			flow_back: measure(r.buf, 24.5, 27),
			whole: measure(r.buf, 0, 30),
		};
		await save('rescue-gauge-mix', r.buf, 1);
	}

	// 6. Calm view with the copy in the hand and the finger on the artery; "monitor only".
	if (!only || only === 'calm') {
		const copy = thing(...ARM);
		const beat = beater(4.0, 8.0, copy);
		const beat2 = beater(14.0, 20, copy);
		const each = (c) => {
			beat(c);
			beat2(c);
			// The scene calls nothing while calm and for 3 s after "continue" (the copy went back to its stand).
			if (c >= 5 && c < 8) handsSound.squeeze(0.5, 1, copy);
			if (c >= 14 && c < 18) handsSound.squeeze(0.5, 1, copy);
		};
		const peek = (c, g) => ({ heartBus: Math.round(g.buses.heart.gain.value * 1000) / 1000, tool: c.state.tool, toolGain: Math.round(g.tool.gain1.gain.value * 1e5) / 1e5, ...handsSound.report() });
		const steps = [...body, [7.9, peek], [8.0, (c) => c.setSession('calm')], [8.6, peek], [10.5, peek], [11.0, (c) => c.setSession('running')], [13.5, peek], [16.5, peek], [19.9, peek]];
		const r = await renderRaw(21, steps, { each });
		out.calm = {
			maxEventsPerPump: r.maxEv, log: r.log, beats: r.beats,
			held_squeezing: measure(r.buf, 5.6, 7.9),
			calm: measure(r.buf, 8.6, 10.9),
			after_continue_nothing_called: measure(r.buf, 12.5, 13.9),
			called_again: measure(r.buf, 15, 17.9),
		};
		await save('calm-with-copy', r.buf, 2);
		const copy2 = thing(...EAR);
		const m = await renderRaw(9, [...body, [0.2, (c) => c.setMonitorOnly(true)], [8.5, (c, g) => ({ heartBus: Math.round(g.buses.heart.gain.value * 1000) / 1000, ...handsSound.report() })]], { each: beater(3.0, 8, copy2) });
		out.monitorOnly = { beatsAsked: m.beats.length, log: m.log, held: measure(m.buf, 4, 8) };
	}

	await fetch('/save?name=hands-levels', { method: 'POST', body: JSON.stringify(out, null, 1) });
	await fetch('/done', { method: 'POST' });
}
run().catch(async (e) => {
	await fetch('/done?err=' + encodeURIComponent(String((e && e.stack) || e)), { method: 'POST' });
});
