/* FREEWAY F5 logic harness — Player troopers + freeway jobs
   (research/FREEWAY-ONLINE-DESIGN.md §7 Phase F5; §5.4 + §5.5).
   Three layers, the F1–F4 precedents:
   (1) PURE: the F5-PURE block extracted verbatim — radar pricing
       cross-checked against the shipped F2_P table on a sweep,
       jurisdiction (LOCKED #4), conduct bands/suspension, contest
       verdicts, P18 route pay + clean bonus, smuggling pay and
       the suspicion warmth ladder (LOCKED #6), race load
       equalization and wager settlement.
   (2) STATIC + CODEC: the onlinef5 block exists; the P7 codec
       decodes 'f5' and rejects garbage; the flagged hooks are in
       place (f2Contraband cargo cue, modesep JOBS rows, P7 host/
       joiner f5 branches, sendF5); PATROL is registered for the
       online phone only.
   (3) SESSION: the byte-exact onlinejs..onlinep7 + onlinef4 +
       onlinef5 blocks run in independent vm worlds over a FAKE
       PeerJS broker (the P7/F4 rig): a player officer clocks a
       real (simulated) player speeder, stops him, and the
       citation is auto-priced from the radar log and UPHELD on
       the target's own log; a second citation is OVERTURNED on a
       clean log ($0, conduct dinged, ticket voided); a baseless
       stop dings conduct; a tipped smuggling run is searched at
       the destination — cargo seized by the shipped pattern,
       arrest follows; a runner files on himself, the officer's
       gate arrival is DELAYED (P12) and never cleansed; jobs pay
       end-to-end solo (region run, clean smuggle, checkpoint
       dodge with and without the funnel); a gate race settles
       its wager purse-to-purse; the patrol UI reverses off duty;
       suspension has teeth. Solo/story worlds stay dark.
   The two-real-machines finish items are owner-side verification
   (Northern Front law) and are NOT claimed here. */
const fs = require('fs');
const vm = require('vm');
const html = fs.readFileSync(__dirname + '/../../index.html', 'utf8');
function extract(id) {
  const a = html.indexOf('<script id="' + id + '">');
  if (a < 0) throw new Error('block not found: ' + id);
  const b = html.indexOf('</script>', a);
  return html.slice(html.indexOf('>', a) + 1, b);
}
function extractBetween(s, e) {
  const a = html.indexOf(s), b = html.indexOf(e, a);
  if (a < 0 || b < 0) throw new Error('markers not found');
  return html.slice(a + s.length, b);
}
/* the shipped F2 pure table + posts, run as a world prelude (the
   F2 harness's own extraction) */
const f2pure = html.slice(html.indexOf('var F2_P={'), html.indexOf('/*F2-PURE-END*/'));
const f2postsA = html.indexOf('var F2_POSTS=[');
const f2posts = html.slice(f2postsA, html.indexOf('\n];', f2postsA) + 3);
const PRELUDE = f2pure + '\n' + f2posts + '\n';
const srcs = [{ id: 'prelude-f2pure', src: PRELUDE }]
  .concat(['onlinejs', 'onlinex1', 'onlinep1', 'onlinep2', 'onlinep3', 'onlinep4', 'onlinep5', 'onlinep6', 'onlinep7', 'onlinef4', 'onlinef5']
    .map(id => ({ id, src: extract(id) })));

let PASS = 0, FAIL = 0;
function ok(cond, name) { if (cond) { PASS++; console.log('  ok -', name); } else { FAIL++; console.log('  FAIL -', name); } }
const flush = () => new Promise(r => setTimeout(r, 5));

/* ================= (1) PURE ================= */
console.log('== F5-PURE: pricing, jurisdiction, conduct, jobs, races ==');
{
  const pm = html.match(/\/\*F5-PURE-BEGIN[\s\S]*?\*\/([\s\S]*?)\/\*F5-PURE-END\*\//);
  ok(!!pm, 'F5-PURE block found');
  const P = new Function('Math', 'JSON', pm[1] + '; return F5_P;')(Math, JSON);
  const F2P = new Function('Math', 'JSON', f2pure + '; return F2_P;')(Math, JSON);
  let sweep = true;
  for (let mph = 30; mph <= 140; mph += 0.5) {
    if (P.classFor(mph) !== F2P.classFor(mph, 55)) sweep = false;
    if (P.overFor(mph) !== F2P.overFor(mph, 55)) sweep = false;
    if (P.fineFor(P.overFor(mph), P.classFor(mph)) !== F2P.fineFor(F2P.overFor(mph, 55), F2P.classFor(mph, 55))) sweep = false;
  }
  ok(sweep, 'citation classes + P9/P10 fines identical to the shipped F2 table on a 30–140 mph sweep');
  ok(P.fineFor(18, 'citation') === 198 && P.fineFor(30, 'reckless') === 550, 'table spot values: +18 citation $198 (the spec example), +30 reckless $550');
  ok(P.sustain(0, true, 1.2) === 1.2 && P.sustain(2, false, 1) === 0 && P.clocked(2.5) && !P.clocked(2.49), 'radar sustain: holds only while valid, clocks at 2.5 s (P7)');
  const fwd = P.beam(0, 0, 0, 3, 60), back = P.beam(0, 0, 0, -3, -60), side = P.beam(0, 0, 0, 40, 10), far = P.beam(0, 0, 0, 0, 121);
  ok(!!fwd && Math.abs(fwd.along - 60) < 0.01 && !!back && !side && !far, 'beam: the F2 slab rotated onto the car (both directions, 120 m, |lat| <= 17)');
  const rot = P.beam(100, 100, Math.PI / 2, 160, 103);
  ok(!!rot && Math.abs(rot.along - 60) < 0.01, 'beam: rotates with the officer car heading');
  ok(P.jurisdiction('vsp', 'oak') && P.jurisdiction('vsp', 'georgetown') && P.jurisdiction('vsp', 'vienna'), 'jurisdiction: VSP patrols any region (LOCKED #4)');
  ok(P.jurisdiction('bcopd', 'oak') && !P.jurisdiction('bcopd', 'tysons') && !P.jurisdiction('bcopd', 'dc'), 'jurisdiction: Baltimore County only at home (Oak)');
  ok(P.jurisdiction('fcpd', 'tysons') && P.jurisdiction('fcpd', 'vienna') && !P.jurisdiction('fcpd', 'oak'), 'jurisdiction: Fairfax County only at home (Tysons/Vienna)');
  ok(P.conductBand(80) === 'Professional' && P.conductBand(10) === 'Steady' && P.conductBand(0) === 'Clear' && P.conductBand(-30) === 'Probation' && P.conductBand(-80) === 'Irredeemable', 'conduct bands: Professional / Steady / Clear / Probation / Irredeemable');
  ok(P.suspended({ score: -60, suspendedUntil: 0 }, 1000) === true && P.suspended({ score: -59, suspendedUntil: 0 }, 1000) === false && P.suspended({ score: 0, suspendedUntil: 5000 }, 1000) === true, 'suspension: score <= -60 or an active suspension window');
  ok(P.contest({ cls: 'citation' }, 40) === 'overturned' && P.contest({ cls: 'citation' }, 70) === 'upheld' && P.contest(null, 90) === 'overturned', 'contest: a clean target log overturns; a confirming log upholds');
  const r1 = P.ROUTES['oak>tysons'], r2 = P.ROUTES['tysons>vienna'];
  ok(r1.base === 2800 && r2.base === 900, 'P18 route table: Oak→Tysons $2,800 · Tysons→Vienna $900');
  ok(P.p2pPay(r1, true, true, true) === 3500 && P.p2pPay(r1, false, true, true) === 2800 && P.p2pPay(r1, true, true, false) === 1400 && P.p2pPay(r1, true, false, true) === 0, 'region run pay: clean +25% in window, incidents cost the bonus, late pays half, no arrival pays $0');
  ok(P.smugglePay(2600, 0) === 0 && P.smugglePay(2600, 1) === 2600 && P.smugglePay(2600, 3) === 7800, 'smuggling pay: cargo value × gates, at least one gate required');
  ok(P.warmth(0) === 'none' && P.warmth(1) === 'bolo' && P.warmth(2) === 'tipped' && P.warmth(5) === 'tipped', 'suspicion ladder: 1 step = BOLO warmth, 2+ = the cargo itself is a cue (LOCKED #6)');
  ok(P.gateDelay(0) === 6 && P.gateDelay(1) === 10 && P.gateDelay(0.5) === 8, 'P12 officer gate delay stays inside 6–10 s');
  ok(P.raceStartAt([1000, 4000, 9000]) === 9000 && P.raceStartAt([1000, 99000]) === 31000, 'race equalization: the hold ends at the slowest load, capped at 30 s');
  const pay1 = P.racePayouts([{ pid: 'a', at: 5000 }, { pid: 'b', at: 7000 }], [500, 500]);
  ok(pay1.a === 1000 && !pay1.b, 'race wager: winner takes the pot, purse-to-purse');
  const pay2 = P.racePayouts([{ pid: 'a', at: 5000 }, { pid: 'b', at: 5000 }], [500, 300]);
  ok(pay2.a === 400 && pay2.b === 400, 'race wager: an exact tie splits the pot');
}

/* ================= (2) STATIC + CODEC ================= */
console.log('== static: block, hooks, codec ==');
{
  ok(html.indexOf('<script id="onlinef5">') >= 0, 'onlinef5 block present');
  ok(html.indexOf("case 'f5': return p7DecF5(m);") >= 0, 'P7 codec routes f5');
  ok(html.indexOf('sendF5:function') >= 0 && html.indexOf('p7F5Hook') >= 0, 'P7 carries the F5 send path + handler hooks (host + joiner)');
  ok(html.indexOf('__F5_CARGO_CUE(uid,t)') >= 0, 'f2Contraband consults the F5 cargo cue (the one flagged hook)');
  ok(html.indexOf('F5A.jobRows') >= 0, 'the Online JOBS board appends F5 rows (guarded hook)');
  const f5blk = extract('onlinef5');
  ok(f5blk.indexOf("registerApp('PATROL'") >= 0 && f5blk.indexOf("['online']") >= 0, 'PATROL app registered for the Online phone only');
  ok(f5blk.indexOf('__F5_CARGO_CUE') >= 0 && f5blk.indexOf('window.__ONLINE_F5') >= 0, 'F5 surface: cargo cue + public API');
}

function makeBroker() { return { peers: new Map() }; }
class FakeConn {
  constructor(localId, remoteId) { this.peer = remoteId; this._local = localId; this.open = false; this._closed = false; this._h = {}; this._other = null; }
  on(ev, fn) { (this._h[ev] = this._h[ev] || []).push(fn); }
  _emit(ev, a) { (this._h[ev] || []).slice().forEach(f => f(a)); }
  send(d) { if (!this.open || this._closed) return; const o = this._other; if (o && !o._closed) o._emit('data', d); }
  close() { if (this._closed) return; this._closed = true; this.open = false; this._emit('close');
    const o = this._other; if (o && !o._closed) { o._closed = true; o.open = false; o._emit('close'); } }
}
function peerCtorFor(broker) {
  return class FakePeer {
    constructor(id) { this._h = {}; this.id = id || ('peer-' + Math.random().toString(36).slice(2, 10));
      if (broker.peers.has(this.id)) { setTimeout(() => this._emit('error', { type: 'unavailable-id' }), 0); return; }
      broker.peers.set(this.id, this);
      setTimeout(() => this._emit('open', this.id), 0); }
    on(ev, fn) { (this._h[ev] = this._h[ev] || []).push(fn); }
    _emit(ev, a) { (this._h[ev] || []).slice().forEach(f => f(a)); }
    connect(remoteId) {
      const mine = new FakeConn(this.id, remoteId);
      const target = broker.peers.get(remoteId);
      if (!target) { setTimeout(() => this._emit('error', { type: 'peer-unavailable' }), 0); return mine; }
      const theirs = new FakeConn(remoteId, this.id);
      mine._other = theirs; theirs._other = mine;
      setTimeout(() => { target._emit('connection', theirs);
        theirs.open = true; theirs._emit('open');
        mine.open = true; mine._emit('open'); }, 0);
      return mine; }
    reconnect() {}
    destroy() { broker.peers.delete(this.id); }
  };
}

/* ---------------- DOM / THREE stubs (the P7 rig) ---------------- */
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
let els;
class G3 { constructor() { this.children = []; this.position = { x: 0, y: 0, z: 0, set(x, y, z) { this.x = x; this.y = y; this.z = z; } };
    this.rotation = { x: 0, y: 0, z: 0 }; this.scale = { set() {} }; this.visible = true; this.parent = null; this.name = ''; }
  add(c) { c.parent = this; this.children.push(c); return c; }
  remove(c) { const i = this.children.indexOf(c); if (i >= 0) this.children.splice(i, 1); c.parent = null; } }
const THREEStub = { Group: G3, Mesh: class extends G3 { constructor(g, m) { super(); this.geometry = g; this.material = m; } },
  BoxGeometry: class {}, MeshStandardMaterial: class { constructor(o) { Object.assign(this, o); } },
  MeshBasicMaterial: class { constructor(o) { Object.assign(this, o); } },
  CanvasTexture: class {}, SpriteMaterial: class { constructor(o) { Object.assign(this, o); } },
  Sprite: class extends G3 {}, PointLight: class extends G3 {}, CylinderGeometry: class {}, SphereGeometry: class {}, PlaneGeometry: class {} };

function freshWorld(broker, withPeer) {
  els = new Map();
  const body = mkEl('body'), head = mkEl('head');
  const doc = { getElementById: id => els.get(id) || null,
    createElement: () => mkEl(''), head, body,
    addEventListener: () => {} };
  ['toast', 'subLine', 'objLine', 'objHead', 'objText', 'moneyLine'].forEach(id => els.set(id, mkEl(id)));
  const saMenu = mkEl('saMenu'); saMenu._cls.add('on'); els.set('saMenu', saMenu);
  els.set('saList', mkEl('saList'));
  let intervals = [], timeouts = [], T = 100000;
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
  function npc(name, x, z) { return { name, curX: x, curZ: z, homeX: x, homeZ: z, beh: 'loiter', away: false, passenger: false,
    L: { task: null, tasks: [], inCar: null }, g: { visible: true, position: { y: 0, set(a, y, b) { this.y = y; } }, rotation: { y: 0 } } }; }
  const cast = [npc('Josiah', 9.22, 11.7), npc('Unc', -19.95, 31.01), npc('Kam', 30, 40), npc('Denise', -10, 20)];
  let startedFlag = false, inCarName = null;
  const phone = { _open: false, _cur: null, apps: {}, badges: {}, notes: [],
    isOpen() { return this._open; }, current() { return this._cur; },
    open() { this._open = true; }, close() { this._open = false; this._cur = null; },
    goApp(id) { this._cur = id; }, badge(id, n) { this.badges[id] = n; },
    notify(t) { this.notes.push(t); }, refresh() {},
    registerApp(id, def) { this.apps[id] = def; }, list: () => null };
  const combat = { loadout: [], give(id) { this.loadout.push(id); return this.loadout.length; }, state() { return { loadout: this.loadout.slice() }; } };
  const fire = { armed: new Map(), arm(n, d) { this.armed.set(n, d); }, disarm(n) { this.armed.delete(n); }, isArmed(n) { return this.armed.has(n); } };
  /* the wanted fake IS WN (the F4 layer files on it through the shipped patterns) */
  const wanted = { stars: 0, bustT: 0, knowledge: 'clean', profile: null, incident: null, hot: null, lkp: null, losT: 0, now: 0,
    busts: [],
    state() { return { stars: this.stars, bustT: this.bustT, knowledge: this.knowledge, profile: this.profile, completeness: 0, match: 0, searchArea: null, pursuers: [], callsActive: 0, losT: 0 }; },
    crime() {}, clear() { this.stars = 0; this.knowledge = 'clean'; this.profile = null; } };
  const world = new G3();
  /* ---- F4 surface stubs: FW (gates/regions), F2 (rotation/stop), F3 (checkpoint) ---- */
  const FW = { gates: [
      { id: 'oak-tysons', kind: 'plane', x: -1200, z: 2400, dx: 0, dz: 1, hw: 13, to: { x: -1750, z: 7450, ang: -Math.PI / 2 }, region: 'tysons', label: 'TYSONS CORNER' },
      { id: 'tysons-vienna', kind: 'g4', s: 1300, dir: 1, toS: 3300, region: 'vienna', label: 'VIENNA' } ],
    P: { arrClamp: ms => Math.min(62 / 2.237, Math.max(45 / 2.237, ms)), ms: mph => mph / 2.237 },
    lastCross: null, crossCalls: [], stopState: false, stopWhy: '',
    setStop(on, why) { FW.stopState = !!on; FW.stopWhy = why || ''; },
    regionAt(x, z) { if (z >= 9000) return 'dc'; if (x >= -2900 && x <= -1500 && z >= 7650 && z <= 8750) return 'georgetown'; if (x < -2600 && x >= -5600 && z > 6800 && z < 8100) return 'vienna'; return (x > -2600 && x < -1400 && z > 6800 && z < 8100) ? 'tysons' : 'oak'; },
    cross(g, c) { FW.crossCalls.push({ gate: g.id, to: g.to ? { x: g.to.x, z: g.to.z, ang: g.to.ang } : null, toS: (typeof g.toS === 'number') ? g.toS : null });
      FW.lastCross = { gate: g.id, at: Date.now(), identical: true };
      if (c && g.to) { c.x = g.to.x; c.z = g.to.z; } } };
  const F2 = { rotIdx: 0, rotT: 0, occ: { i95: [], i495: [] }, stop: null, units: [], lastClock: null };
  const F3 = { cp: null };
  const toasts = [], subs = [];
  const sandbox = {
    console, JSON, Math, Date, Object, Array, String, Number, Boolean, RegExp, Error,
    performance: { now: () => T },
    navigator: { getGamepads: () => [] },
    setInterval: (fn, ms) => { intervals.push({ fn, ms }); return intervals.length; },
    clearInterval: () => {},
    setTimeout: (fn, ms) => { timeouts.push({ fn, ms }); return timeouts.length; },
    clearTimeout: () => {},
    requestAnimationFrame: () => 0,
    localStorage: { _m: {}, getItem(k) { return this._m[k] || null; }, setItem(k, v) { this._m[k] = String(v); }, removeItem(k) { delete this._m[k]; } },
    document: doc, location: { reload() {} }, addEventListener: () => {},
    THREE: THREEStub, world,
  };
  sandbox.window = sandbox;
  sandbox.__TORLINA__ = { save: () => SAVE, P, cars: [homeCar], player,
    npcs: () => cast,
    state: () => ({ started: startedFlag, inCar: inCarName, outfit: 'Base Fit', clock: 720 }),
    gait: () => ({ state: 'idle', blend: 0, run: 0 }),
    outfit: () => {}, personalCar: () => 'Sultan', mission: () => null, exit: () => {} };
  sandbox.__LOOP = { save: () => true };
  sandbox.__WORLDLIFE = { nav: () => ({ ready: false }), path: () => undefined, cam: () => {} };
  sandbox.__J3 = { heightAt: () => 0, clamp: (x, z) => [x, z], chains: {} };
  sandbox.__GTJ_RADAR = () => {};
  sandbox.__UNC_STOOP = { x: -19.95, z: 31.01, face: 0, loiter: { x: -18.3, z: 34.6 } };
  sandbox.__PHONE = phone;
  sandbox.__COMBAT = combat;
  sandbox.__NPCFIRE = fire;
  sandbox.__WANTED = wanted;
  sandbox.WN = wanted;
  sandbox.wnDoBust = function () { wanted.busts.push({ stars: wanted.stars, modeAtCall: sandbox.__ONLINE_P7 ? sandbox.__ONLINE_P7.state().mode : '?' });
    wanted.stars = 0; wanted.bustT = 0; wanted.incident = null; wanted.knowledge = 'clean'; wanted.hot = null; };
  sandbox.wnStarsForCrimes = function (crimes) { return crimes.indexOf('reckless') >= 0 ? 2 : 1; };
  sandbox.wnPX = () => P.x; sandbox.wnPZ = () => P.z;
  sandbox.wnPersist = () => {}; sandbox.wnHudSync = () => {};
  sandbox.__seatCar = c => { if (c.g && c.g.position) c.g.position.set(c.x, 0, c.z); };
  sandbox.FW = FW; sandbox.__FW = FW;
  sandbox.F2 = F2; sandbox.__F2 = { state: () => ({ stop: F2.stop ? { phase: F2.stop.phase, branch: F2.stop.branch } : null }) };
  sandbox.F3 = F3; sandbox.__F3 = { state: () => ({ cp: F3.cp ? { site: F3.cp.site.id, phase: F3.cp.phase } : null }) };
  /* ---- F5 rig fakes: the combat/trunk surface + F2 search helpers.
     These mirror the shipped contracts (cbSt / cbTrunkPut / cbTrunkTake /
     cbMakeItem, f2Contraband WITH the F5 cargo hook line, f2Cue, profile
     helpers). The real functions live in the main script, which the
     harness never loads — the same reason WN itself is a fake here. ---- */
  const combatState = { trunks: {}, instances: {}, seq: 0, loadout: { sidearm: [], longarm: [] }, items: [], inHand: null };
  sandbox.cbSt = () => combatState;
  sandbox.cbCarUid = c => (c ? (c.__cuid || null) : null);
  sandbox.cbMakeItem = (st, itemId) => { const uid = 'w' + (++st.seq); const inst = { uid, kind: 'item', item: itemId, cls: 'item', cal: '-', owned: true, prov: 'LEGAL', mag: 0, chamber: 0, state: 'world', carUid: null }; st.instances[uid] = inst; return inst; };
  sandbox.cbMakeWeapon = (st, defId) => { const uid = 'w' + (++st.seq); const inst = { uid, kind: 'weapon', def: defId, cls: 'sidearm', cal: '9mm', owned: true, prov: 'LEGAL', mag: 0, chamber: 0, state: 'trunk', carUid: null }; st.instances[uid] = inst; return inst; };
  sandbox.cbTrunkPut = (st, carUid, uid) => { if (!carUid) return false; if (!st.trunks[carUid]) st.trunks[carUid] = []; st.trunks[carUid].push(uid); const inst = st.instances[uid]; if (inst) { inst.state = 'trunk'; inst.carUid = carUid; } return true; };
  sandbox.cbTrunkTake = (st, carUid, uid) => { const t = st.trunks[carUid]; if (!t) return false; const i = t.indexOf(uid); if (i < 0) return false; t.splice(i, 1); return true; };
  sandbox.f2Contraband = () => { const st = sandbox.cbSt(); const cur = sandbox.curCar; if (!st || !cur) return [];
    const uid = sandbox.cbCarUid(cur); const t = (uid && st.trunks[uid]) || [];
    let out = t.filter(u => { const i = st.instances[u]; return i && i.kind === 'weapon'; });
    try { if (sandbox.__F5_CARGO_CUE) { const ex = sandbox.__F5_CARGO_CUE(uid, t); if (ex && ex.length) out = out.concat(ex); } } catch (e) {}
    return out; };
  sandbox.f2Cue = aboard => aboard.length > 0;   /* rig simplification: a cue exists iff contraband is aboard (descriptor branches ride the cargo cue + stars paths) */
  sandbox.wnCarKey = c => (c ? (c.__cuid || c.name || '') : '');
  sandbox.wnCarDesc = c => ({ key: sandbox.wnCarKey(c), label: c ? c.name : '' });
  sandbox.wnNewProfile = () => ({ vehicleDesc: null, weaponDesc: null, outfitDesc: null });
  sandbox.persistSave = () => {}; sandbox.syncMoney = () => {};
  sandbox.clockMin = 600; sandbox.dayIdx = 3;
  sandbox.toast = t => toasts.push(t); sandbox.subLine = t => subs.push(t);
  sandbox.curCar = null;
  sandbox.makeCar = function (type, name, color, x, z, ang) {
    const c = car(name, x, z, null); c.type = type; c.ang = ang || 0; c.paint = paintOf(color);
    sandbox.__TORLINA__.cars.push(c); return c; };
  if (withPeer) sandbox.Peer = peerCtorFor(broker);
  vm.createContext(sandbox);
  srcs.forEach(({ id, src }) => vm.runInContext(src, sandbox, { filename: id }));
  return { sandbox, SAVE, P, cast, homeCar, phone, wanted, world, FW, F2, F3, toasts, combatState,
    setStarted: v => { startedFlag = v; }, setInCar: v => { inCarName = v; },
    tick: ms => intervals.filter(i => i.ms === ms).forEach(i => i.fn()),
    tickAll: () => intervals.slice().forEach(i => i.fn()),
    menuItem: (txt, onClick) => { const d = mkEl(''); d.textContent = txt; if (onClick) d._h.click = [onClick]; return d; },
    el: id => els.get(id) || null, head,
    fakeCar(n, x, z) { const c = car('Test Car ' + n, x, z, 'car-p7-' + n); sandbox.__TORLINA__.cars.push(c); return c; } };
}
function enterOnline(W, name) {
  W.el('saList').children = [W.menuItem('Resume', () => W.setStarted(true)), W.menuItem('New Game')];
  W.sandbox.__ONLINE.createCharacter({ outfit: 1 });
  W.SAVE.online.cash = 10000; /* fixture funding for the $500 race wagers (was the removed hustler lane stake) */
  if (name) W.SAVE.online.character.name = name;
  W.sandbox.__ONLINE.open(); W.tick(400); W.tick(400);
  W.sandbox.__ONLINE.skipIntro();
}


/* ================= (3) SESSION: peer worlds over the fake broker ================= */
function seedPolice(W, dept, duty) {
  W.SAVE.online.x1 = W.SAVE.online.x1 || {};
  W.SAVE.online.x1.police = { status: 'REGISTERED', department: dept, duty: duty || 'ON_DUTY' };
}
const bankOf = W => W.sandbox.__ONLINE_P1.state().bank;
function ticks(W, n, ms) { for (let i = 0; i < n; i++) W.tick(ms || 250); }

(async function main() {
  console.log('== codec: f5 validation through the shipped P7 codec ==');
  const broker0 = makeBroker();
  const W0 = freshWorld(broker0, true);
  const dec = W0.sandbox.__ONLINE_P7.codec.decode;
  const m1 = dec({ t: 'f5', k: 'cite', eid: 'e1', target: 'peer-x', fine: 174, cls: 'citation', over: 14, peak: 69 });
  ok(!!m1 && m1.k === 'cite' && m1.fine === 174 && m1.over === 14, 'f5 cite decodes with its priced fields');
  ok(dec({ t: 'f5', k: 'admin', eid: 'e2' }) === null, 'f5 with an unlisted kind is rejected');
  ok(dec({ t: 'f5', k: 'cite' }) === null, 'f5 without an eid is rejected');
  ok(dec({ t: 'f5', k: 'searchres', eid: 'e3', cue: 1, hit: 1 }).hit === 1, 'f5 searchres carries cue/hit flags');

  console.log('== session: officer A (host, VSP) vs speeder B and third driver C ==');
  const broker = makeBroker();
  const A = freshWorld(broker, true);
  const B = freshWorld(broker, true);
  const C = freshWorld(broker, true);
  const F5A = A.sandbox.__ONLINE_F5, F5B = B.sandbox.__ONLINE_F5, F5C = C.sandbox.__ONLINE_F5;
  ok(!!F5A && !!F5B && !!F5C, 'onlinef5 API present in all worlds');
  let T5 = 2000000;
  [A, B, C].forEach(W => { W.sandbox.__ONLINE_F4.debug.setNow(() => T5); W.sandbox.__ONLINE_F5.debug.setNow(() => T5); });
  enterOnline(A, 'OfficerA'); enterOnline(B, 'SpeederB'); enterOnline(C, 'ThirdC');
  seedPolice(A, 'vsp');
  ok(F5B.live() === false, 'guest F5 is dark before any peer session (solo Online = shipped behaviour)');
  const inv = A.sandbox.__ONLINE_P2.issueInvite();
  A.sandbox.__ONLINE_P7.host(); await flush();
  B.sandbox.__ONLINE_P7.join(inv.code); await flush(); await flush();
  C.sandbox.__ONLINE_P7.join(inv.code); await flush(); await flush();
  ok(A.sandbox.__ONLINE_P7.state().mode === 'hosting' && B.sandbox.__ONLINE_P7.state().mode === 'joined', 'host + two guests in session');
  ok(F5A.live() && F5B.live(), 'F5 live on host and guest once the peer session is up');
  const bId = B.sandbox.__ONLINE_P7.state().myId;
  const cId = C.sandbox.__ONLINE_P7.state().myId;

  /* --- shift + UI (finish line: the officer UI reverses) --- */
  A.homeCar.x = 0; A.homeCar.z = 0; A.homeCar.ang = 0; A.homeCar.speed = 0;
  A.sandbox.curCar = A.homeCar;
  const sh = F5A.startShift(null);
  ok(sh.ok === true, 'patrol shift starts for a registered on-duty officer in his unit');
  ok(F5A.state().ui.patrolClass === true && F5A.state().ui.hud === true, 'patrol UI is up on shift (body class + HUD)');

  /* --- radar: B clocked at 69 in a 55 (citation class, P7 sustain) --- */
  const carB = B.fakeCar(1, 2, 50); carB.speed = 31; carB.ang = 0;
  B.sandbox.curCar = carB; B.P.x = 2; B.P.z = 50; B.setInCar(carB.name);
  ticks(B, 3, 100); ticks(A, 2, 100);
  ticks(A, 14); ticks(B, 4);
  const logB = F5A.state().radarLogs.find(l => l && l.pid === bId);
  ok(!!logB && logB.peak === 69 && logB.cls === 'citation' && logB.fine === 174, 'radar lock: B clocked at 69 MPH — citation class, fine auto-priced $174 from the log (P9)');

  /* --- the stop, human both sides: lights -> comply -> window -> cite -> upheld --- */
  const li = F5A.lights(bId);
  ok(li.ok === true && F5A.state().oStop && F5A.state().oStop.phase === 'lights', 'lights on B (VSP in the Oak — jurisdiction clean)');
  ticks(B, 2);
  ok(!!F5B.state().tStop && F5B.state().tStop.phase === 'lights', 'B\'s own client entered the §3.3 stop state');
  carB.speed = 0;
  ticks(B, 8);
  ok(F5B.state().tStop && F5B.state().tStop.phase === 'stopped', 'B complied inside the P11 window and is stopped');
  ok(B.FW.stopState === true, 'the stopped car is held by the shipped FW.setStop');
  ticks(A, 2);
  ok(F5A.state().oStop.phase === 'stopped', 'officer side: the stop is confirmed');
  A.homeCar.x = 2; A.homeCar.z = 44;
  ticks(A, 2); ticks(B, 2);
  ok(F5A.state().oStop.phase === 'window' && F5B.state().tStop.phase === 'window', 'officer at the window — the choice phase opens on both clients');
  const bankA0 = bankOf(A);
  const cite = F5A.cite();
  ok(cite.ok === true, 'cite offered on a justified log');
  ticks(B, 3); ticks(A, 3);
  ok(B.SAVE.tickets && B.SAVE.tickets.length === 1 && B.SAVE.tickets[0].amount === 174 && !B.SAVE.tickets[0].paid,
     'the citation landed in B\'s ticket ledger at the auto-priced $174 (profile ledger law)');
  ok(F5A.state().conduct.citesUpheld === 1, 'B\'s own speed log confirmed the reading — citation UPHELD');
  ok(bankOf(A) === bankA0 + 150, 'officer paid the upheld-citation bonus ($150, the P5 action value)');
  F5A.release(); ticks(B, 2);
  ok(F5B.state().tStop === null && B.FW.stopState === false, 'release frees B and drops the stop hold');

  /* --- overturned: C's log is clean by the time the cite lands --- */
  A.homeCar.x = 0; A.homeCar.z = 0;
  const carC = C.fakeCar(2, 2, 50); carC.speed = 31; carC.ang = 0;
  C.sandbox.curCar = carC; C.P.x = 2; C.P.z = 50; C.setInCar(carC.name);
  ticks(C, 3, 100); ticks(A, 2, 100); ticks(A, 14); ticks(C, 4);
  const logC = F5A.state().radarLogs.find(l => l && l.pid === cId);
  ok(!!logC && logC.cls === 'citation', 'radar lock on C as well');
  F5A.lights(cId); ticks(C, 2);
  carC.speed = 0; ticks(C, 8); ticks(A, 2);
  A.homeCar.x = 2; A.homeCar.z = 44; ticks(A, 2); ticks(C, 2);
  ok(F5A.state().oStop && F5A.state().oStop.phase === 'window', 'C stopped and at the window');
  T5 += 70000;                       /* C's own 60 s speed log rolls past the speeding samples */
  ticks(C, 3);
  const bankA1 = bankOf(A), scoreA1 = F5A.state().conduct.score;
  F5A.cite(); ticks(C, 3); ticks(A, 3);
  ok(C.SAVE.tickets && C.SAVE.tickets.length === 1 && C.SAVE.tickets[0].void === true && C.SAVE.tickets[0].paid === true,
     'C\'s own log was clean — the ticket is VOIDED on C\'s client');
  ok(F5A.state().conduct.overturned === 1 && bankOf(A) === bankA1, 'overturned citation pays the officer $0');
  ok(F5A.state().conduct.score === scoreA1 - 12, '...and dings the officer\'s conduct (−12)');
  F5A.release(); ticks(C, 2);

  /* --- unjustified stop: no log, clean driver, warn release --- */
  A.sandbox.__F5.radar = {};         /* clear the stale logs — the next stop has nothing under it */
  carB.speed = 0;
  ticks(B, 2, 100);
  const scoreA2 = F5A.state().conduct.score, unjustA2 = F5A.state().conduct.unjust;
  F5A.lights(bId); ticks(B, 8); ticks(A, 2);
  A.homeCar.x = 2; A.homeCar.z = 44; ticks(A, 2);
  ok(F5A.state().oStop && F5A.state().oStop.phase === 'window', 'a stop with no radar log still binds (the officer CAN stop anyone)');
  F5A.warn(); ticks(B, 2);
  ok(F5B.state().tStop === null, 'warned and released');
  ok(F5A.state().conduct.unjust === unjustA2 + 1 && F5A.state().conduct.score === scoreA2 + 1 - 8,
     'the baseless stop dings conduct (−8; the warn itself is +1 clean conduct)');

  /* --- smuggling + search + arrest: the destination search, end to end --- */
  const sm = F5B.jobs.smuggle();
  ok(sm.ok === true, 'smuggling run accepted — product goes in the trunk');
  const cargoUid = B.sandbox.__F5.job.cargoUid;
  ok((B.combatState.trunks['car-p7-1'] || []).indexOf(cargoUid) >= 0, 'the cargo is a real trunk instance in B\'s car');
  B.F2.lastClock = { at: 111, cls: 'citation', over: 14 }; ticks(B, 1);
  B.F2.lastClock = { at: 222, cls: 'citation', over: 16 }; ticks(B, 1);
  ok(F5B.state().job && F5B.state().job.suspicion === 2, 'two radar clockings on the run — suspicion dial at 2 (LOCKED #6)');
  B.sandbox.FW.cross(B.sandbox.FW.gates[0], carB); ticks(B, 3);
  ok(F5B.state().job && F5B.debug.F5.job.tippedRegion === 'tysons', 'crossing at suspicion 2 tips the destination region');
  ok(!!(B.wanted.profile && B.wanted.profile.vehicleDesc), 'B\'s vehicle description is written for the destination (the f2Clock pattern)');
  A.homeCar.x = -1750; A.homeCar.z = 7400; A.homeCar.ang = 0;
  carB.x = -1750; carB.z = 7460; B.P.x = -1750; B.P.z = 7460;   /* the smuggler's car is IN Tysons now */
  carB.speed = 36;
  ticks(B, 3, 100); ticks(A, 2, 100); ticks(A, 14);
  const logB2 = F5A.state().radarLogs.find(l => l && l.pid === bId);
  ok(!!logB2 && logB2.cls === 'reckless', 'officer clocks the smuggler at reckless in the destination region');
  F5A.lights(bId); ticks(B, 2);
  carB.speed = 0; ticks(B, 8); ticks(A, 2);
  A.homeCar.z = 7454; ticks(A, 2); ticks(B, 2);
  ok(F5A.state().oStop && F5A.state().oStop.phase === 'window', 'smuggler stopped at the window in Tysons');
  const sr = F5A.search();
  ok(sr.ok === true, 'search offered — the reckless log is a visible basis');
  ticks(B, 3); ticks(A, 3);
  ok((B.combatState.trunks['car-p7-1'] || []).indexOf(cargoUid) < 0 && !B.combatState.instances[cargoUid],
     'the tipped cargo was SEIZED by the shipped search pattern on B\'s own client');
  ok(F5B.state().job === null && F5B.state().log.some(e => e.kind === 'job-failed' && e.data && e.data.why === 'seized'),
     'the smuggling run fails as seized');
  ok(F5A.state().oStop && F5A.state().oStop.searchHit === true, 'officer side: search hit on the table');
  const bankA2 = bankOf(A);
  const ar = F5A.arrest();
  ok(ar.ok === true, 'arrest offered on the search hit');
  ticks(B, 3); ticks(A, 3);
  ok(B.wanted.busts.length === 1, 'B resolved his own bust (the shipped wnDoBust law)');
  ok(F5A.state().conduct.arrests === 1 && bankOf(A) === bankA2 + 400, 'officer credited the arrest bonus ($400)');
  F5A.release(); ticks(B, 2);   /* the stop is closed out — the officer is free for the next one */

  /* --- the run: C flees a stop; the officer's gate arrival is delayed, heat never cleansed --- */
  A.homeCar.x = 0; A.homeCar.z = 0; A.homeCar.ang = 0;
  A.sandbox.__F5.radar = {};
  carC.x = 2; carC.z = 50; carC.speed = 0;
  ticks(C, 3, 100); ticks(A, 2, 100);
  F5A.lights(cId); ticks(C, 2);
  ok(!!F5C.state().tStop, 'C is lit up again');
  carC.speed = 30;
  ticks(C, 3, 100);                  /* the flight is on the wire (state broadcast) */
  ticks(C, 16);
  ticks(C, 2, 100);
  ok(C.wanted.stars === 2 && !!C.wanted.incident && C.wanted.incident.crimes.indexOf('reckless') >= 0,
     'C ran — and filed the offence on HIMSELF (the officer is the witness, f2Run pattern)');
  ticks(A, 3);
  ok(!!F5A.state().chase && F5A.state().chase.pid === cId, 'officer is in pursuit — contact, no blip');
  T5 += 25000;                       /* outside F4's 20 s convoy window, inside F5's 45 s chase window */
  C.sandbox.FW.cross(C.sandbox.FW.gates[0], carC);
  ticks(A, 3);
  A.sandbox.FW.cross(A.sandbox.FW.gates[0], A.homeCar);
  const aCall = A.FW.crossCalls[A.FW.crossCalls.length - 1];
  ok(aCall.to.x > -1750 && aCall.to.x <= -1500 && aCall.to.x >= -1600,
     'the officer\'s own crossing of the same gate is set back by the P12 delay (6–10 s of road), not denied');
  ok(C.wanted.stars === 2, 'the runner\'s heat is untouched by any crossing — never cleansed (locked law)');

  /* --- UI reversal, off-duty auto-end --- */
  F5A.endShift();
  ok(F5A.state().ui.patrolClass === false && F5A.state().ui.hud === false && F5A.state().shift === null,
     'ending the shift fully reverses the officer UI');
  F5A.startShift(null);
  A.SAVE.online.x1.police.duty = 'OFF_DUTY';
  ticks(A, 2);
  ok(F5A.state().shift === null, 'going off duty ends the patrol shift with it');
  ok(F5A.state().err.length === 0 && F5B.state().err.length === 0 && F5C.state().err.length === 0, 'no F5 errors across the whole session');

  console.log('== jurisdiction pair: a county officer off his road ==');
  const broker2 = makeBroker();
  const H = freshWorld(broker2, true);
  const G = freshWorld(broker2, true);
  const F5H = H.sandbox.__ONLINE_F5, F5G = G.sandbox.__ONLINE_F5;
  [H, G].forEach(W => W.sandbox.__ONLINE_F5.debug.setNow(() => T5));
  enterOnline(H, 'CountyH'); enterOnline(G, 'GuestG');
  seedPolice(H, 'bcopd');
  const inv2 = H.sandbox.__ONLINE_P2.issueInvite();
  H.sandbox.__ONLINE_P7.host(); await flush();
  G.sandbox.__ONLINE_P7.join(inv2.code); await flush(); await flush();
  const gId = G.sandbox.__ONLINE_P7.state().myId;
  H.homeCar.x = -2000; H.homeCar.z = 7450; H.homeCar.ang = 0;   /* Tysons — not Baltimore County's road */
  H.sandbox.curCar = H.homeCar;
  const carG = G.fakeCar(3, -1998, 7500); carG.speed = 0;
  G.sandbox.curCar = carG; G.P.x = -1998; G.P.z = 7500; G.setInCar(carG.name);
  ticks(G, 3, 100); ticks(H, 2, 100);
  ok(F5H.startShift(null).ok === true, 'county officer starts his shift');
  const jl = F5H.lights(gId);
  ok(jl.ok === false && jl.why === 'jurisdiction', 'off-jurisdiction lights are refused as a legal stop (LOCKED #4)');
  ticks(G, 3);
  ok(F5G.state().tStop === null && F5H.state().oStop === null, 'the stop never binds — the target is told that is not his road');
  ok(F5H.state().conduct.log.some(e => e.kind === 'jurisdiction'), 'the incident is written on the officer\'s conduct record');

  console.log('== suspension: conduct has teeth ==');
  const E1 = freshWorld(makeBroker(), true);
  enterOnline(E1, 'BadCop1'); seedPolice(E1, 'vsp');
  E1.sandbox.__ONLINE_F5.state();
  E1.SAVE.online.f5.conduct.score = -70;
  E1.sandbox.curCar = E1.homeCar;
  const s1 = E1.sandbox.__ONLINE_F5.startShift(null);
  ok(s1.ok === false && s1.why === 'suspended', 'a suspended officer cannot start a patrol shift');
  const E2 = freshWorld(makeBroker(), true);
  enterOnline(E2, 'BadCop2'); seedPolice(E2, 'vsp', 'OFF_DUTY');
  E2.sandbox.__ONLINE_F5.state();
  E2.SAVE.online.f5.conduct.score = -70;
  ticks(E2, 3);
  const dc = E2.sandbox.__ONL_DUTY_CHECK(true);
  ok(dc && dc.ok === false && dc.why === 'f5-suspended', 'the chained duty check refuses to put a suspended officer on duty at all');

  console.log('== gate race: equalized start, splits, wager settlement ==');
  /* the shipped P7 transport rate-limits per connection with a
     real-time token bucket (40/s); this harness compresses a whole
     evening into a second of wall time, so give the buckets one
     real second to refill — the same family of rig accommodation
     as the fake clock, not a behaviour change. */
  await new Promise(r => setTimeout(r, 1200));
  A.SAVE.online.x1.police.duty = 'ON_DUTY';
  const bankAw = bankOf(A), bankBw = bankOf(B);
  const rc = F5A.jobs.raceCreate('sprint');
  ok(rc.ok === true, 'race announced by the host');
  ticks(B, 3);
  ok(!!F5B.state().raceOpen, 'the guest sees the open race');
  const rj = F5B.jobs.raceJoin();
  ok(rj.ok === true, 'guest joins the race');
  ticks(A, 3);
  const raceA = A.sandbox.__F5.race, raceB = B.sandbox.__F5.race;
  ok(raceA && raceA.members[bId] && raceA.members[bId].stake === 500 && raceB.members[A.sandbox.__ONLINE_P7.state().myId].stake === 500,
     'both $500 wagers escrowed and visible on both clients');
  F5A.jobs.raceReady(); F5B.jobs.raceReady();
  ticks(A, 3); ticks(B, 3);
  ok(raceA.state === 'running' && raceB.state === 'running', 'load-equalized start: the race goes live once the field is loaded');
  T5 += 3000;
  carB.x = 2; carB.z = 50; B.P.x = 2; B.P.z = 50;   /* B starts the race from the Oak side of the gate */
  B.sandbox.FW.cross(B.sandbox.FW.gates[0], carB);
  ticks(A, 3); ticks(B, 3);
  T5 += 4000;
  A.sandbox.FW.cross(A.sandbox.FW.gates[0], A.homeCar);
  ticks(A, 3); ticks(B, 3);
  ok(F5B.state().jobs.racesWon === 1 && bankOf(B) === bankBw + 1000, 'B crossed first and takes the $1,000 pot, purse-to-purse');
  const aSettle = F5A.state().log.filter(e => e.kind === 'race-settled').pop();
  ok(F5A.state().jobs.racesRun === 1 && !!aSettle && aSettle.data.mine === 0,
     'A settles with no payout — the pot moved once, to the winner (A\'s bank also carries P5 salary ticks, so the F5 settlement record is the precise witness)');

  console.log('== solo world: the jobs pay end-to-end with no session ==');
  const D = freshWorld(makeBroker(), true);
  const F5D = D.sandbox.__ONLINE_F5;
  enterOnline(D, 'SoloD');
  ok(F5D.live() === false, 'solo Online: no peer session (jobs still run — the Gas Run precedent)');
  const carD = D.homeCar; D.sandbox.curCar = carD; carD.speed = 0;
  const bankD0 = bankOf(D);
  ok(F5D.jobs.p2p('oak', 'tysons').ok === true, 'region run accepted');
  D.sandbox.FW.cross(D.sandbox.FW.gates[0], carD);
  ticks(D, 12);
  ok(bankOf(D) === bankD0 + 3500 && F5D.state().job === null, 'clean region run pays $2,800 + 25% = $3,500 on a stopped delivery in Tysons');
  const bankD1 = bankOf(D);
  ok(F5D.jobs.smuggle().ok === true, 'solo smuggling run accepted');
  const cargoD = D.sandbox.__F5.job.cargoUid;
  ok((D.combatState.trunks['car-josiah'] || []).indexOf(cargoD) >= 0, 'cargo is in the solo trunk');
  D.sandbox.FW.cross(D.sandbox.FW.gates[1], carD);      /* the g4 gate toward Vienna */
  carD.x = -4000; carD.z = 7450;                        /* Vienna side */
  ticks(D, 12);
  ok(bankOf(D) === bankD1 + 2600 && F5D.state().job === null, 'clean smuggling delivery pays cargo × 1 gate = $2,600');
  ok((D.combatState.trunks['car-josiah'] || []).indexOf(cargoD) < 0, 'the cargo left the trunk at delivery');
  D.F3.cp = { region: 'tysons', site: { id: 'ts1' }, plan: { k9: false }, phase: 'idle' };
  const bankD2 = bankOf(D);
  ok(F5D.jobs.dodge().ok === true, 'checkpoint dodge offered — a checkpoint is up in Tysons tonight (region named, never the site)');
  carD.x = -2000; carD.z = 7450; ticks(D, 3);           /* through Tysons, no funnel */
  carD.x = -4000; carD.z = 7450; ticks(D, 12);          /* deliver in Vienna */
  ok(bankOf(D) === bankD2 + 2500, 'clean-route dodge pays $1,800 + $700 bonus');
  const bankD3 = bankOf(D);
  ok(F5D.jobs.dodge().ok === true, 'second dodge accepted');
  carD.x = -2000; carD.z = 7450;
  D.F3.cp.phase = 'queuing'; ticks(D, 3);              /* in the funnel this time */
  carD.x = -4000; carD.z = 7450;
  D.F3.cp.phase = 'idle'; ticks(D, 12);
  ok(bankOf(D) === bankD3 + 1800, 'entering the funnel voids only the bonus — the delivery still pays $1,800');
  ok(F5D.jobs.p2p('vienna', 'tysons').ok === true, 'return run accepted');
  D.sandbox.FW.cross(D.sandbox.FW.gates[0], carD);     /* arrive Tysons side */
  carD.x = -2000; carD.z = 7450; ticks(D, 3);
  D.wanted.bustT = 1.5; ticks(D, 1);
  D.wanted.stars = 0; D.wanted.bustT = 0; ticks(D, 3);
  ok(F5D.state().job === null && bankOf(D) === bankD3 + 1800, 'busted at the destination — the run fails, nothing pays, cargo impounded');

  console.log('== story separation ==');
  const S = freshWorld(makeBroker(), true);
  ticks(S, 3);
  ok(S.sandbox.__ONLINE_F5.live() === false, 'story world: F5 never live');
  ok(S.sandbox.__ONLINE_F5.jobRows().length === 0, 'story world: no F5 rows on any board');
  const sCar = { x: 0, z: 0, ang: 0, speed: 25 };
  S.sandbox.FW.cross(S.sandbox.FW.gates[0], sCar);
  ok(S.FW.crossCalls[0].to.x === -1750 && S.sandbox.__ONLINE_F5.state().log.length === 0,
     'story world: crossings are the plain F1 path, F5 silent');
  ok(S.sandbox.__ONLINE_F5.state().err.length === 0, 'story world: no F5 errors idling');

  console.log('\nF5 HARNESS: ' + PASS + ' pass / ' + FAIL + ' fail');
  process.exit(FAIL ? 1 : 0);
})().catch(e => { console.log('HARNESS ERROR:', e && e.stack || e); process.exit(2); });
