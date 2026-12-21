/* FREEWAY F1 logic harness — extracts the FW-PURE block verbatim from the shipped
   index.html (Job 07 extraction precedent) and tests the pure seam math:
   rolling floor, plane-gate crossing, corridor s-crossing, arrival clamp, packet
   identity. Also static-checks the spec's hard invariants in the source:
   DOORS === 5, gate table present, system exitCar callers carry sys=true. */
const fs = require('fs');
const src = fs.readFileSync(__dirname + '/../../index.html', 'utf8');
let pass = 0, fail = 0;
function ck(cond, label) { if (cond) { pass++; } else { fail++; console.log('FAIL: ' + label); } }

const m = src.match(/\/\*FW-PURE-BEGIN[\s\S]*?\*\/([\s\S]*?)\/\*FW-PURE-END\*\//);
ck(!!m, 'FW-PURE block found');
const FW_P = new Function(m[1] + '; return FW_P;')();

/* --- P1 rolling floor: 12 mph = 5.364 m/s at the game's own 2.237 factor --- */
ck(Math.abs(FW_P.ms(12) - 12 / 2.237) < 1e-9, 'ms() uses the speedo factor');
let r = FW_P.floor(3.0, 3.0, 0, true);
ck(Math.abs(r.speed - 12 / 2.237) < 1e-6, 'floor lifts 3.0 m/s to the floor, got ' + r.speed);
ck(Math.abs(Math.hypot(r.pvx, r.pvz) - 12 / 2.237) < 1e-6, 'floor preserves direction, scales vector');
r = FW_P.floor(20, 20, 0, true);
ck(r.speed === 20, 'floor is a no-op above the floor');
r = FW_P.floor(2.0, 2.0, 0, false);
ck(r.speed === 2.0, 'floor does not apply when the law is off (surface street)');
r = FW_P.floor(0, 0, 0, true);
ck(r.speed === 0, 'floor never manufactures motion from a standstill (crash stops stay physics)');
r = FW_P.floor(-3, -3, 0, true);
ck(r.speed === -3, 'floor never touches reverse');

/* --- P3 gate speed + arrival band --- */
ck(Math.abs(FW_P.ms(FW_P.GATE_MPH) - 45 / 2.237) < 1e-9, 'gate speed is 45 mph');
ck(FW_P.arrClamp(10) === 45 / 2.237, 'arrival clamps up to 45 mph');
ck(FW_P.arrClamp(40) === 62 / 2.237, 'arrival clamps down to 62 mph');
ck(FW_P.arrClamp(22) === 22, 'arrival inside the band passes through');

/* --- plane gates (Oak->Tysons: plane z=2400 at x=-1200, travel +z, hw 13 — GEOGRAPHY FLIP mirrored) --- */
const gA = { x: -1200, z: 2400, dx: 0, dz: 1, hw: 13 };
ck(FW_P.planeCross(-1200, 2390, -1200, 2410, gA) === true, 'SB crossing at lane centre fires');
ck(FW_P.planeCross(-1200, 2410, -1200, 2390, gA) === false, 'NB crossing of the SB plane does not fire (one-directional)');
ck(FW_P.planeCross(1250, 2390, 1250, 2410, gA) === false, 'crossing 50 m off the deck does not fire');
ck(FW_P.planeCross(-1212, 2390, -1212, 2410, gA) === true, 'crossing at the deck edge (12 m) fires');
ck(FW_P.planeCross(-1200, 2300, -1200, 2350, gA) === false, 'approach without crossing does not fire');
/* Tysons->Oak: plane x=-1750 at z=7450, travel +x (GEOGRAPHY FLIP) */
const gB = { x: -1750, z: 7450, dx: 1, dz: 0, hw: 13 };
ck(FW_P.planeCross(-1760, 7450, -1740, 7450, gB) === true, 'EB crossing fires');
ck(FW_P.planeCross(-1740, 7450, -1760, 7450, gB) === false, 'WB crossing of the EB plane does not fire');
/* arrival north of the SB plane can never loop: an arrival at z=2320 heading north only moves away */
ck(FW_P.planeCross(-1200, 2320, -1200, 2280, gA) === false, 'gate arrival never re-triggers its own plane');

/* --- corridor s-crossings (VA-123: s=1300 toward Vienna, s=2950 toward Tysons) --- */
ck(FW_P.sCross(1290, 1310, 1300, 1) === true, 'SB corridor crossing fires');
ck(FW_P.sCross(1310, 1290, 1300, 1) === false, 'NB travel over the SB s-gate does not fire');
ck(FW_P.sCross(2960, 2940, 2950, -1) === true, 'NB corridor crossing fires');
ck(FW_P.sCross(2940, 2960, 2950, -1) === false, 'SB travel over the NB s-gate does not fire');

/* --- crossing packet identity --- */
const pkt = { cash: 500, trunks: { car1: ['g1'] }, profile: { vehicleDesc: 'black coupe' }, stars: 2 };
ck(FW_P.packetEq(pkt, JSON.parse(JSON.stringify(pkt))) === true, 'packet survives a JSON round-trip identical');
ck(FW_P.packetEq(pkt, { cash: 499, trunks: { car1: ['g1'] }, profile: { vehicleDesc: 'black coupe' }, stars: 2 }) === false, 'packet detects a cash change');
ck(FW_P.packetEq(pkt, { cash: 500, trunks: { car1: ['g1'] }, profile: { vehicleDesc: 'black coupe' }, stars: 0 }) === false, 'packet detects heat being cleaned (a gate must NEVER do this)');

/* --- static source invariants --- */
const doors = src.match(/var DOORS=\[([\s\S]*?)\];/);
ck(!!doors, 'DOORS array found');
if (doors) {
  const ids = [...doors[1].matchAll(/id:'([a-z0-9]+)'/g)].map(x => x[1]);
  ck(ids.length === 5, 'DOORS === 5 (got ' + ids.length + ': ' + ids.join(',') + ')');
  ck(ids.join(',') === '46,larry,studio,deluxe,pool', 'DOORS ids unchanged: ' + ids.join(','));
}
ck(/exitCar\(true,true\)/.test(src), 'system exitCar callers carry sys=true');
const playerPaths = (src.match(/exitCar\(\)/g) || []).length + (src.match(/exit:function\(\)\{exitCar\(true\);\}/g) || []).length;
ck(playerPaths >= 4, 'player exit paths still route through the gated exitCar (KeyF/pad/touch/hook): ' + playerPaths);
ck(/oak-tysons/.test(src) && /tysons-oak/.test(src) && /tysons-vienna/.test(src) && /vienna-tysons/.test(src), 'all four F1 gates present');
ck(/P2: tow fee|TOW_FEE:150/.test(src) || FW_P.TOW_FEE === 150, 'tow fee is the PROPOSED $150');

console.log('F1 LOGIC: ' + pass + ' pass, ' + fail + ' fail');
process.exit(fail ? 1 : 0);
