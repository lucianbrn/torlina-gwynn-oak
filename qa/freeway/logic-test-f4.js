/* FREEWAY F4 logic harness — Online sync of the freeway layer
   (research/FREEWAY-ONLINE-DESIGN.md §7 Phase F4; §5.1/§5.2/§5.3/§4.6).
   Three layers, the F1/F2/F3 + P7 precedents:
   (1) PURE: the F4-PURE block extracted verbatim — convoy windowing
       (P5: 20 s, LOCKED #7), arrival spacing (~3 s of road per car),
       instance assignment, circular clock drift, interference
       geometry, the bust-hold guard.
   (2) CODEC + STATIC: the P7 codec now decodes 'fx'/'fw' and still
       rejects garbage; the F2/F3 stand-downs and the F1 gate/tow
       guards carry the F4-live condition and still contain their
       shipped ONL.active forms (story + solo Online unchanged).
   (3) SESSION: the byte-exact onlinejs..onlinep7 + onlinef4 blocks
       run in two (then three) independent vm worlds over a FAKE
       PeerJS broker (the P7 harness rig): host world-state adoption
       (occupancy + clock + checkpoint fact), convoy spacing in
       crossing order + window expiry, stop target-binding, the
       occupant arrest, host-validated interference -> shared BOLO ->
       the offender files on himself, a checkpoint run tainting
       nobody else, and disconnect-during-BUSTED resolving the bust
       BEFORE the teardown on both the leave path and the drop path.
   The two-real-machines screenshot pair is owner-side verification
   (Northern Front law) and is NOT claimed here. */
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
const srcs = ['onlinejs', 'onlinex1', 'onlinep1', 'onlinep2', 'onlinep3', 'onlinep4', 'onlinep5', 'onlinep6', 'onlinep7', 'onlinef4']
  .map(id => ({ id, src: extract(id) }));

let PASS = 0, FAIL = 0;
function ok(cond, name) { if (cond) { PASS++; console.log('  ok -', name); } else { FAIL++; console.log('  FAIL -', name); } }
const flush = () => new Promise(r => setTimeout(r, 5));

/* ================= (1) PURE ================= */
console.log('== F4-PURE: convoy, spacing, instances, clock, geometry, bust guard ==');
{
  const pm = html.match(/\/\*F4-PURE-BEGIN[\s\S]*?\*\/([\s\S]*?)\/\*F4-PURE-END\*\//);
  ok(!!pm, 'F4-PURE block found');
  const P = new Function('Math', 'JSON', pm[1] + '; return F4_P;')(Math, JSON);
  ok(P.CONVOY_MS === 20000 && P.SPACING_S === 3, 'P5 constants: 20 s window, ~3 s of road per car');
  const ev = [{ pid: 'a', gate: 'oak-tysons', at: 1000, inst: 'main' },
              { pid: 'b', gate: 'oak-tysons', at: 6000, inst: 'main' },
              { pid: 'c', gate: 'tysons-oak', at: 7000, inst: 'main' }];
  ok(P.convoyOf(ev, 'oak-tysons', 11000).length === 2, 'convoyOf: both same-gate crossings inside the window');
  ok(P.convoyOf(ev, 'oak-tysons', 21000).length === 2, 'convoyOf: exactly 20 s after the leader still convoys');
  ok(P.convoyOf(ev, 'oak-tysons', 21001).length === 1, 'convoyOf: 20 s + 1 ms after the leader — only the second car remains');
  ok(P.convoyOf(ev, 'oak-tysons', 500).length === 0, 'convoyOf: a future crossing never convoys backwards');
  ok(P.convoyOf(ev, 'tysons-oak', 8000).length === 1, 'convoyOf: gate id encodes direction (the reverse gate is its own convoy)');
  ok(P.spacing(0, 25) === 0 && P.spacing(1, 25) === 75 && P.spacing(2, 25) === 150, 'spacing: k x 3 s of road at arrival speed');
  ok(P.spacing(3, 0) === 0, 'spacing: zero speed, zero set-back');
  ok(P.instanceFor(ev, 'oak-tysons', 11000, 'me') === 'main', 'instanceFor: joins the in-window leader instance');
  ok(P.instanceFor(ev, 'oak-tysons', 99000, 'me') === 'main', 'instanceFor: outside the window -> the default instance');
  ok(P.clockDrift(1439, 1) === 2 && P.clockDrift(600, 900) === 300 && P.clockDrift(0, 720) === 720 && P.clockDrift(100, 100) === 0,
     'clockDrift: circular minutes across midnight');
  ok(P.ramHit(3.3, 5) === true && P.ramHit(3.5, 5) === false && P.ramHit(2, 4) === false && P.ramHit(2, 4.1) === true,
     'ramHit: contact inside 3.4 m only at speed');
  ok(P.blockHit(6.9, 0.4) === true && P.blockHit(7.1, 0) === false && P.blockHit(3, 2) === false,
     'blockHit: parked inside 7 m only when near-stationary');
  ok(P.bustHeld(0) === false && P.bustHeld(0.04) === false && P.bustHeld(1.5) === true && P.bustHeld(3) === true,
     'bustHeld: any real hold progress counts, jitter does not');
}

/* ================= (2) STATIC + CODEC ================= */
console.log('== static: guards, stand-downs, block presence ==');
{
  ok(html.indexOf('<script id="onlinef4">') >= 0, 'onlinef4 block present');
  const f2blk = extractBetween('FREEWAY F2 — AI STATE TROOPERS', 'end FREEWAY F2');
  ok(f2blk.indexOf('ONL.active') >= 0, 'F2 stand-down still keys on ONL.active (shipped form kept)');
  ok(f2blk.indexOf('__ONLINE_F4') >= 0 && f2blk.indexOf('f2StandDown') >= 0, 'F2 stand-down lifts only under F4-live');
  const f3blk = extractBetween('FREEWAY F3 — DUI CHECKPOINTS', 'end FREEWAY F3');
  ok(f3blk.indexOf('ONL.active') >= 0, 'F3 stand-down still keys on ONL.active (shipped form kept)');
  ok(f3blk.indexOf('__ONLINE_F4') >= 0 && f3blk.indexOf('f3StandDown') >= 0, 'F3 stand-down lifts only under F4-live');
  const fwGate = html.indexOf('F4 owns Online gate/instance semantics');
  ok(fwGate > 0 && html.slice(fwGate - 220, fwGate).indexOf('__ONLINE_F4') >= 0, 'F1 gate guard: Online gates open only under F4-live');
  const fwTow = html.indexOf('F4 owns Online rescue');
  ok(fwTow > 0 && html.slice(fwTow - 220, fwTow).indexOf('__ONLINE_F4') >= 0, 'F1 tow guard: Online rescue runs only under F4-live');
  ok(html.indexOf('window.__F4_ONMSG') >= 0, 'P7 handlers have the F4 inbound hook');
}

/* ---------------- fake PeerJS over a shared broker (the P7 rig) ---------------- */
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
    lastCross: null, crossCalls: [],
    regionAt(x, z) { return (x > -2600 && x < -1400 && z > 6800 && z < 8100) ? 'tysons' : 'oak'; },
    cross(g, c) { FW.crossCalls.push({ gate: g.id, to: g.to ? { x: g.to.x, z: g.to.z, ang: g.to.ang } : null, toS: (typeof g.toS === 'number') ? g.toS : null });
      FW.lastCross = { gate: g.id, at: Date.now(), identical: true };
      if (c && g.to) { c.x = g.to.x; c.z = g.to.z; } } };
  const F2 = { rotIdx: 0, rotT: 0, occ: { i95: [], i495: [] }, stop: null, units: [] };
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
  sandbox.clockMin = 600; sandbox.dayIdx = 3;
  sandbox.toast = t => toasts.push(t); sandbox.subLine = t => subs.push(t);
  sandbox.curCar = null;
  sandbox.makeCar = function (type, name, color, x, z, ang) {
    const c = car(name, x, z, null); c.type = type; c.ang = ang || 0; c.paint = paintOf(color);
    sandbox.__TORLINA__.cars.push(c); return c; };
  if (withPeer) sandbox.Peer = peerCtorFor(broker);
  vm.createContext(sandbox);
  srcs.forEach(({ id, src }) => vm.runInContext(src, sandbox, { filename: id }));
  return { sandbox, SAVE, P, cast, homeCar, phone, wanted, world, FW, F2, F3, toasts,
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
  if (name) W.SAVE.online.character.name = name;
  W.sandbox.__ONLINE.open(); W.tick(400); W.tick(400);
  W.sandbox.__ONLINE.skipIntro();
}

/* ================= (3) SESSION: two worlds over the fake broker ================= */
(async function main() {
  console.log('== codec: fx/fw validation through the shipped P7 codec ==');
  const broker0 = makeBroker();
  const W0 = freshWorld(broker0, true);
  const dec = W0.sandbox.__ONLINE_P7.codec.decode;
  const fx = dec({ t: 'fx', k: 'cross', eid: 'e1', gate: 'oak-tysons', region: 'tysons', stars: 2, inst: 'main' });
  ok(!!fx && fx.k === 'cross' && fx.gate === 'oak-tysons' && fx.stars === 2, 'fx cross decodes');
  ok(dec({ t: 'fx', k: 'admin', eid: 'e2' }) === null, 'fx with an unlisted kind is rejected');
  ok(dec({ t: 'fx', k: 'cross' }) === null, 'fx without an eid is rejected');
  ok(dec({ t: 'fx', k: 'cross', eid: 'e3', stars: 'six' }).stars === 0, 'fx with non-numeric stars clamps to 0, never crashes');
  const fw = dec({ t: 'fw', rot: 7, occ: { i95: ['i95-med1', 'i95-med2'] }, clk: 1400, day: 3, cp: { region: 'oak', site: 'oak-south', k9: 1 } });
  ok(!!fw && fw.rot === 7 && fw.occ.i95.length === 2 && fw.cp.site === 'oak-south', 'fw world-state decodes (occupancy + clock + checkpoint)');
  ok(dec({ t: 'fw', rot: 'x', occ: {}, clk: 1, day: 1 }) === null, 'fw with a non-numeric rotation is rejected');
  ok(dec({ t: 'hack' }) === null && dec(null) === null, 'the codec still rejects garbage after the F4 extension');

  console.log('== session: host authority, convoy, stops, interference, disconnect ==');
  const broker = makeBroker();
  const A = freshWorld(broker, true);   /* host */
  const B = freshWorld(broker, true);   /* guest */
  const C = freshWorld(broker, true);   /* second guest (drop-path) */
  const F4A = A.sandbox.__ONLINE_F4, F4B = B.sandbox.__ONLINE_F4, F4C = C.sandbox.__ONLINE_F4;
  ok(!!F4A && !!F4B, 'onlinef4 API present in both worlds');
  let T4 = 1000000;
  [A, B, C].forEach(W => W.sandbox.__ONLINE_F4.debug.setNow(() => T4));
  enterOnline(A, 'HostPlayer'); enterOnline(B, 'GuestPlayer'); enterOnline(C, 'ThirdPlayer');
  ok(F4B.live() === false, 'guest F4 is dark before any peer session (solo Online = shipped behaviour)');

  /* story/solo separation: a gate cross with no session is the plain F1 path */
  const soloCar = { x: 0, z: 0, ang: 0, speed: 25 };
  B.sandbox.FW.cross(B.sandbox.FW.gates[0], soloCar);
  ok(B.FW.crossCalls.length === 1 && B.FW.crossCalls[0].to.x === -1750, 'no session: crossing is unshifted, no convoy, no fx');
  ok(F4B.state().log.length === 0, 'no session: F4 logs nothing');

  const inv = A.sandbox.__ONLINE_P2.issueInvite();
  A.sandbox.__ONLINE_P7.host(); await flush();
  B.sandbox.__ONLINE_P7.join(inv.code); await flush(); await flush();
  C.sandbox.__ONLINE_P7.join(inv.code); await flush(); await flush();
  ok(A.sandbox.__ONLINE_P7.state().mode === 'hosting' && B.sandbox.__ONLINE_P7.state().mode === 'joined', 'host + two guests in session');
  ok(F4A.live() && F4B.live(), 'F4 live on host and guest once the peer session is up');

  /* --- §5.1 + §10.1: host world-state adoption --- */
  A.F2.occ = { i95: ['i95-med1', 'i95-med2'], i495: ['i495-med1'] }; A.F2.rotIdx = 7;
  A.sandbox.clockMin = 1400; A.F3.cp = { region: 'oak', site: { id: 'oak-south' }, plan: { k9: true }, phase: 'idle' };
  B.F2.occ = { i95: [], i495: [] }; B.F2.rotIdx = 0; B.sandbox.clockMin = 600;
  for (let i = 0; i < 6; i++) { A.tick(250); B.tick(250); }
  const bw = F4B.state().world;
  ok(!!bw && bw.rot === 7, 'guest adopted the host rotation index');
  ok(JSON.stringify(B.F2.occ) === JSON.stringify(A.F2.occ), 'guest post occupancy is the host\u2019s set (same occupied posts)');
  ok(B.sandbox.clockMin === 1400 && B.sandbox.dayIdx === 3, 'guest adopted the host session clock (§10.1)');
  ok(!!bw.cp && bw.cp.site === 'oak-south' && bw.cp.k9 === 1, 'guest sees the host\u2019s live checkpoint fact (same checkpoint, §4.6)');
  ok(F4B.state().err.length === 0 && F4A.state().err.length === 0, 'no F4 errors during world sync');

  const isoSnap = () => JSON.stringify({ a: A.SAVE.cash, ao: A.SAVE.online.cash, b: B.SAVE.cash, bo: B.SAVE.online.cash });
  const iso0 = isoSnap();

  /* --- §2.3 convoy: leader, follower at +5 s, expiry at +26 s --- */
  const carB = { x: -1200, z: 2300, ang: 0, speed: 25 };
  B.sandbox.curCar = carB;
  B.sandbox.FW.cross(B.sandbox.FW.gates[0], carB);
  ok(B.FW.crossCalls[1].to.x === -1750 && B.FW.crossCalls[1].to.z === 7450, 'convoy leader arrives unshifted');
  A.tick(250);
  ok(F4A.state().crosses.some(c => c.gate === 'oak-tysons'), 'leader crossing reached the host session table');
  T4 += 5000;
  const carA = { x: -1200, z: 2300, ang: 0, speed: 25 };
  A.sandbox.curCar = carA;
  A.sandbox.FW.cross(A.sandbox.FW.gates[0], carA);
  const aCall = A.FW.crossCalls[A.FW.crossCalls.length - 1];
  ok(aCall.to.x === -1675 && aCall.to.z === 7450, 'follower at +5 s arrives spaced 75 m back (1 x 3 s x 25 m/s), order preserved');
  const instA = F4A.state().instances.tysons || {};
  ok(Object.keys(instA).length >= 1, 'destination instance recorded for the convoy arrival');
  T4 += 26000;
  const carA2 = { x: -1200, z: 2300, ang: 0, speed: 25 };
  A.sandbox.FW.cross(A.sandbox.FW.gates[0], carA2);
  const aCall2 = A.FW.crossCalls[A.FW.crossCalls.length - 1];
  ok(aCall2.to.x === -1750, 'crossing 26 s after the convoy: window expired — default instance, no set-back');
  /* the g4 arc gate spaces along its arc (toS), not its transform */
  const carG = { x: -3400, z: 7000, ang: 0, speed: 25 };
  B.sandbox.FW.cross(B.sandbox.FW.gates[1], carG);           /* B leads on tysons-vienna */
  T4 += 4000;
  A.sandbox.FW.cross(A.sandbox.FW.gates[1], carG);
  const aG = A.FW.crossCalls[A.FW.crossCalls.length - 1];
  ok(aG.toS === 3300 - 75, 'g4 convoy follower set back 75 m along the arc (toS)');

  /* --- §3.5 relay: a wanted crossing files the description in the destination pocket --- */
  B.wanted.stars = 3;
  const carB2 = { x: -1200, z: 2300, ang: 0, speed: 25 };
  B.sandbox.FW.cross(B.sandbox.FW.gates[0], carB2);
  A.tick(250);
  const boloA = F4A.state().bolos.find(b => b.why === 'gate' && b.region === 'tysons');
  ok(!!boloA && boloA.stars === 3, 'host relay table: the wanted crosser\u2019s description is warm in the destination region');
  ok(A.wanted.stars === 0, 'the relay moves data, never heat: host stars untouched by the guest\u2019s crossing');
  B.wanted.stars = 0;

  /* --- §5.3: a stop binds only the stopped car --- */
  B.F2.stop = { phase: 'talk', branch: null, unit: { c: { x: 500, z: 500 } } };
  B.sandbox.curCar = { x: 510, z: 500, ang: 0, speed: 0 };
  B.tick(250);
  const bId = B.sandbox.__ONLINE_P7.state().myId;
  ok(!!F4A.state().stops[bId], 'host session table: the guest\u2019s stop is a shared world fact');
  ok(A.F2.stop === null && A.wanted.stars === 0, 'host unaffected by the guest\u2019s stop (target-only binding)');

  /* --- §5.3 occupant: riding along with stars = arrested on your own profile --- */
  A.P.x = 510; A.P.z = 500; A.setInCar(null); A.wanted.stars = 2;
  A.tick(100);                                    /* host state broadcast -> guest sees the occupant */
  B.F2.stop.branch = 'arrest-wanted';
  B.tick(250);
  ok(A.wanted.busts.length === 1 && A.wanted.busts[0].stars === 2, 'occupant with stars arrested on his own profile at the plate/face check');
  ok(A.wanted.busts[0].modeAtCall === 'hosting', 'occupant arrest resolved inside the live session');
  A.wanted.stars = 0;

  /* --- §5.3 interference: ram the trooper -> host validates -> shared BOLO -> offender files --- */
  const aCar = A.fakeCar(9, 500, 500); aCar.speed = 30;
  A.P.x = 500; A.P.z = 500; A.setInCar(aCar.name);
  A.tick(100);                                    /* guest now sees the host car on top of its trooper */
  B.tick(250);                                    /* guest claims; host validates + broadcasts shared */
  A.tick(250); B.tick(250);
  ok(A.wanted.stars === 2 && A.wanted.knowledge === 'identified' &&
     !!A.wanted.incident && A.wanted.incident.crimes.indexOf('reckless') >= 0,
     'interferer filed on his own profile (witnessed at zero range, the f2Run pattern)');
  ok(F4A.state().links.length === 1 && F4B.state().links.length === 1, 'shared BOLO link recorded on both clients');
  ok(B.wanted.stars === 0, 'the stopped driver\u2019s heat is untouched by the interference against his stop');
  A.setInCar(null);

  /* --- §4.6: running a checkpoint taints nobody else --- */
  B.F2.stop = null; B.tick(250);                  /* release the stop first */
  B.F3.cp = { region: 'oak', site: { id: 'oak-south' }, plan: { k9: false }, phase: 'committed' };
  B.tick(250);
  B.F3.cp = null; B.wanted.stars = 3;
  B.tick(250);
  ok(F4A.state().log.some(e => e.kind === 'checkpoint-run'), 'checkpoint run filed as a session event on the runner');
  ok(A.wanted.stars === 2, 'bystander heat unchanged by the checkpoint run (only the runner pays)');
  B.wanted.stars = 0;

  /* --- §5.2 disconnect during the BUSTED hold: leave path resolves first --- */
  B.wanted.stars = 3; B.wanted.bustT = 1.6;
  B.sandbox.__ONLINE_P7.leave();
  ok(B.wanted.busts.length === 1 && B.wanted.busts[0].stars === 3, 'leave during the hold: the bust resolved (fine path ran on 3 stars)');
  ok(B.wanted.busts[0].modeAtCall === 'joined', 'the bust resolved BEFORE the disconnect completed (still joined at resolution)');
  ok(B.sandbox.__ONLINE_P7.state().mode === 'off', '...and only then did the session end');
  ok(F4B.state().log.some(e => e.kind === 'bust-resolved-before-disconnect'), 'session log carries the disconnect-bust assertion');

  /* --- §5.2 disconnect during the hold: drop path (host leaves) --- */
  C.wanted.stars = 4; C.wanted.bustT = 2.0;
  C.tick(250);                                    /* guard poll arms: prevMode=joined, prevBustT=2.0 */
  A.sandbox.__ONLINE_P7.leave();                  /* host leaves -> C is dropped */
  await flush();
  ok(C.sandbox.__ONLINE_P7.state().mode === 'off', 'guest dropped by the host leaving');
  C.tick(250);
  ok(C.wanted.busts.length === 1 && C.wanted.busts[0].stars === 4, 'drop during the hold: the bust still resolved — disconnect is not an escape');

  /* --- save isolation across the whole F4 session --- */
  ok(isoSnap() === iso0, 'save isolation: no F4 flow moved either purse');

  /* --- story-mode separation: a world that never enters Online --- */
  const D = freshWorld(makeBroker(), true);
  ok(D.sandbox.__ONLINE_F4.live() === false, 'story world: F4 never live');
  const dCar = { x: 0, z: 0, ang: 0, speed: 25 };
  D.sandbox.FW.cross(D.sandbox.FW.gates[0], dCar);
  ok(D.FW.crossCalls[0].to.x === -1750 && D.sandbox.__ONLINE_F4.state().log.length === 0,
     'story world: crossings are the plain F1 path, F4 silent');

  console.log('\nF4 HARNESS: ' + PASS + ' pass / ' + FAIL + ' fail');
  process.exit(FAIL ? 1 : 0);
})().catch(e => { console.log('HARNESS ERROR:', e && e.stack || e); process.exit(2); });
