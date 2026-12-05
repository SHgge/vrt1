/**
 * @file The lesson's instruments in the two slots of zone S (owner:
 * lesson-designer for behaviour; look to be reviewed by
 * cell-lookdev-artist). SCENES "Two instrument slots": the CONTROL slot on
 * the writing-hand side holds what the student presses or holds, the
 * READ-OUT slot on the other side what the student reads. Instruments carry
 * drawn marks only, never words (UI-43: no text beyond 21 degrees).
 *
 * Built from src/core's target plate (UI-80 states as uniforms, UI-39 no
 * redraw) and placed with src/core/layout.js on the UI shell, 8 x 8
 * degrees, `userData.uiShell = true` (J.10 ruling 7).
 *
 *   createSymbolButton   a press or hold target with a drawn symbol
 *   createTimeDial       the time dial of S1-01: three marks (stopped, real
 *                        speed, slow motion), one press = one mark, no world
 *                        fade (SCENES S1-01 "the time dial does not fade
 *                        the world"), locked 1.2 s after a press (UI-68)
 *   createScanPlate      the scan plate: a STILL copy of the scanned cell
 *                        (RU-13), no words
 *   createStreakScreen   the small real-speed screen of S1-01 (UI-05: at
 *                        most 15 degrees wide, streaks for at most 3 s)
 *   createPlateletBars   the two still bars of S1-06 (near the wall,
 *                        further in), no words
 */
import * as THREE from 'three';

import { SHELL_RADIUS, ZONES, placeOnShell, spanMetres, zoneCentre } from '../core/layout.js';
import { TARGET_STATE, createTargetPlate } from '../core/target-plate.js';
import { COLORS } from '../ui/text.js';
import { crossSectionPicture } from '../ui/pictures.js';

const DEG = Math.PI / 180;
const FACE_DEG = 8;
const CANVAS = 256;
const LOCK_S = 1.2;

function canvasTexture(draw, w = CANVAS, h = CANVAS) {
	const c = document.createElement('canvas');
	c.width = w;
	c.height = h;
	const ctx = c.getContext('2d');
	ctx.clearRect(0, 0, w, h);
	draw(ctx, w, h);
	const t = new THREE.CanvasTexture(c);
	t.colorSpace = THREE.SRGBColorSpace;
	t.minFilter = THREE.LinearMipmapLinearFilter;
	t.anisotropy = 4;
	return t;
}

/** Places a slot object: zone S on `side` (+1 right, -1 left). */
export function placeInSlot(object, side, elevOffset = 0) {
	const c = zoneCentre(ZONES.S, side);
	placeOnShell(object, c.yaw, c.elev + elevOffset, SHELL_RADIUS);
}

/** Drawn symbols for instrument faces (no glyphs, UI-37). */
export const SYMBOLS = {
	/** S1-05 stain: a dropper over a drop. */
	stain(ctx, s) {
		ctx.strokeStyle = COLORS.text;
		ctx.fillStyle = COLORS.text;
		ctx.lineWidth = s * 0.05;
		ctx.lineCap = 'round';
		ctx.beginPath();
		ctx.moveTo(s * 0.62, s * 0.2);
		ctx.lineTo(s * 0.42, s * 0.48);
		ctx.stroke();
		ctx.fillRect(s * 0.6, s * 0.14, s * 0.12, s * 0.12);
		ctx.beginPath();
		ctx.moveTo(s * 0.4, s * 0.56);
		ctx.quadraticCurveTo(s * 0.3, s * 0.72, s * 0.4, s * 0.8);
		ctx.quadraticCurveTo(s * 0.5, s * 0.72, s * 0.4, s * 0.56);
		ctx.fillStyle = '#9a86c8';
		ctx.fill();
	},
	/** S1-06 show platelets: small lens shapes, one outlined with a tick. */
	platelets(ctx, s) {
		ctx.fillStyle = '#d9d2c4';
		for (const [x, y] of [
			[0.3, 0.32],
			[0.62, 0.28],
			[0.45, 0.62],
			[0.72, 0.66],
		]) {
			ctx.beginPath();
			ctx.ellipse(s * x, s * y, s * 0.08, s * 0.035, 0.4, 0, Math.PI * 2);
			ctx.fill();
		}
		ctx.strokeStyle = COLORS.cyan;
		ctx.lineWidth = s * 0.03;
		ctx.beginPath();
		ctx.arc(s * 0.45, s * 0.62, s * 0.13, 0, Math.PI * 2);
		ctx.stroke();
		ctx.beginPath();
		ctx.moveTo(s * 0.55, s * 0.47);
		ctx.lineTo(s * 0.6, s * 0.52);
		ctx.lineTo(s * 0.7, s * 0.4);
		ctx.stroke();
	},
	/** S1-07 real blood (hold): a stack of overlapping discs. */
	density(ctx, s) {
		for (let i = 0; i < 9; i++) {
			const x = 0.28 + (i % 3) * 0.22;
			const y = 0.28 + Math.floor(i / 3) * 0.22;
			ctx.fillStyle = i % 2 ? '#b3402f' : '#8f2a20';
			ctx.beginPath();
			ctx.ellipse(s * x, s * y, s * 0.13, s * 0.1, 0.3 * i, 0, Math.PI * 2);
			ctx.fill();
		}
	},
	/** S1-08 tracer: a straight line that bends. */
	tracer(ctx, s) {
		ctx.strokeStyle = COLORS.cyan;
		ctx.lineWidth = s * 0.05;
		ctx.lineCap = 'round';
		ctx.beginPath();
		ctx.moveTo(s * 0.3, s * 0.2);
		ctx.quadraticCurveTo(s * 0.8, s * 0.5, s * 0.3, s * 0.8);
		ctx.stroke();
		ctx.strokeStyle = COLORS.dim;
		ctx.setLineDash([s * 0.05, s * 0.05]);
		ctx.beginPath();
		ctx.moveTo(s * 0.3, s * 0.2);
		ctx.lineTo(s * 0.3, s * 0.8);
		ctx.stroke();
	},
};

/**
 * A press or hold target with a drawn symbol, 8 x 8 degrees, in a slot.
 * @param {{ name: string, symbol: (ctx, size) => void, interactions: object,
 *   side?: number, kind?: 'press'|'hold', holdSeconds?: number,
 *   onPress?: Function, onHoldProgress?: Function, onHoldEnd?: Function }} o
 */
export function createSymbolButton(o) {
	const size = spanMetres(FACE_DEG, SHELL_RADIUS);
	const map = canvasTexture((ctx, w) => o.symbol(ctx, w));
	const plate = createTargetPlate({
		name: o.name,
		width: size,
		height: size,
		targets: [{ id: o.name, x: 0, y: 0, w: size, h: size }],
		map,
	});
	plate.mesh.userData.uiShell = true;
	plate.mesh.visible = false;
	placeInSlot(plate.mesh, o.side || 1);
	const target = {
		id: o.name,
		mesh: plate.mesh,
		kind: o.kind || 'press',
		holdSeconds: o.holdSeconds,
		enabled: () => plate.mesh.visible,
		view: {
			setHover: (on) => plate.setHover(o.name, on),
			setPressed: (on) => plate.setPressed(o.name, on),
			setProgress: (p) => plate.setProgress(o.name, p),
		},
		onPress: (source) => o.onPress && o.onPress(source),
		onHoldProgress: (p, source) => o.onHoldProgress && o.onHoldProgress(p, source),
		onHoldEnd: (completed, source) => o.onHoldEnd && o.onHoldEnd(completed, source),
	};
	o.interactions.registerTarget(target);
	return {
		mesh: plate.mesh,
		plate,
		target,
		rect: { x: 0, y: 0, w: size, h: size },
		place(side) {
			placeInSlot(plate.mesh, side);
		},
		show(on) {
			plate.mesh.visible = !!on;
			if (on) o.interactions.makeInert(target, 0.5);
		},
		setHinted(on) {
			plate.setState(o.name, on ? TARGET_STATE.hinted : TARGET_STATE.idle);
		},
		setChosen(on) {
			plate.setState(o.name, on ? TARGET_STATE.chosen : TARGET_STATE.idle);
		},
		tick(t) {
			plate.setTime(t);
		},
	};
}

/**
 * The time dial of S1-01: marks 0 stopped, 1 real speed, 2 slow motion.
 * @param {{ interactions: object, side?: number, onStep: (index, source) => void }} o
 */
export function createTimeDial(o) {
	const name = 'Cockpit_TimeDial';
	const size = spanMetres(FACE_DEG, SHELL_RADIUS);
	const marks = [-80, 0, 80];
	const centre = CANVAS / 2;
	const markR = CANVAS * 0.33;
	const map = canvasTexture((ctx) => {
		ctx.strokeStyle = COLORS.dim;
		ctx.lineWidth = 6;
		ctx.beginPath();
		ctx.arc(centre, centre, CANVAS * 0.42, 0, Math.PI * 2);
		ctx.stroke();
		ctx.fillStyle = COLORS.text;
		ctx.strokeStyle = COLORS.text;
		ctx.lineWidth = 5;
		marks.forEach((a, i) => {
			const x = centre + markR * Math.sin(a * DEG);
			const y = centre - markR * Math.cos(a * DEG);
			ctx.beginPath();
			if (i === 0) ctx.fillRect(x - 11, y - 11, 22, 22);
			else if (i === 1) {
				// two chevrons: fast
				for (const dx of [-9, 5]) {
					ctx.moveTo(x + dx - 6, y - 12);
					ctx.lineTo(x + dx + 6, y);
					ctx.lineTo(x + dx - 6, y + 12);
				}
				ctx.stroke();
			} else {
				// one chevron after a bar: slow
				ctx.fillRect(x - 12, y - 12, 5, 24);
				ctx.moveTo(x - 2, y - 12);
				ctx.lineTo(x + 10, y);
				ctx.lineTo(x - 2, y + 12);
				ctx.stroke();
			}
		});
	});
	const plate = createTargetPlate({
		name: `${name}_Face`,
		width: size,
		height: size,
		targets: [{ id: 'timedial', x: 0, y: 0, w: size, h: size }],
		map,
	});
	const group = new THREE.Group();
	group.name = name;
	group.userData.uiShell = true;
	group.visible = false;
	group.add(plate.mesh);
	const mpp = size / CANVAS;
	const cyan = new THREE.MeshBasicMaterial({ color: 0x62d6e8, toneMapped: false, fog: false });
	const len = markR * mpp * 0.8;
	const pg = new THREE.PlaneGeometry(0.0045, len);
	pg.translate(0, len / 2, 0.002);
	const pointer = new THREE.Mesh(pg, cyan);
	pointer.name = `${name}_Pointer`;
	group.add(pointer);
	const ring = new THREE.Mesh(new THREE.RingGeometry(0.011, 0.0149, 28), cyan);
	ring.name = `${name}_NextMark`;
	group.add(ring);
	placeInSlot(group, o.side || 1);
	let index = 0;
	let lockUntil = 0;
	const now = () => performance.now() / 1000;
	function place() {
		pointer.rotation.z = -marks[index] * DEG;
		const next = index + 1;
		ring.visible = next < marks.length;
		if (ring.visible)
			ring.position.set(markR * Math.sin(marks[next] * DEG) * mpp, markR * Math.cos(marks[next] * DEG) * mpp, 0.002);
		plate.setState('timedial', index >= marks.length - 1 ? TARGET_STATE.chosen : TARGET_STATE.idle);
	}
	place();
	const target = {
		id: 'timedial',
		mesh: plate.mesh,
		enabled: () => group.visible && index < marks.length - 1 && now() >= lockUntil,
		view: {
			setHover: (on) => plate.setHover('timedial', on),
			setPressed: (on) => plate.setPressed('timedial', on),
		},
		onPress: (source) => {
			if (now() < lockUntil || index >= marks.length - 1) return;
			index++;
			lockUntil = now() + LOCK_S;
			place();
			o.onStep(index, source);
		},
	};
	o.interactions.registerTarget(target);
	return {
		group,
		plate,
		target,
		rect: { x: 0, y: 0, w: size, h: size },
		get index() {
			return index;
		},
		get locked() {
			return now() < lockUntil;
		},
		place(side) {
			placeInSlot(group, side);
		},
		show(on) {
			group.visible = !!on;
		},
		set(i) {
			index = Math.max(0, Math.min(marks.length - 1, i));
			place();
		},
		setHinted(on) {
			plate.setState('timedial', on ? TARGET_STATE.hinted : TARGET_STATE.idle);
		},
		tick(t) {
			plate.setTime(t);
		},
	};
}

/** A dark slot face (8 x 8 degrees) for read-out instruments. */
function slotFace(name) {
	const size = spanMetres(FACE_DEG, SHELL_RADIUS);
	const mat = new THREE.MeshBasicMaterial({ color: 0x141a21, toneMapped: false, fog: false });
	mat.name = `${name}_FaceMaterial`;
	const face = new THREE.Mesh(new THREE.PlaneGeometry(size, size), mat);
	face.name = `${name}_Face`;
	return { face, size };
}

/**
 * The scan plate: the scanned cell as a STILL copy (src/bio scan meshes,
 * one instance each), turned a little towards E so its shape reads.
 * A kind left out of `meshes` is an empty slot: `setCell` of that kind
 * shows nothing (Scene 3's plate has only the platelet; render review
 * L-1: no stand-in mesh, so no extra program).
 * @param {{ side?: number, meshes: { rbc?, platelet?, leuko? } }} o
 */
export function createScanPlate(o) {
	const group = new THREE.Group();
	group.name = 'Cockpit_ScanPlate';
	group.userData.uiShell = true;
	group.visible = false;
	const { face, size } = slotFace('Cockpit_ScanPlate');
	group.add(face);
	const m = new THREE.Matrix4();
	const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(1.0, 0.3, 0));
	const shown = {};
	// Each cell is drawn so that it fills about 6 of the 8 degrees.
	const fit = { rbc: (0.75 * size) / 0.156, platelet: (0.6 * size) / 0.072, leuko: (0.75 * size) / 0.166 };
	for (const key of ['rbc', 'platelet', 'leuko']) {
		const mesh = o.meshes[key];
		if (!mesh) continue;
		const s = fit[key];
		m.compose(new THREE.Vector3(0, 0, 0.05), q, new THREE.Vector3(s, s, s));
		mesh.setMatrixAt(0, m);
		mesh.instanceMatrix.needsUpdate = true;
		mesh.count = 1;
		mesh.visible = false;
		group.add(mesh);
		shown[key] = mesh;
	}
	placeInSlot(group, o.side || -1);
	return {
		group,
		place(side) {
			placeInSlot(group, side);
		},
		show(on) {
			group.visible = !!on;
		},
		/** 'red' | 'platelet' | 'white' | null */
		setCell(kind) {
			const key = kind === 'red' ? 'rbc' : kind === 'white' ? 'leuko' : kind === 'platelet' ? 'platelet' : null;
			for (const k of Object.keys(shown)) shown[k].visible = k === key;
		},
	};
}

/**
 * The real-speed screen of S1-01 (UI-05): streaks for at most 3 s, then a
 * still streak picture. The motion is a UV offset (no upload, UI-39).
 */
export function createStreakScreen(o = {}) {
	const group = new THREE.Group();
	group.name = 'Cockpit_StreakScreen';
	group.userData.uiShell = true;
	group.visible = false;
	const { face, size } = slotFace('Cockpit_StreakScreen');
	group.add(face);
	const tex = canvasTexture((ctx, w, h) => {
		ctx.fillStyle = '#3a0d0a';
		ctx.fillRect(0, 0, w, h);
		let seed = 7;
		const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
		for (let i = 0; i < 70; i++) {
			const y = rnd() * h;
			const x = rnd() * w;
			const len = w * (0.2 + 0.5 * rnd());
			const g = ctx.createLinearGradient(x, 0, x + len, 0);
			g.addColorStop(0, 'rgba(201,110,90,0)');
			g.addColorStop(1, 'rgba(214,140,118,0.85)');
			ctx.strokeStyle = g;
			ctx.lineWidth = 2 + rnd() * 3;
			ctx.beginPath();
			ctx.moveTo(x, y);
			ctx.lineTo(x + len, y);
			ctx.stroke();
		}
	});
	tex.wrapS = THREE.RepeatWrapping;
	const mat = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, fog: false });
	mat.name = 'Cockpit_StreakScreen_Material';
	const screen = new THREE.Mesh(new THREE.PlaneGeometry(size * 0.9, size * 0.9), mat);
	screen.name = 'Cockpit_StreakScreen_Image';
	screen.position.z = 0.002;
	group.add(screen);
	placeInSlot(group, o.side || -1);
	let left = 0;
	return {
		group,
		place(side) {
			placeInSlot(group, side);
		},
		show(on) {
			group.visible = !!on;
		},
		/** Streaks for `seconds` (<= 3, UI-05), then still. */
		play(seconds = 3) {
			left = Math.min(3, seconds);
		},
		stop() {
			left = 0;
		},
		get playing() {
			return left > 0;
		},
		update(dt, running) {
			if (left <= 0 || !running) return;
			left -= dt;
			tex.offset.x -= dt * 2.5;
		},
	};
}

/**
 * S1-06: two still bars, near the wall and further in (no words). Under
 * each bar the pictogram of its P1 card (the artery cut across: platelets
 * at the wall / in the middle), drawn once at boot (bio review m-5).
 */
export function createPlateletBars(o = {}) {
	const group = new THREE.Group();
	group.name = 'Cockpit_PlateletBars';
	group.userData.uiShell = true;
	group.visible = false;
	const { face, size } = slotFace('Cockpit_PlateletBars');
	group.add(face);
	const mat = new THREE.MeshBasicMaterial({ color: 0xd9d2c4, toneMapped: false, fog: false });
	const edge = new THREE.MeshBasicMaterial({ color: 0x62d6e8, toneMapped: false, fog: false });
	const bars = [];
	const maxH = size * 0.5;
	const w = size * 0.22;
	const picS = size * 0.34;
	const base = -size * 0.08;
	for (const [i, x] of [
		[0, -size * 0.2],
		[1, size * 0.2],
	]) {
		const g = new THREE.PlaneGeometry(w, 1);
		g.translate(0, 0.5, 0.002);
		const bar = new THREE.Mesh(g, mat);
		bar.name = `Cockpit_PlateletBars_${i === 0 ? 'Wall' : 'Inner'}`;
		bar.position.set(x, base, 0);
		group.add(bar);
		bars.push(bar);
		const pic = crossSectionPicture(i === 0 ? 'wall' : 'centre');
		const tex = canvasTexture((ctx, cw, ch) => pic.draw(ctx, { x: 0, y: 0, w: cw, h: ch }));
		const pm = new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, fog: false });
		pm.name = `Cockpit_PlateletBars_Picto${i}_Material`;
		const picto = new THREE.Mesh(new THREE.PlaneGeometry(picS, picS), pm);
		picto.name = `Cockpit_PlateletBars_${i === 0 ? 'WallPicto' : 'InnerPicto'}`;
		picto.position.set(x, base - picS / 2 - size * 0.03, 0.003);
		group.add(picto);
	}
	// The bars' common base line.
	const wall = new THREE.Mesh(new THREE.PlaneGeometry(size * 0.72, spanMetres(0.2)), edge);
	wall.position.set(0, base - spanMetres(0.1), 0.003);
	wall.name = 'Cockpit_PlateletBars_BaseLine';
	group.add(wall);
	placeInSlot(group, o.side || -1);
	return {
		group,
		place(side) {
			placeInSlot(group, side);
		},
		show(on) {
			group.visible = !!on;
		},
		/** Shares 0..1 of the larger value. */
		set(nearWall, inner) {
			const top = Math.max(nearWall, inner, 1e-6);
			bars[0].scale.y = Math.max(0.01, (nearWall / top) * maxH);
			bars[1].scale.y = Math.max(0.01, (inner / top) * maxH);
		},
	};
}
