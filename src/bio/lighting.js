/**
 * @file The declared light of the artery scenes (owner: cell-lookdev-artist).
 *
 * ART_BIBLE B.1 / B.2: one lamp carried by the cockpit (a directional
 * light from above and behind the student's right shoulder, pointing
 * forward and about 25 degrees down), one hemisphere fill (ground = the
 * pale wall, sky = the dim red stream), no shadows, no environment map.
 * The hand-written bio materials evaluate this rig themselves (no loop over
 * scene lights, R3 Q5 route 2), from the SHARED uniform objects below: one
 * object per uniform, referenced by every bio material, so a value set
 * here reaches every program without a recompile.
 *
 * The stock materials (cockpit) use the scene's one DirectionalLight and
 * one HemisphereLight (PB C row 16), owned by src/render; `lampDirection()`
 * gives the same direction for them.
 */
import * as THREE from 'three';

import { PALETTE, linearColor } from './palette.js';

/** Direction the lamp light TRAVELS in the seat frame (seat forward = -Z,
 *  right = +X): forward, about 25 degrees down, a little to the left
 *  because it comes from over the right shoulder (ART B.2; hyp.). */
const LAMP_TRAVEL = new THREE.Vector3(
	-0.28,
	-Math.sin((25 * Math.PI) / 180),
	-0.9,
).normalize();

/** Look-dev intensities (hyp.; L-3, L-12 decide). */
const LAMP_INTENSITY = 1.1;
const GROUND_FILL = 0.34;
const SKY_FILL = 0.3;

/**
 * Uniforms shared by reference between every bio material.
 * uLampDir      unit vector TOWARDS the lamp, world space
 * uLampColor    Lamp White x intensity, linear
 * uGroundColor  wall bounce (Wall Milk), linear, already scaled
 * uSkyColor     stream glow (Blood Haze), linear, already scaled
 * uUpDir        wall normal at the seat (the hemisphere's "up")
 * uHeadPos      live head position, world (near dissolve, UI-07); the
 *               owner of the frame loop sets it once per frame
 */
export const BIO_SHARED = {
	uLampDir: { value: LAMP_TRAVEL.clone().negate() },
	uLampColor: {
		value: linearColor(PALETTE.lampWhite).multiplyScalar(LAMP_INTENSITY),
	},
	uGroundColor: {
		value: linearColor(PALETTE.wallMilk).multiplyScalar(GROUND_FILL),
	},
	uSkyColor: {
		value: linearColor(PALETTE.bloodHaze).multiplyScalar(SKY_FILL),
	},
	uUpDir: { value: new THREE.Vector3(0, 1, 0) },
	uHeadPos: { value: new THREE.Vector3(0, 1.2, 0) },
};

/** The direction the lamp light travels (for a stock DirectionalLight:
 *  place it at `-lampDirection() * d` looking at the origin). */
export function lampDirection(target = new THREE.Vector3()) {
	return target.copy(LAMP_TRAVEL);
}

/** GLSL declarations of the shared rig (every bio fragment shader). */
export const BIO_LIGHT_PARS = /* glsl */ `
uniform vec3 uLampDir;
uniform vec3 uLampColor;
uniform vec3 uGroundColor;
uniform vec3 uSkyColor;
uniform vec3 uUpDir;
`;
