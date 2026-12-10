# T-009 sound evidence 2: the approach, the hold lever, the tools on the lever (SOUND_LIST V.13)

Rendered 2026-12-10 offline (OfflineAudioContext, headless Chrome, 48 kHz, cut 0): the real `buildGraph` +
`createAudioCore` of `src/audio` and the functions of `src/audio/u02-sound.js` (the same ones the lesson's controller
calls), driven every 10 ms. Each file keeps what follows 3 s of settling, 2:1 decimated to 24 kHz / 16-bit stereo, then
AAC 128 kbit/s (`afconvert`). The WAV originals are in `.claude/state/T-009-sound2-wav/` (not in git). Offline renders on
a desktop: they say nothing about how this sounds through the Quest 3S speakers. That is DC-073 (= DC-SND-29).

| File | What is heard (times in the file) |
|---|---|
| `approach-in.m4a` | L0, the body (its beat, the body's flow, the room tone). At 0.5 s the glide L0 -> L2 starts (9 s, smoothstep ramps of 2.5 s, as `src/core/approach.js` plans it) with the level's own change (`setLevel(2, { fade: 4 })`, one SND-MAG-STEP pair) and SND-APPROACH: a dark air whose level follows the glide's speed, its cut-off opening 170 -> 400 Hz |
| `approach-out.m4a` | The same from L2 back to L0: the cut-off closing 400 -> 170 Hz |
| `time-hold.m4a` | L3, the section (room tone, the beat ROOM, the section's flow). At 1.0 s one whole age stretch held (4 s, SND-TIME-HOLD `time`): the flow hands over to the wash, the beat ducks 9 dB, the tone rises a minor third and its fifth grows in; at the stop (5.0 s) the wash goes in 0.6 s and the flow and the beat come back |
| `clot-hold.m4a` | L3. At 1.0 s the first clot stretch held (4 s): SND-S3-FIBRIN's strokes (-6 dB) and the section's flow thinning; its stop at 5.0 s; the second stretch 6.0-10.0 s; at 10.0 s the block (SND-MDL-BLOCK, the world's, 3 s) |
| `tools.m4a` | L3, the flow already blocked. Wire held 1.0-4.0 s; balloon 4.8-8.8 s (220 Hz while it arrives, up to 330 Hz as it opens, the fifth near full; released at the stop with the pitch kept); stent 9.6-13.6 s (the grains); SND-S4-DEFLATE at 13.85 s, SND-S4-WITHDRAW at 15.1 s |

Reproduce: copy `harness/` to a scratch folder (it writes `build-*` and a Chrome profile next to itself), then
`REPO=<repo> node run.cjs <repo> <outDir> [scenario]`; `node analyse.cjs <wav>` (whole file), `node win.cjs <wav> a b
[a b ...]` (RMS and loudest 100 ms in windows). `analysis.jsonl` holds `analyse.cjs` for the 5 files and the two
isolation renders (`approach-in-only`: the approach alone, no session; `time-hold-only`: the wash and tones alone, the
section's flow at 0). `events-per-pump.json`: the most parameter events one 10 ms pump wrote in each render.

Harness change against `../sound/harness`: the core is driven INSIDE the render (`OfflineAudioContext.suspend()` /
`resume()` at each 128-frame quantum). The old way (the whole run scheduled before `startRendering()`) leaves the LAST
filter type set on a node in force for the whole file: the first tools render played the wire through the section
flow's low-pass (set at the end) and read 9 dB too loud (-1.9 instead of -11.0). Renders with a mid-run filter-type
change in `../sound/` and in `offline.js` (`measureU02` etc.) carry the same caveat.

## Levels (dB relative to REF = -33 dBFS; RMS of the window, loudest 100 ms in brackets)

| Render | Before | During | After | Peak (whole file) |
|---|---|---|---|---|
| approach in (the mix) | L0 -9.6 (-7.5) | ease-in -8.9, cruise -7.2 (-5.0), ease-out -8.4 | L2 -9.9 (-7.5) | -22.8 dBFS |
| approach out (the mix) | L2 -9.6 (-8.0) | cruise -7.3 (-3.8) | L0 -10.9 (-8.2) | -22.2 dBFS |
| SND-APPROACH alone (cruise) | - | -17.9 (-15.8) | - | -34.6 dBFS |
| time hold (the mix) | -7.0 (-5.4) | -9.8 (-7.9) | -6.9 (-5.2) | -22.5 dBFS |
| SND-TIME-HOLD wash + tones alone | - | -16.0 at the start of the stretch, -14.1 at the stop | - | -30.7 dBFS |
| clot hold (the mix) | -7.0 (-5.4) | stretch 1 -8.0 (-5.9), stretch 2 -11.0 (-8.3) | after the block -15.0 (-11.5) | -22.5 dBFS |
| tools (the mix, flow blocked) | -14.8 (-10.9) | wire -11.0 (-8.7), balloon -5.0 (-2.9), stent -6.4 (-4.6), deflate -8.5 (-4.0) | -13.9 (-9.0) | -26.8 dBFS |

Read: the approach adds about 2.4 dB to the body's mix at full speed and nothing at rest (no peak; the level is the
glide's speed). Alone it is -18, 3 dB under its design -15 (the low-pass estimate of the noise is high at 261 Hz): kept,
a soft layer under the body's flow (floor -19, swell -9). The time hold makes the section 2.8 dB QUIETER (the flow
hands over, the beat ducks): time passing is hushed, never louder; the wash alone ends 2 dB under its design -12 (kept).
The clot hold thins the section step by step (-7.0 -> -8.0 -> -11.0 -> -15.0 after the block). The tools play at their
Scene 4 levels (B.9). Every peak is at or under -22 dBFS, far under the limiter (-8 dBFS).

## Spectrum (energy above 1 kHz relative to the total; spectral centroid)

| Render | above 1 kHz | centroid |
|---|---|---|
| SND-APPROACH alone | -32.9 dB | 159 Hz |
| approach in / out (mix) | -32.4 / -31.8 dB | 164 / 167 Hz |
| SND-TIME-HOLD alone | -29.2 dB | 202 Hz (a first build with a band-pass 280-440 Hz read -12.3 dB and 428 Hz: a hiss; replaced by the low-pass) |
| time hold (mix) | -31.4 dB | 176 Hz |
| clot hold (mix) | -23.4 dB | 169 Hz (the strokes, 800-1200 Hz, -6 dB under B.8; at their B.8 level -17.4 dB) |
| tools (mix) | -20.9 dB | 277 Hz (the wire's band-pass 500 Hz and the balloon's tone, Scene 4's B.9) |

## Events

Offline, one pump per 10 ms with the heartbeat: at most 52 events in a pump (time hold, clot, tools), 44 (approach with
the level change), 22 (the approach alone). Realtime (QA-SND-8, `?dev=u02-audio&selftest=1`, the lesson's own
controller with stand-ins for the world, the lever and the story): see SOUND_LIST V.13 "Measured".

## Finding: a cut-off re-written while it ramps can blow the filter up (Chrome)

While tuning, a clot render showed a 60 ms burst of +14.7 dB rel. REF (100 ms window; about -18 dBFS) when the
section's flow was re-written every 0.3 s with 0.4 s ramps. `harness/cancel-scan.template.js` isolates it: the tool
chain's BiquadFilter frequency ramped 300 -> 295 Hz over 0.4 s, then re-ramped 0.2 s later from 24 start times
(4.00-5.15 s). With the core's own write (`holdParam` -> `cancelAndHoldAtTime(t)`, t = the render's current time, as in
realtime where the engine writes at currentTime + up to one quantum): 4 of 24 burst (+9.0, +12.6, +14.7, +9.8 dB; the
others -5.6 to -6.0, the bed). With the cancel time moved a quarter sample later (`t + 0.25 / 48000`): 0 of 24. A raw
`cancelAndHoldAtTime` at a time slightly in the past or the future, and every gain test, never burst.

What this build does about it: `src/audio/u02-sound.js` never re-writes a filter cut-off while its own ramp runs (the
wash's cut-off is fixed; the clot's flow writes come 0.45 s apart with 0.4 s ramps and stop 0.5 s before a stop).
What it does NOT do: change `holdParam` (`src/audio/cues.js`) for the whole engine. Existing paths that can cut a
running cut-off ramp at "now" - a calm view mid-ride (the bed's cut-off schedule), mid-block or mid-return of the
section's flow, a level fade cut by another - carry the same risk until that is done (SOUND_LIST V.13 "Open").

## Device check

DC-073 (= DC-SND-29) in `docs/agent/DEVICE_CHECKS.md`: the glide, the hourglass, the clot, the tools and a calm view
mid-hold on the Quest 3S built-in speakers at the classroom volume step.
