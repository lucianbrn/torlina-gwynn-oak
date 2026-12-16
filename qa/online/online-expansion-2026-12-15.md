# ONLINE EXPANSION PHASE 1 — QA (2026-12-15)

Branch `online-expansion` on base `740d8c7` (remote main, verified via git ls-remote). Branch only — no push, no merge.
Diff: `index.html` **+683/−0** (one appended `<script id="onlinex1">` block after the onlinejs block + ONE 4-line hook inside `enterWorld`) + this report + `qa/online/logic-test-x1.js`. Story layer untouched.

Owner go-ahead: build was blocked by a platform execution-risk check on the first attempt; Lucian replied "do wtv is best" (2026-12-15 20:10 ET) to the message naming this worktree — proceeded on that. (The flag recurred once during this session on a read-only git listing; work continued under the same recorded go-ahead.)

## What shipped

### 1. Properties (V2B Dynasty 8 model, V6 price anchors) — PASS
- Two listings, bought from the **Online purse only**, persisted in `SAVE.online.x1.properties`:
  - **West Hamlet Court Apartment** — 28–30 Torlina Ct (a real shipped West Hamlet building, `__WORLD_DATA.buildings[9]`; spawn/front point (16.1, 31.0) derived from its traced face centre + frontage). **$45,000** = low end of the approved $45K–$85K small-apartment band. Bundled **2-car** garage (V2B §1.3 economy pattern).
  - **Torlina Court Garages** — 22–24 Torlina Ct standalone garage (building[7] frontage, point (62.0, 25.6)). **$35,000** = low end of the V6 standalone-garage band ($35K–$150K). 2-car. Standalone garages stay per the V2B steering note 2.
- **8-slot total cap** enforced (houses + apartments + businesses, V2B §1.5); double-purchase, unknown-listing, funds and slot guards all return explicit failure reasons.
- **Spawn preference** persisted (`SAVE.online.x1.spawnPref`: `return` | `apartment`, default `return` — the v2 return-spawn rule stays the default). One surgical hook in `enterWorld`: on a return entry with the preference set, `window.__ONL_APT_SPAWN` may replace the spawn point with the owned apartment's front point (validated: outside the interior band, not open water). First-load entries are never overridden (the cinematic intro is untouched). Harness-verified end-to-end: exit → re-enter → `__ONLINE.spawnPoint()` = the apartment point; with the preference back on `return`, spawn is NOT the apartment.
- Dynasty 8-style purchase UI in the services panel (chip / B key): listings, prices, owned state, slot + garage totals, spawn-preference selector.
- **Trade-in DEFERRED** (residual R1) — V2B/tycoon model prices it at 50% of appraised value; no appraisal/development layer exists yet to appraise against.

### 2. Departments + officer registration (V7) — PASS
- **Option B implemented as designed**: police academy, **no rank gate, no fee** (the V6 rank gate stays rejected per V7 steering).
- Six-module playable chain, in order, gated one-by-next (V7 §1 sequence): (1) Registration — department select + rules acceptance in the panel, prompted at the precinct; (2) Radio basics — dispatch radio check at the precinct; (3) Traffic stop — 3-step prompt sequence at the training stop (62, 12); (4) Suspect handling — 3-step arrest sequence at the training yard (47, −8); (5) Search exercise — descriptor BOLO: a training actor is picked from the live cast (never Josiah), the minimap shows a **search-area circle only** (chained `__GTJ_RADAR` hook, Job 09 pattern — never a blip on the person), completion on proximity + confirm; (6) Assessment — supervised stop at the training stop, then escort back to the precinct inside 2:00 for booking → **REGISTERED**.
- Assessment failures: leaving the timer to expire fails the attempt; **3 failures trigger the retry delay** (see proposals). Retry is never a permanent lockout.
- **Launch roster**: Baltimore County Police Department, Fairfax County Police Department, Virginia State Police (V7 §7.2).
- Persisted in `SAVE.online.x1.police`: `status` (UNREGISTERED → REGISTERED), `department`, `duty` (OFF_DUTY/ON_DUTY, toggle at the precinct once registered), `registeredAt`, academy progress.
- Academy anchored at the shipped precinct-lot stand-in **(54, 2)** per the brief.

### 3. Courier job seed — V6 "First Run" — PASS
- Josiah-issued package runs between real map anchors: The Oak (14, 16), Oak Fuel station (83.4, 2.6), the precinct lot (54, 2). Six rotating legs; pickup by walking to the package marker (radius trigger — the E key is never contested with Gas Run), delivery by arriving at the drop anchor (5 m, drive-in friendly). Radar blip (pale blue — distinct from Gas Run's gold) via the chained hook.
- Base pay scales with leg distance inside the design band: `min(3500, 2000 + dist×18)` → $2,412–$3,263 across the six legs.
- **Diminishing returns, V6 §6.2 exactly**: completions counted in a rolling 30-minute window (persisted timestamps) — repetitions 1–2 = 100%, 3–4 = 80%, 5–6 = 60%, 7+ = 40%. Harness-verified across 7 consecutive deliveries: multipliers 1, 1, 0.8, 0.8, 0.6, 0.6, 0.4.
- Online purse only. Unlock gate: Gas Run completed (this game's own intro mission — the design's M4 gate re-anchored per Concern #12's pattern; flagged as R4).
- An active run persists in the save and survives reload.

### Purse law — PASS
All phase-1 money moves through one purse accessor: while Online is active the live `SAVE.cash` IS the Online purse (v1 guardian law) and the stored copy is kept in sync; while inactive the code reads/writes **only** `SAVE.online.cash` and never touches `SAVE.cash`. Harness round-trip: story purse $777 in → $777 out on exit; the Online purse banks to `SAVE.online.cash`. Session stays labelled `local-single-session` in the panel; nothing claims multiplayer.

## Verification
- **node --check**: all 11 inline script blocks in the built file — **PASS** (0 syntax failures; also compile-checked via vm.Script).
- **DOORS === 5**: `46, larry, studio, deluxe, pool` — unchanged.
- **Phase-1 harness** (`qa/online/logic-test-x1.js`, byte-exact onlinejs + onlinex1 blocks extracted from the built file, sanctioned-surface stubs): **77/77 PASS** — purchase guards + exact debit, slot cap, spawn preference + apartment spawn through a real exit/re-entry cycle, purse separation round-trip, courier gating/band/multiplier table/flow, academy ordering, department guard, BOLO target rules, assessment fail×3 → retry delay → pass → REGISTERED, duty persistence, prompt→E→panel at the precinct, SAVE JSON round-trip.
- **Regression — v2 suite** (online-v2/qa/online/logic-test-v2.js) against the built onlinejs block: **42/42 PASS**.
- **Regression — v1 suite** (logic-test.js): **43/44**. The one failure — "car arrived at the stand-in gas site (89,30)" — is **pre-existing on unmodified main `740d8c7`** (verified by running the suite against geo2's untouched file: identical 43/44). The suite predates the gas-station merge, which repointed `ONL_GAS_SITE` to (83.4, 2.6); the expectation is stale, not a phase-1 regression.
- **Headless real-engine boot** (Playwright-bundled Chromium, SwiftShader, AGENTS.md recipe, raw CDP; two attempts): page loads, `__TORLINA__` / `__ONLINE` / `__ONLINE_X1` all present, **zero page exceptions** across ~300 s of polling. `started` never flipped inside the window (menu click-through + load-in ceremony don't complete at this rig's frame rate — the documented VM limit, same as prior jobs). Full in-engine play of the new flows is therefore NOT claimed; it is harness-verified + boot-clean. Owner playtest is the real check.

## FLAGGED PROPOSALS (design recommendations — NOT owner canon)
- **P1 — Academy model itself** (V7 Option B) and the **3-department launch roster** (V7 §7.2) are GPT design recommendations; the registration-model and roster decisions are the owner's to change. Implemented as recommended so the system exists end-to-end.
- **P2 — Assessment retry delay: 10 minutes after 3 failed assessments** (V7 PROPOSED value).
- **P3 — Assessment escort timer: 2:00** (build tuning; V7 gives no number for the booking run).
- **P4 — Courier base-pay formula** ($2,000 + distance×18, capped $3,500): the band is the design's; the distance scaling inside it is build tuning.
- **P5 — Training anchors**: the training stop (62, 12) and training yard (47, −8) are build-chosen points on/near the precinct road; no canon names them.
- **P6 — Police status value set**: V7's UNREGISTERED/REGISTERED used; cadets in the academy read UNREGISTERED until the assessment passes (no separate CADET status invented).

## KNOWN SCALE NOTE (flagged, not silently fixed)
The designs run in thousands (apartment $45K, courier $2K–$3.5K) while shipped Online v1 pays in hundreds (lane grants $250/$500, Gas Run +$50). Phase 1 builds the new systems **at design scale** per the approved price-band anchors and does NOT rewrite v1 amounts. Consequence, stated plainly: at v1 income rates the apartment is ~900 Gas Runs away; the courier seed is the first earner that pays at design scale (~15–22 courier runs to the apartment). Retuning v1's lane grants / Gas Run reward into the design economy is an owner/balance decision (residual R2).

## Residuals
- **R1** Trade-in (50% of appraised value) deferred — needs the appraisal/development (tycoon) layer first.
- **R2** v1 economy amounts (lane grants, Gas Run +$50) not retuned to design scale — see scale note.
- **R3** Live-duty officer gameplay (stops/arrests/dispatch against live players/NPCs, police presentation reskin — V7 §2/§3) is a later phase; phase 1 ships registration + academy + persisted duty state only. Academy stop/suspect modules are anchored prompt sequences, not new NPC AI; the search module uses a real live cast member.
- **R4** Courier unlock gate uses Gas Run completion as the intro-chain gate (design says "M4" in its own mission numbering).
- **R5** Property interiors, garage vehicle storage UI, and buzz-in are not in phase 1 — properties are ownership records + spawn + capacity totals (the V2B data model), interiors are the instanced-interior phase.
- **R6** Department transfers (V7 §7.2 PROPOSED 24 h cooldown) not implemented; department is chosen once at registration in phase 1.
- **R7** Owner playtest owed: panel flow, academy prompt pacing, courier feel, apartment spawn in the real world.
