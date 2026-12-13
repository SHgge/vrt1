# T-010 sound evidence: the V4 cues and the END music (SOUND_LIST part T)

Rendered 2026-12-11 offline (OfflineAudioContext, headless Chrome, 48 kHz, cut 0): the real `buildGraph` +
`createAudioCore` of `src/audio`, the V4 table added by `src/audio/u02-sound.js` (`addCues`), driven every 10 ms
inside the render. WAVs (24 kHz / 16-bit) in `.claude/state/T-010-sound-wav/` (not in git). Desktop renders say
nothing about the Quest 3S speakers: DC-SND-30 (SOUND_LIST T.5).

| File | What |
|---|---|
| `v4-levels.json` | Every figure of SOUND_LIST T.1 / T.3: each cue alone (RMS, loudest 100 ms, sample peak, length, steepest 5 ms rise), the music alone (one loop, after a calm view), the END room mix, the calm refusals, events per pump |
| `analysis.jsonl` | `analyse.cjs` of the T-009 harness on the three WAVs: `v4-cues` (the 14 cues in 1.6 s windows), `end-music-alone` (34 s: music from 0.5 s, calm at 30 s, SND-STATE at 32.5 s), `end-room` (32 s: room tone L0, music from 2 s, sort 8, other 11, right 14, habit 17, score 20, pause + calm 24, resume 27, music again 28) |
| `harness/entry.template.js` | The render script; run it with `run.cjs` of `../../T-009/sound2/harness/` copied next to it: `REPO=<repo> node run.cjs <repo> <outDir>` |

Read: every V4 cue's sample peak is at or under -32 dBFS alone (limiter at -8); the music's energy is under 1 kHz
(centroid 428 Hz, above 2 kHz about -45 dB of the total); a calm view ends the music with the stage and a world cue is
refused in calm; at most 44 parameter events in one 10 ms pump (64 allowed); 88 nodes, none created.
