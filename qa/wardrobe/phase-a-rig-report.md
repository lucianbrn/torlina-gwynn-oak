# Job 05 Phase A — character rig inspection (Muse, 2026-12-14, from live main 734f099)

## What the rig actually is
- The hero is PROCEDURAL: built in code (GB geometry builder + shared `mats`
  materials at index ~5057), not a skinned mesh with swappable garment models.
- `applyOutfit(i)` (~5145) does exactly three material recolors (top/pants/shoes)
  + hat show/hide + hat recolor. The hat is ONE shape: two boxes (crown + brim).
- `outfitLook()` (~17279) drives the first-person driver body and ALREADY varies
  silhouette by garment class, parsed from the outfit name/desc: jersey ->
  sleeveless, tee -> short sleeves, hoodie/track/zip/knit/velour -> ribbed cuffs,
  "gold watch" in desc -> watch on the wrist.
- Wardrobe UI today: a flat pause-style panel (wardrobePanel, ~1582) listing the
  10 presets; opened at the dresser point WIC_POS (397.8,-5.55) inside 46.
- OUTFITS (~1712): 10 presets {name, desc, use, top, pants, shoes, hat, skin},
  4 of them world-found (studio/larry/deluxe/unc), gated by SAVE.found.

## Verdict
Real per-item clothing is FEASIBLE, in this engine's own language: per-item
procedural geometry + vertex-color fabric detail — not mesh swaps (no garment
meshes exist to swap). The embryo is already there (sleeve classes, ribbing,
watch). No recolors dressed as a rebuild: every item must change silhouette
or surface pattern, per the brief.

## Phase B plan (build)
1. ITEMS data: per-slot item defs (tops/bottoms/shoes/hats/accessories) with
   geometry params (sleeve class, hood, collar, leg coverage, cuff, shoe
   profile, hat shape) + fabric pattern (stripes/print blocks via vertex color).
   Min 3 per slot at launch; the 10 presets decompose into items; world-found
   items stay found-items. `use` (smoke/drink) lives on TOP items.
2. Builder: extend the hero build + outfitLook() to consume the selected items
   (FP arms derive from the selected top, same tag system, no preset regex).
3. UI: dresser opens a third-person dressing view (approved FP exception):
   character in front of the dresser, slot tabs, click = instant change,
   rotate view, CONFIRM keeps / exit reverts.
4. Save: SAVE.fit = {top,bottom,shoes,hat,acc}; outfitIdx presets remain as
   one-tap combos. Migration defaults to the current preset's decomposition.
5. Verify: screenshots of 3 MIXED outfits (brief finish line), persistence
   save->reload, DOORS=5 / locks / minimap regressions checked.

## CORRECTION (same evening, deeper inspection)
The sections above describe the PRIMITIVE player layer. The VISIBLE third-person
hero is assets/models/people/mix/josiah.glb — one skinned mesh with clothes baked
into its diffuse; heroRetint() early-returns for it, so today's dresser changes
NOTHING the player sees in third person. Full evidence + the honest Phase B
route (hybrid: mask-painted item designs + bone-attached hat/accessory geometry,
gated on a mask-alignment test paint) are in the companion report
05-wardrobe-phaseA-report.md in the project codex folder. The "per-item
procedural geometry" verdict above applies only to the hidden primitive/FP
layers and is WITHDRAWN as the plan for the visible character.
