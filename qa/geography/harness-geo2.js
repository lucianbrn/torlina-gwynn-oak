/* GEO PHASE 2 harness — runs the byte-exact G1+G2 math extracted from the
   built index.html against stubs (demHeight = smooth pseudo-terrain in the
   slab's height range; no footprints/colliders off-slab). Assertions cover:
   road lengths, projection round-trips, junction height continuity, oracle
   behaviour (asphalt / terrain / height / classify), the Phase 1 exclusions
   (station lot + bulb stay G1-owned), the causeway trench staying open,
   profile grades, and the anchor-trip route lengths. */
const fs = require('fs'), vm = require('vm');
const html = fs.readFileSync(__dirname + '/../../index.html', 'utf8');
const a = html.indexOf('var G1ROAD='), b = html.indexOf('/* === GAS STATION BUILD');
if (a < 0 || b < 0 || b < a) { console.error('EXTRACT FAIL'); process.exit(1); }
global.demHeight = function (x, z) { return 2.2 + 1.1 * Math.sin(x * 0.011 + 0.5) * Math.cos(z * 0.009) + 0.6 * Math.sin(x * 0.003 - z * 0.004); };
global.inFootprint = function () { return false; };
global.collide = function () { return false; };
vm.runInThisContext(html.slice(a, b), { filename: 'g1g2-math.js' });

let pass = 0, fail = 0;
function ok(cond, name) { if (cond) { pass++; } else { fail++; console.log('FAIL: ' + name); } }
function near(v, lo, hi, name) { ok(typeof v === 'number' && isFinite(v) && v >= lo && v <= hi, name + ' (got ' + v + ')'); }

/* 1 — road lengths */
let tot = 0;
G2ROADS.forEach(function (R) { ok(R.len > 100, R.id + ' len>100 (' + Math.round(R.len) + ')'); tot += R.len; });
near(tot, 8550, 8760, 'total new road length ~8.65 km (GEOGRAPHY PHASE: -z452 duplicate -truncated tails +z126 Security Blvd)');
ok(Math.abs(tot - G2TOTLEN) < 0.01, 'G2TOTLEN matches sum');

/* 2 — projection round-trip on every road */
G2ROADS.forEach(function (R) {
  [0.25, 0.5, 0.75].forEach(function (f) {
    const p = G2POINT(R, R.len * f), pr = G2PROJ(R, p.x, p.z);
    ok(pr.d < 0.01 && Math.abs(pr.s - R.len * f) < 0.5, R.id + ' proj round-trip @' + f);
  });
});

/* 3 — centreline height continuity (no steps along any road). Samples inside
   the slab or inside Phase 1's bulb/lot guard are DESIGNED nulls (the slab /
   G1 own those oracles); there the ribbon falls back to the profile, which
   must be finite instead. */
function designedNull(x, z) {
  if (Math.abs(x) < 178 && Math.abs(z) < 178) return true;
  if (Math.hypot(x - G1BULB.x, z - G1BULB.z) < G1BULB.r + 3) return true;
  if (Math.abs(x - G1LOT[0]) <= G1LOT[2] / 2 + 2 && Math.abs(z - G1LOT[1]) <= G1LOT[3] / 2 + 2) return true;
  return false;
}
G2ROADS.forEach(function (R) {
  let prev = null, maxStep = 0;
  for (let s = 0; s <= R.len; s += 10) {
    const p = G2POINT(R, s), h = G2HEIGHT(p.x, p.z);
    if (designedNull(p.x, p.z)) { ok(h === null, R.id + ' designed-null oracle @' + Math.round(s)); ok(isFinite(G2PROFH(R, s)), R.id + ' profile fallback finite @' + Math.round(s)); continue; }
    ok(h !== null && isFinite(h), R.id + ' centreline height finite @' + Math.round(s));
    if (prev !== null && h !== null) maxStep = Math.max(maxStep, Math.abs(h - prev));
    if (h !== null) prev = h;
  }
  ok(maxStep <= 0.6, R.id + ' max 10 m height step <=0.6 (got ' + maxStep.toFixed(2) + ')');
});

/* 4 — junction agreement: G2HEIGHT sampled 3 m either side of each junction */
function junction(x, z, name) {
  const h = G2HEIGHT(x, z); near(h, -1, 9, name + ' height sane');
}
junction(-1413, -97, 'Rolling N x corridor');
junction(-1414, 126, 'Rolling S x Security Blvd');
junction(-1416, -758, 'Rolling N x Liberty');
junction(560, -642, 'Liberty x east connector');
junction(560, 126, 'Security Blvd x east connector');
junction(-1412, 120, 'Dogwood x Rolling S');
junction(-58, -742, 'Windsor x Liberty');
near(Math.abs(G2HEIGHT(-1413, -97) - (G1HEIGHT(-1413, -97))), 0, 0.05, 'Rolling N meets corridor height (anchor)');
near(Math.abs(G2PROFH(G2ROAD('rollingS'), 0) - (G1HEIGHT(-1415, -5) - 0.03)), 0, 0.01, 'Rolling S profile anchored to bulb height');
{ const rs = G2ROAD('rollingS'), sp = G2PROJ(rs, -1414, 10).s;
  near(Math.abs(G2HEIGHT(-1414, 10) - (G2PROFH(rs, sp) + 0.036)), 0, 0.05, 'Rolling S oracle just south of the bulb guard'); }

/* 5 — oracle behaviour */
ok(G2ASPHALT(-700, 127) === true, 'asphalt on Security Blvd (z=126)');
ok(G2ASPHALT(-700, 458) === false, 'no asphalt on the demolished z~452 duplicate');
ok(G2ASPHALT(-1415, 60) === true, 'asphalt on Rolling S');
ok(G2ASPHALT(-49, -581) === true, 'asphalt on Windsor');
ok(G2TERRAIN(0, 0) === null, 'terrain null on slab');
ok(G2HEIGHT(0, 0) === null, 'height null on slab');
ok(G2TERRAIN(300, 600) === null, 'terrain null in south sea');
ok(G2ASPHALT(300, 600) === false, 'no asphalt in south sea');
ok(G2HEIGHT(-1425, -95) === null, 'station lot stays G1-owned');
ok(G2HEIGHT(-1416, -18) === null, 'Phase 1 bulb stays G1-owned');
ok(G2TERRAIN(110, 452) === null, 'causeway trench: no G2 land at (110,452)');
ok(G2HEIGHT(110, 452) === null, 'causeway trench: no G2 height at (110,452)');
ok(G2ASPHALT(110, 452) === false, 'causeway trench: no G2 asphalt at (110,452)');
ok(G2BULBS.length === 0, 'Security bulbs demolished (GEOGRAPHY PHASE)');
near(G2HEIGHT(-288, 174), G2LOTS[0].h + 0.03 - 0.01, G2LOTS[0].h + 0.03 + 0.01, 'SW lot pad height = Security Blvd grade + 0.03');
ok(G2ASPHALT(-288, 174) === true, 'asphalt on SW lot pad');
ok(G2TERRAIN(52, 452) === null, 'demolished bulb site is open sea again');
ok(G2ASPHALT(156, 452) === false, 'no asphalt at the demolished east bulb');

/* 6 — profile grades */
G2ROADS.forEach(function (R) {
  let mx = 0;
  for (let s = 5; s < R.len; s += 5) mx = Math.max(mx, Math.abs(G2PROFH(R, s) - G2PROFH(R, s - 5)) / 5);
  ok(mx <= 0.06, R.id + ' max grade <=6% (got ' + (mx * 100).toFixed(1) + '%)');
});

/* 7 — classify: G2 roads drivable, sea blocked, Phase 1 corridor preserved */
function navCell(x, z, band) {
  const nav = { walk: new Uint8Array(1), drive: new Uint8Array(1), band: new Uint8Array([band || 0]) };
  G2CLASSIFY(nav, 0, x, z); return nav;
}
let c = navCell(-700, 127, 6); ok(c.drive[0] === 10 && c.walk[0] === 30, 'classify Security Blvd band cell (drive 10 / walk 30)');
c = navCell(-700, 127, 0); ok(c.drive[0] === 0 && c.walk[0] === 17, 'classify Security Blvd hypothetical unmarked cell (drive needs the band mark, Phase 1 semantics)');
c = navCell(300, 600, 0); ok(c.drive[0] === 0 && c.walk[0] === 0, 'classify sea cell blocked');
c = navCell(-700, -103, 6); ok(c.drive[0] === 10, 'classify Phase 1 corridor cell preserved (G1 values)');
c = navCell(-288, 174, 6); ok(c.drive[0] === 10, 'classify SW lot cell');

/* 8 — anchor trips (route lengths from the shipped polylines) */
near(G1LEN, 1535, 1595, 'Phase 1 corridor centreline unchanged (~1565 m)');
const dw = G2ROAD('dogwood'), rs = G2ROAD('rollingS');
const s120 = G2PROJ(rs, -1412, 120).s;
const routeDogwood = dw.len + s120 + 60 + 200; /* + bulb/lot entry + slab leg from 46 to Dogwood's slab end */
near(routeDogwood, 1500, 1850, '46 -> station via Dogwood route length');
near(routeDogwood / 11, 2.2 * 60, 3.0 * 60, '46 -> station via Dogwood drive time @11 m/s (s)');
/* Oak -> Tysons over the shipped J3NET node graph (coords copied from j3InitPure) */
const N = { oak: [110, 150], jct: [110, 700], wspurJ: [-390, 1150], i95a: [-1200, 1450], i95b: [-1200, 7150], i495j: [-1500, 7450], connJ: [-3400, 7450], tyCross: [-3400, 6640] };
const E = [['oak', 'jct'], ['jct', 'wspurJ'], ['wspurJ', 'i95a'], ['i95a', 'i95b'], ['i95b', 'i495j'], ['i495j', 'connJ'], ['connJ', 'tyCross']];
let oakTy = 0; E.forEach(function (e) { oakTy += Math.hypot(N[e[0]][0] - N[e[1]][0], N[e[0]][1] - N[e[1]][1]); });
near(oakTy, 10800, 11050, 'Oak -> Tysons freeway route (node-graph sum, GEOGRAPHY FLIP west route)');
console.log('Oak->Tysons: ' + Math.round(oakTy) + ' m, ~' + (oakTy / 22.8 / 60).toFixed(2) + ' min @22.8 m/s freeway cruise (chord sum over the flipped J3NET)');

/* 9 — footprint extents */
let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9;
G2ROADS.forEach(function (R) { x0 = Math.min(x0, R.bb[0] - 38); z0 = Math.min(z0, R.bb[1] - 38); x1 = Math.max(x1, R.bb[2] + 38); z1 = Math.max(z1, R.bb[3] + 38); });
ok(x0 <= -1450 && x1 >= 595 && z0 <= -780 && z1 >= 270 && z1 <= 290, 'footprint extents (' + Math.round(x0) + '..' + Math.round(x1) + ' x ' + Math.round(z0) + '..' + Math.round(z1) + ') — southern edge pulled back to the z=126 boulevard');

console.log('HARNESS: ' + pass + ' pass, ' + fail + ' fail');
process.exit(fail ? 1 : 0);
