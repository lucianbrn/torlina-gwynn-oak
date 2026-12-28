/* Node logic tests for the GTA DMV ONLINE PHASE 4 block (tycoon +
   businesses). Loads the byte-exact onlinejs + onlinex1 + onlinep1 +
   onlinep2 + onlinep3 + onlinep4 blocks from the built index.html,
   in browser order, against the sanctioned window surface only.
   Exercises: the V3 worked example exactly, development tiers +
   gates + capacity, trade-in (straight / toward / at the slot cap),
   stored-vehicle protection, spawn fallback, the no-profit rule
   (formula fuzz + organic cycles), the Smoke Shop loop (stock ->
   capped passive settlement -> staff -> sale run -> withdrawal,
   all deltas exact), save round-trip, story purse sentinel. */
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
const p4Src = extract('onlinep4');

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
  vm.runInContext(p4Src, sandbox, { filename: 'onlinep4' });
  return { sandbox, SAVE, P, cast, homeCar, starter, phone, combat, fire,
    setStarted: v => { startedFlag = v; }, setInCar: v => { inCarName = v; },
    tick: ms => intervals.filter(i => i.ms === ms).forEach(i => i.fn()),
    menuItem: (txt, onClick) => { const d = mkEl(''); d.textContent = txt; if (onClick) d._h.click = [onClick]; return d; },
    el: id => els.get(id) || null,
    fakeCar(n, x, z) { const c = { name: 'Test Car ' + n, type: 'sultan', x, z, ang: 0, speed: 0, engine: false, __cuid: 'car-p4-' + n,
      g: { position: { y: 0, set(a, y, b) { this.y = y; } }, rotation: { y: 0 } } };
      sandbox.__TORLINA__.cars.push(c); return c; } };
}
function enterOnline(W) {
  W.el('saList').children = [W.menuItem('Resume', () => W.setStarted(true)), W.menuItem('New Game')];
  const ch = W.sandbox.__ONLINE.createCharacter({ outfit: 1 });
  W.sandbox.__ONLINE.open(); W.tick(400); W.tick(400);
  return ch;
}
function bank(W) { return W.SAVE.online.bank | 0; }

/* ================= WORLD 1: development, worked example, no-profit ================= */
console.log('== world 1: development tiers, V3 worked example, no-profit ==');
const W = freshWorld();
const ON = W.sandbox.__ONLINE, X1 = W.sandbox.__ONLINE_X1, P1 = W.sandbox.__ONLINE_P1,
      P3 = W.sandbox.__ONLINE_P3, P4 = W.sandbox.__ONLINE_P4;
ok(!!P4, 'onlinep4 API present');
ok(W.SAVE.cash === 777, 'story purse sentinel intact before Online entry (777)');
enterOnline(W);
ok(ON.state().active === true, 'Online active after entry');
P1.earn(20000000, 'test fund');
P1.awardRP(250, 'test'); /* rank 3 */
ok(P1.state().rank === 3, 'rank 3 after 250 RP');
let r = X1.buy('gar-22-24');
ok(r.ok, 'bought gar-22-24 at rank 3');
r = P4.develop('gar-22-24');
ok(!r.ok && r.why === 'rank' && r.need === 5, 'Renovated refused at rank 3 (needs R5)');
P1.awardRP(450, 'test'); /* 700 total = rank 5 */
ok(P1.state().rank === 5, 'rank 5 after 700 RP');
let bank0 = bank(W);
r = P4.develop('gar-22-24');
ok(r.ok && r.tier === 2 && r.cost === 25000, 'Renovated bought for $25,000');
ok(bank(W) === bank0 - 25000, 'development paid from bank via __ONL_SPEND');
ok(P4.appraisalOf('gar-22-24') === 55000, 'appraisal = 35,000 + 80% of 25,000 dev = 55,000');
ok(P4.tradeValueOf('gar-22-24') === 27500, 'trade-in value = 50% of appraised = 27,500');
P1.awardRP(5250, 'test'); /* 5,950 total = rank 15 */
r = P4.develop('gar-22-24');
ok(r.ok && r.tier === 3 && r.cost === 100000, 'Expanded bought for $100,000 at rank 15');
ok(P4.appraisalOf('gar-22-24') === 135000, 'appraisal = 35,000 + 80% of 125,000 dev = 135,000');
let gst = P4.state().properties.find(p => p.id === 'gar-22-24');
ok(gst && gst.cap === 4, 'development raises garage capacity 2 -> 4 at Expanded (V3 table)');
/* the raised capacity is real in the Phase 3 store path */
W.P.x = 62; W.P.z = 25.6;
for (let i = 1; i <= 4; i++) { const c = W.fakeCar('w1-' + i, 62, 25.6); W.setInCar(c.name);
  const rr = P3.storeCurrent('gar-22-24'); ok(rr.ok, 'stored car ' + i + ' of 4 in developed garage'); }
const c5 = W.fakeCar('w1-5', 62, 25.6); W.setInCar(c5.name);
r = P3.storeCurrent('gar-22-24');
ok(!r.ok && r.why === 'full', '5th car refused: developed capacity is exactly 4');
W.setInCar(null);
P3.state().vehicles.filter(v => v.home === 'gar-22-24').forEach(v => P3.retrieve(v.vid));
ok(P3.storedList('gar-22-24').length === 0, 'garage emptied again');

/* V3 §3 worked example, reproduced exactly:
   $200K buy + $200K dev + $30K sec + $40K func -> $399K appraised -> $199.5K credit */
r = X1.buy('apt-28-30');
ok(r.ok, 'bought apt-28-30');
const aptRec = W.SAVE.online.x1.properties.find(p => p.id === 'apt-28-30');
aptRec.invest = { purchase: 200000, development: 200000, security: 30000, interior: 0, functional: 40000 };
ok(P3.appraisal(aptRec) === 399000, 'worked example: appraised exactly $399,000');
ok(P4.tradeValueOf('apt-28-30') === 199500, 'worked example: trade-in credit exactly $199,500');
bank0 = bank(W);
r = P4.tradeIn('apt-28-30');
ok(r.ok && r.credit === 199500, 'trade-in executed at the worked-example credit');
ok(bank(W) === bank0 + 199500, 'credit landed in bank via __ONL_EARN, exact');
ok(!W.SAVE.online.x1.properties.find(p => p.id === 'apt-28-30'), 'deed removed after trade-in');

/* formula fuzz: appraisal can never exceed the invested ledger */
let seed = 1234567;
function rnd(n) { seed = (seed * 1103515245 + 12345) % 2147483648; return seed % n; }
let fuzzOk = true;
for (let i = 0; i < 1000; i++) {
  const inv = { purchase: rnd(1500000), development: rnd(900000), security: rnd(200000), interior: rnd(100000), functional: rnd(200000) };
  const invested = inv.purchase + inv.development + inv.security + inv.interior + inv.functional;
  const ap = P3.appraisal({ price: inv.purchase, invest: inv });
  if (!(ap <= invested && ap >= 0 && Math.round(ap * 0.5) <= invested)) { fuzzOk = false; console.log('    fuzz counterexample', inv, ap); break; }
}
ok(fuzzOk, 'fuzz 1,000 ledgers: appraisal <= invested, trade-in can never profit');

/* organic cycles: buy -> develop -> trade-in never profits, 24 rounds */
P1.awardRP(10250, 'test'); /* 16,200 total = rank 25 */
const cycleIds = ['apt-28-30', 'apt-sec-mid', 'house-dogwood', 'gar-windsor-10', 'apt-tysons-prem', 'house-vienna-maple', 'house-vienna-lux', 'biz-kingtusk', 'gar-22-24'];
let cyclesOk = true;
for (let i = 0; i < 24; i++) {
  const id = cycleIds[i % cycleIds.length];
  if (W.SAVE.online.x1.properties.find(p => p.id === id)) continue;
  if (W.SAVE.online.x1.properties.length >= 8) { /* free a slot with the oldest other deed */
    const other = W.SAVE.online.x1.properties.find(p => p.id !== id); P4.tradeIn(other.id); }
  const L = X1.listings().find(l => l.id === id);
  const rb = X1.buy(id); if (!rb.ok) { cyclesOk = false; console.log('    cycle buy failed', id, rb); break; }
  let spent = L.price;
  const tiers = rnd(3);
  for (let t = 0; t < tiers; t++) { const rd = P4.develop(id); if (rd.ok) spent += rd.cost; else break; }
  const rt = P4.tradeIn(id);
  if (!rt.ok || rt.credit > spent) { cyclesOk = false; console.log('    cycle profit/fail', id, spent, rt); break; }
}
ok(cyclesOk, 'organic cycles x24: every buy->develop->trade-in nets <= 0');

/* ================= WORLD 2: vehicles, trade-toward, spawn fallback ================= */
console.log('== world 2: stored vehicles, trade-toward, spawn fallback ==');
const W2 = freshWorld();
const X1b = W2.sandbox.__ONLINE_X1, P1b = W2.sandbox.__ONLINE_P1, P3b = W2.sandbox.__ONLINE_P3, P4b = W2.sandbox.__ONLINE_P4;
enterOnline(W2);
P1b.earn(20000000, 'test fund'); P1b.awardRP(16200, 'test');
r = X1b.buy('apt-28-30'); ok(r.ok, 'w2: bought apt-28-30');
r = X1b.setSpawnPref('apartment'); ok(r.ok && X1b.state().spawnPref === 'apartment', 'w2: spawn pref = apartment');
r = P4b.tradeIn('apt-28-30');
ok(r.ok, 'w2: traded the only apartment');
ok(X1b.state().spawnPref === 'return', 'w2: spawn preference fell back to return-spawn');
ok(!W2.sandbox.__ONL_APT_SPAWN(W2.SAVE.online), 'w2: apartment spawn no longer resolves');

r = X1b.buy('apt-sec-mid'); ok(r.ok, 'w2: bought apt-sec-mid');
W2.P.x = 300; W2.P.z = 112;
const vc1 = W2.fakeCar('w2-1', 300, 112); W2.setInCar(vc1.name); P3b.storeCurrent('apt-sec-mid');
const vc2 = W2.fakeCar('w2-2', 300, 112); W2.setInCar(vc2.name); P3b.storeCurrent('apt-sec-mid');
W2.setInCar(null);
ok(P3b.storedList('apt-sec-mid').length === 2, 'w2: 2 cars stored at apt-sec-mid');
const vehCount0 = P3b.state().vehicles.length;
r = P4b.tradeIn('apt-sec-mid');
ok(r.ok && r.delivered === 2, 'w2: straight trade-in delivered both stored cars out front');
ok(P3b.state().vehicles.length === vehCount0, 'w2: no vehicle record was deleted');
const recs = P3b.state().vehicles.filter(v => v.cuid === vc1.__cuid || v.cuid === vc2.__cuid);
ok(recs.length === 2 && recs.every(v => v.state === 'out' && v.home === null), 'w2: records kept, state out, home cleared');
ok(Math.abs(vc1.x - 303.5) < 0.01 && Math.abs(vc1.z - 114.5) < 0.01 && vc1.x < 900, 'w2: world car placed at the traded property apron');

r = X1b.buy('gar-22-24'); ok(r.ok, 'w2: bought gar-22-24');
W2.P.x = 62; W2.P.z = 25.6;
const vc3 = W2.fakeCar('w2-3', 62, 25.6); W2.setInCar(vc3.name); P3b.storeCurrent('gar-22-24'); W2.setInCar(null);
bank0 = bank(W2);
r = P4b.tradeIn('gar-22-24', 'house-dogwood');
ok(r.ok && r.toward === 'house-dogwood' && r.moved === 1, 'w2: trade-toward moved the stored car to the new property');
ok(bank(W2) === bank0 + 17500 - 220000, 'w2: credit applied in the same transaction (bank delta = credit - price)');
const rec3 = P3b.state().vehicles.find(v => v.cuid === vc3.__cuid);
ok(rec3 && rec3.home === 'house-dogwood' && rec3.state === 'stored', 'w2: car still stored, homed at the new property');
ok(!W2.SAVE.online.x1.properties.find(p => p.id === 'gar-22-24') && !!W2.SAVE.online.x1.properties.find(p => p.id === 'house-dogwood'), 'w2: deed swapped');

/* ================= WORLD 3: slot-cap trade-toward + Smoke Shop loop ================= */
console.log('== world 3: slot cap, KING TUSK loop ==');
const W3 = freshWorld();
const X1c = W3.sandbox.__ONLINE_X1, P1c = W3.sandbox.__ONLINE_P1, P3c = W3.sandbox.__ONLINE_P3, P4c = W3.sandbox.__ONLINE_P4;
enterOnline(W3);
P1c.earn(50000000, 'test fund'); P1c.awardRP(16200, 'test');
['apt-28-30', 'gar-22-24', 'apt-sec-mid', 'house-dogwood', 'gar-windsor-10', 'apt-tysons-prem', 'house-vienna-maple', 'house-vienna-lux']
  .forEach(id => { const rr = X1c.buy(id); ok(rr.ok, 'w3: bought ' + id); });
ok(W3.SAVE.online.x1.properties.length === 8, 'w3: 8 properties (cap)');
r = X1c.buy('biz-kingtusk');
ok(!r.ok && r.why === 'slots', 'w3: 9th purchase refused by the slot cap');
r = P4c.tradeIn('gar-22-24', 'biz-kingtusk');
ok(r.ok && W3.SAVE.online.x1.properties.length === 8, 'w3: trade-toward at the cap frees the slot and lands the flagship');
let biz = P4c.state().biz;
ok(!!biz && biz.owned === true && biz.cap === 100 && biz.stockTotal === 0, 'w3: business state born with the deed, cap 100 at As-Bought');

r = P4c.biz.buyStock('papers', 200);
ok(!r.ok && r.why === 'capacity', 'w3: stocking past capacity refused');
bank0 = bank(W3);
r = P4c.biz.buyStock('papers', 50);
ok(r.ok && r.cost === 300 && bank(W3) === bank0 - 300, 'w3: 50 papers stocked for $300 from bank');
ok(P4c.state().biz.ledger.stockCost === 300, 'w3: stock cost recorded in the business ledger');

/* passive settlement: exactly one hour, tier 1, no staff */
let now = Date.now();
W3.SAVE.online.p4.biz.lastSettle = now - 3600000;
const rp0 = P1c.state().rp;
r = P4c.biz.settle(now);
ok(r.ok && r.settled === 26 && r.revenue === 494, 'w3: 1h settlement sells 26 units for $494 (26/hr, papers $19)');
biz = P4c.state().biz;
ok(biz.balance === 494 && biz.stock.papers === 24, 'w3: till holds $494, shelf down to 24');
ok(P1c.state().rp === rp0, 'w3: passive income awards no RP');

/* offline accumulation capped at 4 hours */
r = P4c.biz.buyStock('papers', 76);
ok(r.ok && P4c.state().biz.stockTotal === 100, 'w3: shelf refilled to 100');
now = Date.now();
W3.SAVE.online.p4.biz.lastSettle = now - 10 * 3600000;
r = P4c.biz.settle(now);
ok(r.ok && r.hours === 4 && r.settled === 100 && r.revenue === 1900, 'w3: 10h away settles as 4h (cap), sells the whole shelf');
ok(P4c.state().biz.balance === 494 + 1900, 'w3: till accumulates across settlements');

/* staff gated by development tier */
r = P4c.biz.hireStaff();
ok(r.ok && r.staff === 1 && r.cost === 12000, 'w3: counter help hired for $12,000');
r = P4c.biz.hireStaff();
ok(!r.ok && r.why === 'dev-tier', 'w3: second staff tier refused at As-Bought');
r = P4c.develop('biz-kingtusk');
ok(r.ok && r.tier === 2 && r.cost === 100000, 'w3: flagship Renovated for $100,000 (V3 business curve)');
ok(P4c.state().biz.cap === 200, 'w3: stock capacity 200 at Renovated');
r = P4c.biz.hireStaff();
ok(r.ok && r.staff === 2 && r.cost === 38000, 'w3: crew hired after Renovated');

/* sale run: active delivery leg */
r = P4c.biz.buyStock('vapes', 30);
ok(r.ok && r.cost === 1050, 'w3: 30 vapes stocked for $1,050');
W3.P.x = -20; W3.P.z = 116; /* OWNER-VERDICT FIX item 9 (2026-12-21): KING TUSK relocated to Security Blvd — the sale run starts at the business's NEW deed anchor (-20,116) */
r = P4c.biz.startSaleRun();
ok(r.ok && r.units === 30, 'w3: sale run loaded with the whole shelf (30 units)');
const rp1 = P1c.state().rp; bank0 = bank(W3);
r = P4c.biz.deliverSaleRun();
ok(r.ok && r.units === 30 && r.proceeds === 3563, 'w3: delivery sells 30 vapes at 1.25x = $3,563 into the till');
ok(bank(W3) === bank0 + 1500, 'w3: $1,500 delivery fee paid to bank via __ONL_EARN');
ok(P1c.state().rp === rp1 + 250, 'w3: sale run awards exactly 250 RP via awardRP');
biz = P4c.state().biz;
ok(biz.balance === 494 + 1900 + 3563 && biz.stockTotal === 0, 'w3: till = passive + sale proceeds, shelf empty');

/* withdrawal: the only road from till to bank */
bank0 = bank(W3);
r = P4c.biz.withdraw();
ok(r.ok && r.moved === 5957 && bank(W3) === bank0 + 5957, 'w3: withdrawal moves the whole till to bank, exact');
ok(P4c.state().biz.balance === 0 && P4c.state().biz.ledger.withdrawn === 5957, 'w3: till empty, withdrawal on the ledger');
const bizRec = P3c.state().properties.find(p => p.id === 'biz-kingtusk');
ok(bizRec && bizRec.readiness.breakInEligible === false, 'w3: breakInEligible still hard false after the full loop');

/* ================= WORLD 4: save round-trip ================= */
console.log('== world 4: save round-trip ==');
const snapshot = JSON.parse(JSON.stringify(W3.SAVE));
const W4 = freshWorld();
Object.keys(W4.SAVE).forEach(k => delete W4.SAVE[k]);
Object.assign(W4.SAVE, snapshot);
const P4d = W4.sandbox.__ONLINE_P4;
const st4 = P4d.state();
ok(st4 && st4.properties.length === 8, 'round-trip: 8 properties survive');
const bizRec4 = st4.properties.find(p => p.id === 'biz-kingtusk');
ok(bizRec4 && bizRec4.devTier === 2, 'round-trip: flagship development tier persists');
ok(bizRec4 && bizRec4.appraisal === 1200000 + 80000, 'round-trip: appraisal includes 80% of the $100,000 development');
ok(st4.biz && st4.biz.staff === 2 && st4.biz.balance === 0 && st4.biz.ledger.withdrawn === 5957, 'round-trip: business staff/till/ledger persist');
ok(st4.sale === null && st4.trades === 1, 'round-trip: no phantom sale run, trade count persists');
ok(W4.SAVE.cash === snapshot.cash, 'round-trip: live purse carried verbatim (story/Online never mixed by p4)');

console.log('\nRESULT: ' + PASS + ' passed, ' + FAIL + ' failed');
process.exit(FAIL ? 1 : 0);
