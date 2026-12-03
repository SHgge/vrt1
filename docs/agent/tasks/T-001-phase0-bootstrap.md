# T-001 Phase 0: bootstrap, continuity system and app shell

Status: review   Owner: main session   Priority: P0   Gate: user (GATE 0)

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
      `tools/*` adapted — commit: pending
- [x] 4 Hooks, skills and settings adapted — commit: pending
- [x] 5 Docs: agent state files, content / art / research skeletons, decisions D-001..D-004, delivery plan, Pages workflow — commit: pending
- [x] 6 Proof and device checks DC-001..DC-006 queued — commit: pending
- [ ] 7 Independent review of the shell by `qa-verifier` (report `docs/reviews/qa-2026-12-03-T-001.md`), fixes if needed
- [ ] 8 GATE 0 presented; owner decisions recorded as D-005+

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
