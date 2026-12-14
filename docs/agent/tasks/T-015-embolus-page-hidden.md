# T-015 Embolus theory page hidden behind a black surface (owner headset report)

Status: done   Owner: xr-interaction-engineer   Priority: P0   Gate: device (owner headset)

## Goal / acceptance criteria

Owner 2026-12-14 (headset, live site): «нэг мэдээллийн дэлгэц хар нүүрний араар ороод харагдахгүй байна ... эмбол
ингэж үүсдэг гэсэн онолын хэсэг». The embolus picture page (H7-01 with hands=1: u02-lesson.js embolusRows; V4 W6-02)
must be fully visible with nothing dark in front of it. Shots before/after for route=hands and V4 W6-02.

## Intent (write BEFORE editing)

- Files: src/scenes/u02-lesson.js (embolusRows), src/core/hands-world.js, src/scenes/hands-platelets.js, src/dev/scene-play.js.
- Approach: capture the page headless (stop at the embolus), find what covers it under the closed glass, fix there.
- Done when: shots looked at; check green; route audits green; device re-check by the owner (DC).

## Steps

- [x] 1 cause + fix (xr agent, hand-back .claude/state/handbacks/T-015-xr-embolus.md) — commit: 9f60cce
  Cause: at L3 the section (U02_SectionScale, 1.3 m, elev -1.9..+20) stands nearer than the 1.70 m UI layer and over
  the figure page (elev -11.6..+8.8); the closed glass darkens it to #313e4c = the dark slab. Fix: hide the section too.
- [x] 2 gates at 426f130: route=hands 42/42, hands=1 main 42/42, route=main 27/27, perf --prod 502,376 <= 505,000 — commit: this
- [x] 3 release with T-014: PR #8 (release/2026-12-14b), merged 32d5e38; push deploy failed twice on a GitHub
  artifact race (attempt 1: artifact not found; re-run: 2 artifacts); fresh workflow_dispatch run 49233859333 success.
  Live v/boot-u02.chunk.js 450,911 B = local prod build; three live links load headless with 0 errors (release branch re-cut from dev) — commit:

## Evidence

- docs/research/evidence/T-015/xr/h7-embolus-before.jpg (dark slab over the top two thirds), h7-embolus-after.jpg (whole
  «Загвар» drawing readable); w6-02-embolus-before/after.jpg (V4 W6-02 unaffected). Looked at by the main session.
- check.sh GREEN at 9f60cce. Device re-check: DC-108.

## Notes for the next agent

- release/2026-12-14-quiz (T-014) was cut but NOT pushed; re-cut it from dev after this fix so one release carries both.
