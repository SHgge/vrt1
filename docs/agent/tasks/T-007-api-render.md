# T-007 Wave B1: render API note (quest-render-engineer)

Written 2026-12-05 by quest-render-engineer (Wave B1, D-026). Plan: `docs/reviews/render-2026-12-05-U01-budget.md`
(sections 1-10) and its addendum B1 (rulings on ART K.9, barrel-lens draw rules, measurements). Nothing here was
measured on the headset.

## 1. What landed (render-owned files only; not committed by this agent)

| File | What |
|---|---|
| `webpack.config.cjs` | (a) `boot-shared`: a module carried by two or more `boot-*` chunks lives once, in the boot chunk `boot-shared` (splitChunks restricted to boot chunks; dev and emulator chunks keep their copies). (b) The shell table `src/bio/shell-table.json` is PACKED at build time (16-bit integers, base64) into a tiny decoding ES module with the same object shape; the JSON stays the one source. |
| `src/render/budget.js`, `docs/agent/PERF_BUDGET.md` D.5 | The ten D.6 rows (`R-room` ... `R-calm`) are in the machine block and its mirror. |
| `src/render/environment.js` (new) | World environments `room` / `inside`: fog colour / near / far, clear colour, foveation kind, cross-fade colour. |
| `src/render/fog.js` | `addFogUniforms(uniforms)` and `FOG_VERTEX_FROM_WORLD` for hand-written ShaderMaterials (C4, the hearts). |
| `src/render/warmup.js` | `registerWarmWait(promise, label)`: async boot work (atlas painting after a JPEG decode) the next warm pass awaits. |
| `src/render/renderer.js` | binds the environment module to the renderer (held changes in a session). |

## 2. API

### 2.1 `src/render/environment.js`

```js
import { ENVIRONMENTS, GLASS_CALM, ROOM_FOG, applyEnvironment, getEnvironment } from '../render/environment.js';
applyEnvironment(scene, 'room');   // or 'inside'; -> 'applied' | 'held' | null
```

- `ENVIRONMENTS.room` = fog `#2C2A2E` near 60 / far 120 (ART K.1.3), background Glass Calm, foveation `still`
  (0), cross-fade colour Glass Calm. `ENVIRONMENTS.inside` = `HAZE` near / far / far colour, foveation `artery`
  (0.5), cross-fade colour Glass Calm (fades that stay inside keep fade.js's Blood Haze).
- Before a session, or while the view is covered, it writes at once. In a running session with the view not yet
  covered it HOLDS the change and writes it in the frame the view becomes covered (`onViewCovered`, before that frame
  renders). So it is safe to call from a world fade's swap callback: src/core/fade.js runs the swap in the first
  complete frame, just before its sinks call `setViewCovered(true)`.
- No allocation. It never touches lights, exposure or tone mapping (section 3 rule R-L).

### 2.2 `src/render/fog.js` (for hand-written ShaderMaterials)

```js
import { FOG_VERTEX_FROM_WORLD, addFogUniforms } from '../render/fog.js';
const uniforms = addFogUniforms({ uOpen: shared.uOpen, ... });  // same object, fog uniforms added; shared refs stay shared
new THREE.ShaderMaterial({ name, uniforms, vertexShader, fragmentShader, fog: true, ... });
```

Shader lines: vertex pars `#include <fog_pars_vertex>`; vertex end `${FOG_VERTEX_FROM_WORLD}` (shader has
`vec4 w = modelMatrix * ...`) or `#include <fog_vertex>` (shader has `vec4 mvPosition`); fragment pars
`#include <fog_pars_fragment>`; fragment after `#include <colorspace_fragment>`: `#include <fog_fragment>`.
Build materials after `createRenderer` (the fog patch must be installed; an error is logged otherwise).

### 2.3 `src/render/warmup.js`

```js
import { registerWarmObjects, registerWarmWait } from '../render/warmup.js';
registerWarmObjects(roomRoot);                       // in the boot chunk, before warmUp
registerWarmWait(paintAtlasesAfterLogoDecode(), 'Room_Atlas');  // promise; awaited by the next warm pass (<= 15 s)
```

### 2.4 Budget ids (perf presets of Wave B2 / C use exactly these)

`R-room`, `R-effort`, `R-scar`, `R-true`, `R-lens`, `M-narrow` (lens closed), `M-clot-lens`, `M-stent`, `R5-build`,
`R-calm` (lens closed, cells hidden). Values: PERF_BUDGET D.6 = D.5.

### 2.5 Build

- Boot chunks: name them `boot-room`, `boot-scene2` ... `boot-scene5` (`/* webpackChunkName: "boot-room" */`). Modules
  shared by two boot chunks go to `boot-shared` automatically; never name a chunk `boot-shared` yourself.
- The shell table: nothing to do. If `src/bio/shell-layout.js` writes a new table, a coordinate beyond +/-1.125 m
  fails the build with a message (`SHELL_POS_RANGE` in webpack.config.cjs). The dev server reads the JSON when it
  resolves the module: restart it after regenerating the table.
- The school logo: load it with `new URL('../assets/brand/octolearn-london-school.jpeg', import.meta.url)` (webpack
  emits it, fetched before the VR button). The CopyPlugin also copies `src/assets/` whole, so today the JPEG is ALREADY
  on the headset path (39,441 B) whether used or not; once the import form is in, render drops `brand/` from the copy
  (one line, webpack.config.cjs) so the file ships once.

## 3. Rules for Wave B (render gate; Wave C fails a breach)

- R-L Lights: the two stock lights (hemisphere + key) are ONE rig for the whole lesson. Set them to the room values
  ONCE at boot, before the warm-up (art's `applyRoomStockLights(key, hemi)`), and NEVER at a world swap: they light the
  cockpit, and the cockpit must not change in view (ART K.1.8, UI-08). `BIO_SHARED` (art's `setBioLightPreset`) DOES
  switch, in the covered frame, together with `applyEnvironment`. `renderer.toneMappingExposure` never changes at run
  time (it shades the cockpit too). Consequence for art: inside Scenes 1-3 the cockpit and plain std parts are lit by
  the room daylight rig: one cockpit sheet (Scene 1 and the room) before B2 closes.
- R-K No new program key on a resident material after it is built: never toggle `fog`, `transparent`,
  `alphaToCoverage`, `side`, a map slot, `vertexColors`, defines, or add `instanceColor` to a mesh that had none. No
  material swaps (no `userData.warmMaterials`) on `Room_*`, `Model_*`, `Heart_*`, `Lens_*`: states are uniforms or
  visibility.
- R-F Every world material of the room, the cutaway, the hearts and the lens: `fog: true`, fog amount 1. Rest-frame
  (cockpit) kit pieces: amount 0. UI plates: `fog: false`.
- R-W Every Update 01 root is registered with `registerWarmObjects` in its boot chunk before `warmUp`; every texture
  painted asynchronously is behind a `registerWarmWait` promise. No texture `needsUpdate` after the warm-up except UI
  panels through the upload gate (E.5).
- R-C No clipping planes (`numClippingPlanes` is in the key), no render target, no stencil (D-021, D-026).

## 4. Requests to other owners (exact code; render does not edit these files)

### 4.1 cell-lookdev-artist (src/bio)

C4, fog on the Scene 4 / cutaway tools and the angiogram (the model itself is already fogged in the new
`src/bio/model-material.js`, seen mid-edit):

1. `src/bio/treatment.js` imports: `import { FOG_VERTEX_FROM_WORLD, addFogUniforms } from '../render/fog.js';`
2. `TOOL_VERTEX`: after `#include <common>` add `#include <fog_pars_vertex>`; after
   `gl_Position = projectionMatrix * viewMatrix * w;` add `${FOG_VERTEX_FROM_WORLD}`.
3. `TOOL_FRAGMENT`: after `#include <dithering_pars_fragment>` add `#include <fog_pars_fragment>`; between
   `#include <colorspace_fragment>` and `#include <dithering_fragment>` add `#include <fog_fragment>`.
4. `toolMaterial()`: `const uniforms = addFogUniforms({ ...existing entries... });` (Object.assign on the SAME object:
   `uOpen`, `uPath`, `uPathOpen` stay shared) and `fog: true` in the ShaderMaterial options. Delete the comment
   "tools are not fogged".
5. `ANGIO_VERTEX` becomes:
   ```glsl
   #include <fog_pars_vertex>
   varying vec2 vUv;
   void main() {
   	vUv = uv;
   	vec4 mvPosition = modelViewMatrix * vec4( position, 1.0 );
   	gl_Position = projectionMatrix * mvPosition;
   	#include <fog_vertex>
   }
   ```
   `ANGIO_FRAGMENT`: first line `#include <fog_pars_fragment>`; after `#include <colorspace_fragment>` add
   `#include <fog_fragment>`. `createAngioPicture`: `uniforms: addFogUniforms({ ...existing... })`, `fog: true`
   (keep `toneMapped: false`). At 1.75 m in fog near 60 the picture is unchanged; the world fade and calm glass now
   reach it.
6. The legacy 100x model (mode 0 of `Bio_TreatmentModel`) must also be built with fog (it is, in model-material.js).
   Programs after C4: the tool keys and the angio key change, their count does not; `Scene4_ExhibitGlass` goes when
   the lesson-designer removes it (4.2): 39 - 1 + `Bio_HeartModel` 1 = 39 of 40.

Room and exhibits:

7. Logo and atlases: decode the JPEG with `await img.decode()` (or `createImageBitmap`) and paint both atlases in one
   async function; pass its promise to `registerWarmWait(promise, 'Room_Atlas')` when the room is built. Set
   `texture.needsUpdate` once, before the warm-up; never again.
8. `applyRoomStockLights` is called ONCE at boot (rule R-L), not in the swap frame. `ROOM_LIGHT.fog`, `.fadeColor` and
   `.background` duplicate `ENVIRONMENTS.room` (src/render/environment.js is what gets applied): delete them, or keep
   them equal (60 / 120 / `0x2c2a2e`).
9. Lens cells: build the lens's own cell materials with `createCellMaterial({ ..., redden: [1.42, 1.52, 0.5] })` and
   set `uReddenColor` to Blood Haze on them (the per-instance depth tint of K.4.2 item 2, by existing uniforms: 0
   programs). NEVER `material.clone()` a bio material: `UniformsUtils.clone` copies the shared `BIO_SHARED` vectors,
   so the clone stops following the light and head values.
10. `Bio_HeartModel`: `fog: true` via `addFogUniforms`; opaque, `transparent: false`, no `alphaToCoverage`; the cut
    form's 0.3 s change is the dithered dissolve (uniform threshold against an object-space hash, `discard`, always
    compiled, gated by the uniform); the locator ring and the 2-4 fragment spots are drawn in its fragment shader
    (section B1.2 of the review addendum). One geometry for both hearts, two material instances, one shared phase
    uniform object.
11. «Бодит цус»: whichever program draws it (a band code of the model program, as `CUT_CODE.fluid` suggests, or the
    `Bio_Tissue_mound` key with `uColA = uColB`, `uBump 0`, `uSpec 0`), zero texture contrast is set by uniforms, never
    by a sub-pixel `uTexScale`.

### 4.2 lesson-designer (src/scenes, src/ui, src/index.js)

C4 in `src/scenes/world4.js` (same integration as 4.1 items 1-5, never before them: without the tool / angio fog the
world fade would not reach Scene 4):

1. Delete `createExhibitGlass()` (the function and its comment), `const glass = createExhibitGlass(); root.add(glass);`,
   and in `update` the two lines `const u = WORLD_MIX_UNIFORMS;` and
   `glass.visible = u.uWorldFade.value > 0.001 || u.uCalmGlass.value > 0.001;`. Remove the `WORLD_MIX_UNIFORMS` import
   if nothing else uses it, and the header paragraph "Glass: ...".
2. The angio overlay (`Device_AngioOverlay`, unfogged UI) hides in the first frame of any world fade, like a callout:
   in `update`, `overlay.mesh.visible = <the scene's own wish> && !isWorldFadeRunning();`
   (`import { isWorldFadeRunning } from '../core/fade.js'`).
3. Expected after 1-2: Scene 4 `blended_fullview_layers` 0 (perf `transparentFullView` empty), programs resident 38
   before `Bio_HeartModel`, 39 with it.

Room composition (B2):

4. Room <-> inside environment, in the room transit's `onEnvironment(where)` (src/core/room-transit.js):
   ```js
   import { applyEnvironment } from '../render/environment.js';
   import { setBioLightPreset } from '../bio/lighting.js';
   onEnvironment: (where) => {
   	const inside = where === 1 || where === 2 || where === 3;
   	applyEnvironment(scene, inside ? 'inside' : 'room');
   	setBioLightPreset(inside ? 'inside' : 'room');
   },
   ```
   and once at boot, before `warmUp`: `applyRoomStockLights(lights key, lights hemi)` (rule R-L),
   `applyEnvironment(scene, 'room')`. Remove the scene-local `ROOM_FOG` constants of scene0.js / world4.js in favour
   of `ROOM_FOG` from src/render/environment.js.
5. Boot chunks `boot-room` (room, cutaway, hearts, lens, kit) and `boot-scene2..5` when Scenes 2-5 join the student
   path; register every root (`registerWarmObjects`) inside the chunk's build, before `warmUp`.
6. P-1 lever (b), fonts (src/ui/fonts, H-02): replace both faces by subsets. Measured: 114,348 + 114,840 = 229,188 B
   -> 18,804 + 18,912 = 37,716 B (-191,472 B on the headset path); 264 code points kept of 2,852; advance widths of
   every kept glyph identical (fontTools check), so the metrics in src/ui/font.js stay true; every character of
   `PROBE` and every non-ASCII character in src/ and SCRIPT.md is covered (U+2500 is in no face today). Command
   (fontTools 4.55 + brotli in a scratch venv; `python3 -m venv v && v/bin/pip install fonttools==4.55.0 brotli`):
   ```sh
   U="U+0020-007E,U+00A0-00BF,U+00D7,U+00F7,U+0400-045F,U+04AE-04AF,U+04E8-04E9,U+2010-2027,U+2030,U+2039-203A,U+2116,U+2190-2193,U+2212,U+2248,U+2264-2265"
   for w in Medium Bold; do v/bin/pyftsubset src/ui/fonts/Inter-$w.woff2 --unicodes="$U" --flavor=woff2 \
     --output-file=src/ui/fonts/Inter-$w.subset.woff2 --layout-features='kern,liga,calt,ccmp,locl,mark,mkmk,tnum' \
     --no-hinting --desubroutinize; done
   ```
   then point `FILES` in src/ui/font.js at the `.subset.woff2` files, delete the full faces, and add to the licence
   row in docs/art/ASSETS.md "subset (OFL 1.1 allows modification; no Reserved Font Name is declared)". A new
   student string with a character outside the set renders in the fallback: font.js's probe should then include it
   (or the strings tool lists characters outside the subset).

### 4.3 hemodynamics-sim-engineer (src/sim)

Unchanged from the plan (C3): the narrowing (jet, slow turn-back after it, stop at the block) is a UNIFORM-gated
branch of the shared flow chunk (defaults = today's behaviour), never a define; `applyFlowMotion` takes a per-material
uniform set so the model and lens lane groups keep the existing program keys. Lens lanes: own lane group from
`buildFlowGeometry`, windowed to the barrel, `count` 0 while the lens is closed, no zero-scale instance inside
`count`. The miniature's counts change with the tier only while the lens is closed.

### 4.4 xr-interaction-engineer (src/core)

1. Magnifier reveal: `lens.userData.setReveal(t)` must NOT be an opacity fade (blending changes the program keys of the
   rim and content and puts a blended layer over the cutaway). Ruling: a visibility cut in place at t >= 0.5 of the
   0.2 s ramp (the timing of UI-124 stays; the look is a cut). The art's lens object implements it.
2. `room-transit` default `onEnvironment`: keep foveation-only as the default; the lesson passes the render call of
   4.2 item 4. Lights are never part of `onEnvironment` except `setBioLightPreset` (rule R-L).

### 4.5 qa-verifier (tools/*, src/dev/*): Wave C checks (plan section 8), plus

- `--prod`: `boot-shared` is a boot chunk on the student path (the existing `lazy_chunks_on_student_path` already
  accepts `boot-*`); NEW `shared-module-once`: no module in two student chunks.
- `blended_fullview_layers` may drop from 1 to 0 in D.5 once C4 is in (Scene 4 had the only one).
