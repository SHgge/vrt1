// Realtime smoke test of the hands layer's sounds through the REAL engine (SOUND_LIST U.3; T-011).
// Headless Chrome with --autoplay-policy=no-user-gesture-required --mute-audio; the engine is pumped every
// 11 ms (a 90 Hz frame), the scene's calls are the real handsSound.* calls, beat() from the engine's own
// beat event (the frame the cycle driver's beat index changes, i.e. the haptic tick).
import '__ROOT__/src/audio/u02-sound.js';
import { enterAudioBody, getAudioContext, getCueLog, getSessionStub, isAudioUnlocked, setBeatPreset, setLevel, setListener, setModelFlow, startAudioSession, subscribeBeat, unlockAudio, updateAudio, withAudioCore } from '__ROOT__/src/audio/engine.js';
import { handsSound } from '__ROOT__/src/audio/hands-sound.js';

const problems = [];
for (const k of ['warn', 'error']) {
	const f = console[k].bind(console);
	console[k] = (...a) => {
		problems.push(k + ': ' + a.map(String).join(' '));
		f(...a);
	};
}
window.addEventListener('error', (e) => problems.push('onerror: ' + e.message));
window.addEventListener('unhandledrejection', (e) => problems.push('rejection: ' + String(e.reason)));

function thing(x = 0, y = 0, z = 0) {
	const e = new Float32Array(16);
	e[0] = e[5] = e[10] = e[15] = 1;
	e[12] = x;
	e[13] = y;
	e[14] = z;
	return { matrixWorld: { elements: e }, set(a, b, c) { e[12] = a; e[13] = b; e[14] = c; } };
}
const head = thing(0, 1.2, 0);
const copy = thing(0.08, 0.92, -0.26);
const dial = thing(0.12, 0.9, -0.3);
const smooth = (x) => { const u = Math.max(0, Math.min(1, x)); return u * u * (3 - 2 * u); };
const flowOf = (n) => (n <= 0.8 ? 1 : 1 - smooth((n - 0.8) / 0.2));
const r3 = (x) => Math.round(x * 1000) / 1000;
const peek = () => withAudioCore((c) => ({ heartBus: r3(c.graph.buses.heart.gain.value), tool: c.state.tool, tone: r3(c.graph.tool.osc1.frequency.value), session: c.state.session, heart: c.state.heartEff, level: c.state.level, eventsMax: c.stats.eventsMaxPump, deferred: c.stats.deferredPumps, played: c.stats.cuesPlayed, dropped: c.stats.cuesDropped, stolen: c.stats.voicesStolen, nodes: c.graph.counts.total }));

const out = { checks: [], log: [] };
const check = (name, pass, value) => out.checks.push({ name, pass: !!pass, value });
let holding = false;
let ticks = 0;
subscribeBeat((idx, part) => {
	if (part !== 0) return;
	ticks++;
	if (holding) handsSound.beat(copy, 0.8);
});

const t0 = performance.now();
const now = () => (performance.now() - t0) / 1000;
let frame = () => {};
const timer = setInterval(() => {
	frame(now());
	updateAudio();
}, 11);
const until = (t) => new Promise((resolve) => {
	const id = setInterval(() => {
		if (now() >= t) {
			clearInterval(id);
			resolve();
		}
	}, 5);
});
const snap = (label) => {
	const s = { t: r3(now()), label, ...handsSound.report(), core: peek() };
	out.log.push(s);
	return s;
};

async function run() {
	// 0. Before the unlock: every call is a no-op and nothing is kept.
	handsSound.take(copy);
	handsSound.beat(copy, 1);
	handsSound.squeeze(0.5, 1, copy);
	handsSound.gauge(0.6, 0, dial);
	handsSound.wireStop(dial);
	await until(0.4);
	let s = snap('before unlock');
	check('before the unlock nothing sounds and nothing is counted', !isAudioUnlocked() && s.counts.beats === 0 && s.counts.takes === 0 && s.counts.squeezes === 0 && s.counts.gauges === 0 && !s.squeeze.on && !s.gauge.on && s.core === false, { unlocked: isAudioUnlocked(), counts: s.counts });
	handsSound.stop();

	// 1. Unlock, the body's room at L0, the beat at the model's heart.
	const ok = unlockAudio();
	setListener(head);
	enterAudioBody({ level: 0, heart: true });
	startAudioSession();
	await until(3.4);
	s = snap('room');
	const ctx = getAudioContext();
	check('unlocked and running', ok && ctx && ctx.state === 'running' && s.core.heart === 'BODY' && s.core.heartBus === 1 && s.core.nodes === 88, { state: ctx && ctx.state, core: s.core });
	const beats0 = s.counts.beats;
	const ticks0 = ticks;

	// 2. The copy is taken (arm's length): its beat on every beat, the room beat 12 dB down.
	check('take plays', handsSound.take(copy) === true, null);
	holding = true;
	handsSound.beat(copy, 0.8);
	await until(8.4);
	s = snap('held');
	const dBeats = s.counts.beats - beats0;
	const dTicks = ticks - ticks0;
	check('one copy beat per beat while held', dBeats >= dTicks - 1 && dBeats <= dTicks + 1 && dTicks >= 5 && s.counts.late === 0, { copyBeats: dBeats, hapticTicks: dTicks, late: s.counts.late });
	check('room beat ducked 12 dB', Math.abs(s.core.heartBus - 0.251) < 0.01 && s.beat.held, s.core.heartBus);
	check('arm\'s length level and pan', Math.abs(s.beat.amp - 0.45) < 0.03 && Math.abs(s.beat.pan - 0.18) < 0.03, s.beat);

	// 3. The squeeze: to four fifths, then shut, then open.
	const tq = now();
	frame = (t) => {
		const x = t - tq;
		const n = x < 1.5 ? 0.8 * (x / 1.5) : x < 2.5 ? 0.8 : x < 3.5 ? 0.8 + 0.2 * (x - 2.5) : x < 6 ? 1 : 0;
		handsSound.squeeze(n, flowOf(n), copy);
	};
	await until(tq + 2.3);
	s = snap('squeezing');
	check('squeeze layer on the tool chain, pitch follows', s.squeeze.on && s.core.tool === 'squeeze' && s.core.tone > 180 && s.core.tone < 181.5, { squeeze: s.squeeze, tool: s.core.tool, tone: s.core.tone });
	await until(tq + 4.5);
	s = snap('shut');
	check('shut: the mark played, the layer silent', s.squeeze.shut && !s.squeeze.on && s.counts.shuts === 1 && s.core.tool === 'off', { squeeze: s.squeeze, shuts: s.counts.shuts, tool: s.core.tool });
	await until(tq + 7);
	s = snap('open');
	check('open: the mark played, nothing left', !s.squeeze.shut && !s.squeeze.on && s.counts.opens === 1 && s.core.tool === 'off', { squeeze: s.squeeze, opens: s.counts.opens });
	frame = () => handsSound.squeeze(0.4, 1, copy);
	await until(tq + 7.6);

	// 4. To the right ear.
	copy.set(0.19, 1.2, 0.08);
	await until(tq + 10);
	s = snap('ear');
	check('at the ear: full level, pan held at 0.7', s.beat.amp === 1 && s.beat.pan === 0.7 && s.squeeze.on, s.beat);

	// 5. Calm view with the copy in the hand and the finger on the artery.
	const beforeCalm = s.counts.beats;
	holding = false;
	frame = () => {};
	getSessionStub().set('calm');
	await until(tq + 11.5);
	s = snap('calm');
	check('calm: layers cut, bus written back, no beat', !s.squeeze.on && !s.beat.held && s.core.tool === 'off' && s.core.heartBus === 1 && s.core.heart === 'OFF' && s.counts.beats - beforeCalm <= 1, { core: s.core, beats: s.counts.beats - beforeCalm });
	check('a take is refused in calm', handsSound.take(copy) === false, null);
	getSessionStub().set('running');
	await until(tq + 13.5);
	s = snap('after calm, nothing called');
	check('after "continue" nothing restarts by itself', !s.squeeze.on && !s.beat.held && s.core.tool === 'off' && s.core.heartBus === 1, s.core);

	// 6. Taken again, then put back: the beat ends at once, the room beat returns.
	copy.set(0.08, 0.92, -0.26);
	holding = true;
	handsSound.beat(copy, 1);
	await until(tq + 16);
	s = snap('held again');
	check('held again: ducked again', s.beat.held && Math.abs(s.core.heartBus - 0.251) < 0.01, s.core.heartBus);
	holding = false;
	const atPut = s.counts.beats;
	check('put plays', handsSound.put(copy) === true, null);
	await until(tq + 18);
	s = snap('put back');
	check('put back: no more copy beats, the room beat back', s.counts.beats === atPut && !s.beat.held && s.core.heartBus === 1, { beats: s.counts.beats - atPut, bus: s.core.heartBus });

	// 7. "Monitor only": the copy's beat is a heartbeat sound.
	setBeatPreset('monitor');
	holding = true;
	handsSound.beat(copy, 1);
	await until(tq + 20.5);
	s = snap('monitor only');
	check('"monitor only": no copy beat, bus 0', s.counts.beats === atPut && s.core.heartBus === 0, { beats: s.counts.beats - atPut, bus: s.core.heartBus });
	holding = false;
	handsSound.drop();
	setBeatPreset('sound');

	// 8. Slice B at the section (L3, flow blocked): wire stop, the gauge under / in / above the band, let down.
	setLevel(3, { fade: 0.3 });
	setModelFlow({ flow: 0 });
	await until(tq + 22);
	check('wire stop plays', handsSound.wireStop(dial) === true, null);
	check('wire stop is rate-limited', handsSound.wireStop(dial) === false, null);
	const tg = now();
	frame = (t) => {
		const x = t - tg;
		const p = x < 0.5 ? 0 : x < 2 ? 0.35 : x < 4 ? 0.6 : x < 5.5 ? 0.86 : x < 7 ? 0.6 : 0;
		handsSound.gauge(p, p > 0.8 ? 1 : p > 0.5 ? 0 : -1, dial);
	};
	await until(tg + 1.8);
	s = snap('gauge under');
	check('gauge under the band: plain tone below D4', s.gauge.on && !s.gauge.inBand && s.core.tool === 'gauge' && s.core.tone > 255 && s.core.tone < 265, { gauge: s.gauge, tone: s.core.tone });
	await until(tg + 3.8);
	s = snap('gauge in band');
	check('gauge in the band: D4 with its octave', s.gauge.on && s.gauge.inBand && Math.abs(s.core.tone - 293.7) < 0.5, { gauge: s.gauge, tone: s.core.tone });
	await until(tg + 5.3);
	s = snap('gauge above');
	check('gauge above the band: plain E4', s.gauge.on && !s.gauge.inBand && Math.abs(s.core.tone - 329.6) < 0.5, { gauge: s.gauge, tone: s.core.tone });
	await until(tg + 8);
	s = snap('gauge let down');
	check('gauge let down: the chain goes back to the section', !s.gauge.on && (s.core.tool === 'model' || s.core.tool === 'off'), { gauge: s.gauge, tool: s.core.tool });
	frame = () => {};

	// 9. Budget and the log.
	s = snap('end');
	const log = getCueLog();
	const ids = [];
	for (let k = Math.max(0, log.n - 64); k < log.n; k++) ids.push(log.id[k & 63]);
	check('events per frame within the budget', s.core.eventsMax <= 64, { eventsMax: s.core.eventsMax, deferred: s.core.deferred });
	check('no node created', s.core.nodes === 88, s.core.nodes);
	check('no voice stolen', s.core.stolen === 0, s.core.stolen);
	check('the copy\'s beats are not in the cue log', !ids.includes('SND-HAND-BEAT') && ids.includes('SND-HAND-TAKE') && ids.includes('SND-SQUEEZE') && ids.includes('SND-WIRE-STOP'), ids);
	check('no console warning or error', problems.length === 0, problems);
	out.pass = out.checks.every((c) => c.pass);
	out.passed = out.checks.filter((c) => c.pass).length;
	out.of = out.checks.length;
	out.ctx = { sampleRate: ctx.sampleRate, baseLatency: ctx.baseLatency, outputLatency: ctx.outputLatency };
	clearInterval(timer);
	await fetch('/save?name=hands-realtime', { method: 'POST', body: JSON.stringify(out, null, 1) });
	await fetch('/done', { method: 'POST' });
}
run().catch(async (e) => {
	await fetch('/done?err=' + encodeURIComponent(String((e && e.stack) || e)), { method: 'POST' });
});
