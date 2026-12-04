<!-- Experiment template. Copy to docs/research/experiments/E-xxx-<slug>.md. Delete this comment block in the copy.
An experiment compares ONE change against the current build, behind a URL flag, so that the default app is unchanged.
Experiments are proposed first and run only after the owner chooses them (D-004). Fill "Before" before touching code. -->
# E-xxx <title>   Status: proposed|running|awaiting-device|accepted|rejected

Owner: <agent>   Source: R<n> (<recommendation / question>)   Backlog: <ID>   Date: YYYY-MM-DD

## Hypothesis

<Change> will improve <what> at a cost of <= <budget: ms of frame time, draw calls, triangles, KB of download>.

## Change

- Exact setting / code: <e.g. `renderer.toneMapping = THREE.AgXToneMapping`, exposure 1.0>
- Behind URL flag: `?<flag>=<value>` (default without the flag = current behaviour)
- Files touched: <paths>

## Method

- Views to shoot: <e.g. `bash tools/shot.sh set:seat <flag>=<value>`; list the views>
- Audit metrics to compare: <draw calls, triangles, textures, bundle size, ...>
- What counts as better / worse: <criteria decided BEFORE looking at the results>

## Before

<Evidence paths + metrics, with the commit hash they were taken at.>

## After

<Evidence paths + metrics, same views and same commit + flag.>

## Desktop verdict (agent)

<What the screenshots and metrics show. Headless desktop cannot judge real frame time, stereo depth or exact colour.>

## Device check (owner)

Queue row: DC-xxx in `docs/agent/DEVICE_CHECKS.md`

- URL A (current): `https://<Mac LAN IP>:8081/`
- URL B (experiment): `https://<Mac LAN IP>:8081/?<flag>=<value>`
- FPS A / B: <.. / ..>
- Visual notes: <owner's words>

## Verdict + decision

<accepted | rejected, and why> -> DECISIONS D-xxx; follow-up backlog IDs: <...>

