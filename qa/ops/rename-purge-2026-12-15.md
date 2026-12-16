# Rename Purge QA — 2026-12-15 (code only; Vercel rename out of scope)

Branch `rename-purge`, base = remote main `740d8c799456fb3884cc391938ddb3cecae40aa9` (verified via git ls-remote). Branch commits only — no push, no merge. Owner go-ahead: Lucian replied "do wtv is best" (2026-12-15 20:10 ET) to the message naming this blocked worktree build.

## Audit method
`grep -i torlina index.html` on the base file: **295 occurrences across 237 lines**. Every occurrence was classified by hand from full grep context into: (A) game-brand / player-facing non-place strings, (B) the in-world place name and its derivatives, (C) internal code. `<title>` already reads "Grand Theft DMV" (verified in the file head and again in the headless boot); no Torlina in any meta/OG tag.

## CHANGED — player-facing brand strings (3)
| File | Before | After |
|---|---|---|
| index.html (phone wallpaper list) | `'Torlina Blue'` | `'DMV Blue'` |
| index.html (phone ringtone list) | `'Torlina Bounce'` | `'DMV Bounce'` |
| app.webmanifest (installed-app name) | `"Grand Theft DMV — Torlina"` | `"Grand Theft DMV"` |

These were the only player-visible strings where "Torlina" appeared as a product/cosmetic brand rather than as the name of the in-world street. Everything else a player sees that contains "Torlina" is the place name (group B).

## LEFT ALONE — group B: the place name (93 occurrences) — OWNER DECISION FLAGGED, per canon
EXPANSION-DESIGN.md (RENAME: TORLINA PURGE, designated 2026-12-14) orders Torlina removed from everywhere the player can see it, and explicitly notes: *"46's street address in-world is Torlina Rd — flag for owner when executing whether the street name itself stays as a place name or goes too."* That question is still open, so the place name was NOT rewritten in this pass (substituting the game's title into addresses/dialogue would corrupt the fiction, and renaming the street is a world-content decision). Occurrences, all referring to the street/court or things named after it:
- HUD / menus / cards: `locLine` "Torlina Ct, Gwynn Oak", cutscene card "TORLINA COURT — GWYNN OAK, BALTIMORE", "Restart at 46 Torlina Ct", `CS_LINES`, `CREDIT_LINES`, fiction disclaimer + credits paragraph (both already title the game GRAND THEFT DMV), location popups/toasts ("Torlina Ct, Gwynn Oak", "46 Torlina Ct — Home", "Back at 46 Torlina Ct", "Torlina Ct is yours", hospital toast).
- Door labels: `46 Torlina Ct — Home`, `Larry's — 45 Torlina Ct`, `16 Torlina Ct — Studio`, `40 Torlina Ct — Deluxe 1BR`; wardrobe descriptions ("16 Torlina", "45 Torlina", "40 Torlina"); stats row "Larry · 45 Torlina".
- World data: `__WORLD_DATA` building labels/addrs ("1 – 3 TORLINA CT" … "★ 46 – 48 TORLINA CT", "46 Torlina Ct — Home", etc.).
- Dialogue / objectives / NPC text: "Welcome to Torlina Court, partner…", "From Torlina to everywhere.", "Torlina Court. Eighteen buildings…", objectives ("Timed Torlina route…", "Torlina route with Larry…", "Follow Torlina Ct down the west curve…", "Back to Larry at 45 Torlina.", "…studio at 16 Torlina.", "…behind 28-30 Torlina.", package-return text "…Torlina Ct."), ride/fetch target names ("40 Torlina Ct", "37 Torlina Ct", "a door at 25 Torlina", "a door at 10 Torlina"), iFruit delivery text ("…to 46 Torlina Ct.").
- Map/signage drawn from strings: minimap header "TORLINA CT · CUL-DE-SAC · EBERHART / PARALLEL N · LAFONTAINE E", canvas banner "Torlina Ct · Gwynn Oak", GPS legend "Home — 46 Torlina Ct".
- Named after the place: the in-phone community site `Torlina.net` (+ "Hamlet West · Torlina Court", "© Torlina.net"), NPC "Torlina Tea" (barks + story arc), Snapmatic caption preset "Torlina Court. home.", chapter card "BEHIND 28-30 TORLINA CT · LATER THAT NIGHT".

**If the owner rules the street name goes too, that is a separate world-content pass (street + all derivatives above), not part of this brand purge.**

## LEFT ALONE — group C: internal (200 occurrences)
- Console log/error prefixes `TORLINA …` (boot, load, warmup, model, cast, render, audio, cabin, validator, etc.) — 78.
- Internal identifiers & code references: `TORLINA_TRACE`, `TORLINA_TRACE_PIXELS`, `ROAD_DATA.torlina`, `window.__TORLINA__`, `window.__TORLINA_ROAD`, `window.__TORLINA_PERF`, dialogue topic keyword `has('torlina',…)`, place-keyword matcher `KW_PLACES` (functional — matches the place name in text), validator check strings — ~69.
- Code comments referencing Torlina (design history, structure fixes, doc name `TORLINA-MASTER-SCOPE`) — ~34.
- Storage keys (must keep working or saves break): `torlina-ctx`, `torlina-phone-v1`, `torlina-snaps-v1` — 8.
- Asset file paths (files on disk, must keep working): `assets/torlina-cover-16x9.webp` references — 6.
- CSS custom properties `--torlina-copper / --torlina-cream / --torlina-teal` + `var()` uses — 5.
- Dev-only HUD element ids `torlinaPerfHud / torlinaGpuHud / torlinaWorldCheckHud` (rendered only under `?dev`/`perfHud` flags) — counted in identifiers above.

## Verification (all on the edited branch file)
- Fresh grep after edits: index.html = **293** occurrences (295 − 2 changed), all in groups B/C above; zero remaining player-facing brand hits. app.webmanifest = **0**.
- `node --check`: **6/6** inline script blocks OK.
- DOORS probe: **exactly 5** — `46, larry, studio, deluxe, pool` (unchanged).
- Headless boot (Playwright-bundled Chromium, SwiftShader recipe from AGENTS.md, local static serve): attempt 1 evaluated the wrong CDP target (driver artifact — empty title, no errors); attempt 2 on the correct page target: `location.href` = the served index.html, `document.title` = **"Grand Theft DMV"**, `window.__TORLINA__`, `__MISSIONS`, `__ONLINE` all present, readyState complete, **zero page errors**.

## Out of scope / not done
- Vercel project rename — not attempted (connector lacks team access; owner to handle or defer). Canonical live URL unchanged: https://torlina-gwynn-oak.vercel.app
- GitHub repo name unchanged. No git history rewritten. No internal variables/files renamed.
- Image assets whose artwork itself contains text/art (e.g. `assets/torlina-cover-16x9.webp`, boot title logo) were not altered — file paths are internal; any baked-in artwork text is an art pass, not a string purge.
