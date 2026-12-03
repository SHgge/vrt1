# UI RULES - what the student reads, aims at, presses, holds and is moved by (owners: xr-interaction-engineer and lesson-designer)

Status of this file: DRAFT for GATE 1 (T-004 step 4), written 2026-12-03 by xr-interaction-engineer. Parts done: definitions, A, B, C, D, E, F, G, H, I, J, K (all). Parts pending: none.
Revised 2026-12-03 after the lesson review, PERF_BUDGET and S1 (T-004 step 9): `docs/reviews/lesson-2026-12-03-UI_RULES.md` (findings LD-01..LD-26 and the five `[CONFLICT UI-xx]` items of SCENES: every ruling is in J.8), `docs/agent/PERF_BUDGET.md` part C row 4 and part E.5 (canvas and foveation rules: C.5 here), `docs/research/S1-kinematic-flow-model.md` parts B.2, C.4, C.7, E.7 (comfort table and design eye: A.3 here), `docs/audio/SOUND_LIST.md` part H.5 (J.6 and K.2 here). Reviews owed after this revision: lesson-designer (a second look at J.8 and the layouts of C.2a), quest-render-engineer (C.5, H), qa-verifier (K), sound-designer (UI-20, the haptic table), hemodynamics-sim-engineer (UI-15, UI-16, the second table of A.3), biomedical-content-expert (nothing here is medical content; the fit-check wording and the short forms of J.6 only).
Nothing in this file is verified on a headset. Every headset fact is a device check (part K) and is UNVERIFIED until it has a result. The character counts of C.2a were measured on a desktop with stand-in fonts, not with the font the lesson will bundle (none is chosen), and not in a headset.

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
  C: 30-49, D: 50-59, E: 60-79, F: 80-89, G: 90-99, H: 100-104, I: 105-119). A rule is never renumbered; a withdrawn rule
  keeps its id and says where its content went. Ids added by the revision of 2026-12-03: UI-15, UI-16 (part A), UI-31,
  UI-44 (part C). No rule was withdrawn; the rules whose content changed are listed in J.8.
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
- Coverage of R4: RC-01..RC-15 and RU-01..RU-15 each have a row here. RC-16 (the patient is a diagram; Scene 3 can be avoided)
  belongs to SCENES and the biomedical review and is referenced in UI-24 and UI-93. RU-16 (sound) belongs to the sound list and
  is referenced in UI-20 and UI-73; its numbers are not sourced.

## At a glance: the ten rules that shape the build most

1. The seat frame never moves; the student is placed once, under a full fade, at the design eye, which is 1.20 m above the
   cockpit floor and 1.20 m above the artery wall the cockpit rests on (RC-01, UI-01, UI-02, UI-15).
2. Near the student the flow is steady and slow: in the central view no cell above 20 deg/s and a median of 10 deg/s or less;
   nothing un-hazed above 30 deg/s or 1.4 m/s within 5 m; nothing moving within 0.75 m of the head. The slow-motion factor is
   whatever DC-R4-01 passes; 5,000x is the planning value, and the seat never stands inside a narrowing without a slower
   factor (RC-05, RC-06, RC-09, UI-16, part A.3).
3. A stationary wall and a static haze are always visible behind the cells; the cockpit covers at least 25 % of the view and
   moving content at most 40 % (RC-02, RC-03, RC-04).
4. Every change of scale or scene is a fade of the world outside the cockpit of at most 0.5 s each way, with the cockpit and
   the panel standing still; the magnification dial is four presses and four fades, never a flight (RC-10, UI-08, UI-11).
5. The calm view is one press away in every state (any thumb button, or the bar target), still within 1 s, and it pauses
   without losing progress; a thumb button only ever makes things calm, it never ends a calm state. Headset time starts the
   wrap-up at 28 minutes and stops the lesson at 30 (RC-12, UI-21, UI-22, RC-13, UI-27, UI-28).
6. Text: body 1.6 degrees, titles and button labels 2.4, nothing under 1.0; lines are planned at 40 characters (45 at most)
   and 3 lines; every budget is a measured width, not a count; light on an opaque dark panel at 7:1 or more; one bundled
   Cyrillic font at weight 500 or more (RU-01..RU-06, UI-32, UI-34, UI-36, C.2a).
7. Everything to read or press sits in fixed zones on a shell 1.25 m from the eye, inside 30 degrees of straight ahead, and
   nothing at all on the near console; words only in the reading panel and on the label strip, drawn marks and digits on
   instruments; nothing is head-locked (RU-07..RU-10, UI-12, UI-41..UI-43).
8. The whole lesson is played with ONE controller in EITHER hand, or the mouse: aim, press, hold. Targets of 3 degrees or more,
   4 for the always-present controls; no dwell, no grab, no thumbstick, no hand tracking (RU-11, RU-12, UI-60, UI-74, UI-77).
9. "Back to menu", "Calm view" and "Skip step" are always in the same place and never covered; the label strip always states
   magnification, scale, time factor and thinning from the simulation's own values, and one note (UI-50, UI-52).
10. No canvas upload on hover and none per frame; canvases at 1.2 to 2.5 times the eye buffer's pixels per degree, with
    mipmaps, inside the texture ceiling of `PERF_BUDGET.md`; foveation 0.5 in the artery scenes and 0 in the still scenes
    and every calm state; no network request, no remote control, and nothing completes while the headset is off (UI-38,
    UI-39, UI-45, UI-90, UI-96).

## Definitions and constants

| Term | Meaning | Number | Source |
|---|---|---|---|
| Seat frame | The fixed XR rig (`Player`) with the cockpit rest frame (`Cockpit_Root`) and everything attached to it | - | AGENTS.md; R4 |
| Design eye E | The point the cockpit and all UI are laid out around; after placement (UI-02) every student's eyes are at E, plus their own head movement. In the artery scenes the floor of the seat frame lies ON the wall surface, so E is also 1.20 m from the artery wall (UI-15) | E = (0, 1.20 m, 0) in the seat frame; y_eye = 1.20 m in the artery frame of S1 | DECISION (`src/core/xr.js:27` `SEATED_EYE_HEIGHT`; S1 B.2 takes the same value as binding) |
| Eye-buffer density e | Pixels per degree of the image the browser renders for one eye; the unit `PERF_BUDGET.md` sizes canvases in | e = 18.3 px per degree (ASSUMED: 20 x 1680 / 1832; replaced by the read-out value `views.list[0].viewport`) | `PERF_BUDGET.md` part C note 1; R3 Q1 (an inference there) |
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
| W world window | at least -21 to +21 degrees | -3 to +17 degrees | The task in the world; at most 2 callouts (UI-46). No panel and no control here during a task step | - |
| P panel zone, caption (task step) | -21 to +21 | -3.5 to -12.5 (9 degrees high; centre -8) | One caption panel, 0.96 x 0.20 m (9.15 degrees) | 1.03 m / 1.24 m |
| P panel zone, full panel (read step) | -21 to +21 | +9.5 to -12.5 (22 degrees high; centre -1.5; bottom edge where the caption's is) | One full reading panel, 0.96 x 0.48 m (21.7 degrees: the 1024 x 512 canvas of UI-38), in one of the layouts of C.2a | 1.17 m / 1.25 m |
| S instrument slots, left and right | 22 to 30 on each side | -3.5 to -12.5 | At most one instrument per slot (8 x 9 degrees). CONTROL slot, on the side of the writing hand (UI-60): what is pressed or held (a dial, a hold button). READ-OUT slot, on the other side: what is looked at (scan plate, small map, gauge, a small screen of UI-31). Drawn marks and digits only, no words (UI-43) | 1.03 m / 1.24 m |
| M monitor (added 2026-12-03) | 22 to 30, on the side of the read-out slot | +6 to -2.5 (8.5 degrees high; centre +1.75) | The patient monitor and nothing else (UI-44). Never a target; no words, no digits | 1.24 m / 1.25 m |
| L label strip | -21 to +21 | -13.5 to -18 (4.5 degrees high) | The label strip: one row of four values, one row for one note (UI-52) | 0.86 m / 1.20 m |
| F progress flank (added 2026-12-03) | 22 to 30, on the right for every student | -13.5 to -18 | Progress pips and the state line (UI-53, UI-54). Never a target; digits only. The same area on the left stays empty | 0.86 m / 1.20 m |
| C control bar | -24 to +24; the teacher mark at -28.5 to -25.5 | -19.25 to -23.75 (4.5 degrees high) | "Back to menu", "Calm view", "Skip step"; the teacher mark (part D) | 0.74 m / 1.16 m |

Heights are 1.20 + 1.25 sin(elevation); they move with E (UI-02). Gaps between zones are 1 degree or more (RU-11).
Why the flank and the monitor zone exist: the arithmetic of C.2a showed that four values, a note AND the pips do not fit the
42 x 4.5 degrees of zone L at a legible size (the pips moved out), and the lesson needs one instrument that never changes
place (J.8, `[CONFLICT UI-46]`). Both lie beyond 21 degrees of yaw, where text is not allowed (UI-43): they carry none.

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
| UI-11 | The magnification dial descent (SCENES S0-06): five marks, four presses, never a flight. Each press is one world fade (UI-08) to a STILL, world-locked picture; nothing outside moves at any mark; the next press is locked until the fade has finished and the picture has been seen. Any zoom animation between marks plays on the dial's own face or a cockpit screen | 4 fades; lock-out after fade-in >= 1.0 s (so four presses take >= 8 s); zoom animation area <= 15 degrees wide (UI-31); the new scale is line 1 of the caption at BIG size and stays until the next press (UI-52; no text leaves on a timer, UI-48); nothing nearer than 0.75 m; a flat backdrop, if used, >= 5 m away | DECISION on RC-01 / RC-10. Lock-out, 2 s, 5 m: EXTRAPOLATION | `audit:dial-lockout` (driver presses the dial 10 times in 1 s: exactly one step is taken); `audit:swap-under-fade`; `audit:background-static` at every mark; DC-UI-05 | Fewer marks; never a faster or animated descent |
| UI-12 | The camera is never rotated, rolled, shaken or offset by the app; nothing with content is attached to the head (no HUD, no head-locked status strip, no head-locked vignette). The only head-attached object is the featureless veil of the full fade; dev read-outs exist only behind a dev URL parameter | 0 head-locked objects with content | ADULTS for the direction (CL-10); MAKER (CL-46 discourages head-locked HUDs); DECISION for "no status strip" (the cockpit-locked label strip does that job, and the view edge is where foveation is coarsest, R3 CL-27) | `audit:no-head-locked` (no visible descendant of the XR camera other than the veil, without dev parameters) | Does not ship |
| RC-11 | R4, unchanged. During the age clock the flow does not speed up with the clock; a growing surface moves slowly and keeps its distance | flow rate unchanged (SCENES: flow replaced by still haze); surface <= 5 deg/s; never nearer than 1.5 m | EXTRAPOLATION (no study of time-lapse surroundings exists) | `audit:surface-speed` (lesion vertices sampled through the time-lapse, angular speed from eye heights 1.10 / 1.20 / 1.35 m); DC-R4-03 | The growth is shown on the cross-section map only |
| RC-15 | R4, unchanged. Nothing startles: no object moves fast towards the face, no sudden loud sound; the rupture is side-on, at a distance, announced | rupture >= 3 m away; cue >= 2 s before | MAKER and child-safety guidance (CL-25, CL-61); numbers EXTRAPOLATION | `audit:rupture-distance` (distance and bearing of `Artery_*` cap from E; cue-to-event time in the driver log); review; pilot | The diagram version (SCENES S3-91) |
| UI-13 | The calm view and the calm pauses "close the shutters" by making the cockpit glass opaque with a fade. No slat, door or wipe sweeps across the view | fade <= 0.5 s; 0 moving edges | DECISION; reason: an edge sweeping the whole view is large-field motion (direction: CL-06, CL-70, ADULTS). EXTRAPOLATION | `audit:calm-stillness` (part B) | - |
| UI-14 | Panels, instruments, callouts and highlights appear and disappear in place by an opacity fade; they never slide, fly in, grow from a point, or follow the head | fade 0.15-0.3 s | DECISION (RC-01 applied to UI); numbers EXTRAPOLATION | `audit:ui-static` (matrix of every `UI_*` object constant while visible) | - |
| UI-15 | Added 2026-12-03. Station of the seat in the artery (settles S1 O-01 and the difference between S1 and the art bible). Composition "wall as floor": the floor of the seat frame lies ON the wall surface and nothing flows beneath the seat; E is therefore 1.20 m from the wall for every student (UI-02 puts the eyes at E whatever the real eye height); seat-forward runs along the wall, across the stream; the stream crosses the view in one direction, the same in every artery scene. The stationary wall fills the lower view and rises ahead, behind the cells | y_eye = 1.20 m (tolerance +0.10 m, -0); seat-forward 90 degrees from the flow axis (RC-09 allows 60-120); the forward line of sight meets the wall 8.4 m ahead (sqrt(30^2 - 28.8^2), COMPUTED; S1 B.2 gives 8.5 from the approximation sqrt(2 x 30 x 1.2)) | DECISION. Reasons: (1) the wall is in view below and ahead, which is what RC-02 and RC-03 ask for; with the wall behind the seat only the haze would stand behind the cells; (2) lower speeds in the central view (A.3, Table 2); (3) a higher eye puts the student into faster blood: at 1.70 m the near angular speeds are 15 to 40 % higher and the slowest factor that meets RC-05 looking up rises from 3,210 to 3,680 (S1 table B.2a; A.3, Table 3) | `audit:seat-station` (distance from E to the nearest point of `Artery_Wall*` between 1.20 and 1.30 m in every artery scene state; seat-forward 85-95 degrees from the flow axis; the sign of the flow the same in all scenes); `audit:flow-angular-speed`; DC-R4-01 | The eye may sit higher than 1.30 m only after A.3 has been recomputed for that height and DC-R4-01 has been run at it |
| UI-16 | Added 2026-12-03. A narrowing at the station. Near-wall speeds at the seat are multiplied by the local shear factor (R0 / R_local)^3 (S1 C.7). In Scenes 2 and 3 the seat stands at the upstream shoulder of the deposit. A step that needs a station inside a narrowing slows the flow for that step by at least the same factor, changes it only under a world fade, and the label strip shows the factor in force (UI-52) | local diameter reduction at the station <= 10 % (factor <= 1.37); inside the lesson's 29 % narrowing the factor is 2.83; K for such a step >= 5,000 x 2.83 = 14,150 | COMPUTED from S1 C.7 (its design rule C-08, taken over here as binding); the limits it protects are RC-05 and RC-06 (EXTRAPOLATION) | `audit:seat-station` (lumen radius at the station >= 0.90 R0, or the K of the step raised by the factor); `audit:flow-angular-speed` in every scene state with flow (it measures, so it needs no factor); DC-R4-01, row "shoulder" | The view of that step moves to the cross-section map or a figure page (UI-31) |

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

The flow hull (answer to S1 O-05; a working assumption until the cockpit is designed, J.7). S1 E.7 treats the cockpit as a
solid bump on the wall on which the blood stands still, so that cells glide over the seat and the nearest cells are the
slowest. This document accepts the rule and sets what the hull must do; its formula stays with S1.

- It is closed down to the wall: nothing flows beneath the seat (UI-15; S1 ruling C-07).
- It encloses the keep-out sphere of RC-09: its top is 1.95 m above the wall (1.20 + 0.75). The fade of UI-07 stays as the
  backstop for a head that moves.
- Along the stream its slope is at most 0.5 (S1), so no cell's path tilts by more than 27 degrees.
- ACROSS the stream it is narrow: a ridge along the flow, not a round hill. At eye height it ends within 1.0 m of the eye
  line, so that cells pass at eye level in the world window from 1.0 m outwards. A round hill with a slope of 0.5 on every
  side (the default of S1 E.7) is 1.20 m high as far as 2.6 to 3.5 m from its centre (COMPUTED for the two cosine shapes its
  one-line formula allows), so it would lift every lane ahead of the seat above eye level out to that distance and empty
  the middle of the world window, where the scan tasks are. Whether the lift rule of S1 accepts a ridge is S1's to confirm.
- It is a rule of the flow, not a drawn object. No verdict of A.3 counts its benefit.

### A.3 The slow-motion factor: predicted speeds and the table DC-R4-01 fills in

Predicted speeds of a cell for steady time-mean flow, from the model of R4 Appendix C5 (inputs are R2's; if R2's shear rates
change, every number scales in proportion): speed = 370 per second x y x (1 - y / 60 m) / factor, where y is the distance from
the wall; the eye is 1.2 m from the wall and the cell passes at closest distance d on the lumen side (y = 1.2 + d); angular
speed = speed / d. COMPUTED; the rows for 10,000x and 1,000x reproduce R4, the others are this document's arithmetic. The
provisional factor is 5,000x (BACKLOG Q-14). All distances in the column heads are closest distances from the eye.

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

---

## B. Calm view, pauses, limits

The calm view is the app's one answer to "I feel unwell", "I am scared", "the teacher wants everyone to stop" and "something is
wrong with the tracking". It is taught before anything moves (SCENES S0-03) and is never more than one press away.

| Id | Rule | Number | Grade | Check | If it cannot be met |
|---|---|---|---|---|---|
| RC-12 | R4, unchanged. Calm view: one press on the same control in every scene hides all moving content and lowers sound; lesson state is kept | reached in <= 1 s; 0 moving objects | ADULTS for its ingredients (CL-09, CL-70, CL-27); design inference, no study of a calm view; the 1 s is EXTRAPOLATION | `audit:calm-stillness`; DC-R4-08; DC-UI-06 | Does not ship: no scene with motion is released without it |
| UI-20 | What the calm view is: the cockpit glass is opaque (UI-13); every moving object is hidden and its simulation time is stopped; one still full panel shows the title `[TERM: calm view]`, at most 3 lines `[TERM: calm view advice: look here, breathe; if it does not pass, take the headset off and raise your hand]` and the button `[TERM: continue]`; all sound loops ramp down and no new sound starts. The only things that still move are the student's own controllers, rays and hover highlights. The control bar stays | sound <= 25 % of the lesson level (-12 dB) within 1 s, by a ramp; 0 objects with a changing matrix or time uniform outside `Player` | DECISION; the sound level is EXTRAPOLATION (sound-designer sets the final value, RU-16) | `audit:calm-stillness` (entered from every step of the driver: after 1 s no world matrix and no animated uniform changes for 5 s; master gain <= 0.25) | - |
| UI-21 | Resolves SCENES G-04. The calm view has three controls, the same in every scene: (a) the "Calm view" target in the middle of the control bar (part D); (b) ANY face button of EITHER controller (A, B, X, Y), on button-down; (c) the Space key on desktop. They work in every state: any step, a hold in progress, a panel or the menu open, a confirmation armed, a hint showing, a world fade running. The thumbrest, the thumbstick and the menu button do nothing | face buttons = gamepad buttons 4 and 5 (bundled `meta-quest-touch-plus` profile, read 2026-12-03); thumbrest 6, thumbstick 3 and menu 7 ignored | DECISION. Reason: "the round button under your thumb" needs no aiming, works with one hand, either hand, eyes closed, and nothing else in the lesson uses those buttons, so a wrong press costs nothing (UI-22). MAKER for the indices | `audit:calm-reachable` (driver: in each UI state, each of the three controls toggles the calm view); DC-UI-06; DC-UI-11 (the indices on the device) | If the Quest Browser does not deliver the face buttons: control (a) only, and DC-R4-08 is re-run |
| UI-22 | The calm view PAUSES; it does not reset. Leaving it (same controls, or `[TERM: continue]` on its panel) resumes the step exactly where it was: step state, simulation time, hint timers and the step timer were frozen. A hold in progress is ended as a release (UI-67). After a toggle, further toggles are ignored for a short time | toggle lock-out 1.0 s | DECISION (changes SCENES convention 4, part J). Reason: an accidental thumb press, or the teacher's "calm view" for the whole class, must not cost a student their progress. Lock-out: EXTRAPOLATION | `audit:calm-resume` (driver: enter and leave in the middle of every step type; step state before = after; two presses 0.2 s apart = one toggle) | Fallback: restart the current step (SCENES as written) |
| UI-23 | The app enters the calm view by itself, and says why on the panel, when: no controller has been tracked for a while; head tracking is lost; the session comes back from hidden (UI-96); the headset-time limit is reached (UI-28); a calm pause begins (UI-25). Entering by itself never completes or skips a step | no controller for 10 s; no head pose, or an emulated position, for 1 s | DECISION; both times EXTRAPOLATION. Reason: without a controller the student cannot reach the calm view, and without head tracking the world would move with the head | `audit:calm-auto` (driver disconnects both emulated controllers; drops the viewer pose) ; DC-009 (extended) | - |
| UI-24 | What a student who feels unwell does, in this order, and the app supports each step: (1) press any thumb button: calm view; (2) look at the still panel or close the eyes; (3) if it has not passed, take the headset off and raise a hand (the app pauses by itself, UI-96). A calm view that the student has been in for a while adds one line `[TERM: still unwell? take the headset off and tell your teacher]`. In Scene 3 the calm panel has a second button `[TERM: continue as a diagram]` (SCENES S3-91; RC-16). The app never ends the lesson because of calm-view use; it logs the uses and the teacher decides (SCENES F.4: a second use, or any report of nausea, headache or blurred sight, means the student finishes on the cast screen) | extra line after 60 s in the calm view | DECISION on R4 Q6; MAKER for "stop at blurry vision, pain, headache, nausea" (CL-25) and "symptoms fade when use stops" (CL-27); 60 s EXTRAPOLATION | `audit:calm-stillness`; review (lesson-designer, teacher guide); pilot DC-R4-09 | - |
| RC-13 | R4, unchanged. Flow scenes are interrupted by a calm pause; total headset time is bounded | <= 15 min of flow without a pause of >= 60 s; total <= 30 min | CHILDREN 10-12 for 30 min seated (CL-29, industry-funded); ADULTS for "longer is worse" (CL-11, CL-12); 15 min and 60 s EXTRAPOLATION; no read source shows that short pauses reduce symptoms (CL-32): the pauses are kept for learning (CL-60) and prudence | `driver` with a fake clock; pilot DC-R4-09 | The lesson is shortened (SCENES H.2), never the limit raised |
| UI-25 | Calm pauses (SCENES C1-01 after Scene 1, C2-01 after Scene 3) are the calm view with a thinking prompt. `[TERM: continue]` appears after a delay; "Skip step" stays available and logs `pause_skipped`. If flow has been visible for the RC-13 time without a pause, the next step boundary opens a calm pause by itself | continue after 45 s (SCENES); pause target 60 s; forced pause at 15 min of flow-visible time; SCENES plans <= 10 min | SCENES (G-11) and RC-13; DECISION for the forced pause | `driver` (fake clock: 15 min of flow-visible time, then a step boundary: the pause panel is shown) | - |
| UI-26 | Headset time is counted while the XR session is visible to the student, in every state (steps, calm view, pauses, menu); not while the session is hidden, blurred by the system menu or ended. It belongs to the student: it continues across sessions and is reset only by `[TERM: new student]` (UI-97) | 1 counter per student; a frame longer than 1 s adds 0 | DECISION (SCENES F.3: time off the head does not count) | `driver` (fake clock; hide, end and restart the session: the counter is continuous and excludes hidden time) | - |
| UI-27 | At the planned headset time the label strip shows `[TERM: last scene]` for the rest of the lesson and the pace keeper offers no more DEEPEN or EXTRA steps. Nothing is interrupted | 28 min (SCENES B.1) | DECISION (SCENES); the value is a teacher preset | `driver` | - |
| UI-28 | At the headset-time limit the app goes to the calm view (<= 1 s, a hold is ended) with a still panel: `[TERM: take off your headset slowly]`, the student's log code (SCENES S5-04) and no continue button. State is saved; unfinished steps are logged "not reached". Entering VR again shows the same panel until `[TERM: new student]`. The limit is a teacher preset that can be lowered, never raised above the RC-13 value | 30 min | RC-13; DECISION for the behaviour. Reason for the log code: the worksheet link (SCENES G-06) must survive a lesson that runs out of time | `driver` (fake clock at 30 min in every scene; re-entry) | - |
| UI-29 | Vignette: NOT in the first build. There is no head-locked vignette and no motion-triggered vignette. A cockpit-locked "narrow window" (the glass opaque except a window in front) is held in reserve for the case that DC-R4-01 fails at every usable factor | reserve window <= 40 degrees wide (EXTRAPOLATION) | DECISION (changes "optional comfort vignette" in AGENTS.md, part J). Reasons: the evidence for vignettes is for camera travel (CL-19, ADULTS), and here the camera never moves, so there is nothing to trigger one (R4 Q3 item 4); the fixed cockpit already restricts the view (RC-04) and the calm view removes the stimulus (RC-12); a head-locked ring is head-locked content (UI-12) drawn where foveation is coarsest and costs a blended full-view layer (R3 recommendation 9) | `audit:no-head-locked` | If DC-R4-01 fails: build the narrow window as a cockpit part, with its own device check |

---

## C. Text and panels

All sizes are font sizes (the em), as visual angles from E. The binding number is the ANGLE; millimetres and canvas pixels follow
from it. Nothing about legibility is verified: R4 found no study of Cyrillic in a headset, and the sizes err large on purpose.

### C.1 Sizes

| Id | Rule | Number | Grade | Check | If it cannot be met |
|---|---|---|---|---|---|
| RU-01 | R4, unchanged. No text below the floor size | 1.0 degree (21.8 mm at 1.25 m; 34.9 mm at 2 m) | ADULTS, second hand (CL-43) + MAKER (CL-38, CL-40); moderately supported | `audit:text-angular-size`; DC-005 / DC-UI-01 | The text is cut or moved to the teacher guide |
| RU-02 | R4, unchanged. Body text (instructions, explanations) | 1.6 degrees, never below 1.4 (34.9 / 30.5 mm at 1.25 m) | As RU-01; the step above the 1.2-1.4 degrees of the sources, for Cyrillic and young readers, is EXTRAPOLATION | `audit:text-angular-size`; DC-UI-01 | Shorten the text (RU-06), never the letters |
| RU-03 | R4, unchanged. Titles and button labels | >= 2.4 degrees (52.4 mm at 1.25 m) | MAKER (CL-40, CL-41), ADULTS second hand (CL-43) | `audit:text-angular-size`; DC-UI-01 | Shorter label (GLOSSARY supplies a short form) |
| UI-30 | Only five size classes exist, each with a fixed use: BIG (scene title; the scale read-out at the moment it changes), TITLE (panel titles, every button label), BODY (instructions, explanations, questions, card labels, callouts), STRIP (values on the label strip), SMALL (units, strip captions, the state line; never a sentence) | BIG 3.0, TITLE 2.4, BODY 1.6, STRIP 1.4, SMALL 1.0 degrees | R4 Q7 table (BIG, TITLE, BODY, floor); STRIP = RU-02's minimum, DECISION | `audit:text-angular-size` (every text run: angle = 2 atan(font px x panel metres per canvas px / 2 d); it must equal a class within 5 % and suit its use) | - |
| RU-04 | R4, unchanged. Weight and case: medium or heavier; no light or thin weights; sentence case | font weight >= 500 | MAKER for the direction (CL-40, CL-41, CL-42); 500 is EXTRAPOLATION | `audit:text-style` (every `ctx.font` weight >= 500; no string of 2 or more letters that is all capitals) | - |

Conversion table. "Display px" = angle x 20 (CL-38). "Canvas px" = angle x 20 x k, rounded up, where k is canvas pixels per
display pixel at the panel centre (UI-38): the same at every distance. COMPUTED; recomputed from R4 Appendix C1.

| Class | Degrees | mm at 1.25 m | mm at 1.75 m | mm at 2.0 m | Display px (em) | Lowercase height, display px (0.53 em, an assumption until read from the font) | Canvas px at k = 1.45 (this project, UI-38) | Canvas px at R4's reference density (2048 px per metre): at 1.25 m / at 2 m |
|---|---|---|---|---|---|---|---|---|
| SMALL | 1.0 | 21.8 | 30.5 | 34.9 | 20 | 10.6 | 29 | 45 / 71 |
| STRIP | 1.4 | 30.5 | 42.8 | 48.9 | 28 | 14.8 | 41 | 63 / 100 |
| BODY | 1.6 | 34.9 | 48.9 | 55.9 | 32 | 17.0 | 47 | 71 / 114 |
| TITLE | 2.4 | 52.4 | 73.3 | 83.8 | 48 | 25.4 | 70 | 107 / 172 |
| BIG | 3.0 | 65.5 | 91.6 | 104.7 | 60 | 31.8 | 87 | 134 / 215 |

The shell's launch panel (0.9 m wide, 1024 logical px, at 1.25 m: 1.138 px per mm) draws its title at 84 px (3.4 degrees), its
button label at 60 px (2.4) and its small line at 40 px (1.6): inside this table.

### C.2 Amount of text, line length, spacing

| Id | Rule | Number | Grade | Check | If it cannot be met |
|---|---|---|---|---|---|
| RU-06 | R4, unchanged. Line length and amount per panel | <= 45 characters per line on a panel 42 degrees wide; <= 3 lines of body text | MAKER for the direction ("limit line length", 41 degree field: CL-40); the 0.55 em advance and the 3 lines are EXTRAPOLATION | `audit:text-fits`; `tools` string check (H-03); DC-UI-01 | Page the text (UI-49) |
| UI-34 | The text budget per panel layout (BACKLOG Q-26). Caption (task step): at most 2 lines of BODY; the third line is reserved for the hint (UI-86); no title; no buttons except a page turn. Full panel, explain layout: one TITLE line, at most 3 BODY lines, one row of at most 2 buttons. Full panel, question layout: at most 2 BODY lines, then at most 3 answer buttons stacked one under the other. Full panel, card layout: at most 2 BODY lines, then at most 4 picture cards in one row, each with a BODY label of at most 2 lines | Characters, spaces included: BODY line 45; TITLE line 28; button label in a row of two 12; stacked answer label 26; card label line 8 (4 cards) or 11 (3 cards); label-strip field 20; control-bar label 10. Heights with 1 degree margins: explain layout 17.6 of 22 degrees (one spare BODY line, used by the hint, UI-86); question layout 21.5 of 22 | RU-06 for 45 x 3. The other counts are COMPUTED from the zone widths with R4's 0.55 em advance (an assumption): they are guidance for the script; the binding test is the measured width | `audit:text-fits` (every line measured with the bundled font: width <= 90 % of its text block; line count <= the layout's) | Shorter wording from SCRIPT; a second page; never a smaller class |
| UI-35 | Line spacing and setting: BODY lines 1.4 em apart, TITLE 1.3 em; body left-aligned and ragged right, titles and button labels centred; line breaks are written in SCRIPT, never made by a wrapping algorithm or a hyphen; text is never justified, never laid over a picture or the world, never animated (no typewriter, no scrolling, no marquee) | 1.4 em; 1.3 em | EXTRAPOLATION (R4 gives no spacing; Android XR says only "avoid crowding", CL-40). Reason for 1.4: Mongolian text has descenders (ц, щ, у, ү, р, ф) and marks above capitals (Ё, Й) | `audit:text-style` | - |
| UI-48 | Reading-time allowance of a panel: the time a student is given to read before anything is expected of them. It delays the hint timers (UI-86) and enters the step budgets of SCENES. No text ever disappears, changes or advances on a timer: only a press does that | T = 2 s + 1 s per 10 characters (title and body, spaces included); a full 3 x 45 panel: 15.5 s | EXTRAPOLATION (no reading-speed data for Mongolian at 20 px per degree; SCENES H.3 lists this as unknown) | `driver` (no panel content changes without an input event, except hints after T); pilot: the per-step seconds of the log (SCENES E.2) replace the formula | - |
| UI-49 | A thought longer than the budget is split into pages of the same panel. Every page obeys UI-34; the page turn is a press on `[TERM: next]` at the bottom right of the panel, `[TERM: back]` at the bottom left from page 2 on; position is shown by drawn pips, not by text; the last page carries the step's action | <= 3 pages per thought (SCENES uses at most 2) | DECISION (BACKLOG Q-26); 3 is EXTRAPOLATION | `audit:text-fits`; `driver` (every page reachable; "back" returns) | Cut the text |
| RU-15 | R4, unchanged. One idea per panel; narration, if any, says the panel's idea and never a different one; each scene ends with a recap the student triggers | checklist | ADOLESCENTS (grade 6-7: CL-60) + ADULTS (CL-58); the best-supported rule for this age | review (lesson-designer; script review) | - |
| UI-47 | At most one new term per panel. At its first appearance the term is set in weight 700 (a shape cue, not a colour cue) and SCRIPT marks it | 1 new term per panel | DECISION (old UI_RULES, SCENES convention 5) | string check (H-03): each panel record has at most one `newTerm`, and it is a GLOSSARY term | - |

### C.3 Contrast, colour, material

| Id | Rule | Number | Grade | Check | If it cannot be met |
|---|---|---|---|---|---|
| RU-05 | R4, unchanged. Contrast of text against its panel; light text on a dark panel in the artery scenes; panel not pure black | ratio >= 7:1; panel background >= 13/255 sRGB | ADULTS for light-on-dark in dim scenes (CL-45); MAKER for 13/255 (CL-46); 7:1 is the WCAG AAA flat-screen value, not measured in VR (CL-44) | `audit:text-contrast` (WCAG relative-luminance formula on the two colours); DC-UI-01 | Change the colours |
| UI-32 | A dark translucent panel is not allowed behind text: the panel body is OPAQUE wherever text or a target is drawn, so the contrast is a property of two colours and not of the scene behind. Text is off-white, never pure white. Dimmed (unavailable) buttons stay readable. Outlines, pips and focus rings stand out from what they lie on | panel alpha 1.0 under text; brightest text channel <= 240/255; dimmed label >= 4.5:1; non-text marks >= 3:1 | DECISION. Reasons: the scenes are pale (ART_BIBLE: wall `#EDE6DA`), so a see-through dark panel loses contrast exactly where the wall is; cells moving behind letters are text over a moving background (RU-13); an opaque panel is not a blended layer (R3 recommendation 9). 240/255: EXTRAPOLATION (R4 folklore on lens glare). 4.5:1 and 3:1: WCAG 2.2 SC 1.4.3 and 1.4.11, flat-screen values (read 2026-12-03) | `audit:text-contrast`; `audit:ui-material` | - |
| UI-33 | UI materials are unlit, not tone-mapped, not fogged, and the panel body writes depth. Cyan is the interface hue (ART_BIBLE) but colour is never the only cue: every state (hover, pressed, chosen, locked, dimmed, hint) also changes a shape (outline weight, a drawn mark, a pattern) and, where it is an event, has a sound | `toneMapped: false`, `fog: false`, `transparent: false` on panel bodies | DECISION (old UI_RULES; ART_BIBLE) | `audit:ui-material`; `shot:states` (each state rendered in greyscale must still be told apart by the reviewer) | - |

### C.4 Font and characters

| Id | Rule | Number | Grade | Check | If it cannot be met |
|---|---|---|---|---|---|
| UI-36 | One bundled font family under the SIL Open Font License (BACKLOG Q-06, H-02), sans-serif, with a high lowercase; two weights only. It is loaded and confirmed before the first panel canvas is drawn; a system font is never used silently. It contains every Mongolian Cyrillic letter in both cases, the digits and the characters of UI-37 | weights 500 and 700; lowercase (x) height >= 0.50 em; 35 letters x 2 cases | MAKER for "sans-serif with a high x-height", "normal or heavier" (CL-41, CL-42); 0.50 is EXTRAPOLATION; the licence row is BACKLOG Q-06 | `audit:font-loaded` (`document.fonts.check` true for both weights before the first draw; the width of a test string differs from the fallback font's); `audit:font-glyphs` (every character of UI-36 / UI-37 and of the string table has a glyph: its drawn pixels differ from the missing-glyph box); `audit:font-metrics` (x-height and mean advance of the string table read from the font; they replace the 0.53 and 0.55 assumptions) | The system sans-serif of the Quest Browser (it drew Ө and Ү correctly in VR BioLab; DC-005) with the audit marked failed |
| UI-37 | Characters allowed in student-facing text: Cyrillic letters, digits, the space, and the punctuation `. , : ; ! ? ( ) % -` and the two dashes. The characters `= + /` and the angle quotation marks are added only after `audit:font-glyphs` passes for them. No emoji, no symbol font, no Latin letter (units and "x times" are written as GLOSSARY says); icons are drawn shapes, never glyphs | - | DECISION (old UI_RULES; AGENTS.md). The scale label needs "=", which `src/dev/audit.js:54` does not allow today (part J) | `audit:no-emoji-in-strings` (exists; its character set follows this rule) | Reword without the character |

Letters that must be verified on the headset at the SMALL and BODY sizes (DC-UI-01), all 35 in both cases:
А Б В Г Д Е Ё Ж З И Й К Л М Н О Ө П Р С Т У Ү Ф Х Ц Ч Ш Щ Ъ Ы Ь Э Ю Я and
а б в г д е ё ж з и й к л м н о ө п р с т у ү ф х ц ч ш щ ъ ы ь э ю я.
Pairs and groups that must be told apart (the first two rows are from R4 Q7 item 8; the rest are this document's additions,
EXTRAPOLATION: no legibility study exists for any of them):

- Ө / О and ө / о (a thin bar); Ү / У and ү / у (a straight stem against a tail). Code points U+04E8, U+04E9, U+04AE, U+04AF.
- The stroke letters и н п л ц ш щ.
- Ё / Е, ё / е; Й / И, й / и (marks above); Ш / Щ, ш / щ, ц / щ (a small tail); Ъ / Ь / Ы, ъ / ь / ы; З / Э, з / э.
- Letter against digit: О / 0, З / 3, б / 6, Ө / 0.

### C.5 Canvases and textures (what the renderer limits; from R3)

| Id | Rule | Number | Grade | Check | If it cannot be met |
|---|---|---|---|---|---|
| RU-14 | R4, unchanged. Panel textures are not minified without mipmaps | <= 1.5 canvas px per display px at the design distance, or mipmaps + trilinear on | Engineering rule; the 1.5 is EXTRAPOLATION | `audit:canvas-density` | - |
| UI-38 | Reading canvases are sized for the display, not above it: k canvas pixels per display pixel at the panel centre, mipmaps off, linear filtering. Reference canvases at 1.25 m (1333 px per metre): full panel 1280 x 640, caption 1280 x 256, label strip 1280 x 128, control bar 1536 x 128 | k = 1.3 to 1.5 (k = canvas px per metre x 0.017455 x distance / 20) | DECISION inside RU-14. Reasons: the panel shows 20 px per degree and the eye buffer probably fewer (R3 Q1), so more canvas pixels add upload cost and shimmer, not sharpness; with mipmaps on, k = 1.45 would be drawn half from the next mip level, which blurs. The range is EXTRAPOLATION: DC-UI-01 compares k = 1.0, 1.45 and 2.3 with mipmaps | `audit:canvas-density`; DC-UI-01 | If DC-UI-01 prefers the dense canvas: k = 2.0-2.5 with mipmaps and anisotropy 4, and UI-39 still holds |
| UI-39 | A panel canvas is uploaded only when its content changes (step, page, hint, answer state): never per frame and never for hover, press, focus or progress, which are drawn by separate geometry or a material uniform. Text that changes more than once a second is not canvas text (use a needle, a bar or pips). All canvases of a scene are drawn and uploaded before the session or behind a fade | 0 uploads per hover or press; <= 1 canvas upload in any frame; live-updating canvases <= 512 x 256 | R3 Q10 (whole-canvas upload on the main thread; "512 px class"; `PERF_BUDGET.md` records the 2048 x 1024 upload on hover as a defect, BACKLOG H-11); AGENTS.md | `audit:texture-uploads` (texture versions counted per frame through a driver run with 200 hover changes); DC-011 | - |
| UI-40 | All text is drawn with the canvas 2D API into canvas textures. `troika-three-text` is not used in the first build | 1 text path | DECISION (AGENTS.md: "only where needed"; UI-39 leaves no text that needs it) | `audit:ui-material`; bundle check | Revisit only for text that must change every frame |
| UI-45 | While a full panel or a caption with more than one line is on screen, fixed foveation is at most half of the browser's scale, and it changes only at a fade | `setFoveation` <= 0.5 on the 0-1 scale (which level that is, is not published: R3) | MAKER: "place high-contrast items, such as text, in the center of the frame" (R3 CL-27); the 0.5 is R3 recommendation 8's start value, EXTRAPOLATION until R3's E-R3-08. `src/render/renderer.js:14` sets 1.0 today (part J) | `audit:foveation-with-text`; DC-UI-02 (the SMALL line read at yaw 0, 15 and 21 degrees with foveation 0, 0.5 and 1) | Text zone narrowed to what DC-UI-02 shows as sharp |

### C.6 Placement

| Id | Rule | Number | Grade | Check | If it cannot be met |
|---|---|---|---|---|---|
| RU-07 | R4, unchanged. Reading panels: distance from the eye | 1.0-2.0 m (preferred 1.25-1.75); nothing to read nearer than 0.75 m | MAKER (CL-40, CL-46); 0.75 m is EXTRAPOLATION (the focal distance of the 3S is not known) | `audit:ui-within-view` (exists; its limits change to these, part J) | - |
| RU-08 | R4, unchanged. No ray-operated UI in the "reach and miss" zone; touch props close | no ray UI at 0.5-0.8 m; touch props <= 0.45 m | MAKER (CL-49), adult arms | `audit:ui-within-view` | - |
| RU-09 | R4, unchanged. Primary panels (what must be read or clicked to continue) | centre within 20 degrees of seat-forward; no required target beyond 30 degrees | MAKER (41 degree field, CL-40); 30 degrees is EXTRAPOLATION (folklore, CL-52) | `audit:ui-within-view`; `audit:targets-in-cone` | - |
| RU-10 | R4, unchanged. Panel centre relative to the eye line for every eye height 1.10-1.35 m | 0-15 degrees below | ADULTS at desk monitors (CL-51, n = 12); EXTRAPOLATION to a headset | `audit:placement-eye-relative` | - |
| RU-13 | R4, unchanged. Panels are world-locked or cockpit-locked; no text on moving objects (a cell's label appears while the cell is held still) | checklist | MAKER (CL-64) | `audit:ui-static`; `audit:no-head-locked` | - |
| UI-41 | Every panel, strip and instrument sits in its zone on the UI shell (Definitions) and faces E. A second shell is allowed for one large still screen (the X-ray screen of Scene 4), with every size scaled so that the angles hold. Because of UI-02 the zones hold for every student: RU-10 is met with the caption centre 8 degrees and the full panel centre 1.5 degrees below the eye line, seated or standing | shell 1.25 m; second shell 1.75 m; quad normal within 5 degrees of the line to E | RU-07; DECISION; 5 degrees EXTRAPOLATION | `audit:placement-eye-relative`; `audit:zones` (every `UI_*` rectangle inside its zone; zones do not overlap) | - |
| UI-42 | Nothing the ray must press, and nothing that must be read, is on the near console desk. In the first build the near console is rest frame and occluder only (there are no touch props, UI-70). Dials, scan plate, gauges, the heart model and the cut-open artery model are instruments on the UI shell or objects beyond it | every ray target >= 1.0 m from E | RU-07, RU-08 (the placeholder console is 0.73-0.88 m from the eyes of seated students: inside the excluded zone). Changes SCENES ("in the middle of the cockpit console", "0.8-1.2 m"), part J | `audit:ui-within-view` (applied to every hit-testable object, not only panels) | - |
| UI-43 | Text lives only in the panel zone and the label strip; no text beyond 21 degrees of yaw. Required targets lie between +10 and -24 degrees of elevation and within 30 degrees of yaw. The world window is free of UI during a task step, and the cockpit has no structure above the lower edge of the control bar inside the forward 60 degrees | text within yaw 21; targets within elevation +10 to -24 and yaw 30; console top below elevation -25 | RU-09; R3 CL-27 (text near the lens centre); the elevations are DECISION / EXTRAPOLATION | `audit:zones`; `audit:task-window-clear`; `audit:ui-unobstructed` (exists; extended per BACKLOG H-09 to sample every target rectangle) | - |
| UI-46 | How much is on screen at once: exactly one reading panel (a caption or a full panel); the label strip; the control bar; at most 2 instruments; at most 2 callouts. A callout is BODY text of at most 20 characters on a STILL object, turned towards E once when it appears. Never two texts that must both be read before the student can act; a hint is shown in the reading panel, not beside it | 1 panel; 2 instruments; 2 callouts x 20 characters | RU-15; DECISION; counts EXTRAPOLATION | `audit:zones` (counts per frame of the driver run) | - |

Heights of the zone centres above the tracked floor for several eye heights (COMPUTED: eye height minus 0.03 / 0.17 / 0.34 /
0.46 m; the standing value is an example, no source gives standing eye heights for this age group):

| Eye height | Full panel centre | Caption centre | Label strip centre | Control bar centre |
|---|---|---|---|---|
| 1.10 m (shortest seated) | 1.07 m | 0.93 m | 0.76 m | 0.64 m |
| 1.20 m (E, desktop and emulator) | 1.17 m | 1.03 m | 0.86 m | 0.74 m |
| 1.35 m (tallest seated) | 1.32 m | 1.18 m | 1.01 m | 0.89 m |
| 1.60 m (standing, example) | 1.57 m | 1.43 m | 1.26 m | 1.14 m |

---

## D. Always-present controls

Three controls, one strip and one indicator are in the same place in every scene, every step and every state, from the first
frame after the opening fade to the end of the session. They are cockpit-locked (never head-locked, UI-12) and live in zones L
and C, which nothing else may enter.

| Id | Rule | Number | Grade | Check | If it cannot be met |
|---|---|---|---|---|---|
| RU-11 | R4, unchanged. Ray targets: hit area; always-present exits; gap between targets | >= 3 x 3 degrees; exits >= 4 degrees high; gap >= 1 degree | MAKER for 3 degrees and 1 degree (CL-49, CL-50; adults); 4 degrees is EXTRAPOLATION; novices unmeasured | `audit:target-size`; DC-R4-07 / DC-UI-04 | A bigger target; never a smaller one |
| UI-50 | The control bar holds, left to right: "Back to menu" `[TERM: menu]`, "Calm view" `[TERM: calm view]`, "Skip step" `[TERM: skip]`. Each is one target with a TITLE label and a drawn icon. They are operable by the ray of either hand and by the mouse, are never covered, overlapped or occluded from any eye height, and never move. A control that has no meaning in the current state (for example "Skip step" inside the menu) is dimmed, not removed | each hit area 15 x 4.5 degrees (0.33 x 0.10 m at 1.25 m); gaps 1.5 degrees; label <= 10 characters; hidden only during a full fade (<= 1.1 s) | AGENTS.md (always visible); RU-11; sizes DECISION | `audit:controls-always-present` (every frame of the driver run outside a full fade: the three targets exist, are visible, hit-testable from both emulated controllers and the mouse, and lie in zone C); `audit:ui-unobstructed` (exists; extended to the three rectangles from eye heights 1.10 / 1.20 / 1.35 m and after UI-02 placement) | Does not ship |
| UI-51 | "Back to menu": one press opens the menu as a full panel and pauses the lesson exactly as the calm view does (UI-22). Opening the menu loses nothing: its first item is `[TERM: continue where you were]`. Every other menu item (start this scene again, another scene, another route, `[TERM: new student]`) asks for one confirming press on a button that appears at a different place from the first press and is armed after a short delay | confirm armed after 0.5 s; the teacher's "menu, Scene N" is 3 presses | DECISION (SCENES F.1 asks for one confirming press; here the menu itself is the confirmation and only destructive items ask again). 0.5 s EXTRAPOLATION | `driver` (menu opened and closed in every step: state unchanged; every destructive item needs 2 presses; a double press 0.2 s apart never confirms) | - |
| UI-56 | "Skip step": two presses on the same control. The first arms it: the label changes to `[TERM: skip? press again]`, the outline doubles, one sound. The second, inside the window, skips; otherwise the control disarms by itself. A skip does what the "skip" column of SCENES says, logs `skipped`, and shows the step's takeaway | second press 0.5 s to 5 s after the first | DECISION. Reason: the control sits low, where a novice's ray rests; one slip must not cost a learning step, and a confirmation dialog would cover the task. Both times EXTRAPOLATION | `driver` (one press: nothing skipped; two presses 0.2 s apart: nothing skipped; two presses 1 s apart: skipped; second press after 6 s: nothing skipped) | - |
| UI-52 | The label strip states the truth about the view, in fixed order: magnification; scale bar ("1 m here = ..."); time mode and slow-motion factor; thinning ("1 of N cells shown"); and at most one note in force (an exaggeration, "different magnification", "flow hidden during time-lapse"). It is shown in Scenes 1-4 and in Scene 0 from the dial step on. Every value is read from the running simulation, not typed twice. When a value changes, its field is outlined and the step's panel shows the new value at BIG size | 4 fields in 2 rows of 2, plus 1 note; field <= 20 characters; values STRIP (1.4 degrees), units and captions SMALL (1.0); outline 2 s; BIG read-out >= 2 s | AGENTS.md and old UI_RULES (scale and time always on screen); SCENES convention 9; sizes UI-30; times EXTRAPOLATION. Numbers and wording come from FACTS and SCRIPT only | `audit:label-strip` (present in every artery step; each value equals the simulation's magnification, time factor and thinning at that frame; text sizes; fits zone L) | A second note goes into the panel text, never a smaller or scrolling strip |
| UI-53 | Step progress: drawn pips at the right end of zone L, one per scene of the route, the current scene larger and filled; below them one pip per step offered in this scene, done steps filled. No digits, no clock, no score, no ranking (SCENES part D) | scene pips <= 6, step pips <= 9; each >= 1.0 degree across, gaps >= 0.5 degree; not a target | DECISION; sizes EXTRAPOLATION | `audit:label-strip`; `shot:states` | Scene pips only |
| UI-54 | State line for the cast screen: digits only, in zone L under the pips: the step number and the count of calm-view uses. No minutes of headset time on the student's screen | SMALL (1.0 degree); <= 8 characters | DECISION. SCENES F.1 shows a step id with a Latin letter, the minutes of headset time and the word "calm": the Latin text breaks the Cyrillic rule and the minutes break SCENES part D ("no timer on screen"); part J | `audit:no-emoji-in-strings`; `audit:label-strip` | - |
| UI-55 | The teacher mark: a small drawn square at the left end of zone C, without text. A long press on it opens the teacher page (part G) | hit area 3 x 3 degrees; hold 3 s; the progress ring appears after 0.5 s | DECISION (SCENES E.2: "a long press on a small corner target"); times EXTRAPOLATION | `driver` (press of 1 s: nothing; hold of 3 s: teacher page) | - |

---

## E. Input vocabulary

### E.1 The complete list

Nothing else is an input. Every action works with ONE controller in EITHER hand and with the mouse.

| Action (word in SCENES) | What the student does | Controller | Mouse and keyboard | Target |
|---|---|---|---|---|
| Aim | Points the ray | Target ray of either controller | Move the pointer | - |
| Press (aim + trigger, choose, dial step, scan, page turn) | Trigger down and up on one target | Trigger: the WebXR primary action (`selectstart`, `selectend`), gamepad button 0 | Left button down and up | >= 3 x 3 degrees (RU-11) |
| Hold | Trigger kept down, begun on a target | Trigger | Left button kept down | >= 4 x 4 degrees |
| Calm toggle | Presses any thumb button | A, B, X or Y: gamepad buttons 4 and 5 | Space key | none |
| Teacher long press | Trigger held on the teacher mark | Trigger, 3 s | Left button, 3 s | 3 x 3 degrees |
| Look | Turns the head | Never an input | - | - |

Not in the first build, and ignored if they happen: grab and turn (grip, button 1), thumbstick (button 3 and its axes; there is no
locomotion and no snap turn), thumbrest (6), menu button (7), hand-tracking pinch, dwell, gaze or head ray, drag, two-handed
actions, gestures, voice, typing, reaching or leaning towards something.

Target sizes in metres (COMPUTED from RU-11 and the zone sizes):

| Target | Angle | At 1.25 m | At 1.75 m | At 2.0 m |
|---|---|---|---|---|
| Smallest hit area | 3 x 3 degrees | 65 mm | 92 mm | 105 mm |
| Always-present control, height (RU-11: 4; built: 4.5) | 4 / 4.5 degrees | 87 / 98 mm | 122 / 137 mm | 140 / 157 mm |
| Gap between neighbours | 1 degree | 22 mm | 31 mm | 35 mm |
| Dial face, picture card, instrument | 8 degrees | 175 mm | 245 mm | 280 mm |

### E.2 Rules

| Id | Rule | Number | Grade | Check | If it cannot be met |
|---|---|---|---|---|---|
| RU-12 | R4, unchanged. Selection by controller ray and trigger; hover and click give visual, sound and haptic feedback; no dwell, no head ray; hand tracking off | checklist | MAKER (CL-53) + project rule (deliberate action); the efficiency argument against dwell is refuted (CL-53) | `driver`; `audit:hands-ignored`; DC-004 | - |
| UI-60 | No step needs two hands, a particular hand, the grip, the thumbstick, or a second controller. The writing-hand choice of SCENES S0-02 only decides which instrument slot (left or right) holds the dial | 1 controller, either hand | DECISION (old UI_RULES: one-handed and left-handed; SCENES) | `driver` run three times: left controller only, right controller only, mouse only: every step completes | Does not ship |
| UI-77 | A step completes only by a press or a hold. Nothing completes by hovering, looking, being near, or waiting | 0 completions without an input event | AGENTS.md; agent brief | `driver` idle test: 120 s without input in every step, the head and rays swept over every target: no step completes (hints appear, UI-86) | Does not ship |
| UI-61 | A press is latched on the target hovered at trigger-down and takes effect at trigger-up if the ray is still on that target or within the release slop; otherwise it is dropped without any error feedback. Only one press or hold is active at a time: the first trigger wins until it is released. A panel that has just appeared ignores a trigger that was already down, and its targets are inert for a moment | release slop 1.5 degrees; inert for 0.5 s (answer and prediction buttons 1.0 s) | DECISION. Reasons: pulling the trigger moves the ray; a slip can be taken back by sliding off; a held or double trigger must not answer a question the student has not seen. Numbers EXTRAPOLATION | `audit:press-semantics` (driver: down on A, up on A = fires; down on A, up 1 degree outside = fires; up 3 degrees outside = nothing; down, panel changes, up = nothing; two triggers 50 ms apart on two targets = one fires) | - |
| UI-62 | Hover has hysteresis: it begins when the ray enters the target's visible rectangle and ends when it leaves the rectangle enlarged by the hit slop. Slop never reaches a neighbour's rectangle | hit slop 0.5 degree (half the smallest gap) | DECISION; EXTRAPOLATION | `audit:press-semantics` (ray on the edge with 0.2 degree of jitter: the hover state changes once, not every frame) | - |
| UI-63 | World targets smaller than the minimum (cells, a fibrin thread) are picked with an aim cone: the candidate nearest to the ray axis inside the cone is outlined, stays the candidate for a moment so that the outline does not flicker, and a press scans IT; the result is a STILL copy on the scan plate (RU-13). Only candidates the student could follow are offered | cone half-angle 3 degrees (an effective target of 6 degrees); candidate kept >= 0.3 s; candidates between 0.75 m and 10 m and slower than 20 deg/s | DECISION (SCENES "scan"); RU-11 for the effective size; RC-05 for 20 deg/s; the rest EXTRAPOLATION | `audit:aim-cone` (driver: the ray 2.5 degrees off a cell picks it; 3.5 degrees off does not; a field of 500 cells: candidate changes <= 4 per second); DC-UI-07 | Wider cone; still copies offered on the scan plate without aiming |
| UI-64 | The ray: one per tracked controller, from its target-ray space; drawn as a thin band of geometry, not a one-pixel line; it ends on the UI it points at, with a cursor disc there; pointing at nothing it has a fixed length and fades out at its end; it is hidden behind nearer geometry and never drawn over it; it is hidden when its controller is not tracked. Only targets stop the ray; cockpit parts do not block a press | width 3 mm; cursor >= 0.5 degree; free length 2.0 m, fading over the last 0.5 m; contrast with the panel >= 3:1 | 2.0 m and the cut at the panel: existing code (`src/core/interactions.js:32`, T-001 QA fix); the rest DECISION / EXTRAPOLATION. Reason for depth: a ray drawn over a nearer object gives the two eyes conflicting depth | `audit:ray` (length, cut distance = hit distance, depth test on, geometry not `Line`); DC-010 / DC-UI-08 | - |
| UI-65 | Which controller wins: each ray hovers its own target (two targets can be lit at once); a press belongs to the controller whose trigger moved; where targets overlap in depth the NEAREST hit along the ray wins; while one controller presses or holds, the other can hover but its trigger is ignored; the thumb buttons of both always work | - | DECISION (existing code lets the first registered panel win and lights one button per panel: part J) | `audit:press-semantics` | - |
| UI-66 | Hover feedback, on entering a target: outline and fill change (geometry or a uniform, UI-39), a soft tick, a light pulse in the hovering hand. It is rate-limited so that sweeping over many targets does not buzz | visible within 100 ms; pulse 0.2 for 15 ms; <= 4 hover events per second per hand | MAKER (CL-53: visual, audio and haptic confirmation); numbers EXTRAPOLATION | `audit:texture-uploads`; `driver`; DC-004 / DC-UI-09 | - |
| UI-67 | A hold starts like a press. From then on only the trigger matters: the ray may wander. Progress is shown at the target at once, as geometry. Releasing stops the action at once: a hold-to-confirm falls back to zero; a hold-to-run stops where it is, and SCENES says what is kept. A very short release, or a short loss of tracking, is not a release. No step REQUIRES a continuous hold longer than the limit: longer actions are cut into segments that keep their progress. A hold never completes because time passed without the trigger down. The option `[TERM: tap instead of hold]` (menu and teacher preset) turns every hold into press-to-start, press-to-stop. The calm view, the time limit and a hidden session end a hold as a release | progress visible within 100 ms; grace 0.3 s; longest required continuous hold 5 s (SCENES: S1-07 2 s; S4-04 3 s in the band; S4-03 in segments) | DECISION (SCENES "hold"; agent brief: hold-to-fill). Numbers EXTRAPOLATION: no source on trigger-hold fatigue at this age | `audit:hold` (driver: release at 50 % = not complete; a 0.2 s gap = continues; a 0.4 s gap = stops; ray 20 degrees off during the hold = continues; calm view during the hold = stops; tap mode completes every hold step); DC-UI-09 | Shorter hold; tap mode as the default |
| UI-68 | Resolves SCENES G-03. A dial is turned by ONE PRESS PER MARK: the whole dial face is one target; a press anywhere on it moves the pointer to the next mark, which was outlined and named before the press. The pointer turns quickly, with a click and a pulse. The dial is locked while its world fade runs (UI-11) and briefly after any step. There is no backward step (the menu's "start this scene again" does that). Grip-and-turn is NOT in the first build | face >= 8 x 8 degrees, in an instrument slot; 3 to 5 marks; pointer travel <= 0.2 s; lock-out >= 0.5 s (>= 1.0 s after a fade); mark labels BODY, <= 4 characters | DECISION. Reasons: works with one hand, either hand and the mouse; unmistakably deliberate; needs no reach (UI-70) and no wrist-angle mapping; a big target instead of five small marks. Numbers EXTRAPOLATION | `audit:dial-lockout`; `audit:target-size`; DC-UI-05 | - |
| UI-70 | Grab, turn and touch: none in the first build; there are no touch props. If a later build adds one, it must sit inside this envelope for a seated 13-year-old and never ask for a lean | 0.25-0.40 m in front of the shoulder line; within 0.25 m of the body's midline; 0.15-0.45 m below eye height; head stays within 0.15 m of E | MAKER for "touch at 42-46 cm" (CL-49, adult arms) and RU-08 (<= 0.45 m); R4 Q8 opinion for 0.40 m; every other number EXTRAPOLATION (R4 found no arm-reach or seated-height table for this age group) | `audit:no-grab` (no listener on the squeeze events; no object within 0.5 m of E is hit-testable); later: DC-UI-10 | - |
| UI-71 | Ray posture: every required target can be reached with the hand resting on the lap or the desk, by turning the wrist and forearm only. No step measures or rewards speed, and no step needs the controller outside the student's own space | from the emulator's rest pose (`src/core/xr.js:33`: 0.16 m to the side, 0.25 m below E, 0.32 m forward) the direction to every required target is within 40 degrees of the direction to the caption centre; controller never needed more than 0.45 m from the shoulder or outside 1 m x 1 m | DECISION; 40 degrees EXTRAPOLATION (the zones give 22-38 degrees, COMPUTED); 1 m x 1 m is the stationary boundary as reported (CL-54, unverifiable) and R4 Q9 | `audit:reach-from-rest`; DC-UI-04 | Move the target inwards |
| UI-72 | Haptics follow the table below; a pulse always comes with a visible change and is never the only cue; the lesson is complete with haptics absent (mouse, emulator, a controller without an actuator) | no single pulse > 100 ms; no haptic activity longer than 5 s without a gap | MAKER for "haptic confirmation" (CL-53); all values EXTRAPOLATION except the shell's 0.6 for 50 ms (`src/index.js:128`). Felt or not: device only | `driver` with the actuator stubbed out: every step completes and every haptic event has a visual twin in the same frame; DC-004, DC-UI-09 | - |
| UI-73 | Sound is a second cue, never the only one: every event with a sound also has a visible change, and the lesson is complete with the volume at zero. No sound starts abruptly or loudly (RC-15; RU-16) | levels and ramps: sound-designer's list, not sourced (RU-16) | MAKER (CL-53); RU-16 | `driver` with audio stubbed out; DC-R4-11 | - |
| UI-74 | Hand tracking is NOT supported in the first build. The session does not request the `hand-tracking` feature; an input source that is a hand (it has a `hand` object, or no gamepad) gets no ray and cannot press; with no controller tracked the app shows `[TERM: pick up a controller]` (UI-23) | 0 presses from a hand | DECISION (RU-12; sibling report as quoted in CL-65: about 1.7 cm error, about 30 Hz, no haptics, a system pinch that can leave the session; no thumb buttons, so no calm toggle) | `audit:hands-ignored` (emulated hand input: no ray, no press, notice after 10 s); DC-009 | - |
| UI-75 | One controller missing or asleep: the lesson works unchanged with the other. A controller that connects later gets its ray at once (one central `connected` handler, `src/core/xr.js`); one that sleeps loses its ray without a message. With none: UI-23 | - | DECISION; agent brief | `driver` (disconnect and reconnect either emulated controller in the middle of a hold and of a step); DC-009 | - |
| UI-76 | Desktop: the same vocabulary with the mouse; a camera drag never begins on a UI target; Space toggles the calm view | - | Definition of done (agent brief); `src/index.js:105-110` lets a drag orbit the camera from anywhere (part J) | `driver`, mouse only | - |

Haptic table (UI-72). Strength 0-1, length in ms; all EXTRAPOLATION except the second row.

| Event | Strength | Length | Hand |
|---|---|---|---|
| Hover enters a target | 0.2 | 15 | hovering |
| Press accepted (also a wrong choice: no special buzz) | 0.6 | 50 | pressing |
| Dial detent | 0.8 | 40 | pressing |
| Hold running | from 0.2 to 0.6 with the progress | 30 every 100 | holding |
| Hold complete, step complete, log saved | 0.6, twice | 40, 120 apart | acting |
| Calm view on or off | 0.4 | 60 | pressing |
| Hints, limits, errors, the rupture | none | - | - |

---

## F. Feedback and errors

| Id | Rule | Number | Grade | Check | If it cannot be met |
|---|---|---|---|---|---|
| UI-80 | Every target has the same states, each with a shape cue that survives greyscale: idle; hover (outline); pressed (inset); chosen or locked (thick outline and a drawn mark); dimmed (thin dashed outline, UI-32); hinted (slow pulse of the outline, UI-86) | 6 states | DECISION (UI-33) | `shot:states` | - |
| UI-81 | Success is quiet: the step's takeaway line, one soft sound, the double pulse. No score, no stars, no timer, no flash, nothing that moves across the view | - | DECISION (SCENES part D) | `driver`; review | - |
| UI-82 | A wrong choice is not punished: no red, no buzzer, no shake, no flash, no counter, the same press feedback as any press; the panel shows what to look for and the student chooses again; after two wrong choices the wrong buttons are dimmed; there is no fail state. Only the first choice is logged | dim after 2 wrong (SCENES) | DECISION (SCENES conventions 6 and 11); guidance for young users for the direction (CL-61) | `driver` (every wrong path of every choice step ends in completion; the luminance check of UI-84 over those paths) | - |
| UI-83 | Prediction commit: one press on an answer commits it (after the 1.0 s of UI-61); the chosen button shows the locked state, the others dim, the panel says `[TERM: written to your log]`; it cannot be changed, and nothing says right or wrong at that moment. The comparison later is "you predicted / you saw", side by side, without a judgement word | - | DECISION (SCENES convention 7) | `driver` (a second press on another answer changes nothing) | - |
| UI-84 | Luminance: nothing flashes. Whole-view brightness changes only as ramps (fades), and not often; feedback highlights stay inside their target; a pulsing outline is slow and smooth; the rupture and the blockage use no flash and no strobe | never more than 3 flashes in any second (WCAG 2.2 SC 2.3.1, a flat-screen standard, read 2026-12-03); project limits: whole-view ramps >= 0.25 s; fade starts >= 1.5 s apart; pulsing <= 1 Hz; a frame-to-frame change of the mean view luminance > 10 % of full scale at most twice a second | MAKER (WCAG) for 3 per second; the project limits are EXTRAPOLATION, on the cautious side. Meta's seizure warning could not be read (CL-26, unverifiable) | `audit:luminance-step` (mean luminance of the rendered view per frame over the whole driver run, wrong-answer and rupture paths included) | Does not ship |
| UI-86 | Hints never complete a step. Their timers start when the reading allowance of the panel has passed (UI-48) and run only while the step is active (frozen in the calm view, the menu, a fade, a hidden session). Hint 1: one BODY line in the reserved line of the caption or of the explain layout; in the question and card layouts, one slow outline pulse of all answers. Hint 2: the target is outlined and pulses, with a sound; a target outside the view is shown by a drawn arrow at the edge of the panel, never by something that leads the gaze beyond 30 degrees. Hint 3: the "Skip step" control is outlined, once | hint 1 at 15 s, hint 2 at 30 s (SCENES G-12, starting values); hint 3 at 60 s; pulse <= 1 Hz; hint line <= 45 characters | DECISION (SCENES convention 2); 60 s EXTRAPOLATION. Change: SCENES starts the timers when the step starts; here they start after the reading allowance, so that the panel does not change under a slow reader (part J) | `driver` (idle test of UI-77: hint times per step; no hint while paused) | - |
| UI-87 | A message from the system (no controller, tracking lost, sit back, could not start, time limit, welcome back) is a still full panel in the panel zone with one sentence and at most one action; it obeys every rule of part C | - | DECISION | `driver` (each message forced once); `audit:text-fits` | - |
| UI-88 | What the input and comfort layer logs, per student and without anything that identifies a person: per step, offered / completed / skipped / not reached, active seconds (time in the calm view, the menu or off the head excluded), hints shown, presses that hit no target; calm-view uses (count, total seconds, and separately those shorter than 3 s, which are probably slips), calm pauses skipped, forced calm views with their cause; headset-off pauses; the 28- and 30-minute marks; the fit-check answer; the writing-hand choice; whether the eye height was outside 1.10-1.80 m; which input was used (controller or mouse). NOT logged: head or hand poses or paths, the eye height itself, any time of day, response times of predictions, which Scene 3 version was chosen (SCENES E.2) | 3 s EXTRAPOLATION | DECISION (extends SCENES E.2; BACKLOG Q-40: nothing leaves the device) | review; `audit:log-schema` (the stored object has only the listed keys) | - |
| UI-89 | The log and the lesson state are written to local storage under the lesson id, at step boundaries and on pause, never per frame | every key starts with the lesson id; <= 100 kB per student | BACKLOG H-16 (R7 Q1.7b: the origin and its 5 MiB of local storage are shared with the sibling lesson); 100 kB EXTRAPOLATION | `audit:storage-prefix` (after a driver run every key of this lesson has the prefix; keys without it are untouched) | - |

---

## G. Teacher and classroom

Resolves SCENES G-01. The build has no server and makes no network request, so nothing a teacher does can reach a headset from
outside it. The old rule "the teacher can skip remotely" cannot be met and is replaced by UI-90.

| Id | Rule | Number | Grade | Check | If it cannot be met |
|---|---|---|---|---|---|
| UI-90 | The teacher can pause the class, move any student past a step, start a given scene, and keep Scene 3 from a class or from one student, WITHOUT a network and without touching the student's view, by three means: presets before the lesson; spoken commands that need at most three presses from the student; the teacher page on the headset. No text, guide or rule of this project promises remote control | 0 network requests; spoken commands <= 3 presses | DECISION (SCENES F.2, G-01) | `driver` (every row of the table below is carried out); `audit:no-network` (0 requests after load in a full driver run) | - |
| UI-91 | Presets (route; Scene 3: play, diagram or skip; calm-pause length; the 28- and 30-minute marks, which can only be lowered; tap instead of hold) can be set in two ways: for a whole class by the lesson link itself (query parameters, so one QR code presets every headset), and on one headset on the teacher page. They are stored under the lesson id and survive `[TERM: new student]` | pause length 60, 45 or 0 s (SCENES) | DECISION. The link route is new (SCENES has only the per-headset page): thirty headsets cannot be preset by hand in a break. It needs lesson-designer (parameter names) and quest-render-engineer (the offline cache must serve the page whatever the query; BACKLOG Q-35) | `driver` (each preset by link and by page; presets still there after "new student") | Per-headset page only |
| UI-92 | The teacher page opens by the long press on the teacher mark (UI-55) in any scene and on the launch panel, pauses the lesson like the calm view, and holds: the presets; "go to scene"; the teacher summary (SCENES E.2); `[TERM: new student]`; the lens position if the browser reports it. It obeys part C. There is no password: nothing can be typed in the lesson, and the page can do nothing a student could not do through the menu | 3 s hold | DECISION | `driver` | - |
| UI-93 | Scene 3 can be avoided five ways, none of which marks the student: the class preset "skip" (bridge panel SCENES S3-90); the per-headset preset "diagram"; the spoken command "menu, Scene 4"; the student's own choice in S3-01; the button on the calm panel during Scene 3 (UI-24). The choice is not on the state line and not in the log | - | AGENTS.md ("Scene 3 can be skipped by the teacher"); RC-16; SCENES F.5 | `driver` (each way reaches Scene 4 with the bridge or the diagram content) | - |
| UI-94 | A later networked relay is a separate decision. It would need all of: a relay the headsets can reach over a secure connection from the lesson's origin (a server, or a laptop on a network without client isolation: R7 Q6); a pairing step that needs no typing in the headset (a class code in the lesson link); a teacher page; a closed message set (pause, resume, go to scene, skip for one or all, read the state line); a way to stop students sending commands; messages handled outside the XR frame callback, at most one per second; a lesson that works unchanged when the relay is absent; a privacy review (a device nickname at most); its own device checks for frame time | not in the competition build | DECISION (SCENES G-01; R7 Q5.4: "out of proportion for this project") | - | - |
| RC-14 | R4, unchanged. Launch screen includes a fit check: one line of text at the floor size; the student confirms it is sharp or calls the teacher | line at 1.0 degree | ADULTS (a lens spacing that does not fit predicts sickness, CL-36) + MAKER (CL-25); design inference; the lens-position facts are unread (CL-33) | DC-R4-06; DC-UI-01 | - |
| UI-95 | The fit check is objective, not a yes / no question: the line at SMALL size, within 5 degrees of seat-forward, carries a random three-digit number and the letters of the test set (C.4); the student presses the card with the same number (card layout: three number cards and `[TERM: I cannot read it]`). A wrong card or "cannot read" opens the help pages (move the headset up or down; tighten the strap; ask the teacher about the lens setting) and then a new number. After a second failure the panel says `[TERM: raise your hand]`, the log gets `fit_unconfirmed`, and the lesson goes on only by "Skip step" or the teacher. The app cannot repair a lens spacing that is too wide for the student (about a third to a half of this age group are below the narrowest setting, CL-34, CL-35): that student follows on the cast screen (BACKLOG Q-24) | number at 1.0 degree; 3 digits; 2 tries; help <= 3 pages | DECISION (changes SCENES S0-01 from self-report; part J). Reason: a novice who has never seen a sharp headset image cannot judge "sharp", and says yes. Digits do not test reading skill. Counts EXTRAPOLATION | `driver` (right card continues; wrong card and "cannot read" reach help and a NEW number; second failure logs `fit_unconfirmed`); DC-R4-06; DC-UI-01 | Self-report as in SCENES |
| UI-96 | Headset taken off or covered. When the session becomes hidden: simulation time, every timer not driven by the XR frame, all audio and the headset-time counter stop, and the state is saved; nothing can complete while hidden. When it becomes visible again: the calm view with a still `[TERM: welcome back]` panel; `[TERM: continue]` restarts the CURRENT step from its beginning (completed steps and committed predictions stay). When the session ends instead: the page shows the enter button, and the next launch panel offers `[TERM: continue where you were]` first and `[TERM: new student]` second. The app never depends on the session surviving | hidden to paused within 1 frame of the event; 0 completions while hidden | R7 Q7.3 (specification read: frame callbacks stop while hidden, audio and timers do not; what the Quest Browser does on taking the headset off is NOT documented: R7-DC-14); SCENES F.3 | `audit:hidden-pause` (emulator sets the session hidden for 30 s in the middle of a hold, a hint countdown and a time-lapse: nothing advanced, audio suspended, state saved); R7-DC-14; DC-007; DC-008 | - |
| UI-97 | `[TERM: new student]` starts clean: progress, log, headset-time counter, calm counters, fit result, writing hand and placement are reset; presets are kept. It removes only this lesson's own keys: never `localStorage.clear()`, never "delete all caches", never "unregister all service workers" (the origin is shared with the sibling lesson). It asks for one confirming press (UI-51) | 0 keys without the lesson id touched | BACKLOG H-16 (R7 Q1.7b, fact-checked) | `audit:storage-prefix` (foreign keys planted before "new student" are still there after); code search for the three forbidden calls | Does not ship |
| UI-98 | After a long time off the head, or a new page load, the launch panel asks whether to continue or to start a new student, with neither pre-selected, so that the next student in a station round does not inherit a log | 10 minutes (SCENES F.3) | DECISION (SCENES); the number is SCENES's, EXTRAPOLATION | `driver` with a fake clock | - |

Teacher powers (from SCENES F.2, with the press counts of this document):

| The teacher wants to | Before the lesson | During the lesson |
|---|---|---|
| Choose the route, the pause length, the limits | Preset by link or teacher page (UI-91) | - |
| Skip Scene 3 for the class | Preset "Scene 3: skip" | Says "menu, Scene 4": 3 presses per student |
| Give one student the diagram version | Preset on that headset | Nothing: the student can choose it in S3-01 or on the calm panel |
| Pause everyone | - | Says "calm view": 1 press (any thumb button). To go on: "calm view off": 1 press. Progress is kept (UI-22) |
| Move a stuck student on | - | Says "skip": 2 presses (UI-56); or presses it with the student's controller |
| Start a given scene | - | Says "menu, Scene N": 3 presses |
| See where a student is | - | Casts that headset: the state line (UI-54) |
| Stop one student | - | The student takes the headset off; the app pauses (UI-96) |

---

## H. Presenter view (Phase 4; nothing here is built before then)

A desktop view of the same build for a projector or a jury (BACKLOG Q-39; R7 Q5.4). It is not a mirror of a headset.

| Id | Rule | Number | Grade | Check | If it cannot be met |
|---|---|---|---|---|---|
| UI-100 | The presenter view is the lesson itself run on a laptop without an XR session: the same scenes, steps, panels, label strip and strings, seen from E with a steady camera; a second, wider camera position may be offered. The camera changes only by a key press and through a fade; it never drifts, orbits or follows anything | seat view: the full panel spans >= 60 % of the picture width | DECISION; 60 % EXTRAPOLATION (legibility from the back seat is on the demo checklist, R7 Checklist B) | `shot:presenter` (desktop frame only) | - |
| UI-101 | It is driven with the vocabulary of part E by mouse (press, hold, Space for the calm view) plus two presenter keys: "next" puts the step into the state its "skip" column describes, "previous" restarts the step. Its log is marked as the presenter route and is never mixed with a student's | 2 extra keys | DECISION | `driver`, mouse and keys | - |
| UI-102 | It costs the headset nothing: there is no channel between a laptop and a headset; the presenter code is a separate chunk that is never requested during an immersive session and adds no render target, canvas, listener or DOM overlay to it; the presenter view cannot be entered while a session runs. Casting is a system function with its own cost (DC-R4-10, R7 device checks); the presenter view is what the room watches if casting stutters | in an XR session: 0 presenter requests; draw calls, textures and programs identical with and without the presenter chunk in the build | DECISION (R7 Q5.4) | `audit:presenter-inert` | Does not ship |
| UI-103 | Everything it shows is student-facing: Mongolian strings from SCRIPT only. An English gloss for a jury is on paper or in the video (SCENES G-14), not in the picture | - | AGENTS.md (language rule) | `audit:no-emoji-in-strings` in presenter mode | - |

---

## I. Session edge cases

| Id | Rule | Number | Grade | Check | If it cannot be met |
|---|---|---|---|---|---|
| UI-105 | Session refused or unsupported: the page shows a visible message `[TERM: could not start - tell your teacher]`, the enter button returns to its ready state, and a new try is possible. A refusal is never only a console line | message within 1 s | DECISION (BACKLOG H-15; `src/core/xr.js:208` only logs today) | `driver` (the emulator rejects `requestSession`: message visible, second try works) | - |
| UI-106 | The enter / exit button accepts one action at a time and ignores presses just after a session started or ended (a double click must not start a second session) | lock-out 1.0 s | DECISION (BACKLOG H-15); EXTRAPOLATION | `driver` (double click on exit: no new session) | - |
| UI-107 | Session ends unexpectedly (system, sleep, browser): state is saved, audio stops, every hover and hold is cleared, the page shows the enter button, and the next session offers "continue where you were". A second session in the same page works | - | R7 Q7.3; DC-007 exists for the menu-button case | `driver` (`session.end()` forced in every step type, then re-entry) ; DC-007; R7-DC-14 | - |
| UI-108 | Opening: the session begins under the full-fade veil; the app waits until the session is visible and the head pose is valid, places the student (UI-02), fades in, and shows the first panel. Controllers are not needed for this. If no steady pose arrives, it places for E and the reference-space forward and fades in anyway | wait at most 5 s | DECISION; EXTRAPOLATION | `driver` (emulated head moving for 6 s at start: the panel still appears) ; R7-DC-15 (boundary prompt at the first session) | - |
| UI-109 | Recentre: a system recentre (the `reset` event of the reference space) puts the veil up in the same frame, places the student again and fades in; the menu has `[TERM: recentre]` for the same. The app never recentres by itself while the view is visible. A student whose head stays far from E gets a caption line `[TERM: sit back in your seat]`, nothing more | far = more than 0.35 m horizontally from E for 5 s | DECISION (agent brief: recentre in Scene 0); numbers EXTRAPOLATION. There is no `reset` handler today (part J) | `audit:rig-static` (emulated `reset`: the placement happens only under the veil); DC-UI-03 | - |
| UI-110 | Controllers arrive late: the first panel does not wait for them; a ray appears the moment a controller connects; rays never depend on the controller MODELS, which are loaded before the session (BACKLOG H-12) | notice after 10 s without a controller (UI-23) | DECISION; DC-003, DC-013 | `driver` (controllers connect 20 s after the session starts); DC-009, DC-013 | - |
| UI-111 | System menu or a browser dialog over the scene (the session is "visible-blurred"): the lesson pauses exactly as in the calm view but without changing the picture, and resumes in place when the session is visible again; input during that time is ignored | pause within 1 frame of the event | WebXR specification (R7 CL-06 read its "hidden" state; the "visible-blurred" state is named from the same specification and was not re-read for this document); DC-008 exists | `audit:hidden-pause` (blurred case) ; DC-008 | - |
| UI-112 | Boundary: the lesson needs only the stationary boundary and never asks a student to leave their place (UI-71). A boundary prompt or grid belongs to the system; the app only has to survive it (UI-108, UI-111). Setting "Stationary" in the real classroom beforehand is a teacher-guide step | 1 m x 1 m as reported (CL-54, R7 CL-48: both unverifiable) | R7 Q7.5 | R7-DC-15, R7-DC-19 | - |
| UI-113 | A long frame never makes the world jump: simulation time advances by a bounded step however long the frame took | <= 1/30 s of simulation time per frame | DECISION; EXTRAPOLATION | `driver` (a 2 s stall injected: no cell moves more than one bounded step) | - |
| UI-114 | A page reload or a restored tab comes back with the saved state: launch panel, "continue where you were" / "new student" (UI-98) | - | R7 (tab restore after sleep is not documented: R7-DC-06) | `driver` (reload in every scene) | - |
| UI-115 | Nothing in the lesson needs typing, a permission other than the XR session, or a link that leaves the page while in VR. Audio is unlocked by the first press; if it stays locked the lesson still works (UI-73) | 0 text fields; 0 outbound links | DECISION | `audit:no-network`; review | - |
| UI-116 | Everything that depends on where the head is (placement, keep-out, "sit back") reads the XR camera while presenting, and every rule of parts A-G is tested in the emulated-XR frame as well as on the desktop | - | Agent brief (VR BioLab lesson) | every `audit:` runs in both frames | - |

---

## J. Conflicts and changes

For the main session, which syncs the other files. This document edits none of them. "Old UI_RULES" = this file as of commit
c0d6661 (38 lines). Line numbers were read on 2026-12-03.

### J.1 Decisions taken in this document (to be recorded as `D-xxx` if approved at GATE 1)

| # | Decision | Rule | Replaces or resolves |
|---|---|---|---|
| 1 | No remote teacher control in this build; presets (also by the lesson link), spoken commands of at most 3 presses, a teacher page behind a 3 s long press | UI-90..UI-94 | SCENES G-01; old UI_RULES line 9 |
| 2 | A dial is turned by one press per mark; the whole dial face is the target; no grip-and-turn, no touch props in the first build | UI-68, UI-70 | SCENES G-03 |
| 3 | Calm view: the bar target, ANY face button of either controller, Space on desktop; it pauses and resumes in place | UI-21, UI-22 | SCENES G-04; SCENES convention 4 |
| 4 | Hand tracking is not supported in the first build; hands get no ray and no press | UI-74 | RU-12 confirmed |
| 5 | No vignette; a cockpit-locked "narrow window" is held in reserve | UI-29 | AGENTS.md line 115; agent brief line 33; CONCEPT line 121 |
| 6 | The student is placed at the design eye E = 1.20 m under a full fade; the UI is laid out in angles from E, so seated and standing students see the same layout | UI-02, UI-41 | Old UI_RULES line 18 (fixed heights) |
| 7 | Nothing with content is head-locked, not even a status strip | UI-12 | Task brief "decide" |
| 8 | Reading panels are opaque; text is canvas text at k = 1.3-1.5 without mipmaps; no troika in the first build | UI-32, UI-38, UI-40 | - |
| 9 | Layout zones on a UI shell at 1.25 m; nothing to press or read on the near console | Definitions, UI-42, UI-43 | SCENES "on the cockpit console" |
| 10 | "Skip step" needs two presses; "Back to menu" opens a menu that loses nothing; other menu items confirm | UI-51, UI-56 | SCENES F.1 |
| 11 | Captions carry 2 lines plus a reserved hint line; hint timers start after a reading allowance of 2 s + 1 s per 10 characters; a third hint outlines "Skip step" | UI-34, UI-48, UI-86 | SCENES conventions 2 and 5; G-12 |
| 12 | The fit check is a number-matching task, not a yes / no question | UI-95 | SCENES S0-01 |
| 13 | The app enters the calm view by itself when no controller or no head tracking is available; the 30-minute panel shows the log code; limits can only be lowered | UI-23, UI-28 | SCENES B.1, G-19 |
| 14 | "Shutters" are the cockpit glass turning opaque by a fade; no moving slats | UI-13 | SCENES wording |
| 15 | "Central 30 degrees" = within 15 degrees of seat-forward; "hazed" = 70 % fog or a cockpit screen up to 15 degrees wide | Definitions, UI-04 | R4 RC-05, RC-06 (undefined there) |
| 16 | The state line is digits only and shows no minutes | UI-54 | SCENES F.1 |
| 17 | Holds: the ray is free after the start; 0.3 s grace; no required hold longer than 5 s; tap mode | UI-67 | SCENES "hold" |
| 18 | The wall does not pulsate near the student; with text on screen foveation is at most 0.5 | UI-03, UI-45 | R3 recommendations 10 and 8 |

### J.2 Old UI_RULES

| Old line | Old text | Now | Reason |
|---|---|---|---|
| 8-9 | "The teacher can skip remotely" | UI-90: without a network, by presets, spoken commands and the teacher page | The build has no server (SCENES F.2) |
| 12-13 | "at most 2 lines per panel and about 12 words per line" | RU-06, UI-34: 45 characters x 3 lines (captions 2 + hint line); paging | 12 words do not fit at any legible size (R4 Q7; BACKLOG Q-26) |
| 13 | "one new term per screen" | UI-47: per panel (the same, made checkable) | - |
| 18 | "legible from every seated eye height 1.10-1.35 m" | Kept, and extended to standing by UI-02 | Agent brief: standing supported |
| 19 | "not fixed to the head (dev read-outs are the only exception)" | UI-12: plus the featureless fade veil | The full fade needs it |
| 20 | "redrawn on change, never per frame" | UI-39: and never on hover | BACKLOG H-11 |
| 26-28 | TBD: text sizes, contrast, target size | RU-01..RU-05, RU-11, UI-30 | R4 |
| 29 | "0.5-3 m in the audit today" | RU-07, RU-08: 1.0-2.0 m; no ray UI at 0.5-0.8 m | R4 |
| 30 | "35 degrees in the audit today" | RU-09: centre within 20 degrees, targets within 30 | R4 |
| 31 | Hint delay TBD | UI-86: 15 s / 30 s / 60 s after the reading allowance | SCENES G-12 |
| 32 | Fade <= 0.5 s each way | RC-10, UI-08, UI-09 | - |

### J.3 AGENTS.md, CONCEPT.md, the agent brief

| File:line | Text today | Proposed wording | Reason |
|---|---|---|---|
| `AGENTS.md:114` | "Scale changes use a fade or a scale transition anchored on the student, never a flight" | "Scale changes happen behind a fade of the world outside the cockpit, never as a visible zoom or flight" | RC-10: a zoom is shown only on a cockpit screen |
| `AGENTS.md:115` | "Fast-moving content stays in the periphery or behind the cockpit glass; optional comfort vignette" | "Moving content is slow, sparse and in front of a stationary wall (limits in UI_RULES part A); anything fast is hazed or on a cockpit screen; a one-press calm view; no vignette" | RC-05, RC-06, UI-04, UI-29; the periphery is where foveation is coarsest (R3) |
| `AGENTS.md:116` | "Every scene always shows 'Back to menu' and 'Skip step'" | Add "and 'Calm view'" | RC-12, UI-50 |
| `AGENTS.md:118` | "Scene 3 can be skipped by the teacher" | True as written (preset or spoken command, UI-93); no change needed | - |
| `docs/CONCEPT.md:78-79` | "the main protection against motion sickness"; "Left hand: magnification dial. Right hand: scanner" | "the cockpit and the stationary vessel wall together"; no hand assignment | R4 recommendation 1; UI-60 |
| `docs/CONCEPT.md:107` | "the teacher can skip remotely" | As UI-90 | SCENES G-01 |
| `docs/CONCEPT.md:121` | "fast flow only in the periphery; optional comfort vignette" | As `AGENTS.md:115` | - |
| `.claude/agents/xr-interaction-engineer.md:3` | "controllers and hand tracking"; "teacher remote control hooks" | "controllers (hand tracking is not supported in the first build)"; "teacher presets and the on-headset teacher page" | UI-74, UI-90 |
| `.claude/agents/xr-interaction-engineer.md:33` | "fast content only in the periphery; optional vignette" | As `AGENTS.md:115` | - |

### J.4 SCENES.md (not yet reviewed; these are this reviewer's findings)

| SCENES line | Assumption there | This document | Reason |
|---|---|---|---|
| 49; 685 (G-03) | "aim + trigger on the next mark"; grip-and-turn an equal alternative | UI-68: the whole dial face is the target; press only | A 3 degree mark is a harder target than an 8 degree dial; grip-and-turn needs reach nobody has measured for this age |
| 50 | "hold: ... releasing stops" | UI-67 adds: ray free after the start, 0.3 s grace, no required hold over 5 s | Novices cannot aim and hold for seconds |
| 51 | "a small cone round the ray" | UI-63: 3 degrees half-angle, candidates slower than 20 deg/s | A number was needed |
| 54-55; 353; 601 (F.1) | Dials, scan plate, cards and the always-present controls "on the cockpit console" | UI-42, UI-50: in the zones of the UI shell at 1.25 m; the dial in the slot on the writing-hand side | The near console is 0.73-0.88 m from the eyes: inside RU-08's excluded zone, and 31-45 degrees below the eye line (COMPUTED from `src/core/cockpit.js:23-24` for eye heights 1.10-1.35 m) |
| 61-62; 694 (G-12) | Hints 15 s and 30 s after the step starts | UI-86: after the reading allowance; a third hint at 60 s | The panel must not change under a slow reader |
| 63-65; 603 | "Skip step": one press; "Back to menu" asks for one confirming press | UI-56: skip needs two presses. UI-51: the menu itself is the confirmation | A slip on a low control must cost nothing |
| 66-67 | Leaving the calm view "returns to the start of the current step" | UI-22: resumes in place | Accidental thumb presses and the teacher's "calm view" for the class |
| 68-69 | Every panel: 3 lines of about 45 characters | UI-34: captions of task steps have 2 lines plus the hint line; full panels keep 3 | Room for the hint without a second panel |
| 80-81 | The strip shows "any exaggeration in force" | UI-52: at most one note at a time | Zone L holds 4 fields and 1 note at a legible size |
| 275 (S0-01) | "I can read it" / "It is blurred" | UI-95: match a three-digit number | Self-report from a first-time user is not a test |
| 276 (S0-02) | The writing hand "sets which side the scan plate read-out leans to" | It sets which instrument slot holds the dial (UI-60) | - |
| 277 (S0-03); 323; 403 | "sees the shutters close" | UI-13: the glass turns opaque by a fade | No edge may sweep the view |
| 278 (S0-04); 425 | "Still model at 0.8-1.2 m"; "at arm's length or more" | Every ray target at 1.0 m or more (UI-42) | RU-08 |
| 303 (S1-01); 684 (G-02) | "the far stream shimmers" at real speed | UI-05: cockpit screen; in the world only a hazed, non-directional shimmer beyond 5 m, at most 3 s | RC-05 applies in the central view even to hazed cells |
| 449 (S5-04) | A "six-character log code" that the student copies "after the headset is off, from the last screen, which stays up" | Cannot work as written: with the headset off the student cannot see the screen, and the session is hidden (UI-96). Default taken: six DIGITS in two groups of three at BIG size (digits also keep the Cyrillic rule), shown before "finish" and again on the 30-minute panel (UI-28); the teacher guide says "lift the headset, do not take it off, while you copy" | For lesson-designer to settle |
| 461-462 against 608-609 | "no timer on screen" against a state line with minutes | UI-54: no minutes; digits only | SCENES contradicts itself; Cyrillic rule |
| 574 | "a long press on a small corner target" of the launch panel | UI-55: 3 s, a 3 degree mark in zone C, in every scene | The teacher needs it during the lesson too |
| 604-605 | The menu offers the three routes | Recommended: routes are presets (UI-91), not student menu items | Fewer destructive items in a student's reach |
| 606; 686 (G-04) | "one controller button" | UI-21: all four face buttons | "The button under your thumb" needs no teaching of A against B |
| 621 | "menu, Scene 4": two presses | Three presses (UI-51) | Every scene jump confirms |
| 646-647 | A second calm-view use sends the student to the cast screen | The app only logs (uses under 3 s separately); the teacher decides (UI-24) | The app cannot tell a slip or the teacher's pause from a symptom |
| 166-168 (B.1); 701 (G-19) | The teacher can change the 28- and 30-minute stops | UI-28: lowered only; the stop panel shows the log code | RC-13 |
| 695 (G-13) | X-ray-style screen above a still model | Accepted: the screen is a full panel on the UI shell (or the second shell at 1.75 m), the model stands in the world window at 1.0 m or more, moves slower than 5 deg/s; the scale change is hidden by C2-01 (UI-10) | RU-07, RC-11 |

Consistent with this document and unchanged: one controller in either hand (line 43); deliberate completion (59-60); no
narration assumed (82-83); predict-then-test (73-76); scoring rules of part D; F.3 headset-off behaviour (631-640); steady flow
with the heartbeat as sound and gauge (295); the 3 m and 2 s of the rupture (378, 384); S1-07 with time stopped (309).

### J.5 Existing code (read only; nothing changes before GATE 1)

| File:line | What it does today | Rule it meets or breaks | Backlog |
|---|---|---|---|
| `src/core/cockpit.js:5-7` | Comment calls the cockpit "the lesson's main protection" | Wording: R4 recommendation 1 | - |
| `src/core/cockpit.js:17-24` | Placeholder: open frame, struts only behind, console desk 0.62 m in front at 0.72 m | RC-04 (coverage far below 25 %, lower corners open); UI-42 (console in the excluded zone); UI-43 | Phase 2 cockpit |
| `src/core/interactions.js:32` | `RAY_LENGTH = 2.0`; cut at the panel (213-233) | Meets UI-64 (length, cut) | - |
| `src/core/interactions.js:72-85` | Ray is a `THREE.Line` (one pixel), `depthTest: false`, `renderOrder` 10001 | Breaks UI-64 (band geometry; depth) | DC-010 |
| `src/core/interactions.js:88-90, 198-201` | Click = raycast at the `select` event only | Breaks UI-61 (latch at trigger-down, release slop, one press at a time, inert time) and has no hold (UI-67) | new |
| `src/core/interactions.js:185-195` | The first REGISTERED panel with a hit wins | Breaks UI-65 (nearest hit) | new |
| `src/core/interactions.js:213-231`; `src/ui/panel.js:96, 213-218` | One hovered button per panel; the first controller wins | Breaks UI-65 (each ray its own hover) | new |
| `src/core/interactions.js:94-107` | Mouse: move and click only | No mouse hold (UI-67, UI-76) | new |
| `src/core/interactions.js:67-70` | Listens to `getController(0 / 1)` whatever the input source is | UI-74: a hand source would get a ray and a press | DC-009 |
| `src/core/xr.js:27` | `SEATED_EYE_HEIGHT = 1.2` | Is the design eye E | - |
| `src/core/xr.js:108-132` | Central `connected` / `disconnected` | Meets UI-75; does not tell hands from controllers (UI-74) | - |
| `src/core/xr.js:138-145` | `GamepadWrapper.update()` every frame | Allocates per frame; the face buttons (UI-21) must be read without it | H-11 |
| `src/core/xr.js:150-152` | Session features: `local-floor`, `bounded-floor`, `layers` | Meets UI-74 (no `hand-tracking`) | - |
| `src/core/xr.js:191-212` | A refused session is a console line; no lock-out after exit | Breaks UI-105, UI-106 | H-15 |
| `src/core/xr.js` (whole file) | No `visibilitychange` handler, no reference-space `reset` handler, no placement | UI-02, UI-96, UI-109, UI-111 not built | new (R7 backlog: session life cycle) |
| `src/core/haptics.js:16`; `src/index.js:128` | Default pulse 0.5 for 40 ms; launch press 0.6 for 50 ms | The launch press equals the "press accepted" row of UI-72 | DC-004 |
| `src/ui/panel.js:33-36` | Comment: viewing distance "0.5-1.5 m" | RU-07: 1.0-2.0 m | - |
| `src/ui/panel.js:73-78`; `src/ui/launch.js:16-19, 34` | 2048 x 1024 physical canvas on 0.9 m at 1.25 m, mipmaps off | Breaks RU-14 and UI-38: k = 2.48 without mipmaps | H-11 |
| `src/ui/panel.js:116`; `src/ui/launch.js:42` | Panel background alpha 0.92 / 0.94, `transparent: true`, `depthWrite: false` (80-85) | Breaks UI-32, UI-33 (opaque body) | new |
| `src/ui/panel.js:130-131, 179, 184` | Default font `28px sans-serif` (weight 400, system font), default colour pure white, sublabel 18 px (0.7 degree on the launch panel's scale) | Breaks RU-04 (weight), UI-36 (bundled font), UI-32 (off-white), RU-01 (sublabel below the floor; not used by the launch panel) | H-02 |
| `src/ui/panel.js:153, 169-177` | Hover redraws the whole canvas and uploads it; hover label `#0a1a28` on `#5fa5d6` | Breaks UI-39; contrast about 6.6:1 (hand-computed here; the audit must confirm), below RU-05 | H-11 |
| `src/ui/panel.js:201-209` | Exact rectangle hit test | No hit slop or hysteresis (UI-62) | new |
| `src/ui/launch.js:21` | Panel centre 1.12 m high at 1.25 m | Above RU-10's band for a 1.10 m eye (0.9 degree ABOVE the eye line); disappears with UI-02 | - |
| `src/ui/launch.js:43-63` | Title 84 px, note 40 px, button label 60 px, button 400 x 140 px (16 x 5.6 degrees) | Sizes meet UI-30 and RU-11; the note is weight 400 (RU-04) | - |
| `src/lesson/strings.js:21, 31, 33` | Three labels in capitals | RU-04: sentence case | SCRIPT |
| `src/render/renderer.js:14` | `FOVEATION = 1.0` | Breaks UI-45 while text is on screen | R3 E-R3-08 |
| `src/index.js:105-110` | Desktop: a drag anywhere orbits the camera | UI-76: a mouse hold on a target would turn the camera | new |
| `src/dev/audit.js:41` | Eye heights 1.1 / 1.2 / 1.35 m, fixed layout | UI-02: also standing heights, after placement | H-09 |
| `src/dev/audit.js:52, 208-234` | `ui-within-view`: 35 degrees, 0.5-3 m, one eye height, panel centres only | RU-07, RU-08, RU-09: 20 / 30 degrees, 1.0-2.0 m, every target | H-09 |
| `src/dev/audit.js:54` | Allowed characters lack `=`, `+`, `/` and the angle quotation marks | UI-37 (the scale label needs "=") | H-03 |

### J.6 Other documents

| Document | What to sync |
|---|---|
| `docs/agent/BACKLOG.md` | Q-14: 5,000x meets RC-05 / RC-06 on paper for steady mean flow (A.3); DC-R4-01 decides. Q-26: captions 2 lines + hint line. Q-24: objective fit check. Q-39: part H. H-02, H-03: C.4. H-09: `audit:controls-always-present`, `audit:zones`. H-11: UI-39. H-12: UI-110. H-15: UI-105, UI-106. H-16: UI-97. H-07 (the driver) is a precondition of most checks in part K. New items: input layer (UI-61..UI-67), session life cycle (UI-96, UI-108, UI-109, UI-111), placement (UI-02), calm view (UI-20..UI-23), control bar and label strip (part D) |
| `docs/agent/DEVICE_CHECKS.md` | Add DC-UI-01..DC-UI-14 (part K) and the R4 / R7 checks they build on (BACKLOG H-17). DC-005 is replaced by DC-UI-01; DC-010 by DC-UI-08; DC-012 by DC-UI-03 |
| `docs/research/R3-realtime-techniques-quest.md` (for quest-render-engineer, `PERF_BUDGET.md`) | Recommendation 10 (pulsating wall shader): amplitude 0 near the student (UI-03). Recommendation 8: foveation at most 0.5 while text is on screen (UI-45). UI canvases: at most about 1.4 megapixels in total (the four reference canvases), no blended UI layer |
| `docs/art/ART_BIBLE.md` | The cockpit must give RC-04 (25 % cover, lower edge and corners) and leave the zones free (UI-43); glass that fades to opaque (UI-13); UI palette must pass RU-05 and UI-32 on an OPAQUE panel; every state needs a shape cue (UI-80) |
| `docs/content/GLOSSARY.md`, `SCRIPT.md` | Control names inside the character budgets of UI-34 (control bar <= 10, button in a row of two <= 12, stacked answer <= 26, title <= 28); line breaks written in SCRIPT; one `newTerm` per panel; no capitals-only labels; the fit-check line; all `[TERM: ...]` placeholders of this document |
| Sound list (sound-designer) | UI-20 (calm view at most 25 %), UI-66, UI-73, RU-16: numbers are owed |
| Sim design note (hemodynamics-sim-engineer) | A dev-only way to sample every cell's position and speed on the CPU for `audit:flow-angular-speed`; steady flow within 5 m (UI-06); the keep-out fade (UI-07); bounded time step (UI-113); the label strip reads the sim's own factor (UI-52) |

### J.7 Not settled here

1. The slow-motion factor near the student and every flow number of part A (DC-R4-01; table in A.3). 5,000x is a planning value.
2. Whether the Quest Browser delivers the face buttons to the page, whether bare hands appear as input sources without the
   `hand-tracking` feature, and whether the lens position can be read from the XR views (DC-UI-11).
3. The effective pixels per degree (eye-buffer size, the foveation map). If it is well below 20, the SMALL class must grow (DC-UI-01, DC-UI-02).
4. The font family (BACKLOG H-02), so the real lowercase height and advance; and whether real Mongolian control names fit the
   character budgets of UI-34, which rest on an assumed 0.55 em advance.
5. Reading speed for Mongolian in the headset (UI-48), hold fatigue (UI-67), reach (UI-70, UI-71), accidental thumb presses
   (UI-21): no source; pilot and device checks only.
6. What the Quest Browser does to a session when the headset is taken off (R7-DC-14); UI-96 is written to hold either way.
7. Standing use: UI-02 gives the layout, but how the cockpit frame meets the floor for a standing student is a look-dev question,
   and RC-04 has to be re-checked for it.
8. Presets by link against the offline cache (UI-91): parameter names and cache behaviour belong to lesson-designer and
   quest-render-engineer.
9. Whether "resume in place" (UI-22) holds for every step type of SCENES; if one cannot, that step restarts and says so.
10. The log code when the headset comes off (SCENES S5-04; J.4).
11. RC-03 and RC-04 are R4's invented shares; the cockpit design and DC-R4-01 / DC-R4-02 decide them.
12. Sound levels (RU-16) and whether the heartbeat sound stays on in the calm view.

---

## K. Checks

Nothing below exists unless marked. Audit assertions belong to qa-verifier (`src/dev/audit.js`, `tools/audit.sh`); most need
the scripted playthrough driver (BACKLOG H-07) and run in the desktop frame AND the emulated-XR frame (UI-116). Thresholds are
those of the rules named in the last column; measurement tolerances (0.5 degree, 2 cm, 5 %, 2 % of the mean, 10 degrees of one
axis) and the pass marks of the device checks that are not R4's (a rating of 2, 15 s per scan, one accidental entry in 5
minutes, 1 miss in 10) are DECISION / EXTRAPOLATION of this document.

### K.1 Audit assertions

| Name | What it measures | Threshold | Rules |
|---|---|---|---|
| `rig-static` | World matrices of `Player`, `Cockpit_Root` and the world root on every frame of a driver run with scripted head motion and an emulated `reset` | Unchanged in every frame where the full fade is below 1 | RC-01, UI-01, UI-09, UI-109 |
| `placement-eye-relative` | Elevation and distance of every `UI_*` centre from the eye, after placement at eye heights 1.10, 1.20, 1.35, 1.50, 1.70 m | Same as the zone table within 0.5 degree and 2 cm | UI-02, UI-41, RU-10 |
| `background-static` | Matrices, vertex-displacement and UV uniforms of `Artery_Wall*`, haze, `Cockpit_*` over 10 s, at every dial mark | No change outside the lesion; the haze is fog, not objects | RC-02, UI-03, UI-11 |
| `ui-static` | Matrix of every visible `UI_*` object | Constant while visible; appears and disappears by opacity within 0.15-0.3 s | UI-14, RU-13 |
| `no-head-locked` | Visible descendants of the camera, without dev parameters | Only the fade veil | UI-12, UI-29 |
| `flow-angular-speed` | Angular speed (from E and from eye heights 1.10 and 1.35 m) and linear speed of every cell, sampled for 10 s | Central view: median <= 10, none > 20 deg/s; un-hazed anywhere <= 30 deg/s; <= 1.4 m/s within 5 m | RC-05, RC-06, UI-04, UI-05 |
| `flow-direction` | Velocity vectors of cells within 5 m; seat-forward against the flow axis | Within 10 degrees of one axis, sign constant; 60-120 degrees; swirl >= 5 m away and <= 20 degrees wide | RC-07, RC-09 |
| `flow-steady` | Spectrum of the speed of sampled cells within 5 m over 10 s | No component below 0.8 Hz above 2 % of the mean; at or above 0.8 Hz <= 20 % | RC-08, UI-06 |
| `head-keepout` | Distance from the live head (also moved 0.3 m) to every cell with opacity above 0 | >= 0.75 m; opacity ramps between 1.0 and 0.75 m | RC-09, UI-07 |
| `surface-speed` | Angular speed and distance of lesion vertices during the time-lapse | <= 5 deg/s; >= 1.5 m | RC-11 |
| `rupture-distance` | Distance and bearing of the cap from E; time from cue to tear | >= 3 m; side-on; cue >= 2 s before | RC-15 |
| `fade-timing` | Length of each ramp and hold of every fade | Ramps 0.25-0.5 s; hold 0.1-1.0 s; fade starts >= 1.5 s apart | RC-10, UI-08, UI-09, UI-84 |
| `fade-rest-frame` | `Cockpit_*` and `UI_*` matrices and visibility during a world fade | Unchanged | UI-08 |
| `swap-under-fade` | Frames in which the world scale, the scene root or scene visibility changes | Fade (or calm glass) = 1 in each | UI-10, UI-11 |
| `dial-lockout` | Steps taken when the dial is pressed 10 times in 1 s | Exactly 1 | UI-11, UI-68 |
| `calm-stillness` | From every step: time to stillness; changing matrices and time uniforms; master gain | <= 1 s; none for 5 s; gain <= 0.25 | RC-12, UI-13, UI-20 |
| `calm-reachable` | Each of the three controls in each UI state (step, hold, panel, menu, confirm, hint, fade) | Toggles every time | UI-21 |
| `calm-resume` | Step state before and after a calm view; two presses 0.2 s apart | Equal; one toggle | UI-22 |
| `calm-auto` | Both controllers disconnected; viewer pose dropped or emulated | Calm view after 10 s / 1 s; no step completed | UI-23 |
| `text-angular-size` | Angle of every text run from its font px, canvas scale and distance | One of 3.0 / 2.4 / 1.6 / 1.4 / 1.0 degrees within 5 %, used as UI-30 allows | RU-01..RU-03, UI-30 |
| `text-style` | Font weight, case, alignment, line spacing of every text run | Weight >= 500; no capitals-only string; spacing 1.4 / 1.3 em | RU-04, UI-35 |
| `text-fits` | Width of every line measured with the bundled font; lines and pages per layout | <= 90 % of its block; counts of UI-34; <= 3 pages | RU-06, UI-34, UI-49 |
| `text-contrast` | WCAG contrast of every text colour against its panel colour; dimmed labels; non-text marks | >= 7:1; >= 4.5:1; >= 3:1; background channels >= 13/255; text channels <= 240/255 | RU-05, UI-32 |
| `ui-material` | Material flags of `UI_*` | Unlit, `toneMapped: false`, `fog: false`, body opaque | UI-32, UI-33, UI-40 |
| `font-loaded`, `font-glyphs`, `font-metrics` | Font ready before the first draw; a glyph for every allowed character and every character of the string table; x-height and mean advance | Loaded; none missing; x-height >= 0.50 em (reported, with the advance) | UI-36, UI-37 |
| `no-emoji-in-strings` (exists) | Characters of the string table | Character set of UI-37 | UI-37, UI-54, UI-103 |
| `canvas-density` | k of every panel canvas at its distance; mipmap setting | 1.3-1.5 without mipmaps (or the fallback of UI-38) | RU-14, UI-38 |
| `texture-uploads` | Texture version changes per frame through 200 hover changes, 20 presses, a hold | 0 for hover, press and progress; <= 1 per frame otherwise; live canvases <= 512 x 256 | UI-39 |
| `foveation-with-text` | Foveation value in frames with a full panel or a multi-line caption | <= 0.5; changes only at a fade | UI-45 |
| `ui-within-view` (exists; limits change) | Distance and angle of every hit-testable object and every text from the eye | 1.0-2.0 m; none at 0.5-0.8 m; nothing to read under 0.75 m | RU-07, RU-08, UI-42 |
| `targets-in-cone` | Yaw and elevation of every required target and every text | Targets within yaw 30, elevation +10 to -24; text within yaw 21; panel centre within yaw 20 | RU-09, UI-43 |
| `zones` | Rectangles of all `UI_*` objects against the zone table; counts per frame | Inside their zone; no overlap; 1 panel, <= 2 instruments, <= 2 callouts | UI-41, UI-43, UI-46 |
| `task-window-clear` | UI rectangles inside zone W during task steps | None | UI-43, UI-50 |
| `ui-unobstructed` (exists; extended, H-09) | Sight lines from the eye to the corners of every target rectangle | None blocked, at every eye height after placement | UI-43, UI-50 |
| `target-size` | Angular size and gaps of every hit area | >= 3 x 3; always-present >= 4 high; dial and cards >= 8; gaps >= 1 degree | RU-11, UI-50, UI-68 |
| `controls-always-present` | The three controls on every frame outside a full fade | Exist, visible, hit-testable by both controllers and the mouse, in zone C | UI-50 |
| `label-strip` | Presence, fields, sizes, and each value against the simulation's own parameters | Present in every artery step; values equal; fits zone L | UI-52, UI-53, UI-54 |
| `press-semantics` | The cases listed in UI-61, UI-62, UI-65 | As listed | UI-61, UI-62, UI-65 |
| `aim-cone` | Picks at 2.5 and 3.5 degrees off a cell; candidate changes in a field of 500 cells | Pick / no pick; <= 4 changes per second | UI-63 |
| `ray` | Ray geometry type, width, length, cut distance, depth test | Band; 3 mm; 2.0 m; equals the hit distance; on | UI-64 |
| `hold` | The cases listed in UI-67 | As listed | UI-67 |
| `no-grab` | Listeners on squeeze events; hit-testable objects within 0.5 m of E | None | UI-70 |
| `reach-from-rest` | Angle from the rest-pose hand between the caption centre and every required target | <= 40 degrees | UI-71 |
| `hands-ignored` | Emulated hand input | No ray, no press; notice after 10 s | UI-74, RU-12 |
| `luminance-step` | Mean luminance of the rendered view per frame over the whole driver run | <= 3 reversals above 10 % in any second; project limits of UI-84 | UI-84 |
| `hidden-pause` | Session hidden or blurred for 30 s during a hold, a hint countdown, a time-lapse | Nothing advanced; audio suspended; state saved; "welcome back" (hidden) or in-place resume (blurred) | UI-96, UI-111 |
| `storage-prefix`, `log-schema` | Storage keys after a driver run and after "new student"; keys of the log object | Every own key has the lesson id; foreign keys untouched; only the keys of UI-88 | UI-88, UI-89, UI-97 |
| `no-network` | Requests after load in a full driver run | 0 | UI-90, UI-115 |
| `presenter-inert` (Phase 4) | Requests, draw calls, textures and programs of an XR session with and without the presenter chunk | Identical; 0 presenter requests | UI-102 |

Driver scenarios the rules name (H-07): three input runs (left controller only, right only, mouse only: UI-60); idle 120 s in
every step (UI-77, UI-86); haptics and audio stubbed out (UI-72, UI-73); menu, skip and confirm cases (UI-51, UI-56); fake clock
for 15 / 28 / 30 minutes and for 10 minutes off the head (UI-25..UI-28, UI-98); session refused, ended, reloaded, late
controllers, a 2 s stall (part I); every teacher power (UI-90). Screenshot checks: `shot:view-coverage` (RC-03, RC-04),
`shot:states` (UI-33, UI-80), `shot:presenter` (UI-100).

### K.2 Device checks to queue (proposed ids; the main session copies them into `DEVICE_CHECKS.md`)

All pending, all unverified. "Owner" checks need one adult; "students" need the pilot group. The rating is the Fast Motion
Sickness scale, 0 (fine) to 20 (about to be sick). Checks marked "dev scene" need a dev-only scene behind a URL parameter
(R4 experiments E-R4-01..03), which is tooling and may be built before GATE 1 only if the main session allows it (D-004, Q-19).

| Id | Needs | What to do | What to look for | Pass / fail |
|---|---|---|---|---|
| DC-R4-01 (extended) | Dev scene `?dev=flowcomfort`; owner, then students | Sit in the cockpit. Run each row of the table in A.3 for 5 minutes; say the rating once a minute; try to follow one cell for 2 s and to scan it | Rating; any feeling of moving; tired eyes; whether cells can be followed | Pass per row: no rating above 5, no "I am moving". The fastest passing row in which cells can be scanned is the factor. Fill in table A.3 |
| DC-UI-01 Text ladder (replaces DC-005) | Dev scene `?dev=textladder`; owner, then students | Read aloud the same sentence (it contains every pair of C.4) at 1.0, 1.2, 1.4, 1.6, 1.8 degrees, on the shell at 1.25 m and at 1.75 m, with canvases at k = 1.0, 1.45 and 2.3 with mipmaps; then the fit-check number at 1.0 degree. Seated upright, then slouched | Errors per size; leaning forward; Ө against О and Ү against У at each size; boxes instead of letters; shimmer when the head moves | Pass: every tester reads 1.6 without error and without leaning, reads the 1.0 number and short labels, and tells Ө / О and Ү / У apart at 1.0. Fail: every class goes up one step (SMALL 1.2, STRIP 1.6, BODY 1.8, TITLE 2.6, BIG 3.2) and RU-06 is recomputed. Report the best k |
| DC-UI-02 Text off-axis and foveation | Dev scene; owner; `?fps=1` | The 1.0 and 1.6 degree lines at yaw 0, 15 and 21 degrees, with foveation 0, 0.5 and 1.0; note the frame-time line each time | Where the text turns soft; frame time | Pass: 1.6 readable at 21 degrees and 1.0 readable at 15 degrees with the foveation the frame budget allows. Fail: narrow the text zone (UI-43) |
| DC-UI-03 Placement and zones (replaces DC-012) | Shell with UI-02 and dummy zones; owner; a small tester if possible | Enter VR slouched low, then upright, then standing; each time look straight ahead, then at the control bar; hold the Meta button to recentre while looking 45 degrees to the side | Is the full panel just below the eye line each time; is the control bar clear of the console and reachable without lifting the elbow; does the view go to haze and come back in front after recentre; does the floor disc sit on the floor | Pass: yes to all in all three postures. Fail: the posture it fails in, with a photo of the cast |
| DC-UI-04 Ray comfort and target size (extends DC-R4-07) | Dev scene `?dev=targets`; students | Hand resting on the lap. Ten presses on targets of 2, 3 and 4 degrees at 1.25 m; then on the three bar controls and on a target in each instrument slot; with each hand | Misses (the scene counts them); arm lifted; wrist strain after 2 minutes | Pass: at most 1 miss in 10 at 3 degrees for every tester, and nobody lifts the elbow above the desk. Fail: minimum target 4 degrees, slots moved inwards |
| DC-UI-05 Dial and fades | Scene 0 dial (or dev scene); owner, then students | Press the dial four times as fast as possible; start again and do it slowly; then one scale change behind the calm glass | Number of steps taken; any flash, jolt or blank moment; whether the cockpit and the panel stay still; rating | Pass: exactly four steps; no rating above 2; "nothing moved" from every tester. Fail: longer ramps or fewer marks |
| DC-UI-06 Calm view (extends DC-R4-08) | Any flow scene; students | Without help: "make everything quiet". Then press A, B, X, Y on each controller and the bar target; leave again. Then work normally for 5 minutes | Found without help; time to stillness; does the step go on where it was; how often the calm view comes up by accident | Pass: found by every student; <= 1 s; resumes in place; at most 1 accidental entry per student in 5 minutes. Fail on accidents: only the lower face button, or a 0.3 s press |
| DC-UI-07 Scanning | Scene 1 (or dev scene) at the chosen factor; students | Scan a red cell, a platelet, then the rare white cell | Seconds to each scan; does the outline jump between cells; eyes tired | Pass: each within 15 s for every tester without help; no complaint about a jumping outline |
| DC-UI-08 Ray look (replaces DC-010) | Shell with the band ray; owner | Point at the panel, at nothing, and with the hand below the console | Is the ray easy to see without shimmer; does it end on the panel with a cursor; any double image; is it hidden behind the console without confusion | Pass: yes, yes, none, yes |
| DC-UI-09 Haptics and holds (extends DC-004) | Dev scene; owner, then students | Trigger each row of the haptic table with each hand; hold "inflate" for 5 s; let go for a moment and press again | Felt / not felt / too strong per row and hand; does the ramp read as "filling"; is 5 s tiring; does a short slip keep the hold | Pass: every row felt in both hands, none "too strong"; nobody calls 5 s tiring; the slip keeps the hold |
| DC-UI-10 | Reserved (touch envelope, UI-70; only if a touch prop is ever added) | - | - | - |
| DC-UI-11 Input read-out | `?xrinfo=1` (T-003); owner | Press A, B, X, Y, the thumbrest and the left menu button; put both controllers down and hold up bare hands, pinch; change the lens position; press the Meta button once; take the headset off for 20 s | Which button index lights for each; whether hands appear as input sources and whether a pinch fires a press; whether the reported eye distance changes with the lens position; the visibility state after the Meta button and after taking the headset off | Report the values. Pass for UI-21: A / X = 4 and B / Y = 5 arrive |
| DC-UI-12 Headset off and hand-over (app side of R7-DC-14) | Any scene with a hold and a hint; owner and a second person | Take the headset off during a hold for 10 s, then 60 s, then 11 minutes (use a shortened preset); hand it to the second person | "Welcome back" panel; the step starts again; sound silent while off; after the long gap the question "continue / new student" with nothing pre-selected | Pass: all four. If the browser ends the session instead: the enter button is there and "continue where you were" works |
| DC-UI-13 Time limits | Presets shortened to 2 and 3 minutes; owner | Play on past both marks; then leave VR and enter again | "Last scene" on the strip at the first mark; at the second the calm view within a second, with the log code and no continue; the same panel after re-entry | Pass: all three |
| DC-UI-14 Presenter view (Phase 4) | Laptop and projector; owner | Run the demo route in the presenter view from the back seat of the room | Can the body text be read; does anything move by itself | Pass: readable; nothing moves |

Existing or proposed checks this document relies on and does not repeat: DC-003, DC-004, DC-006..DC-009, DC-011, DC-013
(`DEVICE_CHECKS.md`); DC-R4-02 (stationary wall), DC-R4-03 (time-lapse), DC-R4-04 (surge), DC-R4-06 (lens spacing of the
class), DC-R4-09 (pilot), DC-R4-10 (casting), DC-R4-11 (sound level) of R4; R7-DC-06, R7-DC-14, R7-DC-15, R7-DC-19 of R7.

