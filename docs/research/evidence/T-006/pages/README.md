# T-006 Scenes 2-5 (preview): every page of the preview main route (emulated XR, the student's view)

Captured 2026-12-04 14:58 +0800 (run 14:4x-14:58 +0800) by qa-verifier with `bash tools/shot.sh --label pv --timeout 1500000 dev=play preview=1 pages=1 limit=1400`
(src/dev/page-capture.js: the playthrough driver of src/dev/scene-play.js is held at every new page until the frame is on
disk; in Scenes 2-4 also "Calm view" at the first page of S2-01, S3-03 and S4-04 and "Back to menu" at S4-04). Route `main`
with `preview=1`, right hand, seed 1, eye height 1.20 m (seated design eye E), 1280 x 800 headset frame of the IWER
emulator (one eye), published at 960 px wide, JPEG quality 72. The run played Scenes 0-1 first (frames 001-054, not published
here: the same pages as docs/research/evidence/T-005/pages/); the numbering is the run's, so this set starts at 055.

Code: HEAD e03b0e9 (src/ identical to 09aab99, the merged preview release of PR #3) plus the qa-verifier's uncommitted dev-only files
(src/dev/page-capture.js, audit-run.js, audit.js); no other file was modified. Re-run the command above for the current state.

What the frames are NOT: legibility, stereo scale, comfort and colour on the headset are device checks; the emulator draws
one eye of the desktop window. The controllers sit where the driver holds them.

Playthrough: ok=True, 50 step records, wall 478.6 s, errors [], stuck []; statuses: done, not offered; noAction: 0.

Columns: file -> step id, page number of the step (the engine's page counter; two captures may share it when the view changes
without a new page), panel shown, page type of the hint ladder, SCRIPT row ids of the text on screen (reverse lookup of
src/lesson/strings.js; "(filled)" = a template row with its value; the three bar words BAR.btn.1-3 are on every frame and not
repeated; "(PROV)" = still provisional in SCRIPT/META). "Unmatched" = drawn Cyrillic text that is no row of the table.

| File | Step | Page | Panel | Type | SCRIPT rows on screen | Unmatched |
|---|---|---|---|---|---|---|
| 055-C1-01-p1.jpg | C1-01 | 1 | pause | watch | C1-01.ttl.1 (PROV), C1-01.pan.1, STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.1, STRIP.fld.thin.1 (filled) | - |
| 056-C1-01-p2.jpg | C1-01 | 2 | pause | press | C1-01.ttl.1 (PROV), C1-01.pan.1, NAV.btn.3 (PROV), MENU.menu.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.1, STRIP.fld.thin.1 (filled) | - |
| 057-S2-01-p1.jpg | S2-01 | 1 | caption | find | S2-01.cap.1, STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), STRIP.fld.thin.1 (filled), NOTE.note.12 | - |
| 058-S2-01-p1-calm.jpg | S2-01 calm view (bar "Calm view" pressed) | 1 | calm | find | CALM.ttl.1 (PROV), CALM.pan.1, NAV.btn.3 (PROV), MENU.menu.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.1 | - |
| 059-S2-01-p2.jpg | S2-01 | 2 | caption | press | S2-01.fbr.1, NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), STRIP.fld.thin.1 (filled), NOTE.note.23 (filled) (PROV) | - |
| 060-S2-01-p3.jpg | S2-01 | 3 | caption | press | S2-01.fbr.2, NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), STRIP.fld.thin.1 (filled), NOTE.note.12 | - |
| 061-S2-02-p1.jpg | S2-02 | 1 | cards | predict | S2-02.pan.1, S2-02.card.1, S2-02.card.2, S2-02.card.3, STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), STRIP.fld.thin.1 (filled), NOTE.note.23 (filled) (PROV) | - |
| 062-S2-02-p2.jpg | S2-02 | 2 | cards | press | PRED.fbr.1 (PROV), S0-05.fbr.1 (PROV), S2-02.card.1, S2-02.card.2, S2-02.card.3, NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), STRIP.fld.thin.1 (filled), NOTE.note.12 | - |
| 063-S2-03-p1.jpg | S2-03 | 1 | full | press | S2-03.pan.1, NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), STRIP.fld.thin.1 (filled), NOTE.note.23 (filled) (PROV) | - |
| 064-S2-03-p2.jpg | S2-03 | 2 | caption | press | S2-03.cap.1 (filled), STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), STRIP.fld.thin.1 (filled), NOTE.note.5 (filled) | - |
| 065-S2-03-p3.jpg | S2-03 | 3 | caption | watch | S2-03.cap.1 (filled), STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.4 (filled), NOTE.note.7 | - |
| 066-S2-03-p4.jpg | S2-03 | 4 | figure | press | FOOT.fld.scale (filled) (PROV), FOOT.fld.mag (filled), S2-03.fig.1, NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), STRIP.fld.thin.1 (filled), NOTE.note.5 (filled) | - |
| 067-S2-03-p5.jpg | S2-03 | 5 | figure | press | FOOT.fld.scale (filled) (PROV), FOOT.fld.mag (filled), S2-03.fig.2, NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), STRIP.fld.thin.1 (filled), NOTE.note.14 | - |
| 068-S2-03-p6.jpg | S2-03 | 6 | caption | press | S2-03.cap.4, NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), STRIP.fld.thin.1 (filled), NOTE.note.12 | - |
| 069-S2-04-p1.jpg | S2-04 | 1 | caption | watch | S2-04.cap.3, STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.2, NOTE.note.15 | - |
| 070-S2-04-p2.jpg | S2-04 | 2 | full | press | S2-04.pan.1, S2-04.btn.1, STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.7, NOTE.note.17 | - |
| 071-S2-04-p3.jpg | S2-04 | 3 | caption | find | S2-04.cap.1, STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.7, NOTE.note.17 | - |
| 072-S2-04-p4.jpg | S2-04 | 4 | caption | find | S2-04.cap.2, STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.7, NOTE.note.27 | - |
| 073-S2-04-p5.jpg | S2-04 | 5 | caption | press | S2-04.fbr.1, NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.7, NOTE.note.14 | - |
| 074-S2-04-p6.jpg | S2-04 | 6 | full | press | S2-04.fbr.2, S2-04.btn.2, STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.7, NOTE.note.17 | - |
| 075-S2-04-p7.jpg | S2-04 | 7 | full | press | S2-04.pan.2, NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), STRIP.fld.thin.1 (filled), NOTE.note.12 | - |
| 076-S2-05-p1.jpg | S2-05 | 1 | caption | press | S2-05.cap.1, STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), NOTE.note.27 | - |
| 077-S2-05-p2.jpg | S2-05 | 2 | caption | watch | S2-05.cap.1, STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.4 (filled), NOTE.note.27 | - |
| 078-S2-05-p3.jpg | S2-05 | 3 | caption | press | S2-05.cap.2, STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), NOTE.note.27 | - |
| 079-S2-05-p4.jpg | S2-05 | 4 | caption | watch | S2-05.cap.2, STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.4 (filled), NOTE.note.12 | - |
| 080-S2-05-p5.jpg | S2-05 | 5 | caption | press | S2-05.cap.3 (PROV), NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), NOTE.note.27 | - |
| 081-S2-05-p6.jpg | S2-05 | 6 | caption | press | S2-05.cap.4 (PROV), NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), NOTE.note.12 | - |
| 082-S2-05-p7.jpg | S2-05 | 7 | figure | press | FOOT.fld.scale (filled) (PROV), FOOT.fld.mag (filled), NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), NOTE.note.27 | - |
| 083-S2-05-p8.jpg | S2-05 | 8 | full | press | S2-05.pan.1 (filled), NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), NOTE.note.12 | - |
| 084-S2-06-p1.jpg | S2-06 | 1 | caption | press | S2-06.cap.1, STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), NOTE.note.27 | - |
| 085-S2-06-p2.jpg | S2-06 | 2 | caption | watch | S2-06.cap.1, STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.4 (filled), NOTE.note.7 | - |
| 086-S2-06-p3.jpg | S2-06 | 3 | figure | press | FOOT.fld.scale (filled) (PROV), FOOT.fld.mag (filled), S2-06.pan.1, NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), NOTE.note.27 | - |
| 087-S2-06-p4.jpg | S2-06 | 4 | full | press | S2-06.pan.2 (PROV), NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), NOTE.note.12 | - |
| 088-S2-06-p5.jpg | S2-06 | 5 | figure | press | FOOT.fld.scale (filled) (PROV), FOOT.fld.mag (filled), S2-06.cap.2 (PROV), NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), NOTE.note.27 | - |
| 089-S2-07-p1.jpg | S2-07 | 1 | cards | press | S2-07.pan.1, S2-07.card.1, S2-07.card.2, S2-07.card.3, S2-07.card.4, S2-07.btn.1, STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), STRIP.fld.thin.1 (filled), NOTE.note.12 | - |
| 090-S2-07-p1.jpg | S2-07 | 1 | cards | press | S2-07.pan.1, S2-07.card.1, S2-07.card.2, S2-07.card.3, S2-07.card.4, S2-07.btn.1, STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), STRIP.fld.thin.1 (filled), NOTE.note.12 | - |
| 091-S2-07-p2.jpg | S2-07 | 2 | figure | watch | S2-07.call.2, S2-07.fig.1, STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), STRIP.fld.thin.1 (filled), NOTE.note.12 | 0.40-27.94-Доржийн зам |
| 092-S2-07-p2.jpg | S2-07 | 2 | figure | watch | S2-07.call.2, S2-07.fig.1, STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), STRIP.fld.thin.1 (filled), NOTE.note.12 | 0.60-27.94-Доржийн зам |
| 093-S2-07-p2.jpg | S2-07 | 2 | figure | watch | S2-07.call.2, S2-07.fig.1, STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), STRIP.fld.thin.1 (filled), NOTE.note.12 | 0.80-27.94-Доржийн зам |
| 094-S2-07-p2.jpg | S2-07 | 2 | figure | watch | S2-07.call.2, S2-07.fig.1, NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), STRIP.fld.thin.1 (filled), NOTE.note.12 | 1.00-27.94-Доржийн зам |
| 095-S2-07-p3.jpg | S2-07 | 3 | figure | press | S2-07.call.2, S2-07.fig.1, NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), STRIP.fld.thin.1 (filled), NOTE.note.23 (filled) (PROV) | 1.00-27.94-Доржийн зам |
| 096-S2-07-p4.jpg | S2-07 | 4 | full | press | S2-07.pan.2, NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), STRIP.fld.thin.1 (filled), NOTE.note.12 | - |
| 097-S2-07-p5.jpg | S2-07 | 5 | full | press | S2-07.pan.3, NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), STRIP.fld.thin.1 (filled), NOTE.note.23 (filled) (PROV) | - |
| 098-S2-08-p1.jpg | S2-08 | 1 | question | press | S2-08.pan.1 (filled), S2-08.ans.1, S2-08.ans.2, S2-08.ans.3, STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), STRIP.fld.thin.1 (filled), NOTE.note.12 | - |
| 099-S2-08-p2.jpg | S2-08 | 2 | full | press | S2-08.log.1, NAV.btn.5 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), STRIP.fld.thin.1 (filled), NOTE.note.23 (filled) (PROV) | - |
| 100-S2-09-p1.jpg | S2-09 | 1 | question | predict | S2-09.pan.1, S2-09.ans.1, S2-09.ans.2, S2-09.ans.3, STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), STRIP.fld.thin.1 (filled), NOTE.note.12 | - |
| 101-S2-09-p2.jpg | S2-09 | 2 | full | press | PRED.fbr.1 (PROV), S0-05.fbr.1 (PROV), NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), STRIP.fld.thin.1 (filled), NOTE.note.23 (filled) (PROV) | - |
| 102-S2-09-p3.jpg | S2-09 | 3 | figure | press | S2-09.fig.1, STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), STRIP.fld.thin.1 (filled), NOTE.note.12 | - |
| 103-S2-09-p4.jpg | S2-09 | 4 | figure | watch | S2-09.fig.1, STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), STRIP.fld.thin.1 (filled), NOTE.note.12 | - |
| 104-S2-09-p4.jpg | S2-09 | 4 | figure | watch | S2-09.fig.1, STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), STRIP.fld.thin.1 (filled), NOTE.note.12 | - |
| 105-S2-09-p4.jpg | S2-09 | 4 | figure | watch | S2-09.fig.1, STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), STRIP.fld.thin.1 (filled), NOTE.note.12 | - |
| 106-S2-09-p5.jpg | S2-09 | 5 | full | press | S2-09.fbr.1 (filled), NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), STRIP.fld.thin.1 (filled), NOTE.note.23 (filled) (PROV) | - |
| 107-S3-01-p1.jpg | S3-01 | 1 | full | press | S3-01.ttl.1, S3-01.pan.1 (PROV), S3-01.btn.1, S3-01.btn.2, STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), STRIP.fld.thin.1 (filled), NOTE.note.23 (filled) (PROV) | - |
| 108-S3-02-p1.jpg | S3-02 | 1 | cards | predict | S3-02.pan.1 (PROV), S3-02.card.1, S3-02.card.2, S3-02.card.3, STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), STRIP.fld.thin.1 (filled), NOTE.note.25 | - |
| 109-S3-02-p2.jpg | S3-02 | 2 | cards | press | PRED.fbr.1 (PROV), S0-05.fbr.1 (PROV), S3-02.card.1, S3-02.card.2, S3-02.card.3, NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), STRIP.fld.thin.1 (filled), NOTE.note.25 | - |
| 110-S3-03-p1.jpg | S3-03 | 1 | caption | press | S3-03.cap.1, STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), STRIP.fld.thin.1 (filled), NOTE.note.25 | - |
| 111-S3-03-p1-calm.jpg | S3-03 calm view (bar "Calm view" pressed) | 1 | calm | press | CALM.ttl.1 (PROV), CALM.pan.1, NAV.btn.3 (PROV), MENU.menu.1 (PROV), CALM.btn.1, STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.1 | - |
| 112-S3-03-p2.jpg | S3-03 | 2 | caption | watch | S3-03.cap.2 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.8, STRIP.fld.thin.1 (filled), NOTE.note.19 (PROV) | - |
| 113-S3-03-p3.jpg | S3-03 | 3 | caption | find | S3-03.cap.3, STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.3 (filled) (PROV), STRIP.fld.thin.1 (filled), NOTE.note.23 (filled) (PROV) | - |
| 114-S3-03-p4.jpg | S3-03 | 4 | caption | press | S3-03.fbr.1 (PROV), NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.5 (filled) (PROV), NOTE.note.26 (filled) (PROV) | - |
| 115-S3-03-p5.jpg | S3-03 | 5 | full | press | S3-03.fbr.2 (filled), NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.5 (filled) (PROV), NOTE.note.20 | - |
| 116-S3-04-p1.jpg | S3-04 | 1 | caption | press | S3-04.cap.1, S3-04.cap.2, STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.5 (filled) (PROV), NOTE.note.21 | - |
| 117-S3-04-p2.jpg | S3-04 | 2 | caption | watch | S3-04.cap.1, S3-04.cap.2, STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.5 (filled) (PROV), NOTE.note.7 | - |
| 118-S3-04-p3.jpg | S3-04 | 3 | caption | find | S3-04.cap.3, STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.5 (filled) (PROV), NOTE.note.7 | - |
| 119-S3-04-p4.jpg | S3-04 | 4 | caption | press | S3-04.fbr.1, NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.5 (filled) (PROV), NOTE.note.6 (filled) | - |
| 120-S3-05-p1.jpg | S3-05 | 1 | caption | press | S3-05.cap.1, STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.5 (filled) (PROV), NOTE.note.21 | - |
| 121-S3-05-p2.jpg | S3-05 | 2 | caption | watch | S3-05.cap.2, NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.5 (filled) (PROV), NOTE.note.7 | - |
| 122-S3-05-p3.jpg | S3-05 | 3 | caption | press | S3-05.cap.2, NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.5 (filled) (PROV), NOTE.note.25 | - |
| 123-S3-05-p4.jpg | S3-05 | 4 | caption | press | S3-05.cap.3, NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.5 (filled) (PROV), NOTE.note.6 (filled) | - |
| 124-S3-05-p5.jpg | S3-05 | 5 | caption | press | S3-05.cap.4, NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.5 (filled) (PROV), NOTE.note.21 | - |
| 125-S3-06-p1.jpg | S3-06 | 1 | full | press | S3-06.pan.1, NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.5 (filled) (PROV), NOTE.note.25 | - |
| 126-S3-06-p2.jpg | S3-06 | 2 | cards | predict | S3-06.pan.2, S3-06.card.1, S3-06.card.2, S3-06.card.3, STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.5 (filled) (PROV), NOTE.note.6 (filled) | - |
| 127-S3-06-p3.jpg | S3-06 | 3 | cards | press | PRED.fbr.1 (PROV), S0-05.fbr.1 (PROV), S3-06.card.1, S3-06.card.2, S3-06.card.3, NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.5 (filled) (PROV), NOTE.note.21 | - |
| 128-S3-06-p4.jpg | S3-06 | 4 | caption | press | S3-06.h1.1, STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.6 (PROV), NOTE.note.11 | - |
| 129-S3-06-p5.jpg | S3-06 | 5 | caption | press | S3-06.cap.1, STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.6 (PROV), NOTE.note.11 | - |
| 130-S3-06-p6.jpg | S3-06 | 6 | caption | press | S3-06.cap.2, STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.6 (PROV), NOTE.note.11 | - |
| 131-S3-06-p7.jpg | S3-06 | 7 | caption | press | S3-06.cap.3, NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.6 (PROV), NOTE.note.11 | - |
| 132-S3-06-p8.jpg | S3-06 | 8 | full | press | S3-06.fbr.1 (filled), NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.6 (PROV), NOTE.note.11 | - |
| 133-S3-06-p9.jpg | S3-06 | 9 | question | press | S3-06.pan.3 (PROV), S3-06.ans.1 (filled), S3-06.ans.2, STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.6 (PROV), NOTE.note.11 | - |
| 134-S3-06-p10.jpg | S3-06 | 10 | full | press | S3-06.fbr.2, NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.6 (PROV), NOTE.note.11 | - |
| 135-S3-07-p1.jpg | S3-07 | 1 | question | press | S3-07.pan.1 (filled), S3-07.ans.1, S3-07.ans.2, S3-07.ans.3, STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.6 (PROV), NOTE.note.11 | - |
| 136-S3-07-p2.jpg | S3-07 | 2 | full | press | S3-07.log.1, NAV.btn.5 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.6 (PROV), NOTE.note.11 | - |
| 137-S3-07-p3.jpg | S3-07 | 3 | full | press | NAV.fbr.1 (PROV), S3-07.btn.1, NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.6 (PROV), NOTE.note.11 | - |
| 138-C2-01-p1.jpg | C2-01 | 1 | pause | watch | C1-01.ttl.1 (PROV), C2-01.pan.1, CALM.pan.3, S3-05.cap.4, S3-91.pan.4, STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.1 | - |
| 139-C2-01-p2.jpg | C2-01 | 2 | pause | press | C1-01.ttl.1 (PROV), C2-01.pan.1, CALM.pan.3, S3-05.cap.4, S3-91.pan.4, NAV.btn.3 (PROV), MENU.menu.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.1 | - |
| 140-C2-01-p3.jpg | C2-01 | 3 | pause | press | C1-01.ttl.1 (PROV), C2-01.pan.2, CALM.pan.3, S3-05.cap.4, S3-91.pan.4, NAV.btn.3 (PROV), MENU.menu.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.1 (PROV), STRIP.fld.time.1 | - |
| 141-S4-01-p1.jpg | S4-01 | 1 | full | press | S4-01.pan.1 (filled), NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.3, STRIP.fld.time.7, NOTE.note.8 | - |
| 142-S4-01-p2.jpg | S4-01 | 2 | caption | find | S4-01.cap.1, STRIP.fld.mag (filled), STRIP.fld.scale.3, STRIP.fld.time.7, NOTE.note.28 | - |
| 143-S4-01-p3.jpg | S4-01 | 3 | full | press | S4-01.fbr.1, NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.3, STRIP.fld.time.7, NOTE.note.8 | - |
| 144-S4-02-p1.jpg | S4-02 | 1 | full | press | S4-02.pan.1, NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.3, STRIP.fld.time.7, NOTE.note.28 | - |
| 145-S4-02-p2.jpg | S4-02 | 2 | cards | predict | S4-02.pan.2, S4-02.card.1, S4-02.card.2, S4-02.card.3, STRIP.fld.mag (filled), STRIP.fld.scale.3, STRIP.fld.time.7, NOTE.note.8 | - |
| 146-S4-02-p3.jpg | S4-02 | 3 | cards | press | PRED.fbr.1 (PROV), S0-05.fbr.1 (PROV), S4-02.card.1, S4-02.card.2, S4-02.card.3, NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.3, STRIP.fld.time.7, NOTE.note.28 | - |
| 147-S4-02-p4.jpg | S4-02 | 4 | full | press | S4-02.fbr.1 (filled), NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.3, STRIP.fld.time.7, NOTE.note.8 | - |
| 148-S4-03-p1.jpg | S4-03 | 1 | full | press | S4-03.pan.1, NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.3, STRIP.fld.time.7, NOTE.note.28 | - |
| 149-S4-03-p2.jpg | S4-03 | 2 | caption | find | S4-03.cap.1, STRIP.fld.mag (filled), STRIP.fld.scale.3, STRIP.fld.time.7, NOTE.note.8 | - |
| 150-S4-03-p3.jpg | S4-03 | 3 | caption | find | S4-03.cap.1, STRIP.fld.mag (filled), STRIP.fld.scale.3, STRIP.fld.time.7, NOTE.note.28 | - |
| 151-S4-03-p4.jpg | S4-03 | 4 | caption | find | S4-03.cap.1, STRIP.fld.mag (filled), STRIP.fld.scale.3, STRIP.fld.time.7, NOTE.note.8 | - |
| 152-S4-03-p5.jpg | S4-03 | 5 | caption | find | S4-03.cap.1, STRIP.fld.mag (filled), STRIP.fld.scale.3, STRIP.fld.time.7, NOTE.note.28 | - |
| 153-S4-03-p6.jpg | S4-03 | 6 | caption | find | S4-03.cap.1, STRIP.fld.mag (filled), STRIP.fld.scale.3, STRIP.fld.time.7, NOTE.note.8 | - |
| 154-S4-03-p7.jpg | S4-03 | 7 | caption | press | S4-03.fbr.1, NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.3, STRIP.fld.time.7, NOTE.note.8 | - |
| 155-S4-04-p1.jpg | S4-04 | 1 | full | press | S4-04.pan.1, NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.3, STRIP.fld.time.7, NOTE.note.8 | - |
| 156-S4-04-p1-calm.jpg | S4-04 calm view (bar "Calm view" pressed) | 1 | calm | press | CALM.ttl.1 (PROV), CALM.pan.3, S3-05.cap.4, S3-91.pan.4, NAV.btn.3 (PROV), MENU.menu.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.3, STRIP.fld.time.1 | - |
| 157-S4-04-p1-menu.jpg | S4-04 menu (bar "Back to menu" pressed) | 1 | menu | press | NAV.btn.3 (PROV), MENU.menu.1 (PROV), MENU.menu.2 (PROV), MENU.menu.16 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.3, STRIP.fld.time.1 | - |
| 158-S4-04-p2.jpg | S4-04 | 2 | caption | find | S4-04.cap.1, STRIP.fld.mag (filled), STRIP.fld.scale.3, STRIP.fld.time.7, NOTE.note.8 | - |
| 159-S4-04-p3.jpg | S4-04 | 3 | caption | press | S4-04.cap.2, STRIP.fld.mag (filled), STRIP.fld.scale.3, STRIP.fld.time.7, NOTE.note.8 | - |
| 160-S4-04-p4.jpg | S4-04 | 4 | full | press | S4-04.fbr.1, NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.3, STRIP.fld.time.7, NOTE.note.8 | - |
| 161-S4-04-p5.jpg | S4-04 | 5 | caption | press | S4-04.cap.3, NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.3, STRIP.fld.time.7, NOTE.note.8 | - |
| 162-S4-05-p1.jpg | S4-05 | 1 | full | press | S4-05.pan.1, NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.3, STRIP.fld.time.7, NOTE.note.8 | - |
| 163-S4-05-p2.jpg | S4-05 | 2 | caption | find | S4-05.cap.1, STRIP.fld.mag (filled), STRIP.fld.scale.3, STRIP.fld.time.7, NOTE.note.8 | - |
| 164-S4-05-p3.jpg | S4-05 | 3 | caption | press | S4-05.cap.2, STRIP.fld.mag (filled), STRIP.fld.scale.3, STRIP.fld.time.7, NOTE.note.8 | - |
| 165-S4-05-p4.jpg | S4-05 | 4 | caption | press | S4-05.fbr.1, NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.3, STRIP.fld.time.7, NOTE.note.8 | - |
| 166-S4-06-p1.jpg | S4-06 | 1 | caption | press | S4-06.cap.0, STRIP.fld.mag (filled), STRIP.fld.scale.3, STRIP.fld.time.7, NOTE.note.25 | - |
| 167-S4-06-p2.jpg | S4-06 | 2 | caption | watch | S4-06.cap.0, STRIP.fld.mag (filled), STRIP.fld.scale.3, STRIP.fld.time.7, NOTE.note.25 | - |
| 168-S4-06-p3.jpg | S4-06 | 3 | caption | press | S4-06.cap.1, NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.3, STRIP.fld.time.7, NOTE.note.8 | - |
| 169-S4-06-p4.jpg | S4-06 | 4 | figure | press | NOTE.call.4, NOTE.call.3, S4-06.fig.1, NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.3, STRIP.fld.time.7, NOTE.note.28 | saved-0.4-Цус авдаг |
| 170-S4-06-p5.jpg | S4-06 | 5 | figure | press | NOTE.call.4, NOTE.call.3, S4-06.call.1 (PROV), S4-06.pan.1 (PROV), NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.3, STRIP.fld.time.7, NOTE.note.25 | scar-0.4-Цус авдаг |
| 171-S4-06-p6.jpg | S4-06 | 6 | full | press | S4-06.pan.2, NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.3, STRIP.fld.time.7, NOTE.note.8 | - |
| 172-S4-07-p1.jpg | S4-07 | 1 | question | predict | S4-07.pan.1, S4-07.ans.1, S4-07.ans.2, S4-07.ans.3, STRIP.fld.mag (filled), STRIP.fld.scale.3, STRIP.fld.time.7, NOTE.note.8 | - |
| 173-S4-07-p2.jpg | S4-07 | 2 | full | press | PRED.fbr.1 (PROV), S0-05.fbr.1 (PROV), S4-07.btn.1, STRIP.fld.mag (filled), STRIP.fld.scale.3, STRIP.fld.time.7, NOTE.note.8 | - |
| 174-S4-07-p3.jpg | S4-07 | 3 | figure | press | NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.3, STRIP.fld.time.7, NOTE.note.8 | - |
| 175-S4-07-p4.jpg | S4-07 | 4 | full | press | S4-07.pan.2 (filled), NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.3, STRIP.fld.time.7, NOTE.note.8 | - |
| 176-S4-07-p5.jpg | S4-07 | 5 | figure | press | NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.3, STRIP.fld.time.7, NOTE.note.8 | - |
| 177-S4-07-p6.jpg | S4-07 | 6 | full | press | S4-07.pan.3, NAV.btn.1 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.3, STRIP.fld.time.7, NOTE.note.8 | - |
| 178-S4-08-p1.jpg | S4-08 | 1 | question | press | S4-08.pan.1 (filled), S4-08.ans.1, S4-08.ans.2, S4-08.ans.3, STRIP.fld.mag (filled), STRIP.fld.scale.3, STRIP.fld.time.7, NOTE.note.8 | - |
| 179-S4-08-p2.jpg | S4-08 | 2 | full | press | S4-08.log.1, NAV.btn.5 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.3, STRIP.fld.time.7, NOTE.note.8 | - |
| 180-S4-09-p1.jpg | S4-09 | 1 | figure | press | FOOT.fld.scale (filled) (PROV), FOOT.fld.mag (filled), S4-09.pan.1, S4-09.btn.1, STRIP.fld.mag (filled), STRIP.fld.scale.3, STRIP.fld.time.7, NOTE.note.8 | - |
| 181-S4-09-p2.jpg | S4-09 | 2 | figure | press | FOOT.fld.scale (filled) (PROV), FOOT.fld.mag (filled), S4-09.pan.1, NAV.btn.2 (PROV), STRIP.fld.mag (filled), STRIP.fld.scale.3, STRIP.fld.time.7, NOTE.note.8 | - |
| 182-S5-01-p1.jpg | S5-01 | 1 | cards | find | S5-01.pan.1, S5-01.card.3, S5-01.card.1, S5-01.card.4, S5-01.card.2 (PROV) | - |
| 183-S5-01-p1.jpg | S5-01 | 1 | cards | find | S5-01.pan.1, S5-01.card.3, S5-01.card.1, S5-01.card.4, S5-01.card.2 (PROV) | - |
| 184-S5-01-p1.jpg | S5-01 | 1 | cards | find | S5-01.pan.1, S5-01.card.3, S5-01.card.1, S5-01.card.4, S5-01.card.2 (PROV) | - |
| 185-S5-01-p1.jpg | S5-01 | 1 | cards | find | S5-01.pan.1, S5-01.card.3, S5-01.card.1, S5-01.card.4, S5-01.card.2 (PROV) | - |
| 186-S5-01-p2.jpg | S5-01 | 2 | cards | press | S5-01.pan.1, S5-01.card.3, S5-01.card.1, S5-01.card.4, S5-01.card.2 (PROV), NAV.btn.1 (PROV) | - |
| 187-S5-02-p1.jpg | S5-02 | 1 | question | press | S5-02.pan.1 (PROV), S5-02.ans.1 (filled), S5-02.ans.2, S5-02.ans.3 | - |
| 188-S5-02-p2.jpg | S5-02 | 2 | full | press | S5-02.fbr.1 (filled), S3-07.btn.1, NAV.btn.1 (PROV) | - |
| 189-S5-03-p1.jpg | S5-03 | 1 | cards | press | S5-03.pan.1, S5-03.card.1, S5-03.card.2, S5-03.card.3 | - |
| 190-S5-03-p2.jpg | S5-03 | 2 | full | press | S5-03.fbr.1, NAV.btn.1 (PROV) | - |
| 191-S5-04-p1.jpg | S5-04 | 1 | full | press | S5-04.ttl.1 (PROV), S5-04.pan.1, NAV.btn.4 (PROV), NAV.btn.1 (PROV) | - |
| 192-END.jpg | end of the lesson (after S5-04 "finish") | - | system | - | finish panel | - |

Notes for the content review (qa-verifier, after looking at every frame of Scenes 2-5):
- 071-S2-04-p3: the droplet page ('aim at each droplet') shows NO cell block: the block frame appears only at state MACROPHAGE, 3 s after the 'go in' fade has ended (src/sim/lesion-meshes.js:613-615, MONOCYTE.enterSeconds 3), so it pops into view without a fade (072 shows it). QA M-2.
- 074-S2-04-p6: the full page S2-04.fbr.2 ('this is a white cell that swallowed fat') covers the cell block it names; only the block's top shows above the panel. QA M-3.
- 061, 066, 070, 075, 174, 184, 191, END: a world callout ('cut open, colour added': UI_Callout_WallWindow in Scene 2, the model's callout in Scenes 4-5) stands on the top-right corner of full / figure / question panels. QA m-1.
- 119-S3-04-p4: after the fibrin scan the scan plate is EMPTY: the still copy of the net is not built (src/scenes/world3.js:174-190 maps 'net' to no cell). SCENES S3-04 teaches the net on the plate. QA M-4.
- 081, 083, 086, 088 (window block lifted, flow hidden, nothing moving): the strip's time value says '5 000x udaan' (slow motion). QA m-6 (needs decision).
- 089-097 (S2-07 to S2-09): the deposit face at age 52 fills the forward view (the open composition item of the sim hand-back); no grey haze (science review asked for one). For bio / art.
- 148-153 (S4-03): no wire progress is legible on the angiogram at this size; the hold's progress is on the control only. Device check.
- 184-191 and END (Scene 5): Scene 4's guide-wire line and the model callout stay in view through the debrief (the room is still, as SCENES says; the callout floats over the panel edge).
- Calm views 058 (S2-01), 111 (S3-03: 'as a diagram' offered on the left), 156 (S4-04) and the menu 157: the world is gone behind the calm glass, the cockpit, bar, monitor PAUSED, devices and strip ('Zogsson') stay.
