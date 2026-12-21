/* W1 WEATHER logic harness — extracts the W1-PURE block verbatim from the
   shipped index.html (Job 07 / F1-F3 extraction precedent) and tests the
   S10 model as pure functions of (seed, region, absMin): the front
   timeline (alternating fair 2-6 h / front arcs 3-7 h), the S10.2
   probability mass (~30% precipitation, ~6% thunderstorm), transition
   honesty (rain ramps >= 5 game min, fog >= 10, cloud continuous —
   measured on the model AND enforced by the chase), the nine named
   states, the S10.3 consequence laws (grip 1.00 -> 0.72, fog-bank
   visibility 60-120 m, standing-water dry-down ~1-2 game h), the S10.4
   checkpoint pace factor, seeded reproducibility (the save-persistence
   proof: frontAt is a pure function of the persisted (seed, abs)), and
   per-region independence. Static-checks the shipped seams: every
   patched hook present exactly once, the legacy preset walk stood down,
   radar thresholds untouched, F3 likelihood untouched, Online send
   host-only. */
const fs = require('fs');
const src = fs.readFileSync(__dirname + '/../../index.html', 'utf8');
let pass = 0, fail = 0;
function ck(cond, label) { if (cond) { pass++; } else { fail++; console.log('FAIL: ' + label); } }
function count(hay, needle) { return hay.split(needle).length - 1; }

const m = src.match(/\/\*W1-PURE-BEGIN[\s\S]*?\*\/([\s\S]*?)\/\*W1-PURE-END\*\//);
ck(!!m, 'W1-PURE block found');
const P = new Function(m[1] + '; return W1_P;')();

/* --- determinism: the same (seed, region, abs) is the same sky, forever --- */
const a1 = P.frontAt(777, 'oak', 5000, 300), a2 = P.frontAt(777, 'oak', 5000, 300);
ck(JSON.stringify(a1) === JSON.stringify(a2), 'frontAt is deterministic (save reload reproduces the sky)');
ck(JSON.stringify(P.frontAt(777, 'oak', 5000, 300)) !== JSON.stringify(P.frontAt(777, 'dc', 5000, 300)),
   'different regions run different fronts (S10.4: fronts are per-region arcs)');
ck(JSON.stringify(P.frontAt(777, 'oak', 5000, 300)) !== JSON.stringify(P.frontAt(778, 'oak', 5000, 300)),
   'different seeds run different timelines');

/* --- the timeline: alternating segments, fair 2-6 h, front arcs 3-7 h (S10.2) --- */
let t = 0, k = 0, altOk = true, fairOk = true, frontOk = true;
while (t < 86400) { const sg = P.seg(777, 'oak', k);
  if (k % 2 === 0) { if (sg.kind !== 'fair') altOk = false; if (sg.dur < 120 || sg.dur > 360) fairOk = false; }
  else { if (sg.kind !== 'front') altOk = false; if (sg.dur < 180 || sg.dur > 420) frontOk = false; }
  t += sg.dur; k++; }
ck(altOk, 'segments alternate fair / front');
ck(fairOk, 'fair segments run 2-6 game hours (S10.2: 2-6 h of fair weather between fronts)');
ck(frontOk, 'front arcs run 3-7 game hours end to end (S10.2)');
const loc = P.locate(777, 'oak', 5000);
ck(loc.u >= 0 && loc.u <= 1 && Math.abs(loc.start + loc.u * loc.seg.dur - 5000) < 0.01, 'locate() lands absMin inside its segment');

/* --- probability mass over 60 days x 5 regions (S10.2: ~30% precip, ~6% storm) --- */
let precip = 0, storm = 0, n = 0; const seen = {};
for (const r of P.REGIONS) for (let a = 0; a < 86400; a += 5) {
  const e = P.frontAt(777, r, a, a % 1440), st = P.stateName(e); seen[st] = 1;
  if (e.rainI >= 0.15) precip++; if (st === 'storm') storm++; n++; }
const pf = precip / n, sf = storm / n;
ck(pf > 0.18 && pf < 0.40, 'precipitation ~30% of game time (got ' + pf.toFixed(3) + ')');
ck(sf > 0.025 && sf < 0.11, 'thunderstorm ~6% of game time (got ' + sf.toFixed(3) + ')');
for (const s of ['clear', 'mostlyclear', 'overcastbuild', 'lightrain', 'rain', 'downpour', 'storm', 'fogbank', 'clearing'])
  ck(!!seen[s], 'state reachable over the horizon: ' + s);

/* --- transition honesty on the model itself (S10.2: no instant swaps) --- */
let mr = 0, mf = 0, mc = 0, prev = null;
for (let a = 0; a < 43200; a += 0.5) { const e = P.frontAt(777, 'oak', a, a % 1440);
  if (prev) { mr = Math.max(mr, Math.abs(e.rainI - prev.rainI) / 0.5); mf = Math.max(mf, Math.abs(e.fogI - prev.fogI) / 0.5); mc = Math.max(mc, Math.abs(e.cloud - prev.cloud) / 0.5); }
  prev = e; }
ck(mr <= 0.05, 'model rain slope <= 0.05/game-min (a full ramp takes >= 20 game min; got ' + mr.toFixed(4) + ')');
ck(mf <= 0.05, 'model fog slope <= 0.05/game-min (a full ramp takes >= 20 game min; got ' + mf.toFixed(4) + ')');
ck(mc <= 0.05, 'model cloud slope <= 0.05/game-min — continuous across segment boundaries too (got ' + mc.toFixed(4) + ')');

/* --- the chase enforces the S10 rates no matter what the target does --- */
ck(P.chase(0, 1, P.RATE.rain, 5) === 1 && P.chase(0, 1, P.RATE.rain, 4.9) < 1, 'rain chase: full range needs the full 5 game min');
ck(P.chase(0, 1, P.RATE.fog, 10) === 1 && P.chase(0, 1, P.RATE.fog, 9.9) < 1, 'fog chase: full range needs the full 10 game min');
ck(P.chase(1, 0, P.RATE.rain, 2.5) === 0.5, 'chase is symmetric (clearing is as honest as building)');
ck(P.chase(0.3, 0.9, P.RATE.cloud, 0) === 0.3, 'chase with no elapsed time does not move');
{ let v = 0, ticks = 0; while (v < 1 && ticks < 400) { v = P.chase(v, 1, P.RATE.rain, 0.125); ticks++; }
  ck(ticks === 40, 'the driver step (250 ms = 0.125 game min) needs exactly 40 ticks = 5 game min for full rain'); }

/* --- state classification (the nine S10.2 states) --- */
const E0 = { rainI: 0, fogI: 0, cloud: 0.1, thunder: false, phase: 'fair' };
ck(P.stateName(E0) === 'clear', 'bare sky is Clear');
ck(P.stateName({ ...E0, cloud: 0.5 }) === 'mostlyclear', 'half cloud is Mostly clear');
ck(P.stateName({ ...E0, cloud: 0.8, phase: 'build' }) === 'overcastbuild', 'thickening deck is Overcast build');
ck(P.stateName({ ...E0, rainI: 0.3, cloud: 0.9, phase: 'peak' }) === 'lightrain', 'rainI 0.3 is Light rain');
ck(P.stateName({ ...E0, rainI: 0.6, cloud: 0.9, phase: 'peak' }) === 'rain', 'rainI 0.6 is Rain');
ck(P.stateName({ ...E0, rainI: 0.9, cloud: 1, phase: 'peak' }) === 'downpour', 'rainI 0.9 without thunder is Downpour');
ck(P.stateName({ ...E0, rainI: 0.9, cloud: 1, thunder: true, phase: 'peak' }) === 'storm', 'rainI 0.9 with thunder is Thunderstorm');
ck(P.stateName({ ...E0, fogI: 0.8, cloud: 0.7 }) === 'fogbank', 'fogI 0.8 is Fog bank');
ck(P.stateName({ ...E0, cloud: 0.6, phase: 'clearing' }) === 'clearing', 'post-front breaking cloud is Clearing');
ck(P.displayIdx({ ...E0, rainI: 0.9, thunder: true, phase: 'peak' }) === 5, 'display map: storm -> the shipped storm preset');
ck(P.displayIdx({ ...E0, fogI: 0.8 }) === 4, 'display map: fog bank -> the shipped fog preset');
ck(P.displayIdx(E0) === 0, 'display map: clear -> the shipped clear preset');

/* --- S10.3 consequence laws --- */
ck(P.gripF(0) === 1 && P.gripF(1) === 0.72, 'wet grip: dry 1.00 -> soaked 0.72 (S10.3)');
ck(P.gripF(0.5) === 0.86 && P.gripF(2) === 0.72 && P.gripF(-1) === 1, 'grip is linear in wetness and clamped');
const vFog = P.visM({ rainI: 0, fogI: 1, cloud: 0.8 });
ck(vFog >= 60 && vFog <= 120, 'fog-bank visibility inside 60-120 m (got ' + Math.round(vFog) + ' m)');
ck(P.visM({ rainI: 0, fogI: 0, cloud: 0.1 }) > 400, 'clear visibility is wide (got ' + Math.round(P.visM({ rainI: 0, fogI: 0, cloud: 0.1 })) + ' m)');
ck(P.visM({ rainI: 1, fogI: 0, cloud: 1 }) < P.visM({ rainI: 0.4, fogI: 0, cloud: 0.9 }) &&
   P.visM({ rainI: 0.4, fogI: 0, cloud: 0.9 }) < P.visM({ rainI: 0, fogI: 0, cloud: 0.1 }),
   'visibility ordering: downpour < rain < clear');
const wdRain = P.wetDrive(0.8), wdDry = P.wetDrive(0);
ck(wdRain[0] === 1 && wdRain[1] > wdDry[1], 'wet drive: rain soaks toward 1, faster than the dry rate');
ck(wdDry[0] === 0.12, 'wet drive: the dry residual is 0.12 (damp, never bone-dry)');
let v = 1; for (let s = 0; s < 120; s++) v += (wdDry[0] - v) * Math.min(1, wdDry[1]);   /* 120 real s = 1 game h */
ck(v > 0.25 && v < 0.55, 'standing water after 1 dry game hour is mid-dry (got ' + v.toFixed(3) + ')');
for (let s = 0; s < 120; s++) v += (wdDry[0] - v) * Math.min(1, wdDry[1]);
ck(v <= 0.25, 'standing water is gone by ~2 dry game hours (got ' + v.toFixed(3) + '; S10.3: dries over ~1-2 game hours)');
ck(P.f3PaceF(0) === 1 && P.f3PaceF(0.5) === 1.25, 'checkpoint funnel pace x1.25 in rain, x1 dry (S10.4)');
ck(P.fogDay(720) === 0.45 && P.fogDay(0) === 1 && P.fogDay(300) === 1, 'radiation fog: full at night, burned to 0.45 at noon');

/* --- the forecast walks the same model --- */
const nc = P.nextChange(777, 'oak', 5000, 300);
ck(nc.inMin >= 5 && nc.inMin <= 360 && typeof nc.state === 'string', 'nextChange returns a state 5-360 game min out');

/* --- static seams in the shipped file --- */
ck(count(src, 'id="weatherw1"') === 1, 'weatherw1 block present exactly once');
ck(count(src, '__W1.gripF()') === 1 && src.includes('else if(W.wet>0.8)surfMu*=0.74'),
   'surfMu rides the continuous grip; the legacy steps survive only as fallback');
ck(count(src, '__W1.wetDrive()') === 1, 'groundTick takes the W1 wet drive');
ck(count(src, '__W1.fogD()') === 1, 'envTick fog target is W1 fogD');
ck(count(src, '__W1.sunF()') === 1, 'envTick sun takes the W1 cloud factor');
ck(count(src, '__W1.hydroF(c,dt)') === 1, 'hydroplane hook sits before driveStep');
ck(count(src, '__W1.windPush(c,dt,windA)') === 1, 'wind-pressure hook sits after driveStep (wind angle passed from the closure)');
ck(count(src, '__W1.strikeTick(dt)') === 1, 'lightning is W1-scheduled in the rain block');
ck(count(src, '__W1.presetIdx()') === 1 && count(src, '__W1.sprayF()') === 1, 'wxTick publishes the W1 preset + runs the traffic spray loop');
ck(count(src, '__W1.rainCfg()') === 1 && count(src, '__W1.clothF()') === 1 && count(src, '__W1.breathDue()') === 1, 'envTick applies rain config + cloth tint + breath fog from W1');
ck(src.includes('__TORLINA__') && src.includes('window.__WET'), 'the module reaches SAVE/WET only through the shipped bridges (main script is closure-scoped)');
ck(count(src, 'wxForcedT<=0&&!window.__W1') === 1, 'the legacy preset walk stands down when W1 is loaded');
ck(count(src, '__W1.visM()') === 2, 'F2 consults visibility at exactly the two acquisition seams');
ck(src.includes('d<Math.min(340,(window.__W1?__W1.visM():340))'), 'F2 pull-out gate: radar files at any range, the pull-out needs the visual');
ck(count(src, '__W1.f3PaceF()') === 1, 'F3 funnel pace consults W1 once (the queue spawn)');
ck(count(src, 'window.__W1BLIP||1') === 2, 'the strike blip factor rides INT + porch lights');
ck(count(src, "case 'wx': return p7DecWx(m);") === 1, 'P7 codec routes wx');
ck(src.includes("else if(msg.t==='wx'){ /* W1 weather flows host -> guests only; a guest wx is dropped */ }"),
   'a guest wx is dropped at the host (weather is host-simulated, S10.5)');
ck(src.includes("sendWX:function(msg){ try{ if(P7.mode==='hosting')"), 'sendWX can only broadcast from the host');
ck(count(src, '__W1.forceIdx(i)') === 2 && count(src, '__W1.forceNext()') === 1, 'panel chips (x2) + Y key force through W1');
ck(src.includes('__W1.forecast'), 'the phone WEATHER app reads the front forecast');
ck(src.includes('__W1.roadText()'), 'the road readout reports the integrator');
/* untouched laws */
ck(src.includes('SUSTAIN_S:2.5') && src.includes('BEAM_M:120'), 'F2 radar thresholds (P7/P8) untouched by weather (S10.4)');
ck(!src.slice(src.indexOf('/*F3-PURE-BEGIN'), src.indexOf('/*F3-PURE-END*/')).includes('__W1'),
   'F3 plan stays pure in (region, night) — checkpoint likelihood is weather-indifferent (S10.4)');
ck(src.includes('SAVE.wx1'), 'the model persists as SAVE.wx1 (seed + abs)');
ck(src.includes('ENGSAMP') && src.includes('-ps2'), 'shipped markers intact (ENGSAMP / -ps2 cards)');

console.log(`W1 HARNESS: ${pass} pass / ${fail} fail`);
process.exit(fail ? 1 : 0);
