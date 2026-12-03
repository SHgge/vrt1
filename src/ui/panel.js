/**
 * @file Canvas-textured panel for the VR UI (owner: lesson-designer).
 *
 * A Panel wraps a canvas texture on a plane. Buttons are drawn into the
 * canvas and kept as rectangles for the hit test: the interaction system
 * (src/core/interactions.js) raycasts the panel's mesh, reads the UV of
 * the hit and calls panel.hitTest(u, v).
 *
 * Rules this class carries (UI_RULES):
 *   - UI-39: the canvas is drawn and uploaded only when its CONTENT
 *     changes (`redraw(key, draw)` skips an unchanged key). Hover is NOT a
 *     redraw: it is an outline mesh in front of the button (UI-80), one per
 *     button, built when the button is drawn and only shown or hidden.
 *   - UI-38: mipmaps, trilinear filtering, anisotropy 4.
 *   - UI-32 / UI-33: the panel body is opaque, unlit, not tone-mapped, not
 *     fogged, and writes depth.
 *   - UI-36: text uses the bundled font (src/ui/font.js); callers await
 *     `fontReady` before the first draw.
 * Drawing uses LOGICAL canvas px with the same scale on both axes:
 * `pxPerMetre` = canvasW / width. When the texture's aspect differs from the
 * plane's (the control bar of UI-38: 1280 x 128 on 1.11 x 0.10 m) the
 * vertical axis is stretched by ctx.scale, so letters keep their shape.
 *
 * Owner: lesson-designer; carried over from VR BioLab and rebuilt in T-005.
 */
import * as THREE from 'three';
import { COLORS, SHELL_RADIUS, classFont, roundRectPath } from './text.js';
import { fontCss } from './font.js';

/** Default canvas: a full reading panel (UI-38, 1024 x 512 on 0.96 x 0.48 m). */
const DEFAULT_CANVAS_W = 1024;
const DEFAULT_CANVAS_H = 512;
/** Outline width of a hovered target: 0.2 degree (UI-80: >= 0.15). */
const OUTLINE_DEG = 0.2;
/** The outline stands this far in front of the panel face (metres). */
const OUTLINE_LIFT = 0.002;

/** Hint-2 outline (UI-86): thick (0.3 degree, UI-80) and pulsing at 0.5 Hz
 *  (UI-84: <= 1 Hz) by the opacity of ONE shared material: no redraw. */
const HINT_DEG = 0.3;
const hintMaterial = new THREE.MeshBasicMaterial({
	color: COLORS.cyan,
	toneMapped: false,
	fog: false,
	transparent: true,
	opacity: 1,
});
hintMaterial.name = 'UI_HintOutlineMaterial';

/** Once per frame while a hint 2 is shown (no allocation). */
export function updatePanelHints(seconds) {
	hintMaterial.opacity = 0.55 + 0.45 * Math.cos(seconds * Math.PI);
}

export class Panel {
	/**
	 * @param {{
	 *   width: number,           // world-space width in metres
	 *   height: number,          // world-space height in metres
	 *   canvasW?: number,        // texture width in texels (default 1024)
	 *   canvasH?: number,        // texture height in texels (default 512)
	 *   pixelScale?: number,     // texels per logical px (default 1)
	 *   distance?: number,       // reading distance from E (default 1.25)
	 *   mipmaps?: boolean,       // default true (UI-38)
	 *   opaque?: boolean,        // default true (UI-32)
	 * }} options
	 */
	constructor({
		width,
		height,
		canvasW = DEFAULT_CANVAS_W,
		canvasH = DEFAULT_CANVAS_H,
		pixelScale = 1,
		distance = SHELL_RADIUS,
		mipmaps = true,
		opaque = true,
	}) {
		this.width = width;
		this.height = height;
		this.distance = distance;
		/** Logical px per metre, the same on both axes. */
		this.pxPerMetre = canvasW / width;
		this.canvasW = canvasW;
		/** Logical height: equals canvasH unless the texels are not square. */
		this.canvasH = height * this.pxPerMetre;
		this.canvas = document.createElement('canvas');
		this.canvas.width = Math.round(canvasW * pixelScale);
		this.canvas.height = Math.round(canvasH * pixelScale);
		this.ctx = this.canvas.getContext('2d');
		this.ctx.scale(pixelScale, (pixelScale * canvasH) / this.canvasH);

		this.texture = new THREE.CanvasTexture(this.canvas);
		this.texture.colorSpace = THREE.SRGBColorSpace;
		this.texture.anisotropy = 4;
		this.texture.magFilter = THREE.LinearFilter;
		this.texture.minFilter = mipmaps
			? THREE.LinearMipmapLinearFilter
			: THREE.LinearFilter;
		this.texture.generateMipmaps = mipmaps;

		this.material = new THREE.MeshBasicMaterial({
			map: this.texture,
			transparent: !opaque,
			depthWrite: true,
			toneMapped: false,
			fog: false,
			side: THREE.FrontSide,
		});
		this.opaque = opaque;

		this._mesh = new THREE.Mesh(
			new THREE.PlaneGeometry(width, height),
			this.material,
		);
		this._mesh.renderOrder = 10;

		/** Buttons registered for hit-test. Reset by clear(). */
		this.buttons = [];
		/** Currently hovered button id (null = none). */
		this.hoveredButton = null;
		/** Suppresses hit-test during fade-out etc. */
		this.disabled = false;
		/** Optional callback on hover change (no redraw is needed for hover). */
		this.onHoverChange = null;
		/** Key of the content now on the canvas (see redraw). */
		this.contentKey = null;
		/** Canvas draws and texture uploads since creation (UI-39 audits). */
		this.drawCount = 0;
		this._outlines = new Map();
		/** Hint-2 outline mesh and the target it marks (UI-86). */
		this._hint = null;
		this.hintedButton = null;
		this._outlineMaterial = new THREE.MeshBasicMaterial({
			color: COLORS.cyan,
			toneMapped: false,
			fog: false,
		});
	}

	/** The underlying THREE.Mesh: add this to the scene. */
	get mesh() {
		return this._mesh;
	}

	/**
	 * Font of a text class on this panel (src/ui/text.js classFont).
	 * @param {string} cls BIG | TITLE | BODY | STRIP | SMALL
	 * @param {number} [weight]
	 */
	font(cls, weight) {
		return classFont(cls, this, weight);
	}

	/** Logical px of an angle at this panel's distance, at its centre. */
	degPx(deg) {
		return (
			2 * this.distance * Math.tan((deg * Math.PI) / 360) * this.pxPerMetre
		);
	}

	/**
	 * Redraws only when `key` differs from the content on the canvas
	 * (UI-39). `draw(panel)` paints the whole canvas; the upload follows.
	 * @returns {boolean} whether it drew
	 */
	redraw(key, draw) {
		if (key !== null && key === this.contentKey) return false;
		this.clear();
		draw(this);
		this.contentKey = key;
		this.update();
		return true;
	}

	/**
	 * Hint 2 of UI-86: a thick pulsing outline round one target (null
	 * removes it). Geometry, not a redraw (UI-39).
	 */
	setHinted(id) {
		this.hintedButton = id;
		const b = id ? this.buttons.find((t) => t.id === id) : null;
		if (!b) {
			if (this._hint) this._hint.visible = false;
			return;
		}
		if (this._hint) {
			this._mesh.remove(this._hint);
			this._hint.geometry.dispose();
		}
		const k = 1 / this.pxPerMetre;
		const t = 2 * this.distance * Math.tan((HINT_DEG * Math.PI) / 360);
		const gap = t * 0.6;
		const hw = (b.w * k) / 2 + gap + t;
		const hh = (b.h * k) / 2 + gap + t;
		const shape = new THREE.Shape();
		shape.moveTo(-hw, -hh);
		shape.lineTo(hw, -hh);
		shape.lineTo(hw, hh);
		shape.lineTo(-hw, hh);
		shape.closePath();
		const hole = new THREE.Path();
		hole.moveTo(-hw + t, -hh + t);
		hole.lineTo(-hw + t, hh - t);
		hole.lineTo(hw - t, hh - t);
		hole.lineTo(hw - t, -hh + t);
		hole.closePath();
		shape.holes.push(hole);
		const o = new THREE.Mesh(new THREE.ShapeGeometry(shape), hintMaterial);
		o.name = `${this._mesh.name || 'UI_Panel'}_Hint_${id}`;
		o.position.set(
			(b.x + b.w / 2) * k - this.width / 2,
			this.height / 2 - (b.y + b.h / 2) * k,
			OUTLINE_LIFT * 1.5,
		);
		o.renderOrder = 12;
		o.raycast = () => {};
		this._mesh.add(o);
		this._hint = o;
	}

	/** Wipe canvas + button list. Call before redrawing. */
	clear() {
		if (this._hint) this._hint.visible = false;
		this.hintedButton = null;
		this.buttons = [];
		this.ctx.clearRect(0, 0, this.canvasW, this.canvasH);
		for (const o of this._outlines.values()) o.visible = false;
	}

	/** Opaque body with an inset border (UI-32: alpha 1 under text). */
	drawBackground(color = COLORS.ink, borderColor = null) {
		const ctx = this.ctx;
		ctx.fillStyle = color;
		ctx.fillRect(0, 0, this.canvasW, this.canvasH);
		if (borderColor) {
			ctx.strokeStyle = borderColor;
			ctx.lineWidth = 2;
			ctx.strokeRect(1, 1, this.canvasW - 2, this.canvasH - 2);
		}
	}

	/** Single line of text (bundled font unless `font` is given). */
	drawText(text, x, y, options = {}) {
		const {
			font = fontCss(28),
			color = COLORS.text,
			align = 'center',
			baseline = 'middle',
		} = options;
		const ctx = this.ctx;
		ctx.font = font;
		ctx.fillStyle = color;
		ctx.textAlign = align;
		ctx.textBaseline = baseline;
		ctx.fillText(text, x, y);
	}

	/**
	 * A target: raised body, cyan rim, centred label. Its hover look is an
	 * outline mesh (UI-80), not a redraw. Adds the rectangle to the hit test.
	 *
	 * @param {{ id: string, label: string, sublabel?: string,
	 *   x: number, y: number, w: number, h: number, font?: string,
	 *   onClick: (controller: object|null) => void }} def
	 */
	drawButton({ id, label, sublabel, x, y, w, h, font, onClick }) {
		const ctx = this.ctx;
		roundRectPath(ctx, x, y, w, h, Math.min(12, h / 6));
		ctx.fillStyle = COLORS.raised;
		ctx.fill();
		ctx.strokeStyle = COLORS.cyan;
		ctx.lineWidth = Math.max(2, this.degPx(0.15));
		ctx.stroke();

		ctx.fillStyle = COLORS.text;
		ctx.font = font || this.font('TITLE').css;
		ctx.textAlign = 'center';
		ctx.textBaseline = 'middle';
		if (sublabel) {
			ctx.fillText(label, x + w / 2, y + h / 2 - h * 0.15);
			ctx.font = this.font('BODY').css;
			ctx.fillStyle = COLORS.dim;
			ctx.fillText(sublabel, x + w / 2, y + h / 2 + h * 0.22);
		} else {
			ctx.fillText(label, x + w / 2, y + h / 2);
		}
		this.addTarget({ id, x, y, w, h, onClick });
	}

	/** Registers a hit rectangle (logical px) and prepares its hover outline. */
	addTarget({ id, x, y, w, h, onClick }) {
		this.buttons.push({ id, x, y, w, h, onClick });
		this._outlineFor(id, x, y, w, h);
		if (this.hoveredButton === id) this._showOutline(id);
	}

	/** Rectangle of a target in the panel's local metres (centre, size), for
	 *  geometry other owners put on a target (armed mark, pulse). */
	targetRectMetres(id) {
		const b = this.buttons.find((t) => t.id === id);
		if (!b) return null;
		const k = 1 / this.pxPerMetre;
		return {
			x: (b.x + b.w / 2) * k - this.width / 2,
			y: this.height / 2 - (b.y + b.h / 2) * k,
			w: b.w * k,
			h: b.h * k,
		};
	}

	_outlineFor(id, x, y, w, h) {
		const key = `${id}:${x},${y},${w},${h}`;
		let o = this._outlines.get(id);
		if (o && o.userData.key === key) return o;
		if (o) {
			this._mesh.remove(o);
			o.geometry.dispose();
		}
		const k = 1 / this.pxPerMetre;
		const t = 2 * this.distance * Math.tan((OUTLINE_DEG * Math.PI) / 360);
		const hw = (w * k) / 2 + t;
		const hh = (h * k) / 2 + t;
		const shape = new THREE.Shape();
		shape.moveTo(-hw, -hh);
		shape.lineTo(hw, -hh);
		shape.lineTo(hw, hh);
		shape.lineTo(-hw, hh);
		shape.closePath();
		const hole = new THREE.Path();
		hole.moveTo(-hw + t, -hh + t);
		hole.lineTo(-hw + t, hh - t);
		hole.lineTo(hw - t, hh - t);
		hole.lineTo(hw - t, -hh + t);
		hole.closePath();
		shape.holes.push(hole);
		o = new THREE.Mesh(new THREE.ShapeGeometry(shape), this._outlineMaterial);
		o.name = `${this._mesh.name || 'UI_Panel'}_Hover_${id}`;
		o.position.set(
			(x + w / 2) * k - this.width / 2,
			this.height / 2 - (y + h / 2) * k,
			OUTLINE_LIFT,
		);
		o.visible = false;
		o.renderOrder = 11;
		// Not hit-testable: the interaction system raycasts the panel only.
		o.raycast = () => {};
		o.userData.key = key;
		this._mesh.add(o);
		this._outlines.set(id, o);
		return o;
	}

	_showOutline(id) {
		for (const [oid, o] of this._outlines) o.visible = oid === id;
	}

	/**
	 * Find the button under a UV coordinate (0..1). V grows upward in
	 * three.js and downward on the canvas, so V is flipped here.
	 * @returns {{ id, x, y, w, h, onClick } | null}
	 */
	hitTest(u, v) {
		if (this.disabled) return null;
		const cx = u * this.canvasW;
		const cy = (1 - v) * this.canvasH;
		return (
			this.buttons.find(
				(b) => cx >= b.x && cx <= b.x + b.w && cy >= b.y && cy <= b.y + b.h,
			) || null
		);
	}

	/** Update the hovered button id: shows its outline (no canvas upload). */
	setHover(id) {
		if (this.hoveredButton === id) return;
		this.hoveredButton = id;
		const known = id !== null && this.buttons.some((b) => b.id === id);
		this._showOutline(known ? id : null);
		if (this.onHoverChange) this.onHoverChange(id);
	}

	/** 0..1 material alpha for fades; the body is opaque again at 1. */
	setOpacity(opacity) {
		const a = Math.max(0, Math.min(1, opacity));
		this.material.opacity = a;
		const transparent = !this.opaque || a < 1;
		if (this.material.transparent !== transparent) {
			this.material.transparent = transparent;
			this.material.needsUpdate = true;
		}
	}

	/** Push the canvas pixels onto the GPU texture (once per content change). */
	update() {
		this.drawCount++;
		this.texture.needsUpdate = true;
	}

	dispose() {
		this.disabled = true;
		this.buttons = [];
		this.onHoverChange = null;
		if (this._mesh.parent) this._mesh.parent.remove(this._mesh);
		for (const o of this._outlines.values()) o.geometry.dispose();
		this._outlines.clear();
		this._outlineMaterial.dispose();
		this._mesh.geometry.dispose();
		this.material.dispose();
		this.texture.dispose();
	}
}
