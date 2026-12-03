/**
 * @file `?dev=cockpit`: the comfort and input layer of src/core on its own
 * (owner: xr-interaction-engineer; dev-only, inert without the URL
 * parameter; contract in src/dev/scene-blank.js).
 *
 * Shows: the cockpit (src/core/cockpit.js), the control bar with
 * placeholder labels and the teacher mark, the magnification dial (five
 * marks, four presses, four world fades to STILL stand-in pictures), a
 * placeholder calm panel with "continue", a fake monitor slot that follows
 * `monitorLive`, and optionally the zones of UI_RULES as an overlay.
 * Placement (UI-02) runs when the XR session starts.
 *
 * Options (URL; `only=` is the alias that tools/shot.sh accepts):
 *   zones=1 | only=zones     zone overlay on the shell
 *   demo=1  | only=demo      scripted run of every control (XR: emulated
 *                            controllers; desktop: mouse events); needs
 *                            about 40 s: use frames=2600 and a long timeout
 *   end=calm | only=demo-calm  leave the demo in the calm view
 *   side=left                writing hand left (dial on the left)
 *   Several: only=zones,demo
 *
 * Report (`devScene` in the shot report; read at the END of the capture):
 *   coverage (RC-04, view mask from E and eye heights 1.10 / 1.35 m),
 *   zones (every UI rectangle against its zone), ridge (S1 E.7 A-09),
 *   unobstructed (bar targets from E and a head moved 0.15 m), state
 *   transitions, fades, dial and bar logs, placement, input and haptic
 *   counts, demo results.
 */
import * as THREE from 'three';

import {
	EYE_Y,
	SHELL_RADIUS,
	ZONES,
	angularRect,
	checkRidge,
	placeOnShell,
	rectInZone,
	spanMetres,
	zoneCentre,
	zoneYaw,
} from '../core/layout.js';
import { TARGET_STATE, createTargetPlate } from '../core/target-plate.js';
import { WORLD_MIX_UNIFORMS, applyWorldMix, getFadeLog, startWorldFade } from '../core/fade.js';
import { barLabelQuad, createControlBar } from '../core/control-bar.js';
import {
	getSessionState,
	getTransitionLog,
	leaveCalm,
	noteVisibility,
	setMode,
	subscribeSessionState,
} from '../core/session-state.js';
import { startCore, updateCore } from '../core/core.js';
import { STRINGS } from '../lesson/strings.js';
import { createBarLabelDrawer } from '../ui/layouts.js';
import { createMagDial } from '../core/dial.js';
import { createMonitor } from '../core/monitor.js';
import { fontReady } from '../ui/font.js';
import { getHapticCounts } from '../core/haptics.js';
import { getPlacement } from '../core/placement.js';
import { hiddenByCockpit } from '../core/cockpit-volume.js';
import { proxyReach } from '../bio/shell-layout.js';
import shellTable from '../bio/shell-table.json';

const DEG = Math.PI / 180;

function parseOptions(query) {
	const only = String(query.only || '')
		.split(',')
		.map((s) => s.trim());
	return {
		zones: query.zones === '1' || only.includes('zones'),
		demo: query.demo === '1' || only.includes('demo') || only.includes('demo-calm'),
		endCalm: query.end === 'calm' || only.includes('demo-calm'),
		side: query.side === 'left' ? -1 : 1,
	};
}

// ── Placeholder drawings (dev only; src/ui draws the real ones) ─────────

function drawBarLabels(ctx, layout) {
	const words = { menu: 'Цэс', calm: 'Тайван', skip: 'Алгасах' };
	ctx.fillStyle = '#F2EFE6';
	ctx.strokeStyle = '#F2EFE6';
	ctx.lineWidth = 7;
	ctx.font = '500 60px sans-serif';
	ctx.textBaseline = 'middle';
	for (const t of layout.targets) {
		const cy = t.y + t.h / 2;
		const iconX = t.iconSide === 'left' ? t.x + 46 : t.x + t.w - 46;
		ctx.beginPath();
		if (t.id === 'menu') {
			for (const dy of [-18, 0, 18]) {
				ctx.moveTo(iconX - 20, cy + dy);
				ctx.lineTo(iconX + 20, cy + dy);
			}
			ctx.stroke();
		} else if (t.id === 'calm') {
			ctx.arc(iconX, cy, 20, 0, Math.PI * 2);
			ctx.stroke();
		} else {
			for (const dx of [-14, 8]) {
				ctx.moveTo(iconX + dx - 8, cy - 18);
				ctx.lineTo(iconX + dx + 8, cy);
				ctx.lineTo(iconX + dx - 8, cy + 18);
			}
			ctx.stroke();
		}
		ctx.textAlign = t.iconSide === 'left' ? 'left' : 'right';
		const tx = t.iconSide === 'left' ? t.x + 92 : t.x + t.w - 92;
		ctx.fillText(words[t.id], tx, cy + 2);
	}
}

function makeCanvasTexture(w, h, draw) {
	const c = document.createElement('canvas');
	c.width = w;
	c.height = h;
	draw(c.getContext('2d'), w, h);
	const tex = new THREE.CanvasTexture(c);
	tex.colorSpace = THREE.SRGBColorSpace;
	tex.minFilter = THREE.LinearMipmapLinearFilter;
	tex.anisotropy = 4;
	return tex;
}

/** Placeholder calm panel (UI-20 system layout; src/ui builds the real one). */
function createCalmPanel(interactions) {
	const w = 0.96;
	const h = 0.48;
	const btn = { id: 'continue', x: 0, y: -0.13, w: 0.46, h: spanMetres(4) };
	const map = makeCanvasTexture(1024, 512, (ctx) => {
		ctx.fillStyle = '#F2EFE6';
		ctx.fillRect(476, 70, 22, 90);
		ctx.fillRect(526, 70, 22, 90);
		ctx.font = '500 56px sans-serif';
		ctx.textAlign = 'center';
		ctx.textBaseline = 'middle';
		ctx.fillText('Тайван горим', 512, 230);
		ctx.font = '500 56px sans-serif';
		ctx.fillText('Үргэлжлүүлэх', 512, 395);
	});
	const plate = createTargetPlate({
		name: 'UI_CalmPanel',
		width: w,
		height: h,
		targets: [
			{ id: 'panel', x: 0, y: 0, w, h },
			btn,
		],
		map,
	});
	const c = zoneCentre(ZONES.P_FULL);
	placeOnShell(plate.mesh, c.yaw, c.elev);
	plate.mesh.visible = false;
	const target = {
		id: 'continue',
		mesh: plate.mesh,
		rect: btn,
		activeInCalm: true,
		pressHaptic: false,
		view: {
			setHover: (on) => plate.setHover('continue', on),
			setPressed: (on) => plate.setPressed('continue', on),
		},
		onPress: () => leaveCalm('continue'),
	};
	interactions.registerTarget(target);
	subscribeSessionState((s, prev) => {
		const show = s.mode === 'calm';
		if (show && prev.mode !== 'calm') interactions.makeInert(target, 0.5);
		plate.mesh.visible = show;
	});
	return { plate, target, btn };
}

/** Zone overlay: one translucent patch of the shell per zone. */
function createZoneOverlay(side) {
	const group = new THREE.Group();
	group.name = 'Dev_Zones';
	const colours = {
		W: 0x3a7d44,
		P_FULL: 0x2f6fb0,
		P_CAPTION: 0x2f6fb0,
		S: 0xc08a2a,
		M: 0xb04a4a,
		L: 0x7a5ab0,
		F: 0x7a5ab0,
		C: 0x2aa3a3,
		C_TEACHER: 0x2aa3a3,
	};
	const list = [
		['W', 1],
		['P_FULL', 1],
		['S', side],
		['S', -side],
		['M', -side],
		['L', 1],
		['F', 1],
		['C', 1],
		['C_TEACHER', 1],
	];
	for (const [key, s] of list) {
		const z = ZONES[key];
		const [y0, y1] = zoneYaw(z, s);
		const [e0, e1] = z.elev;
		const geo = new THREE.SphereGeometry(
			SHELL_RADIUS + 0.02,
			Math.max(4, Math.round((y1 - y0) / 2)),
			Math.max(2, Math.round((e1 - e0) / 2)),
			-Math.PI / 2 - y1 * DEG,
			(y1 - y0) * DEG,
			Math.PI / 2 - e1 * DEG,
			(e1 - e0) * DEG,
		);
		const mesh = new THREE.Mesh(
			geo,
			new THREE.MeshBasicMaterial({
				color: colours[key],
				transparent: true,
				opacity: 0.22,
				side: THREE.DoubleSide,
				depthWrite: false,
				toneMapped: false,
			}),
		);
		mesh.name = `Dev_Zone_${key}${z.mirror ? (s > 0 ? '_R' : '_L') : ''}`;
		mesh.position.set(0, EYE_Y, 0);
		group.add(mesh);
	}
	return group;
}

// ── Stand-in world: five STILL pictures, one per dial mark ──────────────

function createStandInWorld() {
	const root = new THREE.Group();
	root.name = 'Dev_World';
	const mat = (color) => applyWorldMix(new THREE.MeshStandardMaterial({ color, roughness: 0.7 }));
	const marks = [];
	// 0: the heart, far away.
	{
		const g = new THREE.Group();
		const heart = new THREE.Mesh(new THREE.SphereGeometry(2.2, 32, 24), mat(0x8e3a30));
		heart.scale.set(1, 1.25, 0.9);
		heart.position.set(0, 2.2, -12);
		const artery = new THREE.Mesh(new THREE.TorusGeometry(2.25, 0.08, 8, 48, Math.PI), mat(0xc0504a));
		artery.position.set(0, 2.2, -11.6);
		artery.rotation.z = -Math.PI / 2;
		g.add(heart, artery);
		marks.push(g);
	}
	// 1: the artery on the heart's surface, nearer.
	{
		const g = new THREE.Group();
		const surface = new THREE.Mesh(new THREE.PlaneGeometry(30, 14), mat(0x8e3a30));
		surface.position.set(0, 1.5, -10);
		const vessel = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 30, 24), mat(0xc0504a));
		vessel.rotation.z = Math.PI / 2 - 0.25;
		vessel.position.set(0, 1.6, -9.3);
		g.add(surface, vessel);
		marks.push(g);
	}
	// 2: the open channel, seen down its length.
	{
		const g = new THREE.Group();
		const wall = new THREE.Mesh(new THREE.TorusGeometry(5, 1.4, 16, 48), mat(0xd9b8a8));
		wall.position.set(0, 1.2, -14);
		const lumen = new THREE.Mesh(new THREE.CircleGeometry(3.7, 40), mat(0x5a0f0c));
		lumen.position.set(0, 1.2, -14.2);
		g.add(wall, lumen);
		marks.push(g);
	}
	// 3: cells as dots, one ringed (the art bible's anchor).
	{
		const g = new THREE.Group();
		const back = new THREE.Mesh(new THREE.PlaneGeometry(14, 8), mat(0xe8dcc8));
		back.position.set(0, 1.4, -9);
		const dots = new THREE.InstancedMesh(new THREE.CircleGeometry(0.07, 12), mat(0xa0302a), 90);
		const m = new THREE.Matrix4();
		let k = 0;
		for (let i = 0; i < 90; i++) {
			const x = ((i * 0.6180339) % 1) * 12 - 6;
			const y = ((i * 0.7548776) % 1) * 6 - 1.6;
			m.makeTranslation(x, 1.4 + y, -8.98);
			dots.setMatrixAt(k++, m);
		}
		const ring = new THREE.Mesh(new THREE.RingGeometry(0.16, 0.2, 24), mat(0x62d6e8));
		ring.position.set(0.3, 1.25, -8.97);
		g.add(back, dots, ring);
		marks.push(g);
	}
	// 4: red cells hanging still over the wall (time stopped), >= 2 m away.
	{
		const g = new THREE.Group();
		const wall = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), mat(0xd9c2b0));
		wall.rotation.x = -Math.PI / 2;
		wall.name = 'Dev_World_Wall';
		g.add(wall);
		const cell = new THREE.SphereGeometry(0.5, 24, 12);
		const red = mat(0xb3241c);
		const spots = [
			[0.3, 1.25, -3.2, 0.4],
			[-1.6, 1.6, -4.5, 1.1],
			[1.9, 0.9, -5.2, 0.2],
			[-0.8, 0.7, -6.5, 0.8],
			[2.8, 1.9, -7.5, 1.4],
			[-3.2, 1.1, -6.2, 0.6],
		];
		for (const [x, y, z, r] of spots) {
			const c = new THREE.Mesh(cell, red);
			c.scale.set(1, 0.28, 1);
			c.position.set(x, y, z);
			c.rotation.set(r, r * 0.7, 0.3);
			g.add(c);
		}
		marks.push(g);
	}
	marks.forEach((g, i) => {
		g.name = `Dev_World_Mark${i}`;
		g.visible = i === 0;
		root.add(g);
	});
	return {
		root,
		/** Called ONLY under a complete fade (UI-10). */
		show(index) {
			marks.forEach((g, i) => (g.visible = i === index));
		},
	};
}

// ── Measurements (run before the session: offscreen renders) ────────────

function measureCoverage(renderer, scene, eyeY, includeUi) {
	const w = 222;
	const h = 200;
	// Default view of UI_RULES: 96 x 90 degrees.
	const cam = new THREE.PerspectiveCamera(90, Math.tan(48 * DEG) / Math.tan(45 * DEG), 0.02, 200);
	cam.position.set(0, eyeY, 0);
	cam.lookAt(0, eyeY, -1);
	cam.updateMatrixWorld(true);
	const white = new THREE.MeshBasicMaterial({ color: 0xffffff });
	const black = new THREE.MeshBasicMaterial({ color: 0x000000 });
	const swapped = [];
	scene.traverse((o) => {
		if (!o.isMesh) return;
		let hull = false;
		let shell = false;
		for (let p = o; p; p = p.parent) {
			if (p.userData && p.userData.uiShell) shell = true;
			if (p.name === 'Cockpit_Root') hull = true;
		}
		const ui = shell || o.name.indexOf('UI_') === 0;
		swapped.push([o, o.material]);
		o.material = (hull && !shell) || (includeUi && ui) ? white : black;
	});
	const bg = scene.background;
	scene.background = new THREE.Color(0x000000);
	const rt = new THREE.WebGLRenderTarget(w, h);
	const prevTarget = renderer.getRenderTarget();
	const xrEnabled = renderer.xr.enabled;
	renderer.xr.enabled = false;
	renderer.setRenderTarget(rt);
	renderer.render(scene, cam);
	const px = new Uint8Array(w * h * 4);
	renderer.readRenderTargetPixels(rt, 0, 0, w, h, px);
	renderer.setRenderTarget(prevTarget);
	renderer.xr.enabled = xrEnabled;
	scene.background = bg;
	for (const [o, m] of swapped) o.material = m;
	rt.dispose();
	white.dispose();
	black.dispose();
	let n = 0;
	let bottomRow = 0;
	let cornerL = 0;
	let cornerR = 0;
	for (let y = 0; y < h; y++)
		for (let x = 0; x < w; x++) {
			const on = px[(y * w + x) * 4] > 127;
			if (!on) continue;
			n++;
			if (y === 0) bottomRow++;
			if (y < 6 && x < 6) cornerL++;
			if (y < 6 && x >= w - 6) cornerR++;
		}
	return {
		eyeY,
		percent: Math.round((1000 * n) / (w * h)) / 10,
		bottomEdgeCovered: Math.round((1000 * bottomRow) / w) / 10,
		lowerCornersCovered: cornerL === 36 && cornerR === 36,
	};
}

/** UI rectangles from E and from a head moved 0.15 m (UI-43, UI-50). */
function unobstructed(cockpit, items) {
	const blockers = [];
	cockpit.traverse((o) => {
		if (!o.isMesh || !o.visible) return;
		for (let p = o; p; p = p.parent) if (p.userData && p.userData.uiShell) return;
		blockers.push(o);
	});
	const ray = new THREE.Raycaster();
	const eye = new THREE.Vector3();
	const dir = new THREE.Vector3();
	const p = new THREE.Vector3();
	const problems = [];
	const heads = [
		[0, 0, 'E'],
		[-0.15, 0, 'E-0.15x'],
		[0.15, 0, 'E+0.15x'],
		[0, -0.1, 'E-0.10y'],
	];
	let samples = 0;
	for (const it of items) {
		const r = it.rect;
		for (const [hx, hy, label] of heads) {
			eye.set(hx, EYE_Y + hy, 0);
			for (const fx of [-0.45, 0, 0.45])
				for (const fy of [-0.45, 0, 0.45]) {
					p.set(r.x + fx * r.w, r.y + fy * r.h, 0);
					it.mesh.localToWorld(p);
					dir.copy(p).sub(eye);
					const dist = dir.length();
					ray.set(eye, dir.normalize());
					ray.far = dist - 0.002;
					samples++;
					const hits = ray.intersectObjects(blockers, false);
					if (hits.length) problems.push(`${it.id} hidden by ${hits[0].object.name} from ${label}`);
				}
		}
	}
	return { pass: problems.length === 0, samples, problems: problems.slice(0, 8) };
}

/**
 * The S1-07 shell against the cockpit: which shell cells `hiddenByCockpit`
 * drops, and whether any kept cell comes within its bounding radius of a
 * hull vertex (it would cut the hull).
 */
function shellAgainstCockpit(cockpit) {
	const { rbc, platelet } = shellTable.counts;
	const reasons = { kept: 0, tub: 0, well: 0, rim: 0 };
	const kept = [];
	shellTable.rows.forEach((r, i) => {
		const kind = i < rbc ? 'rbc' : i < rbc + platelet ? 'platelet' : 'leuko';
		const reach = proxyReach(kind, shellTable.index[i]);
		const why = hiddenByCockpit(r[0], r[1], r[2], reach);
		if (why) reasons[why]++;
		else {
			reasons.kept++;
			kept.push([r[0], r[1] + EYE_Y, r[2], reach]);
		}
	});
	const v = new THREE.Vector3();
	let cuts = 0;
	let worst = Infinity;
	const byMesh = {};
	const example = {};
	cockpit.updateWorldMatrix(true, true);
	cockpit.traverse((o) => {
		if (!o.isMesh) return;
		for (let p = o; p; p = p.parent) if (!p.visible || (p.userData && p.userData.uiShell)) return;
		const pos = o.geometry.attributes.position;
		for (let j = 0; j < pos.count; j++) {
			v.fromBufferAttribute(pos, j).applyMatrix4(o.matrixWorld);
			for (const [x, y, z, reach] of kept) {
				const d = Math.hypot(v.x - x, v.y - y, v.z - z) - reach;
				if (d < worst) worst = d;
				if (d < 0) {
					cuts++;
					byMesh[o.name] = (byMesh[o.name] || 0) + 1;
					if (!example[o.name])
						example[o.name] = [v.x, v.y, v.z].map((n) => Math.round(n * 100) / 100);
				}
			}
		}
	});
	return {
		rows: shellTable.rows.length,
		...reasons,
		keptCellsCuttingHull: cuts,
		cutsByMesh: byMesh,
		cutExample: example,
		nearestKeptCellToHullM: Math.round(worst * 1000) / 1000,
	};
}

function round1(n) {
	return Math.round(n * 10) / 10;
}

function rectReport(r) {
	return { yaw: r.yaw.map(round1), elev: r.elev.map(round1) };
}

// ── Scripted demo (dev driver) ──────────────────────────────────────────

/** Frames counted by this scene's own per-frame updater (works in XR,
 *  where the window's requestAnimationFrame does not run). */
const waiters = [];
function frames(_renderer, n) {
	return new Promise((resolve) => {
		let left = n;
		const tick = () => {
			if (--left <= 0) resolve();
			else waiters.push(tick);
		};
		waiters.push(tick);
	});
}

function seconds(s) {
	return new Promise((resolve) => setTimeout(resolve, s * 1000));
}

function makeDemo({ renderer, camera, player, controllers, bar, dial, calmPanel, interactions, endCalm, monitor }) {
	const results = [];
	let status = 'waiting';
	const pulses = { left: 0, right: 0 };

	function check(name, pass, detail = '') {
		results.push({ name, pass: !!pass, detail });
	}

	function stubActuators() {
		for (const hand of ['left', 'right']) {
			const c = controllers[hand];
			const src = c && c.raySpace.userData.xrInputSource;
			const gp = src && src.gamepad;
			if (!gp) continue;
			try {
				Object.defineProperty(gp, 'hapticActuators', {
					value: [{ pulse: () => (pulses[hand]++, Promise.resolve(true)) }],
					configurable: true,
				});
			} catch {
				/* not stubbable: counts stay 0 */
			}
		}
	}

	function worldPointOf(mesh, rect) {
		const p = new THREE.Vector3(rect ? rect.x : 0, rect ? rect.y : 0, 0);
		return mesh.localToWorld(p);
	}

	async function aim(hand, point) {
		const device = window.xrdevice.controllers[hand];
		const from = new THREE.Vector3(hand === 'left' ? -0.16 : 0.16, 0.95, -0.32);
		const local = player.worldToLocal(point.clone());
		const m = new THREE.Matrix4().lookAt(from, local, new THREE.Vector3(0, 1, 0));
		const q = new THREE.Quaternion().setFromRotationMatrix(m);
		device.position.set(from.x, from.y, from.z);
		device.quaternion.set(q.x, q.y, q.z, q.w);
		await frames(renderer, 4);
	}

	async function trigger(hand, holdS = 0) {
		const device = window.xrdevice.controllers[hand];
		device.updateButtonValue('trigger', 1);
		if (holdS > 0) await seconds(holdS);
		else await frames(renderer, 3);
		device.updateButtonValue('trigger', 0);
		await frames(renderer, 3);
	}

	async function face(hand, id) {
		const device = window.xrdevice.controllers[hand];
		device.updateButtonValue(id, 1);
		await frames(renderer, 3);
		device.updateButtonValue(id, 0);
		await frames(renderer, 3);
	}

	async function pressAt(hand, mesh, rect) {
		await aim(hand, worldPointOf(mesh, rect));
		await trigger(hand);
	}

	const barRect = (id) => bar.plate.targets.get(id);

	async function runXr() {
		status = 'running';
		stubActuators();
		const t0 = performance.now();
		while (getPlacement().phase !== 'idle' || !getPlacement().placed) {
			if (performance.now() - t0 > 8000) break;
			await seconds(0.1);
		}
		check('placed under the veil', getPlacement().placed, JSON.stringify(getPlacement().log));

		await pressAt('right', bar.plate.meshOf('calm'), barRect('calm'));
		check('bar calm target enters calm (right)', getSessionState().mode === 'calm');
		await seconds(0.6);
		check(
			'monitor PAUSED in calm (pause mark, readings frozen)',
			getSessionState().monitorLive === false && monitor.status().drawing === 'PAUSED' && monitor.status().pauseMark,
		);
		const ignoredBefore = interactions.getStats().ignoredCalmPresses;
		await face('right', 'a-button');
		check('A in calm changes nothing', getSessionState().mode === 'calm' && interactions.getStats().ignoredCalmPresses === ignoredBefore + 1);
		await pressAt('left', calmPanel.plate.mesh, calmPanel.btn);
		check('aimed continue leaves calm (left)', getSessionState().mode === 'running');
		check('resume hold after leaving', getSessionState().animationsHeld === true);
		await seconds(1.6);
		check('resume hold over after glass + 1.0 s', getSessionState().animationsHeld === false);

		await face('left', 'x-button');
		check('X enters calm (left)', getSessionState().mode === 'calm');
		window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space', key: ' ' }));
		await frames(renderer, 2);
		check('Space in calm changes nothing', getSessionState().mode === 'calm');
		await pressAt('left', bar.plate.meshOf('calm'), barRect('calm'));
		check('bar calm target leaves calm (left)', getSessionState().mode === 'running');
		await seconds(1.6);

		const skipsBefore = bar.log.filter((e) => e.event === 'skip').length;
		await pressAt('right', bar.plate.meshOf('skip'), barRect('skip'));
		check('skip: one press arms only', bar.isSkipArmed() && bar.log.filter((e) => e.event === 'skip').length === skipsBefore);
		await seconds(1.0);
		await trigger('right');
		check('skip: second press after 1 s skips', bar.log.filter((e) => e.event === 'skip').length === skipsBefore + 1);

		// Dial: a burst of 10 presses in about 1 s takes exactly one step.
		await aim('right', worldPointOf(dial.plate.mesh));
		const tBurst = performance.now();
		for (let i = 0; i < 10; i++) {
			window.xrdevice.controllers.right.updateButtonValue('trigger', 1);
			await seconds(0.05);
			window.xrdevice.controllers.right.updateButtonValue('trigger', 0);
			await seconds(0.05);
		}
		check('dial: 10 presses in 1 s = 1 step', dial.index === 1, `index ${dial.index} after ${Math.round(performance.now() - tBurst)} ms`);
		for (let k = 2; k <= 4; k++) {
			const tw = performance.now();
			while (dial.locked && performance.now() - tw < 6000) await seconds(0.05);
			await trigger('right');
		}
		while (dial.locked) await seconds(0.05);
		// Accepted presses from the dial's own log: each one after the fade
		// of the one before (0.35 + 0.1 + 0.35 s) plus the 1.2 s lock-out.
		const pressTimes = dial.log.filter((e) => e.event === 'press').map((e) => e.t);
		const gaps = pressTimes.slice(1).map((t, i) => Math.round((t - pressTimes[i]) * 1000));
		check(
			'dial: four steps, each >= 2.0 s after the one before',
			dial.index === 4 && pressTimes.length === 4 && gaps.every((g) => g >= 1950),
			`gaps ms ${gaps.join(', ')}; first press to last ${Math.round((pressTimes[3] - pressTimes[0]) * 1000)} ms`,
		);

		await aim('right', worldPointOf(bar.teacher.mesh));
		await trigger('right', 1.0);
		check('teacher mark: 1 s hold does nothing', getSessionState().mode === 'running');
		await trigger('right', 3.3);
		check('teacher mark: 3 s hold opens the teacher page', getSessionState().mode === 'teacher');
		setMode('running', 'demo');
		await seconds(0.6);

		noteVisibility('xr', 'hidden');
		await frames(renderer, 2);
		check('hidden: paused, monitor not live', getSessionState().paused && !getSessionState().monitorLive);
		noteVisibility('xr', 'visible');
		await frames(renderer, 2);
		check('back from hidden: calm with welcome back', getSessionState().mode === 'calm' && getSessionState().cause === 'welcome-back');
		// UI-61: the panel that just appeared is inert for 0.5 s.
		await pressAt('right', calmPanel.plate.mesh, calmPanel.btn);
		check('continue inert for 0.5 s after the panel appears', getSessionState().mode === 'calm');
		await seconds(0.6);
		await pressAt('right', calmPanel.plate.mesh, calmPanel.btn);
		check('continue works after 0.5 s', getSessionState().mode === 'running');
		await seconds(1.6);

		// A calm press during a world fade is obeyed at once.
		startWorldFade({ onSwap: () => {} });
		await seconds(0.15);
		await face('right', 'b-button');
		await seconds(0.4);
		check(
			'B during a world fade: calm at once, glass up',
			getSessionState().mode === 'calm' && getSessionState().cause.indexOf('face-button-5') === 0 && WORLD_MIX_UNIFORMS.uCalmGlass.value > 0.9,
		);
		await seconds(0.6);
		if (!endCalm) {
			await pressAt('left', bar.plate.meshOf('calm'), barRect('calm'));
			await seconds(1.8);
		}
		await aim('right', worldPointOf(bar.plate.meshOf('menu'), barRect('menu')));
		await aim('left', worldPointOf(dial.plate.mesh));
		status = 'done';
	}

	async function runDesktop() {
		status = 'running';
		const el = renderer.domElement;
		const rect = el.getBoundingClientRect();
		const fire = (type, point, extra = {}) => {
			const ndc = point.clone().project(camera);
			const init = {
				bubbles: true,
				clientX: rect.left + ((ndc.x + 1) / 2) * rect.width,
				clientY: rect.top + ((1 - ndc.y) / 2) * rect.height,
				button: 0,
				pointerType: 'mouse',
				...extra,
			};
			el.dispatchEvent(type.indexOf('pointer') === 0 ? new PointerEvent(type, init) : new MouseEvent(type, init));
		};
		const press = async (point) => {
			fire('pointermove', point);
			await seconds(0.05);
			fire('pointerdown', point);
			await seconds(0.05);
			fire('pointerup', point);
			fire('click', point);
			await seconds(0.1);
		};
		const calmPt = worldPointOf(bar.plate.meshOf('calm'), barRect('calm'));
		await press(calmPt);
		check('mouse: bar calm target enters calm', getSessionState().mode === 'calm');
		window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space', key: ' ' }));
		await seconds(0.1);
		check('mouse: Space in calm changes nothing', getSessionState().mode === 'calm');
		await press(worldPointOf(calmPanel.plate.mesh, calmPanel.btn));
		check('mouse: continue inert for 0.5 s after the panel appears', getSessionState().mode === 'calm');
		await seconds(0.6);
		await press(worldPointOf(calmPanel.plate.mesh, calmPanel.btn));
		check('mouse: continue leaves calm', getSessionState().mode === 'running');
		await seconds(1.6);
		window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space', key: ' ' }));
		await seconds(0.1);
		check('mouse: Space enters calm', getSessionState().mode === 'calm');
		await press(calmPt);
		check('mouse: bar calm target leaves calm', getSessionState().mode === 'running');
		await seconds(1.6);
		const dialPt = worldPointOf(dial.plate.mesh);
		await press(dialPt);
		await press(dialPt);
		check('mouse: second press during the fade is refused', dial.index === 1);
		status = 'done';
	}

	return {
		results,
		pulses,
		get status() {
			return status;
		},
		start() {
			if (renderer.xr.isPresenting) runXr().catch((e) => check('demo crashed', false, String(e && e.stack)));
			else runDesktop().catch((e) => check('demo crashed', false, String(e && e.stack)));
		},
	};
}

// ── Entry ───────────────────────────────────────────────────────────────

export function startDevScene(globals, frameHooks, options) {
	const { scene, camera, renderer, player, controllers } = globals;
	const opts = parseOptions((options.params && options.params.query) || {});
	const started = performance.now();

	// The shell's launch panel stands where the calm panel goes.
	const launch = scene.getObjectByName('UI_LaunchPanel');
	if (launch) launch.visible = false;

	const cockpit = scene.getObjectByName('Cockpit_Root');
	const core = startCore({ renderer, scene, camera, player, cockpit });
	const interactions = core.interactions;

	const world = createStandInWorld();
	scene.add(world.root);

	const skipEvents = [];
	// Words and icons from src/ui (bundled font, SCRIPT strings BAR.btn.1-3);
	// the placeholder drawer only if src/ui's is missing.
	const uiDrawer =
		typeof createBarLabelDrawer === 'function'
			? createBarLabelDrawer(
					{ menu: STRINGS['BAR.btn.1'], calm: STRINGS['BAR.btn.2'], skip: STRINGS['BAR.btn.3'] },
					barLabelQuad(),
				)
			: null;
	let labelFit = null;
	const bar = createControlBar({
		interactions,
		drawLabels: (ctx, layout) => {
			if (uiDrawer) labelFit = uiDrawer(ctx, layout);
			else drawBarLabels(ctx, layout);
		},
		onSkip: (source) => skipEvents.push({ t: performance.now() / 1000, hand: source.hand }),
	});
	scene.add(bar.group);

	const dial = createMagDial({
		interactions,
		side: opts.side,
		onStep: (index) => world.show(index),
	});
	cockpit.add(dial.group);
	if (cockpit && dial.index === 0) world.show(0);

	const calmPanel = createCalmPanel(interactions);
	scene.add(calmPanel.plate.mesh);

	const monitor = createMonitor({ side: -opts.side });
	cockpit.add(monitor.group);

	if (opts.zones) scene.add(createZoneOverlay(opts.side));

	// Desktop: look at the bar and the dial from E.
	if (globals.controls && !renderer.xr.isPresenting) {
		globals.controls.target.set(0, EYE_Y - 0.2, -1.25);
		globals.controls.update();
	}

	core.addUpdater((delta, now) => {
		bar.update(now);
		dial.update(delta);
		monitor.update(delta);
		for (let i = waiters.length; i > 0; i--) waiters.shift()();
	});
	frameHooks.push((delta) => updateCore(delta));

	const demo = opts.demo
		? makeDemo({
				renderer,
				camera,
				player,
				controllers,
				bar,
				dial,
				calmPanel,
				interactions,
				endCalm: opts.endCalm,
				monitor,
			})
		: null;
	if (demo) {
		const startWhenReady = () => {
			const ready = renderer.xr.isPresenting
				? controllers.left && controllers.right
				: !new URLSearchParams(location.search).has('xr');
			if (ready && demo.status === 'waiting') demo.start();
			else if (demo.status === 'waiting') setTimeout(startWhenReady, 200);
		};
		renderer.xr.addEventListener('sessionstart', () => setTimeout(startWhenReady, 300));
		if (!new URLSearchParams(location.search).has('xr')) setTimeout(startWhenReady, 500);
	}

	const statesSeen = new Set();
	subscribeSessionState((s) => statesSeen.add(`${s.mode}/${s.visibility}`));

	// Static measurements now, before any session (offscreen renders).
	scene.updateMatrixWorld(true);
	const coverage = [1.1, 1.2, 1.35].map((y) => measureCoverage(renderer, scene, y, false));
	const coverageWithUi = measureCoverage(renderer, scene, 1.2, true);
	const ridge = checkRidge(cockpit, 0);
	const shell = shellAgainstCockpit(cockpit);
	const barRects = bar.rects();
	const zoneOf = { menu: 'C', calm: 'C', skip: 'C', teacher: 'C_TEACHER' };
	const zones = [];
	for (const id of Object.keys(barRects))
		zones.push({ id: `UI_ControlBar:${id}`, zone: zoneOf[id], ...rectReport(barRects[id]), inside: rectInZone(barRects[id], ZONES[zoneOf[id]]) });
	const dialRect = dial.rect();
	zones.push({ id: 'Cockpit_MagDial', zone: `S${opts.side > 0 ? '_R' : '_L'}`, ...rectReport(dialRect), inside: rectInZone(dialRect, ZONES.S, opts.side) });
	const monRect = angularRect(monitor.group.getObjectByName('Cockpit_Monitor_Face'));
	zones.push({ id: 'Cockpit_Monitor', zone: `M${opts.side > 0 ? '_L' : '_R'}`, ...rectReport(monRect), inside: rectInZone(monRect, ZONES.M, -opts.side) });
	const calmRect = angularRect(calmPanel.plate.mesh);
	zones.push({ id: 'UI_CalmPanel', zone: 'P_FULL', ...rectReport(calmRect), inside: rectInZone(calmRect, ZONES.P_FULL) });
	const unobstructedReport = unobstructed(cockpit, [
		...bar.targets.filter((t) => t.rect).map((t) => ({ id: t.id, mesh: t.mesh, rect: t.rect })),
		{ id: 'teacher', mesh: bar.teacher.mesh, rect: { x: 0, y: 0, w: spanMetres(3), h: spanMetres(3) } },
		{ id: 'dial', mesh: dial.plate.mesh, rect: { x: 0, y: 0, w: spanMetres(8), h: spanMetres(8) } },
		{ id: 'monitor', mesh: monitor.group.getObjectByName('Cockpit_Monitor_Face'), rect: { x: 0, y: 0, w: spanMetres(8), h: spanMetres(8.5) } },
	]);
	const cockpitDraws = [];
	cockpit.traverse((o) => {
		if (!o.isMesh) return;
		for (let p = o; p; p = p.parent) if (!p.visible || (p.userData && p.userData.uiShell)) return;
		cockpitDraws.push(o.name);
	});

	// Compile everything now, so nothing compiles in the headset.
	const ready = (async () => {
		try {
			await fontReady;
		} catch {
			/* the drawer falls back to the stack font */
		}
		bar.redrawLabels();
		try {
			await renderer.compileAsync(scene, camera);
		} catch {
			renderer.compile(scene, camera);
		}
		return true;
	})();

	const report = {
		name: 'cockpit',
		options: opts,
		coverage: {
			rule: 'RC-04: opaque cockpit >= 25 % of the 96 x 90 default view, whole lower edge and both lower corners',
			hull: coverage,
			hullPlusUiAt120: coverageWithUi.percent,
			// UI-02 places every student's eyes at E: the 1.20 view is what
			// each student sees. 1.10 / 1.35 are the unplaced fallback.
			pass: coverage[1].percent >= 25 && coverage[1].lowerCornersCovered && coverage[1].bottomEdgeCovered === 100,
			fallbackPass: coverage.every((c) => c.percent >= 25 && c.lowerCornersCovered && c.bottomEdgeCovered === 100),
		},
		ridge,
		shell,
		zones: { pass: zones.every((z) => z.inside), list: zones },
		unobstructed: unobstructedReport,
		cockpitMeshes: { count: cockpitDraws.length, names: cockpitDraws },
	};
	// Live parts: read when the shot report is written (after the run).
	Object.defineProperties(report, {
		sinceStartMs: { enumerable: true, get: () => Math.round(performance.now() - started) },
		state: { enumerable: true, get: () => getSessionState() },
		statesSeen: { enumerable: true, get: () => [...statesSeen] },
		transitions: { enumerable: true, get: () => getTransitionLog() },
		fades: { enumerable: true, get: () => getFadeLog() },
		dial: { enumerable: true, get: () => ({ index: dial.index, locked: dial.locked, log: dial.log }) },
		bar: { enumerable: true, get: () => ({ log: bar.log, skips: skipEvents.length, labelFit, quad: barLabelQuad() }) },
		placement: { enumerable: true, get: () => getPlacement() },
		monitor: { enumerable: true, get: () => monitor.status() },
		input: {
			enumerable: true,
			get: () => ({ ...interactions.getStats(), tracked: interactions.trackedControllerCount() }),
		},
		haptics: {
			enumerable: true,
			get: () => ({ requested: getHapticCounts(), received: demo ? demo.pulses : null }),
		},
		demo: {
			enumerable: true,
			get: () =>
				demo
					? {
							status: demo.status,
							pass: demo.results.length > 0 && demo.results.every((r) => r.pass),
							results: demo.results,
						}
					: null,
		},
		plateStates: {
			enumerable: true,
			get: () => ({
				menu: bar.plate.getState('menu'),
				calm: bar.plate.getState('calm'),
				skip: bar.plate.getState('skip'),
				legend: TARGET_STATE,
			}),
		},
	});
	return { ready, report: () => report };
}
