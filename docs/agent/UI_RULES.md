# UI RULES - what the student reads, aims at, presses, holds and is moved by (owners: xr-interaction-engineer and lesson-designer)

Status of this file: DRAFT for GATE 1 (T-004 step 4), written 2026-12-03 by xr-interaction-engineer. Parts done: definitions, A. Parts pending: B, C, D, E, F, G, H, I, J, K. Reviews owed: lesson-designer (C, D, F, G), quest-render-engineer (C canvas rules, H), qa-verifier (K), biomedical-content-expert (nothing here is medical content; the fit check wording only).
Nothing in this file is verified on a headset. Every headset fact is a device check (part K) and is UNVERIFIED until it has a result.

What this document is: the binding rule set for every build. An engineer builds against it; `tools/audit.sh`, `tools/shot.sh` and the
device checks test against it. What it is not: the lesson design (`docs/lesson/SCENES.md`), the student text
(`docs/content/SCRIPT.md`) or the look (`docs/art/ART_BIBLE.md`). No student-facing string is written here: control names are in
English with `[TERM: ...]` placeholders that `docs/content/GLOSSARY.md` must supply.

## How to read a rule

Every rule has: an id; the rule in one sentence; its number with the unit; an evidence grade; how it is checked; and what happens
when it cannot be met.

- Ids. `RC-xx` and `RU-xx` are rules of `docs/research/R4-comfort-ui-adolescents.md` (fact-checked 2026-12-03) taken over
  UNCHANGED; the row says "R4, unchanged". `UI-xx` are rules of this document: new rules, or an R4 rule made stricter or more
  specific (the row names the R4 rule it rests on). Ids are stable; gaps in the UI numbering are reserved (A: 01-19, B: 20-29,
  C: 30-49, D: 50-59, E: 60-79, F: 80-89, G: 90-99, H: 100-104, I: 105-119).
- Evidence grades (the direction and the number are graded separately where they differ):
  - ADOLESCENTS / CHILDREN / ADULTS = measured in that group (R4 claim id given). No comfort rule here is measured in adolescents.
  - MAKER = manufacturer or standards guidance without published data (R4 claim id, or the page named).
  - EXTRAPOLATION = a number chosen by R4 or by this document without a source that states it; a starting value for a device check.
  - DECISION = a project design decision (a choice, not an empirical claim); listed in part J.
  - COMPUTED = arithmetic from cited inputs (formula given); it inherits the grade of its inputs.
- Checks. `audit:<name>` = an assertion of `tools/audit.sh` (existing ones are marked "exists"; all others are to be added, part K).
  `shot:<what>` = a screenshot check with `tools/shot.sh` in the desktop frame AND the emulated-XR frame. `driver` = the scripted
  playthrough (BACKLOG H-07). `DC-...` = a device check on the Quest 3S. `review` = a named reviewer reads the script or the scene.
- A rule that cannot be met is never silently dropped: the last column says what ships instead. Where it says "does not ship", the
  step, view or panel is cut or replaced before release; the main session records the exception as a decision `D-xxx`.

## Definitions and constants

| Term | Meaning | Number | Source |
|---|---|---|---|
| Seat frame | The fixed XR rig (`Player`) with the cockpit rest frame (`Cockpit_Root`) and everything attached to it | - | AGENTS.md; R4 |
| Design eye E | The point the cockpit and all UI are laid out around; after placement (UI-02) every student's eyes are at E, plus their own head movement | E = (0, 1.20 m, 0) in the seat frame | DECISION (`src/core/xr.js:27` `SEATED_EYE_HEIGHT`) |
| Seat-forward | The -Z axis of the seat frame through E | - | - |
| Elevation, yaw | Angles seen from E. Elevation: 0 = horizontal, negative = below the eye line. Yaw: 0 = seat-forward | degrees | - |
| Default view | Looking along seat-forward from E with the headset's field of view | 96 x 90 degrees | MAKER (R4 CL-38) |
| Central view | The cone within 15 degrees of seat-forward ("the central 30 degrees" of RC-05) | 30 degrees full angle | R4 RC-05; the reading "30 = full angle" is this document's (DECISION) |
| Display resolution | Pixels per degree of the Quest 3S panel. The eye buffer the browser renders may be smaller: about 18 px per degree if it is 1680 px wide (R3 Q1, an inference there; 20 x 1680 / 1832 = 18.3). Fixed foveation lowers it further away from the lens centre (R3 CL-27) | 20 px per degree (panel) | MAKER (R4 CL-38); COMPUTED |
| UI shell | The sphere round E on which panels, strips and instruments sit; each is a flat quad that faces E | radius 1.25 m | RU-07 (preferred 1.25-1.75 m); DECISION |
| Size conversion | Height h of a visual angle a at distance d: h = 2 d tan(a / 2). 1 degree = 21.8 mm at 1.25 m, 26.2 mm at 1.5 m, 30.5 mm at 1.75 m, 34.9 mm at 2 m | - | COMPUTED (R4 Appendix B) |
| World fade | The world OUTSIDE the cockpit glass goes to the haze colour and comes back; the cockpit, the panels and the control bar stay visible and still | UI-08 | DECISION |
| Full fade | Everything, the cockpit included, goes to the haze colour; used only when the seat frame itself is placed | UI-09 | DECISION |
| Task step / read step | Task step: the "does" column of SCENES targets something in the world or an instrument (scan, aim at the wall, dial, hold). Read step: the action is on the reading panel (choose, predict, recap, page) | - | SCENES conventions |
| Lesson id | The prefix of every storage key and cache name of this lesson | set by BACKLOG H-16 | R7 Q1.7b |

Layout zones (seen from E, on the UI shell). The zones are the frame every scene is composed in; composition inside a zone
belongs to lesson-designer and cell-lookdev-artist. All zone bounds are DECISION, derived from RU-06, RU-09, RU-10 and RU-11;
where no R4 rule fixes a bound it is EXTRAPOLATION, to be confirmed by DC-UI-03.

| Zone | Yaw | Elevation | Holds | Centre height / horizontal distance from E |
|---|---|---|---|---|
| W world window | at least -21 to +21 degrees | -3 to +17 degrees | The task in the world. No panel, label or control here during a task step | - |
| P panel zone, caption (task step) | -21 to +21 | -3.5 to -12.5 (9 degrees high; centre -8) | One caption panel, 0.96 x 0.20 m | 1.03 m / 1.24 m |
| P panel zone, full panel (read step) | -21 to +21 | +9.5 to -12.5 (22 degrees high; centre -1.5; bottom edge where the caption's is) | One full reading panel, 0.96 x 0.49 m | 1.17 m / 1.25 m |
| S instrument slots, left and right | 22 to 30 on each side | -3.5 to -12.5 | At most one instrument per slot: dial, scan plate, gauge (8 x 9 degrees) | 1.03 m / 1.24 m |
| L label strip | -21 to +21 | -13.5 to -18 (4.5 degrees high) | Label strip and progress pips (part D) | 0.86 m / 1.20 m |
| C control bar | -24.5 to +24.5 | -19.25 to -23.75 (4.5 degrees high) | "Back to menu", "Calm view", "Skip step", the teacher mark (part D) | 0.74 m / 1.16 m |

Heights are 1.20 + 1.25 sin(elevation); they move with E (UI-02). Gaps between zones are 1 degree or more (RU-11).

---

## A. Rest frame and world motion

The student is seated (or stands still) inside a cockpit that never moves. The world outside may contain slow, sparse motion in
front of a stationary wall and a static haze. Nothing ever moves, turns or scales the student.

### A.1 Rules

| Id | Rule | Number | Grade | Check | If it cannot be met |
|---|---|---|---|---|---|
| RC-01 | R4, unchanged. The app never translates, rotates or scales the seat frame while the view is visible | 0 m/s, 0 deg/s; changes only under a full fade | ADULTS for the direction (CL-01, CL-03, CL-10) + MAKER; the rule itself is a project rule | `audit:rig-static`; DC-006 | Does not ship. No exception exists |
| UI-01 | Only ONE function writes the transform of `Player`, `Cockpit_Root` or the world root, and it runs only while the full fade is complete | 1 writer; fade opacity = 1 in every frame it runs | DECISION (makes RC-01 checkable) | `audit:rig-static` (matrices compared on every frame of the driver run; a change in a frame with fade < 1 fails); code review by xr-interaction-engineer | Does not ship |
| UI-02 | Placement: at session start, and again only on a deliberate recentre or the system `reset` event (UI-109), the cockpit, the UI shell and the world are placed so that the student's eyes are at E and seat-forward is the head's forward direction flattened to the floor; the pose is sampled while the full fade is complete and the head is steady. The floor disc stays on the tracked floor | head steady = below 30 deg/s for 0.5 s (EXTRAPOLATION); accepted eye height 1.10-1.80 m above the tracked floor (agent brief); outside it the floor is distrusted and the floor disc is drawn 1.20 m below E (DECISION) | DECISION. Reason: one fixed panel height cannot satisfy RU-10 for seated AND standing students, and a wrong floor level on a school headset would otherwise misplace everything | `audit:placement-eye-relative` (emulated eye heights 1.10, 1.20, 1.35, 1.50, 1.70 m: every UI centre keeps its elevation and distance from the eye within 0.5 degree / 2 cm); DC-UI-03, DC-012 | Fallback: fixed layout for E = 1.20 m; then seated use only, and RU-10 holds only for eye heights 1.10-1.35 m |
| RC-02 | R4, unchanged. Stationary background: artery wall, plaque base, cockpit and haze have zero velocity in the seat frame; the haze is a fog colour, not drifting particles | velocity 0 | ADULTS: strong for vection (CL-07, CL-69), modest for sickness (CL-13, CL-14); extrapolated to object flow | `audit:background-static`; DC-R4-02 | Does not ship |
| UI-03 | The artery wall does not pulsate, breathe or scroll in the seat frame; its only motion is the local plaque growth and the cap tear of RC-11 and RC-15 | wall displacement 0 outside the lesion; no texture scrolling on the wall | DECISION from RC-02 (R3 recommendation 10 allows a pulsating wall shader: not near the student; see part J) | `audit:background-static` (pulsation uniform absent or 0; wall UV offset constant) | Wall pulsation only beyond 5 m and inside the fog (same exception as UI-05), after DC-R4-02 |
| RC-03 | R4, unchanged. Wherever moving cells are visible, stationary wall or cockpit is visible beyond or beside them; moving content covers at most this share of the default view | <= 40 % of the view area | ADULTS for the direction (CL-06, CL-07, CL-70); the 40 % is EXTRAPOLATION | `shot:view-coverage` (object-id mask, default view from eye heights 1.10 / 1.20 / 1.35 m); DC-R4-01, DC-R4-02 | Thin the cell field until it passes |
| RC-04 | R4, unchanged. Opaque, world-locked cockpit structure covers at least this share of the default view, including the whole lower edge and both lower corners | >= 25 % of the view area | ADULTS for the direction (CL-15, CL-70, CL-71) + MAKER (CL-17); the 25 % is EXTRAPOLATION (the one dose test found no effect of density or opacity, CL-71) | `shot:view-coverage`; DC-R4-01 | Cockpit redesign; the placeholder in `src/core/cockpit.js` does not meet it (part J) |
| RC-05 | R4, unchanged. Angular speed of cells inside the central view | median <= 10 deg/s, none > 20 deg/s | ADULTS for the direction (CL-66, CL-67, CL-68); both numbers EXTRAPOLATION | `audit:flow-angular-speed` (every cell sampled for 10 s from E and from eye heights 1.10 and 1.35 m); DC-R4-01 | Slower factor, or fewer / further near cells; see A.2 |
| RC-06 | R4, unchanged. Angular speed of any un-hazed cell anywhere in view; linear speed of any cell within 5 m of the head | <= 30 deg/s; <= 1.4 m/s | ADULTS for the direction (CL-01, CL-67, CL-68); numbers EXTRAPOLATION (1.4 m/s is a walking-speed reference for the user's own travel, CL-18) | `audit:flow-angular-speed`; DC-R4-01 | As RC-05 |
| UI-04 | "Hazed" in RC-06 means: the fog has replaced at least this share of the cell's colour, or the cell is shown on a cockpit screen no wider than the second number. In the central view RC-05 applies to hazed cells too | fog share >= 70 %; screen <= 15 degrees wide | EXTRAPOLATION (R4 gives no definition; 15 degrees borrows the restricted field of CL-70, ADULTS, a different stimulus) | `audit:flow-angular-speed` uses this definition; DC-R4-01 | Tighten to "nothing above 30 deg/s anywhere" |
| UI-05 | The "real speed" moment (SCENES S1-01, G-02) is shown on a cockpit screen; in the world it may only be a hazed, non-directional shimmer of the far stream, never streaks or sharp cells | <= 3 s (SCENES); screen <= 15 degrees wide; world part only beyond 5 m and >= 70 % fog; flash limit UI-84 | EXTRAPOLATION | DC-R4-01 (the owner runs this moment as its own case); `audit:flow-angular-speed` | Cockpit screen only |
| RC-07 | R4, unchanged. One flow direction per scene, constant in the seat frame; no reversal; swirl at a branch is a local feature | swirl >= 5 m away and <= 20 degrees wide | ADULTS for the direction (CL-03, CL-10, CL-68); numbers EXTRAPOLATION | `audit:flow-direction` (velocity vectors of all near cells within 10 degrees of one axis; sign constant over the scene) | The swirl goes to a cockpit screen (as SCENES S2-09 already does) |
| RC-08 | R4, unchanged. Heartbeat modulation of flow speed near the student (within 5 m): steady, or fast and shallow | steady, or >= 0.8 Hz; no periodic speed change slower than 0.8 Hz; depth <= 20 % of the mean | ADULTS, one study for the visual band (CL-04), physical motion agrees (CL-72), two sources disagree; numbers EXTRAPOLATION | `audit:flow-steady` (speed of sampled cells over 10 s: no periodic component below 0.8 Hz above 2 % of the mean; any component at or above 0.8 Hz <= 20 %); DC-R4-04 | Steady flow (the default, UI-06) |
| UI-06 | Within 5 m of the head the flow is steady at the time-mean speed; the heartbeat is a sound and a needle on a cockpit gauge, not a motion of cells | pulse depth 0 within 5 m; gauge and sound at the heart rate of FACTS (SCENES FN-45), which must be >= 0.8 Hz | DECISION (BACKLOG Q-14; R4 decision 8 option b) | `audit:flow-steady`; DC-R4-04 only if a surge is ever wanted | - |
| RC-09 | R4, unchanged. Seat faces across or obliquely down the stream; no cell enters a keep-out sphere round the head; none approaches the head on a collision course | seat-forward 60-120 degrees from the flow axis; keep-out radius 0.75 m | ADULTS for "expanding is worse than contracting" (CL-08, n = 16); numbers EXTRAPOLATION | `audit:head-keepout`; `audit:flow-direction` | Does not ship |
| UI-07 | The keep-out sphere is measured from the LIVE head position (the XR camera while presenting), not from E; cells fade out before they reach it, they do not pop | opacity 1 at 1.0 m falling to 0 at 0.75 m from the head | DECISION; the 1.0 m is EXTRAPOLATION | `audit:head-keepout` (emulated head moved 0.3 m forward and sideways: no cell with opacity > 0 inside 0.75 m); DC-R4-01 | Larger radius |
| RC-10 | R4, unchanged. Scale and scene changes use a fade; a zoom is shown only on a cockpit screen, never as the whole view | fade <= 0.5 s each way | Practice; no read source measured the comfort of transitions (CL-21, CL-22); project rule | `audit:fade-timing`; DC-UI-05 | Does not ship |
| UI-08 | World fade (dial steps, scale changes, scene changes inside the lesson): the world outside the glass ramps to the haze colour, the swap happens, the world ramps back. The cockpit, the reading panel, the label strip and the control bar stay visible and still throughout; a calm-view press during the fade is obeyed at once | out 0.25-0.5 s; hold at full haze 0.1-1.0 s (as long as the swap needs); in 0.25-0.5 s; no cut | 0.5 s: RC-10. Lower bound and hold: EXTRAPOLATION (a ramp, not a step, keeps UI-84) | `audit:fade-timing` (ramp lengths from the fade uniform); `audit:fade-rest-frame` (`Cockpit_*` and `UI_*` matrices and visibility unchanged during the fade); DC-UI-05 | A hold longer than 1.0 s shows a still "one moment" line on the panel; never a frozen frame |
| UI-09 | Full fade (session start, recentre, system `reset`, tracking loss): everything goes to the haze colour; this is the only time the seat frame may be placed (UI-01, UI-02) | out <= 0.5 s (0 on `reset` and tracking loss: the veil is put up in one frame); in 0.25-0.5 s | DECISION; numbers as UI-08 | `audit:fade-timing`; `audit:rig-static` | - |
| UI-10 | A change of world scale, of the scene root, or of which scene is visible happens only in frames where the world fade (or the calm-view glass, UI-13) is complete | fade = 1 in the frame of the swap | DECISION (makes RC-10 checkable) | `audit:swap-under-fade` | Does not ship |
| UI-11 | The magnification dial descent (SCENES S0-06): five marks, four presses, never a flight. Each press is one world fade (UI-08) to a STILL, world-locked picture; nothing outside moves at any mark; the next press is locked until the fade has finished and the picture has been seen. Any zoom animation between marks plays on the dial's own face or a cockpit screen | 4 fades; lock-out after fade-in >= 1.0 s (so four presses take >= 8 s); zoom animation area <= 15 degrees wide; big scale read-out (UI-52) shown >= 2 s; nothing nearer than 0.75 m; a flat backdrop, if used, >= 5 m away | DECISION on RC-01 / RC-10. Lock-out, 2 s, 5 m: EXTRAPOLATION | `audit:dial-lockout` (driver presses the dial 10 times in 1 s: exactly one step is taken); `audit:swap-under-fade`; `audit:background-static` at every mark; DC-UI-05 | Fewer marks; never a faster or animated descent |
| UI-12 | The camera is never rotated, rolled, shaken or offset by the app; nothing with content is attached to the head (no HUD, no head-locked status strip, no head-locked vignette). The only head-attached object is the featureless veil of the full fade; dev read-outs exist only behind a dev URL parameter | 0 head-locked objects with content | ADULTS for the direction (CL-10); MAKER (CL-46 discourages head-locked HUDs); DECISION for "no status strip" (the cockpit-locked label strip does that job, and the view edge is where foveation is coarsest, R3 CL-27) | `audit:no-head-locked` (no visible descendant of the XR camera other than the veil, without dev parameters) | Does not ship |
| RC-11 | R4, unchanged. During the age clock the flow does not speed up with the clock; a growing surface moves slowly and keeps its distance | flow rate unchanged (SCENES: flow replaced by still haze); surface <= 5 deg/s; never nearer than 1.5 m | EXTRAPOLATION (no study of time-lapse surroundings exists) | `audit:surface-speed` (lesion vertices sampled through the time-lapse, angular speed from eye heights 1.10 / 1.20 / 1.35 m); DC-R4-03 | The growth is shown on the cross-section map only |
| RC-15 | R4, unchanged. Nothing startles: no object moves fast towards the face, no sudden loud sound; the rupture is side-on, at a distance, announced | rupture >= 3 m away; cue >= 2 s before | MAKER and child-safety guidance (CL-25, CL-61); numbers EXTRAPOLATION | `audit:rupture-distance` (distance and bearing of `Artery_*` cap from E; cue-to-event time in the driver log); review; pilot | The diagram version (SCENES S3-91) |
| UI-13 | The calm view and the calm pauses "close the shutters" by making the cockpit glass opaque with a fade. No slat, door or wipe sweeps across the view | fade <= 0.5 s; 0 moving edges | DECISION; reason: an edge sweeping the whole view is large-field motion (direction: CL-06, CL-70, ADULTS). EXTRAPOLATION | `audit:calm-stillness` (part B) | - |
| UI-14 | Panels, instruments, callouts and highlights appear and disappear in place by an opacity fade; they never slide, fly in, grow from a point, or follow the head | fade 0.15-0.3 s | DECISION (RC-01 applied to UI); numbers EXTRAPOLATION | `audit:ui-static` (matrix of every `UI_*` object constant while visible) | - |

### A.2 What may move in the view, and how fast

Limits per distance band. The angular limits are RC-05 and RC-06; the metre-per-second columns are the same limits converted
(v = angular speed x distance; COMPUTED). Distances are from the live head position.

| Band | What may be there | Limit | The same limit as a linear speed |
|---|---|---|---|
| Nearer than 0.75 m | Nothing that moves (RC-09). Cells fade out between 1.0 and 0.75 m (UI-07) | - | - |
| 0.75-2 m, central view | Sparse cells | each <= 20 deg/s; median of all cells in the central view <= 10 deg/s | 20 deg/s = 0.26 m/s at 0.75 m, 0.35 m/s at 1 m, 0.70 m/s at 2 m. 10 deg/s = 0.13 / 0.17 / 0.35 m/s |
| 0.75-2 m, outside the central view | Cells | <= 30 deg/s | 0.39 m/s at 0.75 m, 0.52 m/s at 1 m, 1.05 m/s at 2 m |
| 2-5 m, central view | Cells | each <= 20 deg/s, median <= 10 deg/s, and <= 1.4 m/s | 0.70 m/s at 2 m; from 4.0 m outwards the 1.4 m/s limit is the tighter one (16 deg/s at 5 m) |
| 2-5 m, outside the central view | Cells | <= 30 deg/s and <= 1.4 m/s | 1.05 m/s at 2 m; from 2.7 m outwards the 1.4 m/s limit is the tighter one |
| Beyond 5 m, not hazed | Cells, tracer line, swirl (RC-07) | <= 30 deg/s (central view: <= 20, median <= 10) | 2.6 m/s at 5 m, 5.2 m/s at 10 m (central view: 1.7 / 3.5 m/s) |
| Beyond 5 m, hazed (UI-04), outside the central view | Blurred far stream | no angular limit from R4; flash limit UI-84 applies | - |
| Cockpit screen <= 15 degrees wide | Streaks, zooms, fast replays | no angular limit; flash limit UI-84 applies | - |

AGENTS.md says "fast-moving content stays in the periphery or behind the cockpit glass". After R4 this reads: nothing un-hazed is
fast anywhere; between 20 and 30 deg/s only outside the central view; anything faster only hazed or on a cockpit screen. The
periphery is also where fixed foveation is coarsest (R3 CL-27), so fine, bright, moving detail there will shimmer: keep
peripheral content low in contrast.

### A.3 The slow-motion factor: predicted speeds and the table DC-R4-01 fills in

Predicted speeds of a cell for steady time-mean flow, from the model of R4 Appendix C5 (inputs are R2's; if R2's shear rates
change, every number scales in proportion): speed = 370 per second x y x (1 - y / 60 m) / factor, where y is the distance from
the wall; the eye is 1.2 m from the wall and the cell passes at closest distance d on the lumen side (y = 1.2 + d); angular
speed = speed / d. COMPUTED; the rows for 10,000x and 1,000x reproduce R4, the others are this document's arithmetic. The
provisional factor is 5,000x (BACKLOG Q-14).

| Factor | deg/s at 0.75 m | deg/s at 1 m | deg/s at 2 m | deg/s at 5 m | m/s at 2 m | m/s at 5 m | RC-05 median (2 m cell, <= 10) | RC-05 maximum (0.75 m cell, <= 20) | RC-06 (<= 30 deg/s; <= 1.4 m/s within 5 m) |
|---|---|---|---|---|---|---|---|---|---|
| 10,000x | 5.3 | 4.5 | 3.2 | 2.4 | 0.11 | 0.21 | met | met | met |
| 5,000x (provisional) | 10.7 | 9.0 | 6.4 | 4.7 | 0.22 | 0.41 | met | met | met |
| 3,000x | 17.8 | 15.0 | 10.7 | 7.9 | 0.37 | 0.69 | NOT met by 0.7 deg/s (R4: about 3,200x is the limit) | met | met |
| 1,000x | 53 | 45 | 32 | 24 | 1.12 | 2.06 | NOT met | NOT met | NOT met (53 deg/s; 2.06 m/s) |

If the diastolic peak were shown instead of the mean, every number is 2.43 times larger (900 / 370): at 5,000x a cell at 0.75 m
would cross at 26 deg/s and break RC-05. That is the reason for UI-06.

Results table for device check DC-R4-01 (steady flow, planned density, stationary wall and haze visible, 5 minutes per row, the
Fast Motion Sickness rating asked once a minute: 0 = fine, 20 = about to be sick). The owner fills it in first, pilot students
second. Pass per row: no rating above 5 and no report of "I am moving" (R4). The factor that ships is the FASTEST row that
passes for every tester AND in which cells can still be followed and scanned; if only 10,000x passes and cells there cannot be
followed, the scan task changes (still copies offered on the scan plate), not the limit.

| Factor | Highest rating, owner | Highest rating, students (n = ) | "I am moving" reported? | Can a cell be followed for 2 s and scanned? | Eyes tired after 5 min? | Verdict |
|---|---|---|---|---|---|---|
| 10,000x | pending | pending | pending | pending | pending | pending |
| 5,000x | pending | pending | pending | pending | pending | pending |
| 3,000x | pending | pending | pending | pending | pending | pending |
| 1,000x | pending | pending | pending | pending | pending | pending |
| "Real speed" moment, 3 s (UI-05) | pending | pending | pending | - | - | pending |
| Dense field at the chosen factor (RC-03 at 40 %) | pending | pending | pending | pending | pending | pending |

Until this table has results, 5,000x is a planning value and every flow number in this part is unverified.

[PARTS PENDING BELOW THIS LINE: B C D E F G H I J K]
