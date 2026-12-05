/**
 * @file `?dev=u01-core`: the Update 01 controls of src/core on their own
 * (owner: xr-interaction-engineer; dev-only, inert without the URL
 * parameter; contract in src/dev/scene-blank.js; task T-007 Wave B1).
 *
 * In the stand-in model room of src/core/room-placeholders.js (right names,
 * right sizes and places; the art's room replaces it in Wave B2):
 *   - the ROOM <-> CAPSULE transit (world fades; the cockpit, caption,
 *     strip, monitor, heart pad and control bar visible and still);
 *   - the MAGNIFIER (5 stations, the 12-degree barrel lens at 1.40 m);
 *   - the HEART CONTROLS (select by press, the 2 x 2 pad in zone S);
 *   - BUILD THE MODEL (bins, the one drop zone; one-press and
 *     choose-place).
 *
 * Options (URL `only=`, several with commas):
 *   only=demo      scripted run of all four with both hands (XR) or the
 *                  mouse (desktop); about 75 s: frames=7000 --timeout 240000
 *   only=lens      end state: the lens open at the throat station
 *   only=lens9     end state: the lens open at the downstream station
 *                  (yaw clamped to +5, the tick on the rim)
 *   only=hearts    end state: the patient's heart selected, labels and
 *                  supply on, pad shown
 *   only=build     end state: the build bench, two pieces placed
 *   only=choose    with build: the choose-then-place kit instead
 *   only=inside    end state: inside (the stand-in artery), cockpit kept
 *   only=calm      end state: the calm glass over the room
 *   side=left      writing hand left (the pad on the left)
 *
 * Report (`devScene`): demo results, the angular rows of every room target
 * against UI-120 (and the pad against zone S), the transit log, the fade
 * log, the rest-frame check (cockpit / UI matrices and materials across
 * the fades), magnifier / heart / kit states and haptic counts.
 */
import * as THREE from 'three';

import { EYE_Y, ZONES, angularRect, rectInZone } from '../core/layout.js';
import { GLASS_CALM, applyEnvironment, getEnvironment } from '../render/environment.js';
import { HEARTS, KIT, LENS, MODEL_BAND, ROOM_TARGET_BAND, rowGapDeg, targetBandRow } from '../core/room-layout.js';
import { STATION_TABLE, stationRows } from '../core/room-stations.js';
import { WORLD_MIX_UNIFORMS, addWorldMixSink, getFadeLog } from '../core/fade.js';
import { createBarLabelDrawer, createCaption, createLabelStrip } from '../ui/layouts.js';
import { createLens, createRoomPlaceholders } from '../core/room-placeholders.js';
import { createMagnifier, magnifierLensSize } from '../core/magnifier.js';
import { createSceneFog, setCalmMix, setWorldMix } from '../render/fog.js';
import { getSessionState, leaveCalm } from '../core/session-state.js';
import { startCore, updateCore } from '../core/core.js';
import { STRINGS } from '../lesson/strings.js';
import { barLabelQuad } from '../core/control-bar.js';
import { createBuildKit } from '../core/build-kit.js';
import { createControlBar } from '../core/control-bar.js';
import { createHeartControls } from '../core/heart-controls.js';
import { createMonitor } from '../core/monitor.js';
import { createRoomTransit } from '../core/room-transit.js';
import { getHapticCounts } from '../core/haptics.js';
import { getPlacement } from '../core/placement.js';
import { setViewCovered } from '../render/cover.js';

function parseOptions(query) {
	const only = String(query.only || '')
		.split(',')
		.map((s) => s.trim());
	return {
		demo: only.includes('demo'),
		lens: only.includes('lens'),
		lens9: only.includes('lens9'),
		hearts: only.includes('hearts'),
		build: only.includes('build'),
		choose: only.includes('choose'),
		inside: only.includes('inside'),
		calm: only.includes('calm'),
		side: query.side === 'left' ? -1 : 1,
	};
}

const round = (n, k = 1000) => Math.round(n * k) / k;


// ── Demo driver (same pattern as src/dev/scene-controls3.js) ────────────

const waiters = [];
function frames(n) {
	return new Promise((resolve) => {
		let left = n;
		const tick = () => {
			if (--left <= 0) resolve();
			else waiters.push(tick);
		};
		waiters.push(tick);
	});
}
const seconds = (s) => new Promise((resolve) => setTimeout(resolve, s * 1000));
async function until(fn, timeoutS = 10) {
	const t0 = performance.now();
	while (!fn()) {
		if (performance.now() - t0 > timeoutS * 1000) return false;
		await seconds(0.05);
	}
	return true;
}

function makeInput({ renderer, camera, player, controllers }) {
	const xr = () => renderer.xr.isPresenting;
	const pulses = { left: 0, right: 0 };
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
				/* not stubbable */
			}
		}
	}
	/** Aims from the rest pose (UI-71: 0.16 m to the side, 0.25 m below E, 0.32 m forward). */
	async function aim(hand, point) {
		const device = window.xrdevice.controllers[hand];
		const from = new THREE.Vector3(hand === 'left' ? -0.16 : 0.16, EYE_Y - 0.25, -0.32);
		const local = player.worldToLocal(point.clone());
		const m = new THREE.Matrix4().lookAt(from, local, new THREE.Vector3(0, 1, 0));
		const q = new THREE.Quaternion().setFromRotationMatrix(m);
		device.position.set(from.x, from.y, from.z);
		device.quaternion.set(q.x, q.y, q.z, q.w);
		await frames(4);
	}
	const el = renderer.domElement;
	function fire(type, point) {
		const rect = el.getBoundingClientRect();
		const ndc = point.clone().project(camera);
		const init = {
			bubbles: true,
			clientX: rect.left + ((ndc.x + 1) / 2) * rect.width,
			clientY: rect.top + ((1 - ndc.y) / 2) * rect.height,
			button: 0,
			pointerType: 'mouse',
		};
		el.dispatchEvent(type.indexOf('pointer') === 0 ? new PointerEvent(type, init) : new MouseEvent(type, init));
	}
	async function hover(hand, point) {
		if (xr()) return aim(hand, point);
		fire('pointermove', point);
		await seconds(0.1);
	}
	async function press(hand, point) {
		if (xr()) {
			await aim(hand, point);
			const device = window.xrdevice.controllers[hand];
			device.updateButtonValue('trigger', 1);
			await frames(3);
			device.updateButtonValue('trigger', 0);
			await frames(3);
			return;
		}
		fire('pointermove', point);
		await seconds(0.05);
		fire('pointerdown', point);
		await seconds(0.05);
		fire('pointerup', point);
		fire('click', point);
		await seconds(0.1);
	}
	async function calmPress(hand) {
		if (xr()) {
			const device = window.xrdevice.controllers[hand];
			const id = hand === 'left' ? 'x-button' : 'a-button';
			device.updateButtonValue(id, 1);
			await frames(3);
			device.updateButtonValue(id, 0);
			await frames(3);
		} else {
			window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space', key: ' ' }));
			await seconds(0.1);
		}
	}
	/** Rest pose for both hands (rays down into the lap: no hover). */
	async function rest() {
		if (!xr()) {
			fire('pointermove', new THREE.Vector3(0, -5, -1));
			return;
		}
		for (const hand of ['left', 'right']) {
			const device = window.xrdevice.controllers[hand];
			device.position.set(hand === 'left' ? -0.16 : 0.16, EYE_Y - 0.25, -0.32);
			device.quaternion.set(-0.7071, 0, 0, 0.7071);
		}
		await frames(3);
	}
	return { pulses, stubActuators, press, hover, calmPress, rest, xr };
}

/** The inside stand-in: a lumen 30 m in radius (UI-15), fogged. */
function createInsideStandIn() {
	const root = new THREE.Group();
	root.name = 'Artery_Root1_StandIn';
	root.visible = false;
	const lumen = new THREE.Mesh(
		new THREE.CylinderGeometry(30, 30, 160, 64, 1, true),
		new THREE.MeshStandardMaterial({ color: 0x9b3a30, side: THREE.BackSide, roughness: 0.9 }),
	);
	lumen.name = 'Artery_Wall_StandIn';
	lumen.rotation.z = Math.PI / 2;
	lumen.position.y = 30;
	root.add(lumen);
	return root;
}

export function startDevScene(globals, frameHooks, options) {
	const { scene, camera, renderer, player, controllers } = globals;
	const opts = parseOptions((options.params && options.params.query) || {});
	const started = performance.now();
	const launch = scene.getObjectByName('UI_LaunchPanel');
	if (launch) launch.visible = false;

	const cockpit = scene.getObjectByName('Cockpit_Root');
	const core = startCore({ renderer, scene, camera, player, cockpit });
	const interactions = core.interactions;
	const side = opts.side;

	// The one fog and the world mix, as src/index.js wires them for the
	// lesson (a dev scene runs without the lesson).
	if (!scene.fog) scene.fog = createSceneFog();
	scene.background = new THREE.Color(0x202326);
	applyEnvironment(scene, 'room');
	addWorldMixSink((wf, wc, cg, cc) => {
		setWorldMix(wf, wc);
		setCalmMix(cg, cc);
		setViewCovered(wf >= 1 || cg >= 1);
	});

	// ── Always-present UI (rest frame) ───────────────────────────────────
	const caption = createCaption({ scene, name: 'UI_Caption' });
	caption.setContent({ lines: [STRINGS['S0-04.cap.1'] || 'S0-04.cap.1'] });
	// As in the lesson, the caption is a ray panel: a hand ray to a low bin
	// crosses its text (the targets pass through it: `throughPanels`).
	interactions.registerPanel(caption);
	const strip = createLabelStrip({ scene });
	const fill = (s, k, v) => (s ? s.replace(`{${k}}`, v) : v);
	strip.setContent({
		values: [fill(STRINGS['STRIP.fld.mag'], 'MAG', '40'), fill(STRINGS['STRIP.fld.scale.8'], 'MM', '25'), STRINGS['STRIP.fld.time.8'] || '', STRINGS['STRIP.fld.thin.2'] || ''],
		note: '',
	});
	const drawer = createBarLabelDrawer({ menu: STRINGS['BAR.btn.1'], calm: STRINGS['BAR.btn.2'], skip: STRINGS['BAR.btn.3'] }, barLabelQuad());
	const barEvents = [];
	const bar = createControlBar({
		interactions,
		drawLabels: (ctx, layout) => drawer(ctx, layout),
		onSkip: () => barEvents.push('skip'),
		onMenu: () => barEvents.push('menu'),
	});
	scene.add(bar.group);
	const monitor = createMonitor({ side: -side });
	cockpit.add(monitor.group);

	// ── The room (stand-ins) and the inside ──────────────────────────────
	const room = createRoomPlaceholders();
	scene.add(room.root);
	const inside = createInsideStandIn();
	scene.add(inside);

	const transitEvents = [];
	let fadeColorAtSwap = -1;
	const transit = createRoomTransit({
		room: {
			root: room.root,
			restore: (state) => {
				room.setBench(state.bench === 'build' ? 'build' : 'exhibit');
				if (state.bench !== 'build') room.setModelState(state.model || 'today');
				room.setHeartState('patient', state.patient || 'rest');
			},
		},
		scene,
		insides: { 1: { root: inside } },
		onEvent: (e) => {
			transitEvents.push(`${e.type}:${e.from === undefined ? '' : e.from}>${e.to}`);
			if (e.type === 'swap') fadeColorAtSwap = WORLD_MIX_UNIFORMS.uWorldFadeColor.value.getHex();
		},
	});

	const lensEvents = [];
	// The stand-in barrel is built HERE, never in src/core/magnifier.js
	// (QA MJ-1, D-035: it must not ship in the student room chunk).
	const magnifier = createMagnifier({
		interactions,
		parent: room.root,
		lens: createLens(magnifierLensSize()),
		isReady: transit.roomReady,
		onEvent: (e) => {
			if (e.type !== 'station-hover' && e.type !== 'lens-hidden') lensEvents.push(`${e.type}:${e.station || e.key || ''}:${e.cause || (e.source && (e.source.hand || e.source.kind)) || ''}`);
		},
	});

	const heartEvents = [];
	const hearts = createHeartControls({
		interactions,
		parent: room.root,
		padParent: cockpit,
		side,
		labelSets: 1,
		isReady: transit.roomReady,
		hooks: {
			setLabels: (key, set) => room.setLabels(key, set),
			setSupply: (level) => room.setSupply(level),
			setCrossCut: (key, t) => room.setCrossCut(key, t),
		},
		onEvent: (e) => {
			if (e.type !== 'heart-hover') heartEvents.push(`${e.type}:${e.key || e.id || ''}${e.on === undefined ? '' : e.on ? ':on' : ':off'}`);
		},
	});

	const kitEvents = [];
	const kitHooks = { showPiece: (k, t) => room.showPiece(k, t), resetPieces: () => room.resetPieces() };
	const kitOne = createBuildKit({
		interactions,
		parent: room.root,
		mode: 'one-press',
		hooks: kitHooks,
		isReady: transit.roomReady,
		onEvent: (e) => kitEvents.push(`one:${e.type}:${e.key || ''}${e.step === undefined ? '' : ':' + e.step}`),
	});
	const kitChoose = createBuildKit({
		interactions,
		parent: room.root,
		mode: 'choose-place',
		hooks: kitHooks,
		isReady: transit.roomReady,
		onEvent: (e) => kitEvents.push(`choose:${e.type}:${e.key || ''}${e.step === undefined ? '' : ':' + e.step}`),
	});
	// Stand-in bin bodies and pieces at the kit's places.
	for (const b of ['red', 'cholesterol', 'fibrin', 'white', 'wall', 'platelets']) room.addBinBody(b, kitOne.binCentre(b));
	['cholesterol', 'white', 'platelets', 'fibrin', 'red'].forEach((k, i) => room.addPiece(k, kitOne.zoneCentre(i), KIT.dropDeg));
	let kit = opts.choose ? kitChoose : kitOne;

	transit.onRoomRestore((state) => {
		magnifier.reset();
		hearts.reset();
		kitOne.show(false);
		kitChoose.show(false);
		const build = !!(state && state.bench === 'build');
		hearts.show(!!state && !build);
		magnifier.setRoomState(build ? 'R5-build' : 'R-room');
		if (build) kit.start();
	});
	hearts.show(true);

	// Desktop: look at the exhibits (the caption below them).
	if (globals.controls && !renderer.xr.isPresenting) {
		camera.position.set(0, EYE_Y, 0);
		globals.controls.target.set(0, EYE_Y + 0.02, -1.5);
		globals.controls.update();
	}

	core.addUpdater((delta, now) => {
		room.update(delta, { rate: 70 + 30 * hearts.stairsLevel });
		magnifier.update(delta, now);
		hearts.update(delta, now);
		kitOne.update(delta, now);
		kitChoose.update(delta, now);
		bar.update(now);
		monitor.update(delta);
		restFrame.sample();
		for (let i = waiters.length; i > 0; i--) waiters.shift()();
	});
	frameHooks.push((delta) => updateCore(delta));

	// ── Rest-frame watch: cockpit and UI never move or fade (UI-18) ──────
	const restObjects = () => [cockpit, caption.panel.mesh, strip.panel.mesh, bar.group, monitor.group, hearts.pad.mesh];
	const restFrame = (() => {
		let base = null;
		let samples = 0;
		let moved = [];
		let changedDuringRamp = [];
		let fadeFrames = 0;
		const prevShown = [];
		return {
			arm() {
				scene.updateMatrixWorld(true);
				base = restObjects().map((o) => o.matrixWorld.clone());
				moved = [];
				changedDuringRamp = [];
				samples = 0;
				fadeFrames = 0;
				prevShown.length = 0;
			},
			sample() {
				if (!base) return;
				samples++;
				const objs = restObjects();
				// The ramps (0 < fade < 1): rest-frame objects must stay
				// visible; instrument changes are allowed only at fade 1 (UI-10).
				const f = WORLD_MIX_UNIFORMS.uWorldFade.value;
				const fading = f > 0 && f < 1;
				if (fading) fadeFrames++;
				for (let i = 0; i < objs.length; i++) {
					if (!objs[i].matrixWorld.equals(base[i]) && !moved.includes(objs[i].name)) moved.push(objs[i].name);
					const shown = isShown(objs[i]);
					if (fading && prevShown[i] !== undefined && shown !== prevShown[i] && !changedDuringRamp.includes(objs[i].name)) changedDuringRamp.push(objs[i].name);
					prevShown[i] = shown;
				}
			},
			report() {
				const fogged = [];
				for (const o of restObjects())
					o.traverse((m) => {
						if (!m.material) return;
						for (const mat of Array.isArray(m.material) ? m.material : [m.material]) if (mat.fog === true && !fogged.includes(m.name)) fogged.push(m.name);
					});
				return { armed: !!base, samples, fadeFrames, moved, changedDuringRamp, foggedRestMeshes: fogged, pass: !!base && moved.length === 0 && changedDuringRamp.length === 0 && fogged.length === 0 };
			},
		};
	})();
	function isShown(o) {
		for (let p = o; p; p = p.parent) if (!p.visible) return false;
		return true;
	}

	// ── Target geometry (UI-120, UI-125, UI-126) ─────────────────────────
	function targetRows() {
		scene.updateMatrixWorld(true);
		const rows = [];
		for (const t of magnifier.targets()) if (t.key !== 'lens' || magnifier.isOpen) rows.push({ group: t.key === 'lens' ? 'lens' : 'station', ...targetBandRow(t.id, t.mesh) });
		for (const t of hearts.targets()) if (t.kind === 'heart') rows.push({ group: 'heart', ...targetBandRow(t.id, t.mesh) });
		for (const t of kit.targets()) rows.push({ group: t.kind, ...targetBandRow(t.id, t.mesh) });
		const gaps = [];
		for (const grp of ['station', 'heart', 'bin']) {
			const g = rows.filter((r) => r.group === grp);
			for (let i = 0; i < g.length; i++)
				for (let j = i + 1; j < g.length; j++) {
					const d = rowGapDeg(g[i], g[j]);
					if (d < ROOM_TARGET_BAND.gapDeg - 0.05) gaps.push({ a: g[i].id, b: g[j].id, gapDeg: round(d, 100) });
				}
		}
		const pad = hearts.targets()
			.filter((t) => t.kind === 'pad')
			.map((t) => {
				const r = angularRect(t.mesh, t.rect);
				return { id: t.id, yaw: r.yaw.map((v) => round(v, 100)), elev: r.elev.map((v) => round(v, 100)), sizeDeg: [round(r.yaw[1] - r.yaw[0], 100), round(r.elev[1] - r.elev[0], 100)] };
			});
		const padRect = angularRect(hearts.pad.mesh);
		const padInZone = rectInZone(padRect, ZONES.S, side);
		return {
			rows,
			gapsUnder1Deg: gaps,
			pad: { rect: { yaw: padRect.yaw.map((v) => round(v, 100)), elev: padRect.elev.map((v) => round(v, 100)) }, inZoneS: padInZone, targets: pad },
			pass: rows.every((r) => r.inBand && r.bigEnough) && gaps.length === 0 && padInZone && pad.every((p) => p.sizeDeg[0] >= 3.3 && p.sizeDeg[1] >= 3.3),
		};
	}

	// ── Demo ─────────────────────────────────────────────────────────────
	const results = [];
	let status = opts.demo ? 'waiting' : 'off';
	const check = (name, pass, detail = '') => results.push({ name, pass: !!pass, detail: String(detail) });
	const input = makeInput({ renderer, camera, player, controllers });
	const centre = (obj) => obj.getWorldPosition(new THREE.Vector3());
	const H = { a: 'right', b: 'left' };
	const station = (n) => centre(scene.getObjectByName(`Model_Cutaway_Station_${n}`));
	const padPoint = (id) => hearts.pad.mesh.localToWorld(new THREE.Vector3(hearts.pad.rects[id].x, hearts.pad.rects[id].y, 0));
	const heartPoint = (key) => centre(hearts.proxies[key].plane);
	const lensPoint = () => centre(scene.getObjectByName('Model_Lens_Hit'));
	const binPoint = (k) => centre(kit.group.getObjectByName(`Room_KitBin_${k}_Hit`));
	const zonePoint = () => centre(kit.group.getObjectByName('Model_DropZone_Hit'));
	let rowsWithLens = null;

	async function runMagnifier() {
		await input.hover(H.a, station(1));
		await frames(3);
		check('magnifier: hovering a station shows its ring', scene.getObjectByName('Model_Cutaway_Station_1_Ring').visible);
		await input.press(H.a, station(1));
		check('magnifier: a press on station 1 opens the lens there', magnifier.isOpen && magnifier.station === 'upstream', JSON.stringify(magnifier.status()));
		await seconds(0.35);
		const f = magnifier.lensFrame();
		const yaw = (Math.atan2(f.position.x, -f.position.z) * 180) / Math.PI;
		const elev = (Math.atan2(f.position.y - EYE_Y, Math.hypot(f.position.x, f.position.z)) * 180) / Math.PI;
		check('magnifier: lens fully in after the 0.2 s fade, in place (yaw clamped to -5, elevation +3.5, 1.40 m)', magnifier.reveal === 1 && Math.abs(yaw + 5) < 0.05 && Math.abs(elev - LENS.elev) < 0.05 && Math.abs(Math.hypot(f.position.x, f.position.z) - LENS.D) < 0.005 && f.clamped, JSON.stringify({ yaw: round(yaw, 100), elev: round(elev, 100), reveal: magnifier.reveal }));
		check('magnifier: 12 degrees outer (0.29 m), 11-degree picture', Math.abs(f.outerM - 0.2943) < 0.002 && Math.abs(f.pictureM - 0.2697) < 0.002, `${round(f.outerM)} / ${round(f.pictureM)}`);
		rowsWithLens = targetRows();
		await input.press(H.b, station(5));
		check('magnifier: stations are inert while the lens is open (one lens at a time)', magnifier.station === 'upstream' && magnifier.isOpen);
		await input.press(H.b, lensPoint());
		check('magnifier: a press on the lens (other hand) closes it', !magnifier.isOpen);
		await seconds(0.35);
		check('magnifier: closed in place by the fade (reveal 0, lens hidden)', magnifier.reveal === 0 && !magnifier.lens.visible);
		await input.press(H.a, station(4));
		await seconds(0.35);
		check('magnifier: reopened at the station after the narrowing', magnifier.station === 'after' && magnifier.reveal === 1);
		await input.calmPress(H.a);
		await seconds(0.6);
		check('calm: the lens is hidden under the glass, still open', getSessionState().calm && magnifier.isOpen && !magnifier.lens.visible);
		leaveCalm('dev');
		await frames(3);
		check('calm: "continue" finds the lens open', magnifier.isOpen && magnifier.lens.visible && magnifier.reveal === 1);
		await seconds(1.6);
		magnifier.close('step');
		await seconds(0.35);
		check('magnifier: close("step") on step completion', !magnifier.isOpen && magnifier.reveal === 0 && lensEvents.some((e) => e.startsWith('lens-close:after:step')));
		magnifier.setMarked('upstream');
		await seconds(0.3);
		check('magnifier: the marked station shows its ring without hover', scene.getObjectByName('Model_Cutaway_Station_1_Ring').visible);
		magnifier.setMarked(null);
		// The blocked set (clot station) obeys the same spacing (one table: src/core/room-stations.js).
		magnifier.setStations(stationRows('blocked'));
		const blockedRows = targetRows();
		const st = blockedRows.rows.filter((r) => r.group === 'station');
		check('stations: the blocked set (upstream, clot, after, downstream) in band, >= 3 x 3, >= 1 degree apart', st.length === 4 && st.every((r) => r.inBand && r.bigEnough) && blockedRows.gapsUnder1Deg.length === 0, JSON.stringify(st.map((r) => [r.id, r.yaw])));
		magnifier.setStations(stationRows('open'));
		const clot = STATION_TABLE.clot;
		check('stations: one table (x in the model frame) drives the targets', Math.abs(centre(scene.getObjectByName('Model_Cutaway_Station_2')).x - STATION_TABLE.cap.x) < 0.001 && clot.n === 3, JSON.stringify(STATION_TABLE));
	}

	async function runHearts() {
		await input.rest();
		check('hearts: labels and cross-cut dimmed until a heart is selected', hearts.status().padStates.labels === 2 && hearts.status().padStates.crossCut === 2);
		await input.press(H.a, padPoint('labels'));
		check('hearts: a dimmed pad target does nothing', hearts.labelSet === null);
		await input.hover(H.b, heartPoint('patient'));
		check('hearts: hover shows the thin corner brackets', scene.getObjectByName('Model_Heart_Patient_Hover').visible);
		await input.press(H.b, heartPoint('patient'));
		check('hearts: a press selects the grandfather\'s heart (thick brackets + mark)', hearts.selected === 'patient' && scene.getObjectByName('Model_Heart_Patient_Selected').visible);
		await input.press(H.a, padPoint('labels'));
		check('hearts: labels on the selected heart (set 1, chosen state)', hearts.labelSet === 0 && hearts.status().padStates.labels === 1);
		await input.press(H.a, padPoint('supply'));
		await seconds(0.5);
		check('hearts: supply overlay on both hearts, ramped (>= 0.25 s)', hearts.supplyOn && hearts.supplyLevel === 1);
		await input.press(H.b, padPoint('stairs'));
		await seconds(2.0);
		const mid = hearts.stairsLevel;
		check('hearts: stairs is an authored ramp (about 8 beats up)', hearts.stairsOn && mid > 0.15 && mid < 0.5, round(mid));
		await input.calmPress(H.b);
		await seconds(0.7);
		check('calm: the stairs ramp is put back to its first frame under the glass', hearts.stairsLevel === 0, round(hearts.stairsLevel));
		leaveCalm('dev');
		await seconds(0.9);
		check('calm: first frame held after "continue"', hearts.stairsLevel === 0);
		await until(() => hearts.stairsLevel > 0.05, 3);
		await input.press(H.a, padPoint('crossCut'));
		await seconds(0.4);
		check('hearts: cross-cut on the selected heart (0.3 s cross-fade done)', hearts.crossCut.patient && hearts.status().crossT.patient === 1);
		await input.press(H.a, heartPoint('healthy'));
		check('hearts: selecting the other heart moves the labels; its cross-cut is off', hearts.selected === 'healthy' && hearts.labelSet === 0 && hearts.status().padStates.crossCut === 0);
	}

	async function runTransit() {
		restFrame.arm();
		const inP = transit.fadeToInside(1);
		await frames(2);
		check('transit: the room targets are inert as soon as the fade starts', !transit.roomReady());
		await inP;
		check('transit: inside after ONE world fade (room hidden, inside shown)', transit.where === 1 && !room.root.visible && inside.visible);
		check('transit: the room was reset under the fade (lens closed, selection and toggles off)', !magnifier.isOpen && hearts.selected === null && !hearts.supplyOn && !hearts.stairsOn);
		check('transit: render environment "inside" applied in the swap frame; fade colour Glass Calm', getEnvironment() === 'inside' && fadeColorAtSwap === GLASS_CALM, `${getEnvironment()} ${fadeColorAtSwap.toString(16)}`);
		await transit.fadeToRoom({ model: 'blocked', patient: 'blocked' });
		const starts = getFadeLog()
			.filter((e) => e.event === 'fade-out')
			.slice(-2)
			.map((e) => e.t);
		const gap = starts.length === 2 ? starts[1] - starts[0] : 0;
		check('transit: fade starts >= 1.5 s apart (UI-84), the second asked for at once', gap >= 1.49, round(gap, 100));
		check('transit: back in the room in the scene\'s RESULT state', room.root.visible && !inside.visible && room.modelState === 'blocked' && transit.where === 'room');
		check('transit: no room target live in the 1.0 s hold after the fade came in', !transit.roomReady());
		await input.press(H.a, heartPoint('patient'));
		check('transit: a press during the hold is refused', hearts.selected === null);
		await transit.whenRoomSettled();
		await input.press(H.a, heartPoint('patient'));
		check('transit: after the hold the room answers again', hearts.selected === 'patient');
		const rf = restFrame.report();
		check('transit: cockpit, caption, strip, bar, monitor and pad stayed still, and shown or hidden unchanged through every ramp of both fades (changes only at fade 1); none is fogged', rf.pass && rf.fadeFrames > 10, JSON.stringify(rf));
		const fl = getFadeLog().slice(-8).map((e) => e.event);
		check('transit: world fades only (no veil)', fl.filter((e) => e === 'swap').length >= 2);
	}

	async function runBuild(k, label) {
		kit = k;
		await transit.fadeToRoom({ bench: 'build' });
		await transit.whenRoomSettled();
		check(`${label}: bench set under the fade (hearts on the back shelf, bins shown)`, room.kit.visible && kit.status().shown && kit.step === 0);
		check(`${label}: the lens is not offered in R5-build (stations hidden, open refused)`, !magnifier.open('throat') && !magnifier.stationsGroup.visible && magnifier.status().blockedBy === 'R5-build');
		const rows = targetRows();
		check(`${label}: bins and drop zone inside UI-120, >= 3 x 3 degrees, 1-degree gaps`, rows.pass, JSON.stringify(rows.rows.filter((r) => r.group === 'bin' || r.group === 'zone')));
		const order = ['cholesterol', 'white', 'platelets', 'fibrin', 'red'];
		const hand = (i) => (i % 2 ? H.b : H.a);
		if (k.mode === 'one-press') {
			await input.press(H.a, binPoint('red'));
			await input.press(H.b, binPoint('wall'));
			check(`${label}: two wrong pieces: ordinary press feedback only, nothing placed, wrong bins dim`, kit.step === 0 && kit.placedCount === 0 && kit.status().dimWrong && kitEvents.filter((e) => e.startsWith('one:wrong')).length === 2);
			for (let i = 0; i < order.length; i++) {
				await input.press(hand(i), binPoint(order[i]));
				check(`${label}: piece ${i + 1} (${order[i]}) placed by ONE press on its bin`, kit.placedCount === i + 1);
				await until(() => kit.step === i + 1, 5);
			}
		} else {
			await input.press(H.a, zonePoint());
			check(`${label}: a press on the zone with nothing chosen does nothing`, kit.placedCount === 0 && kitEvents.includes('choose:empty-press::0'));
			await input.press(H.a, binPoint('white'));
			check(`${label}: a press on a bin chooses (chosen outline)`, kit.chosen === 'white' && kit.group.getObjectByName('Room_KitBin_white_Chosen').visible);
			await input.press(H.b, binPoint('white'));
			check(`${label}: the chosen bin again clears it`, kit.chosen === null);
			await input.press(H.a, binPoint('white'));
			await input.press(H.a, zonePoint());
			check(`${label}: a wrong piece on the zone: not placed, stays in its bin`, kit.placedCount === 0 && kit.chosen === null);
			for (let i = 0; i < order.length; i++) {
				await input.press(hand(i), binPoint(order[i]));
				check(`${label}: choosing ${order[i]} places nothing`, kit.placedCount === i);
				await input.press(hand(i), zonePoint());
				check(`${label}: piece ${i + 1} placed by the press on the drop zone`, kit.placedCount === i + 1);
				await until(() => kit.step === i + 1, 5);
			}
		}
		check(`${label}: build complete after five placements`, kit.done && kitEvents.some((e) => e.startsWith(`${k.mode === 'one-press' ? 'one' : 'choose'}:complete`)));
	}

	async function run() {
		status = 'running';
		if (input.xr()) {
			input.stubActuators();
			await until(() => getPlacement().placed && getPlacement().phase === 'idle', 8);
		} else {
			H.a = H.b = 'mouse';
		}
		await transit.whenRoomSettled();
		const rows = targetRows();
		check('layout: every room target inside UI-120 (yaw -21..21, elevation -2.5..10, 1-2 m, >= 3 x 3 degrees, 1-degree gaps); pad in zone S', rows.pass, JSON.stringify({ failed: rows.rows.filter((r) => !r.inBand || !r.bigEnough), gaps: rows.gapsUnder1Deg, pad: rows.pad }));
		await runMagnifier();
		check('layout: the open lens inside UI-120 too', rowsWithLens && rowsWithLens.rows.filter((r) => r.group === 'lens').every((r) => r.inBand && r.bigEnough), JSON.stringify(rowsWithLens && rowsWithLens.rows.filter((r) => r.group === 'lens')));
		await runHearts();
		await runTransit();
		await runBuild(kitOne, 'build (one press, D-024)');
		await runBuild(kitChoose, 'build (choose-place, UI-126)');
		if (input.xr()) {
			check('haptics: pulses reached both hands (stubbed actuators)', input.pulses.left > 0 && input.pulses.right > 0, JSON.stringify(input.pulses));
			check('haptics: a "complete" double pulse after each placement', (getHapticCounts().complete || 0) >= 10, JSON.stringify(getHapticCounts()));
		}
		status = 'done';
	}

	// ── Static end states for captures ───────────────────────────────────
	async function staticState() {
		await transit.whenRoomSettled();
		if (opts.build) {
			kit = opts.choose ? kitChoose : kitOne;
			await transit.fadeToRoom({ bench: 'build' });
			await transit.whenRoomSettled();
			kit.skipStep();
			await until(() => kit.step === 1, 5);
			kit.skipStep();
			await until(() => kit.step === 2, 5);
		}
		if (opts.hearts) {
			hearts.select('patient');
			hearts.press('labels');
			hearts.press('supply');
		}
		if (opts.lens || opts.lens9) magnifier.open(opts.lens9 ? 'downstream' : 'throat');
		if (opts.inside) await transit.fadeToInside(1);
		if (opts.calm) {
			await seconds(0.5);
			await input.calmPress('right');
		}
	}

	if (opts.demo) {
		const startWhenReady = () => {
			const ready = renderer.xr.isPresenting ? controllers.left && controllers.right : !new URLSearchParams(location.search).has('xr');
			if (ready && status === 'waiting') run().catch((e) => check('demo crashed', false, e && e.stack));
			else if (status === 'waiting') setTimeout(startWhenReady, 200);
		};
		renderer.xr.addEventListener('sessionstart', () => setTimeout(startWhenReady, 300));
		if (!new URLSearchParams(location.search).has('xr')) setTimeout(startWhenReady, 500);
	} else {
		const go = () => staticState().catch((e) => console.error('[PAGE_ERROR] u01-core static state failed:', e));
		if (new URLSearchParams(location.search).has('xr')) renderer.xr.addEventListener('sessionstart', () => setTimeout(go, 1500));
		else setTimeout(go, 300);
	}

	const ready = (async () => {
		try {
			await renderer.compileAsync(scene, camera);
		} catch {
			renderer.compile(scene, camera);
		}
		return true;
	})();

	const report = { name: 'u01-core', options: opts, layout: { model: MODEL_BAND, hearts: HEARTS, lens: LENS, band: ROOM_TARGET_BAND } };
	Object.defineProperties(report, {
		sinceStartMs: { enumerable: true, get: () => Math.round(performance.now() - started) },
		state: { enumerable: true, get: () => getSessionState() },
		targets: { enumerable: true, get: () => targetRows() },
		transit: { enumerable: true, get: () => ({ ...transit.status(), events: transitEvents.slice(-20) }) },
		fades: { enumerable: true, get: () => getFadeLog().slice(-16) },
		restFrame: { enumerable: true, get: () => restFrame.report() },
		magnifier: { enumerable: true, get: () => ({ ...magnifier.status(), log: lensEvents.slice(-20) }) },
		hearts: { enumerable: true, get: () => ({ ...hearts.status(), log: heartEvents.slice(-30) }) },
		kit: { enumerable: true, get: () => ({ one: kitOne.status(), choose: kitChoose.status(), log: kitEvents.slice(-40) }) },
		input: { enumerable: true, get: () => ({ ...interactions.getStats(), tracked: interactions.trackedControllerCount() }) },
		haptics: { enumerable: true, get: () => ({ requested: getHapticCounts(), received: input.pulses }) },
		demo: {
			enumerable: true,
			get: () => ({ status, pass: results.length > 0 && results.every((r) => r.pass), failed: results.filter((r) => !r.pass), results }),
		},
	});
	return { ready, report: () => report };
}
