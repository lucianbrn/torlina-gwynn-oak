/* JOB 09 P2 harness — runs the BYTE-EXACT WN2 core extracted from the built
   index.html (between the __WN2_CORE markers) plus the shipped WN core it
   builds on. No game code is copied here; extraction fails loudly if the
   markers move. Run: node qa/police/harness-wn2.js */
const fs = require('fs');
const html = fs.readFileSync(__dirname + '/../../index.html', 'utf8');
function extract(a, b) {
  const i = html.indexOf(a), j = html.indexOf(b);
  if (i < 0 || j < 0 || j <= i) throw new Error('markers missing: ' + a);
  return html.slice(i + a.length, j);
}
const src = extract('/*__WN2_CORE_START__*/', '/*__WN2_CORE_END__*/');
eval(src);

let pass = 0, fail = 0;
function ok(cond, label) { if (cond) { pass++; } else { fail++; console.log('FAIL:', label); } }
function eq(a, b, label) { ok(a === b, label + ' (got ' + JSON.stringify(a) + ', want ' + JSON.stringify(b) + ')'); }

/* ---- foot-cop strength ---- */
eq(wn2FootCopCount(0), 0, 'foot cops at 0 stars');
eq(wn2FootCopCount(2), 0, 'foot cops at 2 stars');
eq(wn2FootCopCount(3), 2, 'foot cops at 3 stars');
eq(wn2FootCopCount(4), 3, 'foot cops at 4 stars');
eq(wn2FootCopCount(5), 4, 'foot cops at 5 stars');
eq(wn2FootCopCount(6), 4, 'foot cops capped at 4');

/* ---- roadblock count by stars ---- */
eq(wn2BlockCount(3), 0, 'no roadblock at 3 stars');
eq(wn2BlockCount(4), 1, 'one roadblock at 4 stars');
eq(wn2BlockCount(5), 2, 'two roadblocks at 5 stars');
eq(wn2BlockCount(6), 2, 'two roadblocks at 6 stars');

/* ---- CCTV delay compression ---- */
eq(wn2CctvDelay(4), 1.5, 'cctv delay floors at 1.5');
eq(wn2CctvDelay(8), 2.8, 'cctv delay 8s -> 2.8s');
eq(wn2CctvDelay(6), 2.1, 'cctv delay 6s -> 2.1s');
ok(wn2CctvDelay(5) < 5 && wn2CctvDelay(5) >= 1.5, 'cctv always faster than civilian, never instant');

/* ---- CCTV perception ---- */
eq(wn2CctvPerceive(28, true, true), null, 'camera sees nothing past coverage');
let pFar = wn2CctvPerceive(20, true, true);
ok(pFar && pFar.sawFace === false && pFar.sawWeapon === true && pFar.sawVehicle === true && pFar.sawOutfit === true, 'camera at 20m: outfit+vehicle+weapon, no face');
let pClose = wn2CctvPerceive(10, false, false);
ok(pClose && pClose.sawFace === true && pClose.sawVehicle === false && pClose.sawWeapon === false, 'camera at 10m on foot: face, no vehicle/weapon');
let pEdge = wn2CctvPerceive(25, false, true);
ok(pEdge && pEdge.sawWeapon === false, 'weapon not read at 25m even when out');

/* ---- impound fees + ledger round-trip ---- */
eq(wn2ImpoundFee(1), 75, 'impound fee 1 star');
eq(wn2ImpoundFee(3), 125, 'impound fee 3 stars');
eq(wn2ImpoundFee(6), 200, 'impound fee 6 stars');
eq(wn2ImpoundFee(0), 75, 'impound fee clamps to 1 star');
const SAVEfake = { impound: {} };
const rec = wn2ImpoundRecord(4, 'Test Car');
eq(rec.fee, 150, 'record carries the fee');
ok(wn2ImpoundPut(SAVEfake, 'car1', rec) === true, 'first impound accepted');
ok(wn2ImpoundPut(SAVEfake, 'car1', rec) === false, 'double impound rejected');
let relBad = wn2ImpoundRelease(SAVEfake, 'car1', 100);
ok(relBad.ok === false && relBad.why === 'cash' && SAVEfake.impound.car1 === rec, 'release with too little cash mutates nothing');
let relOk = wn2ImpoundRelease(SAVEfake, 'car1', 150);
ok(relOk.ok === true && relOk.fee === 150 && !SAVEfake.impound.car1, 'release with exact cash clears the ledger');
let relGone = wn2ImpoundRelease(SAVEfake, 'car1', 999);
ok(relGone.ok === false && relGone.why === 'not-impounded', 'release of a free car refused');
const roundTrip = JSON.parse(JSON.stringify(SAVEfake));
ok(roundTrip && typeof roundTrip.impound === 'object', 'ledger survives a JSON save round-trip');

/* ---- BUSTED hold meter (mirrors shipped wnTick rule) ---- */
let h = 0; h = wn2BustHold(h, 1.5, true); eq(h, 1.5, 'hold accumulates');
h = wn2BustHold(h, 0.5, false); eq(h, 0.5, 'hold decays at 2x');
h = wn2BustHold(h, 1, false); eq(h, 0, 'hold floors at 0');
h = wn2BustHold(0, 3, true); ok(h >= 3, 'hold reaches the 3s bust threshold');

/* ---- roadblock candidate rules ---- */
ok(!wn2BlockFits({ drive: 10, dist: 60, halfW: 3.0 }), 'narrow road (6.0m) never walled');
ok(!wn2BlockFits({ drive: 10, dist: 30, halfW: 5 }), 'too close to the player rejected');
ok(!wn2BlockFits({ drive: 10, dist: 90, halfW: 5 }), 'too far rejected');
ok(!wn2BlockFits({ drive: 90, dist: 60, halfW: 5 }), 'stall cell is not a road');
ok(!wn2BlockFits({ drive: 0, dist: 60, halfW: 5 }), 'off-road rejected');
ok(wn2BlockFits({ drive: 10, dist: 62, halfW: 5 }), 'textbook candidate accepted');
const cands = [
  { x: 0, z: 0, ang: 0, dist: 44, halfW: 5, route: 0, drive: 10 },
  { x: 9, z: 9, ang: 0, dist: 61, halfW: 5, route: 0, drive: 10 },
  { x: 5, z: 5, ang: 0, dist: 63, halfW: 5, route: 1, drive: 10 },
  { x: 7, z: 7, ang: 0, dist: 20, halfW: 5, route: 2, drive: 10 }
];
const picks = wn2PickRoadblocks(cands, 2);
eq(picks.length, 2, 'picks capped at maxN');
ok(picks[0].route !== picks[1].route, 'one block per route');
ok(picks.every(c => c.dist >= 40), 'all picks respect the distance floor');

/* ---- roadblock layout geometry ---- */
const lay = wn2BlockLayout({ x: 100, z: 100, ang: 0, halfW: 5 });
ok(lay && lay.cars.length === 2, 'layout places two cruisers');
ok(lay && lay.gap.width >= 2.4, 'layout always leaves a >=2.4m gap (got ' + (lay && lay.gap.width) + ')');
ok(lay && lay.officers.length === 2, 'layout posts two officers');
const latOf = (c) => (c.x - 100) * Math.cos(0) - (c.z - 100) * Math.sin(0); // side vector at ang 0 is (1,0) in x
ok(lay && lay.cars.every(c => Math.abs(c.x - 100) <= 5.01), 'cruisers stay inside the road span');
eq(wn2BlockLayout({ x: 0, z: 0, ang: 0, halfW: 3.2 }), null, 'layout refuses a road where the gap would vanish');

console.log('WN2 HARNESS: ' + pass + ' PASS, ' + fail + ' FAIL');
process.exit(fail ? 1 : 0);
