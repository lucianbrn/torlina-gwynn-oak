/* Node logic tests for the MODE SEPARATION build (2026-12-19, GTA V model -
   research/GTA5-MODE-SEPARATION-SPEC.md). Extracts the REAL PH phone block and
   the REAL MODESEP block from index.html and runs them in a vm against stubs:
   - story phone grid contains ZERO Online apps (and vice versa)
   - CONTACTS / MESSAGES resolve to per-mode defs (story def vs #online def)
   - openApp refuses apps outside the active mode
   - save v2 migrator: legacy gtj blob -> gwynn-oak-save-v2 with story/online
     purses preserved EXACTLY (legacy invariant: blob cash = story purse)
   - save v2 fast path: namespaces merge back to the flat runtime shape
   - mid-Online persist: SEALED purses (leftovers pass) — SAVE.cash IS the
     story purse and SAVE.online.cash IS the Online purse in every mode, so
     the split is a plain copy and a save written at any moment, in any mode,
     can never cross the purses
   - init isolation: storyStart AND the generic startMission engine refuse
     in an Online load and in a boot whose destination is Online (pending)
   - storyStart is gated off in an Online load; the loading pill is per-mode */
const fs = require('fs');
const vm = require('vm');
const html = fs.readFileSync(__dirname + '/../../index.html', 'utf8');
let PASS = 0, FAIL = 0;
function ok(cond, name) { if (cond) { PASS++; console.log('  ok -', name); } else { FAIL++; console.log('  FAIL -', name); } }

function extractBetween(s, e) {
  const a = html.indexOf(s), b = html.indexOf(e, a);
  if (a < 0 || b < 0) throw new Error('markers not found: ' + s);
  return html.slice(a, b + e.length);
}

/* ---------------- static checks ---------------- */
ok(html.includes("gwynn-oak-save-v2"), 'static: save v2 key present');
ok(html.includes("{t:'GTA DMV Online',a:'online'}"), 'static: SA menu top has the Online entry');
ok(html.includes('registerApp:function(name,def,modes)'), 'static: registerApp takes modes');
ok(html.includes('function visOrder()'), 'static: visOrder filter present');
ok((html.match(/DOORS/g) || []).length >= 0, 'static: source readable');

/* ---------------- vm stubs ---------------- */
function el() {
  return { style: {}, textContent: '', innerHTML: '', onclick: null,
    classList: { add() {}, remove() {}, toggle() {} },
    setAttribute() {}, getAttribute() { return '0'; },
    querySelectorAll() { return []; }, querySelector() { return null; },
    appendChild() {}, addEventListener() {} };
}
const els = {};
const store = {};
const ctx = {
  console, JSON, Math, Object, Array, String, Number, Boolean, Date, RegExp, Error,
  setInterval: () => 0, clearInterval: () => {}, setTimeout: () => 0, clearTimeout: () => {},
  addEventListener: () => {},
  localStorage: {
    getItem: k => (k in store ? store[k] : null),
    setItem: (k, v) => { store[k] = String(v); },
    removeItem: k => { delete store[k]; }
  },
  document: {
    getElementById: id => (els[id] || (els[id] = el())),
    querySelectorAll: () => [], querySelector: () => null,
    createElement: () => el(),
    body: el(), head: el(), activeElement: null
  },
  navigator: {},
  $: null, /* wired to document.getElementById below */
  /* game globals the PH block touches at init */
  started: true, introVideoOn: false, loadActive: false, zoomActive: false, vigActive: false,
  walkActive: false, paused: false, keys: {},
  clockMin: 600, dayIdx: 2, health: 100, outfitIdx: 0, wxIdx: 0, timeIdx: 0,
  P: { x: 1, z: 2 }, SAVE: { cash: 247, online: null },
  DAYS: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  WEATHERS: [{ id: 'clear', label: 'Clear', rain: 0, wet: 0 }], WXFRONT: [0], TIMES: [{ label: 'Day' }],
  SETTINGS: { minimap: 'dynamic', subtitles: true, textSize: 'Medium' },
  OUTFITS: [{ use: 'smoke' }], STATIONS: [{ name: 'A', sub: 'a' }, { name: 'B', sub: 'b' }, { name: 'C', sub: 'c' }],
  stationIdx: 0, headphones: false, phonesG: { visible: false }, curCar: null, AC: null,
  fmtClock: m => '10:00', toast: () => {}, ensureAudio: () => {}, beep: () => {},
  toggleSmoke: () => {}, updateCarSys: () => {}, togglePhones: function () {}, nextStation: function () {}, prevStation: function () {},
  syncMoney: () => {}, refreshCloset: () => {}, openPanel: () => {}, pauseTab: () => {}, drawPauseMap: () => {},
  LOOP: { defaults: s => s },
  GV: { phase: 'loading', sa: 'top', saItems: [] },
  /* persistence bases the MODESEP block wraps (LOOP semantics) */
  persistSave: function () { return true; },
  readStoredSave: function () {
    try { const s = JSON.parse(store['gtj-save-v2'] || 'null'); if (s && s.save) return s; } catch (e) {}
    try { const o = JSON.parse(store['gwynn-oak-save-v1'] || 'null'); if (o && o.save) return o; } catch (e) {}
    return null;
  },
  clearStoredSave: function () { delete store['gtj-save-v2']; delete store['gwynn-oak-save-v1']; },
  storyStart: function (id) { return 'started:' + id; },
  startMission: function (off) { return 'sm-started'; },
  gvLoadingScreen: function () { return 'ls'; },
  __MODE: { current: 'story', pending: null, booted: false },
  __ONLINE: null
};
ctx.window = ctx;
ctx.$ = id => ctx.document.getElementById(id);
ctx.__TORLINA__ = { save: () => ctx.SAVE };
vm.createContext(ctx);

/* ---------------- load the real PH block ---------------- */
const phSrc = extractBetween('var PH=(function(){', '/* ===== RADIO').replace(/\/\* ===== RADIO[\s\S]*$/, '');
vm.runInContext(phSrc, ctx);
const PH = ctx.__PHONE;
ok(!!PH, 'PH block loads and publishes __PHONE');
ok(typeof PH.visOrder === 'function' && typeof PH.modeOf === 'function', 'PH exposes visOrder/modeOf');

/* story registrations like Build B does (no modes arg) */
PH.registerApp('CONTACTS', { title: 'StoryContacts', render: function () {} });
PH.registerApp('MESSAGES', { title: 'StoryMessages', render: function () {} });
PH.registerApp('911', { title: 'Emergency Services', render: function () {} });
/* online phase registrations like P1-P7 do (no modes arg) */
['ONLINE', 'PROPS', 'TUSK', 'DISPATCH', 'PROFILE', 'CUSTOMS', 'ARENA', 'MULTIPLAYER'].forEach(n =>
  PH.registerApp(n, { title: n, render: function () {} }));

const ONLINE_APPS = ['ONLINE', 'PROPS', 'TUSK', 'DISPATCH', 'PROFILE', 'CUSTOMS', 'ARENA', 'MULTIPLAYER', 'BANK', 'JOBS'];
const STORY_ONLY = ['QUICK SAVE', 'INTERNET'];
const STORY_SET = ['CONTACTS', 'MESSAGES', 'INTERNET', 'SNAPMATIC', 'QUICK SAVE', 'SETTINGS', 'MUSIC', 'MAP', 'WEATHER', '911'];

/* ---------------- load the real MODESEP block ---------------- */
const msSrc = extractBetween('/*__MODESEP_START__*/', '/*__MODESEP_END__*/');
vm.runInContext(msSrc, ctx);
ok(typeof ctx.__MODE.resetOnline === 'function', 'MODESEP block loads; resetOnline present');
ok(typeof ctx.__MODE.saveInfo === 'function', 'MODESEP exposes saveInfo');

/* ---------------- phone profiles ---------------- */
ctx.__MODE.current = 'story';
let grid = PH.visOrder();
STORY_SET.forEach(n => ok(grid.includes(n), 'story grid has ' + n));
ONLINE_APPS.forEach(n => ok(!grid.includes(n), 'story grid has ZERO ' + n));
ok(PH.apps['CONTACTS'].title === 'StoryContacts', 'story CONTACTS def is the story def');
ok(!!PH.apps['CONTACTS#online'], 'online CONTACTS def registered separately');
ok(PH.goApp('ONLINE') === false, 'story load: opening ONLINE app refused');
ok(PH.goApp('BANK') === false, 'story load: opening BANK refused');

ctx.__MODE.current = 'online';
grid = PH.visOrder();
ONLINE_APPS.forEach(n => ok(grid.includes(n), 'online grid has ' + n));
['CONTACTS', 'MESSAGES', 'SNAPMATIC', 'SETTINGS', 'MUSIC', 'MAP', 'WEATHER', '911'].forEach(n =>
  ok(grid.includes(n), 'online grid has its own ' + n));
STORY_ONLY.forEach(n => ok(!grid.includes(n), 'online grid has ZERO story-only ' + n));
ok(PH.apps['CONTACTS#online'].title === 'Contacts', 'online CONTACTS def is the Online roster def');
ok(PH.goApp('QUICK SAVE') === false, 'online load: opening QUICK SAVE refused');
ok(PH.goApp('BANK') !== false, 'online load: BANK opens');

/* ---------------- init gating + loading pill ---------------- */
ctx.__MODE.current = 'online';
ok(ctx.storyStart('M1') === false, 'storyStart gated OFF in an Online load');
ctx.__MODE.current = 'story';
ok(ctx.storyStart('M1') === 'started:M1', 'storyStart works in a story load');
ok(ctx.startMission({ tpl: 'ch1' }) === 'sm-started', 'startMission works in a story load');
ctx.__MODE.pending = 'online';
ok(ctx.storyStart('M1') === false, 'storyStart gated OFF while a boot is bound for Online (pending)');
ok(ctx.startMission({ tpl: 'ch1' }) === false, 'startMission gated OFF while a boot is bound for Online (pending)');
ctx.__MODE.current = 'online'; ctx.__MODE.pending = null;
ok(ctx.startMission({ tpl: 'ch1' }) === false, 'startMission gated OFF in an Online load');
ctx.__MODE.current = 'story';
ctx.__MODE.pending = 'online';
ctx.gvLoadingScreen();
ok(els['lsText'].textContent === 'Entering Online', 'loading pill reads Entering Online for an Online load');
ctx.__MODE.pending = null; ctx.__MODE.current = 'story';
ctx.gvLoadingScreen();
ok(els['lsText'].textContent === 'Entering Story Mode', 'loading pill reads Entering Story Mode for a story load');

/* ---------------- save v2 migration (guardian invariant) ---------------- */
Object.keys(store).forEach(k => delete store[k]);
store['gtj-save-v2'] = JSON.stringify({ v: 2, save: { cash: 500, missionsDone: ['WOODLAWN TAKEOVER'], storyComplete: true,
  story: { done: { M1: 1 } }, online: { cash: 900, bank: 50, devUnlock: true, character: { name: 'Guest' } } },
  clockMin: 700, dayIdx: 3, health: 88, px: 5, pz: 6, outfit: 1 });
let snap = ctx.readStoredSave();
ok(snap && snap.save.cash === 500, 'migration: returned snap keeps story cash 500');
const v2 = JSON.parse(store['gwynn-oak-save-v2'] || 'null');
ok(!!v2, 'migration: gwynn-oak-save-v2 written');
ok(v2 && v2.story.cash === 500, 'migration: v2 story namespace cash === 500 (exact)');
ok(v2 && v2.online.cash === 900, 'migration: v2 online namespace cash === 900 (exact)');
ok(v2 && v2.story.storyComplete === true && v2.story.story.done.M1 === 1, 'migration: story progress preserved');
ok(v2 && v2.online.bank === 50 && v2.online.devUnlock === true && v2.online.character.name === 'Guest', 'migration: online state preserved (bank/devUnlock/character)');
ok(v2 && !('online' in v2.story), 'migration: story namespace is sealed (no online key inside)');
ok(v2 && v2.clockMin === 700 && v2.px === 5 && v2.outfit === 1, 'migration: world meta preserved');

/* ---------------- save v2 fast path ---------------- */
Object.keys(store).forEach(k => delete store[k]);
store['gwynn-oak-save-v2'] = JSON.stringify({ v: 2, story: { cash: 111, missionsDone: [], story: { done: {} } },
  online: { cash: 222, bank: 7 }, clockMin: 800, dayIdx: 4, health: 90, px: 9, pz: 10, outfit: 2 });
snap = ctx.readStoredSave();
ok(snap && snap.save.cash === 111, 'v2 read: story cash 111 restored to the flat save');
ok(snap && snap.save.online && snap.save.online.cash === 222 && snap.save.online.bank === 7, 'v2 read: online namespace restored exactly');
ok(snap && snap.clockMin === 800 && snap.pz === 10, 'v2 read: world meta restored');

/* ---------------- mid-Online persist split ---------------- */
Object.keys(store).forEach(k => delete store[k]);
ctx.SAVE = { cash: 777, online: { cash: 333, bank: 50 } }; /* sealed: SAVE.cash IS the story purse, SAVE.online.cash the Online purse */
ctx.__ONLINE = { state: () => ({ active: true }) };
ctx.persistSave('test');
let b = JSON.parse(store['gwynn-oak-save-v2'] || 'null');
ok(b && b.story.cash === 777, 'mid-online persist: story namespace gets the story purse 777');
ok(b && b.online.cash === 333, 'mid-online persist: online namespace gets the Online purse 333');
ctx.__ONLINE = { state: () => ({ active: false, storyCash: null }) };
ctx.SAVE = { cash: 444, online: { cash: 333, bank: 50 } };
ctx.persistSave('test');
b = JSON.parse(store['gwynn-oak-save-v2'] || 'null');
ok(b && b.story.cash === 444 && b.online.cash === 333, 'story persist: purses stay in their own namespaces');
const info = ctx.__MODE.saveInfo();
ok(info && info.storyCash === 444 && info.onlineCash === 333, 'saveInfo reports both purses from the v2 blob');

console.log('\nMODESEP: ' + PASS + ' passed, ' + FAIL + ' failed');
process.exit(FAIL ? 1 : 0);
