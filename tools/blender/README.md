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

Rules: never open the GUI to edit the result by hand (the script is the source); never import a downloaded model,
texture or HDRI; keep the triangle cap; rebuild and re-shoot `?dev=u01-heart-ab` after any change.
