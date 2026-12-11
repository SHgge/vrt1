/**
 * @file The hands layer's wordless hints (owner: xr-interaction-engineer;
 * T-011, D-056; UI_RULES J.23 ruling 15, UI-86, UI-84, UI-72). Loaded only
 * with `hands=1`, in the lazy chunk `hands` (src/core/hands-world.js).
 *
 * A hand beat has no text to hint with (H0 has none at all), so its two
 * hints are DRAWN, at the thing and at the hand:
 *   level 1   a thin ring at the thing to act on, pulsing slowly (it runs
 *             IN onto a thing to take or to press, OUT from a thing to let
 *             open), with three soft ticks in the hand that should act
 *   level 2   the same, and a GHOST HAND that shows the gesture: closing
 *             round the ball, opening over the ring, pointing at the heart
 *             on its stand and closing (with the line it points along),
 *             pressing its index finger beside the hand that holds the heart
 * Never a word, never a sound of its own (the lesson plays the hint cue),
 * never a completion (UI-77), nothing in a calm state, under a fade or
 * with the layer off (a ride). Hint 3 stays the engine's Skip outline.
 *
 *   const hint = createHandsHint({ layer, scene, renderer, camera, parent,
 *     createGlove, heart, pair });
 *   hint.set(what, level) -> boolean   what: one of HAND_HINT.whats;
 *                                      level 0 (or an unknown `what`) =
 *                                      off; 1; 2
 *   hint.update(delta)                 once per frame after the layer
 *   hint.status() -> object            dev, audits (allocates)
 *   hint.dispose()
 * What is shown follows the state, not the name alone: 'onboard' marks the
 * ball until a hand carries it and the ring after that; 'pinch' and 'open'
 * mark the heart on its stand while no hand holds it ('take'); a hint whose
 * act is already done shows nothing. Slice B's names (src/scenes/
 * hands-rescue.js: 'call'; 'wire', 'push'; 'pump', 'squeeze', 'release',
 * or 'balloon' for all three) show what the module's own `target()` names
 * while the rescue stands at that step: poke the next key (a pointing ghost
 * taps it), take the handle or the inflator (a ghost closes on it), push the
 * handle to the right (a fist slides along the rail), squeeze the trigger,
 * let it go (the index finger beside the holding hand). Slice C's
 * (src/scenes/twin-lab.js): 'chip' marks a chip that lies in the pool while
 * no hand carries one (the layer's own corner marks show the slot then);
 * 'pull' marks the age handle to take, then the pull along the rail.
 *
 * Cost: one ring, two ghost gloves (one drawn at a time) and one line, all
 * built at boot and hidden, all on the halo's program (no new program); no
 * allocation per frame; the ghost's pose is uploaded only when its step
 * changes (the art's glove).
 */
import * as THREE from 'three';

import { HANDS } from './hands.js';
import { WORLD_MIX_UNIFORMS } from './fade.js';
import { getSessionState } from './session-state.js';

export const HAND_HINT = Object.freeze({
	whats: Object.freeze(['onboard', 'take', 'pinch', 'open', 'call', 'wire', 'push', 'balloon', 'pump', 'squeeze', 'release', 'chip', 'pull']),
	/** Slice B: the step each of its names belongs to, and the form of each act it names. */
	rescueStep: Object.freeze({ call: 'call', wire: 'wire', push: 'wire', balloon: 'balloon', pump: 'balloon', squeeze: 'balloon', release: 'balloon' }),
	/** Slice C's grabbables (src/scenes/twin-lab.js). */
	twinHandle: 'Twin_Handle',
	twinChips: Object.freeze(['Twin_Chip_0', 'Twin_Chip_1', 'Twin_Chip_2', 'Twin_Chip_3', 'Twin_Chip_4', 'Twin_Chip_5']),
	rescueForms: Object.freeze({ poke: 'r-poke', take: 'r-take', push: 'r-push', squeeze: 'r-squeeze', open: 'r-open' }),
	/** The tapping ghost draws back this far from a key; the pushing fist
	 *  slides this far along the rail (m). */
	pokeM: 0.04,
	pushM: 0.08,
	color: 0x5fcfe0,
	/** One pulse of the ring (UI-86: <= 1 Hz; UI-84: slow and smooth). */
	ringPeriodS: 1.25,
	/** The ring runs between this factor and 1 x its target's radius. */
	ringFar: 1.6,
	ringOpacity: 0.9,
	/** The ring at the artery's mark on the heart: radius, and its lift
	 *  towards the eye so that it floats in front of the surface (m). With
	 *  the mark turned away the lift grows so that the heart never hides the
	 *  ring: the ring then stands in front of the heart on the line of sight
	 *  to the mark ("it is round here: turn your wrist"). */
	markRadiusM: 0.025,
	markLiftM: 0.012,
	/** Soft ticks with the first pulses of a hint, then none (UI-72: with a
	 *  visible twin; the `near` row's strength and length). */
	ticks: 3,
	tick: Object.freeze({ strength: 0.15, ms: 12 }),
	/** The ring's phase at which its tick is sent (the ring is plain then). */
	tickAt: 0.5,
	/** Level 2: one gesture of the ghost hand (s), its opacity, fade-in (s). */
	gesturePeriodS: 2.5,
	ghostOpacity: 0.5,
	ghostFadeS: 0.4,
	/** The ghost beside a hand that holds something: this far to the back of
	 *  that hand (m), so it never stands in what the palm carries. */
	besideM: 0.085,
	/** The pointing ghost of 'take': this far to its own side of the
	 *  student's working point (hands.comfortPoint; m). */
	pointSideM: 0.12,
	/** The line the pointing ghost points along: width, start in front of
	 *  the hand frame's origin (m). */
	beamWidthM: 0.004,
	beamFromM: 0.1,
});

const H = HAND_HINT;
const _head = new THREE.Vector3();
const _headQ = new THREE.Quaternion();
const _at = new THREE.Vector3();
const _p = new THREE.Vector3();
const _d = new THREE.Vector3();
const _x = new THREE.Vector3();
const _y = new THREE.Vector3();
const _z = new THREE.Vector3();
const _q = new THREE.Quaternion();
const _m = new THREE.Matrix4();
const UP = new THREE.Vector3(0, 1, 0);
const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
/** How closed the ghost's gesture is at phase 0..1: open, closing, closed, opening. */
const closing = (p) => (p < 0.2 ? 0 : p < 0.5 ? smooth((p - 0.2) / 0.3) : p < 0.75 ? 1 : 1 - smooth((p - 0.75) / 0.2));

/**
 * @param {{ layer: object, scene: THREE.Object3D, renderer: object,
 *   camera: THREE.Camera, parent: THREE.Object3D,
 *   createGlove: (side: string, o?: object) => object, heart?: object | null,
 *   pair?: () => (object | null), rescue?: object | null, twin?: object | null }} o
 *   layer: src/core/hands.js; parent: a still seat-frame object (the
 *   layer's points are in its frame); heart: slice A (src/core/hands-heart.js);
 *   pair: the onboarding pair in force, or null; rescue: slice B ({ active,
 *   step, target() }: src/core/hands-world.js); twin: slice C ({ active,
 *   phase, pullAllowed }: src/scenes/twin-lab.js)
 */
export function createHandsHint({ layer, scene, renderer, camera, parent, createGlove, heart = null, pair = () => null, rescue = null, twin = null }) {
	const ringMat = new THREE.MeshBasicMaterial({ color: H.color, transparent: true, opacity: 0, depthWrite: false, fog: false, toneMapped: false });
	ringMat.name = 'Hands_Hint_RingMaterial';
	const ring = new THREE.Mesh(new THREE.RingGeometry(0.92, 1, 48), ringMat);
	ring.name = 'Hands_Hint_Ring';
	ring.visible = false;
	ring.frustumCulled = false;
	scene.add(ring);

	const ghostMat = new THREE.MeshBasicMaterial({ color: H.color, transparent: true, opacity: 0, depthWrite: false, fog: false, toneMapped: false });
	ghostMat.name = 'Hands_Hint_GhostMaterial';
	/** A ghost glove inside a holder whose frame IS the hand frame (-Z to
	 *  the fingertips, +Y to the thumb side). */
	function makeGhost(side) {
		const glove = createGlove(side, { material: ghostMat });
		const name = `Hands_Hint_Ghost_${side === 'left' ? 'Left' : 'Right'}`;
		glove.group.name = name;
		if (glove.mesh) glove.mesh.name = `${name}_Glove`;
		const holder = new THREE.Group();
		holder.name = `${name}_Holder`;
		holder.visible = false;
		const frame = glove.pose || glove.group;
		/** The hand frame in the grip space (the real glove's own). */
		const framePos = frame === glove.group ? new THREE.Vector3() : frame.position.clone();
		const frameQuat = frame === glove.group ? new THREE.Quaternion() : frame.quaternion.clone();
		glove.group.quaternion.copy(frameQuat).invert();
		glove.group.position.copy(framePos).negate().applyQuaternion(glove.group.quaternion);
		holder.add(glove.group);
		scene.add(holder);
		holder.updateMatrixWorld(true);
		// The palm's point in the hand frame, and the pointing fingertip's.
		const palm = holder.worldToLocal(glove.palm.getWorldPosition(new THREE.Vector3()));
		if (glove.setPose) glove.setPose(1, 0);
		holder.updateMatrixWorld(true);
		const tip = holder.worldToLocal(glove.tip.getWorldPosition(new THREE.Vector3()));
		return { side, sx: side === 'left' ? -1 : 1, glove, holder, framePos, frameQuat, palm, tip };
	}
	const ghosts = { left: makeGhost('left'), right: makeGhost('right') };
	const beamGeo = new THREE.PlaneGeometry(1, 1);
	beamGeo.rotateX(-Math.PI / 2);
	const beam = new THREE.Mesh(beamGeo, ghostMat);
	beam.name = 'Hands_Hint_Beam';
	beam.visible = false;
	beam.frustumCulled = false;
	scene.add(beam);

	let what = null;
	let level = 0;
	/** Seconds of the hint in force (frozen while it cannot be shown). */
	let t = 0;
	let ticksLeft = 0;
	let lastCycle = -1;
	let ticked = false;
	let ghostT = 0;
	/** What the last frame drew (dev). */
	const shown = { form: null, ring: false, mode: null, ghost: null, where: null, radius: 0, tickHand: null };
	const counts = { sets: 0, ticks: 0, cycles: 0 };

	function hideGhosts() {
		ghosts.left.holder.visible = false;
		ghosts.right.holder.visible = false;
		beam.visible = false;
		shown.ghost = null;
		shown.where = null;
	}
	function hideAll() {
		ring.visible = false;
		shown.ring = false;
		shown.form = null;
		shown.mode = null;
		hideGhosts();
	}

	/** The hand of the student's first grab, if it is tracked. */
	function firstHand() {
		const first = layer.reach().first.hand;
		return first && layer.squeeze(first).tracked ? first : null;
	}
	/** The side the ghost is drawn for when no hand holds anything: the
	 *  first grab's hand, else a tracked one. */
	function freeSide() {
		const first = firstHand();
		if (first) return first;
		if (layer.squeeze('right').tracked) return 'right';
		return layer.squeeze('left').tracked ? 'left' : null;
	}
	function posed(g, grip, pinch) {
		if (g.glove.setPose) g.glove.setPose(grip, pinch);
		else {
			g.glove.setGrip(grip);
			g.glove.setPinch(pinch);
		}
	}

	function drawRing(point, radius, mode, lift) {
		const phase = (t / H.ringPeriodS) % 1;
		// IN: from far onto the target; OUT: from the target outwards.
		const k = mode === 'out' ? 1 + (H.ringFar - 1) * smooth(phase) : H.ringFar - (H.ringFar - 1) * smooth(phase);
		ring.position.copy(point);
		if (lift) ring.position.addScaledVector(_d.copy(_head).sub(point).normalize(), lift);
		ring.quaternion.copy(_headQ);
		ring.scale.setScalar(radius * k);
		ringMat.opacity = H.ringOpacity * Math.sin(Math.PI * phase);
		ring.visible = true;
		shown.ring = true;
		shown.mode = mode;
		shown.radius = radius;
	}

	/** The ghost of `side` drawn with its hand frame at `pos` / `quat` under
	 *  `space`; `c` 0..1 = how far the gesture is. */
	function drawGhost(side, space, pos, quat, gesture, c) {
		const g = ghosts[side];
		const other = ghosts[side === 'left' ? 'right' : 'left'];
		other.holder.visible = false;
		if (g.holder.parent !== space) space.add(g.holder);
		g.holder.position.copy(pos);
		g.holder.quaternion.copy(quat);
		if (gesture === 'press') posed(g, 1, c);
		else if (gesture === 'unpress') posed(g, 1, 1 - c);
		else if (gesture === 'release') posed(g, 1 - c, 1 - c);
		else if (gesture === 'point') posed(g, 1, 0);
		else if (gesture === 'fist') posed(g, 1, 1);
		else posed(g, c, c);
		g.holder.visible = true;
		shown.ghost = side;
		return g;
	}

	function update(delta) {
		const state = getSessionState();
		const presenting = renderer.xr.isPresenting;
		const live = !!what && layer.enabled && !state.calm && (state.visibility === 'visible' || !presenting) && WORLD_MIX_UNIFORMS.uWorldFade.value < 0.02 && WORLD_MIX_UNIFORMS.uCalmGlass.value < 0.02;
		if (!live) {
			if (shown.ring || shown.ghost) hideAll();
			return;
		}
		const cam = presenting ? renderer.xr.getCamera() : camera;
		cam.getWorldPosition(_head);
		cam.getWorldQuaternion(_headQ);

		// ── What to mark, from the state ──
		let form = null;
		let mode = 'in';
		let radius = 0;
		let lift = 0;
		/** The hand the ghost is drawn for; the hand(s) that get the tick. */
		let actor = null;
		let tickHand = 'both';
		let holder = null;
		if (what === 'onboard') {
			const pr = pair();
			const ball = pr && pr.live && !pr.done ? layer.getGrabbable('Onboard_Ball') : null;
			if (ball) {
				holder = ball.state === 'held' ? ball.hand : null;
				if (holder) {
					form = 'ring';
					pr.ring.getWorldPosition(_at);
					radius = 0.075;
					actor = tickHand = holder;
				} else if (ball.state === 'idle' || ball.state === 'float') {
					form = 'ball';
					_at.copy(ball.point);
					radius = ball.radius * ball.k + HANDS.haloGapM;
					actor = freeSide();
					tickHand = firstHand() || 'both';
				}
			}
		} else if (what === 'chip' || what === 'pull') {
			// Slice C: a chip in the pool to take; the age handle to take, then to pull.
			let g = null;
			if (twin && twin.active && what === 'pull') g = twin.pullAllowed && twin.phase !== 'settle' && twin.phase !== 'reset' ? layer.getGrabbable(H.twinHandle) : null;
			else if (twin && twin.active && (twin.phase === 'setup' || twin.phase === 'result')) {
				for (let i = 0; i < H.twinChips.length; i++) {
					const c = layer.getGrabbable(H.twinChips[i]);
					if (!c) continue;
					// A chip is carried: the layer's own corner marks show its slot.
					if (c.state === 'held' || c.state === 'pull') {
						g = null;
						break;
					}
					if (!g && !c.zone && c.state === 'idle') g = c;
				}
			}
			if (g) {
				holder = g.state === 'held' ? g.hand : null;
				form = holder ? 'r-push' : 'r-take';
				_at.copy(g.point);
				radius = g.radius * g.k + HANDS.haloGapM;
				actor = holder || freeSide();
				tickHand = holder || firstHand() || 'both';
			}
		} else if (H.rescueStep[what]) {
			// Slice B: the act its step waits for (the module's own `target()`).
			const a = rescue && rescue.active && rescue.step === H.rescueStep[what] ? rescue.target() : null;
			if (a && a.object) {
				form = H.rescueForms[a.what] || null;
				a.object.getWorldPosition(_at);
				radius = a.radius + (a.what === 'poke' ? 0.008 : HANDS.haloGapM);
				if (a.what === 'open') mode = 'out';
				holder = a.hand;
				actor = holder || freeSide();
				tickHand = holder || firstHand() || 'both';
			}
		} else if (heart && heart.active) {
			const g = layer.getGrabbable(heart.id);
			holder = heart.held;
			if (g && !holder) {
				if (g.state === 'idle' || g.state === 'float') {
					form = 'take';
					_at.copy(g.point);
					radius = g.radius * g.k + HANDS.haloGapM;
					actor = freeSide();
					tickHand = firstHand() || 'both';
				}
			} else if (g && ((what === 'pinch' && !heart.shutNow) || (what === 'open' && heart.shutNow))) {
				form = what;
				mode = what === 'open' ? 'out' : 'in';
				const mesh = heart.copy.mesh;
				const u = heart.copy.material.uniforms.uLocator.value;
				mesh.updateWorldMatrix(true, false);
				_at.set(u.x, u.y, u.z).applyMatrix4(mesh.matrixWorld);
				radius = H.markRadiusM;
				// In front of the heart's surface, however the wrist is turned.
				_d.copy(_head).sub(_at).normalize();
				_p.copy(_at).sub(g.point);
				lift = H.markLiftM + Math.max(0, _p.length() - _p.dot(_d));
				actor = tickHand = holder;
			}
		}
		if (!form) {
			if (shown.ring || shown.ghost) hideAll();
			return;
		}
		if (form !== shown.form) {
			// A new thing to mark: its pulse and its gesture start at their beginning.
			shown.form = form;
			t = 0;
			ghostT = 0;
			lastCycle = -1;
			ticked = false;
		}
		t += delta;
		ghostT += delta;

		drawRing(_at, radius, mode, lift);
		// One soft tick per pulse for the first pulses, in the hand that should act.
		const cycle = Math.floor(t / H.ringPeriodS);
		if (cycle !== lastCycle) {
			lastCycle = cycle;
			ticked = false;
			counts.cycles++;
		}
		shown.tickHand = tickHand;
		if (!ticked && ticksLeft > 0 && (t / H.ringPeriodS) % 1 >= H.tickAt) {
			ticked = true;
			ticksLeft--;
			if (layer.pulse(tickHand, H.tick.strength, H.tick.ms)) counts.ticks++;
		}

		// ── Level 2: the ghost hand shows the gesture ──
		if (level < 2 || !actor) {
			if (shown.ghost) hideGhosts();
			return;
		}
		ghostMat.opacity = H.ghostOpacity * smooth(ghostT / H.ghostFadeS);
		beam.visible = false;
		const c = closing((ghostT / H.gesturePeriodS) % 1);
		if (form === 'pinch' || form === 'open' || form === 'r-squeeze' || form === 'r-open') {
			// Beside the hand that holds the thing, on the back of that hand.
			const grip = layer.gripOf(actor);
			if (!grip) {
				hideGhosts();
				return;
			}
			const g = ghosts[actor];
			_p.set(g.sx * H.besideM, 0, 0).applyQuaternion(g.frameQuat).add(g.framePos);
			drawGhost(actor, grip, _p, g.frameQuat, form === 'r-open' ? 'unpress' : 'press', c);
			shown.where = 'hand';
			return;
		}
		const g = ghosts[actor];
		if (form === 'r-poke') {
			// A pointing hand that comes down on the key from the student's
			// side and draws back: the fingertip meets the key's face.
			_z.copy(_head).sub(_at);
			_z.y = 0;
			if (_z.lengthSq() < 1e-6) _z.set(0, 0, 1);
			_z.normalize().multiplyScalar(0.18);
			_z.y = 0.1;
			_z.normalize();
			_x.crossVectors(UP, _z).normalize();
			_y.crossVectors(_z, _x);
			_q.setFromRotationMatrix(_m.makeBasis(_x, _y, _z));
			_p.copy(g.tip).applyQuaternion(_q).negate().add(_at).addScaledVector(_z, H.pokeM * (1 - c));
			drawGhost(actor, scene, _p, _q, 'point', c);
			shown.where = form;
			return;
		}
		if (form === 'take') {
			// At the student's own working point, pointing at the heart.
			layer.comfortPoint(_p, g.sx * H.pointSideM);
			parent.updateWorldMatrix(true, false);
			_p.applyMatrix4(parent.matrixWorld);
			_z.copy(_p).sub(_at).normalize();
			_x.crossVectors(UP, _z).normalize();
			_y.crossVectors(_z, _x);
			_q.setFromRotationMatrix(_m.makeBasis(_x, _y, _z));
			drawGhost(actor, scene, _p, _q, 'grab', c);
			// The line it points along, to the ring round the heart.
			const from = H.beamFromM;
			const len = _p.distanceTo(_at) - radius - from;
			if (len > 0.02) {
				beam.position.copy(_p).addScaledVector(_z, -(from + len / 2));
				_y.copy(_head).sub(beam.position);
				_x.crossVectors(_y, _z).normalize();
				_y.crossVectors(_z, _x);
				beam.quaternion.setFromRotationMatrix(_m.makeBasis(_x, _y, _z));
				beam.scale.set(H.beamWidthM, 1, len);
				beam.visible = true;
			}
			shown.where = 'point';
			return;
		}
		// The ball, or the ring it goes into: the ghost's palm on it, the
		// fingers away from the student, the thumb up.
		_z.copy(_head).sub(_at);
		_z.y = 0;
		if (_z.lengthSq() < 1e-6) _z.set(0, 0, 1);
		_z.normalize();
		_x.crossVectors(UP, _z).normalize();
		_q.setFromRotationMatrix(_m.makeBasis(_x, UP, _z));
		_p.copy(g.palm).applyQuaternion(_q).negate().add(_at);
		if (form === 'r-push') {
			// A fist on the handle that slides to the student's right and back.
			parent.updateWorldMatrix(true, false);
			_p.addScaledVector(_x.set(1, 0, 0).transformDirection(parent.matrixWorld), H.pushM * c);
		}
		drawGhost(actor, scene, _p, _q, form === 'ring' ? 'release' : form === 'r-push' ? 'fist' : 'grab', c);
		shown.where = form;
	}

	return {
		/** Hint `level` (1 | 2) for `what`; 0 or an unknown `what` = off. */
		set(w, l) {
			const lv = l >= 2 ? 2 : l >= 1 ? 1 : 0;
			const known = H.whats.indexOf(w) >= 0;
			if (!known || lv === 0) {
				what = null;
				level = 0;
				ticksLeft = 0;
				hideAll();
				return known;
			}
			if (w !== what || lv !== level) {
				// A new hint, or its next level: the ticks are offered again.
				ticksLeft = H.ticks;
				if (w !== what) shown.form = null;
				if (lv === 2 && level < 2) ghostT = 0;
				counts.sets++;
			}
			what = w;
			level = lv;
			return true;
		},
		update,
		get what() {
			return what;
		},
		get level() {
			return level;
		},
		status() {
			const g = shown.ghost ? ghosts[shown.ghost] : null;
			return {
				what,
				level,
				form: shown.form,
				ring: ring.visible ? { mode: shown.mode, radius: Math.round(shown.radius * 1000) / 1000, scale: Math.round(ring.scale.x * 1000) / 1000, opacity: Math.round(ringMat.opacity * 100) / 100, at: ring.position.toArray().map((v) => Math.round(v * 1000) / 1000) } : null,
				ghost: g ? { side: g.side, where: shown.where, parent: g.holder.parent ? g.holder.parent.name || g.holder.parent.type : null, opacity: Math.round(ghostMat.opacity * 100) / 100, beam: beam.visible } : null,
				tickHand: shown.tickHand,
				ticksLeft,
				periodS: H.ringPeriodS,
				counts: { ...counts },
			};
		},
		dispose() {
			hideAll();
			for (const side of ['left', 'right']) {
				const g = ghosts[side];
				if (g.holder.parent) g.holder.parent.remove(g.holder);
				if (g.glove.mesh) g.glove.mesh.geometry.dispose();
			}
			scene.remove(ring);
			scene.remove(beam);
			ring.geometry.dispose();
			beamGeo.dispose();
			ringMat.dispose();
			ghostMat.dispose();
		},
	};
}
