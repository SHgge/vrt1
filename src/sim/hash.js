/**
 * @file Integer identity hash, the same bits in JavaScript and GLSL
 * (owner: hemodynamics-sim-engineer; S1 G.5).
 *
 * A cell's identity (size, pose, offset in its slot, crease) is a 32-bit
 * mix of (lane, running index of its slot, seed). It is evaluated in the
 * vertex shader for drawing and here for picking and audits, so a picked
 * or audited cell is exactly the one that was drawn. Integer operations
 * only: `Math.imul` and `>>> 0` here, `uint` there.
 */

/** lowbias32 (C. Wellons): good avalanche, three rounds. */
export function hash32(x) {
	x = x >>> 0;
	x ^= x >>> 16;
	x = Math.imul(x, 0x7feb352d) >>> 0;
	x ^= x >>> 15;
	x = Math.imul(x, 0x846ca68b) >>> 0;
	x ^= x >>> 16;
	return x >>> 0;
}

/** Identity of the cell in slot `j` (any integer) of lane `lane`. */
export function cellIdentity(lane, j, seed) {
	return hash32(hash32((lane ^ Math.imul(seed, 0x9e3779b9)) >>> 0) ^ (j >>> 0));
}

/** Sub-hash number `n` of an identity, as a float in [0, 1). */
export function unit(id, n) {
	return (hash32((id ^ Math.imul(n + 1, 0x85ebca6b)) >>> 0) >>> 8) / 16777216;
}

/** The same functions in GLSL ES 3.0 (WebGL2). */
export const HASH_GLSL = /* glsl */ `
uint flowHash32( uint x ) {
	x ^= x >> 16u;
	x *= 0x7feb352du;
	x ^= x >> 15u;
	x *= 0x846ca68bu;
	x ^= x >> 16u;
	return x;
}
uint flowCellIdentity( uint lane, uint j, uint seed ) {
	return flowHash32( flowHash32( lane ^ ( seed * 0x9e3779b9u ) ) ^ j );
}
float flowUnit( uint id, uint n ) {
	return float( flowHash32( id ^ ( ( n + 1u ) * 0x85ebca6bu ) ) >> 8u ) * ( 1.0 / 16777216.0 );
}
`;

/**
 * Small seeded generator for BUILD time only (lane tables). Nothing calls
 * it per frame; run time has no random numbers (S1 G.5).
 */
export function createRng(seed) {
	let s = hash32(seed) || 1;
	return function next() {
		s = (s + 0x6d2b79f5) >>> 0;
		let t = s;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}
