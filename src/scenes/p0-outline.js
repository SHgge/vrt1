/**
 * @file S0-06.fbr.2: the object the student predicted in S0-05 (P0), drawn
 * as a grey OUTLINE at its real size beside the red cell of the last dial
 * mark (owner: lesson-designer; art notes T-005 "P0 grey outline").
 *
 * Look (art notes): Panel Text Dim #B9C1C9, never cyan (cyan is the
 * lesson's own marks), no fill, line >= 0.15 degree (0.2 here) at the
 * cell's distance, `toneMapped: false`, fogged so the world fade takes it,
 * in the plane through the cell facing E, to the student's right of it.
 * The INNER edge of the line is the object's true outline, so a line
 * thicker than a small object never makes it look smaller than it is.
 *
 * Sizes (FACTS F-178, F-180; never a number on screen): rice grain about
 * 6 mm long and a third as wide; coin about 2.5 cm across; small plate
 * about 16.5 cm across; table about 1.2 m long and 0.75 m high (top and
 * two legs). The red cell beside them is 15.6 cm at 20,000x (F-156).
 *
 *   const p0 = createP0Outlines({ cellPos, eye });  root.add(p0.group);
 *   p0.show('plate' | 'rice' | 'coin' | 'table' | null)
 */
import * as THREE from 'three';

const DEG = Math.PI / 180;
const CELL_R = 0.078;
const GAP = 0.06;
const LINE_DEG = 0.2;

/** Ring between an ellipse (rx, ry) and the same ellipse grown by w. */
function ellipseStroke(rx, ry, w, segments = 48) {
	const pos = [];
	const idx = [];
	for (let i = 0; i <= segments; i++) {
		const a = (i / segments) * Math.PI * 2;
		const c = Math.cos(a);
		const s = Math.sin(a);
		pos.push(rx * c, ry * s, 0, (rx + w) * c, (ry + w) * s, 0);
		if (i < segments) {
			const k = 2 * i;
			idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
		}
	}
	const g = new THREE.BufferGeometry();
	g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
	g.setIndex(idx);
	return g;
}

/** A frame round the rectangle [x0, x1] x [y0, y1], grown outwards by w. */
function rectStroke(x0, y0, x1, y1, w) {
	const quads = [
		[x0 - w, y1, x1 + w, y1 + w],
		[x0 - w, y0 - w, x1 + w, y0],
		[x0 - w, y0, x0, y1],
		[x1, y0, x1 + w, y1],
	];
	const pos = [];
	const idx = [];
	quads.forEach(([a, b, c, d], i) => {
		pos.push(a, b, 0, c, b, 0, c, d, 0, a, d, 0);
		const k = 4 * i;
		idx.push(k, k + 1, k + 2, k, k + 2, k + 3);
	});
	const g = new THREE.BufferGeometry();
	g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
	g.setIndex(idx);
	return g;
}

/**
 * @param {{ cellPos: THREE.Vector3, eye: THREE.Vector3 }} o
 */
export function createP0Outlines({ cellPos, eye }) {
	const group = new THREE.Group();
	group.name = 'Artery_P0Outline';
	group.position.copy(cellPos);
	group.lookAt(eye);
	const d = cellPos.distanceTo(eye);
	const w = d * Math.tan(LINE_DEG * DEG);
	const mat = new THREE.MeshBasicMaterial({ color: 0xb9c1c9, toneMapped: false, side: THREE.DoubleSide });
	mat.name = 'Artery_P0OutlineMaterial';
	const items = {};
	const beside = (halfW) => CELL_R + GAP + w + halfW;
	const add = (kind, geometries, halfW) => {
		const g = new THREE.Group();
		g.name = `Artery_P0Outline_${kind}`;
		g.position.x = beside(halfW);
		for (const geo of geometries) {
			const m = new THREE.Mesh(geo, mat);
			m.name = `Artery_P0Outline_${kind}_Line`;
			g.add(m);
		}
		g.visible = false;
		group.add(g);
		items[kind] = g;
	};
	add('rice', [ellipseStroke(0.003, 0.001, w, 24)], 0.003);
	add('coin', [ellipseStroke(0.0125, 0.0125, w)], 0.0125);
	add('plate', [ellipseStroke(0.0825, 0.0825, w)], 0.0825);
	// Table seen from the side: top 1.2 m x 4 cm, two legs 0.71 m, the top
	// at the cell's height.
	const legW = 0.05;
	add(
		'table',
		[rectStroke(-0.6, -0.04, 0.6, 0, w), rectStroke(-0.56, -0.75, -0.56 + legW, -0.04, w), rectStroke(0.56 - legW, -0.75, 0.56, -0.04, w)],
		0.6,
	);
	group.visible = false;
	return {
		group,
		/** Line width in metres (audit: >= 0.15 degree at the cell). */
		lineMetres: w,
		show(kind) {
			group.visible = !!kind && !!items[kind];
			for (const k of Object.keys(items)) items[k].visible = k === kind;
		},
	};
}
