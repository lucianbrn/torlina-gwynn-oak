/* Node logic tests for the GAMEPAD block — DualSense support (owner order 2026-12-19:
   "Game should work with ps5 controller as well").
   Extracts the real gamepad block from index.html (PAD_HOLD_MS .. pollGamepad) and runs it in a
   vm against stubs, feeding MOCKED gamepads through the real code paths:
     - padType() detection from real-world Gamepad id strings (Chromium + Firefox formats)
     - padStyle() / padGt() / padG() / padLbl() / padHelpHtml() prompt labels per pad type
     - padNormalize(): standard pads pass through untouched; Xbox-over-Bluetooth remap (regression);
       Sony RAW HID-order remap for DualSense / DualShock 4 with mapping:"" (face-button reorder,
       right-stick-Y on axis 5, trigger axes, D-pad hat on axis 9, short-report variant)
     - PAD_LAYOUT entry resolution per context (incl. the new 'cine' cutscene-skip context)
     - pollGamepad() end to end: foot jump/interact, vehicle throttle/brake/handbrake/steer,
       raw-Sony Cross firing the standard action, and Circle skipping a cutscene via __CIN.
   NO physical pad exists on this machine: everything here is mock-verified. A real DualSense
   in Lucian's hands (Firefox + Chrome) is the remaining physical check. */
const fs = require('fs');
const vm = require('vm');
const html = fs.readFileSync(__dirname + '/../../index.html', 'utf8');

let PASS = 0, FAIL = 0;
function ok(cond, name) { if (cond) { PASS++; console.log('  ok -', name); } else { FAIL++; console.log('  FAIL -', name); } }

/* ---------------- static checks ---------------- */
console.log('== static ==');
const doorsBlock = html.slice(html.indexOf('var DOORS=['), html.indexOf('];', html.indexOf('var DOORS=[')));
const doorIds = [...doorsBlock.matchAll(/id:'(\w+)'/g)].map(m => m[1]);
ok(doorIds.length === 5 && doorIds.join(',') === '46,larry,studio,deluxe,pool', 'DOORS === 5 unchanged (46,larry,studio,deluxe,pool)');
ok(html.includes("try{ padG=function(n){ return padChip(n,padSt())"), 'UI-block padG wrap (drawn chips) still in place');
ok(html.includes("type:PAD.type||'none'"), '__GAMEPAD.state() exposes the detected pad type');

/* ---------------- extract the real gamepad block ---------------- */
const a = html.indexOf('var PAD_HOLD_MS'), b = html.indexOf('window.__GAMEPAD=');
if (a < 0 || b < 0 || b <= a) throw new Error('gamepad block markers not found');
const blockSrc = html.slice(a, b);

/* ---------------- sandbox ---------------- */
function fakeEl(id) {
  return { id: id || '', style: {}, classList: { add() {}, contains() { return false; }, toggle() {} },
    appendChild() {}, insertBefore() {}, querySelector() { return null; }, querySelectorAll() { return []; },
    parentNode: null, offsetParent: null, textContent: '', innerHTML: '' };
}
const els = {};
const sandbox = {
  console, performance,
  __R: [], __pads: [],
  addEventListener() {}, removeEventListener() {},
  navigator: { getGamepads: () => sandbox.__pads },
  document: {
    activeElement: { id: 'not-the-input' },
    querySelector() { return null; }, querySelectorAll() { return []; },
    getElementById() { return null; }, createElement() { return fakeEl(''); },
    body: fakeEl('body')
  },
  $: id => (els[id] || (els[id] = fakeEl(id))),
  toast() {}, objSet() {}, promptOverride() { return null; }, horn() {},
  started: true, paused: false, introVideoOn: false, loadActive: false, zoomActive: false,
  vigActive: false, walkActive: false, curCar: null, dlg: { open: false }, keys: {}
};
sandbox.window = sandbox;
vm.createContext(sandbox);

const driver = `
var __T = [];
function T(name, cond) { __R.push([name, !!cond]); }
function mkBtn(p, v) { return { pressed: !!p, value: (v == null ? (p ? 1 : 0) : v), touched: !!p }; }
function mkPad(id, mapping, nb, na) { var bs = [], as = []; for (var i = 0; i < nb; i++) bs.push(mkBtn(false, 0)); for (var j = 0; j < na; j++) as.push(0); return { id: id, mapping: mapping, connected: true, buttons: bs, axes: as, timestamp: 0 }; }
var DS_CHROME = 'DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)';
var DS_FF = '054c-0ce6-DualSense Wireless Controller';
var DS4_CHROME = 'Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 05c4)';
var DS4_FF = '054c-09cc-Wireless Controller';
var XB = 'Xbox Series X Controller (STANDARD GAMEPAD Vendor: 045e Product: 0b12)';

/* ---- A. detection ---- */
function setId(id) { PAD.id = id; PAD.active = true; }
setId(DS_CHROME); T('detect: Chromium DualSense id -> dualsense', padType() === 'dualsense'); T('detect: DualSense -> ps style', padStyle() === 'ps');
setId(DS_FF);     T('detect: Firefox DualSense id -> dualsense', padType() === 'dualsense');
setId(DS4_CHROME);T('detect: Chromium DS4 (05c4) -> dualshock4', padType() === 'dualshock4'); T('detect: DS4 -> ps style', padStyle() === 'ps');
setId(DS4_FF);    T('detect: Firefox DS4 (09cc) -> dualshock4', padType() === 'dualshock4');
setId('Wireless Controller'); T('detect: bare "Wireless Controller" -> dualshock4 (not xbox)', padType() === 'dualshock4' && padStyle() === 'ps');
setId(XB);        T('detect: Xbox id -> xbox', padType() === 'xbox'); T('detect: Xbox -> xbox style', padStyle() === 'xbox');
setId('045e-0b12-Xbox Wireless Controller'); T('detect: Firefox-format Xbox id -> xbox', padType() === 'xbox');
setId('USB Joystick (Vendor: 1234 Product: 5678)'); T('detect: unknown pad -> generic + xbox style', padType() === 'generic' && padStyle() === 'xbox');

/* ---- B. prompt labels ---- */
setId(DS_CHROME);
T('ps labels: A=Cross B=Circle X=Square Y=Triangle', padGt('A') === 'Cross' && padGt('B') === 'Circle' && padGt('X') === 'Square' && padGt('Y') === 'Triangle');
T('ps labels: LB=L1 RB=R1 LT=L2 RT=R2', padGt('LB') === 'L1' && padGt('RB') === 'R1' && padGt('LT') === 'L2' && padGt('RT') === 'R2');
T('ps labels: VIEW=Create MENU=Options LS=L3 RS=R3 PAD=Touchpad', padGt('VIEW') === 'Create' && padGt('MENU') === 'Options' && padGt('LS') === 'L3' && padGt('RS') === 'R3' && padGt('PAD') === 'Touchpad');
T('ps padG(A) is the ✕ shape chip', padG('A').indexOf('✕') >= 0 && padG('A').indexOf('data-s="ps"') >= 0 && padG('A').indexOf('data-g="A"') >= 0);
T('ps padG: B=○ X=□ Y=△', padG('B').indexOf('○') >= 0 && padG('X').indexOf('□') >= 0 && padG('Y').indexOf('△') >= 0);
T('ps padG(LB) names L1, never LB', padG('LB').indexOf('L1') >= 0);
T('ps padLbl: {LT}/{RT} tokens -> L2/R2', padLbl('hold {LT} + {RT}') === 'hold L2 + R2');
var helpPs = padHelpHtml();
T('ps help page: PS header + L1/L2 names, no Xbox tokens left', helpPs.indexOf('Cross / Circle / Square / Triangle') >= 0 && helpPs.indexOf('{LT}') < 0 && helpPs.indexOf('>LT<') < 0);
setId(XB);
T('xbox labels: A/B/X/Y + LT stay letters', padGt('A') === 'A' && padGt('LT') === 'LT' && padGt('VIEW') === 'View' && padGt('MENU') === 'Menu');
T('xbox padG(A) is the letter chip, no shapes', padG('A').indexOf('>A<') >= 0 && padG('A').indexOf('data-s="xbox"') >= 0 && padG('A').indexOf('✕') < 0);
T('xbox padLbl: {LT} stays LT', padLbl('hold {LT}') === 'hold LT');
setId(DS_FF);
T('live switch: id change flips style xbox->ps with no reload', padStyle() === 'ps' && padG('A').indexOf('✕') >= 0);

/* ---- C. padNormalize ---- */
var std = mkPad(DS_CHROME, 'standard', 18, 4);
var n0 = padNormalize(std); T('normalize: standard DualSense passes through untouched', n0.gp === std && n0.mode === 'standard');
var stdX = mkPad(XB, 'standard', 17, 4);
T('normalize: standard Xbox passes through untouched', padNormalize(stdX).gp === stdX);
/* Xbox over Bluetooth (regression) */
var xbt = mkPad('Xbox Wireless Controller', '', 16, 6); xbt.buttons[6] = mkBtn(true); xbt.axes[2] = -1;
var nx1 = padNormalize(xbt); T('normalize: Xbox BT mode', nx1.mode === 'xbox-bt');
T('normalize: Xbox BT raw View(6) -> standard MENU slot 8', nx1.gp.buttons[8].pressed === true);
xbt.buttons[6] = mkBtn(false); xbt.axes[2] = 1; var nx2 = padNormalize(xbt);
T('normalize: Xbox BT LT axis -> standard LT button after rest-learn', nx2.gp.buttons[6].value > 0.9 && nx2.gp.buttons[6].pressed === true);
/* Sony raw, full 18-button / 6-axis report */
var raw = mkPad(DS_FF, '', 18, 6);
raw.buttons[1] = mkBtn(true); raw.buttons[0] = mkBtn(true); raw.buttons[14] = mkBtn(true); raw.buttons[13] = mkBtn(true); raw.buttons[12] = mkBtn(true);
raw.axes[0] = 0.5; raw.axes[1] = -0.5; raw.axes[2] = 0.25; raw.axes[3] = -1; raw.axes[4] = -1; raw.axes[5] = 0.75;
var nr = padNormalize(raw);
T('normalize: Sony raw mode', nr.mode === 'sony-raw');
T('sony raw: raw1 Cross -> slot 0', nr.gp.buttons[0].pressed === true);
T('sony raw: raw0 Square -> slot 2 (and slot 1 stays up)', nr.gp.buttons[2].pressed === true && nr.gp.buttons[1].pressed === false);
T('sony raw: raw14 D-pad Up -> slot 12', nr.gp.buttons[12].pressed === true);
T('sony raw: raw13 touchpad -> slot 17, raw12 PS -> slot 16', nr.gp.buttons[17].pressed === true && nr.gp.buttons[16].pressed === true);
T('sony raw: axes -> LS(0,1) + RS(2, 5->3), triggers not in stick axes', nr.gp.axes[0] === 0.5 && nr.gp.axes[1] === -0.5 && nr.gp.axes[2] === 0.25 && nr.gp.axes[3] === 0.75);
/* Sony raw trigger AXES (buttons 6/7 absent from the report) */
var rawT = mkPad(DS_FF, '', 18, 6); rawT.buttons[6] = null; rawT.buttons[7] = null; rawT.axes[3] = -1; rawT.axes[4] = -1;
padNormalize(rawT); /* first sight learns the rest value */
rawT.axes[3] = 1; var nrT = padNormalize(rawT);
T('sony raw: L2 axis fills standard LT button when no raw button exists', nrT.gp.buttons[6].value > 0.9 && nrT.gp.buttons[6].pressed === true);
/* Sony raw D-pad HAT on axis 9 (no D-pad buttons in the report) */
var rawH = mkPad(DS_FF, '', 14, 10); rawH.axes[9] = -1;
var nrH = padNormalize(rawH);
T('sony raw: hat Up (-1) -> slot 12', nrH.gp.buttons[12].pressed === true && nrH.gp.buttons[14].pressed === false);
rawH.axes[9] = 0.7142857; var nrH2 = padNormalize(rawH);
T('sony raw: hat Left (0.714) -> slot 14', nrH2.gp.buttons[14].pressed === true && nrH2.gp.buttons[12].pressed === false);
rawH.axes[9] = 1.2857143; var nrH3 = padNormalize(rawH);
T('sony raw: hat centred (1.286) -> no D-pad slot', !nrH3.gp.buttons[12].pressed && !nrH3.gp.buttons[13].pressed && !nrH3.gp.buttons[14].pressed && !nrH3.gp.buttons[15].pressed);
/* Sony raw SHORT report (< 6 axes): right stick stays on axes 2/3 */
var rawS = mkPad(DS4_FF, '', 18, 4); rawS.axes[0] = 0.1; rawS.axes[1] = 0.2; rawS.axes[2] = 0.3; rawS.axes[3] = 0.4;
var nrS = padNormalize(rawS);
T('sony raw short: axes identity (RS on 2/3), mode sony-raw', nrS.mode === 'sony-raw' && nrS.gp.axes[2] === 0.3 && nrS.gp.axes[3] === 0.4);
/* generic non-standard pad: untouched */
var gen = mkPad('USB Joystick', '', 10, 4);
T('normalize: generic non-standard pad passes through raw', padNormalize(gen).gp === gen && padNormalize(gen).mode === 'nonstd-raw');

/* ---- D. layout entries ---- */
T('layout foot: Cross(0)=jump, Triangle(3)=interact', padEntry('foot', 0).press === 'jump' && padEntry('foot', 3).press === 'interact');
T('layout vehicle: Circle(1)=headlights, D-pad Up(12)=phone', padEntry('vehicle', 1).press === 'headlights' && padEntry('vehicle', 12).press === 'phone');
T('layout phone: Cross(0)=phSelect', padEntry('phone', 0).press === 'phSelect');
T('layout menu: Options(9)=menuBack, Create(8)=menuMap', padEntry('menu', 9).press === 'menuBack' && padEntry('menu', 8).press === 'menuMap');
T('layout cine: Circle(1) and Options(9) both skip', padEntry('cine', 1).press === 'cineSkip' && padEntry('cine', 9).press === 'cineSkip');
T('layout wheel: Cross(0)=wheelPick', padEntry('wheel', 0).press === 'wheelPick');

/* ---- E. pollGamepad end to end (mocked navigator) ---- */
function poll() { pollGamepad(16); }
function logHas(a, ctx) { return GP.log.some(function (e) { return e.a === a && e.ctx === ctx; }); }
var pad = mkPad(DS_CHROME, 'standard', 18, 4);
__pads = [pad];
poll();
T('poll: DualSense active, PAD.type=dualsense', PAD.active === true && PAD.type === 'dualsense' && PAD.id === DS_CHROME);
pad.buttons[0] = mkBtn(true); poll();
T('poll: Cross on foot fires jump', logHas('jump', 'foot'));
pad.buttons[0] = mkBtn(false); poll();
pad.buttons[3] = mkBtn(true); poll();
T('poll: Triangle on foot fires interact', logHas('interact', 'foot'));
pad.buttons[3] = mkBtn(false); poll();
curCar = { id: 'testcar' };
pad.buttons[7] = mkBtn(true, 1); poll();
T('poll: R2 in a car = throttle ~1', PAD.throttle > 0.95);
pad.buttons[6] = mkBtn(true, 1); poll();
T('poll: L2 in a car = brake ~1', PAD.brake > 0.95);
pad.buttons[0] = mkBtn(true); poll();
T('poll: Cross held in a car = handbrake', PAD.hand === true);
pad.buttons[0] = mkBtn(false); pad.buttons[6] = mkBtn(false, 0); pad.buttons[7] = mkBtn(false, 0); pad.axes[0] = 1; poll();
T('poll: left stick X drives steer', PAD.steer > 0.9);
pad.axes[0] = 0; curCar = null; poll();
/* raw Sony through the whole poll: HID-order Cross must fire the standard jump */
var padRaw = mkPad(DS_FF, '', 18, 6); padRaw.axes[3] = -1; padRaw.axes[4] = -1;
__pads = [padRaw]; GP.log.length = 0; poll();
T('poll: raw DualSense detected (type dualsense, mode sony-raw)', PAD.type === 'dualsense' && GP.mapMode === 'sony-raw');
padRaw.buttons[1] = mkBtn(true); poll();
T('poll: raw HID Cross (raw 1) fires standard jump', logHas('jump', 'foot'));
padRaw.buttons[1] = mkBtn(false); poll();
/* cutscene skip: Circle in the cine context calls __CIN.skip() */
var skipped = 0;
window.__CIN = { active: function () { return true; }, skip: function () { skipped++; } };
T('poll: context is cine while a cutscene plays', padContext() === 'cine');
pad.buttons[1] = mkBtn(true); __pads = [pad]; poll();
T('poll: Circle skips the cutscene', skipped === 1);
pad.buttons[1] = mkBtn(false); poll();
window.__CIN = { active: function () { return false; }, skip: function () { skipped++; } };
T('poll: context leaves cine when the cutscene ends', padContext() !== 'cine');
__pads = [];
`;

try {
  vm.runInContext(blockSrc + '\n' + driver, sandbox, { filename: 'gamepad-block.js' });
} catch (e) {
  console.log('  FAIL - gamepad block/driver threw:', e && e.stack ? e.stack.split('\n').slice(0, 4).join('\n') : e);
  FAIL++;
}
for (const [name, cond] of sandbox.__R) ok(cond, name);

console.log('\nlogic-test-pads: ' + PASS + ' passed, ' + FAIL + ' failed');
process.exit(FAIL ? 1 : 0);
