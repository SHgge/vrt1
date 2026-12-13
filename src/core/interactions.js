/**
 * @file Aim - press - hold input for both controllers and the mouse
 * (owner: xr-interaction-engineer).
 *
 * The whole input vocabulary of UI_RULES part E, in one place:
 *   - Aim: the target ray of EITHER controller, or the mouse pointer. Each
 *     ray hovers its own target (two can be lit at once, UI-65); the
 *     NEAREST hit along a ray wins. Hover has hysteresis: it begins inside
 *     the target's rectangle and ends outside the rectangle grown by 0.5
 *     degree (UI-62). Hover feedback: the target's outline, and a 0.2 /
 *     15 ms pulse in the hovering hand, at most 4 per second (UI-66).
 *   - Press: latched on the target hovered at trigger-DOWN (`selectstart`
 *     or the left mouse button), fires at trigger-UP if the ray is still
 *     on it or within 1.5 degrees (UI-61). Only one press or hold is
 *     active at a time; the other hand can hover but its trigger is
 *     ignored (UI-65). A trigger that was already down never presses a
 *     target that appeared later (presses latch only on a new down), and a
 *     target can be made inert for a moment (`makeInert`, UI-61).
 *   - Hold: starts like a press; from then on only the trigger matters (the
 *     ray may wander); a release shorter than 0.3 s is not a release
 *     (UI-67); progress is reported every frame for drawing as geometry; a
 *     calm state or a hidden session ends a hold as a release.
 *   - Calm press: any face button (gamepad buttons 4 and 5: A / B / X / Y)
 *     of either controller, on button-down, or the Space key: ENTERS the
 *     calm view only (UI-21; session-state.js decides).
 *   Ignored (E.1): grip (button 1), thumbstick (3 and its axes), thumbrest
 *   (6), menu (7), hands (an input source with `hand` or without a
 *   gamepad gets no ray and cannot press, UI-74), dwell, gaze.
 *
 * Rays (UI-64): a band of geometry 4 mm wide, depth-tested (hidden behind
 * nearer geometry, never drawn over it), ending on the target it points
 * at with a cursor disc (0.6 degree); pointing at nothing it is 2.0 m
 * long and fades over its last 0.5 m; hidden when its controller is not
 * tracked. Only targets stop a ray; cockpit parts never block a press.
 *
 * Three kinds of things can be registered:
 *   registerTarget(target)  plate targets (src/core/target-plate.js and
 *                           any flat quad), see `Target` below
 *   registerPanel(handle)   the shell's UV panels (src/ui/panel.js:
 *                           `handle.panel.mesh`, `panel.hitTest(u, v)`,
 *                           `handle.setHover(id)`, `button.onClick(c)`)
 *   registerScan(scan)      the aim cone of UI-63 (world objects smaller
 *                           than a target: cells), see `Scan` below
 *
 * Scan (UI-63): while an enabled scan is registered, a ray that hits no
 * plate target and no panel BUTTON is "on the scan", in every direction
 * the student can turn (no catch geometry). A panel hit where no button is
 * (a caption, the text of a full panel) does NOT stop a scan ray: the ray
 * from a hand at 1.0 m to a cell straight ahead crosses the caption, while
 * the eye sees the cell above it. Plate targets and panel buttons under
 * the ray win over the scan. The scene's `pick(origin, dir)` returns the
 * candidate in the cone (nearest to the ray axis, 3 degrees, 0.75-10 m,
 * slower than 20 deg/s: the scene knows its objects); it runs for one
 * pointer per frame, each pointer every `everyFrames` frames. A candidate
 * is kept at least `keepS` (0.3 s) before another one (or none) replaces
 * it, so the outline does not flicker. The press latches at trigger-down
 * on the scan and fires at trigger-up with the pointer's candidate (or a
 * fresh pick), or `onMiss` when the cone holds nothing; a ray that moved
 * onto a button or target before the release fires nothing (UI-61).
 * The ray on a candidate ends at it (no cursor disc: the scene's outline
 * is the cursor); with no candidate it is the free 2.0 m ray. Each ray has
 * its own candidate and a press scans the pressing ray's; the ONE outline
 * (`onCandidate`) and the hover pulse follow the hand that is aiming: the
 * pressing one, else the one whose ray turned last (an idle hand in the
 * lap whose cone cells drift through takes neither).
 *
 * The system is one per page: `new InteractionSystem(...)` a second time
 * for the same renderer returns a NEW object that forwards to the first
 * (`getInteractionSystem()` gives the first), so src/index.js and a dev
 * scene share one set of rays and listeners. `update()` runs at most once
 * per rendered frame, whoever calls it.
 *
 * The hands layer (`hands=1`, D-056, UI_RULES J.23; src/core/hands.js) may
 * SUPPRESS a controller's pointer while that hand is beside a grabbable,
 * pulls or holds one: `setPointerSuppressed(controller, mode)`. A suppressed
 * pointer (`true`) has no ray, hovers nothing and its trigger presses
 * nothing; with mode `'trigger'` (the hand aims at something it can pull)
 * the ray and the hover stay and only the trigger is withheld. Its
 * face buttons still enter the calm view (UI-21) and it still counts as a
 * tracked controller (UI-23). `getPointer(controller)` gives the pointer
 * record (read only) and `isPointerBusy(controller)` says whether that
 * hand owns the running press or hold. Nothing else in this file knows of
 * hands; without the layer no pointer is ever suppressed.
 *
 * @typedef {{
 *   id: string,
 *   mesh: THREE.Mesh,                    // flat, local XY plane, normal +Z
 *   rect?: { x: number, y: number, w: number, h: number }, // local metres (centre)
 *   kind?: 'press' | 'hold',
 *   holdSeconds?: number,
 *   activeInCalm?: boolean,              // usable in a calm state (bar, calm panel)
 *   pressHaptic?: boolean,               // false: the target sends its own pulse
 *   enabled?: boolean | (() => boolean),
 *   onHover?: (on: boolean, source: object) => void,
 *   onPress?: (source: object) => void,
 *   onHoldProgress?: (progress: number, source: object) => void,
 *   onHoldEnd?: (completed: boolean, source: object) => void,
 *   throughPanels?: boolean,             // a world target seen above the caption:
 *                                        // a panel hit where no button is does not
 *                                        // stop the ray to it (as for a scan, UI-63)
 *   holdHapticLevel?: (progress: number) => number, // 0..1 for the "hold
 *                                        // running" ramp (default: the hold's
 *                                        // own progress); a hold-to-fill gives
 *                                        // its fill level (Scene 4 balloon)
 *   view?: { setHover?: (on: boolean) => void, setPressed?: (on: boolean) => void,
 *            setProgress?: (p: number) => void },
 * }} Target
 * A `source` is `{ kind: 'controller' | 'mouse', hand: 'left' | 'right' |
 * 'mouse', controller: THREE.Object3D | null }`.
 *
 * @typedef {{
 *   id: string,
 *   pick: (origin: THREE.Vector3, dir: THREE.Vector3) => (object | null),
 *                                        // scratch vectors: read, never keep
 *   same?: (a: object, b: object) => boolean, // same candidate (default:
 *                                        // a === b, or equal `group` and `index`)
 *   distanceOf?: (c: object) => number,  // ray length on a candidate (default c.dist)
 *   enabled?: boolean | (() => boolean),
 *   activeInCalm?: boolean,
 *   everyFrames?: number,                // default 3
 *   keepS?: number,                      // default 0.3 (UI-63)
 *   pressHaptic?: boolean,               // default true
 *   onCandidate?: (c: object | null, source: object | null) => void,
 *                                        // the shown candidate changed
 *   onPress?: (c: object, source: object) => void,
 *   onMiss?: (source: object) => void,
 * }} Scan
 * Pointer fields for drivers and the scene: `pointer.scan` (the scan the
 * ray is on, or null), `pointer.scanCandidate`.
 */
import * as THREE from 'three';

import { getSessionState, requestCalm, subscribeSessionState } from './session-state.js';
import { haptic } from './haptics.js';

/** UI-64: free ray length, fade length, band width, cursor size. */
const RAY_LENGTH = 2.0;
const RAY_FADE = 0.5;
const RAY_WIDTH = 0.004;
const CURSOR_DEG = 0.6;
/** UI-62 hover slop, UI-61 release slop, UI-67 grace. */
const HOVER_SLOP_DEG = 0.5;
const RELEASE_SLOP_DEG = 1.5;
const HOLD_GRACE_S = 0.3;
/** UI-21: face buttons. */
const FACE_BUTTONS = [4, 5];
/** A synthetic `click` without a pointerdown within this time is a press. */
const CLICK_PAIR_MS = 600;
/** UI-63: candidate kept >= 0.3 s; the cone query every 3rd frame. */
const SCAN_KEEP_S = 0.3;
const SCAN_EVERY_FRAMES = 3;
/** A ray that turned more than 1 degree is "aiming" (outline owner). */
const SCAN_MOVE_COS = Math.cos(Math.PI / 180);

const DEG = Math.PI / 180;
const RAY_COLOR = new THREE.Color(0x62d6e8);

let firstSystem = null;

/** The page's one interaction system (or null before it exists). */
export function getInteractionSystem() {
	return firstSystem;
}

function isEffectivelyVisible(obj) {
	for (let o = obj; o; o = o.parent) if (!o.visible) return false;
	return true;
}

/** Per-pointer scan state (UI-63); `slot` staggers the cone queries. */
function scanFields(slot) {
	return {
		scan: null,
		scanCandidate: null,
		scanSince: 0,
		scanDue: false,
		scanSlot: slot,
		scanOrigin: new THREE.Vector3(),
		scanDir: new THREE.Vector3(0, 0, -1),
		scanAnchor: new THREE.Vector3(0, 0, -1),
		scanMovedAt: -1,
	};
}

function isEnabled(target) {
	const e = target.enabled;
	return e === undefined ? true : typeof e === 'function' ? !!e() : !!e;
}

function makeRayMaterial() {
	return new THREE.ShaderMaterial({
		name: 'UI_RayMaterial',
		fog: false,
		transparent: true,
		depthTest: true,
		depthWrite: false,
		toneMapped: false,
		uniforms: {
			uColor: { value: RAY_COLOR.clone() },
			uLength: { value: RAY_LENGTH },
			uFade: { value: 1 },
		},
		vertexShader: /* glsl */ `
			varying float vDist;
			uniform float uLength;
			void main() {
				vDist = -position.z * uLength;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}
		`,
		fragmentShader: /* glsl */ `
			varying float vDist;
			uniform vec3 uColor;
			uniform float uLength;
			uniform float uFade;
			void main() {
				float a = 1.0 - uFade * smoothstep( uLength - ${RAY_FADE.toFixed(2)}, uLength, vDist );
				gl_FragColor = vec4( uColor, 0.9 * a );
				#include <colorspace_fragment>
			}
		`,
	});
}

export class InteractionSystem {
	/**
	 * @param {{
	 *   renderer: THREE.WebGLRenderer,
	 *   camera:   THREE.Camera,
	 *   scene:    THREE.Scene,
	 *   container: HTMLElement,
	 * }} options
	 */
	constructor({ renderer, camera, scene, container }) {
		if (firstSystem && firstSystem.renderer === renderer) {
			this._forward = firstSystem;
			return;
		}
		firstSystem = this;
		this.renderer = renderer;
		this.camera = camera;
		this.scene = scene;
		this.container = container;

		/** Calm press handler (face button, Space). Returns true if it acted. */
		this.onCalmPress = (cause) => requestCalm(cause);

		this.targets = [];
		this.panels = [];
		this.scans = [];
		this._scanFrame = 0;
		this._shownScan = null;
		this._shownCandidate = null;
		this.stats = {
			presses: 0,
			missed: 0,
			holdsCompleted: 0,
			calmPresses: 0,
			ignoredCalmPresses: 0,
			scans: 0,
			scanMisses: 0,
		};
		this._lastRenderFrame = -1;
		this._lastNow = performance.now() / 1000;
		this._raycaster = new THREE.Raycaster();
		this._hits = [];
		this._origin = new THREE.Vector3();
		this._dir = new THREE.Vector3();
		this._lo = new THREE.Vector3();
		this._ld = new THREE.Vector3();
		this._inv = new THREE.Matrix4();
		this._q = new THREE.Quaternion();
		this._mouseNdc = new THREE.Vector2();
		this._mouseIn = false;

		/** Pointers: two controllers and the mouse. */
		this.pointers = [0, 1].map((i) => this._makeControllerPointer(i));
		this.mouse = {
			kind: 'mouse',
			source: { kind: 'mouse', hand: 'mouse', controller: null },
			active: false,
			hover: null,
			hoverPanel: null,
			hoverPanelId: null,
			hitDist: Infinity,
			hitPoint: new THREE.Vector3(),
			...scanFields(2),
		};
		/** Every pointer, for loops without allocation. */
		this._allPointers = [...this.pointers, this.mouse];
		/** The one active press or hold (UI-61, UI-65). */
		this.active = null;
		this._lastMouseDownMs = -Infinity;

		this._bindMouse();
		this._onSessionEnd = () => {
			this._cancelActive('session-end');
			for (const p of this.pointers) this._setHover(p, null);
			this._setHover(this.mouse, null);
			for (const h of this.panels) this._applyPanelHover(h, null);
		};
		renderer.xr.addEventListener('sessionend', this._onSessionEnd);
		this._unsubscribe = subscribeSessionState((s, prev) => {
			if ((s.calm && !prev.calm) || (s.visibility !== 'visible' && prev.visibility === 'visible'))
				this._cancelActive(s.calm ? 'calm' : 'hidden');
		});
	}

	// ── Registration ────────────────────────────────────────────────────

	/** Adds a plate target (see the typedef). Idempotent. */
	registerTarget(target) {
		if (this._forward) return this._forward.registerTarget(target);
		if (!target || !target.mesh || this.targets.includes(target)) return target;
		if (!target.rect) {
			const g = target.mesh.geometry;
			g.computeBoundingBox();
			const b = g.boundingBox;
			target.rect = {
				x: (b.min.x + b.max.x) / 2,
				y: (b.min.y + b.max.y) / 2,
				w: b.max.x - b.min.x,
				h: b.max.y - b.min.y,
			};
		}
		target._inertUntil = 0;
		target._hoverCount = 0;
		this.targets.push(target);
		return target;
	}

	unregisterTarget(target) {
		if (this._forward) return this._forward.unregisterTarget(target);
		const i = this.targets.indexOf(target);
		if (i < 0) return;
		for (const p of this._allPointers) if (p.hover === target) this._setHover(p, null);
		if (this.active && this.active.target === target) this._cancelActive('unregistered');
		this.targets.splice(i, 1);
	}

	/**
	 * Ends the running hold on `target` as COMPLETED (a hold-to-run whose
	 * own model has finished before `holdSeconds`: a wire at the fork, a
	 * balloon with its three ticks). Same effects as a hold that ran out:
	 * the press look ends, the double pulse "hold complete" (haptic table),
	 * `onHoldEnd(true)`. The trigger is still down: nothing else is pressed
	 * until a new trigger-down. Returns false if `target` is not holding.
	 */
	completeHold(target) {
		if (this._forward) return this._forward.completeHold(target);
		const a = this.active;
		if (!a || a.kind !== 'hold' || a.target !== target) return false;
		this.active = null;
		this.stats.holdsCompleted++;
		if (target.view && target.view.setPressed) target.view.setPressed(false);
		if (a.pointer.kind === 'controller') haptic('complete', a.pointer.controller);
		if (target.onHoldEnd) target.onHoldEnd(true, a.pointer.source);
		return true;
	}

	/** True while `target` holds (the trigger down or inside the grace). */
	isHolding(target) {
		if (this._forward) return this._forward.isHolding(target);
		return !!(this.active && this.active.kind === 'hold' && this.active.target === target);
	}

	/** UI-61: a target that just appeared is inert for a moment. */
	makeInert(target, seconds = 0.5) {
		target._inertUntil = performance.now() / 1000 + seconds;
	}

	/** Adds a UV panel handle (src/ui/panel.js). Idempotent. */
	registerPanel(handle) {
		if (this._forward) return this._forward.registerPanel(handle);
		if (!handle || !handle.panel || this.panels.includes(handle)) return;
		handle._lastHover = null;
		this.panels.push(handle);
	}

	unregisterPanel(handle) {
		if (this._forward) return this._forward.unregisterPanel(handle);
		const i = this.panels.indexOf(handle);
		if (i < 0) return;
		if (handle.setHover) handle.setHover(null);
		this.panels.splice(i, 1);
	}

	/**
	 * Adds an aim-cone scan (see the `Scan` typedef). Idempotent. The first
	 * enabled one of the registered scans is the one in force.
	 */
	registerScan(scan) {
		if (this._forward) return this._forward.registerScan(scan);
		if (!scan || typeof scan.pick !== 'function' || this.scans.includes(scan)) return scan;
		this.scans.push(scan);
		return scan;
	}

	unregisterScan(scan) {
		if (this._forward) return this._forward.unregisterScan(scan);
		const i = this.scans.indexOf(scan);
		if (i < 0) return;
		for (const p of this._allPointers) if (p.scan === scan) this._leaveScan(p);
		if (this.active && this.active.scan === scan) this.active = null;
		if (this._shownScan === scan) this._showCandidate(null, null, null);
		this.scans.splice(i, 1);
	}

	/** The scan in force (first enabled and usable), or null. */
	_scanInForce() {
		for (let i = 0; i < this.scans.length; i++) {
			const s = this.scans[i];
			if (!isEnabled(s)) continue;
			if (getSessionState().calm && !s.activeInCalm) continue;
			if (getSessionState().visibility !== 'visible' && this.renderer.xr.isPresenting) continue;
			return s;
		}
		return null;
	}

	/** Tracked controllers that can aim (not hands). */
	trackedControllerCount() {
		if (this._forward) return this._forward.trackedControllerCount();
		let n = 0;
		for (const p of this.pointers) if (p.tracked) n++;
		return n;
	}

	/** The pointer record of a controller's ray space (read only), or null. */
	getPointer(controller) {
		if (this._forward) return this._forward.getPointer(controller);
		for (let i = 0; i < this.pointers.length; i++) if (this.pointers[i].controller === controller) return this.pointers[i];
		return null;
	}

	/** True while this controller owns the running press, hold or scan press. */
	isPointerBusy(controller) {
		if (this._forward) return this._forward.isPointerBusy(controller);
		return !!(this.active && this.active.pointer.controller === controller);
	}

	/**
	 * Hands layer only (UI_RULES J.23). `mode` true: this controller has no
	 * ray and its trigger presses nothing (the hand is beside a grabbable,
	 * pulls or holds one). `'trigger'`: the ray and the hover stay, only the
	 * trigger is withheld (the hand aims at something it can pull). false:
	 * as always. Refused while that pointer owns a press or hold. Returns
	 * the state in force: 0 off, 1 suppressed, 2 trigger only.
	 */
	setPointerSuppressed(controller, mode) {
		if (this._forward) return this._forward.setPointerSuppressed(controller, mode);
		const p = this.getPointer(controller);
		if (!p) return 0;
		if (mode && this.active && this.active.pointer === p) return p.suppressed;
		p.suppressed = mode === 'trigger' ? 2 : mode ? 1 : 0;
		return p.suppressed;
	}

	getStats() {
		if (this._forward) return this._forward.getStats();
		return { ...this.stats };
	}

	// ── Controllers ─────────────────────────────────────────────────────

	_makeControllerPointer(i) {
		const controller = this.renderer.xr.getController(i);
		const geometry = new THREE.CylinderGeometry(RAY_WIDTH / 2, RAY_WIDTH / 2, 1, 6, 1, true);
		geometry.rotateX(-Math.PI / 2);
		geometry.translate(0, 0, -0.5);
		const material = makeRayMaterial();
		const ray = new THREE.Mesh(geometry, material);
		ray.name = `Pointer_Ray_${i}`;
		ray.frustumCulled = false;
		ray.scale.z = RAY_LENGTH;
		ray.visible = false;
		controller.add(ray);
		const cursor = new THREE.Mesh(
			new THREE.CircleGeometry(Math.tan((CURSOR_DEG * DEG) / 2), 20),
			new THREE.MeshBasicMaterial({ color: 0xf2efe6, toneMapped: false, fog: false }),
		);
		cursor.name = `Pointer_Cursor_${i}`;
		cursor.visible = false;
		this.scene.add(cursor);
		const pointer = {
			kind: 'controller',
			index: i,
			controller,
			ray,
			cursor,
			source: { kind: 'controller', hand: `controller${i}`, controller },
			active: false,
			/** Usable controller in a session (also while suppressed). */
			tracked: false,
			/** Hands layer (setPointerSuppressed): 0 off, 1 no ray and no
			 *  press, 2 the trigger alone is withheld. */
			suppressed: 0,
			hover: null,
			hoverPanel: null,
			hoverPanelId: null,
			hitDist: Infinity,
			hitPoint: new THREE.Vector3(),
			hitNormalQ: new THREE.Quaternion(),
			down: false,
			faceDown: [false, false],
			...scanFields(i),
		};
		controller.addEventListener('selectstart', () => this._onDown(pointer));
		controller.addEventListener('selectend', () => this._onUp(pointer));
		return pointer;
	}

	_controllerUsable(p) {
		const c = p.controller;
		if (!c.visible) return false;
		const src = c.userData.xrInputSource;
		if (!src || src.hand || !src.gamepad) return false; // UI-74
		return true;
	}

	// ── Mouse ───────────────────────────────────────────────────────────

	_bindMouse() {
		const el = this.container;
		this._onPointerMove = (e) => {
			if (this.renderer.xr.isPresenting || e.pointerType === 'touch') return;
			this._setMouseFromEvent(e);
		};
		this._onPointerLeave = () => {
			this._mouseIn = false;
		};
		this._onPointerDown = (e) => {
			if (this.renderer.xr.isPresenting || e.button !== 0) return;
			this._setMouseFromEvent(e);
			this._updateMouseHover();
			if (this.mouse.hover || this.mouse.hoverPanelId || this.mouse.scan) {
				// UI-76: a camera drag never begins on a UI target.
				e.stopImmediatePropagation();
				this._lastMouseDownMs = performance.now();
				this.mouse.down = true;
				this._onDown(this.mouse);
			}
		};
		this._onPointerUp = (e) => {
			if (this.renderer.xr.isPresenting || e.button !== 0 || !this.mouse.down) return;
			this._setMouseFromEvent(e);
			this._updateMouseHover();
			this.mouse.down = false;
			this._onUp(this.mouse);
		};
		this._onClick = (e) => {
			if (this.renderer.xr.isPresenting) return;
			// A real click follows pointerdown / pointerup and is done. A
			// synthetic click (dev driver) without a down is a whole press.
			if (performance.now() - this._lastMouseDownMs < CLICK_PAIR_MS) return;
			this._setMouseFromEvent(e);
			this._updateMouseHover();
			this._onDown(this.mouse);
			this._onUp(this.mouse);
		};
		this._onKeyDown = (e) => {
			if (e.code !== 'Space' || e.repeat) return;
			const t = e.target;
			if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
			e.preventDefault();
			this._calmPress(this.mouse.source, 'space');
		};
		el.addEventListener('pointermove', this._onPointerMove);
		el.addEventListener('pointerleave', this._onPointerLeave);
		el.addEventListener('pointerdown', this._onPointerDown, { capture: true });
		el.addEventListener('pointerup', this._onPointerUp);
		el.addEventListener('mousemove', this._onPointerMove);
		el.addEventListener('click', this._onClick);
		window.addEventListener('keydown', this._onKeyDown);
	}

	_setMouseFromEvent(e) {
		const rect = this.container.getBoundingClientRect();
		this._mouseNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
		this._mouseNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
		this._mouseIn = true;
		this._updateMouseHover();
	}

	_updateMouseHover() {
		if (this.renderer.xr.isPresenting || !this._mouseIn) {
			this._setHover(this.mouse, null);
			this._setPanelHover(this.mouse, null, null);
			return;
		}
		this.camera.updateMatrixWorld();
		this._raycaster.setFromCamera(this._mouseNdc, this.camera);
		this._origin.copy(this._raycaster.ray.origin);
		this._dir.copy(this._raycaster.ray.direction);
		this._aim(this.mouse);
		this._aggregatePanelHover();
	}

	// ── Hit testing ─────────────────────────────────────────────────────

	/**
	 * Ray (this._origin, this._dir) against one target's plane. Returns the
	 * distance along the ray if the local point lies inside the rectangle
	 * grown by `slopDeg` at that distance, else -1.
	 */
	_hitTarget(target, slopDeg) {
		const mesh = target.mesh;
		if (!isEffectivelyVisible(mesh)) return -1;
		mesh.updateWorldMatrix(true, false);
		this._inv.copy(mesh.matrixWorld).invert();
		this._lo.copy(this._origin).applyMatrix4(this._inv);
		this._ld.copy(this._dir).transformDirection(this._inv);
		if (Math.abs(this._ld.z) < 1e-6) return -1;
		const t = -this._lo.z / this._ld.z;
		if (t <= 0) return -1;
		const x = this._lo.x + this._ld.x * t;
		const y = this._lo.y + this._ld.y * t;
		const r = target.rect;
		const slop = slopDeg > 0 ? t * Math.tan(slopDeg * DEG) : 0;
		if (Math.abs(x - r.x) > r.w / 2 + slop || Math.abs(y - r.y) > r.h / 2 + slop) return -1;
		return t;
	}

	/** Nearest target / panel for one pointer, with hover hysteresis. */
	_aim(pointer) {
		let best = null;
		let bestT = Infinity;
		for (let i = 0; i < this.targets.length; i++) {
			const target = this.targets[i];
			const slop = pointer.hover === target ? HOVER_SLOP_DEG : 0;
			const t = this._hitTarget(target, slop);
			if (t > 0 && t < bestT) {
				best = target;
				bestT = t;
			}
		}
		let bestPanel = null;
		let bestPanelId = null;
		// UI-63: while a scan is in force, the parts of a panel without a
		// button (a caption, the text of a full panel) do not stop the ray:
		// a ray from a hand at 1.0 m to a cell straight ahead crosses the
		// caption while the eye sees the cell above it.
		const scanInForce = this.scans.length ? this._scanInForce() : null;
		this._raycaster.set(this._origin, this._dir);
		for (let i = 0; i < this.panels.length; i++) {
			const handle = this.panels[i];
			if (!isEffectivelyVisible(handle.panel.mesh)) continue;
			this._hits.length = 0;
			this._raycaster.intersectObject(handle.panel.mesh, false, this._hits);
			const hit = this._hits[0];
			if (hit && hit.distance < bestT) {
				const btn = hit.uv ? handle.panel.hitTest(hit.uv.x, hit.uv.y) : null;
				if (!btn && scanInForce) continue;
				// Same reason for a WORLD target the eye sees above the
				// caption (the model room's exhibits, UI-120): a ray from the
				// hand in the lap to it may cross the caption's text.
				if (!btn && best && best.throughPanels) continue;
				bestT = hit.distance;
				best = null;
				bestPanel = handle;
				bestPanelId = btn ? btn.id : null;
			}
		}
		// Nothing pressable under the ray: the scan takes it.
		const scan = !best && !bestPanel ? scanInForce : null;
		pointer.hitDist = bestT;
		if (bestT < Infinity) pointer.hitPoint.copy(this._origin).addScaledVector(this._dir, bestT);
		if (best && pointer.hitNormalQ) best.mesh.getWorldQuaternion(pointer.hitNormalQ);
		if (bestPanel && pointer.hitNormalQ) bestPanel.panel.mesh.getWorldQuaternion(pointer.hitNormalQ);
		this._setHover(pointer, best);
		this._setPanelHover(pointer, bestPanel, bestPanelId);
		this._aimScan(pointer, scan);
	}

	// ── Scan (UI-63) ────────────────────────────────────────────────────

	/** Pointer on `scan` (or off every scan when null); keeps its ray. */
	_aimScan(pointer, scan) {
		if (pointer.scan !== scan) {
			this._leaveScan(pointer);
			pointer.scan = scan;
			pointer.scanDue = true;
		}
		pointer.scanOrigin.copy(this._origin);
		pointer.scanDir.copy(this._dir);
		// The AIMING hand: its ray turned more than 1 degree since the last
		// mark (an idle hand in the lap does not take the outline).
		if (pointer.scanAnchor.dot(this._dir) < SCAN_MOVE_COS) {
			pointer.scanAnchor.copy(this._dir);
			pointer.scanMovedAt = performance.now() / 1000;
		}
	}

	_leaveScan(pointer) {
		pointer.scan = null;
		pointer.scanCandidate = null;
		pointer.scanSince = 0;
	}

	_sameCandidate(scan, a, b) {
		if (a === b) return true;
		if (!a || !b) return false;
		if (scan.same) return !!scan.same(a, b);
		return a.group !== undefined && a.group === b.group && a.index === b.index;
	}

	/** Runs the scene's cone query for one pointer, with the UI-63 keep. */
	_pickScan(pointer, now, force) {
		const scan = pointer.scan;
		if (!scan) return;
		const c = scan.pick(pointer.scanOrigin, pointer.scanDir) || null;
		const cur = pointer.scanCandidate;
		if (this._sameCandidate(scan, c, cur)) {
			if (c) pointer.scanCandidate = c; // fresh distance
			return;
		}
		const keep = scan.keepS === undefined ? SCAN_KEEP_S : scan.keepS;
		if (cur && !force && now - pointer.scanSince < keep) return;
		pointer.scanCandidate = c;
		pointer.scanSince = now;
		// UI-66 hover pulse for a new candidate, in the aiming hand only.
		if (c && pointer.kind === 'controller' && pointer === this._aimingScanPointer()) haptic('hover', pointer.controller);
	}

	/** One pointer per frame runs the query (stagger); then the outline. */
	_stepScans(now) {
		this._scanFrame++;
		const all = this._allPointers;
		for (let k = 0; k < all.length; k++) {
			const p = all[k];
			if (!p.scan) continue;
			const every = Math.max(1, p.scan.everyFrames || SCAN_EVERY_FRAMES);
			if (p.scanDue || (this._scanFrame + p.scanSlot) % every === 0) {
				p.scanDue = false;
				this._pickScan(p, now, false);
			}
		}
		// The shown candidate: the pressing pointer's, else the one of the
		// pointer on the scan whose ray turned last (the aiming hand).
		const from = this._aimingScanPointer();
		const shown = from ? from.scanCandidate : null;
		this._showCandidate(from ? from.scan : this._scanInForce(), shown, from ? from.source : null);
	}

	/** The pressing pointer on the scan, else the one that aimed last. */
	_aimingScanPointer() {
		const a = this.active;
		if (a && a.kind === 'scan' && a.pointer.scan) return a.pointer;
		let best = null;
		const all = this._allPointers;
		for (let k = 0; k < all.length; k++) {
			const p = all[k];
			if (p.scan && (!best || p.scanMovedAt > best.scanMovedAt)) best = p;
		}
		return best;
	}

	_showCandidate(scan, c, source) {
		const prevScan = this._shownScan;
		if (prevScan && prevScan !== scan && this._shownCandidate !== null) {
			this._shownCandidate = null;
			if (prevScan.onCandidate) prevScan.onCandidate(null, null);
		}
		this._shownScan = scan;
		if (!scan) return;
		if (this._shownCandidate === c) return;
		this._shownCandidate = c;
		if (scan.onCandidate) scan.onCandidate(c, source);
	}

	_usableNow(target) {
		if (!isEnabled(target)) return false;
		if (performance.now() / 1000 < target._inertUntil) return false;
		if (getSessionState().calm && !target.activeInCalm) return false;
		if (getSessionState().visibility !== 'visible' && this.renderer.xr.isPresenting) return false;
		return true;
	}

	_setHover(pointer, target) {
		if (pointer.hover === target) return;
		const prev = pointer.hover;
		pointer.hover = target;
		if (prev) {
			prev._hoverCount = Math.max(0, prev._hoverCount - 1);
			if (prev._hoverCount === 0) {
				if (prev.view && prev.view.setHover) prev.view.setHover(false);
				if (prev.onHover) prev.onHover(false, pointer.source);
			}
		}
		if (target) {
			target._hoverCount++;
			const lit = this._usableNow(target);
			if (target._hoverCount === 1 && lit) {
				if (target.view && target.view.setHover) target.view.setHover(true);
				if (target.onHover) target.onHover(true, pointer.source);
			}
			if (lit && pointer.kind === 'controller') haptic('hover', pointer.controller);
		}
	}

	_setPanelHover(pointer, handle, id) {
		pointer.hoverPanel = handle;
		pointer.hoverPanelId = id;
	}

	_applyPanelHover(handle, id) {
		if (handle._lastHover === id) return;
		handle._lastHover = id;
		if (handle.setHover) handle.setHover(id);
	}

	_aggregatePanelHover() {
		for (let k = 0; k < this.panels.length; k++) {
			const h = this.panels[k];
			let id = null;
			for (let i = 0; i < this._allPointers.length; i++) {
				const p = this._allPointers[i];
				if (p.hoverPanel === h && p.hoverPanelId && id === null) id = p.hoverPanelId;
			}
			this._applyPanelHover(h, id);
		}
	}

	// ── Press and hold ──────────────────────────────────────────────────

	_onDown(pointer) {
		if (pointer.kind === 'controller') {
			pointer.down = true;
			if (pointer.suppressed || !this._controllerUsable(pointer)) return;
			// Fresh aim: the event can come before this frame's update.
			this._rayFromController(pointer);
			this._aim(pointer);
		}
		if (this.active) {
			// Grace: the same pointer pressing again continues its hold.
			if (this.active.pointer === pointer && this.active.releasedAt !== null) {
				this.active.releasedAt = null;
			}
			return; // UI-65: the other trigger is ignored
		}
		const target = pointer.hover;
		if (target) {
			if (!this._usableNow(target)) return;
			this.active = { pointer, target, kind: target.kind || 'press', progress: 0, releasedAt: null };
			if (target.view && target.view.setPressed) target.view.setPressed(true);
			return;
		}
		if (pointer.hoverPanel && pointer.hoverPanelId) {
			this.active = { pointer, panel: pointer.hoverPanel, id: pointer.hoverPanelId, kind: 'panel', releasedAt: null };
			return;
		}
		if (pointer.scan) {
			this.active = { pointer, scan: pointer.scan, kind: 'scan', releasedAt: null };
			return;
		}
		this.stats.missed++;
	}

	_onUp(pointer) {
		if (pointer.kind === 'controller') pointer.down = false;
		const a = this.active;
		if (!a || a.pointer !== pointer) return;
		if (a.kind === 'hold') {
			a.releasedAt = performance.now() / 1000;
			return; // ended in update() after the grace
		}
		this.active = null;
		if (a.kind === 'scan') {
			this._releaseScan(pointer, a.scan);
			return;
		}
		if (a.kind === 'panel') {
			if (pointer.kind === 'controller') {
				this._rayFromController(pointer);
				this._aim(pointer);
			}
			if (pointer.hoverPanel === a.panel && pointer.hoverPanelId === a.id) {
				const btn = a.panel.panel.buttons
					? a.panel.panel.buttons.find((b) => b.id === a.id)
					: null;
				if (btn && btn.onClick) {
					this.stats.presses++;
					btn.onClick(pointer.kind === 'controller' ? pointer.controller : null);
				}
			}
			return;
		}
		const target = a.target;
		if (target.view && target.view.setPressed) target.view.setPressed(false);
		// UI-61: fires if the ray is still on the target or within 1.5 deg.
		if (pointer.kind === 'controller') this._rayFromController(pointer);
		else {
			this._raycaster.setFromCamera(this._mouseNdc, this.camera);
			this._origin.copy(this._raycaster.ray.origin);
			this._dir.copy(this._raycaster.ray.direction);
		}
		if (this._hitTarget(target, RELEASE_SLOP_DEG) > 0 && this._usableNow(target)) {
			this.stats.presses++;
			if (pointer.kind === 'controller' && target.pressHaptic !== false)
				haptic('press', pointer.controller);
			if (target.onPress) target.onPress(pointer.source);
		}
	}

	/** Trigger-up of a scan press (UI-61, UI-63). */
	_releaseScan(pointer, scan) {
		if (pointer.kind === 'controller') this._rayFromController(pointer);
		else {
			this._raycaster.setFromCamera(this._mouseNdc, this.camera);
			this._origin.copy(this._raycaster.ray.origin);
			this._dir.copy(this._raycaster.ray.direction);
		}
		this._aim(pointer);
		// Moved onto a button or a target, or the scan was switched off.
		if (pointer.scan !== scan) return;
		if (!pointer.scanCandidate) this._pickScan(pointer, performance.now() / 1000, true);
		const c = pointer.scanCandidate;
		if (!c) {
			this.stats.scanMisses++;
			if (scan.onMiss) scan.onMiss(pointer.source);
			return;
		}
		this.stats.presses++;
		this.stats.scans++;
		if (pointer.kind === 'controller' && scan.pressHaptic !== false) haptic('press', pointer.controller);
		if (scan.onPress) scan.onPress(c, pointer.source);
	}

	_cancelActive() {
		const a = this.active;
		if (!a) return;
		this.active = null;
		if (!a.target) return;
		if (a.target.view && a.target.view.setPressed) a.target.view.setPressed(false);
		if (a.kind === 'hold') {
			if (a.target.view && a.target.view.setProgress) a.target.view.setProgress(0);
			if (a.target.onHoldEnd) a.target.onHoldEnd(false, a.pointer.source);
		}
	}

	_stepHold(dt) {
		const a = this.active;
		if (!a || a.kind !== 'hold') return;
		const now = performance.now() / 1000;
		if (a.releasedAt !== null) {
			if (now - a.releasedAt > HOLD_GRACE_S) this._cancelActive('released');
			return;
		}
		const holdS = a.target.holdSeconds || 1;
		a.progress = Math.min(1, a.progress + dt / holdS);
		if (a.target.view && a.target.view.setProgress) a.target.view.setProgress(a.progress);
		if (a.target.onHoldProgress) a.target.onHoldProgress(a.progress, a.pointer.source);
		if (a.pointer.kind === 'controller')
			haptic('hold', a.pointer.controller, a.target.holdHapticLevel ? a.target.holdHapticLevel(a.progress) : a.progress);
		if (a.progress >= 1) {
			this.active = null;
			this.stats.holdsCompleted++;
			if (a.target.view && a.target.view.setPressed) a.target.view.setPressed(false);
			if (a.pointer.kind === 'controller') haptic('complete', a.pointer.controller);
			if (a.target.onHoldEnd) a.target.onHoldEnd(true, a.pointer.source);
		}
	}

	// ── Calm press (UI-21) ──────────────────────────────────────────────

	_calmPress(source, cause) {
		const acted = this.onCalmPress(cause);
		if (acted) {
			this.stats.calmPresses++;
			if (source.controller) haptic('calm', source.controller);
		} else this.stats.ignoredCalmPresses++;
		return acted;
	}

	_pollFaceButtons(p) {
		const src = p.controller.userData.xrInputSource;
		const buttons = src && src.gamepad ? src.gamepad.buttons : null;
		for (let k = 0; k < FACE_BUTTONS.length; k++) {
			const b = buttons ? buttons[FACE_BUTTONS[k]] : null;
			const down = !!(b && b.pressed);
			if (down && !p.faceDown[k]) {
				const hand = src && src.handedness ? src.handedness : `controller${p.index}`;
				this._calmPress(p.source, `face-button-${FACE_BUTTONS[k]}-${hand}`);
			}
			p.faceDown[k] = down;
		}
	}

	// ── Per frame ───────────────────────────────────────────────────────

	_rayFromController(p) {
		const c = p.controller;
		c.updateWorldMatrix(true, false);
		this._origin.setFromMatrixPosition(c.matrixWorld);
		c.getWorldQuaternion(this._q);
		this._dir.set(0, 0, -1).applyQuaternion(this._q);
	}

	/**
	 * Once per frame (extra calls in the same frame are skipped). The
	 * time step is measured here, so callers may pass nothing.
	 */
	update() {
		if (this._forward) return this._forward.update();
		const frame = this.renderer.info.render.frame;
		if (frame === this._lastRenderFrame) return;
		this._lastRenderFrame = frame;
		const now = performance.now() / 1000;
		const dt = Math.min(Math.max(now - this._lastNow, 0), 1 / 30);
		this._lastNow = now;
		const presenting = this.renderer.xr.isPresenting;

		for (let i = 0; i < this.pointers.length; i++) {
			const p = this.pointers[i];
			p.tracked = presenting && this._controllerUsable(p);
			p.active = p.tracked && p.suppressed !== 1;
			if (!p.active) {
				this._setHover(p, null);
				this._setPanelHover(p, null, null);
				if (p.scan) this._leaveScan(p);
				p.ray.visible = false;
				p.cursor.visible = false;
				// A suppressed hand still pauses with its thumb (UI-21).
				if (p.tracked) this._pollFaceButtons(p);
				else p.faceDown[0] = p.faceDown[1] = false;
				continue;
			}
			this._rayFromController(p);
			this._aim(p);
			const hit = p.hitDist < Infinity && p.hitDist <= RAY_LENGTH * 2;
			const length = hit ? p.hitDist : RAY_LENGTH;
			p.ray.visible = true;
			p.ray.scale.z = length;
			p.ray.material.uniforms.uLength.value = length;
			p.ray.material.uniforms.uFade.value = hit ? 0 : 1;
			p.cursor.visible = hit;
			if (hit) {
				p.cursor.position.copy(p.hitPoint).addScaledVector(this._dir, -0.002);
				p.cursor.quaternion.copy(p.hitNormalQ);
				p.cursor.scale.setScalar(p.hitDist);
			}
			this._pollFaceButtons(p);
		}
		if (presenting) this._aggregatePanelHover();
		else if (this._mouseIn) this._updateMouseHover();
		if (presenting || !this._mouseIn) {
			if (this.mouse.scan) this._leaveScan(this.mouse);
		}
		if (this.scans.length) {
			this._stepScans(now);
			for (let i = 0; i < this.pointers.length; i++) this._scanRay(this.pointers[i]);
		}
		this._stepHold(dt);
	}

	/** A controller ray on the scan ends at its candidate, else is free. */
	_scanRay(p) {
		if (!p.active || !p.scan) return;
		const c = p.scanCandidate;
		const d = c ? (p.scan.distanceOf ? p.scan.distanceOf(c) : c.dist) : NaN;
		const on = Number.isFinite(d) && d > 0;
		const length = on ? d : RAY_LENGTH;
		p.ray.scale.z = length;
		p.ray.material.uniforms.uLength.value = length;
		p.ray.material.uniforms.uFade.value = on ? 0 : 1;
		p.cursor.visible = false;
	}

	dispose() {
		if (this._forward) return;
		const el = this.container;
		el.removeEventListener('pointermove', this._onPointerMove);
		el.removeEventListener('pointerleave', this._onPointerLeave);
		el.removeEventListener('pointerdown', this._onPointerDown, { capture: true });
		el.removeEventListener('pointerup', this._onPointerUp);
		el.removeEventListener('mousemove', this._onPointerMove);
		el.removeEventListener('click', this._onClick);
		window.removeEventListener('keydown', this._onKeyDown);
		this.renderer.xr.removeEventListener('sessionend', this._onSessionEnd);
		this._unsubscribe();
		for (const p of this.pointers) {
			p.ray.parent.remove(p.ray);
			p.ray.geometry.dispose();
			p.ray.material.dispose();
			this.scene.remove(p.cursor);
		}
		this.targets = [];
		this.panels = [];
		this.scans = [];
		if (firstSystem === this) firstSystem = null;
	}
}
