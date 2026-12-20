# Engine recording sources — Grand Theft DMV (added 2026-12-19)

Owner order (2026-12-19): real recorded engine audio, not just synth. Every loop below is a real
recording from an openly-licensed library (Freesound CC0 / CC BY 4.0, vinish.dev CC BY 4.0).
No YouTube rips are used. Freesound files were obtained as the site's own HQ preview encodes of the
originals (the originals are WAV/OGG masters behind login; the previews are what Freesound serves its
own player). All files were trimmed to the listed segment, wrap-crossfaded into seamless loops in the
sample domain, loudness-normalized (peak-capped at −1 dBFS), downmixed to mono 32 kHz, and encoded as
OGG Vorbis (primary) + MP3 (Safari twin).

Attribution for the CC BY 4.0 recordings is carried in this file (in-repo) per the license.

| Game file | Engine role | Source recording | Author | License | Segment used | Notes |
|---|---|---|---|---|---|---|
| `v8cam-idle` | Cammed V8 idle | "Car Rough Idle (Exhaust Mic)" — https://freesound.org/people/EvanBoyerman/sounds/756001/ | EvanBoyerman | CC BY 4.0 | 1.5–7.0 s of the recording | Exhaust-mic idle with strong per-revolution unevenness (measured pulse-interval CV 0.34 — genuine cam lope character). Assigned to the cammed V8 by measured character. Reference idle ≈ 770 rpm. |
| `v8cam-rev` | V8 rev/load | "Chev 350 rev and idle.wav" — https://freesound.org/people/lonemonk/sounds/123685/ | lonemonk | CC BY 4.0 | 12.5–19.0 s (steady held rev) | Real Chevrolet 350 V8 held at ≈ 2050 rpm (measured 137 Hz firing fundamental). |
| `v6-idle` | V6 idle | "Sports Car Idling - Exhaust" — https://freesound.org/people/EvanBoyerman/sounds/754777/ | EvanBoyerman | CC BY 4.0 | 0.5–6.0 s | Dead-steady exhaust idle; measured 34 Hz fundamental ≈ 680 rpm on a V6 firing pattern, near-zero pulse unevenness (stock-smooth). Assigned to the V6 by measured character. |
| `v6-rev` | V6 rev/load | "DeLorean DMC-12 (V6 PRV engine)" — https://freesound.org/people/SkyernAklea/sounds/623436/ | SkyernAklea | CC BY 4.0 | 35.0–40.5 s (under power) | Verified V6 (PRV) by the recording itself; segment firing ≈ 147 Hz ≈ 2950 rpm. A few isolated transient peaks in the source were peak-normalized out. |
| `i4-idle` | Inline-4 idle | "IDLE_ENGINE_001.ogg" — https://freesound.org/people/pgi/sounds/216563/ | pgi | CC0 | Full 1.96 s (purpose-made loop) | Low fundamental ≈ 27 Hz ≈ 810 rpm on a 4-cylinder firing pattern. |
| `i4-rev` | Inline-4 rev | "Car Engine - High Revs (loop)" — https://vinish.dev/free-sound-effects/car-engine-loops | vinish.dev | CC BY 4.0 | Full 2.0 s seamless library loop | Library loop (not verified as a field recording); fundamental 160 Hz ≈ 4800 rpm on a 4-cylinder pattern. Used only where no licensed field recording of a high-rev 4-cylinder was found. |
| `diesel-idle` | Diesel idle | "idling diesel loop.wav" — https://freesound.org/people/cognito%20perceptu/sounds/21187/ | cognito perceptu | CC0 | Full 1.22 s (purpose-made loop) | Clattery diesel idle loop. |
| `diesel-rev` | Diesel rev/load | "dv6_idle_outside.wav" — https://freesound.org/people/Mihacappy/sounds/819134/ | Mihacappy | CC0 | 4.0–8.5 s | Steady diesel at ≈ 1280 rpm (64 Hz fundamental on the game's 6-cylinder diesel pattern). |

## Not sample-covered (synth fallback, by design)
- **EV** — stays on the ENGSYN synth whine. The one clean-licensed EV loop found (vinish.dev
  `electric_car_loop`, CC BY 4.0) is a rising acceleration sweep, not a steady-state loop; looping it
  would pulse audibly. No steady licensed EV recording was sourced in this pass.
- Any car whose buffers have not finished decoding yet starts on the synth voice and switches to
  recordings on its next engine start.

## Camaro switch
Lucian's Camaro is wired BOTH ways in code (`ENGSAMP_CAMARO` in index.html): `'v8cam'` (default —
the cammed V8 recordings above) or `'v6'` (the real V6 recordings). One string flips it. The synth
fallback profile for the Camaro remains the canon stock 3.6L V6.
