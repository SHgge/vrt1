# V4 DESIGN SPEC: controls handle, menu and guide, panorama capsule, mood (D-053, T-010 wave 1)

Status: DRAFT spec, no code. Written 2026-12-11 20:20 +0800 by xr-interaction-engineer, with the art direction for
cell-lookdev-artist (who builds the looks). Base: dev at aa0357e. Route V only (`?preview=1&u02=1`, the release route);
route U and Scenes 0-5 keep every rule as it is.
Inputs read: AGENTS.md, D-043..D-053, docs/lesson/feedback/2026-12-11-director-teacher.md, UI_RULES (A-F, J.19, J.20, V),
ART_BIBLE V.4, V.11, V.12, src/core/control-bar.js, u02-layout.js, u02-room.js, ride.js, interactions.js (face buttons),
src/bio/pod.js, src/scenes/stage.js (calm panel and menu), src/ui/side-panel.js, text.js, the frames in
docs/research/evidence/T-009/{closer, zoom2, wallcu-route, ride2, lesson, approach}.
Nothing here is verified on a headset. Every number is COMPUTED or a DECISION proposal; the device checks of part 7
decide. Student-facing words appear only as existing SCRIPT rows (id given) or as `[TERM: ...]` placeholders that
lesson-designer writes and biomedical-content-expert approves.

Content (step names, objective, risk factors, the 5-question check) is lesson-designer's (docs/lesson/V4-TEACHER-PLAN.md,
written in parallel); this spec only gives them a place, a size and a look.

---

## 0. What the director saw, read from the frames

| Director (D-053) | What the frames show (T-009 evidence) | Cause |
|---|---|---|
| "The guide / menu UI looks odd; should look designed" | Greige cards (#D9D4CB) with small dark text float beside the body; the menu is three plain list rows with no title, no picture, no sense of where you are (T-006 157-menu); a bare square (the teacher mark) and three loose plates at the bottom | Panels were built for legibility rules only; no hierarchy, no progress, no colour language, one dull accent (#06434D) |
| "The buttons at the bottom always being there is odd; show them when needed" | «Цэс», «Тайван», «Алгасах» plus the teacher square sit under every view (closer W1, zoom2, wallcu-route) and are the brightest things in the lower view | UI-50 "always present" taken literally |
| "Capsule window bigger, or a 360-degree glass shell" | ride2 h-xr / fix-seat: a rounded porthole (yaw +-44, elevation -27.8..+25) with a thick rolled lip, a dark console hump below; at the headset's 88-98 degree field the lip and all four corners are in view: a keyhole | UI-149's frame (43 % of the default view) + the brow at +25 + the graphite console |
| "Feels very gloomy / boring" | Deep slate void (#1D2733, L* 15) everywhere at L0-L3; grey plinth; dimmed greige cards; no moment that says "well done"; the lesson starts in a dark room with a fit test and ends on a 103 warning | D-048 chose the darkest backdrop the glass body reads against; nothing warm, nothing celebratory |

---

## 1. Controls: one handle instead of the bar

### 1.1 Two forms considered

| Form | What a press on the handle does | Calm | Skip | Menu | Verdict |
|---|---|---|---|---|---|
| H1 Tray | Opens a small tray of three plates (Menu, Calm, Skip) at the bottom; a second press chooses | 2 presses on screen (1 with a thumb button) | 3 presses | 2 presses | Rejected: Calm on screen becomes 2 presses, against D-053 (2) "Calm one press (the handle) away"; the tray is the old bar with an extra step |
| **H2 Pause handle (RECOMMENDED)** | ENTERS THE CALM VIEW at once (glass, stillness, sound down: UI-20) and shows the PAUSE PANEL, which holds Continue, Skip, Restart, Settings and the progress of the 5 steps | **1 press** (and 1 thumb button, as now) | 3 presses (handle, Skip, Skip again), or 2 on the Skip chip when it is out (1.3) | 1 press (the pause panel IS the menu) | Kids know a pause button (video, games). It merges two calm states that already exist (the calm panel and the menu, UI-51 makes the menu a calm state). The world is still while a student decides what to do |

Cost of H2: a student who only wanted Skip sees the world go still for a moment (harmless, arguably good). Every handle
press counts as a calm-view use in the log (UI-88): log the cause (`handle`, `thumb`, `auto`) so the teacher can tell
curiosity presses from a student who felt unwell; presses shorter than 3 s are already counted apart.

### 1.2 The handle `UI_Handle` (one, always present)

Placement (inside `UI_Far`: 1.70 m in the room, 1.25 m in the pod; same degrees; fixed for every student, NOT mirrored
with the writing hand, so the teacher can say "the round button bottom left" to the whole class):

| Item | Yaw | Elevation | Size | Why |
|---|---|---|---|---|
| Handle disc (hit area) | centre -14 (-16.5..-11.5) | centre -21.5 (-19.25..-23.75) | 4.5 deg disc, hit square 5 x 5 | Where «Тайван» stood (-20..-7): the place students already learned. RU-11 exits >= 4 high. Legs at L0 reach abs(yaw) 6.0 at this row: 5.5 clear. Card / strip columns end at -18.25: 1.0 clear. Inside UI-43's target band (yaw <= 30, elevation >= -24) |
| Label plate «Тайван» (BAR.btn.2) | -26.5..-17 | -19.5..-23.5 | 9.5 x 4 deg, TITLE word (measured 182 mm at 1.25 m = 8.3 deg) | Shown on hover, during the teaching beats W0-W1 until the student has paused once, and from hint 3 on. Part of the handle's hit area while shown (no gap rule between them). Left of the disc, away from the legs |
| Badge (unchanged) | +33 | -27 | 3.5 | Stays; >= 7 deg from every control |
| Teacher square `UI_TeacherMark` | REMOVED from the view | - | - | Moves to the pause panel (1.4) |

Drawing: a disc in card fill with a 0.15-deg Accent Deep rim and the drawn PAUSE mark (two bars, 1.8 deg tall, Accent
Deep). No word on the disc. States (UI-80; each with a shape cue, geometry or uniform only, never a canvas redraw: UI-39):

| State | Look | Sound / haptic |
|---|---|---|
| Idle (quiet) | Disc #CFCAC1, rim and bars Accent Deep (3.8:1 to the disc: non-text >= 3:1) | - |
| Hover | Disc Lagoon Cyan, rim 0.2 deg, label plate shown | SND-UI-HOVER, 0.2 / 15 ms |
| Pressed | Rim 0.4 deg for 0.18 s | SND-CALM-IN, 0.4 / 60 ms (calm table) |
| Chosen (a calm state is on) | Disc Lagoon Cyan, thick rim 0.3, the bars swapped for a drawn PLAY triangle (second pre-built mesh): a press now continues (UI-21: the on-screen target leaves calm; thumb buttons never do) | SND-CALM-OUT on leaving |
| Teaching / hinted | Outline pulses at 0.5 Hz (<= 1 Hz, UI-84), label shown | hint sounds of UI-86 |
| Hidden | Only under a full fade (<= 1.1 s), as UI-50 | - |
| Dimmed | NEVER (the way to calm is never off) | - |

Calm stays a controller button too: it already is. Any face button (A, B, X, Y = gamepad 4 and 5, either hand) enters the
calm view on button-down (UI-21, built in src/core/interactions.js `FACE_BUTTONS`), and Space on the desktop. V4 keeps
this unchanged and TEACHES it: the W0 calm page shows the controller drawing with the thumb buttons in Lagoon Cyan AND
the handle pulsing, one line `[TERM: the round button or any thumb button pauses everything]`. Unverified on the device
until DC-UI-11 reports that 4 and 5 arrive (queued since 2026-12-03). Not used: grip, thumbstick, menu button (UI-21, E.1).

### 1.3 The Skip chip `UI_SkipChip` (appears only when needed)

| Item | Value |
|---|---|
| Place | yaw +7..+21.5, elevation -19.5..-23.5: exactly where «Алгасах» stood (old muscle memory "skip is bottom right"); legs 1.0 clear at L0; badge 11.5 clear |
| Look | Pill, card fill, Accent Deep rim 0.15, drawn skip icon (triangle + bar) and «Алгасах» (BAR.btn.3) at TITLE |
| Appears | (a) at HINT 3 of the page (UI-86: R + 30 s on a PRESS page, R + 45 s on a FIND page): hint 3 used to outline Skip on the bar, now it brings the chip out, with the hint-3 sound and the handle's label; (b) from the page's start on a page the lesson marks `skipOffer` (the W5 "what if" entry, where a student may choose not to watch the tear: UI-93); (c) never in a calm state, a glide or a ride's motion, the fit check (UI-95) or a page of the first minute (W0) |
| Leaves | At the next page or step change, by a 0.25 s opacity fade in place (UI-14); never on a timer |
| Press | UI-56 unchanged: first press ARMS (double outline + drawn armed mark; the card's hint line shows BAR.h1.1 «Алгасах уу? Дахин дараарай.»), second press 0.5-5 s later skips |
| Cost | Pre-drawn at boot (shares the old bar-label canvas, 1.3 of this part); shown by visibility: 0 uploads |

### 1.4 What happens on the pause panel (summary; layout in 2.3)

Continue (primary) | Skip (two presses on the same tile) | Restart this step (confirm at a different place, UI-51) |
Settings (page 2: ride as capsule, tap instead of hold, sound) | the 5-step progress. TEACHER PAGE: a 3 s hold on the
panel's pause disc (top left, 3 x 3 deg, unlabelled; progress ring after 0.5 s: UI-55's protection, now reachable only
from a calm state, so no square sits in every view). Spoken commands become:

| Teacher says | Presses |
|---|---|
| "Pause" / "make your window dark" | 1 (the handle or any thumb button) |
| "Continue" | 1 aimed press (Continue, or the handle in its chosen state) |
| "Skip" | 3 (handle, Skip, Skip again); 2 when the chip is out |
| "Restart the step" | 3 (handle, Restart, Yes) |
| Teacher page | handle + 3 s hold on the pause disc |

### 1.5 Rules and audits to change (xr writes UI_RULES J.21 when building; qa changes the audits)

AGENTS.md line "Every scene always shows Back to menu, Calm view and Skip step" is amended by D-053 for route V: ONE
handle always shows; Calm is one press; Menu and Skip are one press into the pause panel; the Skip chip comes out by
itself at hint 3. The main session edits AGENTS.md.

| Rule | Change (route V) |
|---|---|
| UI-50, UI-161 | The split bar is withdrawn; `UI_Handle` (1.2) is the one always-present control; `UI_SkipChip` (1.3) |
| UI-55 | Teacher mark: 3 s hold on the pause panel's pause disc; no mark in the running view |
| UI-20, UI-51 | Calm panel and menu are ONE pause panel (2.3); every UI-20 content requirement holds (pause mark, title, advice <= 2 lines, from the tear on V.calm.2, the 60 s line replaces line 2, Continue; the W5 «Зургаар» CALM.btn.1) |
| UI-52 | In a calm state the read-out column (strip and step plate) is hidden: the glass is opaque, there is no view whose scale must be stated; the monitor stays in its PAUSED drawing (UI-44) |
| UI-53 | Progress = the rail of the step plate (2.2) and the pause panel; zone F unused on route V |
| UI-86 | Hint 3 brings out the Skip chip and the handle's label instead of outlining the bar |
| UI-21 | Unchanged (handle = the on-screen calm control; thumb buttons enter only) |

| Audit (qa, src/dev/audit-run.js) | New threshold |
|---|---|
| `controls-always-present` -> route V form | Every frame outside a full fade: `UI_Handle` registered, effectively visible, raycastable from both emulated controllers and the mouse, inside yaw -16.5..-11.5 / elevation -19.25..-23.75, not covered from E, E - 0.10 and E + 0.15 (standing); the three old bar ids are NOT required on route V |
| `calm-reachable` | In every UI state (step, hold, glide, ride motion, world fade, armed chip) the handle press, face buttons 4 and 5 of both hands and Space each end in a calm state within 1 s; in every calm state the thumb buttons and Space change nothing; the handle (chosen) and Continue leave |
| `skip-reachable` (new) | Every step: Skip reachable in <= 3 presses (handle -> tile -> tile); the chip appears at the hint-3 time of the page within 0.5 s (UI-86 formula) or at page start on `skipOffer` pages, never earlier, never in a calm state, glide, ride motion, the fit check or W0; it leaves on the next page change; idle test of UI-77 still completes nothing |
| `u02-body-clear` | Checked meshes: `UI_Handle` (+ label when shown), `UI_SkipChip`, the step plate; the bar plates leave the list. No overlap with the body (L0 legs), heart box, targets, rings (L0-L2), section / close-up (L3, L3W), from E and E - 0.10 |
| `ui-static` | Handle, label and chip never move; appear and leave by opacity in place |
| `texture-uploads` | Handle, label, chip, success glow: 0 uploads when shown; pause panel redraws only under the complete calm glass; the step plate redraws only at a step change, never in a fade-start frame, <= 0.6 MiB |
| `no-disease-reward` (driver, new; bio 1.3 item 4) | No SND-V4-* cue, halo or Mint state starts in, or within 2 s after, a frame in which a disease event of the plan fires (age stop, tear, clot stretch, block, W6 select); the five rail nodes never take Mint or a check |
| `teacher-hold` (driver) | Pause disc held 1 s: nothing; 3 s: teacher page; no teacher target exists outside a calm state |
| `logo-badge` | Badge >= 7 deg from the chip and the handle |
| `text-fits`, `panel-style` | New layouts (2.2, 2.3) and the V4 palette (4.3) |

---

## 2. Menu and guide: what the student sees

### 2.1 The composition at a glance (right-handed student; everything mirrors with the hand except the handle and chip)

L0-L2 (the body and the heart):

```
 yaw  -32        -21      -11      0      +11        +21        +32
       +--------+                                          [logo]
       |  ECG   |  zone M (+6..-2.5)            +----------------------+  top +4
       +--------+                (body /        | | caption line one    |  READING CARD
 +---------------------+          heart)        | | caption line two    |  (control side)
 | (3) Step name       |  STEP PLATE            | |          ( Go  > )  |
 |     o-o-(3)-o-o     |  (read-out side,       +----------------------+
 |---------------------|   top -3.5)
 | [lens]5x [clock]... |  STRIP VALUES
 | note line           |
 +---------------------+  bottom >= -18.25
        [Тайван](II)                          (Алгасах >)   <- chip, hint 3 only
                  ^ handle -14 / -21.5                         [badge]
```

L3 / L3W (the section above, the UI band under it, top -4.25, bottom -18.25): the same two columns under the section;
the lever beside the card (J.20 ruling 11) and `Section_Heart` unchanged; the handle and chip at the same places.

L4 (the pod, UI at 1.25 m): the ride page at the full-panel place as now (it leaves the window while the world moves,
UI-162); the step plate is not shown in the pod (the ride is not one of the five steps); the handle as everywhere.

### 2.2 The guide: reading card and step plate

THE READING CARD (`UI_SideCard`, V-RC; geometry, page budgets and line breaking UNCHANGED, so no page re-fits; L3's
14.4-degree band stays the binding limit). What changes is the look only:

| Element | V4 | Was |
|---|---|---|
| Card | Warm white #E4E0D8 (L* 89), border #C2B9AA 0.1 deg, corner radius 1.2 deg, padding 1.0 | #D9D4CB, radius 0.9 |
| Accent bar | A 0.4-deg vertical bar along the card's INNER edge (the side toward the centre of view), inside the 1.0 padding: Accent Deep on story pages and on the takeaway pages of the disease steps, Lagoon Cyan on "do it" pages (a hold, an aim), Mint ONLY on learning-success and health pages: a correct prediction / check answer, the flow-returns takeaway (V6-03.fbr.3), the habit pages, the end card (4.5) | none |
| Text | Ink #1B2530 (11.8:1 on the card); new term weight 700 (UI-47); dim/hint text #3A4450 (7.5:1) with the drawn hint mark | #1D2730 / #363F48 |
| Primary button | PILL (radius = half the height, 4.5 deg high, >= 11 deg wide), Lagoon Cyan fill #5FCFE0, Accent Deep rim 0.15 deg, ink word at TITLE 700 (8.5:1), a drawn ">" arrow at its right end | dark teal block, light word |
| Secondary button | Pill, #EFECE5 fill, Accent Deep rim 0.15, ink word | raised greige |
| States | Hover: Accent Deep outline 0.2; pressed 0.4 for 0.18 s; dimmed: dashed outline + dim word (UI-80) | same rules, new colours |

THE STEP PLATE (new top part of the read-out column; the teacher's five steps shown as numbered steps, D-053 (1)):

```
 +----------------------------------------+   21 deg wide (V-RS columns: yaw 10.9..31.9, read-out side)
 |  ( 3 )   [step name, BODY 700]         |   badge disc 3.0 deg, digit at TITLE 700
 |          o---o---(3)---o---o           |   rail: 5 nodes 1.0 deg, gaps 0.7, current 1.4
 |----------------------------------------|   divider 0.1 deg, #C2B9AA
 |  [lens] 145x  [ruler] 1 m=7 mm  ...    |   strip row 1 (unchanged)
 |  note line(s)                          |   strip row 2 (unchanged)
 +----------------------------------------+
```

| Item | Number |
|---|---|
| Header height | 1.0 pad + 3.6 (badge 3.0 beside two rows: name 2.24 + 0.4 + rail 1.0) + 0.6 divider gap = 5.2 deg |
| Name budget | 15 deg block: about 14 characters at BODY 700 (a_l 0.62), ONE line planned, two allowed (+2.24) only at L0-L2. lesson-designer writes the five short names (e.g. the teacher's key terms); bio approves |
| Column fit | L3: top -4.25 + 5.2 + strip (values 1.82 + up to 3 note rows 5.46 + pads 1.8) = bottom -18.5: 0.25 over -18.25 with a 3-row note, so at L3 the note keeps <= 2 rows (bottom -16.7) or the header's name is one line (it is). L0-L2: top -3.5, bottom about -15.8 with a 2-row note |
| Badge states (drawn at the step-change redraw, which is a content change: UI-39 allows it) | NOT YET: card fill, Accent Deep rim, dim digit. CURRENT: Lagoon Cyan fill, ink digit. SEEN: Accent Deep fill with the digit in off-white (5.4:1). NO check mark and NO Mint on any of the five: they are steps of DISEASE (bio 2026-12-11 teacher-spec 1.3 item 4), and a green tick on "the clot formed" reads as a reward. The rail stays Accent Deep to the end |
| Outside the five steps (intro W0-W3, rescue W7, way out W8) | The badge shows a drawn chapter icon instead of a digit (body, capsule, stent, heart); the rail shows the progress reached so far; the name line names the chapter (lesson-designer) |
| A disease step ends (plaque grows, a stop of the age run, the tear, the clot) | NO reward: no chime, no halo, no Mint, no glow. The node simply changes to SEEN at the next page's redraw, silently. Input confirmations stay because they answer the student's own action, not the disease: the press tick and the hold's double pulse at a stretch's stop (UI-72), neutral in timbre (4.5) |

Why the step goes on the read-out side and not on top of the card: the card's L3 band (14.4 deg) is already full with
the W7 pages (13.0-13.8); a 5-deg header there would push every L3 page into overflow. The read-out column has room
(2.2 table), and it pairs "where am I and at what scale" (left) with "what do I do" (right).

### 2.3 The pause panel ("Цэс"): what a press on the handle opens

At the full-panel place, standard width, taller because the bar's row is free: yaw -21..+21 (42 deg), elevation
+11..-17 (28 deg), centre (0, -3) (RU-10: 0-15 below the eye). The read-out column and the card are hidden in calm
(1.5); the monitor (yaw 22.4-29.6) stays in its PAUSED drawing beside it. Same canvas pool as today's full panel
(1024 x 512 class; 1024 x 683 if 28 deg needs it at 23.3 texels per degree: render confirms; its upload happens only
under the opaque glass).

```
 +--------------------------------------------------------------------------+  +11
 |  (II)  Тайван горим                                                        |  header 3.4: pause disc 3.0 (teacher
 |                                                                            |   hold 3 s) + CALM.ttl.1 at TITLE
 |  Энд юу ч хөдлөхгүй. Тайван амьсгалаарай.                                  |  advice, 2 BODY lines (CALM.pan.1/1,
 |  Бэлэн болмогцоо үргэлжлүүлээрэй.                                         |   1/2; V.calm.2 from the tear; the 60 s
 |                                                                            |   line replaces line 2: UI-24)
 |  o---o---(3)---o---o    [TERM: now: step name]                             |  progress row 3.0: rail 14.6 + name
 |                                                                            |
 |  (            Үргэлжлүүлэх                                        >  )     |  PRIMARY pill 4.5, full width
 |                                                                            |
 |  +----------------+   +----------------+   +----------------+             |  three TILES 12.5 x 6.6 (card layout:
 |  |   [skip icon]  |   | [restart icon] |   |  [gear icon]   |             |   drawn icon 2.6 + BODY 700 label,
 |  |    Алгасах     |   |  [TERM: again] |   | [TERM: settings]|            |   <= 10 characters)
 |  +----------------+   +----------------+   +----------------+             |
 +--------------------------------------------------------------------------+  -17
                (>) handle, chosen state (press = continue)
```

Heights (deg): 1.0 + 3.4 + 0.6 + 4.48 + 0.8 + 3.0 + 1.0 + 4.5 + 1.0 + 6.6 + 1.0 = 27.4 of 28. Line budgets with the
40-deg text block: BODY 40 characters (CALM.pan.1/1 is 40: fits, as on today's calm panel); rail name 24 characters;
tile labels 10. Tiles are card-layout targets (a picture with a BODY label, C.2a budget 5), so their labels may be BODY;
the primary keeps its TITLE word.

| Tile | Press 1 | Press 2 |
|---|---|---|
| Skip «Алгасах» | Arms: armed mark on the tile, advice line 2 replaced by BAR.h1.1 | Within 0.5-5 s on the SAME tile: leave calm (glass ramps back) and skip (UI-56, UI-22) |
| Restart `[TERM: again]` (<= 8 characters; MENU.menu.2 is too long) | The primary row becomes «Тийм» (LA.btn.3, primary) and «Үгүй» (LA.btn.4); advice replaced by MENU.pan.1 «Энэ үзэгдэл эхнээсээ эхэлнэ.» (lesson rewords "scene" -> "step"); armed after 0.5 s (UI-51: a different place) | «Тийм»: restart the current step under the glass |
| Settings `[TERM: settings]` | Page 2 of the same panel | - |
| W5 only (from the tear on): «Зургаар» (CALM.btn.1) replaces the Restart tile | Leave calm into the diagram form (UI-24) | - |

Settings page (same panel, page 2): header (gear disc + `[TERM: settings]` at TITLE); three rows of 4.0 deg (list
layout, budget 12: name + a drawn 3-deg switch, <= 18 characters): «Капсулаар аялах» (V.menu.1) on/off, «Барихгүй
дарах» (MENU.menu.16) on/off, sound as a three-segment switch with drawn speaker icons (normal / soft / off: MENU.menu.11-13
as the spoken names in the teacher guide; the row name `[TERM: sound]`); then «Буцах» (NAV.btn.2, secondary) and
«Үргэлжлүүлэх» (primary). Height 25.7 of 28.

All targets inert 0.5 s after the panel appears (UI-61). Thumb buttons do nothing here (UI-21).

### 2.4 Start and end cards (friendlier bookends; layout only, words by lesson-designer and bio)

WELCOME (new first page of W0, on the side card, the body beating on its plinth beside it): BIG title `[TERM: lesson
title]` (<= 22 characters), one BODY line `[TERM: today: what narrows the heart's arteries, in 5 steps]`, the empty
5-node rail drawn large on the card (nodes 2.0 deg), primary pill `[TERM: start]`. Sound SND-V4-WELCOME. Then the fit
check (unchanged, UI-95) and the calm teaching page (1.2).

END (W8 final at L0, replaces the bare final caption): a Mint check disc 3.0 deg at the card's top-left, the lesson's
closing line (today S5-05.pan.1 line 1 + V7-02.fbr.2 with the 103 line: unchanged, they are bio-approved), optionally
three habit tiles (drawn icon + BODY label, 3-card budget 11 characters: the teacher's prevention habits, lesson and bio),
the rail shown as all SEEN (Accent Deep; the Mint check belongs to the end badge, i.e. to what was LEARNED, never to the
five disease nodes), primary «Дуусгах» (NAV.btn.4). Sound SND-V4-FINISH; the room key light rises 8 % over 2.0 s (4.4).

### 2.5 Typography limits (unchanged rules, listed for the builders)

- One bundled family: Inter 4.1, weights 500 and 700, the existing subsets in src/ui/fonts (UI-36). No new weight, no icon
  font, no glyph icons: every icon is a canvas path (lens, ruler, clock, cells exist; add pause, play, skip, restart,
  gear, check, eye, hand-hold, capsule, body, stent, speaker x 3, habits x 3) with strokes >= 0.15 deg (UI-80). Run
  tools/font-coverage.mjs on every new string row.
- Classes only BIG 3.0, TITLE 2.4, BODY 1.6, STRIP 1.4, SMALL 1.2 (UI-30); compact 1.4 only where UI-160 allows.
  Sentence case, no all-caps (RU-04). BODY lines 1.4 em, TITLE 1.3 em. Light-theme text >= 7:1, dimmed >= 4.5:1,
  marks >= 3:1 (RU-05, UI-32). Opaque under text (alpha-tested corners only). Nothing animated inside text.
- Card budgets unchanged (UI-160, J.20 ruling 11). New budgets: step name 14 (one line); pause advice 40 a line; rail name
  24; tile label 10; welcome BIG 22; settings row 18.

---

## 3. The capsule: from porthole to panorama

### 3.1 Options

Measured eye field of the 3S (UI_RULES Definitions, run M1): horizontal about -43..+45, vertical +48..-50 per eye.
Frame share = opaque pod parts in that field (flat approximation, COMPUTED). Ride profile unchanged in every option
(sim: v 0.589 m/s, d 3.5 m, v / d 0.168 /s, 3 s smoothstep ramps, rides 30 / 18 s).

| Option | Shape | Frame in the default view | What changes for the eye | Vection (COMPUTED, floor-only near-wall lane) |
|---|---|---|---|---|
| Now | Membrane, window yaw +-44, elevation -27.8..+25, rounded corners 12 deg, thick lip, graphite console hump | about 43 % (RC-04 >= 25) | A porthole: lip and four corners in view | Floor flow at the window's side edge <= 4.6 deg/s |
| A Wide window | Same membrane; window yaw +-62, top +36, bottom -27.8, corners 8 deg, thin lip | about 34 % (sill 22.7 + brow 12.2) | No side frame in the default view; the top 11 deg taller | Same as B in the default view |
| **B Panorama pod (RECOMMENDED)** | NO side membrane: glass all round between a level SILL RING at -27.8 (360 deg) and a BROW at +38 (the dimple, raised from +25); five slim struts (4 cm, about 2 deg at 1.0 m) at yaw +-55, +-125 and 180 join sill and brow; no glass surface is drawn | about 33 % (sill 22.7 + brow 10.2; struts outside the default view) | Full-width, tall view (66 deg high, was 53); turning the head shows glass and struts all round: "a 360-degree glass shell" with a still near frame (D-047, D-053 (3)) | Visible floor flow anywhere above the sill <= (v / d) sin 27.8 = 4.5 deg/s abeam (the sill hides the faster near floor below -27.8): no higher than now at the window edge. Neighbours <= v / d = 9.6 deg/s (UI-148), now visible overhead and abeam. Moving AREA grows (the +25..+38 band and the sides on a head turn): the risk to test |
| C Full bubble | Glass also below the seat | under 15 % | Legs over moving blood | REJECTED: the near floor below is the strongest optic flow (V.1), RC-04's lower edge fails, and a child hanging over a flowing floor may feel fear of falling |

Comfort reasoning for B: a rest frame reduced sickness and "its density and opacity made no difference" (CL-71, adults),
so a thin but complete frame (sill + struts + brow) keeps the main benefit; the field restriction benefit (CL-70) is kept
where it matters, below the eye line, by the opaque sill; the level sill all round is a world-fixed horizon-like line
(R4 Q2 item 2); RC-04 holds at about 33 %; the UI and the handle stay at 1.25 m in front of everything (struts at
abs(yaw) 55 lie outside every zone, the brow above the full panel's +11, the sill below the handle's -23.75: 4 deg).

What the student sees in the ride (B): the warm lit plasma glow ahead fading into haze; the pale, flow-aligned lining
sliding slowly back below the horizon down to the sill; red cells as large as the pod floating alongside and now ABOVE
(through the raised brow); platelets as pale lenses; at the far left and right edges two slim struts; the sill ring in
the cell's own colours round the lap; the handle bottom left; the ride page at the full-panel place before and after
the motion. Turning the head: glass, struts and slowly drifting neighbours all round, the lining receding behind
(contracting flow, the gentler direction: CL-08).

### 3.2 The look of B (cell-lookdev-artist builds; xr owns every angle)

- The pod stays a red cell (ART_BIBLE V.4.2, honesty X-38): the sill ring is the cell's thick RIM seen from inside (RBC
  Thick #D4805A shading to RBC Thin #F0D8C5 on its rolled top lip), the brow is the sagging DIMPLE (RBC Thin), so the
  student sits "in the dish of a red cell under a glass canopy". The art's withdrawn first proposal (the capsule in the
  upper dish of a cell, its rim as a gunwale, V.4.1) is close to this.
- Struts and the brow's lower lip: matte "Capsule Pearl" #E6DED6, a soft highlight on the edge, never emissive, never
  animated, never cyan (UI only).
- The graphite console hump goes: the sill is level (constant elevation -27.8 all round), flat-topped, 0.10-0.12 m deep.
- No glass surface (a 70 % blended layer over the whole view is what R3 recommendation 9 forbids). If the owner wants a
  "glass" cue after the first look: two small, faint highlight streaks on the brow lip only (render rules).
- Calm view in the pod: the calm glass mixes the WORLD to Dusk Calm (4.3); the pod parts are rest-frame (fog off) and
  stay; nothing slides across the view (UI-13).

### 3.3 Render cost notes (quest-render-engineer decides)

| Item | Now | B |
|---|---|---|
| Pod draws | 3 (`Pod_Membrane`, `Pod_Lip`, `Pod_RimLine`) + console + lamp | <= 3 (sill ring + struts + brow merged where the program key allows; lip) |
| Programs | pod stock key | same key, 0 new |
| Texture | 128 x 256 map, 0.17 MiB | same map |
| Triangles | membrane with the window cut | fewer (no side membrane) |
| Fill | membrane hid about 43 % of the view (opaque, early depth saved world fragments) | about 33 % hidden: about +10 % of the view now shades the ride sky (cheap), the lining and cells (A2C): MEASURE `perf.sh` at the L4 cruise and the true-density press, against B.2 at 90 Hz |
| Per frame | 0 uploads, 0 allocations | unchanged |

Gate: B ships only after DC-UI-30 gets row G (7.1) and render passes the L4 states. Fallback order: A, then today's pod.

---

## 4. Mood: lighter, warmer, friendlier (tissue colours untouched)

### 4.1 What may change and what may not

MAY change: backdrop, fog and fade colours, floor pool, plinth, floor disc, room lights' colour and level, UI palette,
the pod's non-cell parts, sounds of success. MAY NOT change: every tissue, cell and blood colour of ART_BIBLE (D.1 cell
palette, plaque and core yellows, lining, media, adventitia, F-010 vein rows, the ride's plasma); the scientific look of
the section; anything red, yellow, plum or cyan in the room (ART_BIBLE V.11.1 "wrong if"). UI colours never use red,
yellow/orange or plum (those carry meaning in the tissue).

### 4.2 Backdrop: "Dusk Blue" replaces Deep Slate (D-048)

The glass body's light rim (L* about 60) needs a darker ground; WCAG 1.4.11's 3:1 for graphics is the floor used here.

| Option (dev `bg=`) | Clear + fog L0-L3 | L* | Glass rim ratio (rim L* 60, COMPUTED) | Mood |
|---|---|---|---|---|
| slate (now, D-048) | #1D2733 | 15 | 4.8:1 | night, cold, "gloomy" |
| **dusk (RECOMMENDED)** | #2A3B4E | 24 | 3.6:1 | evening blue, clearly lighter, still calm |
| mist | #3A4E61 | 32 | 2.6:1 at rim L* 60; 3.7:1 only if art lifts the rim to about L* 70 (D-044 alphas up) | brighter; needs a glass re-tune and a new F-1 check |

Values for "dusk" (render: src/render/environment.js; xr: src/core/u02-room.js; art: the glass check):

| Where | Value | Was |
|---|---|---|
| Clear and fog colour, L0-L3 (`ENVIRONMENTS` bright levels) | #2A3B4E | #1D2733 |
| Room Mist (fade colour among L0-L3) | the measured mean of the dusk views, about #2F4053 (render measures) | #222C38 |
| Glass Calm -> "Dusk Calm" (calm glass; bright <-> ride fade) | #313E4C, the same brightness as Room Mist so no fade pumps (V.11.1 rule) | #2C2A2E |
| Floor pool `FLOOR_POOL` (r 3.2 m, inner 35 %) | inner #3E5267 -> rim #2A3B4E | #313D4B -> #1D2733 |
| Plinth | #6E7B89 | #5C6773 |
| Student floor disc `Cockpit_Floor` | #4B5A6B | graphite |
| Optional, second step: `Room_Sky` gradient (one far sphere, the ride sky's program, +1 draw) | horizon band -10..+20 = fog colour; zenith #3A5068; Michelson <= 0.15 inside the body band V-Bd (UI-156) | none |

`Room_Sky` needs the far tree at L1 / L2 to fade into the sky's colour in its direction (the ride's `bioRideHaze`
method), otherwise far vessels above +20 would end as dark ghosts: art + render, after the flat "dusk" has been seen.

### 4.3 UI palette "V4 Lagoon" (light theme; xr builds in src/ui/text.js PALETTES.light, panel.js, target-plate.js)

Contrast by the WCAG formula (COMPUTED); card = #E4E0D8 (Y 0.748).

| Name | Hex | Used for | Contrast |
|---|---|---|---|
| Card | #E4E0D8 | reading card, step plate, pause panel, chip, label plate | 8.7:1 against dusk (figure) |
| Raised | #EFECE5 | secondary buttons, tiles (brightest channel 239 <= 240) | - |
| Border | #C2B9AA | 0.1-deg card border, dividers | - |
| Ink | #1B2530 | all text and words on buttons | 11.8:1 on card; 8.5:1 on Lagoon; 7.4:1 on Mint |
| Dim ink | #3A4450 | hint line, dimmed words | 7.5:1 on card |
| Accent Deep | #0E6E7A | icons, rims, outlines, focus rings, accent bar, "seen" nodes, handle bars | 4.5:1 on card (marks only, NEVER text) |
| Lagoon Cyan | #5FCFE0 | primary pill fill, the current step, handle hover and chosen state (the project's interface hue, ART_BIBLE: cyan = UI) | fill needs its Accent Deep rim (1.4:1 to the card) |
| Mint | #57C79B (rim Mint Deep #1F7A5C, 4.0:1 on card) | ONLY learning, rescue and health (4.5): a correct answer and its halo, the flow-returns takeaway, habit pages, the end badge; never a disease step or a progress node | ink on it 7.4:1 |
| Well | #232B34 | pictures made for dark panels (UI-167) | unchanged |
| Monitor | dark screen, cyan trace | unchanged (UI-157) | - |

Greyscale check (UI-33): every state also changes a shape (rim weight, drawn mark, filled vs outlined node).

### 4.4 Room lighting (art values; render owns the lights; src/bio/lighting.js `room` preset)

| Light | Value | Was | Purpose |
|---|---|---|---|
| Key ("Warm Day") | #FFEEDB, +10 % | #FFF6EA | warmer front light on the glass body, the heart and the section |
| Hemisphere sky | #DCE6F0 | #E8E6E1 | cool fill from above (evening sky) |
| Hemisphere ground | #8F8273 | #8C857B | warm floor bounce |
| End-of-lesson lift | key +8 % over a 2.0 s ramp at the END card, back under the next fade | - | "sunrise" close (UI-84: ramp, < 10 % mean luminance a frame) |

Science guard: the section (L3, L3W) and the in-body heart are lit by this preset. Art re-renders the reference frames of
ART_BIBLE V.12 / V.13 and checks dE2000 <= 3 for lining, media, adventitia, fat, plaque core and cap, clot, blood; if any
exceeds it, L3 keeps today's key (one switch in the covered frame). Bio confirms (no tissue looks "healthier" or
"sicker" by light).

### 4.5 Positive feedback: for learning, the rescue and health, NEVER for disease

Binding rule (biomedical-content-expert, docs/reviews/bio-2026-12-11-teacher-spec.md 1.3 item 4, relayed by the
coordinator 2026-12-11): no reward sound, chime, celebratory glow, Mint colour or rising score for a step of DISEASE: the
lining damaged, cholesterol entering the wall, white cells gathering, the plaque growing, the channel narrowing, the
tear, the clot, the blockage, the starving heart muscle. The student builds a MODEL of what happens in many people over
decades, not an achievement. The director's "positive" feedback goes to three kinds of moment only:
(1) LEARNING: a correct prediction or knowledge-check answer (if the lesson puts any in the headset; UI-83's "no right /
wrong at commit" still holds for predictions, so the cue comes at the later comparison, not at the press); a step's
explanation read and confirmed by the student's own press on its last page (a quiet "understood" tone, never in the
same moment as the disease event on screen);
(2) THE RESCUE: the flow returning after the stent (modest: bio E-5 "not always this successful");
(3) HEALTH: the habit cards / prevention page, and the end of the lesson.
Mood therefore comes from the light, the palette, the bookends and these moments, not from rewarding the story's steps.

| Moment | Kind | Seen | Heard (sound-designer; procedural, quiet, ducked under the voice, attack >= 20 ms) | Felt |
|---|---|---|---|---|
| Lesson start (after the opening fade) | bookend | Welcome card, empty rail, the lit room | SND-V4-WELCOME: soft two-chord pad swell, 1.5 s | - |
| A target pressed in the world (heart, LAD, ring, the starving area) | input | Its locator ring shows the pressed state in Lagoon Cyan for 0.6 s (UI hue, not Mint), then the fade | SND-UI-PRESS (as now) | press pulse |
| A hold stretch reaches its stop (age, clot, wire, balloon, stent) | input | The lever's progress bar settles; nothing else | the existing neutral stop tick only; no chime, no rising pitch over the stretches | double pulse (UI-72: "hold complete" is input confirmation) |
| A disease step ends (any of the five; the tear; the block; W6) | disease | Node -> SEEN silently at the next redraw (2.2); no halo, no Mint | NOTHING added (the story's own sounds stay as SOUND_LIST has them: crack cue, occlusion, heartbeat) | nothing added |
| A step's explanation confirmed (the student's press on the last page of a step, after the disease event is over) | learning | The pressed button's state; the next page | SND-V4-NOTED: one soft, neutral single note, the same for every step (not a major-key rise, not a fanfare); lesson-designer marks which pages carry it; bio confirms per page | press pulse only |
| A correct prediction / check answer (only where the lesson has one in the headset) | learning | At the comparison: a Mint rim on the chosen answer + a halo (pre-drawn Mint ring, 0 -> 0.6 in 0.3 s, hold 0.2, -> 0 in 0.6 s, <= 4 x 4 deg) | SND-V4-RIGHT: two soft rising notes, 0.5 s | double pulse |
| Flow returns after the stent (W7) | rescue | Cells stream back, the monitor's flow bar rises, the card's bar turns Mint on V6-03.fbr.3 | SND-V4-RELIEF: a warm, low chord bloom under the flow returning, 2 s, modest | - |
| Habit cards / prevention page | health | Mint accent bar, habit icons | SND-V4-RIGHT on each habit the student chooses (if the page asks for a choice) | press pulse |
| Lesson end | bookend | END card: Mint check disc on the END badge (what was learned), the rail all SEEN in Accent Deep (never Mint), key light lift | SND-V4-FINISH: three rising soft notes + pad, 2.5 s (replaces SND-S5-FINISH on route V) | double pulse |

UI-81 ("success is quiet; no score, no stars, no flash, nothing moving across the view") stays; it gets ONE amendment:
a soft Mint halo is allowed on a correct prediction / check answer and on a chosen habit card (ramps >= 0.25 s,
<= 4 x 4 deg, once per event), never on a progress node or anything that shows disease. No confetti, stars, scores,
timers or ranking. qa adds a driver assertion `no-disease-reward`: no SND-V4-* cue, halo or Mint state starts in a frame
in which (or within 2 s after) a disease event of the plan fires (age stop, tear, clot stretch, block, W6 select).

---

## 5. Build list (by owner; one writer per file; the main session serialises)

Wave 0 (now, docs, parallel): this spec; lesson-designer docs/lesson/V4-TEACHER-PLAN.md (step mapping, step and chapter
names, welcome / end lines, `[TERM]` rows of this spec); bio reviews the teacher content AND the `[TERM]` rows; the main
session records the choices as decisions (defaults: H2, B, "dusk", "Lagoon").

| Order | Owner | Files | Work | Done when |
|---|---|---|---|---|
| 1 | xr | src/core/u02-layout.js (HANDLE, SKIP_CHIP, PAUSE_PANEL, STEP_PLATE; BODY_UI.bar removed), src/core/control-bar.js or a new src/core/handle.js, src/core/u02-room.js (floor pool, plinth, floor disc colours), docs/agent/UI_RULES.md J.21 + V rows | Handle (states, label, teaching pulse), Skip chip (hint 3, `skipOffer`), teacher hold moved, the split bar gone on route V | `controls-always-present` (route V form), `calm-reachable`, `skip-reachable` green in the driver, both hands and mouse |
| 2 | xr with lesson-designer (src/scenes and src/ui are lesson's for logic: main session arbitrates) | src/scenes/stage.js (pause panel = calm + menu, settings page, strip hidden in calm, rail state), src/ui/read-layouts.js (pause layout, tiles), src/ui/side-panel.js (step header, accent bar), src/ui/text.js + panel.js + src/core/target-plate.js (V4 Lagoon palette, pills), src/ui/layouts.js drawIcon (new icons) | The guide and menu of part 2 | `text-fits`, `panel-style`, `u02-body-clear`, `texture-uploads` green; captions of every page in desktop and emulated XR |
| 3 | lesson-designer | src/lesson/strings-u02.js, plan-u02.js, docs/content/SCRIPT.md rows (after bio) | Step and chapter names, `skipOffer`, welcome and end pages, settings words; TEACHER_GUIDE spoken-command table (1.4) | bio sign-off on every row |
| 4 | art | src/bio/pod.js (panorama pod B), src/bio/lighting.js (room preset), docs/art/ART_BIBLE.md new V.14 (palette, pod B, mood) | Pod look, lights, glass rim check on dusk, tissue dE check | evidence sheets docs/research/evidence/T-010/{pod, mood}/ before / after |
| 4' | xr | src/core/cockpit.js / ride.js zone numbers (window box -> panorama: sill -27.8, brow +38, struts), UI_RULES UI-149 | Zones for B; `ride-rig`, `view-coverage` (RC-04 >= 25 %) | audits green |
| 5 | render | src/render/environment.js (dusk clear / fog, Room Mist, Dusk Calm), optional `Room_Sky`, docs/agent/PERF_BUDGET.md rows | Colours; cost review of pod B (L4 fill), the halo (blended?), the taller pause canvas | perf.sh --prod green; L4 states inside B.2 |
| 6 | sound | src/audio/u02-sound.js (+ docs/audio list) | SND-V4-WELCOME, -NOTED, -RIGHT, -RELIEF, -FINISH; levels under the voice (D-050); no cue on any disease event (4.5) | driver: every cue has its visual twin (UI-73); `no-disease-reward` green |
| 7 | qa | src/dev/audit-run.js, audit.js, captures docs/research/evidence/T-010/v4/ | The audits of 1.5; full route V runs (main, short, demo), both hands, mouse | `[AUDIT]` all green; captures looked at |
| 8 | bio, render (review) | docs/reviews/ | Tissue colours under the new light; cost | sign-offs |
| 9 | main session | 8082 headset server, DEVICE_CHECKS.md rows of part 7 | Owner's headset look | results recorded |

Byte budget (PERF_BUDGET E.1.0, LEDGER 2026-12-11 GLSL): route V student JS 493,021 of 505,000 B gzip, 11,979 B left
(before the uncommitted D-049 follow-ups, which render must re-measure). The teacher content of D-053 also needs bytes.
So V4's UI, pod, palette and sound get AT MOST 5,000 B gzip together, net, measured with `bash tools/perf.sh --prod`:
- reuse, never duplicate: the pause panel is the existing full-panel layout family; tiles are the card layout; the step
  header is drawn by the side strip's drawer; the handle and chip are target plates; the chip and label are drawn into the
  old 1280 x 128 bar-label canvas (no new canvas);
- delete what V4 replaces on route V: the split bar (BODY_UI.bar, BAR_METRICS_CALM), the menu-only and calm-only route V
  paths, the pod's window cut and console hump code;
- no second code path for "old look / new look" (git holds the old one); no new font file, no image file, no audio file.

Textures and uploads (UI-38, UI-39, E.5 rule 7: <= 2 MiB per upload while cells move):
- New resident textures about 0.05 MiB (a 64 x 64 halo, if not procedural). Handle, label, chip, icons: drawn once at boot.
- Pause panel: one full-panel canvas redraw per open and per page, ONLY under the complete calm glass (no cells moving).
- Step plate: the side strip canvas grows by about 130 rows (5.2 deg at 24.4 texels per degree; 512 x (current + 130));
  redrawn only at a step change, never in a fade-start frame, <= 0.6 MiB a redraw.
- Node states and halos are drawn at the step redraw or are geometry / uniforms: 0 uploads for hover, press, glow.

---

## 6. Decisions to record (main session; defaults per the owner's standing rule)

1. Controls form H2: the pause handle (calm + menu in one panel), Skip chip at hint 3 and on `skipOffer` pages, teacher
   page by a 3 s hold on the pause disc. Amends AGENTS.md "always shows" and UI-50 / UI-55 / UI-161 for route V.
2. Capsule B: panorama pod (sill ring -27.8, brow +38, five struts, no glass surface); fallback A, then today's pod.
   Rides stay gated (DC-UI-30 with row G).
3. Backdrop "dusk" #2A3B4E (replaces D-048's slate); "mist" stays a dev option `bg=mist` for the owner.
4. UI palette "V4 Lagoon"; UI-81 halo amendment limited to learning / health moments; no reward for disease steps (bio).
5. Step plate on the read-out column (the teacher's five steps as numbered steps).

---

## 7. Device checks to queue (proposed ids; the main session copies them into DEVICE_CHECKS.md)

All pending, all unverified. `https://<IP>:8081/?preview=1&u02=1` (or 8082 frozen worktree), seated on a classroom
chair, eye about 1.10 and 1.35 m, recentre once seated, each hand once and the mouse on the desktop.

| Id | Who | What to do | Look for | Pass / fail |
|---|---|---|---|---|
| DC-UI-52 The handle | Owner, then 3 students who have NOT been told about it | Play W0-W2. Then the helper says: "pause", "continue", "skip this step", "start this step again", each without pointing | Found within 3 s; pause entered with the handle AND with a thumb button; the chip noticed when it comes out at hint 3; any press landing beside the handle; is the bottom of the view now "calm" | PASS: every command done without help, first try, both hands; nobody presses the badge. FAIL: label always shown (not only on hover) |
| DC-UI-53 The pause panel | Same | Open it at W1, W4 (mid-hold) and W5 (after the tear); read it aloud; change "ride as capsule" and back; restart a step; open the teacher page by the 3 s hold (owner only) | Reads at once; the rail and the step name understood ("where am I in the lesson"); the tiles taken for buttons; no accidental restart / skip | PASS: all read without squinting; no slip; students can say which step they are on |
| DC-UI-54 Step plate and guide card | Owner, then 2 students | At each of the 5 steps read the plate and the card; at a step's end watch the node change | Plate legible beside the strip; the five numbers read as "five steps"; nothing at a step's end feels like a prize; cards look "designed" (ask: 1-5 old vs new screenshots after the run) | PASS: legible, understood, no student calls a disease step "won" or "good"; mark >= 4 |
| DC-UI-55 Panorama pod (ADULTS FIRST; extends DC-UI-30 with row G) | Owner + 2 adults, then (only after a recorded pass) 4 students | Row G: ride C's profile (v / d 0.168-0.20, 3 s ramps) in pod B; then C in today's pod; FMS after each. In the cruise of G: look left, right, up and back for 3 s each | FMS; "pulled" feeling on head turns; fear of falling or "too open"; overhead cells too close; the struts and sill seen as "still" | PASS: G no worse than C for every adult (FMS <= 1), no fear, no lurch on head turns. FAIL: option A; then today's pod |
| DC-UI-56 Mood: dusk backdrop and lights | Owner, then students; 10 minutes | A / B: `bg=slate` then the default dusk, 2 minutes each at L0 and L3; rate "gloomy 1 - cheerful 5"; FMS and eye comfort at 0, 5, 10 minutes | Glass body still stands out (rim, veins); card glare; the section's colours unchanged to the eye; tired eyes | PASS: dusk rated more cheerful by most, body clearly visible, no glare or eye complaint. FAIL on the body: slate back, keep the lighter UI |
| DC-UI-57 Feedback sounds and the bookends | Students | Play the whole route; afterwards: "which sounds do you remember? did any sound feel wrong at that moment?"; "how did the start and the end feel?" | No sound or light felt happy at the plaque, the tear or the clot; the relief chord fits the stent (not a victory); the "right answer" and habit sounds felt encouraging; no cue startling; the end felt friendly | PASS: nothing felt wrong or startling; start and end called friendly. FAIL: drop that cue |

---

## 8. Risks and open points

- Handle discoverability: a single unlabelled disc may be missed by a first-time user; the label shows in W0-W1, on hover
  and from hint 3. If DC-UI-52 fails, the label stays always visible (still one control, 14.5 x 4 deg).
- Rest frame during the approach glide (L0-L2): the bar's 48-degree row was part of the still UI frame of D-047 (4). The
  card, the read-out column, the handle and the floor disc remain; re-run DC-UI-44 / DC-076 with V4.
- Calm-use counts rise (curiosity presses): log the cause (1.1).
- Pod B shows more moving area on head turns; it is gated behind the adult row G.
- "dusk" lowers the glass rim contrast from 4.8:1 to 3.6:1: qa's F-1 / body-visibility capture and DC-UI-56 judge it.
- The 28-degree pause panel and its canvas size are COMPUTED; xr measures with the font and adjusts within the 42 x 28
  box.
- Every `[TERM]` row and the step names are student text: no build ships them before bio's review and the biology
  teacher's read (D-025 item 6).
