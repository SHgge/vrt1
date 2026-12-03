/**
 * @file Minimal pointer-interaction system for VR + desktop
 * (owner: xr-interaction-engineer; carried over from VR BioLab).
 *
 * Registers panels (anything with `panel.mesh` + `panel.hitTest(u, v)`
 * + `setHover(id)`) and routes hover and click events to them.
 *
 *   - VR: per-frame raycast from each XRController; the 'select' event
 *     (trigger) fires the click. Both hands always work. A thin line is
 *     added to each controller as a visible aiming ray; it ends on the
 *     panel it points at (it used to run 2 m through the panel and was
 *     drawn over the text).
 *   - No per-frame allocation of our own: one result array is reused for
 *     every raycast. (three.js still creates one hit record per ray that
 *     hits a panel.)
 *   - Desktop: mousemove drives hover, click fires the click.
 *
 * A button's `onClick(controller)` receives the controller object that
 * clicked (null for the mouse), so the caller can answer with haptics.
 *
 * Usage:
 *   const interactions = new InteractionSystem({
 *     renderer, camera, scene, container: renderer.domElement,
 *   });
 *   interactions.registerPanel(uiHandle);
 *   // in animation loop:
 *   interactions.update();
 */
import * as THREE from 'three';

/** Length of the aiming ray when it points at nothing, in metres. */
const RAY_LENGTH = 2.0;

export class InteractionSystem {
	/**
	 * @param {{
	 *   renderer: THREE.WebGLRenderer,
	 *   camera:   THREE.Camera,
	 *   scene:    THREE.Scene,
	 *   container: HTMLElement,   // typically renderer.domElement
	 * }} options
	 */
	constructor({ renderer, camera, scene, container }) {
		this.renderer = renderer;
		this.camera = camera;
		this.scene = scene;
		this.container = container;

		/** Registered UI handles. Each has { panel, setHover }. */
		this.panels = [];
		/** Per-panel current hover state, keyed by handle. */
		this._lastHovers = new Map();

		this.raycaster = new THREE.Raycaster();
		this._tempMatrix = new THREE.Matrix4();
		this._tempOrigin = new THREE.Vector3();
		this._tempDir = new THREE.Vector3();
		this._mouse = new THREE.Vector2();
		/** Reused result array of every raycast. */
		this._hits = [];
		/** Per controller: distance to the nearest panel this frame. */
		this._rayLengths = [RAY_LENGTH, RAY_LENGTH];

		// ── VR controllers ───────────────────────────────────────────
		// src/core/xr.js adds renderer.xr.getController(i) to the player
		// rig; here each one only gets a ray visual and a 'select' listener.
		this.vrControllers = [
			renderer.xr.getController(0),
			renderer.xr.getController(1),
		];
		this.rayLines = [];
		const rayGeom = new THREE.BufferGeometry().setFromPoints([
			new THREE.Vector3(0, 0, 0),
			new THREE.Vector3(0, 0, -RAY_LENGTH),
		]);
		const rayMat = new THREE.LineBasicMaterial({
			color: 0x7fd4ff,
			transparent: true,
			opacity: 0.7,
			depthTest: false,
		});
		this.vrControllers.forEach((controller) => {
			const ray = new THREE.Line(rayGeom.clone(), rayMat.clone());
			// The pointer stays visible over panels and overlays.
			ray.renderOrder = 10001;
			controller.add(ray);
			this.rayLines.push(ray);
			controller.addEventListener('select', () =>
				this._handleVRClick(controller),
			);
		});

		// ── Desktop mouse ────────────────────────────────────────────
		this._onMouseMove = (e) => {
			if (renderer.xr.isPresenting) return;
			this._setMouseFromEvent(e);
			this._raycastFromCamera();
			this._dispatchHover();
		};
		this._onMouseClick = (e) => {
			if (renderer.xr.isPresenting) return;
			this._setMouseFromEvent(e);
			this._raycastFromCamera();
			this._dispatchClick(null);
		};
		container.addEventListener('mousemove', this._onMouseMove);
		container.addEventListener('click', this._onMouseClick);

		// A button a ray rested on must not stay lit on the desktop page.
		this._onSessionEnd = () => {
			for (const handle of this.panels) this._applyHover(handle, null);
		};
		renderer.xr.addEventListener('sessionend', this._onSessionEnd);
	}

	/** Adds a UI handle to be hover/click-tested. Idempotent. */
	registerPanel(handle) {
		if (!handle || !handle.panel) return;
		if (this.panels.includes(handle)) return;
		this.panels.push(handle);
	}

	/** Removes a UI handle. Hover is cleared first so the panel
	 *  doesn't keep its last highlight stuck on. */
	unregisterPanel(handle) {
		const i = this.panels.indexOf(handle);
		if (i < 0) return;
		if (handle.setHover) handle.setHover(null);
		this.panels.splice(i, 1);
		this._lastHovers.delete(handle);
	}

	// ────────────────────────────────────────────────────────────────
	// Internal: convert a DOM mouse event into NDC.
	// ────────────────────────────────────────────────────────────────
	_setMouseFromEvent(e) {
		const rect = this.container.getBoundingClientRect();
		this._mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
		this._mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
	}

	_raycastFromCamera() {
		this.raycaster.setFromCamera(this._mouse, this.camera);
	}

	_raycastFromController(controller) {
		this._tempMatrix.identity().extractRotation(controller.matrixWorld);
		this._tempOrigin.setFromMatrixPosition(controller.matrixWorld);
		this._tempDir.set(0, 0, -1).applyMatrix4(this._tempMatrix);
		this.raycaster.set(this._tempOrigin, this._tempDir);
	}

	/** Nearest hit of the current raycaster ray on one panel, or null. */
	_hitFor(handle) {
		this._hits.length = 0;
		this.raycaster.intersectObject(handle.panel.mesh, false, this._hits);
		return this._hits.length > 0 ? this._hits[0] : null;
	}

	/** Button id under a hit (from `_hitFor`), or null. */
	_buttonIdAt(handle, hit) {
		if (!hit || !hit.uv) return null;
		const btn = handle.panel.hitTest(hit.uv.x, hit.uv.y);
		return btn ? btn.id : null;
	}

	/** Button id under the current raycaster ray on one panel, or null. */
	_hoverIdFor(handle) {
		return this._buttonIdAt(handle, this._hitFor(handle));
	}

	_applyHover(handle, hoverId) {
		const prev = this._lastHovers.get(handle);
		if (prev === hoverId) return;
		this._lastHovers.set(handle, hoverId);
		if (handle.setHover) handle.setHover(hoverId);
	}

	_dispatchHover() {
		for (const handle of this.panels) {
			this._applyHover(handle, this._hoverIdFor(handle));
		}
	}

	_dispatchClick(controller) {
		for (const handle of this.panels) {
			const hit = this._hitFor(handle);
			if (hit && hit.uv) {
				const btn = handle.panel.hitTest(hit.uv.x, hit.uv.y);
				if (btn && btn.onClick) {
					btn.onClick(controller);
					return; // first hit wins
				}
			}
		}
	}

	_handleVRClick(controller) {
		this._raycastFromController(controller);
		this._dispatchClick(controller);
	}

	/**
	 * Per-frame VR hover update. Call from your animation loop.
	 *
	 * A button is hovered when EITHER hand points at it: the first
	 * controller with a hit wins. (The VR BioLab version let the last
	 * controller overwrite the first, so the left hand never lit a button
	 * while the right hand pointed elsewhere.)
	 *
	 * Each aiming ray is cut at the nearest panel it points at.
	 */
	update() {
		if (!this.renderer.xr.isPresenting) return;
		const count = this.vrControllers.length;
		for (let c = 0; c < count; c++) this._rayLengths[c] = RAY_LENGTH;
		for (let p = 0; p < this.panels.length; p++) {
			const handle = this.panels[p];
			let hoverId = null;
			for (let c = 0; c < count; c++) {
				const controller = this.vrControllers[c];
				if (!controller.visible) continue;
				this._raycastFromController(controller);
				const hit = this._hitFor(handle);
				if (!hit) continue;
				if (hit.distance < this._rayLengths[c])
					this._rayLengths[c] = hit.distance;
				if (hoverId === null) hoverId = this._buttonIdAt(handle, hit);
			}
			this._applyHover(handle, hoverId);
		}
		for (let c = 0; c < count; c++)
			this.rayLines[c].scale.z = this._rayLengths[c] / RAY_LENGTH;
	}

	dispose() {
		this.container.removeEventListener('mousemove', this._onMouseMove);
		this.container.removeEventListener('click', this._onMouseClick);
		this.renderer.xr.removeEventListener('sessionend', this._onSessionEnd);
		for (const ray of this.rayLines) {
			if (ray.parent) ray.parent.remove(ray);
			ray.geometry.dispose();
			ray.material.dispose();
		}
		this.panels = [];
		this._lastHovers.clear();
	}
}
