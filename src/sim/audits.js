/**
 * @file Pure checks of the flow model for the qa-verifier's audits (owner:
 * hemodynamics-sim-engineer; S1 part I, UI_RULES K.1).
 *
 *   auditFlowAngularSpeed  = S1 A-07 = UI_RULES `flow-angular-speed`
 *   auditFlowSteady        = S1 A-08 = UI_RULES `flow-steady`
 *   auditHeadKeepout       = S1 A-09 = UI_RULES `head-keepout`
 *   auditPopulation        = S1 A-01 .. A-04, A-06, A-11 (from the lane table)
 *   auditCockpitUnderHull  = the cockpit part of A-09 (vertices at or below H)
 *   auditWhiteAssist       = the search assist part of A-01 and A-05 (S1 D.5)
 *
 * Each takes a population from createFlowPopulation (src/sim/population.js)
 * and plain numbers, returns plain JSON with `pass` and the measured
 * values, and runs on the CPU mirror of the vertex chunk (`cellAt`), so it
 * measures what the GPU draws. They allocate (they are not per-frame code)
 * and take from a few ms to about a second.
 */
import {
	COMFORT,
	FOG_END,
	FOG_START,
	HAZED_FOG_SHARE,
	HULL,
	KEEP_OUT_RADIUS,
	K_CANDIDATES,
	K_DEFAULT,
	LANE_CLASSES,
	LOWEST_LANE_Y,
	LUMEN_D,
	LUMEN_R,
	NO_HULL_CUT_RADIUS,
	RED_IN_SLAB_PER_LANE,
	RED_PER_M3,
	SCAN_WINDOW_LENGTH,
	SWEEP_RADIUS,
	WALL_SHEAR_RATE,
	WHITE_ASSIST,
	WHITE_MIN_Y,
	Y_EYE,
} from './params.js';
import { FLOW_DIR, createFlowClock, hullHeight, profileSpeed } from './flow.js';
import { cellAt, createCellRecord, flowUniforms } from './population.js';
import { createWhiteAssist, viewClass } from './white-assist.js';
import { bandArea } from './lanes.js';
import { uiConeFromZones } from './ui-keepout.js';

/** Farthest point of a UI plate from E: a 42-degree flat quad on the 1.25 m
 *  shell reaches 1.25 / cos 21 = 1.34 m (UI_RULES J.10 ruling 7). */
const UI_PLATE_FAR = 1.34;

const DEG = 180 / Math.PI;

function round(n, d = 3) {
	if (!Number.isFinite(n)) return n;
	const f = Math.pow(10, d);
	return Math.round(n * f) / f;
}

function median(list) {
	if (!list.length) return 0;
	const a = Float64Array.from(list).sort();
	const m = a.length >> 1;
	return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
}

function settingsOf(pop) {
	return { seed: pop.seed, hull: pop.hull };
}

/** Positions of every instance at G (flat array x, y, z per instance);
 *  `scales` (optional) receives the drawn size factor of the UI keep-out. */
function snapshot(pop, G, out, scales) {
	const rec = createCellRecord();
	const settings = settingsOf(pop);
	let n = 0;
	for (const g of pop.groups)
		for (let i = 0; i < g.count; i++) {
			cellAt(g, i, G, settings, rec, null);
			out[3 * n] = rec.pos[0];
			out[3 * n + 1] = rec.pos[1];
			out[3 * n + 2] = rec.pos[2];
			if (scales) scales[n] = rec.ui;
			n++;
		}
	return n;
}

function totalCount(pop) {
	let n = 0;
	for (const g of pop.groups) n += g.count;
	return n;
}

/**
 * Angular and linear speeds seen from the eye (S1 A-07; UI_RULES RC-05,
 * RC-06, UI-04). Every drawn cell, sampled over `seconds` of shown time at
 * `samples` values of G, from eyes at each height of `eyes`, for the
 * central view looking up (+Y) and forward (-Z).
 * @param {object} pop
 * @param {{ K: number, c?: number, eyes?: number[], seconds?: number,
 *   samples?: number, G0?: number }} o
 */
export function auditFlowAngularSpeed(pop, o) {
	const K = o.K;
	const c = o.c || 1;
	const eyes = o.eyes || [1.1, Y_EYE, 1.3, 1.35];
	const seconds = o.seconds || 10;
	const samples = o.samples || 100;
	const rate = (WALL_SHEAR_RATE * c) / K;
	const dtv = 1 / 90;
	const n = totalCount(pop);
	const p0 = new Float64Array(3 * n);
	const p1 = new Float64Array(3 * n);
	const shown = new Float64Array(n);
	const looks = { up: [0, 1, 0], forward: [0, 0, -1] };
	const cosCentral = Math.cos(COMFORT.centralHalfAngleDeg / DEG);
	const central = {};
	for (const e of eyes)
		for (const l of Object.keys(looks)) central[`${e}/${l}`] = [];
	let unhazedMax = 0;
	let unhazedAt = null;
	let linearMax = 0;
	let anyMax = 0;
	const G0 = o.G0 || 0;
	for (let k = 0; k < samples; k++) {
		const G = G0 + (rate * seconds * k) / Math.max(1, samples - 1);
		snapshot(pop, G, p0, shown);
		snapshot(pop, G + rate * dtv, p1);
		for (let i = 0; i < n; i++) {
			// Not drawn in front of the UI plates (ui-keepout.js).
			if (shown[i] <= 0.01) continue;
			const vx = (p1[3 * i] - p0[3 * i]) / dtv;
			const vy = (p1[3 * i + 1] - p0[3 * i + 1]) / dtv;
			const vz = (p1[3 * i + 2] - p0[3 * i + 2]) / dtv;
			const v2 = vx * vx + vy * vy + vz * vz;
			// A slot hand-over or a recycle is a change of identity, not motion.
			if (v2 > 100) continue;
			const speed = Math.sqrt(v2);
			for (const eyeY of eyes) {
				const rx = p0[3 * i];
				const ry = p0[3 * i + 1] - eyeY;
				const rz = p0[3 * i + 2];
				const d = Math.sqrt(rx * rx + ry * ry + rz * rz);
				if (d < KEEP_OUT_RADIUS) continue; // dissolved (UI-07)
				if (d > FOG_END) continue;
				const radial = (vx * rx + vy * ry + vz * rz) / d;
				const w = (Math.sqrt(Math.max(0, v2 - radial * radial)) / d) * DEG;
				if (w > anyMax) anyMax = w;
				const fog = Math.min(
					1,
					Math.max(0, (d - FOG_START) / (FOG_END - FOG_START)),
				);
				if (fog < HAZED_FOG_SHARE && w > unhazedMax) {
					unhazedMax = w;
					unhazedAt = { eyeY, d: round(d, 2), y: round(p0[3 * i + 1], 2) };
				}
				if (d <= COMFORT.linearRadius && speed > linearMax) linearMax = speed;
				for (const [name, dir] of Object.entries(looks)) {
					const cos = (rx * dir[0] + ry * dir[1] + rz * dir[2]) / d;
					if (cos >= cosCentral) central[`${eyeY}/${name}`].push(w);
				}
			}
		}
	}
	const views = {};
	let worstMedian = 0;
	let worstMax = 0;
	for (const [key, list] of Object.entries(central)) {
		const med = median(list);
		let max = 0;
		for (const w of list) if (w > max) max = w;
		views[key] = { median: round(med, 2), max: round(max, 2), n: list.length };
		if (med > worstMedian) worstMedian = med;
		if (max > worstMax) worstMax = max;
	}
	const pass =
		worstMedian <= COMFORT.centralMedianDegS &&
		worstMax <= COMFORT.centralMaxDegS &&
		unhazedMax <= COMFORT.anyUnhazedDegS &&
		linearMax <= COMFORT.linearMaxMS;
	return {
		name: 'flow-angular-speed',
		K,
		c: round(c, 3),
		seconds,
		samples,
		eyes,
		pass,
		centralMedianWorst: round(worstMedian, 2),
		centralMaxWorst: round(worstMax, 2),
		unhazedMax: round(unhazedMax, 2),
		unhazedMaxAt: unhazedAt,
		linearMaxWithin5m: round(linearMax, 3),
		limits: {
			centralMedian: COMFORT.centralMedianDegS,
			centralMax: COMFORT.centralMaxDegS,
			unhazed: COMFORT.anyUnhazedDegS,
			linear: COMFORT.linearMaxMS,
		},
		views,
	};
}

/**
 * Steady flow in one direction (S1 A-08; UI_RULES RC-08, UI-06): the clock
 * stepped with uneven frame times; for every cell within 5 m of E, its
 * axial speed over `seconds`, its ratio to the profile speed, and the
 * spectrum of the speed below 0.8 Hz.
 */
export function auditFlowSteady(pop, o) {
	const K = o.K;
	const c = o.c || 1;
	const seconds = o.seconds || 10;
	const clock = createFlowClock({ K, c });
	const settings = settingsOf(pop);
	const rec = createCellRecord();
	const tracked = [];
	for (const g of pop.groups)
		for (let i = 0; i < g.count; i++) {
			cellAt(g, i, 0, settings, rec, null);
			const dx = rec.pos[0];
			const dy = rec.pos[1] - Y_EYE;
			const dz = rec.pos[2];
			if (
				dx * dx + dy * dy + dz * dz <=
				COMFORT.linearRadius * COMFORT.linearRadius
			)
				tracked.push({
					g,
					i,
					y0: rec.y0,
					s: rec.s,
					id: rec.id,
					series: [],
					times: [],
				});
		}
	let t = 0;
	let frame = 0;
	let upstream = 0;
	let ratioDev = 0;
	let rateMin = Infinity;
	let rateMax = 0;
	while (t < seconds) {
		// 90 Hz with a 72 Hz frame every 7th frame: an uneven step.
		const dt = frame % 7 === 6 ? 1 / 72 : 1 / 90;
		const G = clock.update(dt);
		t += dt;
		frame++;
		rateMin = Math.min(rateMin, clock.state.rate);
		rateMax = Math.max(rateMax, clock.state.rate);
		for (const c0 of tracked) {
			cellAt(c0.g, c0.i, G, settings, rec, null);
			if (rec.id !== c0.id) {
				// Handed to the next slot: start the cell's series again.
				c0.id = rec.id;
				c0.s = rec.s;
				continue;
			}
			const v = (rec.s - c0.s) / dt;
			c0.s = rec.s;
			if (v < 0) upstream++;
			const u = profileSpeed(c0.y0, K, c);
			if (u > 0) ratioDev = Math.max(ratioDev, Math.abs(v / u - 1));
			c0.series.push(v);
			c0.times.push(t);
		}
	}
	// Spectrum at n / T, n = 1 .. below 0.8 Hz (no leakage of the mean).
	let lowMax = 0;
	for (const c0 of tracked) {
		const N = c0.series.length;
		if (N < 30) continue;
		const T = c0.times[N - 1] - c0.times[0];
		let mean = 0;
		for (const v of c0.series) mean += v;
		mean /= N;
		if (mean <= 0) continue;
		for (let h = 1; h / T < COMFORT.steadyLowHz; h++) {
			const f = h / T;
			let re = 0;
			let im = 0;
			for (let k = 0; k < N; k++) {
				const ph = 2 * Math.PI * f * (c0.times[k] - c0.times[0]);
				re += (c0.series[k] - mean) * Math.cos(ph);
				im += (c0.series[k] - mean) * Math.sin(ph);
			}
			const amp = (2 * Math.sqrt(re * re + im * im)) / N / mean;
			if (amp > lowMax) lowMax = amp;
		}
	}
	const pass =
		upstream === 0 &&
		ratioDev <= 0.001 &&
		lowMax <= COMFORT.steadyLowShare &&
		rateMax - rateMin <= 1e-9 * rateMax;
	return {
		name: 'flow-steady',
		K,
		pass,
		cellsTracked: tracked.length,
		seconds,
		upstreamSteps: upstream,
		speedOverProfileMaxDeviation: round(ratioDev, 6),
		lowFrequencyMaxShare: round(lowMax, 6),
		clockRateSpread: rateMax - rateMin,
		limits: { lowShare: COMFORT.steadyLowShare, ratio: 0.001 },
	};
}

/**
 * Keep-out and no overlap (S1 A-09; UI_RULES RC-09, UI-07), sampled over
 * `samples` values of G spread over `Gspan` (default: 10 minutes at
 * 1,000x, which covers a whole lesson at any candidate factor).
 */
export function auditHeadKeepout(pop, o = {}) {
	const samples = o.samples || 1000;
	const Gspan = o.Gspan || (WALL_SHEAR_RATE / 1000) * 600;
	const settings = settingsOf(pop);
	const rec = createCellRecord();
	const heads = {
		E: [0, Y_EYE, 0],
		forward: [0, Y_EYE, -0.3],
		left: [-0.3, Y_EYE, 0],
		right: [0.3, Y_EYE, 0],
		up: [0, Y_EYE + 0.3, 0],
	};
	const minDist = {};
	const minVisible = {};
	const fading = {};
	for (const k of Object.keys(heads)) {
		minDist[k] = Infinity;
		minVisible[k] = Infinity;
		fading[k] = 0;
	}
	// UI plates (J.10 ruling 7): inside the UI cone, the nearest visible
	// surface of a cell must stay beyond the plates' farthest corner.
	const cone = uiConeFromZones();
	let uiNearest = Infinity;
	let uiNearestAt = null;
	// Scan-window cells for the pair check.
	const win = [];
	let pairMinRatio = Infinity;
	let pairMinRedRed = Infinity;
	let pairWorst = null;
	for (let k = 0; k < samples; k++) {
		const G = (Gspan * k) / samples + 0.123 * k;
		win.length = 0;
		for (const g of pop.groups)
			for (let i = 0; i < g.count; i++) {
				cellAt(g, i, G, settings, rec, null);
				const x = rec.pos[0];
				const y = rec.pos[1];
				const z = rec.pos[2];
				if (rec.ui > 0 && z < 0) {
					const hz = Math.sqrt(x * x + z * z);
					const dyE = y - Y_EYE;
					const yaw = Math.atan2(Math.abs(x), -z) * DEG;
					const el = Math.atan2(dyE, hz) * DEG;
					if (
						yaw <= cone.yawMax + 1 &&
						el >= cone.elevMin - 1 &&
						el <= cone.elevMax + 1
					) {
						const surf =
							Math.sqrt(hz * hz + dyE * dyE) - SWEEP_RADIUS[g.kind] * rec.ui;
						if (surf < uiNearest) {
							uiNearest = surf;
							uiNearestAt = {
								yaw: round(yaw, 1),
								elev: round(el, 1),
								scale: round(rec.ui, 3),
							};
						}
					}
				}
				for (const [name, h] of Object.entries(heads)) {
					const dx = x - h[0];
					const dy = y - h[1];
					const dz = z - h[2];
					const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
					if (d < minDist[name]) minDist[name] = d;
					// Visible = not fully dissolved by UI-07 (scale > 0).
					if (d > KEEP_OUT_RADIUS && d < minVisible[name]) minVisible[name] = d;
					if (d < 1.0 && d > KEEP_OUT_RADIUS) fading[name]++;
				}
				const dy = y - Y_EYE;
				if (
					Math.abs(x) <= SCAN_WINDOW_LENGTH / 2 + 0.6 &&
					dy * dy + z * z <= 3.6 * 3.6
				)
					win.push(x, y, z, SWEEP_RADIUS[g.kind], g.kind === 'red' ? 1 : 0);
			}
		const m = win.length / 5;
		for (let a = 0; a < m; a++) {
			const ax = win[5 * a];
			const ay = win[5 * a + 1];
			const az = win[5 * a + 2];
			for (let b = a + 1; b < m; b++) {
				const dx = win[5 * b] - ax;
				const sum = win[5 * a + 3] + win[5 * b + 3];
				if (dx > sum || -dx > sum) continue;
				const dy = win[5 * b + 1] - ay;
				const dz = win[5 * b + 2] - az;
				const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
				const ratio = d / sum;
				if (ratio < pairMinRatio) {
					pairMinRatio = ratio;
					pairWorst = { d: round(d, 4), needed: round(sum, 4), G: round(G, 3) };
				}
				if (win[5 * a + 4] && win[5 * b + 4] && d < pairMinRedRed)
					pairMinRedRed = d;
			}
		}
	}
	// The ridge encloses the keep-out sphere (5 mm grid; S1 E.7).
	let hullMargin = Infinity;
	const r2 = KEEP_OUT_RADIUS * KEEP_OUT_RADIUS;
	for (let s = -KEEP_OUT_RADIUS; s <= KEEP_OUT_RADIUS; s += 0.005)
		for (let a = -KEEP_OUT_RADIUS; a <= KEEP_OUT_RADIUS; a += 0.005) {
			const q = r2 - s * s - a * a;
			if (q <= 0) continue;
			const need = Y_EYE + Math.sqrt(q);
			const margin = hullHeight(s, a) + LOWEST_LANE_Y - need;
			if (margin < hullMargin) hullMargin = margin;
		}
	const lanesInCut = pop.lanes.filter((l) => l.p < NO_HULL_CUT_RADIUS).length;
	const pass =
		(pop.hull ? minDist.E >= KEEP_OUT_RADIUS : true) &&
		minVisible.E >= KEEP_OUT_RADIUS &&
		pairMinRatio >= 1 &&
		uiNearest >= UI_PLATE_FAR &&
		(!pop.hull || (hullMargin >= 0.01 && lanesInCut > 0));
	const r = (x) => round(x, 3);
	return {
		name: 'head-keepout',
		pass,
		samples,
		hull: pop.hull,
		minCellCentreFromE: r(minDist.E),
		minCellCentreFromMovedHead: {
			forward: r(minDist.forward),
			left: r(minDist.left),
			right: r(minDist.right),
			up: r(minDist.up),
		},
		minVisibleCellFromHead: {
			E: r(minVisible.E),
			forward: r(minVisible.forward),
			left: r(minVisible.left),
			right: r(minVisible.right),
			up: r(minVisible.up),
		},
		cellSamplesFadingWithin1m: fading,
		hullMarginOverKeepOut: r(hullMargin),
		lanesUnderTheEyeLine: lanesInCut,
		scanWindowPairMinRatio: r(pairMinRatio),
		scanWindowPairWorst: pairWorst,
		scanWindowRedRedMin: r(pairMinRedRed),
		uiConeNearestCellSurface: r(uiNearest),
		uiConeNearestAt: uiNearestAt,
		uiCone: cone,
		limits: {
			keepOut: KEEP_OUT_RADIUS,
			hullMargin: 0.01,
			redRed: 2 * SWEEP_RADIUS.red,
			uiPlateFar: UI_PLATE_FAR,
		},
		note: 'Cells between 0.75 and 1.0 m of a moved head are shrunk by the near dissolve of UI-07 (vertex chunk); with the head at E the ridge keeps them out.',
	};
}

/**
 * Density of one kind in a class with y0 in [lo, hi), in cells per m^3
 * divided by the mean drawn red-cell density of that class, so that the
 * classes (thinned differently, S1 D.2) can be pooled (`clsIdx` null).
 * `step` is what one lane more or less would change (S1 D.4: "within one
 * cell").
 */
function zoneDensity(pop, kind, clsIdx, lo, hi) {
	const tbl = pop.table;
	const classes = clsIdx === null ? [0, 1, 2] : [clsIdx];
	let cells = 0;
	let volume = 0;
	let laneWeight = 0;
	for (const ci of classes) {
		const cls = LANE_CLASSES[ci];
		const pMin = ci === 0 && !tbl.hull ? NO_HULL_CUT_RADIUS : cls.pMin;
		const classRed = tbl.counts.red[ci] * RED_IN_SLAB_PER_LANE[cls.id];
		const classDensity = classRed / (tbl.classAreas[ci] * 40);
		if (!(classDensity > 0)) continue;
		volume += bandArea(pMin, cls.pMax, tbl.yEye, lo, hi) * 40;
		const perLane =
			(kind === 'red' ? RED_IN_SLAB_PER_LANE[cls.id] : 1) / classDensity;
		laneWeight = Math.max(laneWeight, perLane);
		for (const l of pop.lanes)
			if (l.kind === kind && l.cls === ci && l.y0 >= lo && l.y0 < hi)
				cells += perLane;
	}
	return volume > 0
		? { d: cells / volume, step: laneWeight / volume }
		: { d: 0, step: 0 };
}

/** Ratio of two zone densities, and whether [lo, hi] is met exactly or
 *  within one lane of the zone. */
function zoneRatio(zone, bulk, lo, hi) {
	const ratio = zone.d / bulk.d;
	const min = (zone.d - zone.step) / bulk.d;
	const max = (zone.d + zone.step) / bulk.d;
	return {
		ratio: round(ratio, 3),
		exact: ratio >= lo && ratio <= hi,
		withinOneLane: max >= lo && min <= hi,
	};
}

/**
 * Count ratios, near-wall densities, profile and label (S1 A-01 .. A-04,
 * A-06, A-11), read from the lane table. Zone densities pass if the
 * target band is met exactly or within one lane of the zone (S1 D.4:
 * stratified "to within one cell"; at P50 and P25 a zone holds 1-5 lanes).
 */
export function auditPopulation(pop) {
	const tbl = pop.table;
	const red = tbl.counts.redInSlab;
	const platelets = pop.lanes.filter((l) => l.kind === 'platelet').length;
	const whites = pop.lanes.filter((l) => l.kind === 'white').length;
	const a01 = {
		redPerPlatelet: round(red / platelets, 2),
		redPerWhite: whites ? round(red / whites, 1) : null,
		whiteTypes: tbl.whiteTypeCounts,
	};
	a01.pass =
		Math.abs(a01.redPerPlatelet - 20) <= 1 &&
		(!whites || (a01.redPerWhite >= 400 && a01.redPerWhite <= 1400)) &&
		(whites < 4 || Math.abs(a01.redPerWhite / 714 - 1) <= 0.2);
	const a02 = {};
	let a02pass = true;
	let a02exact = true;
	for (const ci of [0, 1, 2]) {
		const bulk = zoneDensity(pop, 'red', ci, 2, 6);
		const o4 = zoneRatio(zoneDensity(pop, 'red', ci, 0, 0.4), bulk, 0.68, 0.9);
		const o10 = zoneRatio(zoneDensity(pop, 'red', ci, 0, 1.0), bulk, 0.68, 0.9);
		a02[LANE_CLASSES[ci].id] = { outer04: o4.ratio, outer10: o10.ratio };
		if (!(o4.exact && o10.exact)) a02exact = false;
		if (!(o4.withinOneLane && o10.withinOneLane)) a02pass = false;
	}
	a02.pass = a02pass;
	a02.exact = a02exact;
	a02.targets = { outer04: 0.8, outer10: 0.86 };
	const bulkAll = zoneDensity(pop, 'red', null, 2, 6);
	const band = zoneRatio(
		zoneDensity(pop, 'red', null, LOWEST_LANE_Y, 0.2),
		bulkAll,
		0.68,
		99,
	);
	const lowest = Math.min(
		...pop.lanes.filter((l) => l.kind === 'red').map((l) => l.y0),
	);
	const a03 = {
		nearWallOverBulk: band.ratio,
		exact: band.exact,
		lowestLane: round(lowest, 4),
		pass: band.withinOneLane && lowest <= LOWEST_LANE_Y + 0.05,
	};
	const a04 = {};
	let a04pass = true;
	for (const ci of [0, 1, 2, null]) {
		const mid = zoneDensity(pop, 'platelet', ci, 1, 6);
		const inner = zoneRatio(
			zoneDensity(pop, 'platelet', ci, 0, 1),
			mid,
			1.2,
			1.5,
		);
		const far = zoneDensity(pop, 'platelet', ci, 6, 30);
		const key = ci === null ? 'all' : LANE_CLASSES[ci].id;
		const farR = far.d > 0 ? zoneRatio(far, mid, 0.9, 99) : null;
		a04[key] = {
			within1mOver1to6m: inner.ratio,
			beyond6mOver1to6m: farR ? farR.ratio : null,
			exact: inner.exact && (!farR || farR.exact),
		};
		// Pass line on the pooled slab and on the scan zone (class A).
		if (
			(ci === null || ci === 0) &&
			!(inner.withinOneLane && (!farR || farR.withinOneLane))
		)
			a04pass = false;
	}
	a04.pass = a04pass;
	a04.target = 1.245;
	const whitesTooNear = pop.lanes.filter(
		(l) => l.kind === 'white' && l.y0 < WHITE_MIN_Y,
	).length;
	const a05 = {
		whiteLanesNearerThan03m: whitesTooNear,
		pass: whitesTooNear === 0,
	};
	// A-06: the profile.
	let num = 0;
	let den = 0;
	for (let y = 0.0005; y < LUMEN_R; y += 0.001) {
		const r = LUMEN_R - y;
		num += profileSpeed(y, 1) * r;
		den += r;
	}
	const mean = num / den;
	const a06 = {
		speed3over1: round(profileSpeed(3, 1) / profileSpeed(1, 1), 4),
		centreOverMean: round(profileSpeed(LUMEN_R, 1) / mean, 4),
		wallSpeed: profileSpeed(0, 1),
		speedAt1mTimesK: round(profileSpeed(1, 1), 2),
		rotationOverShear: 0.5,
	};
	a06.pass =
		Math.abs(a06.speed3over1 / 2.898 - 1) <= 0.005 &&
		Math.abs(a06.centreOverMean - 2) <= 0.01 &&
		a06.wallSpeed === 0 &&
		Math.abs(a06.speedAt1mTimesK - 363.8) <= 0.1;
	const full = pop.byName.Cell_Red_Full.count;
	const truth = RED_PER_M3 * tbl.classAArea * SCAN_WINDOW_LENGTH;
	const a11 = {
		N: round(tbl.N, 2),
		label: tbl.Nlabel,
		fullDetailRed: full,
		NtimesFull: round(tbl.N * full, 1),
		trueRedInScanWindow: round(truth, 1),
		classAArea: round(tbl.classAArea, 3),
		pass: Math.abs(tbl.N * full - truth) < 1e-6 * truth,
	};
	return {
		name: 'population',
		pass:
			a01.pass &&
			a02.pass &&
			a03.pass &&
			a04.pass &&
			a05.pass &&
			a06.pass &&
			a11.pass,
		A01: a01,
		A02: a02,
		A03: a03,
		A04: a04,
		A05: a05,
		A06: a06,
		A11: a11,
	};
}

/**
 * Cockpit vertices at or below the hull ridge (S1 E.7, A-09). `parts` is
 * a list of { name, positions } with positions (x, y, z triples) in the
 * population frame (wall at y = 0 under E, E at (0, 1.20, 0)).
 */
export function auditCockpitUnderHull(parts) {
	const out = [];
	let worst = -Infinity;
	for (const part of parts) {
		const p = part.positions;
		let excess = -Infinity;
		for (let i = 0; i < p.length; i += 3) {
			const X = p[i];
			const Y = p[i + 1];
			const Z = p[i + 2];
			const s = FLOW_DIR * X;
			const ry = LUMEN_R - Y;
			const a = Math.atan2(-Z, ry) * LUMEN_R;
			const y = LUMEN_R - Math.sqrt(ry * ry + Z * Z);
			const e = y - hullHeight(s, a);
			if (e > excess) excess = e;
		}
		out.push({ name: part.name, maxAboveRidge: round(excess, 3) });
		if (excess > worst) worst = excess;
	}
	return {
		name: 'cockpit-under-hull',
		pass: worst <= 0.005,
		worstAboveRidge: round(worst, 3),
		parts: out.filter((x) => x.maxAboveRidge > 0.005),
		checked: parts.length,
		limit: 0.005,
		h0: HULL.h0,
		lumenD: LUMEN_D,
	};
}

/**
 * The white-cell search assist (S1 D.5; A-01 "the assist leaves every count
 * unchanged", A-05 "at most one in the scan window while the assist is
 * active"). Plays `runs` searches of `seconds` each from spread values of
 * G, armed from the start, the student at E looking straight ahead (or
 * along `gaze`), and measures what a student would get: when the first
 * white cell is in the field of view and in the forward cone, the longest
 * wait between two passes through the cone, and the moves. Pass: every
 * move made while both the old and the new place were hidden; never two
 * white cells in the scan window after a move; lanes and counts unchanged.
 * Restores the shared uniform afterwards (safe in a live scene).
 */
export function auditWhiteAssist(pop, o = {}) {
	const K = o.K || K_DEFAULT;
	const runs = o.runs || 12;
	const armed = o.armed !== false;
	const seconds = o.seconds || 600;
	const dt = 0.1; // the clock clamps a step to MAX_STEP_SECONDS (0.1)
	const gaze = o.gaze || [0, 0, -1];
	const head = [0, Y_EYE, 0];
	const saved = flowUniforms.flowAssist.value.clone();
	const settings = settingsOf(pop);
	const rec = createCellRecord();
	const whites = pop.groups.filter((g) => g.kind === 'white');
	const whiteCount = whites.reduce((n, g) => n + g.count, 0);
	const lanesBefore = pop.lanes.map((l) => `${l.y0},${l.a0}`).join(';');
	const clock = createFlowClock({ K });
	const assist = createWhiteAssist(pop, clock);
	const info = pop.assist;
	const c = WHITE_ASSIST.cone;
	const firstFov = [];
	const firstCone = [];
	const maxGap = [];
	let hops = 0;
	let visibleHops = 0;
	let maxWindowAfterHop = 0;
	let coneTime = 0;
	let fovTime = 0;
	if (assist.state.available)
		for (let r = 0; r < runs; r++) {
			clock.setG(r * 1.37);
			flowUniforms.flowAssist.value.y = 0;
			assist.arm(armed);
			let fov = null;
			let cone = null;
			let inCone = false;
			let lastEnd = 0;
			let gap = 0;
			let hopped = false;
			for (let t = 0; t < seconds; t += dt) {
				clock.update(dt);
				const G = clock.state.G;
				cellAt(info.group, info.index, G, settings, rec, head);
				const before = viewClass(
					rec.pos[0],
					rec.pos[1],
					rec.pos[2],
					head,
					gaze,
				);
				const h0 = assist.state.hops;
				assist.update(dt, head, gaze);
				if (assist.state.hops > h0) {
					hops++;
					hopped = true;
					cellAt(info.group, info.index, G, settings, rec, head);
					const after = viewClass(
						rec.pos[0],
						rec.pos[1],
						rec.pos[2],
						head,
						gaze,
					);
					if (before !== 2 || after !== 2) visibleHops++;
				}
				let inFov = false;
				let nowCone = false;
				let inWindow = 0;
				for (const g of whites)
					for (let i = 0; i < g.count; i++) {
						cellAt(g, i, G, settings, rec, head);
						if (
							Math.abs(rec.s) <= SCAN_WINDOW_LENGTH / 2 &&
							pop.lanes[rec.lane].cls === 0
						)
							inWindow++;
						if (rec.scale < 0.6) continue;
						const x = rec.pos[0];
						const dy = rec.pos[1] - Y_EYE;
						const z = rec.pos[2];
						const hz = Math.sqrt(x * x + z * z);
						const dist = Math.sqrt(hz * hz + dy * dy);
						if (
							viewClass(x, rec.pos[1], z, head, gaze) === 1 &&
							dist >= 1.5 &&
							dist <= 9
						)
							inFov = true;
						const yaw = Math.atan2(Math.abs(x), -z) * DEG;
						const el = Math.atan2(dy, hz) * DEG;
						if (
							z < 0 &&
							dist >= c.minDist &&
							dist <= c.maxDist &&
							yaw <= c.yawDeg &&
							el >= c.elevMinDeg &&
							el <= c.elevMaxDeg
						)
							nowCone = true;
					}
				if (hopped && inWindow > maxWindowAfterHop)
					maxWindowAfterHop = inWindow;
				if (inFov) {
					fovTime += dt;
					if (fov === null) fov = t;
				}
				if (nowCone) {
					coneTime += dt;
					if (cone === null) cone = t;
					if (!inCone) gap = Math.max(gap, t - lastEnd);
				} else if (inCone) lastEnd = t;
				inCone = nowCone;
			}
			if (!inCone) gap = Math.max(gap, seconds - lastEnd);
			firstFov.push(fov === null ? seconds : fov);
			firstCone.push(cone === null ? seconds : cone);
			maxGap.push(gap);
		}
	assist.dispose();
	flowUniforms.flowAssist.value.copy(saved);
	const stats = (a) => {
		if (!a.length) return null;
		const b = Float64Array.from(a).sort();
		return {
			median: round(median(a), 1),
			p90: round(b[Math.min(b.length - 1, Math.floor(0.9 * b.length))], 1),
			max: round(b[b.length - 1], 1),
		};
	};
	const countsSame =
		whites.reduce((n, g) => n + g.count, 0) === whiteCount &&
		pop.lanes.map((l) => `${l.y0},${l.a0}`).join(';') === lanesBefore;
	return {
		name: 'white-assist',
		pass:
			assist.state.available &&
			visibleHops === 0 &&
			maxWindowAfterHop <= 1 &&
			countsSame,
		available: assist.state.available,
		lane: info
			? {
					cls: LANE_CLASSES[info.lane.cls].id,
					y0: round(info.lane.y0, 3),
					a0: round(info.lane.a0, 3),
					p: round(info.lane.p, 3),
					type: info.group.level,
				}
			: null,
		K,
		runs,
		seconds,
		gaze,
		hops,
		visibleHops,
		maxWhitesInScanWindowAfterMove: maxWindowAfterHop,
		countsAndLanesUnchanged: countsSame,
		firstInFieldOfViewS: stats(firstFov),
		firstInForwardConeS: stats(firstCone),
		longestWaitBetweenConePassesS: stats(maxGap),
		shareOfTimeInCone: round(coneTime / Math.max(1, runs * seconds), 3),
		shareOfTimeInFieldOfView: round(fovTime / Math.max(1, runs * seconds), 3),
		timetable: K_CANDIDATES.map((k) => assist.timetable(k)),
	};
}
