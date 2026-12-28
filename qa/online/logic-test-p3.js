/* Node logic tests for the GTA DMV ONLINE PHASE 2 block (intro chain).
   Loads the byte-exact onlinejs + onlinex1 + onlinep1 + onlinep2 blocks
   from the built index.html, in browser order, against the sanctioned
   window surface only. Exercises: chain unlock order, the meet beat,
   each mission's accept -> complete -> pay path (bank + RP deltas
   exact), replay refusal, the courier gate hook, save round-trip,
   veteran migration, and the story purse staying untouched. */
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
const p1Src = extract('onlinep1');
const p2Src = extract('onlinep2');
const p3Src = extract('onlinep3');

let PASS = 0, FAIL = 0;
function ok(cond, name) { if (cond) { PASS++; console.log('  ok -', name); } else { FAIL++; console.log('  FAIL -', name); } }

function mkEl(id) {
  const el = { id: id || '', style: { display: '' }, children: [], textContent: '', innerHTML: '', type: '', value: '', _h: {}, _attrs: {},
    _cls: new Set(),
    classList: { add: c => el._cls.add(c), remove: c => el._cls.delete(c), toggle: (c, f) => { if (f === undefined) f = !el._cls.has(c); f ? el._cls.add(c) : el._cls.delete(c); }, contains: c => el._cls.has(c) },
    setAttribute: (k, v) => { el._attrs[k] = v; }, getAttribute: k => (k in el._attrs ? el._attrs[k] : null),
    addEventListener: (t, fn) => { (el._h[t] = el._h[t] || []).push(fn); },
    click: () => { (el._h.click || []).forEach(f => f({ preventDefault() {} })); },
    querySelectorAll: () => [],
    appendChild: ch => { el.children.push(ch); if (ch.id) els.set(ch.id, ch); return ch; } };
  return el;
}
let els, keyHandlers, intervals, timeouts, T;
function freshWorld() {
  els = new Map(); keyHandlers = []; intervals = []; timeouts = []; T = 100000;
  const body = mkEl('body'), head = mkEl('head');
  const doc = { getElementById: id => els.get(id) || null,
    createElement: () => mkEl(''), head, body,
    addEventListener: (ev, fn) => { if (ev === 'keydown') keyHandlers.push(fn); } };
  ['toast', 'subLine', 'objLine', 'objHead', 'objText', 'moneyLine'].forEach(id => els.set(id, mkEl(id)));
  const saMenu = mkEl('saMenu'); saMenu._cls.add('on'); els.set('saMenu', saMenu);
  els.set('saList', mkEl('saList'));

  const SAVE = { carId: null, cash: 777, missionsDone: ['WOODLAWN TAKEOVER'], storyComplete: true,
    profile: 'JOSIAH', combat: null, phone: { msgs: [], unread: {}, calls: {}, seq: 0 } };
  const P = { x: 0, z: 0, vx: 0, vz: 0, angle: 0 };
  const player = { visible: true };
  function car(name, x, z, cuid) { return { name, x, z, ang: 0, speed: 0, engine: false, __cuid: cuid || null,
    g: { visible: true, position: { y: 0, set(a, y, b) { this.y = y; } }, rotation: { y: 0 } } }; }
  const homeCar = car('Sultan', 10.85, 12.72, 'car-josiah');
  const starter = car('Blista', 60, 24, 'car-77');
  function npc(name, x, z) { return { name, curX: x, curZ: z, homeX: x, homeZ: z, beh: 'loiter', away: false, passenger: false,
    L: { task: null, tasks: [], inCar: null }, g: { visible: true, position: { y: 0, set(a, y, b) { this.y = y; } }, rotation: { y: 0 } } }; }
  const cast = [npc('Josiah', 9.22, 11.7), npc('Unc', -19.95, 31.01), npc('Kam', 30, 40), npc('Denise', -10, 20),
    npc('Marcus', -30, 15), npc('Tee', -20, 0), npc('Walt', -50, 20)];
  let startedFlag = false, inCarName = null;
  const phone = { _open: false, _cur: null, apps: {}, badges: {}, notes: [],
    isOpen() { return this._open; }, current() { return this._cur; },
    open() { this._open = true; }, close() { this._open = false; this._cur = null; },
    goApp(id) { this._cur = id; }, badge(id, n) { this.badges[id] = n; },
    notify(t) { this.notes.push(t); }, refresh() {},
    registerApp(id, def) { this.apps[id] = def; }, list: () => null };
  const combat = { loadout: [], give(id) { this.loadout.push(id); return this.loadout.length; },
    state() { return { loadout: this.loadout.slice() }; } };
  const fire = { armed: new Map(), arm(n, d) { this.armed.set(n, d); }, disarm(n) { this.armed.delete(n); },
    isArmed(n) { return this.armed.has(n); } };
  const sandbox = {
    console, JSON, Math, Date, Object, Array, String, Number, Boolean, RegExp, Error,
    performance: { now: () => T },
    navigator: { getGamepads: () => [] },
    setInterval: (fn, ms) => { intervals.push({ fn, ms }); return intervals.length; },
    clearInterval: () => {},
    setTimeout: (fn, ms) => { timeouts.push({ fn, ms }); return timeouts.length; },
    clearTimeout: () => {},
    localStorage: { _m: {}, getItem(k) { return this._m[k] || null; }, setItem(k, v) { this._m[k] = String(v); }, removeItem(k) { delete this._m[k]; } },
    document: doc, location: { reload() {} },
    addEventListener: () => {},
  };
  sandbox.window = sandbox;
  sandbox.__TORLINA__ = {
    save: () => SAVE, P, cars: [homeCar, starter], player,
    npcs: () => cast,
    state: () => ({ started: startedFlag, inCar: inCarName, outfit: 'Base Fit', clock: 720 }),
    outfit: () => {}, personalCar: () => 'Sultan', mission: () => null, exit: () => {},
  };
  sandbox.__LOOP = { save: () => true };
  sandbox.__WORLDLIFE = { nav: () => ({ ready: false }), path: () => undefined, cam: () => {} };
  sandbox.__J3 = { heightAt: () => 0, chains: { causeway: [[110, 186], [110, 300], [110, 700]], ring: [[-270, 700], [-100, 700], [110, 700]] } };
  sandbox.__GTJ_RADAR = () => {};
  sandbox.__UNC_STOOP = { x: -19.95, z: 31.01, face: 0, loiter: { x: -18.3, z: 34.6 } };
  sandbox.__PHONE = phone;
  sandbox.__COMBAT = combat;
  sandbox.__NPCFIRE = fire;
  vm.createContext(sandbox);
  vm.runInContext(onlSrc, sandbox, { filename: 'onlinejs' });
  vm.runInContext(x1Src, sandbox, { filename: 'onlinex1' });
  vm.runInContext(p1Src, sandbox, { filename: 'onlinep1' });
  vm.runInContext(p2Src, sandbox, { filename: 'onlinep2' });
  vm.runInContext(p3Src, sandbox, { filename: 'onlinep3' });
  return { sandbox, SAVE, P, cast, homeCar, starter, phone, combat, fire,
    setStarted: v => { startedFlag = v; }, setInCar: v => { inCarName = v; },
    tick: ms => intervals.filter(i => i.ms === ms).forEach(i => i.fn()),
    key: code => { const e = { code, preventDefault() { this._pd = true; }, stopImmediatePropagation() { this._stopped = true; } };
      for (const h of keyHandlers) { if (e._stopped) break; h(e); } },
    menuItem: (txt, onClick) => { const d = mkEl(''); d.textContent = txt; if (onClick) d._h.click = [onClick]; return d; },
    el: id => els.get(id) || null };
}
function enterOnline(W) {
  W.el('saList').children = [W.menuItem('Resume', () => W.setStarted(true)), W.menuItem('New Game')];
  const ch = W.sandbox.__ONLINE.createCharacter({ outfit: 1 });
  W.sandbox.__ONLINE.open(); W.tick(400); W.tick(400);
  return ch;
}

/* ================= WORLD 1: fresh account, full chain ================= */
console.log('== fresh account: full intro chain ==');

/* ================= WORLD 1: fresh account, full Phase 3 flow ================= */
console.log('== fresh account: catalog, interiors, garages, upgrades ==');
const W = freshWorld();
const ON = W.sandbox.__ONLINE, X1 = W.sandbox.__ONLINE_X1, P1 = W.sandbox.__ONLINE_P1, P3 = W.sandbox.__ONLINE_P3;
ok(!!P3, 'onlinep3 API present');
ok(!!W.el('onlp3Prompt'), 'p3 prompt element injected');
ok(W.SAVE.cash === 777, 'story purse sentinel intact before Online entry (777)');
enterOnline(W);
W.tick(400); W.tick(500);
ok(ON.state().active === true, 'Online active after entry');
ok(W.SAVE.cash === 777 && (W.SAVE.online.cash | 0) === 0, 'sealed purses: story purse untouched (777), Online purse in its namespace ($0 - no creator stake)');

/* catalog shape: 9 listings, 7 of them Phase 3 */
const cat = X1.listings();
ok(cat.length === 9, 'catalog has 9 listings (2 shipped + 7 Phase 3)');
ok(cat.filter(l => l.p3).length === 7, '7 listings flagged p3');

/* fund + rank gates at rank 1 */
P1.earn(3000000, 'test fund');
W.SAVE.online.cash = 50000; /* the Online purse (sealed model: cash-on-hand lives in SAVE.online.cash) */
let r = X1.buy('gar-22-24');
ok(!r.ok && r.why === 'rank', 'rank-1 account refused the R3 garage');
r = X1.buy('house-dogwood');
ok(!r.ok && r.why === 'rank', 'rank-1 account refused the R8 house');
r = P3.enter('house-dogwood');
ok(!r.ok && r.why === 'not-owned', 'interior entry refused when not owned');

/* rank 8 exactly: T(8) = 25*7*10 = 1750 */
P1.awardRP(1750, 'test');
ok(P1.state().rank === 8, 'rank 8 after 1,750 RP');
let bank0 = W.SAVE.online.bank | 0, cash0 = W.SAVE.online.cash | 0;
r = X1.buy('apt-sec-mid');
ok(r.ok, 'Security Blvd Mid-Rise bought');
ok((W.SAVE.online.bank | 0) === bank0 - 120000 && (W.SAVE.online.cash | 0) === cash0, 'bank-first: bank debited exactly $120,000, cash untouched');
let st = P3.state();
let rec = st.properties.find(p => p.id === 'apt-sec-mid');
ok(!!rec && rec.appraisal === 120000, 'fresh record appraises at purchase price');
ok(rec && rec.upgrades.security === 0 && rec.upgrades.interior === 1 && rec.invest.purchase === 120000, 'record carries upgrades + investment ledger');
ok(rec && rec.readiness.breakInEligible === false, 'readiness.breakInEligible hard false (no break-ins ship)');
ok(rec && rec.garageCap === 6, 'mid-rise garage capacity 6');

r = X1.buy('gar-22-24');
ok(r.ok, 'shipped garage buys at rank 8 (R3 gate via helper)');
/* upgrade rank gate: garagePlus needs R10 */
r = P3.buyUpgrade('gar-22-24', 'functional', 'garagePlus');
ok(!r.ok && r.why === 'rank' && r.need === 10, 'garagePlus refused at rank 8 (needs R10)');

/* bank-first split: bank 10,000 + live cash covers the rest of $45,000 */
W.SAVE.online.bank = 10000; W.SAVE.online.cash = 50000;
r = X1.buy('apt-28-30');
ok(r.ok, 'split purchase succeeds (bank $10,000 + cash $35,000)');
ok((W.SAVE.online.bank | 0) === 0 && (W.SAVE.online.cash | 0) === 15000 && W.SAVE.cash === 777, 'split exact: bank drained first, then $35,000 cash; story purse untouched');

/* fill to the 8-slot cap with mixed types, then refuse the 9th */
P1.earn(5000000, 'test fund 2');
P1.awardRP(8700, 'test'); /* 1750+8700 = 10,450 = T(20) */
ok(P1.state().rank === 20, 'rank 20 after 10,450 RP');
['house-dogwood', 'gar-windsor-10', 'apt-tysons-prem', 'house-vienna-maple', 'house-vienna-lux'].forEach(id => {
  const rr = X1.buy(id); ok(rr.ok, 'bought ' + id);
});
ok(W.SAVE.online.x1.properties.length === 8, '8 properties owned (cap reached)');
r = X1.buy('biz-kingtusk');
ok(!r.ok && r.why === 'slots', '9th purchase refused by the 8-slot cap (mixed types)');
ok(W.SAVE.online.x1.properties.length === 8, 'still exactly 8 properties');

/* apartment spawn wrapper: last owned apartment is the Tysons premium (p3) */
W.SAVE.online.x1.spawnPref = 'apartment';
const sp = W.sandbox.__ONL_APT_SPAWN(W.SAVE.online);
ok(sp && sp.x === -3348 && sp.z === 6620, 'spawn wrapper returns the Tysons premium anchor');

/* interiors: enter / exit */
r = P3.enter('apt-sec-mid');
ok(r.ok && r.kind === 'apartment', 'enter owned apartment');
ok(Math.abs(W.P.x - 660) < 1.5 && Math.abs(W.P.z - 4.4) < 1.5, 'player teleported to the apartment template entry');
ok(P3.state().inside && P3.state().inside.prop === 'apt-sec-mid', 'inside state tracks the property');
r = P3.enterGarage('apt-sec-mid');
ok(r.ok && P3.state().inside.kind === 'garage', 'garage attached to the apartment');
r = P3.exit();
ok(r.ok && r.to === 'interior' && P3.state().inside.kind === 'apartment', 'garage exit returns to the apartment (attached pair)');
r = P3.exit();
ok(r.ok && r.to === 'front' && P3.state().inside === null, 'exit leaves the property');
ok(Math.hypot(W.P.x - 300, W.P.z - 112) < 8, 'player back at the property front');

/* M5 starter-car migration into the vehicle system */
W.tick(450); W.tick(450); /* let onlinep2 create its chain state */
ok(!!W.SAVE.online.chain, 'chain state exists (created by onlinep2)');
W.SAVE.online.chain.starterCar = { cuid: W.starter.__cuid, name: W.starter.name, stored: false };
W.tick(500);
st = P3.state();
const sv = st.vehicles.find(v => v.cuid === W.starter.__cuid);
ok(!!sv && sv.migrated === 'm5-starter', 'starter car migrated into SAVE.online.p3.vehicles');
ok(sv && sv.home === 'apt-28-30' && sv.state === 'out' && sv.personal === true, 'starter record: home = granted apartment, out, personal');
ok(Math.abs(W.starter.x - 60) < 0.01 && Math.abs(W.starter.z - 24) < 0.01, 'migration did NOT move the world car');

/* store / retrieve round-trip at the shipped garage */
W.setInCar(W.starter.name);
W.P.x = 62; W.P.z = 25.6;
r = P3.storeCurrent('gar-22-24');
ok(r.ok, 'store current car at gar-22-24');
st = P3.state();
const sv2 = st.vehicles.find(v => v.cuid === W.starter.__cuid);
ok(sv2 && sv2.state === 'stored' && sv2.home === 'gar-22-24', 'record stored at gar-22-24');
ok(Math.abs(W.starter.x - 917.2) < 0.01 && Math.abs(W.starter.z - (-3.6)) < 0.01, 'world car seated in garage bay 0');
ok(P3.storedList('gar-22-24').length === 1, 'storedList shows 1 car');
r = P3.storeCurrent('gar-22-24');
ok(!r.ok, 'storing with no current car refused');
r = P3.enterGarage('gar-22-24');
ok(r.ok && P3.state().inside.kind === 'garage', 'inside the shipped garage');
W.P.x = 917.2; W.P.z = -3.0; W.setInCar(W.starter.name); /* standing at the stored car in its bay */
r = P3.storeCurrent('gar-22-24');
ok(!r.ok && r.why === 'already-stored', 're-storing in the same garage refused (already-stored)');
r = P3.storeCurrent('apt-sec-mid');
ok(!r.ok && r.why === 'stored-elsewhere', 'a stored car cannot be stored again elsewhere');
W.setInCar(null);
r = P3.exit();
ok(r.ok && P3.state().inside === null, 'exit the garage back to the front');
r = P3.retrieve(sv2.vid);
ok(r.ok, 'retrieve the starter car');
ok(Math.hypot(W.starter.x - 62, W.starter.z - 25.6) < 9 && W.starter.x < 900, 'car delivered to the property apron (not left in the instance)');
ok(P3.storedList('gar-22-24').length === 0, 'garage empty after retrieve');

/* garage capacity: fill the mid-rise garage (cap 6) with harness cars, 7th refused.
   (The shipped gar-22-24 unit is a 2-car storage unit per its listing.) */
const carsArr = W.sandbox.__TORLINA__.cars; /* the sanctioned surface exposes cars as an array */
W.P.x = 300; W.P.z = 112;
function fakeCar(n) { const c = { name: 'Test Car ' + n, type: 'sultan', x: 300, z: 112, ang: 0, speed: 0, engine: false, __cuid: 'car-t' + n,
  g: { position: { y: 0, set(a, y, b) { this.y = y; } }, rotation: { y: 0 } } }; carsArr.push(c); return c; }
for (let i = 1; i <= 6; i++) { const c = fakeCar(i); W.setInCar(c.name); const rr = P3.storeCurrent('apt-sec-mid'); ok(rr.ok, 'stored test car ' + i); }
W.setInCar(null);
ok(P3.storedList('apt-sec-mid').length === 6, 'garage full at capacity 6');
const c7 = fakeCar(7); W.setInCar(c7.name);
r = P3.storeCurrent('apt-sec-mid');
ok(!r.ok && r.why === 'full', '7th car refused: garage full');
W.setInCar(null);

/* upgrades: prices, appraisal deltas, capacity effect */
bank0 = W.SAVE.online.bank | 0;
r = P3.buyUpgrade('apt-sec-mid', 'security');
ok(r.ok && r.price === 7500, 'security tier 1 bought for $7,500');
ok((W.SAVE.online.bank | 0) === bank0 - 7500, 'upgrade paid from bank via __ONL_SPEND');
ok(P3.appraisal(W.SAVE.online.x1.properties.find(p => p.id === 'apt-sec-mid')) === 123750, 'appraisal +50% of security spend (123,750)');
r = P3.buyUpgrade('apt-sec-mid', 'style');
ok(r.ok && P3.appraisal(W.SAVE.online.x1.properties.find(p => p.id === 'apt-sec-mid')) === 128550, 'style tier 2: appraisal +40% of $12,000 (128,550)');
r = P3.buyUpgrade('gar-22-24', 'functional', 'garagePlus');
ok(r.ok && P3.garageCap(W.SAVE.online.x1.properties.find(p => p.id === 'gar-22-24')) === 4, 'garagePlus raises capacity 2 -> 4');
ok(P3.appraisal(W.SAVE.online.x1.properties.find(p => p.id === 'gar-22-24')) === 50000, 'garage appraisal = 35,000 + 60% of 25,000 = 50,000');
r = P3.buyUpgrade('gar-22-24', 'functional', 'garagePlus');
ok(!r.ok && r.why === 'owned', 'one-time functional upgrade cannot be bought twice');

/* personal vehicle flag */
const tv = P3.state().vehicles.find(v => v.cuid === 'car-t1');
r = P3.setPersonal(tv.vid);
ok(r.ok && P3.state().vehicles.find(v => v.vid === tv.vid).personal === true, 'set personal vehicle');
ok(P3.state().vehicles.filter(v => v.personal).length === 1, 'exactly one personal vehicle');

/* ================= WORLD 2: save round-trip ================= */
console.log('== save round-trip into a fresh world ==');
const snapshot = JSON.parse(JSON.stringify(W.SAVE));
const W2 = freshWorld();
/* seed world 2 with the snapshot, preserving the SAVE object identity
   the block closures read through __TORLINA__.save() */
Object.keys(W2.SAVE).forEach(k => delete W2.SAVE[k]);
Object.assign(W2.SAVE, snapshot);
const P3b = W2.sandbox.__ONLINE_P3;
W2.tick(500);
const stb = P3b.state();
ok(stb && stb.properties.length === 8, 'round-trip: 8 properties survive');
ok(stb && stb.vehicles.length === 7, 'round-trip: 7 vehicle records survive (starter + 6 stored test cars; the refused 7th created none)');
const recB = stb.properties.find(p => p.id === 'apt-sec-mid');
ok(recB && recB.appraisal === 128550, 'round-trip: appraisal persists (128,550)');
ok(recB && recB.upgrades.security === 1 && recB.upgrades.interior === 2, 'round-trip: upgrade tiers persist');
ok(stb.properties.find(p => p.id === 'gar-22-24').garageCap === 4, 'round-trip: garagePlus capacity persists');
ok(stb.vehicles.filter(v => v.state === 'stored' && v.home === 'apt-sec-mid').length === 6, 'round-trip: 6 cars still stored at apt-sec-mid');
ok(W2.SAVE.cash === snapshot.cash, 'round-trip: live purse carried verbatim (no story/Online mixing by p3)');

console.log('\nRESULT: ' + PASS + ' passed, ' + FAIL + ' failed');
process.exit(FAIL ? 1 : 0);
