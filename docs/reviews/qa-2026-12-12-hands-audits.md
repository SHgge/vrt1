# QA 2026-12-12: route audits judge the route as planned; new row `u02-hands-lesson` (T-011)

Reviewer: qa-verifier. Code under test: HEAD f6a68e9 plus QA's own uncommitted change to `src/dev/audit-run.js` (no other
`src/` file touched; `src/dev/scene-play.js` unchanged: no driver hook was missing). Dev server 8081 (development build),
headless Chrome, emulated XR, 2026-12-12 18:03 to 18:23 +0800, on battery (17 % to 14 %). `bash tools/check.sh` GREEN
before the runs. Nothing here is a headset result.

## Verdict: PASS-WITH-DEVICE-CHECK

The three runs asked for all pass. No lesson or world fault was found. The hand paths themselves (take, squeeze, poke,
pull with a real hand) are not proven by these runs: the driver's controllers cannot do them (DC-093, DC-095, DC-096).

## 1. What changed in `src/dev/audit-run.js`

- `visitPlan()`: the plan's own step list (`planMoments(route, s3, quiz, hands)` of `src/lesson/plan-u02.js`, with the
  values of `u02.report()`). A beat the plan does not contain is "not on this route": named in the row's text with its
  reason (`not on route hands`, `HT-01 stands for it`, `quiz=off`, `s3=skip`), never failed. A planned beat must still be
  reached and completed. A V4 step that is played although its hand beat is planned (the beat gave way) is judged as played.
- `u02-v4-lesson`: the same 16 beats in the same order, filtered by the plan; "the disease window was never entered" only
  when the plan has a step of W4-01..W6-02.
- `u02-wall-closeup`: judged when the plan has a step at L3W; otherwise a PASS row "not on this route" (it fails if the
  close-up is entered all the same).
- `u02-v4-world`: targets, lining and white cell need a planned step at L3W, the compare needs W4-04; the pod is always judged.
- `u02-w7-pages`: present when the plan has W7-01 or the run played it. Stricter than before in one case: a planned W7-01
  that is never reached now fails here (before: no row).
- `monitor`: route V steps were recognised by the string comparison `step >= 'S0-04'`; the hand beats `H*` sort before it,
  so no frame of a hand beat was watched. Now every step id of the plan counts. W* steps are watched exactly as before.
- `u02-zoom-anchor`, `v4-controls`: no step list in them; unchanged.
- New row `u02-hands-lesson` (only with `hands=1`): the plan's hand beats reached and completed (done with an act, or left
  by the pause handle's Skip), none given way, steps first reached in plan order; no REWARD_CUES id from the frame before
  H1-01's artery is seen shut to the frame of its release, nor inside H8-01 up to the last frame with the flow not back
  (by the cues' own times; reward cues elsewhere inside a hand beat are reported); every RESC.tmpl.1 carries 50 / 20 /
  15 / 10, one per finished run, equal to the log (a call at once 50, the replay 15); every lab result and logged run has
  the fixed counts of D-059 for its number of habits, the healthier group never higher, and TWIN.tmpl.1 shows exactly
  those; HAND.fbr.4 after every release, RESC.fbr.2 and RESC.fbr.3 after every return of the flow, RESC.fbr.7 directly
  after a replay's result, TWIN.pan.2 before the pull, TWIN.tmpl.1 the first result line. The path is read from the run
  (record status, the surface's `skipped` mark) and said in the text; a beat left by the pause handle's Skip is judged
  only on: the copy away / the section reopened and the tray away / the lab away, the log's `skipped` mark, and the lines
  of a run the lab finished itself.

## 2. The three runs (`bash tools/audit.sh dev=play preview=1 u02=1 <options> limit=1800`)

| Options | Result | Rows of interest |
|---|---|---|
| `hands=1 route=hands hs=world` | all 30 pass (was 26 of 29) | `u02-wall-closeup` not on this route; `u02-v4-world` pod only; `u02-v4-lesson` judges W12-01; `u02-hands-lesson`: H0-01 and H1-01 skipped by the pause handle, H8-01 done by the surface's own `skip()` (RESC.fbr.2, RESC.fbr.3, result line 50, log 50, flow back, tray away), HT-01 done by the lab's own `skip()` (TWIN.pan.2 at frame 4604 before the result at 4775; 0 / 3 habits -> 11 / 5; TWIN.tmpl.1 first: 11, 5) |
| `hands=1 route=main` | all 30 pass (was 28 of 29) | `u02-v4-lesson`: W9-01 and W10-01 "HT-01 stands for it"; `u02-hands-lesson`: all four beats skipped by the pause handle; section reopened, tray away, lab away; the lab's own run 0 / 0 -> 11 / 11 with TWIN.tmpl.1 first |
| `route=main` (no hands) | all 27 pass | every row's text equals the run before the change once the run-dependent numbers are masked (frame counts, 111 / 112 cues, 1.466 / 1.465 s); the step list of `u02-v4-lesson` is character for character the same; no "not on this route" clause |

Logs: scratchpad `qa-audit-hands-route.txt`, `qa-audit-hands-main.txt`, `qa-audit-v4-main.txt` (+ `.json`); the
baseline for the text comparison is `audit-c-route_main.txt`.

## 3. Observations (none is a failure)

| # | Severity | Finding | Owner |
|---|---|---|---|
| o-1 | note | Route `hands`: one SND-UI-DONE is logged in the first frames of H0-01 (frame 76; the one before it at frame 38 in W0-01). On route main, where W0-02 follows W0-01, H0-01 has none: it is the fit check's completion tone falling on the step change, not a cue of the hand beat. Reported by the row, not judged. Its exact source was not traced. | lesson-designer |
| o-2 | note | Row text has a double space ("first reached in  the plan's order"). Cosmetic; left as run. | qa-verifier |

## 4. Not done / not proven

- Branches of `u02-hands-lesson` that no run of tonight exercised (their code has never executed): H1-01 played (squeeze
  stretches, HAND.fbr.4), H8-01 by the hand and the replay (RESC.fbr.7, 15), HT-01 pulled by the hand with reruns, a beat
  giving way. One run `hands=1 route=hands handstub=1` (and `hs=refuse`) covers them; not run (battery, "exactly three").
- `s3=skip`: W6-01 is now "not on this route (s3=skip)"; before, that preset always failed `u02-v4-lesson` on W6-01. Not run.
- Routes short, demo, demo5 with and without hands: not run. With hands=0 their expectations are the same by construction
  (the plan's `on` lists equal the old route conditions); their row text gains a "not on this route" clause.
- No perf run, no production bundle, no screenshots (battery).
