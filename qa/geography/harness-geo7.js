/* GEO PHASE 7 pure-math + wiring harness — Georgetown island, GW Parkway leg,
   cross-town leg, Potomac channel + bridge hold, connector. Run: node harness-geo7.js <index.html> */
const fs=require('fs');
const src=fs.readFileSync(process.argv[2],'utf8');
let pass=0, fail=0;
function ok(c,m){ if(c)pass++; else { fail++; console.log('FAIL:',m); } }
function approx(a,b,t,m){ ok(Math.abs(a-b)<=t, m+' ('+a+' vs '+b+' tol '+t+')'); }
function extractBlock(b,e){ const i=src.indexOf(b), j=src.indexOf(e);
  if(i<0||j<0||j<i) throw new Error('block not found: '+b);
  return src.slice(i+b.length, j); }
function extractFn(name){ const i=src.indexOf('function '+name+'(');
  if(i<0) throw new Error('fn not found: '+name);
  let d=0, j=i;
  for(; j<src.length; j++){ const ch=src[j];
    if(ch==='{')d++; else if(ch==='}'){ d--; if(d===0){ j++; break; } } }
  return src.slice(i,j); }

/* ---- pure blocks ---- */
const JOB03 = extractBlock('/*JOB03-PURE-BEGIN*/','/*JOB03-PURE-END*/');
const G7PURE = extractBlock('/*GEO7-PURE-BEGIN*/','/*GEO7-PURE-END*/');
const G6PURE = extractBlock('/*GEO6-PURE-BEGIN*/','/*GEO6-PURE-END*/');
eval(JOB03);
eval(G6PURE);
eval(G7PURE);

/* stubs for the shipped J3HEIGHT / J3ASPHALT chain (the geo6 pattern) */
var J3SEA = -19.5;
function J3SURF(){ return 2.6; }
function G4HEIGHT(){ return null; }
function G5HEIGHT(){ return null; }
J3SEG = function(){ return null; }; /* assignment, not a declaration: the JOB03 block leaves J3SEG null and J3HEIGHT opens with if(!J3SEG) */
eval(extractFn('J3HEIGHT'));
eval(extractFn('J3ASPHALT'));

/* ---- island + legs ---- */
ok(G7B.x0===-2900&&G7B.x1===-1500&&G7B.z0===7650&&G7B.z1===8750,'G7B bounds');
ok(G7ALEN>850&&G7ALEN<930,'leg A length in band: '+G7ALEN.toFixed(1));
ok(G7BLEN>1230&&G7BLEN<1310,'leg B length in band: '+G7BLEN.toFixed(1));
var a0=G7POINTA(0); approx(a0.x,-2840,0.01,'leg A starts at the Georgetown west edge'); approx(a0.z,8150,0.01,'leg A start z');
var aE=G7POINTA(G7ALEN); approx(aE.x,-2480,0.01,'leg A ends at the apron join'); approx(aE.z,7452,0.01,'leg A end z');
var b0=G7POINTB(0); approx(b0.x,-1560,0.01,'leg B starts at the waterfront'); approx(b0.z,8660,0.01,'leg B start z');
var bE=G7POINTB(G7BLEN); approx(bE.x,-1300,0.01,'leg B lands at the SE connector'); approx(bE.z,9900,0.01,'leg B end z');

/* ---- gate planes sit on their centrelines (the four GEO7 crossings) ---- */
function projD(pts,cum,x,z){ return g7ProjOn(pts,cum,x,z).d; }
ok(projD(G7ROADB,G7BCUM,-1462,9200)<4,'gt-dc plane on the cross-town centreline: '+projD(G7ROADB,G7BCUM,-1462,9200).toFixed(2));
ok(projD(G7ROADB,G7BCUM,-1425,9350)<4,'dc-gt plane on the cross-town centreline: '+projD(G7ROADB,G7BCUM,-1425,9350).toFixed(2));
ok(projD(G7ROADA,G7ACUM,-2848,8000)<4,'gt-tysons plane on the parkway centreline: '+projD(G7ROADA,G7ACUM,-2848,8000).toFixed(2));
ok(projD(G7ROADA,G7ACUM,-2854,7900)<4,'tysons-gt plane on the parkway centreline: '+projD(G7ROADA,G7ACUM,-2854,7900).toFixed(2));

/* ---- heights ---- */
var hc=G7HEIGHT(-2200,8200); ok(hc>1.8&&hc<3.6,'island centre height sane: '+hc.toFixed(2));
var hm=G7HEIGHT(-2195,8370); ok(hm>1.6&&hm<3.8,'M Street height sane: '+hm.toFixed(2));
ok(G7HEIGHT(-2400,8890)<-19,'Potomac channel bed dives: '+G7HEIGHT(-2400,8890).toFixed(1));
var hold=G7POINTB(g7ProjOn(G7ROADB,G7BCUM,-1515,8950).s);
ok(G7HEIGHT(hold.x,hold.z)>0,'bridge hold keeps the cross-town deck up over the channel: '+G7HEIGHT(hold.x,hold.z).toFixed(2));
ok(G7HEIGHT(-2840,8150)!==null&&G7HEIGHT(-2840,8150)>1,'leg A start on Georgetown ground');

/* ---- terrain scoping: the G7 hook must not leak onto other maps' land ---- */
ok(G7TERRAIN(-600,8600)===null,'G7TERRAIN null on the DC-295 corridor land');
ok(G7TERRAIN(-2200,8200)===null,'G7TERRAIN null inside the island');
ok(G7TERRAIN(-1200,10000)===null,'G7TERRAIN null inside the Southeast island');
var tA=G7TERRAIN(G7POINTA(700).x,G7POINTA(700).z); ok(tA!==null&&tA>0,'G7TERRAIN carries the parkway strip (sampled N of the island, s=700)');

/* ---- asphalt ---- */
ok(G7ASPHALT(-2200,8360,4),'M Street is asphalt');
ok(G7ASPHALT(-2195,8365,4),'Wisconsin Ave is asphalt');
ok(!G7ASPHALT(-2050,8250,4),'residential block interior is not asphalt');
ok(G7ASPHALT(-1180,9900,4),'the Southeast landing connector is asphalt');
var pA=G7POINTA(700); ok(G7ASPHALT(pA.x,pA.z,4),'parkway centreline is asphalt');
var pB=G7POINTB(600); ok(G7ASPHALT(pB.x,pB.z,4),'cross-town centreline is asphalt');
ok(!G7ASPHALT(-2400,8890,4),'the channel is not asphalt');

/* ---- shipped-chain wiring (the real J3HEIGHT / J3ASPHALT from the file) ---- */
approx(J3HEIGHT(-2200,8200),G7HEIGHT(-2200,8200),0.001,'J3HEIGHT routes Georgetown to G7HEIGHT');
approx(J3HEIGHT(-1200,10000),G6HEIGHT(-1200,10000),0.001,'J3HEIGHT inside Southeast still equals G6HEIGHT (G6 wins)');
ok(J3ASPHALT(-1180,9900,4)===true,'J3ASPHALT sees the connector through the G7 hook');
ok(J3ASPHALT(-2200,8360,4)===true,'J3ASPHALT sees M Street through the G7 hook');

/* ---- freeway segment mapping for F2 (leg B -> i95, leg A -> i495, island -> none) ---- */
ok(G7SEG(pB.x,pB.z)==='i95','cross-town leg maps to grp i95');
ok(G7SEG(pA.x,pA.z)==='i495','parkway leg maps to grp i495');
ok(G7SEG(-2200,8200)===null,'island interior maps to no freeway segment');

/* ---- shipped data presence (string level; behaviour is probe-verified) ---- */
['gt-dc','dc-gt','gt-tysons','tysons-gt'].forEach(function(id){
  ok(src.indexOf("id:'"+id+"'")>=0,'FW gate present: '+id); });
['i95-gt-merge','i95-gt-med','i495-gt-merge','i495-gt-med'].forEach(function(id){
  ok(src.indexOf("id:'"+id+"'")>=0,'F2 post present: '+id); });
ok(src.indexOf('georgetown:[')>=0,'F3 georgetown sites authored');
var fr=/var F3_REGIONS=\[[^\]]*\]/.exec(src);
ok(fr&&fr[0].indexOf('georgetown')>=0,"F3_REGIONS activates 'georgetown' (LEFTOVERS PASS item 3: authored sites went live)");
ok(src.indexOf("return 'georgetown'")>=0,'regionAt knows georgetown');
ok(src.indexOf('__GEO7')>=0,'__GEO7 probe present');

console.log('GEO7 harness: '+pass+' pass / '+fail+' fail');
process.exit(fail?1:0);
