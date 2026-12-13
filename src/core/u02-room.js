/**
 * @file The Update 02 body room's layout and its level targets (owner:
 * xr-interaction-engineer; T-008 Wave B; UI_RULES UI-151, UI-153..UI-158,
 * J.17). Placeholders with the RIGHT NAMES, sizes and places where the art
 * is not there yet; every look is cell-lookdev-artist's.
 *
 *   const room = createU02Room({ interactions, cockpit, body, heart, onEvent });
 *   scene.add(room.root);                 // `Room_U02` (seat frame)
 *   room.setLevel('L0' .. 'L4');          // ONLY in a covered frame (the level fade's swap)
 *   room.offer(['Body_Heart']);           // the level targets offered in this step (others hidden)
 *   room.anchors('L1');                   // { heart, spot } seat-frame points (level controller)
 *   room.update(delta);                   // per frame: hover marks, calm hide of the skin
 *
 * What it builds:
 *   `Room_U02`          the room root (seat frame; placed with the world by UI-02)
 *   `Room_Set`          floor, plinth and logo: moved with the body world by
 *                       the approach (`applyGlide`, D-047), identity at rest
 *   `Room_U02_Floor`    the floor pool (D-048; V4 mood D-054 (4)): r 3.2 m
 *                       round the plinth, FLOOR_POOL.inner #3E5267 fading to
 *                       render's route V clear colour (ROUTE_V_SLATE, now
 *                       Dusk Blue #2A3B4E), read at build
 *   `Room_Plinth`       the plinth, 0.06 m (J.17 ruling 2), under the soles at D 2.0
 *   `Body_Root`         the body anchor: body frame -> seat frame, the level
 *                       transform of `solveBodyLevels` (L0 life size on the
 *                       plinth; L1 2.5x, L2 5x round the still student)
 *   `Body_Placeholder`  stand-in body + heart if no `body` is passed
 *   `Room_Logo`         the school logo on the far wall (UI-154), fogged
 *   `Cockpit_Badge`     the badge (UI-155 as re-ruled by D-047): on the still
 *                       UI layer (`badgeParent`), bottom right under the
 *                       bar's row; never head-locked, never a target, fog
 *                       off (rest frame)
 *   level targets       still proxies (UI-62) with a locator ring and
 *                       hover brackets: `Body_Heart` (L0), `Body_Artery_Exit`
 *                       (L0, V1-01), `Model_Heart_Patient` (L1),
 *                       `Model_Heart_LAD` (L1, L2: the plaque place, the
 *                       next level's spot; at L2 also the section ring ->
 *                       L3), `Body_Return` (L2 -> the body) and
 *                       `Section_Heart` (L3 -> the heart; T-009). Hidden
 *                       unless offered (a hidden target never takes the ray).
 *
 * Body skin draw range (render, T-008-api-render.md): `body.userData.
 * setLevel(id)` is called with 'L0' | 'L1' | 'L2' | 'L3' | 'L4' | 'calm'
 * ONLY in a covered frame: the level swap, and the calm glass complete
 * (hidden in calm, restored while the glass is still complete on the way
 * out). L0 / L1 all, L2 lungs only, L3 / L4 / calm hidden is the art's
 * implementation of that call.
 */
import * as THREE from 'three';

import { BADGE, BODY, FLOOR_POOL, HEART_PROXY, LOGO, LOGO_URL, RING_OUT, RING_SECTION, ZOOM, applyBodyTransform, dirOf, solveBodyLevels, u02Point } from './u02-layout.js';
import { MARK_COLORS, bracketGeometry, hitPlane, markMaterial, markMesh, ringGeometry } from './room-marks.js';
import { getSessionState, subscribeSessionState } from './session-state.js';
import { ROUTE_V_SLATE } from '../render/environment.js';
import { WORLD_MIX_UNIFORMS } from './fade.js';
import { faceEye } from './room-layout.js';
import { shellPoint } from './layout.js';

const DEG = Math.PI / 180;

/** Width in metres of `deg` seen at the point p from E. */
function spanAtPoint(deg, p) {
	const r = Math.hypot(p.x, p.y - 1.2, p.z);
	return 2 * r * Math.tan((deg * DEG) / 2);
}

/** The logo drawn ONCE into a 256 x 256 canvas (one upload; UI-39). */
function logoTexture(url, maxChannel, onReady) {
	const canvas = document.createElement('canvas');
	canvas.width = canvas.height = 256;
	const ctx = canvas.getContext('2d');
	ctx.fillStyle = '#1d2a4a'; // the logo's own navy until the image is drawn
	ctx.fillRect(0, 0, 256, 256);
	const tex = new THREE.CanvasTexture(canvas);
	tex.colorSpace = THREE.SRGBColorSpace;
	tex.anisotropy = 4;
	const img = new Image();
	img.decoding = 'async';
	img.onload = () => {
		ctx.drawImage(img, 0, 0, 256, 256);
		// UI-154 / UI-155: brightest channel capped (never pure white)
		const d = ctx.getImageData(0, 0, 256, 256);
		const k = maxChannel / 255;
		for (let i = 0; i < d.data.length; i += 4) {
			d.data[i] *= k;
			d.data[i + 1] *= k;
			d.data[i + 2] *= k;
		}
		ctx.putImageData(d, 0, 0);
		tex.needsUpdate = true;
		if (onReady) onReady(true);
	};
	img.onerror = () => {
		console.warn('[core] u02 logo not decoded', url);
		if (onReady) onReady(false);
	};
	img.src = url;
	return tex;
}

/** D-048: the floor pool's radial gradient, drawn ONCE (one upload). */
function poolTexture({ inner, rim, innerShare }) {
	const canvas = document.createElement('canvas');
	canvas.width = canvas.height = 128;
	const ctx = canvas.getContext('2d');
	const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
	g.addColorStop(0, inner);
	g.addColorStop(innerShare, inner);
	g.addColorStop(1, rim);
	ctx.fillStyle = rim;
	ctx.fillRect(0, 0, 128, 128);
	ctx.fillStyle = g;
	ctx.fillRect(0, 0, 128, 128);
	const tex = new THREE.CanvasTexture(canvas);
	tex.colorSpace = THREE.SRGBColorSpace;
	return tex;
}

function createBodyPlaceholder(heart) {
	const g = new THREE.Group();
	g.name = 'Body_Placeholder';
	g.userData.placeholder = true;
	const mat = new THREE.MeshLambertMaterial({ color: 0xf2efea, transparent: true, opacity: 0.28, depthWrite: false });
	mat.name = 'Body_PlaceholderMaterial';
	const part = (geo, x, y, z) => {
		const m = new THREE.Mesh(geo, mat);
		m.position.set(x, y, z);
		g.add(m);
		return m;
	};
	part(new THREE.CapsuleGeometry(0.15, 0.5, 4, 12), 0, 1.2, 0); // torso
	part(new THREE.SphereGeometry(0.11, 16, 12), 0, 1.58, 0); // head
	for (const s of [-1, 1]) {
		part(new THREE.CapsuleGeometry(0.06, 0.75, 4, 8), s * 0.1, 0.45, 0); // legs
		const arm = part(new THREE.CapsuleGeometry(0.04, 0.6, 4, 8), s * 0.24, 1.08, 0);
		arm.rotation.z = s * 19 * DEG;
	}
	const hm = new THREE.MeshLambertMaterial({ color: 0x9c2a2a });
	hm.name = 'Body_HeartPlaceholderMaterial';
	const h = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 12), hm);
	h.name = 'Body_HeartPlaceholder';
	h.position.fromArray(heart.centre);
	h.scale.set(1, 1.25, 0.85);
	g.add(h);
	return g;
}

/**
 * @param {{
 *   interactions: object, cockpit: THREE.Object3D,
 *   body?: THREE.Object3D,        // art's body (Body_Shell / Body_Skin, vessels, heart), BODY frame
 *   heart?: { centre, min, max, spot, exit? },   // body-frame numbers of the in-body heart
 *   logoUrl?: string,
 *   isReady?: () => boolean,      // level controller ready (no fade, lock-out over)
 *   onEvent?: (e: object) => void,
 * }} options
 */
export function createU02Room({ interactions, cockpit, badgeParent = null, body = null, heart = BODY.heart, logoUrl = LOGO_URL, isReady = () => true, onEvent = () => {} }) {
	const root = new THREE.Group();
	root.name = 'Room_U02';

	const solved = solveBodyLevels(heart);
	if (!solved.ok) console.warn('[core] u02 level placement:', solved.why || 'cutaway direction / skin distance outside the rule', solved.rows);

	// ── Floor pool, plinth (D-048, deep slate room) ─────────────────────
	// An opaque floor POOL round the plinth that fades into the clear
	// colour at its rim (no flat floor edge): MeshBasic + one 128 x 128
	// canvas (drawn once), fog on, not tone mapped = the logo's program key
	// (0 new programs). 4 mm under the soles' plane so the student's own
	// floor disc (`Cockpit_Floor`, tracked floor) never fights it.
	// V4 (D-054 (4)): the rim is the clear colour render sets (dusk or slate).
	const floorMat = new THREE.MeshBasicMaterial({ map: poolTexture({ ...FLOOR_POOL, rim: `#${ROUTE_V_SLATE.toString(16).padStart(6, '0')}` }), fog: true, toneMapped: false });
	floorMat.name = 'Room_U02_FloorMaterial';
	// T-009 (D-047): the room's own set (floor, plinth, logo) in one group
	// that the APPROACH moves with the body world from L0 (`applyGlide`);
	// identity at rest, reset in every covered swap (`setLevel`).
	const roomSet = new THREE.Group();
	roomSet.name = 'Room_Set';
	root.add(roomSet);
	const floor = new THREE.Mesh(new THREE.CircleGeometry(FLOOR_POOL.radiusM, 64), floorMat);
	floor.name = 'Room_U02_Floor';
	floor.rotation.x = -Math.PI / 2;
	floor.position.set(0, -0.004, -BODY.D);
	roomSet.add(floor);
	const plinthMat = new THREE.MeshLambertMaterial({ color: FLOOR_POOL.plinth });
	plinthMat.name = 'Room_PlinthMaterial';
	const plinth = new THREE.Mesh(new THREE.CylinderGeometry(BODY.plinthRadiusM, BODY.plinthRadiusM, BODY.plinthM, 40), plinthMat);
	plinth.name = 'Room_Plinth';
	plinth.position.set(0, BODY.plinthM / 2, -BODY.D);
	roomSet.add(plinth);

	// ── The body anchor ─────────────────────────────────────────────────
	const bodyRoot = new THREE.Group();
	bodyRoot.name = 'Body_Root';
	const bodyContent = body || createBodyPlaceholder(heart);
	bodyRoot.add(bodyContent);
	root.add(bodyRoot);
	applyBodyTransform(bodyRoot, solved.levels.L0);

	// ── The logo on the far wall (UI-154) and the badge (UI-155) ─────────
	let logoReady = false;
	const tex = logoTexture(logoUrl, LOGO.maxChannel, (ok) => {
		logoReady = ok;
		onEvent({ type: 'logo', ok });
	});
	const logoMat = new THREE.MeshBasicMaterial({ map: tex, fog: true, toneMapped: false });
	logoMat.name = 'Room_LogoMaterial';
	const lp = u02Point(LOGO.yaw, LOGO.elev, LOGO.D);
	const logoSize = spanAtPoint(LOGO.sizeDeg, lp);
	const logo = new THREE.Group();
	logo.name = 'Room_Logo';
	const logoPic = new THREE.Mesh(new THREE.PlaneGeometry(logoSize, logoSize), logoMat);
	logoPic.name = 'Room_Logo_Picture';
	const frameMat = new THREE.MeshLambertMaterial({ color: 0x9aa0a6 });
	frameMat.name = 'Room_LogoFrameMaterial';
	const fw = spanAtPoint(LOGO.frameDeg, lp);
	const frame = new THREE.Mesh(new THREE.PlaneGeometry(logoSize + 2 * fw, logoSize + 2 * fw), frameMat);
	frame.name = 'Room_Logo_Frame';
	frame.position.z = -0.005;
	logo.add(frame, logoPic);
	logo.position.copy(lp);
	faceEye(logo);
	roomSet.add(logo);

	const badgeMat = new THREE.MeshBasicMaterial({ map: tex, fog: false, toneMapped: false, color: 0xd0d0d0 });
	badgeMat.name = 'Cockpit_BadgeMaterial';
	// T-009 (D-047 (3)): the console is gone at L0-L3, so the badge stands
	// on the still UI layer (`badgeParent`, route V's `UI_Far`; else the
	// cockpit), on the 1.25 m shell, bottom right under the bar's row,
	// facing E; sized for BADGE.sizeDeg (UI-155 as re-ruled, J.20 ruling 3).
	const badgeR = BADGE.R;
	const badgeSize = 2 * badgeR * Math.tan((BADGE.sizeDeg * DEG) / 2);
	const badge = new THREE.Mesh(new THREE.PlaneGeometry(badgeSize, badgeSize), badgeMat);
	badge.name = 'Cockpit_Badge';
	shellPoint(BADGE.yaw, BADGE.elev, badgeR, badge.position);
	badge.lookAt(0, 1.2, 0);
	badge.userData.notATarget = true; // UI-155: no plate, hover, sound or haptic; the ray passes
	badge.raycast = () => {};
	if (badgeParent) badgeParent.add(badge);
	else if (cockpit) cockpit.add(badge);

	// ── Level targets ───────────────────────────────────────────────────
	const toSeat = (t, p) => new THREE.Vector3(t.position[0] + t.factor * p[0], t.position[1] + t.factor * p[1], t.position[2] + t.factor * p[2]);
	const heartBoxCorners = (t) => {
		const out = [];
		for (const x of [heart.min[0], heart.max[0]]) for (const y of [heart.min[1], heart.max[1]]) for (const z of [heart.min[2], heart.max[2]]) out.push(toSeat(t, [x, y, z]));
		return out;
	};
	const exitBody = heart.exit || [0.005, 1.4, 0.02];
	const band = ZOOM.targetBand;
	const targets = [];
	const shown = new Set();
	const hoverMat = markMaterial(MARK_COLORS.cyan);
	hoverMat.name = 'Body_TargetHoverMaterial';
	const ringMat = markMaterial(MARK_COLORS.cyan);
	ringMat.name = 'Body_TargetRingMaterial';

	/** A still proxy at (yaw, elev) of w x h degrees, at horizontal D. */
	function addTarget({ id, level, yaw, elev, wDeg, hDeg, D, ring = true, elevMin = band.elev[0] }) {
		// Clip to the route-V target band (J.17 ruling 3), never below 3 x 3
		// (`elevMin`: J.20 ruling 10's lower floor for `Section_Heart` only).
		const e0 = Math.max(elevMin, elev - hDeg / 2);
		const e1 = Math.min(band.elev[1], elev + hDeg / 2);
		const y0 = Math.max(band.yaw[0], yaw - wDeg / 2);
		const y1 = Math.min(band.yaw[1], yaw + wDeg / 2);
		const ce = (e0 + e1) / 2;
		const cy = (y0 + y1) / 2;
		const c = u02Point(cy, ce, D);
		const w = spanAtPoint(y1 - y0, c);
		const h = spanAtPoint(e1 - e0, c);
		const g = new THREE.Group();
		g.name = `${id}_${level}_Marks`;
		g.position.copy(c);
		faceEye(g);
		const plane = hitPlane(w, h, `${id}_${level}_Proxy`);
		const line = spanAtPoint(0.2, c);
		const thin = markMesh(bracketGeometry(w, h, Math.min(w, h) * 0.25, line), hoverMat, `${id}_${level}_Hover`);
		thin.visible = false;
		g.add(plane, thin);
		let ringMesh = null;
		if (ring) {
			const r = Math.hypot(e1 - e0, y1 - y0) * 0.5;
			const dist = Math.hypot(c.x, c.y - 1.2, c.z);
			ringMesh = markMesh(ringGeometry(Math.max(3, Math.min(r * 1.2, Math.min(e1 - e0, y1 - y0) + 1)), 0.2, dist), ringMat, `${id}_${level}_Ring`);
			ringMesh.visible = false;
			g.add(ringMesh);
		}
		g.visible = false;
		root.add(g);
		const entry = {
			id,
			level,
			group: g,
			plane,
			thin,
			ringMesh,
			rect: { yaw: [y0, y1], elev: [e0, e1], D },
			ringOn: false,
			target: null,
		};
		entry.target = {
			id,
			mesh: plane,
			kind: 'press',
			throughPanels: true,
			enabled: () => g.visible && isReady() && !getSessionState().calm,
			onHover: (on) => {
				thin.visible = on;
				onEvent({ type: 'target-hover', id, level, on });
			},
			onPress: (source) => onEvent({ type: 'select', id, level, source }),
		};
		interactions.registerTarget(entry.target);
		targets.push(entry);
		return entry;
	}

	function buildTargets() {
		const a = { yaw: 0, elev: 0 };
		// L0: the heart proxy 5 x 5 at the heart's direction, D 1.90 (UI-151).
		const t0 = solved.levels.L0;
		dirOf(toSeat(t0, heart.centre), 1.2, a);
		addTarget({ id: 'Body_Heart', level: 'L0', yaw: a.yaw, elev: a.elev, wDeg: HEART_PROXY.sizeDeg, hDeg: HEART_PROXY.sizeDeg, D: HEART_PROXY.maxD });
		dirOf(toSeat(t0, exitBody), 1.2, a);
		addTarget({ id: 'Body_Artery_Exit', level: 'L0', yaw: a.yaw, elev: a.elev, wDeg: HEART_PROXY.exitDeg[0], hDeg: HEART_PROXY.exitDeg[1], D: HEART_PROXY.maxD });
		// L1: the heart (its angular box + margin), the LAD place (4 x 4).
		for (const L of ['L1', 'L2']) {
			const t = solved.levels[L];
			const corners = heartBoxCorners(t);
			let ylo = Infinity;
			let yhi = -Infinity;
			let elo = Infinity;
			let ehi = -Infinity;
			let near = Infinity;
			for (const p of corners) {
				dirOf(p, 1.2, a);
				ylo = Math.min(ylo, a.yaw);
				yhi = Math.max(yhi, a.yaw);
				elo = Math.min(elo, a.elev);
				ehi = Math.max(ehi, a.elev);
				near = Math.min(near, Math.hypot(p.x, p.z));
			}
			const D = Math.max(HEART_PROXY.minD, Math.min(HEART_PROXY.maxD, near - HEART_PROXY.frontM));
			if (L === 'L1') addTarget({ id: 'Model_Heart_Patient', level: L, yaw: (ylo + yhi) / 2, elev: (elo + ehi) / 2, wDeg: yhi - ylo + 2 * HEART_PROXY.marginDeg, hDeg: ehi - elo + 2 * HEART_PROXY.marginDeg, D, ring: false });
			dirOf(toSeat(t, heart.spot), 1.2, a);
			addTarget({ id: 'Model_Heart_LAD', level: L, yaw: a.yaw, elev: a.elev, wDeg: 4, hDeg: 4, D: D - 0.02 });
		}
		// T-009 (V3.1 W6-W8): the way-out rings, one still place for both
		// (RING_OUT, the strip's side of the body, above the strip):
		// `Body_Return` at L2 (-> the approach back to the whole body) and
		// `Section_Heart` at L3 (the section -> the heart, L2). The section
		// ring L2 -> L3 is `Model_Heart_LAD` at L2 (the plaque place).
		addTarget({ id: 'Body_Return', level: 'L2', yaw: -RING_OUT.yaw, elev: RING_OUT.elev, wDeg: RING_OUT.sizeDeg, hDeg: RING_OUT.sizeDeg, D: RING_OUT.D });
		// J.20 ruling 10: `Section_Heart` under the section (RING_SECTION), off its tube.
		addTarget({ id: 'Section_Heart', level: 'L3', yaw: -RING_SECTION.yaw, elev: RING_SECTION.elev, wDeg: RING_SECTION.sizeDeg, hDeg: RING_SECTION.sizeDeg, D: RING_SECTION.D, elevMin: RING_SECTION.elevMin });
	}
	buildTargets();

	let level = 'L0';
	function refreshTargets() {
		for (const e of targets) {
			const on = e.level === level && shown.has(e.id);
			e.group.visible = on;
			if (e.ringMesh) e.ringMesh.visible = on && e.ringOn;
			if (!on) e.thin.visible = false;
		}
	}

	// ── Body skin: draw range only in covered frames ────────────────────
	let skinKey = 'L0';
	function setSkin(key) {
		if (key === skinKey) return;
		skinKey = key;
		if (bodyContent.userData && typeof bodyContent.userData.setLevel === 'function') bodyContent.userData.setLevel(key);
	}

	const room = {
		root,
		bodyRoot,
		body: bodyContent,
		logo,
		badge,
		solved,
		get level() {
			return level;
		},
		/** ONLY in a covered frame (the level fade's swap; UI-10). */
		setLevel(id) {
			level = id;
			const t = solved.levels[id];
			const inBody = id === 'L0' || id === 'L1' || id === 'L2';
			bodyRoot.visible = inBody;
			if (t) applyBodyTransform(bodyRoot, t);
			roomSet.position.set(0, 0, 0);
			roomSet.scale.setScalar(1);
			roomSet.updateMatrixWorld(true);
			// The room (floor, plinth, logo) is the L0 setting; L1 / L2 are the cove (art).
			floor.visible = plinth.visible = logo.visible = id === 'L0';
			setSkin(id);
			shown.clear();
			refreshTargets();
		},
		/**
		 * The APPROACH's one write per frame (src/core/approach.js; D-047):
		 * the body world at `factor` and seat position (x, y, z) of the body
		 * frame's origin; the room set (floor, plinth, logo: shown only at
		 * L0) rides with it as if it were part of the body frame. Targets
		 * are hidden for the glide (nothing in the world is a target while
		 * it moves, UI-150). No allocation.
		 */
		applyGlide(factor, x, y, z) {
			if (shown.size) {
				shown.clear();
				refreshTargets();
			}
			bodyRoot.position.set(x, y, z);
			bodyRoot.scale.setScalar(factor);
			const L0 = solved.levels.L0;
			roomSet.position.set(x - factor * L0.position[0], y - factor * L0.position[1], z - factor * L0.position[2]);
			roomSet.scale.setScalar(factor);
		},
		/** The way-out rings on the READ-OUT side `sd` (+1 right, -1 left; = -controlSide). */
		setRingOutSide(sd) {
			for (const e of targets) {
				if (e.id !== 'Body_Return' && e.id !== 'Section_Heart') continue;
				const R = e.id === 'Section_Heart' ? RING_SECTION : RING_OUT;
				const yaw = (sd >= 0 ? 1 : -1) * R.yaw;
				u02Point(yaw, R.elev, R.D, e.group.position);
				faceEye(e.group);
				const h = R.sizeDeg / 2;
				e.rect.yaw = [yaw - h, yaw + h];
			}
		},
		/** The level targets offered in this step (ids); the rest hidden. */
		offer(ids = [], { rings = true } = {}) {
			shown.clear();
			for (const id of ids) shown.add(id);
			for (const e of targets) e.ringOn = rings;
			refreshTargets();
		},
		/** The locator ring before a fade inward (bio ruling 4). */
		setRing(id, on) {
			for (const e of targets) if (e.id === id) e.ringOn = !!on;
			refreshTargets();
		},
		/** Seat-frame anchors of a level (heart centre, plaque spot) for the level controller. */
		anchors(id = level) {
			const t = solved.levels[id];
			return t ? { heart: toSeat(t, heart.centre), spot: toSeat(t, heart.spot) } : {};
		},
		targets() {
			return targets.map((e) => ({ id: e.id, level: e.level, mesh: e.plane, rect: e.rect, shown: e.group.visible, target: e.target }));
		},
		update() {
			// calm: the skin hidden only once the glass is complete (a covered frame)
			if (WORLD_MIX_UNIFORMS.uCalmGlass.value >= 1 && getSessionState().calm) setSkin('calm');
		},
		get logoReady() {
			return logoReady;
		},
		status() {
			return { level, skin: skinKey, offered: [...shown], logoReady, rows: solved.rows, ok: solved.ok };
		},
		dispose() {
			for (const e of targets) interactions.unregisterTarget(e.target);
			badge.removeFromParent();
			root.removeFromParent();
		},
	};
	// Leaving calm: restore the skin in the same call, while the glass is still complete.
	const unsub = subscribeSessionState((snap, prev) => {
		if (prev && prev.calm && !snap.calm && skinKey === 'calm' && WORLD_MIX_UNIFORMS.uCalmGlass.value >= 1) setSkin(level);
	});
	const dispose = room.dispose;
	room.dispose = () => {
		unsub();
		dispose();
	};
	return room;
}
