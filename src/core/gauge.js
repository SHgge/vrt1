/**
 * @file The pressure gauge of Scene 4 (`Cockpit_PressureGauge`; owner:
 * xr-interaction-engineer; SCENES S4-04, S4-05; ART_BIBLE D.14: READ-OUT
 * slot instrument).
 *
 * A read-only instrument in the READ-OUT slot (zone S, the side opposite
 * the writing hand), 8 x 8 degrees on the UI shell, facing E. Never a
 * target. Drawn marks only: no word, no digit and no unit (UI-43; SCENES
 * S4-04: "the band carries no pressure number"; the number of S4-05 is in
 * the caption). Every part is GEOMETRY, nothing is a canvas, and nothing
 * is redrawn or uploaded per frame (UI-39, PERF_BUDGET E.5):
 *   - a scale of nine short marks on an arc of 240 degrees (from 120
 *     degrees left of straight up to 120 right);
 *   - the MARKED BAND, a thick arc segment in Panel Text Dim: the needle
 *     must stand in it (S4-04);
 *   - the NEEDLE (UI Cyan) on a pivot at the face centre; it shows the
 *     model's pressure 0..1 over the arc;
 *   - THREE TICK PIPS below the pivot (S4-04: "counted by three drawn
 *     ticks"): a ring each, filled when earned.
 * Line widths >= 0.16 degree (UI-80: 3.5 mm at 1.25 m). Colours: Panel
 * Ink face, UI Cyan readings, Panel Text marks (ART_BIBLE C.3).
 *
 * API:
 *   createPressureGauge({ side, band, ticks }) -> {
 *     group, mesh (the face), show(on), place(side), setHinted() (no-op:
 *     never a target), tick() (no-op), update(pressure, ticksEarned),
 *     setBand([lo, hi]), status(), rect: { x, y, w, h } }
 *   side: -1 left (default: the read-out side for a right writing hand).
 */
import * as THREE from 'three';

import { SHELL_RADIUS, ZONES, placeOnShell, spanMetres, zoneCentre } from './layout.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const DEG = Math.PI / 180;
const INK = 0x141a21;
const CYAN = 0x62d6e8;
const TEXT = 0xf2efe6;
const DIM = 0xb9c1c9;
const LINE = spanMetres(0.16, SHELL_RADIUS);
const ARC_DEG = 120;

/** Gauge angle (degrees clockwise from straight up) of a pressure 0..1. */
export function gaugeAngle(p) {
	return -ARC_DEG + 2 * ARC_DEG * Math.min(1, Math.max(0, p));
}

function unlit(hex, name) {
	const m = new THREE.MeshBasicMaterial({ color: hex, toneMapped: false, fog: false });
	m.name = name;
	return m;
}

function strip(geometries) {
	for (const g of geometries)
		for (const n of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(n)) g.deleteAttribute(n);
	return mergeGeometries(geometries);
}

/** Annulus segment between gauge angles a0..a1 (clockwise from up). */
function arcSegment(rIn, rOut, a0, a1, z) {
	// RingGeometry: theta from +X counter-clockwise; gauge: from +Y clockwise.
	const thetaStart = (90 - a1) * DEG;
	const g = new THREE.RingGeometry(rIn, rOut, 32, 1, thetaStart, (a1 - a0) * DEG);
	g.translate(0, 0, z);
	return g;
}

/**
 * @param {{ side?: number, band?: [number, number], ticks?: number }} [o]
 */
export function createPressureGauge({ side = -1, band = [0.62, 0.78], ticks = 3 } = {}) {
	const w = spanMetres(8, SHELL_RADIUS);
	const group = new THREE.Group();
	group.name = 'Cockpit_PressureGauge';
	group.userData.uiShell = true;
	group.visible = false;
	const place = (s) => {
		const c = zoneCentre(ZONES.S, s >= 0 ? 1 : -1);
		placeOnShell(group, c.yaw, c.elev, SHELL_RADIUS);
	};
	place(side);

	const faceMat = unlit(INK, 'Cockpit_PressureGauge_FaceMaterial');
	const markMat = unlit(TEXT, 'Cockpit_PressureGauge_MarkMaterial');
	const bandMat = unlit(DIM, 'Cockpit_PressureGauge_BandMaterial');
	const readMat = unlit(CYAN, 'Cockpit_PressureGauge_ReadingMaterial');

	const face = new THREE.Mesh(new THREE.PlaneGeometry(w, w), faceMat);
	face.name = 'Cockpit_PressureGauge_Face';
	group.add(face);

	const pivotY = w * 0.06;
	const rScale = w * 0.38;
	const markLen = w * 0.06;
	const parts = [];
	for (let i = 0; i <= 8; i++) {
		const a = -ARC_DEG + (2 * ARC_DEG * i) / 8;
		const g = new THREE.PlaneGeometry(LINE, markLen);
		g.translate(0, rScale + markLen / 2, 0);
		g.rotateZ(-a * DEG);
		g.translate(0, pivotY, 0.002);
		parts.push(g);
	}
	const hub = new THREE.CircleGeometry(LINE * 1.8, 16);
	hub.translate(0, pivotY, 0.004);
	parts.push(hub);
	// Tick pip rings.
	const pipR = w * 0.06;
	const pipY = -w * 0.3;
	const pipGap = w * 0.18;
	const pipX = (i) => (i - (ticks - 1) / 2) * pipGap;
	for (let i = 0; i < ticks; i++) {
		const ring = new THREE.RingGeometry(pipR - LINE, pipR, 24);
		ring.translate(pipX(i), pipY, 0.002);
		parts.push(ring);
	}
	const marks = new THREE.Mesh(strip(parts), markMat);
	marks.name = 'Cockpit_PressureGauge_Marks';
	group.add(marks);

	let bandLo = band[0];
	let bandHi = band[1];
	const bandMesh = new THREE.Mesh(new THREE.BufferGeometry(), bandMat);
	bandMesh.name = 'Cockpit_PressureGauge_Band';
	bandMesh.position.y = pivotY;
	group.add(bandMesh);
	function buildBand() {
		bandMesh.geometry.dispose();
		bandMesh.geometry = arcSegment(rScale - w * 0.05, rScale - w * 0.005, gaugeAngle(bandLo), gaugeAngle(bandHi), 0.001);
	}
	buildBand();

	const needleLen = rScale * 0.95;
	const ng = new THREE.PlaneGeometry(spanMetres(0.2, SHELL_RADIUS), needleLen);
	ng.translate(0, needleLen / 2, 0);
	const needle = new THREE.Mesh(ng, readMat);
	needle.name = 'Cockpit_PressureGauge_Needle';
	needle.position.set(0, pivotY, 0.003);
	group.add(needle);

	const pipFill = [];
	for (let i = 0; i < ticks; i++) {
		const m = new THREE.Mesh(new THREE.CircleGeometry(pipR - LINE * 1.5, 20), readMat);
		m.name = `Cockpit_PressureGauge_Tick${i + 1}`;
		m.position.set(pipX(i), pipY, 0.003);
		m.visible = false;
		group.add(m);
		pipFill.push(m);
	}

	let pressure = 0;
	let earned = 0;
	function draw() {
		needle.rotation.z = -gaugeAngle(pressure) * DEG;
		for (let i = 0; i < ticks; i++) pipFill[i].visible = i < earned;
	}
	draw();

	return {
		group,
		mesh: face,
		rect: { x: 0, y: 0, w, h: w },
		show(on) {
			group.visible = !!on;
		},
		place,
		setHinted() {},
		tick() {},
		/** Pressure 0..1 over the arc; ticks earned 0..ticks. No allocation. */
		update(p, t = earned) {
			if (p === pressure && t === earned) return;
			pressure = Math.min(1, Math.max(0, p));
			earned = Math.max(0, Math.min(ticks, Math.floor(t)));
			draw();
		},
		setBand([lo, hi]) {
			bandLo = lo;
			bandHi = hi;
			buildBand();
		},
		get band() {
			return [bandLo, bandHi];
		},
		status() {
			return {
				pressure: Math.round(pressure * 1000) / 1000,
				needleDeg: Math.round(gaugeAngle(pressure) * 10) / 10,
				inBand: pressure >= bandLo - 1e-6 && pressure <= bandHi + 1e-6,
				ticks: earned,
				band: [bandLo, bandHi],
				visible: group.visible,
			};
		},
	};
}
