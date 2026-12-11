# T-010 Director and biology-teacher feedback (D-053)

Status: in-progress   Owner: main session   Priority: P0   Gate: device (owner headset), teacher read

## Goal / acceptance criteria

Route V (`?preview=1&u02=1`) reflects D-053:
- Teacher: objective, 4 outcomes, 5 key terms, her 5-step sequence as numbered steps, a student-driven narrowing
  interaction, risk factors (modifiable / not), the 5-question knowledge check — every line bio-reviewed (SCRIPT rows).
- Director: designed menu/guide UI; bottom controls collapse to one always-reachable handle; much bigger capsule window
  (up to near-360 glass, still near frame); a brighter, less gloomy mood.
- check.sh green; route V audits pass on main/short/demo; perf --prod green; device checks queued.

Source: docs/lesson/feedback/2026-12-11-director-teacher.md.

## Intent (write BEFORE editing)

- Wave 1 (docs only, parallel): lesson-designer spec docs/lesson/V4-TEACHER-PLAN.md (flow map, gaps, new beats,
  quiz, risk factors, text drafts); bio review of the teacher's content docs/reviews/bio-2026-12-11-teacher-spec.md
  (+ FACTS rows); xr+art design spec docs/lesson/V4-DESIGN-SPEC.md (controls handle, menu, capsule, mood).
- Wave 2 (build, by owner files): xr (handle, menu, capsule), art (mood, menu look, glass), lesson (beats, quiz,
  risk factors, step labels), sim if the interaction needs it, sound (cues), then qa, render, bio.
- Done when: acceptance criteria above.

## Steps

- [x] 0 D-053 recorded, feedback saved — commit: e66fd39
- [ ] 1 Wave 1 specs (lesson, bio, design) — commit:
- [ ] 2 Wave 2 build — commit:
- [ ] 3 QA, render, bio review of the build — commit:
- [ ] 4 8082 refreshed, link to owner; device checks queued — commit:

## Evidence

## Notes for the next agent

- The "always shows" controls rule in AGENTS.md is amended by D-053 (one handle, one press away). Calm stays one press.
- The teacher's step 1 ("lining stops working, blood pressure rises") needs bio's wording: high blood pressure is a
  cause of lining damage more than its result.
