'use strict';
/* STORY5 (M19 finale) logic harness — runs the EXACT module source extracted from the
   built index.html, plus the exact Ch.1 framework segment, exact combat factories and
   the exact Online unlock predicate, inside a stubbed closure (Ch.1 QA precedent).
   Usage: node qa/missions/harness-ch5.js [path-to-index.html] */
const fs = require('fs');
const vm = require('vm');
const src = fs.readFileSync(process.argv[2] || 'index.html', 'utf8');

function sliceBetween(a, b) {
  const i = src.indexOf(a), j = src.indexOf(b, i + a.length);
  if (i < 0 || j < 0 || j <= i) throw new Error('slice failed: ' + a);
  return src.slice(i, j);
}
function extractFn(name) {
  const i = src.indexOf('function ' + name + '(');
  if (i < 0) throw new Error('fn not found: ' + name);
  let d = 0, k = src.indexOf('{', i);
  for (let p = k; p < src.length; p++) {
    if (src[p] === '{') d++;
    else if (src[p] === '}') { d--; if (d === 0) return src.slice(i, p + 1); }
  }
  throw new Error('unbalanced: ' + name);
}
const cbDefs = sliceBetween('var CB_DEFS=[', '];') + '];\n' +
  'var CB_DEF_BY_ID={}; CB_DEFS.forEach(function(d){CB_DEF_BY_ID[d.id]=d;});\n' +
  'var CB_TRUNK_CAP=14;\n' +
  'var CB_CAPS={sidearm:2,longarm:2,melee:1,explosive:1,equipment:1};\n' +
  ['cbBaseState','cbMakeInst','cbMakeItem','cbEnsure','cbNewState','cbTrunkPut','cbTrunkTake','cbCarriedUids',
   'cbClassCount','cbCanCarry','cbAddCarried','cbRemoveCarried','cbHolster','cbEquip','cbSt','cbCarUid']
   .map(extractFn).join('\n');
const ch1 = sliceBetween('var STORY={', '/* ===================== end MISSIONS — STORY FRAMEWORK + CHAPTER 1');
const s5  = sliceBetween('/* ===================== MISSIONS — STORY CHAPTER 5', '/* ===================== end MISSIONS — STORY CHAPTER 5');
const onl = extractFn('onlStoryComplete') + '\n' + extractFn('isOnlineUnlocked');

let PASS = 0, FAIL = 0;
function ck(cond, label) { if (cond) { PASS++; } else { FAIL++; console.log('  FAIL: ' + label); } }

function makeWorld() {
  const sb = {};
  sb.window = sb;
  sb.console = console; sb.setTimeout = setTimeout; sb.JSON = JSON; sb.Math = Math;
  sb.$ = function () { return { style: {} }; };
  sb.SAVE = { cash: 500, missionsDone: [], talks: {}, chainStep: 0, breakdownArmed: false,
    lineupDone: true, carId: 'c0', combat: null, storyComplete: false,
    story: { done: {}, active: null, decision: null, ch1Done: true, m5Pinged: true, m1Intro: true } };
  ['M1','M2','M3','M4','M5','M6','M7','M8','M9','M10','M11','M12','M13','M14','M15','M16','M17','M18']
    .forEach(function (id) { sb.SAVE.story.done[id] = true; });
  sb.P = { x: 8, z: 8, vx: 0, vz: 0, y: 0, angle: 0 };
  sb.player = { position: { set: function () {} } };
  sb.health = 100; sb.inside = null; sb.curCar = null; sb.outfitIdx = 0;
  sb.headphonesUnlocked = false; sb.LECTURE_REACT = {};
  sb.DOORS = [ {id:'46', out:[8.63,7.46], inn:[402,5], back:[7.82,11.09]},
               {id:'larry', out:[14.8,11.4]}, {id:'studio', out:[-65.1,28.1]},
               {id:'deluxe', out:[46,108]}, {id:'pool', out:[7.6,-28]} ];
  sb.groundH = function (x, z) { if (x === 66 && z === 48) return -6; if (x === 60 && z === 55) return -5; return 0; };
  sb.surfY = sb.groundH;
  sb.scene = { add: function () {}, remove: function () {} };
  sb.world = sb.scene;
  sb.buildNPC = function (cfg) { return { g: { position: { set: function () {} }, visible: true, rotation: { y: 0 } },
    headG: {}, armL: {}, armR: {}, legL: {}, legR: {}, torso: {}, cig: null, emb: null, marker: null }; };
  sb.box = function () { return {}; };
  function mkNpc(name, x, z) { return { name: name, homeX: x, homeZ: z, curX: x, curZ: z, talkCount: 0,
    g: { position: { set: function () {} }, visible: true, rotation: { y: 0 } }, lifeManaged: true, away: false, passenger: false }; }
  sb.npcs = [ mkNpc('Denise', 23.5, 17.5), mkNpc('Marquis', 1.6, 34.8), mkNpc('Tee', 3.9, 35.6),
              mkNpc('Rob', 46.27, -11.16), mkNpc('Larry', 15.81, 9.85), mkNpc('Unc', -19.95, 31.01),
              mkNpc('Grace', -30.5, 38.5) ];
  function mkCar(name, x, z, cuid) { return { name: name, x: x, z: z, proxy: false, __cuid: cuid,
    g: { position: { y: 0 } } }; }
  sb.cars = [ mkCar('Camaro', 10, 10, 'c0'), mkCar('Parked Sedan', 60, 55, 'c1'),
              mkCar('Parked Coupe', 66, 48, 'c2'), mkCar('Lineup A', -60, 40, 'c3'),
              mkCar('Parked Van', 30, -20, 'c4') ];
  sb.personalCar = sb.cars[0]; sb.homeCar = { name: 'HomeCar' };
  sb.COMBAT = { personalUid: 'c0', kamUid: 'c1', wheel: { open: false }, trunk: { open: false } };
  sb.mission = null; sb.dlg = { open: false, lines: [], li: 0, shown: 0, free: false, decision: null };
  sb.lastDlg = null; sb.cards = []; sb.subs = []; sb.toasts = [];
  sb.dlgShowN = function (n, lines, names, after) { sb.lastDlg = { n: n, lines: lines, names: names }; if (after) after(); };
  sb.dlgClose = function () { sb.dlg.open = false; };
  sb.misCardShow = function (a, b) { sb.cards.push(a + '|' + b); };
  sb.subLine = function (t) { sb.subs.push(t); };
  sb.toast = function (t) { sb.toasts.push(t); };
  sb.objSet = function () {}; sb.objClear = function () {};
  sb.misBeam = { visible: false }; sb.misBeamAt = function () {};
  sb.fadeTeleport = function (x, z) { sb.P.x = x; sb.P.z = z; };
  sb.exitCar = function () {}; sb.persistSave = function () {};
  sb.beep = function () {};
  sb.npcVisible = function () { return true; };
  sb.giverHasOffer = function () { return false; };
  sb.offerFor = function () { return null; };
  sb.startMission = function () {};
  sb.talkTo = function () {};
  sb.misTick = function () {};
  sb.gSAVE = function () { return sb.SAVE; };
  sb.onlSave = function () { return { devUnlock: false }; };
  vm.createContext(sb);
  vm.runInContext(cbDefs, sb, { filename: 'combat.js' });
  vm.runInContext(ch1, sb, { filename: 'ch1.js' });
  vm.runInContext(s5, sb, { filename: 'story5.js' });
  vm.runInContext(onl, sb, { filename: 'online-unlock.js' });
  return sb;
}
function tick(sb, n, dt) { for (let i = 0; i < n; i++) sb.misTick(dt || 0.5); }
function gpsViolation(sb) { const m = sb.mission; return !!(m && m.tpl === 'story' && ('tx' in m || 'tz' in m)); }

/* ---------- Scenario A: gating + plant adoption + self-seed ---------- */
console.log('Scenario A: gating / plant resolution');
{
  const sb = makeWorld();
  ck(JSON.stringify(sb.STORY_GATES.M19) === '["M18"]', 'STORY_GATES.M19 === [M18]');
  ck(sb.STORY_TITLES.M19 === 'WOODLAWN TAKEOVER', 'STORY_TITLES.M19');
  delete sb.SAVE.story.done.M18;
  ck(sb.storyState('M19') === 'locked', 'M19 locked without M18');
  sb.SAVE.story.done.M18 = true;
  ck(sb.storyState('M19') === 'offered', 'M19 offered with M18 done');
  const st = sb.cbSt();
  const before = Object.keys(st.instances).length;
  const planted = sb.cbMakeInst(st, 'moss500', { owned: false });
  sb.cbTrunkPut(st, 'c4', planted.uid);
  const car = sb.s5ResolvePlant();
  ck(sb.S5.plantUid === planted.uid, 'plant adopted from Ch.4-style trunk plant');
  ck(car && car.__cuid === 'c4', 'plant car resolved to the adopting car');
  ck(Object.keys(st.instances).length === before + 1, 'adoption created no extra instance');
  sb.cbTrunkTake(st, 'c4', planted.uid); delete st.instances[planted.uid];
  sb.SAVE.story.m19Plant = null; sb.S5.plantUid = null; sb.S5.plantCarUid = null;
  const car2 = sb.s5ResolvePlant();
  ck(car2 && car2.__cuid === 'c2', 'self-seed picks lowest parked car in lower lot (c2)');
  const pinst = st.instances[sb.S5.plantUid];
  ck(pinst && pinst.def === 'glock19' && pinst.cls === 'sidearm', 'self-seed plant is a pistol-class roster gun (glock19)');
  ck((st.trunks['c2'] || []).indexOf(sb.S5.plantUid) >= 0, 'plant is in the chosen car trunk');
  ck(sb.SAVE.story.m19Plant && sb.SAVE.story.m19Plant.uid === sb.S5.plantUid, 'plant recorded in SAVE.story');
  const copy = JSON.parse(JSON.stringify(sb.SAVE));
  sb.SAVE = copy; sb.S5.plantUid = null; sb.S5.plantCarUid = null; sb.S5.plantCar = null;
  sb.s5ResolvePlant();
  ck(sb.S5.plantUid === pinst.uid, 'plant survives SAVE round-trip');
}

/* ---------- Scenario B: full finale chain end-to-end ---------- */
console.log('Scenario B: full M19 chain');
{
  const sb = makeWorld();
  const castCount = sb.npcs.length;
  ck(sb.__MISSIONS.start('M19') === true, 'M19 starts via __MISSIONS.start');
  ck(sb.STORY.activeId === 'M19' && sb.mission && sb.mission.tpl === 'story', 'mission slot is tpl:story M19');
  ck(!gpsViolation(sb), 'GPS law at start');
  const unc = sb.storyNpc('Unc');
  ck(unc.g.visible === false, "Unc's spot is empty at homecoming");
  ck(sb.npcs.length === castCount + 15, '15 holdouts spawned (5 areas x 3)');
  ck(sb.S5.plantUid && sb.cbSt().instances[sb.S5.plantUid].def === 'glock19', 'plant seeded at start');
  ck(sb.cards.some(function (c) { return c.indexOf('CS-7') === 0; }), 'CS-7 placeholder card fired');
  tick(sb, 8);
  ck(sb.S5.stage === 'sneak', 'cs7 -> sneak');
  ck(sb.subs.some(function (s) { return s.indexOf('My steps. My circle.') >= 0; }), 'homecoming line verbatim');
  const pp = { x: sb.S5.plantCar.x, z: sb.S5.plantCar.z };
  sb.__MISSIONS.tp(pp.x + 1, pp.z + 1); tick(sb, 2);
  const st = sb.cbSt();
  sb.cbTrunkTake(st, sb.S5.plantCarUid, sb.S5.plantUid);
  sb.cbAddCarried(st, sb.S5.plantUid);
  tick(sb, 2);
  ck(sb.S5.stage === 'wheel', 'take -> wheel tutorial stage');
  ck(sb.subs.some(function (s) { return s.indexOf("Didn't want you. Kept you anyway.") >= 0; }), 'trunk line verbatim');
  sb.cbEquip(st, sb.S5.plantUid);
  tick(sb, 2);
  ck(sb.S5.stage === 'clear' && sb.S5.areaIdx === 0, 'draw -> clear, west lot first');
  const rob = sb.storyNpc('Rob');
  for (let a = 0; a < 4; a++) {
    sb.S5.areas[a].set.forEach(function (n) { n.__hp = 0; n.__down = false; n.__dead = true; });
    tick(sb, 2);
    ck(!gpsViolation(sb), 'GPS law during clear area ' + a);
    if (a === 0) ck(Math.hypot(rob.curX - (-66), rob.curZ - 38) < 0.01, 'Rob freed and holding the west lot');
    if (a === 1) ck(sb.S5.senderBeat === true, 'THE SENDER beat fired mid-mission (2 areas cleared)');
  }
  ck(sb.S5.stage === 'laststand', 'circle cleared -> last stand');
  ck(unc.g.visible === false, 'Unc still absent before last stand falls');
  sb.S5.areas[4].set.forEach(function (n) { n.__hp = 0; n.__down = false; n.__dead = true; });
  tick(sb, 2);
  ck(sb.S5.stage === 'closing', 'last stand cleared -> closing');
  ck(unc.g.visible === true, 'Unc reseated at the steps');
  sb.__MISSIONS.tp(unc.homeX + 1, unc.homeZ + 1);
  tick(sb, 3);
  ck(sb.lastDlg && sb.lastDlg.lines[0] === "Steps don't charge rent. But they do remember who kept 'em.", 'Unc closing line verbatim');
  ck(sb.lastDlg && sb.lastDlg.lines[1].indexOf("It's yours again, Jo.") === 0, 'Denise closing line verbatim');
  ck(sb.SAVE.story.done.M19 === true, 'SAVE.story.done.M19');
  ck(sb.SAVE.missionsDone.indexOf('WOODLAWN TAKEOVER') >= 0, 'WOODLAWN TAKEOVER mirrored into missionsDone');
  ck(sb.SAVE.storyComplete === true, 'SAVE.storyComplete === true');
  ck(sb.SAVE.story.ch5Done === true, 'SAVE.story.ch5Done === true');
  ck(sb.onlStoryComplete() === true, 'shipped onlStoryComplete() === true');
  ck(sb.isOnlineUnlocked() === true, 'shipped isOnlineUnlocked() === true');
  ck(sb.npcs.length === castCount, 'holdouts removed after completion');
  ck(sb.STORY.activeId === null && sb.storyState('M19') === 'done', 'M19 state = done');
  const ms = sb.__MISSIONS.state();
  ck(ms.missions.M19 === 'done' && ms.storyComplete === true && ms.onlineUnlocked === true, '__MISSIONS.state exposes M19 + unlock');
}

/* ---------- Scenario C: death -> fail -> checkpoint -> offered ---------- */
console.log('Scenario C: fail path');
{
  const sb = makeWorld();
  const castCount = sb.npcs.length;
  sb.__MISSIONS.start('M19');
  tick(sb, 8);
  const st = sb.cbSt();
  sb.cbTrunkTake(st, sb.S5.plantCarUid, sb.S5.plantUid); sb.cbAddCarried(st, sb.S5.plantUid);
  tick(sb, 2); sb.cbEquip(st, sb.S5.plantUid); tick(sb, 2);
  ck(sb.S5.stage === 'clear', 'reached clear stage');
  sb.health = 0; tick(sb, 1);
  sb.health = 55; tick(sb, 2);
  ck(sb.STORY.activeId === null, 'death during finale fails the mission');
  ck(sb.storyState('M19') === 'offered', 'M19 returns to offered after fail');
  ck(sb.npcs.length === castCount, 'holdouts cleaned up after fail');
  ck(sb.S5.active === false, 'STORY5 disarmed after fail');
  ck(sb.SAVE.storyComplete === false, 'no storyComplete on fail');
  const unc = sb.storyNpc('Unc');
  ck(unc.g.visible === true, 'Unc restored after fail');
  tick(sb, 4);
  ck(sb.STORY.activeId === null && sb.npcs.length === castCount, 'no instant restart / no duplicate holdouts at the doorstep');
  sb.__MISSIONS.tp(60, 60); tick(sb, 2);
  sb.__MISSIONS.tp(sb.DOORS[0].out[0], sb.DOORS[0].out[1]); tick(sb, 2);
  ck(sb.STORY.activeId === 'M19' && sb.npcs.length === castCount + 15, 'walk-up restart after re-arm spawns exactly one holdout set');
}

console.log('\nHARNESS: ' + PASS + ' pass, ' + FAIL + ' fail');
process.exit(FAIL ? 1 : 0);
