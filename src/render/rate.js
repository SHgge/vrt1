/**
 * @file XR frame-rate request (owner: quest-render-engineer).
 *
 * docs/agent/PERF_BUDGET.md B.3 and part C row 22: 90 Hz is requested once
 * after the session starts (it is the Quest Browser's default already; the
 * request protects against a browser change). 72 Hz only by rule B.3 at
 * boot, or as the governor's last step under a cover, once per session
 * (F step 6). The result is kept for the read-outs.
 */

export const RATE_GOAL = 90;
export const RATE_FLOOR = 72;

const result = {
	requested: null,
	granted: null,
	outcome: 'no session yet',
	supported: null,
};

/**
 * @param {XRSession} session
 * @param {number} hz
 * @returns {Promise<boolean>} whether the session now runs at `hz`
 */
export function requestFrameRate(session, hz) {
	result.requested = hz;
	result.supported = session.supportedFrameRates
		? Array.from(session.supportedFrameRates)
		: null;
	if (typeof session.updateTargetFrameRate !== 'function') {
		result.outcome =
			'updateTargetFrameRate is not offered: the rate is the session default';
		result.granted = session.frameRate || null;
		return Promise.resolve(false);
	}
	if (result.supported && result.supported.indexOf(hz) === -1) {
		result.outcome = `${hz} Hz is not offered`;
		result.granted = session.frameRate || null;
		return Promise.resolve(false);
	}
	return session.updateTargetFrameRate(hz).then(
		() => {
			result.granted = session.frameRate || hz;
			result.outcome = 'granted';
			return true;
		},
		(err) => {
			result.granted = session.frameRate || null;
			result.outcome = `refused: ${err && err.message ? err.message : err}`;
			return false;
		},
	);
}

/** @returns {object} the last request and its outcome (read-outs) */
export function frameRateResult() {
	return { ...result };
}

/** Frame period in ms of a session (1000 / 90 when the rate is unknown). */
export function periodOf(session) {
	const hz = session && session.frameRate;
	return 1000 / (typeof hz === 'number' && hz > 0 ? hz : RATE_GOAL);
}
