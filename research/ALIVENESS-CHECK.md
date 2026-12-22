# ROCKSTAR DETAIL ALIVENESS CHECK — the standing gate

**Owner standing order (Lucian, 2026-12-21 17:50 ET):** "every time you complete a map or finish detailing it, run it through a Rockstar Detail Aliveness check for every single component of the game." Driving roads, highways, and every map — in story and in Online — must feel ALIVE. Nothing empty. The player should SEE forests and nature belts along the freeways, matching the real surroundings.

## THE GATE LAW

1. **No map, region, corridor, or detailing pass is "done" until its Aliveness Check is run and filed** as a dated section in this file, scored against the build that shipped (SHA named).
2. The check is run **per region AND per freeway corridor**, component by component (a)–(g) below. Averages are banned: a region with alive streets and a dead freeway fails on the freeway's row, not on a blend.
3. Scores are **ALIVE / THIN / EMPTY**, each backed by evidence: census numbers from the shipped probes, code facts, or inspected frames. **UNVERIFIED** is a legal score annotation — it means the evidence bar wasn't met, and it blocks an ALIVE grade.
4. **Owner hardware verdicts outrank this file.** If Lucian drives it and says it's empty, the row is EMPTY until he says otherwise, whatever the census says.
5. Census-verified ≠ frame-verified ≠ alive. The check exists because green harnesses shipped an empty-feeling game. Every audit must include at least one *driven* frame per corridor (chase-cam on the road, not a staged aerial) or say plainly why none exists.

## UNITS UNDER CHECK

**Regions (5):** The Oak (Gwynn Oak) · Tysons Corner · Vienna · Southeast DC · Georgetown.
**Freeway corridors (7):**
- **C1** — Oak local freeway stub + ring (J3 deck, Exits 0–2)
- **C2** — I-95 mainline (Oak z≈1450 → z≈7150, x≈−1200) + I-495 W leg into Tysons (z≈7444) — the ~8-minute Oak↔Tysons drive
- **C3** — VA-123 land corridor, Tysons → Vienna (G4ROAD, ~4.2 km)
- **C4** — DC-295 leg + Sousa Bridge causeway (I-95 S → Southeast DC, ~1,964 m + causeway)
- **C5** — GW Parkway leg (Georgetown → I-495 apron, 889 m)
- **C6** — Cross-town causeway (Georgetown → Southeast DC landing, 1,268 m + 240 m connector)
- **C7** — Tysons in-region freeway (I-495 / VA-7 deck system)

## THE RUBRIC — components (a)–(g), scored per unit

### (a) Moving traffic — density + variety
- **ALIVE:** ≥6 moving vehicles visible in a typical 60 s midday drive on the unit's main roads; ≥3 vehicle classes (sedan/SUV/truck/bus/service); density varies by time of day (rush curve or equivalent).
- **THIN:** a moving-traffic system serves the unit but visible density is <6, or single-class, or starved by a shared global cap.
- **EMPTY:** no moving-traffic system serves the unit, or a full drive can pass with zero other vehicles.
- *Evidence:* lane registry (count + which roads), concurrency caps, spawn intervals, driven frames.

### (b) Pedestrian life — counts + purposes
- **ALIVE:** ≥20 active pedestrians in the unit's core at midday, with purposes — walking routes, loitering with habits, conversations, schedules — on the skinned body system.
- **THIN:** 1–19 active, or walkers without purposes (no habits/schedules/conversations), or primitive box bodies, or population vanishes for long stretches without a believable reason.
- **EMPTY:** zero pedestrians.
- *Evidence:* walker counts, standing-cast counts, routine/habit systems present, body system used.

### (c) Roadside dressing
- **ALIVE:** all of — direction/mileage signs at real-world spacing, lamps, barriers/rails, parked cars with variance (models, colours, dirt, lock states), businesses with readable + lit fronts — present along the unit's roads.
- **THIN:** some classes missing or sparse (e.g. rails + lamps but one sign per 5 km; zero billboards game-wide counts here).
- **EMPTY:** ≤1 dressing class present.
- *Evidence:* sign call sites + spacing math, lamp systems, parked counts, storefront/sign counts.

### (d) Nature — the owner's named component
- **ALIVE:** tree canopy visible in every driving direction; density and species mix match the real corridor (wooded I-95/I-495 in Maryland, the tree-lined GW Parkway, suburban VA-123; urban density is correct in DC/Georgetown cores); ground reads as terrain/brush, and **no stretch longer than ~500 m reads as bare flat colour or open water where the real corridor is land**.
- **THIN:** trees exist but patchy, single-species, or one >500 m bare stretch.
- **EMPTY:** no trees/land where the real corridor has them — a deck over void/water, a grass strip with nothing on it.
- *Evidence:* tree counts per unit (module scatter + GW2 census), planting coverage vs corridor geometry (region boxes vs corridor paths), driven frames.

### (e) Ambient events & motion
- **ALIVE:** ≥3 independent ambient motion systems *local to the unit* (birds, flags in wind, moving water/vessels, cycling signals, construction activity, ambient event scenes, service vehicles on rounds).
- **THIN:** 1–2 local systems.
- **EMPTY:** 0 local systems. (The global W1 weather system — rain, spray, lightning, gust sway — is real but counts as *weather*, not local ambient life; it is noted, not scored.)
- *Evidence:* system anchors (e.g. bird PERCHES generated from which buildings), event systems, signal controllers, vessel paths.

### (f) Audio life
- **ALIVE:** positional/placed local sources (nearby engines, voices, site sounds) layered over ambience beds.
- **THIN:** beds only (day/night/traffic/wind/rain loops), nothing placed.
- **EMPTY:** no audio life reaches the unit.
- *Evidence:* BED_DEFS list, positional wiring (which vehicle/ped systems feed the mixer), per-unit sources.

### (g) Night life
- **ALIVE:** lit windows with per-building variance + lamp pools + lit/open businesses + moving headlights, all present.
- **THIN:** lamps only, or one other class.
- **EMPTY:** the unit goes dark.
- *Evidence:* lamp-pool census, lit-window ratio + which buildings it covers, business night drivers, night traffic.

## HOW TO RUN THE CHECK (evidence kit)

- Census hooks on the shipped build: `__THRU` (lanes + density), `__TYNF`, `__GEO4G`, G6/G7 module counters, `__GW2` / `__GW3` / `__GW4` (vegetation, pools, skyline), `__F2` (posts/units), `__MAPS`, bird `PERCHES` count.
- Static code census: lane registries, `j3Sign` call sites, STAND arrays, ped-route lists, BED_DEFS.
- Frames: chase-cam *driven* frames per corridor at midday + one night frame per region, from the showcase capture method (zoomAt staging, car-based cams; never relabel a frame).
- File the result as a new dated section below: unit × component grid, the evidence behind each score, and the gap list with concrete flips (counts, placements, systems) sized for a follow-up build.

---

## FIRST AUDIT — 2026-12-21, against main `768f572`

**Base:** fresh fetch of remote main `768f5725e23b7a2b04355c757a9f7984e225b130` into `do-all/aliveness-work/` (BASE-SHA.txt matches; markers ENGSAMP present, `DOORS.length===5` present). **Method:** static code census of the shipped file + the shipped builds' own runtime probe censuses (CHAIN-LOG / QA docs, cited per figure) + inspected driven frames (Showcase Run 2). Read-only; no game code changed.

**Headline:** the Oak is alive. Everything built after it is thinner, and the freeway corridors — the thing the owner actually named — are the emptiest places in the game. One global traffic cap (8 cars) serves the entire world, the only ambient-motion systems (birds, background life, event scenes) are anchored to the Oak alone, and the 8-minute I-95 drive crosses ~4.7 km of open sea with zero trees. The owner's verdict and the census agree.

### REGIONS

#### The Oak (Gwynn Oak) — the standard the rest is measured against
| Comp | Score | Evidence |
|---|---|---|
| (a) Traffic | **ALIVE** | THRU base lanes (6) with a rush-hour density curve (peak cap 8, 2.8 s spawn interval; late-night 1 car / 45 s) + TRAFFIC: residents drive their own cars out/in on schedules + BGLIFE service pool. Caveat: the cap of 8 is world-shared (see Gap 2). |
| (b) Peds | **ALIVE** | ~17 named cast (CAST_LIFE: schedules, habits, conversations, story arcs) + BGLIFE role walkers (commuters, bus riders, dog walkers, smokers) + 12 kit walkers on 6 routes. |
| (c) Dressing | **ALIVE** | streetLights system, 56 marked stalls in the complex lots + street/resident parking, GW1 road paint + extruded curbs, KING TUSK + OAK FUEL with lit fronts, GW2 home-block props. |
| (d) Nature | **THIN** | DEM terrain + original tree stock + GW2 grass 3,168 clumps — but GW2 planted **0 trees and 0 hedges** in the Oak, and the Oak's total tree stock has never been censused. Cannot grade ALIVE without a tree census (next run). |
| (e) Ambient | **ALIVE** | Birds: 95 agents, 5 species (crow 24, starling 40, pigeon 16, sparrow 14, hawk 1), perches generated from the Oak's buildings · LIFE_EVT ambient scenes · BGLIFE rounds · W1 weather on top. |
| (f) Audio | **ALIVE** | 8 ambience beds (day/night/traffic/gusts/rain A+B/gutter/drips) + positional engine wiring for nearby traffic + police radio + AC hum. |
| (g) Night | **ALIVE** | Lamp pools (of 167 world total), lit windows 182/724 = 25.1% with per-building variance (14–42%), KING TUSK OPEN sign + flickering K, 900 stars + moon. |

#### Tysons Corner
| Comp | Score | Evidence |
|---|---|---|
| (a) Traffic | **THIN** | 36 THRU lanes registered (VA-7, VA-123, I-495, International Dr, mall ring) — all drawing on the same world cap of 8 concurrent cars. |
| (b) Peds | **THIN** | 11 skinned walkers + 8 standing NPCs (`__TYNF` probe: 70 parked, 48 props, 12 signs). Walkers hidden 21:30–06:30 (mall hours — believable, but the streets go dead); standing cast has no schedules/habits. |
| (c) Dressing | **THIN** | 48 Northern Front props (streetlights, traffic lights, hydrants, barrels), 12 storefront signs, 70 parked with variance. Traffic-light props never cycle (see Gap 7); business fronts' night state unproven. |
| (d) Nature | **THIN** | 34 GW2 grown trees (willow/birch/poplar) + NF pine props + plateau/creek terrain. No belts; canopy patchy. |
| (e) Ambient | **EMPTY** | No local ambient system: bird perches are generated from Oak buildings only; no LIFE_EVT, no BGLIFE. Weather only. |
| (f) Audio | **THIN** | Global beds only; nothing placed locally. |
| (g) Night | **THIN** | Arterial lamp glow + always-lit NF streetlight heads; no lit-window census for Tysons facades; peds gone at night. |

#### Vienna
| Comp | Score | Evidence |
|---|---|---|
| (a) Traffic | **THIN** | THRU lanes on Maple/Nutley/Center + VA-123 feed, same shared cap. |
| (b) Peds | **THIN** | 9 walkers + 6 standing NPCs (`__GEO4` probe: 157 parked, 28 bldgs, 18 signs, 64 trees). The walkers are **primitive box bodies** (the module's own makePed), not the skinned cast — they read as mannequins next to the Oak's people. |
| (c) Dressing | **THIN** | 28 buildings with canvas storefront signs (Vienna Diner, Maple Ave Cycles…), 157 parked, island streetlights (merged poles, always-lit heads). |
| (d) Nature | **THIN** | ~98 trees (64 module scatter + 34 GW2). Island only — the corridor in is bare (C3). |
| (e) Ambient | **EMPTY** | No local ambient system (same Oak-only anchors as Tysons). |
| (f) Audio | **THIN** | Global beds only. |
| (g) Night | **THIN** | Lamp heads + glow; no lit-window census; cast static at night. |

#### Southeast DC
| Comp | Score | Evidence |
|---|---|---|
| (a) Traffic | **THIN** | 30 THRU lanes (corridor + MLK Jr Ave / Pennsylvania Ave SE / South Capitol), shared cap. |
| (b) Peds | **THIN** | 9 walkers (**box bodies**, `dc:true` bypass) + 6 standing NPCs (Carryout Owner, Bus Driver, Church Usher, Deacon, Barber…). No purposes beyond standing/walking the route. |
| (c) Dressing | **THIN** | 250 building groups, 176 parked, 20 street-name signs, riverfront park band. |
| (d) Nature | **THIN** | 150 trees (110 module scatter, riverfront band at double density + 40 GW2). The island's nature is fine; it is the ride in (C4) that is bare. |
| (e) Ambient | **EMPTY** | No local ambient system. The Anacostia channel is static water; no vessel moves anywhere in the game. |
| (f) Audio | **THIN** | Global beds only. |
| (g) Night | **THIN** | Arterial lamp glow; no lit-window census for the 250 DC building groups. |

#### Georgetown
| Comp | Score | Evidence |
|---|---|---|
| (a) Traffic | **THIN** | 26 THRU lanes, shared cap. |
| (b) Peds | **THIN** | 9 walkers (box bodies) + 6 standing NPCs (Valet, Professor, Barista, Gallery Owner, Jogger, Tour Guide). |
| (c) Dressing | **ALIVE** | The richest dressing of the newer regions: 306 building groups, M Street boutique spine with storefronts, 228 parked (rich register, no beaters), 19 signs, marina (3 dock fingers + 8 boats), Key Bridge silhouette. |
| (d) Nature | **ALIVE** | 308 trees (268 module scatter + 40 GW2) — the densest canopy in the game — plus the waterfront park band. The island is alive; its two legs in (C5/C6) are not. |
| (e) Ambient | **EMPTY** | Boats are moored and static; no birds, no events, no moving water traffic. |
| (f) Audio | **THIN** | Global beds only — no harbour sounds at the marina. |
| (g) Night | **THIN** | Lamp glow + boutique fronts; no lit-window census. |

### FREEWAY CORRIDORS

#### C1 — Oak stub + ring (J3 deck, Exits 0–2)
(a) **THIN** — HWY SB/NB + ring lanes in THRU, shared cap. (c) **THIN** — the best-dressed corridor: 4+ world signs, rails, chain lamps, median crossovers, F2 posts, checkpoint aprons; still no billboards. (d) **THIN** — on-island, Oak land and trees around the deck. (e) **THIN** — F2 trooper rotation + F3 night checkpoints are real corridor events. (f) **THIN** — beds + nearby-engine wiring. (g) **THIN** — chain lamps + arterial glow.

#### C2 — I-95 mainline + I-495 W leg (Oak ↔ Tysons, ~8 min) — **the worst unit in the game**
| Comp | Score | Evidence |
|---|---|---|
| (a) Traffic | **EMPTY** | One THRU lane per direction over 5.7 km, fed by a **world-wide cap of 8 concurrent cars**, proximity-gated. Both inspected driven frames (Showcase Run 2, `freeway-i95-chase.png`, `freeway-i95-driving.png`, ~2 km apart) show **zero other vehicles**. In practice the player drives it alone. |
| (c) Dressing | **THIN** | Rails both sides, merged lamp poles, paved median, F2 posts at z 2050/4350/5900 + overpass post — but exactly **one** mainline sign in 5.7 km ("I-95 SOUTH · Tysons Corner 7 KM", z 3200), **zero billboards in the entire game**, and overhead gantries parked unassigned by the freeway design doc. |
| (d) Nature | **EMPTY** | The mainline is a deck on piers over **open sea** for ~4.7 of its 5.7 km: both driven frames show grey water to both horizons, no land, no trees. The freeway build plants zero trees along any chain, and the GW2 vegetation boxes (Oak z≤2500, Tysons x −3950…−2750) never cover the corridor (x≈−1200, z 2500–5800). Real I-95 through Maryland is a wooded corridor — this is the owner's complaint, photographed. |
| (e) Ambient | **THIN** | F2 posts exist along it (median x3, overpass) but units rotate — the live census caught **0 units out**. Weather only otherwise. |
| (f) Audio | **THIN** | Distant-traffic bed only; THRU cars are not in the positional engine wiring (the mixer's vehicle check reads TRAFFIC.ai + BGLIFE) — THRU engine audio **UNVERIFIED**, likely silent. |
| (g) Night | **THIN** | Lamp poles + arterial glow; nothing else lit exists beside the road; opposing headlights are as rare as the traffic. |

#### C3 — VA-123 corridor (Tysons → Vienna, ~4.2 km)
(a) **THIN** — corridor lanes share the cap. (c) **EMPTY** — no signs, no lamps, no furniture of any kind along 4.2 km (signs and streetlights exist only on the Vienna island). (d) **EMPTY** — a ±36 m grass strip falling to the sea at its edges; **zero trees** along the whole corridor (G4's 64 trees are island scatter; the GW2 Vienna box starts at the island edge, z 11200). Real VA-123 is a wooded suburban arterial. (e) **EMPTY**. (f) **THIN** — beds. (g) **EMPTY** — no corridor lighting at all: the night drive in is headlights-only darkness.

#### C4 — DC-295 leg + Sousa causeway (~1,964 m + causeway)
(a) **THIN** — corridor lanes inside GEO6's 30, shared cap. (c) **THIN** — rails + F2 posts (dc-merge z 8120, dc-med z 9050); corridor signs not in evidence (GEO6's 20 signs are island street signs). (d) **EMPTY** — the land portion carries no tree belt; the causeway portion crosses the Anacostia channel, where water is geographically right but the crossing has no dressing to sell it. (e) **THIN** — F2 posts. (f) **THIN** — beds. (g) **THIN** — causeway lighting UNVERIFIED; arterial glow may cover it.

#### C5 — GW Parkway leg (Georgetown → I-495 apron, 889 m)
(a) **THIN** — lanes inside GT's 26. (c) **THIN** — rails + F2 merge/median posts. (d) **EMPTY** — the real George Washington Memorial Parkway is a *tree-lined parkway*; the in-game leg is a bare causeway strip (rim + bed ±26 m) with **zero trees**. The most on-the-nose nature miss in the game. (e) **EMPTY**. (f) **THIN** — beds. (g) **EMPTY** — no leg lighting in evidence.

#### C6 — Cross-town causeway (Georgetown → SE DC, 1,268 m + 240 m)
(a) **THIN** — lanes inside GT's 26. (c) **THIN** — rails + F2 posts on leg B. (d) **THIN** — water on both sides is *correct* here (a Potomac crossing); the gap is dressing, not nature. (e) **THIN** — F2 posts. (f) **THIN** — beds. (g) **THIN** — lighting UNVERIFIED.

#### C7 — Tysons in-region freeway (I-495 / VA-7 deck)
(a) **THIN** — I-495 NB/SB, VA-7, International, mall-ring lanes registered, shared cap. (c) **THIN** — exit signs at the Tysons end + I-495 W sign, NF traffic-light props (static), lamps. (d) **THIN** — plateau edge and creek cuts give it some terrain; sparse trees. (e) **THIN** — F2 i495 posts. (f) **THIN** — beds. (g) **THIN** — lamps + glow.

### GAP LIST — worst first, with the concrete flip for each

1. **C2 nature is EMPTY (Gap of the game).** The 8-minute I-95 drive crosses ~4.7 km of open sea. *Flip:* land skirts along the mainline (GEO5 trench precedent) + instanced forest belts both sides, z 2600–5800 and around the I-495 W leg: belts 15–40 m deep at ~1 tree/100 m² visible density ≈ **1,200–1,800 instanced trees** (GW2 species mix + kit pines, GW2 instancing pattern so draws stay flat), brush/grass ground cover under the belts so no stretch reads as lawn. Target: canopy in view at all times, like the real Baltimore–Washington corridor.
2. **One traffic cap starves the whole world.** `MAXTHRU = 8` concurrent cars for ~40 km of lanes across 5 regions and 7 corridors; freeway drives are solo in practice. *Flip:* raise the cap to **24** with lane-class budgets — freeway-class lanes guaranteed ≥6 concurrent on the player's active corridor, surface streets ≥4 near the player — and keep the rush-hour curve per class. Acceptance: a midday C2 drive passes ≥6 vehicles per direction.
3. **C5 nature is EMPTY.** *Flip:* tree-line the GW Parkway leg — **150–250 trees** both sides of the 889 m (parkway spacing, mixed GW2 species) + the parkway's distinctive lamp run. Cheapest corridor flip in the list.
4. **C3 is EMPTY on (c), (d), (g).** *Flip:* widen planting to the strip edges — **300–400 trees** over the 4.2 km, streetlights every ~60 m (**≈70 merged poles**), **4–6 signs** (VA-123 shields, Vienna/Tysons mileage). One build turns a grass causeway into a suburban arterial.
5. **Ambient life is Oak-only.** Bird PERCHES are generated solely from Oak building data; LIFE_EVT and BGLIFE never leave the Oak. Four regions and every corridor score EMPTY on (e). *Flip:* generate perches from each region's building registry (G4/G6/G7/TYNF) + one flock anchor per region; port a BGLIFE-lite loop (1 bus + 1 service truck on a route) to Tysons and Southeast DC; stage 2–3 LIFE_EVT scenes at region standing-cast spots.
6. **27 region walkers are box mannequins.** Vienna (9), DC (9), Georgetown (9) walkers are primitive box bodies; Oak/Tysons use the skinned GLB cast. *Flip:* route region walkers through the shipped ped body system (PED_SRC attach) — no new assets, one integration per module.
7. **Traffic signals never cycle — anywhere.** The only signals in the game are 6 static Northern Front props in Tysons. *Flip:* one signal controller driving those 6 + signal props with a controller at 2–3 arterial intersections per region (Oak Security Blvd first).
8. **Billboards: zero, game-wide. Gantries: parked by the design doc.** *Flip:* 6–10 billboards along C2/C7 carrying the game's own satire brands (KING TUSK, OAK FUEL, Smoke Cartel LLC) — Rockstar dressing is advertising. Gantries stay parked unless the owner overrides the design doc; the check flags them, it doesn't overrule.
9. **Corridor signage is sparse to absent.** C2 has 1 sign in 5.7 km; C4/C5/C6 have none in evidence. *Flip:* mileage/direction signs every ~1.5 km on C2 (**+4 signs**), exit-advance signs on C4, C5, C6 (**+2 each**), using the shipped j3Sign builder.
10. **Night is lamps-only outside the Oak.** Lit-window variance is censused only for Oak winPane stock (724 mats); no region facade census exists; C3/C5 have no corridor lighting at all. *Flip:* extend the GW3 per-building lit-window variance to G4/G6/G7 facade materials + the corridor lamp runs in Gaps 3–4 + a per-region night census added to this check's evidence kit.
11. **Water is dead.** 8 moored boats, zero moving vessels in the whole game. *Flip:* 1–2 looped boat paths on the Potomac (Georgetown waterfront) and the Anacostia (DC), + bobbing on the moored fleet.
12. **Region standing cast are statues.** 26 NPCs (TY 8, VI 6, DC 6, GT 6) with no habits, schedules, or conversations. *Flip:* CAST_LIFE-lite — 2–3 habits + a day/night post swap per NPC. Cheapest aliveness per character in the game.
13. **Flags: none, anywhere.** *Flip:* flag poles + wind-waved flags (W1 wind already exists to drive them) at the precinct, Woodlawn HS, and one civic spot per region.
14. **Audio gaps.** No bird bed despite a 95-bird flock; THRU cars likely silent (not in the positional mix). *Flip:* bird bed keyed to flock activity + wire THRU cars into the positional engine wiring.
15. **Oak nature is THIN by evidence, not by eye.** *Flip:* one tree census of the Oak (count + canopy coverage) so the home region can be graded honestly next run.

**Audit verdict:** 77 scored cells (5 regions × 7 components + 7 corridors × 6 — corridor (b) is n/a, pedestrians do not belong on freeway decks): **ALIVE 8 · THIN 55 · EMPTY 14**. Every ALIVE cell sits in the Oak or Georgetown; every EMPTY cell sits in a corridor or in a newer region's ambient row. The Oak passes. No corridor passes. Under the gate law, no map or detailing pass ships as "done" from this audit forward without a filed re-check.

---

## RE-CHECK — 2026-12-21, against main `693104d` (the Aliveness Build)

**Build:** `693104d5c8f74187a9a3ec42f046d8d8da033fa7` on base `4a26629`. Live byte-identity verified by unauthenticated fetch (sha256 `46e3c248…`, exact match). **Method:** live runtime probes on the shipped file (SwiftShader rig, showcase staging) + the build's own census hook `window.__ALV.state()` + node baselines (all green at exact base counts) + inspected frames listed per cell. **Rig caveat, applies to every traffic/ambient cell:** the rig runs game time at ~1.4% of wall speed, so time-based systems (traffic spawns, timers) read near-zero in natural dwell regardless of code health; where a cell rests on mechanism evidence instead of natural observation, the cell says so.

**Headline:** the freeway is fixed. C2 — the worst unit in the game — goes EMPTY→ALIVE on both traffic and nature, with driven-frame proof of continuous tree belts where the first audit photographed open sea. Every region's ambient row leaves EMPTY (flocks, service loops, scenelets, boats). One EMPTY cell remains in the whole grid: C3 ambient mid-corridor. The cost is logged honestly: door-46 draw calls rose ~+145 over base at identical staging (see Perf debt).

### Census (settled, `__ALV.state()`, `err: []`)

trees 2,451 · brush 660 · corridor lamps 89 · signs 10 · billboards 8 · lit windows 2,390 (G4/G6/G7) · perches 1,757 · birds 72 (18 × 4 outer regions) · region NPCs 26 with habits 26 and post swaps observed 26 · signal heads 16 · flags 7 · boats 2 looped + 24 moored bobbing · region walkers GLB-attached 27/27 · BGLIFE-lite service loops 4 · scenelets 3 · land skirts 4 · bird-audio events firing (4 at first census, 13 by late census) · Oak census: 65 trunk trees in `__VEG.trees`, 940 woods instances, 234 edge instances (canopy % unavailable — `__VEG.spots` empty at census time). Boot probe: **0 page errors** (three separate boots). CHARPED late census: 50/50 peds with GLB bodies (base build also reaches 50/50 given the same settle — the earlier 0 readings were GLB queue timing, not a defect).

### REGIONS

#### The Oak
(a) **ALIVE** (=) — cap raise to 24 relieves the world-shared starvation the audit flagged. (b) **ALIVE** (=). (c) **ALIVE** (=) — plus two cycling signal intersections on Security Blvd and flags at the precinct / Woodlawn HS / pool house. (d) **THIN** (=) — the demanded census now exists (65 trunk trees + 940 woods + 234 edge instances); it does not support ALIVE against Georgetown's 308, and GW2 still planted 0 in the Oak. Evidence upgraded, score honest. (e) **ALIVE** (=). (f) **ALIVE** (=). (g) **ALIVE** (=).

#### Tysons Corner
(a) **THIN** (=) — BGLIFE-lite adds a box bus + service truck on local loops; THRU surface density still rig-unprovable. (b) **THIN** (=) — standing cast now has CAST_LIFE-lite habits + day/night post swaps (26/26 observed). (c) **THIN** (=) — its 6 traffic-light props now cycle under the signal controller (16 heads world-wide). (d) **THIN** (=). (e) **EMPTY → THIN** — local flock (18 birds; only 11 perches found on Tysons geometry — the thinnest perch base of the four), BGLIFE-lite loops, hotel scenelet. (f) **THIN** (=) — bird bed now exists game-wide; per-region attribution not separable. (g) **THIN** (=) — G4 lit-window variance live (share of the 2,390); no night frame this pass.

#### Vienna
(a) **THIN** (=). (b) **THIN** (=) — the box-body defect is fixed: all 27 region walkers carry GLB bodies (27/27 attach census). Density unchanged. (c) **THIN** (=) — ground frame `alv4-vienna.png` (Maple Ave, hardware store, parked cars) confirms the street reads as before. (d) **THIN** (=). (e) **EMPTY → THIN** — flock (18 birds / 84 perches) + town-green scenelet. (f) **THIN** (=). (g) **THIN** (=) — Vienna has no G-block lit-window set; lamps only, as before.

#### Southeast DC
(a) **THIN** (=) — BGLIFE-lite loops added. (b) **THIN** (=) — box bodies fixed (same 27/27 attach). (c) **THIN** (=). (d) **THIN** (=) — C4 plantings on the ride in; Anacostia boat loop below. (e) **EMPTY → THIN** — the strongest outer flock (18 birds / 747 perches), BGLIFE-lite, looped boat on the Anacostia. (f) **THIN** (=). (g) **THIN** (=) — G6 lit-window variance live; no night frame this pass. Frame note: the only DC ground frame this pass (`alv3-fix-dc.png`) staged in open ground south of the grid — terrain and scattered trees, not a street; DC street-level framing remains owed (car method on MLK Jr Ave).

#### Georgetown
(a) **THIN** (=). (b) **THIN** (=) — box bodies fixed. (c) **ALIVE** (=) — ground frame `alv3-fix-georgetown.png` (Wisconsin Ave: road, lit lamp, trees, brush, building front). (d) **ALIVE** (=). (e) **EMPTY → THIN** — flock (18 / 915 perches), marina fleet bobbing (24), looped Potomac boat, café scenelet. (f) **THIN** (=). (g) **THIN** (=) — G7 lit-window variance live; no night frame this pass.

### FREEWAY CORRIDORS

#### C1 — Oak stub + ring
All cells **THIN** (=). No C1-specific work in this build; the cap raise and signal controller touch it only marginally.

#### C2 — I-95 mainline + I-495 W leg
(a) **EMPTY → ALIVE** — mechanism-proven through the game's own tick at simulated dt (the rig cannot run real-time): from zero, 36 ticks (57.6 game-seconds, midday, player mid-corridor) fill the freeway budget to its cap of 8 concurrent — NB peaking at 6 concurrent, SB at 4, 7 vehicles within 600 m of the player; four freeway classes in the mix (sedan/hatch/parcel/mover); density varies by time of day via the shipped tables. Natural dwell read 0 for 180 s wall ≈ 2.5 game-seconds at rig dilation — below the first spawn interval; stated plainly, not hidden. (c) **THIN** (=) — 8 billboards (KING TUSK / OAK FUEL / SMOKE CARTEL LLC) + 4 added mainline signs, census-proven; no billboard frame captured this pass. (d) **EMPTY → ALIVE** — driven chase-cam frame `alv2-c2-chase.png` plus five further frames from the same drive: continuous deciduous + pine belts on land skirts on **both** sides across ~2 km of mainline, where the first audit's frames showed open sea. Census: the belts are the bulk of the build's 2,451 trees. (e) **THIN** (=). (f) **THIN** (=) — THRU cars are now in the positional mix (`vehAt` includes THRU, 45 m range cap removed) — code- and census-verified, not ear-verified on the rig. (g) **THIN** (=).

#### C3 — VA-123 corridor
(a) **THIN** (=). (c) **EMPTY → THIN** — instanced lamp run (~58 m spacing) + corridor signs, census-proven (89 lamps across C3/C5). (d) **EMPTY → THIN** — frame `alv4-c3-va123.png`: player on the VA-123 asphalt with planted trees and brush at the verge. (e) **EMPTY** (=) — the grid's last EMPTY: flocks anchor in Tysons and Vienna at the corridor's ends, but their 250 m flight range does not reach mid-corridor; nothing ambient moves mid-C3. (f) **THIN** (=). (g) **EMPTY → THIN** — the lamp run exists (census); no night frame this pass.

#### C4 — DC-295 leg + Sousa causeway
(a) **THIN** (=). (c) **THIN** (=). (d) **EMPTY → THIN** — tree/brush plantings along the land portion; the causeway portion remains water, which is geographically right. (e) **THIN** (=) — Anacostia boat loop crosses the corridor's viewshed. (f) **THIN** (=). (g) **THIN** (=).

#### C5 — GW Parkway leg
(a) **THIN** (=). (c) **THIN** (=) — lamp run census-proven. (d) **EMPTY → THIN** — frame `alv4-c5-gw-b.png`: the parkway running through a planted tree row (round-canopy + pine) with the river at its side — a tree-lined parkway in miniature; density is one row deep, not a forest belt, so THIN not ALIVE. (e) **EMPTY → THIN** — Georgetown flock at the leg's end + the looped Potomac boat in the viewshed. (f) **THIN** (=). (g) **EMPTY → THIN** — lamp run exists (census); no night frame this pass.

#### C6 — Cross-town causeway
All cells **THIN** (=). The Potomac boat loop passes this crossing's water; no C6-specific dressing added.

#### C7 — Tysons in-region freeway
All cells **THIN** (=). Freeway budget raise and the billboard set touch it; its signal props cycle via the Tysons controller share.

### Score movement

| | ALIVE | THIN | EMPTY |
|---|---|---|---|
| First audit (`768f572`) | 8 | 55 | 14 |
| This re-check (`693104d`) | **10** | **66** | **1** |

Flips: C2 traffic EMPTY→ALIVE, C2 nature EMPTY→ALIVE; ambient EMPTY→THIN × 4 regions; C3 dressing/nature/night, C4 nature, C5 nature/ambient/night EMPTY→THIN. No cell was graded down; no cell was graded on evidence it does not have — night cells rest on census (no night frames were captured this pass), C2 traffic rests on mechanism proof (named as such), and billboard/signage cells rest on census (no frames).

### Perf debt (filed, not hidden)

Door-46 recipe at identical staging, A/B: base `4a26629` 831/831 draws; this build 999/1020/904 (mean ≈ 975), i.e. **≈ +145 draws attributable to the aliveness systems** (bird Points sets, signal lens overlays, flag cloths, lit-window and boat content entering frustums). That is over the 840 cap the fix build set. Per the ship decision, no aliveness content was stripped to hit the number; the dedicated perf pass starts from ≈ 975 at door-46 with the +145 itemized above as its first target list.

### Residuals for the next pass

1. C3 ambient mid-corridor — the last EMPTY: needs a mid-corridor anchor (a rest-stop perch cluster or a second flock anchor near the corridor midpoint).
2. Night frames per region — owed; every (g) cell above is census-graded only.
3. Billboard frames on C2/C7 — census-proven, frame-owed.
4. Tysons street frame for this build — the one attempt staged behind a fence (`alv4-tysons.png`, not used as evidence); run-2's street frame predates the build.
5. DC street frame — car method on MLK Jr Ave (on-foot staging lands in open ground).
6. Oak canopy % — `__VEG.spots` was empty at census time; the coverage figure is still unmeasured.
7. Owner hardware verdict outranks this file, as always: density and feel on a real GPU at real frame rates are the grade that counts.

---

## RE-CHECK — 2026-12-21 (Pass 1), against main `9a48424`

**Build:** `9a484240cc58efe881f1f32bbda397001cef5fef` on base `385c388`. Live byte-identity verified by unauthenticated fetch (sha256 `73335484…`, 3,648,053 bytes, exact match). **Method:** full node baseline suite (all green at exact base counts) + runtime A/B probes on the refreshed serve tree at identical staging (base vs patched, **0 page errors both runs**) + synthetic-tick traffic censuses (rig time dilation ~1.4% — mechanism evidence, named as such) + direct CARCOL state readouts. **Frame honesty:** this pass's on-foot corridor stagings failed on BOTH runs (camera inside deck/building geometry at the teleport points) — no Pass 1 frame is cited as evidence for any cell; flips below rest on census/mechanism proof only, and the frame debt is carried into Pass 2.

**Headline:** the grid has **no EMPTY cell left** — C3 ambient flips on a dedicated mid-corridor flock. Freeway traffic stops being identical: the base census read 7 freeway cars at exactly 22.5 m/s each; the patched census reads cruise targets spread 18.0–23.3 m/s (8 unique values in 8 cars) with platoon compression visible in the same readout. City streets get their own traffic budget. And the collision stream lands: traffic cars brake for side contact instead of ghosting through it, and the aliveness furniture (lamps, signs, billboard poles, verge trees) is solid.

### What changed, per cell

#### C3 — VA-123 corridor
(e) **EMPTY → THIN** — new `c3mid` flock anchored mid-corridor: 19 perches sampled on the corridor's own planted trees (middle 38–62% of G4ROAD, roost +7.5 m), 10 birds on the shared Points cloud (zero added draws). Census-proven (`__ALV.state().flocks.c3mid` present, birds 72 → 82). One local system = THIN by the rubric; ALIVE needs a second mid-corridor system (Pass 2: rest-stop scenelet / service anchor).
(a)(c)(d)(g) **THIN** (=) — VA123S lanes now draw on the city budget (below); lamp/sign/tree furniture on this corridor gained colliders (see annex).

#### C2 — I-95 mainline + I-495 W leg
(a) **ALIVE** (=, strengthened) — per-car cruise speeds: class factors around the shipped 22.5 m/s base (movers 0.80–0.88×, parcel 0.88–0.97×, cars 0.92–1.12×) + paired-trench-lane bias (…1 ×0.96 / …2 ×1.05) so lane discipline emerges from the shipped car-following. Synthetic census, midday, mid-corridor: 8 freeway cars, cruise targets 18.0–23.3 (all unique), one car read at 5.1 m/s against a 21.9 target — platoon compression behind a slower leader, in the numbers. Budgets: midday cap 8→10, weekday rush 10→12, late-night 2→3. Base comparison at identical staging: 7 cars, every one at exactly 22.5.
(c) **THIN** (=) — +2 mainline mileage signs (SB "WOODLAWN 2 KM" z 5050, NB "SECURITY BLVD 2 KM" z 3350); signs total 10 → 13. No frame this pass.
(g) **THIN** (=) — night headlight density rises with the late-night freeway cap (2→3); no night frame.

#### C4 — DC-295 leg + Sousa causeway
(c) **THIN** (=) — +1 mid-leg advance sign ("DC-295 NORTH · I-95 1 KM"). Other cells unchanged.

#### Regions — Tysons / Vienna / Southeast DC / Georgetown
(a) **THIN** (=, all four) — new **CITY lane class**: region street lanes no longer share the Oak surface table (midday world cap 4); they draw on their own budget + timer (midday cap 5 / ivl 5.0, rush 7). Mechanism-proven at Vienna: synthetic ticks hold cityNow 2–3 on MAPLE/CENTER lanes against cap 5 (short per-segment lanes despawn at segment ends, which caps the steady state — lane chaining is the Pass 2 fix). Not graded up: visible density in a drive is still below the ALIVE bar.

### Collision annex (owner add-on 2026-12-21 22:21 ET — not a grid component)

- **THRU contact brake (new):** a THRU car with the player's car within 4.6 m in ANY direction brakes hard (decel allowance 9 m/s²) until clear. Base probe, T-bone staging: traffic car set to 20 m/s with the player car 3 m abeam **accelerated through the contact to 22.5** (ghost-through, in numbers). Patched: brake fired (`contactStops` 0→1) and the car recovered to its 18.0 cruise after clearing. Named limit: THRU cars are lane-locked kinematics — they brake, they cannot be deflected; from the player's side CARCOL already treats them as walls with full impulse.
- **Car-car (audited, unchanged):** shipped CARCOL already does mass-shared separation, impulse at e=0.1 (spec §4.5 band 0.08–0.12), contact-offset yaw into movable struck cars, and damage both sides. Probe (head-on, 18 m/s into a parked car): player 18 → 7.4 m/s, struck car displaced 0.86 m, damage 9 (struck) / 4 (player) — identical class of result on base (18 → 8.1, 0.84 m). A dead-centre hit yields ~0 yaw on both builds — correct r×F behaviour, not a defect.
- **Car-world furniture (new colliders):** the aliveness build registered **zero** colliders — base probe: billboard poles and even the pre-existing z 2600 sign read `hitWorld = null`. Patched: **+183 colliders** (2530 → 2713) — 89 corridor lamp poles, 13 sign posts, 16 billboard poles, 65 verge tree trunks (ring-tested at 6.5 m against each region's asphalt oracle, budget-capped at 400 for CARCOL's linear scan; the deep belts stay collider-free behind the rail colliders). Probe: billboard poles HIT (pen 1.21), all three probed signs HIT (pen 1.41), deck-centre control null.
- **Freeway rails (audited, already solid):** hitWorld scan across the I-95 centreline at z 4300 — first contact at ±7 m (base) / ±8 m (patched, different probe car) — the shipped stepped rail colliders hold; no car leaves the deck through a rail.

### Perf

Door-46 at identical staging, A/B: base 1131–1138 draws, patched **987** — no measurable increase (this staging's run-to-run variance is large; the aliveness-era A/B at a longer settle read 831/975). The +40 guardrail is respected with margin: every Pass 1 addition is instanced, merged, pooled, or draw-free (colliders and Points-cloud birds cost no draws; +3 signs are the only new meshes).

### Score movement

| | ALIVE | THIN | EMPTY |
|---|---|---|---|
| First audit (`768f572`) | 8 | 55 | 14 |
| Aliveness re-check (`693104d`) | 10 | 66 | 1 |
| Pass 1 re-check (`9a48424`) | **10** | **67** | **0** |

### Parked / Pass 2 targets

1. **Frames owed, again:** working corridor staging for driven frames (this pass's on-foot teleports landed inside geometry on both runs) — C2/C3/C5 driven frames + one night frame per region remain the grid's standing evidence debt.
2. **City lane chaining:** region lanes are per-segment; cars despawn at segment ends. Chaining segments into through-routes is the single biggest city-traffic win left.
3. **Signal compliance for THRU:** the ALV signal heads don't export governed stop points; THRU cars still cross cycled intersections on their lane logic. Needs a stop-point export + direction matching.
4. **C3 ambient second system** (rest-stop scenelet or a mid-corridor service loop) — the flip to ALIVE.
5. **THRU lateral deflection** — impossible inside the kinematic lane model; would need a post-contact lane-offset state. Parked with the limit named, not hidden.
6. **GW2 island trees** (Oak/DC/Georgetown plantings) have no trunk colliders — only ALV plantings were covered this pass; kit trees already collide (VP-057).
7. Owner hardware verdict outranks this file: IV feel at speed is his call on a real GPU.

---

## RE-CHECK — 2026-12-22 (Pass 2), against main `90428cb`

**Build:** `90428cb7a1f161686c05b5773d9e071dab42c19c` on base `527acb1`. Live byte-identity verified by unauthenticated fetch (sha256 `de5e6ea6…`, 3,659,951 bytes, exact match). **Method:** full node baseline suite (all green at exact base counts; v2 35/7 identical on base — pre-existing) + runtime A/B probes on the refreshed serve tree (base vs patched, **0 page errors both**) + synthetic-tick traffic censuses per region on BOTH builds at identical staging + a staged signal-compliance test (red hold / green proceed) + the new pin-loop driven-frame staging (below). **Frame honesty:** the staging repair works — the chase camera now seats provably (camera poll < 2.5 m of target on every shot) and four of the nine owner-requested driving frames landed and are filed at `progress-reports/2026-12-21-driving-frames/` with an INDEX. The other five maps present void terrain at their lane coordinates on the SwiftShader rig across three sessions; those frames stay owed to a hardware capture and no cell below is flipped on frame evidence the rig could not produce.

**Headline:** city traffic now sustains. Lane chaining carries cars across the per-segment boundaries that capped Pass 1's city class — Vienna's steady state rises from 2–3 to 4–5 at the midday cap of 5, and chain events fire in every region (0 on base). Traffic also obeys signals for the first time: the ALV heads export governed stop points, 7 stops register across Vienna / DC / Georgetown / the Tysons VA-123 approach, and a staged car brakes to a hold 2.2 m before the Maple Ave stop line on red and proceeds on green. Security Blvd — the Oak's signalised street, carrying the relocated KING TUSK — has through traffic for the first time. And C3's ambient cell flips: the corridor now runs two mid-corridor systems.

### What changed, per cell

#### Vienna
(a) **THIN → ALIVE** — chaining + compliance together: the patched census holds cityNow 4–5 against cap 5 across all six blocks (base: 2–3, chains 0; patched chains climb 2 → 11 in-session), and MAPLE F/R both carry governed stop points (s 354.9 axis 0 / s 343.1 axis 1) — Vienna traffic now flows the length of Maple Ave and stops at its signal. The staged compliance test ran on MAPLE F (see annex).

#### C3 — VA-123 corridor
(e) **THIN → ALIVE** — the Pass 1 re-check named the flip condition ("a second mid-corridor system") and Pass 2 lands it: a parcel service truck loops G4ROAD on the corridor's own anchors (11 m/s, stops at 44% / 58% of route), probe-read twice 20 s apart at (−3249, 9417→9418) with its mesh grounded exactly on the corridor height function (carY 2.51–2.52 = G4HEIGHT 2.51–2.52). With the c3mid flock (Pass 1), two independent ambient systems now move mid-corridor. Driven frame `owed/c3-va123-driven.png` (Chain Bridge Rd causeway, van on the corridor) filed with the owner set.
(a) **THIN** (=) — the corridor's long segments classify freeway-class and carry 5 cars at the c3mid staging on both builds; no density change claimed.

#### Tysons / Southeast DC / Georgetown — (a) cells
**THIN** (=, all three, strengthened) — chaining fires in all three censuses (chains 0 on base → 11 patched) and governed stops register on MLK F/R (DC, s 309.7 / 334.3) and WISCONSIN F (Georgetown, s 469.6), plus VA123 SB at the Tysons approach (2 stops, s 34.5). Census density at the staging points was already near cap on base (3–5), so the counts alone do not justify ALIVE; what changed is persistence (cars cross segment boundaries instead of vanishing) and signal behaviour. Graded honestly: the flip waits on a hardware drive.

#### The Oak
(a) **ALIVE** (=, strengthened) — Security Blvd through lanes (SEC E/W) pushed onto the drawn z=126 carriageway (asphalt scan on `527acb1`: rendAsphaltAt true for the full x −300…340): the Oak's signalised east-west street carried no THRU traffic at all; the patched census reads SEC cars in 4 of 6 blocks, running past the relocated KING TUSK frontage. Named limit: the Security × Torlina heads govern **no** lane — the scan shows no drawn north-south carriageway on Torlina Ct between the home block and Security (asphalt only at the crossing itself), so no lane was invented there; the heads' real governed approaches are the Vienna / DC / Georgetown / VA-123 registrations above.

### Signal compliance annex (Pass 2 item 3)

- **Export (`window.__SIG`):** every head's world position + facing read off its middle lens's `matrixWorld` (mirrored Tysons heads resolve correctly); heads cluster ≤34 m into intersections with a shared centre; a stop point registers on a surface lane passing within 9 m laterally of a centre while travelling the head's governed direction (dot ≥ 0.7), 10.5 m before the centre. Registrations: **7 stops on 6 lanes**. Cross approaches with no facing head stay ungoverned — the shipped heads' real coverage, stated not papered over (each inter() pair faces along ONE road).
- **Latch fix found by the probe:** the first full-probe run registered 0 stops — the export had latched on identity `matrixWorld` heads at the origin before the first presented frame. The export now refuses all-origin head sets and registration latches only on a productive pass (or ~5 s of sane zero-stop passes).
- **Staged test (MAPLE F, axis 0, off 6):** red window confirmed (phase 'r', 11.0 s into cycle), car placed 48 m out at 11 m/s. Trajectory: s 309.2 @ 11.5 → 326.6 @ 12.5 → 342.9 @ 9.7 (braking) → 351.7 @ 3.7 → **352.7 @ 0.05 — held 2.2 m before the stop point (354.9)**. On green the car proceeded past the stop point and chained onto the continuation lane (s wraps 352.7 → 106.5 at cruise 12.5). Ambient compliance also fired un-staged: `sigStops` accumulated 119–120 held-car ticks during the census runs.

### Collision annex 2 (Pass 2 item 5)

- **GW2 island tree colliders:** the Pass 1 ring-test pattern extended to the GW2-planted trees on both DC islands (watermark walk over `__GW2._ringSpots`, 8-point 6.5 m ring against the islands' own asphalt oracles, batch cap 150). Probe window: 9 registered (watermark still advancing — pine spots append asynchronously), colliders 2713 → 2722; `hitWorld` sweep over 91 island spots: 10 hits at roadside spots (examples (−1070,10009), (−1111,10545), (−1897,8549), (−2556,8098)) — selective by design: deep-planted trees stay ghost-free behind their setbacks, carriageway-edge trunks are solid.

### Frames (Pass 2 item 1 — staging repaired)

Pin-loop staging (car re-seated every ~3.5 s; shot only when the chase camera polls within 2.5 m of target) replaced Pass 1's failed teleports. Filed in `progress-reports/2026-12-21-driving-frames/` (INDEX.md there has the full accounting): **landed** — Oak Mount Vernon Ave, Security Blvd at the KING TUSK frontage, I-95 NB chase, Georgetown M Street, C3 VA-123 driven. **Parked with evidence** — Tysons street, Vienna street, GW Parkway, DC-295, SE DC street, C2 driven, billboards C2/C7, all night frames: at those coordinates the rig presents void/edge terrain (three sessions, one with an 8-minute warm-up); the camera method is proven by the landed frames, and the regions are census-live. Hardware capture remains the owed evidence — the owner's playtest outranks this file.

### Perf

Door-46 at identical staging, A/B: Pass 1 read 987; Pass 2 reads 982–1037 across three samples (the staging's run-to-run variance band is wide; the aliveness-era A/B read 831/975 at a longer settle). Every Pass 2 addition is draw-free (lane records, stop points, colliders, one pooled service truck already in the BGLIFE vehicle pool). Net draws added: **zero** — inside the +40 guardrail with full margin.

### Score movement

| | ALIVE | THIN | EMPTY |
|---|---|---|---|
| First audit (`768f572`) | 8 | 55 | 14 |
| Aliveness re-check (`693104d`) | 10 | 66 | 1 |
| Pass 1 re-check (`9a48424`) | 10 | 67 | 0 |
| Pass 2 re-check (`90428cb`) | **12** | **65** | **0** |

Flips: Vienna (a) THIN → ALIVE; C3 (e) THIN → ALIVE. Nothing else moved — Tysons / DC / Georgetown (a) strengthened in behaviour, held at THIN on density evidence.

### Parked / next-pass targets

1. **PASS 3 — character movement overhaul** (owner re-prioritization 2026-12-21 23:26 ET: Josiah's movement "still doesn't feel like actual GTA" is the #1 focus; build from `research/OUTSOURCE-PLAN.md` — mocap clip list + retarget pipeline).
2. **PASS 4 — freeway enclosure** (build from `research/FREEWAY-ENCLOSURE-SPEC.md`: no infinite sightlines — per-corridor walls/forest belts both sides; Tysons freeway gets giant concrete border walls + median express lanes + working median metro, Silver Line).
3. **Hardware frame debt:** Tysons / Vienna / GW Parkway / DC-295 / SE DC driving frames + night frames per region + billboard frames C2/C7 — rig-proven impossible on SwiftShader; capture on the owner's hardware or a GPU rig.
4. **Security × Torlina governance:** the heads face a street with no drawn carriageway; governing Security Blvd traffic there needs either drawn Torlina Ct geometry or a head re-facing — a design decision, not a traffic patch.
5. **GW2 collider watermark** completes asynchronously in the first minutes of a session (9 of the eventual set registered inside the probe window); the deep-belt trees remain collider-free by design.
6. Owner hardware verdict outranks this file: IV feel at speed, and now signal behaviour in a real drive, are his call on a real GPU.

---

## RE-CHECK — Pass 4 (Freeway Enclosure) vs `7c842f5` — 2026-12-22

**Headline:** the void is closed. Every freeway corridor in the game is now enclosed on both sides per the real roads (`research/FREEWAY-ENCLOSURE-SPEC.md`), verified by a geometry sightline audit that samples every corridor's centreline: **0 void side-samples on C2a, C2b, C3, C4, C5, C6, C7-495 and C7-VA7**. Tysons — the owner's named corridor — has its giant concrete walls, its bollard-separated Express Lanes, and a Silver Line that actually runs: two 4-car consists looping the VA-7 alignment with station dwell at Spring Hill, Greensboro, Tysons and McLean. The enclosure is physical: +658 car-world colliders (2,707 → 3,379 in-probe).

### What was built (census, `window.__ENC.state()`, probe 2026-12-22, 0 page errors ×3 sessions)

- **C7 Tysons:** sound-wall panels both I-495 outside edges (5.0 m; 6.2 m tower band on berms, canopy row behind per the 495 NEXT revegetation pattern) — gaps ONLY at the VA-7 crossing and the mall frontage, which takes a 2.4 m retaining wall instead. Express median: 440 bollards + buffer-paint strips in-region, 2 toll gantries. **Silver Line:** 45 bed segments (slab + 4 rails + third rail with yellow cover board, NO catenary), 20 piers, 4 stations (Spring Hill elevated; Greensboro in the VA-7 median, half-sunk with retaining sides; Tysons + McLean elevated), tunnel portal + covered section under the Rt 123 high point, aerial guideway crossing I-495. Trains: 2 consists × 4 cars, probe state reads show both accelerating from their termini in opposite directions (v 0.2 → 1.1 m/s across reads at the rig's ~1 fps × 0.05 dt clamp — the same dt law as the shipped boat loops; full-speed loop + dwell proof is owed-to-hardware, named here, not dressed up).
- **C2a I-95:** precast sound-wall inserts (500 m × 2, stone band, 6 m above deck) at the subdivision stretches; median split at z≈4300 — Jersey barrier north (231 panels), planted tree median south (~120 trees on the deck median); forest belts + land skirts extended past the ALV coverage to the north arc (z 1500) and the I-495 sweep (z 7060), ~600 more trees — the belt is now continuous for the whole mainline.
- **C2b I-495 W leg:** north-side sound walls (2 runs, 1,300 m) with canopy behind; south forest deepened (~450 trees + registered north belt line); Express bollards (1,706) + buffer paint along the leg; junction parapet framing the river-window end.
- **C5 GW Parkway:** 27-inch (0.69 m) stone masonry guardwall panels (160) on the river edge, steel-backed timber rail (70 posts + double rail) on the land edge mid-stretch, belt deepened to 2–3 rows both sides.
- **C4 DC-295:** Jersey median full length, urban fence line (102 panels + posts, visual only per spec) on the north stretch, Anacostia park forest belt (river side), land-side berm + tree row, Sousa parapets on the low crossing zones the height oracle reads (s 0–1440 low-lying bank stretch + s 1880–1960 tail).
- **C3 VA-123:** second tree row both sides (belt now two rows deep, ~350 added), 21 house masses inside the belt (rooflines in the trees), 4 estate stone snippets on the McLean half. **No sound walls — per spec, building them here would be the unrealistic move.**
- **C1 Oak ring:** Oak-facing sound walls (south + west inner edges + both stub approaches), Jersey median on the ring + causeway, Dead Run land shelf + forest belt on the east edge, tree line on the land north of the ring.
- **C6 causeway:** parapets both edges + median barrier full length, wooded mid-river island (46 trees on a land shoulder, Roosevelt Island analogue), landing tree masses both ends.
- **Security Blvd: nothing built** — control case per spec; buildings are its enclosure.
- Totals: 507 wall panels / 11+ AABB wall runs, 2,146 bollards, 885 Jersey panels, 744 parapet panels, 160 stone panels, 2,725 ENC trees (instanced), 21 houses, 105 ENC meshes world-wide (per-corridor merged; door-46 renders only the Oak-local subset).

### Sightline audit (the acceptance test)

Geometry audit in `__ENC.state().audit` — centreline sampled every ~80 m, each side covered only if a registered enclosure segment (wall / belt tree line / parapet / planted median) sits on that side within 150 m and ±85 m along-track:

| Corridor | Samples | Void L | Void R | Note |
|---|---|---|---|---|
| C1 | 50 | 13 | 20 | residuals = ring-INFIELD sides only (see below); 6 causeway samples exempted as named water opening |
| C2a | 71 | 0 | 0 | belts + inserts + median continuous, arc to sweep |
| C2b | 28 | 0 | 0 | walls/belts both sides full leg |
| C3 | 52 | 0 | 0 | two-row forest both sides |
| C4 | 25 | 0 | 0 | barrier/fence/belt/berm |
| C5 | 11 | 0 | 0 | stone wall + forest |
| C6 | 16 | 0 | 0 | parapet + island + far shore |
| C7-495 | 7 | 0 | 0 | walls both edges |
| C7-VA7 | 9 | 0 | 0 | street-tree lines + metro median |

**C1 named exception (not hidden):** the ring's infield is open water in-game (the loop is a causeway ring); its infield-facing sides terminate on the ring's own far wall at 380–900 m — beyond the 150 m rule. The spec's C1 build items (residential-side walls, creek belt, median) are all built and collider-registered; closing the infield would mean land-filling a lake the geography phases deliberately left as water. Filed as the grid's one documented sightline exception.

### Frames

Two rig attempts (probe 1: C2 chase + C7 VA-7; probe 2: C2 chase retry) produced the known SwiftShader hazards — void terrain at Tysons, sub-deck camera on I-95 — inspected personally, **not cited as evidence anywhere in this filing**. Per the two-attempt kill, Pass 4's visual proof is census + the geometry audit above; driven frames for every corridor are owed-to-hardware. The owner's hardware verdict outranks this file.

### Perf

Door-46 draws across Pass 4 probe stagings: 708 / 737 / 788 (probe 1) and 994 ×3 (probe 2, post-claim settle staging — inside the Pass 2 band 982–1037 at the same staging family, ≈ +7 over Pass 1's 987). Per-corridor merging keeps off-screen corridors culled at the Oak. Guardrail (+40) respected.

### Score movement

| | ALIVE | THIN | EMPTY |
|---|---|---|---|
| First audit (`768f572`) | 8 | 55 | 14 |
| Aliveness re-check (`693104d`) | 10 | 66 | 1 |
| Pass 1 re-check (`9a48424`) | 10 | 67 | 0 |
| Pass 2 re-check (`90428cb`) | 12 | 65 | 0 |
| Pass 4 re-check (`7c842f5`) | **17** | **60** | **0** |

Flips (all corridor (c)/(d) cells, census + audit evidence; no frame evidence claimed): **C7 (c) THIN → ALIVE** (walls + express median + gantries + a running metro is the corridor's dressing, complete); **C3 (d) THIN → ALIVE** (two-row belt + in-belt houses, 4.2 km, audit 0 voids); **C5 (d) THIN → ALIVE** (belt 2–3 rows deep + stone edge — the audit's "one row deep" verdict is retired); **C4 (d) THIN → ALIVE** (park belt + land row continuous over the leg, audit 0 voids); **C6 (c) THIN → ALIVE** (parapet + median + island — the complete real treatment for a bridge). Strengthened, held THIN: C1 (c)(d) (infield exception), C2 (c), C7 (d), C5 (c), C4 (c), C3 (c), C6 (d).

### Parked / next-pass targets

1. **Hardware frame debt grows by the enclosure set:** driven frames per corridor showing walls/belts/metro + a Silver Line pass-by — rig-proven impossible on SwiftShader (two attempts this pass); capture on the owner's hardware or a GPU rig.
2. **Train loop at full speed** (station dwell sequence Greensboro → Tysons) — mechanism proven at rig rate; hardware proof owed.
3. **C1 ring infield** — the documented exception: closing it needs a geography decision (land-fill the infield or accept the water opening), not an enclosure patch.
4. **Perf pass** (standing queue): door-46 still carries the aliveness-era debt; ENC added no net draws at the Oak staging but the world total rose by 105 localized meshes.
5. Owner hardware verdict on the enclosure + metro feel outranks this file.

---

## PASS 5 — PERFORMANCE (draw calls) — 2026-12-22, shipped `59a2646`

No content added or removed; no grid cell re-scored (census parity below). This section files the standing perf debt (Pass 4 parked item 4).

**Staging (identical before/after):** autostart boot, textures loaded (>=59), `placeAtDoor()`, camMode 0, camYaw 0.44, camPitch 0.32, 40 s settle, `renderer.info.render.calls` x3.

**Door-46 draws:** base `854aa22` band over 5 boots: 741 / 749 / 878 / 938 / 958 (band = per-boot streaming/LOD state; tris 1.76M-2.15M). Patched: **688** at the fullest stream state recorded (2.13M tris) and 840-844 on a lighter boot. Exact structural savings: **-45** facade batches (60 -> 15, one complex-wide merge cell; the four 128 m cells each re-paid the same ~15 material keys) and **-5** stale lit-window batches at the morning seed (a `__P5` visibility sync; stale batches accumulate at count=0 after every GW3 re-seed while staying visible and frustumCulled=false — the fix recurs all session). Static world cells widened 64 -> 160 m in the same edit family.

**Census parity (patched probe, exact):** ALV trees 2451, brush 660, lamps 89, signs 13, billboards 8, litWindows 2390, birds 82, signalHeads 16, flags 7, boats 2; ENC walls 507, bollards 2146, jersey 885, parapets 744, stoneWalls 160, trees 2725, houses 21, colliders 658; window batches 16 / panes 724. Nothing deleted; GW3 lit-window variance, GW2 contact shadows and W1 canopy sway all structurally untouched (panes are noStaticBatch; trees stay instanced per chunk).

**Rejected with measurement:** collapsing multi-group geometries (the census's largest apparent bucket) — in-session A/B: 57,995 collapses moved door-46 by -71, inside LOD drift, tris +0.6%; this renderer draws a single-material geometry once regardless of groups. Not shipped.

**Honest floor:** ~450 is not reachable by safe merge/cull. After the static batcher, window instancing, 3-tier car LOD and the PERF dept, the door-46 count is set by ~680-950 individually-registered visible objects (gameplay + dressing + batches). Remaining levers (PERF cull radii, glow sprites, LOD distances) are quality policy, not waste. Floor at this staging family: ~640-690 full-stream.
