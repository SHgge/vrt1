# Render-cost review of the T-006 fix rounds 1-2 (Wave 3C), with the m-20 plan

Reviewer: quest-render-engineer. Written 2026-12-05 01:33-02:10 +0800. Code reviewed: the product code of `2ee2e29`
(`src/` outside `src/dev` is unchanged up to `bfddc60`); commits `687a35f` + `5e9cf52` (bio scan-net), `f97c4c4` +
`bb363ec` (sim monocyte / lesion meshes), `2ee2e29` (lesson: upload gate, stage, picture slot, story pictures, layouts).
Runs used the dev server with the qa-verifier's in-progress `src/dev` edits of the same hour (drivers only; no lesson
object, material or texture comes from them). Against `docs/agent/PERF_BUDGET.md` (D.5 block, E.3, E.4, E.5, E.6).

What this review is: COUNTS on the Mac (headless Chrome, IWER emulated XR, tier P100) and reading of the code. Nothing
here is a frame time. Real frame time, compile stalls and GPU headroom on the Quest 3S stay unverified (device checks
below).

## Verdict

APPROVE (cost) for all five changes. No blocker, no major. The student path (Scenes 0-1) is `PERF GREEN (0 fail)`.
The preview (Scenes 0-5 built at boot) is `PERF RED (17 fail)`, and all 17 are the two known budget lines of QA m-20
(resident programs 47 > 40 in 12 states; resident geometry 5.54 MiB > the 4 MiB rows of S0 / S1 in 4 states) plus the
known harness defect m-19 (S2-lapse window; 1 fail). No fail comes from the reviewed changes. m-2 (uploads) is FIXED as
measured: the 4.3 MiB end-of-run frame is now 3 frames of at most 2 MiB each.

m-20 is reachable without a budget change: 8 programs can go (47 -> 39), 4 of them by small lesson-designer edits in
`world0.js` / `world3.js`, 4 by a per-material fog amount in `src/render/fog.js` that lets the scan-plate copies share
the shell's and the clot's programs (render + bio + qa). The geometry line is a semantics fix (the per-state row is
compared with the RESIDENT total), not a cost problem: 5.54 of 16 MiB.

Texture memory is the closest line: 93.54 of 96 MiB resident (97 %) with Scenes 0-5 at boot. Three duplicates / oversize
textures return 27 MiB (section 4).

## 1. Commands and output lines

All runs 2026-12-05, HEAD `7f4ecd8` product code (= `2ee2e29`), tier P100, 10 s windows.

Run A: `bash tools/perf.sh --prod of=play preview=1 --seconds 10 --no-fail` (01:21-01:26):

```
PASS S1-work triangles_per_frame 518264 <= 587000
PASS S2-flow triangles_per_frame 338820 <= 465000
PASS S2-cut triangles_per_frame 84372 <= 559000
FAIL S2-lapse triangles_per_frame 367116 <= 283000 - state S2-lapse      (m-19: window outside the 6 s run; trianglesMin 85,660)
PASS S2-calm triangles_per_frame 70908 <= 254000
PASS S3-pre triangles_per_frame 348304 <= 461000
PASS S3-replay triangles_per_frame 225016 <= 288000
PASS S3-calm triangles_per_frame 80472 <= 288000
draws_per_frame (all PASS): shell 64, S0 68, S1-work 70, S1-density 60, S1-calm 60, S2-flow 88, S2-cut 66, S2-lapse 88,
  S2-calm 76, S3-pre 78, S3-replay 76, S3-calm 70 (target 100, hard 140)
programs (in use) PASS: 8 / 8 / 12 / 10 / 7 / 13 / 10 / 15 / 9 / 16 / 13 / 12 (state rows 10-28)
FAIL <every state> programs (resident, lesson total) 47 <= 40
FAIL S0|S1-work|S1-density|S1-calm geometry_mib 5.54 <= 4
PASS <every state> geometry_mib (resident) 5.54 <= 16
PASS <every state> texture_mib (resident) 93.54 <= 96 - by owner {"controller-model":2.67,"core":10.92,"bio":28.25,"ui":25.44,"scenes":16,"unnamed":10.27}
PASS <every state> nothing-compiled-or-uploaded-in-session-warm-frames programs 47->47, textures 51->51
PASS S2-lapse texture_uploads_per_frame (event) 1 <= 1 - 2.6 s 2097152 B UI_FigurePage; 2.6 s 655360 B UI_LabelStrip; 2.6 s 1048576 B Cockpit_MapSlot
PASS <every state> texture_uploads_in_forbidden_frames 0 <= 0
PASS <every state> network_fetches_in_session 0 <= 0
PASS S3-replay buffer_bytes_per_frame 792 <= 19200 - mean 671.9
PASS prod main_chunk_bytes 927241 <= 1000000
PASS prod main_chunk_gzip_bytes 255478 <= 280000
PASS prod student_js_bytes 1112450 <= 1300000 - main + boot chunks: boot-scene1.chunk.js 185209
PASS prod student_js_gzip_bytes 326118 <= 380000
INFO prod student_js_bytes with the preview chunk (a ?preview=1 visit) 1411570 <= 1300000
PASS prod headset_path_bytes 1793810 <= 2000000
PASS prod three_copies_in_main_chunk 1
PERF RED (17 fail) - counts only; frame time is NOT measured here
```

Run B: `bash tools/perf.sh of=play --seconds 10 --no-fail` (student path, no preview; 01:26-01:27):

```
PASS S1-work triangles_per_frame 518264 <= 587000     (S0 54016, S1-density 273776, S1-calm 70880)
programs (in use) 8 / 12 / 10 / 7; resident 29
PASS texture_mib (resident) 53.46 <= 96
PASS geometry_mib (resident) 1.81 <= 16
PERF GREEN (0 fail) - counts only; frame time is NOT measured here
```

So the preview adds 18 programs, 40.1 MiB of textures and 3.73 MiB of geometry when Scenes 2-5 are built at boot.

Run C (program keys): a scratch copy of `tools/cdp-shot.js` with a `shaderSource` hook (not in the repository), page
`?shot=1&xr=1&dev=budget&state=shell&of=play&preview=1`, under `.claude/state/shot.lock`: 47 live programs, their
`#define` sets diffed within groups of the same shader body. That table is the basis of section 3.

Run D (S2-lapse inside the run): `bash tools/perf.sh --state S2-lapse --seconds 4 --settle 0 of=play preview=1` - see
section 2.6.

## 2. Verdict per change

### 2.1 `src/bio/scan-net.js` + `tissue-material.js` instance tint (687a35f) - APPROVE

- Draws 2 (threads, red cells), only while the plate shows the net (S3-04, or S3-03 on routes without S3-04).
  Triangles: 124 segments x 10 + 2 x 960 = 3,160 (measured: `buildScanNet()` in Node gives 124 segments, 17 fibres,
  largest opening 0.067 m < `OPEN_MAX` 0.07).
- Programs: +1 (`Bio_Tissue_fibrin_scan`: TISSUE_FIBRIN, USE_INSTANCING_COLOR, DOUBLE_SIDED, fog off). The red cells
  reuse `Bio_Cell_rbc_scan` as stated (run C). The new one is justified by the rest-frame rule (fog off) and is the
  cause of 46 -> 47; section 3 action R-1 removes it again.
- Textures: none new (`Tex_CorePaste` is the shared tissue set). Per frame: nothing (static matrices, colours uploaded
  once). Warm-up: in the boot pass (`Bio_Tissue_fibrin_scan` is resident in the shell state, 47 -> 47 in every window).
- Boot CPU: the distance-transform loop of `buildScanNet` takes 20.9 ms in Node on the Mac (`import` 28 ms); on the
  Quest a few times that (INFERENCE, 60-100 ms), inside E.2's 0.5 s for "build all geometry". Not in a session.
- Note (minor, bio): `rows.forEach(([a, b], i) => ...)` and the polyline arrays allocate, at boot only: fine.

### 2.2 `src/sim/monocyte.js` + `lesion-meshes.js` (f97c4c4, bb363ec) - APPROVE

- ENTERING is now drawn in the block frame: the same meshes (`Cell_Macrophage_Hero`, `Lesion_CellBlock_Frame`) that
  MACROPHAGE..STUCK already drew, only earlier. No new program, material, texture or geometry.
- Followers + division: at most 4 + 1 instances of the shared 1,280-triangle hero geometry on ONE program
  (`Bio_Tissue_macrophage`, run C), 1 draw. Per frame in the block states: hero 1 + followers <= 5 + droplets <= 16
  matrices = at most 1,408 B of instance buffer (inside 64 B x `cpu_instances`).
- Per-frame code: no allocation (scratch `m`, `v`, `sv`, `look1`; `IN_BLOCK.has` on a module Set; `m.elements[14]`
  written in place); `heroLook.setState` writes 4 uniforms. `state.log.push` only on transitions.
- `setCalm` hides the block frame: fewer draws in calm, never more.
- Not measured: no `perfStates` preset holds the S2-04 block (the probe's S2 states are flow / cut / lapse / calm).
  Arithmetic: block faces + hero + <= 5 followers + droplets is under 10 k triangles and about 6 draws on top of S2-cut
  (66 draws). Request to qa-verifier: an `S2-block` preset (section 5, Q-2).

### 2.3 `src/scenes/upload-gate.js`, `stage.js`, `picture-slot.js` (2ee2e29) - APPROVE; m-2 FIXED

- Measured (run A, S2-lapse, `.shots/perf-S2-lapse.json` `uploads.textureEvents`): the end-of-run redraw that QA saw as
  ONE frame of 4.3 MiB (4 uploads) is now frames 154, 155, 156: `UI_FigurePage` 2,097,152 B, `UI_LabelStrip` 655,360 B,
  `Cockpit_MapSlot` 1,048,576 B; `texturePerFrameMax` 1, `textureInForbiddenFrames` 0. Every other state: at most one
  event, none in a forbidden frame. The QA audit of the fix (`docs/research/evidence/T-006/fix2/audit-main.txt` line 89):
  `texture-uploads PASS 21362 frames, 300 with uploads, 300 uploads, at most 1 in a frame`.
- The gate is sound for frame timing: scripts run in promise jobs after the frame's render, `endUploadFrame` records the
  fade state at the end of the lesson's frame, so a fade a job starts is seen as starting in the NEXT frame and that
  frame's upload is held.
- Per frame: `drainDeferred` returns at once when no job waits; the `Map` iteration allocates an iterator only on the
  frames that have jobs (events). `picture-slot.redraw` builds a key string per call, called on events only (map ages,
  clot stages, heart-wall marks), never per frame: fine.
- Minor (xr-interaction-engineer / lesson-designer): three canvas uploaders still bypass the gate:
  `src/core/dial.js` `redrawFace` (time-dial face on the dial-length change), `src/ui/callout.js` and
  `src/scenes/world4.js` overlay (both at boot and on `fontReady`, i.e. before the session: harmless). The dial face
  can share a frame with a strip or page redraw. Route `redrawFace` through `deferUpload(dialKey, ...)`.
- Observation (lesson-designer): S3-replay uploads `UI_LabelStrip` twice 69 ms apart (frames 509 and 513, 655,360 B
  each): the sim's clock-key callback and the lesson's note change redraw the strip separately. Coalescing them in the
  stage queue (the queue already keeps only the last content per handle when both arrive before the drain) would save
  one 0.63 MiB upload per switch. Not a rule breach.

### 2.4 `src/ui/story-pictures.js` line floors (m-3) - APPROVE

Canvas strokes only: wider lines and dashes, drawn on events into the existing 512 x 512 slot canvases and 1024 x 512
pages. No program, texture, geometry or per-frame work. Canvas draw time per redraw is not measured on the headset
(it is CPU at an event, under the one-upload rule).

### 2.5 `src/ui/layouts.js` dimmed button, tightest strip layout - APPROVE

Canvas only (`drawDimmedBox`: one dashed stroke; `setLineDash` allocates its array per redraw, at events). The dimmed
button is not a target, so it adds no hit plate and no draw.

### 2.6 QA m-19: S2-lapse is measured inside its run

Run D (finished 02:09, after the qa-verifier's audit released the lock; `--seconds 4 --settle 0`, so the window lies inside the
6 s age run):

```
INFO S2-lapse tier p100 - window 4 s, 241 frames
PASS S2-lapse triangles_per_frame 87532 <= 283000 - state S2-lapse
PASS S2-lapse draws_per_frame 72 <= 104 - state S2-lapse
INFO S2-lapse instances red 0, platelets 0, white 0, cpu-driven 0, instanced meshes 1
PASS S2-lapse texture_uploads_per_frame (event) 0 <= 1 - 0 in the window
FAIL S2-lapse programs (resident, lesson total) 47 <= 40          (m-20, the only fail)
```

The lapse state itself is far under its row (the flow is hidden during the run). The 367,116 of run A is the flow
coming back after the run (it is S2-flow's count, under S2-flow's 465,000). m-19 stays a harness item (qa-verifier):
the default 3 s settle + 10 s window cannot measure a 6 s state; a preset that declares its own window, or a held run,
fixes it. Not a cost defect.

## 3. m-20: programs 47 vs 40 - the plan

Run C groups the 47 programs by shader body; inside a group they differ only by the defines listed. Owners in brackets.

| # | Program(s) now | What separates them | Action | Owner | Saves |
|---|---|---|---|---|---|
| L-1 | `Cockpit_ScanPlate3_EmptyMaterial` (MeshBasic, instanced, fog off, tone-mapped) | a material only for two invisible 1 mm stand-in boxes on the Scene 3 plate (`world3.js:186-193`); the warm pass draws hidden parts too, so hiding them does not help | let `createScanPlate` take an empty slot, or give the stand-ins a fog-off `lod: 'scan'` cell material (an instanced key that is already resident: `Bio_Cell_rbc_scan`) with `count = 0` | lesson-designer | 1 |
| L-2 | unnamed MeshStandard, fog, `FLIP_SIDED` | the Scene 0 room sphere `std(COLORS.room, { side: BackSide })` (`world0.js:501`) | build the sphere inside-out once at boot (reverse each triangle's index order and negate the normals) and use the default FrontSide: the same faces and lighting, and the key of the unnamed `std()` program (a negative scale alone is NOT enough: three.js flips the winding but the normals would still point outward) | lesson-designer | 1 |
| L-3 | unnamed MeshBasic, fog, not tone-mapped, opaque | Scene 0 cyan ring `ringMat` (`world0.js:479`, fog left at its default) | `fog: false` (a UI Cyan mark is rest-frame-like): shares `Cockpit_CyanMaterial` | lesson-designer (look: cell-lookdev-artist) | 1 |
| L-4 | unnamed MeshBasic, fog, tone-mapped, opaque | Scene 0 cell disc (`world0.js:486`, defaults) | `fog: false` -> shares `Cockpit_LampMaterial`; or a `std()` material -> shares the unnamed standard program | lesson-designer | 1 |
| R-1 | `Bio_Cell_rbc_scan` / `_platelet_scan` / `_leuko_scan` vs `Bio_Cell_rbc_shell_full` / `_platelet_shell_scan` / `_leuko_shell_detailed` | the shell programs add `BIO_NEAR_FADE`, `ALPHA_TO_COVERAGE` and `USE_FOG`; same body | (a) `src/render/fog.js`: a per-material `uFogAmount` (default 1) multiplying the fog factor AND the world / calm mix in the patched chunk, for ShaderMaterials built with `UniformsLib.fog` (cloned per material, not shared); (b) the plate copies set `fog: true`, `uFogAmount = 0` and `nearFade` with the inert range (the hero rule that already exists in `createCellMaterial`); then their key equals the shell's | quest-render-engineer (a), cell-lookdev-artist (b), qa-verifier (`rest-frame-not-mixed` reads `uFogAmount === 0` as unfogged) | 3 |
| R-2 | `Bio_Tissue_fibrin_scan` vs `Bio_Tissue_fibrin` | scan: fog off + `USE_INSTANCING_COLOR`; world: `TISSUE_BIRTH` + `TISSUE_GROW_LENGTH` | with R-1 (a): the scan threads take the world's defines with an always-born `aBirth` (as the tethers already do, `clot.js:822-826`) and `uFogAmount = 0`; the world net gets an `instanceColor` of white (or the depth tint moves to a uniform-free attribute both have) | cell-lookdev-artist | 1 |

L-1..L-4 + R-1 + R-2 = 8: 47 -> 39 for Scenes 0-5. Student path (Scenes 0-1 only) after L-2..L-4 and R-1: 29 -> 22.

Checked and NOT worth merging (kept): `Bio_Cell_rbc_full` / `_low` (LOW_DISC is a different fragment path, planned in
E.3); `Bio_LDL_Bead` / `_Halo` (halo is transparent: `OPAQUE` is in the key); `Bio_Tool_Wire` / `_Stent` (one source,
TOOL_PLAIN / TOOL_STENT; a uniform branch would save 1 more if ever needed: reserve); `Scene4_ExhibitGlass`,
`Bio_AngioPicture`, `Bio_TreatmentModel` (own sources, Scene 4 only); the shell backdrop and the fade veil (own keys).
The bake-only duplicates of E.3 lever (1) are ALREADY gone: `renderShellPicture` draws clones and disposes them; the
`*_shell_*` programs in the list are the live S1-07 shell, not the bake.

Order: L-1..L-4 first (one small edit each, no look change except L-3 / L-4 losing fog on a Scene 0 mark; a desktop
shot of S0 before / after for the artist). R-1 / R-2 after, as one coordinated change (render patch first, then bio,
then the qa audit rule), each owner verifying with `perf.sh of=play preview=1` that the program count drops and
`nothing-compiled-or-uploaded-in-session-warm-frames` stays PASS.

Budget alternative for the owner (if the R-steps are not wanted now): raise `programs_total` to 44 (Scenes 0-5 after
L-1..L-4 = 43, plus 1 reserve). Justification: a resident program costs boot compile / link time and driver memory,
not frame time, once the warm-up has drawn it (every state: 47 -> 47, 0 compiled in the session). The risk it carries is
load time: `KHR_parallel_shader_compile` is absent on the device (M1), so each program links on the main thread before
the VR button; E.2 budgets 1.5 s for all compiles, unmeasured on the headset. Decide after the device check DC-T6-R1
below gives the boot time of the full build. My recommendation: do L-1..L-4 now, keep 40, do R-1 / R-2 before Scenes
2-5 become boot chunks of the student path.

### m-20 geometry: 5.54 MiB vs the 4 MiB rows of S0 / S1

Not a cost problem: resident geometry is 5.54 of the 16 MiB ceiling (35 %) with every scene built at boot, which E.3
step 2 requires. The FAIL is a semantics mismatch: `perf.sh` compares the RESIDENT total with the per-state row
(`atMost(s, 'geometry_mib', r.ledger.geometryMiB, row.geometry_mib, ...)`), so every state row would have to hold the
whole lesson. Budget change proposed (D.5 + `tools/perf.sh`, mine with qa-verifier): the per-state `geometry_mib` row
becomes geometry IN USE (buffers bound by the window's draws, as `texture_mib (in use)` already is); the resident total
stays checked against `geometry_mib_resident` 16. Until the probe reports in-use geometry, set the S0 / S1 rows to 6
like the S2 / S3 rows (resident 5.54 + Scene 4-5 margin). Owner OK needed (PERF_BUDGET change).

## 4. Texture memory: 93.54 of 96 MiB resident (the line closest to its limit)

From the ledger of run A (`.shots/perf-shell.json` `ledger.textures`):

| Texture | Size, MiB | Finding | Action, owner | Returns |
|---|---|---|---|---|
| `Tex_WallPaving` x 3 | 1024 x 1024 RGBA + mips, 5.33 each | `createWall()` builds its own paving every call (`wall.js:542`); worlds 1, 2, 3 each call it; same seed, same pixels | `createWall({ paving })` or a module cache; worlds pass world 1's | cell-lookdev-artist (wall.js), lesson-designer (worlds) | 10.67 MiB (and 2 x the boot generation time) |
| `World0_Mark3_Smear` | 2048 x 2048 + mips, 16.0 | the largest texture of the build; E.4 has no 2048 x 2048 art texture in Scene 0's plan | 1024 x 1024 unless a desktop crop at the seat shows the loss; or R8 / RG data | lesson-designer (world0.js `paintSmear`), look: cell-lookdev-artist | 12.0 MiB |
| unnamed `Device_AngioOverlay` | 1720 x 1024 + mips, 8.96 | non-power-of-two canvas with mips (world4.js:157) | 1024 x 512 at the same angular density check (E.5 rule 4), or no mips if read near 1:1 | lesson-designer | 4.5-6.9 MiB |
| `Tex_WallPavingDisordered` x 2 | 512 x 512, 1.33 each | `createDisorderedPavingTexture()` called by world2 and world3 | share one | lesson-designer | 1.33 MiB |

Sum about 28 MiB back (93.5 -> about 65 MiB), which also covers the UI line being over its plan (eight panel canvases,
25.4 MiB vs 17.2 planned; E.4 note). None of these is on the student path except the smear (16 of the 53.46 MiB of
run B).

## 5. Requests and device checks

- Q-1 (qa-verifier, m-19): hold S2-lapse for the window (see 2.6) or let a preset return its own window length;
  measured meanwhile with run D (PASS, 87,532 triangles, 72 draws).
- Q-2 (qa-verifier): an `S2-block` perf preset (S2-04 after `goIn()`, followers and division running) so the
  monocyte block is counted, and an `S3-net` preset (plate showing the net).
- DC-T6-R1 (to queue in DEVICE_CHECKS by the main session): on the Quest 3S, the dev server build with `?preview=1&fps=1` (Scenes 0-5 at boot):
  the `boot` block time from navigation to the enabled VR button with Scenes 0-5 built (47 programs), and the first
  `fps` report's `render.programs` (must equal N_boot) and `timing.xrFrameTime.maxMs` in Scene 3 at the plate showing
  the net (S3-04): no frame interval above two periods within 2 s of the net appearing (E-R3-10). Exact steps: open
  `https://<LAN address>:8081/?preview=1&fps=1` (dev server; `bash tools/dev.sh status` prints the address), press
  Enter VR, play to S3-04 with "Skip step", stay 30 s, exit; on the Mac `bash tools/device-report.sh --kind fps --device` prints
  the report. Report as UNVERIFIED until it arrives.
