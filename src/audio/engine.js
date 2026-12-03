/**
 * @file Web Audio engine - Phase 0 basics (owner: sound-designer).
 *
 * Everything is synthesised at play time: no audio files to download.
 * The AudioContext is created lazily and resumed on every play, because
 * browsers only unlock audio after a user gesture (the first trigger pull
 * or click on the launch panel).
 *
 * The heartbeat clock, the flow bed, the limiter and the sound list
 * (docs/audio/SOUND_LIST.md) come after Gate 1.
 */

const MASTER_GAIN = 0.5;

let _ctx = null;
let _master = null;

/** @returns {AudioContext|null} the shared context (null if unsupported) */
export function getAudioContext() {
	if (!_ctx) {
		const Ctor = window.AudioContext || window.webkitAudioContext;
		if (!Ctor) return null;
		try {
			_ctx = new Ctor();
			_master = _ctx.createGain();
			_master.gain.value = MASTER_GAIN;
			_master.connect(_ctx.destination);
		} catch {
			_ctx = null;
			return null;
		}
	}
	if (_ctx.state === 'suspended') _ctx.resume().catch(() => {});
	return _ctx;
}

/** @returns {GainNode|null} the node every source connects to */
export function getMasterGain() {
	return getAudioContext() ? _master : null;
}

/**
 * One oscillator with a gain envelope.
 *
 * @param {{ duration: number, freqStart: number, freqEnd?: number,
 *   peak?: number, type?: OscillatorType, attack?: number }} options
 */
export function blip({
	duration,
	freqStart,
	freqEnd,
	peak = 0.2,
	type = 'sine',
	attack = 0.005,
}) {
	const ctx = getAudioContext();
	if (!ctx) return;
	const t = ctx.currentTime;
	const osc = ctx.createOscillator();
	osc.type = type;
	osc.frequency.setValueAtTime(freqStart, t);
	if (freqEnd !== undefined && freqEnd !== freqStart) {
		osc.frequency.exponentialRampToValueAtTime(
			Math.max(20, freqEnd),
			t + duration,
		);
	}
	const gain = ctx.createGain();
	gain.gain.setValueAtTime(0, t);
	gain.gain.linearRampToValueAtTime(peak, t + attack);
	gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
	osc.connect(gain).connect(_master);
	osc.start(t);
	osc.stop(t + duration + 0.02);
}

/** Short, soft confirmation for a UI button. */
export function playUiConfirm() {
	blip({ duration: 0.12, freqStart: 520, freqEnd: 780, peak: 0.16 });
}
