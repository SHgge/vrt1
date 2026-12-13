/**
 * @file `?dev=hands-kit3`: the hands kit, part 3 (src/bio/hands-kit3.js;
 * T-013, D-063; owner: cell-lookdev-artist; ART_BIBLE V.17; dev-only, inert
 * without the URL parameter; contract in src/dev/scene-blank.js).
 *
 * Every piece on one dev tray (Dusk Blue, the route's room mood), and the
 * two far pieces on the REAL far models at their route V places:
 *   tray   H9: the board (three sockets emptied: plain, 'reduced',
 *          'turned'; two clamps), the rack with three turned tokens, the
 *          pocket holding a kept habit, loose tokens at turn 0 / 0.5 / 1,
 *          one in a glove's pinch mid-turn, two NEXT plates (waiting;
 *          ready and pressed), the age handle (locked at 0; free at 0.6);
 *          H4: two puffers (full; squeezed and empty); H2: two flow cards
 *          (the answer: arrows grown, the token in the middle slot,
 *          ringed; the prediction: the token hovering, corner marks at the
 *          wall slot, arrows at 0.4), a loose arrow token; a board of the
 *          log pictograms (canvas, as the caption card would draw them)
 *   far    H7+ (look=fibrin*): the section at L3 (SECTION_V31) with the
 *          story's torn cap and plug, the web: anchors on the caught
 *          platelets, `stage=` 0..3 of hand threads with their net, the
 *          held red cells 0 / 3 / 8 / 16 (cumulative 3, 5, 8 per stage),
 *          one live trace; H4 (look=release*): the wall close-up (WALL_CU)
 *          with P1 aimed, the pin in P2, and dots in every state
 * Options:
 *   look=  seat (default: the tray from above the seat) | bench | tokens |
 *          pinch | next | handle | puffer | card | cards | icons |
 *          fibrin | fibrinclose | release | releaseclose
 *   stage=0..3   the web's stage (default 3); trace=0 hides the trace
 * Report (`devScene`): draws and triangles per piece, programs, notes.
 */
import * as THREE from 'three';

import { CUTAWAY, CUTAWAY_LAYOUT, STATES as CUT_STATES, SECTION_PIECE, createCutawayCellMaterials, createCutawayModel, cutawaySection } from '../bio/cutaway.js';
import { LEVEL_ENVIRONMENT, applyEnvironment } from '../render/environment.js';
import { LOG_ICONS, createAgeHandle, createArrowToken, createBenchBoard, createBenchToken, createFibrinWeb, createFlowCard, createHabitRack, createHeldRedCells, createNextPlate, createPlaceRings, createPocket, createPuffer, createReleaseDots, drawLogIcon } from '../bio/hands-kit3.js';
import { SECTION_V31, WALL_CU } from '../core/u02-layout.js';
import { WALL_CENTRE_Y, createWallCloseUp } from '../bio/wall-closeup.js';
import { applyRoomStockLights, setBioLightPreset, setRoomMood } from '../bio/lighting.js';
import { createGlove, seatIn } from '../bio/hands-kit.js';
import { SECTION_SCALE } from '../sim/params-v31.js';
import { createCutawayFlow } from '../sim/cutaway.js';
import { createLeukoRuffleTexture } from '../bio/small-cells.js';
import { createSectionStory } from '../sim/section-v31.js';

const DEG = Math.PI / 180;
const E = new THREE.Vector3(0, 1.2, 0);
const DUSK = 0x2a3b4e;
const SLATE = 0x1d2733;

/** The tray sheet: every near piece. */
function buildTray(notes) {
	const g = new THREE.Group();
	g.name = 'Dev_HandsKit3_Tray';
	const all = {};
	const count = (key, item) => (all[key] = item);
	const tray = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.9), new THREE.MeshBasicMaterial({ color: 0x3e5267 }));
	tray.name = 'Dev_Tray';
	tray.rotation.x = -Math.PI / 2;
	tray.position.set(0, 0.86, -0.58);
	g.add(tray);

	// ---- H9: the board (sloped 40 degrees back), the tokens in it ----
	const board = count('board', createBenchBoard());
	board.group.position.set(-0.52, 0.86 + 0.127 * Math.sin(50 * DEG), -0.68);
	board.group.rotation.x = -50 * DEG;
	g.add(board.group);
	const order = [
		['smoke', 'noSmoke'],
		['inactive', 'move'],
		['diet', 'fruit'],
		['pressure', 'share'],
		['cholesterol', 'share'],
		['diabetes', 'share'],
		['weight', 'move'],
		['age', 'age'],
		['family', 'family'],
	];
	const off = { 0: 'empty', 3: 'reduced', 6: 'turned' };
	const docked = [];
	order.forEach(([face, back], i) => {
		const t = count(`token_${face}`, createBenchToken(face, back));
		if (off[i]) {
			board.setSlotMark(i, off[i]);
			docked.push(t);
			return;
		}
		board.slots[i].add(t.group);
	});
	// ---- the rack with the three turned tokens ----
	const rack = count('rack', createHabitRack());
	rack.group.position.set(-0.52, 0.86, -0.36);
	g.add(rack.group);
	docked.forEach((t, k) => {
		t.setTurn(1);
		rack.docks[k].add(t.group);
	});
	// ---- the pocket with a kept habit (standing, leaning back) ----
	const pocket = count('pocket', createPocket());
	pocket.group.position.set(-0.17, 0.92, -0.42);
	pocket.group.rotation.x = -35 * DEG;
	g.add(pocket.group);
	const kept = count('token_kept', createBenchToken('inactive', 'move'));
	kept.setTurn(1);
	pocket.slot.add(kept.group);
	// ---- loose tokens at turn 0 / 0.5 / 1 and one in a pinch mid-turn ----
	[0, 0.35, 1].forEach((k, i) => {
		const t = count(`token_turn${k}`, createBenchToken('smoke', 'noSmoke'));
		t.setTurn(k);
		t.group.position.set(-0.3 + 0.09 * i, 0.9, -0.17);
		t.group.rotation.x = -40 * DEG;
		g.add(t.group);
	});
	const glove = count('glove_pinch', createGlove('right'));
	glove.setPose(0, 1);
	const holder = new THREE.Group();
	holder.name = 'Dev_GloveHolder';
	holder.position.set(-0.02, 1.0, -0.2);
	holder.quaternion.copy(glove.pose.quaternion).invert();
	holder.add(glove.group);
	g.add(holder);
	const pinched = count('token_in_pinch', createBenchToken('pressure', 'share'));
	pinched.setTurn(0.5);
	seatIn(pinched, glove.anchors.pinch);
	// ---- NEXT plates: waiting; ready and half pressed ----
	[false, true].forEach((ready, i) => {
		const n = count(`next_${ready ? 'ready' : 'waiting'}`, createNextPlate());
		n.setReady(ready);
		n.setPress(ready ? 0.5 : 0);
		n.group.position.set(-0.12 + 0.13 * i, 0.89, -0.66);
		n.group.rotation.x = -55 * DEG;
		g.add(n.group);
	});
	// ---- the age handle: locked at 0; free at 0.6 ----
	[0, 0.6].forEach((p, i) => {
		const h = count(`handle_${p}`, createAgeHandle());
		h.setProgress(p);
		h.setLocked(p === 0);
		h.group.position.set(-0.52, 0.86, i ? -0.88 : -0.12);
		g.add(h.group);
	});
	// ---- H4: two puffers (full; squeezed and empty) ----
	[
		[true, 0],
		[false, 1],
	].forEach(([full, sq], i) => {
		const p = count(`puffer_${full ? 'full' : 'empty'}`, createPuffer());
		p.setFull(full);
		p.setSqueeze(sq);
		p.group.position.set(0.5 + 0.13 * i, 0.876, -0.24);
		p.group.rotation.y = 35 * DEG;
		g.add(p.group);
	});
	// ---- H2: the flow cards and the arrow token ----
	const cards = [];
	[
		{ grow: 1, ringed: 'middle', token: 'middle', marks: null },
		{ grow: 0.4, ringed: null, token: 'hover', marks: 'wall' },
	].forEach((s, i) => {
		const c = count(`card_${i ? 'predict' : 'answer'}`, createFlowCard());
		c.setGrow(s.grow);
		c.setRinged(s.ringed);
		c.setSlotMarks(s.marks);
		c.group.position.set(0.24, 0.9, -0.66 + 0.3 * i);
		c.group.rotation.x = -55 * DEG;
		g.add(c.group);
		const tk = count(`arrow_token_${i}`, createArrowToken());
		if (s.token === 'middle') c.slots.middle.add(tk.group);
		else {
			c.slots.wall.add(tk.group);
			tk.group.position.set(0.006, 0.012, 0.03);
			tk.group.rotation.z = 0.25;
		}
		cards.push(c);
	});
	const loose = count('arrow_token_loose', createArrowToken());
	loose.group.position.set(0.42, 0.88, -0.14);
	loose.group.rotation.x = -60 * DEG;
	g.add(loose.group);
	// ---- the log pictograms as the caption card would draw them ----
	const cv = document.createElement('canvas');
	cv.width = 768;
	cv.height = 288;
	const ctx = cv.getContext('2d');
	ctx.fillStyle = '#E4E0D8';
	ctx.fillRect(0, 0, 768, 288);
	LOG_ICONS.forEach((name, i) => {
		drawLogIcon(ctx, name, 8 + 126 * i, 8, 120);
		drawLogIcon(ctx, name, 32 + 126 * i, 160, 64);
	});
	const tex = new THREE.CanvasTexture(cv);
	tex.colorSpace = THREE.SRGBColorSpace;
	const icons = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.12), new THREE.MeshBasicMaterial({ map: tex, fog: false }));
	icons.name = 'Dev_LogIcons';
	icons.position.set(0.56, 0.95, -0.72);
	icons.rotation.x = -30 * DEG;
	g.add(icons);
	notes.push('tray: icons board = drawLogIcon on a dev canvas (the caption card draws them on the route)');
	return { group: g, all, board, rack, cards };
}

/** The far section (route V L3, SECTION_V31) with the story's tear and plug,
 *  and the web on its clot. */
function buildFibrin(q, notes) {
	const V = SECTION_V31;
	const g = new THREE.Group();
	g.name = 'Dev_HandsKit3_Fibrin';
	const model = createCutawayModel({ layout: 'v31', scale: SECTION_SCALE, ring: false, sectionPlace: { R: V.R, elev: V.elev, yaw: V.yaw, tilt: V.tilt } });
	g.add(model.group);
	model.setState('today');
	const ruffle = createLeukoRuffleTexture();
	const flow = createCutawayFlow({ scale: SECTION_SCALE, ruffle, cellMaterials: createCutawayCellMaterials({ ruffle }), art: { section: cutawaySection, states: CUT_STATES }, ends: [SECTION_PIECE.xMin, SECTION_PIECE.xMax] });
	model.anchors.frame.add(flow.group);
	flow.group.position.y = -CUTAWAY_LAYOUT.faceCentreLocalY;
	flow.seek('paleClot', { t: 20 });
	// the art's live numbers (the clot's drawn top comes from its JS twin)
	const live = Object.assign({}, CUT_STATES.today);
	const sim = createSectionStory(flow, { materials: createCutawayCellMaterials({ ruffle }), onArt: (p) => {
			Object.assign(live, p);
			model.setParams(p);
		} });
	// the stage's drawn clot (bio 2.2's closed shares 0.3 / 0.5 / 0.7 / 0.85
	// stand in for the story's fill here: the sim maps them on the route)
	const stage = q.stage !== undefined ? Math.max(0, Math.min(3, Number(q.stage) | 0)) : 3;
	sim.setTear(1);
	sim.setClot([0.3, 0.5, 0.7, 0.85][stage], { live: false });
	g.updateMatrixWorld(true);
	const unit = flow.group.getWorldScale(new THREE.Vector3()).x;
	const web = createFibrinWeb({ unit });
	flow.group.add(web.group);
	const held = createHeldRedCells({ unit, capacity: 16 });
	flow.group.add(held.group);
	// anchors on the clot's CUT FACE (z = 0 of the flow frame, the viewer at
	// +Z): the art's twin at the live numbers gives the clot's span at each
	// x (lumenBottom .. clotTop); a 5 x 3 grid inside it. (The story's
	// platelets lie where the surface was at their birth, buried in the
	// grown clot; and the flat top behind the cut is seen edge-on.)
	const sec = {};
	// only where the clot is THICK (over half the lumen's radius): the
	// clot arches over a convex mound, and a chord between two anchors on
	// its thin flank dips under the surface (over the cap and the core)
	let xs = [];
	for (const thick of [0.5, 0.25]) {
		xs = [];
		for (let k = 0; k <= 60; k++) {
			const x = CUTAWAY.crackX - 0.03 + (0.24 * k) / 60;
			cutawaySection(x, live, sec);
			if (sec.hc > thick * sec.r) xs.push(x);
		}
		if (xs.length >= 8) break;
	}
	// downstream of the tear where the span allows (the lipid core's drawn
	// mound bulges out of the cut face over the pale head's flank)
	let x0 = xs.length ? xs[0] : CUTAWAY.crackX;
	if (xs.length && xs[xs.length - 1] - Math.max(x0, CUTAWAY.crackX + 0.005) >= 0.06) x0 = Math.max(x0, CUTAWAY.crackX + 0.005);
	const x1 = xs.length ? xs[xs.length - 1] : CUTAWAY.crackX + 0.1;
	const n = 15;
	const faceZ = 0.0012;
	const onFace = (x, f, out) => {
		cutawaySection(x, live, sec);
		out[0] = x;
		out[1] = sec.lumenBottom + sec.hc * f;
		out[2] = faceZ;
		return out;
	};
	const q3 = [0, 0, 0];
	// 5 columns x 3 rows along the clot's crescent (it arches over the
	// mound, so threads only join NEIGHBOUR columns: a chord across two
	// columns would cut over the cap and the core)
	for (let i = 0; i < n; i++) {
		const col = i % 5;
		const row = (i / 5) | 0;
		const x = x0 + (x1 - x0) * (0.08 + (0.84 * (col + 0.3 * (row % 2) - 0.15)) / 4);
		onFace(x, [0.36, 0.6, 0.84][row], q3);
		web.setAnchor(i, q3[0], q3[1], q3[2]);
	}
	// the hand threads of three stages, anchor to anchor: a cross between
	// two neighbour columns per stage (tear side, middle, downstream)
	const pairs = [
		[0, 6],
		[5, 1],
		[7, 13],
		[12, 8],
		[3, 9],
		[8, 4],
	];
	const p = [0, 0, 0];
	const b = [0, 0, 0];
	for (let t = 0; t < 2 * stage; t++) {
		const [i, j] = pairs[t];
		web.anchorAt(i % n, p);
		web.anchorAt(j % n, b);
		web.setThread(t, p[0], p[1], p[2], b[0], b[1], b[2], 1);
		if (t % 2 === 1) {
			web.weave((t + 1) / 2);
			web.setNetGrow((t + 1) / 2, 1);
		}
	}
	// the next thread forming (the trace runs ahead of the hand)
	if (stage < 3 && q.trace !== '0') {
		const [i, j] = pairs[2 * stage];
		web.anchorAt(i % n, p);
		web.anchorAt(j % n, b);
		web.setThread(2 * stage, p[0], p[1], p[2], b[0], b[1], b[2], 0.45);
		web.setTrace(p[0], p[1], p[2], b[0], b[1], b[2], 1);
		web.setAnchorState(i % n, 'start');
		web.setAnchorState(j % n, 'near');
	}
	// held red cells: 3 / 5 / 8 brought after the stages (cumulative)
	const shown = [0, 3, 8, 16][stage];
	for (let i = 0; i < 16; i++) {
		const h = (k) => {
			const v = Math.sin((i * 7 + k) * 127.1) * 43758.5453;
			return v - Math.floor(v);
		};
		// caught in the web: on the cut face between the anchors, turned
		// mostly towards the viewer (+Z) with a little tumble
		onFace(x0 + (x1 - x0) * (0.12 + 0.76 * h(4)), 0.2 + 0.7 * h(5), q3);
		held.setCell(i, q3[0], q3[1], faceZ + 0.0035, 0.5 * (h(1) - 0.5), 0.5 * (h(2) - 0.5), 1, h(3) * 6);
	}
	held.setCount(shown);
	notes.push(`fibrin: stage ${stage}, ${n} anchors on the clot's cut face x ${x0.toFixed(3)}..${x1.toFixed(3)}, unit ${unit.toFixed(3)}, held red cells ${shown}`);
	return { group: g, model, flow, sim, web, held, stage };
}

/** The far wall close-up (route V L3W, WALL_CU) with the rings and dots. */
function buildRelease(notes) {
	const P = WALL_CU;
	const cu = createWallCloseUp({ age: 15 });
	const pivot = new THREE.Group();
	pivot.name = 'Dev_HandsKit3_Release';
	pivot.position.set(0, E.y + P.R * Math.sin(P.elev * DEG), -P.R * Math.cos(P.elev * DEG));
	pivot.rotation.x = (P.elev + P.tilt) * DEG;
	cu.group.position.y = -WALL_CENTRE_Y;
	pivot.add(cu.group);
	const Z = cu.zones;
	const rings = createPlaceRings();
	cu.anchors.particles.add(rings.group);
	const p1 = [Z.patch.x0 - 0.16, Z.patch.cz];
	const p2 = [Z.patch.cx, Z.patch.cz];
	rings.setPlace(0, ...p1);
	rings.setPlace(1, ...p2);
	rings.setRing(0, 'aimed');
	rings.setRing(1, 'idle');
	rings.setPin(1);
	const dots = createReleaseDots({ closeUp: cu });
	const L = cu.layers(15);
	const cr = Z.crossings;
	const near = (x) => cr.reduce((a, c) => (Math.abs(c.x - x) < Math.abs(a.x - x) ? c : a), cr[0]);
	let i = 0;
	// in the blood above P1 (carried), two on their way in
	for (let k = 0; k < 4; k++) dots.setDot(i++, p1[0] + 0.03 * k - 0.05, Z.channel.y0 + 0.012 + 0.012 * (k % 2), p1[1] + 0.01 * k, 'blood');
	// crossing THROUGH a lining cell at the front edge (P2's patch)
	const c1 = near(p2[0] - 0.04);
	const c2 = near(p1[0]);
	dots.setDot(i++, c1.x, (Z.lining.y + Z.lining.bottomY) / 2, 0.002, 'crossing');
	dots.setDot(i++, c2.x, (Z.lining.y + Z.lining.bottomY) / 2, 0.002, 'crossing');
	// stayed in the wall under P2 (with their rings), one under P1
	for (let k = 0; k < 4; k++) dots.setDot(i++, p2[0] - 0.05 + 0.035 * k, L.deepY0 - 0.01 - 0.008 * (k % 2), 0.002, 'stayed');
	dots.setDot(i++, p1[0] + 0.02, L.restY0 - 0.02, 0.002, 'stayed');
	// one that left the wall again, back in the blood over P2
	dots.setDot(i++, p2[0] + 0.07, Z.channel.y0 + 0.02, 0.002, 'left');
	notes.push(`release: P1 at x ${p1[0].toFixed(3)}, P2 at x ${p2[0].toFixed(3)} (patch ${Z.patch.x0.toFixed(3)}..${Z.patch.x1.toFixed(3)}), dot ${(dots.radius * 2000).toFixed(1)} mm, ${cr.length} crossing spots`);
	return { group: pivot, cu, rings, dots };
}

export function startDevScene(globals, frameHooks, options) {
	const started = performance.now();
	const { scene, camera, renderer, controls } = globals;
	const q = (options.params && options.params.query) || {};
	const look = q.look || 'seat';
	const notes = [];
	const launch = scene.getObjectByName('UI_LaunchPanel');
	if (launch) launch.visible = false;
	applyRoomStockLights(scene.getObjectByName('Light_Key'), scene.getObjectByName('Light_Hemisphere'));
	setBioLightPreset('room');
	setRoomMood('v4');
	if (!scene.fog) {
		scene.fog = new THREE.Fog(0xffffff, 60, 120);
		notes.push('dev: THREE.Fog created');
	}
	const far = look.startsWith('fibrin') || look.startsWith('release');
	try {
		applyEnvironment(scene, LEVEL_ENVIRONMENT.L3);
	} catch (e) {
		notes.push(`environment: ${e.message}`);
	}
	const bg = far ? SLATE : DUSK;
	scene.background = new THREE.Color(bg);
	scene.fog.color.setHex(bg);
	scene.fog.near = 60;
	scene.fog.far = 120;
	for (const c of scene.children) if (c.name !== 'Lights' && !c.isLight && !c.isCamera) c.visible = false;
	const cockpit = scene.getObjectByName('Cockpit_Root');
	if (cockpit) cockpit.visible = false;
	const root = new THREE.Group();
	root.name = 'Dev_HandsKit3';
	scene.add(root);

	const tray = buildTray(notes);
	root.add(tray.group);
	let fib = null;
	let rel = null;
	if (look.startsWith('fibrin')) {
		fib = buildFibrin(q, notes);
		root.add(fib.group);
		frameHooks.push((delta) => {
			fib.flow.update(Math.min(delta, 0.05));
			fib.sim.update(0);
		});
	}
	if (look.startsWith('release')) {
		rel = buildRelease(notes);
		root.add(rel.group);
	}
	tray.group.visible = !far;

	function setView() {
		const views = {
			seat: [[0, 1.5, 0.4], [0, 0.9, -0.5], 52],
			bench: [[-0.45, 1.3, -0.1], [-0.45, 0.92, -0.5], 46],
			tokens: [[-0.22, 1.12, 0.06], [-0.2, 0.9, -0.2], 34],
			pinch: [[0.0, 1.2, 0.12], [-0.03, 1.0, -0.22], 28],
			next: [[-0.06, 1.18, -0.36], [-0.06, 0.9, -0.66], 34],
			handle: [[-0.52, 1.1, 0.16], [-0.52, 0.88, -0.12], 34],
			puffer: [[0.56, 1.08, 0.0], [0.56, 0.88, -0.25], 30],
			card: [[0.24, 1.2, -0.42], [0.24, 0.9, -0.66], 34],
			cards: [[0.24, 1.3, -0.08], [0.24, 0.9, -0.5], 42],
			icons: [[0.56, 1.1, -0.5], [0.56, 0.95, -0.72], 30],
		};
		let pos = E.clone();
		let target = new THREE.Vector3(0, 1.0, -1.2);
		let fov = 60;
		if (views[look]) {
			const [p, t, f] = views[look];
			pos = new THREE.Vector3(...p);
			target = new THREE.Vector3(...t);
			fov = f;
		}
		if (fib) {
			// the anchors' middle (60 degrees: about the headset's 15 px a degree)
			root.updateMatrixWorld(true);
			const c = new THREE.Vector3();
			const a = [0, 0, 0];
			const n = fib.web.stats().anchors;
			for (let i = 0; i < n; i++) c.add(fib.flow.group.localToWorld(new THREE.Vector3(...fib.web.anchorAt(i, a))));
			target = c.multiplyScalar(1 / Math.max(1, n));
			fov = look === 'fibrinclose' ? 16 : 60;
		}
		if (rel) {
			root.updateMatrixWorld(true);
			const Z = rel.cu.zones;
			target = rel.cu.anchors.particles.localToWorld(new THREE.Vector3(Z.patch.cx - 0.08, -0.03, 0));
			fov = look === 'releaseclose' ? 24 : 56;
		}
		camera.position.copy(pos);
		camera.fov = Number(q.fov) || fov;
		camera.near = 0.02;
		camera.updateProjectionMatrix();
		camera.lookAt(target);
		if (controls && controls.target) {
			controls.target.copy(target);
			controls.update();
		}
	}
	setView();
	// the far models place themselves on their first frames: aim again then
	let aimed = 0;
	frameHooks.push(() => {
		if (aimed++ === 3) setView();
	});

	function stats() {
		const out = { draws: 0, triangles: 0, items: {} };
		const add = (key, item) => {
			const st = item.stats();
			out.draws += st.draws;
			out.triangles += st.triangles;
			out.items[key] = st;
		};
		for (const [key, item] of Object.entries(tray.all)) add(key, item);
		if (fib) {
			add('fibrinWeb', fib.web);
			add('heldRedCells', fib.held);
		}
		if (rel) {
			add('placeRings', rel.rings);
			add('releaseDots', rel.dots);
		}
		return out;
	}
	return {
		ready: Promise.resolve(true).then(() => (setView(), true)),
		report: () => {
			const info = renderer.info;
			const programs = (info.programs || []).map((p) => p.name);
			return {
				name: 'hands-kit3',
				look,
				kit3: stats(),
				fibrinKF: fib ? { at145: fib.web.factorAt(145), threadMm: fib.web.stats().threadMm } : null,
				lastFrame: { calls: info.render.calls, triangles: info.render.triangles, textures: info.memory.textures },
				programs: { total: programs.length, list: programs },
				buildMs: Math.round(performance.now() - started),
				notes,
			};
		},
	};
}
