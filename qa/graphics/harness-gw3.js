#!/usr/bin/env node
/* GW3 harness: static assertions for the Graphics Wave 3 module (night pools,
   plain-path sky, wet coverage), the per-building lit-window edit, and the
   int46 light-shaft block. Runtime census lives in window.__GW3 (probe).
   Usage: node harness-gw3.js <index.html> <int46.js> */
const fs = require('fs');
const src = fs.readFileSync(process.argv[2], 'utf8');
const i46 = fs.readFileSync(process.argv[3], 'utf8');
let pass = 0, fail = 0;
function ok(name, cond) { if (cond) { pass++; } else { fail++; console.log('FAIL', name); } }
function count(hay, needle) { return hay.split(needle).length - 1; }

/* ---- module presence / placement ---- */
ok('GW3 module present', src.includes('GRAPHICS WAVE 3') && src.includes('window.__GW3'));
ok('GW3 module once', count(src, 'end GRAPHICS WAVE 3 (world module)') === 1);
ok('GW3 after GW2', src.indexOf('GRAPHICS WAVE 3') > src.indexOf('end GRAPHICS WAVE 2'));
ok('GW3 census fields', ['poolLamps', 'poolGlow', 'puddles', 'stars', 'moon', 'wetChase', 'skyOn'].every(f => src.includes(f)));

/* ---- (i) lamp pools ---- */
ok('pools iterate streetLights', /streetLights\.forEach/.test(src.slice(src.indexOf('GRAPHICS WAVE 3'))));
ok('pool state from lamp colour', src.includes("getHex()===0xffd9a0"));
ok('pool lamp-guard parent check', src.includes('!!sd.sl.lamp.parent'));
ok('arterial glow traversal', src.includes('ob.material!==LAMP_GLOW_MAT') && src.includes('ob.scale.x-2.8'));
ok('pool material additive shared', src.includes('poolMat') && src.includes('AdditiveBlending'));

/* ---- (ii) lit-window variance (winPane edit) ---- */
ok('winPane per-building ratio', src.includes('0.10+(((seed>>>13)%5)*0.04)'));
ok('flat 0.27 gone from winPane', !src.includes('var lit=srnd()<0.27;'));

/* ---- (iii) sky parity ---- */
ok('sky gated on chain off', src.includes('window.__RENDER.chain'));
ok('900 stars', src.includes('var N=900'));
ok('moon disc', src.includes('CircleGeometry(24,28)'));
ok('moon perf-cull exempt', src.includes('moon.frustumCulled=false'));
ok('sky weather table', src.includes('SKYC={clear:1,overcast:0.05,rain:0.02,drizzle:0.12,fog:0.04,storm:0.02}'));

/* ---- (iv) wet: puddle extension + chase ---- */
const mod = src.slice(src.indexOf('GRAPHICS WAVE 3'), src.indexOf('end GRAPHICS WAVE 3 (world module)'));
for (const r of ['oak', 'tysons', 'vienna', 'dc', 'gt']) ok('puddle region ' + r, mod.includes("k:'" + r + "'"));
ok('puddle scan quotas', mod.includes('quota:6') && mod.includes('quota:4') && mod.includes('quota:3'));
ok('puddle asphalt acceptance', mod.includes('J3ASPHALT(gx,gz,0)') && mod.includes('__SURF.asphaltAt'));
ok('puddle separation 55m', mod.includes('55*55'));
ok('puddle region oracles', mod.includes('G6HEIGHT') && mod.includes('G7HEIGHT') && mod.includes('J3HEIGHT'));
ok('puddles pushed to shared set', mod.includes('window.__PUDDLES.push'));
ok('puddle shared material', mod.includes('window.__PUDDLE_MAT'));
ok('chase rows road', mod.includes('0x6e6e6e') && mod.includes('r:0.36'));
ok('chase rows lot', mod.includes('0x787878') && mod.includes('r:0.44'));
ok('chase rows conc', mod.includes('0xa3a3a3') && mod.includes('r:0.58'));
ok('chase excludes shared WET mats', mod.includes('[roadMat,lotMat,wornMat,concMat,grassMat]'));

/* ---- int46 shafts ---- */
ok('int46 shaft group', i46.includes("int46:gw3-shafts"));
ok('int46 3 shafts + 3 patches', i46.includes('gw3={shafts:3,patches:3}'));
ok('int46 shaft sun windows', i46.includes('HRS=[[13,18.6],[10,16.5],[7.5,13.5]]'));
ok('int46 shaft weather table', i46.includes('WXK={clear:1,overcast:0.35'));
ok('int46 census intact', i46.includes('window.__INT46.census='));
ok('int46 rooms registry', i46.includes('rooms.gw3shafts'));

/* ---- shipped markers intact ---- */
ok('ENGSAMP present', src.includes('ENGSAMP'));
ok('ps2 cards present', src.includes('-ps2'));

console.log(`GW3 HARNESS: ${pass} pass / ${fail} fail`);
process.exit(fail ? 1 : 0);
