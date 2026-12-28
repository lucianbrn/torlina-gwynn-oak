/* Node logic tests for the GTA DMV ONLINE v2 additions (first-load
   cinematic + return spawn), run against the exact onlinejs block
   extracted from index.html. The game is stubbed ONLY through its
   sanctioned window surface: __TORLINA__ / __WORLDLIFE / __J3 /
   __LOOP / __GTJ_RADAR + DOM — the same doors the block itself uses.
   Run: node qa/online/logic-test-v2.js   (extraction is built in) */
const fs = require('fs');
const vm = require('vm');
const html = fs.readFileSync(__dirname + '/../../index.html', 'utf8');
const blockSrc = /<script id="onlinejs">([\s\S]*?)<\/script>/.exec(html)[1];

let PASS = 0, FAIL = 0;
function ok(cond, name) { if (cond) { PASS++; console.log('  ok -', name); } else { FAIL++; console.log('  FAIL -', name); } }

/* ---------- DOM stubs (multi-listener dispatch, like a real browser) ---------- */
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
const docHandlers = {};   /* ev -> [{fn, capture}] */
function dispatchDoc(ev, e) {
  let stopped = false;
  const ev2 = Object.assign({}, e, {
    preventDefault: () => { ev2._pd = true; },
    stopImmediatePropagation: () => { stopped = true; } });
  for (const h of (docHandlers[ev] || [])) { if (stopped) break; h.fn(ev2); }
  return ev2;
}
const doc = { getElementById: id => { if (!els.has(id)) els.set(id, mkEl(id)); return els.get(id); },
  createElement: () => mkEl(''), head, body,
  addEventListener: (ev, fn, cap) => { (docHandlers[ev] = docHandlers[ev] || []).push({ fn, capture: !!cap }); } };
['toast', 'subLine', 'objLine', 'objHead', 'objText', 'moneyLine'].forEach(id => els.set(id, mkEl(id)));
const saMenu = mkEl('saMenu'); saMenu._cls.add('on'); els.set('saMenu', saMenu);
const saList = mkEl('saList'); els.set('saList', saList);
function menuItem(txt, onClick) { const d = mkEl(''); d.textContent = txt; if (onClick) d._h.click = [onClick]; return d; }

/* ---------- captured timers + window listeners ---------- */
const intervals = [], timeouts = [];
const winHandlers = {};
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
const camCalls = [];
let walkFailFn = null;              /* (bx,bz) -> true makes walk paths fail there */
let navReadyFlag = true;
let j3Override = null;              /* optional (x,z) -> height */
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
  addEventListener: (ev, fn) => { (winHandlers[ev] = winHandlers[ev] || []).push(fn); },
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
  nav: () => ({ ready: navReadyFlag }),
  path: (k, ax, az, bx, bz) => {
    if (k === 'walk' && walkFailFn && walkFailFn(bx, bz)) return null;
    return [[ax, az], [(ax + bx) / 2, (az + bz) / 2], [bx, bz]];
  },
  cam: (x, y, z, lx, ly, lz) => { camCalls.push(x === null ? null : { x, y, z, lx, ly, lz }); return x !== null; },
};
sandbox.__J3 = { heightAt: (x, z) => {
  if (j3Override) return j3Override(x, z);
  if (z > 120) return -19.85;                          /* open water */
  if (Math.abs(x) < 182 && Math.abs(z) < 182) return null; /* home slab */
  return 5;
} };
sandbox.__LOOP = { save: () => { loopSaves.push(JSON.parse(JSON.stringify(SAVE))); return true; } };
sandbox.__GTJ_RADAR = function () { sandbox.__radarBase = (sandbox.__radarBase || 0) + 1; };

vm.createContext(sandbox);
vm.runInContext(blockSrc, sandbox, { filename: 'online-block.js' });

const ON = sandbox.__ONLINE;
const slowTick = () => intervals.filter(i => i.ms === 400).forEach(i => i.fn());
const fastTick = n => { const f = intervals.find(i => i.ms === 40); for (let i = 0; i < (n || 1); i++) { T += 40; f.fn(); } };
const v2Tick = () => intervals.filter(i => i.ms === 1000).forEach(i => i.fn());
const runTimeouts = () => { const t = timeouts.splice(0); t.forEach(x => x.fn()); };
const key = code => dispatchDoc('keydown', { code });
function driveMenuToStart() {
  saList.children = [menuItem('Start Game', () => {
    saList.children = [menuItem('Resume', () => { startedFlag = true; }), menuItem('New Game')];
  })];
  slowTick(); T += 1300; slowTick(); T += 100; slowTick();
}
function seededRng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

console.log('== v2 API + defaults ==');
ok(typeof ON.cine === 'function' && typeof ON.pickSpawn === 'function' && typeof ON.skipIntro === 'function', 'v2 test API present (cine/pickSpawn/skipIntro)');
SAVE.storyComplete = true;
ON.open(); slowTick();
ok(SAVE.online && SAVE.online.introSeen === false && SAVE.online.lastLogout === null, 'SAVE.online gains introSeen=false + lastLogout=null');

console.log('== story idle: block does not touch the player while Online is inactive ==');
P.x = 3; P.z = 4; slowTick(); fastTick(5); v2Tick();
ok(P.x === 3 && P.z === 4 && ON.cine().on === false, 'no spawn/camera/logout writes before entry');

console.log('== first-ever entry arms the cinematic ==');
const ch = ON.createCharacter({ outfit: 1 });
ok(!!ch, 'character created');
ON.open(); driveMenuToStart();
let st = ON.state();
ok(st.active === true && ON.entryKind() === 'first', 'entry kind = first');
ok(Math.abs(P.x - 15.5) < 0.01 && Math.abs(P.z - 18.5) < 0.01, 'first load uses the shipped home spawn');
ok(ON.cine().on === true && ON.cine().phase === 'invite' && ON.cine().locked === false, 'cinematic armed in invite phase, input still free');
ok(ON.introSeen() === false, 'introSeen still false before the ride');

console.log('== boarding starts the locked ride ==');
const ca = Math.cos(homeCar.ang), sa = Math.sin(homeCar.ang);
const lx = -0.44 - 1.05, lz = 0.25;
P.x = homeCar.x + lx * ca + lz * sa; P.z = homeCar.z - lx * sa + lz * ca;
slowTick();
ok(els.get('onlPrompt').style.display === 'block', 'board prompt shows at the passenger door');
key('KeyE');
ok(ON.state().missionStage === 'boarding', 'E boards as passenger');
ok(ON.cine().phase === 'ride' && ON.cine().locked === true, 'cinematic ride phase: input locked');
ok(ON.introSeen() === false, 'introSeen NOT set at ride start (first viewing still in progress)');
ok(ON.skipIntro() === false && ON.cine().on === true, 'skip refused during the first full viewing');
runTimeouts();
ok(ON.state().missionStage === 'driving', 'Josiah starts the drive');

console.log('== locked ride: keys swallowed, camera cuts between angles ==');
const wEv = key('KeyW');
ok(wEv._pd === true, 'locomotion key (W) preventDefaulted by the lock');
const eEv = key('KeyE');
ok(ON.state().missionStage === 'driving', 'E cannot hop out mid-ride');
camCalls.length = 0;
fastTick(30);  /* ~1.2 s */
ok(camCalls.length > 10 && camCalls.every(c => c !== null), 'cinematic camera override is being driven every tick');
const shotA = JSON.stringify(camCalls[0]);
fastTick(140); /* ~5.6 s more — past the first shot's hold */
const later = camCalls.slice(30).map(JSON.stringify);
ok(later.some(s => s !== shotA), 'camera cuts to a different angle (not one held shot)');
const camNow = camCalls[camCalls.length - 1];
ok(Math.hypot(camNow.x - homeCar.x, camNow.z - homeCar.z) < 20 && Math.hypot(camNow.lx - homeCar.x, camNow.lz - homeCar.z) < 10, 'camera frames the car, close');

console.log('== arrival hands control straight back ==');
fastTick(1500);
st = ON.state();
ok(st.gasrun.done === true, 'arrival completes GAS RUN');
ok(ON.cine().on === false && ON.cine().phase === 'done' && ON.cine().locked === false, 'cinematic ended at arrival — control handed over');
ok(camCalls[camCalls.length - 1] === null, 'camera override released (cam(null))');
ok(ON.introSeen() === true, 'introSeen set at handover');
ok(player.visible === true, 'player visible again in live gameplay');

console.log('== logout recording: trail, periodic persist, pagehide patch ==');
P.x = 33.3; P.z = -44.4;
v2Tick();
const lo = ON.lastLogout();
ok(lo && Math.abs(lo.x - 33.3) < 0.01 && Math.abs(lo.z + 44.4) < 0.01, 'lastLogout follows the player while Online is active');
sandbox.localStorage.setItem('gtj-save-v2', JSON.stringify({ v: 2, save: { cash: 247, online: { cash: 550 } } }));
(winHandlers.pagehide || []).forEach(f => f());
const blob = JSON.parse(sandbox.localStorage.getItem('gtj-save-v2'));
ok(blob.save.cash === 247, 'pagehide patch leaves the blob cash (story purse) untouched');
ok(blob.save.online.lastLogout && Math.abs(blob.save.online.lastLogout.x - 33.3) < 0.01 && blob.save.online.introSeen === true, 'pagehide patch banks lastLogout + introSeen into the blob');

console.log('== exit, then return entry: no cinematic, randomized area spawn ==');
SAVE.online.lastLogout = { x: 40, z: -20, at: Date.now() };
ON.exit();
ok(sandbox.__reloaded === true && ON.state().active === false, 'exit to title');
sandbox.__reloaded = false;
homeCar.x = 89; homeCar.z = 30; homeCar.ang = 0.5; /* where the first session left it */
ON.open(); slowTick(); /* startedFlag still true -> enterWorld via the entry driver */
st = ON.state();
ok(st.active === true && ON.entryKind() === 'return', 'second entry kind = return');
ok(ON.cine().on === false, 'returning player never sees the cinematic again');
const dSpawn = Math.hypot(P.x - 40, P.z + 20);
ok(dSpawn >= 5.9 && dSpawn <= 30.1, 'spawn is randomized inside the logout area (dist ' + dSpawn.toFixed(1) + ' m)');
ok(!(Math.abs(P.x - 40) < 0.01 && Math.abs(P.z + 20) < 0.01), 'spawn is never the exact logout spot');
slowTick();
ok(Math.hypot(P.x - 40, P.z + 20) > 3, 'spawn hold keeps the return spawn (no yank back to the home point)');

console.log('== pickSpawn unit checks (seeded) ==');
let picks = [], distinct = new Set();
for (let s = 1; s <= 20; s++) { const p = ON.pickSpawn({ x: 0, z: 0 }, seededRng(s)); picks.push(p); distinct.add(p.x + ',' + p.z); }
ok(picks.every(p => { const d = Math.hypot(p.x, p.z); return d >= 5.9 && d <= 30.1; }), 'all seeded picks land 6–30 m out');
ok(distinct.size >= 5, 'picks vary by seed (' + distinct.size + ' distinct of 20)');
picks = [];
for (let s = 1; s <= 12; s++) picks.push(ON.pickSpawn({ x: 0, z: 110 }, seededRng(s + 40)));
ok(picks.every(p => p.z <= 120), 'water candidates (z>120) are always rejected');
walkFailFn = (bx, bz) => bx > 20;
picks = [];
for (let s = 1; s <= 12; s++) picks.push(ON.pickSpawn({ x: 0, z: 0 }, seededRng(s + 80)));
ok(picks.every(p => p.x <= 20), 'walk-unreachable candidates are rejected when LIFE_NAV is ready');
walkFailFn = () => true;
ok(ON.pickSpawn({ x: 0, z: 0 }, seededRng(7)) === null, 'everything blocked -> null (caller falls back to home spawn)');
walkFailFn = null;
ok(ON.pickSpawn({ x: 450, z: 5 }, seededRng(7)) === null, 'interior-band logout -> null (no spawning inside a house)');
navReadyFlag = false;
const pNoNav = ON.pickSpawn({ x: 0, z: 110 }, seededRng(99));
ok(pNoNav && pNoNav.z <= 120, 'nav not ready: geometric checks still reject water');
navReadyFlag = true;

console.log('== story regression surface ==');
ok(SAVE.profile === 'JOSIAH' && Array.isArray(SAVE.missionsDone), 'story SAVE fields intact');
ok(ON.missions().length === 1 && ON.missions()[0].id === 'gasrun', 'mission list unchanged');

console.log(`\nRESULT: ${PASS} passed, ${FAIL} failed`);
process.exit(FAIL ? 1 : 0);
