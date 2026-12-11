/**
 * @file `?dev=u02-audio` - the Update 02 sounds (owner: sound-designer).
 *
 * SOUND_LIST part V: the route-V room with the see-through body (the beat
 * at the model's heart, SND-HRT-BODY; the body's flow with one swell per
 * beat, SND-BODY-FLOW; the bright-room tone without window air), the zoom
 * levels L0..L4 with their SND-MAG-STEP pairs, and the ride in the pod
 * (SND-RIDE-BED scheduled once from the ride's motion profile,
 * SND-RIDE-START / -STOP; calm, skip and hide mid-ride), and (T-009,
 * SOUND_LIST V.13) SND-APPROACH, SND-TIME-HOLD and the tools on the hold
 * lever through the lesson's own controller (src/audio/u02-sound.js) with
 * stand-ins for the world's approach, the lever and the section story. A panel of
 * buttons (placeholder English labels: dev only, never student-facing),
 * stand-ins for the body's heart and the pod's monitor, a status read-out.
 * Contract: src/dev/scene-blank.js. Inert without the URL parameter.
 *
 * Options (URL, via params.query):
 *   cut=0..6   the cut ladder of SOUND_LIST D.6 (a boot choice)
 *   levels=0   skip the offline renders (node counts per cut stay)
 *   selftest=1 QA-SND-8: a timed script (about 116 s after the unlock and the offline renders) with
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

import { MUSIC, REWARD_CUES, createU02Sound } from '../audio/u02-sound.js';
import {
	RIDE_PLAN,
	bindSessionState,
	blockModelFlow,
	configureAudio,
	enterAudioBody,
	getAudioContext,
	getAudioStats,
	getCueLog,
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
	withAudioCore,
} from '../audio/engine.js';
import { V4_BUS, V4_MEASURED, measureV4Cues } from './v4-cue-levels.js';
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
	if (q.selftest === '1' && !Number.isFinite(params.frames)) params.frames = 16000;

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
		[r3 + motion + 8.8, () => check('continue: the body flow back with the beats', st().body.bodyFlow && st().gains.far > 0, st().gains.far)],
	);
	// ── T-009 (SOUND_LIST V.13): SND-APPROACH, SND-TIME-HOLD, the tools on
	// the lever, driven through the lesson's own controller (u02-sound.js)
	// with stand-ins for the world's approach, the hold lever and the
	// section story (same fields; the holds advance like src/sim createHold).
	const section = box('Dev_U02_Section', 0x6a4a3a, [0.6, 0.2, 0.05], [0, 1.1, -1.4]);
	const fakeWorld = { approach: { moving: false, status: () => ({ plan: { seconds: 6, rampS: 2 } }) } };
	const fakeLever = { mesh: { visible: true }, running: false, symbol: null };
	const fakeHold = (from, stops, seconds) => ({ from, stops, seconds, value: from, stretch: 0 });
	const fakeStory = {
		age: { hold: fakeHold(15, [25, 35, 45, 65], [4, 4, 4, 5]) },
		clotHold: { hold: fakeHold(0, [0.5, 1], [4, 4]) },
		tools: { hold: fakeHold(0, [1, 2, 3], [4, 4, 4]), state: { balloonOpen: 0 }, afterT: -1 },
	};
	const snd = createU02Sound({ world: fakeWorld, lever: fakeLever, story: fakeStory, anchor: section, deflateS: 1.5 });
	const holdOf = (sym) => (sym === 'time' ? fakeStory.age.hold : sym === 'clot' ? fakeStory.clotHold.hold : fakeStory.tools.hold);
	const smooth = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
	/** Per frame, in the lesson's order: the controller, then the "world"
	 *  (the holds advance by the wall-clock time the script is timed in, so
	 *  a slow headless frame does not leave a stretch behind the script). */
	let t9Last = -1;
	function t9Frame(delta) {
		const nowS = performance.now() / 1000;
		const dt = t9Last < 0 ? Math.min(Math.max(delta || 0, 0), 1 / 30) : Math.min(nowS - t9Last, 0.25);
		t9Last = nowS;
		snd.update(dt);
		if (fakeLever.running) {
			const h = holdOf(fakeLever.symbol);
			const i = h.stretch;
			if (i < h.stops.length) {
				const a = i ? h.stops[i - 1] : h.from;
				h.value = Math.min(h.stops[i], h.value + ((h.stops[i] - a) / h.seconds[i]) * dt);
				if (h.value >= h.stops[i] - 1e-9) {
					h.value = h.stops[i];
					h.stretch++;
					fakeLever.running = false;
					// The world's onStop at the block (u02-world holdClot).
					if (fakeLever.symbol === 'clot' && h.stretch === h.stops.length) blockModelFlow();
					if (fakeLever.symbol === 'stent') fakeStory.tools.afterT = 0;
				}
			}
			if (fakeLever.symbol === 'balloon') {
				const q = h.stretch > 1 ? 1 : (h.value - 1 - 0.35) / 0.65;
				fakeStory.tools.state.balloonOpen = smooth(q);
			}
		}
		const t = fakeStory.tools;
		if (t.afterT >= 0) {
			t.afterT += dt;
			if (t.afterT >= 3) t.afterT = -1;
		}
	}
	const t9 = { on: false, frames: 0, maxFrame: 0, steady: false, steadyFrames: 0, steadyMax: 0, hold: false, holdMax: 0 };
	function watchT009(a) {
		if (!t9.on) return;
		t9.frames++;
		const n = a.events.lastFrame;
		if (n > t9.maxFrame) t9.maxFrame = n;
		if (t9.steady) {
			t9.steadyFrames++;
			if (n > t9.steadyMax) t9.steadyMax = n;
		}
		if (t9.hold && n > t9.holdMax) t9.holdMax = n;
	}
	const osc1Hz = () => withAudioCore((c) => c.graph.tool.osc1.frequency.value);
	const gain2 = () => withAudioCore((c) => c.graph.tool.gain2.gain.value);
	const grains = () => withAudioCore((c) => c.tickerActive('SND-S4-STENT'));
	const hold = (sym) => {
		fakeLever.symbol = sym;
		fakeLever.running = true;
	};
	const letGo = () => (fakeLever.running = false);
	const DUCK9 = Math.pow(10, -9 / 20);
	function pushT009(r4) {
		const T = 6;
		SCRIPT.push(
			// A. SND-APPROACH, the way in (L0 -> L2; the glide's level change in the same frame).
			[
				r4,
				() => {
					t9.on = true;
					fakeWorld.approach.moving = true;
					snd.onEvent({ type: 'approach', what: 'start', from: 'L0', to: 'L2' });
					toLevel(2, { fade: 4 });
				},
			],
			[
				r4 + 0.5,
				() =>
					check(
						'SND-APPROACH in: the tool chain carries the air (low-pass, 160-240 Hz at the start), rising from silence',
						st().scene.tool === 'approach' && st().gains.toolType === 'lowpass' && st().gains.toolLp >= 160 && st().gains.toolLp <= 240 && st().gains.toolNoise > 0,
						`${st().scene.tool}/${st().gains.toolType}/${st().gains.toolLp}/${st().gains.toolNoise}`,
					),
			],
			[r4 + 2.4, () => (t9.steady = true)],
			[
				r4 + 3.0,
				() => {
					mark.apCruise = st().gains.toolNoise;
					mark.apLp = st().gains.toolLp;
					check('SND-APPROACH in, mid-glide: cut-off at the middle (261 Hz +/- 25)', Math.abs(mark.apLp - 261) <= 25 && mark.apCruise > 0, `${mark.apLp}/${mark.apCruise}`);
				},
			],
			[
				r4 + 3.6,
				() => {
					t9.steady = false;
					check(
						'SND-APPROACH in, cruise: level flat (no peak), cut-off still opening',
						near(st().gains.toolNoise, mark.apCruise, 0.03) && st().gains.toolLp > mark.apLp + 10,
						`${st().gains.toolNoise}/${mark.apCruise}/${st().gains.toolLp}`,
					);
				},
			],
			[
				r4 + T - 0.5,
				() =>
					check(
						'SND-APPROACH in, ease-out: level falling with the speed (< 0.5 of the cruise), cut-off near 400 Hz',
						st().gains.toolNoise < 0.5 * mark.apCruise && st().gains.toolLp > 340,
						`${st().gains.toolNoise}/${st().gains.toolLp}`,
					),
			],
			[r4 + T + 0.1, () => (fakeWorld.approach.moving = false)],
			[
				r4 + T + 0.4,
				() =>
					check(
						'SND-APPROACH in, arrived: chain freed (tool off), silent, written once',
						st().scene.tool === 'off' && st().gains.toolNoise < 0.02 * mark.apCruise && snd.counts.approach === 1 && snd.report().approachLeft === 0,
						`${st().scene.tool}/${st().gains.toolNoise}/${snd.counts.approach}`,
					),
			],
			// B. The way out (L2 -> L0), a calm view mid-glide.
			[
				r4 + 7.0,
				() => {
					fakeWorld.approach.moving = true;
					snd.onEvent({ type: 'approach', what: 'start', from: 'L2', to: 'L0' });
					toLevel(0, { fade: 4 });
				},
			],
			[
				r4 + 9.0,
				() =>
					check(
						'SND-APPROACH out: the cut-off closing (400 -> 170 Hz; 280-340 Hz at 2 s)',
						st().scene.tool === 'approach' && st().gains.toolLp >= 280 && st().gains.toolLp <= 340,
						`${st().scene.tool}/${st().gains.toolLp}`,
					),
			],
			[r4 + 9.2, () => setSnap({ mode: 'calm', cause: 'selftest' })],
			[
				r4 + 9.6,
				() =>
					check(
						'SND-APPROACH, calm mid-glide: the air ends with the stage (tool off, stage closed)',
						st().scene.tool !== 'approach' && st().gains.stage < 0.1,
						`${st().scene.tool}/${st().gains.stage}`,
					),
			],
			[r4 + 10.2, () => (fakeWorld.approach.moving = false)],
			[r4 + 10.3, () => setSnap({ mode: 'running', cause: 'continue' })],
			[
				r4 + 11.0,
				() =>
					check(
						'SND-APPROACH after the calm view: nothing comes back (the later approaches are fades)',
						st().scene.tool !== 'approach' && st().gains.toolNoise < 1e-3 && snd.report().approachLeft === 0,
						`${st().scene.tool}/${st().gains.toolNoise}`,
					),
			],
			// C. SND-TIME-HOLD (time) at L3: the section's flow on the chain first.
			[r4 + 11.2, () => toLevel(3, { fade: 0.5 })],
			[
				r4 + 12.5,
				() => {
					mark.mdlNoise = st().gains.toolNoise;
					check('L3: the section flow on the chain before the hold, heartbeat bus 1', st().scene.tool === 'model' && mark.mdlNoise > 0 && near(st().gains.heartBus, 1, 0.02), `${st().scene.tool}/${mark.mdlNoise}/${st().gains.heartBus}`);
				},
			],
			[
				r4 + 12.6,
				() => {
					t9.hold = true;
					hold('time');
				},
			],
			[
				r4 + 13.4,
				() => {
					mark.timeNoise = st().gains.toolNoise;
					mark.tone = osc1Hz();
					t9.steady = true;
					check(
						'SND-TIME-HOLD (time): the wash has the chain (low-pass 380 Hz, fixed), the low tone on, the heartbeat ducked 9 dB, never off',
						st().scene.tool === 'time' && st().gains.toolType === 'lowpass' && Math.abs(st().gains.toolLp - 380) <= 3 && mark.timeNoise > 0 && st().gains.toolSine > 0 &&
							Math.abs(st().gains.heartBus - DUCK9) <= 0.05 && st().heart !== 'OFF',
						`${st().scene.tool}/${st().gains.toolType}/${st().gains.toolLp}/${mark.timeNoise}/${st().gains.toolSine}/${st().gains.heartBus}/${st().heart}`,
					);
				},
			],
			[
				r4 + 14.4,
				() => {
					t9.steady = false;
					check(
						'SND-TIME-HOLD (time): rising while held (bed and tone up, the cut-off never moved)',
						st().gains.toolNoise > mark.timeNoise * 1.03 && osc1Hz() > mark.tone + 3 && Math.abs(st().gains.toolLp - 380) <= 3,
						`${st().gains.toolNoise}/${mark.timeNoise}/${osc1Hz()}/${mark.tone}/${st().gains.toolLp}`,
					);
				},
			],
			[r4 + 14.6, letGo],
			[
				r4 + 15.8,
				() =>
					check(
						'SND-TIME-HOLD release: wash and tone out, the section flow back on the chain, heartbeat back',
						st().scene.tool === 'model' && st().gains.toolSine < 1e-3 && st().gains.toolType === 'lowpass' && near(st().gains.heartBus, 1, 0.05) && fakeStory.age.hold.stretch === 0,
						`${st().scene.tool}/${st().gains.toolSine}/${st().gains.toolType}/${st().gains.heartBus}`,
					),
			],
			[r4 + 15.9, () => hold('time')],
			[r4 + 16.7, () => check('SND-TIME-HOLD again: rises on from where the stretch stood (tone above the first start)', st().scene.tool === 'time' && osc1Hz() > mark.tone + 3, `${st().scene.tool}/${osc1Hz()}/${mark.tone}`)],
			[
				r4 + 18.9,
				() =>
					check(
						'SND-TIME-HOLD at the stop (25): ends by itself, flow back, heartbeat back',
						fakeStory.age.hold.stretch === 1 && !fakeLever.running && st().scene.tool === 'model' && near(st().gains.heartBus, 1, 0.05),
						`${fakeStory.age.hold.stretch}/${st().scene.tool}/${st().gains.heartBus}`,
					),
			],
			[r4 + 19.0, () => hold('time')],
			[r4 + 19.6, () => setSnap({ mode: 'calm', cause: 'selftest' })],
			[
				r4 + 20.0,
				() => {
					check(
						'SND-TIME-HOLD, calm mid-hold: the wash cut with the stage, heartbeat bus written back',
						st().scene.tool !== 'time' && st().gains.stage < 0.1 && near(st().gains.heartBus, 1, 0.05),
						`${st().scene.tool}/${st().gains.stage}/${st().gains.heartBus}`,
					);
					letGo();
				},
			],
			[r4 + 20.4, () => setSnap({ mode: 'running', cause: 'continue' })],
			[r4 + 21.4, () => check('continue: no wash without a new hold; the flow back on the chain', st().scene.tool === 'model' && st().gains.toolSine < 1e-3, `${st().scene.tool}/${st().gains.toolSine}`)],
			// D. SND-TIME-HOLD (clot): strokes, the flow thinning, the world's block.
			// (Stretch 1 ends about 26.0 s: 2.1 s held, then 1.9 s; stretch 2 from 26.4.)
			[r4 + 21.5, () => hold('clot')],
			[
				r4 + 22.5,
				() => {
					mark.mf = st().room.modelFlow;
					check(
						'SND-TIME-HOLD (clot): SND-S3-FIBRIN strokes while held, the section flow kept and thinning, heartbeat untouched',
						st().scene.fibrin && st().scene.tool === 'model' && mark.mf < 0.97 && near(st().gains.heartBus, 1, 0.02),
						`${st().scene.fibrin}/${st().scene.tool}/${mark.mf}/${st().gains.heartBus}`,
					);
				},
			],
			[r4 + 23.5, () => check('SND-TIME-HOLD (clot): thinner as the clot grows', st().room.modelFlow < mark.mf - 0.03, `${st().room.modelFlow}/${mark.mf}`)],
			[r4 + 23.6, letGo],
			[
				r4 + 24.0,
				() => {
					mark.mf2 = st().room.modelFlow;
					check('SND-TIME-HOLD (clot) release: strokes stop, the flow stays where the clot left it', !st().scene.fibrin && mark.mf2 < 1 && mark.mf2 > 0.5, `${st().scene.fibrin}/${mark.mf2}`);
				},
			],
			[r4 + 24.1, () => hold('clot')],
			[r4 + 26.4, () => hold('clot')],
			[r4 + 30.0, () => check('SND-TIME-HOLD (clot) near the block: the flow down to 0.4-0.5', st().room.modelFlow >= 0.4 && st().room.modelFlow <= 0.5, st().room.modelFlow)],
			[
				r4 + 31.0,
				() =>
					check(
						"clot block: the world's SND-MDL-BLOCK takes it on (strokes off, flow target 0)",
						!st().scene.fibrin && st().room.modelFlow === 0 && fakeStory.clotHold.hold.stretch === 2,
						`${st().scene.fibrin}/${st().room.modelFlow}/${fakeStory.clotHold.hold.stretch}`,
					),
			],
			// E. The tools on the lever (after the block's 3 s fall).
			[r4 + 34.5, () => hold('wire')],
			[
				r4 + 35.1,
				() =>
					check('wire on the lever: SND-S4-WIRE (band-pass texture) while held', st().scene.tool === 'wire' && st().gains.toolType === 'bandpass' && st().gains.toolNoise > 0, `${st().scene.tool}/${st().gains.toolType}/${st().gains.toolNoise}`),
			],
			[r4 + 35.5, letGo],
			[r4 + 36.1, () => check('wire released: the loop stops (the blocked section silent)', st().scene.tool !== 'wire' && st().gains.toolNoise < 1e-3, `${st().scene.tool}/${st().gains.toolNoise}`)],
			[r4 + 36.2, () => hold('wire')],
			[r4 + 39.5, () => hold('balloon')],
			[
				r4 + 40.5,
				() =>
					check(
						'balloon on the lever: SND-S4-INFLATE at rest pitch while it arrives (220 Hz)',
						st().scene.tool === 'inflate' && st().gains.toolSine > 0 && osc1Hz() >= 215 && osc1Hz() <= 235 && fakeStory.tools.hold.stretch === 1,
						`${st().scene.tool}/${st().gains.toolSine}/${osc1Hz()}/${fakeStory.tools.hold.stretch}`,
					),
			],
			[r4 + 43.2, () => check('balloon opening: the pitch up with it (> 300 Hz), the fifth joins near full', osc1Hz() > 300 && gain2() > 0, `${osc1Hz()}/${gain2()}`)],
			[
				r4 + 44.2,
				() =>
					check(
						'balloon open (stop): released by itself, gains out, the pitch kept (no fall = no deflation heard)',
						fakeStory.tools.hold.stretch === 2 && st().gains.toolSine < 1e-3 && osc1Hz() > 300,
						`${fakeStory.tools.hold.stretch}/${st().gains.toolSine}/${osc1Hz()}`,
					),
			],
			[r4 + 44.5, () => hold('stent')],
			[r4 + 45.1, () => check('stent on the lever: SND-S4-STENT with its grains while held', st().scene.tool === 'stent' && grains() === true, `${st().scene.tool}/${grains()}`)],
			[r4 + 45.2, () => (mark.cuesT9 = st().cues.played)],
			[
				r4 + 49.0,
				() =>
					check(
						'stent open (stop): the loop ends, SND-S4-DEFLATE once as the balloon deflates',
						fakeStory.tools.hold.stretch === 3 && st().scene.tool !== 'stent' && snd.counts.deflate === 1 && snd.counts.withdraw === 0,
						`${fakeStory.tools.hold.stretch}/${st().scene.tool}/${snd.counts.deflate}/${snd.counts.withdraw}`,
					),
			],
			[
				r4 + 50.5,
				() => {
					t9.hold = false;
					check('after the deflate: SND-S4-WITHDRAW once (2 cues in all)', snd.counts.withdraw === 1 && st().cues.played === mark.cuesT9 + 2, `${snd.counts.withdraw}/${st().cues.played - mark.cuesT9}`);
				},
			],
			[
				r4 + 50.7,
				() => {
					t9.on = false;
					check('T-009 sounds: at most 64 events in any frame', t9.maxFrame <= 64 && t9.frames > 100, `${t9.maxFrame} in ${t9.frames} frames`);
					check('T-009 sounds: at most 30 events in a steady frame (approach cruise, held wash)', t9.steadyMax <= 30 && t9.steadyFrames > 20, `${t9.steadyMax} in ${t9.steadyFrames} frames`);
					check('events per frame within 64', st().events.maxFrame <= 64, st().events.maxFrame);
					check('nodes 88 before and after (cut 0)', cut !== 0 || (mark.nodes0 === 88 && st().nodes.total === 88), `${mark.nodes0}/${st().nodes.total}`);
					check('no node created after the build', createdAfterBuild === 0, createdAfterBuild);
					check('voices at most 8', st().voices.max <= 8, st().voices.max);
				},
			],
		);
	}
	pushT009(r3 + motion + 9.0);
	// The far gain at full body flow, for the calm check (taken in L2).
	SCRIPT.push([6.5, () => (mark.farOn = Math.max(1e-6, st().gains.far))]);
	// T-009: stay L2_HOLD_S longer at L2, so that the diastolic swell is
	// seen on two beats or more (everything from the swell check on moves).
	for (const e of SCRIPT) if (e[0] >= 6.6) e[0] += L2_HOLD_S;
	SCRIPT.sort((a, b) => a[0] - b[0]);
	// ── T-010 V4 cues (SOUND_LIST part T; QA 2026-12-11) ─────────────
	// Offline (v4-cue-levels.js, before the timed script): every V4 id
	// compiled on its T.1 bus, accepted once, its loudest 100 ms within 2 dB
	// of T.1's measured value, sample peak <= -30 dBFS; the END music stops
	// in a calm view and is refused in calm; a world cue refused in calm, a
	// ui cue played. Live (after the script): each V4 id through playCue once,
	// logged by getCueLog; REWARD_CUES = T.2's list and holds no neutral id.
	let v4 = null;
	SCRIPT.unshift([
		0.25,
		() => {
			if (!v4 || v4.error) return check('V4 cues: offline renders ran', false, v4 && v4.error);
			for (const [id, bus] of Object.entries(V4_BUS)) check(`V4 ${id}: compiled on the ${bus} bus`, !!v4.compiled[id] && v4.compiled[id].bus === bus, v4.compiled[id]);
			for (const [key, want] of Object.entries(V4_MEASURED)) {
				const m = v4.cues[key];
				check(`V4 ${key}: accepted, loudest 100 ms ${want} +/- 2 dB rel. REF, peak <= -30 dBFS`, !!m && v4.accepted[key] === true && Math.abs(m.max100ms - want) <= 2 && m.peakDbfs <= -30, m && { ...m, accepted: v4.accepted[key] });
			}
			const ml = v4.music.log.map((x) => x[1]);
			check('V4 END music: plays (ticker on at 9.9 s), off 0.5 s into a calm view, a trigger in calm refused', ml[0] === true && ml[1] === true && ml[3] === false && ml[4] === false && ml[5] === false, ml);
			check('V4 END music: loudest 100 ms -16.4 +/- 2 dB, silent after the calm (RMS < -40)', Math.abs(v4.music.loud.max100ms + 16.4) <= 2 && v4.music.afterCalm.rms < -40, { loud: v4.music.loud, afterCalm: v4.music.afterCalm });
			const at = (t) => (v4.calm.log.find((x) => x[0] === t) || [t, null])[1];
			check('V4 calm: SND-STATE (world) refused, SND-PAUSE (ui) played', at(0.5) === false && at(1) === true, v4.calm.log);
			check('V4 offline: at most 64 events per pump, 88 nodes', v4.maxEventsPerPump <= 64 && v4.nodes === 88, `${v4.maxEventsPerPump}/${v4.nodes}`);
		},
	]);
	{
		const WANT_REWARD = ['SND-QUIZ-RIGHT', 'SND-HABIT', 'SND-SCORE', 'SND-END-MUSIC', 'SND-UI-DONE', 'SND-S5-FINISH'];
		const LIVE = ['SND-STATE', 'SND-COMPARE', 'SND-SORT', 'SND-QUIZ-RIGHT', 'SND-QUIZ-OTHER', 'SND-HABIT', 'SND-SCORE', 'SND-PAUSE', 'SND-RESUME'];
		const tEnd = SCRIPT[SCRIPT.length - 1][0] + 0.6;
		const live = { n0: 0, ok: {} };
		SCRIPT.push([tEnd, () => (live.n0 = getCueLog().n)]);
		LIVE.forEach((id, i) => SCRIPT.push([tEnd + 0.1 + i * 0.25, () => (live.ok[id] = playCue(id))]));
		SCRIPT.push([
			tEnd + 0.4 + LIVE.length * 0.25,
			() => {
				const L = getCueLog();
				const ids = [];
				for (let n = live.n0; n < L.n; n++) ids.push(L.id[n & 63]);
				check('V4 live: each V4 id plays once through playCue (session running)', LIVE.every((id) => live.ok[id] === true), live.ok);
				check('V4 live: getCueLog lists each request once, in order', ids.join() === LIVE.join(), ids);
				check('V4 REWARD_CUES = SOUND_LIST T.2 (no neutral id in it)', REWARD_CUES.join() === WANT_REWARD.join() && !['SND-STATE', 'SND-COMPARE', 'SND-SORT', 'SND-QUIZ-OTHER', 'SND-PAUSE', 'SND-RESUME'].some((x) => REWARD_CUES.includes(x)) && MUSIC === 'SND-END-MUSIC', REWARD_CUES);
			},
		]);
	}
	function runSelftest() {
		if (!selftest || !isAudioUnlocked() || !sessionStarted) return;
		// The offline renders (driven inside the render since the T-009
		// holdParam fix) keep the main thread busy: the timed script starts
		// once they are done, so its frames are not starved.
		if (wantLevels && levels === null) return;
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
		t9Frame(delta);
		updateAudio();
		if (swell.on || ride.watch || t9.on) {
			// Dev read-out (allocates; dev scene only, never in the lesson).
			const a = getAudioStats();
			watchSwell(a);
			watchRide(a);
			watchT009(a);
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
		if (wantLevels && selftest) {
			try {
				v4 = await Promise.race([measureV4Cues(), new Promise((resolve) => setTimeout(() => resolve({ error: 'timeout' }), LEVELS_TIMEOUT_MS))]);
			} catch (err) {
				v4 = { error: String(err && err.message ? err.message : err) };
			}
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
		t009: {
			enumerable: true,
			get: () => ({ frames: t9.frames, eventsMaxPerFrame: t9.maxFrame, steadyFrames: t9.steadyFrames, steadyEventsMax: t9.steadyMax, holdEventsMax: t9.holdMax, sound: snd.report() }),
		},
		nodesPerCut: { enumerable: true, get: () => nodesPerCut },
		levels: { enumerable: true, get: () => levels },
		v4Cues: { enumerable: true, get: () => v4 },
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
