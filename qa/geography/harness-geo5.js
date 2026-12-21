/* GEO PHASE 5 harness — GOLDEN re-author (LEFTOVERS PASS, 2026-12-21).
   The original harness was DIFFERENTIAL: build (post-flip) vs base (pre-flip
   1326015), asserting flipped chains as exact mirrors of the pre-flip file.
   That premise expired once the flip itself shipped — every later base is
   already flipped, so build-vs-base compares a file to itself and the 11
   "failures" were the harness, not the game (fail set proven byte-identical
   on base-vs-base control; golden values measured from pristine 137a649 are
   IDENTICAL on the patched leftovers build — no game defect found).
   This golden version pins the shipped flipped geography directly:
   chain point-hashes + lengths, J3RECTS hash, the legacy-oracle probe-grid
   answer hash (14,706 points), net-graph distances, the Oak->Tysons route,
   GEO4/Vienna goldens, the G1+G2 slice hash (post-demolition state), plus
   the build-only behavioural checks carried over (stacked-deck selection,
   dip profile, GEO5-PURE selection rule, bridge demolished, DOORS, gas).
   Run: node harness-geo5.js <build.html>            (golden, single file)
        node harness-geo5.js <build.html> <ignored>  (legacy 2-arg call ok) */
const fs = require('fs');
const crypto = require('crypto');
const buildFile = process.argv[2];
if (!buildFile) { console.log('usage: node harness-geo5.js <build.html>'); process.exit(2); }
const buildHtml = fs.readFileSync(buildFile, 'utf8');
const H = s => crypto.createHash('sha256').update(s).digest('hex').slice(0, 16);

let pass = 0, fail = 0;
function ok(cond, name, extra) { if (cond) { pass++; } else { fail++; console.log('  FAIL: ' + name + (extra ? ' — ' + extra : '')); } }
function near(v, lo, hi, name) { ok(typeof v === 'number' && isFinite(v) && v >= lo && v <= hi, name + ' (got ' + v + ')'); }
function plen(pts, a, b) { let s = 0; for (let i = a; i < b; i++) s += Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); return s; }
function chainLen(pts) { return plen(pts, 0, pts.length - 1); }

/* ---------- GOLDENS (measured from pristine main 137a649, 2026-12-21) ---------- */
const GOLD = {
  chains: {
    causeway: { n: 5,   len: 514,         hash: 'd7dd30fd2731f1bb' },
    ring:     { n: 191, len: 3593.444049, hash: '784390d02c6dc82e' },
    wspur:    { n: 12,  len: 220,         hash: '5d9867ca691ed6b5' },
    i95:      { n: 363, len: 6932.376972, hash: 'fea7cef2000c5c27' },
    i495:     { n: 111, len: 2200,        hash: 'b02a4c6eb27e415c' },
    conn:     { n: 6,   len: 510,         hash: '9677b7a28b0e5d2f' },
    stub:     { n: 3,   len: 102,         hash: 'ce53b62841db683a' },
    i95s:     { n: 41,  len: 800,         hash: '4f79e68a1f855b40' },
    i495w:    { n: 29,  len: 550,         hash: 'a25465fd74444dfa' }
  },
  rectsHash: '03146580e72d923e', rects: 19,
  net: { tyCross: 11144.364, i95sEnd: 8810.1, i495wEnd: 8984.364, tySpawn: 10844.364, mall: 11171.271 },
  grid: { probed: 14706, hash: '7b7b0f02415d4589' },
  g4: { bounds: [-3550, -2350], len: 4125.349412, roadHash: 'c1bff77d0d4be3c7',
        vgSamples: [0.885872559, 1.833802711, 2.270249476] },
  g1g2: { len: 13870, hash: '1a84da6ceddedf3a' },
  route: 10984.738
};

function loadPure(html) {
  const m = html.match(/\/\*JOB03-PURE-BEGIN\*\/([\s\S]*?)\/\*JOB03-PURE-END\*\//);
  if (!m) return null;
  const fn = new Function('demHeight', m[1] + `
    j3InitPure();
    return { J3CHAINS, J3SEG, J3NET, J3HEIGHT, J3ASPHALT, J3DECKAT, J3CLAMP, J3RECTS };`);
  return fn(function () { return 0; });
}
const B = loadPure(buildHtml);
ok(!!B, 'JOB03-PURE extracts + inits from build');
if (!B) { console.log('harness-geo5 (golden): ' + pass + ' pass / ' + fail + ' fail'); process.exit(1); }

/* ---------- 1 — chains pinned to goldens (the flipped geography, frozen) ---------- */
for (const k of Object.keys(GOLD.chains)) {
  const P = B.J3CHAINS[k], g = GOLD.chains[k];
  ok(!!P, 'chain exists: ' + k);
  if (!P) continue;
  ok(P.length === g.n, 'chain point count golden: ' + k, 'got ' + P.length + ' want ' + g.n);
  ok(Math.abs(chainLen(P) - g.len) < 1e-6, 'chain length golden: ' + k, 'got ' + chainLen(P).toFixed(6) + ' want ' + g.len);
  ok(H(JSON.stringify(P)) === g.hash, 'chain points golden hash: ' + k);
}
ok(H(JSON.stringify(B.J3RECTS)) === GOLD.rectsHash && B.J3RECTS.length === GOLD.rects, 'J3RECTS golden hash (' + GOLD.rects + ' rects)');
ok(JSON.stringify(B.J3RECTS).includes('[-3760,-2960,6300,6980]') && JSON.stringify(B.J3RECTS).includes('[-626,-374,1134,1166]'), 'J3RECTS: mirrored Tysons + west spur rects present');

/* route Oak -> Tysons (harness-geo3 method, flipped junction params) */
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
const rB = oakTysons(B, -390, -3400);
console.log('route Oak->Tysons: build ' + Math.round(rB) + ' m (' + (rB / 22.8 / 60).toFixed(2) + ' min @ 22.8 m/s), golden ' + GOLD.route);
ok(Math.abs(rB - GOLD.route) < 0.01, 'Oak->Tysons route golden (~10,985 m, ~8.03 min)');

/* net-graph distances pinned */
function netDist(G) {
  const N = G.J3NET, adj = {};
  N.edges.forEach(e => { (adj[e[0]] = adj[e[0]] || []).push(e[1]); (adj[e[1]] = adj[e[1]] || []).push(e[0]); });
  const dist = { oak: 0 }, Q = ['oak'];
  while (Q.length) { const u = Q.shift(); (adj[u] || []).forEach(v => { const w = Math.hypot(N.nodes[u][0] - N.nodes[v][0], N.nodes[u][1] - N.nodes[v][1]); if (dist[v] === undefined || dist[u] + w < dist[v]) { dist[v] = dist[u] + w; Q.push(v); } }); }
  return dist;
}
const nB = netDist(B);
for (const k of Object.keys(GOLD.net)) ok(Math.abs(nB[k] - GOLD.net[k]) < 0.01, 'net distance golden: oak->' + k, 'got ' + nB[k] + ' want ' + GOLD.net[k]);

/* ---------- 2 — legacy oracle answers pinned on the probe grid ---------- */
/* same grid + exclusions as the differential original; answers hashed */
function nearNewChain(x, z) {
  for (const k of ['i95s', 'i495w', 'wspur']) { const P = B.J3CHAINS[k];
    for (let i = 0; i < P.length - 1; i++) {
      const ax = P[i][0], az = P[i][1], bx = P[i + 1][0], bz = P[i + 1][1];
      const dx = bx - ax, dz = bz - az, q = dx * dx + dz * dz;
      const t = q ? Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / q)) : 0;
      if (Math.hypot(x - (ax + dx * t), z - (az + dz * t)) < 14) return true;
    } }
  { const P = B.J3CHAINS.i95;
    for (let i = 0; i < P.length - 1; i++) { if (P[i][1] > 1600 && P[i + 1][1] > 1600) continue;
      const ax = P[i][0], az = P[i][1], bx = P[i + 1][0], bz = P[i + 1][1];
      const dx = bx - ax, dz = bz - az, q = dx * dx + dz * dz;
      const t = q ? Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / q)) : 0;
      if (Math.hypot(x - (ax + dx * t), z - (az + dz * t)) < 14) return true;
    } }
  return false;
}
let parts = [], probed = 0;
for (let x = -1600; x <= 3800; x += 37) for (let z = -900; z <= 8100; z += 41) {
  if (Math.abs(x) > 850 && z > 950) continue;
  if (Math.hypot(x - 610, z - 1150) < 21) continue;
  if (nearNewChain(x, z)) continue;
  probed++;
  parts.push(x + ',' + z + ':' + B.J3DECKAT(x, z) + '/' + B.J3HEIGHT(x, z) + '/' + B.J3CLAMP(x, z).join(','));
}
console.log('legacy oracle grid: ' + probed + ' points probed');
ok(probed === GOLD.grid.probed, 'oracle grid probe count golden', 'got ' + probed);
ok(H(parts.join(';')) === GOLD.grid.hash, 'oracle grid answers golden hash (J3DECKAT/J3HEIGHT/J3CLAMP)');

/* ---------- 3 — stacked-surface selection (build-only, carried over) ---------- */
near(B.J3DECKAT(-1200, 7450, -13), -13.01, -12.99, 'trench rider gets the trench deck');
near(B.J3DECKAT(-1200, 7450, -4), -4.01, -4.01 + 0.02, 'beltway rider gets the beltway deck');
near(B.J3DECKAT(-1200, 7450, 0), -4.01, -3.99, 'rider above both gets the highest deck at/below (beltway)');
near(B.J3DECKAT(-1200, 7450, -20), -13.01, -12.99, 'rider below both gets the lowest deck');
near(B.J3DECKAT(-1200, 7445, -13), -13.01, -12.99, 'trench deck held at full depth under the beltway span');
near(B.J3HEIGHT(-1200, 7450, -13), -13.01, -12.99, 'J3HEIGHT threads ry (trench)');
near(B.J3HEIGHT(-1200, 7450, -4), -4.01, -3.99, 'J3HEIGHT threads ry (beltway)');
ok(B.J3DECKAT(-1200, 7450) === -13 || B.J3DECKAT(-1200, 7450) === -4, 'legacy 2-arg answer at the crossing is a real deck (documented: first segment wins)', String(B.J3DECKAT(-1200, 7450)));
ok(B.J3DECKAT(-1200, 7450, -12) === -13, 'no snap-up from trench to beltway (9 m separation >> step)');
[[-1200, 4000, -4], [110, 452, -7], [-2600, 7450, -4], [-390, 1150, 2], [-3400, 7200, 0]].forEach(p => {
  const leg = B.J3DECKAT(p[0], p[1]), ry = B.J3DECKAT(p[0], p[1], p[2]);
  ok(leg === ry, 'single-deck ry==legacy at ' + p[0] + ',' + p[1], leg + ' vs ' + ry);
});
near(B.J3DECKAT(110, 452, -7), -7.05, -6.95, 'causeway deck at the (demolished) bridge crossing ~-7.04 for a causeway rider');
near(B.J3HEIGHT(110, 452, -7), -7.05, -6.95, 'J3HEIGHT at the crossing ~-7.04 for a low rider');

/* dip profile: grades + continuity */
(function () { const P = B.J3CHAINS.i95s; let mg = 0;
  for (let i = 0; i < P.length - 1; i++) { const d = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); if (d > 0) mg = Math.max(mg, Math.abs(P[i + 1][2] - P[i][2]) / d); }
  ok(mg <= 0.075, 'i95s dip max grade <= 7.5%', (mg * 100).toFixed(1) + '%');
  ok(P[0][0] === -1200 && P[0][1] === 7150 && P[0][2] === -4, 'i95s starts at the gore point (-1200,7150,-4)');
  let minH = 1e9; P.forEach(p => { minH = Math.min(minH, p[2]); });
  near(minH, -13.01, -12.99, 'i95s dips to exactly -13 (9 m under the beltway deck)');
})();

/* ---------- 4 — GEO5 pure: selection rule + bridge demolished ---------- */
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
  ok(G5.G5BRIDGEH === undefined && G5.G5BR === undefined, 'bridge profile + strip demolished in build (GEOGRAPHY PHASE)');
  ok(!buildHtml.includes('G5BRIDGEH(') || buildHtml.includes('bridge demolished'), 'no live bridge oracle remains in build');
}

/* ---------- 5 — GEO4-PURE goldens (Vienna, flipped state frozen) ---------- */
const g4b = buildHtml.match(/\/\*GEO4-PURE-BEGIN\*\/([\s\S]*?)\/\*GEO4-PURE-END\*\//);
ok(!!g4b, 'GEO4-PURE block present');
if (g4b) {
  const GB = new Function(g4b[1] + '; return { G4B, G4ROAD, G4LEN, viennaGround };')();
  ok(GB.G4B.x0 === GOLD.g4.bounds[0] && GB.G4B.x1 === GOLD.g4.bounds[1], 'Vienna bounds golden (mirrored, GEOGRAPHY FLIP)');
  ok(H(JSON.stringify(GB.G4ROAD)) === GOLD.g4.roadHash, 'VA-123 S corridor points golden hash');
  ok(Math.abs(GB.G4LEN - GOLD.g4.len) < 1e-6, 'Vienna corridor length golden (Tysons->Vienna ~8.00 min preserved)', 'got ' + GB.G4LEN);
  [[-2870, 11900], [-3180, 12100], [-2500, 11800]].forEach((p, i) => {
    ok(Math.abs(GB.viennaGround(p[0], p[1]) - GOLD.g4.vgSamples[i]) < 1e-9, 'viennaGround golden at ' + p, 'got ' + GB.viennaGround(p[0], p[1]));
  });
}
function g1g2Slice(html) { const a = html.indexOf('var G1ROAD='), b = html.indexOf('/* === GAS STATION BUILD'); return (a < 0 || b < 0 || b < a) ? null : html.slice(a, b); }
const sB = g1g2Slice(buildHtml);
ok(!!sB, 'G1+G2 math slice found (harness-geo2 extraction anchors)');
if (sB) ok(sB.length === GOLD.g1g2.len && H(sB) === GOLD.g1g2.hash, 'G1+G2 math slice golden hash (post-demolition state frozen; harness-geo2 is the G2 oracle: 1030 checks)');

/* ---------- 6 — anchors + DOORS (source level) ---------- */
ok(buildHtml.includes('-1419.6') && buildHtml.includes('ONL_GAS_SITE'), 'gas station anchor present in build');
const doorsM = buildHtml.match(/var DOORS=\[([\s\S]*?)\];/);
ok(!!doorsM, 'DOORS array found');
if (doorsM) {
  const ids = [...doorsM[1].matchAll(/id:'([a-z0-9]+)'/g)].map(m => m[1]);
  ok(ids.length === 5 && ids.join(',') === '46,larry,studio,deluxe,pool', 'DOORS exactly 5 (46, larry, studio, deluxe, pool)', ids.join(','));
}

console.log('harness-geo5 (golden): ' + pass + ' pass / ' + fail + ' fail');
process.exit(fail ? 1 : 0);
