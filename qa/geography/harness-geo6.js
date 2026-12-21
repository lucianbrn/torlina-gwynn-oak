/* GEO PHASE 6 harness — extracts the JOB03-PURE + GEO6-PURE blocks byte-exact
   from a built index.html and measures the Southeast DC oracles.
     node harness-geo6.js <index.html> <label>
   G1/G2/G4/G5 oracles are absent here by design (J3HEIGHT guards them with
   typeof), so non-DC heights fall through exactly as documented. */
const fs = require('fs');
const file = process.argv[2], label = process.argv[3] || file;
const html = fs.readFileSync(file, 'utf8');
function block(tag) {
  const m = html.match(new RegExp('/\\*' + tag + '-PURE-BEGIN\\*/([\\s\\S]*?)/\\*' + tag + '-PURE-END\\*/'));
  if (!m) { console.log('FAIL: ' + tag + ' pure block not found in ' + file); process.exit(1); }
  return m[1];
}
const src = block('JOB03') + '\n' + block('GEO6');
const demHeight = function () { return 0; }; /* stub: home-slab DEM, only used by j3GroundEst at home */
const fn = new Function('demHeight', src + `
  j3InitPure();
  return { G6B, G6LEN, G6PROJ, G6POINT, G6HEIGHT, G6ASPHALT, G6TERRAIN, dcGround, dcSurf, J3HEIGHT, J3ASPHALT };`);
const G = fn(demHeight);

let pass = 0, fail = 0;
function ok(cond, name, extra) { if (cond) { pass++; } else { fail++; console.log('  FAIL: ' + name + (extra ? ' — ' + extra : '')); } }
function near(v, lo, hi) { return typeof v === 'number' && v >= lo && v <= hi; }

console.log('== ' + label + ' ==');
console.log('corridor length:', Math.round(G.G6LEN), 'm');

/* corridor geometry */
ok(near(G.G6LEN, 1900, 2050), 'corridor length in band', String(G.G6LEN));
const p0 = G.G6POINT(0), pE = G.G6POINT(G.G6LEN);
ok(p0.x === -1200 && p0.z === 7960, 'corridor starts at the retired stub end', JSON.stringify(p0));
ok(pE.x === -1050 && pE.z === 9900, 'corridor lands on the South Capitol head', JSON.stringify(pE));
ok(G.G6PROJ(-1200, 8760).d < 4, 'oak-dc gate plane sits on the centreline');

/* corridor oracle */
ok(near(G.G6HEIGHT(-1200, 8600), -2.4, -1.0), 'corridor mid height on profile', String(G.G6HEIGHT(-1200, 8600)));
ok(G.G6ASPHALT(-1200, 8600) === true, 'corridor asphalt');
ok(G.G6ASPHALT(-1200, 5000) === false, 'no corridor asphalt on the Oak freeway leg');
ok(G.G6TERRAIN(-1200, 8600) !== null && G.G6TERRAIN(-600, 8600) === null, 'terrain strip is corridor-scoped');

/* island oracle */
ok(near(G.G6HEIGHT(-1080, 10200), 0, 9), 'South Capitol surface height', String(G.G6HEIGHT(-1080, 10200)));
ok(G.G6HEIGHT(-1800, 10400) < -19, 'Anacostia channel bed is below the sea', String(G.G6HEIGHT(-1800, 10400)));
ok(G.G6HEIGHT(-1550, 10432) > 0, 'Sousa Bridge causeway holds plateau height', String(G.G6HEIGHT(-1550, 10432)));
ok(G.G6HEIGHT(-1965, 10320) > 0, 'Buzzard Point far bank is land', String(G.G6HEIGHT(-1965, 10320)));
ok(G.G6ASPHALT(-950, 10400) === true, 'MLK Ave asphalt');
ok(G.G6ASPHALT(-800, 10484) === true, 'Pennsylvania Ave asphalt');
ok(G.G6ASPHALT(-1700, 10300) === false, 'riverfront park is not asphalt');
ok(G.G6ASPHALT(-1800, 10400) === false, 'the river is not asphalt');
ok(G.G6ASPHALT(3360, 6640) === false, 'no DC asphalt leaks to the old Tysons site');

/* through the shipped J3HEIGHT chain (the one-line hook) */
ok(G.J3HEIGHT(-1080, 10200) === G.G6HEIGHT(-1080, 10200), 'J3HEIGHT routes DC island points to G6HEIGHT');
ok(G.J3ASPHALT(-1200, 8600) === true, 'J3ASPHALT sees the DC corridor');

console.log('harness-geo6: ' + pass + ' pass / ' + fail + ' fail');
process.exit(fail ? 1 : 0);
