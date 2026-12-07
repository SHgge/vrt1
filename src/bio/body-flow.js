/**
 * @file The blood's motion in the see-through body (T-008 Wave B; owner:
 * cell-lookdev-artist). ART_BIBLE V.9.5, V.9.7; FACTS F-042, F-045, F-204,
 * F-205; bio round 2 R-2, R-3, R-4 and follow-up A-1, A-3; UI_RULES UI-152;
 * D-042 (the streak speeds are the sim's `streakTable()`).
 *
 * Writes the ONE shared set of flow uniforms of `Bio_HeartModel`
 * (`HEART_FLOW` in heart-model.js) from the lesson's ONE cardiac clock
 * (src/sim/cardiac.js state: `sinceBeat`, `period`, `frozen`), so heart,
 * streaks, pulse light, ECG and sound agree. Per frame: a few float writes,
 * no allocation, no buffer write.
 *
 * Streaks (variant B, REQUIRED): the speeds of each level come from the
 * sim's table (src/sim/body-u02.js `streakTable()` / `streakSpeed()`: true
 * means x M wherever a visible surge fits under the 10 deg/s cap, else ONE
 * factor per level - L0 1, L1 0.51, L2 0.28 at 70 per minute, V.note.15
 * at L1 / L2). Three travel channels: arteries ('artery' class: surge in the
 * squeeze, never backward), veins ('vein': steady, toward the heart),
 * coronary ('coronary': surge in the relaxation, F-045; the LAD at L2). Per
 * vertex the tree scales its channel by k (trunks 1, branches 5/8).
 *
 * Pulse light (R-3 default, R-4): at the start of each ventricular squeeze
 * (about 50 ms after the first sound, R-13 S2) a soft envelope (0.7 m long)
 * leaves the aortic root and the pulmonary trunk at 6.2 m/s (F-204: pulse
 * wave velocity under 30 years), head to feet in about 0.2 s, arteries only
 * (the per-vertex weight), lift at most +30 % (UI-152), fading with s.
 *
 * Calm view (AGENTS calm rule; V.9.5): streaks freeze where they are; the
 * pulse envelope fades out over 0.25 s; leaving calm resumes from the frozen
 * state with the next beat.
 *
 *   const flow = createBodyFlow();
 *   flow.setLevel('L0' | 'L1' | 'L2');          // under the level's fade
 *   per frame: flow.update(delta, cardiac.state);
 *   flow.report()   // { level, factor, note15, ... } (note15: show V.note.15)
 */
import { streakSpeed, streakTable } from '../sim/body-u02.js';
import { HEART_FLOW } from './heart-model.js';

const WRAP = 30;

export const BODY_FLOW = Object.freeze({
	pulseSpeed: 6.2,
	pulseDelay: 0.05,
	pulseHalf: 0.35,
	pulseLift: 1,
	pulseFadeS: 0.25,
});

export function createBodyFlow() {
	const table = streakTable();
	const u = HEART_FLOW;
	const st = { level: 'L0', pulseAmp: 0, frozen: false, own: 0 };

	/** The level ('L0' | 'L1' | 'L2'); call under a complete fade. */
	function setLevel(level) {
		if (!table[level]) throw new Error(`body-flow: unknown level "${level}"`);
		st.level = level;
		return report();
	}

	/**
	 * Per frame. `state` = the cardiac driver's state ({ sinceBeat, period,
	 * frozen }); without it the flow runs its own 70 per minute clock.
	 */
	function update(delta, state) {
		const period = state ? state.period : 60 / 70;
		let since;
		if (state) since = state.sinceBeat;
		else {
			st.own = (st.own + delta) % period;
			since = st.own;
		}
		const frozen = !!(state && state.frozen);
		st.frozen = frozen;
		const x = u.uFlowX.value;
		if (!frozen) {
			const L = st.level;
			x.x = (x.x + streakSpeed(table, L, 'artery', since, period) * delta) % WRAP;
			x.y = (x.y + streakSpeed(table, L, 'vein', since, period) * delta) % WRAP;
			x.z = (x.z + streakSpeed(table, L, 'coronary', since, period) * delta) % WRAP;
		}
		const target = frozen ? 0 : BODY_FLOW.pulseLift;
		const step = delta / BODY_FLOW.pulseFadeS;
		st.pulseAmp = target > st.pulseAmp ? Math.min(target, st.pulseAmp + step) : Math.max(target, st.pulseAmp - step);
		const tp = since - BODY_FLOW.pulseDelay;
		const p = u.uPulse.value;
		p.x = tp >= 0 ? tp * BODY_FLOW.pulseSpeed : -9;
		p.y = st.pulseAmp;
		p.z = BODY_FLOW.pulseHalf;
	}

	function report() {
		const T = table[st.level];
		const row = (c) => (T.rows[c] ? { mean: +T.rows[c].mean.toFixed(3), peakDegS: +T.rows[c].peakDegS.toFixed(2), meanDegS: +T.rows[c].meanDegS.toFixed(2) } : null);
		return { level: st.level, M: T.M, factor: T.factor, note15: T.note15, artery: row('artery'), vein: row('vein'), coronary: row('coronary'), frozen: st.frozen };
	}

	return {
		setLevel,
		update,
		/** Streak strength 0..1 (all streaks; calm freezes, it never hides). */
		setStrength(v) {
			u.uFlowX.value.w = v;
		},
		report,
		uniforms: u,
	};
}
