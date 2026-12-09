/**
 * @file Self-test of the V3.1 section story and rides (owner: hemodynamics-
 * sim-engineer; T-009 wave 2, D-047). CPU only, its own objects (no GPU).
 * Run inside selftestU02 (ids V-xx) or alone:
 *
 *   const r = selftestV31({ art: { section: cutawaySection, states: STATES } });
 *   r.pass, r.results [{ id, pass, value, line }], r.numbers
 *
 * Default: the art's section (src/bio/cutaway.js); `art: false` = the sim's
 * own section geometry (the same rules).
 */
import { CLOT_HOLD, ageHoldTable, clotArtParams, createSectionStory } from './section-v31.js';
import {
	CLOT_T,
	DEFAULT_SEED,
	MODEL_FRAME,
	MODEL_LUMEN_R,
	RIDE,
	SEED_MASK,
	WALL_SHEAR_RATE,
} from './params.js';
import { CUTAWAY, STATES, cutawaySection } from '../bio/cutaway.js';
import { RIDE_K, RIDE_SHAPES, buildTrueDensityLanes, createRideProfile, rideSpin, rideV31 } from './ride.js';
import { RIDE_V31, SECTION_HOLDS, SECTION_MAGNIFICATION, SECTION_SCALE } from './params-v31.js';
import { burdenAlongU01, sectionU01 } from './age-u01.js';
import { createCutawayFlow, createModelCellRecord, modelCellAt, modelSpeeds, xOfXi, xiOfX } from './cutaway.js';
import { cellIdentity } from './hash.js';

const r3 = (v) => Math.round(v * 1000) / 1000;

export function selftestV31(o = {}) {
	const t0 = performance.now();
	const results = [];
	const add = (id, pass, value, line) => results.push({ id, pass: !!pass, value, line });
	const numbers = {};
	// The art's section by default (what route V draws); art: false = the
	// sim's own geometry.
	const art = o.art === false ? null : o.art && o.art.section ? o.art : { section: cutawaySection, states: STATES };
	const model = createCutawayFlow({ materials: false, scale: SECTION_SCALE, seed: o.seed, art: art || undefined });
	const story = createSectionStory(model, { materials: false, seed: o.seed });
	const rec = createModelCellRecord();
	const sec = {};

	/* ---------- V-01 the section's labels from the one M ---------- */
	const L = model.labels;
	numbers.labels = { M: L.magnification, N: r3(L.N), CN: L.CN, K: L.K, mmPerMetre: L.mmPerMetre, trueRedMm: r3(L.trueRedAtModelMm) };
	add('V-01', L.magnification === SECTION_MAGNIFICATION && SECTION_MAGNIFICATION === 100 && L.CN === 17 && L.K === 2500 && L.mmPerMetre === 10, numbers.labels, 'section labels from the ONE M (F-185 round 8 (l)): «100×», N about 17, K_M 2,500, «1 м=10 мм»');

	/* ---------- V-02 the age hold ---------- */
	{
		model.seek('age15');
		const rows = [];
		let hiddenOk = true;
		let shownOk = true;
		for (let k = 0; k < SECTION_HOLDS.age.stops.length; k++) {
			story.age.begin();
			let i = -1;
			let n = 0;
			while (i < 0 && n < 2000) {
				i = story.age.advance(1 / 90);
				n++;
				if (i < 0 && L.timeMode !== 'ageLapse') hiddenOk = false;
			}
			shownOk = shownOk && L.timeMode === 'slow';
			const sp = modelSpeeds(model);
			rows.push({ stop: i, age: story.age.value, heldS: r3(n / 90), MO: story.ageTable[k].MO, F: L.Klabel, narrowing: r3(model.state.narrowing), throatCentreDegS: r3(sp.throatCentreDegS) });
		}
		numbers.age = rows;
		const ok = rows.every((r, k) => r.stop === k && r.age === SECTION_HOLDS.age.stops[k] && Math.abs(r.heldS - SECTION_HOLDS.age.seconds[k]) < 0.02 && r.throatCentreDegS <= 15);
		add('V-02', ok && hiddenOk && shownOk, rows, 'age hold: stops 25/35/45/65 after the design seconds; cells hidden while held («Секундэд {MO} сар», F-153), shown at each stop in slow motion «{F}× удаан» under 15 deg/s (F-185 round 8)');
	}

	/* ---------- V-03 the tear ---------- */
	{
		model.seek('today');
		const G0 = model.state.G;
		story.setTear(0.5);
		model.update(1);
		const frozen = model.state.G === G0 && L.timeMode === 'model';
		story.setTear(1);
		const pl = story.cells.platelet;
		const n = pl.drawn;
		let near = true;
		for (let i = 0; i < n; i++) if (Math.abs(pl.pos[3 * i] - CUTAWAY.crackX) > 0.04) near = false;
		numbers.tear = { platelets: n, frozen, modeAfter: L.timeMode };
		add('V-03', frozen && n === SECTION_HOLDS.tear.platelets && near && L.timeMode === 'slow', numbers.tear, 'tear 0..1: «Загвар», the cells stand while it opens (F-154 V3.1 (9)); the first platelets stick at the crack (F-099, F-101)');
	}

	/* ---------- V-04 the clot hold, V-05 flowing cells, V-06 its cells ---------- */
	{
		const rows = [];
		let prevFill = -1;
		let prevDrawn = -1;
		let monotone = true;
		let fastOk = true;
		const stops = [];
		let i = -1;
		let n = 0;
		story.clotHold.begin();
		while (n < 4000) {
			i = story.clotHold.advance(1 / 90);
			n++;
			if (story.fill < prevFill - 1e-12 || story.clot.drawn < prevDrawn - 1e-9) monotone = false;
			prevFill = story.fill;
			prevDrawn = story.clot.drawn;
			if (i < 0 && L.timeMode !== 'fast') fastOk = false;
			if (n % 45 === 0) rows.push({ heldS: r3(n / 90), fill: r3(story.fill), T: r3(story.T), c: r3(story.clot.c), o: r3(story.clot.o), drawn: r3(story.clot.drawn), q: r3(story.q), R: story.labels.Rlabel, stuckPlt: story.cells.platelet.drawn, stuckRed: story.cells.red.drawn });
			if (i >= 0) {
				stops.push({ stop: i, heldS: r3(n / 90), mode: L.timeMode, q: r3(model.state.q), o: r3(story.clot.o), F: L.Klabel, flowing: flowingInside(model, sec) });
				const G = model.state.G;
				model.update(1);
				stops[stops.length - 1].moves = model.state.G !== G;
				if (i === CLOT_HOLD.fills.length - 1) break;
				story.clotHold.begin();
			}
		}
		numbers.clot = { R: CLOT_HOLD.R, Rlabel: CLOT_HOLD.Rlabel, spread: r3(CLOT_HOLD.spread), stops, rows };
		const M = SECTION_MAGNIFICATION;
		const rOk = CLOT_HOLD.R.every((R) => Math.abs(R - M) / M > 0.1) && CLOT_HOLD.spread <= 0.1;
		add('V-04', monotone && fastOk && rOk && stops.length === 2, { R: CLOT_HOLD.Rlabel, spread: r3(CLOT_HOLD.spread), monotone, fastOk }, 'clot hold: fill and drawn clot monotone; cells hidden with «{R}× хурдан», R one factor (within 10 %) and not «100» (F-154 V3.1 (10))');
		const [s0, s1] = stops;
		add('V-05', s0 && s1 && s0.mode === 'slow' && s0.q >= 0.95 && s0.o >= 0.3 && s0.o <= 0.45 && s0.moves && s1.mode === 'still' && s1.q === 0 && !s1.moves && s0.flowing.bad === 0 && s1.flowing.bad === 0, stops, 'stops: pale head (closed share 0.3-0.45) with the cells passing, flow not reduced; the block with q = 0 and every cell standing on both sides (F-154 V3.1 (11), F-186); no flowing cell inside the clot or the wall');
		// The clot's own cells: the CPU twin of the chunk puts every one where
		// it was placed; inside the channel the plaque left, behind the cut.
		const tw = { uniforms: story.uniforms, cellFactor: model.cellFactor };
		let err = 0;
		let outside = 0;
		const base = Object.assign({}, model.profile.artParams || {});
		const p0 = clotArtParams(0, {});
		p0.pale = p0.red = p0.block = p0.c = 0;
		for (const g of [story.cells.platelet, story.cells.red])
			for (let k = 0; k < g.drawn; k++) {
				modelCellAt(tw, g, k, rec);
				err = Math.max(err, Math.hypot(rec.pos[0] - g.pos[3 * k], rec.pos[1] - g.pos[3 * k + 1], rec.pos[2] - g.pos[3 * k + 2]));
				const x = g.pos[3 * k];
				const y = g.pos[3 * k + 1];
				const z = g.pos[3 * k + 2];
				let r = 0;
				let yl = 0;
				if (model.artSection) {
					Object.assign(base, { crack: 1, pale: 0, red: 0, block: 0 });
					model.artSection(x, base, sec);
					r = sec.r;
					yl = sec.yl;
				} else {
					r = sectionU01(burdenAlongU01(xiOfX(x), 65, 0), sec).lumenR * MODEL_LUMEN_R;
					yl = MODEL_LUMEN_R - r;
				}
				// Platelets stuck ON the surface (centre lifted 0.4 rc), red
				// cells in the clot: the centre inside the plaque's channel.
				const keep = (g.kind === 'red' ? 0.5 : 0.3) * rec.rc;
				if (Math.hypot(y - yl, z) + keep > r + 1e-4 || z > -rec.rc + 1e-6 || rec.scale < 0.99) outside++;
			}
		numbers.stuck = { platelets: story.cells.platelet.drawn, red: story.cells.red.drawn, twinErrM: r3(err * 1000) / 1000, outside };
		add('V-06', err < 1e-4 && outside === 0 && story.cells.red.drawn === SECTION_HOLDS.caught.red, numbers.stuck, 'the clot\'s own platelets and caught red cells stay where they were caught (CPU twin), inside the channel, behind the cut, full size (F-107, NOTE.note.30)');
	}

	/* ---------- V-07 wire, balloon, stent, flow back ---------- */
	{
		const steps = [];
		for (let k = 0; k < 3; k++) {
			story.tools.begin();
			let i = -1;
			let n = 0;
			while (i < 0 && n < 2000) {
				i = story.tools.advance(1 / 90);
				n++;
			}
			steps.push({ step: i, heldS: r3(n / 90), q: model.state.q, wireX: r3(story.tools.state.wireX), balloon: r3(model.params.balloon), stent: r3(model.params.stent) });
		}
		let t = 0;
		while (t < 8) {
			story.update(1 / 90);
			model.update(1 / 90);
			t += 1 / 90;
		}
		const back = { q: r3(model.state.q), balloon: model.params.balloon, withdraw: story.tools.state.withdraw, flowing: flowingInside(model, sec) };
		numbers.tools = { steps, back };
		add('V-07', steps.every((s, k) => s.step === k && s.q === 0) && steps[0].wireX > xOfXi(MODEL_FRAME.plaqueMm) && back.q > 0.99 && back.balloon === 0 && back.withdraw === 1 && back.flowing.bad === 0, numbers.tools, 'W7 holds: wire across, balloon open, stent open with the flow held; then deflate, withdraw and the 3 s flow return (F-123, S1 C.7)');
	}

	/* ---------- V-08 rides of route V3.1 ---------- */
	{
		const rows = [1, 3].map((n) => {
			const p = createRideProfile(rideV31(n));
			const frontWrap = RIDE.box.windowAheadM + RIDE.box.lengthM / 2 - p.travelEnd;
			return { ride: n, seconds: p.seconds, cruiseShare: r3(p.cruiseSeconds / p.seconds), K: p.K, vd: r3(p.vd), v: r3(p.v), Gend: r3(p.Gend), travelM: r3(p.travelEnd), realUm: r3(p.realMicrometres), frontWrapM: r3(frontWrap), warnings: p.warnings };
		});
		const motion = rows.reduce((a, r) => a + r.seconds, 0);
		numbers.rides = { rows, motionSeconds: motion };
		add('V-08', rows.every((r) => !r.warnings.length && r.Gend <= RIDE.gMaxCheck && r.frontWrapM >= RIDE.box.wrapClearM) && motion <= RIDE.maxMotionSeconds && rows[0].seconds === RIDE_V31.rides[0], numbers.rides, 'rides 30 s and 18 s: UI-142..UI-144 limits (band widened by D-047), travel inside the checked no-overlap range, nothing wraps within 22 m ahead (render V-C2), 48 of 60 s');
	}

	/* ---------- V-09 turning, V-10 true density while moving ---------- */
	{
		const s = WALL_SHEAR_RATE / RIDE_K;
		const spin = rideSpin(s);
		// Share of time mid-flip (faster than half the peak), numerically.
		const a = 0.32;
		let flip = 0;
		const N = 3600;
		for (let k = 0; k < N; k++) {
			const th = (2 * Math.PI * k) / N;
			const rate = a / (Math.cos(th) * Math.cos(th) + a * a * Math.sin(th) * Math.sin(th));
			if (rate > 0.5 / a) flip++;
		}
		numbers.spin = { shear: r3(s), minDegS: r3(spin.minDegS), maxDegS: r3(spin.maxDegS), meanDegS: r3(spin.meanDegS), turnS: r3(spin.turnSeconds), flipShare: r3(flip / N), meanTurnIn18sDeg: r3(spin.meanDegS * 18), meanTurnIn30sDeg: r3(spin.meanDegS * 30) };
		add('V-09', spin.maxDegS <= RIDE.spinMaxDegS && spin.minDegS < 1.5 && spin.turnSeconds > 100, numbers.spin, 'red cells turn about the lateral axis only on a Jeffery orbit: about 1 deg/s lying along the flow, flips up to about 9 deg/s (<= 10), one turn about 130 s (bio V3 2.2, F-208)');
		const still = buildTrueDensityLanes({ seed: o.seed });
		const gMove = s * RIDE_V31.trueMoveSeconds;
		const ov = trueMotionOverlaps(still, gMove, 16, 0, o.seed);
		numbers.trueMoving = { red: still.red, platelets: still.platelets, share: r3(still.share), gMove: r3(gMove), overlapPairs: ov.pairs };
		add('V-10', ov.pairs === 0 && still.share >= 0.5, numbers.trueMoving, 'true density while moving: the packed cells drift and turn for 5 s of travel without cutting each other, the pod, the head zone or the lining (EXPERIENCE W3, F-208 (15))');
	}

	numbers.clotT = CLOT_T.closed;
	numbers.ageTable = ageHoldTable();
	numbers.ms = Math.round(performance.now() - t0);
	return { pass: results.every((r) => r.pass), results, numbers };
}

/** Drawn flowing cells of the model that reach into the clot or the wall
 *  (centre plus drawn radius outside the open channel at their x). */
function flowingInside(model, sec) {
	const rec = createModelCellRecord();
	let bad = 0;
	let n = 0;
	for (const g of model.groups) {
		if (g.kind === 'white') continue;
		for (let i = 0; i < g.drawn; i++) {
			modelCellAt(model, g, i, rec);
			if (rec.scale <= 1e-3) continue;
			n++;
			const x = rec.pos[0];
			const rcs = rec.rc * rec.scale;
			let top;
			let floor;
			if (model.artSection) {
				model.artSection(x, model.profile.artParams, sec);
				top = sec.lumenTop;
				floor = sec.clotTop;
			} else {
				const r = model.lumenAt(x);
				top = model.uniforms.flowLumen.value.x;
				floor = top - 2 * r;
			}
			if (rec.pos[1] + rcs > top + 1e-4 || rec.pos[1] - rcs < floor - 1e-4) bad++;
		}
	}
	return { bad, of: n };
}

/**
 * Pairs of the packed layout that cut each other at some travel g in
 * (0, gMax] when shown while moving (V3.1): positions x + Y g, the same
 * Jeffery turning as the chunk; `steps` samples. Audit (event time).
 */
function trueMotionOverlaps(still, gMax, steps = 6, margin = 0, seed = DEFAULT_SEED) {
	const cells = still.lanes;
	const bad = new Set();
	for (let k = 1; k <= steps; k++) {
		const g = (gMax * k) / steps;
		const moved = cells.map((c) => {
			const id = cellIdentity(c.id, 0, seed & SEED_MASK);
			const m = { kind: c.kind, size: c.size, pos: [c.x + c.Y * g, c.X, c.Y], axes: RIDE_SHAPES.bodyAxes(c.kind, id, c.Y, g, {}) };
			m.pts = RIDE_SHAPES.samplePoints(m);
			return m;
		});
		for (let i = 0; i < moved.length; i++)
			for (let j = i + 1; j < moved.length; j++) {
				const a = moved[i];
				const b = moved[j];
				if (Math.hypot(a.pos[0] - b.pos[0], a.pos[1] - b.pos[1], a.pos[2] - b.pos[2]) > a.size.a + b.size.a + 0.05) continue;
				let hit = false;
				for (const p of a.pts) if (RIDE_SHAPES.insideCell(b, p, margin)) { hit = true; break; }
				if (!hit) for (const p of b.pts) if (RIDE_SHAPES.insideCell(a, p, margin)) { hit = true; break; }
				if (hit) bad.add(`${i},${j}`);
			}
	}
	return { pairs: bad.size, cells: cells.length, gMax, list: [...bad] };
}
