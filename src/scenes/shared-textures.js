/**
 * @file One copy of each wall texture for all worlds (owner:
 * lesson-designer; render review 2026-12-05 section 4, D-016).
 *
 * src/bio's `createWall()` generates its own `Tex_WallPaving` (1024 x 1024
 * RGBA + mips, 5.33 MiB) and `Tex_WallGrain` on every call, from the same
 * seeds, so worlds 1, 2 and 3 held three identical copies. The first wall
 * built keeps its textures; every later wall's material is pointed at
 * them before its first draw, so the later copies are never uploaded.
 * `Tex_WallPavingDisordered` (plaque.js) is built once here for Scenes 2
 * and 3.
 *
 * Interim: the generation time of the later copies stays (CPU at boot);
 * the clean form is a `paving` / `grain` option of `createWall` in
 * src/bio/wall.js (cell-lookdev-artist), after which `shareWallTextures`
 * passes them in instead of swapping.
 */
import { createDisorderedPavingTexture } from '../bio/plaque.js';

let wallTextures = null;
let disordered = null;

/**
 * Makes `wall` (the return of src/bio `createWall`) use the first wall's
 * paving and grain. Returns `wall`, with `wall.textures` the shared pair.
 * @param {{ material: THREE.ShaderMaterial, textures: THREE.Texture[] }} wall
 */
export function shareWallTextures(wall) {
	if (!wallTextures) {
		wallTextures = wall.textures.slice();
		return wall;
	}
	const [paving, grain] = wallTextures;
	const u = wall.material.uniforms;
	const own = wall.textures.slice();
	u.uPave.value = paving;
	u.uGrain.value = grain;
	wall.textures = wallTextures.slice();
	// Never uploaded (no material refers to them any more).
	for (const t of own) if (t !== paving && t !== grain) t.dispose();
	return wall;
}

/** The disordered paving of the worked wall (Scenes 2-3), built once. */
export function sharedDisorderedPaving() {
	if (!disordered) disordered = createDisorderedPavingTexture();
	return disordered;
}
