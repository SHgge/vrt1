# xr-interaction-engineer review: model room layout, comfort, transitions and interactions (Update 01, T-007 Wave A)

Date: 2026-12-05. Reviewer: xr-interaction-engineer. Inputs: `MASTER_PROMPT_UPDATE_01.md` (D-018; U-3, U-4, U-6, U-8, part D),
`docs/agent/tasks/T-007-update01-teacher-lesson.md`, `docs/agent/UI_RULES.md` (whole), `src/core/layout.js`, `src/core/fade.js`,
`src/core/session-state.js`, `src/core/interactions.js` (read only), owner decision D-019 (school logo poster, sent by the
coordinator during this review). Output rules: UI_RULES revision "Update 01" (rules UI-18, UI-19, part L UI-120..UI-127, J.10
ruling 10, J.13, K.1 and K.2 rows). Nothing here is verified on a headset; every number is COMPUTED or a DECISION /
EXTRAPOLATION of this review, and every headset fact is a device check (part 6).

Arithmetic: `/private/tmp/claude-501/s/705057195461/scratchpad/layout.py` (scratch; the formulas are the ones of
`src/core/layout.js`: E = (0, 1.20, 0) in the seat frame, -Z forward, +X right, shell 1.25 m; sizes h = 2 d tan(a / 2)).

---

## 0. The ruling that shapes everything: the student sits IN the docked capsule from the first frame

U-8 says the student "enters" the docked capsule "by fade". Two readings exist; this review rules for (A).

- (A) ADOPTED. The capsule (the existing cockpit, `Cockpit_Root`) is docked at the room's demonstration table and the
  student sits in it from session start. The model room is simply the WORLD outside the cockpit glass, exactly as the artery
  is in Scenes 1-4. Going "inside" is an ordinary world fade (UI-08): room out, swap, artery in; the cockpit, the panel, the
  strip, the monitor and the control bar stay visible and still. Coming back is the same fade the other way.
- (B) REJECTED: the student sits on a room chair, sees the capsule beside them, and is "moved into it". That needs a FULL
  fade and a new placement of the seat frame at every scene change (UI-09 allows a full fade only for placement), hides the
  always-present controls twice per scene, needs a second cockpit model (programs and draws against D-016), and gives the
  student two rest frames (chair, capsule): the exact disorientation the never-moving cockpit exists to prevent (RC-01,
  AGENTS.md "the cockpit frame never moves"). A view of the capsule from outside, if the story wants one, is a STILL picture on
  a Scene 0 figure page ("you are sitting in the nano capsule"), never a seen move.

Consequences: no new fade type, no new rest frame, `audit:rig-static` and `fade-rest-frame` apply unchanged; the room is placed
with the world by UI-02, so every angle below holds for every seated eye height 1.10-1.35 m after placement.

## 1. Room layout for the seated student

### 1.1 Positions (seat frame, metres; angles from E; D = horizontal distance from E)

| Object | Name prefix | Place | Angles from E | Size | Target? |
|---|---|---|---|---|---|
| Demonstration table | `Room_Table` | top at y = 0.75 (E - 0.45); near edge D 1.30 (beyond the sill rim, 0.635 m out), far edge D 2.10; 1.8 m wide | top from -19 (near edge) to -12 (far edge): entirely behind the strip, bar and caption; seen only round them | 1.8 x 0.8 m | no |
| Cutaway model, cut face | `Model_*` | on a stand 0.40 m high on the table; cut-face centre D 1.55, yaw 0, centre y 1.31 (elevation +3); the cut face is turned to face E (normal within 5 degrees of the line to E, like a UI quad); flow axis left to right, the SAME sign as the artery scenes' flow in the seat frame | outer cut face yaw -11 to +11, elevation -2.0 to +8.0; open channel (healthy lumen) +0.5 to +5.5 | length 0.60 m, outer height 0.27 m, healthy lumen 0.136 m (about 39x a 3.5 mm LAD lumen; the true scale is biomedical-content-expert's) | yes (magnifier stations; build drop zones) |
| End ring (cross-section) | `Model_Ring` | on a slim upright arm of the model's stand, directly ABOVE the cut line it shows (default: the narrowing, yaw 0), D 1.55, facing E; a thin drawn cut line round the model marks where the section is taken | yaw -5 to +5, elevation +8.5 to +18.5 (same scale as the model) | 0.27 m diameter | no (seen, not pressed) |
| Healthy heart (left) | `Heart_Healthy` | on a stand 0.39 m high; centre D 1.80, yaw -16.5, elevation +4; anterior face (LAD side) to E | yaw -20.5 to -12.5, elevation -2.0 to +10.0 | 0.25 x 0.38 m (about 3x life size at a 12-13 cm heart; 2.5x gives 6.7 x 10 degrees: the expert and artist choose, the strip states it) | yes (select) |
| Grandfather's heart (right) | `Heart_Patient` | mirror of the healthy heart: yaw +16.5 | yaw +12.5 to +20.5, elevation -2.0 to +10.0 | as left | yes (select) |
| "Blood pushed per beat" gauges | `Heart_*Gauge` | one still bar above each heart, D 1.80 | yaw +-16.5, elevation +11 to +14.5 | bar 1.2 x 3.5 degrees; digits (at most 4) at BODY 1.6 | no |
| Docked capsule | `Cockpit_*` | the student's own cockpit, unchanged; dock cradle and floor plinth are ROOM parts (`Room_Dock*`) and fade with the room | sill rim at elevation -27.8 (J.10 ruling 4) | - | - |
| Daylight window | `Room_Window` | LEFT wall, about 3 m away | yaw -40 to -75, elevation -5 to +25 (beyond every zone; at the edge of the default view) | about 2 x 1.6 m | no |
| School logo poster (D-019) | `Room_Poster` | RIGHT wall, framed, about 2.8 m away, facing E | centre yaw +51, elevation +12; 12.2 degrees square (yaw +45 to +57, elevation +6 to +18) | 0.60 m square image in a thin frame | no |
| Reading panel, caption, strip, flank, slots, monitor, tap tab, control bar, teacher mark | `UI_*`, `Cockpit_*` | UNCHANGED zones on the 1.25 m shell (Definitions, zone table) | caption -3.5 to -12.5; full panel +9.5 to -12.5; slots yaw 22-30, -3.5 to -12.5; monitor yaw 22-30 read-out side, -2.5 to +6; strip -13.5 to -18; bar -19.25 to -23.75, yaw -24 to +24 | unchanged | as now |

Why this packing (and not a table to look down at). The panels own the lower forward view at 1.25 m (caption down to -12.5,
strip, bar). A model lying on the table in front would sit behind the caption. The wall-work layout (caption raised to the
eye line, WT free below) would free a 7-degree band for the model but then nothing could stand at eye level for the hearts,
and the targets would be split above and below the caption. So every exhibit stands in the world window on ~0.4 m stands
("museum bench"), inside the target band that the slope stage of Scene 3 already uses (J.12 ruling 1: 1 degree above the
caption top to +10): the model in the middle third, a heart in each outer third, 1.5 degrees between them (RU-11 gap), and
0.5 degree inside W's edge. A student reads the caption and lifts the eyes 6-12 degrees to the exhibits, as in Scene 3.
Everything a student must press lies in yaw -20.5 to +20.5 and elevation -2.0 to +10.0.

Read steps (full panel, +9.5 to -12.5) hide the model and the hearts almost completely: correct by design (one idea per
panel, RU-15); every step in which an exhibit must be watched is a task step with a caption.

### 1.2 Angles for the different eye heights and postures

Placement (UI-02) puts every student's eyes at E, so the table above holds unchanged for eye heights 1.10 and 1.35 m (and
standing). The cases that move the numbers:

| Case | Caption top edge | Model outer bottom / lumen bottom | Heart bottom / top | Lens bottom | Verdict |
|---|---|---|---|---|---|
| E (placed, any eye height 1.10-1.35) | -3.5 | -2.0 / +0.5 | -2.0 / +10.0 | -2.5 | design case: 1.5 degrees from caption to model, 4 degrees to the lumen |
| Slouched 0.10 m after placement (J.10 ruling 4) | +1.09 | +1.70 / +4.19 | +1.18 / +13.06 | +1.59 | every exhibit stays above the caption (model 0.6, lumen 3.1, lens 0.5 degrees clear); hearts reach +13 (look-up, no failure) |
| Slouched and head 0.15 m to the side | +1.08 to +1.13 | +1.69 / +4.17 | +1.21 / +13.32 | +1.58 | as slouched |
| No placement, eye 1.10 (UI-02 fallback) | +1.09 | +1.70 / +4.19 | +1.18 / +13.06 | +1.59 | same as slouched |
| No placement, eye 1.35 (UI-02 fallback) | -10.28 | -7.50 / -5.03 | -6.74 / +5.31 | -8.58 | everything lower; the gap to the caption GROWS (lumen 5.3 degrees clear); RC-04 coverage falls (J.10 ruling 4), not a room issue |
| Head 0.15 m sideways (upright) | -3.5 +- 0.1 | -2.0 / +0.5 | -2.0 / +10.2 | -2.5 | the heart on the far side moves 4-5 degrees in yaw against the shell; leaning towards a heart, its outer 0.6 degree may pass behind the monitor (zone M, nearer): tolerated (the heart is not text and stays a large target) |

Reach by ray (UI-71; rest-pose hand 0.16 m to the side, 0.25 m below E, 0.32 m forward; angle from the direction to the
caption centre, limit 40 degrees):

| Target | Right hand | Left hand |
|---|---|---|
| Model stations at yaw -9 / +9 | 13.0 / 17.2 | 17.2 / 13.0 |
| Lens (centre) | 12.5 | 12.5 |
| Heart, left / right (centre) | 17.8 / 25.5 | 25.5 / 17.8 |
| Build bins, top / bottom, far side | 27.6 / 24.2 | 27.6 / 24.2 |
| Control slot (heart pad), own side / other side | 35.5 / 31.6 | 35.5 / 31.6 |
| Control bar "menu" / "skip" (existing) | 29.0 / 30.6 | 30.6 / 29.0 |

All inside 40 degrees; the hardest room target (a far-side bin, 27.6) is easier than the existing control slot (35.5). All
targets are 1.40-1.83 m from E: beyond the 1.0 m of UI-42 and outside the 0.5-0.8 m reach-and-miss band of RU-08.

### 1.3 Angular sizes

Text (the binding number is the angle; at 1.80 m BODY 1.6 = 50 mm em, 1.0 = 31 mm):

- No word stands on an exhibit. Heart labels are DIGIT MARKERS (BODY 1.6 digits on still discs of 2.4 degrees = 75 mm at
  1.8 m) and the legend is the caption (2 BODY lines of 40 characters hold four "digit + name" pairs of up to ~18 characters:
  e.g. "1 <right coronary> 2 <left main>" per line; names from GLOSSARY). Why not word callouts: one callout line of 17
  characters at BODY is 16.9 degrees wide (0.53 m at 1.8 m), twice the heart's width; four would cover the model or pass yaw 21
  (UI-43). See UI-123.
- Gauges: digits only (at most 4, BODY); the unit and the words "model values" are in the caption and the strip note.
- The end ring and the model carry no text; the magnifier lens carries a drawn scale bar with one value of at most 8
  characters at STRIP 1.4 (about 6.2 degrees wide, inside the 11-degree picture).

Enlarged cells in the model (one enlargement for every cell type, so the size ratios stay true; N is the expert's):

| Drawn cell | Angle at 1.55 m | Drawn size | Eye-buffer px (w x h) | Reads as |
|---|---|---|---|---|
| Platelet at 1/3 of a red cell drawn 0.5 | 0.17 | 4.5 mm | 2.5 x 2.2 | a speck (only in the lens can a platelet be told apart) |
| Red cell, MINIMUM | 0.5 | 13.6 mm | 7.6 x 6.7 | a disc; the biconcave shading barely |
| Red cell, RECOMMENDED | 0.75 | 20.3 mm | 11.4 x 10.0 | a disc with a visible dimple; 6-7 across the healthy lumen |
| White cell (about 1.6-2x a red cell) | 1.2-1.5 | 33-41 mm | 18-23 px | clearly a different, larger cell |
| Lens: red cell inside the lens picture (recommended) | 1.5-2.5 | - | 23-38 px | at least 2x the model's drawn cell, so the lens visibly magnifies |

Arithmetic for the label: with a 0.136 m lumen for a 3.5 mm lumen the model scale is about 39x; a red cell drawn at 20 mm is
about 2,600x its true 7.8 um, i.e. drawn about 66x larger than the model's own scale. Which of the two numbers the permanent
label states ("cells drawn N x larger than true") is the expert's (FACTS row); the label sits in the strip note (UI-121).

## 2. Comfort: the moving blood in the model and the beating hearts (RC-03, RC-05, RC-06, RC-07, RC-08)

Everything in the room is still except: the blood in the model, the two hearts, and the lens picture when open.

| Source | Limit applied | Design value | Margin |
|---|---|---|---|
| Model cells, healthy state | RC-05 (central view): median <= 10, none > 20 deg/s | median <= 4 deg/s (0.11 m/s at 1.55 m), centre line <= 8 | 2.5x |
| Model cells, narrowed state (flow speeds up by the area ratio: x4 at 50 % diameter, x11 at 70 %) | as above, at the THROAT | throat centre line <= 15 deg/s; the model's time factor K is raised for the state so that this holds (upstream then crawls at 15 / (2 x area ratio): 1.9 deg/s at x4, 0.7 at x11 - which is exactly the teaching contrast) | 1.33x on the hard limit |
| Model, swirl just after the narrowing | RC-07 says swirl >= 5 m away and <= 20 degrees wide; the model's swirl is 1.55 m away and about 4 degrees wide | eddy <= 4 x 4 degrees, its cells <= 5 deg/s, inside the open channel | DOES NOT MEET RC-07's distance clause; see 2.1 |
| Model flow modulation | RC-08 / UI-06 (within 5 m: steady) | steady at the state's mean; no surge with the beating hearts | met |
| Heart wall motion (assumed real wall peak ~0.08 m/s, amplitude ~10 mm; x3 model) | RC-05 | about 7.6 deg/s peak, 0.95 degree excursion at rest; "stairs" (rate to ~2 Hz) about 11 deg/s | 1.8x |
| Heart rate | RC-08 spirit: no periodic motion slower than 0.8 Hz | rest ~1.0-1.3 Hz (F-040), stairs higher | met |
| Lens picture | UI-04 screen (<= 15 degrees wide, still opaque rim): no angular limit, flash limit UI-84 | 12 degrees outer; content = the scene's cell view at its own K (already RC-05-safe) scaled down about 2:1 | met |
| Area in motion | RC-03 <= 40 % of the view | model channel 22 x 5 = 110 deg2, hearts 2 x 96 = 192, lens 113: about 415 deg2 = 4.8 % of the 96 x 90 view | 8x |
| Stationary background | RC-02 / RC-03 | the room's walls, floor, table and the cockpit stand still behind and beside every moving thing | met |
| Nearest moving thing | RC-09 keep-out 0.75 m | 1.40 m (lens) | met |

Calm view (RC-12, UI-20): one press stops all three sources (model sim time, cardiac cycle driver, lens picture) and the calm
glass closes over the room. This requires that EVERY room and exhibit material takes the world mix (`WORLD_MIX_UNIFORMS`,
src/render fog patch), the lens and the world-anchored marks included; otherwise the calm view would show a lit room
(`audit:calm-stillness` in the room, K.1 `room-motion`). The heart's frozen pose is never seen (the glass is opaque), so a calm
view cannot be read as "his heart has stopped". On "continue" the free-running motions (flow, beat) simply go on; an authored
run (stairs ramp, a build step's animation, a state change) restarts from its first frame after the 1.0 s still hold (UI-22).

No vignette (UI-29), no camera motion, no head-locked object: unchanged. The supply overlay must not pulse with the beat (the
beat is above 1 Hz, UI-84 caps pulsing at 1 Hz): it is a steady tint whose level changes by ramps of >= 0.25 s.

Verdict: PASS on paper with large margins, provided K of the model is raised for the narrowed states (UI-19) and the
post-narrowing eddy is handled as in 2.1. UNVERIFIED until DC-UI-23 (10 minutes in the room) has run.

### 2.1 The swirl after the narrowing against RC-07 (needs a decision of the main session)

RC-07 is an R4 rule taken over unchanged; its fallback is "the swirl goes to a cockpit screen". Its purpose (CL-03, CL-10,
CL-68: one flow direction round the student, against vection) is about the stream that surrounds the seat; the model's eddy
is 4 degrees of view (0.2 % of the view area) on a still exhibit in front of a still room. Ruling of this review, for the
main session to record as a decision: DEFAULT - the eddy is drawn on the model within the limits above (local exhibit
feature, UI-19 (e)); FALLBACK if DC-UI-29 reports any discomfort or "pull" - the eddy is shown only in the magnifier lens
(a UI-04 screen, which RC-07's own fallback allows) and on the model the cells only slow and spread after the narrowing (no
reversal). Until the decision exists, the build must ship the fallback.

## 3. Room <-> capsule transitions (fades only)

- Room -> inside (start of each scene's micro part). A deliberate press (the step's button or target) starts ONE world fade
  (UI-08): the room, its exhibits, marks, lens and poster ramp evenly to the fade colour in 0.35 s; in the frame the fade is
  complete the room root is hidden, the scene root, world scale and foveation (0 -> 0.5, UI-45) are set (UI-10); hold
  0.1-1.0 s; the artery ramps in over 0.35 s. VISIBLE THROUGHOUT: the cockpit (hull, sill, near console), the reading
  panel, the label strip and flank, the monitor, the instrument slots and the control bar, all still (`fade-rest-frame`).
  The panel content changes by its own opacity fade (UI-14) inside the hold.
- Where the student "is": always the same seat, same eyes at E, same seat-forward. In the artery the station of UI-15 (wall
  1.20 m below E, stream across the view); in the room the table straight ahead. The model's flow runs in the same direction
  across the view as the blood inside, so the macro and micro streams agree. The "capsule shrinks and goes in" story is told
  by the panel (and at most a still picture), never by a zoom (RC-10).
- Inside -> room (after each scene; also after "skip" of a scene's micro part and on "menu, Scene N"): the same fade back.
  Under the complete fade the room is restored with the exhibits in the scene's RESULT state (model state, heart state,
  gauges), the lens closed, the heart selection and toggles reset (decision: each checkpoint starts clean); the student finds
  the room exactly where it was. No authored animation in the room starts until 1.0 s after the fade has come back in.
- The cockpit's lighting does not change in the swap frame. If the room light should tint the cockpit, that tint ramps with
  the fade amount; the cockpit and UI materials otherwise keep their own fixed light (a step in the cockpit's brightness at
  the swap would be a visible pop in a still frame, and a whole-view luminance step, UI-84).
- Fade colour: one colour per fade (the uniform is constant during a fade; any fragment gets the same amount); the room may
  use the Blood Haze of the artery fades or a neutral one: the artist's choice (ART_BIBLE), not a comfort question. Fade starts
  >= 1.5 s apart (UI-84) holds with the lesson rhythm (a checkpoint lasts far longer).
- Session start, recentre, system reset: FULL fade and placement as now (UI-09, UI-02, UI-109), the room placed with the
  world. No other full fade is introduced.

## 4. Interactions (aim + press only; no grab, no drag, no hand tracking, no thumbstick)

### 4.1 Magnifier

- Stations: 5 fixed stations along the open channel at yaw -9, -4.5, 0, +4.5, +9 (elevation +3; in each state the stations
  that teach: healthy, shoulder, throat, just after, downstream; in the blocked states the clot). Hovering the model shows the
  NEAREST station's marker: a drawn ring 3.5 x 3.5 degrees (RU-11; markers 1 degree apart). "Any spot" is snapped to a station
  because each station has a prepared true-scale view (cost, determinism for shots and audits).
- Press on a station -> ONE round lens appears IN PLACE by an opacity fade of 0.2 s (UI-14: never an iris, a growth from a
  point or a zoom of the whole view; RC-10). Lens: 12 degrees outer (0.29 m at 1.40 m), opaque still rim 0.5 degree, picture
  11 degrees (167 eye-buffer px across); 0.15 m in front of the cut face (1.40 m from E), facing E; centre elevation +3.5
  (spans -2.5 to +9.5: 1 degree above the caption, inside +10); centre yaw = the station's, clamped to +-5 (edges stay over the
  model; a small drawn tick on the rim points at a clamped station).
- Content: the true-scale cell view of Scenes 1-3 at that station, the scene's own slow-motion factor, rendered FLAT (one
  image for both eyes, or a portal clipped at the lens plane: nothing may appear in front of the lens). Red cells 1.5-2.5
  degrees in the picture. Foot: a drawn scale bar with one value (<= 8 characters, STRIP); the lens's magnification goes to the
  strip (UI-121). Texture: a render target of about 320 x 320 (29 texels per degree = 1.9 e_h, inside UI-38), drawn per frame
  as a render pass (not a canvas upload, UI-39); cost and program sharing are quest-render-engineer's.
- Is it a fast-content screen? YES under UI-04 and UI-31 (<= 15 degrees wide, still opaque rim, world-locked = still in the
  seat frame), so it may legally hold streaks or a replay; by default it holds only the scene's own slow view.
- Closing: a press on the lens (the whole lens is one target, 12 degrees), or the step ends; it fades out in place. A press on
  another station while open is impossible (the lens covers the middle): close, then press. One lens at a time. Calm view:
  the picture freezes under the glass; "continue" finds the lens open as before.
- Opening the lens completes a step only when the step says so (a press, UI-77). Haptics: hover tick 0.2/15 ms on a station,
  press accepted 0.6/50 ms on open and on close.

### 4.2 Heart controls

- Select: a press on a heart. Hit test against a STILL proxy (the heart's mean shape or a capsule), so the beat never makes
  hover flicker (UI-62). Hover and selection are drawn as still CORNER BRACKETS round the heart's rectangle (thin = hover,
  thick + mark = selected, UI-80 line widths); never an outline on the beating surface (it would shimmer) and not on the stand
  (it lies behind the caption).
- The pad: ONE instrument in the control slot (writing-hand side, UI-60), 8 x 9 degrees, four press targets of 3.5 x 4
  degrees in 2 x 2 with 1-degree gaps, drawn marks only (labels: a tag; supply overlay: a drop; stairs: steps; cross-cut: a
  slice), each named in the caption before its first press (UI-43, UI-68 pattern). Toggles show the chosen state (UI-80).
  Labels and cross-cut act on the SELECTED heart (dimmed until one is selected); stairs and supply overlay act on BOTH hearts
  (the comparison is the point; one cardiac cycle driver, one rate).
- Labels: up to 4 digit markers on the selected heart (UI-123), legend in the caption; a second press shows the next set if
  SCRIPT has more than 4 names, then off. The named artery is tinted steadily (no pulse).
- Supply overlay: a steady tint of the territories, level by ramps of >= 0.25 s, never pulsing with the beat.
- Stairs: press -> an authored run on the run clock (rate ramps up over ~3 s, then holds); press again -> ramps down. Calm
  view restarts the ramp from its first frame (UI-22).
- Cross-cut: press -> the selected heart is replaced IN PLACE by its cut form by a 0.3 s cross-fade; the cut (short-axis)
  face is turned towards E (normal within 30 degrees of the line to E), else it would be seen edge-on from a level eye. The cut
  heart keeps beating (living muscle thickens, the scar does not). Press again -> back.
- Gauges: above each heart, read-only, digits at BODY; together they are the read-out instrument of UI-46 (the read-out slot
  stays empty while they show).

### 4.3 Build the model (Scene 5, U-6)

- On the return to the room before Scene 5 (under the complete fade, UI-10) the bench is set for building: the hearts stand on
  the back shelf beyond yaw +-32 (still visible with a head turn, results kept), and their places hold the KIT: two racks of
  three bins (left yaw -20.5 to -12.5, right +12.5 to +20.5; each bin 8 x 3.3 degrees, 1-degree gaps, elevation -2.0 to
  +10.0): red yarn (wall), yellow clay (cholesterol), foam (white cells), dried clay (platelets), red clay (red cells), fibrin
  threads. The model's stand shows the empty frame of the model.
- Choose, then place - nothing is carried. (1) A press on a bin CHOOSES its piece (thick outline + mark on the bin, sound,
  0.6/50 ms). One choice at a time; another bin changes it; the chosen bin again unchooses. (2) The model shows ONE active
  drop zone for the current story step (>= 4 x 4 degrees, outlined, inside the model's band; the whole frame for the wall).
  (3) A press on the drop zone with a piece chosen is the deliberate act: right piece -> it appears in place by a 0.2 s
  opacity fade (no flight), the placement sound, 0.6/50 ms; the model plays that step (an authored run, <= 10 s, inside the
  model's motion limits); at its end the double pulse (0.6 twice, 120 ms apart) and the next caption. Wrong piece -> the
  ordinary press feedback only (UI-82: no red, no buzz, no shake), the piece stays in its bin, the hint line says what to
  look for; after two wrong placements in a step the wrong bins dim. A press on the drop zone with nothing chosen does nothing
  but the press tick.
- Nothing completes by choosing, hovering or proximity (UI-77); every placement is one press on the model. "Skip step" places
  the step's piece and plays it. Works with either hand and the mouse; no hold; no grab (the grip is ignored, UI-70).
- Timing (for the lesson-designer): 6 placements x (find + 2 presses + <= 6 s animation) is about 90 s.

## 5. UI_RULES changes (made in this revision; "Update 01")

- A.1: UI-18 (the model room is the world outside the docked capsule; room <-> inside by world fades only; cockpit lighting;
  return state), UI-19 (motion in the room: model blood, hearts, lens; K raised for narrowed states; the eddy; calm view).
- New part L (UI-120..UI-127, range reserved 120-139): exhibit layout bands; label strip in the room; world-anchored marks;
  heart labels as digit markers; magnifier; heart controls; build the model; the logo poster (D-019).
- J.10 ruling 10: the tightest strip layout (0.25-degree icon gap; normal / tight / tightest limits 608.4 / 638.0 / 657.6 mm),
  owed by D-015 (3).
- J.13: the rulings of this revision; K.1: audits `room-layout`, `room-transition`, `room-motion`, `magnifier`,
  `heart-controls`, `build-placement` (the poster is checked by `room-layout`); K.2: DC-UI-22..DC-UI-29.

Needs a decision of the main session: (1) the RC-07 eddy exception (2.1); (2) D-019's logo carries Latin letters ("OCTOLEARN
LONDON SCHOOL"), which UI-37 forbids in student-facing TEXT: this review treats the logo as a brand picture, not text, and
asks the main session to say so in D-019 (UI-127).

Notes for other owners: lesson-designer - every exhibit-watching step is a task step with a caption; the caption carries
the heart-label legend; Scene 5 return sets the build bench; checkpoint rhythm adds 2 world fades per scene (about 2 s each).
cell-lookdev-artist - stands about 0.4 m; the cut face and the cut heart face E; the ring above the cut line; hearts
2.5-3x; window and poster placements; every room material takes the world mix. quest-render-engineer - the lens render pass,
foveation 0 in the room (UI-45: a still, text-heavy scene; the model blood does not change that), room materials on the
shared world-mix program. biomedical-content-expert - N of the cell label (which scale it refers to), the heart scale, the
station list, the 4-name label sets. hemodynamics-sim-engineer - the model's K per state from the throat limit; steady flow;
eddy limits; one cardiac cycle driver with per-region weights; wall speed <= 12 deg/s at 1.8 m (0.38 m/s).

## 6. Device checks to queue (the main session adds them to `DEVICE_CHECKS.md`)

| Id | Needs | What to do | Pass |
|---|---|---|---|
| DC-UI-22 Room from the seat | Model room dev scene; owner, then two students at eye heights about 1.10 and 1.35 m, once slouched | Read the caption, then look at the model, each heart, the ring and the gauges; aim at each magnifier station, each heart and each bin with each hand, hand on the lap | Every exhibit seen above the caption without leaning; every target hit within 2 tries without lifting the elbow; the heart-label digits and the caption legend read without effort; neck comfortable for 3 minutes of caption-to-exhibit glances |
| DC-UI-23 Comfort with moving blood and beating hearts | Room with the healthy, narrowed and blocked model states, both hearts beating, stairs on and off; owner, then students; 10 minutes | Watch the model, compare the hearts, use stairs; rating (FMS) every 2 minutes | No rating above 2, no "I am moving", nobody calls the beating or the throat jet unpleasant; the wall-motion difference (front wall still after the blockage) is seen by every tester |
| DC-UI-24 Room <-> capsule fades | Checkpoint -> Scene 1 -> room -> Scene 2 -> room; students | Ask afterwards: "where were you sitting the whole time?" and "did anything move you?" | Every tester says they stayed in the capsule; no jolt, flash or blank moment; the cockpit and panel are seen to stay still; nobody is lost after the return |
| DC-UI-25 Magnifier | Room, model narrowed; students, each hand once | Without help after the caption: open the lens at the throat, look 20 s, close it, open it just after the narrowing | Opened and closed within 15 s each; the lens content read as "the real cells here"; nobody reports eye strain, double image or the lens content "coming out"; the scale bar value read |
| DC-UI-26 Heart controls and labels | Room, hearts in state (a), then (b) stairs, (c) after the blockage, (d) after the stent; students | Select each heart; labels on, read two names from the legend and point at them; overlay on; stairs; cross-cut | Every control found from the caption's naming; digits matched to names; selection brackets seen; overlay steady (no flicker with the beat); cross-cut face seen without leaning; nobody reads a heart as "stopped" |
| DC-UI-27 Build the model | Scene 5 build; students, each hand once and the mouse | Build without help; deliberately choose one wrong piece once | Choose-then-place understood within the first step; the wrong piece gives no alarm and the hint is followed; all 6 placements within 2 minutes; placement pulse felt with each hand |
| DC-UI-28 Room light, window, poster, calm glass | Room; owner | Look at the window and the poster, then at the panel; press a thumb button in the room | No glare from the window or the poster, the panel text not harder to read after looking at them; the calm glass covers the whole room (no lit object remains) and everything is still |
| DC-UI-29 The eddy after the narrowing (RC-07 exception, 2.1) | Room, narrowed model, eddy on the model and eddy in the lens only; owner, then students | Watch the narrowing for 2 minutes each way | No "pull" or discomfort with the eddy on the model; if any, the lens-only fallback ships |
