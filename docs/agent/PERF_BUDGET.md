# PERF BUDGET (owner: quest-render-engineer)

Status: SKELETON - starting targets from the agent brief, not measured. Per-scene allocations are written in Phase 1 and
approved at GATE 1; every number is then revised from headset measurements (device checks), never from desktop numbers.

Target device: Meta Quest 3S, Quest Browser, immersive-vr. Goal 90 fps (11.1 ms per frame); floor 72 fps (13.9 ms).

## Frame budget (starting targets)

| Item | Target | Status |
|---|---|---|
| Frame time | 11.1 ms at 90 Hz; never above 13.9 ms | unmeasured (DC-002) |
| CPU main thread per frame (sim + lesson + interaction) | <= ~4 ms | unmeasured |
| GPU headroom | >= 15 % | unmeasured |
| Draw calls per frame (both eyes together; decide per eye or per frame in Phase 1) | <= ~100 | shell: 13 desktop; 28-54 in emulated XR for both eye views, depending on eye height and what is culled |
| Visible triangles | <= ~300-500 k | shell: 3 k (19-24 k with controller models, both eye views) |
| Texture memory | compressed (KTX2) or generated at load; limit to be set | shell: 3 textures |
| Full-screen post-processing passes | 0 | 0 |
| Per-frame allocations and texture uploads | 0 | NOT 0 (QA review of T-001, defect 6): three.js creates one hit record per ray resting on a panel, `GamepadWrapper.update()` creates objects per button per frame, each hover change redraws and uploads a 2048 x 1024 canvas. Our own raycast result array is reused. Backlog H-11. |
| Production bundle, main chunk | target to be set | 597 KiB minified (three.js is most of it) |

## Renderer settings (provisional, `src/render/renderer.js`)

`antialias: true`, pixel-ratio cap 1.5 (desktop only), `outputColorSpace` sRGB, `NoToneMapping`, `local-floor` reference
space, foveation 1.0, framebuffer scale factor not set (1.0), frame rate not requested (H-08), no shadows, no environment map.
Each of these is a Phase 1 decision; see VR BioLab research R2 (`../VRbioMicroscopeDev/docs/research/R2-quest-pbr-rendering.md`):
read the headset first, request the frame rate explicitly, compile and upload everything before ENTER VR, exclude UI materials
from tone mapping, no transmission and no post-processing.

## Per-scene allocations

To be written in Phase 1: for each of Scene 0-4 and the debrief - draw calls, triangles, instances per cell type, texture
memory, simulation CPU ms, audio voices.

## How it is measured

- Desktop / headless (`bash tools/audit.sh`, later `bash tools/perf.sh`, backlog H-01): draw calls, triangles, textures,
  programs, bundle size. These prove counts, not speed.
- Headset: `?fps=1` read-out (FPS, average and worst frame time over 0.5 s, session frame rate, supported rates, per-eye
  viewport and whole-layer size), reported through `docs/agent/DEVICE_CHECKS.md`.

## Measurements log

| Date | Build | Scene / state | Device | Result | Source |
|---|---|---|---|---|---|
| 2026-12-03 | dev, shell | launch panel, desktop view `seat` | headless Chrome (Mac) | 13 draw calls, 3,020 triangles, 3 programs | T-001 |
| 2026-12-03 | dev, shell | emulated XR, both controllers | headless Chrome (Mac) | 28 / 36 / 42 / 54 draw calls (eye 1.35 / 1.20 / after a press / 1.10), both eye views; 19-24 k triangles; 5 programs | T-001, QA review |
| 2026-12-03 | production, shell | bundle | - | main 611,872 B (597 KiB; 154 KiB gzip), emulator chunk 72 KiB, dev chunk 15 KiB, controller models 4.28 MiB (generic-trigger 3.86 MiB) | T-001, QA review |
