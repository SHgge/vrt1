# Bio review 2026-12-10: route V ride density 240 (follow-up to R-1)

Reviewer: biomedical-content-expert. Scope: commit 1a6a6d6 (`src/sim/params-v31.js` RIDE_DENSITY, `src/sim/ride.js`
labels), `docs/research/evidence/T-009/sim/sim-followup.md` section 2, frame `ride-240-t9.jpg` (dev HUD shows 1/21, P50,
instances 51/69/8). Ruling being amended: R-1 of `bio-2026-12-10-section-v312.md`.

## Verdict: PASS

The sim engineer is right. In R-1, "near count unchanged" and "drawn density never rises with distance" contradict each
other: a near window held at 160-cell density plus 80 cells added only at 10-22 m makes that band denser. Of the two,
the density condition is the one that keeps a student-facing claim true ("fewer farther away", F-148 / caption
S1-07). The near count was only there to keep N unchanged. So the density condition wins and N may change.

## Rulings

1. ACCEPTED: 240 red cells in 1 m distance rings, the drawn share falling 0.5 %/m. Evidence (V-12, P50): N near 20.76,
   10-16 m 21.47, 16-22 m 21.91. N rises with distance, so drawn density falls. The layout holds at seeds 1, 2, 3, 7. The
   old uniform layout broke the rule by chance, so this is also a correctness fix.
2. ACCEPTED: the strip «1/{N}» (STRIP.fld.thin.1) and NOTE.note.24 show the near value: P50 (shipping) 1/21,
   P100 1/10, P25 1/42. The method is the one R-1 ordered: true red cells within 10 m of the eye / drawn there,
   computed at run time, two significant figures at most. No string changes. The whole-volume value (21.6) is never shown.
3. Condition: "21" must stay the computed value. Never type it, and never round it to «20». «20» is F-148's withdrawn
   example. The two numbers are close, but «20» must not appear on any label.
4. ACCEPTED: near red cells 14-21 within 10 m at P50. This is inside the "about 12-25 red cells in view" range of the
   V3 review (bio-2026-12-09-experience-v3). V.note.9 «Бодит цусанд улаан эсүүд бараг шүргэлцэнэ.» stays in every
   ride frame.
5. ACCEPTED: platelets 16 per 240 red cells (1 per 15). This replaces R-1's "1 per 20". It is inside the normal range
   of F-015 (1 platelet per 11-36 red cells), and it equals the typical 1 per 20 with F-056's 1.2-1.5x near-wall
   excess. It does not depart from true blood, so F-148's "if thinned less, the label must say so" does not apply. The
   platelets must stay spread at every height, only mildly denser near the lining, and never in a band against the wall.
6. ACCEPTED: no white cells. 240/700 is about 0.34 expected.
7. Unchanged from R-1: far cells follow the same speed by height, turn about the lateral axis only (<= 10 deg/s), have
   no pulse and deepen into the haze without ever being brighter than near cells. The sim reports N-01..N-05 and V-09
   pass.

## Defects

1. Minor (art, not this ruling). In `ride-240-t9.jpg` the platelet left of centre reads as a faceted polygon (visible
   flat edges). F-017 / V3 review: a smooth lens, pale grey, never spiky. Fix: increase the platelet's segment count or
   smooth its normals so the outline reads round at ride distances. This must be checked in the next art frame.

## FACTS rows affected

- F-148: round 2026-12-10b added. It supersedes "near count unchanged" and "platelets 1 per 20" from round 2026-12-10,
  and records the per-tier N values and the rule never to round 21 to 20.
- F-015, F-056: cited, unchanged.
