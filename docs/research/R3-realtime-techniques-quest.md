# R3 Real-time techniques on Quest 3S: large animated cell populations, translucent organic look, haze   Status: fact-checked

Date: 2026-12-03   Agent: realism-researcher (investigate mode, T-002 batch 2)   Fact-check: realism-researcher (independent), 2026-12-03   Domain review: <pending - quest-render-engineer>

Write-ahead note: this file was filled one question at a time. All sections are written; nothing is marked PENDING. The
author's own REFUTE pass is logged in Appendix B and its corrections are already in the text.

Questions answered: Q1 hardware and browser facts; Q2 instancing; Q3 moving cells on the GPU; Q4 deformation, tumbling and
LOD; Q5 translucent look; Q6 fog and atmosphere; Q7 transparency; Q8 anti-aliasing, foveation, resolution; Q9
post-processing; Q10 textures, memory, shader compile; Q11 tubes, walls, plaque, fibrin; Q12 measuring on the device.

Starting point: the sibling project's reviewed report `../VRbioMicroscopeDev/docs/research/R2-quest-pbr-rendering.md`
("sibling R2" below). Its conclusions are cited, not repeated. This report covers what it does not: large animated
populations, the translucent organic look, haze, transparency at scale, and what changed since 2026-11-22.

## Summary

- Thousands of flowing cells are affordable on a Quest 3S only as a few instanced draws whose motion is computed in the
  vertex shader from constant per-instance data. Then draw calls and main-thread time stop depending on the cell count,
  and the limit becomes triangles: every triangle is vertex-shaded for each eye (r165 has no multiview) and again per tile.
- The budget is a STARTING HYPOTHESIS that only experiments E-R3-01 and E-R3-02 can settle, not a measurement: about
  5,500 red cells in three LOD tiers = about 220 k triangles per eye, in a 300 k per-eye scene (600 k per frame), at
  70-90 draw submissions per frame. No Quest Browser measurement on this chip was found; the web guidance does not state
  its unit and, read per frame, allows only half of this (CL-38). [corrected by fact-check 2026-12-03: was "Starting
  budget (inference, LOW-MEDIUM confidence ...)"]
- The "translucent organic" look comes from four single-pass terms on OPAQUE materials (wrap, rim, thickness tint,
  back-light) plus fog; transmission, blended cell populations, soft particles and every full-screen pass are out, for
  documented tile-GPU reasons (resolve cost, loss of MSAA and foveation).
- r165 fog is one `mix` per fragment and doubles as the device that hides LOD switches, the population wrap-around and the
  far clip. One global chunk patch gives depth-tinted haze; `CustomToneMapping` gives grading without a pass.
- Real blood is far denser than anything drawable: 625 red cells per cubic metre of scene, about 220,000 within 8 m in a
  96-degree cone, visible only for the first 12 cm (inputs from this project's R2, verdicts pending there). The scene
  must thin the population on purpose (about 1 in 50 near, 1 in 800 far) and label it: a content decision. [corrected by
  fact-check 2026-12-03: was "roughly 200,000"; Appendix C]
- High confidence: mechanisms read from r165 source and Meta's documents (fact-check: 35 of 36 claims Confirmed, GPU
  model Unverifiable, eight text corrections; see Review notes). Low confidence: every millisecond and capacity figure.
  Ten headset experiments are proposed; E-R3-01 (device readout) and E-R3-02 (instance sweep) decide the rest.

## Recommendations

Ranked, best first. Impact, cost and risk are H/M/L; confidence is H/M/L and must follow from the evidence. A per-scene
starting allocation that follows from these rows is in Appendix A.

| # | Recommendation | Impact | Cost | Risk | Confidence | Based on |
|---|---|---|---|---|---|---|
| 1 | Read the headset before fixing any budget: `?xrinfo=1` (E-R3-01), then the instance sweep (E-R3-02). Treat every number below as provisional until then | H | L | L | H | Q1, Q2, Q12; CL-10, CL-17 |
| 2 | Background cells = stateless GPU animation: one `InstancedMesh` (or `Mesh` + `InstancedBufferGeometry`) per cell type and LOD tier, static per-instance attributes, position / tumble / deformation computed in the vertex shader from a travel uniform. Set the bounding sphere by hand or `frustumCulled = false`. No per-frame buffer upload | H | M | M | H (mechanism) / M (capacity) | Q2, Q3; CL-01, CL-02, CL-04, CL-07 |
| 3 | Budget by triangles per eye, not by instances or draw calls. STARTING HYPOTHESIS, not a measured capacity - only E-R3-01 and E-R3-02 can settle it: near 250 x about 290, mid 1,200 x 80, far 4,000 x 12 for red cells (about 220 k), platelets 400 x 40, white cells 8 x 400; whole scene at most 300 k triangles per eye (600 k per frame in `renderer.info`) and at most 100 draw submissions per frame. These are SUBMITTED counts: every instance left in `count` is vertex-shaded whether or not it is on screen. Have the half-size population (150 k per eye) ready as the fallback row, because the web guidance may mean per frame (CL-38). [corrected by fact-check 2026-12-03: was stated without the hypothesis wording, the per-frame equivalent and the fallback] | H | L | M | L (capacity) / H (unit and method) | Q2 2d; CL-07, CL-14, CL-16, CL-17, CL-37, CL-38 |
| 4 | Everything in the blood and the wall is OPAQUE with depth write. No blended cell populations, no `transmission`, no nested transparent shells. Translucency = wrap + rim + thickness tint + back-light in a hand-written `ShaderMaterial` family | H | M | L | H (cost structure) / M (look) | Q5, Q7; CL-03, CL-21, CL-22, CL-23, CL-28, CL-34 |
| 5 | Zero full-screen passes and zero mid-frame render-target switches. Glow = additive halo quads and rim terms; grading = per-material tone mapping / `CustomToneMapping`; vignette = geometry; any render-to-texture (procedural texture bake, simulation) happens before the eye buffers or before the session | H | L | L | H | Q9, Q6; CL-08, CL-09, CL-20, CL-36 |
| 6 | Use linear fog as a design tool: fog `far` defines the visible vessel length; LOD switches, the cell wrap-around and the tube's end all sit behind it. Patch the fog chunk once (radial distance, depth tint). Keep the darkest tones above sRGB 13/255 and switch `dithering` on for large gradients | H | L | L | H (mechanism) / M (look) | Q6, Q4; CL-19, CL-35 |
| 7 | Hero cells on the CPU, few: a separate `InstancedMesh` of at most a few hundred instances (`DynamicDrawUsage`, update ranges) for scanned cells, sticking platelets, the rolling white cell, trapped cells. Pick with proxy spheres, never by raycasting a whole `InstancedMesh` per frame | M | M | L | M | Q3; CL-04, CL-15 |
| 8 | Keep `antialias: true` (4x MSAA); start at framebuffer scale 1.0 and foveation about 0.5; change foveation only at fades; decide scale 1.1 and the final foveation in E-R3-08 with the full population on screen. First read in E-R3-01 whether r165 keeps the in-tile MSAA resolve or falls back to a per-frame blit (CL-39); "MSAA is cheap" is Meta's figure for the first path only [added by fact-check 2026-12-03] | M | L | M | M | Q8; CL-25, CL-26, CL-27, CL-39 |
| 9 | Explicit `renderOrder`: cockpit, near cells, mid, far, wall last; blended layers (halos, specks, canopy shell, UI) after, each `depthWrite: false` and single-pass. At most two full-view blended layers until measured | M | L | L | M | Q7, Q6; CL-03, CL-28 |
| 10 | Wall = ring segments with a tiling normal + colour pair generated at load (single- or two-channel data textures, mipmapped, anisotropy 2-4), geometry relief only near the cockpit; pulsation and plaque growth as analytic vertex displacement in a shader chunk shared with the flow field; morph targets only for the hero plaque (2-3 targets) | M | M | M | M | Q11, Q10; CL-07, CL-30, CL-31 |
| 11 | Fibrin = instanced 5-6-sided cylinders with a per-instance birth time (grows by one uniform); no GL lines; fog beyond a few metres | M | M | L | M | Q11; CL-31 |
| 12 | Edge softness and fades on opaque things: `alphaToCoverage` (with dither) or `alphaHash`, after E-R3-07 confirms them in the XR framebuffer | L-M | L | M | L | Q7; CL-24 |
| 13 | Frame-time governor instead of dynamic resolution: lower mid / far `count`, pull fog in, raise foveation; last resort `updateTargetFrameRate( 72 )`. Do not plan on `requestViewportScale` | M | M | L | M | Q8; CL-09 |
| 14 | Warm up everything before "Enter VR" and at scene fades (`compileAsync`, `initTexture`, one canvas render - the render is the step that forces linking when `KHR_parallel_shader_compile` is absent, see Q10); never change `scene.fog` type, tone mapping, light count, or add `instanceColor` / morph textures after the first render | M | L | L | H | Q10; sibling R2 Q11 |
| 15 | Stay on three.js r165 `WebGLRenderer`. Multiview (25-50 % CPU, Meta's figure) exists only in forks and `WebGPURenderer`; with populations instanced the scene should not be draw-call-bound. Revisit only if E-R3-02 / E-R3-03 show a CPU bind | L now | L | L | M | Q1; CL-12, CL-13 |
| 16 | Avoid: `BatchedMesh` for cells, `GPUComputationRenderer` and transform feedback for laminar flow, camera-facing billboards or point sprites for cells, `bumpMap`, parallax mapping, triplanar on the tube, per-fragment multi-octave noise, matcap on near surfaces | M | - | L | M-H | Q2-Q5, Q11; CL-05, CL-06, CL-31 |

## Decisions needed from the owner

- **Displayed cell density (content honesty).** Real blood cannot be drawn cell by cell at this scale (Q2 2d) and would hide
  the wall. Options: (a) a deliberately thinned population near the cockpit with an on-screen note that real blood is far
  denser, and fog standing in for the dense core; (b) a short "true density" moment (a dense wall of cells a few metres
  away, mostly far-tier discs) followed by the thinned working view; (c) thinned view with no note. Recommended: (a), with
  (b) as an optional beat if E-R3-02 shows headroom. Needs `biomedical-content-expert` sign-off and a sourced density
  from R2.
- **Build the experiment scaffolding before GATE 1?** E-R3-01 to E-R3-10 are dev-only code under `src/dev/`, but D-004
  currently allows nothing in `src/` beyond the shell before GATE 1. Options: (a) allow E-R3-01 and E-R3-02 now, because
  the per-scene budget that GATE 1 must approve cannot be more than a guess without them; (b) wait for GATE 1.
  Recommended: (a).
- **Frame-rate target.** Unchanged from sibling R2: request 90 Hz and measure; fall back to an explicit 72 Hz if the full
  population cannot hold 90 with headroom. The governor of recommendation 13 makes this a measured choice.
- **Imported textures.** Options: (a) 100 % procedural, no KTX2 pipeline at all; (b) allow a few CC0 texture sets
  (for example a tissue normal map) transcoded to KTX2. Recommended: (a) until the look-dev shows a gap that code cannot
  fill; it removes a tool chain and 0.5 MB of transcoder from the bundle.
- **three.js version policy.** Recommended: stay on r165 (recommendation 15); record it as a decision with the revisit
  trigger "CPU-bound after instancing".

## Findings per question

### Q1 Quest 3S hardware and browser facts

- Answer: The Quest 3S is a Snapdragon XR2 Gen 2 headset (an Adreno GPU whose model number neither Qualcomm nor Meta
  publishes; "Adreno 740" is an unconfirmed third-party attribution, CL-11) with one 1832 x 1920 LCD region per eye, 20 pixels per degree, no eye tracking. In the Quest Browser a three.js r165 page
  gets an `XRProjectionLayer` with 4x MSAA and fixed foveation (if the browser reports `renderState.layers`, as Meta's
  layers documentation implies; how the 4 samples are resolved is unread, CL-39); the default eye-buffer size is most
  likely 1680 x 1760 per eye (inference, not read on a device). The session most likely starts at 90 Hz; a page changes it with
  `session.updateTargetFrameRate()`. Multiview exists in the browser (`OCULUS_multiview`) but stock three.js r165-r187
  `WebGLRenderer` cannot use it, so every visible object is submitted once per eye. WebGPU in WebXR shipped in Browser 156.0
  (2026-11-13) and is of no use to an r165 `WebGLRenderer` application. Nothing in this section has been measured on the
  project's own headset.

| Item | Value | Source (accessed 2026-12-03 unless noted) | Type |
|---|---|---|---|
| SoC | "Snapdragon XR2 Gen 2", 8 GB memory | Meta device specs, https://developers.meta.com/horizon/resources/oculus-device-specs/ (page `last_updated` 2026-10-23) | documented |
| GPU | "Qualcomm Adreno GPU", model not published: Qualcomm's product page says only "next gen Qualcomm Adreno GPU" with "2.5x higher GPU performance" than XR2 Gen 1; Meta's spec page names no GPU. "Adreno 740" appears only in a Wikipedia infobox that cites a comparison site. Read the real string on the headset with `WEBGL_debug_renderer_info` (E-R3-01). [corrected by fact-check 2026-12-03: was "Adreno 740 family", attributed to two pages (UploadVR, vrarwiki) which, once opened, do not name the model] | https://www.qualcomm.com/products/mobile/snapdragon/xr-vr-ar/snapdragon-xr2-gen-2-platform ; https://en.wikipedia.org/wiki/Meta_Quest_3S (pointer only); both opened 2026-12-03 | documented (family) / unverifiable (model) |
| Display | LCD, "1832x1920" per eye, "20 PPD", 96 degrees horizontal x 90 degrees vertical, up to 120 Hz | Meta device specs (same URL) | documented |
| Eye tracking | none listed ("Head and hand tracking" only), so no eye-tracked foveation is possible on this device | Meta device specs (same URL); sibling R2 CL-15 (Confirmed there) | documented |
| Default eye-buffer size (framebuffer scale 1.0) | 1680 x 1760 per eye is Meta's native-app "render scale 1.0" for Quest 3 / 3S; that the Quest Browser uses the same size is an inference. One developer reports `XRWebGLLayer.getNativeFramebufferScaleFactor()` returning 1 on a Quest 3 "which turned out to be wrong" and needing a scale of at least 1.35 for crisp fonts (HorstW, 2026-08-16) | sibling R2 Q5 5b (https://developers.meta.com/horizon/essentials/render-scale); https://discourse.threejs.org/t/vr-web-applications-font-rendering-issues-bitmap-vs-sdf/93545 | inference + opinion / reported |
| Maximum framebuffer size | NOT FOUND in any document. The WebXR API gives the ratio to "native" (`XRWebGLLayer.getNativeFramebufferScaleFactor(session)`, `XRWebGLBinding.nativeProjectionScaleFactor`), but the one report above says the Quest value is 1. Panel width is reached at scale 1.09 (1832 / 1680, arithmetic). Scale must be set before the session: r165 `WebXRManager.setFramebufferScaleFactor` only warns while presenting | r165 `src/renderers/webxr/WebXRManager.js` lines 196-206, 324-328 (installed copy; https://github.com/mrdoob/three.js/blob/r165/src/renderers/webxr/WebXRManager.js) | documented (API) / not found (value) |
| Refresh rates offered to WebXR | Measured by a third party on a Quest 3 (Browser 152): session started at 90, `supportedFrameRates` 72, 80, 90, 120. Quest 3S not measured. A page reads `session.frameRate` / `session.supportedFrameRates` and requests with `session.updateTargetFrameRate(rate)` (a promise); r165 has no wrapper | sibling R2 Q9 9a and CL-01 (Refuted "72 default" there); Meta, https://developers.meta.com/horizon/documentation/web/webxr-frames/ | measured (third party, Quest 3) + documented (API) |
| Fixed foveation | `fixedFoveation` on the layer, "a value between 0 and 1 that Browser will map to the available foveation level"; can be changed at run time; alternatively the session features `'low-` / `'medium-` / `'high-fixed-foveation-level'`. The numeric break-points are not published. r165 sets 1.0 (maximum) by default and re-applies it at session start (`let foveation = 1.0`, `this.setFoveation( foveation )`) | Meta, https://developers.meta.com/horizon/documentation/web/webxr-ffr/ (undated); r165 `WebXRManager.js` lines 29-30, 356, 640-657 | documented |
| WebXR Layers | Supported: the browser reports `session.renderState.layers`, so r165 takes the `XRWebGLBinding.createProjectionLayer` path (`colorFormat: gl.RGBA8`, `scaleFactor`), with its own render target at `samples: attributes.antialias ? 4 : 0`. [added by fact-check 2026-12-03] If the browser did NOT report layers, r165 would create an `XRWebGLLayer` and pass only `antialias` (lines 282-308): the browser, not three.js, then picks the sample count. On the projection path, r165 turns `WEBGL_multisampled_render_to_texture` off when the layer hands it a depth texture (`ignoreDepthValues === false`; `WebGLRenderer.js` 2195-2204) and resolves by blit instead (CL-39). Meta documents cylinder, equirect and cube media layers; r165 `WebGLRenderer` has no API for extra layers beyond `renderer.xr.getBinding()` | r165 `WebXRManager.js` lines 282-352; Meta, https://developers.meta.com/horizon/documentation/web/webxr-layers/ (undated); sibling R2 Q10 10d | documented |
| Multiview in the browser | "The `OCULUS_multiview` is available out-of-the-box in the Browser" and adds MSAA; "the `OVR_multiview2` extension is behind the flag (chrome://flags)"; "Often, a CPU usage reduction of 25% - 50% is possible"; "Only CPU-bound experiences will benefit"; "Multiview is an experimental feature" | Meta, https://developers.meta.com/horizon/documentation/web/web-multiview/ (undated, no browser version) | documented |
| Multiview in three.js r165 | Not available. No multiview code in r165 or r187 `WebGLRenderer` / `WebXRManager` (sibling R2 CL-04, Confirmed). In a session `render()` loops `renderScene` over `camera.cameras` (lines 1196-1220), so each visible object costs two draw submissions. Multiview exists only in `WebGPURenderer` (r176+) and in forks (e.g. a community `oculus-multiview` branch discussed 2025-03/04). r187 (2026-10-30) is still the latest release; its notes add no multiview | r165 `src/renderers/WebGLRenderer.js` lines 1196-1220; sibling R2 Q10; https://discourse.threejs.org/t/oculus-multiview-extension-support-added-to-three-for-quest-performance/80202 (pointer); GitHub releases API https://api.github.com/repos/mrdoob/three.js/releases?per_page=3 | documented |
| WebGPU in WebXR | Browser 146.0 (2026-04-21) experimental; 150.1 experimental foveation; 152.1 "Experimental WebGPU composition layers"; **156.0 (2026-11-13) "Support for WebGPU in WebXR"** listed as a new feature without the word experimental; 157.0 (2026-11-18) is the latest listed version, with no rendering item. Not usable from `WebGLRenderer`; a migration question only (sibling R2 Q10) | https://developers.meta.com/horizon/documentation/web/browser-release-notes/ ; https://developers.meta.com/horizon/downloads/package/browser/156.0/ | documented |
| Browser engine | Chromium ("Updated to Chromium Milestone 156" in Browser 156.0). The 3S reports the user-agent token `Quest 3`, so user-agent sniffing cannot tell a 3S from a 3 | release notes 156.0 (above); https://developers.meta.com/horizon/documentation/web/browser-specs/ (`last_updated` 2026-07-21) | documented |

- What changed since sibling R2 (2026-11-22): nothing that affects an r165 `WebGLRenderer` page. Browser 157.0 appeared
  (2026-11-18, no rendering notes); three.js is still at r187.
- Documented versus hearsay: the SoC, panel, PPD, foveation API, multiview extension status and release notes are Meta
  documents. The GPU model, the 1680 x 1760 browser buffer, the 90 Hz default on a 3S and every extension actually exposed are
  NOT documented for the Quest Browser on a 3S and must be read on the device (E-R3-01).
- Dynamic resolution: see Q8 (`XRView.requestViewportScale` exists in the WebXR spec; Quest Browser support not found).
- Claim type: per row.

### Q2 Instancing thousands of animated cells in Three.js r165

- Answer: One `InstancedMesh` per cell type and per level of detail is the right primitive: it costs one draw call per eye
  whatever the instance count, and per-instance data (phase, lane, type, tint, deformation) travels as
  `InstancedBufferAttribute`s. Its two traps are (1) culling is all-or-nothing against a bounding sphere that r165 computes
  once and never refreshes, and (2) every instance left in `count` is vertex-shaded in both eyes, so the limit on a Quest is
  total triangles, not instance count. No published measurement of instance or triangle capacity for the Quest 3 / 3S browser
  was found. The defensible starting budget below is therefore an inference from guidance figures and has LOW-MEDIUM
  confidence until E-R3-02 is run on the headset.

**2a. InstancedMesh cost model in r165 (documented, installed source = https://github.com/mrdoob/three.js/tree/r165, accessed 2026-12-03)**

| Fact | Evidence |
|---|---|
| One draw call per `InstancedMesh` per camera: `renderer.renderInstances( drawStart, drawCount, object.count )` -> `gl.drawArraysInstanced` / `drawElementsInstanced`. In XR the scene is rendered once per eye, so 2 submissions per frame | `src/renderers/WebGLRenderer.js` lines 864-866, 1196-1220; `src/renderers/webgl/WebGLBufferRenderer.js` lines 19-27 (non-indexed) and `WebGLIndexedBufferRenderer.js` lines 28-36 (indexed) [reference added by fact-check 2026-12-03] |
| Per-instance transform is a 16-float attribute (`new InstancedBufferAttribute( new Float32Array( count * 16 ), 16 )`) = 64 bytes per instance; the vertex shader does `mvPosition = instanceMatrix * mvPosition` | `src/objects/InstancedMesh.js` line 27; `ShaderChunk/project_vertex.glsl.js` |
| Upload: once per frame at most, and only if `instanceMatrix.needsUpdate` was set (version changed). The WHOLE array is re-sent with `gl.bufferSubData( bufferType, 0, array )` unless ranges were declared with `attribute.addUpdateRange( start, count )`, in which case one `bufferSubData` per range | `src/renderers/webgl/WebGLObjects.js` lines 22-42; `src/renderers/webgl/WebGLAttributes.js` lines 76-118; `src/core/BufferAttribute.js` lines 62-72 |
| Usage hint: the buffer is created with `gl.bufferData( bufferType, array, attribute.usage )`; the default is `StaticDrawUsage`. For matrices rewritten every frame call `mesh.instanceMatrix.setUsage( THREE.DynamicDrawUsage )` before first render. It is only a hint to the driver; no measurement of its effect on Adreno was found | `WebGLAttributes.js` lines 5-14; `BufferAttribute.js` lines 30, 54-60 |
| Frustum culling is per mesh, not per instance. `Frustum.intersectsObject` uses `object.boundingSphere` when the property exists; `InstancedMesh` has it (`null`), so the first test calls `computeBoundingSphere()`, which loops over all instance matrices ONCE. Nothing recomputes it when matrices change or when the vertex shader moves instances. If the sphere is stale the whole population can vanish, or never be culled | `src/math/Frustum.js` lines 79-99; `InstancedMesh.js` lines 75-104; `WebGLRenderer.js` line 1334 |
| Consequence for a population animated in the vertex shader: set `mesh.frustumCulled = false`, or assign `mesh.boundingSphere` by hand to the tube segment the population lives in | inference from the row above |
| `mesh.count` can be lowered at any time to draw only the first N instances (no reallocation). Raising it above the constructor count is not possible | `WebGLRenderer.js` line 866; `InstancedMesh.js` lines 27-31 |
| Instances are NOT sorted. The whole mesh is one render-list item sorted by its bounding-sphere centre; instances draw in buffer order. A transparent instanced population therefore blends in arbitrary order | `WebGLRenderer.js` lines 1339-1378; `src/renderers/webgl/WebGLRenderLists.js` lines 107-153 |
| Extra per-instance attributes: any `InstancedBufferAttribute` added to the geometry is bound with `vertexAttribDivisor`; `instanceColor` (3 floats, `setColorAt`) is built in and multiplies the diffuse colour | `src/renderers/webgl/WebGLBindingStates.js` lines 247-266, 395-405; `InstancedMesh.js` lines 206-216 |
| Per-instance morph weights exist in r165: `setMorphAt()` writes a float `DataTexture` (`RedFormat`, `FloatType`); the vertex shader reads it with `texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 )` and each active target costs one more `texelFetch` per vertex | `InstancedMesh.js` lines 224-254; `ShaderChunk/morphinstance_vertex.glsl.js`; `morphtarget_pars_vertex.glsl.js`; `morphtarget_vertex.glsl.js` |
| Raycasting an `InstancedMesh` tests the bounding sphere, then EVERY instance on the CPU (`for instanceId < count`) | `InstancedMesh.js` lines 154-204 |

**2b. BatchedMesh in r165 (documented, source)**

- `BatchedMesh` draws many DIFFERENT geometries that share one material with `WEBGL_multi_draw`
  (`multiDrawArraysWEBGL` / `multiDrawElementsWEBGL`); without the extension it falls back to one draw call per object
  (`WebGLBufferRenderer.js` lines 29-58).
- In r165 there is no `addInstance`: the class has `addGeometry`, `setGeometryAt`, `setMatrixAt`, `setInstanceCountAt` only
  (`src/objects/BatchedMesh.js` lines 349, 493, 636, 743). Every object needs its own copy of its vertices in the shared
  buffer, so 5,000 identical red cells would store the cell geometry 5,000 times.
- Matrices live in a float texture; each vertex does four `texelFetch` calls to rebuild its matrix
  (`ShaderChunk/batching_pars_vertex.glsl.js`).
- With the defaults `perObjectFrustumCulled = true` and `sortObjects = true`, `onBeforeRender` loops over all objects on the
  CPU, tests a sphere and sorts, each time the mesh is drawn (`BatchedMesh.js` lines 138-139, 993-1123). It is called from
  `renderObject`, i.e. once per eye in XR (`WebGLRenderer.js` line 1577).
- Verdict (opinion): wrong tool for thousands of copies of one cell; a possible tool for merging the cockpit's static parts
  into one draw call. `InstancedMesh` for populations.

**2c. Reported numbers on Quest-class hardware (none is a Quest 3 / 3S browser measurement of instancing)**

| Report | Value | Source | Type |
|---|---|---|---|
| Quest 1 (72 Hz), three.js `InstancedMesh`, 2,000 balls: switching from separate meshes to instancing cut render cost "from 13ms to 1ms" on the main thread; matrices (16 floats each) copied from a worker every frame with "no measurable" impact | Surma, "Case study: Moving a Three.js-based WebXR app off-main-thread", 2020-01-27, https://surma.dev/things/omt-for-three-xr/ (accessed 2026-12-03) | measured (third party, 2020, older device and three.js) |
| Quest 2, three.js instancing example with "about 2600 instances" of a detailed head model: about 85 fps as separate meshes (which ARE frustum-culled) but "about 55 FPS" as one `InstancedMesh` (not culled): every off-screen instance still "has to go through the vertex shader". Per-instance culling plus LOD "almost doubled" the author's frame rate. Triangles per instance not stated | VR Me Up devlog 10, 2024-01-17, https://vrmeup.com/devlog/devlog_10_threejs_instancedmesh_performance_optimizations.html (accessed 2026-12-03) | measured (third party, method thin) |
| Native apps, Quest 3 / 3S: "1.3m-1.8m" triangles and 200-1000 draw calls per frame depending on simulation load; "internally-recommended ranges, but results may vary" | Meta, Unity performance targets, https://developers.meta.com/horizon/documentation/unity/unity-perf/ (`last_updated` 2024-10-30; accessed 2026-12-03) | documented (native, do not copy) |
| Web guidance: 200-300 k visible triangles, about 100 draw calls | Needle Engine docs via sibling R2 Q9 9b | opinion (third party) |
| Why vertex count matters more on a tiler: the vertex shader runs "at least twice per-frame" per triangle (binning, then per tile), and Meta advises to "use normal maps instead of geometric detail". The page marks its own upper-bound formula as unverified (a TODO note), and says the binning pass runs only the position-affecting part of the shader; so position maths (flow, tumble, deformation, any vertex texture fetch that moves a vertex) is what gets paid twice | Meta, "Mobile GPUs and Impaired Algorithms", https://developers.meta.com/horizon/documentation/native/android/gpu-impaired-algorithms/ (`last_updated` 2024-08-16; accessed 2026-12-03) | documented |

- Closest design precedent (documented, no numbers): Meta's own three.js WebXR showcase targeted 72 fps ("Project
  Flowerbed's target framerate is 72 frames per second"), drew plants, fauna and repeated scenery as instanced meshes with
  per-instance data, added per-instance frustum culling and LOD in its own `ManagedInstancedMesh` / `LODInstancedMesh`
  because stock three.js lacks them, animated flocks with morph targets on instanced meshes, moved foliage from layered
  alpha to fully opaque models "even at higher polygon counts" (paraphrase), compressed textures to KTX2, avoided
  post-processing, and used a private three.js fork for `OCULUS_multiview`. It publishes no instance, triangle or
  draw-call counts ("Project Flowerbed: A WebXR Case Study", Meta developer blog, 2023-02-23,
  https://developers.meta.com/horizon/blog/project-flowerbed-a-webxr-case-study/, accessed 2026-12-03).
- NOT FOUND: any published instances-per-frame or triangles-per-frame measurement for three.js in the Quest Browser on an
  XR2 Gen 2 headset (two differently worded searches, 2026-12-03). The two measured reports are for older headsets and show the two regimes: draw-call-bound (instancing
  wins by an order of magnitude) and vertex-bound (un-culled instancing loses).

**2d. A defensible starting budget for red cells in view (opinion derived from 2a-2c; to be replaced by E-R3-02)**

Reasoning: (1) the project's starting target is 300-500 k visible triangles (`docs/agent/PERF_BUDGET.md`), in line with the
web guidance row and 3-6 times below Meta's native range; without multiview each of those triangles is vertex-shaded for
each eye. (2) Draw calls are irrelevant for instanced cells (one per LOD per eye). (3) So the budget is a triangle budget
split by level of detail (Q4), and the instance count follows from the triangles spent per cell.

| Tier (distance at 20,000x, cell diameter about 0.16 m) | Triangles per cell | Instances SUBMITTED (left in `count`, inside the fog range, on screen or not) [corrected by fact-check 2026-12-03: was "Instances in view"] | Triangles per eye |
|---|---|---|---|
| Near, 0-3 m: full biconcave lathe, deformation and tumbling | about 300 | up to 250 | 75 k |
| Mid, 3-8 m: coarse lathe, tumbling only | about 80 | up to 1,200 | 96 k |
| Far, 8-20 m: 12-triangle double-sided disc with analytic dimple shading (Q4) | 12 | up to 4,000 | 48 k |
| Haze: no cells, fog only (Q6) | 0 | - | 0 |
| Red cells total | | about 5,500 | about 220 k |
| Platelets (one LOD, about 40 triangles) | 40 | up to 400 | 16 k |
| White cells (about 400 triangles, bumpy sphere) | 400 | up to 8 | 3 k |

  Red cells therefore take about 220 k of a 300 k per-eye ceiling in Scene 1; with platelets (16 k) and white cells (3 k)
  the blood takes about 238 k, which leaves about 60 k for the wall, the cockpit, hands and panels [corrected by fact-check
  2026-12-03: the 60 k is what is left after ALL blood cells, not after red cells alone]; if the cockpit needs more, the mid
  tier is the one to shrink. Draw calls for all blood cells: about 5 meshes = 10 submissions per frame. This is a STARTING
  HYPOTHESIS that only E-R3-01 and E-R3-02 can settle, not a capability claim: confidence LOW. The headset may allow 2x
  more or demand 2x less; E-R3-02 sweeps the instance count both ways to find the knee.
- Fact-check notes on this table (2026-12-03; working in Appendix C):
  1. The counts are what is submitted, not what is seen. A population that surrounds the student and is not culled
     (`frustumCulled = false`, Q2 2a) is vertex-shaded in full for both eyes, while one eye's field of view covers only
     about one sixth of a sphere (about one third of a half-space). So of 5,450 submitted cells roughly 900-1,900 are
     on screen at a time, and the vertex cost does not fall when the student looks at the wall. This is the regime of the
     one relevant measurement (CL-14: un-culled instancing lost 35 % of the frame rate on a Quest 2). Splitting each
     tier into a few axial sectors, each an instanced mesh with a hand-set bounding sphere, trades draw submissions for
     culled vertices; whether it pays is an E-R3-02 variable, not a finding.
  2. Unit. `renderer.info.render.triangles` and this project's `PERF_BUDGET.md` shell figures count both eye views.
     300 k per eye is 600 k per frame in that unit: above the 300-500 k row of `PERF_BUDGET.md` if that row is read per
     frame, and 2-3 times the third-party "200-300k" guidance if THAT is per frame (its source does not say, CL-38).
     The step "in line with the web guidance" in the reasoning above is therefore unverified. Meta's native range
     (1.3-1.8 million, CL-16) is the only figure the 600 k is safely below.
  3. Count ratio. R2 of this project derives red : platelet : white = 700 : 36 : 1 (R2 CL-22, verdict pending there).
     For 5,450 red cells that is about 280 platelets and 8 white cells; the 400 platelets above over-represent platelets
     by about 1.4 times. Either lower it to about 280 or have `biomedical-content-expert` approve and label the excess
     (near-wall margination could justify it, R2 Q7).
- Honesty check against real blood (arithmetic on this project's R2 Q5 values; R2's own verdicts are pending, so this
  inherits them): R2 uses 5.0 million red cells per microlitre (reference range 4.2-6.2 million, R2 CL-21). One cubic
  metre of scene at 1 m = 50 micrometres is 125,000 cubic micrometres and holds 625 red cells (range 525-775), which
  agrees with R2's "3 m cube = 16,900 red cells" (27 x 625 = 16,875). A 96-degree cone of sight reaching 8 m (a spherical
  sector, 355 cubic metres) holds about 222,000 (range 186,000-275,000); defined instead as a flat-ended cone 8 m deep it
  is 661 cubic metres and about 413,000, and as the headset's 96 x 90 degree pyramid 8 m deep 758 cubic metres and about
  474,000. Out to the 20 m fog limit the sector holds about 3.5 million. The 5,450 cells of the table are therefore about
  1 real cell in 47 in the near tier, 1 in 175 in the mid tier and 1 in 810 in the far tier (if all of them sat inside one
  such cone; fewer still if they surround the student). R2 also derives that at true density the line of sight ends after
  about 12 cm of scene (R2 CL-23), so the 222,000 could never be seen anyway. [corrected by fact-check 2026-12-03: was
  "about 600 cells" per cubic metre from "a typical textbook" concentration and "roughly 200,000" in "about 350 cubic
  metres", with no statement of the cone's shape; working in Appendix C.] True haematocrit
  cannot be drawn cell by cell on this device and would also hide everything behind the first few cells. The scene has to
  thin the population on purpose (and say so on screen, per the AGENTS.md labelling rule) and let fog carry the rest. This is
  a content decision for `biomedical-content-expert`, raised under Decisions.
- Claim type: 2a, 2b documented (source); 2c as marked; 2d opinion.

### Q3 Moving the cells on the GPU

- Answer: Use a STATELESS vertex-shader animation for the background population: each instance carries constant attributes
  (lane radius, angle, axial offset, tumble axis, phase, size, type) and the shader computes its position from two or three
  uniforms. The CPU then uploads nothing per frame for those cells. Keep a small CPU-driven `InstancedMesh` (tens to a few
  hundred instances, matrices rewritten each frame) for cells that must obey game logic: the cell being scanned, platelets
  that stick, a rolling white cell, cells trapped in fibrin. Data-texture simulation (`GPUComputationRenderer`) and transform
  feedback are possible but not needed for laminar flow in a tube, and each has a specific cost or risk on this device.

**3a. The four options (cost structure documented from source and specs; ranking is opinion)**

| Option | How it works in r165 | Per-frame CPU | Per-frame GPU | Limits / risks |
|---|---|---|---|---|
| A. Analytic vertex shader (recommended) | `InstancedMesh` (or `InstancedBufferGeometry`) with static `InstancedBufferAttribute`s; `ShaderMaterial` or `onBeforeCompile` patch computes `position = f(attributes, uniforms)` before `project_vertex` | A handful of uniform writes. No buffer upload: attributes never get `needsUpdate` (`WebGLAttributes.update` only uploads when the version changed, lines 169-187) | A few dozen ALU instructions per vertex, run for the binning pass and again per tile (Meta: "at least twice per-frame") | No per-cell memory: a cell cannot remember a collision or a capture. Bounding sphere must be set by hand (Q2). Picking must re-evaluate the same formula in JavaScript for candidate instances. Float precision if time grows without wrapping (3b) |
| B. CPU typed array, one upload per frame | Write `instanceMatrix.array` (or a slimmer custom attribute: 4 floats position + phase and 4 floats quaternion = 32 B instead of 64 B) in a JS loop, set `needsUpdate` | JS loop over N plus one `gl.bufferSubData` of N x 64 B (5,000 cells = 320 kB per frame). One 2020 report: copying 2,000 matrices per frame on a Quest 1 had no measurable cost (Q2 2c). No Quest 3 figure found | Same vertex work as A minus the motion maths | Full freedom (any behaviour). Scales linearly on the main thread, which also runs lesson logic, input and three.js's own per-eye loop. Can be moved to a worker (same source), at the price of a frame of latency |
| C. Data texture / render-to-texture simulation | `GPUComputationRenderer` (three.js addon): one RGBA float texture per variable, two render targets ping-ponged by a full-screen quad per variable per step; the cell vertex shader reads its state with `texelFetch` | Near zero | One extra render pass per variable per frame, drawn BEFORE the eye buffers (the addon sets `renderer.xr.enabled = false` around its pass: `examples/jsm/misc/GPUComputationRenderer.js` lines 389-406), plus a texture fetch per cell vertex that runs in the binning pass too | Needs a float or half-float colour-renderable target (`EXT_color_buffer_float` / `EXT_color_buffer_half_float`; availability on Quest Browser not found, read on device). Each pass is a render-target switch and a resolve to memory, the pattern Meta lists as inefficient on tilers (Q9). Justified only if cells need state |
| D. Transform feedback (WebGL2) | Not exposed by three.js: the r165 `src/` tree contains no reference to transform feedback (grep, 0 matches). It would be raw `gl` calls on `renderer.getContext()`, feeding a `GLBufferAttribute` (which r165 does accept: `WebGLAttributes.update`, lines 148-165), followed by `renderer.resetState()` | Near zero | One extra vertex-only pass (rasteriser discard) | Unsupported path in three.js (a 2018 work-in-progress PR was never merged, per forum pointers); state-leak bugs are ours to find. Not recommended |

  Sources: r165 files named in the table; Meta, https://developers.meta.com/horizon/documentation/native/android/gpu-impaired-algorithms/
  (accessed 2026-12-03); Surma 2020 (Q2 2c); forum pointers on transform feedback,
  https://discourse.threejs.org/t/transform-feedback-in-context-of-three-js/40783 (seen as a search result, not opened);
  WebGL 2 transform-feedback API, https://developer.mozilla.org/en-US/docs/Web/API/WebGLTransformFeedback (seen as a search
  result).

**3b. Sketch of option A for laminar pulsatile flow (design inference, not a sourced technique; every number is a placeholder
for R2's haemodynamics values)**

- Per-instance constants: lane radius `r`, lane angle `theta`, axial offset `z0`, tumble axis, tumble phase, scale, type.
- Uniforms: `uTravel` = the integral over time of the pulse waveform (one float accumulated on the CPU each frame, so the
  heartbeat costs one uniform and stays in sync with the audio), `uTime`, tube radius and length.
- Position: `z = mod( z0 + speed( r ) * uTravel, tubeLength )`, where `speed( r )` is the velocity profile supplied by
  `hemodynamics-sim-engineer` (parabolic or blunted). Because the radial profile and the time waveform multiply, one uniform
  drives every lane correctly. A small analytic wobble in `r` and `theta` avoids rails.
- Wrap-around: cells leave at one end of the visible segment and re-enter at the other; both ends must be inside the fog
  (Q6) so the pop is invisible.
- Precision trap: `speed * uTravel` grows without bound, and a 32-bit float loses sub-millimetre precision after some
  minutes. Either quantise lane speeds to integer multiples of a base speed so that `uTravel` can be wrapped exactly, or keep
  `uTravel` modulo a common period on the CPU. r165 asks for `highp` by default and falls back to `mediump` with a console
  warning if the device reports no `highp` support (`src/renderers/webgl/WebGLCapabilities.js` lines 54-90); log
  `renderer.capabilities.precision` on the headset (E-R3-01). [corrected in self-check: an earlier draft asserted a WebGL2
  guarantee without a source.]
- Obstacles (plaque bulge, stent struts, clot): displace lanes with an analytic streamline function of `z` (the lumen radius
  as a function of `z` is a uniform or a small 1D texture), so cells follow the narrowed lumen without collision code.

**3c. What keeps the main thread under about 4 ms (documented mechanisms + opinion; no Quest figure exists for any of them)**

1. No per-frame buffer or texture upload for the background population (option A). Hero cells (option B) capped at a few
   hundred instances, with `DynamicDrawUsage` and `addUpdateRange` for the live range only.
2. Few scene objects. r165 walks the scene graph every frame (`projectObject`, `WebGLRenderer.js` lines 1284-1396) and then
   runs `renderObject` once per eye for every visible item: one matrix multiply and one normal-matrix inversion per object
   per eye, plus the `onBeforeRender` callbacks (lines 1575-1582) [corrected by fact-check 2026-12-03: was "two matrix
   multiplies and a normal matrix"]. The walk, the sort and the buffer updates themselves run once per frame, not per eye. Populations as single instanced objects keep this near constant.
3. `renderer.sortObjects` sorts the render lists every frame (lines 1160-1164); with tens of objects it is negligible, with
   thousands of individual meshes it is not.
4. No allocations in the loop (project convention), no `Raycaster` over an `InstancedMesh` every frame (it tests every
   instance, Q2 2a): raycast against a few proxy spheres evaluated from the same formula, or only on trigger press.
5. Meta's own rule: "Any app logic that takes longer than two milliseconds should be considered for optimization"
   (https://developers.meta.com/horizon/documentation/web/webxr-perf-workflow/, `last_updated` 2026-07-21, accessed
   2026-12-03). A 4 ms target is therefore generous for logic alone but must also absorb three.js's own render-loop CPU,
   which nobody has measured for this scene (E-R3-03).
- Claim type: 3a documented cost structure, opinion ranking; 3b design inference; 3c documented mechanisms, opinion on
  sufficiency.

### Q4 Red-cell deformation and tumbling in the vertex shader; level of detail

- Answer: Build the resting red cell once at load as a lathe of the published biconcave profile; tumble it with a
  per-instance axis and an angle driven by the same travel uniform as the flow; deform it with one or two analytic bends in
  the vertex shader (cup, crease) weighted per instance. All of this is arithmetic only (no texture fetch) and its cost per
  vertex is small next to the lighting. Three levels of detail are three `InstancedMesh`es sharing one shader; the far level
  should be a very coarse real disc (about 12 triangles), not a camera-facing billboard, because a tumbling disc's outline
  changes with its orientation and flat billboards are a known stereo artefact. Hide every switch inside the fog. No
  published real-time red-cell deformation shader with a measured mobile cost was found; the recipe is assembled from the
  profile formula and standard vertex-shader practice and must be judged in E-R3-04.

**4a. The resting shape from a formula (documented)**

- Profile: `z = +/- D0 * sqrt( 1 - 4 r^2 / D0^2 ) * ( a0 + a1 r^2 / D0^2 + a2 r^4 / D0^4 )`, with `D0 = 7.82` micrometres,
  `a0 = 0.0518`, `a1 = 2.0026`, `a2 = -4.491`, where `r` is the distance from the axis. Quoted in this form (prefactor `D0`,
  not `D0 / 2`) by Yamamoto and Watanabe, "Energy Spectrum Analysis on a Red Blood Cell Model", arXiv:2307.14029v2 (2023),
  equation 1, https://arxiv.org/html/2307.14029v2 (accessed 2026-12-03), who cite Fung, Tsang and Patitucci, Biorheology 18,
  369-385 (1981); the same constants are widely attributed to Evans and Fung 1972 (the source this project's R1 uses for the
  cell dimensions). The original papers were not opened.
- Consistency check (my arithmetic, an inference): at `r = 0` the thickness is `2 * D0 * a0` = 0.81 micrometres; the maximum
  thickness, near `r = 0.35 D0`, is about 2.57 micrometres. Both match the 0.81 and 2.58 micrometre values in this project's
  R1 (shape and size section), which supports the prefactor and rules out the variant `a0 = 0.00518` printed in another
  preprint (arXiv:2307.08482, seen as a search result).
- Use: evaluate the profile in JavaScript at load to build a `LatheGeometry`-style mesh (and its normals from the profile's
  derivative). The formula does not need to run in the shader. The lesson's own dimensions are owned by `docs/content/FACTS.md`.

**4b. Tumbling and deformation in the vertex shader (design inference + documented r165 hooks)**

| Effect | Technique | Cost | Note |
|---|---|---|---|
| Tumble / roll | Per-instance unit axis (3 floats) and phase (1 float); angle = phase + rate( r ) x travel; rotate position AND normal with Rodrigues' formula (two cross products) or a quaternion built in the shader | about 20-30 ALU per vertex, no fetch | The tumbling rate as a function of local shear is a FACTS / R2 number, not a rendering choice. R1 (draft) says cells near the wall tumble and roll, and warns against "a uniform parade of perfect discs" |
| Cup (stomatocyte-like bowl) | `z += k * ( r^2 - c )` in cell space with per-instance `k`; normal corrected with the analytic slope `2 k r` | a few ALU | R1 (draft) reports cup shapes at medium shear rates; which fraction to show where is content, not rendering |
| Crease / fold | Bend about an in-plane axis: rotate each half of the disc by an angle proportional to the distance from the fold line (a standard "bend deformer") | about 10 ALU plus one `sin` / `cos` pair | Keep the angle small; large bends need more radial segments |
| Squeeze past an obstacle (hero cells only) | Non-uniform scale along the flow direction with volume compensation, driven from the CPU through the instance matrix | free (already in the matrix) | Only for the few CPU-driven cells (Q3 option B) |
| Parachute / slipper | Not needed: R1 (draft) states these belong to capillaries, not to a 3 mm artery | - | Listed because the brief asked; a capillary scene would use the cup deformer with a large `k` |
| Arbitrary sculpted shapes (echinocyte, lobed cell) | r165 morph targets per instance: `InstancedMesh.setMorphAt`, weights in a float `DataTexture`, targets in a float `DataArrayTexture` | per vertex: 1 `texelFetch` per weight plus 1 per active target (and a second if normals are morphed), executed in the binning pass as well | Documented in Q2 2a. Use only on the near LOD, with at most 2 targets; needs float-texture `texelFetch` in the vertex stage (WebGL2 core) |

- Hook in r165: either a `ShaderMaterial`, or `material.onBeforeCompile` replacing `#include <begin_vertex>` (position) and
  `#include <beginnormal_vertex>` (normal) in a `MeshStandardMaterial` / `MeshLambertMaterial`, so that fog, tone mapping,
  colour-space output and instancing keep working. A patched built-in material needs a `customProgramCacheKey()` so its
  program is not confused with the unpatched one (program key: sibling R2 Q11 11a).
- Normals are the usual failure: a deformed vertex with an undeformed normal looks like a rigid coin under a moving light.
  Either correct the normal analytically (table) or light the far LODs with a view-space formula that does not need it (Q5).

**4c. Level of detail (documented facts + opinion)**

| Level | Geometry | Why | Where the switch hides |
|---|---|---|---|
| Near | Lathe, 16 radial segments x 11 profile points pole to pole (2 x 16 x 9 = 288 triangles), deformers on | Silhouette and dimple must hold at arm's length (a 16 cm object at 0.5 m spans about 18 degrees, about 360 pixels at 20 PPD: arithmetic) | - |
| Mid | Lathe, 10 radial segments x 6 profile points (2 x 10 x 4 = 80 triangles), tumble only | A decagon outline at 3 m (about 3 degrees, 60 pixels) shows corners of a few pixels; whether that is acceptable is an E-R3-04 judgement | Cross-fade by distance is not available without transparency; instead give near and mid the same silhouette radius and switch where fog already removes about a third of the contrast |
| Far | Double-sided disc of about 12 triangles (hexagon with a centre vertex, both faces), dimple drawn by the fragment shader from the radial coordinate (darker centre, lighter rim) | Under 1 degree (under 20 pixels) beyond about 9 m; orientation still reads correctly because it is real geometry | Deep in fog |
| Beyond | Nothing: fog colour | Meta: "Use this relative insensitivity to depth perception in the distance to free up computational power" | - |

- LOD mechanics: three.js `LOD` (`src/objects/LOD.js`, `addLevel( object, distance, hysteresis )`) switches whole objects
  and cannot split one `InstancedMesh` by instance. With option A of Q3 a cell's distance from the student is a pure
  function of its lane and of time, so the simplest scheme is static: assign each instance to a tier by its lane's distance
  from the cockpit (cells travel along the vessel axis and stay at a near-constant lateral distance), and fade the tiers'
  axial extents into fog. No per-frame CPU sorting is needed. For CPU-driven cells, reassign on the CPU when they cross a
  band, with hysteresis.
- Camera-facing billboards and point sprites: rejected for cells. (1) A disc's outline depends on its orientation, so a
  billboard needs either many pre-rendered views (octahedral impostor atlases, described for forests in a three.js forum
  thread, https://discourse.threejs.org/t/a-forest-of-octahedral-impostors/85735, pointer only) or a ray-cast in the
  fragment shader; both cost more fragment work than 12 real triangles save in vertex work. (2) Developers report
  camera-facing billboards looking wrong in stereo and on head rotation (Unreal and Meta forum threads seen as search
  results; opinion). (3) `gl.POINTS` sprites are limited by the driver's `ALIASED_POINT_SIZE_RANGE` and their clipping at
  the screen edge is implementation-dependent (Khronos WebGL issue 2888, https://github.com/KhronosGroup/WebGL/issues/2888,
  seen as a search result); r165 `PointsMaterial` sizes them with `gl_PointSize = size * scale / -mvPosition.z`
  (`ShaderLib/points.glsl.js` lines 34-40). Points remain a good primitive for sub-pixel plasma specks (Q6), not for cells.
- Source for the distance statement: Meta, "Display" design guidance, https://developers.meta.com/horizon/design/display/
  (`last_updated` 2026-11-03, accessed 2026-12-03).
- Claim type: 4a documented (secondary quotation of the formula) plus an arithmetic check; 4b design inference on documented
  r165 hooks; 4c opinion, to be validated in E-R3-04.

### Q5 Translucent organic look without real subsurface scattering

- Answer: Get the soft, lit-from-within look with four single-pass terms added to an OPAQUE material: wrap diffuse, a
  Fresnel-like rim, a thickness term (per vertex or analytic) that tints and brightens thin parts, and a view-independent
  back-light term (the GDC 2011 "fast, cheap" translucency). All are a few arithmetic instructions per fragment or per
  vertex, need no extra render target and work with MSAA, foveation and fog. `MeshPhysicalMaterial.transmission` must stay
  off: in r165 one transmissive mesh in view re-renders every opaque object once per eye into a half-float, 4x MSAA,
  mip-mapped target (sibling R2 Q6 and CL-10; re-read today in `WebGLRenderer.js` lines 1200-1210, 1424-1550, target options
  at lines 1437-1440). No measured cost of any of these terms on a Quest was found.

**5a. Techniques (documented origin; cost column is counted from the formulas, an inference)**

| Term | Formula (per light unless noted) | Origin | Cost | Use here |
|---|---|---|---|---|
| Wrap diffuse | `max( 0, ( dot( L, N ) + wrap ) / ( 1 + wrap ) )`; the lighting "wraps around the object beyond the point where it would normally become dark"; "a cheap way to simulate scattering" | Simon Green, "Real-Time Approximations to Subsurface Scattering", GPU Gems (2004), ch. 16, https://developer.nvidia.com/gpugems/gpugems/part-iii-materials/chapter-16-real-time-approximations-subsurface-scattering (accessed 2026-12-03) | 1 add, 1 multiply over plain Lambert | Every cell and the vessel wall. r165 Lambert clamps instead: `dotNL = saturate( dot( geometryNormal, directLight.direction ) )` (`ShaderChunk/lights_lambert_pars_fragment.glsl.js` line 13), so wrap needs a patch |
| Absorption by thickness | `exp( -thickness * sigma_t ) * lightColor`: light should "fall off exponentially with distance" travelled inside | same chapter, section 16.3 (it measures thickness with a depth map from the light, an extra pass we do NOT want) | 1 `exp` per fragment, or per vertex | Replace the depth-map thickness by a value known in advance: for a red cell the local thickness is the profile of Q4 (thin dimple, thick rim), stored as a vertex attribute or computed from the radial coordinate. Thin centre = paler and more light through; thick rim = deeper red |
| Back-light translucency | `pow( saturate( dot( V, -( L + N * distortion ) ) ), power ) * scale`, plus an ambient term, times a local thickness and attenuation | Barre-Brisebois and Bouchard, GDC 2011, "Approximating Translucency for a Fast, Cheap and Convincing Subsurface Scattering Look" (Frostbite 2), https://colinbarrebrisebois.com/2011/03/07/gdc-2011-approximating-translucency-for-a-fast-cheap-and-convincing-subsurface-scattering-look/ ; the formula is read from three.js r165 `examples/jsm/shaders/SubsurfaceScatteringShader.js` lines 62-68, which implements that talk on top of the Phong shader | 1 normalise, 1 dot, 1 `pow` per light, plus 1 texture fetch if the thickness comes from a map (the three.js example does; we would use the vertex attribute) | Cells between the student and the cockpit headlight glow at their edges; strongest "organic" cue per instruction |
| Rim / Fresnel | `pow( 1 - saturate( dot( N, V ) ), p )` added as emissive or mixed toward a rim colour | Common practice; r165 already computes Schlick Fresnel for specular in the Standard material | 1 dot, 1 `pow` | Reads as a soft membrane edge and separates overlapping cells of the same colour. Keep subtle: R1 (draft) describes red cells in SEM as smooth and matte |
| Matcap | Lighting looked up from a painted sphere image by the view-space normal: `uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5`, one `texture2D`, no lights evaluated | three.js r165 `MeshMatcapMaterial`, `ShaderLib/meshmatcap.glsl.js` lines 90-102 | 1 texture fetch, no light loop: the cheapest lit-looking material in three.js | Far-tier cells and plasma specks. Limits: lighting is glued to the camera (it turns with the head, which is visible in VR on large near surfaces) and ignores scene lights, so the pulse or a headlight cannot change it. Not for near cells or the wall |
| Vertex-lit (Gouraud) | Lighting evaluated per vertex and interpolated | r165 addon `examples/jsm/materials/MeshGouraudMaterial.js` | Fragment cost near zero | Candidate for the mid and far tiers: on small smooth blobs per-vertex lighting is indistinguishable. Check its deprecation status before relying on it (not checked) |
| Sheen (`MeshPhysicalMaterial`) | A second BRDF lobe per light, no extra pass | sibling R2 Q6 6b | Higher than a hand-written rim | Not needed: the rim term gives the same velvet edge for less |
| Transmission / thickness / attenuation (`MeshPhysicalMaterial`) | Screen-space refraction from a copy of the opaque scene | sibling R2 Q6 and CL-10 | +1 opaque scene pass per eye per frame, a mip chain, 8 fetches per fragment | Forbidden by budget; also breaks the "no mid-frame render-target switch" rule for foveation and MSAA (Q9) |

**5b. How to add the terms in r165 (documented hooks; recipe is opinion)**

- Route 1, patch a built-in material: `material.onBeforeCompile = ( shader ) => { ... }` on `MeshLambertMaterial` or
  `MeshStandardMaterial`, replacing the light-evaluation chunk the way the r165 subsurface example does (it string-replaces
  the `RE_Direct( ... )` call inside `lights_fragment_begin` to append its own `RE_Direct_Scattering`). Keeps fog, tone
  mapping, colour-space output, instancing and `instanceColor` for free. Costs: the string surgery is tied to the r165 chunk
  text, and each patched material needs its own `customProgramCacheKey()`.
- Route 2, a hand-written `ShaderMaterial` with one headlight, one hemisphere-style ambient and the four terms, including
  the standard chunks for fog, tone mapping and colour space (`#include <fog_fragment>`, `<tonemapping_fragment>`,
  `<colorspace_fragment>`; set `fog: true`). Cheapest possible fragment shader and no dependency on the PBR light loop;
  everything (instancing attributes, fog uniforms) is declared by hand.
- Recommendation (opinion): Route 2 for the cell populations (they dominate the fragment and vertex load and need custom
  vertex code anyway, Q3 and Q4); Route 1 or stock `MeshStandardMaterial` for the cockpit and instruments, which should
  look like manufactured objects, not tissue.
- Colour: which hue is "real" (single red cells are pale, blood in bulk is dark red, SEM colours are false) is R1's
  subject and an ART_BIBLE decision; these terms only provide the light transport cues.
- Claim type: 5a documented formulas, cost inferred from them; 5b opinion on documented hooks. To be judged against the R1
  reference images in E-R3-05.

### Q6 Depth and atmosphere in a fluid-filled tube

- Answer: Built-in fog is the main depth cue and it is nearly free: in r165 it is one varying and one `mix` at the end of
  every material's fragment shader, with no extra pass. Use it deliberately as the far-clipping device (cells and wall
  dissolve into plasma colour before LOD switches and wrap-around points). Richer atmosphere (distance tint shift, light
  shafts, drifting specks) should come from the same in-material code and from a few additive, depth-write-off layers
  with strictly bounded overdraw. Soft particles that read the scene depth are out: they need the depth buffer as a
  texture mid-frame, which costs a resolve and breaks MSAA and foveation on this GPU (Q9). The sibling project's code
  comment that `FogExp2` cost "~3-4 ms" has no recorded method (sibling R2, code baseline); from the shader text there is no
  mechanism for such a cost. Measure before believing either (E-R3-06).

**6a. What r165 fog does (documented, installed source)**

| Fact | Evidence |
|---|---|
| Vertex: `vFogDepth = - mvPosition.z` (view-space depth along the camera axis, not radial distance). Fragment: `Fog` = `smoothstep( fogNear, fogFar, vFogDepth )`; `FogExp2` = `1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth )`; then `gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor )` | `ShaderChunk/fog_vertex.glsl.js`, `fog_fragment.glsl.js` |
| Order at the end of every built-in fragment shader: `opaque_fragment`, `tonemapping_fragment`, `colorspace_fragment`, `fog_fragment`, `premultiplied_alpha_fragment`, `dithering_fragment`. Fog is therefore mixed AFTER tone mapping and sRGB encoding, in display space, and the fog colour itself is not tone mapped | `ShaderLib/meshphysical.glsl.js` lines 221-226 |
| The fog colour uniform is converted to the output colour space of the canvas or XR target (`getUnlitUniformColorSpace`), so a fog colour equal to `scene.background` matches it exactly | `src/renderers/webgl/WebGLMaterials.js` line 25; `src/renderers/shaders/UniformsUtils.js` lines 87-107 |
| Fog presence and type are in the program key (sibling R2 Q11 11a): switching `scene.fog` between `null`, `Fog` and `FogExp2` at run time recompiles every material. Changing `fog.color`, `near`, `far`, `density` is uniform-only and free | sibling R2 CL-17 context; `WebGLMaterials.js` lines 25-34 |
| Custom `ShaderMaterial`s get fog only if they set `fog: true`, include the fog uniforms and the four fog chunks | `src/renderers/WebGLRenderer.js` lines 2089-2091 (`if ( fog && material.fog === true )`); `src/renderers/webgl/WebGLPrograms.js` line 301 (`useFog: material.fog === true`) |

- Consequences: (1) Because the depth is planar, an object at the edge of the view is less fogged than the same object at
  the centre after a head turn; in a tube seen from a fixed seat this is mild, and it can be made radial by patching the
  chunk (`vFogDepth = length( mvPosition.xyz )`), opinion. (2) Because fog is mixed in display space, a 50 % fog factor
  is a perceptual, not a physical, blend; that is fine for an art-directed haze.
- One global hook covers all built-in materials: assign new strings to `THREE.ShaderChunk.fog_fragment` (and
  `fog_pars_fragment`) once, before any material compiles. That is where a depth-dependent tint lives, for example fog
  colour going from pale straw near the student to deep red far down the vessel, or a radial term that darkens toward the
  vessel axis ("the centre disappears into haze", CONCEPT section 2). Cost: a second `mix` and a few ALU per fragment.
  This is a common three.js practice, not a documented API guarantee; pin it to r165.

**6b. Atmosphere layers and their cost (documented principles; ranking is opinion)**

| Layer | Technique | Cost | Rule |
|---|---|---|---|
| Distance fade | Built-in fog, linear `Fog` for an exact "fully hidden by `far`" guarantee; `FogExp2` for a softer look that never quite reaches 100 % | per fragment: 1 `smoothstep` or 1 `exp`, 1 `mix` | Linear fog is the one that can hide LOD switches and the population wrap-around exactly (Q3, Q4) |
| Depth tint / vessel-axis darkening | Patched fog chunk (6a) | a few ALU | Set once before the first compile |
| Background | A closed tube covers every pixel, so the clear colour is never seen. Meta: if the clear colour is not needed as the background, "make sure that you set it to one of those two colors" (black or white) to get the Adreno fast clear | none | `scene.background = null` with a black clear colour; the far end of the tube is closed by fogged geometry (an end cap or the wall itself) |
| Plasma specks, proteins | One `Points` object or instanced quads, `AdditiveBlending` or opaque, `depthWrite: false`, fixed size of a few pixels, positions from the same analytic flow as the cells (Q3) | 1 draw call per eye; overdraw tiny if the points are small | Additive needs no sorting. Keep specks out of the first metre so they never fill the view. Labelled as schematic if they stand for something real (content decision) |
| Light shafts / headlight cone | 2 to 4 additive quads or a cone mesh with a soft falloff texture and a scrolling noise term, `depthWrite: false`, `depthTest: true` | each layer covers a large part of the view: every layer is one more full-rate fragment per covered pixel | Meta: "you should strive to only render to each fragment or pixel on the screen exactly once"; transparent layers are the exception to budget explicitly. Cap at 2 full-view layers until measured (E-R3-06) |
| Soft particles (fade where a particle meets geometry) | Standard method reads the scene depth texture in the particle shader | Needs the depth buffer as a texture mid-frame: a resolve to memory and a render-target switch, which Meta says is inefficient and makes FFR and MSAA "not work" (Q9) | Not on this device. Substitute: fade by the particle's own view depth near the camera, and by its analytic distance to the vessel wall (the lumen radius is known in the shader), so no depth read is needed |
| Colour grading | In the material shaders: tone mapping is already per-material (sibling R2 Q1, CL-08). r165 also has `CustomToneMapping`: with `renderer.toneMapping = THREE.CustomToneMapping` the shader calls `CustomToneMapping( color )`, whose default body in `ShaderChunk.tonemapping_pars_fragment` is `return color;` and can be replaced by a project function (exposure, contrast curve, tint, even a small 3D-LUT lookup) | a few ALU per fragment (one fetch if a LUT is used) | Set once before the first compile; UI materials keep `toneMapped: false` |
| Vignette / comfort tunnel | A mesh ring fixed to the cockpit or head (opaque black with a dithered or alpha-to-coverage edge, Q7), not a full-screen pass | covers only the periphery, where foveation already lowers the shading rate | Owned by `xr-interaction-engineer` (comfort rules) |

  Sources: r165 `ShaderChunk/tonemapping_pars_fragment.glsl.js` line 199 and `src/renderers/webgl/WebGLProgram.js` lines
  103-141 (`CustomToneMapping`); Meta, https://developers.meta.com/horizon/documentation/web/webxr-perf-bp/ (clear colour,
  overdraw; accessed 2026-12-03); Meta, https://developers.meta.com/horizon/documentation/native/android/gpu-impaired-algorithms/.
- Dark-scene caveat for the palette: on the headset's LCD, values "below 13 of 255 (8-bit sRGB)" cannot be told apart
  (Meta display guidance, https://developers.meta.com/horizon/design/display/, `last_updated` 2026-11-03, accessed
  2026-12-03). A near-black haze therefore loses its gradient; keep the fog colour and the darkest wall tones above that
  floor. Smooth fog gradients in an 8-bit buffer also band; r165 `material.dithering = true` adds a +/-0.5/255 noise
  (`ShaderChunk/dithering_pars_fragment.glsl.js`) for a few ALU and should be on for the wall and large surfaces.
- Claim type: 6a documented (source); 6b documented principles with opinion ranking; all costs unmeasured on the device.

### Q7 Transparency at scale

- Answer: Do not make the cell population transparent. Thousands of alpha-blended instances cannot be sorted in r165
  (instances draw in buffer order, Q2), must not write depth, and overdraw each other at full fragment cost. Render cells,
  wall, plaque and fibrin OPAQUE with depth write on, and get the translucent look from shading (Q5) and fog (Q6). Reserve
  true blending for a handful of large, deliberately ordered layers (cockpit glass, light shafts, UI) and additive specks.
  For soft edges and fades of opaque things use alpha-to-coverage (r165 `material.alphaToCoverage`) or hashed alpha
  (`material.alphaHash`), which keep depth writing and need no sorting. Whether alpha-to-coverage behaves correctly in the
  Quest Browser's multisampled-render-to-texture XR framebuffer is not documented anywhere found; it is a small experiment
  (E-R3-07).

**7a. What r165 does (documented, installed source)**

| Fact | Evidence |
|---|---|
| A material with `transparent: true` goes to the transparent list, which is sorted back-to-front per OBJECT every frame by `groupOrder`, `renderOrder`, then view depth of the object's bounding-sphere centre. Opaque objects are sorted by `groupOrder`, `renderOrder`, then MATERIAL ID, and only then front-to-back: two opaque objects with different materials are NOT depth-ordered unless `renderOrder` says so | `src/renderers/webgl/WebGLRenderLists.js` lines 1-47, 107-153; `WebGLRenderer.js` lines 1160-1164, 1339-1355 |
| Consequence: with a handful of big instanced objects, set `renderOrder` by hand so that what is nearest and covers most pixels is drawn first (cockpit, then near cells, mid cells, far cells, and the vessel wall LAST), which is the front-to-back order Meta asks for; within one `InstancedMesh`, order the instance buffer near-to-far once at build time (lanes do not change distance, Q4 4c) | inference from the row above and from Meta's overdraw guidance (7b) |
| A transparent `DoubleSide` material is drawn twice (back faces, then front faces) unless `forceSinglePass` is true | `WebGLRenderer.js` lines 1584-1600 |
| `material.alphaToCoverage = true` enables `gl.SAMPLE_ALPHA_TO_COVERAGE` for that material; with `alphaTest` set as well, the shader sharpens the edge to about one pixel: `diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a )`. The material stays in the OPAQUE list (it is not `transparent`), writes depth and is sorted front-to-back. Docs: "Can only be used with MSAA-enabled contexts" | `src/renderers/webgl/WebGLState.js` lines 741-743; `ShaderChunk/alphatest_fragment.glsl.js`; `WebGLPrograms.js` line 250; r165 docs https://raw.githubusercontent.com/mrdoob/three.js/r165/docs/api/en/materials/Material.html (accessed 2026-12-03) |
| `material.alphaHash = true`: "alpha hashed transparency, an alternative to transparent or alphaTest"; the shader discards when `diffuseColor.a < getAlphaHashThreshold( vPosition )`, a noise threshold anchored to the object-space position (so the pattern is the same in both eyes and sticks to the surface). Opaque list, depth write, no sorting | `ShaderChunk/alphahash_fragment.glsl.js`; `alphahash_pars_fragment.glsl.js`; r165 Material docs (same URL) |
| `premultipliedAlpha` is a blend-function switch plus one multiply (`premultiplied_alpha_fragment`); it matters for additive-over-alpha layers and for textures with soft edges, not for performance | `WebGLState.js` `setBlending`; `ShaderLib/meshphysical.glsl.js` line 225 |
| The XR framebuffer is 4x MSAA when the renderer was created with `antialias: true` (`samples: attributes.antialias ? 4 : 0`). It is rendered through `WEBGL_multisampled_render_to_texture` only when the extension is present AND the projection layer supplies no depth texture (`glProjLayer.ignoreDepthValues` true); with a depth texture r165 disables the extension for that target, logs "Render-to-texture extension was disabled because an external texture was provided", renders into multisampled renderbuffers and resolves with one `blitFramebuffer` per frame. Which case applies on the 3S is unread (CL-39, E-R3-01). [corrected by fact-check 2026-12-03: was "rendered through `WEBGL_multisampled_render_to_texture` when present"] | `WebXRManager.js` lines 345-349, 722-725; `WebGLRenderer.js` lines 2185-2208; `src/renderers/webgl/WebGLTextures.js` lines 8, 1906-2019, 2027-2033; sibling R2 Q5 5a |

**7b. Guidance from the platform owner (documented)**

- Overdraw: "you should strive to only render to each fragment or pixel on the screen exactly once"; transparent objects
  are drawn back-to-front and particles make repeated fragment work "much worse" (paraphrase of the same section); stop
  drawing objects once "they're completely faded out" (Meta, https://developers.meta.com/horizon/documentation/web/webxr-perf-bp/,
  accessed 2026-12-03).
- Alpha cut-outs and MSAA: "MSAA also doesn't apply to Alpha Cutout materials since the clip happens per pixel";
  alpha-to-coverage lets the fragment shader choose how many of the MSAA samples a pixel covers; opaque replacements for
  blended quads fix aliasing and remove "a case of overdraw" (Trevor Dasch, Meta/Oculus developer blog, 2019-08-22,
  https://developers.meta.com/horizon/blog/common-rendering-mistakes-how-to-find-them-and-how-to-fix-them/, accessed
  2026-12-03; written for native engines).
- Arm, for VR assets: "Alpha to Coverage (ATOC) can help reduce aliasing" at object edges, and it avoids the polygon
  sorting that alpha blending needs (paraphrase) (Joe Rozek, Arm, on the Meta developer blog, 2020-10-02,
  https://developers.meta.com/horizon/blog/top-tips-from-arm-for-vr-asset-optimization/, accessed 2026-12-03).
- 4x MSAA gives alpha-to-coverage only five coverage levels (0 to 4 samples: arithmetic), so a slow fade shows steps; an
  ordered or noise dither on alpha before coverage hides them. One developer reports "severe banding" from
  alpha-to-coverage alone (Unreal forum thread seen as a search result; opinion).
- Two r165 details found in self-check: (1) a material with `alphaToCoverage` is compiled without the `OPAQUE` define
  (`WebGLPrograms.js` line 250), so it writes its real alpha into the eye buffer; in an opaque immersive-vr session the
  compositor should ignore it, but that is exactly the kind of thing to look at in E-R3-07. (2) `alphaHash` hashes the
  untransformed vertex position (`begin_vertex.glsl.js`: `vPosition = vec3( position )`), so every instance of an
  `InstancedMesh` shows the same dither pattern; a per-instance offset needs a shader patch.

**7c. What to use where (opinion, derived from 7a and 7b)**

| Need | Technique | Why |
|---|---|---|
| Cell bodies, platelets, wall, plaque, fibrin | Opaque, depth write on, front-to-back | Early depth rejection limits overdraw; no sorting; correct intersections for free |
| Cells fading in at the population wrap-around or between LODs | Fog first (Q6). If a fade is still needed: `alphaHash` or dithered alpha-to-coverage on the same opaque material | No blending, no sort, keeps depth |
| Soft edge of the comfort vignette, cut-out shapes, fibrin ribbon edges | `alphaTest` + `alphaToCoverage` | Edge anti-aliased by MSAA at opaque cost |
| Cockpit canopy glass | One additive reflection shell (`AdditiveBlending`, `depthWrite: false`, `forceSinglePass: true`), sibling R2 recipe A (Q7 there) | Order-independent; one layer of overdraw over the whole view, so keep its shader trivial |
| Plasma specks, glints, dye in the "Dye" task | Additive, `depthWrite: false`, `depthTest: true` | Order-independent |
| Thrombus and plaque interior "see-inside" views | Cut-away geometry or a hashed-alpha fade, not blending | Stacked blended shells are the worst case for overdraw and sorting |
| UI panels | Opaque backing wherever the design allows; blended only for rounded corners, or alpha-to-coverage edges | Sibling R2 found 50 transparent meshes in its scene, mostly panels and glass |

- Depth-write strategies for the remaining blended objects: `depthWrite: false` always; set `renderOrder` explicitly
  (glass after specks, UI last) so the order never depends on bounding-sphere centres; keep them `FrontSide` or
  `forceSinglePass` to avoid the hidden double draw.
- Claim type: 7a documented (source); 7b documented (native-engine guidance applied to WebXR, plus one opinion); 7c
  opinion. Unknown: alpha-to-coverage and `alphaHash` appearance at 4x MSAA under fixed foveation on the 3S (E-R3-07).

### Q8 Anti-aliasing, foveation and resolution

- Answer: Sibling R2 Q5 already established the mechanics (4x MSAA fixed by r165 when `antialias: true`; scale set before
  the session; foveation 1.0 by default; pixel ratio ignored in a session). What this report adds: Meta's own MSAA cost
  figures, the meaning of the foveation levels, the consequence for a scene made of fine moving detail, and the
  dynamic-resolution options. Recommended starting point for this lesson: `antialias: true`, framebuffer scale 1.0 to 1.1,
  foveation about 0.5 while cells and text share the view, decided by E-R3-08 on the headset.

| Topic | Finding | Source (accessed 2026-12-03) | Type |
|---|---|---|---|
| MSAA sample count | r165 hard-codes 4 samples on the projection-layer path (capped by the device's `MAX_SAMPLES`, `WebGLTextures.js` 2021-2025); there is no API for 2x. Without `antialias` it is 0. On the `XRWebGLLayer` fallback path the browser chooses the count [added by fact-check 2026-12-03] | r165 `WebXRManager.js` lines 282-308, 348; sibling R2 Q5 5a | documented |
| MSAA cost | "the overall overhead of using MSAA ranges from 0.5 ms to 1.5 ms per frame"; "approximately 10-15% in time overhead" for a medium-complexity app at 4x; "you should almost always use MSAA ... however you should not go over 4x". Also: "internal benchmarks show that 4x MSAA is extremely cheap on VR devices", because the multisampled tile stays in on-chip memory; a triangle that covers all samples of a pixel runs its fragment shader once | Meta, "Multisample Anti-Aliasing Analysis for Meta Quest", https://developers.meta.com/horizon/documentation/native/android/mobile-msaa-analysis/ (`last_updated` 2026-11-04); Meta, "Mobile GPUs and Improved Algorithms", https://developers.meta.com/horizon/documentation/native/android/gpu-improved-algorithms/ (`last_updated` 2024-08-16) | documented (native measurements, device generation not named) |
| MSAA and many small triangles | MSAA shades once per triangle per pixel, so pixels crossed by several triangle edges (dense distant cells) are shaded several times; small triangles also raise binning cost. This is a second reason, beside vertex count, to cut far-tier geometry and let fog remove sub-pixel cells | inference from the two Meta pages above and Q2 2c | inference |
| Framebuffer scale | Each step costs fragments quadratically (1.1 = +21 %, 1.2 = +44 %); "0.8 or 0.9" only as a last resort when fragment-bound; one developer needed 1.35 or more on a Quest 3 for crisp fonts | sibling R2 Q5 5b; Meta, https://developers.meta.com/horizon/documentation/web/webxr-perf-workflow/ (`last_updated` 2026-07-21); https://discourse.threejs.org/t/vr-web-applications-font-rendering-issues-bitmap-vs-sdf/93545 (2026-08-16, opinion) | documented + opinion |
| Fixed foveation: what it is | "FFR is implemented by controlling the resolution of individual render tiles on the GPU"; edge tiles are rendered at lower resolution (down to "1/4 resolution" in the outer zone on the documented maps). Levels: Low, Medium, High, High Top. The browser maps a 0-1 number onto them; the break-points are not published | Meta, https://developers.meta.com/horizon/documentation/unity/os-fixed-foveated-rendering/ (`last_updated` 2026-10-07); Meta, https://developers.meta.com/horizon/documentation/web/webxr-ffr/ | documented |
| Fixed foveation: what it saves | Fragment work only (resolution of tiles); nothing for vertex or CPU load. Meta's example figures: "about 6.5%" gain at Low, "11.5%" at Medium, "21%" at High, "up to 25%" for pixel-heavy apps; apps with simple shaders "may see a net loss at Low" (paraphrase). Example device and year not stated on the page | same Unity FFR page | documented (native, old example) |
| Fixed foveation: artefacts | "Applications using FFR should aim to place high-contrast items, such as text, in the center of the frame"; many developers use High everywhere, which the page calls noticeably harmful to visuals (paraphrase); turn it off on text-heavy menus; avoid changing level often within a scene. The 3S has no eye tracking, so the sharp zone is fixed to the lens centre | same page; sibling R2 Q5 5c | documented |
| Consequence for this lesson | The cockpit's side panels and the fast cells "in the periphery" (comfort rule in AGENTS.md) sit exactly where foveation is strongest. Fine high-contrast moving detail (cell rims, fibrin threads) in a quarter-resolution tile will shimmer. Either keep the periphery low-contrast (fog helps) or run foveation at a medium value. Only the headset can show which | inference | opinion |
| Changing foveation at run time | Allowed (`fixedFoveation` "can ... adjust it dynamically at runtime"; r165 `renderer.xr.setFoveation()` writes it at any time), so the lesson can use a lower value in text-heavy steps and a higher one in the dense-flow steps, changing only at fades | Meta web FFR page; r165 `WebXRManager.js` lines 640-657 | documented |
| Dynamic resolution, option 1: viewport scaling | WebXR defines `XRView.requestViewportScale( scale )` and `XRView.recommendedViewportScale` (render into a sub-rectangle of the same buffer, changeable per frame). MDN marks it experimental; a spec-conformant browser may ignore it. Quest Browser support: NOT FOUND. r165 never calls it (no occurrence in `src/`) | https://developer.mozilla.org/docs/Web/API/XRView/requestViewportScale (seen as search result); grep of r165 `src/` | documented (API) / not found (support) |
| Dynamic resolution, option 2: restart the session | `setFramebufferScaleFactor` only applies to a new session (r165 warns "Cannot change framebuffer scale while presenting") | r165 `WebXRManager.js` lines 196-206 | documented |
| Dynamic resolution, option 3: content scaling | Lower `mesh.count` of the mid and far cell tiers, pull the fog `far` distance in, raise foveation: all are uniform or integer changes with no recompilation, and can be driven by a frame-time governor | Q2 2a, Q6 6a, row above | inference; recommended |
| Frame-rate fallback | `session.updateTargetFrameRate( 72 )` if 90 cannot be held (sibling R2 Q9) | sibling R2 | documented (API) |

- Claim type: per row. Every recommended value is a starting point for E-R3-08.

### Q9 Why full-screen post-processing is expensive on a tile-based GPU in WebXR, and in-material substitutes

- Answer: On the Quest's tile-based GPU a post-process is not "one more quad". It forces the scene into an intermediate
  texture that must be written out of tile memory (a resolve), read back at roughly ten times the cost of on-chip reads,
  and it takes the scene out of the swapchain image, the only place where MSAA and fixed foveation apply. In three.js r165
  it also disables per-material tone mapping (non-XR targets get `NoToneMapping`) and `EffectComposer` has no WebXR code
  path at all. Every effect the lesson needs (glow, depth cueing, grading, vignette) has an in-material or in-geometry
  substitute.

**9a. The mechanism (documented)**

| Fact | Source (accessed 2026-12-03) |
|---|---|
| The frame is cut into tiles (Meta's example: a 1440 x 1584 image into 135 tiles of 96 x 176); each tile is rendered in on-chip memory of "1-5 megabytes", then "sent to system memory" [corrected by fact-check 2026-12-03: was "about a megabyte"] | Meta, "Mobile GPUs and Tiled Rendering", https://developers.meta.com/horizon/documentation/native/android/gpu-tiled/ (`last_updated` 2024-08-16) |
| A texture written by one pass "must be _resolved_ before it can be read from in a following pass"; "Reading from a texture in main memory is ~1 order of magnitude slower than reading from a texture tile in GPU memory"; using a previous pass's output as input (bloom, blur, tone mapping) "creates several inefficiencies in mobile GPUs" | Meta, "Mobile GPUs and Impaired Algorithms", https://developers.meta.com/horizon/documentation/native/android/gpu-impaired-algorithms/ (`last_updated` 2024-08-16) |
| Fixed foveation and MSAA "only apply when rendering directly into the swapchain texture"; in the browser: "FFR only applies when rendering to the final frame buffer", and switching targets mid-frame "will cause FFR (and MSAA) to not work" | same page; Meta, https://developers.meta.com/horizon/documentation/web/webxr-ffr/ |
| Resolve cost grows with the number of tiles and is a fixed cost per GPU level, independent of scene load | Meta, MSAA analysis (URL in Q8) |
| r165: any render target other than the canvas or the XR target is compiled with `NoToneMapping` and linear output, so a composer chain needs its own output pass | sibling R2 Q1 1a, CL-08 (`WebGLPrograms.js` lines 164-172) |
| r165 `examples/jsm/postprocessing/` contains no reference to `renderer.xr` (grep, 0 matches); community threads report `EffectComposer` not working, or showing black, in WebXR sessions | grep of the installed addon folder; https://discourse.threejs.org/t/webxr-not-working-with-effectcomposer/47761 and https://discourse.threejs.org/t/post-processing-in-webxr/69951 (seen as search results; opinion) |
| No published millisecond figure for a full-screen pass in the Quest Browser was found | - |

- Size of the problem (arithmetic, an inference): at the assumed 1680 x 1760 per eye, one full-screen pass shades about
  5.9 million fragments per frame at full rate, with no foveation saving, on top of the resolve. A bloom chain is several
  such passes at decreasing sizes.

**9b. In-material and in-geometry substitutes (opinion, built on documented mechanisms)**

| Effect wanted | Substitute | Cost |
|---|---|---|
| Bloom / glow around bright things (dye, activated platelets, scanner beam, stent highlight) | (1) A camera-facing additive halo quad per glowing object (instanced, soft radial texture or analytic falloff, `depthWrite: false`); (2) a rim / emissive term in the object's own shader (Q5); (3) for lines and beams, a wider additive ribbon behind the core | Overdraw limited to the halo's area; 1 draw call per eye for all halos |
| Depth of field | Fog and LOD: distant cells lose contrast and detail, which reads as depth without blur | already paid |
| Tone mapping and grading | Per-material tone mapping and `CustomToneMapping` (Q6 6b) | a few ALU per fragment |
| Vignette, comfort tunnel | Geometry attached to the cockpit or head (Q6 6b) | periphery only |
| Heat-haze / refraction of plasma | Not available without reading the frame; drop it. A subtle animated normal perturbation on the canopy's reflection shell gives a hint of fluid | a few ALU on one layer |
| Screen fade between scales (comfort rule) | A small sphere or quad around the head with an opaque colour and animated alpha (or the XR compositor's own fade if exposed); during the fade nothing else needs to render | one full-view layer for the fade's duration |
| Motion blur for fast central flow | Stretch far-tier cells along the flow direction in the vertex shader and lower their contrast; fog hides the rest | free |

- Claim type: 9a documented; 9b opinion.

### Q10 Textures and memory; shader-compile hitches

- Answer: Sibling R2 Q8 and Q11 hold for this project unchanged: KTX2 is Meta's recommended format, r165's `KTX2Loader`
  supports it, canvas textures are uncompressed and must be uploaded before the session, and all compiling must happen
  before "Enter VR". What is specific here: the lesson is mostly procedural, so most textures will be GENERATED at load.
  Generate them small, single- or two-channel where possible, as tiling data textures; reserve KTX2 for the few imported CC0
  maps; and keep the shader count tiny (a handful of hand-written cell and wall programs), which makes the warm-up short.
  No texture-memory limit for the Quest Browser is published; the sibling's "256 MB" figure was marked Unverifiable there.

| Topic | Finding | Source (accessed 2026-12-03) | Type |
|---|---|---|---|
| KTX2 target formats in r165 | `KTX2Loader` picks by extension: UASTC -> ASTC 4x4 when `WEBGL_compressed_texture_astc` is present (`priorityUASTC: 1`); ETC1S -> ETC2 when `WEBGL_compressed_texture_etc` is present (`priorityETC1S: 1`; ETC1S is never sent to ASTC, `priorityETC1S: Infinity`). Which of these the Quest Browser exposes is not documented; read it on the headset | r165 `examples/jsm/loaders/KTX2Loader.js` lines 138-160, 575-645 (installed copy); sibling R2 Q8 8a | documented / not found |
| ETC1S vs UASTC | ETC1S for colour with flat areas (smallest files); UASTC for normal maps and packed data (higher quality, larger). Dimensions multiple of 4, mip chain in the file | sibling R2 Q8 8b (Khronos KTX Artist Guide) | documented |
| ASTC block size | Arm's asset tips for VR suggest to "start at 5x5 or 6x6" ASTC blocks; note that the Basis UASTC path in three.js transcodes to 4x4 only, so larger blocks would need natively encoded ASTC KTX2 files | Joe Rozek (Arm), Meta developer blog, 2020-10-02, https://developers.meta.com/horizon/blog/top-tips-from-arm-for-vr-asset-optimization/ ; r165 `KTX2Loader.js` format table | documented + inference |
| GPU memory per texture (arithmetic from format block sizes; inference) | 1024 x 1024 with mips: RGBA8 5.3 MiB; RG8 2.7 MiB; R8 1.3 MiB; ASTC 4x4 (8 bits per pixel) 1.3 MiB; ETC2 RGB (4 bits per pixel) 0.7 MiB | arithmetic | inference |
| Texture size ceiling | "Avoid textures larger than 2048x2048" (Meta developer-tools guidance, reliability discussed in sibling R2 Q9 9b); `MAX_TEXTURE_SIZE` on the device not found | sibling R2 CL-03 | documented rule of thumb |
| Texture-memory limit of a Quest Browser tab | NOT FOUND. Only a native per-app figure exists (sibling R2 Q9). Plan for a small footprint and measure with `renderer.info.memory.textures` plus OVR Metrics "Available memory" (Q12) | sibling R2 | not found |
| Mipmaps | Required for every tiling or distant texture: without them a wall texture seen at a grazing angle down the vessel aliases badly ("the crunchy look of texture aliasing", Arm tips above). r165 generates them for uncompressed textures by default; compressed files must carry them. Anisotropy 2-4 on the wall (it is the grazing-angle surface of this scene); the device maximum is unread | Arm tips (URL above); sibling R2 Q8 8d | documented + opinion |
| Procedural textures generated at load | Three routes: (1) `DataTexture` from a typed array computed in JavaScript (noise, Voronoi cell pattern, thickness ramps); choose `RedFormat` / `RGFormat` to cut memory by 4x / 2x; (2) `CanvasTexture` for anything with text or vector shapes; (3) render a generator shader once into a `WebGLRenderTarget` before the session and use its texture (fast, mip-mappable with `generateMipmaps`), which is the right route for expensive noise. All three are uncompressed. Generation time on the headset is unmeasured: do it behind the loading screen and time it | r165 `DataTexture`, `CanvasTexture`, `WebGLRenderTarget` APIs; sibling R2 Q8 8f for upload cost | documented API, opinion on choice |
| Noise in the fragment shader vs a noise texture | Multi-octave procedural noise per fragment is many ALU instructions on every covered pixel in both eyes; one fetch from a small tiling noise texture is the usual mobile substitute. No Adreno measurement found | inference from Meta's fragment-cost guidance (Q7 7b) | opinion |
| Canvas-texture uploads during the session | Whole-canvas `texImage2D` on the main thread per `needsUpdate` (sibling R2 Q8 8f; this project's `PERF_BUDGET.md` already records a 2048 x 1024 re-upload on hover as a defect). Keep live canvases small (512 px class), update at most on a state change, never per frame | sibling R2; `docs/agent/PERF_BUDGET.md` | documented mechanism |
| Shader compile hitches | Program = one per distinct define set (sibling R2 Q11 11a). In this lesson the variants to pre-build are: each cell shader x {fog on}, wall, plaque, fibrin, halo, UI, cockpit materials, controller models. Anything that changes the key at run time (toggling `scene.fog`, tone mapping, light count, adding `instanceColor` or a morph texture to an `InstancedMesh` after first render, flipping `transparent`) compiles in the session | r165 `WebGLRenderer.js` lines 1836-1866 (instancing, instancing colour and morph are checked per object and force a new program); sibling R2 Q11 | documented |
| Pre-compiling | `await renderer.compileAsync( scene, camera )` (r165 `WebGLRenderer.js` line 997) then `renderer.initTexture()` for each texture (line 2734) and one render of everything to the canvas, all before the session; scenes 1-4 must each be compiled, including hidden objects, or built and compiled during the fade between scenes with `compileAsync( object, camera, scene )`. Without `KHR_parallel_shader_compile` r165 marks every program "ready" at once (`WebGLProgram.js` 1017-1020), so the promise resolves after about 10 ms (`WebGLRenderer.js` 1044-1051) WITHOUT waiting for the link; the stall then happens at the first draw that uses each program (`onFirstUse` queries `LINK_STATUS`, `WebGLProgram.js` 892-904). The one canvas render is therefore the step that really warms the programs, and all of it belongs behind a loading screen or a fade. [corrected by fact-check 2026-12-03: was "the call still blocks (line 1037)"] | r165 source as cited; sibling R2 Q11 11d, CL-18, CL-19 | documented |

- Risk note (opinion, one forum report): a Quest 3S owner reported that a headset OS update on 2026-07-08 broke WebGL
  initialisation of a WebXR streaming client until further notice, with no Meta reply in the thread
  (https://communityforums.atmeta.com/questions-and-discussions-26/quest-3s-v2-5-update-broke-webxr-webgl-render-init-fails-in-browser-regression-179133,
  accessed 2026-12-03). Not three.js, cause unknown; it is a reason to re-run the device checks after any headset update
  and to freeze updates in the week before the lesson (an R7 topic).
- Claim type: per row.

### Q11 Tubes, walls and plaque

- Answer: Draw the vessel as a few ring-segment meshes with a seamless cylindrical UV (angle, axial length), a small
  tiling normal + albedo pair generated at load for the endothelial cobblestone, and real geometric relief only in the two
  or three metres nearest the cockpit. Pulsation and plaque growth are analytic displacements in the vertex shader driven by
  uniforms and shared by everything attached to the wall. Use morph targets only for a sculpted hero plaque with at most
  two or three targets. Fibrin is instanced low-sided cylinders near the student and nothing but fog far away; GL lines are
  not usable. No measured cost for any of these on a Quest was found.

| Element | Options and r165 facts | Cost structure | Recommendation (opinion) |
|---|---|---|---|
| Long wall with cellular detail | (a) Tiling `normalMap` + colour map on a cylindrical UV: 1 fetch each (`normal_fragment_maps.glsl.js`), tangent frame from derivatives if no tangents. (b) `bumpMap`: 3 fetches per fragment (`bumpmap_pars_fragment.glsl.js` lines 17-19). (c) Triplanar: 3 fetches per map and blending; only needed when no UV exists. (d) Parallax occlusion: a fetch loop per fragment; not built into r165 | (a) cheapest; (c) 3x; (d) many x | (a). A tube has a natural seamless UV, so triplanar buys nothing. Meta: "use normal maps instead of geometric detail". Elongate the cell pattern along the flow if FACTS / R1 says endothelial cells align with flow |
| Near-field relief (nuclei bulges, cell borders within arm's reach) | Real displacement of a denser wall patch in the vertex shader from the same pattern function or a small `RedFormat` height texture (`displacementMap` does `transformed += normalize( objectNormal ) * ( texture2D( displacementMap, uv ).x * displacementScale + displacementBias )`, one vertex-stage fetch, and does NOT update the normal) | 1 vertex fetch, executed in binning too; denser mesh only near the cockpit | Normal-mapped walls at 0.5-2 m in stereo may read as flat wallpaper; whether they do is a headset judgement (E-R3-09). Keep a geometric near patch ready |
| Wall LOD | Split the tube along its axis into ring segments (each its own mesh, frustum-culled and fogged out individually) with radial segment counts falling with distance; avoid "long thin triangles" and "micro triangles ... 1-10 pixels" (Arm tips, Q10) | fewer vertices in the binning pass | 3 to 5 segments per scene |
| Pulsation | Vertex shader: move each wall vertex along its radial direction by `amplitude * pulse( uTime - z / waveSpeed )`; the same GLSL function must be applied to everything attached to the wall (plaque, adhered platelets, rolling white cells, fibrin anchors, the cell-free-layer boundary used by the flow field) | a few ALU per vertex | Put the function in one shared shader chunk. Amplitude and wave speed are FACTS numbers (R2), and the cockpit itself must NOT move (comfort rule) |
| Plaque growth over "40 years" | (1) Analytic bump: lumen radius `R( z, theta, age )` as a smooth function with a growth uniform; normals from its analytic derivative or two extra evaluations. (2) Morph targets: r165 stores targets in a float `DataArrayTexture` and reads one `texelFetch` per active target per vertex (two if normals are morphed), blending with uniform weights (`WebGLMorphtargets.js`, `morphtarget_pars_vertex.glsl.js`, `morphtarget_vertex.glsl.js`); influences are uniforms, so animating them compiles nothing. (3) `displacementMap` with an animated scale (no normal update) | (1) ALU only; (2) fetches in the vertex and binning stages; (3) 1 fetch | (1) for the lumen shape, because the SAME function must also steer the blood cells around the bulge (Q3 3b) and that needs a formula, not a mesh. (2) for sculpted surface character of the hero plaque (cap texture, rupture flap), 2-3 targets |
| Plaque interior (lipid core, foam cells, cap) | Separate opaque meshes revealed by a cut-away or hashed-alpha fade (Q7), not nested transparent shells | opaque cost | as stated |
| Fibrin mesh | (a) `THREE.Line` / `LineSegments`: "on most platforms linewidth will always be `1`", i.e. one-pixel hairlines that do not scale with distance and alias in VR. (b) Fat lines (`Line2` / `LineMaterial`, optional `worldUnits`): instanced quads, unlit, heavier shader. (c) Instanced cylinders (5-6 sides, one `InstancedMesh`, per-instance matrix or two endpoints as attributes, lit, depth-correct). (d) Camera-facing ribbons with a cylinder normal faked in the fragment shader (2 triangles per segment) | (c) about 10-12 triangles per segment; (d) 2 | (c) within a few metres, where threads must intersect cells correctly and catch light; (d) or fog beyond. Avoid long thin triangles: cap segment length to a few thread diameters on screen. Growth: a per-instance birth-time attribute scales each segment in the vertex shader, so the clot weaves itself with one uniform |
| Stent | A few hundred instanced strut segments or one merged mesh; metal `MeshStandardMaterial` with the scene's single light; deployment as a radial scale uniform | small | one draw call per eye |

  Sources: r165 shader chunks named in the table (installed copy, https://github.com/mrdoob/three.js/tree/r165);
  r165 docs, `LineBasicMaterial.linewidth`, https://raw.githubusercontent.com/mrdoob/three.js/r165/docs/api/en/materials/LineBasicMaterial.html
  (accessed 2026-12-03); r165 `examples/jsm/lines/LineMaterial.js` (`worldUnits`); Meta impaired-algorithms page (Q9);
  Arm tips via the Meta blog (Q10).
- Claim type: source facts documented; every recommendation is opinion pending E-R3-09 and the R1 / R2 content facts.

### Q12 Measuring on the device

- Answer: Four layers of tooling exist; none needs a native build. (1) In-page JavaScript timing (already planned as
  `?fps=1`) gives CPU frame cost and dropped-frame detection but not GPU time. (2) OVR Metrics Tool gives the compositor's
  view: real FPS, stale frames, app GPU time, CPU and GPU utilisation and level, foveation level, eye-buffer size. (3) Chrome
  DevTools over USB (`chrome://inspect`) gives the console, a JS profiler and tracing. (4) `ovrgpuprofiler` over `adb shell`
  gives vertex-versus-fragment split and render-stage traces. GPU timer queries from JavaScript are very unlikely to be
  available. Every item needs the owner with a headset and a USB cable; none can be run by an agent.

| Tool | What it tells | What it cannot tell | Source (accessed 2026-12-03) | Type |
|---|---|---|---|---|
| In-page: `performance.now()` around simulation, lesson logic and `renderer.render`; the timestamp argument of the XR animation-frame callback for frame intervals; `renderer.info.render.calls` / `.triangles`, `renderer.info.programs.length`, `renderer.info.memory`; `session.frameRate` | Main-thread ms per subsystem; intervals longer than 1.5 frames = missed frames; draw calls and triangles actually submitted (both eyes); whether something compiled in VR | GPU time (WebGL calls return before the GPU works); whether the compositor reprojected a frame. Timer resolution in the browser may be coarsened; not checked for the Quest Browser | r165 `WebGLRenderer.info`; sibling R2 Q11 11d step 9; Meta, https://developers.meta.com/horizon/documentation/web/webxr-frames/ | documented API |
| `EXT_disjoint_timer_query_webgl2` (GPU time per draw range from JavaScript) | Would give per-pass GPU ms | Reported on 0.42 % of Android browsers in a public survey (65.39 % overall; no Quest row, no date range); a search summary of MDN compatibility data says Chrome for Android removed the WebGL 1 version in Chrome 65 citing the "GLitch" attack. Expect it to be absent; check with `renderer.extensions.has( 'EXT_disjoint_timer_query_webgl2' )` | https://web3dsurvey.com/webgl2/extensions/EXT_disjoint_timer_query_webgl2 ; Khronos registry https://registry.khronos.org/webgl/extensions/EXT_disjoint_timer_query_webgl2/ (seen as search result) | measured (survey) / not found for Quest |
| OVR Metrics Tool (free app from the Meta Horizon Store; overlay "over running apps" or CSV) | "Average FPS", "Stale Frame Count", "App GPU Time", "GPU Utilization", "CPU Utilization", "CPU level", "GPU level", "Foveation level", "Eye buffer width" / "height", "Early Frame count", "Available memory" (stat names as listed by Meta). Meta's WebXR pages recommend it for browser content | Per-object or per-pass cost; which code is slow. The page does not say that every stat is valid for the Browser: confirm that "App GPU Time" and the eye-buffer size refer to the WebXR session (E-R3-01) | Meta, https://developers.meta.com/horizon/documentation/native/android/ts-ovrmetricstool/ (`last_updated` 2026-11-25); Meta, https://developers.meta.com/horizon/documentation/web/webxr-perf-tools/ (undated) | documented |
| Chrome DevTools remote debugging: headset in Developer Mode, USB, `adb devices`, then `chrome://inspect/#devices` on the computer, "inspect" on the tab | Console and errors, live `renderer.info`, JS CPU profile, memory snapshots; "trace" for `com.oculus.browser` with the "xr.debug" category: "the frame time taken on CPU as well as the Phase Sync period marked" | GPU cost per draw; profiling itself slows the page, so absolute numbers under the profiler are not the shipping numbers (opinion) | Meta, "Debug Browser content", https://developers.meta.com/horizon/documentation/web/browser-remote-debugging/ (`last_updated` 2026-07-22); Meta perf-tools page (above) | documented |
| `ovrgpuprofiler` (`adb shell`, part of the headset runtime) | "a real time view into what percentage of the frame is spent on vertex processing vs. fragment shading"; render-stage traces (`-t`): fewer stages confirm that foveation is active | Needs the extended mode switched on and the browser restarted; output is per render stage, not per three.js object | Meta perf-tools page; Meta FFR page (Q1) | documented |
| A/B switches in the page (cheapest diagnostic) | Meta's method: stop rendering to test CPU-bound ("If the app's framerate is not affected ... the app is likely CPU bound"); drop the render scale to test vertex- versus fragment-bound. In this project: URL flags for instance count, LOD mix, fog distance, foveation, scale, MSAA off | Only relative changes | Meta, https://developers.meta.com/horizon/documentation/web/webxr-perf-workflow/ (`last_updated` 2026-07-21) | documented |
| RenderDoc (Meta fork) | Draw order, depth-test overlay, "Tile Timeline" of binning and per-bin time | Whether it can capture the Quest Browser's WebXR frames was not found; documented for native apps | Meta gpu-tiled page (Q9); Meta perf-workflow page | documented (native) / not found (browser) |

- Recommended measurement protocol (opinion): fixed camera pose and fixed scene state per run; 30 s per configuration; log
  average and worst frame interval, missed-frame count, `renderer.info` counts and the OVR Metrics FPS / stale frames /
  App GPU time read off the overlay; change one variable per run. Results go to `docs/agent/DEVICE_CHECKS.md` (main session).
- Claim type: per row.

## Claims table

Every number or factual statement the recommendations depend on, most decision-relevant first. "r165 source" means the
installed `node_modules/three` 0.165.0, the same files as https://github.com/mrdoob/three.js/tree/r165. All URLs were
accessed 2026-12-03. The verdict column was filled on 2026-12-03 by an independent agent that did not write the report
(T-002): every r165 reference was re-read in the installed `node_modules/three/src` (not the minified build) and every
URL was opened again unless the verdict says "snippet only". CL-37 to CL-40 were added by that agent.

| id | claim | source | fact-check verdict |
|---|---|---|---|
| CL-01 | In an XR session r165 renders the scene once per eye (`renderScene` per `camera.cameras[i]`); an `InstancedMesh` is one `drawArraysInstanced` / `drawElementsInstanced` call per eye regardless of instance count | r165 source `src/renderers/WebGLRenderer.js` lines 864-866, 1196-1220; `src/renderers/webgl/WebGLBufferRenderer.js` lines 19-27 | Confirmed - read `WebGLRenderer.js` 864-866 (`renderer.renderInstances( drawStart, drawCount, object.count )`) and 1196-1220 (`renderScene` looped over `camera.cameras`); `WebGLBufferRenderer.js` 19-27 is `drawArraysInstanced`; reference added: `drawElementsInstanced` is in `WebGLIndexedBufferRenderer.js` 28-36. Grep of `src/` for "multiview", "OVR_", "OCULUS" (case-insensitive): 0 multiview hits (only the `OculusBrowser` user-agent test, `WebGLTextures.js` 9). Note: the scene-graph walk, sorting and buffer updates run once per frame, only submission is per eye (2026-12-03) |
| CL-02 | r165 `InstancedMesh` is frustum-culled as a whole against `object.boundingSphere`, which is computed once on first use from the instance matrices and never refreshed automatically; instances moved by the vertex shader are invisible to it | r165 source `src/math/Frustum.js` lines 79-99; `src/objects/InstancedMesh.js` lines 75-104; `WebGLRenderer.js` line 1334 | Confirmed - `Frustum.js` 79-99 (uses `object.boundingSphere` when defined, computes only when `null`); `InstancedMesh.js` 34 (`null`), 75-104 (loop over `count` matrices); `WebGLRenderer.js` 1334. No other call site recomputes it. Added detail: in XR the test is done once per frame against the combined `ArrayCamera` frustum (`_frustum` set at 1133-1134 from the XR camera), not per eye (2026-12-03) |
| CL-03 | Instances of an `InstancedMesh` are not depth-sorted; the mesh is one render item. Opaque render items are sorted by `groupOrder`, `renderOrder`, material id, and only then depth | r165 source `src/renderers/webgl/WebGLRenderLists.js` lines 1-47, 107-153; `WebGLRenderer.js` lines 1339-1378 | Confirmed - `WebGLRenderLists.js` 1-25 `painterSortStable`: `groupOrder`, `renderOrder`, `material.id`, `z`, then `id`; 27-47 transparent: `groupOrder`, `renderOrder`, `z` descending, `id`. One `currentRenderList.push` per object (`WebGLRenderer.js` 1378), z from the bounding-sphere centre (1341-1355). No per-instance code anywhere in `src/renderers` (2026-12-03) |
| CL-04 | `instanceMatrix` is 16 floats (64 bytes) per instance; when `needsUpdate` is set the whole array is re-uploaded with one `bufferSubData` unless `addUpdateRange` was used; attributes that never change are never re-uploaded | r165 source `InstancedMesh.js` line 27; `src/renderers/webgl/WebGLObjects.js` lines 22-42; `src/renderers/webgl/WebGLAttributes.js` lines 76-118, 169-187 | Confirmed - `InstancedMesh.js` 27; `WebGLObjects.js` 22-42 (once per frame per object); `WebGLAttributes.js` 76-118 (`bufferSubData( bufferType, 0, array )` when no ranges; one call per range otherwise), 169-187 (upload only when `data.version < attribute.version`); `BufferAttribute.js` 30 (`StaticDrawUsage`), 54-60 (`setUsage` only stores the hint used by `bufferData` at creation, `WebGLAttributes.js` 14, so it must be set before the first render), 62-66 (`addUpdateRange`). 16 x 4 B = 64 B: arithmetic correct (2026-12-03) |
| CL-05 | r165 `BatchedMesh` has no `addInstance`; each object stores its own vertices; per-object culling and sorting run on the CPU in `onBeforeRender`, which is called per eye; without `WEBGL_multi_draw` it falls back to one draw call per object | r165 source `src/objects/BatchedMesh.js` lines 138-139, 349-644, 993-1123; `WebGLBufferRenderer.js` lines 29-58; `WebGLRenderer.js` line 1577 | Confirmed - `BatchedMesh.js` method list (grep): `addGeometry` 349, `setGeometryAt` 493, `deleteGeometry` 610, `setInstanceCountAt` 636, `setMatrixAt` 743; no `addInstance`. Defaults 138-139; `onBeforeRender` 993-1123 loops over all objects, culls and sorts; called from `renderObject` (`WebGLRenderer.js` 1577), which runs per eye. Fallback loop `WebGLBufferRenderer.js` 35-41. Four `texelFetch` per vertex: `batching_pars_vertex.glsl.js` 11-14. Precision: `setInstanceCountAt` (636-646) does let one stored geometry be drawn N times, but all N copies share one `batchId` matrix, so it does not give per-cell transforms without a custom shader (2026-12-03) |
| CL-06 | The r165 core (`src/`) contains no transform-feedback code; it does accept an externally created buffer through `GLBufferAttribute` | grep of r165 `src/` (0 matches for "transformFeedback"); `WebGLAttributes.js` lines 148-165 | Confirmed - own grep of `node_modules/three/src` for `transformFeedback|TransformFeedback`: 0 matches; `WebGLAttributes.js` 148-165 takes `attribute.buffer` as-is for `isGLBufferAttribute`; `resetState` exists at `WebGLRenderer.js` 2758 (2026-12-03) |
| CL-07 | On Quest (tile-based GPU) the vertex shader runs "at least twice per-frame" per triangle (binning, then per tile); Meta advises to "use normal maps instead of geometric detail" | https://developers.meta.com/horizon/documentation/native/android/gpu-impaired-algorithms/ (`last_updated` 2024-08-16) | Confirmed - page opened 2026-12-03, `last_updated` 2024-08-16: "is run at least twice per-frame (once for binning, and once if that triangle fits in a single tile)"; "If possible, use normal maps instead of geometric detail"; the binning pass "only performs operations that affect the output position". The page's upper-bound formula carries a hidden "TODO: verify formula" comment, so only the "at least twice" lower bound is usable. Written for native apps; no Quest generation named |
| CL-08 | A texture written by one pass "must be _resolved_ before it can be read from in a following pass"; reading it from main memory is "~1 order of magnitude slower" than reading tile memory; FFR and MSAA "only apply when rendering directly into the swapchain texture" | same page | Confirmed - all three quotations found on the page (opened 2026-12-03). The "order of magnitude" is Meta's unreferenced statement, not a measurement we can inspect |
| CL-09 | In the Quest Browser, "FFR only applies when rendering to the final frame buffer"; switching render targets mid-frame "will cause FFR (and MSAA) to not work"; `fixedFoveation` is "a value between 0 and 1 that Browser will map to the available foveation level" (break-points unpublished) | https://developers.meta.com/horizon/documentation/web/webxr-ffr/ (undated) | Confirmed - page opened 2026-12-03 (no date on it): "a value between 0 and 1 that Browser will map to the available foveation level"; "FFR only applies when rendering to the final frame buffer"; "this will cause FFR (and MSAA) to not work"; run-time change allowed; session features `'low-'` / `'medium-'` / `'high-fixed-foveation-level'` listed. No break-points given |
| CL-10 | Quest 3S: Snapdragon XR2 Gen 2, 8 GB, LCD 1832 x 1920 per eye, 20 PPD, 96 x 90 degrees, up to 120 Hz, head and hand tracking only (no eye tracking) | https://developers.meta.com/horizon/resources/oculus-device-specs/ (`last_updated` 2026-10-23) | Confirmed - page opened 2026-12-03 (`last_updated` 2026-10-23): "Snapdragon" "XR2 Gen 2", "8 GB", "LCD", "1832x1920", "20 PPD", "96° horizontal" / "90° vertical", "120 Hz", "Head and hand tracking"; eye tracking is listed only for another device. The page names no GPU |
| CL-11 | The GPU of the XR2 Gen 2 is in the Adreno 740 family (third-party attribution; not stated by Meta's spec page) | search-result summary of https://www.uploadvr.com/quest-3s-specs/ and https://vrarwiki.com/wiki/Qualcomm_Snapdragon_XR2_Gen_2 (pages not opened) [corrected by fact-check 2026-12-03: neither page names the model; the only page found that does is https://en.wikipedia.org/wiki/Meta_Quest_3S (infobox "Adreno 740 @ 640 MHz", citing a comparison site)] | Unverifiable (model number); the citation is Refuted - both cited pages opened 2026-12-03: UploadVR says only "6-core GPU", vrarwiki says "Qualcomm Adreno GPU". Qualcomm's product page (https://www.qualcomm.com/products/mobile/snapdragon/xr-vr-ar/snapdragon-xr2-gen-2-platform, opened 2026-12-03) says "next gen Qualcomm Adreno GPU" with "2.5x higher GPU performance" than XR2 Gen 1 and no model. "Adreno 740" appears in a Wikipedia infobox only. Write "Adreno (XR2 Gen 2), model unconfirmed" until E-R3-01 prints the renderer string |
| CL-12 | "The `OCULUS_multiview` is available out-of-the-box in the Browser"; "the `OVR_multiview2` extension is behind the flag"; "a CPU usage reduction of 25% - 50% is possible"; stock three.js r165 `WebGLRenderer` has no multiview code | https://developers.meta.com/horizon/documentation/web/web-multiview/ (undated); sibling R2 CL-04 | Confirmed - Meta page opened 2026-12-03 (undated): all four quotations found, plus "Only CPU-bound experiences will benefit from multi-view" and "Multiview is an experimental feature". three.js: own grep of installed r165 `src/` = no multiview code; r187 `src/renderers/webxr/WebXRManager.js` fetched from https://raw.githubusercontent.com/mrdoob/three.js/r187/src/renderers/webxr/WebXRManager.js (2026-12-03) contains no "multiview" either. The 25-50 % is Meta's unreferenced figure for CPU-bound apps, not a measurement of three.js |
| CL-13 | Quest Browser 156.0 (2026-11-13) lists "Support for WebGPU in WebXR"; 157.0 (2026-11-18) is the latest listed version; three.js r187 (2026-10-30) is the latest three.js release | https://developers.meta.com/horizon/downloads/package/browser/156.0/ ; https://developers.meta.com/horizon/documentation/web/browser-release-notes/ ; https://api.github.com/repos/mrdoob/three.js/releases?per_page=3 | Confirmed - all three URLs opened 2026-12-03: the 156.0 package page lists "Support for WebGPU in WebXR" under New Features without "experimental" (page "Updated: Nov 13, 2026"); the release-notes index shows 157.0 (Nov 18, 2026) as newest and no rendering item in it; GitHub API: r187 published 2026-10-30, r186 2026-09-24, r185 2026-07-01, no multiview in the three bodies |
| CL-14 | Reported, Quest 2: about 2,600 un-culled instances of a detailed model ran at "about 55 FPS" as one `InstancedMesh` versus about 85 fps as separately culled meshes | https://vrmeup.com/devlog/devlog_10_threejs_instancedmesh_performance_optimizations.html (2024-01-17) | Confirmed as a report - page opened 2026-12-03: Quest 2, "about 2600 instances", "around 85 frames per second" naive versus "about 55 FPS" instanced, culling + LOD "almost doubled my frame rate". Reported / measured by a third party, Quest 2, 2024-01-17; triangles per instance, three.js version and resolution not stated, so it cannot be scaled to a 3S |
| CL-15 | Reported, Quest 1: instancing 2,000 spheres cut main-thread render cost "from 13ms to 1ms"; copying 2,000 matrices per frame had no measurable cost | https://surma.dev/things/omt-for-three-xr/ (2020-01-27) | Confirmed as a report - page opened 2026-12-03: "The cost of rendering 2000 balls went from 13ms to 1ms on the Oculus Quest by using instanced rendering"; the larger per-ball copy "has no measurable impact on performance". Measured by a third party, original Quest (72 Hz), 2020-01-27; the 13 ms is main-thread time, not GPU time |
| CL-16 | Meta's native-app guidance for Quest 3 / 3S is "1.3m-1.8m" triangles and 200-1000 draw calls per frame ("results may vary"); no browser figure is published by Meta | https://developers.meta.com/horizon/documentation/unity/unity-perf/ (`last_updated` 2024-10-30) | Confirmed - page opened 2026-12-03 (`last_updated` 2024-10-30): triangles "Quest 3, Quest 3S | 1.3m-1.8m", "internally-recommended ranges, but results may vary"; draw calls for Quest 3 / 3S 200-300 (busy simulation), 400-600 (medium), 700-1000 (light), "Your results may vary". Precision: Meta's WebXR pages give no budget, but one illustrative sentence exists (new CL-37). The page does not say whether triangles are counted per eye or per frame |
| CL-17 | No published measurement of instance or triangle capacity for three.js in the Quest Browser on an XR2 Gen 2 headset was FOUND (negative finding; wording corrected by fact-check 2026-12-03: was "exists") | searches of 2026-12-03 (Q2 2c) | Confirmed as "not found" - five further searches by the fact-checker on 2026-12-03 (three.js forum, Babylon.js forum, Wonderland / PlayCanvas / Needle, Meta WebXR pages, one extended search) returned only guidance figures, older headsets, a desktop benchmark and PC-tethered reports. Absence cannot be proven. What was found is added as CL-37, CL-38 and CL-40 |
| CL-18 | The resting red-cell profile is `z = +/- D0 sqrt(1 - 4r^2/D0^2) (a0 + a1 r^2/D0^2 + a2 r^4/D0^4)` with `D0` = 7.82 micrometres, `a0` = 0.0518, `a1` = 2.0026, `a2` = -4.491; it gives 0.81 micrometres at the centre and about 2.57 at the thickest point | https://arxiv.org/html/2307.14029v2 equation 1 (secondary quotation; cites Fung, Tsang, Patitucci 1981); thickness values are this report's arithmetic | Confirmed - arXiv page opened 2026-12-03: equation 1 has the prefactor `D0`, `D0` = 7.82 micrometres, `a0` = 0.0518, `a1` = 2.0026, `a2` = -4.491, citing Fung, Tsang and Patitucci 1981. Recomputed: centre 2 x 7.82 x 0.0518 = 0.810; at `r` = 0.35 `D0` the thickness is 2.566, and 2.560 at 0.34 and 0.36 `D0`, so the maximum is 2.57 (Appendix C). Still a secondary quotation: the 1981 paper was not opened by either agent |
| CL-19 | r165 fog is computed from view-space depth (`vFogDepth = - mvPosition.z`) and mixed in after tone mapping and colour-space conversion; the fog colour is converted to the output colour space; fog type is part of the program key but fog parameters are uniforms | r165 source `ShaderChunk/fog_vertex.glsl.js`, `fog_fragment.glsl.js`; `ShaderLib/meshphysical.glsl.js` lines 221-226; `src/renderers/webgl/WebGLMaterials.js` lines 23-34; `WebGLPrograms.js` line 301 | Confirmed - `fog_vertex.glsl.js` 4; `fog_fragment.glsl.js` 6, 10, 14; `meshphysical.glsl.js` 221-226 (order as stated); `WebGLMaterials.js` 23-38 with `UniformsUtils.js` 87-107 (XR target -> its texture colour space); program key: `WebGLPrograms.js` 300-302 (`fog`, `useFog`, `fogExp2`), pushed into the key at 444, 519, 521; defines at `WebGLProgram.js` 530-531, 720-721. `near` / `far` / `density` / `color` are uniforms (`WebGLRenderer.js` 2089-2091) (2026-12-03) |
| CL-20 | r165 `renderer.toneMapping = CustomToneMapping` routes every tone-mapped material through `CustomToneMapping( color )`, whose default body in `ShaderChunk.tonemapping_pars_fragment` returns the colour unchanged and can be replaced | r165 source `ShaderChunk/tonemapping_pars_fragment.glsl.js` line 199; `src/renderers/webgl/WebGLProgram.js` lines 103-141 | Confirmed - `tonemapping_pars_fragment.glsl.js` 199 (`vec3 CustomToneMapping( vec3 color ) { return color; }`); `WebGLProgram.js` 131-133 and 141 (emits `toneMapping( color ) { return CustomToneMapping( color ); }`); tone mapping is applied only for the canvas or the XR target (`WebGLPrograms.js` 164-172) and only to materials with `toneMapped` true. Replacing the chunk string is a practice, not a documented API (2026-12-03) |
| CL-21 | Wrap lighting is `max(0, (dot(L, N) + wrap) / (1 + wrap))`, "a cheap way to simulate scattering"; absorption through a thickness is `exp(-si * sigma_t)` | https://developer.nvidia.com/gpugems/gpugems/part-iii-materials/chapter-16-real-time-approximations-subsurface-scattering (GPU Gems, 2004) | Confirmed - page opened 2026-12-03: `float wrap_diffuse = max(0, (dot(L, N) + wrap) / (1 + wrap));`, "This is a cheap way to simulate scattering for skin shaders", `return exp(-si * sigma_t) * lightColor;`. Precision: the quoted phrase ends "for skin shaders" |
| CL-22 | three.js r165 ships an implementation of the GDC 2011 Barre-Brisebois / Bouchard translucency approximation as a single-pass Phong extension (one extra term per light, thickness from a map) | r165 source `examples/jsm/shaders/SubsurfaceScatteringShader.js` lines 8-13, 62-68 | Confirmed - file header 8-14 names the GDC 2011 talk; `RE_Direct_Scattering` at 62-68 (one `texture2D( thicknessMap, uv )`, one `normalize`, one `pow` per light), spliced into `lights_fragment_begin` at 70-80; built on `meshphong_frag`, no extra pass (2026-12-03) |
| CL-23 | r165 transmission: when at least one transmissive object is in view, `renderTransmissionPass` runs once per eye and redraws the opaque list into a 4x MSAA, mip-mapped, half-float target | r165 source `WebGLRenderer.js` lines 1200-1210, 1424-1550 (target options 1437-1440); sibling R2 CL-10 | Confirmed - `WebGLRenderer.js` 1200-1210 (per-camera loop), 1424-1550, target options 1436-1445 (`generateMipmaps: true`, `samples: 4`, `LinearMipmapLinearFilter`), `renderObjects( opaqueObjects, ... )` at 1497. Precision: the type is `HalfFloatType` only when `EXT_color_buffer_half_float` or `EXT_color_buffer_float` is present, otherwise `UnsignedByteType` (1438) (2026-12-03) |
| CL-24 | `material.alphaToCoverage` enables `SAMPLE_ALPHA_TO_COVERAGE` and keeps the material in the opaque, depth-writing list; `material.alphaHash` discards against a noise threshold of the untransformed vertex position; docs: alpha-to-coverage "Can only be used with MSAA-enabled contexts" | r165 source `src/renderers/webgl/WebGLState.js` lines 741-743; `ShaderChunk/alphatest_fragment.glsl.js`, `alphahash_fragment.glsl.js`, `begin_vertex.glsl.js`; https://raw.githubusercontent.com/mrdoob/three.js/r165/docs/api/en/materials/Material.html | Confirmed - `WebGLState.js` 741-743; `WebGLRenderLists.js` 111-123 (only `transmission > 0` and `transparent === true` leave the opaque list); `alphatest_fragment.glsl.js` 4-7; `alphahash_fragment.glsl.js` 4; `begin_vertex.glsl.js` 6 (`vPosition = vec3( position )`); `WebGLPrograms.js` 250 (no `OPAQUE` define with `alphaToCoverage`). Docs page opened 2026-12-03: "Enables alpha to coverage. Can only be used with MSAA-enabled contexts". Behaviour in the Quest XR framebuffer stays unread (E-R3-07) |
| CL-25 | The r165 XR projection-layer render target has `samples: 4` when the context was created with `antialias: true` and 0 otherwise; there is no 2x option | r165 source `src/renderers/webxr/WebXRManager.js` line 348 | Confirmed, with a correction to the surrounding text - `WebXRManager.js` 348 (`samples: attributes.antialias ? 4 : 0`), capped by `capabilities.maxSamples` (`WebGLTextures.js` 2021-2025). Two things the report did not say: (1) on the `XRWebGLLayer` path (282-308) three.js only passes `antialias` to the layer (285) and the BROWSER chooses the sample count; the three.js target there has no `samples`. (2) On the projection-layer path, when the layer supplies a depth texture (`ignoreDepthValues === false`, 722-725), `setRenderTargetTextures` switches `WEBGL_multisampled_render_to_texture` OFF for the XR target and warns (`WebGLRenderer.js` 2195-2204); MSAA then goes through a multisampled renderbuffer and an explicit `blitFramebuffer` per frame (`WebGLTextures.js` 1906-2003). Which branch the Quest Browser takes is unread (see CL-39) (2026-12-03) |
| CL-26 | Meta: MSAA overhead "ranges from 0.5 ms to 1.5 ms per frame", "approximately 10-15%"; "you should not go over 4x" | https://developers.meta.com/horizon/documentation/native/android/mobile-msaa-analysis/ (`last_updated` 2026-11-04) | Confirmed - page opened 2026-12-03 (`last_updated` 2026-11-04): all three quotations found. Measured by Meta in native test apps on "Hardware: Meta Quest" (model not named), at GPU level 2 or 4; the resolve cost is attributed to "the high bin count of 4x MSAA". Not a browser figure and not a 3S figure; it assumes the in-tile resolve path (see CL-39) |
| CL-27 | Fixed foveation lowers the resolution of edge tiles (down to "1/4 resolution"); Meta's example gains are about 6.5 % (Low), 11.5 % (Medium), 21 % (High); "place high-contrast items, such as text, in the center of the frame" | https://developers.meta.com/horizon/documentation/unity/os-fixed-foveated-rendering/ (`last_updated` 2026-10-07) | Confirmed - page opened twice 2026-12-03 (`last_updated` 2026-10-07): "FFR is implemented by controlling the resolution of individual render tiles on the GPU"; legend has three entries only (white full, "Green = 1/4 resolution", black not rendered), maps are of a Quest 3 left eye; gains 6.5 % / 11.5 % / 21 % in "an ALU-bound scene" and "a 25% gain" for pixel-intensive apps; text-in-centre advice found. The device of the gain chart is not named and the figures are for native apps |
| CL-28 | Meta, WebXR: "you should strive to only render to each fragment or pixel on the screen exactly once"; set the clear colour to black or white for the fast clear when it is not needed as background; "KTX 2.0/Basis Universal is the recommended approach" | https://developers.meta.com/horizon/documentation/web/webxr-perf-bp/ (undated) | Confirmed, one precision - page opened 2026-12-03 (undated): "you should strive to only render to each fragment or pixel on the screen exactly once"; "KTX 2.0/Basis Universal is the recommended approach to texture-compression for WebXR experiences on Meta Quest devices". The fast-clear sentence names older hardware only: "The Adreno GPUs on Quest 1 and 2 have a hardware-level "Fast clear" optimization"; that it holds on the XR2 Gen 2 is an assumption (harmless: a black clear costs nothing to adopt). The page gives no draw-call or triangle number |
| CL-29 | r165 `KTX2Loader` transcodes UASTC to ASTC 4x4 when ASTC is supported and ETC1S to ETC2 when ETC2 is supported (ETC1S never to ASTC) | r165 source `examples/jsm/loaders/KTX2Loader.js` lines 575-645 | Confirmed for a device with ASTC and ETC2 and without BPTC - `KTX2Loader.js` 153-161 (extension tests), 580-635 (table), 648-669 (first supported option whose `basisFormat` includes the file's). Precision: `ETC1S_OPTIONS` and `UASTC_OPTIONS` are the SAME array sorted in place twice (637-646), so the effective order for both is the UASTC order (ASTC, BPTC, ETC2, ETC1, DXT, PVRTC); ETC1S skips ASTC because that row lists UASTC only (583), and would go to BC7 before ETC2 on a device that exposes both. Not relevant on a mobile GPU unless the readout shows `EXT_texture_compression_bptc` (2026-12-03) |
| CL-30 | r165 morph targets are stored in a float `DataArrayTexture` and cost one `texelFetch` per active target per vertex; `InstancedMesh.setMorphAt` gives per-instance weights through a second float texture | r165 source `src/renderers/webgl/WebGLMorphtargets.js`; `ShaderChunk/morphtarget_pars_vertex.glsl.js`, `morphtarget_vertex.glsl.js`, `morphinstance_vertex.glsl.js`; `InstancedMesh.js` lines 224-254 | Confirmed - `WebGLMorphtargets.js` 50-53 (`Float32Array`, `DataArrayTexture`, `FloatType`); `morphtarget_pars_vertex.glsl.js` 14-23 (`getMorph` = one `texelFetch`); `morphtarget_vertex.glsl.js` 9-13 (fetch only for targets with a non-zero influence); `morphinstance_vertex.glsl.js` 6-12 (per vertex: 1 fetch for the base influence + 1 per target of the geometry, zero or not); `InstancedMesh.js` 224-254 (`RedFormat`, `FloatType`) (2026-12-03) |
| CL-31 | r165 `displacementMap` moves vertices along the normal with one vertex-stage texture fetch and does not update normals; `bumpMap` costs three fragment fetches; `LineBasicMaterial.linewidth` "will always be `1`" on most platforms | r165 source `ShaderChunk/displacementmap_vertex.glsl.js`, `bumpmap_pars_fragment.glsl.js`; https://raw.githubusercontent.com/mrdoob/three.js/r165/docs/api/en/materials/LineBasicMaterial.html | Confirmed - `displacementmap_vertex.glsl.js` 4 (position only; no normal code in the chunk); `bumpmap_pars_fragment.glsl.js` 17-19 (three `texture2D`); docs page opened 2026-12-03: "with the WebGL renderer on most platforms linewidth will always be `1` regardless of the set value" |
| CL-32 | `EXT_disjoint_timer_query_webgl2` is reported by 0.42 % of Android browsers in a public survey (65.39 % overall; no Quest row) | https://web3dsurvey.com/webgl2/extensions/EXT_disjoint_timer_query_webgl2 | Confirmed as a survey reading - page opened 2026-12-03: 65.39 % overall, Android 0.42 %, no Quest row. It says nothing about the Quest Browser itself (which may or may not be counted under Android or Linux: its user agent says "X11; Linux"); availability on the headset is unread (E-R3-01) |
| CL-33 | OVR Metrics Tool overlays FPS, stale frames, app GPU time, CPU / GPU utilisation and level, foveation level and eye-buffer size over running apps; Chrome DevTools attaches to Quest Browser tabs over USB through `chrome://inspect/#devices`; `ovrgpuprofiler` shows vertex versus fragment share | https://developers.meta.com/horizon/documentation/native/android/ts-ovrmetricstool/ (`last_updated` 2026-11-25); https://developers.meta.com/horizon/documentation/web/browser-remote-debugging/ (`last_updated` 2026-07-22); https://developers.meta.com/horizon/documentation/web/webxr-perf-tools/ | Confirmed - three pages opened 2026-12-03: the tool "displays a HUD overlay over running apps"; stats `average_frame_rate`, `stale_frame_count`, `app_gpu_time_microseconds`, `gpu_utilization_percentage`, `cpu_utilization_percentage`, `cpu_level`, `gpu_level`, `foveation_level`, `eye_buffer_width` / `_height`, `early_frame_count`, `available_memory_MB` all listed; remote-debugging steps as stated; `ovrgpuprofiler --realtime="29,30"` gives "what percentage of the frame is spent on vertex processing vs. fragment shading". Not confirmed anywhere: that the GPU-time and eye-buffer stats describe the Browser's WebXR session (the OVR Metrics page does not mention the Browser) - E-R3-01 must show it |
| CL-34 | Meta's own three.js WebXR showcase (2023) targeted 72 fps, used instanced meshes with custom per-instance culling and LOD, instanced morph-target animation, opaque instead of layered-alpha foliage, KTX2 textures, no post-processing, and a private multiview fork of three.js | https://developers.meta.com/horizon/blog/project-flowerbed-a-webxr-case-study/ (2023-02-23) | Confirmed - page opened 2026-12-03 (dated 2023-02-23): "Project Flowerbed's target framerate is 72 frames per second"; stock instanced meshes "don't support frustum culling, or LODs", hence its own `LODInstancedMesh`; morph weights "as part of the instance buffers"; plants better "as fully opaque meshes"; "avoid any operations that require large texture resolves such as postprocess effects"; "our own fork of Three.js which has multiview implemented". No draw-call, triangle or instance count in the article (checked for this). Quest 2 era, not a 3S |
| CL-35 | On the Quest's LCD, brightness levels "below 13 out of 255 for 8-bit sRGB" cannot be meaningfully differentiated [quotation corrected by fact-check 2026-12-03: was "below 13 of 255 (8-bit sRGB)"] | https://developers.meta.com/horizon/design/display/ (`last_updated` 2026-11-03) | Confirmed - page opened 2026-12-03 (`last_updated` 2026-11-03): "LCD limitations prevent them from meaningfully differentiating brightness levels below 13 out of 255 for 8-bit sRGB"; applies to the current LCD Quest headsets |
| CL-36 | The r165 post-processing addons contain no WebXR code path (no reference to `renderer.xr`) | grep of r165 `examples/jsm/postprocessing/` (0 matches) | Confirmed - own grep of `node_modules/three/examples/jsm/postprocessing` for `renderer\.xr`, `\.xr\.`, `xr.enabled`, `isPresenting`: 0 matches (the only addon hit is `misc/GPUComputationRenderer.js` 393-403). This proves absence of an XR code path, not that a composer cannot be made to work by hand (2026-12-03) |
| CL-37 [added by fact-check] | Meta's WebXR guidance contains one illustrative draw-call figure: "Submitting 1000 individual triangles as unique draw calls would likely cause your app to run at less than 72 frames per second because of CPU cost"; it names multiview and instanced meshes as the remedies and gives no triangle budget | https://developers.meta.com/horizon/documentation/web/webxr-perf-workflow/ (`last_updated` 2026-07-21; opened twice 2026-12-03, sentence read on the page) | Confirmed as documented guidance - REPORTED by Meta, not a measurement: no device, engine or date of test is given. It bounds the order of magnitude only (about 1,000 submissions per frame is too many); it says nothing about 70-90 |
| CL-38 [added by fact-check] | The only numeric web budgets found are third-party guidance, not measurements: "Keep draw calls under ~100-150 for Quest", "Keep triangle count under 200-300k visible at any time" (a three.js-based engine's documentation, page dated 2026-04-21), and an unsourced "50K-150K triangles" for Quest 2 / 3 in a 2026 blog guide (search extract only). None says whether triangles are counted per eye or per frame, none names a 3S, none describes a test | https://engine.needle.tools/docs/how-to-guides/xr/vr-performance (opened 2026-12-03); second figure: search extract, page not opened | Confirmed (first source, opinion / guidance, hardware "Quest" unspecified, 2026-04-21); Unverifiable (second figure, snippet only). Consequence: the report's 300 k triangles PER EYE is 600 k per frame as `renderer.info` counts them, i.e. at the top of or above this guidance, depending on a unit the sources do not state (Appendix C) |
| CL-39 [added by fact-check] | How 4x MSAA is resolved in the XR target depends on a value nobody has read: r165 keeps `WEBGL_multisampled_render_to_texture` (resolve inside the tile) only if the projection layer gives no depth texture (`ignoreDepthValues` true); otherwise it warns "Render-to-texture extension was disabled because an external texture was provided" and resolves with a per-frame `blitFramebuffer`. A Meta browser engineer wrote in 2022 that the Quest browser "uses the msaa_render_to_texture extension to directly render to multisampled pixels" | r165 source `WebXRManager.js` 345-349, 722-725; `WebGLRenderer.js` 2185-2208; `WebGLTextures.js` 1906-2019, 2027-2033; https://github.com/mrdoob/three.js/pull/24698 (2022-09-26, opened 2026-12-03) | Confirmed (source mechanism); Unverifiable (which branch today's Quest Browser takes on a 3S: the 2022 statement predates Browser 157 by four years and does not mention depth). E-R3-01 must print `ignoreDepthValues` and catch the warning; Meta's MSAA cost figures (CL-26) apply to the in-tile path only |
| CL-40 [added by fact-check] | One developer note for a Quest 3 in the Quest Browser with three.js (mixed reality): "I started around ~9k particles to keep it stable on-device"; particle primitive, frame rate and triangle count not stated | https://blog.linalopes.info/webxr-mixed-reality-particles-meta-quest-3/ (2026-01-24; opened 2026-12-03) | Confirmed as a report - REPORTED by a third party, Quest 3, 2026-01-24, no method. Same order of magnitude as the 5,500-cell hypothesis, but it cannot support or refute it (unknown geometry per particle) |

## Proposed experiments

All are dev-only code behind URL flags (`src/dev/`), inert without them, and all need the owner on the headset. "Budget"
is build effort plus headset time. Flags are proposals; `qa-verifier` owns the final names. Order: E-R3-01 first (it
decides how to read every later result), then 02, 08, 05, 06, 04, 03, 07, 09, 10.

| E-id | Hypothesis in one line | Budget | URL flag |
|---|---|---|---|
| E-R3-01 | Twelve separate predictions, each PASS or FAIL from one on-screen readout taken inside the session (a failed line changes a named assumption, it does not fail the experiment): (1) `session.frameRate` = 90; (2) `supportedFrameRates` = 72, 80, 90, 120; (3) `session.renderState.layers` is defined (projection-layer path); (4) each view's viewport at scale 1.0 is 1680 x 1760 (print `textureWidth` x `textureHeight` too: one side-by-side texture would be 3360 wide); (5) `WEBGL_compressed_texture_astc` and `_etc` present; (6) `renderer.capabilities.precision` = `highp`; (7) `WEBGL_multisampled_render_to_texture` present AND `glProjLayer.ignoreDepthValues` = true AND no "Render-to-texture extension was disabled" warning (CL-39); (8) `OCULUS_multiview` present; (9) `KHR_parallel_shader_compile` absent; (10) `EXT_disjoint_timer_query_webgl2` absent; (11) `XRView.prototype.requestViewportScale` absent; (12) OVR Metrics "Eye buffer width / height" equal line 4 and "App GPU time" changes when the page draws more (i.e. the overlay describes the WebXR session). [tightened by fact-check 2026-12-03: was one sentence joining ten predictions; lines 3, 7 and 12 are new] | 0.5 day + 10 min headset | `?xrinfo=1` (prints GPU string via `WEBGL_debug_renderer_info`, extension list, precision, max texture size, `MAX_SAMPLES` and anisotropy, point-size range, layer and viewport size, `ignoreDepthValues`, frame rates, captured console warnings) |
| E-R3-02 | H1: with 250 / 1,200 / 4,000 stateless red cells submitted (about 220 k triangles per eye), fixed head pose, scale 1.0, foveation 0.5, 4x MSAA, a 30 s run at 90 Hz shows fewer than 1 % missed frames (XR frame interval above 1.5 periods, counted in the page) AND OVR Metrics "App GPU time" at or below 9.4 ms (85 % of 11.1 ms). H2: the same holds at 2x all three counts. Falsified by either read-out. Run the multipliers 0.25, 0.5, 1, 2, 4 and report the first one that fails ("the knee"); repeat the 1x run looking at the wall to show whether un-culled off-screen cells still cost (Q2 2d note 1). If E-R3-01 line 12 failed, the missed-frame count alone decides. [tightened by fact-check 2026-12-03: was "hold 90 Hz with at least 15 % GPU headroom; the knee is above 2x that count", with no read-out, duration, pose or downward sweep] | 1.5 days + 30 min headset | `?exp=cells&near=250&mid=1200&far=4000&k=1` (`k` multiplies all three; each number sweepable; `&tri=` overrides triangles per tier; `&sectors=1..4` splits each tier into culled sectors) |
| E-R3-03 | Median over 30 s of the in-page `performance.now()` time around "update matrices + `renderer.render`", minus the same median with `motion=gpu`: under 0.5 ms for 300 CPU-moved cells; over 2 ms for 5,000. Falsified if 300 costs 0.5 ms or more, or 5,000 costs 2 ms or less. First print the smallest non-zero `performance.now()` step: if it is coarser than 0.1 ms, time 100 frames in one block instead. [tightened by fact-check 2026-12-03: read-out and statistic named; "the stateless shader costs none" removed because it is the baseline, not a prediction] | 0.5 day + 15 min headset | `?exp=cells&motion=gpu` / `motion=cpu&n=300` / `n=5000` |
| E-R3-04 | Three yes/no observations by the owner, seated, written down before the flag values are revealed: (a) in three 30 s runs with linear fog ending at 20 m, the owner reports no pop or change of shape at the 3 m and 8 m switches or at the wrap-around (one reported pop = FAIL); (b) in six randomised runs the owner cannot tell `far=disc` from `far=lathe` beyond 8 m (five or six correct = FAIL: the disc is distinguishable); (c) with `deform=1`, no dark or bright seam is visible on a near cell turned slowly under the headlight (any seam = FAIL). [tightened by fact-check 2026-12-03: was "are not noticed", "reads as a red cell", "show no lighting seams" without a procedure] | 1 day + 20 min headset | `?exp=lod&d1=3&d2=8&far=disc` (compare `far=lathe`, `far=sprite`, `deform=0` / `1`) |
| E-R3-05 | Cost (measurable): "App GPU time" with all four terms on is at most 1.10 times the value with all four off, same scene and pose, 30 s each; falsified above 1.10. Look (recorded judgement, not a measurement): the owner and `cell-lookdev-artist` each answer yes or no to "closer to the R1 reference board than the all-off run" from headset captures; two "no" = FAIL. [tightened by fact-check 2026-12-03: cost and look separated; "organic, not plastic" replaced by a recorded comparison] | 1 day + 20 min headset | `?exp=sss&wrap=0.5&rim=1&thick=1&back=1` (each term switchable) |
| E-R3-06 | (a) "App GPU time" with `type=lin` or `type=exp2` exceeds `type=off` by less than 0.3 ms on the full E-R3-02 scene (falsified at 0.3 ms or more; a difference of 3 ms or more would instead confirm the sibling's comment). (b) With `shafts=2`, "App GPU time" stays at or below 9.4 ms and missed frames below 1 %; report the step in ms per added layer from `shafts=0..4` (no prediction for the step size: it is a measurement). [tightened by fact-check 2026-12-03: was "costs a measurable step; two layers fit the budget"] | 0.5 day + 20 min headset | `?exp=fog&type=lin` / `exp2` / `off`, `&shafts=0..4`, `&specks=0..5000` |
| E-R3-07 | Four yes/no checks in the headset on a test card (a disc with a soft edge in front of a bright and a dark wall, and a cell fading over 2 s): (a) `mode=a2c`: the edge shows intermediate steps instead of a hard stair (hard stair = FAIL: alpha-to-coverage inactive); (b) `mode=a2c`: the wall behind the semi-covered edge is not darkened and no passthrough or black shows through (any = FAIL: the compositor uses the written alpha); (c) `mode=hash`: no holes through a fully opaque cell (any = FAIL); (d) dithered fade: the owner counts fewer than three visible steps over the 2 s fade. [tightened by fact-check 2026-12-03: "work" and "no banding" replaced by observable checks] | 0.5 day + 15 min headset | `?exp=alpha&mode=a2c` / `hash` / `blend` |
| E-R3-08 | With the E-R3-02 1x population: (a) at `fov=1` the owner, looking straight ahead, reports shimmer on side-panel text or peripheral cells, and at `fov=0.5` reports it gone or clearly weaker (no difference between the two = FAIL); (b) "App GPU time" at `fov=0.5` is at most 1.10 times the value at `fov=1`; (c) at `scale=1.1` App GPU time is at or below 9.4 ms with missed frames below 1 %; (d) at `scale=1.2` one of those two limits is broken. Each letter is falsified separately; scale needs a fresh session per value. [tightened by fact-check 2026-12-03: "affordable" and "most of it" given thresholds] | 0.5 day + 30 min headset | `?scale=1.0` / `1.1` / `1.2`, `&fov=0` / `0.5` / `1`, `&aa=0` / `1` |
| E-R3-09 | (a) Two wall patches side by side at 0.5, 1, 2 and 3 m, one normal-mapped (`near=nm`), one displaced (`near=geo`), positions randomised: the owner names the flat one at each distance. Prediction: correct at 0.5, 1 and 2 m, not at 3 m; falsified if the owner cannot name it at 1 m (then no geometric patch is needed). (b) After 2 minutes at `pulse=1` with the FACTS amplitude the owner reports no discomfort on a yes/no question (the adolescent test belongs to R4). [tightened by fact-check 2026-12-03: "reads as flat wallpaper" and "is comfortable" given a procedure; the first is an unsourced hypothesis, see Open questions] | 1 day + 20 min headset | `?exp=wall&near=nm` / `geo`, `&pulse=0` / `1` |
| E-R3-10 | After a pre-session warm-up (`compileAsync`, `initTexture`, one canvas render) the logged `renderer.info.programs.length` is the same number at the first XR frame and at the end of every scene, and no XR frame interval exceeds two frame periods (22.2 ms at 90 Hz) within 2 s after each scene change. Falsified by one extra program or one longer frame; the log names the frame and the scene. [tightened by fact-check 2026-12-03: window and threshold made explicit] | 0.5 day + 15 min headset | `?exp=warm&log=1` |

(Experiments are proposed only; they run after the owner chooses - D-004. Template: `experiments/_TEMPLATE.md`.)

## Proposed backlog items

| Title | Owner | P | Gate |
|---|---|---|---|
| `?xrinfo=1` device readout (E-R3-01) and its result recorded in DEVICE_CHECKS | qa-verifier with quest-render-engineer | P0 | user + device |
| Per-scene allocations in PERF_BUDGET from Appendix A; decide "per eye" as the unit for triangles and draw calls | quest-render-engineer | P0 | research:R3 |
| Stateless cell-population module: static per-instance attributes, shared GLSL flow / pulse / lumen-radius chunk, hand-set bounding sphere | hemodynamics-sim-engineer (flow function) + cell-lookdev-artist (shader) | P0 | user (D-004) + research:R2, R3 |
| Red-cell geometry from the published profile, three LOD tiers, cup and crease deformers | cell-lookdev-artist | P1 | research:R1, R3 |
| Opaque "organic" material: wrap, rim, thickness, back-light (one `ShaderMaterial` family) | cell-lookdev-artist | P1 | research:R3; device (E-R3-05) |
| Global fog-chunk patch (radial distance, depth tint) and `CustomToneMapping` grading hook, set before first compile | quest-render-engineer | P1 | research:R3 |
| Hero-cell `InstancedMesh` (CPU-driven, a few hundred instances, `DynamicDrawUsage`, update ranges) with proxy-sphere picking | hemodynamics-sim-engineer + xr-interaction-engineer | P1 | user (D-004) |
| Frame-time governor: lowers mid / far `count`, pulls fog in, raises foveation; last step `updateTargetFrameRate( 72 )` | quest-render-engineer | P1 | device (E-R3-02, E-R3-08) |
| Explicit `renderOrder` plan (cockpit, near cells, mid, far, wall last; blended layers after) | quest-render-engineer | P2 | research:R3 |
| FACTS rows needed by the renderer: tumbling behaviour and rates, cup-shape fraction, wall-motion amplitude, velocity profile, displayed cell density and its on-screen label | biomedical-content-expert | P0 | research:R1, R2 |
| Pre-session warm-up for all scenes (`compileAsync`, `initTexture`, canvas render); program-count log | quest-render-engineer | P1 | research:R3; sibling R2 Q11 |

## Open questions / not found

- No published instance, triangle or draw-call capacity for three.js in the Quest Browser on XR2 Gen 2 hardware (two
  searches). The Q2 budget is an inference; E-R3-02 replaces it.
- No millisecond cost on Quest for: fog, wrap / rim / back-light terms, an additive full-view layer, a full-screen pass,
  `bufferSubData` of instance matrices, vertex texture fetch, morph targets, alpha-to-coverage, program compile and link.
- Quest Browser on a 3S, all unread: default and maximum eye-buffer size, default frame rate and offered rates, GPU string,
  exposed extensions (ASTC, ETC2, `OCULUS_multiview`, `OVR_multiview2`, `KHR_parallel_shader_compile`,
  `EXT_disjoint_timer_query_webgl2`, `EXT_color_buffer_float` / `half_float`, `WEBGL_multi_draw`), `highp` support, maximum
  texture size, anisotropy and point size, `XRView.requestViewportScale` support, texture-memory ceiling of a tab.
- The numeric mapping of `fixedFoveation` 0-1 onto Low / Medium / High in the Quest Browser is not published.
- Whether OVR Metrics Tool's "App GPU Time" and eye-buffer statistics are valid for a WebXR session in the Browser, and
  whether RenderDoc (Meta fork) can capture Browser WebXR frames: not stated on the pages read.
- The GPU model is unconfirmed: Meta's and Qualcomm's own pages do not name it, the two third-party pages first cited
  do not name it either (opened in the fact-check), and "Adreno 740" was found only in a Wikipedia infobox.
- [added by fact-check 2026-12-03] Whether the Quest Browser's projection layer reports `ignoreDepthValues` true or
  false, i.e. whether r165 keeps the in-tile MSAA resolve or falls back to a per-frame blit (CL-39): not documented.
- [added by fact-check 2026-12-03] Whether the third-party web budgets (CL-38) and Meta's native triangle range (CL-16)
  count triangles per eye or per frame: not stated by any of them.
- [added by fact-check 2026-12-03] Khronos registry pages for `OCULUS_multiview` and
  `WEBGL_multisampled_render_to_texture` could not be opened (HTTP 404 on two guessed URLs); extension availability rests
  on Meta's multiview page and on the device readout. MDN's page for `XRSession.updateTargetFrameRate` returned 404; the
  method, `frameRate` and `supportedFrameRates` were confirmed in the WebXR editor's draft instead
  (https://immersive-web.github.io/webxr/, opened 2026-12-03: the promise rejects when the rate is not in
  `supportedFrameRates`; the compositor "MAY" use the rate). `XRView.requestViewportScale` was confirmed on MDN as
  experimental and ignorable (https://developer.mozilla.org/en-US/docs/Web/API/XRView/requestViewportScale, opened
  2026-12-03).
- The red-cell profile constants were read from a 2023 preprint that quotes them; neither Evans and Fung 1972 nor Fung,
  Tsang and Patitucci 1981 was opened. Another preprint prints `a0` = 0.00518, which the thickness arithmetic contradicts.
- Sources that could not be opened: the Arm community post "Virtual reality best practices for mobile" (HTTP 404 after a
  redirect); the Arm GPU Best Practices guide (not attempted); the GDC 2011 slides of Barre-Brisebois and Bouchard (the
  blog page has no formulas; the formula was read from three.js's implementation); PMC full texts (blocked by a browser
  check). The claim that normal maps look flat at close range in stereo is therefore UNSOURCED here and is posed as a
  hypothesis (E-R3-09), not a finding.
- Contradiction carried over from sibling R2: Meta's undated frame-rate page (72 Hz default) versus a measured 90 Hz start
  on a Quest 3; unresolved for the 3S until E-R3-01.
- Not checked: deprecation status of the `MeshGouraudMaterial` addon; whether `Line2` world-unit lines are affordable;
  timer resolution of `performance.now()` in the Quest Browser.
- Status of the real-blood density argument: [updated by fact-check 2026-12-03] the Q2 arithmetic now uses this project's
  R2 values (5.0 million per microlitre, range 4.2-6.2; R2 CL-21 to CL-23) and agrees with R2's 16,900-cell cube. R2's own
  fact-check was still running when this was written: if R2 changes the concentration or the 12 cm sight distance, the
  figures in Q2 2d, the Summary and Appendix C change in proportion.

## Assets and licences

No image, texture, model or font is recommended or downloaded by this report. Code this report points at:

| Asset | URL | Licence | Size / format | Intended use |
|---|---|---|---|---|
| three.js r165 core and addons (`SubsurfaceScatteringShader`, `GPUComputationRenderer`, `KTX2Loader`, `LineMaterial`, `MeshGouraudMaterial`) | https://github.com/mrdoob/three.js/tree/r165 (already installed) | MIT (`node_modules/three/LICENSE`) | JS modules | Reference implementations to adapt; already a project dependency |
| Basis Universal transcoder shipped with three.js (`examples/jsm/libs/basis/`) | same package | Apache License 2.0 (README in that folder) | about 62 kB JS + 500 kB WASM (sizes from sibling R2 Q8) | Only if imported KTX2 textures are adopted |

## Review notes (domain agent)

### Independent fact-check, 2026-12-03 (realism-researcher, REFUTE mode; not the author)

Counts. Original claims CL-01 to CL-36: 35 Confirmed, 0 Refuted, 1 Unverifiable (CL-11, GPU model; its two cited pages
were opened and do not support it, so the citation is refuted and replaced). CL-17 was reworded from "exists" to "was
found" before it could be confirmed. Added claims CL-37 to CL-40: all confirmed as documents or reports; the device-side
half of CL-39 and the second figure of CL-38 are Unverifiable. Every claim has a verdict.

Statements corrected in the text (each marked "corrected by fact-check 2026-12-03" where it stands):

1. GPU: "Adreno 740 family" -> model unconfirmed (Q1, CL-11, Open questions).
2. MSAA path: "rendered through `WEBGL_multisampled_render_to_texture` when present" -> only when the projection layer
   supplies no depth texture; otherwise r165 disables the extension and blits (Q1, Q7 7a, Q8, CL-25, new CL-39).
3. `compileAsync` without `KHR_parallel_shader_compile`: "the call still blocks" -> the promise resolves after about 10 ms
   without waiting and the stall moves to first use (Q10, recommendation 14).
4. Tile memory "about a megabyte" -> "1-5 megabytes" (Q9 9a).
5. Per-object CPU cost "two matrix multiplies and a normal matrix" -> one multiply and one normal-matrix inversion (Q3 3c).
6. Budget table: "Instances in view" -> instances submitted; "leaves about 60 k" is after all blood cells; Scene 3 exceeds
   the 300 k ceiling (312 k); per-frame range 0.47-0.62 million (Q2 2d, Appendix A).
7. Density: 625 cells per cubic metre and about 222,000 in a stated cone shape, tied to R2's values (Summary, Q2 2d).
8. One quotation made verbatim (CL-35), one line reference added (`WebGLIndexedBufferRenderer.js`), CL-28 limited to
   what the page says about fast clear (Quest 1 and 2), CL-17 reworded ("was found", not "exists").

Does the technique stack survive? Yes. No mechanism claim was refuted: one draw per instanced mesh per eye, no multiview
in r165 (or r187) `WebGLRenderer`, whole-mesh culling, no instance sorting, material-id-before-depth opaque order, fog and
tone-mapping hooks, alpha-to-coverage and alpha hash, the transmission pass, and Meta's tile-GPU guidance all check out.
Items the fact-checker would change or add: (a) read the MSAA resolve path before trusting "MSAA is cheap" (E-R3-01
line 7); (b) treat cell counts as submitted, test sector culling in E-R3-02; (c) carry a half-size budget as fallback;
(d) platelet count 400 -> about 280 or get the excess approved; (e) Scene 3 needs a 12 k cut.

Does the budget's inference chain hold? Only as a hypothesis. Its links: (i) web guidance of 200-300 k triangles -
third-party, unmeasured, unit unstated (CL-38); (ii) Meta's native 1.3-1.8 million - native engines with multiview, unit
unstated (CL-16); (iii) two measurements on older headsets that show regimes, not capacities (CL-14, CL-15). Nothing in
the chain is a measurement of three.js in the Quest Browser on an XR2 Gen 2, and five further searches found none
(CL-17). The budget is a starting hypothesis that only experiments E-R3-01 and E-R3-02 can settle.

STATEMENTS A RENDER ENGINEER MUST TREAT AS HYPOTHESES (not facts) until a headset result exists:

- 5,450 red cells / 220 k triangles per eye / 300 k per-eye scene / 70-90 draw submissions hold 90 Hz (E-R3-02).
- Every per-scene row of Appendix A and the 4 ms main-thread split (E-R3-02, E-R3-03).
- The session starts at 90 Hz and offers 72 / 80 / 90 / 120 on a 3S (measured on a Quest 3 only; Meta's page says 72).
- The eye buffer at scale 1.0 is 1680 x 1760 in the Browser (Meta's native figure; one forum report doubts the
  native-scale API on a Quest 3).
- three.js takes the projection-layer path, gets 4 samples, and resolves them in the tile (CL-39).
- The GPU is an Adreno 740; ASTC, ETC2, `highp`, `OCULUS_multiview` are exposed; `KHR_parallel_shader_compile`,
  timer queries and viewport scaling are not.
- The black / white fast clear exists on this chip (documented for Quest 1 and 2 only).
- Foveation 0.5 is the right trade and scale 1.1 is affordable (E-R3-08); the 0-1 to level mapping is unpublished.
- Fog costs well under 1 ms; the four translucency terms cost under 10 % (E-R3-05, E-R3-06). No Quest millisecond figure
  exists for any shader term in this report.
- Alpha-to-coverage and alpha hash behave correctly in the XR framebuffer (E-R3-07).
- Normal-mapped walls look flat within 2 m; a 12-triangle disc passes for a cell beyond 8 m; LOD switches hide in fog
  (E-R3-04, E-R3-09). These are unsourced design guesses.
- Meta's percentages (MSAA 10-15 %, foveation 6.5-21 %, multiview 25-50 % CPU) transfer to this scene: they are native-app
  figures on unnamed or older hardware.
- OVR Metrics "App GPU time" describes the Browser's WebXR session (E-R3-01 line 12); every GPU threshold in the
  experiments depends on it.

Not checked by the fact-check: the sibling project's report beyond the rows quoted here; the Arm blog posts and the two
Meta blog posts of Q7 7b / Q10 (quotations taken on trust); the three forum pointers marked "seen as a search result";
the Meta community-forum regression report in Q10; whether `MeshGouraudMaterial` is deprecated.

### Domain review (quest-render-engineer)

<Reviewer, date, verdict: accept / accept with changes / reject. What was changed as a result.>

## Appendix

### Appendix A. Starting per-scene allocation (opinion and HYPOTHESIS, unmeasured; input for `docs/agent/PERF_BUDGET.md`, to be revised from E-R3-02)

Units: triangles and draw calls are PER EYE (r165 submits everything twice per frame, CL-01); instances are those inside
the fog range. Scene names follow `docs/CONCEPT.md` section 4. "Common" = cockpit, controllers or hands, panels, about
40 k triangles and about 25 draw calls per eye (the Phase 0 shell measured 19-24 k triangles with controller models for
both eye views, `PERF_BUDGET.md`).

| Scene | Red cells (near / mid / far) | Platelets | White cells | Other populations | Wall / plaque | Triangles per eye (incl. common) | Draw calls per eye | CPU-driven instances |
|---|---|---|---|---|---|---|---|---|
| 0 Cockpit | 0 | 0 | 0 | - | lab or vessel backdrop 30 k | about 70 k | about 35 | 0 |
| 1 Healthy artery | 250 / 1,200 / 4,000 (220 k) | 400 x 40 (16 k) | 8 x 400 (3 k) | plasma specks 2,000 points; dye particles 500 | 4 ring segments, 20 k | about 300 k | about 37 | up to 50 (scanned cells, rolling white cell) |
| 2 Plaque over decades | 150 / 700 / 2,500 (130 k) | 300 (12 k) | 30 monocytes / macrophages / foam cells x 400 (12 k) | LDL particles 2,000 x 20 (40 k), labelled as enlarged | wall 20 k + plaque 30 k | about 285 k | about 42 | up to 100 |
| 3 The 60 seconds | 150 / 700 / 2,500 (130 k) | 1,200 x 50 average, resting and activated (60 k) | 4 (2 k) | fibrin 4,000 segments x 10 (40 k) | wall 15 k + ruptured plaque 25 k | about 310 k (the tightest scene: trim the mid tier first) | about 45 | up to 300 (sticking platelets, trapped red cells) |
| 4 Rescue | 150 / 700 / 2,500 (130 k) | 200 (8 k) | 4 (2 k) | stent 20 k; guide wire and balloon 5 k | wall 15 k + plaque 15 k | about 235 k | about 45 (angiography screen adds UI draws) | up to 50 |
| Debrief | 0 | 0 | 0 | - | - | about 50 k | about 30 | 0 |

- Per frame, both eyes: about 70-90 draw submissions and 0.47-0.62 million submitted triangles (2 x 235 k in Scene 4 to
  2 x 310 k in Scene 3) [corrected by fact-check 2026-12-03: was "0.5-0.6 million"]. On a tile-based GPU the position part
  of the vertex shader runs "at least twice" per triangle (CL-07), so the vertex work is at least double that count.
- Fact-check notes (2026-12-03; arithmetic in Appendix C). (1) Every row was re-added and matches its stated total within
  2 k: Scene 0 70 k, Scene 1 299 k, Scene 2 284 k, Scene 3 312 k, Scene 4 235 k. Scene 3 is ABOVE the 300 k ceiling of
  recommendation 3 as allocated, not "about" at it; it needs a cut of at least 12 k before it is a valid allocation
  (for example mid tier 700 -> 550). (2) The whole table is a starting hypothesis that only E-R3-01 and E-R3-02 can
  settle; no row is a measured capacity, and the half-size table (all cell counts x 0.5) should be kept as the fallback
  until E-R3-02 reports. (3) "Instances inside the fog range" means submitted instances in all directions, not
  instances on screen (Q2 2d, note 1). (4) Count ratios: Scene 1's 400 platelets against 5,450 red cells is 1.4 times
  the 700 : 36 ratio of this project's R2; Scenes 2-4 deliberately depart from blood ratios (plaque cells, a clot) and
  each departure needs a FACTS row or an on-screen label. (5) Draw calls per eye x 2 gives 70-90 per frame, an order of
  magnitude below the only figure Meta gives for WebXR (CL-37); the "about 25" for the common parts is an estimate from
  a shell that measured 28-54 submissions for both eye views.
- Main-thread starting split of the 4 ms target (opinion, unmeasured): simulation and hero cells 1.0 ms, lesson logic and
  UI 0.5 ms, input and interaction 0.5 ms, three.js scene traversal and submission 2.0 ms.
- Techniques per scene are those of the Recommendations table; nothing in any scene uses blending for populations,
  transmission, shadows or a second render pass.

### Appendix B. Self-check log (REFUTE mode by the investigating agent, 2026-12-03)

This is only what the author attacked and changed. The independent fact-check (2026-12-03) is recorded in the claims
table, in "Review notes" and in Appendix C.

| Claim attacked | How | Outcome |
|---|---|---|
| "Opaque objects are drawn front-to-back" (draft of Q7) | Re-read `WebGLRenderLists.js` | Refuted: material id is compared before depth. Text corrected; `renderOrder` plan added (recommendation 9, CL-03) |
| "WebGL2 guarantees `highp` in vertex shaders" (draft of Q3) | No source at hand; re-read `WebGLCapabilities.js` | Withdrawn; replaced by what r165 does and a device readout |
| Near LOD "24 x 7 points, about 300 triangles" (draft of Q4) | Recounted lathe triangles | Refuted (that mesh has about 550); corrected to 16 x 11 = 288 and 10 x 6 = 80 |
| "A view cone 8 m deep holds tens of thousands of cells" (draft of Q2) | Redid the volume arithmetic | Refuted: about 200,000. Corrected |
| Red-cell formula prefactor and `a0` | Computed centre and maximum thickness and compared with R1's 0.81 / 2.58 micrometres | Consistent; the `a0` = 0.00518 variant rejected |
| "No Quest 3 browser instancing measurement exists" | Second search with different wording; read Meta's Flowerbed case study | Still not found; Flowerbed added as the closest precedent (CL-34) |
| Vertex shader "runs twice" on tilers | Re-read Meta's page | Kept as quoted, with the page's own caveat that its upper-bound formula is unverified and that binning runs the position-only part |
| `alphaToCoverage` is free of side effects | Re-read `WebGLPrograms.js` line 250 | New caveat: it writes real alpha to the eye buffer; added to E-R3-07 |
| `alphaHash` is stable per cell | Re-read `begin_vertex.glsl.js` | New caveat: the pattern is identical on every instance |
| `FogExp2` costs "3-4 ms" (sibling code comment) | Read the fog chunks | No mechanism for that cost in the shader; left as an open measurement (E-R3-06), not asserted either way |

### Appendix C. Fact-check calculations (independent fact-check, 2026-12-03)

All of this is arithmetic by the fact-checker on the report's own inputs and on this project's R2 / R1 values (read, not
edited; their verdicts were pending). Nothing here is a measurement.

**C1. Triangle totals of the three LOD tiers (Q2 2d)**

| Tier | Submitted instances | Triangles each | Product | Report says |
|---|---|---|---|---|
| Near | 250 | 288 (lathe 16 x 11: 2 x 16 x 9; the table rounds to 300) | 72,000 (75,000 at 300) | 75 k |
| Mid | 1,200 | 80 (lathe 10 x 6: 2 x 10 x 4) | 96,000 | 96 k |
| Far | 4,000 | 12 | 48,000 | 48 k |
| Red cells | 5,450 | | 216,000 (219,000 at 300) | "about 5,500", "about 220 k": correct |
| Platelets | 400 | 40 | 16,000 | 16 k |
| White cells | 8 | 400 | 3,200 | 3 k |
| All blood | 5,858 | | 235,200-238,200 | - |

- Left of a 300 k per-eye ceiling: 300 - 238 = 62 k (the report's "about 60 k", which is after all blood, not after red
  cells alone: red cells alone leave 81 k).
- Lathe counts: a profile of p points from pole to pole swept in n segments has n triangles in each of the two pole fans
  and 2n in each of the p - 3 bands between: 2n + 2n( p - 3 ) = 2n( p - 2 ). n = 16, p = 11: 288. n = 10, p = 6: 80. Correct.
- Angular sizes: a 0.16 m cell at 0.5 m subtends 2 atan( 0.08 / 0.5 ) = 18.2 degrees = 364 pixels at 20 PPD; at 3 m 3.05
  degrees = 61 pixels; 1 degree at 9.2 m. Correct.

**C2. Per-eye and per-frame totals (Appendix A)**

| Scene | Sum of the row's parts (k triangles per eye) | Stated | Per frame, both eyes (x 2) |
|---|---|---|---|
| 0 | 30 + 40 = 70 | about 70 k | 140 k |
| 1 | 219 + 16 + 3 + 20 + 40 = 298 (plus points and dye particles, not counted as triangles) | about 300 k | 0.60 million |
| 2 | 130 + 12 + 12 + 40 + 20 + 30 + 40 = 284 | about 285 k | 0.57 million |
| 3 | 130 + 60 + 2 + 40 + 15 + 25 + 40 = 312 | about 310 k (over the 300 k ceiling by 12 k) | 0.62 million |
| 4 | 130 + 8 + 2 + 20 + 5 + 15 + 15 + 40 = 235 | about 235 k | 0.47 million |

- Scene 2-4 red cells: 150 x 288 + 700 x 80 + 2,500 x 12 = 43,200 + 56,000 + 30,000 = 129,200 ("130 k": correct).
- Draw submissions per frame = 2 x per eye: 70 (Scene 0) to 90 (Scenes 3, 4). "70-90" is correct for Scenes 0-4; the
  Debrief is 60.
- The per-frame triangle figure is what `renderer.info.render.triangles` will show in a session (r165 adds each eye's
  draws, `WebGLBufferRenderer.js` 25). With the tile-GPU factor of "at least twice" (CL-07) the position part of the
  vertex shader processes at least 1.2 million triangles per frame in Scene 1.
- Full-screen pass size: 1680 x 1760 = 2,956,800 pixels per eye, 5.91 million for both. Framebuffer scale: 1.1 squared =
  1.21, 1.2 squared = 1.44; 1832 / 1680 = 1.09. Texture memory with mips (x 4/3) at 1024 x 1024: RGBA8 5.33 MiB, RG8 2.67,
  R8 1.33, ASTC 4x4 1.33, ETC2 RGB 0.67. Main-thread split 1.0 + 0.5 + 0.5 + 2.0 = 4.0 ms. All correct.

**C3. Per-instance attribute memory**

| Item | Bytes per instance | Scene 1 (5,858 blood instances) |
|---|---|---|
| `instanceMatrix` (16 floats), allocated by every `InstancedMesh` even if the shader ignores it | 64 | 375 kB (red cells alone: 5,450 x 64 = 349 kB) |
| Static attributes for stateless motion: lane radius, angle, axial offset, tumble axis (3), phase, scale, type = 9 floats; packed as three `vec4` with cup and crease weights and one spare = 12 floats | 48 (36 unpacked) | 281 kB |
| Both together | 112 | 656 kB, uploaded once |
| Hero cells moved on the CPU: 300 x 64 | 64 | 19 kB re-sent per frame (5,000 that way: 320 kB per frame, as the report says) |

- Per-instance data is therefore well under 1 MB and is not a budget item; `Mesh` + `InstancedBufferGeometry` would save
  the unused 375 kB and four of the attribute slots (position, normal, uv + 4 for the matrix + 3 custom = 10 of the 16 that
  WebGL2 guarantees; the device limit is unread).

**C4. Real-blood density at 20,000x (inputs from this project's R2 Q5, CL-21 to CL-23)**

- Inputs: 5.0 million red cells per microlitre (range 4.2-6.2 million); 1 m of scene = 50 micrometres; 1 microlitre =
  1e9 cubic micrometres.
- One cubic metre of scene = ( 50 micrometres )^3 = 125,000 cubic micrometres = 1.25e-4 microlitre -> 625 red cells
  (range 525-775). Cross-check with R2: 3 m cube = 27 x 625 = 16,875 (R2: 16,900). Consistent.
- Volume of "a 96-degree view cone 8 m deep" depends on its shape:

| Shape | Formula | Volume | Red cells at 625 per cubic metre |
|---|---|---|---|
| Spherical sector, radius 8 m, full angle 96 degrees (what the report's "about 350" corresponds to) | ( 2 pi / 3 ) R^3 ( 1 - cos 48 ) = 0.693 R^3 | 355 cubic metres | 222,000 (186,000-275,000 over R2's range) |
| Flat-ended circular cone, 8 m deep | ( pi / 3 ) h^3 tan^2 48 | 661 | 413,000 |
| Rectangular pyramid 96 x 90 degrees, 8 m deep | ( 4 / 3 ) h^3 tan 48 tan 45 | 758 | 474,000 |
| Same sector out to 3 m / to the 20 m fog limit | 0.693 R^3 | 18.7 / 5,544 | 11,700 / 3.46 million |
| Whole sphere, radius 8 m / 20 m (student on the axis of the 60 m lumen) | ( 4 / 3 ) pi R^3 | 2,145 / 33,510 | 1.34 million / 20.9 million |

- Thinning implied by the hypothesis counts, if all submitted cells sat inside one 96-degree sector: near 11,700 / 250 =
  1 in 47; mid ( 222,000 - 11,700 ) / 1,200 = 1 in 175; far ( 3.46 million - 222,000 ) / 4,000 = 1 in 810; overall
  1 in 636. Spread around the whole sphere the same 5,450 cells are 1 in 3,800. The thinning is not uniform with
  distance, which the on-screen label must not hide (a "1 in N" label needs one N or a range; content decision).
- One eye's field of view (96 x 90 degree pyramid) is 4 asin( sin 48 x sin 45 ) = 2.21 steradians = 17.6 % of a sphere,
  35 % of a half-space; hence "900-1,900 of 5,450 on screen".
- R2 states a line-of-sight mean free path of about 6 micrometres = 12 cm of scene at true haematocrit, so every figure
  above the first few hundred cells describes cells that could not be seen; the argument for thinning does not depend on
  which cone shape is chosen.
- Count ratio from R2: 5.0 million : 250,000 : 7,000 = 714 : 36 : 1 (R2 rounds to 700 : 36 : 1). For 5,450 red cells:
  272-280 platelets, 7.6-7.8 white cells. The report's 400 platelets are 1.4-1.5 times that; its 8 white cells match.

**C5. Red-cell profile (CL-18)**

- Thickness = 2 D0 sqrt( 1 - 4x ) ( a0 + a1 x + a2 x^2 ), x = r^2 / D0^2, D0 = 7.82 micrometres.
- x = 0: 2 x 7.82 x 0.0518 = 0.810 micrometres.
- x = 0.1225 ( r = 0.35 D0 ): sqrt( 0.51 ) = 0.7141; bracket = 0.0518 + 0.2453 - 0.0674 = 0.2297; thickness = 2.566.
- x = 0.115 and x = 0.130: 2.560 and 2.560. Maximum about 2.57 micrometres near r = 0.35 D0 = 2.74 micrometres from the
  axis. Matches the 0.81 / 2.58 micrometres quoted in this project's R1 to within rounding.
- Caution on that cross-check: R1 states that its 0.81 and 2.58 micrometres are "quoted from memory of the usual
  citation" and that only the ratio 0.314 and the 7.82 micrometre diameter were seen in extracts (R1, Open questions).
  The independent part of the check is therefore the ratio: the formula gives 0.810 / 2.566 = 0.316 against R1's sourced
  0.314. That is enough to reject the `a0` = 0.00518 variant (ratio 0.04) and to keep the prefactor `D0` (with `D0 / 2`
  the cell would be 1.28 micrometres thick at most), but neither agent has read the 1972 or the 1981 paper.
