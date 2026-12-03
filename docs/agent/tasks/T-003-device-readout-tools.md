# T-003 Headset read-out tools: `?xrinfo=1` (E-R3-01) and a report channel to the Mac

Status: in-progress   Owner: quest-render-engineer (build), qa-verifier (review); main session commits   Priority: P0   Gate: device

## Goal / acceptance criteria

Phase 1, Wave B (PERF_BUDGET measurement plan). `docs/research/R3-realtime-techniques-quest.md` (fact-checked) shows that no
measurement of three.js on a Quest 3S exists: the performance budget that GATE 1 must approve is a hypothesis until the headset
is read (experiment E-R3-01) and loaded (E-R3-02). The owner is not to be asked to read numbers aloud (D-008): the headset
must hand its numbers to the Mac by itself.
- Dev-only, inert without URL parameters (D-004 allows this before GATE 1); nothing a student loads changes; the production
  main chunk does not grow by more than a few hundred bytes.
- `?xrinfo=1`: after the session starts, collects every read-out E-R3-01 lists (R3, "Proposed experiments" and Q1 / Q12) and
  shows them on an in-headset panel and in the DOM.
- Report channel: the page POSTs the read-out as JSON to the dev server, which writes it to
  `.claude/state/device-reports/<UTC time>-<kind>.json` (git-ignored). `?fps=1` uses the same channel for its frame-time lines.
  Dev server only; the production build contains no upload code path that runs without a dev parameter, and nothing is ever
  sent to another host.
- `bash tools/device-report.sh` prints the newest report(s) in a readable form (and exits non-zero when there is none).
- Proven on the Mac: `bash tools/check.sh` green; `bash tools/shot.sh xr xrinfo=1` OK with the panel read in the PNG; a report
  file written by the emulated session; production build served offline still passes `shot.sh plain` and `audit.sh xr=1`.
- Device check rows added to `docs/agent/DEVICE_CHECKS.md` by the main session: the owner only opens one URL and enters VR.

## Intent (write BEFORE editing)

- Files to touch: new `src/dev/xr-info.js`; `src/dev/boot.js`, `src/dev/params.js`, `src/dev/fps-hud.js` (report hook);
  `webpack.config.cjs` (dev-server middleware for the POST); new `tools/device-report.sh`; `tools/shot.sh` (known key);
  `.claude/skills/shots/SKILL.md` (one line). Not touched: anything else under `src/`, `docs/agent/*` (main session).
- Approach: read-only queries of the WebGL context, the XR session and three.js state after the session starts; one canvas
  panel fixed to the camera like the fps read-out (shrink-to-fit lines, pages if needed); `fetch('./__device-report', POST)`
  guarded by the dev parameter; webpack-dev-server `setupMiddlewares` writes the file (size-limited, JSON only).
- Done when: the acceptance criteria hold and the evidence is recorded here.

## Steps

- [ ] 1 `?xrinfo=1` read-out, report channel, `tools/device-report.sh` (quest-render-engineer) — commit: <hash>
- [ ] 2 qa-verifier review `docs/reviews/qa-<date>-T-003.md`; fixes — commit: <hash>
- [ ] 3 Device checks queued; owner told the one URL — commit: <hash>
- [ ] 4 (after step 2) E-R3-02 instance sweep `?dev=sweep` with placeholder cell geometry, same report channel — commit: <hash>
- [ ] 5 Results from the headset copied into PERF_BUDGET.md by quest-render-engineer — commit: <hash>

## Evidence

<Shots, report files, check results.>

## Notes for the next agent

- Reports under `.claude/state/device-reports/` are local scratch; copy the numbers that matter into PERF_BUDGET.md and
  DEVICE_CHECKS.md. They may contain the headset's GPU string and user-agent: do not publish them elsewhere.
