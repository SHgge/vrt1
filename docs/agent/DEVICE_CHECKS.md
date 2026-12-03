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
5. Sit down. Tap `ENTER VR` at the bottom of the page.
6. With `?fps=1` at the end of the address, a two-line read-out sits at the lower right of the view:
   `FPS 90 | avg 11.1 | max 13.4 ms` and `rate 90 of 72/80/90/120 | fb 1680x1760`.

## Queue

Result values: `pending` | `pass` | `fail` | free text with numbers. IDs are `DC-001`, `DC-002`, ... in order of creation.

| ID | URL / setup | What to do | What to look for | Report back | Result |
|---|---|---|---|---|---|
| DC-001 | `https://<IP>:8081/` seated | Open the page, tap ENTER VR. | Does the session start? Do you sit inside a grey frame with a console in front and a panel "Судасны дотор / ЭХЛЭХ"? Does the floor disc sit on the real floor? | yes/no each | pending |
| DC-002 | `https://<IP>:8081/?fps=1` seated | Enter VR, look straight ahead for 10 s, then turn your head left and right. | The two lines at the lower right. | Both lines exactly as shown (FPS, avg, max; rate, supported rates, fb size) | pending |
| DC-003 | `https://<IP>:8081/` | Look at both hands. | Do you see the two Quest controllers as 3D models, each with a thin light-blue ray? (If Wi-Fi internet is off, even better - they must still appear.) | yes/no; models or only rays | pending |
| DC-004 | `https://<IP>:8081/` | Point the LEFT ray at "ЭХЛЭХ" and pull the trigger. Reload the page, enter VR again, do it with the RIGHT hand. | Button lights up under the ray of each hand; text changes to "Бэлэн боллоо"; a short click sound; a short vibration in the hand that pressed. | yes/no for light-up, sound, vibration - per hand | pending |
| DC-005 | `https://<IP>:8081/` seated, then slouch as low as a small student | Read the panel. | Are the title, the small line under it and the button label sharp and easy to read? Are Ө and Ү drawn correctly (no boxes)? Is anything hidden by the console? | readable / only when leaning in / not; boxes yes/no | pending |
| DC-006 | `https://<IP>:8081/` seated, 2 minutes | Look around inside the frame, lean a little, turn in the chair. | Does the frame stay perfectly still in the room? Any discomfort? Does the frame feel too close, too far, too tall? | notes | pending |
