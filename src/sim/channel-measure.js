/**
 * @file "Turn time, measure, try to wipe": the logic of beat H6 (owner:
 * hemodynamics-sim-engineer; T-012 wave 1; D-060 (1); candidate mechanics
 * M-07, M-09; bio review 2026-12-12 hands-phase2 Part 2, tables 2.2-2.4:
 * "copy these"; FACTS F-085, F-088, F-183, F-187, F-153, F-154, F-244,
 * F-070, F-236, F-065, F-066). Pure arithmetic: no three.js, no clock of
 * its own, nothing allocated per frame; the scene drives it from the hand.
 *
 * Three small things, one model (the section's own age schedule):
 *
 * (a) THE TIME DIAL («тохируулга»). The hand turns a wheel; one whole turn
 *     is ten years of the model, 25 -> 65, FORWARD ONLY: a backward turn
 *     does nothing (and is answered by nothing). The age follows the hand
 *     at no more than 5 years a second - a faster turn is not followed
 *     faster. It HOLDS at 45 and at 65 until the scene releases the stop
 *     (the measurement made, or skipped); turning at a stop is not saved up.
 *     The section story is driven WITHOUT its hold lever:
 *       whenever o.ageChanged:  world.cut.story.age.seek(o.age);
 *         (= the hold's value and stretch, cutFlow.setAge and the art's age
 *         in one call; never story.age.begin / advance / release here)
 *       on CHANNEL_EVENT.runStart:  cutFlow.setAgeRun(true)   (blood hidden,
 *         the strip's 'ageLapse'), on runStop and stop: setAgeRun(false) -
 *         or keep the blood hidden for the whole beat: the channel is drawn
 *         empty for the caliper (NOTE.note.7, bio 2.3);
 *       at a stop, as the lever's stops do: lad.setAge(o.age).
 *     Strip: o.timeMode 'ageLapse' only while the hand turns AND the age
 *     runs, 'still' whenever the picture stands; after a stop o.lapse holds
 *     the played stretch: «Секундэд {Y} жил» if the rounded value is within
 *     5 % of the computed one, else «Секундэд {MO} сар» (computed, never
 *     typed: F-153, F-154).
 *
 * (b) THE MEASURE. The caliper's two jaws snap to the lining's surface on a
 *     line across the artery at a station: A = the part beside the plaque,
 *     upstream; B = the throat. The read-out is the MODEL's value in real
 *     millimetres. `measure(age)` gives the throat's inner width, its share
 *     of the width beside it (= of the width at 15) and the outer width;
 *     `read(station)` takes a reading at the dial's age and keeps it (the
 *     "before" must be a number the student has seen: F-244). Up to a
 *     burden of 0.4 the channel keeps its width and the wall bulges outward
 *     (F-085: 3.0 mm at 25, 35 and 45); beyond it the channel narrows (1.8
 *     at 55, 0.75 at 65).
 *     By default the widths come from the sim's own section (age-u01.js:
 *     sectionU01 of the burden); pass the art's section and they come from
 *     what is DRAWN (route V draws the art's): createChannelMeasure({ art:
 *     { section: cutawaySection } }). The two agree on the inner width at
 *     every mark; they differ a little inside and outside the wall (the
 *     self-test V-55 reports by how much).
 *     NEVER read off or derived here: a per cent, a flow, a "danger" (bio
 *     2.1: flow at rest does not fall with the narrowing, F-065).
 *     `shareOfHealthy` is for the lesson's logic, not for the screen.
 *
 * (c) THE WIPE TEST. `wipe(distance)` adds a stroke of the fingertip along
 *     the lining over the plaque and ALWAYS returns removed: 0 - the plaque
 *     is inside the wall under a whole lining (F-070, F-236): nothing comes
 *     off, nothing is marked, and a caliper left in place reads the same.
 *     `done` after a stroke of half the plaque's length. Nothing is random:
 *     the fact is the result.
 *
 *   const dial = createChannelMeasure({ art: { section: cutawaySection } });
 *   per frame: const o = dial.update(dt, wheelAngle, calm);
 *   dial.release()            the stop's measurement is made (or skipped)
 *   dial.measure(age)      -> { channelMm, shareOfHealthy, outerMm, ... }
 *   dial.read('B' | 'A')   -> the same at the dial's age, kept in o.readings
 *   dial.jaws(station, age) -> where the caliper snaps (model metres)
 *   dial.wipe(distance)    -> { stroke, removed: 0, done, ... }
 *   dial.reset(); dial.skip(); dial.status()
 */
import { LUMEN_DIAMETER_MM, MAX_STEP_SECONDS, MODEL_FRAME, MODEL_LUMEN_R, MODEL_MAGNIFICATION, MODEL_M_PER_MM, MODEL_PLAQUE_X0 } from './params.js';
import { burdenAlongU01, sectionU01 } from './age-u01.js';
import { SECTION_HOLDS } from './params-v31.js';

/**
 * Every constant of the beat. "bio" = the value of the review's tables
 * 2.2-2.4 (copied); "design" = a feel value that claims nothing.
 */
export const CHANNEL_MEASURE = Object.freeze({
	dial: Object.freeze({
		/** 25 -> 65 (bio; F-183). The section's own age range ends at 65. */
		from: 25,
		to: SECTION_HOLDS.age.stops[SECTION_HOLDS.age.stops.length - 1],
		/** One whole turn = 10 years; four turns in all (bio, authored). */
		turnYears: 10,
		/** The age follows the hand at no more than this (bio, authored). */
		followYearsPerSecond: 5,
		/** Required stops: the age holds there until released (bio; F-085,
		 *  F-187). */
		stops: Object.freeze([45, 65]),
		/** A reversal of the hand smaller than this is not taken as a turn
		 *  back, and after a turn back the first this much forward is slack:
		 *  a trembling hand does not creep the dial forward (3 degrees) -
		 *  design. */
		slackRad: (3 * Math.PI) / 180,
		/** «Секундэд {Y} жил» if the rounded years are within this share of
		 *  the computed value, else months (bio 2.2). */
		yearsWithin: 0.05,
	}),
	/** The stations, real mm along the plaque from its upstream shoulder
	 *  (bio 2.3): A = the part beside the plaque, at least 0.5 mm upstream
	 *  of the shoulder and inside route V's piece (design: 0.9 mm); B = the
	 *  throat, 40 % of the plaque's length (as built, MODEL_FRAME). */
	stationXiMm: Object.freeze({ A: -0.9, B: MODEL_FRAME.plaqueMm * MODEL_FRAME.throatShare }),
	/** The middle and outer layer together, real mm, for the outer width of
	 *  the sim's own section: the art's drawn layers (CUTAWAY.media +
	 *  .adventitia = 0.0222 m at 40x; F-033 shares), typed once more because
	 *  src/bio/cutaway.js imports three.js - audits-v31 V-55 fails if the
	 *  two differ. */
	wallMm: 0.555,
	/** The wipe counts when the stroke has covered about half of the
	 *  plaque's length (bio 2.4, authored). */
	wipeShare: 0.5,
	/** Readings kept for the lesson (the "before", the two stops, spares). */
	readings: 8,
});

export const CHANNEL_EVENT = Object.freeze({
	/** The age has started to run / stands again (the hand rests). */
	runStart: 1,
	runStop: 2,
	/** A required stop is reached: the age holds (TIME.cap.2). */
	stop: 4,
	/** The stop has been released. */
	released: 8,
	/** 65 reached and released: the dial is done. */
	done: 16,
	/** A reading has been taken (TIME.tmpl.1). */
	read: 32,
	/** The wipe's stroke is complete (TIME.fbr.5: nothing came off). */
	wiped: 64,
});

const D = CHANNEL_MEASURE.dial;
const MM_PER_M = 1000 / MODEL_MAGNIFICATION;
/** Scratch of the pure look-ups (one call at a time). */
const SEC = {};
const SEC_A = {};
const ART_PARAMS = { age: 15, crack: 0, pale: 0, red: 0, block: 0, heal: 0, healStep: 0, stentOpen: 0, struts: 0, streakOff: 0 };

/** Model x (40x metres) of a station. */
export function stationX(station) {
	const xi = CHANNEL_MEASURE.stationXiMm[station];
	if (xi === undefined) throw new Error(`channel-measure: station must be A or B, got "${station}"`);
	return MODEL_PLAQUE_X0 + xi * MODEL_M_PER_MM;
}

/**
 * The section at a station and an age, in real millimetres and as the
 * caliper's snap points (model metres, the 40x frame; y up):
 *   channelMm  inner width, lining to lining
 *   sheetMm    width inside the inner elastic sheet
 *   outerMm    outer width of the wall
 *   top, bottom            the lining's two points (the jaws)
 *   outerTop, outerBottom  the outer contour's two points
 * `art`: { section(x, params, out) } = the art's drawn section; without it
 * the sim's own (sectionU01 of the burden; the lining's top stays where it
 * is and the deposit lies on the floor side, as the sim draws it).
 */
export function channelSection(age, station, out = {}, art = null) {
	const x = stationX(station);
	const a = age > 15 ? (age < D.to ? age : D.to) : 15;
	out.age = a;
	out.station = station;
	out.x = x;
	if (art && art.section) {
		ART_PARAMS.age = a;
		const s = art.section(x, ART_PARAMS, SEC);
		out.top = s.lumenTop;
		out.bottom = s.lumenBottom;
		out.outerTop = s.yc + s.ro;
		out.outerBottom = s.yc - s.ro;
		out.channelMm = (s.lumenTop - s.lumenBottom) * MM_PER_M;
		out.sheetMm = 2 * s.R * MM_PER_M;
		out.outerMm = 2 * s.ro * MM_PER_M;
		return out;
	}
	const s = sectionU01(burdenAlongU01(CHANNEL_MEASURE.stationXiMm[station], a), SEC);
	out.channelMm = LUMEN_DIAMETER_MM * s.lumenR;
	out.sheetMm = LUMEN_DIAMETER_MM * s.ielR;
	out.outerMm = out.sheetMm + 2 * CHANNEL_MEASURE.wallMm;
	out.top = MODEL_LUMEN_R;
	out.bottom = MODEL_LUMEN_R - out.channelMm * MODEL_M_PER_MM;
	const grown = (out.sheetMm - out.channelMm) * MODEL_M_PER_MM;
	out.outerTop = MODEL_LUMEN_R + CHANNEL_MEASURE.wallMm * MODEL_M_PER_MM;
	out.outerBottom = out.bottom - grown - CHANNEL_MEASURE.wallMm * MODEL_M_PER_MM;
	return out;
}

/**
 * The measure at the throat for an age: the inner width in real mm, its
 * share of the width beside the plaque at that age (which is the width at
 * 15), the outer width, and the same of station A. No allocation with `out`.
 */
export function measureChannel(age, out = {}, art = null) {
	channelSection(age, 'A', SEC_A, art);
	const healthyMm = SEC_A.channelMm;
	const healthyOuterMm = SEC_A.outerMm;
	channelSection(age, 'B', out, art);
	out.healthyMm = healthyMm;
	out.healthyOuterMm = healthyOuterMm;
	out.shareOfHealthy = out.channelMm / healthyMm;
	out.shown = formatMm(out.channelMm);
	return out;
}

/** Millimetres for the read-out «{W}»: ONE decimal, a decimal comma,
 *  rounded half up - 1e-6 is added first so that 0.75 shows «0,8» (bio
 *  2.3). Digits and a comma only: the words are SCRIPT's (TIME.tmpl.1). */
export function formatMm(mm) {
	const tenths = Math.floor((mm + 1e-6) * 10 + 0.5);
	return `${Math.floor(tenths / 10)},${tenths % 10}`;
}

/** Real mm between two snapped points `metres` apart in a frame of the
 *  magnification M (default the 40x model's own; route V's room: 145). */
export function widthMm(metres, magnification = MODEL_MAGNIFICATION) {
	return (metres * 1000) / magnification;
}

/** The strip's value for a played stretch (bio 2.2): `years` in `seconds`
 *  -> unit 'years' with the rounded years a second if that is within 5 % of
 *  the computed value, else 'months' with the rounded months a second. */
export function dialLapse(years, seconds, out = {}) {
	const v = seconds > 0 ? years / seconds : 0;
	const y = Math.round(v);
	out.years = years;
	out.seconds = seconds;
	out.perSecond = v;
	const inYears = y >= 1 && Math.abs(y - v) <= D.yearsWithin * v;
	out.unit = inYears ? 'years' : 'months';
	out.value = inYears ? y : Math.round(v * 12);
	return out;
}

/**
 * @param {{ from?: number, art?: { section: Function }, scale?: number }}
 *   [options]
 *   from: the dial's start age (default 25); art: the drawn section (the
 *   measure then reads what route V draws); scale: metres per real mm of
 *   the frame the wiping hand's distances are given in (default the 40x
 *   model's 0.04; route V's room: 0.145).
 */
export function createChannelMeasure(options = {}) {
	const E = CHANNEL_EVENT;
	const T = CHANNEL_MEASURE;
	const art = options.art && options.art.section ? options.art : null;
	const FROM = Number.isFinite(options.from) ? Math.min(D.to, Math.max(15, options.from)) : D.from;
	const K = options.scale > 0 ? options.scale : MODEL_M_PER_MM;
	const STOPS = D.stops.filter((a) => a > FROM);
	const WIPE = T.wipeShare * MODEL_FRAME.plaqueMm * K;
	const NR = T.readings;
	const YEARS_PER_RAD = D.turnYears / (2 * Math.PI);

	const s = { age: FROM, wanted: FROM, anchor: NaN, last: NaN, backing: false, stop: 0, waiting: false, done: false, running: false, runS: 0, from: FROM, turned: 0, back: 0, stroke: 0, wiped: false, t: 0, pending: 0, changed: false };
	const out = {
		/** The model's age, 25..65; it changed this frame; it runs. */
		age: FROM,
		ageChanged: false,
		running: false,
		/** The age the hand has asked for (never past the next stop). */
		wantedAge: FROM,
		/** The stop the age holds at (index into `stops`, -1: none) and its
		 *  age; the next stop's age. */
		atStop: -1,
		waiting: false,
		nextStop: STOPS.length ? STOPS[0] : D.to,
		/** 65 reached and released. */
		done: false,
		/** Forward turns of the wheel that counted, in turns. */
		turns: 0,
		/** Strip: 'ageLapse' while the hand turns and the age runs, 'still'
		 *  whenever the picture stands; `lapse` = the stretch played up to the
		 *  last stop (unit 'years' | 'months' a second, computed). */
		timeMode: 'still',
		lapse: { years: 0, seconds: 0, perSecond: 0, unit: 'months', value: 0 },
		/** The reading in force (the last `read`, or `measure`). */
		reading: measureChannel(FROM, {}, art),
		/** Readings taken with `read`, in order: age, station (0 A, 1 B), mm. */
		readings: { count: 0, age: new Float32Array(NR), station: new Uint8Array(NR), mm: new Float32Array(NR) },
		/** The wipe: the stroke so far (metres of the hand's frame), its
		 *  share of the stroke that counts, what came off - always 0 - and
		 *  whether the stroke is complete. */
		wipeStroke: 0,
		wipeProgress: 0,
		removed: 0,
		wipeDone: false,
		events: 0,
		calm: false,
		/** Plain facts for the lesson log (-1: not happened). */
		facts: { seconds: 0, turnSeconds: 0, backTurns: 0, readings: 0, beforeMm: -1, at45Mm: -1, at65Mm: -1, wipeMm: 0, skipped: false },
	};
	const F = out.facts;
	const R = out.readings;
	const wipeOut = { stroke: 0, strokeMm: 0, removed: 0, done: false, channelMm: out.reading.channelMm };
	const jawOut = {};

	function write() {
		out.age = s.age;
		out.running = s.running;
		out.wantedAge = s.wanted;
		out.waiting = s.waiting;
		out.atStop = s.waiting ? s.stop : -1;
		out.nextStop = s.stop < STOPS.length ? STOPS[s.stop] : D.to;
		out.done = s.done;
		out.turns = s.turned / (2 * Math.PI);
		out.timeMode = s.running ? 'ageLapse' : 'still';
		out.wipeStroke = s.stroke;
		out.wipeProgress = s.stroke < WIPE ? s.stroke / WIPE : 1;
		out.wipeDone = s.wiped;
		out.removed = 0;
		F.seconds = s.t;
		F.backTurns = s.back;
		F.wipeMm = s.stroke / K;
	}

	/**
	 * Per frame. `angle`: the wheel's accumulated angle in radians as the
	 * hand turns it (forward = rising; NaN while no hand is on the wheel: a
	 * new grip then starts where the wheel is, without a jump); `dt` in
	 * seconds (clamped after a hitch); `calm` true = nothing runs and no
	 * turn is saved up. Returns `out` (the same object every frame).
	 */
	function update(dt, angle, calm) {
		out.events = 0;
		out.ageChanged = false;
		out.calm = !!calm;
		if (calm || !(dt > 0)) {
			// A turn made in Calm is not a turn: the grip moves with the wheel.
			if (Number.isFinite(angle) && Number.isFinite(s.last)) s.anchor += angle - s.last;
			else s.anchor = NaN;
			s.last = angle;
			return out;
		}
		const h = dt > MAX_STEP_SECONDS ? MAX_STEP_SECONDS : dt;
		let ev = s.pending;
		s.pending = 0;
		if (s.changed) {
			s.changed = false;
			out.ageChanged = true;
		}
		s.t += h;
		const limit = s.stop < STOPS.length ? STOPS[s.stop] : D.to;
		// The ratchet: forward counts, backward does nothing.
		s.last = angle;
		if (!Number.isFinite(angle)) s.anchor = NaN;
		else if (!Number.isFinite(s.anchor)) s.anchor = angle;
		else {
			const d = angle - s.anchor;
			if (d > 0) {
				s.anchor = angle;
				s.backing = false;
				// At a stop, and when the dial is done, a turn is not saved up.
				if (!s.waiting && !s.done && s.wanted < limit) {
					const years = d * YEARS_PER_RAD;
					const room = limit - s.wanted;
					s.wanted += years < room ? years : room;
					s.turned += d;
				}
			} else if (d < -D.slackRad) {
				s.anchor = angle + D.slackRad;
				if (!s.backing) s.back++;
				s.backing = true;
			}
		}
		// The age follows the hand, no faster than 5 years a second.
		const was = s.running;
		const gap = s.wanted - s.age;
		if (gap > 0 && !s.waiting) {
			const step = D.followYearsPerSecond * h;
			s.age = gap > step ? s.age + step : s.wanted;
			s.running = true;
			s.runS += h;
			F.turnSeconds += h;
			out.ageChanged = true;
			if (s.age >= limit - 1e-9) {
				// A required stop: the age holds until the scene releases it.
				s.age = s.wanted = limit;
				s.waiting = true;
				s.running = false;
				dialLapse(limit - s.from, s.runS, out.lapse);
				ev |= E.stop;
			}
		} else s.running = false;
		if (s.running && !was) ev |= E.runStart;
		if (!s.running && was && !(ev & E.stop)) ev |= E.runStop;
		out.events = ev;
		write();
		return out;
	}

	/** The stop's measurement is made (or skipped): the dial may go on; at
	 *  the last stop it is done. False when the age is not holding. */
	function release() {
		if (!s.waiting || out.calm) return false;
		s.waiting = false;
		s.from = s.age;
		s.runS = 0;
		s.stop++;
		s.pending |= E.released;
		if (s.stop >= STOPS.length) {
			s.done = true;
			s.pending |= E.done;
		}
		write();
		return true;
	}

	/**
	 * A reading at the dial's age, at the throat ('B', default) or beside
	 * the plaque ('A'): kept in `out.readings` and `out.reading`, with the
	 * facts the lesson needs (the first reading = the "before", the readings
	 * at the two stops). Returns `out.reading`; null in Calm.
	 */
	function read(station = 'B') {
		if (out.calm) return null;
		const r = out.reading;
		if (station === 'A') {
			channelSection(s.age, 'A', r, art);
			r.healthyMm = r.channelMm;
			r.healthyOuterMm = r.outerMm;
			r.shareOfHealthy = 1;
			r.shown = formatMm(r.channelMm);
		} else measureChannel(s.age, r, art);
		const i = R.count < NR ? R.count++ : NR - 1;
		R.age[i] = s.age;
		R.station[i] = station === 'A' ? 0 : 1;
		R.mm[i] = r.channelMm;
		if (F.readings === 0) F.beforeMm = r.channelMm;
		F.readings++;
		if (station !== 'A' && s.waiting && s.age === 45) F.at45Mm = r.channelMm;
		if (station !== 'A' && s.age === D.to) F.at65Mm = r.channelMm;
		s.pending |= E.read;
		return r;
	}

	/**
	 * A stroke of the fingertip along the lining over the plaque: `distance`
	 * in metres of the hand's frame (any direction: its size counts).
	 * Returns the same record every time: { stroke, strokeMm, removed: 0,
	 * done, channelMm } - `removed` is always 0 and `channelMm` is what the
	 * caliper reads now, the same as before the wipe.
	 */
	function wipe(distance) {
		if (!out.calm && Number.isFinite(distance) && distance !== 0) {
			s.stroke += Math.abs(distance);
			if (!s.wiped && s.stroke >= WIPE) {
				s.wiped = true;
				s.pending |= E.wiped;
			}
			write();
		}
		wipeOut.stroke = s.stroke;
		wipeOut.strokeMm = s.stroke / K;
		wipeOut.removed = 0;
		wipeOut.done = s.wiped;
		wipeOut.channelMm = channelSection(s.age, 'B', jawOut, art).channelMm;
		return wipeOut;
	}

	function reset() {
		s.age = s.wanted = s.from = FROM;
		s.anchor = s.last = NaN;
		s.backing = false;
		s.stop = s.runS = s.turned = s.back = s.stroke = s.t = s.pending = 0;
		s.waiting = s.done = s.running = s.wiped = s.changed = false;
		R.count = 0;
		R.age.fill(0);
		R.station.fill(0);
		R.mm.fill(0);
		dialLapse(0, 0, out.lapse);
		measureChannel(FROM, out.reading, art);
		F.turnSeconds = F.readings = 0;
		F.beforeMm = F.at45Mm = F.at65Mm = -1;
		F.skipped = false;
		out.events = 0;
		out.ageChanged = false;
		out.calm = false;
		write();
	}

	reset();
	return {
		out,
		/** For the art and the scene: the stations' x (40x model metres), the
		 *  stops, radians of a whole turn's ten years, the wipe's stroke. */
		geometry: Object.freeze({
			from: FROM,
			to: D.to,
			stops: Object.freeze(STOPS.slice()),
			radPerYear: 1 / YEARS_PER_RAD,
			stationX: Object.freeze({ A: stationX('A'), B: stationX('B') }),
			mmPerMetre: MM_PER_M,
			wipeStroke: WIPE,
		}),
		update,
		release,
		/** The throat's measure at any age (no reading is kept; `out` may be
		 *  given to avoid the allocation). */
		measure(age, into) {
			return measureChannel(age, into || {}, art);
		},
		read,
		/** Where the caliper's jaws snap at a station and an age: { x, top,
		 *  bottom, outerTop, outerBottom } in the 40x model's metres (the same
		 *  record every call). */
		jaws(station = 'B', age = s.age) {
			return channelSection(age, station, jawOut, art);
		},
		wipe,
		reset,
		/** "Skip step": the dial at 65 and done, the wipe's stroke counted
		 *  (nothing came off); `ageChanged` is set on the next frame: push it. */
		skip() {
			s.age = s.wanted = D.to;
			s.stop = STOPS.length;
			s.waiting = s.running = false;
			s.done = true;
			s.wiped = true;
			s.pending = 0;
			s.changed = true;
			F.skipped = true;
			out.events = 0;
			out.ageChanged = true;
			write();
		},
		/** A copy of the outputs (audits, dev read-outs; allocates). */
		status() {
			return Object.assign({}, out, {
				lapse: Object.assign({}, out.lapse),
				reading: Object.assign({}, out.reading),
				readings: { count: R.count, age: R.age.slice(), station: R.station.slice(), mm: R.mm.slice() },
				facts: Object.assign({}, F),
			});
		},
	};
}

/**
 * Self-test of the dial, the measure and the wipe on the sim's own section
 * (event time, allocates; no GPU, no three.js: runs in the browser inside
 * selftestV31 as V-51..V-54 and under node; V-55 repeats the measure on the
 * art's drawn section).
 * @returns {{ pass: boolean, rows: Record<string, { key: string, pass:
 *   boolean, value: object, line: string }>, numbers: object }}
 */
export function auditChannelMeasure() {
	const E = CHANNEL_EVENT;
	const eps = 1e-9;
	const r3 = (v) => Math.round(v * 1000) / 1000;
	const rows = {};
	const add = (key, pass, value, line) => (rows[key] = { key, pass: !!pass, value, line });
	const TURN = 2 * Math.PI;
	/** Turns the wheel at `radPerS` for `seconds` (from the dial's own
	 *  angle); each(o, t) after every frame. Returns the wheel's angle. */
	const turn = (dial, angle, radPerS, seconds, hz, each) => {
		const n = Math.round(seconds * hz);
		let a = angle;
		for (let i = 1; i <= n; i++) {
			a += radPerS / hz;
			const o = dial.update(1 / hz, a, false);
			if (each) each(o, i / hz);
		}
		return a;
	};

	/* ---- the dial: forward only, one turn = ten years, the two stops ---- */
	{
		const bad = { gear: 0, back: 0, rate: 0, stop: 0, saved: 0, done: 0, grip: 0, lapse: 0, events: 0, slack: 0 };
		// One slow turn is ten years.
		{
			const dial = createChannelMeasure();
			let a = turn(dial, 0, 0, 0.1, 90);
			a = turn(dial, a, TURN / 10, 10, 90);
			turn(dial, a, 0, 1, 90);
			if (Math.abs(dial.out.age - 35) > 1e-6 || Math.abs(dial.out.turns - 1) > 1e-6 || dial.out.waiting) bad.gear++;
		}
		// Backward does nothing; the age never falls; forward again goes on
		// from where the age stands (less the slack).
		{
			const dial = createChannelMeasure();
			let a = turn(dial, 0, 0, 0.1, 90);
			a = turn(dial, a, TURN / 10, 5, 90);
			const at = dial.out.age;
			let last = at;
			a = turn(dial, a, -TURN / 4, 12, 90, (o) => {
				if (o.age < last - eps || o.events & E.runStart) bad.back++;
				last = o.age;
			});
			turn(dial, a, 0, 2, 90);
			if (Math.abs(dial.out.age - at) > 1e-6 || Math.abs(at - 30) > 1e-6 || dial.out.facts.backTurns < 1) bad.back++;
			a = turn(dial, a, TURN / 10, 2, 90);
			turn(dial, a, 0, 1, 90);
			if (!(dial.out.age > at) || Math.abs(dial.out.age - (at + 2 - (CHANNEL_MEASURE.dial.slackRad / TURN) * 10)) > 1e-6) bad.back++;
			// A trembling hand does not creep the dial.
			const d2 = createChannelMeasure();
			d2.update(1 / 90, 0, false);
			for (let i = 0; i < 9000; i++) d2.update(1 / 90, (i % 2 ? 1 : -1) * 0.4 * CHANNEL_MEASURE.dial.slackRad, false);
			if (!(d2.out.age < 25 + 0.1)) bad.slack++;
		}
		// A spin: the age follows at 5 years a second at most; it holds at 45
		// however far the hand turns on, and nothing is saved up.
		const dial = createChannelMeasure();
		const seen = { ev: [], maxRate: 0 };
		let a = turn(dial, 0, 0, 0.1, 90);
		let last = 25;
		let stopAt = -1;
		a = turn(dial, a, 5 * TURN, 10, 90, (o, t) => {
			const rate = (o.age - last) * 90;
			if (rate > seen.maxRate) seen.maxRate = rate;
			if (rate < -eps) bad.back++;
			last = o.age;
			if (o.events & E.stop) stopAt = t;
			if ((o.timeMode === 'ageLapse') !== o.running || (o.running && !o.ageChanged)) bad.events++;
		});
		if (seen.maxRate > CHANNEL_MEASURE.dial.followYearsPerSecond + 1e-6 || Math.abs(stopAt - 4) > 0.03) bad.rate++;
		if (dial.out.age !== 45 || !dial.out.waiting || dial.out.atStop !== 0 || dial.out.wantedAge !== 45 || dial.out.done || dial.out.timeMode !== 'still') bad.stop++;
		// The strip's value of that stretch: 20 years in 4 s = 5 years a second.
		if (dial.out.lapse.unit !== 'years' || dial.out.lapse.value !== 5 || Math.abs(dial.out.lapse.seconds - 4) > 0.03 || dial.out.lapse.years !== 20) bad.lapse++;
		// Released: the age stays until the hand turns on (nothing was saved).
		if (!dial.release() || dial.release()) bad.stop++;
		a = turn(dial, a, 0, 2, 90);
		if (dial.out.age !== 45 || dial.out.waiting) bad.saved++;
		// On to 65 slowly: 20 years in 13 s is not a whole number of years a
		// second -> months.
		a = turn(dial, a, (2 * TURN) / 13, 13.2, 90);
		a = turn(dial, a, TURN, 3, 90);
		if (dial.out.age !== 65 || !dial.out.waiting || dial.out.atStop !== 1 || dial.out.done) bad.stop++;
		if (dial.out.lapse.unit !== 'months' || dial.out.lapse.value !== Math.round((20 / dial.out.lapse.seconds) * 12) || Math.abs(dial.out.lapse.seconds - 13) > 0.1) bad.lapse++;
		dial.release();
		const o = dial.update(1 / 90, a, false);
		if (!o.done || !(o.events & E.done) || !(o.events & E.released)) bad.done++;
		turn(dial, a, TURN, 5, 90);
		if (dial.out.age !== 65 || !dial.out.done || dial.out.running) bad.done++;
		// The rule of the strip's value.
		const l = (y, sec) => dialLapse(y, sec, {});
		if (l(20, 10).unit !== 'years' || l(20, 10).value !== 2 || l(20, 6.9).unit !== 'years' || l(20, 6.9).value !== 3 || l(20, 8.5).unit !== 'months' || l(20, 8.5).value !== 28 || l(20, 60).unit !== 'months' || l(20, 60).value !== 4 || l(0, 0).value !== 0) bad.lapse++;
		// A hand off the wheel (NaN) and on again elsewhere: no jump.
		{
			const d3 = createChannelMeasure();
			let b = turn(d3, 0, TURN / 10, 2, 90);
			d3.update(1 / 90, NaN, false);
			const at = d3.out.wantedAge;
			b = turn(d3, b + 40, 0, 1, 90);
			if (Math.abs(d3.out.wantedAge - at) > 1e-9) bad.grip++;
			turn(d3, b, TURN / 10, 1, 90);
			if (Math.abs(d3.out.wantedAge - at - 1) > 1e-6) bad.grip++;
		}
		// A dial that starts at 35 (after H5's section) has the same stops.
		const d35 = createChannelMeasure({ from: 35 });
		if (d35.out.age !== 35 || d35.geometry.stops.join() !== '45,65' || createChannelMeasure({ from: 50 }).geometry.stops.join() !== '65') bad.gear++;
		add('dial', Object.values(bad).every((v) => v === 0), { bad, fastestYearsPerSecond: r3(seen.maxRate), stopAt45AfterSeconds: r3(stopAt), lapse45: l(20, 4), radPerYear: r3(dial.geometry.radPerYear) }, 'time dial: one whole turn is ten years (25 -> 35); a backward turn does nothing - the age never falls on any frame, and a trembling hand does not creep it forward; a spin of five turns a second is followed at 5 years a second and no faster; the age holds at 45 and at 65 until released, however far the hand turns on, and a turn made at a stop is not saved up; after 65 is released the dial is done; the strip value of a played stretch is computed («Секундэд 5 жил» for 20 years in 4 s, months when the rounded years are more than 5 % off); a hand that leaves the wheel and grips it elsewhere makes no jump (bio 2.2; F-183, F-153)');
	}

	/* ---- the measure: the model's own widths ---- */
	const table = [15, 25, 35, 45, 55, 65].map((age) => {
		const m = measureChannel(age, {});
		const a = channelSection(age, 'A', {});
		return { age, B: r3(m.channelMm), shown: m.shown, share: r3(m.shareOfHealthy), sheetB: r3(m.sheetMm), outerB: r3(m.outerMm), A: r3(a.channelMm), outerA: r3(a.outerMm) };
	});
	{
		const bad = { values: 0, before45: 0, order: 0, healthy: 0, outer: 0, shown: 0, jaws: 0, station: 0, reading: 0 };
		// Bio's table 2.3, typed here once more (true mm of the model).
		const want = { 25: [3.0, 3.35, '3,0'], 35: [3.0, 3.59, '3,0'], 45: [3.0, 3.87, '3,0'], 55: [1.82, 3.87, '1,8'], 65: [0.75, 3.87, '0,8'] };
		for (const row of table) {
			const w = want[row.age];
			if (w && (Math.abs(row.B - w[0]) > 0.005 || Math.abs(row.sheetB - w[1]) > 0.005 || row.shown !== w[2])) bad.values++;
			// Beside the plaque: 3.0 at every age.
			if (row.A !== 3) bad.healthy++;
		}
		// As wide as before up to 45 - exactly; narrower after; never wider
		// again; the wall bulges outward from 25 to 45 and not after.
		let last = Infinity;
		let lastSheet = 0;
		const m = {};
		for (let age = 15; age <= 65 + eps; age += 0.25) {
			measureChannel(age, m);
			if (age <= 45 && m.channelMm !== 3) bad.before45++;
			if (age >= 46 && !(m.channelMm < 3)) bad.before45++;
			if (m.channelMm > last + eps || m.sheetMm < lastSheet - eps) bad.order++;
			if (Math.abs(m.shareOfHealthy - m.channelMm / 3) > eps || m.healthyMm !== 3 || Math.abs(m.outerMm - m.sheetMm - 2 * CHANNEL_MEASURE.wallMm) > eps) bad.healthy++;
			last = m.channelMm;
			lastSheet = m.sheetMm;
		}
		const at = (age) => measureChannel(age, {});
		// The best proof of F-085: at 45 the outer width at the throat is
		// about 0.9 mm more than beside the plaque, and the same at 65.
		const bulge45 = at(45).outerMm - at(45).healthyOuterMm;
		if (Math.abs(bulge45 - 0.87) > 0.01 || Math.abs(at(65).outerMm - at(45).outerMm) > eps || !(at(45).outerMm > at(25).outerMm) || at(45).shareOfHealthy !== 1 || Math.abs(at(65).shareOfHealthy - 0.25) > eps) bad.outer++;
		// The read-out: one decimal, a comma, half up.
		if (formatMm(0.75) !== '0,8' || formatMm(0.7499) !== '0,7' || formatMm(1.817) !== '1,8' || formatMm(3) !== '3,0' || formatMm(2.95) !== '3,0' || formatMm(0.04) !== '0,0' || formatMm(12.34) !== '12,3' || /[^0-9,]/.test(formatMm(1.25))) bad.shown++;
		// The jaws: on the lining, their distance IS the width; M 145 in the room.
		for (const age of [25, 45, 55, 65])
			for (const st of ['A', 'B']) {
				const j = channelSection(age, st, {});
				if (Math.abs(widthMm(j.top - j.bottom) - j.channelMm) > 1e-9 || Math.abs(widthMm(j.outerTop - j.outerBottom) - j.outerMm) > 1e-9 || !(j.outerTop > j.top) || !(j.outerBottom < j.bottom) || Math.abs(widthMm((j.top - j.bottom) * 3.625, 145) - j.channelMm) > 1e-9) bad.jaws++;
			}
		const g = createChannelMeasure().geometry;
		// A at least 0.5 mm upstream of the shoulder; B at 40 % of the plaque.
		if (!(g.stationX.A <= MODEL_PLAQUE_X0 - 0.5 * MODEL_M_PER_MM) || Math.abs(g.stationX.B - (MODEL_PLAQUE_X0 + 4 * MODEL_M_PER_MM)) > eps || g.mmPerMetre !== 25 || Math.abs(MODEL_M_PER_MM * g.mmPerMetre - 1) > eps) bad.station++;
		try {
			stationX('C');
			bad.station++;
		} catch {
			// refused, as it should be
		}
		// Readings: the first is the "before"; the stops' readings are kept.
		{
			const dial = createChannelMeasure();
			let a = turn(dial, 0, 0, 0.1, 90);
			const r25 = dial.read('B');
			if (r25.shown !== '3,0' || dial.out.facts.beforeMm !== 3) bad.reading++;
			a = turn(dial, a, TURN, 6, 90);
			const rA = dial.read('A');
			if (rA.channelMm !== 3 || rA.shareOfHealthy !== 1) bad.reading++;
			const r45 = dial.read('B');
			if (r45.channelMm !== 3 || dial.out.facts.at45Mm !== 3) bad.reading++;
			dial.release();
			a = turn(dial, a, TURN, 6, 90);
			const r65 = dial.read();
			const o = dial.update(1 / 90, a, false);
			if (r65.shown !== '0,8' || Math.abs(dial.out.facts.at65Mm - 0.75) > 1e-6 || !(o.events & E.read) || o.readings.count !== 4 || Array.from(o.readings.station).slice(0, 4).join() !== '1,0,1,1' || Array.from(o.readings.age).slice(0, 4).join() !== '25,45,45,65' || o.facts.readings !== 4) bad.reading++;
			if (Math.abs(dial.measure(55).channelMm - 1.817) > 0.001 || dial.out.readings.count !== 4) bad.reading++;
		}
		add('measure', Object.values(bad).every((v) => v === 0), { bad, table, bulgeAt45Mm: r3(bulge45) }, 'measure, the sim\'s own section (sectionU01 of the built burden): at the throat the inner width is 3.00 / 3.00 / 3.00 / 1.82 / 0.75 mm at 25 / 35 / 45 / 55 / 65, shown «3,0» «3,0» «3,0» «1,8» «0,8», and the width inside the elastic sheet 3.35 / 3.59 / 3.87 / 3.87 / 3.87 - bio\'s table 2.3 to the hundredth; beside the plaque 3.0 at every age; up to 45 the channel is EXACTLY as wide as before and narrower from 46 on, it never widens again; the outer width at the throat is 0.87 mm more than beside the plaque at 45 and the same at 65 (the wall bulged outward first: F-085); the share of the width beside it is 1 at 45 and 0.25 at 65; the read-out is one decimal with a comma, half up (0.75 -> «0,8»); the jaws lie on the lining and their distance is the width (x 1000 / M, also at M 145); the first reading is the "before" and the readings at the two stops are kept (F-244)');
	}

	/* ---- the wipe: nothing comes off ---- */
	{
		const bad = { removed: 0, done: 0, changed: 0, stroke: 0, calm: 0, scale: 0 };
		const dial = createChannelMeasure();
		let a = turn(dial, 0, 0, 0.1, 90);
		a = turn(dial, a, TURN, 5, 90);
		dial.release();
		a = turn(dial, a, TURN, 5, 90);
		const before = Object.assign({}, dial.measure(65));
		const need = dial.geometry.wipeStroke;
		let total = 0;
		let doneAt = -1;
		let v = 2026;
		const r = () => ((v = (Math.imul(v, 1103515245) + 12345) >>> 0) / 4294967296);
		for (let i = 0; i < 4000; i++) {
			// Strokes of any size and direction, also none and nonsense.
			const d = i % 50 === 0 ? NaN : i % 31 === 0 ? 0 : (r() - 0.5) * 0.004;
			const w = dial.wipe(d);
			if (Number.isFinite(d)) total += Math.abs(d);
			if (w.removed !== 0 || dial.out.removed !== 0) bad.removed++;
			if (Math.abs(w.stroke - total) > 1e-9 || Math.abs(w.strokeMm - total * 25) > 1e-6) bad.stroke++;
			if (w.done !== total >= need - 1e-12) bad.done++;
			if (w.done && doneAt < 0) doneAt = total;
			// The caliper left in place reads the same.
			if (w.channelMm !== before.channelMm) bad.changed++;
		}
		const after = dial.measure(65);
		if (after.channelMm !== before.channelMm || after.outerMm !== before.outerMm || after.sheetMm !== before.sheetMm || after.shown !== before.shown || dial.out.age !== 65) bad.changed++;
		const o = dial.update(1 / 90, a, false);
		if (!(o.events & E.wiped) || !o.wipeDone || o.wipeProgress !== 1 || Math.abs(need - 0.5 * 10 * 0.04) > eps || Math.abs(o.facts.wipeMm - total * 25) > 1e-6) bad.done++;
		if (dial.update(1 / 90, a, false).events & E.wiped) bad.done++;
		// Calm: a stroke does not count.
		dial.update(1 / 90, a, true);
		const was = dial.wipe(0).stroke;
		if (dial.wipe(0.01).stroke !== was) bad.calm++;
		// The room's frame (M 145): the same 5 mm of artery.
		const room = createChannelMeasure({ scale: 0.145 });
		room.update(1 / 90, 0, false);
		if (Math.abs(room.geometry.wipeStroke - 0.725) > eps || room.wipe(0.7).done || !room.wipe(0.03).done || Math.abs(room.wipe(0).strokeMm - 0.73 / 0.145) > 1e-9) bad.scale++;
		add('wipe', Object.values(bad).every((v) => v === 0), { bad, strokes: 4000, strokeToCountMm: r3(need * 25), countedAtMm: r3(doneAt * 25), removed: 0, before: before.shown, after: after.shown }, 'wipe test: 4,000 strokes of any size and direction over the plaque at 65 - what came off is 0 after every one of them, the stroke only adds up (its size, whichever way), it counts once it has covered half of the plaque\'s length (5 mm of artery; 0.2 m on the 40x model, 0.725 m in the room at M 145), and the caliper reads the same before, during and after (inner, sheet and outer width, the shown «0,8»); a stroke in Calm does not count; nothing here is random (F-070, F-236; bio 2.4)');
	}

	/* ---- bounds, determinism, Calm, skip, reset ---- */
	{
		const bad = { range: 0, notFinite: 0, back: 0, twin: 0, calm: 0, calmTwin: 0, skip: 0, reset: 0, words: 0 };
		const trace = (seed, calmAt) => {
			let v = seed >>> 0;
			const r = () => ((v = (Math.imul(v, 1103515245) + 12345) >>> 0) / 4294967296);
			const dial = createChannelMeasure();
			let a = 0;
			let rate = 0;
			let hold = 0;
			let last = 25;
			let calmTurn = 0;
			const sum = [];
			for (let i = 1; i <= 90 * 90; i++) {
				if (hold-- <= 0) {
					hold = Math.floor(r() * 120);
					rate = r() < 0.3 ? 0 : (r() - 0.35) * 6 * TURN;
				}
				if (calmAt && i === calmAt) {
					const was = dial.status();
					for (let n = 0; n < 200; n++) {
						calmTurn += 0.3;
						const o = dial.update(1 / 90, a + calmTurn, true);
						if (!o.calm || o.events !== 0 || o.ageChanged) bad.calm++;
						if (dial.release() || dial.read() !== null) bad.calm++;
						dial.wipe(0.01);
					}
					const after = dial.status();
					after.calm = was.calm = false;
					was.events = 0;
					was.ageChanged = false;
					if (JSON.stringify(after) !== JSON.stringify(was)) bad.calm++;
				}
				a += rate / 90;
				const o = dial.update(1 / 90, r() < 0.02 ? NaN : a + calmTurn, false);
				for (const x of [o.age, o.wantedAge, o.turns, o.wipeStroke, o.wipeProgress, o.lapse.perSecond, o.lapse.value, o.facts.seconds]) if (!Number.isFinite(x)) bad.notFinite++;
				if (o.age < 25 || o.age > 65 || o.wantedAge < o.age - eps || o.wantedAge > o.nextStop + eps || o.removed !== 0 || o.wipeProgress < 0 || o.wipeProgress > 1 || (o.waiting && o.age !== 45 && o.age !== 65) || (o.done && o.age !== 65) || (o.ageChanged && !o.running && !(o.events & E.stop))) bad.range++;
				// Never back, never faster than 5 years a second.
				if (o.age < last - eps || (o.age - last) * 90 > 5 + 1e-6) bad.back++;
				last = o.age;
				if (o.waiting && r() < 0.01) dial.release();
				if (r() < 0.01) dial.wipe((r() - 0.5) * 0.01);
				if (r() < 0.005) dial.read(r() < 0.5 ? 'A' : 'B');
				if (i % 90 === 0) sum.push(r3(o.age), r3(o.wantedAge), o.atStop, o.done, r3(o.wipeStroke), o.readings.count);
			}
			return { key: sum.join(), end: dial.status() };
		};
		const a = trace(3, 0);
		const b = trace(3, 0);
		const c = trace(3, 2500);
		if (a.key !== b.key || JSON.stringify(a.end) !== JSON.stringify(b.end)) bad.twin++;
		// 200 Calm frames in which the hand spins the wheel: nothing of it
		// counts, and the beat goes on as if they had not been.
		if (a.key !== c.key) bad.calmTwin++;
		// Calm between two stops: three turns of the wheel in Calm are not
		// three turns; the grip goes on from where the wheel stands.
		{
			const dial = createChannelMeasure();
			let ang = turn(dial, 0, TURN / 10, 5, 90);
			ang = turn(dial, ang, 0, 1, 90);
			const at = dial.out.age;
			for (let n = 0; n < 270; n++) {
				ang += TURN / 90;
				dial.update(1 / 90, ang, true);
			}
			ang = turn(dial, ang, 0, 3, 90);
			if (Math.abs(at - 30) > 0.2 || dial.out.age !== at || dial.out.wantedAge !== at) bad.calm++;
			turn(dial, ang, TURN / 10, 2, 90);
			if (Math.abs(dial.out.wantedAge - at - 2) > 1e-6) bad.calm++;
		}
		// Skip from anywhere: the dial at 65 and done, the wipe counted, and
		// the age flagged for the scene on the next frame; reset: a fresh dial.
		for (const seconds of [0, 1, 4.5, 12]) {
			const dial = createChannelMeasure();
			const ang = turn(dial, 0, TURN, seconds, 90);
			dial.skip();
			const o = dial.status();
			if (o.age !== 65 || !o.done || o.waiting || !o.wipeDone || o.removed !== 0 || !o.ageChanged || !o.facts.skipped || o.events !== 0 || o.timeMode !== 'still') bad.skip++;
			const next = dial.update(1 / 90, ang + 3, false);
			if (!next.ageChanged || next.age !== 65 || next.running || next.events !== 0) bad.skip++;
			if (dial.update(1 / 90, ang + 9, false).ageChanged) bad.skip++;
			dial.reset();
			if (JSON.stringify(dial.status()) !== JSON.stringify(createChannelMeasure().status())) bad.reset++;
		}
		// No key is a per cent, a flow, a danger or a verdict (bio 2.1).
		const dial = createChannelMeasure();
		const words = [...Object.keys(dial.out), ...Object.keys(dial.out.facts), ...Object.keys(dial.out.reading), ...Object.keys(dial.out.lapse), ...Object.keys(E), ...Object.keys(CHANNEL_MEASURE), ...Object.keys(dial.wipe(0))].flatMap((w) => w.split(/(?=[A-Z])/).map((p) => p.toLowerCase()));
		const hit = words.filter((w) => /^(percent|percentage|pct|flow|danger|risk|blocked|score|point|points|healthy15|wrong|right|good|bad|fail|win|lose)$/.test(w));
		if (hit.length) bad.words++;
		add('bounds', Object.values(bad).every((v) => v === 0), { bad, end: { age: a.end.age, done: a.end.done, readings: a.end.readings.count, wipeMm: r3(a.end.facts.wipeMm), backTurns: a.end.facts.backTurns }, judging: hit }, 'dial, measure and wipe, a restless seeded hand for 90 s (turning both ways, off and on the wheel, wiping, reading, releasing): every output finite and inside its range, the age inside 25..65, never back and never faster than 5 years a second, never past the next stop, what came off always 0; the same hand gives the same beat frame for frame; 200 Calm frames in which the hand spins the wheel, wipes, reads and releases change nothing and are not saved up; skip() puts the dial at 65, done, with the age flagged for the scene; reset() is a fresh dial; no key is a per cent, a flow, a danger or a verdict (bio 2.1)');
	}

	const list = Object.values(rows);
	return { pass: list.every((r) => r.pass), rows, numbers: { table: CHANNEL_MEASURE, widths: table, rows: list.map((r) => ({ key: r.key, pass: r.pass })) } };
}
