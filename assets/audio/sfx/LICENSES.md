# GRAND THEFT JEFE — Audio Department: SFX License Manifest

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

---

# 12-09 SOURCING PASS (GRAND THEFT JEFE sound build, SOUND-PLAN.md section 3)

Downloaded and processed 2026-12-09. Same policy: **CC0 first, CC-BY only with a credit line; no NC / SA / GPL audio, no game rips, no recorded human voices** (laughs, kids, crowds, coughs stay procedural: owner rule 12-09). Every licence below was read on the source page on the download date. Processing (trim, fade, mono, high-pass, loudness normalisation, seamless-loop crossfades, re-encode to MP3 / Ogg Vorbis) was done with ffmpeg; no file is shipped as the untouched original.

Files ending `.ogg` + `.mp3` with the same name are the same sound in two codecs (loops ship both; the MP3 is the Safari fallback).


## A. Kenney (kenney.nl), CC0 1.0 (License.txt inside every pack zip re-checked 12-09)

| Pack (source page) | Original file | Our files |
|---|---|---|
| Casino Audio, https://kenney.nl/assets/casino-audio | `card-slide-2.ogg` | `ui/cash_spend_01.mp3` |
| Casino Audio, https://kenney.nl/assets/casino-audio | `chips-collide-1.ogg` | `ui/cash_gain_01.mp3` |
| Casino Audio, https://kenney.nl/assets/casino-audio | `chips-handle-3.ogg` | `ui/cash_gain_03.mp3` |
| Casino Audio, https://kenney.nl/assets/casino-audio | `chips-stack-2.ogg` | `ui/cash_gain_02.mp3` |
| Impact Sounds, https://kenney.nl/assets/impact-sounds | `impactGeneric_light_001.ogg` | `foot/jump_01.mp3` |
| Impact Sounds, https://kenney.nl/assets/impact-sounds | `impactGlass_heavy_000.ogg` | `car/glass_shatter_04.mp3` |
| Impact Sounds, https://kenney.nl/assets/impact-sounds | `impactMetal_heavy_000.ogg` | `car/crash_medium_01.mp3` |
| Impact Sounds, https://kenney.nl/assets/impact-sounds | `impactMetal_heavy_001.ogg` | `service/dumpster_bang_01.mp3` |
| Impact Sounds, https://kenney.nl/assets/impact-sounds | `impactMetal_heavy_002.ogg` | `car/crash_medium_02.mp3` |
| Impact Sounds, https://kenney.nl/assets/impact-sounds | `impactMetal_heavy_003.ogg` | `service/dumpster_bang_02.mp3` |
| Impact Sounds, https://kenney.nl/assets/impact-sounds | `impactMetal_light_000.ogg` | `interior/heat_tick_01.mp3` |
| Impact Sounds, https://kenney.nl/assets/impact-sounds | `impactMetal_light_002.ogg` | `interior/heat_tick_02.mp3` |
| Impact Sounds, https://kenney.nl/assets/impact-sounds | `impactMetal_medium_000.ogg` | `car/crash_light_01.mp3` |
| Impact Sounds, https://kenney.nl/assets/impact-sounds | `impactMetal_medium_003.ogg` | `car/crash_light_02.mp3` |
| Impact Sounds, https://kenney.nl/assets/impact-sounds | `impactPlate_heavy_002.ogg` | `car/bump_03.mp3` |
| Impact Sounds, https://kenney.nl/assets/impact-sounds | `impactPlate_medium_001.ogg` | `car/crash_light_03.mp3` |
| Impact Sounds, https://kenney.nl/assets/impact-sounds | `impactPunch_heavy_001.ogg` | `police/tackle_02.mp3` |
| Impact Sounds, https://kenney.nl/assets/impact-sounds | `impactSoft_heavy_000.ogg` | `car/bump_01.mp3` |
| Impact Sounds, https://kenney.nl/assets/impact-sounds | `impactSoft_heavy_001.ogg` | `foot/land_03.mp3` |
| Impact Sounds, https://kenney.nl/assets/impact-sounds | `impactSoft_heavy_003.ogg` | `car/bump_02.mp3` |
| Impact Sounds, https://kenney.nl/assets/impact-sounds | `impactSoft_medium_000.ogg` | `foot/land_01.mp3` |
| Impact Sounds, https://kenney.nl/assets/impact-sounds | `impactSoft_medium_002.ogg` | `foot/land_02.mp3` |
| Impact Sounds, https://kenney.nl/assets/impact-sounds | `impactTin_medium_001.ogg` | `interior/heat_tick_03.mp3` |
| Interface Sounds, https://kenney.nl/assets/interface-sounds | `back_002.ogg` | `phone/back_01.mp3` |
| Interface Sounds, https://kenney.nl/assets/interface-sounds | `confirmation_002.ogg` | `ui/objective_01.mp3` |
| Interface Sounds, https://kenney.nl/assets/interface-sounds | `confirmation_004.ogg` | `ui/save_01.mp3` |
| Interface Sounds, https://kenney.nl/assets/interface-sounds | `maximize_002.ogg` | `ui/help_popup_01.mp3` |
| Interface Sounds, https://kenney.nl/assets/interface-sounds | `maximize_006.ogg` | `ui/help_popup_02.mp3` |
| Interface Sounds, https://kenney.nl/assets/interface-sounds | `minimize_003.ogg` | `phone/hangup_01.mp3` |
| Interface Sounds, https://kenney.nl/assets/interface-sounds | `pluck_001.ogg` | `ui/feed_notify_01.mp3` |
| Interface Sounds, https://kenney.nl/assets/interface-sounds | `pluck_002.ogg` | `ui/feed_notify_02.mp3` |
| Interface Sounds, https://kenney.nl/assets/interface-sounds | `scroll_001.ogg` | `ui/map_zoom_01.mp3` |
| Interface Sounds, https://kenney.nl/assets/interface-sounds | `scroll_002.ogg` | `ui/map_zoom_02.mp3` |
| Music Jingles, https://kenney.nl/assets/music-jingles | `jingles_PIZZI02.ogg` | `ui/objective_02.mp3` |
| Music Jingles, https://kenney.nl/assets/music-jingles | `jingles_PIZZI10.ogg` | `ui/arc_stage_01.mp3` |
| Music Jingles, https://kenney.nl/assets/music-jingles | `jingles_SAX01.ogg` | `ui/mission_failed_02.mp3` |
| Music Jingles, https://kenney.nl/assets/music-jingles | `jingles_SAX07.ogg` | `ui/mission_passed_01.mp3` |
| Music Jingles, https://kenney.nl/assets/music-jingles | `jingles_STEEL02.ogg` | `ui/mission_passed_02.mp3` |
| Music Jingles, https://kenney.nl/assets/music-jingles | `jingles_STEEL06.ogg` | `ui/mission_failed_01.mp3` |
| RPG Audio, https://kenney.nl/assets/rpg-audio | `beltHandle1.ogg` | `act/stash_01.mp3` |
| RPG Audio, https://kenney.nl/assets/rpg-audio | `beltHandle2.ogg` | `act/stash_02.mp3` |
| RPG Audio, https://kenney.nl/assets/rpg-audio | `cloth2.ogg` | `foot/jump_02.mp3` |
| RPG Audio, https://kenney.nl/assets/rpg-audio | `cloth3.ogg` | `act/pickup_03.mp3` |
| RPG Audio, https://kenney.nl/assets/rpg-audio | `cloth4.ogg` | `car/hotwire_03.mp3` |
| RPG Audio, https://kenney.nl/assets/rpg-audio | `handleSmallLeather.ogg` | `act/pickup_01.mp3` |
| RPG Audio, https://kenney.nl/assets/rpg-audio | `handleSmallLeather2.ogg` | `act/pickup_02.mp3` |
| RPG Audio, https://kenney.nl/assets/rpg-audio | `metalClick.ogg` | `incident/clamp_01.mp3` |
| RPG Audio, https://kenney.nl/assets/rpg-audio | `metalLatch.ogg` | `act/stash_03.mp3` |
| UI Audio, https://kenney.nl/assets/ui-audio | `click1.ogg` | `phone/keytap_01.mp3` |
| UI Audio, https://kenney.nl/assets/ui-audio | `click2.ogg` | `phone/select_01.mp3` |
| UI Audio, https://kenney.nl/assets/ui-audio | `click3.ogg` | `ui/camera_mode_01.mp3` |
| UI Audio, https://kenney.nl/assets/ui-audio | `click4.ogg` | `phone/keytap_02.mp3` |
| UI Audio, https://kenney.nl/assets/ui-audio | `click5.ogg` | `phone/keytap_03.mp3` |
| UI Audio, https://kenney.nl/assets/ui-audio | `rollover1.ogg` | `phone/tick_01.mp3` |
| UI Audio, https://kenney.nl/assets/ui-audio | `rollover2.ogg` | `phone/tick_02.mp3` |
| UI Audio, https://kenney.nl/assets/ui-audio | `switch3.ogg` | `phone/connect_01.mp3` |
| UI Audio, https://kenney.nl/assets/ui-audio | `switch7.ogg` | `phone/radio_power_01.mp3` |
| UI Audio, https://kenney.nl/assets/ui-audio | `switch8.ogg` | `phone/radio_power_02.mp3` |
| Impact Sounds, https://kenney.nl/assets/impact-sounds | impactMetal_heavy_004 + impactPlate_heavy_004 + impactGlass_heavy_002 (layered) | `car/crash_heavy_03.mp3` |

**Credit line (CC0, voluntary):** Kenney (www.kenney.nl)


## B. BigSoundBank.com, CC0 1.0 / WTFPL ("Free and royalty-free" on every page; licence page https://bigsoundbank.com/licenses.html re-read 12-09)

| Sound (source page) | Recordist (as credited on the page) | Original file | Our files |
|---|---|---|---|
| Door, https://bigsoundbank.com/door-s0015.html | Joseph SARDIN | `0015.mp3` (#0015) | `foot/knock_door_01.mp3`, `foot/knock_door_02.mp3`, `foot/knock_door_03.mp3` |
| Electric switch, https://bigsoundbank.com/electric-switch-s0026.html | Joseph SARDIN | `0026.mp3` (#0026) | `incident/relay_clunk_01.mp3`, `incident/relay_clunk_02.mp3`, `interior/switch_01.mp3`, `interior/switch_02.mp3` |
| Switch desk lamp, https://bigsoundbank.com/switch-desk-lamp-s0036.html | Joseph SARDIN | `0036.mp3` (#0036) | `interior/switch_03.mp3`, `interior/switch_04.mp3` |
| Faucet, https://bigsoundbank.com/faucet-s0042.html | Joseph SARDIN | `0042.mp3` (#0042) | `interior/faucet_loop_b.mp3`, `interior/faucet_loop_b.ogg` |
| Lighter, https://bigsoundbank.com/lighter-s0049.html | Joseph SARDIN | `0049.mp3` (#0049) | `act/lighter_01.mp3`, `act/lighter_02.mp3` |
| Small mewing of a cat, https://bigsoundbank.com/small-mewing-of-a-cat-s0098.html | Joseph SARDIN | `0098.mp3` (#0098) | `animals/cat_meow_05.mp3`, `animals/cat_meow_06.mp3` |
| Barking Dog Inside, https://bigsoundbank.com/barking-dog-inside-s0112.html | Joseph SARDIN | `0112.mp3` (#0112) | `animals/dog_big_01.mp3`, `animals/dog_big_02.mp3`, `animals/dog_big_03.mp3`, `animals/dog_big_04.mp3` |
| Flush #2, https://bigsoundbank.com/flush-2-s0141.html | Joseph SARDIN | `0141.mp3` (#0141) | `interior/toilet_flush_02.mp3` |
| Glass Burst, https://bigsoundbank.com/glass-burst-s0148.html | Joseph SARDIN | `0148.mp3` (#0148) | `car/glass_shatter_02.mp3` |
| Car, Starting and Departure, https://bigsoundbank.com/car-starting-and-departure-s0189.html | Joseph SARDIN | `0189.mp3` (#0189) | `car/ignition_cold_02.mp3` |
| Central locking, https://bigsoundbank.com/central-locking-s0190.html | Joseph SARDIN | `0190.mp3` (#0190) | `car/lock_clunk_01.mp3`, `car/lock_clunk_02.mp3`, `car/lock_clunk_03.mp3`, `car/unlock_clunk_01.mp3`, `car/unlock_clunk_02.mp3`, `car/unlock_clunk_03.mp3` |
| Door Slamming #2, https://bigsoundbank.com/door-slamming-2-s0223.html | Joseph SARDIN | `0223.mp3` (#0223) | `people/door_slam_01.mp3`, `people/door_slam_02.mp3`, `people/door_slam_03.mp3` |
| Recent car horn #1, https://bigsoundbank.com/recent-car-horn-1-s0257.html | DenisChardonnet | `0257.mp3` (#0257) | `car/horn_compact_01.mp3` |
| Recent Car Horn #2, https://bigsoundbank.com/recent-car-horn-2-s0258.html | DenisChardonnet | `0258.mp3` (#0258) | `car/horn_sedan_05.mp3` |
| Car horn #4, https://bigsoundbank.com/car-horn-4-s0260.html | DenisChardonnet | `0260.mp3` (#0260) | `car/horn_compact_02.mp3`, `car/horn_tap_03.mp3` |
| Helicopter #2, https://bigsoundbank.com/helicopter-2-s0264.html | DenisChardonnet | `0264.mp3` (#0264) | `police/helicopter_loop.mp3`, `police/helicopter_loop.ogg` |
| Triggering camera, https://bigsoundbank.com/triggering-camera-s0307.html | DenisChardonnet | `0307.mp3` (#0307) | `phone/shutter_01.mp3` |
| Knock on a Glass Door #1, https://bigsoundbank.com/knock-on-a-glass-door-1-s0319.html | DavidGreck | `0319.mp3` (#0319) | `foot/knock_glass_01.mp3` |
| Heavy chain, https://bigsoundbank.com/heavy-chain-s0359.html | DenisChardonnet | `0359.mp3` (#0359) | `service/chain_01.mp3` |
| Medium Chain #1, https://bigsoundbank.com/medium-chain-1-s0360.html | DenisChardonnet | `0360.mp3` (#0360) | `service/chain_02.mp3` |
| A Mirror Explodes, https://bigsoundbank.com/mirror-explodes-s0387.html | Joseph SARDIN | `0387.mp3` (#0387) | `car/glass_shatter_03.mp3` |
| Cat Purr, https://bigsoundbank.com/cat-purr-s0436.html | Joseph SARDIN | `0436.mp3` (#0436) | `animals/cat_purr_loop.mp3`, `animals/cat_purr_loop.ogg` |
| Keys in a hand, https://bigsoundbank.com/keys-in-a-hand-s0445.html | Joseph SARDIN | `0445.flac` (#0445) | `act/keys_01.mp3`, `act/keys_02.mp3`, `act/keys_03.mp3`, `act/keys_04.mp3` |
| Little Meow of a Cat #1, https://bigsoundbank.com/little-meow-of-a-cat-s0494.html | Joseph SARDIN | `0494.mp3` (#0494) | `animals/cat_meow_08.mp3` |
| Tire squeal, https://bigsoundbank.com/tire-squeal-s0500.html | Joseph SARDIN | `0500.mp3` (#0500) | `car/skid_short_01.mp3`, `car/skid_short_02.mp3`, `car/skid_short_03.mp3` |
| Cars: Passages, https://bigsoundbank.com/cars-passages-s0556.html | Joseph SARDIN | `0556.mp3` (#0556) | `traffic/passby_03.mp3`, `traffic/passby_04.mp3` |
| Truck: Passage on a wet floor, https://bigsoundbank.com/truck-passage-on-a-wet-floor-s0574.html | Joseph SARDIN | `0574.mp3` (#0574) | `traffic/passby_wet_04.mp3` |
| Small dog barking, https://bigsoundbank.com/small-dog-barking-s0612.html | Joseph SARDIN | `0612.mp3` (#0612) | `animals/dog_small_05.mp3`, `animals/dog_small_06.mp3`, `animals/dog_small_07.mp3` |
| Toc-toc on car window, https://bigsoundbank.com/toc-toc-on-car-window-s0618.html | Joseph SARDIN | `0618.mp3` (#0618) | `foot/knock_glass_02.mp3`, `foot/knock_glass_03.mp3` |
| Medium chain, https://bigsoundbank.com/medium-chain-s0619.html | Joseph SARDIN | `0619.mp3` (#0619) | `service/chain_03.mp3`, `service/chain_04.mp3` |
| Night after rain, https://bigsoundbank.com/night-after-rain-s0621.html | Joseph SARDIN | `0621.mp3` (#0621) | `ambience/amb_night_winter.mp3`, `ambience/amb_night_winter.ogg` |
| Faucet #3, https://bigsoundbank.com/faucet-3-s0652.html | Joseph SARDIN | `0652.mp3` (#0652) | `interior/faucet_loop.mp3`, `interior/faucet_loop.ogg` |
| Car door, https://bigsoundbank.com/car-door-s0655.html | Joseph SARDIN | `0655.flac` (#0655) | `car/door_close_cabin_01.mp3`, `car/door_close_cabin_02.mp3`, `car/door_close_cabin_03.mp3`, `car/door_close_cabin_04.mp3` |
| Barking of a Spitz, https://bigsoundbank.com/barking-of-a-spitz-s0682.html | Joseph SARDIN | `0682.mp3` (#0682) | `animals/dog_small_01.mp3` |
| Flight of a Pigeon, https://bigsoundbank.com/flight-of-a-pigeon-s0840.html | Joseph SARDIN | `0840.flac` (#0840) | `animals/pigeon_flap_01.mp3` |
| Recent car horn #5, https://bigsoundbank.com/recent-car-horn-5-s0850.html | Joseph SARDIN | `0850.flac` (#0850) | `car/horn_sedan_03.mp3`, `car/horn_sedan_04.mp3`, `car/horn_sedan_hold.mp3`, `car/horn_sedan_hold.ogg` |
| Two helicopters flying, https://bigsoundbank.com/two-helicopters-flying-s0861.html | Joseph SARDIN | `0861.mp3` (#0861) | `police/helicopter_flyby_01.mp3` |
| Car: Difficult Start, https://bigsoundbank.com/car-difficult-start-s0872.html | Joseph SARDIN | `0872.flac` (#0872) | `car/crank_fail_01.mp3` |
| Barking dog #1, https://bigsoundbank.com/barking-dog-s0916.html | Joseph SARDIN | `0916.mp3` (#0916) | `police/k9_bark_01.mp3`, `police/k9_bark_02.mp3`, `police/k9_bark_03.mp3`, `police/k9_bark_04.mp3`, `police/k9_bark_05.mp3` |
| Crows #2, https://bigsoundbank.com/crows-2-s0956.html | Joseph SARDIN | `0956.flac` (#0956) | `animals/crow_06.mp3` |
| Small gasoline engine, https://bigsoundbank.com/small-gasoline-engine-s0966.html | Joseph SARDIN | `0966.flac` (#0966) | `car/engine/compact_idle.mp3`, `car/engine/compact_idle.ogg`, `car/ignition_cold_01.mp3` |
| Big diesel engine, https://bigsoundbank.com/big-diesel-engine-s0967.html | Joseph SARDIN | `0967.flac` (#0967) | `car/ignition_diesel_01.mp3` |
| Recent Car Horn #7, https://bigsoundbank.com/recent-car-horn-7-s0969.html | Joseph SARDIN | `0969.flac` (#0969) | `car/horn_sedan_01.mp3`, `car/horn_sedan_02.mp3`, `car/horn_tap_01.mp3`, `car/horn_tap_02.mp3` |
| Car door #1, https://bigsoundbank.com/car-door-1-s0971.html | Joseph SARDIN | `0971.flac` (#0971) | `car/door_close_03.mp3`, `car/door_close_04.mp3`, `car/door_close_05.mp3`, `car/door_close_06.mp3`, `car/door_open_03.mp3`, `car/door_open_04.mp3`, `car/door_open_05.mp3` |
| 50 birds are sleeping, https://bigsoundbank.com/50-birds-are-sleeping-s1068.html | Joseph SARDIN | `1068.flac` (#1068) | `animals/sparrows_bed.mp3`, `animals/sparrows_bed.ogg` |
| Truck engine, https://bigsoundbank.com/truck-engine-s1145.html | Joseph SARDIN | `1145.flac` (#1145) | `car/engine/diesel_van_idle.mp3`, `car/engine/diesel_van_idle.ogg` |
| Truck engine, small accelerations, https://bigsoundbank.com/truck-engine-small-accelerations-s1146.html | Joseph SARDIN | `1146.flac` (#1146) | `car/engine/diesel_van_mid.mp3`, `car/engine/diesel_van_mid.ogg` |
| Fridge, https://bigsoundbank.com/fridge-s1157.html | Joseph SARDIN | `1157.flac` (#1157) | `interior/fridge_hum_loop.mp3`, `interior/fridge_hum_loop.ogg` |
| Fridge door, https://bigsoundbank.com/fridge-door-s1158.html | Joseph SARDIN | `1158.flac` (#1158) | `interior/fridge_close_01.mp3`, `interior/fridge_close_02.mp3`, `interior/fridge_open_01.mp3`, `interior/fridge_open_02.mp3` |
| Car door #2, https://bigsoundbank.com/car-door-2-s1276.html | Joseph SARDIN | `1276.flac` (#1276) | `car/door_close_heavy_01.mp3`, `car/door_close_heavy_02.mp3`, `car/door_close_heavy_03.mp3`, `car/door_close_heavy_04.mp3`, `car/door_open_heavy_01.mp3`, `car/door_open_heavy_02.mp3`, `car/door_open_heavy_03.mp3`, `car/door_open_heavy_04.mp3` |
| Car sliding door #1, https://bigsoundbank.com/car-sliding-door-s1277.html | Joseph SARDIN | `1277.flac` (#1277) | `service/van_slide_01.mp3`, `service/van_slide_02.mp3` |
| Rain on car roof, https://bigsoundbank.com/rain-on-car-roof-s1293.html | Joseph SARDIN | `1293.flac` (#1293) | `car/rain_roof_loop.mp3`, `car/rain_roof_loop.ogg` |
| Open a Entrance Door with a Key, https://bigsoundbank.com/open-a-entrance-door-with-a-key-s1320.html | Joseph SARDIN | `1320.flac` (#1320) | `people/front_door_key_01.mp3` |
| Bottle of beer, opening #1, https://bigsoundbank.com/bottle-of-beer-opening-s1390.html | Joseph SARDIN | `1390.flac` (#1390) | `act/bottle_open_02.mp3` |
| Beep of a Cash Register #1, https://bigsoundbank.com/beep-of-a-cash-register-s1417.html | Joseph SARDIN | `1417.flac` (#1417) | `ui/cash_spend_02.mp3` |
| Little meow of a cat #11, https://bigsoundbank.com/little-meow-of-a-cat-11-s1481.html | Joseph SARDIN | `1481.flac` (#1481) | `animals/cat_meow_07.mp3` |
| Car sliding door #2, https://bigsoundbank.com/car-sliding-door-2-s1494.html | Joseph SARDIN | `1494.flac` (#1494) | `service/van_slide_close_02.mp3` |
| Door Slamming #4, https://bigsoundbank.com/door-slamming-4-s1501.html | Joseph SARDIN | `1501.flac` (#1501) | `people/door_slam_04.mp3` |
| Windshield wipers, slow #1, https://bigsoundbank.com/windshield-wipers-slow-s1509.html | Joseph SARDIN | `1509.flac` (#1509) | `car/wipers_loop.mp3`, `car/wipers_loop.ogg` |
| Car sliding door, opening, https://bigsoundbank.com/car-sliding-door-opening-s1510.html | Joseph SARDIN | `1510.flac` (#1510) | `service/van_slide_open_01.mp3` |
| Car sliding door, closing, https://bigsoundbank.com/car-sliding-door-closing-s1511.html | Joseph SARDIN | `1511.flac` (#1511) | `service/van_slide_close_01.mp3` |
| Car trunk #1, https://bigsoundbank.com/car-trunk-1-s1512.html | Joseph SARDIN | `1512.flac` (#1512) | `car/trunk_close_02.mp3`, `car/trunk_open_02.mp3` |
| Garbage bag in container, https://bigsoundbank.com/garbage-bag-in-container-s1523.html | Joseph SARDIN | `1523.flac` (#1523) | `act/trash_toss_01.mp3` |
| Car door #3, https://bigsoundbank.com/car-door-3-s1524.html | Joseph SARDIN | `1524.flac` (#1524) | `car/door_close_01.mp3`, `car/door_open_01.mp3` |
| Car trunk #2, https://bigsoundbank.com/car-trunk-2-s1525.html | Joseph SARDIN | `1525.flac` (#1525) | `car/trunk_close_01.mp3`, `car/trunk_open_01.mp3` |
| Car Door #4, https://bigsoundbank.com/car-door-4-s1526.html | Joseph SARDIN | `1526.flac` (#1526) | `car/door_close_02.mp3`, `car/door_open_02.mp3` |
| Metal mailbox #1, https://bigsoundbank.com/metal-mailbox-1-s1527.html | Joseph SARDIN | `1527.flac` (#1527) | `act/mailbox_01.mp3` |
| Metal mailbox #2, https://bigsoundbank.com/metal-mailbox-2-s1528.html | Joseph SARDIN | `1528.flac` (#1528) | `act/mailbox_02.mp3` |
| Microwave Bell, https://bigsoundbank.com/microwave-bell-s1631.html | Joseph SARDIN | `1631.flac` (#1631) | `interior/microwave_bell_01.mp3` |
| Growling cat #1, https://bigsoundbank.com/growling-cat-1-s1885.html | Joseph SARDIN | `1885.flac` (#1885) | `animals/cat_growl_01.mp3` |
| Meow cat #1, https://bigsoundbank.com/meow-cat-1-s1889.html | Joseph SARDIN | `1889.flac` (#1889) | `animals/cat_meow_01.mp3` |
| Meow cat #3, https://bigsoundbank.com/meow-cat-3-s1891.html | Joseph SARDIN | `1891.flac` (#1891) | `animals/cat_meow_02.mp3` |
| Meow cat #5, https://bigsoundbank.com/meow-cat-5-s1893.html | Joseph SARDIN | `1893.flac` (#1893) | `animals/cat_meow_03.mp3` |
| Meow cat #7, https://bigsoundbank.com/meow-cat-7-s1895.html | Joseph SARDIN | `1895.flac` (#1895) | `animals/cat_meow_04.mp3` |
| Bottle of beer, opening #2, https://bigsoundbank.com/bottle-of-beer-opening-2-s1931.html | Joseph SARDIN | `1931.flac` (#1931) | `act/bottle_open_01.mp3` |
| Cigarette, Ignition, https://bigsoundbank.com/cigarette-ignition-s2131.html | Joseph SARDIN | `2131.flac` (#2131) | `act/lighter_03.mp3` |
| Old dog barking #2, https://bigsoundbank.com/old-dog-barking-2-s2353.html | Joseph SARDIN | `2353.flac` (#2353) | `animals/dog_big_05.mp3`, `animals/dog_big_06.mp3` |
| Metal barrier: Closure #1, https://bigsoundbank.com/grinding-metal-barrier-closure-1-s2358.html | Joseph SARDIN | `2358.flac` (#2358) | `people/stair_door_03.mp3` |
| Screeching Tires #1, https://bigsoundbank.com/screeching-tires-1-s2368.html | Dorian CLAIR | `2368.flac` (#2368) | `car/skid_loop_b.mp3`, `car/skid_loop_b.ogg` |
| Screeching tires #2, https://bigsoundbank.com/screeching-tires-2-s2369.html | Dorian CLAIR | `2369.flac` (#2369) | `car/skid_short_04.mp3` |
| Screeching Tires #4, https://bigsoundbank.com/screeching-tires-4-s2371.html | Dorian CLAIR | `2371.flac` (#2371) | `car/skid_loop.mp3`, `car/skid_loop.ogg` |
| Microwave Oven #3, https://bigsoundbank.com/microwave-oven-3-s2376.html | Joseph SARDIN | `2376.flac` (#2376) | `interior/microwave_loop.mp3`, `interior/microwave_loop.ogg` |
| Microwave oven, opening, https://bigsoundbank.com/microwave-oven-opening-s2377.html | Joseph SARDIN | `2377.flac` (#2377) | `interior/microwave_open_01.mp3` |
| Microwave oven, closing, https://bigsoundbank.com/microwave-oven-closing-s2379.html | Joseph SARDIN | `2379.flac` (#2379) | `interior/microwave_close_01.mp3` |
| Trigger of Camera #1, https://bigsoundbank.com/trigger-of-camera-1-s2394.html | Joseph SARDIN | `2394.flac` (#2394) | `phone/shutter_02.mp3` |
| Keys and lock #1, https://bigsoundbank.com/keys-and-lock-1-s2414.html | Joseph SARDIN | `2414.flac` (#2414) | `act/keys_lock_01.mp3` |
| Flush #5, https://bigsoundbank.com/flush-5-s2610.html | Joseph SARDIN | `2610.flac` (#2610) | `interior/toilet_flush_01.mp3` |
| Recycling bin glass #2, https://bigsoundbank.com/recycling-bin-glass-2-s2681.html | Dorian CLAIR | `2681.flac` (#2681) | `service/recycling_glass_01.mp3`, `service/recycling_glass_02.mp3`, `service/recycling_glass_03.mp3` |
| Thunder #1, https://bigsoundbank.com/thunder-s2718.html | Joseph SARDIN | `2718.flac` (#2718) | `ambience/thunder_far_02.mp3` |
| Truck Horn, https://bigsoundbank.com/truck-horn-s2721.html | Pierre SIBANARCO | `2721.flac` (#2721) | `car/horn_truck_01.mp3` |
| Car passing 50km/h #3, https://bigsoundbank.com/car-passing-50km-h-3-s2987.html | Joseph SARDIN | `2987.flac` (#2987) | `traffic/passby_01.mp3` |
| Car Passing 50km/h #12, https://bigsoundbank.com/car-passing-50km-h-12-s2996.html | Joseph SARDIN | `2996.flac` (#2996) | `traffic/passby_02.mp3` |
| Thunder #2, https://bigsoundbank.com/thunder-2-s3113.html | Joseph SARDIN & Axeline T. | `3113.flac` (#3113) | `ambience/thunder_near_01.mp3` |
| Thunder #3, https://bigsoundbank.com/thunder-3-s3114.html | Joseph SARDIN & Axeline T. | `3114.flac` (#3114) | `ambience/thunder_far_01.mp3` |
| Thunder #4, https://bigsoundbank.com/thunder-4-s3115.html | Joseph SARDIN & Axeline T. | `3115.flac` (#3115) | `ambience/thunder_near_02.mp3` |
| Thunder #6, https://bigsoundbank.com/thunder-6-s3179.html | Joseph SARDIN & Axeline T. | `3179.flac` (#3179) | `ambience/thunder_near_03.mp3` |
| Thunder #10, https://bigsoundbank.com/thunder-10-s3183.html | Joseph SARDIN & Axeline T. | `3183.flac` (#3183) | `ambience/thunder_far_03.mp3` |
| Carrion crow #1, https://bigsoundbank.com/carrion-crow-1-s3461.html | Le tiroir du fond | `3461.flac` (#3461) | `animals/crow_01.mp3` |
| Carrion Crow #2, https://bigsoundbank.com/carrion-crow-2-s3462.html | Le tiroir du fond | `3462.flac` (#3462) | `animals/crow_02.mp3` |
| Carrion Crow #3, https://bigsoundbank.com/carrion-crow-3-s3463.html | Le tiroir du fond | `3463.flac` (#3463) | `animals/crow_03.mp3`, `animals/crow_04.mp3` |
| Carrion Crow #4, https://bigsoundbank.com/carrion-crow-4-s3464.html | Le tiroir du fond | `3464.flac` (#3464) | `animals/crow_05.mp3` |
| Power window raised, https://bigsoundbank.com/power-window-raised-s3511.html | Le tiroir du fond | `3511.flac` (#3511) | `car/window_up_01.mp3` |
| Power window rolled down., https://bigsoundbank.com/power-window-rolled-down--s3512.html | Le tiroir du fond | `3512.flac` (#3512) | `car/window_down_01.mp3` |
| Small Dog Barking Behind Door, https://bigsoundbank.com/small-dog-barking-behind-door-s3537.html | Joseph SARDIN & Axeline T. | `3537.flac` (#3537) | `animals/dog_small_02.mp3`, `animals/dog_small_03.mp3`, `animals/dog_small_04.mp3` |
| Garbage truck #1, https://bigsoundbank.com/garbage-truck-1-s3577.html | Joseph SARDIN | `3577.flac` (#3577) | `service/trash_truck_pass_01.mp3` |

**Credit line (voluntary, as the site asks):** "Additional sounds: Joseph SARDIN - BigSoundBank.com" (recordists also credited above: DenisChardonnet, Pierre SIBANARCO, Dorian CLAIR, DavidGreck, charlesdu76, Le tiroir du fond, Axeline T.)


## C. Freesound.org, CC0 1.0 only (licence checked on each sound page 12-09; files are the public HQ previews)

| Sound (source page) | Author | Original file name | Our files |
|---|---|---|---|
| https://freesound.org/people/Lunardrive/sounds/48980/ | Lunardrive | `Metal Door Slam_SoundSmith.wav` | `people/stair_door_01.mp3` |
| https://freesound.org/people/soundmary/sounds/117627/ | soundmary | `footsteps - gravel pavement.wav` | `footsteps/gravel/step_new_01.mp3`, `footsteps/gravel/step_new_02.mp3`, `footsteps/gravel/step_new_03.mp3`, `footsteps/gravel/step_new_04.mp3`, `footsteps/gravel/step_new_05.mp3`, `footsteps/gravel/step_new_06.mp3` |
| https://freesound.org/people/dansotak/sounds/137406/ | dansotak | `PLASTIC_GROCERY_BAG.WAV` | `people/bags_rustle_01.mp3`, `people/bags_rustle_02.mp3` |
| https://freesound.org/people/daboy291/sounds/138051/ | daboy291 | `handcuffs_taken_out_and_closed.wav` | `police/cuffs_02.mp3`, `police/cuffs_03.mp3` |
| https://freesound.org/people/Zabuhailo/sounds/146963/ | Zabuhailo | `catHisses1.wav` | `animals/cat_hiss_01.mp3` |
| https://freesound.org/people/cognito%20perceptu/sounds/149977/ | cognito%20perceptu | `dumpster truck.wav` | `service/trash_lift_01.mp3` |
| https://freesound.org/people/qubodup/sounds/151624/ | qubodup | `Clank Car Crash Collision` | `car/crash_medium_03.mp3` |
| https://freesound.org/people/jc144940/sounds/180933/ | jc144940 | `cars passing on wet road.aiff` | `traffic/passby_wet_03.mp3` |
| https://freesound.org/people/jmdh/sounds/181177/ | jmdh | `Body falling to floor.wav` | `foot/bodyfall_02.mp3`, `foot/bodyfall_03.mp3` |
| https://freesound.org/people/Starvolt/sounds/189220/ | Starvolt | `Fence Rattle 1 Front.wav` | `act/fence_rattle_01.mp3` |
| https://freesound.org/people/elliott.klein/sounds/189630/ | elliott.klein | `Spark` | `car/hotwire_02.mp3`, `incident/clamp_02.mp3` |
| https://freesound.org/people/kalisemorrison/sounds/202531/ | kalisemorrison | `cash drawer and receipt.wav` | `ui/cash_spend_03.mp3` |
| https://freesound.org/people/squareal/sounds/237375/ | squareal | `Car Crash` | `car/crash_heavy_01.mp3` |
| https://freesound.org/people/squashy555/sounds/319512/ | squashy555 | `pigeon.wav` | `animals/pigeon_coo_01.mp3`, `animals/pigeon_coo_02.mp3`, `animals/pigeon_coo_03.mp3`, `animals/pigeon_coo_04.mp3` |
| https://freesound.org/people/sqeeeek/sounds/326543/ | sqeeeek | `WetFootsteps.wav` | `footsteps/wet/step_07.mp3`, `footsteps/wet/step_08.mp3`, `footsteps/wet/step_09.mp3` |
| https://freesound.org/people/VSokorelos/sounds/346169/ | VSokorelos | `Cardboard Box Drop.wav` | `service/box_drop_01.mp3` |
| https://freesound.org/people/BeeProductive/sounds/376935/ | BeeProductive | `ATM.wav` | `act/atm_01.mp3`, `act/atm_02.mp3` |
| https://freesound.org/people/13FPanska_Sychra_Petr/sounds/379372/ | 13FPanska_Sychra_Petr | `bus_door_opening.wav` | `bus/doors_01.mp3` |
| https://freesound.org/people/kev_durr/sounds/396470/ | kev_durr | `Electric Sparks.wav` | `car/hotwire_01.mp3` |
| https://freesound.org/people/Mystikuum/sounds/401820/ | Mystikuum | `dog_growling_mono_4824.wav` | `police/k9_growl_01.mp3` |
| https://freesound.org/people/douglasbruce@look.ca/sounds/403715/ | douglasbruce@look.ca | `Transport truck roll up door open - close edited.wav` | `service/rollup_close_01.mp3`, `service/rollup_open_01.mp3` |
| https://freesound.org/people/kyles/sounds/406197/ | kyles | `door metal big heavy close kinda slam thud echo offmic.wav` | `people/stair_door_02.mp3` |
| https://freesound.org/people/deoking/sounds/411678/ | deoking | `BoxDropx4.wav` | `service/box_drop_02.mp3`, `service/box_drop_03.mp3`, `service/box_drop_04.mp3` |
| https://freesound.org/people/DylanTheFish/sounds/417994/ | DylanTheFish | `Body fall.wav` | `foot/bodyfall_01.mp3`, `police/tackle_01.mp3` |
| https://freesound.org/people/mrh4hn/sounds/426616/ | mrh4hn | `Footsteps in Crunchy Fall Leaves_1.wav` | `footsteps/leaves/step_new_01.mp3`, `footsteps/leaves/step_new_02.mp3`, `footsteps/leaves/step_new_03.mp3`, `footsteps/leaves/step_new_04.mp3`, `footsteps/leaves/step_new_05.mp3` |
| https://freesound.org/people/holderall/sounds/432508/ | holderall | `Open header V8 cars idling and revving` | `car/engine/v8_high.mp3`, `car/engine/v8_high.ogg`, `car/engine/v8_idle.mp3`, `car/engine/v8_idle.ogg`, `car/engine/v8_mid.mp3`, `car/engine/v8_mid.ogg`, `car/rev_v8_01.mp3`, `car/rev_v8_02.mp3` |
| https://freesound.org/people/kyles/sounds/450225/ | kyles | `truck pickup door open close real nice slam.flac` | `car/door_close_heavy_05.mp3`, `car/door_close_heavy_06.mp3`, `car/door_open_heavy_05.mp3` |
| https://freesound.org/people/kyles/sounds/450808/ | kyles | `school bus old rattly idle various diesel truck semi dump.wav` | `bus/schoolbus_idle.mp3`, `bus/schoolbus_idle.ogg` |
| https://freesound.org/people/kyles/sounds/454148/ | kyles | `ratchet pulley winch pull metal plastic junk slide rattle.flac` | `service/winch_01.mp3` |
| https://freesound.org/people/kyles/sounds/454420/ | kyles | `bus coach ext pull up brake air release idle.wav` | `bus/air_brake_02.mp3`, `bus/bus_idle.mp3`, `bus/bus_idle.ogg` |
| https://freesound.org/people/kyles/sounds/455738/ | kyles | `delivery truck metal ramp unhook take out slam ground put back steps walk on.flac` | `service/ramp_01.mp3`, `service/ramp_02.mp3`, `service/ramp_03.mp3` |
| https://freesound.org/people/Breviceps/sounds/462862/ | Breviceps | `Passing Car (Wet road)` | `traffic/passby_wet_01.mp3` |
| https://freesound.org/people/ittou/sounds/465451/ | ittou | `foley_Cardboard Box Drop.wav` | `incident/pkg_grab_01.mp3`, `incident/pkg_grab_02.mp3`, `service/box_drop_05.mp3`, `service/box_drop_06.mp3` |
| https://freesound.org/people/aunrea/sounds/485952/ | aunrea | `Cat Hissing` | `animals/cat_hiss_02.mp3` |
| https://freesound.org/people/shelbyshark/sounds/521219/ | shelbyshark | `Grocery Drop.mp3` | `people/bags_down_01.mp3` |
| https://freesound.org/people/Nox_Sound/sounds/522221/ | Nox_Sound | `Vehicle_Car_Peugeot_308_Acceleration_Idle_Mono.wav` | `car/engine/sedan_mid.mp3`, `car/engine/sedan_mid.ogg` |
| https://freesound.org/people/Nox_Sound/sounds/522225/ | Nox_Sound | `Vehicle_Car_Peugeot_308_Idle_Exterior_Loop_Mono_02.wav` | `car/engine/sedan_idle_b.mp3`, `car/engine/sedan_idle_b.ogg` |
| https://freesound.org/people/UnplugTheFridge/sounds/531073/ | UnplugTheFridge | `Plastic Grocery Bag Foley` | `people/bags_carry_loop.mp3`, `people/bags_carry_loop.ogg`, `people/bags_rustle_03.mp3`, `people/bags_rustle_04.mp3` |
| https://freesound.org/people/patchytherat/sounds/531566/ | patchytherat | `puddle footsteps.wav` | `footsteps/wet/step_01.mp3`, `footsteps/wet/step_02.mp3`, `footsteps/wet/step_03.mp3` |
| https://freesound.org/people/magnuswaker/sounds/531755/ | magnuswaker | `Gulp - Hard Swallow` | `act/gulp_01.mp3` |
| https://freesound.org/people/deerlord/sounds/534853/ | deerlord | `MetalScrape_4.wav` | `car/scrape_loop.mp3`, `car/scrape_loop.ogg` |
| https://freesound.org/people/NachtmahrTV/sounds/553238/ | NachtmahrTV | `Walking through puddle` | `footsteps/wet/step_04.mp3`, `footsteps/wet/step_05.mp3`, `footsteps/wet/step_06.mp3` |
| https://freesound.org/people/C-V/sounds/565598/ | C-V | `Diesel idle 1.wav` | `car/engine/diesel_truck_idle.mp3`, `car/engine/diesel_truck_idle.ogg` |
| https://freesound.org/people/MWsfx/sounds/575388/ | MWsfx | `Chain Link Fence - Impacts.wav` | `act/fence_01.mp3`, `act/fence_02.mp3`, `act/fence_03.mp3`, `act/fence_04.mp3` |
| https://freesound.org/people/the_toilet_guy/sounds/580530/ | the_toilet_guy | `school bus with squeaky air brakes passing from left to right` | `bus/schoolbus_brake_01.mp3` |
| https://freesound.org/people/Urkki69/sounds/587177/ | Urkki69 | `Sizzling Steaks on a Gas Grill` | `people/grill_loop.mp3`, `people/grill_loop.ogg` |
| https://freesound.org/people/thecommondanger/sounds/587928/ | thecommondanger | `BROKEN CAR WINDOW.wav` | `car/glass_shatter_01.mp3` |
| https://freesound.org/people/magnuswaker/sounds/592388/ | magnuswaker | `Car Crash (with Glass)` | `car/crash_heavy_02.mp3` |
| https://freesound.org/people/PostProdDog/sounds/607820/ | PostProdDog | `bus air brakes and drive away` | `bus/air_brake_03.mp3` |
| https://freesound.org/people/Therancher01/sounds/610774/ | Therancher01 | `Crown Victoria Startup and idle.m4a` | `car/engine/suv_idle.mp3`, `car/engine/suv_idle.ogg` |
| https://freesound.org/people/Garuda1982/sounds/613963/ | Garuda1982 | `single car drives by on a wet country road field recording` | `traffic/passby_wet_02.mp3` |
| https://freesound.org/people/kyles/sounds/637509/ | kyles | `dumpster garbage bin lid heavy open thud1.flac` | `act/dumpster_lid_01.mp3`, `act/dumpster_lid_02.mp3`, `act/dumpster_lid_03.mp3` |
| https://freesound.org/people/kyles/sounds/637516/ | kyles | `engine idle van diesel exhaust CBC microwave truck back2 close.flac` | `car/engine/diesel_truck_idle_b.mp3`, `car/engine/diesel_truck_idle_b.ogg` |
| https://freesound.org/people/Mbytemama93/sounds/666604/ | Mbytemama93 | `cuffs locking.mp3` | `police/cuffs_01.mp3` |
| https://freesound.org/people/freemaster2/sounds/670176/ | freemaster2 | `House sparrows` | `animals/sparrow_01.mp3`, `animals/sparrow_02.mp3`, `animals/sparrow_03.mp3` |
| https://freesound.org/people/chungus43A/sounds/745811/ | chungus43A | `2005 New Flyer D40LF bus engine sound` | `bus/bus_drive.mp3`, `bus/bus_drive.ogg` |
| https://freesound.org/people/logancircle2/sounds/794264/ | logancircle2 | `Muscle Car Revving Engine in the distance` | `car/rev_far_01.mp3` |
| https://freesound.org/people/okpato123/sounds/801435/ | okpato123 | `air brake sound effect` | `bus/air_brake_01.mp3` |
| https://freesound.org/people/randbsoundbites/sounds/829986/ | randbsoundbites | `Low dog growl` | `police/k9_growl_02.mp3` |
| https://freesound.org/people/Milkybread/sounds/830376/ | Milkybread | `Cars running over puddles. [ Close traffic, cars, wet road, puddle sounds, after rain ]` | `traffic/puddle_splash_01.mp3`, `traffic/puddle_splash_02.mp3`, `traffic/puddle_splash_03.mp3` |
| https://freesound.org/people/pnwheeler/sounds/831721/ | pnwheeler | `Diesel bus pulling away` | `bus/pullaway_01.mp3` |
| https://freesound.org/people/NevenaVe/sounds/867199/ | NevenaVe | `Garbage truck` | `service/trash_truck_idle.mp3`, `service/trash_truck_idle.ogg` |
| https://freesound.org/people/loganzsound/sounds/874840/ | loganzsound | `Hyundai Elantra Sport Idle Exhaust Loop Medium` | `car/engine/sedan_idle.mp3`, `car/engine/sedan_idle.ogg` |
| https://freesound.org/people/Mihacappy/sounds/875299/ | Mihacappy | `bus_idle_pullaway.wav` | `bus/pullaway_02.mp3` |

**Credit line (CC0, voluntary):** Additional sounds from Freesound.org users (CC0): 13FPanska_Sychra_Petr, BeeProductive, Breviceps, C-V, DylanTheFish, Garuda1982, Lunardrive, MWsfx, Mbytemama93, Mihacappy, Milkybread, Mystikuum, NachtmahrTV, NevenaVe, Nox_Sound, PostProdDog, Starvolt, Therancher01, UnplugTheFridge, Urkki69, VSokorelos, Zabuhailo, aunrea, chungus43A, cognito%20perceptu, daboy291, dansotak, deerlord, deoking, douglasbruce@look.ca, elliott.klein, freemaster2, holderall, ittou, jc144940, jmdh, kalisemorrison, kev_durr, kyles, logancircle2, loganzsound, magnuswaker, mrh4hn, okpato123, patchytherat, pnwheeler, qubodup, randbsoundbites, shelbyshark, soundmary, sqeeeek, squareal, squashy555, the_toilet_guy, thecommondanger.


## D. Derived from files already in this folder (inherit their licence)

| Derived from | Our files |
|---|---|
| `car/ignition_01.ogg` (GGBotNet / OGA contributor, CC0) | `car/crank_fail_02.mp3`, `car/crank_fail_03.mp3` |

## E. Speech: offline text-to-speech renders (project-original audio)

| Voice / tool | Licence | Our files |
|---|---|---|
| **espeak-ng 1.51** (Debian package `espeak-ng 1.51+dfsg-12build1`), rule-based formant synthesis with its built-in variants: `en-us+f4` (dispatcher, dispatch parts), `en-us+m3` (car-radio chatter, shouts), `en-us+m7` (air unit), `en-us+m1` (megaphone), `en-us+f2` (bus PA) | Project-original audio. espeak-ng is GPL-3.0 software; its output audio is not covered by the GPL. A formant synthesizer contains no recorded voice and no voice model trained on a dataset, so there is no dataset licence to inherit. Radio / megaphone / PA / shout effects baked with ffmpeg. Re-rendered 12-10 (SND FIX M1); render script `scratchpad/sndfix/tts_espeak.py`. No real person's recorded voice is shipped. | 78 files under `speech/`: `speech/bus/announce_01-06.mp3`, `speech/police/{dispatch_01-20, part_*, air_01-04, chatter_01-08, megaphone_01-06, shout_01-08}.mp3` |

Line texts are stored in `manifest.json` (`texts`). Streets named: Security Blvd, Ingleside Ave, Forest Park Ave, Windsor Mill Rd, Mount Vernon Dr.


## F. MP3 twins of the pre-12-09 Ogg files (same licence as the Ogg row above in sections 1-4)

Same-name `.mp3` next to each existing `.ogg` (104 files): every file in `ui/`, `car/`, `world/`, `footsteps/*/`, `life/dog_bark_*` (dog barks 01/02/07/08/09 tail-trimmed to 1.6 s), plus 30 s mono seamless-loop twins of the beds `ambience/{amb_rain_a,amb_rain_b,amb_traffic_distant,amb_wind_gusts,rain_gutter_detail}.mp3`, `world/{ac_hum_loop,drips_loop}.mp3`, `car/{engine_loop_a,engine_loop_b}.mp3`. `life/birds_amb_*` and `frogs_amb_01` (CC-BY Pompei2) got no twin (off in December).


## G. Considered and not used (12-09)

| Source | Reason |
|---|---|
| Piper voices hfc_female / hfc_male (Hi-Fi-CAPTAIN) | CC BY-NC-SA dataset: rejected |
| Piper voice ryan (RyanSpeech) | CC BY-NC-SA dataset: rejected |
| Piper voices lessac, amy, l2arctic | unclear / non-commercial dataset terms: not used |
| Piper voice en_US-joe-medium (used 12-09, REMOVED 12-10) | its model card says "Dataset License: CC0" but also "Finetuned from U.S. English lessac voice"; the lessac checkpoint was trained on the Blizzard 2013 Lessac data, whose licence page could not be read from this session and which this file already rejects as unclear. A fine-tuned model inherits those weights, so the 78 joe renders were replaced by espeak-ng renders (section E); no joe audio ships |
| Other Piper voices (kathleen, kristin, norman, bryce, john, libritts_r) | not used: the voice files are served from a host this session cannot reach, and a Piper voice fine-tuned from lessac would carry the same provenance question as joe |
| Recorded laughs, children, crowds, coughs (BSB / Freesound) | owner rule 12-09: no real people's recorded voices; these ids are procedural (N1/N2) |
| BSB "iPhone - Camera" | Apple UI sound: not used; SLR shutters used instead |
| Pixabay | host refused the connection (403) from this session; nothing taken |

## 2026-12-26 AUDIO PASS addition (owner order: no robotic audio anywhere)

| File | Source | License | Notes |
|---|---|---|---|
| sfx/police/siren_wail_loop.ogg / .mp3 | "Whelen Wail" by Jefflix, Freesound sound 157867 — a wail miked directly from the Whelen siren box | CC0 (Creative Commons 0, per the sound page) | One full 5.0 s wail cycle extracted and wrap-crossfaded into a seamless loop in the sample domain; peak-normalized -1 dBFS; mono 32 kHz twins (40,387 B ogg / 40,725 B mp3). Replaces the synthesized S1/S2/S3 siren recipes for pol.siren_wail / pol.siren_yelp / pol.siren_hilo / ems.siren / fire.siren / amb.distant_siren. |

Retirements the same day (no files added): the Kokoro TTS line/bark files under assets/audio/voice/ are no longer played (kept on disk for provenance; Josiah's REAL recordings vm-roast/vm-voicemail still play via VOICE.clip); speechSynthesis barks disabled; the oscillator recipe set (formant/tonal/melodic PROC recipes) is gated off in code; the ENGSYN synth engine fallback and EV pair are replaced by the real GGBotNet engine_loop_a/b recordings (section 2) or silence; the ffmpeg-synthesized world/ac_hum_loop.ogg (section 4) is no longer played. This supersedes the 12-09 house note above ("these ids are procedural (N1/N2)") for voice ids: they are now silent with subtitles, per the owner's 2026-12-26 order.
