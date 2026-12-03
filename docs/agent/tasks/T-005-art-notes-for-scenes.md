# T-005 art notes for src/scenes and src/ui (from cell-lookdev-artist, 2026-12-04, commit 3826ca4)

For the lesson-designer. Facts come from FACTS (F-156, F-177); sizes without a FACTS row wait for the
biomedical-content-expert (asked: P0 object sizes, heart base stubs).

## Scene 1

- S1-06 platelet rings: in `src/scenes/world1.js`, after `createScene1Flow`, before warmUp:
  `createCellMarks(flow.meshes.filter((m) => m.userData.flow && m.userData.flow.kind === 'platelet'));`
  (import from `../bio/marks.js`). `setCellHighlight` then drives rim and rings. Cost +4 draws per frame in S1-06.
- S1-07 hold: draw the UI plates over the shell (`depthTest: false` or a later render order) - a cell at a zone edge can
  overlap a plate's padding by about 1 degree; the strip's thinning value reads «1/1» during the hold.
- P0 grey outline beside the hanging red cell (src/ui `objectPicture`): Panel Text Dim `#B9C1C9`, never cyan, line >=
  0.15 degree (3.3 mm at 1.25 m), no fill, `toneMapped: false`, takes the world fade, at the cell's distance, beside it,
  real size (sizes need FACTS rows first). The hanging cell is `createScanPlateMeshes().rbc`.
- M-5 neutrophil nucleus (`src/ui/pictures.js` `nucleusPicture('lobed')` and the neutrophil in `stainPicture`): ONE
  nucleus - 3 lobes (ellipses about 0.11s x 0.09s) joined by thin bridges (about 0.03s wide, round caps) 1-2 and 2-3;
  pass 1 lobes + bridges in the outline colour with doubled line width, pass 2 fill the same shapes in `#6f5aa8`. Never
  stroke each lobe separately.

## Scene 0 (`src/scenes/world0.js`, `strip-values.js`)

Shared rule: everything 1.5-2 m from the eye, behind the UI shell; any part that must hide behind a full panel spans
-3 to +8 degrees of elevation (panel top +9.5 minus 1.5 for a head moved 0.15 m).

- Mark 0, heart (B-2, M-9, F-177): recommended a 2x model, 12 : 8 : 6 -> 24 x 16 x 12 cm, strip `MAG_MARKS[0] = 2`,
  «2×» and STRIP.fld.scale.6 «1 м=50 см» (alternative: true size with «1×»). Rounded cone (lathe), long axis about 40
  degrees from vertical, apex down and to the student's right; two atrial lumps (right atrium on the student's left);
  aorta and pulmonary trunk as short stubs (sizes need FACTS rows). Fat-filled grooves in pale fat yellow (front groove
  between the ventricles, the groove round the base). Arteries in the grooves, paler than the muscle: left main trunk
  (about 1-2 cm at 2x) from the aortic root into the LAD (down the front groove to the apex) and the circumflex (round
  the base to the right and back); the RCA in the base groove on the student's left; diameter at 2x about 9 mm (F-156).
  Muscle matte muted rose (roughness about 0.85), not arterial red. Centre about (0, 1.27, -1.6), about +2.5 degrees:
  spans -1.3 to +8.0 degrees. Recompute `arteryTargets`. Read it larger by contrast (plinth or dark back disc, darker
  room), not size. The realistic heart (BACKLOG H-22) comes later; this fixes size, proportion and placement now.
- Mark 1, 10x (B-1): artery 3 cm lumen + 7.5 mm wall = 4.5 cm outer (F-156) on a heart surface at 10x (curvature radius
  about 0.4-0.6 m); surface patch at 1.6-2.2 m filling the world window, artery diagonal in a pale-yellow fatty groove.
  The 0.45 m-radius cylinder goes.
- Mark 2, 100x (B-1, M-3): lumen 30 cm, wall 7.5 cm, 45 cm outer; end-on cut ring at about 1.8 m (about 14 degrees),
  the vessel running into the fog; lumen filled with opaque lit Blood Scarlet `#A8201A`; no dark plug (`0x5a1410` reads
  as a clot); wall pale ivory, untinted. The 2.4 m tunnel around the cockpit goes.
- Mark 3, 1000x (B-1, M-2): field at about 1.55 m; cells 7.8 mm (dots, about 4.4 px); thin smear, nearly touching,
  centre spacing 1.0-1.2 cm (else the strip shows «1/N»); painted once at boot into a 2048 x 2048 canvas without mipmaps
  (16 MiB; 1024 if tight); pink disc with a paler centre on Slide Pale `#E6E2DA`; soft field edge painted inside the
  canvas (radius about 0.75 m, fade over the outer 12 %); cyan ring about 0.8 degree radius, stroke >= 0.15 degree,
  5 mm in front of the field around the cell in `ringDir`.
