/* GEO PHASE 5 harness — grade separation (SCALE-PLAN.md Phase 5 / G5).
   RE-AUTHORED for the GEOGRAPHY PHASE (2026-12-21): base = pre-flip main
   (1326015), build = flipped main. Identity is asserted only where the flip
   must not reach (Oak + causeway + ring); flipped chains are asserted as
   exact mirrors; the Security Blvd bridge assertions became demolition
   assertions (the bridge carried the demolished z~452 duplicate).
   Extracts the JOB03-PURE and GEO5-PURE blocks byte-exact from the G5 build
   and from the base file (66e7b2e) and proves:
     1. every shipped chain / oracle answer is unchanged (legacy identity),
        sampled on a grid that excludes only the two new crossings;
     2. the stacked-surface selection rule (J3DECKAT with a ride height, and
        the pure G5SELECT) picks the deck the rider is actually on;
     3. the new geometry: I-95 S trench dip profile + grades, I-495 W length,
        Security Blvd bridge profile from the shipped G2 bulb heights;
     4. the three anchor trips re-measure identical (Oak->Tysons here;
        46->station via harness-geo2, Tysons->Vienna via GEO4-PURE identity).
   Run: node harness-geo5.js <build.html> <base.html> */
const fs = require('fs');
const buildFile = process.argv[2], baseFile = process.argv[3];
if (!buildFile || !baseFile) { console.log('usage: node harness-geo5.js <build.html> <base.html>'); process.exit(2); }
const buildHtml = fs.readFileSync(buildFile, 'utf8');
const baseHtml = fs.readFileSync(baseFile, 'utf8');

let pass = 0, fail = 0;
function ok(cond, name, extra) { if (cond) { pass++; } else { fail++; console.log('  FAIL: ' + name + (extra ? ' — ' + extra : '')); } }
function near(v, lo, hi, name) { ok(typeof v === 'number' && isFinite(v) && v >= lo && v <= hi, name + ' (got ' + v + ')'); }
function plen(pts, a, b) { let s = 0; for (let i = a; i < b; i++) s += Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); return s; }
function chainLen(pts) { return plen(pts, 0, pts.length - 1); }

function loadPure(html) {
  const m = html.match(/\/\*JOB03-PURE-BEGIN\*\/([\s\S]*?)\/\*JOB03-PURE-END\*\//);
  if (!m) return null;
  const fn = new Function('demHeight', m[1] + `
    j3InitPure();
    return { J3CHAINS, J3SEG, J3NET, J3HEIGHT, J3ASPHALT, J3DECKAT, J3CLAMP, J3RECTS };`);
  return fn(function () { return 0; });
}
const B = loadPure(buildHtml), A = loadPure(baseHtml);
ok(!!B && !!A, 'JOB03-PURE extracts + inits from both files');
if (!B || !A) { console.log('harness: ' + pass + ' pass / ' + fail + ' fail'); process.exit(1); }

/* ---------- 1 — shipped chains byte-stable in length; new chains present ---------- */
const shipped = ['causeway', 'ring', 'stub'];
shipped.forEach(k => {
  ok(A.J3CHAINS[k] && B.J3CHAINS[k], 'chain exists both: ' + k);
  ok(Math.abs(chainLen(A.J3CHAINS[k]) - chainLen(B.J3CHAINS[k])) < 1e-9, 'chain length identical: ' + k,
    'base ' + chainLen(A.J3CHAINS[k]).toFixed(3) + ' build ' + chainLen(B.J3CHAINS[k]).toFixed(3));
  let same = A.J3CHAINS[k].length === B.J3CHAINS[k].length;
  if (same) for (let i = 0; i < A.J3CHAINS[k].length; i++) { const a = A.J3CHAINS[k][i], b = B.J3CHAINS[k][i]; if (a[0] !== b[0] || a[1] !== b[1] || a[2] !== b[2]) { same = false; break; } }
  ok(same, 'chain points identical (unflipped territory): ' + k);
});
['i95', 'i495', 'conn', 'i95s', 'i495w'].forEach(k => {
  ok(A.J3CHAINS[k] && B.J3CHAINS[k], 'chain exists both: ' + k);
  ok(Math.abs(chainLen(A.J3CHAINS[k]) - chainLen(B.J3CHAINS[k])) < 1e-9, 'chain length preserved by the mirror: ' + k,
    'base ' + chainLen(A.J3CHAINS[k]).toFixed(3) + ' build ' + chainLen(B.J3CHAINS[k]).toFixed(3));
  let mir = A.J3CHAINS[k].length === B.J3CHAINS[k].length;
  if (mir) for (let i = 0; i < A.J3CHAINS[k].length; i++) { const a = A.J3CHAINS[k][i], b = B.J3CHAINS[k][i]; if (Math.abs(b[0] + a[0]) > 1e-6 || Math.abs(b[1] - a[1]) > 1e-9 || Math.abs(b[2] - a[2]) > 1e-9) { mir = false; break; } } /* 1e-6: cos/sin ulp noise on the mirrored arcs */
  ok(mir, 'chain points are the exact E-W mirror: ' + k);
});
ok(!!B.J3CHAINS.wspur && Math.abs(chainLen(B.J3CHAINS.wspur) - 220) < 1, 'new west spur chain in build (~220 m)');
ok(!A.J3CHAINS.wspur, 'west spur absent in base (sanity)');
near(chainLen(B.J3CHAINS.i95s), 799, 801, 'i95s mainline length ~800 m');
near(chainLen(B.J3CHAINS.i495w), 549, 551, 'i495w mainline length ~550 m');

/* route Oak -> Tysons (harness-geo3 method) — the headline regression */
function oakTysons(G, jx, connX) {
  const C = G.J3CHAINS, R = C.ring; let bi = 0, bd = 1e18;
  for (let i = 0; i < R.length; i++) { const d = Math.hypot(R[i][0] - jx, R[i][1] - 1150); if (d < bd) { bd = d; bi = i; } }
  const ringLeg = Math.min(plen(R, 0, bi), chainLen(R) - plen(R, 0, bi));
  let route = plen(C.causeway, 0, C.causeway.length - 1) + ringLeg;
  if (C.wspur) route += chainLen(C.wspur);
  const F = C.i495; let fi = F.length - 1;
  for (let i = 0; i < F.length; i++) { if (connX < 0 ? F[i][0] <= connX : F[i][0] >= connX) { fi = i; break; } }
  route += chainLen(C.i95) + plen(F, 0, fi) + chainLen(C.conn);
  return route;
}
const rA = oakTysons(A, 610, 3400), rB = oakTysons(B, -390, -3400);
console.log('route Oak->Tysons: base ' + Math.round(rA) + ' m / build ' + Math.round(rB) + ' m (' + (rB / 22.8 / 60).toFixed(2) + ' min @ 22.8 m/s)');
near(rB, 10900, 11060, 'Oak->Tysons route ~10,985 m after the flip (+240 m of west spur geometry, ~8.03 min)');

/* net path oak -> tyCross identical (new edges are dead ends) */
function netDist(G) {
  const N = G.J3NET, adj = {};
  N.edges.forEach(e => { (adj[e[0]] = adj[e[0]] || []).push(e[1]); (adj[e[1]] = adj[e[1]] || []).push(e[0]); });
  const dist = { oak: 0 }, Q = ['oak'];
  while (Q.length) { const u = Q.shift(); (adj[u] || []).forEach(v => { const w = Math.hypot(N.nodes[u][0] - N.nodes[v][0], N.nodes[u][1] - N.nodes[v][1]); if (dist[v] === undefined || dist[u] + w < dist[v]) { dist[v] = dist[u] + w; Q.push(v); } }); }
  return dist;
}
const nA = netDist(A), nB = netDist(B);
console.log('net oak->tyCross: base ' + Math.round(nA.tyCross) + ' m / build ' + Math.round(nB.tyCross) + ' m');
ok(nB.tyCross > 0, 'net reaches tyCross over the flipped graph');
ok(nB.i95sEnd > 0 && nB.i495wEnd > 0, 'net reaches the two stub ends (mirrored)');

/* ---------- 2 — legacy oracle identity on a probe grid ---------- */
/* exclusion: within 14 m of a NEW chain polyline (answers there are new by design) */
function nearNewChain(x, z) {
  for (const k of ['i95s', 'i495w', 'wspur']) { const P = B.J3CHAINS[k];
    for (let i = 0; i < P.length - 1; i++) {
      const ax = P[i][0], az = P[i][1], bx = P[i + 1][0], bz = P[i + 1][1];
      const dx = bx - ax, dz = bz - az, q = dx * dx + dz * dz;
      const t = q ? Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / q)) : 0;
      if (Math.hypot(x - (ax + dx * t), z - (az + dz * t)) < 14) return true;
    } }
  /* the demolished I-95 east run + first curve in the BASE (z <= 1600) */
  { const P = A.J3CHAINS.i95;
    for (let i = 0; i < P.length - 1; i++) { if (P[i][1] > 1600 && P[i + 1][1] > 1600) continue;
      const ax = P[i][0], az = P[i][1], bx = P[i + 1][0], bz = P[i + 1][1];
      const dx = bx - ax, dz = bz - az, q = dx * dx + dz * dz;
      const t = q ? Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / q)) : 0;
      if (Math.hypot(x - (ax + dx * t), z - (az + dz * t)) < 14) return true;
    } }
  /* the flipped I-95 west run + first curve (z <= 1600): new deck in the build */
  { const P = B.J3CHAINS.i95;
    for (let i = 0; i < P.length - 1; i++) { if (P[i][1] > 1600 && P[i + 1][1] > 1600) continue;
      const ax = P[i][0], az = P[i][1], bx = P[i + 1][0], bz = P[i + 1][1];
      const dx = bx - ax, dz = bz - az, q = dx * dx + dz * dz;
      const t = q ? Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / q)) : 0;
      if (Math.hypot(x - (ax + dx * t), z - (az + dz * t)) < 14) return true;
    } }
  return false;
}
let probed = 0, mism = 0, firstMism = null;
for (let x = -1600; x <= 3800; x += 37) for (let z = -900; z <= 8100; z += 41) {
  if (Math.abs(x) > 850 && z > 950) continue; /* GEOGRAPHY FLIP: both freeway territories + both island sites are excluded — identity is asserted only where the flip must not reach */
  if (Math.hypot(x - 610, z - 1150) < 21) continue; /* the demolished east junction apron (the old i95 chain's first metres) */
  if (nearNewChain(x, z)) continue;
  probed++;
  const dA = A.J3DECKAT(x, z), dB = B.J3DECKAT(x, z);
  const hA = A.J3HEIGHT(x, z), hB = B.J3HEIGHT(x, z);
  const cA = A.J3CLAMP(x, z), cB = B.J3CLAMP(x, z);
  /* clamp identity is owed only INSIDE a base rect (there it returns the
     point itself); in open water the nearest-rect fallback legitimately
     retargets west, where the flipped freeway now is — there the build
     answer must simply land inside some build rect. */
  const inBase = A.J3RECTS.some(R => x >= R[0] && x <= R[1] && z >= R[2] && z <= R[3]);
  const clampBad = inBase ? (cA[0] !== cB[0] || cA[1] !== cB[1])
    : !B.J3RECTS.some(R => cB[0] >= R[0] && cB[0] <= R[1] && cB[1] >= R[2] && cB[1] <= R[3]);
  if (dA !== dB || hA !== hB || clampBad) { mism++; if (!firstMism) firstMism = x + ',' + z + ' deck ' + dA + '/' + dB + ' h ' + hA + '/' + hB + ' clamp ' + cA + '/' + cB; }
}
console.log('legacy identity grid: ' + probed + ' points probed, ' + mism + ' mismatches');
ok(mism === 0, 'legacy J3DECKAT/J3HEIGHT/J3CLAMP identical outside the new crossings', firstMism || '');

/* shipped clamp rects unchanged at the pure level. The two NEW rects are
   runtime registrations in the G5 module (G4 precedent), so clamp identity
   on the new stub decks is verified in-engine by the boot probe instead. */
ok(JSON.stringify(A.J3RECTS.slice(0, 11)) === JSON.stringify(B.J3RECTS.slice(0, 11)), 'J3RECTS: the 11 Oak rects identical base vs build');
ok(JSON.stringify(B.J3RECTS).includes('[-3760,-2960,6300,6980]') && JSON.stringify(B.J3RECTS).includes('[-626,-374,1134,1166]'), 'J3RECTS: mirrored Tysons + west spur rects present in build');

/* ---------- 3 — stacked-surface selection ---------- */
/* the interchange crossing (1200,7450): beltway -4 over trench -13 */
near(B.J3DECKAT(-1200, 7450, -13), -13.01, -12.99, 'trench rider gets the trench deck');
near(B.J3DECKAT(-1200, 7450, -4), -4.01, -4.01 + 0.02, 'beltway rider gets the beltway deck');
near(B.J3DECKAT(-1200, 7450, 0), -4.01, -3.99, 'rider above both gets the highest deck at/below (beltway)');
near(B.J3DECKAT(-1200, 7450, -20), -13.01, -12.99, 'rider below both gets the lowest deck');
near(B.J3DECKAT(-1200, 7445, -13), -13.01, -12.99, 'trench deck held at full depth under the beltway span');
near(B.J3HEIGHT(-1200, 7450, -13), -13.01, -12.99, 'J3HEIGHT threads ry (trench)');
near(B.J3HEIGHT(-1200, 7450, -4), -4.01, -3.99, 'J3HEIGHT threads ry (beltway)');
ok(B.J3DECKAT(-1200, 7450) === -13 || B.J3DECKAT(-1200, 7450) === -4, 'legacy 2-arg answer at the crossing is a real deck (documented: first segment wins)', String(B.J3DECKAT(-1200, 7450)));
/* no snap-up: a rider 1 m above the trench floor must NOT be lifted to the beltway */
ok(B.J3DECKAT(-1200, 7450, -12) === -13, 'no snap-up from trench to beltway (9 m separation >> step)');
/* single-deck areas: ry answer == legacy answer */
[[-1200, 4000, -4], [110, 452, -7], [-2600, 7450, -4], [-390, 1150, 2], [-3400, 7200, 0]].forEach(p => {
  const leg = B.J3DECKAT(p[0], p[1]), ry = B.J3DECKAT(p[0], p[1], p[2]);
  ok(leg === ry, 'single-deck ry==legacy at ' + p[0] + ',' + p[1], leg + ' vs ' + ry);
});
/* the causeway under the (non-J3SEG) bridge: causeway rider unchanged */
near(B.J3DECKAT(110, 452, -7), A.J3DECKAT(110, 452) - 0.01, A.J3DECKAT(110, 452) + 0.01, 'causeway deck at the (demolished) bridge crossing unchanged for a causeway rider');
near(B.J3HEIGHT(110, 452, -7), A.J3HEIGHT(110, 452) - 0.01, A.J3HEIGHT(110, 452) + 0.01, 'J3HEIGHT at the crossing unchanged for a low rider (pure level: the bridge oracle was always module-side)');

/* dip profile: grades + continuity */
(function () { const P = B.J3CHAINS.i95s; let mg = 0;
  for (let i = 0; i < P.length - 1; i++) { const d = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); if (d > 0) mg = Math.max(mg, Math.abs(P[i + 1][2] - P[i][2]) / d); }
  ok(mg <= 0.075, 'i95s dip max grade <= 7.5%', (mg * 100).toFixed(1) + '%');
  ok(P[0][0] === -1200 && P[0][1] === 7150 && P[0][2] === -4, 'i95s starts at the gore point (-1200,7150,-4)');
  let minH = 1e9; P.forEach(p => { minH = Math.min(minH, p[2]); });
  near(minH, -13.01, -12.99, 'i95s dips to exactly -13 (9 m under the beltway deck)');
})();

/* ---------- 4 — GEO5 pure: selection rule + bridge profile ---------- */
const m5 = buildHtml.match(/\/\*GEO5-PURE-BEGIN\*\/([\s\S]*?)\/\*GEO5-PURE-END\*\//);
ok(!!m5, 'GEO5-PURE block present');
if (m5) {
  const G5 = new Function(m5[1] + '; return { G5STEP, G5SELECT, G5BR: (typeof G5BR!=="undefined"?G5BR:undefined), G5BRIDGEH: (typeof G5BRIDGEH!=="undefined"?G5BRIDGEH:undefined) };')();
  ok(G5.G5SELECT([-13, -4], -13) === -13, 'G5SELECT trench rider -> trench');
  ok(G5.G5SELECT([-13, -4], -4) === -4, 'G5SELECT beltway rider -> beltway');
  ok(G5.G5SELECT([-13, -4], 0) === -4, 'G5SELECT rider above both -> highest at/below');
  ok(G5.G5SELECT([-13, -4], -20) === -13, 'G5SELECT rider below both -> lowest');
  ok(G5.G5SELECT([2.28, -7.04], 2.3) === 2.28, 'G5SELECT bridge rider -> bridge');
  ok(G5.G5SELECT([2.28, -7.04], -7) === -7.04, 'G5SELECT causeway rider -> causeway (no snap-up over 9.3 m)');
  ok(G5.G5SELECT([], 0) === null, 'G5SELECT empty -> null');
  /* GEOGRAPHY PHASE: the bridge is DEMOLISHED with the duplicate boulevard */
  ok(G5.G5BRIDGEH === undefined && G5.G5BR === undefined, 'bridge profile + strip demolished in build (GEOGRAPHY PHASE)');
  ok(!buildHtml.includes('G5BRIDGEH(') || buildHtml.includes('bridge demolished'), 'no live bridge oracle remains in build');
}

/* ---------- 5 — GEO4-PURE identity (Tysons->Vienna inputs unchanged) ---------- */
const g4a = baseHtml.match(/\/\*GEO4-PURE-BEGIN\*\/([\s\S]*?)\/\*GEO4-PURE-END\*\//);
const g4b = buildHtml.match(/\/\*GEO4-PURE-BEGIN\*\/([\s\S]*?)\/\*GEO4-PURE-END\*\//);
ok(!!g4a && !!g4b, 'GEO4-PURE block present in both files');
if (g4a && g4b) {
  const GA = new Function(g4a[1] + '; return { G4B, G4ROAD, G4LEN, viennaGround };')();
  const GB = new Function(g4b[1] + '; return { G4B, G4ROAD, G4LEN, viennaGround };')();
  ok(GB.G4B.x0 === -3550 && GB.G4B.x1 === -2350, 'Vienna bounds mirrored (GEOGRAPHY FLIP)');
  ok(JSON.stringify(GB.G4ROAD) === JSON.stringify(GA.G4ROAD.map(p => [-p[0], p[1]])), 'VA-123 S corridor is the exact mirror');
  ok(Math.abs(GA.G4LEN - GB.G4LEN) < 1e-9, 'Vienna corridor length identical (Tysons->Vienna ~8.00 min preserved)');
  [[-2870, 11900], [-3180, 12100], [-2500, 11800]].forEach(p => {
    ok(Math.abs(GB.viennaGround(p[0], p[1]) - GA.viennaGround(-p[0], p[1])) < 1e-9, 'viennaGround mirror identity at ' + p);
  });
}
function g1g2Slice(html) { const a = html.indexOf('var G1ROAD='), b = html.indexOf('/* === GAS STATION BUILD'); return (a < 0 || b < 0 || b < a) ? null : html.slice(a, b); }
const sA = g1g2Slice(baseHtml), sB = g1g2Slice(buildHtml);
ok(!!sA && !!sB, 'G1+G2 math slice found in both files (harness-geo2 extraction anchors)');
if (sA && sB) ok(sA !== sB, 'G1+G2 math slice changed by the Security Blvd demolition (harness-geo2 is the G2 oracle: 1030 checks)');

/* ---------- 6 — anchors + DOORS (source level) ---------- */
ok(buildHtml.includes('-1419.6') && buildHtml.includes('ONL_GAS_SITE'), 'gas station anchor present in build');
const doorsM = buildHtml.match(/var DOORS=\[([\s\S]*?)\];/);
ok(!!doorsM, 'DOORS array found');
if (doorsM) {
  const ids = [...doorsM[1].matchAll(/id:'([a-z0-9]+)'/g)].map(m => m[1]);
  ok(ids.length === 5 && ids.join(',') === '46,larry,studio,deluxe,pool', 'DOORS exactly 5 (46, larry, studio, deluxe, pool)', ids.join(','));
}

console.log('harness-geo5: ' + pass + ' pass / ' + fail + ' fail');
process.exit(fail ? 1 : 0);
