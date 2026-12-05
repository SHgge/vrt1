/**
 * @file STAND-INS for the model room's objects (owner: xr-interaction-
 * engineer; the real objects are cell-lookdev-artist's src/bio room,
 * cutaway, hearts, lens and kit, composed by the lesson-designer).
 *
 * `createRoomPlaceholders()` builds plain geometry with the RIGHT NAMES and
 * the RIGHT SIZES and places (UI_RULES part L; src/core/room-layout.js), so
 * the core controllers (room transit, magnifier, heart controls, build kit)
 * can be built and audited before the art exists. Every object carries
 * `userData.placeholder = true`. The lesson-designer replaces the whole
 * object with the real room by passing its own objects to the controllers
 * (each controller takes the hooks listed in docs/agent/tasks/
 * T-007-api-core.md); nothing in the controllers depends on these meshes.
 *
 * Look: flat, deliberately plain (std key, fogged, so the world fade and
 * the calm glass reach them). No textures, no canvas, no new program key
 * beyond the stock std / basic ones.
 *
 * Returned object (all optional for a real replacement):
 *   root                    `Room_Root` (room, exhibits, kit; hidden = inside)
 *   model, ring, hearts { healthy, patient }, gauges, kit bins, pieces
 *   setModelState(state)    'age15' | 'today' | 'blocked' | 'stent' | 'build'
 *   setHeartState(key, s)   'rest' | 'blocked' | 'scar'
 *   setBench(kind)          'exhibit' | 'build' (call under a complete fade)
 *   setSupply(level)        0..1 overlay tint (both hearts)
 *   setCrossCut(key, t)     0..1 cross-fade to the cut form (stand-in: a slab)
 *   setLabels(key, set)     null | 0.. digit markers shown (stand-in: dots)
 *   showPiece(key, t)       0..1 a kit piece appearing on the model
 *   resetPieces()
 *   createLens()            the barrel lens stand-in for src/core/magnifier.js
 *   update(delta, { rate }) beat (rate per minute) and the model's cells;
 *                           still while the session is paused (calm)
 */
import * as THREE from 'three';

import { HEARTS, KIT, MODEL_BAND, ROOM_FURNITURE, cutFacePoint, faceEye, roomPoint, spanAt } from './room-layout.js';
import { getSessionState } from './session-state.js';

function std(color, extra = {}) {
	return new THREE.MeshStandardMaterial({ color, roughness: 0.8, metalness: 0, ...extra });
}

function named(mesh, name) {
	mesh.name = name;
	mesh.userData.placeholder = true;
	return mesh;
}

/** Kit piece colours (stand-in for the classroom kit look, ART_BIBLE K). */
const PIECE_COLORS = Object.freeze({
	wall: 0xb0413e,
	cholesterol: 0xe8c547,
	white: 0xf1efe8,
	platelets: 0xd9c9a3,
	fibrin: 0xe6dccb,
	red: 0xc0392b,
});

export function createRoomPlaceholders() {
	const root = new THREE.Group();
	root.name = 'Room_Root';
	root.userData.placeholder = true;
	const v = new THREE.Vector3();

	// ── Room shell: floor at the seat-frame floor (E - 1.20), walls, ceiling.
	const shellMat = std(0xd9d4c7, { side: THREE.BackSide });
	const shell = named(new THREE.Mesh(new THREE.BoxGeometry(4.8, 3.0, 6.0), shellMat), 'Room_Walls');
	shell.position.set(-0.2, 1.5, -0.5);
	root.add(shell);
	const floor = named(new THREE.Mesh(new THREE.PlaneGeometry(4.8, 6.0), std(0x8c8378)), 'Room_Floor');
	floor.rotation.x = -Math.PI / 2;
	floor.position.set(-0.2, 0.002, -0.5);
	root.add(floor);

	// Window on the LEFT wall (yaw -40..-75, about 3 m).
	const win = ROOM_FURNITURE.window;
	const winC = roomPoint((win.yaw[0] + win.yaw[1]) / 2, (win.elev[0] + win.elev[1]) / 2, win.D, v.clone());
	const windowPane = named(new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.6), std(0xcfe3f0, { emissive: 0x9fb8c8, emissiveIntensity: 0.6 })), 'Room_Window');
	windowPane.position.set(-2.59, Math.max(1.0, winC.y), winC.z);
	windowPane.rotation.y = Math.PI / 2;
	root.add(windowPane);

	// Poster on the RIGHT wall (UI-127: centre yaw +51, elevation +12, 2.8 m).
	const pst = ROOM_FURNITURE.poster;
	const poster = named(new THREE.Mesh(new THREE.PlaneGeometry(pst.sizeM, pst.sizeM), std(0x1d2b4f)), 'Room_Poster');
	roomPoint(pst.yaw, pst.elev, pst.D, poster.position);
	faceEye(poster);
	root.add(poster);

	// Demonstration table: top at E - 0.45, D 1.30 - 2.10, 1.8 m wide.
	const tb = ROOM_FURNITURE.table;
	const tableTop = named(new THREE.Mesh(new THREE.BoxGeometry(tb.widthM, 0.04, tb.farD - tb.nearD), std(0x6b5a48)), 'Room_Table');
	tableTop.position.set(0, tb.topY - 0.02, -(tb.nearD + tb.farD) / 2);
	root.add(tableTop);
	const dock = named(new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.95, 0.06, 40), std(0x3a3f45)), 'Room_Dock');
	dock.position.set(0, 0.03, 0);
	root.add(dock);

	// ── Cutaway model (band X-M): cut face 0.60 x 0.27 at D 1.55, elevation -2..+8.
	const model = new THREE.Group();
	named(model, 'Model_Cutaway');
	root.add(model);
	const faceBottom = cutFacePoint(0, MODEL_BAND.elev[0], MODEL_BAND.D, v.clone()).y;
	const faceTop = cutFacePoint(0, MODEL_BAND.elev[1], MODEL_BAND.D, v.clone()).y;
	const faceH = faceTop - faceBottom;
	const faceW = MODEL_BAND.widthM;
	const faceY = (faceTop + faceBottom) / 2;
	const wallMat = std(0xc46a5a);
	const body = named(new THREE.Mesh(new THREE.BoxGeometry(faceW, faceH, 0.12), wallMat), 'Model_Cutaway_Body');
	body.position.set(0, faceY, -MODEL_BAND.D - 0.06);
	model.add(body);
	const chTop = cutFacePoint(0, MODEL_BAND.channelElev[1], MODEL_BAND.D, v.clone()).y;
	const chBottom = cutFacePoint(0, MODEL_BAND.channelElev[0], MODEL_BAND.D, v.clone()).y;
	const channelMat = std(0x7a1712);
	const channel = named(new THREE.Mesh(new THREE.PlaneGeometry(faceW, chTop - chBottom), channelMat), 'Model_Cutaway_Channel');
	channel.position.set(0, (chTop + chBottom) / 2, -MODEL_BAND.D + 0.002);
	model.add(channel);
	// The deposit: a flattened ellipse on the lower wall, rising into the channel.
	const plaqueMat = std(0xe2c26a);
	const plaque = named(new THREE.Mesh(new THREE.CircleGeometry(1, 40), plaqueMat), 'Model_Cutaway_Deposit');
	plaque.position.set(-0.01, chBottom, -MODEL_BAND.D + 0.004);
	model.add(plaque);
	const clot = named(new THREE.Mesh(new THREE.PlaneGeometry(0.05, chTop - chBottom), std(0x8e1b1b)), 'Model_Cutaway_Clot');
	clot.position.set(0.0, (chTop + chBottom) / 2, -MODEL_BAND.D + 0.005);
	model.add(clot);
	const stand = named(new THREE.Mesh(new THREE.BoxGeometry(0.3, faceBottom - tb.topY, 0.12), std(0x3a3f45)), 'Model_Stand');
	stand.position.set(0, (faceBottom + tb.topY) / 2, -MODEL_BAND.D - 0.06);
	model.add(stand);

	// Enlarged cells moving slowly along the channel (stand-in: 24 discs).
	const cellCount = 24;
	const cells = named(
		new THREE.InstancedMesh(new THREE.CircleGeometry(0.009, 12), std(0xd23a2f, { emissive: 0x3a0806 }), cellCount),
		'Model_Cutaway_Cells',
	);
	cells.frustumCulled = false;
	model.add(cells);
	const cellLane = new Float32Array(cellCount);
	const cellX = new Float32Array(cellCount);
	for (let i = 0; i < cellCount; i++) {
		cellLane[i] = chBottom + 0.012 + ((i * 7) % 11) * ((chTop - chBottom - 0.024) / 10);
		cellX[i] = -faceW / 2 + ((i * 0.37) % 1) * faceW;
	}
	const cellM = new THREE.Matrix4();
	let modelState = 'today';
	let flowOn = true;

	// End ring above the model (band X-R): not a target.
	const ringC = cutFacePoint(0, (ROOM_FURNITURE.ring.elev[0] + ROOM_FURNITURE.ring.elev[1]) / 2, MODEL_BAND.D, v.clone());
	const ring = named(new THREE.Mesh(new THREE.RingGeometry(0.068, 0.135, 48), std(0xc46a5a)), 'Model_Ring');
	ring.position.copy(ringC);
	faceEye(ring);
	model.add(ring);

	// ── Hearts (band X-H) on stands, gauges above (band X-G).
	const hearts = {};
	const heartMats = {};
	const lad = {};
	const cut = {};
	const labelDots = {};
	const gauges = {};
	const heartHome = {};
	const heartShelf = {};
	let supply = 0;
	for (const key of HEARTS.keys) {
		const s = key === 'healthy' ? -1 : 1;
		const c = roomPoint(s * HEARTS.yaw, HEARTS.elev, HEARTS.D, new THREE.Vector3());
		const w = spanAt(HEARTS.wDeg, c);
		const h = spanAt(HEARTS.hDeg, c);
		const g = new THREE.Group();
		named(g, key === 'healthy' ? 'Heart_Healthy' : 'Heart_Patient');
		g.position.copy(c);
		faceEye(g);
		const mat = std(0x9e3b36);
		heartMats[key] = mat;
		const muscle = named(new THREE.Mesh(new THREE.SphereGeometry(0.5, 32, 20), mat), `${g.name}_Muscle`);
		muscle.scale.set(w * 0.95, h * 0.95, w * 0.8);
		g.add(muscle);
		// The LAD territory (front wall, lower left as seen): a patch in front.
		const ladMat = std(0x9e3b36);
		lad[key] = named(new THREE.Mesh(new THREE.CircleGeometry(0.5, 24), ladMat), `${g.name}_LAD`);
		lad[key].scale.set(w * 0.45, h * 0.4, 1);
		lad[key].position.set(-w * 0.05, -h * 0.1, w * 0.41);
		g.add(lad[key]);
		cut[key] = named(new THREE.Mesh(new THREE.RingGeometry(w * 0.16, w * 0.42, 32), std(0xb5554c)), `${g.name}_Cut`);
		cut[key].position.z = w * 0.42;
		cut[key].visible = false;
		g.add(cut[key]);
		const dots = new THREE.Group();
		dots.name = `${g.name}_Labels`;
		for (let i = 0; i < 4; i++) {
			const d = named(new THREE.Mesh(new THREE.CircleGeometry(spanAt(2.4, c) / 2, 20), new THREE.MeshBasicMaterial({ color: 0xf2efe6 })), `${g.name}_Label_${i + 1}`);
			d.position.set(w * (i % 2 ? 0.62 : -0.62), h * (i < 2 ? 0.25 : -0.15), 0.05);
			dots.add(d);
		}
		dots.visible = false;
		labelDots[key] = dots;
		g.add(dots);
		root.add(g);
		hearts[key] = g;
		heartHome[key] = g.position.clone();
		heartShelf[key] = roomPoint(s * ROOM_FURNITURE.backShelfYaw, HEARTS.elev, 2.3, new THREE.Vector3());
		const st = named(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, c.y - h / 2 - tb.topY, 16), std(0x3a3f45)), `${g.name}_Stand`);
		st.position.set(0, -h / 2 - (c.y - h / 2 - tb.topY) / 2, 0);
		st.quaternion.copy(g.quaternion).invert();
		g.add(st);
		// Gauge: a still bar above the heart (1.2 x 3.5 degrees).
		const gc = roomPoint(s * HEARTS.yaw, (HEARTS.gaugeElev[0] + HEARTS.gaugeElev[1]) / 2, HEARTS.D, new THREE.Vector3());
		const gauge = named(new THREE.Mesh(new THREE.PlaneGeometry(spanAt(1.2, gc), spanAt(3.5, gc)), new THREE.MeshBasicMaterial({ color: 0x59636e })), `${g.name}Gauge`);
		gauge.name = key === 'healthy' ? 'Heart_HealthyGauge' : 'Heart_PatientGauge';
		gauge.position.copy(gc);
		faceEye(gauge);
		root.add(gauge);
		gauges[key] = gauge;
	}
	const heartState = { healthy: 'rest', patient: 'rest' };

	// ── Kit (band X-K): six bins in the hearts' places (build bench only).
	const kit = new THREE.Group();
	kit.name = 'Room_Kit';
	kit.visible = false;
	root.add(kit);
	const binBodies = {};
	function addBinBody(key, centre) {
		const w = spanAt(KIT.wDeg, centre);
		const h = spanAt(KIT.hDeg, centre);
		const b = named(new THREE.Mesh(new THREE.BoxGeometry(w * 0.96, h * 0.9, 0.06), std(PIECE_COLORS[key] || 0x888888)), `Room_KitBin_${key}_Body`);
		b.position.copy(centre);
		faceEye(b);
		b.translateZ(-0.035);
		kit.add(b);
		binBodies[key] = b;
	}

	// ── Pieces on the model (build), hidden until placed.
	const pieces = {};
	function addPiece(key, centre, sizeDeg) {
		const m = std(PIECE_COLORS[key] || 0x888888);
		const r = spanAt(sizeDeg, centre) / 2;
		const p = named(new THREE.Mesh(new THREE.CircleGeometry(r * 0.8, 24), m), `Model_Piece_${key}`);
		p.position.copy(centre);
		p.position.z += 0.006;
		p.visible = false;
		model.add(p);
		pieces[key] = p;
	}

	function setModelState(state) {
		modelState = state;
		const narrow = state === 'today' || state === 'blocked' || state === 'stent' ? 0.75 : state === 'age15' ? 0.05 : 0;
		plaque.visible = state !== 'build';
		const chH = chTop - chBottom;
		plaque.scale.set(faceW * 0.3, Math.max(0.002, narrow * chH), 1);
		clot.visible = state === 'blocked';
		flowOn = state !== 'blocked';
		channelMat.color.setHex(state === 'build' ? 0xb0413e : 0x7a1712);
		cells.visible = state !== 'build';
	}
	setModelState('today');

	return {
		root,
		model,
		ring,
		hearts,
		gauges,
		kit,
		pieces,
		binBodies,
		addBinBody,
		addPiece,
		/** Model band numbers for the controllers' stand-in zones. */
		face: { width: faceW, height: faceH, centreY: faceY, channel: [chBottom, chTop] },
		setModelState,
		get modelState() {
			return modelState;
		},
		setHeartState(key, s) {
			heartState[key] = s;
			lad[key].material.color.setHex(s === 'scar' ? 0xd8c7b8 : 0x9e3b36);
		},
		setBench(kind) {
			const build = kind === 'build';
			kit.visible = build;
			for (const key of HEARTS.keys) {
				hearts[key].position.copy(build ? heartShelf[key] : heartHome[key]);
				faceEye(hearts[key]);
				gauges[key].visible = !build;
			}
			if (build) setModelState('build');
		},
		setSupply(level) {
			supply = level;
		},
		setCrossCut(key, t) {
			cut[key].visible = t >= 0.5;
			hearts[key].children[0].visible = t < 0.5;
		},
		setLabels(key, set) {
			labelDots[key].visible = set !== null && set !== undefined;
		},
		showPiece(key, t) {
			const p = pieces[key];
			if (!p) return;
			// No blended fade (render R-K): a visibility cut at the middle of
			// the 0.2 s appear ramp; the art may add a dissolve by uniform.
			p.visible = t >= 0.5;
		},
		resetPieces() {
			for (const key in pieces) pieces[key].visible = false;
		},
		createLens,
		update(delta, { rate = 70 } = {}) {
			const s = getSessionState();
			if (s.paused) return;
			const t = performance.now() / 1000;
			const phase = (t * rate) / 60;
			for (const key of HEARTS.keys) {
				const beat = 0.5 - 0.5 * Math.cos(2 * Math.PI * phase);
				const k = 1 - 0.018 * beat;
				hearts[key].children[0].scale.z = hearts[key].children[0].scale.x * (0.8 / 0.95) * k;
				const still = key === 'patient' && heartState.patient !== 'rest';
				lad[key].scale.z = still ? 1 : k;
				const tint = key === 'patient' ? supply : 0;
				lad[key].material.emissive.setRGB(0.1 * supply, 0.25 * tint, 0.35 * tint);
			}
			if (cells.visible) {
				for (let i = 0; i < cellCount; i++) {
					// Stand-in speeds: the throat (|x| < 0.06) four times faster; stopped when blocked.
					const fast = Math.abs(cellX[i]) < 0.06 && modelState !== 'age15' && modelState !== 'build' ? 4 : 1;
					if (flowOn) cellX[i] += Math.min(delta, 1 / 30) * 0.03 * fast;
					if (cellX[i] > faceW / 2) cellX[i] -= faceW;
					cellM.makeTranslation(cellX[i], cellLane[i], -MODEL_BAND.D + 0.006);
					cells.setMatrixAt(i, cellM);
				}
				cells.instanceMatrix.needsUpdate = true;
			}
		},
	};
}

/**
 * Stand-in barrel lens (ART_BIBLE K.4.3 form A): an opaque rim, a short
 * closed barrel behind it, a back patch and a few cells in it. Nothing in
 * front of the rim plane. `setReveal(t)` hears the magnifier's 0.2 s ramp
 * (0 closed .. 1 open); the magnifier itself cuts the root's visibility at
 * 0.5 (render B1.3: no blended fade, no opacity).
 * Local frame: the rim plane at z = 0 facing +Z (towards E), barrel along -Z.
 */
export function createLens({ outerM, pictureM, depthM }) {
	const group = new THREE.Group();
	group.name = 'Model_Lens';
	group.userData.placeholder = true;
	const rimMat = std(0x8c96a0, { metalness: 0.6, roughness: 0.4 });
	const rim = named(new THREE.Mesh(new THREE.RingGeometry(pictureM / 2, outerM / 2, 64), rimMat), 'Model_Lens_Rim');
	group.add(rim);
	const barrelMat = std(0x5a110e, { side: THREE.BackSide });
	const barrel = named(new THREE.Mesh(new THREE.CylinderGeometry(pictureM / 2, pictureM / 2, depthM, 48, 1, true), barrelMat), 'Model_Lens_Barrel');
	barrel.rotation.x = Math.PI / 2;
	barrel.position.z = -depthM / 2;
	group.add(barrel);
	const content = new THREE.Group();
	content.name = 'Model_Lens_Content';
	content.visible = false;
	group.add(content);
	const back = named(new THREE.Mesh(new THREE.CircleGeometry(pictureM / 2, 48), std(0x831914)), 'Model_Lens_Back');
	back.position.z = -depthM + 0.001;
	content.add(back);
	const cellGeo = new THREE.CircleGeometry(0.0115, 20);
	const cellMat = std(0xd23a2f, { emissive: 0x3a0806 });
	for (let i = 0; i < 9; i++) {
		const c = named(new THREE.Mesh(cellGeo, cellMat), `Model_Lens_Cell_${i}`);
		const a = i * 2.4;
		const r = (pictureM / 2) * 0.25 * (1 + (i % 3));
		c.position.set(Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.6, -depthM * (0.25 + 0.2 * (i % 3)));
		content.add(c);
	}
	// Render B1.3: no blended fade; the magnifier cuts `visible` at the
	// ramp's middle. The content follows the same cut.
	let reveal = 0;
	group.userData.setReveal = (t) => {
		reveal = Math.min(1, Math.max(0, t));
		content.visible = reveal >= 0.5;
	};
	group.userData.getReveal = () => reveal;
	group.userData.content = content;
	group.userData.update = (delta) => {
		if (!content.visible || getSessionState().paused) return;
		const dt = Math.min(delta, 1 / 30);
		for (let i = 1; i < content.children.length; i++) {
			const c = content.children[i];
			c.position.x += dt * 0.012;
			if (c.position.x > pictureM * 0.4) c.position.x -= pictureM * 0.8;
		}
	};
	group.visible = false;
	return group;
}
