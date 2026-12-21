#!/usr/bin/env node
/* GW2 harness: pure-block logic + tier edits + markers, extracted from the
   built index.html (GEO6/GEO7 harness pattern). Usage:
   node harness-gw2.js <index.html> */
const fs = require('fs');
const src = fs.readFileSync(process.argv[2], 'utf8');
let pass = 0, fail = 0;
function ok(name, cond) { if (cond) { pass++; } else { fail++; console.log('FAIL', name); } }
function extractBlock(a, b) {
  const i = src.indexOf(a), j = src.indexOf(b);
  if (i < 0 || j < 0 || j <= i) throw new Error('block not found: ' + a);
  return src.slice(i, j + b.length);
}
const pure = extractBlock('/*GW2-PURE-BEGIN*/', '/*GW2-PURE-END*/');
const GW2PURE = new Function(pure + '\nreturn GW2PURE;')();

/* species: exactly 3 new species x 2 variants, sane grower params */
const spNames = Object.keys(GW2PURE.species).sort();
ok('species set', JSON.stringify(spNames) === JSON.stringify(['birch', 'poplar', 'willow']));
for (const sp of spNames) {
  const vs = GW2PURE.species[sp];
  ok(sp + ' has 2 variants', Array.isArray(vs) && vs.length === 2);
  ok(sp + ' seeds distinct', vs[0].seed !== vs[1].seed);
  for (const v of vs) {
    const o = v.o;
    ok(sp + ' params sane', o.trunk > 2 && o.trunk < 9 && o.r0 > 0.1 && o.r0 < 0.6 &&
      o.depth >= 3 && o.depth <= 5 && o.spread > 0.2 && o.spread < 1.0 &&
      o.lenMul > 0.4 && o.lenMul <= 1.0 && o.radMul > 0.3 && o.radMul < 0.6);
  }
}
/* species are character-distinct: willow droops widest, poplar narrowest,
   birch thinnest trunk */
ok('willow widest spread', GW2PURE.species.willow[0].o.spread > GW2PURE.species.poplar[0].o.spread);
ok('poplar narrow', GW2PURE.species.poplar[0].o.spread < GW2PURE.species.birch[0].o.spread);
ok('birch thinnest trunk', GW2PURE.species.birch[0].o.r0 < GW2PURE.species.willow[0].o.r0);

/* regions: all five present with targets */
for (const r of ['georgetown', 'dc', 'tysons', 'vienna', 'oak']) {
  const R = GW2PURE.regions[r];
  ok('region ' + r, !!R && R.x1 > R.x0 && R.z1 > R.z0 && R.grass > 0);
}
ok('new-region tree targets', ['georgetown', 'dc', 'tysons', 'vienna'].every(r => GW2PURE.regions[r].trees >= 30));
ok('vienna bounds north (probe0: spawn z~11900)', GW2PURE.regions.vienna.z0 > 11000 && GW2PURE.regions.vienna.z1 > 12000);

/* classifier on the real shipped-GLB material names */
const C = GW2PURE.classifyMat;
ok('civic tire', C('Tire_MAT') === 'tyre');
ok('nx wheels', C('Wheels') === 'wheel');
ok('ram light', C('RAM_1500TRX_2021LightA_Material') === 'lens');
ok('ram wheel', C('RAM_1500TRX_2021Wheel1A_3D_3DWheel2A_Material') === 'wheel');
ok('camaro light geo', /light/i.test('CHEVROLET_CAMARO_2016Light_Geo_lodA') && C('CHEVROLET_CAMARO_2016Light_Geo_lodA') === 'lens');
ok('ls400 vehiclelights', C('vehiclelights128') === 'lens');
ok('ls400 reflector', C('textured_reflector') === 'lens');
ok('ls400 wheel', C('celsior_ucf10_wheel__spec') === 'wheel');
ok('palette skipped', C('PaletteMaterial001') === 'skip');
ok('fphong skipped', C('Fphong6SG1') === 'skip');
ok('cgphong skipped', C('CGphong16SG1') === 'skip');
ok('paint untouched', C('Textures_A_Clearcoat') === null);
ok('body untouched', C('Body_MAT') === null);
ok('window untouched', C('Window') === null);
ok('empty safe', C('') === null && C(undefined) === null);

/* tier edits present, others untouched */
ok('high carDetailM 60', /high:\s*\{[^}]*carDetailM:60/.test(src));
ok('medium carDetailM 40', /medium:\s*\{[^}]*carDetailM:40/.test(src));
ok('low untouched 20', /low:\s*\{[^}]*carDetailM:20/.test(src));
ok('ultra untouched 0', /ultra:\s*\{[^}]*carDetailM:0/.test(src));
ok('sw untouched 25', /sw:\s*\{[^}]*carDetailM:25/.test(src));
ok('TIER_EXPECT matches', GW2PURE.TIER_EXPECT.high === 60 && GW2PURE.TIER_EXPECT.medium === 40);

/* module wiring + shipped markers intact */
ok('module inserted once', (src.match(/GRAPHICS WAVE 2/g) || []).length >= 2 && src.includes('window.__GW2'));
ok('module after GEO7 anchor', src.indexOf('GRAPHICS WAVE 2') > src.indexOf('end GEO PHASE 7'));
ok('ENGSAMP present', src.includes('ENGSAMP'));
ok('ps2 cards present', src.includes('-ps2'));

console.log(`GW2 HARNESS: ${pass} pass / ${fail} fail`);
process.exit(fail ? 1 : 0);
