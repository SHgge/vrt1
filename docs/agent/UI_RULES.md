# UI RULES (owners: lesson-designer and xr-interaction-engineer)

Status: SKELETON - the rules below are the fixed ones from `AGENTS.md` and the agent briefs. The numbers marked TBD are set in
Phase 1 from research track R4 (comfort and UI for ages 13-15) and confirmed on the headset (DC-005).

## Fixed rules

- Every scene always shows "Back to menu" and "Skip step", ray-clickable with either hand and with the mouse; they never cover
  the task. The teacher can skip remotely.
- A step completes only by a deliberate student action. No proximity trigger completes a step by itself.
- Callouts attach to named scene objects (`Artery_*`, `Cell_*`, `Cockpit_*`, `UI_*`), never to hard-coded coordinates.
- Text: Mongolian Cyrillic from `docs/content/SCRIPT.md`; at most 2 lines per panel and about 12 words per line; one new term
  per screen at most; no emoji and no symbol glyphs (letters, digits, plain punctuation only).
- Scale and time scaling are always on screen in the artery scenes, for example
  "Magnification 20,000x - 1 m = 50 um - Time 10,000x slower" (Mongolian wording in SCRIPT.md). Every deliberate exaggeration
  is labelled where it is shown.
- Colour is never the only cue: shape, label or sound as well. Works one-handed and left-handed.
- Panels are legible from every seated eye height 1.10-1.35 m and are not hidden by the cockpit (audit `ui-unobstructed`).
- Panels are placed in the world or on the cockpit, not fixed to the head (dev read-outs are the only exception).
- UI materials are excluded from tone mapping; panel canvases are redrawn on change, never per frame.

## Numbers to set in Phase 1 (TBD)

| Rule | Value | Source |
|---|---|---|
| Minimum text height as a visual angle for body text / labels / titles | TBD | R4, DC-005 |
| Minimum contrast ratio text : background | TBD | R4 |
| Minimum ray-target size (angle) and spacing between targets | TBD | R4 |
| Panel distance range from the seat | 0.5-3 m in the audit today; final TBD | R4 |
| Maximum off-axis angle for primary panels | 35 degrees in the audit today; final TBD | R4 |
| Hint delay before a step offers help | TBD | lesson-designer |
| Fade duration for scale transitions | <= 0.5 s each way (agent brief) | xr-interaction-engineer |

## Shell reference (measured on desktop, 2026-12-03)

Launch panel: 0.90 x 0.45 m at 1.25 m, centre 1.12 m high, 3.7 degrees below the seated eye line; title 84 px of a
512 px-high canvas (about 7.4 cm, 3.4 degrees), button label 60 px (5.3 cm, 2.4 degrees), small line 40 px (3.5 cm, 1.6 degrees).
Legibility in the headset is device check DC-005.
