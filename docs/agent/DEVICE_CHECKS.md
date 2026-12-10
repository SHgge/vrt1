# DEVICE CHECKS (queue for the owner's Quest 3S)

Desktop and headless checks cannot measure real frame time, stereo depth and scale, comfort, text legibility, haptics or grab
feel. Agents append a row here when a change needs the headset; the owner runs it and fills in `Result` (or just tells the agent).
One row per check, concrete and short - the owner is wearing a headset. Never delete rows; when a result arrives, copy it into
the task file. Everything in this table is UNVERIFIED until it has a result.

## How to open the dev build on the headset

1. On the Mac: `bash tools/dev.sh start`. It prints the address for the headset, for example `https://192.168.2.15:8081/`
   (`bash tools/dev.sh status` prints it again).
2. Put the Quest on the SAME Wi-Fi network as the Mac.
3. In the Quest Browser open that address - it must start with `https`.
4. Accept the certificate warning (Advanced -> Proceed); the certificate is self-signed.
5. Sit down. Tap the button at the bottom of the page: "ВИРТУАЛ ОРЧИНД ОРОХ" (it reads "ГАРАХ" while the session runs).
6. With `?fps=1` at the end of the address, a three-line read-out sits at the bottom centre of the view, below the panel:
   `FPS 90 | avg 11.1 | max 13.4 ms`, `rate 90 of 72/80/90/120` and `eye 1680x1760 | layer 3360x1760`
   (`eye` = what is rendered for one eye, `layer` = the whole XR layer; the numbers here are only an example).
7. The dev server does not reload the page by itself (live reload is off, so an agent saving a file cannot end your VR
   session). To get a newer build, reload the page in the Quest Browser.
8. For checks with sound (DC-004) turn the headset volume up first.

## Queue

Result values: `pending` | `pass` | `fail` | free text with numbers. IDs are `DC-001`, `DC-002`, ... in order of creation.

| ID | URL / setup | What to do | What to look for | Report back | Result |
|---|---|---|---|---|---|
| DC-001 | `https://<IP>:8081/` seated | Open the page, tap "ВИРТУАЛ ОРЧИНД ОРОХ". | Does the session start? Do you sit inside a grey frame with a console in front and a panel "Судасны дотор / ЭХЛЭХ"? Does the floor disc sit on the real floor? | yes/no each | pending |
| DC-002 | `https://<IP>:8081/?fps=1` seated | Enter VR, look straight ahead for 10 s, then turn your head left and right. | The three lines at the bottom centre. Are all three complete (nothing cut off at the sides)? | All three lines exactly as shown (FPS, avg, max; rate, supported rates; eye size, layer size) | pending |
| DC-003 | `https://<IP>:8081/` | Look at both hands. | Do you see the two Quest controllers as 3D models, each with a thin light-blue ray? (If Wi-Fi internet is off, even better - they must still appear.) | yes/no; models or only rays | pending |
| DC-004 | `https://<IP>:8081/` | Point the LEFT ray at "ЭХЛЭХ" and pull the trigger. Reload the page, enter VR again, do it with the RIGHT hand. | Button lights up under the ray of each hand; text changes to "Бэлэн боллоо"; a short click sound; a short vibration in the hand that pressed. | yes/no for light-up, sound, vibration - per hand | pending |
| DC-005 | `https://<IP>:8081/` seated, then slouch as low as a small student | Read the panel. | Are the title, the small line under it and the button label sharp and easy to read? Are Ө and Ү drawn correctly (no boxes)? Is anything hidden by the console? | readable / only when leaning in / not; boxes yes/no | pending |
| DC-006 | `https://<IP>:8081/` seated, 2 minutes | Look around inside the frame, lean a little, turn in the chair. | Does the frame stay perfectly still in the room? Any discomfort? Does the frame feel too close, too far, too tall? | notes | pending |
| DC-007 | `https://<IP>:8081/` | In VR press the Meta button, leave the app's VR view, then tap "ВИРТУАЛ ОРЧИНД ОРОХ" again. | Does the second session start? Do both rays and the button light-up still work? On the flat page in between: is the picture stretched, is the button stuck lit, do you see the launch panel (expected) or the place you last looked at? | yes/no each | pending |
| DC-008 | same | In VR press the Meta button once (menu over the scene), wait 5 s, close the menu. | Do the rays and controllers come back at once? Anything stuck? | yes/no, notes | pending |
| DC-009 | same | Put both controllers on the desk for 30 s, pick them up. Then put them down and hold your bare hands up. | Do the models and rays return after pick-up? With bare hands: what appears (nothing, a hand, a grey controller), can a pinch press the button, any stutter? | what you saw | pending |
| DC-010 | same | Point one ray at the middle of the panel and look at where the blue line meets it. | Does the line stop at the panel (expected since the T-001 QA fix)? Any double image or eye strain where it meets the text? Is it easy to tell what you point at? | notes | pending |
| DC-011 | `https://<IP>:8081/?fps=1` | Sweep one ray on and off the "ЭХЛЭХ" button ten times. | Does `max` jump when the button lights up or goes dark? | the highest `max` value seen | pending |
| DC-012 | `https://<IP>:8081/` | Stand up, look at the panel and the floor disc, sit down again. | Is the panel still comfortable to read standing? Does the disc stay on the floor? | notes | pending |
| DC-013 | same | Load the page, switch the Mac's Wi-Fi off, then tap "ВИРТУАЛ ОРЧИНД ОРОХ". | Rays must appear; do the controller models appear? (Expected: no - they are fetched after the session starts; backlog H-12.) | models yes/no | pending |
| DC-014 | `https://<IP>:8081/?xrinfo=1`, controllers in hand, seated. (the T-003 step 2 fixes are in) | Accept the certificate warning. Before entering VR the page must say `Mac link OK`. Tap "ВИРТУАЛ ОРЧИНД ОРОХ". Keep the headset on and look straight ahead for about 20 s. | The second line of the dark panel: green `report 2 of 2 saved: hh:mm:ss UTC`, or red `report ... NOT saved: ...`. The first line must read `XR INFO - HEADSET`. | Only if red: that one line, word for word. Otherwise nothing - the Mac has the numbers (`bash tools/device-report.sh --device`; its first line must say `DEVICE` and the sender must be the headset's address). | PASS 2026-12-03 15:29 (owner: "tested successfully"; report 2 of 2 received from the headset, first line DEVICE). Numbers: results log below |
| DC-015 | same session as DC-014 | Read the panel top to bottom once. | Can you read the first letters of every line at the left edge without strain? Is any line cut off at the right? Does the picture ever freeze? | yes / no each | pending (not reported; the report itself says panel text 1.5 degrees, 18 rows, fits) |
| DC-016 | `https://<IP>:8081/?fps=1` | Enter VR, stay 45 s looking ahead. (Optional: 5 minutes.) | Nothing to read: reports go to the Mac by themselves (`bash tools/device-report.sh --kind fps`). | "done" | DONE 2026-12-03 15:31-15:33: six fps reports over 160 s received from the headset. Numbers: results log below |
| DC-017 | OVR Metrics Tool overlay on (optional: needs the tool installed), `https://<IP>:8081/?xrinfo=1` in VR | Read the overlay. | "Eye buffer width / height". | the two numbers | pending |

| DC-018 | `https://<IP>:8081/?dev=sweep`, seated, not charging, not casting (= PERF_BUDGET run M4, part 1) | Enter VR. Look straight ahead; when the panel shows the arrow, look down at the floor mark until it says go on. About 4 minutes; the panel says when you can take the headset off. | Does the panel end with `DONE` and `report ... saved`? Did the picture ever freeze or stutter badly? | Only if it did not end with DONE: the last line. Otherwise nothing - the Mac has the numbers (`bash tools/device-report.sh --kind sweep`). | DONE 2026-12-03 16:22-16:27 (13 of 13 stages, complete). Results log below |
| DC-019 | `https://<IP>:8081/?dev=sweep&run=2`, right after DC-018 (= M4, part 2) | Same as DC-018, about 4 minutes. | Same as DC-018. | Same as DC-018. | DONE 2026-12-03 16:28-16:32 (13 of 13 stages, complete). Results log below |
| DC-020 | Re-run of DC-018 + DC-019 with the fixed sweep (PERF_BUDGET G.1). Seated, headset charged, not charging, not casting | Rest both hands with the controllers on your knees and leave them there. Open `https://<IP>:8081/?dev=sweep`, enter VR. Look at the middle of the small ring straight ahead and keep your head still; each step starts by itself when the ring is green; if it turns yellow or red, look back at it. Do not read the panel while a step runs. When the panel shows the arrow, look down at the yellow floor mark until the panel changes, then back at the ring. At DONE (about 4.5 min) open `https://<IP>:8081/?dev=sweep&run=2` and do the same (about 4.5 min, no floor mark). | Both runs end with `DONE` and `report ... saved`. | "done", or the last line if a run did not reach DONE. The Mac has the numbers (`bash tools/device-report.sh --kind sweep --device`). Decides: A7 valid and holding -> D.5 `default_tier p100` | DONE 2026-12-03 16:59-17:09 (owner: "quest test done"; both runs complete, 13 + 13 stages). A7 valid and holds. Results log below |
| DC-021 | = DC-UI-01 (UI_RULES K.2), the text ladder with the bundled font. `https://<IP>:8081/?dev=text`, seated upright (built ab71b27) | Wait until the enter button appears (it is held until the scene is built), enter VR. Page 1: read every line aloud top to bottom (grey number = size in degrees); say the 3-digit number on the 1.2 line, and whether the 1.0 line can be read. Then slouch low and read again. Trigger = next page: captions, explain page, figure page, and the canvas page (which of three reads sharpest). Optional: repeat with `?dev=text&dist=1.75`. | Can you read the 1.6 lines without leaning in? Ө / О and Ү / У told apart? Any shimmer, boxes, blur? | per line: easy / effort / cannot; the 1.2 number; which canvas is sharpest | pending |
| DC-022 | = DC-R4-01 (R4 / UI_RULES), flow comfort with real cells (built b258d1d). `https://<IP>:8081/?dev=flowcomfort&factor=10000`, seated, about 35 min; an adult tester first | Enter VR. Each row 5 minutes (the bar under the panel turns green): every minute say how sick you feel 0-20; follow one red cell with your eyes for 2 s; in the last minute look UP into the stream. A/X = next row (10,000x, 5,000x, 3,000x, 1,000x, 5,000x shoulder), B/Y = back, grip = everything stops. Never go to a faster row after a rating above 5; stop at once if unwell. Last: `&hull=off&factor=5000` for 5 minutes. | Sickness, any feeling of moving, eye strain; in the last run whether cells near the cockpit looked frozen and which run looked better | per row: highest rating, felt moving yes/no, could follow a cell yes/no, eye strain yes/no; last run: frozen yes/no, which better | pending |
| DC-023 | = DC-T6-01 (T-006 preview, QA recheck 2026-12-05). `https://<IP>:8081/?preview=1&route=demo` seated; Scene 2 starts after about 2 minutes | Play to the marked wall, open the window, then at S2-04 follow the rolling white cell and press "go in". | When the cell block appears: does it come IN the world fade (expected since the M-2 fix) or pop in a few seconds later? Does the opened window read as a cut INTO the wall or as a box standing on it? Any discomfort when the block appears? | fade / pop; cut / box; notes | pending |
| DC-024 | = DC-T6-02. `https://<IP>:8081/?preview=1` seated, main route (Scene 2 after about 9 minutes; or `route=demo` for one age run) | Press the age dial at each mark (S2-03, S2-05, S2-06). | During each 6 s run: does anything in view move fast or feel like your own motion? Does the window block's cut face read (cap, yellow core)? | yes / no, notes | pending |
| DC-025 | = DC-T6-03 = DC-UI-20 (slope stage). `https://<IP>:8081/?preview=1&route=demo` seated, then once slouched | S3-03: turn the replay dial, watch the tear, scan one caught platelet. | Are the tear and the platelets 3-4 m away and ABOVE the caption without moving the head? Can you see platelets arrive and stay? How many tries for the scan? | tries; notes | pending |
| DC-026 | = DC-T6-04. Same, main route (S3-04 runs on the main route only); on `route=demo` the net shows after the tear | After the fibrin scan look at the scan plate on the console (a small picture, about 150 px across in the headset). | Can you see a NET of pale threads with two red cells caught in it, or only a smudge? Does it read as 3-D or as a flat web? Is the red stage of S3-05 (12 s) comfortable; are the monitor's falling bar and the quiet understood? | net / smudge; notes | pending |
| DC-027 | = DC-T6-05. Same, S3-05 | During the red stage press "Calm view", then "continue". | Does the stage start again from its first frame after about 1 s (UI-22)? Is the flow bar back up and falling again? | yes / no | pending |
| DC-028 | = DC-T6-06. `https://<IP>:8081/?preview=1` main route, C1-01 (the first calm pause, after Scene 1) | Wait for "continue" (45 s), then "Back to menu" -> "continue". | Is the pause page with its "continue" still there (expected since the M-1 fix), or is the view empty with only the bar? | what is seen | pending |
| DC-029 | = DC-T6-07 = DC-UI-21 (tap tab). `https://<IP>:8081/?preview=1&route=demo` seated, S4-03 to S4-05 (main route for S4-03) | Hold "advance", choose the branches, inflate, place the mesh tube; once let a hint run to its second level and use the "tap instead of hold" tab. | Can you follow the wire on the angiogram picture? Is each hold under 5 s and the pressure gauge readable? Is the tab visible and pressable in its own place? | notes; tab yes / no | pending |
| DC-030 | = DC-T6-08. Same, S4-06 | Press "show the flow". | Is the filling of the picture and the monitor's bar coming back clear? Does the flow sound return? | notes | pending |
| DC-031 | = DC-T6-09 (text, with DC-021 first). `https://<IP>:8081/?preview=1` | In each of Scenes 2-5 read three captions, one figure page, the label strip and the small map in the left slot. | Every line sharp (DC-UI-01 rule)? Any shimmer, boxes, blur? | notes per scene | pending |
| DC-032 | = DC-T6-10 (frame time). `https://<IP>:8081/?preview=1&fps=1` seated | Read the read-out at S2-01, during an age run, at S3-03 before the dial, during the S3-05 red stage, and at S4-04. | `FPS` and `max` at each place (PERF_BUDGET D.5 states; the desktop numbers are counts only, not frame times) | five FPS / max pairs | pending |
| DC-033 | = DC-T6-11. `https://<IP>:8081/?preview=1&route=demo` with a stopwatch, presenter speaking as for the jury | Play the demo as a juror would. | Total time to the finish panel (D-014: about 7 minutes by the driver model; `route=demo5` about 6) | mm:ss (and the demo5 time if run) | pending |
| DC-034 | = DC-T6-12 (idle; QA O-6). `https://<IP>:8081/?preview=1`, any page of Scene 2 | Put the controllers down and sit still, headset on, for 10 minutes. | After 10 minutes: does the view still move (cells drift, the monitor beats), or has it frozen? | moving / frozen, after how long | pending |
| DC-035 | = DC-T6-13 (line floor, UI-80 / m-3). `https://<IP>:8081/?preview=1`, S2-01 to S2-07, and S3-01 to S3-06 | Look at the small section map in the left slot (about 8 degrees wide) after each age run, and at the heart-wall slot in S3-06. | Are the thin lines (outline, the channel bar, the age rings; drawn at the 0.15 degree floor) seen as steady lines, or do they shimmer, break up or vanish? | steady / shimmer / gone, per picture | pending |
| DC-036 | = DC-T6-14 (dimmed caption button). `https://<IP>:8081/?preview=1&route=demo`, S2-04 after the fourth swallow | Watch the caption «Энэ бол өөх залгисан цагаан эс.» while the other white cells arrive (about 5 s), then press its button. | Is the dimmed button seen as "not yet" (not as broken)? Does anyone press it while dimmed? Is the change to pressable noticed without a hint? | understood yes / no; presses while dimmed | pending |
| DC-037 | = DC-T6-15 (squeeze-in and followers; bio review fix 1 M-1, m-1, m-2). Same, S2-04 | Press "go in", watch the cell for 4 s; later press "leave the wall" and watch the block for 6 s. | Do you see the white cell lie flat ON the top surface (the lining) and pass down through it, or does it seem to start inside the wall? Do the three other white cells come down from the top surface (from the blood), and does one split into two equal cells? Is the cell big enough to follow at the block's distance? | through / inside; from top / from below; notes | pending |
| DC-038 | = DC-T6-16 (still time value, bio m-4). `https://<IP>:8081/?preview=1` main route | Read the time field of the label strip in S2-05 (window block lifted, between age runs), after the S3-05 red stage, and in S3-07. | Does it say «Зогссон» while nothing moves, and switch to the running value only while a run or the replay plays? Is the word read as "stopped" (not as an error)? | yes / no per place | pending |
| DC-039 | = DC-SND-16 (`docs/audio/SOUND_LIST.md` H.1, Phase 3). `https://<IP>:8081/?dev=audio&page=2`, volume step of DC-SND-03 | Play "Age run 6 s", "S3-05 stage" (wait for the quiet), "Crack", "Platelet" x5, "Fibrin", "Call", "Inflate hold" (hold until the fifth joins), "Return", "Log", "Finish". | S3-05 quiet heard as quiet but not as a dead headset (heartbeat and room tone audible)? Bed's fall "thinner and farther", not just quieter? Crack dry and far, never a bang? Return's +3 dB a relief, not a jolt? Any tick or tone harsh at the neighbour's seat (with DC-SND-04)? Age-run wash = "time running fast", not wind or a countdown? Pass: no flinch, quiet heard as intended, nothing harsh | a line per item | pending |
| DC-040 | = DC-UI-22..DC-UI-29 (Update 01, T-007; full steps in `docs/agent/UI_RULES.md` K.2 and `docs/reviews/xr-2026-12-05-U01-room-layout.md` part 6). Needs the Wave B room build | Room from the seat, moving blood and beating hearts, room <-> capsule fades, magnifier, heart controls, build the model, logo, eddy in the lens (DC-UI-29 decides D-020 item 2) | As written per check | per check | pending (not built) |
| DC-041 | = DC-SND-17..DC-SND-21 (`docs/audio/SOUND_LIST.md` I.11). Needs the Wave B build | Two hearts, cutaway flow and lens, room sound and dock fades, build and lens sounds, load in the heaviest state | As written per check | per check | pending (not built) |
| DC-042 | = DC-U01-R1..R3 (`docs/reviews/render-2026-12-05-U01-budget.md` section 10). Needs the Wave B build, `?fps=1` | Frame time in the room states; boot time and stalls across room <-> Scene 1 fades; R3 only if a stencil lens is chosen | FPS / max per state; any stall | numbers | pending (not built) |
| DC-043 | Age dial with six marks (D-031). `https://<IP>:8081/?preview=1&u01=1`, S2-11, seated | Turn the dial until the ring sits on 35 | Do 35 and 45 read as two separate numbers? Does the ring touch the 4 of 45? | yes / no + note | pending |
| DC-044 | Room labels (QA review DC list). `https://<IP>:8081/?preview=1&u01=1`, room steps | Read the strip at the model (40x) and with the lens open (3000x) | Is it clear which magnification belongs to what? | yes / no + note | pending |
| DC-045 | «Бодит цус» named by S0-09.cap.3 (D-033 item 3, reworded by QA recheck). Same, S0-09 | Read S0-09.cap.3, find and press the button, then press again | Does the student find the button from the page's words alone? Does the model turn into opaque red blood and back without a jolt? | yes / no | pending |
| DC-046 | Lens content (bio B3, QA M-7), after the fix round. Same, S0-09 and S2-11 at the cap | Open the lens at each station | Is the cap visible in section with a scale bar «10 мкм»? | yes / no + note | pending |
| DC-047 | Stairs shortfall (bio m-13). Same, S0-07 | Press "stairs", watch both hearts to the end of the ramp | Is the grandfather's shortfall visible for at least 3 s before the panel? | yes / no | pending |
| DC-048 | Frame time across room fades and age marks. Same with `&fps=1` | Read FPS / max at the room, each fade, S2-11 age runs | numbers per place | numbers | pending |
| DC-049 | Audio levels after the ramp fix (QA M-6). `?preview=1` Scenes 2-4 | Listen to the age-run wash, wire, inflate, stent and the finish fade | Any cue too loud or too quiet? | note | pending |
| DC-050 | Quantized controller models + 512^2 colour maps (render Addendum C; T-008 render B). Any page, Quest 3S | Hold both controllers 0.3-0.5 m from the eyes for 10 s, turn them; press trigger, grip, A/B/X/Y, move both sticks | Surfaces, seams and print look as before (no facets, shading steps, cracks); every pressed part moves | yes / no + note | pending |
| DC-051 | «Бодит цус» stand reach (xr fix round). `https://<IP>:8081/?preview=1&u01=1`, S0-09, seated at eye 1.10 and 1.35 m | Press the stand with the right hand, then the left, from the lap | Both toggle on the first try; no mix-up with station 5 or the grandfather's heart | yes / no | pending |
| DC-052 | Heart gauges (bio M-1). Same, S3-11, from the seat | Read the healthy number aloud; compare the bars | Number read correctly; the grandfather's bar is seen as shorter | yes / no | pending |
| DC-053 | Heart legend plate (bio M-2). Same, heart state (c) or (d) | Read all rows at 1.45 m; match the hatched swatch to the heart | All rows legible; swatch matched | yes / no | pending |
| DC-054 | S0-04 on the upright E-003 heart (xr layout, D-034). `https://<IP>:8081/?preview=1&u01=1`, S0-04, seated | Press the ring on each heart with each hand; then press the lower LAD toward the apex | Ring counts first try; note whether students expect the lower LAD to count. Also DC-040: hearts whole, vessel tips clear of gauges, not too small at 2.0 m | yes / no + note | pending |
| DC-055 | Spots and scar on the turned upright hearts (bio E3-3, xr turn 30 deg). `https://<IP>:8081/?preview=1&u01=1`, S3-12 mark 1 and S4-06 state (d), seated | Look at the grandfather's heart from the seat | Are the 2 fragment spots seen as round marked spots (not specks)? Is the scar a patch on the front of the left border, not a sliver at the edge? | yes / no + note | pending |
| DC-057 | Always-present controls from the seat, standing (QA recheck r-5, pre-existing). Any build, S0-01, standing, hands relaxed | Point at Menu, Calm and Skip | Does each hover on the first try (Cockpit_Sill must not catch the ray)? | yes / no | pending |
| DC-058 | S0-04 LAD strip on both upright hearts (QA recheck). `?preview=1&u01=1`, S0-04 | Point at the drawn LAD on each heart | Does the strip light on the drawn artery (not beside it)? | yes / no | pending |
| DC-059 | = DC-V02-R1 frame time in the Update 02 views (render V02 addendum B). `https://<IP>:8081/?preview=1&u02=1&fps=1`, then again with `&ridetier=p100` | Read FPS / max at L0 body, L1 chest, L2 LAD, the cutaway and during each ride | numbers per view; any judder in a ride | numbers | pending (needs Wave B build) |
| DC-060 | = DC-V02-R2 ride foveation (render V02). Same, a ride with `&ridefov=0` vs default | Ride once each way | Any visible blur or shimmer at the window edge? Which feels better? | note | pending (needs Wave B build) |
| DC-061 | = DC-UI-42 No capsule in the room (D-045, T-008 5c). `https://<IP>:8081/?preview=1&u02=1&ride=fade`, seated at eye about 1.10 m, then 1.35 m, then standing | Play V0-01 to V3-01 (room, L0, L1, L2); then the first ride (L4) and back to the cutaway (L3) | (1) In the room: do you feel out of the capsule, looking at the body from outside? Does the dark console ring round your waist still feel like a capsule (if yes: note it; the fallback hides the console at L0)? (2) At each level fade: is the still frame (console, monitor, card, strip, bar) enough, or do you feel adrift? (3) Into and out of the ride: the pod appears / disappears in the fade's covered moment - is that a jolt? | yes / no each + FMS 0-20 after the ride | pending |
| DC-062 | = DC-UI-43 Panels at 1.70 m, same angular size (D-045). Same link, seated eye 1.10 and 1.35 m, both hands and the mouse on the desktop | Read one caption, one full page and one question on the side card at L0, L1, L3; read the strip; press Calm, Menu, Skip with each hand; answer one question with each hand | Text as easy to read as before (it should look the same size, only farther); any double image or eye strain moving from the panel to the body; every press lands on the first try; the panels never look behind or inside the body or the cutaway | yes / no each + note | pending |
| DC-063 | = DC-UI-34 (re-run) Badge on the console (D-045). Same link, room and one ride | One free minute; then "what is at the bottom right, on the console?"; watch whether anyone aims at or presses the badge; check it is still seen in the ride | Badge seen as a plaque (not a button); not hidden by the right controller most of the time; no glare | yes / no + note | pending |
| DC-064 | = DC-SND-28 Route-V flow sound after the T-009 rebuild (D-046; SOUND_LIST V.12 "T-009 rebuild"; offline evidence `docs/research/evidence/T-009/sound/`). `https://<IP>:8081/?preview=1&u02=1&ride=motion` (adult; `ride=fade` for the pod only), Quest 3S BUILT-IN speakers, no headphones, the classroom volume step (DC-SND-03), seated | 1 minute in the body room at L0, 30 s at L2 (the LAD on the heart), 1 minute waiting in the pod (L4), one ride; then the zoom back out to L0 | (1) L0: is the body's whoosh heard over the room with each beat, low and soft, not a pump noise? (2) L2: does the swell come AFTER the second thump (while the heart relaxes), not with the first? (3) Pod: dark, warm, liquid and steady - no hiss, no audible repeat, no pulse or surge in the bed during the ride (only the heartbeat keeps time)? (4) Heartbeat on the speakers: still a clear double beat, felt more than heard, not lost? (5) Any click or jump when the flow starts or stops at a level fade? (6) Too loud or too quiet anywhere? | yes / no for each of 1-6 + a note (and which level, if a problem) | pending |
| DC-065 | = DC-UI-44 The approach body -> heart -> LAD and back (D-047; UI-169..UI-172; T-009). ADULTS FIRST (the owner or another adult), then never a student before the main session records a pass. `https://<IP>:8081/?preview=1&u02=1` (motion is the preview default; the fallback link adds `&ride=fade`), seated at eye about 1.10 m, then standing | Play to the first heart press (L0): watch the 7 s glide to the chest (L1) and its short fade; press the LAD: the 5 s glide to L2; later (W8 / V7) the way back to the body (about 9 s). Step 3: start a glide again (replay from the menu) and press «Тайван» (Calm) mid-glide, then continue | (1) Does the body come towards you smoothly, without a jerk at the start or the stop, and does the world never turn, tilt or roll? (2) Any sense that YOU move (vection), any unease, sweating, stomach (FMS 0-20 right after each glide and after the lesson)? (3) Calm mid-glide: does the motion stop at once behind the dark glass, and does «continue» show the still heart (no motion restarts)? (4) The short fade at the end of each glide: welcome (the skin falls away) or a jolt? (5) The floor pool sinking away with the body while your own floor disc stays: any height / falling feeling? | yes / no each + FMS 0-20 + note; one row per tester | pending |
| DC-066 | = DC-UI-30 (re-run with the long ride) The capsule JOURNEY (D-047 (1); UI-144 as amended: ride 1 30 s, ride 3 18 s). ADULTS FIRST. Same link (motion default), seated eye 1.10 m | Ride 1: «Явах», the 1.2 s cue, 30 s along the LAD, the stop; press «Бодит цус» at the stop; then the fade into the lengthwise section. Later ride 3 (18 s, `route=main`). Once press Calm mid-ride and continue | (1) Does the 30 s ride feel like a real journey or too long? (2) FMS 0-20 at 10 s, at the stop and 2 min later; any eye strain from the neighbours drifting by? (3) The fade into the section after the stop: clear what happened? (4) Calm mid-ride: speed 0 at once, nothing restarts by itself? | FMS 0-20 x3 + yes / no + note | pending |
| DC-067 | = DC-UI-45 The hold lever (UI-173; V3.1 W4 / W5 / W7). Same link, both hands, then `&tap=1` | When the lesson shows the lever (hourglass at L3, later the clot and the tools): hold the trigger on it; let go half-way; hold again; feel the double pulse at each stop | Does each stretch stop by itself within 5 s of holding? Is the double pulse felt at each stop and NOTHING buzzes while holding without progress? Does letting go keep the progress? With `tap=1`: one press runs the stretch; a second press pauses it. Is the hourglass / drop / tool symbol readable at seated height (DC-UI-01 sizes)? | yes / no each + note per hand | pending |
| DC-068 | = DC-UI-46 No console ring; the badge on the UI layer; the dark room (D-047 (3), D-048). Same link, seated eye 1.10 m, then 1.35 m, then standing | Look down at L0, L1, L2 and in the section (L3); find the badge bottom right; read one caption on the dimmed card | (1) Without the ring: enough of a still frame (card, strip, bar, monitor, your floor disc), or adrift? (2) The floor disc under you vs the room's floor pool: does a seated child see a low step (dais) and is that fine? (3) Badge: seen as a picture, never aimed at as a button? (4) The dimmed card on the slate room: comfortable to read, no glare (the card no longer the brightest thing)? | yes / no each + note | pending |

How the DC-014 report is judged against the twelve predictions of experiment E-R3-01: the table in
`docs/reviews/qa-2026-12-03-T-003.md`, section "Device checks to queue". The results go into `docs/agent/PERF_BUDGET.md`.

## Results log

### 2026-12-03 15:29-15:34 +0800 - first headset run (DC-014, DC-016; owner on the headset, numbers sent by the page itself)

Source: `.claude/state/device-reports/20261203-0729*-xrinfo.json`, `...-0731*..0733*-fps.json` (git-ignored; copies in
`.claude/state/device-reports-headset/`). Read with `bash tools/device-report.sh --device`. The page was served from the
working tree of that moment (commit e4b1b6b plus the uncommitted start of the sweep build), not from a commit.
The headset model cannot be told from the report: the browser calls itself "Quest 3" and the GPU string is the same on
both models. The scene is the Phase 0 shell only (cockpit, launch panel, two controller models): about 6-24 k triangles and
22-56 draw calls per frame. Nothing here says anything about a lesson scene.

| What | Measured |
|---|---|
| GPU | Adreno (TM) 740, WebGL 2, `highp` |
| Browser | OculusBrowser 157 (Chrome 157) |
| Layer | projection layer (WebXR Layers), 3360 x 1760; each eye 1680 x 1760 at scale 1.0, side by side |
| Frame rate | 90 Hz granted, of 72 / 80 / 90 / 120 offered; `updateTargetFrameRate` present |
| MSAA | x4, resolved in-tile (`WEBGL_multisampled_render_to_texture` present, `ignoreDepthValues` true, 0 warnings, agrees with three.js internals) |
| Foveation | `layer.fixedFoveation` 1 applied (three.js asked for 1) |
| Extensions | ASTC yes, ETC yes, `OCULUS_multiview` present, no parallel shader compile, no timer query; `XRView.requestViewportScale` IS present (predicted absent) |
| Frame time, xrinfo window 1 (3 s, after both controller models + 1 s) | mean 11.12, p95 11.58, p99 13.15, max 14.85 ms; 0 of 270 frames missed |
| Frame time, xrinfo window 2 (3 s, 14 s into the session) | mean 11.11, p95 11.56, p99 11.75, max 11.82 ms; 0 of 270 missed |
| Frame time, `?fps=1`, six reports over 160 s | mean 11.11-11.14 ms, p95 11.57-11.71, p99 11.82-12.96; 5 of 14,269 frames missed (0.035 %); worst single frame 44.3 ms (once, between 10 and 40 s) |
| CPU per frame (start of the frame callback to the return of `renderer.render`), `?fps=1` | mean 1.28-1.43 ms, p95 1.7-2.1 ms; one frame of 27.5 ms |
| JS heap | 11.2 MB used, limit 2.06 GB; WebGL context lost 0 times |
| Controller models | both loaded 0.3-0.4 s after the session started |
| Read-out panel | text 1.5 degrees, 18 rows, fits (computed by the page; legibility by eye is DC-015, not reported) |

E-R3-01 predictions: 1-10 PASS, 11 FAIL in the good direction (viewport scaling is available), 12 unread (needs the OVR
Metrics overlay, DC-017). What this settles: the shell holds 90 Hz on the headset with a wide margin; the eye-buffer size,
the frame-rate list, the in-tile MSAA path and `highp` are now measured, no longer predicted. What it does NOT settle: any
budget number of a lesson scene (that is the instance sweep, T-003 step 4), comfort, legibility by eye, stereo scale.
Also evidenced by these reports, although the owner was not asked to describe them: the session starts (part of DC-001),
the fps lines of DC-002 read `FPS 90 | avg 11.1 | max 11.9-13.0 ms`, `rate 90 of 72/80/90/120`, `eye 1680x1760 x2 | layer
3360x1760`, and both controller models load (part of DC-003). Those rows stay pending for the parts only eyes can judge.

### 2026-12-03 16:22-16:32 +0800 - instance sweep on the headset (DC-018, DC-019 = PERF_BUDGET M4)

Source: `.claude/state/device-reports/20261203-082651-sweep.json` (run 1) and `...-083245-sweep.json` (run 2), copies in
`.claude/state/device-reports-headset/`; `bash tools/device-report.sh --kind sweep --device`. Placeholder discs (288 / 80 /
12 triangles), `frustumCulled = false`, foveation 0.5 read back from the layer, 90 Hz, MSAA x4 in-tile. Frame period
11.11 ms; "miss" = intervals over 1.5 periods, out of about 1,350 frames per 15 s stage.

| Stage | Triangles per frame | Draws | p95 ms | Missed | CPU p95 ms | Looking forward |
|---|---|---|---|---|---|---|
| A0 shell | 55,564 | 36 | 11.52 | 0 | 2.0 | 86 % |
| A2 k 0.5 | 278,332 | 44 | 11.59 | 6 (an in-session compile: programs 15 -> 16) | 1.9 | 75 % |
| A5 k 1.25 | 595,852 | 42 | 11.58 | 0 | 1.6 | 16 % |
| A7 k 1.8 | 846,780 | 48 | 11.63 | 1 | 1.9 | 35 % |
| A8 k 2.4 | 1,100,152 | 52 | 11.63 | 1 | 2.0 | 89 % |
| A9 k 3.0 | 1,359,444 | 52 | 11.69 | 0 | 2.1 | 55 % |
| B2 shell, looking at the floor | 55,816 | 40 | 11.63 | 2 | 1.8 | valid |
| R0 k 1.5 | 716,796 | 46 | 11.69 | 5 (compile again: 15 -> 16) | 2.3 | 80 % |
| C5 k 1.5, viewport scale 0.8 | 717,180 | 46 | 11.70 | 0 | 1.8 | 64 % (scale TOOK EFFECT) |
| D1 / D2 +200 / +400 draws | 287,580 / 276,524 | 248 / 446 | 11.68 / 11.60 | 0 / 2 | 3.3 / 4.3 | 82 / 59 % |
| E2 +1,000 CPU-moved instances | 847,644 | 44 | 11.70 | 0 | 2.2 | VALID, holds |
| F1 / F2 true-density shells | 344,476 / 180,444 | 38 | 12.12 / 11.68 | 0 / 0 | 2.1 / 1.6 | 54 / 88 % |

What it shows: no stage came near the frame limit - the placeholder population held 90 Hz up to 1.36 million triangles per
frame (p95 at most 11.7 ms, at most 1 missed frame in 1,350 outside the two compile stalls). Cost per draw call 4.6
microseconds of CPU; per CPU-moved instance 0.57 microseconds. What it does NOT settle by the budget's own rule: the
owner was not asked clearly enough to keep looking straight ahead, so all but two stages fail the 90 % "looking forward"
validity line, and the report derives no knee; where the cells were out of view, their fragment cost was not paid. The
real lesson shaders, art and haze are not in this test. Two in-session program compiles (A2, R0) remain to be found.

Corrections after the raw JSON was re-read by quest-render-engineer (T-003 step 5, PERF_BUDGET G.0a):
- Defect S-1: the viewport stayed at 0.8 after C5. Every run-2 stage after it (R1, D1, D2, E1, E2, F1, F2) read back
  1344 x 1408 although 1.0 was asked, so E2 and both shells ran at 0.64 of the fragments.
- Defect S-2: A0 was invalid only by pose but was taken as the knee (k_fail 0), so B1 and B2 ran with no cells and run 2
  fell back to the default k_ref 1.5.
- Stage G was looked at the floor (pitch -64.6, 0 % forward); C1-C4 pitch -24 to -57.
- B2 and D2 had 2 missed frames each (not "at most 1"). The tool's "FRAGMENT-BOUND" verdict compared against R0's compile
  stall and is withdrawn. Total: 19 of 35,089 frames missed; without the two compile stages 8 of 32,405 (0.025 %), the
  same as the idle shell.
- Both defects are fixed in `src/dev/sweep.js` (a stage that asks full scale but reads back less is invalid; k_fail only
  from a valid failing stage; each stage waits up to 30 s for the head to be within 10 degrees of a green target ring).
  Decisions taken from these runs: PERF_BUDGET G.0a (P100 provisional, P50 the guaranteed default until DC-020 A7 holds
  validly; draw ceiling 140 / target 100; S1-07 picture form until DC-020; session warm-up step E.3 step 7).

## Checks defined in other documents (not runnable yet: each needs a later build)

They keep the id their document gave them; the full row (what to do, what to look for, what to report) is in that document.
When the build a check needs exists, the main session copies the row into the queue above with a `DC-0xx` number.
All of them are UNVERIFIED.

| Ids | Defined in | About | Needs first |
|---|---|---|---|
| R7-DC-01..04, 16, 20 | `docs/research/R7-delivery-classroom-jury.md`, device-check table | Offline start: service worker in the Quest Browser, Wi-Fi off, two days later, update button, dev build | the service worker (Phase 4) |
| R7-DC-05, 06, 08, 09, 15, 19 | same | Install entry in the Browser menu, tab after sleep and restart, QR scanner, Web Launch link, boundary prompt, sleep / update settings | nothing: can be run on the shell today |
| R7-DC-07, 22 | same | Jury kit: Developer Mode, USB cable, `adb reverse`, cast in the developer hub, proximity sensor off | Developer Mode on the demo headset (BACKLOG Q-37) |
| R7-DC-10, 11, 12, 17 | same | Casting and recording: does the cast show the VR scene, frame cost, a network without internet | 10, 12, 17: the shell today; 11: a busy scene |
| R7-DC-13, 14 | same | Battery per lesson; headset taken off for 10 s / 60 s / 5 min | 14: the shell today; 13: the full lesson |
| R7-DC-18 | same | No headset: a person opens Meta's help pages (agents get only a title) | nothing |
| R7-DC-21 | same | Two headsets on one Meta account | only if that account model is chosen |
| DC-R4-01 (10,000x / 3,000x / 1,000x), 02, 04 | `docs/research/R4-comfort-ui-adolescents.md`, device-check table | Is the planned flow comfortable for 5 minutes; does the still wall matter; heartbeat surge. DC-R4-01 settles the slow-motion factor (FACTS F-151, provisional 5,000x) | the dev scene `?dev=flowcomfort` (Phase 2) |
| DC-R4-03, 07, 08 (and the text-size ladder that R4 adds to the existing DC-005) | same | Time-lapse comfort, ray target size, calm view, smallest comfortable Mongolian text | the scenes (Phase 2-3) |
| DC-R4-06, 09, 10, 11 | same | Students: lens position and IPD, whole-lesson pilot, casting during the lesson, classroom sound level | the full lesson and the pilot students |
| DC-UI-01..19 | `docs/agent/UI_RULES.md`, part K.2 (second revision of 2026-12-03, J.9; DC-UI-19 = the still S1-07 shell fading only within 0.5 m of the head, UI-07) | Text ladder (replaces DC-005; run it FIRST: at the measured 15.2 px per degree body text 1.6 degrees has no margin left, fallback body 1.8 or framebuffer 1.1; smallest text now 1.2 degrees in capitals and digits), compares the two label strips (DC-UI-02), ray 3 vs 4 mm (DC-UI-08), line width >= 0.15 degree (DC-UI-18, new), text off-axis with foveation, placement and zones (replaces DC-012), ray comfort and target size, dial and fades, calm view, scanning, ray look (replaces DC-010), haptics and holds, input read-out with `?xrinfo=1` (DC-UI-11), headset off, time limits, presenter view, the monitor (DC-UI-15 adds an S3-91 run and a "monitor only" run), the hint ladder, wall work at 4.2-6.1 m (DC-UI-17). Pairs to run in one sitting are named in K.2 | DC-UI-11: the read-out today (button indices); the rest: their dev scenes (Phase 2) |
| DC-SND-01..15 | `docs/audio/SOUND_LIST.md`, part H.1 (05, 06, 10, 14 changed and 15 new in e99b692) | Start tone, heartbeat variants, classroom volume and bleed, HRTF, frame cost of sound with the `cut=N` steps of D.6 (DC-SND-06), latency, headset off, cast with sound, 28-minute run, S3-91 heartbeat LIVE with the flow bar falling (DC-SND-15, run beside DC-UI-15 and DC-UI-18) | the Phase 2 sound engine and its dev switches |

### 2026-12-03 16:59-17:09 +0800 - sweep re-run on the headset (DC-020, fixed sweep 341b1f0)

Source: `.claude/state/device-reports/20261203-090343-sweep.json` (run 1) and `...-090857-sweep.json` (run 2), plus the
per-stage reports between them; copies in `.claude/state/device-reports-headset/` (67 files). Sender 192.168.2.121.
Programs 16 at ready and at the first stage (in-session warm-up drew 101 objects); viewport 1680 x 1760 read back.
- Run 1: A0-A9 valid (100 % within 20 degrees forward, mean pitch -1 to -3.3) except A3 - invalid by an in-session
  compile whose new program is named `generic_trigger_mat_R` (a MeshStandardMaterial of the right controller model):
  the source of the earlier A2 / R0 stalls is now identified. A7 (846,780 triangles) valid, 1 of about 1,350 frames
  missed. A9 (1,351,692) valid and holds. B1, B2 valid and hold. G invalid again (mean pitch -56.9: still looking down).
- Run 2: all 13 stages valid at 100 % forward; after C5 the full viewport is restored (defect S-1 fixed). Every stage
  holds except D2 (444 draw calls: CPU p95 4.4 ms over the 4.0 ms line). F1 (full true-density shell) and F2 hold.
- Tool-derived (device-report.sh): knee not reached, lower bound 1,351,692 triangles per frame; T_budget 946,184;
  tier P100; c_draw 5 microseconds; draw limit 200 (cap); c_hero 0.429 microseconds; S1-07 full shell at P100.
  quest-render-engineer enters the decisions in PERF_BUDGET (T-003). Placeholder discs only: real shaders, haze, heat
  over 25 minutes and the drift check G are still not measured.

