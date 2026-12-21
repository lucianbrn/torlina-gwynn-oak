/* FREEWAY F3 logic harness — extracts the F3-PURE block verbatim from the shipped
   index.html (Job 07 / F1 / F2 extraction precedent) and tests the pure checkpoint
   + patrol math: the A2 night window (22:00–03:00, no weekdays — A1), the 35%
   per-region-night seeding (deterministic: same night, same plan, everywhere),
   the 90-minute live span, funnel/reroute geometry on both road axes, the §4.5
   run penalty (evasion + 1, floored, capped), and the §3.2/§3.3 patrol pacing
   clock that makes the courtesy stop reachable. Static-checks the hard
   invariants in the source: deck stops ride the F1 setStop hook, runs and
   arrests resolve through the shipped wanted system, checkpoints stand down
   in Online, and NOTHING here ever touches the radar/minimap (no cop blips). */
const fs = require('fs');
const src = fs.readFileSync(__dirname + '/../../index.html', 'utf8');
let pass = 0, fail = 0;
function ck(cond, label) { if (cond) { pass++; } else { fail++; console.log('FAIL: ' + label); } }

const m = src.match(/\/\*F3-PURE-BEGIN[\s\S]*?\*\/([\s\S]*?)\/\*F3-PURE-END\*\//);
ck(!!m, 'F3-PURE block found');
const P = new Function(m[1] + '; return F3_P;')();

/* --- A2 window gating: 22:00–03:00 on the looping clock --- */
ck(P.inWindow(1319) === false, '21:59 is outside the window');
ck(P.inWindow(1320) === true, '22:00 opens the window');
ck(P.inWindow(1439) === true, '23:59 inside');
ck(P.inWindow(0) === true, 'midnight inside');
ck(P.inWindow(179) === true, '02:59 inside');
ck(P.inWindow(180) === false, '03:00 closes the window');
ck(P.inWindow(720) === false, 'noon is never a checkpoint');

/* --- night identity: the id turns over at 22:00, not at midnight (A1) --- */
const nBefore = P.nightIdAt(1319), nOpen = P.nightIdAt(1320);
ck(nOpen === nBefore + 1, 'nightId increments exactly at 22:00');
ck(P.nightIdAt(1320 + 300) === nOpen, 'the whole window shares one nightId (stable across midnight)');
ck(P.nightIdAt(1320 + 1440) === nOpen + 1, 'next night, next id');
ck(P.nightStartAbs(nOpen) === nOpen * 1440 - 120, 'night start = 22:00 of that night');
ck(P.nightStartAbs(P.nightIdAt(1320)) <= 1320, 'the window containing 22:00 day 0 starts at or before it');

/* --- 35% seeding: deterministic per (region, night), ~35% over the long run --- */
const a1 = P.planFor('oak', 41, 3), a2 = P.planFor('oak', 41, 3);
ck(JSON.stringify(a1) === JSON.stringify(a2), 'same region+night -> identical plan (determinism)');
const b1 = P.planFor('tysons', 41, 3);
ck(a1.site !== b1.site || a1.active !== b1.active || a1.startOff !== b1.startOff || a1.k9 !== b1.k9,
   'different regions draw different plans');
let act = 0, N = 2000;
for (let n = 0; n < N; n++) { if (P.planFor('oak', n, 3).active) act++; if (P.planFor('tysons', n + 5000, 3).active) act++; }
const frac = act / (2 * N);
ck(frac > 0.30 && frac < 0.40, 'active fraction ~35% over 4000 region-nights (got ' + frac.toFixed(3) + ')');
let siteOk = true, offOk = true, k9c = 0;
for (let n = 0; n < 500; n++) { const p = P.planFor('oak', n, 3);
  if (p.site < 0 || p.site > 2) siteOk = false;
  if (p.startOff < 0 || p.startOff > P.START_SPAN) offOk = false;
  if (p.k9) k9c++; }
ck(siteOk, 'site index always within the region table');
ck(offOk, 'start offset always fits the window (start + 90 <= 300)');
ck(k9c / 500 > 0.22 && k9c / 500 < 0.45, 'K9 share ~1/3 (got ' + (k9c / 500).toFixed(2) + ')');

/* --- the 90-minute live span --- */
const plan = { active: true, site: 0, startOff: 60, k9: false, nightId: 10, region: 'oak' };
const t0 = P.nightStartAbs(10) + 60;
ck(P.planActiveAt(plan, t0 - 1) === false, 'not live one minute before its start');
ck(P.planActiveAt(plan, t0) === true, 'live at its start');
ck(P.planActiveAt(plan, t0 + 89) === true, 'live at minute 89');
ck(P.planActiveAt(plan, t0 + 90) === false, 'gone at minute 90 (the cones are packed)');
ck(P.planActiveAt({ active: false, site: 0, startOff: 0, k9: false, nightId: 10 }, t0) === false,
   'an inactive plan is never live');
ck(P.planActiveAt(null, t0) === false, 'no plan, no checkpoint');

/* --- funnel geometry, both axes --- */
const sz = { axis: 'z', roadC: 110, x: 110, z: 430 };
let fr = P.frame(sz, 110, 430);
ck(fr.along === 0 && fr.lat === 0, 'z-axis: the stop point frames to (0,0)');
fr = P.frame(sz, 110 + 14, 430 - 20);
ck(fr.along === -20 && fr.lat === 14, 'z-axis: approach side is negative along, lat is x-offset');
const w = P.world(sz, -20, 14);
ck(w.x === 124 && w.z === 410, 'z-axis: world() inverts frame()');
const sx = { axis: 'x', roadC: 7450, x: -3200, z: 7450 };
fr = P.frame(sx, -3200 + 30, 7450 - 5);
ck(fr.along === 30 && fr.lat === -5, 'x-axis: along is x-offset, lat is z-offset');
const w2 = P.world(sx, 30, -5);
ck(w2.x === -3170 && w2.z === 7445, 'x-axis: world() inverts frame()');
ck(P.laneLat(sz, 1) === -5.5 && P.laneLat(sz, -1) === 5.5, 'z-road lanes: +z travel rides roadC-5.5 (I-95 SB precedent)');
ck(P.laneLat(sx, 1) === 5.5 && P.laneLat(sx, -1) === -5.5, 'x-road lanes: +x travel rides roadC+5.5 (I-495 EB precedent)');

/* --- commit / breach / reroute predicates (§4.3) --- */
ck(P.crossedCone({ along: -35, lat: 0 }) === true, 'at the cone line, in the corridor: committed');
ck(P.crossedCone({ along: -36, lat: 0 }) === false, 'one metre short of the cones: still free to reroute');
ck(P.crossedCone({ along: -10, lat: 15 }) === false, 'inside the cone span but outside the corridor: not committed');
ck(P.isBreach({ along: 0, lat: 20 }) === true, 'crossing the cone line laterally is a breach');
ck(P.isBreach({ along: 0, lat: 19 }) === false, 'at the breach line exactly: not yet');
ck(P.isBreach({ along: 70, lat: 25 }) === false, 'far past the funnel, lateral is just driving');

/* --- §4.5 run penalty: evasion + 1, floored at 1, capped at 6 --- */
ck(P.runStars(0) === 1, 'clean driver who runs: 1 star');
ck(P.runStars(1) === 2, 'one-star incident + checkpoint = 2');
ck(P.runStars(3) === 4, 'three + one = 4');
ck(P.runStars(5) === 6, 'five + one caps at 6');
ck(P.runStars(6) === 6, 'six stays six (the standing cap holds)');

/* --- §3.2/§3.3 pacing: the courtesy clock --- */
let acc = 0;
for (let i = 0; i < 17; i++) acc = P.paceStep(acc, true, 1);
ck(!P.courtesyReady(acc), '17 s of clean pacing: no courtesy roll yet');
acc = P.paceStep(acc, true, 1);
ck(P.courtesyReady(acc), '18 s of clean pacing: the dice may roll');
acc = P.paceStep(acc, false, 4);
ck(acc === 10, 'not pacing bleeds the clock at double rate (18 - 8 = 10)');
acc = P.paceStep(3, false, 10);
ck(acc === 0, 'the pacing clock floors at zero');

/* --- static invariants on the shipped source --- */
const f3 = src.slice(src.indexOf('FREEWAY F3'), src.indexOf('end FREEWAY F3'));
ck(f3.length > 8000, 'F3 section present');
ck(f3.indexOf('FW.setStop(true') >= 0 && f3.indexOf('FW.setStop(false') >= 0,
   'checkpoint deck stops ride the F1 setStop hook both ways (§4.3)');
ck(f3.indexOf('__GTJ_RADAR') < 0 && f3.indexOf('minimap') < 0,
   'NO cop blips: F3 never touches the radar/minimap');
ck(f3.indexOf('wnDoBust') >= 0, 'checkpoint arrests resolve through the shipped BUSTED flow');
ck(f3.indexOf('wnSpawnResponse') >= 0, 'a checkpoint run hands pursuit to the shipped wanted system (<=3 cap lives there)');
ck(f3.indexOf('runStars') >= 0 && f3.indexOf("crimes.indexOf('reckless')") >= 0,
   'the run files the evasion line and prices it +1 (§4.5)');
ck(f3.indexOf('ONL.active') >= 0, 'F3 stands down in Online (F4 scope)');
ck(f3.indexOf('__CIN') >= 0, 'F3 ticks skip during cutscenes');
ck(f3.indexOf('f2Radar(') >= 0, 'rolling patrol runs on the shipped F2 radar');
ck(f3.indexOf('f2ResolveTalk=function') >= 0 && f3.indexOf('courtesy') >= 0,
   'the courtesy stop is reachable through the wrapped F2 resolver (§3.3)');
ck(f3.indexOf('f2Contraband') >= 0, 'checkpoint contraband reads the shipped F2 cue');
ck(f3.indexOf('ticketTotal') >= 0, 'unpaid-ticket warnings read the shipped F2 ledger (§4.4)');
ck(f3.indexOf('SAVE.f3') >= 0 || f3.indexOf('f3Save') >= 0, 'night state persists on SAVE (served nights survive reload)');
const f2 = src.slice(src.indexOf('FREEWAY F2'), src.indexOf('end FREEWAY F2'));
ck(src.indexOf('end FREEWAY F2') < src.indexOf('FREEWAY F3'), 'F3 loads after F2 (same scope, wrap order holds)');

/* --- LEFTOVERS PASS: dc + georgetown activation --- */
ck(src.indexOf("var F3_REGIONS=['oak','tysons','dc','georgetown']") >= 0,
   'activation: F3_REGIONS includes dc + georgetown (leftovers pass)');
ck(f3.indexOf('ticketIssue') < 0 && f3.indexOf('f2IssueTicket') < 0,
   'no ticket is EVER issued inside the F3 block (checkpoints read the ledger, they never write it)');
['dc', 'georgetown'].forEach(function (rg) {
  const p1 = P.planFor(rg, 77, 3), p2 = P.planFor(rg, 77, 3);
  ck(JSON.stringify(p1) === JSON.stringify(p2), rg + ': same region+night -> identical plan (purity)');
  ck(p1.region === rg && p1.nightId === 77, rg + ': plan carries its region + nightId');
  let sOk = true, act = 0; const M = 2000;
  for (let n = 0; n < M; n++) { const p = P.planFor(rg, n, 3);
    if (p.site < 0 || p.site > 2) sOk = false;
    if (p.active) act++; }
  ck(sOk, rg + ': site index always within its 3 authored sites');
  const fr = act / M;
  ck(fr > 0.30 && fr < 0.40, rg + ': active fraction ~35% over 2000 nights (got ' + fr.toFixed(3) + ')');
});
ck(src.indexOf("dc:[") > src.indexOf('F3_SITES') && src.indexOf("georgetown:[") > src.indexOf('F3_SITES'),
   'dc + georgetown site tables are authored in F3_SITES');

console.log('F3 LOGIC: ' + pass + ' pass, ' + fail + ' fail');
process.exit(fail ? 1 : 0);
