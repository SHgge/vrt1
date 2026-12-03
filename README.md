# VR Artery Lab - "Inside the Artery"

A WebXR biology lesson for Mongolian grade 8-9 students on Meta Quest 3S (Quest Browser): inside a coronary artery, students
see how blood really flows, how a plaque grows over decades, how a ruptured plaque becomes the clot that causes a heart attack,
and how a catheter and stent reopen the artery. One 45-minute class, about 27 minutes in VR.

Status: Phase 0 (shell). The app is an empty cockpit with a launch panel; no lesson content exists yet.

- Rules for every contributor and AI agent: [AGENTS.md](AGENTS.md)
- The brief with phases and gates: [MASTER_PROMPT.md](MASTER_PROMPT.md)
- The lesson concept: [docs/CONCEPT.md](docs/CONCEPT.md) (Mongolian: [docs/CONCEPT.mn.md](docs/CONCEPT.mn.md))
- Where the work stands right now: [docs/agent/STATE.md](docs/agent/STATE.md)

## Run it

Node 20 is expected under `~/.local/opt/node-v*/bin` (not on PATH); the scripts in `tools/` find it.

```
source tools/env.sh && npm install     # once
bash tools/dev.sh start                # https://localhost:8081 and the LAN address for the headset
bash tools/check.sh                    # lint + build: the definition of green
bash tools/shot.sh seat                # headless screenshot into .shots/
bash tools/shot.sh xr press=start      # the emulated headset frame after a trigger press
bash tools/audit.sh                    # scene numbers and assertions
npm run build:prod                     # the only build that may be released
```

On a desktop browser without WebXR the page installs an emulated Quest (IWER), so the session button works there too.

## Stack

Plain JavaScript ES modules, Three.js 0.165, webpack 5, IWER for emulated XR. Everything visual is procedural code or a
CC0 asset with a licence row. Controller models and all assets are bundled: the lesson makes no request outside its own
folder. No font is bundled yet - panels are drawn with the headset's system font (backlog H-02).

## Third-party assets in the build

| Asset | Source | Licence | Use |
|---|---|---|---|
| Controller models `meta-quest-touch-plus`, `generic-trigger` | npm `@webxr-input-profiles/assets` 1.0.20 | MIT | the student's controllers in VR |
