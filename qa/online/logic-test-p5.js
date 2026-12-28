/* Node logic tests for the GTA DMV ONLINE PHASE 5 block (officer duty + profile). Loads
   the byte-exact onlinejs + onlinex1 + onlinep1 +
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
const p5Src = extract('onlinep5');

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
  const rndCtl = { queue: [], fallback: 0.5 };
  const MathShim = Object.create(Math);
  MathShim.random = () => rndCtl.queue.length ? rndCtl.queue.shift() : rndCtl.fallback;
  const wanted = { stars: 0, bustT: 0, knowledge: 'clean',
    state() { return { stars: this.stars, bustT: this.bustT, knowledge: this.knowledge, profile: null, completeness: 0, match: 0, searchArea: null, pursuers: [], callsActive: 0, losT: 0 }; },
    crime() {}, clear() { this.stars = 0; this.knowledge = 'clean'; } };
  const sandbox = {
    console, JSON, Math: MathShim, Date, Object, Array, String, Number, Boolean, RegExp, Error,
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
  sandbox.__WANTED = wanted;
  vm.createContext(sandbox);
  vm.runInContext(onlSrc, sandbox, { filename: 'onlinejs' });
  vm.runInContext(x1Src, sandbox, { filename: 'onlinex1' });
  vm.runInContext(p1Src, sandbox, { filename: 'onlinep1' });
  vm.runInContext(p2Src, sandbox, { filename: 'onlinep2' });
  vm.runInContext(p3Src, sandbox, { filename: 'onlinep3' });
  vm.runInContext(p4Src, sandbox, { filename: 'onlinep4' });
  vm.runInContext(p5Src, sandbox, { filename: 'onlinep5' });
  return { sandbox, SAVE, P, cast, homeCar, starter, phone, combat, fire, wanted, rndCtl,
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


function registerOfficer(W, dept) {
  const P1 = W.sandbox.__ONLINE_P1, X1 = W.sandbox.__ONLINE_X1;
  P1.awardRP(250, 'test'); /* rank 3 — clears the Rank 2 academy gate */
  const r = X1.register(dept || 'bcopd');
  if (!r.ok) throw new Error('register failed: ' + JSON.stringify(r));
  ['radio', 'stop', 'suspect', 'search', 'assess'].forEach(id => {
    const m = X1.completeModule(id);
    if (!m.ok) throw new Error('module ' + id + ' failed: ' + JSON.stringify(m));
  });
  return X1.state().police;
}
function bank(W) { return W.SAVE.online.bank | 0; }
function rp(W) { return W.sandbox.__ONLINE_P1.state().rp | 0; }

/* ================= WORLD A: duty gates, reskin, transfers, salary ================= */
console.log('== world A: duty rules, reskin reversal, transfers, salary caps ==');
{
  const W = freshWorld();
  const ON = W.sandbox.__ONLINE, X1 = W.sandbox.__ONLINE_X1, P1 = W.sandbox.__ONLINE_P1, P5 = W.sandbox.__ONLINE_P5;
  ok(!!P5, 'onlinep5 API present');
  ok(W.SAVE.cash === 777, 'story purse sentinel intact before Online entry (777)');
  enterOnline(W);
  ok(ON.state().active === true, 'Online active after entry');
  ON.skipIntro();
  let r = P5.setDuty(true);
  ok(!r.ok && r.why === 'unregistered', 'duty refused while unregistered');
  const pol = registerOfficer(W, 'bcopd');
  ok(pol.status === 'REGISTERED' && pol.department === 'bcopd', 'academy completed — REGISTERED with Baltimore County PD');
  r = P5.setDuty(true);
  ok(r.ok && P5.state().duty.on === true, 'on duty via p5 (gate hook passes)');
  ok(W.sandbox.document.body._cls.has('onl-duty'), 'police reskin applied (body.onl-duty)');
  ok(W.el('onlp5Chip') && W.el('onlp5Chip').style.display === 'block', 'duty chip visible on duty');
  r = P5.setDuty(false);
  ok(!r.ok && r.why === 'cooldown', 'immediate duty-off refused: 60 s switch cooldown');
  P5.debug.advance(61000);
  r = P5.setDuty(false);
  ok(r.ok && P5.state().duty.on === false, 'off duty after cooldown');
  ok(!W.sandbox.document.body._cls.has('onl-duty'), 'reskin fully reversed on duty-off (class removed)');
  ok(W.el('onlp5Chip').style.display === 'none', 'duty chip hidden off duty');
  r = P5.transfer('fcpd');
  ok(r.ok && X1.state().police.department === 'fcpd', 'department transfer to Fairfax County PD');
  r = P5.transfer('vsp');
  ok(!r.ok && r.why === 'cooldown', 'second transfer refused: 24 h cooldown');
  /* wanted gates */
  W.wanted.stars = 3;
  P5.debug.advance(61000);
  W.tick(1000); /* differ sees the live report */
  r = P5.setDuty(true);
  ok(!r.ok && r.why === 'wanted', 'duty refused while wanted');
  W.wanted.stars = 0;
  W.tick(1000); /* differ stamps the clear */
  ok(P5.state().profile.score === -2, 'profile: 3-star free-roam report applied -2 (V8 table)');
  r = P5.setDuty(true);
  ok(!r.ok && r.why === 'wanted-block', 'duty blocked 10 min after wanted cleared');
  P5.debug.advance(600001);
  r = P5.setDuty(true);
  ok(r.ok && P5.state().duty.on === true, 'on duty after post-wanted block expires');
  /* salary: 900 slow ticks = 15 min of duty = one $1,000 block */
  const b0 = bank(W);
  for (let i = 0; i < 900; i++) W.tick(1000);
  ok(bank(W) === b0 + 1000, 'patrol salary: exactly one $1,000 block after 15 min on duty');
  ok(P5.state().duty.hourSums.salary === 1000, 'salary hour-sum tracks the block (cap $4,000/hr)');
  ON.exit();
  ok(W.SAVE.cash === 777, 'story purse sentinel intact after exit (777 in, 777 out)');
}

/* ================= WORLD B: stops, citations, arrest, dispatch, BOLO ================= */
console.log('== world B: stop/cite/arrest validation, dispatch call, BOLO hunt ==');
{
  const W = freshWorld();
  const X1 = W.sandbox.__ONLINE_X1, P1 = W.sandbox.__ONLINE_P1, P5 = W.sandbox.__ONLINE_P5;
  enterOnline(W);
  P1.earn(5000000, 'test fund');
  registerOfficer(W, 'bcopd');
  let r = P5.setDuty(true);
  ok(r.ok, 'on duty');
  const marcus = W.cast.find(n => n.name === 'Marcus');
  W.P.x = marcus.curX; W.P.z = marcus.curZ;
  r = P5.startStop(marcus);
  ok(r.ok && r.basis === null, 'free stop of an unflagged NPC: no basis');
  r = P5.cite();
  ok(!r.ok && r.why === 'no-basis', 'citation refused without a basis (V7 validation)');
  r = P5.arrest();
  ok(!r.ok && r.why === 'no-basis', 'arrest refused without a basis');
  ok(P5.state().duty.stats.invalid === 2, 'both baseless attempts logged as invalid');
  r = P5.warn();
  ok(r.ok && P5.state().enc === null && P5.state().duty.stats.warnings === 1, 'warning resolves the stop');
  ok(P5.state().profile.score === 0, 'no profile credit for a basis-less warning');
  /* dispatch call end-to-end */
  const call = P5.genCall();
  ok(!!call && call.prio === 'P3', 'dispatch call generated (vehicle theft, P3 by star table)');
  const suspect = W.cast.find(n => n.__p5 && n.__p5.callId === call.id);
  ok(!!suspect, 'call has a real suspect NPC in the world');
  r = P5.acceptCall(call.id);
  ok(r.ok && P5.state().calls.find(c => c.id === call.id).status === 'accepted', 'call accepted (90 s reservation)');
  W.P.x = suspect.curX; W.P.z = suspect.curZ;
  r = P5.startStop(suspect);
  ok(r.ok && r.basis === 'incident', 'call suspect stop carries an incident basis');
  const b0 = bank(W), rp0 = rp(W);
  r = P5.arrest();
  ok(r.ok && r.stage === 'restraint', 'arrest begins restraint (compliant roll)');
  for (let i = 0; i < 14; i++) W.tick(250);
  ok(P5.state().enc && P5.state().enc.stage === 'cuffed', 'restraint completes at 3 s — cuffed');
  W.P.x = -38; W.P.z = -700; /* walk the prisoner to the precinct (REGION WAVE: Windsor Mill Rd) */
  for (let i = 0; i < 300 && P5.state().enc; i++) W.tick(250);
  ok(P5.state().enc === null, 'escort reached the precinct — booked');
  ok(P5.state().duty.stats.arrests === 1, 'arrest recorded');
  ok(P5.state().calls.find(c => c.id === call.id).status === 'resolved', 'dispatch call resolved by the booking');
  ok(bank(W) === b0 + 650, 'pay exact: $400 arrest + $250 call resolution to bank');
  ok(rp(W) === rp0 + 250, 'RP exact: 150 arrest + 100 call via awardRP');
  /* BOLO: witness report -> descriptors + search area, NO marker */
  r = P5.reportBolo();
  ok(r.ok, 'BOLO report requested (witness call in progress)');
  P5.debug.advance(7000); W.tick(1000);
  const bolo = P5.state().bolo;
  ok(!!bolo && bolo.status === 'open', 'BOLO posted after the witness call');
  ok(bolo.marker === null && !('suspectName' in bolo), 'BOLO carries NO marker and NO suspect identity');
  ok(bolo.desc && typeof bolo.desc.outfit === 'string' && bolo.area.r === 110, 'BOLO = description + search area only');
  const mm = { canvas: { id: 'minimap' }, save() {}, restore() {}, beginPath() {}, arc() {}, stroke() {}, fill() {} };
  W.sandbox.__GTJ_RADAR(mm, 0, 0, 0, 100, 0.1);
  const radar = P5.state().radar;
  ok(radar.length >= 1 && radar.every(c => c.kind === 'search-area'), 'radar layer draws search-area circles only — no blips');
  const bSuspect = W.cast.find(n => n.__p5 && n.__p5.role === 'bolo');
  const decoy = W.cast.find(n => n.__p5 && n.__p5.role === 'decoy');
  ok(!!bSuspect && !!decoy, 'BOLO suspect and a decoy are in the world');
  r = P5.checkSuspect(decoy);
  ok(r.ok && r.match === 'partial', 'decoy checks as partial match (outfit only)');
  W.P.x = decoy.curX; W.P.z = decoy.curZ;
  P5.startStop(decoy);
  r = P5.arrest();
  ok(!r.ok && r.why === 'no-basis', 'arresting the decoy refused — no basis');
  ok(P5.state().duty.reviewFlags === 1, 'third baseless attempt in 15 min raised a review flag');
  P5.warn();
  r = P5.checkSuspect(bSuspect);
  ok(r.ok && r.match === 'full', 'real suspect checks as a full descriptor match');
  W.P.x = bSuspect.curX; W.P.z = bSuspect.curZ;
  const b1 = bank(W), rp1 = rp(W);
  r = P5.startStop(bSuspect);
  ok(r.ok && r.basis === 'bolo', 'stop after a full check carries the BOLO basis');
  P5.arrest();
  for (let i = 0; i < 14; i++) W.tick(250);
  ok(P5.state().enc && P5.state().enc.stage === 'cuffed', 'BOLO suspect cuffed');
  r = P5.callTransport();
  ok(r.ok, 'transport unit called');
  P5.debug.advance(130000); W.tick(250);
  ok(P5.state().enc === null && P5.state().duty.stats.boloArrests === 1, 'transport booking completes the BOLO arrest');
  ok(bank(W) === b1 + 1000, 'pay exact: $400 arrest + $600 BOLO bonus');
  ok(rp(W) === rp1 + 400, 'RP exact: 150 arrest + 250 BOLO');
  ok(P5.state().bolo.status === 'resolved', 'BOLO resolved');
  W.sandbox.__ONLINE.exit();
  ok(W.SAVE.cash === 777, 'story purse sentinel intact after exit (777 in, 777 out)');
}

/* ================= WORLD C: playable jail + Criminal Profile ================= */
console.log('== world C: bust -> jail sentence, weights, bail; profile rules ==');
{
  const W = freshWorld();
  const P1 = W.sandbox.__ONLINE_P1, P5 = W.sandbox.__ONLINE_P5;
  enterOnline(W);
  W.sandbox.__ONLINE.skipIntro(); /* genuine free-roam context for the profile differ */
  P1.earn(500000, 'test fund');
  W.P.x = -38; W.P.z = -700;
  W.wanted.stars = 4; W.wanted.bustT = 0.9;
  W.tick(1000); /* report lands on the profile while wanted */
  ok(P5.state().profile.score === -4, 'profile: 4-star report = assault on an officer, -4 (V8)');
  W.wanted.stars = 0;
  W.tick(1000); /* bust transition at the precinct apron */
  const jail = P5.state().jail;
  ok(!!jail && jail.stars === 4 && jail.bail === 2500, 'playable jail started: 4-star sentence, $2,500 bail (V7 table)');
  ok(P5.state().jailStays === 1, 'jail stay recorded');
  W.P.x = -32; W.P.z = -692; /* the weights spot (REGION WAVE: moved with the station) */
  let cut = null;
  for (let i = 0; i < 5; i++) cut = P5.jailWeights();
  ok(cut.ok && cut.cutPct === 25, 'weights work cuts the sentence to the 25% cap');
  const over = P5.jailWeights();
  ok(!over.ok && over.why === 'max-cut', 'no cut beyond 25%');
  const b0 = bank(W);
  const r = P5.payBail();
  ok(r.ok && P5.state().jail === null, 'bail paid — released');
  ok(bank(W) === b0 - 2500, 'bail debited exactly $2,500 from the Online purse');
  let applied = 0;
  for (let i = 0; i < 4; i++) applied += P5.profileApply(1, 'Nonviolent resolution', 'validated');
  ok(applied === 3 && P5.state().profile.score === -1, 'positive recovery capped at +3/day (V8)');
  ok(P5.profileApply(-5, 'Murder reported', 'mission') === 0, 'mission-context events never move the profile');
  ok(P5.profileApply(-5, 'Murder reported', 'freeroam') === -5 && P5.state().profile.score === -6, 'free-roam excess applies in full');
  ok(P5.state().profile.band === 'Neutral', 'band derives from the score');
  W.sandbox.__ONLINE.exit();
  ok(W.SAVE.cash === 777, 'story purse sentinel intact after exit (777 in, 777 out)');
}

/* ================= WORLD D: NPC-crew break-ins ================= */
console.log('== world D: safe storage, break-in stages, security, confrontation ==');
{
  const W = freshWorld();
  const X1 = W.sandbox.__ONLINE_X1, P1 = W.sandbox.__ONLINE_P1, P3 = W.sandbox.__ONLINE_P3, P5 = W.sandbox.__ONLINE_P5;
  enterOnline(W);
  P1.earn(20000000, 'test fund');
  P1.awardRP(20000, 'test'); /* rank ~27 — clears every property gate */
  W.SAVE.online.missions.gasrun.done = true;
  let r = X1.buy('apt-28-30');
  ok(r.ok, 'bought the West Hamlet apartment');
  delete W.SAVE.online.chain; /* force p2 veteran migration on next tick */
  for (let i = 0; i < 6; i++) W.tick(450); /* onlinep2's tick is 450 ms */
  ok(W.sandbox.__ONLINE_P2.state().complete === true, 'intro chain complete (veteran migration) — onboarding protection lifted');
  r = P5.breakEligible('apt-28-30');
  ok(!r.ok && r.why === 'no-loot', 'no break-in while the property holds nothing');
  r = P3.buyUpgrade('apt-28-30', 'functional', 'safe');
  ok(r.ok, 'safe upgrade installed (Phase 3)');
  r = P5.safeDeposit('apt-28-30', 8000);
  ok(r.ok && r.stored === 8000, 'stored $8,000 of valuables in the safe');
  r = P5.safeDeposit('apt-28-30', 3000);
  ok(!r.ok && r.why === 'safe-full', 'safe capacity $10,000 enforced (V9)');
  W.P.x = 2000; W.P.z = 2000; /* owner far away */
  r = P5.tryBreakIn('apt-28-30', 0.01, 0.5);
  ok(r.ok && r.stage === 'entry', 'crew moves on the apartment (no security: entry 5 s)');
  for (let i = 0; i < 22; i++) W.tick(250); /* entry 5 s -> inside -> loot */
  ok(P5.state().breaks.crew && P5.state().breaks.crew.stage === 'loot', 'crew breached and is looting');
  for (let i = 0; i < 42; i++) W.tick(250); /* loot 10 s -> escape */
  ok(P5.state().safe['apt-28-30'] === 3000, 'crew took exactly the $5,000 safe cap — $3,000 remains');
  for (let i = 0; i < 60 && P5.state().breaks.crew; i++) W.tick(250);
  const log = P5.state().breaks.log;
  ok(!P5.state().breaks.crew && log.length === 1 && log[0].outcome === 'escaped' && log[0].taken === 5000,
    'crew escaped; incident logged with the capped loss');
  r = P5.tryBreakIn('apt-28-30', 0.0, 0.0);
  ok(!r.ok && r.why === 'cooldown', 'property on a 30-minute cooldown after the incident');
  const b0 = bank(W);
  r = P5.safeWithdraw('apt-28-30');
  ok(r.ok && bank(W) === b0 + 3000, 'remaining safe contents withdrawn to bank');
  /* security path: full tiers, guard abort, camera window, confrontation */
  P3.buyUpgrade('apt-28-30', 'security'); P3.buyUpgrade('apt-28-30', 'security');
  P3.buyUpgrade('apt-28-30', 'security'); P3.buyUpgrade('apt-28-30', 'security');
  ok(P3.state().properties.find(p => p.id === 'apt-28-30').upgrades.security === 4, 'security at Guarded tier (x0.10)');
  P5.safeDeposit('apt-28-30', 5000);
  P5.debug.advance(1800001); /* cooldown over */
  r = P5.tryBreakIn('apt-28-30', 0.0, 0.05, 0.1);
  ok(r.ok && r.outcome === 'aborted', 'guarded tier: the guard turns the crew away (abort roll)');
  ok(P5.state().safe['apt-28-30'] === 5000, 'nothing taken on a guard abort');
  P5.debug.advance(1800001);
  r = P5.tryBreakIn('apt-28-30', 0.0, 0.05, 0.9);
  ok(r.ok && r.stage === 'entry', 'crew tries again past the guard');
  for (let i = 0; i < 74; i++) W.tick(250); /* reinforced entry: 18 s */
  ok(P5.state().breaks.crew && P5.state().breaks.crew.stage === 'inside',
    'breach roll 0.05 < x0.10 succeeds; camera warning window holds the loot');
  P5.debug.advance(30000); W.tick(250);
  ok(P5.state().breaks.crew && P5.state().breaks.crew.stage === 'loot', 'loot starts only after the 30 s counterplay window');
  W.P.x = 16.1; W.P.z = 31.0; /* owner arrives */
  r = P5.confrontCrew();
  ok(r.ok && P5.state().breaks.crew === null, 'owner confrontation breaks up the break-in');
  ok(P5.state().safe['apt-28-30'] === 5000, 'safe contents untouched after the interruption');
  ok(P5.state().breaks.log[0].outcome === 'interrupted', 'interruption logged');
  W.sandbox.__ONLINE.exit();
  ok(W.SAVE.cash === 777, 'story purse sentinel intact after exit (777 in, 777 out)');
}

console.log('\nP5 HARNESS: ' + PASS + ' passed, ' + FAIL + ' failed');
process.exit(FAIL ? 1 : 0);
