/* Node logic tests for the GTA DMV ONLINE v1 block (closure-safe architecture).
   The game is stubbed ONLY through its sanctioned window surface:
   __TORLINA__ / __WORLDLIFE / __LOOP / __GTJ_RADAR + DOM. */
const fs = require('fs');
const vm = require('vm');
const blockSrc = fs.readFileSync('/tmp/online-block.js', 'utf8');

let PASS = 0, FAIL = 0;
function ok(cond, name) { if (cond) { PASS++; console.log('  ok -', name); } else { FAIL++; console.log('  FAIL -', name); } }

/* ---------- DOM stubs ---------- */
function mkEl(id) {
  const el = { id: id || '', style: {}, children: [], textContent: '', innerHTML: '', type: '', _h: {},
    _cls: new Set(),
    classList: { add: c => el._cls.add(c), remove: c => el._cls.delete(c), toggle: (c, f) => { if (f === undefined) f = !el._cls.has(c); f ? el._cls.add(c) : el._cls.delete(c); }, contains: c => el._cls.has(c) },
    setAttribute: () => {},
    addEventListener: (t, fn) => { (el._h[t] = el._h[t] || []).push(fn); },
    click: () => { (el._h.click || []).forEach(f => f({})); },
    appendChild: ch => { el.children.push(ch); if (ch.id) els.set(ch.id, ch); return ch; } };
  return el;
}
const els = new Map();
const body = mkEl('body'), head = mkEl('head');
let keyHandler = null;
const doc = { getElementById: id => { if (!els.has(id)) els.set(id, mkEl(id)); return els.get(id); },
  createElement: () => mkEl(''), head, body,
  /* v2: the block registers several document keydown listeners (menu,
     ride E-block, cinematic lock). A real browser calls them all in
     registration order — dispatch the same way, honouring
     stopImmediatePropagation. */
  addEventListener: (ev, fn) => { if (ev === 'keydown') {
    if (!keyHandler) keyHandler = e => { let stopped = false;
      const ev2 = Object.assign({}, e, {
        preventDefault: () => { ev2._pd = true; if (e.preventDefault) e.preventDefault(); },
        stopImmediatePropagation: () => { stopped = true; } });
      for (const h of keyHandler._hs) { if (stopped) break; h(ev2); } };
    (keyHandler._hs = keyHandler._hs || []).push(fn); } } };
/* HUD + menu elements the block touches */
['toast', 'subLine', 'objLine', 'objHead', 'objText', 'moneyLine'].forEach(id => els.set(id, mkEl(id)));
const saMenu = mkEl('saMenu'); saMenu._cls.add('on'); els.set('saMenu', saMenu);
const saList = mkEl('saList'); els.set('saList', saList);
function menuItem(txt, onClick) { const d = mkEl(''); d.textContent = txt; if (onClick) d._h.click = [onClick]; return d; }

/* ---------- captured timers ---------- */
const intervals = [], timeouts = [];
let T = 100000;

/* ---------- game stubs (sanctioned surface only) ---------- */
const SAVE = { carId: null, cash: 247, missionsDone: [], profile: 'JOSIAH', combat: null };
const P = { x: 0, z: 0, vx: 0, vz: 0, angle: 0 };
const player = { visible: true };
const homeCar = { name: 'Sultan', x: 10.85, z: 12.72, ang: 1.87, speed: 0, engine: false,
  g: { visible: true, position: { y: 0, set(x, y, z) { this.y = y; } }, rotation: { y: 0 } } };
const josiahNpc = { name: 'Josiah', curX: 9.22, curZ: 11.7, homeX: 9.22, homeZ: 11.7, beh: 'loiter',
  away: false, passenger: false, L: { task: null, tasks: [], inCar: null },
  g: { visible: true, position: { y: 0, set(x, y, z) { this.y = y; } }, rotation: { y: 0 } } };
let startedFlag = false, outfitIdx = 0;
const OUTFIT_NAMES = ['Base Fit', 'Smoke Fit', 'Drink Fit'];
const loopSaves = [];
const sandbox = {
  console, JSON, Math, Date, Object, Array, String, Number, Boolean, RegExp, Error,
  performance: { now: () => T },
  navigator: { getGamepads: () => [] },
  setInterval: (fn, ms) => { intervals.push({ fn, ms }); return intervals.length; },
  clearInterval: () => {},
  setTimeout: (fn, ms) => { timeouts.push({ fn, ms }); return timeouts.length; },
  clearTimeout: () => {},
  localStorage: { _m: {}, getItem(k) { return this._m[k] || null; }, setItem(k, v) { this._m[k] = String(v); }, removeItem(k) { delete this._m[k]; } },
  document: doc,
  location: { reload() { sandbox.__reloaded = true; } },
  addEventListener: () => {},
};
sandbox.window = sandbox;
sandbox.__TORLINA__ = {
  save: () => SAVE, P, cars: [homeCar], player,
  npcs: () => [josiahNpc],
  state: () => ({ started: startedFlag, inCar: null, outfit: OUTFIT_NAMES[outfitIdx] }),
  outfit: i => { outfitIdx = ((i % OUTFIT_NAMES.length) + OUTFIT_NAMES.length) % OUTFIT_NAMES.length; },
  personalCar: () => 'Sultan', mission: () => null, exit: () => {},
};
sandbox.__WORLDLIFE = {
  nav: () => ({ ready: true }),
  path: (k, ax, az, bx, bz) => [[ax, az], [40, 10], [bx, bz]],
};
sandbox.__LOOP = { save: () => { loopSaves.push(JSON.parse(JSON.stringify(SAVE))); return true; } };
sandbox.__GTJ_RADAR = function () { sandbox.__radarBase = (sandbox.__radarBase || 0) + 1; };

vm.createContext(sandbox);
vm.runInContext(blockSrc, sandbox, { filename: 'online-block.js' });

const ON = sandbox.__ONLINE;
const slowTick = () => intervals.filter(i => i.ms === 400).forEach(i => i.fn());
const fastTick = n => { const f = intervals.find(i => i.ms === 40); for (let i = 0; i < (n || 1); i++) { T += 40; f.fn(); } };
const runTimeouts = () => { const t = timeouts.splice(0); t.forEach(x => x.fn()); };

console.log('== load + API ==');
ok(!!ON, '__ONLINE test API exists');
ok(typeof sandbox.__GTJ_RADAR === 'function', 'radar hook present');

console.log('== unlock gate (via __TORLINA__.save()) ==');
slowTick();
ok(ON.unlocked() === false, 'locked with no story progress');
SAVE.missionsDone = ['WOODLAWN TAKEOVER'];
ok(ON.unlocked() === true && ON.storyComplete() === true, 'WOODLAWN TAKEOVER unlocks');
SAVE.missionsDone = []; SAVE.storyComplete = true;
ok(ON.unlocked() === true, 'storyComplete flag unlocks');
SAVE.storyComplete = false;
ok(ON.unlocked() === false, 're-locks when flags cleared');

console.log('== SAVE.online defaults + round-trip ==');
ok(SAVE.online && SAVE.online.v === 1 && SAVE.online.character === null && SAVE.online.missions.gasrun.done === false, 'defaults created on the live SAVE');
const rt = JSON.parse(JSON.stringify(SAVE));
ok(rt.online && rt.online.missions.gasrun.done === false, 'round-trip preserves online record');

console.log('== menu item (DOM add-on) ==');
saList.children = [menuItem('Start Game'), menuItem('Options'), menuItem('Quit Game')];
slowTick();
const mine = saList.children.find(c => c.id === 'onlMenuItem');
ok(!!mine && mine.textContent === '', 'Online item appended to the SA top menu'); /* text lives in the span child */
ok(mine && mine.children[0] && mine.children[0].textContent === 'GTA DMV Online', 'item labelled GTA DMV Online');
slowTick();
ok(saList.children.filter(c => c.id === 'onlMenuItem').length === 1, 'no duplicate item on re-render poll');

console.log('== locked click shows the lock screen ==');
mine.click();
ok(els.get('onlLock')._cls.has('on'), 'lock overlay shows when story incomplete');
ok(els.get('onlCreator')._cls.has('on') === false, 'creator stays hidden while locked');
els.get('onlLock')._cls.delete('on');

console.log('== character creation ==');
SAVE.storyComplete = true;
const ch = ON.createCharacter('hustler', 1);
ok(ch && ch.name === 'Guest' && ch.lane === 'hustler', 'character created (account name, never Josiah)');
ok(SAVE.online.cash === 500 && SAVE.cash === 247, 'online purse seeded $500; story purse untouched');
ok(loopSaves.length >= 1, 'creation persisted via __LOOP.save');

console.log('== fit discovery (sanctioned outfit probe) ==');
ON.open(); /* unlocked + character exists -> beginEntry */
ok(els.get('onlCreator')._cls.has('on') === false, 'creator not reshown for existing character');

console.log('== entry driver: shipped menu flow by real clicks ==');
saList.children = [menuItem('Start Game', () => {
  saList.children = [menuItem('Resume', () => { startedFlag = true; }), menuItem('New Game')];
})];
slowTick();                       /* clicks Start Game */
ok(saList.children.some(c => c.textContent === 'Resume'), 'driver advanced menu to the start page');
T += 1300; slowTick();            /* clicks Resume -> started */
ok(startedFlag === true, 'driver clicked Resume');
T += 100; slowTick();             /* enterWorld */
const st = ON.state();
ok(st.active === true, 'Online active after shipped load flow');
ok(SAVE.cash === 500, 'live SAVE.cash swapped to the ONLINE purse');
ok(st.missionStage === 'toCar', 'GAS RUN armed at toCar');
ok(SAVE.online.sessions === 1 && st.session.transport === 'local-single-session', 'session recorded, honestly labelled local');
ok(Math.abs(P.x - 15.5) < 0.01 && Math.abs(P.z - 18.5) < 0.01, 'player spawned in the complex (not 46)');
ok(josiahNpc.g.visible && Math.abs(josiahNpc.curX - 9.22) > 0.5, 'Josiah anchored by his car');

console.log('== purse guardian: mid-session save blob keeps purses separate ==');
sandbox.localStorage.setItem('gtj-save-v2', JSON.stringify({ v: 2, save: { cash: 500, online: { cash: 500 } } }));
slowTick();
const blob = JSON.parse(sandbox.localStorage.getItem('gtj-save-v2'));
ok(blob.save.cash === 247, 'blob cash field restored to the STORY purse');
ok(blob.save.online.cash === 500, 'blob online.cash holds the ONLINE purse');

console.log('== GAS RUN chain: prompt -> board -> drive -> arrive ==');
const ca = Math.cos(homeCar.ang), sa = Math.sin(homeCar.ang);
const lx = -0.44 - 1.05, lz = 0.25;
P.x = homeCar.x + lx * ca + lz * sa; P.z = homeCar.z - lx * sa + lz * ca;
slowTick();
ok(sandbox.document.getElementById('onlPrompt').style.display === 'block', 'board prompt shows at the passenger door');
keyHandler({ code: 'KeyE', preventDefault() {}, stopImmediatePropagation() {} });
ok(ON.state().missionStage === 'boarding', 'E boards as passenger');
ok(player.visible === false && josiahNpc.g.visible === false, 'occupants ride hidden (game convention)');
runTimeouts();
ok(ON.state().missionStage === 'driving' && homeCar.engine === true, 'Josiah starts the drive');
const x0 = homeCar.x, z0 = homeCar.z;
fastTick(50);
ok(Math.hypot(homeCar.x - x0, homeCar.z - z0) > 3, 'car is moving along the LIFE_NAV route');
ok(Math.abs(P.x - homeCar.x) < 2.5 && Math.abs(P.z - homeCar.z) < 2.5, 'player pinned to the passenger seat');
fastTick(1500);
const st2 = ON.state();
ok(st2.gasrun.done === true && st2.gasrun.completions === 1, 'arrival completes GAS RUN in SAVE.online');
ok(SAVE.cash === 550, 'first-completion $50 paid to the ONLINE purse');
ok(player.visible === true && josiahNpc.g.visible === true, 'both occupants out at the gas stop');
ok(Math.hypot(homeCar.x - 89, homeCar.z - 30) < 6, 'car arrived at the stand-in gas site (89,30)');
ok(st2.missionStage === 'toCar', 'mission re-arms for replay');

console.log('== replay: no double reward ==');
P.x = homeCar.x + lx * Math.cos(homeCar.ang) + lz * Math.sin(homeCar.ang);
P.z = homeCar.z - lx * Math.sin(homeCar.ang) + lz * Math.cos(homeCar.ang);
/* Josiah's car is at the site now; the route back is the same stub path reversed by endpoints */
slowTick(); keyHandler({ code: 'KeyE', preventDefault() {}, stopImmediatePropagation() {} }); runTimeouts();
ok(ON.state().missionStage === 'driving', 'replay drive starts');
fastTick(1500);
ok(ON.state().gasrun.completions === 2 && SAVE.cash === 550, 'replay completes; reward not paid twice');

console.log('== exit: purses restored ==');
ON.exit();
ok(SAVE.cash === 247 && SAVE.online.cash === 550, 'story purse live again, online purse banked in SAVE.online');
ok(sandbox.__reloaded === true, 'exit returns to title via reload');

console.log('== story regression surface ==');
ok(SAVE.profile === 'JOSIAH' && Array.isArray(SAVE.missionsDone), 'story SAVE fields intact');
ok(ON.missions().length === 1 && ON.missions()[0].id === 'gasrun', 'mission list = GAS RUN only');

console.log(`\nRESULT: ${PASS} passed, ${FAIL} failed`);
process.exit(FAIL ? 1 : 0);
