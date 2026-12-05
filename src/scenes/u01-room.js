/**
 * @file The Update 01 model room as the lesson composes it (owner:
 * lesson-designer; T-007 Wave B2; SCENES part U, D-018..D-027). Built only
 * with `?preview=1&u01=1`, in the boot chunk `boot-room` (render 2.5), and
 * every root registered for the warm-up before `warmUp` (rule R-W).
 *
 * Parts, each from its owner's API note (docs/agent/tasks/T-007-api-*.md):
 *   src/bio   the room (logo poster, D-019; its atlas behind
 *             registerWarmWait, render 4.1 item 7), the cutaway LAD at 40x,
 *             the two hearts (Bio_HeartModel), the barrel lens
 *   src/sim   the cutaway's blood (art section + states), the lens
 *             population, the cardiac cycle driver on the audio beat clock
 *   src/core  the room transit (world fades, Glass Calm), the magnifier,
 *             the heart controls and pad, the build kit (one press,
 *             D-024), a two-mark time dial for S3-12
 *   src/audio the room, the stands, the stairs, the lens, the build cues
 *   src/render applyEnvironment + setBioLightPreset in the covered frame of
 *             every room <-> inside change (render 4.2 item 4)
 *
 * The scene scripts see it as `env.u01` (the contract of
 * src/scenes/u01-exhibits.js): room, cutaway, magnifier, hearts, timeDial,
 * bins. Each emits the events the steps wait for through `stage.emit`
 * with `action: true` only when a student's press caused them.
 *
 * State names (one table for bio and sim): the lesson uses the sim's
 * names (age15 ... today, crack, paleClot, redClot, blocked, fragment,
 * healed, wire, balloon, stent, restored, build) plus path65typical /
 * path65slow (the S5-03 illustrations); `CUT_STATES` maps each to bio's
 * and sim's name.
 *
 * Kit (S5-05): src/bio/build-kit-art.js (trays, pieces, BUILD_PLAN runs
 * on the cutaway); Scene 4's 40x tools are built by world4.js.
 */
import * as THREE from 'three';
import {
	STATES as BIO_STATES,
	CUTAWAY,
	CUTAWAY_CELLS,
	createCutawayCellMaterials,
	createCutawayModel,
	cutawaySection,
} from '../bio/cutaway.js';
import { BUILD_PLAN, createBuildKitArt } from '../bio/build-kit-art.js';
import { HEART, HEART_PHASE, createHeartModels } from '../bio/heart-model.js';
import { BUILD_ORDER as KIT_ORDER, createBuildKit } from '../core/build-kit.js';
import { STATION_TABLE, stationRows } from '../core/room-stations.js';
import { STRINGS, fill, groupDigits } from '../lesson/strings.js';
import { WORLD_MIX_UNIFORMS, isWorldFadeRunning } from '../core/fade.js';
import { ageClock, lapseValue, magValue, thinValue } from './strip-values.js';
import { applyRoomStockLights, setBioLightPreset } from '../bio/lighting.js';
import {
	blockModelFlow,
	buildNotYet,
	buildPlace,
	closeLens,
	dockAudio,
	getMonitorReading,
	openLens,
	playCue,
	resetBuild,
	returnModelFlow,
	setHeartStands,
	setModelAnchor,
	setModelFlow,
	setSelectedHeart,
	setStairs,
	undockAudio,
} from '../audio/engine.js';
import { createBarrelLens, createLensCellMaterials } from '../bio/lens.js';
import { createHeartModelsGLB, loadHeartGeometryGLB } from '../bio/heart-glb.js';
import { createLadTarget, fitHeartGroup, heartFitRows } from '../core/heart-fit.js';
import { registerWarmObjects, registerWarmWait } from '../render/warmup.js';
import { applyEnvironment } from '../render/environment.js';
// src/sim (cardiac, cutaway, lens) module by module, never through its
// barrel src/sim/index.js: the barrel also re-exports the sim audits, which
// would land in this chunk (QA recheck MJ-1).
import { createCardiacDriver } from '../sim/cardiac.js';
import { createCutawayFlow } from '../sim/cutaway.js';
import { createHeartControls } from '../core/heart-controls.js';
import { createHeartGauges } from '../core/heart-gauges.js';
import { createLensFlow } from '../sim/lens.js';
import { createLeukoRuffleTexture } from '../bio/small-cells.js';
import { createMagDial } from '../core/dial.js';
import { createMagnifier } from '../core/magnifier.js';
import { createModelRoom } from '../bio/room.js';
import { createRoomLegend } from '../core/room-legend.js';
import { createRoomTransit } from '../core/room-transit.js';
import { createTrueBloodStand } from '../core/true-blood-stand.js';
import { getSessionState } from '../core/session-state.js';
import { hitPlane } from '../core/room-marks.js';

const DEG = Math.PI / 180;
/** D-034: the E-003 GLB hearts (false = procedural fallback). */
const HEARTS_GLB = true;

/** Lesson state name -> bio state, sim state (+ age), budget id (PERF_BUDGET
 *  D.6), stations offered, model flow sound. */
const CUT_STATES = Object.freeze({
	age15: { bio: 'healthy15', sim: 'age15', budget: 'R-room', stations: 'open', flow: 1 },
	age25: { bio: 'mark25', sim: 'age25', budget: 'R-room', stations: 'open', flow: 1 },
	age35: { bio: 'mark35', sim: 'age35', budget: 'R-room', stations: 'open', flow: 1 },
	age45: { bio: 'mark45', sim: 'age45', budget: 'R-room', stations: 'open', flow: 1 },
	age55: { bio: 'mark55', sim: 'age55', budget: 'M-narrow', stations: 'open', flow: 1 },
	today: { bio: 'today', sim: 'today', budget: 'M-narrow', stations: 'open', flow: 1 },
	crack: { bio: 'crack', sim: 'crack', budget: 'M-narrow', stations: 'open', flow: 0.7 },
	paleClot: { bio: 'paleClot', sim: 'paleClot', budget: 'M-narrow', stations: 'open', flow: 0.7 },
	redClot: { bio: 'redClot', sim: 'redClot', budget: 'M-clot-lens', stations: 'blocked', flow: 0.7 },
	blocked: { bio: 'blocked', sim: 'blocked', budget: 'M-clot-lens', stations: 'blocked', flow: 0 },
	fragment: { bio: 'fragment', sim: 'fragment', budget: 'M-clot-lens', stations: 'blocked', flow: 0.7 },
	healed: { bio: 'healed', sim: 'healed', budget: 'M-narrow', stations: 'open', flow: 1 },
	wire: { bio: 'wire', sim: 'wire', budget: 'M-stent', stations: 'blocked', flow: 0 },
	balloon: { bio: 'balloon', sim: 'balloon', budget: 'M-stent', stations: 'blocked', flow: 0 },
	stent: { bio: 'stent', sim: 'stent', budget: 'M-stent', stations: 'blocked', flow: 0 },
	restored: { bio: 'restored', sim: 'restored', budget: 'M-stent', stations: 'open', flow: 1 },
	build: { bio: 'build', sim: 'build', budget: 'R5-build', stations: null, flow: 0 },
	path65typical: { bio: 'path65typical', sim: 'age45', age: 48, budget: 'R-room', stations: 'open', flow: 1 },
	path65slow: { bio: 'path65slow', sim: 'age35', age: 38, budget: 'R-room', stations: 'open', flow: 1 },
});
/** Ages of the U01 dial marks -> the nearest named state (S2-11). */
const AGE_STATE = Object.freeze({ 15: 'age15', 25: 'age25', 35: 'age35', 45: 'age45', 55: 'age55', 65: 'today' });

/** Heart states of the lesson -> sim driver state, bio overlay-mode state. */
const HEART_STATE = Object.freeze({
	a: { sim: 'a', bio: 'rest' },
	// S3-12 mark 1 (bio Wave C B1, F-190 round 5): an EARLIER moment, blood
	// flowing past a partial clot; only the 2-3 spots in the overlay code,
	// the territory NOT hatched, the gauge at rest.
	'a-spots': { sim: 'a', bio: 'rest', spots: true },
	b: { sim: 'a', bio: 'stairs', stairs: true },
	c: { sim: 'c', bio: 'blocked' },
	'c-spots': { sim: 'c', bio: 'blocked', spots: true },
	'c-reopened': { sim: 'cr', bio: 'reopened' },
	d: { sim: 'd', bio: 'monthsLater' },
});
/** States whose overlay stands without the supply toggle (the model shows
 *  the consequence; the legend is the overlay's own). */
const OVERLAY_STANDS = new Set(['c', 'c-spots', 'a-spots', 'd']);
/** Heart states of the "what if" (SCENES U.4: NOTE.note.33); the flag is
 *  kept by the steps, so S3-12 mark 2 (state a) still carries it. */
const WHAT_IF_STATES = new Set(['c', 'c-spots', 'a-spots', 'c-reopened', 'd']);
/** States in which the patient's gauge differs from rest (NOTE.note.31). */
const GAUGE_NOTE_STATES = new Set(['c', 'c-spots', 'c-reopened', 'd']);
/** Cutaway states without «Бодит цус» (no open blood to show: the bench,
 *  Scene 4's tools in the blocked channel). */
const TRUE_BLOOD_NEVER = new Set(['build', 'wire', 'balloon', 'stent', 'blocked']);
/** BUILD_PLAN end states (bio names) -> the lesson's state names: the
 *  bench model after each placement (api-bio 8.2). */
const BENCH_STATE = Object.freeze({ build: 'build', mark25: 'age25', mark45: 'age45', today: 'today', paleClot: 'paleClot', redClot: 'redClot' });
/** One number rule for every computed value on the room strip (bio
 *  Wave C m-7): four digits plain («1000×», «3000×», «1000× удаан»),
 *  five and more grouped («20 000×»), as SCRIPT spells S0-06.cap.4. */
const num = (n) => groupDigits(n, { plain4: true });
function slowValue(K) {
	return fill('STRIP.fld.time.3', { F: num(K) })[0];
}

/** Kit keys of src/core (BUILD_ORDER) <- the lesson's piece names. */
const PIECE_KEY = Object.freeze({ cholesterol: 'cholesterol', white: 'white', platelet: 'platelets', fibrin: 'fibrin', red: 'red' });

/** Model strip: 1 m in view = 1000/MAG mm (STRIP.fld.scale.8). */
function mmPerMetre(mag) {
	return num(1000 / mag);
}
/** Lens strip (bio Wave C m-1, F-185 round 5 (h)): «1 м={UM} мкм»
 *  (STRIP.fld.scale.9), UM = 1 000 000 / the magnification SHOWN (two
 *  significant figures), a whole number: 333 at 3000×. */
function umPerMetre(shownMag) {
	return num(Math.round(1e6 / shownMag));
}

/**
 * @param {{ scene: THREE.Scene, stage: object, interactions: object,
 *   cockpit: THREE.Object3D, tier?: object }} o
 */
export function createU01Room({ scene, stage, interactions, cockpit }) {
	const t0 = performance.now();
	const root = new THREE.Group();
	root.name = 'U01_RoomWorld';
	scene.add(root);

	// ── src/bio ──────────────────────────────────────────────────────────
	const room = createModelRoom();
	root.add(room.group);
	// The atlas (logo decode) is awaited by the warm-up (render 4.1 item 7).
	registerWarmWait(room.ready, 'Room_Atlas');
	const cutaway = createCutawayModel();
	root.add(cutaway.group);
	// D-034: the E-003 upright baked hearts (src/bio/heart-glb.js, the same
	// API). The GLB loads asynchronously; until it resolves (inside the
	// boot warm-up: registerWarmWait below) the procedural hearts stand in
	// with every state applied, then `adoptHearts` swaps them. HEARTS_GLB
	// false = the procedural hearts only (fallback if the GLB breaks an
	// audit or fails to load).
	let hearts = createHeartModels();
	root.add(hearts.group);
	const barrel = createBarrelLens();
	const ruffle = createLeukoRuffleTexture();

	// ── src/sim ──────────────────────────────────────────────────────────
	const flow = createCutawayFlow({
		ruffle,
		cellMaterials: createCutawayCellMaterials({ ruffle }),
		art: { section: cutawaySection, states: BIO_STATES },
	});
	cutaway.anchors.frame.add(flow.group);
	const lensFlow = createLensFlow({ cutaway: flow, ruffle, cellMaterials: createLensCellMaterials({ ruffle }) });
	barrel.content.add(lensFlow.group);
	const driver = createCardiacDriver();

	// ── src/core ─────────────────────────────────────────────────────────
	// Inside worlds are hidden by the scripts' own swap hooks (`onSwap` of
	// the state), so the transit knows only the room.
	const restoreFns = [];
	const transit = createRoomTransit({
		scene,
		room: { root, restore: (state) => restore(state) },
		insides: {},
		onEnvironment: (where) => setBioLightPreset(where === 'room' ? 'room' : 'inside'),
		onEvent: (e) => events.push(`${e.type}:${e.from === undefined ? '' : e.from}>${e.to}`),
	});
	const events = [];
	let inRoom = true;
	const ready = () => inRoom && root.visible && transit.roomReady();

	let free = false;
	const magnifier = createMagnifier({
		interactions,
		parent: root,
		lens: barrel.group,
		isReady: ready,
		onEvent: (e) => onLens(e),
	});
	// Not offered until a step arms it (src/core starts enabled; a hidden
	// but enabled station would take the ray from every target behind it).
	magnifier.setEnabled(false);
	const heartCtl = createHeartControls({
		interactions,
		parent: root,
		padParent: cockpit,
		side: stage.controlSide,
		labelSets: 1,
		isReady: ready,
		hooks: {
			setSupply: (level) => {
				supplyLevel = level;
			},
			setSelected: (key) => setSelectedHeart(key),
			setCrossCut: (key, t) => crossCut(key, t),
		},
		onEvent: (e) => onHeart(e),
	});
	// S5-05 (bio Wave C B4; api-bio 8.2): the art's kit - six trays that
	// show what each piece IS, the pieces at their spots on the cut face,
	// and each placement PLAYS the cutaway's own states (BUILD_PLAN; the
	// pieces shrink into the wall, none rests in the lumen). Zones are the
	// art's spots on the cut face (xr's default zones lay in the channel).
	const kitArt = createBuildKitArt({ cutaway, ruffle });
	const kit = createBuildKit({
		interactions,
		parent: root,
		mode: 'one-press',
		zones: kitArt.zones,
		hooks: kitArt.hooks,
		isReady: ready,
		onEvent: (e) => onKit(e),
	});
	kit.show(false);
	kitArt.placeBins((key) => kit.binCentre(key));
	root.add(kitArt.group);
	kitArt.show(false);
	const kitGroup = kitArt.group;

	// S3-12's time dial: two marks drawn as pictures (a small piece; a
	// covered crack), no world fade, no words (UI-43).
	const timeDialObj = createMagDial({
		interactions,
		side: stage.controlSide,
		marks: 3,
		id: 'timedial-s312',
		name: 'Cockpit_TimeDialS312',
		fade: false,
		drawFace: drawTimeFace,
		onStep: (index, source) => {
			playCue('SND-DIAL-DETENT');
			if (source) stage.emit({ type: 'timedial', index, action: true });
		},
	});
	timeDialObj.group.visible = false;
	cockpit.add(timeDialObj.group);
	stage.addSlotObject(timeDialObj, 'control');

	// «Бодит цус» (QA M-1, D-033 (3)): xr's stand target on the cutaway
	// (src/core/true-blood-stand.js); one press toggles the true-size view
	// (cells hidden, the opaque red fluid face; F-010, bio round 2). A free
	// tool: it completes nothing (UI-77); S0-09 shows S0-09.fbr.1 on "on".
	const stand = createTrueBloodStand({
		interactions,
		parent: root,
		isReady: ready,
		onEvent: (e) => {
			if (e.type !== 'true-blood') return;
			applyTrueBlood(e.on);
			if (e.cause === 'press') {
				playCue('SND-UI-TOGGLE', { variant: e.on ? 'on' : 'off' });
				stage.emit({ type: 'true-blood', on: e.on, action: true });
			}
		},
	});
	let trueBloodShown = false;
	// The "blood pushed per beat" bars above the hearts (bio Wave C M-1,
	// F-189; digits on the healthy one only, G-172 - the widget's default)
	// and the overlay legend between them (M-2; never a word on a heart).
	const gauges = createHeartGauges({ parent: root });
	gauges.show(false);
	const legend = createRoomLegend({
		parent: root,
		rows: {
			enough: { swatch: 'none', text: STRINGS['ROOM.call.1'] },
			short: { swatch: 'hatch', text: STRINGS['ROOM.call.2'] },
			scar: { swatch: 'stipple', text: STRINGS['S4-06.call.1'] },
		},
	});
	legend.show(false);

	// S0-04 (U01): the artery down the front on EITHER heart (SCENES U.6),
	// one flat target over each heart's LAD locator, facing E.
	let ladArmed = false;
	const ladTargets = {};
	const ladPlanes = [];
	root.updateMatrixWorld(true);
	const eye = new THREE.Vector3(0, 1.2, 0);
	const ladBase = {};
	/** The LAD target over a heart's locator, 2 x 2 degrees, facing E
	 *  (again when the GLB hearts arrive; hidden then, never moved shown). */
	function placeLad(key, plane) {
		root.updateMatrixWorld(true);
		const p = hearts[key].locator.getWorldPosition(new THREE.Vector3());
		const sz = 2 * p.distanceTo(eye) * Math.tan(2 * DEG);
		plane.position.copy(p).lerp(eye, 0.04);
		plane.lookAt(eye);
		plane.scale.setScalar(sz / ladBase[key]);
	}
	for (const key of ['healthy', 'patient']) {
		const h = hearts[key];
		const p = h.locator.getWorldPosition(new THREE.Vector3());
		const d = p.distanceTo(eye);
		const s = 2 * d * Math.tan(2 * DEG);
		ladBase[key] = s;
		const plane = hitPlane(s, s, `Model_Heart_${key === 'healthy' ? 'Healthy' : 'Patient'}_LAD`);
		placeLad(key, plane);
		// Hidden while not offered: the ray goes to the NEAREST plane,
		// offered or not (api-core "Rules every user must keep").
		plane.visible = false;
		ladPlanes.push(plane);
		root.add(plane);
		ladTargets[key] = interactions.registerTarget({
			id: `heart-LAD-${key}`,
			mesh: plane,
			throughPanels: true,
			enabled: () => ladArmed && ready(),
			onPress: () => stage.emit({ type: 'press', id: 'heart-LAD', heart: key, action: true }),
		});
	}

	registerWarmObjects([root, timeDialObj.group, heartCtl.pad.mesh]);

	// ── State ────────────────────────────────────────────────────────────
	let cutName = 'today';
	let soundState = null;
	let heartState = 'a';
	let supplyLevel = 0;
	let calm = false;
	let exhibit = 'cutaway';
	let stairsWait = null;
	let lensOpenAt = null;
	let fragmentRun = -1;
	let notesTurn = 0;
	let notes = [];
	let roomStripOn = false;
	let whatIf = false;
	/** The age-run label while a run of the model's age plays (S2-11,
	 *  S2-90, S5-03): ageClock() of the run's authored lengths, else null. */
	let runLapse = null;
	/** Last state of "the model's enlarged cells are in view" (D-033 (1)). */
	let cellsWas = null;
	const cellListeners = [];
	/** «Бодит цус» (D-033 (3)): offered as a free toggle from S0-09 on. */
	let trueBloodFree = false;
	let trueBloodOn = false;
	/** The scar legend entry (S4-06.call.1) stands from S4-06.cap.4 on. */
	let scarLegend = false;
	/** A placement of S5-05 plays on the bench: a model animation, no
	 *  clock claimed (STRIP.fld.time.8 «Загвар»; bio m-5 «Зогссон» after). */
	let buildRun = false;
	/** S5-05's bench is set; the bench model's state (BUILD_PLAN ends). */
	let onBench = false;
	let benchState = null;
	const reading = {};
	/** True once an inset / lens of the very small vessels exists. */
	const smallVesselsShown = false;
	let gaugeOn = null;
	let legendKey = null;

	function setCut(name, { t = 20 } = {}) {
		const s = CUT_STATES[name];
		if (!s) throw new Error(`u01-room: unknown cutaway state "${name}"`);
		cutName = name;
		cutaway.setState(s.bio);
		flow.seek(s.sim, { t, age: s.age });
		if (name !== 'fragment') cutaway.setFragment(-1);
		fragmentRun = -1;
		magnifier.setRoomState(s.budget);
		// M-4 (QA): the station SET changes only between open and blocked.
		if (s.stations && s.stations !== stationSet) {
			stationSet = s.stations;
			magnifier.setStations(stationRows(s.stations));
		}
		if (trueBloodOn && TRUE_BLOOD_NEVER.has(name)) setTrueBlood(false);
		if (lensOpenAt) barrel.setContent(lensOpenAt, cutaway.params);
		// The sound follows a CHANGE of state only (the block cue is 3 s).
		if (name !== soundState) {
			soundState = name;
			if (name === 'blocked') blockModelFlow();
			else setModelFlow({ flow: s.flow }, 0.4);
		}
		if (roomStripOn) pushStrip();
	}
	let stationSet = null;

	function setHeart(state) {
		const h = HEART_STATE[state];
		if (!h) throw new Error(`u01-room: unknown heart state "${state}"`);
		heartState = state;
		driver.setHeartState(h.sim);
		driver.setSpots(!!h.spots);
		hearts.patient.setState(h.bio === 'stairs' ? 'rest' : h.bio);
		hearts.patient.setSpots(!!h.spots);
		hearts.healthy.setState('rest');
		if (h.stairs) driver.setStairs(true);
		else if (driver.state && driver.state.stairs) {
			driver.setStairs(false);
			setStairs(false);
		}
		// The "what if" frame is set by the steps (bio Wave C B1): a what-if
		// heart state turns it on; only the steps turn it off.
		if (WHAT_IF_STATES.has(state)) whatIf = true;
		if (state !== 'd') scarLegend = false;
		if (roomStripOn) pushStrip();
	}

	/** The model's true-size view as the stand says (its event). */
	function applyTrueBlood(on) {
		if (trueBloodOn === !!on) return;
		trueBloodOn = !!on;
		cutaway.setTrueBlood(trueBloodOn);
		flow.setTrueBlood(trueBloodOn);
		if (roomStripOn) pushStrip();
	}
	/** The lesson sets it (skip, restore, a state without open blood). */
	function setTrueBlood(on) {
		if (stand.on !== !!on) stand.set(!!on, on ? 'lesson' : 'reset');
		else applyTrueBlood(on);
	}

	function crossCut(key, t) {
		const h = hearts[key];
		if (!h) return;
		h.setDissolve(t < 0.5 ? t * 2 : (1 - t) * 2);
		h.setCut(t >= 0.5);
	}

	/** The model's enlarged cells are drawn and in view (UI-121; the same
	 *  test as the audit: the room and the cutaway shown, cells drawn). */
	function cellsInView() {
		return inRoom && root.visible && cutaway.group.visible && flow.labels.cellsDrawn;
	}

	// ── Room strip (UI-121: row 1 = the step's ACTIVE exhibit) ───────────
	function stripValues() {
		if (lensOpenAt) {
			const L = lensFlow.labels;
			return [magValue(L.magnification), fill('STRIP.fld.scale.9', { UM: num(L.umPerMetre || umPerMetre(L.magnification)) })[0], slowValue(L.Klabel), thinValue(L.Nlabel)];
		}
		if (exhibit === 'hearts') {
			const time = heartState === 'd' ? STRINGS['STRIP.fld.time.10'] : STRINGS['STRIP.fld.time.2'];
			return [magValue(HEART.magnification), fill('STRIP.fld.scale.8', { MM: mmPerMetre(HEART.magnification) })[0], time, thinValue(0)];
		}
		const L = flow.labels;
		let time;
		// bio Wave C B2 / QA M-8: a run of the model's age is a TIME-LAPSE
		// (F-153 round 5): «Секундэд {MO} сар» / «Секундэд {Y} жил».
		// The sim's time mode (api-sim 0.4): 'ageLapse' (the run's own
		// runs, or the sim's dial runs), 'slow' (also the S3-12 fragment
		// run at its lapse K, still slower than real: «{K}× удаан»),
		// 'still', 'hidden'.
		const mode = L.timeMode;
		if (runLapse || mode === 'ageLapse') time = lapseValue(runLapse || ageClock(L.ageLapse.runs));
		else if (onBench && buildRun) time = STRINGS['STRIP.fld.time.8'];
		// The bench (bio m-5) and a stopped channel: nothing moves.
		else if (onBench || mode === 'still') time = STRINGS['STRIP.fld.time.1'];
		// «Бодит цус»: the fluid face, the model's clock runs on.
		else if (mode === 'slow' || trueBloodOn) time = slowValue(L.Klabel);
		else time = STRINGS['STRIP.fld.time.1'];
		return [magValue(CUTAWAY.magnification), fill('STRIP.fld.scale.8', { MM: mmPerMetre(CUTAWAY.magnification) })[0], time, thinValue(0)];
	}
	/**
	 * The note list (one slot; the list takes turns per page). D-033 (1):
	 * NOTE.note.30 stands ALONE in every frame in which the model's cells
	 * are drawn and the lens is closed (UI-121); the lens carries its own
	 * NOTE.note.35 (bio m-2; NOTE.note.3 while the back-eddy shows); every
	 * other note waits for a frame without model cells.
	 */
	function noteList() {
		const n = [];
		if (lensOpenAt) {
			if (lensFlow.labels.eddyShown || lensOpenAt === 'after') n.push(STRINGS['NOTE.note.3']);
			n.push(STRINGS['NOTE.note.35']);
			return n;
		}
		if (cellsInView()) return [fill('NOTE.note.30', { CN: String(flow.labels.CN) })[0]];
		if (exhibit === 'hearts') {
			if (whatIf) n.push(STRINGS['NOTE.note.33']);
			if (GAUGE_NOTE_STATES.has(heartState)) n.push(STRINGS['NOTE.note.31']);
			if (heartState === 'd') n.push(STRINGS['NOTE.note.36']);
			if (!n.length) n.push(STRINGS['NOTE.note.32']);
			return n;
		}
		// An age run: the flow hidden (NOTE.note.7) and the typical ages.
		if (runLapse || flow.labels.timeMode === 'ageLapse') return [STRINGS['NOTE.note.7'], STRINGS['NOTE.note.12']];
		// NOTE.note.34 belongs to the inset of very small vessels drawn
		// larger (SCENES U.5 S3-12); no such inset is built yet (bio / sim
		// owe it), so the note is not claimed for anything in view.
		if (cutName === 'fragment' && smallVesselsShown) n.push(STRINGS['NOTE.note.34']);
		if (whatIf) n.push(STRINGS['NOTE.note.33']);
		if (!n.length) n.push(STRINGS['NOTE.note.32']);
		return n;
	}
	function pushStrip() {
		notes = noteList();
		stage.setStrip({ values: stripValues(), note: notes[notesTurn % notes.length] || '' });
	}
	/** The legend of the supply overlay beside the hearts (bio Wave C M-2):
	 *  ROOM.call.1 / .2 whenever the overlay is on or stands; S4-06.call.1
	 *  in state (d) from S4-06.cap.4 on. Never a word on a heart. Only in
	 *  steps whose exhibit is the hearts (UI_RULES J.14 (4); QA recheck
	 *  r-1): the plate covers the cutaway's upper end ring and counts as
	 *  both callouts. */
	function legendEntries() {
		if (!inRoom || !hearts.group.visible || exhibit !== 'hearts') return null;
		const overlay = supplyLevel > 0.01 || OVERLAY_STANDS.has(heartState) || heartState === 'b' || heartState === 'c-reopened';
		if (!overlay) return null;
		const e = ['enough', 'short'];
		if (heartState === 'd' && scarLegend) e.push('scar');
		return e;
	}
	// Notes take turns per page change, never on a timer (UI-48).
	stage.onShow(() => {
		if (!roomStripOn || !inRoom) return;
		notesTurn++;
		pushStrip();
	});

	// ── Events from the controllers ──────────────────────────────────────
	function onLens(e) {
		if (e.type === 'lens-open') {
			lensOpenAt = e.station;
			// The art's picture of this station for the model's state
			// (api-bio 8.1: else every station shows the throat).
			barrel.setContent(e.station, cutaway.params);
			// The spot's x from xr's one station table (api-sim 0.2).
			lensFlow.open(e.station, { x: STATION_TABLE[e.station] ? STATION_TABLE[e.station].x : undefined });
			const fast = e.station === 'throat' && (cutName === 'today' || cutName === 'healed' || cutName === 'age55');
			openLens({ object: barrel.group, speed: fast ? 2 : 1, flow: CUT_STATES[cutName].flow > 0 ? 1 : 0 });
			if (roomStripOn) pushStrip();
			if (e.source) stage.emit({ type: 'magnifier', station: e.station, n: e.n, action: true });
		} else if (e.type === 'lens-close') {
			lensOpenAt = null;
			lensFlow.close();
			closeLens();
			if (roomStripOn) pushStrip();
			if (e.source) stage.emit({ type: 'magnifier-close', station: e.station, action: true });
		}
	}
	function onHeart(e) {
		if (e.type === 'pad-press') stage.emit({ type: 'press', id: e.id, action: !!e.source });
		else if (e.type === 'select') {
			playCue('SND-UI-PRESS');
			stage.emit({ type: 'press', id: e.key === 'healthy' ? 'Model_Heart_Healthy' : 'Model_Heart_Patient', action: !!e.source });
		} else if (e.type === 'stairs') {
			driver.setStairs(e.on);
			setStairs(e.on);
			if (e.on) playCue('SND-UI-TOGGLE', { variant: 'on' });
		} else if (e.type === 'stairs-settled' && stairsWait) {
			const w = stairsWait;
			stairsWait = null;
			w();
		}
	}
	let kitWaiter = null;
	function onKit(e) {
		if (e.type === 'place' || e.type === 'step-end') {
			buildRun = e.type === 'place';
			if (roomStripOn) pushStrip();
		}
		if (e.type === 'place') {
			buildPlace(e.step + 1, { object: kitGroup });
			if (e.step === KIT_ORDER.length - 1) playCue('SND-UI-DONE');
		} else if (e.type === 'wrong') buildNotYet(e.step, { object: kitGroup });
		if (e.type === 'step-end') {
			// The model at the step's end state, the piece gone; the
			// lesson's state name follows the bench model.
			kitArt.endStep(e.step);
			const end = BUILD_PLAN[e.step] ? BUILD_PLAN[e.step].end : null;
			benchState = BENCH_STATE[Array.isArray(end) ? end[0] : end] || benchState;
		}
		if (kitWaiter) kitWaiter(e);
		stage.emit({ type: `kit-${e.type}`, step: e.step, key: e.key, count: e.count, action: e.type === 'place' || e.type === 'wrong' ? !e.skipped : false });
	}

	// ── Restore under the complete fade (xr review 3) ────────────────────
	function restore(state) {
		const st = state || {};
		if (typeof st.onSwap === 'function') st.onSwap();
		for (const fn of restoreFns) fn(st);
		inRoom = true;
		root.visible = true;
		magnifier.reset();
		magnifier.setEnabled(free);
		heartCtl.reset();
		heartCtl.show(false);
		lensOpenAt = null;
		runLapse = null;
		buildRun = false;
		// The toggles are reset on every return (xr review 3); the gauges
		// redraw from the driver's value next frame.
		if (trueBloodOn) setTrueBlood(false);
		stand.reset();
		gauges.reset();
		const build = st.bench === 'build';
		hearts.group.visible = !build;
		onBench = build;
		benchState = build ? 'build' : null;
		kitArt.show(build);
		kit.show(false);
		if (build) {
			setCut('build');
			resetBuild();
			kit.start();
		} else if (st.model) setCut(st.model);
		if (st.patient) setHeart(st.patient);
		if (st.whatIf !== undefined) whatIf = !!st.whatIf;
		exhibit = st.exhibit || 'cutaway';
		roomStripOn = true;
		notesTurn = 0;
		pushStrip();
	}

	/** Leaves the room for an inside world in the covered frame of that
	 *  world's own fade (S0-06's last mark, world2 / world3 `show`). */
	function leave({ environment = 'inside' } = {}) {
		if (!inRoom) {
			if (environment === 'inside') {
				applyEnvironment(scene, 'inside');
				setBioLightPreset('inside');
			}
			return;
		}
		inRoom = false;
		root.visible = false;
		magnifier.reset();
		heartCtl.reset();
		heartCtl.show(false);
		kit.show(false);
		lensOpenAt = null;
		runLapse = null;
		if (trueBloodOn) setTrueBlood(false);
		roomStripOn = false;
		applyEnvironment(scene, environment);
		setBioLightPreset(environment === 'room' ? 'room' : 'inside');
		dockAudio({ fade: 0.5 });
	}

	/** Shows the room at once, without a fade of its own: the boot frame
	 *  and C1-01 (behind the opaque calm glass, UI-13). */
	function showNow(state = {}) {
		const wasIn = inRoom;
		applyEnvironment(scene, 'room');
		setBioLightPreset('room');
		restore(state);
		if (!wasIn) undockAudio({ fade: 0.5 });
	}

	const ACTIVE_HEARTS = new Set(['S0-07', 'S3-11', 'S4-06', 'S4-10']);
	const parts = {
		room: {
			/** ONE world fade to the room in the step's result state (no fade
			 *  when the room is already in view: the state is set at once). */
			async backToModel(stepId, state = {}) {
				exhibit = ACTIVE_HEARTS.has(stepId) ? 'hearts' : 'cutaway';
				if (inRoom && root.visible) {
					if (state.onSwap) state.onSwap();
					// A step starts with nothing selected (QA m-8: "start this
					// scene again" kept the heart selection).
					heartCtl.reset();
					heartCtl.show(false);
					if (state.model) setCut(state.model);
					if (state.patient) setHeart(state.patient);
					if (state.whatIf !== undefined) whatIf = !!state.whatIf;
					roomStripOn = true;
					pushStrip();
					return true;
				}
				undockAudio({ fade: 0.5 });
				const ok = await transit.fadeToRoom({ ...state, exhibit });
				await transit.whenRoomSettled();
				return ok;
			},
			toBench: async () => {
				const ok = await transit.fadeToRoom({ bench: 'build' });
				await transit.whenRoomSettled();
				return ok;
			},
			toToday: async () => {
				const ok = await transit.fadeToRoom({ bench: 'exhibit', model: 'today', patient: 'a', exhibit: 'hearts', whatIf: false });
				hearts.patient.setScar(0);
				await transit.whenRoomSettled();
				return ok;
			},
			/** The exhibit bench again under one world fade (after S5-05). */
			toExhibit: async (state = {}) => {
				if (!onBench) return parts.room.backToModel('S5-03', state);
				const ok = await transit.fadeToRoom({ bench: 'exhibit', patient: 'a', ...state });
				await transit.whenRoomSettled();
				return ok;
			},
			/** A state change IN the room under one world fade (the room
			 *  restored in `state`): S3-12's marks, so the model never
			 *  visibly shrinks a clot (bio Wave C B1, ART_BIBLE K.2.5 11).
			 *  Resolves when the fade has ended. */
			async fadeTo(state = {}) {
				return transit.fadeToRoom({ exhibit, ...state });
			},
			activeMag: (stepId) => (ACTIVE_HEARTS.has(stepId) ? HEART.magnification : CUTAWAY.magnification),
			/** The "what if" frame (NOTE.note.33), kept by the steps. */
			setWhatIf(on) {
				whatIf = !!on;
				if (roomStripOn) pushStrip();
			},
			/** The model's enlarged cells are in view (D-033 (1)); `onCells`
			 *  hears every change (Scene 4's own strip). */
			cellsInView: () => cellsInView(),
			onCells: (fn) => cellListeners.push(fn),
			/** S4-06.cap.4 on: the scar entry of the legend (S4-06.call.1). */
			setScarLegend(on) {
				scarLegend = !!on;
			},
			setExhibit(which) {
				exhibit = which;
				if (roomStripOn) pushStrip();
			},
			/** The calm panel's lines in the room during the "what if"
			 *  (CALM.pan.5, S3-05 to the end of S4-06; finding S-12). */
			setWhatIfCalm(on) {
				stage.setCalmLines(on ? [STRINGS['CALM.pan.5/1'] || '', STRINGS['CALM.pan.5/2'] || ''].filter(Boolean) : null);
			},
			armLad(on) {
				ladArmed = !!on;
				for (const pl of ladPlanes) pl.visible = ladArmed;
				hearts.patient.setLocator(false);
				hearts.healthy.setLocator(false);
			},
			hintLad(on) {
				hearts.healthy.setLocator(!!on);
				hearts.patient.setLocator(!!on);
			},
			leave,
			showNow,
			/** C1-01 / C2-01: the swap to the room behind the OPAQUE calm
			 *  glass (UI-13; no fade of its own). If the glass is not
			 *  opaque within 2 s (a skipped pause), one world fade instead. */
			async swapBehindGlass(state = {}) {
				for (let i = 0; i < 40 && WORLD_MIX_UNIFORMS.uCalmGlass.value < 1; i++) await new Promise((r) => setTimeout(r, 50));
				if (WORLD_MIX_UNIFORMS.uCalmGlass.value >= 1) {
					showNow(state);
					return true;
				}
				return parts.room.backToModel(state.step || 'C1-01', state);
			},
			onRestore: (fn) => restoreFns.push(fn),
			get inRoom() {
				return inRoom;
			},
			pushStrip: () => {
				roomStripOn = true;
				pushStrip();
			},
			stripOff: () => {
				roomStripOn = false;
			},
		},
		cutaway: {
			setState: (name) => setCut(name),
			/** The lesson's state name; on S5-05's bench the bench model's
			 *  (it follows the placements: build ... redClot). */
			get state() {
				return onBench ? benchState : cutName;
			},
			/** The bio cutaway itself (Scene 4's 40x tools, api-bio 8.3). */
			get model() {
				return cutaway;
			},
			/** The age dial on the model (S2-11; RC-11: blood still haze while
			 *  a run plays). */
			/** `lapse` = ageClock() of the run's authored lengths (the dial's
			 *  runs, S2-90's and S5-03's run): the strip's time value while
			 *  the run plays (bio Wave C B2, F-153 round 5). The strip is
			 *  pushed at the run's start and end only (never per frame). */
			setAge(age, running, lapse = null) {
				cutaway.setAge(age);
				flow.setAge(age);
				flow.setAgeRun(!!running);
				const was = runLapse;
				runLapse = running ? lapse : null;
				if (!running) {
					const named = AGE_STATE[Math.round(age)];
					if (named) setCut(named);
				}
				if (!!was !== !!runLapse && roomStripOn) pushStrip();
			},
			setTrueBlood: (on) => setTrueBlood(on),
			/** «Бодит цус» offered as the room's free toggle from now on
			 *  (D-033 (3)); `false` withdraws it (Scene 0 again). */
			offerTrueBlood(on) {
				trueBloodFree = !!on;
				if (!on && trueBloodOn) setTrueBlood(false);
			},
			get trueBlood() {
				return trueBloodOn;
			},
			/** S3-12 mark 1: the piece leaves through the far end (6 s lapse). */
			startFragment() {
				if (cutName !== 'fragment') setCut('fragment');
				flow.fragment.start({ lapse: 'auto' });
				fragmentRun = 0;
				if (roomStripOn) pushStrip();
			},
			mag: () => CUTAWAY.magnification,
			/** The model's lumen at the upstream station, cm (S0-06.cap.6 {LW}). */
			lumenCm: () => Math.round(CUTAWAY.r0 * 2 * 100),
			N: () => flow.labels.CN,
			flowReturn: () => {
				flow.flowReturn();
				returnModelFlow();
			},
			show(on) {
				cutaway.group.visible = !!on;
				// Its museum stand goes with it (QA recheck r-4: the end
				// cheeks and the ring arm stood beside the hearts). The
				// stand is merged into Room_Graphite / Room_Satin
				// (src/bio/room.js "cutaway stand"); src/bio owes
				// `showModelStand(on)`, used here once it exists.
				if (room.showModelStand) room.showModelStand(!!on);
				// Its stations go with it (they would catch the ray).
				if (!on) {
					if (magnifier.isOpen) magnifier.close('lesson');
					magnifier.setEnabled(false);
				}
			},
		},
		magnifier: {
			/** Offers the stations with `station` marked. Disarming while the
			 *  lens is open keeps it open (src/core closes an open lens when
			 *  disabled): the step's page about it follows, and `close()` at
			 *  the step's completion closes and disables (finding S-11). */
			arm(station, on) {
				magnifier.setMarked(on ? station : null);
				if (on || free) magnifier.setEnabled(true);
				else if (!magnifier.isOpen) magnifier.setEnabled(false);
			},
			/** A free tool at a checkpoint (stations offered, nothing waits). */
			setFree(on) {
				free = !!on;
				if (free || !magnifier.isOpen) magnifier.setEnabled(free);
			},
			/** The skip path: opens at `station` without a press. */
			open(station) {
				magnifier.setEnabled(true);
				return magnifier.open(station);
			},
			close() {
				magnifier.close('step');
				if (!free) magnifier.setEnabled(false);
			},
			get isOpen() {
				return magnifier.isOpen;
			},
			/** The lens shows the cap IN SECTION at the cap station (bio
			 *  Wave C B3, F-185 round 5 (i)): sim + art build it in the fix
			 *  round; S2-11 offers the lens on the cap only when true. */
			showsCapSection: () => !!lensFlow.labels && 'capSection' in lensFlow.labels,
			/** The lens shows the cap in section NOW (S2-06.cap.2 may
			 *  stand only while true; api-sim 0.2). */
			get capSectionShown() {
				return !!(lensFlow.labels && lensFlow.labels.capSection);
			},
		},
		hearts: {
			setState(which, state) {
				if (which === 'patient') setHeart(state);
				else hearts.healthy.setState('rest');
			},
			armPad(on, offered = {}) {
				heartCtl.show(!!on);
				heartCtl.setOffered({ select: true, labels: false, supply: true, stairs: true, crossCut: false, ...offered });
			},
			offer: (o) => heartCtl.setOffered(o),
			armSelect(on) {
				heartCtl.show(!!on);
				heartCtl.setOffered({ select: true, labels: false, supply: false, stairs: false, crossCut: false });
			},
			hint: (k) => heartCtl.setHinted(k),
			select: (key) => heartCtl.select(key),
			/** Resolves when the stairs ramp has settled (about 8 beats). */
			stairs() {
				if (heartCtl.stairsOn && heartCtl.stairsLevel >= 1) return Promise.resolve();
				return new Promise((resolve) => {
					stairsWait = resolve;
				});
			},
			pressStairs: () => heartCtl.press('stairs'),
			pressSupply: () => heartCtl.press('supply'),
			get supplyOn() {
				return heartCtl.supplyOn;
			},
			get stairsOn() {
				return heartCtl.stairsOn;
			},
		},
		timeDial: {
			show(on) {
				timeDialObj.group.visible = !!on;
			},
			set: (i) => timeDialObj.set(i),
			setLimit: (n) => timeDialObj.setLimit(n),
			setHinted: (on) => timeDialObj.setHinted(on),
		},
		bins: {
			arm(on) {
				kit.show(!!on);
			},
			dim() {},
			/** Waits for the next kit event of `types`. */
			next(types) {
				return new Promise((resolve) => {
					kitWaiter = (e) => {
						if (!types.includes(e.type)) return;
						kitWaiter = null;
						resolve(e);
					};
				});
			},
			place: (piece) => {
				const key = PIECE_KEY[piece] || piece;
				if (kit.done || !kit.skipStep()) return Promise.resolve();
				return parts.bins.next(['step-end']).then(() => key);
			},
			finishAll: () => kit.finishAll(6),
			get step() {
				return kit.step;
			},
			get done() {
				return kit.done;
			},
			order: KIT_ORDER,
			pieceKey: PIECE_KEY,
		},
	};

	setHeartStands({ healthy: hearts.healthy.group, patient: hearts.patient.group });
	setModelAnchor(cutaway.mesh);
	setCut('today');
	setHeart('a');

	/** Once at boot, before the warm-up (render rule R-L): the stock lights
	 *  of the whole lesson take the room values; the room environment. */
	function boot() {
		applyRoomStockLights(scene.getObjectByName('Light_Key'), scene.getObjectByName('Light_Hemisphere'));
		applyEnvironment(scene, 'room');
		setBioLightPreset('room');
		inRoom = true;
		root.visible = true;
	}

	function update(delta) {
		const now = performance.now() / 1000;
		getMonitorReading(reading);
		driver.update(delta, reading);
		HEART_PHASE.value.copy(driver.uniforms.uHeartPhase.value);
		const sCalm = getSessionState().calm;
		if (sCalm !== calm) {
			calm = sCalm;
			flow.setCalm(calm);
			lensFlow.setCalm(calm);
			driver.setFrozen(calm);
		}
		for (const key of ['healthy', 'patient']) {
			const src = driver.hearts[key].uniforms;
			const u = hearts[key].material.uniforms;
			u.uContract.value.copy(src.uContract.value);
			u.uScar.value = src.uScar.value.x;
			u.uSupply.value.copy(src.uSupply.value);
			const stands = key === 'patient' && OVERLAY_STANDS.has(heartState);
			const lvl = Math.max(supplyLevel, stands ? 1 : 0);
			const code = driver.hearts[key].overlay.lad || 1;
			hearts[key].setOverlay(lvl, code);
		}
		// «Бодит цус» offered: from S0-09 on, in the room, the cutaway in
		// view with open blood (D-033 (3)).
		const tbOffer = trueBloodFree && inRoom && root.visible && !onBench && cutaway.group.visible && !TRUE_BLOOD_NEVER.has(cutName);
		if (tbOffer !== trueBloodShown) {
			trueBloodShown = tbOffer;
			stand.show(tbOffer);
		}
		stand.update(delta);
		// D-033 (1): the strip follows "model cells in view" at once.
		const cells = cellsInView();
		if (cells !== cellsWas) {
			cellsWas = cells;
			if (roomStripOn) pushStrip();
			for (const fn of cellListeners) fn(cells);
		}
		updateWidgets();
		if (!root.visible) return;
		flow.update(delta);
		if (lensOpenAt && magnifier.reveal === 1) lensFlow.update(delta);
		if (fragmentRun >= 0 && !calm) {
			fragmentRun += delta;
			const st = flow.fragment.state;
			cutaway.setFragment(st.phase === 'gone' ? -1 : Math.min(0.999, fragmentRun / 6));
		}
		magnifier.update(delta, now);
		heartCtl.update(delta, now);
		heartCtl.tick(now);
		kit.update(delta, now);
		timeDialObj.update(delta);
		timeDialObj.plate.setTime(now);
	}

	/** Gauges and legend: the gauge writes only on a visible change (the
	 *  widget's own rule); the legend's rows and show only on a change. */
	function updateWidgets() {
		const on = inRoom && root.visible && hearts.group.visible;
		if (on !== gaugeOn) {
			gaugeOn = on;
			gauges.show(on);
		}
		if (on) for (const key of ['healthy', 'patient']) gauges.setValue(key, driver.hearts[key].gauge.ml);
		const e = legendEntries();
		const k = e ? e.join('|') : '';
		if (k !== legendKey) {
			legendKey = k;
			legend.setRows(e || []);
			legend.show(!!e);
		}
	}

	/** D-034: the GLB hearts take the procedural ones' place, every state
	 *  carried over (heart state, spots, scar, visibility, stands). */
	function adoptHearts([next, geo]) {
		const old = hearts;
		const shown = old.group.visible;
		root.remove(old.group);
		next.group.visible = shown;
		root.add(next.group);
		// xr's upright layout (api-core "Upright hearts"): centre each
		// visible heart on its yaw at HEARTS.D, ONCE, before it is drawn.
		fitHeartGroup(next.healthy, 'healthy', root);
		fitHeartGroup(next.patient, 'patient', root);
		// The art's thin mounts follow the fitted hearts (once, at set-up).
		if (room.setHeartMounts) room.setHeartMounts([next.healthy.group.position, next.patient.group.position]);
		root.updateMatrixWorld(true);
		heartFit = heartFitRows(next, root);
		if (heartFit.some((r) => r && r.ok === false)) console.warn('[u01-room] heart fit rows not ok:', heartFit.filter((r) => r && r.ok === false));
		hearts = next;
		setHeart(heartState);
		hearts.patient.setScar(old.patient.material.uniforms.uScar.value);
		setHeartStands({ healthy: hearts.healthy.group, patient: hearts.patient.group });
		// The S0-04 targets: xr's strips along the LAD (in front of the
		// heart proxies), hidden while not offered; same ids and names.
		['healthy', 'patient'].forEach((key, i) => {
			const lad = createLadTarget({ heart: hearts[key], key, frame: root, ladPath: geo && geo.extras ? geo.extras.lad : null });
			const oldPlane = ladPlanes[i];
			root.remove(oldPlane);
			oldPlane.geometry.dispose();
			interactions.unregisterTarget(ladTargets[key]);
			lad.mesh.visible = ladArmed;
			root.add(lad.mesh);
			ladPlanes[i] = lad.mesh;
			ladTargets[key] = interactions.registerTarget({ ...ladTargets[key], mesh: lad.mesh });
		});
		old.geometry.dispose();
		if (old.sliceGeometry) old.sliceGeometry.dispose();
		old.healthy.material.dispose();
		old.patient.material.dispose();
		heartSource = next.source || 'glb';
	}
	let heartSource = 'procedural';
	let heartFit = null;
	if (HEARTS_GLB)
		registerWarmWait(
			Promise.all([createHeartModelsGLB(), loadHeartGeometryGLB()]).then(adoptHearts, (err) => console.warn('[u01-room] GLB hearts not loaded, procedural hearts kept:', err && err.message)),
			'Heart_GLB',
		);

	const buildMs = Math.round(performance.now() - t0);
	return {
		root,
		parts,
		transit,
		kit,
		magnifier,
		heartCtl,
		driver,
		flow,
		lensFlow,
		cutawayModel: cutaway,
		/** The hearts in use (the GLB ones once loaded, D-034). */
		get heartModels() {
			return hearts;
		},
		barrel,
		boot,
		update,
		/** Hook for the play driver: the target of a station / bin / pad. */
		targetIds: () => ({
			stations: magnifier.targets().map((t) => t.id),
			pad: heartCtl.targets().map((t) => t.id),
			bins: kit.targets().map((t) => t.id),
		}),
		report() {
			return {
				buildMs,
				inRoom,
				visible: root.visible,
				cutaway: cutName,
				heart: heartState,
				exhibit,
				lens: lensOpenAt,
				whatIf,
				trueBlood: { offered: trueBloodShown, on: trueBloodOn },
				runLapse: runLapse ? lapseValue(runLapse) : null,
				legend: legendEntries(),
				gauges: gauges.status(),
				legendPlate: legend.status(),
				stand: stand.status(),
				strip: stage.stripContent,
				magnifier: magnifier.status(),
				hearts: heartCtl.status(),
				kit: kit.status(),
				transit: transit.status(),
				events: events.slice(-20),
				N: CUTAWAY_CELLS.N,
				lensMag: lensFlow.labels.magnification,
				bench: onBench ? benchState : null,
				heartSource,
				heartFitOk: heartFit ? heartFit.every((r) => !r || r.ok !== false) : null,
				lensPatch: barrel.patch || null,
				flow: {
					key: flow.labels.key,
					cellsDrawn: flow.labels.cellsDrawn,
					meshes: flow.group.children.filter((c) => c.isMesh).map((c) => `${c.name}:${c.visible ? 1 : 0}:${c.count}`),
					age: cutaway.params.age,
					bioState: cutaway.params.state,
				},
				fragmentRun,
			};
		},
	};
}

/** S3-12 dial face: rest (a square), a small piece (a dot with a trail),
 *  a covered crack (an arc over a line); no words (UI-43). */
function drawTimeFace(ctx, layout) {
	const { centre, radius, marks } = layout;
	ctx.strokeStyle = '#B9C1C9';
	ctx.lineWidth = 6;
	ctx.beginPath();
	ctx.arc(centre, centre, radius, 0, Math.PI * 2);
	ctx.stroke();
	ctx.strokeStyle = '#F0EDE4';
	ctx.fillStyle = '#F0EDE4';
	ctx.lineWidth = 4;
	ctx.lineCap = 'round';
	for (const m of marks) {
		const { x, y } = m;
		ctx.beginPath();
		if (m.index === 0) {
			ctx.fillRect(x - 10, y - 10, 20, 20);
		} else if (m.index === 1) {
			ctx.arc(x + 6, y, 6, 0, Math.PI * 2);
			ctx.fill();
			ctx.beginPath();
			ctx.moveTo(x - 14, y);
			ctx.lineTo(x - 3, y);
			ctx.stroke();
		} else {
			ctx.moveTo(x - 13, y + 7);
			ctx.lineTo(x + 13, y + 7);
			ctx.stroke();
			ctx.beginPath();
			ctx.arc(x, y + 7, 11, Math.PI, 0);
			ctx.stroke();
		}
	}
}

/** Free-tool and step guards for the scripts (nothing is offered while a
 *  fade runs). */
export function roomIdle() {
	return !isWorldFadeRunning();
}
