# QA — Gas Station Build (OAK FUEL, Lafontaine) — 2026-12-15

Branch: `gas-station` (base `9ce318a` — Online v1 + Missions Chapter 1). NOT pushed, NOT merged.
One file changed: `index.html` (+1 world block inside the main closure, +1 repointed constant in the Online block).

## Site decision

The stand-in site (89, 30) sits ON the Lafontaine centreline (band 5, x=89) — there is no
parcel at the point itself. Surveyed in-engine (live `surfY` / `inFootprint` / `collide`):

- **East verge (x 92–108): rejected.** A ~7 m grass strip falling ~6 m down to the x=110
  arterial — no level drive-in lot exists there.
- **West verge at z 14–46: rejected.** Occupied by 22-24 Torlina's footprint (142 footprint cells).
- **CHOSEN: open grass strip x 70..86, z −9..17, west side of Lafontaine** (0 footprint
  cells, ~200 m north of the stand-in on the same road). An existing curb run at x=70
  (z −9..17) forms the lot's west edge; streetlights at (94,18)/(94,64) sit on the east
  verge, clear of the parcel.

Terrain grades (measured): lot surfY −6.59 (z=−6) → −5.61 (z=12), a gentle ~5% fall;
**lot/road seam step at x≈86 is 0.04 m** (lotEdge −6.80 vs roadEdge −6.84) — the drive-in
seam is effectively flush.

## Build inventory (all inside the main closure, before `carveGroundUnderRoads()`)

- **Lot**: `SURF_PLANES` entry `[78,4,16,26,0.035,1,1.8]` + `BACKDROP_ASPHALT` rect +
  conforming asphalt `roadPlane` — so the ground carve, the vegetation veto and the
  LIFE_NAV asphalt classifier all see the lot exactly like every shipped lot.
- **Convenience store** (storefront-only, NO interior, DOORS untouched): registered in
  `__WORLD_DATA.buildings` (i:90, 74.3/4, 6.6×12.4 m, kind 'gas-station') and built with
  the world's own office/store pattern — foundation band from corner surfY samples,
  PBR-textured walls, full-width glass front (WD_GLASS) on the east face, lit shelf
  interior plane behind the glass, cornice, parapet, brand band "OAK FUEL · FOOD MART",
  roof unit. Door is storefront dressing only.
- **Canopy** over **2 pump islands at (81.4, −0.5) and (81.4, 8.5) — 4 pumps total**:
  level roof (max post surfY + 5.15) on 4 posts standing on the islands, green brand band
  with "OAK FUEL" canvas lettering on all four faces, emissive under-canopy light discs.
  Each pump: body, canvas face (brand header, price display 3.49, keypad grid), side
  screens, hose loop (torus) + nozzle, island slab, 4 yellow bollards per island.
- **Price pylon** at (84.8, −6.8): two posts, double-faced cabinet — "OAK FUEL",
  REG 3.49 / PLUS 3.79 / PREMIUM 4.09 / DIESEL 3.89, "FOOD MART · OPEN 24 HRS" — lit
  emissive faces at night.
- **Garnish**: ice chest by the store front, air/vac tower, dumpster behind the store.
- **Parking stops**: 4 concrete stops along the store front.
- **Colliders**: store (1 box), both islands, pylon, ice chest, air tower, dumpster —
  pump lane and forecourt verified walkable/drivable (`collide(stop)=false`).
- **Night lighting**: 2 PointLights (canopy + storefront) + emissive signage, driven by
  a 700 ms interval using the shipped `dark` formula. Deliberately NOT added to
  `streetLights` (its GLB lamp loader would plant posts on the entries).
- **Minimap**: orange "GAS" blip via the chained `window.__GTJ_RADAR` hook (Job 09 /
  Online precedent) — blip only, no route line; GPS law untouched.
- **Present in Story free-roam too** (world block, not mode-gated).

**Brand: "OAK FUEL" is a PLACEHOLDER.** No fuel brand is named in EXPANSION-DESIGN.md /
FULL-SCOPE.md / TORLINA-MASTER-SCOPE.md (checked). Renaming is a canvas-text change.

## Mission repoint

`ONL_GAS_SITE` = **{x: 83.4, z: 2.6}** — the east pump lane between the two islands;
label updated to "the Oak Fuel station on Lafontaine". Verified in-engine:
`__ONLINE.site()` returns (83.4, 2.6); `__rendAsphaltAt(stop)=true`;
`inFootprint(lane)=false`; `collide(stop)=false`; nearest island collider is ≥1.05 m
clear of the stop point; Josiah's approach sweep (road x≥85.8) never reaches the island
colliders (x≤82.35). No graph edit was needed: LIFE_NAV's `bridge()` connects lot cells
to the road the way it does for every shipped lot/driveway, and Gas Run's arrival
predicate (dist < 3 to the site) now resolves at the pumps.

## Draw-call cost

**+72 meshes** in the station group (`window.__GAS.draws`), all shared world materials
(existing PBR sets) + 4 small canvas textures (pump face, pylon, canopy band, store band).
2 added PointLights (no shadows). No new geometry libraries, no new texture files.

## Verification

| Check | Result |
|---|---|
| node --check, all inline script blocks | **PASS 6/6** |
| DOORS === 5 (46, larry, studio, deluxe, pool) | **PASS** (static + in-engine) |
| Headless real-engine boot (Playwright full-Chromium SwiftShader) | **PASS** — `started:true`, station built, **zero page errors** across 3 full sessions |
| `__GAS` present, draws = 72, roofY/storeBase sane | **PASS** |
| `__ONLINE.site()` = (83.4, 2.6) station label | **PASS** |
| Stop point: asphalt ✓, no footprint ✓, no collider ✓, seam step 0.04 m ✓ | **PASS** |
| Day screenshot viewed (`gas-station-stand.png`) | **PASS** — canopy, brand, store, pumps, pylon all read in-engine |
| Forecourt close-up viewed (`gas-station-forecourt.png`) | **PASS** — pump detail, bollards, lit canopy discs, glass front |
| Night screenshot viewed (`gas-station-night.png`, 23:47) | **PASS** — emissive brand band + lit pylon read at night |
| LIFE_NAV live path 46 → stop | **NOT VERIFIED on this rig** — see residual R1 |

Screenshots: `qa/world/gas-station-stand.png`, `qa/world/gas-station-forecourt.png`,
`qa/world/gas-station-night.png` (captured via manual `renderer.render` + canvas —
the compositor screenshot path and the GV sky-camera ceremony do not complete at
SwiftShader frame rates; see R2).

## Finish line

- Station built at a drive-in parcel on Lafontaine, world-standard fidelity: **PASS**
- Gas Run repointed to the station apron/pump lane: **PASS**
- DOORS = 5, gate untouched, syntax clean, zero-error boot: **PASS**
- Screenshots saved AND viewed (day + night): **PASS**
- Draw-call cost reported (+72): **PASS**
- Commit on `gas-station` branch only, no push/merge: **PASS**

## Residuals

- **R1 — LIFE_NAV end-to-end path not re-run in-engine.** The 75,900-cell nav grid builds
  in 3 ms/frame slices and never reached `ready` under the SwiftShader rig in ~25 min of
  cumulative session time (identical rig limit hit by Online v1's QA). Drive-in is instead
  verified from the classifier's own inputs: asphalt at the stop, footprint veto clear,
  collider clearance ≥1.05 m, flush road seam, plus the shipped `bridge()` lot precedent.
  Owner playtest / real-hardware run closes this.
- **R2 — Screenshot method note.** `page.screenshot` times out and the GV sky-camera
  ceremony never settles at this rig's frame rate; stands were captured by manual
  `renderer.render` + `canvas.toDataURL` after a `gvSkyDone()` bypass (QA-only, no game
  code changed). Frames are the game's internal 384×216 buffer on this rig.
- **R3 — Storefront only.** No enterable convenience-store interior (per brief; DOORS
  stays house-interiors-only at 5).
- **R4 — Brand placeholder.** "OAK FUEL" awaits the owner's real brand call.

## Owner playtest items

1. Gas Run drive-in feel: Josiah's turn off Lafontaine onto the lot and the stop position
   at the pumps (passenger door presentation).
2. Forecourt driving: canopy post / island clearances in a wide car.
3. Night pass: canopy light pools and sign readability at speed.
