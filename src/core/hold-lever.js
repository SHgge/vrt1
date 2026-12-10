/**
 * @file The HOLD LEVER of route V (owner: xr-interaction-engineer; T-009,
 * EXPERIENCE-V3.1 build list; UI_RULES UI-67, UI-72, UI-77, UI-173).
 *
 * ONE control-slot instrument that replaces the age dial, the replay dial
 * and the balloon / stent buttons on route V: the student HOLDS the trigger
 * on it and the story runs forward (time, the clot, the wire, the balloon,
 * the stent); letting go keeps what was reached. The run is cut into
 * STRETCHES that end by themselves at the lesson's stops (25, 35, 45, 65
 * years; the clot's two stages; ...): each stretch is at most
 * HOLD_LEVER.maxStretchS (5 s, UI-67) of holding, ends with the double
 * "hold complete" pulse, and the next stretch needs a NEW hold (a
 * deliberate act each time, UI-77). `tap=1` (the session's tap mode,
 * src/core/tap-tab.js): one press starts a stretch, which runs to its stop
 * by itself (a second press pauses it). Calm view, the menu and a hidden
 * session end a hold at once (the progress stays).
 *
 *   const lever = createHoldLever({ interactions, side });
 *   lever.configure({ symbol: 'time', from: 15, stops: [25, 35, 45, 65],
 *     stretchS: 5, onAdvance(value, dt, i) {}, onStop(i, value) {} });
 *   lever.configure({ symbol: 'clot', hold: story.clotHold, ... })  // a sim
 *     hold timeline (src/sim/section-v31.js): the lever feeds it the held
 *     seconds (`advance(dtHeld)`), its stops end the stretches
 *   lever.show(true); per frame lever.update(dt); lever.tick(t)
 *   lever.value, lever.stopIndex (stops reached), lever.done, lever.status()
 *   events (onEvent): hold-start, stop {i, value}, done, release {value}
 *
 * The face is one target plate (the catheter's program: 0 new programs)
 * with a symbol atlas drawn ONCE (one upload); the progress of the stretch
 * is the plate's bottom bar (a uniform, UI-39). No allocation per frame.
 */
import * as THREE from 'three';

import { PLATE_LIGHT, TARGET_STATE, createTargetPlate } from './target-plate.js';
import { SHELL_RADIUS, placeInSlotSide, spanMetres } from './layout.js';
import { getSessionState, subscribeSessionState } from './session-state.js';
import { getTapMode, onTapMode } from './tap-tab.js';
import { haptic } from './haptics.js';

export const HOLD_LEVER = Object.freeze({
	/** UI-67: the longest required continuous hold (s). */
	maxStretchS: 5,
	/** Lock-out after a stop before the next stretch takes a hold (s). */
	afterStopS: 0.6,
	faceDeg: 8,
	/** Safety cap of the interaction layer's own hold timer (the lever ends every hold first). */
	holdCapS: 30,
});

/** The symbols (no word, UI-42 style): time = an hourglass, clot = a drop
 *  closing a channel, wire / balloon / stent = the catheter's tools. */
export const LEVER_SYMBOLS = Object.freeze(['time', 'clot', 'wire', 'balloon', 'stent', 'flow']);
const INK = '#1d2730';

function drawSymbol(ctx, id, s) {
	ctx.strokeStyle = INK;
	ctx.fillStyle = INK;
	ctx.lineWidth = s * 0.05;
	ctx.lineCap = 'round';
	ctx.lineJoin = 'round';
	const c = s / 2;
	const channel = () => {
		ctx.beginPath();
		ctx.moveTo(s * 0.12, s * 0.3);
		ctx.lineTo(s * 0.88, s * 0.3);
		ctx.moveTo(s * 0.12, s * 0.7);
		ctx.lineTo(s * 0.88, s * 0.7);
		ctx.stroke();
	};
	if (id === 'time') {
		// Hourglass: two triangles tip to tip, sand in the lower one.
		ctx.beginPath();
		ctx.moveTo(s * 0.3, s * 0.16);
		ctx.lineTo(s * 0.7, s * 0.16);
		ctx.lineTo(c, c);
		ctx.lineTo(s * 0.7, s * 0.84);
		ctx.lineTo(s * 0.3, s * 0.84);
		ctx.lineTo(c, c);
		ctx.closePath();
		ctx.stroke();
		ctx.beginPath();
		ctx.moveTo(s * 0.38, s * 0.8);
		ctx.lineTo(s * 0.62, s * 0.8);
		ctx.lineTo(c, s * 0.62);
		ctx.closePath();
		ctx.fill();
	} else if (id === 'clot') {
		channel();
		ctx.beginPath();
		ctx.ellipse(c, c, s * 0.14, s * 0.19, 0, 0, Math.PI * 2);
		ctx.fill();
	} else if (id === 'wire') {
		ctx.beginPath();
		ctx.moveTo(s * 0.12, s * 0.62);
		ctx.quadraticCurveTo(s * 0.45, s * 0.62, s * 0.62, s * 0.46);
		ctx.stroke();
		ctx.beginPath();
		ctx.moveTo(s * 0.5, s * 0.3);
		ctx.lineTo(s * 0.86, s * 0.3);
		ctx.moveTo(s * 0.77, s * 0.22);
		ctx.lineTo(s * 0.86, s * 0.3);
		ctx.lineTo(s * 0.77, s * 0.38);
		ctx.stroke();
	} else if (id === 'balloon' || id === 'stent') {
		ctx.beginPath();
		ctx.moveTo(s * 0.1, c);
		ctx.lineTo(s * 0.9, c);
		ctx.stroke();
		ctx.beginPath();
		ctx.ellipse(c, c, s * 0.22, s * 0.12, 0, 0, Math.PI * 2);
		ctx.stroke();
		if (id === 'stent') {
			ctx.lineWidth = s * 0.03;
			ctx.beginPath();
			for (let i = 0; i <= 6; i++) {
				const x = c - s * 0.19 + (s * 0.38 * i) / 6;
				const y = c + (i % 2 ? -1 : 1) * s * 0.07;
				if (i === 0) ctx.moveTo(x, y);
				else ctx.lineTo(x, y);
			}
			ctx.stroke();
		} else {
			for (const dir of [-1, 1]) {
				ctx.beginPath();
				ctx.moveTo(c, c + dir * s * 0.17);
				ctx.lineTo(c, c + dir * s * 0.32);
				ctx.stroke();
			}
		}
	} else if (id === 'flow') {
		channel();
		for (const x of [0.3, 0.55]) {
			ctx.beginPath();
			ctx.moveTo(s * x, s * 0.42);
			ctx.lineTo(s * (x + 0.12), c);
			ctx.lineTo(s * x, s * 0.58);
			ctx.stroke();
		}
	}
}

/** One atlas (3 x 2 cells of 256 px) drawn ONCE; a symbol is a UV region. */
function symbolAtlas() {
	const cell = 256;
	const canvas = document.createElement('canvas');
	canvas.width = cell * 3;
	canvas.height = cell * 2;
	const ctx = canvas.getContext('2d');
	ctx.clearRect(0, 0, canvas.width, canvas.height);
	LEVER_SYMBOLS.forEach((id, i) => {
		ctx.save();
		ctx.translate((i % 3) * cell, Math.floor(i / 3) * cell);
		drawSymbol(ctx, id, cell);
		ctx.restore();
	});
	const texture = new THREE.CanvasTexture(canvas);
	texture.colorSpace = THREE.SRGBColorSpace;
	texture.minFilter = THREE.LinearMipmapLinearFilter;
	texture.anisotropy = 4;
	const uv = {};
	LEVER_SYMBOLS.forEach((id, i) => {
		uv[id] = [(i % 3) / 3, Math.floor(i / 3) === 0 ? 0.5 : 0, 1 / 3, 0.5];
	});
	return { texture, uv };
}

/**
 * @param {{ interactions: object, side?: number, name?: string,
 *   palette?: object, onEvent?: (e: object) => void }} o
 */
export function createHoldLever({ interactions, side = 1, name = 'Cockpit_HoldLever', palette = PLATE_LIGHT, onEvent = () => {} }) {
	const size = spanMetres(HOLD_LEVER.faceDeg, SHELL_RADIUS);
	const atlas = symbolAtlas();
	const plate = createTargetPlate({ name, width: size, height: size, targets: [{ id: name, x: 0, y: 0, w: size, h: size }], map: atlas.texture, uv: atlas.uv.time, palette, radiusDeg: 0.6 });
	plate.mesh.userData.uiShell = true;
	plate.mesh.visible = false;
	const place = (s) => placeInSlotSide(plate.mesh, s);
	place(side);

	let cfg = null;
	let value = 0;
	let stopIndex = 0; // stops reached
	let held = false;
	let heldThisFrame = false;
	let tapMode = getTapMode();
	let tapRunning = false;
	let lockUntil = 0;
	let clock = 0;
	let hinted = false;
	let holdSource = null;
	let stretchT = 0;
	let holdBegun = false;
	const log = [];
	const stamp = () => Math.round(clock * 100) / 100;
	function emit(e) {
		log.push({ t: stamp(), ...e });
		if (log.length > 40) log.shift();
		try {
			onEvent(e);
		} catch (err) {
			console.error('[PAGE_ERROR] hold lever event handler failed:', err);
		}
	}

	const done = () => !cfg || stopIndex >= cfg.stops.length;
	const usable = () => plate.mesh.visible && !!cfg && !done() && clock >= lockUntil && !getSessionState().calm;
	function stretchSeconds(i) {
		const s = Array.isArray(cfg.stretchS) ? cfg.stretchS[i] : cfg.stretchS;
		return Math.min(HOLD_LEVER.maxStretchS, Math.max(0.5, s || HOLD_LEVER.maxStretchS));
	}
	function stretchFrom(i) {
		return i === 0 ? cfg.from : cfg.stops[i - 1];
	}
	function progressInStretch() {
		if (done()) return 1;
		const a = stretchFrom(stopIndex);
		const b = cfg.stops[stopIndex];
		return b === a ? 1 : (value - a) / (b - a);
	}

	const target = {
		id: name,
		mesh: plate.mesh,
		kind: tapMode ? 'press' : 'hold',
		holdSeconds: HOLD_LEVER.holdCapS,
		pressHaptic: true,
		enabled: () => usable(),
		holdHapticLevel: () => progressInStretch(),
		view: {
			setHover: (on) => plate.setHover(name, on),
			setPressed: (on) => plate.setPressed(name, on),
			setProgress: () => {},
		},
		onHoldProgress: (_p, source) => {
			if (!held) {
				held = true;
				stretchT = 0;
				emit({ type: 'hold-start', i: stopIndex, value: round3(value), hand: source && source.hand });
			}
			heldThisFrame = true;
			holdSource = source;
		},
		onHoldEnd: () => {
			releaseHold();
			if (held) emit({ type: 'release', i: stopIndex, value: round3(value) });
			held = false;
			heldThisFrame = false;
		},
		onPress: (source) => {
			if (!usable() || !tapMode) return;
			holdSource = source;
			if (tapRunning) {
				tapRunning = false;
				releaseHold();
				emit({ type: 'release', i: stopIndex, value: round3(value), tap: true });
			} else {
				tapRunning = true;
				stretchT = 0;
				emit({ type: 'hold-start', i: stopIndex, value: round3(value), tap: true, hand: source && source.hand });
			}
			refresh();
		},
	};
	interactions.registerTarget(target);

	function releaseHold() {
		if (cfg && cfg.hold && holdBegun) cfg.hold.release();
		holdBegun = false;
	}
	function refresh() {
		let st = TARGET_STATE.idle;
		if (cfg && !done() && clock < lockUntil) st = TARGET_STATE.dimmed;
		else if (hinted) st = TARGET_STATE.hinted;
		else if (tapRunning) st = TARGET_STATE.chosen;
		plate.setState(name, st);
	}
	onTapMode((on) => {
		tapMode = !!on;
		tapRunning = false;
		target.kind = tapMode ? 'press' : 'hold';
		refresh();
	});
	subscribeSessionState((s, prev) => {
		if ((s.calm && !prev.calm) || (s.visibility !== 'visible' && prev.visibility === 'visible')) {
			if (tapRunning) emit({ type: 'release', i: stopIndex, value: round3(value), why: s.calm ? 'calm' : 'hidden' });
			tapRunning = false;
			releaseHold();
			if (interactions.isHolding(target)) interactions.completeHold(target);
			held = false;
			heldThisFrame = false;
			refresh();
		}
	});

	function endStretch() {
		if (tapRunning) {
			tapRunning = false;
			if (holdSource && holdSource.controller) haptic('complete', holdSource.controller);
		} else if (interactions.isHolding(target)) interactions.completeHold(target);
		held = false;
		heldThisFrame = false;
	}

	const lever = {
		mesh: plate.mesh,
		group: plate.mesh,
		plate,
		target,
		rect: { x: 0, y: 0, w: size, h: size },
		/**
		 * A new run: `symbol` (LEVER_SYMBOLS), `from` (value now), `stops`
		 * (increasing values; each ends a stretch), `stretchS` (seconds of
		 * holding per stretch, a number or one per stop, <= 5),
		 * `onAdvance(value, dt, i)` per frame of progress, `onStop(i, value)`.
		 */
		configure({ symbol = 'time', from = 0, stops = [1], stretchS = HOLD_LEVER.maxStretchS, onAdvance = null, onStop = null, startAt = 0, hold = null } = {}) {
			// `hold`: a sim hold timeline (src/sim/section-v31.js createHold /
			// createSectionStory's age, clotHold, tools: begin, advance(dtHeld)
			// -> stop index or -1, release, value, stretch): the lever feeds it
			// the held seconds and takes its stops; its own rate is unused.
			if (hold) {
				from = hold.from;
				stops = hold.stops;
				startAt = hold.stretch;
				stretchS = hold.seconds || stretchS;
			}
			if (!LEVER_SYMBOLS.includes(symbol)) throw new Error(`hold lever: unknown symbol ${symbol}`);
			for (let i = 1; i < stops.length; i++) if (!(stops[i] > stops[i - 1])) throw new Error('hold lever: stops must increase');
			if (interactions.isHolding(target)) interactions.completeHold(target);
			tapRunning = held = heldThisFrame = false;
			cfg = { symbol, from, stops: stops.slice(), stretchS, onAdvance, onStop, hold };
			holdBegun = false;
			stopIndex = Math.max(0, Math.min(stops.length, startAt));
			value = hold ? hold.value : stopIndex > 0 ? stops[stopIndex - 1] : from;
			const uv = atlas.uv[symbol];
			plate.material.uniforms.uUv.value.set(uv[0], uv[1], uv[2], uv[3]);
			lockUntil = clock + 0.3;
			emit({ type: 'configure', symbol, from, stops: stops.slice(), at: stopIndex });
			refresh();
		},
		/** The skip path: every stop up to `i` (index into stops) reached at once (no motion of its own). */
		skipTo(i = cfg ? cfg.stops.length - 1 : 0) {
			if (!cfg) return;
			endStretch();
			releaseHold();
			while (stopIndex <= i && stopIndex < cfg.stops.length) {
				value = cfg.stops[stopIndex];
				if (cfg.hold && cfg.hold.seek) cfg.hold.seek(value);
				if (cfg.onAdvance) cfg.onAdvance(value, 0, stopIndex);
				stopIndex++;
				if (cfg.onStop) cfg.onStop(stopIndex - 1, value, { skipped: true });
			}
			if (done()) emit({ type: 'done', skipped: true });
			refresh();
		},
		get value() {
			return value;
		},
		get stopIndex() {
			return stopIndex;
		},
		get done() {
			return done();
		},
		get running() {
			return (held && heldThisFrame) || tapRunning;
		},
		get symbol() {
			return cfg ? cfg.symbol : null;
		},
		show(on) {
			plate.mesh.visible = !!on;
			if (on) interactions.makeInert(target, 0.5);
		},
		place,
		setHinted(on) {
			hinted = !!on;
			refresh();
		},
		tick(t) {
			plate.setTime(t);
		},
		update(delta) {
			const dt = Math.min(Math.max(delta, 0), 1 / 30);
			clock += dt;
			const wasLocked = clock - dt < lockUntil && clock >= lockUntil;
			if (wasLocked) refresh();
			if (!cfg || done()) {
				plate.setProgress(name, 0);
				return;
			}
			const running = !getSessionState().calm && ((held && heldThisFrame) || tapRunning);
			heldThisFrame = false;
			if (running) {
				const i = stopIndex;
				const b = cfg.stops[i];
				stretchT += dt;
				let reached = false;
				if (cfg.hold) {
					if (!holdBegun) holdBegun = cfg.hold.begin();
					reached = cfg.hold.advance(dt) >= 0;
					value = cfg.hold.value;
				} else {
					const a = stretchFrom(i);
					value = Math.min(b, value + ((b - a) / stretchSeconds(i)) * dt);
					reached = value >= b - 1e-9;
				}
				if (cfg.onAdvance) cfg.onAdvance(value, dt, i);
				if (reached) {
					holdBegun = false;
					value = b;
					stopIndex++;
					endStretch();
					lockUntil = clock + HOLD_LEVER.afterStopS;
					emit({ type: 'stop', i, value: b, heldS: Math.round(stretchT * 100) / 100 });
					if (cfg.onStop) cfg.onStop(i, b, { skipped: false });
					if (done()) emit({ type: 'done' });
					refresh();
				}
			}
			plate.setProgress(name, done() ? 0 : progressInStretch());
		},
		status() {
			return { symbol: cfg ? cfg.symbol : null, value: round3(value), stopIndex, stops: cfg ? cfg.stops : [], done: done(), held, tapMode, tapRunning, visible: plate.mesh.visible, log: log.slice(-10) };
		},
	};
	return lever;
}

function round3(x) {
	return Math.round(x * 1000) / 1000;
}
