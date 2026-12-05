/**
 * @file The magnifier of the cutaway model (Update 01; owner: xr-
 * interaction-engineer; lens look: cell-lookdev-artist ART_BIBLE K.4, form A
 * barrel, D-026; lens population: hemodynamics-sim-engineer).
 *
 * UI_RULES UI-124 and review 4.1:
 *   - Five SNAP STATIONS along the open channel of the cut face (yaw -9,
 *     -4.5, 0, +4.5, +9; elevation +3; 3.5 x 3.5 degree hit areas, 1
 *     degree apart). Hovering a station shows its drawn ring (the hover
 *     tick in the hovering hand is the interaction system's, UI-66). A
 *     station the step points at is MARKED (`setMarked`): its ring stays
 *     and pulses at 0.5 Hz (UI-80 hinted, UI-84).
 *   - A PRESS on a station opens ONE round lens IN PLACE over 0.2 s (a
 *     visibility cut at 0.1 s, render B1.3 item 6; never an iris, a growth from a point or a zoom: RC-10,
 *     UI-14): 12 degrees outer at 1.40 m (0.29 m), centre elevation +3.5,
 *     centre yaw = the station's clamped to +-5 (a small drawn tick on the
 *     rim points at a clamped station). The press-accepted pulse is the
 *     interaction system's (0.6 / 50 ms).
 *   - A press ON the lens (the whole 12-degree lens is one target) closes
 *     it by the same fade in place; so does `close('step')` when the step
 *     ends (the lesson asks: S0-09 closes it on completion, finding S-11).
 *     While it is open the stations are inert (the lens covers them): one
 *     lens at a time, close then press.
 *   - Hidden in every calm state (the glass is opaque; render review 4:
 *     count 0) and FOUND OPEN again on "continue" (UI-124). Any world fade
 *     CLOSES it before the first frame of the fade (K.4.2, render review
 *     4: "hidden before the first frame of any world fade").
 *   - Opening completes nothing by itself (UI-77): the lesson reads the
 *     `lens-open` event and decides (S0-09, S2-11 step conditions).
 *
 * The lens object is the art's (`lens` option: an Object3D whose local
 * frame has the rim plane at z = 0 facing +Z and the barrel along -Z; the
 * magnifier cuts its `visible` at the middle of the 0.2 s ramp (render
 * B1.3: no blended fade) and calls an optional `userData.setReveal(t)`
 * 0..1 with the ramp; optionally
 * `userData.content` for the miniature and `userData.update(delta)`);
 * without it a stand-in barrel is built (src/core/room-placeholders.js).
 * The magnifier only positions it (in the frame the fade starts, never
 * while it is visible), drives its reveal and owns the hit area.
 *
 * Exports for the sim (lens population) and the sound: `getMagnifierStation()`
 * (module level), `magnifier.station`, `magnifier.lensFrame()`, events.
 *
 *   createMagnifier({ interactions, parent, lens, stations, isReady, onEvent })
 *     -> { open(key, source?), close(cause), setStations(list),
 *          setEnabled(on), setRoomState(budgetId), setMarked(key), reset(), update(delta, now),
 *          station, isOpen, reveal, lensFrame(), content, stationsGroup,
 *          lens, targets(), status(), dispose() }
 *   events: { type: 'station-hover', key, on } | { type: 'lens-open', station,
 *     n, source } | { type: 'lens-close', station, cause } | { type:
 *     'lens-closed', station } (fade finished) | { type: 'lens-hidden', on }
 */
import * as THREE from 'three';

import { LENS, MODEL_BAND, STATIONS, eyeDistance, faceEye, modelToSeat, roomPoint, spanAt } from './room-layout.js';
import { MARK_COLORS, hitPlane, markMaterial, markMesh, pulse, ringGeometry } from './room-marks.js';
import { createLens as createLensPlaceholder } from './room-placeholders.js';
import { getSessionState } from './session-state.js';
import { isWorldFadeRunning } from './fade.js';
import { spanMetres } from './layout.js';

let currentStation = null;

/** Budget states in which the lens is never offered (render B1.3 item 5: P25 would pass 150 k per eye). */
export const LENS_NEVER_IN = Object.freeze(['M-stent', 'R5-build']);

/** The open lens's station key (null when closed): for the sound and the sim. */
export function getMagnifierStation() {
	return currentStation;
}

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/**
 * @param {{ interactions: object, parent: object, lens?: object | null,
 *   stations?: Array<{ key: string, n?: number, yaw: number }>,
 *   isReady?: () => boolean, onEvent?: (e: object) => void }} o
 */
export function createMagnifier({ interactions, parent, lens = null, stations = STATIONS.list, isReady = () => !isWorldFadeRunning(), onEvent = () => {} }) {
	const lensDist = Math.hypot(LENS.D, LENS.D * Math.tan((LENS.elev * Math.PI) / 180));
	const outerM = spanMetres(LENS.outerDeg, lensDist);
	const pictureM = spanMetres(LENS.pictureDeg, lensDist);
	const lensObj = lens || createLensPlaceholder({ outerM, pictureM, depthM: LENS.depthM });
	lensObj.visible = false;
	parent.add(lensObj);
	// Render B1.3 item 6: open and close are a VISIBILITY CUT at the middle
	// of the 0.2 s ramp (no blended fade: no program key may change); the
	// root is invisible whenever the lens is not shown (count 0). The art's
	// `userData.setReveal(t)` still hears the ramp (e.g. its miniature's
	// counts at 0 / 1), never an opacity.
	const setReveal = (t) => {
		lensObj.visible = t >= 0.5;
		if (lensObj.userData.setReveal) lensObj.userData.setReveal(t);
	};
	setReveal(0);

	// The rim's hover outline and the clamp tick (world marks, UI-122).
	const hoverMat = markMaterial(MARK_COLORS.cyan);
	const rimHover = markMesh(ringGeometry(LENS.outerDeg + 0.5, 0.25, lensDist, 64), hoverMat, 'Model_Lens_Hover');
	rimHover.visible = false;
	const tick = markMesh(new THREE.PlaneGeometry(spanMetres(0.25, lensDist), spanMetres(1.2, lensDist)), markMaterial(MARK_COLORS.cyan), 'Model_Lens_Tick');
	tick.visible = false;
	const lensHit = hitPlane(outerM, outerM, 'Model_Lens_Hit');
	const lensMarks = new THREE.Group();
	lensMarks.name = 'Model_Lens_Marks';
	// The lens's hit area exists only while the lens is open: a closed lens
	// must not catch a ray meant for the model behind it.
	lensHit.visible = false;
	lensMarks.add(rimHover, tick, lensHit);
	parent.add(lensMarks);

	const stationsGroup = new THREE.Group();
	stationsGroup.name = 'Model_Cutaway_Stations';
	parent.add(stationsGroup);

	let list = [];
	let wanted = true;
	let blockedBy = null;
	let enabled = true;
	let marked = null;
	let open = false;
	let station = null;
	let stationYaw = 0;
	let reveal = 0;
	let revealTarget = 0;
	let hiddenBy = null; // 'calm' | 'fade' | null
	let opens = 0;
	let closes = 0;
	const eventLog = [];

	function emit(e) {
		eventLog.push({ t: Math.round(performance.now()) / 1000, ...e, source: e.source ? e.source.hand || e.source.kind : undefined });
		if (eventLog.length > 60) eventLog.shift();
		try {
			onEvent(e);
		} catch (err) {
			console.error('[PAGE_ERROR] magnifier listener failed:', err);
		}
	}

	const stationTargets = [];

	function buildStations(next) {
		for (const s of stationTargets) {
			interactions.unregisterTarget(s.target);
			s.group.removeFromParent();
		}
		stationTargets.length = 0;
		// Rows of src/core/room-stations.js ({ key, n, x, yawDeg }); a row
		// with only `yaw` is placed by its angle.
		list = next.slice(0, 5).map((s, i) => {
			const x = Number.isFinite(s.x) ? s.x : MODEL_BAND.D * Math.tan(((s.yaw || 0) * Math.PI) / 180);
			return { key: s.key, n: s.n || i + 1, x, yaw: (Math.atan2(x, MODEL_BAND.D) * 180) / Math.PI };
		});
		for (const s of list) {
			const p = modelToSeat(s.x, 0, 0, new THREE.Vector3());
			// 5 mm in front of the cut face, towards E.
			const g = new THREE.Group();
			g.name = `Model_Cutaway_Station_${s.n}`;
			g.position.copy(p);
			faceEye(g);
			g.translateZ(0.005);
			const size = spanAt(STATIONS.sizeDeg, p);
			const plane = hitPlane(size, size, `Model_Cutaway_Station_${s.n}_Hit`);
			const dist = eyeDistance(p);
			const ringMat = markMaterial(MARK_COLORS.cyan);
			const ring = markMesh(ringGeometry(STATIONS.sizeDeg, STATIONS.ringLineDeg, dist), ringMat, `Model_Cutaway_Station_${s.n}_Ring`);
			ring.visible = false;
			g.add(plane, ring);
			stationsGroup.add(g);
			const entry = { ...s, group: g, plane, ring, ringMat, hover: false };
			entry.target = {
				id: `Model_Cutaway_Station_${s.n}`,
				mesh: plane,
				kind: 'press',
				throughPanels: true,
				enabled: () => enabled && !open && reveal === 0 && hiddenBy === null && isReady(),
				onHover: (on) => {
					entry.hover = on;
					refreshRings();
					emit({ type: 'station-hover', key: entry.key, on });
				},
				onPress: (source) => magnifier.open(entry.key, source),
			};
			interactions.registerTarget(entry.target);
			stationTargets.push(entry);
		}
		refreshRings();
	}

	function refreshRings() {
		const usable = enabled && !open && reveal === 0 && hiddenBy === null;
		for (const s of stationTargets) {
			s.ring.visible = usable && (s.hover || s.key === marked);
			if (s.key !== marked) s.ringMat.color.setHex(MARK_COLORS.cyan);
		}
	}

	const lensTarget = {
		id: 'Model_Lens',
		mesh: lensHit,
		kind: 'press',
		throughPanels: true,
		enabled: () => open && reveal === 1 && hiddenBy === null && isReady(),
		onHover: (on) => {
			rimHover.visible = on && open;
		},
		onPress: (source) => magnifier.close('press', source),
	};
	interactions.registerTarget(lensTarget);

	/** Puts the lens over a station: only while it is not visible. */
	function placeLens(yaw) {
		const cy = clamp(yaw, -LENS.yawClamp, LENS.yawClamp);
		for (const o of [lensObj, lensMarks]) {
			roomPoint(cy, LENS.elev, LENS.D, o.position);
			faceEye(o);
		}
		const clamped = Math.abs(cy - yaw) > 1e-6;
		tick.visible = false;
		if (clamped) {
			// The tick on the rim's side towards the station.
			const sx = Math.sign(yaw - cy);
			tick.position.set(sx * (outerM / 2 + spanMetres(0.6, lensDist)), 0, 0);
			tick.rotation.set(0, 0, 0);
		}
		lensMarks.userData.clamped = clamped;
		return cy;
	}

	function updateCurrent() {
		currentStation = open ? station : null;
	}

	const magnifier = {
		lens: lensObj,
		stationsGroup,
		get content() {
			return lensObj.userData.content || null;
		},
		get station() {
			return open ? station : null;
		},
		get isOpen() {
			return open;
		},
		get reveal() {
			return reveal;
		},
		/** Opens the lens at a station (a press, or the lesson's skip path). */
		open(key, source = null) {
			const s = stationTargets.find((e) => e.key === key);
			if (!s || !enabled || open || reveal > 0 || hiddenBy !== null) return false;
			open = true;
			station = s.key;
			stationYaw = placeLens(s.yaw);
			revealTarget = 1;
			opens++;
			rimHover.visible = false;
			interactions.makeInert(lensTarget, LENS.fadeS + 0.3);
			lensHit.visible = true;
			refreshRings();
			updateCurrent();
			emit({ type: 'lens-open', station: s.key, n: s.n, x: s.x, source });
			return true;
		},
		/** Closes it in place (cause: 'press' | 'step' | 'lesson'). */
		close(cause = 'lesson', source = null) {
			if (!open) return false;
			open = false;
			revealTarget = 0;
			closes++;
			rimHover.visible = false;
			const was = station;
			updateCurrent();
			emit({ type: 'lens-close', station: was, cause, source });
			if (hiddenBy !== null) {
				// Not visible anyway: closed at once.
				reveal = 0;
				setReveal(0);
				tick.visible = false;
				station = null;
				emit({ type: 'lens-closed', station: was });
			}
			refreshRings();
			return true;
		},
		/** Closed at once, nothing animated (under a complete fade; the transit's reset). */
		reset() {
			const was = open ? station : null;
			open = false;
			revealTarget = 0;
			reveal = 0;
			setReveal(0);
			tick.visible = false;
			rimHover.visible = false;
			station = null;
			marked = null;
			updateCurrent();
			if (was) emit({ type: 'lens-close', station: was, cause: 'reset' });
			refreshRings();
		},
		/** The model state's stations: rows of src/core/room-stations.js (`stationRows('open' | 'blocked')`), at most 5. */
		setStations(next) {
			if (open) magnifier.reset();
			buildStations(next);
		},
		/** The magnifier offered at all in this step (a free tool or the step's tool). */
		setEnabled(on) {
			wanted = !!on;
			enabled = wanted && blockedBy === null;
			// Not offered: the stations catch no ray (the build's drop zone
			// stands on the same cut face).
			stationsGroup.visible = enabled;
			if (!enabled && open) magnifier.close('lesson');
			refreshRings();
		},
		/**
		 * The room's budget state (PERF_BUDGET D.6 ids: 'R-room', 'M-narrow',
		 * 'M-clot-lens', 'M-stent', 'R5-build', ...). In LENS_NEVER_IN the lens
		 * is closed at once and not offered until another state is set.
		 * Call it with the model state change (under a fade).
		 */
		setRoomState(id) {
			blockedBy = LENS_NEVER_IN.includes(id) ? id : null;
			if (blockedBy && (open || reveal > 0)) magnifier.reset();
			magnifier.setEnabled(wanted);
		},
		/** The station the step points at (ring shown, pulsing), or null. */
		setMarked(key) {
			marked = key || null;
			refreshRings();
		},
		/** Seat-frame frame of the lens for the sim's miniature (allocates; set-up). */
		lensFrame() {
			lensObj.updateWorldMatrix(true, false);
			return {
				position: lensObj.getWorldPosition(new THREE.Vector3()),
				quaternion: lensObj.getWorldQuaternion(new THREE.Quaternion()),
				outerM,
				pictureM,
				depthM: LENS.depthM,
				distanceM: lensDist,
				yawDeg: stationYaw,
				stationX: open ? (list.find((e) => e.key === station) || {}).x : null,
				station: open ? station : null,
				clamped: !!lensMarks.userData.clamped,
			};
		},
		targets() {
			return [...stationTargets.map((s) => ({ id: s.target.id, mesh: s.plane, key: s.key })), { id: lensTarget.id, mesh: lensHit, key: 'lens' }];
		},
		/** Once per frame (core updater). */
		update(delta, now = performance.now() / 1000) {
			const s = getSessionState();
			const fading = isWorldFadeRunning();
			// A world fade closes the lens before its first frame (K.4.2).
			if (fading && (open || reveal > 0)) {
				const was = station;
				const wasOpen = open;
				open = false;
				revealTarget = 0;
				reveal = 0;
				setReveal(0);
				tick.visible = false;
				station = null;
				updateCurrent();
				if (wasOpen) emit({ type: 'lens-close', station: was, cause: 'fade' });
				emit({ type: 'lens-closed', station: was });
			}
			const hide = s.calm ? 'calm' : fading ? 'fade' : null;
			if (hide !== hiddenBy) {
				hiddenBy = hide;
				if (hide && reveal > 0) setReveal(0);
				else if (!hide && open) {
					// "Continue" finds it open: shown at once under the clearing glass.
					reveal = 1;
					revealTarget = 1;
					setReveal(1);
				}
				tick.visible = !hide && open && !!lensMarks.userData.clamped;
				rimHover.visible = false;
				emit({ type: 'lens-hidden', on: !!hide });
				refreshRings();
			}
			if (hiddenBy === null && reveal !== revealTarget) {
				const step = Math.min(Math.max(delta, 0), 1 / 30) / LENS.fadeS;
				reveal = revealTarget > reveal ? Math.min(1, reveal + step) : Math.max(0, reveal - step);
				setReveal(reveal);
				tick.visible = open && reveal === 1 && !!lensMarks.userData.clamped;
				if (reveal === 0 && !open) {
					const was = station;
					station = null;
					emit({ type: 'lens-closed', station: was });
					refreshRings();
				}
			}
			if (marked && hiddenBy === null) {
				const m = stationTargets.find((e) => e.key === marked);
				if (m && m.ring.visible) pulse(m.ringMat, now);
			}
			if (hiddenBy === null && reveal > 0 && lensObj.userData.update) lensObj.userData.update(delta);
			lensHit.visible = open && hiddenBy === null;
		},
		status() {
			return {
				open,
				station: open ? station : null,
				reveal: Math.round(reveal * 1000) / 1000,
				hiddenBy,
				enabled,
				blockedBy,
				marked,
				stations: list.map((s) => s.key),
				opens,
				closes,
				lensVisible: lensObj.visible,
				events: eventLog.slice(-20),
			};
		},
		dispose() {
			for (const s of stationTargets) interactions.unregisterTarget(s.target);
			interactions.unregisterTarget(lensTarget);
			stationsGroup.removeFromParent();
			lensMarks.removeFromParent();
			lensObj.removeFromParent();
			currentStation = null;
		},
	};
	buildStations(stations);
	return magnifier;
}
