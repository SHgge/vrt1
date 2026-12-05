# tools/blender - assets built by headless Blender scripts

Everything here is a Python script that Blender runs WITHOUT a window and without any add-on, download, texture or
model from elsewhere (D-028). The output is a project-made asset (licence row in `docs/art/ASSETS.md`); anyone can
rebuild it bit for bit from this folder.

## heart.py - the anatomical heart model (experiment E-001, T-007)

```sh
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup \
    -P tools/blender/heart.py -- --out src/assets/models/heart-u01.glb
```

Run it from the repository root. Blender 5.3 (any 4.x / 5.x with numpy should work); about 30 s on an M-class Mac.

| Argument | Default | What |
|---|---|---|
| `--out` | `src/assets/models/heart-u01.glb` | output GLB |
| `--voxel` | `0.0025` | grid step of the distance field (m, at 3x); smaller = finer before decimation, slower |
| `--budget` | `19400` | triangles of `Heart_Geometry` (cap 20,000, ART_BIBLE K.3.8); the body is decimated to fit after the coronary tree and the caps |
| `--seed` | `7` | seed of every noise (fixed: the same seed gives the same file) |
| `--rays` | `40` | ambient-occlusion rays per vertex |
| `--preview` | (off) | dev aid: a Workbench PNG (stand pose, front, left, back), coloured by band, fat and occlusion |

What it does (details in the file's docstring): a numpy signed distance field of smooth-unioned primitives (the
ventricles from the radius function of `src/bio/heart-model.js`, atria and crenated auricles, great vessels with flat
cut ends, groove fat with lobules), surface nets, Blender's Decimate (collapse), a smooth level-set cut for the vessel
band, the right-dominant coronary tree as swept tubes along surface paths, per-vertex ambient occlusion from Blender's
BVH, and a GLB written by the script itself (KHR_mesh_quantization; no exporter add-on, no Draco or meshopt).

Output contract (read by `src/bio/heart-glb.js`, drawn by `Bio_HeartModel`): meshes `Heart_Geometry` and
`Heart_Slice_Geometry` in the heart frame of heart-model.js; attributes POSITION and NORMAL (SHORT normalized),
COLOR_0 (territory weights R LAD beyond the plaque, G circumflex, B right coronary, A atria), `_ABAND` (band code,
occlusion, fat share, scar weight as bytes); scene extras `plaque`, `plaqueN`, `stats`, `seed`.

Since E-002 (2026-12-05) heart.py carries the bio E-001 fixes (F1 great vessels authored upright in the stand's display
frame, F2 narrower LAD territory, F4 fat share from the fat geometry only with broad RV lobules, F5 LAD wrapping the apex
into the posterior groove), the thicker lobulated fat and sunk arteries of D-030 / R12: running it no longer reproduces
the committed E-001 file `heart-u01.glb` (that file stays as the E-001 artefact until the owner decides).

Rules: never open the GUI to edit the result by hand (the script is the source); never import a downloaded model,
texture or HDRI; keep the triangle cap; rebuild and re-shoot `?dev=u01-heart-ab` after any change.

## heart_bake.py - the baked heart (experiment E-002, T-007, D-029, D-030)

```sh
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup \
    -P tools/blender/heart_bake.py -- --out src/assets/models/heart-e002 \
    [--alt <scratch prefix for 1024^2 copies>]
```

Imports `heart.py` as a module (its own arguments are read only when it is the script Blender runs) and builds:

1. the low-poly heart of `heart.py build()` (`--budget` 12,000 triangles, coronary tubes thinned by `--radial` 0.75);
   positions quantized exactly as the GLB stores them; UVs: the body by Smart UV Project on a smoothed copy, every
   coronary tube as one strip, every cap by a planar projection, islands scaled to their 3D area and packed;
   vertices split at the seams; runtime normals (welded by quantized position, area weighted - the algorithm of
   `src/bio/heart-glb.js` `weldedNormals()`);
2. the high-poly: the same signed distance field on a `--hivoxel` 2 mm grid, surface nets, Catmull-Clark
   (`--level` 2, about 5 M triangles), displaced along the normal by procedural detail (lobulated fat domes and
   creases, fat banks against the coronaries, wrinkles at the atrioventricular groove, crenated auricles, wrinkled
   atria, faint myocardial relief, adventitial streaks), coronary tubes swept at 20 sides, cardiac veins in dark plum
   (`--veins` 1; never blue, F-010), recessed caps with a wall annulus; per-vertex albedo and wet film strength;
3. Cycles bakes at `--bake` 2048^2, selected to active: OBJECT-space normal, AO (96 samples, 4 cm), albedo and wet
   mask (emission of colour attributes); box-filtered down to `--size` 512^2;
4. writes `<out>.glb` (no NORMAL; POSITION, TEXCOORD_0, COLOR_0, `_ABAND`; KHR_mesh_quantization),
   `<out>-a.webp` (sRGB albedo + AO in alpha) and `<out>-n.webp` (object normal * 0.5 + 0.5 + wet mask in alpha).

Takes several minutes (the 2048^2 AO bake dominates). Rules as for heart.py: never edit the result by hand, nothing
downloaded, rebuild and re-shoot `?dev=u01-heart-e002` after any change.
