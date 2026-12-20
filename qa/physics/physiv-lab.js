/* PHYSICS-IV maneuver lab — extracts the shipped drive model (HANDLING..driveStep),
   MOVE, the body-spring lines and CARCOL verbatim from index.html and measures the
   spec's M1-M8 fixed maneuvers headlessly. Prints a report table with IV target
   bands; hard-fails only on structural invariants (DOORS===5, markers, extraction).
   Run: node qa/physics/physiv-lab.js */
const fs = require('fs');
const src = fs.readFileSync(__dirname + '/../../index.html', 'utf8');
let hardFail = 0;
function hf(cond, label) { if (!cond) { hardFail++; console.log('HARD FAIL: ' + label); } }
hf(/ENGSAMP/.test(src), 'ENGSAMP marker present');
hf(/FW-PURE-BEGIN/.test(src), 'FW markers present');
const dIdx = src.indexOf('var DOORS=[');
const dm = dIdx > 0 ? src.slice(dIdx, dIdx + 2000) : '';
hf((dm.match(/\{id:/g) || []).length === 5, 'DOORS === 5 (got ' + (dm.match(/\{id:/g) || []).length + ')');

/* ---------- extract drive model ---------- */
const dStart = src.indexOf('/*__DRIVE_MODEL_START__*/');
const dEnd = src.indexOf('/*__DRIVE_MODEL_END__*/');
hf(dStart > 0 && dEnd > dStart, 'drive model block found');
const driveCode = src.slice(dStart, dEnd);
const DRV = new Function(driveCode + '; return {HANDLING:HANDLING, HANDLING_ARCH:HANDLING_ARCH, deriveSpec:deriveSpec, driveStep:driveStep, tireCurve:tireCurve, handlingFor:handlingFor, physCurb:(typeof physCurb==="function"?physCurb:null), physHitYaw:(typeof physHitYaw==="function"?physHitYaw:null), frame:function(){return DRIVE_FRAME;}};')();

/* ---------- extract MOVE ---------- */
const mStart = src.indexOf('var MOVE={');
const mEnd = src.indexOf('/* MOVE-MODEL-END */');
hf(mStart > 0 && mEnd > mStart, 'MOVE block found');
const MOVE = new Function(src.slice(mStart, mEnd) + '; return MOVE;')();

/* ---------- extract body-spring lines (shipped frame-block code) ---------- */
let sStart = src.indexOf('/* PHYS-IV visual transfer lag */');
if (sStart < 0) sStart = src.indexOf('var rollTarget=');
const sEndMark = 'c.pitch=(c.pitch||0)+(c.pitchVel||0)*dt;';
const sEnd = src.indexOf(sEndMark, sStart) + sEndMark.length;
hf(sStart > 0 && sEnd > sStart, 'body-spring lines found');
const springFn = new Function('c', 'specC', 't', 'dt', 'av', src.slice(sStart, sEnd));

/* ---------- extract CARCOL with stubs ---------- */
const cStart = src.indexOf('var CARCOL=(function(){');
const cEndMark = '/* ================= end CARCOL ================= */';
const cEnd = src.indexOf(cEndMark, cStart) + cEndMark.length;
hf(cStart > 0 && cEnd > cStart, 'CARCOL block found');
const CC = new Function(
  'var colliders=[], P={y:0}, shake=0;' +
  'var CAR_DEFS={sedan:{w:1.85,l:4.5,h:0.62,cabH:0.55}};' +
  'var cars=[]; var dmgLog=[];' +
  'function damageCar(c,n){ dmgLog.push(n); } function carCrunch(){} function seatCar(){}' +
  src.slice(cStart, cEnd) +
  '; return {CARCOL:CARCOL, setCars:function(a){cars=a;}, dmgLog:dmgLog};')();

/* ---------- helpers ---------- */
const DT = 1 / 60;
function mkCar(type, sheet) {
  const c = { type: type || 'sedan', name: '', cfg: { l: 4.5, w: 1.85 }, ang: 0, x: 0, z: 0, steer: 0, slip: 0, speed: 0 };
  if (sheet) c.__radioClass = sheet;
  return c;
}
function setSpeed(c, u) { c.pvx = Math.sin(c.ang) * u; c.pvz = Math.cos(c.ang) * u; c.speed = u; c.yawR = 0; c.spin = 0; c.aF = 0; c.aR = 0; c.aLongSm = 0; c.tsPull = 0; c.slip = 0; c.__pvFrame = DRV.frame() - 1; c.pvx = Math.sin(c.ang) * u; c.pvz = Math.cos(c.ang) * u; }
function fwd(c) { return c.pvx * Math.sin(c.ang) + c.pvz * Math.cos(c.ang); }
function step(c, inp) { DRV.driveStep(c, Object.assign({ throttle: 0, brake: 0, steer: 0, hand: false, engine: true, surfMu: 1 }, inp || {}), DT); c.x += c.pvx * DT; c.z += c.pvz * DT; }
const R = {};
function band(v, lo, hi) { return (v >= lo && v <= hi) ? 'IN ' : 'out'; }

/* ---------- M1: 0-60 mph, 60-0 ---------- */
function accelRun(sheet, type) {
  const c = mkCar(type, sheet); let t = 0, t30 = null, t50 = null, t60 = null;
  while (t < 45) { step(c, { throttle: 1 }); t += DT; const u = fwd(c); if (t30 === null && u >= 13.41) t30 = t; if (t50 === null && u >= 22.35) t50 = t; if (u >= 26.82) { t60 = t; break; } if (t > 20 && u < 26.82 && Math.abs(fwd(c)) >= (c.__spec ? c.__spec.topMS : 99) * 0.985) break; }
  return { t30: t30, t50: t50, t60: t60, top: fwd(c) };
}
function brakeRun(sheet, type, fromU, brakeInp) {
  const c = mkCar(type, sheet); setSpeed(c, fromU);
  let d = 0, t = 0;
  while (t < 30) { const px = c.x, pz = c.z; step(c, { brake: brakeInp }); d += Math.hypot(c.x - px, c.z - pz); t += DT; if (Math.hypot(c.pvx, c.pvz) < 0.05) break; }
  return d;
}
const sedanSpec = DRV.deriveSpec(DRV.HANDLING_ARCH.sedan);
R.M1 = {
  sedan: accelRun(null, 'sedan'), camaro: accelRun('camaro-lucians', 'coupe'), van: accelRun('express-van', 'van'),
  brake60_0: brakeRun(null, 'sedan', 26.82, 1), brake30_0: brakeRun(null, 'sedan', 13.41, 1)
};
R.M2 = {
  d30: R.M1.brake30_0, d60: R.M1.brake60_0,
  locked60: brakeRun(null, 'sedan', 26.82, 1.3 * (sedanSpec.muLong * 9.81 * 0.99) / sedanSpec.brakeDecel), /* spec M2: brake DEMAND at 1.3x the lock cap */
  fullLock60: brakeRun(null, 'sedan', 26.82, 2.2 * (sedanSpec.muLong * 9.81 * 0.99) / sedanSpec.brakeDecel), /* demand 2.2x cap: lock saturates, the 22% penalty fully engages */
  thresh60: brakeRun(null, 'sedan', 26.82, 0.98 * (sedanSpec.muLong * 9.81 * 0.99) / sedanSpec.brakeDecel)
};

/* ---------- M3: slalom roll & settle (shipped spring lines) ---------- */
(function () {
  const c = mkCar('sedan'); setSpeed(c, 11);
  const specC = DRV.handlingFor(c);
  const bc = { yawR: 0, speed: 11, aLongSm: 0, roll: 0, rollVel: 0, pitch: 0, pitchVel: 0 };
  let t = 0, peak = 0; const rolls = [], yawLagSamples = [];
  let lastSteerSign = 0, lastSteerCrossT = 0, lastYawCrossT = 0, prevSteer = 0, prevYaw = 0;
  const centreT = 2 + 4 / 0.35;
  let centrePeak = 0, overshoot = 0, settleT = null, crossed = false;
  while (t < centreT + 4) {
    const steer = (t >= 2 && t < centreT) ? 0.7 * Math.sin(2 * Math.PI * 0.35 * (t - 2)) : 0;
    step(c, { steer: steer, throttle: fwd(c) < 11 ? 0.55 : 0.12 });
    bc.yawR = c.yawR; bc.speed = c.speed; bc.aLongSm = c.aLongSm || 0;
    springFn(bc, specC, t, DT, Math.abs(c.speed));
    const rd = bc.roll * 57.3;
    if (t > 4 && t < centreT) peak = Math.max(peak, Math.abs(rd));
    if (t >= centreT) {
      if (!crossed) { centrePeak = Math.max(centrePeak, Math.abs(rd)); if (Math.sign(rd) !== Math.sign(rolls.length ? rolls[rolls.length - 1] : rd) && Math.abs(rd) < centrePeak) crossed = true; }
      else overshoot = Math.max(overshoot, Math.abs(rd));
      if (settleT === null && crossed && Math.abs(rd) < 0.1 * peak) settleT = t - centreT;
    }
    if (t > 4 && t < centreT - 1) {
      const ss = Math.sign(steer), ys = Math.sign(c.yawR);
      if (ss !== 0 && lastSteerSign !== 0 && ss !== lastSteerSign) lastSteerCrossT = t;
      if (ss !== 0) lastSteerSign = ss;
      if (ys !== 0 && prevYaw !== 0 && ys !== Math.sign(prevYaw) && lastSteerCrossT > 0) { yawLagSamples.push((t - lastSteerCrossT) * 1000); lastSteerCrossT = 0; }
      prevYaw = c.yawR; prevSteer = steer;
    }
    rolls.push(rd); t += DT;
  }
  R.M3 = { peakDeg: peak, overshootDeg: overshoot, settleS: settleT, yawLagMs: yawLagSamples.length ? yawLagSamples.reduce((a, b) => a + b, 0) / yawLagSamples.length : null };
})();

/* ---------- M4: curb strike ---------- */
if (DRV.physCurb) {
  function curbTest(side) { // side: 'R' strikes corners 1,3 (local +x); 'L' strikes 0,2
    const c = mkCar('sedan'); setSpeed(c, 8);
    const flat = [0, 0, 0, 0], stepped = side === 'R' ? [0, 0.12, 0, 0.12] : [0.12, 0, 0.12, 0];
    DRV.physCurb(c, flat, DT);
    const v0 = Math.hypot(c.pvx, c.pvz);
    const ev = DRV.physCurb(c, stepped, DT);
    const v1 = Math.hypot(c.pvx, c.pvz);
    return { ev: ev, scrubPct: v0 > 0 ? (1 - v1 / v0) * 100 : 0, yawKick: c.yawR || 0 };
  }
  R.M4 = { right: curbTest('R'), left: curbTest('L') };
} else R.M4 = { absent: true };

/* ---------- M5: collision shove + hit-yaw torque ---------- */
(function () {
  /* T-bone: driven sedan at 8 m/s into the FRONT QUARTER of a parked sedan
     (ang = 90 deg; strike line offset +1.3 m along the struck car's forward
     axis, so the contact has a lever arm — a dead-centre hit correctly torques ~0) */
  const c = mkCar('sedan'); c.g = { position: { y: 0 } }; c.x = 1.3; c.z = -7; c.speed = 8; c.slip = 0; c.ang = 0;
  const o = mkCar('sedan'); o.x = 0; o.z = 0; o.g = { position: { y: 0 } }; o.speed = 0; o.slip = 0; o.ang = Math.PI / 2;
  CC.setCars([c, o]);
  let t = 0; const ox0 = o.x, oz0 = o.z; let speedAfter = null;
  while (t < 3) { const hit = CC.CARCOL.carCar(c, DT); c.x += Math.sin(c.ang - (c.slip || 0)) * c.speed * DT; c.z += Math.cos(c.ang - (c.slip || 0)) * c.speed * DT; if (hit && speedAfter === null && t > 0.3) speedAfter = Math.abs(c.speed); t += DT; }
  R.M5 = { struckDisp: Math.hypot(o.x - ox0, o.z - oz0), struckYawR: o.yawR || 0, struckAngDelta: (o.ang || 0) - Math.PI / 2, ownSpeedRetainedPct: (speedAfter === null ? Math.abs(c.speed) : speedAfter) / 8 * 100 };
  if (DRV.physHitYaw) {
    R.M5.torque = {
      centre: DRV.physHitYaw(0, 2.35, 0, 0, -1, 10),
      frontPlusX: DRV.physHitYaw(0.95, 2.35, 0, -0.3, -0.95, 10),
      frontMinusX: DRV.physHitYaw(-0.95, 2.35, 0, 0.3, -0.95, 10)
    };
  }
})();

/* ---------- M6: constant-radius understeer ---------- */
(function () {
  function radiusAt(c, secs) { let s = 0, n = 0; const steps = Math.round(secs / DT); for (let i = 0; i < steps; i++) { step(c, { steer: c.__f, throttle: fwd(c) < c.__u ? 0.6 : 0.1 }); if (i > steps - 60) { s += Math.abs(fwd(c) / (c.yawR || 1e-6)); n++; } } return s / n; }
  let bestF = 0.5, bestErr = 1e9;
  for (let f = 0.3; f <= 1.001; f += 0.05) { const c = mkCar('sedan'); setSpeed(c, 8); c.__f = f; c.__u = 8; const r = radiusAt(c, 4); if (Math.abs(r - 20) < bestErr) { bestErr = Math.abs(r - 20); bestF = f; } }
  const c = mkCar('sedan'); setSpeed(c, 8); c.__f = bestF; c.__u = 8;
  let R0 = radiusAt(c, 3), termU = null, RT = null;
  for (let u = 9; u <= 20; u += 1) { c.__u = u; const r = radiusAt(c, 2.2); if (r > R0 * 1.25) { termU = u; RT = r; break; } RT = r; }
  let lockChangePct = null, liftTightenPct = null;
  if (termU) {
    c.__f = Math.min(1, bestF * 1.3); const r2 = radiusAt(c, 2.5); lockChangePct = Math.abs(r2 - RT) / RT * 100;
    c.__f = bestF; radiusAt(c, 1.5);
    const rB = Math.abs(fwd(c) / (c.yawR || 1e-6));
    let s = 0, n = 0; for (let i = 0; i < 90; i++) { step(c, { steer: bestF, throttle: 0 }); if (i > 45) { s += Math.abs(fwd(c) / (c.yawR || 1e-6)); n++; } }
    liftTightenPct = (rB - s / n) / rB * 100;
  }
  /* supplementary: lock sensitivity at 15 m/s, where lateral demand nears the tyre peak */
  let lockAt15 = null;
  { const c2 = mkCar('sedan'); setSpeed(c2, 15); c2.__f = bestF; c2.__u = 15; const ra = radiusAt(c2, 3); c2.__f = Math.min(1, bestF * 1.3); const rb = radiusAt(c2, 3); lockAt15 = { R: ra, lockChangePct: Math.abs(rb - ra) / ra * 100, latG: 15 * 15 / ra / 9.81 }; }
  R.M6 = { steerFrac: bestF, R_at_8: R0, terminalU: termU, R_terminal: RT, lockChangePct: lockChangePct, liftTightenPct: liftTightenPct, lockAt15: lockAt15 };
})();

/* ---------- M7: lift-off rotation (FWD, liftK car) ---------- */
(function () {
  const c = mkCar('coupe', 'civic-typer'); setSpeed(c, 14);
  c.__f = 0.45;
  for (let i = 0; i < 240; i++) step(c, { steer: 0.45, throttle: fwd(c) < 14 ? 0.6 : 0.15 });
  const y0 = Math.abs(c.yawR); let yMax = y0;
  for (let i = 0; i < 24; i++) { step(c, { steer: 0.45, throttle: 0 }); yMax = Math.max(yMax, Math.abs(c.yawR)); }
  R.M7 = { yawBefore: y0, yawPeakAfter: yMax, risePct: y0 > 0 ? (yMax - y0) / y0 * 100 : null };
})();

/* ---------- M8: on-foot battery ---------- */
(function () {
  function footInp(mag, dz, run) { return { dt: DT, mag: mag, dx: 0, dz: dz, walkTop: 3.4, runTop: 7.6, run: !!run, onGround: true, capScale: 1 }; }
  function footStep(st, inp) { MOVE.step(st, inp); MOVE.face(st, inp, DT); }
  let st = { vx: 0, vz: 0, angle: 0, sprintT: 0 };
  let tWalk = null, t = 0;
  while (t < 3) { footStep(st, footInp(1, 1, false)); t += DT; if (tWalk === null && Math.hypot(st.vx, st.vz) >= 3.4 * 0.95) tWalk = t; }
  st = { vx: 0, vz: 0, angle: 0, sprintT: 0 }; t = 0;
  while (t < 4) { footStep(st, footInp(1, 1, true)); t += DT; }
  let stopD = 0, px = 0, pz = 0; t = 0;
  while (t < 6) { footStep(st, footInp(0, 0, false)); px += st.vx * DT; pz += st.vz * DT; stopD = Math.hypot(px, pz); t += DT; if (Math.hypot(st.vx, st.vz) < 0.05) break; }
  st = { vx: 0, vz: 7.6, angle: 0, sprintT: 1 }; t = 0; let tRev = null;
  while (t < 5) { footStep(st, footInp(1, -1, true)); t += DT; if (tRev === null && st.vz <= -7.6 * 0.95) tRev = t; }
  const vySites = [...src.matchAll(/P\.vy=(7\.6|5\.2|5\.4|5\.5|5\.6|5\.7|5\.8)\b/g)].map(m => parseFloat(m[1]));
  const wrap = /P\.vy\*=0\.84/.test(src) ? 0.84 : 1, grav = 22;
  let apex = null;
  if (vySites.length) { let vy = Math.max(...vySites) * wrap, y = 0, ap = 0; while (vy > 0) { vy -= grav * DT; y += vy * DT; ap = Math.max(ap, y); } apex = ap; }
  R.M8 = { walkTime: tWalk, sprintStopM: stopD, reversalS: tRev, jumpVySites: vySites, jumpApexM: apex };
})();

/* ---------- report ---------- */
const f2 = v => v === null || v === undefined ? '  n/a' : (+v).toFixed(2);
console.log('\n=== PHYSICS-IV MANEUVER LAB ===');
console.log('spec sedan: muLat ' + sedanSpec.muLat.toFixed(2) + 'g, muLong ' + sedanSpec.muLong.toFixed(2) + 'g, aP ' + (sedanSpec.aP * 57.3).toFixed(1) + 'deg, slideK ' + sedanSpec.slideK.toFixed(2) + ', brakeDecel ' + sedanSpec.brakeDecel.toFixed(2) + ', vRef ' + sedanSpec.vRef.toFixed(1) + ', steerRate ' + sedanSpec.steerRate.toFixed(2));
console.log('M1 sedan 0-30 ' + f2(R.M1.sedan.t30) + 's, 0-50 ' + f2(R.M1.sedan.t50) + 's, top ' + f2(R.M1.sedan.top * 2.237) + ' speedo-mph (sheet top 25.4 m/s < 60 mph: no 0-60 exists) | camaro 0-60 ' + f2(R.M1.camaro.t60) + 's | van 0-30 ' + f2(R.M1.van.t30) + 's');
console.log('M2 brake 30-0 ' + f2(R.M2.d30) + 'm [' + band(R.M2.d30, 11, 14) + ' vs 11-14] | 60-0 ' + f2(R.M2.d60) + 'm [' + band(R.M2.d60, 38, 46) + ' vs 38-46] | locked(1.3x cap) 60-0 ' + f2(R.M2.locked60) + 'm vs threshold ' + f2(R.M2.thresh60) + 'm (+' + f2((R.M2.locked60 / R.M2.thresh60 - 1) * 100) + '%, target >=15) | full-lock 60-0 ' + f2(R.M2.fullLock60) + 'm (+' + f2((R.M2.fullLock60 / R.M2.thresh60 - 1) * 100) + '%)');
console.log('M3 slalom roll peak ' + f2(R.M3.peakDeg) + 'deg [' + band(R.M3.peakDeg, 7, 10) + ' vs 7-10] | overshoot ' + f2(R.M3.overshootDeg) + 'deg | settle ' + f2(R.M3.settleS) + 's [' + band(R.M3.settleS || 0, 1.0, 1.5) + ' vs 1.0-1.5] | yaw lag ' + f2(R.M3.yawLagMs) + 'ms [vs 80-140]');
if (R.M4.absent) console.log('M4 curb: NO per-corner system present (baseline: canned kick only)');
else console.log('M4 curb R: scrub ' + f2(R.M4.right.scrubPct) + '% [' + band(R.M4.right.scrubPct, 2, 5) + ' vs 2-5] yawKick ' + f2(R.M4.right.yawKick) + ' | L: scrub ' + f2(R.M4.left.scrubPct) + '% yawKick ' + f2(R.M4.left.yawKick) + ' (signs must oppose)');
console.log('M5 shove: struck car displaced ' + f2(R.M5.struckDisp) + 'm [vs 1.5-3.5] | struck yawR ' + f2(R.M5.struckYawR) + ' | own speed retained ' + f2(R.M5.ownSpeedRetainedPct) + '% [vs 25-45]');
if (R.M5.torque) console.log('M5 hit-yaw torque: centre ' + f2(R.M5.torque.centre) + ' | front+X ' + f2(R.M5.torque.frontPlusX) + ' | front-X ' + f2(R.M5.torque.frontMinusX) + ' (corner signs must oppose, centre ~0)');
console.log('M6 understeer: R@8m/s ' + f2(R.M6.R_at_8) + 'm at steer ' + f2(R.M6.steerFrac) + ' | terminal ' + f2(R.M6.terminalU) + ' m/s [vs 9-12] R_term ' + f2(R.M6.R_terminal) + 'm | +30% lock changes R by ' + f2(R.M6.lockChangePct) + '% [vs <5] | lift-off tightens ' + f2(R.M6.liftTightenPct) + '% [vs >=10] | at 15 m/s (lat demand ' + f2(R.M6.lockAt15.latG) + 'g of 0.77g peak): R ' + f2(R.M6.lockAt15.R) + 'm, +30% lock changes R by ' + f2(R.M6.lockAt15.lockChangePct) + '%');
console.log('M7 lift-off yaw rise ' + f2(R.M7.risePct) + '% [vs 15-30] (' + f2(R.M7.yawBefore) + ' -> ' + f2(R.M7.yawPeakAfter) + ' rad/s)');
console.log('M8 on foot: 0-walk ' + f2(R.M8.walkTime) + 's [vs 0.35-0.45] | sprint stop ' + f2(R.M8.sprintStopM) + 'm [vs 2.2-2.8] | reversal ' + f2(R.M8.reversalS) + 's [vs >=0.9] | jump vy sites [' + R.M8.jumpVySites.join(', ') + '] apex (real gravity, x0.84 wrapper) ' + f2(R.M8.jumpApexM) + 'm');
console.log('INVARIANTS: ' + (hardFail ? hardFail + ' HARD FAILURES' : 'all pass'));
process.exit(hardFail ? 1 : 0);
