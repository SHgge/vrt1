/**
 * @file The emergency number: ONE changeable string (owner: lesson-designer;
 * SCENES "Conventions" rule 12, SCRIPT ruling R-6, FACTS F-138, GLOSSARY
 * G-152).
 *
 * No panel, picture, sound or worksheet line holds the digits except
 * through this constant: every SCRIPT row with `{EMERGENCY_NUMBER}`
 * (S3-06.ans.1, S3-90.pan.1, S5-02.ans.1, S5-02.fbr.1) is filled from it
 * by `emergencyValues()`. Today it is "103" (FACTS F-138, read 2026-12-03;
 * the move to the single number 112 is decided but not in service). It is
 * checked again in the week before every release, and every layout that
 * shows it must also fit "112" (`EMERGENCY_FIT_ALTERNATIVES`; the dev page
 * preview `?dev=pages` measures both).
 */

export const EMERGENCY_NUMBER = '103';

/** The numbers every layout that shows the call must fit (rule 12). */
export const EMERGENCY_FIT_ALTERNATIVES = Object.freeze(['103', '112']);

/** The values object for `fill()`: { EMERGENCY_NUMBER }. */
export function emergencyValues(number = EMERGENCY_NUMBER) {
	return { EMERGENCY_NUMBER: number };
}
