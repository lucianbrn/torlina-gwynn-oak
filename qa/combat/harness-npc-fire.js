/* NPC RETURN FIRE — logic harness. Extracts the BYTE-EXACT NF_CORE (and the
   shipped CB_CORE for the real roster) from the built index.html and drives
   the fire-discipline state machine with seeded / queued RNGs.
   Run: node qa/combat/harness-npc-fire.js */
const fs = require('fs');
const src = fs.readFileSync(__dirname + '/../../index.html', 'utf8');
function extract(a, b) {
  const i = src.indexOf(a), j = src.indexOf(b);
  if (i < 0 || j < 0 || j <= i) throw new Error('markers missing: ' + a);
  return src.slice(i, j + b.length);
}
const cbCore = extract('/*__CB_CORE_START__*/', '/*__CB_CORE_END__*/');
const nfCore = extract('/*__NF_CORE_START__*/', '/*__NF_CORE_END__*/');
eval(cbCore); eval(nfCore);

let pass = 0, fail = 0;
function ok(cond, label) { if (cond) { pass++; } else { fail++; console.log('FAIL: ' + label); } }
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function queueRng(vals, fallback) { let i = 0; return function () { return i < vals.length ? vals[i++] : (fallback !== undefined ? fallback : 0.99); }; }
const G19 = CB_DEF_BY_ID['glock19'], HBAR = CB_DEF_BY_ID['hbar'], MOSS = CB_DEF_BY_ID['moss500'];
function ctx(over) { return Object.assign({ engaged: true, dist: 15, los: true, pSpeed: 0, pInCar: false, pStill: false, npcMoving: false, rng: mulberry32(7), now: 0 }, over || {}); }
function run(st, def, seconds, c, dt) { /* returns all shot events with sim-times */
  const out = [], ev = []; let t = 0; dt = dt || 1 / 60;
  while (t < seconds) { nfStep(st, def, dt, c, ev); for (const e of ev) out.push({ t: t, e: e }); t += dt; }
  return out;
}

/* 1 — loadouts: deterministic, all ids real roster guns, 5 areas x 3 posts */
for (let a = 0; a < 5; a++) for (let p = 0; p < 3; p++) {
  const id = nfPickWeapon(a, p, 123);
  ok(!!CB_DEF_BY_ID[id], 'loadout[' + a + '][' + p + '] is a roster def (' + id + ')');
  ok(nfPickWeapon(a, p, 999) === id, 'loadout deterministic regardless of seed');
}
ok(NF_LOADOUTS[4].indexOf('ar15std') >= 0 && NF_LOADOUTS[4].indexOf('switchg') >= 0, 'last stand escalates (AR + switch present)');
ok(CB_DEF_BY_ID[nfPickWeapon(-1, 0, 3)].mag > 0, 'generic arm() pick is a firearm');

/* 2 — wind-up: no shot inside the first 0.7 s of an engagement, first shot by ~1.6 s */
{
  const st = nfNewFire('glock19', 1); st.mag = G19.mag;
  const shots = run(st, G19, 3, ctx({ rng: mulberry32(11) }));
  ok(shots.length > 0, 'windup: shots eventually fire');
  ok(shots[0].t >= 0.68, 'windup: first shot not before 0.7 s (got ' + shots[0].t.toFixed(2) + ')');
  ok(shots[0].t <= 1.7, 'windup: first shot lands within 1.7 s (got ' + shots[0].t.toFixed(2) + ')');
}

/* 3 — semi cadence (Glock 19): bursts 2-4, gaps >= 0.26 s inside a burst, pauses >= 0.85 s, mag + reload */
{
  const st = nfNewFire('glock19', 2); st.mag = G19.mag;
  const shots = run(st, G19, 30, ctx({ rng: mulberry32(23) }));
  ok(shots.length >= 15, 'semi: sustained fire over 30 s (' + shots.length + ' shots)');
  let minIntra = 1e9, sawPause = false;
  for (let i = 1; i < shots.length; i++) {
    const gap = shots[i].t - shots[i - 1].t;
    if (gap > 0.8) sawPause = true; else if (gap < minIntra) minIntra = gap;
  }
  ok(minIntra >= 0.25, 'semi: intra-burst interval >= ~0.26 s (min ' + minIntra.toFixed(3) + ')');
  ok(sawPause, 'semi: burst pauses present');
  ok(st.mag >= 0 && st.mag <= G19.mag, 'semi: mag never negative / over cap');
}
/* reload: drain a mag on a timer and confirm the reload window equals def.reload */
{
  const st = nfNewFire('glock19', 3); st.mag = 1; st.phase = 'burst'; st.shotsLeft = 3; st.shotT = 0; st.warm = true;
  const ev = [];
  nfStep(st, G19, 0.016, ctx({ rng: () => 0.99 }), ev);
  ok(st.phase === 'reload' && Math.abs(st.t - G19.reload) < 1e-9, 'reload: entered at mag 0 with t == def.reload');
  const shots = run(st, G19, G19.reload + 0.2, ctx({ rng: () => 0.99 }));
  ok(shots.length === 0, 'reload: no shots during the reload window');
  ok(st.mag === G19.mag, 'reload: mag refilled to def.mag');
}

/* 4 — auto cadence (HBAR): interval == def.rof, bursts 3-5 */
{
  const st = nfNewFire('hbar', 4); st.mag = HBAR.mag;
  const shots = run(st, HBAR, 12, ctx({ rng: mulberry32(31) }));
  let minGap = 1e9, maxRun = 1, runLen = 1;
  for (let i = 1; i < shots.length; i++) {
    const gap = shots[i].t - shots[i - 1].t;
    if (gap < 0.5) { if (gap < minGap) minGap = gap; runLen++; if (runLen > maxRun) maxRun = runLen; }
    else runLen = 1;
  }
  ok(Math.abs(minGap - HBAR.rof) < 0.02, 'auto: intra-burst interval == def.rof (min gap ' + minGap.toFixed(3) + ')');
  ok(maxRun >= 3 && maxRun <= 5, 'auto: burst size within 3-5 (max run ' + maxRun + ')');
}

/* 5 — accuracy model shape */
{
  const near = nfHitChance(G19, 8, 0, false, false, false), far = nfHitChance(G19, 35, 0, false, false, false);
  const still = nfHitChance(G19, 15, 0, false, true, false), base = nfHitChance(G19, 15, 0, false, false, false);
  const moving = nfHitChance(G19, 15, 4, false, false, false), npcMov = nfHitChance(G19, 15, 0, false, false, true);
  const carFast = nfHitChance(G19, 15, 20, true, false, false);
  ok(near > far, 'acc: nearer is deadlier'); ok(still > base, 'acc: standing still/exposed raises hit chance');
  ok(moving < base, 'acc: player movement lowers hit chance'); ok(npcMov < base, 'acc: shooter movement lowers hit chance');
  ok(carFast < base, 'acc: fast car lowers hit chance');
  ok(far > 0 && near <= 0.72, 'acc: bounded (0, 0.72]');
  ok(nfHitChance(MOSS, 15, 0, false, false, false) < base, 'acc: shotgun spread penalty applies');
}

/* 6 — damage: forced hit, torso at close range = def.dmg; head = x2.2; falloff past rng */
{
  const st = nfNewFire('glock19', 5); st.mag = G19.mag; st.phase = 'burst'; st.shotsLeft = 2; st.shotT = 0; st.warm = true;
  const ev = [];
  nfStep(st, G19, 0.016, ctx({ dist: 10, rng: queueRng([0, 0.5]) }), ev); /* hit roll 0 -> hit, zone roll 0.5 -> torso */
  ok(ev.length === 1 && ev[0].hit && ev[0].zone === 'torso', 'dmg: forced torso hit produced');
  ok(Math.abs(ev[0].dmg - G19.dmg) < 1e-9, 'dmg: torso inside rng == def.dmg (' + ev[0].dmg + ')');
  const st2 = nfNewFire('glock19', 5); st2.mag = G19.mag; st2.phase = 'burst'; st2.shotsLeft = 2; st2.shotT = 0; st2.warm = true;
  const ev2 = [];
  nfStep(st2, G19, 0.016, ctx({ dist: 10, rng: queueRng([0, 0.01]) }), ev2); /* zone roll 0.01 -> head */
  ok(ev2[0].zone === 'head' && Math.abs(ev2[0].dmg - G19.dmg * 2.2) < 1e-9, 'dmg: headshot x2.2');
  ok(nfFalloff(G19, G19.rng) === 1 && nfFalloff(G19, G19.rng * 2) < 0.8, 'falloff: 1 inside rng, decays past it');
  const st3 = nfNewFire('moss500', 5); st3.mag = MOSS.mag; st3.phase = 'burst'; st3.shotsLeft = 1; st3.shotT = 0; st3.warm = true;
  const ev3 = [];
  nfStep(st3, MOSS, 0.016, ctx({ dist: 8, rng: queueRng([0, 0.5]) }), ev3);
  ok(Math.abs(ev3[0].dmg - MOSS.dmg * 1 * 1 * MOSS.pellets * 0.5) < 1e-9, 'dmg: shotgun pellets x0.5 aggregate (' + ev3[0].dmg + ')');
}

/* 7 — first-burst grace: a roll between graced and ungraced p misses burst 1, hits later */
{
  const pFull = nfHitChance(G19, 15, 0, false, false, false);
  const roll = pFull * 0.8; /* above 0.55*p, below p */
  ok(roll > pFull * 0.55 && roll < pFull, 'grace: test roll sits between graced and full p');
  const st = nfNewFire('glock19', 6); st.mag = G19.mag;
  const shots = run(st, G19, 20, ctx({ dist: 15, rng: () => roll }));
  let split = shots.length;
  for (let i = 1; i < shots.length; i++) { if (shots[i].t - shots[i - 1].t > 0.8) { split = i; break; } }
  const early = shots.slice(0, split), late = shots.slice(split);
  ok(early.length >= 2 && early.every(s => !s.e.hit), 'grace: first burst all misses at the in-between roll');
  ok(late.some(s => s.e.hit), 'grace: later bursts connect at the same roll');
}

/* 8 — no-fire guarantees: disengaged / out of range / no LOS */
{
  const stA = nfNewFire('glock19', 7); stA.mag = G19.mag;
  ok(run(stA, G19, 120, ctx({ engaged: false, rng: mulberry32(3) })).length === 0, 'no-fire: disengaged shooter never fires (120 s)');
  const stB = nfNewFire('glock19', 7); stB.mag = G19.mag;
  ok(run(stB, G19, 60, ctx({ dist: G19.rng * 2.2 + 5, rng: mulberry32(3) })).length === 0, 'no-fire: beyond rng*2.2 never fires');
  const stC = nfNewFire('glock19', 7); stC.mag = G19.mag;
  ok(run(stC, G19, 60, ctx({ los: false, rng: mulberry32(3) })).length === 0, 'no-fire: no line of sight, no shots (cover is absolute)');
  const stD = nfNewFire('glock19', 7); stD.mag = G19.mag;
  const shotsD = run(stD, G19, 60, ctx({ rng: () => 0.99 }));
  ok(shotsD.length > 10 && shotsD.every(s => !s.e.hit), 'no-fire: rng pinned high = all misses, cadence intact');
}

console.log('NPC-FIRE HARNESS: ' + pass + ' PASS, ' + fail + ' FAIL');
process.exit(fail ? 1 : 0);
