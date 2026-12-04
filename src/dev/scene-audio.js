/**
 * @file `?dev=audio` - the sound engine's dev scene (owner: sound-designer).
 *
 * A panel of cue and state buttons (placeholder English labels: dev only,
 * never student-facing), a stand-in patient monitor with a needle, a flow
 * bar and the pause mark, and a small status read-out. Contract:
 * src/dev/scene-blank.js. Inert without the URL parameter.
 *
 * Options (URL, via params.query):
 *   cut=0..6   the cut ladder of SOUND_LIST D.6 (a boot choice)
 *   hrtf=1     HRTF panners instead of equal-power (SOUND_LIST D.4)
 *   levels=0   skip the offline level renders (faster start)
 *   selftest=1 a timed script of session changes with checks in the
 *              report (needs about 9 s after the unlock: frames=700)
 *
 * The session state is a stub here, fed with snapshots of the same shape
 * as src/core/session-state.js publishes (mode, visibility, cause,
 * heartbeatRests), so the adapter is tested on that shape.
 *
 * Desktop: click the page once (unlocks the audio), then click buttons;
 * Space = calm view. Headset: the VR button unlocks; trigger on a button;
 * A / B / X / Y = calm view; "Continue" leaves it.
 *
 * report() (shot report `devScene`): node counts (built graph and every cut
 * step, offline), audio-graph build time, the engine's frame span as a
 * window mean, sample rate, base and output latency, events per frame,
 * nodes created after the build, beats seen by the monitor, offline levels.
 */
import * as THREE from 'three';

import {
	CUE_IDS,
	configureAudio,
	getAudioContext,
	getAudioStats,
	getMonitorReading,
	getSessionStub,
	installAudioUnlock,
	isAudioUnlocked,
	magStep,
	playCue,
	prepareAudio,
	setBeatPreset,
	setBed,
	setDensityHold,
	setHeart,
	setListener,
	setMonitorAnchor,
	setReadingDuck,
	setSoundPreset,
	setTimeMode,
	startAudioSession,
	subscribeBeat,
	subscribeMonitorLive,
	updateAudio,
} from '../audio/engine.js';
import { countNodesPerCut, measureLevels } from '../audio/offline.js';

const PANEL_W = 1280;
const PANEL_H = 760;
const PANEL_M = 1.0;
const COLS = 8;
const BTN_W = 150;
const BTN_H = 86;
const GAP = 8;
const TOP = 70;
const MONITOR_POS = [0.56, 1.22, -0.95];
const LEVELS_TIMEOUT_MS = 20000;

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
	const hrtf = q.hrtf === '1';
	const wantLevels = q.levels !== '0';
	const started = performance.now();

	configureAudio({ cut, hrtf });
	prepareAudio();
	installAudioUnlock(document);

	// ── Session-state stub with the snapshot shape of src/core ──────
	const stub = getSessionStub();
	let snap = {
		mode: 'running',
		visibility: 'visible',
		cause: 'boot',
		heartbeatRests: [],
	};
	function setSnap(patch) {
		snap = { ...snap, ...patch };
		stub.set(snap);
		redraw();
	}
	function requestCalm(cause) {
		// UI-21: enter only; in a calm state it changes nothing.
		if (snap.mode !== 'running' || snap.visibility !== 'visible') return;
		setSnap({ mode: 'calm', cause });
	}
	let hideTimer = 0;

	// ── Start state: Scene 1 steady (slow motion, bed at flow 1) ─────
	setTimeMode('slow');
	setListener(camera);

	let sessionStarted = false;
	let createdAfterBuild = 0;
	let wrapped = false;
	function afterUnlock() {
		if (!isAudioUnlocked()) return;
		if (!wrapped) {
			wrapped = true;
			// QA-SND-4: count every node or buffer made after the build.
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
			if (params.shot) {
				// Headless: exercise the queue and the frame budget once.
				playCue('SND-UI-DONE');
				playCue('SND-UI-PAGE');
				playCue('SND-S1-PLATELETS');
				playCue('SND-UI-HINT2', { count: 3, object: monitor });
			}
			redraw();
		}
	}
	document.addEventListener('click', afterUnlock);
	document.addEventListener('keydown', afterUnlock);
	renderer.xr.addEventListener('sessionstart', afterUnlock);

	// ── Stand-in monitor (Dev_Audio_Monitor) ─────────────────────────
	const monitor = new THREE.Group();
	monitor.name = 'Dev_Audio_Monitor';
	monitor.position.fromArray(MONITOR_POS);
	monitor.lookAt(0, MONITOR_POS[1], 0);
	scene.add(monitor);
	const basic = (color) => new THREE.MeshBasicMaterial({ color });
	const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.22), basic(0x0d1a22));
	monitor.add(plate);
	const arc = new THREE.Mesh(
		new THREE.RingGeometry(0.075, 0.08, 32, 1, Math.PI * 0.2, Math.PI * 0.6),
		basic(0x2d4d5e),
	);
	arc.position.set(-0.04, -0.07, 0.001);
	monitor.add(arc);
	const needleMat = basic(0x7fe0c0);
	const needleGeo = new THREE.BoxGeometry(0.004, 0.08, 0.002);
	needleGeo.translate(0, 0.04, 0);
	const needle = new THREE.Mesh(needleGeo, needleMat);
	const needlePivot = new THREE.Group();
	needlePivot.position.set(-0.04, -0.07, 0.002);
	needlePivot.add(needle);
	monitor.add(needlePivot);
	const barFrame = new THREE.Mesh(new THREE.PlaneGeometry(0.03, 0.15), basic(0x1d3340));
	barFrame.position.set(0.1, 0, 0.001);
	monitor.add(barFrame);
	const barMat = basic(0x5fb0e0);
	const barGeo = new THREE.BoxGeometry(0.022, 0.14, 0.002);
	barGeo.translate(0, 0.07, 0);
	const bar = new THREE.Mesh(barGeo, barMat);
	bar.position.set(0.1, -0.07, 0.002);
	monitor.add(bar);
	const pause = new THREE.Group();
	for (const x of [-0.012, 0.012]) {
		const b = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.05, 0.002), basic(0xdde6ee));
		b.position.set(x, 0.0, 0.004);
		pause.add(b);
	}
	pause.position.set(0, 0.06, 0);
	monitor.add(pause);
	setMonitorAnchor(monitor);
	const LIVE_NEEDLE = new THREE.Color(0x7fe0c0);
	const DIM_NEEDLE = new THREE.Color(0x3b5a52);
	const LIVE_BAR = new THREE.Color(0x5fb0e0);
	const DIM_BAR = new THREE.Color(0x2e4d62);

	let beatsSeen = 0;
	let dubsSeen = 0;
	let liveChanges = 0;
	// Beat timing as the monitor sees it (frame-quantised: +/- one frame).
	let lastLubMs = -1;
	let lastLubIndex = -1;
	let lubIntervals = 0;
	let lubIntervalSum = 0;
	let dubGaps = 0;
	let dubGapSum = 0;
	subscribeBeat((index, part) => {
		const now = performance.now();
		if (part === 0) {
			beatsSeen++;
			if (lastLubMs >= 0 && index === lastLubIndex + 1) {
				lubIntervals++;
				lubIntervalSum += now - lastLubMs;
			}
			lastLubMs = now;
			lastLubIndex = index;
		} else {
			dubsSeen++;
			if (index === lastLubIndex && lastLubMs >= 0) {
				dubGaps++;
				dubGapSum += now - lastLubMs;
			}
		}
	});
	subscribeMonitorLive(() => {
		liveChanges++;
		lastLubMs = -1; // an interval never spans a pause
	});

	function updateMonitor() {
		const r = getMonitorReading();
		pause.visible = !r.live;
		needleMat.color.copy(r.live ? LIVE_NEEDLE : DIM_NEEDLE);
		barMat.color.copy(r.live ? LIVE_BAR : DIM_BAR);
		if (!r.live) return; // PAUSED: readings frozen where they were
		needlePivot.rotation.z = 0.9 - 1.8 * Math.min(1, r.needle);
		bar.scale.y = Math.max(0.02, Math.min(1, r.flow * (0.85 + 0.15 * r.swell)));
	}

	// ── Buttons ──────────────────────────────────────────────────────
	const toggles = { duck: false, monitorOnly: false, density: false, muffle: false };
	const volumes = ['normal', 'quiet', 'off'];
	let volumeIndex = 0;
	let magMark = 0;
	const cue = (label, id, opts) => ({ label, run: () => playCue(id, opts) });
	const buttons = [
		cue('Hover', 'SND-UI-HOVER'),
		cue('Press', 'SND-UI-PRESS'),
		cue('Done', 'SND-UI-DONE'),
		cue('Retry', 'SND-UI-RETRY'),
		cue('Page', 'SND-UI-PAGE'),
		cue('Toggle on', 'SND-UI-TOGGLE', { variant: 'on' }),
		cue('Toggle off', 'SND-UI-TOGGLE', { variant: 'off' }),
		cue('Locked', 'SND-UI-TOGGLE', { variant: 'locked' }),
		cue('Hint 1', 'SND-UI-HINT1'),
		cue('Hint 2 x3', 'SND-UI-HINT2', { count: 3 }),
		cue('Hint 2 mon.', 'SND-UI-HINT2', { count: 1, object: monitor }),
		cue('Skip', 'SND-UI-SKIP'),
		cue('Reveal', 'SND-UI-REVEAL'),
		cue('Pred commit', 'SND-PRED-COMMIT'),
		cue('Pred reveal', 'SND-PRED-REVEAL'),
		cue('Log save', 'SND-LOG-SAVE'),
		cue('Detent mag', 'SND-DIAL-DETENT', { variant: 'mag' }),
		cue('Detent time', 'SND-DIAL-DETENT', { variant: 'time' }),
		cue('Scan aim', 'SND-SCAN-AIM'),
		cue('Scan lock', 'SND-SCAN-LOCK'),
		cue('ID red', 'SND-SCAN-ID', { variant: 'red' }),
		cue('ID platelet', 'SND-SCAN-ID', { variant: 'platelet' }),
		cue('ID white', 'SND-SCAN-ID', { variant: 'white' }),
		cue('Stain on', 'SND-SCAN-STAIN', { variant: 'on' }),
		cue('Stain off', 'SND-SCAN-STAIN', { variant: 'off' }),
		cue('Platelets', 'SND-S1-PLATELETS'),
		cue('Tracer', 'SND-S1-TRACER'),
		cue('Cell pass', 'SND-CELL-PASS', { pan: -0.5 }),
		cue('Sys start', 'SND-SYS-START'),
		cue('Calm ready', 'SND-CALM-READY'),
		cue('Wrap-up', 'SND-SYS-28MIN'),
		{ label: 'Heart OFF', run: () => setHeart('OFF') },
		{ label: 'Heart LIFE', run: () => setHeart('LIFE', 0) },
		{ label: 'Heart GAUGE', run: () => setHeart('GAUGE') },
		{ label: 'Heart ALONE', run: () => setHeart('ALONE') },
		{
			label: () => `Mag step ${magMark + 1}`,
			run: () => {
				magStep(magMark + 1);
				magMark = (magMark + 1) % 4;
			},
		},
		{ label: 'Time stop', run: () => setTimeMode('stopped') },
		{ label: 'Time real', run: () => setTimeMode('real') },
		{ label: 'Time slow', run: () => setTimeMode('slow') },
		{ label: 'Flow 1', run: () => setBed({ flow: 1 }, 0.6) },
		{ label: 'Flow 0.5', run: () => setBed({ flow: 0.5 }, 0.6) },
		{ label: 'Flow 0', run: () => setBed({ flow: 0 }, 0.6) },
		{
			label: () => `Muffle ${toggles.muffle ? 'on' : 'off'}`,
			run: () => {
				toggles.muffle = !toggles.muffle;
				setBed({ muffle: toggles.muffle ? 1 : 0 }, 0.5);
			},
		},
		{
			label: () => `Duck ${toggles.duck ? 'on' : 'off'}`,
			run: () => {
				toggles.duck = !toggles.duck;
				setReadingDuck(toggles.duck);
			},
		},
		{
			label: () => `Density ${toggles.density ? 'held' : 'off'}`,
			run: () => {
				toggles.density = !toggles.density;
				setDensityHold(toggles.density);
				// S1-07: time stops while held (a rest of the session state).
				setSnap({ heartbeatRests: toggles.density ? ['s1-07-hold'] : [] });
				setBed({ flow: toggles.density ? 0 : 1 }, 0.6);
			},
		},
		{ label: 'Calm view', run: () => requestCalm('panel') },
		{
			label: 'Continue',
			run: () => {
				if (snap.mode === 'running' && snap.visibility === 'visible') return;
				setSnap({ mode: 'running', visibility: 'visible', cause: 'continue' });
			},
		},
		{
			label: 'Menu',
			run: () => {
				if (snap.mode === 'running') setSnap({ mode: 'menu', cause: 'menu' });
			},
		},
		{
			label: () => (snap.visibility === 'blurred' ? 'Unblur' : 'Blur'),
			run: () =>
				setSnap({
					visibility: snap.visibility === 'blurred' ? 'visible' : 'blurred',
					cause: 'xr:blur',
				}),
		},
		{
			label: 'Hide 3 s',
			run: () => {
				setSnap({ visibility: 'hidden', cause: 'xr:hidden' });
				clearTimeout(hideTimer);
				hideTimer = setTimeout(
					() =>
						setSnap({
							visibility: 'visible',
							mode: 'calm',
							cause: 'welcome-back',
						}),
					3000,
				);
			},
		},
		{
			label: () => `Monitor only ${toggles.monitorOnly ? 'on' : 'off'}`,
			run: () => {
				toggles.monitorOnly = !toggles.monitorOnly;
				setBeatPreset(toggles.monitorOnly ? 'monitor' : 'sound');
				playCue('SND-UI-TOGGLE', { variant: toggles.monitorOnly ? 'on' : 'off' });
			},
		},
		{
			label: () => `Sound ${volumes[volumeIndex]}`,
			run: () => {
				volumeIndex = (volumeIndex + 1) % volumes.length;
				setSoundPreset(volumes[volumeIndex]);
				playCue('SND-UI-TOGGLE', { variant: 'on' });
			},
		},
	];

	// ── Panel (own canvas: src/ui is being rebuilt in parallel) ──────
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
	panel.name = 'Dev_Audio_Panel';
	panel.position.set(-0.17, 1.0, -0.9);
	panel.lookAt(0, 1.2, 0);
	scene.add(panel);
	let hovered = -1;

	function rectOf(i) {
		const col = i % COLS;
		const row = Math.floor(i / COLS);
		return [GAP + col * (BTN_W + GAP), TOP + row * (BTN_H + GAP)];
	}

	function redraw() {
		g2d.clearRect(0, 0, PANEL_W, PANEL_H);
		g2d.fillStyle = 'rgba(14, 22, 32, 0.94)';
		g2d.fillRect(0, 0, PANEL_W, PANEL_H);
		g2d.fillStyle = '#cfe3f0';
		g2d.font = 'bold 30px sans-serif';
		g2d.textAlign = 'left';
		g2d.textBaseline = 'middle';
		const st = isAudioUnlocked() ? 'sound on' : 'click once to unlock the sound';
		g2d.fillText(`Dev audio (cut ${cut}${hrtf ? ', hrtf' : ''}) - ${st} - ${snap.mode}/${snap.visibility}`, GAP + 4, 34);
		g2d.font = '21px sans-serif';
		g2d.textAlign = 'center';
		for (let i = 0; i < buttons.length; i++) {
			const [x, y] = rectOf(i);
			const b = buttons[i];
			g2d.fillStyle = i === hovered ? '#5fa5d6' : i >= 31 ? '#33465a' : '#2a4258';
			g2d.fillRect(x, y, BTN_W, BTN_H);
			g2d.fillStyle = i === hovered ? '#0a1a28' : '#ffffff';
			const label = typeof b.label === 'function' ? b.label() : b.label;
			g2d.fillText(label, x + BTN_W / 2, y + BTN_H / 2);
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

	// Ray input of our own (src/core is being rebuilt in parallel).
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
	for (const c of controllers)
		c.addEventListener('select', () => press(hitFromController(c)));
	function hitFromMouse(e) {
		const rect = renderer.domElement.getBoundingClientRect();
		ndc.set(
			((e.clientX - rect.left) / rect.width) * 2 - 1,
			-((e.clientY - rect.top) / rect.height) * 2 + 1,
		);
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
		if (e.code === 'Space') requestCalm('space');
	});

	// Face buttons (A, B, X, Y = gamepad buttons 4 and 5; UI-21).
	const facePrev = [false, false];
	function pollFaceButtons() {
		const session = renderer.xr.getSession && renderer.xr.getSession();
		if (!session) return;
		let k = 0;
		for (const source of session.inputSources) {
			if (k > 1) break;
			const gp = source.gamepad;
			const down = !!(
				gp &&
				((gp.buttons[4] && gp.buttons[4].pressed) ||
					(gp.buttons[5] && gp.buttons[5].pressed))
			);
			if (down && !facePrev[k]) requestCalm('face-button');
			facePrev[k] = down;
			k++;
		}
	}

	// ── Status read-out (redrawn twice per second; dev only) ─────────
	const statusCanvas = document.createElement('canvas');
	statusCanvas.width = 512;
	statusCanvas.height = 256;
	const s2d = statusCanvas.getContext('2d');
	const statusTex = new THREE.CanvasTexture(statusCanvas);
	statusTex.colorSpace = THREE.SRGBColorSpace;
	statusTex.minFilter = THREE.LinearFilter;
	statusTex.generateMipmaps = false;
	const status = new THREE.Mesh(
		new THREE.PlaneGeometry(0.3, 0.15),
		new THREE.MeshBasicMaterial({ map: statusTex }),
	);
	status.name = 'Dev_Audio_Status';
	status.position.set(0, -0.2, 0);
	monitor.add(status);
	let statusAge = 1;
	function drawStatus() {
		const a = getAudioStats();
		const lines = [
			`ctx ${a.state} ${a.sampleRate || '-'} Hz  lat ${fmt(a.baseLatency)}/${fmt(a.outputLatency)}`,
			`nodes ${a.nodes ? a.nodes.total : '-'} (3D ${a.nodes ? a.nodes.panner : '-'})  cut ${a.cut}  graph ${a.audioGraphMs ?? '-'} ms`,
			`heart ${a.heart} (${a.heartStep})  ${a.monitorLive ? 'LIVE' : 'PAUSED'}  beat ${a.beatIndex}`,
			`time ${a.timeMode}  flow ${a.flow}  session ${a.session}`,
			`span ${a.span.meanMs ?? '-'} ms  events max ${a.events.maxFrame}/${a.events.budget}`,
			`voices ${a.voices.now}/${a.voices.max}  cues ${a.cues.played}/${a.cues.dropped}  new nodes ${createdAfterBuild}`,
		];
		s2d.fillStyle = '#0b141b';
		s2d.fillRect(0, 0, 512, 256);
		s2d.fillStyle = '#cfe3f0';
		s2d.font = '15px monospace';
		s2d.textAlign = 'left';
		s2d.textBaseline = 'top';
		for (let i = 0; i < lines.length; i++) s2d.fillText(lines[i], 10, 12 + i * 40);
		statusTex.needsUpdate = true;
	}
	function fmt(x) {
		return x === null || x === undefined ? '-' : (x * 1000).toFixed(1);
	}

	// ── Self-test (selftest=1; use with frames=600 or more) ───────────
	// A timed script after the unlock; each check is read in a later
	// frame and recorded with its value. Evidence, not a substitute for
	// the headset checks (DC-SND-08, -09, -14).
	const selftest = q.selftest === '1' ? { t0: -1, step: 0, results: [] } : null;
	const beatAt = { value: -1 };
	const SCRIPT = [
		[0.5, () => setSnap({ mode: 'calm', cause: 'selftest' })],
		[1.0, () => check('calm: monitor PAUSED', !getAudioStats().monitorLive)],
		[1.0, () => check('calm: scene stage <= 0.05', getAudioStats().gains.stage <= 0.05, getAudioStats().gains.stage)],
		[1.1, () => setSnap({ mode: 'running', cause: 'continue' })],
		[1.2, () => check('continue: monitor LIVE', getAudioStats().monitorLive)],
		[2.6, () => check('continue: stage back >= 0.95', getAudioStats().gains.stage >= 0.95, getAudioStats().gains.stage)],
		[2.7, () => setSnap({ heartbeatRests: ['time-stopped'] })],
		[3.1, () => check('rest: monitor PAUSED, stage stays', !getAudioStats().monitorLive && getAudioStats().gains.stage >= 0.95)],
		[3.2, () => setSnap({ heartbeatRests: [] })],
		[3.3, () => check('rest over: LIVE', getAudioStats().monitorLive)],
		[3.4, () => setSnap({ visibility: 'hidden', cause: 'xr:hidden' })],
		[3.8, () => check('hidden: context suspended', getAudioContext().state === 'suspended', getAudioContext().state)],
		[3.8, () => check('hidden: trim 0', getAudioStats().gains.trim === 0, getAudioStats().gains.trim)],
		[4.0, () => setSnap({ visibility: 'visible', mode: 'calm', cause: 'welcome-back' })],
		[4.6, () => check('welcome back: running, session welcome, PAUSED', getAudioContext().state === 'running' && getAudioStats().session === 'welcome' && !getAudioStats().monitorLive, `${getAudioContext().state}/${getAudioStats().session}`)],
		[4.7, () => setSnap({ mode: 'running', cause: 'continue' })],
		[4.8, () => check('resume: LIVE', getAudioStats().monitorLive)],
		[5.0, () => setSoundPreset('off')],
		[5.0, () => (beatAt.value = getAudioStats().beatIndex)],
		[5.6, () => check('sound off: context suspended', getAudioContext().state === 'suspended', getAudioContext().state)],
		[6.9, () => check('sound off: monitor LIVE and still beating', getAudioStats().monitorLive && getAudioStats().beatIndex > beatAt.value, `${beatAt.value}->${getAudioStats().beatIndex}`)],
		[7.0, () => setSoundPreset('normal')],
		[7.5, () => check('sound normal: running', getAudioContext().state === 'running', getAudioContext().state)],
		[7.6, () => setBeatPreset('monitor')],
		[7.9, () => check('monitor only: heart bus 0, LIVE', getAudioStats().gains.heartBus === 0 && getAudioStats().monitorLive, getAudioStats().gains.heartBus)],
		[8.0, () => setBeatPreset('sound')],
		[8.0, () => check('no node created after the build', createdAfterBuild === 0, createdAfterBuild)],
	];
	function check(name, pass, value) {
		selftest.results.push({ t: selftest.step, name, pass: !!pass, value: value === undefined ? null : value });
	}
	function runSelftest() {
		if (!selftest || !isAudioUnlocked()) return;
		const now = performance.now() / 1000;
		if (selftest.t0 < 0) selftest.t0 = now;
		const t = now - selftest.t0;
		while (selftest.step < SCRIPT.length && SCRIPT[selftest.step][0] <= t) {
			SCRIPT[selftest.step][1]();
			selftest.step++;
		}
	}

	frameHooks.push((delta) => {
		runSelftest();
		updateAudio();
		updateMonitor();
		if (renderer.xr.isPresenting) {
			pollFaceButtons();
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
		}
	});

	// ── Offline measurements (node count per cut; levels) ────────────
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
					measureLevels(cut),
					new Promise((resolve) =>
						setTimeout(() => resolve({ error: 'timeout' }), LEVELS_TIMEOUT_MS),
					),
				]);
			} catch (err) {
				levels = { error: String(err && err.message ? err.message : err) };
			}
		}
		return true;
	})();

	// Getters: the shot report is stringified after the session and its
	// frames, so these read the state of that moment.
	const report = {
		name: 'audio',
		options: { cut, hrtf, levels: wantLevels },
		cueIds: CUE_IDS.length,
	};
	Object.defineProperties(report, {
		sinceStartMs: {
			enumerable: true,
			get: () => Math.round(performance.now() - started),
		},
		engine: { enumerable: true, get: () => getAudioStats() },
		nodesCreatedAfterBuild: { enumerable: true, get: () => createdAfterBuild },
		monitor: {
			enumerable: true,
			get: () => ({
				beatsSeen,
				dubsSeen,
				liveChanges,
				live: getMonitorReading().live,
				lubIntervalMeanMs: lubIntervals ? Math.round(lubIntervalSum / lubIntervals) : null,
				lubIntervals,
				dubGapMeanMs: dubGaps ? Math.round(dubGapSum / dubGaps) : null,
				dubGaps,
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
