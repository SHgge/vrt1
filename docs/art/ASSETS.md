# ASSETS - licence rows of every bundled asset (owner of each row: the agent that bundled it)

One row per file that ships in the build and was not written by this project's code. Code-generated (procedural) content
needs no row. A file without a row here must not ship (AGENTS.md: "no unlicensed downloads"). Checksums are SHA-256 of
the file as committed; a file that is changed (subset, converted) gets a new row that names its source row.

| File | What | Source (official) | Version | Licence | Licence file in the repo | SHA-256 | Size | Added (agent, date) |
|---|---|---|---|---|---|---|---|---|
| `src/ui/fonts/Inter-Medium.woff2` | Inter, weight 500 (text of every canvas panel: BODY, STRIP, SMALL; UI-36) | https://github.com/rsms/inter/releases/download/v4.1/Inter-4.1.zip, member `web/Inter-Medium.woff2`, unmodified (zip SHA-256 `9883fdd4a49d4fb66bd8177ba6625ef9a64aa45899767dde3d36aa425756b11e`) | 4.1 (font version 4.001;git-9221beed3) | SIL Open Font License 1.1, no Reserved Font Name | `src/ui/fonts/Inter-OFL.txt` | `0ff3e94614e1493eb556314fd247ae6c4a85a7783b4cc86be539940cf83f2a48` | 114,348 B | lesson-designer, 2026-12-03 |
| `src/ui/fonts/Inter-Bold.woff2` | Inter, weight 700 (titles, button and control names, new terms; UI-36, UI-47) | same zip, member `web/Inter-Bold.woff2`, unmodified | 4.1 (4.001;git-9221beed3) | SIL Open Font License 1.1, no Reserved Font Name | `src/ui/fonts/Inter-OFL.txt` | `fa888127b6da015b65569f0351f3b5c391ad928904951f1c20e9f8462a8d95ea` | 114,840 B | lesson-designer, 2026-12-03 |
| `src/ui/fonts/Inter-OFL.txt` | Licence text shipped beside the fonts (OFL condition 2) | same zip, member `LICENSE.txt`, unmodified | 4.1 | - | itself | `262481e844521b326f5ecd053e59b98c8b2da78c8ee1bdbb6e8174305e54935a` | 4,380 B | lesson-designer, 2026-12-03 |

Notes
- Why Inter (BACKLOG H-02, UI_RULES UI-36): of 16 OFL sans-serif families checked on 2026-12-03 that carry all 35
  Mongolian Cyrillic letters in both cases (Ө ө Ү ү included) and every character of UI-37, Inter has the tallest capitals
  (0.728 em) and the tallest lowercase (0.546 em), and its mean advance over the SCRIPT strings (0.545 em at weight 500)
  is the 0.55 that UI_RULES C.2a planned with, so no budget gets smaller. Static weights 500 and 700 are published by the
  project itself as web fonts. Measurements: the lesson-designer hand-back of T-005 step 1a.
- Size: the two files are the full Inter character set (Latin, Greek, Cyrillic). The OFL allows a subset (Inter has no
  Reserved Font Name); a subset to the UI-37 list plus basic Latin would be about a tenth of the size. Not done yet: it
  would be a new row with its own checksum.
