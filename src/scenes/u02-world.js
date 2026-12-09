/**
 * @file The Update 02 world as route V composes it (owner: lesson-designer
 * for composition; T-008 Wave B2; SCENES part V, D-036..D-042). Built only
 * with `?preview=1&u02=1`, in the boot chunk `boot-u02` (with
 * src/scenes/u02-lesson.js), awaited before anything is built, every root
 * registered for the warm-up (rule R-W).
 *
 * Parts, each from its owner's API note (docs/agent/tasks/T-008-api-*.md):
 *   src/core  the body room (`Room_U02`, `Room_Plinth`, `Body_Root`, logo,
 *             `Cockpit_Badge`, the level targets), the LEVEL controller
 *             (one press, one world fade, `mag`), the RIDE controller (the
 *             only writer of `Ride_Root`; RIDE_MOTION_APPROVED false: every
 *             ride is one fade), the ride countdown, the age dial and the
 *             replay dial on the cutaway, the ECG trace on the monitor
 *             (built by the stage: `readout: 'ecg'`)
 *   src/bio   the body (skin, lungs, ribs, vessel tree, the E-003 heart in
 *             it; `bindLad`), the body flow streaks and pulse light, the
 *             pod hull (L4 only, D-045), the ride wall, the cutaway at 40x
 *   src/sim   the cardiac driver (one clock for heart, trace and flow),
 *             the LAD story (narrowing by age, the blocked sequence, the
 *             overlay, the ST level), the ride neighbours (`createRide`),
 *             the cutaway's blood
 *   src/render environments per level (the level controller applies them
 *             in the swap), the motion window (the ride controller's)
 *   src/audio body heartbeat and flow, one SND-MAG-STEP pair per level
 *             change (at the fade's start), ride start / stop
 *
 * Places: 'room' (V0: the plinth empty), L0 body, L1 chest, L2 the LAD on
 * the in-body heart, L3 the cutaway (40x), L4 the ride (about 310,000x).
 * The wall at 20,000x ("W", Scenes 2-3's worlds) is NOT composed on route V
 * yet: the W steps run at L3 on the cutaway (u02-lesson.js todo).
 *
 *   const w = await createU02World({ scene, stage, interactions, cockpit, camera, renderer, route, search });
 *   w.goTo('L2', { cause })   one world fade (any level; 'press' = one level)
 *   w.showBody()              V0 -> V1: the body appears on the plinth (one fade)
 *   w.offer(ids)              level targets offered (select -> stage event)
 *   w.setHeart(state)         'rest' | 'today' | 'stairs' | 'blocked' | 'reopened'
 *   w.cut.*                   the cutaway's states and dials
 *   w.ride.*                  ride n: enter / start / window / true density
 *   w.update(delta), w.report()
 */
import * as THREE from 'three';

import { STATES as BIO_STATES, CUTAWAY, createCutawayCellMaterials, createCutawayModel, cutawaySection } from '../bio/cutaway.js';
import { BODY_LEVELS, createBody } from '../bio/body.js';
import { BODY_UI, FAR_UI, ZOOM, rideMagnification } from '../core/u02-layout.js';
import { LEGEND, faceEye, roomPoint } from '../core/room-layout.js';
import { LEVEL_ENVIRONMENT, applyEnvironment } from '../render/environment.js';
import { META, STRINGS, fill, groupDigits } from '../lesson/strings.js';
import { WORLD_MIX_UNIFORMS, isWorldFadeRunning, startWorldFade, whenWorldFadeIdle } from '../core/fade.js';
import { applyRidePreset, computeRideProfile, createRideController, getRideLedger, getRideSettings, parseRideMotionTest, parseRidePreset, setRideAsCell } from '../core/ride.js';
import { applyRoomStockLights, setBioLightPreset } from '../bio/lighting.js';
import { blockModelFlow, enterAudioBody, getMonitorReading, playCue, returnModelFlow, setLevel as setAudioLevel, setStairs as setAudioStairs, setBodyAnchor, setModelAnchor, setModelFlow, setMonitorAnchor, startLapse, startRide as startRideAudio, stopRide as stopRideAudio } from '../audio/engine.js';
import { createAgeDial, createReplayDial } from '../core/time-dials.js';
import { createLadStory, levelLabels } from '../sim/body-u02.js';
import { createRide, rideProfileInputs, rideSpeedFactor } from '../sim/ride.js';
import { getSessionState, subscribeSessionState } from '../core/session-state.js';
import { lapseValue, magValue, replayValue, scaleValue, thinValue, twoFigures } from './strip-values.js';
import { registerWarmObjects, registerWarmWait } from '../render/warmup.js';
import { AGE_SCHEDULE_U01 } from '../sim/params.js';
import { HEART_PHASE } from '../bio/heart-model.js';
import { REPLAY } from '../sim/clot.js';
import { createBodyFlow } from '../bio/body-flow.js';
import { createCardiacDriver } from '../sim/cardiac.js';
import { createCountdownMark } from '../core/countdown-mark.js';
import { createCutawayFlow } from '../sim/cutaway.js';
import { createLeukoRuffleTexture } from '../bio/small-cells.js';
import { createLevelController } from '../core/levels.js';
import { createPodHull } from '../bio/pod.js';
import { createRideWall } from '../bio/wall.js';
import { createRoomLegend } from '../core/room-legend.js';
import { createTestMark } from '../core/countdown-mark.js';
import { createU02Room } from '../core/u02-room.js';
import { hitPlane } from '../core/room-marks.js';
import { placeOnShell } from '../core/layout.js';

const DEG = Math.PI / 180;
const EYE_Y = 1.2;
const BODY_LEVEL_IDS = new Set(['L0', 'L1', 'L2']);
/** Audio level numbers (src/audio setLevel). */
const AUDIO_LEVEL = Object.freeze({ L0: 0, L1: 1, L2: 2, L3: 3, L4: 4 });

/** Cutaway states of the lesson -> bio state, sim state, model flow sound
 *  (the subset of src/scenes/u01-room.js CUT_STATES that route V uses). */
const CUT_STATES = Object.freeze({
	age15: { bio: 'healthy15', sim: 'age15', flow: 1 },
	age25: { bio: 'mark25', sim: 'age25', flow: 1 },
	age35: { bio: 'mark35', sim: 'age35', flow: 1 },
	age45: { bio: 'mark45', sim: 'age45', flow: 1 },
	age55: { bio: 'mark55', sim: 'age55', flow: 1 },
	today: { bio: 'today', sim: 'today', flow: 1 },
	crack: { bio: 'crack', sim: 'crack', flow: 0.7 },
	paleClot: { bio: 'paleClot', sim: 'paleClot', flow: 0.7 },
	redClot: { bio: 'redClot', sim: 'redClot', flow: 0.7 },
	blocked: { bio: 'blocked', sim: 'blocked', flow: 0 },
	wire: { bio: 'wire', sim: 'wire', flow: 0 },
	balloon: { bio: 'balloon', sim: 'balloon', flow: 0 },
	stent: { bio: 'stent', sim: 'stent', flow: 0 },
	restored: { bio: 'restored', sim: 'restored', flow: 1 },
});
const AGE_STATE = Object.freeze({ 15: 'age15', 25: 'age25', 35: 'age35', 45: 'age45', 55: 'age55', 65: 'today' });

/**
 * The age runs of route V (SCENES V.6, F-153 as amended: two inside runs
 * of ten years, then 10 and 20 years on the model; the demo one press
 * 35 -> 65). Marks from the sim's Update 01 schedule; each run 6 s (the
 * sim's AGE_SCHEDULE_U01 run length); {MO} is computed per run (S-10).
 */
function ageRunsFor(demo) {
	const ages = demo ? [15, 25, 35, 65] : [15, 25, 35, 45, 65];
	for (const a of ages) if (!AGE_SCHEDULE_U01.marks.includes(a)) throw new Error(`u02: age ${a} is not a mark of the sim's schedule`);
	const run = AGE_SCHEDULE_U01.runSeconds[0];
	return { ages, runSeconds: ages.slice(1).map(() => run) };
}

/** One number rule (bio Wave C m-7): four digits plain, five and more
 *  grouped. A magnification under 10 keeps its two significant figures
 *  with the decimal comma («2,5×», L1): OPEN for bio, SCRIPT R-5 says no
 *  decimal on screen, bio ruling 4 says two significant figures (the
 *  rounded «3×» would be 20 % off); xr could make the L1 factor whole. */
function num(n) {
	if (n > 0 && n < 10 && Math.abs(n - Math.round(n)) > 1e-6) {
		const t = Math.round(n * 10) / 10;
		return String(t).replace('.', ',');
	}
	return groupDigits(n, { plain4: true });
}
/** Two significant figures, also under 10 (strip-values' twoFigures
 *  rounds those to whole numbers). */
function sig2(n) {
	if (!(n > 0)) return 0;
	const p = Math.pow(10, Math.floor(Math.log10(n)) - 1);
	return Math.round(n / p) * p;
}

/**
 * @param {{ scene: THREE.Scene, stage: object, interactions: object,
 *   cockpit: THREE.Object3D, camera: THREE.Camera, renderer?: object,
 *   route: string, search?: string }} o
 */
export async function createU02World({ scene, stage, interactions, cockpit, camera, renderer, route, search }) {
	const t0 = performance.now();
	const demo = route === 'demo' || route === 'demo5';
	const root = new THREE.Group();
	root.name = 'U02_World';
	scene.add(root);
	const events = [];
	const logEvent = (s) => {
		events.push(s);
		if (events.length > 80) events.shift();
	};

	// ── Lights: once at boot, never per level (render rule R-L) ─────────
	applyRoomStockLights(scene.getObjectByName('Light_Key'), scene.getObjectByName('Light_Hemisphere'));
	setBioLightPreset('room');

	// ── The pod (UI-149 as re-ruled by D-045: the ride's capsule only) ────
	// Hidden at L0-L3 (the student stands in the room); the L4 level's
	// enter / exit switch it in the ride's world fade swap (covered frame).
	const frame = cockpit.getObjectByName('Cockpit_Frame');
	if (frame) frame.visible = false;
	const pod = createPodHull();
	pod.group.visible = false;
	cockpit.add(pod.group);
	/** D-045: route V's UI layer (`UI_Far`, FAR_UI): panels farther, same
	 *  degrees; back on the 1.25 m shell inside the pod (L4: the ride's
	 *  neighbours stand from the membrane, about 1.2 m, outwards). */
	const ui = stage.uiRoot;
	const uiAt = (k) => {
		ui.scale.setScalar(k);
		ui.position.y = EYE_Y * (1 - k);
	};

	// ── The body (src/bio) in the body room (src/core) ──────────────────
	const body = await createBody();
	// The art's group is the CONTENT of core's `Body_Root` (the level
	// transform): one object per name (audits look up by name).
	body.group.name = 'Body_Model';
	const heartNum = body.heartNumbers();
	const heartRows = { ...heartNum };
	if (body.extras && Array.isArray(body.extras.exit)) heartRows.exit = body.extras.exit;
	let levels = null;
	let roomReadyExtra = () => true;
	const room = createU02Room({
		interactions,
		cockpit,
		body: body.group,
		heart: heartRows,
		isReady: () => !!levels && levels.ready && roomReadyExtra(),
		onEvent: (e) => {
			if (e.type === 'target-hover') return;
			logEvent(`room:${e.type}:${e.id || ''}:${e.level || ''}`);
			if (e.type === 'select') {
				playCue('SND-UI-PRESS');
				stage.emit({ type: 'select', id: e.id, level: e.level, action: true });
			}
		},
	});
	root.add(room.root);
	const heartGroup = body.heart.group;

	// The in-body heart as a target at L2 (V5-05 «Зүрхийг сонгоорой»; the
	// core builds `Model_Heart_Patient` at L1 only): a still proxy over the
	// heart's angular box at L2, clipped to the route-V target band (J.17
	// ruling 3), facing E. Emits the same select id.
	const heartL2 = (() => {
		const t = room.solved.levels.L2;
		const toSeat = (p) => new THREE.Vector3(t.position[0] + t.factor * p[0], t.position[1] + t.factor * p[1], t.position[2] + t.factor * p[2]);
		let ylo = Infinity;
		let yhi = -Infinity;
		let elo = Infinity;
		let ehi = -Infinity;
		let near = Infinity;
		for (const x of [heartNum.min[0], heartNum.max[0]])
			for (const y of [heartNum.min[1], heartNum.max[1]])
				for (const z of [heartNum.min[2], heartNum.max[2]]) {
					const p = toSeat([x, y, z]);
					const yaw = Math.atan2(p.x, -p.z) / DEG;
					const elev = Math.atan2(p.y - EYE_Y, Math.hypot(p.x, p.z)) / DEG;
					ylo = Math.min(ylo, yaw);
					yhi = Math.max(yhi, yaw);
					elo = Math.min(elo, elev);
					ehi = Math.max(ehi, elev);
					near = Math.min(near, Math.hypot(p.x, p.z));
				}
		const band = ZOOM.targetBand;
		const y0 = Math.max(band.yaw[0], ylo);
		const y1 = Math.min(band.yaw[1], yhi);
		const e0 = Math.max(band.elev[0], elo);
		const e1 = Math.min(band.elev[1], ehi);
		const D = Math.max(1.0, Math.min(2.0, near - 0.05));
		const cy = (y0 + y1) / 2;
		const ce = (e0 + e1) / 2;
		const c = new THREE.Vector3(D * Math.sin(cy * DEG), EYE_Y + D * Math.tan(ce * DEG), -D * Math.cos(cy * DEG));
		const r = c.distanceTo(new THREE.Vector3(0, EYE_Y, 0));
		const w = 2 * r * Math.tan(((y1 - y0) * DEG) / 2);
		const h = 2 * r * Math.tan(((e1 - e0) * DEG) / 2);
		const plane = hitPlane(Math.max(w, 0.05), Math.max(h, 0.05), 'Model_Heart_Patient_L2_Proxy');
		plane.position.copy(c);
		plane.lookAt(0, EYE_Y, 0);
		plane.visible = false;
		root.add(plane);
		const target = {
			id: 'Model_Heart_Patient_L2',
			mesh: plane,
			kind: 'press',
			throughPanels: true,
			enabled: () => plane.visible && levels && levels.ready && levels.level === 'L2' && !getSessionState().calm,
			onPress: () => {
				playCue('SND-UI-PRESS');
				stage.emit({ type: 'select', id: 'Model_Heart_Patient', level: 'L2', action: true });
			},
		};
		interactions.registerTarget(target);
		return { plane, target, rect: { yaw: [y0, y1], elev: [e0, e1], D } };
	})();

	// ── The one cycle driver (heart, sound, trace, streaks: bio V-17) ───
	const driver = createCardiacDriver();
	const reading = {};
	const flow = createBodyFlow();
	const lad = createLadStory({ age: 15 });
	body.bindLad(lad);
	const ecgOut = { live: true, beatIndex: 0, sinceBeat: 0, period: 60 / 70 };
	/** The stage's ECG source (src/core/monitor.js `ecgSource`). */
	function ecgSource(out = ecgOut) {
		const s = driver.state;
		out.live = s.live;
		out.beatIndex = s.beatIndex;
		out.sinceBeat = s.sinceBeat;
		out.period = s.period;
		return out;
	}
	const monitor = stage.monitor;

	// The supply overlay's legend (ROOM.call.1-2; never colour alone) at
	// L2 while the territory overlay stands (V5-05).
	const legend = createRoomLegend({
		parent: root,
		rows: {
			enough: { swatch: 'none', text: STRINGS['ROOM.call.1'] },
			short: { swatch: 'hatch', text: STRINGS['ROOM.call.2'] },
		},
	});
	legend.show(false);
	// D-043: on route V the legend stands in the readings column above the
	// monitor (read-out side), never over the great vessels (BODY_UI.legend).
	const legendTop = new THREE.Vector3();
	function placeLegend() {
		const L = BODY_UI.legend;
		roomPoint(-stage.controlSide * L.yaw, L.topElev, L.D, legendTop);
		legend.group.position.copy(legendTop);
		legend.group.scale.setScalar(L.D / LEGEND.D);
		faceEye(legend.group);
	}

	// ── The cutaway at 40x (L3) ─────────────────────────────────────────
	const cutRoot = new THREE.Group();
	cutRoot.name = 'U02_CutawayWorld';
	root.add(cutRoot);
	const cutaway = createCutawayModel();
	cutRoot.add(cutaway.group);
	const ruffle = createLeukoRuffleTexture();
	const cutFlow = createCutawayFlow({
		ruffle,
		cellMaterials: createCutawayCellMaterials({ ruffle }),
		art: { section: cutawaySection, states: BIO_STATES },
	});
	cutaway.anchors.frame.add(cutFlow.group);
	cutRoot.visible = false;
	let cutName = 'age15';
	let cutSound = null;
	function setCut(name, { t = 20 } = {}) {
		const s = CUT_STATES[name];
		if (!s) throw new Error(`u02: unknown cutaway state "${name}"`);
		cutName = name;
		cutaway.setState(s.bio);
		cutFlow.seek(s.sim, { t });
		if (name !== cutSound && levels && levels.level === 'L3') {
			cutSound = name;
			if (name === 'blocked') blockModelFlow();
			else setModelFlow({ flow: s.flow }, 0.4);
		}
		pushStrip();
	}
	setCut('age15');

	// The age dial (src/core time-dials) on the cutaway: one press, one run
	// of its ten (or twenty, thirty) years; the heartbeat rests during a run.
	const runs = ageRunsFor(demo);
	let runLapse = null;
	const ageDial = createAgeDial({
		interactions,
		side: stage.controlSide,
		ages: runs.ages,
		runSeconds: runs.runSeconds,
		onRunStart: (i, source) => {
			playCue('SND-DIAL-DETENT', { variant: 'age' });
			const years = runs.ages[i] - runs.ages[i - 1];
			const seconds = runs.runSeconds[i - 1];
			runLapse = { years, seconds, MO: Math.round((years * 12) / seconds) };
			startLapse('decades', seconds, { object: ageDial.group });
			cutFlow.setAgeRun(true);
			pushStrip();
			if (source) stage.emit({ type: 'agedial', index: i, age: runs.ages[i], action: true });
		},
		onRunFrame: (i, t, seconds) => {
			const f = seconds > 0 ? Math.min(1, t / seconds) : 1;
			const age = runs.ages[i - 1] + (runs.ages[i] - runs.ages[i - 1]) * f;
			cutaway.setAge(age);
			cutFlow.setAge(age);
		},
		onRunEnd: (i, { skipped }) => {
			const age = runs.ages[i];
			cutFlow.setAgeRun(false);
			runLapse = null;
			setCut(AGE_STATE[age]);
			lad.setAge(age);
			if (!skipped) stage.emit({ type: 'agerun-end', index: i, age });
			pushStrip();
		},
	});
	ageDial.group.visible = false;
	ui.add(ageDial.group);
	stage.addSlotObject(ageDial, 'control');

	// The replay dial (V5-04: «press the dial again»): mark 3 plays the red
	// stretch of the clot replay (sim REPLAY; the factor is the sim's ONE
	// replay factor, F-154). Marks 0-2 are set by the lesson (the crack and
	// the pale clot play in V5-03).
	let replayOn = false;
	/** V6: the balloon and the stent play on «Товчилсон» (STRIP.fld.time.7). */
	let stentRun = false;
	const replayDial = createReplayDial({
		interactions,
		side: stage.controlSide,
		onRunStart: (i, source) => {
			playCue('SND-DIAL-DETENT');
			replayOn = true;
			if (i >= 3) setCut('redClot', { t: 0 });
			pushStrip();
			if (source) stage.emit({ type: 'replaydial', index: i, action: true });
		},
		onRunFrame: (i, t, seconds) => {
			if (i >= 3 && seconds > 0 && t / seconds > 0.75 && cutName !== 'blocked') setCut('blocked');
		},
		onRunEnd: (i) => {
			replayOn = false;
			if (i >= 3) setCut('blocked');
			stage.emit({ type: 'replay-end', index: i });
			pushStrip();
		},
	});
	replayDial.group.visible = false;
	ui.add(replayDial.group);
	stage.addSlotObject(replayDial, 'control');

	// ── The ride (L4) ────────────────────────────────────────────────────
	const simRide = createRide({ seed: 1 });
	simRide.root.visible = false;
	root.add(simRide.root);
	const rideWall = createRideWall({ depth: simRide.labels.d });
	simRide.root.add(rideWall.group);
	simRide.setVisible(false);
	const rideEvents = [];
	const headWorld = new THREE.Vector3();
	const rideSearch = search || (typeof location !== 'undefined' ? location.search : '');
	applyRidePreset(parseRidePreset(rideSearch));
	// D-043 item 2 (DC-UI-30): `ride=motion` = the ADULT ride test, dev
	// builds only (__DEV__ is false in build:prod: the student build can
	// never run unapproved motion). RIDE_MOTION_APPROVED stays false.
	const adultRideTest = parseRideMotionTest(rideSearch, __DEV__);
	let rideN = 1;
	let calmDuringRide = false;
	const ride = createRideController({
		root: simRide.root,
		simRide,
		profileFor: (n) => computeRideProfile(rideProfileInputs(n)),
		getHead: () => {
			const cam = renderer && renderer.xr && renderer.xr.isPresenting ? renderer.xr.getCamera() : camera;
			return cam.getWorldPosition(headWorld);
		},
		name: 'ride',
		allowUnapprovedMotion: adultRideTest,
		onEvent: (e) => {
			rideEvents.push(`${e.type}${e.form ? `:${e.form}` : ''}${e.why ? `(${e.why})` : ''}`);
			if (rideEvents.length > 40) rideEvents.shift();
			if (e.type === 'calm') {
				calmDuringRide = true;
				stage.setCalmLines([STRINGS['V.calm.1']]);
			}
			if (e.type === 'stopped' || e.type === 'arrived' || e.type === 'reset-under-glass' || e.type === 'enter') pushStrip();
			stage.emit({ type: 'ride', what: e.type, form: e.form || null });
		},
	});
	// The adult test mode says so: «Туршилт» above the monitor (read-out
	// side), shown in every level while the flag is on; not a target.
	const testMark = adultRideTest ? createTestMark({ text: 'Туршилт' }) : null;
	if (testMark) {
		ui.add(testMark.mesh);
		stage.addSlotObject({ mesh: testMark.mesh, place: (sd) => placeOnShell(testMark.mesh, sd * BODY_UI.testMark.yaw, BODY_UI.testMark.elev, 1.25) }, 'readout');
	}
	const countdown = createCountdownMark({ color: 0xece8e0 });
	placeOnShell(countdown.group, 0, -9, 1.25);
	countdown.group.visible = false;
	ui.add(countdown.group);

	// ── Levels ───────────────────────────────────────────────────────────
	let bodyShown = false;
	let place = 'room';
	let ecgOn = false;
	let heartState = 'rest';
	let whatIf = false;
	let calm = false;
	const bodyLevel = (id) => ({
		enter: () => {
			room.setLevel(id);
			room.bodyRoot.visible = bodyShown;
			flow.setLevel(id);
			lad.setLevel(id);
			setEcg(bodyShown && heartState !== 'reopened');
			legend.show(false);
			heartL2.plane.visible = false;
		},
		anchors: () => room.anchors(id),
		mag: room.solved.levels[id].factor,
	});
	levels = createLevelController({
		scene,
		levels: {
			L0: bodyLevel('L0'),
			L1: bodyLevel('L1'),
			L2: bodyLevel('L2'),
			L3: {
				enter: () => {
					room.setLevel('L3');
					lad.setLevel('L3');
					// D-045: turned away from the reading card (BODY_UI.cutawayYaw).
					cutRoot.rotation.y = stage.controlSide * BODY_UI.cutawayYaw * DEG;
					cutRoot.visible = true;
					setEcg(false);
					legend.show(false);
				},
				exit: () => {
					cutRoot.visible = false;
					ageDial.show(false);
					replayDial.show(false);
				},
				// The cutaway's ringed station (J.17 ruling 4: the spot -> the station).
				anchors: () => ({ spot: cutaway.anchors.throat }),
				mag: CUTAWAY.magnification,
			},
			L4: {
				enter: () => {
					pod.group.visible = true;
					uiAt(1);
					room.setLevel('L4');
					lad.setLevel('ride');
					simRide.root.visible = true;
					simRide.setVisible(true);
					setEcg(false);
					legend.show(false);
					ride.enter(rideN);
				},
				exit: () => {
					pod.group.visible = false;
					uiAt(FAR_UI.scale);
					ride.leave();
					if (simRide.labels.trueDensity) simRide.setTrueDensity(false);
					simRide.root.visible = false;
					simRide.setVisible(false);
					countdown.group.visible = false;
				},
				mag: () => rideMagnification(),
			},
		},
		onEvent: (e) => {
			if (e.type === 'level-start') {
				// Sound: the SND-MAG-STEP pair and the mix change inside the fade (api-audio).
				if (bodyShown) setAudioLevel(AUDIO_LEVEL[e.to], { fade: 0.5 });
			}
			if (e.type === 'level-swap') {
				place = e.to;
				// D-043: words and readings beside the body (L0-L2) and the
				// cutaway (L3) while they are in view; the ride (L4) keeps the
				// standard layout (its page leaves the window in motion).
				stage.setBodyLayout(bodyShown && (BODY_LEVEL_IDS.has(place) || place === 'L3'));
				if (pendingSwap) {
					const fn = pendingSwap;
					pendingSwap = null;
					fn();
				}
				cutSound = null;
				if (e.to === 'L3') setCut(cutName);
			}
			if (e.type === 'level') {
				lastLevel = e;
				logEvent(`level:${e.from}>${e.to} mag ${Math.round(e.mag * 100) / 100}${e.dir ? ` dir ${e.dir.kind} ${e.dir.deg}/${e.dir.limit} ${e.dir.ok ? 'ok' : 'OVER'}` : ''}`);
				pushStrip();
				stage.emit({ type: 'level', level: e.to, mag: e.mag });
			}
			if (e.type === 'level-refused') logEvent(`level-refused:${e.to}:${e.why}`);
		},
	});
	let lastLevel = null;
	/** A change the lesson makes in the covered frame of its next fade. */
	let pendingSwap = null;
	levels.setInitial('L0');
	room.bodyRoot.visible = false;
	// The monitor stands from the start (the rest frame, UI-44; D-045: on
	// UI_Far, no pod round it at L0-L3); its
	// trace appears with the body (V1-01) and is absent, never flat, where
	// the lesson says (L3, L4, the reopened view).
	monitor.group.visible = true;
	setEcg(false);
	applyEnvironment(scene, LEVEL_ENVIRONMENT.L0);

	function setEcg(on) {
		ecgOn = !!on;
		if (monitor.setEcgVisible) monitor.setEcgVisible(ecgOn);
	}

	// ── Audio anchors (api-audio) ────────────────────────────────────────
	setBodyAnchor(heartGroup);
	setMonitorAnchor(monitor.group);
	setModelAnchor(cutaway.mesh);

	// ── Strip (UI-52; SCENES V.4a, V.9 item 6; values computed) ─────────
	let notesTurn = 0;
	let notes = [];
	/** Ride strip note NOTE.note.1 once per route (V.5). */
	let lampNoteShown = false;
	let trueBloodShown = false;
	function bodyTime(L) {
		if (lad.labels.timeMode === 'model') return STRINGS['STRIP.fld.time.8'];
		// «Бодит хурд» only if streaks and light run at real speed (V.4a).
		return levelLabels(L).note15 ? STRINGS['STRIP.fld.time.8'] : STRINGS['STRIP.fld.time.2'];
	}
	function stripValues() {
		const L = place;
		if (L === 'room') return null;
		if (BODY_LEVEL_IDS.has(L)) {
			const M = sig2(room.solved.levels[L].factor);
			return [fill('STRIP.fld.mag', { MAG: num(M) })[0], '', bodyTime(L), thinValue(0)];
		}
		if (L === 'L3') {
			let time;
			if (runLapse) time = lapseValue({ MO: runLapse.MO, Y: null });
			else if (replayOn) time = replayValue(twoFigures(REPLAY.factor));
			else time = cutName === 'blocked' || cutName === 'wire' || cutName === 'balloon' || cutName === 'stent' ? STRINGS['STRIP.fld.time.1'] : STRINGS['STRIP.fld.time.2'];
			if (stentRun) time = STRINGS['STRIP.fld.time.7'];
			return [magValue(CUTAWAY.magnification), scaleValue(CUTAWAY.magnification), time, thinValue(0)];
		}
		// L4: «{M}×», no scale value, «{F}× удаан» while moving, «1/{N}».
		const lab = simRide.labels;
		// The ride's clock (bio S-7, R-6): «{F}× удаан» with NOTE.note.23;
		// the true-density view is a still (V3-03): «Зогссон».
		const time = lab.trueDensity ? STRINGS['STRIP.fld.time.1'] : fill('STRIP.fld.time.3', { F: num(lab.Klabel) })[0];
		return [magValue(lab.magnificationLabel), '', time, thinValue(lab.Nlabel)];
	}
	function noteList() {
		const n = [];
		const L = place;
		if (L === 'room') return n;
		if (BODY_LEVEL_IDS.has(L)) {
			if (heartState === 'blocked') n.push(STRINGS['V.note.14']);
			if (heartState === 'today' || heartState === 'stairs') n.push(STRINGS['V.note.13']);
			if (L === 'L0') n.push(STRINGS['V.note.1a'], STRINGS['V.note.1b'], STRINGS['V.note.6']);
			if (levelLabels(L).note15) n.push(STRINGS['V.note.15']);
			n.push(STRINGS['V.note.7']);
			if (ecgOn && ecgNoteOn) n.push(STRINGS['V.note.11']);
			n.push(STRINGS['V.note.10'], STRINGS['V.note.12']);
			// NOTE.note.33 in every other turn while the "what if" shows
			// (SCENES V.6 V5-05; F-189 (vi)).
			if (whatIf) return n.flatMap((x) => [STRINGS['NOTE.note.33'], x]);
			return n;
		}
		if (L === 'L3') {
			if (runLapse) return [STRINGS['NOTE.note.7'], STRINGS['NOTE.note.12']];
			if (cutFlow.labels.cellsDrawn) n.push(fill('NOTE.note.30', { CN: String(cutFlow.labels.CN) })[0]);
			if (whatIf) n.push(STRINGS['NOTE.note.33']);
			if (!n.length) n.push(STRINGS['NOTE.note.32']);
			return n;
		}
		// L4
		if (simRide.labels.trueDensity) {
			trueBloodShown = true;
			return [STRINGS['V.note.9']];
		}
		n.push(STRINGS['V.note.9']);
		if (META['NOTE.note.23']) n.push(fill('NOTE.note.23', { F: groupDigits(simRide.labels.Klabel) })[0]);
		n.push(STRINGS['V.note.5'], STRINGS['NOTE.note.25']);
		if (!lampNoteShown) {
			lampNoteShown = true;
			n.push(STRINGS['NOTE.note.1']);
		}
		return n;
	}
	let ecgNoteOn = false;
	function pushStrip() {
		if (!levels) return;
		const v = stripValues();
		if (!v) {
			stage.setStrip(null);
			return;
		}
		notes = noteList();
		stage.setStrip({ values: v, note: notes.length ? notes[notesTurn % notes.length] : '' });
	}
	// Notes take turns per page change, never on a timer (UI-48).
	stage.onShow(() => {
		notesTurn++;
		pushStrip();
	});

	// ── Calm (the session state): freeze the clocks ─────────────────────
	subscribeSessionState((s, prev) => {
		if (s.calm === prev.calm) return;
		calm = s.calm;
		driver.setFrozen(calm);
		lad.setFrozen(calm);
		cutFlow.setCalm(calm);
		if (!calm && calmDuringRide) {
			calmDuringRide = false;
			stage.setCalmLines(null);
		}
		pushStrip();
	});

	registerWarmObjects([root, pod.group, ageDial.group, replayDial.group, countdown.group]);
	// The logo (one upload at boot) is awaited by the warm-up.
	registerWarmWait(
		new Promise((resolve) => {
			const t = setInterval(() => {
				if (room.logoReady || performance.now() - t0 > 8000) {
					clearInterval(t);
					resolve();
				}
			}, 50);
		}),
		'Room_Logo',
	);

	// ── The API for the step scripts ─────────────────────────────────────
	/** One world fade to `to` ('L0'..'L4'); resolves true on arrival. A
	 *  press cause moves one level only (levels.js); the lesson jumps. */
	async function goTo(to, { cause = 'lesson', source = null, onSwap = null } = {}) {
		await whenWorldFadeIdle();
		if (levels.level === to && place === to) {
			if (onSwap) onSwap();
			return true;
		}
		pendingSwap = onSwap;
		for (let i = 0; i < 200 && !levels.ready && !getSessionState().calm; i++) await new Promise((r) => setTimeout(r, 25));
		const ok = await levels.goTo(to, source, { cause: cause === 'press' ? 'press' : 'lesson' });
		if (!ok && levels.level !== to) {
			// A refused press (lock-out) falls back to the lesson's own fade.
			const again = await levels.goTo(to, source, { cause: 'lesson' });
			return again;
		}
		return ok;
	}

	/** V0 -> V1: the body appears on the plinth under one world fade; the
	 *  heartbeat goes live at the model's heart (api-audio). */
	async function showBody() {
		if (bodyShown) return true;
		await whenWorldFadeIdle();
		const ok = await startWorldFade({
			onSwap: () => {
				bodyShown = true;
				place = levels.level;
				stage.setBodyLayout(BODY_LEVEL_IDS.has(place) || place === 'L3');
				room.bodyRoot.visible = BODY_LEVEL_IDS.has(levels.level);
				monitor.group.visible = true;
				setEcg(BODY_LEVEL_IDS.has(levels.level));
				pushStrip();
			},
		});
		enterAudioBody({ heart: true, level: AUDIO_LEVEL[levels.level] });
		return ok;
	}

	function setHeart(state, { animate = false } = {}) {
		const was = heartState;
		heartState = state;
		if (state === 'rest') {
			lad.setAge(15);
			lad.setState('open');
		} else if (state === 'today') {
			lad.setAge(65);
			lad.setState('open');
		} else if (state === 'stairs') {
			lad.setAge(65);
			lad.setState('open');
		} else if (state === 'blocked') {
			lad.setAge(65);
			lad.setState('blocked', { animate });
			whatIf = true;
		} else if (state === 'reopened') {
			lad.setState('reopened', { animate });
		} else throw new Error(`u02: unknown heart state "${state}"`);
		if (was === 'stairs' && state !== 'stairs') {
			driver.setStairs(false);
			setAudioStairs(false);
		}
		if (monitor.setEcgState) monitor.setEcgState(state === 'blocked' ? 'raisedST' : 'normal', { immediate: !animate });
		if (state === 'reopened') setEcg(false);
		else if (BODY_LEVEL_IDS.has(place) && bodyShown) setEcg(true);
		const overlay = state === 'blocked' && (place === 'L2' || place === 'L1');
		legend.setRows(overlay ? ['enough', 'short'] : []);
		if (overlay) placeLegend();
		legend.show(overlay);
		pushStrip();
	}
	/** The stairs (V4-06): heart, sound and trace to 100 per minute and back
	 *  on the one driver (F-188); resolves when the rate is back at rest. */
	function stairs() {
		heartState = 'stairs';
		driver.setStairs(true);
		setAudioStairs(true);
		pushStrip();
		return driver.rampBeats();
	}
	function stairsBack() {
		driver.setStairs(false);
		setAudioStairs(false);
	}

	const world = {
		root,
		room,
		body,
		levels,
		driver,
		lad,
		flow,
		ecgSource,
		get place() {
			return place;
		},
		get bodyShown() {
			return bodyShown;
		},
		get mag() {
			return place === 'room' ? null : levels.mag;
		},
		/** «Өсгөлт {M}×» of the level in view (V.cap.1; bio ruling 4). */
		magCaption() {
			if (place === 'room') return null;
			const m = BODY_LEVEL_IDS.has(place) ? sig2(room.solved.levels[place].factor) : place === 'L4' ? simRide.labels.magnificationLabel : CUTAWAY.magnification;
			return fill('V.cap.1', { MAG: num(m) })[0];
		},
		/** {MMAG} of the cutaway rows (V4-04.cap.1, V6-01.cap.1). */
		cutawayMag: () => num(CUTAWAY.magnification),
		goTo,
		showBody,
		offer(ids, opts) {
			const coreIds = ids.filter((id) => id !== 'Model_Heart_Patient_L2');
			room.offer(coreIds, opts);
			heartL2.plane.visible = ids.includes('Model_Heart_Patient_L2');
		},
		setRing: (id, on) => room.setRing(id, on),
		/** "Look" by: the ready flag the targets wait for (lock-out over). */
		get ready() {
			return levels.ready;
		},
		setHeart,
		get heartState() {
			return heartState;
		},
		stairs,
		stairsBack,
		get stairsRate() {
			return Math.round(60 / driver.state.period);
		},
		setWhatIf(on) {
			whatIf = !!on;
			pushStrip();
		},
		/** V.note.11 (the trace) on the strip from V1-02 on (SCENES V.4). */
		setEcgNote(on) {
			ecgNoteOn = !!on;
			pushStrip();
		},
		pushStrip,
		cut: {
			/** V6-01 / V6-02: the tools' runs are shortened («Товчилсон»). */
			setShortened(on) {
				stentRun = !!on;
				pushStrip();
			},
			setState: (name) => setCut(name),
			get state() {
				return cutName;
			},
			ageDial,
			replayDial,
			ages: runs.ages,
			runSeconds: runs.runSeconds,
			/** Dial at the mark of `age` (no run; the skip path and the entry). */
			setAge(age) {
				const i = runs.ages.indexOf(age);
				if (i < 0) throw new Error(`u02: age ${age} is not a dial mark`);
				ageDial.setLimit(i);
				ageDial.set(i);
				cutaway.setAge(age);
				cutFlow.setAge(age);
				setCut(AGE_STATE[age]);
				lad.setAge(age);
			},
			/** {MO} of the run that ends at `age` (S-10): years x 12 / seconds. */
			monthsPerSecond(toAge) {
				const i = runs.ages.indexOf(toAge);
				if (i <= 0) return null;
				return Math.round(((runs.ages[i] - runs.ages[i - 1]) * 12) / runs.runSeconds[i - 1]);
			},
			flowReturn() {
				cutFlow.flowReturn();
				returnModelFlow();
			},
		},
		ride: {
			get controller() {
				return ride;
			},
			sim: simRide,
			/** Ride n's still START pose comes with the next fade into L4. */
			setNumber(n) {
				rideN = n;
			},
			get canStart() {
				return ride.canStart;
			},
			get state() {
				return ride.state;
			},
			get form() {
				return ride.form;
			},
			/** «Явах» (UI-145): the cue and the motion, or one fade (the gate). */
			start(source) {
				const ok = ride.start(source);
				if (ok && ride.form === 'motion') startRideAudio(ride.profile, rideSpeedFactor);
				return ok;
			},
			/** «Цонхоор харах»: the still alternative, ONE world fade to the
			 *  arrival (the controller's skip path from a still pose). */
			window() {
				return ride.skip();
			},
			skip() {
				const moving = ride.moving;
				const ok = ride.skip();
				if (moving) stopRideAudio({ fade: 0.5 });
				return ok;
			},
			setTrueDensity(on) {
				const ok = simRide.setTrueDensity(on);
				pushStrip();
				return ok;
			},
			get trueDensity() {
				return simRide.labels.trueDensity;
			},
			setAsCell: (on) => setRideAsCell(on),
			settings: () => getRideSettings(),
		},
		update(delta) {
			getMonitorReading(reading);
			driver.update(delta, reading);
			HEART_PHASE.value.copy(driver.uniforms.uHeartPhase.value);
			lad.update(delta);
			body.syncLad();
			if (heartState === 'blocked' && monitor.setEcgStLevel) monitor.setEcgStLevel(lad.stLevel);
			if (room.bodyRoot.visible) flow.update(delta, driver.state);
			room.update(delta);
			if (cutRoot.visible) cutFlow.update(delta);
			// The dials run their lock-outs (and unlock) wherever they are shown.
			ageDial.update(delta);
			replayDial.update(delta);
			const now = performance.now() / 1000;
			ageDial.tick(now);
			replayDial.tick(now);
			ride.update(delta);
			const showCount = place === 'L4' && ride.form === 'motion' && (ride.state === 'cue' || ride.state === 'motion');
			if (countdown.group.visible !== showCount) countdown.group.visible = showCount;
			if (showCount) countdown.set(ride.cueProgress, true);
		},
		report() {
			return {
				buildMs,
				place,
				level: levels.status(),
				lastLevel,
				bodyShown,
				heartState,
				whatIf,
				stairsRate: Math.round(60 / driver.state.period),
				lad: { age: lad.state.age, name: lad.state.name, narrowing: +lad.state.narrowing.toFixed(3), plug: +lad.state.plug.toFixed(2), stLevel: +lad.stLevel.toFixed(2), timeMode: lad.labels.timeMode },
				ecg: { on: ecgOn, note: ecgNoteOn, status: monitor.status ? monitor.status() : null },
				room: room.status(),
				heartL2: heartL2.rect,
				flow: flow.report(),
				cutaway: { state: cutName, age: ageDial.index, limit: ageDial.limit, locked: ageDial.locked, running: ageDial.running, runLog: ageDial.runClock ? ageDial.runClock.log.slice(-6) : null, dialLog: (ageDial.log || []).slice(-6), runLapse, cellsDrawn: cutFlow.labels.cellsDrawn, ages: runs.ages },
				ride: { ...ride.status(), ledger: getRideLedger(), settings: getRideSettings(), events: rideEvents.slice(-12), labels: { M: simRide.labels.magnificationLabel, K: simRide.labels.Klabel, N: simRide.labels.Nlabel, trueDensity: simRide.labels.trueDensity } },
				strip: stage.stripContent,
				notes,
				trueBloodShown,
				events: events.slice(-30),
				fade: { world: WORLD_MIX_UNIFORMS.uWorldFade.value, glass: WORLD_MIX_UNIFORMS.uCalmGlass.value, running: isWorldFadeRunning() },
				bodyLevels: Object.keys(BODY_LEVELS),
				adultRideTest,
			};
		},
	};
	const buildMs = Math.round(performance.now() - t0);
	pushStrip();
	return world;
}
