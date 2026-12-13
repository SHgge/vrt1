/**
 * @file Self-test of the Update 02 simulation (owner: hemodynamics-sim-
 * engineer; T-008 Wave B). CPU only (the chunk's twin rideCellAt), no GPU.
 *
 *   const r = selftestU02();   // builds its own objects (materials off)
 *   r.pass, r.results [{ id, pass, value, line }], r.numbers
 *
 * Ids: R-xx the ride (UI_RULES UI-141..UI-148 checked numerically), N-xx
 * the neighbours (UI-148, F-208), T-xx the true-density moment, E-xx the
 * ECG (F-210), C-xx the LAD column and plug (V.9.7, F-189), S-xx the
 * streaks (F-204 (10)-(13), UI-152), B-xx the labels.
 */
import { CARDIAC, ECG, LAD_STORY, RIDE, STREAKS, WALL_SHEAR_RATE } from './params.js';
import {
	RIDE_K,
	RIDE_MAGNIFICATION,
	createRide,
	createRideCellRecord,
	createRideProfile,
	rideCellAt,
	rideSpeedFactor,
	rideSpin,
	rideTravelFactor,
	rideWallFlow,
} from './ride.js';
import { createEcg, ecgComplex } from './ecg.js';
import { createLadStory, ladNarrowing, levelLabels, streakSpeed, streakTable } from './body-u02.js';
import { createCardiacDriver } from './cardiac.js';
import { selftestV31 } from './audits-v31.js';
import { twoFigures } from './lanes.js';

const DEG = Math.PI / 180;
const r3 = (v) => Math.round(v * 1000) / 1000;

/** Sample a profile at 90 Hz: speed, acceleration, travel. */
function sampleProfile(p) {
	const dt = 1 / 90;
	const v = [];
	const a = [];
	let prevV = 0;
	for (let t = 0; t <= p.seconds + 1e-9; t += dt) {
		const s = rideSpeedFactor(t, p) * p.v;
		v.push(s);
		a.push((s - prevV) / dt);
		prevV = s;
	}
	return { v, a, dt };
}

export function selftestU02(o = {}) {
	const t0 = performance.now();
	const results = [];
	const add = (id, pass, value, line) => results.push({ id, pass: !!pass, value, line });
	const numbers = {};
	const ride = o.ride || createRide({ seed: o.seed, materials: false });

	/* ---------- scale and K (F-208 (13), UI-142) ---------- */
	const p = createRideProfile({ ride: 1 });
	numbers.ride = {
		M: Math.round(RIDE_MAGNIFICATION),
		Mlabel: twoFigures(RIDE_MAGNIFICATION),
		K: RIDE_K,
		d: p.d,
		v: r3(p.v),
		vd: r3(p.vd),
		laneUm: r3(ride.labels.laneUm),
		realMmPerS: r3(ride.labels.realMmPerS),
		heartbeatMinutes: r3(ride.labels.heartbeatMinutes),
	};
	add('B-01', twoFigures(RIDE_MAGNIFICATION) === 310000, twoFigures(RIDE_MAGNIFICATION), 'M = 2.4 m / 7.8 um, two figures 310,000 (F-208 (13))');
	add('R-01', p.vd <= RIDE.vdLimit && p.vd <= RIDE.vdPlanning + 1e-9, r3(p.vd), 'v/d <= 0.25 (planning 0.20) per s (UI-142)');
	add('R-02', p.v <= RIDE.vLimit && p.v <= RIDE.vPlanning + 1e-9, r3(p.v), 'v <= 1.0 m/s (planning 0.6) (UI-142)');
	add('R-03', p.d >= 2.0 && Math.abs(p.vd - WALL_SHEAR_RATE / p.K) < 1e-12, p.d, 'd >= 2.0 m; v/d = g / K exactly (UI_RULES V.1)');

	/* ---------- ease (UI-143) and length (UI-144) ---------- */
	numbers.rides = [];
	let motion = 0;
	let allOk = true;
	for (const n of [1, 2, 3]) {
		const q = createRideProfile({ ride: n });
		const s = sampleProfile(q);
		const peakA = Math.max(...s.a.map(Math.abs));
		// Rises and falls: count sign changes of the acceleration.
		let changes = 0;
		let prev = 0;
		for (const x of s.a) {
			const sg = Math.abs(x) < 1e-6 ? 0 : Math.sign(x);
			if (sg !== 0 && prev !== 0 && sg !== prev) changes++;
			if (sg !== 0) prev = sg;
		}
		const endA = Math.max(Math.abs(s.a[1]), Math.abs(s.a[s.a.length - 1]));
		motion += q.seconds;
		const ok =
			q.rampSeconds >= 2 && q.rampSeconds <= 4 && peakA <= RIDE.accelLimit + 1e-3 && peakA / q.d <= RIDE.aOverDLimit &&
			q.seconds >= 12 && q.seconds <= 20 && q.cruiseSeconds / q.seconds >= 0.5 && changes === 1 && endA < 0.05 * peakA + 1e-3 && !q.warnings.length;
		allOk = allOk && ok;
		numbers.rides.push({ ride: n, seconds: q.seconds, ramp: q.rampSeconds, peakA: r3(peakA), aOverD: r3(peakA / q.d), travel: r3(q.travelEnd), realUm: r3(q.realMicrometres), endA: r3(endA), changes });
	}
	add('R-04', allOk, numbers.rides, 'rides 1-3: ramps 2-4 s, one rise one fall, peak a <= 0.5 m/s^2, a/d <= 0.15, a at ramp ends < 5 % of peak, 12-20 s, cruise >= 50 % (UI-143, UI-144)');
	add('R-05', motion <= RIDE.maxMotionSeconds && RIDE.rides.length <= RIDE.maxRides, motion, 'ride motion <= 60 s, <= 3 rides (UI-144)');
	// Travel is the exact integral of the speed (no accumulation drift).
	{
		let F = 0;
		const dt = 1e-3;
		for (let t = 0; t < p.seconds; t += dt) F += rideSpeedFactor(t + dt / 2, p) * dt;
		add('R-06', Math.abs(F - rideTravelFactor(p.seconds, p)) < 1e-3 && Math.abs(rideTravelFactor(p.seconds, p) - (p.seconds - p.rampSeconds)) < 1e-9, r3(F), 'travel = integral of the speed (computed from time, render 2.1)');
	}
	// DC-UI-30 rows: every row lawful (or its ramp lengthened, reported).
	numbers.dcRows = RIDE.dcRows.map((row) => {
		const q = createRideProfile({ vd: row.vd, rampSeconds: row.ramp, seconds: 18 });
		return { id: row.id, K: q.K, vd: r3(q.vd), v: r3(q.v), ramp: q.rampSeconds, peakA: r3(q.peakAccel), warnings: q.warnings };
	});
	add('R-07', numbers.dcRows.every((r) => r.vd <= RIDE.vdLimit && r.v <= RIDE.vLimit && r.peakA <= RIDE.accelLimit + 1e-9), numbers.dcRows.map((r) => `${r.id} K${r.K} vd${r.vd} v${r.v} ramp${r.ramp}`), 'DC-UI-30 rows A-E inside UI-142 / UI-143 (a ramp too short is lengthened)');

	/* ---------- wall optic flow (UI-142) ---------- */
	const flow = rideWallFlow(p);
	const limitScale = p.vd / RIDE.vdLimit;
	numbers.wallFlow = { any: r3(flow.anyDegS), edge: r3(flow.edgeDegS), centre: r3(flow.centreDegS) };
	add('R-08', flow.anyDegS <= 14.3 * limitScale + 1e-6 && flow.edgeDegS <= 6.9 * limitScale + 1e-6 && flow.centreDegS <= 1.0 * limitScale + 1e-6, numbers.wallFlow, 'wall (floor) flow in the window <= the tunnel bound at this v/d: anywhere 14.3, side edge 6.9, central 30 degrees 1.0 deg/s at v/d 0.25 (UI-142, V.1)');

	/* ---------- calm (UI-146) ---------- */
	{
		ride.prepare(1);
		ride.start(0, { cue: 0 });
		const tc = 8;
		ride.update(tc);
		const f0 = ride.state.f;
		ride.calm(tc);
		ride.update(tc + RIDE.calmGlassSeconds);
		const at03 = ride.state.f;
		let mono = true;
		let last = f0;
		for (let s = 0; s <= 1.2; s += 1 / 90) {
			ride.update(tc + s);
			if (ride.state.f > last + 1e-9) mono = false;
			last = ride.state.f;
		}
		ride.update(tc + RIDE.calmStopSeconds + 1e-6);
		const stopped = ride.state.f === 0 && ride.state.stopped && ride.state.phase === 'calmStopped';
		const travelAfter = ride.state.travel;
		ride.update(tc + 5);
		const still = ride.state.travel === travelAfter;
		const reset = ride.reset() && ride.state.travel === 0 && ride.root.position.length() === 0;
		ride.update(tc + 10);
		const noRestart = ride.state.phase === 'ready' && ride.state.travel === 0;
		numbers.calm = { f0: r3(f0), at03: r3(at03), drop03: r3(1 - at03 / f0), rideAsFade: ride.state.rideAsFade };
		add('R-09', stopped && mono && still && at03 >= 0.78 * f0 - 1e-9 && reset && noRestart && ride.state.rideAsFade, numbers.calm, 'calm mid-cruise: speed falls monotonically to 0 within 1.0 s, at most 22 % by 0.3 s; still after; reset to START under the glass; no restart without a press; rideAsFade set (UI-146)');
	}
	// Determinism: same seek, same root and uniform.
	{
		ride.prepare(1);
		ride.seek(9.3);
		const a = [ride.root.position.z, ride.uniforms.flowG.value];
		ride.seek(2);
		ride.seek(9.3);
		add('R-10', a[0] === ride.root.position.z && a[1] === ride.uniforms.flowG.value, r3(a[0]), 'deterministic by seek (render audit)');
		ride.prepare(1);
	}

	// Driven by xr's controller (the root's one writer): the same travel
	// gives the same G and cells as the sim's own driver.
	{
		ride.prepare(1);
		ride.seek(7.5);
		const G0 = ride.state.G;
		const z0 = ride.root.position.z;
		ride.state.G = 0;
		ride.followRoot(null);
		add('R-11', Math.abs(ride.state.G - G0) < 1e-12 && ride.root.position.z === z0 && ride.uniforms.flowG.value === ride.state.G, r3(G0), 'followRoot(): G = travel / d from Ride_Root (xr writes the root)');
		ride.prepare(1);
	}

	/* ---------- neighbours (UI-148, F-208) ---------- */
	{
		const rec = createRideCellRecord();
		const rec2 = createRideCellRecord();
		const shear = p.shear;
		let worstRel = 0;
		let cross = 0;
		let maxAng = 0;
		let minHead = Infinity;
		let minPair = Infinity;
		let n = 0;
		const Gs = [];
		for (let i = 0; i <= 40; i++) Gs.push((p.Gend * i) / 40);
		const heads = [[0, 0, 0], [0.3, 0, 0], [-0.3, 0, 0], [0, 0.3, 0], [0, -0.3, 0], [0, 0, 0.3], [0, 0, -0.3]];
		const groups = ride.rideGroups;
		for (const g of groups)
			for (let i = 0; i < g.count; i++) {
				n++;
				for (const G of Gs) {
					rideCellAt(ride, g, i, G, rec);
					rideCellAt(ride, g, i, G + 1e-4, rec2);
					// Relative velocity per unit G against (Y - d) x shear.
					const dx = rec2.rel[0] - rec.rel[0];
					const want = rec.Y - p.d;
					// A wrap between the two samples (far, hazed) is no velocity.
					if (Math.abs(dx) <= 1) worstRel = Math.max(worstRel, Math.abs(dx / 1e-4 - want) / Math.max(Math.abs(want), 1e-3));
					cross = Math.max(cross, Math.abs(rec2.rel[1] - rec.rel[1]) + Math.abs(rec2.rel[2] - rec.rel[2]));
					// Angular speed from E (rad/s) at the cruise: v_rel x sin / r.
					const rx = rec.rel[0];
					const ry = rec.rel[1];
					const rz = rec.rel[2];
					const r2 = rx * rx + ry * ry + rz * rz;
					const vrel = shear * want;
					const ang = (Math.abs(vrel) * Math.hypot(ry, rz)) / r2;
					// Only where the cell is not in full haze (20 m).
					if (Math.sqrt(r2) < 20) maxAng = Math.max(maxAng, ang);
					// Surface distance to the head (moved 0.3 m).
					for (const h of heads) {
						const dh = Math.hypot(rx - h[0], ry - h[1], rz - h[2]) - (g.kind === 'red' ? (rec.Y < 1.31 ? 0.45 : 1.34) : 0.61);
						minHead = Math.min(minHead, dh);
					}
				}
			}
		// Pairwise sweep-sphere clearance over the ride (vessel frame).
		const all = [];
		for (const g of groups) for (let i = 0; i < g.count; i++) all.push([g, i]);
		for (const G of Gs.filter((_, k) => k % 4 === 0)) {
			const pos = all.map(([g, i]) => {
				rideCellAt(ride, g, i, G, rec);
				return [rec.pos[0], rec.pos[1], rec.pos[2], g.kind === 'red' ? 1.338 : 0.609];
			});
			for (let a = 0; a < pos.length; a++)
				for (let b = a + 1; b < pos.length; b++) {
					const d = Math.hypot(pos[a][0] - pos[b][0], pos[a][1] - pos[b][1], pos[a][2] - pos[b][2]) - pos[a][3] - pos[b][3];
					if (d < minPair) minPair = d;
				}
		}
		// Jeffery orbit (bio V3 2.2): the flip's peak is the fastest turn.
		const spin = rideSpin(shear);
		const spinDegS = spin.maxDegS;
		numbers.neighbours = {
			lanes: n,
			drawn: ride.meshes.length ? ride.meshes.map((m) => m.geometry.instanceCount) : null,
			red: ride.lanes.red,
			platelets: ride.lanes.platelets,
			worstRelErr: r3(worstRel),
			cross: r3(cross),
			maxAngDegS: r3(maxAng / DEG),
			vdDegS: r3(p.vd / DEG),
			spinDegS: r3(spinDegS),
			minHeadM: r3(minHead),
			minPairM: r3(minPair),
			N: r3(ride.labels.N),
			Nlabel: ride.labels.Nlabel,
		};
		add('N-01', worstRel < 0.01 && cross < 1e-9, { err: r3(worstRel), cross }, 'relative motion = (g / K)(y - d), along the axis only (UI-148, F-208 (2)): within 1 %, no cross-lane component');
		add('N-02', maxAng <= p.vd + 1e-9, r3(maxAng / DEG), 'angular speed of every neighbour from E <= v / d (UI-148)');
		add('N-03', spinDegS <= RIDE.spinMaxDegS && Math.abs(WALL_SHEAR_RATE / p.K - shear) < 1e-12, { maxDegS: r3(spin.maxDegS), minDegS: r3(spin.minDegS), turnS: r3(spin.turnSeconds) }, 'turning on the shear clock of the same K, Jeffery orbit about the lateral axis: flip peak <= 10 deg/s (UI-148, F-208 (4), bio V3 2.2)');
		add('N-04', minHead >= RIDE.keepOutM, r3(minHead), 'no cell surface within 1.0 m of the head moved 0.3 m, over the whole ride (UI-148, UI-07)');
		add('N-05', minPair >= 0, r3(minPair), 'no two neighbours cut each other over the ride (sweep spheres)');
		const ratio = ride.lanes.red / Math.max(1, ride.lanes.platelets);
		add('N-06', ratio >= 14 && ratio <= 21 && ride.lanes.whites === 0, r3(ratio), 'red : platelets about 20 with the near-wall platelet excess (F-015, F-056); no white cell drawn at 1/N (F-148)');
	}

	/* ---------- the true-density moment (F-208 (15)) ---------- */
	{
		ride.prepare(1);
		ride.seekEnd();
		const ok = ride.setTrueDensity(true);
		// V3.1 (EXPERIENCE W3): the press is accepted while the pod moves.
		const acceptedMoving = (() => {
			ride.prepare(1);
			ride.start(0, { cue: 0 });
			ride.update(5);
			const r = ride.setTrueDensity(true);
			ride.calm(5);
			ride.update(7);
			ride.reset();
			return r === true && !ride.state.trueDensity;
		})();
		numbers.trueDensity = { red: ride.stillLanes.red, platelets: ride.stillLanes.platelets, trueRed: r3(ride.stillLanes.trueRed), share: r3(ride.stillLanes.share), attempts: ride.stillLanes.attempts };
		add('T-01', ok && acceptedMoving && ride.stillLanes.share >= 0.5, numbers.trueDensity, 'true density: set at the stop and while moving (V3.1), off again at reset; at least half the true count placed without overlap (the backdrop closes the rest)');
		ride.setTrueDensity(false);
		ride.prepare(1);
	}

	/* ---------- ECG (F-210) ---------- */
	{
		const cardiac = createCardiacDriver({ ownClock: true });
		const ecg = createEcg({ cardiac });
		const dt = 1 / 90;
		let maxR = -1;
		let rAt = 0;
		let pStart = null;
		let tPeakAt = 0;
		let tPeak = -1;
		const dub70 = cardiac.state.dub;
		for (let t = -0.3; t < 0.5; t += 1e-4) {
			const v = ecgComplex(t, dub70, 0);
			if (v > maxR) {
				maxR = v;
				rAt = t;
			}
			if (pStart === null && v > 1e-4) pStart = t;
			if (t > 0.05 && v > tPeak) {
				tPeak = v;
				tPeakAt = t;
			}
		}
		let tEnd = 0;
		for (let t = 0.5; t > 0; t -= 1e-4)
			if (ecgComplex(t, dub70, 0) > 1e-4) {
				tEnd = t;
				break;
			}
		numbers.ecg = { pStartMs: Math.round(pStart * 1000), rMs: Math.round(rAt * 1000), tPeakMs: Math.round(tPeakAt * 1000), tEndMs: Math.round(tEnd * 1000), dubMs: Math.round(dub70 * 1000), sweepS: r3(ECG.sweepSeconds) };
		add('E-01', Math.abs(pStart + 0.16) < 0.01 && Math.abs(rAt + 0.04) < 0.005 && Math.abs(tPeakAt - 0.25) < 0.02 && Math.abs(tEnd - dub70) < 0.01 && Math.abs(maxR - 1) < 0.01, numbers.ecg, 'P starts 160 ms and R peaks 40 ms before S1, T peaks about 250 ms after and ends at S2 (F-210 (10))');
		// ST: only when set; 10-25 % of R.
		const stNormal = ecgComplex(0.05, dub70, 0);
		const stRaised = ecgComplex(0.05, dub70, ECG.stRaised);
		add('E-02', Math.abs(stNormal) < 1e-6 && stRaised >= 0.1 && stRaised <= 0.25, { normal: r3(stNormal), raised: r3(stRaised) }, 'ST at the baseline normally; raised 10-25 % of R only when set (F-210 (4))');
		// Run 12 s at 70: constant sweep; R-R on the trace = the period.
		const rPositions = (from, to, rec = ecg) => {
			const xs = [];
			let prev = 0;
			let prev2 = 0;
			for (let t = from; t < to; t += 1e-3) {
				const v = rec.valueAt(t);
				if (prev > 0.9 && prev >= prev2 && prev >= v) xs.push(t - 1e-3);
				prev2 = prev;
				prev = v;
			}
			return xs;
		};
		for (let t = 0; t < 12; t += dt) {
			cardiac.update(dt, null);
			ecg.update(dt);
		}
		const r70 = rPositions(ecg.state.t - ECG.sweepSeconds, ecg.state.t);
		const rr70 = r70.slice(1).map((x, i) => x - r70[i]);
		const tBefore = ecg.state.t;
		cardiac.update(0.05, null);
		ecg.update(0.05);
		const speed = (ecg.state.t - tBefore) / 0.05;
		// Stairs: after the ramp the complexes stand closer, QRS width same.
		cardiac.setStairs(true);
		for (let t = 0; t < 14; t += dt) {
			cardiac.update(dt, null);
			ecg.update(dt);
		}
		const r100 = rPositions(ecg.state.t - ECG.sweepSeconds, ecg.state.t);
		const rr100 = r100.slice(1).map((x, i) => x - r100[i]);
		numbers.ecg.rr70 = rr70.map(r3);
		numbers.ecg.rr100 = rr100.map(r3);
		numbers.ecg.complexesPerSweep = { at70: r70.length, at100: r100.length };
		add('E-03', rr70.length >= 2 && rr70.every((x) => Math.abs(x - 60 / 70) < 0.01) && rr100.length >= 3 && rr100.every((x) => Math.abs(x - 0.6) < 0.01) && Math.abs(speed - 1) < 1e-9, { rr70: numbers.ecg.rr70, rr100: numbers.ecg.rr100 }, 'constant sweep in seconds: R-R on the trace 0.857 s at 70, 0.600 s at 100 (closer complexes), regular (F-210 (3), (10))');
		// R stays just before S1 of the driver (electrical before mechanical).
		{
			let worst = 0;
			const c2 = createCardiacDriver({ ownClock: true });
			const e2 = createEcg({ cardiac: c2 });
			let lastBeat = c2.state.beatIndex;
			for (let t = 0; t < 8; t += dt) {
				c2.update(dt, null);
				e2.update(dt);
				if (c2.state.beatIndex !== lastBeat && t > 1) {
					lastBeat = c2.state.beatIndex;
					const s1 = e2.state.t - c2.state.sinceBeat;
					const rs = rPositions(s1 - 0.1, s1, e2);
					worst = Math.max(worst, rs.length ? Math.abs(rs[rs.length - 1] - (s1 - 0.04)) : 1);
				}
			}
			add('E-04', worst < 0.005, r3(worst), 'every drawn R sits 40 ms before the driver\'s S1 (one clock, F-164)');
		}
		// Frozen: the head stops and nothing drawn changes; resume keeps
		// every complex whole (no dropped QRS).
		{
			const c3 = createCardiacDriver({ ownClock: true });
			const e3 = createEcg({ cardiac: c3 });
			for (let t = 0; t < 4; t += dt) {
				c3.update(dt, null);
				e3.update(dt);
			}
			const snap = new Float32Array(256);
			e3.fill(snap);
			c3.setFrozen(true);
			e3.setFrozen(true);
			const x0 = e3.state.x;
			for (let t = 0; t < 3; t += dt) {
				c3.update(dt, null);
				e3.update(dt);
			}
			const snap2 = new Float32Array(256);
			e3.fill(snap2);
			let same = e3.state.x === x0;
			for (let i = 0; i < 256; i++) if (!(Number.isNaN(snap[i]) && Number.isNaN(snap2[i])) && Math.abs(snap[i] - snap2[i]) > 1e-9) same = false;
			// Resume: record the drawn past, run, compare the part drawn before.
			c3.setFrozen(false);
			e3.setFrozen(false);
			const tFreeze = e3.state.t;
			const past = [];
			for (let k = 1; k <= 60; k++) past.push(e3.valueAt(tFreeze - k * 0.01));
			const rCount0 = rPositions(tFreeze - 2, tFreeze, e3).length;
			for (let t = 0; t < 4; t += dt) {
				c3.update(dt, null);
				e3.update(dt);
			}
			let pastSame = true;
			for (let k = 1; k <= 60; k++) if (Math.abs(e3.valueAt(tFreeze - k * 0.01) - past[k - 1]) > 1e-9) pastSame = false;
			const rr = rPositions(tFreeze, e3.state.t, e3);
			const gaps = rr.slice(1).map((x, i) => x - rr[i]);
			numbers.ecg.calm = { frozenSame: same, pastSame, lag: r3(e3.state.lag), rrAfter: gaps.map(r3), rBefore: rCount0 };
			add('E-05', same && pastSame && gaps.length >= 3 && gaps.every((g) => g > 0.8 && g < 1.2), numbers.ecg.calm, 'calm: head and trace frozen; on resume nothing drawn changes and every beat keeps its QRS, regular (F-210 (7))');
		}
	}

	/* ---------- the LAD column and plug (V.9.7, F-189) ---------- */
	{
		const lad = createLadStory();
		const n65 = ladNarrowing(65);
		const n15 = ladNarrowing(15);
		const n45 = ladNarrowing(45);
		lad.setLevel('L2');
		lad.setState('blocked', { animate: true });
		const dt = 1 / 90;
		let maxStep = 0;
		let prev = null;
		const marks = {};
		for (let t = 0; t < 6; t += dt) {
			lad.update(dt);
			const s = lad.state;
			const cur = [s.plug, s.beyond, s.outline, s.hatch, s.contract, s.stLevel];
			if (prev) for (let i = 0; i < cur.length; i++) maxStep = Math.max(maxStep, Math.abs(cur[i] - prev[i]));
			prev = cur;
			if (!marks.plug && s.plug >= 0.999) marks.plug = r3(s.t);
			if (!marks.beyond && s.beyond <= 1e-3) marks.beyond = r3(s.t);
			if (!marks.outline && s.outline >= 0.999) marks.outline = r3(s.t);
			if (!marks.hatch && s.hatch >= 0.999) marks.hatch = r3(s.t);
		}
		const end = Object.assign({}, lad.state);
		numbers.column = { narrowing15: r3(n15), narrowing45: r3(n45), narrowing65: r3(n65), marks, maxStepPerFrame: r3(maxStep), contract: r3(end.contract), upstream: r3(end.upstream), timeModeAfter: lad.labels.timeMode };
		const order = marks.plug < marks.beyond && marks.beyond <= marks.outline + 1e-9 && marks.outline < marks.hatch;
		add('C-01', n15 < 0.01 && n45 < 0.1 && n65 >= 0.7 && n65 <= 0.8, numbers.column, 'column narrowing = the cutaway\'s: none at 15, almost none at 45, 70-80 % today at 65 (F-189 (i), D-023)');
		add('C-02', order && maxStep < 0.04 && Math.abs(end.contract - LAD_STORY.ladWeight) < 1e-9 && end.upstream >= 0.5 - 1e-9 && end.upstream < 1 && end.beyond === 0, marks, 'blocked sequence: plug, streaks beyond out over 1 s, outline 0.5 s, hatch + contraction 2 s; never an instant change (no step above a 0.5 s smoothstep: < 4 % per 90 Hz frame); upstream slower but moving (V.9.7, F-204 (13))');
		lad.setLevel('L0');
		const atL0 = lad.uniforms.uLadOverlay.value.w === 0 && lad.heart.uniforms.uSupply.value.x === 0;
		lad.setLevel('L2');
		lad.setState('blocked', { animate: true });
		lad.update(2);
		lad.setFrozen(true);
		const held = lad.state.hatch;
		lad.update(1);
		const frozenOk = lad.state.hatch === held;
		lad.setFrozen(false);
		lad.setState('reopened', { animate: false });
		const reo = lad.state;
		add('C-03', atL0 && frozenOk && reo.plug === 0 && reo.beyond === 1 && reo.hatch === 1 && reo.contract === LAD_STORY.ladWeight && reo.stLevel === 0, { atL0, frozenOk }, 'no overlay at L0; calm holds the ramps; reopened: plug gone, streaks back, single hatch stays, barely contracts (F-195), no ST');
	}

	/* ---------- streaks (F-204 (10)-(13), UI-152) ---------- */
	{
		const tab = streakTable();
		const period = 60 / CARDIAC.restRate;
		numbers.streaks = {};
		let ok = true;
		for (const [level, T] of Object.entries(tab)) {
			numbers.streaks[level] = { factor: T.factor, note15: T.note15 };
			for (const [cls, r] of Object.entries(T.rows)) {
				// Mean of the drawn speed over a beat equals factor x true mean.
				let s = 0;
				let mn = Infinity;
				let mx = 0;
				const n = 600;
				for (let i = 0; i < n; i++) {
					const v = streakSpeed(tab, level, cls, ((i + 0.5) / n) * period, period);
					s += v;
					mn = Math.min(mn, v);
					mx = Math.max(mx, v);
				}
				const mean = s / n;
				const L = STREAKS.levels[level];
				const peakDeg = ((mx * L.M) / r.dist) / DEG;
				const surge = r.wave === 'steady' ? true : mx >= STREAKS.minSurge * mn - 1e-9;
				const meanTrue = Math.abs(mean - T.factor * r.trueMean) < 0.01 * r.trueMean;
				if (!(peakDeg <= STREAKS.capDegS + 1e-6 && mn > 0 && surge && meanTrue)) ok = false;
				numbers.streaks[level][cls] = { meanDegS: r3(r.meanDegS), peakDegS: r3(peakDeg), baseDegS: r3(r.baseDegS), meanOk: meanTrue, surge: r3(mx / mn) };
			}
		}
		add('S-01', ok, numbers.streaks, 'every level: drawn peak <= 10 deg/s (UI-152), mean = factor x true mean, never stops or reverses, surge >= 2x between beats (F-204 (10)-(11))');
		add('S-02', tab.L0.factor === 1, tab.L0.factor, 'L0 at true speed (means true, peaks capped)');
		add('S-03', tab.L2.factor < 1 && tab.L2.note15, tab.L2.factor, 'L2 one reduced factor with V.note.15 (F-204 (11))');
		const ll = levelLabels('L2', { table: tab });
		add('B-02', ll.magnificationLabel === 5 && ll.timeMode === 'real' && ll.note15, ll, 'L2 strip: 5x, real time (no slowed clock), V.note.15 in turn');
	}

	/* ---------- V-xx: route V3.1 section story and rides (T-009) ---------- */
	if (o.v31 !== false) {
		const v = selftestV31({ seed: o.seed });
		for (const r of v.results) results.push(r);
		numbers.v31 = v.numbers;
	}

	const failed = results.filter((r) => !r.pass).map((r) => r.id);
	return { pass: failed.length === 0, failed, results, numbers, ms: Math.round(performance.now() - t0) };
}
