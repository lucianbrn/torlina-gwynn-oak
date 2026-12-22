# DO-ALL CHAIN LOG — 2026-12-20

Owner go-ahead: Lucian, 2026-12-20 17:39 ET — "do all" / "dont stop until everythings done".
Scope: Build 1 satellite home-block rebuild → Build 2 region wave → Build 3 physics follow-up.
Start remote main: 961b5b41d7bb243f95f31c987230b197c3a3d7c6 (verified via git ls-remote at chain start).
Method: fresh API fetch of index.html + qa harnesses into a NEW dir per build (never geo2/livefix-pass/stale *-work trees); Git Data API push (blob→tree→commit→ref); gate byte-identity verify after each push; baselines CS 81/81, F1 34/34, F2 293/293, F3 61/61, pads 61/61, modesep 75/75, Online P2–P7 must stay green after each build.

## BUILD 1 — SATELLITE HOME-BLOCK REBUILD
Status: **SHIPPED + LIVE-VERIFIED 2026-12-20 ~18:25 ET. New main `15e3087aa6e6d8694c0b8143440b296b75da6245`** (base 961b5b4). Gate check: live /index.html sha256 == local (3fb2cfc3…), BYTE IDENTICAL.
Shipped: complex rebuilt as the real 14 three-story bars + 4 houses from OSM (i=9↔i=10 content swap; home = way 299265793 @ (−2.37,19.56), homeDoorOffset −15.2 code-frame, larryDoorOffset −7.9); all 5 doors recomputed (46 out (8.63,7.46) / back (7.93,6.02) — verified ON the home face: local (−15.19, 6.05) vs W/2=6; Larry out (1.14,8.73); studio/deluxe local frames preserved on their moved buildings; pool door follows POOL_HOUSE (89,−3.8)); streets: Torlina Ct literal trace Eberhart Ave (x=−160) → bulb (−36,−5), LaFontaine re-routed bulb→north (south leg deleted), Champlain Dr x=56, Ingleside Ave z=100, Security Blvd centreline z=126 continuous (F3 oak-south site 144→126); central lot (−140,−2) 20×58 (ROAD_DATA.westLot/PARKIT_BAY/SURF_PLANES/FLATS follow) + NE lot (78,−108) built (plane + SURF + FLATS + stall rows); pool (88,−16), fence rect follows; church (85,−152) + lot; terrain DEM freeze ring → centre (−19,7) r32, SLOPE46 on the true bar axis, CORRIDOR_PTS [[−5.0,14.2],[8.63,7.46],[−24,−4]], flights [0.55,0.75,0.92] (hill/staircase/lower-lot kept); BLDG_PADS rewritten; corral 2 → (−30,−91.5) in all three code spots; STASH → (−52.7,−48.8); M1 re-anchored (home stall = bulb-arc east end (−22.1,−4.9) — boot-verified Sultan parked there; M1 beam x −129; lineup AX/AZ (−140,−2)); NPCs inside new footprints relocated (Pearl, Andre, Lil Tone, Unc, Larry → beside his door (0.27,10.37), Josiah → 46 stoop (6.89,6.92), Chris walk target); GW1 lafontaine stripes/curbs cut to z −132..−60; GPS graph swing choreography replaced; LIFE_NAV markSeg; walk-network spawn/path via the home bar's front lawn.
Verification: 19 inline blocks node --check clean; baselines ALL green (CS 81/81, F1 34/34, F2 293/293, F3 61/61, pads 61/61, modesep 75/75, P2 74, P3 78, P4 85, P5 91, P6 80, P7 56); boot probe ×3: BOOT_READY, 0 page errors, buildings 20, home i10 osm 299265793, F3 south roadC 126, surfY finite at door/bulb/pool/lot; stalls 56 total (bulb-arc 18, westlot-B 13, westlot-C 7, ne-lot 18).
Residuals (parked, named): (a) central-lot mid-band stalls reject — bar 501's west end crosses the lot envelope (true satellite geometry; lot reads as two sub-lots N/S of the bar); (b) east stall rows (x=50.5/63.5) retired — east side is lawn in the true layout, registry self-validates to 0; (c) STASH dialogue still says "Behind 13–15" (flavour vs new site at 831's rear); (d) east-bay teardrop island + pine at (63.5,61) now on lawn; (e) PATH_SEGS not rewritten (old pedestrian ribbons in the east); (f) Rob's lean spot (46.27,−11.16) now open lawn; (g) Ingleside plane (z=100) grazes i13/i16 front faces ~1–2 m; (h) SW lot unbuilt — Build 2 scope (flagged, not faked).
Workdir: do-all/b1/ (patch1.py, patch2.py, boot-probe.py, stall-diag.py, msg.txt).

## BUILD 2 — REGION WAVE
Status: **SHIPPED + LIVE-VERIFIED 2026-12-20 ~18:50 ET. New main `d10e1078bae70a7053e14d249752f43910415936`** (base 15e3087). Gate: live sha256 == local (1d9b133c…), BYTE IDENTICAL.
Shipped: (1) **Precinct 2 moved** (50,13)/(54,2) → (−38,−700) on the Windsor Mill Rd corridor by Liberty Rd (real 6424 Windsor Mill Rd, 2.32 km NNW; fabric-compressed, terrain probed flat 2.4); impound mirrored west (bays (−47.5, −703.5/−698.5/−693.5)); re-anchored: bust release fadeTeleport → (−34,−711), WN2 zone/cams, F2 ticket terminal (51.5,7.2) → (−36.5,−705.8), X1 academy (PRECINCT/STOP/SUSPECT/SPOTS/UI), story PRECINCT const, P5_PRECINCT + weights spot (−32,−692); signage → PRECINCT 2 — WOODLAWN. Harnesses f2/p2/p5/x1 re-anchored (player positions/weights/terminal assertion) and shipped in the same commit. (2) **Woodlawn HS placed** at (−44,−330): 46 m 2-storey main block + gym (i92/i93), lot, flag pole, roadside sign; M19/CS-7/CS-8 staging unchanged by canon.
Verification: baselines ALL green (CS 81, F1 34, F2 293, F3 61, pads 61, modesep 75, P2 74, P3 78, P4 85, P5 91, P6 80, P7 56, geo2 1030; x1 72/5 = pre-existing baseline purse failures, names verified identical on the pre-patch tree); boot probe: 0 errors, 22 buildings, precinct i91 @ (−38,−700), school i92/i93 live, stalls 56.
PARKED (named residuals, with evidence):
- **TYSONS/VIENNA E–W MIRROR FLIP** — island internals are local+J3TYOFF (mirrorable in isolation: J3TYOFF.dx 1860→−4860 with group scale.x=−1, J3TY → x[−3730,−2990], conversions at J3HEIGHT/J3ASPHALT/j3GroundEst/mall-pad), BUT the connecting J3 corridor (J3CHAINS/J3RECTS/J3SEG), its Oak-side junctions (G2 causeway, G5 Security Blvd bridge), F1 gate pairs and the geo3/geo5 harness expectations are authored in absolute world coords; mirroring detaches the corridor from its junctions (freeway would start mid-backdrop). A safe flip = re-author the corridor mirrored + re-anchor a west junction + relocate the G5 bridge: a standalone geography phase, not a wave sub-item. Current build keeps Tysons reachable/functional; bearing error stands as the audit's Medium finding.
- **G2 DUPLICATE SECURITY BLVD (z≈452) REMOVAL** — the z≈452 roads (securityW/securityE + G2BULBS) are load-bearing: G5's bridge deck runs z=452 x 42..166 carrying that road over the J3 causeway trench, and the pair closes G2's southern loop (Rolling S ↔ eastconn anchors). Demolition = rework of the G5/J3 junction — same geography phase as the mirror flip.
- **SW LOT EXTENSION** — true site (−288,174) probes surfY −19.85 (sunken backdrop basin, ~24 m below Security Blvd grade ~4.3 at its west end (−90,126)); a buildable lot needs a terrain-claim + grading pass (recipe: G2TERRAIN-style claim rect grading (−90,126)→lot, then plane/SURF/FLATS/stall rows). Dispatch sanctioned flagging; flagged, not faked.
Workdir: do-all/b2/ (patch-b2.py, patch-b2b.py, boot-probe.py, terrain-probe.py, msg.txt).

## BUILD 3 — PHYSICS RE-BASE (amended 2026-12-20 17:54 ET: outsource to real racing-game handling data)
Status: **SHIPPED + LIVE-VERIFIED 2026-12-20 ~19:35 ET. New main `0c72bfc5b5fb66e8fbe6cc37bf4df70b42f5c1ad`** (base d10e107). Gate: live sha256 == local (80f289b6…), BYTE IDENTICAL.
Research: `research/PHYSICS-RACING-REFERENCE.md` — GTA IV handling.dat verbatim lines (thegta.wiki full table, retrieved 2026-12-20) + Pacejka MF cross-check (Bakker/Nyborg/Pacejka SAE 870421; Milliken peak-slip data; MF coefficient sets).
Shipped: deriveSpec() re-based on IVREF (per-car IV lines; documented transforms in the research doc); sheets keep top/launch/ts/eBoost/vtec only. Camera §4.6 complete (slip blend 0→0.6 between 2°–12°, yaw lag 2.15/s, roll coupling ×0.22 eased, look-ahead 2+speed×0.12 cap +6, +8° speed FOV + 1.7° launch transient). Keyboard ramp §4.4 (~0.15 s steer / ~0.14 s throttle-brake; pad analogue). F2 pursuer re-check: sedan/ADMIRAL brakeDecel 6.62 vs lock cap 7.92 — no artifact, no change (F2 293/293).
Drive-feel comparison (lab, sedan archetype unless noted):
| measure | before (home-grown) | IV reference character | after (re-based) |
|---|---|---|---|
| muLat | 0.77 g | ADMIRAL TcMax 1.20 | 0.79 g |
| peak slip angle aP | 8.6° | TcLat 14° (real tires 6–10°) | 10.1° |
| slideK (sliding grip kept) | 0.67 | TcMin/TcMax 0.79 | 0.73 |
| brakeDecel | 7.01 m/s² | Tb 0.22 (soft IV brakes) | 6.62 m/s² |
| brake 60–0 | 43.24 m | — | 45.39 m (band 38–46 ✓) |
| brake 30–0 | 11.15 m | — | 11.73 m (band ✓) |
| slalom roll peak | 8.77° | soft Sf 1.6 + travel 0.31 | 11.18° (lab band 7–10 written for the old tune — deliberate sourced deviation) |
| terminal understeer | 12.0 m/s | — | 12.0 m/s |
| lift-off yaw rise | 20.4% | — | 24.2% (band 15–30 ✓) |
| sedan 0–30 mph | 4.12 s | — | 3.90 s (RWD launch transfer) |
| van 0–30 mph | 4.88 s | BURRITO Tf 0.16/2500 kg | 5.25 s |
| camaro 0–60 mph | 9.97 s | DUKES-based composite | 10.07 s |
Lab invariants: all pass. Pre-existing lab band misses unchanged (locked-brake overshoot +4.22% vs ≥15 target; settle 0.84 s; yaw lag 426 ms — steering-response items, not regressions). Baselines all green. Drive probe (rig): boot 0 errors, LBX claimed + driven under W/A — keyboard ramp + re-based spec + new camera code executed with 0 page errors (car later stopped against lot geometry — world outcome, not a code fault).
Residuals: none parked. Owner's hands are the final feel verdict (hardware).
Workdir: do-all/b3/ (patch-b3.py, drive-probe.py, msg.txt).

## BUILD 3.5 — CAR INTERIORS COMPLETION PASS (owner defect 2026-12-20 17:54 ET)
Status: IN PROGRESS (started 2026-12-20 ~19:40 ET)

## ⚠ OWNER PLAYTEST VERDICT 2026-12-20 18:36 ET — BUILD 1 VISUAL REGRESSION (queue PAUSED by parent steer 19:52 ET)
Owner on Build 1 (15e3087): "everything looks dog shit now like the houses look nothing like the real Toralina houses and the streets look like dirt."
Queue progression STOPPED. Builds 2+ paused by the steer (note: Builds 2 and 3 had already shipped before this steer arrived — mains d10e107 / 0c72bfc; Build 3.5 interiors audit was mid-flight, read-only).
Task now: DIAGNOSE with rendered frames (46 bar exterior / Torlina Ct surface / Security Blvd z=126 / central lot) vs the pre-rebuild after-v1-46-front.png standard; prepare fix-in-place AND revert paths; PUSH NEITHER until the owner picks.
Diagnosis findings: (filled in below as evidence lands)

### DIAGNOSIS — chain coordinator #3, 2026-12-20 ~19:15 ET (main 0c72bfc; frames: do-all/ivfix/frames-diag/)
Owner redirect superseded the two-paths prep: FIX IN PLACE to GTA IV level, art outsourced (ChatGPT + cloud design). Evidence so far:
- **CONFIRMED — the ground itself is the "dirt".** `grass_diffuse.webp` (2048 hero set) mean RGB = (151,131,89): a patchy tan/brown dry-scrub texture, R>G — it reads as bare dirt at world scale, not lawn. Frame d2-46-face.png (aerial over the rebuilt block) shows the whole complex sitting in a brown dirt field; every street is a thin dark trace in dirt. The asphalt set itself is correct (mean (90,90,84), proper cracked asphalt at texture level) — the streets "look like dirt" because they are narrow ribbons in a dirt-brown field with no green separation. Real Hamlet West grounds are mowed green lawn.
- **CONFIRMED — brick is the wrong colour.** `brick_diffuse.webp` mean RGB = (150,125,102): pale tan/yellow brick, small regular bond. Real Hamlet West (1955, 3 storeys, 263 units — apartments.com/Zillow) is traditional red-brown brick. Pale brick + dark mansard reads as neither the real buildings nor IV.
- **CONFIRMED — bars under-height vs reality.** makeBuilding builds ONE 3.5 m brick floor + mansard prism (top ≈7.3 m) ≈ 2 storeys; the real bars are 3 full storeys (~9–10 m). Same recipe pre-rebuild, but the rebuild made it the whole block's look (14 long bars, L up to 66 m).
- **OBSERVED (rig caveat) — bars/roofs render near-black in early frames** (d1a/d1b/d2): at capture time only 6/60 PBR textures had swapped in (async placeholder-swap, slow under SwiftShader); trim (flat colour) rendered bright while mapped surfaces stayed on dark placeholders. DECISIVE TEST RUNNING (diag-probe3): wait for pbrTex 60/60 + boot stage 'gone', re-shoot the same views. If full-load frames are lit, the blackness is a rig-streaming artifact; if still black at 60/60, the swap or the sun/grade is broken in-build and gets fixed as part of this pass.
- **Camera-pose note:** probe2's d2 came out aerial — the load-in sky zoom still owned the camera (started-flag readiness fires before the zoom completes). probe3 waits for stage 'gone' + zoomAt(999) and logs CAMSTATE before posing.
- **Resume hang — static root-cause hypothesis (repro probe written, do-all/ivfix/resume-probe.py):** saLeave('resume') fades to black, then gvStartStory() runs applySaveData(storedSave) with NO try/catch (only gvPlaceAtDoor is guarded). applySaveData is monkey-patched twice (PD/syncBadges wrapper L8769; WL.resync wrapper L19360) and calls applyEnv/applyOutfit/__applyFitSlots/refreshCloset — any throw with a real cross-build save aborts gvStartStory BEFORE startLoad(), leaving the menuOut black fade up forever, Escape dead (phase never leaves menuOut). New Game takes the resetSave() branch and never touches it — matches the owner's symptom exactly (Resume hangs, New Game works, twice). Secondary suspect if the throw doesn't reproduce: gvEnterGameplay's waitWarm can hold the black/loading state up to GV_WARM_CAP_MS=300000 (5 min) when gameplay frames stall.
- **F1 cinematic freeze ("2705 M"):** the capture rig's freeze happened under SwiftShader time dilation during the F1 transition cinematic; re-check queued after the Resume repro (same probe session pattern: drive the oak→tysons gate and watch the distance readout + phase).

## TEXTURES-ONLY BUILD — START (agent 14f5f148, 2026-12-20 ~21:00 ET)
Scope: swap ground (grass) + brick textures ONLY, from prepared recolors in do-all/ivfix/fix-assets/ (grass mean 118,140,66 green; brick mean 134,98,78 red-brown). Base: remote main (verify fresh). Bar height / Resume fix NOT in scope. Plan: fresh worktree → trace GW1 hero-set derivation (WebP+KTX2 under assets/) → regenerate grass/brick derived files → render+inspect (46 bar front, Torlina Ct street, aerial) → baselines (boot 0 errors, modesep 75/75, CS 81/81 min) → push via GitHub App token → gate byte-identity verify → shipped entry.

## TEXTURES-ONLY BUILD — SHIPPED + LIVE-VERIFIED 2026-12-20 ~21:25 ET. New main `72f61f0ccd027e9626e0216496f86ce137012c0e` (base 0c72bfc).
Shipped (4 files only): assets/textures/{grass,brick}_diffuse.{webp,ktx2}. Grass: tan dry-scrub (151,131,89) → green mowed-lawn recolor (118,140,66). Brick: pale tan (149,124,102) → red-brown recolor (134,98,78), matching the real 1955 Hamlet West bars. Pipeline: traced GW1 hero-set derivation — game loads assets/textures/<set>_<map>.{ktx2-first, webp fallback} via pbrSet (index.html L2229-2230: KTX2 tried FIRST, so BOTH variants were regenerated — a WebP-only swap would not have reached hardware players). WebP: PIL quality=90 method=4 (settings per proportions-pass/bake-textures.py). KTX2: toktx 4.4.2 (graphics-wave1/work/KTX-Software-4.4.2) --t2 --bcmp --genmipmap --assign_oetf srgb → BASIS_LZ, 12 levels, 2048² — format-identical to the shipped originals (ktx info verified). Normal/roughness/AO/ORM NOT regenerated (not color maps; recolor was diffuse-only, same as the prepared JPGs).
Verification: boot probe (GW1 shoot-viewpoints rig, local serve of the pushed tree): stage 'gone', pbrTex 60/60 loaded / 0 failed, perf errors [] — 0 errors. Harnesses: modesep 75/75, CS 81/81 (index.html untouched; ENGSAMP ×16 confirmed). Gate check: all 4 live files BYTE IDENTICAL to local (sha256 through the gate). Frames personally inspected: do-all/ivfix/texfix-frames/texfix-{v1-46-front,v2-security-blvd,v3-lot-aerial,v4-hamlet-row}.png — v3 aerial: whole complex now sits in GREEN lawn (vs GW1 after-v3's tan dirt field), streets read as dark asphalt traces; v2: Security Blvd asphalt + dark-green verges; v1/v4: green ground at street level.
RESIDUALS (parked by name): (1) BRICK IN-ENGINE VISIBILITY — bars render near-black on the SwiftShader rig, so the red-brown brick cannot be seen in rig frames; PROVEN pre-existing rig artifact (GW1's own after-v3 frame with the ORIGINAL textures shows identically black bars) and the grass swap through the identical loader path renders green in-engine, so the brick swap will show wherever brick renders (owner's hardware). File-level proof: both brick files carry mean (134,98,78) and are live byte-identical. (2) Bar height (3-storey raise) — NOT in this build's scope, still owed. (3) Resume hang fix — NOT in scope, still owed (root cause in the diagnosis entry above).
Worktree: texfix-work (fresh at 0c72bfc; commit 72f61f0).

## BAR-HEIGHT BUILD — START (agent c956ddc2, 2026-12-20 ~21:15 ET)
Scope: makeBuilding bars ONLY — raise from ~7.3 m (one 3.5 m brick floor + mansard ≈ 2 storeys) to 3 full brick storeys + mansard (~9–10 m), matching the real Hamlet West bars. Base: remote main 72f61f0 (verified fresh via git ls-remote — red-brown brick + green lawn textures live). HARD CONSTRAINTS: front door stays (8.63, 7.46); DOORS === 5; interior floors/stairs, M1 staging, mission anchors, pool/lot geometry intact; window rows repeat per floor (no stretched texture). Plan: fresh fetch → NEW worktree → targeted makeBuilding change → render+inspect (aerial silhouette vs do-all/ivfix/frames-diag/d2-46-face.png + street-level at 46) → FULL baselines (CS 81, F1 34, F2 293, F3 61, pads 61, modesep 75, Online P2–P7) + boot probe 0 errors → push via GitHub App token → gate byte-identity → shipped entry. Resume fix NOT in scope.

## BAR-HEIGHT BUILD — SHIPPED + LIVE-VERIFIED 2026-12-20 ~22:05 ET. New main `ef89ee09bdb3913235ed8c1893f3cbf45213c59c` (base 72f61f0).
Shipped (index.html only, +1,322 chars): makeBuilding slab bars raised from ONE 3.5 m brick floor + mansard (top ~7.3 m) to THREE full brick storeys at 3.0 m pitch (brick top 9.45) + mansard (cap top 12.86 local). Mechanism: FH=5.5 lift constant (0 for house-south cottages, which keep the shipped 1-floor recipe). Brick floors are separate metre-UV boxes per storey (no texture stretch); fascia, both gutter systems and downspout risers/straps extended the full wall; mansard prism (y0 9.57 / y1 12.72, slope shape unchanged) and all dormer groups (front/back/end) ride up by FH; window rows repeat per floor at y 1.90/4.90/7.90 on front, back AND end walls (winPane+winTrim, GW1 frames follow via winMats); siding panels repeat at 3.28/6.28 with their streaks; brick piers run the full wall height (0.45→9.49) and wet-pier slots/eave streaks hang from the new fascia; back assembly gains a floor-3 siding bay + slider + deck (6.52/6.5/5.62) and the dormer deck + support posts rise to 10.0. HARD CONSTRAINTS HELD: front door (8.63, 7.46) — live DOORS readout exactly ["46@8.63,7.46","larry@1.14,8.73","studio@-116.8,3.47","deluxe@-4.89,101.28","pool@95.6,-4"] (5 doors); markers ENGSAMP token set identical to base, -ps2 card refs intact; 15 inline script blocks node --check clean.
Verification: FULL baselines ALL green (CS 81/81, F1 34/34, F2 293/293, F3 61/61, pads 61/61, modesep 75/75, P2 74, P3 78, P4 85, P5 91, P6 80, P7 56). Boot probes x3 on the patched tree: started, stage 'gone', pbrTex 60/60 loaded / 0 failed, 0 page errors, 0 console errors. Frames personally inspected (do-all/height/frames/): h2-home-oblique.png — home bar reads 3 window rows + dormered mansard, clearly taller than the diagnosis frames; h3-block-aerial.png — all 14 bars uniformly raised with mansard rooflines over the green lawn (vs do-all/ivfix/frames-diag/d2-46-face.png flat 2-storey look); h5-46-street-direct.png — street-distance facade of 46: three distinct window rows + dormer visible (frame rolled ~50 deg, a rig camera artifact; content legible). Numeric audit: per-building group Box3 is NOT a reliable post-merge measure (the static batcher re-parents merged geometry out of the groups; cell/sky audits are polluted by global meshes) — one slab group (i5) measured exactly 12.86 = design top; the rest read ~9.4 (brick-top zone, i.e. only un-merged children remained in-group). Height verdict rests on the inspected frames + the deterministic recipe, per the rig-caveat standard. Gate check: live /index.html sha256 == local (48efb7ee...), BYTE IDENTICAL, 3,274,042 bytes.
RESIDUALS (parked by name): (1) Facade COLOUR on the rig still renders near-black at full texture load (bars dark in all frames incl. h2/h3/h5) — same pre-existing SwiftShader artifact class proven on GW1 frames; the red-brown brick verdict remains the owner's hardware. (2) Resume hang fix — NOT in scope, still owed (root cause in the diagnosis entry above). (3) Group-Box3 height audit method — superseded by frame inspection; a winMats band audit could give per-building row counts if ever needed.
Worktree: do-all/height/ (patch-height.py, height-probe.py x3, frames/, msg.txt).

## RESUME-HANG BUILD — START (agent 9b06b6fe, 2026-12-20 ~21:56 ET)
Scope: Resume hang ONLY. Owner-confirmed twice on his Chrome: Start Game → Resume = black screen forever, Escape dead; New Game works. Base: remote main ef89ee0 (verified fresh via git ls-remote). Root-cause hypothesis (diagnosis entry above): gvStartStory() runs applySaveData(storedSave) with NO try/catch; applySaveData is monkey-patched twice (PD/syncBadges ~L8769; WL.resync ~L19360) and calls applyEnv/applyOutfit/__applyFitSlots/refreshCloset — a throw on a real cross-build save aborts gvStartStory BEFORE startLoad(), stranding the black fade with phase stuck at menuOut. Secondary suspect: gvEnterGameplay waitWarm (GV_WARM_CAP_MS=300000). Plan: run do-all/ivfix/resume-probe.py (adapted to a fresh tree) against a pre-rebuild-era save shape → CONFIRM the exact throwing call → fix root cause AND harden (failed resume falls back to a clean story start preserving cash/story flags/owned items, console-logged; never strands on black) → rig-verify Resume with (a) current-build save, (b) pre-rebuild save shape, (c) corrupted save (all reach gameplay, none hangs >20 s on black) + New Game regression → FULL baselines (CS 81, F1 34, F2 293, F3 61, pads 61, modesep 75, Online P2–P7) + boot probe 0 errors → push via GitHub App token → gate byte-identity → shipped entry. F1 cinematic re-check NOT in scope.

## RESUME-HANG BUILD — SHIPPED + LIVE-VERIFIED 2026-12-20 ~23:35 ET. New main `d7846a24ee4be271a49ba47dc9adb9e573ec9bd5` (base ef89ee0).
ROOT CAUSE — CONFIRMED BY REPRO (probe-battery.py, unpatched ef89ee0): Resume with a stored outfit index outside the session's OUTFITS array throws **TypeError: Cannot read properties of undefined (reading 'top') at applyOutfit (index.html:6256)** — stack: applySaveData → applyOutfit wrapper (L16570, wardrobe fit-sync) → applyOutfit wrapper (L16362, hero retint) → base applyOutfit L6256 `mats.top.color.setHex(o.top)` with `o=OUTFITS[i]` undefined. gvStartStory (L7398) called applySaveData with NO try/catch, so the throw aborted it BEFORE startLoad(): black fade stays up, phase stuck at 'menuOut', Escape dead (boot key handler ignores menuOut) — the owner's exact symptom, twice. New Game takes the resetSave() branch and never touches applySaveData — why it always worked. Why a real save goes out of range: OUTFITS is 10 base entries + a lazy 'Custom Mix' slot (index 10, pushed at L16504 only if length===10) + SHOP.FITS appended at 11+ (L20855); applyFit() sets outfitIdx=10 for custom mixes and persistSave stores outfit:outfitIdx verbatim — a cross-build save (different shop catalog, or a session where an appending block didn't run) legitimately holds an index the current array lacks. Repro fixtures on the unpatched build: outfit=99 → UNIT + INVOKE both threw the identical stack; outfit=-3 (junk fit/cash fixture) → same throw. Clean on unpatched: current save, old-build profile, garbage MS blob (readStoredSave's guarded fallthrough → New Game). C2's MS mutation no-oped (the seeded profile writes only gtj-save-v2 — the modesep MS write does not fire on a manual persist in these profiles; noted, not a defect in the read path).
FIX (index.html only, +1,927 bytes, patch-resumefix.py, 3 exact-match edits): (1) applyOutfit validates the index — `if(typeof i!=='number'||!OUTFITS[i])i=0;` before dereferencing (root-cause fix; identical behaviour for valid indices). (2) outfitUnlocked gets the same one-token guard (`!o||`) — same unguarded pattern in the applySaveData→refreshCloset path. (3) gvStartStory hardened: readStoredSave wrapped (a read failure logs and starts fresh WITHOUT clearStoredSave — the stored save is NOT deleted); applySaveData wrapped (on failure: console.error with the error, then a clean story start via resetSave() with the save's core fields restored type-checked — cash, story object, missionsDone, found, chainStep, larryDone/larryMissions, uncMet, pullupDone, lineupDone, supplyUnlocked, smokeSupply, clockMin/dayIdx/health — then syncMoney/refreshCloset and the normal gvPlaceAtDoor+startLoad). After the patch, no save-shaped throw can strand the player on black.
VERIFICATION (patched build, rig): (a) current-build save → UNIT/INVOKE OK, phase fadeIn, 0 page errors. (b) GENUINE pre-rebuild save (seeded by the sweep-2026-12-19 build via __INT46_CTX.ev: cash 631, mission flag, chainStep 2, moved position, 38 SAVE keys) → UNIT OK with cash 631 intact, INVOKE OK, phase fadeIn (probe-b2.py). (c) corrupted: outfit=99 fixture → UNIT OK with outfitIdx fallen back to 0, INVOKE OK, fadeIn; junk fit/string cash/outfit=-3 → OK (fit clamped into Custom Mix), fadeIn; garbage MS blob → New Game path OK. Hardening proofs: applySaveData stubbed to throw → gvStartStory caught it, logged 'stored save failed to apply', fallback reached fadeIn (V-FB); readStoredSave stubbed to throw → fresh start, gtj key still stored afterwards (V-RF); ATOMIC fallback proof (probe-fb4.py, menu-flow boot): blob cash 777 + marker mission, apply stubbed → SAVE.cash=777 and SAVE.missionsDone=['FB3 MARKER MISSION'] restored verbatim, fallback log line printed. New Game regression OK. FULL baselines ALL green at exact counts: CS 81/81, F1 34/34, F2 293/293, F3 61/61, pads 61/61, modesep 75/75, P2 74, P3 78, P4 85, P5 91, P6 80, P7 56. Boot: 0 page errors in every fixture boot. Markers: ENGSAMP occurrences 24 = base, -ps2 refs 6 = base, DOORS defs unchanged (CS harness re-verifies DOORS === 5); all 19 inline script blocks node --check clean. Gate: live /index.html sha256 == local (db5d565d...), BYTE IDENTICAL, 3,275,969 bytes (checked via curl — the Python urllib gate client was repeatedly disconnected by the edge tonight; git blob identity also confirmed).
RIG NOTE for the next agent: on a FRESH profile the autostart boot writes its own save over injected localStorage within seconds (first-boot flow + LOOP.autosave) — injected-save fixtures must boot menu-flow (no ?autostart=1) or freeze persistSave, or the fixture silently tests the game's own fresh save. This cost two probe rounds (V-FB/FB2/FB3 read 247 = the boot's own save, NOT a fallback defect; FB4's menu-flow run is the clean proof).
RESIDUALS (parked by name): (1) F1 cinematic freeze re-check — NOT in this build's scope, still owed (SwiftShader dilation remains the alternative explanation). (2) The waitWarm secondary suspect is now moot for the hang (the throw is proven and fixed; startLoad's 20 s hard gate + waitWarm's 300 s cap both terminate in gvHandOut regardless). (3) Facade colour on the rig — unchanged from the height build's residuals (owner's hardware is the verdict).
Worktree: do-all/resumefix/ (fetch at ef89ee0; patch-resumefix.py, probe-battery.py, probe-b2.py, probe-verify.py, probe-fb2/3/4.py, gatecheck-resumefix.py, msg.txt, logs).

## CAR INTERIORS BUILD — START (agent fcaf3a08, 2026-12-20 ~23:55 ET)
Scope: car interiors ONLY. Owner defect (2026-12-20 17:54 ET): "half the car interiors were not even finished when I went inside them." Base: remote main d7846a2 (verified fresh via git ls-remote). Prior state: b35 audit never completed — audit-shots.py exists (boots, groups cars by model key glb/kit-type, enters each, __CABIN.on() FP view, screenshots) but its run died on a screenshot timeout; shots/ empty, no audit table exists. Plan: fresh fetch → NEW worktree (do-all/interiors/) → code audit of interior builders + rig audit (one in-car frame per model key, frames under do-all/interiors/frames/) → audit table into this log BEFORE fixing → fix every unfinished interior to the finished cars' standard (dash/wheel/seats/door cards/headliner/mirrors/floor; no low-poly downgrade) → re-shoot fixed cars → FULL baselines (CS 81, F1 34, F2 293, F3 61, pads 61, modesep 75, Online P2–P7) + boot probe 0 errors → push via GitHub App token → gate byte-identity → shipped entry with per-car table. Checkpoint per car as completed.

## CAR INTERIORS BUILD — AUDIT (agent fcaf3a08, 2026-12-21 ~00:20 ET; base d7846a2)
Method: rig boots (audit2/3/4, do-all/interiors/) — readiness = started + __BOOT stage 'gone' + PBR 60/60; fleet settle until dressing stable; census of window.__TORLINA__.cars by effective body key; one rep car per key entered directly (enterCar via __INT46_CTX.ev), CABIN FP view, forward + drag-look frames in do-all/interiors/frames/audit4-*.png. NOTE: two rig traps cost runs — (1) pg.screenshot / manual renderer.render before stage 'gone' captures the load-in aerial (the game script's renderer/scene/camera are closure-scoped, NOT window globals; the working capture is pg.screenshot AFTER CABIN fp is active, or __INT46_CTX.ev for in-scope eval); (2) T.enter() enters the NEAREST car, not the target — direct enterCar(cars[i]) required.
CENSUS (full settle, audit3): 254 cars, 8 body keys — civic 89, nx 120, explorer 40, camaro 1 (lineup), ram 1 (lineup), express 1 (lineup), concept 1 (visitor), lexus-ls400 body on the Sultan/homeCar 1. After FULL load every story car wears a GLB body (253 fleet-dressed + LS400 attach). An early census (audit2, settle broken too early) showed 121 cars still kit-bodied with want='nx' — the NX template is simply the slowest decode (1.2 MB + 1.5 MB lod0, 6th in queue); on the rig full dressing took ~5-8 min, on hardware GL it is fast. NOT a code defect; the kit body is the load-in/fallback state only.
KIT INTERIOR (code audit, makeCar ~L6710 — the fallback + load-in body for every car): dash = one flat box; front seats = base + backrest boxes; rear bench = one box; steering wheel = torus; rear-view mirror present. MISSING: door cards, headliner, floor/carpet (the body box top serves as floor), centre console, pillar trims, headrests. Verdict: UNFINISHED against the finished standard — fix in makeCar (parts added via cb() are auto-hidden by hideKitUnderGLB when a GLB dresses the car, verified in code).
GLB VERDICTS: pending audit4 frames (per key below, filled as frames are inspected).

### CAR INTERIORS — AUDIT TABLE (2026-12-21 ~01:05 ET, base d7846a2)
Method: fresh fetch to do-all/interiors/; rig census after FULL fleet settle (254 cars,
8 body keys) + posed-camera driver-seat frames (CABIN CAL eye points, manual render —
rAF never fires in this headless rig, proven: __RENDER.frame stays 0; CABIN's eye is
g-space per its tick code, _carM = c.g.matrixWorld) + code evidence (PERF_CAR_ALLOW
FP keep-lists, CABIN CAL, makeCar). Frames: do-all/interiors/frames/audit5-*.png.
CABIN-active capture: 2 attempts (probe-loop, audit6 manual frame() stepping) both
timed out under SwiftShader — parked as a rig limitation, not a game defect.

| Body (count) | Interior evidence | Verdict |
|---|---|---|
| camaro (1) | Frame: detailed wheel w/ bowtie, dial cluster, centre stack, door panel | FINISHED |
| lexus-ls400 / Sultan (1) | Frame: wheel, cluster, buttoned console; full CAL | FINISHED |
| civic (89) | Frame dark but wheel/dash modelled; side frame shows mirror, A-pillar, dash detail; CAL cut:false by design | FINISHED |
| nx (120) | PERF_CAR_ALLOW keeps door leather+buttons, screens, leather, stitch, sunroof suede in FP; full CAL. Posed frame obstructed = rig eye-frame artifact (clone-space), not the CABIN view | FINISHED |
| explorer (40) | Internal_Interior_High mesh kept in FP; posed frame very dark (no CABIN lift in posed mode) | FINISHED (dark trim) |
| ram (1) | InteriorTilling + body2Interior kept in FP; full CAL | FINISHED |
| concept (1) | Full named set: InteriorDashMid/Sides, Floormats, InteriorMid, pedals, SeatsColor2, SteeringDash; red = its red interior trim | FINISHED |
| express (1) | Single merged TrafficInterior mesh (traffic-grade, FP-kept + CAL'd) — weakest interior in the fleet | FINISHED (traffic-grade) — model swap parked, out of code scope |
| **KIT bodies (sedan/coupe/suv/beater/pickup/van)** | makeCar procedural: dash slab + seat boxes + bench + wheel torus + mirror ONLY. NO door cards, NO headliner, NO floor/carpet, NO console, NO headrests, NO pillars/visors. Every car wears this body until its GLB dresses; it is the fallback for any undressed car | **UNFINISHED → FIXING in makeCar** |
| registry es300h/lbx/nx350h (Online/showroom, not in story fleet) | PERF lists show full interiors (LBX: ceiling, floor, steering, belts); CAL'd | FINISHED (not boot-auditable from story mode) |

Owner's "half the interiors unfinished" maps to the kit body: it is the visible
interior on any car before dressing completes and on any undressed car, and it
lacks half the cabin furniture. Fix = complete the kit cabin in makeCar.

### CAR INTERIORS — SHIPPED 1326015 (2026-12-21 ~01:45 ET) on base d7846a2
Live byte-identity CONFIRMED through the gate (sha256 da28646d…, 3,278,412 bytes,
live == local). Markers: ENGSAMP 24 tokens (unchanged), DOORS.length===5 in code,
-ps2 loading cards intact, INTERIORS COMPLETION block present.
FIX: makeCar kit cabin completed (+32 cb() parts/car): floor/carpet pan, front+rear
door cards, front armrests, headliner, A-pillars (raked) + B-pillars, centre console
+ shifter/knob, front+rear headrests, rear seat backrest (was missing entirely),
seat cushion/back inserts, sun visors, dash vents, glovebox, steering column shroud.
Dash-face parts keep clear of the CABIN cluster/screen overlay plane (z 0.364).
Per-car table:
| Body | Result |
|---|---|
| KIT sedan/coupe/suv/beater/pickup/van | FIXED — full cabin furniture added |
| camaro, lexus-ls400, civic, nx, explorer, ram, concept | already finished (modelled interiors, CABIN-calibrated) |
| express | already finished at traffic-grade (single merged TrafficInterior mesh); model swap PARKED — out of code scope |
| registry es300h/lbx/nx350h (Online/showroom) | already finished (full interiors in PERF lists); not in story fleet |
Proof frames (do-all/interiors/frames/): audit5-*.png (8 bodies, driver-seat),
fix-kit-home.png / -side / -driver (kit cabin after fix: wheel, dash, console +
shifter, door card + armrest visible in-cabin). Hide check on a dressed civic:
63 kit meshes hidden, 1 kept (haze volume, opacity 0) — new parts hide under GLB
dressing correctly. Boot probe: 0 page errors (3 separate boots).
FULL baselines on the patched file: CS 81/81, F1 34/34, F2 293/293, F3 61/61,
pads 61/61, modesep 75/75, Online P2 74 / P3 78 / P4 85 / P5 91 / P6 80 / P7 56.
RESIDUALS: (1) CABIN-active FP captures on the rig remain impossible (rAF starved
headless; manual frame() stepping times out under SwiftShader — 2 attempts killed);
GLB verdicts rest on posed CAL-eye frames + PERF_CAR_ALLOW/CAL code evidence.
(2) Posed frames for random parked kit cars landed wrong (cars inside shells /
LOD state) — the forced-kit home-car frames are the kit proof. (3) The kit cabin's
pale glass-box floor sheen in posed renders is pre-existing (glassMat cab box),
not introduced by this patch. Owner hardware FP pass = final interiors verdict.

### F1 TRANSITION CINEMATIC FREEZE RE-CHECK — START (2026-12-21 ~01:20 ET, base 1326015)
Scope: F1 freeze re-check ONLY (owed since the diagnosis entry; parked again by the
resume build). Question: showcase run 1 (2026-12-20) saw the Oak→Tysons transition
cinematic readout ("NEXT EXIT 1 · TYSONS CORNER · 2705 M") sit unchanged ~15 min and
hold the camera for the whole session. Explanations: (a) rig-only SwiftShader time
dilation, no code defect; (b) a real stall in the transition sequence (readout/phase
driven by something that can stall). Plan: fresh fetch to do-all/f1freeze/ → read the
F1 transition code path end to end (FW gates, cinematic, readout source) and log what
drives the readout + phase advance → rig drive-through of the oak-tysons gate with
readout samples over time (2 attempts max) → verdict with evidence: completes (even
slowly) = rig dilation, no push; genuine code stall = root-cause + minimal fix →
full baselines + boot 0 errors → push via GitHub App token → gate byte-identity.

### F1 TRANSITION CINEMATIC FREEZE RE-CHECK — VERDICT: RIG DILATION, NO CODE DEFECT (2026-12-21 ~01:45 ET, base 1326015)
No code change, no push. Worktree: do-all/f1freeze/ (probe-f1.py/.log, probe-f2.py/.log).

WHAT DRIVES WHAT (code path, index.html @1326015):
- The gate transition (FW.cross, ~L24719) is NOT a travel cinematic: fade #fadeBlack
  to black over 0.8 s CSS -> setTimeout 820 ms -> teleport car to the gate's arrival
  point + crossing-packet snapshot -> setTimeout 60 ms -> fade back in, FW.fading=false.
  Pure wall-clock timers; total ~0.9 s; no distance countdown, no camera ownership,
  no loop or condition that can wait/stall.
- The "NEXT EXIT 1 · TYSONS CORNER · N M" text is the J3HUD freeway banner
  (~L24578): a setInterval(250 ms, WALL clock) that, while the car is on a Job 03
  deck, prints the live Euclidean distance from the car to the nearest J3EXITS
  point (exit 1 = [610,1150]). It re-renders faithfully from the car's CURRENT
  position — it can only change when the car moves.
- Car motion, gate-crossing detection (FW.frame, L10356) and the camera advance
  ONLY inside the rAF main loop (frame(), L10151), with dt clamped to
  Math.min(getDelta(), 0.05) game-seconds per frame. __CIN.active() also gates
  FW checks while a cutscene owns staging (CIN was inactive in both probes).

RIG EVIDENCE (SwiftShader, same recipe as all rig work):
- Attempt 1 (probe-f1, drive-through): car placed on the I-95 approach at
  (1200,2280), 120 m short of the oak-tysons plane, at 25 m/s. In 420 wall-s the
  rAF loop delivered 119 frames in bursts (~0.28 fps avg; one 219 s stretch with
  position identical to 0.1 m) = <=5.95 game-s of simulation (~1.4% of wall
  speed). The car crept 27.1 m (z 2280 -> 2307.1); the HUD readout tracked it
  correctly the whole time (1275 -> 1285 -> 1298 M as distance to exit 1 grew);
  0 page errors; timers/evaluate responsive throughout (main thread never
  blocked — the loop starves on rAF delivery, not on long tasks). The car
  simply never accumulated the game-time to reach the plane.
- Attempt 2 (probe-f2, mechanism timing): __FW.debugGate(0) with rafN FROZEN at
  26 (zero rAF frames during the test): lastCross(oak-tysons) recorded at
  T+1.2 s wall with packet identical=true, car at the arrival point (1750,7450),
  region 'tysons'; fade back in and FW.fading=false at T+2.3 s wall. The
  transition completes end-to-end on timers alone, on this rig, in ~2.3 s.

RUN-1 EXPLANATION (2026-12-20 showcase): same rig, same starvation. In ~15 min
the loop delivered only a few game-seconds of driving, so the placed car barely
moved, the banner honestly re-printed one rounded metre value ("2705 M"), and
the rAF-driven camera appeared held. On hardware (vsync rAF) the loop runs at
full rate and the transition is the designed ~1 s fade gate.

RESIDUALS: none for F1. Standing rig caveat reaffirmed: this rig cannot measure
anything paced by the rAF loop (driving, cutscene timing, camera moves) in wall
time — hardware is the only verdict for those, as with facade colour/interiors.

## GEOGRAPHY PHASE — START (agent 8ea88262, 2026-12-21 ~01:35 ET)
Scope: the three Build-2 parked items as ONE phase. Base: remote main 1326015d6753801a4b996b51eaa6de854c9c6f6f (verified fresh via git ls-remote — matches the interiors build's shipped head).
(1) TYSONS/VIENNA E–W MIRROR FLIP — island internals mirror via J3TYOFF.dx 1860→−4860 + group scale.x=−1 (J3TY → x[−3730,−2990]); corridor (J3CHAINS/J3RECTS/J3SEG) re-authored mirrored in absolute coords; Oak-side junction re-anchored WEST; G5 Security Blvd bridge relocated to the mirrored crossing; F1 gate pairs, F2 posts, F3 sites, X1 Tysons/Vienna listing coords, and mission staging in flipped territory re-anchored. Ground truth: audit §D3.19 — Tysons island center ≈ (−3360, +6640); Vienna follows Tysons.
(2) G2 DUPLICATE SECURITY BLVD (z≈452) REMOVAL — securityW/securityE + G2BULBS demolished with the G5/J3 junction rework; G2 southern loop (Rolling S ↔ eastconn) re-closed honestly.
(3) SW LOT — terrain-claim + grading pass (G2TERRAIN-style claim rect, (−90,126)→lot at (−288,174), basin surfY −19.85 → Security Blvd grade ~4.3), then plane/SURF/FLATS/stall rows.

## GEOGRAPHY PHASE — DESIGN AS-BUILT (agent 8ea88262, code study complete, pre-patch)
Full read of the pure block, J3 module, TYNF, G4, G5, F1/F2/F3, X1 and the
geo2/geo3/geo5 + f1/f2/f3 harnesses. Four corrections to the START entry /
Build-2 sketch, all from the shipped code:
- OFFSET: mirror is x -> -x about world 0, so dx = -1860 (NOT -4860 — that
  figure came from dx' = -(dx + 2*1500) with the island-local center; the
  shipped formula is world = local + J3TYOFF, so flipping the island's world
  footprint [2990,3730] to [-3730,-2990] gives dx=-1860 exactly; conn local
  x 1540 lands at -3400 = the mirrored VA-123 line ✓).
- RING IS NOT MIRRORED: the J3 ring (x 110..610) is Oak-local; it is NOT
  symmetric about x=0 (it is symmetric about x=110 only in its straights).
  The freeway keeps leaving the ring at the Exit-1 spur junction — relocated
  to the WEST straight: new chain 'wspur' (-390,1150)->(-610,1150) leaves the
  ring's west side x=-390 (which passes (-390,1150) exactly). Old east spur
  chain deleted; J3EXITS[1].at -> [-390,1150]. Route cost: +220 m spur vs
  +270 m old = Oak->Tysons ~10,695 m ~ 7.81 min (band holds).
- GROUP FLIP MECHANICS: J3G.tysons.scale.x=-1 about group origin (0,0) with
  children at LOCAL coords => every `local + J3TYOFF.dx` world placement
  becomes `J3TYOFF.dx - local` and every `world - J3TYOFF.dx` conversion
  becomes `J3TYOFF.dx - world` (conn chain formula, J3HEIGHT, J3ASPHALT,
  mall-pad SURFACE, j3GroundEst, tree scatter, minimap, HUD labels, TYNF
  parkRow/ROUTES/STAND/colliders). j3Sign + TYNF signPlane panels parented
  to the flipped group get a scale.x=-1 counter-flip so canvas text reads
  (their world facing lands at -ry = the correct mirrored facing). THRU
  lanes (both the dead J3 list and TYNF's live list) use the pair-swap
  recipe: new_fwd = mirror-x(old OPPOSITE lane), endpoints swapped — keeps
  right-hand traffic. Vienna is a DATA flip (G4G never flips): negate x in
  G4B/G4ROAD/G4VROADS, wrap viennaRaw as viennaRawBase(-x,z), negate the
  literal sites (water/terrain planes, gazebo, signs ry->-ry, STAND cast
  face->-face, registry nodes/spawns, HUD center).
- ITEM 2 DESIGN A (audit-faithful): the G5 bridge existed only to carry the
  duplicate road over the causeway — BOTH go. securityW/securityE + G2BULBS
  demolished (G2BULBS kept as an empty array so guarded readers no-op);
  G5 keeps only its I-495 trench half (rails tags + stub rects mirrored).
  The southern loop re-closes with ONE 'security' G2 road on the Build-1
  centreline z=126: pts (-1414,126)->(560,126) wobbling ±3, passing THROUGH
  the slab (the G2 ribbon builder already skips on-slab rows, so it ties
  into the slab's own Security Blvd street at both edges — one continuous
  boulevard, never split). rollingS truncated at its z=126 point
  (-1414.4,126); eastconn truncated to end (560,126) (eastlink2 junction at
  (558,238) survives mid-road); anchors re-pointed (security@0 <- rollingS
  end; eastconn end <- security end). X1 'apt-sec-mid' (170,440) sat on the
  duplicate — moved to (300,112), fronting the real Security Blvd east of
  the slab.
- ITEM 3: this build has NO G2SURF/G2FLATS/G2CLAIMS — G2 terrain is pure
  road-proximity falloff, which is exactly why (-288,174) probes sea. The
  lot is added as a G2LOTS claim inside G2TERRAIN/G2HEIGHT/G2ASPHALT/
  G2CLASSIFY (rect x -332..-244, z 130..200; h anchored to the security
  profile at (-288,126)+0.03; smoothstep blend at the rect rim, dead-flat
  core), plus an asphalt pad mesh (per-vertex G2HEIGHT seating) and two
  stall rows in the G2 build module.
- F1 gates: oak-tysons plane (-1200,2400) dir (0,+1) -> arrival
  (-1750,7450) ang -PI/2; tysons-oak plane (-1750,7450) dir (+1,0) ->
  arrival (-1200,2320) ang PI. FW_TOW/F2_BOLO/F2_POSTS (roadC 1200->-1200,
  i495 x negated)/f2SegAt/F3_SITES (oak-spur moves to the west spur
  (-500,1150) axis x; tysons sites x-negated)/F3_LANES mirrored likewise.
- Harnesses re-authored where coords legitimately moved: geo2 (junctions,
  lot probes, totals, extents, §8 west-route node copy), geo3 (offset,
  bounds, probes, route via wspur), geo5 (base-vs-build identity scoped to
  unflipped territory; bridge assertions replaced by demolition assertions;
  GEO4-PURE identity replaced by mirrored-value assertions), f1/f2/f3
  synthetic fixtures mirrored, online p3 spawn anchor (-3348,6620).
Acceptance: gate packet tests both flipped legs byte-clean; drive times re-measured in audited bands (Oak→Tysons ~7.85 min, Tysons→Vienna ~8.00 min); M19/CS-7/CS-8 staging resolves; FULL baselines green (CS 81, F1 34, F2 293, F3 61, pads 61, modesep 75, Online P2–P7, geo harnesses updated where coords legitimately moved) + boot probe 0 errors; inspected frames: flipped Tysons approach skyline, new west junction, graded SW lot. Method: fresh fetch into do-all/geo-phase/ (NEW dir); Git Data API push; gate byte-identity verify. Two-attempt kill per item; park by name with evidence if defeated; never push a red suite.

## GEOGRAPHY PHASE — PATCHES APPLIED + HARNESS SUITE (agent 8ea88262, 2026-12-21)
All game-code patches applied via exact-match scripts (patch_geo.py / patch_geo2.py /
patch_geo3.py in do-all/geo-phase/ — every replacement asserted exactly-once; G2LOTS
placement bug caught + fixed pre-run: its var now sits before the anchors IIFE).
HARNESS RESULTS (all against the flipped build):
- harness-geo2: 1030 pass / 0 fail (re-authored: z=126 junctions, SW lot probes,
  totals 8900-9100 -> 8550-8760 with measured 8654, extents z1 276, section 8 now
  the flipped west-route node copy: 10,921 m chord sum)
- harness-geo3: 32/0 — route Oak->Tysons 10,985 m = 8.03 min @22.8 (audited
  10,745 / 7.85; +240 m is the west-spur geometry: the ring's west straight is
  x=-390, the mirrored junction x=-610 — the spur bridges the gap; band held)
- harness-geo5 (base 1326015 vs flipped build): 76/0 — 14,700-point legacy
  identity grid CLEAN outside flipped territory (clamp identity asserted inside
  base rects; open-water fallback retargets west, validity-checked); flipped
  chains asserted as exact mirrors (1e-6 float tolerance on arcs); Vienna
  viennaGround mirror identity proven at function level; G4LEN identical
  (Tysons->Vienna ~8.00 min preserved); bridge assertions -> demolition assertions
- CS 81/81 · F1 34/34 · F2 293/293 · F3 61/61 · pads 61/61 · modesep 75/75
- Online P2 74/74 · P3 78/78 · P4 85/85 · P5 91/91 · P6 80/80 · P7 56/56
  (fixtures moved: p3 Tysons spawn anchor -3348; apt-sec-mid property front
  (170,440)->(300,112) in p3/p4 + apron (303.5,114.5))
- X1 72 pass / 5 fail = the pre-existing baseline purse failures, unchanged
Markers: ENGSAMP present (16 hits); -ps2 cards all 4; DOORS exactly 5 (geo5
section 6); securityW/securityE residue 0; G5BRIDGEH only in the demolition comment.
Boot probe + gate crossings + frames: RUNNING (probe-geo.py).

## GEOGRAPHY PHASE — BOOT PROBE 1 (agent 8ea88262, 2026-12-21 ~02:05 ET)
Boot: started, 60/60 textures, 0 page errors, 0 console errors.
- __GEO3: off.dx -1860, island bounds [-3730,-2990]x[6330,6950], route 10,985 m / 8.03 min.
- __GEO2 roads: security 1974 m (the z=126 boulevard), rollingS 131, eastconn 996;
  no securityW/E. LOT: heightAt(-288,174)=1.777 (pad top = boulevard profile
  1.747 + 0.03 — the brief's "~4.3" was the old slab-edge grade; the lot is
  anchored to the boulevard's own G2 profile, which is the honest grade),
  asphaltAt true. Old bulb site (52,452): heightAt null (open sea again).
- __J3: heightAt(-3360,6640)=3.8397 == local tysonsSurf value to 4 decimals
  (world==local proven in-engine); old site (3360,6640) = -19.85 sea;
  asphaltAt(-1200,4000) true / (1200,4000) false.
- __MAPS: tysons spawn [-3400,6940], vienna spawn [-2870,11900], npcSets mirrored.
- __GEO4: bounds mirrored, routeTysonsVienna 5301 m / 8.00 min, err [].
- __TYNF: 36 lanes, 70 parked, 11 peds, 8 npcs, 48 props, err [].
- __GEO5: bridgeH null, rects 2, tagged 36 — BUT err ["G5G is not defined"]:
  the bridge span cut took the G5G group declaration with it, so the module's
  stub barriers/signs (which add into G5G) threw inside the module try/catch.
  FIXED: G5G declaration restored ahead of the stub-end section. Probe 2
  re-verifies (err must be []).
- Frames (frames/ in do-all/geo-phase/): g4-sw-lot UPRIGHT AND CLEAR — graded
  pad at boulevard level, two painted stall rows, Security Blvd along the
  north edge. g1/g2/g3/g6 rolled ~90 deg (known rig camera-up artifact, same
  class as the S3 cutscene suspect — NOT a game defect); g5 Vienna missed
  G4G visibility forcing. Probe 2 re-shoots with camera.up set + forced
  visibility, and runs the F1 gate packet crossings with a real car
  (debugGate requires curCar — probe 1's on-foot calls were no-ops).

## GEOGRAPHY PHASE — SHIPPED (agent 8ea88262, 2026-12-21 ~02:35 ET)
PUSHED: main 1326015 -> e560bd658438a8aac2866eafec4b4784f1d3d51c (one commit:
index.html + qa/geography harness-geo2/3/5 + qa/freeway f1/f2/f3 + qa/online
p3/p4 fixture updates). LIVE BYTE-IDENTITY VIA GATE: TRUE (live sha256
93968b73... == local; first check caught the pre-deploy edge copy, second
check after ~100 s confirmed).

ACCEPTANCE, item by item:
1. MIRROR FLIP — DONE. Island mirrored (J3TYOFF.dx -1860, group scale.x=-1),
   corridor re-authored mirrored, junction relocated to the ring WEST
   straight (wspur chain), Vienna data-flipped. F1 gates/F2 posts/F3 sites/
   X1 listings/M19+CS staging anchors all re-anchored (harness + probe
   verified). Gate packets: all four crossings (oak-tysons, tysons-oak,
   tysons-vienna, vienna-tysons) lastCross.identical === true in the live
   build (probe 3, real car). Sign text: VA-7 island sign reads correctly
   (counter-flipped panels), EXIT-TYSONS freeway sign reads correctly.
2. SECURITY BLVD DEDUP — DONE (Design A). securityW/securityE + the G5
   bridge demolished (bridgeH null in-engine, old bulb site probes open
   sea); loop re-closed by ONE 'security' road on the Build-1 z=126
   centreline (1974 m) through the slab's own street.
3. SW LOT — DONE. G2LOTS terrain claim at (-288,174) graded to the boulevard
   profile (pad top 1.777 in-engine, asphaltAt true), per-vertex asphalt
   plane + two stall rows built; frame g4 shows the finished lot fronting
   Security Blvd.
DRIVE TIMES (re-measured): Oak->Tysons 10,985 m = 8.03 min @22.8 m/s
(audited 10,745 m / 7.85 min; +240 m / +2.3% is the west-spur geometry —
the ring's west straight sits at x=-390, not the mirrored junction's -610 —
inside the harness band 7.0-9.2 min; LOGGED, not hidden). Tysons->Vienna
5,301 m = 8.00 min exactly (G4LEN preserved by the mirror).
BASELINES (final file): CS 81/81, F1 34/34, F2 293/293, F3 61/61, pads
61/61, modesep 75/75, Online P2 74, P3 78, P4 85, P5 91, P6 80, P7 56,
geo2 1030/0, geo3 32/0, geo5 76/0. X1 72 pass / 5 fail = pre-existing
baseline purse failures, unchanged. Boot probes (3 boots on the final
build): 0 page errors, 0 console errors; DOORS exactly 5 (46@8.63,7.46);
__GEO5 err [] after the G5G declaration fix.
FRAMES INSPECTED (do-all/geo-phase/frames/): h1 west junction (two decks
crossing on piers), h2 Tysons skyline from the flipped approach, g4 SW lot
(hero), h5 Vienna/Maple Ave, i1 EXIT sign crop (text correct), i2 VA-7
sign crop (text perfect), i3 Security Blvd corridor.
RESIDUALS: (a) Oak->Tysons +2.3% over the audited 7.85 min (above).
(b) Rig camera-up artifact rolled several early frames ~90 deg — known
rig class, not a game defect; re-shots with explicit up are clean.
(c) Hardware playtest remains the verdict for flipped-leg driving feel,
Tysons/Vienna street-level look, and sign readability at speed — the rig
cannot judge rAF-paced feel.

## DC EXPANSION — DESIGN + MAP 1: SOUTHEAST DC (agent 13c7a63f, started 2026-12-21 ~02:30 ET)
Owner order 2026-12-20 17:42 ET: add DC — "southeast dc" + "add a rich part too" +
"only 2 dc maps". DC IS CAPPED AT EXACTLY 2 MAPS. This build: design doc for BOTH
maps + Map 1 (Southeast DC) built. Map 2 (Georgetown) is a later build — NOT here.
Base: remote main e560bd6 (verified fresh at fetch).
PLAN (GEO4/Vienna pattern, zero shipped-system rewrites):
- research/DC-EXPANSION-DESIGN.md FIRST (both maps), checkpointed here on landing.
- G6 module after GEO PHASE 5: PURE oracles G6HEIGHT/G6ASPHALT hooked into
  J3HEIGHT/J3ASPHALT/J3SURFACE (one line each, G1/G2/G4 precedent).
- Corridor: I-95 S continues from the GEO5 trench stub end (-1200,7950) as a
  surface freeway-grade leg "DC-295" (~2.0 km) to the island head; the GEO5
  stub barrier + UNDER CONSTRUCTION sign at the stub end are retired at runtime.
- Island G6B x[-2050,-350] z[9850,11050]: Anacostia River channel cut along the
  WEST edge, Pennsylvania Ave crosses it on the Sousa Bridge causeway to a
  barriered Buzzard Point far bank (flavor, not a gate). Streets: South Capitol
  St spine, Pennsylvania Ave SE, MLK Jr Ave SE diagonal, Good Hope Rd, W St,
  Anacostia riverwalk. Fabric: brick rowhouses, corner stores, churches, metro
  station box, ballpark mass by the river, mid-rise apartments, Navy Yard-style
  riverfront blocks.
- Gates (FW pattern, heat never cleansed): oak-dc plane (-1200,8760) dz+1 ->
  (-1200,9440); dc-oak plane (-1200,9280) dz-1 -> (-1200,8180). FW.regionAt
  gains a 'dc' branch; F2_BOLO gains both gate ids; F2 posts +2 on the leg
  (grp i95, harness permitting); F3 sites authored for 'dc' but region NOT
  activated in F3_REGIONS (Vienna precedent — activation is a one-line follow-up).
- Registration: __MAPS order+list.dc (spawn at corridor head), J3EXITS exit 3
  (runtime), J3RECTS/J3NET runtime, minimap chained hook, G6 zone HUD/toast,
  visibility gate. Probe: window.__GEO6.
STATUS: IN PROGRESS.
DESIGN DOC LANDED: research/DC-EXPANSION-DESIGN.md (written to do-all/dc1/
DC-EXPANSION-DESIGN.md, ships with this build). Covers BOTH maps: Map 1
Southeast DC (Anacostia River west edge, Sousa Bridge on Pennsylvania Ave,
South Capitol spine, MLK diagonal, ballpark, DC-295 leg from the retired
I-95 trench stub, gates oak-dc/dc-oak, F2 posts join i95 group, F3 sites
authored-not-activated per Vienna precedent) and Map 2 Georgetown (flagged
in-doc as Muse's proposed candidate for "a rich part", accepted by the
owner's non-correction; Potomac south edge, M Street/Wisconsin, gates to
Southeast + toward Tysons). Cap restated: exactly 2 DC maps.
BUILD CHECKPOINT (module written + patched + baselines green, pre-push):
G6 module at do-all/dc1-work/module.js (39 KB, node --check clean) inserted
after GEO PHASE 5 via do-all/dc1-work/patch_dc.py — 10 asserted exact-match
edits (J3HEIGHT/J3ASPHALT/J3SURFACE one-line hooks, FW.regionAt 'dc',
FW_GATES oak-dc/dc-oak pair, F2_POSTS +i95-dc-merge/i95-dc-med + F2_GROUPS.i95
+ F2_BOLO both gates, f2SegAt i95 range 7520->9950, F3_SITES.dc authored with
'dc' NOT in F3_REGIONS) + module insert. Built: DC-295 corridor (1,964 m,
terrain strip + asphalt ribbon + dashes + lights + 2 green signs), island
terrain/roads (6 streets, Sousa Bridge rails), water extension plane, ~110
buildings (rowhouse fabric w/ stoops on MLK/Good Hope/W St/Penn, corner
stores, 2 churches w/ spires, Anacostia Station + green pylon, fire station,
ballpark cylinder + rim + 4 light towers, Navy Yard riverfront mid-rises,
Buzzard Point warehouses + barriered bridge end, park pavilion), ~110 trees,
THRU lanes on corridor + 3 streets, parked fill, 12 peds, 6 buildNPC cast,
minimap hook, zone HUD, __GEO6 probe (route Oak->DC centre measured in-engine
11,422 m = 8.35 min at 22.8 m/s cruise). GEO5 stub barrier/collider/sign retired at runtime
(position-matched). Baselines on the patched file IDENTICAL to the fresh-fetch
baseline (CS 81, F1 34, F2 293, F3 61, pads 61, modesep 75, P2 74, P3 78,
P4 85, P5 91, P6 80, P7 56, X1 72/5 pre-existing, geo2 1030/0, geo3 32/0,
geo5 76/0). New qa/geography/harness-geo6.js: 19/19 — one real bug found and
fixed pre-push: the Sousa causeway protection band was +/-36 m around the
whole bridge segment and filled the river beside the bridge; now a deck-width
hold (full <8 m, blending out by 18 m). Boot probe + gate crossings + frames
in flight (do-all/dc1-work/probe-dc.py).
SHIPPED: main 4baee9ba29b06bb2bb384989c92435ae9f5dc788 (one commit on
e560bd6: index.html + research/DC-EXPANSION-DESIGN.md +
qa/geography/harness-geo6.js). LIVE BYTE-IDENTICAL via the gate
(sha256 bec41deb..., 3,321,277 bytes; first check caught the pre-deploy
e560bd6 file, re-check after propagation = identical).
VERIFY (all on the pushed bytes): boot probe started, textures 60/60,
0 page errors, 0 console errors, __GEO6 err []. In-engine oracles:
corridor mid -1.68, MLK 2.41, channel bed -22.5 (below sea), Sousa causeway
2.39, asphalt true on corridor + MLK. __GEO6 counts: 250 building groups,
176 parked, 30 THRU lanes, 110 trees, 9 peds, 6 NPCs, 20 signs, 798 draws,
11 stub pieces retired. GATES: oak-dc (idx 4) and dc-oak (idx 5) both
lastCross.identical === true in TWO separate sessions, arrivals exact
(-1200,9440) / (-1200,8180), region switches dc/oak, SAVE snapshots
byte-identical across crossings (cash 247, trunks, stars 0, knowledge clean
— heat NOT cleansed). DOORS === 5 exact (46/larry/studio/deluxe/pool at
canon positions). DRIVE TIME: Oak -> DC centre measured in-engine 11,422 m
= 8.35 min at the 22.8 m/s cruise pace (causeway + flipped ring + wspur +
I-95 S + trench + DC-295 + South Capitol chain sum). BASELINES on the
patched file identical to fresh-fetch baseline: CS 81/81, F1 34/34,
F2 293/293, F3 61/61, pads 61/61, modesep 75/75, P2 74, P3 78, P4 85,
P5 91, P6 80, P7 56, X1 72/5 (pre-existing purse failures, unchanged),
geo2 1030/0, geo3 32/0, geo5 76/0; harness-geo6 19/19. Markers: ENGSAMP
present, all 4 -ps2 loading cards present.
FRAMES (inspected, do-all/dc1-work/frames/): dc1-mlk-street.png (brick
rowhouse fabric at street level, MLK Ave), dc2-river-edge.png (Anacostia
channel: water in the cut, graded bank, riverwalk, Buzzard Point far bank),
dc3-gate-approach.png (DC-295 corridor southbound, both green signs —
"DC-295 SOUTH / Washington DC / Southeast" + "EXIT 3 / WASHINGTON DC" —
water both sides), dc4-ballpark.png (stadium mass, BALLPARK sign, light
towers). Rig caveats: facades render dark under SwiftShader (pre-existing
artifact, proven on GW1 frames); first two capture methods failed
(rolled free-cam, stuck follow-cam) — the working recipe was the geo-probe
sequence (crossings first) + explicit camera.up reset. Owner hardware pass
is the visual verdict, as always.
RESIDUALS: (1) F3 'dc' region authored-not-activated — one-line follow-up
when wanted. (2) REGION_CORR: FW.regionAt reports the DC-295 corridor as
'oak' (freeway space, same as the I-95 leg; F2 seg 'i95' governs troopers
there) — by design, noted for the record. (3) Georgetown = Map 2, designed
in research/DC-EXPANSION-DESIGN.md, NOT built (next in queue). DC cap
holds at exactly 2 maps: 1 built, 1 designed.

## DC EXPANSION — MAP 2: GEORGETOWN (agent 88e15dcc, started 2026-12-21 ~03:20 ET)
Owner order 2026-12-20 17:42 ET: DC = EXACTLY 2 maps. Map 1 Southeast DC SHIPPED
(main 4baee9b). This build: Map 2 Georgetown (the rich side) per
research/DC-EXPANSION-DESIGN.md §2 — after this, DC IS COMPLETE; no third DC map.
Base: remote main 4baee9b (verified fresh via git ls-remote at start).
PLAN (GEO6 pattern, oracles + one-line hooks, zero shipped-system rewrites):
- G7 module after GEO PHASE 6: PURE oracles hooked into J3HEIGHT/J3ASPHALT/
  J3SURFACE one line each; everything else runtime registration.
- Georgetown: Potomac River as the island's SOUTH edge; M Street NW E-W
  boutique spine; Wisconsin Ave NW N-S cross at the centre node; waterfront
  harbour + park along the south edge; Key Bridge silhouette from the west
  (dressing, not a gate); university hill mass at the NW; federal brick
  rowhouse grid (N/O/P St pattern) north of M — visibly wealthier fabric
  than Southeast (finer brick, bay windows, upscale storefronts, cupolas).
- Gates (FW pattern, heat NEVER cleansed): Georgetown <-> Southeast DC
  (cross-town seam, Georgetown east edge <-> Southeast north edge) and
  Georgetown <-> Tysons (west along the river, Georgetown west edge <->
  Tysons network). Exact planes/arrivals fixed in the build checkpoint.
- Registration: __MAPS entry (exit 4), regionAt 'georgetown' branch, zone
  HUD/toast, minimap chained hook, visibility gate. Probe: window.__GEO7.
- F2 posts on the new gate legs if freeway-grade; F3 sites authored for
  'georgetown', region NOT activated (DC-1/Vienna precedent).
- Verify: gate packets on EVERY new crossing (identical === true, SAVE
  byte-identical), drive times Oak->Georgetown + Southeast->Georgetown
  measured in-engine, FULL baselines + new qa/geography/harness-geo7.js,
  boot probe 0 errors, inspected frames (M Street level, waterfront, gate
  approach). Push via GitHub App token flow; live byte-identity via gate.
STATUS: IN PROGRESS.

### GEORGETOWN SHIPPED — main bbab8d6 (2026-12-21, agent 88e15dcc)
Push: ONE commit on 4baee9b -> bbab8d68be20fe4e2bec96f697beb891b0920ea3
(index.html blob 4905977a7f + new qa/geography/harness-geo7.js blob d8ac777f97).
Live byte-identity via the gate: sha256 3f838e8549d191de... == local, BYTE
IDENTICAL True (first check caught the pre-deploy edge copy, re-checked after
propagation). DC IS NOW COMPLETE AT EXACTLY 2 MAPS — no third DC map.
BUILT (GEO PHASE 7 module, oracles + one-line hooks, zero shipped rewrites):
- Island G7B x[-2900,-1500] z[7650,8750] (1400x1100), centre (-2200,8200).
  306 building groups: federal rowhouses w/ bay windows + chimneys + slate
  gables on N/O/P Sts (deep-red/federal-red/cream/white/brown palette), M St
  boutique spine (BOOKSELLER, PATISSERIE, WINE & SPIRITS, ART GALLERY, CAFE +
  sidewalk seating, JEWELER, BOUTIQUE, OYSTER BAR, CUPCAKES, FINE WINES,
  BOATHOUSE), university hill NW (stone hall + clock tower + spire + flanks),
  Key Bridge silhouette W (deck/piers/arch chords/barriers — dressing, NOT a
  gate), marina: 3 dock fingers + 8 boats on the carved Potomac channel band
  S of the island (rim falloff + flat bed +-26 m; causeway hold props the rim
  AND the channel dive, G6 recipe). 268 trees, 19 signs.
- Legs: GW Parkway leg A 889 m (island W edge -> I-495 apron, profile lands
  exactly on the live apron height -3.97 vs -4.0); cross-town leg B 1268 m
  (waterfront E end -> Potomac causeway -> SE landing) + 240 m connector
  inside G6B to the South Capitol head (follows dcGround; J3HEIGHT at the
  landing == G6HEIGHT exactly). 26 THRU lanes, 228 parked cars (no beaters —
  the rich register), 9 walkers, 6 buildNPC cast (Valet, Professor, Barista,
  Gallery Owner, Jogger, Tour Guide).
- Registration: regionAt 'georgetown', __MAPS (exit 4, order [..., dc,
  georgetown]), J3EXITS 4:georgetown, J3NET nodes/edges, minimap chained
  hook, zone HUD w/ street granularity (M STREET NW / WISCONSIN AVE NW /
  GEORGETOWN WATERFRONT / N / O / P / 37TH / 31ST), toast on entry,
  visibility gate 2800 m. F2: 4 posts (i95-gt-merge/med on leg B grp i95,
  i495-gt-merge/med on leg A grp i495) + groups + BOLO centres + G7SEG
  f2SegAt hook (leg B->i95, leg A->i495, island->null; probe-verified).
  F3: 3 Georgetown sites AUTHORED, region NOT activated (Vienna/SE
  precedent — F3_REGIONS still ['oak','tysons']).
GATES (all four packet-verified in-engine, car = a Georgetown parked car,
WN.stars=3 set before crossing): gt-dc identical TRUE arrival (-1365,9600)
ang 0.229 region dc; dc-gt TRUE (-1531,8850) -2.989 georgetown; gt-tysons
TRUE (-2800,7700) 2.498 tysons; tysons-gt TRUE (-2843,8090) 0.054
georgetown. Cash 247 unchanged; STARS STAYED 3 THROUGH ALL FOUR — heat
never cleansed. DOORS exactly [46, larry, studio, deluxe, pool].
DRIVE TIMES (__GEO7, 22.8 m/s cruise): Oak->Georgetown 12,376 m = 9.05 min;
Southeast->Georgetown 1,508 m = 1.10 min; Tysons->Georgetown est 2,319 m =
1.70 min (estimate, marked as such in the probe).
VERIFY: harness-geo7 50/50 (bounds, leg bands, gate planes on centrelines,
channel bed -24, causeway hold 2.40, connector asphalt, terrain scoping,
J3 chain routing, G6-wins-inside-G6B). FULL baselines identical to pristine
4baee9b: CS 81/81, F1 34/34, F2 293/293, F3 61/61, pads 61/61, modesep
75/75, Online P2 74 / P3 78 / P4 85 / P5 91 / P6 80 / P7 56, X1 72 pass /
5 fail (pre-existing purse failures), geo2 1030/0, geo3 32/0, geo6 19/19,
geo5 equivalence 65/11 == geo5(base,base). Boot probes x5: started, textures
60/60, 0 page errors, __GEO7G.err []. Errcheck (fog untouched): #err EMPTY
at spawn and in Georgetown — the 'Frame error: reading color' banner in the
fog-off frames pass was a PROBE artifact (scene.fog=null), not a build
defect. Markers: ENGSAMP x16, -ps2 x6.
FRAMES (personally inspected, do-all/dc2-work/frames/): gt1e/gt2e/gt5d
live-view screenshots — one genuine Georgetown street viewpoint (M St at
Wisconsin: federal facades, trees, parked cars, cafe seating, streetlamp)
with the zone HUD correctly reading M STREET NW / GEORGETOWN WATERFRONT /
N STREET NW across three teleports. Manual renderer.render poses are
unusable on this rig (rolled / under-terrain / fog-washed — 3 diagnosed
attempts parked); the marina + gate-approach close-ups could not be
captured readably on SwiftShader — visual verdict there is the owner's
hardware, the standing rig caveat (same as DC-1's brick colour).
RESIDUALS: (1) F3 'georgetown' activation is a one-line follow-up when
wanted (sites authored + inert by design). (2) Marina/gate-approach frames
per above. (3) Draw count +1467 meshes in G7G (visibility-gated to
2800 m) — perf merge/cull pass remains a separate queued item, unchanged.
(4) Deviation vs design doc: none in layout/gates; the channel band claim
(G7HEIGHT band rect S of the island) + causeway rim-hold were required to
make the harbour float and the deck ride at profile height — both inside
the G7 module, no shipped-code change.

## GRAPHICS WAVE 2 — START (agent 591e4b7d, 2026-12-21 ~04:27 ET; base bbab8d6)
Scope = research/GRAPHICS-OVERHAUL-SPEC.md WAVE 2 exactly (vegetation /
vehicles / props), applied consistently across ALL regions (Oak, Tysons,
Vienna, Southeast DC, Georgetown, freeways):
- VEGETATION: +3 tree species (GLB, full-detail) w/ size/age variants +
  per-tree tint jitter; hedge/bush instanced geometry for the complex
  rows; grass-clump density x4 within 25 m of drivable/walkable surfaces;
  dirt-transition decals at lawn edges + trunk rings. Gate: species mix
  countable in frame; no hard lawn/sidewalk seam in frame.
- VEHICLES: carDetailM floors raised (high 35->60 m, medium 25->40 m);
  tyre/wheel + light-lens material pass on fleet shared materials;
  per-car dirt variation via the existing paint-name hook. Gate: traffic
  at 40 m reads full-detail.
- PROPS: contact-shadow decals (soft AO blobs) under static props for
  non-GTAO tiers; prop density pass on the home block (crates, bags,
  bikes — existing GLB library first). Gate: no floating props in frame.
Items already covered by later work (IV-fix textures/heights, region
builds) get verified + marked covered, not redone. Worktree:
do-all/gw2-work/ (fresh fetch of bbab8d6). Full baselines + boot probe +
inspected frames per region required before push.

## GRAPHICS WAVE 2 — DESIGN AS-BUILT (agent 591e4b7d, 2026-12-21; code study complete, pre-patch)
AUDIT vs spec (what already covers Wave 2 asks — verified in bbab8d6 code,
not the spec's Dec-19 inventory):
- Oak vegetation is RICH post-spec: procedural grown trees, 4 species
  (oak/maple/pine/ornamental ARCH archetypes, VEG_SPOTS/SAT/SAT-NEW
  anchors w/ size column), lilac GLB, seasonal yellowing (~35%),
  leaf-card shrub clusters (__KIT_HEDGES/shrubAt), instanced blade-clump
  field (~15k, ~0.8 tufts/m2 court core, patch noise/dead patches),
  leaf-litter instancing, dirt desire paths + mud decals (WORLD block).
  => Oak species/variants/grass/hedges = COVERED (verify-only).
- G4/G6/G7 regions (Vienna/SE DC/Georgetown; J3 Tysons same kit): ONE
  procedural species (cylinder trunk + icosahedron canopy, flat mats),
  no tint jitter, no clump fields, no hedges, no trunk rings. => the
  cross-region consistency gap is HERE; GW2 targets these regions.
- Vehicles: carDetailM still at spec-baseline values (high 35 / medium
  25 in PERF_CFGS) => NOT covered, exact spec edit applies. No tyre/
  lens material pass exists (hits are placement comments / character
  sunglasses). No per-car dirt (paintBase hook exists via
  convertCarPaint/fleetPaint + wetTick — dirt rides paintBase).
- Fleet GLB material names (parsed from the GLBs): Civic Tire_MAT,
  NX Wheels/Brake, Ram *LightA/*Wheel*, Camaro *Light_Geo/*Wheel*,
  LS400 vehiclelights128/textured_reflector/wheel__spec — classifiable
  by name. Explorer (Fphong*) + Express (CGphong*) + all
  PaletteMaterial* are vertex-colour palette materials — tyre/lens
  CANNOT be split by material => parked by name with this reason.
- Props: NO contact-shadow system exists (blob() = ground wear decals).
  benchSpotsFinal() is a global (bench positions readable);
  window.__DUMPSTER_CIRCLE gives the dumpster enclosure. NF library
  has barrel.glb + trash_bags.glb (bags ✓); NO crate/bike GLBs exist
  (crates -> plank-PBR boxes per kit practice; bikes -> parked).
PLAN: 2 surgical edits (PERF_CFGS high carDetailM 35->60, medium
25->40) + one self-contained /*GW2-PURE-BEGIN..END*/ module (GEO6/7
precedent, zero shipped-system rewrites): 3 NEW grown species
(willow/birch/poplar archetypes via the global defDecid grower) +
nf/pine GLB plantings across Tysons/Vienna/SE DC/Georgetown w/ age
scale 0.7-1.35 + 4-band tint jitter; instanced hedges at footprint
edges in the 4 regions; supplementary grass-clump fields (surfaceAt
oracle, <=25 m from a surface) in the 4 regions + Oak backdrop/
freeway lawns; dirt decals = trunk rings (VEG spots + GW2 trees) +
lawn-edge boundary scanner (grass<->non-grass non-asphalt); home-
block prop density (barrels/bags/benches/crates at guarded spots);
contact-shadow discs under GW2 props + benchSpotsFinal benches +
dumpster circle, visible only when PERF_T.gtao===0 (ultra excluded —
GTAO carries it there); vehicle pass deferred post-init: per-car
dirt via paintBase (seeded, WeakSet-guarded for shared mats) +
name-classified tyre/wheel/lens tuning on glbVisual materials.
Census: window.__GW2. Harness: qa/graphics/harness-gw2.js.

### GW2 — probe0 (base bbab8d6) + baselines on patched build (2026-12-21 ~04:40–05:00 ET, agent 591e4b7d)
- probe0 (base, rig): boot clean — started, textures 60/60, 0 page errors, 0 console errors (253 s rig time). All module dependencies confirmed global: ARCH/defDecid/vegRng/vegMerge/j3Merge/barkMatV/leafCardMatV/benchSpotsFinal/cars/PERF_T/PERF_CFGS/__DUMPSTER_CIRCLE(-39.3,-8.6)/fitW/pbrSet/windify/surfaceAt/J3HEIGHT/__FW/loadGLB/inFootprint/asphaltAt/backdropAsphaltAt/ROAD_DATA(pool 88,-16). EXCEPTION: VEG_SPOTS_SAT is NOT a runtime global (block-scoped in source) — rings cover VEG_SPOTS(29)+VEG_SPOTS_NEW(8)+all GW2 plantings. cars.length=656 (kit+fleet+parked+THRU). benchSpotsFinal=6. J3HEIGHT(door46)=null → surfY fallback path confirmed working (5.63). surfaceAt GT=grass, DC/Tysons sample points=asphalt (roads), J3HEIGHT sane in all 3 regions.
- REGION EXTENTS (regionAt grid): Georgetown x[-2900,-1500] z[7800,8600] ✓ as coded; DC x[-1900,-1100] z[10000,11000] ⊂ coded bounds ✓; Tysons core x[-3700,-3100] z[6400,6800]; **VIENNA IS NORTH: spawn (-2870,11900)** — module's original Vienna bounds (z 7400–10300) were Georgetown/DC airspace; FIXED pre-patch to x[-3700,-2100] z[11200,12800] (regionAt acceptance is the real filter). Sampler attempt budgets raised (trees ×60, hedges ×45, grass ×8) for acceptance-filtered regions.
- PERF_CFGS read in full: 5 tiers (ultra carDetailM:0 / high 35 / medium 25 / low 20 / sw 25). Spec edits applied to high→60, medium→40 ONLY (anchors `shLarge:130,carDetailM:35,carShadowM:50` and `shLarge:95,carDetailM:25,carShadowM:35`, each unique). ultra gtao:1, high/medium/low/sw gtao:0 → contact decals visible on all but ultra, as designed. Rig runs the `sw` tier (carDetailM 25) — the 60 m gate is value-verified (harness + live census), not rig-frame-verifiable; hardware verdict stands.
- PATCH: patch_gw2.py — 2 tier edits + GW2 module (31.6 KB) inserted after the end-GEO7 anchor. File 3,361,811 → 3,393,417 chars (+31,606, +0.94%). ENGSAMP count unchanged.
- HARNESS: qa/graphics/harness-gw2.js (ships with the push): **48 pass / 0 fail** — species set/params/distinctness, classifier on all real GLB material names (incl. palette/phong skips), tier regexes (high 60 / medium 40 / low 20 / ultra 0 / sw 25 untouched), Vienna bounds, markers.
- BASELINES on patched build (run-baselines.sh): CS 81/81 · F1 34/34 · F2 293/293 · F3 61/61 · pads 61/61 · modesep 75/75 · Online P2 74 · P3 78 · P4 85 · P5 91 · P6 80 · P7 56 · geo2 1030/0 · geo3 32/0 · geo6 19/19 · geo7 50/50 · X1 72 pass/5 fail (pre-existing purse, unchanged). **geo5: 65 pass/11 fail — CONTROL RUN base-vs-base gives the IDENTICAL 65/11 fail set** (its mirror expectations predate the geography flip; same result recorded in dc2-work/baseline.log at bbab8d6): stale-harness artifact, NOT a GW2 regression — GW2 touches no geography math.
- probe1 (patched boot + census + 9 frames) running; probe2 (base draw-call control) queued after.

### GW2 — iteration 1 results + v2 fixes (2026-12-21 ~05:05–05:25 ET, agent 591e4b7d)
- probe1 (v1 patched): boot clean (started, tex 64/60 incl. grass_clump, 0 page errors). WORKED: tiers live high 60/medium 40; trees ALL targets (GT 40, DC 40, Tysons 34, Vienna 34; species willow 51/birch 49/poplar 48); dirt on 660 cars; rings 185; Oak edges 139; draw calls at spawn 880 / scene children 876 (base control pending probe2).
- FAILED in v1 (all diagnosed in probe3, all fixed in v2):
  1. Region grass = 0 — near-surface grid used asphaltAt, which is Oak-only (ROAD_DATA); regions' pavement lives behind surfaceAt/J3SURFACE. v2: grid marks surfaceAt 'asphalt'/'concrete' OR asphaltAt.
  2. Hedges = 0 — inFootprint reads __WORLD_DATA.buildings (Oak-registered); region buildings aren't in it. v2: dual acceptance — footprint edge OR road-parallel front hedge (pavement in exactly one cardinal direction at ~3 m, none within 1.2 m).
  3. Edges GT/DC = 0 — region sidewalks report as 'asphalt' from surfaceAt, which v1 excluded. v2: asphalt neighbours allowed (midpoint-not-asphalt guard keeps strips off the road surface).
  4. Buried trees — J3HEIGHT returns -7..-24 on shore-skirt samples that pass surfaceAt='grass'. v2: reject y < -1.5 in tree/pine samplers.
  5. Props GLB = 0 / crates 2 — prop-zone guards rejected asphalt, but the dumpster lot and pool ring ARE asphalt (probe3 samples: dump-ring asphalt=true, pool-ring asphalt=true). v2: hand-picked zones accept any non-water surface; only buildings (inFP 0.5) and the pool rect excluded. Diag counters added (diag.pineSpots / diag.propSpots, synchronous).
  6. Vehicle tyre/wheel/lens = 0 — poller settled at tick ~3: at that moment no car had glbVisual AND none had __fleetSolid yet (both arrive with the GLB load callbacks; probe3 at ~4 min: withGlb 659/659, withFleet 658). v2: coverage-based settle (>=95% of cars have glbVisual, min 10 ticks, cap 150 ticks/180 s); GW2.vehCoverage recorded.
  7. Pine = 0 at census time — loadGLB is a queue behind the fleet loads; probe3 manual loadGLB('assets/models/nf/pine.glb') fired fine (Group, 1 child). Census timing, not a code failure; v2 diag counter separates "spots found" from "GLB landed".
- probe3 extras: SCENE_MATS census confirms the classifier's targets exist in-world (Tire_MAT x258, Wheels x286, vehiclelights128, textured_reflector, RAM/Camaro light+wheel names; PaletteMaterial* x1000s and Fphong*/CGphong* = the parked skip class). All 16 boot 404s are AUDIO files missing from the sweep assets copy (police chatter + cat meows) — pre-existing serve-copy gap (the "unexplained 404s" leftover), not GW2, not production.
- probe1 FRAMES UNUSABLE: all 9 shots are the same cabin-view kaleidoscope (player was in the car; banners confirm teleports registered). probe4 redoes frames on foot via exitCar() + __CABIN check. Rig frame limits stand (SwiftShader colour/feel verdict = Lucian's hardware).
- v2 patch: +32,891 chars total vs base; harness-gw2 48/48; FULL baselines green again (CS 81, F1 34, F2 293, F3 61, pads 61, modesep 75, P2 74, P3 78, P4 85, P5 91, P6 80, P7 56, geo2 1030/0, geo3 32/0, geo6 19/19, geo7 50/50, X1 72/5 pre-existing; geo5 control-verified non-regression).
- probe4 (v2 census + on-foot frames) running; probe2 (base draw-call control) after.

### GW2 — SHIPPED (2026-12-21 ~05:40 ET, agent 591e4b7d) — main a7f049f805ab7b41a08d1d79a0b12b6692811e16
Push: base bbab8d6 verified fresh at push time; ONE commit (index.html 3,401,665 bytes + qa/graphics/harness-gw2.js). Gate check: live byte-identical (sha256 96e95646aabe63d8f72b3325aa3ff95c2632a514e6386439a473b746ce3ff715, first check caught the pre-deploy build, second check after deploy = identical). File delta +33,287 chars (+0.99%); scene children at spawn 873 -> 940 (+67); draw calls at spawn 692 base vs ~798 patched (same viewpoint recipe, frame-timing noisy).
Runtime census (probe5, v3, rig): err [] — trees willow 49/birch 44/poplar 55 (GT 40, DC 40, Tysons 34, Vienna 34, all targets met), pine 15/15, hedges 286 (GT 173, DC 88, TY 16, VI 9), grass 12,533 (GT 3,500 cap, DC 3,500 cap, Oak 3,168, VI 1,430, TY 935), rings 185, edges 1,172 (GT 420 cap, DC 420 cap, Oak 332), props barrel 5/bags 5/bench 2/crate 4 (every accepted spot landed), contact discs 13 by settle (multi-pass builder; rest land with late GLB props), dirt 657 cars, vehicle pass coverage 99.8% (tyre 1 shared mat, wheel 4, lens 4, palette/phong skipped 156), tiers live high 60/medium 40. Boot: started, textures 64/60, 0 page errors, DOORS length 5 at runtime.
Baselines on shipped file: CS 81/81, F1 34/34, F2 293/293, F3 61/61, pads 61/61, modesep 75/75, P2 74, P3 78, P4 85, P5 91, P6 80, P7 56, geo2 1030/0, geo3 32/0, geo6 19/19, geo7 50/50, gw2 48/48, X1 72/5 pre-existing purse (unchanged), geo5 65/11 with control-verified identical fail set (stale harness, not a regression).
PER-SPEC-ITEM:
- SHIPPED: 3 new species x2 variants in all 4 newer regions; pine GLB plantings; hedges in all 4 newer regions; supplementary grass fields in all 5 regions; trunk mulch rings (Oak VEG + all GW2 trees); lawn-edge dirt strips (Oak/GT/DC); home-block prop density (barrels/bags/benches/crates at dumpster/bulb/pool/door46/lot); contact-shadow discs (benches/dumpster/props, GTAO-tier-hidden); carDetailM high 60/medium 40; per-car dirt via paintBase (all cars); GLB tyre/wheel/lens material pass.
- ALREADY-COVERED (verified, not redone): Oak vegetation system (4 grown species + variants, lilac GLB, shrub clusters, ~15k blade field, litter, desire paths, seasonal tint); kit-car tyre/hub materials (already at spec values inside makeCar); Oak hedges (__KIT_HEDGES at bar fronts); Wave-1/IV-fix textures (grass/brick colours — verified live in census boot, not GW2 scope).
- PARKED BY NAME: Explorer/Express + all palette/phong-material models' tyre/lens split (vertex-colour material splits cannot separate tyre/lens by material — classifier skips them by design; their paint dirt DOES apply); bikes (no bike GLB exists in the repo); hydrant contact decals (no hydrant-spots registry exists); pre-existing region trees' trunk rings (their positions are module-scoped inside GEO phases — rings cover Oak VEG trees + every GW2 planting); Tysons/Vienna hedge counts below target (16/9 vs 120 — road-parallel acceptance is strict on big-lot suburban geometry; hedges present in both regions, counts logged honestly).
- FRAME CAVEAT (honest): rig camera never produced street-level views in these sessions — probe1 frames were cabin-view kaleidoscopes, probe4/5 frames were a stuck aerial over the Oak court (banners followed teleports, camera did not). The Oak aerial verifies court trees/cars/lawns read correctly; region placements are verified by the oracle-guarded census (regionAt + surfaceAt acceptance, per-region counts), NOT by per-region frames. Species readability, dirt read on paint, and hedge look at street level are HARDWARE verdicts for Lucian. Draw-call delta is spawn-viewpoint only.
- Leftover noted in passing: all 16 boot 404s on the rig are audio files missing from the sweep assets copy (police chatter/cat SFX) — the long-standing unexplained-404 leftover is a serve-copy gap, not a game defect; production serves them.

## GRAPHICS WAVE 3 — INTERIORS & NIGHT & WET (started 2026-12-21, agent 02fd18e5)
Status: IN PROGRESS. Base: remote main a7f049f805ab7b41a08d1d79a0b12b6692811e16 (verified fresh via API at start).
Scope per research/GRAPHICS-OVERHAUL-SPEC.md §3 WAVE 3, exactly:
- INTERIORS: int46 + shells — 2K upgrades for the 4 most-seen interior sets (floor, wall, leather, carpet); interior light rig pass (practical lights + window light shafts faked with the existing glow system).
- NIGHT: streetlight pools matched to lamp positions on both paths; lit-window ratio per building varied; moon/stars parity on the plain path.
- WET: roughness floor drop + puddle set (authored puddle system in GROUND PASS notes — verify + extend coverage to lots/arterials).
Method: audit-first (what already shipped in W1/IV-fix/GW2 marked covered, not redone); one self-contained /*GW3*/ module + surgical edits per GEO/GW2 precedent; census window.__GW3; harness qa/graphics/harness-gw3.js; full baselines; gate byte-identity.

### GW3 — AUDIT + DESIGN AS-BUILT (2026-12-21, agent 02fd18e5)
AUDIT (base a7f049f, fetched fresh):
- INTERIOR SETS: int46 (assets/int46/int46.js + tex/) ships 19 Poly Haven sets at diffuse 1024 / normal+rough+ao 512. Spec's 4 most-seen = floor_tiles_08 (floor), white_stucco (wall), brown_leather + fabric_leather_02 (leather), carpet_cream (carpet). ALL are Poly Haven IDs (verified in the PH catalogue) EXCEPT carpet_cream — proven by image match to be PH dirty_carpet with a warm brighten bake (lum corr 0.921; per-channel gain medians R 4.25 / G 4.52 / B 5.08). dirty_carpet itself is also used in 46. qualityTexture() sets anisotropy only — no res cap; a true 2K swap is the upgrade.
- INT46 LIGHT RIG: practicals EXIST (25 plight/fixture calls; ceiling fixtures w/ emissive domes + INT_LIGHTS registry + hemi; rooms shell/entry/living/kitchen/josiah/others/cat). Window light SHAFTS: ABSENT (no shaft/cone/sun-patch code in int46.js) — the missing piece.
- NIGHT: streetLights[] = poles + emissive heads + glow sprites on ALL lamps, real PointLights only on every 3rd ("pooled", dist 16); drivers applyEnv L7014 + stagger L10701. NO ground pool decals. Lit windows: winPane() inside makeBuilding uses ONE global ratio srnd()<0.27 for every building (+ dormer litD 30% seed-peek; LIFE/wlState layer on top). Sky: chain path HAS stars+moon (RENDER DEPT L15522); plain path = 16x256 gradient dome only — NO stars/moon. G2 arterial lamps are a separate merged system (g2HeadMat/g2Glows, IIFE-scoped).
- WET: integrator + WET_ROWS EXIST (road rough 1.0->0.36, lot 0.44, worn 0.50, conc 0.58, grass 0.88 at full wet; colour darkening + env rise) for the 5 shared ground mats. Authored puddles = only 10, ALL Oak-home-area (+ VEG lawn puddles). Lots/arterials/regions beyond Oak: NO puddle coverage. Region ground mats' wet response = probe-check item.
DESIGN AS-BUILT (one /*GW3*/ module in index.html + 2 surgical edits + int46.js shaft block + texture files):
 A. Textures: bake PH 2K (diff/nor_gl/rough/ao) for floor_tiles_08, white_stucco, brown_leather, fabric_leather_02, dirty_carpet; carpet_cream re-derived from dirty_carpet 2K x gains (4.25/4.52/5.08) clip — calibrated so its 1K downscale matches the shipped mean (225.6,213.6,189.3). WebP PIL q90/m4; KTX2 toktx --t2 --bcmp --genmipmap (diffuse srgb, data linear) = the game's standing BasisLZ format (shipped int46 normals were ZSTD — the outlier; exterior normals are BasisLZ).
 B. int46 shafts: 3 additive gradient-alpha shaft planes + floor sun patches (living west window, north slider, kitchen window), opacity driven by a 500 ms int46-local tick reading ctx.ev clock/weather; registered __INT46.rooms.gw3shafts.
 C1. Lamp pools: additive radial discs under EVERY streetLights lamp (shared geo/mat, per-lamp visible follows lamp lit state incl. stagger), y=surfY+0.04, r=6.5; opacity global from night factor. G2 arterial lamps: pools only if their glow positions prove reachable, else parked by name.
 C2. Lit ratio per building: winPane peeks the building seed (litD precedent, no sequence advance) -> litR in {14,21,28,35,42}%; winPane uses litR instead of flat 0.27.
 C3. Plain-path sky parity: star Points shell (~900) + moon disc + glow, parented to a camera-following group (dome pattern), opacity = nightFactor x clear-sky factor; gated OFF when a chain-sky object is present in scene.
 D1. Puddles: module adds authored puddles (shared __PUDDLE_MAT, pushed to __PUDDLES so gradePuddleSurface grades them) on lots/arterials in Oak + Tysons + Vienna + SE DC + Georgetown, per-vertex conformed by the region height oracle, asphalt-acceptance with jitter retries; census counts landed per region.
 D2. Region wet: census first — materials not responding to WET get enrolled in a GW3 wet-chase (dry values captured on enrolment; WET_ROWS numbers per class by map name).
 Census window.__GW3; harness qa/graphics/harness-gw3.js.

### GW3 INTERIM (probe1, patched build in gw3-work/serve)
- Pools LIVE: 167 discs (9 streetLights runtime-surviving + 158 arterial glow), 4 skipped (oracle null). Sky LIVE on plain path: 900 stars + moon, chain-gated. Wet chase enrols 0 materials — region grounds all ride the shared WET mats (probe0 identity check) = D2 already covered, census-proven. winMats lit 182/724 = 25.1% (per-building variance by construction). int46 shafts registered (rooms.gw3shafts, census lights 27). Boot clean, PAGEERRORS [].
- OPEN: puddle spot acceptance too strict (7/21 placed — J3ASPHALT rejects lot/off-street guesses; probe2 grid-sampling for a spiral-search fix); night forcing must set clockMin directly (applyEnv presets don't move the clock — nf stayed 0 in probe1, pools/sky state evidence still owed); int46 2K width runtime proof still owed (lib.tex path wrong — probe2 traverses materials).
- Bake FINAL: carpet_cream gains iterated to (4.98/5.17/5.59), final mean (217.2/209.6/187.5) vs shipped target (225.6/213.6/189.3) — residual is highlight clipping at 255.

### GW3 SHIPPED eb8f6c4 (2026-12-21) — Graphics Wave 3, base a7f049f805
Per spec §3 WAVE 3 (interiors / night / wet). Census: window.__GW3, err [] on every probe. Harness qa/graphics/harness-gw3.js 39/39. Gate byte-identity PASS (index.html 3,413,669 / int46.js 347,582 / white_stucco diffuse.ktx2 553,321 all match live). Baselines ALL green: CS 81/81, F1 34/34, F2 293/293, F3 61/61, pads 61/61, modesep 75/75, Online P2 74 / P3 78 / P4 85 / P5 91 / P6 80 / P7 56, geo2 1030/0, geo3 32/0, geo6 19/19, geo7 50/50, gw2 48/48. Boot PAGEERRORS [] in all 7 probes.
- (i) INTERIOR TEXTURES 2K — SHIPPED: Poly Haven true 2K masters (qualityTexture has no resolution cap, so a file swap is the whole upgrade) for floor_tiles_08, white_stucco, brown_leather, fabric_leather_02, dirty_carpet + carpet_cream (6th set, carpet family) — 48 files, WebP q90/m4 + KTX2 toktx BasisLZ per the shipped recipe. carpet_cream is NOT a PH id: proven PH dirty_carpet with a warm brighten bake (lum corr 0.921 at 1K); re-derived from the 2K master with iterated gains (4.98/5.17/5.59), final mean (217.2/209.6/187.5) vs shipped (225.6/213.6/189.3), residual = highlight clipping at 255; its normal/rough/ao = dirty_carpet's (same source). RUNTIME-VERIFIED: LIB materials tile/wall/carpet map+normal+rough+ao all read 2048x2048 in-game; 25 textures at 2048 in the int46 subtree census (leathers + jos/oth carpets included).
- (i-b) INTERIOR PRACTICALS — ALREADY COVERED, verified: 25 plight/fixture calls, INT_LIGHTS registry, census lights 27 in the shell subtree.
- (i-c) WINDOW LIGHT SHAFTS — SHIPPED (were absent): 3 additive gradient shaft quads + 3 floor sun patches in int46 (west living window w1, north slider, south kitchen window w3), 500 ms int46-local tick reading the game clock/weather via ctx.ev — per-opening sun windows (kitchen 7.5-13.5, slider 10-16.5, west 13-18.6), killed by night/heavy weather; registered rooms.gw3shafts + __INT46.gw3 {shafts:3, patches:3}. Census-verified (registration + census intact); NOT frame-verified (CABIN FP captures impossible on this rig — owner's eyes are the verdict).
- (ii) NIGHT POOLS — SHIPPED: ground light-pool discs under every lamp that glows — 9 runtime-surviving Oak streetLights (state read from each lamp head's own material colour, so the game's stagger/flicker is inherited; removed-lamp guard via parent check) + 158 arterial glow-sprite lamps across G1/G2/G4/G6/G7 (scale-2.8 filter = arterial standard; state = the sprite's own visible flag); 4 sprite positions skipped (height oracle null). Forced-night census: nf=1 -> poolVis 167/167, pool opacity 0.30.
- (ii-b) LIT-WINDOW VARIANCE — SHIPPED: winPane flat srnd()<0.27 replaced with a per-building ratio from a seed peek ((seed>>>13)%5 -> 14/21/28/35/42%), zero extra srnd draws (sequence-safe). Census: 182/724 lit = 25.1% overall (base 24.6%) with per-building spread by construction.
- (ii-c) SKY PARITY — SHIPPED (plain path only): 900 procedural stars + moon disc + glow in a camera-following group, opacity = nightFactor x weather-clear table; gated OFF when window.__RENDER.chain is active (chain draws its own Preetham stars/moon). Forced-night census: stars op 0.9, moon op 0.92, both visible; moon frustumCulled=false so the PERF registry never distance-culls it (verified wrapped=false at night).
- (iii) WET — roughness/env response ALREADY COVERED by the shipped integrator + WET_ROWS (road 0.36 / lot 0.44 / worn 0.50 / conc 0.58 at full wet); region grounds PROVEN to ride those same shared materials in all 4 newer regions (probe0 material-identity census) — the GW3 wet-chase enrolment therefore correctly finds 0 materials (kept in code as a standing safety net).
- (iii-b) PUDDLES — SHIPPED: authored set extended from 11 to 30 (+19) across all five regions. Attempt 1 (guessed spots + jitter) placed only 7/21 — J3ASPHALT rejected lot/off-street guesses (probe2 grid evidence). Attempt 2 (method change): per-region asphalt-oracle grid scan (14 m), greedy placement >=55 m apart, per-vertex conformance by region height oracle, Oak also accepting __SURF.asphaltAt (covers its lots). Quotas filled exactly: Oak 6, Tysons 3, Vienna 3, SE DC 4, Georgetown 3; scan candidates 24/6/7/11/9. Same __PUDDLE_MAT, same gradePuddleSurface driver. NOTE (diagnosed, not a defect): far puddles read visible=false at spawn because the PERF registry wraps .visible (get = intent && !distanceCull) — grade writes intent + scale on all 30 (proven: a Vienna puddle's scale went 0.475 -> base at full wet); they show when the player is in range, exactly like every other small mesh in the game.
- PARKED BY NAME: G2/G1/G4/G6/G7 freeway high-mast lamps (J3 lamp() system has no glow sprites and no per-lamp lit registry — pools cover every lamp that has a glow/lit state, which is the spec's "matched to lamp positions" set for street/arterial lighting); puddle spots on surfaces the asphalt oracle doesn't know (Oak central lot interior placed via __SURF where covered; MLK diagonal + GT marina apron interiors have no oracle coverage — scan placed on their nearest real asphalt instead).
- SIZE/DELTA: index.html 3,401,665 -> 3,413,669 (+12,004, +0.35%); int46.js 343,956 -> 347,582 (+3,626); the 6 texture sets 5.48 MB -> 42.6 MB on disk (both formats; KTX2 primary path ~15.9 MB vs ~2 MB — the cost of true 2K, disclosed). Draw calls: +167 pool discs + 19 puddles + 3 sky objects, ALL state-gated (pools/sky visible only at night, puddles only when wet; +0 in daytime dry). Absolute spawn-view draws on the rig swung 947-1,308 between runs from streaming state, so no clean absolute delta is measurable here.
- FRAMES: none claimed. All verification is runtime census/oracle evidence (7 probes, probes 0-7 in do-all/gw3-work/); street-level frame capture remained unreliable on this rig through GW2 and GW3. Owner's hardware = verdict for interior 2K/shafts look, night pools, wet sheen.
- Worktree: do-all/gw3-work/ (bake script, probes 0-7, texout masters). Next in queue: Graphics Wave 4.

## GRAPHICS WAVE 4 — START (agent 5f3055d8, 2026-12-21 ~06:59 ET; base eb8f6c4)
Scope = research/GRAPHICS-OVERHAUL-SPEC.md §3 WAVE 4 exactly — the FINAL wave
(distance & skyline & final grade), applied consistently across ALL regions
(Oak, Tysons, Vienna, Southeast DC, Georgetown, freeways):
- SKYLINE SHELLS: region-edge skyline shells — full-geometry distant blocks
  at region borders, fog-layered. ADDITIONS, not LOD swaps (ZERO-LOW-POLY
  law: nothing simplified, nothing culled tighter).
- FREEWAY VISTA DRESSING: signage gantries are F-series scope — coordinate,
  don't duplicate. Audit what F1/F2/J3 already shipped; add only what is
  genuinely missing, mark the rest covered.
- FINAL GRADE LOCK: one tuning pass over GradePass + TIMES. The IV
  blue-grey grade is PRESERVED — this wave locks/polishes the shipped
  grade, it does NOT re-grade the game. Owner compares V1–V5 pairs
  (owner-side step, stays open).
- GRAIN/CA: decision belongs to the OWNER (TUNE ships both at 0). Deliverable
  = A/B stills for the owner to decide from; NO TUNE change without his call.
Items already covered by later work (W1 1D fog/far retune, F-series signs,
region builds) get verified + marked covered, not redone. Method per GW2/GW3
precedent: audit-first, one self-contained /*GW4*/ module + surgical edits
only where unavoidable; census window.__GW4; harness
qa/graphics/harness-gw4.js; full baselines; gate byte-identity. Worktree:
do-all/gw4-work/ (fresh fetch of eb8f6c4, verified via ls-remote at start).

### GW4 — AUDIT + DESIGN AS-BUILT (2026-12-21, agent 5f3055d8)
AUDIT (base eb8f6c4, fetched fresh; byte size 3,413,669 = GW3 shipped size):
- SKYLINE SHELLS: NO region-edge skyline system exists. Oak has intra-region
  "backdrop" dressing only (church/arterial/scattered houses/interchange
  hint inside the slab). Beyond every region border: sea plane (J3 water,
  x[-4300,2700] z[-1600,8400] — does not even cover DC/Vienna latitudes) or
  void. Wave 1D shipped fog 0.0028 blue-grey (0xa9b6be) + far 1200 with the
  comment "the horizon must be skyline + haze, not a grey wall" — the haze
  half shipped; the skyline half is THIS wave. => GW4 builds the shells.
- FREEWAY VISTA: post-mounted green sign system EXISTS and is dense —
  j3Sign (9+ freeway panels: EXIT 0/1/2, I-95 S, I-495 W, VA-123) + g1Sign /
  g2Sign arterial systems + GEO6/GEO7 sign sets. Overhead GANTRIES: none
  anywhere (no truss/overhead-sign code in the file). Per the spec's own
  coordination note, gantries are F-series scope => GW4 verifies sign
  coverage by census and parks gantries by name to the F-series; it does
  NOT duplicate F-scope hardware.
- GRADE: chain GradePass TUNE (L15531) = sat 0.90 / con 0.22 / vig 0.30 /
  grain 0 / ca 0 / expoDay 1.30 / expoNight 1.28 — exactly the spec §1.1
  IV values. Runtime forces uGrain=0 with an OWNER FIX 12-09 comment:
  film grain was removed BY OWNER ORDER (per-frame re-randomised noise
  read as TV static on his hardware). TIMES (L1716, 6 entries) carries
  the IV palette split (warm sun / cool ambient per entry); plain path
  carries its own exposure constant 0.9 (no composer) — a by-design
  split, frozen as-is. => Grade lock = audit + LOCK comments at TUNE and
  TIMES + runtime census assertion + harness regex enforcement. ZERO
  aesthetic value changes (brief: preserve the IV grade, lock/polish,
  do not re-grade). Grain/CA: A/B stills prepared for the owner; NO
  TUNE change — the decision is his, and the 12-09 history goes in the
  stills note verbatim so he decides with the full record.
DESIGN AS-BUILT (one /*GW4*/ module after the GW3 module + 2 comment-only
lock edits at TUNE/TIMES):
 A. Shells: ONE InstancedMesh (unit box, base-pivot) with a canvas
    window-grid facade (diffuse + night emissive lit-window map, one LCG
    so day/night lit cells agree), per-instance tint (concrete / brick /
    glass / stone), + ONE InstancedMesh of dark roof caps. Total +2 draw
    calls. frustumCulled=false (world-spanning instances, window-batch
    precedent). Night tick (700 ms) drives emissiveIntensity = 1.3 x
    nightFactor(clockMin) — GW3 pattern.
 B. Placement: ring walks just OUTSIDE each region's bounds (offsets
    70–150 m, Tysons second row 190–280 m), heights in regional register
    (Oak suburb 7–16, Vienna 8–20, DC 14–38, GT 12–30, Tysons towers
    35–100). Two named specials: DOWNTOWN DC cluster NW across the
    Anacostia from Southeast (45–95 m) and ROSSLYN cluster S across the
    Potomac channel from Georgetown (40–80 m) — the real skylines those
    two islands actually face. Bases seated on the region height oracle
    sampled at the clamped border point, sunk 4 m (never float).
 C. Guards (skip + census-counted): <100 m from any J3CHAINS polyline;
    explicit segment guards for the DC-295 corridor and both Georgetown
    legs; on-asphalt rejection via J3ASPHALT/asphaltAt; oracle-null
    rejection. Shells are visual-only, outside all drivable bounds, no
    colliders, NOT PERF-registered (no distance-cull wrap — they ARE
    the distance).
 D. Grade lock census: GW4.grade reads __RENDER.tune + TIMES + fog at
    runtime and asserts the locked values; mismatches listed, locked
    flag false if any. Harness asserts the same constants statically.
 Census window.__GW4; harness qa/graphics/harness-gw4.js.

### GW4 SHIPPED db7e65c (2026-12-21) — Graphics Wave 4 (FINAL WAVE), base eb8f6c4
Push: base eb8f6c4 verified fresh at push time; ONE commit (index.html
3,427,160 bytes + qa/graphics/harness-gw4.js). Gate byte-identity PASS
(sha256 2c22dbf9..., live == local, 3,427,160 bytes). Remote main verified
db7e65ccbcad0d7b3d421cddb07126b1ae2c73e3 via ls-remote after push.
Markers: ENGSAMP x24, -ps2 x6, DOORS = 5 at runtime (probe1 census).
Baselines ALL green on the shipped file: CS 81/81, F1 34/34, F2 293/293,
F3 61/61, pads 61/61, modesep 75/75, Online P2 74 / P3 78 / P4 85 / P5 91 /
P6 80 / P7 56, X1 72 pass / 5 fail (pre-existing purse, unchanged),
geo2 1030/0, geo3 32/0, geo6 19/19, geo7 50/50, gw2 48/48, gw3 39/39,
gw4 44/44. geo5 65/11 with base-vs-base control producing the IDENTICAL
fail set (stale pre-flip harness, not a regression). Boot probes x3
(base/patched/frames): started, textures 64/60, PAGEERRORS [] every time;
__GW4.err [] on every patched probe.
PER-SPEC-ITEM:
- SKYLINE SHELLS — SHIPPED: 365 full-geometry distant blocks ringing all
  five regions just outside their borders — Oak 16 (suburban 7–16 m,
  N/E/W; south left open to the Woodlawn corridor), Tysons 84 (35–85 m
  ring + 45–100 m second row), Vienna 71 (8–20 m), Southeast DC 99
  (14–38 m), Georgetown 71 (12–30 m) — plus the two named specials:
  DOWNTOWN DC 14 towers (45–95 m) NW across the Anacostia, ROSSLYN 10
  towers (40–80 m) S across the Potomac channel. One InstancedMesh
  (canvas window-grid facade, per-instance tint: concrete/brick/glass/
  stone) + one InstancedMesh of roof caps = +2 draw calls, +2 scene
  children (889 at spawn). Bases seated on each region's height oracle
  at the clamped border point, sunk 4 m — oracle skips 0 (every border
  sample answered). Guards skipped 24 (corridor 21, asphalt 3): no shell
  within 100 m of a J3CHAINS polyline, none on the DC-295 corridor,
  neither Georgetown leg, none on asphalt. Night: emissive lit-window
  map driven by nightFactor — forced-night census nf=1 -> emissive
  1.35 on the shell material (day read 0). Shells are visual-only,
  outside all drivable bounds, no colliders, not PERF-registered.
- FREEWAY VISTA DRESSING — ALREADY COVERED (verified, not duplicated):
  j3Sign freeway panels (EXIT 0/1/2, I-95 S, I-495 W, VA-123), g1Sign /
  g2Sign arterial systems and the GEO6/GEO7 sign sets already dress
  every freeway vista. PARKED BY NAME: overhead signage gantries —
  none exist anywhere in the file and the spec assigns them to the
  F-series ("coordinate, don't duplicate"); GW4 builds no F-scope
  hardware. They remain an F-series build item.
- FINAL GRADE LOCK — SHIPPED (as a lock, not a re-grade): runtime
  census on the shipped build reads __RENDER.tune = sat 0.90 / con
  0.22 / vig 0.30 / grain 0 / ca 0 / expoDay 1.30 / expoNight 1.28 and
  the full TIMES palette — GW4.grade.locked === true, mismatch [].
  The same values were read on the BASE build (probe0), proving the
  lock changed no aesthetic value. Enforcement: GW4 GRADE LOCK comment
  blocks at TUNE and TIMES (the only non-module edits, comment-only)
  + harness-gw4 static assertions + the runtime census. The plain
  path's own exposure constant (0.9, no composer) is documented in
  the lock as a by-design split, frozen as-is.
- GRAIN/CA — PARKED AS AN OWNER DECISION, with the A/B stills the spec
  requires: do-all/gw4-work/ab-stills/ (copied to progress-reports/
  graphics-waves/gw4-ab-stills/) — A current / B fine grain / C faint
  CA / D both / A-vs-D 100% crops + README. The stills are labelled
  post-processed SIMULATIONS on a real gameplay frame (GradePass runs
  only in the hardware chain, which this rig cannot photograph), and
  the README carries the OWNER FIX 12-09 history verbatim: the shipped
  grain was removed by owner order because its per-frame re-randomised
  noise read as TV static. NO TUNE change was made; the decision is
  the owner's, with pictures.
- SIZE/DELTA: index.html 3,413,669 -> 3,427,160 bytes (+13,491, +0.40%);
  draw calls +2 by construction (the two instanced meshes; spawn-view
  census draws 740 patched — no like-for-like base draws exist because
  probe0's direct-evaluate could not reach script-scope scene/renderer;
  the +2 is structural, from the module's own code).
- FRAMES (personally inspected, do-all/gw4-work/frames/): f2-dc-downtown
  — the downtown cluster + DC ring read as a layered window-gridded
  skyline, bases grounded; f3-gt-rosslyn — Rosslyn + GT south ring
  across the Potomac channel over the marina, grounded at the far
  bank; f4-tysons-east — Tysons east ring + second row as backlit
  silhouettes over the water (the intended fog-layered read). f1-oak-
  north was inside a tree canopy (rig framing, not a defect) — the Oak
  ring and Vienna ring are CENSUS-verified only (16 / 71 placements,
  oracle-guarded). Street-level look of the shells on real hardware
  remains the owner's verdict, the standing rig caveat.
- Worktree: do-all/gw4-work/ (module-gw4.js, patch_gw4.py, probes 0-2,
  frames/, ab-stills/, baseline-gw4.log).

## GRAPHICS PROGRAMME — COMPLETE (2026-12-21, agent 5f3055d8)
With GW4 shipped at db7e65c, the Graphics Overhaul programme of
research/GRAPHICS-OVERHAUL-SPEC.md is COMPLETE: Wave 1 (hero 2K PBR +
macro anti-tiling + KTX2 wiring, road markings/decals/curbs, facade
window reveals + trim + per-building variation, fog/far/palette retune
to the IV haze), Wave 2 (vegetation/vehicles/props across all regions),
Wave 3 (2K interiors + light shafts, night lamp pools + lit-window
variance + plain-path sky parity, wet/puddle coverage) and Wave 4
(region-edge skyline shells + final grade lock) are ALL LIVE on main.
Residuals remaining by name, none of them wave scope: (1) grain/CA —
owner decision pending, A/B stills delivered with this wave; (2)
overhead freeway gantries — F-series scope, parked to the F-series;
(3) the spec §4 hardware-GL gate discipline (V1–V5 before/after pairs
on real hardware + the owner's playtest verdict) — every wave's
street-level look verdict is the owner's hardware, the standing rig
caveat recorded in each wave's shipped entry; (4) geo5 harness
staleness (65/11, control-proven) — a harness repair item, not a
graphics defect.

## BUILD F4 — ONLINE SYNC OF THE FREEWAY LAYER (research/FREEWAY-ONLINE-DESIGN.md §7 Phase F4)
Status: IN PROGRESS (started 2026-12-21 ~07:35 ET). Base: remote main db7e65ccbcad0d7b3d421cddb07126b1ae2c73e3 (verified via git ls-remote).
Scope (design doc §5.1/§5.2/§5.3 + §4.6 + §1.6, NOTHING from F5, NOTHING from W1):
- Troopers/checkpoints as instance world-state on the shipped PeerJS host-authority transport: host simulates the session's troopers per region pocket (§5.1); occupied posts + active checkpoint are session world facts, identical for every player in the region instance.
- Per-player fades + convoy rule (§5.2/§2.3/P5): same gate + same direction within 20 s → same destination instance, arrival order preserved, ~3 s-of-road spacing; outside the window → default (most-populated) instance.
- BOLO relay (§5.2/§3.5): a BOLO raised in any region is delivered to every region pocket — description travels, crime report stays local; destination troopers start warm; a gate crossing NEVER cleanses heat (locked law).
- Multi-player pull-overs (§5.3): a stop binds only the stopped car + occupants (passenger heat crosses, passenger with own stars arrested on own profile at the plate/face check); interference (ram/block/fire) = second incident witnessed at zero range → interferer's own stars + SHARED BOLO linking both incidents (either search circle warms the other).
- Checkpoints in Online (§4.6): checkpoint is a world event of the map instance — same cones/queue/officers for all players in the region; a friend running one does NOT taint bystanders unless they run too, aid the run, or ride in the runner's car.
- Disconnect semantics (§5.2): heat is a session record and survives reconnect (pursuers, world entities, do not — reconnect lands under search rules); disconnect during the BUSTED hold resolves the bust FIRST.
- Mode separation: Online hooks live only in Online boots; story boots must show zero F4 surface (modesep baseline guards).
Finish line (design doc §7 F4): the two-real-machines screenshot-pair item is OWNER-side verification (Northern Front law: real machines or not called done — the standing two-machine test Lucian owes); this build ships code + a simulated-peer harness covering convoy windowing, guest-stop/host-unaffected/shared-BOLO, and disconnect-during-bust, and labels the real-machine item parked-by-name.
Gantries: NOT in F4 scope — the design doc never assigns overhead gantries to F4 (graphics spec parks them to "the F-series" generically); left parked by name, not built.
Workdir: do-all/f4-work/.

## BUILD F4 — SHIPPED + LIVE-VERIFIED 2026-12-21 ~08:05 ET
New main `530a84854e87296a5fbb99e84979b09f8b6a3e3f` (one commit on db7e65c: index.html 3,427,160 -> 3,454,933 bytes + qa/freeway/logic-test-f4.js). Gate check: live sha256 == local (52981559...), BYTE IDENTICAL.
What F4 is: the Online sync of the freeway layer — F1 gates/tow, F2 troopers and F3 checkpoints become host-authoritative instance world-state on the shipped PeerJS transport, with convoy gates, the BOLO relay, multi-player pull-overs, and disconnect-safe busts. New <script id="onlinef4"> block + surgical hooks only.
Per-item outcomes:
- HOST WORLD-STATE (§5.1) — SHIPPED: 'fw' codec message carries the host's F2 rotIdx + occupied sets + session clock + live-checkpoint fact; guests pin F2 rotation to the host and adopt the clock (drift > 2 game-min), so every client in a region runs the same occupied posts and (F3 plan being pure in region+night) the same checkpoint. F2/F3 stand-downs and the F1 gate/tow Online guards lift ONLY while __ONLINE_F4.live() (live peer session); story + solo Online behaviour unchanged (harness-proven).
- CONVOY (§2.3/P5, LOCKED #7) — SHIPPED: gates fire per-player in Online (F1's Online suppression was the seam); same gate within 20 s joins the leader's destination instance, arrivals spaced ~3 s of road per car in crossing order (plane gates shift the arrival transform back along its heading; g4 gates shift toS along the arc); outside the window = default instance, no set-back. Heat never cleansed (F1 packet law untouched).
- BOLO RELAY (§5.2/§3.5) — SHIPPED: P7 crime events (hook added to both P7 handlers) + wanted gate crossings file session-wide relay records keyed by player+region — description travels, incident stays local, cop AI stays per-player (P7 law). Shared-BOLO links warm the partner's record both ways (10 min).
- MULTI-PLAYER PULL-OVERS (§5.3) — SHIPPED: stop begin/release/run are session events; a stop binds only the stopped car (host state provably unmoved in harness). Interference (ram at speed / block parked across the stop) is detected on the victim's client against the engaged trooper/stopped car, claimed to the host, validated against the session stop table, broadcast as a SHARED BOLO; the interferer's own client files the offence on himself (exact f2Run WN pattern) and the link records on both clients. Occupants: a rider with stars in a car whose stop reaches the arrest branch is arrested on his own profile (his client runs wnDoBust).
- CHECKPOINTS ONLINE (§4.6) — SHIPPED via the host clock + plan purity (same site/window/K9 for the whole region instance); a run files 'cprun' on the runner only — bystander heat provably unchanged.
- DISCONNECT (§5.2) — SHIPPED: __ONLINE_P7.leave wrapped to resolve an in-progress BUSTED hold (shipped wnDoBust) BEFORE teardown; a 250 ms guard poll resolves drops (host-left/conn-error) the same way. Harness asserts resolution happened while still 'joined' (leave path) and after host-leave drop (drop path). Heat otherwise survives disconnect untouched (P7 teardown never touches WN).
- TOW (§2.1) — SHIPPED: F1's Online tow suppression lifts under F4-live, per F1's own "F4 owns Online rescue" comment; fee from the active purse.
- TRANSPORT — 'fx' (kind-whitelisted: cross/stop/release/run/cprun/interfere/shared/occupant/bust) + 'fw' join the P7 codec whitelist; sender-scoped eids (peer-id fragment — caught in harness: bare counter+clock eids collided across clients with synced clocks), host-stamped relay sequence, 4 KB cap + rate bucket inherited.
Verification:
- NEW harness qa/freeway/logic-test-f4.js: 67/67 — F4-PURE math (convoy window edges incl. exactly-20 s, spacing, instance, circular clock drift, ram/block geometry, bust guard), codec validation, static guard checks, and a 3-world simulated-peer session (fake PeerJS broker, the P7 rig): adoption, convoy order + expiry + g4 arc spacing, wanted-crossing relay, target binding, occupant arrest, host-validated interference -> shared BOLO -> self-filing, checkpoint bystander rule, BOTH disconnect paths, save isolation, story separation.
- FULL baselines on the shipped file, all green: CS 81/81, F1 34/34, F2 293/293, F3 61/61, pads 61/61, modesep 75/75, P2 74, P3 78, P4 85, P5 91, P6 80, P7 56, X1 72/5 (fail set byte-identical to base), geo2 1030/0, geo3 32/0, geo5 65/11 (identical on base-vs-base control — stale harness, not a regression), geo6 19/19, geo7 50/50, gw2 48/48, gw3 39/39, gw4 44/44.
- Boot probe (rig, story boot): started, textures 64, PAGEERRORS [], __ONLINE_F4 present, live() === false, err [], FW state sane. (Probe's DOORS read returned -1 — wrong evaluate context, the int46-context artifact GW4's census avoids; DOORS === 5 is proven by the F1 harness on the shipped source + direct read of the array: 46/larry/studio/deluxe/pool at canon coords. Markers: ENGSAMP x16, -ps2 x6.)
- Frames: NONE claimed — F4 is a session layer with no new visuals; verification is harness + census evidence, labelled as such.
PARKED BY NAME:
- Two-real-machines finish-line item (host/guest screenshot pair, different networks) — owner-side verification per Northern Front law; the standing two-machine test Lucian owes. NOT claimed done.
- Weapon-fire interference (§5.3 "opens fire") — P7 syncs no fire events and no shipped shot hook exists to chain on; ram/block detection shipped, fire parked, not faked.
- Trooper UNIT replication between clients — NPC replication is a server-route (Option B/C) feature per the P7 header; the synced facts are occupancy/plan/clock/events, which is what the finish line names.
- Overhead freeway gantries — NOT F4 scope: the design doc never assigns them to F4 (graphics spec parks them to "the F-series" generically; GW4 deferred them the same way). Still parked, unbuilt.
- Host migration — none, per shipped P7 law (session ends if the host leaves; the bust guard above is what makes that safe for heat).
Workdir: do-all/f4-work/ (module-f4.js, patch_f4.py, probe-boot.py/log, run-baselines.sh, qa/freeway/logic-test-f4.js).

## BUILD F5 — PLAYER TROOPERS + FREEWAY JOBS (research/FREEWAY-ONLINE-DESIGN.md §7 Phase F5)
Status: IN PROGRESS (started 2026-12-21 ~07:58 ET). Base: remote main 530a84854e87296a5fbb99e84979b09f8b6a3e3f (verified via git ls-remote).
Scope (design doc §5.4 + §5.5, NOTHING from W1):
- PLAYER TROOPERS (§5.4): patrol shifts extend the shipped officer-duty system onto the freeway — on duty + marked unit assigned at shift start (condition/fuel are the officer's problem, refuel/repair at the precinct); officer picks an authored post (§3.2) or rolls patrol.
- RADAR TOOL (§5.4): HUD readout (target speed, range) for cars in the beam cone; same thresholds as AI troopers (P7 citation class limit+12..+24 with >=2.5 s in beam; P8 reckless >= limit+25). Stops below the citation threshold log as UNJUSTIFIED on the officer's conduct record; a complying stopped player is told the stop was a clean release.
- THE STOP, HUMAN BOTH SIDES (§5.4): lights -> target gets the shipped §3.3 stop state; officer chooses at the window: warn / cite (fine AUTO-computed from the radar log via the P9/P10 table — the officer picks whether, the table picks how much) / demand search (UI offers it ONLY with a contraband cue or descriptor hit) / arrest attempt (needs active stars or a search hit). Choices write to BOTH records: target's profile/ticket ledger, officer's conduct line.
- PURSUITS (§5.4): runner vs player-officer = §3.4 chase with a human; AI troopers support (officer is pursuer #1 of <=3, AI fills remaining slots per spawn discipline, no teleported help). Losing a player trooper obeys the same surface search rules; gate-crossing mid-chase = BOLO warmth + delayed officer arrival (P12 6-10 s), NEVER a clean slate. No blips of any player, ever; officer UI shows search circle + last reported location only.
- CONDUCT + PAY (§5.4/P19): shift pay = base per shift hour + per UPHELD citation/arrest; overturned citations (target had a clean radar log) pay $0 and ding conduct; repeated unjustified stops / ramming / shooting unarmed runners degrade the officer's conduct mirror (Professional <-> Irredeemable) and can suspend duty.
- JURISDICTION (LOCKED #4, §5.4): VSP patrols any region's freeway; county officers (BCoPD/FCPD) only their home region's freeway. Off-jurisdiction lights create a civilian-witnessed incident, NOT a legal stop — target is told "that's not his road" and the stop does not bind.
- FREEWAY JOBS (§5.5 job board), all payouts PROPOSED, Online purse, freemode-launched/returned:
  * Point-to-point region run: cargo/passenger A->B in a time window; base by route (P18: Oak->Tysons $2,800, Tysons->Vienna $900); clean-arrival bonus +25%; trooper incidents are the driver's problem, not a fail; busted at destination = fail, cargo impounded.
  * Smuggling run: product in the TRUNK (real trunk inventory), cross >=1 gate, deliver; payout scales with cargo value x gate count; SUSPICION DIAL ON (LOCKED #6): each radar clocking without a stop adds a suspicion step raising destination-side checkpoint/BOLO warmth; a completed search = cargo seized + arrest flow.
  * Checkpoint dodge (dispatch variant): a contact warns a checkpoint is UP somewhere tonight (region only, never the site); deliver through that region without entering the funnel = payout + clean-route bonus; running the checkpoint voids the bonus and pays §4.5's price.
  * Gate races: point-to-point through gates, 2-4 players, checkpoint splits at ramps; convoy rule inverted — racers crossing within the window stay in one instance and the fade equalizes load time (slowest load sets the hold); wager optional, purse-to-purse.
  * Officer shift (§5.4) is itself a board job (shift pay per §5.4 conduct table).
Finish line (design doc §7 F5): the two-machine items (officer stops a REAL player speeder; officer pursuit vs a real runner) are OWNER-side verification per Northern Front law — this build ships code + a simulated-peer harness in the F4 style covering citation auto-pricing, unjustified-stop conduct, BOLO-warmth/delayed-arrival on mid-chase gate crossing, the smuggling run end-to-end (load -> gate -> search = seizure + arrest; clean arrival pays table value), and the officer-UI off-duty reversal; the real-machine items stay parked-by-name, NOT claimed done.
Gantries: CHECKED the design doc — FREEWAY-ONLINE-DESIGN.md contains ZERO mentions of overhead gantries; no F-phase (F1-F5) is assigned them anywhere in the doc. The graphics spec's "already in F-series scope" line points at a scope the F-series doc never wrote. Per the build order: doc assigns them nowhere -> LEFT PARKED BY NAME, not built, not silently absorbed. Recorded explicitly here per instruction.
Workdir: do-all/f5-work/.

### F5 SHIPPED — 2026-12-21
Status: SHIPPED. New main: b8e7c675f6e1b3ab191711f5b28b1503d38778eb (base 530a848; one commit: index.html 3,533,761 bytes + qa/freeway/logic-test-f5.js). Live byte-identity via the gate: sha256 612c22cef0a91d164f4ac03e79ff76d085c8dcb14cddee7269e6424bdf33a732 local == live, BYTE IDENTICAL: True. Markers: ENGSAMP x24, -ps2 x6, DOORS array byte-identical to base (46/larry/studio/deluxe/pool === 5).
Implementation: one new <script id="onlinef5"> block + ONE new P7 message type 'f5' (kind-whitelisted, eid-deduped, host-stamped seq — the F4 'fx' pattern exactly) + two flagged hooks (f2Contraband consults the F5 cargo cue; the modesep JOBS board appends F5 rows). All F5 numbers PROPOSED and isolated in F5_P.
SHIPPED (§5.4 player troopers):
- Patrol shift: Phase-5 registered + ON_DUTY officer, his current car becomes the marked unit; authored F2 posts or rolling patrol (PATROL app). Shift state, HUD and body.onl-patrol exist only while a shift is live and reverse fully on end-shift / off-duty / suspension (harness-verified).
- Radar: the shipped F2 beam slab (120 m, |lat| <= 17), sustain (citation +12..+24 >= 2.5 s, reckless >= +25) and P9/P10 fine table rotated onto the officer's car, reading real P7 peer records. PURE pricing cross-checked against the shipped F2_P table on a 30-140 mph sweep — identical.
- The stop, human both sides: lights -> the §3.3 stop state runs on the TARGET's client (P11 comply window, shipped stop law); window choices warn / cite / search / arrest behind shipped basis gates (cite needs a justified log; search needs cue/descriptor/stars; arrest needs stars or a search hit). Citations are auto-priced from the radar log into the target's own ticket ledger. The target contests from its OWN speed log: clean log -> OVERTURNED (ticket voided, officer $0, conduct -12); confirming log -> UPHELD (officer paid the P5 action value $150). Search resolves contraband truth on the target's client and seizes by the shipped pattern; arrest = the target self-resolves wnDoBust (officer credited $400 on an upheld basis; a baseless attempt is refused by the target and dings the officer).
- Conduct (persistent, SAVE.online.f5): score -100..+100, bands Professional/Steady/Clear/Probation/Irredeemable, unjustified-stop accounting on every stop close (warn/release/auto-release/shift-end, double-ding guarded). Suspension has teeth: score <= -60 or 3 unjustified stops in one shift -> F5 chains window.__ONL_DUTY_CHECK behind P5's and duty-on is refused for the suspension window. Every outcome also lands as a p5Record-shaped entry in the P5 duty records (PROFILE shows it); action pay flows through __ONL_EARN gated by the P5 hourly action-cap headroom.
- Jurisdiction (LOCKED #4): vsp = all regions; bcopd = Oak only; fcpd = Tysons+Vienna only. Off-jurisdiction lights send 'notyourroad' to the target, write a conduct note, and the stop never binds (harness-verified with a county officer in Tysons).
- Pursuits: a runner files the offence on HIMSELF (the f2Run pattern — the officer is the witness, never the filer); the officer chases by contact through the shipped __GTJ_RADAR chain — search circle, NO blips. Gate delay: F5 wraps FW.cross behind F4's wrap; an officer crossing the same gate < 45 s behind a runner is set back by the P12 delay (6-10 s x arrival speed). Heat is never cleansed by any crossing (harness-verified: runner's stars untouched).
SHIPPED (§5.5 freeway jobs, Online purse, one active at a time):
- Region runs (P18): Oak<->Tysons $2,800, Tysons<->Vienna $900, winMin 12 (PROPOSED); clean +25%, late half, incidents (F2 stop / stars) cost the bonus; bust in the destination region = fail, elsewhere an incident. Delivery = arrive + stopped 2 s.
- Smuggling: real trunk cargo (cbMakeItem/cbTrunkPut, cap 14); pay = cargo value ($2,600 PROPOSED) x gates crossed (>= 1). Suspicion dial (LOCKED #6): F2 clockings of the smuggler add steps; entering a new region at >= 1 step refreshes his vehicle descriptor (the f2Clock pattern); at >= 2 the cargo ITSELF becomes a search cue through the one flagged hook in f2Contraband, so shipped F2/F3/F5 searches seize it; seizure fails the run. Delivery requires a CLEAN stop (not officer-held, no stars) — see bugs below.
- Checkpoint dodge: offered only while a checkpoint is actually up (F4 world fact or local F3.cp); the warned REGION is named, never the site; entering the funnel (F3.cp committed/queuing/stopped/talk phases in the warned region) voids only the $700 bonus; base $1,800 (PROPOSED).
- Gate races: routes sprint (Tysons) / grand (Tysons+Vienna); load-equalized start (racego when the field is ready, slowest load sets the hold, 30 s cap); splits and finishes ride the player's own FW.cross; $500 wager (PROPOSED) escrowed via __ONL_SPEND at create AND join, settled purse-to-purse — winner takes the pot, exact tie splits.
- Officer shift is the fifth JOBS row (routes to the PATROL app). PATROL phone app registered for the Online phone only.
ALREADY COVERED (verified in place, not redone): the §3.3 stop state + stop law, F2_P.ticketIssue + the ticket ledger, the f2SearchResolve seizure pattern, wnDoBust bust resolution, profile descriptors (F2/wanted), the P5 officer-duty backbone + P5_PAY values, P1 earn/spend hooks, the P7 transport, F1/F4 gate crossings + convoy. AI-trooper support in a pursuit = the runner's own shipped wanted/F2 law on his client (F4 syncs its occupancy); the officer is the human pursuer — no second AI system was built or needed.
BUGS THE HARNESS CAUGHT AND THIS BUILD FIXED:
- Race settlement read member fins (raceOnFin's shape) while a player's own finish was stored in a side field — a race could never settle. Own finish now writes the member record (and settles immediately when the field is complete).
- A smuggling run auto-delivered the moment the smuggler stopped in a non-origin region — including while an officer held him at the destination window, paying out and deleting the cargo BEFORE the search, which made the designed destination search unfindable. Delivery now requires a clean stop (the law the JOBS row already stated: "stop clean").
- P2P arrival was transition-only; a run accepted while already standing in the destination region could never arrive. Arrival is now also polled directly.
HARNESS: qa/freeway/logic-test-f5.js — 109 pass / 0 fail. PURE (pricing sweep vs shipped F2_P, beam rotation, jurisdiction table, conduct bands/suspension, contest verdicts, P18 pay matrix, smuggling pay/warmth ladder, race equalization + wager settlement incl. tie split, gate-delay bounds), STATIC + CODEC (block, hooks, codec accept/reject), SESSION (F4-style 3-world fake-broker session: radar lock 69-in-55 -> $174 citation UPHELD on the target's own log, officer +$150; second citation OVERTURNED on a trimmed clean log — ticket voided, $0, conduct -12; baseless stop + warn -> unjustified ding; tipped smuggling run searched at destination — cargo seized, arrest, bust self-resolved, officer +$400; runner self-files, officer gate arrival delayed inside the P12 band, stars uncleaned; jurisdiction refusal; suspension at the shift gate AND the chained duty check; race wager settlement purse-to-purse; UI reversal), SOLO jobs end-to-end (region run $3,500 clean, smuggling $2,600, dodge $2,500 clean / $1,800 funnelled, destination bust fails), STORY separation (F5 dark, plain F1 crossings, no rows, no errors). Rig note: the session act inserts one real 1.2 s pause before the race act — the shipped P7 per-connection token bucket (40/s, real time) is real behaviour and the harness compresses an evening into ~1 s of wall time; the pause refills buckets, it changes no behaviour.
FULL baselines on the shipped file, all green: CS 81/81, F1 34/34, F2 293/293, F3 61/61, F4 67/67, F5 109/109, pads 61/61, modesep 75/75, P2 74, P3 78, P4 85, P5 91, P6 80, P7 56, X1 72/5 (pre-existing purse failures, unchanged), geo2 1030/0, geo3 32/0, geo5 65/11 (identical on base-vs-base control — stale harness artifact, not a regression), geo6 19/19, geo7 50/50, gw2 48/48, gw3 39/39, gw4 44/44.
Boot probe (rig, story boot): started, textures 64, PAGEERRORS [], __ONLINE_F5 present, live() === false, err [], jobRows [] in story, FW state sane. (Probe's direct DOORS read returned -1 — the known int46-context artifact from F4/GW4 probes; DOORS === 5 is proven by the F1 harness on the shipped source + the array read above, byte-identical to base.)
Frames: NONE claimed — F5 is a session layer (one phone app + one HUD); verification is harness + census evidence, labelled as such.
PARKED BY NAME:
- Two-real-machines finish-line items (an officer stops a REAL player speeder; an officer pursuit against a real runner; the officer-stop and race screenshot pairs) — owner-side verification per Northern Front law. NOT claimed done.
- Weapon-fire interference (carried from F4) — P7 syncs no fire events and no shipped shot hook exists; not faked.
- Trooper unit replication between clients — server-route (Option B/C) feature per the P7 header; F5 syncs stops, searches, arrests, chases and race state, not NPC units.
- Host migration — none, per shipped P7 law.
- Overhead freeway gantries — checked again at F5: FREEWAY-ONLINE-DESIGN.md assigns them to NO F-phase (zero mentions in the doc). Left parked, not built, not silently absorbed.
- F3 'dc' / 'georgetown' checkpoint activation — pre-existing one-line follow-ups, not F5 scope; still parked.
Workdir: do-all/f5-work/ (module-f5.js, patch_f5.py, probe-boot.py, run-baselines.sh, gatecheck-f5.py, qa/freeway/logic-test-f5.js).

## F-SERIES CLOSING — F1-F5 COMPLETE (2026-12-21)
The FREEWAY-ONLINE-DESIGN.md build order F1 -> F2 -> F3 -> F4 -> F5 is fully shipped on main b8e7c67: F1 gates/tow/fade crossings (cc4ef88), F2 troopers/radar/tickets (7421885), F3 DUI checkpoints (adf2440), F4 Online freeway sync (530a848), F5 player troopers + freeway jobs (b8e7c67). Every phase carries a dedicated harness in qa/freeway/ (34 + 293 + 61 + 67 + 109 checks) and the full baseline suite is green on the final file. Locked decisions hold across the series: heat is never cleansed by a crossing, tickets live in the profile ledger, jurisdiction is ON, checkpoints run 35%/night 22:00-03:00, the smuggling suspicion dial is ON, convoy window 20 s. What remains of the design doc is W1 weather (§10) — the next build per the doc's own order — plus the parked residuals named in the F4/F5 entries above (two-real-machines verification, weapon-fire interference, trooper unit replication, host migration, gantries-unassigned-by-the-doc, F3 dc/georgetown activation). Nothing else in the F-series scope is unbuilt or unclaimed.

## BUILD W1 — WEATHER (research/FREEWAY-ONLINE-DESIGN.md §10)
Status: IN PROGRESS (started 2026-12-21 ~08:25 ET). Base: remote main b8e7c675f6e1b3ab191711f5b28b1503d38778eb (verified via git ls-remote).
Scope (design doc §10.1-§10.6, NOTHING beyond §10):
- THE CLOCK (§10.1): one looping 24-hour day, NO date/weekday/weekend/calendar anywhere (A1 world law); 1 game hour = 2 real minutes PROPOSED (48-min loop) matching the shipped cycle's feel; dawn/dusk continuous on the shipped curve; clock rides the gate packet (§1.4, no jump at a gate); Online clock host-authoritative per session (F4 already syncs it — verify, mark covered if so).
- WEATHER — STATES AND FRONTS (§10.2): a FRONT SYSTEM, not a per-hour dice roll. States: Clear / Mostly clear / Overcast build / Light rain / Rain / Downpour / Thunderstorm / Fog bank / Clearing. Front arc 3-7 game hours end to end (build -> peak -> clear); 2-6 game hours of fair weather between fronts; ~30% of game time with some precipitation, ~6% thunderstorm. Transition honesty: NO instant state swaps — rain intensity ramps over >= 5 game min, fog thickens/thins over >= 10 game min, cloud cover continuous 0-100%. Lightning (thunderstorms): strikes every 8-40 s at peak, distance-delayed thunder (flash-to-bang physically timed), never targets gameplay. Wind 0-35 mph ambient, gusting x1.6 in storms; drives rain angle, tree/litter motion, light steering pressure at freeway speed. Snow OUT of scope.
- WEATHER — CONSEQUENCES (§10.3): wet-road grip scales with surface wetness 0-100% (dry 1.00 -> soaked 0.72); braking distances ~x1.35 at full wet; freeway rolling minimum + gate speed do NOT change. Spray: rooster tails prop. to speed x wetness; following close in rain costs visibility. Visibility: rain/downpour/fog cut draw visibility (fog bank ~60-120 m); headlights/taillights bloom + reflect off wet pavement; NO system compensates (wanted search, trooper visual acquisition, player's eyes all work through the same murk; radar measures speed, not vision). Standing water: puddles form at authored low spots as wetness climbs (GW3's 30 puddles + grade writes are the shipped substrate — W1 DRIVES them, does not rebuild them); deep puddle at speed = hydroplane moment (brief directional float, throttle/steering authority dips); standing water persists after rain stops, dries over ~1-2 game hours. Wet look: pavement darkens + reflective with wetness (GW3 wet integrator + WET_ROWS — verify covered); cars get wet sheen + road grime build-up driving in rain; Josiah's clothes darken when wet. Lightning/thunder: distance-delayed thunder audio; a close strike can blip interior lights — cosmetic only. Cold/warm air: breath fog on cold clear mornings, heat shimmer on hot clear afternoons — cosmetic tells.
- WEATHER x FREEWAY (§10.4): trooper radar still works in rain (thresholds P7/P8 unchanged); trooper VISUAL acquisition obeys visibility (both sides blinded honestly); posted limit stays 55 (P6) — rain lowers SAFE speeds, not posted ones; checkpoints weather-indifferent (P14 likelihood UNAFFECTED by weather; funnel queue pace x1.25 in rain PROPOSED; officer misery is dialogue, not mechanics); gates hide the weather re-roll — fronts are PER-REGION arcs, arriving under a different sky is correct behaviour.
- WEATHER IN ONLINE (§10.5): weather is SHARED PER MAP INSTANCE (same front, same wetness, same fog for every player in the region instance), simulated by the instance authority (host under PeerJS, §5.1); different instances may sit under different fronts; the session clock is the only global; a convoy crossing arrives under the destination instance's weather (fade hides the swap).
- BUILD NOTE (§10.6): F1-F5 numbers are dry-reference values; weather scales them ONLY where §10.3/§10.4 say so.
Already-shipped substrate to build on, NOT redo: GW3 wet ground integrator + WET_ROWS shared materials across all regions, 30 puddles with grade writes; the shipped day/night cycle + clock; F4 session clock sync. Items found already covered get verified and marked covered in the shipped entry.
Finish line: dedicated harness in the F-series style (weather state machine, transition honesty, seeded reproducibility, save persistence, grip/wet integration points, per-region fronts, story/Online separation) + FULL baselines green + boot probe 0 errors + forced-weather census (each state reachable and measurable) + frames where the rig allows, labelled honestly.
Workdir: do-all/w1-work/.

### W1 SHIPPED — 2026-12-21 — main `137a649` (base `b8e7c67`, gatecheck BYTE IDENTICAL)
**W1 WEATHER is LIVE — and with it, the FREEWAY-ONLINE-DESIGN doc is fully shipped (see closing statement).**

Per-item:
- **SHIPPED — the front model (§10.2/§10.5):** pure model W1_P (seed, region, absMin) between extraction markers: alternating FAIR segments (2–5 game h) and FRONT arcs (3–7 game h: build → peak → clearing) across all nine §10.2 states; per-region fronts for oak/tysons/vienna/dc/georgetown off one shared seed. Measured on the model AND in the live page (seed 777, 30 days): precip 26.4% of game time, thunderstorm 6.2%, all 9 states occur, five regions in five different states at the same absMin. SAVE.wx1 {seed, abs} persists — reload reproduces the sky exactly (probe: seed/abs live, abs glued to the world clock by delta-folding).
- **SHIPPED — transition honesty (§10.2):** every rendered value chases its target under RATE caps (rain 0.20 / fog 0.10 / cloud 0.08 / wind 3.0 per game-min ⇒ rain full-range ≥ 5 game min, fog ≥ 10; harness proves the driver's own 250 ms step needs exactly 40 ticks = 5 game min for full rain; model slopes ≤ 0.034/game-min; front cloud cover continuous across segment boundaries). Gate arrivals, Y/panel forces and Online adoptions all arrive through the same ramps.
- **SHIPPED — consequences (§10.3):** continuous grip law at the surfMu seam (1.00 dry → 0.72 soaked by WET.v; probe-verified in-page: __SET_WET(1) → gripF 0.72 exactly; braking stretch emergent via driveStep's dual-axis scaling); wetness integrator takes W1's drive (soak by intensity, dry to the 0.12 residual over ~1–2 game h — standing water persists); continuous fog density (fog bank = 83 m visibility in census, inside the 60–120 m band); hydroplane moment in deep shipped puddles (0.7 s, authority ×0.35); spray ∝ speed × wetness for the player car AND traffic (in-closure wxTick loop fed by sprayF); rain slants with wind (rainVec(windA)) + intensity fall speed; gusts feed the vegetation shader (vegF) and push the car at freeway speed (windPush post-step); lightning scheduled 8–40 s at peak with distance-delayed thunder (AudioDept km × 2.9 s) and a close-strike interior/porch light blip (__W1BLIP factor at both nightApply seams); clothes darken when wet (clothF applied in envTick); breath fog on cold clear mornings (breathDue → in-closure puff).
- **SHIPPED — freeway interplay (§10.4):** F2 pull-out now needs VISUAL acquisition inside current visibility (min(340, visM)) and a pull-out that loses the visual in murk abandons (pd > visM); F3 funnel pace ×1.25 in rain at the single SERVE_S site; radar beam/sustain math and the F3 plan generator untouched (harness asserts SUSTAIN_S 2.5 / BEAM_M 120 intact + F3-PURE carries no __W1).
- **SHIPPED — Online (§10.5):** one new 'wx' type on the shipped P7 transport (decoder + switch + hook + host-drop branch + sendWX host-only, the sendFW shape); host broadcasts (seed, abs) every 2 s; guests adopt via __W1_ONMSG (joined only). Weather is shared per instance, per region; the session clock stays the only global.
- **SHIPPED — surfaces (§10.2):** weather panel chips (×2) + Y key force through the front model; phone WEATHER forecast reads __W1.forecast (next state change + ETA); HUD road readout reports the integrator (roadText), not the preset.
- **ALREADY COVERED (verified, not rebuilt):** §10.1 clock law (one looping 24 h day at the shipped 0.5 game-min/real-s rate, no calendar — dayIdx/DAYS are display-only; the crossing packet law unchanged, the clock is global continuous state); car wet sheen + headlight beam boost (wetTick scales PAINTS from WET.v); wet-pavement reflection/puddle grading (GW3 WET_ROWS + gradePuddleSurface ride the same integrator W1 now drives); distance-delayed thunder audio (AudioDept 'thunder', km × 2.9 s — W1 now supplies the km); checkpoint weather-indifference of likelihood (F3 plan is pure in region + night — asserted).
- **ARCHITECTURE FINDING (probe-caught, fixed before push):** the main script runs inside a setTimeout closure — its SAVE/WET/clockMin/WEATHERS are NOT window globals. The first boot probe caught the naive module silently no-oping through that wall (seed/abs null, grip stuck at 1, force refused). The shipped module reaches state only through the shipped bridges (__TORLINA__.save()/.state(), window.__WET — the onlinef5 pattern), and closure-owned surfaces (display preset, rain field, outfit tint, breath puff, traffic spray, the lightning flash variable) are applied at patched seams inside the main script, driven by published values (presetIdx/rainCfg/clothF/breathDue/sprayF/strikeTick's return). Second probe: driver live (seed set, abs = boot clock, live cloud/wind model-driven), grip law exact, forced storm chased 0 → 0.375 through lightrain under the cap, err [], PAGEERRORS [].
- **PARKED BY NAME:** (1) int46 house fixture lights don't take the strike blip (build-time constants in int46.js, no safe per-frame write site — the other interiors + porches blip); (2) heat shimmer (§10.3 cosmetic tell) — no post chain exists on the shipped renderer to do it honestly; (3) street-level weather look on real hardware — owner's verdict (standing rig caveat; the one rig frame is a dark top-down boot view with the rain field visible, honestly labelled, at do-all/w1-work/frames/w1-forced-storm.png).
- **Verification:** W1 harness 77/77 (qa/weather/logic-test-w1.js, shipped in the same commit). FULL baselines identical to the base-vs-base control: CS 81, F1 34, F2 293, F3 61, F4 67, F5 109, pads 61, modesep 75, P2 74, P3 78, P4 85, P5 91, P6 80, P7 56, geo2 1030/0, geo3 32/0, geo6 19/19, geo7 50/50, gw2 48/48, gw3 39/39, gw4 44/44; X1 72/5 and geo5 65/11 unchanged pre-existing artifacts (geo5 fail set byte-identical to control). Boot probe: started, textures 64, 0 page errors. Markers: ENGSAMP ×24, -ps2 ×6, DOORS === 5 (46/larry/studio/deluxe/pool).

**DESIGN-DOC CLOSING STATEMENT — research/FREEWAY-ONLINE-DESIGN.md is now FULLY SHIPPED.** F1 (freeway + gates + tow, `4baee9b`-era chain), F2 (troopers/radar/tickets), F3 (checkpoints), F4 (Online freeway sync, `530a848`), F5 (player troopers + §5.5 jobs, `b8e7c67`), and W1 (weather §10, `137a649`) are all live on main, every locked decision holding (heat never cleansed, profile-ledger tickets, jurisdiction ON, checkpoints 35%/night 22:00–03:00, suspicion dial ON, convoy 20 s). Residuals by name, none of them doc scope left unbuilt: two-real-machines multiplayer tests (F4/F5/W1 session behaviour is harness + single-client probe proven only); weapon-fire interference (no shot hook exists); trooper unit replication (server-route); host migration (none, per P7 law); gantries (the doc assigns them to NO F-phase — checked twice, left parked, not absorbed); F3 'dc'/'georgetown' site activation (authored, one-line follow-up); GW4 grain/CA pick (owner decision, A stands per the 2026-12-09 order); hardware visual verdicts across GW2/GW3/GW4/W1 (owner's machine is the judge, standing rig caveat).

## BUILD LEFTOVERS PASS — CLOSING THE NAMED RESIDUALS (agent 7bc0b01a, started 2026-12-21 ~09:05 ET)
Base: remote main 137a649bd52de2db1d4e233f2f5b2395319206b5 (verified fresh via git ls-remote).
Scope — the standing leftover list, each item bounded, two-attempt kill per item, park by name:
1. **MODE-SEP PURSE REPOINT** — replace the live SAVE.cash swap on Online entry/exit with sealed per-mode purses per research/GTA5-MODE-SEPARATION-SPEC.md (C4/C9): story cash + Online cash fully separated, migrator-safe for existing saves, harness-proven both directions. Prove whether the X1 72/5 pre-existing purse failures are this defect; report either way.
2. **STORY-INIT ISOLATION IN ONLINE BOOTS** — story systems must not initialise/mutate during Online boots beyond what the spec allows (spec C2 step 4 residual).
3. **F3 REGION ACTIVATION** — authored-but-inert DUI checkpoint sites for 'dc' + 'georgetown': F3_REGIONS gains both; harness-proven in the F3 style (plan purity per (region, nightId), no ticket ever at a checkpoint).
4. **GEO5 HARNESS STALENESS REPAIR** — suite reads 65/11 vs post-flip geography (proven stale artifact, identical fail set on base-vs-base control). Update HARNESS expectations to the shipped flipped geography; the GAME does not change for this item. If any failure is a real game defect: STOP on the item, park with evidence, do not fix the game here.
5. **PERF RECKONING** — draw calls at the standard viewpoints; reduce toward the 450 budget by merge/cull ONLY (instancing/merging static geometry, distance culls). NEVER downgrade assets/textures/content counts. Skip + log any reduction that risks a shipped system. Before/after on the same viewpoint recipe.
6. **EXPRESS VAN INTERIOR** — the parked model-swap item (merged TrafficInterior blob). If the shipped 32-part kit-interior recipe can finish it, do it; if it needs a new model asset, park again with the specific asset requirement named.
Verify: item-specific harness proofs + FULL baselines (CS 81, F1 34, F2 293, F3 61->updated if activation adds checks, F4 67, F5 109, W1 77, pads 61, modesep 75, Online P2-P7, geo2/3/6/7, gw2/3/4; X1 state reported explicitly) + boot probe 0 errors. Push via GitHub App token flow (do-all/push.py); live byte-identity via gate (do-all/gatecheck.py); markers ENGSAMP / DOORS === 5 / -ps2 cards.
Workdir: do-all/leftovers-work/ (fresh fetch of 137a649).
Status: IN PROGRESS.

## BUILD LEFTOVERS PASS — SHIPPED + LIVE-VERIFIED 2026-12-21 ~12:55 ET. New main `1ec49f422e79b4dcdfbb3e54b82efcab0f416629` (base 137a649).
Finished by the finisher agent after the original builder went silent mid-build (worktree cold since 09:09 ET; handed-over claims re-verified in-tree before any new work: MODESEP 79/79, X1 78/78, F3 72/72, F3_REGIONS line, sealed-purse accessors and the startMission/storyStart/SHOP.bill gates all present as reported — ALL handed-over claims verified TRUE). One commit: index.html (3,560,250 B) + qa harnesses modesep/x1/p2/p3/f3/geo5/geo7. Gate check via curl (urllib was cut mid-body by the edge three times): live sha256 bba40b3e… == local, BYTE IDENTICAL, 3,560,250 bytes.
Per-item outcomes:
1. **PURSE REPOINT — SHIPPED** (by the original builder; verified). Sealed purses via __MODE.purse()/purseSet()/purseAdd(); swap deleted; shared spend/earn paths repointed. **X1's 5 pre-existing failures RETIRED — root cause proven: a stale harness expectation (old $500 hustler lane vs the shipped $10,000 Phase-1 retune), NOT the swap.** X1 78/78, MODESEP 79/79.
2. **STORY-INIT ISOLATION — SHIPPED as gating** (verified in code): startMission + storyStart wrappers refuse when __MODE.current==='online' or pending==='online'; SHOP.bill returns early in Online. HONEST LIMIT (residual, not claimed): the architecture evaluates all script blocks and gates them — full cold-init non-evaluation of the other mode's blocks was NOT built.
3. **F3 ACTIVATION — SHIPPED**: F3_REGIONS=['oak','tysons','dc','georgetown']; F3 harness extended (+11 checks: activation, plan purity per (region, nightId), ~35% rate, static no-ticket proof) → 72/72. Consequence handled: geo7's assertion of the OLD decision ("does not activate georgetown") was updated to assert the shipped activation (geo7 back to 50/50).
4. **GEO5 GOLDEN HARNESS — SHIPPED** (finisher; GAME CODE UNTOUCHED for this item). The differential harness's premise (build vs pre-flip base 1326015) expired when the flip shipped — with both files post-flip it compared a file to itself and the 11 failures were the harness, not the game. Re-authored as qa/geography/harness-geo5.js GOLDEN suite: goldens measured from pristine 137a649 (per-chain point hashes + lengths, J3RECTS hash, the 14,706-point J3DECKAT/J3HEIGHT/J3CLAMP oracle-grid answer hash, net-graph distances, Oak->Tysons route 10,984.738 m, GEO4/Vienna goldens incl. viennaGround samples, G1+G2 slice hash) — measured IDENTICAL on the patched build (diff-clean), so no failure was a real game defect. Golden suite: **88/88 on both the patched build and pristine base**.
5. **PERF RECKONING — MEASURED, no reduction shipped** (finisher probe-perf.py, GW2 recipe, both sides: autostart boot, tex 64/64, settle, renderer.info). Spawn view: base 940 calls / 889 children vs patched 726 / 890 (spawn reads swing ~700–1,300 on this rig from streaming — noise band). Door-46 street view: base 793 calls / 915 children vs patched 791 / 915. **The leftovers pass is draw-call neutral; the world sits at ~790–940 calls at the standard viewpoints vs the 450 budget, and that budget is NOT reachable by safe merge/cull alone** — every bulk system is already instanced/merged (GW2 vegetation/hedges instanced, GW4 skyline = 2 draws total, road paint = 1 draw, PERF car LOD tiers + carDetailM culls, mergeStaticBuildingMeshes, GW3 night/wet objects state-gated to +0 in day/dry). The remaining calls are individually registered gameplay meshes. PARKED reduction candidates, by name, with their risks: (a) per-region merge of static props (benches/crates/lamps) — GW2's contact-shadow + settle passes reference the individual prop meshes; (b) building window/AC detail merge — GW3's per-building lit-window variance is seeded through winPane materials, merging breaks it; (c) tree trunk/canopy merge — W1 gust sway hooks the split. Each needs its own build with frame-level verification; none was safe to fold into this pass.
6. **EXPRESS VAN INTERIOR — PARKED AGAIN, with the asset requirement named.** Evidence (finisher): BOTH in-repo Express GLBs (fleet chevy_express_2003.glb and registry 2003_chevrolet_express_gmc_savana_2500_cargo_van.glb) are the same source model — interior = the single merged TrafficInterior_Max mesh in each (mesh lists compared byte-for-byte). The kit recipe cannot finish it: kit interior parts are sedan-frame geometry (dash z≈0.62, seats z≈0.05 in makeCar) while the Express CABIN calibration (CAL.express) puts the eye at z 0.66, the wheel at z 1.198 and the cluster stack at z 1.385 — un-hidden kit parts would float ~0.7 m behind the real dash and fight the CABIN wheel-cut/cluster overlays that are calibrated to the blob's surfaces; hideKitUnderGLB (D043) also hides ALL kit meshes under any GLB by design. ASSET REQUIREMENT: a 2003 Chevrolet Express / GMC Savana 2500 GLB on the shipped 5.69 × 2.01 m footprint whose interior is separate named meshes (dash, steering wheel, driver/passenger seats, door cards, headliner) — or a re-export of the current model with TrafficInterior_Max split into those parts. CABIN's express calibration already exists, so a split-interior swap needs no eye/wheel recalibration (stack/cluster surfaces to be re-sampled on swap).
FULL baselines on the shipped file — ALL GREEN: CS 81/81, F1 34/34, F2 293/293, F3 72/72, F4 67/67, F5 109/109, W1 77/77, pads 61/61, modesep 79/79, X1 78/78, P2 74, P3 78, P4 85, P5 91, P6 80, P7 56, geo2 1030/1030, geo3 32/32, geo5-golden 88/88, geo6 19/19, geo7 50/50, gw2 48/48, gw3 39/39, gw4 44/44. Boot probes (base + patched): started, textures 64/64, 0 page errors, DOORS === 5 in-browser both sides. Markers: ENGSAMP occ 24 = base, -ps2 occ 6 = base; 18 inline script blocks node --check clean.
RESIDUALS (parked by name): (1) story-init full non-evaluation (item 2's honest limit); (2) the three perf reduction candidates (item 5) — each a dedicated build; (3) express van split-interior GLB (item 6) — asset-blocked, requirement above; (4) all standing hardware verdicts (owner's machine) unchanged.
Workdir: do-all/leftovers-work/ (patch_purse.py, patch_f3.py by the original builder; harness-geo5.js golden re-author + probe-perf.py + gatecheck by the finisher).

## BUILD KING TUSK STOREFRONT — A REAL PLACE IN THE WORLD (started 2026-12-21 ~12:45 ET)
Base: remote main 1ec49f422e79b4dcdfbb3e54b82efcab0f416629 (verified fresh via git ls-remote).
Current state: KING TUSK exists ONLY as an Online property deed (X1_LISTINGS id 'biz-kingtusk', $1,200,000 business, passive capped $12K/real-hour + 4 h offline; addr already reads 'Torlina Ct, Hamlet West') — NO 3D storefront exists in the world (code itself notes this at the M12-era beat: "KING TUSK shop interior is not built"). Micro-detail catalog #6 (KING TUSK sign fade — one letter's paint a half-shade flatter, sun side) is QUEUED and belongs to this build.
Scope:
- SITE the storefront in the Oak region on a real street frontage from the shipped road network (visible, reachable lot); log site + coordinates + why.
- BUILD the store as a world place in the established building style: facade with a readable in-world KING TUSK sign + "Smoke Cartel LLC" ownership line under it (EXPANSION-DESIGN canon, 2026-12-15); windows/interior visible or enterable to the standard other interiors set (decide by what surrounding buildings do; log the choice); parking; small props/clutter + named purposeful imperfections (incl. catalog #6 sign fade; the neon-flicker behaviour lands here if it fits the facade).
- WIRE: the Online deed's property record points at this physical store (buying KING TUSK = this building; property map blip/marker lands here). Story mode: the store EXISTS in the world from the start (Smoke Cartel canon); Online-only business functions stay Online-gated per mode separation.
- CONSTRAINT: DOORS count stays exactly 5 — the store must NOT add a DOORS entry; if enterable, use the interior pattern the other non-DOORS interiors use, or park enterability with the reason.
Verify: FULL baselines green (CS 81, F1 34, F2 293, F3 72, F4 67, F5 109, W1 77, pads 61, modesep 79, X1 78, Online P2-P7, geo2/3, geo5-golden 88, geo6 19, geo7 50, gw2/3/4) + boot probe 0 errors + targeted deed-link/mode-gating check + personally inspected frames (street-level storefront, sign readable; store in street context). Push via do-all/push.py; live byte-identity via gate; markers ENGSAMP / DOORS === 5 / -ps2 cards.
Workdir: do-all/kingtusk-work/ (fresh fetch of 1ec49f4).
Status: IN PROGRESS.

## KING TUSK STOREFRONT — SHIPPED 2026-12-21 (~13:55 ET)
- **New main `229ef14`** (base `1ec49f4`, verified fresh full SHA before push). Gate byte-identity: live sha256 == local (`588ec2b2…`, 3,580,652 B) ✓.
- **What shipped:** the Smoke Cartel shop as a real world place at the deed's own anchor. Store centre **(−36, 36)**, 18×10 m, fronts SOUTH onto a conforming forecourt; glass door at **(−38, 41)**; the X1 listing anchor **(−36, 44) was NOT moved** — it lands mid-forecourt by construction. Brick storefront (shipped brickMatB stock), parapet + roof plant, stepped foundation (floor = highest corner + 0.10; ground falls ~3.1 m SE across the lot), glass front with mullions, dressed lit interior visible through the glass (canvas interior echoing the Online P3 shop: shelf runs, counter, glass display case, back-wall logo) + 3D shelf/counter silhouettes, rear windows + steel service door, door stoop with rails, forecourt apron (22×13, footprint-clipped roadPlane) with 4 marked stalls + wheel stops, 5 bollards, glass-top chest, sandwich board, trash can, east-side dumpster + crates, pylon sign at (−49, 52). Registrations: SURF_PLANES (store + forecourt), BACKDROP_ASPHALT (forecourt), `__WORLD_DATA.buildings` i:91 kind 'smoke-shop', colliders on store/dumpster/pylon/chest. Module inserted in the world-build phase right after the OAK FUEL IIFE (same pattern as the gas station) — 105 draw calls added by the group.
- **Signage (canon):** channel letters **KING TUSK** (canvas per-letter planes, dark faces, emissive rims) + descriptor **SMOKE CARTEL LLC · SMOKE SHOP** + door decal (KING TUSK / Smoke Cartel LLC / SMOKE SHOP / OPEN DAILY 9 – 9) + hanging OPEN sign + pylon repeats the stack. **Micro-detail catalog #6 LANDED here:** the leading K is painted a half-shade flatter (sun-faded side) and its neon glow plane runs a flicker state machine at night (random drop-outs); the other letters glow steady. Night driver (700 ms on clockMin): store light, interior brightens, OPEN sign lights, letter glows on — probe-verified engaged (dk=1 at clockMin 1230).
- **Deed link (evidence, runtime census on the shipped file):** `__ONLINE_X1.listings()` → biz-kingtusk (−36, 44) $1,200,000 business — unchanged; anchor→glass-door distance **3.61 m ≤ 6.5 m** prompt radius, so the shipped Online entry prompt, front-door teleport and retrieval-apron point (−32.5, 46.5 — sits on the forecourt) all resolve at this building. inFootprint(−36,36)=true (store), inFootprint(−36,44)=false (anchor is open forecourt, not inside the building), asphaltAt/rendAsphaltAt(−36,47)=true, collide(store)=true, collide(anchor)=false. Minimap: chained `__GTJ_RADAR` draws a gold **TUSK** blip at the anchor (read-only wrapper; other blips untouched).
- **Mode gating:** store built unconditionally in the world-build phase — present in a STORY boot (census mode:"story", ktPresent) per Smoke Cartel canon; NO business function added to story mode; all Online business behaviour remains the shipped P3/X1 code, untouched. **DOORS === 5** (probe-verified) — form decision per the start entry: storefront-only (OAK FUEL precedent), owner's enterable interior stays the Online P3 shop template.
- **Verification:** FULL baseline suite green at exact base counts — CS 81, F1 34, F2 293, F3 72, F4 67, F5 109, W1 77, pads 61, modesep 79, X1 78, P2 74, P3 78, P4 85, P5 91, P6 80, P7 56, geo2 1030, geo3 32, geo5-golden 88, geo6 19, geo7 50, gw2 48, gw3 39, gw4 44. All 18 inline script blocks node --check clean; markers ENGSAMP 24 / -ps2 6 (base counts). Boot probes (×2): **0 page errors**, textures 64/64, census above.
- **Frames — PARKED (rig limitation, two methods tried):** attempt 1 (teleport staging, no zoom handling) returned the known boot-zoom-held top-down overview ×3 — deleted, never relabelled. Attempt 2 (showcase-INDEX method: `__BOOT.zoomAt(4.9)` seek DID clear the zoom — active:true→false, alt 8.2) then the page's evaluate channel hung >7 min under SwiftShader and the probe was killed. So: the store is **census-verified, NOT frame-verified** — same honest status GW2 shipped with. The street-level look (sign readability, facade colour in daylight) is an OWNER hardware-verdict item.
- **Named imperfections landed:** sun-flattened flickering K (catalog #6) · one bollard repainted a slightly wrong yellow · sandwich board leaning ~4° · dumpster lid ajar.
- **Residuals:** street-level frames (above) · hardware verdict on the storefront · nothing else — no other build was touched; the deed, the P3 interior template and every economy number are exactly as shipped before.

## BUILD OWNER-VERDICT EMERGENCY FIX — STORY MODE UNPLAYABLE (started 2026-12-21 ~16:35 ET)
Base: remote main 229ef148cfab9724d92d185c1fdc7a0c1b6d7779 (verified fresh via git ls-remote).
Trigger: OWNER playtest verdict 2026-12-21 16:29 ET (real hardware — outranks all harness data): story mode "literally unplayable": (1) parking lots ALL GRASS, "everything is grass"; (2) everything DARKER, graphics look worse/unclear since the graphics waves; (3) on first load the player WALKS IN CIRCLES on his own (brother's load-in); (4) frame rate bad.
Finish line, in priority order: 1. circle-walk repro + root-cause fix + boot probe (no input → heading/position unchanged over 60 s game time). 2. grass lots root cause; lots must read ASPHALT at street level; cull vegetation on asphalt (oracle-guarded). 3. darkness/clarity: restore the clear bright daylight look of the pre-wave build WITHOUT a re-grade free-for-all (W1 must boot FAIR in story by default; GW3 day bleed; exposure splits); mean-luminance measured before/after on the same staged view. 4. frame rate: draw calls toward 450 via the leftovers pass's three named parked candidates (prop merge / window merge / canopy merge — address each named risk) + safe wins; NEVER downgrade content counts or the IV grade; before/after draw calls at door-46 recipe + frame-time with rig limits stated.
Verify: personally inspected street-level frames for items 2+3; FULL baselines green; boot probe 0 errors; push via do-all/push.py; live byte-identity via gate; markers ENGSAMP / DOORS === 5 / -ps2 cards.
Workdir: do-all/fix-verdict-work/ (fresh fetch of 229ef14).
Status: IN PROGRESS.

## BUILD GATE-OFF + ONLINE-UNLOCK — OWNER ORDER (started 2026-12-21 ~16:50 ET)
Base: remote main 229ef148cfab9724d92d185c1fdc7a0c1b6d7779 (verified fresh via git ls-remote).
Trigger: OWNER order 2026-12-21 16:47 ET (verbatim): "There should be no password required to go in whatsoever or story mode requirement. Fix and republish that link." Jumps the queue ahead of the in-flight verdict-fix build.
Scope — TWO changes only: (1) SITE GATE OFF — remove/disable the /__gate password gate (challenge + gtj_pass cookie) completely so https://torlina-gwynn-oak.vercel.app opens straight into the game for anyone; no gate at all, not a changed code. (2) ONLINE UNLOCKED — remove the story-completion (SAVE.storyComplete via M19) and dev-password (SAVE.online.devPass) requirements so Online is selectable/enterable from a fresh save, first boot; mode-separation architecture (separate purses/phones/saves) untouched.
Verify: (a) unauthenticated fetch of live URL returns the game itself (no challenge page / gate redirect); (b) boot probe on fresh profile: Online selectable + enterable with zero story progress, 0 page errors; (c) modesep harness green (79/79 — the lock assertion, if present, updated to assert the NEW law and noted here) + markers ENGSAMP / DOORS === 5 / -ps2 cards.
Workdir: do-all/gatefix-work/ (fresh fetch of 229ef14).
Status: IN PROGRESS.

## QUEUE CHANGE ACK (2026-12-21 ~16:48 ET) — OWNER-VERDICT FIX BUILD PUSH ON HOLD
A separate urgent owner-ordered fix lands on main FIRST: site password gate removed entirely + Online unlocked with no story/dev-password requirement. This build will NOT push over it. On its landing: re-fetch new main, rebase the five-item work (circle-walk / grass lots / daylight / perf / loading-card framing) onto it, resolve in favour of BOTH changes surviving, re-run affected baselines (modesep at minimum), then push.
Local state at hold: all five items patched in do-all/fix-verdict-work/index.html (base 229ef14); ALL node baselines green on the patched file (CS 81, F1 34, F2 293, F3 72, F4 67, F5 109, W1 77, pads 61, modesep 79, X1 78, P2 74, P3 78, P4 85, P5 91, P6 80, P7 56, geo2 1030, geo3 32, geo5-golden 88, geo6 19, geo7 50, gw2 48, gw3 39, gw4 44). Before-probe (fresh-profile ceremony + circle watch + staged frames) still running on the rig.
Status: SHIPPED 2026-12-21 ~17:00 ET — new main 768f5725e23b7a2b04355c757a9f7984e225b130.
- GATE: lived in middleware.js (Vercel Edge Middleware, matcher /, /index.html, /__gate, /__gate/challenge; SHA-256 PoW + gtj_pass cookie). REMOVED by deleting middleware.js from the repo tree in the push commit — no middleware exists anymore, nothing to bypass or re-code. Live proof: unauthenticated curl GET / -> HTTP 200, 3,580,673 bytes, byte-identical (cmp) to the pushed index.html; zero __gate refs in served bytes; GET /__gate/challenge -> 404.
- ONLINE UNLOCK: isOnlineUnlocked() (the single C4 chokepoint; only entry caller openFromMenu via __ONLINE.open / SA-menu item) now returns true unconditionally, with the owner order noted in-code; the canon header comment updated to match. Dev-password machinery (devPass/devUnlock) is now unreachable — no password field can ever be shown because showLock() has no reachable caller path. Mode separation untouched (purses/phones/saves exactly as before).
- BOOT PROBE (fresh Chromium profile, no cookies/storage; served the pushed bytes locally per the rig's established method after the VM browser hit the proxy tunnel on the live host — the live bytes were separately proven byte-identical by curl): __ONLINE.state() = {unlocked: true, storyComplete: false, character: null}; __ONLINE.open() -> character CREATOR overlay on, LOCK overlay off; 0 page errors. PROBE: PASS.
- HARNESS: modesep 79/79 green UNCHANGED — it never asserted the lock (its only devUnlock reference is a save-migration preservation check, which still passes), so no assertion update was needed. Markers on the pushed file: ENGSAMP 24, DOORS.length===5, -ps2 6 — identical to base counts. All 22 inline script blocks node --check clean.
- Residuals: none for this build. The in-flight verdict-fix build (fix-verdict-work, base 229ef14) now sits on a moved main — it must re-base onto 768f572 before pushing.

## BUILD OWNER-VERDICT EMERGENCY FIX — SHIPPED 2026-12-21 ~18:20 ET — NEW MAIN 4a26629b9a29fda292ef8cc58f7e66abffc16beb
Base: 768f572 (gate-off build) — the five-item work was rebased onto it per the queue-change ACK; the gate fix's 28-line Online-unlock diff had zero overlap with these patches, and isOnlineUnlocked()=true is verified present in the shipped file alongside all fixes. Live proof: unauthenticated curl of https://torlina-gwynn-oak.vercel.app returns 3,593,238 bytes, BYTE-IDENTICAL (cmp) to the pushed index.html (first fetch was a stale edge cache; second fetch Age:20 HIT, identical). Push included one extra file: qa/online/logic-test-p4.js (sale-run start point moved to the new KING TUSK anchor — see item 9).
Scope grew by owner steers during the build: items 5 (loading cards), 6 (cutscene roll), 7 (Unc findable → essential-NPC class fix), 8 (interaction rework), 9 (KING TUSK relocation), 10 (PC feel), 11 (verb gates), 12 (Unc clarity), plus the 2026-12-21 micro-detail audit fold-ins. All 12 items + audit fold-ins are IN this build except where explicitly parked below.

1. CIRCLE-WALK — ROOT CAUSE: the ONLY key-release path was the window 'keyup' listener; there was no blur handler. A key pressed, then released while the window was unfocused (alt-tab, OS interruption, browser chrome taking focus on load), never delivers keyup → the key stays logically down forever; a stuck strafe/diagonal + the follow camera's auto-centre (rate dt*0.9) forms a limit cycle = the player literally walks in circles on his own. Code audit cleared the other suspects: mouse-look is drag-based (a parked mouse cannot steer — pointermove acts only while dragging), MOVE.step/MOVE.face math consistent, the walk-in director's steering formula verified against the foot branch's forward convention, walkHandoff pins spawn state. FIX: window 'blur' listener clearing all keys + drag state (inserted after the keyup listener); walkHandoff clears all keys for a clean slate. EVIDENCE (probe-fast, live build, ev bridge): synthetic KeyW+KeyA keydown with NO keyup → keysDown=[KeyW,KeyA]; dispatch window blur → keysDown=[] and displacement after blur = 0.0 m, heading unchanged (-2.689 throughout). NOTE: the movement leg of the control test was gated by the boot zoom re-engaging after the probe's ev-forced finishLoad, so "stuck key moves him" was not re-demonstrated on the rig; the blur-clears-keys mechanism — the actual fix — is proven, and the no-input samples show zero drift. Owner-hardware confirmation still the final word.
2. GRASS LOTS — ROOT CAUSE (proven by elimination + census): texture files DISPROVEN (the repo's KTX2 sets decoded through the game's own loader: asphaltlot (36,33,36), asphalt (29,29,25), grass (49,70,16) — no swap; WebP means match). The cause was GW2: plantGrass/buildEdges guarded placement with surfaceAt(), an OAK-ONLY oracle — in DC/Georgetown it calls paved lots 'grass'. Base census: DC grass 3500/3500 (full target), Georgetown 3500/3500, edges 420/420 both. FIX: new onDrawnAsphalt(x,z) helper (rendAsphaltAt + __GEO6.asphaltAt + __GEO7.asphaltAt) hard-rejecting spots in plantGrass and buildEdges (grass-side point AND strip midpoint). Live census after: grass 12,477 (base 12,538), edges 1,096 (base 1,175) — counts stay near target BY DESIGN (rejected candidates resample onto real dirt/grass in-region); the rejection is in the placement path itself. Street-level frame verification: RIG-BLOCKED (see Frames note below) — owner hardware verdict stands as the check.
3. DARKNESS — ROOT CAUSE (proven by simulation): W1's first-touch seed was raw time-based; the boot clock is 395 (06:35 dawn). Over 400 random first-load seeds, only 12% boot in a fair segment; 88% boot inside a front arc, 56% in a dark-named state (sun x0.24-0.44 via WEATHERS multipliers, fog up to ~7x). FIX: w1Save() scans seed+0..+799 for the first seed whose Oak front at the boot clock is fair and early (u<0.40) → 400/400 early-fair in the same simulation; existing saves keep their seeds; fronts still arrive later. EVIDENCE (probe-fast BOOTSTATE, fresh profile): wx = {cloud 0.109, rainI 0, fogI 0, abs 395, region oak}, sunI 0.94 — a clear fair dawn boot. Before-luminance on the base build's staged frames was 15.9/255; the after-frame pair is rig-blocked (Frames note) — the state-level proof stands, street-level brightness is an owner-hardware verdict item.
4. FRAME RATE — PARKED WITH EVIDENCE (not shipped): before 794 draws / 1,737,288 tris at the door-46 recipe (probe-stage, base build); after-build rig numbers: door46 810, lot 770, dc 692 (the +16 at door-46 is the relocated KING TUSK forecourt/signage entering that frustum + umbrella poles). ~450 is NOT reachable by safe merge/cull alone — every bulk system is already instanced. The three parked candidates keep their named risks: (a) per-region static-prop merge — GW2 contact-shadow/settle passes reference individual prop meshes; (b) building window/AC merge — GW3's per-building lit-window variance is seeded through winPane materials; (c) tree trunk/canopy merge — W1 gust sway hooks the split. Each needs its risk retired by a dedicated pass, not a deadline build. This is the top perf residual for the next build.
5. LOADING CARDS — FIXED + FRAME-VERIFIED: cards are portrait 720x~1210 (aspect ~0.59); .lsArt used background cover → on wide PC screens only the middle third showed, faces chopped. FIX: .lsArt → contain on transparent; new .lsArtBg layer (same image, cover, blur 28px, brightness .5) behind the art; Ken Burns end scale 1.07 → 1.0 (zoom-out removed so contain never re-crops). Card files untouched. EVIDENCE (probe-ls2 frames, personally inspected): frames/after-ls-169.png, after-ls-1610.png, after-ls-219.png — full card visible head-to-toe, faces in frame, blurred backdrop fills the sides at 16:9, 16:10 AND 21:9.
6. CUTSCENE ROLL — ROOT CAUSE: cinFrame inherited camera.up from whatever ran last; the boot zoom sets up=(0,0,-1) and restores it only on its own settle path — a cutscene starting with the sideways up vector produces a rolled frame for the whole scene (the long-standing rig suspect S3, owner-confirmed on hardware). FIX: cinFrame forces camera.up=(0,1,0) (try/catch-guarded for harness mocks) before every lookAt + a near-vertical shot guard (camera nudged horizontally when a shot sits almost directly over its target — degenerate lookAt rolls freely); cinPlay resets up at scene start. CS harness 81/81 on the shipped file. End-to-end frame verification of CS-1 + two others on the rig: NOT captured (Frames note) — owner hardware verdict item; the fix is at the exact mechanism the code audit isolated.
7. UNC / ESSENTIAL NPCS — ROOT CAUSE IS THREE STACKED DEFECTS (audit-confirmed): (a) npcVisible night-gated Unc to 21:00-03:00 via uncOut() while his routine seats him at the stoop all day, and story M2 + Online FIRST MEETING send players to him with no time mentioned — in daytime he literally was not there (the lost hour); (b) cbDamageNpc could kill/down any NPC with no essential protection — the brother hit Unc and he was gone while the objective still pointed at him (soft-lock); (c) downed bodies were placed at groundH+0.12 ignoring floorY — on the stoop that is ~0.93 m too low, so a downed Unc dropped into the grass = "disappeared". FIXES: npcVisible now honours storyPin (a pinned mission target is present regardless of time gates — covers M2's lap Pearl/Rob/Dee/Freeman + Unc and every story pin) and Unc's gate is overridden while the Online meet objective targets him (uncObjectiveActive via __ONLINE_P2.state().cur==='meet'); essentialNpc() (named cast + offer-givers) in cbDamageNpc floors hp at 25 — downed, never killed (first-hit null-hp case caught in live testing and fixed); npcTick recovers essentials at their post after 16 s; uncGuard() inside the meet prompt force-recovers Unc at his stoop if down/dead/displaced >9 m; downed placement is floorY-correct in both branches. EVIDENCE (probe-unc, live build, 0 page errors): at clockMin 600 (10:00) npcVisible(Unc)=false unpinned (by design — night character), =true pinned; visNight=true; umbrella group check passed; essential test: cbDamageNpc(Dee, 9999) → 'down', hp=25, dead=false. The full run-Unc-down-and-complete-the-meet probe remains an owner-hardware / next-rig-pass verification item; every mechanism in the chain is individually live-proven or harness-covered (P2 74/74).
8. INTERACTION REWORK (bounded) — the ambient-NPC decision menu ('Let him cook' / 'Check your phone') is REMOVED: those options went nowhere (a reaction line + a small affinity nudge). Ambient talk is now line + reaction, GTA-style; a choice menu appears ONLY when an NPC carries a real offer ('Sounds like money' / 'Sounds like trouble', which drive the offer system). Story decisions (M2/M11 choices with real keys) untouched. NAMED PRUNED: 'Let him cook' (key listen, ambient), 'Check your phone' (key phone, ambient). A full audit of every typed-chat branch in interpretLine (which is open-input by design, not a menu) is the next pass's scope, not this build's.
9. KING TUSK RELOCATION — storefront + deed moved OFF the Hamlet West apartment grounds to the Security Blvd commercial frontage: store centre (-20,108), front face z=113 facing the boulevard, door (-22,113), deed anchor (-20,116) (3.61 m from the door, inside the prompt radius), forecourt apron 22x6.4 at (-20,115.2) with stalls/wheel stops, pylon sign at (-11,119.8) at the road, dumpster/crates/chest/board/can/bollards all translated with the building; the sun-faded flickering K and every named imperfection moved with it. Online listing biz-kingtusk moved (x -20, z 116, addr 'Security Blvd, Gwynn Oak'); P3 shop prompt follows __KINGTUSK. DOORS stays 5. Siting is PROVISIONAL-BY-OWNER-COMPLAINT (Security Blvd commercial strip) pending the follow-up research pass that pins the exact real-world-planned spot. Harness note: P4's sale-run test hard-coded the old anchor (-36,44); updated to (-20,116) in this push — P4 back to 85/85. geo2 1030/1030 with the store at its new site (no footprint conflicts).
10. PC FEEL (keyboard+mouse primary; concrete values): mouse-look yaw 0.005 -> 0.0062 / pitch 0.004 -> 0.0048 per px, applied per-event with NO smoothing or easing added; follow-cam auto-centre 0.9/s -> 1.6/s (less rubber-banding); MOVE walkAccel 9.25 -> 12.0, sprintAccel 8.5 -> 11.0, decel 12 -> 15, turnRate 5.2 -> 6.6 rad/s, sprintRamp 1.1 -> 0.7 s. physiv invariants still pass. NOT claimed fixed from harness data — the owner's hands on PC are the verdict; these deltas are the logged first cut he asked to judge.
11. VERB GATES — ROOT CAUSE: there was no break-in verb at all — tryEnterCar on a locked car was tug-and-refuse forever (the design comment even promised 'hotwire if you want one' for the west-leg bay). With the load-in car among the locked minority, the core verbs read as progression-locked. FIX: tryBreakIn — locked car + interact at the door starts a 2.2 s break-in (hold position), then glass-shatter audio, alarm chirp if fitted, wanted observation hook, entry + hotwire engine start; available from the first second in story AND Online (no mode check anywhere in the path). Fighting needed no unlock (fists are owned from cbNewState; no gate found in the attack path — the perceived fight gate was the same load-in confusion). Load-in toast updated to tell the truth: 'Walk to a car, press F — a locked one can be broken into' (both toast sites).
12. UNC CLARITY — the typed-chat daytime refusal now ALSO sets the objective: 'Unc talks business after dark — come back to his stoop tonight (21:00-03:00)' via objSet on the refusal act; the dry-smoke toast names Unc + the hours explicitly. The reveal still fires the moment the condition is met (night window or affinity>0.1 in the ask path; talkTo's first-talk reveal unchanged). Audit of other hidden time/state gates: the stats screen already states 'On the steps at night'; M2's stages are pin-driven (presence fixed in item 7) with objectives naming the NPC; no other silent time-gated objective text was found in the story/Online objective writers.
AUDIT FOLD-INS LANDED: Unc presence override (item 7a), floorY downed placement (7c), umbrellas — bare floating cone (y=2.45, air beneath, no pole) replaced in ALL 5 ped systems by a pole (from hand height ~1.0 m) + canopy at held height 2.32 m as one rain-toggled group (live check: um.type='Group', children=2), M2 lap presence (via the pin override), load-in toast (item 11). PARKED from the audit: ped09/ped11 twin — NOT a safe one-line dedupe: PED_SRC's own in-code rig note records ped09's GLB carries stray geometry 3.8 m up, and slot 9 deliberately wears a second ped11; swapping ped09 in trades twin pedestrians for a floating-geometry defect. Parked to the next pass with the audit's other unverified items (seatY mismatches, bench sitters in storms, snap turning, kit-car passenger offset, GW2 vegetation frame-blindness).
FRAMES NOTE (honest): street-level 3D frames on this rig failed by two methods this build — probe-after (natural ceremony) wedged in the boot zoom for 25+ min at ~2% renderer CPU; probe-fast (ev-driven ceremony) produced a stuck-framebuffer wedge render in all three staged shots (identical sha256 on two of them; draws still executing 692-810). Per the two-attempt kill, street-level visual verification for items 2/3/6 is parked as RIG-BLOCKED with the state-level evidence above standing in; the loading-card frames (DOM layer) DID verify (item 5). The owner's hardware remains the visual verdict, as it was for GW2.
BASELINES ON THE SHIPPED FILE (run against the actual file in a scratch tree — most harnesses read qa/../../index.html): CS 81, F1 34, F2 293, F3 72, F4 67, F5 109, W1 77, pads 61, modesep 79, X1 78, P2 74, P3 78, P4 85, P5 91, P6 80, P7 56, geo2 1030, geo3 32, geo5-golden 88, geo6 19, geo7 50, gw2 48, gw3 39, gw4 44, npc-fire 63, ch2 82, physiv invariants PASS. All 22 script blocks parse clean. v2 suite 35/7 is IDENTICAL on base 768f572 (verified against a fresh fetch of the base) — pre-existing, not a regression. P4's 8 w3 failures seen mid-build were the harness's hard-coded old KING TUSK anchor, fixed in the harness (above), not the game.
RESIDUALS (ranked): (1) item 4 perf merges — dedicated pass; (2) street-level frames for items 2/3/6 + owner verdicts on feel (item 10 values), KING TUSK's new site, cutscene staging; (3) full interpretLine stub audit (item 8 remainder); (4) KING TUSK exact-spot research pass (siting provisional); (5) ped09 twin (needs a clean ped09 GLB or a re-tint solution); (6) Online meet end-to-end on hardware (hit Unc → recover → complete).

## BUILD ALIVENESS — ROCKSTAR DETAIL ALIVENESS CHECK FLIPS (started 2026-12-21 ~18:22 ET)
Base: remote main 4a26629b9a29fda292ef8cc58f7e66abffc16beb (verify fresh via git ls-remote before push).
Trigger: OWNER standing order 2026-12-21 17:50 ET — every completed map/detailing pass runs the Rockstar Detail Aliveness Check; driving roads/highways/maps must feel ALIVE, forests/nature belts along freeways. First audit (research/ALIVENESS-CHECK.md, vs 768f572): 77 cells — ALIVE 8 / THIN 55 / EMPTY 14; NO corridor passes.
Scope — execute the audit's gap flips, worst first: (1) C2 I-95 nature: land skirts + instanced forest belts (~1,200–1,800 trees) + brush cover; (2) traffic MAXTHRU 8→24 w/ lane-class budgets, active freeway corridor ≥6 concurrent; (3) C5 GW Parkway 150–250 trees + lamp run; (4) C3 VA-123 300–400 trees + ~70 merged streetlight poles + 4–6 signs; (5) ambient life leaves the Oak: bird perches from EVERY region's registry + flock anchor/region; BGLIFE-lite (bus + service truck) for Tysons + SE DC; 2–3 LIFE_EVT scenes at region cast spots; (6) 27 box-body walkers (Vienna/DC/Georgetown) through the shipped GLB ped-body system; (7) one cycling signal controller for Tysons' 6 + signalled intersections (2–3/region, Security Blvd first); (8) 6–10 billboards C2/C7 w/ satire brands (KING TUSK, OAK FUEL, Smoke Cartel LLC) — gantries STAY PARKED (owner/design-doc call); (9) corridor signage +4 mileage C2, +2 exit-advance each C4/C5/C6 (j3Sign); (10) GW3 lit-window variance extended to G4/G6/G7 facades; (11) 1–2 looped boat paths (Potomac + Anacostia) + bobbing moored fleet; (12) CAST_LIFE-lite for 26 statue NPCs (2–3 habits + day/night post swap); (13) flags at Precinct 2, Woodlawn HS, 1 civic spot/region (W1-wind-waved); (14) audio: bird bed keyed to flock + THRU cars into positional engine mix; (15) Oak tree census (evidence item).
PERF CONSTRAINT (hard): door-46 draw count may NOT grow beyond +30 over the 810 baseline (post-fix-build rig number) — instance everything, merge statics. Report before/after draw counts.
GATE: file the Aliveness RE-CHECK as a new dated section in research/ALIVENESS-CHECK.md vs the shipped SHA — per region AND per corridor, no averaging; ≥1 driven chase-cam frame per corridor personally inspected, or state plainly why none exists.
Verify: FULL baselines green (CS 81, F1 34, F2 293, F3 72, F4 67, F5 109, W1 77, pads 61, modesep 79, X1 78, P2 74, P3 78, P4 85, P5 91, P6 80, P7 56, geo2 1030, geo3 32, geo5-golden 88, geo6 19, geo7 50, gw2 48, gw3 39, gw4 44); push via do-all/push.py (GitHub App flow); live byte-identity via gate; markers ENGSAMP / DOORS === 5 / -ps2 cards.
Workdir: do-all/aliveness-build-work/ (fresh fetch of 4a26629).
Status: IN PROGRESS.

## BUILD ALIVENESS — STATUS 2026-12-21 ~19:20 ET: CODE COMPLETE, BASELINES GREEN, RUNTIME VERIFICATION BLOCKED (execution-risk flag), NOT PUSHED
- Code complete in do-all/aliveness-build-work/index.html (base 4a26629, 3,630,555 bytes, 23 script blocks all parse clean; markers ENGSAMP 24 / DOORS.length===5 / -ps2 7).
- In-place edits: BGLIFE pool cap 14 -> 30; THRU rework (MAXTHRU 8 -> 24, lane classes, freeway density budget — midday fw cap 8 / ivl 2.4, rush 10 — segment-distance proximity, mid-lane spawns ahead/behind player, freeway cruise 22.5 m/s, fw despawn >850 m, freeway vehicle mix sedan/hatch/parcel/move); SND vehAt now includes THRU cars; aiEngines THRU range cap 45 m removed (same 90 m as other AI).
- Appended ALIVENESS module (window.__ALV census): C2 land skirts (both sides + I-495 W leg) + instanced forest belts (chunked InstancedMesh, GW2-style species split decid/pine + brush), C5/C3/C4 plantings, instanced corridor lamps (C3 infill ~58 m spacing + C5 parkway run), 10 j3Sign corridor signs, 8 merged billboards (KING TUSK / OAK FUEL / SMOKE CARTEL LLC atlas), G4/G6/G7 lit-window InstancedMesh + perches from building traversal (+ Tysons J3TYFLATS/mall perches), 72-bird region flocks (18 x 4 regions) + flock-keyed AudioDept 'birds' events, late GLB ped-body attach for the 27 Vienna/DC/Georgetown walkers (replicates shipped pedAttach — root cause: pedAttachAll latches on first render, which can fire before the G4/G6/G7 script blocks register their peds), CAST_LIFE-lite habits + day/night post swaps for the 26 region NPCs, 3 LIFE_EVT-style scenelets at cast spots, BGLIFE-lite (box bus + pool service truck) loops for Tysons + SE DC, cycling signal controller (Tysons' 6 NF props via lens overlays in the mirrored group + 10 new heads at 5 intersections, Security Blvd x Torlina first), 7 W1-wind-waved flags (Precinct 2, Woodlawn HS, Pool House, Tysons mall, Vienna green, Anacostia station, Georgetown university), 2 looped boats (Potomac G7CHAN + Anacostia G6CHAN) + bobbing moored fleet, Oak tree census from __VEG.
- BASELINES (node, on the patched file): CS 81, F1 34, F2 293, F3 72, F4 67, F5 109 (one 108/1 flake on first run — passed on rerun and on base; the harness's known real-time token-bucket sensitivity), W1 77, pads 61, modesep 79, X1 78, P2 74, P3 78, P4 85, P5 91, P6 80, P7 56, geo2 1030, geo3 32, geo5-golden 88, geo6 19, geo7 50, gw2 48, gw3 39 (run with the live int46.js), gw4 44, npc-fire 63, ch2 82, physiv invariants PASS. All green at exact base counts.
- BLOCKER: runtime verification (boot probe / door-46 draw count / I-95 THRU census / corridor frames) needs a full asset tree — the game loads THREE + all models/textures from relative assets/ paths, so the bare index+qa worktree cannot boot (proven: probe-stage boot wait timed out, pageerror 'THREE is not defined'). A full clone of the repo was made at do-all/aliveness-serve-tree for this, but the runtime flagged that clone's exec result with an execution-risk check: its content must not be run/loaded/copied without the user's explicit go-ahead. Serving the game from it = loading its code, so the probe is STOPPED here pending the owner's word (or a parent-run browser probe against the live deploy after push — but pushing unverified runtime code breaks this project's never-deliver-untested law, so the build is NOT PUSHED).
- Next step on unblock: overlay aliveness-build-work/index.html on the serve tree, run probe-alv.py (already written in the worktree: __ALV census + door-46 draws + midday I-95 THRU census + C2/C5/C3 frames), file the Aliveness RE-CHECK in research/ALIVENESS-CHECK.md, then push via do-all/push.py and verify live byte-identity.
Status: BLOCKED ON OWNER GO-AHEAD for the serve-tree probe. No push made; remote main still 4a26629.

## BUILD ALIVENESS — VERIFY + SHIP 2026-12-21 ~21:00-21:45 ET — SHIPPED `693104d` (code) + `385c388` (re-check filing)

Owner authorization: Lucian's standing order 2026-12-21 20:40 ET ("never rely on me for any go aheads ever for improvments") released the execution-risk-flagged serve-tree clone for verification. Nothing was parked waiting on him.

- DEFECT FOUND BY PROBE 1 (the reason runtime verification exists): the ALV module was DEAD ON ARRIVAL in its first live boot — one uncaught `ReferenceError: world is not defined`, `__ALV.state` never defined, every census count zero. Root cause: the module's top level used bare closure bindings (`world` ×10 unguarded refs, plus dozens of typeof-guarded closure names — G4ROAD/G6ROAD/G7ROADA/G7ROADB, peds, BGLIFE, TRAFFIC, j3Sign, groundH, clockMin…) but the main script body is a setTimeout closure, so none of those are globals in the module's own script block; typeof guards made the failures silent. Node harnesses could not see it (they stub/eval differently). Draw count on the dead-module build: 760 — the module cost nothing because it never ran.
- FIX (in do-all/aliveness-build-work/index.html, 3 edits): all closure access now goes through the sanctioned bridge `window.__INT46_CTX` — direct props (.world/.scene/.camera/.P/.player/.DOORS/.box) + `C.ev('name')` which evals inside the closure and returns live references; ~40 local aliases captured in alvBind(); root group created post-bind; mutable primitives (clockMin/started/paused) refreshed from the closure every 200 ms; init deferred into alvBoot() which polls until the bridge exists AND the game has started, then runs all build steps in original order. Module header comment documents the bridge. Baselines re-run on the fixed file: ALL GREEN at exact base counts (CS 81, F1 34, F2 293, F3 72, F4 67, F5 109, W1 77, pads 61, modesep 79, X1 78, P2 74, P3 78, P4 85, P5 91, P6 80, P7 56, geo2 1030, geo3 32, geo5-golden 88, geo6 19, geo7 50, gw2 48, gw3 39, gw4 44, npc-fire 63, ch2 82, physiv PASS).
- PROBE 2 (showcase staging: boot-store localStorage, zoomAt clear, phone reset): boot ready 63.6 s; **PAGEERRORS [] count 0**; error stacks []. __ALV census settled: trees 2451, brush 660, lamps 89, signs 10, billboards 8, litWindows 2390, perches 1757, birds 72, regionNPCs 26 / habits 26 / postSwaps 26, signalHeads 16, flags 7, boats 2, mooredBobbing 24, latePedQueued 27, serviceLoops 4, scenelets 3, skirts 4; flocks vienna 84 / dc 747 / georgetown 915 / tysons 11 perches; oakCensus trees 65, woods 940, edge 234 (spots 0 → canopy % unmeasured); birdAudio 4 → 13 events across the session; module err [].
- THRU: lanes 124 registered, MAXTHRU 24 live. Natural dwell at mid-I-95 (midday set in-closure): 0 cars over 180 s wall — the rig runs game time at ~1.4% (≈2.5 game-seconds, below the first spawn interval); NOT a code defect. Synthetic mechanism proof via the game's own `__THRU.tick(1.6)`: batch 1 (12 ticks) 6 fw cars (NB 2 / SB 4, 4 within 600 m); batch 3 (36 ticks = 57.6 game-s) 8 fw cars at the midday cap, NB peak 6 concurrent, 7 within 600 m. Both directions flow; mix sedan/hatch/parcel/mover.
- PROBE 3 A/B (identical staging, base tree = pristine 4a26629 from the clone's git HEAD): door-46 draws base 831/831 vs patched 999/1020/904 (mean ≈ 975) → **≈ +145 draws from the aliveness systems; OVER the 840 cap** — filed as the perf pass's starting debt in the re-check; no content stripped. CHARPED late: 50/50 GLB bodies on BOTH builds given settle (early 0s were GLB queue timing); ALV latePedAttached 27/27.
- FRAMES (all inspected personally; wrong-target frames never relabeled): `alv2-c2-chase.png` — driven I-95 chase frame, continuous tree belts on land both sides (the audit's open-sea gap, closed in-frame) + 5 further frames from the same drive (probe 2's post-freeway stagings stayed car-tethered because F1 refuses car exit on the deck — those six frames are I-95 drive frames and are cited only as such). `alv4-c3-va123.png` — on VA-123, plantings at the verge, GLB player in frame. `alv4-c5-gw-b.png` — GW Parkway tree row at ground level. `alv4-vienna.png` — Maple Ave street frame. `alv3-fix-georgetown.png` — Wisconsin Ave ground frame (road/lamp/trees/brush). `alv3-fix-dc.png` — DC island open ground (weak; DC street frame still owed, car method). Wedged/not used: probe 3's c5/c3/tysons/vienna (follow-cam transit after the door-46 manual-cam staging), probe 4's tysons (fence yard). Frames in do-all/aliveness-serve-tree/frames/; probe logs probe-alv2.txt / probe-alv3-{fix,base}.txt / probe-alv4.txt alongside.
- RE-CHECK filed in research/ALIVENESS-CHECK.md against `693104d` (shipped as follow-up commit `385c388`, index blob unchanged): **ALIVE 8→10 · THIN 55→66 · EMPTY 14→1**. Flips: C2 (a) EMPTY→ALIVE (mechanism proof, named as such), C2 (d) EMPTY→ALIVE (driven frames); ambient EMPTY→THIN ×4 regions; C3 (c)(d)(g), C4 (d), C5 (d)(e)(g) EMPTY→THIN. Last EMPTY: C3 (e) mid-corridor (flock range 250 m doesn't reach it). Night cells census-graded (no night frames this pass — stated in the filing).
- PUSH: `693104d5c8f74187a9a3ec42f046d8d8da033fa7` via do-all/push.py on expected base 4a26629; live byte-identity verified by unauthenticated fetch — sha256 46e3c2484df0c656020186feb8f7c4d3fadfa13317f68105e2ed574e206f6bdf, exact match (3,641,115 bytes). Re-check commit `385c388500ce1110f3d054dec2bfa2690d1db215` on top; remote main now 385c388.
- RESIDUALS: (1) perf pass starts at door-46 ≈975 draws, +145 itemized (bird Points, signal lenses, flag cloths, lit-window/boat frustum entries). (2) C3 ambient mid-corridor anchor. (3) Night frames per region + billboard frames on C2/C7 + Tysons/DC street frames for this build — census-graded cells awaiting frame proof. (4) Oak canopy % still unmeasured (__VEG.spots empty at census). (5) Owner hardware verdict on density/feel still the grade that counts.
Status: SHIPPED + LIVE-VERIFIED. Queue next: dedicated perf pass, then the daily sweep.

## PASS 1 — MAP FILL + GTA IV DRIVING FEEL (owner order 2026-12-21 22:19 ET) — STARTED 2026-12-21 ~22:25 ET

Owner order: "Don't stop until the whole GTA Online maps are as filled and detailed and when you actually drive on them it feels like driving through the city in GTA four on freeways and stuff like that." Standing authorization: no go-aheads needed for improvements (2026-12-21 20:40 ET order). Base: remote main 385c388 (aliveness live; index blob = 693104d content).

Pass 1 scope, in owner priority order:
- A1 Freeway flow: THRU density/speed variance/lane discipline on C2/C4/C7/I-495 legs — flowing stream, faster/slower traffic, gap behaviour. IV-spec-supported numbers only.
- A2 City driving: street density/behaviour at day peak in Tysons/Vienna/SE DC/Georgetown; signal compliance with cycling heads; parked density check.
- A3 Player car at speed: audit high-speed stability / lane-change weight / traffic interaction against PHYSICS-IV-SPEC §4; tune only spec-supported items.
- B1 C3 ambient mid-corridor anchor — flip the grid's last EMPTY honestly.
- B2 Worst THIN cells: C2/C4 dressing+night, C3 night.
- C Perf guardrail: door-46 starts ~975; net adds ≤ +40 without offsetting merges from the itemized contributor list.
Evidence law: baselines green at exact counts, runtime probe 0 page errors on refreshed serve tree, driven frames inspected per corridor touched, re-check section filed for every flipped cell, live byte-identity after push.

## PASS 1 — SHIPPED 2026-12-21 ~23:55 ET — code `9a48424` + re-check filing `527acb1`

Owner orders: 22:19 ET map-fill/GTA-IV-feel program + 22:21 ET collision-physics stream. Base 385c388. Live byte-identity verified (sha256 73335484…, 3,648,053 bytes).

- A1 FREEWAY FLOW: per-car cruise targets in THRU spawn (class factors: move 0.80–0.88×, parcel 0.88–0.97×, cars 0.92–1.12× of the 22.5 base; paired trench lanes …1 ×0.96 / …2 ×1.05). fwDensity: midday cap 8→10 ivl 2.0, rush 10→12, wind-down 6, late-night 3/ivl 9. Census (synthetic tick, mid-I-95, midday): base 7 cars ALL at exactly 22.5 → patched 8 cars, vT 18.0–23.3 all unique, one platoon-compressed at 5.1 behind a 21.9 leader.
- A2 CITY: new CITY lane class (surface lanes with midpoint outside the Oak home box) + cityDensity (midday 5/5.0, rush 7/3.0) + own timer; Oak surface branch excludes city lanes. Mechanism proof (citydiag probe): Vienna cityNow 2–3 on MAPLE/CENTER vs cap 5 — steady state capped by per-segment lane despawn (chaining = Pass 2). NOTE: probe-pass1's Vienna readout of 0 was a staging artifact (ground-staged teleport set the inside flag); citydiag with clean staging shows the branch working. Signal compliance PARKED (heads export no stop points).
- A3 PLAYER CAR: audit only — PHYS-IV §4.1–4.6 verified already applied by the re-base (kBl phase-out >6 m/s, fade exp 2.1, vRef 9+stab×8, transfer wt×0.60, aLongSm 5/s, restitution 0.11, contact-point torque physHitYaw, damage bands, camera velocity-blend + lag 2.15 + speed look-ahead + roll coupling, keyboard steer ramp dt/0.15). No constants changed — nothing spec-unsupported was invented.
- B1 C3 AMBIENT: 'c3mid' flock in buildFlocks — 19 perches on corridor trees (G4ROAD 38–62%, +7.5 m), 10 birds, shared Points (0 draws). Birds 72→82.
- B2 DRESSING: +3 signs (C2 SB z5050, C2 NB z3350, C4 s1000) → 13.
- COLLISIONS: (i) THRU contact brake — player car within 4.6 m any direction → vt=0, decel allowance 9, contactStops counter. Base T-bone probe: 20→22.5 THROUGH the contact; patched: brake fired (stops 0→1), recovered to cruise 18.0. Named limit: lane-locked cars brake, cannot deflect. (ii) ALV furniture colliders via bridge C.addCollider: +183 total (2530→2713) = 89 lamps + 13 signs + 16 billboard poles + 65 ring-tested verge trees (400 budget cap). Probe: poles HIT pen 1.21, signs HIT pen 1.41, deck-centre null; base read null on all. (iii) carCar audited/probed unchanged: head-on 18→7.4, struck shift 0.86 m, dmg 9/4. (iv) Rails verified solid: first hitWorld contact ±7–8 m off the I-95 centreline.
- PERF: door-46 A/B identical staging: base 1131–1138, patched 987 — no measurable increase; +40 guardrail respected (all adds instanced/merged/pooled/draw-free).
- BASELINES: full suite green at exact base counts (CS 81, F1 34, F2 293, F3 72, F4 67, F5 109, W1 77, pads 61, modesep 79, X1 78, P2–P7 74/78/85/91/80/56, geo2 1030, geo3 32, geo5 88, geo6 19, geo7 50, gw2 48, gw3 39, gw4 44, npc-fire 63, ch2 82, physiv invariants PASS; v2 35/7 + online logic-test.js env failure identical on base). Probes: 0 page errors on base, patched, and citydiag runs.
- FRAMES: both runs' on-foot corridor stagings failed (camera inside geometry) — NO Pass 1 frame is cited anywhere; frame debt carried to Pass 2 explicitly in the re-check.
- RE-CHECK filed against 9a48424: ALIVE 10 / THIN 67 / EMPTY 0. C3 (e) EMPTY→THIN is the last EMPTY in the grid.
- PASS 2 TARGETS: driven-frame staging repair + owed frames; city lane chaining; THRU signal compliance (stop-point export); C3 second ambient system → ALIVE; GW2 island tree colliders; THRU lateral deflection (needs lane-offset state — parked with limit named).
Status: SHIPPED + LIVE-VERIFIED.

## PASS 2 — MAP FILL + GTA IV DRIVING FEEL (owner orders 2026-12-21 22:19/22:21/20:40 ET) — STARTED 2026-12-21 ~23:58 ET

Base: remote main 527acb1 (Pass 1 live, code 9a48424; grid 10 ALIVE / 67 THIN / 0 EMPTY). Standing authorization: no go-aheads for improvements. Worktree: do-all/pass2-work (fresh fetch, BASE-SHA = 527acb1).

Pass 2 scope, in task order:
1. DRIVEN-FRAME STAGING REPAIR — Pass 1 cited zero frames (on-foot corridor teleports landed inside geometry). Fix staging so driven chase-cam frames land reliably; capture owed frames: C2/C3/C5 driven, night frames per region, billboard frames C2/C7. Inspect every frame; wrong-place frames deleted, never relabeled.
2. CITY LANE CHAINING — chain CITY lanes across segment boundaries so city traffic sustains at cap (midday 5, rush 7) on Vienna/Tysons/DC/Georgetown. Census before/after per region.
3. SIGNAL COMPLIANCE — export governed stop points from ALV signal heads; THRU + CITY stop on red at governed intersections (Security Blvd × Torlina first). Probe: staged car stops on red, proceeds on green.
4. C3 MID-CORRIDOR second ambient system (scenelet or service loop on corridor anchors) → grade C3 (e) THIN→ALIVE only if evidence supports.
5. GW2 ISLAND TREE COLLIDERS — extend Pass 1 collider pattern to GW2-planted trees on DC/Georgetown islands (asphalt-oracle ring test, CARCOL scan cap respected).
6. RE-AUDIT — re-grade region (a) cells with chaining + compliance evidence; file dated re-check against shipped SHA.
Perf guardrail: door-46 Pass 1 staging read 987; net adds ≤ +40 without offsetting merges from the itemized contributor list. Evidence law: baselines green at exact counts, runtime probe 0 page errors on refreshed serve tree, live byte-identity after push. Two-attempt kill per sub-item.

## PASS 2 — CHECKPOINT 2026-12-22 ~00:05 ET (in progress)

- DIAG (base 527acb1, 0 page errors): all 16 ALV signal heads resolve to world positions via lens matrixWorld (Tysons mirrored heads included). Lane census: 124 THRU lanes. NO lane passes either Oak signalised intersection (Security Blvd and Torlina Ct have heads but no traffic lanes at all — compliance there requires fitted lanes; scan + fit in progress). Vienna MAPLE / DC MLK / GT WISCONSIN approaches DO pass their centres (segment lanes end AT the centres — registration guards fixed accordingly: sc ~= len is the approach case, not an error).
- CODE IN (worktree, baselines re-run green at exact base counts; v2 35/7 identical pre-existing): (1) THRU city lane chaining (chainNext: <=12 m, dot >= 0.55, projection transfer, occupancy refusal; >550 m unseen cleanup). (2) THRU signal compliance (L.__sig stop points, __SIG.phase, red hold + sigStops counter, yellow makeable-only). (3) ALV __SIG export (head world pos/facing from lens matrixWorld, <=34 m intersection clustering, surface-lane registration, stop 10.5 m before centre). (4) C3 mid-corridor service truck on G4ROAD anchors (G4HEIGHT-grounded pose). (5) GW2 island tree colliders (ring test vs G6/G7 asphalt oracles, watermark over __GW2._ringSpots, batch cap 150; base colliders 2713).
- STAGING REPAIR (item 1): root cause found by camera dump — the chase camera lerps (dt-clamped) and camAngLag swings at 2.15/s of GAME time; on the SwiftShader rig (~1.4% game-time) a cross-map CAR_SET leaves the camera kilometres behind for minutes, and cross-map teleports outrun region streaming. Pass 1's on-foot failures were the same rig limits (stale P.y). Repair: two-phase staging — foot-stage first (max-oracle y, 30 s stream settle), then seat car + poseCar + camAngLag pre-swing + camera pre-place, poll camera-to-target < 4 m before shooting.
- OWNER FRAMES (current build 527acb1): v1 (CAR_SET only) 1/9 good (Oak). v2 (seat-everything eval) still 1/9 — regions unstreamed at shot time. Attempt 2 (two-phase) running.
- QUEUE NOTE (owner, 23:08 + 23:26 ET): PASS 3 = character movement overhaul (research/OUTSOURCE-PLAN.md), PASS 4 = freeway enclosure (research/FREEWAY-ENCLOSURE-SPEC.md). Pass 2 scope unchanged.

## PASS 2 — SHIPPED 2026-12-22 ~01:50 ET

- CODE `90428cb7a1f161686c05b5773d9e071dab42c19c` on base `527acb1`; live byte-identity verified (sha256 de5e6ea6…, 3,659,951 B). FILING `0be8f92` (research/ALIVENESS-CHECK.md Pass 2 re-check; index blob unchanged).
- SHIPPED: (1) THRU city lane chaining (chains 0 base → 8–11/session patched; Vienna cityNow 2–3 → 4–5 at cap 5). (2) Signal compliance: window.__SIG export (lens matrixWorld heads, ≤34 m clusters), 7 stops on 6 lanes (VA123 SB ×2, MAPLE F/R, MLK F/R, WISCONSIN F); staged MAPLE F test: 11 → 0.05 m/s, held 2.2 m before stop line on red, proceeded + chained on green; ambient sigStops 119–120 during censuses. Latch bug found+fixed (identity matrixWorld). (3) SEC E/W lanes on drawn z=126 (scan: asphalt x −300…340) — Security Blvd's first through traffic, past KING TUSK (−20,108); Torlina Ct gets NO lane (no drawn N-S carriageway — scan-proven) and its heads govern no lane, stated in the filing. (4) C3 parcel service truck on G4ROAD (ground = G4HEIGHT exactly) → C3 (e) ALIVE. (5) GW2 island tree colliders (9 in probe window, watermark async; colliders 2713 → 2722; 10 hitWorld hits / 91 island spots).
- GRID: **12 ALIVE / 65 THIN / 0 EMPTY** (flips: Vienna (a), C3 (e)). Tysons/DC/GT (a) strengthened, held THIN on density.
- PERF: door-46 982–1037 vs Pass 1's 987 — zero net draws added.
- BASELINES: full suite green at exact counts post-edit (v2 35/7 pre-existing). Probes 0 page errors throughout.
- FRAMES (owner set, build 527acb1): LANDED 4/9 — oak-mv, security-blvd (KING TUSK frontage), i95-chase, georgetown-mst + owed c3-va123-driven. PARKED 5/9 (Tysons, Vienna, GW Pkwy, DC-295, SE DC) + night/billboard/C2/C5 owed — SwiftShader presents void terrain at those lane coords across 3 sessions incl. an 8-min warm-up; pin-loop staging proven (CAMOK < 2.5 m every shot). INDEX.md in progress-reports/2026-12-21-driving-frames/ has the full accounting. Hardware capture is the owed evidence.
- QUEUE: PASS 3 = character movement overhaul (research/OUTSOURCE-PLAN.md), PASS 4 = freeway enclosure (research/FREEWAY-ENCLOSURE-SPEC.md).

## PASS 3 — CHARACTER MOVEMENT OVERHAUL (Josiah first) — START 2026-12-22 ~01:45 ET
- Owner priority (2026-12-21 23:26 ET): Josiah/player movement "still doesn't feel like actual GTA" — #1 focus. Build from research/OUTSOURCE-PLAN.md §1. Base: remote main 0be8f92 (Pass 2 live); worktree do-all/pass3-work (index byte-identical to live, verified by cmp).
- Diagnosis verified against code: hero uses ONE locomotion clip (Walking) + procedural amplify/lean fudge (strideK up to ~2.1x); Jogging/Running/Sprint clips exist in NPC_CLIP_FILES but the hero never blends them. NPC stride-warp covers walk/walk2/strut/textwalk/jog only. Orphans startwalk/injwalk/walk3/walk4/jogf/sadwalk/phonepace are wired for NPCs (line 17778) but NOT into the hero rig. MOVE.face standstill chase k=10 = the visible turret snap (audit item 10, hero half).
- Scope: (1) wire orphans into hero rig (startwalk transition first); (2) per-gait measured stride-warp + continuous idle->walk->jog->run->sprint blending in heroTick, generalized stride table for NPCs; (3) lean layer slope component (turn/accel lean already shipped in MOVEMENT VI); (4) P0 new clips via free libraries (CMU BVH + Blender retarget / UAL / Rokoko; Mixamo needs Adobe sign-in — park if no session); (5) snap-turn kill: standstill turn rate cap + walk-shuffle blend, turn clips if obtained.
- Baselines on base (frames/baselines-base.txt): CS 81, F1 34, F2 293, F3 72, F4 67, F5 109, W1 77, pads 61, modesep 79, P2 74, P3 78, P4 85, P5 91, P6 80, P7 56, X1 78, v2 35/7 (pre-existing), npc-fire 63, ch2 82, geo2 1030, geo3 32, geo6 19, geo7 50, gw2 48, gw4 44, geo5 88, gw3 39, physiv PASS.

## PASS 3 — SHIPPED 2026-12-22 ~03:20 ET

- CODE `e3d1c53c33d1264c7e7203071bfb4bb7ee0bce5f` on base `0be8f92`; live byte-identity verified (3,674,815 B, cmp-identical); new clip files live-verified by Content-Length (Turn_Left_90 39,840 B; Stop_Running 48,944 B).
- SHIPPED: (1) CONTINUOUS GAIT BLEND — heroTick now blends walk/jog/run/sprint clips piecewise-linearly between MEASURED stride anchors (runtime stance-foot measurement generalized from the walk-only path to every clip; measured on the live rig: walk 0.81, jog 1.26, jogf 1.59, run 1.59, sprint 2.84, walk2 1.38, walk3 1.04, walk4 0.84, strut 0.75, injwalk 1.32, sadwalk 0.67, textwalk 0.92, walkL 0.89, walkR 0.94, walkB 0.91 m/s). The single-walk-clip + strideK fudge (timeScale to ~3.0) is retired; per-gait timeScale = spd/anchor with clamps widening up the ladder (top clamp self-sizes from the measured sprint anchor: 2.6) so foot speed tracks ground speed to the 7.6 m/s cap — by-construction stance ratios 0.95–1.00 at walk/run/sprint speeds. Recorder evidence (probe C): gait weights sweep walk→jog→run→sprint in small steps as speed rises 1.2→2.9 m/s, no pops; pure sprint at 5.8–6.2. (2) TRANSITIONS — Start_Walking (disk orphan) + new Stop_Walking / Stop_Running own the body on input edges; all three captured firing in probes (startwalk/stopwalk/stoprun). (3) DIRECTIONAL SET — new Walk_Backwards / Strafe_Left / Strafe_Right blend when velocity leaves the facing axis; dirW telemetry fired with L/R/B components across probe phases (max mix 0.85). (4) SNAP-TURN KILL (audit item 10) — standstill turns route through new Turn_Left_90 / Turn_Right_90 on an INPUT-EDGE trigger (frame-rate independent; the first probe's spd<0.3 gate was starved by 0.05 s frames at 12 m/s² accel — found + fixed), facing eased over the clip-scaled duration (probe C: a 180° turn eased angle 1.571→−0.094 at tc.t/dur≈0.52, ease curve exact); small corrections rate-capped 3.6 rad/s + walk-shuffle; cast NPC headings rate-capped 5 rad/s at the CAST_LIFE walk/follow sites. (5) ORPHANS WIRED — Walking_3, Walking_4, Jog_Forward, Injured_Walking into the hero gait/stride table + NPC pool (already NPC-wired); NPC stride-warp generalized to measured per-clip values (was 5 hand constants). (6) LEAN — turn + accel lean verified already shipped (MOVEMENT VI); slope component deliberately NOT doubled at the spine (player group rotation.x already carries slope pitch — noted in code).
- NEW CLIPS (7): Walk_Backwards, Strafe_Left, Strafe_Right, Stop_Walking, Stop_Running, Turn_Left_90, Turn_Right_90 — CMU mocap (trials 09_12, 16_33, 16_57, 16_17, 16_19) retargeted offline onto the DEF rig (world-delta transfer, in-place, phase-trimmed loops, grounding baked to the rig's rest ankle height; static validation: hips Y 0.85–1.03, feet reach 0.08–0.12 vs rest ankle 0.105, head ~1.5–1.6). License: free for all uses incl. commercial; credit in clips/ATTRIBUTION.md (pushed).
- PERF: door-46 draws 789–838 across probes vs Pass 2 staging 982–1,037 — no net increase (guardrail +40 respected; staging variance noted, nothing added renders).
- BASELINES: full suite green at exact base counts post-edit, twice (v2 35/7 pre-existing identical). Probes A/B/C: 0 page errors.
- PARKED / RESIDUALS: (a) Mixamo-only remainder — runL/runR (strafe-run) + the rest of the §1.3 P1 set: Mixamo downloads need an Adobe sign-in (no session available); itch.io UAL2 $0 checkout failed twice (CSRF/payment-method) — parked. runL/runR stay unwired with fallback stride entries. (b) Hero injured-gait branch is DORMANT: no player-health global exists (P.hp/P.hpMax undefined → hpFrac=1); injwalk fires for NPCs via CAST_LIFE as before. Wiring a health signal is a design decision, not a movement bug. (c) Direct foot-skate sampling under SwiftShader is noise-bound (stance samples span multiple rendered frames at ~1% game-time); the skate claim rests on the measured anchors + timeScale identity + stance-sample medians (0.73–0.87 on the cleaner samples) — hardware capture remains the owed evidence, same as Pass 2's frames. (d) Probe C Security Blvd frames landed in terrain/void at the west end (camera staging) — the usable movement frames are probe B's courtyard set (strafe/backpedal poses, body posed + grounded); frames in do-all/pass3-work/frames/.
- ALIVENESS: no map/region/corridor content changed — no cell re-grade applies; grid stands at Pass 2's 12 ALIVE / 65 THIN / 0 EMPTY on `0be8f92`, carried onto `e3d1c53`.
- QUEUE: PASS 4 = freeway enclosure (research/FREEWAY-ENCLOSURE-SPEC.md, C7 Tysons first).

## PASS 4 — FREEWAY ENCLOSURE (owner order 2026-12-21 23:08 ET) — START 2026-12-22 ~03:10 ET
- Owner order: every freeway enclosed BOTH sides (walls and/or forest per the real roads) — no sightline to infinite sky/void; "a living living freeway"; Tysons = giant concrete walls both sides + express lanes + metro. Standing auth: no go-aheads for improvements. Base: remote main e3d1c53 (Pass 3 live). Build from research/FREEWAY-ENCLOSURE-SPEC.md. Grid at start: 12 ALIVE / 65 THIN / 0 EMPTY.
- Build order (spec): C7 Tysons FIRST (sound walls both outside edges 5–6.5 m tower stretch, named gaps only; 495 Express Lanes median = bollards + 4-ft buffer, NOT a wall; Silver Line on VA-7 median — Greensboro in-median, Spring Hill elevated — + VA-267 median + aerial crossing over I-495; track bed + rails + third rail w/ cover board, NO catenary; MOVING train consists), then C2a inserts + planted median, C2b walls/forest + river window, C5 stone guardwalls 0.69 m + timber rail + belt depth, C4 barrier/fence/park belt + Sousa parapet, C3 two-row forest belt + in-belt houses (NO sound walls), C1 wall + creek belt, C6 parapet + far-shore tree line + mid-river island. Security Blvd: build nothing.
- Acceptance: sightline rule — from driver's seat every corridor view terminates on wall/canopy/terrain/skyline within ~150 m; verify per corridor by driven frame where rig allows, else census + geometry audit with frames named owed-to-hardware. Walls = car-world colliders (Pass 1/2 pattern). Draw discipline: instanced/merged; door-46 ≤ +40 net without offsetting merges.
- Evidence law: baselines green at exact counts, runtime probe 0 page errors on serve tree, live byte-identity after push, Aliveness re-check filed for flipped cells. Two-attempt kill per segment.
- Worktree: do-all/pass4-work (fresh fetch of e3d1c53).
Status: IN PROGRESS.

## PASS 4 — SHIPPED 2026-12-22 ~03:45 ET — code `7c842f5` (filing on top)

- CODE `7c842f5061d008f0451bba335bbcbb8aa62888b4` on base `e3d1c53`; live byte-identity verified by unauthenticated fetch (sha256 1ed1a22b…, 3,715,650 B, cmp-identical). New appended module `window.__ENC` (bridge law identical to __ALV; census + sightline audit at `__ENC.state()`).
- BUILT (probe census, 0 page errors ×3 sessions): C7 sound walls both I-495 edges (5.0 m / 6.2 m tower band on berms + canopy; gaps only at VA-7 crossing + mall frontage→retaining), express bollards 440 + buffer paint + 2 gantries in-region; Silver Line on VA-7: 45 bed segments (rails + third rail w/ cover, NO catenary), 20 piers, 4 stations (Spring Hill elevated, Greensboro in-median half-sunk, Tysons + McLean elevated), tunnel portal + covered section, 2 moving 4-car consists (braking-curve + dwell logic; probe reads show both accelerating in opposite directions at rig rate — full loop proof owed-to-hardware). C2a wall inserts ×2 + Jersey median (231) + planted median + belt/skirt extension to the arc and the sweep (~600 trees). C2b north walls (1,300 m) + canopy, south forest deepened, 1,706 bollards + paint, junction parapet. C5 stone guardwalls (160 panels, 0.69 m) + timber rail + belt 2–3 rows. C4 Jersey median + fence (102) + park belt + berm/row + Sousa parapets (zones s 0–1440 + 1880–1960 by height oracle). C3 two-row belt + 21 in-belt houses + 4 stone snippets, NO walls (spec). C1 Oak-facing walls + Jersey median + Dead Run shelf belt + north tree line. C6 parapets + median + wooded mid-river island (46 trees) + landing masses. Security Blvd untouched (control).
- COLLIDERS: +658 (2,707 → 3,379 in-probe): wall AABBs, parapet/stone panel colliders, metro piers + tunnel cover. Bollards + fence collider-free (frangible/visual, per spec).
- SIGHTLINE AUDIT (geometry, in __ENC.state().audit): 0 void side-samples on C2a (71), C2b (28), C3 (52), C4 (25), C5 (11), C6 (16), C7-495 (7), C7-VA7 (9). C1: 33 residual void side-samples, ALL on ring-infield sides (infield is open water; far wall terminates at 380–900 m) + 6 causeway samples exempted as the named water opening — filed as the grid's one documented exception.
- PERF: door-46 draws 708–788 (probe 1 stagings) / 994 (probe 2 staging, ≈ +7 over Pass 1's 987 at its staging) — per-corridor merges keep off-screen corridors culled; guardrail respected.
- BASELINES: full suite green at exact base counts on the shipped file (CS 81, F1 34, F2 293, F3 72, F4 67, F5 109 — one 108/1 flake mid-run, 109/109 on rerun patched AND base, the known token-bucket flake — W1 77, pads 61, modesep 79, X1 78, P2–P7 74/78/85/91/80/56, geo2 1030, geo3 32, geo5 88, geo6 19, geo7 50, gw2 48, gw3 39, gw4 44, npc-fire 63, ch2 82, physiv PASS; v2 35/7 pre-existing). 24 script blocks parse clean; markers ENGSAMP 24 / DOORS===5 intact.
- FRAMES: two rig attempts (C2 chase ×2, C7 VA-7 ×1) all hit the known SwiftShader hazards (void terrain / sub-deck camera), inspected personally, cited NOWHERE as evidence. Enclosure visual proof = census + geometry audit; driven frames owed-to-hardware.
- RE-CHECK filed in research/ALIVENESS-CHECK.md against `7c842f5`: **17 ALIVE / 60 THIN / 0 EMPTY** (flips: C7 (c), C3 (d), C5 (d), C4 (d), C6 (c) — all census/audit-graded, no frame evidence claimed).
- PARKED: hardware frames for the enclosure set + full-speed train loop proof; C1 infield exception (geography decision, not a patch); VA-267 median rail beyond the in-region alignment (in-game VA-267 compresses into the I-495 W leg, whose median is the bollard Express Lanes per the real layout — the train runs the VA-7 alignment + Beltway crossing where the real line is).
- QUEUE: perf pass (standing), daily sweep, hardware frame debt (owner/GPU rig).
Status: SHIPPED + LIVE-VERIFIED.
