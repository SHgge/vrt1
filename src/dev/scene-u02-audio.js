/**
 * @file `?dev=u02-audio` - the Update 02 sounds (owner: sound-designer).
 *
 * SOUND_LIST part V: the route-V room with the see-through body (the beat
 * at the model's heart, SND-HRT-BODY; the body's flow with one swell per
 * beat, SND-BODY-FLOW; the bright-room tone without window air), the zoom
 * levels L0..L4 with their SND-MAG-STEP pairs, and the ride in the pod
 * (SND-RIDE-BED scheduled once from the ride's motion profile,
 * SND-RIDE-START / -STOP; calm, skip and hide mid-ride). A panel of
 * buttons (placeholder English labels: dev only, never student-facing),
 * stand-ins for the body's heart and the pod's monitor, a status read-out.
 * Contract: src/dev/scene-blank.js. Inert without the URL parameter.
 *
 * Options (URL, via params.query):
 *   cut=0..6   the cut ladder of SOUND_LIST D.6 (a boot choice)
 *   levels=0   skip the offline renders (node counts per cut stay)
 *   selftest=1 QA-SND-8: a timed script (about 51 s after the unlock) with
 *              checks in the report; a failed check is a console error.
 *              Without an explicit frames=N it raises the shot's frames.
 *
 * Headless: `bash tools/shot.sh --timeout 200000 xr dev=u02-audio
 * selftest=1` (the VR button's click unlocks the audio).
 *
 * The ride's profile is RIDE_PLAN (the UI_RULES planning profile) until the
 * sim's shared constants exist; the lesson passes those to startRide().
 */
import * as THREE from 'three';

import {
	RIDE_PLAN,
	bindSessionState,
	configureAudio,
	enterAudioBody,
	getAudioContext,
	getAudioStats,
	getMonitorReading,
	getRideStatus,
	getSessionStub,
	installAudioUnlock,
	isAudioUnlocked,
	playCue,
	prepareAudio,
	setBodyAnchor,
	setLevel,
	setListener,
	setMonitorAnchor,
	startAudioSession,
	startRide,
	stopRide,
	updateAudio,
} from '../audio/engine.js';
import { countNodesPerCut, measureU02 } from '../audio/offline.js';

const PANEL_W = 1280;
const PANEL_H = 420;
const PANEL_M = 1.0;
const COLS = 8;
const BTN_W = 150;
const BTN_H = 86;
const GAP = 8;
const TOP = 70;
const LEVELS_TIMEOUT_MS = 120000;

/**
 * T-009 (D-046; docs/research/evidence/T-009/sound/README.md): the design
 * numbers the self-test holds route V's sound to. Literals on purpose: a
 * change in src/audio/mix.js must show here as a FAIL until QA re-reads it.
 *   far chain   a LOW-pass while it carries the body's flow: 220 Hz swept to
 *               420 Hz by each swell (BODY_FLOW, L0-L1), 200 -> 380 Hz at L2
 *               (CORO_FLOW), Q 0.9 (was a band-pass 300 Hz, Q 0.6)
 *   swell peak  L0-L1 systolic, 112-221 ms after the first sound; L2
 *               diastolic, 170-260 ms after the SECOND sound (offline
 *               envelope, README "Beat lock"); the read-out here is the far
 *               gain sampled once per frame, so each window is widened by
 *               PEAK_TOL_MS (one slow headless frame)
 *   room tone   low-pass 300 Hz on route V in the room (V_ROOM_LP; was 420)
 */
const V_FAR = Object.freeze({ lo: 220, hi: 420, coroLo: 200, coroHi: 380, q: 0.9 });
const SYSTOLIC_MS = [112, 221];
const DIASTOLIC_AFTER_S2_MS = [170, 260];
const PEAK_TOL_MS = 20;
const V_ROOM_LP_HZ = 300;
/** Seconds the self-test now stays at L2 (was 0.9 s: one beat at most). */
const L2_HOLD_S = 2.6;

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

/** Where the body's heart stands at each level (stand-in; the real
 *  `Body_Heart` moves with the body's scale, ART_BIBLE V.9.4.1). */
const HEART_AT = [
	[0, 1.39, -2.1],
	[0, 1.56, -2.0],
	[0, 1.56, -2.1],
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
	if (q.selftest === '1' && !Number.isFinite(params.frames)) params.frames = 8000;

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
	const monitor = box('Dev_U02_Pod_Monitor', 0x0d1a22, [0.3, 0.22, 0.02], [0.56, 1.22, -0.95]);
	const heart = box('Dev_U02_Body_Heart', 0xc0504d, [0.12, 0.14, 0.1], HEART_AT[0]);
	setListener(camera);
	setMonitorAnchor(monitor);
	setBodyAnchor(heart);
	function toLevel(n, opts) {
		if (n <= 2) {
			heart.position.set(...HEART_AT[n]);
			heart.updateMatrixWorld(true);
		}
		return setLevel(n, opts);
	}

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
			if (!selftest) enterAudioBody({ heart: true });
			redraw();
		}
	}
	document.addEventListener('click', afterUnlock);
	document.addEventListener('keydown', afterUnlock);
	renderer.xr.addEventListener('sessionstart', afterUnlock);

	// ── Buttons ──────────────────────────────────────────────────────
	const buttons = [
		{ label: 'Room, no beat', run: () => enterAudioBody({ heart: false }) },
		{ label: 'Body LIVE', run: () => enterAudioBody({ heart: true }) },
		{ label: 'L0 body', run: () => toLevel(0) },
		{ label: 'L1 chest', run: () => toLevel(1) },
		{ label: 'L2 LAD', run: () => toLevel(2) },
		{ label: 'L3 cutaway', run: () => toLevel(3) },
		{ label: 'L4 pod', run: () => toLevel(4) },
		{ label: () => `Ride (${getRideStatus().phase})`, run: () => startRide(RIDE_PLAN) },
		{ label: 'Skip ride', run: () => stopRide() && playCue('SND-UI-SKIP') },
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
	panel.name = 'Dev_U02_Audio_Panel';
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
		g2d.fillText(`Dev audio U02 (cut ${cut}) - ${st} - ${snap.mode}/${snap.visibility}`, GAP + 4, 34);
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

	// ── Watchers (every frame, preallocated) ─────────────────────────
	// The body's swell against the beat: per beat, the frame of the far
	// chain's highest gain and its time after the first sound (clock time:
	// the reading's sinceBeat + the output latency).
	// T-009 (D-046): each peak is kept with the level its beat was heard at
	// (L0-L1 systolic, L2 diastolic: CORO_FLOW) and that beat's second-sound
	// offset; a beat during which the level changed, and the first beat at
	// a new level (written ahead under the old one), are dropped (`mixed`).
	const swell = { on: false, beat: -1, best: 0, bestSince: 0, level: -1, mixed: false, dubMs: 0, peaksMs: [], peaks: [], mixedBeats: 0, minGain: Infinity, frames: 0 };
	const reading = { live: false, beatIndex: -1, sinceBeat: 0, phase: 0, period: 0, dub: 0, rate: 0, needle: 0, flow: 0, swell: 0, latency: 0 };
	function watchSwell(a) {
		if (!swell.on || !a.gains) return;
		getMonitorReading(reading);
		if (!reading.live || reading.beatIndex < 0) return;
		const far = a.gains.far;
		if (reading.beatIndex !== swell.beat) {
			if (swell.beat >= 0 && swell.best > 0) {
				const ms = Math.round(swell.bestSince * 1000);
				if (swell.mixed) swell.mixedBeats++;
				else {
					swell.peaksMs.push(ms);
					swell.peaks.push({ level: swell.level, ms, afterS2Ms: ms - swell.dubMs });
				}
			}
			swell.beat = reading.beatIndex;
			swell.best = 0;
			swell.mixed = swell.level >= 0 && a.body.level !== swell.level;
			swell.level = a.body.level;
			swell.dubMs = Math.round(reading.dub * 1000);
		} else if (a.body.level !== swell.level) swell.mixed = true;
		if (far > swell.best) {
			swell.best = far;
			swell.bestSince = reading.sinceBeat + reading.latency;
		}
		// The floor counts once the three-beat fade-in has been written.
		if (a.body.bodyBeats > 3 && far < swell.minGain) swell.minGain = far;
		swell.frames++;
	}
	// The ride: the bed's highest cut-off; events per frame while cruising.
	const ride = { watch: false, maxLp: 0, cruiseFrames: 0, cruiseEventsMax: 0, cruiseRewrites: -1 };
	function watchRide(a) {
		if (!ride.watch || !a.gains) return;
		if (a.gains.bedLp > ride.maxLp) ride.maxLp = a.gains.bedLp;
		if (a.ride.phase === 'cruise') {
			ride.cruiseFrames++;
			if (a.events.lastFrame > ride.cruiseEventsMax) ride.cruiseEventsMax = a.events.lastFrame;
		}
	}

	// ── Self-test (QA-SND-8) ─────────────────────────────────────────
	const selftest = q.selftest === '1' ? { t0: -1, step: 0, results: [] } : null;
	const st = () => getAudioStats();
	const mark = {};
	function check(name, pass, value) {
		selftest.results.push({ name, pass: !!pass, value: value === undefined ? null : value });
		if (!pass) console.error(`[SELFTEST] FAIL ${name}: ${JSON.stringify(value === undefined ? null : value)}`);
	}
	const near = (a, b, tol) => Math.abs(a - b) <= tol * Math.max(Math.abs(a), Math.abs(b), 1e-9);
	const P = RIDE_PLAN;
	const motion = P.delay;
	// The same ride in the shapes of xr's computeRideProfile() and the sim's
	// createRideProfile() + rideSpeedFactor() (literals: this scene must not
	// depend on their in-progress files).
	const XR_SHAPED = { cueS: 1.2, rampS: 3, cruiseS: 12, lengthS: 18, shape: 'smoothstep' };
	const SIM_SHAPED = { seconds: 18, rampSeconds: 3, cruiseSeconds: 12 };
	let factorCalls = 0;
	const speedFactor = (tau, p) => {
		factorCalls++;
		if (tau <= 0 || tau >= p.seconds) return 0;
		const r = p.rampSeconds;
		const x = tau < r ? tau / r : tau > p.seconds - r ? (p.seconds - tau) / r : 1;
		return x * x * (3 - 2 * x);
	};
	const SCRIPT = [
		[0.2, () => (mark.nodes0 = st().nodes ? st().nodes.total : null)],
		[0.3, () => enterAudioBody({ heart: false })],
		[
			1.2,
			() =>
				check(
					'room before the body: route V, level 0, heartbeat OFF, no body flow, no air, cutaway silent, room tone low-pass 300 Hz (T-009)',
					st().body.u2 && st().body.level === 0 && st().heart === 'OFF' && !st().body.bodyFlow && !st().room.air &&
						st().scene.tool === 'off' && Math.abs(st().gains.roomLp - V_ROOM_LP_HZ) <= 5 && st().gains.room > 0 && st().gains.far < 1e-4,
					`${st().body.level}/${st().heart}/${st().body.bodyFlow}/${st().room.air}/${st().scene.tool}/${st().gains.roomLp}/${st().gains.far}`,
				),
		],
		[
			1.3,
			() => {
				enterAudioBody({ heart: true });
				swell.on = true;
			},
		],
		[
			4.6,
			() => {
				check(
					'body LIVE: BODY at the model\'s heart, body flow on the far chain (low-pass 220-420 Hz, Q 0.9; T-009), swells written with the beats',
					st().heart === 'BODY' && st().room.place === 'body' && st().body.bodyFlow && st().gains.farHz >= V_FAR.lo - 1 &&
						st().gains.farHz <= V_FAR.hi + 1 && Math.abs(st().gains.farQ - V_FAR.q) < 0.01 && st().body.swells >= 3 && st().monitorLive,
					`${st().heart}/${st().room.place}/${st().body.bodyFlow}/${st().gains.farHz}/${st().gains.farQ}/${st().body.swells}`,
				);
				check(
					'body heart: level compensated for 2.1 m (standComp > 1)',
					st().room.standComp > 1.3 && st().room.standComp <= 2,
					st().room.standComp,
				);
			},
		],
		[4.7, () => (mark.cues = st().cues.played)],
		[4.7, () => toLevel(1, { fade: 0.5 })],
		[
			5.6,
			() =>
				check(
					'L0 -> L1: still the body heart and its flow; one MAG-STEP pair played',
					st().body.level === 1 && st().room.place === 'body' && st().body.bodyFlow && st().cues.played === mark.cues + 1,
					`${st().body.level}/${st().room.place}/${st().body.bodyFlow}/${st().cues.played - mark.cues}`,
				),
		],
		[5.7, () => toLevel(2, { fade: 0.5 })],
		[
			6.6,
			() =>
				check(
					'L1 -> L2: the body heart and its flow (the LAD\'s low-pass 200-380 Hz, Q 0.9; T-009)',
					st().body.level === 2 && st().heart === 'BODY' && st().body.bodyFlow && st().gains.farHz >= V_FAR.coroLo - 1 &&
						st().gains.farHz <= V_FAR.coroHi + 1 && Math.abs(st().gains.farQ - V_FAR.q) < 0.01,
					`${st().body.level}/${st().heart}/${st().body.bodyFlow}/${st().gains.farHz}/${st().gains.farQ}`,
				),
		],
		[
			6.65,
			() => {
				swell.on = false;
				// At least two clean beats per kind (four in all, as before T-009;
				// the first beat at each new level and a beat with a level change
				// are not counted).
				const sys = swell.peaks.filter((p) => p.level < 2);
				const dia = swell.peaks.filter((p) => p.level === 2);
				check(
					`body swell L0-L1 (systolic): every peak ${SYSTOLIC_MS[0]}-${SYSTOLIC_MS[1]} ms after the first sound (+-${PEAK_TOL_MS} ms, frame-quantised)`,
					sys.length >= 2 && sys.every((p) => p.ms >= SYSTOLIC_MS[0] - PEAK_TOL_MS && p.ms <= SYSTOLIC_MS[1] + PEAK_TOL_MS),
					sys.map((p) => `L${p.level}:${p.ms}`),
				);
				check(
					`LAD swell L2 (diastolic, T-009): every peak ${DIASTOLIC_AFTER_S2_MS[0]}-${DIASTOLIC_AFTER_S2_MS[1]} ms after the SECOND sound (+-${PEAK_TOL_MS} ms, frame-quantised)`,
					dia.length >= 2 &&
						dia.every((p) => p.afterS2Ms >= DIASTOLIC_AFTER_S2_MS[0] - PEAK_TOL_MS && p.afterS2Ms <= DIASTOLIC_AFTER_S2_MS[1] + PEAK_TOL_MS),
					dia.map((p) => `S2+${p.afterS2Ms}`),
				);
				check(
					'body flow: the floor never falls to silence after the fade-in',
					Number.isFinite(swell.minGain) && swell.minGain > 0 && swell.frames > 200,
					`${swell.minGain}/${swell.frames}`,
				);
			},
		],
		[6.7, () => toLevel(3, { fade: 0.5 })],
		[
			8.0,
			() =>
				check(
					'L2 -> L3 cutaway: beat at the pod\'s monitor (ROOM), body flow out, far filter back to 450 Hz, cutaway flowing',
					st().body.level === 3 && st().heart === 'ROOM' && st().room.place === 'monitor' && !st().body.bodyFlow &&
						st().gains.far < 1e-4 && st().gains.farHz === 450 && st().scene.tool === 'model' && st().room.inRoom,
					`${st().heart}/${st().room.place}/${st().body.bodyFlow}/${st().gains.far}/${st().gains.farHz}/${st().scene.tool}`,
				),
		],
		[8.1, () => toLevel(4, { fade: 0.5 })],
		[
			9.4,
			() => {
				mark.waitGain = st().gains.bed;
				mark.waitLp = st().gains.bedLp;
				check(
					'L3 -> L4 pod: GAUGE at the monitor, out of the room, bed muffled (cut-off <= 300 Hz), room tone 350 Hz, cutaway off',
					st().body.level === 4 && st().heart === 'GAUGE' && !st().room.inRoom && st().scene.muffle === 1 &&
						mark.waitGain > 0 && mark.waitLp <= 300 && st().gains.roomLp < 360 && st().scene.tool === 'off' &&
						st().scene.space === 'artery',
					`${st().heart}/${st().room.inRoom}/${st().scene.muffle}/${mark.waitGain}/${mark.waitLp}/${st().gains.roomLp}/${st().scene.tool}`,
				);
			},
		],
		[
			9.5,
			() => {
				mark.cues = st().cues.played;
				mark.ride1 = startRide(P);
				ride.watch = true;
			},
		],
		[
			9.7,
			() =>
				check(
					'ride press: accepted, SND-RIDE-START played, waiting for the motion (ride 0)',
					mark.ride1 && st().cues.played === mark.cues + 1 && st().ride.phase === 'waiting' && st().ride.ride === 0,
					`${mark.ride1}/${st().cues.played - mark.cues}/${st().ride.phase}`,
				),
		],
		[9.75, () => (mark.second = startRide(P))],
		[9.8, () => check('a second press while a ride runs is refused', mark.second === false, mark.second)],
		[
			9.5 + motion + P.easeIn / 2,
			() => {
				const a = st();
				check(
					'ease-in: the bed between waiting and riding, following the S-curve',
					a.ride.phase === 'easeIn' && a.gains.bed < mark.waitGain && a.gains.bed > mark.waitGain * 0.63 && a.ride.ride > 0.3 && a.ride.ride < 0.7,
					`${a.ride.phase}/${a.ride.ride}/${a.gains.bed}/${mark.waitGain}`,
				);
			},
		],
		[
			9.5 + motion + P.easeIn + 1,
			() => {
				const a = st();
				mark.rideGain = a.gains.bed;
				mark.rideLp = a.gains.bedLp;
				mark.rewrites = a.ride.bedWritesInRide;
				mark.rideEvents = a.ride.eventsLast;
				check(
					'cruise: ride 1, bed 4 dB under waiting, cut-off x 0.8 (<= 300 Hz)',
					a.ride.phase === 'cruise' && a.ride.ride === 1 && near(a.gains.bed, mark.waitGain * Math.pow(10, -4 / 20), 0.03) &&
						Math.abs(a.gains.bedLp - mark.waitLp * 0.8) <= 2,
					`${a.ride.ride}/${a.gains.bed}/${a.gains.bedLp}/${mark.waitLp}`,
				);
			},
		],
		[
			9.5 + motion + P.easeIn + P.cruise - 1,
			() => {
				const a = st();
				check(
					'cruise: constant (bed gain and cut-off unchanged since the cruise began)',
					near(a.gains.bed, mark.rideGain, 0.005) && Math.abs(a.gains.bedLp - mark.rideLp) <= 1,
					`${a.gains.bed}/${mark.rideGain}/${a.gains.bedLp}/${mark.rideLp}`,
				);
				check(
					'cruise: 0 bed events after the start (no rewrite; events per frame only the beat)',
					a.ride.bedWritesInRide === mark.rewrites && a.ride.bedWritesInRide === 0 && ride.cruiseFrames > 100 && ride.cruiseEventsMax <= 30,
					`rewrites ${a.ride.bedWritesInRide} cruise frames ${ride.cruiseFrames} max events ${ride.cruiseEventsMax}`,
				);
			},
		],
		[
			9.5 + motion + P.easeIn + P.cruise + P.easeOut + 0.6,
			() => {
				const a = st();
				ride.watch = false;
				check(
					'stop: phase idle, ended "done", SND-RIDE-STOP played once, bed back to waiting',
					a.ride.phase === 'idle' && a.ride.end === 'done' && a.ride.stops === 1 && near(a.gains.bed, mark.waitGain, 0.03) &&
						Math.abs(a.gains.bedLp - mark.waitLp) <= 2,
					`${a.ride.phase}/${a.ride.end}/${a.ride.stops}/${a.gains.bed}/${a.gains.bedLp}`,
				);
				check('ride: the bed cut-off never above 300 Hz', ride.maxLp <= 300, ride.maxLp);
				check('ride: the whole schedule written once, within 40 events', a.ride.eventsMax > 0 && a.ride.eventsMax <= 40, a.ride.eventsMax);
			},
		],
	];
	// Ride 2: calm mid-cruise, continue, the restart from the ease-in, skip.
	const r2 = 9.5 + motion + P.easeIn + P.cruise + P.easeOut + 0.8;
	SCRIPT.push(
		[r2, () => (mark.ride2 = startRide(XR_SHAPED))],
		[
			r2 + 0.1,
			() => {
				const a = getRideStatus();
				check(
					'profile in xr\'s shape (cueS, rampS, cruiseS): 1.2 s to the motion, 3 + 12 + 3 s',
					mark.ride2 && a.easeIn === 3 && a.cruise === 12 && a.easeOut === 3 && Math.abs(a.motionIn - 1.1) < 0.1,
					`${a.motionIn}/${a.easeIn}/${a.cruise}/${a.easeOut}`,
				);
			},
		],
		[r2 + motion + P.easeIn + 1.2, () => setSnap({ mode: 'calm', cause: 'selftest' })],
		[
			r2 + motion + P.easeIn + 1.55,
			() => {
				const a = st();
				check(
					'calm mid-cruise: stage closed within 0.35 s, ride cancelled (no stop cue due), heartbeat OFF, monitor PAUSED',
					mark.ride2 && a.gains.stage <= 0.05 && a.ride.phase === 'idle' && a.ride.end === 'cancelled' && a.ride.cancels === 1 &&
						a.heart === 'OFF' && !a.monitorLive && a.gains.room > 0,
					`${mark.ride2}/${a.gains.stage}/${a.ride.phase}/${a.ride.end}/${a.heart}`,
				);
			},
		],
		[
			r2 + motion + P.easeIn + 2.2,
			() =>
				check(
					'calm: under the closed glass the bed is back at its waiting state (ride 0)',
					near(st().gains.bed, mark.waitGain, 0.03) && Math.abs(st().gains.bedLp - mark.waitLp) <= 2,
					`${st().gains.bed}/${st().gains.bedLp}`,
				),
		],
		[r2 + motion + P.easeIn + 2.3, () => (mark.calmRide = startRide(P))],
		[r2 + motion + P.easeIn + 2.4, () => check('calm: a ride press is refused', mark.calmRide === false, mark.calmRide)],
		[r2 + motion + P.easeIn + 2.5, () => setSnap({ mode: 'running', cause: 'continue' })],
		[
			r2 + motion + P.easeIn + 3.7,
			() =>
				check(
					'continue: stage open, no motion without a new press (ride 0, idle), bed waiting, stop count unchanged',
					st().gains.stage > 0.95 && st().ride.phase === 'idle' && near(st().gains.bed, mark.waitGain, 0.03) && st().ride.stops === 1,
					`${st().gains.stage}/${st().ride.phase}/${st().gains.bed}/${st().ride.stops}`,
				),
		],
		[
			r2 + motion + P.easeIn + 3.8,
			() => {
				mark.cues = st().cues.played;
				mark.ride3 = startRide(SIM_SHAPED, speedFactor);
			},
		],
		[
			r2 + motion + P.easeIn + 3.8 + motion + 0.5,
			() => {
				const a = st();
				check(
					'restart: SND-RIDE-START again, the bed follows the ease-in from ride 0 (never at cruise)',
					mark.ride3 && a.cues.played >= mark.cues + 1 && a.ride.phase === 'easeIn' && a.ride.ride < 0.2 &&
						a.gains.bed > mark.waitGain * 0.9,
					`${mark.ride3}/${a.cues.played - mark.cues}/${a.ride.phase}/${a.ride.ride}/${a.gains.bed}`,
				);
				check(
					'profile in the sim\'s shape (seconds, rampSeconds, cruiseSeconds) with its speed-factor function: sampled for the schedule',
					a.ride.easeIn === 3 && a.ride.cruise === 12 && a.ride.easeOut === 3 && factorCalls >= 6,
					`${a.ride.easeIn}/${a.ride.cruise}/${a.ride.easeOut}/calls ${factorCalls}`,
				);
			},
		],
		[r2 + motion + P.easeIn + 3.8 + motion + 0.6, () => (mark.skip = stopRide())],
		[
			r2 + motion + P.easeIn + 3.8 + motion + 1.3,
			() =>
				check(
					'skip: ride ended "skipped", no stop cue, bed back to waiting',
					mark.skip && st().ride.end === 'skipped' && st().ride.stops === 1 && near(st().gains.bed, mark.waitGain, 0.03),
					`${mark.skip}/${st().ride.end}/${st().ride.stops}/${st().gains.bed}`,
				),
		],
	);
	// Hide mid-ride, then back to the body room and its calm view.
	const r3 = r2 + motion + P.easeIn + 3.8 + motion + 1.4;
	SCRIPT.push(
		[r3, () => (mark.ride4 = startRide(P))],
		[r3 + motion + 0.6, () => setSnap({ visibility: 'hidden', cause: 'xr:hidden' })],
		[
			r3 + motion + 1.1,
			() =>
				check(
					'hidden mid-ride: context suspended, ride cancelled',
					mark.ride4 && getAudioContext().state === 'suspended' && st().ride.end === 'cancelled' && st().ride.cancels === 2,
					`${getAudioContext().state}/${st().ride.end}/${st().ride.cancels}`,
				),
		],
		[r3 + motion + 1.2, () => setSnap({ visibility: 'visible', mode: 'running', cause: 'continue' })],
		[r3 + motion + 2.6, () => (mark.cues = st().cues.played)],
		[r3 + motion + 2.6, () => toLevel(0, { fade: 0.5 })],
		[
			r3 + motion + 5.4,
			() =>
				check(
					'L4 -> L0: one MAG-STEP pair, the body heart and its flow again, the room tone (low-pass 300 Hz)',
					st().body.level === 0 && st().heart === 'BODY' && st().room.place === 'body' && st().body.bodyFlow &&
						Math.abs(st().gains.roomLp - V_ROOM_LP_HZ) <= 5 && st().cues.played === mark.cues + 1 && st().scene.muffle === 0,
					`${st().heart}/${st().room.place}/${st().body.bodyFlow}/${st().gains.roomLp}/${st().cues.played - mark.cues}`,
				),
		],
		[r3 + motion + 5.5, () => (mark.roomRide = startRide(P))],
		[r3 + motion + 5.6, () => check('a ride press outside the pod is refused', mark.roomRide === false, mark.roomRide)],
		[r3 + motion + 5.7, () => setSnap({ mode: 'calm', cause: 'selftest' })],
		[
			r3 + motion + 6.2,
			() =>
				check(
					'calm in the body room: only the room tone (its 300 Hz colour kept); heartbeat and body flow silent',
					st().gains.stage <= 0.05 && st().gains.room > 0 && Math.abs(st().gains.roomLp - V_ROOM_LP_HZ) <= 5 && st().heart === 'OFF' &&
						!st().body.bodyFlow && st().gains.far < 0.05 * mark.farOn,
					`${st().gains.stage}/${st().gains.room}/${st().gains.roomLp}/${st().heart}/${st().gains.far}`,
				),
		],
		[r3 + motion + 6.3, () => setSnap({ mode: 'running', cause: 'continue' })],
		[
			r3 + motion + 8.8,
			() => {
				check('continue: the body flow back with the beats', st().body.bodyFlow && st().gains.far > 0, st().gains.far);
				check('events per frame within 64', st().events.maxFrame <= 64, st().events.maxFrame);
				check('nodes 88 before and after (cut 0)', cut !== 0 || (mark.nodes0 === 88 && st().nodes.total === 88), `${mark.nodes0}/${st().nodes.total}`);
				check('no node created after the build', createdAfterBuild === 0, createdAfterBuild);
				check('voices at most 8', st().voices.max <= 8, st().voices.max);
			},
		],
	);
	// The far gain at full body flow, for the calm check (taken in L2).
	SCRIPT.push([6.5, () => (mark.farOn = Math.max(1e-6, st().gains.far))]);
	// T-009: stay L2_HOLD_S longer at L2, so that the diastolic swell is
	// seen on two beats or more (everything from the swell check on moves).
	for (const e of SCRIPT) if (e[0] >= 6.6) e[0] += L2_HOLD_S;
	SCRIPT.sort((a, b) => a[0] - b[0]);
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
	status.name = 'Dev_U02_Audio_Status';
	status.position.set(0, -0.2, 0);
	monitor.add(status);
	let statusAge = 1;
	function drawStatus(a) {
		const lines = [
			`ctx ${a.state}  nodes ${a.nodes ? a.nodes.total : '-'}  new ${createdAfterBuild}  cut ${a.cut}`,
			`level L${a.body.level}  heart ${a.heart} at ${a.room.place}  ${a.monitorLive ? 'LIVE' : 'PAUSED'} #${a.beatIndex}`,
			`body flow ${a.body.bodyFlow}  swells ${a.body.swells}  far ${a.gains ? a.gains.far : '-'}`,
			`ride ${a.ride.phase} ${a.ride.ride.toFixed(2)}  end ${a.ride.end}  stops ${a.ride.stops}`,
			`bed ${a.gains ? a.gains.bed : '-'}  lp ${a.gains ? a.gains.bedLp : '-'}  muffle ${a.scene.muffle}`,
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
		if (swell.on || ride.watch) {
			// Dev read-out (allocates; dev scene only, never in the lesson).
			const a = getAudioStats();
			watchSwell(a);
			watchRide(a);
		}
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
			drawStatus(getAudioStats());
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
					measureU02(cut),
					new Promise((resolve) => setTimeout(() => resolve({ error: 'timeout' }), LEVELS_TIMEOUT_MS)),
				]);
			} catch (err) {
				levels = { error: String(err && err.message ? err.message : err) };
			}
		}
		return true;
	})();

	const report = { name: 'u02-audio', options: { cut, levels: wantLevels, profile: RIDE_PLAN } };
	Object.defineProperties(report, {
		sinceStartMs: { enumerable: true, get: () => Math.round(performance.now() - started) },
		engine: { enumerable: true, get: () => getAudioStats() },
		nodesCreatedAfterBuild: { enumerable: true, get: () => createdAfterBuild },
		swell: {
			enumerable: true,
			get: () => ({ peaksAfterFirstSoundMs: swell.peaksMs, peaks: swell.peaks, mixedBeats: swell.mixedBeats, minFarGain: swell.minGain, frames: swell.frames }),
		},
		ride: {
			enumerable: true,
			get: () => ({ maxBedLp: ride.maxLp, cruiseFrames: ride.cruiseFrames, cruiseEventsMaxPerFrame: ride.cruiseEventsMax }),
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
