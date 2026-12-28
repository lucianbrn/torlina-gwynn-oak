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
const W = freshWorld();
const ON = W.sandbox.__ONLINE, X1 = W.sandbox.__ONLINE_X1, P1 = W.sandbox.__ONLINE_P1, P2 = W.sandbox.__ONLINE_P2;
ok(!!P2, 'onlinep2 API present');
ok(!!W.el('onlp2Prompt'), 'chain prompt element injected');
const mlist = ON.missions();
ok(mlist.length === 6 && mlist.some(m => m.id === 'm4'), '__ONLINE.missions() lists Gas Run + 5 chain missions');
enterOnline(W);
ok(ON.state().active === true, 'Online active after entry');
ok(W.SAVE.cash === 777 && (W.SAVE.online.cash | 0) === 0, 'sealed purses: story untouched (777), Online purse starts at $0 - GTA Legacy creator, no archetype stake');
W.tick(450);
let st2 = P2.state();
ok(st2 && st2.next === 'meet' && !st2.complete, 'chain starts at the First Meeting');
ok(P2.start('m2') === false, 'out-of-order start refused (M2 before the meet)');
ok(P2.jobsOk() === false, 'courier chain-gate closed for a fresh account');

/* Gas Run done (x1-suite precedent: flag set directly) */
W.SAVE.online.missions.gasrun.done = true;
W.tick(450); W.tick(500); W.tick(450);
ok(X1.courier.unlocked() === false, 'courier stays locked after Gas Run until M4 (chain gate live)');
const rp0 = W.SAVE.online.rp | 0, bank0 = W.SAVE.online.bank | 0;

/* --- the meet beat at Unc's stoop --- */
W.P.x = -19.95; W.P.z = 31.01;
W.tick(450);
ok(W.el('onlp2Prompt').style.display === 'block', 'meet prompt shows at the stoop');
W.key('KeyE');
W.tick(450); W.tick(500); W.tick(450);
st2 = P2.state();
ok(st2.met && st2.done.meet, 'meet beat completed');
ok((W.SAVE.online.rp | 0) === rp0 + 100, 'meet pays exactly 100 RP through awardRP');
ok((W.SAVE.online.bank | 0) === bank0, 'meet pays no cash');

/* --- M2: combat tutorial --- */
W.P.x = W.cast[0].curX; W.P.z = W.cast[0].curZ; /* Josiah loiters around his stall — stand where he actually is */
W.tick(450);
ok(W.el('onlp2Prompt').style.display === 'block', 'M2 offer prompt shows at Josiah');
W.key('KeyE');
st2 = P2.state();
ok(st2.cur === 'm2' && st2.stage === 1, 'M2 accepted');
ok(W.combat.loadout.indexOf('glock19') >= 0, 'starter Glock 19 granted through __COMBAT.give');
W.P.x = -38; W.P.z = 8;
W.tick(450);
st2 = P2.state();
ok(st2.stage === 2, 'M2 ambush triggers at the meet site');
ok(W.fire.armed.size === 3, 'exactly 3 hostiles armed');
let protectedArmed = false;
W.fire.armed.forEach((d, n) => { if (n.name === 'Josiah' || n.name === 'Unc' || n.name === 'Kam' || n.name === 'Denise') protectedArmed = true; });
ok(!protectedArmed, 'no protected cast member is a hostile');
W.fire.armed.forEach((d, n) => { n.__down = true; });
W.tick(450); W.tick(500); W.tick(450);
st2 = P2.state();
ok(st2.done.m2 && st2.unlocks.combat, 'M2 complete, combat unlock set');
ok((W.SAVE.online.bank | 0) === bank0 + 1500, 'M2 pays exactly $1,500 to the bank');
ok((W.SAVE.online.rp | 0) === rp0 + 100 + 300, 'M2 pays exactly 300 RP');
ok(W.fire.armed.size === 0, 'hostiles disarmed on completion');
ok(P2.start('m2') === false, 'M2 replay refused (one-time onboarding)');

/* --- M3: phone tutorial --- */
W.tick(450);
st2 = P2.state();
ok(st2.cur === 'm3' && st2.stage === 0, 'M3 auto-starts after M2');
W.phone._open = true;
W.tick(450);
ok(W.SAVE.phone.msgs.length === 2 && W.SAVE.phone.msgs[0].from === 'Josiah', 'Josiah texts land in the real SAVE.phone store');
ok((W.SAVE.phone.unread.MESSAGES | 0) === 2, 'MESSAGES unread badge set');
W.phone._cur = 'MESSAGES'; W.tick(450);
ok(P2.state().stage === 2, 'M3 advances on reading Messages');
W.phone._cur = 'CONTACTS'; W.tick(450);
ok(P2.state().stage === 3, 'M3 advances on opening Contacts');
W.phone._open = false; W.phone._cur = null;
W.tick(450); W.tick(500); W.tick(450);
st2 = P2.state();
ok(st2.done.m3 && st2.unlocks.phone, 'M3 complete when the phone goes away');
ok((W.SAVE.online.bank | 0) === bank0 + 2000, 'M3 pays exactly $500 to the bank');
ok((W.SAVE.online.rp | 0) === rp0 + 100 + 300 + 150, 'M3 pays exactly 150 RP');

/* --- M4: jobs + invite --- */
W.tick(450);
st2 = P2.state();
ok(st2.cur === 'm4' && st2.stage === 0, 'M4 auto-starts after M3');
ok(W.SAVE.phone.msgs.length === 3, 'job offer arrives by text (M3 unlock flag read)');
W.P.x = -38; W.P.z = -700; W.tick(450); /* REGION WAVE: Precinct 2, Windsor Mill Rd */
ok(P2.state().stage === 1, 'M4 package picked up at the precinct');
W.P.x = -1419.6; W.P.z = -96.4; W.tick(450);
st2 = P2.state();
ok(st2.stage === 2 && st2.m4paid && !st2.done.m4, 'M4 delivered: paid, mission waits on the invite');
ok((W.SAVE.online.bank | 0) === bank0 + 4000, 'M4 pays exactly $2,000 at delivery');
const inv = P2.issueInvite();
ok(inv.ok && /^DMV-[A-Z0-9]{6}$/.test(inv.code), 'invite issued with a DMV- code');
W.tick(450); W.tick(500); W.tick(450);
st2 = P2.state();
ok(st2.done.m4 && st2.unlocks.jobs, 'M4 completes on the ISSUED invite');
ok((W.SAVE.online.bank | 0) === bank0 + 4000, 'no double pay at invite completion');
ok((W.SAVE.online.rp | 0) === rp0 + 100 + 300 + 150 + 300, 'M4 pays exactly 300 RP');
ok(P2.jobsOk() === true, 'courier chain-gate opens after M4');
ok(X1.courier.unlocked() === true, 'courier unlocked end-to-end (gas run + rank + chain)');
ok(!!W.phone.apps.ONLINE, 'GTA DMV ONLINE phone app registered');

/* --- M5: starter property + car --- */
W.P.x = W.cast[0].curX; W.P.z = W.cast[0].curZ; W.tick(450);
ok(W.el('onlp2Prompt').style.display === 'block', 'M5 offer prompt shows at Josiah');
W.key('KeyE');
st2 = P2.state();
ok(st2.cur === 'm5' && st2.stage === 1, 'M5 accepted');
const apt = W.SAVE.online.x1.properties.find(p => p.id === 'apt-28-30');
ok(!!apt && apt.price === 0 && apt.granted === true, 'apartment GRANTED as a real property record (price 0)');
ok(X1.state().slotsUsed === 1, 'grant consumes exactly 1 of 8 slots');
W.P.x = 16.1; W.P.z = 31.0; W.tick(450);
st2 = P2.state();
ok(st2.stage === 2 && st2.starterCar.cuid === 'car-77', 'starter car designated at the garage (never Josiah\u2019s car)');
W.setInCar('Blista'); W.starter.x = 110; W.starter.z = 80; W.P.x = 110; W.P.z = 80;
W.tick(450);
ok(P2.state().stage === 3, 'M5 advances when the starter car is taken out');
W.setInCar(null); W.starter.x = 62; W.starter.z = 25.6; W.P.x = 62; W.P.z = 25.6;
W.tick(450); W.tick(500); W.tick(450);
st2 = P2.state();
ok(st2.done.m5 && st2.starterCar.stored, 'M5 complete, starter car stored');
ok((W.SAVE.online.bank | 0) === bank0 + 4500, 'M5 pays exactly $500 to the bank');
ok((W.SAVE.online.rp | 0) === rp0 + 100 + 300 + 150 + 300 + 200, 'M5 pays exactly 200 RP');

/* --- M6: freeway intro --- */
W.tick(450);
st2 = P2.state();
ok(st2.cur === 'm6' && st2.stage === 0, 'M6 auto-starts after M5');
W.setInCar('Blista'); W.tick(450);
ok(P2.state().stage === 1, 'M6 advances on entering a car');
W.P.x = 110; W.P.z = 186; W.tick(450);
ok(P2.state().stage === 2, 'M6 causeway entrance checkpoint (from __J3.chains)');
W.P.x = -270; W.P.z = 700; W.tick(450);
ok(P2.state().stage === 3, 'M6 far ring checkpoint');
W.P.x = 15.5; W.P.z = 18.5; W.tick(450); W.tick(500); W.tick(450);
st2 = P2.state();
ok(st2.done.m6 && st2.complete && st2.unlocks.freeroam, 'chain COMPLETE, free-roam unlocked');
ok((W.SAVE.online.bank | 0) === bank0 + 6000, 'chain cash total exact: $6,000 to the bank');
ok((W.SAVE.online.rp | 0) === rp0 + 1350, 'chain RP total exact: 1,350 RP');
ok(st2.next === null, 'nothing left to offer');
ok(ON.state().chain && ON.state().chain.complete === true, '__ONLINE.state() carries the chain summary');

/* radar wrap smoke */
let radarThrew = false;
try { W.sandbox.__GTJ_RADAR({ canvas: { id: 'minimap' }, save() {}, restore() {}, beginPath() {}, arc() {}, fill() {}, stroke() {} }, 0, 0, 0, 100, 1); } catch (e) { radarThrew = true; }
ok(!radarThrew, 'chained radar draw does not throw');

/* --- save round-trip (world 1 state) --- */
const rt = JSON.parse(JSON.stringify(W.SAVE));
ok(rt.online.chain.done.m6 === true && rt.online.chain.invite && /^DMV-/.test(rt.online.chain.invite.code), 'round-trip: chain + invite persist');
ok(rt.online.chain.starterCar.cuid === 'car-77', 'round-trip: starter car record persists');
ok(rt.online.bank === bank0 + 6000, 'round-trip: bank persists');

/* --- exit: story purse untouched --- */
ON.exit(); W.tick(400);
ok(W.SAVE.cash === 777, 'story purse restored untouched ($777 in, $777 out)');

/* ================= WORLD 2: veteran migration ================= */
console.log('== veteran account: migration ==');
const V = freshWorld();
const VON = V.sandbox.__ONLINE, VP2 = V.sandbox.__ONLINE_P2;
enterOnline(V);
V.tick(400);
V.SAVE.online.missions.gasrun.done = true;
V.tick(500); /* x1 defaults exist now; p2 (450ms) has not run yet */
V.SAVE.online.x1.jobs.firstrun.completions = 2;
const vrp0 = V.SAVE.online.rp | 0, vbank0 = V.SAVE.online.bank | 0;
V.tick(450); V.tick(500); V.tick(450); V.tick(500); /* settle: p2 migration + p1's own differ both land */
const vst = VP2.state();
ok(vst.migrated === true && vst.complete === true, 'veteran migrated: whole chain marked done');
/* exact total: chain migration 1,350 + Phase 1 differ paying the veteran's
   own back-catalogue (Gas Run first completion 400 + 2 courier legs x 300) */
ok((V.SAVE.online.rp | 0) === vrp0 + 1350 + 600, 'migration grants the chain RP total once (1,350; +600 from Phase 1\u2019s own differ)');
ok((V.SAVE.online.bank | 0) === vbank0, 'migration grants no cash');
ok(V.SAVE.online.x1.properties.length === 0, 'migration grants no property');
ok(VP2.jobsOk() === true, 'veteran keeps courier access');
const vrpSettled = V.SAVE.online.rp | 0;
V.tick(450); V.tick(500);
ok((V.SAVE.online.rp | 0) === vrpSettled, 'migration RP does not double-grant');

/* ================= WORLD 3: mid-onboarding account is NOT migrated ================= */
console.log('== gas-run-only account: no migration ==');
const M = freshWorld();
const MON = M.sandbox.__ONLINE, MP2 = M.sandbox.__ONLINE_P2;
enterOnline(M);
M.SAVE.online.missions.gasrun.done = true;
M.tick(450); M.tick(500);
const mst = MP2.state();
ok(mst.migrated === false && mst.next === 'meet', 'gas-run-only account gets the chain normally');

console.log('\nRESULT: ' + PASS + ' passed, ' + FAIL + ' failed');
process.exit(FAIL ? 1 : 0);
