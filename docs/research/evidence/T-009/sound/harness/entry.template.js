// Offline renders of the route-V sounds (T-009 evidence). ROOT is replaced per tree.
import { buildGraph } from '__ROOT__/src/audio/graph.js';
import { createAudioCore } from '__ROOT__/src/audio/core.js';

const RATE = 48000;
const OUT_RATE = 24000;

async function renderRaw(seconds, steps) {
	const ctx = new OfflineAudioContext(2, Math.ceil(seconds * RATE), RATE);
	const g = buildGraph(ctx, { cut: 0, keepNoise: true });
	const core = createAudioCore(g);
	let k = 0;
	for (let c = 0; c <= seconds; c += 0.01) {
		core.setClock(c, 0, true);
		while (k < steps.length && steps[k][0] <= c) {
			steps[k][1](core);
			k++;
		}
		core.pump(c, 0, true, 64);
		core.updatePlace();
	}
	return ctx.startRendering();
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
	// 2:1 decimation with a 4-tap average (content above 6 kHz is negligible in these beds).
	for (let i = 0; i < n; i++) {
		const j = i0 + 2 * i;
		const l = 0.25 * (a[j - 1] || 0) + 0.5 * a[j] + 0.25 * (a[j + 1] || 0);
		const r = 0.25 * (b[j - 1] || 0) + 0.5 * b[j] + 0.25 * (b[j + 1] || 0);
		out.setInt16(44 + i * 4, Math.max(-32767, Math.min(32767, Math.round(l * 32767))), true);
		out.setInt16(46 + i * 4, Math.max(-32767, Math.min(32767, Math.round(r * 32767))), true);
	}
	return out.buffer;
}

const ride = { delay: 1.0, easeIn: 3, cruise: 3, easeOut: 2.5, curve: 'smoothstep' };
// Each scenario renders `lead` s of settling (cut away) + 10 s kept.
const SCEN = [
	['heart-only', 2, [[0, (c) => c.setHeart('ROOM')]]],
	['flow-L0-only', 3, [[0, (c) => c.setMonitorOnly(true)], [0, (c) => c.setLevel(0, { heart: true, cue: false })]]],
	['flow-L2-only', 3, [[0, (c) => c.setMonitorOnly(true)], [0, (c) => c.setLevel(2, { heart: true, cue: false })]]],
	['bed-L4-only', 3, [[0, (c) => c.setMonitorOnly(true)], [0, (c) => c.setLevel(4, { heart: true, cue: false })], [0.05, (c) => c.graph.far && c.graph.far.gain.disconnect()]]],
	['room', 2, [[0, (c) => c.startSession()], [0, (c) => c.setLevel(0, { heart: false, cue: false })]]],
	['body-L0', 3, [[0, (c) => c.startSession()], [0, (c) => c.setLevel(0, { heart: true, cue: false })]]],
	['heart-L2', 3, [[0, (c) => c.startSession()], [0, (c) => c.setLevel(2, { heart: true, cue: false })]]],
	['inside-L4', 3, [[0, (c) => c.startSession()], [0, (c) => c.setLevel(4, { heart: true, cue: false })]]],
	['ride', 3, [[0, (c) => c.startSession()], [0, (c) => c.setLevel(4, { heart: true, cue: false })], [3.2, (c) => c.startRide(ride)]]],
];

async function run() {
	const only = new URLSearchParams(location.search).get('only');
	for (const [name, lead, steps] of SCEN) {
		if (only && only !== name) continue;
		const buf = await renderRaw(lead + 10, steps);
		await fetch('/save?name=' + name, { method: 'POST', body: wav(buf, lead) });
	}
	await fetch('/done', { method: 'POST' });
}
run().catch(async (e) => {
	await fetch('/done?err=' + encodeURIComponent(String(e && e.stack || e)), { method: 'POST' });
});
