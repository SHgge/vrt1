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
 * the in-body heart, L3 the lengthwise section (M 145), L3W its WALL
 * CLOSE-UP (D-052, M 3,000: src/bio/wall-closeup.js with the sim's
 * particles src/sim/wall-ldl.js; W4's first stretch, a sub-level of L3 in
 * src/core/levels.js), L4 the ride (about 310,000x).
 *
 *   const w = await createU02World({ scene, stage, interactions, cockpit, camera, renderer, route, search });
 *   w.goTo('L2', { cause })   one world fade (any level; 'press' = one level)
 *   w.showBody()              V0 -> V1: the body appears on the plinth (one fade)
 *   w.offer(ids)              level targets offered (select -> stage event)
 *   w.setHeart(state)         'rest' | 'today' | 'stairs' | 'blocked' | 'reopened'
 *   w.setInfarctShown()       after V5-05.fbr.4: V.note.16 may join the strip
 *   w.setClotNamed()          hands=1: after PLAT.fbr.4, NOTE.note.21 may join H7's strip
 *   w.cut.*                   the cutaway's states and dials
 *   w.approachTo('body'|'heart'|'lad', { seconds })   T-009 (D-047): the
 *                             eased glide of the body world (both ways)
 *                             + the level's fade at its end; `w.goTo`
 *                             between body levels glides too (motion form)
 *   w.cut.holdAge / holdClot / holdTool, w.cut.lever   the hold lever (V3.1)
 *   w.cut.closeUp.enter() / .hold() / .leave()   D-052: the fade into the
 *                             wall close-up at 15, its own age hold (the
 *                             lever), the fade back to the section
 *   w.ride.*                  ride n: enter / start(source, { lengthS,
 *                             endFade }) / whenEnded / window / true density
 *   w.hands                   ONLY with `hands=1` (D-056; UI_RULES J.23,
 *                             J.24; one lazy chunk): { on: true, layer,
 *                             heart: slice A "the heart in your hands"
 *                             (src/core/hands-heart.js: enter / leave /
 *                             skip / status and the flags taken, shut,
 *                             fell, released, done), onboard() ->
 *                             Promise (the ball and the ring), onboarded,
 *                             clearOnboard(), status(), rescue, twin, and
 *                             (T-012) white (H5 at L3W), time (H6 at L3),
 *                             platelets (H7 at L3), (T-013) bench (H9 at
 *                             L3), release (H4 at L3W), ride (H2 at L4):
 *                             see the contracts in
 *                             src/core/hands-world.js }; events { type:
 *                             'hands', what, ... }. Else { on: false }
 *   w.update(delta), w.report()
 */
import * as THREE from 'three';

import { APPROACH_MOTION_APPROVED, createApproach, parseApproachPreset } from '../core/approach.js';
import { STATES as BIO_STATES, CUTAWAY, CUTAWAY_LAYOUT, SECTION_PIECE, createCutawayCellMaterials, createCutawayModel, cutawaySection } from '../bio/cutaway.js';
import { BODY, BODY_UI, FAR_UI, FLOOR_POOL, MOOD, SECTION_V31, WALL_CU, ZOOM, rideMagnification, sectionUi } from '../core/u02-layout.js';
import { BODY_LEVELS, createBody } from '../bio/body.js';
import { LEGEND, faceEye, roomPoint } from '../core/room-layout.js';
import { LEVEL_ENVIRONMENT, applyEnvironment } from '../render/environment.js';
import { MARK_COLORS, hitPlane, markMaterial, markMesh, ringGeometry } from '../core/room-marks.js';
import { META, STRINGS, fill, groupDigits } from '../lesson/strings.js';
import { ROUTE_V_RIDE_S, applyRidePreset, computeRideProfile, createRideController, getRideLedger, getRideSettings, parseRideMotionTest, parseRidePreset, routeVMotionPreview, setRideAsCell } from '../core/ride.js';
import { SECTION_MAGNIFICATION, SECTION_SCALE } from '../sim/params-v31.js';
import { WALL_CENTRE_Y, WALL_MAGNIFICATION, createCloseupWhiteCell, createWallCloseUp } from '../bio/wall-closeup.js';
import { WALL_LDL, createWallCloseUpLdl } from '../sim/wall-ldl.js';
import { WORLD_MIX_UNIFORMS, addWorldFadeGuard, isWorldFadeRunning, startWorldFade, whenWorldFadeIdle } from '../core/fade.js';
import { applyRoomStockLights, setBioLightPreset } from '../bio/lighting.js';
import { blockModelFlow, enterAudioBody, getMonitorReading, playCue, returnModelFlow, setLevel as setAudioLevel, setStairs as setAudioStairs, setBodyAnchor, setModelAnchor, setModelFlow, setMonitorAnchor, startLapse, startRide as startRideAudio, stopRide as stopRideAudio } from '../audio/engine.js';
import { createAgeDial, createReplayDial } from '../core/time-dials.js';
import { createEndPanel, createPausePanel } from '../ui/v4-panels.js';
import { createHold, createSectionStory } from '../sim/section-v31.js';
import { createLadStory, levelLabels } from '../sim/body-u02.js';
import { createLeukoRuffleTexture, createPlateletGeometry } from '../bio/small-cells.js';
import { createRide, rideProfileInputs, rideSpeedFactor, rideV31 } from '../sim/ride.js';
import { getSessionState, subscribeSessionState } from '../core/session-state.js';
import { lapseValue, magValue, replayValue, scaleValue, thinValue, twoFigures } from './strip-values.js';
import { registerWarmObjects, registerWarmWait } from '../render/warmup.js';
import { AGE_SCHEDULE_U01 } from '../sim/params.js';
import { HEART_PHASE } from '../bio/heart-model.js';
import { REPLAY } from '../sim/clot.js';
import { createBodyFlow } from '../bio/body-flow.js';
import { createCardiacDriver } from '../sim/cardiac.js';
import { createCloseupWhite } from '../sim/closeup-white.js';
import { createCountdownMark } from '../core/countdown-mark.js';
import { createCutawayFlow } from '../sim/cutaway.js';
import { createHandle } from '../core/handle.js';
import { createHoldLever } from '../core/hold-lever.js';
import { createLdlEntry } from '../sim/ldl-entry.js';
import { createLevelController } from '../core/levels.js';
import { createPodHull } from '../bio/pod.js';
import { createRideWall } from '../bio/wall.js';
import { createRoomLegend } from '../core/room-legend.js';
import { createTestMark } from '../core/countdown-mark.js';
import { createU02Room } from '../core/u02-room.js';
import { handsFromLocation } from '../core/xr.js';
import { placeOnShell } from '../core/layout.js';
import { podCockpitParts } from '../core/cockpit.js';
import { routeUi } from './stage.js';

// V4 (D-054): the stage builds route V's pause handle, pause panel and END
// panel from this chunk (src/scenes/stage.js `routeUi`; boot-u02 only).
Object.assign(routeUi, { createBar: createHandle, createPausePanel, createEndPanel });

const DEG = Math.PI / 180;
const EYE_Y = 1.2;
const BODY_LEVEL_IDS = new Set(['L0', 'L1', 'L2']);
/** Audio level numbers (src/audio setLevel). */
const AUDIO_LEVEL = Object.freeze({ L0: 0, L1: 1, L2: 2, L3: 3, L3W: 3, L4: 4 });
/** The places that stand above the L3 UI band (the section and its wall
 *  close-up, D-052): body layout, section UI. */
const SECTION_PLACES = new Set(['L3', 'L3W']);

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
	// V4 mood (D-054 (4), V4-DESIGN-SPEC 4.2): the student's floor disc lighter
	// on route V (its own material; the pod's sill keeps the graphite).
	const floorDisc = cockpit.getObjectByName('Cockpit_Floor');
	if (floorDisc) {
		floorDisc.material = floorDisc.material.clone();
		floorDisc.material.color.setHex(MOOD.floorDisc);
	}
	// T-009 (D-047 (3), DC-061: "it felt enclosing"): the console ring (sill
	// and rim) and the lamp under the (hidden) hoop are drawn only in the
	// ride (L4, with the pod, switched in the same covered swap); at L0-L3
	// the still near frame is the UI layer and the student's own floor disc
	// (`Cockpit_Floor`, on the tracked floor), with the room's floor pool at L0.
	// V4 (D-054 (3), V4-DESIGN-SPEC 3.2; UI_RULES J.22 ruling 4): the pod is
	// the panorama (art's default); it brings its own level sill, so the
	// console ring and the lamp stay hidden with it (src/core/cockpit.js
	// podCockpitParts). DC-UI-55 (adults) compares it with the fallbacks:
	// `podform=window|classic` in dev builds only (never in build:prod).
	const podQuery = new URLSearchParams(search || (typeof location !== 'undefined' ? location.search : ''));
	const podForm = __DEV__ && ['window', 'classic'].includes(podQuery.get('podform')) ? podQuery.get('podform') : 'panorama';
	const pod = createPodHull({ podForm });
	pod.group.visible = false;
	cockpit.add(pod.group);
	const allPodParts = ['Cockpit_Console', 'Cockpit_Lamp'].map((n) => cockpit.getObjectByName(n)).filter(Boolean);
	const podParts = podCockpitParts(cockpit, pod.group.userData.podForm);
	const showPodParts = (on) => {
		for (const o of allPodParts) o.visible = on && podParts.includes(o);
	};
	showPodParts(false);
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
	/** V4: the END state of W9-W11 is in force (`world.end`). */
	let endOn = false;
	let roomReadyExtra = () => true;
	/** T-009 (D-047): a glide of the approach runs (src/core/approach.js). */
	let gliding = false;
	const room = createU02Room({
		interactions,
		cockpit,
		badgeParent: ui,
		body: body.group,
		heart: heartRows,
		isReady: () => !!levels && levels.ready && !gliding && roomReadyExtra(),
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
	// The way-out rings follow the read-out side (mirrored with the hand).
	stage.addSlotObject({ place: (sd) => room.setRingOutSide(sd) }, 'readout');

	// ── The approach (T-009, D-047 (1), (4); src/core/approach.js) ──────
	// Sample points of the moving world for the flow measure (body frame):
	// a 3 x 3 x 3 grid over the body's box, the floor pool's rim and the
	// logo; converted from the seat frame at L0 (factor 1).
	const approachSamples = (() => {
		const L0 = room.solved.levels.L0;
		room.root.updateMatrixWorld(true);
		const box = new THREE.Box3().setFromObject(body.group);
		const pts = [];
		for (let i = 0; i < 3; i++)
			for (let j = 0; j < 3; j++)
				for (let k = 0; k < 3; k++) pts.push(box.min.x + ((box.max.x - box.min.x) * i) / 2, box.min.y + ((box.max.y - box.min.y) * j) / 2, box.min.z + ((box.max.z - box.min.z) * k) / 2);
		for (let a = 0; a < 8; a++) pts.push(FLOOR_POOL.radiusM * Math.sin((a * Math.PI) / 4), 0, -BODY.D + FLOOR_POOL.radiusM * Math.cos((a * Math.PI) / 4));
		const logo = room.logo.getWorldPosition(new THREE.Vector3());
		pts.push(logo.x, logo.y, logo.z);
		const out = new Float32Array(pts.length);
		for (let i = 0; i < pts.length; i += 3) {
			out[i] = pts[i] - L0.position[0];
			out[i + 1] = pts[i + 1] - L0.position[1];
			out[i + 2] = pts[i + 2] - L0.position[2];
		}
		return out;
	})();
	const approachHead = new THREE.Vector3();
	const approach = createApproach({
		apply: (f, x, y, z) => room.applyGlide(f, x, y, z),
		heartCentre: heartRows.centre,
		samples: approachSamples,
		getHead: () => {
			const cam = renderer && renderer.xr && renderer.xr.isPresenting ? renderer.xr.getCamera() : camera;
			return cam.getWorldPosition(approachHead);
		},
		onEvent: (e) => logEvent(`approach:${e.type}${e.ended ? `:${e.ended}` : ''}${e.seconds ? ` ${e.seconds}s` : ''}`),
	});
	addWorldFadeGuard(() => !approach.moving);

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
	/** Who wants the plate: the heart state's own overlay (L1 / L2) and,
	 *  with hands=1, the pinch's overlay on the copy in the hand (bio build
	 *  review 2026-12-12 defect 5). It stands while EITHER overlay does, so
	 *  neither can take the other's legend away (K.3.6: never the base alone). */
	const legendWant = { state: false, pinch: false };
	function showLegend() {
		const on = legendWant.state || legendWant.pinch;
		legend.setRows(on ? ['enough', 'short'] : []);
		if (on) placeLegend();
		legend.show(on);
	}
	/** A level's own swap takes the heart state's legend away (it comes back
	 *  with the next `setHeart`); `all`: the pinch's too (a place without the
	 *  body's heart, where slice A cannot stand). */
	function dropLegend(all = false) {
		legendWant.state = false;
		if (all) legendWant.pinch = false;
		showLegend();
	}

	// ── The cutaway at 40x (L3) ─────────────────────────────────────────
	const cutRoot = new THREE.Group();
	cutRoot.name = 'U02_CutawayWorld';
	root.add(cutRoot);
	// T-009 (V3.1, bio F-185 round 8 (l)): the lengthwise SECTION is the same
	// model drawn SECTION_SCALE times larger (src/sim/params-v31.js, one
	// constant, never typed: «{M}×» = 40 x SECTION_SCALE): the art's `layout:
	// 'v31'` scales it (and hides the ring). xr places it by SECTION_V31
	// (D-049 / D-051, J.20 rulings 11-12): `sectionScale` is a pivot AT the
	// cut face's centre (SLANT distance R from E, elevation `elev`; nearer
	// than the 1.70 m UI layer, which stands wholly BELOW it at L3), pitched
	// so the face's normal lies on the line to E, plus `tilt`; `cutRoot`
	// turns it about E's vertical (levels L3 enter). The model hangs under
	// the pivot by its face-centre offset (the art's own placement is
	// overridden; same scale).
	const cutaway = createCutawayModel({ layout: 'v31', scale: SECTION_SCALE, ring: false });
	const sectionScale = new THREE.Group();
	sectionScale.name = 'U02_SectionScale';
	sectionScale.add(cutaway.group);
	cutRoot.add(sectionScale);
	{
		const s = SECTION_SCALE;
		const V = SECTION_V31;
		sectionScale.position.set(0, 1.2 + V.R * Math.sin(V.elev * DEG), -V.R * Math.cos(V.elev * DEG));
		// Positive x-rotation turns the face's normal (+z) down towards E;
		// `tilt` (art V.12.4) turns its top further towards the student, so
		// the section is seen that many degrees from above.
		sectionScale.rotation.set(V.pitch ? (V.elev + V.tilt) * DEG : 0, 0, 0);
		cutaway.group.scale.setScalar(s);
		cutaway.group.rotation.set(0, 0, 0);
		cutaway.group.position.set(0, -CUTAWAY_LAYOUT.faceCentreLocalY * s, 0);
	}
	const ruffle = createLeukoRuffleTexture();
	const cutFlow = createCutawayFlow({
		ruffle,
		cellMaterials: createCutawayCellMaterials({ ruffle }),
		art: { section: cutawaySection, states: BIO_STATES },
		scale: SECTION_SCALE,
		// D-051: the cells run and fade at the faces of the shorter piece.
		ends: [SECTION_PIECE.xMin, SECTION_PIECE.xMax],
	});
	cutaway.anchors.frame.add(cutFlow.group);
	// The sim's model frame has the lumen axis at y = 0 (the art's section
	// coordinates, cutawaySection: lumen top at +r0); `Model_Frame` sits at
	// the cut-face centre, faceCentreLocalY (2.75 cm) below that axis. Undo
	// that offset so the cells, the clot's cells and the particles of D-051
	// lie in the drawn channel and wall (they sat 2.75 cm low: T-009 D-051).
	cutFlow.group.position.y = -CUTAWAY_LAYOUT.faceCentreLocalY;
	cutRoot.visible = false;
	// D-051 (J.20 ruling 12): the L2 <-> L3 direction anchor, the middle of
	// the deposit at the throat (lumen floor .. inner elastic sheet) in the
	// model's live state (the art's twin of the section); at a level change
	// only, never per frame.
	const plaqueSec = {};
	const plaqueAt = new THREE.Vector3();
	function plaqueAnchor() {
		cutawaySection(CUTAWAY.throat, cutaway.params, plaqueSec);
		plaqueAt.set(CUTAWAY.throat, (plaqueSec.yl - plaqueSec.r + plaqueSec.yc - plaqueSec.R) / 2, 0);
		cutaway.group.updateWorldMatrix(true, false);
		return cutaway.group.localToWorld(plaqueAt);
	}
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
	// T-009 step 3 (lesson glue, V3.1 W4 / W5 / W7): the sim's section story
	// drives the section from the HOLD progress (src/sim/section-v31.js):
	// the age, the tear, the live clot with its own caught cells, the
	// wire / balloon / stent and the flow back; it pushes the art's numbers
	// (onArt -> cutaway.setParams). From the tear on (`storyDriven`) the
	// named cutaway states are no longer seeked: the story's numbers stand.
	const story = createSectionStory(cutFlow, {
		materials: createCutawayCellMaterials({ ruffle }),
		onArt: (p) => cutaway.setParams(p),
		demo,
	});
	const storyDriven = () => story.tear > 0;
	// D-051 (2): cholesterol-carrying particles (drawn enlarged, NOTE.note.5)
	// cross the unbroken lining and stay in the wall during the age hold;
	// their places follow the model's age only (src/sim/ldl-entry.js).
	const ldl = createLdlEntry(cutFlow, { distance: SECTION_V31.R });
	let ldlInView = false;

	// ── The wall close-up (L3W; T-009 D-052, UI_RULES J.20 ruling 13) ────
	// One more magnification step into the section's inner wall at the
	// plaque site (art: src/bio/wall-closeup.js, M = WALL_MAGNIFICATION;
	// sim: src/sim/wall-ldl.js, the particles crossing THROUGH the lining
	// cells). Placed by WALL_CU (src/core/u02-layout.js): the art's visual
	// centre (WALL_CENTRE_Y under the lining) at slant R from E, elevation
	// `elev`, pitched to E plus `tilt`, turned `yaw` about E's vertical.
	// Hidden except at L3W; switched only in the level fade's covered swap.
	const wallRoot = new THREE.Group();
	wallRoot.name = 'U02_WallCloseUpWorld';
	root.add(wallRoot);
	const wallCu = createWallCloseUp({ age: 15 });
	const wallPivot = new THREE.Group();
	wallPivot.name = 'U02_WallCloseUpPivot';
	wallPivot.add(wallCu.group);
	wallRoot.add(wallPivot);
	{
		const P = WALL_CU;
		wallPivot.position.set(0, EYE_Y + P.R * Math.sin(P.elev * DEG), -P.R * Math.cos(P.elev * DEG));
		wallPivot.rotation.set((P.elev + P.tilt) * DEG, 0, 0);
		wallCu.group.position.set(0, -WALL_CENTRE_Y, 0);
		wallRoot.rotation.y = -P.yaw * DEG;
	}
	wallRoot.visible = false;
	const wallLdl = createWallCloseUpLdl(wallCu, { distance: WALL_CU.R });
	// Drawn once at boot (hidden root): the warm-up meets the particles'
	// instance buffer with a count, not an empty mesh.
	wallLdl.update(15, true);

	// ── V4 step 3: the white cell in the close-up (W4-03; art
	// createCloseupWhiteCell, sim createCloseupWhite; bio 2026-12-11 v4-script
	// defect 18: it rolls only along the lining AT the patch, V.note.4 on the
	// strip while it rolls, waits and enters). Drawn only at L3W (a child of
	// the close-up); posed by the sim on a change only; Calm stops it.
	const whiteCell = createCloseupWhiteCell(wallCu);
	const white = createCloseupWhite(wallCu, { cell: whiteCell, onState: (name) => whiteState(name) });
	/** A press that came while it still rolled: done when it stops. */
	let whitePending = false;
	const whiteSeen = { log: [], presses: 0 };
	const WHITE_PINNED = new Set(['ROLLING', 'ARRESTED', 'ENTERING']);
	function whiteState(name) {
		logEvent(`white:${name}`);
		whiteSeen.log.push({ state: name, place, t: Math.round(performance.now()) / 1000 });
		if (whiteSeen.log.length > 12) whiteSeen.log.shift();
		v4Ring('Cell_White_Closeup');
		pushStrip();
		stage.emit({ type: 'closeup', what: 'white', state: name });
	}
	/** Inside the wall and staying (art's pose in the close-up frame, read
	 *  after the sim's write): its centre under the lining's underside and
	 *  above the elastic sheet at the close-up's age. */
	const whiteLay = {};
	function whiteInWall() {
		const P = white.pose;
		wallCu.layers(wallHold ? wallHold.value : WALL_LDL.holdTo, whiteLay);
		return { cy: Math.round(P.cy * 1e4) / 1e4, liningBottomY: wallCu.zones.lining.bottomY, ielY: Math.round(whiteLay.ielY * 1e4) / 1e4, t: P.t, engulf: P.engulf, inside: P.t >= 1 && P.cy < wallCu.zones.lining.bottomY && P.cy > whiteLay.ielY };
	}

	// ── V4 step 1: the lining state at the patch (W4-01; bio 2026-12-11
	// v4-script defect 1, FACTS F-035 dated clause): the press brings up
	// ONLY the art's «Загвар» marks on the patch's cells (eased over
	// LINING.easeS) and, in the sim, the share of particles held at the
	// patch (set at once: nothing drawn at 15 depends on it; the hold
	// 15 -> 25 then holds more there). No cell changes shape. Calm view: the
	// ease stops where it is. `hint` lifts the patch's cells before the press
	// (W4-01.h1.1); a hover on the site lifts them too. Until the first call
	// the sim keeps its default (1) and the art shows no marks.
	const LINING = Object.freeze({ easeS: 1.5, hintS: 0.3, steps: 45 });
	const lining = { target: 0, value: 0, hint: 0, hintShown: 0, calls: 0, log: [], reachedAt: null };
	const clamp01 = (x) => Math.min(1, Math.max(0, +x || 0));
	function writeLining() {
		const q = Math.round(lining.value * LINING.steps) / LINING.steps;
		wallCu.setLining(q, q > 0 ? 0 : Math.round(lining.hintShown * 20) / 20);
	}
	function setLining(s, hint = 0, { instant = false } = {}) {
		lining.target = clamp01(s);
		lining.hint = clamp01(hint);
		lining.calls++;
		wallLdl.setLiningState(lining.target);
		ldl.setLiningState(lining.target);
		if (instant || !wallOn) {
			lining.value = lining.target;
			lining.hintShown = lining.target > 0 ? 0 : lining.hint;
		}
		if (lining.value === lining.target && lining.reachedAt === null && lining.target > 0) lining.reachedAt = performance.now() / 1000;
		if (lining.target !== lining.value) lining.reachedAt = null;
		lining.log.push({ s: lining.target, hint: lining.hint, instant: !!instant, place, age: wallHold ? Math.round(wallHold.value * 100) / 100 : null, t: Math.round(performance.now()) / 1000 });
		if (lining.log.length > 8) lining.log.shift();
		writeLining();
		return lining.target;
	}
	function updateLining(delta) {
		if (calm) return;
		const want = lining.target > 0 || lining.value > 0 ? 0 : Math.max(lining.hint, v4Hover.Closeup_Lining_Site ? 1 : 0);
		let moved = false;
		if (lining.value !== lining.target) {
			const k = delta / LINING.easeS;
			lining.value = lining.value < lining.target ? Math.min(lining.target, lining.value + k) : Math.max(lining.target, lining.value - k);
			moved = true;
			if (lining.value === lining.target) {
				lining.reachedAt = performance.now() / 1000;
				stage.emit({ type: 'closeup', what: 'lining', value: lining.value });
			}
		}
		if (lining.hintShown !== want) {
			const k = delta / LINING.hintS;
			lining.hintShown = lining.hintShown < want ? Math.min(want, lining.hintShown + k) : Math.max(want, lining.hintShown - k);
			moved = true;
		}
		if (moved) writeLining();
	}

	// ── V4 world targets (V4-TEACHER-PLAN 2.2; UI_RULES J.21 ruling 9 as
	// re-ruled by J.22): `Closeup_Lining_Site` the patch on the lining
	// (W4-01, L3W: a hit plane on the patch's own box; its press also sets
	// the lining state 1), `Cell_White_Closeup` the white cell (W4-03, L3W:
	// an invisible 4.5-degree proxy facing E that follows the cell, usable
	// while it rolls (the press waits for its stop) or waits; its press
	// starts its entry), `Section_Streak` the yellow streak (A-lite, L3: a
	// 4.5-degree proxy at the deposit's middle at the throat, facing E).
	// The two small ones carry a locator ring (dim; Lagoon on hover).
	// Offered by world.offer(ids); a press emits { type: 'select', id, level }.
	const V4_TARGET_DEG = 4.5;
	const v4Targets = {};
	const v4Rings = {};
	const v4Hover = {};
	const ringDim = markMaterial(MARK_COLORS.dim);
	const ringLit = markMaterial(MARK_COLORS.cyan);
	for (const m of [ringDim, ringLit]) {
		// a locator in front of the slab's cut face: never hidden by it
		m.depthTest = false;
		m.name = 'U02_V4TargetRingMaterial';
	}
	const v4Target = (id, parent, w, h, level, { usable = null, onPress = null, ringDist = 0, name = id } = {}) => {
		const plane = hitPlane(w, h, name);
		plane.visible = false;
		parent.add(plane);
		if (ringDist > 0) {
			const ring = markMesh(ringGeometry(V4_TARGET_DEG, 0.2, ringDist), ringDim, `${id}_Ring`);
			ring.visible = false;
			plane.add(ring);
			v4Rings[id] = ring;
		}
		interactions.registerTarget({
			id,
			mesh: plane,
			throughPanels: true,
			// hands=1, T-013: none of the close-up's own targets while H4 stands there.
			enabled: () => plane.visible && levels && levels.ready && levels.level === level && !getSessionState().calm && (!usable || usable()) && !(level === 'L3W' && handsApi.on && handsApi.wallBusy),
			onHover: (on) => {
				v4Hover[id] = !!on;
				v4Ring(id);
			},
			onPress: () => {
				playCue('SND-UI-PRESS');
				if (onPress) onPress();
				stage.emit({ type: 'select', id, level, action: true });
			},
		});
		v4Targets[id] = plane;
		return plane;
	};
	function v4Ring(id) {
		const ring = v4Rings[id];
		if (!ring) return;
		const plane = v4Targets[id];
		const hover = !!v4Hover[id];
		const show = plane.visible && (id !== 'Cell_White_Closeup' || (!handWhiteOn() && (white.state.name === 'ARRESTED' || (hover && white.state.name === 'ROLLING'))));
		ring.visible = show;
		ring.material = hover ? ringLit : ringDim;
	}
	const eyeAt = new THREE.Vector3(0, EYE_Y, 0);
	const v4Scratch = new THREE.Vector3();
	/** Metres across that subtend `deg` at `dist`. */
	const spanAt = (deg, dist) => 2 * dist * Math.tan((deg / 2) * DEG);
	{
		const Z = wallCu.zones;
		const P = Z.patch;
		// the patch's own box on the lining (its front part ends at the front edge, z 0)
		const zBack = P.cz - P.rz;
		const zFront = Math.min(0, P.cz + P.rz);
		const site = v4Target('Closeup_Lining_Site', wallCu.group, 2 * P.rx, zFront - zBack, 'L3W', { onPress: () => setLining(1) });
		site.rotation.x = -Math.PI / 2;
		site.position.set(P.cx, Z.lining.nucleusTopY, (zBack + zFront) / 2);
		// the white cell's proxy: 4.5 degrees at its stop's distance from E
		wallRoot.updateWorldMatrix(true, true);
		const stopAt = wallCu.group.localToWorld(v4Scratch.set(white.at.x, white.radius, white.at.z));
		const dW = stopAt.distanceTo(eyeAt);
		const sW = spanAt(V4_TARGET_DEG, dW);
		v4Target('Cell_White_Closeup', wallCu.group, sW, sW, 'L3W', {
			name: 'Cell_White_Closeup_Hit',
			ringDist: dW,
			usable: () => !handWhiteOn() && !whitePending && (white.state.name === 'ROLLING' || white.state.name === 'ARRESTED'),
			onPress: () => whitePress(),
		});
		const sS = spanAt(V4_TARGET_DEG, SECTION_V31.R);
		v4Target('Section_Streak', cutRoot, sS, sS, 'L3', { ringDist: SECTION_V31.R });
	}
	/** The white cell's proxy on the cell (close-up frame), facing E; only
	 *  on a change of its pose. */
	const whiteAt = { x: NaN, y: NaN, z: NaN };
	function placeWhiteTarget(force = false) {
		const plane = v4Targets.Cell_White_Closeup;
		const P = white.pose;
		if (!force && P.x === whiteAt.x && P.cy === whiteAt.y && P.z === whiteAt.z) return;
		whiteAt.x = P.x;
		whiteAt.y = P.cy;
		whiteAt.z = P.z;
		plane.position.set(P.x, P.cy, P.z);
		plane.lookAt(eyeAt);
	}
	/** The streak's proxy at the deposit's middle at the throat (the age in
	 *  force), facing E: at every L3 entry and on its offer. */
	function placeStreakTarget() {
		const plane = v4Targets.Section_Streak;
		cutRoot.updateWorldMatrix(true, false);
		plane.position.copy(cutRoot.worldToLocal(plaqueAnchor().clone()));
		plane.lookAt(eyeAt);
	}
	function whitePress() {
		const n = white.state.name;
		if (n === 'ROLLING') {
			whitePending = true;
			whiteSeen.presses++;
			return true;
		}
		if (n !== 'ARRESTED') return false;
		whiteSeen.presses++;
		return white.press();
	}
	function v4Show(id, on) {
		const plane = v4Targets[id];
		plane.visible = on;
		if (on && id === 'Section_Streak') placeStreakTarget();
		if (on && id === 'Cell_White_Closeup') placeWhiteTarget(true);
		if (!on) v4Hover[id] = false;
		v4Ring(id);
	}
	/**
	 * The close-up's own age timeline (the lever's hold; src/sim createHold):
	 * 15 -> `to` at the sim's WALL_LDL.holdYearsPerSecond, cut into equal
	 * stretches of at most WALL_CU.maxStretchS held (UI-67, UI-173): main and
	 * short 15 -> 25 in three stretches (one crossing 1.6 s on screen); demo
	 * one stretch of 5 s (15 -> 18.75), the demo's section hold goes on from
	 * there. {MO} of «Секундэд {MO} сар» from each stretch's own years and
	 * seconds (S-10; F-153 (j)); the same one age clock as the section.
	 */
	const wallPlan = (() => {
		const rate = WALL_LDL.holdYearsPerSecond;
		const from = 15;
		const n = demo ? WALL_CU.demoStretches : Math.ceil((WALL_LDL.holdTo - from) / (rate * WALL_CU.maxStretchS) - 1e-9);
		const years = demo ? rate * WALL_CU.maxStretchS * n : WALL_LDL.holdTo - from;
		const stops = [];
		const seconds = [];
		for (let i = 1; i <= n; i++) {
			stops.push(from + (years * i) / n);
			seconds.push(years / n / rate);
		}
		return Object.freeze({
			from,
			to: from + years,
			yearsPerSecond: rate,
			stops: Object.freeze(stops),
			seconds: Object.freeze(seconds),
			MO: Object.freeze(stops.map((b, i) => Math.round(((b - (i ? stops[i - 1] : from)) * 12) / seconds[i]))),
			crossS: Math.round((WALL_LDL.crossYears / rate) * 100) / 100,
		});
	})();
	let wallHold = null;
	let wallOn = false;
	let wallInView = false;
	/** The age the section takes when the close-up is left (its swap). */
	let wallReturnAge = null;
	/** Note turns counted from the close-up's first page (V.note.21 and
	 *  NOTE.note.5 come first, bio D-5). */
	let wallTurn0 = 0;
	let wallShown = false;
	const wallSeen = { frames: 0, crossingFrames: 0, maxCrossing: 0, entries: 0, exits: 0, log: [] };
	const wallAnchorAt = new THREE.Vector3();
	const wallLay = {};
	/** The L3 <-> L3W direction anchor (UI-153): the middle of the inner
	 *  layer at the close-up's site (x 0, the cut face), at the age in force;
	 *  the twin of the section's plaque spot (lumen floor .. elastic sheet). */
	function wallAnchor() {
		wallCu.layers(wallHold ? wallHold.value : wallPlan.from, wallLay);
		wallAnchorAt.set(0, wallLay.ielY / 2, 0);
		wallCu.group.updateWorldMatrix(true, false);
		return wallCu.group.localToWorld(wallAnchorAt);
	}
	function wallLogPush(what) {
		wallSeen.log.push({ what, age: wallHold ? Math.round(wallHold.value * 100) / 100 : null, t: Math.round(performance.now()) / 1000 });
		if (wallSeen.log.length > 16) wallSeen.log.shift();
	}
	let flowBackSeen = false;
	let balloonDone = false;
	/** A sim hold timeline as the lever's `hold` (from / stops / seconds /
	 *  stretch / value of the timeline; begin / advance / release of the
	 *  story part, which also moves the model and the art). */
	function leverHold(part, seek) {
		const h = part.hold;
		return {
			get from() {
				return h.from;
			},
			get stops() {
				return h.stops;
			},
			get seconds() {
				return h.seconds;
			},
			get stretch() {
				return h.stretch;
			},
			get value() {
				return h.value;
			},
			begin: () => part.begin(),
			advance: (dt) => part.advance(dt),
			release: () => part.release(),
			seek,
		};
	}
	const ageLever = leverHold(story.age, (v) => story.age.seek(v));
	const clotLever = leverHold(story.clotHold, (v) => {
		story.clotHold.hold.seek(v);
		story.setClot(v, { live: false });
	});
	const toolLever = leverHold(story.tools, (v) => {
		story.tools.hold.seek(v);
		story.tools.set(v);
	});
	/** The model's flow sound for the story state in force (the L3 swap). */
	function storySound() {
		if (story.fill >= 1 && !flowBackSeen) blockModelFlow();
		else setModelFlow({ flow: 1 }, 0.4);
	}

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

	// ── The hold lever (T-009, V3.1: replaces the age dial, the replay dial
	// and the balloon / stent buttons on route V; src/core/hold-lever.js).
	// T-009 step 3 (lesson glue): each run is the sim story's own hold
	// timeline (`leverHold` above): the lever feeds it the held seconds and
	// takes its stops; the story moves the model, its cells and the art.
	const lever = createHoldLever({
		interactions,
		side: stage.controlSide,
		onEvent: (e) => {
			logEvent(`lever:${e.type}${e.i !== undefined ? `:${e.i}` : ''}`);
			if (e.type === 'release' && leverKind === 'age') endAgeStretch();
			if (e.type === 'hold-start' || e.type === 'release' || e.type === 'stop') pushStrip();
			if (e.type === 'hold-start') stage.emit({ type: 'lever', what: 'hold', i: e.i, kind: leverKind, action: true });
			if (e.type === 'stop') stage.emit({ type: 'lever', what: 'stop', i: e.i, value: e.value, kind: leverKind, action: true });
			if (e.type === 'done') stage.emit({ type: 'lever', what: 'done', kind: leverKind });
		},
	});
	ui.add(lever.mesh);
	stage.addSlotObject(lever, 'control');
	let leverKind = null;
	let ageStretch = null;
	function endAgeStretch() {
		if (!ageStretch) return;
		ageStretch = null;
		runLapse = null;
		pushStrip();
	}
	/** W4: hold to move time; stops = ages (sim SECTION_HOLDS: 25 / 35 /
	 *  45 / 65 in 4 / 4 / 4 / 5 s held, demo 35 / 65 in 5 + 5 s); «{MO}» of
	 *  each stretch from the sim's table (F-153 round 8 (a), S-10). */
	function holdAge() {
		leverKind = 'age';
		lever.configure({
			symbol: 'time',
			hold: ageLever,
			onAdvance: (age, _dt, i) => {
				if (!ageStretch) {
					const row = story.ageTable[Math.min(i, story.ageTable.length - 1)];
					ageStretch = { i };
					runLapse = { years: row.years, seconds: row.seconds, MO: row.MO };
					pushStrip();
				}
				lad.setAge(age);
			},
			onStop: (_i, age) => {
				endAgeStretch();
				if (AGE_STATE[age]) setCut(AGE_STATE[age]);
				lad.setAge(age);
				pushStrip();
			},
		});
		return lever;
	}
	/**
	 * D-052 W4 in the wall close-up (L3W): the same lever and symbol on the
	 * close-up's own age timeline (`wallPlan`); every stop keeps the hidden
	 * section and the heart on the same age (one clock). The lesson fades
	 * back to the section after the last stop (`closeUp.leave`) and then
	 * calls holdAge(): the section's hold goes on from that age.
	 */
	function holdWall() {
		if (!wallHold) throw new Error('u02: holdWall outside the wall close-up');
		leverKind = 'age';
		lever.configure({
			symbol: 'time',
			hold: wallHold,
			onAdvance: (_age, _dt, i) => {
				if (!ageStretch) {
					ageStretch = { i, wall: true };
					runLapse = { years: wallPlan.stops[i] - (i ? wallPlan.stops[i - 1] : wallPlan.from), seconds: wallPlan.seconds[i], MO: wallPlan.MO[i] };
					pushStrip();
				}
			},
			onStop: (_i, age) => {
				endAgeStretch();
				wallLogPush('stop');
				syncSectionAge(age);
				pushStrip();
			},
		});
		return lever;
	}
	/** V4 W4-04: the compare swap (inside the world fade's covered frame). */
	const compareLog = [];
	function applyCompare(on) {
		const a = story.compare(on);
		if (AGE_STATE[a]) cutName = AGE_STATE[a];
		compareLog.push({ on, age: a, holdAge: story.age.value, t: Math.round(performance.now()) / 1000 });
		if (compareLog.length > 8) compareLog.shift();
		pushStrip();
		stage.emit({ type: 'section', what: 'compare', on, age: a });
		return a;
	}
	/** The hidden section, its state name and the heart at `age` (the close-
	 *  up's stops and its exit; never per frame). */
	function syncSectionAge(age) {
		if (storyDriven()) return;
		story.age.seek(age);
		lad.setAge(age);
		if (AGE_STATE[age]) cutName = AGE_STATE[age];
	}
	/** W5: hold to grow the clot (the story's two stops: the pale head at
	 *  T 8.5 min, the block at 17 min; «{R}× хурдан» while held, F-154). */
	function holdClot() {
		leverKind = 'clot';
		lever.configure({
			symbol: 'clot',
			hold: clotLever,
			onStop: (i) => {
				if (i === story.clotHold.hold.stops.length - 1) {
					cutName = 'blocked';
					if (levels && levels.level === 'L3') {
						cutSound = 'blocked';
						blockModelFlow();
					}
				}
				pushStrip();
			},
		});
		return lever;
	}
	/** W7: hold the tools: one story timeline 0..3 (stops 1 wire across, 2
	 *  balloon open, 3 stent open); the lesson calls holdTool again with the
	 *  next tool's symbol after each stop (the timeline goes on where it is). */
	function holdTool(kind) {
		if (!['wire', 'balloon', 'stent'].includes(kind)) throw new Error(`u02: unknown tool "${kind}"`);
		leverKind = kind;
		lever.configure({
			symbol: kind,
			hold: toolLever,
			onStop: (i) => {
				cutName = ['wire', 'balloon', 'stent'][i] || cutName;
				if (i >= 1) balloonDone = true;
				pushStrip();
			},
		});
		return lever;
	}

	// ── The ride (L4) ────────────────────────────────────────────────────
	// Art 2635582 (bio F-017): the ride's platelet is the smooth pale lens
	// (24 x 9 sides; same program, geometry only).
	const simRide = createRide({ seed: 1, geometries: { platelet: createPlateletGeometry('ride') } });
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
	// T-009 (D-047 (4)): the preview of route V shows the motion now (rides
	// and the approach); `ride=fade` keeps the fades. RIDE_MOTION_APPROVED
	// stays false for a student release (DC-UI-30, DC-UI-43).
	const motionPreview = routeVMotionPreview(rideSearch);
	const approachPreset = parseApproachPreset(rideSearch);
	/** Calm view during a glide: the later approaches of the session are fades. */
	let approachAsFade = false;
	/** The ride's end fade the lesson asked for at the press (T-009). */
	let rideEndFade = null;
	let rideEndResolve = null;
	let rideEndPromise = Promise.resolve(null);
	let rideN = 1;
	let calmDuringRide = false;
	const ride = createRideController({
		root: simRide.root,
		simRide,
		// T-009: route V's ride lengths (ROUTE_V_RIDE_S; a start may pass its own).
		profileFor: (n, o = {}) => computeRideProfile(rideProfileInputs({ seconds: (o && o.lengthS) || (n === 2 ? ROUTE_V_RIDE_S[2] : rideV31(n).seconds) })),
		getHead: () => {
			const cam = renderer && renderer.xr && renderer.xr.isPresenting ? renderer.xr.getCamera() : camera;
			return cam.getWorldPosition(headWorld);
		},
		name: 'ride',
		allowUnapprovedMotion: adultRideTest || motionPreview,
		onEvent: (e) => {
			rideEvents.push(`${e.type}${e.form ? `:${e.form}` : ''}${e.why ? `(${e.why})` : ''}`);
			if (rideEvents.length > 40) rideEvents.shift();
			if (e.type === 'calm') {
				calmDuringRide = true;
				stage.setCalmLines([STRINGS['V.calm.1']]);
			}
			if (e.type === 'stopped' || e.type === 'arrived' || e.type === 'reset-under-glass' || e.type === 'enter') pushStrip();
			stage.emit({ type: 'ride', what: e.type, form: e.form || null });
			// T-009: the ride ends in a fade into the section (or the heart):
			// the continuation of the student's own start press, after the
			// still second of UI-145; completes nothing by itself.
			if (e.type === 'arrived' && rideEndFade) {
				const to = rideEndFade;
				rideEndFade = null;
				goTo(to, { cause: 'lesson' }).then((ok) => {
					stage.emit({ type: 'ride', what: 'end-fade', level: to, ok });
					if (rideEndResolve) rideEndResolve(to);
					rideEndResolve = null;
				});
			}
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
	let ecgWanted = false;
	/** hands=1 only (D-056): `world.hands` (src/core/hands-world.js) and its slice A. */
	let handHeart = null;
	/** hands=1 only: slice B (the rescue by hand) and slice C (the twin lab)
	 *  behind `world.hands` (src/core/hands-world.js; UI_RULES J.27). */
	let handRescue = null;
	let handTwin = null;
	/** hands=1 only (T-012): H5 at L3W, H6 and H7 at L3 (src/core/hands-world.js). */
	let handWhite = null;
	let handTime = null;
	let handPlate = null;
	const handWhiteOn = () => !!(handWhite && handWhite.active);
	let handsApi = { on: false };
	let heartState = 'rest';
	let infarctShown = false;
	/** hands=1 (bio build read 2026-12-14 D-1): «цусны бүлэн (тромб)» had its
	 *  first use (PLAT.fbr.4); until then NOTE.note.21 stays off while H7 is on. */
	let clotNamed = false;
	let whatIf = false;
	let calm = false;
	const bodyLevel = (id) => ({
		enter: () => {
			room.setLevel(id);
			room.bodyRoot.visible = bodyShown;
			flow.setLevel(id);
			lad.setLevel(id);
			setEcg(bodyShown && heartState !== 'reopened');
			dropLegend();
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
					// D-049 (J.20 ruling 11): turned SECTION_V31.yaw to the right,
					// the same for both hands (the UI stands below it).
					cutRoot.rotation.y = -SECTION_V31.yaw * DEG;
					cutRoot.visible = true;
					placeStreakTarget();
					setEcg(false);
					dropLegend(true);
				},
				exit: () => {
					cutRoot.visible = false;
					ageDial.show(false);
					replayDial.show(false);
					lever.show(false);
					if (handTwin) handTwin.away();
					if (handsApi.on) handsApi.away('L3');
				},
				// The zoomed object's anchor (J.17 ruling 4; J.20 ruling 12): the
				// PLAQUE's middle at the throat (where the deposit is thickest),
				// not the lumen centre there: the L2 spot stands for the plaque.
				anchors: () => ({ spot: plaqueAnchor() }),
				mag: SECTION_MAGNIFICATION,
			},
			// D-052: the wall close-up, a sub-level of L3 (src/core/levels.js
			// SUB_LEVELS: M = WALL_MAGNIFICATION, L3's environment and audio).
			L3W: {
				enter: () => {
					room.setLevel('L3');
					lad.setLevel('L3');
					if (!wallHold) wallHold = createHold(wallPlan.from, wallPlan.stops, wallPlan.seconds);
					wallCu.setAge(wallHold.value);
					wallLdl.update(wallHold.value, true);
					wallInView = wallLdl.labels.inView;
					wallRoot.visible = true;
					wallOn = true;
					wallTurn0 = notesTurn;
					wallShown = false;
					wallSeen.entries++;
					wallLogPush('enter');
					setEcg(false);
					dropLegend(true);
				},
				exit: () => {
					wallRoot.visible = false;
					wallOn = false;
					// nobody sees the rest of an ease (or a hint lift) any more
					if (lining.value !== lining.target || lining.hintShown > 0) {
						lining.value = lining.target;
						lining.hintShown = 0;
						writeLining();
					}
					wallSeen.exits++;
					wallLogPush('exit');
					wallReturnAge = wallHold ? wallHold.value : null;
					if (wallReturnAge !== null) syncSectionAge(wallReturnAge);
					wallHold = null;
					endAgeStretch();
					lever.show(false);
					if (handsApi.on) handsApi.away('L3W');
				},
				anchors: () => ({ spot: wallAnchor() }),
			},
			L4: {
				enter: () => {
					pod.group.visible = true;
					showPodParts(true);
					uiAt(1);
					room.setLevel('L4');
					lad.setLevel('ride');
					simRide.root.visible = true;
					simRide.setVisible(true);
					setEcg(false);
					dropLegend(true);
					ride.enter(rideN);
				},
				exit: () => {
					// hands=1, T-013: H2 away first (its white cell out of the sim's cells).
					if (handsApi.on) handsApi.away('L4');
					pod.group.visible = false;
					showPodParts(false);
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
				if (bodyShown && audioLevelSet !== e.to) setAudioLevel(AUDIO_LEVEL[e.to], { fade: 0.5 });
				audioLevelSet = null;
			}
			if (e.type === 'level-swap') {
				place = e.to;
				// D-043: words and readings beside the body (L0-L2) and the
				// cutaway (L3) while they are in view; the ride (L4) keeps the
				// standard layout (its page leaves the window in motion).
				stage.setBodyLayout(bodyShown && (BODY_LEVEL_IDS.has(place) || SECTION_PLACES.has(place)));
				setSectionUi(bodyShown && SECTION_PLACES.has(place));
				if (pendingSwap) {
					const fn = pendingSwap;
					pendingSwap = null;
					fn();
				}
				// hands=1, T-013: a beat the lesson asked for comes in this covered frame (H2 at L4).
				if (handsApi.on) handsApi.arrive(e.to);
				// D-052: the close-up's strip under the fade (its values are not
				// the section's; nothing else pushes it in this swap).
				if (e.to === 'L3W') pushStrip();
				cutSound = null;
				const back = wallReturnAge;
				wallReturnAge = null;
				// hands=1, T-012: H6 / H7 entered in this covered frame have set
				// the section themselves (no seek back over it); only its sound.
				if (e.to === 'L3' && handsApi.on && handsApi.sectionBusy) {
					cutSound = cutName;
					storySound();
				} else if (e.to === 'L3' && !(handsApi.on && handsApi.labOn)) {
					// V3.1: from the tear on the story's numbers stand (no seek).
					if (storyDriven()) {
						cutSound = cutName;
						storySound();
					} else {
						setCut(cutName);
						// D-052: back from the close-up at its age (a mark or not:
						// demo 18.75); setCut seeks the state's own age first.
						if (back !== null) story.age.seek(back);
					}
				}
			}
			if (e.type === 'level') {
				lastLevel = e;
				logEvent(`level:${e.from}>${e.to} mag ${Math.round(e.mag * 100) / 100}${e.dir ? ` dir ${e.dir.kind} ${e.dir.deg}/${e.dir.limit} ${e.dir.ok ? 'ok' : 'OVER'} from ${e.dir.from} to ${e.dir.to}` : ''}`);
				pushStrip();
				stage.emit({ type: 'level', level: e.to, mag: e.mag });
			}
			if (e.type === 'level-refused') logEvent(`level-refused:${e.to}:${e.why}`);
		},
	});
	let lastLevel = null;
	/** The audio level the approach already set at its start (T-009). */
	let audioLevelSet = null;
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

	/**
	 * D-049 (J.20 ruling 11): the L3 layout under the section on / off, ONLY
	 * in a covered swap. The card and the strip redraw at their L3 top, the
	 * slot instrument goes beside the card (BODY_UI.slot reads `sectionUi`;
	 * the stage re-places its slot objects), the empty ECG monitor is hidden
	 * at L3 (it would stand behind the nearer section).
	 */
	function setSectionUi(on) {
		monitor.group.visible = !on;
		if (sectionUi.on === !!on) return;
		sectionUi.on = !!on;
		stage.setControlSide(stage.controlSide);
		if (stage.sideCard) stage.sideCard.relayout();
		if (stage.sideStrip) stage.sideStrip.relayout();
	}

	function setEcg(on) {
		ecgWanted = !!on;
		// hands=1, slice A: the trace is hidden during the pinch (bio A.1).
		ecgOn = ecgWanted && !(handHeart && handHeart.active);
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
			// bio V3.1: during the approach «{M}×» is hidden, never left at the old value.
			if (gliding) return ['', '', bodyTime(L), thinValue(0)];
			const M = sig2(room.solved.levels[L].factor);
			// hands=1, slice A: the pinch runs in real time («Бодит хурд») or with
			// its one shortening factor («Товчилсон»): the sim's own key (bio A.1).
			const time = handHeart && handHeart.active ? STRINGS[handHeart.labelKey === 'realSpeed' ? 'STRIP.fld.time.2' : 'STRIP.fld.time.7'] : bodyTime(L);
			return [fill('STRIP.fld.mag', { MAG: num(M) })[0], '', time, thinValue(0)];
		}
		if (L === 'L3') {
			// hands=1, slice C (or H9's bench): the lab's own magnification, scale and clock.
			if (handsApi.on && handsApi.labOn) return handsApi.labStrip();
			// hands=1, T-012: H7's clock («{R}× хурдан» while the clot grows,
			// «Зогссон» from the shut) and H6's («Хурдасгасан» while the age
			// runs, the played stretch at a stop, else «Зогссон»).
			const pc = handPlate ? handPlate.clock : null;
			const ht = handTime ? handTime.stripTime() : null;
			if (pc || ht) {
				const t = pc === 'fast' ? fill('STRIP.fld.time.5', { R: num(story.labels.Rlabel) })[0] : pc === 'still' ? STRINGS['STRIP.fld.time.1'] : pc === 'model' ? STRINGS['STRIP.fld.time.8'] : ht;
				return [magValue(SECTION_MAGNIFICATION), scaleValue(SECTION_MAGNIFICATION), t, thinValue(0)];
			}
			// V3.1 (bio 2026-12-09 V3.1 defects 1-2, F-154 rounds 9-11): ONE
			// clock per frame, read from the section's own time mode: the age
			// hold «Секундэд {MO} сар», the clot hold «{R}× хурдан», the tear
			// «Загвар», the flow at a stop «{F}× удаан» (or «Зогссон» at the
			// block); the tools' holds «Товчилсон».
			const tm = cutFlow.labels.timeMode;
			let time;
			if (runLapse) time = lapseValue({ MO: runLapse.MO, Y: null });
			else if (replayOn) time = replayValue(twoFigures(REPLAY.factor));
			else if (tm === 'fast') time = fill('STRIP.fld.time.5', { R: num(story.labels.Rlabel) })[0];
			else if (tm === 'model') time = STRINGS['STRIP.fld.time.8'];
			else if (tm === 'slow') time = fill('STRIP.fld.time.3', { F: num(cutFlow.labels.Klabel) })[0];
			else if (tm === 'still') time = STRINGS['STRIP.fld.time.1'];
			else time = cutName === 'blocked' || cutName === 'wire' || cutName === 'balloon' || cutName === 'stent' ? STRINGS['STRIP.fld.time.1'] : STRINGS['STRIP.fld.time.2'];
			if (stentRun) time = STRINGS['STRIP.fld.time.7'];
			return [magValue(SECTION_MAGNIFICATION), scaleValue(SECTION_MAGNIFICATION), time, thinValue(0)];
		}
		if (L === 'L3W') {
			// D-052 (F-217 (1)): «{M}×» only, no scale value; the close-up's
			// own age clock while the lever runs it (F-153 (j)), else
			// «Зогссон» (nothing in it moves); no blood cells: «—».
			// V4 W4-03: the white cell's own clock while it is drawn (sim
			// labelKey: rolling «Бодит хурд», from its stop on «Товчилсон»).
			// hands=1, H5: the hand's cell's own key (the sim's: the same two rows).
			const wl = handWhiteOn() ? handWhite.labelKey : white.state.name !== 'IDLE' ? white.state.labelKey : null;
			// hands=1, T-013: H4's own clock while it stands.
			const time = (handsApi.on && handsApi.stripTime(L)) || (runLapse ? lapseValue({ MO: runLapse.MO, Y: null }) : wl === 'realSpeed' ? STRINGS['STRIP.fld.time.2'] : wl === 'shortened' ? STRINGS['STRIP.fld.time.7'] : STRINGS['STRIP.fld.time.1']);
			return [magValue(WALL_MAGNIFICATION), '', time, thinValue(0)];
		}
		// L4: «{M}×», no scale value, «{F}× удаан» while moving, «1/{N}».
		const lab = simRide.labels;
		// The ride's clock (bio S-7, R-6): «{F}× удаан» with NOTE.note.23;
		// the true-density view (V3-03) reads «Зогссон» only while the pod
		// stands: while it travels the packed cells drift at the same K
		// (bio 2026-12-10 lesson-v31 D-1, F-208 (22)).
		const time = lab.trueDensity && lab.timeMode !== 'slow' ? STRINGS['STRIP.fld.time.1'] : fill('STRIP.fld.time.3', { F: num(lab.Klabel) })[0];
		return [magValue(lab.magnificationLabel), '', time, thinValue(lab.Nlabel)];
	}
	/** hands=1 H7+ (bio D-3): NOTE.note.6 filled with the KF computed from the
	 *  drawn thread (the kit's factorAt at the section's M, two figures) once
	 *  the first thread is drawn; else null. */
	function threadKfNote() {
		const kf = handPlate && handPlate.active && handPlate.threadFactorAt ? sig2(handPlate.threadFactorAt(SECTION_MAGNIFICATION)) : 0;
		return kf > 0 ? fill('NOTE.note.6', { KF: num(kf) })[0] : null;
	}
	function noteList() {
		const n = [];
		const L = place;
		// (hands=1, slice C: none of the hidden section's notes; the lesson pins its own.)
		if (L === 'room' || (handsApi.on && handsApi.labOn)) return n;
		if (BODY_LEVEL_IDS.has(L)) {
			// V3.1 W6 (bio E-6, Q3): V.note.16 and V.note.14 with the blocked
			// heart; W8 (c) reopened: V.note.18 (the trace panel is absent).
			// bio 2026-12-10 D-3: «шигдээс» (V.note.16) only after V5-05.fbr.4
			// gave the term its first use (`setInfarctShown`, set by the lesson).
			if (heartState === 'blocked') n.push(...(infarctShown ? [STRINGS['V.note.16']] : []), STRINGS['V.note.14']);
			if (heartState === 'reopened') n.push(STRINGS['V.note.18']);
			if (heartState === 'today' || heartState === 'stairs') n.push(STRINGS['V.note.13']);
			if (L === 'L0') n.push(STRINGS['V.note.1a'], STRINGS['V.note.1b'], STRINGS['V.note.6']);
			if (levelLabels(L).note15) n.push(STRINGS['V.note.15']);
			n.push(STRINGS['V.note.7']);
			if (ecgOn && ecgNoteOn) n.push(STRINGS['V.note.11']);
			n.push(STRINGS['V.note.10'], STRINGS['V.note.12']);
			// NOTE.note.33 in every other turn while the "what if" shows
			// (SCENES V.6 V5-05; F-189 (vi)).
			// Never at L0 (bio V3.1 W8: the whole body at rest is not the "what if").
			if (whatIf && L !== 'L0') return n.flatMap((x) => [STRINGS['NOTE.note.33'], x]);
			return n;
		}
		if (L === 'L3W') {
			// D-052 (bio 2026-12-11 item 3, D-5; F-217): NOTE.note.5 with the
			// close-up's own K (F-217 (3)), V.note.21 (the lining drawn
			// thicker than true, F-217 (2), Simplification 61), NOTE.note.7
			// (no blood cells, F-217 (7)), NOTE.note.14 (NOTE.note.12 returns with an age read-out, bio closeup C-6).
			// No V.note.20: no red cell is in view.
			// V4 W4-03 (bio 2026-12-11 v4-script defect 18; F-062): V.note.4
			// stands alone on the strip while the white cell rolls, waits and
			// enters (no page turn takes it away).
			// hands=1, H5 replaces W4-03: the same note stands while it is on.
			if (handWhiteOn() || WHITE_PINNED.has(white.state.name)) return [STRINGS['V.note.4']];
			// hands=1, T-013: RELS.note.2 while H4's dots are on the tray or the glove.
			if (handsApi.on) n.push(...handsApi.notes(L));
			if (wallLdl.labels.inView) n.push(fill('NOTE.note.5', { K: num(wallLdl.labels.Klabel) })[0]);
			n.push(STRINGS['V.note.21'], STRINGS['NOTE.note.7']);
			if (wallLdl.labels.inView) n.push(STRINGS['NOTE.note.14']);
			return n;
		}
		if (L === 'L3') {
			// V3.1 (bio E-6, E-7, R1-b, R1-d; Q-C): the notes of the section's beat.
			// hands=1, T-012: from H7's shut the section stands («Зогссон»):
			// no note of the clot's fast clock under it.
			const tm = handPlate && handPlate.clock === 'still' ? 'still' : cutFlow.labels.timeMode;
			// SCRIPT 38.4 (the wall runs): NOTE.note.5 (and .14) while the
			// enlarged particles are in view (F-071, X-07; bio to confirm).
			const ldlNotes = ldl.labels.inView ? [fill('NOTE.note.5', { K: num(ldl.labels.Klabel) })[0], STRINGS['NOTE.note.14']] : [];
			// hands=1, H6: the channel is drawn empty for the whole beat (bio 2.3, 2.4).
			if (runLapse || (handTime && handTime.active)) return [STRINGS['NOTE.note.7'], ...ldlNotes];
			// hands=1 (bio build read 2026-12-14 D-1): while H7 is on, NOTE.note.21
			// («...бүлэнг...») only after PLAT.fbr.4 gave the term its first use.
			// Without hands (handPlate null) always, as before.
			const clotNote = !(handPlate && handPlate.active) || clotNamed;
			// D-3: NOTE.note.6 with KF computed from the drawn thread (the kit's
			// factorAt at the strip's M) once the first thread is drawn.
			const kfNote = threadKfNote();
			// hands=1, T-013 H7+: the threads' hand phase («Загвар»): the growth
			// rate is drawn (FIBR.note.3, D-1), the threads enlarged (D-3).
			if (handPlate && handPlate.clock === 'model') {
				n.push(STRINGS['FIBR.note.3']);
				if (kfNote) n.push(kfNote);
			} else if (tm === 'fast') n.push(fill('NOTE.note.26', { R: num(story.labels.Rlabel) })[0], STRINGS['NOTE.note.7'], ...(clotNote ? [STRINGS['NOTE.note.21']] : []));
			else if (tm === 'model') n.push(STRINGS['NOTE.note.19']);
			else {
				const age = story.age.value;
				if (ldlNotes.length) {
					n.push(ldlNotes[0]);
					// bio 2026-12-11 D-1 (F-071, Simplification 60): with the
					// enlarged red cells in view (the stops) the true ratio
					// comes directly after NOTE.note.5 in the turns.
					if (cutFlow.labels.cellsDrawn) n.push(STRINGS['V.note.20']);
					// bio 2026-12-11 close-up C-2 (SCRIPT 43.1): NOTE.note.14 last.
					n.push(ldlNotes[1]);
				}
				// V4 W4-04: the compare shows 15 while the hold stands at 65.
				if (!storyDriven() && !story.comparing && age >= 45) n.push(STRINGS['V.note.19']);
				if (story.fill > 0 && !flowBackSeen && clotNote) n.push(STRINGS['NOTE.note.21']);
				// D-3: the threads stay in view after the shut while H7 stands.
				if (kfNote) n.push(kfNote);
				if (storyDriven() && story.tear >= 1 && story.fill <= 0) n.push(STRINGS['NOTE.note.19']);
				if (balloonDone) n.push(STRINGS['V.note.17']);
				if (cutFlow.labels.cellsDrawn) n.push(fill('NOTE.note.30', { CN: String(cutFlow.labels.CN) })[0], STRINGS['NOTE.note.35']);
			}
			if (!n.length) n.push(STRINGS['NOTE.note.32']);
			// NOTE.note.33 in every other turn while the "what if" shows (R1-b).
			if (whatIf) return n.flatMap((x) => [STRINGS['NOTE.note.33'], x]);
			return n;
		}
		// L4
		if (simRide.labels.trueDensity) {
			trueBloodShown = true;
			return [STRINGS['V.note.9']];
		}
		// hands=1, T-013: RIDE.note.1 while H2's added white cell is drawn (option B).
		if (handsApi.on) n.push(...handsApi.notes(L));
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
		// V4 END (W9-W11): no read-out under the centre panel.
		if (endOn) {
			stage.setStrip(null);
			return;
		}
		const v = stripValues();
		if (!v) {
			stage.setStrip(null);
			return;
		}
		notes = noteList();
		const turn = place === 'L3W' ? Math.max(0, notesTurn - wallTurn0) : notesTurn;
		stage.setStrip({ values: v, note: notes.length ? notes[turn % notes.length] : '' });
	}
	// Notes take turns per page change, never on a timer (UI-48).
	stage.onShow(() => {
		notesTurn++;
		// D-052: the close-up's first page starts its own turns (the first
		// notes of its list are the ones bio requires there).
		if (place === 'L3W' && !wallShown) {
			wallShown = true;
			wallTurn0 = notesTurn;
		}
		pushStrip();
	});

	// ── Calm (the session state): freeze the clocks ─────────────────────
	subscribeSessionState((s, prev) => {
		if (s.calm === prev.calm) return;
		calm = s.calm;
		driver.setFrozen(calm);
		lad.setFrozen(calm);
		cutFlow.setCalm(calm);
		story.setCalm(calm);
		ldl.setCalm(calm);
		wallLdl.setCalm(calm);
		white.setCalm(calm);
		if (!calm && calmDuringRide) {
			calmDuringRide = false;
			stage.setCalmLines(null);
		}
		pushStrip();
	});

	// ── The hands layer (D-056, D-058 (1); UI_RULES J.23, J.24) ─────────
	// ONLY with `hands=1`: one lazy chunk (the layer, the art's kit, slice A
	// with the sim's pinch: src/core/hands-world.js); without it nothing of
	// it exists and no byte of it is fetched. Built before the warm-up, so
	// its programs compile at boot.
	if (handsFromLocation(search || (typeof location !== 'undefined' ? location.search : ''))) {
		const { createWorldHands } = await import(/* webpackChunkName: "hands" */ '../core/hands-world.js');
		handsApi = createWorldHands({
			renderer,
			scene,
			camera,
			interactions,
			parent: root,
			heart: body.heart,
			beatIndex: () => driver.state.beatIndex,
			emit: (what, extra, action) => stage.emit({ type: 'hands', what, ...(extra || {}), action }),
			log: logEvent,
			// Slice A needs the body's own heart in view: a body level, no glide.
			canEnterHeart: () => bodyShown && BODY_LEVEL_IDS.has(place) && !gliding,
			heartStays: () => bodyShown && BODY_LEVEL_IDS.has(place),
			onHeartActive: () => {
				setEcg(ecgWanted);
				pushStrip();
			},
			// The pinch's supply overlay is read through the room's own legend
			// (bio build review 5): from the shut until the overlay has cleared.
			onHeartOverlay: (on) => {
				legendWant.pinch = on;
				showLegend();
			},
			// Slice B on the section at L3: what only the world can do for it.
			rescue: {
				story,
				cutFlow,
				canEnter: () => place === 'L3' && cutRoot.visible,
				blocked(replay) {
					if (replay) flowBackSeen = balloonDone = false;
					cutName = 'blocked';
					if (levels.level === 'L3') {
						cutSound = 'blocked';
						blockModelFlow();
					}
					lever.show(false);
					pushStrip();
				},
				balloonDone() {
					balloonDone = true;
				},
				shortened(on) {
					stentRun = on;
					pushStrip();
				},
				pushStrip,
			},
			// Slice C in the section's place at L3 (a covered frame each way).
			twin: {
				goTo,
				place: () => place,
				pushStrip,
				show(on) {
					cutRoot.visible = !on;
					lever.show(false);
					ageDial.show(false);
					replayDial.show(false);
					room.offer([]);
					// The hidden section is not heard; back, its sound as at the L3 swap.
					cutSound = null;
					if (on) blockModelFlow();
					else if (storyDriven()) storySound();
					else setCut(cutName);
					pushStrip();
				},
			},
			// T-012 H5 at the wall close-up (L3W): the close-up's own white cell
			// (W4-03) is hidden and held, its ray target off, while it is on.
			white: {
				canEnter: () => place === 'L3W' && wallOn,
				closeup(on) {
					whiteCell.setVisible(on ? false : white.pose.visible);
					if (on) v4Hover.Cell_White_Closeup = false;
					v4Ring('Cell_White_Closeup');
				},
				pushStrip,
			},
			// T-012 H6 at the section (L3), before the tear: the beat is the one
			// writer of the age (the lever, the dials and the compare away).
			time: {
				story,
				cutaway,
				canEnter: () => place === 'L3' && cutRoot.visible && !storyDriven(),
				show(on) {
					lever.show(false);
					ageDial.show(false);
					replayDial.show(false);
					if (on) endAgeStretch();
					else {
						// The section's state name and the heart at the age it stands at.
						const a = Math.round(story.age.value);
						if (AGE_STATE[a] && Math.abs(story.age.value - a) < 1e-6) cutName = AGE_STATE[a];
					}
				},
				atStop(age) {
					lad.setAge(age);
					if (AGE_STATE[age]) cutName = AGE_STATE[age];
					pushStrip();
				},
				empty(on) {
					cutFlow.setFlowHidden(on);
					pushStrip();
				},
				pushStrip,
			},
			// T-012 H7 at the section (L3) inside the "what if".
			platelets: {
				story,
				cutFlow,
				cutaway,
				canEnter: () => place === 'L3' && cutRoot.visible,
				/** The section as the "what if" finds it: 65, the cap whole, no
				 *  clot, no tool (a replay takes the tools of a rescue out). */
				prepare() {
					const tools = story.tools;
					if (tools.hold.value > 0 || tools.flowBack) {
						tools.hold.seek(0);
						tools.afterT = -1;
						tools.flowBack = false;
						tools.state.withdraw = 0;
						tools.set(0);
						flowBackSeen = balloonDone = false;
						stentRun = false;
					}
					story.clotHold.hold.seek(0);
					story.setClot(0, { live: false });
					story.setTear(0);
					setCut('today');
					story.age.seek(65);
					lad.setAge(65);
					lever.show(false);
					ageDial.show(false);
					replayDial.show(false);
					pushStrip();
				},
				setTear(p, first) {
					story.setTear(p);
					if (first) {
						cutName = 'crack';
						pushStrip();
					}
				},
				blocked() {
					cutName = 'blocked';
					if (levels.level === 'L3') {
						cutSound = 'blocked';
						blockModelFlow();
					}
					pushStrip();
				},
				pushStrip,
				// T-013 H7+: the held red cells' material (the story's recipe, no flow hook).
				redCellMaterial: createCutawayCellMaterials({ ruffle }).rbc,
			},
			// T-013 H4 at the wall close-up (L3W): the world's close-up and its
			// timeline follow the wheel's age; the close-up's V4 targets away.
			release: {
				closeUp: wallCu,
				canEnter: () => place === 'L3W' && wallOn,
				setAge(a) {
					if (wallHold) wallHold.seek(a);
					wallCu.setAge(a);
					wallLdl.update(a);
				},
				prepare(on) {
					if (!on) return;
					wallLdl.setLiningState(1);
					v4Show('Closeup_Lining_Site', false);
					v4Show('Cell_White_Closeup', false);
					lever.show(false);
				},
				pushStrip,
			},
			// T-013 H2 at L4 (the ride's own start and skip; no end fade).
			ride: {
				ride: { controller: ride, sim: simRide, start: (s, o) => world.ride.start(s, o), skip: () => world.ride.skip() },
				canEnter: () => place === 'L4',
				route,
				pushStrip,
			},
		});
		handHeart = handsApi.heart;
		handRescue = handsApi.rescue;
		handTwin = handsApi.twin;
		handWhite = handsApi.white;
		handTime = handsApi.time;
		handPlate = handsApi.platelets;
	}

	registerWarmObjects([root, pod.group, ageDial.group, replayDial.group, lever.mesh, countdown.group, ...podParts]);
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
	async function goTo(to, { cause = 'lesson', source = null, onSwap = null, motion = null, seconds = null } = {}) {
		// A second request while a glide runs: the glide eases out (1 s) and
		// fades to ITS level; then this request goes on from there.
		if (glideP) {
			approach.hurry();
			await glideP;
		}
		await whenWorldFadeIdle();
		const from = levels.level;
		// T-009 (D-047): between the body levels the APPROACH glides the body
		// world there (both ways); the level's look then swaps under one fade.
		if (bodyShown && from !== to && BODY_LEVEL_IDS.has(from) && BODY_LEVEL_IDS.has(to) && place === from && motion !== 'fade' && approachForm() === 'motion') {
			glideP = glide(from, to, { source, onSwap, seconds });
			try {
				return await glideP;
			} finally {
				glideP = null;
			}
		}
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

	// ── The approach (T-009, D-047): glide + the level's swap ───────────
	let glideP = null;
	let lastGlide = null;
	/** 'motion' | 'fade' for the next approach, and why. */
	function approachForm() {
		return approachFormWhy()[0];
	}
	function approachFormWhy() {
		const st = getRideSettings();
		if (!(APPROACH_MOTION_APPROVED || motionPreview || adultRideTest)) return ['fade', 'approach motion not approved (DC-UI-43)'];
		if (approachPreset === 'fade' || st.preset === 'fade') return ['fade', 'preset approach=fade / ride=fade'];
		if (!st.asCell) return ['fade', 'menu switch off'];
		if (approachAsFade) return ['fade', 'calm view in an earlier approach'];
		return ['motion', ''];
	}
	/** Resolves after `n` more calls of world.update (one per frame). */
	const frameWaiters = [];
	function afterFrames(n) {
		return new Promise((resolve) => frameWaiters.push({ left: n, resolve }));
	}
	async function glide(from, to, { source = null, onSwap = null, seconds = null } = {}) {
		gliding = true;
		room.offer([]);
		heartL2.plane.visible = false;
		const fromT = room.solved.levels[from];
		const toT = room.solved.levels[to];
		pushStrip();
		// Render AP-4 (render-2026-12-10-wave2): the strip's texture uploads
		// in a frame BEFORE the motion window opens (two world updates = at
		// least one rendered frame in between); nothing uploads inside it.
		await afterFrames(2);
		// Render D-049 review: a page the lesson set just before the glide
		// (W1's caption) queues behind the strip at one upload per frame and
		// reached the window's first frame (the 855 x 747 card, approach-in).
		// Open the window only when every queued redraw has gone, plus one
		// frame; at most 10 frames (about 0.11 s).
		for (let i = 0; i < 10 && stage.uploadsIdle && !stage.uploadsIdle(); i++) await afterFrames(1);
		await afterFrames(1);
		stage.emit({ type: 'approach', what: 'start', from, to });
		const run = approach.run(fromT, toT, seconds ? { seconds } : {});
		const plan = approach.plan;
		// Sound: the level's mix morphs over the glide (one SND-MAG-STEP pair at its start).
		if (bodyShown) {
			setAudioLevel(AUDIO_LEVEL[to], { fade: Math.min(plan.seconds, 4) });
			audioLevelSet = to;
		}
		const r = await run;
		let ok;
		pendingSwap = onSwap;
		if (r.ended === 'calm') {
			// D-047 (4): the calm view ends the motion at once; under the
			// COMPLETE glass the level swaps without a fade of its own.
			approachAsFade = true;
			for (let i = 0; i < 200 && getSessionState().calm && WORLD_MIX_UNIFORMS.uCalmGlass.value < 1; i++) await new Promise((res) => setTimeout(res, 25));
			const covered = () => WORLD_MIX_UNIFORMS.uCalmGlass.value >= 1;
			ok = covered() && levels.swapCovered(to, { cause: 'calm', covered });
			if (!ok) ok = await levels.goTo(to, source, { cause: 'lesson' });
		} else ok = await levels.goTo(to, source, { cause: 'lesson' });
		gliding = false;
		lastGlide = { from, to, ended: r.ended, ok, ...approach.status() };
		pushStrip();
		stage.emit({ type: 'approach', what: 'end', from, to, ended: r.ended });
		return ok;
	}
	/** The lesson's call (V3.1 W2 / W8): 'body' (L0), 'heart' (L1), 'lad' (L2). */
	function approachTo(target, opts = {}) {
		const to = { body: 'L0', heart: 'L1', chest: 'L1', lad: 'L2' }[target] || target;
		if (!BODY_LEVEL_IDS.has(to)) throw new Error(`u02: approachTo "${target}" is not a body level`);
		return goTo(to, { cause: 'lesson', ...opts });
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
				stage.setBodyLayout(BODY_LEVEL_IDS.has(place) || SECTION_PLACES.has(place));
				setSectionUi(SECTION_PLACES.has(place));
				room.bodyRoot.visible = BODY_LEVEL_IDS.has(levels.level);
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
		// V3.1 W8 (c) reopened: the overlay turns to «Цус хүрэлцэнэ»
		// gradually, so the legend stays with it (never colour alone).
		legendWant.state = (state === 'blocked' || state === 'reopened') && (place === 'L2' || place === 'L1');
		showLegend();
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

	// ── V4 END state (W9-W12; V4-TEACHER-PLAN 2.2, Q-2): the body fades
	// out, the END panel stands in the bright room; the body back for W12 ──
	async function endSwap(on) {
		if (endOn === on) return true;
		if (on && levels.level !== 'L0') await goTo('L0', { cause: 'lesson', motion: 'fade' });
		await whenWorldFadeIdle();
		return startWorldFade({
			onSwap: () => {
				endOn = on;
				room.bodyRoot.visible = !on && bodyShown;
				room.offer([]);
				dropLegend(true);
				setEcg(!on && bodyShown && heartState !== 'reopened');
				// The END panel spans the monitor's place (yaw 22-30): hidden there.
				monitor.group.visible = !on;
				stage.setBodyLayout(!on && bodyShown);
				pushStrip();
			},
		});
	}

	const world = {
		root,
		/** hands=1 only (see the file comment); else { on: false }. */
		hands: handsApi,
		/**
		 * V4 END state (layout and rendering here, logic in the lesson):
		 *   end.enter() / end.leave()   one world fade each (to L0 first);
		 *                               W12 leaves: the body back at rest
		 *   end.showQuiz(q)             the quiz page (src/ui/v4-panels.js):
		 *                               { title, stem, answers: [{ id, text,
		 *                               state }], feedback, kind, next }
		 *   end.showSort(s)             the risk-factor sort page: { title,
		 *                               card, buttons, heads, cols, feedback,
		 *                               kind, next }
		 *   end.hide()                  no page
		 * Presses arrive as { type: 'press', id, panel: 'end' }; other END
		 * pages (habits, score, thank you) use the stage's kinds at the centre.
		 */
		end: {
			enter: () => endSwap(true),
			leave: () => endSwap(false),
			get on() {
				return endOn;
			},
			showQuiz: (q) => stage.show('end', { form: 'quiz', ...q }),
			showSort: (q) => stage.show('end', { form: 'sort', ...q }),
			hide: () => stage.show(null),
		},
		/** V4 anchors (art / sim): `place(id, x, y, z)` in the target's parent
		 *  frame (the close-up's, or the section's for Section_Streak). */
		targets: {
			place(id, x, y, z) {
				v4Targets[id].position.set(x, y, z);
				if (v4Targets[id].visible) v4Show(id, true);
			},
		},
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
			const m = BODY_LEVEL_IDS.has(place) ? sig2(room.solved.levels[place].factor) : place === 'L4' ? simRide.labels.magnificationLabel : place === 'L3W' ? WALL_MAGNIFICATION : SECTION_MAGNIFICATION;
			return fill('V.cap.1', { MAG: num(m) })[0];
		},
		/** {MMAG} of the cutaway rows (V4-04.cap.1, V6-01.cap.1). */
		cutawayMag: () => num(SECTION_MAGNIFICATION),
		goTo,
		/** T-009 (D-047): 'body' | 'heart' | 'lad' (L0 / L1 / L2), both ways; `{ seconds }` optional. */
		approachTo,
		approach: {
			get moving() {
				return approach.moving;
			},
			get form() {
				return approachForm();
			},
			status: () => ({ ...approach.status(), form: approachFormWhy(), last: lastGlide }),
		},
		showBody,
		offer(ids, opts) {
			const coreIds = ids.filter((id) => id !== 'Model_Heart_Patient_L2' && !v4Targets[id]);
			room.offer(coreIds, opts);
			heartL2.plane.visible = ids.includes('Model_Heart_Patient_L2');
			for (const id in v4Targets) v4Show(id, ids.includes(id));
		},
		setRing: (id, on) => room.setRing(id, on),
		/** "Look" by: the ready flag the targets wait for (lock-out over, no glide). */
		get ready() {
			return levels.ready && !gliding;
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
		/** bio 2026-12-10 D-3: V.note.16 («шигдээс») joins the blocked heart's
		 *  notes only once V5-05.fbr.4 has been shown (the lesson calls this
		 *  right after that page). */
		setInfarctShown(on = true) {
			infarctShown = !!on;
			pushStrip();
		},
		/** hands=1 (bio build read 2026-12-14 D-1): NOTE.note.21 («бүлэн»)
		 *  joins H7's strip only once PLAT.fbr.4 has been shown (the lesson
		 *  calls this right after that page). No effect without hands. */
		setClotNamed(on = true) {
			clotNamed = !!on;
			pushStrip();
		},
		/** hands=1 H7+ (bio D-3): the filled NOTE.note.6 once a thread is
		 *  drawn, else null. The lesson pins it (its pins stand over the
		 *  world's own list, so the list alone never showed it). */
		threadKfNote: () => threadKfNote(),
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
			/**
			 * V4 W4-04 «Харьцуулах» (UI_Compare, a panel button; UI_RULES J.22
			 * ruling 3): `compareTo(15)` shows the section at the hold's start
			 * age, `compareTo(<any other age>)` brings back the age it had (65),
			 * each in ONE covered swap of the world fade (sim story.compare: a
			 * jump, never a run in view; the hold keeps its value). Only at L3
			 * before the tear. Resolves with the age shown after the swap (null
			 * when nothing was done: wrong place, a fade cancelled, already
			 * there). `{ instant: true }` swaps at once without the fade (the
			 * skip / restart path, under a page change or a fade of its own).
			 */
			compareTo(age, { instant = false } = {}) {
				const on = Math.abs(age - story.age.hold.from) < 1e-6;
				if (levels.level !== 'L3' || storyDriven() || on === story.comparing || (handsApi.on && handsApi.sectionBusy)) return Promise.resolve(null);
				if (instant) return Promise.resolve(applyCompare(on));
				return whenWorldFadeIdle().then(() => {
					let shown = null;
					return startWorldFade({ onSwap: () => (shown = applyCompare(on)) }).then((ok) => (ok ? shown : null));
				});
			},
			/** True while the compare shows the hold's start age. */
			get comparing() {
				return story.comparing;
			},
			/** {log} of the compare swaps (audits). */
			compareStatus: () => ({ comparing: story.comparing, modelAge: cutFlow.params.age, holdAge: story.age.value, log: compareLog.slice() }),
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
				story.age.seek(age);
				pushStrip();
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
			/** T-009: the hold lever and its runs (age, clot, tools). */
			lever,
			holdAge,
			holdClot,
			holdTool,
			showLever(on) {
				lever.show(on);
			},
			/** V3.1 (T-009 step 3): the sim's section story (src/sim/section-v31.js). */
			story,
			/** The tear 0..1 (authored by the lesson, about 3 s; F-154 V3.1 (9)). */
			setTear(p) {
				story.setTear(p);
				if (p > 0 && cutName !== 'crack') cutName = 'crack';
				pushStrip();
			},
			/** Skip / entry path: the clot at fill 0..1 at once (no hold). */
			setClot(fill) {
				if (story.tear < 1) story.setTear(1);
				story.clotHold.hold.seek(fill);
				story.setClot(fill, { live: false });
				if (fill >= 1) {
					cutName = 'blocked';
					if (levels.level === 'L3') {
						cutSound = 'blocked';
						blockModelFlow();
					}
				}
				pushStrip();
			},
			/** Skip / entry path: the tools' timeline at v (0..3) at once; with
			 *  `settle` the after-stent timeline plays to its end at once too. */
			setTools(v, { settle = false } = {}) {
				story.tools.hold.seek(v);
				story.tools.set(v);
				if (v >= 2) balloonDone = true;
				if (settle && v >= 3) for (let i = 0; i < 80 && !story.tools.flowBack; i++) story.update(0.1);
				pushStrip();
			},
			get flowBack() {
				return flowBackSeen;
			},
			/**
			 * D-052: the wall close-up of W4 (L3W). `wanted()` true at the
			 * section at the plan's start age before the tear; `enter()` one
			 * world fade L3 -> L3W (lesson cause, cockpit still); `hold()` the
			 * lever on the close-up's own timeline; `leave()` one fade back to
			 * the section at the close-up's age (the section's hold then goes
			 * on from there: holdAge()).
			 */
			closeUp: {
				plan: wallPlan,
				/** The art's zones (close-up frame; audits). */
				zones: wallCu.zones,
				get on() {
					return wallOn;
				},
				wanted: () => levels.level === 'L3' && !storyDriven() && Math.abs(story.age.value - wallPlan.from) < 1e-6,
				async enter() {
					if (!world.cut.closeUp.wanted()) return false;
					wallHold = createHold(wallPlan.from, wallPlan.stops, wallPlan.seconds);
					whitePending = false;
					white.reset();
					const ok = await goTo('L3W', { cause: 'lesson' });
					if (!ok && levels.level !== 'L3W') wallHold = null;
					return ok;
				},
				hold: () => holdWall(),
				/** The close-up's age timeline while L3W is in force (null
				 *  otherwise): what the lever runs there (sound: its progress
				 *  and remaining seconds, instead of story.age.hold). */
				get timeline() {
					return wallOn ? wallHold : null;
				},
				async leave() {
					if (levels.level !== 'L3W') return levels.level === 'L3';
					return goTo('L3', { cause: 'lesson' });
				},
				status: () => wallStatus(),
				/**
				 * V4 W4-01 (bio 2026-12-11 v4-script defect 1): the lining state at
				 * the patch, 0 (works) .. 1 (works less well). Sets the sim's held
				 * share at the patch at once (close-up and section particles) and
				 * eases the art's «Загвар» marks over 1.5 s; Calm view stops the
				 * ease. `hint` 0..1 lifts the patch's cells before the press (hint
				 * 1 of W4-01; ignored once s > 0). Skip: lining(1, 0, { instant:
				 * true }). The press on `Closeup_Lining_Site` calls lining(1)
				 * itself. Call lining(0) when W4-01 starts (until a first call the
				 * sim keeps its default 1 and no mark shows).
				 */
				lining: (s, hint = 0, opts) => setLining(s, hint, opts),
				get liningState() {
					return { target: lining.target, value: lining.value, done: lining.target > 0 && lining.value === lining.target };
				},
				/**
				 * V4 W4-03: the white cell (sim src/sim/closeup-white.js, art
				 * Cell_White_Closeup). start() at L3W (IDLE -> ROLLING: it rolls
				 * along the patch, about 5 s, and waits); press() starts its entry
				 * (the press on `Cell_White_Closeup` calls it; while it still
				 * rolls the press waits for the stop; idempotent); skip() places
				 * it in the wall at once (STUCK); reset() hides it (IDLE). `done`
				 * = STUCK (the lesson's white_in), `state` its state name, `label`
				 * the strip clock key. Calm view stops it.
				 */
				white: {
					start: () => (wallOn ? white.start() : false),
					press: () => whitePress(),
					skip() {
						whitePending = false;
						return white.skip();
					},
					reset() {
						whitePending = false;
						white.reset();
					},
					get done() {
						return white.done;
					},
					get state() {
						return white.state.name;
					},
					get label() {
						return white.state.labelKey;
					},
					/** Audits and tests only: runs the sim's fixed steps for
					 *  `seconds` at once (no frame drawn in between). */
					advance(seconds) {
						for (let t = 0; t < seconds - 1e-9; t += 0.1) {
							white.update(Math.min(0.1, seconds - t));
							if (whitePending && white.state.name === 'ARRESTED') {
								whitePending = false;
								white.press();
							}
						}
						placeWhiteTarget();
						return white.state.name;
					},
					/** Seconds: the roll to its stop; from the press to STUCK. */
					rollSeconds: white.rollSeconds,
					afterPressSeconds: white.afterPressSeconds,
					status: () => whiteStatus(),
				},
				/** Restart of step 1 (the lining unmarked, sim state 0, the
				 *  white cell hidden): the lesson's "Дахин" path. */
				reset() {
					setLining(0, 0, { instant: true });
					whitePending = false;
					white.reset();
				},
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
			/**
			 * «Явах» (UI-145): the cue and the motion, or one fade (the gate).
			 * T-009: `{ lengthS, endFade }`: the ride's length (s; route V
			 * 12-32, default ROUTE_V_RIDE_S) and the fade after the arrival
			 * ('cutaway' = L3, 'L2' / 'heart', 'L0' / 'body', or null: stay).
			 */
			start(source, { lengthS = null, endFade = null } = {}) {
				const ok = ride.start(source, { lengthS });
				if (ok && ride.form === 'motion') startRideAudio(ride.profile, rideSpeedFactor);
				if (ok) {
					rideEndFade = endFade ? { cutaway: 'L3', section: 'L3', heart: 'L2', lad: 'L2', body: 'L0' }[endFade] || endFade : null;
					rideEndPromise = rideEndFade ? new Promise((res) => (rideEndResolve = res)) : Promise.resolve(null);
				}
				return ok;
			},
			/** Resolves with the level after the ride's end fade (null without one). */
			whenEnded() {
				return rideEndPromise;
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
			for (let i = frameWaiters.length - 1; i >= 0; i--) {
				if (--frameWaiters[i].left > 0) continue;
				frameWaiters[i].resolve();
				frameWaiters.splice(i, 1);
			}
			getMonitorReading(reading);
			driver.update(delta, reading);
			HEART_PHASE.value.copy(driver.uniforms.uHeartPhase.value);
			// Nothing is taken while the world glides or rides (UI-150, J.23 ruling 4).
			// hands=1, T-013: at L4 only while H2 stands still (UI-150 as amended, J.33).
			if (handsApi.on) handsApi.update(delta, !gliding && (place !== 'L4' || handsApi.rideHandsOn));
			// The W7 lever never stands beside the rescue's own tools; H6 / H7
			// (hands=1, T-012): the beat is the one writer of the section.
			if (handsApi.on && ((handRescue && handRescue.active) || handsApi.sectionBusy || handsApi.wallBusy)) {
				lever.show(false);
				if (ageDial.group.visible) ageDial.show(false);
				if (replayDial.group.visible) replayDial.show(false);
			}
			lad.update(delta);
			body.syncLad();
			if (heartState === 'blocked' && monitor.setEcgStLevel) monitor.setEcgStLevel(lad.stLevel);
			if (room.bodyRoot.visible) flow.update(delta, driver.state);
			room.update(delta);
			if (cutRoot.visible) {
				cutFlow.update(delta);
				// D-051: the particles at the model's age (writes on a change only).
				ldl.update();
				if (ldl.labels.inView !== ldlInView) {
					ldlInView = ldl.labels.inView;
					pushStrip();
				}
				// V3.1 W7: after the stent the balloon deflates and withdraws,
				// then the flow comes back (the story's own 3 s + the model's ramp).
				story.update(delta);
				if (!flowBackSeen && story.tools.flowBack) {
					flowBackSeen = true;
					// bio 2026-12-10 D-4: «Товчилсон» never shares a frame with
					// the returned flow (one clock at a time, F-154): the
					// shortened label ends in the frame the flow comes back.
					stentRun = false;
					cutName = 'restored';
					cutSound = 'restored';
					returnModelFlow();
					pushStrip();
					stage.emit({ type: 'section', what: 'flow-back' });
				}
			}
			if (wallOn && wallHold) {
				// D-052: the close-up's particles at its age (writes on a change
				// only; nothing while calm).
				if (!(handsApi.on && handsApi.wallBusy)) wallLdl.update(wallHold.value);
				wallSeen.frames++;
				const c = wallLdl.state.crossing;
				if (c > 0) wallSeen.crossingFrames++;
				if (c > wallSeen.maxCrossing) wallSeen.maxCrossing = c;
				if (wallLdl.labels.inView !== wallInView) {
					wallInView = wallLdl.labels.inView;
					pushStrip();
				}
			}
			if (wallOn) {
				// V4 steps 1 and 3 in the close-up (nothing while calm).
				updateLining(delta);
				// hands=1, H5: the close-up's own white cell is held (and hidden)
				// while the hand's cell is on (bio 1.2: ONE cell under the hand).
				if (!handWhiteOn()) {
					white.update(delta);
					if (whitePending && white.state.name === 'ARRESTED') {
						whitePending = false;
						white.press();
					}
					if (v4Targets.Cell_White_Closeup.visible) placeWhiteTarget();
				} else if (whiteCell.mesh.visible) whiteCell.setVisible(false);
			}
			// The dials run their lock-outs (and unlock) wherever they are shown.
			ageDial.update(delta);
			replayDial.update(delta);
			lever.update(delta);
			approach.update(delta);
			const now = performance.now() / 1000;
			ageDial.tick(now);
			replayDial.tick(now);
			lever.tick(now);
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
				legend: { ...legend.status(), want: { ...legendWant } },
				hands: handsApi.on ? handsApi.status() : { on: false },
				room: room.status(),
				heartL2: heartL2.rect,
				flow: flow.report(),
				story: story.status(),
				ldl: ldl.status(),
				wall: wallStatus(),
				cutaway: { state: cutName, age: ageDial.index, limit: ageDial.limit, locked: ageDial.locked, running: ageDial.running, runLog: ageDial.runClock ? ageDial.runClock.log.slice(-6) : null, dialLog: (ageDial.log || []).slice(-6), runLapse, cellsDrawn: cutFlow.labels.cellsDrawn, ages: runs.ages },
				ride: { ...ride.status(), ledger: getRideLedger(), settings: getRideSettings(), events: rideEvents.slice(-12), labels: { M: simRide.labels.magnificationLabel, K: simRide.labels.Klabel, N: simRide.labels.Nlabel, trueDensity: simRide.labels.trueDensity } },
				strip: stage.stripContent,
				notes,
				trueBloodShown,
				events: events.slice(-30),
				fade: { world: WORLD_MIX_UNIFORMS.uWorldFade.value, glass: WORLD_MIX_UNIFORMS.uCalmGlass.value, running: isWorldFadeRunning() },
				bodyLevels: Object.keys(BODY_LEVELS),
				adultRideTest,
				motionPreview,
				approach: { ...approach.status(), form: approachFormWhy(), last: lastGlide, asFade: approachAsFade },
				lever: { kind: leverKind, ...lever.status() },
				podForm: pod.group.userData.podForm,
				podParts: allPodParts.map((o) => `${o.name}:${o.visible ? 'on' : 'off'}`),
				end: endOn,
			};
		},
	};
	/** D-052 report: the close-up's plan, state, particles and log. */
	function wallStatus() {
		const age = wallHold ? wallHold.value : null;
		// Crossings completed inside the close-up's run so far (the sim's
		// pure schedule: touch + crossYears within plan.from .. age).
		let crossed = 0;
		if (age !== null) {
			// V4: only the particles that enter and stay (the others pass over
			// the lining with the blood, sim WALL_LDL heldShare).
			const { entry, times, held } = wallLdl.data;
			for (let i = 0; i < entry.length; i++) {
				const out = entry[i] + times.cross;
				if (held(i) && out > wallPlan.from && out <= age) crossed++;
			}
		}
		return {
			on: wallOn,
			level: levels.level,
			mag: WALL_MAGNIFICATION,
			age: age === null ? null : Math.round(age * 1000) / 1000,
			stretch: wallHold ? wallHold.stretch : null,
			plan: { from: wallPlan.from, to: wallPlan.to, stops: wallPlan.stops.map((x) => Math.round(x * 1000) / 1000), seconds: wallPlan.seconds.map((x) => Math.round(x * 1000) / 1000), MO: wallPlan.MO, yearsPerSecond: wallPlan.yearsPerSecond, crossS: wallPlan.crossS },
			place: { R: WALL_CU.R, elev: WALL_CU.elev, yaw: WALL_CU.yaw, tilt: WALL_CU.tilt },
			crossed,
			seen: { frames: wallSeen.frames, crossingFrames: wallSeen.crossingFrames, maxCrossing: wallSeen.maxCrossing, entries: wallSeen.entries, exits: wallSeen.exits, log: wallSeen.log.slice() },
			ldl: wallLdl.status(),
			slab: wallCu.stats(),
			lining: { target: lining.target, value: Math.round(lining.value * 1000) / 1000, hint: lining.hint, hintShown: Math.round(lining.hintShown * 100) / 100, art: wallCu.stats().lining, sim: wallLdl.status().lining, calls: lining.calls, reachedAt: lining.reachedAt, log: lining.log.slice() },
			white: whiteStatus(),
			targets: Object.fromEntries(Object.entries(v4Targets).map(([id, t]) => [id, { offered: t.visible, ring: v4Rings[id] ? v4Rings[id].visible : null }])),
		};
	}
	function whiteStatus() {
		const P = white.pose;
		const r4 = (x) => Math.round(x * 1e4) / 1e4;
		return { state: white.state.name, label: white.state.labelKey, calm: white.state.calm, drawn: whiteCell.mesh.visible, pending: whitePending, presses: whiteSeen.presses, pose: { x: r4(P.x), z: r4(P.z), cy: r4(P.cy), t: r4(P.t), engulf: r4(P.engulf), visible: P.visible }, at: { x: r4(white.at.x), z: r4(white.at.z) }, rollS: Math.round(white.rollSeconds * 100) / 100, afterPressS: Math.round(white.afterPressSeconds * 100) / 100, stuck: white.state.name === 'STUCK' ? whiteInWall() : null, log: whiteSeen.log.slice() };
	}
	const buildMs = Math.round(performance.now() - t0);
	pushStrip();
	return world;
}
