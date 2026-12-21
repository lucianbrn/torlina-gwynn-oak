/* GEO PHASE 3 harness — extracts the JOB03-PURE block byte-exact from a built
   index.html and measures it. Run against base (a256460) and the G3 build:
     node harness-geo3.js <index.html> <label>
   Pure block only: G1/G2 oracles are absent here by design (J3HEIGHT guards
   them with typeof), so Oak-land heights fall through exactly as documented. */
const fs = require('fs');
const file = process.argv[2], label = process.argv[3] || file;
const html = fs.readFileSync(file, 'utf8');
const m = html.match(/\/\*JOB03-PURE-BEGIN\*\/([\s\S]*?)\/\*JOB03-PURE-END\*\//);
if (!m) { console.log('FAIL: pure block not found in ' + file); process.exit(1); }
const src = m[1];
const demHeight = function () { return 0; }; /* stub: home-slab DEM, only used by j3GroundEst at home */
const ctx = {};
const fn = new Function('demHeight', src + `
  j3InitPure();
  return { J3CHAINS, J3SEG, J3NET, J3TY, J3TYOFF: (typeof J3TYOFF!=='undefined'?J3TYOFF:null),
    J3CONNPROF: (typeof J3CONNPROF!=='undefined'?J3CONNPROF:null),
    J3HEIGHT, J3ASPHALT, J3SURFACE, J3DECKAT, J3CLAMP, tysonsSurf, tysonsGround, J3RECTS,
    route: (typeof __route === 'function') ? __route() : null };`);
/* route helper injected via a second pass: recompute here instead (chains are enough) */
const G = fn(demHeight);

let pass = 0, fail = 0;
function ok(cond, name, extra) { if (cond) { pass++; } else { fail++; console.log('  FAIL: ' + name + (extra ? ' — ' + extra : '')); } }
function plen(pts, a, b) { let s = 0; for (let i = a; i < b; i++) s += Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); return s; }
function chainLen(pts) { return plen(pts, 0, pts.length - 1); }

console.log('== ' + label + ' ==');
const C = G.J3CHAINS;
console.log('chains:', Object.keys(C).join(', '));
const lens = {}; for (const k of Object.keys(C)) lens[k] = Math.round(chainLen(C[k]));
console.log('chain lengths:', JSON.stringify(lens));

/* route Oak -> Tysons: causeway + ring[0..spurJ] + (spur | i95+i495-to-connJ+conn) */
const R = C.ring; let bi = 0, bd = 1e18;
for (let i = 0; i < R.length; i++) { const d = Math.hypot(R[i][0] + 390, R[i][1] - 1150); if (d < bd) { bd = d; bi = i; } }
/* GEOGRAPHY FLIP: the spur junction is on the ring's WEST straight, which the
   ring array reaches last — the drive takes the shorter way around the
   two-way loop, the exact mirror of the old east-side measurement (898 m). */
const ringLeg = Math.min(plen(R, 0, bi), chainLen(R) - plen(R, 0, bi));
let route = plen(C.causeway, 0, C.causeway.length - 1) + ringLeg;
let legDesc = '';
if (C.wspur) { route += chainLen(C.wspur); legDesc = 'wspur ' + Math.round(chainLen(C.wspur)); }
if (C.i95) {
  const F = C.i495; let fi = F.length - 1;
  for (let i = 0; i < F.length; i++) { if (F[i][0] <= -3400) { fi = i; break; } }
  const leg = chainLen(C.i95) + plen(F, 0, fi) + chainLen(C.conn);
  route += leg; legDesc += ' i95+i495+conn ' + Math.round(leg);
}
const mins = route / 22.8 / 60;
console.log('route Oak->Tysons: ' + Math.round(route) + ' m (' + legDesc + '), ' + mins.toFixed(2) + ' min @ 22.8 m/s cruise');

/* net path oak -> tyCross (chords, should track the route) */
(function () {
  const N = G.J3NET, adj = {};
  N.edges.forEach(e => { (adj[e[0]] = adj[e[0]] || []).push(e[1]); (adj[e[1]] = adj[e[1]] || []).push(e[0]); });
  const dist = { oak: 0 }, prev = {}, Q = ['oak'];
  while (Q.length) { const u = Q.shift(); (adj[u] || []).forEach(v => { const w = Math.hypot(N.nodes[u][0] - N.nodes[v][0], N.nodes[u][1] - N.nodes[v][1]); if (dist[v] === undefined || dist[u] + w < dist[v]) { dist[v] = dist[u] + w; prev[v] = u; Q.push(v); } }); }
  console.log('net oak->tyCross: ' + Math.round(dist.tyCross || -1) + ' m');
  ok(dist.tyCross > 0, 'net reaches tyCross');
})();

if (C.i95) {
  /* ---- G3 assertions ---- */
  ok(route >= 10200 && route <= 11400, 'route in 10.2–11.4 km band', Math.round(route));
  ok(mins >= 7.0 && mins <= 9.2, 'route time in ~8 min ±15% band', mins.toFixed(2));
  ok(Math.abs(G.J3TYOFF.dx + 1860) < 1e-9 && Math.abs(G.J3TYOFF.dz - 5490) < 1e-9, 'offset is -1860/+5490 (GEOGRAPHY FLIP)');
  ok(G.J3TY.x0 === -3730 && G.J3TY.x1 === -2990 && G.J3TY.z0 === 6330 && G.J3TY.z1 === 6950, 'world island bounds (mirrored)');
  /* continuity: freeway chains are densely sampled (<= 45 m gaps, flat -4);
     the conn is a PROFILE chain like the shipped spur it replaces (<= 200 m
     gaps, height steps <= 3.2 — the spur's own largest step, (1090,-1)->(1175,2.2)) */
  ['i95', 'i495'].forEach(k => { const P = C[k]; let mg = 0, mh = 0;
    for (let i = 0; i < P.length - 1; i++) { mg = Math.max(mg, Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1])); mh = Math.max(mh, Math.abs(P[i + 1][2] - P[i][2])); }
    ok(mg <= 45, k + ' max point gap <= 45 m', mg.toFixed(1)); ok(mh <= 0.01, k + ' deck flat at -4', mh.toFixed(2)); });
  (function () { const P = C.conn; let mg = 0, mh = 0;
    for (let i = 0; i < P.length - 1; i++) { mg = Math.max(mg, Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1])); mh = Math.max(mh, Math.abs(P[i + 1][2] - P[i][2])); }
    ok(mg <= 200, 'conn max point gap <= 200 m (spur precedent)', mg.toFixed(1)); ok(mh <= 3.21, 'conn max height step <= spur precedent 3.2', mh.toFixed(2)); })();
  /* deck oracle along the new chains: every point covered, heights in band */
  let bad = 0, firstBad = null;
  ['i95', 'i495', 'conn'].forEach(k => { const P = C[k];
    for (let i = 0; i < P.length; i++) { const h = G.J3DECKAT(P[i][0], P[i][1]); if (h === null || h < -4.7 || h > 4.6) { bad++; if (!firstBad) firstBad = k + '@' + P[i][0] + ',' + P[i][1] + '=' + h; } } });
  ok(bad === 0, 'J3DECKAT covers every new-chain point', firstBad || '');
  /* island oracles in world coords == local tysonsSurf */
  [[-3360, 6640], [-3200, 6400], [-3600, 6800], [-3400, 6940], [-3050, 6350]].forEach(p => {
    const w = G.J3HEIGHT(p[0], p[1]), l = G.tysonsSurf(G.J3TYOFF.dx - p[0], p[1] - 5490);
    ok(w !== null && Math.abs(w - Math.max(l, (G.J3DECKAT(p[0], p[1]) === null ? -1e9 : G.J3DECKAT(p[0], p[1])))) < 0.01 || (w !== null && Math.abs(w - l) < 0.01), 'J3HEIGHT world==local at ' + p, 'w=' + w + ' l=' + l);
  });
  ok(G.J3ASPHALT(-3360, 6640, 0) === true, 'asphalt on VA-7 (world, mirrored)');
  ok(G.J3ASPHALT(-3400, 7200, 0) === true, 'asphalt on connector (world, mirrored)');
  ok(G.J3ASPHALT(-1200, 4000, 0) === true, 'asphalt on I-95 S (world, mirrored)');
  ok(G.J3ASPHALT(1500, 1150, 0) === false, 'no asphalt at old VA-7 site');
  ok(G.J3HEIGHT(1500, 1150) < -19, 'old island site is open water', String(G.J3HEIGHT(1500, 1150)));
  ok(G.J3SURFACE(-3200, 6400) === 'grass', 'island grass (world, mirrored)');
  ok(G.J3SURFACE(-3420, 6745) === 'asphalt', 'mall pad asphalt (world, mirrored)');
  /* clamp: identity on the new world, finite elsewhere */
  [[-1200, 4000], [-3400, 7450], [-3360, 6640], [610, 1150], [110, 700], [-390, 1150]].forEach(p => { const c = G.J3CLAMP(p[0], p[1]); ok(c[0] === p[0] && c[1] === p[1], 'clamp identity at ' + p, c.join(',')); });
  /* conn profile: starts at deck, ends at VA-123 flat height */
  const CP = G.J3CONNPROF;
  ok(CP && CP[0][1] === -4 && CP[CP.length - 1][1] > 3 && CP[CP.length - 1][1] < 4.6, 'conn profile -4 -> island height', JSON.stringify(CP && CP[CP.length - 1]));
  /* G1/G2 fallthrough safety in isolation (no crash, sea answer off-map) */
  ok(G.J3HEIGHT(-1419.6, -96.4) === -19.85, 'station point falls through to G1 in the full file (sea here, G1 absent)', String(G.J3HEIGHT(-1419.6, -96.4)));
} else {
  /* ---- base-file assertions (before numbers) ---- */
  ok(route >= 1900 && route <= 2300, 'base route ~2.07 km', Math.round(route));
  ok(G.J3HEIGHT(1500, 1150) !== null && G.J3HEIGHT(1500, 1150) > 0, 'base island at old site');
}
console.log('harness: ' + pass + ' pass / ' + fail + ' fail');
process.exit(fail ? 1 : 0);
