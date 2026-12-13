/**
 * @file The whole Web Audio graph, built once (owner: sound-designer).
 *
 * SOUND_LIST D.1 / D.2: every node of the lesson is created here, in one
 * call, right after the unlocking gesture; nothing is created afterwards
 * (PERF_BUDGET E.7: "a node created after the build is a defect"). Sounds
 * are shaped only by parameter automation on these nodes.
 *
 *   noise (2 looping players of ONE buffer -> merger: decorrelated stereo)
 *     -> room tone (low-pass, gain) ---------------------------> app volume
 *     -> bed near (low-pass <- 2 modulators, high-pass, gain) -> BED bus
 *     -> bed far (band-pass, gain) ----------------------------> BED bus
 *   pad (2 sines, low-pass, gain) -----------------------------> BED bus
 *   heartbeat (tone + octave -> env; noise -> band-pass -> env;
 *              chest low-pass, level, place) ------------------> HEART bus
 *   tool loop (noise band-pass, gain; 2 sines, 2 gains; out, place) -> WORLD
 *   pools: world voices -> WORLD bus, UI voices -> UI bus
 *     (each voice: osc -> env; noise -> filter -> env; out; stereo pan)
 *   BED, HEART, WORLD -> scene stage (gain, low-pass) -> app volume
 *   UI, VOICE -------------------------------------------------> app volume
 *   app volume -> high-pass 60 Hz -> limiter -> trim -> destination
 *
 * Node count at cut 0: 79 + 2 PannerNode + 7 StereoPannerNode = 88
 * (SOUND_LIST D.2; PERF_BUDGET D.5 `audio_nodes 88`). The cut steps of
 * SOUND_LIST D.6 change the build, never the running graph.
 */
import {
	BED,
	DRIFT,
	FAR,
	LIMITER,
	MASTER_HP,
	PAD,
	PANNER,
	POD_STAGE,
	POOLS,
	ROOM_LP,
	VOICE_QUEUE,
} from './mix.js';
import { NOISE_RATE, NOISE_SECONDS, createNoiseBuffer } from './noise.js';

/**
 * @typedef {object} Place  where a sustained source sounds (D.4)
 * @property {AudioNode} node        the panner
 * @property {'3d'|'stereo'} kind
 */

/**
 * @param {BaseAudioContext} ctx
 * @param {{ cut?: number, hrtf?: boolean, keepNoise?: boolean }} [options]
 */
export function buildGraph(ctx, options = {}) {
	const cut = Math.max(0, Math.min(6, Math.floor(options.cut || 0)));
	const hrtf = !!options.hrtf;
	const counts = { nodes: 0, panner: 0, stereo: 0 };
	const t0 = typeof performance !== 'undefined' ? performance.now() : 0;

	const count = (node) => {
		counts.nodes++;
		return node;
	};
	const gain = (value = 0) => {
		const g = count(ctx.createGain());
		g.gain.value = value;
		return g;
	};
	const biquad = (type, frequency, q = 0.7071) => {
		const f = count(ctx.createBiquadFilter());
		f.type = type;
		f.frequency.value = frequency;
		f.Q.value = q;
		return f;
	};
	const osc = (frequency, type = 'sine') => {
		const o = count(ctx.createOscillator());
		o.type = type;
		o.frequency.value = frequency;
		return o;
	};
	const stereoPanner = () => {
		counts.stereo++;
		return ctx.createStereoPanner();
	};
	/** A sustained source's place: a 3D panner, or (cut >= 1) a stereo one. */
	const place = () => {
		if (cut >= 1) return { node: stereoPanner(), kind: 'stereo' };
		counts.panner++;
		const p = ctx.createPanner();
		p.panningModel = hrtf ? 'HRTF' : 'equalpower';
		p.distanceModel = 'inverse';
		p.refDistance = PANNER.refDistance;
		p.rolloffFactor = PANNER.rolloff;
		p.maxDistance = PANNER.maxDistance;
		if (p.positionX) {
			p.positionX.value = 0;
			p.positionY.value = 0;
			p.positionZ.value = -1;
		}
		return { node: p, kind: '3d' };
	};

	// ── Master (4) ──────────────────────────────────────────────────
	const appVolume = gain(1);
	const masterHp = biquad('highpass', MASTER_HP);
	let limiter;
	if (cut >= 3) {
		// D.6 step 3: soft clip, linear below -6 dBFS (C.7).
		limiter = count(ctx.createWaveShaper());
		limiter.curve = softClipCurve(1024);
		limiter.oversample = 'none';
	} else {
		limiter = count(ctx.createDynamicsCompressor());
		limiter.threshold.value = LIMITER.threshold;
		limiter.knee.value = LIMITER.knee;
		limiter.ratio.value = LIMITER.ratio;
		limiter.attack.value = LIMITER.attack;
		limiter.release.value = LIMITER.release;
	}
	// C.7: the trim cancels the compressor's own make-up gain.
	const trim = gain(cut >= 3 ? 1 : Math.pow(10, -LIMITER.makeupDb / 20));
	appVolume.connect(masterHp);
	masterHp.connect(limiter);
	limiter.connect(trim);
	trim.connect(ctx.destination);

	// ── Buses (5) and the scene stage (2) ──────────────────────────
	const stageGain = gain(1);
	// T-009: the stage's low-pass closes to POD_STAGE.hz in the pod (L4).
	const stageLp = biquad('lowpass', POD_STAGE.open, POD_STAGE.q);
	stageGain.connect(stageLp);
	stageLp.connect(appVolume);
	const buses = {
		bed: gain(1),
		heart: gain(1),
		world: gain(1),
		ui: gain(1),
		voice: gain(1),
	};
	buses.bed.connect(stageGain);
	buses.heart.connect(stageGain);
	buses.world.connect(stageGain);
	buses.ui.connect(appVolume);
	buses.voice.connect(appVolume);

	// ── Noise source (3) ───────────────────────────────────────────
	const buffer = createNoiseBuffer(ctx, !!options.keepNoise);
	const players = [];
	const merger = count(ctx.createChannelMerger(2));
	for (let i = 0; i < 2; i++) {
		const p = count(ctx.createBufferSource());
		p.buffer = buffer;
		p.loop = true;
		// Different speeds and offsets give two decorrelated channels; the
		// core lets both drift slowly around them (T-009, DRIFT).
		p.playbackRate.value = DRIFT.rates[i];
		p.connect(merger, 0, i);
		players.push(p);
	}
	const noise = merger;

	// ── Room tone (2) ──────────────────────────────────────────────
	const roomLp = biquad('lowpass', ROOM_LP);
	const roomGain = gain(0);
	noise.connect(roomLp);
	roomLp.connect(roomGain);
	roomGain.connect(appVolume);

	// ── Bed near (3 + modulators 4) ────────────────────────────────
	const bedLp = biquad('lowpass', BED.lpAtFlow1, BED.q);
	const bedHp = biquad('highpass', BED.hpAtLumen1, BED.q);
	const bedGain = gain(0);
	noise.connect(bedLp);
	bedLp.connect(bedHp);
	bedHp.connect(bedGain);
	bedGain.connect(buses.bed);
	const bedMods = [];
	if (cut < 4) {
		const rates = [BED.mod1Hz, BED.mod2Hz];
		for (let i = 0; i < 2; i++) {
			const m = osc(rates[i]);
			const depth = gain(BED.lpAtFlow1 * BED.modDepth * 0.5);
			m.connect(depth);
			depth.connect(bedLp.frequency);
			bedMods.push({ osc: m, depth });
		}
	}

	// ── Bed far (2) ────────────────────────────────────────────────
	let far = null;
	if (cut < 6) {
		const bp = biquad('bandpass', FAR.hz, FAR.q);
		const g = gain(0);
		noise.connect(bp);
		bp.connect(g);
		g.connect(buses.bed);
		far = { bp, gain: g };
	}

	// ── Pad (4) ────────────────────────────────────────────────────
	let pad = null;
	if (cut < 5) {
		const o1 = osc(PAD.f1);
		const o2 = osc(PAD.f2);
		const lp = biquad('lowpass', PAD.lp);
		const g = gain(0);
		o1.connect(lp);
		o2.connect(lp);
		lp.connect(g);
		g.connect(buses.bed);
		pad = { oscs: [o1, o2], lp, gain: g };
	}

	// ── Heartbeat (8 + place) ──────────────────────────────────────
	const heart = {
		tone: osc(140),
		octave: osc(280),
		octaveTrim: gain(0.5),
		env: gain(0),
		skinBp: biquad('bandpass', 240, 1.2),
		skinEnv: gain(0),
		chest: biquad('lowpass', 300),
		level: gain(0),
		place: null,
	};
	heart.tone.connect(heart.env);
	heart.octave.connect(heart.octaveTrim);
	heart.octaveTrim.connect(heart.env);
	noise.connect(heart.skinBp);
	heart.skinBp.connect(heart.skinEnv);
	heart.env.connect(heart.chest);
	heart.skinEnv.connect(heart.chest);
	heart.chest.connect(heart.level);
	heart.place = place();
	heart.level.connect(heart.place.node);
	heart.place.node.connect(buses.heart);

	// ── Tool loop (7 + place): wire, balloon, mesh tube (Scene 4) ───
	// Phase 3: the same chain carries every sustained placed sound that is
	// not the heartbeat, one at a time: the wash of SND-LAPSE (Scenes 2-3,
	// at the dial), the three tools of S4-03 to S4-05, and from S4-06 the
	// flow bed placed on the model (its filter switched to a low-pass). D.2:
	// "the tool loop (which also carries the returning bed in S4-06)".
	const tool = {
		bp: biquad('bandpass', 500, 2),
		noiseGain: gain(0),
		osc1: osc(220),
		gain1: gain(0),
		osc2: osc(330),
		gain2: gain(0),
		out: gain(1),
		place: null,
	};
	noise.connect(tool.bp);
	tool.bp.connect(tool.noiseGain);
	tool.noiseGain.connect(tool.out);
	tool.osc1.connect(tool.gain1);
	tool.gain1.connect(tool.out);
	tool.osc2.connect(tool.gain2);
	tool.gain2.connect(tool.out);
	tool.place = place();
	tool.out.connect(tool.place.node);
	tool.place.node.connect(buses.world);

	// ── Pools (5 + stereo pan per voice) ───────────────────────────
	const makeVoice = (bus, pool, index) => {
		const v = {
			pool,
			index,
			osc: osc(440),
			oscEnv: gain(0),
			filter: biquad('bandpass', 1000, 1),
			noiseEnv: gain(0),
			out: gain(0),
			pan: stereoPanner(),
			busyUntil: 0,
			startedAt: 0,
			cueId: null,
			priority: 0,
			queue: [],
			qLen: 0,
		};
		for (let i = 0; i < VOICE_QUEUE; i++)
			v.queue.push({ hit: null, t: 0, amp: 1, pitch: 1, pan: 0 });
		v.osc.connect(v.oscEnv);
		noise.connect(v.filter);
		v.filter.connect(v.noiseEnv);
		v.oscEnv.connect(v.out);
		v.noiseEnv.connect(v.out);
		v.out.connect(v.pan);
		v.pan.connect(bus);
		return v;
	};
	const worldN = cut >= 2 ? POOLS.worldCut : POOLS.world;
	const uiN = cut >= 2 ? POOLS.uiCut : POOLS.ui;
	const world = [];
	const ui = [];
	for (let i = 0; i < worldN; i++) world.push(makeVoice(buses.world, 'world', i));
	for (let i = 0; i < uiN; i++) ui.push(makeVoice(buses.ui, 'ui', i));

	// Periodic waves for the "partial tone", bell, dyad and pad programs
	// (built once; a PeriodicWave is a table, not a node). A dyad of two
	// sines is ONE oscillator whose wave holds two harmonics of a lower
	// base: `fifth` = harmonics 2 and 3 (play it at half the lower note),
	// `third` = harmonics 4 and 5 (a quarter of the lower note), `triadUpper`
	// = harmonics 5 and 6 (the upper two notes of SND-S5-LOG over 49 Hz).
	const wave = (amps) =>
		ctx.createPeriodicWave(
			new Float32Array(amps.length),
			new Float32Array(amps),
		);
	const waves = {
		bell: wave([0, 1, 0.25]),
		partials: wave([0, 1, 0.5, 0.3, 0.18]),
		bright: wave([0, 1, 0.6, 0.45, 0.35]),
		octave: wave([0, 1, 0.5]),
		fifth: wave([0, 0, 1, 0.316]),
		third: wave([0, 0, 0, 0, 1, 0.9]),
		triadUpper: wave([0, 0, 0, 0, 0, 1, 1]),
		// SND-S3-CLOCK: 196 Hz with three, two, one or no upper partials,
		// each step plainer (B.8).
		clock3: wave([0, 1, 0.45, 0.28, 0.16]),
		clock2: wave([0, 1, 0.38, 0.2]),
		clock1: wave([0, 1, 0.3]),
	};

	// Start every source now: they run for the whole session (D.1).
	const start = ctx.currentTime;
	players[0].start(start, 0);
	players[1].start(start, NOISE_SECONDS * 0.33);
	for (const m of bedMods) m.osc.start(start);
	if (pad) for (const o of pad.oscs) o.start(start);
	heart.tone.start(start);
	heart.octave.start(start);
	tool.osc1.start(start);
	tool.osc2.start(start);
	for (const v of world) v.osc.start(start);
	for (const v of ui) v.osc.start(start);

	const buildMs =
		typeof performance !== 'undefined' ? performance.now() - t0 : 0;
	return {
		ctx,
		cut,
		hrtf,
		counts: {
			nodes: counts.nodes,
			panner: counts.panner,
			stereo: counts.stereo,
			total: counts.nodes + counts.panner + counts.stereo,
		},
		buildMs,
		noiseBytes: NOISE_SECONDS * NOISE_RATE * 4,
		master: { appVolume, hp: masterHp, limiter, trim, trimBase: trim.gain.value },
		stage: { gain: stageGain, lp: stageLp },
		buses,
		noise,
		players,
		room: { lp: roomLp, gain: roomGain },
		bed: { lp: bedLp, hp: bedHp, gain: bedGain, mods: bedMods },
		far,
		pad,
		heart,
		tool,
		pools: { world, ui },
		waves,
	};
}

/** C.7 fallback: linear below 0.5 (-6 dBFS), smooth to 1 above. */
function softClipCurve(n) {
	const curve = new Float32Array(n);
	for (let i = 0; i < n; i++) {
		const x = (i / (n - 1)) * 2 - 1;
		const ax = Math.abs(x);
		let y;
		if (ax <= 0.5) y = ax;
		else y = 0.5 + 0.5 * Math.tanh((ax - 0.5) / 0.5);
		curve[i] = Math.sign(x) * y;
	}
	return curve;
}
