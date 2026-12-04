# T-001 Phase 0: bootstrap, continuity system and app shell

Status: done   Owner: main session   Priority: P0   Gate: user (GATE 0)

## Goal / acceptance criteria

Phase 0 of `MASTER_PROMPT.md`: the repository, the continuity system and an empty app shell exist, and the shell is proven.
- `git` repository on branch `dev`; `main` does not exist until the owner creates it with the first release.
- Shell copied from `../VRbioMicroscopeDev` and renamed: build config, lint, `tools/*.sh`, `.claude/hooks`, `.claude/skills`,
  `.claude/settings.json`, input / interaction / panel basics. No microscope, room or lesson content.
- `docs/agent/{STATE,PLAN,BACKLOG,DECISIONS,DEVICE_CHECKS,PERF_BUDGET,UI_RULES}.md`, `journal/`, `tasks/_TEMPLATE.md`,
  `docs/content/{FACTS,GLOSSARY,SCRIPT}.md`, `docs/art/ART_BIBLE.md`, `docs/research/_TEMPLATE.md` exist.
- Decisions D-001..D-004 recorded.
- Proof: `bash tools/check.sh` green; the empty cockpit enters VR in the IWER emulator; headless shots read.
- Delivery prepared: repository plan, Pages workflow, QR / short-link plan, list of what needs the owner's credentials.
- Stop at GATE 0.

## Intent (write BEFORE editing)

- Files to touch: everything new in the repository root, `src/`, `tools/`, `.claude/{hooks,skills,settings.json}`, `docs/`,
  `.github/workflows/`. Not touched: `AGENTS.md`, `CLAUDE.md`, `MASTER_PROMPT.md`, `docs/CONCEPT*.md`, `.claude/agents/*`.
- Approach: copy the sibling's generic files, delete what is microscope-specific, rewrite `src/dev/*` and the audit around a
  placeholder cockpit. Structure `src/` by the ownership table in `AGENTS.md` from the first commit. Fix in the shell the sibling
  failures that are structural (see Notes): CDN dependencies, 6.9 MB development bundle, late controller set-up, hover of one hand
  only, no emulated-XR check.
- Done when: the acceptance criteria above hold and the evidence below is recorded.
- Written late: the first copies were made before this file existed (the repository had no `docs/agent/` yet). Nothing was
  committed before this file except the owner's own files (08691ca).

## Steps

- [x] 1 `git init`, unborn branch `dev`, local identity as in the sibling repository; commit the owner's files as received — commit: 08691ca
- [x] 2 Node 20.20.2 unpacked to `~/.local/opt` (checksum verified against nodejs.org SHASUMS256), `npm install` — commit: see step 3
- [x] 3 App shell: `src/index.*`, `src/render/renderer.js`, `src/core/{xr,haptics,cockpit,interactions}.js`, `src/ui/{panel,launch}.js`,
      `src/audio/engine.js`, `src/lesson/strings.js`, `src/dev/{params,boot,debug-views,audit,fps-hud}.js`; build config;
      `tools/*` adapted — commit: c596f50
- [x] 4 Hooks, skills and settings adapted — commit: c596f50
- [x] 5 Docs: agent state files, content / art / research skeletons, decisions D-001..D-004, delivery plan, Pages workflow — commit: c596f50
- [x] 6 Proof and device checks DC-001..DC-006 queued — commit: c596f50
- [x] 7 Independent review of the shell by `qa-verifier` (report `docs/reviews/qa-2026-12-03-T-001.md`): verdict FAIL with
      0 blocker, 3 major (all in test tooling), 12 minor. Fixes below ("QA review: what was done") — commit: see `git log`
      (`fix(shell): QA review fixes [T-001]`)
- [x] 8 GATE 0 presented (2026-12-03); owner decisions recorded: D-005 (repository), D-006 (Phase 1 approved) — commit: see
      `git log` (`docs(agent): GATE 0 passed`)

## Evidence

All produced in this session on 2026-12-03 (headless Chrome on the Mac; nothing here is a headset result).

- `bash tools/check.sh`: PASS lint (0 warnings), PASS build, GREEN.
- `bash tools/shot.sh seat` -> `.shots/cur-seat.png` read: launch panel with "Судасны дотор / Туршилтын хувилбар / ЭХЛЭХ" in
  Cyrillic, console desk below it, nothing covering the panel. 13 draw calls, 3,020 triangles.
- `bash tools/shot.sh hero` -> read: floor disc, two rings, six struts over the back arc (forward 120 degrees open), console, panel.
- `bash tools/shot.sh xr press=start hand=left` and `hand=right`: `presenting: true`, `local-floor`, eye `[0, 1.2, 0]`
  (and `[0, 1.1, 0]` with `eye=1.1`), 2 input sources, profile `meta-quest-touch-plus`, the same input source on ray and grip
  space of each hand, `hovered: true`, `launched: true`, `hapticPulses: 1` (counting stand-in actuator) for each hand.
  PNG read: Touch Plus controller model drawn (served from the bundle), both rays, panel shows "Бэлэн боллоо".
- `bash tools/shot.sh seat press=start`: mouse path, `hovered: true`, `launched: true`.
- `bash tools/audit.sh` and `bash tools/audit.sh xr=1 eye=1.1`: 5 of 5 assertions pass (`named-objects`, `controllers-in-rig`,
  `ui-unobstructed` from eye heights 1.10 / 1.20 / 1.35 m, `ui-within-view` 1.25 m and 3.7 degrees, `no-emoji-in-strings`).
- Production build (`webpack --mode production` into `.claude/state/prod-dist`): `index.bundle.js` 597 KiB, lazy
  `emulator.chunk.js` 72 KiB (never loaded on a headset), lazy `dev.chunk.js` 12 KiB (only with a dev URL parameter).
  Served over `http://localhost:8099` with Chrome cut off from the internet: plain page 0 console messages; XR + press + audit
  as above, 5 of 5 assertions. For comparison the sibling deployed a 6.68 MiB development bundle.
- Offline guard tested: a deliberate `fetch('https://cdn.jsdelivr.net/...')` is logged as `ERR_NAME_NOT_RESOLVED`, which
  `tools/shot.sh` turns into `FAIL external network request`.
- Known console noise: `Could not find menu_pressed_min in the model` (three.js vs the Touch Plus left model; harmless) and, in
  the development build on desktop without dev parameters only, `Multiple instances of Three.js` from `@iwer/devui` (not in the
  production build).

## QA review: what was done (2026-12-03, after `docs/reviews/qa-2026-12-03-T-001.md`)

Evidence below was produced by the main session after the fixes; captures are published in `docs/research/evidence/T-001/`
(`shell-seat`, `shell-plain`, `shell-hero`, `shell-xr-press_start-hand_left`, `shell-xr-fps_1`), read as PNG before publishing.
The earlier Evidence section describes the state BEFORE the review; where the two differ, this section is current.

| # | Sev | Status | What changed / proof |
|---|---|---|---|
| 1 | major | fixed | `tools/cdp-shot.js` watches the Network domain of the page and of every auto-attached worker; `tools/shot.sh` fails on any request to a host other than localhost. QA fault page `part=worker`: now `FAIL external network request ... (from a worker)`. |
| 2 | major | fixed | HTTP status >= 400 and failed requests fail a capture; `plain` must have a canvas and a dismissed loading overlay; in XR the dev driver waits for both controller models and reports `ok:false` without them; new audit assertion `controller-models-loaded`. Production build served without `.glb` / `profilesList.json`: `shot.sh xr press=start` FAIL, `audit.sh xr=1` FAIL (was OK and 5 of 5). |
| 3 | major | fixed | `?fps=1` read-out: 1024 px canvas, three lines, each shrunk to fit; third line `eye WxH | layer WxH` read from the XR camera viewport and `renderer.xr.getBaseLayer()` (projection layer or XRWebGLLayer); `[SHOT_READY]` carries the lines and `fits`. Capture read: all three lines complete. What the Quest prints is still DC-002. |
| 4 | minor | fixed | The aiming ray is cut at the panel it points at (capture read: both rays end on the panel). Stereo look is DC-010. |
| 5 | minor | fixed (not re-verified by a scripted session end) | `sessionend` restores the desktop field of view and canvas size and clears the hover highlight. DC-007 checks it on the headset. |
| 6 | minor | partly | Our raycast result array is reused. Remaining allocations are listed in `PERF_BUDGET.md`; backlog H-11. |
| 7 | minor | fixed | Own session button with Mongolian labels from `strings.js` (provisional wording: "ВИРТУАЛ ОРЧИНД ОРОХ" / "ГАРАХ"); title and loading label written from `strings.js`; audit assertion `page-text-from-strings`; the dev driver reads `data-state`, not the label. |
| 8 | minor | fixed (not re-verified with WebGL off) | Boot failure shows `STRINGS.loadFailed` and hides the spinner. |
| 9 | minor | partly | Text rule no longer allows the symbols, rejects empty and non-string entries; page text checked. Other blind spots: backlog H-09. |
| 10 | minor | fixed | `referenceSpace` is measured (wrapped `XRSession.requestReferenceSpace`); `ok:false` when both controllers do not arrive. |
| 11 | minor | partly | Unknown `hand` and non-numeric values fail the capture. Rest: backlog H-10. |
| 12 | minor | fixed | `.shots/` keeps 240 files; evidence is published to `docs/research/evidence/`. |
| 13 | minor | partly | `guard-main.sh` now blocks `push --repo=... main`, `git branch [-f / -m] main`, `update-ref refs/heads/main`, `fetch <src>:main`, `worktree add ... main`, `gh pr merge` (QA harness: 123 of 131; the other 8 are the documented limits). GitHub branch rule added to `DELIVERY.md` (step 6b); backlog H-13. |
| 14 | minor | fixed | `session-start.sh` lists tasks in `review` too; `stop-guard.sh` comment and skip list are this project's. |
| 15 | minor | fixed | PERF_BUDGET numbers and wording, README (no font is bundled), `index.js` comment, DELIVERY release-gate note. Timestamps: STATE / journal times come from `date` at the moment of writing. |

Re-check by the same reviewer (section "Re-check (commit 4c80bcd)" of the report): verdict PASS-WITH-DEVICE-CHECK; defects
1, 2, 3, 4, 7, 8, 10 confirmed fixed, 5 partly, 9 / 11 / 13 partly as claimed, 6 / 12 / 14 / 15 not re-checked. Its two new
minor findings: N1 (desktop camera kept the last head pose after a session) - fixed after the re-check by restoring position
and orientation at `sessionend`; checked by the main session with the reviewer's scenario j on the dev build (camera after
exit = camera before the session: position (0, 1.2, 0), fov 60; with the head turned during the session), not re-checked by
the reviewer; DC-007 asks for it on the headset; N2 (service / shared workers and
the capture driver) - backlog H-14. Its observation about the session button reading `session` too early is fixed the same
way; the other two observations are backlog H-15.

After the fixes: `bash tools/check.sh` GREEN; `shot.sh plain`, `set:seat`, `xr press=start hand=left|right`, `xr fps=1` OK on the
dev build; `plain`, `xr press=start hand=left` and `audit.sh xr=1` (7 of 7) OK on the production build (main chunk 611,872 B);
`audit.sh` desktop 6 of 6. Also from the review's observations: live reload and hot update are off in the dev server (a file
save no longer ends a VR session); device checks DC-007..DC-013 queued.

## GATE 0 answers so far

- Repository: `https://github.com/SHgge/vrt1`, public (D-005). With the owner's OK `dev` was pushed on 2026-12-03 at afe0c10;
  verified with `git ls-remote origin` (`refs/heads/dev` = afe0c10, `refs/heads/main` = 85c90c6, untouched).
- Phase 1 approved on 2026-12-03 (D-006). Questions Q-01, Q-02, Q-04..Q-07 are still open and are asked one at a time
  during Phase 1. Device checks DC-001..DC-013 were not run; they stay in `docs/agent/DEVICE_CHECKS.md`.

## Notes for the next agent

- Sibling failures fixed structurally in the shell: controller models and every other asset are bundled and an offline guard
  fails any capture that reaches for the internet; the release build is `npm run build:prod` (the Pages workflow uses it);
  `connected` handling and `xrInputSource` live only in `src/core/xr.js`; hover works for either hand (the carried-over
  `InteractionSystem.update()` let the last controller clear the first one's hover - fixed); `tools/shot.sh xr` checks inside the
  emulated XR frame, not only on desktop.
- `troika-three-text` and `gsap` were NOT carried over: troika fetches its default font from a CDN, and nothing needs either yet.
  Text is canvas-drawn (`src/ui/panel.js`). Add a dependency only with `quest-render-engineer`.
- `src/core/cockpit.js` and `src/lesson/strings.js` are placeholders by design. Do not polish them before Gate 1.
- The custom subagents in `.claude/agents/` were not listed as agent types in the bootstrap session (they are loaded at session
  start; the folder existed, so a new session should list them). If they are missing, start a general-purpose agent and tell it to
  read and follow `.claude/agents/<name>.md`.
- Wi-Fi on this Mac is `en0` (the sibling's notes say `en1`; that was another machine or setup). `bash tools/dev.sh status`
  prints the LAN address.
