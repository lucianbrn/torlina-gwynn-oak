/* Node logic tests for the GTA DMV ONLINE PHASE 6 block (vehicle shops + solo arena).
   Loads the byte-exact onlinejs + onlinex1 + onlinep1 + onlinep2 + onlinep3 +
   onlinep4 + onlinep5 + onlinep6 blocks from the built index.html, in browser
   order, against the sanctioned window surface — PLUS three prelude stubs that
   stand in for main-script globals onlinep6 wraps (handlingFor, wnCarDesc,
   wnPresentation) and the REAL Job 09 WN_CORE extract (wnCheckClears et al.),
   so the respray counter-action is tested against the shipped clearing poll
   itself, not a copy. Exercises: repairs (basic/full/insurance, exact prices),
   respray + descriptor clearing through wnCheckClears (seen vs unseen),
   wanted-descriptor key migration, mod purchases (gates/needs/funds/maxed),
   spec effects through the wrapped handlingFor (online-only), mods persisting
   on the Phase 3 record through store/retrieve, shop panel open/close,
   time trial (gold / tostart / out-of-bounds void), takedown (disable, win,
   timeout partial, rival cleanup), the diminishing ladder + window reset,
   save round-trip, story purse sentinel. */
const fs = require('fs');
const vm = require('vm');
const html = fs.readFileSync(__dirname + '/../../index.html', 'utf8');
function extract(id) {
  const a = html.indexOf('<script id="' + id + '">');
  if (a < 0) throw new Error('block not found: ' + id);
  const b = html.indexOf('</script>', a);
  return html.slice(html.indexOf('>', a) + 1, b);
}
function extractBetween(startMark, endMark) {
  const a = html.indexOf(startMark);
  const b = html.indexOf(endMark, a);
  if (a < 0 || b < 0) throw new Error('markers not found');
  return html.slice(a + startMark.length, b);
}
const onlSrc = extract('onlinejs');
const x1Src = extract('onlinex1');
const p1Src = extract('onlinep1');
const p2Src = extract('onlinep2');
const p3Src = extract('onlinep3');
const p4Src = extract('onlinep4');
const p5Src = extract('onlinep5');
const p6Src = extract('onlinep6');
const wnCoreSrc = extractBetween('/*__WN_CORE_START__*/', '/*__WN_CORE_END__*/');

let PASS = 0, FAIL = 0;
function ok(cond, name) { if (cond) { PASS++; console.log('  ok -', name); } else { FAIL++; console.log('  FAIL -', name); } }
function approx(a, b, eps) { return Math.abs(a - b) <= (eps || 0.001); }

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
let els, keyHandlers, intervals, timeouts, T, DT;
function freshWorld() {
  els = new Map(); keyHandlers = []; intervals = []; timeouts = []; T = 100000; DT = 1766000000000;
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
  function paintOf(hex) { return { color: { _hex: hex, getHex() { return this._hex; }, setHex(h) { this._hex = h; } }, roughness: 0.3, metalness: 0.6, needsUpdate: false }; }
  function wheel() { return { scale: { x: 1, y: 1, z: 1, set(a, b, c) { this.x = a; this.y = b; this.z = c; } } }; }
  function car(name, x, z, cuid) { return { name, type: 'sedan', x, z, ang: 0, speed: 0, engine: false, damage: 0, fuel: 70,
    __cuid: cuid || null, __fleetColor: null, paint: paintOf(0x2e3136), wheels: [wheel(), wheel(), wheel(), wheel()],
    glassMat: { color: { _hex: 0x9db3bd, getHex() { return this._hex; }, setHex(h) { this._hex = h; } }, opacity: 0.45, needsUpdate: false },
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
  const rndCtl = { queue: [], fallback: 0.5 };
  const MathShim = Object.create(Math);
  MathShim.random = () => rndCtl.queue.length ? rndCtl.queue.shift() : rndCtl.fallback;
  const RealDate = Date;
  function DateShim() { return new RealDate(DT); }
  DateShim.now = () => DT; DateShim.UTC = RealDate.UTC; DateShim.parse = RealDate.parse;
  const wanted = { stars: 0, bustT: 0, knowledge: 'clean',
    state() { return { stars: this.stars, bustT: this.bustT, knowledge: this.knowledge, profile: null, completeness: 0, match: 0, searchArea: null, pursuers: [], callsActive: 0, losT: 0 }; },
    crime() {}, clear() { this.stars = 0; this.knowledge = 'clean'; } };
  const RING = [[110, 700], [0, 700], [-110, 700], [-270, 700], [-270, 760], [-270, 820], [-110, 820], [0, 820], [110, 820], [110, 760]];
  const sandbox = {
    console, JSON, Math: MathShim, Date: DateShim, Object, Array, String, Number, Boolean, RegExp, Error,
    performance: { now: () => T },
    navigator: { getGamepads: () => [] },
    setInterval: (fn, ms) => { intervals.push({ fn, ms }); return intervals.length; },
    clearInterval: () => {},
    setTimeout: (fn, ms) => { timeouts.push({ fn, ms }); return timeouts.length; },
    clearTimeout: () => {},
    requestAnimationFrame: () => 0,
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
  sandbox.__J3 = { heightAt: () => 0, clamp: (x, z) => [x, z], chains: {
    causeway: [[110, 186], [110, 300], [110, 500], [110, 700]], ring: RING } };
  sandbox.__GTJ_RADAR = () => {};
  sandbox.__UNC_STOOP = { x: -19.95, z: 31.01, face: 0, loiter: { x: -18.3, z: 34.6 } };
  sandbox.__PHONE = phone;
  sandbox.__COMBAT = combat;
  sandbox.__NPCFIRE = fire;
  sandbox.__WANTED = wanted;
  /* --- preludes standing in for main-script globals onlinep6 wraps --- */
  sandbox.__hfCalls = [];
  sandbox.handlingFor = function (c) { sandbox.__hfCalls.push(c && c.__cuid);
    return { topMS: 30, a0: 8, muLat: 1.0, muLong: 1.0, brakeDecel: 10, roll: 0.5, steerRate: 5, launch: 0.5, id: 'stub' }; };
  sandbox.__pres = { fitSig: 'fit-a', fitHat: 'cap', unseen: true };
  sandbox.curCar = null;
  sandbox.wnCarDesc = function (c) { if (!c) return null;
    return { key: (c.__cuid || c.name || '?'), name: c.name || 'car', color: (c.__fleetColor != null ? c.__fleetColor : (c.color != null ? c.color : 0)) }; };
  sandbox.wnPresentation = function () { var cc = sandbox.curCar;
    return { fitSig: sandbox.__pres.fitSig, fitHat: sandbox.__pres.fitHat, weaponVisibleDef: null,
      weaponCarriedDef: {}, weaponTrunkDef: {}, carKey: cc ? (cc.__cuid || cc.name) : null,
      unseenSwap: sandbox.__pres.unseen }; };
  let mkN = 0;
  sandbox.makeCar = function (type, name, color, x, z, ang) {
    const c = car(name, x, z, null); c.type = type; c.ang = ang || 0; c.paint = paintOf(color);
    sandbox.__TORLINA__.cars.push(c); return c; };
  vm.createContext(sandbox);
  vm.runInContext(wnCoreSrc, sandbox, { filename: 'wn-core' });
  vm.runInContext(onlSrc, sandbox, { filename: 'onlinejs' });
  vm.runInContext(x1Src, sandbox, { filename: 'onlinex1' });
  vm.runInContext(p1Src, sandbox, { filename: 'onlinep1' });
  vm.runInContext(p2Src, sandbox, { filename: 'onlinep2' });
  vm.runInContext(p3Src, sandbox, { filename: 'onlinep3' });
  vm.runInContext(p4Src, sandbox, { filename: 'onlinep4' });
  vm.runInContext(p5Src, sandbox, { filename: 'onlinep5' });
  vm.runInContext(p6Src, sandbox, { filename: 'onlinep6' });
  return { sandbox, SAVE, P, cast, homeCar, starter, phone, combat, fire, wanted, rndCtl,
    setStarted: v => { startedFlag = v; }, setInCar: v => { inCarName = v; },
    setT: v => { T = v; }, now: () => T, advance: ms => { T += ms; },
    setDT: v => { DT = v; }, nowDT: () => DT,
    tick: ms => intervals.filter(i => i.ms === ms).forEach(i => i.fn()),
    tickAll: () => intervals.slice().forEach(i => i.fn()),
    menuItem: (txt, onClick) => { const d = mkEl(''); d.textContent = txt; if (onClick) d._h.click = [onClick]; return d; },
    el: id => els.get(id) || null,
    fakeCar(n, x, z) { const c = car('Test Car ' + n, x, z, 'car-p6-' + n);
      sandbox.__TORLINA__.cars.push(c); return c; } };
}
function enterOnline(W) {
  W.el('saList').children = [W.menuItem('Resume', () => W.setStarted(true)), W.menuItem('New Game')];
  const ch = W.sandbox.__ONLINE.createCharacter({ outfit: 1 });
  W.sandbox.__ONLINE.open(); W.tick(400); W.tick(400);
  return ch;
}
function bank(W) { return W.SAVE.online.bank | 0; }
function rp(W) { return W.sandbox.__ONLINE_P1.state().rp | 0; }
function sitIn(W, c) { W.P.x = c.x; W.P.z = c.z; W.setInCar(c.name); }

/* ================= WORLD A: shops — repairs, respray/descriptor, mods, spec ================= */
console.log('== world A: Pay & Spray, respray counter-action, mod shop, spec path ==');
{
  const W = freshWorld();
  const ON = W.sandbox.__ONLINE, P1 = W.sandbox.__ONLINE_P1, P6 = W.sandbox.__ONLINE_P6;
  ok(!!P6, 'onlinep6 API present');
  ok(W.SAVE.cash === 777, 'story purse sentinel intact before entry (777)');
  enterOnline(W);
  ok(ON.state().active === true, 'Online active after entry');
  ON.skipIntro();
  P1.earn(1000000, 'test fund');
  const carA = W.fakeCar(1, 88, 12);          /* parked in the Pay & Spray bay */
  carA.__fleetColor = 0x111111; carA.paint.color.setHex(0x111111);
  sitIn(W, carA);

  /* descriptor baseline: the shipped snapshot formula, wrapped */
  W.sandbox.curCar = carA;
  const prof = W.sandbox.wnNewProfile();
  prof.vehicleDesc = W.sandbox.wnCarDesc(carA);
  ok(prof.vehicleDesc.key === 'car-p6-1:' + 0x111111, 'descriptor key carries the color suffix after the p6 wrap');
  let cleared = W.sandbox.wnCheckClears(prof, W.sandbox.wnPresentation());
  ok(cleared.length === 0 && !!prof.vehicleDesc, 'no clear while the paint still matches the file');

  /* repairs */
  carA.damage = 80;
  ok(P6.shops.fullQuote(carA) === 2010, 'full repair quote: 250 + 22x80 = $2,010 (V6 band)');
  let b0 = bank(W);
  let r = P6.shops.repair(true);
  ok(r.ok && r.price === 2010 && bank(W) === b0 - 2010, 'full repair charges exactly the quote, bank-first');
  ok(carA.damage === 0 && P6.shops.record('car-p6-1').damage === 0, 'full repair zeroes world car AND record');
  ok(P6.shops.record('car-p6-1') && P6.shops.record('car-p6-1').vid === 'vcar-p6-1', 'service auto-registered the car (Phase 3 record shape)');
  carA.damage = 40; b0 = bank(W);
  r = P6.shops.repair(false);
  ok(r.ok && r.price === 500 && carA.damage === 0 && bank(W) === b0 - 500, 'basic repair: $500 flat, 50 points (40 -> 0)');
  r = P6.shops.repair(false);
  ok(!r.ok && r.why === 'no-damage', 'repair refused at zero damage');

  /* respray: the counter-action, through the shipped poll */
  r = P6.shops.respray(0x9b1b22, 'gloss', true);
  ok(r.ok && r.price === 750, 'Pay & Spray respray: $750 flat');
  ok(carA.paint.color.getHex() === 0x9b1b22 && carA.__fleetColor === 0x9b1b22, 'respray repaints the world car');
  ok(P6.shops.record('car-p6-1').color === 0x9b1b22, 'respray persists to the vehicle record');
  cleared = W.sandbox.wnCheckClears(prof, W.sandbox.wnPresentation());
  ok(cleared.indexOf('vehicle') >= 0 && prof.vehicleDesc === null, 'RESPRAY BURNS THE VEHICLE LINE through shipped wnCheckClears (unseen)');
  /* ...but never while a pursuer has eyes on you */
  prof.vehicleDesc = { key: 'car-p6-1:' + 0x111111, name: 'Test Car 1', color: 0x111111 };
  W.sandbox.__pres.unseen = false;
  cleared = W.sandbox.wnCheckClears(prof, W.sandbox.wnPresentation());
  ok(cleared.length === 0 && !!prof.vehicleDesc, 'no clear while seen — the shipped unseen rule holds');
  W.sandbox.__pres.unseen = true;
  r = P6.shops.respray(0x1f3a66, 'metallic', true);
  ok(!r.ok && r.why === 'gloss-only', 'spray shop refuses premium finishes (Customs only)');

  /* wanted-descriptor migration for pre-Phase-6 saves */
  W.SAVE.wanted = { v: 1, profile: W.sandbox.wnNewProfile() };
  W.SAVE.wanted.profile.vehicleDesc = { key: 'car-old', name: 'Old Car', color: 12345 };
  P6.state();
  ok(W.SAVE.wanted.profile.vehicleDesc.key === 'car-old:12345', 'legacy descriptor key migrated from its stored color');
  W.SAVE.wanted = null;

  /* mod gates + needs + funds */
  r = P6.shops.buyMod('engine');
  ok(!r.ok && r.why === 'rank' && r.need === 10, 'engine tier 1 refused at Rank 1 (needs R10, V6 5.3)');
  P1.awardRP(3000, 'test'); /* Rank 10 */
  ok(P1.state().rank === 10, 'test account at Rank 10');
  r = P6.shops.buyMod('turbo');
  ok(!r.ok && r.why === 'needs', 'turbo refused before Engine tier 2');
  b0 = bank(W);
  r = P6.shops.buyMod('engine');
  ok(r.ok && r.price === 4000 && bank(W) === b0 - 4000, 'engine tier 1 fitted: $4,000');
  ok(P6.shops.record('car-p6-1').mods.engine === 1, 'mod persisted on the vehicle record');

  /* spec path: wrapped handlingFor applies the record's mods, online only */
  let spec = W.sandbox.handlingFor(carA);
  ok(approx(spec.a0, 8 * 1.06) && approx(spec.topMS, 30 * 1.03), 'handlingFor output carries engine tier 1 (a0 x1.06, top x1.03)');
  const carB = W.fakeCar(2, 90, 12); sitIn(W, carB);
  spec = W.sandbox.handlingFor(carB);
  ok(spec.a0 === 8 && spec.topMS === 30, 'a car with no record keeps the base spec');
  sitIn(W, carA);
  r = P6.shops.buyMod('wheels');
  ok(r.ok && r.price === 1500, 'wheels tier 1 fitted: $1,500 (R5 gate passed at R10)');
  spec = W.sandbox.handlingFor(carA);
  ok(approx(spec.muLat, 1.0 * 1.025) && approx(spec.muLong, 1.0 * 1.02), 'wheels tier 1 adds grip through the same spec path');
  ok(carA.wheels[0].scale.x > 1.03, 'wheel visual scale applied to the world car');
  r = P6.shops.buyMod('tint');
  ok(r.ok && carA.glassMat.opacity === 0.55, 'tint tier 1 darkens the glass material');

  /* insurance halves repairs */
  r = P6.shops.buyMod('insurance');
  ok(r.ok && r.price === 4000 && P6.shops.record('car-p6-1').insurance === true, 'insurance fitted: $4,000, record flag set');
  r = P6.shops.buyMod('insurance');
  ok(!r.ok && r.why === 'owned', 'insurance is one-off per car');
  carA.damage = 80; b0 = bank(W);
  r = P6.shops.repair(true);
  ok(r.ok && r.price === 1005 && bank(W) === b0 - 1005, 'insured full repair: $2,010 -> $1,005');

  /* maxed tier */
  P1.awardRP(25000, 'test'); /* Rank 30+ */
  P6.shops.buyMod('tint'); P6.shops.buyMod('tint');
  r = P6.shops.buyMod('tint');
  ok(!r.ok && r.why === 'maxed', 'tint refuses past tier 3');

  /* shop panel opens in the bay, closes on leaving */
  carA.x = 88; carA.z = 12; carA.speed = 0; sitIn(W, carA);
  W.tick(500); W.tick(500);
  ok(P6.state().panel === 'spray', 'panel opens in the Pay & Spray bay');
  ok(W.el('onlp6Panel') && W.el('onlp6Panel').style.display === 'block', 'panel DOM visible in the bay');
  carA.x = 30; carA.z = 30; W.P.x = 30; W.P.z = 30;
  W.tick(500); W.tick(500);
  ok(P6.state().panel === null, 'panel closes after driving out');

  ON.exit();
  spec = W.sandbox.handlingFor(carA);
  ok(spec.a0 === 8 && spec.topMS === 30, 'story mode: modded car falls back to the base spec (unaffected)');
  ok(W.SAVE.cash === 777, 'story purse sentinel intact after exit (777)');
}

/* ================= WORLD B: mods persist through store / retrieve ================= */
console.log('== world B: record persistence across Phase 3 store/retrieve ==');
{
  const W = freshWorld();
  const ON = W.sandbox.__ONLINE, P1 = W.sandbox.__ONLINE_P1, P3 = W.sandbox.__ONLINE_P3,
        X1 = W.sandbox.__ONLINE_X1, P6 = W.sandbox.__ONLINE_P6;
  enterOnline(W); ON.skipIntro();
  P1.earn(1000000, 'test fund');
  P1.awardRP(3000, 'test'); /* Rank 10: garage gate R3 + engine gate R10 */
  let r = X1.buy('gar-22-24');
  ok(r.ok, 'bought Torlina Court Garages');
  const carB = W.fakeCar(7, 62, 25.6);
  sitIn(W, carB);
  r = P6.shops.buyMod('engine');
  ok(r.ok && P6.shops.record('car-p6-7').mods.engine === 1, 'engine mod on the record before storage');
  r = P3.storeCar('gar-22-24', carB);
  ok(r.ok, 'car stored at the garages');
  let rec = P6.shops.record('car-p6-7');
  ok(rec.state === 'stored' && rec.mods.engine === 1, 'mods survive the store (record carries them)');
  const rt = JSON.parse(JSON.stringify(W.SAVE.online.p3.vehicles));
  ok(rt.find(v => v.cuid === 'car-p6-7').mods.engine === 1, 'mods survive a JSON save round-trip');
  r = P3.retrieve(rec.vid);
  ok(r.ok, 'car retrieved to the apron');
  rec = P6.shops.record('car-p6-7');
  ok(rec.state === 'out' && rec.mods.engine === 1, 'mods intact after retrieve');
  sitIn(W, carB);
  const spec = W.sandbox.handlingFor(carB);
  ok(approx(spec.a0, 8 * 1.06), 'spec path still applies the mods after the round-trip');
  ON.exit();
  ok(W.SAVE.cash === 777, 'story purse sentinel intact (777)');
}

/* ================= WORLD C: time trial + diminishing ladder ================= */
console.log('== world C: Causeway Sprint gold, start gate, out-of-bounds void, diminishing ==');
{
  const W = freshWorld();
  const ON = W.sandbox.__ONLINE, P1 = W.sandbox.__ONLINE_P1, P6 = W.sandbox.__ONLINE_P6;
  enterOnline(W); ON.skipIntro();
  P1.earn(100000, 'test fund');
  const carC = W.fakeCar(3, 110, 186);
  sitIn(W, carC);
  ok(P6.arena.inArena(110, 186) === true, 'causeway entrance is inside the arena corridor');
  ok(P6.arena.inArena(0, 0) === false, 'the Oak court is a safe area (off-corridor)');
  const trials = P6.arena.trials();
  ok(trials.some(t => t.id === 'sprint') && trials.some(t => t.id === 'ring'), 'both trials derive from the live chains');
  let r = P6.arena.startTT('sprint');
  ok(r.ok && r.state === 'run', 'trial starts on the gate when already there');
  const b0 = bank(W), rp0 = rp(W);
  W.advance(20000); /* 20.0 s against a ~21.4 s gold pace */
  carC.x = 110; carC.z = 700; W.P.x = 110; W.P.z = 700;
  P6.arena.step(0.016);
  const st = P6.state();
  ok(st.arena.mode === null, 'trial finished at the last checkpoint');
  ok(bank(W) === b0 + 6000, 'gold payout exact: $1,500 part + $4,500 gold = $6,000 (under the $8K cap)');
  ok(rp(W) === rp0 + 450, 'gold RP exact: 300 + 150');
  ok(Math.abs(st.arena.record.ttBest.sprint - 20) < 0.11, 'best time persisted (20.0s)');
  ok(st.arena.record.ttRuns === 1, 'trial run counted');

  /* tostart: begin mid-causeway, clock waits for the gate */
  carC.x = 110; carC.z = 400; W.P.x = 110; W.P.z = 400;
  r = P6.arena.startTT('sprint');
  ok(r.ok && r.state === 'tostart', 'starting away from the gate arms tostart');
  W.advance(60000);
  P6.arena.step(0.016);
  ok(P6.state().arena.mode === 'tt' && P6.state().arena.elapsed === 0, 'clock does not run before the gate');
  carC.x = 110; carC.z = 186; W.P.x = 110; W.P.z = 186;
  P6.arena.step(0.016);
  ok(P6.state().arena.state === 'run', 'crossing the gate starts the clock');

  /* out-of-bounds: 10 continuous seconds off-corridor voids */
  const b1 = bank(W);
  carC.x = 0; carC.z = 0; W.P.x = 0; W.P.z = 0;
  P6.arena.step(5); P6.arena.step(5);
  ok(P6.state().arena.mode === null && bank(W) === b1, 'leaving the arena 10s voids the event, no payout');

  /* diminishing ladder (V6 6.2) + window reset */
  W.SAVE.online.p6.dim.n = 0; ok(P6.arena.dimMult() === 1, 'dim: reps 1-2 pay 100%');
  W.SAVE.online.p6.dim.n = 2; ok(P6.arena.dimMult() === 0.8, 'dim: reps 3-4 pay 80%');
  W.SAVE.online.p6.dim.n = 4; ok(P6.arena.dimMult() === 0.6, 'dim: reps 5-6 pay 60%');
  W.SAVE.online.p6.dim.n = 6; ok(P6.arena.dimMult() === 0.4, 'dim: reps 7+ pay 40%');
  W.SAVE.online.p6.dim.t0 = W.nowDT() - 31 * 60 * 1000;
  ok(P6.arena.dimMult() === 1 && W.SAVE.online.p6.dim.n === 0, 'dim: window resets after 30 minutes');
  ON.exit();
  ok(W.SAVE.cash === 777, 'story purse sentinel intact (777)');
}

/* ================= WORLD D: freeway takedown ================= */
console.log('== world D: takedown win (exact pay/RP, cleanup) + timeout partial ==');
{
  const W = freshWorld();
  const ON = W.sandbox.__ONLINE, P1 = W.sandbox.__ONLINE_P1, P6 = W.sandbox.__ONLINE_P6;
  enterOnline(W); ON.skipIntro();
  P1.earn(100000, 'test fund');
  const carD = W.fakeCar(4, 110, 700);
  sitIn(W, carD);
  const carsBefore = W.sandbox.__TORLINA__.cars.length;
  let r = P6.arena.startTD();
  ok(r.ok && r.rivals === 3, 'takedown spawns 3 rivals');
  ok(W.sandbox.__TORLINA__.cars.length === carsBefore + 3, 'rivals are real entries in cars[]');
  let st = P6.state();
  ok(st.arena.rivals.every(rv => !rv.disabled), 'rivals start enabled');
  const b0 = bank(W), rp0 = rp(W);
  const rivalCars = W.sandbox.__TORLINA__.cars.filter(c => (c.__cuid || '').indexOf('p6rival') === 0);
  rivalCars.forEach(c => { c.damage = 95; });
  P6.arena.step(0.016);
  st = P6.state();
  ok(st.arena.mode === null, 'event ends when the last rival falls');
  ok(bank(W) === b0 + 7000, 'clean sweep payout exact: $1,500 + 3x$1,500 + $1,000 = $7,000 (under the $8K cap)');
  ok(rp(W) === rp0 + 650, 'sweep RP exact: 3x150 + 200');
  ok(st.arena.record.tdWins === 1 && st.arena.record.tdDown === 3, 'takedown record persisted');
  ok(W.sandbox.__TORLINA__.cars.length === carsBefore, 'rivals removed from cars[] on cleanup');

  /* timeout: one disable out of three pays participation + that disable only */
  r = P6.arena.startTD();
  ok(r.ok, 'second takedown starts');
  const rival2 = W.sandbox.__TORLINA__.cars.filter(c => (c.__cuid || '').indexOf('p6rival') === 0);
  rival2[0].damage = 95;
  P6.arena.step(0.016);
  ok(P6.state().arena.downs === 1, 'one rival down before the clock');
  const b1 = bank(W);
  W.advance(361000);
  P6.arena.step(0.016);
  ok(P6.state().arena.mode === null, 'timeout ends the event');
  ok(bank(W) === b1 + 3000, 'timeout partial exact: $1,500 part + $1,500 for the one disable');
  ok(W.sandbox.__TORLINA__.cars.length === carsBefore, 'rivals cleaned up after timeout too');
  ON.exit();
  ok(W.SAVE.cash === 777, 'story purse sentinel intact (777)');
}

console.log('\nP6 HARNESS: ' + PASS + ' passed, ' + FAIL + ' failed');
process.exit(FAIL ? 1 : 0);
