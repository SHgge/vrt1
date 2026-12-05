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
 * Stand-ins (the art owes them; named, listed in report().standIns): the
 * kit's bin bodies and the five build pieces (simple shapes on the plain
 * std program, no word on them). Nothing else here draws.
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
import { HEART, HEART_PHASE, createHeartModels } from '../bio/heart-model.js';
import { BUILD_ORDER as KIT_ORDER, createBuildKit } from '../core/build-kit.js';
import { STRINGS, fill, groupDigits } from '../lesson/strings.js';
import { WORLD_MIX_UNIFORMS, isWorldFadeRunning } from '../core/fade.js';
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
import { createCardiacDriver, createCutawayFlow, createLensFlow } from '../sim/index.js';
import { magValue, thinValue, timeValue } from './strip-values.js';
import { registerWarmObjects, registerWarmWait } from '../render/warmup.js';
import { applyEnvironment } from '../render/environment.js';
import { createHeartControls } from '../core/heart-controls.js';
import { createLeukoRuffleTexture } from '../bio/small-cells.js';
import { createMagDial } from '../core/dial.js';
import { createMagnifier } from '../core/magnifier.js';
import { createModelRoom } from '../bio/room.js';
import { createRoomTransit } from '../core/room-transit.js';
import { getSessionState } from '../core/session-state.js';
import { hitPlane } from '../core/room-marks.js';
import { stationRows } from '../core/room-stations.js';

const DEG = Math.PI / 180;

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
	b: { sim: 'a', bio: 'stairs', stairs: true },
	c: { sim: 'c', bio: 'blocked' },
	'c-spots': { sim: 'c', bio: 'blocked', spots: true },
	'c-reopened': { sim: 'cr', bio: 'reopened' },
	d: { sim: 'd', bio: 'monthsLater' },
});
/** States whose overlay stands without the supply toggle (the model shows
 *  the consequence; the legend is the overlay's own). */
const OVERLAY_STANDS = new Set(['c', 'c-spots', 'd']);

/** Kit keys of src/core (BUILD_ORDER) <- the lesson's piece names. */
const PIECE_KEY = Object.freeze({ cholesterol: 'cholesterol', white: 'white', platelet: 'platelets', fibrin: 'fibrin', red: 'red' });
/** Stand-in colours of the kit (no word on any; bio owes the look). */
const KIT_COLOURS = Object.freeze({ cholesterol: 0xe6cf96, white: 0xe9e6f0, platelets: 0xc9b8d8, fibrin: 0xf1ece0, red: 0xb8322c, wall: 0xc98c86 });

/** Lens strip: 1 m in view = 1/LMAG m; written in mm with a decimal comma
 *  (two figures) because SCRIPT has no µm form of STRIP.fld.scale.8 yet
 *  (hand-back: a row is owed). */
function mmPerMetre(mag) {
	const mm = 1000 / mag;
	if (mm >= 10) return groupDigits(mm);
	const p = Math.pow(10, 1 - Math.floor(Math.log10(mm)));
	return String(Math.round(mm * p) / p).replace('.', ',');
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
	const hearts = createHeartModels();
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
	const kit = createBuildKit({
		interactions,
		parent: root,
		mode: 'one-press',
		hooks: {
			showPiece: (key, t) => {
				const p = pieces[key];
				if (p) p.visible = t >= 0.5;
			},
			resetPieces: () => {
				for (const k of Object.keys(pieces)) pieces[k].visible = false;
			},
		},
		isReady: ready,
		onEvent: (e) => onKit(e),
	});
	kit.show(false);
	// Stand-in bins and pieces at the kit's places (plain std, fogged).
	const pieces = {};
	const kitGroup = new THREE.Group();
	kitGroup.name = 'Room_KitStandIns';
	kitGroup.visible = false;
	root.add(kitGroup);
	for (const key of Object.keys(KIT_COLOURS)) {
		const c = kit.binCentre(key);
		if (!c) continue;
		const mat = new THREE.MeshStandardMaterial({ name: `Room_KitBinMaterial_${key}`, color: KIT_COLOURS[key], roughness: 0.8 });
		const bin = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.08, 0.1), mat);
		bin.name = `Room_KitBinBody_${key}`;
		bin.position.copy(c).add(new THREE.Vector3(0, -0.02, -0.06));
		bin.userData.standIn = true;
		kitGroup.add(bin);
	}
	KIT_ORDER.forEach((key, i) => {
		const c = kit.zoneCentre(i);
		const mat = new THREE.MeshStandardMaterial({ name: `Model_BuildPieceMaterial_${key}`, color: KIT_COLOURS[key], roughness: 0.7 });
		const m = new THREE.Mesh(new THREE.SphereGeometry(0.018, 16, 10), mat);
		m.name = `Model_BuildPiece_${key}`;
		m.position.copy(c).add(new THREE.Vector3(0, 0, -0.02));
		m.visible = false;
		m.userData.standIn = true;
		pieces[key] = m;
		kitGroup.add(m);
	});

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

	// S0-04 (U01): the artery down the front on EITHER heart (SCENES U.6),
	// one flat target over each heart's LAD locator, facing E.
	let ladArmed = false;
	const ladTargets = {};
	const ladPlanes = [];
	root.updateMatrixWorld(true);
	const eye = new THREE.Vector3(0, 1.2, 0);
	for (const key of ['healthy', 'patient']) {
		const h = hearts[key];
		const p = h.locator.getWorldPosition(new THREE.Vector3());
		const d = p.distanceTo(eye);
		const s = 2 * d * Math.tan(2 * DEG);
		const plane = hitPlane(s, s, `Model_Heart_${key === 'healthy' ? 'Healthy' : 'Patient'}_LAD`);
		plane.position.copy(p).lerp(eye, 0.04);
		plane.lookAt(eye);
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
	const reading = {};
	/** True once an inset / lens of the very small vessels exists. */
	const smallVesselsShown = false;

	function setCut(name, { t = 20 } = {}) {
		const s = CUT_STATES[name];
		if (!s) throw new Error(`u01-room: unknown cutaway state "${name}"`);
		cutName = name;
		cutaway.setState(s.bio);
		flow.seek(s.sim, { t, age: s.age });
		if (name !== 'fragment') cutaway.setFragment(-1);
		fragmentRun = -1;
		magnifier.setRoomState(s.budget);
		if (s.stations) magnifier.setStations(stationRows(s.stations));
		// The sound follows a CHANGE of state only (the block cue is 3 s).
		if (name !== soundState) {
			soundState = name;
			if (name === 'blocked') blockModelFlow();
			else setModelFlow({ flow: s.flow }, 0.4);
		}
		if (roomStripOn) pushStrip();
	}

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
		whatIf = state !== 'a' && state !== 'b';
		if (roomStripOn) pushStrip();
	}

	function crossCut(key, t) {
		const h = hearts[key];
		if (!h) return;
		h.setDissolve(t < 0.5 ? t * 2 : (1 - t) * 2);
		h.setCut(t >= 0.5);
	}

	// ── Room strip (UI-121: row 1 = the step's ACTIVE exhibit) ───────────
	function stripValues() {
		if (lensOpenAt) {
			const L = lensFlow.labels;
			return [magValue(L.magnification), fill('STRIP.fld.scale.8', { MM: mmPerMetre(L.magnification) })[0], timeValue('slow', L.Klabel), thinValue(L.Nlabel)];
		}
		if (exhibit === 'hearts') {
			const time = heartState === 'd' ? STRINGS['STRIP.fld.time.10'] : STRINGS['STRIP.fld.time.2'];
			return [magValue(HEART.magnification), fill('STRIP.fld.scale.8', { MM: mmPerMetre(HEART.magnification) })[0], time, thinValue(0)];
		}
		const L = flow.labels;
		const time = L.key === 'flowHidden' || L.key === 'still' || !L.cellsDrawn ? STRINGS['STRIP.fld.time.1'] : timeValue('slow', L.Klabel);
		return [magValue(CUTAWAY.magnification), fill('STRIP.fld.scale.8', { MM: groupDigits(L.mmPerMetre) })[0], time, thinValue(0)];
	}
	function noteList() {
		const n = [];
		if (lensOpenAt) {
			if (lensFlow.labels.eddyShown || lensOpenAt === 'after') n.push(STRINGS['NOTE.note.3']);
			n.push(fill('NOTE.note.30', { CN: String(flow.labels.CN) })[0]);
			return n;
		}
		if (exhibit === 'hearts') {
			if (whatIf) n.push(STRINGS['NOTE.note.33']);
			if (heartState !== 'a' && heartState !== 'b') n.push(STRINGS['NOTE.note.31']);
			if (heartState === 'd') n.push(STRINGS['NOTE.note.36']);
			if (!n.length) n.push(STRINGS['NOTE.note.32']);
			return n;
		}
		// NOTE.note.34 belongs to the inset of very small vessels drawn
		// larger (SCENES U.5 S3-12); no such inset is built yet (bio / sim
		// owe it), so the note is not claimed for anything in view.
		if (cutName === 'fragment' && smallVesselsShown) n.push(STRINGS['NOTE.note.34']);
		if (whatIf) n.push(STRINGS['NOTE.note.33']);
		if (flow.labels.cellsDrawn && CUT_STATES[cutName].flow > 0) {
			n.push(fill('NOTE.note.30', { CN: String(flow.labels.CN) })[0], STRINGS['NOTE.note.35']);
		} else n.push(STRINGS['NOTE.note.32']);
		return n;
	}
	function pushStrip() {
		notes = noteList();
		stage.setStrip({ values: stripValues(), note: notes[notesTurn % notes.length] || '' });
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
			lensFlow.open(e.station);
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
		if (e.type === 'place') {
			buildPlace(e.step + 1, { object: pieces[e.key] || kitGroup });
			if (e.step === KIT_ORDER.length - 1) playCue('SND-UI-DONE');
		} else if (e.type === 'wrong') buildNotYet(e.step, { object: pieces[KIT_ORDER[e.step]] || kitGroup });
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
		const build = st.bench === 'build';
		hearts.group.visible = !build;
		kitGroup.visible = build;
		kit.show(false);
		if (build) {
			setCut('build');
			resetBuild();
			kit.start();
		} else if (st.model) setCut(st.model);
		if (st.patient) setHeart(st.patient);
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
					if (state.model) setCut(state.model);
					if (state.patient) setHeart(state.patient);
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
				const ok = await transit.fadeToRoom({ bench: 'exhibit', model: 'today', patient: 'a', exhibit: 'hearts' });
				hearts.patient.setScar(0);
				await transit.whenRoomSettled();
				return ok;
			},
			/** The exhibit bench again under one world fade (after S5-05). */
			toExhibit: async (state = {}) => {
				if (!kitGroup.visible) return parts.room.backToModel('S5-03', state);
				const ok = await transit.fadeToRoom({ bench: 'exhibit', patient: 'a', ...state });
				await transit.whenRoomSettled();
				return ok;
			},
			activeMag: (stepId) => (ACTIVE_HEARTS.has(stepId) ? HEART.magnification : CUTAWAY.magnification),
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
			get state() {
				return cutName;
			},
			/** The age dial on the model (S2-11; RC-11: blood still haze while
			 *  a run plays). */
			setAge(age, running) {
				cutaway.setAge(age);
				flow.setAge(age);
				flow.setFlowHidden(!!running);
				if (!running) {
					const named = AGE_STATE[Math.round(age)];
					if (named) setCut(named);
				}
			},
			setTrueBlood(on) {
				cutaway.setTrueBlood(on);
				flow.setTrueBlood(on);
			},
			/** S3-12 mark 1: the piece leaves through the far end (6 s lapse). */
			startFragment() {
				setCut('fragment');
				flow.fragment.start({ lapse: 'auto' });
				fragmentRun = 0;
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
		heartModels: hearts,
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
				magnifier: magnifier.status(),
				hearts: heartCtl.status(),
				kit: kit.status(),
				transit: transit.status(),
				events: events.slice(-20),
				N: CUTAWAY_CELLS.N,
				lensMag: lensFlow.labels.magnification,
				standIns: ['Room_KitBinBody_*', 'Model_BuildPiece_*'],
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
