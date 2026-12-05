/**
 * @file The catheter controls of Scene 4 (owner: xr-interaction-engineer;
 * SCENES S4-01, S4-03 to S4-06; UI_RULES UI-67 holds, UI-72 haptics,
 * UI-80 states, UI-43 no words beyond 21 degrees; ART_BIBLE D.13, D.14).
 *
 * Nothing here moves the student, the cockpit or the world: the controls
 * change MODEL values (wire position, balloon pressure, stent opening) that
 * the scene's pictures read (the artery-picture screen, the cut-open model;
 * src/bio and src/scenes draw them). Every input is aim-press-hold with
 * ONE controller in EITHER hand or the mouse (UI-60).
 *
 *   createCatheterControls({ interactions, side, gauge, onEvent, ... })
 *     ONE instrument in the CONTROL slot (`Cockpit_CatheterButton`, 8 x 8
 *     degrees, a drawn symbol per mode, never a word) whose MODE the
 *     lesson sets; at most one instrument per slot (UI-46), so the modes
 *     follow each other in place:
 *       'advance'   HOLD: the guide wire moves at ONE fixed speed while the
 *                   trigger is held (S4-03), in three stretches of at most
 *                   5 s (to the heart, to the second fork, to the block);
 *                   released: the wire stays where it is. At each fork the
 *                   hold ends by itself (double pulse) and the student
 *                   chooses a branch on the screen (`createScreenTargets`
 *                   below; `wire.choose(id)`); a wrong branch: the wire
 *                   goes a little way in and slides back to the fork (an
 *                   authored animation of 2.4 s on a run clock, UI-22),
 *                   with one line from the lesson; the button is dimmed
 *                   while a choice is open or the wire slides
 *       'inflate'   HOLD (S4-04, the first balloon): the pressure needle
 *                   rises to the marked band within 2 s and cannot pass
 *                   its top; each full second in the band earns one of
 *                   three drawn ticks; released early, the needle falls
 *                   back and the ticks already earned stay. Three ticks:
 *                   the hold ends (double pulse), the balloon stays full
 *       'deflate'   PRESS: the balloon empties (1.0 s, run clock)
 *       'stent'     HOLD (S4-05, the mesh tube's own balloon): the mesh
 *                   tube opens over at most 4 s of holding; released
 *                   early it stays as far open as it is; open: the hold
 *                   ends, and step 2 of the deliberate two-step deploy is
 *                   the PRESS 'withdraw'
 *       'withdraw'  PRESS: the balloon empties and comes out (1.2 s); the
 *                   mesh tube stays
 *       'contrast'  PRESS (S4-06 "show the flow"): an event only; the
 *                   lesson starts the picture's fill and the monitor's
 *                   flow return (`monitor.setFlowStory(0.8, 3, { from:
 *                   0 })`)
 *       null        hidden
 *     The longest required continuous hold is 5 s (UI-67): 2 s rise + 3
 *     ticks; 4 s for the mesh tube; each wire stretch <= 5 s. Progress is
 *     drawn AT the button as geometry (its bottom bar: wire stretch, ticks,
 *     opening), and the gauge in the read-out slot shows the pressure.
 *     Haptics (table of UI_RULES E.2): hover and press as everywhere;
 *     "hold running" pulses every 100 ms from 0.2 to 0.6 with the FILL
 *     (pressure for the balloon, opening for the mesh tube, the stretch for
 *     the wire), the double "hold complete" at a fork, at three ticks, at
 *     the open mesh tube. A wrong branch gets the ordinary press pulse
 *     (UI-82: no special buzz). Felt or not: DC-UI-09.
 *     "Tap instead of hold" (UI-67; menu, teacher preset and the tap
 *     tab of J.12 ruling 2, src/core/tap-tab.js): the controls follow the
 *     session option by themselves (`onTapMode`);
 *     `setTapMode(true)` makes every hold mode press-to-start,
 *     press-to-stop; a run also stops at its own end, after 5 s, and in
 *     every calm state or hidden session (UI-67: they end a hold as a
 *     release). Every model steps only while the simulation runs
 *     (`simRunning`): in a calm state the needle, the wire and the tube
 *     stand still (UI-20).
 *
 *   createScreenTargets({ interactions, mesh, distance, targets, ... })
 *     Press targets ON a still picture (the artery-picture screen on the
 *     second shell, UI-41): the branch openings of S4-03, the block of
 *     S4-01 (`UI_Angio_Block`), each a rectangle in the picture's local
 *     metres, >= 3 degrees from E (RU-11; the report says if one is not).
 *     Hover and hint are drawn as GEOMETRY outlines on the picture (no
 *     redraw of its canvas, UI-39); `background: true` adds a target
 *     behind them that catches a press anywhere else on the picture (S4-01
 *     "another place: try again").
 *
 * Events (`onEvent({ type, ... })`): 'wire-start', 'wire-stop', 'fork'
 * { fork }, 'branch' { fork, id, correct }, 'wire-back' { fork },
 * 'arrived', 'balloon-start', 'balloon-stop', 'tick' { ticks },
 * 'balloon-full', 'deflated', 'stent-start', 'stent-stop', 'stent-open',
 * 'withdrawn', 'contrast'. Every event that answers the student's own
 * action carries `action: true` (for the lesson's step engine).
 *
 * API (stable):
 *   controls.button       slot object { mesh, plate, target, show, place,
 *                         setHinted, tick, rect } (control slot)
 *   controls.gauge        the pressure gauge (src/core/gauge.js) if given
 *                         or created (`gauge: true`), read-out slot
 *   controls.setMode(m)   'advance' | 'inflate' | 'deflate' | 'stent' |
 *                         'withdraw' | 'contrast' | null
 *   controls.mode
 *   controls.setTapMode(on), controls.tapMode
 *   controls.update(delta) once per frame, after updateCore
 *   controls.wire         { s, stretch, local, phase ('advance' | 'choose'
 *                         | 'wrong' | 'arrived'), fork, wrongBranch,
 *                         wrongDepth 0..1, wrongCount, choose(id, source),
 *                         reset(), setTo(stretch, local) }
 *   controls.balloon      { pressure, ticks, phase ('empty' | 'filling' |
 *                         'full' | 'deflating'), open 0..1, reset() }
 *   controls.stent        { open 0..1, phase ('folded' | 'opening' |
 *                         'open' | 'withdrawing' | 'withdrawn'), pressure,
 *                         reset() }
 *   controls.skip(step)   the "skip step" path: 'wire' -> at the block,
 *                         'balloon' -> full then empty, 'stent' -> open and
 *                         withdrawn; emits the events with `skipped: true`
 *   controls.log, controls.status()
 */
import * as THREE from 'three';

import { SHELL_RADIUS, placeInSlotSide, spanMetres } from './layout.js';
import { TARGET_STATE, createTargetPlate } from './target-plate.js';
import { getSessionState, subscribeSessionState } from './session-state.js';
import { getTapMode, onTapMode } from './tap-tab.js';
import { createPressureGauge } from './gauge.js';
import { createRunClock } from './run-clock.js';
import { haptic } from './haptics.js';

const FACE_DEG = 8;
/** UI-67: the longest required continuous hold. */
const MAX_HOLD_S = 5;
/** Safety cap of the interaction layer's own hold timer: our models end
 *  every hold first (completeHold), this only guards a stuck model. */
const HOLD_CAP_S = 6;

/** S4-03: three stretches (to the heart, to the second fork, to the block),
 *  seconds of holding each (<= 5, UI-67). Design values, no fact. */
export const WIRE_STRETCH_SECONDS = Object.freeze([4.0, 3.0, 3.5]);
/** The two forks of S4-03 (FACTS FN-37 decides the anatomy; ids only). */
export const WIRE_FORKS = Object.freeze([
	Object.freeze({ branches: Object.freeze(['left', 'right']), correct: 'left' }),
	Object.freeze({ branches: Object.freeze(['front', 'side']), correct: 'front' }),
]);
/** S4-04: rise to the band within 2 s, three ticks of 1 s in it. */
export const BALLOON = Object.freeze({ band: Object.freeze([0.62, 0.78]), riseS: 2.0, tickS: 1.0, ticks: 3, fallS: 0.8, deflateS: 1.0 });
/** S4-05: the mesh tube opens over at most 4 s of holding. */
export const STENT = Object.freeze({ openS: 4.0, withdrawS: 1.2 });
const WRONG_S = 2.4;

// ── Drawn symbols (no glyphs, UI-37; Panel Text on transparent) ─────────

const TEXT = '#F2EFE6';
const SYMBOL_ORDER = ['advance', 'inflate', 'deflate', 'stent', 'withdraw', 'contrast'];

function drawSymbol(ctx, id, s) {
	ctx.strokeStyle = TEXT;
	ctx.fillStyle = TEXT;
	ctx.lineWidth = s * 0.045;
	ctx.lineCap = 'round';
	ctx.lineJoin = 'round';
	const c = s / 2;
	const arrow = (x0, y0, x1, y1, head = s * 0.09) => {
		ctx.beginPath();
		ctx.moveTo(x0, y0);
		ctx.lineTo(x1, y1);
		const a = Math.atan2(y1 - y0, x1 - x0);
		ctx.moveTo(x1 - head * Math.cos(a - 0.5), y1 - head * Math.sin(a - 0.5));
		ctx.lineTo(x1, y1);
		ctx.lineTo(x1 - head * Math.cos(a + 0.5), y1 - head * Math.sin(a + 0.5));
		ctx.stroke();
	};
	const balloon = (rx, ry) => {
		ctx.beginPath();
		ctx.ellipse(c, c, rx, ry, 0, 0, Math.PI * 2);
		ctx.stroke();
	};
	const wire = () => {
		ctx.beginPath();
		ctx.moveTo(s * 0.12, c);
		ctx.lineTo(s * 0.88, c);
		ctx.stroke();
	};
	if (id === 'advance') {
		// The wire with its soft tip, an arrow forward.
		ctx.beginPath();
		ctx.moveTo(s * 0.14, s * 0.66);
		ctx.quadraticCurveTo(s * 0.45, s * 0.66, s * 0.6, s * 0.5);
		ctx.stroke();
		arrow(s * 0.42, s * 0.36, s * 0.84, s * 0.36);
	} else if (id === 'inflate' || id === 'stent') {
		wire();
		balloon(s * 0.2, s * 0.1);
		for (const dir of [-1, 1]) arrow(c, c + dir * s * 0.15, c, c + dir * s * 0.33);
		if (id === 'stent') {
			// The mesh: a zig-zag on the balloon.
			ctx.lineWidth = s * 0.03;
			ctx.beginPath();
			for (let i = 0; i <= 6; i++) {
				const x = c - s * 0.17 + (s * 0.34 * i) / 6;
				const y = c + (i % 2 ? -1 : 1) * s * 0.055;
				if (i === 0) ctx.moveTo(x, y);
				else ctx.lineTo(x, y);
			}
			ctx.stroke();
		}
	} else if (id === 'deflate') {
		wire();
		balloon(s * 0.2, s * 0.07);
		for (const dir of [-1, 1]) arrow(c, c + dir * s * 0.34, c, c + dir * s * 0.14);
	} else if (id === 'withdraw') {
		wire();
		arrow(s * 0.66, s * 0.3, s * 0.2, s * 0.3);
		ctx.lineWidth = s * 0.03;
		ctx.beginPath();
		for (let i = 0; i <= 6; i++) {
			const x = s * 0.6 + (s * 0.24 * i) / 6;
			const y = c + (i % 2 ? -1 : 1) * s * 0.07;
			if (i === 0) ctx.moveTo(x, y);
			else ctx.lineTo(x, y);
		}
		ctx.stroke();
	} else if (id === 'contrast') {
		// A drop over a branching vessel.
		ctx.beginPath();
		ctx.moveTo(c, s * 0.12);
		ctx.quadraticCurveTo(c - s * 0.13, s * 0.3, c, s * 0.38);
		ctx.quadraticCurveTo(c + s * 0.13, s * 0.3, c, s * 0.12);
		ctx.fill();
		ctx.beginPath();
		ctx.moveTo(c, s * 0.46);
		ctx.lineTo(c, s * 0.66);
		ctx.lineTo(s * 0.28, s * 0.86);
		ctx.moveTo(c, s * 0.66);
		ctx.lineTo(s * 0.72, s * 0.86);
		ctx.stroke();
	}
}

/** One atlas (3 x 2 cells of 256 px) drawn ONCE; a mode is a UV region. */
function symbolAtlas() {
	const cell = 256;
	const canvas = document.createElement('canvas');
	canvas.width = cell * 3;
	canvas.height = cell * 2;
	const ctx = canvas.getContext('2d');
	ctx.clearRect(0, 0, canvas.width, canvas.height);
	SYMBOL_ORDER.forEach((id, i) => {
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
	SYMBOL_ORDER.forEach((id, i) => {
		// Texture v runs upward: row 0 of the canvas is the TOP half.
		uv[id] = [(i % 3) / 3, Math.floor(i / 3) === 0 ? 0.5 : 0, 1 / 3, 0.5];
	});
	return { texture, uv };
}

// ── Catheter controls ───────────────────────────────────────────────────

/**
 * @param {{ interactions: object, side?: number, gauge?: object | boolean,
 *   onEvent?: (e: object) => void, stretchSeconds?: number[],
 *   forks?: object[] }} o
 */
export function createCatheterControls({
	interactions,
	side = 1,
	gauge: gaugeOption = true,
	onEvent = () => {},
	stretchSeconds = WIRE_STRETCH_SECONDS,
	forks = WIRE_FORKS,
}) {
	if (stretchSeconds.length !== forks.length + 1) throw new Error('catheter: one stretch more than forks');
	for (const s of stretchSeconds) if (!(s > 0 && s <= MAX_HOLD_S)) throw new Error('catheter: a stretch is 0-5 s (UI-67)');

	const log = [];
	const stamp = () => Math.round(performance.now()) / 1000;
	function emit(e) {
		log.push({ t: stamp(), ...e });
		if (log.length > 120) log.shift();
		try {
			onEvent(e);
		} catch (err) {
			console.error('[PAGE_ERROR] catheter event handler failed:', err);
		}
	}

	// The control-slot button.
	const name = 'Cockpit_CatheterButton';
	const size = spanMetres(FACE_DEG, SHELL_RADIUS);
	const atlas = symbolAtlas();
	const plate = createTargetPlate({
		name,
		width: size,
		height: size,
		targets: [{ id: name, x: 0, y: 0, w: size, h: size }],
		map: atlas.texture,
		uv: atlas.uv.advance,
	});
	plate.mesh.userData.uiShell = true;
	plate.mesh.visible = false;
	const place = (s) => placeInSlotSide(plate.mesh, s);
	place(side);

	const gauge =
		gaugeOption === true ? createPressureGauge({ side: -side, band: BALLOON.band }) : gaugeOption || null;

	let mode = null;
	// The session option (src/core/tap-tab.js; the tab, the menu, the
	// preset); `setTapMode` below still sets it for this control alone.
	let tapMode = getTapMode();
	let hinted = false;
	/** Set by onHoldProgress in the interaction update of THIS frame. */
	let heldThisFrame = false;
	let holdSource = null;
	/** Tap mode: a run started by a press. */
	let tapRunning = false;
	let tapRunS = 0;
	let wasHeld = false;

	// ── Models ───────────────────────────────────────────────────────────
	const wire = {
		stretch: 0,
		local: 0,
		phase: 'advance',
		fork: -1,
		wrongBranch: null,
		wrongDepth: 0,
		wrongCount: 0,
		get s() {
			return (this.stretch + this.local) / stretchSeconds.length;
		},
		choose(id, source = null) {
			if (this.phase !== 'choose') return false;
			const f = forks[this.fork];
			if (!f || !f.branches.includes(id)) return false;
			const correct = id === f.correct;
			emit({ type: 'branch', fork: this.fork, id, correct, action: true, hand: source && source.hand });
			if (correct) {
				this.stretch = this.fork + 1;
				this.local = 0;
				this.phase = 'advance';
				refresh();
			} else {
				this.wrongCount++;
				this.wrongBranch = id;
				this.phase = 'wrong';
				refresh();
				wrongClock.start(WRONG_S).then((ok) => {
					if (!ok) return;
					this.wrongBranch = null;
					this.wrongDepth = 0;
					this.phase = 'choose';
					refresh();
					emit({ type: 'wire-back', fork: this.fork });
				});
			}
			return true;
		},
		reset() {
			wrongClock.cancel();
			this.stretch = 0;
			this.local = 0;
			this.phase = 'advance';
			this.fork = -1;
			this.wrongBranch = null;
			this.wrongDepth = 0;
			this.wrongCount = 0;
			refresh();
		},
		/** Silent restore (a preset or a restart; call it under a fade). */
		setTo(stretch, local = 0) {
			wrongClock.cancel();
			this.stretch = Math.max(0, Math.min(stretchSeconds.length - 1, stretch));
			this.local = Math.max(0, Math.min(1, local));
			this.phase = 'advance';
			this.fork = -1;
			this.wrongBranch = null;
			this.wrongDepth = 0;
			refresh();
		},
	};
	// The wrong branch: in for the first half, back for the second.
	const wrongClock = createRunClock({
		name: 'catheter-wire-wrong',
		onFrame: (t) => {
			const h = WRONG_S / 2;
			wire.wrongDepth = t <= h ? t / h : Math.max(0, 1 - (t - h) / h);
		},
	});

	const balloon = {
		pressure: 0,
		ticks: 0,
		inBandS: 0,
		phase: 'empty',
		get open() {
			return Math.min(1, this.pressure / BALLOON.band[0]);
		},
		reset() {
			deflateClock.cancel();
			this.pressure = 0;
			this.ticks = 0;
			this.inBandS = 0;
			this.phase = 'empty';
			refresh();
		},
	};
	let deflateFrom = 0;
	const deflateClock = createRunClock({
		name: 'catheter-deflate',
		onFrame: (t, _dt) => {
			balloon.pressure = deflateFrom * (1 - t / BALLOON.deflateS);
		},
	});

	const stent = {
		open: 0,
		pressure: 0,
		phase: 'folded',
		withdrawT: 0,
		reset() {
			withdrawClock.cancel();
			this.open = 0;
			this.pressure = 0;
			this.phase = 'folded';
			this.withdrawT = 0;
			refresh();
		},
	};
	let withdrawFrom = 0;
	const withdrawClock = createRunClock({
		name: 'catheter-withdraw',
		onFrame: (t) => {
			stent.withdrawT = t / STENT.withdrawS;
			stent.pressure = withdrawFrom * Math.max(0, 1 - t / (STENT.withdrawS * 0.5));
		},
	});

	// ── The button's target ──────────────────────────────────────────────
	const isHoldMode = (m) => m === 'advance' || m === 'inflate' || m === 'stent';
	function usable() {
		if (!plate.mesh.visible || !mode) return false;
		if (mode === 'advance') return wire.phase === 'advance';
		if (mode === 'inflate') return balloon.phase === 'empty' || balloon.phase === 'filling';
		if (mode === 'deflate') return balloon.phase === 'full';
		if (mode === 'stent') return stent.phase === 'folded' || stent.phase === 'opening';
		if (mode === 'withdraw') return stent.phase === 'open';
		return true;
	}
	function fill() {
		if (mode === 'advance') return wire.local;
		if (mode === 'inflate') return Math.max(balloon.pressure / ((BALLOON.band[0] + BALLOON.band[1]) / 2) * 0.4, balloon.ticks / BALLOON.ticks);
		if (mode === 'stent') return stent.open;
		return 0;
	}
	const target = {
		id: name,
		mesh: plate.mesh,
		kind: 'hold',
		holdSeconds: HOLD_CAP_S,
		pressHaptic: true,
		enabled: () => usable(),
		holdHapticLevel: () => {
			if (mode === 'inflate') return Math.min(1, balloon.pressure / BALLOON.band[1]);
			if (mode === 'stent') return stent.open;
			return wire.local;
		},
		view: {
			setHover: (on) => plate.setHover(name, on),
			setPressed: (on) => plate.setPressed(name, on),
			// Progress is the MODEL's (drawn in update), not the hold timer's.
			setProgress: () => {},
		},
		onHoldProgress: (_p, source) => {
			heldThisFrame = true;
			holdSource = source;
		},
		onHoldEnd: () => {
			heldThisFrame = false;
		},
		onPress: (source) => {
			if (!usable()) return;
			if (isHoldMode(mode)) {
				// Only in tap mode (a hold target fires no press otherwise).
				if (tapRunning) stopTap('second-press');
				else {
					tapRunning = true;
					tapRunS = 0;
					holdSource = source;
				}
				return;
			}
			if (mode === 'deflate') {
				balloon.phase = 'deflating';
				deflateFrom = balloon.pressure;
				refresh();
				deflateClock.start(BALLOON.deflateS).then((ok) => {
					if (!ok) return;
					balloon.pressure = 0;
					balloon.phase = 'empty';
					balloon.ticks = 0;
					balloon.inBandS = 0;
					refresh();
					emit({ type: 'deflated' });
				});
				emit({ type: 'deflate', action: true, hand: source.hand });
			} else if (mode === 'withdraw') {
				stent.phase = 'withdrawing';
				withdrawFrom = stent.pressure;
				refresh();
				withdrawClock.start(STENT.withdrawS).then((ok) => {
					if (!ok) return;
					stent.pressure = 0;
					stent.withdrawT = 1;
					stent.phase = 'withdrawn';
					refresh();
					emit({ type: 'withdrawn' });
				});
				emit({ type: 'withdraw', action: true, hand: source.hand });
			} else if (mode === 'contrast') emit({ type: 'contrast', action: true, hand: source.hand });
		},
	};
	interactions.registerTarget(target);

	function applyTapMode(on) {
		tapMode = !!on;
		stopTap('tap-mode');
		target.kind = isHoldMode(mode) && !tapMode ? 'hold' : 'press';
		refresh();
	}
	// Follows the session option (J.12 ruling 2). No hold can run while it
	// changes: the tab is a press of its own (UI-61, one at a time) and the
	// menu is a calm state (which ends a hold).
	onTapMode((on) => applyTapMode(on));

	function stopTap(why) {
		if (!tapRunning) return;
		tapRunning = false;
		log.push({ t: stamp(), event: 'tap-stop', why });
	}

	function refresh() {
		let state = TARGET_STATE.idle;
		if (mode && !usable() && mode !== 'contrast') state = TARGET_STATE.dimmed;
		else if (hinted) state = TARGET_STATE.hinted;
		else if (tapRunning) state = TARGET_STATE.chosen;
		plate.setState(name, state);
	}

	subscribeSessionState((s, prev) => {
		if ((s.calm && !prev.calm) || (s.visibility !== 'visible' && prev.visibility === 'visible')) stopTap(s.calm ? 'calm' : 'hidden');
	});

	/** A hold-run ends by the model: complete the hold (double pulse). */
	function endRun() {
		if (tapRunning) {
			stopTap('done');
			if (holdSource && holdSource.controller) haptic('complete', holdSource.controller);
		} else interactions.completeHold(target);
		heldThisFrame = false;
	}

	function stepWire(dt) {
		wire.local = Math.min(1, wire.local + dt / stretchSeconds[wire.stretch]);
		if (wire.local < 1) return;
		if (wire.stretch < forks.length) {
			wire.fork = wire.stretch;
			wire.phase = 'choose';
			endRun();
			emit({ type: 'fork', fork: wire.fork });
		} else {
			wire.phase = 'arrived';
			endRun();
			emit({ type: 'arrived' });
		}
		refresh();
	}

	const bandMid = (BALLOON.band[0] + BALLOON.band[1]) / 2;
	function stepBalloon(dt, held) {
		if (balloon.phase === 'full' || balloon.phase === 'deflating') return;
		if (held) {
			balloon.phase = 'filling';
			balloon.pressure = Math.min(bandMid, balloon.pressure + (dt * bandMid) / BALLOON.riseS);
			if (balloon.pressure >= BALLOON.band[0]) {
				balloon.inBandS += dt;
				const t = Math.min(BALLOON.ticks, Math.floor(balloon.inBandS / BALLOON.tickS + 1e-6));
				if (t > balloon.ticks) {
					balloon.ticks = t;
					emit({ type: 'tick', ticks: t });
				}
				if (balloon.ticks >= BALLOON.ticks) {
					balloon.phase = 'full';
					endRun();
					refresh();
					emit({ type: 'balloon-full' });
				}
			}
		} else if (balloon.pressure > 0) {
			// Released early: the needle falls back; the ticks earned stay,
			// the part-second in the band does not.
			balloon.pressure = Math.max(0, balloon.pressure - (dt * bandMid) / BALLOON.fallS);
			balloon.inBandS = balloon.ticks * BALLOON.tickS;
			if (balloon.pressure === 0) balloon.phase = 'empty';
		}
	}

	function stepStent(dt, held) {
		if (stent.phase === 'open' || stent.phase === 'withdrawing' || stent.phase === 'withdrawn') return;
		if (held) {
			stent.phase = 'opening';
			stent.open = Math.min(1, stent.open + dt / STENT.openS);
			stent.pressure = Math.min(bandMid, stent.pressure + (dt * bandMid) / BALLOON.riseS);
			if (stent.open >= 1) {
				stent.phase = 'open';
				endRun();
				refresh();
				emit({ type: 'stent-open' });
			}
		} else {
			// Released early: the tube stays as far open as it is.
			stent.pressure = Math.max(0, stent.pressure - (dt * bandMid) / BALLOON.fallS);
		}
	}

	function update(delta) {
		const dt = Math.min(Math.max(delta, 0), 1 / 30);
		const running = getSessionState().simRunning;
		let held = false;
		if (running && isHoldMode(mode) && usable()) {
			held = heldThisFrame || tapRunning;
			if (tapRunning) {
				tapRunS += dt;
				if (tapRunS > MAX_HOLD_S) stopTap('limit');
			}
		}
		heldThisFrame = false;
		if (held !== wasHeld) {
			const kind = mode === 'advance' ? 'wire' : mode === 'inflate' ? 'balloon' : 'stent';
			emit({ type: `${kind}-${held ? 'start' : 'stop'}`, action: held, hand: holdSource && holdSource.hand });
			wasHeld = held;
		}
		if (running) {
			if (mode === 'advance' && held) stepWire(dt);
			if (mode === 'inflate' || (mode === 'deflate' && balloon.phase !== 'deflating')) stepBalloon(dt, mode === 'inflate' && held);
			if (mode === 'stent' || (mode === 'withdraw' && stent.phase === 'open')) stepStent(dt, mode === 'stent' && held);
		}
		plate.setProgress(name, isHoldMode(mode) ? fill() : 0);
		if (gauge) {
			const p = mode === 'stent' || mode === 'withdraw' ? stent.pressure : balloon.pressure;
			gauge.update(p, mode === 'stent' || mode === 'withdraw' ? 0 : balloon.ticks);
		}
		if (tapRunning) refresh();
	}

	const button = {
		mesh: plate.mesh,
		plate,
		target,
		rect: { x: 0, y: 0, w: size, h: size },
		show(on) {
			plate.mesh.visible = !!on && !!mode;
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
	};

	return {
		button,
		gauge,
		wire,
		balloon,
		stent,
		log,
		update,
		get mode() {
			return mode;
		},
		get tapMode() {
			return tapMode;
		},
		setMode(m) {
			if (m !== null && !SYMBOL_ORDER.includes(m)) throw new Error(`catheter: unknown mode ${m}`);
			if (m === mode) return;
			stopTap('mode');
			if (interactions.isHolding(target)) interactions.completeHold(target);
			mode = m;
			if (m) {
				const uv = atlas.uv[m];
				plate.material.uniforms.uUv.value.set(uv[0], uv[1], uv[2], uv[3]);
				target.kind = isHoldMode(m) && !tapMode ? 'hold' : 'press';
				interactions.makeInert(target, 0.5);
			}
			plate.mesh.visible = !!m;
			if (gauge) gauge.show(m === 'inflate' || m === 'deflate' || m === 'stent' || m === 'withdraw');
			wasHeld = false;
			refresh();
		},
		setTapMode(on) {
			applyTapMode(on);
		},
		skip(step) {
			if (step === 'wire') {
				wrongClock.cancel();
				wire.stretch = stretchSeconds.length - 1;
				wire.local = 1;
				wire.phase = 'arrived';
				wire.wrongBranch = null;
				wire.wrongDepth = 0;
				emit({ type: 'arrived', skipped: true });
			} else if (step === 'balloon') {
				deflateClock.cancel();
				balloon.ticks = BALLOON.ticks;
				balloon.pressure = 0;
				balloon.phase = 'empty';
				emit({ type: 'balloon-full', skipped: true });
				emit({ type: 'deflated', skipped: true });
			} else if (step === 'stent') {
				withdrawClock.cancel();
				stent.open = 1;
				stent.pressure = 0;
				stent.withdrawT = 1;
				stent.phase = 'withdrawn';
				emit({ type: 'stent-open', skipped: true });
				emit({ type: 'withdrawn', skipped: true });
			}
			stopTap('skip');
			if (interactions.isHolding(target)) interactions.completeHold(target);
			refresh();
		},
		status() {
			return {
				mode,
				tapMode,
				tapRunning,
				usable: usable(),
				plateState: plate.getState(name),
				wire: {
					s: Math.round(wire.s * 1000) / 1000,
					stretch: wire.stretch,
					local: Math.round(wire.local * 1000) / 1000,
					phase: wire.phase,
					fork: wire.fork,
					wrongCount: wire.wrongCount,
					wrongDepth: Math.round(wire.wrongDepth * 100) / 100,
				},
				balloon: { pressure: Math.round(balloon.pressure * 1000) / 1000, ticks: balloon.ticks, phase: balloon.phase },
				stent: { open: Math.round(stent.open * 1000) / 1000, pressure: Math.round(stent.pressure * 1000) / 1000, phase: stent.phase },
				gauge: gauge ? gauge.status() : null,
			};
		},
	};
}

// ── Press targets on a still picture (the artery-picture screen) ────────

/**
 * @param {{ interactions: object, mesh: THREE.Mesh, distance?: number,
 *   targets: Array<{ id: string, x: number, y: number, w: number, h: number }>,
 *   background?: boolean, onPress?: (id: string, source: object) => void }} o
 *   `mesh` is the picture's quad (local XY, normal +Z, facing E); rects in
 *   its local metres (centre). `distance` from E (second shell 1.75 m).
 */
export function createScreenTargets({ interactions, mesh, distance = 1.75, targets, background = false, onPress = () => {} }) {
	const line = spanMetres(0.16, distance);
	const thick = spanMetres(0.32, distance);
	const cyan = new THREE.MeshBasicMaterial({ color: 0x62d6e8, toneMapped: false, fog: false });
	cyan.name = `${mesh.name}_TargetOutlineMaterial`;
	const enabledIds = new Set(targets.map((t) => t.id));
	let enabledAll = true;
	const entries = [];
	const hinted = new Set();
	let tickT = 0;

	function outline(t, w) {
		const g = new THREE.Group();
		const bars = [
			[t.w + w * 2, w, 0, t.h / 2 + w / 2],
			[t.w + w * 2, w, 0, -t.h / 2 - w / 2],
			[w, t.h, -t.w / 2 - w / 2, 0],
			[w, t.h, t.w / 2 + w / 2, 0],
		];
		for (const [bw, bh, x, y] of bars) {
			const m = new THREE.Mesh(new THREE.PlaneGeometry(bw, bh), cyan);
			m.position.set(x, y, 0);
			g.add(m);
		}
		g.position.set(t.x, t.y, 0.003);
		g.visible = false;
		return g;
	}

	function register(t, isBackground) {
		const hover = isBackground ? null : outline(t, line);
		const chosen = isBackground ? null : outline(t, thick);
		if (hover) {
			hover.name = `${mesh.name}_Target_${t.id}_Hover`;
			chosen.name = `${mesh.name}_Target_${t.id}_Mark`;
			mesh.add(hover, chosen);
		}
		let targetMesh = mesh;
		if (isBackground) {
			// A catch-all 1 mm BEHIND the picture: every specific target wins
			// (the nearest hit along the ray wins, UI-65).
			const m = new THREE.Mesh(new THREE.PlaneGeometry(t.w, t.h), new THREE.MeshBasicMaterial({ visible: false, fog: false }));
			m.name = `${mesh.name}_Target_background`;
			m.position.set(t.x, t.y, -0.001);
			mesh.add(m);
			targetMesh = m;
		}
		const entry = { id: t.id, hover, chosen, hovered: false };
		const target = {
			id: `${mesh.name}:${t.id}`,
			mesh: targetMesh,
			rect: isBackground ? { x: 0, y: 0, w: t.w, h: t.h } : { x: t.x, y: t.y, w: t.w, h: t.h },
			enabled: () => enabledAll && enabledIds.has(t.id),
			view: {
				setHover: (on) => {
					entry.hovered = on;
					draw(entry);
				},
			},
			onPress: (source) => onPress(t.id, source),
		};
		entry.target = target;
		interactions.registerTarget(target);
		entries.push(entry);
	}

	function draw(e) {
		if (!e.hover) return;
		const lit = enabledAll && enabledIds.has(e.id);
		const pulse = hinted.has(e.id) ? 0.5 + 0.5 * Math.cos(Math.PI * tickT) > 0.45 : false;
		e.hover.visible = lit && (e.hovered || pulse);
	}

	for (const t of targets) register(t, false);
	if (background) {
		mesh.geometry.computeBoundingBox();
		const b = mesh.geometry.boundingBox;
		enabledIds.add('background');
		register({ id: 'background', x: (b.min.x + b.max.x) / 2, y: (b.min.y + b.max.y) / 2, w: b.max.x - b.min.x, h: b.max.y - b.min.y }, true);
	}

	return {
		targets: entries.map((e) => e.target),
		/** Enable all (true / false) or exactly the listed ids. */
		setEnabled(on) {
			if (Array.isArray(on)) {
				enabledIds.clear();
				for (const id of on) enabledIds.add(id);
				enabledAll = true;
			} else enabledAll = !!on;
			for (const e of entries) draw(e);
		},
		/** Hint 2 of the ladder (UI-86): the outline pulses at 0.5 Hz. */
		setHinted(id, on) {
			if (on) hinted.add(id);
			else hinted.delete(id);
			for (const e of entries) draw(e);
		},
		/** The chosen look (thick outline) on one target, e.g. the block. */
		setChosen(id, on) {
			for (const e of entries) if (e.id === id && e.chosen) e.chosen.visible = !!on;
		},
		tick(t) {
			tickT = t;
			if (hinted.size) for (const e of entries) draw(e);
		},
		/** Angular size of each target from E (RU-11: >= 3 degrees). */
		report() {
			return targets.map((t) => {
				const wDeg = (2 * Math.atan(t.w / 2 / distance) * 180) / Math.PI;
				const hDeg = (2 * Math.atan(t.h / 2 / distance) * 180) / Math.PI;
				return { id: t.id, wDeg: Math.round(wDeg * 10) / 10, hDeg: Math.round(hDeg * 10) / 10, minOk: wDeg >= 3 && hDeg >= 3 };
			});
		},
	};
}
