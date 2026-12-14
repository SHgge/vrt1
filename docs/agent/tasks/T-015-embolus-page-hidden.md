# T-015 Embolus theory page hidden behind a black surface (owner headset report)

Status: in-progress   Owner: xr-interaction-engineer   Priority: P0   Gate: device (owner headset)

## Goal / acceptance criteria

Owner 2026-12-14 (headset, live site): «нэг мэдээллийн дэлгэц хар нүүрний араар ороод харагдахгүй байна ... эмбол
ингэж үүсдэг гэсэн онолын хэсэг». The embolus picture page (H7-01 with hands=1: u02-lesson.js embolusRows; V4 W6-02)
must be fully visible with nothing dark in front of it. Shots before/after for route=hands and V4 W6-02.

## Intent (write BEFORE editing)

- Files: src/scenes/u02-lesson.js (embolusRows), src/core/hands-world.js, src/scenes/hands-platelets.js, src/dev/scene-play.js.
- Approach: capture the page headless (stop at the embolus), find what covers it under the closed glass, fix there.
- Done when: shots looked at; check green; route audits green; device re-check by the owner (DC).

## Steps

- [ ] 1 cause + fix (xr agent, hand-back .claude/state/handbacks/T-015-xr-embolus.md) — commit:
- [ ] 2 gates (three audits, perf) — commit:
- [ ] 3 release with T-014 (release branch re-cut from dev) — commit:

## Evidence

## Notes for the next agent

- release/2026-12-14-quiz (T-014) was cut but NOT pushed; re-cut it from dev after this fix so one release carries both.
