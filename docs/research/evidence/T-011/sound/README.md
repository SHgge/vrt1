# T-011 sound evidence: the hands layer (SOUND_LIST part U)

Rendered 2026-12-12 on the desktop. Nothing here says how it sounds through the Quest 3S speakers or how the beat
meets the haptic actuator: that is the device check proposed in SOUND_LIST U.5 (DC-SND-31). WAVs (24 kHz / 16-bit) are
in `.claude/state/T-011-sound-wav/` (not in git).

## Files

| File | What |
|---|---|
| `hands-levels.json` | OFFLINE (OfflineAudioContext, headless Chrome, 48 kHz, cut 0): the real `buildGraph` + `createAudioCore` of `src/audio`, pumped every 10 ms inside the render; after each pump the module's own frame hook (`handsFrame` of `src/audio/hands-sound.js`), as `engine.updateAudio` does; the scene's calls are the real `handsSound.*` calls. Every figure of SOUND_LIST U.1 to U.3: the constants, the compiled cues, the distance law, each cue alone, the calibration and sync of the copy's beat against the room beat, the two beats together per beat, slice A in the room (L0), the squeeze alone and in the room, the gauge alone and in the section's room (L3), a calm view with the copy in the hand, "monitor only" |
| `hands-realtime.json` | REALTIME through the real engine (`unlockAudio`, `updateAudio` every 11 ms, `beat()` from the engine's own beat event, i.e. the frame of the haptic tick; headless Chrome with `--autoplay-policy=no-user-gesture-required --mute-audio`): 28 checks and a state snapshot at each step |
| `analysis.jsonl` | `analyse.cjs` of `../../T-009/sound2/harness/` on the ten WAVs (RMS, peak, loudest 400 ms, spectrum by octave, centroid, left-right correlation) |
| `harness/entry.template.js` | the offline render script |
| `harness/rt.template.js`, `harness/run-rt.cjs` | the realtime test and its runner (the T-009 runner with the two Chrome flags and a `.json` output) |

Reproduce: copy `harness/` and `run.cjs`, `analyse.cjs` of `../../T-009/sound2/harness/` to a scratch folder (they write
`build-*` and a Chrome profile next to themselves), then `REPO=<repo> node run.cjs <repo> <outDir> [cues|cal|duo|h1|
squeeze|gauge|calm]` (the levels file is saved as `hands-levels.wav`: rename it to `.json`) and `REPO=<repo> node
run-rt.cjs <repo> <outDir>`. Both wait for `tools/shot.sh`'s lock.

`playCue` of the engine cannot reach an offline core, so in the OFFLINE renders the two squeeze marks and the
one-shots are triggered on the core by the script at the moment the module asks for them; the realtime test plays them
through `playCue` itself.

## What the figures say (dB relative to REF = -33 dBFS)

The copy's beat, alone and against the room beat:

| Render | Room beat | Copy's beat | Read |
|---|---|---|---|
| Same nominal level (-4, GAUGE), each alone: RMS over six beats / loudest 100 ms | -18.1 / -9.3 | -18.2 / -9.5 | level with each other after the trim `WAVE_DB` 2.9 (it read 0.65 dB under with the wave's own 2.27) |
| First sample over the threshold after each beat's clock time (8 beats) | 6.5 to 8.7 ms | 5.9 to 8.1 ms | the copy is 0.6-0.8 ms ahead on every beat: sample-locked (the cue is written 149-250 ms before it sounds) |
| Spectrum | centroid 113 Hz, above 1 kHz -56.6 dB | 109 Hz, -42.0 dB | the same thud; the pool voice has no chest low-pass, so a little more of the skin noise is left |

Both beats together, no room noise (room beat BODY -8; loudest 100 ms of each beat):

| State | Per beat | Left / right (RMS of the beat's window) |
|---|---|---|
| room beat alone | -13.8 (3 beats: -14.0 to -13.7) | -22.0 / -22.1 |
| copy held in front of the chest (0.448 m), room beat 12 dB down | -16.1 (7 beats: -16.5 to -15.8) | -26.1 / -23.3 |
| copy beside the right ear (0.19 m) | -6.6 (8 beats: -6.8 to -6.3) | -25.7 / -12.2 |
| back at the chest | -16.0 | -26.2 / -23.2 |
| put back: room beat alone again | -13.9 | -22.4 / -22.3 |

Read: to the ear the beat is 9.5 dB up in the mean of the two channels and 11.1 dB up in that ear, the other ear
unchanged; held at the chest it is 2.3 dB under what the room beat was; the spread from beat to beat is 0.7 dB at most,
so the two beats meeting cause no flutter.

Slice A in the room (L0: room tone, the body's flow, the beat), RMS / loudest 100 ms / sample peak:

| Window | Level |
|---|---|
| before the take | -7.5 / -4.6 / -26.1 dBFS |
| held at the chest | -7.6 / -3.7 / -24.0 |
| at the right ear | -6.9 / -2.9 / -23.3 (left -7.7, right -6.2) |
| after the put-back | -7.6 / -4.5 / -24.8 |
| held, the finger squeezing (flow flat) | -7.2 (held without: -8.0 in that render) |
| shut (the layer silent) | -7.7 |

HEART bus read inside the render: 1 before, 0.2512 held, 1 two seconds after the put-back.

The layers alone (RMS):

| Layer | Levels |
|---|---|
| SND-SQUEEZE | attack -17.8; narrowing 0.2-0.4 -13.8; narrowing 0.8 -14.0; closing -18.2; shut: digital silence; `shut` mark -13.0 and `open` mark -12.5 (loudest 100 ms, in the layer's render) |
| SND-GAUGE | under the band -10.3; in the band -8.7; above -10.3; 0.3 s after the let-down: digital silence |

Slice B in the section's room (L3, the flow blocked): room -12.4; gauge under the band -8.3, in it -7.3, above -8.5;
the flow back (SND-MDL-RETURN, unchanged) -3.0.

Calm view with the copy in the hand and the finger on the artery: before, tool chain `squeeze`, HEART bus 0.251;
0.6 s after the calm view, tool chain `off`, HEART bus 1, the window -9.9 (the room tone alone); after "continue"
nothing until the scene calls again; then both back. "Monitor only": 0 copy beats asked, HEART bus 0.

Budget: at most 52 parameter events in one 10 ms pump offline (slice B with the session start and the return), 44 in
slice A, 59 in a frame of the realtime test (the room's own start; 64 allowed); 88 nodes before and after; no voice
stolen; sample peaks -22.0 dBFS or lower in every mix, -30.9 dBFS for the copy's beat alone at full amplitude.

Regression of the shared engine (the two edits in the main chunk: a cue's `at`, the frame hook): QA-SND-8,
`bash tools/shot.sh --timeout 420000 xr dev=u02-audio selftest=1`, one run on 2026-12-12: 94 of 94 PASS, 88 nodes,
at most 53 events in a frame, 0 cues dropped, no console line with "AudioContext" (the capture's 11 console warnings
are the dev server's lint messages for `src/scenes/stage.js` and `src/dev/scene-hands.js`, files of other owners
that were being edited, and one controller-model line).

## Bytes

Production builds of 05d17e2 (a `git archive` copy with a `node_modules` link) without and with the set and the
calls of SOUND_LIST U.4 in `src/core/hands-heart.js`; gzip -9 per file:

| Chunk | Raw | Gzip |
|---|---|---|
| `index.bundle.js` (main) | 967,283 -> 967,397 (+114) | 267,906 -> 267,962 (+56) |
| `hands.chunk.js` | 65,764 -> 72,549 (+6,785) | 25,385 -> 28,112 (+2,727) |
| `boot-u02`, `boot-shared`, `boot-scene1` | +0 | +0 |
