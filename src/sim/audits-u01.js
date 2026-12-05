/**
 * @file Self-test and audit assertions of the Update 01 simulation (owner:
 * hemodynamics-sim-engineer; T-007 Wave B1). CPU only (the chunk's twins
 * modelCellAt / lensCellAt), no GPU, no allocation concerns (dev / audit).
 *
 *   const r = selftestU01();   // builds its own objects (materials off)
 *   r.pass, r.results [{ id, pass, value, line }], r.numbers
 *
 * Ids: M-xx the cutaway model (after S1 I.1 A-01..A-12 at model scale),
 * L-xx the lens, F-xx the fragment, H-xx the cardiac driver, S-xx the age
 * schedule. The comfort lines are UI-19 (b) for the model and the lens's
 * own maxDegS (RC-05 inside).
 */
import {
	AGE_SCHEDULE_U01,
	CARDIAC,
	LENS,
	MODEL_ELEVATION_DEG,
	MODEL_ENLARGEMENT,
	MODEL_FRAME,
	MODEL_LESION,
	MODEL_LUMEN_R,
	MODEL_MAGNIFICATION,
	MODEL_MAX_DEG_S,
	MODEL_VIEW_DISTANCE,
	RED_DIAMETER_UM,
} from './params.js';
import { LENS_K, LENS_MAGNIFICATION, createLensFlow, lensCellAt } from './lens.js';
import { ageLabelsU01, plaqueAtU01 } from './age-u01.js';
import { createCardiacDriver, dubOf } from './cardiac.js';
import {
	createCutawayFlow,
	createModelCellRecord,
	modelCellAt,
	modelSpeeds,
	xOfXi,
} from './cutaway.js';
import { twoFigures } from './lanes.js';

const DEG = Math.PI / 180;
const r3 = (v) => Math.round(v * 1000) / 1000;

/** Model frame -> eye frame (E at the origin; the cut face centre at the
 *  viewing distance, elevation +3, turned to face E). */
function toEye(p, out) {
	const el = MODEL_ELEVATION_DEG * DEG;
	const c = Math.cos(-el);
	const s = Math.sin(-el);
	const y = p[1] * c - p[2] * s;
	const z = p[1] * s + p[2] * c;
	out[0] = p[0];
	out[1] = y + MODEL_VIEW_DISTANCE * Math.sin(el);
	out[2] = z - MODEL_VIEW_DISTANCE * Math.cos(el);
	return out;
}

function angle(a, b) {
	const la = Math.hypot(a[0], a[1], a[2]);
	const lb = Math.hypot(b[0], b[1], b[2]);
	const d = (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / (la * lb);
	return Math.acos(Math.max(-1, Math.min(1, d)));
}

/** Visible model cells of one kind at the current uniforms. */
function sampleModel(model, kind, list) {
	const rec = createModelCellRecord();
	for (const g of model.groups) {
		if (g.kind !== kind) continue;
		for (let i = 0; i < g.count; i++) {
			modelCellAt(model, g, i, rec);
			if (rec.scale > 0.5) list.push({ i, g, pos: rec.pos.slice(), s: rec.s, RL: rec.RL, r: rec.r, fi: rec.fi, rc: rec.rc, scale: rec.scale, v: rec.v });
		}
	}
	return list;
}

/** Angular speeds of the visible red cells over dt (deg/s), from E. */
function modelAngular(model, dt) {
	const rec = createModelCellRecord();
	const out = [];
	const a = [0, 0, 0];
	const b = [0, 0, 0];
	const g = model.groups[0];
	const G0 = model.uniforms.flowG.value;
	const rate = model.travelRate;
	const before = [];
	for (let i = 0; i < g.count; i++) {
		modelCellAt(model, g, i, rec);
		before.push(rec.scale > 0.5 ? rec.pos.slice() : null);
	}
	model.uniforms.flowG.value = G0 + rate * dt;
	for (let i = 0; i < g.count; i++) {
		if (!before[i]) continue;
		modelCellAt(model, g, i, rec);
		if (rec.scale <= 0.5) continue;
		// Skip a wrap (the conveyor's return path).
		if (Math.abs(rec.pos[0] - before[i][0]) > 0.2) continue;
		toEye(before[i], a);
		toEye(rec.pos, b);
		out.push({ degS: angle(a, b) / DEG / dt, ds: rec.pos[0] - before[i][0] });
	}
	model.uniforms.flowG.value = G0;
	return out;
}

/**
 * @param {{ cutaway?: object, lens?: object, cardiac?: object, seed?: number }} [o]
 */
export function selftestU01(o = {}) {
	const t0 = performance.now();
	const model = o.cutaway || createCutawayFlow({ seed: o.seed, materials: false });
	const lens = o.lens || createLensFlow({ cutaway: model, seed: o.seed, materials: false });
	const heart = o.cardiac || createCardiacDriver({ ownClock: true });
	const results = [];
	const add = (id, pass, value, line) => results.push({ id, pass: !!pass, value, line });
	const numbers = {};
	const savedState = model.state.name;

	/* ---------- labels ---------- */
	const N = MODEL_ENLARGEMENT;
	numbers.model = {
		magnification: MODEL_MAGNIFICATION,
		N: r3(N),
		CN: twoFigures(N),
		drawnRedMm: r3(model.labels.drawnRedMm),
		mmPerMetre: model.labels.mmPerMetre,
		K: model.labels.K,
		beatMinutesAtK: r3(model.labels.beatMinutesAtK),
		counts: { redLanes: model.lanes.red, platelets: model.lanes.platelets, whites: model.lanes.whites },
	};
	add('M-11', Math.abs(N - model.labels.drawnRedMm / 1000 / (RED_DIAMETER_UM.mode * 1e-6 * MODEL_MAGNIFICATION)) < 1e-9 && twoFigures(N) >= 40 && twoFigures(N) <= 48, twoFigures(N), 'N = drawn / (7.8 um x 40), computed, 40-48 (F-185 (a): about 43 at 1.55 m)');

	/* ---------- counts (A-01 at model scale) ---------- */
	const ratio = model.lanes.red / model.lanes.platelets;
	add('M-01', ratio >= 19 && ratio <= 21 && model.lanes.whites <= 1, r3(ratio), 'red : platelets 20 +/- 1; one white lane (F-015)');

	/* ---------- states: q, K, speeds, comfort, steadiness ---------- */
	numbers.states = {};
	const stateNames = ['age15', 'age45', 'age55', 'today', 'paleClot', 'redClot', 'blocked', 'fragment', 'healed', 'restored'];
	let comfortOk = true;
	let upstreamOk = true;
	let insideOk = true;
	let blockOk = true;
	let bandOk = true;
	let whiteOk = true;
	let maxDeg = 0;
	for (const name of stateNames) {
		model.seek(name, { t: 37 });
		const sp = modelSpeeds(model);
		const ang = model.state.q > 0 ? modelAngular(model, 1 / 30) : [];
		const degs = ang.map((x) => x.degS).sort((x, y) => x - y);
		const mx = degs.length ? degs[degs.length - 1] : 0;
		const med = degs.length ? degs[degs.length >> 1] : 0;
		maxDeg = Math.max(maxDeg, mx);
		if (mx > MODEL_MAX_DEG_S + 1e-6) comfortOk = false;
		if (ang.some((x) => x.ds < -1e-6)) upstreamOk = false;
		const reds = sampleModel(model, 'red', []);
		const plats = sampleModel(model, 'platelet', []);
		const whites = sampleModel(model, 'white', []);
		// Inside the open half: behind the cut plane and inside the wall.
		for (const c of reds.concat(plats, whites)) {
			const rcs = c.rc * c.scale;
			const dy = c.pos[1] - (MODEL_LUMEN_R - c.RL);
			const rr = Math.hypot(dy, c.pos[2]);
			if (c.pos[2] > -rcs + 1e-4) insideOk = false;
			if (c.RL > 2 * c.rc && rr + rcs > c.RL + 1e-4) insideOk = false;
		}
		// No plasma band: in the healthy part, red cells in the outer band
		// (wall gap under one cell radius) at a density like the rest.
		const healthy = reds.filter((c) => c.RL > 0.98 * MODEL_LUMEN_R && c.scale > 0.99);
		const outer = healthy.filter((c) => c.RL - c.r - c.rc < c.rc).length;
		// Share of the cell-centre region (radius rc .. R0 - rc) that lies
		// within one cell radius of its outer edge: cells evenly spread
		// would put this share there.
		const rcM = healthy.reduce((m, c) => Math.max(m, c.rc), 0);
		const Ra = MODEL_LUMEN_R - rcM;
		const areaOuter = (Ra * Ra - (Ra - rcM) * (Ra - rcM)) / (Ra * Ra - rcM * rcM);
		const bandRatio = healthy.length ? outer / healthy.length / Math.max(areaOuter, 1e-6) : 1;
		if (name === 'age15' && (outer === 0 || bandRatio < 0.68 || bandRatio > 1.5)) bandOk = false;
		if (whites.length > 1) whiteOk = false;
		for (const w of whites) if (w.RL - w.r - w.rc < 0) whiteOk = false;
		if (name === 'blocked') {
			const before = reds.map((c) => c.pos[0]);
			model.update(1);
			const after = sampleModel(model, 'red', []).map((c) => c.pos[0]);
			if (model.state.q !== 0 || before.length !== after.length || before.some((x, i) => x !== after[i])) blockOk = false;
		}
		numbers.states[name] = {
			q: r3(model.state.q),
			K: model.state.K,
			narrowing: r3(sp.narrowing),
			visible: { red: reds.length, platelet: plats.length, white: whites.length },
			healthyCentreMmS: r3(sp.healthyCentreMmS),
			throatCentreMmS: r3(sp.throatCentreMmS),
			throatRatio: r3(sp.throatRatio),
			throatCentreDegS: r3(sp.throatCentreDegS),
			sampledMaxDegS: r3(mx),
			sampledMedianDegS: r3(med),
			outerBandRatio: name === 'age15' ? r3(bandRatio) : undefined,
		};
	}
	add('M-02', bandOk, numbers.states.age15.outerBandRatio, 'no cell-free band and no pile at the wall: outer-band density 0.68-1.5 of the mean (F-053, F-055; the wall layer is under one drawn cell at 40x)');
	add('M-05', whiteOk, 'max 1 in view', 'at most one white cell in view, never on the wall (F-015, F-060, F-185 (c))');
	add('M-07', comfortOk, r3(maxDeg), `every drawn model cell <= ${MODEL_MAX_DEG_S} deg/s from E (UI-19 (b)), all states`);
	add('M-08', upstreamOk, 'no upstream step', 'steady, one direction; NO back-eddy on the model (D-020 (2))');
	add('M-09', blockOk, numbers.states.blocked.q, 'blocked: q = 0, every cell stands (S1 C.7, F-186)');
	add('M-13', insideOk, 'inside', 'no cell crosses the cut face or the wall (ART K.2.4)');

	/* ---------- continuity (M-06) ---------- */
	model.seek('today', { t: 0 });
	const sp = modelSpeeds(model);
	const want = 1 / (0.25 * 0.25);
	add('M-06', Math.abs(sp.throatRatio / want - 1) < 0.05 && Math.abs(numbers.states.today.narrowing - AGE_SCHEDULE_U01.todayNarrowing) < 0.02, r3(sp.throatRatio), 'throat speed / healthy = (R0 / R_L)^2 = 16 at 75 % (F-064, F-186; continuity S1 C.7)');

	/* ---------- determinism (M-12) ---------- */
	const rec = createModelCellRecord();
	model.seek('today', { t: 12.5 });
	const a1 = [];
	for (let i = 0; i < model.groups[0].count; i += 7) a1.push(modelCellAt(model, model.groups[0], i, rec).pos.join(','));
	model.seek('blocked', { t: 3 });
	model.seek('today', { t: 12.5 });
	const a2 = [];
	for (let i = 0; i < model.groups[0].count; i += 7) a2.push(modelCellAt(model, model.groups[0], i, rec).pos.join(','));
	add('M-12', a1.join('|') === a2.join('|'), a1.length, 'seek(name, t) gives the same cells every time');

	/* ---------- anchored live change (M-14): Scene 4 ---------- */
	model.seek('blocked', { t: 20 });
	const p0 = sampleModel(model, 'red', []);
	model.setWire(xOfXi(MODEL_FRAME.plaqueMm + 1));
	model.setBalloon(0.6);
	model.setBalloon(0);
	model.setStent(0.5);
	model.setStent(1);
	const p1 = sampleModel(model, 'red', []);
	let moved = 0;
	const byLane = new Map(p1.map((c) => [c.i, c]));
	for (const c of p0) {
		const d = byLane.get(c.i);
		if (d && Math.abs(d.pos[0] - c.pos[0]) > 1e-6) moved++;
	}
	model.setWire(null);
	model.flowReturn();
	for (let k = 0; k < 120; k++) model.update(1 / 30);
	const restored = { q: r3(model.state.q), K: model.state.K, jumps: model.state.jumps, anchored: model.state.anchored };
	numbers.scene4 = { movedAlongDuringStent: moved, restored };
	add('M-14', moved === 0 && model.state.jumps === 0 && model.state.q > 0.99, moved, 'Scene 4: cells keep their place while the flow stands; flow back over 3 s, no jump');

	/* ---------- fragment (F-01..F-03) ---------- */
	model.seek('blocked', { t: 0 });
	const refused = !model.fragment.start();
	model.seek('fragment', { t: 0 });
	const realSeconds = model.fragment.tripSeconds(model.state.K);
	const started = model.fragment.start({ lapse: false });
	let tGone = -1;
	let maxS = -1;
	for (let t = 0; t < 120; t += 1 / 30) {
		model.update(1 / 30);
		const st = model.fragment.state;
		maxS = Math.max(maxS, st.s);
		if (st.phase === 'gone') {
			tGone = t;
			break;
		}
	}
	model.seek('fragment', { t: 0 });
	model.fragment.start({ lapse: true });
	let tLapse = -1;
	const hiddenDuring = model.state.flowHidden;
	for (let t = 0; t < 60; t += 1 / 30) {
		model.update(1 / 30);
		if (model.fragment.state.phase === 'gone') {
			tLapse = t;
			break;
		}
	}
	numbers.fragment = {
		q: numbers.states.fragment.q,
		K: numbers.states.fragment.K,
		tripSecondsAtK: r3(realSeconds),
		measuredSecondsAtK: r3(tGone),
		lapseSeconds: r3(tLapse),
		lapseK: r3(model.fragment.state.lapseK),
		blood: hiddenDuring ? 'hidden during the lapse' : 'shown',
		exitX: r3(maxS),
	};
	add('F-01', refused, refused, 'no fragment from a full block (F-190 round 2, F-186)');
	add('F-02', started && tGone > 0 && maxS >= MODEL_FRAME.xEnd - 0.03, r3(tGone), 'from the partial clot out through the far end, nothing lodges (ART K.2.5 state 11)');
	add('F-03', tLapse > 0 && Math.abs(tLapse - MODEL_LESION.fragmentLapseSeconds) < 0.5 && !model.state.flowHidden, r3(tLapse), `lapse run ${MODEL_LESION.fragmentLapseSeconds} s with the blood hidden, shown again after`);

	/* ---------- healed step (F-191) ---------- */
	model.seek('healed', { t: 0 });
	numbers.healed = { narrowing: r3(model.geometry.narrowing), q: r3(model.state.q) };
	add('F-04', model.geometry.narrowing > numbers.states.today.narrowing + 0.02 && model.state.q > 0.95, numbers.healed.narrowing, 'healed small crack: a step narrower, the flow unchanged (F-191)');

	/* ---------- lens ---------- */
	model.seek('today', { t: 0 });
	numbers.lens = { magnification: r3(LENS_MAGNIFICATION), magnificationLabel: lens.labels.magnificationLabel, K: LENS_K, N: r3(lens.labels.N), Nlabel: lens.labels.Nlabel, trueRed: Math.round(lens.labels.trueRedInLens), drawnInView: r3(lens.labels.drawnRedInView), scaleBarMm: r3(lens.labels.scaleBarM * 1000), stations: {} };
	let lensInside = true;
	let lensComfort = true;
	let eddyOnlyAfter = true;
	let backOutsideAfter = true;
	const lrec = { pos: [0, 0, 0] };
	for (const name of ['upstream', 'cap', 'throat', 'after', 'downstream']) {
		lens.open(name);
		lens.seek(5);
		const g = lens.groups[0];
		let mx = 0;
		let back = 0;
		for (let i = 0; i < g.count; i++) {
			lensCellAt(lens, g, i, lrec);
			if (lrec.scale <= 0) continue;
			const p0x = lrec.pos[0];
			const p0z = lrec.pos[2];
			// Inside the barrel (radius), behind the rim plane, off the back
			// wall (a cell nearer than its radius lies flat, S1 E.2).
			const flat = lrec.d * (20000 / LENS_MAGNIFICATION) < 0.085;
			const backGap = flat ? 0.03 * (LENS_MAGNIFICATION / 20000) * 0.99 : lrec.rc * 0.99;
			if (Math.hypot(lrec.pos[0], lrec.pos[1]) + lrec.rc * lrec.scale > LENS.openingR + 1e-4 || lrec.pos[2] > -lrec.rc * lrec.scale + 1e-4 || lrec.pos[2] < -LENS.depth + backGap - 1e-4) lensInside = false;
			const G0 = lens.uniforms.flowG.value;
			const E0 = lens.uniforms.flowModel2.value.y;
			lens.update(1 / 30);
			lensCellAt(lens, g, i, lrec);
			const dx = lrec.pos[0] - p0x;
			const dz = lrec.pos[2] - p0z;
			lens.uniforms.flowG.value = G0;
			lens.uniforms.flowModel2.value.y = E0;
			lens.state.G = G0;
			lens.state.eddyAngle = E0;
			if (Math.abs(dx) > 0.1) continue;
			const v = Math.hypot(dx, dz) * 30;
			mx = Math.max(mx, v / (LENS.distance + 0.0) / DEG);
			if (dx < -1e-6) back++;
		}
		if (mx > LENS.maxDegS * LENS.speedRatioMax + 1e-6) lensComfort = false;
		if (lens.state.eddy && name !== 'after') eddyOnlyAfter = false;
		if (name !== 'after' && back > 0) backOutsideAfter = false;
		const snd = lens.getSound({});
		numbers.lens.stations[name] = { cTrue: r3(lens.state.cTrue), drawnRatio: r3(lens.state.ratio), K: lens.state.K, eddy: lens.state.eddy, backCells: back, maxDegS: r3(mx), sound: { flow: r3(snd.flow), speed: r3(snd.speed), swirl: snd.swirl } };
	}
	lens.close();
	add('L-01', Math.abs(LENS_MAGNIFICATION - 3000) / 3000 < 0.05, numbers.lens.magnificationLabel, 'lens magnification computed, about 3,000x (F-185 (g), bio C-3)');
	add('L-02', lensInside, 'inside', 'no lens cell outside the opening or in front of the rim (UI-124)');
	add('L-03', lensComfort, 'see stations', `lens cells at most ${LENS.maxDegS * LENS.speedRatioMax} deg/s at ${LENS.distance} m`);
	add('L-04', eddyOnlyAfter && numbers.lens.stations.after.eddy && backOutsideAfter && numbers.lens.stations.after.backCells > 0, numbers.lens.stations.after.backCells, 'turning back only just after the throat, only in the lens (D-020 (2), F-186)');
	add('L-05', Object.values(numbers.lens.stations).every((s) => s.sound.swirl === 0 && s.sound.speed <= 2), 'swirl 0', 'lens sound: speed <= 2, swirl 0 (F-165 FN-U-S1)');

	/* ---------- cardiac (H-xx) ---------- */
	heart.setHeartState('a');
	heart.seekBeat(10, 0);
	let beatsUp = -1;
	const press = heart.state.beatIndex;
	heart.setStairs(true);
	for (let i = 0; i < 2000; i++) {
		heart.update(0.02, null);
		if (beatsUp < 0 && heart.state.rate >= CARDIAC.stairsRate * 0.99) beatsUp = heart.state.beatIndex - press;
	}
	const rateUp = heart.state.rate;
	const dubUp = heart.state.dub;
	// squeeze between the two sounds
	heart.seekBeat(heart.state.beatIndex, heart.state.dub * 0.5);
	const midSqueeze = heart.state.ventricular;
	heart.seekBeat(heart.state.beatIndex, heart.state.dub + CARDIAC.relaxSeconds + 0.01);
	const afterRelax = heart.state.ventricular;
	let beatsDown = -1;
	const press2 = heart.state.beatIndex;
	heart.setStairs(false);
	for (let i = 0; i < 3000; i++) {
		heart.update(0.02, null);
		if (beatsDown < 0 && heart.state.rate <= CARDIAC.restRate * 1.01) beatsDown = heart.state.beatIndex - press2;
	}
	const pat = heart.hearts.patient;
	heart.setHeartState('c');
	for (let i = 0; i < 300; i++) heart.update(0.02, null);
	const ladC = pat.uniforms.uContract.value.x;
	const gaugeC = pat.gauge.ml;
	heart.setHeartState('cr');
	for (let i = 0; i < 100; i++) heart.update(0.02, null);
	const ladCr = pat.uniforms.uContract.value.x;
	const supplyCr = pat.uniforms.uSupply.value.x;
	heart.setHeartState('d');
	for (let i = 0; i < 300; i++) heart.update(0.02, null);
	const ladD = pat.uniforms.uContract.value.x;
	const scarD = pat.uniforms.uScar.value.x;
	const gaugeD = pat.gauge.ml;
	heart.setFrozen(true);
	for (let i = 0; i < 100; i++) heart.update(0.02, null);
	const frozenV = heart.state.ventricular;
	heart.setFrozen(false);
	heart.setHeartState('a');
	numbers.cardiac = {
		restPeriod: r3(60 / CARDIAC.restRate),
		dubAt70: r3(dubOf(60 / CARDIAC.restRate)),
		dubAt100: r3(dubUp),
		rateAfterUp: r3(rateUp),
		beatsUp,
		beatsDown,
		squeezeMidSystole: r3(midSqueeze),
		squeezeAfterRelax: r3(afterRelax),
		ladWeight: { c: r3(ladC), cr: r3(ladCr), d: r3(ladD) },
		scarOnInD: scarD,
		supplyLadInCr: r3(supplyCr),
		gaugeMl: { healthyRest: CARDIAC.gaugeMl.rest, c: r3(gaugeC), d: r3(gaugeD) },
		frozenSqueeze: r3(frozenV),
	};
	add('H-01', Math.abs(beatsUp - CARDIAC.upBeats) <= 1 && Math.abs(rateUp - CARDIAC.stairsRate) < 0.5, beatsUp, 'stairs: 70 -> 100 per minute in about 8 beats (F-188, FN-U-S2)');
	add('H-02', Math.abs(beatsDown - CARDIAC.downBeats) <= 1, beatsDown, 'back to 70 in about 12 beats');
	add('H-03', Math.abs(dubUp - 0.272) < 0.003 && Math.abs(numbers.cardiac.dubAt70 - 0.32) < 1e-6, numbers.cardiac.dubAt100, 'first -> second sound 320 ms at 70, about 272 ms at 100 (F-162)');
	add('H-04', midSqueeze > 0.99 * 0.5 && afterRelax === 0, numbers.cardiac.squeezeMidSystole, 'squeeze from the first sound to the second, relaxed 200 ms after (F-194 (4))');
	add('H-05', Math.abs(ladC - CARDIAC.ladBlocked) < 1e-6 && Math.abs(ladCr - CARDIAC.ladBlocked) < 1e-6 && ladD === 1 && scarD === 1 && supplyCr < 0.05, numbers.cardiac.ladWeight.c, '(c) and (c\') 0.1, never negative; (d) saved muscle 1 + scar 0 (F-189, F-192, F-194 (6))');
	add('H-06', frozenV === 0, frozenV, 'calm / paused: the hearts stop at the end of relaxation (RC-12, UI-44)');

	/* ---------- age schedule (S-xx) ---------- */
	const labels = ageLabelsU01();
	const at = (age) => plaqueAtU01(age, {});
	const s25 = at(25);
	const s35 = at(35);
	const s45 = at(45);
	const s55 = at(55);
	const s65 = at(65);
	numbers.age = {
		monthsPerSecond: r3(labels.monthsPerSecond),
		spread: r3(labels.spread),
		throatNarrowing: { 25: r3(s25.throatNarrowing), 35: r3(s35.throatNarrowing), 45: r3(s45.throatNarrowing), 55: r3(s55.throatNarrowing), 65: r3(s65.throatNarrowing) },
		shoulderNarrowingAt65: r3(s65.shoulderNarrowing),
		burdenThroat: { 45: r3(s45.burdenThroat), 65: r3(s65.burdenThroat) },
	};
	add('S-01', labels.spread < 0.02 && Math.abs(labels.monthsPerSecond - 20) < 0.01, numbers.age.monthsPerSecond, 'five equal 10-year runs, one label "1 second = 20 months" (F-153)');
	add('S-02', s25.throatNarrowing === 0 && s35.throatNarrowing === 0 && s45.throatNarrowing < 0.02 && s55.throatNarrowing > 0.2 && s65.throatNarrowing >= 0.7 && s65.throatNarrowing <= 0.8, numbers.age.throatNarrowing[65], 'L-7: 25/35 unchanged, 45 almost unchanged, 55 visibly narrowed, 65 = 70-80 % (D-023)');
	add('S-03', Math.abs(s65.shoulderNarrowing - 0.29) < 0.02, numbers.age.shoulderNarrowingAt65, 'the shoulder station of Scenes 2-3 about 29 % at 65 (F-165, L-7)');

	model.seek(isNamedState(savedState) ? savedState : 'today');
	const pass = results.every((r) => r.pass);
	return { pass, failed: results.filter((r) => !r.pass).map((r) => r.id), results, numbers, ms: Math.round(performance.now() - t0) };
}

function isNamedState(name) {
	return typeof name === 'string' && name !== 'custom';
}
