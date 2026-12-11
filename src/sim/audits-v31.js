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
 *
 * V-24 on: the hands slices behind `hands=1` (T-011, D-056). Their logic is
 * pure arithmetic with its own audit function, so the same rows also run
 * without a browser (V-24..V-27: auditHeartSqueeze of heart-squeeze.js;
 * V-28..V-32: auditRescueV5 of rescue-v5.js; V-34..V-37 and V-39:
 * auditTwinModel of twin-model.js). V-33 needs the model: the rescue
 * against the W7 story of section-v31, frame by frame. V-38 needs the art:
 * the twins' tokens are icon names of src/bio/v4-pictures.js. V-36 and
 * V-39 hold bio's ruling R-1 (D-059): the twins' counts are fixed, only the
 * marked people are drawn, and more habits always show fewer.
 */
import { BALLOON_PRESS, createCutawayFlow, createModelCellRecord, modelCellAt, modelSpeeds, xOfXi, xiOfX } from './cutaway.js';
import { CLOSEUP_WHITE, createCloseupWhite } from './closeup-white.js';
import { CLOT_HOLD, ageHoldTable, clotArtParams, createHold, createSectionStory, toolsAt } from './section-v31.js';
import {
	CLOT_T,
	DEFAULT_SEED,
	MODEL_ENLARGEMENT,
	MODEL_FRAME,
	MODEL_K,
	MODEL_LESION,
	MODEL_LUMEN_R,
	MODEL_MAGNIFICATION,
	RIDE,
	SEED_MASK,
	WALL_SHEAR_RATE,
} from './params.js';
import { CUTAWAY, SECTION_PIECE, SECTION_PLACE, STATES, cutawaySection } from '../bio/cutaway.js';
import { HABIT_ICONS, RISK_ICONS } from '../bio/v4-pictures.js';
import { LDL_ENTRY, LDL_PHASE, createLdlEntry } from './ldl-entry.js';
import { RESCUE_V5, auditRescueV5, createRescue } from './rescue-v5.js';
import { RIDE_DENSITY, RIDE_V31, SECTION_HOLDS, SECTION_MAGNIFICATION, SECTION_SCALE } from './params-v31.js';
import {
	RIDE_K,
	RIDE_SHAPES,
	buildTrueDensityLanes,
	createRide,
	createRideCellRecord,
	createRideProfile,
	rideCellAt,
	rideDrawnRedIn,
	rideSpin,
	rideTrueRedIn,
	rideV31,
} from './ride.js';
import { TWIN_MODEL, TWIN_TOKENS, auditTwinModel, evaluateTwin } from './twin-model.js';
import { WALL_LDL, WALL_LDL_HOLD, WALL_LDL_PHASE, createWallCloseUpLdl, wallSheetTopY } from './wall-ldl.js';
import { WALL_MAGNIFICATION, createWallCloseUp } from '../bio/wall-closeup.js';
import { burdenAlongU01, sectionU01 } from './age-u01.js';
import { auditHeartSqueeze } from './heart-squeeze.js';
import { cellIdentity } from './hash.js';
import { tierCount } from '../render/tier.js';
import { twoFigures } from './lanes.js';

const r3 = (v) => Math.round(v * 1000) / 1000;
/** Route V's piece (D-051): the flow's ends, as u02-world passes them. */
const PIECE = [SECTION_PIECE.xMin, SECTION_PIECE.xMax];
const DEG = Math.PI / 180;

export function selftestV31(o = {}) {
	const t0 = performance.now();
	const results = [];
	const add = (id, pass, value, line) => results.push({ id, pass: !!pass, value, line });
	const numbers = {};
	// The art's section by default (what route V draws); art: false = the
	// sim's own geometry.
	const art = o.art === false ? null : o.art && o.art.section ? o.art : { section: cutawaySection, states: STATES };
	const model = createCutawayFlow({ materials: false, scale: SECTION_SCALE, ends: PIECE, seed: o.seed, art: art || undefined });
	const story = createSectionStory(model, { materials: false, seed: o.seed });
	const rec = createModelCellRecord();
	const sec = {};

	/* ---------- V-01 the section's labels from the one M ---------- */
	const L = model.labels;
	numbers.labels = { M: L.magnification, N: r3(L.N), CN: L.CN, K: L.K, mmPerMetre: L.mmPerMetre, trueRedMm: r3(L.trueRedAtModelMm) };
	// D-051: the art raises SECTION_SCALE; every label follows the one
	// constant (M = 40 x scale, N = N_model / scale, K_M = 1,000 x scale).
	const wantM = MODEL_MAGNIFICATION * SECTION_SCALE;
	add('V-01', L.magnification === SECTION_MAGNIFICATION && Math.abs(SECTION_MAGNIFICATION - wantM) < 1e-9 && L.CN === twoFigures(MODEL_ENLARGEMENT / SECTION_SCALE) && Math.abs(L.K - MODEL_K * SECTION_SCALE) < 1e-9 && Math.abs(L.mmPerMetre - 1000 / wantM) < 1e-9, numbers.labels, `section labels from the ONE M (F-185 round 8 (l)): «${r3(wantM)}×» = 40 x SECTION_SCALE ${SECTION_SCALE}, N = ${r3(MODEL_ENLARGEMENT / SECTION_SCALE)} (shown ${twoFigures(MODEL_ENLARGEMENT / SECTION_SCALE)}), K_M = ${r3(MODEL_K * SECTION_SCALE)}, «1 м=${r3(1000 / wantM)} мм»`);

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

	/* ---------- V-11 balloon -> stent: the channel never narrows again ---------- */
	numbers.toolsMonotone = toolsMonotone(art, o.seed);
	{
		const t = numbers.toolsMonotone;
		add('V-11', t.story.drops === 0 && t.story.stentStart >= BALLOON_PRESS - 1e-9 && t.story.modelDrops === 0 && t.story.narrowRises === 0 && t.direct.drops === 0 && t.direct.narrowRises === 0 && t.story.end >= 0.999 && t.direct.end >= 0.999, t, 'balloon -> stent monotone (T-009): the pushed stentOpen and the model\'s opening never drop and the drawn narrowing never rises from the balloon\'s first opening through the stent, the deflation and the withdrawal; the stent hold starts at what the full balloon pressed (story timeline and the direct setBalloon / setStent path)');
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

	/* ---------- V-12 drawn density never rises with distance, V-13 N near only ---------- */
	{
		const ride = createRide({ seed: o.seed, materials: false });
		const L = ride.lanes;
		const nearM = RIDE_DENSITY.nearM;
		const sh = RIDE_DENSITY.shellsM;
		const rows = {};
		let rising = 0;
		for (const tier of ['p100', 'p50', 'p25']) {
			const lim = tierCount(L.red, tier);
			// The near window (sphere), then the shells ahead.
			const parts = [[0, nearM, false]];
			for (let k = 1; k < sh.length; k++) parts.push([sh[k - 1], sh[k], true]);
			const Ns = parts.map(([a, b, ahead]) => rideTrueRedIn(a, b, ahead) / rideDrawnRedIn(L.lanes, lim, a, b, ahead));
			for (let k = 1; k < Ns.length; k++) if (Ns[k] < Ns[k - 1] - 1e-9) rising++;
			rows[tier] = Ns.map((v, k) => `${parts[k][0]}-${parts[k][1]} m: 1/${r3(v)}`);
		}
		// What the student sees at the cruise of ride 1 (P50 as built; a
		// count, not asserted): red cells drawn in the window within 22 m.
		const rec = createRideCellRecord();
		const p1 = createRideProfile(rideV31(1));
		const inView = [];
		const near = [];
		const lim50 = tierCount(L.red, 'p50');
		const rank = new Map();
		let rr = 0;
		for (const l of L.lanes) if (l.kind === 'red') rank.set(l, rr++);
		for (let k = 0; k <= 6; k++) {
			const G = (p1.Gend * k) / 6;
			let v = 0;
			let n = 0;
			for (const g of ride.rideGroups) {
				if (g.kind !== 'red') continue;
				for (let i = 0; i < g.count; i++) {
					if (rank.get(g.lanes[i]) >= lim50) continue;
					rideCellAt(ride, g, i, G, rec);
					const [x, y, z] = rec.rel;
					const r = Math.hypot(x, y, z);
					if (r < nearM) n++;
					if (x > 0 && r < 22 && Math.atan2(Math.abs(y), x) <= 44 * DEG && Math.abs(Math.atan2(z, Math.hypot(x, y))) <= 25 * DEG) v++;
				}
			}
			inView.push(v);
			near.push(n);
		}
		numbers.rideDensity = { red: L.red, platelets: L.platelets, whites: L.whites, redPerPlatelet: r3(L.red / Math.max(1, L.platelets)), nearLodRed: ride.rideGroups[0].count, farRed: ride.rideGroups[1].count, thinning: rows, ride1P50: { redInWindow22m: inView, redWithin10m: near } };
		add('V-12', rising === 0 && L.red === RIDE.red && L.whites === 0 && L.red / L.platelets >= 14 && L.red / L.platelets <= 21, numbers.rideDensity, 'ride: drawn red per true cell never rises with distance at P100, P50 and P25 (near window, then 10-16 and 16-22 m ahead); RIDE.red all placed, platelets about 1 per 20 with the near-wall excess, no white cell (bio R-1 2026-12-10, F-148, F-015)');
		// V-13: the strip's N is the near window's (independent sum over the
		// drawn instances of each tier), never the whole volume's.
		const nearOnly = {};
		let ok = true;
		for (const tier of ['p100', 'p50', 'p25']) {
			ride.setTier(tier);
			const lim = tierCount(L.red, tier);
			let drawn = 0;
			for (const g of ride.rideGroups) {
				if (g.kind !== 'red') continue;
				for (let i = 0; i < g.count; i++) {
					if (rank.get(g.lanes[i]) >= lim) continue;
					const rho = Math.hypot(g.laneData[4 * i + 1], g.laneData[4 * i] - RIDE.eyeWallM);
					if (rho < nearM) drawn += (2 * Math.sqrt(nearM * nearM - rho * rho)) / g.slotData[4 * i + 1];
				}
			}
			const want = rideTrueRedIn(0, nearM) / drawn;
			const whole = L.trueRed / lim;
			nearOnly[tier] = { N: r3(ride.labels.N), label: ride.labels.Nlabel, nearWindow: r3(want), wholeVolume: r3(whole), drawnNear: r3(drawn) };
			if (Math.abs(ride.labels.N - want) > 1e-6 * want || ride.labels.Nlabel !== twoFigures(want)) ok = false;
		}
		ride.setTier('p50');
		numbers.rideNearN = nearOnly;
		add('V-13', ok, nearOnly, 'ride strip «1/{N}»: N = true red cells within the near window / drawn there (NOTE.note.24 near value), two figures, at every tier; never from the whole volume, no far value (bio R-1 2026-12-10, F-148)');
	}

	/* ---------- V-15 the flow runs in the drawn piece (D-051) ---------- */
	{
		const m = createCutawayFlow({ materials: false, scale: SECTION_SCALE, ends: PIECE, seed: o.seed, art: art || undefined });
		m.seek('age25');
		let out = 0;
		let faded = 0;
		let n = 0;
		let minS = Infinity;
		let maxS = -Infinity;
		const fadeOk = { at: 0, of: 0 };
		for (let f = 0; f < 600; f++) {
			m.update(1 / 30);
			if (f % 20) continue;
			for (const g of m.groups)
				for (let i = 0; i < g.drawn; i++) {
					modelCellAt(m, g, i, rec);
					if (rec.scale <= 1e-3) continue;
					n++;
					const s = rec.pos[0];
					minS = Math.min(minS, s);
					maxS = Math.max(maxS, s);
					if (s < PIECE[0] - 1e-6 || s > PIECE[1] + 1e-6) out++;
					// Within 1 mm of a face a cell is a speck (end fade).
					if (Math.min(s - PIECE[0], PIECE[1] - s) < 0.001) {
						fadeOk.of++;
						if (rec.scale <= 0.1) fadeOk.at++;
						else faded++;
					}
				}
		}
		numbers.piece = { ends: PIECE, modelEnds: m.ends, samples: n, minX: r3(minS), maxX: r3(maxS), outside: out, notFadedAtFace: faded, atFace: fadeOk.of, lengthMm: r3((PIECE[1] - PIECE[0]) * CUTAWAY.mmPerMetre) };
		add('V-15', m.ends[0] === PIECE[0] && m.ends[1] === PIECE[1] && out === 0 && faded === 0 && n > 0 && minS < PIECE[0] + 0.05 && maxS > PIECE[1] - 0.05, numbers.piece, 'route V flow runs between the faces of the drawn piece (SECTION_PIECE, D-051): no cell outside it, every cell a speck at a face (end fade), cells reach both ends; U01 keeps the whole model');
	}

	/* ---------- V-14 cholesterol particles enter the wall (D-051 (2)) ---------- */
	numbers.ldl = ldlEntryAudit(art, o.seed);
	{
		const a = numbers.ldl;
		add('V-14', a.pass, a.summary, 'D-051 (2): enlarged particles (NOTE.note.5 {K} from the one M) come along the wall, cross the UNBROKEN lining only inside the deposit zone (art streak band, over the plaque), end inside the wall (under the lining, above the inner elastic sheet; the sinkers in the core\'s place), never in the wall before their crossing; the sinkers on the close-up phases and deep (lower half of the inner layer) at 25 once sunk (bio close-up C-7); F-153 shares per year (70 % at 15-25, 25 % at 25-65); positions a pure function of the age (reversible); none in the channel when the flow is shown; under UI-19 model limits (max <= 8, median <= 4 deg/s) on both age holds; nothing moves or is written at Calm view');
	}

	/* ---------- V-16..V-19 particles in the wall close-up (D-052) ---------- */
	numbers.wallLdl = wallLdlAudit(o.seed);
	{
		const w = numbers.wallLdl;
		add('V-16', w.sizeOk, w.size, `wall close-up particle drawn <= zones.maxParticleM (0.6 of the drawn lining, F-217 (3)); K = drawn / (20.5 nm x M ${WALL_MAGNIFICATION}) computed (NOTE.note.5): «${w.size.K}»`);
		add('V-17', w.crossOk, w.cross, 'close-up crossings only at the art\'s zones.crossings spots (a cell\'s thin part, F-215, F-217 (4)): every sample touching the drawn lining is a crossing at its spot at the front edge; arrival over the lining from the channel zone, over every nucleus until above the spot; one particle at a spot at a time');
		add('V-18', w.wallOk, w.wall, 'close-up: after the crossing every particle is wholly under the drawn lining and above the art\'s wavy elastic sheet (never below it, F-216, F-217 (5)); the gathered ones in the deep band (restY1..deepY0); the droplets\' amount (gather) rises 0 -> 1 with the merged particles');
		add('V-19', w.timeOk, w.time, `close-up time: pure function of the one age clock (reversible), zero motion and no write at Calm view; a crossing <= 1.5 years of drawn age (F-217 (9)) and >= 1.5 s at the proposed hold rate ${WALL_LDL.holdYearsPerSecond} years/s; UI-19 model limits (max <= 8, median <= 4 deg/s); F-153 per-year shares`);
	}

	/* ---------- V-20..V-23 V4 steps 1, 3 and 4 (T-010, D-053) ---------- */
	numbers.v4 = v4Audit(art, o.seed);
	{
		const v = numbers.v4;
		add('V-20', v.liningOk, v.lining, 'V4 step 1: after setLiningState(1) more particles enter and stay at the patch than beside it (per spot >= 2x; state 0: no patch excess; F-072 direction, ratio heldShare for bio); the others pass over the lining with the blood and never touch it; nothing drawn at 15 (the press) depends on the state; the section holds fewer at state 0 (its zone is the patch), the same at 15; positions a pure function of age + state');
		add('V-21', v.surfaceOk, v.surface, 'no particle on the lining\'s surface: at the still ages 15 and 25 (step 1, step 3) every drawn particle is wholly under the lining\'s top surface (none settled on it, none standing in the channel), at state 0 and 1, in the close-up and (channel) on the section; during the hold only a crossing at its spot touches it (V-17)');
		add('V-22', v.whiteOk, v.white, 'V4 step 3: the white cell comes from the blood side (on the top surface while it rolls and waits, never below it), rolls ONLY over the patch (bio v4-script defect 18), stops at a patch seam at the front edge (between two lining cells, F-158), waits for the press (60 s: still ARRESTED), passes THROUGH the lining (height never rises), takes up two droplets and is STUCK about 6 s after the press, wholly under the drawn lining and above the elastic sheet, and stays (30 s); Calm view: nothing moves; skip() places the same pose; the same end for 72 and 90 Hz frames; no particle drawn at 25 inside it; rolling under UI-19 (<= 8 deg/s) at 1.3 m with the F-063 label (realSpeed)');
		add('V-23', v.compareOk, v.compare, 'V4 step 4 compare: compare(true) shows the section at 15 and compare(false) the age it had (65) - one jump each way, no age in between, the hold keeps its value and stretch; the healthy channel is open (narrowing lower at 15)');
	}

	/* ---------- V-24..V-27 hands slice A: the pinched artery of the hand-held heart (T-011, D-056 / D-058 (1)) ---------- */
	{
		// The pinch is pure arithmetic (src/sim/heart-squeeze.js): its own
		// audit runs here and, without a browser, under node.
		const a = auditHeartSqueeze();
		numbers.squeeze = a.numbers;
		const row = (id, key) => add(id, a.rows[key].pass, a.rows[key].value, a.rows[key].line);
		row('V-24', 'bounds');
		row('V-25', 'timing');
		row('V-26', 'limits');
		row('V-27', 'calm');
	}

	/* ---------- V-28..V-33 hands slice B: the rescue by hand (T-011, D-056 / D-058 (2)) ---------- */
	{
		const a = auditRescueV5();
		numbers.rescue = a.numbers;
		const row = (id, key) => add(id, a.rows[key].pass, a.rows[key].value, a.rows[key].line);
		row('V-28', 'gates');
		row('V-29', 'bounds');
		row('V-30', 'result');
		row('V-31', 'skill');
		row('V-32', 'calm');
		const tw = rescueStoryTwin(art, o.seed);
		numbers.rescueTwin = tw;
		add('V-33', tw.pass, tw, 'rescue = the W7 story (section-v31): the same wire ends, balloon press, ride-in and let-down seconds; "crossed" is 5 real mm beyond the far end of the clot, beyond the plaque and beyond the last of the drawn clot; the story driven by the rescue\'s timeline value shows, frame by frame, the tools the rescue reports (the parked tip within the last stretch of its travel while the balloon rides in), the same art patch and the same channel on the model; the flow stands until the balloon has left, the channel never narrows again, and the flow comes back in the same frame for both');
	}

	/* ---------- V-34..V-39 hands slice C: the twins as "risk, not fate" (T-011, D-056 / D-058 (3), D-059) ---------- */
	{
		const a = auditTwinModel();
		numbers.twins = a.numbers;
		const row = (id, key) => add(id, a.rows[key].pass, a.rows[key].value, a.rows[key].line);
		row('V-34', 'table');
		row('V-35', 'tokens');
		row('V-36', 'draw');
		row('V-37', 'compare');
		// The tokens are icons that exist: the habits are the first three
		// habit cards (HAB.card.1-3; the fourth, 'share', is no twin token),
		// the fixed ones are the two risk cards nobody can change; no other
		// icon of the two sets is accepted as a token.
		const refused = [...RISK_ICONS, ...HABIT_ICONS].filter((id) => {
			try {
				evaluateTwin([id]);
				return false;
			} catch {
				return true;
			}
		});
		const want = [...RISK_ICONS, ...HABIT_ICONS].filter((id) => !TWIN_TOKENS.includes(id));
		const icons = { habits: TWIN_MODEL.habits, habitIcons: HABIT_ICONS, fixed: TWIN_MODEL.fixed, refused };
		add('V-38', TWIN_MODEL.habits.join() === HABIT_ICONS.slice(0, 3).join() && HABIT_ICONS[3] === 'share' && TWIN_MODEL.fixed.every((id) => RISK_ICONS.includes(id)) && TWIN_TOKENS.every((id) => RISK_ICONS.includes(id) || HABIT_ICONS.includes(id)) && refused.join() === want.join() && refused.length === 9, icons, 'twins: the tokens are icon names of src/bio/v4-pictures.js - the three habits are the first three habit cards in their order (HAB.card.1-3), age and family are risk cards; the other eight risk icons and the fourth habit card are refused as tokens (bio A.4: no body weight, no alcohol, no cigarette; the student never gives a risk)');
		row('V-39', 'order');
	}

	numbers.clotT = CLOT_T.closed;
	numbers.ageTable = ageHoldTable();
	numbers.ms = Math.round(performance.now() - t0);
	return { pass: results.every((r) => r.pass), results, numbers };
}

/**
 * V-14 (D-051 (2)): the particles on a fresh model at the art's section,
 * driven by the age hold exactly as the lever does (90 Hz held seconds),
 * on the main and the demo hold. Event-time audit (allocates).
 */
function ldlEntryAudit(art, seed) {
	const model = createCutawayFlow({ materials: false, scale: SECTION_SCALE, ends: PIECE, seed, art: art || undefined });
	const ldl = createLdlEntry(model, { materials: false, seed });
	const sec = {};
	const p = { age: 15, crack: 0, pale: 0, red: 0, block: 0, heal: 0, healStep: 0.04, stentOpen: 0, struts: 0, streakOff: 0 };
	const rec = { x: 0, y: 0, z: 0, s: 0, phase: 0, lumenBottom: 0, depth: 0 };
	const n = ldl.count;
	const bad = { outsidePiece: 0, crossOutside: 0, wallBeforeCross: 0, endOutside: 0, sinkOutsideCore: 0, inWallAbove: 0, inWallBelowSheet: 0, lumenAtStop: 0, notReversible: 0, calmMoved: 0, phaseNotCloseUp: 0, notDeepAt25: 0 };
	// The art's streak band (model-material.js GLSL: -0.14 < x < 0.1) over the plaque.
	const zone = [Math.max(-0.14, CUTAWAY.plaqueStart), Math.min(0.1, CUTAWAY.plaqueEnd)];
	const lw = CUTAWAY.lineWidth;
	// Per particle: its crossing x and its last drawn place in the wall.
	for (let i = 0; i < n; i++) {
		const e = ldl.data.entry[i];
		const x = ldl.data.ex[i];
		if (x < zone[0] || x > zone[1]) bad.crossOutside++;
		// Scan its life at small age steps.
		let last = null;
		for (let a = e - LDL_ENTRY.driftYears - 0.01; a <= ldl.data.endAge[i] + 0.1; a += 0.02) {
			ldl.particleAt(i, a, true, rec);
			if (rec.s <= 0.02) continue;
			p.age = a;
			if (model.artSection) model.artSection(rec.x, p, sec);
			const T = model.artSection ? sec.T : 0.004;
			const depth = rec.lumenBottom - rec.y;
			if (rec.phase === LDL_PHASE.drift && depth > 1e-6) bad.wallBeforeCross++;
			if (rec.x - ldl.radius < PIECE[0] || rec.x + ldl.radius > PIECE[1]) bad.outsidePiece++;
			if (rec.phase === LDL_PHASE.rest || rec.phase === LDL_PHASE.gather) {
				if (depth < lw * 0.6) bad.inWallAbove++;
				if (depth > T) bad.inWallBelowSheet++;
				last = { a, x: rec.x, depth, T, phase: rec.phase };
			}
		}
		if (!last || last.depth < lw * 0.6 || last.depth > last.T) bad.endOutside++;
		if (ldl.data.coreD[i] > 0 && last && Math.abs(last.depth - Math.min(ldl.data.coreD[i], last.T)) > 0.003) bad.sinkOutsideCore++;
	}
	// Bio close-up C-7: the sinkers (over the core's place) keep the wall
	// close-up's phases (WALL_LDL: rest until cross + rest, deep by cross +
	// rest + sink after the entry), and at 25 - the fade from the close-up -
	// every one whose sink is done is in the deep half of the inner layer.
	const c7 = { sinkers: 0, deepAt25: 0, sinkingAt25: 0, restAt25: 0 };
	{
		const tRest = WALL_LDL.crossYears + WALL_LDL.restYears;
		const tDeep = tRest + WALL_LDL.sinkYears;
		for (let i = 0; i < n; i++) {
			if (!(ldl.data.coreD[i] > 0)) continue;
			c7.sinkers++;
			const e = ldl.data.entry[i];
			for (let a = Math.max(e, 15); a <= 35; a += 0.25) {
				ldl.particleAt(i, a, false, rec);
				if (rec.s <= 0.02) continue;
				const k = a - e;
				const want = k < WALL_LDL.crossYears ? LDL_PHASE.cross : k < tRest ? LDL_PHASE.rest : LDL_PHASE.gather;
				if (rec.phase !== want) bad.phaseNotCloseUp++;
			}
			ldl.particleAt(i, 25, false, rec);
			if (rec.s <= 0.02 || e > 25) continue;
			const k = 25 - e;
			if (k >= tDeep) {
				c7.deepAt25++;
				p.age = 25;
				if (model.artSection) model.artSection(rec.x, p, sec);
				const T = model.artSection ? sec.T : 0.004;
				if (rec.depth < 0.5 * T || rec.depth > T) bad.notDeepAt25++;
			} else if (k >= tRest) c7.sinkingAt25++;
			else c7.restAt25++;
		}
	}
	// The hold as the lever feeds it: speeds and counts per frame.
	const dist = SECTION_PLACE.R;
	const runHold = (cfg) => {
		model.seek('age15');
		const hold = createHold(cfg.from, cfg.stops, cfg.seconds);
		const prev = new Float32Array(3 * n).fill(NaN);
		const cur = new Float32Array(3 * n);
		const speeds = [];
		let maxDrawn = 0;
		let maxLumen = 0;
		const atStops = [];
		const dt = 1 / 90;
		for (let k = 0; k < cfg.stops.length && k < 2; k++) {
			hold.begin();
			model.setAgeRun(true);
			let i = -1;
			let guard = 0;
			while (i < 0 && guard++ < 2000) {
				i = hold.advance(dt);
				model.setAge(hold.value);
				if (i >= 0) model.setAgeRun(false);
				for (let j = 0; j < n; j++) {
					ldl.particleAt(j, hold.value, !!model.state.ageRun, rec);
					cur[3 * j] = rec.s > 0.02 ? rec.x : NaN;
					cur[3 * j + 1] = rec.y;
					cur[3 * j + 2] = rec.z;
				}
				ldl.update(true);
				maxDrawn = Math.max(maxDrawn, ldl.state.drawn);
				maxLumen = Math.max(maxLumen, ldl.state.inLumen);
				for (let j = 0; j < n; j++) {
					if (Number.isNaN(cur[3 * j]) || Number.isNaN(prev[3 * j])) continue;
					const d = Math.hypot(cur[3 * j] - prev[3 * j], cur[3 * j + 1] - prev[3 * j + 1], cur[3 * j + 2] - prev[3 * j + 2]) * SECTION_SCALE;
					if (d > 0) speeds.push(((d / dt / dist) * 180) / Math.PI);
				}
				prev.set(cur);
			}
			ldl.update(true);
			if (ldl.state.inLumen > 0) bad.lumenAtStop++;
			atStops.push({ age: hold.value, drawn: ldl.state.drawn, inWall: ldl.state.inWall, inLumen: ldl.state.inLumen });
		}
		speeds.sort((a, b) => a - b);
		return { maxDegS: r3(speeds.length ? speeds[speeds.length - 1] : 0), medianDegS: r3(speeds.length ? speeds[speeds.length >> 1] : 0), samples: speeds.length, maxDrawn, maxLumen, atStops, yearsPerS: r3(Math.max(...cfg.stops.slice(0, 2).map((s, k) => (s - (k ? cfg.stops[k - 1] : cfg.from)) / cfg.seconds[k]))) };
	};
	const main = runHold(SECTION_HOLDS.age);
	const demo = runHold(SECTION_HOLDS.ageDemo);
	// Drawn counts at the ages of the evidence (lumen shown = a hold runs).
	const at = {};
	for (const a of [15, 20, 25, 30, 35, 45]) {
		model.setAgeRun(a !== 25 && a !== 35 && a !== 15 && a !== 45);
		model.setAge(a);
		ldl.update(true);
		at[a] = { drawn: ldl.state.drawn, inWall: ldl.state.inWall, inLumen: ldl.state.inLumen };
	}
	model.setAgeRun(false);
	// Reversible: 35 -> back to 22 equals a fresh 22.
	model.setAge(35);
	ldl.update(true);
	model.setAge(22);
	ldl.update(true);
	const back = Array.from(ldl.drawnPos.subarray(0, 3 * ldl.state.drawn));
	const fresh = createLdlEntry(model, { materials: false, seed });
	fresh.update(true);
	if (fresh.state.drawn !== ldl.state.drawn || back.some((v, k) => Math.abs(v - fresh.drawnPos[k]) > 1e-9)) bad.notReversible++;
	// Calm: the age moves under calm (it cannot through the lever, which
	// stops) - nothing is written, nothing moves.
	const before = Array.from(ldl.drawnPos.subarray(0, 3 * ldl.state.drawn));
	const writes = ldl.state.writes;
	ldl.setCalm(true);
	model.setAge(23);
	const wrote = ldl.update();
	if (wrote || ldl.state.writes !== writes || before.some((v, k) => v !== ldl.drawnPos[k])) bad.calmMoved++;
	ldl.setCalm(false);
	// Shares per year against F-153 (70 % at 15-25, 25 % over 25-65).
	const sp = ldl.spans;
	const ratio = sp[1].perYear / sp[2].perYear;
	const want = 0.07 / (0.25 / 40);
	const sharesOk = Math.abs(ratio - want) / want <= 0.15;
	const limitsOk = main.maxDegS <= 8 && demo.maxDegS <= 8 && main.medianDegS <= 4 && demo.medianDegS <= 4;
	const countOk = main.maxDrawn <= n && main.maxLumen <= 16 && at[15].drawn > 0 && at[25].inWall >= 15 && at[45].drawn === 0 && c7.deepAt25 > 0;
	const noBad = Object.values(bad).every((v) => v === 0);
	const pass = noBad && sharesOk && limitsOk && countOk;
	return {
		pass,
		summary: { bad, c7, count: n, spans: sp.map((s) => `${s.from}-${s.to}: ${s.count} (${r3(s.perYear)}/yr)`), perYearRatio: r3(ratio), f153Ratio: r3(want), K: ldl.labels.Klabel, drawnRoomMm: r3(ldl.drawnRoomM * 1000), radiusModelMm: r3(ldl.radius * 1000), zone, main, demo, at },
	};
}

/**
 * V-16..V-19 (D-052): the wall close-up's particles on the art's close-up
 * (zones, layers), scanned over every particle's life and run through the
 * proposed hold at 90 Hz. Event-time audit (allocates).
 */
function wallLdlAudit(seed) {
	const cu = createWallCloseUp({ age: 15 });
	const ldl = createWallCloseUpLdl(cu, { materials: false, seed });
	const Z = cu.zones;
	const ch = Z.channel;
	const K = WALL_MAGNIFICATION * 1e-6;
	const r = ldl.radius;
	const n = ldl.count;
	const P = WALL_LDL_PHASE;
	const tm = ldl.data.times;
	const eps = 1e-9;
	const rec = { x: 0, y: 0, z: 0, s: 0, phase: 0, spot: -1 };
	const lay = {};
	const bad = { spotNotArt: 0, liningNotCrossing: 0, crossOffSpot: 0, crossNotFront: 0, arriveOutsideChannel: 0, arriveBelowSurface: 0, arriveIntoNucleus: 0, spotSpacing: 0 };
	const wbad = { notUnderLining: 0, belowSheet: 0, deepOutsideBand: 0, gatherNotMonotone: 0, gatherNotDriven: 0 };
	const tbad = { notReversible: 0, calmWrote: 0, calmMoved: 0 };
	// Size and K.
	const size = { drawnMm: r3(ldl.drawnM * 1000), maxMm: r3(Z.maxParticleM * 1000), share: r3(ldl.drawnM / Z.maxParticleM), deg: r3(ldl.drawnDeg), K: ldl.labels.Klabel, Kexact: r3(ldl.labels.K), M: WALL_MAGNIFICATION };
	const sizeOk = ldl.drawnM <= Z.maxParticleM + eps && Math.abs(ldl.labels.K - ldl.drawnM / (20.5e-9 * WALL_MAGNIFICATION)) < 1e-6;
	// The spots are the art's.
	for (const x of ldl.spots) if (!Z.crossings.some((c) => Math.abs(c.x - x) < eps)) bad.spotNotArt++;
	// Each particle's life.
	let maxThrough = 0;
	let minThrough = Infinity;
	for (let i = 0; i < n; i++) {
		const e = ldl.data.entry[i];
		const xs = ldl.spots[ldl.data.spot[i]];
		let touchA = null;
		let outA = null;
		for (let a = e + tm.arrive - 0.01; a <= e + tm.end + 0.01; a += 0.005) {
			ldl.particleAt(i, a, rec);
			if (rec.s <= 0.02) continue;
			cu.layers(a, lay);
			const touches = rec.y - r < Z.lining.y - eps && rec.y + r > Z.lining.bottomY + eps;
			if (touches) {
				if (rec.phase !== P.cross) bad.liningNotCrossing++;
				if (Math.abs(rec.x - xs) > eps) bad.crossOffSpot++;
				if (Math.abs(rec.z) > 1.1 * r) bad.crossNotFront++;
			}
			if (rec.phase === P.cross && touchA === null && rec.y - r < Z.lining.y + eps) touchA = a;
			if (rec.phase === P.cross && touchA !== null && outA === null && rec.y + r <= Z.lining.bottomY) outA = a;
			if (rec.phase === P.arrive) {
				if (rec.x < ch.x0 || rec.x > ch.x1 || rec.y + r > ch.y1 + eps || rec.z < ch.z0 || rec.z > ch.z1) bad.arriveOutsideChannel++;
				if (rec.y - r < Z.lining.y - eps) bad.arriveBelowSurface++;
				if (Math.abs(rec.x - xs) > 1e-6 && rec.y - r < Z.lining.nucleusTopY) bad.arriveIntoNucleus++;
			}
			if (rec.phase === P.rest || rec.phase === P.sink || rec.phase === P.deep) {
				if (rec.y + r > Z.lining.bottomY + eps) wbad.notUnderLining++;
				if (rec.y - r <= wallSheetTopY(rec.x, lay.T / K, K) || rec.y - r <= lay.ielY) wbad.belowSheet++;
			}
			if (rec.phase === P.deep && (rec.y < lay.restY1 - 1e-4 || rec.y > lay.deepY0 + 1e-4)) wbad.deepOutsideBand++;
		}
		if (touchA !== null && outA !== null) {
			maxThrough = Math.max(maxThrough, outA - touchA);
			minThrough = Math.min(minThrough, outA - touchA);
		}
	}
	// One particle at a spot at a time: the next touch after the last one
	// has crossed and rested (it sinks before the next arrives).
	let minGap = Infinity;
	for (let s = 0; s < ldl.spots.length; s++) {
		const es = [];
		for (let i = 0; i < n; i++) if (ldl.data.spot[i] === s && ldl.data.held(i)) es.push(ldl.data.entry[i]);
		es.sort((a, b) => a - b);
		for (let k = 1; k < es.length; k++) minGap = Math.min(minGap, es[k] - es[k - 1]);
	}
	if (minGap < tm.rest) bad.spotSpacing++;
	// The proposed hold at 90 Hz: angular speeds and counts.
	const hold = createHold(WALL_LDL_HOLD.from, WALL_LDL_HOLD.stops, WALL_LDL_HOLD.seconds);
	const rate = hold.rate;
	const prev = new Float32Array(3 * n).fill(NaN);
	const cur = new Float32Array(3 * n);
	const speeds = [];
	const dt = 1 / 90;
	let maxDrawn = 0;
	let maxCrossing = 0;
	let gLast = -1;
	hold.begin();
	for (let guard = 0; guard < 5000; guard++) {
		const done = hold.advance(dt) >= 0;
		const a = hold.value;
		for (let j = 0; j < n; j++) {
			ldl.particleAt(j, a, rec);
			cur[3 * j] = rec.s > 0.02 ? rec.x : NaN;
			cur[3 * j + 1] = rec.y;
			cur[3 * j + 2] = rec.z;
		}
		ldl.update(a);
		maxDrawn = Math.max(maxDrawn, ldl.state.drawn);
		maxCrossing = Math.max(maxCrossing, ldl.state.crossing);
		if (ldl.state.gather < gLast - 1e-9) wbad.gatherNotMonotone++;
		gLast = ldl.state.gather;
		if (Math.abs(cu.material.uniforms.uWall.value.y - ldl.state.gather) > 1e-6) wbad.gatherNotDriven++;
		for (let j = 0; j < n; j++) {
			if (Number.isNaN(cur[3 * j]) || Number.isNaN(prev[3 * j])) continue;
			const d = Math.hypot(cur[3 * j] - prev[3 * j], cur[3 * j + 1] - prev[3 * j + 1], cur[3 * j + 2] - prev[3 * j + 2]);
			if (d > 0) speeds.push(((d / dt / ldl.distance) * 180) / Math.PI);
		}
		prev.set(cur);
		if (done) break;
	}
	speeds.sort((a, b) => a - b);
	const maxDegS = speeds.length ? speeds[speeds.length - 1] : 0;
	const medianDegS = speeds.length ? speeds[speeds.length >> 1] : 0;
	// Counts at the evidence ages.
	const at = {};
	for (const a of [15, 18, 21, 25]) {
		ldl.update(a, true);
		at[a] = { drawn: ldl.state.drawn, arriving: ldl.state.arriving, crossing: ldl.state.crossing, inWall: ldl.state.inWall, gather: r3(ldl.state.gather) };
	}
	// Reversible: 25 -> back to 18 equals a fresh 18.
	ldl.update(25, true);
	ldl.update(18);
	const back = Array.from(ldl.drawnPos.subarray(0, 3 * ldl.state.drawn));
	const cu2 = createWallCloseUp({ age: 15 });
	const fresh = createWallCloseUpLdl(cu2, { materials: false, seed });
	fresh.update(18);
	if (fresh.state.drawn !== ldl.state.drawn || back.some((v, k) => Math.abs(v - fresh.drawnPos[k]) > 1e-9)) tbad.notReversible++;
	// Calm: the age moves under calm (the hold cannot) - nothing written.
	const before = Array.from(ldl.drawnPos.subarray(0, 3 * ldl.state.drawn));
	const writes = ldl.state.writes;
	const g0 = cu.material.uniforms.uWall.value.y;
	ldl.setCalm(true);
	if (ldl.update(19.5)) tbad.calmWrote++;
	if (ldl.state.writes !== writes || before.some((v, k) => v !== ldl.drawnPos[k]) || cu.material.uniforms.uWall.value.y !== g0) tbad.calmMoved++;
	ldl.setCalm(false);
	// F-153 shares per year (70 % at 15-25 against 25 % over 25-65).
	const sp = ldl.spans;
	const s70 = sp.find((s) => s.from === 15);
	const sAfter = sp.find((s) => s.from === 25);
	const ratio = sAfter ? s70.perYear / sAfter.perYear : Infinity;
	const want = 0.07 / (0.25 / 40);
	const sharesOk = Math.abs(ratio - want) / want <= 0.15;
	const crossSeconds = tm.cross / rate;
	const throughSeconds = maxThrough / rate;
	const limitsOk = maxDegS <= 8 && medianDegS <= 4;
	const timeOk = Object.values(tbad).every((v) => v === 0) && tm.cross <= 1.5 && crossSeconds >= 1.5 && limitsOk && sharesOk;
	cu.dispose();
	cu2.dispose();
	return {
		sizeOk,
		size,
		crossOk: Object.values(bad).every((v) => v === 0) && ldl.spots.length > 0,
		cross: { bad, spots: ldl.spots.length, artSpots: Z.crossings.length, spotsUm: ldl.spots.map((x) => Math.round(x / K)), minSpotGapYears: r3(minGap), throughYears: [r3(minThrough), r3(maxThrough)] },
		wallOk: Object.values(wbad).every((v) => v === 0),
		wall: { bad: wbad, at },
		timeOk,
		time: { bad: tbad, count: n, spans: sp.map((s) => `${s.from}-${s.to}: ${s.count} (${r3(s.perYear)}/yr)`), perYearRatio: r3(ratio), f153Ratio: r3(want), crossYears: tm.cross, holdYearsPerS: r3(rate), holdSeconds: r3(WALL_LDL_HOLD.seconds[0]), crossSeconds: r3(crossSeconds), throughSeconds: r3(throughSeconds), maxDegS: r3(maxDegS), medianDegS: r3(medianDegS), samples: speeds.length, maxDrawn, maxCrossing, distanceM: ldl.distance },
	};
}

/**
 * V-20..V-23 (T-010, D-053): V4 steps 1, 3 and 4 - the lining state of the
 * close-up's and the section's particles, nothing on the lining's surface,
 * the close-up white cell and the section's compare. Event-time audit
 * (allocates).
 */
function v4Audit(art, seed) {
	const cu = createWallCloseUp({ age: 15 });
	const Z = cu.zones;
	const K = WALL_MAGNIFICATION * 1e-6;
	const ldl = createWallCloseUpLdl(cu, { materials: false, seed });
	const P = WALL_LDL_PHASE;
	const r = ldl.radius;
	const n = ldl.count;
	const d = ldl.data;
	const rec = { x: 0, y: 0, z: 0, s: 0, phase: 0, spot: -1 };
	const eps = 1e-9;
	/* V-20: entries that stay, per spot, at the patch and beside it */
	const lining = { bad: { passTouches: 0, jumpAt15: 0, notPure: 0, sectionAt15: 0 } };
	const nP = d.inPatch.filter(Boolean).length;
	const nB = d.inPatch.length - nP;
	const snap = (age) => {
		ldl.update(age, true);
		return { drawn: ldl.state.drawn, inWall: ldl.state.inWall, pos: Array.from(ldl.drawnPos.subarray(0, 3 * ldl.state.drawn)) };
	};
	const same = (a, b) => a.drawn === b.drawn && a.pos.every((v, k) => Math.abs(v - b.pos[k]) < 1e-12);
	for (const L of [0, 1]) {
		ldl.setLiningState(L);
		let p = 0;
		let b = 0;
		for (let i = 0; i < n; i++) {
			if (d.entry[i] < 15 || d.entry[i] > 25 || !d.held(i)) continue;
			if (d.inPatch[d.spot[i]]) p++;
			else b++;
		}
		lining[`state${L}`] = { patch: p, beside: b, perSpot: [r3(p / nP), r3(b / nB)], inWallAt25: snap(25).inWall };
		// The passing ones never come near the lining.
		for (let i = 0; i < n; i++)
			for (let a = d.entry[i] - 2.01; a < d.entry[i]; a += 0.01) {
				ldl.particleAt(i, a, rec);
				if (rec.s > 0.02 && rec.phase === P.pass && rec.y - r < Z.lining.nucleusTopY) lining.bad.passTouches++;
			}
	}
	ldl.setLiningState(0);
	const at15a = snap(15);
	const at20a = snap(20);
	ldl.setLiningState(1);
	if (!same(at15a, snap(15))) lining.bad.jumpAt15++;
	ldl.setLiningState(0);
	if (!same(at20a, snap(20))) lining.bad.notPure++;
	ldl.setLiningState(1);
	// The section: fewer at 0 (from 15 on), the same at the 15 stop.
	const model = createCutawayFlow({ materials: false, scale: SECTION_SCALE, ends: PIECE, seed, art: art || undefined });
	const sl = createLdlEntry(model, { materials: false, seed });
	const sec = {};
	for (const L of [0, 1]) {
		sl.setLiningState(L);
		model.setAgeRun(false);
		model.setAge(15);
		sl.update(true);
		sec[`at15_${L}`] = sl.state.drawn;
		model.setAge(25);
		sl.update(true);
		sec[`at25_${L}`] = sl.state.inWall;
	}
	if (sec.at15_0 !== sec.at15_1) lining.bad.sectionAt15++;
	lining.section = sec;
	lining.patchUm = [r3(d.patch.x0 / K), r3(d.patch.x1 / K)];
	lining.spots = { patch: nP, beside: nB };
	lining.heldShare = WALL_LDL.heldShare;
	const s0 = lining.state0;
	const s1 = lining.state1;
	const liningOk = Object.values(lining.bad).every((v) => v === 0) && nP > 0 && nB > 0 && s1.perSpot[0] >= 2 * s1.perSpot[1] && s1.patch > s0.patch && s0.perSpot[0] <= s0.perSpot[1] + 1 / nP + eps && s1.inWallAt25 > s0.inWallAt25 && sec.at25_1 > sec.at25_0;

	/* V-21: nothing on the lining's surface at the still ages */
	const surface = { bad: { closeUp: 0, section: 0 }, checked: 0 };
	for (const L of [0, 1]) {
		ldl.setLiningState(L);
		sl.setLiningState(L);
		for (const age of [15, 25]) {
			for (let i = 0; i < n; i++) {
				ldl.particleAt(i, age, rec);
				if (rec.s <= 0.02) continue;
				surface.checked++;
				if (rec.y + r * rec.s > Z.lining.y + eps || rec.phase === P.arrive || rec.phase === P.pass) surface.bad.closeUp++;
			}
			model.setAgeRun(false);
			model.setAge(age);
			sl.update(true);
			if (sl.state.inLumen > 0) surface.bad.section++;
		}
	}
	ldl.setLiningState(1);
	const surfaceOk = Object.values(surface.bad).every((v) => v === 0) && surface.checked > 0;

	/* V-22: the close-up white cell */
	const wb = { aboveSurfaceBroken: 0, rollOffPatch: 0, notAtSeam: 0, notInPatch: 0, notWaiting: 0, rose: 0, lateStuck: 0, notUnderLining: 0, belowSheet: 0, moved: 0, calmMoved: 0, skipDiffers: 0, rateDiffers: 0, particleInside: 0, dropletLeft: 0, label: 0 };
	const run = (dt, press = true) => {
		const w = createCloseupWhite(cu);
		w.start();
		const log = { rollS: 0, afterPress: 0 };
		let t = 0;
		while (w.state.name === 'ROLLING' && t < 60) {
			if (w.state.labelKey !== 'realSpeed') wb.label++;
			if (w.pose.x - w.radius < d.patch.x0 - eps || w.pose.x + w.radius > d.patch.x1 + eps || w.pose.z > eps) wb.rollOffPatch++;
			if (w.pose.cy - w.radius * w.pose.flat < Z.lining.y - eps) wb.aboveSurfaceBroken++;
			w.update(dt);
			t += dt;
		}
		log.rollS = r3(t);
		for (let k = 0; k < 60 * 90 && press === false; k++) w.update(1 / 90);
		for (let k = 0; k < 60 / dt && press; k++) {
			w.update(dt);
			if (w.pose.cy - w.radius * w.pose.flat < Z.lining.y - eps) wb.aboveSurfaceBroken++;
		}
		if (w.state.name !== 'ARRESTED') wb.notWaiting++;
		if (w.state.labelKey !== 'shortened') wb.label++;
		if (!press) return { w, log };
		w.press();
		let y = w.pose.cy;
		t = 0;
		while (!w.done && t < 20) {
			w.update(dt);
			t += dt;
			if (w.pose.cy > y + eps) wb.rose++;
			y = w.pose.cy;
		}
		log.afterPress = r3(t);
		return { w, log };
	};
	const a = run(1 / 90);
	const w = a.w;
	if (w.at.x < d.patch.x0 || w.at.x > d.patch.x1) wb.notInPatch++;
	if (Z.seams && Z.seams.length && !Z.seams.includes(w.at.x)) wb.notAtSeam++;
	if (!w.done || a.log.afterPress > w.afterPressSeconds + 0.1) wb.lateStuck++;
	const lay = cu.layers(25, {});
	const end = Object.assign({}, w.pose);
	if (end.cy + w.radius > Z.lining.bottomY + eps) wb.notUnderLining++;
	if (end.cy - w.radius <= lay.ielY) wb.belowSheet++;
	for (let k = 0; k < 30 * 90; k++) w.update(1 / 90);
	if (['x', 'cy', 'z', 't', 'engulf'].some((k) => w.pose[k] !== end[k])) wb.moved++;
	if (end.engulf !== 1 || end.t !== 1) wb.dropletLeft++;
	// Calm mid-passage.
	const c = run(1 / 90, false).w;
	c.press();
	c.update(1.5);
	c.setCalm(true);
	const frozen = Object.assign({}, c.pose);
	for (let k = 0; k < 900; k++) c.update(1 / 90);
	if (Object.keys(frozen).some((k) => c.pose[k] !== frozen[k])) wb.calmMoved++;
	// Skip from the start places the same end; 72 Hz frames end the same.
	const s = createCloseupWhite(cu);
	s.skip();
	const b72 = run(1 / 72).w;
	for (const k of ['x', 'cy', 'z', 't', 'engulf', 'flat']) {
		if (Math.abs(s.pose[k] - end[k]) > 1e-12) wb.skipDiffers++;
		if (Math.abs(b72.pose[k] - end[k]) > 1e-12) wb.rateDiffers++;
	}
	// No particle drawn at 25 inside the cell (state 1).
	ldl.update(25, true);
	for (let m = 0; m < ldl.state.drawn; m++) if (Math.hypot(ldl.drawnPos[3 * m] - end.x, ldl.drawnPos[3 * m + 1] - end.cy) < w.radius + r) wb.particleInside++;
	const rollDegS = r3(((CLOSEUP_WHITE.rollUmPerS * K) / SECTION_PLACE.R / DEG) * 1);
	const white = { bad: wb, rollS: r3(w.rollSeconds), rollMeasuredS: a.log.rollS, afterPressS: r3(w.afterPressSeconds), afterPressMeasuredS: a.log.afterPress, rollDegS, radiusMm: r3(w.radius * 1000), startUm: { x: r3(w.at.x0 / K), z: r3(w.at.z0 / K) }, endUm: { x: r3(end.x / K), cy: r3(end.cy / K) }, patchUm: [r3(d.patch.x0 / K), r3(d.patch.x1 / K)], seamsUm: (Z.seams || []).map((x) => r3(x / K)), liningBottomUm: r3(Z.lining.bottomY / K) };
	const whiteOk = Object.values(wb).every((v) => v === 0) && rollDegS <= 8;

	/* V-23: compare */
	const m2 = createCutawayFlow({ materials: false, scale: SECTION_SCALE, ends: PIECE, seed, art: art || undefined });
	const pushed = [];
	const st = createSectionStory(m2, { materials: false, seed, onArt: (p) => p.age !== undefined && pushed.push(p.age) });
	st.age.seek(65);
	const hold0 = { value: st.age.hold.value, stretch: st.age.hold.stretch };
	const narrow65 = m2.state.narrowing;
	pushed.length = 0;
	const shown15 = st.compare(true);
	st.compare(true);
	const narrow15 = m2.state.narrowing;
	const comparing = st.comparing;
	const shownBack = st.compare(false);
	st.compare(false);
	const compare = { shown15, shownBack, pushed: pushed.slice(), comparing, narrowing: { at65: r3(narrow65), at15: r3(narrow15) }, hold: { before: hold0, after: { value: st.age.hold.value, stretch: st.age.hold.stretch } } };
	const compareOk = shown15 === 15 && m2.params.age === 65 && shownBack === 65 && comparing && !st.comparing && pushed.length === 2 && pushed[0] === 15 && pushed[1] === 65 && narrow15 < narrow65 && st.age.hold.value === hold0.value && st.age.hold.stretch === hold0.stretch;
	cu.dispose();
	return { liningOk, lining, surfaceOk, surface, whiteOk, white, compareOk, compare };
}

/**
 * V-11 (T-009): run the W7 tools on a fresh model twice - the story's
 * timeline (hold seconds as the lever feeds them, then the after-stent
 * deflation and withdrawal) and the direct setBalloon / setStent path of
 * the lesson - and count every frame where the art's opening (pushed
 * stentOpen; the model's own art stentOpen) drops or the drawn narrowing
 * rises once the balloon has begun to open. Event-time audit.
 */
function toolsMonotone(art, seed) {
	const eps = 1e-9;
	const mk = () => createCutawayFlow({ materials: false, scale: SECTION_SCALE, ends: PIECE, seed, art: art || undefined });
	// Story timeline.
	const m1 = mk();
	m1.seek('blocked');
	const pushed = [];
	const story = createSectionStory(m1, { materials: false, seed, onArt: (p) => p.stentOpen !== undefined && pushed.push(p.stentOpen) });
	const st = { drops: 0, modelDrops: 0, narrowRises: 0, stentStart: -1, frames: 0, end: 0 };
	let lastPushed = -1;
	let lastModel = -1;
	let lastNarrow = Infinity;
	const check = () => {
		const a = m1.profile.artParams;
		const open = a ? a.stentOpen || 0 : m1.params.stent || 0;
		if (pushed.length) {
			const v = pushed[pushed.length - 1];
			if (v < lastPushed - eps) st.drops++;
			lastPushed = v;
		}
		if (open < lastModel - eps) st.modelDrops++;
		lastModel = open;
		if (m1.params.balloon > 0 || m1.params.stent > 0) {
			if (m1.state.narrowing > lastNarrow + eps) st.narrowRises++;
			lastNarrow = m1.state.narrowing;
		}
		st.frames++;
	};
	for (let k = 0; k < 3; k++) {
		story.tools.begin();
		let i = -1;
		let n = 0;
		while (i < 0 && n < 2000) {
			i = story.tools.advance(1 / 90);
			n++;
			if (k === 2 && n === 1) st.stentStart = pushed[pushed.length - 1];
			if (k >= 1) check();
		}
	}
	for (let t = 0; t < 4; t += 1 / 90) {
		story.update(1 / 90);
		check();
	}
	st.end = r3(lastModel);
	st.narrowingEnd = r3(m1.state.narrowing);
	st.stentStart = r3(st.stentStart);
	// Direct path (the lesson's lever: setBalloon(p), then setStent(p)).
	const m2 = mk();
	m2.seek('wire');
	const dr = { drops: 0, narrowRises: 0, end: 0 };
	let lo = -1;
	let ln = Infinity;
	const check2 = () => {
		const a = m2.profile.artParams;
		const open = a ? a.stentOpen || 0 : m2.params.stent || 0;
		if (open < lo - eps) dr.drops++;
		lo = open;
		if (m2.state.narrowing > ln + eps) dr.narrowRises++;
		ln = m2.state.narrowing;
	};
	for (let k = 1; k <= 60; k++) {
		m2.setBalloon(k / 60);
		check2();
	}
	for (let k = 1; k <= 60; k++) {
		m2.setStent(k / 60);
		check2();
	}
	for (let k = 59; k >= 0; k--) {
		m2.setBalloon(k / 60);
		check2();
	}
	dr.end = r3(lo);
	dr.narrowingEnd = r3(m2.state.narrowing);
	return { story: st, direct: dr };
}

/**
 * V-33 (T-011 slice B): the hand-driven rescue (src/sim/rescue-v5.js)
 * against the W7 story on a fresh model. The story is driven the way
 * world.cut.setTools drives it, by the rescue's timeline value, and
 * updated every frame as the world does; its tools, its art patch and the
 * model's channel are compared with what the rescue reports. Event-time
 * audit.
 */
function rescueStoryTwin(art, seed) {
	const eps = 1e-9;
	const H = SECTION_HOLDS.tools;
	const model = createCutawayFlow({ materials: false, scale: SECTION_SCALE, ends: PIECE, seed, art: art || undefined });
	model.seek('blocked');
	let patch = null;
	const story = createSectionStory(model, { materials: false, seed, onArt: (p) => p.tools && (patch = p) });
	const rescue = createRescue({ x0: model.ends[0] });
	const g = rescue.geometry;
	const bad = { constants: 0, crossed: 0, wire: 0, parked: 0, tools: 0, patch: 0, channel: 0, flowHeld: 0, narrowRises: 0, flowBack: 0, end: 0 };
	// The same wire and the same balloon as the story's.
	const w0 = toolsAt(0, 0, {}, model.ends[0]).wireX;
	const w1 = toolsAt(0, 1, {}, model.ends[0]).wireX;
	if (Math.abs(w0 - g.wireFrom) > eps || Math.abs(w1 - g.wireTo) > eps || RESCUE_V5.tools.balloonPress !== BALLOON_PRESS || Math.abs(g.arriveSeconds - H.arrive * H.seconds[1]) > eps || Math.abs(g.letDownSeconds - H.deflateSeconds - H.withdrawSeconds) > eps) bad.constants++;
	// "Crossed" (bio A.2): 5 real mm beyond the far end of the sim's clot;
	// that is beyond the plaque (as V-07 asks of W7's wire) and beyond the
	// last of the clot as the art draws it.
	let drawnEnd = xOfXi(MODEL_LESION.clotXi1);
	if (art) {
		const sec = {};
		for (let x = CUTAWAY.crackX; x <= PIECE[1]; x += 0.001) if (art.section(x, art.states.blocked, sec).hc > 1e-4) drawnEnd = x;
	}
	const beyondDrawnMm = (g.crossX - drawnEnd) * CUTAWAY.mmPerMetre;
	if (Math.abs(g.crossX - xOfXi(MODEL_LESION.clotXi1 + RESCUE_V5.wire.crossMm)) > eps || g.crossX <= xOfXi(MODEL_FRAME.plaqueMm) || !(beyondDrawnMm > 0) || g.crossX > g.wireTo + eps) bad.crossed++;
	// The mission: the wire out in 3 s, the needle on the mark from 5 s to
	// 17 s (the hold is met on the way), then the hand lets go.
	const good = g.target / g.stop;
	const dt = 1 / 90;
	const frame = { done: -1, storyBack: -1 };
	const err = { wire: 0, parked: 0, tools: 0, patch: 0, channel: 0 };
	let lastNarrow = Infinity;
	let sets = 0;
	for (let i = 1; i <= 90 * 27; i++) {
		const t = i * dt;
		story.update(dt);
		model.update(dt);
		const o = rescue.update(dt, Math.min(1, t / 3), t > 5 && t <= 17 ? good : 0, false);
		if (o.toolsVChanged) {
			patch = null;
			story.tools.hold.seek(o.toolsV);
			story.tools.set(o.toolsV);
			sets++;
			const pe = patch ? Math.max(Math.abs(patch.stentOpen - o.art.stentOpen), Math.abs(patch.struts - o.art.struts)) : 1;
			err.patch = Math.max(err.patch, pe);
			if (pe > eps) bad.patch++;
		}
		const st = story.tools.state;
		const we = Math.abs(st.wireX - o.tools.wireX);
		if (o.phase === 'BALLOON' && o.tools.balloonArrive < 1) {
			// The hand's tip eases to the story's wire end while the balloon rides in.
			err.parked = Math.max(err.parked, we);
			if (we > g.wireTo - g.crossX + eps) bad.parked++;
		} else {
			err.wire = Math.max(err.wire, we);
			if (we > eps) bad.wire++;
		}
		const te = Math.max(Math.abs(st.balloonArrive - o.tools.balloonArrive), Math.abs(st.balloonOpen - o.tools.balloonOpen), Math.abs(st.stentOpen - o.tools.stentOpen), Math.abs((st.withdraw || 0) - o.tools.withdraw));
		err.tools = Math.max(err.tools, te);
		if (te > eps) bad.tools++;
		const a = model.profile.artParams;
		if (a) {
			const ce = Math.abs((a.stentOpen || 0) - o.art.stentOpen);
			err.channel = Math.max(err.channel, ce);
			if (ce > eps) bad.channel++;
		}
		if (!story.tools.flowBack && model.state.q !== 0) bad.flowHeld++;
		if (model.params.balloon > 0 || model.params.stent > 0) {
			if (model.state.narrowing > lastNarrow + eps) bad.narrowRises++;
			lastNarrow = model.state.narrowing;
		}
		if (frame.storyBack < 0 && story.tools.flowBack) frame.storyBack = i;
		if (frame.done < 0 && o.flowBack) frame.done = i;
	}
	if (frame.done < 0 || frame.done !== frame.storyBack) bad.flowBack++;
	const o = rescue.out;
	if (o.phase !== 'DONE' || model.state.q < 0.99 || model.params.balloon !== 0 || story.tools.state.withdraw !== 1 || o.tools.withdraw !== 1 || o.flow !== 1) bad.end++;
	return {
		pass: Object.values(bad).every((v) => v === 0),
		bad,
		err,
		sets,
		wire: { from: r3(g.wireFrom), to: r3(g.wireTo), crossX: r3(g.crossX), crossShare: r3(g.crossShare), forkShare: r3(g.forkShare), drawnClotEnd: r3(drawnEnd), beyondDrawnClotMm: r3(beyondDrawnMm), beyondSimClotMm: RESCUE_V5.wire.crossMm },
		flowBackFrame: frame,
		end: { q: r3(model.state.q), narrowing: r3(model.state.narrowing), saved: o.saved, minutes: o.minutes },
	};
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
