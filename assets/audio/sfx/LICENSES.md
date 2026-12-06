# Torlina — Audio Department: SFX License Manifest

Every file in `dept-audio/sfx/` is listed here with its source, license, and credit line.
Policy (per master plan §A3 + asset-harvest discipline): **CC0 and CC-BY only. CC-BY-NC and
copyleft (GPL/CC-BY-SA) are rejected.** Every file was decode-verified with ffprobe after
curation (103 files, all Ogg Vorbis, 44.1 kHz — see AUDIO-PACK.md §4).

Downloaded 2026-12-05 by the Audio Department. "Credit" below is the line to ship in the
game's credits screen. CC0 credits are voluntary but given anyway (house rule).

---

## 1. Kenney (kenney.nl) — CC0 1.0, all packs

License text ships inside each pack zip (`License.txt`): *"License: (Creative Commons Zero,
CC0) … free to use in personal, educational and commercial projects. Credit (Kenney or
www.kenney.nl) would be nice but is not mandatory."*
**Credit line: Kenney (www.kenney.nl)**

| Pack (source page) | Files taken | Our files |
|---|---|---|
| Impact Sounds — https://kenney.nl/assets/impact-sounds | footstep_{carpet,concrete,grass,wood}_000–004 (20) | `footsteps/{carpet,concrete,grass,wood}/step_01–05.ogg` |
| Interface Sounds — https://kenney.nl/assets/interface-sounds | open_001, close_001, click_001, tick_001, select_001, back_001, error_004, switch_001, click_003 (9) | `ui/{pause_open,pause_close,menu_select,menu_move,menu_confirm,menu_back,error,dialogue_blip}.ogg`, `car/lock_chirp.ogg` |
| RPG Audio — https://kenney.nl/assets/rpg-audio | doorOpen_1–2, doorClose_1–4, creak1–3, cloth1–2, metalLatch, metalClick, handleCoins (14) | `world/{door_open_*,door_close_*,floor_creak_*,cloth_rustle_*,latch_*}.ogg`, `ui/cash.ogg` |
| Music Jingles — https://kenney.nl/assets/music-jingles | jingles_STEEL05, jingles_SAX03 (2) | `ui/mission_complete.ogg`, `ui/mission_start.ogg` |

(UI Audio pack was also downloaded and license-verified CC0; no files selected from it in P0.)

## 2. OpenGameArt — CC0 1.0 (license shown on each content page, verified 2026-12-05)

| Work / author | Source page | Files taken | Our files |
|---|---|---|---|
| Car Sound Effects Pack — **GGBotNet** | https://opengameart.org/content/car-sound-effects-pack-low-quality | all 13 | `car/{door_open,door_close,ignition_01,engine_off,engine_loop_a,engine_loop_b,accel_a,accel_b,horn_01,trunk_open,hood_open,hood_close,parking_brake}.ogg` |
| Car engine start 01 — OGA contributor (see source page) | https://opengameart.org/content/car-engine-start-01 | generic_car_startengine.wav, generic_car_startengine_1.wav | `car/ignition_02.ogg`, `car/ignition_03.ogg` |
| Fantozzi's Footsteps (Grass/Sand & Stone) — **Fantozzi** (orig. Freesound pack 10338, CC0) | https://opengameart.org/content/fantozzis-footsteps-grasssand-stone | Stone L/R ×3 (OGG versions), Sand ×3 | `footsteps/asphalt/step_02–07.ogg`, `footsteps/mud/step_02–04.ogg` (sand = soft dirt/mud-edge read) |
| Different steps on wood, stone, leaves, gravel and mud — **kdd** | https://opengameart.org/content/different-steps-on-wood-stone-leaves-gravel-and-mud | mud02, gravel, stone01, leaves01, leaves02 | `footsteps/mud/step_01.ogg`, `footsteps/gravel/step_01.ogg`, `footsteps/asphalt/step_01.ogg`, `footsteps/leaves/step_01–02.ogg` |
| Footsteps Leather, Cloth, Armor — **HaelDB** (dual-licensed OGA-BY 3.0 / CC0 on the page; **we elect CC0**) | https://opengameart.org/content/footsteps-leather-cloth-armor | step_cloth1–4, step_metal ×4 | `footsteps/carpet/cloth_01–04.ogg`, `footsteps/metal/step_01–04.ogg` |
| Rain (loopable) — **Ylmir** | https://opengameart.org/content/rain-loopable | Rain OGG set, files 1–2 | `ambience/amb_rain_a.ogg`, `ambience/amb_rain_b.ogg` |
| Rain in the Gutter Loop — **Ogrebane** | https://opengameart.org/content/rain-gutter-loop | rain-gutter-loop_0.mp3 | `ambience/rain_gutter_detail.ogg` |
| wind1 — **Luke.RUSTLTD** | https://opengameart.org/content/wind1 | wind1.wav, wind2.wav | `ambience/amb_day_overcast.ogg`, `ambience/amb_wind_gusts.ogg` |
| High Traffic Road Sounds — **Snabisch** | https://opengameart.org/content/high-traffic-road-sounds | gatve Varniu_2.ogg | `ambience/amb_traffic_distant.ogg` |
| Crickets Ambient Noise (loopable) — **2DPIXX** | https://opengameart.org/content/crickets-ambient-noise-loopable | crickets_1.mp3 | `ambience/amb_night.ogg` |
| Dripping water loop — **Independent.nu** | https://opengameart.org/content/dripping-water-loop | atmosbasement (FLAC) | `world/drips_loop.ogg` |
| Dog Sounds — **qubodup** | https://opengameart.org/content/dog-sounds | 9 WAVs (Raw/ duplicates excluded) | `life/dog_bark_01–09.ogg` |

**Credit line (CC0, voluntary):** Sound effects by Kenney, GGBotNet, Fantozzi, kdd, HaelDB,
Ylmir, Ogrebane, Luke.RUSTLTD, Snabisch, 2DPIXX, Independent.nu, qubodup — via kenney.nl and
OpenGameArt.org, all CC0.

## 3. OpenGameArt — CC-BY 3.0 (attribution REQUIRED)

| Work / author | Source page | Files taken | Our files |
|---|---|---|---|
| Ambient Bird, Cricket and Frog — **Pompei2** | https://opengameart.org/content/ambient-bird-cricket-and-frog | amb_bird_1.flac, amb_bird_2.flac, amb_frog_1.flac | `life/birds_amb_01.ogg`, `life/birds_amb_02.ogg`, `life/frogs_amb_01.ogg` |

**Credit line (required, ship verbatim):** "Ambient Bird, Cricket and Frog" by Pompei2,
licensed under CC BY 3.0 (https://creativecommons.org/licenses/by/3.0/), via OpenGameArt.org.

## 4. Generated in-house (no third-party audio)

| File | Method |
|---|---|
| `world/ac_hum_loop.ogg` | Synthesized with ffmpeg: 120 Hz + 240 Hz sine partials + low-passed brown noise (US mains-hum compressor read). Department original; treat as CC0-equivalent project property. |

## 5. Rejected during sourcing (do not use)

| Source | Reason |
|---|---|
| BBC Sound Effects | Non-commercial license only — rejected per harvest rule |
| OGA "Thunder, rain and wind" | GPL 2.0/3.0 only — copyleft, rejected |
| OGA "Car Engine Loop 96kHz" | CC-BY 3.0 / GPL 3.0 dual with ambiguous terms for our use — skipped; engine loops covered by GGBotNet CC0 |
| Freesound (general) | Per-file licenses vary (much CC-BY-NC) and download needs an account/API key — route only with per-file CC0/CC-BY verification, see AUDIO-PACK.md §5 |
| Sonniss GDC bundles | Royalty-free/no-attribution and ideal for vehicles/weather, but multi-GB archives — route for the lead to pull selectively, see AUDIO-PACK.md §5 |
