/* Node logic tests for the CUTSCENES block (2026-12-19, owner bulk approval
   "Do all the cutscenes"). Extracts the real CIN block from index.html between
   its banner markers and runs it in a vm against stubs: scene play -> camera
   frame steps -> finish/skip -> callback + control restore, seen-flag
   persistence (set at start, replay never blocks), LITE mode (CS-2), plus
   static checks: all 8 scene defs with correct missions/triggers/line counts,
   dialogue VERBATIM vs the approval packages, trigger wiring at every mission
   beat, no CUTSCENE PLACEHOLDER strings left, DOORS === 5 unchanged, and no
   SAVE fields removed (story.csSeen is additive only). */
const fs = require('fs');
const vm = require('vm');
const html = fs.readFileSync(__dirname + '/../../index.html', 'utf8');
let PASS = 0, FAIL = 0;
function ok(cond, name) { if (cond) { PASS++; console.log('  ok -', name); } else { FAIL++; console.log('  FAIL -', name); } }

function extractBetween(s, e) {
  const a = html.indexOf(s), b = html.indexOf(e, a);
  if (a < 0 || b < 0) throw new Error('markers not found: ' + s);
  return html.slice(a, b + e.length);
}

/* ---------------- static: scene defs + verbatim dialogue ---------------- */
const defsSrc = extractBetween('/*__CIN_DEFS_START__*/', '/*__CIN_DEFS_END__*/');
const defCtx = {};
vm.createContext(defCtx);
vm.runInContext(defsSrc + '\nthis.__S = CIN_SCENES;', defCtx);
const S = defCtx.__S;
const EXPECT = {
  CS1: { mission: 'M1', lines: [] },
  CS2: { mission: 'M1', lines: [] },
  CS3: { mission: 'M10', lines: [
    ['LUCIAN', "You running everybody else's plays, Jo. When you gon' run your own?"],
    ['JOSIAH', 'I been thinking Cartel.'],
    ['LUCIAN', "Thinking ain't a business. *Be* one."]] },
  CS4: { mission: 'M12', lines: [
    ['BRANDI', 'Business in my house follows my rules. Rule one: my house is not your business.'],
    ['KAM', 'We really doing this?'],
    ['JOSIAH', "We BEEN doing this. Now it's got a name."]] },
  CS5: { mission: 'M17', lines: [
    ['JOSIAH', "Put it down. You don't want your whole life to be the next ten seconds."],
    ['KID', 'Saturday, old head! ALL of us! Saturday!']] },
  CS6: { mission: 'M18', lines: [
    ['BRANDI', "Whatever's coming, it comes to a full house. Remember that when you're scared."],
    ['UNC', "I sat on these steps twenty years, Jo. Ain't a Saturday yet that scared me."]] },
  CS7: { mission: 'M19', lines: [
    ['JOSIAH', '…My steps. My circle. *My* Oak. Aight. Aight.']] },
  CS8: { mission: 'M19', lines: [
    ['LUCIAN', "Jo, it's me — don't ask questions, just look outside."],
    ['JOSIAH', '…I heard the car before I saw it. You good?'],
    ['LUCIAN', "I'm always good. Question is you. This all yours now?"],
    ['JOSIAH', "Every step. Every lot. They tried, Lu. They're not *still* trying."],
    ['LUCIAN', 'Smoke Cartel — say it like a business, because it is one.'],
    ['JOSIAH', 'Smoke Cartel.'],
    ['LUCIAN', 'You can borrow it for a while. Take care of it.'],
    ['JOSIAH', '…You serious?']] }
};
['CS1','CS2','CS3','CS4','CS5','CS6','CS7','CS8'].forEach(function(id){
  const d = S[id], e = EXPECT[id];
  ok(!!d, id + ' scene def present');
  if (!d) return;
  ok(d.mission === e.mission, id + ' mission = ' + e.mission);
  ok(d.lines.length === e.lines.length, id + ' line count = ' + e.lines.length + ' (got ' + d.lines.length + ')');
  e.lines.forEach(function(pair, i){
    const L = d.lines[i] || {};
    ok(L.who === pair[0] && L.text === pair[1], id + ' line ' + (i + 1) + ' verbatim (' + pair[0] + ')');
  });
});
ok(S.CS2.lite === true, 'CS2 is the LITE in-engine beat (owner call resolved)');
/* CS-8 canon order: Lucian's three recorded lines are lines 1, 5, 7 */
ok(S.CS8.lines[0].text.indexOf('don') === 3 || S.CS8.lines[0].who === 'LUCIAN', 'CS8 opens with Lucian canon line 1');
ok(S.CS8.lines[4].text.indexOf('Smoke Cartel') === 0, 'CS8 canon line 2 (Smoke Cartel) in order at position 5');
ok(S.CS8.lines[6].text.indexOf('You can borrow it') === 0, 'CS8 canon line 3 (borrow it) in order at position 7');

/* ---------------- static: wiring, placeholders, DOORS, SAVE ---------------- */
ok(html.indexOf('CUTSCENE PLACEHOLDER') < 0, 'no CUTSCENE PLACEHOLDER strings remain');
ok(html.indexOf('approval package pending') < 0, 'no "approval package pending" strings remain');
ok(html.indexOf("play('CS1'") >= 0, 'CS1 wired in storyM1Start');
ok(html.indexOf("play('CS2'") >= 0, 'CS2 wired in M1 lineup drive stage');
ok(html.indexOf("play('CS3'") >= 0, 'CS3 wired in M10 talk beat');
ok(html.indexOf("play('CS4'") >= 0, 'CS4 wired in M12 cs4 stage');
ok(html.indexOf("play('CS5'") >= 0, 'CS5 wired in M17 corner beat');
ok(html.indexOf("play('CS6'") >= 0, 'CS6 wired in story4M18Start');
ok(html.indexOf("play('CS7'") >= 0, 'CS7 wired in s5Start (M19 open)');
ok(html.indexOf("play('CS8'") >= 0, 'CS8 wired post-M19 completion');
ok(html.indexOf('window.__CIN_FRAME') >= 0 && html.indexOf('__CIN_FRAME(dt)') >= 0, 'frame() hook calls the cinematic runner');
ok(html.indexOf("stage='cs1cine'") >= 0 && html.indexOf("stage='cs3cine'") >= 0 && html.indexOf("stage='cs4cine'") >= 0 &&
   html.indexOf("stage='cs5cine'") >= 0 && html.indexOf("stage='cs6cine'") >= 0 && html.indexOf("stage='cs7cine'") >= 0,
   'all mission ticks have a cinematic wait stage (no soft-lock path)');
const doorsBlock = html.slice(html.indexOf('var DOORS=['), html.indexOf('];', html.indexOf('var DOORS=[')));
const doorIds = (doorsBlock.match(/\{id:'([a-z0-9]+)'/g) || []).map(x => x.replace("{id:'", '').replace("'", ''));
ok(doorIds.length === 5 && doorIds.join(',') === '46,larry,studio,deluxe,pool', 'DOORS === 5 unchanged (46,larry,studio,deluxe,pool)');
ok(html.indexOf('csSeen') >= 0, 'SAVE.story.csSeen seen-flags present (additive)');
['trunkGun', 'storyComplete', 'ch5Done', 'saturdayNamed'].forEach(function(f){
  ok(html.indexOf(f) >= 0, 'existing SAVE.story field kept: ' + f);
});

/* ---------------- runtime: the real CIN block in a vm ---------------- */
const cinSrc = extractBetween('/* ===================== CUTSCENES', '/* ===================== end CUTSCENES ===================== */');
let persistCalls = 0;
const els = {};
function mkEl() { return { style: {}, className: '', textContent: '', onclick: null, offsetWidth: 10,
  classList: { add(){}, remove(){} } }; }
const SAVE = { story: { done: {}, active: null } };
const ctx = {
  console, setTimeout, clearTimeout,
  window: {},
  $: function(id){ if (!els[id]) els[id] = mkEl(); return els[id]; },
  SAVE,
  storySave: function(){ if (!SAVE.story) SAVE.story = { done: {} }; if (!SAVE.story.done) SAVE.story.done = {}; return SAVE.story; },
  persistSave: function(){ persistCalls++; },
  DOORS: [{ id: '46', out: [8.63, 7.46], back: [7.82, 11.09] }],
  P: { x: 10, z: 10, angle: 0, vx: 0, vz: 0 },
  player: { position: { set(){} } },
  camera: { position: { x: 0, y: 0, z: 0, set(x, y, z){ this.x = x; this.y = y; this.z = z; } }, lookAt(){} },
  groundH: function(){ return 0; }, surfY: function(){ return 0; },
  cars: [], CAMARO: null, curCar: null,
  makeCar: function(){ return { name: "Camaro (Lucian's)", x: 0, z: 0, ang: 0, g: { position: { set(){} }, rotation: {} } }; },
  attachGLB: function(){ return false; },
  storyNpc: function(name){ return name === 'Unc' ? { name: 'Unc', homeX: -19.95, homeZ: 31.01 } : null; },
  storyPin: function(){}, story4CirclePt: function(){ return { x: -3, z: 17 }; },
  SETTINGS: { subtitles: true }, camCollide: function(){}, exitCar: function(){}
};
ctx.window = ctx; /* window.__CIN lands on the context */
vm.createContext(ctx);
vm.runInContext(cinSrc + '\nthis.__api = { CIN: CIN, play: cinPlay, skip: cinSkip, frame: cinFrame, seen: cinSeen };', ctx);
const A = ctx.__api;
ok(!!ctx.__CIN, '__CIN API exposed');
ok(typeof A.play === 'function' && typeof A.skip === 'function' && typeof A.frame === 'function', 'runner play/skip/frame exist');

/* CS3 full play-through: starts, marks seen at start, frames advance camera, finishes, cb fires, control restored */
let cbCount = 0;
const started = A.play('CS3', function(){ cbCount++; });
ok(started === true && A.CIN.active === true, 'CS3 starts and runner is active');
ok(A.seen('CS3') === true && persistCalls > 0, 'CS3 seen-flag set at START and persisted');
let frames = 0, guard = 0;
while (A.CIN.active && guard++ < 2000) { A.frame(0.05); frames++; }
ok(!A.CIN.active && cbCount === 1, 'CS3 finishes via frame steps, callback fired exactly once (control restored)');
ok(frames > 100, 'CS3 ran a real multi-shot duration (' + frames + ' frames)');
/* replay: seen scene never blocks the mission */
let cb2 = 0; const again = A.play('CS3', function(){ cb2++; });
ok(again === true && cb2 === 1 && !A.CIN.active, 'CS3 replay short-circuits: cb immediately, runner idle');
/* skip path */
let cb3 = 0; A.play('CS4', function(){ cb3++; });
ok(A.CIN.active === true, 'CS4 starts');
A.skip();
ok(!A.CIN.active && cb3 === 1, 'CS4 skip ends scene and fires callback (control restored)');
/* CS8: 8 shots, stages the Camaro ask via camaroPt/stageCamaro API */
ok(typeof ctx.__CIN.stageCamaro === 'function', 'CS8 Camaro staging hook exists');
const pt = ctx.__CIN.camaroPt();
ok(pt && typeof pt.x === 'number', 'camaroPt returns a staging point');
let cb8 = 0; A.play('CS8', function(){ cb8++; });
guard = 0; while (A.CIN.active && guard++ < 4000) A.frame(0.05);
ok(cb8 === 1 && !A.CIN.active, 'CS8 plays all 8 shots to completion');
/* CS5 partial-lines play (Josiah line in the corner cinematic; Saturday line stays in gameplay) */
let cb5 = 0; A.play('CS5', function(){ cb5++; }, { lines: [0] });
guard = 0; while (A.CIN.active && guard++ < 4000) A.frame(0.05);
ok(cb5 === 1, 'CS5 plays with lines:[0] subset and completes');
/* CS2 lite: no camera takeover, ends on its own timer */
let cbL = 0; const liteOk = A.play('CS2', function(){ cbL++; });
ok(liteOk === true && A.CIN.lite === true && A.CIN.active === false, 'CS2 LITE: letterbox only, runner camera NOT engaged');
ok(A.frame(0.05) === false, 'frame() hook returns false during LITE (gameplay camera untouched)');

/* CS1 / CS6 / CS7 full play-throughs (wordless / slow-pan / reveal scenes) */
['CS1','CS6','CS7'].forEach(function(id){
  let n = 0; A.play(id, function(){ n++; });
  let g = 0; while (A.CIN.active && g++ < 4000) A.frame(0.05);
  ok(n === 1 && !A.CIN.active, id + ' plays to completion and restores control');
});

console.log('\nCUTSCENES: ' + PASS + ' passed, ' + FAIL + ' failed');
process.exit(FAIL ? 1 : 0);
