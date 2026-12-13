/**
 * @file `?dev=u01-audio` - the Update 01 sounds (owner: sound-designer).
 *
 * SOUND_LIST part I: the model room (room colour, window air, dock and
 * undock), the two hearts (the beat at the selected stand, the switch in a
 * beat gap, "stairs" 70 -> 100 -> 70 per minute on the one beat clock),
 * the cutaway's flow (whole model, the lens, block, return with the warm
 * pad once per lesson), "build the model" (place, not yet) and the lens
 * cues. A panel of buttons (placeholder English labels: dev only, never
 * student-facing), stand-ins for the stands, the cutaway, the lens spots,
 * a build slot and the monitor, a status read-out. Contract:
 * src/dev/scene-blank.js. Inert without the URL parameter.
 *
 * Options (URL, via params.query):
 *   cut=0..6   the cut ladder of SOUND_LIST D.6 (a boot choice)
 *   levels=0   skip the offline renders (node counts per cut stay)
 *   selftest=1 QA-SND-7: a timed script (about 37 s after the unlock) with
 *              checks in the report; a failed check is a console error.
 *              Without an explicit frames=N it raises the shot's frames.
 *
 * Headless: `bash tools/shot.sh --timeout 150000 xr dev=u01-audio
 * selftest=1` (the VR button's click unlocks the audio).
 *
 * The session state is the engine's stub, fed with snapshots of the shape
 * src/core/session-state.js publishes (mode, visibility, cause,
 * heartbeatRests, monitorLive).
 */
import * as THREE from 'three';

import {
	bindSessionState,
	blockModelFlow,
	buildNotYet,
	buildPlace,
	closeLens,
	configureAudio,
	dockAudio,
	enterAudioRoom,
	getAudioContext,
	getAudioStats,
	getMonitorReading,
	getSessionStub,
	getStairs,
	installAudioUnlock,
	isAudioUnlocked,
	moveLens,
	openLens,
	playCue,
	prepareAudio,
	resetBuild,
	returnModelFlow,
	setHeartStands,
	setListener,
	setModelAnchor,
	setModelFlow,
	setMonitorAnchor,
	setSelectedHeart,
	setStairs,
	startAudioSession,
	startLapse,
	subscribeBeat,
	subscribeMonitorLive,
	undockAudio,
	updateAudio,
} from '../audio/engine.js';
import { countNodesPerCut, measureU01 } from '../audio/offline.js';

const PANEL_W = 1280;
const PANEL_H = 600;
const PANEL_M = 1.0;
const COLS = 8;
const BTN_W = 150;
const BTN_H = 86;
const GAP = 8;
const TOP = 70;
const LEVELS_TIMEOUT_MS = 90000;

const CREATE_METHODS = [
	'createAnalyser',
	'createBiquadFilter',
	'createBuffer',
	'createBufferSource',
	'createChannelMerger',
	'createChannelSplitter',
	'createConstantSource',
	'createConvolver',
	'createDelay',
	'createDynamicsCompressor',
	'createGain',
	'createIIRFilter',
	'createOscillator',
	'createPanner',
	'createPeriodicWave',
	'createStereoPanner',
	'createWaveShaper',
];

function clampInt(raw, lo, hi, dflt) {
	const n = parseInt(raw, 10);
	return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : dflt;
}

export function startDevScene(globals, frameHooks, options) {
	const { scene, camera, renderer } = globals;
	const params = options.params || {};
	const q = params.query || {};
	const cut = clampInt(q.cut, 0, 6, 0);
	const wantLevels = q.levels !== '0';
	const started = performance.now();
	if (q.selftest === '1' && !Number.isFinite(params.frames)) params.frames = 5600;

	configureAudio({ cut });
	prepareAudio();
	installAudioUnlock(document);

	// ── Session-state stub (snapshot shape of src/core) ──────────────
	const stub = getSessionStub();
	bindSessionState(stub);
	let snap = {
		mode: 'running',
		visibility: 'visible',
		cause: 'boot',
		heartbeatRests: [],
		monitorLive: true,
	};
	function setSnap(patch) {
		snap = { ...snap, ...patch };
		snap.monitorLive =
			snap.mode === 'running' && snap.visibility === 'visible' && snap.heartbeatRests.length === 0;
		stub.set(snap);
		redraw();
	}
	stub.set(snap);

	// ── Stand-ins ────────────────────────────────────────────────────
	const basic = (color) => new THREE.MeshBasicMaterial({ color });
	const box = (name, color, size, pos) => {
		const m = new THREE.Mesh(new THREE.BoxGeometry(...size), basic(color));
		m.name = name;
		m.position.set(...pos);
		scene.add(m);
		return m;
	};
	const monitor = box('Dev_U01_Monitor', 0x0d1a22, [0.3, 0.22, 0.02], [0.56, 1.22, -0.95]);
	const healthy = box('Dev_U01_Heart_Healthy', 0xc0504d, [0.2, 0.24, 0.2], [-0.8, 1.15, -1.6]);
	const patient = box('Dev_U01_Heart_Patient', 0x9a3a3a, [0.2, 0.24, 0.2], [0.8, 1.15, -1.6]);
	const model = box('Dev_U01_Cutaway', 0x8a3a3a, [0.6, 0.08, 0.08], [0, 0.95, -1.5]);
	const spotBefore = box('Dev_U01_Lens_Before', 0xdddddd, [0.03, 0.03, 0.03], [-0.2, 1.01, -1.5]);
	const spotNarrow = box('Dev_U01_Lens_Narrow', 0xffd27f, [0.03, 0.03, 0.03], [0.02, 1.01, -1.5]);
	const spotAfter = box('Dev_U01_Lens_After', 0xdddddd, [0.03, 0.03, 0.03], [0.22, 1.01, -1.5]);
	const slot = box('Dev_U01_Build_Slot', 0x5a6a7a, [0.08, 0.02, 0.08], [0.3, 0.9, -1.2]);
	setListener(camera);
	setMonitorAnchor(monitor);
	setHeartStands({ healthy, patient });
	setModelAnchor(model);

	let sessionStarted = false;
	let createdAfterBuild = 0;
	let wrapped = false;
	function afterUnlock() {
		if (!isAudioUnlocked()) return;
		if (!wrapped) {
			wrapped = true;
			const ctx = getAudioContext();
			for (const name of CREATE_METHODS) {
				const fn = ctx[name];
				if (typeof fn !== 'function') continue;
				ctx[name] = function counted(...args) {
					createdAfterBuild++;
					return fn.apply(this, args);
				};
			}
		}
		if (!sessionStarted) {
			sessionStarted = true;
			startAudioSession();
			if (!selftest) enterAudioRoom({ heart: true, modelFlow: 1 });
			redraw();
		}
	}
	document.addEventListener('click', afterUnlock);
	document.addEventListener('keydown', afterUnlock);
	renderer.xr.addEventListener('sessionstart', afterUnlock);

	// ── Beat watcher (QA-SND-7: indices consecutive through a ramp) ──
	const beats = { seen: 0, breaks: 0, repeats: 0, last: -1, lastMs: -1, minMs: Infinity, maxMs: 0, intervals: [] };
	let recordIntervals = false;
	subscribeBeat((index, part) => {
		if (part !== 0) return;
		const now = performance.now();
		beats.seen++;
		if (beats.last >= 0) {
			if (index === beats.last) beats.repeats++;
			else if (index !== beats.last + 1) beats.breaks++;
			else if (beats.lastMs >= 0) {
				const d = now - beats.lastMs;
				if (recordIntervals) {
					beats.intervals.push(Math.round(d));
					if (d < beats.minMs) beats.minMs = d;
					if (d > beats.maxMs) beats.maxMs = d;
				}
			}
		}
		beats.last = index;
		beats.lastMs = now;
	});
	subscribeMonitorLive(() => {
		// A pause is not a break: no beat is owed after PAUSED (D.3).
		beats.last = -1;
		beats.lastMs = -1;
	});

	// ── Buttons ──────────────────────────────────────────────────────
	let buildStep = 1;
	const lensSpots = [
		{ label: 'before', object: spotBefore, speed: 1 },
		{ label: 'narrow', object: spotNarrow, speed: 2 },
		{ label: 'after', object: spotAfter, speed: 1 },
	];
	let lensIndex = 0;
	const buttons = [
		{ label: 'Enter room', run: () => enterAudioRoom({ heart: true }) },
		{ label: 'Dock', run: () => dockAudio() },
		{ label: 'Undock', run: () => undockAudio() },
		{ label: 'Heart healthy', run: () => (setSelectedHeart('healthy'), playCue('SND-UI-PRESS')) },
		{ label: 'Heart patient', run: () => (setSelectedHeart('patient'), playCue('SND-UI-PRESS')) },
		{ label: 'Heart none', run: () => (setSelectedHeart(null), playCue('SND-UI-PRESS')) },
		{
			label: () => `Stairs (${getStairs().phase})`,
			run: () => {
				const p = getStairs().phase;
				const on = p === 'rest' || p === 'down';
				setStairs(on);
				playCue('SND-UI-TOGGLE', { variant: on ? 'on' : 'off' });
			},
		},
		{ label: 'Age run 6 s', run: () => startLapse('decades', 6, { object: model }) },
		{ label: 'Model flow 1', run: () => setModelFlow({ flow: 1 }, 0.6) },
		{ label: 'Model flow 0.7', run: () => setModelFlow({ flow: 0.7 }, 0.6) },
		{ label: 'Block', run: () => blockModelFlow() },
		{ label: 'Return', run: () => returnModelFlow() },
		{
			label: () => `Lens ${lensSpots[lensIndex].label}`,
			run: () => {
				const sp = lensSpots[lensIndex];
				if (getAudioStats().room.lensOpen) {
					moveLens({ object: sp.object, speed: sp.speed });
					playCue('SND-UI-PRESS', { object: sp.object });
				} else openLens({ object: sp.object, speed: sp.speed });
				lensIndex = (lensIndex + 1) % lensSpots.length;
			},
		},
		{ label: 'Lens close', run: () => closeLens() },
		{
			label: () => `Place ${buildStep}`,
			run: () => {
				buildPlace(buildStep, { object: slot });
				if (buildStep === 7) playCue('SND-UI-DONE');
				buildStep = (buildStep % 7) + 1;
			},
		},
		{ label: 'Not yet', run: () => buildNotYet(0, { object: slot }) },
		{ label: 'Reset build', run: () => resetBuild() },
		{ label: 'Calm view', run: () => snap.mode === 'running' && setSnap({ mode: 'calm', cause: 'panel' }) },
		{ label: 'Continue', run: () => setSnap({ mode: 'running', visibility: 'visible', cause: 'continue' }) },
		{ label: 'Menu', run: () => snap.mode === 'running' && setSnap({ mode: 'menu', cause: 'menu' }) },
	];

	// ── Panel ────────────────────────────────────────────────────────
	const canvas = document.createElement('canvas');
	canvas.width = PANEL_W;
	canvas.height = PANEL_H;
	const g2d = canvas.getContext('2d');
	const texture = new THREE.CanvasTexture(canvas);
	texture.colorSpace = THREE.SRGBColorSpace;
	texture.minFilter = THREE.LinearFilter;
	texture.generateMipmaps = false;
	const panel = new THREE.Mesh(
		new THREE.PlaneGeometry(PANEL_M, (PANEL_M * PANEL_H) / PANEL_W),
		new THREE.MeshBasicMaterial({ map: texture, transparent: true }),
	);
	panel.name = 'Dev_U01_Audio_Panel';
	panel.position.set(-0.2, 1.3, -0.95);
	panel.lookAt(0, 1.2, 0);
	scene.add(panel);
	let hovered = -1;
	const rectOf = (i) => [GAP + (i % COLS) * (BTN_W + GAP), TOP + Math.floor(i / COLS) * (BTN_H + GAP)];
	function redraw() {
		g2d.clearRect(0, 0, PANEL_W, PANEL_H);
		g2d.fillStyle = 'rgba(14, 22, 32, 0.94)';
		g2d.fillRect(0, 0, PANEL_W, PANEL_H);
		g2d.fillStyle = '#cfe3f0';
		g2d.font = 'bold 28px sans-serif';
		g2d.textAlign = 'left';
		g2d.textBaseline = 'middle';
		const st = isAudioUnlocked() ? 'sound on' : 'click once to unlock the sound';
		g2d.fillText(`Dev audio U01 (cut ${cut}) - ${st} - ${snap.mode}/${snap.visibility}`, GAP + 4, 34);
		g2d.font = '20px sans-serif';
		g2d.textAlign = 'center';
		for (let i = 0; i < buttons.length; i++) {
			const [x, y] = rectOf(i);
			const b = buttons[i];
			g2d.fillStyle = i === hovered ? '#5fa5d6' : '#2a4258';
			g2d.fillRect(x, y, BTN_W, BTN_H);
			g2d.fillStyle = i === hovered ? '#0a1a28' : '#ffffff';
			g2d.fillText(typeof b.label === 'function' ? b.label() : b.label, x + BTN_W / 2, y + BTN_H / 2);
		}
		texture.needsUpdate = true;
	}
	redraw();
	function buttonAtUv(uv) {
		const x = uv.x * PANEL_W;
		const y = (1 - uv.y) * PANEL_H;
		for (let i = 0; i < buttons.length; i++) {
			const [bx, by] = rectOf(i);
			if (x >= bx && x <= bx + BTN_W && y >= by && y <= by + BTN_H) return i;
		}
		return -1;
	}
	function press(i) {
		if (i < 0) return;
		buttons[i].run();
		redraw();
	}
	function setHovered(i) {
		if (i === hovered) return;
		hovered = i;
		if (i >= 0) playCue('SND-UI-HOVER', { object: panel });
		redraw();
	}
	const raycaster = new THREE.Raycaster();
	const hits = [];
	const tmpMatrix = new THREE.Matrix4();
	const ndc = new THREE.Vector2();
	function hitFromController(controller) {
		tmpMatrix.identity().extractRotation(controller.matrixWorld);
		raycaster.ray.origin.setFromMatrixPosition(controller.matrixWorld);
		raycaster.ray.direction.set(0, 0, -1).applyMatrix4(tmpMatrix);
		hits.length = 0;
		raycaster.intersectObject(panel, false, hits);
		return hits.length && hits[0].uv ? buttonAtUv(hits[0].uv) : -1;
	}
	const controllers = [renderer.xr.getController(0), renderer.xr.getController(1)];
	for (const c of controllers) c.addEventListener('select', () => press(hitFromController(c)));
	function hitFromMouse(e) {
		const rect = renderer.domElement.getBoundingClientRect();
		ndc.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
		raycaster.setFromCamera(ndc, camera);
		hits.length = 0;
		raycaster.intersectObject(panel, false, hits);
		return hits.length && hits[0].uv ? buttonAtUv(hits[0].uv) : -1;
	}
	renderer.domElement.addEventListener('click', (e) => {
		if (!renderer.xr.isPresenting) press(hitFromMouse(e));
	});
	renderer.domElement.addEventListener('mousemove', (e) => {
		if (!renderer.xr.isPresenting) setHovered(hitFromMouse(e));
	});
	window.addEventListener('keydown', (e) => {
		if (e.code === 'Space' && snap.mode === 'running') setSnap({ mode: 'calm', cause: 'space' });
	});

	// ── Self-test (QA-SND-7) ─────────────────────────────────────────
	const selftest = q.selftest === '1' ? { t0: -1, step: 0, results: [] } : null;
	const st = () => getAudioStats();
	const rm = () => getAudioStats().room;
	const mark = {};
	const hold = { rate: 0, period: 0, dub: 0, samples: 0 };
	function check(name, pass, value) {
		selftest.results.push({ name, pass: !!pass, value: value === undefined ? null : value });
		if (!pass) console.error(`[SELFTEST] FAIL ${name}: ${JSON.stringify(value === undefined ? null : value)}`);
	}
	function calmRound(t, mode, cause, inside) {
		return [
			[t, () => setSnap({ mode, cause })],
			...(inside ? [[t + 0.3, inside]] : []),
			[
				t + 0.5,
				() =>
					check(
						`${mode}: only the room tone sounds (stage <= 0.05, room tone on, heart OFF, PAUSED)`,
						st().gains.stage <= 0.05 && st().gains.room > 0 && st().heart === 'OFF' && !st().monitorLive,
						`${st().gains.stage}/${st().gains.room}/${st().heart}`,
					),
			],
			[t + 0.55, () => setSnap({ mode: 'running', cause: 'continue' })],
		];
	}
	const SCRIPT = [
		[0.2, () => (mark.nodes0 = st().nodes ? st().nodes.total : null)],
		[0.3, () => enterAudioRoom({ heart: true, modelFlow: 1 })],
		[
			1.8,
			() =>
				check(
					'room: STAND at the patient stand, window air, cutaway flow on the tool chain (low-pass), room tone 420 Hz',
					rm().inRoom && rm().air && st().heart === 'STAND' && rm().place === 'patient' &&
						st().scene.tool === 'model' && st().gains.toolType === 'lowpass' && st().gains.roomLp > 400 &&
						st().gains.far > 0 && st().gains.farHz > 600,
					`${st().heart}/${rm().place}/${st().scene.tool}/${st().gains.toolType}/${st().gains.roomLp}/${st().gains.far}/${st().gains.farHz}`,
				),
		],
		[1.9, () => setSelectedHeart('healthy')],
		[
			3.2,
			() =>
				check(
					'switch: beat at the healthy stand, moved inside a silent gap (margin > 0 ms)',
					rm().place === 'healthy' && rm().switches >= 1 && rm().switchMarginMinMs > 0,
					`${rm().place}/${rm().switches}/${rm().switchMarginMinMs}/${rm().switchLastSinceMs}`,
				),
		],
		[3.3, () => setSelectedHeart(null)],
		[
			4.6,
			() =>
				check(
					'switch back: no selection = the patient stand, every switch in a gap',
					rm().place === 'patient' && rm().switches >= 2 && rm().switchMarginMinMs > 0,
					`${rm().place}/${rm().switches}/${rm().switchMarginMinMs}`,
				),
		],
		[
			4.7,
			() => {
				recordIntervals = true;
				mark.beat0 = st().beatIndex;
				mark.stairsOk = setStairs(true, { hold: 2.5 });
			},
		],
		[5.0, () => check('stairs accepted in the room, climbing', mark.stairsOk && rm().stairs === 'up', rm().stairs)],
		[
			11.6,
			() => {
				const r = getMonitorReading();
				hold.rate = r.rate;
				hold.period = r.period;
				hold.dub = r.dub;
			},
		],
		[
			11.7,
			() =>
				check(
					'stairs hold: reading period 0.600 s, second sound 272 ms, rate 100',
					Math.abs(hold.period - 0.6) < 0.002 && Math.abs(hold.dub - 0.272) < 0.002 && Math.abs(hold.rate - 100) < 0.3,
					`${hold.period.toFixed(4)}/${hold.dub.toFixed(4)}/${hold.rate.toFixed(2)}`,
				),
		],
		[
			24.0,
			() => {
				recordIntervals = false;
				check(
					'stairs over: back to rest at 70 per minute',
					rm().stairs === 'rest' && Math.abs(rm().rate - 70) < 0.01,
					`${rm().stairs}/${rm().rate}`,
				);
				check(
					'stairs ramp: beat indices consecutive, none repeated or missing',
					beats.breaks === 0 && beats.repeats === 0 && st().beatIndex - mark.beat0 >= 25,
					`breaks ${beats.breaks} repeats ${beats.repeats} beats ${st().beatIndex - mark.beat0}`,
				);
				check(
					'stairs ramp: shortest beat about 600 ms, longest about 857 ms (frame-quantised)',
					beats.minMs > 560 && beats.minMs < 640 && beats.maxMs > 820 && beats.maxMs < 900,
					`${Math.round(beats.minMs)}/${Math.round(beats.maxMs)}`,
				);
			},
		],
		[24.1, () => openLens({ object: spotNarrow, speed: 2 })],
		[
			24.8,
			() =>
				check(
					'lens in the narrowing: speed 2, cut-off brighter (<= half an octave), flow at the lens',
					rm().lensOpen && rm().modelSpeed === 2 && st().gains.toolLp > 380 && st().gains.toolLp <= 425,
					`${rm().modelSpeed}/${st().gains.toolLp}`,
				),
		],
		[24.9, () => closeLens()],
		[
			25.6,
			() =>
				check(
					'lens closed: whole model, speed 1 (FN-U-S1), cut-off 300 Hz',
					!rm().lensOpen && rm().modelSpeed === 1 && Math.abs(st().gains.toolLp - 300) < 5,
					`${rm().modelSpeed}/${st().gains.toolLp}`,
				),
		],
		[25.7, () => blockModelFlow()],
		[
			28.9,
			() =>
				check(
					'block: cutaway silent, cut-off closed to 120 Hz, heartbeat still STAND',
					rm().modelFlowNow === 0 && st().gains.toolNoise < 0.0005 && st().gains.toolLp < 130 && st().heart === 'STAND',
					`${st().gains.toolNoise}/${st().gains.toolLp}/${st().heart}`,
				),
		],
		[29.0, () => returnModelFlow()],
		[29.5, () => check('return: flow rising, warm pad (mdl) sounding', rm().padKind === 'mdl' && rm().padSounding, rm().padKind)],
		[29.6, () => setSnap({ mode: 'calm', cause: 'selftest' })],
		[
			30.1,
			() =>
				check(
					'calm during the return: pad cut (not counted), flow back to its start, only the room tone',
					rm().padKind === null && !rm().warmDone && rm().modelFlow === 0 && st().gains.stage <= 0.05 && st().gains.room > 0,
					`${rm().padKind}/${rm().warmDone}/${rm().modelFlow}/${st().gains.stage}`,
				),
		],
		[30.2, () => setSnap({ mode: 'running', cause: 'continue' })],
		[31.3, () => (mark.returned = returnModelFlow())],
		[31.6, () => check('replay after the still frame: the pad plays again', mark.returned && rm().padKind === 'mdl' && rm().padPlays === 2, rm().padPlays)],
		[31.7, () => (mark.cues = st().cues.played)],
		[31.7, () => dockAudio()],
		[
			32.6,
			() =>
				check(
					'dock: out of the room, air off, beat at the monitor (ROOM), cut-off 350 Hz, arrival mark played',
					!rm().inRoom && !rm().air && rm().place === 'monitor' && st().heartStep === 'ROOM' && st().gains.roomLp < 360 &&
						st().scene.tool === 'off' && st().cues.played > mark.cues,
					`${rm().place}/${st().heartStep}/${st().gains.roomLp}/${st().scene.tool}/${st().cues.played - mark.cues}`,
				),
		],
		[32.7, () => (mark.stairsOut = setStairs(true))],
		[32.8, () => check('stairs refused outside the room', mark.stairsOut === false)],
		[32.9, () => undockAudio()],
		[
			34.0,
			() =>
				check(
					'undock: back in the room, air on, beat at the patient stand, cutaway flowing',
					rm().inRoom && rm().air && rm().place === 'patient' && st().scene.tool === 'model' && st().gains.roomLp > 400,
					`${rm().place}/${st().scene.tool}/${st().gains.roomLp}`,
				),
		],
		[
			34.1,
			() =>
				(mark.build = [
					buildPlace(1, { object: slot }),
					buildNotYet(3, { object: slot }),
				].join(',')),
		],
		[34.5, () => (mark.build2 = buildNotYet(3, { object: slot }))],
		[34.9, () => (mark.build3 = buildNotYet(3, { object: slot }))],
		[
			35.0,
			() =>
				check(
					'build: place and not-yet play; not-yet at most twice per slot',
					mark.build === 'true,true' && mark.build2 === true && mark.build3 === false,
					`${mark.build}/${mark.build2}/${mark.build3}`,
				),
		],
		...calmRound(35.1, 'calm', 'selftest', () => {
			const d0 = st().cues.dropped;
			const placed = buildPlace(2, { object: slot });
			openLens({ object: spotBefore });
			mark.calmCues = `${placed}/${st().cues.dropped - d0}`;
		}),
		...calmRound(35.8, 'menu', 'menu'),
		...calmRound(36.5, 'system', 'wrap-up'),
		[
			37.3,
			() => {
				check('calm: build and lens cues do not fire (2 dropped)', mark.calmCues === 'false/2', mark.calmCues);
				closeLens();
			},
		],
		[37.4, () => setSnap({ visibility: 'hidden', cause: 'xr:hidden' })],
		[37.9, () => check('hidden: context suspended', getAudioContext().state === 'suspended', getAudioContext().state)],
		[38.0, () => setSnap({ visibility: 'visible', mode: 'running', cause: 'continue' })],
		[
			38.8,
			() => {
				check('events per frame within 64', st().events.maxFrame <= 64, st().events.maxFrame);
				check('nodes 88 before and after (cut 0)', cut !== 0 || (mark.nodes0 === 88 && st().nodes.total === 88), `${mark.nodes0}/${st().nodes.total}`);
				check('no node created after the build', createdAfterBuild === 0, createdAfterBuild);
				check('voices at most 8', st().voices.max <= 8, st().voices.max);
			},
		],
	];
	function runSelftest() {
		if (!selftest || !isAudioUnlocked() || !sessionStarted) return;
		const now = performance.now() / 1000;
		if (selftest.t0 < 0) selftest.t0 = now;
		const t = now - selftest.t0;
		while (selftest.step < SCRIPT.length && SCRIPT[selftest.step][0] <= t) {
			SCRIPT[selftest.step][1]();
			selftest.step++;
		}
	}

	// ── Status read-out ──────────────────────────────────────────────
	const statusCanvas = document.createElement('canvas');
	statusCanvas.width = 512;
	statusCanvas.height = 300;
	const s2d = statusCanvas.getContext('2d');
	const statusTex = new THREE.CanvasTexture(statusCanvas);
	statusTex.colorSpace = THREE.SRGBColorSpace;
	statusTex.minFilter = THREE.LinearFilter;
	statusTex.generateMipmaps = false;
	const status = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.176), new THREE.MeshBasicMaterial({ map: statusTex }));
	status.name = 'Dev_U01_Audio_Status';
	status.position.set(0, -0.2, 0);
	monitor.add(status);
	let statusAge = 1;
	function drawStatus() {
		const a = getAudioStats();
		const r = a.room;
		const lines = [
			`ctx ${a.state}  nodes ${a.nodes ? a.nodes.total : '-'}  new ${createdAfterBuild}  cut ${a.cut}`,
			`heart ${a.heart} at ${r.place} (sel ${r.selected})  ${a.monitorLive ? 'LIVE' : 'PAUSED'} #${a.beatIndex}`,
			`stairs ${r.stairs}  rate ${r.rate}  breaks ${beats.breaks}`,
			`room ${r.inRoom} air ${r.air}  tool ${a.scene.tool}  flow ${r.modelFlowNow} x${r.modelSpeed}`,
			`lens ${r.lensOpen}  pad ${r.padKind} plays ${r.padPlays} done ${r.warmDone}`,
			`events max ${a.events.maxFrame}/${a.events.budget}  voices ${a.voices.now}/${a.voices.max}`,
		];
		s2d.fillStyle = '#0b141b';
		s2d.fillRect(0, 0, 512, 300);
		s2d.fillStyle = '#cfe3f0';
		s2d.font = '15px monospace';
		s2d.textAlign = 'left';
		s2d.textBaseline = 'top';
		for (let i = 0; i < lines.length; i++) s2d.fillText(lines[i], 10, 10 + i * 44);
		statusTex.needsUpdate = true;
	}

	frameHooks.push((delta) => {
		runSelftest();
		updateAudio();
		if (renderer.xr.isPresenting) {
			let h = -1;
			for (const c of controllers) {
				if (!c.visible) continue;
				const i = hitFromController(c);
				if (i >= 0) {
					h = i;
					break;
				}
			}
			setHovered(h);
		}
		statusAge += delta || 0;
		if (statusAge >= 0.5) {
			statusAge = 0;
			drawStatus();
			redraw();
		}
	});

	// ── Offline measurements ────────────────────────────────────────
	let nodesPerCut = null;
	let levels = null;
	const ready = (async () => {
		try {
			nodesPerCut = countNodesPerCut();
		} catch (err) {
			nodesPerCut = { error: String(err && err.message ? err.message : err) };
		}
		if (wantLevels) {
			try {
				levels = await Promise.race([
					measureU01(cut),
					new Promise((resolve) => setTimeout(() => resolve({ error: 'timeout' }), LEVELS_TIMEOUT_MS)),
				]);
			} catch (err) {
				levels = { error: String(err && err.message ? err.message : err) };
			}
		}
		return true;
	})();

	const report = { name: 'u01-audio', options: { cut, levels: wantLevels } };
	Object.defineProperties(report, {
		sinceStartMs: { enumerable: true, get: () => Math.round(performance.now() - started) },
		engine: { enumerable: true, get: () => getAudioStats() },
		nodesCreatedAfterBuild: { enumerable: true, get: () => createdAfterBuild },
		beats: {
			enumerable: true,
			get: () => ({
				seen: beats.seen,
				breaks: beats.breaks,
				repeats: beats.repeats,
				minIntervalMs: Number.isFinite(beats.minMs) ? Math.round(beats.minMs) : null,
				maxIntervalMs: Math.round(beats.maxMs),
				intervalsMs: beats.intervals,
			}),
		},
		nodesPerCut: { enumerable: true, get: () => nodesPerCut },
		levels: { enumerable: true, get: () => levels },
		selftest: {
			enumerable: true,
			get: () =>
				selftest
					? {
							done: selftest.step === SCRIPT.length,
							passed: selftest.results.filter((r) => r.pass).length,
							failed: selftest.results.filter((r) => !r.pass).length,
							results: selftest.results,
						}
					: null,
		},
	});

	return { ready, report: () => report };
}
