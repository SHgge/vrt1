# E-002 Baked heart: high-poly sculpt baked to maps on the low-poly   Status: desktop done, waits on bio, render and the owner

Owner: cell-lookdev-artist   Source: D-029 (owner), D-030 (R12 defaults), R12 Q2-Q4, bio E-001 review (F1-F9)   Backlog: T-007   Date: 2026-12-05

## Hypothesis

A procedural high-poly heart (millions of triangles: lobulated fat, fat banks over the coronaries, veins, crenated
auricles, wrinkles, vessel walls), built by a headless Blender script from the same signed distance field as E-001 and
BAKED to two maps on a <= 20 k-triangle low-poly, drawn by the same `Bio_HeartModel` program with uniform-gated texture
uniforms and a two-lobe wet specular, reads as real tissue (R12 top-10 gaps 1-5, 8-10) where E-001 read as clay, at a
cost of 0 new programs, 0 extra draws, 2 small textures and a GLB without stored normals.

## Change

- New: `tools/blender/heart_bake.py` (imports `heart.py`), `src/assets/models/heart-e002.glb`, `heart-e002-a.webp`,
  `heart-e002-n.webp` (generated), `src/dev/scene-u01-heart-e002.js` (`?dev=u01-heart-e002`: procedural, E-001, E-002 in
  the model room; sheets with three columns).
- Edited (mine): `tools/blender/heart.py` (bio fixes, D-030 fat, `build()` refactor, import guard), `tools/blender/README.md`,
  `src/bio/heart-model.js`, `src/bio/heart-glb.js`, `docs/art/ASSETS.md` (three rows).
- The lesson still draws the PROCEDURAL heart (`src/scenes/u01-room.js` imports `createHeartModels`); it receives the bio
  fixes F1, F2, F3, F5 (shared code) and the same program, whose texture path is off (`uMapOn` 0). Nothing in the lesson
  loads the E-002 files.

How E-002 is built (`heart_bake.py`, all deterministic):
1. Low-poly from `heart.py build()`: 11,998 triangles (body 8,012 after the vessel-band cut, coronary tubes 3,420 with
   0.75 x the E-001 sides, caps 552), positions quantized exactly as the GLB stores them. UVs: body by Smart UV Project on
   a Laplacian-smoothed copy (few large islands), every coronary tube as one strip, every cap by a planar projection;
   islands scaled to their 3D area and packed (margin 12 px at 1024); 8,695 vertices after the seam split (6,830 before).
   Runtime normals: welded by identical quantized position, area weighted - the same code as `heart-glb.js`
   `weldedNormals()`, set as custom normals on the bake target, so map and runtime agree.
2. High-poly: the same field on a 2 mm grid (11.4 M samples), surface nets (156 k quads), Catmull-Clark x2, then
   displacement along the normal: fat lobules as Worley domes with creases (13 mm and 6 mm cells on top of the 24 mm
   lobules already in the field), fat banks that rise against every coronary (KD-tree to the centrelines; the top of the
   tube stays free, bio F4 (d)), wrinkles parallel to the AV groove, wrinkled atria, crenated / pectinate auricles, faint
   myocardial relief, faint adventitial streaks; coronary tubes swept at 20 sides; cardiac veins (great cardiac vein,
   coronary sinus, middle and small cardiac veins, two anterior cardiac veins, a left marginal vein), dark plum, flattened;
   recessed caps with a wall annulus. 5,069,240 triangles. Per-vertex albedo from R12 Q2.1 colours (muscle mottling +/- 5 %,
   darker purpler atria and auricles, per-lobule fat hue, darker septa, orange-pink thin fat, a faint capillary web,
   cream-pink adventitia, desaturated arteries).
3. Cycles CPU bakes at 2048^2, selected to active (extrusion 6 mm, max ray 14 mm): OBJECT-space normal (4 samples),
   albedo (emission, 4), AO (96 samples, 4 cm; the low-poly sinks 7 mm during this bake), and the low-poly's own
   vertex occlusion (emission). Box-filtered to 512^2: albedo x fine cavity (high-poly AO over the vertex occlusion that
   the program applies itself, so nothing is occluded twice; R12 Q4.6) in sRGB; the normal averaged and NOT renormalised
   (its length is the Toksvig input).
4. Files: two RGB lossy WebP (q 80; no alpha plane, which as lossless WebP alpha doubled each file) and the GLB:
   POSITION (SHORT x3) with the band word in the otherwise-padding 4th short (`_BAND16`: code, vertex occlusion, scar),
   TEXCOORD_0 (UNSIGNED_SHORT, glTF v-down), COLOR_0 (territory, UNSIGNED_BYTE); no NORMAL; extras: maps, LAD
   centreline (spot rule F3), body box (F6), locator.

Shader (`Bio_HeartModel`, one program for every heart, gate `uMapOn`, never a define):
- `uMapA` (sRGB albedo, x `uMapLit` = 1 / lamp reference as `litFrom()`), `uMapN` (object normal), both sampled in
  uniform control flow; the object normal is turned by the beat's twist and the model matrix (three varyings, built in
  the vertex shader from the same `ct` / `st` as the vertex normals).
- Per-channel wrap: muscle (0.5, 0.25, 0.2), fat (0.4, 0.35, 0.25), fat told from muscle by the albedo's G/R (R12 Q4.4).
- Wet film lobe (R12 Q4.3): GGX, Kelemen visibility, Schlick F0 0.02; roughness 0.22 .. 0.11 from a per-band wet
  strength (fat 1.0, muscle 0.82, atria 0.72, arteries 0.85, great vessels 0.7 below the pericardial reflection and 0.32
  above, caps 0); widened by geometric specular AA (variance 0.15, threshold 0.2, from `dFdx/dFdy` of the mapped normal)
  and by Toksvig from the mip-shortened normal; base satin lobe unchanged; film Fresnel takes energy from the base.
- `uArteryPaint` (0 natural desaturated red .. 1 Coronary Paint) for steps that ask the student to find the arteries
  (`setArteryPaint(v)` on both APIs). States unchanged: beat, LAD stop, overlay and hatching, spots, scar, locator,
  cut + dithered dissolve (sheets 2-4 below).

Bio E-001 fixes applied: F1 (great vessels authored in the stand's display frame and turned by the inverse 42-degree
tilt; SVC, IVC, arch branches upright; descending aorta down behind the LA; PT rising up and back, dividing well below
the arch top; pulmonary veins horizontal; the left auricle moved 1-2 cm lower, further left and back so the PT clears
it) in heart.py AND heart-model.js; F2 `territory()` in both; F3 spot rule in a shared `seedHeartSpots()` (theta >= 36,
>= 1.5 cm from the LAD; candidates now also triangle centres, snapped onto the hatch line, spacing 4.5 cm, so each heart
gets 2 spots); F4 fat share from the fat geometry only, broad RV lobules joined to the groove fat, no islands, no jitter;
F5 LAD tail across the apex and up the posterior groove (both files); F6 body box (below); F9 scar patch checked
(sheet 3: apex and front of the left border). Optional auricle blotches: no blotch colour; the auricle is darker by
albedo and occlusion only.

## Method

- Views (desktop, `bash tools/shot.sh dev=u01-heart-e002 ...`): `look=seat`, `look=pair` (E-001 left, E-002 right),
  `look=pair left=proc`, `look=R` (close, fov 16 from E) with the 512^2 maps and with the 1024^2 copies swapped in,
  `look=sheet sheet=1..4` (columns procedural / E-001 / E-002), `look=pair heart=blocked overlay=1 locator=1`; emulated
  XR `xr dev=u01-heart-e002` with and without the blocked overlay.
- Bytes: `npm run build:prod` in a fresh worktree of HEAD bec0e05, before and after copying this set; headset-path sum
  by the rule of `tools/perf.sh --prod` (every file but maps, off-path chunks and generic-trigger models).
- Decided before looking: better = fat masses, wet highlights broken by relief, buried arteries and darker veins read
  as tissue at the close view and the sheet, no cadaver / plastic look; worse = any state broken, a seam or bake error
  visible, more than 20 k triangles, a new program or draw.

## Before

E-001 (`docs/research/experiments/E-001-blender-heart.md`, evidence `docs/research/evidence/E-001/`): 19,362 triangles,
10,697 vertices, GLB 390,448 B with stored normals, 0 textures; reads as smooth clay (R12 Q3), thin cream fat strips.

## After

| Metric | E-002 | E-001 |
|---|---|---|
| Triangles `Heart_Geometry` / slice | 11,998 / 720 | 19,362 / 720 |
| Vertices (after UV seams) | 8,695 (6,830 before the split) | 10,697 |
| High-poly baked from | 5,069,240 triangles | - |
| Programs | `Bio_HeartModel` only (`programs.heart` = 1 with all three hearts on screen) | same |
| Draws per heart | 1 (+1 while the cut slice shows) | same |
| Textures | 2 x 512^2 RGBA8 with mips = 2 x 1.33 = 2.67 MiB on the GPU (1024^2 would be 10.67 MiB) | 0 |
| GPU geometry (Float32 after decode) | about 0.48 MiB (48 B x 8,695 + 72 kB index) | about 0.59 MiB |
| GLB | 223,956 B (no normals; 16 B per vertex) | 390,448 B |
| Maps | albedo 48,696 B + normal 69,086 B (WebP q 80, 512^2); 1024^2 copies 162,192 + 220,024 B (scratch only) | - |
| GLB + maps | 341,738 B | 390,448 B |
| Load JS | heart-glb.js decode + welded normals (one pass over 8.7 k vertices, 12 k triangles) | - |
| Bake time | 103-112 s on the Mac (2048^2; AO 22 s) | 17.8 s |
| Determinism | two runs: identical SHA-256 for all three files (GLB `e60f9dc0...c815`, albedo `60b37e5d...ed4e`, normal `b8a19caf...c2`) | same |
| Body box without vessel stubs (F6) | 0.301 x 0.351 x 0.242 m at 3x = 10.0 x 11.7 x 8.1 cm true (x across, y apex to atrial roof, z front-back; fat included) | - |

Shader cost (estimate, arithmetic): + 2 texture fetches (also on the procedural heart, from the 1 x 1 empty texture),
about 45 ALU (object-normal turn, per-channel wrap, GGX film with AA and Toksvig), 6 derivative instructions; 3 more
vec3 varyings (11 of 15 vec4 slots). At the seat a heart covers about 22 k fragments per eye (R12 Q4.5): about 90 k
fragments per frame for both hearts and eyes. Headset frame time: not measured (device check).

Bytes, production build (fresh worktree, HEAD bec0e05, which already holds Wave B2 and the font subset):

| Build | Headset path (perf.sh rule) | Against 2,000,000 B |
|---|---|---|
| HEAD as committed (with the E-001 GLB 390,448 B in `src/assets`) | 2,314,639 B | over by 314,639 B |
| HEAD without the E-001 GLB (procedural only) | 1,924,191 B | 75,809 B left |
| HEAD + this set, both GLBs | 2,661,768 B | over by 661,768 B |
| HEAD + this set, E-001 GLB removed | 2,271,320 B | over by 271,320 B |

The set itself adds 341,738 B of assets and 5,391 B of student JS (`boot-room` 163,240 -> 168,591 B; main +40 B; the
new dev chunk is off the path). E.1 binds since Wave B2, not because of E-002: even the procedural build has only 75.8 kB
left. D-030: quest-render-engineer proposes the smallest change, the owner decides; the limit is not raised here.

Captures (published, 960 px JPEG): `docs/research/evidence/E-002/`

| View | File |
|---|---|
| Seat, desktop (E-001 left, E-002 right) | `seat.jpg` |
| Pair (fov 30): E-001 / E-002 | `pair-e001-e002.jpg` |
| Pair: procedural / E-002 | `pair-proc-e002.jpg` |
| Close-up E-002, 512^2 maps (shipped) | `close-e002-512.jpg` |
| Close-up E-002, 1024^2 maps | `close-e002-1024.jpg` |
| Sheet 1: front, left (columns procedural / E-001 / E-002) | `sheet1-front-left.jpg` |
| Sheet 2: back, blocked + overlay + locator | `sheet2-back-blocked.jpg` |
| Sheet 3: spots, months later + stipple | `sheet3-spots-scar.jpg` |
| Sheet 4: cut at rest, cut months later | `sheet4-cut.jpg` |
| Pair, blocked + overlay + locator | `pair-blocked-overlay-locator.jpg` |
| Emulated XR, rest / blocked + overlay + locator | `xr-rest.jpg`, `xr-blocked-overlay-locator.jpg` |

All captures OK, 0 console errors, 0 network messages (the XR pair logs the known IWER warning "Could not find
menu_pressed_min in the model", not ours).

## Desktop verdict (agent)

At the close view, the pair view and on the sheets the E-002 heart now reads as real tissue, not clay: thick, lobulated,
saturated-yellow fat with creases fills the AV and IV grooves and lies in broad lobules on the RV; the wet film breaks
into many small highlights over the lobules; the arteries are sunk in the fat with fat ridges on both flanks and a
contact shadow; the right auricle is darker and crenated; the great vessels are cream-pink with a wall annulus at the
caps. Against E-001 and the procedural heart (same room, same light, same program) it is clearly the most real of the
three. Every state still draws (sheets 2-4: the narrower F2 hatch starts below the ring and stays off D1 and the RV,
2 spots on the LV front right of the LAD, the scar stipple at the apex, cut face with LV ring and RV crescent).

Honest limits:
1. At the seat (heart about 100-150 px) the gain is mainly colour masses (yellow fat against red muscle); the relief
   and the film highlights need the device to judge, and they may twinkle on the beat (device check).
2. 512^2 against 1024^2: no difference at the seat; at the fov-16 close-up 1024^2 is visibly crisper (auricle crenation,
   lobule edges). D-030's default (ship 512^2) holds unless the owner judges the lean-in view.
3. Colours are R12's targets. Calibration (D-030): R-A1 (CC0, 960 px thumbnail, scratch folder only, never in the
   repository) sampled at 10 fat patches, 7 x 7 px each: mean `#D39D4F` (range `#C08538` .. `#D7B96A`); its muscle
   windows `#99644C` are post-mortem mauve-brown and its arteries `#D39457` lie under fat (not taken). Our fat base
   `#E2BF6E` (gold `#D9B25E`, cream `#EBCB7E`) sits inside R12's range and is lighter and less orange than R-A1, whose
   camera white balance is warm and unknown. Proposed (not applied, needs a rebake): base `#DDB463`, gold `#D2A250`
   (B/R 0.17 in linear light), if the owner wants the fat closer to R-A1. R-B2 / R-B3 (CC BY-NC) were not sampled.
4. The silhouette changes of R12 item 5 (flat diaphragmatic surface, sharp acute margin, triangular right auricle,
   hooked left auricle) are NOT made: they touch the shared radius function, the slice constants and the territory map;
   noted for bio.
5. The fat at the AV ring and the LAD strip is a modelled amount (D-030 (1) "typical adult"); bio rules on it, and on
   the veins (D-030 (3)), which E-001 omitted under X-28.
6. Faint UV seams may show at grazing angles where islands meet (none seen in the captures); many small islands on the
   vessel roots.
7. The E-001 GLB in `src/assets` no longer matches `heart.py` (bio fixes and D-030 changed the anatomy); it stays as the
   E-001 artefact until the owner decides.

## Device check (owner)

Queue row: to be added by the main session (DC-xxx).

- URL: `https://<Mac LAN IP>:8081/?dev=u01-heart-e002` (E-001 left, E-002 right; `left=proc` for the procedural heart;
  `beat=1` to beat at 70/min).
- Look at: do the wet highlights on the fat twinkle or crawl while the hearts beat? Does the fat read as fat (not as
  deposits) from the seat? Is the 512^2 map soft when leaning in? Frame time with both hearts textured.

## Verdict + decision

Agent verdict: ADOPT E-002 as the heart look for the lesson, after (a) bio's review of the fat amount, the veins, the F1
vessel layout and the arteries' natural colour with `uArteryPaint` for find-the-artery steps, (b) render's ruling on
E.1 (the headset path is over the limit with or without E-002 since Wave B2), and (c) the device check above. If
adopted, the scene owner swaps `createHeartModels()` for `createHeartModelsGLB(HEART_E002_URL)` (async, same API) in
`u01-room.js`, and `heart-u01.glb` leaves `src/assets` (owner's OK needed to delete it).

Decision: the owner / main session (not yet made).
