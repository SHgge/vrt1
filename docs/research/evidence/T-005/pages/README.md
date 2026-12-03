# T-005 Scenes 0-1: every page of the main route (emulated XR, the student's view)

Captured 2026-12-04 00:37 +0800 by qa-verifier with `bash tools/shot.sh --label pages --timeout 900000 dev=play pages=1`
(src/dev/page-capture.js: the playthrough driver of src/dev/scene-play.js is held at every new page until
the frame is on disk). Route `main`, right hand, seed 1, eye height 1.20 m (seated design eye E), 1280 x 800
headset frame of the IWER emulator (one eye), JPEG quality 80 at full size.

Code: HEAD 519a4f0 (src/ identical to 8b4d794; later commits are state notes) plus the working tree at the time of the capture (other agents were editing; files
modified against HEAD: src/bio, src/core, src/render, src/sim (other owners' work in progress), src/dev and tools (qa-verifier: the capture tooling only)). Re-run the command above for the current state.

What the frames are NOT: legibility, stereo scale, comfort and colour on the headset are device checks (DC-UI-01 and
others); the emulator draws one eye of the desktop window. The right controller sits where the driver holds it
(raised to eye height while scanning, so it fills the right side on the scan question pages).

Playthrough: ok=True, 15 step records, wall 95.2 s, errors []. Every step ended `done` (none skipped, none `noAction`).

Columns: file -> step id, page number of the step (the engine's page counter; a capture inside a page that changed
without a new page, e.g. the S1-07 hold, shares the number), panel shown, page type of the hint ladder, SCRIPT row
ids of the text on screen (reverse lookup of src/lesson/strings.js; "(filled)" = a template row with its value;
the three bar words BAR.btn.1-3 are on every frame and not repeated; "(PROV)" = the row is still provisional in
SCRIPT/META). "Unmatched" lists drawn Cyrillic text that is no row of the table (none expected).

| File | Step | Page | Panel | Type | SCRIPT rows on screen | Unmatched |
|---|---|---|---|---|---|---|
| 01-S0-01-p1.jpg | S0-01 | 1 | cards | find | S0-01.pan.1, S0-01.fld.1 (filled), S0-01.card.1 | - |
| 02-S0-02-p1.jpg | S0-02 | 1 | full | press | S0-02.ttl.1, S0-02.pan.1 (PROV), S0-02.btn.1, S0-02.btn.2 | - |
| 03-S0-03-p1.jpg | S0-03 | 1 | figure | press | S0-03.pan.1 (PROV) | - |
| 04-S0-03-p1.jpg | S0-03 | 1 | calm | press | CALM.ttl.1 (PROV), S0-03.pan.2, NAV.btn.3 (PROV), MENU.menu.1 (PROV) | - |
| 05-S0-03-p2.jpg | S0-03 | 2 | full | press | S0-03.fbr.1 (PROV), NAV.btn.1 (PROV) | - |
| 06-S0-04-p1.jpg | S0-04 | 1 | figure | press | S0-04.card.1, S0-04.card.2, S0-04.pan.1, NAV.btn.1 (PROV) | - |
| 07-S0-04-p2.jpg | S0-04 | 2 | caption | find | S0-04.cap.1 | - |
| 08-S0-04-p3.jpg | S0-04 | 3 | caption | press | S0-04.fbr.1, NAV.btn.1 (PROV) | - |
| 09-S0-04-p4.jpg | S0-04 | 4 | caption | press | S0-04.fbr.2, NAV.btn.1 (PROV) | - |
| 10-S0-05-p1.jpg | S0-05 | 1 | cards | predict | S0-05.pan.1, S0-05.card.1, S0-05.card.2, S0-05.card.3, S0-05.card.4 | - |
| 11-S0-05-p2.jpg | S0-05 | 2 | cards | press | S0-05.fbr.1 (PROV), S0-05.card.1, S0-05.card.2, S0-05.card.3, S0-05.card.4, NAV.btn.1 (PROV) | - |
| 12-S0-06-p1.jpg | S0-06 | 1 | caption | press | S0-06.cap.1, STRIP.fld.mag (filled), STRIP.fld.scale.5, STRIP.fld.time.2, NOTE.note.25 | - |
| 13-S0-06-p2.jpg | S0-06 | 2 | caption | press | S0-06.cap.2, STRIP.fld.mag (filled), STRIP.fld.scale.4, STRIP.fld.time.2, NOTE.note.25 | - |
| 14-S0-06-p3.jpg | S0-06 | 3 | caption | press | S0-06.cap.3, STRIP.fld.mag (filled), STRIP.fld.scale.3, STRIP.fld.time.2, NOTE.note.25 | - |
| 15-S0-06-p4.jpg | S0-06 | 4 | full | press | S0-06.cap.4, S0-06.pan.1 (PROV), NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.2, STRIP.fld.time.2, NOTE.note.25 | - |
| 16-S0-06-p5.jpg | S0-06 | 5 | caption | press | S0-06.cap.4, STRIP.fld.mag (filled), STRIP.fld.scale.2, STRIP.fld.time.2, NOTE.note.25 | - |
| 17-S0-06-p6.jpg | S0-06 | 6 | caption | press | S0-06.cap.5 (PROV), NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.1, STRIP.fld.thin.1 (filled), NOTE.note.24 (filled) | - |
| 18-S0-06-p7.jpg | S0-06 | 7 | caption | press | S0-06.fbr.1 (PROV), NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.1, STRIP.fld.thin.1 (filled), NOTE.note.24 (filled) | - |
| 19-S0-06-p8.jpg | S0-06 | 8 | full | press | S0-06.fbr.2 (filled), NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.1, STRIP.fld.thin.1 (filled), NOTE.note.24 (filled) | - |
| 20-S1-01-p1.jpg | S1-01 | 1 | caption | press | S1-01.cap.1, STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.1, STRIP.fld.thin.1 (filled), NOTE.note.1 | - |
| 21-S1-01-p2.jpg | S1-01 | 2 | caption | press | S1-01.cap.2, STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.2, STRIP.fld.thin.1 (filled), NOTE.note.7 | - |
| 22-S1-01-p3.jpg | S1-01 | 3 | caption | press | S1-01.cap.3 (filled) (PROV), NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), STRIP.fld.thin.1 (filled), NOTE.note.23 (filled) (PROV) | - |
| 23-S1-02-p1.jpg | S1-02 | 1 | caption | find | S1-02.cap.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), STRIP.fld.thin.1 (filled), NOTE.note.25 | - |
| 24-S1-02-p1-calm.jpg | S1-02 calm view (bar "Calm view" pressed) | 1 | calm | find | CALM.ttl.1 (PROV), CALM.pan.1, NAV.btn.3 (PROV), MENU.menu.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), STRIP.fld.thin.1 (filled), NOTE.note.25 | - |
| 25-S1-02-p1-menu.jpg | S1-02 menu (bar "Back to menu" pressed) | 1 | menu | find | NAV.btn.3 (PROV), MENU.menu.1 (PROV), MENU.menu.2 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), STRIP.fld.thin.1 (filled), NOTE.note.25 | - |
| 26-S1-02-p1-skip-armed.jpg | S1-02 "Skip step" pressed once (armed) | 1 | caption | find | S1-02.cap.1 (PROV), BAR.h1.1, STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), STRIP.fld.thin.1 (filled), NOTE.note.25 | - |
| 27-S1-02-p2.jpg | S1-02 | 2 | question | press | S1-02.pan.1, S1-02.ans.1, S1-02.ans.2, S1-02.ans.3, STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), STRIP.fld.thin.1 (filled), NOTE.note.25 | - |
| 28-S1-02-p3.jpg | S1-02 | 3 | full | press | S1-02.fbr.1, NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), STRIP.fld.thin.1 (filled), NOTE.note.25 | - |
| 29-S1-03-p1.jpg | S1-03 | 1 | caption | find | S1-03.cap.1, STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), STRIP.fld.thin.1 (filled), NOTE.note.1 | - |
| 30-S1-03-p2.jpg | S1-03 | 2 | question | press | S1-02.pan.1, S1-02.ans.1, S1-02.ans.2, S1-02.ans.3, STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), STRIP.fld.thin.1 (filled), NOTE.note.1 | - |
| 31-S1-03-p3.jpg | S1-03 | 3 | full | press | S1-03.fbr.1, NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), STRIP.fld.thin.1 (filled), NOTE.note.1 | - |
| 32-S1-04-p1.jpg | S1-04 | 1 | caption | find | S1-04.cap.1, STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), STRIP.fld.thin.1 (filled), NOTE.note.25 | - |
| 33-S1-04-p2.jpg | S1-04 | 2 | question | press | S1-02.pan.1, S1-02.ans.1, S1-02.ans.2, S1-02.ans.3, STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), STRIP.fld.thin.1 (filled), NOTE.note.25 | - |
| 34-S1-04-p3.jpg | S1-04 | 3 | full | press | S1-04.fbr.1, NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), STRIP.fld.thin.1 (filled), NOTE.note.25 | - |
| 35-S1-04-p4.jpg | S1-04 | 4 | full | press | S1-04.fbr.2, NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), STRIP.fld.thin.1 (filled), NOTE.note.25 | - |
| 36-S1-05-p1.jpg | S1-05 | 1 | caption | press | S1-05.cap.1, STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), STRIP.fld.thin.1 (filled), NOTE.note.1 | - |
| 37-S1-05-p2.jpg | S1-05 | 2 | figure | press | FOOT.fld.scale (filled) (PROV), FOOT.fld.mag (filled), S1-05.fig.1, NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), STRIP.fld.thin.1 (filled), NOTE.note.28 | - |
| 38-S1-05-p3.jpg | S1-05 | 3 | cards | press | S1-05.pan.1, S1-05.card.1, S1-05.card.2, STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), STRIP.fld.thin.1 (filled), NOTE.note.4 | - |
| 39-S1-05-p4.jpg | S1-05 | 4 | full | press | S1-05.fbr.1, NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), STRIP.fld.thin.1 (filled), NOTE.note.4 | - |
| 40-S1-06-p1.jpg | S1-06 | 1 | cards | predict | S1-06.pan.1, S1-06.card.1, S1-06.card.2, S1-06.card.3, STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), STRIP.fld.thin.1 (filled), NOTE.note.1 | - |
| 41-S1-06-p2.jpg | S1-06 | 2 | cards | press | PRED.fbr.1 (PROV), S0-05.fbr.1 (PROV), S1-06.card.1, S1-06.card.2, S1-06.card.3, NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), STRIP.fld.thin.1 (filled), NOTE.note.1 | - |
| 42-S1-06-p3.jpg | S1-06 | 3 | caption | press | S1-06.cap.1, STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), STRIP.fld.thin.1 (filled), NOTE.note.1 | - |
| 43-S1-06-p4.jpg | S1-06 | 4 | full | press | S1-06.fbr.1 (filled), NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), STRIP.fld.thin.1 (filled), NOTE.note.3 | - |
| 44-S1-07-p1.jpg | S1-07 | 1 | caption | find | S1-07.cap.1, STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), STRIP.fld.thin.1 (filled), NOTE.note.25 | - |
| 45-S1-07-p1.jpg | S1-07 | 1 | caption | find | S1-07.cap.2, STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), STRIP.fld.thin.1 (filled), NOTE.note.25 | - |
| 46-S1-07-p2.jpg | S1-07 | 2 | caption | press | S1-07.cap.3, NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), STRIP.fld.thin.1 (filled), NOTE.note.1 | - |
| 47-S1-08-p1.jpg | S1-08 | 1 | question | predict | S1-08.pan.1, S1-08.ans.1, S1-08.ans.2, S1-08.ans.3, STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), STRIP.fld.thin.1 (filled), NOTE.note.25 | - |
| 48-S1-08-p2.jpg | S1-08 | 2 | full | press | PRED.fbr.1 (PROV), S0-05.fbr.1 (PROV), NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), STRIP.fld.thin.1 (filled), NOTE.note.25 | - |
| 49-S1-08-p3.jpg | S1-08 | 3 | caption | press | S1-08.cap.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), STRIP.fld.thin.1 (filled), NOTE.note.25 | - |
| 50-S1-08-p4.jpg | S1-08 | 4 | - | watch | STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), STRIP.fld.thin.1 (filled), NOTE.note.25 | - |
| 51-S1-08-p5.jpg | S1-08 | 5 | full | press | S1-08.fbr.1 (filled), NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), STRIP.fld.thin.1 (filled), NOTE.note.25 | - |
| 52-S1-09-p1.jpg | S1-09 | 1 | question | press | S1-09.pan.1 (filled), S1-09.ans.1, S1-09.ans.2, S1-09.ans.3, STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), STRIP.fld.thin.1 (filled), NOTE.note.25 | - |
| 53-S1-09-p2.jpg | S1-09 | 2 | full | press | S1-09.log.1, NAV.btn.5 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), STRIP.fld.thin.1 (filled), NOTE.note.25 | - |
| 54-END.jpg | end of the slice (LIM) | - | system | - | LIM.ttl.1, LIM.pan.1 (filled: the log code) | - |

Notes for the content review:
- The capture pauses the driver on every page, so step times in this run are longer than a real run; timings are reported from a separate run in docs/reviews/qa-2026-12-04-T-005-slice.md.
- 45-S1-07-p1.jpg is the true-density view DURING the hold (S1-07.cap.2 is shown by the build at that moment): the shell of red cells covers the caption, the label strip, the control bar and the monitor, so S1-07.cap.2 is not visible on screen. Logged as a defect in the QA review; the content reviewer sees the cells only.
- 24 (calm) and 25 (menu): the cockpit hull and the controller models are mixed away with the world into the calm glass colour; only the UI, the rays and the monitor stay. Logged as a defect (rest frame) in the QA review.
- 37-S1-05-p2.jpg: the figure's own magnification reads about 20 000x (FOOT.fld.mag), the same as the world's, while the strip note says the picture has a different magnification (NOTE.note.28). For the content reviewer.
- 17 to 19 and the whole of Scene 1: the strip reads 1/310 (thinning N at tier P100).
- 50-S1-08-p4.jpg: the tracer run (no reading panel by design); the tracer is a 1-pixel GL line, faint at 6 m.
- S1-06 (42, 43): the platelet highlight (outline and tick on every platelet in view) is not distinguishable at this resolution; the two bars appear in the read-out slot.
- 54-END.jpg: the end panel (LIM) while the flow keeps running behind it; the control bar still offers Skip step.
