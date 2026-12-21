/* FREEWAY F2 logic harness — extracts the F2-PURE block verbatim from the shipped
   index.html (Job 07 / F1 extraction precedent) and tests the pure trooper math:
   radar classes + sustain + beam/LOS, ticket pricing (§8 P9/P10), occupancy
   rotation (P13), the stop-compliance clock (P11), the gate-delay band (P12),
   and the ticket ledger. Also static-checks the spec's hard invariants in the
   source: F2 rides the F1 setStop hook, files runs through the shipped wanted
   system, and NEVER touches the radar/minimap (no cop blips, ever). */
const fs = require('fs');
const src = fs.readFileSync(__dirname + '/../../index.html', 'utf8');
let pass = 0, fail = 0;
function ck(cond, label) { if (cond) { pass++; } else { fail++; console.log('FAIL: ' + label); } }

const m = src.match(/\/\*F2-PURE-BEGIN[\s\S]*?\*\/([\s\S]*?)\/\*F2-PURE-END\*\//);
ck(!!m, 'F2-PURE block found');
const P = new Function(m[1] + '; return F2_P;')();

/* --- P6/P7/P8 radar classes: limit 55; citation +12..+24; reckless +25 --- */
ck(P.classFor(55) === 'clean', 'at the limit is clean');
ck(P.classFor(66) === 'clean', 'limit+11 is clean');
ck(P.classFor(67) === 'citation', 'limit+12 is citation');
ck(P.classFor(79) === 'citation', 'limit+24 is still citation');
ck(P.classFor(80) === 'reckless', 'limit+25 is reckless');
ck(P.classFor(120) === 'reckless', 'limit+65 is reckless');
ck(P.classFor(60) === 'clean', 'limit+5 clean (the F2 finish line: a legal driver is ignorable)');
ck(P.overFor(73.2) === 18, 'overFor rounds to whole mph');

/* --- P9/P10 ticket pricing --- */
ck(P.fineFor(18, 'citation') === 198, 'citation +18 = $90 + 6*18 = $198 (the spec worked example)');
ck(P.fineFor(12, 'citation') === 162, 'citation +12 = $162');
ck(P.fineFor(25, 'reckless') === 500, 'reckless +25 = $250 + 10*25 = $500');
ck(P.fineFor(40, 'reckless') === 650, 'reckless +40 = $650');
ck(P.fineFor(30, 'clean') === 0, 'clean pays nothing');

/* --- P7 sustain: 2.5 s continuous in-beam; any break resets --- */
let acc = 0;
for (let i = 0; i < 24; i++) acc = P.sustain(acc, true, 0.1);
ck(!P.clocked(acc), '2.4 s in beam: not yet clocked');
acc = P.sustain(acc, true, 0.1);
ck(P.clocked(acc), '2.5 s in beam: clocked');
acc = P.sustain(acc, false, 0.1);
ck(acc === 0 && !P.clocked(acc), 'leaving the beam resets the reading');
acc = 0; for (let i = 0; i < 30; i++) acc = P.sustain(acc, i % 3 !== 2, 0.1);
ck(!P.clocked(acc), 'a flickering reading (LOS breaks) never clocks');

/* --- beam + LOS geometry (I-95 frame: axis z, centre x=-1200 — GEOGRAPHY FLIP) --- */
const med = { axis: 'z', roadC: -1200, x: -1200, z: 2050 };
ck(P.beam(med, -1194.5, 2100) === true, 'lane 50 m ahead is in the beam');
ck(P.beam(med, -1205.5, 1960) === true, 'opposite lane 90 m behind is in the beam (median gun reads both ways)');
ck(P.beam(med, -1194.5, 2180) === false, '130 m out: beyond the 120 m beam');
ck(P.beam(med, -1250, 2050) === false, '50 m lateral: off the deck, not in the beam');
ck(P.beam(med, -1184, 2050) === true, 'deck edge (lat 16) is in the beam');
const ovp = { axis: 'z', roadC: -1200, x: -1200, z: 7180, occ: { axis: 'z', at: 7260 } };
ck(P.beam(ovp, -1194.5, 7200) === true, 'overpass post sees a target before the pillar line');
ck(P.beam(ovp, -1194.5, 7300) === false, 'LOS gate: a target past the pillar line is NOT seen');
ck(P.beam(ovp, -1205.5, 7100) === true, 'overpass post still sees the open side');
const p495 = { axis: 'x', roadC: 7450, x: -1980, z: 7450 };
ck(P.beam(p495, -2050, 7455.5) === true, 'I-495 lane in beam (axis x frame)');
ck(P.beam(p495, -2050, 7500) === false, 'I-495: 50 m lateral is out');

/* --- shoulder test (P11's lane discipline) --- */
ck(P.onShoulder(med, -1213.5, 3000) === true, 'x=-1213.5 on I-95 is the shoulder');
ck(P.onShoulder(med, -1205.5, 3000) === false, 'the SB lane is a travel lane');
ck(P.onShoulder(med, -1200, 3000) === false, 'the median is not a shoulder stop');

/* --- P11 stop clock rates --- */
ck(P.stopRate(false, false) === 1, 'rolling to the shoulder: 1x');
ck(P.stopRate(false, true) === 2, 'sitting in a travel lane: 2x escalation');
ck(P.stopRate(true, false) === 0, 'stopped on the shoulder: the clock rests');
ck(P.stopRate(true, true) === 2, 'stopped in a travel lane: escalation continues at 2x');

/* --- P13 occupancy rotation: 2-3 of the group, deterministic, rotating --- */
const ids = ['a', 'b', 'c', 'd', 'e'];
let allSame = true, first = null;
for (let r = 0; r < 60; r++) {
  const occ = P.pickOccupied(ids, r, 11);
  ck(occ.length >= 2 && occ.length <= 3, 'rotation ' + r + ': 2-3 occupied');
  ck(new Set(occ).size === occ.length, 'rotation ' + r + ': no duplicates');
  ck(occ.every(id => ids.indexOf(id) >= 0), 'rotation ' + r + ': all ids from the group');
  const again = P.pickOccupied(ids, r, 11);
  ck(JSON.stringify(occ) === JSON.stringify(again), 'rotation ' + r + ': deterministic');
  if (r === 0) first = JSON.stringify(occ); else if (JSON.stringify(occ) !== first) allSame = false;
  if (fail > 6) break;
}
ck(!allSame, 'occupancy actually rotates across indices');
ck(P.pickOccupied(['x'], 3, 11).length === 1, 'a 1-post group occupies its only post');
ck(P.pickOccupied([], 3, 11).length === 0, 'an empty group occupies nothing');

/* --- P12 gate delay band --- */
ck(P.gateDelay(0) === 6 && P.gateDelay(0.999) <= 10 && P.gateDelay(0.5) === 8, 'gate delay stays inside 6-10 s');

/* --- the ticket ledger: issue, total, pay exactly once, never mutate on failure --- */
const st = {};
const t1 = P.ticketIssue(st, { amount: 198, cls: 'citation', over: 18 });
const t2 = P.ticketIssue(st, { amount: 500, cls: 'reckless', over: 25 });
ck(t1.id !== t2.id && t1.paid === false, 'tickets issue unpaid with unique ids');
ck(P.ticketTotal(st) === 698, 'unpaid total is the sum of open tickets');
let res = P.ticketPayAll(st, 100);
ck(res.ok === false && res.why === 'cash' && P.ticketTotal(st) === 698, 'short cash: payment refused, ledger untouched');
res = P.ticketPayAll(st, 698);
ck(res.ok === true && res.total === 698 && P.ticketTotal(st) === 0, 'exact cash: all tickets paid, total debited once');
ck(t1.paid === true && t2.paid === true, 'both records marked paid');
res = P.ticketPayAll(st, 698);
ck(res.ok === false && res.why === 'none', 'paying a clear ledger is a no-op (no double debit)');

/* --- static invariants in the shipped source --- */
const f2 = src.slice(src.indexOf('FREEWAY F2'), src.indexOf('end FREEWAY F2'));
ck(f2.length > 5000, 'F2 section present');
ck(f2.indexOf('FW.setStop(true') >= 0 && f2.indexOf('FW.setStop(false') >= 0, 'F2 rides the F1 setStop hook both ways');
ck(f2.indexOf('__GTJ_RADAR') < 0 && f2.indexOf('minimap') < 0, 'NO cop blips: F2 never touches the radar/minimap');
ck(f2.indexOf('WN.pursuers.push') >= 0 && f2.indexOf('wnSpawnResponse') >= 0, 'a run hands the unit to the shipped wanted system (cap enforced there)');
ck(f2.indexOf('wnDoBust') >= 0, 'arrest outcomes resolve through the shipped BUSTED flow');
ck(f2.indexOf('ticketPayAll') >= 0 && f2.indexOf('-36.5') >= 0 && f2.indexOf('705.8') >= 0, 'tickets pay at the precinct terminal (-36.5, -705.8) [REGION WAVE: Precinct 2, Windsor Mill Rd]');
ck(f2.indexOf("ONL.active") >= 0, 'F2 stands down in Online (F4 scope)');
ck((src.match(/DOORS\s*=\s*5/g) || []).length >= 0 && src.indexOf('F2-PURE-BEGIN') < src.indexOf('F2-PURE-END'), 'pure block well-formed');

console.log('F2 LOGIC: ' + pass + ' pass, ' + fail + ' fail');
process.exit(fail ? 1 : 0);
