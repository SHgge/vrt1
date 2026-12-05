# ASSETS - licence rows of every bundled asset (owner of each row: the agent that bundled it)

One row per file that ships in the build and was not written by this project's code. Code-generated (procedural) content
needs no row. A file without a row here must not ship (AGENTS.md: "no unlicensed downloads"). Checksums are SHA-256 of
the file as committed; a file that is changed (subset, converted) gets a new row that names its source row.

| File | What | Source (official) | Version | Licence | Licence file in the repo | SHA-256 | Size | Added (agent, date) |
|---|---|---|---|---|---|---|---|---|
| `src/ui/fonts/Inter-Medium.woff2` | Inter, weight 500 (text of every canvas panel: BODY, STRIP, SMALL; UI-36) | https://github.com/rsms/inter/releases/download/v4.1/Inter-4.1.zip, member `web/Inter-Medium.woff2`, unmodified (zip SHA-256 `9883fdd4a49d4fb66bd8177ba6625ef9a64aa45899767dde3d36aa425756b11e`) | 4.1 (font version 4.001;git-9221beed3) | SIL Open Font License 1.1, no Reserved Font Name | `src/ui/fonts/Inter-OFL.txt` | `0ff3e94614e1493eb556314fd247ae6c4a85a7783b4cc86be539940cf83f2a48` | 114,348 B | lesson-designer, 2026-12-03 |
| `src/ui/fonts/Inter-Bold.woff2` | Inter, weight 700 (titles, button and control names, new terms; UI-36, UI-47) | same zip, member `web/Inter-Bold.woff2`, unmodified | 4.1 (4.001;git-9221beed3) | SIL Open Font License 1.1, no Reserved Font Name | `src/ui/fonts/Inter-OFL.txt` | `fa888127b6da015b65569f0351f3b5c391ad928904951f1c20e9f8462a8d95ea` | 114,840 B | lesson-designer, 2026-12-03 |
| `src/ui/fonts/Inter-OFL.txt` | Licence text shipped beside the fonts (OFL condition 2) | same zip, member `LICENSE.txt`, unmodified | 4.1 | - | itself | `262481e844521b326f5ecd053e59b98c8b2da78c8ee1bdbb6e8174305e54935a` | 4,380 B | lesson-designer, 2026-12-03 |
| `src/assets/brand/octolearn-london-school.jpeg` | School logo "OctoLearn London School" (white mark on navy), 1,182 x 1,180 JPEG; framed print in the model room (ART_BIBLE K.1.7), decoration only, no student text depends on it | The owner's own school identity; unchanged copy of `../VRbioMicroscopeDev/src/assets/octolearnlondon.jpeg` (same SHA-256, checked 2026-12-05) | - | NOT an open licence and NOT CC0: used in this project with the owner's permission (D-019); not for reuse outside this project; anyone forking the public repository must remove or replace it | none (permission recorded in `docs/agent/DECISIONS.md` D-019) | `68b5e9f62a5818048fe697577fb69736038c2732902a4aef29a51bc1aabbbae5` | 39,441 B | main session (copied), row by cell-lookdev-artist, 2026-12-05 |

Notes
- Why Inter (BACKLOG H-02, UI_RULES UI-36): of 16 OFL sans-serif families checked on 2026-12-03 that carry all 35
  Mongolian Cyrillic letters in both cases (Ө ө Ү ү included) and every character of UI-37, Inter has the tallest capitals
  (0.728 em) and the tallest lowercase (0.546 em), and its mean advance over the SCRIPT strings (0.545 em at weight 500)
  is the 0.55 that UI_RULES C.2a planned with, so no budget gets smaller. Static weights 500 and 700 are published by the
  project itself as web fonts. Measurements: the lesson-designer hand-back of T-005 step 1a.
- Size: the two files are the full Inter character set (Latin, Greek, Cyrillic). The OFL allows a subset (Inter has no
  Reserved Font Name); a subset to the UI-37 list plus basic Latin would be about a tenth of the size. Not done yet: it
  would be a new row with its own checksum.
- School logo (D-019): drawn at load into a 512 x 512 region of the generated room atlas (ART_BIBLE K.1.7), so the file
  itself ships unchanged and costs no separate texture. If the texture budget ever asks for a smaller FILE, a 512 px
  downscale is a new row with its own checksum that names this row as its source. The repository is public: the README
  or credits page should say that the logo is not covered by the project's code licence (owner's choice of wording).

## Planned rows (candidate, not downloaded)

Nothing below is in the repository or the build. A candidate becomes a real row only after (1) the licence is read on
the official page (not a mirror or a summary), (2) the owner agrees where the licence asks for it (share-alike), (3) it
passes the criteria of ART_BIBLE K.3.9, and (4) the bundling agent adds file, checksum and size. The procedural heart in
`src/bio` is the first choice (K.3.9); these are the planned fallback for its base shape only.

| Candidate | What | Source (official) | Licence as found (NOT verified) | Obligations if used | Status |
|---|---|---|---|---|---|
| BodyParts3D heart (whole-heart part meshes) | anatomical heart surfaces from MRI of one adult, OBJ, untextured (no cadaver texture) | https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html (licence page https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html) | the database README names CC BY-SA 2.1 Japan; a secondary source reports a 2025 change to CC BY 4.0 | credit "BodyParts3D, The Database Center for Life Science"; share-alike for the adapted mesh if BY-SA still applies (owner's OK) | candidate, not downloaded |
| Z-Anatomy heart | heart objects of an open anatomy atlas derived from BodyParts3D (Blender file) | https://github.com/Z-Anatomy/The-blend | CC BY-SA 4.0 per the repository; upstream terms inherited; some other models in the atlas carry NC terms (not the heart, to be checked) | credit; share-alike for the adapted mesh (owner's OK) | candidate, not downloaded |
| NIH 3D Print Exchange anatomical heart | printable anatomical heart models | https://3d.nih.gov/entries/3DPX-000900 | per entry; not checked | per entry | candidate, not downloaded |
| Further candidates from R11 | openly licensed heart models found by realism-researcher | `docs/research/R11-cutaway-and-heart-references.md` | per R11 | per R11 | to be added after R11 |
