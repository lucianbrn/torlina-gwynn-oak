/* Node logic tests for the GTA DMV ONLINE EXPANSION PHASE 1 block.
   Loads the byte-exact onlinejs (v1+v2, as built) AND onlinex1 blocks
   from the built index.html, in browser order, against the sanctioned
   window surface only (__TORLINA__ / __WORLDLIFE / __LOOP / DOM). */
const fs = require('fs');
const vm = require('vm');
const html = fs.readFileSync(__dirname + '/../../index.html', 'utf8');
function extract(id) {
  const a = html.indexOf('<script id="' + id + '">');
  if (a < 0) throw new Error('block not found: ' + id);
  const b = html.indexOf('</script>', a);
  return html.slice(html.indexOf('>', a) + 1, b);
}
const onlSrc = extract('onlinejs');
const x1Src = extract('onlinex1');

let PASS = 0, FAIL = 0;
function ok(cond, name) { if (cond) { PASS++; console.log('  ok -', name); } else { FAIL++; console.log('  FAIL -', name); } }

/* ---------- DOM stubs (multi-listener dispatch, like the v2 suite) ---------- */
function mkEl(id) {
  const el = { id: id || '', style: { display: '' }, children: [], textContent: '', innerHTML: '', type: '', _h: {}, _attrs: {},
    _cls: new Set(),
    classList: { add: c => el._cls.add(c), remove: c => el._cls.delete(c), toggle: (c, f) => { if (f === undefined) f = !el._cls.has(c); f ? el._cls.add(c) : el._cls.delete(c); }, contains: c => el._cls.has(c) },
    setAttribute: (k, v) => { el._attrs[k] = v; }, getAttribute: k => (k in el._attrs ? el._attrs[k] : null),
    addEventListener: (t, fn) => { (el._h[t] = el._h[t] || []).push(fn); },
    click: () => { (el._h.click || []).forEach(f => f({ preventDefault() {} })); },
    querySelectorAll: () => [],
    appendChild: ch => { el.children.push(ch); if (ch.id) els.set(ch.id, ch); return ch; } };
  return el;
}
const els = new Map();
const body = mkEl('body'), head = mkEl('head');
const keyHandlers = [];
/* getElementById returns null for unknown ids (browser-faithful); the
   static HUD/menu elements both blocks touch are pre-registered below.
   (The v1/v2 suites auto-create instead — under auto-create, injectDOM's
   existence guard trips on the phantom element and nothing is built.) */
const doc = { getElementById: id => els.get(id) || null,
  createElement: () => mkEl(''), head, body,
  addEventListener: (ev, fn) => { if (ev === 'keydown') keyHandlers.push(fn); } };
function key(code) { const e = { code, preventDefault() { this._pd = true; }, stopImmediatePropagation() { this._stopped = true; } };
  for (const h of keyHandlers) { if (e._stopped) break; h(e); } }
['toast', 'subLine', 'objLine', 'objHead', 'objText', 'moneyLine'].forEach(id => els.set(id, mkEl(id)));
const saMenu = mkEl('saMenu'); saMenu._cls.add('on'); els.set('saMenu', saMenu);
const saList = mkEl('saList'); els.set('saList', saList);
function menuItem(txt, onClick) { const d = mkEl(''); d.textContent = txt; if (onClick) d._h.click = [onClick]; return d; }

/* ---------- timers ---------- */
const intervals = [], timeouts = [];
let T = 100000;
const tick = ms => intervals.filter(i => i.ms === ms).forEach(i => i.fn());

/* ---------- game stubs ---------- */
const SAVE = { carId: null, cash: 777, missionsDone: ['WOODLAWN TAKEOVER'], storyComplete: true, profile: 'JOSIAH', combat: null };
const P = { x: 0, z: 0, vx: 0, vz: 0, angle: 0 };
const player = { visible: true };
const homeCar = { name: 'Sultan', x: 10.85, z: 12.72, ang: 1.87, speed: 0, engine: false,
  g: { visible: true, position: { y: 0, set(x, y, z) { this.y = y; } }, rotation: { y: 0 } } };
function npc(name, x, z) { return { name, curX: x, curZ: z, homeX: x, homeZ: z, beh: 'loiter', away: false, passenger: false,
  L: { task: null, tasks: [], inCar: null }, g: { visible: true, position: { y: 0, set(a, y, b) { this.y = y; } }, rotation: { y: 0 } } }; }
const cast = [npc('Josiah', 9.22, 11.7), npc('Kam', 30, 40), npc('Denise', -10, 20)];
let startedFlag = false, outfitIdx = 0;
const OUTFIT_NAMES = ['Base Fit', 'Smoke Fit', 'Drink Fit'];
const sandbox = {
  console, JSON, Math, Date, Object, Array, String, Number, Boolean, RegExp, Error,
  performance: { now: () => T },
  navigator: { getGamepads: () => [] },
  setInterval: (fn, ms) => { intervals.push({ fn, ms }); return intervals.length; },
  clearInterval: () => {},
  setTimeout: (fn, ms) => { timeouts.push({ fn, ms }); return timeouts.length; },
  clearTimeout: () => {},
  localStorage: { _m: {}, getItem(k) { return this._m[k] || null; }, setItem(k, v) { this._m[k] = String(v); }, removeItem(k) { delete this._m[k]; } },
  document: doc, location: { reload() { sandbox.__reloaded = true; } },
  addEventListener: () => {},
};
sandbox.window = sandbox;
sandbox.__TORLINA__ = {
  save: () => SAVE, P, cars: [homeCar], player,
  npcs: () => cast,
  state: () => ({ started: startedFlag, inCar: null, outfit: OUTFIT_NAMES[outfitIdx] }),
  outfit: i => { outfitIdx = ((i % OUTFIT_NAMES.length) + OUTFIT_NAMES.length) % OUTFIT_NAMES.length; },
  personalCar: () => 'Sultan', mission: () => null, exit: () => {},
};
sandbox.__LOOP = { save: () => true };
sandbox.__WORLDLIFE = { nav: () => ({ ready: false }), path: () => undefined, cam: () => {} };
sandbox.__J3 = { heightAt: () => 0 };

vm.createContext(sandbox);
vm.runInContext(onlSrc, sandbox, { filename: 'onlinejs' });
vm.runInContext(x1Src, sandbox, { filename: 'onlinex1' });
const ON = sandbox.__ONLINE, X1 = sandbox.__ONLINE_X1;
ok(!!ON, 'onlinejs API present');
ok(!!X1, 'onlinex1 API present');
ok(!!els.get('onlxChip'), 'services chip injected');

/* ---------- enter Online (new character starts at $0; suite funds the purse directly below) ---------- */
saList.children = [menuItem('Resume', () => { startedFlag = true; }), menuItem('New Game')];
const ch = ON.createCharacter({ outfit: 1 });
ok(!!ch, 'character created');
SAVE.online.cash = 10000; /* fixture funding (this was the removed hustler lane stake) */
ON.open(); tick(400); tick(400); /* tick 1 clicks Resume, tick 2 runs enterWorld */
ok(ON.state().active === true, 'Online active after entry');
ok(SAVE.online.cash === 10000, 'Online purse holds the fixture-funded $10,000 in its own namespace');
ok(SAVE.cash === 777, 'story purse untouched by Online entry (sealed — no swap)');
let st = X1.state();
ok(st && st.active === true, 'x1 sees the active session');
ok(st.purse === 10000, 'x1 purse reads the Online purse');

/* ---------- properties: funds guard, purchase, ownership ---------- */
let r = X1.buy('apt-28-30');
ok(!r.ok && r.why === 'funds', 'apartment purchase blocked on funds at $10,000');
X1.purse.credit(50000);
ok(X1.state().purse === 60000, 'credit lands in the Online purse');
ok(SAVE.cash === 777, 'story purse still untouched after Online credit (sealed)');
r = X1.buy('apt-28-30');
ok(r.ok === true, 'apartment bought at the $45,000 band low end');
ok(X1.state().purse === 15000, 'purse debited exactly $45,000');
ok(X1.state().slotsUsed === 1, 'one property slot used');
r = X1.buy('apt-28-30');
ok(!r.ok && r.why === 'owned', 'double purchase refused');
r = X1.buy('gar-22-24');
ok(!r.ok && r.why === 'funds', 'garage purchase blocked on funds at $15,000');
X1.purse.credit(40000);
r = X1.buy('gar-22-24');
ok(r.ok === true, 'standalone garage bought at the $35,000 band low end');
ok(X1.state().slotsUsed === 2 && X1.state().garageTotal === 4, 'slots=2, garage capacity total=4');
r = X1.buy('nope');
ok(!r.ok && r.why === 'no-listing', 'unknown listing refused');
ok(X1.purse.debit(999999) === false, 'overdraft debit refused');

/* slot cap: fill to 8 with filler records, free the apartment, buy must hit the cap */
const props = SAVE.online.x1.properties;
const aptIdx = props.findIndex(p => p.id === 'apt-28-30');
const aptRec = props.splice(aptIdx, 1)[0];
while (props.length < 8) props.push({ id: 'filler-' + props.length, type: 'business', name: 'F', price: 1, garage: 0, at: 0 });
r = X1.buy('apt-28-30');
ok(!r.ok && r.why === 'slots', '8-slot total cap enforced');
props.length = 0; props.push(aptRec, { id: 'gar-22-24', type: 'garage', name: 'Torlina Court Garages', price: 35000, garage: 2, at: 0 });
ok(X1.state().slotsUsed === 2, 'property state restored (2 owned)');

/* ---------- spawn preference + apartment spawn ---------- */
r = X1.setSpawnPref('apartment');
ok(r.ok && r.pref === 'apartment', 'spawn preference set to apartment');
const asp = X1.aptSpawn();
ok(asp && asp.x === 16.1 && asp.z === 31.0, 'apartment spawn resolves to 28-30 Torlina Ct front');
X1.setSpawnPref('return');
ok(X1.aptSpawn() === null, 'return preference keeps the v2 return-spawn');
X1.setSpawnPref('apartment');

/* ---------- courier: gating, pay band, diminishing returns ---------- */
ok(X1.courier.unlocked() === false, 'courier locked before Gas Run is done');
r = X1.courier.pickup();
ok(!r.ok && r.why === 'locked', 'courier pickup refused while locked');
SAVE.online.missions.gasrun.done = true;
ok(X1.courier.unlocked() === true, 'courier unlocked after Gas Run');
const leg = X1.courier.pendingLeg();
ok(leg && leg[0] === 'oak' && leg[1] === 'gas', 'first leg is Oak -> gas station');
const baseOG = X1.courier.basePay('oak', 'gas');
ok(baseOG >= 2000 && baseOG <= 3500, 'base pay inside the $2,000-$3,500 design band');
const NOW = 1765000000000;
ok(X1.courier.mult([], NOW) === 1, 'multiplier: 0 repeats = 100%');
ok(X1.courier.mult([NOW - 1000], NOW) === 1, 'multiplier: 1 repeat = 100%');
ok(X1.courier.mult([NOW - 1000, NOW - 2000], NOW) === 0.8, 'multiplier: 2 repeats = 80% (3rd run)');
ok(X1.courier.mult([NOW - 1000, NOW - 2000, NOW - 3000], NOW) === 0.8, 'multiplier: 3 repeats = 80%');
ok(X1.courier.mult([NOW - 1000, NOW - 2000, NOW - 3000, NOW - 4000], NOW) === 0.6, 'multiplier: 4 repeats = 60%');
ok(X1.courier.mult([NOW - 1000, NOW - 2000, NOW - 3000, NOW - 4000, NOW - 5000], NOW) === 0.6, 'multiplier: 5 repeats = 60%');
ok(X1.courier.mult([NOW - 1000, NOW - 2000, NOW - 3000, NOW - 4000, NOW - 5000, NOW - 6000], NOW) === 0.4, 'multiplier: 6 repeats = 40%');
ok(X1.courier.mult([NOW - 1900000, NOW - 2000000], NOW) === 1, 'multiplier: repeats older than 30 min expire');
const balBefore = X1.state().purse;
r = X1.courier.pickup();
ok(r.ok && r.run.base === baseOG, 'pickup starts the run at full-rate base');
const d1 = X1.courier.deliver(NOW);
ok(d1.ok && d1.mult === 1 && d1.pay === baseOG, 'first delivery pays 100%');
ok(X1.state().purse === balBefore + baseOG, 'delivery credits the Online purse only');
ok(X1.state().firstrun.completions === 1, 'completion counted');
const pays = [];
for (let i = 0; i < 6; i++) { X1.courier.pickup(); pays.push(X1.courier.deliver(NOW).mult); }
ok(pays.join(',') === '1,0.8,0.8,0.6,0.6,0.4', 'repeat deliveries follow 100/100/80/80/60/60/40');
r = X1.courier.deliver(NOW);
ok(!r.ok && r.why === 'no-run', 'delivery without a run refused');

/* ---------- police academy: order, registration, assessment ---------- */
ok(X1.nextModule() && X1.nextModule().id === 'register', 'academy starts at Module 1');
r = X1.completeModule('register');
ok(!r.ok && r.why === 'needs-department', 'Module 1 cannot complete without a department');
r = X1.register('nope');
ok(!r.ok && r.why === 'no-dept', 'unknown department refused');
r = X1.completeModule('radio');
ok(!r.ok && r.why === 'locked', 'Module 2 locked before Module 1');
r = X1.register('bcopd');
ok(r.ok === true, 'registered for the academy with Baltimore County PD');
ok(X1.state().police.department === 'bcopd', 'department persisted');
ok(X1.nextModule() && X1.nextModule().id === 'radio', 'Module 2 is next');
for (const m of ['radio', 'stop', 'suspect']) {
  r = X1.completeModule(m);
  ok(r.ok === true, 'module completes in order: ' + m);
}
const tg = X1.pickSearchTarget();
ok(tg && tg.name !== 'Josiah' && typeof tg.x === 'number', 'BOLO target picked from the live cast (never Josiah)');
r = X1.completeModule('search');
ok(r.ok === true, 'search module completes');
let f = X1.assessFail(); ok(f.ok && !f.delayed, 'assessment failure 1: no delay');
f = X1.assessFail(); ok(f.ok && !f.delayed, 'assessment failure 2: no delay');
f = X1.assessFail(); ok(f.ok && f.delayed === true, 'assessment failure 3: retry delay triggers');
r = X1.completeModule('assess');
ok(!r.ok && r.why === 'retry-delay', 'assessment blocked during the retry delay');
SAVE.online.x1.police.academy.retryAfter = 0;
r = X1.completeModule('assess');
ok(r.ok && r.registered === true, 'assessment passes after the delay: REGISTERED');
ok(X1.state().police.status === 'REGISTERED', 'officer status persisted as REGISTERED');
ok(X1.nextModule() === null, 'academy chain complete');
r = X1.setDuty(true);
ok(r.ok && X1.state().police.duty === 'ON_DUTY', 'duty state persists ON_DUTY');
r = X1.setDuty(false);
ok(r.ok && X1.state().police.duty === 'OFF_DUTY', 'duty state persists OFF_DUTY');

/* ---------- in-world prompt path: E at the precinct (fresh cadet state) ---------- */
SAVE.online.x1.police = { status: 'UNREGISTERED', department: null, duty: 'OFF_DUTY', registeredAt: 0,
  academy: { done: {}, searchTarget: null, assessAttempts: 0, retryAfter: 0 } };
P.x = -38; P.z = -700; /* REGION WAVE: Precinct 2, Windsor Mill Rd */
tick(500);
ok(els.get('onlxPrompt').style.display === 'block', 'academy prompt shows at the precinct');
key('KeyE');
ok(els.get('onlxOv').classList.contains('on'), 'E opens the services panel at the police tab');

/* ---------- SAVE round-trip ---------- */
const rt = JSON.parse(JSON.stringify(SAVE));
ok(rt.online.x1.properties.length === 2, 'round-trip: properties persist');
ok(rt.online.x1.spawnPref === 'apartment', 'round-trip: spawn preference persists');
ok(rt.online.x1.jobs.firstrun.completions === 7, 'round-trip: courier history persists');
ok(typeof rt.online.cash === 'number', 'round-trip: online purse persists');

/* ---------- exit: story purse restored, online purse banked ---------- */
const onlineBal = X1.state().purse;
ON.exit(); tick(400);
ok(SAVE.cash === 777, 'story purse restored untouched on exit ($777 in, $777 out)');
ok(SAVE.online.cash === onlineBal, 'online purse banked to SAVE.online.cash');

/* ---------- re-entry: apartment spawn preference wins ---------- */
tick(1000); /* v2 housekeeping records a logout point while... (inactive: no-op) */
ON.enter(); tick(400); tick(400);
ok(ON.state().active === true, 'Online active again after re-entry');
ok(ON.entryKind() === 'return', 're-entry is a return entry');
const sp = ON.spawnPoint();
ok(sp && sp.x === 16.1 && sp.z === 31.0, 'return entry spawns at the owned apartment (preference)');
X1.setSpawnPref('return');
ON.exit(); tick(400);
ON.enter(); tick(400); tick(400);
const sp2 = ON.spawnPoint();
ok(!(sp2 && sp2.x === 16.1 && sp2.z === 31.0), 'with return preference, spawn is NOT the apartment');

console.log('\nRESULT: ' + PASS + ' passed, ' + FAIL + ' failed');
process.exit(FAIL ? 1 : 0);
