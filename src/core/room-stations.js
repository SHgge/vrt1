/**
 * @file THE station table of the cutaway's magnifier (Update 01; owner:
 * xr-interaction-engineer, who owns the layout, D-020). ONE source for
 * src/core (targets, rings, lens place), src/sim (lens population: which
 * spot of the model each station shows) and src/bio (station anchors, lens
 * back patches). Pure data, NO imports, so src/sim/params.js and src/bio can
 * import it without an import cycle (src/core/layout.js imports src/sim).
 *
 * MODEL FRAME (shared by art and sim): origin at the centre of the cut face,
 * which stands in the seat frame at (0, E.y + D tan 3 deg, -D) = (0, 1.2812,
 * -1.55); +x = the flow direction (to the student's right, the same sign as
 * the artery scenes, UI-18); +y up; +z towards the student (the cut face's
 * normal). A station is a point on the cut face at (x, 0, 0): the centre of
 * the open channel's height (elevation +3 from E) at its x. 40x model scale:
 * 1 mm of artery = 0.04 m of model (F-185, D-025 (2)).
 *
 * Why these x: each station is a 3.5 x 3.5 degree press target with >= 1
 * degree to the next (UI-124, RU-11), so stations offered TOGETHER must be
 * >= 4.5 degrees apart seen from E (0.122 m at the face centre) and inside
 * the model's yaw band +-11 (centres within +-9.25). The five open-channel
 * stations therefore sit at yaw -9, -4.5, 0, +4.5, +9 exactly; the clot
 * station of the blocked states takes the throat's and the cap's places
 * (one target fewer). The sim maps x to its own coordinate
 * (xi = (x - MODEL_PLAQUE_X0) / MODEL_M_PER_MM, src/sim/cutaway.js) and must
 * draw the named spot AT that x; if the anatomy does not fit an x (e.g. no
 * cap at the cap station at age 45), tell xr: the x moves only inside the
 * spacing rule.
 */

/** Cut-face distance from E (horizontal, m) and the stations' elevation (deg). */
export const STATION_FACE = Object.freeze({ D: 1.55, elevDeg: 3 });

const xAt = (yawDeg) => Math.round(STATION_FACE.D * Math.tan((yawDeg * Math.PI) / 180) * 10000) / 10000;

/**
 * Every named station. `n` = the mesh number (`Model_Cutaway_Station_<n>`,
 * SCENES S0-09 `Model_Cutaway_Station_1`); `x` model-frame metres; `yawDeg`
 * seen from E; `xiMm` = x in mm of ARTERY from the face centre (x / 0.04).
 */
export const STATION_TABLE = Object.freeze({
	upstream: Object.freeze({ key: 'upstream', n: 1, yawDeg: -9, x: xAt(-9), shows: 'healthy wall upstream of the deposit' }),
	cap: Object.freeze({ key: 'cap', n: 2, yawDeg: -4.5, x: xAt(-4.5), shows: 'the shoulder: the cap over the core beside a row of red cells (S2-11)' }),
	throat: Object.freeze({ key: 'throat', n: 3, yawDeg: 0, x: 0, shows: 'the throat: the fastest flow' }),
	clot: Object.freeze({ key: 'clot', n: 3, yawDeg: -2.25, x: xAt(-2.25), shows: 'the clot at the crack (blocked states)' }),
	after: Object.freeze({ key: 'after', n: 4, yawDeg: 4.5, x: xAt(4.5), shows: 'just after the narrowing: the slow turning back, lens only (D-020 (2))' }),
	downstream: Object.freeze({ key: 'downstream', n: 5, yawDeg: 9, x: xAt(9), shows: 'downstream wall' }),
});

/** Which stations are offered together (each set obeys the 4.5-degree rule). */
export const STATION_SETS = Object.freeze({
	/** Healthy, age marks, today, narrowed, healed, stented model states. */
	open: Object.freeze(['upstream', 'cap', 'throat', 'after', 'downstream']),
	/** Crack / clot / blocked states. */
	blocked: Object.freeze(['upstream', 'clot', 'after', 'downstream']),
});

/** Rows of a set, for `magnifier.setStations(stationRows('blocked'))`. */
export function stationRows(set = 'open') {
	return (STATION_SETS[set] || STATION_SETS.open).map((k) => STATION_TABLE[k]);
}

/** Artery millimetres from the face centre at 40x (for the sim's own frame). */
export function stationMm(key) {
	const s = STATION_TABLE[key];
	return s ? s.x / 0.04 : null;
}
