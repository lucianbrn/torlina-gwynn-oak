# GRAND THEFT DMV — DC EXPANSION DESIGN (Maps 1 + 2)

Written 2026-12-21, on Lucian's order (2026-12-20 17:42 ET): *"southeast dc"* +
*"add a rich part too"* + *"only 2 dc maps"*.

**THE CAP IS LAW: DC gets exactly TWO maps. No third DC map is designed,
planned, or implied by this document.**

| Map | Place | Status |
|---|---|---|
| DC Map 1 | **Southeast DC** — Anacostia / east of the river | THIS BUILD |
| DC Map 2 | **Georgetown** — the rich side | Later build (design below) |

Grounding: `EXPANSION-DESIGN.md` (canon — wins conflicts),
`research/FREEWAY-ONLINE-DESIGN.md` (fade-gate pattern + DECISIONS LOCKED
2026-12-19), `geography/SCALE-PLAN.md` (Tier F freeway / Tier L local pacing),
and the shipped GEO PHASE 4 (Vienna) module, whose integration pattern both DC
maps follow: a PURE oracle block (height/asphalt) hooked into
J3HEIGHT/J3ASPHALT/J3SURFACE by one line each, everything else runtime
registration (J3RECTS / J3NET / J3EXITS / __MAPS), shipped systems only
(THRU lanes, makeCar parked fill, peds walkers, buildNPC standing cast).

---

## 1. MAP 1 — SOUTHEAST DC (this build)

### 1.1 The place

Southeast DC is the city east of the Anacostia River: Anacostia itself, the
South Capitol corridor, Pennsylvania Ave SE climbing toward Capitol Hill's
back side, and the Navy Yard riverfront. Its character is the opposite of
Tysons' glass office park and Vienna's small-town main street: **dense brick
rowhouse fabric, corner stores and carryouts, churches on every other block,
a working riverfront, and one big ballpark mass by the water.** It is not a
reskin of the Oak — the Oak is suburban apartment slabs on a garden complex;
Southeast is attached urban rowhouses on a tight grid with a diagonal main
street (MLK Jr Ave) cut through it.

Real anchors (compressed to the game's fabric, Tier F/L pacing as shipped):

- **The Anacostia River is the island's WEST edge** — a dredged channel cut
  through the terrain, water at sea level, with Anacostia Park's green bank
  on the city side. Nothing of Southeast exists west of the river except the
  far bank itself (Buzzard Point): two warehouse silhouettes across the
  Sousa Bridge, barriered — flavor, not a destination, not a gate.
- **Pennsylvania Ave SE crosses the river on the Sousa Bridge** (the real
  John Philip Sousa Bridge carries Pennsylvania Ave) — a causeway land
  bridge in the Vienna-approach pattern, so the avenue is one continuous
  street from the far bank to the island's east edge.
- **South Capitol St** is the N–S spine: the freeway leg lands on it at the
  island's north edge and it runs the island's full depth, past the ballpark.
- **MLK Jr Ave SE** is Anacostia's main street, a NE diagonal with the
  corner-store fabric and the Metro station.
- **The ballpark** (Nationals Park's real seat, on South Capitol by the
  river) is a single big stadium mass — the region's landmark silhouette.
- **Anacostia Station** (Green Line) sits on MLK by Good Hope Rd.

### 1.2 Geometry (world coords, as built)

- Island bounds **G6B: x [−2050, −350], z [9850, 11050]** (1700 × 1200 m) —
  open water on all sides; Vienna is 2.3 km west at the same latitudes,
  Tysons 3.5 km northwest; nothing shipped is within 800 m.
- River channel centreline from (−1850, 9850) to (−1780, 11050); the bed
  dives to −24 (below the −19.5 sea) inside ±55 m of the centreline, except
  where the Sousa Bridge causeway segment holds it at plateau height.
- Streets (G6VROADS): `scapitol` (South Capitol St, w 7), `penn`
  (Pennsylvania Ave SE incl. the bridge extension west, w 6.5), `mlk`
  (MLK Jr Ave SE diagonal, w 6), `goodhope` (Good Hope Rd SE, w 4.5),
  `wst` (W St SE, w 4), `riverwalk` (Anacostia Dr riverfront, w 4.5).
- Terrain: plateau ~2.6 m with the shipped sine-relief recipe, rim falloff
  to −26 at the island edge (Vienna pattern), roads conformed by the
  projection-blend oracle (`dcGround` / `dcSurf`).

### 1.3 Connection — the DC-295 leg

The GEO PHASE 5 build left I-95 S running south under I-495 in a trench to
a **barriered stub at (−1200, 7950)**. Map 1 retires that stub (barrier +
"UNDER CONSTRUCTION" sign removed at runtime by the G6 module — the same
retirement G4 performed on the Exit 2 stub) and continues the mainline as a
**surface freeway-grade leg, signed DC-295**: centreline
(−1200, 7960) → (−1200, 8600) → (−1190, 9300) → (−1130, 9750) →
(−1050, 9900), ≈ 2.0 km, profile climbing from the trench deck (−4) to the
island plateau. It lands on South Capitol St at the island head.

Fade gates (F1 pattern; a crossing **never cleanses heat** — locked law,
the packet carries wanted + SuspectProfile whole):

| Gate | Kind | Plane | Arrival | Region |
|---|---|---|---|---|
| `oak-dc` | plane | (−1200, 8760), dir +z, hw 14 | (−1200, 9440), heading S | `dc` |
| `dc-oak` | plane | (−1200, 9280), dir −z, hw 14 | (−1200, 8180), heading N | `oak` |

Both planes sit on the corridor's straight N–S stretch; arrivals land clear
of the opposing plane so a crossing can never re-trigger. Freeway *law*
(rolling floor / tow) does not extend onto the surface leg — the VA-123
corridor precedent from F1 — but the gates fire on it exactly as they do
there. Route, measured: Oak → DC centre ≈ causeway + ring + I-95 S + trench
+ DC-295 + South Capitol ≈ 11.6 km ≈ 8.5 min at freeway cruise (probe-logged
in the build's CHAIN-LOG entry).

### 1.4 Law coverage (F2 / F3 decisions)

- **F2 troopers:** the DC-295 leg is an I-95 continuation (same road centre
  x = −1200, axis z), so it joins the existing `i95` post group: two new
  authored posts (`i95-dc-merge` at the corridor head, `i95-dc-med` median
  at z 9050). `F2_BOLO` gains both new gate ids (arrival-side search
  centres: South Capitol for `oak-dc`, the I-95 merge for `dc-oak`).
  Online: troopers stay host-authoritative per F4 — nothing new is synced.
- **F3 checkpoints:** three sites are *authored* for region `dc`
  (`dc-295` median, `dc-penn` on Pennsylvania Ave, `dc-scap` on South
  Capitol), but **`dc` is NOT added to `F3_REGIONS` in this build** —
  exactly the Vienna precedent (Vienna shipped with no F3 activation).
  Activation is a one-line follow-up once the region has had a hardware
  playtest. Sites are data-only until then; no checkpoint can spawn in DC.
- **Wanted system:** unchanged — `FW.regionAt` gains a `dc` branch so the
  region, BOLO and HUD all name the place correctly.

### 1.5 Registration (first-class region)

`__MAPS.order` gains `'dc'`; `__MAPS.list.dc` = Washington DC — Southeast,
exit 3, status live, spawn at the South Capitol head (−1050, 9950).
`J3EXITS` gains exit 3 (runtime, G4 pattern). Minimap roads via the chained
`__GTJ_RADAR` hook (roads only — minimap law stands). Zone HUD + toast
("WASHINGTON DC — SOUTHEAST") in the G4 pattern. Visibility gate on the
region group (~2600 m). Probe: `window.__GEO6`.

### 1.6 What Map 1 does NOT do

No DC properties in X1 (Online deeds) yet, no story missions staged in DC,
no F3 activation, no third gate — Georgetown (Map 2) brings its own
connection when it is built. The far bank west of the river is dressing.

---

## 2. MAP 2 — GEORGETOWN (later build — design only)

**Provenance, stated plainly:** when the owner ordered *"add a rich part
too,"* Georgetown was **Muse's proposed candidate** for the rich side of
DC. The owner did not correct it (his "go / all" at 17:51 ET 2026-12-20 let
it stand), so it is treated as accepted — and flagged here so the record
shows whose pick it was.

### 2.1 The place

Georgetown is DC's rich old waterfront: **federal-style brick row houses on
tree-lined side streets, the M Street shopping strip, the waterfront park
and harbour under the Key Bridge, the university on the hill.** Where
Southeast is working-city brick and carryouts, Georgetown is moneyed brick
and boutiques — same material family, opposite register: narrower streets,
tidier facades, cupolas and chimneys, café seating, a marina.

Anchors for the build (compressed fabric, same recipe family as Map 1):

- **Potomac River as the island's SOUTH edge** (Georgetown fronts the
  river; the water is the boundary, as the Anacostia is Southeast's).
- **M Street NW** — the E–W shopping spine (boutique storefront rows).
- **Wisconsin Ave NW** — the N–S cross at the town centre node.
- **The waterfront** — a harbour strip + park along the south edge, with
  the Key Bridge silhouette arriving from the west (dressing, not a gate).
- **The university hill** at the island's NW — one collegiate-gothic mass.
- Rowhouse streets (N St / O St / P St pattern) filling the grid north of M.

### 2.2 Connections (planned)

Two fade gates, both in the established FW pattern, heat never cleansed:

| Gate | Route | Rationale |
|---|---|---|
| Georgetown ↔ Southeast DC | A cross-town seam: Georgetown's east edge ↔ Southeast's north edge (the "across downtown" jump — downtown itself is not a map; the seam *is* the trip, as the freeway legs are elsewhere) | Keeps DC's two maps one hop apart without building a third downtown map (the cap forbids it) |
| Georgetown ↔ Tysons | West along the river: Georgetown's west edge ↔ the Tysons network (the Chain Bridge / GW Parkway corridor in real geography) | Ties DC back into the existing network at its west end, mirroring how Vienna hangs off Tysons |

### 2.3 Coverage + registration (planned)

Same recipe as Map 1: G7 oracle module, `__MAPS` entry (exit 4), zone HUD,
minimap hook, F2 posts on its gate legs if they are freeway-grade, F3 sites
authored-not-activated. X1 property deeds for both DC maps are proposed as
a follow-up after Map 2 lands (one DC property pass, both maps at once).

---

## 3. THE CAP, RESTATED

Two DC maps: **Southeast DC** and **Georgetown**. Downtown, Capitol Hill,
Uptown, the Maryland and Virginia suburbs of DC are **not** maps and will
not become maps under this order. If a future order wants more DC, it is a
new order, not an extension of this one.
