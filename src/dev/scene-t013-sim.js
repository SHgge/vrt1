/**
 * @file `?dev=t013-sim`: the T-013 sims on their own (owner:
 * hemodynamics-sim-engineer; T-013 step 2, D-063; dev-only, inert without
 * the URL parameter; contract in src/dev/scene-blank.js). Nothing is
 * drawn: the page runs the pure self-tests of
 *   src/sim/ldl-release.js   (H4 the release test)
 *   src/sim/habit-model.js   (H9 the habit bench)
 *   src/sim/platelet-crew.js (H7 as built, and H7+ with threads)
 *   src/sim/ride-log.js      (H2 the scout ride: platelet, white cell, picks)
 * and the checks that need the browser modules (three.js): the H4 numbers
 * typed once more against ldl-entry.js / wall-ldl.js, and one release run in
 * the REAL wall close-up's frame (its crossing spots, its lining, its deep
 * band at 25), and the ride plan written into a real ride with meshes.
 *
 *   bash tools/shot.sh dev=t013-sim        (report `devScene`; audit=1 adds rows)
 */
import { LDL_RELEASE, LDL_RESULT, auditLdlRelease, createLdlRelease } from '../sim/ldl-release.js';
import { applyRidePlan, auditRideLog, planRideScout, ridePickList } from '../sim/ride-log.js';
import { auditPlateletCrew, auditPlateletThreads } from '../sim/platelet-crew.js';
import { LDL_ENTRY } from '../sim/ldl-entry.js';
import { WALL_LDL } from '../sim/wall-ldl.js';
import { auditHabitBench } from '../sim/habit-model.js';
import { createRide } from '../sim/ride.js';
import { createWallCloseUp } from '../bio/wall-closeup.js';

const r3 = (v) => Math.round(v * 1000) / 1000;

/** H4 in the close-up's own frame (drawn metres). */
function closeUpRun() {
	const cu = createWallCloseUp({ age: 15 });
	const Z = cu.zones;
	const K = -Z.lining.bottomY / 4;
	// Crossings strictly inside the piece (the one on its upstream edge is cut).
	const spots = Z.crossings.filter((c) => c.x > Z.window.x0 + 20 * K && c.x < Z.window.x1 - 20 * K);
	const beside = spots.filter((c) => c.x < Z.patch.x0);
	const patch = spots.filter((c) => c.x >= Z.patch.x0 && c.x <= Z.patch.x1);
	const L25 = cu.layers(25);
	const out = { K: r3(K * 1e6) / 1e6, beside: beside.length, patch: patch.length, inside: true, held: null, error: null };
	try {
		const rel = createLdlRelease({ units: K, places: [{ x: (beside[0].x + beside[beside.length - 1].x) / 2, spots: beside }, { x: 0, spots: patch }], lining: { bottom: Z.lining.bottomY }, deep: { y0: L25.deepY0, y1: L25.restY1 }, bounds: { x0: Z.window.x0, x1: Z.window.x1 } });
		rel.release(0);
		rel.release(1);
		for (let i = 0; i < 7 * 90; i++) {
			const o = rel.update(1 / 90, NaN, false);
			for (let k = 0; k < 20; k++) if (o.dots.level[k] > 0 && (o.dots.x[k] < Z.window.x0 - 1e-9 || o.dots.x[k] > Z.window.x1 + 1e-9)) out.inside = false;
		}
		rel.openDial();
		let a = 0;
		for (let i = 0; i < 20 * 90; i++) rel.update(1 / 90, (a += 0.01), false);
		const held = [0, 0];
		let deep = true;
		for (let k = 0; k < 20; k++) {
			if (!(rel.out.dots.level[k] > 0)) continue;
			held[rel.out.dots.place[k]]++;
			if (rel.out.dots.y[k] > L25.deepY0 + 1e-9 || rel.out.dots.y[k] < L25.restY1 - 1e-9) deep = false;
		}
		out.held = held.join();
		out.deep = deep;
		out.age = rel.out.age;
	} catch (e) {
		out.error = String(e && e.message ? e.message : e);
	}
	cu.group.traverse((o) => {
		if (o.geometry) o.geometry.dispose();
		if (o.material) o.material.dispose();
	});
	return out;
}

export function startDevScene(_globals, _frameHooks, options) {
	const started = performance.now();
	const results = [];
	const check = (id, pass, detail) => results.push({ id, pass: !!pass, detail });
	const audits = {
		ldlRelease: auditLdlRelease(),
		habitBench: auditHabitBench(),
		plateletCrew: auditPlateletCrew(),
		plateletThreads: auditPlateletThreads(),
		rideLog: auditRideLog(),
	};
	for (const [name, a] of Object.entries(audits)) for (const r of Object.values(a.rows)) check(`${name}:${r.key}`, r.pass, r.pass ? r.line : r.value);
	// H4's typed numbers = the close-up's own (those modules import three.js).
	check('ldl-release: rest 0.8 and sink 3 years = ldl-entry.js; the dial follows at wall-ldl.js\'s hold rate', LDL_RELEASE.held.restYears === LDL_ENTRY.sinkAfter - LDL_ENTRY.crossYears && LDL_RELEASE.held.sinkYears === LDL_ENTRY.sinkYears && LDL_RELEASE.dial.followYearsPerSecond === WALL_LDL.holdYearsPerSecond, { held: LDL_RELEASE.held, entry: { sinkAfter: LDL_ENTRY.sinkAfter, crossYears: LDL_ENTRY.crossYears, sinkYears: LDL_ENTRY.sinkYears }, hold: WALL_LDL.holdYearsPerSecond });
	const cu = closeUpRun();
	check('ldl-release in the real close-up: enough crossing spots (2 beside, 5 at the patch), every drawn dot inside the piece, 1 / 4 held at 25 in the close-up\'s deep band', !cu.error && cu.beside >= 2 && cu.patch >= 5 && cu.inside && cu.held === '1,4' && cu.deep && cu.age === 25 && LDL_RESULT.released === 1, cu);
	// The ride plan written into a ride WITH meshes: the attribute is flagged.
	{
		const ride = createRide({ seed: 1 });
		const plan = planRideScout(ride, { seconds: 30 });
		const v0 = ride.meshes.map((m) => m.geometry.getAttribute('flowLane').version);
		const ok = applyRidePlan(ride, plan);
		const v1 = ride.meshes.map((m) => m.geometry.getAttribute('flowLane').version);
		const flagged = v1.filter((v, i) => v !== v0[i]).length;
		const picks = ridePickList(ride, plan);
		check('ride-log: the scout platelet written into the live ride\'s lane data (one platelet group\'s attribute flagged, nothing else); the pick list has red, platelet, white, lining', ok && flagged === 1 && ['red', 'platelet', 'white', 'lining'].every((k) => picks.some((p) => p.kind === k)), { flagged, picks: picks.slice(0, 6).map((p) => `${p.kind} ${r3(p.dist)}`), platelet: plan.platelet && { moved: plan.platelet.moved, nearSeconds: plan.platelet.nearSeconds }, white: plan.white && { firstInViewS: plan.white.firstInViewS } });
		ride.dispose();
	}
	const pass = results.length > 0 && results.every((r) => r.pass);
	const report = {
		name: 't013-sim',
		params: options && options.params ? options.params.dev : null,
		sinceStartMs: Math.round(performance.now() - started),
		selftest: { status: 'done', pass, checks: results.length, failed: results.filter((r) => !r.pass) },
		results: results.map((r) => ({ id: r.id, pass: r.pass })),
	};
	return {
		ready: Promise.resolve(true),
		done: Promise.resolve(true),
		report: () => report,
		auditRows: () => results.map((r) => ({ id: `T013-${r.id}`, pass: r.pass, detail: r.pass ? 'ok' : JSON.stringify(r.detail).slice(0, 400) })),
	};
}
