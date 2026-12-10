# T-009 sound evidence: flow bed, body pulse, pod and ride (D-046)

Rendered 2026-12-09 offline (OfflineAudioContext, headless Chrome, 48 kHz, cut 0, the real `buildGraph` +
`createAudioCore` of `src/audio`, driven the way `src/audio/offline.js` drives it). Each file is 10 s, kept after
2-3 s of settling, 2:1 decimated to 24 kHz / 16-bit stereo. `before/` = HEAD 4dfa201, `after/` = the T-009 working
tree. These are offline renders on a desktop. They do not show how the sound feels through Quest 3S speakers: that needs
the device check proposed at the end.

| File | Route-V state |
|---|---|
| `room.m4a` | L0, the bright room before the body appears (session started, heartbeat off): room tone only |
| `body-L0.m4a` | L0, the body with its beat (BODY, -8) and the body's flow (systolic swell) over the room tone |
| `heart-L2.m4a` | L2, the LAD on the heart: the same beat, the coronary flow (diastolic swell) |
| `inside-L4.m4a` | L4, inside the LAD in the pod, waiting: near bed (steady), beat at the monitor (GAUGE), room tone -20 |
| `ride.m4a` | L4, a ride pressed at 0.2 s (shortened profile 1 + 3 + 3 + 2.5 s): the bed's S-curve only |

Reproduce: `harness/run.cjs <srcRoot> <outDir>` (with `entry.template.js`), then `node harness/analyse.cjs`,
`phase.cjs <wav> 3` (beat phase), `loop.cjs` (noise-loop correlation). `analysis.jsonl` also has rows for isolation
renders that are not kept as WAVs (`heart-only`: ROOM beat alone; `flow-L0-only` / `flow-L2-only`: the far chain
alone; `bed-L4-only`: the pod's near bed alone).

## Loudness (RMS dB relative to REF = -33 dBFS; peak dBFS; loudest 400 ms window rel. REF)

| State | before RMS / peak / 400 ms | after RMS / peak / 400 ms | Note |
|---|---|---|---|
| room | -9.5 / -28.6 / -9.0 | -12.9 / -32.3 / -12.3 | calmer on purpose (route V room -13, low-pass 300 Hz) |
| body L0 | -7.9 / -24.7 / -7.2 | -7.7 / -24.0 / -5.7 | same loudness; louder swells, quieter room |
| heart L2 | -7.9 / -24.7 / -7.2 | -7.3 / -24.4 / -6.0 | same |
| inside L4 | -0.6 / -18.3 / 0.0 | -0.7 / -20.2 / 0.1 | same; podDb 5 -> 4.4 cancels the stage low-pass's +0.6 dB |
| ride | -2.5 / -20.1 / 0.1 | -2.6 / -20.2 / 0.1 | same |
| heartbeat alone (ROOM) | -22.2 / -29.8 / -18.3 | -22.1 / -34.1 / -18.5 | same RMS (per-part trims), peak 4 dB lower: softer |
| pod near bed alone | -1.6 / -21.9 / -0.9 | -1.6 / -22.5 / -0.9 | SOUND_LIST V.3 waiting -2 (measured -1.5) held |

No state got louder. Every peak stays at or below -20 dBFS, far under the limiter (-8 dBFS threshold).

## Spectrum (energy above 1 kHz relative to the total; spectral centroid)

| State | before | after |
|---|---|---|
| room | -26.4 dB, 217 Hz | -31.9 dB, 173 Hz |
| body L0 (whole mix) | -22.6 dB, 230 Hz | -31.6 dB, 169 Hz |
| body flow alone | -12.5 dB, 402 Hz (band-pass 300 Hz: a mid "radio" hiss) | -29.6 dB, 185 Hz (low-pass 220 Hz swept to 420 Hz) |
| inside L4 | -34.6 dB, 153 Hz | -53.7 dB, 152 Hz (the stage's second pole pair at 460 Hz) |
| ride | -35.4 dB, 147 Hz | -49.6 dB, 144 Hz |
| heartbeat alone | -54.1 dB, 158 Hz | -54.3 dB, 113 Hz (lower thud; 63 Hz band -23 -> -4 dB of the total) |

## Beat lock (does the sound follow the real-speed beat?)

`beatLockAc0857` = autocorrelation of the 20 ms envelope at one beat (0.857 s, 70 per minute).

| State | before | after |
|---|---|---|
| body L0 (whole mix) | 0.27 | 0.62 |
| body flow alone | 0.64 (swell 6.3 dB) | 0.87 (swell 14.4 dB: 20 ms peaks -7.9, troughs -22.2 rel. REF) |
| inside L4 | 0.03 | 0.09 (the heartbeat only: the bed stays steady, bio ruling 2.5) |
| ride | 0.43 | 0.48 (the S-curve of the ride's own ramp, not a beat: no beat-synced surge) |

Where the swell peaks inside the beat (`phase.cjs`, 20 ms frames, ms after the first sound; S2 at 320 ms):
- L0 (body, systolic): 112-221 ms, between the two sounds (before: 133-201 ms, the same rule).
- L2 (LAD, coronary): 492-578 ms = 170-260 ms after the SECOND sound, while the heart relaxes (F-044, F-045, F-204 (13);
  bio ruling 2026-12-09 part 2.5). Before: the same systolic swell as L0.

## Noise loop

Waveform correlation of the left channel at a lag of exactly 4.0 s (the noise table's length):
before 0.96-1.00 in every sustained state (the same 4 s of noise repeated sample for sample); after -0.02 to 0.00
(the two players' speeds drift +/-4 % around 1 and 0.917, a new target every 1.3 s).

## Device check to queue (proposal; main session numbers it)

On Quest 3S speakers at the classroom volume, in route V: (1) L0-L2: is the body's whoosh heard over the room, with the
beat, without being a "pump" noise? Does the L2 swell come after the second thump? (2) L4 and a ride: dark, warm, liquid,
no hiss, no audible loop, steady during the cruise, the heartbeat soft but present. (3) The heartbeat on the speakers:
felt more than heard, still clearly a double beat? (4) No click when the body flow starts or stops at a level fade.

Note (main session): the 24 kHz WAVs were converted to AAC 128 kbit/s .m4a for the repository; the WAV originals are in .claude/state/T-009-sound-wav/ (not in git).

Harness note (2026-12-10, sound-designer): `harness/run.cjs` + `entry.template.js` schedule the whole run before
`startRendering()`, so a node property set mid-run (a filter's type, a voice's wave) holds its LAST value for the whole
file, and no write ever meets the render's "now". These renders set no such property mid-run (the far chain's
low-pass is set at 0 s); re-rendered with the in-render driving and the holdParam fix
(`../sound2/harness/sound1-rerender.template.js`), every figure above is unchanged within 0.3 dB (beat lock 0.01,
centroid 1 Hz): `../sound2/README.md`. Use `../sound2/harness/` for any new render.
