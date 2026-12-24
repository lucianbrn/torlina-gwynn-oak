#!/usr/bin/env node
/* GW4 harness: static assertions for the Graphics Wave 4 module (region-edge
   skyline shells) and the GRADE LOCK (GradePass TUNE + TIMES palette).
   Runtime census lives in window.__GW4 (probe).
   Usage: node harness-gw4.js <index.html> */
const fs = require('fs');
const src = fs.readFileSync(process.argv[2], 'utf8');
let pass = 0, fail = 0;
function ok(name, cond) { if (cond) { pass++; } else { fail++; console.log('FAIL', name); } }
function count(hay, needle) { return hay.split(needle).length - 1; }

const m0 = src.indexOf('GRAPHICS WAVE 4 (2026-12-21)');
const m1 = src.indexOf('end GRAPHICS WAVE 4');
const mod = (m0 >= 0 && m1 > m0) ? src.slice(m0, m1) : '';

/* ---- module presence / placement ---- */
ok('GW4 module present', m0 >= 0 && src.includes('window.__GW4'));
ok('GW4 module once', count(src, 'end GRAPHICS WAVE 4') === 1);
ok('GW4 after GW3', m0 > src.indexOf('end GRAPHICS WAVE 3 (world module)'));
ok('GW4 census fields', ['shells', 'shellTotal', 'skipped', 'grade', 'nfNow', 'emisNow'].every(f => mod.includes(f)));

/* ---- (A) skyline shells ---- */
for (const r of ['oak', 'tysons', 'vienna', 'dc', 'gt']) ok('shell region ' + r, mod.includes("k:'" + r + "'"));
ok('special downtown DC', mod.includes("k:'dc-downtown'") && mod.includes('9900+rnd()*500'));
ok('special rosslyn', mod.includes("'gt-rosslyn'") && mod.includes('7300+rnd()*280'));
ok('region bounds oak', mod.includes('x0:-178.5,x1:178.5'));
ok('region bounds tysons', mod.includes('x0:-3730') && mod.includes('z1:7010'));
ok('region bounds vienna', mod.includes('z0:11200') && mod.includes('z1:12810'));
ok('region bounds dc', mod.includes('x0:-2050,x1:-350') && mod.includes('z1:11050'));
ok('region bounds gt', mod.includes('x0:-2900, x1:-1500') && mod.includes('z0:7650'));
ok('height oracles used', mod.includes('meshHeight(x,z)') && mod.includes('J3HEIGHT(x,z)') && mod.includes('G6HEIGHT(x,z)') && mod.includes('G7HEIGHT(x,z)'));
ok('oracle clamped sample', mod.includes('Math.max(R.x0,Math.min(R.x1,x))'));
ok('base sunk 4m', mod.includes('base:base-4'));
ok('two instanced meshes', count(mod, 'new THREE.InstancedMesh') === 2);
ok('shells frustumCulled off', count(mod, 'frustumCulled=false') === 2);
ok('facade canvas grid', mod.includes('COLS=8,ROWS=16') && mod.includes('CanvasTexture'));
ok('night emissive map', mod.includes('emissiveMap:texE') && mod.includes('emissive:0xffbe78'));
ok('night tick nightFactor', mod.includes('nightFactor(clockMin)') && mod.includes('emissiveIntensity=0.90*nf'));
ok('roof caps', mod.includes('GW4 shell roof caps') && mod.includes('0x3f4448'));
ok('tysons second row', mod.includes('row2:[190,280,45,100]'));
ok('oak south side ringed (HORIZON F3)', mod.includes('sides:{z0:true,z1:true,x0:true,x1:true}'));

/* ---- placement guards ---- */
ok('chain guard 100m', mod.includes('chainDist(x,z)<100') && mod.includes('window.J3CHAINS'));
ok('dc-295 segment guard', mod.includes('[-1200,7960,-1050,9900]'));
ok('gt leg B segment guard', mod.includes('[-1531,8850,-1365,9600]'));
ok('gt leg A box guard', mod.includes('x>-3120&&x<-2680&&z>7480&&z<8260'));
ok('asphalt rejection', mod.includes('J3ASPHALT(x,z,0)') && mod.includes('asphaltAt(x,z)'));
ok('skip census counters', mod.includes("GW4.skipped[why]++") && mod.includes('GW4.skipped.oracle++'));

/* ---- (C) grade lock ---- */
ok('TUNE locked values', ['sat:0.90', 'con:0.22', 'vig:0.30', 'grain:0', 'ca:0', 'expoDay:1.30', 'expoNight:1.28'].every(v => src.includes(v)));
ok('TUNE lock comment', src.includes('GW4 GRADE LOCK') && src.includes('OWNER FIX 12-09'));
ok('TIMES lock comment', count(src, 'GW4 GRADE LOCK') === 2);
ok('TIMES dawn hexes', src.includes('sky:0x939ea6') && src.includes('fog:0x87919b') && src.includes('sun:0xc7bba8'));
ok('TIMES noon hexes', src.includes('sky:0xa3aeb2') && src.includes('fog:0x93a1a9') && src.includes('sun:0xe0ded7'));
ok('TIMES night hexes', src.includes('sky:0x0d1420') && src.includes('fog:0x141c28') && src.includes('sun:0x9ab8ff'));
ok('WEATHERS clear fogD', src.includes('fogD:0.0028'));
ok('grade census asserts tune', mod.includes('expoDay:1.30,expoNight:1.28') && mod.includes('G.locked=(G.mismatch.length===0)'));
ok('grade census asserts times', mod.includes('0x939ea6') && mod.includes('0xa3aeb2') && mod.includes('0x0d1420'));

/* ---- shipped markers intact ---- */
ok('ENGSAMP present', src.includes('ENGSAMP'));
ok('ps2 cards present', src.includes('-ps2'));

console.log(`GW4 HARNESS: ${pass} pass / ${fail} fail`);
process.exit(fail ? 1 : 0);
