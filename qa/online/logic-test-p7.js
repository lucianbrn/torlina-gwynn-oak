/* Node logic tests for the GTA DMV ONLINE PHASE 7 block (multiplayer,
   Option A — PeerJS spike). Loads the byte-exact onlinejs + onlinex1 +
   onlinep1..p7 blocks from the built index.html, in browser order,
   against the sanctioned window surface — with a FAKE PeerJS (injected
   as window.Peer) whose broker is shared between two independent game
   worlds, so host/joiner run the REAL state machine against each other
   in-process: create → join → state sync → car sync → crime/BOLO →
   save isolation → malformed-input rejection → host-leave fallback.
   Also: pure codec round-trip + validation + rate limiting (extracted
   between the P7_CODEC markers), session-label honesty in both modes,
   and the graceful-absence path (no Peer at all). */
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
const srcs = ['onlinejs', 'onlinex1', 'onlinep1', 'onlinep2', 'onlinep3', 'onlinep4', 'onlinep5', 'onlinep6', 'onlinep7']
  .map(id => ({ id, src: extract(id) }));
const codecSrc = extractBetween('/*__P7_CODEC_START__*/', '/*__P7_CODEC_END__*/');

let PASS = 0, FAIL = 0;
function ok(cond, name) { if (cond) { PASS++; console.log('  ok -', name); } else { FAIL++; console.log('  FAIL -', name); } }
const flush = () => new Promise(r => setTimeout(r, 5));

/* ---------------- fake PeerJS over a shared broker ---------------- */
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

/* ---------------- DOM / THREE stubs ---------------- */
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
  const DT = 1766000000000;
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
  const wanted = { stars: 0, bustT: 0, knowledge: 'clean', profile: null,
    state() { return { stars: this.stars, bustT: this.bustT, knowledge: this.knowledge, profile: this.profile, completeness: 0, match: 0, searchArea: null, pursuers: [], callsActive: 0, losT: 0 }; },
    crime() {}, clear() { this.stars = 0; this.knowledge = 'clean'; this.profile = null; } };
  const world = new G3();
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
  sandbox.__seatCar = c => { if (c.g && c.g.position) c.g.position.set(c.x, 0, c.z); };
  sandbox.curCar = null;
  sandbox.makeCar = function (type, name, color, x, z, ang) {
    const c = car(name, x, z, null); c.type = type; c.ang = ang || 0; c.paint = paintOf(color);
    sandbox.__TORLINA__.cars.push(c); return c; };
  if (withPeer) sandbox.Peer = peerCtorFor(broker);
  vm.createContext(sandbox);
  srcs.forEach(({ id, src }) => vm.runInContext(src, sandbox, { filename: id }));
  return { sandbox, SAVE, P, cast, homeCar, phone, wanted, world,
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

/* ================= codec: pure round-trip + validation ================= */
console.log('== codec: round-trip, validation, rate limit ==');
{
  const sb = { console, JSON, Math, Object, Array, String, Number, Boolean, RegExp, Error };
  vm.createContext(sb);
  vm.runInContext(codecSrc, sb, { filename: 'p7-codec' });
  ok(sb.p7CodeOk('DMV-ABC234') === true, 'valid invite code accepted');
  ok(sb.p7CodeOk('DMV-ABC12') === false && sb.p7CodeOk('DMV-IO1234') === false && sb.p7CodeOk('DMV-ABC123') === false && sb.p7CodeOk(42) === false,
    'malformed codes rejected (length / excluded letters incl. 1 / prefix / type)');
  ok(sb.p7PeerId('DMV-ABC234') === 'gtdmv1-dmvabc234', 'peer id derives from the invite code');
  const snap = { x: 12.345, z: -56.789, a: 1.234, sp: 8.88, gait: 'run', w: 3, name: 'Host', lane: 'hustler', outfit: 'Base Fit',
    car: { ty: 'coupe', nm: 'Sultan', col: 0x9b1b22, x: 12.3, z: -56.7, a: 1.2, sp: 9.5, dmg: 42 } };
  const enc = sb.p7EncodeState(snap);
  const dec = sb.p7Decode(enc);
  ok(dec && dec.t === 'state' && dec.x === 12.35 && dec.z === -56.79 && dec.w === 3 && dec.gait === 'run' &&
     dec.car && dec.car.ty === 'coupe' && dec.car.col === 0x9b1b22 && dec.car.dmg === 42, 'state round-trips through encode/decode');
  const decStr = sb.p7Decode(JSON.stringify(enc));
  ok(decStr && decStr.x === dec.x && decStr.car.nm === 'Sultan', 'string-encoded state decodes identically');
  ok(sb.p7Decode(null) === null && sb.p7Decode(42) === null && sb.p7Decode({}) === null &&
     sb.p7Decode({ t: 'hack' }) === null && sb.p7Decode('not json') === null, 'garbage inputs decode to null');
  ok(sb.p7Decode({ t: 'state', x: 'evil', z: 0, a: 0, sp: 0 }) === null, 'string coordinate rejected');
  ok(sb.p7Decode({ t: 'state', x: NaN, z: 0, a: 0, sp: 0 }) === null, 'NaN coordinate rejected');
  const clamped = sb.p7Decode({ t: 'state', x: 999999, z: -999999, a: 0, sp: 9999, w: 99 });
  ok(clamped && clamped.x === 20000 && clamped.z === -20000 && clamped.sp === 140 && clamped.w === 6, 'out-of-range values clamped to world caps');
  ok(sb.p7Decode('x'.repeat(5000)) === null, 'oversized string message rejected (>4 KB)');
  const bigObj = { t: 'state', x: 0, z: 0, a: 0, sp: 0, name: 'n'.repeat(5000) };
  ok(sb.p7Decode(bigObj) === null, 'oversized object message rejected (>4 KB serialized)');
  const crime = sb.p7Decode({ t: 'crime', x: 10, z: 20, stars: 4, name: 'Jo', desc: { outfit: 'Red jacket', vehicle: 'Sultan', weapon: 'glock19' } });
  ok(crime && crime.stars === 4 && crime.desc.weapon === 'glock19', 'crime event decodes with descriptor lines');
  ok(sb.p7Decode({ t: 'crime', x: 10, z: 20, stars: 'six' }) === null, 'crime with non-numeric stars rejected');
  const b = { tokens: 40, last: 1000 };
  let allowed = 0; for (let i = 0; i < 60; i++) if (sb.p7RateOk(b, 1000)) allowed++;
  ok(allowed === 40, 'rate bucket allows exactly the burst allowance, then drops');
  ok(sb.p7RateOk(b, 2000) === true, 'rate bucket refills over time');
}

/* ================= two worlds: host + joiner over the fake broker ================= */
(async function main() {
  console.log('== session: create → join → sync → crime → isolation → host leave ==');
  const broker = makeBroker();
  const A = freshWorld(broker, true);   /* host */
  const B = freshWorld(broker, true);   /* joiner */
  const P7A = A.sandbox.__ONLINE_P7, P7B = B.sandbox.__ONLINE_P7;
  ok(!!P7A && !!P7B, 'onlinep7 API present in both worlds');
  enterOnline(A, 'HostPlayer');
  enterOnline(B, 'JoinPlayer');
  ok(A.sandbox.__ONLINE.state().active && B.sandbox.__ONLINE.state().active, 'both worlds in Online');
  ok(P7A.label().indexOf('local-single-session') === 0, 'solo label is honest before hosting');
  ok(P7A.state().transport === 'local-single-session', 'transport starts local-single-session');

  const inv = A.sandbox.__ONLINE_P2.issueInvite();
  ok(inv.ok && /^DMV-/.test(inv.code), 'host invite code issued: ' + inv.code);
  const hr = P7A.host();
  ok(hr.ok, 'host() accepted');
  await flush();
  ok(P7A.state().mode === 'hosting', 'host mode = hosting after broker open');
  ok(P7A.label().indexOf('HOST') > 0 && P7A.label().indexOf('no host migration') > 0, 'host label is honest (authority + no migration)');
  ok(P7A.state().transport === 'peer-session-host', 'transport updated to peer-session-host');

  const jr = P7B.join(inv.code);
  ok(jr.ok, 'join() accepted with the host code');
  await flush(); await flush();
  ok(P7B.state().mode === 'joined', 'joiner mode = joined after welcome');
  ok(P7B.state().count === 2 && P7A.state().count === 2, 'both sides count 2 players');
  ok(P7B.label().indexOf('joined HostPlayer') >= 0, 'joiner label names the host');
  ok(P7B.state().transport === 'peer-session-joiner', 'joiner transport updated');

  /* --- state sync: host moves, joiner renders --- */
  A.P.x = 120; A.P.z = -40; A.P.angle = 1.5;
  A.tick(100);
  let pls = P7B.state().players;
  ok(pls.length === 1 && pls[0].name === 'HostPlayer' && Math.abs(pls[0].x - 120) < 0.01 && Math.abs(pls[0].z + 40) < 0.01,
    'host position replicated to the joiner');
  P7B.debug.step();
  ok(P7B.state().players[0].hasAvatar === true, 'joiner built a rendered avatar for the host');
  ok(B.world.children.length >= 1, 'avatar group added to the joiner world root');

  /* --- car sync: joiner drives, host renders the car --- */
  const bCar = B.fakeCar(1, 30, 30); B.P.x = 30; B.P.z = 30; B.setInCar(bCar.name);
  B.tick(100);
  pls = P7A.state().players;
  ok(pls.length === 1 && pls[0].name === 'JoinPlayer' && pls[0].inCar === true, 'joiner car state replicated to the host');
  P7A.debug.step();
  const remoteCar = A.sandbox.__TORLINA__.cars.find(c => c.__p7remote);
  ok(!!remoteCar && remoteCar.locked === true && remoteCar.name === bCar.name, 'host spawned the remote car via makeCar, marked + locked');
  B.setInCar(null);
  B.tick(100); P7A.debug.step();
  ok(!A.sandbox.__TORLINA__.cars.find(c => c.__p7remote), 'remote car removed when the joiner steps out');

  /* --- crime event → BOLO data only --- */
  const aBank0 = A.sandbox.__ONLINE_P1.state().bank, aStars0 = A.wanted.stars;
  B.wanted.stars = 3; B.wanted.profile = { outfitDesc: { fit: 'red jacket' }, vehicleDesc: { name: 'Test Car 1' }, weaponDesc: { def: 'glock19' } };
  B.tick(100); B.tick(100);
  ok(P7A.state().bolos.length === 1 && P7A.state().bolos[0].from === 'JoinPlayer' && P7A.state().bolos[0].stars === 3,
    'joiner crime arrived at the host as BOLO data');
  ok(A.wanted.stars === aStars0, 'host wanted level untouched by the remote crime (no framing)');
  B.wanted.stars = 0; B.wanted.profile = null;

  /* --- save isolation: remote input cannot move money/rank/property --- */
  const iso = () => JSON.stringify({ cash: A.SAVE.online.cash, bank: A.sandbox.__ONLINE_P1.state().bank,
    rp: A.sandbox.__ONLINE_P1.state().rp, rank: A.sandbox.__ONLINE_P1.state().rank,
    props: (A.SAVE.online.x1 ? A.SAVE.online.x1.properties.length : 0), story: A.SAVE.cash });
  const before = iso();
  P7A.debug.feed({ t: 'state', x: 1, z: 2, a: 0, sp: 0, name: 'Ghost', lane: 'ghost', w: 6, car: null });
  P7A.debug.feed({ t: 'crime', x: 0, z: 0, stars: 6, name: 'Ghost', desc: { outfit: 'x', vehicle: 'y', weapon: 'z' } });
  ok(iso() === before, 'save isolation: bank/rank/cash/properties identical after remote messages');
  /* note: live SAVE.cash is the ONLINE purse while Online is active
     (shipped purse-swap) — the story-purse sentinel is asserted on
     exit at the end of the session flow */

  /* --- malformed input through the live handlers --- */
  const nPls = P7A.state().players.length;
  P7A.debug.feed('x'.repeat(6000));
  P7A.debug.feed({ t: 'state', x: {}, z: [], a: null, sp: undefined });
  P7A.debug.feed({ t: 'admin', grant: 1000000 });
  P7A.debug.feed(null); P7A.debug.feed(12345);
  ok(P7A.state().players.length === nPls && iso() === before, 'malformed/oversized/admin inputs dropped, state unchanged');

  /* --- joiner leaves cleanly, then host leaves → joiner fallback --- */
  const C = freshWorld(broker, true);
  const P7C = C.sandbox.__ONLINE_P7;
  enterOnline(C, 'ThirdPlayer');
  P7C.join(inv.code); await flush(); await flush();
  ok(P7A.state().count === 3, 'third player joined (3/4)');
  P7C.leave(); await flush();
  ok(P7A.state().count === 2, 'host roster drops the leaver');
  P7A.leave();
  await flush();
  ok(P7B.state().mode === 'off' && P7B.state().players.length === 0, 'host leave ends the session for the joiner — clean fallback to local');
  ok(P7B.state().note.indexOf('host left') >= 0 || P7B.state().note.indexOf('Host left') >= 0 || /host/i.test(P7B.state().note),
    'joiner gets an honest host-left note');
  ok(P7B.label().indexOf('local-single-session') === 0 && P7B.state().transport === 'local-single-session',
    'joiner label + transport restored to local after fallback');
  B.sandbox.__ONLINE.exit();
  ok(B.SAVE.cash === 777, 'joiner story purse sentinel intact (777) after the whole session + Online exit');
  A.sandbox.__ONLINE.exit();
  ok(A.SAVE.cash === 777, 'host story purse sentinel intact (777) after the whole session + Online exit');

  /* --- session cap: 4 total, 5th refused --- */
  console.log('== session cap ==');
  const broker2 = makeBroker();
  const H = freshWorld(broker2, true); enterOnline(H, 'CapHost');
  const code2 = H.sandbox.__ONLINE_P2.issueInvite().code;
  H.sandbox.__ONLINE_P7.host(); await flush();
  const joiners = [];
  for (let i = 0; i < 3; i++) { const W = freshWorld(broker2, true); enterOnline(W, 'CapJoin' + i);
    W.sandbox.__ONLINE_P7.join(code2); await flush(); await flush(); joiners.push(W); }
  ok(H.sandbox.__ONLINE_P7.state().count === 4, 'session fills to the cap of 4');
  const W5 = freshWorld(broker2, true); enterOnline(W5, 'CapFifth');
  W5.sandbox.__ONLINE_P7.join(code2); await flush(); await flush();
  ok(W5.sandbox.__ONLINE_P7.state().mode !== 'joined', 'fifth player refused (session full)');
  ok(H.sandbox.__ONLINE_P7.state().count === 4, 'cap holds at 4 after the refused join');

  /* --- bad codes + own code --- */
  const W6 = freshWorld(broker2, true); enterOnline(W6, 'Solo');
  ok(W6.sandbox.__ONLINE_P7.join('DMV-BAD!!').ok === false, 'garbage join code rejected locally');
  ok(W6.sandbox.__ONLINE_P7.join('nope').ok === false, 'non-code join rejected locally');

  /* --- graceful absence: no Peer at all --- */
  console.log('== graceful absence ==');
  const N = freshWorld(makeBroker(), false);
  enterOnline(N, 'NoPeer');
  const P7N = N.sandbox.__ONLINE_P7;
  const nh = P7N.host();
  ok(nh.ok === true, 'host() with no Peer library does not throw (async load path)');
  const scriptEl = N.head.children[N.head.children.length - 1];
  ok(scriptEl && /assets\/peerjs\.min\.js/.test(scriptEl.src || ''), 'PeerJS loads lazily, vendored asset first, only on demand');
  /* fail every source in turn (vendored, then CDN fallback) */
  for (let i = 0; i < 3 && P7N.state().loadState !== 'failed'; i++) {
    const el = N.head.children[N.head.children.length - 1];
    if (el && el.onerror) el.onerror();
  }
  ok(P7N.state().loadState === 'failed' && P7N.state().mode === 'off', 'library load failure lands in an honest unavailable state');
  ok(P7N.label().indexOf('multiplayer unavailable') > 0, 'label admits multiplayer is unavailable, solo unaffected');
  ok(N.sandbox.__ONLINE.state().active === true, 'Online itself still active with multiplayer unavailable');

  console.log('\nPHASE 7 HARNESS: ' + PASS + ' passed, ' + FAIL + ' failed');
  process.exit(FAIL ? 1 : 0);
})().catch(e => { console.error('HARNESS ERROR', e); process.exit(2); });
