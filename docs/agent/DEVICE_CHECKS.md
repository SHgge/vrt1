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
