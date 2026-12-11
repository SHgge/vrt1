/**
 * @file The sounds of the hands layer, `hands=1` only (owner:
 * sound-designer; T-011, D-056 / D-057 / D-058; SOUND_LIST part U). Import
 * it from the hands layer's lazy chunk and nowhere else, so route V4
 * carries none of it:
 *   import { handsSound } from '../audio/hands-sound.js';
 * in a module of the `hands` chunk (src/core/hands-heart.js for slice A;
 * the chunk's entry is src/core/hands-world.js). Loading it adds its cues
 * to the table (`addCues`) and one frame hook to the engine
 * (`setAudioFrameHook`). Everything is synthesised on the chains that
 * exist: no node, no file, nothing allocated per frame.
 *
 *   SND-HAND-BEAT  the lub-dub of the heart COPY in the hand (slice A): the
 *                  room beat's own recipe on one world voice, written on
 *                  the engine's beat ring, so each sound leaves the speaker
 *                  with the body's own beat and with the haptic tick (the
 *                  cycle driver reads the same ring). Louder near the head
 *                  by the engine's distance law (inverse, rolloff 1) with
 *                  its own reference distance of 0.20 m: -3 at an ear, -10
 *                  at an arm's length (0.45 m). While it sounds the room
 *                  beat (HEART bus) is 12 dB down: one heart is heard, at
 *                  the copy (FACTS F-162, FN-U-S3 "one heart heard at a
 *                  time"); the body's heart and the monitor beat on.
 *   SND-HAND-TAKE / -PUT / -NEAR   soft neutral one-shots at the object
 *   SND-SQUEEZE    the fingers on the artery (slice A): a quiet tone on the
 *                  tool chain whose PITCH follows the narrowing (E3 -> F#3)
 *                  and whose LEVEL follows the model's flow (flat up to
 *                  four fifths shut, F-065); silence at the shut after a
 *                  neutral `shut` mark, a neutral `open` mark at the
 *                  release. The squeeze's own sound, never the blood's
 *                  (F-165: a narrowing is not heard)
 *   SND-GAUGE      the balloon gauge in the hand (slice B): a tone on the
 *                  tool chain that rises with the pressure (G3 -> D4),
 *                  holds D4 with its octave all through the band (the
 *                  neutral in-band state), and is a plain E4 above it (the
 *                  neutral flag: no alarm, no buzz)
 *   SND-WIRE-STOP  the wire's tip stops at the wall: one dull soft tap
 * None of these is a reward: none is in REWARD_CUES (bio teacher-spec 1.3
 * item 4, M-23). The rescue's warm moment stays SND-MDL-RETURN.
 *
 * The scene's calls (all safe before the unlock: nothing sounds, nothing
 * is kept; no allocation):
 *   handsSound.near(object)         a hand comes within reach (optional)
 *   handsSound.take(object)         something comes to the hand
 *   handsSound.put(object)          it is set down (the copy: its beat ends)
 *   handsSound.beat(object, gain)   ONCE PER BEAT with the haptic tick while
 *                                   the copy is in a hand (also once at the
 *                                   grab, if wanted): the copy's beat goes
 *                                   on at `object`; `gain` = the sim's
 *                                   `out.beat`
 *   handsSound.drop()               the copy has left the hand (its beat
 *                                   ends at once; else 1.5 beats after the
 *                                   last beat() by itself)
 *   handsSound.squeeze(v, flow, object)   every frame while the copy is
 *                                   held: v = `out.narrowing` 0..1 (1 =
 *                                   shut), flow = `out.flow`
 *   handsSound.gauge(v, zoneState, object, bandFrom)   every frame while
 *                                   the gauge is live: v = `out.pressure`,
 *                                   zoneState = `out.zoneState` (-1 / 0 /
 *                                   1); v = 0 when it is not
 *   handsSound.wireStop(object)     RESCUE_EVENT.wallStop
 *   handsSound.stop()               leaving a slice: all of the above off
 *   handsSound.report()             dev read-out (allocates)
 * The two continuous layers end by themselves 0.5 s after their last call.
 *
 * Calm view, menu, a hidden headset: the core's cutForCalm ends the layers
 * with the stage (they are tool-chain sounds), world cues are refused, the
 * session change writes the heartbeat bus back; nothing here restarts
 * until the scene calls again. "Heartbeat: monitor only" (C.8) silences
 * the copy's beat too: it is a heartbeat sound.
 *
 * THE HEARD BEAT DOES NOT GET WEAKER (`HAND_BEAT.follow` 0): F-162's
 * condition for a beat that sounds at a heart model is "one identical
 * sound in every state, never weaker or different after the blockage,
 * never 'the sound of the muscle'" (FN-U-S3, FN-V-S1). Bio's 0.67-0.8 of
 * review 2026-12-12 A.1 is the HAPTIC beat. `gain` is taken and kept;
 * `follow` 1 makes the sound follow it, after bio's ruling (U.6, FN-H-S1).
 */
import { BEAT_PERIOD, BEAT_RECIPE, CAL, DUB_OFFSET, REF, SINE_PEAK_FOR_RMS, bandPassRms, dbToGain } from './mix.js';
import { playCue, setAudioFrameHook, setToolAnchor } from './engine.js';
import { addCues } from './cues.js';

/** SND-HAND-BEAT: level, the distance law, the mix with the room beat. */
export const HAND_BEAT = Object.freeze({
	/** Level at the reference distance or nearer, on the heartbeat's own
	 *  scale (HEART_STATES of mix.js: BODY -8, GAUGE -4), dB rel. REF. */
	nearDb: -3,
	/** The distance law of the engine's panners (D.4: inverse, rolloff 1)
	 *  with this cue's own reference distance: full level within `refM` of
	 *  the point between the ears (a 12 cm heart on the palm beside the
	 *  headset is about there), 6 dB less per doubling beyond it. */
	refM: 0.2,
	rolloff: 1,
	/** Never more than this under `nearDb` (reached at 0.71 m). */
	floorDb: -11,
	/** Without a listener or an object: an arm's length. */
	armM: 0.45,
	/** The point between the ears lies this far behind the eyes (the camera). */
	earBackM: 0.08,
	/** Pan towards the copy, at most this: the far ear still hears a near
	 *  low sound (about 12 dB between the ears), and a student who hears
	 *  with one ear loses nothing (F.2). */
	pan: 0.7,
	/** The skin noise against the room beat's (a pool voice has no chest
	 *  low-pass). */
	skinTrimDb: -2,
	/** How much of the sim's `beat` (0.67-1) the HEARD beat follows. 0: none
	 *  (F-162, FN-U-S3 / FN-V-S1: never weaker; see the file comment). */
	follow: 0,
	/** The room beat (HEART bus) while the copy's beat sounds: dB, in, out. */
	roomDb: -12,
	roomIn: 0.4,
	roomOut: 1.0,
	/** One call of beat() keeps the copy's beat alive this long. */
	holdS: 1.5 * BEAT_PERIOD,
	/** A beat is written this far ahead or more, never late. */
	leadS: 0.03,
});

/** SND-SQUEEZE: the tone (E3 at the first touch, F#3 at the shut: a whole
 *  tone) with its octave for small speakers, a little air round the octave
 *  (a fixed band, never swept); dB rel. REF at flow 1. */
export const SQUEEZE_SND = Object.freeze({
	hz0: 164.8,
	hz1: 185,
	toneDb: -17,
	octaveDb: -20,
	airHz: 350,
	airQ: 1.5,
	airDb: -22,
	/** On above / off under this narrowing; shut from here. */
	onAt: 0.03,
	offAt: 0.015,
	shutAt: 0.999,
	attack: 0.25,
	release: 0.35,
	shutRelease: 0.12,
	/** Writes while held: at most one per `every` s, ramps of `ramp` s. */
	every: 0.12,
	ramp: 0.1,
	/** Without a call for this long the layer ends by itself. */
	staleS: 0.5,
});

/** SND-GAUGE: G3 at no pressure, D4 from the band's lower edge and all
 *  through the band (with its octave), E4 above it; dB rel. REF. */
export const GAUGE_SND = Object.freeze({
	hz0: 196,
	hzBand: 293.7,
	hzOver: 329.6,
	/** The band's lower edge as a share of the gauge (10 of 20: the green
	 *  band of src/sim/rescue-v5.js; the scene may pass its own). */
	bandFrom: 0.5,
	toneDb: -11,
	bandDb: -10,
	octaveDb: -17,
	airHz: 380,
	airQ: 1,
	airDb: -20,
	onAt: 0.03,
	offAt: 0.015,
	attack: 0.15,
	release: 0.3,
	every: 0.12,
	ramp: 0.1,
	zoneRamp: 0.15,
	staleS: 0.5,
});

const BEAT = 'SND-HAND-BEAT';
const SQUEEZE = 'SND-SQUEEZE';
const GAUGE = 'SND-GAUGE';
/** The copy's beat against the room beat's own scale: the `octave` wave
 *  (partials 1 and 0.5, peak 1) carries its fundamental 2.27 dB under a
 *  sine of the same peak, and the pool voice has no chest low-pass.
 *  MEASURED offline 2026-12-12 (T-011 evidence): with 2.27 the copy's beat
 *  read 0.65 dB under the room beat of the same nominal level; with 2.9 it
 *  is level with it (U.3). */
const WAVE_DB = 2.9;

/** One half of the beat from the room beat's own recipe (B.2). */
function half(t, p) {
	const R = BEAT_RECIPE;
	return {
		t,
		osc: { wave: 'octave', f0: p.f0, f1: p.f1, glide: p.glide, a: p.a, d: p.d, db: p.db },
		noise: { type: 'bandpass', f0: p.skinHz, q: R.skinQ, a: p.a, d: p.d, db: p.db + R.skinDb + HAND_BEAT.skinTrimDb - WAVE_DB },
	};
}
const sine = (f0, a, d, db) => ({ wave: 'sine', f0, a, d, db });
/** With its octave: a low note that small speakers still carry. */
const low = (f0, a, d, db) => ({ wave: 'octave', f0, a, d, db });
const lowAir = (f0, a, d, db) => ({ type: 'lowpass', f0, q: 0.7, a, d, db });

/** The table (SOUND_LIST U.1). Levels dB rel. REF at the loudest moment. */
const HANDS = {
	[BEAT]: { bus: 'world', level: HAND_BEAT.nearDb + WAVE_DB, prio: 4, hits: [half(0, BEAT_RECIPE.lub), half(DUB_OFFSET, BEAT_RECIPE.dub)] },
	// A tiny tick, at most three a second.
	'SND-HAND-NEAR': { bus: 'world', level: -16, prio: 1, minGap: 0.3, hits: [{ t: 0, osc: sine(587, 0.008, 0.02, 0) }] },
	// A light lift of air over one soft A3.
	'SND-HAND-TAKE': {
		bus: 'world',
		level: -8,
		prio: 3,
		hits: [{ t: 0, osc: sine(220, 0.012, 0.08, -2), noise: { type: 'bandpass', f0: 500, f1: 800, sweep: 0.06, q: 1, a: 0.012, d: 0.05, db: -6 } }],
	},
	// Set down: one soft G3 on a low thud.
	'SND-HAND-PUT': { bus: 'world', level: -8, prio: 3, hits: [{ t: 0, osc: low(196, 0.008, 0.09, -1), noise: lowAir(500, 0.008, 0.07, -8) }] },
	// The layer itself runs on the tool chain; its two marks: `shut` one
	// soft F#3 (where the tone had got to) on a low thud, no fall; `open` a
	// breath with a quiet E3 (where the tone starts), no rise, no warmth.
	// Both at the level of SND-STATE `mark`, the lesson's neutral marker.
	[SQUEEZE]: {
		bus: 'world',
		level: -7,
		prio: 4,
		variants: {
			shut: [{ t: 0, osc: low(SQUEEZE_SND.hz1, 0.01, 0.14, 0), noise: lowAir(300, 0.01, 0.1, -8) }],
			open: [{ t: 0, osc: sine(SQUEEZE_SND.hz0, 0.03, 0.2, -9), noise: lowAir(420, 0.08, 0.22, -5) }],
		},
	},
	// The tip stops: a dull tap, the same every time (no error sound).
	'SND-WIRE-STOP': { bus: 'world', level: -6, prio: 4, minGap: 0.4, hits: [{ t: 0, osc: low(147, 0.008, 0.07, 0), noise: lowAir(400, 0.008, 0.06, -6) }] },
};
addCues(HANDS, { [SQUEEZE]: 'layer', [GAUGE]: 'layer' });

// ── State (module level; one hands layer per page) ─────────────────
const hold = { object: null, gain: 1, fresh: false, until: -Infinity, last: -1, duck: false, amp: 0, pan: 0 };
const sq = { v: 0, flow: 1, object: null, fresh: false, seen: -Infinity, on: false, shut: false, since: 0, hz: 0, k: -1 };
const ga = { v: 0, zone: -1, from: GAUGE_SND.bandFrom, object: null, fresh: false, seen: -Infinity, on: false, since: 0, hz: 0, in: false };
const counts = { beats: 0, late: 0, takes: 0, puts: 0, nears: 0, shuts: 0, opens: 0, squeezes: 0, gauges: 0, wireStops: 0 };
const ONE = { object: undefined, variant: undefined };
const TS = new Float32Array(1);
const VS = new Float32Array(1);
const FLOOR = dbToGain(HAND_BEAT.floorDb);
const ROOM = dbToGain(HAND_BEAT.roomDb);
const TONE = REF * SINE_PEAK_FOR_RMS;

const clamp01 = (x) => (x > 0 ? (x < 1 ? x : 1) : 0);

/** One linear ramp to `value` over `dur` s, from `delay` s on (core.curve). */
function ramp(c, param, value, dur, delay = 0) {
	TS[0] = dur;
	VS[0] = value;
	c.curve(param, delay, TS, VS, 1);
}

/** A one-shot of the table at `object` (pan taken once, as every cue). */
function one(id, object, variant) {
	ONE.object = object && object.matrixWorld ? object : undefined;
	ONE.variant = variant;
	return playCue(id, ONE);
}

/**
 * Amplitude (0..1 of the near level) and pan of the copy's beat for the
 * listener (the camera) and the copy: `hold.amp`, `hold.pan`. The inverse
 * law of a PannerNode, from the point between the ears.
 */
export function placeBeat(listener, object) {
	const H = HAND_BEAT;
	let d = H.armM;
	let pan = 0;
	if (listener && listener.matrixWorld && object && object.matrixWorld) {
		const e = listener.matrixWorld.elements;
		const m = object.matrixWorld.elements;
		const dx = m[12] - e[12] - e[8] * H.earBackM;
		const dy = m[13] - e[13] - e[9] * H.earBackM;
		const dz = m[14] - e[14] - e[10] * H.earBackM;
		d = Math.sqrt(dx * dx + dy * dy + dz * dz);
		if (d > 0.02) pan = Math.max(-H.pan, Math.min(H.pan, (dx * e[0] + dy * e[1] + dz * e[2]) / d));
	}
	const a = H.refM / (H.refM + H.rolloff * (Math.max(d, H.refM) - H.refM));
	hold.amp = a > FLOOR ? a : FLOOR;
	hold.pan = pan;
	return hold.amp;
}

/** SND-SQUEEZE's pitch for a narrowing; SND-GAUGE's for a pressure. */
function squeezeHz(v) {
	const Q = SQUEEZE_SND;
	return Q.hz0 * Math.pow(Q.hz1 / Q.hz0, v);
}
function gaugeHz(v, zone, from) {
	const G = GAUGE_SND;
	if (zone > 0) return G.hzOver;
	if (zone === 0) return G.hzBand;
	return G.hz0 * Math.pow(G.hzBand / G.hz0, Math.min(1, v / from));
}

/** The tool chain is free for a layer (nothing, or the section's flow,
 *  which yields to every tool: I.1). */
const chainFree = (st) => st.tool === 'off' || st.tool === 'model';

function writeSqueeze(c, hz, k, dur, delay) {
	const Q = SQUEEZE_SND;
	const t = c.graph.tool;
	if (hz !== sq.hz) {
		ramp(c, t.osc1.frequency, hz, sq.on ? dur : 0.02, delay);
		ramp(c, t.osc2.frequency, 2 * hz, sq.on ? dur : 0.02, delay);
		sq.hz = hz;
	}
	if (k !== sq.k) {
		const at = sq.on ? delay : delay + 0.05;
		ramp(c, t.gain1.gain, TONE * dbToGain(Q.toneDb) * k, dur, at);
		ramp(c, t.gain2.gain, TONE * dbToGain(Q.octaveDb) * k, dur, at);
		ramp(c, t.noiseGain.gain, ((REF * dbToGain(Q.airDb + CAL.toolNoiseDb)) / bandPassRms(Q.airHz, Q.airQ)) * k, dur, at);
		sq.k = k;
	}
}

function writeGauge(c, hz, inBand, dur, delay) {
	const G = GAUGE_SND;
	const t = c.graph.tool;
	if (hz !== ga.hz) {
		ramp(c, t.osc1.frequency, hz, ga.on ? dur : 0.02, delay);
		ramp(c, t.osc2.frequency, 2 * hz, ga.on ? dur : 0.02, delay);
		ga.hz = hz;
	}
	if (!ga.on || inBand !== ga.in) {
		const at = ga.on ? delay : delay + 0.05;
		const d = ga.on ? G.zoneRamp : dur;
		ramp(c, t.gain1.gain, TONE * dbToGain(inBand ? G.bandDb : G.toneDb), d, at);
		ramp(c, t.gain2.gain, inBand ? TONE * dbToGain(G.octaveDb) : 0, d, at);
		if (!ga.on) ramp(c, t.noiseGain.gain, (REF * dbToGain(G.airDb + CAL.toolNoiseDb)) / bandPassRms(G.airHz, G.airQ), d, at);
		ga.in = inBand;
	}
}

/**
 * The frame hook (engine.setAudioFrameHook; the offline renders call it
 * after each pump): `c` the audio core, `listener` the camera, `clock` the
 * engine's clock. Writes the copy's next beat when the ring has one, the
 * room beat's duck, and the two layers. No allocation.
 */
export function handsFrame(c, listener, clock) {
	const H = HAND_BEAT;
	if (hold.fresh) {
		hold.fresh = false;
		hold.until = clock + H.holdS;
	}
	if (sq.fresh) {
		sq.fresh = false;
		sq.seen = clock;
	}
	if (ga.fresh) {
		ga.fresh = false;
		ga.seen = clock;
	}
	const g = c.graph;
	if (!g.ctx) return;
	const st = c.state;
	if (st.session !== 'running' || st.finished || c.isSilent()) {
		// The session change cut the tool chain and wrote the buses back.
		hold.duck = false;
		sq.on = false;
		ga.on = false;
		return;
	}

	// ── SND-HAND-BEAT and the room beat under it ──
	const base = st.monitorOnly ? 0 : 1;
	const held = clock < hold.until && st.heartEff !== 'OFF';
	const was = hold.duck;
	if (held !== hold.duck) {
		hold.duck = held;
		ramp(c, g.buses.heart.gain, held ? base * ROOM : base, held ? H.roomIn : H.roomOut);
	}
	if (held) {
		// The newest beat of the ring: written by this frame's pump at most
		// the look-ahead before it sounds.
		const n = c.ringLen();
		const head = c.ringHead();
		const size = c.ringTime.length;
		let best = -1;
		let tb = 0;
		for (let k = 0; k < n; k++) {
			const i = (head + k) % size;
			if (c.ringIndex[i] > best) {
				best = c.ringIndex[i];
				tb = c.ringTime[i];
			}
		}
		if (best > hold.last) {
			hold.last = best;
			if (tb - clock < H.leadS) {
				// Seen too late to be on the beat: not played (never a late beat).
				if (tb > clock) counts.late++;
			} else if (base) {
				const k = hold.gain;
				const amp = placeBeat(listener, hold.object) * (1 - H.follow * (1 - (k > 0.5 ? (k < 1 ? k : 1) : 0.5)));
				if (c.trigger(BEAT, null, hold.pan, 1, amp, null, 0, 0, tb)) counts.beats++;
				// Whatever re-wrote the buses meanwhile (a resume): the duck again.
				if (was) ramp(c, g.buses.heart.gain, base * ROOM, 0.2);
			}
		}
	}

	// ── SND-SQUEEZE ──
	{
		const Q = SQUEEZE_SND;
		const alive = clock - sq.seen < Q.staleS;
		const v = alive ? sq.v : 0;
		const shut = v >= Q.shutAt;
		if (shut !== sq.shut) {
			sq.shut = shut;
			if (alive && one(SQUEEZE, sq.object, shut ? 'shut' : 'open')) counts[shut ? 'shuts' : 'opens']++;
		}
		if (sq.on && st.tool !== 'squeeze') sq.on = false;
		const want = !shut && v > (sq.on ? Q.offAt : Q.onAt);
		const k = Math.pow(sq.flow, 1.5);
		if (want && !sq.on) {
			if (chainFree(st)) {
				const d = c.claim('squeeze', 'bandpass', Q.airHz, Q.airQ);
				if (d >= 0) {
					setToolAnchor(sq.object);
					sq.hz = 0;
					sq.k = -1;
					writeSqueeze(c, squeezeHz(v), k, Q.attack, d);
					sq.on = true;
					sq.since = clock;
					counts.squeezes++;
				}
			}
		} else if (!want && sq.on) {
			c.stopTool(shut ? Q.shutRelease : Q.release);
			sq.on = false;
		} else if (sq.on && clock - sq.since >= Q.every) {
			const hz = squeezeHz(v);
			if (Math.abs(hz - sq.hz) > 0.1 || Math.abs(k - sq.k) > 0.01) {
				sq.since = clock;
				writeSqueeze(c, Math.abs(hz - sq.hz) > 0.1 ? hz : sq.hz, Math.abs(k - sq.k) > 0.01 ? k : sq.k, Q.ramp, 0);
			}
		}
	}

	// ── SND-GAUGE ──
	{
		const G = GAUGE_SND;
		const v = clock - ga.seen < G.staleS ? ga.v : 0;
		if (ga.on && st.tool !== 'gauge') ga.on = false;
		const want = v > (ga.on ? G.offAt : G.onAt);
		if (want && !ga.on) {
			if (chainFree(st)) {
				const d = c.claim('gauge', 'bandpass', G.airHz, G.airQ);
				if (d >= 0) {
					setToolAnchor(ga.object);
					ga.hz = 0;
					writeGauge(c, gaugeHz(v, ga.zone, ga.from), ga.zone === 0, G.attack, d);
					ga.on = true;
					ga.since = clock;
					counts.gauges++;
				}
			}
		} else if (!want && ga.on) {
			c.stopTool(G.release);
			ga.on = false;
		} else if (ga.on && clock - ga.since >= G.every) {
			const hz = gaugeHz(v, ga.zone, ga.from);
			const inBand = ga.zone === 0;
			if (Math.abs(hz - ga.hz) > 0.1 || inBand !== ga.in) {
				ga.since = clock;
				writeGauge(c, Math.abs(hz - ga.hz) > 0.1 ? hz : ga.hz, inBand, G.ramp, 0);
			}
		}
	}
}
setAudioFrameHook(handsFrame);

/** The scene's side (see the file comment). */
export const handsSound = {
	near(object) {
		const ok = one('SND-HAND-NEAR', object);
		if (ok) counts.nears++;
		return ok;
	},
	take(object) {
		const ok = one('SND-HAND-TAKE', object);
		if (ok) counts.takes++;
		return ok;
	},
	put(object) {
		if (!object || object === hold.object) {
			hold.fresh = false;
			hold.until = -Infinity;
		}
		const ok = one('SND-HAND-PUT', object);
		if (ok) counts.puts++;
		return ok;
	},
	beat(object, gain) {
		hold.object = object || null;
		hold.gain = gain > 0 ? gain : 1;
		hold.fresh = true;
	},
	drop() {
		hold.fresh = false;
		hold.until = -Infinity;
	},
	squeeze(v, flow, object) {
		sq.v = clamp01(v);
		sq.flow = flow === undefined ? (sq.v < SQUEEZE_SND.shutAt ? 1 : 0) : clamp01(flow);
		if (object) sq.object = object;
		sq.fresh = true;
	},
	gauge(v, zoneState, object, bandFrom) {
		ga.v = clamp01(v);
		ga.zone = zoneState > 0 ? 1 : zoneState === 0 ? 0 : -1;
		ga.from = bandFrom > 0 ? bandFrom : GAUGE_SND.bandFrom;
		if (object) ga.object = object;
		ga.fresh = true;
	},
	wireStop(object) {
		const ok = one('SND-WIRE-STOP', object);
		if (ok) counts.wireStops++;
		return ok;
	},
	stop() {
		hold.fresh = sq.fresh = ga.fresh = false;
		hold.until = sq.seen = ga.seen = -Infinity;
		hold.last = -1;
		// No open mark for a slice that is left while shut.
		sq.shut = false;
	},
	report() {
		const r2 = (x) => Math.round(x * 100) / 100;
		return {
			beat: { held: hold.duck, gain: r2(hold.gain), amp: r2(hold.amp), pan: r2(hold.pan), follow: HAND_BEAT.follow },
			squeeze: { on: sq.on, shut: sq.shut, v: r2(sq.v), flow: r2(sq.flow), hz: r2(sq.hz) },
			gauge: { on: ga.on, v: r2(ga.v), zone: ga.zone, hz: r2(ga.hz), inBand: ga.on && ga.in },
			counts: { ...counts },
		};
	},
};
