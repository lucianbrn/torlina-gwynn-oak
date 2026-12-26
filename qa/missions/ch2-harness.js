/* Ch.2 logic harness — runs the EXACT Ch.1 + Ch.2 story module sources extracted from
   index.html (plus the real WN_CRIME_STARS / wnStarsForCrimes / wnNewProfile from Job 09)
   against a stubbed closure, and drives every Chapter 2 objective chain end-to-end.
   Run: node qa/missions/ch2-harness.js   (exit 1 on any failure) */
'use strict';
const fs = require('fs');
const vm = require('vm');
const src = fs.readFileSync(__dirname + '/../../index.html', 'utf8');

function extract(startMarker, endMarker) {
  const a = src.indexOf(startMarker);
  const b = src.indexOf(endMarker, a);
  if (a < 0 || b < 0) throw new Error('extract failed: ' + startMarker);
  return src.slice(a, b + endMarker.length);
}
const ch1 = extract('/* ===================== MISSIONS — STORY FRAMEWORK + CHAPTER 1',
                    '/* ===================== end MISSIONS — STORY FRAMEWORK + CHAPTER 1 ===================== */');
const ch2 = extract('/* ===================== MISSIONS — CHAPTER 2 (2026-12-15) =====================',
                    '/* ===================== end MISSIONS — CHAPTER 2 ===================== */');
const wnChunk = extract('var WN_CRIME_STARS=', 'function wnFineForStars')
  .replace(/function wnFineForStars$/, '');
const reactLit = extract('var LECTURE_REACT=', "silence:'...You even listening? Aight. Forget it, I will just say it plain.'};");

const stubs = `
var window = globalThis;
var THREE = { MeshStandardMaterial: function(o){ this.opts = o; } };
var world = { add:function(){}, remove:function(){} };
function box(){ return { __prop:true }; }
function surfY(){ return 0; } function groundH(){ return 0; }
function \$(){ return { style:{}, classList:{ add:function(){}, remove:function(){} }, textContent:'' }; }
var __cards = [], __toasts = [], __subs = [], __teleports = [], __choices = null, __legacyStarts = [];
function toast(t){ __toasts.push(t); }
function subLine(t){ __subs.push(t); }
function objSet(){} function objClear(){}
function misBeamAt(){}
var misBeam = { visible:false };
function misCardShow(a,b){ __cards.push(a+' | '+(b||'')); }
function beep(){} function persistSave(){} function syncMoney(){}
function fadeTeleport(x,z){ __teleports.push({x:x,z:z}); P.x=x; P.z=z; }
function exitCar(){ curCar = null; }
function applyEnv(){}
var ROAD_DATA = { westLot:{ x:-46, z:30 } };
var SAVE = { story:undefined, missionsDone:[], cash:0, lineupDone:false, carId:null, chainStep:0,
  breakdownArmed:false, pullupDone:false, pullupStarted:false, found:{}, wanted:null };
var mission = null, curCar = null, inside = false, outfitIdx = 0, wxIdx = 1, headphonesUnlocked = false;
var P = { x:0, z:0, y:0, vx:0, vz:0 };
var player = { position:{ set:function(){} }, rotation:{ y:0 } };
var DOORS = [
 {id:'46',out:[8.63,7.46]}, {id:'larry',out:[14.8,11.4]}, {id:'studio',out:[-65.1,28.1]},
 {id:'deluxe',out:[46.02,108.41]}, {id:'pool',out:[0,0]} ];
var NPC_DEFS_H = [['Denise',23.5,17.5],['Marquis',1.6,34.8],['Tee',3.9,35.6],['Mr. Freeman',-19.27,-55.11],
 ['Ms. Pearl',-8.4,-78.8],['Andre',-47.5,-41.6],['Keisha',-14.1,-20],['Rob',46.27,-11.16],['Dee',-6.2,-44],
 ['Ms. Carter',19,33.14],['Jasmine',21.3,32],['Chris',-0.5,-95.1],['Lil Tone',-5.35,-28],['Grace',-30.5,38.5],
 ['Unc',-19.95,31.01],['Larry',15.81,9.85],['Josiah',9.22,11.7]];
var npcs = NPC_DEFS_H.map(function(d,i){ return { name:d[0], homeX:d[1], homeZ:d[2], curX:d[1], curZ:d[2],
  voice:3, seed:1000+i*137, talkCount:0, away:false, passenger:false, lifeManaged:false, __storyPin:false,
  g:{ visible:true, position:{ set:function(){} } } }; });
var dlg = { open:false, free:false, decision:null, lines:[], names:null, li:0, shown:0, npc:null, after:null, timer:null };
function dlgShowN(n, lines, names, after){ dlg.open = true; dlg.npc = n; dlg.lines = lines.slice(); dlg.names = names; dlg.li = 0; dlg.after = after || null; }
function dlgShow(n, lines, after){ dlgShowN(n, lines, null, after); }
function dlgClose(){ dlg.open = false; dlg.decision = null; dlg.after = null; dlg.npc = null; }
function dlgChoices(btns){ __choices = btns; }
function setPassenger(n, on){ n.passenger = on; if(!on){ n.curX = n.homeX; n.curZ = n.homeZ; } }
function startPullup(){ SAVE.pullupStarted = true; mission = { tpl:'pullup', title:'PULL UP', stage:'togo' }; }
function npcVisible(){ return true; }
function giverHasOffer(){ return false; }
function offerFor(){ return null; }
function startMission(off){ __legacyStarts.push(off); }
function talkTo(n){ dlg.open = true; dlg.npc = n; dlg.lines = ['lecture']; dlg.li = 0; dlg.shown = 999; dlg.after = null; }
function misTick(){}
var COMBAT = { kamUid:'kamcar' };
var cars = [ { uid:'kamcar', x:-20, z:60 } ];
function cbCarUid(c){ return c.uid; }
function cbSt(){ return { instances:{} }; }
var WN = { stars:0, knowledge:'clean', profile:null, hot:null, incident:null, lkp:null, losT:0, leftAreaT:0, now:0, pursuers:[], calls:[] };
function wnFitNow(){ return { top:1, bottom:2, shoes:3, hat:0, acc:0 }; }
function wnCarDesc(){ return { key:'testcar' }; }
function wnCompleteness(){ return 0.45; }
function wnPersist(){}
function wnSpawnResponse(){ __spawned = (typeof __spawned==='number' ? __spawned : 0) + 1; }
function wnHudSync(){}
var __spawned = 0;
window.__WANTED = { state:function(){ return { stars: WN.stars }; } };
`;

const tests = `
var __pass = 0, __fail = 0, __fails = [];
function A(cond, label){ if(cond){ __pass++; } else { __fail++; __fails.push(label); console.log('FAIL: ' + label); } }
function tick(n){ for(var i=0;i<(n||1);i++) misTick(0.1); }
function goto(x,z){ P.x = x; P.z = z; }
function near(name){ var n = storyNpc(name); goto(n.curX, n.curZ); }
function closeDlg(){ var a = dlg.after; dlg.open = false; dlg.after = null; dlg.decision = null; if(a) a(); }
function decideKey(key){ var i = -1; dlg.decision.opts.forEach(function(o,k){ if(o.key===key) i = k; });
  if(i<0) throw new Error('no opt ' + key);
  dlg.li = dlg.decision.at;
  dlg.lines.splice(dlg.li, 0, LECTURE_REACT[key]);
  dlg.decision.done = true; }
function gpsLaw(label){ A(!(mission && mission.tpl==='story') || (mission.tx == null && mission.tz == null), 'GPS law: ' + label); }
function freshSave(doneMap){ SAVE = { story:undefined, missionsDone:[], cash:100, lineupDone:false, carId:null,
  chainStep:0, breakdownArmed:false, pullupDone:false, pullupStarted:false, found:{}, wanted:null };
  mission = null; curCar = null; inside = false; WN.stars = 0; WN.profile = null; WN.incident = null;
  STORY.activeId = null; STORY.stage = null;
  var S = storySave(); S.done = {}; if(doneMap) for(var k in doneMap) S.done[k] = true;
  return S; }

/* ---------- gating ---------- */
freshSave(null);
A(storyState('M6')==='locked', 'fresh save: M6 locked');
A(storyState('M10')==='locked', 'fresh save: M10 locked');
A(storyState('M3')==='locked', 'fresh save: M3 locked (Ch.1 regression)');
var api = window.__MISSIONS;
var st0 = api.state();
A(['M1','M2','M3','M4','M5','M6','M7','M8','M9','M10'].every(function(id){ return id in st0.missions; }), 'api.state covers M1-M10');
var S1 = freshSave({M1:1,M2:1,M3:1,M4:1,M5:1}); S1.ch1Done = true;
A(storyState('M6')==='offered', 'post-M5: M6 offered');
A(storyState('M7')==='locked' && storyState('M9')==='locked' && storyState('M10')==='locked', 'post-M5: M7/M9/M10 still locked');

/* SAVE round-trip keeps Ch.2 states */
var rt = JSON.parse(JSON.stringify(SAVE)); SAVE = rt;
A(storyState('M6')==='offered', 'SAVE round-trip: M6 still offered');

/* ---------- M6 ---------- */
A(api.start('M6')===true, 'M6 starts'); gpsLaw('M6 start');
near('Larry'); tick(2);
A(dlg.open && dlg.lines[0].indexOf('man staring at a car with feelings')>=0, 'M6 Larry verbatim line');
closeDlg(); A(STORY.stage==='chris', 'M6 -> chris');
near('Chris'); tick(2); A(dlg.open, 'M6 Chris dialogue'); closeDlg(); A(STORY.stage==='jasmine', 'M6 -> jasmine');
near('Jasmine'); tick(2);
A(dlg.open && dlg.lines[0].indexOf('I know where *you* were Tuesday')>=0, 'M6 Jasmine verbatim line');
closeDlg(); A(STORY.stage==='kid' && !!STORY.pkg, 'M6 -> kid, toolbox prop spawned');
near('Lil Tone'); tick(2);
A(dlg.open && !!dlg.decision && dlg.decision.auto==='listen', 'M6 kid scene: scripted auto-line, no player menu (IV model)');
decideKey('listen'); tick(2);
A(storySave().m6Choice==='polite', 'M6 decision recorded: polite');
closeDlg(); A(STORY.stage==='collect', 'M6 -> collect');
var kn = storyNpc('Lil Tone'); goto(kn.homeX+1.2, kn.homeZ+0.6); tick(2);
A(STORY.stage==='return', 'M6 -> return');
near('Larry'); tick(2); closeDlg();
A(storyState('M6')==='done' && storySave().larryContact===true, 'M6 done + larryContact flag');
A(SAVE.missionsDone.indexOf("LARRY'S TOOLBOX")>=0, 'M6 title mirrored to missionsDone');
A(storyState('M7')==='offered' && storyState('M8')==='offered' && storyState('M9')==='offered', 'post-M6: M7/M8/M9 offered');
A(storyState('M10')==='locked', 'post-M6: M10 still locked (needs M9)');

/* ---------- M7 ---------- */
var cash0 = SAVE.cash;
A(api.start('M7')===true, 'M7 starts'); gpsLaw('M7 start');
near('Rob'); tick(2);
A(dlg.open && dlg.lines[0].indexOf('Nothing happens on my watch')>=0, 'M7 Rob verbatim opener');
closeDlg(); A(STORY.stage==='watch', 'M7 -> watch');
A(storyNpc('Rob').away===true, 'M7 Rob leaves the post (away)');
tick(3); /* post point auto-clears */
goto(-46,30); tick(2);
A(dlg.open && dlg.npc && dlg.npc.name==='Loiterer', 'M7 loiterer 1 dialogue');
closeDlg();
goto(-20,60); tick(2);
A(dlg.open && dlg.npc && dlg.npc.name==='Loiterer', 'M7 loiterer 2 dialogue');
closeDlg(); A(STORY.stage==='carwait', 'M7 -> carwait');
goto(46.27,-11.16); tick(2); A(STORY.stage==='carbeat', 'M7 -> carbeat');
tick(60);
A(dlg.open && !!dlg.decision && dlg.decision.auto==='listen', 'M7 car scene: scripted auto-line, no player menu (IV model)');
decideKey('listen'); tick(2);
A(storySave().m7Choice==='noted', 'M7 decision recorded: noted');
closeDlg(); A(STORY.stage==='robreturn', 'M7 -> robreturn');
A(storyNpc('Rob').away===false, 'M7 Rob is back');
near('Rob'); tick(2);
A(dlg.open && dlg.lines[0].indexOf('Slow like they reading prices')>=0, 'M7 Rob verbatim closer');
closeDlg();
A(storyState('M7')==='done' && storySave().lookout===true, 'M7 done + lookout flag');
A(SAVE.cash===cash0+30, 'M7 pays $30');

/* ---------- M8 ---------- */
A(api.start('M8')===true, 'M8 starts'); gpsLaw('M8 start');
curCar = { x:0, z:0, speed:0 };
near('Ms. Pearl'); tick(2);
A(storyNpc('Ms. Pearl').passenger===true, 'M8 Pearl boarded');
A(STORY.stage==='grace', 'M8 -> grace');
near('Grace'); tick(2);
A(storyNpc('Grace').passenger===true, 'M8 Grace boarded');
A(STORY.stage==='church', 'M8 -> church');
goto(20,-120); curCar.speed = 0; tick(2); A(STORY.stage==='errand', 'M8 -> errand');
tick(70); A(STORY.stage==='home', 'M8 -> home');
var pn = storyNpc('Ms. Pearl'); goto(pn.homeX, pn.homeZ); tick(2);
A(storyNpc('Ms. Pearl').passenger===false, 'M8 passengers released at home');
A(dlg.open, 'M8 closing dialogue');
var cash1 = SAVE.cash;
closeDlg(); /* NPCIV: the closing now resolves inside dlg.after — no menu is presented */
A(!__choices, 'M8 closing: no choice menu — scene resolves linearly (IV model)');
A(SAVE.cash===cash1-10, 'M8: Jo covers the $10 himself (scripted)');
A(storyState('M8')==='done' && storySave().m8Covered===true, 'M8 done + covered flag');
A(storySave().affinityPearl===true && storySave().affinityGrace===true, 'M8 affinity flags set');

/* ---------- M9 (proximity start at Andre, the M2 pattern) ---------- */
near('Andre'); tick(3);
A(STORY.activeId==='M9', 'M9 proximity start at Andre');
gpsLaw('M9 active');
tick(2);
A(dlg.open && dlg.lines[0].indexOf("You won't even remember my face")>=0, 'M9 Andre verbatim line');
closeDlg(); A(STORY.stage==='pickup' && !!STORY.pkg, 'M9 -> pickup, package spawned');
goto(-50.5,-44.5); tick(2); A(STORY.stage==='driveback', 'M9 -> driveback');
curCar = { x:-50, z:-44, speed:5 };
goto(-10,0); tick(2);
A(STORY.stage==='escape', 'M9 -> escape after heat');
A(WN.stars===1, 'M9 heat is exactly 1 star');
A(!!WN.profile && !!WN.profile.vehicleDesc, 'M9 report carries the vehicle descriptor');
A(!WN.profile.faceKnown, 'M9 report does NOT know the face (tutorial profile)');
WN.stars = 0; /* wnEndIncident after a clean escape */
tick(2);
A(storyState('M9')==='done' && storySave().andreThread===true, 'M9 done + andreThread flag');
A(storyState('M10')==='offered', 'post-M9: M10 offered');

/* ---------- M10 path A: shipped pullup already done ---------- */
SAVE.pullupDone = true;
near('Denise'); tick(3);
A(STORY.activeId==='M10', 'M10 proximity start at Denise');
tick(2); A(dlg.open, 'M10 word dialogue'); closeDlg(); A(STORY.stage==='arrival', 'M10 -> arrival');
goto(14,-118); tick(2); A(STORY.stage==='talk', 'M10 pre-done pullup skips waitpull -> talk');
goto(8.13,8.2); tick(2);
A(dlg.open && dlg.lines[0].indexOf("running everybody else's plays")>=0, 'M10 Lucian verbatim line');
closeDlg();
A(storyState('M10')==='done' && storySave().cartel===true, 'M10 done + cartel flag');
A(storySave().ch2Done===true, 'CHAPTER 2 COMPLETE state reached');
A(SAVE.missionsDone.indexOf('PULL UP')>=0, 'M10 title mirrored (Snapmatic after:PULL UP key)');

/* ---------- M10 path B: pullup plays under M10 ---------- */
var S2 = freshSave({M1:1,M2:1,M3:1,M4:1,M5:1,M6:1,M7:1,M8:1,M9:1}); S2.ch1Done = true;
SAVE.pullupDone = false; SAVE.pullupStarted = false;
near('Denise'); tick(3); A(STORY.activeId==='M10', 'M10B proximity start');
tick(2); closeDlg();
goto(14,-118); tick(2);
A(STORY.stage==='waitpull', 'M10B -> waitpull (slot released to shipped pullup)');
A(__cards.some(function(c){ return c.indexOf('CS-3')>=0; }), 'M10B CS-3 placeholder card fired');
SAVE.pullupDone = true; if(mission && mission.tpl==='pullup') mission = null; /* completePullup */
tick(2); A(STORY.stage==='talk' && mission && mission.tpl==='story', 'M10B pullup done -> talk, story slot restored');
goto(8.13,8.2); tick(2); closeDlg();
A(storyState('M10')==='done' && storySave().cartel===true, 'M10B done + cartel flag');

/* ---------- fail / checkpoint ---------- */
var S3 = freshSave({M1:1,M2:1,M3:1,M4:1,M5:1,M6:1}); S3.ch1Done = true;
goto(46.27,-11.16);
A(api.start('M7')===true, 'fail-test: M7 starts');
__teleports.length = 0;
A(api.fail('harness')===true, 'fail-test: fail() runs');
A(STORY.activeId===null && storyState('M7')==='offered', 'fail-test: M7 back to offered');
A(__teleports.length===1 && __teleports[0].x===46.27 && __teleports[0].z===-11.16, 'fail-test: respawn at checkpoint');
tick(2);
A(storyNpc('Rob').away===false, 'fail-test: Rob restored after fail');

console.log('HARNESS: ' + __pass + ' passed, ' + __fail + ' failed');
if(__fail) process.exitCode = 1;
`;

vm.runInThisContext(stubs, { filename: 'stubs.js' });
vm.runInThisContext(reactLit, { filename: 'lecture-react.js' });
vm.runInThisContext(wnChunk, { filename: 'wn-chunk.js' });
vm.runInThisContext(ch1, { filename: 'ch1-module.js' });
vm.runInThisContext(ch2, { filename: 'ch2-module.js' });
vm.runInThisContext(tests, { filename: 'ch2-tests.js' });
