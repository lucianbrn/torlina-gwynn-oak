/* 46 TORLINA interior — built room by room from the owner's two blueprints (site-study/blueprints/46-level1.jpg, 46-level2.jpg).
   Loaded BEFORE the 30 ms game body; the game calls window.__INT46.build(ctx) once with the closure context
   (ctx.ev(js) evaluates inside the game closure; ctx.THREE, ctx.SHELL46, ctx.world, ctx.colliders, ctx.addCollider(x,z,w,d,floor),
   ctx.INT_LIGHTS, ctx.LOCKED_DOORS, ctx.inside(), ...). Local frame = SHELL46.g at world (400,0,0): x -5.5..5.5 (W 11), z -6.5..6.5 (D 13),
   north (back deck / slider) = -z, south (front door) = +z, east (stairs, L1 bathroom, TV wall) = +x. L1 floor y=0, L2 floor y=2.44.
   Rooms register themselves in window.__INT46.rooms.<key> = {built:true, pieces:N}; shared helpers live in window.__INT46.lib after the shell builds. */
window.__INT46={version:1,rooms:{},lib:null};
window.__INT46.build=function(ctx){
  var THREE=ctx.THREE, S=ctx.SHELL46, g=S.g, world=ctx.world, INT_LIGHTS=ctx.INT_LIGHTS;
  var pieces=0;
  var W=11, D=13, H1=2.44, L2=2.44, CEIL1=2.40, CEIL2=4.90, HTOP=4.92, TE=0.15, TI=0.12;
  var MU=THREE.BufferGeometryUtils||null; var mergeFn=MU&&(MU.mergeGeometries||MU.mergeBufferGeometries);
  function ev(s,dflt){try{return ctx.ev(s);}catch(e){return dflt;}}
  var qualityTexture=ev('typeof qualityTexture==="function"?qualityTexture:null',null);
  /* ================= textures / materials ================= */
  var TEXBASE=(window.__INT46_BASE||'assets/int46/')+'tex/'; var tl=new THREE.TextureLoader(); var TEXCACHE={};
  function tex(set,kind,srgb){var k=set+'/'+kind; if(TEXCACHE[k])return TEXCACHE[k];
    var t=tl.load(TEXBASE+set+'/'+kind+'.webp'); t.wrapS=t.wrapT=THREE.RepeatWrapping;
    if(srgb){if(THREE.SRGBColorSpace!==undefined)t.colorSpace=THREE.SRGBColorSpace; else if(THREE.sRGBEncoding!==undefined)t.encoding=THREE.sRGBEncoding;}
    if(kind==='ao'&&t.channel!==undefined)t.channel=0;
    if(qualityTexture){try{qualityTexture(t);}catch(e){}}
    TEXCACHE[k]=t; return t;}
  /* PBR material whose textures tile every `tile` metres; geometry UVs are baked in metres (boxG/planeG), so repeat = 1/tile */
  function pbr(set,tile,opts){opts=opts||{}; var rep=1/tile; var m=new THREE.MeshStandardMaterial({color:opts.color!==undefined?opts.color:0xffffff,roughness:opts.roughness!==undefined?opts.roughness:1,metalness:0});
    var kinds=opts.kinds||['diffuse','normal','rough','ao'];
    kinds.forEach(function(kd){var t=tex(set,kd,kd==='diffuse'); t.repeat.set(rep,rep);
      if(kd==='diffuse')m.map=t; else if(kd==='normal'){m.normalMap=t; m.normalScale=new THREE.Vector2(opts.normal||0.6,opts.normal||0.6);} else if(kd==='rough')m.roughnessMap=t; else if(kd==='ao'){m.aoMap=t; m.aoMapIntensity=opts.ao!==undefined?opts.ao:0.6;}});
    m.name=set; return m;}
  var M={};
  M.wall=pbr('white_stucco',2.0,{color:0xf8eedb,roughness:0.95,normal:0.35,kinds:['diffuse','normal','rough']}); M.wall.name='wall';
  M.ceil=pbr('ceiling_interior',2.0,{color:0xf2ecdf,roughness:0.95,normal:0.25,kinds:['normal']}); M.ceil.name='ceiling'; M.ceil.emissive=new THREE.Color(0xfff6ea); M.ceil.emissiveIntensity=0.07;
  M.carpet=pbr('carpet_cream',0.6,{color:0xab9b89,roughness:1,normal:0.8,ao:0.5}); M.carpet.name='carpet';
  M.tile=pbr('floor_tiles_08',1.5,{color:0xe8e2d8,roughness:0.55,normal:0.5}); M.tile.name='bathtile';
  M.trim=new THREE.MeshStandardMaterial({color:0xf1e9d8,roughness:0.42,metalness:0,name:'trim'});
  M.door=new THREE.MeshStandardMaterial({color:0xf1e9d8,roughness:0.4,metalness:0,name:'door'}); M.doorPanel=new THREE.MeshStandardMaterial({color:0xe4dfd5,roughness:0.5,metalness:0,name:'doorpanel'});
  M.frontDoor=new THREE.MeshStandardMaterial({color:0xefe7d5,roughness:0.42,metalness:0,name:'frontdoor'}); /* OWNER 12-09 (photo 11): every door is a plain flat white slab in the wall colour, the front door too */
  M.metal=new THREE.MeshStandardMaterial({color:0xc8c8c4,roughness:0.3,metalness:0.9,name:'metal'}); M.knob=new THREE.MeshStandardMaterial({color:0xd6d6d4,roughness:0.28,metalness:0.45,name:'knob'}); M.knob.envMapIntensity=1.0; M.hinge=new THREE.MeshStandardMaterial({color:0xcdb88e,roughness:0.5,metalness:0.25,name:'hinge'});
  M.bronze=new THREE.MeshStandardMaterial({color:0x2e2a26,roughness:0.5,metalness:0.6,name:'bronze'});
  M.rail=pbr('walnut_veneer_02',1.0,{color:0x7a5436,roughness:0.5,normal:0.4,kinds:['diffuse','normal','rough']}); M.rail.name='rail';
  M.glass=new THREE.MeshStandardMaterial({color:0xd6e8ef,roughness:0.05,metalness:0.1,transparent:true,opacity:0.22,depthWrite:false,side:THREE.DoubleSide,name:'glass'});
  M.frost=new THREE.MeshStandardMaterial({color:0xe6eef0,roughness:0.6,metalness:0,transparent:true,opacity:0.75,side:THREE.DoubleSide,name:'frost'});
  M.curtain=pbr('terlenka',0.3,{color:0xcfc5b2,roughness:1,normal:0.7,kinds:['diffuse','normal','rough']}); M.curtain.name='curtain'; M.curtain.side=THREE.DoubleSide;
  M.mat=pbr('dirty_carpet',0.6,{color:0x4a4038,roughness:1,normal:0.8,kinds:['diffuse','normal','rough']}); M.mat.name='doormat';
  M.lamp=new THREE.MeshStandardMaterial({color:0xfff3df,emissive:0xffe0b0,emissiveIntensity:1.25,roughness:0.6,metalness:0,name:'lampdome'});
  M.lampOff=new THREE.MeshStandardMaterial({color:0xf2eee6,roughness:0.6,metalness:0,name:'lampoff'});
  M.plate=new THREE.MeshStandardMaterial({color:0xf4f2ec,roughness:0.5,metalness:0,name:'plate'});
  /* canvases: window view + venetian blind */
  function viewCanvas(){var cv=document.createElement('canvas'); cv.width=512; cv.height=256; var c=cv.getContext('2d');
    var sky=c.createLinearGradient(0,0,0,150); sky.addColorStop(0,'#86b2d8'); sky.addColorStop(1,'#dce8ee'); c.fillStyle=sky; c.fillRect(0,0,512,150);
    c.fillStyle='#d9cdb4'; c.fillRect(300,86,212,80); c.fillStyle='#6b5a44'; c.fillRect(300,80,212,10); c.fillStyle='#8aa9c0'; for(var i=0;i<5;i++)c.fillRect(312+i*42,100,20,26);
    c.fillStyle='#3f6a35'; for(var k=0;k<14;k++){c.beginPath(); c.ellipse(20+k*38,142,26+(k%3)*6,30+(k%2)*10,0,0,7); c.fill();}
    c.fillStyle='#4f7a3a'; for(var k2=0;k2<14;k2++){c.beginPath(); c.ellipse(38+k2*38,150,22,18,0,0,7); c.fill();}
    var lawn=c.createLinearGradient(0,160,0,256); lawn.addColorStop(0,'#6f944a'); lawn.addColorStop(1,'#587a3a'); c.fillStyle=lawn; c.fillRect(0,158,512,98);
    c.fillStyle='#a79d8a'; c.fillRect(0,196,512,6);
    var t=new THREE.CanvasTexture(cv); if(THREE.SRGBColorSpace!==undefined)t.colorSpace=THREE.SRGBColorSpace; return t;}
  function blindCanvas(){var cv=document.createElement('canvas'); cv.width=64; cv.height=256; var c=cv.getContext('2d'); c.fillStyle='#ececea'; c.fillRect(0,0,64,256);
    for(var y=0;y<256;y+=12){c.fillStyle='#f6f6f4'; c.fillRect(0,y,64,8); c.fillStyle='#b9b7b2'; c.fillRect(0,y+8,64,2); c.fillStyle='#d8d6d1'; c.fillRect(0,y+10,64,2);}
    c.fillStyle='#c9c7c2'; c.fillRect(14,0,2,256); c.fillRect(48,0,2,256);
    var t=new THREE.CanvasTexture(cv); t.wrapS=t.wrapT=THREE.RepeatWrapping; if(THREE.SRGBColorSpace!==undefined)t.colorSpace=THREE.SRGBColorSpace; return t;}
  /* backyard panorama behind the slider (replaces the game's painted dawn backdrop at z=-13.5): sky, tree line, neighbour fence, lawn */
  function yardCanvas(){var cv=document.createElement('canvas'); cv.width=1024; cv.height=288; var c=cv.getContext('2d');
    var sky=c.createLinearGradient(0,0,0,120); sky.addColorStop(0,'#8fb0cf'); sky.addColorStop(1,'#d6dfe3'); c.fillStyle=sky; c.fillRect(0,0,1024,130);
    c.fillStyle='rgba(255,255,255,0.5)'; [[150,30,110,12],[480,22,140,14],[820,40,90,11]].forEach(function(k){c.beginPath(); c.ellipse(k[0],k[1],k[2],k[3],0,0,7); c.fill();});
    function tree(x,y,r,h,col){c.fillStyle=col; c.beginPath(); c.ellipse(x,y,r,h,0,0,7); c.fill();}
    for(var i=0;i<16;i++){var x=i*68-10; tree(x,118,52+(i%3)*10,54+(i%4)*10,'#44593a');}
    for(var j=0;j<16;j++){var x2=j*68+24; tree(x2,140,44+(j%2)*10,40+(j%3)*8,'#55704a');}
    c.fillStyle='#5a4b3a'; for(var t=0;t<16;t++)c.fillRect(t*68+20,160,6,24);
    /* neighbour fence 1.8 m tall: y 164..268 */
    c.fillStyle='#9c8f79'; c.fillRect(0,164,1024,104); c.fillStyle='#857863'; for(var f=0;f<128;f++)c.fillRect(f*8+6,164,2,104); c.fillStyle='#76695a'; c.fillRect(0,178,1024,5); c.fillRect(0,248,1024,5); c.fillStyle='#6b5f4f'; for(var pz=0;pz<9;pz++)c.fillRect(pz*120+30,160,8,108);
    var lawn=c.createLinearGradient(0,268,0,288); lawn.addColorStop(0,'#6f8c50'); lawn.addColorStop(1,'#5f7a44'); c.fillStyle=lawn; c.fillRect(0,268,1024,20);
    var t2=new THREE.CanvasTexture(cv); if(THREE.SRGBColorSpace!==undefined)t2.colorSpace=THREE.SRGBColorSpace; return t2;}
  M.view=new THREE.MeshBasicMaterial({map:viewCanvas(),color:0xd8d8d8,name:'view'});
  M.yard=new THREE.MeshBasicMaterial({map:yardCanvas(),color:0xdedede,name:'yard'});
  ['wall','ceil','carpet','tile','trim','door','doorPanel','frontDoor','rail','curtain','mat','lamp','lampOff','plate','frost'].forEach(function(k){M[k].envMapIntensity=0.18;}); M.metal.envMapIntensity=0.6; M.bronze.envMapIntensity=0.5; M.glass.envMapIntensity=0.5;
  var blindT=blindCanvas(); M.blind=new THREE.MeshStandardMaterial({map:blindT,roughness:0.7,metalness:0,side:THREE.DoubleSide,name:'blind'});
  /* ================= geometry helpers (UVs in metres) ================= */
  /* UVs in metres; opt {ax:'x'|'z',uo,vo} aligns the long faces to world coordinates so adjacent wall segments tile seamlessly
     (BoxGeometry faces: 0 +x (u mirrored along z), 1 -x, 2 +y, 3 -y, 4 +z, 5 -z (u mirrored along x); v always rises with +y) */
  function uvBox(geo,w,h,d,opt){var uv=geo.attributes.uv; var dims=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]]; var ax=opt&&opt.ax, uo=opt?opt.uo||0:0, vo=opt?opt.vo||0:0;
    for(var f=0;f<6;f++){var du=0,dv=0; if(ax&&f!==2&&f!==3){dv=vo; if(ax==='z'){if(f===0)du=-(uo+d); else if(f===1)du=uo;} else {if(f===4)du=uo; else if(f===5)du=-(uo+w);}}
      for(var i=0;i<4;i++){var k=f*4+i; uv.setXY(k,uv.getX(k)*dims[f][0]+du,uv.getY(k)*dims[f][1]+dv);}} return geo;}
  function boxG(w,h,d,opt){return uvBox(new THREE.BoxGeometry(w,h,d),w,h,d,opt);}
  function planeG(w,h){var geo=new THREE.PlaneGeometry(w,h); var uv=geo.attributes.uv; for(var i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w,uv.getY(i)*h); return geo;}
  function stripUV(geo){ /* drop extra attributes so geometries of every primitive type merge */ var keep={position:1,normal:1,uv:1}; Object.keys(geo.attributes).forEach(function(k){if(!keep[k])geo.deleteAttribute(k);}); geo.morphAttributes={}; return geo;}
  /* batcher: collects geometry per material, merges into one mesh per material on flush(parent) */
  function makeBatcher(){var buckets=[]; var B={count:0};
    B.put=function(geo,mat,x,y,z,rx,ry,rz){stripUV(geo); var m=new THREE.Matrix4(); m.compose(new THREE.Vector3(x||0,y||0,z||0),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx||0,ry||0,rz||0)),new THREE.Vector3(1,1,1)); geo.applyMatrix4(m);
      var b=null; for(var i=0;i<buckets.length;i++)if(buckets[i].mat===mat){b=buckets[i];break;} if(!b){b={mat:mat,list:[]}; buckets.push(b);} b.list.push(geo); B.count++; pieces++; return geo;};
    B.box=function(w,h,d,mat,x,y,z,ry,rx,rz,uvopt){return B.put(boxG(w,h,d,uvopt),mat,x,y,z,rx||0,ry||0,rz||0);};
    B.flush=function(parent,label){var out=[]; buckets.forEach(function(b){var geo; if(mergeFn&&b.list.length>1){geo=mergeFn(b.list,false);} else if(b.list.length===1){geo=b.list[0];} else return;
      if(!geo){console.warn('TORLINA INT46: geometry merge failed for '+b.mat.name); geo=b.list[0];} var mesh=new THREE.Mesh(geo,b.mat); mesh.name='int46:'+(label||'shell')+':'+(b.mat.name||'mat'); mesh.castShadow=!(b.mat.transparent||b.mat===M.view||b.mat===M.blind); mesh.receiveShadow=true; parent.add(mesh); out.push(mesh);}); buckets=[]; return out;};
    return B;}
  var B=makeBatcher();
  /* axis-aware box: 'x' walls run along x (across = z); 'z' walls run along z (across = x) */
  function pb(axis,along,h,across,mat,a,y,c,bat){bat=bat||B; var uvo={ax:axis,uo:a-along/2,vo:y-h/2}; if(axis==='x')return bat.box(along,h,across,mat,a,y,c,0,0,0,uvo); return bat.box(across,h,along,mat,c,y,a,0,0,0,uvo);}
  /* ================= 1. clear the sketch build (box furniture, bare walls, flat floor, old slider panels) ================= */
  var SLIDER=ev('SLIDER',null), SLIDER_COL=ev('SLIDER_COL',null);
  (function(){var kill=[]; g.children.forEach(function(o){if(o.isMesh)kill.push(o);}); kill.forEach(function(o){g.remove(o); if(o.geometry)o.geometry.dispose();}); window.__INT46.removedSketchMeshes=kill.length;})();
  /* old 46 colliders (floor-indexed, inside the shell box) go; the slider collider and the deck colliders (no floor index) stay */
  (function(){var C=ctx.colliders; var n=0; for(var i=C.length-1;i>=0;i--){var c=C[i]; if(c===SLIDER_COL)continue; if(c.floor===undefined)continue; if(c.x1>=393.5&&c.x2<=406.5&&c.z1>=-7&&c.z2<=7){C.splice(i,1); n++;}} window.__INT46.removedColliders=n;})();
  function col(x,z,w,d,floor){ctx.addCollider(400+x,z,w,d,floor);}
  /* ================= 2. walls with openings + baseboards ================= */
  function baseboard(axis,c,s0,s1,y0,t,faces){var len=s1-s0; if(len<0.03)return; if(y0>1)y0+=0.006; var bh=0.1,bd=0.013,cx=(s0+s1)/2; (faces||[1,-1]).forEach(function(sg){var off=sg*(t/2+bd/2); pb(axis,len,bh,bd,M.trim,cx,y0+bh/2,c+off);});}
  /* wall(axis, c, a0, a1, y0, y1, t, holes[{a0,a1,y0,y1}], {faces:[1|-1], baseY:[levels]}) */
  function wall(axis,c,a0,a1,y0,y1,t,holes,opts){opts=opts||{}; holes=(holes||[]).slice().sort(function(p,q){return p.a0-q.a0;}); var cur=a0;
    var OV=0.012; function seg(s0,s1,yb,yt){if(s1-s0<0.005||yt-yb<0.005)return; s0-=OV; s1+=OV; if(yb>y0)yb-=OV; if(yt<y1)yt+=OV; pb(axis,s1-s0,yt-yb,t,M.wall,(s0+s1)/2,(yb+yt)/2,c);}
    holes.forEach(function(h){seg(cur,h.a0,y0,y1); seg(h.a0,h.a1,y0,h.y0); seg(h.a0,h.a1,h.y1,y1); cur=h.a1;}); seg(cur,a1,y0,y1);
    (opts.baseY||[y0]).forEach(function(by){var c2=a0-0.012; holes.forEach(function(h){if(h.y0<=by+0.02&&h.y1>by){baseboard(axis,c,c2,h.a0-0.072,by,t,opts.faces); c2=h.a1+0.072;}}); baseboard(axis,c,c2,a1+0.012,by,t,opts.faces);});}
  /* door frame (jambs + head + casing both faces) */
  function doorway(axis,c,cx,w,h,t,y0,casingFaces){var jw=0.045,jd=t+0.02; pb(axis,jw,h,jd,M.trim,cx-w/2+jw/2,y0+h/2,c); pb(axis,jw,h,jd,M.trim,cx+w/2-jw/2,y0+h/2,c); pb(axis,w,jw,jd,M.trim,cx,y0+h-jw/2,c);
    (casingFaces||[1,-1]).forEach(function(sg){var off=c+sg*(t/2+0.008); pb(axis,0.07,h+0.07,0.016,M.trim,cx-w/2-0.035,y0+(h+0.07)/2,off); pb(axis,0.07,h+0.07,0.016,M.trim,cx+w/2+0.035,y0+(h+0.07)/2,off); pb(axis,w+0.14,0.07,0.016,M.trim,cx,y0+h+0.035,off);});}
  /* door slab group (own batcher, so it can be swung). hinge=-1 at the low end of the axis, +1 at the high end. open = radians added to the closed yaw. */
  var DOOR_GROUPS=[];
  function door(axis,c,cx,w,h,t,y0,o){o=o||{}; var jw=0.045, sw=w-2*jw-0.02, sh=h-0.02, st=0.04; var hinge=o.hinge||-1; var mat=o.mat||M.door;
    var grp=new THREE.Group(); grp.name='int46:door:'+(o.label||''); var hx=cx+hinge*(w/2-jw-0.012); if(axis==='x')grp.position.set(hx,y0,c); else grp.position.set(c,y0,hx);
    var yaw0=(axis==='x')?(hinge<0?0:Math.PI):(hinge<0?-Math.PI/2:Math.PI/2); grp.rotation.y=yaw0+(o.open||0);
    var DB=makeBatcher(); DB.box(sw,sh,st,mat,sw/2,sh/2+0.01,0);
    if(o.panels){var pw=sw*0.36, rows=[[0.12,0.52],[0.70,0.60],[1.36,0.60]]; var pm=(mat===M.door)?M.doorPanel:mat; rows.forEach(function(r){[sw*0.27,sw*0.73].forEach(function(px){DB.box(pw,r[1],st+0.018,pm,px,r[0]+r[1]/2+0.01,0); DB.box(pw-0.05,r[1]-0.05,st+0.026,mat,px,r[0]+r[1]/2+0.01,0);});});}
    var hxp=sw-0.075; [1,-1].forEach(function(sg){var zc=sg*(st/2+0.006); DB.put(new THREE.CylinderGeometry(0.03,0.03,0.012,16),M.metal,hxp,1.02,zc,Math.PI/2,0,0); DB.put(new THREE.SphereGeometry(0.03,14,10).scale(1,1,0.75),M.knob,hxp,1.02,sg*(st/2+0.04)); /* satin-silver knob (photo 11), no lever */ DB.put(new THREE.CylinderGeometry(0.009,0.009,0.03,8),M.metal,hxp,1.02,sg*(st/2+0.016),Math.PI/2,0,0);
      if(o.deadbolt){DB.put(new THREE.CylinderGeometry(0.022,0.022,0.01,12),M.metal,hxp,1.18,zc,Math.PI/2,0,0);}});
    [0.25,sh/2,sh-0.25].forEach(function(hy){DB.box(0.012,0.09,0.03,M.hinge,-0.004,hy,0);}); /* hinges: painted-over brass (photo 11) */
    DB.flush(grp,'door'); g.add(grp); grp.userData={axis:axis,w:sw,open:o.open||0,label:o.label}; DOOR_GROUPS.push(grp); pieces+=1; return grp;}
  function switchPlate(axis,c,cx,y0,t,face){pb(axis,0.075,0.12,0.01,M.plate,cx,y0+1.2,c+face*(t/2+0.005)); pb(axis,0.012,0.03,0.014,M.plate,cx,y0+1.2,c+face*(t/2+0.012));}
  /* window: hole already cut by wall(); builds lining, sill, muntins, glass, outside view, blinds + curtains */
  function windowAt(axis,c,cx,w,sill,top,t,outSign,o){o=o||{}; var h=top-sill, y0=sill; var lw=0.04, ld=t+0.02;
    pb(axis,lw,h,ld,M.trim,cx-w/2+lw/2,y0+h/2,c); pb(axis,lw,h,ld,M.trim,cx+w/2-lw/2,y0+h/2,c); pb(axis,w,lw,ld,M.trim,cx,top-lw/2,c); pb(axis,w,lw,ld,M.trim,cx,y0+lw/2,c);
    pb(axis,w+0.16,0.035,t/2+0.07,M.trim,cx,y0+lw+0.0175,c-outSign*0.035); /* inside sill ledge */
    (function(){var off=c-outSign*(t/2+0.008); pb(axis,0.07,h+0.07,0.016,M.trim,cx-w/2-0.035,y0+h/2+0.035,off); pb(axis,0.07,h+0.07,0.016,M.trim,cx+w/2+0.035,y0+h/2+0.035,off); pb(axis,w+0.14,0.07,0.016,M.trim,cx,top+0.035,off);})();
    var gw=w-2*lw, gh=h-2*lw; pb(axis,0.03,gh,0.03,M.trim,cx,y0+h/2,c); pb(axis,gw,0.03,0.03,M.trim,cx,y0+lw+gh*0.55,c); /* muntins */
    var gl=planeG(gw,gh); var ry=(axis==='x')?0:Math.PI/2; B.put(gl,o.frost?M.frost:M.glass,(axis==='x')?cx:c,y0+h/2,(axis==='x')?c:cx,0,ry,0);
    var vw=w+1.6, vh=h+1.2; var vp=planeG(vw,vh); var vry=(axis==='x')?(outSign>0?Math.PI:0):(outSign>0?-Math.PI/2:Math.PI/2); var vc=c+outSign*0.55; B.put(vp,M.view,(axis==='x')?cx:vc,y0+h/2+0.1,(axis==='x')?vc:cx,0,vry,0);
    /* blinds: headrail + slats down to o.blind (0..1 of the height) */
    var bf=o.blind!==undefined?o.blind:0.55; var ic=c-outSign*(t/2+0.045); pb(axis,gw,0.04,0.045,M.plate,cx,top-0.02,ic);
    if(bf>0){var bh=gh*bf; var bp=planeG(gw-0.02,bh); var bt=blindT; var bry=(axis==='x')?0:Math.PI/2; B.put(bp,M.blind,(axis==='x')?cx:ic,top-lw-bh/2,(axis==='x')?ic:cx,0,bry,0);}
    if(o.curtain!==false){var rc=c-outSign*(t/2+0.1); var rl=w+0.7; var rod=new THREE.CylinderGeometry(0.013,0.013,rl,10); B.put(rod,M.bronze,(axis==='x')?cx:rc,top+0.13,(axis==='x')?rc:cx,(axis==='z')?Math.PI/2:0,0,(axis==='x')?Math.PI/2:0);
      [-1,1].forEach(function(sg){var fin=new THREE.SphereGeometry(0.03,8,6); B.put(fin,M.bronze,(axis==='x')?cx+sg*rl/2:rc,top+0.13,(axis==='x')?rc:cx+sg*rl/2);
        var cw=0.42, ch=h+0.28; var cg=new THREE.PlaneGeometry(cw,ch,10,1); var pos=cg.attributes.position; for(var i=0;i<pos.count;i++){var u=pos.getX(i)/cw+0.5; pos.setZ(i,Math.sin(u*Math.PI*5)*0.035);} cg.computeVertexNormals(); var uv=cg.attributes.uv; for(var k=0;k<uv.count;k++)uv.setXY(k,uv.getX(k)*cw,uv.getY(k)*ch);
        var ccx=cx+sg*(w/2+0.1); var cry=(axis==='x')?0:Math.PI/2; B.put(cg,M.curtain,(axis==='x')?ccx:rc-outSign*0.01,top+0.1-ch/2,(axis==='x')?rc-outSign*0.01:ccx,0,cry,0);});}}
  /* ceiling fixture: base ring + frosted dome (emissive) + optional warm point light registered in INT_LIGHTS */
  var LIGHTS=[];
  function fixture(x,y,z,o){o=o||{}; var r=o.r||0.19; B.put(new THREE.CylinderGeometry(r+0.02,r+0.02,0.025,20),M.plate,x,y-0.0125,z); B.put(new THREE.CylinderGeometry(r-0.03,r-0.03,0.02,20),M.metal,x,y-0.03,z);
    var dome=new THREE.SphereGeometry(r-0.02,18,9,0,Math.PI*2,Math.PI/2,Math.PI/2); B.put(dome,o.lit===false?M.lampOff:M.lamp,x,y-0.03,z,0,0,0);
    if(o.light!==false){ /* warm downlight: a spot aimed at the floor so the ceiling never blows out; a tiny point fills the dome's surroundings */
      var L=new THREE.SpotLight(o.color||0xffd9a6,o.intensity||4,o.distance||9,o.angle||1.2,o.penumbra!==undefined?o.penumbra:0.55,2); L.castShadow=false;
      L.position.set(x,y-(o.drop||0.12),z); L.target.position.set(x,0,z); g.add(L); g.add(L.target); L.name='int46:spot';
      INT_LIGHTS.push({light:L,plan:'46'}); L.visible=(ctx.inside()==='46'); LIGHTS.push(L);} pieces++;}
  /* ================= 3. FLOORS + CEILINGS ================= */
  function floorRect(x0,x1,z0,z1,y,mat){B.put(planeG(x1-x0,z1-z0),mat,(x0+x1)/2,y,(z0+z1)/2,-Math.PI/2,0,0);}
  function ceilRect(x0,x1,z0,z1,y){B.put(planeG(x1-x0,z1-z0),M.ceil,(x0+x1)/2,y,(z0+z1)/2,Math.PI/2,0,0);}
  var HX0=2.85, HX1=4.3, HZ0=0.425, HZ1=5.3; /* stairwell hole in the L2 slab */
  floorRect(-5.5,4.3,-6.5,6.5,0.005,M.carpet); floorRect(4.3,5.5,-6.5,3.6,0.005,M.carpet); floorRect(4.3,5.5,3.6,6.5,0.005,M.tile); /* L1: carpet, tile in the bathroom */
  floorRect(-5.5,5.5,-6.5,HZ0,L2,M.carpet); floorRect(-5.5,HX0,HZ0,0.9,L2,M.carpet); floorRect(HX1,5.5,HZ0,6.5,L2,M.carpet); floorRect(-5.5,-1.85,0.9,6.5,L2,M.carpet); floorRect(-1.85,HX0,0.9,6.5,L2,M.tile); floorRect(HX0,HX1,HZ1,6.5,L2,M.carpet);
  ceilRect(-5.5,HX0,-6.5,6.5,CEIL1); ceilRect(HX1,5.5,-6.5,0.29,CEIL1); ceilRect(HX1+0.07,5.5,0.29,5.36,CEIL1); ceilRect(HX1,5.5,5.36,6.5,CEIL1); ceilRect(HX0,HX1,-6.5,HZ0,CEIL1); ceilRect(HX0,HX1,HZ1+0.07,6.5,CEIL1);
  ceilRect(-5.5,5.5,-6.5,6.5,CEIL2);
  /* ================= 4. WALLS ================= */
  var FD={a0:1.3,a1:2.3,y0:0,y1:2.1}; /* front door hole (south wall) */
  var SL={a0:-1.95,a1:0.75,y0:0,y1:2.12}; /* slider hole (north wall) */
  var WIN={ w1:{axis:'z',c:-5.5,cx:-0.3,w:1.4,sill:1.0,top:2.1,out:-1}, w2:{axis:'z',c:5.5,cx:-1.0,w:1.4,sill:1.0,top:2.1,out:1},
            w3:{axis:'x',c:6.5,cx:-3.9,w:1.2,sill:1.15,top:2.1,out:1,blind:0.3,curtain:false}, /* FIX 12-09: kitchen window between the upper cabinets: blind only (the rod + panels ran into the cabinet sides and down to the counter) */ w4:{axis:'x',c:6.5,cx:4.9,w:0.6,sill:1.5,top:2.1,out:1,frost:true,curtain:false,blind:0},
            w5:{axis:'z',c:-5.5,cx:-3.0,w:1.2,sill:3.44,top:4.54,out:-1}, w6:{axis:'x',c:-6.5,cx:-3.75,w:1.0,sill:3.5,top:4.54,out:-1,curtain:false,blind:0.5},
            w7:{axis:'x',c:-6.5,cx:0.5,w:1.2,sill:3.44,top:4.54,out:-1}, w8:{axis:'z',c:-5.5,cx:3.7,w:1.2,sill:3.44,top:4.54,out:-1},
            w9:{axis:'x',c:6.5,cx:-3.7,w:1.2,sill:3.44,top:4.54,out:1}, w10:{axis:'x',c:6.5,cx:0.5,w:0.7,sill:3.9,top:4.5,out:1,frost:true,curtain:false,blind:0} };
  function wh(wn){return {a0:wn.cx-wn.w/2,a1:wn.cx+wn.w/2,y0:wn.sill,y1:wn.top};}
  wall('z',-5.5,-6.5,6.5,0,HTOP,TE,[wh(WIN.w1),wh(WIN.w5),wh(WIN.w8)],{faces:[1],baseY:[0,L2]});
  wall('z',5.5,-6.5,6.5,0,HTOP,TE,[wh(WIN.w2)],{faces:[-1],baseY:[0,L2]});
  wall('x',-6.5,-5.5,5.5,0,HTOP,TE,[SL,wh(WIN.w6),wh(WIN.w7)],{faces:[1],baseY:[0,L2]});
  wall('x',6.5,-5.5,5.5,0,HTOP,TE,[FD,wh(WIN.w3),wh(WIN.w4),wh(WIN.w9),wh(WIN.w10)],{faces:[-1],baseY:[0,L2]});
  /* L1 interior */
  wall('z',4.3,3.6,6.5,0,H1,TI,[{a0:4.7,a1:5.5,y0:0,y1:2.1}]);           /* bathroom west partition with the locked door */
  wall('x',3.6,4.3,5.5,0,H1,TI,[]);                                         /* bathroom north wall */
  wall('z',HX0,0.35,HZ1,0,HTOP,TI,[],{baseY:[0,L2],faces:[-1]});                      /* stairwell west wall, both storeys */
  wall('x',0.40,HX0-0.06,HX1+0.06,0,H1,TI,[],{faces:[-1]});                /* stair end wall under the L2 floor (north face toward the living room) */
  /* OWNER 12-09: the real house has a free-standing wall, normal thickness, floor to ceiling, in the centre of the living room a bit toward the kitchen; owner: "4 times as long" as the first 3 ft cut = ~12 ft (3.64 m) */
  var TK=TI*2; /* OWNER 12-09: this wall and the new kitchen walls are double thickness (0.24 m) */
  wall('x',-1.0,-3.82,-0.18,0,H1,TK,[]); col(-2.0,-1.0,3.70,0.28,0);   /* moved closer to the kitchen (owner) */
  /* OWNER 12-09: the KITCHEN is its own room: north wall toward the dining area + east wall toward the front-door hall, each with an open doorway (no door) */
  /* OWNER 12-09 (kitchen task): the north doorway sits at the WEST END, right against the west wall that Brandi's chair is on (x -5.41..-4.43); both open, no doors.
     JOB 06 KITCHEN DOOR CORRECTION (owner playtest 12-14): the east doorway moved to the SOUTH END of the kitchen's east wall
     (z 5.44..6.36) — walk in the front door, look LEFT, the kitchen is RIGHT THERE, immediately inside the entry on the left */
  wall('x',2.45,-5.5,-1.26,0,H1,TK,[{a0:-5.41,a1:-4.43,y0:0,y1:2.1}]); doorway('x',2.45,-4.92,0.98,2.1,TK,0);
  wall('z',-1.38,2.33,6.5,0,H1,TK,[{a0:5.44,a1:6.36,y0:0,y1:2.1}]); doorway('z',-1.38,5.90,0.92,2.1,TK,0);
  col(-2.805,2.45,3.09,0.28,0); col(-1.38,3.845,0.28,3.03,0); col(-1.38,6.47,0.28,0.06,0); /* JOB 06: kitchen east doorway moved to z 5.44..6.36 — jamb colliders re-trimmed (gap z 5.36..6.44) so the 0.9 m walker still slides through */
  /* L2 interior */
  wall('z',HX1,0.35,3.6,CEIL1,HTOP,TI,[],{baseY:[L2],faces:[1]});          /* stairwell east wall above the open rail (includes the slab fascia) */
  wall('z',HX1,3.6,HZ1,L2,HTOP,TI,[],{baseY:[L2],faces:[1]});
  wall('x',HZ1,HX0-0.06,HX1+0.06,CEIL1,HTOP,TI,[],{baseY:[L2],faces:[1]}); /* stairwell south wall above the stair foot */
  /* OWNER 12-09 (LANDING): "upstairs is not a hallway ... a meeting spot where all the rooms connect in one big, almost square piece of carpet". The long E-W hall is gone:
     the stairs arrive in a bay (x 2.6..4.3, z -1.2..0.43) that opens west onto ONE square landing x -1.6..2.6(2.85), z -2.6..0.9 (4.45 x 3.5 m, tan carpet) and every
     upstairs door opens onto it: Josiah + Caesar (west wall, z -2.25..-1.35, the only open room), Mom (west wall, z -0.6..0.3, locked), bathroom (south wall,
     x -0.85..0.05, locked), Zeph (north wall, x 0.15..1.05, locked; Zeph's room gave up its south 1.4 m). The old hall's west end (x -5.5..-1.6, z -1.2..0.9) is
     Mom's dressing area (her old hall door = the open passage into her bedroom); its east stub (x 4.3..5.5) joins the closed void behind the stair bay. */
  var LDZ0=-2.6, LDZ1=0.9, LDX0=-1.6; var JD={c:-1.8,w:0.9}, MD={c:-0.15,w:0.9}, ZD={c:0.6,w:0.9}; /* landing bounds + door centres: Josiah/Mom on the x -1.6 wall, Zeph on the z -2.6 wall */
  function dh(d){return {a0:d.c-d.w/2,a1:d.c+d.w/2,y0:L2,y1:L2+2.1};}
  wall('x',-1.2,-5.5,LDX0,L2,HTOP,TI,[]);                    /* Josiah | Mom's dressing area (Josiah's old hall door is closed) */
  wall('x',-1.2,2.6,5.5,L2,HTOP,TI,[]);                      /* stair-head bay north wall | closed void */
  wall('x',LDZ0,LDX0,2.6,L2,HTOP,TI,[dh(ZD)]);               /* landing north wall: Zeph's door (locked) */
  wall('x',LDZ1,-5.5,HX0,L2,HTOP,TI,[{a0:-4.05,a1:-3.15,y0:L2,y1:L2+2.1},{a0:-0.85,a1:0.05,y0:L2,y1:L2+2.1}]); /* dressing area | Mom (open passage) + landing | bathroom (bathroom door) */
  wall('z',LDX0,-6.5,-1.2,L2,HTOP,TI,[dh(JD)]);              /* Josiah | Zeph, then Josiah | landing: his door */
  wall('z',LDX0,-1.2,LDZ1,L2,HTOP,TI,[dh(MD)]);              /* dressing area | landing: Mom's door (locked) */
  wall('z',2.6,-6.5,-1.2,L2,HTOP,TI,[]);                     /* Zeph | void, landing | void */
  wall('z',HX1,-1.2,0.35,L2,HTOP,TI,[]);                     /* stair-head bay east wall (closes the old hall stub) */
  wall('z',-1.85,0.9,6.5,L2,HTOP,TI,[]);    /* Mom | bathroom */
  /* ================= 5. DOORS ================= */
  doorway('x',6.5,1.8,1.0,2.1,TE,0,[-1]); door('x',6.5,1.8,1.0,2.1,TE,0,{hinge:1,open:0,mat:M.frontDoor,deadbolt:true,label:'front'}); switchPlate('x',6.5,0.95,0,TE,-1);
  B.put(new THREE.CylinderGeometry(0.012,0.012,0.012,10),M.metal,1.8,1.55,6.5-TE/2-0.006,Math.PI/2,0,0); /* peephole */
  /* OWNER 12-09 (photo 11): bare beige tile inside the front door, no doormat */
  doorway('z',4.3,5.1,0.8,2.1,TI,0); door('z',4.3,5.1,0.8,2.1,TI,0,{hinge:-1,open:0,label:'bath1'}); switchPlate('z',4.3,4.45,0,TI,-1);
  /* OWNER 12-09 (LANDING): the four upstairs doors all open onto the square landing. Josiah's (shared with Caesar) is the only open one: hinged at its south jamb,
     swung ~77 deg into his room so its free end stays clear of the hoodie on his south wall; Mom's, the bathroom's and Zeph's stay shut (locked) */
  doorway('z',LDX0,JD.c,JD.w,2.1,TI,L2); door('z',LDX0,JD.c,JD.w,2.1,TI,L2,{hinge:1,open:1.35,label:'josiah'}); switchPlate('z',LDX0,-2.42,L2,TI,-1);
  doorway('x',LDZ0,ZD.c,ZD.w,2.1,TI,L2); door('x',LDZ0,ZD.c,ZD.w,2.1,TI,L2,{hinge:-1,open:0,label:'zeph'});
  doorway('z',LDX0,MD.c,MD.w,2.1,TI,L2); door('z',LDX0,MD.c,MD.w,2.1,TI,L2,{hinge:1,open:0,label:'mom'}); doorway('x',LDZ1,-3.6,0.9,2.1,TI,L2); /* + Mom's old hall door frame = open passage, dressing area -> bedroom */
  doorway('x',0.9,-0.4,0.9,2.1,TI,L2); door('x',0.9,-0.4,0.9,2.1,TI,L2,{hinge:1,open:0,label:'bath2'});
  switchPlate('z',HX1,-0.55,L2,TI,-1); switchPlate('x',0.9,0.3,L2,TI,-1); /* landing light switch at the top of the stairs (bay east wall) + the bathroom's */
  /* the game's LOCKED_DOORS (index.html keeps the old sketch positions) follow the doors; lockGate (per frame, chained after intTick) arms only the locked door
     nearest to the player and only while he stands on the landing, so a jiggle prompt never shows through a wall or for the wrong door */
  (function(){var LD=ctx.LOCKED_DOORS; if(!LD||!LD.forEach)return; LD.forEach(function(d){if(!(d.y>1))return; var lb=String(d.label||'');
      if(/zeph/i.test(lb)){d.x=400+ZD.c; d.z=LDZ0;} else if(/mom/i.test(lb)){d.x=400+LDX0; d.z=MD.c;} else if(/bath/i.test(lb)){d.x=399.6; d.z=LDZ1;} d._y=d.y;});
    window.__INT46.lockGate=function(){var P=ctx.P; if(!P)return; var lx=P.x-400, lz=P.z, on=P.y>1.5&&((lx>LDX0&&lx<HX0&&lz>LDZ0&&lz<LDZ1)||(lx>2.5&&lx<HX1&&lz>-1.2&&lz<0.6)), best=null, bd=1e9;
      var fx=Math.sin(P.angle||0), fz=Math.cos(P.angle||0); /* FIX 12-09: the compact landing puts 2-3 locked doors inside the game's 1.7 m prompt radius; arm one only when he is right at it or turned toward it (no "Zeph's room" prompt while he faces his own open door) */
      LD.forEach(function(d){if(d._y===undefined||!on)return; var q=Math.hypot(P.x-d.x,P.z-d.z), dot=q>1e-3?((d.x-P.x)*fx+(d.z-P.z)*fz)/q:1, sc; if(q<0.95)sc=3-q; else if(q<1.7&&dot>=0.6)sc=dot-0.2*q; else return; if(-sc<bd){bd=-sc; best=d;}}); /* right at a door wins; otherwise the door he is turned toward */ LD.forEach(function(d){if(d._y!==undefined)d.y=(d===best)?d._y:-50;});};
    window.__INT46.lockHooked=ev('(function(){if(typeof intTick!=="function")return false; if(intTick.__int46lk)return true; var o=intTick; intTick=function(dt,t){o(dt,t); if(window.__INT46&&window.__INT46.lockGate)window.__INT46.lockGate();}; intTick.__int46lk=true; return true;})()',false);})();
  /* ================= 6. WINDOWS ================= */
  Object.keys(WIN).forEach(function(k){var w=WIN[k]; windowAt(w.axis,w.c,w.cx,w.w,w.sill,w.top,TE,w.out,w);});
  /* ================= 7. SLIDER (north wall) — fixed panel west, sliding panel east on the inner track; SLIDER.mesh drives the animation ================= */
  (function(){var zc=-6.5, ph=2.06, pw=1.33; B.box(2.9,0.09,0.11,M.bronze,-0.6,2.125,zc); B.box(2.9,0.04,0.12,M.bronze,-0.6,0.02,zc); B.box(0.06,2.12,0.11,M.bronze,-1.92,1.06,zc); B.box(0.06,2.12,0.11,M.bronze,0.72,1.06,zc);
    B.box(0.03,0.012,2.7,M.metal,-0.6,0.045,zc-0.045); B.box(0.03,0.012,2.7,M.metal,-0.6,0.045,zc+0.045);
    function panel(bat,cx,cz,mat){bat.box(0.05,ph,0.04,M.bronze,cx-pw/2+0.025,0.04+ph/2,cz); bat.box(0.05,ph,0.04,M.bronze,cx+pw/2-0.025,0.04+ph/2,cz); bat.box(pw,0.05,0.04,M.bronze,cx,0.04+0.025,cz); bat.box(pw,0.06,0.04,M.bronze,cx,0.04+ph-0.03,cz);
      bat.put(planeG(pw-0.1,ph-0.11),M.glass,cx,0.04+ph/2,cz,0,0,0);}
    panel(B,-1.25,zc-0.045,M.bronze);
    var sg=new THREE.Group(); sg.name='int46:slider'; var SB=makeBatcher(); panel(SB,0,0,M.bronze); SB.box(0.025,0.24,0.03,M.metal,pw/2-0.05,1.0,0.035); SB.box(0.025,0.24,0.03,M.metal,pw/2-0.05,1.0,-0.035); SB.flush(sg,'slider');
    sg.position.set(0.05,0,zc+0.045); g.add(sg); pieces++;
    if(SLIDER){SLIDER.mesh=sg; SLIDER.baseX=0.05;}
    B.box(2.9,0.06,0.16,M.trim,-0.6,2.17+0.03,zc+TE/2+0.008); /* head casing inside */
    /* the game's dawn-skyline backdrop plane (world 399.4,1.7,-13.5) becomes the backyard panorama; the deck + rails in front of it stay */
    (function(){var VT=ev('typeof VIEWTEX!=="undefined"?VIEWTEX:null',null); var n=0; world.traverse(function(o){if(o.isMesh&&o.material&&o.material.map===VT&&Math.abs(o.position.x-399.4)<0.6&&o.position.z<-10){o.material=M.yard; o.scale.set(1.3,1.1,1); o.position.y=2.2; o.name='int46:yard'; n++;}}); window.__INT46.yardPlanes=n;})(); })();
  /* ================= 8. STAIRS (carpeted, solid), handrails ================= */
  var NST=13, RISE=H1/NST, RUN=0.37; function stairH(z){return Math.max(0,Math.min(H1,(5.25-z)/4.75*H1));}
  for(var si=0;si<NST;si++){var topY=(si+1)*RISE; var zc=5.05-si*RUN; B.box(1.3,topY,0.40,M.carpet,3.55,topY/2,zc);}
  function stepTop(z){var si=Math.max(0,Math.min(NST-1,Math.floor((5.235-z)/RUN))); return (si+1)*RISE;}
  (function(){var za=5.3,zb=0.45,ya=0.16,yb=H1+0.16,dz=zb-za,dy=yb-ya,len=Math.hypot(dz,dy); B.put(boxG(0.02,0.34,len),M.trim,2.915,(ya+yb)/2,(za+zb)/2,Math.atan2(-dy,dz),0,0);})(); /* sloped skirt board along the west wall */
  /* east balustrade over the open run z 0.5..3.6: newels, sloped rail, balusters */
  (function(){var x=4.22; var z0=3.62, z1=0.56; var y0=stepTop(z0), y1=stepTop(z1);
    B.box(0.09,1.05,0.09,M.rail,x,y0+0.525,z0); B.box(0.09,1.0,0.09,M.rail,x,y1+0.5,z1); B.put(new THREE.SphereGeometry(0.06,10,8),M.rail,x,y0+1.08,z0); B.put(new THREE.SphereGeometry(0.06,10,8),M.rail,x,y1+1.03,z1);
    var ra=[z0,y0+0.95], rb=[z1,y1+0.95]; var dz=rb[0]-ra[0], dy=rb[1]-ra[1], len=Math.hypot(dz,dy); B.put(boxG(0.06,0.07,len),M.rail,x,(ra[1]+rb[1])/2,(ra[0]+rb[0])/2,Math.atan2(-dy,dz),0,0);
    for(var k=0;k<=12;k++){var z=z0-0.25-k*0.235; if(z<z1+0.12)break; var b0=stepTop(z)-0.01, b1=stairH(z)+0.93; B.box(0.03,b1-b0,0.03,M.rail,x,(b0+b1)/2,z);}
    /* L1 skirt below the balustrade so the stair mass reads as a closed stringer */
    for(var si2=0;si2<NST;si2++){var ty=(si2+1)*RISE, zc2=5.05-si2*RUN; if(zc2<3.7)B.box(0.025,ty,0.40,M.trim,4.2125,ty/2,zc2);} })();
  /* wall-mounted round handrail on the west wall */
  (function(){var x=2.99; var za=4.9, zb=0.7; var ya=stairH(za)+0.9, yb=stairH(zb)+0.9; var dz=zb-za, dy=yb-ya, len=Math.hypot(dz,dy);
    B.put(new THREE.CylinderGeometry(0.02,0.02,len,10),M.rail,x,(ya+yb)/2,(za+zb)/2,Math.atan2(-dy,dz)+Math.PI/2,0,0);
    [4.4,2.8,1.2].forEach(function(z){var y=stairH(z)+0.9; B.box(0.07,0.03,0.03,M.metal,x-0.035,y-0.03,z); B.box(0.02,0.08,0.03,M.metal,x-0.08,y-0.05,z);}); })();
  /* ================= 9. LIGHT FIXTURES ================= */
  (function(){var old46=INT_LIGHTS.filter(function(L){return L.plan==='46'&&L.light&&L.light.isPointLight;}); old46.forEach(function(e){var i=INT_LIGHTS.indexOf(e); if(i>=0)INT_LIGHTS.splice(i,1); e.light.visible=false; if(e.light.parent)e.light.parent.remove(e.light);}); window.__INT46.retiredSketchLights=old46.length;})();
  fixture(1.8,CEIL1,5.4,{intensity:5.5,distance:8});                                   /* entry */
  fixture(-2.0,CEIL1,-3.2,{intensity:8,distance:10,r:0.22});                         /* living */
  fixture(-0.7,CEIL1,0.7,{intensity:6,distance:8});   /* dining (reuses the sketch build's light) */
  fixture(-3.45,CEIL1,4.45,{intensity:6.5,distance:8});                              /* kitchen (OWNER 12-09: centred on the kitchen room) */
  fixture(4.9,CEIL1,5.0,{light:false,r:0.14});                                        /* L1 bathroom (locked) */
  fixture(3.55,CEIL2,2.9,{intensity:16,distance:11,angle:0.9});                          /* stairwell, high ceiling */
  fixture(0.5,CEIL2,-0.85,{intensity:9,distance:11,angle:0.95,penumbra:0.7});                                 /* the square landing (OWNER 12-09), centred */
  fixture(-3.55,CEIL2,-3.85,{intensity:9,distance:12,r:0.22}); /* Josiah's */
  fixture(0.5,CEIL2,-4.55,{light:false});                                             /* Zeph's (locked; room now z -6.5..-2.6) */ fixture(-3.6,CEIL2,-0.15,{light:false,r:0.14}); /* Mom's dressing area (locked) */
  fixture(-3.7,CEIL2,3.7,{light:false});                                              /* Mom's (locked) */
  fixture(0.5,CEIL2,3.7,{light:false,r:0.14});                                        /* L2 bathroom (locked) */
  /* interior fill light (hemisphere) — only while inside 46, so the ceilings and walls are never black */
  var hemi=new THREE.HemisphereLight(0xfff3e2,0xdccfba,0.52); hemi.position.set(0,1,0); (ctx.scene||g).add(hemi); INT_LIGHTS.push({light:hemi,plan:'46'}); hemi.visible=(ctx.inside()==='46'); LIGHTS.push(hemi);
  /* ================= 10. flush static geometry ================= */
  var meshes=B.flush(g,'shell');
  /* ================= 11. COLLIDERS (floor 0 = L1, 1 = L2) ================= */
  col(-5.55,0,0.3,13,0); col(5.55,0,0.3,13,0); col(-5.55,0,0.3,13,1); col(5.55,0,0.3,13,1);
  col(-3.725,-6.5,3.55,0.3,0); col(3.125,-6.5,4.75,0.3,0); col(0,-6.5,11,0.3,1);        /* north wall; slider gap on L1 kept for SLIDER_COL */
  col(-2.1,6.5,6.8,0.3,0); col(3.9,6.5,3.2,0.3,0); col(1.8,6.5,1.0,0.3,0); col(0,6.5,11,0.3,1); /* south wall + closed front door */
  col(4.3,6.0,0.16,1.0,0); col(4.3,4.15,0.16,1.1,0); col(4.3,5.1,0.16,0.82,0); col(4.9,3.6,1.2,0.16,0); /* L1 bathroom + locked door */
  col(HX0,2.83,0.16,4.95,0); col(HX0,3.1,0.16,4.4,1);                                     /* stairwell west wall */
  col(3.55,0.40,1.5,0.16,0);                                                               /* stair end wall (L1) */
  col(4.24,2.05,0.08,3.2,0);                                                               /* balustrade (L1 side) */
  col(HX1,2.83,0.16,4.95,1); col(3.55,HZ1,1.5,0.16,1);                                     /* stairwell east + south walls (L2) */
  /* L2, OWNER 12-09 square landing (x -1.6..2.85, z -2.6..0.9) + stair bay (x 2.6..4.3, z -1.2..0.43) */
  col(-3.55,-1.2,3.9,0.16,1); col(4.05,-1.2,2.9,0.16,1);                                   /* Josiah | Mom's dressing area; stair-bay north wall */
  col(-0.725,LDZ0,1.75,0.16,1); col(1.825,LDZ0,1.55,0.16,1); col(ZD.c,LDZ0,ZD.w,0.12,1);   /* landing north wall + Zeph's locked door */
  col(-4.775,0.9,1.45,0.16,1); col(-2.0,0.9,2.3,0.16,1); col(1.45,0.9,2.8,0.16,1); col(-0.4,0.9,0.9,0.12,1); /* z 0.9 wall (dressing area | Mom, landing | bathroom) + the bathroom's locked door (FIX 12-09: 0.9 along the wall x 0.12 deep, it was rotated 90 deg and stuck an invisible post into the landing) */
  col(LDX0,-4.4475,0.16,4.105,1); col(LDX0,-0.9025,0.16,0.605,1); /* FIX 12-09: both jambs trimmed 12 cm (collider gap z -2.395..-1.205) so the one-collider push-out slides the walker through the 0.9 m door */ col(LDX0,0.6,0.16,0.6,1); col(LDX0,MD.c,0.12,MD.w,1); /* x -1.6 wall: Josiah's open doorway (0.95 m collider gap z -2.275..-1.325, the walker radius is 0.45), Mom's locked door */
  col(2.6,-3.85,0.16,5.3,1); col(HX1,-0.425,0.16,1.55,1); col(HX0,0.625,0.16,0.55,1); col(-1.85,3.7,0.16,5.6,1); /* Zeph | void, stair-bay east wall, stair-wall stub at the landing's SE corner, Mom | bathroom */
  col(-2.0,-1.255,0.75,0.03,1);                                                            /* (FIX 12-09: now hugs the wall, z1 -1.27) Josiah's open door slab: a strip along his south wall that keeps the 0.95 m gap (like the old door's) */
  /* ================= shared props: hanging garment + two-piece toilet (entry / Josiah / others builders) =================
     garment(put,mat,x,y,z,ry,o): hoodie | jacket | robe hanging from a hook at (x,y,z), back to the wall, front facing +z rotated by ry.
     Lathe body (shoulders -> hem, flattened against the wall, hem swung out by `sag`), two sleeves with shoulder caps, hood / collar / lapels + belt, pocket or zip, hook loop.
     Every local rotation is baked into the geometry; put(geo,mat,x,y,z,rx,ry,rz) only gets ry, so it works with any batcher (B.put, a door batcher, pt). */
  function garment(put,mat,x,y,z,ry,o){o=o||{}; var kind=o.kind||'hoodie', len=o.len||(kind==='robe'?1.0:0.62), w=o.w||(kind==='robe'?0.38:0.34), dep=o.dep||0.42, sag=o.sag!==undefined?o.sag:0.12, mat2=o.mat2||mat, hw=w/2;
    function P(geo,m,lx,ly,lz,rx,rz){if(rx)geo.rotateX(rx); if(rz)geo.rotateZ(rz); geo.translate(lx||0,ly||0,lz||0); put(geo,m,x,y,z,0,ry,0);}
    var lz0=hw*dep*0.92+0.012; function front(d){return lz0+hw*dep*Math.cos(sag)+d*Math.sin(sag);} /* z of the body's front face d metres below the shoulders */
    var prof=[[1.1,-len],[1.03,-len*0.82],[0.95,-len*0.58],[0.98,-len*0.32],[1.03,-len*0.14],[0.92,-0.03],[0.22,0.0],[0.17,0.03]].map(function(p){return new THREE.Vector2(p[0]*hw,p[1]-0.07);});
    var body=new THREE.LatheGeometry(prof,16); body.scale(1,1,dep); body.rotateX(-sag); P(body,mat,0,0,lz0);
    [-1,1].forEach(function(sg){var sl=new THREE.CylinderGeometry(0.05,0.062,len*0.72,10); sl.translate(0,-len*0.36,0); sl.rotateZ(sg*0.14); sl.rotateX(-sag*0.6); P(sl,mat,sg*(hw+0.025),-0.1,lz0+0.01);
      var cap=new THREE.SphereGeometry(0.062,10,8); cap.scale(1,0.7,0.85); P(cap,mat,sg*(hw-0.005),-0.1,lz0+0.005);});
    if(kind==='hoodie'){var hood=new THREE.SphereGeometry(0.105,12,8,0,Math.PI*2,0,Math.PI*0.6); hood.scale(1,0.95,0.9); P(hood,mat,-0.01,-0.06,lz0-0.03,0.55,0.08); /* hood folded over the hook */
      P(boxG(w*0.62,0.15,0.014),mat2,0,-0.07-len*0.72,front(len*0.72)+0.004,-sag); P(boxG(0.012,len*0.78,0.006),mat2,0,-0.07-len*0.46,front(len*0.46)+0.006,-sag); /* kangaroo pocket + zip */}
    else if(kind==='jacket'){P(new THREE.CylinderGeometry(0.084,0.076,0.06,14,1,true),mat,0,-0.055,lz0-0.01); P(boxG(0.016,len*0.8,0.008),mat2,0,-0.07-len*0.45,front(len*0.45)+0.006,-sag); /* stand collar + zip */
      for(var q=0;q<5;q++){var seam=boxG(w*0.96,0.006,0.008); P(seam,mat2,0,-0.07-len*(0.2+q*0.15),front(len*(0.2+q*0.15))+0.004,-sag);} /* quilting seams */}
    else {[-1,1].forEach(function(sg){P(boxG(0.075,0.44,0.014),mat,sg*0.065,-0.29,front(0.22)+0.004,-sag,sg*0.26);}); /* shawl lapels */
      P(boxG(w*1.02,0.05,0.03),mat2,0,-0.07-len*0.48,front(len*0.48)-0.006,-sag); P(boxG(0.045,0.42,0.014),mat2,0.06,-0.07-len*0.48-0.23,front(len*0.48+0.23)+0.008,-sag,0.08); /* belt + hanging tie end */}
    P(new THREE.TorusGeometry(0.02,0.004,6,12),mat2,0,0.0,lz0-hw*dep*0.5,0,0); }
  /* toilet(put,m,x,y0,z,ry): two-piece toilet on the floor, bowl centre (x,z), front facing +z rotated by ry (tank behind at -z, back face at local z -0.39). m={porcelain,seat,chrome}. */
  function toilet(put,m,x,y0,z,ry){function P(geo,mat,lx,ly,lz){geo.translate(lx||0,ly||0,lz||0); put(geo,mat,x,y0,z,0,ry,0);} function el(rt,rb,h){var g2=new THREE.CylinderGeometry(rt,rb,h,26); g2.scale(1,1,1.3); return g2;}
    P(boxG(0.44,0.36,0.18),m.porcelain,0,0.60,-0.30); P(boxG(0.46,0.025,0.20),m.porcelain,0,0.7925,-0.30); P(boxG(0.42,0.012,0.17),m.porcelain,0,0.811,-0.30); /* tank, lid, lid bevel */
    P(boxG(0.012,0.012,0.045),m.chrome,-0.17,0.745,-0.195); P(boxG(0.055,0.012,0.012),m.chrome,-0.2,0.745,-0.17); /* flush lever, front-left of the tank */
    var prof=[[0.15,0],[0.16,0.015],[0.135,0.08],[0.12,0.16],[0.15,0.25],[0.185,0.33],[0.195,0.385],[0.19,0.40],[0.12,0.405]].map(function(p){return new THREE.Vector2(p[0],p[1]);}); var bowl=new THREE.LatheGeometry(prof,22); bowl.scale(1,1,1.3); P(bowl,m.porcelain,0,0,0.02);
    P(el(0.175,0.175,0.012),m.porcelain,0,0.401,0.02); var ring=new THREE.TorusGeometry(0.15,0.024,8,26); ring.rotateX(Math.PI/2); ring.scale(1,1,1.3); P(ring,m.seat,0,0.42,0.02); P(el(0.188,0.182,0.022),m.seat,0,0.452,0.02); P(boxG(0.26,0.024,0.09),m.seat,0,0.446,-0.17); /* rim cap, seat ring, closed lid, hinge block */
    P(boxG(0.30,0.24,0.18),m.porcelain,0,0.25,-0.16); P(boxG(0.36,0.09,0.16),m.porcelain,0,0.375,-0.2); /* trap-way between the bowl and the tank */
    P(el(0.165,0.175,0.014),m.porcelain,0,0.007,0.02); var sup=new THREE.CylinderGeometry(0.006,0.006,0.17,6); sup.rotateX(Math.PI/2); P(sup,m.chrome,-0.17,0.2,-0.32); P(new THREE.CylinderGeometry(0.006,0.006,0.2,6),m.chrome,-0.17,0.3,-0.4); /* foot plate, supply line + riser */ }
  /* ================= expose shared helpers for the room builders ================= */
  window.__INT46.lib={THREE:THREE,g:g,M:M,tex:tex,pbr:pbr,boxG:boxG,planeG:planeG,makeBatcher:makeBatcher,door:door,doorway:doorway,fixture:fixture,wall:wall,col:col,stairH:stairH,garment:garment,toilet:toilet,
    lights:LIGHTS,doors:DOOR_GROUPS,meshes:meshes,hole:{x0:HX0,x1:HX1,z0:HZ0,z1:HZ1},H:{L1:0,L2:L2,CEIL1:CEIL1,CEIL2:CEIL2},win:WIN,slider:SLIDER};
  window.__INT46.rooms.shell={built:true,pieces:pieces,meshes:meshes.length,lights:LIGHTS.length};
  if(typeof window.__INT46.buildLiving==='function'){try{window.__INT46.buildLiving(ctx);}catch(e){console.error('TORLINA INT46: living room failed',e);}}
  if(typeof window.__INT46.buildKitchen==='function'){try{window.__INT46.buildKitchen(ctx);}catch(e){console.error('TORLINA INT46: kitchen failed',e);}}
  if(typeof window.__INT46.buildEntry==='function'){try{window.__INT46.buildEntry(ctx);}catch(e){console.error('TORLINA INT46: entry failed',e);}}
  if(typeof window.__INT46.buildJosiah==='function'){try{window.__INT46.buildJosiah(ctx);}catch(e){console.error('TORLINA INT46: josiah failed',e);}}
  if(typeof window.__INT46.buildOthers==='function'){try{window.__INT46.buildOthers(ctx);}catch(e){console.error('TORLINA INT46: others failed',e);}}
  if(typeof window.__INT46.polish==='function'){try{window.__INT46.polish(ctx);}catch(e){console.error('TORLINA INT46: polish failed',e);}}
  console.log('TORLINA INT46: shell built — '+pieces+' pieces in '+meshes.length+' merged meshes, '+LIGHTS.length+' interior lights, '+DOOR_GROUPS.length+' doors');
};
/* ================= ROOM: LIVING + DINING (Level-1 blueprint: TV on the east wall, L-couch in the NW corner wrapping from the slider wall
   onto the west wall, owner order on the west wall south->north: Brandi's chair -> white folding table -> couch; dining table between
   the kitchen and the living room). Everything is local to SHELL46.g (world 400,0,0): north/slider = -z, west = -x, east/TV = +x. ================= */
window.__INT46.buildLiving=function(ctx){
  var L=window.__INT46.lib; if(!L){console.warn('TORLINA INT46: living — shell lib missing'); return;}
  var THREE=L.THREE, g=L.g, M=L.M, col=L.col, INT_LIGHTS=ctx.INT_LIGHTS; var pieces=0, models=0;
  function ev(s,d){try{return ctx.ev(s);}catch(e){return d;}}
  var qualityTexture=ev('typeof qualityTexture==="function"?qualityTexture:null',null);
  var BASE=(window.__INT46_BASE||'assets/int46/'); var tl=new THREE.TextureLoader();
  /* own texture loads (not the shell's shared cache) so every material keeps its own repeat */
  function tex2(set,kind,srgb,rep){var t=tl.load(BASE+'tex/'+set+'/'+kind+'.webp'); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(rep,rep);
    if(srgb){if(THREE.SRGBColorSpace!==undefined)t.colorSpace=THREE.SRGBColorSpace; else if(THREE.sRGBEncoding!==undefined)t.encoding=THREE.sRGBEncoding;}
    if(kind==='ao'&&t.channel!==undefined)t.channel=0; if(qualityTexture){try{qualityTexture(t);}catch(e){}} return t;}
  function pbr2(set,tile,o){o=o||{}; var m=new THREE.MeshStandardMaterial({color:o.color!==undefined?o.color:0xffffff,roughness:o.roughness!==undefined?o.roughness:1,metalness:0,name:'liv_'+set});
    (o.kinds||['diffuse','normal','rough','ao']).forEach(function(k){var t=tex2(set,k,k==='diffuse',1/tile); if(k==='diffuse')m.map=t; else if(k==='normal'){m.normalMap=t; m.normalScale=new THREE.Vector2(o.normal||0.6,o.normal||0.6);} else if(k==='rough')m.roughnessMap=t; else if(k==='ao'){m.aoMap=t; m.aoMapIntensity=o.ao!==undefined?o.ao:0.6;}});
    m.envMapIntensity=0.2; return m;}
  function flat(color,rough,metal,extra){var m=new THREE.MeshStandardMaterial({color:color,roughness:rough!==undefined?rough:0.7,metalness:metal||0}); if(extra)Object.keys(extra).forEach(function(k){m[k]=extra[k];}); m.envMapIntensity=metal?0.6:0.2; return m;}
  function srgbTex(cv){var t=new THREE.CanvasTexture(cv); if(THREE.SRGBColorSpace!==undefined)t.colorSpace=THREE.SRGBColorSpace; else if(THREE.sRGBEncoding!==undefined)t.encoding=THREE.sRGBEncoding; return t;}
  /* ---- canvases: rug, TV picture, wall art ---- */
  function rugCanvas(){var W=560,H=480,cv=document.createElement('canvas'); cv.width=W; cv.height=H; var c=cv.getContext('2d');
    c.fillStyle='#6a2d28'; c.fillRect(0,0,W,H); c.fillStyle='#d9c8a6'; c.fillRect(26,26,W-52,H-52); c.strokeStyle='#6a2d28'; c.lineWidth=4; c.strokeRect(44,44,W-88,H-88);
    c.fillStyle='#b89c74'; c.fillRect(56,56,W-112,H-112); c.fillStyle='#cdb892'; c.fillRect(70,70,W-140,H-140);
    c.strokeStyle='#8c6f4e'; c.lineWidth=2; for(var x=70;x<W-70;x+=42){c.beginPath(); c.moveTo(x,70); c.lineTo(x+42,H-70); c.stroke(); c.beginPath(); c.moveTo(x+42,70); c.lineTo(x,H-70); c.stroke();}
    c.fillStyle='#6a2d28'; c.beginPath(); c.ellipse(W/2,H/2,150,110,0,0,7); c.fill(); c.fillStyle='#d9c8a6'; c.beginPath(); c.ellipse(W/2,H/2,118,82,0,0,7); c.fill(); c.fillStyle='#8c3b34'; c.beginPath(); c.ellipse(W/2,H/2,70,46,0,0,7); c.fill();
    c.fillStyle='#c9ad83'; c.beginPath(); c.ellipse(W/2,H/2,22,16,0,0,7); c.fill();
    /* weave noise */ var id=c.getImageData(0,0,W,H), d=id.data; for(var i=0;i<d.length;i+=4){var n=((i/4%W)%2)*5+(Math.floor(i/4/W)%2)*5+(Math.random()*12-6); d[i]+=n; d[i+1]+=n; d[i+2]+=n;} c.putImageData(id,0,0);
    /* fringe strips on the short (x) ends */ c.fillStyle='#e8dcc3'; for(var y=0;y<H;y+=8){c.fillRect(0,y,14,4); c.fillRect(W-14,y,14,4);} return cv;}
  function tvCanvas(){var W=512,H=288,cv=document.createElement('canvas'); cv.width=W; cv.height=H; var c=cv.getContext('2d');
    var sky=c.createLinearGradient(0,0,0,110); sky.addColorStop(0,'#1a2a44'); sky.addColorStop(1,'#5a6f8c'); c.fillStyle=sky; c.fillRect(0,0,W,110);
    for(var i=0;i<40;i++){c.fillStyle=['#2d3137','#3f444b','#565b62'][i%3]; c.fillRect(i*13,60+(i%4)*8,12,50);} /* crowd blocks */
    var turf=c.createLinearGradient(0,110,0,H); turf.addColorStop(0,'#2f7d35'); turf.addColorStop(1,'#1f5a26'); c.fillStyle=turf; c.fillRect(0,110,W,H-110);
    c.fillStyle='#2a7030'; for(var s=0;s<8;s++)c.fillRect(s*64,110,32,H-110); c.strokeStyle='#e8f0e8'; c.lineWidth=2; for(var l=0;l<9;l++){var x=20+l*58; c.beginPath(); c.moveTo(x,110); c.lineTo(x-40,H); c.stroke();}
    c.fillStyle='rgba(0,0,0,0.78)'; c.fillRect(0,H-46,W,46); c.fillStyle='#e3b341'; c.fillRect(0,H-46,W,3); c.fillStyle='#ffffff'; c.font='bold 22px sans-serif'; c.fillText('HOME 21',18,H-16); c.fillText('AWAY 17',150,H-16); c.fillStyle='#d9d9d9'; c.font='16px sans-serif'; c.fillText('3rd  11:42',300,H-16);
    c.fillStyle='#d9342b'; c.fillRect(W-100,H-40,86,30); c.fillStyle='#fff'; c.font='bold 16px sans-serif'; c.fillText('LIVE',W-78,H-19);
    /* two players */ [[180,150,'#d9342b'],[300,165,'#f0f0f0']].forEach(function(p){c.fillStyle=p[2]; c.fillRect(p[0],p[1]-30,14,30); c.fillStyle='#e0b48c'; c.beginPath(); c.arc(p[0]+7,p[1]-38,7,0,7); c.fill(); c.fillStyle='#222'; c.fillRect(p[0],p[1],6,20); c.fillRect(p[0]+9,p[1],6,20);});
    return cv;}
  function artCanvas(kind){var W=kind==='leaf'?192:256,H=kind==='leaf'?256:192,cv=document.createElement('canvas'); cv.width=W; cv.height=H; var c=cv.getContext('2d');
    if(kind==='sunset'){var sk=c.createLinearGradient(0,0,0,H*0.62); sk.addColorStop(0,'#3b2a5e'); sk.addColorStop(0.5,'#c7523a'); sk.addColorStop(1,'#f0b25a'); c.fillStyle=sk; c.fillRect(0,0,W,H*0.62);
      c.fillStyle='#ffd77a'; c.beginPath(); c.arc(W*0.62,H*0.52,22,0,7); c.fill(); var sea=c.createLinearGradient(0,H*0.62,0,H); sea.addColorStop(0,'#2d4c66'); sea.addColorStop(1,'#15283a'); c.fillStyle=sea; c.fillRect(0,H*0.62,W,H*0.38);
      c.fillStyle='rgba(255,210,120,0.55)'; for(var y=H*0.64;y<H;y+=7)c.fillRect(W*0.62-18-(y-H*0.64)*0.5,y,36+(y-H*0.64),2); c.fillStyle='#0d1a26'; c.beginPath(); c.moveTo(0,H*0.62); c.lineTo(W*0.3,H*0.5); c.lineTo(W*0.46,H*0.62); c.fill();}
    else if(kind==='leaf'){c.fillStyle='#efe9da'; c.fillRect(0,0,W,H); c.strokeStyle='#4a6b3a'; c.lineWidth=3; c.beginPath(); c.moveTo(W/2,H-20); c.lineTo(W/2,30); c.stroke();
      for(var k=0;k<7;k++){var yy=46+k*28, s=k%2?-1:1; c.fillStyle=k%3?'#5f8a4a':'#48703a'; c.beginPath(); c.ellipse(W/2+s*30,yy,34,13,s*0.5,0,7); c.fill();}
      c.strokeStyle='#8a7a5a'; c.lineWidth=6; c.strokeRect(10,10,W-20,H-20);}
    else {c.fillStyle='#f1ece0'; c.fillRect(0,0,W,H); [['#b8433a',20,30,90,120],['#2f4f73',120,20,110,70],['#d8a63d',130,100,80,60],['#2b2b2b',40,150,160,10]].forEach(function(b){c.fillStyle=b[0]; c.fillRect(b[1],b[2],b[3],b[4]);});}
    return cv;}
  /* ---- materials ---- */
  var MM={};
  MM.sofa=pbr2('poly_wool_herringbone',0.42,{color:0x8f9296,roughness:1,normal:0.85,ao:0.55}); /* JOB 06 (owner 12-14): couch = GRAY */
  MM.cush=pbr2('poly_wool_herringbone',0.42,{color:0xa9acb0,roughness:1,normal:0.85,ao:0.55}); /* JOB 06: cushions stay gray, one shade lighter than the frame */
  MM.pillowPink=pbr2('cotton_jersey',0.28,{color:0xef8fb5,roughness:1,normal:0.9,kinds:['diffuse','normal','rough']}); /* JOB 06: throw pillows = PINK (own key: MM.pillow is the gaming cushions' cream, defined in section 5b) */
  MM.placemat=pbr2('terlenka',0.25,{color:0x8c7f66,roughness:1,normal:0.6,kinds:['diffuse','normal','rough']});
  MM.frameGlass=flat(0xffffff,0.05,0,{transparent:true,opacity:0.05,depthWrite:false});
  MM.art=new THREE.MeshStandardMaterial({map:srgbTex(artCanvas('abstract')),roughness:0.85,metalness:0,name:'liv_art'}); MM.art.map.repeat.set(1/0.6,1/0.44); MM.art.map.wrapS=MM.art.map.wrapT=THREE.ClampToEdgeWrapping; MM.art.envMapIntensity=0.1;
  MM.throw=pbr2('cotton_jersey',0.28,{color:0x8f4a44,roughness:1,normal:0.9,kinds:['diffuse','normal','rough']});
  MM.lam=pbr2('white_laminate',1.0,{color:0xf6f6f2,roughness:0.32,normal:0.3,kinds:['diffuse','normal','rough']});
  MM.oak=pbr2('oak_veneer_01',1.0,{color:0xb9956c,roughness:0.5,normal:0.4,kinds:['diffuse','normal','rough']});
  MM.rug=new THREE.MeshStandardMaterial({map:srgbTex(rugCanvas()),roughness:1,metalness:0,name:'liv_rug'}); MM.rug.map.wrapS=MM.rug.map.wrapT=THREE.ClampToEdgeWrapping; MM.rug.map.repeat.set(1/2.9,1/2.4); MM.rug.envMapIntensity=0.15;
  MM.shade=flat(0xf3e6cf,0.9,0,{emissive:new THREE.Color(0xffd3a0),emissiveIntensity:0.6,side:THREE.DoubleSide,toneMapped:true});
  MM.bulb=flat(0xfff2dc,0.5,0,{emissive:new THREE.Color(0xffe2b8),emissiveIntensity:1.0});
  MM.ceramic=flat(0x3e5a55,0.35); MM.grey=flat(0x9a9a96,0.4,0.7); MM.black=flat(0x141414,0.45,0.05); MM.dark=flat(0x2a2a2c,0.6,0);
  MM.led=flat(0x33ff66,0.5,0,{emissive:new THREE.Color(0x33ff66),emissiveIntensity:2.5});
  MM.ash=flat(0x2b2622,0.12,0.05,{transparent:true,opacity:0.88}); MM.paper=flat(0xf1ede3,0.9); MM.cig=flat(0xf4f1ea,0.8); MM.cigTip=flat(0xd9a15a,0.8);
  MM.pack=flat(0xf2f2ee,0.5); MM.packRed=flat(0xb8232b,0.5); MM.lighter=flat(0xe24a7a,0.3,0,{transparent:true,opacity:0.85});
  MM.book1=flat(0x2d3f66,0.75); MM.book2=flat(0x7a2e2a,0.75); MM.book3=flat(0x3b6b4a,0.75); MM.book4=flat(0xd8c9a2,0.8); MM.book5=flat(0x222222,0.75); MM.mag=flat(0xe8e1d0,0.6); MM.mag2=flat(0x4f7fb5,0.6);
  MM.tv=new THREE.MeshBasicMaterial({map:srgbTex(tvCanvas()),color:0xb9b9b9,name:'liv_tvscreen'}); MM.tv.map.repeat.set(1/1.17,1/0.65); MM.tv.map.wrapS=MM.tv.map.wrapT=THREE.ClampToEdgeWrapping;
  var B=L.makeBatcher();
  /* ---- 1. SECTIONAL (procedural, herringbone fabric): west leg x -5.41..-4.46, z -6.41..-3.30; north leg x -4.46..-2.40, z -6.41..-5.46 ---- */
  (function(){var x0=-5.41, zN=-6.41, zS=-3.30, xE=-2.40, DEP=0.95, PL=0.27, SEAT=0.16, BK=0.23, ARM=0.22, BH=0.86, AH=0.62;
    /* plinth / frame */ B.box(DEP,PL,zS-zN,MM.sofa,x0+DEP/2,PL/2,(zN+zS)/2); B.box(xE-(x0+DEP),PL,DEP,MM.sofa,(x0+DEP+xE)/2,PL/2,zN+DEP/2);
    /* back rests */ B.box(xE-x0,BH-PL,BK,MM.sofa,(x0+xE)/2,PL+(BH-PL)/2,zN+BK/2); B.box(BK,BH-PL,(zS-zN)-BK,MM.sofa,x0+BK/2,PL+(BH-PL)/2,(zN+BK+zS)/2);
    B.box(xE-x0,0.05,BK+0.04,MM.cush,(x0+xE)/2,BH+0.02,zN+BK/2+0.02); B.box(BK+0.04,0.05,(zS-zN)-BK,MM.cush,x0+BK/2+0.02,BH+0.02,(zN+BK+zS)/2); /* rolled back tops */
    /* arms */ B.box(DEP,AH,ARM,MM.sofa,x0+DEP/2,AH/2,zS-ARM/2); B.box(ARM,AH,DEP,MM.sofa,xE-ARM/2,AH/2,zN+DEP/2);
    B.box(DEP+0.04,0.06,ARM+0.04,MM.cush,x0+DEP/2,AH+0.03,zS-ARM/2); B.box(ARM+0.04,0.06,DEP+0.04,MM.cush,xE-ARM/2,AH+0.03,zN+DEP/2); /* arm caps */
    /* seat cushions (gaps 0.015) */ var sx0=x0+BK+0.01, sz0=zN+BK+0.01, sd=DEP-BK-0.03; var top=PL+SEAT;
    function seat(xa,xb,za,zb){B.box(xb-xa-0.015,SEAT,zb-za-0.015,MM.cush,(xa+xb)/2,PL+SEAT/2,(za+zb)/2);}
    seat(sx0,sx0+sd,sz0,sz0+sd); /* corner */
    var wz=[sz0+sd, sz0+sd+1.02, zS-ARM-0.01]; seat(sx0,sx0+sd,wz[0],wz[1]); seat(sx0,sx0+sd,wz[1],wz[2]);
    var nx=[sx0+sd, sx0+sd+1.03, xE-ARM-0.01]; seat(nx[0],nx[1],sz0,sz0+sd); seat(nx[1],nx[2],sz0,sz0+sd);
    /* back cushions, leaning 8 deg against the back rests */ var CH=0.46, CT=0.17;
    function backN(xa,xb){B.box(xb-xa-0.03,CH,CT,MM.cush,(xa+xb)/2,top+CH/2-0.01,sz0+CT/2+0.02,0,-0.14,0);} function backW(za,zb){B.box(CT,CH,zb-za-0.03,MM.cush,sx0+CT/2+0.02,top+CH/2-0.01,(za+zb)/2,0,0,0.14);}
    backN(sx0,sx0+sd); backN(nx[0],nx[1]); backN(nx[1],nx[2]); backW(wz[0],wz[1]); backW(wz[1],wz[2]);
    /* knit throw draped over the south arm: thin top fold, long outer drape (slightly flared), short inner drape, folded end lying on the seat */
    B.box(0.5,0.03,ARM+0.12,MM.throw,x0+0.46,AH+0.06+0.02,zS-ARM/2); B.box(0.5,0.56,0.03,MM.throw,x0+0.46,AH+0.06-0.27,zS+0.03,0,-0.07,0); B.box(0.5,0.22,0.03,MM.throw,x0+0.46,AH+0.06-0.1,zS-ARM-0.025);
    B.box(0.32,0.05,0.26,MM.throw,x0+0.5,PL+SEAT+0.025,zS-ARM-0.2,0.15); B.box(0.2,0.04,0.18,MM.throw,x0+0.52,PL+SEAT+0.07,zS-ARM-0.24,-0.3);
    col(x0+DEP/2,(zN+zS)/2,DEP,zS-zN,0); col((x0+DEP+xE)/2,zN+DEP/2,xE-(x0+DEP),DEP,0);})();
  /* ---- 2. RUG (bordered, under the coffee table, tucked under the couch fronts) ---- */
  B.box(2.9,0.012,2.4,MM.rug,-3.25,0.011,-4.25);
  /* ---- 3. WHITE FOLDING TABLE at the couch end (owner: chair -> white folding table -> couch) + Brandi's reading clutter.
     JOB 06 (owner 12-14): the desk is now FIVE TIMES AS LONG along the couch<->chair axis (top 0.76 -> 3.8 m): its north edge
     keeps the old spot by the couch (z -3.10) and it runs south past Brandi's chair toward the kitchen end of the room (z +0.70).
     Centre shifted 0.33 east (x -4.95 -> -4.62) so the top clears the chair's tall back (flush at x -5.0), passes over her seat
     and misses her floor lamp at (-5.08,-0.62); nothing else moves. ---- */
  var FT={x:-4.62,z:-1.20,h:0.73};
  (function(){var x=FT.x,z=FT.z,h=FT.h,DL=3.8;
    B.box(0.76,0.016,DL,MM.lam,x,h-0.008,z); B.box(0.78,0.03,DL+0.02,MM.grey,x,h-0.031,z);
    [-1,1].forEach(function(sx){[-1.77,0,1.77].forEach(function(dz){B.put(new THREE.CylinderGeometry(0.011,0.011,h-0.05,8),MM.grey,x+sx*0.33,(h-0.05)/2,z+dz,0,0,-sx*0.03); B.put(new THREE.CylinderGeometry(0.014,0.014,0.012,8),MM.black,x+sx*0.345,0.006,z+dz);});});
    B.box(0.012,0.012,DL-0.24,MM.grey,x-0.33,h-0.12,z); B.box(0.012,0.012,DL-0.24,MM.grey,x+0.33,h-0.12,z); B.box(0.66,0.012,0.012,MM.grey,x,h-0.12,z-1.77); B.box(0.66,0.012,0.012,MM.grey,x,h-0.12,z+1.77);
    /* table lamp (ceramic base, cone shade) */ var lx=x-0.18, lz=z-0.18; B.put(new THREE.CylinderGeometry(0.075,0.085,0.018,20),MM.grey,lx,h+0.009,lz); B.put(new THREE.CylinderGeometry(0.05,0.065,0.22,20),MM.ceramic,lx,h+0.13,lz); B.put(new THREE.CylinderGeometry(0.008,0.008,0.14,8),MM.grey,lx,h+0.31,lz);
      B.put(new THREE.SphereGeometry(0.028,10,8),MM.bulb,lx,h+0.4,lz); B.put(new THREE.CylinderGeometry(0.1,0.15,0.2,24,1,true),MM.shade,lx,h+0.42,lz);
    /* ashtray + butts, cigarette pack, lighter, paperback, reading glasses */ var ax=x+0.16, az=z+0.1; B.put(new THREE.CylinderGeometry(0.055,0.045,0.028,20),MM.ash,ax,h+0.014,az); B.put(new THREE.CylinderGeometry(0.04,0.04,0.006,16),MM.dark,ax,h+0.026,az);
      [0.3,1.6,2.9].forEach(function(a,i){var bx=ax+Math.cos(a)*0.025, bz=az+Math.sin(a)*0.025; B.put(new THREE.CylinderGeometry(0.004,0.004,0.028,6),MM.cig,bx,h+0.032,bz,Math.PI/2,a,0); B.put(new THREE.CylinderGeometry(0.0042,0.0042,0.008,6),MM.cigTip,bx+Math.cos(a+Math.PI/2)*0.014*(i%2?1:-1),h+0.032,bz+Math.sin(a+Math.PI/2)*0.014*(i%2?1:-1),Math.PI/2,a,0);});
      B.box(0.055,0.022,0.088,MM.pack,x+0.27,h+0.011,z-0.05,0.4); B.box(0.056,0.023,0.02,MM.packRed,x+0.27,h+0.011,z-0.05-0.03,0.4); B.box(0.024,0.012,0.075,MM.lighter,x+0.2,h+0.006,z+0.24,-0.7);
      B.box(0.13,0.028,0.2,MM.book2,x-0.05,h+0.014,z+0.2,0.25); B.box(0.122,0.024,0.192,MM.paper,x-0.05,h+0.014,z+0.2+0.006,0.25); B.box(0.13,0.004,0.2,MM.book2,x-0.05,h+0.03,z+0.2,0.25);
      B.put(new THREE.TorusGeometry(0.02,0.0025,6,16),MM.dark,x+0.08,h+0.004,z-0.22,Math.PI/2,0,0); B.put(new THREE.TorusGeometry(0.02,0.0025,6,16),MM.dark,x+0.125,h+0.004,z-0.22,Math.PI/2,0,0);
    col(x,z,0.82,DL+0.06,0);})();
  /* ---- 4. BRANDI'S FLOOR LAMP (south of her chair, by the west window) ---- */
  var FL={x:-5.08,z:-0.62};
  (function(){var x=FL.x,z=FL.z; B.put(new THREE.CylinderGeometry(0.15,0.16,0.02,24),M.bronze,x,0.01,z); B.put(new THREE.CylinderGeometry(0.013,0.013,1.36,10),M.bronze,x,0.7,z); B.put(new THREE.SphereGeometry(0.03,10,8),MM.bulb,x,1.38,z);
    B.put(new THREE.CylinderGeometry(0.17,0.2,0.32,24,1,true),MM.shade,x,1.42,z); B.put(new THREE.TorusGeometry(0.17,0.006,6,24),M.bronze,x,1.58,z,Math.PI/2,0,0); col(x,z,0.34,0.34,0);})();
  /* ---- 5. TV WALL extras: cable box + LED, cable; the TV picture ---- */
  var TVU={x:4.15,z:-4.85,top:0.544}; /* OWNER 12-09: the TV now hangs on a floor-standing pole stand (photos 14/16), in front of the black desk on the east wall */
  /* ---- 5. OWNER PHOTOS 14/16/17 (12-09): vertical blinds over the slider, TV high on a pole/tripod floor stand with the black desk + clutter behind it (NE),
     black sled chair + worn beige upholstered dining chair facing the TV, bicycle + upright vacuum + a pile of bags/boxes/toys in the SE corner (a short closing
     wall x 4.36..5.425 at z 0.40 makes that corner), blankets/clothes + red clogs on the carpet, thermostat on the stair end wall, black floor-lamp pole by the couch.
     (The old cabinet TV, soundbar, bookcase, side table, plants, clock and print came out: the photos show bare walls there.) ---- */
  var V3=THREE.Vector3; R=Math.PI/2; /* R is declared (var) further down with the same value; set it here so this block can use it */
  function frm(x,y,z,ry,rx,rz){return new THREE.Matrix4().compose(new V3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx||0,ry||0,rz||0,'YXZ')),new V3(1,1,1));}
  function fput(F,geo,mat,lx,ly,lz,rx,ry,rz){geo.applyMatrix4(new THREE.Matrix4().compose(new V3(lx||0,ly||0,lz||0),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx||0,ry||0,rz||0)),new V3(1,1,1))); if(F)geo.applyMatrix4(F); return B.put(geo,mat,0,0,0,0,0,0);}
  function fbox(F,w,h,d,mat,lx,ly,lz,rx,ry,rz){return fput(F,L.boxG(w,h,d),mat,lx,ly,lz,rx,ry,rz);}
  function frod(F,a,b,r,mat,n){var va=new V3(a[0],a[1],a[2]), vb=new V3(b[0],b[1],b[2]), d=vb.clone().sub(va), len=d.length(); var geo=new THREE.CylinderGeometry(r,r,len,n||8);
    geo.applyMatrix4(new THREE.Matrix4().compose(va.clone().add(vb).multiplyScalar(0.5),new THREE.Quaternion().setFromUnitVectors(new V3(0,1,0),d.normalize()),new V3(1,1,1))); if(F)geo.applyMatrix4(F); return B.put(geo,mat,0,0,0,0,0,0);}
  function blob(x,y,z,sx,sy,sz,mat,ry){var geo=new THREE.SphereGeometry(0.5,14,10); geo.scale(sx,sy,sz); return B.put(geo,mat,x,y,z,0,ry||0,0);}
  function screenCanvas(){var W=512,H=288,cv=document.createElement('canvas'); cv.width=W; cv.height=H; var c=cv.getContext('2d');
    var bg=c.createLinearGradient(0,0,W,H); bg.addColorStop(0,'#3a2a9a'); bg.addColorStop(0.55,'#5b3fd0'); bg.addColorStop(1,'#241a5e'); c.fillStyle=bg; c.fillRect(0,0,W,H);
    var sp=c.createRadialGradient(W*0.78,H*0.2,4,W*0.78,H*0.35,170); sp.addColorStop(0,'rgba(230,220,255,0.75)'); sp.addColorStop(1,'rgba(120,90,230,0)'); c.fillStyle=sp; c.fillRect(0,0,W,H);
    c.fillStyle='rgba(40,28,110,0.78)'; c.fillRect(28,0,150,H); c.fillStyle='rgba(255,255,255,0.12)'; c.beginPath(); c.moveTo(28,60); c.lineTo(178,30); c.lineTo(178,90); c.lineTo(28,120); c.fill();
    c.fillStyle='#ffffff'; c.font='bold 22px sans-serif'; c.fillText('PLAY NOW',44,48);
    ['Quick Play','Play Online','Season','Blacktop','Tournaments','Settings'].forEach(function(s,i){var y=120+i*20; c.font='bold 12px sans-serif'; if(i===3){c.fillStyle='rgba(255,255,255,0.9)'; c.fillRect(40,y-13,122,18); c.fillStyle='#2a1f7a';} else c.fillStyle='rgba(225,225,255,0.85)'; c.fillText(s,46,y);});
    c.fillStyle='#ffffff'; c.font='bold 18px sans-serif'; c.fillText('Blacktop',212,170); c.font='11px sans-serif'; c.fillStyle='rgba(235,235,255,0.9)'; c.fillText('Hit the streets. Fast-paced games on the blacktop.',212,188);
    c.strokeStyle='rgba(255,255,255,0.85)'; c.lineWidth=2; c.beginPath(); c.arc(240,214,9,0,7); c.stroke(); c.fillStyle='rgba(255,255,255,0.85)'; c.fillRect(256,205,74,18); c.fillStyle='#3a2a9a'; c.font='bold 11px sans-serif'; c.fillText('Enter',276,218);
    c.fillStyle='rgba(255,255,255,0.7)'; c.font='11px sans-serif'; c.fillText('Back',52,H-16); c.beginPath(); c.arc(44,H-20,4,0,7); c.fill(); return cv;}
  function blanketCanvas(kind){var W=256,H=256,cv=document.createElement('canvas'); cv.width=W; cv.height=H; var c=cv.getContext('2d'); var sd=kind?77:31; function rnd(){sd=(sd*9301+49297)%233280; return sd/233280;}
    if(kind===0){c.fillStyle='#2d5db4'; c.fillRect(0,0,W,H); var cols=['#4fb24a','#e0482f','#f2c230','#86c8ef','#f08a2c','#ffffff','#7a3fa0']; for(var i=0;i<30;i++){c.fillStyle=cols[i%cols.length]; c.beginPath(); c.ellipse(rnd()*W,rnd()*H,10+rnd()*28,8+rnd()*22,rnd()*3,0,7); c.fill();} c.strokeStyle='#1d3f86'; c.lineWidth=8; c.strokeRect(4,4,W-8,H-8);}
    else {c.fillStyle='#5a3a8e'; c.fillRect(0,0,W,H); c.fillStyle='#f0c43a'; for(var y=0;y<H;y+=36)c.fillRect(0,y,W,10); c.fillStyle='#e8e8f0'; for(var x=0;x<W;x+=48)c.fillRect(x,0,6,H);}
    return cv;}
  function heap(cx,cz,w,d,h,seed,mat,ry){var geo=new THREE.PlaneGeometry(w,d,18,14); geo.rotateX(-Math.PI/2); var s=seed; function rnd(){s=(s*9301+49297)%233280; return s/233280;}
    var lumps=[]; for(var i=0;i<7;i++)lumps.push([(rnd()-0.5)*w*0.8,(rnd()-0.5)*d*0.8,0.12+rnd()*0.22,h*(0.4+rnd()*0.6)]);
    var p=geo.attributes.position; for(var k=0;k<p.count;k++){var x=p.getX(k), z=p.getZ(k), y=0; lumps.forEach(function(l){var dd=Math.hypot(x-l[0],z-l[1]); y+=l[3]*Math.exp(-dd*dd/(l[2]*l[2]));}); var ex=Math.max(0,Math.min(1,Math.min(w/2-Math.abs(x),d/2-Math.abs(z))/0.12)); p.setY(k,Math.max(0.007,y*ex+0.007+Math.abs(Math.sin(x*23+z*17))*0.008*ex));}
    geo.computeVertexNormals(); return B.put(geo,mat,cx,0,cz,0,ry||0,0);}
  MM.blk=flat(0x18181a,0.5,0.25); MM.blkTop=flat(0x141416,0.32,0); MM.chrome=flat(0xd9d9d9,0.18,0.92); MM.vinyl=flat(0x131314,0.55,0);
  MM.beige=pbr2('terlenka',0.22,{color:0xd9cfb6,roughness:1,normal:0.9,kinds:['normal','rough']}); MM.beigeD=flat(0xa49579,1); MM.thread=flat(0xcfc3a6,1,0,{side:THREE.DoubleSide}); MM.legW=flat(0x2b2019,0.55);
  MM.tire=flat(0x141414,0.9); MM.silver=flat(0xc9cdd2,0.32,0.45); MM.spoke=flat(0xd8d8d8,0.3,0.4); MM.seatB=flat(0x1c1c1c,0.6);
  MM.card=flat(0xa47e50,0.92); MM.card2=flat(0x8c6a42,0.92); MM.bin=flat(0xdde4e8,0.25,0,{transparent:true,opacity:0.55,depthWrite:false}); MM.lidB=flat(0x2f5fa8,0.5); MM.lidG=flat(0x7d8288,0.5);
  MM.bagR=flat(0xa8261f,0.8); MM.bagB=flat(0x223c74,0.8); MM.bagK=flat(0x19191b,0.55); MM.lime=flat(0x86d63a,0.6); MM.ballW=flat(0xf0f0ee,0.45); MM.toyR=flat(0xd8342a,0.4); MM.toyY=flat(0xf2c12e,0.4); MM.toyG=flat(0x2f9a48,0.45);
  MM.teal=flat(0x1d8ea6,0.35); MM.vac=flat(0x26282c,0.45); MM.vacClr=flat(0xc9d6da,0.15,0,{transparent:true,opacity:0.5,depthWrite:false});
  MM.croc=flat(0xdb3b26,0.55); MM.pot=flat(0x1d1d1d,0.7); MM.leaf=flat(0x46773a,0.7,0,{side:THREE.DoubleSide}); MM.pill=flat(0xe0791e,0.35,0,{transparent:true,opacity:0.85}); MM.wbox=flat(0xf1f1ec,0.6);
  MM.lcd2=flat(0xa9bfa4,0.4,0,{emissive:new THREE.Color(0x4a5e48),emissiveIntensity:0.6});
  MM.screen=new THREE.MeshBasicMaterial({map:srgbTex(screenCanvas()),color:0xc8c8c8,name:'liv_tvscreen'}); MM.screen.map.repeat.set(1/0.94,1/0.53); MM.screen.map.wrapS=MM.screen.map.wrapT=THREE.ClampToEdgeWrapping;
  MM.blanket=new THREE.MeshStandardMaterial({map:srgbTex(blanketCanvas(0)),roughness:1,metalness:0,side:THREE.DoubleSide,name:'liv_blanket'}); MM.blanket.envMapIntensity=0.15;
  MM.cloth=new THREE.MeshStandardMaterial({map:srgbTex(blanketCanvas(1)),roughness:1,metalness:0,side:THREE.DoubleSide,name:'liv_cloth'}); MM.cloth.envMapIntensity=0.15;
  /* 5a. VERTICAL BLINDS over the slider (photos 14/16): headrail + wand, 32 white vanes as one InstancedMesh; window.__INT46.blinds46.update() swings them open and stacks them west while SLIDER opens */
  (function(){var x0=-2.02, x1=0.78, zc=-6.27, n=32, vh=2.03, vy=0.05+vh/2; B.box(x1-x0+0.06,0.05,0.07,MM.wbox,(x0+x1)/2,2.115,zc); B.put(new THREE.CylinderGeometry(0.006,0.006,0.75,6),MM.wbox,x1+0.005,1.715,zc+0.045);
    var vm=flat(0xf3f2ee,0.8,0,{side:THREE.DoubleSide}); vm.name='liv_blindvane'; var im=new THREE.InstancedMesh(L.boxG(0.089,vh,0.0025),vm,n); im.name='int46:living:blinds'; im.castShadow=false; im.receiveShadow=true; im.frustumCulled=false; g.add(im);
    var dm=new THREE.Object3D(), last=-1, sp=(x1-x0)/n;
    function upd(o){for(var i=0;i<n;i++){var s=sp+(0.012-sp)*o; dm.position.set(x0+sp/2+i*s,vy,zc); dm.rotation.set(0,0.22+1.16*o,0); dm.updateMatrix(); im.setMatrixAt(i,dm.matrix);} im.instanceMatrix.needsUpdate=true;}
    upd(0); window.__INT46.blinds46={mesh:im,update:function(){var S=L.slider; var o=S?Math.max(0,Math.min(1,S.open||0)):0; if(Math.abs(o-last)>0.003){last=o; upd(o);}}};})();
  /* 5b. TV ON A FLOOR-STANDING POLE STAND (photos 14/16): X-base on casters, single black pole, VESA plate, 43-inch TV at ~1.55 m, cable down the pole to the desk */
  (function(){var F=frm(TVU.x,0,TVU.z,-R);
    [0.785,2.356,3.927,5.498].forEach(function(a){var ex=Math.cos(a)*0.36, ez=Math.sin(a)*0.36; frod(F,[0,0.07,0],[ex,0.045,ez],0.02,MM.blk,8); fput(F,new THREE.SphereGeometry(0.026,10,8),MM.blk,ex,0.026,ez);});
    fput(F,new THREE.CylinderGeometry(0.055,0.065,0.08,16),MM.blk,0,0.07,0); fput(F,new THREE.CylinderGeometry(0.026,0.026,1.5,12),MM.blk,0,0.82,0); fput(F,new THREE.CylinderGeometry(0.032,0.032,0.06,12),MM.blk,0,1.0,0);
    fbox(F,0.32,0.22,0.03,MM.blk,0,1.55,0.03); fbox(F,0.98,0.575,0.05,MM.black,0,1.55,0.07); fbox(F,0.96,0.012,0.045,MM.dark,0,1.27,0.08); fput(F,L.planeG(0.94,0.53),MM.screen,0,1.556,0.0965);
    frod(F,[0.22,1.29,0.05],[0.04,1.05,-0.03],0.006,MM.dark,5); frod(F,[0.04,1.05,-0.03],[0.04,0.1,-0.03],0.006,MM.dark,5); frod(F,[0.04,0.1,-0.03],[0.1,0.012,-0.5],0.006,MM.dark,5); frod(F,[-0.3,1.28,0.04],[-0.24,0.77,-0.62],0.005,MM.dark,5);
    col(TVU.x,TVU.z,0.56,0.56,0);})();
  /* 5c. BLACK DESK against the east wall behind the TV (photo 16): black top + frame + lower shelf; papers, a printer, a white box, a plant in a black pot, a pill bottle, a console, cables */
  var DK={x:5.11,z:-4.8,w:0.6,l:1.5,h:0.75};
  (function(){var x=DK.x,z=DK.z,h=DK.h,hw=DK.w/2,hl=DK.l/2; B.box(DK.w,0.03,DK.l,MM.blkTop,x,h-0.015,z); B.box(DK.w-0.04,0.04,DK.l-0.04,MM.blk,x,h-0.05,z);
    [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(s){B.box(0.03,h-0.03,0.03,MM.blk,x+s[0]*(hw-0.03),(h-0.03)/2,z+s[1]*(hl-0.03));}); B.box(DK.w-0.06,0.02,DK.l-0.06,MM.blk,x,0.16,z);
    B.box(0.4,0.16,0.32,MM.wbox,x+0.04,h+0.08,z-0.5,0.08); B.box(0.36,0.01,0.22,MM.paper,x+0.02,h+0.165,z-0.5,0.1); B.box(0.3,0.012,0.1,MM.dark,x-0.12,h+0.1,z-0.5,0.08); /* printer + paper */
    [[0,0.02],[0.01,-0.08],[-0.02,0.15]].forEach(function(e,i){B.box(0.22,0.012,0.29,i===1?MM.mag:MM.paper,x-0.12+e[0],h+0.006+i*0.012,z-0.12,e[1]);}); /* paper stacks */
    B.box(0.16,0.24,0.13,MM.wbox,x+0.12,h+0.12,z-0.08,0.2); /* white box */
    B.put(new THREE.CylinderGeometry(0.11,0.085,0.17,16),MM.pot,x+0.08,h+0.085,z+0.28); B.put(new THREE.CylinderGeometry(0.1,0.1,0.01,16),MM.dark,x+0.08,h+0.16,z+0.28);
    for(var a=0;a<8;a++){var aa=a*0.785; B.put(new THREE.ConeGeometry(0.012,0.34,4),MM.leaf,x+0.08+Math.cos(aa)*0.03,h+0.33,z+0.28+Math.sin(aa)*0.03,Math.sin(aa)*0.28,0,-Math.cos(aa)*0.28);}
    B.put(new THREE.CylinderGeometry(0.022,0.022,0.075,12),MM.pill,x-0.17,h+0.0375,z+0.08); B.put(new THREE.CylinderGeometry(0.024,0.024,0.018,12),MM.wbox,x-0.17,h+0.084,z+0.08);
    B.box(0.28,0.05,0.3,MM.black,x-0.04,h+0.025,z+0.56,0.1); B.box(0.006,0.004,0.02,MM.led,x-0.18,h+0.03,z+0.56);
    B.box(0.36,0.26,0.3,MM.black,x,0.3,z-0.32); B.box(0.3,0.2,0.25,MM.card,x-0.02,0.27,z+0.3,0.2); /* lower shelf: speaker box, a carton */
    B.box(0.3,0.03,0.05,MM.wbox,x-0.24,0.015,z+0.82); frod(null,[x-0.3,0.01,z+0.8],[x-0.6,0.01,z+0.4],0.005,MM.dark,5); frod(null,[x-0.2,0.01,z+0.8],[x-0.1,0.6,z+0.6],0.005,MM.dark,5);
    col(x,z,DK.w+0.04,DK.l+0.04,0);})();
  /* 5d. CHAIRS facing the TV: black sled chair (photo 14), worn beige upholstered dining chair with a frayed back (photo 17) */
  (function(){var F=frm(3.1,0,-5.0,1.43); fbox(F,0.46,0.07,0.46,MM.vinyl,0,0.465,0.01); fbox(F,0.46,0.52,0.05,MM.vinyl,0,0.79,-0.22,-0.12);
    [-1,1].forEach(function(s){var sx=s*0.215; frod(F,[sx,0.012,-0.24],[sx,0.012,0.27],0.011,MM.chrome); frod(F,[sx,0.012,0.27],[sx,0.44,0.22],0.011,MM.chrome); frod(F,[sx,0.44,0.22],[sx,0.44,-0.2],0.011,MM.chrome); frod(F,[sx,0.012,-0.24],[sx,1.02,-0.3],0.011,MM.chrome);
      fput(F,new THREE.SphereGeometry(0.011,8,6),MM.chrome,sx,0.012,0.27); fput(F,new THREE.SphereGeometry(0.011,8,6),MM.chrome,sx,0.012,-0.24);});
    frod(F,[-0.215,1.02,-0.3],[0.215,1.02,-0.3],0.011,MM.chrome); col(3.1,-5.0,0.56,0.56,0);})();
  (function(){var F=frm(2.55,0,-3.7,2.19);
    [[-0.2,0.2],[0.2,0.2],[-0.2,-0.2],[0.2,-0.2]].forEach(function(p){fbox(F,0.04,0.42,0.04,MM.legW,p[0],0.21,p[1]);});
    fbox(F,0.5,0.14,0.5,MM.beige,0,0.49,0); fbox(F,0.48,0.06,0.48,MM.beige,0,0.585,0.01); fbox(F,0.5,0.89,0.09,MM.beige,0,0.745,-0.27,-0.06); fput(F,new THREE.CylinderGeometry(0.05,0.05,0.5,14),MM.beige,0,1.19,-0.297,0,0,R);
    function zf(y){return -0.27-0.049-(y-0.745)*0.06;} fbox(F,0.16,0.12,0.004,MM.beigeD,-0.1,0.95,zf(0.95),-0.06); fbox(F,0.11,0.08,0.004,MM.beigeD,0.13,0.62,zf(0.62),-0.06); fbox(F,0.46,0.06,0.004,MM.beigeD,0,0.34,zf(0.34),-0.06);
    for(var i=0;i<7;i++){var tx=-0.21+i*0.07+((i*37)%5)*0.006, tl=0.04+((i*53)%7)*0.018; fbox(F,0.005,tl,0.003,MM.thread,tx,0.3-tl/2+0.01,-0.29,0.08*(i%3-1),0,0.18*(i%2?1:-1));}
    col(2.55,-3.7,0.56,0.56,0);})();
  /* 5e. SE CORNER (photo 17): short closing wall (x 4.36..5.425, z 0.40) so the east wall and the stair end wall meet; the pile, the bicycle, the vacuum, red bags, thermostat */
  B.box(1.065,2.40,0.12,M.wall,4.8925,1.20,0.40,0,0,0,{ax:'x',uo:4.36,vo:0}); [1,-1].forEach(function(sg){B.box(1.065,0.1,0.013,M.trim,4.8925,0.05,0.40+sg*0.0665);}); col(4.8925,0.40,1.065,0.16,0);
  (function(){B.box(0.62,0.34,0.44,MM.bin,5.08,0.175,0.07,0.05); B.box(0.64,0.035,0.46,MM.lidB,5.08,0.36,0.07,0.05); B.box(0.3,0.2,0.25,MM.toyR,5.0,0.11,0.05); B.box(0.24,0.16,0.2,MM.toyG,5.22,0.09,0.1,0.4);
    B.box(0.56,0.3,0.4,MM.bin,5.06,0.53,0.08,-0.08); B.box(0.58,0.03,0.42,MM.lidG,5.06,0.695,0.08,-0.08); B.box(0.26,0.2,0.3,MM.toyY,5.05,0.49,0.06,0.3);
    B.box(0.42,0.32,0.36,MM.card,4.5,0.16,0.12,0.3); B.box(0.32,0.24,0.3,MM.card2,4.53,0.44,0.1,-0.2); B.box(0.3,0.005,0.02,MM.card2,4.5,0.322,0.12,0.3);
    blob(4.62,0.68,0.1,0.42,0.26,0.32,MM.bagB,0.4); blob(5.02,0.84,0.08,0.58,0.26,0.3,MM.bagR,-0.2); blob(4.86,0.16,-0.42,0.44,0.3,0.36,MM.lime,0.5); blob(5.25,0.2,-0.45,0.36,0.4,0.36,MM.bagK,0); blob(4.24,0.14,-0.2,0.3,0.26,0.28,MM.bagK,0.3);
    B.put(new THREE.SphereGeometry(0.11,16,12),MM.ballW,4.45,0.11,-0.74);
    B.put(new THREE.SphereGeometry(0.075,12,10),MM.toyY,4.72,0.075,-0.76); B.put(new THREE.SphereGeometry(0.06,12,10),MM.toyR,4.12,0.06,-0.58);
    B.box(0.24,0.08,0.13,MM.toyR,4.06,0.06,-0.32,0.4); B.box(0.1,0.07,0.12,MM.toyY,4.12,0.13,-0.34,0.4); [[-0.08,-0.07],[0.08,-0.07],[-0.08,0.07],[0.08,0.07]].forEach(function(o){B.put(new THREE.CylinderGeometry(0.025,0.025,0.02,10),MM.tire,4.06+o[0]*0.92-o[1]*0.39,0.025,-0.32+o[0]*0.39+o[1]*0.92,R,0.4,0);});
    B.box(0.08,0.95,0.26,MM.toyG,4.2,0.46,0.22,0,0,0.22); B.box(0.082,0.3,0.2,MM.toyY,4.17,0.6,0.22,0,0,0.22); /* tall toy carton leaning on the pile */
    col(4.78,-0.24,1.32,1.22,0);})();
  (function(){var F=frm(4.37,0,-1.07,0,0.12,0), wr=0.25; /* kid's 20-inch silver bike along +x, leaning toward the pile */
    [-0.37,0.37].forEach(function(wx){fput(F,new THREE.TorusGeometry(wr-0.022,0.024,8,28),MM.tire,wx,wr,0); fput(F,new THREE.TorusGeometry(wr-0.05,0.008,6,28),MM.silver,wx,wr,0); fput(F,new THREE.CylinderGeometry(0.02,0.02,0.09,10),MM.silver,wx,wr,0,R,0,0);
      for(var k=0;k<12;k++){var a=k*Math.PI/6; frod(F,[wx,wr,(k%2?0.02:-0.02)],[wx+Math.cos(a)*(wr-0.05),wr+Math.sin(a)*(wr-0.05),0],0.0018,MM.spoke,4);}});
    frod(F,[0.25,0.66,0],[-0.03,0.27,0],0.019,MM.silver); frod(F,[0.255,0.645,0],[-0.165,0.62,0],0.017,MM.silver); frod(F,[-0.03,0.27,0],[-0.18,0.66,0],0.017,MM.silver); frod(F,[0.24,0.7,0],[0.3,0.54,0],0.022,MM.silver);
    [-1,1].forEach(function(s){frod(F,[-0.03,0.27,s*0.03],[-0.37,0.25,s*0.04],0.009,MM.silver); frod(F,[-0.165,0.6,s*0.02],[-0.37,0.25,s*0.04],0.008,MM.silver); frod(F,[0.3,0.54,s*0.03],[0.37,0.25,s*0.045],0.01,MM.silver); frod(F,[0.22,0.82,s*0.27],[0.22,0.82,s*0.17],0.017,MM.seatB);});
    frod(F,[0.24,0.7,0],[0.22,0.82,0],0.014,MM.silver); frod(F,[0.22,0.82,-0.27],[0.22,0.82,0.27],0.012,MM.silver); frod(F,[-0.18,0.66,0],[-0.2,0.72,0],0.012,MM.silver); fbox(F,0.24,0.05,0.12,MM.seatB,-0.2,0.745,0);
    fput(F,new THREE.TorusGeometry(0.08,0.008,6,20),MM.silver,-0.03,0.27,0.045); frod(F,[-0.03,0.27,0.05],[0.06,0.17,0.05],0.008,MM.silver); fbox(F,0.09,0.02,0.06,MM.seatB,0.06,0.17,0.09); frod(F,[-0.03,0.27,-0.05],[-0.12,0.37,-0.05],0.008,MM.silver); fbox(F,0.09,0.02,0.06,MM.seatB,-0.12,0.37,-0.09);
    col(4.37,-1.07,1.3,0.6,0);})();
  (function(){var x=3.62,z=0.2; B.box(0.3,0.09,0.24,MM.vac,x,0.05,z-0.06); B.box(0.28,0.02,0.04,MM.teal,x,0.075,z-0.17); [-1,1].forEach(function(s){B.put(new THREE.CylinderGeometry(0.04,0.04,0.03,12),MM.tire,x+s*0.14,0.04,z+0.03,0,0,R);});
    B.box(0.2,0.4,0.16,MM.vac,x,0.36,z+0.03); B.put(new THREE.CylinderGeometry(0.075,0.075,0.26,16),MM.vacClr,x,0.44,z-0.05); B.put(new THREE.CylinderGeometry(0.03,0.03,0.04,10),MM.teal,x,0.6,z-0.05);
    B.put(new THREE.CylinderGeometry(0.016,0.016,0.52,8),MM.vac,x,0.84,z+0.06); B.put(new THREE.CylinderGeometry(0.02,0.02,0.1,8),MM.teal,x,1.12,z+0.06); B.put(new THREE.TorusGeometry(0.06,0.014,8,16,Math.PI*1.3),MM.teal,x,1.2,z+0.06,0,0,-0.65);
    frod(null,[x+0.1,0.2,z+0.09],[x+0.1,0.92,z+0.1],0.018,MM.vac,8); col(x,z,0.36,0.34,0);
    blob(3.12,0.22,0.17,0.42,0.44,0.26,MM.bagR,0.1); blob(3.15,0.5,0.18,0.3,0.24,0.22,MM.bagB,0.3); col(3.12,0.17,0.44,0.3,0);
    B.box(0.085,0.12,0.025,MM.wbox,3.0,1.52,0.3275); B.put(L.planeG(0.055,0.035),MM.lcd2,3.0,1.545,0.3145,0,Math.PI,0); B.box(0.012,0.008,0.006,MM.dark,3.0,1.49,0.313);})(); /* thermostat (photo 17) */
  /* 5f. FLOOR: blankets + clothes (photo 17), red clogs (photo 14), black hoodie; BLACK FLOOR-LAMP POLE by the couch arm (photo 14) */
  heap(0.35,-2.45,1.4,1.05,0.13,31,MM.blanket,0.4); heap(1.55,-1.75,0.8,0.6,0.08,77,MM.cloth,1.1); heap(3.05,-2.55,0.62,0.5,0.045,13,MM.bagK,0.2);
  function clog(x,z,ry){var F=frm(x,0,z,ry); var top=new THREE.SphereGeometry(0.5,14,8,0,Math.PI*2,0,Math.PI/2); top.scale(0.105,0.075,0.27); fput(F,top,MM.croc,0,0.022,0); fbox(F,0.1,0.025,0.27,MM.croc,0,0.0125,0); fput(F,new THREE.TorusGeometry(0.05,0.008,6,12,Math.PI),MM.croc,0,0.03,-0.085,0,R,0);}
  clog(2.25,-5.4,1.3); clog(2.47,-5.24,1.85);
  (function(){var x=-2.15,z=-5.35; B.put(new THREE.CylinderGeometry(0.15,0.16,0.022,24),MM.blk,x,0.011,z); B.put(new THREE.CylinderGeometry(0.011,0.011,1.78,10),MM.blk,x,0.9,z); B.put(new THREE.CylinderGeometry(0.17,0.05,0.13,24,1,true),MM.blk,x,1.84,z); B.put(new THREE.CylinderGeometry(0.16,0.16,0.006,24),MM.shade,x,1.9,z); col(x,z,0.32,0.32,0);})();
  /* ---- 7. DINING clutter (table top y=0.754 at (-0.9,0.95)): mail stack, place mats ---- */
  (function(){var ty=0.754; [[-1.45,0.72,0.2],[-1.42,0.73,0.05],[-1.47,0.74,-0.1]].forEach(function(e,i){B.box(0.23,0.004,0.11,i?MM.paper:MM.mag2,e[0],ty+0.003+i*0.004,e[1],e[2]);});
    [[-1.35,0.45],[-0.45,0.45],[-1.35,1.45],[-0.45,1.45]].forEach(function(p){B.box(0.42,0.004,0.3,MM.placemat,p[0],ty+0.002,p[1]);});})();
  /* ---- 8. COFFEE TABLE clutter (coffee_table_round_01 top 0.491 at (-3.45,-4.35)): magazines, coasters ---- */
  (function(){var ty=0.491, cx=-3.45, cz=-4.35; B.box(0.21,0.005,0.28,MM.mag2,cx-0.28,ty+0.0025,cz+0.2,0.35); B.box(0.21,0.005,0.28,MM.mag,cx-0.26,ty+0.0075,cz+0.19,0.2); B.box(0.21,0.005,0.28,MM.book2,cx-0.3,ty+0.0125,cz+0.22,0.5);
    B.put(new THREE.CylinderGeometry(0.05,0.05,0.006,16),MM.oak,cx+0.3,ty+0.003,cz-0.28); B.put(new THREE.CylinderGeometry(0.05,0.05,0.006,16),MM.oak,cx+0.12,ty+0.003,cz+0.3);})();
  /* mat inside the slider + a wicker basket at the west jamb (the plant already sits at the east jamb): the bare carpet stretch between the dining table and the slider */
  MM.mat=new THREE.MeshStandardMaterial({color:0x45464a,roughness:1,metalness:0,normalMap:tex2('carpet_cream','normal',false,1/0.3),normalScale:new THREE.Vector2(1,1),name:'liv_mat'}); MM.mat.envMapIntensity=0.1; /* OWNER 12-09 (photo 14): bare carpet at the blinds, no mat */
  /* ---- 8b. OWNER 12-09 (living room): "the space between the couch and the TV is just empty, there's nothing there" -> a lived-in gaming spot in the middle of the room
     (photos 14/16/17): a second, worn charcoal area rug; a low black coffee table with two remotes, controllers, a fast-food cup + takeout bag, a soda can, a phone on its charger
     cable trailing to the floor; a slate beanbag facing the TV with a blanket over its back; a white console standing on a black cube shelf beside the TV pole stand with a
     controller and game cases; a hoodie and a pillow on the floor. Walk paths stay open: entry/dining -> slider passes west of the table (x -2.85..0.12, 3 m clear), the TV
     side keeps a 0.8 m lane between the beanbag and the chairs, the slider front (z < -5.2) stays bare. ---- */
  var GC={rx:0.525,rz:-4.3,rw:3.05,rd:2.3, tx:0.45,tz:-4.3,tw:0.6,tl:1.1,th:0.42, bx:1.6,bz:-4.75, sx:4.13,sz:-4.2};
  (function(){function rug2Canvas(){var W=512,H=384,cv=document.createElement('canvas'); cv.width=W; cv.height=H; var c=cv.getContext('2d'); var sd=17; function rnd(){sd=(sd*9301+49297)%233280; return sd/233280;}
      c.fillStyle='#45484e'; c.fillRect(0,0,W,H); c.fillStyle='#3a3c41'; c.fillRect(0,0,W,22); c.fillRect(0,H-22,W,22); c.fillRect(0,0,22,H); c.fillRect(W-22,0,22,H);
      c.strokeStyle='#cfc7b6'; c.lineWidth=3; c.strokeRect(30,30,W-60,H-60); c.strokeStyle='rgba(207,199,182,0.75)'; c.lineWidth=2.5;
      for(var y=62;y<H-40;y+=44)for(var x=62;x<W-40;x+=44){c.beginPath(); c.moveTo(x,y-17); c.lineTo(x+17,y); c.lineTo(x,y+17); c.lineTo(x-17,y); c.closePath(); c.stroke();}
      for(var i=0;i<3200;i++){c.fillStyle='rgba('+(rnd()<0.5?'255,255,255':'0,0,0')+','+(0.03+rnd()*0.06).toFixed(3)+')'; c.fillRect(rnd()*W,rnd()*H,2,2);} /* pile noise */
      c.fillStyle='rgba(92,66,40,0.22)'; c.beginPath(); c.ellipse(W*0.62,H*0.42,30,20,0.4,0,7); c.fill(); c.fillStyle='rgba(255,255,255,0.07)'; c.beginPath(); c.ellipse(W*0.35,H*0.5,90,60,0,0,7); c.fill(); /* a soda stain + a walked-flat patch */
      return cv;}
    MM.rug2=new THREE.MeshStandardMaterial({map:srgbTex(rug2Canvas()),roughness:1,metalness:0,name:'liv_rug2'}); MM.rug2.map.wrapS=MM.rug2.map.wrapT=THREE.ClampToEdgeWrapping; MM.rug2.map.repeat.set(1/GC.rw,1/GC.rd); MM.rug2.envMapIntensity=0.12;
    MM.bean=pbr2('cotton_jersey',0.3,{color:0x5a6680,roughness:1,normal:1.0,kinds:['normal','rough']}); MM.kraft=flat(0xa98356,0.95); MM.styro=flat(0xf3f1ea,0.85); MM.cupR=flat(0xc8202a,0.5);
    MM.can=flat(0x1f4fa8,0.3,0.6); MM.canTop=flat(0xc9ccd0,0.3,0.8); MM.cable=flat(0xf2f2f0,0.5); MM.phone=flat(0x101012,0.25,0.2); MM.ps5=flat(0xf4f4f2,0.35); MM.ledB=flat(0x3a7bff,0.5,0,{emissive:new THREE.Color(0x3a7bff),emissiveIntensity:2.2});
    MM.case1=flat(0x1f3fa0,0.4); MM.case2=flat(0x1d1d22,0.4); MM.case3=flat(0xd43a2a,0.4); MM.chip=flat(0xe07a1a,0.35); MM.pillow=flat(0xe9e3d6,0.95);
    /* rug (same 1.2 cm build-up as the couch rug) */ B.box(GC.rw,0.012,GC.rd,MM.rug2,GC.rx,0.011,GC.rz);
    /* low black coffee table (cheap laminate, 4 square legs, lower shelf) */ var x=GC.tx,z=GC.tz,w=GC.tw,l=GC.tl,h=GC.th;
    B.box(w,0.035,l,MM.blkTop,x,h-0.0175,z); B.box(w-0.06,0.04,l-0.06,MM.blk,x,h-0.055,z); [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(s){B.box(0.045,h-0.035,0.045,MM.blk,x+s[0]*(w/2-0.035),(h-0.035)/2,z+s[1]*(l/2-0.035));});
    B.box(w-0.08,0.018,l-0.08,MM.blk,x,0.11,z); B.box(0.14,0.017,0.19,MM.case1,x-0.1,0.128,z+0.25,0.2); B.box(0.14,0.017,0.19,MM.case2,x-0.08,0.145,z+0.27,-0.1); B.box(0.14,0.017,0.19,MM.case3,x+0.12,0.128,z-0.3,0.6); B.box(0.3,0.012,0.22,MM.mag2,x+0.05,0.125,z-0.02,0.3); /* game cases + a magazine on the shelf */
    /* takeout: kraft bag (rolled top) + a styrofoam clamshell + a fast-food cup with lid + straw */ var ty=h;
    B.box(0.17,0.24,0.11,MM.kraft,x-0.12,ty+0.12,z+0.36,0.25); B.box(0.17,0.035,0.06,MM.kraft,x-0.12,ty+0.255,z+0.36,0.25,0.35); B.box(0.05,0.07,0.003,MM.paper,x-0.085,ty+0.2,z+0.42,0.25);
    B.box(0.21,0.07,0.2,MM.styro,x+0.12,ty+0.035,z+0.3,-0.35); B.box(0.2,0.012,0.19,MM.styro,x+0.12,ty+0.074,z+0.3,-0.35);
    B.put(new THREE.CylinderGeometry(0.047,0.036,0.17,18),MM.styro,x+0.17,ty+0.085,z+0.06); B.put(new THREE.CylinderGeometry(0.0475,0.046,0.045,18),MM.cupR,x+0.17,ty+0.12,z+0.06); B.put(new THREE.CylinderGeometry(0.05,0.05,0.012,18),MM.styro,x+0.17,ty+0.176,z+0.06);
    B.put(new THREE.CylinderGeometry(0.004,0.004,0.21,6),MM.cupR,x+0.18,ty+0.24,z+0.055,0.12,0,-0.18);
    /* soda can (one on the table, one crushed on the rug) + an open chip bag */ B.put(new THREE.CylinderGeometry(0.033,0.033,0.122,16),MM.can,x-0.2,ty+0.061,z-0.05); B.put(new THREE.CylinderGeometry(0.03,0.033,0.006,16),MM.canTop,x-0.2,ty+0.125,z-0.05);
    B.put(new THREE.CylinderGeometry(0.033,0.033,0.06,16),MM.can,1.02,0.05,-3.48,R,0.7,0); B.box(0.16,0.03,0.24,MM.chip,x+0.15,ty+0.016,z-0.42,0.5); B.box(0.13,0.02,0.2,MM.chip,x+0.15,ty+0.034,z-0.42,0.5); [-1,1].forEach(function(sg){B.box(0.16,0.006,0.022,MM.canTop,x+0.15+sg*0.11*Math.sin(0.5),ty+0.008,z-0.42+sg*0.11*Math.cos(0.5),0.5);}); /* chip bag, crimped foil ends */
    /* phone on its charger: white cable over the table edge, down the leg and along the rug to the brick lying by the beanbag */ B.box(0.075,0.009,0.155,MM.phone,x-0.12,ty+0.0045,z-0.24,0.35);
    var cab=new THREE.CatmullRomCurve3([new V3(x-0.12,ty+0.005,z-0.31),new V3(x-0.14,ty+0.004,z-0.45),new V3(x-0.16,ty+0.004,z-0.54),new V3(x-0.165,ty-0.02,z-l/2-0.012),new V3(x-0.17,0.2,z-l/2-0.02),new V3(x-0.17,0.025,z-l/2-0.07),new V3(x-0.05,0.022,z-0.85),new V3(x+0.12,0.022,z-0.95)]);
    B.put(new THREE.TubeGeometry(cab,40,0.0028,5,false),MM.cable,0,0,0); B.box(0.045,0.03,0.045,MM.cable,x+0.15,0.032,z-0.97,0.4);
    col(x,z,w+0.06,l+0.06,0);
    /* beanbag facing the TV (east): slumped body + a taller back lobe on the west side, a seat hollow, a throw pillow */ var bx0=GC.bx, bz0=GC.bz;
    blob(bx0+0.02,0.24,bz0,0.84,0.5,0.82,MM.bean,0); blob(bx0-0.2,0.46,bz0,0.48,0.62,0.74,MM.bean,0); blob(bx0+0.14,0.43,bz0+0.01,0.44,0.1,0.48,MM.bean,0);
    blob(bx0-0.06,0.56,bz0+0.24,0.32,0.14,0.27,MM.pillow,0.6);
    col(bx0,bz0,0.8,0.8,0);
    /* floor: a dark hoodie by the beanbag (no collider: flat) */ heap(2.15,-5.5,0.52,0.42,0.07,91,MM.bagK,0.6);
    /* black two-cube shelf beside the TV pole stand, cubes open to the room (west): white console standing on top (blue light bar) + a controller, game cases and a
       charging dock in the cubes, the HDMI/power cables down the back to the desk */ var sx=GC.sx, sz=GC.sz, sh=0.42, sd=0.36, sw=0.66;
    B.box(sd,0.02,sw,MM.blk,sx,sh-0.01,sz); B.box(sd,0.02,sw,MM.blk,sx,0.01,sz); [-1,0,1].forEach(function(k){B.box(sd,sh,0.02,MM.blk,sx,sh/2,sz+k*(sw/2-0.01));}); B.box(0.01,sh,sw,MM.blk,sx+sd/2-0.005,sh/2,sz);
    [MM.case1,MM.case2,MM.case3,MM.case1,MM.case2].forEach(function(m,i){B.box(0.135,0.17,0.014,m,sx-0.03,0.105,sz-sw/2+0.05+i*0.017);}); B.box(0.135,0.17,0.014,MM.case3,sx-0.03,0.1,sz-sw/2+0.16,0,0.35); B.box(0.09,0.05,0.15,MM.ps5,sx-0.02,0.045,sz+0.16);
    var cx2=sx+0.01, cz2=sz-0.14, cy0=sh; B.box(0.22,0.36,0.05,MM.blk,cx2,cy0+0.19,cz2); B.box(0.26,0.39,0.022,MM.ps5,cx2,cy0+0.205,cz2-0.036,0,-0.04,0); B.box(0.26,0.39,0.022,MM.ps5,cx2,cy0+0.205,cz2+0.036,0,0.04,0); B.box(0.004,0.3,0.004,MM.ledB,cx2-0.112,cy0+0.2,cz2);
    B.put(new THREE.CylinderGeometry(0.06,0.06,0.012,16),MM.blk,cx2,cy0+0.006,cz2); frod(null,[cx2+0.11,cy0+0.12,cz2],[sx+sd/2+0.02,0.25,cz2+0.05],0.004,MM.dark,5); frod(null,[sx+sd/2+0.02,0.25,cz2+0.05],[sx+sd/2+0.03,0.012,cz2+0.1],0.004,MM.dark,5); frod(null,[sx+sd/2+0.03,0.012,cz2+0.1],[4.72,0.012,-4.45],0.004,MM.dark,5);
    col(sx,sz,sd+0.04,sw+0.04,0);})();
  var statics=B.flush(g,'living'); pieces+=B.count;
  /* ---- 9. LIGHTS: the two lamps + the TV glow, all on the '46' interior plan ---- */
  function plight(color,i,dist,x,y,z){var P=new THREE.PointLight(color,i,dist,2); P.position.set(x,y,z); P.castShadow=false; P.name='int46:living:light'; g.add(P); INT_LIGHTS.push({light:P,plan:'46'}); P.visible=(ctx.inside()==='46'); L.lights.push(P); pieces++; return P;}
  plight(0xffd2a0,1.0,4.5,FL.x,1.3,FL.z); plight(0xffd2a0,0.4,3.2,FT.x-0.18,FT.h+0.5,FT.z-0.18); /* lamp lights: low enough that the white table top and the shade do not clip to white */ plight(0x9ec8ff,0.9,3.2,TVU.x-0.5,1.05,TVU.z);
  /* ---- 10. GLB MODELS (through the game's essentials-first queue when it exists) ---- */
  var queue=ev('typeof queueGLTF==="function"?queueGLTF:null',null), mkLoader=ev('typeof createModelLoader==="function"?createModelLoader:null',null);
  var loader=(!queue&&mkLoader)?mkLoader('int46 living'):null; var CACHE={}; var pendingModels=0; window.__INT46.livingModels={loaded:0,failed:0,pending:0};
  function prep(s){s.traverse(function(o){if(o.isMesh){o.castShadow=true; o.receiveShadow=true; var ms=Array.isArray(o.material)?o.material:[o.material]; ms.forEach(function(m){if(m&&m.envMapIntensity!==undefined)m.envMapIntensity=0.25;});}});}
  function model(file,cb){var e=CACHE[file]; if(e){if(e.scene)cb(e.scene); else e.w.push(cb); return;} e=CACHE[file]={scene:null,w:[cb]}; pendingModels++; window.__INT46.livingModels.pending=pendingModels;
    var url=BASE+'models/'+file+'.glb'; function done(gl){var s=gl.scene; prep(s); e.scene=s; pendingModels--; window.__INT46.livingModels.loaded++; window.__INT46.livingModels.pending=pendingModels; e.w.forEach(function(w){try{w(s);}catch(err){console.error('TORLINA INT46: living place failed '+file,err);}}); e.w=[];}
    if(queue){queue(url,'int46 living '+file,done);} else if(loader){loader.load(url,done,undefined,function(err){pendingModels--; window.__INT46.livingModels.failed++; console.error('TORLINA INT46: living model failed '+file,err);});}}
  function place(file,x,y,z,ry,scale,o){o=o||{}; models++; model(file,function(src){var m=src.clone(); if(o.mats)m.traverse(function(n){if(n.isMesh&&n.material){var mm=Array.isArray(n.material)?n.material:[n.material]; mm.forEach(function(q,i){var r=o.mats(q,n); if(r&&r!==q){if(Array.isArray(n.material))n.material[i]=r; else n.material=r;}});}});
    m.position.set(x,y,z); m.rotation.y=ry||0; var s=scale||1; if(Array.isArray(s))m.scale.set(s[0],s[1],s[2]); else m.scale.set(s,s,s); m.name='int46:living:'+file; g.add(m); if(o.after)o.after(m);});}
  var R=Math.PI/2;
  function frameFix(art){return function(q){var n=q.name||''; if(/glass/.test(n))return MM.frameGlass; if(art&&/artwork/.test(n)){var r=q.clone(); r.map=srgbTex(artCanvas(art)); r.map.flipY=false; r.color.setHex(0xffffff); r.emissive=new THREE.Color(0x000000); r.transparent=false; r.opacity=1; return r;} return null;};}
  /* seating + tables */
  place('coffee_table_round_01',-3.45,0,-4.35,0.3); col(-3.45,-4.35,1.2,1.2,0);
  place('mid_century_lounge_chair',-4.70,0,-1.78,R+0.12); col(-4.70,-1.78,1.2,1.0,0);            /* Brandi's chair, facing the TV wall */
  place('Ottoman_01',-3.5,0,-1.78,R+0.12); col(-3.5,-1.78,0.7,0.9,0);
  place('throw_pillows_01',-4.85,0.43,-4.95,R,1,{mats:function(q){return MM.pillowPink;}}); place('throw_pillows_01',-3.0,0.43,-5.9,0.08,1,{mats:function(q){return MM.pillowPink;}}); /* JOB 06: pillows = PINK */
  place('proc_mug',DK.x-0.2,DK.h,DK.z+0.3,0.5); place('gamepad',DK.x-0.1,DK.h,DK.z+0.02,1.2,0.8); /* desk clutter (the old cabinet TV + console came out: TV on the pole stand) */
  place('gamepad',-3.9,0.43,-5.8,2.8,0.8); place('gamepad',-3.3,0.491,-4.55,2.4,0.8); place('proc_remote',-3.55,0.491,-4.05,0.9); place('proc_remote',-3.2,0.491,-3.95,-0.3);
  place('proc_mug',-3.75,0.491,-4.3); place('proc_mug',-3.15,0.491,-4.7,1.2); place('proc_mug',FT.x+0.25,FT.h,FT.z+0.22,2.0);
  /* OWNER 12-09 gaming spot (8b): remotes + controllers on the low table, one on the beanbag seat, one on the console shelf */
  place('proc_remote',GC.tx-0.13,GC.th,GC.tz+0.17,0.4); place('proc_remote',GC.tx+0.17,GC.th,GC.tz-0.15,-0.9); place('gamepad',GC.tx-0.04,GC.th,GC.tz-0.06,1.7,0.8);
  place('gamepad',GC.bx+0.18,0.4,GC.bz-0.04,-1.2,0.8); place('gamepad',GC.sx-0.03,0.42,GC.sz+0.16,1.4,0.8);
  place('wicker_basket_02',-2.18,0,-6.12,0.3,1.0); col(-2.18,-6.12,0.4,0.4,0); /* basket at the slider's west jamb */
  /* wall art + clock (frames: pivot centre, face +z) */
  place('hanging_picture_frame_02',-3.55,1.62,-6.418,0,1,{mats:frameFix('sunset')});
  place('hanging_picture_frame_01',-5.418,1.68,-4.85,R,1,{mats:frameFix('leaf')});
  place('fancy_picture_frame_01',-5.418,1.62,-1.68,R,1,{mats:frameFix(null)});
  /* dining: cloth-covered table (scaled to 1.76 x 1.08, 0.75 tall) + 4 chairs, bowl of apples, vase */
  var DT={x:-0.9,z:0.95}; place('dining_table',DT.x,0,DT.z,0,[0.78,0.86,0.78]); col(DT.x,DT.z,1.76,1.08,0);
  [[-1.35,0.37,0,0],[-0.45,0.35,0,0.1],[-1.35,1.64,Math.PI,0],[-0.45,1.7,Math.PI,-0.35]].forEach(function(c){place('dining_chair_02',c[0],0,c[1],c[2]+c[3]); if(c[2]===0)col(c[0],c[1]+0.02,0.46,0.46,0); else col(c[0],c[1],0.46,0.5,0);}); /* FIX 12-09: north chairs tucked in 9 cm + slimmer colliders (z >= 0.14) so the 0.9 m walker gets between them and the thick wall (south face z -0.86) into the dining-west pocket / kitchen west opening */
  place('wooden_bowl_01',DT.x+0.1,0.754,DT.z+0.05); [[0.03,0.02],[-0.05,0.0],[0.0,-0.05]].forEach(function(a,i){place('food_apple_01',DT.x+0.1+a[0],0.754+0.03+(i===2?0.05:0),DT.z+0.05+a[1],i*1.3);});
  place('q_Vase2',DT.x-0.55,0.754,DT.z-0.15,0,0.8,{mats:function(q){return MM.ceramic;}});
  pieces+=models;
  if(typeof window.__INT46.cat46==='function'){try{window.__INT46.cat46(ctx);}catch(e){console.error('TORLINA INT46: house cat failed',e);}} /* OWNER 12-09: Josiah's black cat roams 46 */
  if(false&&typeof window.__INT46.mom46==='function'){try{window.__INT46.mom46(ctx);}catch(e){console.error('TORLINA INT46: Mom failed',e);}} /* OWNER 12-09: Mom (Brandi) reading + smoking in her armchair */
  window.__INT46.rooms.living={built:true,pieces:pieces,statics:statics.length,models:models};
  console.log('TORLINA INT46: living room — '+pieces+' pieces ('+statics.length+' merged meshes, '+models+' model placements)');
};
/* ================= THE HOUSE CAT (owner photo 19, 12-09): Josiah's short-haired solid BLACK cat with yellow-amber eyes, roaming 46.
   The game's own cat rig (assets/models/cat/alley-cat.glb, "Cat option B" by Polyfork, CC BY 4.0; clips Eat/Groom/Idle/Run/Sit/Walk) is loaded a second
   time through queueGLTF and its vertex colours are repainted: fur near-black, the two eye patches amber with dark round pupils. A waypoint graph
   (living room, slider, TV, kitchen + food/water bowls, the real stairs, the L2 hall, Josiah's room) is validated against the floor-indexed colliders on the
   first tick (spots nudged out of furniture, blocked legs detoured or dropped); the cat walks the legs, climbs/descends the stairs with its paws on the
   nosings (body pitched), rests at spots (sit / groom / idle / eat), waits when the player stands right in front of it, and never leaves its floor plane.
   Driven from intTick (wrapped once through ctx.ev); window.__INT46.cat = state + debug API (place / go / info). ================= */
window.__INT46.cat46=function(ctx){
  var L=window.__INT46.lib; if(!L)return; var THREE=L.THREE, g=L.g; function ev(s,d){try{return ctx.ev(s);}catch(e){return d;}}
  var RISE=2.44/13, RUN=0.37, L2=2.44, PI=Math.PI;
  var N=[{id:'slider',x:-1.2,z:-5.25,f:0,k:'Sit',face:PI}, {id:'rug',x:-2.0,z:-2.9,f:0,k:'Groom',face:0.8}, {id:'living',x:1.5,z:-2.6,f:0,k:'Idle',face:-2.2},
    {id:'tvspot',x:-0.3,z:-3.45,f:0,k:'Sit',face:PI/2}, {id:'dining',x:0.6,z:-0.2,f:0}, {id:'hall',x:0.7,z:2.3,f:0}, /* FIX 12-09: tvspot moved onto the new rug's west edge (the beanbag + low table took its old spot), still facing the TV */
    /* kitchen: two open doorways; the front-hall one (x -1.38, z 5.44..6.36 after JOB 06) and the west-end one (z 2.45, x -5.41..-4.43) */
    {id:'kitE',x:-0.6,z:5.90,f:0}, {id:'kitEin',x:-2.5,z:5.90,f:0}, {id:'dinW',x:-2.6,z:-0.4,f:0}, {id:'kitNW',x:-4.92,z:1.85,f:0}, {id:'kitNWin',x:-4.92,z:3.05,f:0},
    {id:'kitchen',x:-3.4,z:4.2,f:0,k:'Sit',face:-PI/2}, {id:'bowls',x:-3.35,z:3.12,f:0,k:'Eat',face:PI}, {id:'door',x:2.4,z:5.85,f:0}, {id:'foot',x:3.55,z:5.85,f:0},
    {id:'top',x:3.55,z:0.05,f:1}, {id:'land',x:0.6,z:-0.9,f:1,k:'Sit',face:1.9}, {id:'jout',x:-1.1,z:-1.8,f:1}, {id:'jdoor',x:-2.15,z:-1.85,f:1}, /* OWNER 12-09: the square landing (sits facing the stairs) -> Josiah's east-wall door */
    {id:'josiah',x:-3.3,z:-3.4,f:1,k:'Groom',face:2.6}, {id:'josiah2',x:-2.5,z:-4.6,f:1,k:'Sit',face:PI/2}];
  var EDGES=[['slider','rug'],['slider','tvspot'],['rug','living'],['tvspot','living'],['living','dining'],['dining','hall'],['hall','kitE'],['kitE','kitEin'],['kitEin','kitchen'],['dining','dinW'],['dinW','kitNW'],['kitNW','kitNWin'],['kitNWin','kitchen'],['kitchen','bowls'],
    ['hall','door'],['door','foot'],['foot','top'],['top','land'],['land','jout'],['jout','jdoor'],['jdoor','josiah'],['josiah','josiah2']];
  var IDX={}; N.forEach(function(n,i){IDX[n.id]=i; n.i=i;}); var ADJ=N.map(function(){return [];});
  function link(a,b){ADJ[a].push(b); ADJ[b].push(a);}
  var PADS=[[-4.7,-1.8,-5.45,-3.05,0.018],[-1.0,2.05,-5.45,-3.15,0.018],[-1.05,-0.15,-6.3,-5.7,0.018],[1.5,2.3,2.3,4.7,0.018],[0.98,2.785,5.0,6.425,0.014],[-5.425,-1.26,2.33,6.425,0.013],[-3.6,-3.1,2.61,2.91,0.02]]; /* rug, slider mat, hall runner, entry tile, bowl mat (OWNER 12-09: under the kitchen calendar) */
  function padH(x,z,f){if(f)return L2+0.006; var h=0.006; PADS.forEach(function(p){if(x>p[0]&&x<p[1]&&z>p[2]&&z<p[3])h=Math.max(h,p[4]);}); return h;}
  function surf(z){if(z>=5.235)return 0.006; if(z<=0.425)return L2+0.006; return Math.min(L2,(Math.floor((5.235-z)/RUN)+1)*RISE)+0.004;}
  function hit(x,z,f,r){if(x<-5.3||x>5.3||z<-6.3||z>6.3)return true; if(x>2.78&&x<4.37&&z>0.35&&z<5.32)return true; /* the stair mass (L1) / the stairwell hole (L2) */
    var C=ctx.colliders, X=400+x; for(var i=0;i<C.length;i++){var c=C[i]; if(c.floor!==undefined&&c.floor!==f)continue; if(c.x2<393||c.x1>407||c.z2<-7||c.z1>7)continue; if(X+r>c.x1&&X-r<c.x2&&z+r>c.z1&&z-r<c.z2)return true;} return false;}
  function segFree(a,b,f){var d=Math.hypot(b.x-a.x,b.z-a.z), n=Math.max(2,Math.ceil(d/0.12)); for(var i=0;i<=n;i++){var t=i/n; if(hit(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t,f,0.17))return false;} return true;}
  var C={ready:false,validated:false,grp:null,mixer:null,act:{},cur:null,state:'rest',t:6,x:-2.0,z:-2.9,f:0,y:0.006,ty:0.006,head:0.8,pitch:0,tp:0,node:IDX.rug,spot:N[IDX.rug],path:[],pi:0,wait:0,log:[],placed:false};
  window.__INT46.cat=C;
  function validate(){C.validated=true; var log=[];
    N.forEach(function(n){if(n.id==='foot'||n.id==='top')return; if(!hit(n.x,n.z,n.f,0.2))return; var best=null; for(var r=0.15;r<=1.21&&!best;r+=0.15)for(var a=0;a<16&&!best;a++){var x=n.x+Math.cos(a*PI/8)*r, z=n.z+Math.sin(a*PI/8)*r; if(!hit(x,z,n.f,0.2))best=[x,z];}
      if(best){log.push(n.id+' moved to '+best[0].toFixed(2)+','+best[1].toFixed(2)); n.x=best[0]; n.z=best[1];} else {n.dead=true; log.push(n.id+' dead');}});
    EDGES.forEach(function(e){var a=N[IDX[e[0]]], b=N[IDX[e[1]]]; if(a.dead||b.dead)return; if(e[0]==='foot'&&e[1]==='top'){link(a.i,b.i); return;} if(segFree(a,b,a.f)){link(a.i,b.i); return;}
      var mx=(a.x+b.x)/2, mz=(a.z+b.z)/2, dx=b.x-a.x, dz=b.z-a.z, dl=Math.hypot(dx,dz)||1, px=-dz/dl, pz=dx/dl, done=false;
      [0.35,-0.35,0.7,-0.7,1.05,-1.05,1.4,-1.4].forEach(function(k){if(done)return; var m={x:mx+px*k,z:mz+pz*k,f:a.f,id:e[0]+'~'+e[1]}; if(!hit(m.x,m.z,a.f,0.2)&&segFree(a,m,a.f)&&segFree(m,b,a.f)){m.i=N.length; N.push(m); IDX[m.id]=m.i; ADJ.push([]); link(a.i,m.i); link(m.i,b.i); done=true; log.push('detour '+m.id+' '+k);}});
      if(!done)log.push('blocked '+e[0]+'-'+e[1]);});
    C.log=log; if(C.state==='rest'&&!C.placed&&C.spot&&N[C.spot.i]){C.x=C.spot.x; C.z=C.spot.z;} console.log('TORLINA INT46: cat graph — '+(log.length?log.join('; '):'all spots and legs clear'));}
  function route(from,to){var prev={}; prev[from]=-1; var q=[from]; while(q.length){var u=q.shift(); if(u===to)break; ADJ[u].forEach(function(v){if(prev[v]===undefined){prev[v]=u; q.push(v);}});} if(prev[to]===undefined)return null; var p=[]; for(var v=to;v!==-1;v=prev[v])p.unshift(v); return p;}
  function play(name){var a=C.act[name]||C.act.Idle; if(!a||C.cur===name)return; if(C.cur&&C.act[C.cur])C.act[C.cur].fadeOut(0.3); a.reset(); a.enabled=true; a.fadeIn(0.3); a.play(); C.cur=name;}
  function rest(n,dur){C.state='rest'; C.node=n.i; C.spot=n; C.t=dur||(10+Math.random()*14); play(n.k||'Idle');}
  function wrap(a){while(a>PI)a-=2*PI; while(a<-PI)a+=2*PI; return a;}
  function turn(want,dt,rate){var d=wrap(want-C.head), s=rate*dt; C.head=wrap(C.head+Math.max(-s,Math.min(s,d))); return Math.abs(d);}
  function pick(){var cands=N.filter(function(n){return n.k&&!n.dead&&n.i!==C.node;}); for(var tries=0;tries<14;tries++){var n=cands[Math.floor(Math.random()*cands.length)]; if(!n)break; if(n.f!==C.f&&Math.random()<0.45)continue;
      var p=route(C.node,n.i); if(p&&p.length>1){C.path=p; C.pi=1; C.state='walk'; C.target=n; play('Walk'); return;}} C.t=6;}
  C.tick=function(dt){if(!C.ready||ctx.inside()!=='46')return; dt=Math.min(dt||0.016,0.1); if(!C.validated)validate(); C.mixer.update(dt); var P=ctx.P, pf=(P.y>1.5)?1:0;
    if(C.state==='rest'){C.t-=dt; if(C.spot&&C.spot.face!==undefined)turn(C.spot.face,dt,1.5); if(C.t<=0&&!C.hold)pick(); C.ty=padH(C.x,C.z,C.f); C.tp=0;}
    else if(C.state==='walk'){var nx=N[C.path[C.pi]], pv=N[C.path[C.pi-1]]; var st=(pv.id==='foot'&&nx.id==='top')||(pv.id==='top'&&nx.id==='foot');
      var tx=st?3.55:nx.x, tz=nx.z, dx=tx-C.x, dz=tz-C.z, d=Math.hypot(dx,dz); var rx=P.x-400-C.x, rz=P.z-C.z;
      var block=(pf===C.f||st)&&Math.hypot(rx,rz)<0.6&&(rx*Math.sin(C.head)+rz*Math.cos(C.head))>0; /* the player right in front: wait (up to 5 s) */
      if(block&&C.wait<5){C.wait+=dt; play('Idle');}
      else {if(C.cur!=='Walk')play('Walk'); if(!block)C.wait=0; var err=turn(Math.atan2(dx,dz),dt,4.0); var sp=err>1.0?0.15:(st?0.42:0.6); var step=Math.min(d,sp*dt);
        var ox=C.x, oz=C.z; C.x+=Math.sin(C.head)*step; C.z+=Math.cos(C.head)*step;
        if(!st&&hit(C.x,C.z,C.f,0.12)){C.x=ox+dx/(d||1)*step; C.z=oz+dz/(d||1)*step;} /* turning wide into furniture: slide straight along the validated leg instead */
        if(d<0.1){C.x=tx; C.z=tz; C.f=nx.f; C.pi++; if(C.pi>=C.path.length)rest(nx);}}
      if(st){var cz=Math.cos(C.head)*0.17, yf=surf(C.z+cz), yh=surf(C.z-cz); C.ty=(yf+yh)/2; C.tp=Math.atan2(yf-yh,0.34); C.f=(C.z<0.6)?1:(C.z>5.0?0:C.f);} else {C.ty=padH(C.x,C.z,C.f); C.tp=0;}}
    var k=Math.min(1,dt*14); C.y+=(C.ty-C.y)*k; C.pitch+=(C.tp-C.pitch)*k; C.grp.position.set(C.x,C.y,C.z); C.grp.rotation.set(-C.pitch,C.head,0,'YXZ');};
  /* debug / shot API */
  C.place=function(id,kind,face,dur){var n=N[IDX[id]]; if(!n)return 'no spot '+id; C.placed=true; C.x=n.x; C.z=n.z; C.f=n.f; C.node=n.i; C.y=C.ty=padH(n.x,n.z,n.f); C.head=(face!==undefined)?face:(n.face||0); C.pitch=C.tp=0;
    C.state='rest'; C.spot={i:n.i,id:n.id,x:n.x,z:n.z,face:C.head,k:kind||n.k||'Sit'}; C.t=dur||120; C.cur=null; play(C.spot.k); if(C.grp){C.grp.position.set(C.x,C.y,C.z); C.grp.rotation.set(0,C.head,0,'YXZ');} return [+C.x.toFixed(2),+C.z.toFixed(2),C.f];};
  C.at=function(x,z,f,kind,face,dur){C.placed=true; C.x=x; C.z=z; C.f=f||0; C.y=C.ty=padH(x,z,C.f); C.head=face||0; C.pitch=C.tp=0; C.state='rest'; C.spot={id:'at',x:x,z:z,face:C.head,k:kind||'Sit'}; C.t=dur||120; C.cur=null; play(C.spot.k);
    var best=0, bd=1e9; N.forEach(function(n){if(n.f!==C.f||n.dead)return; var dd=Math.hypot(n.x-x,n.z-z); if(dd<bd){bd=dd; best=n.i;}}); C.node=best; if(C.grp){C.grp.position.set(C.x,C.y,C.z); C.grp.rotation.set(0,C.head,0,'YXZ');} return [x,z,C.f];};
  C.go=function(id){if(!C.validated)validate(); var p=route(C.node,IDX[id]); if(!p)return null; C.path=p; C.pi=1; C.state='walk'; C.target=N[IDX[id]]; C.cur=null; play('Walk'); return p.map(function(i){return N[i].id;});};
  C.info=function(){return {ready:C.ready,state:C.state,x:+C.x.toFixed(2),z:+C.z.toFixed(2),f:C.f,y:+C.y.toFixed(3),head:+C.head.toFixed(2),clip:C.cur,log:C.log,hooked:C.hooked,eyes:C.eyeVerts,err:C.err||null,clips:Object.keys(C.act)};};
  /* food + water bowls on a blue mat in the kitchen, against the north wall under the calendar (OWNER 12-09: out of the walk-in path of the front-hall opening) */
  (function(){var Bt=L.makeBatcher(); var steel=new THREE.MeshStandardMaterial({color:0xc9cbcd,roughness:0.25,metalness:0.9,side:THREE.DoubleSide,name:'cat_bowl'}); var kib=new THREE.MeshStandardMaterial({color:0x7a4a26,roughness:0.85,name:'cat_kibble'});
    var water=new THREE.MeshStandardMaterial({color:0x9fc3d6,roughness:0.05,metalness:0,transparent:true,opacity:0.7,name:'cat_water'}); var mat=new THREE.MeshStandardMaterial({color:0x3b6fb0,roughness:0.8,name:'cat_mat'}); [steel,kib,water,mat].forEach(function(m){m.envMapIntensity=m===steel?0.6:0.2;});
    Bt.box(0.5,0.006,0.3,mat,-3.35,0.016,2.76); [[-3.47,kib],[-3.23,water]].forEach(function(b){Bt.put(new THREE.CylinderGeometry(0.08,0.06,0.05,20,1,true),steel,b[0],0.044,2.76); Bt.put(new THREE.CylinderGeometry(0.06,0.06,0.004,20),steel,b[0],0.021,2.76); Bt.put(new THREE.CylinderGeometry(0.072,0.072,0.012,20),b[1],b[0],0.051,2.76);}); /* on the kitchen tile (top 0.013) */
    Bt.flush(g,'cat');})();
  function onLoad(gltf){try{var w=gltf.scene; var bb=new THREE.Box3().setFromObject(w), sz=new THREE.Vector3(); bb.getSize(sz); var len=Math.max(sz.x,sz.z); var cs=(len>0.62||len<0.36)?0.48/len:1; if(cs!==1)w.scale.setScalar(cs);
      var cen=new THREE.Vector3(); bb.getCenter(cen); w.position.set(-cen.x*cs,-bb.min.y*cs,-cen.z*cs); var eyes=0;
      w.traverse(function(o){if(!o.isMesh)return; o.castShadow=true; o.receiveShadow=true; o.frustumCulled=false; var geo=o.geometry, ca=geo.attributes.color, pa=geo.attributes.position;
        if(ca&&pa){for(var i=0;i<ca.count;i++){var r=ca.getX(i), gg=ca.getY(i), b=ca.getZ(i), x=pa.getX(i), y=pa.getY(i), z=pa.getZ(i);
            if(r+gg+b<0.03&&y>0.26&&z>0.19&&Math.abs(x)>0.008){var ex=(x>0?1:-1)*0.0209, dd=Math.hypot(x-ex,y-0.2765); if(dd<0.0036&&z>0.206)ca.setXYZ(i,0.004,0.003,0.002); else {ca.setXYZ(i,0.80,0.47,0.035); eyes++;}} /* amber iris, dark round pupil */
            else {var l=(r+gg+b)/3, v=0.011+0.016*Math.min(1,l); ca.setXYZ(i,v,v*0.96,v*1.05);}} ca.needsUpdate=true;} /* solid black fur, the old tabby pattern kept only as a faint sheen */
        var ms=Array.isArray(o.material)?o.material:[o.material]; var nm=ms.map(function(m){var q=m.clone(); q.vertexColors=!!ca; q.color=new THREE.Color(ca?0xffffff:0x161616); q.roughness=0.55; q.metalness=0; q.envMapIntensity=0.35; q.name='int46_cat_black'; return q;}); o.material=Array.isArray(o.material)?nm:nm[0];});
      C.grp=new THREE.Group(); C.grp.name='int46:cat'; C.grp.add(w); g.add(C.grp); C.mixer=new THREE.AnimationMixer(w); (gltf.animations||[]).forEach(function(cl){C.act[cl.name]=C.mixer.clipAction(cl);}); if(C.act.Walk)C.act.Walk.timeScale=0.8;
      C.eyeVerts=eyes; C.ready=true; var k0=C.spot&&C.spot.k; C.cur=null; if(C.state==='walk')play('Walk'); else play(k0||'Groom'); C.grp.position.set(C.x,C.y,C.z); C.grp.rotation.set(0,C.head,0,'YXZ');
      console.log('TORLINA INT46: house cat ready — black, amber eyes ('+eyes+' eye verts), clips '+Object.keys(C.act).join(','));}catch(e){C.err=String(e); console.error('TORLINA INT46: cat setup failed',e);}}
  var url='assets/models/cat/alley-cat.glb', queue=ev('typeof queueGLTF==="function"?queueGLTF:null',null);
  if(queue)queue(url,'46 house cat (Polyfork CC BY 4.0, repainted black)',onLoad); else {var mk=ev('typeof createModelLoader==="function"?createModelLoader:null',null); if(mk)mk('int46 cat').load(url,onLoad,undefined,function(e){C.err=String(e); console.error('TORLINA INT46: cat load failed',e);});}
  /* per-frame hook: the slider blinds + the cat, chained after the game's intTick */
  window.__INT46.lvTick=function(dt){try{if(window.__INT46.blinds46)window.__INT46.blinds46.update();}catch(e){} try{C.tick(dt);}catch(e){if(!C.err){C.err=String(e); console.error('TORLINA INT46: cat tick',e);}} if(window.__INT46.momTick)window.__INT46.momTick(dt);}; /* + Mom (mom46; momTick catches its own errors) */
  C.hooked=ev('(function(){if(typeof intTick!=="function")return false; if(intTick.__int46lv)return true; var o=intTick; intTick=function(dt,t){o(dt,t); if(window.__INT46&&window.__INT46.lvTick)window.__INT46.lvTick(dt);}; intTick.__int46lv=true; return true;})()',false);
  window.__INT46.rooms.cat={built:true,hooked:C.hooked};
};
/* ================= MOM (BRANDI) IN HER ARMCHAIR (OWNER 12-09: "Mom (Brandi) sits in the living-room armchair reading a book and smoking, talks to Josiah when he
   approaches"). Cast body assets/models/people/mix/brandi.glb (the Ch41 stem: short natural hair, yellow print cardigan, dark slacks; no other NPC wears it) on the
   SHARED cast clips (mix/clips via the game's NPC_CLIP_SRC / loadNpcClip: Sitting_Idle = reading, Sitting_Talking / _2 when she speaks; Sitting_Drinking is NOT
   used: its hips track stands her up), seated in the mid-century lounge chair (local -4.70,-1.78, facing the TV wall), hips pinned on the seat (weight-blended per-clip
   offsets, soles kept above the carpet). The drag every 14-28 s is procedural: two-bone IK on the smoking arm brings the filter to her lips. Props: a lit cigarette (filter, paper,
   ash, glowing ember) on her smoking hand's bone; an open paperback in the other hand, turned every frame so its pages face her eyes; one pooled Points draw for
   the smoke (a thin wisp off the ember + an exhale out of her mouth after each drag; preallocated buffers, nothing allocated per frame). The ember flares while the
   cigarette is at her lips. Her head (spine.003 + head, after the mixer) tips down to the pages and comes up to Jo when he is within ~5 m in front of her on level 1.
   Barks (8 lines, her voice as Jo's mom): AudioDept.bark (subtitle + female voice) with a subLine fallback; E = "Talk to Mom" (index.html interactKey /
   promptOverride call momNear / momTalk). Home evenings, nights and weekends; Mon-Fri 09:00-16:00 she is at work, but she is ALWAYS home the first time Jo comes in,
   and she only comes or goes while Jo is outside or upstairs (never pops in view). window.__INT46.mom = her group while she is home (the sound department's
   lighter / smoke / cough hook reads it); window.__INT46.momState = state + debug API. The chair's own collider keeps the walker off her: no new collider. ===== */
window.__INT46.mom46=function(ctx){
  var L=window.__INT46.lib; if(!L)return; var THREE=L.THREE, g=L.g, PI=Math.PI;
  function ev(s,d){try{var r=ctx.ev(s); return (r===undefined||r===null)?d:r;}catch(e){return d;}}
  var ROOT=(window.__INT46_BASE||'assets/int46/').replace(/int46\/?$/,''), MIX=ROOT+'models/people/mix/';
  var CH={x:-4.70,z:-1.78,ry:PI/2+0.12}, SEAT={y:0.40,z:0.03}; /* chair (house-local; chair +z = her facing) + the seat point in chair space (hips land 9 cm above it) */
  var FILES={sit:'Sitting_Idle',sittalk:'Sitting_Talking',sittalk2:'Sitting_Talking_2'};
  var M={cfg:{base:'sit',talk:['sittalk','sittalk2'],cig:'R',book:'L'},ready:false,present:false,seen:false,inside:false,posed:false,err:null,cur:null,curK:null,acts:{},actK:[],cl:{},req:{},offs:{},lifts:{},fadeT:0,
    drag:{ph:0,t:0,w:0},dragT:6,drags:0,t:0,talkT:0,talkK:'sittalk',barkT:0,barks:0,hist:[],nearT:0,greeted:false,closeSaid:false,entered:false,inT:0,lookW:0,forced:null,dlg:false,exhaleAt:-1,glow:0,lipD:1,talkIdx:0,lastLine:null};
  window.__INT46.momState=M; window.__INT46.mom=null;
  var V1=new THREE.Vector3(),V2=new THREE.Vector3(),V3=new THREE.Vector3(),V4=new THREE.Vector3(),Q1=new THREE.Quaternion(),Q2=new THREE.Quaternion(),Q3=new THREE.Quaternion(),Q4=new THREE.Quaternion(),QI=new THREE.Quaternion(),VT=new THREE.Vector3(),IA=new THREE.Vector3(),IE=new THREE.Vector3(),IW=new THREE.Vector3(),IT=new THREE.Vector3(),ID=new THREE.Vector3(),IP=new THREE.Vector3(),IE2=new THREE.Vector3(),IF=new THREE.Vector3(),M4=new THREE.Matrix4(),UP=new THREE.Vector3(0,1,0);
  var LT=new THREE.Vector3(CH.x+0.5,0.9,CH.z); M.pole=new THREE.Vector3(0,-1,0); /* smoothed look target (house-local) */
  var QGi=new THREE.Quaternion(); g.updateWorldMatrix(true,false); g.getWorldQuaternion(QGi); QGi.invert();
  var B={}, BK={}, SM={}, CG=null, EMB=null, BOOK=null;
  /* ---- loaders: the game's essentials-first queue for the body; clips come from the game's shared cast cache (loadNpcClip), else a bare loader (preview) ---- */
  var queue=ev('typeof queueGLTF==="function"?queueGLTF:null',null), mkL=ev('typeof createModelLoader==="function"?createModelLoader:null',null), bare=null;
  function bareLoader(){ if(bare)return bare; try{ if(mkL)bare=mkL('46 Mom'); }catch(e){} if(!bare&&THREE.GLTFLoader){ bare=new THREE.GLTFLoader(); if(THREE.DRACOLoader){ var dl=new THREE.DRACOLoader(); dl.setDecoderPath(ROOT+'draco/gltf/'); bare.setDRACOLoader(dl); } } return bare; }
  var SRC=ev('typeof NPC_CLIP_SRC!=="undefined"?NPC_CLIP_SRC:null',null), REST=ev('typeof NPC_CLIP_REST!=="undefined"?NPC_CLIP_REST:null',null), LOADC=ev('typeof loadNpcClip==="function"?loadNpcClip:null',null);
  function clip(k){ var c=M.cl[k]; if(c)return c.clip?c:null;
    if(SRC&&SRC[k]){ c=M.cl[k]={clip:SRC[k],rest:(REST&&REST[k])||1}; return c; }
    if(SRC&&LOADC){ if(!M.req[k]){ M.req[k]=1; try{LOADC(k,false);}catch(e){} } return null; } /* lazy, shared with every NPC; idle holds meanwhile */
    M.cl[k]={}; var ld=bareLoader(); if(!ld||!FILES[k])return null;
    ld.load(MIX+'clips/'+FILES[k]+'.glb',function(gl){ var h=null; gl.scene.traverse(function(o){ if(!h&&o.name==='DEF-hips')h=o; }); if(gl.animations&&gl.animations[0])M.cl[k]={clip:gl.animations[0],rest:(h&&h.position.y>0.3)?h.position.y:1}; },undefined,function(e){ M.err='clip '+k+': '+(e&&e.message||e); });
    return null; }
  /* npcRetarget (cast rule): keep .quaternion tracks, scale the absolute DEF-hips.position track by her leg ratio, drop every other position/scale track */
  function retarget(c){ var s=M.restY/(c.rest||1), tr=[], h0=null;
    c.clip.tracks.forEach(function(t){ if(/\.quaternion$/.test(t.name)){ tr.push(t.clone()); return; } if(t.name==='DEF-hips.position'){ var v=t.values, nv=new Float32Array(v.length); for(var i=0;i<v.length;i++)nv[i]=v[i]*s; var nt=t.clone(); nt.values=nv; tr.push(nt); h0=[nv[0],nv[1],nv[2]]; } });
    var out=new THREE.AnimationClip(c.clip.name||'mom',c.clip.duration,tr); out.userData={h0:h0||[0,0.56*s,0]}; return out; }
  function play(k){ if(M.curK===k)return; var c=clip(k); if(!c){ if(M.cur)return; k=M.cfg.base; c=clip(k); if(!c||M.curK===k)return; }
    var a=M.acts[k]; if(!a){ var rc=retarget(c); a=M.acts[k]=M.mixer.clipAction(rc); M.actK.push(k); var h0=rc.userData.h0; M.offs[k]=new THREE.Vector3(-h0[0],SEAT.y+0.09-h0[1],SEAT.z-h0[2]); }
    a.reset(); a.setLoop(THREE.LoopRepeat,Infinity); a.enabled=true; a.setEffectiveWeight(1); a.setEffectiveTimeScale(1);
    if(M.cur){ a.fadeIn(0.5); M.cur.fadeOut(0.5); M.fadeT=0.6; } else M.root.position.copy(M.offs[k]);
    a.play(); M.cur=a; M.curK=k; }
  /* ---- materials: the cast's matte + face-fill pass when the game has it (preview: a local copy) ---- */
  function matte(root){ root.traverse(function(o){ if(!o.isMesh||!o.material)return; (Array.isArray(o.material)?o.material:[o.material]).forEach(function(m){ var hair=/hair/i.test(m.name||''); m.metalness=0; m.metalnessMap=null; m.roughnessMap=null; m.roughness=hair?0.7:0.96; if(m.envMapIntensity!==undefined)m.envMapIntensity=hair?0.2:0.08; if(m.map&&m.emissive){ m.emissiveMap=m.map; m.emissive.setHex(0xffffff); m.emissiveIntensity=hair?0.22:0.45; } m.needsUpdate=true; }); }); }
  function bone(root,nm){ return root.getObjectByName(nm)||root.getObjectByName(nm.replace(/\./g,''))||null; }
  /* ---- props ---- */
  function canvasTex(w,h,fn){ var cv=document.createElement('canvas'); cv.width=w; cv.height=h; fn(cv.getContext('2d'),w,h); var t=new THREE.CanvasTexture(cv); if(THREE.SRGBColorSpace!==undefined)t.colorSpace=THREE.SRGBColorSpace; return t; }
  function props(){
    /* hand frames in the BIND pose: bone +Y runs to the fingertips, the palm faces world -Y; thumb side from the cross product (mirrored for the left hand) */
    function frame(h,right){ h.getWorldQuaternion(Q1); Q1.invert(); h.getWorldScale(V1); var palm=new THREE.Vector3(0,-1,0).applyQuaternion(Q1).normalize(), fing=new THREE.Vector3(0,1,0), side=new THREE.Vector3().crossVectors(fing,palm).normalize(); if(!right)side.negate(); return {k:1/Math.max(1e-6,V1.x),palm:palm,fing:fing,thumb:side}; }
    var hc=B['DEF-hand.'+M.cfg.cig], hb=B['DEF-hand.'+M.cfg.book]; if(!hc||!hb)throw new Error('hand bones missing');
    var fc=frame(hc,M.cfg.cig==='R'); CG=new THREE.Group(); CG.name='int46:mom:cig'; CG.scale.setScalar(fc.k); hc.add(CG);
    var paper=new THREE.MeshStandardMaterial({color:0xf3efe6,roughness:0.85,name:'mom_cig'}), filt=new THREE.MeshStandardMaterial({color:0xc98d52,roughness:0.8,name:'mom_filter'}), ashM=new THREE.MeshStandardMaterial({color:0x8d8984,roughness:1,name:'mom_ash'});
    var c1=new THREE.Mesh(new THREE.CylinderGeometry(0.0042,0.0042,0.062,8),paper); c1.position.y=0.005; CG.add(c1);
    var c2=new THREE.Mesh(new THREE.CylinderGeometry(0.0043,0.0043,0.022,8),filt); c2.position.y=-0.037; CG.add(c2);
    var c3=new THREE.Mesh(new THREE.CylinderGeometry(0.0041,0.0042,0.007,8),ashM); c3.position.y=0.0395; CG.add(c3);
    EMB=new THREE.Mesh(new THREE.SphereGeometry(0.0046,8,6),new THREE.MeshBasicMaterial({color:0xff5a1a,name:'mom_ember'})); EMB.position.y=0.044; CG.add(EMB);
    /* held between index and middle finger at the middle knuckles: the axis runs out through the back of the hand (lit end out, filter on the palm side) */
    var ax=fc.palm.clone().negate().multiplyScalar(0.8).add(fc.fing.clone().multiplyScalar(0.35)).add(fc.thumb.clone().multiplyScalar(0.2)).normalize();
    CG.position.copy(fc.fing).multiplyScalar(0.075*fc.k).add(fc.thumb.clone().multiplyScalar(0.012*fc.k)).add(ax.clone().multiplyScalar(0.012*fc.k)); CG.quaternion.setFromUnitVectors(UP,ax);
    /* the paperback: two page blocks hinged at the spine, opened ~150 degrees toward her; cover outside. Lives in the house group, placed from the hand each frame */
    var fb=frame(hb,M.cfg.book==='R'); BK.palm=fb.palm; BK.fing=fb.fing; BK.thumb=fb.thumb;
    var cover=canvasTex(128,192,function(c,w,h){ var gr=c.createLinearGradient(0,0,0,h); gr.addColorStop(0,'#5b1630'); gr.addColorStop(1,'#2a0b18'); c.fillStyle=gr; c.fillRect(0,0,w,h); c.fillStyle='#e7c46a'; c.fillRect(12,26,w-24,4); c.fillRect(12,64,w-24,2); c.font='bold 17px Georgia,serif'; c.textAlign='center'; c.fillText('MIDNIGHT',w/2,52); c.font='italic 13px Georgia,serif'; c.fillText('a novel',w/2,84); c.fillStyle='rgba(255,220,200,0.55)'; c.beginPath(); c.ellipse(w/2,140,26,32,0,0,7); c.fill(); });
    var pages=canvasTex(64,96,function(c,w,h){ c.fillStyle='#efe6d2'; c.fillRect(0,0,w,h); c.fillStyle='rgba(60,50,40,0.55)'; for(var y=8;y<h-6;y+=4)c.fillRect(6,y,w-12-((y*7)%9),1.2); });
    var mCov=new THREE.MeshStandardMaterial({map:cover,roughness:0.6,name:'mom_book_cover'}), mPg=new THREE.MeshStandardMaterial({map:pages,roughness:0.9,name:'mom_book_pages'}), mEdge=new THREE.MeshStandardMaterial({color:0xe9e0cc,roughness:0.95,name:'mom_book_edge'});
    BOOK=new THREE.Group(); BOOK.name='int46:mom:book';
    [-1,1].forEach(function(s){ var half=new THREE.Group(); half.rotation.y=-s*0.27; BOOK.add(half);
      var cv=new THREE.Mesh(new THREE.BoxGeometry(0.108,0.176,0.0024),[mCov,mCov,mCov,mCov,mEdge,mCov]); cv.position.set(s*0.054,0,-0.0068); half.add(cv);
      var pg=new THREE.Mesh(new THREE.BoxGeometry(0.102,0.168,0.011),[mEdge,mEdge,mEdge,mEdge,mPg,mEdge]); pg.position.set(s*0.052,0,0); half.add(pg); });
    BOOK.traverse(function(o){ if(o.isMesh){ o.castShadow=true; o.receiveShadow=true; } }); BOOK.visible=false; g.add(BOOK);
    /* smoke: one Points draw, 64 pooled puffs (soft round sprites, per-puff alpha + size) */
    var N=64; SM.N=N; SM.pos=new Float32Array(N*3); SM.a=new Float32Array(N); SM.s=new Float32Array(N); SM.v=new Float32Array(N*3); SM.age=new Float32Array(N); SM.life=new Float32Array(N); SM.s0=new Float32Array(N); SM.gr=new Float32Array(N); SM.ph=new Float32Array(N); SM.am=new Float32Array(N); SM.i=0; SM.acc=0; SM.live=0;
    for(var i=0;i<N;i++){ SM.age[i]=SM.life[i]=1; SM.ph[i]=i*1.7; }
    var sg=new THREE.BufferGeometry(); SM.pa=new THREE.BufferAttribute(SM.pos,3); SM.aa=new THREE.BufferAttribute(SM.a,1); SM.sa=new THREE.BufferAttribute(SM.s,1); [SM.pa,SM.aa,SM.sa].forEach(function(b){ if(b.setUsage)b.setUsage(THREE.DynamicDrawUsage); });
    sg.setAttribute('position',SM.pa); sg.setAttribute('aA',SM.aa); sg.setAttribute('aS',SM.sa);
    SM.mat=new THREE.ShaderMaterial({uniforms:{uK:{value:700},uC:{value:new THREE.Color(0xc8ccd2)}},transparent:true,depthWrite:false,
      vertexShader:'attribute float aA; attribute float aS; uniform float uK; varying float vA; void main(){ vA=aA; vec4 mv=modelViewMatrix*vec4(position,1.0); gl_PointSize=(aA>0.0)?max(1.0,aS*uK/max(0.05,-mv.z)):0.0; gl_Position=projectionMatrix*mv; }',
      fragmentShader:'uniform vec3 uC; varying float vA; void main(){ vec2 c=gl_PointCoord-0.5; float d=1.0-dot(c,c)*4.0; float a=vA*d*d; if(a<0.003)discard; gl_FragColor=vec4(uC,a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'});
    SM.pts=new THREE.Points(sg,SM.mat); SM.pts.name='int46:mom:smoke'; SM.pts.frustumCulled=false; SM.pts.renderOrder=4; SM.pts.visible=false; g.add(SM.pts);
  }
  function puff(x,y,z,vx,vy,vz,life,s0,gr,am){ var i=SM.i; SM.i=(i+1)%SM.N; SM.pos[i*3]=x; SM.pos[i*3+1]=y; SM.pos[i*3+2]=z; SM.v[i*3]=vx; SM.v[i*3+1]=vy; SM.v[i*3+2]=vz; SM.age[i]=0; SM.life[i]=life; SM.s0[i]=s0; SM.gr[i]=gr; SM.am[i]=am; }
  function smokeClear(){ if(!SM.N)return; for(var i=0;i<SM.N;i++){ SM.age[i]=SM.life[i]; SM.a[i]=0; } SM.aa.needsUpdate=true; SM.live=0; M.exLeft=0; M.exhaleAt=-1; if(SM.pts)SM.pts.visible=false; }
  function smokeTick(dt){
    EMB.getWorldPosition(V1); g.worldToLocal(V1);
    var lip=M.drag.ph===2; SM.acc+=dt; var every=lip?0.35:0.08;
    while(SM.acc>every){ SM.acc-=every; puff(V1.x,V1.y+0.004,V1.z,(Math.random()-0.5)*0.02,0.1+Math.random()*0.06,(Math.random()-0.5)*0.02,2.8+Math.random()*1.2,0.016,0.065+Math.random()*0.03,0.46); }
    if(M.exhaleAt>0&&M.t>=M.exhaleAt){ M.exhaleAt=-1; M.exLeft=16; M.exAcc=0; }
    if(M.exLeft>0){ M.exAcc+=dt; var H=B['DEF-head']; H.localToWorld(V2.copy(M.mouthL)); g.worldToLocal(V2); H.getWorldQuaternion(Q1); V3.copy(M.headF).applyQuaternion(Q1).applyQuaternion(QGi); var fx=V3.x*0.84+V3.z*0.54, fz=V3.z*0.84-V3.x*0.54; /* turned ~33 deg to her left, away from whoever she is talking to */
      while(M.exAcc>0.045&&M.exLeft>0){ M.exAcc-=0.045; M.exLeft--; var sp=0.28+Math.random()*0.18; puff(V2.x,V2.y-0.01,V2.z,fx*sp+(Math.random()-0.5)*0.1,0.06+Math.random()*0.07,fz*sp+(Math.random()-0.5)*0.1,1.5+Math.random()*0.9,0.045,0.18+Math.random()*0.08,0.2); } } /* the exhale: a short stream out of her mouth (~0.7 s), not one burst */
    var live=0; for(var i=0;i<SM.N;i++){ var a=SM.age[i], l=SM.life[i]; if(a>=l){ SM.a[i]=0; continue; } a+=dt; SM.age[i]=a; var u=a/l; if(u>=1){ SM.a[i]=0; continue; } live++;
      var j=i*3, drag=Math.max(0,1-dt*0.9); SM.v[j]*=drag; SM.v[j+2]*=drag; SM.v[j+1]=SM.v[j+1]*Math.max(0,1-dt*0.25)+dt*0.03;
      SM.pos[j]+=SM.v[j]*dt+Math.sin(a*2.1+SM.ph[i])*0.012*dt; SM.pos[j+1]+=SM.v[j+1]*dt; SM.pos[j+2]+=SM.v[j+2]*dt+Math.cos(a*1.7+SM.ph[i])*0.012*dt;
      SM.s[i]=SM.s0[i]+SM.gr[i]*a; SM.a[i]=SM.am[i]*Math.min(1,u*6)*(1-u)*(1-u); }
    SM.live=live; SM.pts.visible=live>0; SM.pa.needsUpdate=true; SM.aa.needsUpdate=true; SM.sa.needsUpdate=true;
    var R2=M.R; if(R2&&ctx.camera){ var fov=(ctx.camera.fov||60)*PI/180; SM.mat.uniforms.uK.value=R2.domElement.height/(2*Math.tan(fov/2)); }
  }
  /* ---- head: down to the pages, up to Jo (world-space delta on spine.003 then the head, clamped) ---- */
  function turnBone(b,target,w,maxA){ var H=B['DEF-head']; H.getWorldQuaternion(Q1); V2.copy(M.headF).applyQuaternion(Q1); H.getWorldPosition(V1); V3.copy(target).sub(V1).normalize();
    Q2.setFromUnitVectors(V2,V3); var ang=2*Math.acos(Math.min(1,Math.abs(Q2.w))), f=w; if(ang*f>maxA)f=maxA/Math.max(1e-4,ang); if(f<=0.001)return;
    Q3.copy(QI).slerp(Q2,f); b.parent.getWorldQuaternion(Q1); Q4.copy(Q1).invert().multiply(Q3).multiply(Q1); b.quaternion.premultiply(Q4); b.updateMatrixWorld(true); } /* world-space delta R on bone b: local' = inv(Pw) R Pw local */
  function lookTick(dt){
    var P=ctx.P, jx=P.x-400-CH.x, jz=P.z-CH.z, d=Math.hypot(jx,jz), fx=Math.sin(CH.ry), fz=Math.cos(CH.ry), front=(jx*fx+jz*fz)/(d||1);
    var seeJo=(P.y<1.2&&d<5.2&&front>-0.3)||M.dlg, wT;
    if(seeJo){ V4.set(P.x-400,P.y+1.58,P.z); wT=1; } else if(M.drag.ph){ V4.set(CH.x+fx*1.6,1.05,CH.z+fz*1.6); wT=0.6; } else { if(BOOK.visible)V4.copy(BOOK.position); else V4.set(CH.x+fx*0.45,0.75,CH.z+fz*0.45); wT=0.75; } /* Jo / straight ahead while she drags / the pages */
    M.see=seeJo; M.lookW+=(wT-M.lookW)*Math.min(1,dt*3); LT.lerp(V4,Math.min(1,dt*(seeJo?3.5:2)));
    g.localToWorld(VT.copy(LT)); turnBone(B['DEF-spine.003'],VT,M.lookW*0.35,0.35); turnBone(B['DEF-head'],VT,M.lookW,0.95); }
  /* ---- the drag: analytic two-bone IK swings the smoking arm (upper arm, then forearm; world-space deltas after the mixer) so the filter meets her lips ---- */
  function swing(b,from,to){ Q2.setFromUnitVectors(from.normalize(),to.normalize()); b.parent.getWorldQuaternion(Q1); Q4.copy(Q1).invert().multiply(Q2).multiply(Q1); b.quaternion.premultiply(Q4); b.updateMatrixWorld(true); }
  function solve(ua,fa,hd,T){ ua.getWorldPosition(IA); fa.getWorldPosition(IE); hd.getWorldPosition(IW);
    var a=IA.distanceTo(IE), b=IE.distanceTo(IW); ID.copy(T).sub(IA); var d=ID.length(); if(d<1e-4)return; ID.multiplyScalar(1/d); d=Math.max(Math.abs(a-b)+0.002,Math.min(a+b-0.002,d));
    IP.copy(M.pole); IP.addScaledVector(ID,-IP.dot(ID)); if(IP.lengthSq()<1e-8)IP.set(0,-1,0); IP.normalize(); /* pole: elbow down and a little out, tucked to her side */
    var x=(a*a+d*d-b*b)/(2*d), h=Math.sqrt(Math.max(0,a*a-x*x)); IE2.copy(IA).addScaledVector(ID,x).addScaledVector(IP,h);
    V1.copy(IE).sub(IA); V2.copy(IE2).sub(IA); swing(ua,V1,V2); hd.getWorldPosition(IW); V1.copy(IW).sub(IE2); V2.copy(T).sub(IE2); swing(fa,V1,V2); }
  function armIK(w){ if(w<=0.001)return; var sd=M.cfg.cig, ua=B['DEF-upper_arm.'+sd], fa=B['DEF-forearm.'+sd], hd=B['DEF-hand.'+sd]; if(!ua||!fa||!hd)return;
    var H=B['DEF-head']; H.getWorldQuaternion(Q1); V3.copy(M.headF).applyQuaternion(Q1); V3.y=0; V3.normalize(); /* her facing */
    M.pole.set(-V3.z,0,V3.x).multiplyScalar(sd==='R'?0.45:-0.45); M.pole.y=-1; M.pole.addScaledVector(V3,-0.15); /* down + out to her smoking side, slightly back */
    CG.localToWorld(IF.set(0,-0.046,0)); H.localToWorld(VT.copy(M.mouthL)).addScaledVector(V3,0.012); VT.sub(IF).multiplyScalar(w).add(IF); /* VT = where the filter should be this frame */
    for(var it=0;it<2;it++){ CG.localToWorld(IF.set(0,-0.046,0)); hd.getWorldPosition(IT); IT.add(VT).sub(IF); solve(ua,fa,hd,IT); } } /* two passes: the hand turns with the forearm, so re-aim once */
  /* ---- the book: from the book hand's palm, pages turned to her eyes ---- */
  function bookTick(){ var hb=B['DEF-hand.'+M.cfg.book]; hb.getWorldPosition(V1); hb.getWorldQuaternion(Q1); V2.copy(BK.palm).applyQuaternion(Q1); V3.copy(BK.fing).applyQuaternion(Q1);
    V1.addScaledVector(V3,0.075).addScaledVector(V2,0.045); B['DEF-head'].localToWorld(V4.copy(M.eyeL));
    V4.sub(V1).normalize(); V2.copy(UP).addScaledVector(V4,-UP.dot(V4)).normalize(); V3.crossVectors(V2,V4).normalize(); M4.makeBasis(V3,V2,V4); Q2.setFromRotationMatrix(M4).premultiply(QGi);
    g.worldToLocal(V1); BOOK.position.copy(V1); BOOK.quaternion.copy(Q2); BOOK.visible=true; }
  /* ---- voice: 8 barks in her voice as Jo's mom ---- */
  var LINES={enter:['Close that door, it\'s cold.','Don\'t track mud on my carpet.'],greet:['Hey baby.','Where you been?'],late:['It\'s late as hell, Josiah. Where you been?','Hey baby.'],
    idle:['Your brother ate already. Plate\'s in the microwave.','Feed that damn cat before you go back out.'],close:['Boy, move, you blocking my light.']};
  function pick(k){ var p=LINES[k], c=p.filter(function(l){ return M.hist.indexOf(l)<0; }); if(!c.length)c=p; var l=c[(Math.random()*c.length)|0]; M.hist.push(l); if(M.hist.length>3)M.hist.shift(); return l; }
  var DLG=ev('typeof dlg!=="undefined"?dlg:null',null), SUBEL=null;
  function say(line){ var pos={x:400+CH.x,y:1.15,z:CH.z}, ok=false, AD=window.AudioDept;
    try{ if(AD&&AD.bark){ AD.bark(pos,{line:line,name:'Mom',voice:{gender:'f',ttsPitch:0.96}}); ok=true; } }catch(e){}
    if(!ok){ var sub=ev('typeof subLine==="function"?subLine:null',null); if(sub)try{ sub('Mom: "'+line+'"',Math.max(2200,Math.min(5000,line.length*75))); }catch(e){} }
    M.lastLine=line; M.barks++; M.barkT=8; M.talkT=2.8; M.lookW=Math.max(M.lookW,0.6); return true; }
  function canSay(){ if(M.dlg||(DLG&&DLG.open))return false; if(M.barkT>0)return false; if(!SUBEL)SUBEL=document.getElementById('subLine'); if(SUBEL&&SUBEL.style.display==='block')return false; return true; }
  function barkTick(dt){ M.barkT-=dt; if(M.talkT>0)M.talkT-=dt;
    var P=ctx.P; if(P.y>1.2){ M.nearT=0; return; } var d=Math.hypot(P.x-400-CH.x,P.z-CH.z);
    if(!M.entered&&M.inT>2.4){ M.entered=true; if(M.inT<10&&d>3.2&&Math.random()<0.75&&canSay()){ say(pick('enter')); return; } } /* the door line only right after he walks in */
    if(d<4.8&&M.see){ M.nearT+=dt;
      if(!M.greeted&&M.lookW>0.55&&canSay()){ M.greeted=true; var m=+ev('clockMin',600); say(pick((m>=1320||m<300)?'late':'greet')); return; }
      if(d<1.75&&!M.closeSaid&&canSay()){ M.closeSaid=true; say(pick('close')); return; }
      if(M.nearT>24&&canSay()){ M.nearT=0; say(pick('idle')); } }
    else { M.nearT=0; if(d>6)M.closeSaid=false; } }
  /* ---- talk (E): a short exchange with Mom, rotating; the phone-bill debt comes up when Jo owes her ---- */
  var MOMN={name:'Mom',voice:7,talkCount:0,female:true};
  function convo(){ var own=!!ev('SAVE.ownCar',false), debt=+ev('SAVE.debtMom',0)||0;
    var C=[[['MOM','Hey baby. You eat yet?'],['JO','Not yet.'],['MOM','Your brother ate already. Plate\'s in the microwave. Heat it up and wash the damn plate after.']],
      [['MOM','Where you been all day?'],['JO','Outside. With the boys.'],['MOM','Mm-hm. Don\'t have me calling around looking for you tonight.']],
      own?[['MOM','I saw that truck out there.'],['JO','It\'s mine now.'],['MOM','Proud of you, baby. Don\'t be pulling in loud as hell at night.']]:[['MOM','You still saving up for that truck?'],['JO','Every dollar.'],['MOM','Good. Don\'t come asking me for gas money when you get it.']],
      [['MOM','Did you feed that cat?'],['JO','What the hell... I thought Caesar did.'],['MOM','Caesar thought YOU did. Go feed the cat.']]];
    var c=C[M.talkIdx%C.length].slice(); M.talkIdx++; if(debt>0)c.push(['MOM','And you still owe me $'+debt+' for that phone bill.']); return c; }
  window.__INT46.momNear=function(){ if(!M.ready||!M.present||!M.inside||!M.posed)return false; var P=ctx.P; if(P.y>1.2)return false; if(DLG&&DLG.open)return false; return Math.hypot(P.x-400-CH.x,P.z-CH.z)<2.7; };
  window.__INT46.momTalk=function(){ if(!window.__INT46.momNear())return false; var fn=ev('typeof dlgShowN==="function"?dlgShowN:null',null); if(!fn)return false; var c=convo();
    try{ fn(MOMN,c.map(function(x){return x[1];}),c.map(function(x){return x[0];}),null); }catch(e){ return false; } M.barkT=Math.max(M.barkT,8); M.greeted=true; return true; };
  /* ---- schedule: home evenings / nights / weekends; Mon-Fri 09:00-16:00 at work; always home on Jo's first visit ---- */
  function homeNow(){ var m=+ev('clockMin',600), d=+ev('dayIdx',2); return !(d>=1&&d<=5&&m>=540&&m<960); }
  function setPresent(on){ M.present=!!on; if(on)M.seen=true; var vis=M.present&&M.ready&&M.inside&&M.posed; if(M.grp)M.grp.visible=vis; if(BOOK)BOOK.visible=vis; window.__INT46.mom=(M.present&&M.ready)?M.grp:null; if(!vis)smokeClear(); }
  var SOLES=['DEF-toe.L','DEF-toe.R','DEF-foot.L','DEF-foot.R']; function ease(u){ u=Math.max(0,Math.min(1,u)); return u*u*(3-2*u); }
  /* ---- per frame (chained from intTick through lvTick) ---- */
  M.tick=function(dt){
    var ins=(ctx.inside()==='46'); dt=Math.min(dt||0.016,0.1);
    if(!ins){ if(M.inside){ M.inside=false; M.posed=false; setPresent(M.present); } return; }
    var P=ctx.P;
    if(!M.inside){ M.inside=true; M.inT=0; M.greeted=false; M.entered=false; M.closeSaid=false; M.nearT=0; setPresent(!M.seen||homeNow()); }
    M.inT+=dt; M.t+=dt;
    if(P.y>1.5){ M.schedT=(M.schedT||0)-dt; if(M.schedT<=0){ M.schedT=3; var h=homeNow(); if(h!==M.present)setPresent(h); } } /* comes and goes only while Jo is upstairs */
    if(!M.ready||!M.present)return;
    M.dlg=!!(DLG&&DLG.open&&DLG.npc===MOMN);
    /* clip choice: talk while she speaks, the reading idle otherwise; a drag every 14-28 s (procedural, so it never fights the clip) */
    var D=M.drag, talking=M.dlg||M.talkT>0; M.dragT-=dt;
    if(!D.ph&&M.dragT<=0&&!talking&&M.curK===M.cfg.base){ D.ph=1; D.t=0; }
    if(D.ph&&talking&&D.ph<3){ D.ph=3; D.t=0; }
    if(D.ph){ D.t+=dt; var e=ease;
      if(D.ph===1){ D.w=e(D.t/0.9); if(D.t>=0.9){ D.ph=2; D.t=0; } }
      else if(D.ph===2){ D.w=1; if(D.t>=1.6){ D.ph=3; D.t=0; M.exhaleAt=M.t+0.55; M.drags++; } }
      else { D.w=Math.min(D.w,1-e(D.t/1.0)); if(D.t>=1.0){ D.ph=0; D.w=0; M.dragT=14+Math.random()*14; } } }
    if(talking&&!M.wasTalking)M.talkK=M.cfg.talk[(M.barks+M.talkIdx)%M.cfg.talk.length]; M.wasTalking=talking;
    play(M.forced||(talking?M.talkK:M.cfg.base)); if(!M.cur)return;
    M.mixer.update(dt); if(M.fadeT>0)M.fadeT-=dt;
    /* hips pinned on the seat: the root offset is the weight-blended per-clip offset, so a crossfade between clips never bobs */
    var k=M.curK, sw=0, ox=0, oy=0, oz=0, kk, ww, oo, ai; for(ai=0;ai<M.actK.length;ai++){ kk=M.actK[ai]; ww=M.acts[kk].getEffectiveWeight(); if(ww>0.001&&M.acts[kk].isRunning()){ oo=M.offs[kk]; sw+=ww; ox+=oo.x*ww; oy+=(oo.y+(M.lifts[kk]||0))*ww; oz+=oo.z*ww; } }
    if(sw>0.001)M.root.position.set(ox/sw,oy/sw,oz/sw);
    M.grp.updateMatrixWorld(true);
    /* never shins through the floor: per clip, lift the body if a sole dips under the carpet (toe/ankle bones minus their sole offsets; not while crossfading) */
    if(!(M.fadeT>0)){ var lo=1e9, bi, bn; for(bi=0;bi<4;bi++){ bn=B[SOLES[bi]]; if(bn){ bn.getWorldPosition(V1); lo=Math.min(lo,V1.y-(bi<2?0.03:0.075)); } }
      var gy=g.getWorldPosition(V2).y, lf=M.lifts[k]||0, need=0.004-(lo-gy-lf); if(lo<1e8&&need>lf)M.lifts[k]=Math.min(0.06,need); } /* running max of the lift this clip needs (sole height measured without the lift) */
    lookTick(dt); armIK(D.w); bookTick();
    /* the ember flares while the filter is at her lips */
    CG.localToWorld(V1.set(0,-0.046,0)); B['DEF-head'].localToWorld(V2.copy(M.mouthL)); M.lipD=V1.distanceTo(V2);
    if(D.ph===2)M.glow=Math.min(1,M.glow+dt*2.2); else M.glow=Math.max(0,M.glow-dt*0.7);
    var fl=0.85+0.15*Math.sin(M.t*9.7)*Math.sin(M.t*3.1); EMB.material.color.setRGB(1,0.3+0.32*M.glow*fl,0.06+0.12*M.glow); EMB.scale.setScalar(1+0.4*M.glow);
    smokeTick(dt); barkTick(dt);
    if(!M.posed){ M.posed=true; setPresent(M.present); }
  };
  window.__INT46.momTick=function(dt){ try{ M.tick(dt); }catch(e){ if(!M.err){ M.err=String(e&&e.message||e); console.error('TORLINA INT46: Mom tick',e); } } };
  /* ---- debug / shot API ---- */
  M.info=function(){ var P=ctx.P; return {ready:M.ready,present:M.present,inside:M.inside,posed:M.posed,clip:M.curK,lookW:+M.lookW.toFixed(2),see:!!M.see,lipD:+M.lipD.toFixed(3),drag:M.drag.ph,drags:M.drags,lifts:M.lifts,smoke:SM.live||0,barks:M.barks,lastLine:M.lastLine,
    root:M.root?[+M.root.position.x.toFixed(3),+M.root.position.y.toFixed(3),+M.root.position.z.toFixed(3)]:null,err:M.err,home:homeNow(),jo:[+(P.x-400).toFixed(2),+P.y.toFixed(2),+P.z.toFixed(2)]}; };
  M.force=function(k){ M.forced=k||null; return M.forced; }; M.dragNow=function(){ M.dragT=0; return true; };
  M.setPresent=function(on){ setPresent(on); return M.present; };
  M.say=function(k){ return say(LINES[k]?pick(k):String(k)); };
  M.lines=function(){ var all=[]; Object.keys(LINES).forEach(function(k){ LINES[k].forEach(function(l){ if(all.indexOf(l)<0)all.push(l); }); }); return all; };
  /* ---- load the body ---- */
  function onBody(gltf){ try{
      var root=gltf.scene, hips=null; root.traverse(function(o){ if(o.isMesh){ o.castShadow=true; o.receiveShadow=true; o.frustumCulled=false; } if(o.isBone&&o.name==='DEF-hips')hips=o; });
      if(!hips)throw new Error('DEF-hips not found in brandi.glb');
      var mats=ev('typeof npcBodyMaterials==="function"?npcBodyMaterials:null',null); if(mats){ try{ mats(root,'brandi'); }catch(e){ matte(root); } } else matte(root);
      var strip=ev('typeof npcBodyStrip==="function"?npcBodyStrip:null',null); if(strip){ try{ strip(root); }catch(e){} }
      M.grp=new THREE.Group(); M.grp.name='int46:mom'; M.grp.position.set(CH.x,0,CH.z); M.grp.rotation.y=CH.ry; M.grp.visible=false; g.add(M.grp); M.grp.add(root); M.root=root;
      M.restY=hips.position.y; hips.userData.restY=M.restY;
      ['DEF-hips','DEF-head','DEF-spine.003','DEF-hand.L','DEF-hand.R','DEF-forearm.L','DEF-forearm.R','DEF-upper_arm.L','DEF-upper_arm.R','DEF-toe.L','DEF-toe.R','DEF-foot.L','DEF-foot.R'].forEach(function(nm){ B[nm]=bone(root,nm); });
      if(!B['DEF-head']||!B['DEF-spine.003'])throw new Error('head bones missing');
      M.grp.updateMatrixWorld(true);
      var fw=new THREE.Vector3(Math.sin(CH.ry),0,Math.cos(CH.ry)).applyQuaternion(g.getWorldQuaternion(new THREE.Quaternion())), q=new THREE.Quaternion(), hp=new THREE.Vector3();
      B['DEF-head'].getWorldQuaternion(q); M.headF=fw.clone().applyQuaternion(q.clone().invert()).normalize(); B['DEF-head'].getWorldPosition(hp);
      M.mouthL=B['DEF-head'].worldToLocal(hp.clone().addScaledVector(fw,0.1).add(new THREE.Vector3(0,0.035,0))); M.eyeL=B['DEF-head'].worldToLocal(hp.clone().addScaledVector(fw,0.085).add(new THREE.Vector3(0,0.085,0)));
      props(); M.mixer=new THREE.AnimationMixer(root); M.R=ev('typeof renderer!=="undefined"?renderer:null',null)||ctx.renderer||null;
      M.ready=true; setPresent(M.present); [M.cfg.base].concat(M.cfg.talk).forEach(function(k){ clip(k); });
      console.log('TORLINA INT46: Mom (Brandi) ready in her armchair — mix/brandi.glb, clips '+[M.cfg.base].concat(M.cfg.talk).join('/'));
    }catch(e){ M.err=String(e&&e.message||e); console.error('TORLINA INT46: Mom setup failed',e); } }
  var url=MIX+'brandi.glb';
  if(queue)queue(url,'46 Mom (Brandi)',onBody); else { var ld=bareLoader(); if(ld)ld.load(url,onBody,undefined,function(e){ M.err=String(e&&e.message||e); console.error('TORLINA INT46: Mom body load failed',e); }); }
  window.__INT46.rooms.mom={built:true};
};
/* ================= TUSCAN CABINET KIT (OWNER 12-09: "Make all the cabinets like the same cabinet type of brown they use in like Tuscan homes"): warm chestnut /
   walnut brown (texture base ~#8d6e58, which renders ~#5b3a23..#6e472b under the warm interior lights: not cherry red, not grey) with a darker glaze rubbed into the recesses and edges plus light distressing (canvas textures),
   raised-panel doors (stile-and-rail frame + bevelled field, arched tops on the wall cabinets), raised-panel drawer fronts, oil-rubbed-bronze knobs + bar pulls,
   a stepped crown, and a Venetian-gold speckled granite. window.__INT46.tuscan(L) builds the shared materials once (kitchen, both bathroom vanities, the L2
   linen tower) and returns {mat:{wood,panel,glaze,orb,granite,basin}, front(Bt,axis,face,sign,a0,a1,y0,y1,o), crown(Bt,axis,a0,a1,face,sign,y,o), slab(Bt,...)}.
   A front is built flat (x along the front, y up, z out of the carcass face) and turned into place; its pieces are planar-UV'd 0..1 so the glaze vignette of the
   panel texture lands on every piece's edges; extruded pieces get an index + no groups so they merge with the boxes in the room batchers. ================= */
window.__INT46.tuscan=function(L){
  if(window.__INT46._tus)return window.__INT46._tus; var THREE=L.THREE, PI=Math.PI;
  var seed=4627; function rnd(){seed=(seed*16807)%2147483647; return seed/2147483647;}
  function mk(w,h){var cv=document.createElement('canvas'); cv.width=w; cv.height=h; return cv;}
  function tex(cv,rx,ry){var t=new THREE.CanvasTexture(cv); if(THREE.SRGBColorSpace!==undefined)t.colorSpace=THREE.SRGBColorSpace; else if(THREE.sRGBEncoding!==undefined)t.encoding=THREE.sRGBEncoding; t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(rx||1,ry||1); t.anisotropy=4; return t;}
  function wrapFill(c,W,H,x,y,r,fn){[-W,0,W].forEach(function(ox){[-H,0,H].forEach(function(oy){if(x+ox+r<0||x+ox-r>W||y+oy+r<0||y+oy-r>H)return; c.save(); c.translate(ox,oy); fn(); c.restore();});});}
  /* wood: base fill, soft colour mottling, wavy vertical grain lines (periodic so the texture tiles), pores */
  function grain(c,W,H,base,n,dk,lt){c.fillStyle=base; c.fillRect(0,0,W,H);
    for(var m=0;m<12;m++){(function(){var mx=rnd()*W, my=rnd()*H, mr=W*(0.1+rnd()*0.25), lite=rnd()<0.5; var mg=c.createRadialGradient(mx,my,0,mx,my,mr); mg.addColorStop(0,lite?'rgba(140,96,58,0.16)':'rgba(34,20,10,0.18)'); mg.addColorStop(1,'rgba(0,0,0,0)');
      wrapFill(c,W,H,mx,my,mr,function(){c.fillStyle=mg; c.fillRect(mx-mr,my-mr,2*mr,2*mr);});})();}
    for(var i=0;i<n;i++){var x=rnd()*W, k=1+Math.floor(rnd()*3), amp=0.6+rnd()*W*0.012, ph=rnd()*6.28, dark=rnd()<0.62; c.strokeStyle=dark?('rgba('+dk+','+(0.16+rnd()*0.34).toFixed(2)+')'):('rgba('+lt+','+(0.08+rnd()*0.18).toFixed(2)+')'); c.lineWidth=0.5+rnd()*2.4;
      [-W,0,W].forEach(function(ox){if(x+ox<-12||x+ox>W+12)return; c.beginPath(); for(var y=0;y<=H;y+=8){var xx=x+ox+Math.sin(y/H*6.2832*k+ph)*amp; if(y===0)c.moveTo(xx,y); else c.lineTo(xx,y);} c.stroke();});}
    c.fillStyle='rgba(22,12,6,0.4)'; for(var p=0;p<W*H/700;p++)c.fillRect(rnd()*W,rnd()*H,1,2+rnd()*4);}
  function specks(c,W,H,n,a){for(var i=0;i<n;i++){c.fillStyle='rgba(16,9,4,'+(a*(0.5+rnd()*0.5)).toFixed(2)+')'; c.beginPath(); c.arc(rnd()*W,rnd()*H,0.5+rnd()*1.2,0,7); c.fill();}}
  function scuffs(c,W,H,n){for(var i=0;i<n;i++){var x=rnd()*W, y=rnd()*H, l=4+rnd()*14, a=rnd()*PI; c.strokeStyle='rgba(150,108,70,'+(0.18+rnd()*0.2).toFixed(2)+')'; c.lineWidth=0.6+rnd(); c.beginPath(); c.moveTo(x,y); c.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l); c.stroke();}}
  /* 1. tiling wood for carcasses, crown, shelves (metre UVs; one tile = 0.6 m) */
  var woodCv=mk(512,512); (function(){var c=woodCv.getContext('2d'); grain(c,512,512,'#8d6e58',170,'62,42,28','178,140,106'); specks(c,512,512,70,0.7); scuffs(c,512,512,16);})();
  /* 2. panel face for door frames, fields, drawer boards, end panels (0..1 UVs per piece): grain + glaze darkening at every edge and corner, a hand-rubbed lighter centre, distressing */
  var panelCv=mk(256,512); (function(){var c=panelCv.getContext('2d'), W=256, H=512; grain(c,W,H,'#92715a',95,'62,42,28','182,144,108');
    var hl=c.createRadialGradient(W/2,H/2,10,W/2,H/2,W*0.75); hl.addColorStop(0,'rgba(160,112,70,0.16)'); hl.addColorStop(1,'rgba(160,112,70,0)'); c.fillStyle=hl; c.fillRect(0,0,W,H);
    function band(x0,y0,x1,y1,a){var gg=c.createLinearGradient(x0,y0,x1,y1); gg.addColorStop(0,'rgba(24,13,6,'+a+')'); gg.addColorStop(0.45,'rgba(24,13,6,'+(a*0.35).toFixed(3)+')'); gg.addColorStop(1,'rgba(24,13,6,0)'); c.fillStyle=gg; c.fillRect(Math.min(x0,x1),Math.min(y0,y1),Math.abs(x1-x0)||W,Math.abs(y1-y0)||H);}
    band(0,0,W*0.16,0,0.58); band(W,0,W*0.84,0,0.58); band(0,0,0,H*0.08,0.58); band(0,H,0,H*0.92,0.58);
    [[0,0],[W,0],[0,H],[W,H]].forEach(function(p){var rg=c.createRadialGradient(p[0],p[1],0,p[0],p[1],W*0.3); rg.addColorStop(0,'rgba(18,9,4,0.5)'); rg.addColorStop(1,'rgba(18,9,4,0)'); c.fillStyle=rg; c.fillRect(0,0,W,H);});
    for(var i=0;i<14;i++){var e=Math.floor(rnd()*4), t=rnd(), x=e<2?(e?W-6-rnd()*10:6+rnd()*10):t*W, y=e<2?t*H:(e===2?6+rnd()*14:H-6-rnd()*14); var rg2=c.createRadialGradient(x,y,0,x,y,5+rnd()*9); rg2.addColorStop(0,'rgba(168,122,80,0.3)'); rg2.addColorStop(1,'rgba(168,122,80,0)'); c.fillStyle=rg2; c.fillRect(x-16,y-16,32,32);} /* rub-through on the edges */
    specks(c,W,H,45,0.75); scuffs(c,W,H,8);})();
  /* 3. glaze: the dark brown that pools in the recess around a raised field and in the crown cove */
  var glazeCv=mk(128,256); (function(){var c=glazeCv.getContext('2d'); grain(c,128,256,'#301c0f',40,'12,7,3','74,48,28');})();
  /* 4. Venetian-gold granite: creamy gold ground, soft mottling, black/brown/burgundy/cream/quartz grains (metre UVs; one tile = 0.6 m) */
  var granCv=mk(512,512); (function(){var c=granCv.getContext('2d'), W=512, H=512; c.fillStyle='#c8ab80'; c.fillRect(0,0,W,H);
    for(var m=0;m<46;m++){(function(){var mx=rnd()*W, my=rnd()*H, mr=18+rnd()*80, col=['rgba(218,192,146,0.4)','rgba(150,116,74,0.3)','rgba(232,214,178,0.34)','rgba(120,88,54,0.22)'][m%4]; var mg=c.createRadialGradient(mx,my,0,mx,my,mr); mg.addColorStop(0,col); mg.addColorStop(1,'rgba(0,0,0,0)'); wrapFill(c,W,H,mx,my,mr,function(){c.fillStyle=mg; c.fillRect(mx-mr,my-mr,2*mr,2*mr);});})();}
    [['28,20,14',0.9,1.7,2400],['78,48,30',0.85,1.5,1700],['116,50,38',0.8,1.3,650],['240,230,206',0.85,1.4,900],['142,134,122',0.7,2.4,260],['96,72,48',0.65,3.0,220]].forEach(function(k){for(var i=0;i<k[3];i++){var x=rnd()*W, y=rnd()*H, r=0.5+rnd()*k[2], a=(k[1]*(0.5+rnd()*0.5)).toFixed(2), ro=rnd()*3, ry=r*(0.55+rnd()*0.6);
      wrapFill(c,W,H,x,y,r+1,function(){c.fillStyle='rgba('+k[0]+','+a+')'; c.beginPath(); c.ellipse(x,y,r,ry,ro,0,7); c.fill();});}});})();
  var M={};
  M.wood=new THREE.MeshStandardMaterial({map:tex(woodCv,1/0.6,1/0.6),roughness:0.52,metalness:0,name:'tus_wood'});
  M.panel=new THREE.MeshStandardMaterial({map:tex(panelCv,1,1),roughness:0.46,metalness:0,name:'tus_panel'});
  M.glaze=new THREE.MeshStandardMaterial({map:tex(glazeCv,1,1),roughness:0.6,metalness:0,name:'tus_glaze'});
  M.orb=new THREE.MeshStandardMaterial({color:0x3b2a1e,roughness:0.36,metalness:0.75,name:'tus_orb'});
  M.granite=new THREE.MeshStandardMaterial({map:tex(granCv,1/0.6,1/0.6),roughness:0.24,metalness:0,name:'tus_granite'});
  M.basin=new THREE.MeshStandardMaterial({color:0xf1eee6,roughness:0.18,metalness:0,side:THREE.DoubleSide,name:'tus_basin'});
  M.wood.envMapIntensity=0.25; M.panel.envMapIntensity=0.25; M.glaze.envMapIntensity=0.12; M.orb.envMapIntensity=0.9; M.granite.envMapIntensity=0.55; M.basin.envMapIntensity=0.4;
  var FT=0.018, PR=0.014;
  function idx(geo){if(!geo.index){var n=geo.attributes.position.count, a=(n>65535)?new Uint32Array(n):new Uint16Array(n); for(var i=0;i<n;i++)a[i]=i; geo.setIndex(new THREE.BufferAttribute(a,1));} geo.clearGroups(); return geo;}
  function planar(geo,x0,x1,y0,y1){var p=geo.attributes.position, uv=geo.attributes.uv; for(var i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)-x0)/(x1-x0),(p.getY(i)-y0)/(y1-y0)); uv.needsUpdate=true; return geo;}
  function box(w,h,d,x,y,z){var g=new THREE.BoxGeometry(w,h,d); g.translate(x,y,z); return planar(g,x-w/2,x+w/2,y-h/2,y+h/2);}
  /* outline of a rectangular or arched-top opening (ExtrudeGeometry fixes the winding of contours and holes itself) */
  function outline(sh,x0,x1,yb,yt,rise){sh.moveTo(x0,yb); sh.lineTo(x1,yb); if(rise>0.004){sh.lineTo(x1,yt-rise); sh.quadraticCurveTo((x0+x1)/2,yt+rise,x0,yt-rise);} else {sh.lineTo(x1,yt); sh.lineTo(x0,yt);} return sh;}
  /* front(Bt, axis, face, sign, a0, a1, y0, y1, o): axis = direction the front spans ('x' or 'z'); face = coordinate of the carcass face; sign = outward normal along the
     other axis; o.handle 'h' = drawer (board + raised field + bar pull), otherwise a door (glaze back board + frame + bevelled field + knob on the side away from
     o.hinge, at height o.hy); o.arch = arched top; o.handle 'none' = no hardware (end panels) */
  function front(Bt,axis,face,sign,a0,a1,y0,y1,o){o=o||{}; var gp=0.003; a0+=gp; a1-=gp; y0+=gp; y1-=gp; var w=a1-a0, h=y1-y0, ca=(a0+a1)/2, cy=(y0+y1)/2, hw=w/2, hh=h/2;
    if(w<0.04||h<0.04)return; var ry=(axis==='x')?(sign>0?0:PI):(sign>0?PI/2:-PI/2), m=(axis==='x')?(sign>0?1:-1):(sign>0?-1:1); var px=(axis==='x')?ca:face, pz=(axis==='x')?face:ca;
    function put(geo,mat){Bt.put(geo,mat,px,cy,pz,0,ry,0);}
    if(o.handle==='h'){ /* raised-panel drawer front */
      put(box(w,h,FT,0,0,FT/2),M.panel);
      var mg=Math.min(0.028,h*0.16,w*0.1), bs=Math.min(0.014,h*0.09), sh=outline(new THREE.Shape(),-hw+mg+bs,hw-mg-bs,-hh+mg+bs,hh-mg-bs,0);
      var fg=new THREE.ExtrudeGeometry(sh,{depth:0.002,bevelEnabled:true,bevelThickness:0.007,bevelSize:bs,bevelSegments:1,curveSegments:4}); fg.translate(0,0,FT); planar(fg,-hw+mg,hw-mg,-hh+mg,hh-mg); put(idx(fg),M.panel);
      var hl=Math.min(o.hlen||0.1,w*0.45), hz=FT+0.009, bar=new THREE.CylinderGeometry(0.0055,0.0055,hl,10); bar.rotateZ(PI/2); bar.translate(0,0,hz+0.024); put(bar,M.orb);
      [-1,1].forEach(function(s){var po=new THREE.CylinderGeometry(0.0045,0.0058,0.026,8); po.rotateX(PI/2); po.translate(s*(hl/2-0.01),0,hz+0.012); put(po,M.orb);});
      return;}
    put(box(w,h,FT,0,0,FT/2),M.glaze); /* back board: its glaze shows in the recess around the field */
    var sw=Math.min(0.068,w*0.2), rb=Math.min(0.075,h*0.17), rt=Math.min(0.075,h*0.17), ix0=-hw+sw, ix1=hw-sw, iyb=-hh+rb, iyt=hh-rt;
    var rise=o.arch?Math.min(0.07,(ix1-ix0)*0.2,(iyt-iyb)*0.22):0;
    var fr=new THREE.Shape(); fr.moveTo(-hw,-hh); fr.lineTo(hw,-hh); fr.lineTo(hw,hh); fr.lineTo(-hw,hh); fr.holes.push(outline(new THREE.Path(),ix0,ix1,iyb,iyt,rise));
    var frg=new THREE.ExtrudeGeometry(fr,{depth:PR,bevelEnabled:false,curveSegments:10}); frg.translate(0,0,FT); planar(frg,-hw,hw,-hh,hh); put(idx(frg),M.panel);
    var g2=0.007, bv=Math.min(0.02,(ix1-ix0)*0.12,(iyt-iyb)*0.12), ins=g2+bv; var fd=outline(new THREE.Shape(),ix0+ins,ix1-ins,iyb+ins,iyt-ins,rise);
    var pg=new THREE.ExtrudeGeometry(fd,{depth:0.003,bevelEnabled:true,bevelThickness:0.009,bevelSize:bv,bevelSegments:1,curveSegments:10}); pg.translate(0,0,FT); planar(pg,ix0+g2,ix1-g2,iyb+g2,iyt-g2); put(idx(pg),M.panel);
    if(o.handle==='none')return;
    var kx=m*((o.hinge||-1)<0?1:-1)*(hw-sw/2), ky=(o.hy!==undefined?o.hy:(y1-0.12))-cy; ky=Math.max(-hh+0.04,Math.min(hh-0.04,ky)); var kz=FT+PR;
    var ro=new THREE.CylinderGeometry(0.013,0.0145,0.004,14); ro.rotateX(PI/2); ro.translate(kx,ky,kz+0.002); put(ro,M.orb);
    var st=new THREE.CylinderGeometry(0.0055,0.0075,0.02,10); st.rotateX(PI/2); st.translate(kx,ky,kz+0.013); put(st,M.orb);
    var kb=new THREE.SphereGeometry(0.0165,14,10); kb.scale(1,1,0.8); kb.translate(kx,ky,kz+0.03); put(kb,M.orb);}
  /* stepped crown on top of a run of wall cabinets: frieze band, glazed cove, cap; o.back = cabinet depth behind the face, o.ext = overrun past each end */
  function crown(Bt,axis,a0,a1,face,sign,y,o){o=o||{}; var ext=o.ext!==undefined?o.ext:0.012, back=o.back||0.3, ca=(a0+a1)/2, yy=y;
    [[0.055,0.02,M.wood,0],[0.032,0.04,M.glaze,0.02],[0.022,0.058,M.wood,0.04]].forEach(function(p){var e=ext+p[3], len=a1-a0+2*e, dep=p[1]+back, c=face+sign*(p[1]-dep/2);
      if(axis==='x')Bt.box(len,p[0],dep,p[2],ca,yy+p[0]/2,c); else Bt.box(dep,p[0],len,p[2],c,yy+p[0]/2,ca); yy+=p[0];});}
  /* counter / vanity top slab x0..x1, z0..z1 from yb up th, with optional elliptical cut-outs {x,z,rx,rz} or [..] (shape y = -world z; extruded up); mat defaults to the granite */
  function slab(Bt,x0,x1,z0,z1,yb,th,el,mat){var sh=new THREE.Shape(); sh.moveTo(x0,-z1); sh.lineTo(x1,-z1); sh.lineTo(x1,-z0); sh.lineTo(x0,-z0);
    (el?(el.length?el:[el]):[]).forEach(function(e){var hp=new THREE.Path(); hp.absellipse(e.x,-e.z,e.rx,e.rz,0,PI*2,false,0); sh.holes.push(hp);}); /* one or more elliptical cut-outs */
    var g=new THREE.ExtrudeGeometry(sh,{depth:th,bevelEnabled:false,curveSegments:28}); g.rotateX(-PI/2); g.translate(0,yb,0); Bt.put(idx(g),mat||M.granite,0,0,0,0,0,0);}
  window.__INT46._tus={mat:M,front:front,crown:crown,slab:slab,FT:FT,PR:PR};
  return window.__INT46._tus;};
/* ================= ROOM: KITCHEN (Level-1 blueprint: galley/U kitchen in the SW corner — counters along the south wall (sink under the
   window at x -3.9), the west wall (drawers, range, counter + microwave) and, since OWNER 12-09 (the kitchen is its own room with two open doorways: west end
   of the north wall + the front-hall opening on the east wall), an east-wall run (pantry, fridge, counter landing) instead of the peninsula). Tuscan chestnut
   raised-panel cabinets with ORB hardware, Venetian-gold granite tops, white subway backsplash, stainless appliances. Local frame of
   SHELL46.g (world 400,0,0): south wall inner face z 6.425, west wall inner face x -5.425. ================= */
window.__INT46.buildKitchen=function(ctx){
  var L=window.__INT46.lib; if(!L){console.warn('TORLINA INT46: kitchen — shell lib missing'); return;}
  var THREE=L.THREE, g=L.g, M=L.M, col=L.col, INT_LIGHTS=ctx.INT_LIGHTS; var pieces=0, models=0;
  function ev(s,d){try{return ctx.ev(s);}catch(e){return d;}}
  var qualityTexture=ev('typeof qualityTexture==="function"?qualityTexture:null',null);
  var BASE=(window.__INT46_BASE||'assets/int46/'); var tl=new THREE.TextureLoader();
  function tex2(set,kind,srgb,rep){var t=tl.load(BASE+'tex/'+set+'/'+kind+'.webp'); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(rep,rep);
    if(srgb){if(THREE.SRGBColorSpace!==undefined)t.colorSpace=THREE.SRGBColorSpace; else if(THREE.sRGBEncoding!==undefined)t.encoding=THREE.sRGBEncoding;}
    if(kind==='ao'&&t.channel!==undefined)t.channel=0; if(qualityTexture){try{qualityTexture(t);}catch(e){}} return t;}
  function pbr2(set,tile,o){o=o||{}; var m=new THREE.MeshStandardMaterial({color:o.color!==undefined?o.color:0xffffff,roughness:o.roughness!==undefined?o.roughness:1,metalness:o.metalness||0,name:'kit_'+set});
    (o.kinds||['diffuse','normal','rough','ao']).forEach(function(k){var t=tex2(set,k,k==='diffuse',1/tile); if(k==='diffuse')m.map=t; else if(k==='normal'){m.normalMap=t; m.normalScale=new THREE.Vector2(o.normal||0.6,o.normal||0.6);} else if(k==='rough')m.roughnessMap=t; else if(k==='ao'){m.aoMap=t; m.aoMapIntensity=o.ao!==undefined?o.ao:0.6;}});
    m.envMapIntensity=o.env!==undefined?o.env:0.2; return m;}
  function flat(color,rough,metal,extra){var m=new THREE.MeshStandardMaterial({color:color,roughness:rough!==undefined?rough:0.7,metalness:metal||0}); if(extra)Object.keys(extra).forEach(function(k){m[k]=extra[k];}); m.envMapIntensity=metal?0.7:0.2; return m;}
  function srgbTex(cv){var t=new THREE.CanvasTexture(cv); if(THREE.SRGBColorSpace!==undefined)t.colorSpace=THREE.SRGBColorSpace; else if(THREE.sRGBEncoding!==undefined)t.encoding=THREE.sRGBEncoding; t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping; return t;}
  function cvMat(cv,w,h,o){o=o||{}; var m=new THREE.MeshStandardMaterial({map:srgbTex(cv),roughness:o.rough!==undefined?o.rough:0.85,metalness:0,name:'kit_cv'}); m.map.repeat.set(1/w,1/h); m.envMapIntensity=0.1; if(o.emissive){m.emissive=new THREE.Color(0xffffff); m.emissiveMap=m.map; m.emissiveIntensity=o.emissive;} return m;}
  /* ---- canvases: kid's drawing, photos, takeaway menu, calendar, whiteboard, digital clocks ---- */
  function kidCanvas(){var cv=document.createElement('canvas'); cv.width=128; cv.height=160; var c=cv.getContext('2d'); c.fillStyle='#f7f3e6'; c.fillRect(0,0,128,160);
    c.fillStyle='#f3c233'; c.beginPath(); c.arc(100,26,16,0,7); c.fill(); c.strokeStyle='#f3c233'; c.lineWidth=3; for(var i=0;i<8;i++){var a=i*Math.PI/4; c.beginPath(); c.moveTo(100+Math.cos(a)*20,26+Math.sin(a)*20); c.lineTo(100+Math.cos(a)*28,26+Math.sin(a)*28); c.stroke();}
    c.fillStyle='#d9534f'; c.fillRect(22,70,60,50); c.fillStyle='#7b4b2a'; c.beginPath(); c.moveTo(14,72); c.lineTo(52,40); c.lineTo(90,72); c.fill(); c.fillStyle='#3b6fb6'; c.fillRect(30,80,14,14); c.fillRect(60,80,14,14); c.fillStyle='#5a3a1a'; c.fillRect(44,98,16,22);
    c.strokeStyle='#222'; c.lineWidth=3; [[100,120],[114,124]].forEach(function(p,i){c.beginPath(); c.arc(p[0],p[1]-22,6,0,7); c.stroke(); c.beginPath(); c.moveTo(p[0],p[1]-16); c.lineTo(p[0],p[1]+4); c.moveTo(p[0]-8,p[1]-8); c.lineTo(p[0]+8,p[1]-8); c.moveTo(p[0],p[1]+4); c.lineTo(p[0]-6,p[1]+16); c.moveTo(p[0],p[1]+4); c.lineTo(p[0]+6,p[1]+16); c.stroke();});
    c.fillStyle='#4f9a3a'; c.fillRect(0,138,128,22); c.fillStyle='#333'; c.font='bold 12px sans-serif'; c.fillText('JOSIAH',8,154); return cv;}
  function photoCanvas(kind){var cv=document.createElement('canvas'); cv.width=128; cv.height=96; var c=cv.getContext('2d');
    if(kind===0){var sk=c.createLinearGradient(0,0,0,60); sk.addColorStop(0,'#5a9bd8'); sk.addColorStop(1,'#cfe3f2'); c.fillStyle=sk; c.fillRect(0,0,128,60); c.fillStyle='#2f6f9f'; c.fillRect(0,56,128,14); c.fillStyle='#e7d2a0'; c.fillRect(0,68,128,28);
      [[40,70,'#d9342b'],[62,72,'#f0e4c0'],[84,68,'#2b2b2b']].forEach(function(p){c.fillStyle=p[2]; c.fillRect(p[0]-5,p[1]-26,10,26); c.fillStyle='#b98a62'; c.beginPath(); c.arc(p[0],p[1]-32,6,0,7); c.fill();});}
    else {c.fillStyle='#3a3a40'; c.fillRect(0,0,128,96); c.fillStyle='#8a5a3a'; c.fillRect(0,60,128,36); [[30,'#4a7fb5'],[64,'#c94b3a'],[98,'#ead6a8']].forEach(function(p){c.fillStyle=p[1]; c.fillRect(p[0]-9,34,18,34); c.fillStyle='#c9956b'; c.beginPath(); c.arc(p[0],26,8,0,7); c.fill();});
      c.fillStyle='#ffd166'; c.fillRect(44,66,40,10); c.fillStyle='#fff'; for(var k=0;k<5;k++)c.fillRect(48+k*8,58,2,8);}
    c.strokeStyle='#ffffff'; c.lineWidth=5; c.strokeRect(0,0,128,96); return cv;}
  function menuCanvas(){var cv=document.createElement('canvas'); cv.width=96; cv.height=128; var c=cv.getContext('2d'); c.fillStyle='#f4f0e4'; c.fillRect(0,0,96,128); c.fillStyle='#c0392b'; c.fillRect(0,0,96,30); c.fillStyle='#fff'; c.font='bold 13px sans-serif'; c.fillText('PIZZA',10,13); c.fillText('PALACE',10,26);
    c.fillStyle='#333'; c.font='8px sans-serif'; for(var i=0;i<8;i++){c.fillRect(8,40+i*10,50+(i%3)*8,2); c.fillRect(74,40+i*10,14,2);} c.fillStyle='#c0392b'; c.font='bold 10px sans-serif'; c.fillText('FREE DELIVERY',6,118); return cv;}
  function calendarCanvas(){var cv=document.createElement('canvas'); cv.width=160; cv.height=224; var c=cv.getContext('2d'); c.fillStyle='#fbfaf6'; c.fillRect(0,0,160,224);
    var sk=c.createLinearGradient(0,0,0,100); sk.addColorStop(0,'#5d8fc9'); sk.addColorStop(1,'#d8e6f0'); c.fillStyle=sk; c.fillRect(6,6,148,100); c.fillStyle='#f0f0f0'; c.beginPath(); c.moveTo(6,106); c.lineTo(50,46); c.lineTo(84,86); c.lineTo(110,60); c.lineTo(154,106); c.fill(); c.fillStyle='#4e7d45'; c.fillRect(6,96,148,10);
    c.fillStyle='#222'; c.font='bold 14px sans-serif'; c.fillText('DECEMBER',40,124); c.strokeStyle='#999'; c.lineWidth=1; for(var r=0;r<6;r++)for(var k=0;k<7;k++){c.strokeRect(8+k*20.5,130+r*15,20.5,15);} c.fillStyle='#333'; c.font='8px sans-serif'; for(var d=0;d<31;d++){var col2=(d+1)%7, row=Math.floor((d+1)/7); c.fillText(String(d+1),11+col2*20.5,141+row*15);} c.strokeStyle='#d9342b'; c.lineWidth=2; c.beginPath(); c.arc(11+1*20.5+6,137+1*15,7,0,7); c.stroke(); return cv;}
  function boardCanvas(){var cv=document.createElement('canvas'); cv.width=192; cv.height=144; var c=cv.getContext('2d'); c.fillStyle='#f6f7f5'; c.fillRect(0,0,192,144); c.fillStyle='#1d3f8a'; c.font='bold 16px sans-serif'; c.fillText('GROCERIES',14,26);
    c.fillStyle='#1d3f8a'; c.font='14px sans-serif'; ['milk','eggs','bread','chips','Zeph - dentist tue'].forEach(function(t,i){c.fillText('- '+t,16,52+i*18);}); c.fillStyle='#c0392b'; c.font='bold 13px sans-serif'; c.fillText('RENT!!',128,120); return cv;}
  function clockCanvas(txt,colr){var cv=document.createElement('canvas'); cv.width=64; cv.height=24; var c=cv.getContext('2d'); c.fillStyle='#0a0a0a'; c.fillRect(0,0,64,24); c.fillStyle=colr; c.font='bold 16px monospace'; c.fillText(txt,8,18); return cv;}
  /* ---- materials ---- */
  var K={};
  var TUS=window.__INT46.tuscan(L); /* OWNER 12-09: Tuscan chestnut cabinets (shared kit above) + Venetian-gold granite tops */
  K.cab=TUS.mat.wood; K.cabEnd=TUS.mat.wood; K.top=TUS.mat.granite;
  K.bs=pbr2('long_white_tiles',0.6,{color:0xf2f0ea,roughness:0.35,normal:0.7,ao:0.6,env:0.3});
  K.kick=flat(0x2a211a,0.8); K.steel=flat(0xdcdedd,0.3,0.5); K.steelDark=flat(0xb4b7b7,0.38,0.5); K.nickel=flat(0xd6d8d4,0.33,0.5);
  K.white=flat(0xf1f1ec,0.38,0.05); K.black=flat(0x161616,0.5,0.05); K.dark=flat(0x2b2b2d,0.6,0); K.glassDark=flat(0x0e1216,0.08,0.2,{transparent:true,opacity:0.85});
  K.chrome=flat(0xeceeee,0.22,0.55); K.glassClr=flat(0xe4eef2,0.05,0.1,{transparent:true,opacity:0.35,depthWrite:false}); K.ceramic=flat(0xf3f1ea,0.3,0); K.ceramicBlue=flat(0x6f93b8,0.35,0); K.plasticW=flat(0xeeece6,0.5,0); K.rubber=flat(0x1a1a1a,0.9,0);
  K.towel=pbr2('terry_cloth',0.25,{color:0x9f3a36,roughness:1,normal:0.8,kinds:['diffuse','normal','rough']});
  K.towel2=pbr2('terry_cloth',0.25,{color:0x5c7fb4,roughness:1,normal:0.8,kinds:['diffuse','normal','rough']});
  K.mat=pbr2('carpet_cream',0.5,{color:0x5d6a8c,roughness:1,normal:0.8,ao:0.4});
  K.led=flat(0xfff1d6,0.5,0,{emissive:new THREE.Color(0xffe4bd),emissiveIntensity:0.9});
  K.bulb=flat(0xfff2dc,0.5,0,{emissive:new THREE.Color(0xffe2b8),emissiveIntensity:0.6,toneMapped:true});
  K.shade=flat(0x2c2c2e,0.5,0.3,{side:THREE.DoubleSide}); K.shadeIn=flat(0xf6e9d2,0.8,0,{emissive:new THREE.Color(0xffd9a6),emissiveIntensity:0.4,side:THREE.BackSide,toneMapped:true});
  K.coil=flat(0x1c1c1c,0.6,0.3); K.dripPan=flat(0xe2e4e4,0.3,0.5); K.knob=flat(0x0f0f0f,0.5,0.2);
  K.paper=flat(0xf1ede3,0.9); K.soap=flat(0x3fae5a,0.25,0,{transparent:true,opacity:0.8}); K.sponge=flat(0xf2d13d,1.0); K.spongeG=flat(0x2d7a3a,1.0);
  K.magnet=[flat(0xd9342b,0.5),flat(0x2a7fd4,0.5),flat(0xf2b134,0.5),flat(0x3aa655,0.5),flat(0x111111,0.5)];
  K.cereal=flat(0xc98f2e,0.7); K.cereal2=flat(0x8f3a2e,0.7); K.jar=flat(0xdcd3b8,0.2,0,{transparent:true,opacity:0.8}); K.lid=flat(0x8b2e2e,0.5);
  K.kid=cvMat(kidCanvas(),0.1,0.125); K.photo0=cvMat(photoCanvas(0),0.1,0.075); K.photo1=cvMat(photoCanvas(1),0.1,0.075); K.menu=cvMat(menuCanvas(),0.075,0.1);
  K.cal=cvMat(calendarCanvas(),0.25,0.35); K.board=cvMat(boardCanvas(),0.4,0.3,{rough:0.3}); K.clockG=cvMat(clockCanvas('12:47','#39d35a'),0.08,0.03,{emissive:1.2}); K.clockR=cvMat(clockCanvas('3:50','#ff5a3a'),0.08,0.03,{emissive:1.2});
  var B=L.makeBatcher(); var R=Math.PI/2;
  /* ---- geometry constants ---- */
  var SWZ=6.425, WWX=-5.425, HB=0.87, CT=0.035, TOPY=HB+CT, DB=0.6, KICK=0.1, KREC=0.05, FT=0.018, PR=0.008, STL=0.055;
  var UP0=1.45, UP1=2.2, UDEP=0.33;
  /* fb(axis, along, h, across, mat, a, y, c, ry): a box whose long side runs along the axis ('x': varies x at z=c; 'z': varies z at x=c) */
  function fb(axis,along,h,across,mat,a,y,c,ry){if(axis==='x')B.box(along,h,across,mat,a,y,c,ry||0); else B.box(across,h,along,mat,c,y,a,ry||0);}
  /* OWNER 12-09 Tuscan raised-panel front (shared kit): axis = direction the front spans; face = coordinate of the carcass face; sign = outward normal (+1/-1 along
     the other axis); a0..a1 extent along the axis, y0..y1 vertical; handle: 'v' = door with an ORB knob on the side away from `hinge` (-1 low end / +1 high end),
     'h' = drawer with an ORB bar pull, 'none' = end panel; arch = arched top field (wall cabinets). B is read at call time (the fridge block swaps it) */
  function front(axis,face,sign,a0,a1,y0,y1,o){o=o||{}; TUS.front(B,axis,face,sign,a0,a1,y0,y1,{handle:o.handle,hinge:o.hinge,hy:o.hy,hlen:o.hlen,arch:o.arch});}
  function doors(axis,face,sign,a0,a1,y0,y1,n,o){o=o||{}; var w=(a1-a0)/n; for(var i=0;i<n;i++){var s0=a0+i*w; var hinge=(n===1)?(o.hinge||-1):(i<n/2?-1:1); front(axis,face,sign,s0,s0+w,y0,y1,{handle:'v',hinge:hinge,hy:o.hy,hlen:o.hlen,arch:o.arch});}}
  function drawers(axis,face,sign,a0,a1,y0,y1,hs){var tot=0; hs.forEach(function(h){tot+=h;}); var y=y1; hs.forEach(function(h){var dh=(y1-y0)*h/tot; front(axis,face,sign,a0,a1,y-dh,y,{handle:'h',hlen:Math.min(0.16,(a1-a0)*0.4)}); y-=dh;});}
  /* base run: carcass box + toe kick; axis 'x': spans x at the south wall (front faces -z); 'z': spans z (front faces +x at the west wall, -x for the peninsula) */
  function baseRun(axis,a0,a1,back,sign,depth,top){var d=depth||DB, tp=top||HB; var c=back+sign*d/2; fb(axis,a1-a0,tp-KICK,d,K.cab,(a0+a1)/2,KICK+(tp-KICK)/2,c); fb(axis,a1-a0,KICK,d-KREC,K.kick,(a0+a1)/2,KICK/2,back+sign*(d-KREC)/2);}
  function topSlab(x0,x1,z0,z1){B.box(x1-x0,CT,z1-z0,K.top,(x0+x1)/2,HB+CT/2,(z0+z1)/2);}
  function upper(axis,a0,a1,back,sign,y0,y1,n,o){o=o||{}; var d=o.depth||UDEP; var c=back+sign*d/2; fb(axis,a1-a0,y1-y0,d,K.cab,(a0+a1)/2,(y0+y1)/2,c); var face=back+sign*d;
    if(n>0)doors(axis,face,sign,a0,a1,y0,y1,n,{hy:y0+0.14,hlen:0.11,arch:(y1-y0)>0.5});
    TUS.crown(B,axis,a0,a1,face,sign,y1,{back:d}); /* stepped Tuscan crown: frieze, glazed cove, cap */
    if(o.light!==false){fb(axis,a1-a0-0.06,0.012,0.02,K.led,(a0+a1)/2,y0-0.006,face-sign*0.04);} }
  /* ================= 1. SOUTH RUN (x -5.425..-1.5 at the south wall): corner, tray door, sink base, dishwasher, drawer stack ================= */
  var SX0=WWX, SX1=-1.5, SF=SWZ-DB; /* front face z of the south run */
  baseRun('x',SX0,-4.35,SWZ,-1); baseRun('x',-3.45,SX1,SWZ,-1); baseRun('x',-4.35,-3.45,SWZ,-1,DB,0.69); /* lower carcass under the sink bowls */
  doors('x',SF,-1,SX0,-4.825,KICK,HB,1,{hinge:-1});         /* blind corner */
  doors('x',SF,-1,-4.825,-4.5,KICK,HB,1,{hinge:1});         /* tray cabinet */
  doors('x',SF,-1,-4.5,-3.3,KICK,HB,2);                     /* sink base */
  (function(){var x0=-3.3,x1=-2.7; /* dishwasher: stainless panel, control strip, bar handle */ B.box(x1-x0-0.006,HB-KICK-0.006,0.02,K.steel,(x0+x1)/2,KICK+(HB-KICK)/2,SF-0.01); B.box(x1-x0-0.006,0.05,0.004,K.black,(x0+x1)/2,HB-0.03,SF-0.022); B.box(0.34,0.012,0.012,K.nickel,(x0+x1)/2,HB-0.09,SF-0.045); B.box(0.008,0.008,0.03,K.nickel,(x0+x1)/2-0.16,HB-0.09,SF-0.034); B.box(0.008,0.008,0.03,K.nickel,(x0+x1)/2+0.16,HB-0.09,SF-0.034); B.box(0.004,0.006,0.01,K.led,(x0+x1)/2-0.22,HB-0.03,SF-0.025);})();
  drawers('x',SF,-1,-2.7,-2.1,KICK,HB,[0.17,0.2,0.2,0.2]);
  doors('x',SF,-1,-2.1,SX1,KICK,HB,1,{hinge:1});            /* east end of the south run (against the kitchen's east wall) */
  /* ================= 2. EAST-WALL RUN (OWNER 12-09: the peninsula came out so the front-hall opening walks straight in; JOB 06 moved that opening to z 5.44..6.36, immediately inside the front door): tall pantry in the NE corner
     (z 2.57..3.17), the fridge (z 3.22..4.02, section 7, facing west), a base cabinet + counter landing (z 4.07..4.62) with a wall cabinet over it; fronts at x -2.1 ================= */
  var EWX=-1.5, NWZ=2.57, EF=EWX-DB, PZ0=4.07, PZ1=4.62, PANZ0=NWZ, PANZ1=NWZ+0.6;
  baseRun('z',PZ0,PZ1,EWX,-1); drawers('z',EF,-1,PZ0,PZ1,HB-0.17,HB,[1]); doors('z',EF,-1,PZ0,PZ1,KICK,HB-0.17,1,{hinge:1});
  front('x',PZ1,1,EF,EWX,0,HB,{handle:'none'});                                   /* raised end panel toward the opening */
  front('x',3.55,-1,WWX,WWX+DB,0,HB,{handle:'none'});                              /* west run: raised end panel at its north end (the west-end opening walks past it) */
  fb('z',PANZ1-PANZ0,UP1-KICK,DB,K.cab,(PANZ0+PANZ1)/2,KICK+(UP1-KICK)/2,EWX-DB/2); fb('z',PANZ1-PANZ0,KICK,DB-KREC,K.kick,(PANZ0+PANZ1)/2,KICK/2,EWX-(DB-KREC)/2); /* pantry carcass */
  front('z',EF,-1,PANZ0,PANZ1,KICK,1.25,{handle:'v',hinge:-1,hy:1.08}); front('z',EF,-1,PANZ0,PANZ1,1.25,UP1,{handle:'v',hinge:-1,hy:1.39,arch:true}); TUS.crown(B,'z',PANZ0,PANZ1,EF,-1,UP1,{back:DB});
  /* ================= 3. WEST RUN (z 3.55..5.825 at the west wall): drawers | range | doors (microwave over); its north end stays clear for the west-end opening ================= */
  var WF=WWX+DB; /* front face x of the west run */
  baseRun('z',5.2,SF,WWX,1); drawers('z',WF,1,5.2,SF,KICK,HB,[0.17,0.25,0.35]);
  baseRun('z',3.55,4.44,WWX,1); doors('z',WF,1,3.55,4.44,KICK,HB,2);
  /* ================= 4. COUNTER TOPS (Venetian-gold granite, OWNER 12-09 Tuscan redo) with the sink cut-out ================= */
  var SINK={x:-3.9,z:SWZ-0.32,w:0.84,d:0.48};
  topSlab(SX0,SINK.x-SINK.w/2,SF-0.025,SWZ); topSlab(SINK.x+SINK.w/2,SX1+0.025,SF-0.025,SWZ);
  topSlab(SINK.x-SINK.w/2,SINK.x+SINK.w/2,SINK.z+SINK.d/2,SWZ); topSlab(SINK.x-SINK.w/2,SINK.x+SINK.w/2,SF-0.025,SINK.z-SINK.d/2);
  topSlab(EF-0.025,EWX,PZ0,PZ1+0.03); /* east-wall counter landing */
  topSlab(WWX,WF+0.025,5.2,SF-0.025); topSlab(WWX,WF+0.025,3.51,4.44);
  /* ================= 5. SINK (double-bowl stainless drop-in) + faucet + soap + sponge + dish rack ================= */
  (function(){var sx=SINK.x, sz=SINK.z, w=SINK.w, d=SINK.d, dep=0.19, t=0.004, y=TOPY; [-1,1].forEach(function(s2){B.box(w+0.03,0.012,0.04,K.steel,sx,y+0.006,sz+s2*(d/2-0.005)); B.box(0.04,0.012,d+0.03,K.steel,sx+s2*(w/2-0.005),y+0.006,sz);}); B.box(0.03,0.012,d-0.05,K.steel,sx,y+0.006,sz); /* rim ring + centre bar */
    [-1,1].forEach(function(s){var bx=sx+s*(w/4+0.004), bw=w/2-0.03; B.box(bw,t,d-0.05,K.steelDark,bx,y-dep,sz); B.box(t,dep,d-0.05,K.steelDark,bx-bw/2,y-dep/2,sz); B.box(t,dep,d-0.05,K.steelDark,bx+bw/2,y-dep/2,sz); B.box(bw,dep,t,K.steelDark,bx,y-dep/2,sz-(d-0.05)/2); B.box(bw,dep,t,K.steelDark,bx,y-dep/2,sz+(d-0.05)/2);
      B.put(new THREE.CylinderGeometry(0.03,0.03,0.004,16),K.dark,bx,y-dep+0.004,sz); B.put(new THREE.TorusGeometry(0.03,0.004,6,16),K.chrome,bx,y-dep+0.004,sz,R,0,0);});
    B.box(0.01,dep-0.01,d-0.05,K.steel,sx,y-dep/2+0.004,sz); /* divider */
    /* faucet: deck plate, column, gooseneck arcing into the room, spout, lever */ var fz=SWZ-0.085; B.put(new THREE.CylinderGeometry(0.035,0.04,0.012,20),K.chrome,sx,y+0.018,fz); B.put(new THREE.CylinderGeometry(0.016,0.018,0.2,14),K.chrome,sx,y+0.11,fz);
    B.put(new THREE.TorusGeometry(0.11,0.012,8,20,Math.PI),K.chrome,sx,y+0.21,fz-0.11,0,R,0); B.put(new THREE.CylinderGeometry(0.011,0.011,0.05,10),K.chrome,sx,y+0.19,fz-0.22); B.put(new THREE.CylinderGeometry(0.014,0.014,0.014,10),K.chrome,sx,y+0.16,fz-0.22);
    B.put(new THREE.CylinderGeometry(0.017,0.017,0.03,12),K.chrome,sx,y+0.225,fz); B.box(0.09,0.008,0.012,K.chrome,sx+0.055,y+0.25,fz,0,0,0.25);
    /* soap pump + sponge + spray cleaner spot */ B.put(new THREE.CylinderGeometry(0.028,0.03,0.14,14),K.soap,sx+0.52,y+0.07,SWZ-0.14); B.put(new THREE.CylinderGeometry(0.012,0.012,0.05,8),K.chrome,sx+0.52,y+0.16,SWZ-0.14); B.box(0.035,0.01,0.012,K.chrome,sx+0.52-0.012,y+0.185,SWZ-0.14);
    B.box(0.1,0.03,0.07,K.sponge,sx-0.52,y+0.015,SWZ-0.2,0.3); B.box(0.1,0.012,0.07,K.spongeG,sx-0.52,y+0.036,SWZ-0.2,0.3);
    /* dish rack (east of the sink): white tray, black wire frame, 5 plates, 2 mugs, glass */ var rx=sx+0.78, rz=SWZ-0.33; B.box(0.44,0.012,0.34,K.plasticW,rx,y+0.006,rz); B.box(0.44,0.01,0.012,K.plasticW,rx,y+0.017,rz-0.165); B.box(0.44,0.01,0.012,K.plasticW,rx,y+0.017,rz+0.165);
      [-0.21,0.21].forEach(function(dx){B.box(0.006,0.16,0.006,K.black,rx+dx,y+0.09,rz-0.15); B.box(0.006,0.16,0.006,K.black,rx+dx,y+0.09,rz+0.15); B.box(0.006,0.006,0.32,K.black,rx+dx,y+0.17,rz);}); B.box(0.42,0.006,0.006,K.black,rx,y+0.17,rz-0.15); B.box(0.42,0.006,0.006,K.black,rx,y+0.17,rz+0.15);
      for(var p=0;p<5;p++){var px=rx-0.13+p*0.05; B.put(new THREE.CylinderGeometry(0.1,0.1,0.006,24),p%2?K.ceramicBlue:K.ceramic,px,y+0.115,rz+0.06,0.14,0,R); B.put(new THREE.CylinderGeometry(0.086,0.086,0.008,24),K.ceramic,px,y+0.115,rz+0.06,0.14,0,R); B.box(0.005,0.1,0.005,K.black,px+0.025,y+0.07,rz+0.14); B.box(0.005,0.1,0.005,K.black,px+0.025,y+0.07,rz-0.02);}
      B.put(new THREE.CylinderGeometry(0.038,0.035,0.085,14),K.ceramic,rx+0.12,y+0.055,rz-0.08,0,0,Math.PI); B.put(new THREE.CylinderGeometry(0.03,0.03,0.11,14),K.glassClr,rx+0.02,y+0.07,rz-0.1); B.put(new THREE.TorusGeometry(0.03,0.006,6,12),K.ceramic,rx+0.16,y+0.055,rz-0.08,0,0,R);
    /* drying towel over the sink-base door handle, kitchen mat on the floor in front of the sink */ B.box(0.28,0.42,0.016,K.towel,sx+0.12,HB-0.33,SF-0.045,0,0,0.04); B.box(0.28,0.03,0.05,K.towel,sx+0.12,HB-0.125,SF-0.04);
    B.box(0.78,0.012,0.48,K.mat,sx,0.019,SF-0.3,0.03); })();
  /* ================= 6. RANGE (freestanding electric, z 4.44..5.2 at the west wall): coils, drip pans, oven door + window + handle, backguard with knobs and a clock ================= */
  var ST={z0:4.44,z1:5.2,w:0.76,d:0.64};
  (function(){var zc=(ST.z0+ST.z1)/2, w=ST.w, d=ST.d, xc=WWX+d/2, top=0.9; B.box(d-0.02,top-0.06,w-0.02,K.white,xc,0.03+(top-0.06)/2,zc); B.box(d,0.04,w,K.steel,xc,top-0.02,zc); /* body + cooktop */
    B.box(d-0.08,0.028,w-0.08,K.black,xc+0.0,top+0.004,zc); /* black glass-look cooktop inset */
    [[-0.17,-0.19,0.085],[0.15,-0.19,0.07],[-0.17,0.19,0.07],[0.15,0.19,0.085]].forEach(function(bn){var bx=xc+bn[0], bz=zc+bn[1]; B.put(new THREE.CylinderGeometry(bn[2]+0.02,bn[2]+0.02,0.004,24),K.dripPan,bx,top+0.02,bz); [1,0.72,0.44].forEach(function(f){B.put(new THREE.TorusGeometry(bn[2]*f,0.006,6,24),K.coil,bx,top+0.024,bz,R,0,0);});});
    /* backguard */ B.box(0.08,0.2,w,K.white,WWX+0.04,top+0.1,zc); B.box(0.012,0.12,w-0.06,K.black,WWX+0.085,top+0.1,zc); B.put(L.planeG(0.08,0.03),K.clockR,WWX+0.092,top+0.12,zc,0,R,0);
    [-0.3,-0.2,0.2,0.3].forEach(function(dz){B.put(new THREE.CylinderGeometry(0.016,0.018,0.02,14),K.knob,WWX+0.095,top+0.06,zc+dz,0,0,R); B.box(0.004,0.012,0.02,K.white,WWX+0.106,top+0.06,zc+dz);});
    /* oven door with window + handle, bottom drawer */ var fx=WWX+d; B.box(0.02,0.46,w-0.03,K.white,fx-0.01,0.5,zc); B.box(0.006,0.22,w-0.26,K.glassDark,fx+0.0,0.5,zc); B.box(0.01,0.016,w-0.1,K.chrome,fx+0.045,0.72,zc); B.box(0.03,0.016,0.016,K.chrome,fx+0.02,0.72,zc-(w-0.1)/2+0.03); B.box(0.03,0.016,0.016,K.chrome,fx+0.02,0.72,zc+(w-0.1)/2-0.03);
    B.box(0.02,0.16,w-0.03,K.white,fx-0.01,0.18,zc); B.box(0.012,0.012,0.3,K.chrome,fx+0.012,0.24,zc); B.box(0.012,0.1,w,K.kick,fx-0.02,0.05,zc);
    /* dish towel hung over the oven handle */ B.box(0.02,0.3,0.26,K.towel2,fx+0.045,0.57,zc+0.15); B.box(0.045,0.02,0.26,K.towel2,fx+0.035,0.73,zc+0.15);
    col(xc,zc,d+0.06,w,0);})();
  /* ================= 7. FRIDGE (OWNER 12-09: moved off the west run so the west-end opening is clear; now on the EAST wall, z 3.22..4.02, facing west): white body,
     stainless doors, black bar handles, magnets, photos, kid's drawing, menu; cabinet over. Drawn in the old west-wall frame through B0 turned 180 deg about the
     kitchen's centre line (x (WWX+EWX)/2, z = fridge centre), so every piece lands on the east wall facing into the kitchen ================= */
  var FR={z0:3.22,z1:4.02,w:0.8,d:0.72,h:1.72};
  var B0=B; B=(function(){var px=(WWX+EWX)/2, pz=(FR.z0+FR.z1)/2; var F=new THREE.Matrix4().makeTranslation(px,0,pz).multiply(new THREE.Matrix4().makeRotationY(Math.PI)).multiply(new THREE.Matrix4().makeTranslation(-px,0,-pz)); var S={count:0};
    S.put=function(geo,mat,x,y,z,rx,ry,rz){geo.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x||0,y||0,z||0),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx||0,ry||0,rz||0)),new THREE.Vector3(1,1,1))); geo.applyMatrix4(F); return B0.put(geo,mat,0,0,0,0,0,0);};
    S.box=function(w,h,d,mat,x,y,z,ry,rx,rz,uv){return S.put(L.boxG(w,h,d,uv),mat,x,y,z,rx||0,ry||0,rz||0);}; return S;})();
  (function(){var zc=(FR.z0+FR.z1)/2, xc=WWX+FR.d/2; B.box(FR.d-0.03,FR.h,FR.w,K.white,xc,FR.h/2,zc); var fx=WWX+FR.d-0.015; var split=FR.h*0.68;
    B.box(0.03,split-0.012,FR.w-0.01,K.steel,fx+0.015,split/2,zc); B.box(0.03,FR.h-split-0.012,FR.w-0.01,K.steel,fx+0.015,split+(FR.h-split)/2,zc); B.box(0.034,0.012,FR.w-0.01,K.black,fx+0.015,split,zc);
    B.box(0.02,0.9,0.025,K.black,fx+0.055,split-0.5,zc+FR.w/2-0.07); B.box(0.02,0.36,0.025,K.black,fx+0.055,split+0.24,zc+FR.w/2-0.07); [split-0.9,split-0.1,split+0.08,split+0.4].forEach(function(y){B.box(0.03,0.02,0.02,K.black,fx+0.04,y,zc+FR.w/2-0.07);});
    B.box(0.012,0.08,FR.w,K.kick,WWX+FR.d-0.04,0.04,zc); B.box(0.02,0.012,FR.w-0.1,K.kick,WWX+FR.d-0.03,0.09,zc);
    /* door clutter (face x = fx+0.03): kid's drawing, 2 photos, takeaway menu, magnets, a shopping list */ var face=fx+0.031;
    B.put(L.planeG(0.1,0.125),K.kid,face,1.0,zc-0.12,0,R,0); B.put(L.planeG(0.1,0.075),K.photo0,face,1.3,zc+0.1,0,R,0.08); B.put(L.planeG(0.1,0.075),K.photo1,face,0.82,zc+0.14,0,R,-0.06); B.put(L.planeG(0.075,0.1),K.menu,face,1.5,zc-0.14,0,R,0.03);
    [[1.07,-0.12,0],[1.345,0.1,1],[0.86,0.14,2],[1.56,-0.14,3],[1.42,-0.22,4],[1.25,0.2,0],[0.7,-0.05,1],[0.95,0.22,3],[1.6,0.12,2]].forEach(function(m){B.put(new THREE.CylinderGeometry(0.011,0.011,0.006,12),K.magnet[m[2]],face+0.003,m[0],zc+m[1],0,0,R);});
    B.box(0.002,0.11,0.07,K.paper,face,0.6,zc-0.18); /* list */
    /* cabinet over the fridge (deep, y 1.85..2.15) */ upper('z',FR.z0,FR.z1,WWX,1,1.87,UP1,2,{depth:0.6,light:false});
    /* cereal boxes + a bottle set on top of the fridge */ B.box(0.3,0.065,0.2,K.cereal,xc+0.08,FR.h+0.0325,zc-0.2,0.12); B.box(0.28,0.11,0.13,K.paper,xc+0.1,FR.h+0.055,zc+0.15,-0.2); B.box(0.05,0.02,0.1,K.magnet[1],xc+0.26,FR.h+0.01,zc+0.2,-0.2);
    col(WWX+EWX-xc,zc,FR.d+0.08,FR.w,0);})(); B=B0; /* back to the kitchen batcher */
  /* ================= 8. UPPER CABINETS: south wall (either side of the window), west wall (drawers side, hood over the range, over the microwave) ================= */
  upper('x',SX0,-4.85,SWZ,-1,UP0,UP1,1); upper('x',-2.95,SX1,SWZ,-1,UP0,UP1,3);
  upper('z',5.2,SWZ-UDEP,WWX,1,UP0,UP1,2); upper('z',3.55,4.44,WWX,1,UP0,UP1,2);
  upper('z',PZ0,PZ1,EWX,-1,UP0,UP1,1,{light:false}); front('x',PZ1,1,EWX-UDEP,EWX,UP0,UP1,{handle:'none'}); front('x',3.55,-1,WWX,WWX+UDEP,UP0,UP1,{handle:'none'}); /* east-wall upper + raised end panels on the exposed ends */
  upper('z',ST.z0,ST.z1,WWX,1,1.8,UP1,2,{light:false});
  /* range hood under the short cabinet: stainless body, front strip with buttons, two lamp lenses */ (function(){var zc=(ST.z0+ST.z1)/2; B.box(0.48,0.13,ST.w,K.steel,WWX+0.24,1.735,zc); B.box(0.02,0.11,ST.w-0.02,K.steelDark,WWX+0.48,1.735,zc); B.box(0.006,0.03,0.2,K.black,WWX+0.492,1.73,zc+0.2); [0,1,2].forEach(function(i){B.box(0.004,0.012,0.012,K.plasticW,WWX+0.496,1.73,zc+0.13+i*0.04);});
    [-0.2,0.2].forEach(function(dz){B.put(new THREE.CylinderGeometry(0.03,0.03,0.006,16),K.led,WWX+0.3,1.667,zc+dz);}); })();
  /* ================= 9. BACKSPLASH (white subway tile, counter to the uppers; lower band under the window) + window-sill plant ================= */
  (function(){var t=0.008, y0=TOPY, y1=UP0-0.005, z=SWZ-t/2, x=WWX+t/2; var wx0=-3.9-0.7-0.035, wx1=-3.9+0.7+0.035;
    B.box(wx0-SX0,y1-y0,t,K.bs,(SX0+wx0)/2,(y0+y1)/2,z); B.box(SX1-wx1,y1-y0,t,K.bs,(wx1+SX1)/2,(y0+y1)/2,z); B.box(wx1-wx0,1.08-y0,t,K.bs,(wx0+wx1)/2,(y0+1.08)/2,z);
    B.box(t,y1-y0,SWZ-3.55,K.bs,x,(y0+y1)/2,(3.55+SWZ)/2); /* west wall from the microwave counter to the corner (behind the range too) */
    /* outlets (white duplex plates) + a small spice shelf with jars east of the window */ [[-4.95,SWZ-t],[-2.4,SWZ-t],[-3.05,SWZ-t]].forEach(function(o2){B.box(0.07,0.115,0.006,K.plasticW,o2[0],1.2,o2[1]-0.003); [1.225,1.175].forEach(function(oy){B.box(0.012,0.02,0.004,K.dark,o2[0],oy,o2[1]-0.007);});});
    [[3.75,WWX+t],[5.6,WWX+t]].forEach(function(o3){B.box(0.006,0.115,0.07,K.plasticW,o3[1]+0.003,1.2,o3[0]); [1.225,1.175].forEach(function(oy){B.box(0.004,0.02,0.012,K.dark,o3[1]+0.007,oy,o3[0]);});});
    B.box(0.5,0.018,0.09,K.cabEnd,-2.2,1.26,SWZ-0.055); [[-2.4,K.cereal2],[-2.32,K.cereal],[-2.24,K.spongeG],[-2.16,K.paper],[-2.08,K.cereal2],[-2.0,K.dark]].forEach(function(j){B.put(new THREE.CylinderGeometry(0.022,0.022,0.075,12),K.jar,j[0],1.269+0.0375,SWZ-0.055); B.put(new THREE.CylinderGeometry(0.016,0.016,0.045,10),j[1],j[0],1.269+0.0245,SWZ-0.055); B.put(new THREE.CylinderGeometry(0.023,0.023,0.012,12),K.black,j[0],1.269+0.08,SWZ-0.055);}); })();
  /* ================= 10. COUNTER CLUTTER: microwave, toaster, coffee maker, knife block, paper towels, kettle, canisters, fruit, bottles, mail ================= */
  (function(){var y=TOPY;
    /* microwave on the counter north of the range (z 3.55..4.44): black box, door window, handle, keypad, clock */ var mz=3.99, mx=WWX+0.21, mw=0.5, mh=0.3, md=0.38; B.box(md,mh,mw,K.black,mx,y+mh/2,mz); B.box(0.006,mh-0.07,mw*0.62,K.glassDark,mx+md/2+0.002,y+mh/2,mz-0.05); B.box(0.006,mh-0.1,0.012,K.steel,mx+md/2+0.006,y+mh/2,mz-0.05-mw*0.31+0.02);
      B.put(L.planeG(0.08,0.03),K.clockG,mx+md/2+0.004,y+mh-0.06,mz+0.18,0,R,0); for(var r=0;r<4;r++)for(var c=0;c<3;c++)B.box(0.004,0.014,0.016,K.dark,mx+md/2+0.004,y+0.06+r*0.035,mz+0.13+c*0.03);
      B.box(0.004,0.01,0.08,K.steelDark,mx+md/2+0.004,y+mh-0.022,mz+0.18); [-1,1].forEach(function(s){B.box(md-0.06,0.012,0.012,K.rubber,mx,y+0.006,mz+s*(mw/2-0.04));});
    /* kettle (model) + canisters south of the range (z 5.2..5.825) */ [[5.72,0.055,0.17,K.jar],[5.6,0.05,0.14,K.jar],[5.49,0.045,0.11,K.jar]].forEach(function(cj){B.put(new THREE.CylinderGeometry(cj[1],cj[1],cj[2],16),cj[3],WWX+0.16,y+cj[2]/2,cj[0]); B.put(new THREE.CylinderGeometry(cj[1]+0.003,cj[1]+0.003,0.02,16),K.lid,WWX+0.16,y+cj[2]+0.01,cj[0]); B.put(new THREE.CylinderGeometry(cj[1]-0.006,cj[1]-0.006,cj[2]*0.6,12),[K.cereal,K.paper,K.cereal2][Math.floor(cj[1]*100)%3],WWX+0.16,y+cj[2]*0.3+0.004,cj[0]);});
    /* toaster (chrome, two slots) on the south run west of the sink */ var tx=-4.75, tz=SWZ-0.3; B.box(0.28,0.18,0.17,K.chrome,tx,y+0.09,tz,0.1); B.box(0.2,0.004,0.025,K.black,tx-0.0,y+0.182,tz-0.03,0.1); B.box(0.2,0.004,0.025,K.black,tx,y+0.182,tz+0.03,0.1); B.box(0.03,0.012,0.012,K.black,tx-0.11,y+0.07,tz-0.075,0.1); B.box(0.012,0.012,0.04,K.black,tx-0.13,y+0.09,tz,0.1);
    /* coffee maker (black, glass carafe with coffee) between the dishwasher and the drawers */ var cx=-2.85, cz=SWZ-0.22; B.box(0.2,0.33,0.26,K.black,cx,y+0.165,cz); B.box(0.17,0.02,0.2,K.black,cx,y+0.01,cz-0.04); B.put(new THREE.CylinderGeometry(0.06,0.055,0.14,16),K.glassDark,cx,y+0.09,cz-0.06); B.put(new THREE.CylinderGeometry(0.055,0.05,0.06,16),K.kick,cx,y+0.05,cz-0.06); B.box(0.02,0.1,0.03,K.black,cx+0.075,y+0.1,cz-0.06); B.box(0.004,0.006,0.006,K.led,cx-0.06,y+0.24,cz-0.131); B.box(0.03,0.2,0.004,K.glassClr,cx+0.07,y+0.18,cz-0.131); B.box(0.1,0.03,0.004,K.steelDark,cx-0.03,y+0.3,cz-0.131);
    /* knife block + paper towel holder near the range on the south run corner */ B.box(0.1,0.22,0.16,K.cabEnd,-5.15,y+0.11,SWZ-0.2,0.3,0,-0.25); [0,1,2,3].forEach(function(i){B.box(0.012,0.1,0.004,K.nickel,-5.17+i*0.02,y+0.25,SWZ-0.17,0.3,0,-0.25);});
    B.put(new THREE.CylinderGeometry(0.07,0.07,0.012,20),K.nickel,-2.25,y+0.006,SWZ-0.2); B.put(new THREE.CylinderGeometry(0.01,0.01,0.3,8),K.nickel,-2.25,y+0.16,SWZ-0.2); B.put(new THREE.CylinderGeometry(0.058,0.058,0.24,20),K.paper,-2.25,y+0.14,SWZ-0.2);
    /* east-wall counter landing by the front-hall opening (OWNER 12-09 layout): mail + keys, salt + pepper (the jug, bowl + apple models land here too; the cutting
       board + fruit moved to the south run's east corner) */ B.box(0.2,0.004,0.11,K.paper,-1.9,y+0.002,4.47,0.3); B.box(0.2,0.004,0.11,K.cereal2,-1.93,y+0.006,4.49,0.15); B.put(new THREE.TorusGeometry(0.016,0.003,6,14),K.nickel,-1.97,y+0.004,4.33,R,0,0); B.box(0.05,0.006,0.016,K.nickel,-1.95,y+0.004,4.35,0.5); B.put(new THREE.CylinderGeometry(0.018,0.02,0.07,10),K.glassClr,-1.58,y+0.035,4.12); B.put(new THREE.CylinderGeometry(0.018,0.02,0.07,10),K.glassClr,-1.54,y+0.035,4.17); B.put(new THREE.CylinderGeometry(0.019,0.019,0.012,10),K.steelDark,-1.58,y+0.076,4.12); B.put(new THREE.CylinderGeometry(0.019,0.019,0.012,10),K.black,-1.54,y+0.076,4.17);
    })();
  /* ================= 11. TRASH BIN (white step can beside the pantry), wall calendar + whiteboard on the kitchen face of the north wall (OWNER 12-09 layout: the old
     spot at the west wall is now the walk-in from the west-end opening; the cat's bowls sit under the calendar) ================= */
  (function(){var bx=-2.45, bz=NWZ+0.22; B.put(new THREE.CylinderGeometry(0.16,0.15,0.62,24),K.plasticW,bx,0.31,bz); B.put(new THREE.CylinderGeometry(0.165,0.165,0.04,24),K.steelDark,bx,0.64,bz); B.put(new THREE.CylinderGeometry(0.12,0.12,0.02,20),K.steelDark,bx,0.67,bz); B.box(0.1,0.02,0.08,K.steelDark,bx,0.025,bz+0.14); col(bx,bz,0.34,0.34,0);
    var wz=NWZ; B.put(L.planeG(0.25,0.35),K.cal,-3.15,1.55,wz+0.006,0,0,0); B.put(new THREE.CylinderGeometry(0.004,0.004,0.012,8),K.nickel,-3.15,1.74,wz+0.008,R,0,0);
    B.box(0.42,0.32,0.012,K.steel,-3.85,1.5,wz+0.008); B.put(L.planeG(0.4,0.3),K.board,-3.85,1.5,wz+0.015,0,0,0); B.box(0.3,0.02,0.02,K.steel,-3.85,1.33,wz+0.012); B.box(0.08,0.012,0.012,K.magnet[1],-3.9,1.345,wz+0.02); })();
  (function(){var t=0.008, y0=TOPY, y1=UP0-0.005; B.box(t,y1-y0,PZ1-PZ0,K.bs,EWX-t/2,(y0+y1)/2,(PZ0+PZ1)/2); B.box(0.006,0.115,0.07,K.plasticW,EWX-t-0.003,1.2,4.5); [1.225,1.175].forEach(function(oy){B.box(0.004,0.02,0.012,K.dark,EWX-t-0.007,oy,4.5);});})(); /* backsplash + outlet behind the east counter */
  /* OWNER 12-09 (the kitchen is its own room): beige 12-inch ceramic tile floor, the same tile as inside the front door (photo 11), instead of the living-room carpet.
     One slab x -5.425..-1.26, z 2.33..6.425: under the walls it is hidden, so its edge only shows in the two doorways, where an oak threshold strip finishes it */
  (function(){var W=512, cv=document.createElement('canvas'); cv.width=W; cv.height=W; var c=cv.getContext('2d'); var sd=7; function rnd(){sd=(sd*9301+49297)%233280; return sd/233280;} var T=W/4;
    for(var i=0;i<4;i++)for(var j=0;j<4;j++){var b=196+rnd()*16; c.fillStyle='rgb('+Math.round(b)+','+Math.round(b*0.89)+','+Math.round(b*0.72)+')'; c.fillRect(i*T,j*T,T,T); for(var k=0;k<70;k++){c.fillStyle='rgba('+(rnd()<0.5?'125,98,62':'246,236,214')+','+(rnd()*0.13).toFixed(3)+')'; c.beginPath(); c.ellipse(i*T+rnd()*T,j*T+rnd()*T,4+rnd()*22,3+rnd()*12,rnd()*3,0,7); c.fill();}}
    c.fillStyle='#8f8068'; for(var q=0;q<=4;q++){c.fillRect(q*T-2,0,4,W); c.fillRect(0,q*T-2,W,4);}
    K.ftile=cvMat(cv,1.22,1.22,{rough:0.4}); K.ftile.map.wrapS=K.ftile.map.wrapT=THREE.RepeatWrapping; K.ftile.envMapIntensity=0.3; K.ftile.name='kit_cv_floor';
    B.box(-1.26-WWX,0.008,SWZ-2.33,K.ftile,(WWX-1.26)/2,0.009,(2.33+SWZ)/2);
    B.box(0.98,0.012,0.05,TUS.mat.wood,-4.92,0.008,2.335); B.box(0.05,0.012,0.92,TUS.mat.wood,-1.265,0.008,5.90); /* oak thresholds at the two doorways (east one moved by JOB 06) */})();
  /* ================= 12. LIGHTS: under-cabinet strips registered on the '46' plan (OWNER 12-09: the peninsula pendants came out with the peninsula; the ceiling
     fixture is centred on the kitchen room in the shell) ================= */
  function plight(color,i,dist,x,y,z){var P=new THREE.PointLight(color,i,dist,2); P.position.set(x,y,z); P.castShadow=false; P.name='int46:kitchen:light'; g.add(P); INT_LIGHTS.push({light:P,plan:'46'}); P.visible=(ctx.inside()==='46'); L.lights.push(P); pieces++; return P;}
  plight(0xffe2bd,0.2,2.4,-2.2,1.38,SWZ-0.22); plight(0xffe2bd,0.2,2.4,WWX+0.22,1.38,5.5); /* under-cabinet strips: a glow on the backsplash, not a white burn */
  plight(0xffd9a6,0.45,3.6,-2.6,2.05,4.1); /* soft fill over the east-wall run (was the peninsula pendants) */
  var statics=B.flush(g,'kitchen'); pieces+=B.count;
  /* ================= 13. COLLIDERS (floor 0): south run, east counter, pantry, west run (range/fridge/bin added above) ================= */
  col((SX0+SX1)/2,SWZ-DB/2,SX1-SX0,DB,0); col(EWX-DB/2,(PZ0+PZ1)/2+0.015,DB,PZ1-PZ0+0.03,0); col(EWX-DB/2,(PANZ0+PANZ1)/2,DB,PANZ1-PANZ0,0); col(WWX+DB/2,(3.55+SF)/2,DB,SF-3.55,0);
  /* ================= 14. GLB MODELS (game queue when present): kettle, enamel pot + pan on the range, cutting board + bananas + lemons, bottles, jug, cleaner, bowl ================= */
  var queue=ev('typeof queueGLTF==="function"?queueGLTF:null',null), mkLoader=ev('typeof createModelLoader==="function"?createModelLoader:null',null);
  var loader=(!queue&&mkLoader)?mkLoader('int46 kitchen'):null; var CACHE={}; window.__INT46.kitchenModels={loaded:0,failed:0,pending:0};
  function prep(s){s.traverse(function(o){if(o.isMesh){o.castShadow=true; o.receiveShadow=true; var ms=Array.isArray(o.material)?o.material:[o.material]; ms.forEach(function(m){if(m&&m.envMapIntensity!==undefined)m.envMapIntensity=0.25;});}});}
  function model(file,cb){var e=CACHE[file]; if(e){if(e.scene)cb(e.scene); else e.w.push(cb); return;} e=CACHE[file]={scene:null,w:[cb]}; window.__INT46.kitchenModels.pending++;
    var url=BASE+'models/'+file+'.glb'; function done(gl){var s=gl.scene; prep(s); e.scene=s; window.__INT46.kitchenModels.pending--; window.__INT46.kitchenModels.loaded++; e.w.forEach(function(w){try{w(s);}catch(err){console.error('TORLINA INT46: kitchen place failed '+file,err);}}); e.w=[];}
    if(queue){queue(url,'int46 kitchen '+file,done);} else if(loader){loader.load(url,done,undefined,function(err){window.__INT46.kitchenModels.pending--; window.__INT46.kitchenModels.failed++; console.error('TORLINA INT46: kitchen model failed '+file,err);});}}
  function place(file,x,y,z,ry,scale,o){o=o||{}; models++; model(file,function(src){var m=src.clone(); if(o.mats)m.traverse(function(n){if(n.isMesh&&n.material){var mm=Array.isArray(n.material)?n.material:[n.material]; mm.forEach(function(q,i){var r=o.mats(q,n); if(r&&r!==q){if(Array.isArray(n.material))n.material[i]=r; else n.material=r;}});}});
    m.position.set(x,y,z); m.rotation.y=ry||0; var s=scale||1; if(Array.isArray(s))m.scale.set(s[0],s[1],s[2]); else m.scale.set(s,s,s); m.name='int46:kitchen:'+file; g.add(m);});}
  var Y=TOPY;
  place('vintage_electric_kettle',WWX+0.4,Y,5.35,R-0.3);
  place('pot_enamel_01',WWX+0.32+0.15,0.924,(ST.z0+ST.z1)/2+0.19,0.4,1.25); place('brass_pan_01',WWX+0.32-0.17,0.924,(ST.z0+ST.z1)/2-0.19,-R+0.35);
  /* OWNER 12-09 layout: board + fruit on the south run's east corner, jug + bowl on the east-wall counter landing, mug by the coffee maker (the peninsula is gone) */
  place('wooden_cutting_board',-1.82,Y,6.1,0.1); place('bananas',-1.86,Y+0.08,6.12,0.2,0.9); place('lemon',-1.66,Y+0.085,5.98,0.4); place('lemon',-2.0,Y+0.085,6.24,1.6);
  place('jug_01',-1.64,Y,4.45,-0.5); place('multi_cleaner_bottle',-2.62,Y,SWZ-0.1,0.3);
  place('wooden_bowl_02',-1.92,Y,4.18,0,1.4); place('food_apple_01',-1.92,Y+0.03,4.18); place('proc_mug',-2.6,Y,6.0,2.2); place('proc_mug',WWX+0.28,Y,5.75,-0.6);
  pieces+=models;
  window.__INT46.rooms.kitchen={built:true,pieces:pieces,statics:statics.length,models:models};
  console.log('TORLINA INT46: kitchen — '+pieces+' pieces ('+statics.length+' merged meshes, '+models+' model placements)');
};
/* ================= ROOM: ENTRY + STAIRS + LEVEL-1 BATHROOM (Level-1 blueprint: front door bottom-middle of the south wall, the stairs
   right-of-centre climbing north between the hall wall and the bathroom partition, the bathroom in the SE corner behind a locked door).
   Dresses the shell's front door (kick plate, security chain), the south wall west of the door (console table with mirror, lamp, key bowl,
   coat hooks with jackets + backpack, boot tray with the shoe pile), a hall runner and a photo gallery on the stair wall, the stairs
   (nosings, stairwell gallery, big print over the foot, landing mat + plant upstairs) and the full bathroom interior (tiled wainscot, tub +
   shower curtain, vanity + mirror + light bar, toilet, towels, clutter). Local frame of SHELL46.g (world 400,0,0): south wall inner face
   z 6.425, stair wall x 2.85 (faces 2.79 / 2.91), bathroom x 4.36..5.425, z 3.66..6.425. ================= */
window.__INT46.buildEntry=function(ctx){
  var L=window.__INT46.lib; if(!L){console.warn('TORLINA INT46: entry — shell lib missing'); return;}
  var THREE=L.THREE, g=L.g, M=L.M, col=L.col, INT_LIGHTS=ctx.INT_LIGHTS, stairH=L.stairH; var pieces=0, models=0;
  function ev(s,d){try{return ctx.ev(s);}catch(e){return d;}}
  var qualityTexture=ev('typeof qualityTexture==="function"?qualityTexture:null',null);
  var BASE=(window.__INT46_BASE||'assets/int46/'); var tl=new THREE.TextureLoader();
  function tex2(set,kind,srgb,rep){var t=tl.load(BASE+'tex/'+set+'/'+kind+'.webp'); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(rep,rep);
    if(srgb){if(THREE.SRGBColorSpace!==undefined)t.colorSpace=THREE.SRGBColorSpace; else if(THREE.sRGBEncoding!==undefined)t.encoding=THREE.sRGBEncoding;}
    if(kind==='ao'&&t.channel!==undefined)t.channel=0; if(qualityTexture){try{qualityTexture(t);}catch(e){}} return t;}
  function pbr2(set,tile,o){o=o||{}; var m=new THREE.MeshStandardMaterial({color:o.color!==undefined?o.color:0xffffff,roughness:o.roughness!==undefined?o.roughness:1,metalness:o.metalness||0,name:'ent_'+set});
    (o.kinds||['diffuse','normal','rough','ao']).forEach(function(k){var t=tex2(set,k,k==='diffuse',1/tile); if(k==='diffuse')m.map=t; else if(k==='normal'){m.normalMap=t; m.normalScale=new THREE.Vector2(o.normal||0.6,o.normal||0.6);} else if(k==='rough')m.roughnessMap=t; else if(k==='ao'){m.aoMap=t; m.aoMapIntensity=o.ao!==undefined?o.ao:0.6;}});
    if(o.side)m.side=o.side; m.envMapIntensity=o.env!==undefined?o.env:0.2; return m;}
  function flat(color,rough,metal,extra){var m=new THREE.MeshStandardMaterial({color:color,roughness:rough!==undefined?rough:0.7,metalness:metal||0}); if(extra)Object.keys(extra).forEach(function(k){m[k]=extra[k];}); m.envMapIntensity=metal?0.7:0.2; return m;}
  function srgbTex(cv){var t=new THREE.CanvasTexture(cv); if(THREE.SRGBColorSpace!==undefined)t.colorSpace=THREE.SRGBColorSpace; else if(THREE.sRGBEncoding!==undefined)t.encoding=THREE.sRGBEncoding; t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping; return t;}
  function cvMat(cv,w,h,o){o=o||{}; var m=new THREE.MeshStandardMaterial({map:srgbTex(cv),roughness:o.rough!==undefined?o.rough:0.85,metalness:o.metal||0,name:'ent_cv'}); m.map.repeat.set(1/w,1/h); m.envMapIntensity=o.env!==undefined?o.env:0.1; if(o.emissive){m.emissive=new THREE.Color(0xffffff); m.emissiveMap=m.map; m.emissiveIntensity=o.emissive;} return m;}
  var R=Math.PI/2;
  /* ---- canvases: family snapshots for the frames, hall runner, mirror 'reflection', thermostat LCD, big stairwell print ---- */
  function person(c,x,y,s,shirt,skin){c.fillStyle=shirt; c.fillRect(x-7*s,y-26*s,14*s,26*s); c.fillStyle=skin||'#b98a62'; c.beginPath(); c.arc(x,y-33*s,7*s,0,7); c.fill(); c.fillStyle='#2a2a2a'; c.fillRect(x-6*s,y,5*s,16*s); c.fillRect(x+1*s,y,5*s,16*s);}
  function photoCanvas(kind){var W=256,H=192,cv=document.createElement('canvas'); cv.width=W; cv.height=H; var c=cv.getContext('2d');
    if(kind===0){ /* beach day */ var sk=c.createLinearGradient(0,0,0,100); sk.addColorStop(0,'#4f93d6'); sk.addColorStop(1,'#cfe4f3'); c.fillStyle=sk; c.fillRect(0,0,W,100); c.fillStyle='#2f6f9f'; c.fillRect(0,96,W,30); c.fillStyle='#e8d6a8'; c.fillRect(0,124,W,68);
      c.fillStyle='rgba(255,255,255,0.7)'; for(var i=0;i<6;i++)c.fillRect(i*46,118+(i%2)*3,30,3); person(c,80,150,1.4,'#d9342b'); person(c,128,146,1.6,'#f2e9c9'); person(c,176,152,1.1,'#2b4fa0','#c9956b'); c.fillStyle='#f4c542'; c.beginPath(); c.arc(214,40,16,0,7); c.fill();}
    else if(kind===1){ /* school portrait */ var bg=c.createRadialGradient(128,70,10,128,96,170); bg.addColorStop(0,'#6f8fc9'); bg.addColorStop(1,'#1e2f5a'); c.fillStyle=bg; c.fillRect(0,0,W,H);
      c.fillStyle='#8a2f2f'; c.beginPath(); c.moveTo(60,192); c.lineTo(80,118); c.lineTo(176,118); c.lineTo(196,192); c.fill(); c.fillStyle='#f0ead6'; c.fillRect(116,110,24,20); c.fillStyle='#b98a62'; c.beginPath(); c.arc(128,82,30,0,7); c.fill(); c.fillStyle='#1d1612'; c.beginPath(); c.arc(128,66,31,Math.PI,0); c.fill(); c.fillStyle='#fff'; c.fillRect(118,92,20,4);}
    else if(kind===2){ /* birthday at the table */ c.fillStyle='#d9cdb4'; c.fillRect(0,0,W,110); c.fillStyle='#8a6a48'; c.fillRect(0,110,W,82); c.fillStyle='#ffffff'; c.fillRect(0,130,W,10);
      person(c,60,112,1.3,'#4a7fb5'); person(c,120,106,1.5,'#f0e4c0'); person(c,185,112,1.3,'#c94b3a'); c.fillStyle='#f4d0dc'; c.fillRect(100,146,56,20); c.fillStyle='#fff'; for(var k=0;k<6;k++){c.fillRect(104+k*9,136,2,10); c.fillStyle='#ffd166'; c.fillRect(103+k*9,132,4,4); c.fillStyle='#fff';}
      c.fillStyle='rgba(255,230,160,0.35)'; c.fillRect(0,0,W,H);}
    else { /* the car in the driveway */ var sk2=c.createLinearGradient(0,0,0,90); sk2.addColorStop(0,'#7fb0dc'); sk2.addColorStop(1,'#dbe7ef'); c.fillStyle=sk2; c.fillRect(0,0,W,90); c.fillStyle='#4a6a3a'; c.beginPath(); c.ellipse(40,80,46,40,0,0,7); c.fill(); c.fillStyle='#b9a68a'; c.fillRect(120,40,136,60); c.fillStyle='#6b5a44'; c.fillRect(120,36,136,8); c.fillStyle='#8aa9c0'; c.fillRect(140,56,22,26); c.fillRect(190,56,22,26);
      c.fillStyle='#6d6d6d'; c.fillRect(0,100,W,92); c.fillStyle='#c0392b'; c.fillRect(60,118,136,34); c.fillRect(84,100,88,22); c.fillStyle='#2a3a4a'; c.fillRect(90,103,76,16); c.fillStyle='#111'; c.beginPath(); c.arc(88,152,14,0,7); c.arc(170,152,14,0,7); c.fill(); person(c,224,160,1.4,'#f0f0f0');}
    c.fillStyle='rgba(255,255,255,0.08)'; c.fillRect(0,0,W,H/2); return cv;}
  function runnerCanvas(){var W=256,H=768,cv=document.createElement('canvas'); cv.width=W; cv.height=H; var c=cv.getContext('2d');
    c.fillStyle='#5a2a2a'; c.fillRect(0,0,W,H); c.fillStyle='#d8c8a4'; c.fillRect(18,18,W-36,H-36); c.strokeStyle='#5a2a2a'; c.lineWidth=3; c.strokeRect(30,30,W-60,H-60); c.fillStyle='#b89a72'; c.fillRect(40,40,W-80,H-80);
    c.fillStyle='#7a3a34'; for(var y=70;y<H-60;y+=96){c.beginPath(); c.moveTo(W/2,y); c.lineTo(W/2+40,y+40); c.lineTo(W/2,y+80); c.lineTo(W/2-40,y+40); c.fill(); c.fillStyle='#d8c8a4'; c.beginPath(); c.moveTo(W/2,y+16); c.lineTo(W/2+24,y+40); c.lineTo(W/2,y+64); c.lineTo(W/2-24,y+40); c.fill(); c.fillStyle='#7a3a34';}
    var id=c.getImageData(0,0,W,H),d=id.data; for(var i=0;i<d.length;i+=4){var n=Math.random()*14-7; d[i]+=n; d[i+1]+=n; d[i+2]+=n;} c.putImageData(id,0,0);
    c.fillStyle='#e8dcc3'; for(var x=0;x<W;x+=8){c.fillRect(x,0,4,12); c.fillRect(x,H-12,4,12);} return cv;}
  function mirrorCanvas(){var cv=document.createElement('canvas'); cv.width=128; cv.height=160; var c=cv.getContext('2d'); var gr=c.createLinearGradient(0,0,0,160); gr.addColorStop(0,'#e9e4d8'); gr.addColorStop(0.55,'#d7d1c3'); gr.addColorStop(1,'#b9b2a4'); c.fillStyle=gr; c.fillRect(0,0,128,160);
    var hl=c.createRadialGradient(64,18,2,64,18,50); hl.addColorStop(0,'rgba(255,245,220,0.9)'); hl.addColorStop(1,'rgba(255,245,220,0)'); c.fillStyle=hl; c.fillRect(0,0,128,80); c.fillStyle='rgba(120,110,95,0.35)'; c.fillRect(0,150,128,10); return cv;}
  function lcdCanvas(){var cv=document.createElement('canvas'); cv.width=64; cv.height=40; var c=cv.getContext('2d'); c.fillStyle='#9fb39a'; c.fillRect(0,0,64,40); c.fillStyle='#1d2a1c'; c.font='bold 22px monospace'; c.fillText('68',12,28); c.font='bold 10px monospace'; c.fillText('HEAT',38,36); return cv;}
  function skylineCanvas(){var W=512,H=352,cv=document.createElement('canvas'); cv.width=W; cv.height=H; var c=cv.getContext('2d'); var sk=c.createLinearGradient(0,0,0,H); sk.addColorStop(0,'#0d1630'); sk.addColorStop(0.6,'#2a3b6e'); sk.addColorStop(1,'#d08a4a'); c.fillStyle=sk; c.fillRect(0,0,W,H);
    var seed=11; function rnd(){seed=(seed*9301+49297)%233280; return seed/233280;} for(var x=0;x<W;){var w=14+rnd()*30, h=60+rnd()*150; c.fillStyle='#0a0e1c'; c.fillRect(x,H-120-h,w,h+120); c.fillStyle='#ffd27a'; for(var yy=H-110-h;yy<H-130;yy+=10)for(var xx=x+3;xx<x+w-4;xx+=7)if(rnd()>0.45)c.fillRect(xx,yy,3,5); x+=w+2+rnd()*6;}
    var wa=c.createLinearGradient(0,H-120,0,H); wa.addColorStop(0,'#1b2a4a'); wa.addColorStop(1,'#0a1020'); c.fillStyle=wa; c.fillRect(0,H-120,W,120); c.fillStyle='rgba(255,200,110,0.25)'; for(var r=0;r<40;r++)c.fillRect(rnd()*W,H-118+rnd()*110,20+rnd()*40,2); return cv;}
  /* ---- materials ---- */
  var E={};
  E.oak=pbr2('oak_veneer_01',1.0,{color:0xa5805a,roughness:0.5,normal:0.4,kinds:['diffuse','normal','rough']}); E.walnut=pbr2('walnut_veneer_02',1.0,{color:0x6a4530,roughness:0.5,normal:0.4,kinds:['diffuse','normal','rough']});
  E.fleece=pbr2('polar_fleece',0.3,{color:0xa9abb0,roughness:1,normal:0.8,kinds:['normal','rough']}); E.fleeceR=pbr2('polar_fleece',0.3,{color:0xb83a34,roughness:1,normal:0.8,kinds:['normal','rough']}); E.fleeceRD=flat(0x8f2a26,0.95); E.puffer=pbr2('cotton_jersey',0.25,{color:0x202226,roughness:0.45,normal:0.4,metalness:0.08,kinds:['normal','rough']}); E.pufferD=flat(0x101114,0.5,0.05); E.fleeceD=flat(0x8a8c91,0.95);
  E.nylon=flat(0x2d55a6,0.65); E.nylonD=flat(0x1d3a78,0.65); E.rubber=flat(0x1a1a1a,0.9); E.brass=flat(0xb8954e,0.32,0.85); E.chrome=flat(0xdcdcdc,0.18,0.95); E.steel=flat(0xb9bbbd,0.35,0.85);
  E.porcelain=flat(0xf8f8f4,0.16,0); E.porcelainIn=flat(0xe9ebe8,0.2,0); E.white=flat(0xf3f3ef,0.5); E.plastic=flat(0xe8e8e4,0.45); E.dark=flat(0x26221f,0.6); E.black=flat(0x121212,0.5);
  E.tile=pbr2('long_white_tiles',1.3,{color:0xf2f2ee,roughness:0.3,normal:0.65,ao:0.5,env:0.35}); E.grout=flat(0xd8d6d0,0.8);
  E.terryB=pbr2('terry_cloth',0.3,{color:0x9cc0dc,roughness:1,normal:0.9,kinds:['normal','rough']}); E.terryC=pbr2('terry_cloth',0.3,{color:0xf2ebdc,roughness:1,normal:0.9,kinds:['normal','rough']}); E.terryG=pbr2('terry_cloth',0.3,{color:0xa8b8a8,roughness:1,normal:0.9,kinds:['normal','rough']});
  E.curtain=pbr2('cotton_jersey',0.32,{color:0xc3d7df,roughness:1,normal:0.6,kinds:['diffuse','normal','rough'],side:THREE.DoubleSide});
  E.runner=cvMat(runnerCanvas(),0.8,2.4,{rough:1}); E.runner.map.repeat.set(1/0.8,1/2.4); E.mirror=cvMat(mirrorCanvas(),0.62,0.82,{rough:0.14,metal:0.3,env:0.28}); E.lcd=cvMat(lcdCanvas(),0.06,0.04,{rough:0.4,emissive:0.4});
  E.print=cvMat(skylineCanvas(),0.92,0.64,{rough:0.6,emissive:0.12}); E.landing=cvMat(runnerCanvas(),0.65,1.0,{rough:1}); E.landing.name='ent_mat'; /* L2 landing mat: not *_cv so the z-fight guard never pulls it ahead of the L1 ceiling */
  E.carpetDark=M.carpet.clone(); E.carpetDark.color=new THREE.Color(0x9c8a74); E.carpetDark.name='ent_nosing';
  E.ceramic=flat(0x3f6673,0.3); E.paper=flat(0xf1ede3,0.9); E.mail=flat(0xe4ddc9,0.9); E.shade=flat(0xf3e6cf,0.9,0,{emissive:new THREE.Color(0xffd3a0),emissiveIntensity:0.4,side:THREE.DoubleSide,toneMapped:true}); E.bulb=flat(0xfff2dc,0.5,0,{emissive:new THREE.Color(0xffe2b8),emissiveIntensity:0.6,toneMapped:true});
  E.vbulb=flat(0xfff6e6,0.4,0,{emissive:new THREE.Color(0xfff0d2),emissiveIntensity:0.55,toneMapped:true}); E.key=flat(0xc9c2a6,0.35,0.8); E.flip=flat(0x2b6cb0,0.7); E.flip2=flat(0xe0e0e0,0.7); E.shampoo=flat(0x3f9a5a,0.4); E.shampoo2=flat(0xf4f4f0,0.4); E.soap=flat(0xd9e6f0,0.3,0,{transparent:true,opacity:0.85}); E.brush=flat(0xe44d6a,0.5); E.brush2=flat(0x4a8fd6,0.5);
  E.frameGlass=flat(0xffffff,0.05,0,{transparent:true,opacity:0.05,depthWrite:false}); E.umbrella=flat(0x14181f,0.75);
  var B=L.makeBatcher(); var CEIL1=L.H.CEIL1, L2=L.H.L2;
  /* ================= 1. FRONT DOOR extras: brass kick plate + security-chain track on the slab (door group, local frame x 0..sw from the hinge, inside = +z),
     chain + keeper on the latch-side casing, thermostat east of the door, umbrella in the corner ================= */
  (function(){var D=null; for(var i=0;i<L.doors.length;i++)if(L.doors[i].userData&&L.doors[i].userData.label==='front')D=L.doors[i]; if(!D)return;
    var sw=D.userData.w, st=0.04; var DB=L.makeBatcher(); /* OWNER 12-09 (photo 11): brass surface-mounted deadbolt (rim lock) above the silver knob at the latch edge; no kick plate, no chain */
    E.rim=flat(0x96704a,0.42,0.35); E.rimL=flat(0xb08a5c,0.38,0.4); DB.box(0.1,0.085,0.03,E.rim,sw-0.055,1.2,st/2+0.015); DB.put(new THREE.CylinderGeometry(0.024,0.024,0.012,16),E.rimL,sw-0.075,1.2,st/2+0.036,R,0,0); DB.box(0.034,0.008,0.004,E.dark,sw-0.075,1.2,st/2+0.043); DB.box(0.02,0.03,0.004,E.rimL,sw-0.03,1.22,st/2+0.031); DB.flush(D,'frontdoor'); pieces+=4;})();
  B.box(0.034,0.09,0.03,E.rimL||E.brass,1.335,1.2,6.405); /* rim-lock keeper on the latch-side jamb */
  E.alu=flat(0xcfcfcb,0.35,0.35); B.box(1.0,0.012,0.09,E.alu,1.8,0.019,6.38); for(var th=0;th<5;th++)B.box(0.004,0.002,0.004,E.dark,1.4+th*0.2,0.026,6.38); /* aluminium threshold strip + screws */
  /* (the thermostat moved to the living room's stair end wall, owner photo 17) */
  (function(){var ux=2.62; B.put(new THREE.CylinderGeometry(0.028,0.012,0.86,10),E.umbrella,ux,0.46,6.31,0.16,0,0.04); B.put(new THREE.CylinderGeometry(0.014,0.014,0.1,8),E.walnut,ux-0.005,0.94,6.385,0.16,0,0.04); B.put(new THREE.TorusGeometry(0.035,0.011,8,14,Math.PI),E.walnut,ux-0.01,1.0,6.36,0,R,0); B.put(new THREE.CylinderGeometry(0.008,0.008,0.05,6),E.steel,ux+0.003,0.02,6.24);})();
  /* ================= 2. CONSOLE TABLE on the south wall west of the door: oak top, apron, tapered legs, lower shelf; key bowl + keys, mail, lamp, photo, plant; mirror above ================= */
  var CT={x:-0.72,z:6.255,h:0.80}; /* OWNER 12-09: nudged east so it clears the new kitchen wall (east face x -1.26) */
  (function(){var x=CT.x,z=CT.z,h=CT.h; B.box(1.0,0.03,0.34,E.oak,x,h-0.015,z); B.box(0.94,0.09,0.28,E.oak,x,h-0.075,z); B.box(0.92,0.02,0.28,E.oak,x,0.22,z);
    [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(s){B.box(0.04,h-0.03,0.04,E.oak,x+s[0]*0.46,(h-0.03)/2,z+s[1]*0.13);});
    /* key bowl + keys */ B.put(new THREE.CylinderGeometry(0.095,0.07,0.045,20,1,true),E.ceramic,x,h+0.0225,z-0.03); B.put(new THREE.CylinderGeometry(0.07,0.07,0.006,20),E.ceramic,x,h+0.003,z-0.03); B.put(new THREE.CylinderGeometry(0.08,0.08,0.006,20),E.dark,x,h+0.03,z-0.03);
    [[0.02,0.01,0.3],[-0.03,0.0,1.2],[0.0,-0.03,2.4]].forEach(function(k){B.box(0.055,0.004,0.016,E.key,x+k[0],h+0.036,z-0.03+k[1],k[2]); B.put(new THREE.TorusGeometry(0.012,0.003,6,12),E.steel,x+k[0]-0.03*Math.cos(k[2]),h+0.036,z-0.03+k[1]+0.03*Math.sin(k[2]),R,0,0);});
    /* mail + a flyer */ [[0.0,0.2,0.0],[0.015,0.22,0.08],[-0.01,0.19,-0.1]].forEach(function(e,i){B.box(0.23,0.004,0.11,i===1?E.paper:E.mail,x+0.25+e[0],h+0.003+i*0.004,z+0.03,e[2]);});
    /* table lamp (west end) */ var lx=x-0.38, lz=z-0.02; B.put(new THREE.CylinderGeometry(0.07,0.08,0.02,20),E.brass,lx,h+0.01,lz); B.put(new THREE.CylinderGeometry(0.045,0.06,0.2,20),E.ceramic,lx,h+0.12,lz); B.put(new THREE.CylinderGeometry(0.008,0.008,0.16,8),E.brass,lx,h+0.3,lz); B.put(new THREE.SphereGeometry(0.028,10,8),E.bulb,lx,h+0.4,lz); B.put(new THREE.CylinderGeometry(0.1,0.14,0.2,24,1,true),E.shade,lx,h+0.42,lz);
    col(x,z,1.02,0.36,0);
    /* mirror above (walnut frame + reflection plane facing north) */ B.box(0.72,0.92,0.03,E.walnut,x,1.52,6.41); B.box(0.68,0.88,0.004,E.dark,x,1.52,6.40); B.put(L.planeG(0.62,0.82),E.mirror,x,1.52,6.393,0,Math.PI,0);})();
  /* ================= 3. COAT HOOKS (oak rail, 4 hooks) with a grey hoodie, a black puffer, a kid's backpack; boot tray with the shoe pile below ================= */
  (function(){var rz=6.414, ry=1.62; B.box(0.98,0.07,0.022,E.oak,0.64,ry,rz); [0.22,0.5,0.78,1.06].forEach(function(hx){B.box(0.012,0.014,0.06,E.steel,hx,ry-0.005,rz-0.04); B.box(0.012,0.04,0.012,E.steel,hx,ry+0.012,rz-0.064);});
    /* heather-grey hoodie on the first hook + black puffer on the second: draped garments (lathe bodies, sleeves, hood / collar + quilting), not slabs */
    L.garment(B.put,E.fleece,0.26,1.605,6.41,Math.PI,{kind:'hoodie',len:0.62,w:0.36,mat2:E.fleeceD});
    L.garment(B.put,E.puffer,0.58,1.605,6.40,Math.PI,{kind:'jacket',len:0.66,w:0.42,dep:0.5,sag:0.08,mat2:E.pufferD});
    /* kid's navy backpack: rounded top, front pocket, straps, handle */ var bx=1.0, bz=6.335; B.box(0.26,0.3,0.13,E.nylon,bx,1.3,bz); B.put(new THREE.CylinderGeometry(0.065,0.065,0.26,14),E.nylon,bx,1.45,bz,0,0,R); B.box(0.26,0.1,0.13,E.nylon,bx,1.42,bz); B.box(0.18,0.14,0.04,E.nylonD,bx,1.24,bz-0.08); B.box(0.26,0.07,0.135,E.nylonD,bx,1.18,bz);
    B.box(0.05,0.3,0.015,E.nylonD,bx-0.075,1.25,bz+0.073); B.box(0.05,0.3,0.015,E.nylonD,bx+0.075,1.25,bz+0.073); B.put(new THREE.TorusGeometry(0.035,0.007,6,12),E.nylonD,bx,1.53,bz,0,0,0); B.box(0.03,0.02,0.01,E.steel,bx+0.06,1.37,bz-0.07);
    /* boot tray + flip-flops; the models land on it later */ B.box(0.95,0.014,0.46,E.rubber,0.62,0.012,6.18); B.box(0.91,0.006,0.42,E.dark,0.62,0.02,6.18);
    [[0.78,6.0,0.3],[0.86,6.03,0.2]].forEach(function(f,i){B.put(new THREE.CylinderGeometry(0.045,0.045,0.012,14),i?E.flip2:E.flip,f[0],0.026,f[1],0,f[2],0); B.put(new THREE.SphereGeometry(0.03,8,6),i?E.flip2:E.flip,f[0],0.026,f[1]-0.05);});})();
  /* ================= 4. HALL RUNNER + photo gallery on the hall side of the stair wall (x 2.79, facing west) ================= */
  B.box(0.8,0.012,2.4,E.runner,1.9,0.011,3.5);
  /* OWNER 12-09 (photo 11): beige 12-inch ceramic tile inside the front door (x 0.98..2.785, z 5.0..6.425), grout lines, mottled glaze */
  (function(){function tileCanvas(){var W=512,cv=document.createElement('canvas'); cv.width=W; cv.height=W; var c=cv.getContext('2d'); var sd=5; function rnd(){sd=(sd*9301+49297)%233280; return sd/233280;} var T=W/4;
    for(var i=0;i<4;i++)for(var j=0;j<4;j++){var b=196+rnd()*16; c.fillStyle='rgb('+Math.round(b)+','+Math.round(b*0.89)+','+Math.round(b*0.72)+')'; c.fillRect(i*T,j*T,T,T); for(var k=0;k<70;k++){c.fillStyle='rgba('+(rnd()<0.5?'125,98,62':'246,236,214')+','+(rnd()*0.13).toFixed(3)+')'; c.beginPath(); c.ellipse(i*T+rnd()*T,j*T+rnd()*T,4+rnd()*22,3+rnd()*12,rnd()*3,0,7); c.fill();}}
    c.fillStyle='#8f8068'; for(var q=0;q<=4;q++){c.fillRect(q*T-2,0,4,W); c.fillRect(0,q*T-2,W,4);} return cv;}
    E.ftile=cvMat(tileCanvas(),1.22,1.22,{rough:0.4,env:0.3}); E.ftile.map.wrapS=E.ftile.map.wrapT=THREE.RepeatWrapping; E.ftile.name='ent_cv_tile'; B.box(1.805,0.008,1.425,E.ftile,1.8825,0.009,5.7125);})();
  /* ================= 5. STAIRS: carpet nosings, stairwell gallery (east face of the stair wall), big framed print over the foot (south wall, upstairs), landing mat upstairs ================= */
  (function(){var NST=13, RISE=2.44/NST, RUN=0.37; for(var si=0;si<NST;si++){var topY=(si+1)*RISE, zc=5.05-si*RUN; B.box(1.3,0.016,0.04,E.carpetDark,3.55,topY+0.004,zc+0.18);}
    /* big print: walnut frame + night skyline on the stairwell south wall above the L1 ceiling, facing north (down the stairs) */ B.box(1.0,0.72,0.035,E.walnut,3.55,3.42,5.2225); B.box(0.96,0.68,0.01,E.paper,3.55,3.42,5.202); B.put(L.planeG(0.92,0.64),E.print,3.55,3.42,5.196,0,Math.PI,0);
    /* landing mat at the top of the stairs */ B.box(0.65,0.012,1.0,E.landing,3.55,L2+0.011,-0.2);})();
  /* ================= 6. STAIR-FOOT VESTIBULE: chrome 2-tier shoe rack on the south wall ================= */
  (function(){var rz=6.414; B.box(0.5,0.06,0.02,E.oak,3.55,1.5,rz); [3.4,3.7].forEach(function(hx){B.box(0.012,0.014,0.05,E.steel,hx,1.495,rz-0.035); B.box(0.012,0.035,0.012,E.steel,hx,1.51,rz-0.055);});
    L.garment(B.put,E.fleeceR,3.42,1.49,6.405,Math.PI,{kind:'hoodie',len:0.5,w:0.3,mat2:E.fleeceRD}); /* kid's red hoodie on the first hook of the shoe-rack rail */
    B.put(new THREE.SphereGeometry(0.09,12,8,0,Math.PI*2,0,Math.PI*0.5),E.nylonD,3.72,1.42,6.37,0.9,0,0); B.box(0.12,0.01,0.09,E.nylonD,3.72,1.4,6.3,0,0.2,0); /* cap on the second hook */
    B.box(0.5,0.012,0.4,E.rubber,3.55,0.011,6.22);})();
  /* ================= 7. BATHROOM (x 4.36..5.425, z 3.66..6.425): tiled wainscot, tub alcove, shower curtain, vanity + mirror + light bar, toilet, towels, clutter ================= */
  var BX0=4.36, BX1=5.425, BZ0=3.66, BZ1=6.425, TUBZ=4.40; var TT=0.009;
  (function(){function tileX(z,x0,x1,y1,sg){B.box(x1-x0,y1,TT,E.tile,(x0+x1)/2,y1/2,z+sg*TT/2,0,0,0,{ax:'x',uo:x0,vo:0}); B.box(x1-x0,0.03,TT+0.01,E.grout,(x0+x1)/2,y1+0.015,z+sg*(TT+0.01)/2);}
    function tileZ(x,z0,z1,y1,sg){B.box(TT,y1,z1-z0,E.tile,x+sg*TT/2,y1/2,(z0+z1)/2,0,0,0,{ax:'z',uo:z0,vo:0}); B.box(TT+0.01,0.03,z1-z0,E.grout,x+sg*(TT+0.01)/2,y1+0.015,(z0+z1)/2);}
    tileX(BZ0,BX0,BX1,2.0,1); tileX(BZ1,BX0,BX1,1.2,-1);                                   /* north (alcove, full height) + south (window above) */
    tileZ(BX1,BZ0,TUBZ,2.0,-1); tileZ(BX1,TUBZ,BZ1,1.0,-1);                                /* east */
    tileZ(BX0,BZ0,TUBZ,2.0,1); tileZ(BX0,TUBZ,4.62,1.2,1); tileZ(BX0,5.58,BZ1,1.2,1);      /* west, around the door casing */
    /* tub: apron, back, ends, basin floor, rim strips; faucet, shower riser + head; drain */ var x0=BX0+0.01, x1=BX1-0.01, z0=BZ0+0.01, z1=TUBZ-0.01, H=0.55, t=0.06, cx=(x0+x1)/2, cz=(z0+z1)/2;
    B.box(x1-x0,H,t,E.porcelain,cx,H/2,z1-t/2); B.box(x1-x0,H,t,E.porcelainIn,cx,H/2,z0+t/2); B.box(t,H,z1-z0,E.porcelainIn,x0+t/2,H/2,cz); B.box(t,H,z1-z0,E.porcelainIn,x1-t/2,H/2,cz); B.box(x1-x0-2*t,0.05,z1-z0-2*t,E.porcelainIn,cx,0.025,cz);
    B.box(x1-x0+0.02,0.025,0.08,E.porcelain,cx,H+0.0125,z1-0.03); B.box(x1-x0+0.02,0.025,0.08,E.porcelain,cx,H+0.0125,z0+0.03); B.box(0.08,0.025,z1-z0,E.porcelain,x0+0.03,H+0.0125,cz); B.box(0.08,0.025,z1-z0,E.porcelain,x1-0.03,H+0.0125,cz);
    B.put(new THREE.CylinderGeometry(0.03,0.03,0.006,14),E.chrome,x1-0.2,0.052,cz); /* drain */
    B.box(0.15,0.035,0.035,E.chrome,x1-0.075,0.66,cz); B.put(new THREE.CylinderGeometry(0.03,0.03,0.03,14),E.chrome,x1-0.015,0.82,cz-0.12,0,0,R); B.put(new THREE.CylinderGeometry(0.03,0.03,0.03,14),E.chrome,x1-0.015,0.82,cz+0.12,0,0,R);
    B.put(new THREE.CylinderGeometry(0.012,0.012,1.1,8),E.chrome,x1-0.012,1.4,cz); B.box(0.26,0.024,0.024,E.chrome,x1-0.13,1.95,cz); B.put(new THREE.CylinderGeometry(0.065,0.05,0.035,16),E.chrome,x1-0.26,1.92,cz,0.5,0,0.4);
    /* curtain rod + rings + gathered curtain hung on the alcove line */ B.put(new THREE.CylinderGeometry(0.013,0.013,BX1-BX0-0.02,10),E.chrome,(BX0+BX1)/2,1.98,TUBZ+0.02,0,0,R); for(var r=0;r<12;r++)B.put(new THREE.TorusGeometry(0.022,0.004,6,12),E.chrome,BX1-0.05-r*0.075,1.98,TUBZ+0.02,0,R,0);
    var cw=0.88, ch=1.74, cg=new THREE.PlaneGeometry(cw,ch,16,1); var pos=cg.attributes.position; for(var i=0;i<pos.count;i++){var u=pos.getX(i)/cw+0.5; pos.setZ(i,Math.sin(u*Math.PI*8)*0.035);} cg.computeVertexNormals(); var uv=cg.attributes.uv; for(var k=0;k<uv.count;k++)uv.setXY(k,uv.getX(k)*cw,uv.getY(k)*ch);
    B.put(cg,E.curtain,BX1-0.03-cw/2,1.96-ch/2,TUBZ+0.045,0,0,0);
    /* shampoo bottles + rubber duck spot on the back rim */ B.put(new THREE.CylinderGeometry(0.03,0.03,0.19,12),E.shampoo,x1-0.14,H+0.025+0.095,z0+0.035); B.put(new THREE.CylinderGeometry(0.025,0.025,0.16,12),E.shampoo2,x1-0.22,H+0.025+0.08,z0+0.035); B.put(new THREE.CylinderGeometry(0.012,0.012,0.02,8),E.dark,x1-0.14,H+0.025+0.2,z0+0.035);
    /* bath mat in front of the tub */ B.box(0.46,0.014,0.4,E.terryB,4.6,0.012,4.64);
    /* mirror over the vanity (east wall) + 3-bulb light bar; towel ring + hand towel */ B.box(0.012,0.8,0.68,E.mirror,BX1-0.012,1.48,4.95); B.box(0.006,0.84,0.72,E.chrome,BX1-0.006,1.48,4.95);
    B.box(0.09,0.06,0.52,E.chrome,BX1-0.045,1.96,4.95); [4.78,4.95,5.12].forEach(function(z){B.put(new THREE.SphereGeometry(0.036,12,10),E.vbulb,BX1-0.07,1.905,z);});
    B.put(new THREE.TorusGeometry(0.075,0.008,8,20),E.chrome,BX1-0.03,1.12,5.5,0,R,0); B.box(0.03,0.32,0.15,E.terryC,BX1-0.04,0.96,5.5); B.box(0.028,0.1,0.15,E.terryC,BX1-0.06,1.1,5.5,0,0,0.3);
    /* counter clutter (vanity top y 0.84 at x 4.86..5.42, z 4.54..5.36; basin centre 5.15,4.95) */ B.put(new THREE.CylinderGeometry(0.035,0.03,0.09,14),E.plastic,5.02,0.885,4.64); B.put(new THREE.CylinderGeometry(0.006,0.006,0.19,6),E.brush,5.03,0.95,4.63,0.25,0,0.2); B.put(new THREE.CylinderGeometry(0.006,0.006,0.19,6),E.brush2,5.01,0.95,4.65,-0.2,0,-0.25);
    B.put(new THREE.CylinderGeometry(0.03,0.032,0.13,14),E.soap,5.28,0.905,5.27); B.put(new THREE.CylinderGeometry(0.008,0.008,0.05,8),E.chrome,5.28,0.995,5.27); B.box(0.045,0.012,0.012,E.chrome,5.265,1.02,5.27); B.box(0.1,0.025,0.07,E.terryC,4.93,0.853,5.3,0.2);
    /* towel bar on the west wall south of the door + folded blue towel; TP holder + roll on the south wall; shelf over the toilet with towels; fan grille */
    B.put(new THREE.CylinderGeometry(0.01,0.01,0.56,8),E.chrome,BX0+0.05,1.3,5.98,R,0,0); [5.72,6.24].forEach(function(z){B.box(0.05,0.03,0.03,E.chrome,BX0+0.025,1.3,z);}); B.box(0.035,0.5,0.42,E.terryB,BX0+0.078,1.05,5.98); B.box(0.03,0.42,0.4,E.terryB,BX0+0.035,1.09,5.98); B.put(new THREE.CylinderGeometry(0.036,0.036,0.42,12),E.terryB,BX0+0.057,1.3,5.98,R,0,0); B.put(new THREE.CylinderGeometry(0.018,0.018,0.42,10),E.terryB,BX0+0.078,0.8,5.98,R,0,0);
    B.box(0.14,0.03,0.03,E.chrome,4.72,0.7,BZ1-0.015); B.put(new THREE.CylinderGeometry(0.056,0.056,0.1,16),E.paper,4.72,0.7,BZ1-0.075,0,0,R); B.put(new THREE.CylinderGeometry(0.006,0.006,0.16,6),E.chrome,4.72,0.7,BZ1-0.075,0,0,R); B.box(0.1,0.1,0.004,E.paper,4.72,0.63,BZ1-0.13);
    B.box(0.2,0.02,0.5,E.white,BX1-0.1,1.5,5.78); [5.6,5.96].forEach(function(z){B.box(0.16,0.08,0.02,E.white,BX1-0.08,1.45,z,0,0,0); }); B.box(0.16,0.07,0.3,E.terryC,BX1-0.09,1.545,5.68); B.box(0.16,0.07,0.3,E.terryG,BX1-0.09,1.615,5.68); B.box(0.15,0.06,0.28,E.terryB,BX1-0.09,1.68,5.68); B.put(new THREE.CylinderGeometry(0.035,0.035,0.3,12),E.terryC,BX1-0.17,1.545,5.68,R,0,0); B.put(new THREE.CylinderGeometry(0.035,0.035,0.3,12),E.terryG,BX1-0.17,1.615,5.68,R,0,0); B.put(new THREE.CylinderGeometry(0.03,0.03,0.28,12),E.terryB,BX1-0.165,1.68,5.68,R,0,0);
    B.box(0.26,0.012,0.26,E.white,4.62,CEIL1-0.006,4.2); for(var s=0;s<6;s++)B.box(0.2,0.004,0.012,E.dark,4.62,CEIL1-0.013,4.11+s*0.036);
    /* toilet (procedural: tank + lid + flush lever, elliptical bowl, seat + lid, foot) under the window end, tank to the east wall */
    L.toilet(B.put,{porcelain:E.porcelain,seat:E.white,chrome:E.chrome},BX1-0.40,0,5.78,-R); /* shared two-piece toilet: tank to the east wall, bowl toward the room */
    /* small bin in the SW corner */ B.put(new THREE.CylinderGeometry(0.095,0.085,0.26,18),E.plastic,4.49,0.13,6.3); B.put(new THREE.TorusGeometry(0.095,0.006,6,18),E.dark,4.49,0.26,6.3,R,0,0);
    col(4.89,4.03,1.06,0.74,0); col(5.14,4.95,0.56,0.84,0); col(5.1,5.78,0.66,0.5,0);})();
  /* OWNER 12-09 (Tuscan cabinets): the L1 vanity is built from the shared Tuscan kit instead of the old white GLB: chestnut carcass, false drawer + two raised-panel
     doors facing the door (x 4.88), ORB knobs/pull, Venetian-gold top (y 0.80..0.84, x 4.86..5.415, z 4.54..5.36) with an oval undermount basin at (5.15, 4.95) */
  (function(){var T=window.__INT46.tuscan(L), vx0=4.88, vx1=BX1-0.012, z0=4.56, z1=5.34, top=0.80, kick=0.09, zc=(z0+z1)/2;
    var yo=top-0.16; B.box(vx1-vx0,yo-kick,z1-z0,T.mat.wood,(vx0+vx1)/2,kick+(yo-kick)/2,zc); B.box(vx1-vx0-0.05,kick,z1-z0-0.02,E.dark,(vx0+vx1)/2+0.025,kick/2,zc); /* lower carcass, open above so the basin shows */
    [z0+0.009,z1-0.009].forEach(function(z){B.box(vx1-vx0,top-yo,0.018,T.mat.wood,(vx0+vx1)/2,(yo+top)/2,z);}); B.box(0.018,top-yo,z1-z0,T.mat.wood,vx1-0.009,(yo+top)/2,zc); /* sides + back up to the top */
    T.front(B,'z',vx0,-1,z0,z1,top-0.15,top,{handle:'h',hlen:0.1}); T.front(B,'z',vx0,-1,z0,zc,kick,top-0.15,{hinge:-1,hy:top-0.27}); T.front(B,'z',vx0,-1,zc,z1,kick,top-0.15,{hinge:1,hy:top-0.27});
    T.slab(B,4.86,BX1-0.01,4.54,5.36,top,0.04,{x:5.15,z:4.95,rx:0.165,rz:0.215});
    var bw=new THREE.SphereGeometry(0.2,22,12,0,Math.PI*2,Math.PI/2,Math.PI/2); bw.scale(0.84,0.55,1.09); B.put(bw,T.mat.basin,5.15,top+0.036,4.95); B.put(new THREE.CylinderGeometry(0.018,0.018,0.004,12),E.chrome,5.15,top+0.036-0.108,4.95);
    var fx=5.35; B.put(new THREE.CylinderGeometry(0.03,0.032,0.012,16),E.chrome,fx,top+0.046,4.95); B.put(new THREE.CylinderGeometry(0.014,0.016,0.15,12),E.chrome,fx,top+0.115,4.95); B.put(new THREE.CylinderGeometry(0.01,0.01,0.13,10),E.chrome,fx-0.06,top+0.185,4.95,0,0,R); B.put(new THREE.CylinderGeometry(0.011,0.009,0.03,10),E.chrome,fx-0.12,top+0.17,4.95);
    B.box(0.012,0.012,0.07,E.chrome,fx+0.005,top+0.2,4.95,0,0,0.35); })();
  var statics=B.flush(g,'entry'); pieces+=B.count;
  /* ================= 8. LIGHTS on the '46' plan: console lamp, vanity bar + bathroom fill ================= */
  function plight(color,i,dist,x,y,z){var P=new THREE.PointLight(color,i,dist,2); P.position.set(x,y,z); P.castShadow=false; P.name='int46:entry:light'; g.add(P); INT_LIGHTS.push({light:P,plan:'46'}); P.visible=(ctx.inside()==='46'); L.lights.push(P); pieces++; return P;}
  plight(0xffd2a0,0.3,3.0,CT.x-0.38,CT.h+0.48,CT.z-0.02); plight(0xfff0d8,0.35,3.0,BX1-0.5,1.75,4.95); plight(0xffe6c8,0.45,3.6,4.8,2.2,5.35);
  /* ================= 9. GLB MODELS (game queue when present): shoes, boots, baskets, frames with family photos, plants, toilet + vanity, plunger, duck ================= */
  var queue=ev('typeof queueGLTF==="function"?queueGLTF:null',null), mkLoader=ev('typeof createModelLoader==="function"?createModelLoader:null',null);
  var loader=(!queue&&mkLoader)?mkLoader('int46 entry'):null; var CACHE={}; window.__INT46.entryModels={loaded:0,failed:0,pending:0};
  function prep(s){s.traverse(function(o){if(o.isMesh){o.castShadow=true; o.receiveShadow=true; var ms=Array.isArray(o.material)?o.material:[o.material]; ms.forEach(function(m){if(m&&m.envMapIntensity!==undefined)m.envMapIntensity=0.25;});}});}
  function model(file,cb){var e=CACHE[file]; if(e){if(e.scene)cb(e.scene); else e.w.push(cb); return;} e=CACHE[file]={scene:null,w:[cb]}; window.__INT46.entryModels.pending++;
    var url=BASE+'models/'+file+'.glb'; function done(gl){var s=gl.scene; prep(s); e.scene=s; window.__INT46.entryModels.pending--; window.__INT46.entryModels.loaded++; e.w.forEach(function(w){try{w(s);}catch(err){console.error('TORLINA INT46: entry place failed '+file,err);}}); e.w=[];}
    if(queue){queue(url,'int46 entry '+file,done);} else if(loader){loader.load(url,done,undefined,function(err){window.__INT46.entryModels.pending--; window.__INT46.entryModels.failed++; console.error('TORLINA INT46: entry model failed '+file,err);});}}
  function place(file,x,y,z,ry,scale,o){o=o||{}; models++; model(file,function(src){var m=src.clone(); if(o.mats)m.traverse(function(n){if(n.isMesh&&n.material){var mm=Array.isArray(n.material)?n.material:[n.material]; mm.forEach(function(q,i){var r=o.mats(q,n); if(r&&r!==q){if(Array.isArray(n.material))n.material[i]=r; else n.material=r;}});}});
    m.position.set(x,y,z); m.rotation.y=ry||0; var s=scale||1; if(Array.isArray(s))m.scale.set(s[0],s[1],s[2]); else m.scale.set(s,s,s); m.name='int46:entry:'+file; g.add(m);});}
  function recolor(map){return function(q){var n=(q.name||'').toLowerCase(); for(var k in map)if(n.indexOf(k)>=0){var r=q.clone(); r.color=new THREE.Color(map[k]); return r;} return null;};}
  function photoFix(k){return function(q){var n=q.name||''; if(/glass/i.test(n))return E.frameGlass; if(/artwork|canvas/i.test(n)){var r=new THREE.MeshStandardMaterial({map:srgbTex(photoCanvas(k)),roughness:0.6,metalness:0,name:'ent_photo'+k}); r.map.flipY=false; r.envMapIntensity=0.1; return r;} return null;};}
  /* shoe pile on the boot tray + a kicked-off pair by the mat; the vestibule rack */
  place('rubber_boots',0.2,0.02,6.2,0.15,0.85); place('proc_sneaker_pair',0.78,0.02,6.27,0.25); place('proc_sneaker_pair',1.0,0.02,6.1,-0.4,1,{mats:recolor({white:0xc0392b})});
  place('proc_sneaker_pair',1.12,0.013,5.72,0.7,1,{mats:recolor({white:0x2b2b2b,darkgrey:0xd0d0d0})});
  place('proc_sneaker_pair',3.4,0.02,6.24,0.3,0.95,{mats:recolor({white:0x3b5fa8})}); place('proc_sneaker_pair',3.7,0.02,6.2,-0.35,0.95,{mats:recolor({white:0xe8e2d2,darkgrey:0x8a5a3a})});
  place('wicker_basket_02',CT.x-0.12,0.23,CT.z,0.2); place('standing_picture_frame_01',CT.x-0.08,CT.h,CT.z+0.06,Math.PI+0.25,1,{mats:photoFix(1)}); place('potted_plant_04',CT.x+0.42,CT.h,CT.z+0.04);
  /* hall gallery (west face of the stair wall) + stairwell gallery (east face, rising with the stairs) */
  place('hanging_picture_frame_02',2.79-0.0185,1.55,1.7,-R,1,{mats:photoFix(0)}); place('fancy_picture_frame_01',2.79-0.012,1.55,2.75,-R,1,{mats:photoFix(1)}); place('hanging_picture_frame_01',2.79-0.01,1.58,3.85,-R,1,{mats:photoFix(2)});
  [[4.55,'fancy_picture_frame_01',3,0.012],[3.65,'hanging_picture_frame_02',0,0.0185],[2.75,'fancy_picture_frame_01',2,0.012],[1.85,'hanging_picture_frame_02',3,0.0185]].forEach(function(p){place(p[1],2.91+p[3],stairH(p[0])+1.6,p[0],R,1,{mats:photoFix(p[2])});});
  /* OWNER (12-08 16:35 UTC): "remove the hallway plant" — the landing plant at the east end of the L2 hall was removed too; no plants in the upstairs hallway. */
  /* bathroom fixtures: vanity opposite the door (back to the east wall), toilet under the window end, plunger, duck on the tub rim, basket on the shelf */
  /* (OWNER 12-09: the vanity is procedural now, Tuscan kit, built before the flush above) */ place('hanging_picture_frame_02',BX0+0.018,1.85,5.98,R,0.6,{mats:photoFix(0)}); place('plunger',5.3,0,6.3); place('rubber_duck_toy',4.5,0.575,3.73,0.6,0.8); place('wicker_basket_02',BX1-0.12,1.51,5.96,R,0.7);
  pieces+=models;
  window.__INT46.rooms.entry={built:true,pieces:pieces,statics:statics.length,models:models};
  console.log('TORLINA INT46: entry + stairs + L1 bathroom — '+pieces+' pieces ('+statics.length+' merged meshes, '+models+' model placements)');
};
/* ================= ROOM: JOSIAH'S ROOM + LEVEL-2 HALLWAY (Level-2 blueprint: hallway across the middle with the four doors; Josiah's
   room top-left = NW corner of the upper floor: bunk bed in the NW corner, WHITE desk + PC on the west wall under the window, WOOD
   dresser in the NE corner (WIC_POS — the clothing point, interaction radius 2.2 m), small table by the door, TV on the east wall shared
   with Zeph's room, posters, sneaker boxes). Local frame of SHELL46.g: room x -5.425..-1.66, z -6.425..-1.26, floor y 2.44 (L2),
   ceiling 4.90. OWNER 12-09: no hallway any more: his door is on the EAST wall (z -2.25..-1.35) onto the square LANDING (x -1.54..2.54, z -2.54..0.84,
   + the stair bay x 2.54..4.24, z -1.14..0.42); Caesar (his little brother) shares the room and sleeps on the TOP BUNK. ================= */
window.__INT46.buildJosiah=function(ctx){
  var L=window.__INT46.lib; if(!L){console.warn('TORLINA INT46: josiah — shell lib missing'); return;}
  var THREE=L.THREE, g=L.g, M=L.M, col=L.col, INT_LIGHTS=ctx.INT_LIGHTS; var pieces=0, models=0;
  function ev(s,d){try{return ctx.ev(s);}catch(e){return d;}}
  var qualityTexture=ev('typeof qualityTexture==="function"?qualityTexture:null',null);
  var BASE=(window.__INT46_BASE||'assets/int46/'); var tl=new THREE.TextureLoader();
  function tex2(set,kind,srgb,rep){var t=tl.load(BASE+'tex/'+set+'/'+kind+'.webp'); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(rep,rep);
    if(srgb){if(THREE.SRGBColorSpace!==undefined)t.colorSpace=THREE.SRGBColorSpace; else if(THREE.sRGBEncoding!==undefined)t.encoding=THREE.sRGBEncoding;}
    if(kind==='ao'&&t.channel!==undefined)t.channel=0; if(qualityTexture){try{qualityTexture(t);}catch(e){}} return t;}
  function pbr2(set,tile,o){o=o||{}; var m=new THREE.MeshStandardMaterial({color:o.color!==undefined?o.color:0xffffff,roughness:o.roughness!==undefined?o.roughness:1,metalness:o.metalness||0,name:'jos_'+set});
    (o.kinds||['diffuse','normal','rough','ao']).forEach(function(k){var t=tex2(set,k,k==='diffuse',1/tile); if(k==='diffuse')m.map=t; else if(k==='normal'){m.normalMap=t; m.normalScale=new THREE.Vector2(o.normal||0.6,o.normal||0.6);} else if(k==='rough')m.roughnessMap=t; else if(k==='ao'){m.aoMap=t; m.aoMapIntensity=o.ao!==undefined?o.ao:0.6;}});
    if(o.side)m.side=o.side; m.envMapIntensity=o.env!==undefined?o.env:0.2; return m;}
  function flat(color,rough,metal,extra){var m=new THREE.MeshStandardMaterial({color:color,roughness:rough!==undefined?rough:0.7,metalness:metal||0}); if(extra)Object.keys(extra).forEach(function(k){m[k]=extra[k];}); m.envMapIntensity=metal?0.7:0.2; return m;}
  function srgbTex(cv){var t=new THREE.CanvasTexture(cv); if(THREE.SRGBColorSpace!==undefined)t.colorSpace=THREE.SRGBColorSpace; else if(THREE.sRGBEncoding!==undefined)t.encoding=THREE.sRGBEncoding; t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping; if(qualityTexture){try{qualityTexture(t);}catch(e){}} return t;}
  function cvMat(cv,w,h,o){o=o||{}; var m=new THREE.MeshStandardMaterial({map:srgbTex(cv),roughness:o.rough!==undefined?o.rough:0.85,metalness:o.metal||0,name:'jos_cv'}); m.map.repeat.set(1/w,1/h); if(o.wrap){m.map.wrapS=m.map.wrapT=THREE.RepeatWrapping;} m.envMapIntensity=o.env!==undefined?o.env:0.1; if(o.emissive){m.emissive=new THREE.Color(0xffffff); m.emissiveMap=m.map; m.emissiveIntensity=o.emissive;} return m;}
  function litMat(cv,w,h,tint){var m=new THREE.MeshBasicMaterial({map:srgbTex(cv),color:tint||0xffffff,name:'jos_lit'}); m.map.repeat.set(1/w,1/h); return m;}
  var R=Math.PI/2, Y0=L.H.L2, HR=L.H.CEIL2-L.H.L2; /* room height 2.46 */
  var B=L.makeBatcher();
  function bx(w,h,d,mat,x,y,z,ry,rx,rz,uv){return B.box(w,h,d,mat,x,Y0+y,z,ry||0,rx||0,rz||0,uv);}
  function pt(geo,mat,x,y,z,rx,ry,rz){return B.put(geo,mat,x,Y0+y,z,rx||0,ry||0,rz||0);}
  function cyl(rt,rb,h,n,mat,x,y,z,rx,ry,rz){return pt(new THREE.CylinderGeometry(rt,rb,h,n||16),mat,x,y,z,rx,ry,rz);}
  function sph(r,mat,x,y,z,sx,sy,sz,rx,ry,rz){var geo=new THREE.SphereGeometry(r,16,12); if(sx!==undefined)geo.scale(sx,sy,sz); return pt(geo,mat,x,y,z,rx,ry,rz);}
  function pl(w,h,mat,x,y,z,rx,ry,rz){return pt(L.planeG(w,h),mat,x,y,z,rx,ry,rz);}
  /* ---- canvases ---- */
  function noise(c,W,H,a){var id=c.getImageData(0,0,W,H),d=id.data; for(var i=0;i<d.length;i+=4){var n=Math.random()*a*2-a; d[i]+=n; d[i+1]+=n; d[i+2]+=n;} c.putImageData(id,0,0);}
  function posterCanvas(kind){var W=256,H=384,cv=document.createElement('canvas'); cv.width=W; cv.height=H; var c=cv.getContext('2d');
    if(kind==='space'){var gr=c.createLinearGradient(0,0,0,H); gr.addColorStop(0,'#05081c'); gr.addColorStop(0.6,'#1b1f4e'); gr.addColorStop(1,'#3b2a5a'); c.fillStyle=gr; c.fillRect(0,0,W,H);
      c.fillStyle='#fff'; for(var i=0;i<160;i++){var s=Math.random()*1.8+0.3; c.globalAlpha=0.4+Math.random()*0.6; c.fillRect(Math.random()*W,Math.random()*H*0.8,s,s);} c.globalAlpha=1;
      var pg=c.createRadialGradient(150,150,10,170,170,80); pg.addColorStop(0,'#f6c28b'); pg.addColorStop(0.7,'#b86a3a'); pg.addColorStop(1,'#4a2a22'); c.fillStyle=pg; c.beginPath(); c.arc(160,160,72,0,7); c.fill();
      c.strokeStyle='rgba(230,210,180,0.8)'; c.lineWidth=7; c.beginPath(); c.ellipse(160,166,118,26,-0.35,0,7); c.stroke(); c.strokeStyle='rgba(230,210,180,0.35)'; c.lineWidth=14; c.beginPath(); c.ellipse(160,166,132,32,-0.35,0,7); c.stroke();
      c.fillStyle='#8fb6d8'; c.beginPath(); c.arc(50,70,16,0,7); c.fill(); c.fillStyle='#fff'; c.font='bold 44px sans-serif'; c.textAlign='center'; c.fillText('ORBIT',W/2,330); c.font='16px sans-serif'; c.fillStyle='#c8c8e0'; c.fillText('BEYOND THE OUTER RIM',W/2,356);}
    else if(kind==='hoops'){c.fillStyle='#111'; c.fillRect(0,0,W,H); c.fillStyle='#e8701a'; c.beginPath(); c.moveTo(0,0); c.lineTo(W,0); c.lineTo(W,H*0.55); c.lineTo(0,H*0.85); c.fill();
      c.strokeStyle='#f3a04a'; c.lineWidth=3; for(var k=0;k<9;k++){c.beginPath(); c.moveTo(0,40+k*34); c.lineTo(W,20+k*34); c.stroke();}
      c.fillStyle='#0a0a0a'; c.fillRect(40,40,30,80); c.beginPath(); c.arc(55,30,16,0,7); c.fill(); c.fillRect(70,40,16,60); c.fillRect(30,95,20,40); c.fillRect(58,110,14,50); c.fillRect(74,20,12,36); /* player silhouette, arm up */
      c.strokeStyle='#ff5a2a'; c.lineWidth=5; c.beginPath(); c.ellipse(200,70,34,10,0,0,7); c.stroke(); c.fillStyle='#fff'; c.fillRect(230,20,8,60); c.fillStyle='rgba(255,255,255,0.7)'; for(var n=0;n<6;n++){c.fillRect(170+n*11,80,2,40);}
      c.fillStyle='#e8701a'; c.beginPath(); c.arc(100,30,14,0,7); c.fill(); c.strokeStyle='#111'; c.lineWidth=2; c.beginPath(); c.moveTo(86,30); c.lineTo(114,30); c.moveTo(100,16); c.lineTo(100,44); c.stroke();
      c.fillStyle='#fff'; c.font='bold 54px sans-serif'; c.textAlign='center'; c.fillText('DUNK',W/2,300); c.fillStyle='#e8701a'; c.fillText('CITY',W/2,352);}
    else if(kind==='race'){var g2=c.createLinearGradient(0,0,0,H); g2.addColorStop(0,'#2a0a0a'); g2.addColorStop(1,'#b8202a'); c.fillStyle=g2; c.fillRect(0,0,W,H);
      c.fillStyle='#161616'; c.fillRect(0,250,W,134); c.strokeStyle='#f0e0a0'; c.lineWidth=4; c.setLineDash([22,16]); c.beginPath(); c.moveTo(0,300); c.lineTo(W,300); c.stroke(); c.setLineDash([]);
      c.fillStyle='#f4f4f0'; c.beginPath(); c.moveTo(30,250); c.lineTo(60,200); c.lineTo(110,180); c.lineTo(180,180); c.lineTo(226,205); c.lineTo(236,250); c.fill(); c.fillStyle='#1a1a1a'; c.beginPath(); c.arc(80,252,22,0,7); c.arc(196,252,22,0,7); c.fill(); c.fillStyle='#9fc8e0'; c.beginPath(); c.moveTo(70,205); c.lineTo(110,186); c.lineTo(176,186); c.lineTo(200,205); c.fill();
      c.fillStyle='#fff'; c.font='bold 56px sans-serif'; c.textAlign='center'; c.fillText('APEX',W/2,80); c.font='bold 22px sans-serif'; c.fillStyle='#ffd27a'; c.fillText('STREET SERIES 2',W/2,116);}
    else { /* pixel 'player 1' */ c.fillStyle='#0f2a1c'; c.fillRect(0,0,W,H); c.fillStyle='#17432b'; for(var y=0;y<H;y+=16)for(var x=0;x<W;x+=16)if((x+y)%32===0)c.fillRect(x,y,16,16);
      c.fillStyle='#e9e9e9'; c.fillRect(60,150,136,70); c.fillStyle='#2a2a2a'; c.fillRect(80,170,14,30); c.fillRect(72,178,30,14); c.fillStyle='#d9342b'; c.beginPath(); c.arc(170,176,7,0,7); c.fill(); c.fillStyle='#3a7bd5'; c.beginPath(); c.arc(186,190,7,0,7); c.fill();
      c.fillStyle='#8ef0a0'; c.font='bold 34px monospace'; c.textAlign='center'; c.fillText('PLAYER 1',W/2,90); c.fillStyle='#fff'; c.font='20px monospace'; c.fillText('PRESS START',W/2,300);}
    return cv;}
  function screenCanvas(){var W=512,H=288,cv=document.createElement('canvas'); cv.width=W; cv.height=H; var c=cv.getContext('2d');
    var sky=c.createLinearGradient(0,0,0,150); sky.addColorStop(0,'#2b3a5e'); sky.addColorStop(1,'#8aa0bc'); c.fillStyle=sky; c.fillRect(0,0,W,150);
    var seed=5; function rnd(){seed=(seed*9301+49297)%233280; return seed/233280;} for(var x=0;x<W;){var w=18+rnd()*40, h=30+rnd()*90; c.fillStyle=['#3b4454','#4a5466','#2f3744'][Math.floor(rnd()*3)]; c.fillRect(x,150-h,w,h); c.fillStyle='#ffe7a0'; for(var yy=150-h+6;yy<144;yy+=12)for(var xx=x+4;xx<x+w-4;xx+=9)if(rnd()>0.5)c.fillRect(xx,yy,4,6); x+=w+3;}
    var gnd=c.createLinearGradient(0,150,0,H); gnd.addColorStop(0,'#55606a'); gnd.addColorStop(1,'#2a2f36'); c.fillStyle=gnd; c.fillRect(0,150,W,H-150); c.strokeStyle='#8a8f96'; c.lineWidth=2; for(var l=0;l<7;l++){c.beginPath(); c.moveTo(256,150); c.lineTo(l*85,H); c.stroke();}
    /* weapon in the lower right, crosshair, hud */ c.fillStyle='#1d1d20'; c.beginPath(); c.moveTo(330,H); c.lineTo(360,190); c.lineTo(420,180); c.lineTo(470,H); c.fill(); c.fillStyle='#3a3a40'; c.fillRect(372,186,30,60);
    c.strokeStyle='#e8ffe8'; c.lineWidth=2; c.beginPath(); c.moveTo(246,144); c.lineTo(252,144); c.moveTo(260,144); c.lineTo(266,144); c.moveTo(256,134); c.lineTo(256,140); c.moveTo(256,148); c.lineTo(256,154); c.stroke();
    c.fillStyle='rgba(0,0,0,0.55)'; c.fillRect(12,H-48,180,36); c.fillStyle='#e23a3a'; c.fillRect(20,H-40,120,10); c.fillStyle='#3ad0ff'; c.fillRect(20,H-26,90,8); c.fillStyle='#fff'; c.font='bold 16px monospace'; c.textAlign='right'; c.fillText('27 / 120',W-16,H-16); c.textAlign='left';
    c.fillStyle='rgba(0,0,0,0.5)'; c.beginPath(); c.arc(52,52,40,0,7); c.fill(); c.strokeStyle='#8f8'; c.lineWidth=1; c.beginPath(); c.arc(52,52,40,0,7); c.stroke(); c.fillStyle='#8f8'; c.fillRect(50,50,4,4); c.fillStyle='#f55'; c.fillRect(66,36,3,3); c.fillRect(38,62,3,3);
    return cv;}
  function tvCanvas(){var W=512,H=288,cv=document.createElement('canvas'); cv.width=W; cv.height=H; var c=cv.getContext('2d');
    var sky=c.createLinearGradient(0,0,0,130); sky.addColorStop(0,'#1e3a6e'); sky.addColorStop(1,'#e2a66a'); c.fillStyle=sky; c.fillRect(0,0,W,130); c.fillStyle='#2b3a2a'; for(var i=0;i<24;i++){c.beginPath(); c.ellipse(i*24,128,22,14+(i%3)*6,0,0,7); c.fill();}
    c.fillStyle='#4b4f55'; c.beginPath(); c.moveTo(226,130); c.lineTo(286,130); c.lineTo(500,H); c.lineTo(12,H); c.fill(); c.strokeStyle='#f0e68c'; c.lineWidth=3; c.setLineDash([18,14]); c.beginPath(); c.moveTo(256,130); c.lineTo(256,H); c.stroke(); c.setLineDash([]);
    c.fillStyle='#d9d9d9'; c.fillRect(0,130,226,8); c.fillRect(286,130,226,8); c.fillStyle='#c62f2f'; c.fillRect(0,131,W,2);
    c.fillStyle='#e8e8e8'; c.fillRect(196,190,120,56); c.fillStyle='#1a1a1a'; c.fillRect(190,236,132,16); c.fillStyle='#ff3b3b'; c.fillRect(200,208,30,10); c.fillRect(282,208,30,10); c.fillStyle='#9fc8e0'; c.fillRect(214,178,84,16);
    c.fillStyle='rgba(0,0,0,0.6)'; c.fillRect(W-150,H-70,138,58); c.fillStyle='#fff'; c.font='bold 30px sans-serif'; c.textAlign='right'; c.fillText('142',W-50,H-36); c.font='12px sans-serif'; c.fillText('KM/H',W-20,H-36); c.font='bold 18px sans-serif'; c.textAlign='left'; c.fillText('3rd / 8',W-140,H-18);
    c.fillStyle='rgba(0,0,0,0.6)'; c.fillRect(12,12,130,44); c.fillStyle='#fff'; c.font='bold 18px sans-serif'; c.fillText('LAP 2/3',20,30); c.fillStyle='#ffd27a'; c.font='14px monospace'; c.fillText("1'08.42",20,50);
    return cv;}
  function rugCanvas(){var W=512,H=384,cv=document.createElement('canvas'); cv.width=W; cv.height=H; var c=cv.getContext('2d');
    c.fillStyle='#2b3140'; c.fillRect(0,0,W,H); c.fillStyle='#394052'; c.fillRect(22,22,W-44,H-44); c.strokeStyle='#5a6a8c'; c.lineWidth=2; for(var x=-H;x<W+H;x+=36){c.beginPath(); c.moveTo(x,22); c.lineTo(x+H-44,H-22); c.stroke(); c.beginPath(); c.moveTo(x+H-44,22); c.lineTo(x,H-22); c.stroke();}
    c.fillStyle='#2b3140'; c.fillRect(0,0,W,22); c.fillRect(0,H-22,W,22); c.fillRect(0,0,22,H); c.fillRect(W-22,0,22,H); c.strokeStyle='#8a94b0'; c.lineWidth=3; c.strokeRect(30,30,W-60,H-60); noise(c,W,H,9); return cv;}
  function runnerCanvas(){var W=256,H=384,cv=document.createElement('canvas'); cv.width=W; cv.height=H; var c=cv.getContext('2d');
    c.fillStyle='#d8cdb4'; c.fillRect(0,0,W,H); c.fillStyle='#3b4a6e'; c.fillRect(0,0,14,H); c.fillRect(W-14,0,14,H); c.fillRect(28,0,6,H); c.fillRect(W-34,0,6,H); c.fillStyle='#8a3a34'; c.fillRect(44,0,3,H); c.fillRect(W-47,0,3,H);
    c.fillStyle='#b8a888'; for(var y=0;y<H;y+=48){c.fillRect(60,y+8,W-120,32);} c.fillStyle='#3b4a6e'; for(var y2=0;y2<H;y2+=48){c.beginPath(); c.moveTo(W/2,y2+10); c.lineTo(W/2+18,y2+24); c.lineTo(W/2,y2+38); c.lineTo(W/2-18,y2+24); c.fill();} noise(c,W,H,10); return cv;}
  function ballCanvas(){var W=256,H=128,cv=document.createElement('canvas'); cv.width=W; cv.height=H; var c=cv.getContext('2d'); c.fillStyle='#d9742a'; c.fillRect(0,0,W,H); noise(c,W,H,10);
    c.strokeStyle='#1a1410'; c.lineWidth=4; c.beginPath(); c.moveTo(0,64); c.lineTo(W,64); c.stroke(); [0,64,128,192].forEach(function(x){c.beginPath(); c.moveTo(x,0); c.lineTo(x,H); c.stroke();}); c.beginPath(); c.ellipse(32,64,30,50,0,0,7); c.stroke(); c.beginPath(); c.ellipse(160,64,30,50,0,0,7); c.stroke(); return cv;}
  function person(c,x,y,s,shirt,skin){c.fillStyle=shirt; c.fillRect(x-7*s,y-26*s,14*s,26*s); c.fillStyle=skin||'#8a5a3a'; c.beginPath(); c.arc(x,y-33*s,7*s,0,7); c.fill(); c.fillStyle='#2a2a2a'; c.fillRect(x-6*s,y,5*s,16*s); c.fillRect(x+1*s,y,5*s,16*s);}
  function photoCanvas(kind){var W=256,H=192,cv=document.createElement('canvas'); cv.width=W; cv.height=H; var c=cv.getContext('2d');
    if(kind===0){ /* boys at the park with a ball */ var sk=c.createLinearGradient(0,0,0,110); sk.addColorStop(0,'#6fa6dc'); sk.addColorStop(1,'#d6e6f2'); c.fillStyle=sk; c.fillRect(0,0,W,110); c.fillStyle='#4e7a3a'; c.fillRect(0,110,W,82); c.fillStyle='#3d6330'; for(var t=0;t<6;t++){c.beginPath(); c.ellipse(20+t*48,100,26,34,0,0,7); c.fill();}
      person(c,96,150,1.5,'#d9342b'); person(c,150,154,1.2,'#2b4fa0'); c.fillStyle='#d9742a'; c.beginPath(); c.arc(126,160,9,0,7); c.fill();}
    else if(kind===1){ /* mom + boys, living room */ c.fillStyle='#d9cdb4'; c.fillRect(0,0,W,120); c.fillStyle='#6a2d28'; c.fillRect(0,120,W,72); c.fillStyle='#c9b48a'; c.fillRect(20,60,60,70); person(c,100,140,1.7,'#2f3f6e','#6a4228'); person(c,150,146,1.3,'#f0e4c0','#7a4a2a'); person(c,190,150,1.1,'#d9342b','#7a4a2a'); c.fillStyle='rgba(255,220,160,0.25)'; c.fillRect(0,0,W,H);}
    else if(kind===2){ /* school portrait, blue backdrop */ var bg=c.createRadialGradient(128,70,10,128,96,170); bg.addColorStop(0,'#7a9ad0'); bg.addColorStop(1,'#1e2f5a'); c.fillStyle=bg; c.fillRect(0,0,W,H); c.fillStyle='#2b2b2b'; c.beginPath(); c.moveTo(60,192); c.lineTo(84,120); c.lineTo(172,120); c.lineTo(196,192); c.fill(); c.fillStyle='#7a4a2a'; c.beginPath(); c.arc(128,84,30,0,7); c.fill(); c.fillStyle='#1d1612'; c.beginPath(); c.arc(128,70,31,Math.PI,0); c.fill(); c.fillStyle='#fff'; c.fillRect(118,94,20,4);}
    else { /* city skyline print */ var sk2=c.createLinearGradient(0,0,0,H); sk2.addColorStop(0,'#1a1f3a'); sk2.addColorStop(1,'#d08a4a'); c.fillStyle=sk2; c.fillRect(0,0,W,H); var seed=3; function rnd(){seed=(seed*9301+49297)%233280; return seed/233280;} for(var x=0;x<W;){var w=10+rnd()*24,h=40+rnd()*90; c.fillStyle='#0d1020'; c.fillRect(x,H-h,w,h); c.fillStyle='#ffd27a'; for(var yy=H-h+4;yy<H-10;yy+=8)for(var xx=x+2;xx<x+w-3;xx+=6)if(rnd()>0.5)c.fillRect(xx,yy,2,4); x+=w+2;}}
    c.fillStyle='rgba(255,255,255,0.06)'; c.fillRect(0,0,W,H/2); return cv;}
  function signCanvas(){var W=256,H=96,cv=document.createElement('canvas'); cv.width=W; cv.height=H; var c=cv.getContext('2d'); c.fillStyle='#1b1d24'; c.fillRect(0,0,W,H); c.strokeStyle='#4ad0ff'; c.lineWidth=5; c.strokeRect(8,8,W-16,H-16); c.fillStyle='#4ad0ff'; c.font='bold 40px sans-serif'; c.textAlign='center'; c.fillText("JOSIAH'S",W/2,50); c.fillStyle='#fff'; c.font='bold 18px sans-serif'; c.fillText('ROOM  ·  KNOCK FIRST',W/2,78); return cv;}
  function labelCanvas(){var W=128,H=64,cv=document.createElement('canvas'); cv.width=W; cv.height=H; var c=cv.getContext('2d'); c.fillStyle='#f4f1ea'; c.fillRect(0,0,W,H); c.fillStyle='#111'; c.fillRect(8,8,52,12); c.fillStyle='#555'; for(var i=0;i<4;i++)c.fillRect(8,28+i*8,80-i*14,4); c.fillStyle='#111'; for(var b=0;b<26;b++)c.fillRect(70+b*2,8,(b%3?1:2),14); return cv;}
  /* ---- 2026 Baltimore redress canvases (no brand names, logos, team names or real people) ---- */
  function mkcv(W,H){var cv=document.createElement('canvas'); cv.width=W; cv.height=H; return cv;}
  function txt(c,s,x,y,font,color,align,sx){c.save(); c.font=font; c.fillStyle=color; c.textAlign=align||'center'; c.translate(x,y); c.scale(sx||1,1); c.fillText(s,0,0); c.restore();}
  function barcode(c,x,y,w,h,n){var s=n||3; function r(){s=(s*9301+49297)%233280; return s/233280;} c.fillStyle='#111'; for(var b=0;b<w;){var bw=1+Math.floor(r()*3); if(r()>0.4)c.fillRect(x+b,y,bw,h); b+=bw+1;}}
  function halftone(c,W,H,col,step,seed){var s=seed||7; function r(){s=(s*9301+49297)%233280; return s/233280;} c.fillStyle=col; for(var y=0;y<H;y+=step)for(var x=0;x<W;x+=step){var d=r()*step*0.45; c.beginPath(); c.arc(x+step/2,y+step/2,d,0,7); c.fill();}}
  function jerseyCanvas(){var W=512,H=600,cv=mkcv(W,H),c=cv.getContext('2d');
    c.fillStyle='#17131c'; c.beginPath(); c.moveTo(150,70); c.lineTo(20,140); c.lineTo(60,250); c.lineTo(150,215); c.fill(); c.beginPath(); c.moveTo(362,70); c.lineTo(492,140); c.lineTo(452,250); c.lineTo(362,215); c.fill(); /* black sleeves */
    c.fillStyle='#3b1e6e'; c.beginPath(); c.moveTo(150,70); c.lineTo(215,40); c.quadraticCurveTo(256,110,297,40); c.lineTo(362,70); c.lineTo(362,580); c.lineTo(150,580); c.fill(); /* purple body */
    c.strokeStyle='#d4a93c'; c.lineWidth=6; c.beginPath(); c.moveTo(40,195); c.lineTo(128,172); c.moveTo(472,195); c.lineTo(384,172); c.stroke(); c.strokeStyle='#17131c'; c.lineWidth=10; c.beginPath(); c.moveTo(215,40); c.quadraticCurveTo(256,110,297,40); c.stroke();
    c.textAlign='center'; c.font='bold 240px sans-serif'; c.lineWidth=14; c.strokeStyle='#d4a93c'; c.strokeText('8',256,430); c.fillStyle='#fff'; c.fillText('8',256,430); c.font='bold 58px sans-serif'; c.lineWidth=5; c.strokeText('8',330,175); c.fillText('8',330,175);
    c.fillStyle='rgba(255,255,255,0.35)'; for(var i=0;i<6;i++)c.fillRect(150,500+i*12,212,2); return cv;}
  function dirtbikeCanvas(){var W=384,H=576,cv=mkcv(W,H),c=cv.getContext('2d'); var gr=c.createLinearGradient(0,0,0,H); gr.addColorStop(0,'#f08a2a'); gr.addColorStop(1,'#b8431a'); c.fillStyle=gr; c.fillRect(0,0,W,H); halftone(c,W,H,'rgba(20,10,5,0.5)',12,11);
    c.strokeStyle='#120c0a'; c.fillStyle='#120c0a'; c.lineWidth=14; c.beginPath(); c.arc(120,400,52,0,7); c.stroke(); c.beginPath(); c.arc(120,400,28,0,7); c.fill(); c.beginPath(); c.arc(300,250,48,0,7); c.stroke(); c.beginPath(); c.arc(300,250,24,0,7); c.fill(); /* wheels: rear down, front up (wheelie) */
    c.lineWidth=12; c.beginPath(); c.moveTo(120,400); c.lineTo(190,330); c.lineTo(270,270); c.moveTo(190,330); c.lineTo(232,382); c.lineTo(120,400); c.moveTo(270,270); c.lineTo(242,214); c.lineTo(258,194); c.stroke(); c.fillRect(160,324,64,22);
    c.beginPath(); c.moveTo(196,335); c.lineTo(176,250); c.lineTo(206,190); c.lineTo(242,214); c.lineTo(216,250); c.lineTo(232,330); c.fill(); c.beginPath(); c.arc(210,170,24,0,7); c.fill(); c.beginPath(); c.moveTo(186,342); c.lineTo(150,382); c.lineTo(176,398); c.lineTo(218,354); c.fill(); /* rider */
    txt(c,'WHEELS UP',W/2,492,'bold 76px sans-serif','#fff','center',0.78); txt(c,'WEST BMORE',W/2,544,'bold 40px sans-serif','#120c0a','center',0.86); noise(c,W,H,14); return cv;}
  function hoopsCanvas2(){var W=288,H=416,cv=mkcv(W,H),c=cv.getContext('2d'); c.fillStyle='#0d0d0f'; c.fillRect(0,0,W,H); c.strokeStyle='#f2f2ee'; c.lineWidth=5; c.strokeRect(64,60,160,110); c.strokeRect(118,110,52,40);
    c.strokeStyle='#e8701a'; c.lineWidth=8; c.beginPath(); c.ellipse(144,160,44,12,0,0,7); c.stroke(); c.strokeStyle='#f2f2ee'; c.lineWidth=2; for(var n=0;n<9;n++){var a=n/8*Math.PI*2; c.beginPath(); c.moveTo(144+Math.cos(a)*44,160+Math.sin(a)*12); c.lineTo(144+Math.cos(a)*22,250); c.stroke();} for(var r=1;r<4;r++){c.beginPath(); c.ellipse(144,160+r*30,44-r*7,8,0,0,7); c.stroke();}
    c.fillStyle='#e8701a'; c.beginPath(); c.arc(144,300,22,0,7); c.fill(); c.strokeStyle='#0d0d0f'; c.lineWidth=2; c.beginPath(); c.moveTo(122,300); c.lineTo(166,300); c.moveTo(144,278); c.lineTo(144,322); c.stroke();
    txt(c,'BALL IS LIFE',W/2,370,'bold 36px sans-serif','#f2f2ee','center',0.9); txt(c,'# 8',W/2,400,'bold 20px sans-serif','#e8701a'); noise(c,W,H,8); return cv;}
  function sheetCanvas(kind){var W=256,H=330,cv=mkcv(W,H),c=cv.getContext('2d');
    if(kind==='410'){c.fillStyle='#f6f4ee'; c.fillRect(0,0,W,H); txt(c,'410',W/2,238,'bold 200px sans-serif','#101010','center',0.62); txt(c,'BALTIMORE  ·  MD',W/2,290,'bold 16px sans-serif','#101010');}
    else if(kind==='bmore'){c.fillStyle='#0d0d0f'; c.fillRect(0,0,W,H); txt(c,'BMORE',W/2,200,'bold 110px sans-serif','#f6f4ee','center',0.6); txt(c,'EST. 1729',W/2,250,'bold 18px sans-serif','#e8701a');}
    else if(kind==='charm'){c.fillStyle='#0d0d0f'; c.fillRect(0,0,W,H); c.strokeStyle='#e8701a'; c.lineWidth=5; c.beginPath(); c.ellipse(128,130,62,40,0,0,7); c.stroke(); [[-1,0],[1,0]].forEach(function(s){c.beginPath(); c.arc(128+s[0]*86,96,22,0,7); c.stroke(); c.beginPath(); c.moveTo(128+s[0]*60,110); c.lineTo(128+s[0]*76,98); c.stroke(); for(var l=0;l<4;l++){c.beginPath(); c.moveTo(128+s[0]*55,122+l*10); c.lineTo(128+s[0]*(96+l*4),140+l*14); c.stroke();}}); c.fillStyle='#e8701a'; c.beginPath(); c.arc(112,120,5,0,7); c.arc(144,120,5,0,7); c.fill();
      txt(c,'CHARM',W/2,250,'bold 66px sans-serif','#e8701a','center',0.8); txt(c,'CITY',W/2,308,'bold 66px sans-serif','#f6f4ee','center',0.8);}
    else if(kind==='knock'){c.fillStyle='#f6f4ee'; c.fillRect(0,0,W,H); c.save(); c.translate(W/2,H/2); c.rotate(-0.05); txt(c,'KNOCK',0,-20,'bold 72px sans-serif','#c62f2f','center',0.85); txt(c,'FIRST',0,60,'bold 72px sans-serif','#c62f2f','center',0.85); txt(c,'(for real)',0,110,'italic 22px sans-serif','#333'); c.restore();}
    else if(kind==='winter'){c.fillStyle='#f6f4ee'; c.fillRect(0,0,W,H); txt(c,'WINTER',W/2,150,'bold 64px sans-serif','#1a1a1a','center',0.9); txt(c,'CLOTHES',W/2,215,'bold 48px sans-serif','#1a1a1a','center',0.9); c.strokeStyle='#1a1a1a'; c.lineWidth=4; c.strokeRect(10,10,W-20,H-20);}
    else { /* bus pass: blue card, STUDENT, barcode, no agency */ c.fillStyle='#1f4fa8'; c.fillRect(0,0,W,H); c.fillStyle='#f6f4ee'; c.fillRect(0,110,W,120); txt(c,'STUDENT',W/2,70,'bold 44px sans-serif','#f6f4ee','center',0.9); txt(c,'TRANSIT PASS',W/2,96,'bold 18px sans-serif','#9fc8ff'); barcode(c,30,125,196,60,5); txt(c,'2026 - 27  ·  ZONE A',W/2,215,'bold 16px sans-serif','#1a1a1a'); txt(c,'NOT TRANSFERABLE',W/2,290,'12px sans-serif','#9fc8ff');}
    noise(c,W,H,5); return cv;}
  function calendarCanvas2(){var W=256,H=384,cv=mkcv(W,H),c=cv.getContext('2d'); var sk=c.createLinearGradient(0,0,0,180); sk.addColorStop(0,'#1a1f3a'); sk.addColorStop(1,'#e2a66a'); c.fillStyle=sk; c.fillRect(0,0,W,180); var seed=9; function rnd(){seed=(seed*9301+49297)%233280; return seed/233280;}
    c.fillStyle='#1a1410'; for(var x=0;x<W;){var w=20+rnd()*20,h=50+rnd()*50; c.fillRect(x,180-h,w,h); c.fillStyle='#ffd27a'; for(var yy=180-h+8;yy<170;yy+=12)if(rnd()>0.5)c.fillRect(x+6,yy,5,7); c.fillStyle='#1a1410'; x+=w+2;} c.beginPath(); c.arc(128,120,34,Math.PI,0); c.fill(); c.fillStyle='#2a4e7a'; c.fillRect(0,176,W,8);
    c.fillStyle='#fbfaf6'; c.fillRect(0,184,W,200); txt(c,'DECEMBER 2026',W/2,212,'bold 22px sans-serif','#1a1a1a'); var days='SMTWTFS'; for(var d=0;d<7;d++)txt(c,days[d],20+d*36,234,'bold 12px sans-serif','#777');
    c.strokeStyle='#ccc'; c.lineWidth=1; for(var r=0;r<5;r++)for(var col=0;col<7;col++){var n=r*7+col-1; c.strokeRect(2+col*36,242+r*27,36,27); if(n>=1&&n<=31)txt(c,String(n),20+col*36,262+r*27,'14px sans-serif','#222');}
    c.strokeStyle='#d9342b'; c.lineWidth=3; c.beginPath(); c.ellipse(20+1*36,255+1*27,15,12,0,0,7); c.stroke(); c.beginPath(); c.ellipse(20+6*36,255+2*27,15,12,0,0,7); c.stroke(); txt(c,'GAME',20+6*36,273+2*27,'bold 9px sans-serif','#d9342b'); txt(c,'TEST',20+2*36,273+2*27,'bold 9px sans-serif','#d9342b'); return cv;}
  function stickerCanvas(kind){var W=96,H=96,cv=mkcv(W,H),c=cv.getContext('2d');
    if(kind==='crab'){c.fillStyle='#e8701a'; c.beginPath(); c.ellipse(48,54,28,18,0,0,7); c.fill(); [[-1],[1]].forEach(function(s){c.beginPath(); c.arc(48+s[0]*36,34,10,0,7); c.fill(); c.lineWidth=4; c.strokeStyle='#e8701a'; for(var l=0;l<3;l++){c.beginPath(); c.moveTo(48+s[0]*22,54+l*6); c.lineTo(48+s[0]*44,60+l*9); c.stroke();}}); c.fillStyle='#111'; c.beginPath(); c.arc(40,48,3,0,7); c.arc(56,48,3,0,7); c.fill();}
    else if(kind==='tin'){c.fillStyle='#f2c230'; c.fillRect(14,6,68,84); c.fillStyle='#1f3f8a'; c.fillRect(14,30,68,30); c.fillStyle='#c62f2f'; c.fillRect(14,6,68,10); c.fillRect(14,80,68,10); txt(c,'BAY',48,44,'bold 14px sans-serif','#fff'); txt(c,'SEASONING',48,56,'bold 9px sans-serif','#fff'); txt(c,'SINCE 1939',48,74,'bold 8px sans-serif','#1f3f8a');}
    else if(kind==='row'){c.fillStyle='#8a3a2a'; c.fillRect(16,14,64,76); c.fillStyle='#f6f4ee'; [[26,24],[54,24],[26,48]].forEach(function(p){c.fillRect(p[0],p[1],16,18);}); c.fillStyle='#2a2a2a'; c.fillRect(54,50,16,40); c.fillStyle='#f6f4ee'; c.fillRect(48,78,28,5); c.fillRect(44,84,36,5); c.fillStyle='#3a3a3a'; c.fillRect(12,8,72,6);}
    else { /* black-and-orange bird silhouette */ c.fillStyle='#111'; c.beginPath(); c.ellipse(44,56,26,16,-0.3,0,7); c.fill(); c.beginPath(); c.arc(64,36,12,0,7); c.fill(); c.fillStyle='#e8701a'; c.beginPath(); c.ellipse(40,62,18,10,-0.3,0,7); c.fill(); c.beginPath(); c.moveTo(74,34); c.lineTo(88,38); c.lineTo(74,42); c.fill(); c.fillStyle='#111'; c.beginPath(); c.moveTo(20,50); c.lineTo(4,40); c.lineTo(10,56); c.fill();}
    return cv;}
  function labelCanvas2(i){var names=['INFRARED / BLACK','TRIPLE BLACK','SAIL / GREY','ORANGE / WHITE','UNIVERSITY BLUE'],cols=['#e0541e','#1a1a1a','#e6e4de','#e0541e','#8fc1e0']; var W=192,H=128,cv=mkcv(W,H),c=cv.getContext('2d'); c.fillStyle='#f4f1ea'; c.fillRect(0,0,W,H); c.fillStyle=cols[i]; c.fillRect(8,8,22,22); c.strokeStyle='#999'; c.strokeRect(8,8,22,22);
    txt(c,'US 10.5',110,30,'bold 26px sans-serif','#111','center',0.9); txt(c,'UK 9.5  ·  EUR 44.5',110,46,'10px sans-serif','#333'); txt(c,names[i],14,66,'bold 12px sans-serif','#111','left'); txt(c,'SKU 2026-0'+(41+i*7)+'-'+(3+i),14,82,'11px monospace','#333','left'); barcode(c,14,92,164,26,7+i); return cv;}
  function chromeCanvas(){var W=512,H=320,cv=mkcv(W,H),c=cv.getContext('2d'); c.fillStyle='#2b2b2e'; c.fillRect(0,0,W,H); c.fillStyle='#3c3c40'; c.fillRect(8,6,150,26); c.fillStyle='#2b2b2e'; c.fillRect(162,6,120,26); txt(c,'essay draft - Docs',14,24,'12px sans-serif','#eee','left'); txt(c,'music',170,24,'12px sans-serif','#aaa','left');
    c.fillStyle='#e8e8ea'; c.fillRect(0,34,W,H-34); c.fillStyle='#fff'; c.fillRect(30,50,300,260); txt(c,'Cause and Effect: Redlining',48,84,'bold 16px sans-serif','#111','left'); c.fillStyle='#777'; for(var l=0;l<13;l++)c.fillRect(48,100+l*15,60+((l*37)%200),4);
    c.fillStyle='#1b1b1f'; c.fillRect(350,50,140,260); c.fillStyle='#6a3cff'; c.fillRect(366,70,108,108); c.fillStyle='#fff'; c.fillRect(366,200,108,3); c.fillStyle='#6a3cff'; c.fillRect(366,200,40,3); txt(c,'now playing',420,228,'11px sans-serif','#ccc'); txt(c,'club mix · 2026',420,246,'bold 12px sans-serif','#fff'); c.beginPath(); c.moveTo(410,270); c.lineTo(432,282); c.lineTo(410,294); c.fillStyle='#fff'; c.fill(); return cv;}
  function lockCanvas(){var W=160,H=320,cv=mkcv(W,H),c=cv.getContext('2d'); var gr=c.createLinearGradient(0,0,0,H); gr.addColorStop(0,'#0b0618'); gr.addColorStop(1,'#2a1050'); c.fillStyle=gr; c.fillRect(0,0,W,H); var rg=c.createRadialGradient(110,230,5,110,230,120); rg.addColorStop(0,'rgba(140,80,255,0.7)'); rg.addColorStop(1,'rgba(140,80,255,0)'); c.fillStyle=rg; c.fillRect(0,0,W,H);
    txt(c,'11:48',W/2,96,'bold 52px sans-serif','#fff'); txt(c,'Tuesday, December 8',W/2,118,'12px sans-serif','#ddd'); ['MESSAGES  ·  3 new','GROUP CHAT  ·  12','ALARM  ·  6:30 AM'].forEach(function(s,i){c.fillStyle='rgba(255,255,255,0.18)'; c.fillRect(12,150+i*44,136,34); txt(c,s,20,172+i*44,'bold 10px sans-serif','#fff','left');}); c.fillStyle='#fff'; c.fillRect(56,306,48,4); return cv;}
  function tvCanvas2(){var W=512,H=288,cv=mkcv(W,H),c=cv.getContext('2d'); c.fillStyle='#14121a'; c.fillRect(0,0,W,90); var seed=4; function rnd(){seed=(seed*9301+49297)%233280; return seed/233280;} for(var i=0;i<300;i++){c.fillStyle=['#3a2a4a','#5a3a6a','#2a2a3a','#7a6a8a'][Math.floor(rnd()*4)]; c.fillRect(rnd()*W,20+rnd()*66,6,8);} /* crowd */
    var fl=c.createLinearGradient(0,90,0,H); fl.addColorStop(0,'#d09a4a'); fl.addColorStop(1,'#a96a2a'); c.fillStyle=fl; c.fillRect(0,90,W,H-90); c.strokeStyle='#f4f0e6'; c.lineWidth=3; c.beginPath(); c.moveTo(0,96); c.lineTo(W,96); c.stroke(); c.beginPath(); c.ellipse(256,130,150,70,0,0,Math.PI); c.stroke(); c.strokeRect(196,96,120,80); c.beginPath(); c.ellipse(256,176,40,16,0,0,7); c.stroke();
    [[120,210,'#3b1e6e'],[300,190,'#3b1e6e'],[420,230,'#3b1e6e'],[200,235,'#f2f2ee'],[340,250,'#f2f2ee'],[256,150,'#f2f2ee']].forEach(function(p){c.fillStyle=p[2]; c.fillRect(p[0]-9,p[1]-40,18,32); c.fillStyle='#6a4228'; c.beginPath(); c.arc(p[0],p[1]-48,8,0,7); c.fill(); c.fillStyle='#222'; c.fillRect(p[0]-8,p[1]-8,7,16); c.fillRect(p[0]+1,p[1]-8,7,16);}); c.fillStyle='#e8701a'; c.beginPath(); c.arc(270,120,6,0,7); c.fill();
    c.fillStyle='rgba(0,0,0,0.75)'; c.fillRect(12,12,230,40); c.fillStyle='#3b1e6e'; c.fillRect(12,12,8,40); txt(c,'HOME  54',26,38,'bold 20px sans-serif','#fff','left'); c.fillStyle='#f2f2ee'; c.fillRect(234,12,8,40); txt(c,'61  AWAY',228,38,'bold 20px sans-serif','#fff','right'); c.fillStyle='rgba(0,0,0,0.75)'; c.fillRect(W-120,12,108,40); txt(c,'3RD  4:12',W-66,38,'bold 18px monospace','#ffd27a');
    c.fillStyle='rgba(10,8,20,0.85)'; c.fillRect(0,H-34,W,34); c.fillStyle='#6a3cff'; c.fillRect(0,H-34,W,3); txt(c,'LIVE  ·  CITY LEAGUE  ·  FRIDAY NIGHT HOOPS',16,H-12,'bold 14px sans-serif','#fff','left'); return cv;}
  function rugCanvas2(){var W=512,H=384,cv=mkcv(W,H),c=cv.getContext('2d'); c.fillStyle='#2a2a2e'; c.fillRect(0,0,W,H); c.fillStyle='#3a3a3e'; c.fillRect(0,0,W,16); c.fillRect(0,H-16,W,16); c.fillRect(0,0,16,H); c.fillRect(W-16,0,16,H); c.fillStyle='rgba(120,110,100,0.25)'; c.fillRect(40,H-70,200,50); c.fillRect(W-180,40,140,40); noise(c,W,H,12); return cv;}
  /* ---- materials ---- */
  var J={};
  J.pine=pbr2('oak_veneer_01',1.0,{color:0xd2a66e,roughness:0.55,normal:0.4,kinds:['diffuse','normal','rough']});      /* bunk bed frame */
  J.oak=pbr2('oak_veneer_01',1.0,{color:0xa5784c,roughness:0.5,normal:0.45,kinds:['diffuse','normal','rough']});       /* dresser (WOOD) */
  J.oakD=pbr2('oak_veneer_01',1.0,{color:0x7d5636,roughness:0.55,normal:0.45,kinds:['diffuse','normal','rough']});
  J.lam=pbr2('white_laminate',1.0,{color:0xf0f0ec,roughness:0.6,normal:0.3,kinds:['diffuse','normal','rough']});        /* WHITE desk */
  J.white=pbr2('fabric_leather_02',0.45,{color:0xe4e3df,roughness:0.8,normal:0.5,ao:0.4,kinds:['normal','rough','ao']});   /* WHITE chair leather (no brown diffuse: OWNER RULE white chair) */
  J.chairGrey=pbr2('fabric_leather_02',0.45,{color:0xd9d8d4,roughness:0.85,normal:0.5,ao:0.4,kinds:['normal','rough','ao']});
  J.mattress=pbr2('cotton_jersey',0.3,{color:0xf3f1ea,roughness:1,normal:0.6,kinds:['normal','rough']});
  J.sheetB=pbr2('cotton_jersey',0.3,{color:0x5e86c2,roughness:1,normal:0.6,kinds:['normal','rough']});
  J.sheetG=pbr2('cotton_jersey',0.3,{color:0xa9b2bc,roughness:1,normal:0.6,kinds:['normal','rough']});
  J.duvetN=pbr2('polar_fleece',0.35,{color:0x2f3f6e,roughness:1,normal:0.9,kinds:['normal','rough']});
  J.duvetR=pbr2('polar_fleece',0.35,{color:0x1c1c20,roughness:1,normal:0.9,kinds:['normal','rough']}); /* upper bunk: plain black hand-me-down fleece comforter */
  J.sheet=pbr2('polar_fleece',0.35,{color:0x1a1a24,roughness:1,normal:0.8,kinds:['normal','rough']}); J.purpleF=pbr2('polar_fleece',0.3,{color:0x5a2d8c,roughness:1,normal:0.8,kinds:['normal','rough']}); J.durag=pbr2('cotton_jersey',0.2,{color:0x111118,roughness:0.35,normal:0.5,kinds:['normal','rough']});
  J.pillow=pbr2('cotton_jersey',0.3,{color:0xf6f4ee,roughness:1,normal:0.7,kinds:['normal','rough']});
  J.hoodie=pbr2('polar_fleece',0.3,{color:0x111114,roughness:1,normal:0.8,kinds:['normal','rough']}); /* black tech fleece (no logo) */ J.tee1=pbr2('cotton_jersey',0.3,{color:0xd9342b,roughness:1,normal:0.6,kinds:['normal','rough']}); J.tee2=pbr2('cotton_jersey',0.3,{color:0xf2f2ee,roughness:1,normal:0.6,kinds:['normal','rough']}); J.tee3=pbr2('cotton_jersey',0.3,{color:0x2b4fa0,roughness:1,normal:0.6,kinds:['normal','rough']}); J.jeans=pbr2('cotton_jersey',0.3,{color:0x3b4a6e,roughness:1,normal:0.6,kinds:['normal','rough']});
  J.black=flat(0x141416,0.5,0.05); J.dark=flat(0x26272b,0.6); J.grey=flat(0x8d9096,0.5); J.plastic=flat(0xe9e9e5,0.45); J.chrome=flat(0xdcdcdc,0.18,0.95); J.nickel=flat(0xc8c8c4,0.3,0.85); J.gold=flat(0xd4a93c,0.3,0.9);
  J.glass=flat(0x202830,0.05,0.1,{transparent:true,opacity:0.35,depthWrite:false}); J.rgb=flat(0x7a3cff,0.5,0,{emissive:new THREE.Color(0x7a3cff),emissiveIntensity:2.2}); J.rgb2=flat(0x2ad0ff,0.5,0,{emissive:new THREE.Color(0x2ad0ff),emissiveIntensity:2.0}); J.led=flat(0xffffff,0.5,0,{emissive:new THREE.Color(0xffffff),emissiveIntensity:1.6}); J.ledW=flat(0xfff3dc,0.5,0,{emissive:new THREE.Color(0xffe4b8),emissiveIntensity:1.0});
  J.orange=flat(0xe8731e,0.6); J.box2=flat(0x2a2a2a,0.6); J.boxLid=flat(0xf2eee6,0.7); J.label=cvMat(labelCanvas(),0.14,0.07,{rough:0.8}); J.navy=flat(0x253b73,0.7); J.navyD=flat(0x182a55,0.7);
  J.hamper=pbr2('terlenka',0.25,{color:0x4a4d55,roughness:1,normal:0.7,kinds:['diffuse','normal','rough']}); J.bin=flat(0xc9ced4,0.3,0,{transparent:true,opacity:0.55}); J.binLid=flat(0x3a3f4a,0.5);
  J.tv=litMat(tvCanvas2(),0.92,0.52,0xc4c4c4); J.chromeS=litMat(chromeCanvas(),0.26,0.16,0xd8d8d8); J.lock=litMat(lockCanvas(),0.066,0.142,0xffffff); J.lapBody=flat(0x3a3d44,0.6);
  J.jersey=cvMat(jerseyCanvas(),0.62,0.72,{rough:0.95}); J.jersey.transparent=true; J.jersey.alphaTest=0.5; J.dirt=cvMat(dirtbikeCanvas(),0.6,0.9,{rough:0.75}); J.hoops2=cvMat(hoopsCanvas2(),0.42,0.6,{rough:0.75});
  J.s410=cvMat(sheetCanvas('410'),0.216,0.279,{rough:0.85}); J.sBmore=cvMat(sheetCanvas('bmore'),0.216,0.279,{rough:0.85}); J.sCharm=cvMat(sheetCanvas('charm'),0.216,0.279,{rough:0.85}); J.knock=cvMat(sheetCanvas('knock'),0.15,0.19,{rough:0.85}); J.winter=cvMat(sheetCanvas('winter'),0.12,0.15,{rough:0.85}); J.buspass=cvMat(sheetCanvas('bus'),0.054,0.07,{rough:0.4});
  J.cal2=cvMat(calendarCanvas2(),0.28,0.42,{rough:0.8}); J.stk={}; ['crab','tin','row','bird'].forEach(function(k){J.stk[k]=cvMat(stickerCanvas(k),0.07,0.07,{rough:0.4}); J.stk[k].transparent=true; J.stk[k].alphaTest=0.5;}); J.lbl=[0,1,2,3,4].map(function(i){return cvMat(labelCanvas2(i),0.12,0.08,{rough:0.8});});
  J.boxC=[flat(0xe0541e,0.7),flat(0x1a1a1a,0.65),flat(0xe6e4de,0.7),flat(0xe0541e,0.7),flat(0x8fc1e0,0.7)]; J.juice=flat(0x7a1f8a,0.2,0,{transparent:true,opacity:0.75}); J.chip=flat(0xe8731e,0.3,0.2); J.bag=flat(0x101012,0.9); J.mirror=flat(0xd6dce2,0.08,0.45); J.helmet=flat(0x111111,0.2,0.1); J.purple=flat(0x6a3cff,0.5); J.fanBody=flat(0xe3dfd2,0.5); J.psBlue=flat(0x1f5fd0,0.4); J.wheat=flat(0xc8955a,0.75); J.sole=flat(0x2a2420,0.6);
  J.ledP=flat(0x6a3cff,0.5,0,{emissive:new THREE.Color(0x7a3cff),emissiveIntensity:2.5}); J.ledB=flat(0x2ad0ff,0.5,0,{emissive:new THREE.Color(0x2ad0ff),emissiveIntensity:2.2});
  J.rug=cvMat(rugCanvas2(),2.0,1.5,{rough:1}); J.runner=cvMat(runnerCanvas(),0.8,1.2,{rough:1,wrap:true}); J.rug.name='jos_rug'; J.runner.name='jos_runner'; /* L2 floor coverings keep their own names: no polygonOffset (it showed them through the L1 ceiling) */ J.ball=cvMat(ballCanvas(),1,1,{rough:0.75}); J.ball.map.repeat.set(1,1);
  /* 2026 redress: the generic space/race/hoops/'player 1' posters, the neon name sign and the felt pennant are gone (posterCanvas/signCanvas kept only as dead helpers) */
  J.print=cvMat(photoCanvas(3),0.84,0.56,{rough:0.6,emissive:0.1}); J.photo=cvMat(photoCanvas(2),0.14,0.105,{rough:0.6}); J.skyline=cvMat(photoCanvas(3),0.4,0.27,{rough:0.8});
  J.frameGlass=flat(0xffffff,0.05,0,{transparent:true,opacity:0.05,depthWrite:false});
  J.speaker=pbr2('terlenka',0.2,{color:0x2a2c30,roughness:1,normal:0.6,kinds:['diffuse','normal','rough']}); J.paper=flat(0xf1ede3,0.9); J.book1=flat(0x2d3f66,0.75); J.book2=flat(0xc94b3a,0.75); J.book3=flat(0x3b6b4a,0.75); J.book4=flat(0xe0d4a8,0.8);
  J.bottle=flat(0x9fd0ff,0.15,0,{transparent:true,opacity:0.6}); J.deo=flat(0xf2f2f0,0.35,0.3); J.deoCap=flat(0x2a6fd6,0.4);
  /* ================= 12-09 OWNER PHOTOS 12/15/18/20 redress: black metal bunk (grey top sheets + clothes pile; blue sheets, navy comforter, purple blanket, white + black pillows below),
     WHITE corner desk on a white metal frame in the SW corner (monitor, gold PS5 upright, RGB keyboard + mouse on an RGB pad, black PC tower with purple/blue LED strips under the return),
     BLACK desk chair, two black floor lamps with white drum shades (desk corner + bunk corner), tan carpet, light scuffs on the warm off-white walls ================= */
  var keysCanvas=function(){var W=384,H=128,cv=mkcv(W,H),c=cv.getContext('2d'); var gr=c.createLinearGradient(0,0,W,0); ['#ff2a4a','#ff8a1a','#ffe02a','#2aff6a','#2ad0ff','#4a5aff','#b03aff','#ff2ad0'].forEach(function(s,i,a){gr.addColorStop(i/(a.length-1),s);});
    c.fillStyle=gr; c.fillRect(0,0,W,H); c.fillStyle='rgba(0,0,0,0.35)'; c.fillRect(0,0,W,H);
    for(var r=0;r<6;r++)for(var k=0;k<18;k++){var x=5+k*20.9, y=6+r*20; var kw=(r===5&&k>5&&k<11)?0:17; if(r===5&&k===6)kw=17*5+4*4; if(!kw)continue; c.fillStyle='#0b0b0e'; c.fillRect(x,y,kw,16); c.globalAlpha=0.9; c.fillStyle=gr; c.fillRect(x+4,y+5,Math.min(kw-8,9),5); c.globalAlpha=1;}
    return cv;};
  var padCanvas=function(){var W=256,H=256,cv=mkcv(W,H),c=cv.getContext('2d'); c.fillStyle='#0a0c14'; c.fillRect(0,0,W,H); var seed=5; function rnd(){seed=(seed*9301+49297)%233280; return seed/233280;}
    for(var i=0;i<60;i++){c.fillStyle='rgba(60,120,255,'+(0.15+rnd()*0.35)+')'; c.beginPath(); c.arc(60+rnd()*140,60+rnd()*140,3+rnd()*16,0,7); c.fill();} c.fillStyle='rgba(200,220,255,0.6)'; c.beginPath(); c.arc(128,128,30,0,7); c.fill();
    var gr=c.createLinearGradient(0,0,W,H); gr.addColorStop(0,'#2ad0ff'); gr.addColorStop(0.5,'#7a3cff'); gr.addColorStop(1,'#ff2ad0'); c.strokeStyle=gr; c.lineWidth=10; c.strokeRect(5,5,W-10,H-10); return cv;};
  var blanketCanvas=function(){var W=256,H=256,cv=mkcv(W,H),c=cv.getContext('2d'); c.fillStyle='#4e2580'; c.fillRect(0,0,W,H); c.strokeStyle='#8a62c4'; c.lineWidth=6;
    [[64,64],[192,64],[64,192],[192,192]].forEach(function(p){c.beginPath(); c.arc(p[0],p[1],44,0,7); c.stroke(); c.beginPath(); c.arc(p[0],p[1],26,0,7); c.stroke(); for(var k=0;k<12;k++){var a=k/12*Math.PI*2; c.fillStyle=(k%2)?'#c9a0d8':'#d78aa8'; c.fillRect(p[0]+Math.cos(a)*35-4,p[1]+Math.sin(a)*35-4,8,8);}}); noise(c,W,H,14); return cv;};
  var scuffCanvas=function(seed){var W=256,H=256,cv=mkcv(W,H),c=cv.getContext('2d'); var s=seed||3; function rnd(){s=(s*9301+49297)%233280; return s/233280;} c.filter='blur(5px)';
    for(var i=0;i<9;i++){c.strokeStyle='rgba(70,62,52,'+(0.10+rnd()*0.16)+')'; c.lineWidth=3+rnd()*9; c.lineCap='round'; c.beginPath(); var x=30+rnd()*190, y=30+rnd()*190; c.moveTo(x,y); c.quadraticCurveTo(x+rnd()*60-30,y+rnd()*60-30,x+rnd()*90-45,y+rnd()*70-35); c.stroke();}
    for(var j=0;j<5;j++){c.fillStyle='rgba(60,55,48,'+(0.06+rnd()*0.08)+')'; c.beginPath(); c.arc(40+rnd()*170,40+rnd()*170,10+rnd()*24,0,7); c.fill();} c.filter='none'; return cv;};
  J.metalB=flat(0x19191b,0.42,0.55); J.wMetal=flat(0xf1f1ee,0.35,0.15); J.lamW=pbr2('white_laminate',1.0,{color:0xf7f7f4,roughness:0.45,normal:0.2,kinds:['diffuse','normal','rough']});
  J.sheetGr=pbr2('cotton_jersey',0.3,{color:0x77787c,roughness:1,normal:0.7,kinds:['normal','rough']}); J.sheetBl=pbr2('cotton_jersey',0.3,{color:0x5378b4,roughness:1,normal:0.7,kinds:['normal','rough']});
  J.pillowK=pbr2('cotton_jersey',0.3,{color:0x1b1b20,roughness:0.9,normal:0.7,kinds:['normal','rough']}); J.fleeceG=pbr2('polar_fleece',0.3,{color:0xb9b9b6,roughness:1,normal:0.9,kinds:['normal','rough']}); J.maroon=pbr2('cotton_jersey',0.3,{color:0x5a1c22,roughness:1,normal:0.6,kinds:['normal','rough']});
  J.blanketP=cvMat(blanketCanvas(),0.5,0.5,{rough:1,wrap:true}); J.keys=cvMat(keysCanvas(),0.42,0.14,{rough:0.6,emissive:1.1}); J.pad=cvMat(padCanvas(),0.26,0.24,{rough:0.9,emissive:0.7}); J.mon=litMat(tvCanvas2(),0.53,0.30,0xd0d0d0);
  J.goldB=flat(0xf2c95a,0.22,0.35,{emissive:new THREE.Color(0x8a6418),emissiveIntensity:0.55}); /* gold-chrome PS5 skin: low metalness so it stays bright gold without an env map */ J.glowP=flat(0x2a1450,0.4,0,{emissive:new THREE.Color(0x5a2ad0),emissiveIntensity:0.7});
  J.chairK=pbr2('fabric_leather_02',0.45,{color:0x1e1e21,roughness:0.6,normal:0.5,ao:0.4,kinds:['normal','rough','ao']}); J.chairK2=pbr2('fabric_leather_02',0.45,{color:0x2c2c30,roughness:0.7,normal:0.5,ao:0.4,kinds:['normal','rough','ao']});
  J.shade=new THREE.MeshStandardMaterial({color:0xf4f2ec,roughness:0.9,metalness:0,emissive:new THREE.Color(0xffeed6),emissiveIntensity:0.55,side:THREE.DoubleSide,name:'jos_drumshade'}); J.shade.envMapIntensity=0.1;
  J.carpetT=pbr2('carpet_cream',0.6,{color:0xb99a74,roughness:1,normal:0.8,ao:0.5}); J.carpetT.name='jos_carpet_tan';
  J.scuff=[3,11,23].map(function(sd){var m=cvMat(scuffCanvas(sd),1,1,{rough:1}); m.transparent=true; m.depthWrite=false; return m;});
  /* tan carpet over the whole room (owner: warm tan, darker than cream) — a 6 mm slab, its own name (no polygonOffset), not coplanar with the shell floor */
  bx(3.755,0.006,5.155,J.carpetT,-3.5425,0.004,-3.8425);
  /* light scuffs / hand smudges on the warm off-white walls (photo 12: grey marks above the desk and around the lamp corner) */
  (function(){var wf=-5.425, sf=-1.26, nf=-6.425, ef=-1.66; pl(1.0,0.8,J.scuff[0],wf+0.003,1.55,-1.95,0,R,0); pl(0.7,0.7,J.scuff[1],-4.95,1.45,sf-0.003,0,Math.PI,0); pl(0.9,0.6,J.scuff[2],wf+0.003,1.05,-4.0,0,R,0); pl(0.8,0.6,J.scuff[1],-2.0,1.0,sf-0.003,0,Math.PI,0); pl(0.7,0.5,J.scuff[0],ef-0.003,0.9,-3.0,0,-R,0); pl(0.6,0.5,J.scuff[2],-3.9,0.7,nf+0.003,0,0,0);})();
  /* ================= 1. BLACK METAL BUNK BED (NW corner, head to the north wall, ladder on the open east side at the foot) ================= */
  var BED={x0:-5.39,x1:-4.43,z0:-5.75,z1:-3.77}; /* along the west wall, NW corner left free for the floor lamp (photo 15: lamp in the corner past the bunk end) */
  (function(){var x0=BED.x0,x1=BED.x1,z0=BED.z0,z1=BED.z1, cx=(x0+x1)/2, cz=(z0+z1)/2, W=x1-x0, D=z1-z0, P=0.045, M2=J.metalB, LO=0.32, UP=1.28, TOP=1.72;
    [[x0+P/2,z0+P/2],[x1-P/2,z0+P/2],[x0+P/2,z1-P/2],[x1-P/2,z1-P/2]].forEach(function(p){bx(P,TOP,P,M2,p[0],TOP/2,p[1]); bx(P+0.008,0.014,P+0.008,J.black,p[0],0.007,p[1]); bx(P+0.006,0.01,P+0.006,J.black,p[0],TOP+0.005,p[1]);}); /* square-tube posts, feet, caps */
    [LO,UP].forEach(function(y){bx(0.03,0.06,D-2*P,M2,x0+P/2,y,cz); bx(0.03,0.06,D-2*P,M2,x1-P/2,y,cz); bx(W-2*P,0.06,0.03,M2,cx,y,z0+P/2); bx(W-2*P,0.06,0.03,M2,cx,y,z1-P/2); /* deck frame */
      for(var s=0;s<7;s++)bx(W-2*P-0.02,0.012,0.04,M2,cx,y-0.012,z0+0.18+s*(D-0.36)/6); }); /* metal slats */
    [z0+P/2,z1-P/2].forEach(function(zz){[[LO+0.03,0.66],[UP+0.03,TOP-0.01]].forEach(function(lv){var ya=lv[0],yb=lv[1]; bx(W-2*P,0.035,0.03,M2,cx,yb-0.0175,zz); bx(W-2*P,0.025,0.025,M2,cx,(ya+yb)/2,zz); [-0.2,0.2].forEach(function(dx){bx(0.022,yb-ya,0.022,M2,cx+dx,(ya+yb)/2,zz);});});}); /* head + foot ends */
    bx(0.03,0.035,D-2*P,M2,x0+P/2,TOP-0.03,cz); bx(0.025,0.025,D-2*P,M2,x0+P/2,UP+0.22,cz); /* wall-side guard rail */
    (function(){var za=z0+P, zb=z1-0.55; bx(0.03,0.035,zb-za,M2,x1-P/2,TOP-0.03,(za+zb)/2); bx(0.025,0.025,zb-za,M2,x1-P/2,UP+0.22,(za+zb)/2); bx(0.022,TOP-UP-0.06,0.022,M2,x1-P/2,(UP+0.03+TOP)/2,zb);})(); /* open-side guard rail, ladder bay at the foot */
    (function(){var top=UP+0.03, bot=0.0, lean=0.16, len=Math.hypot(top-bot,lean), ang=Math.atan2(lean,top-bot); var zs=[z1-0.47,z1-0.1]; /* ladder hooked on the east rail */
      zs.forEach(function(zz){bx(0.03,len,0.03,M2,x1+lean/2,(top+bot)/2,zz,0,0,ang); bx(0.035,0.014,0.035,J.black,x1+lean,0.007,zz);});
      for(var r=0;r<4;r++){var y=0.3+r*0.27; var x=x1+lean*(top-y)/(top-bot); bx(0.03,0.025,zs[1]-zs[0]-0.03,M2,x,y,(zs[0]+zs[1])/2);} })();
    /* lower bunk: mattress, BLUE fitted sheet, navy comforter crumpled toward the wall, PURPLE patterned blanket across the middle (hangs over the open side), black + white pillows */
    bx(W-2*P-0.04,0.16,D-2*P-0.04,J.mattress,cx,LO+0.11,cz); bx(W-2*P-0.025,0.172,D-2*P-0.025,J.sheetBl,cx,LO+0.109,cz); /* fitted sheet hides the mattress sides, top 0.515 */
    bx(W-2*P-0.12,0.07,1.05,J.duvetN,cx-0.04,0.545,cz+0.3,0.04,0,0.03); sph(0.2,J.duvetN,cx-0.18,0.56,cz-0.15,1.0,0.35,1.6,0,0.2,0); sph(0.16,J.duvetN,cx+0.12,0.56,cz+0.78,1.1,0.3,1.0); bx(0.02,0.18,0.55,J.duvetN,x1+0.0,0.45,cz+0.55,0,0,0.05);
    bx(0.7,0.045,0.62,J.blanketP,cx+0.06,0.6,cz-0.05,0.35,0,0.03); sph(0.14,J.blanketP,cx-0.1,0.62,cz+0.12,1.4,0.4,1.2,0,0.5,0); bx(0.03,0.24,0.5,J.blanketP,x1+0.01,0.48,cz-0.12,0.2,0,0.08); /* blanket body, a fold, the edge hanging over the rail */
    sph(0.22,J.pillowK,cx-0.14,0.58,z0+P+0.27,1.0,0.42,0.6,0,0.15,0); sph(0.21,J.pillow,cx+0.16,0.6,z0+P+0.42,1.0,0.45,0.62,0.2,-0.3,0); /* black pillow at the head, white pillow propped beside it */
    /* upper bunk: mattress, GREY fitted sheet, clothes piled along it (hoodies, tees, jeans, a grey fleece), no pillow case */
    bx(W-2*P-0.04,0.16,D-2*P-0.04,J.mattress,cx,UP+0.11,cz); bx(W-2*P-0.025,0.172,D-2*P-0.025,J.sheetGr,cx,UP+0.109,cz); /* top 1.475 */
    [[J.hoodie,-0.1,-0.75,0.2,1.2,0.45,1.4],[J.tee1,0.15,-0.6,0.14,1.3,0.4,1.1],[J.fleeceG,0.0,-0.25,0.2,1.5,0.5,1.4],[J.tee3,-0.18,-0.05,0.15,1.2,0.45,1.3],[J.jeans,0.17,0.15,0.16,1.1,0.35,1.6],[J.maroon,-0.05,0.38,0.15,1.4,0.45,1.1],
     [J.hoodie,0.12,0.55,0.17,1.2,0.5,1.2],[J.tee2,-0.16,0.62,0.12,1.3,0.4,1.1],[J.fleeceG,0.05,0.8,0.15,1.4,0.5,1.0],[J.tee1,-0.12,-0.4,0.1,1.2,0.4,1.0],[J.navy,0.18,-0.2,0.12,1.2,0.45,1.3]].forEach(function(c,i){sph(c[3],c[0],cx+c[1],1.475+c[3]*c[5]*0.4,cz+c[2],c[4],c[5]*0.78,c[6],0.12*(i%3-1),i*0.7,0);}); [[J.jeans,-0.08,-0.62,0.34,0.05,0.26,0.4],[J.tee3,0.1,0.02,0.3,0.035,0.24,-0.5],[J.hoodie,-0.1,0.3,0.36,0.06,0.3,0.9],[J.fleeceG,0.06,0.7,0.4,0.05,0.34,0.2],[J.tee1,0.12,-0.35,0.26,0.03,0.22,1.2]].forEach(function(c,i){bx(c[3],c[4],c[5],c[0],cx+c[1],1.49+c[4]/2+0.01*i,cz+c[2],c[6],0.08*(i%2?1:-1),0.06);}); /* folded + crumpled slabs between the lumps */
    bx(0.014,0.22,0.1,J.maroon,x1+0.012,UP+0.06,cz-0.35,-0.1,0,0.1); /* a white tee + a sleeve hanging over the rail */
    /* OWNER 12-09: CAESAR (Josiah's little brother) shares the room and sleeps on the TOP BUNK: his light-blue pillow, his phone (red case) on the sheet by the rail with the
       white charger cable threaded under the guard rail and dangling down the open side, and his kid-size red hoodie hung over the rail (the bunk itself does not move) */
    J.caesarP=pbr2('cotton_jersey',0.3,{color:0x86b4e8,roughness:1,normal:0.7,kinds:['normal','rough']}); J.caesarH=pbr2('polar_fleece',0.3,{color:0xc23a2c,roughness:1,normal:0.8,kinds:['normal','rough']});
    sph(0.22,J.caesarP,cx,1.535,z0+P+0.28,1.0,0.4,0.62); /* his pillow (cased) */
    (function(){var px=-4.56, pz=-5.6, a=0.3; bx(0.078,0.011,0.158,J.caesarH,px,1.4815,pz,a); bx(0.066,0.002,0.142,J.black,px,1.488,pz,a); /* phone, face up, red case */
      var C2=[[px+0.03,1.483,pz+0.075],[-4.47,1.488,-5.47],[-4.435,1.535,-5.455],[-4.405,1.49,-5.445],[-4.398,1.1,-5.43],[-4.404,0.8,-5.415]]; /* port -> mattress edge -> over the lower rail bar -> dangling */
      for(var i=0;i<C2.length-1;i++){var A=new THREE.Vector3(C2[i][0],C2[i][1],C2[i][2]), Bv=new THREE.Vector3(C2[i+1][0],C2[i+1][1],C2[i+1][2]), dv=Bv.clone().sub(A), ln=dv.length(); var cg=new THREE.CylinderGeometry(0.003,0.003,ln+0.004,6,1,true); cg.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),dv.normalize())); pt(cg,J.plastic,(A.x+Bv.x)/2,(A.y+Bv.y)/2,(A.z+Bv.z)/2);}
      bx(0.011,0.03,0.007,J.plastic,-4.404,0.785,-5.415); bx(0.006,0.008,0.003,J.grey,-4.404,0.767,-5.415); /* USB-C end swinging free */
      L.garment(pt,J.caesarH,x1-P/2+0.02,1.70,cz-0.05,R,{kind:'hoodie',len:0.4,w:0.25,dep:0.38,mat2:J.black}); /* his red hoodie over the open-side rail */})();
    /* under-bed storage bin (clear, pulled half out) */ bx(0.6,0.2,0.4,J.bin,cx,0.1,z1-0.1); bx(0.62,0.02,0.42,J.binLid,cx,0.21,z1-0.1); bx(0.56,0.15,0.36,J.tee3,cx,0.08,z1-0.1); pl(0.12,0.15,J.winter,cx,0.11,z1+0.1+0.002,0,0,0); bx(0.1,0.03,0.05,J.tee2,x1+0.25,0.015,z1+0.15,0.5); /* + a stray sock */
    col(cx,cz,W+0.06,D+0.06,1); col(x1+0.09,z1-0.28,0.2,0.42,1); /* bed + ladder foot */})();
  /* floor lamp: round black base, thin black pole, white drum shade (lit), bulb */
  var floorLamp=function(x,z,hgt){var hh=hgt||1.5; cyl(0.13,0.14,0.022,24,J.black,x,0.011,z); cyl(0.011,0.011,hh-0.05,10,J.black,x,(hh-0.05)/2+0.02,z); cyl(0.022,0.022,0.06,12,J.black,x,hh-0.09,z); sph(0.03,J.ledW,x,hh-0.04,z);
    pt(new THREE.CylinderGeometry(0.18,0.18,0.26,28,1,true),J.shade,x,hh,z); pt(new THREE.TorusGeometry(0.18,0.003,4,28),J.black,x,hh+0.13,z,R,0,0); pt(new THREE.TorusGeometry(0.18,0.003,4,28),J.black,x,hh-0.13,z,R,0,0); col(x,z,0.28,0.28,1);};
  var LAMPS=[{x:-5.235,z:-1.45,h:1.52},{x:-4.64,z:-6.2,h:1.55}] /* bunk lamp: in the corner just past the bunk head (north wall), visible beside the head posts */; LAMPS.forEach(function(l){floorLamp(l.x,l.z,l.h);}); /* desk corner (photo 12) + bunk corner (photo 15) */
  /* ================= 2. WHITE CORNER DESK in the SW corner (photo 12): main run on the west wall, return toward the room at the north end, white metal frame ================= */
  var DK={x0:-5.425,x1:-4.895,z0:-2.66,z1:-1.66,h:0.74,rx1:-4.35,rz0:-2.66,rz1:-2.18};
  (function(){var x0=DK.x0,x1=DK.x1,z0=DK.z0,z1=DK.z1,h=DK.h,rx1=DK.rx1,rz0=DK.rz0,rz1=DK.rz1, cx=(x0+x1)/2, cz=(z0+z1)/2, T=0.032, WM=J.wMetal;
    bx(x1-x0,0.025,z1-z0,J.lamW,cx,h-0.0125,cz); bx(rx1-x1+0.002,0.025,rz1-rz0,J.lamW,(x1+rx1)/2,h-0.0125,(rz0+rz1)/2); /* main top + return top */
    [[x0+0.03,z1-0.03],[x1-0.03,z1-0.03],[x0+0.03,z0+0.03],[rx1-0.03,rz0+0.03],[rx1-0.03,rz1-0.03]].forEach(function(p){bx(T,h-0.025,T,WM,p[0],(h-0.025)/2,p[1]); bx(T+0.01,0.01,T+0.06,WM,p[0],0.005,p[1]);}); /* legs + feet */
    bx(T,0.04,z1-z0-0.06,WM,x0+0.03,h-0.045,cz); bx(T,0.04,z1-z0-0.06,WM,x1-0.03,h-0.045,cz-0.24); bx(x1-x0-0.06,0.04,T,WM,cx,h-0.045,z1-0.03); bx(rx1-x0-0.06,0.04,T,WM,(x0+rx1)/2,h-0.045,z0+0.03); bx(rx1-x1,0.04,T,WM,(x1+rx1)/2,h-0.045,rz1-0.03); bx(T,0.04,rz1-rz0-0.06,WM,rx1-0.03,h-0.045,(rz0+rz1)/2); /* aprons */
    (function(){var dx=x1-x0-0.06, dy=h-0.2, len=Math.hypot(dx,dy); bx(x1-x0-0.06,T,T,WM,cx,0.12,z1-0.03); bx(len,0.022,0.022,WM,cx,0.12+dy/2,z1-0.03,0,0,Math.atan2(dy,dx));
      var dz=rz1-rz0-0.06, len2=Math.hypot(dz,dy); bx(T,T,rz1-rz0-0.06,WM,rx1-0.03,0.12,(rz0+rz1)/2); bx(0.022,0.022,len2,WM,rx1-0.03,0.12+dy/2,(rz0+rz1)/2,0,Math.atan2(dy,dz),0); bx(T,T,z1-z0-0.06,WM,x0+0.03,0.12,cz);})(); /* low bars + diagonal braces on both end frames + back bar */
    /* monitor (black, thin bezel, V stand) showing the game; gold PS5 standing upright to its left; RGB keyboard; RGB mouse pad + mouse at the corner */
    var mz=-2.22; bx(0.2,0.01,0.2,J.black,x0+0.15,h+0.005,mz); bx(0.03,0.14,0.05,J.black,x0+0.1,h+0.075,mz); bx(0.03,0.33,0.56,J.black,x0+0.13,h+0.1+0.165,mz); pl(0.53,0.30,J.mon,x0+0.13+0.0155,h+0.1+0.168,mz,0,R,0); bx(0.006,0.012,0.04,J.dark,x0+0.146,h+0.105,mz+0.2);
    (function(){var px=-5.25, pz=-1.82, b=h+0.012; cyl(0.06,0.065,0.012,20,J.black,px,h+0.006,pz); bx(0.08,0.37,0.23,J.black,px,b+0.185,pz); /* black core + base ring */
      [-1,1].forEach(function(s){bx(0.012,0.34,0.26,J.goldB,px+s*0.047,b+0.17,pz); var cg=new THREE.CylinderGeometry(0.13,0.13,0.012,24,1,false,0,Math.PI); cg.scale(0.35,1,1); pt(cg,J.goldB,px+s*0.047,b+0.34,pz,0,0,R); bx(0.012,0.05,0.2,J.goldB,px+s*0.047,b+0.015,pz);}); /* gold side panels with a rounded crown */
      bx(0.004,0.07,0.16,J.black,px+0.055,b+0.3,pz-0.01); for(var f=0;f<7;f++)bx(0.006,0.005,0.15,J.chrome,px+0.057,b+0.272+f*0.009,pz-0.01); bx(0.006,0.004,0.03,J.ledW,px+0.042,b+0.02,pz+0.12);})(); /* chrome vent fins, power LED */
    bx(0.15,0.022,0.44,J.black,-5.08,h+0.011,mz+0.02); (function(){var kg=L.planeG(0.42,0.14); kg.rotateX(-R); kg.rotateY(R); pt(kg,J.keys,-5.08,h+0.0225,mz+0.02);})(); bx(0.004,0.004,0.25,J.black,-5.16,h+0.002,mz-0.25,0.4); /* keyboard + cable */
    (function(){var pg=L.planeG(0.26,0.24); pg.rotateX(-R); pg.rotateY(R); bx(0.24,0.004,0.26,J.black,-5.06,h+0.002,-2.52); pt(pg,J.pad,-5.06,h+0.0045,-2.52); sph(0.032,J.black,-5.03,h+0.02,-2.5,1.9,0.65,1.1,0,0.1,0); bx(0.05,0.003,0.004,J.rgb2,-5.02,h+0.033,-2.5,0.1); bx(0.04,0.003,0.004,J.rgb,-5.07,h+0.03,-2.5,0.1);})(); /* pad + RGB mouse */
    /* desk clutter (photo 12): blue lighter, papers + wrappers, white earbud case + crumpled napkins on the return, cables */
    bx(0.07,0.03,0.03,J.psBlue,-5.0,h+0.015,-1.92,0.3); bx(0.12,0.004,0.09,J.paper,-5.1,h+0.002,-1.72,0.4); bx(0.09,0.003,0.06,J.tee1,-5.17,h+0.004,-1.98,-0.6); bx(0.004,0.004,0.3,J.plastic,-5.0,h+0.002,-1.85,1.2);
    bx(0.06,0.03,0.05,J.plastic,-4.5,h+0.015,-2.28,0.2); sph(0.07,J.paper,-4.46,h+0.03,-2.5,1.3,0.45,1.1); sph(0.05,J.paper,-4.56,h+0.025,-2.55,1.2,0.5,1.0); bx(0.08,0.04,0.06,J.book3,-4.66,h+0.02,-2.58,0.3);
    /* black PC tower under the return: purple/blue LED strips on the front (chevron), glowing side window */
    (function(){var tx=-4.53, tz=-2.44; bx(0.2,0.44,0.42,J.black,tx,0.24,tz); [-1,1].forEach(function(s){bx(0.03,0.02,0.4,J.black,tx+s*0.07,0.01,tz);}); var fz=tz+0.211; bx(0.012,0.22,0.004,J.ledP,tx-0.035,0.33,fz,0,0,-0.38); bx(0.012,0.22,0.004,J.ledB,tx+0.035,0.33,fz,0,0,0.38); bx(0.01,0.16,0.004,J.ledP,tx,0.13,fz); bx(0.005,0.005,0.004,J.ledW,tx+0.06,0.43,fz);
      bx(0.004,0.34,0.32,J.glowP,tx+0.101,0.26,tz-0.02); bx(0.004,0.006,0.32,J.ledB,tx+0.102,0.43,tz-0.02); bx(0.004,0.006,0.32,J.ledP,tx+0.102,0.09,tz-0.02);
      bx(0.004,0.004,0.6,J.black,tx-0.2,0.005,tz+0.05,0.2); bx(0.004,0.4,0.004,J.black,-5.41,0.45,-2.05); bx(0.004,0.4,0.004,J.plastic,-5.4,0.45,-2.1); bx(0.01,0.11,0.07,J.plastic,x0+0.006,0.32,-2.0); bx(0.006,0.03,0.016,J.black,x0+0.013,0.33,-2.0);})(); /* cables to the wall outlet */
    /* power strip + small black trash can by the lamp corner */ var sx=x0+0.3, sz=z1-0.5; bx(0.28,0.035,0.06,J.plastic,sx,0.018,sz,1.4); cyl(0.1,0.085,0.24,16,J.dark,-4.75,0.12,-1.42); bx(0.09,0.02,0.06,J.orange,-4.75,0.21,-1.43,0.4); col(-4.75,-1.42,0.22,0.22,1);
    col(cx,cz,x1-x0,z1-z0,1); col((x1+rx1)/2,(rz0+rz1)/2,rx1-x1,rz1-rz0,1);})();
  /* ================= 3. BLACK desk chair (owner 12-09: BLACK): padded seat + high back, armrests, gas lift, 5-star base, casters ================= */
  (function(){var cx=-4.6, cz=-1.92, yaw=R+0.2; function T(ox,oz){return [cx+ox*Math.cos(yaw)+oz*Math.sin(yaw),cz-ox*Math.sin(yaw)+oz*Math.cos(yaw)];}
    function cb(w,h,d,mat,ox,y,oz,rx){var p=T(ox,oz); var geo=L.boxG(w,h,d); if(rx)geo.rotateX(rx); pt(geo,mat,p[0],y,p[1],0,yaw,0);}
    cb(0.5,0.1,0.5,J.chairK,0,0.48,0); cb(0.08,0.07,0.44,J.chairK2,-0.22,0.55,0.0); cb(0.08,0.07,0.44,J.chairK2,0.22,0.55,0.0); cb(0.3,0.03,0.08,J.chairK2,0,0.5,0.24);
    cb(0.46,0.62,0.09,J.chairK,0,0.86,0.21,0.12); cb(0.08,0.52,0.11,J.chairK2,-0.235,0.84,0.21,0.12); cb(0.08,0.52,0.11,J.chairK2,0.235,0.84,0.21,0.12); cb(0.22,0.1,0.06,J.chairK2,0,1.12,0.17,0.12); cb(0.3,0.08,0.05,J.chairK2,0,0.74,0.15,0.12);
    [-1,1].forEach(function(s){cb(0.06,0.03,0.26,J.black,s*0.3,0.7,-0.02); cb(0.03,0.16,0.03,J.black,s*0.3,0.6,0.02);});
    var p0=T(0,0); cyl(0.035,0.035,0.32,14,J.dark,p0[0],0.27,p0[1]); cyl(0.05,0.05,0.04,14,J.black,p0[0],0.42,p0[1]);
    for(var k=0;k<5;k++){var a=k*Math.PI*2/5+0.3; var ex=Math.cos(a)*0.17, ez=Math.sin(a)*0.17; bx(0.3,0.03,0.04,J.black,p0[0]+ex,0.06,p0[1]+ez,-a); sph(0.028,J.dark,p0[0]+ex*1.75,0.03,p0[1]+ez*1.75);}
    col(cx,cz,0.6,0.6,1);})();
  /* ================= 4. WOOD DRESSER in the NE corner against the north wall (WIC_POS = the clothing point): oak carcass, 2+2+1 drawers, nickel knobs, top drawer ajar with clothes; clutter on top ================= */
  var DR={cx:-2.2,cz:-6.185,w:1.0,h:1.55,d:0.48}; /* owner 12-09: TALL wood chest of drawers, top at ~1.55 m (eye level) */ /* cx = WIC_POS.x (world 397.8); top overhang ends 2 cm short of the east wall face (-1.66) */
  (function(){var cx=DR.cx,cz=DR.cz,w=DR.w,h=DR.h,d=DR.d; var zf=cz+d/2; /* south face (toward the room) */
    bx(w,h-0.06,d-0.02,J.oak,cx,(h-0.06)/2+0.03,cz); bx(w+0.04,0.03,d+0.03,J.oak,cx,h-0.015,cz-0.005); bx(w-0.08,0.04,d-0.08,J.oakD,cx,0.02,cz); /* carcass, top, plinth */
    bx(0.03,h-0.06,d-0.02,J.oakD,cx-w/2+0.015,(h-0.06)/2+0.03,cz); bx(0.03,h-0.06,d-0.02,J.oakD,cx+w/2-0.015,(h-0.06)/2+0.03,cz); /* darker end stiles */
    function drawer(x,y,dw,dh,out){out=out||0; bx(dw,dh,0.018,J.oak,x,y,zf+0.009+out); bx(dw-0.03,dh-0.03,0.004,J.oakD,x,y,zf+0.02+out); if(out>0){bx(dw-0.03,0.06,out,J.oakD,x,y-0.055,zf+out/2); bx(0.012,dh-0.03,out,J.oakD,x-dw/2+0.02,y,zf+out/2); bx(0.012,dh-0.03,out,J.oakD,x+dw/2-0.02,y,zf+out/2);}
      var kn=[]; if(dw>0.6)kn=[x-0.18,x+0.18]; else kn=[x]; kn.forEach(function(kx){cyl(0.006,0.006,0.02,8,J.nickel,kx,y,zf+0.03+out,R,0,0); sph(0.014,J.nickel,kx,y,zf+0.042+out);});}
    drawer(cx-0.235,1.39,0.45,0.2); drawer(cx+0.235,1.39,0.45,0.2); drawer(cx,1.13,0.92,0.28,0.07); drawer(cx,0.83,0.92,0.28); drawer(cx,0.53,0.92,0.28); drawer(cx,0.23,0.92,0.28); /* 2 small + 4 wide drawers, 2nd row pulled out */
    /* rolled socks + a tee in the open drawer */ [[-0.24,0.3],[-0.08,0.45],[0.12,0.3]].forEach(function(s,i){sph(0.03,[J.tee2,J.tee1,J.sheetB][i],cx+s[0],1.14,zf+0.035,1,0.8,1);}); bx(0.16,0.03,0.05,J.tee3,cx+0.3,1.14,zf+0.035);
    /* top clutter (y = h), 2026: folded tees (back west), phone on a charger with a lit lock screen, earbud case, gold watch, du-rag + wave brushes + hair products (east), shades, deodorant, framed school photo (the one framed thing) */
    [[J.tee1,0],[J.tee2,0.03],[J.tee3,0.06]].forEach(function(t,i){bx(0.28-i*0.01,0.03,0.22,t[0],cx-0.3,h+0.015+t[1],cz-0.1,0.04*i);});
    (function(){var px=cx-0.46, pz=cz+0.17; bx(0.075,0.008,0.155,J.black,px,h+0.004,pz,0.2); var ps=L.planeG(0.066,0.142); ps.rotateX(-R); ps.rotateY(0.2); pt(ps,J.lock,px,h+0.0085,pz); /* phone face-up */
      bx(0.004,0.004,0.14,J.plastic,px-0.02,h+0.002,pz-0.15,0.5); bx(0.004,0.004,0.12,J.plastic,cx-0.56,h+0.002,cz-0.2,1.2); bx(0.004,h-0.3,0.004,J.plastic,cx-0.525,(h-0.3)/2+0.3,cz-0.1); bx(0.1,0.004,0.004,J.plastic,cx-0.57,0.3,cz-0.2); bx(0.07,0.11,0.012,J.plastic,cx-0.62,0.3,-6.425+0.006); /* tangled cable down the west side to a wall plug */})();
    bx(0.05,0.025,0.03,J.plastic,cx-0.36,h+0.0125,cz+0.2,0.3); bx(0.05,0.004,0.03,J.plastic,cx-0.36,h+0.032,cz+0.185,0.3,-0.6); bx(0.004,0.003,0.003,J.rgb2,cx-0.345,h+0.027,cz+0.215); /* earbud case, lid cracked */
    pt(new THREE.TorusGeometry(0.022,0.004,6,16),J.gold,cx-0.4,h+0.005,cz+0.04,R,0,0); bx(0.03,0.01,0.03,J.gold,cx-0.4,h+0.006,cz+0.04); bx(0.022,0.003,0.022,J.black,cx-0.4,h+0.012,cz+0.04); /* gold watch */
    bx(0.2,0.02,0.14,J.durag,cx-0.2,h+0.01,cz+0.12,0.3); sph(0.06,J.durag,cx-0.22,h+0.02,cz+0.1,1.4,0.5,1); bx(0.03,0.008,0.2,J.durag,cx-0.25,h+0.004,cz+0.18,0.1); bx(0.03,0.16,0.006,J.durag,cx-0.27,h-0.08,zf+0.033); /* du-rag, tail hanging over the front edge */
    bx(0.11,0.03,0.06,J.oakD,cx+0.3,h+0.015,cz+0.12,0.2); bx(0.1,0.01,0.05,J.dark,cx+0.3,h+0.035,cz+0.12,0.2); bx(0.12,0.02,0.055,J.black,cx+0.42,h+0.01,cz+0.12,-0.1); /* wave brush + palm brush */
    [[cx+0.3,cz-0.02,J.deoCap],[cx+0.38,cz-0.05,J.orange],[cx+0.44,cz+0.04,J.book3]].forEach(function(j){cyl(0.035,0.035,0.045,14,J.plastic,j[0],h+0.0225,j[1]); cyl(0.036,0.036,0.012,14,j[2],j[0],h+0.051,j[1]);}); cyl(0.028,0.028,0.17,14,J.nickel,cx+0.46,h+0.085,cz-0.15); cyl(0.02,0.02,0.03,12,J.black,cx+0.46,h+0.185,cz-0.15); /* 3 hair-product jars + spray can */
    cyl(0.024,0.024,0.14,14,J.deo,cx+0.25,h+0.07,cz-0.14); cyl(0.022,0.022,0.03,14,J.deoCap,cx+0.25,h+0.155,cz-0.14); cyl(0.02,0.02,0.12,14,J.deoCap,cx+0.31,h+0.06,cz-0.08);
    bx(0.14,0.04,0.015,J.black,cx+0.2,h+0.02,cz+0.2,0.3); bx(0.12,0.03,0.003,J.glass,cx+0.2,h+0.02,cz+0.21,0.3); /* folded shades */
    bx(0.16,0.125,0.012,J.black,cx+0.1,h+0.0725,cz-0.14,0.25); pl(0.14,0.105,J.photo,cx+0.1+0.0065*Math.sin(0.25),h+0.0725,cz-0.14+0.0065*Math.cos(0.25),0,0.25,0); /* standing school-portrait frame */
    pl(0.07,0.07,J.stk.row,cx-w/2-0.0006,0.5,cz+0.1,0,-R,0); pl(0.06,0.06,J.stk.bird,cx-w/2-0.0006,0.42,cz+0.02,0,-R,0); /* stickers on the dresser's west side */
    col(cx,cz,w+0.04,d+0.03,1);})();
  /* ================= 5. TV on the east wall OPPOSITE the bunk (photo 20): black 3-tier metal shelf stand (tube posts, black shelves), flat TV on its feet on the top tier, book + clutter on the lower tiers ================= */
  var TV={x:-1.83,z:-4.4,cy:0.98,w:0.96,h:0.56};
  (function(){var ef=-1.66, sd=0.38, sw=0.92, sx=ef-0.02-sd/2, sz=TV.z, M2=J.metalB, tx=TV.x, cy=TV.cy, w=TV.w, h=TV.h;
    [[sx-sd/2+0.02,sz-sw/2+0.02],[sx+sd/2-0.02,sz-sw/2+0.02],[sx-sd/2+0.02,sz+sw/2-0.02],[sx+sd/2-0.02,sz+sw/2-0.02]].forEach(function(p){cyl(0.018,0.018,0.64,12,M2,p[0],0.32,p[1]); cyl(0.024,0.024,0.014,12,J.black,p[0],0.007,p[1]); cyl(0.02,0.02,0.01,12,J.black,p[0],0.645,p[1]);});
    [0.07,0.33,0.62].forEach(function(y){bx(sd,0.018,sw,J.black,sx,y,sz);}); /* three tiers (top at 0.629) */
    [-1,1].forEach(function(s){bx(0.16,0.012,0.03,J.black,tx-0.02,0.635,sz+s*0.36); bx(0.02,0.07,0.03,J.black,tx,0.67,sz+s*0.36,0,0,0.2);}); /* TV feet */
    bx(0.05,h,w,J.black,tx,cy,sz); bx(0.004,h-0.03,w-0.03,J.dark,tx-0.026,cy,sz); pl(w-0.04,h-0.04,J.tv,tx-0.029,cy,sz,0,-R,0); bx(0.006,0.01,0.05,J.grey,tx-0.03,cy-h/2+0.008,sz);
    /* top tier: cable box + stacked papers + remote; middle tier: teal hardcover book, game cases, console; bottom: bags, a red box, a tub of odds and ends */
    bx(0.2,0.05,0.2,J.black,sx-0.02,0.654,sz-0.35); bx(0.21,0.035,0.28,J.paper,sx-0.05,0.646,sz+0.28,0.05); bx(0.04,0.015,0.16,J.black,sx-0.12,0.637,sz+0.05,0.3);
    bx(0.24,0.05,0.32,J.book3,sx-0.03,0.364,sz-0.05,0.04); bx(0.23,0.012,0.31,J.paper,sx-0.03,0.364,sz-0.05,0.04); bx(0.22,0.06,0.3,J.black,sx,0.369,sz+0.3); for(var i=0;i<4;i++)bx(0.14,0.17,0.015,[J.plastic,J.psBlue,J.plastic,J.psBlue][i],sx+0.05,0.424,sz-0.38+i*0.02);
    bx(0.3,0.18,0.26,J.tee1,sx+0.02,0.17,sz+0.3,0.1); bx(0.28,0.1,0.3,J.bin,sx,0.13,sz-0.25); bx(0.24,0.07,0.26,J.jeans,sx,0.12,sz-0.25); sph(0.1,J.bag,sx-0.05,0.16,sz+0.02,1.2,0.8,1.0);
    bx(0.006,0.62,0.006,J.black,tx+0.02,0.34,sz-0.2); bx(0.006,0.006,0.5,J.black,sx+0.12,0.004,sz-0.6,0.3); /* power + HDMI cables */
    col(sx,sz,sd+0.04,sw+0.04,1);})();
  /* ================= 6. POSTERS, pennant, name sign, shelf by the door, small table, sneaker boxes, hamper, backpack, basketball, rug ================= */
  (function(){var ef=-1.66, sf=-1.26, nf=-6.425, wf=-5.425; /* wall faces */
    /* 2026 WALLS (printed at school / dollar store / tape, nothing framed): east wall = purple-and-black football jersey pinned at z -2.35 + dirt-bike 'WHEELS UP' print at z -3.15;
       north wall = hoops print + 2026 wall calendar; west wall = taped skyline sheet south of the window; south wall = '410' / 'BMORE' / 'CHARM CITY' sheets above the shelf, hooks + hoodie + bucket hat east of the door, leaning mirror, mini hoop over the door */
    function tape(axis,c,a,y,sign){bx(axis==='x'?0.035:0.003,0.03,axis==='x'?0.003:0.035,J.plastic,axis==='x'?a:c+sign*0.006,y,axis==='x'?c+sign*0.006:a);}
    pl(0.62,0.72,J.jersey,ef-0.006,1.65,-2.65,0,-R,0); bx(0.014,0.014,0.014,J.plastic,ef-0.008,1.99,-2.88); bx(0.014,0.014,0.014,J.plastic,ef-0.008,1.99,-2.42); /* jersey (transparent canvas) + 2 white thumbtacks at the shoulders; OWNER 12-09: shifted 0.3 m north, clear of the new door casing */
    pl(0.6,0.9,J.dirt,ef-0.004,1.6,-3.3,0,-R,0); [[-3.58,2.03],[-3.02,2.03],[-3.58,1.17],[-3.02,1.17]].forEach(function(t){tape('z',ef,t[0],t[1],-1);});
    pl(0.42,0.6,J.hoops2,-3.0,1.68,nf+0.004,0,0,0); [[-3.19,1.96],[-2.81,1.96],[-3.19,1.40],[-2.81,1.40]].forEach(function(t){tape('x',nf,t[0],t[1],1);});
    pl(0.28,0.42,J.cal2,-2.4,1.98,nf+0.004,0,0,0); bx(0.01,0.01,0.012,J.nickel,-2.4,2.2,nf+0.006); /* 2026 calendar on a nail, above the tall dresser */
    /* (12-09: the taped skyline sheet over the desk is gone: photo 12 shows a bare scuffed wall there) */
    [[-4.85,J.s410],[-4.6,J.sBmore],[-4.35,J.sCharm]].forEach(function(s){pl(0.216,0.279,s[1],s[0],1.85,sf-0.004,0,Math.PI,0); [[-0.1,0.13],[0.1,0.13],[-0.1,-0.13],[0.1,-0.13]].forEach(function(t){tape('x',sf,s[0]+t[0],1.85+t[1],-1);});});
    /* hooks east of the door: purple fleece hoodie + a black bucket hat above the mirror */ bx(0.02,0.06,0.03,J.nickel,-2.15,1.78,sf-0.015); L.garment(pt,J.purpleF,-2.15,1.76,sf-0.005,Math.PI,{kind:'hoodie',len:0.6,w:0.36,mat2:J.black});
    bx(0.02,0.06,0.03,J.nickel,-2.75,1.88,sf-0.015); cyl(0.12,0.1,0.07,20,J.hamper,-2.75,1.8,sf-0.055,R,0,0); pt(new THREE.TorusGeometry(0.135,0.012,6,24),J.hamper,-2.75,1.8,sf-0.085,0,0,0); /* bucket hat: crown + brim */
    /* cheap door mirror (black plastic frame) leaning on the south wall, stickers near the top corner */ bx(0.37,1.22,0.006,J.black,-2.6,0.615,sf-0.045,0,0.06,0); bx(0.35,1.2,0.012,J.mirror,-2.6,0.615,sf-0.054,0,0.06,0);
    (function(){[[J.stk.crab,-2.72,1.12],[J.stk.tin,-2.66,1.05],[J.stk.bird,-2.73,1.0]].forEach(function(s){var g2=L.planeG(0.06,0.06); g2.rotateY(Math.PI); g2.rotateX(0.06); pt(g2,s[0],s[1],s[2],sf-0.0606+0.06*(s[2]-0.615));});})();
    /* mini basketball hoop on the room side of the door head (OWNER 12-09: the door moved to the east wall, z -2.25..-1.35, head 2.1) + mini ball on the floor */ bx(0.01,0.2,0.3,J.plastic,ef-0.03,2.25,-1.8); bx(0.012,0.07,0.1,J.orange,ef-0.037,2.2,-1.8); pt(new THREE.TorusGeometry(0.09,0.008,8,20),J.orange,ef-0.13,2.16,-1.8,R,0,0);
    for(var n=0;n<8;n++){var a=n/8*Math.PI*2; cyl(0.0015,0.0015,0.13,4,J.tee2,ef-0.13+Math.cos(a)*0.075,2.095,-1.8+Math.sin(a)*0.075,0.3*Math.sin(a),0,-0.3*Math.cos(a));} sph(0.06,J.ball,-3.05,0.06,-2.15,1,1,1,0.4,0.6,0);
    /* floating shelf on the south wall west of the door: books + ONE rec-league trophy (toy car gone) */ bx(0.7,0.03,0.2,J.lam,-4.6,1.42,sf-0.1); [-4.85,-4.35].forEach(function(x){bx(0.03,0.1,0.14,J.nickel,x,1.35,sf-0.07);});
    [[J.book1,0.03,0.2],[J.book2,0.025,0.22],[J.book3,0.035,0.19],[J.book4,0.03,0.2],[J.book1,0.02,0.18]].forEach(function(b,i){bx(b[1],b[2],0.15,b[0],-4.9+i*0.036,1.435+b[2]/2,sf-0.1,0,0,i===4?-0.25:0);});
    bx(0.06,0.02,0.06,J.black,-4.5,1.445,sf-0.1); cyl(0.01,0.014,0.07,10,J.gold,-4.5,1.49,sf-0.1); cyl(0.04,0.018,0.07,14,J.gold,-4.5,1.56,sf-0.1);
    /* LED strip along the wall-ceiling line (purple / blue 0.6 m sections) on the east, north and west walls; driver box + cord at the dresser corner */
    (function(){var y=HR-0.05; function run(axis,c,a0,a1){var n=Math.ceil((a1-a0)/0.6); for(var i=0;i<n;i++){var s0=a0+i*0.6, s1=Math.min(a1,s0+0.6); var m=(i%2)?J.ledB:J.ledP; if(axis==='x')bx(s1-s0,0.006,0.012,m,(s0+s1)/2,y,c); else bx(0.012,0.006,s1-s0,m,c,y,(s0+s1)/2);}}
      run('z',ef-0.006,-6.42,-1.28); run('x',nf+0.006,-5.42,-1.67); run('z',wf+0.006,-6.42,-1.28); bx(0.06,0.02,0.03,J.black,ef-0.035,y-0.03,-6.39); bx(0.004,y-0.9,0.004,J.black,ef-0.01,(y+0.9)/2-0.02,-6.41);})();
    /* (12-09: the bedsheet blackout over the west window is gone: not in the owner photos) */
    /* SNEAKERS (the pride item): 5 labelled boxes in 2 stacks against the east wall, lids askew, one lid leaning on the wall; shoe-cleaning kit on the short stack */
    var SB={x:ef-0.13,z:-3.3}; [[SB.z,0],[SB.z,1],[SB.z,2],[SB.z-0.38,3],[SB.z-0.38,4]].forEach(function(b,i){var lvl=(i<3)?i:i-3; var yy=0.065+lvl*0.142, zz=b[0]+(lvl===2?0.02:0), ry=(lvl===2?0.06:0); bx(0.23,0.13,0.35,J.boxC[b[1]],SB.x,yy,zz,ry); bx(0.232,0.012,0.352,J.boxC[b[1]],SB.x,yy+0.071,zz+(lvl===2?0.03:0),ry+(lvl===2?0.12:0));
      var lx2=SB.x-0.1157*Math.cos(ry)+0.09*Math.sin(ry), lz2=zz+0.1157*Math.sin(ry)+0.09*Math.cos(ry); pl(0.12,0.08,J.lbl[b[1]],lx2,yy,lz2,0,-R+ry,0);});
    cyl(0.025,0.025,0.1,12,J.plastic,SB.x-0.02,0.335,SB.z-0.32); bx(0.1,0.03,0.035,J.oakD,SB.x,0.30,SB.z-0.45,0.3); bx(0.09,0.01,0.03,J.dark,SB.x,0.32,SB.z-0.45,0.3); /* shoe-cleaning kit on the short stack */
    /* two clear bins of clothes stacked against the south wall where his old hall door was (OWNER 12-09: the SE corner is his new door), trash-bag of laundry beside them (west of the mirror; the hamper sits west of the bins so a 0.45 m walker gets from the door past the sneaker row) */ (function(){var bxx=-3.5, bz=-1.5; [0,0.37].forEach(function(y,i){bx(0.58,0.33,0.40,J.bin,bxx,y+0.165,bz); bx(0.6,0.03,0.42,J.binLid,bxx,y+0.345,bz); bx(0.52,0.28,0.34,[J.tee1,J.jeans][i],bxx,y+0.15,bz); sph(0.14,[J.tee2,J.tee3][i],bxx+0.1,y+0.22,bz,1.4,0.5,1.0);});
      sph(0.22,J.bag,-3.0,0.19,-1.47,0.95,0.85,0.9); sph(0.05,J.bag,-3.0,0.39,-1.47); col(bxx,bz,0.62,0.44,1);})();
    /* laundry hamper against the south wall west of the bins (dark mesh, chrome rim) with clothes spilling out */ var HX=-4.06, HZ=-1.5; cyl(0.2,0.17,0.58,20,J.hamper,HX,0.29,HZ); pt(new THREE.TorusGeometry(0.2,0.008,6,20),J.chrome,HX,0.58,HZ,R,0,0); cyl(0.17,0.17,0.02,20,J.dark,HX,0.01,HZ);
    sph(0.12,J.tee1,HX,0.6,HZ,1.3,0.5,1.2); sph(0.1,J.jeans,HX+0.12,0.62,HZ+0.1,1.3,0.5,1.0); sph(0.08,J.tee2,HX-0.1,0.65,HZ-0.08,1.2,0.5,1.1); bx(0.22,0.05,0.3,J.jeans,HX-0.05,0.03,HZ-0.3,0.5); sph(0.06,J.tee2,HX+0.05,0.05,HZ-0.32,1.4,0.6,1.2);
    /* clothes on the floor: 3 crumpled piles, a honey-bun wrapper by the bunk, a folded worksheet by the backpack */ [[J.tee1,-3.3,-5.3,0.4],[J.jeans,-2.75,-2.75,-0.6],[J.hoodie,-3.95,-3.35,0.9]].forEach(function(p){sph(0.16,p[0],p[1],0.04,p[2],1.4,0.3,1.1,0,p[3],0); sph(0.1,p[0],p[1]+0.06,0.06,p[2]-0.03,1.2,0.6,0.9,0.3,p[3]+0.5,0); sph(0.07,p[0],p[1]-0.08,0.05,p[2]+0.05,1.1,0.7,1.0,-0.2,p[3]-0.4,0);}); /* crumpled piles: flat base + two lumps (not a flat disc) */ bx(0.1,0.006,0.07,J.plastic,-4.2,0.003,-5.0,0.7); pl(0.21,0.28,J.paper,-4.15,0.004,-2.35,-R,0,0.3);
    /* backpack leaning on the desk pedestal (navy) with a lanyard + student transit pass clipped on; basketball by the dresser */
    (function(){var bxp=-5.22, bzp=-3.25; /* 12-09: moved under the west window (the corner desk + chair took its old spot) */ bx(0.3,0.42,0.16,J.navy,bxp,0.21,bzp,-0.3,0,0); cyl(0.08,0.08,0.3,14,J.navy,bxp,0.42,bzp,0,-0.3,R); bx(0.2,0.16,0.05,J.navyD,bxp-0.03,0.14,bzp+0.1,-0.3); bx(0.3,0.08,0.165,J.navyD,bxp,0.06,bzp,-0.3); bx(0.05,0.3,0.015,J.navyD,bxp-0.1,0.25,bzp-0.085,-0.3); bx(0.05,0.3,0.015,J.navyD,bxp+0.1,0.25,bzp-0.085,-0.3); pt(new THREE.TorusGeometry(0.04,0.008,6,12),J.navyD,bxp,0.47,bzp,0,0,0);
      bx(0.02,0.28,0.003,J.tee1,bxp+0.13,0.3,bzp+0.1,-0.3); pl(0.054,0.07,J.buspass,bxp+0.13,0.13,bzp+0.103,0,-0.3,0);})();
    sph(0.12,J.ball,-2.95,0.12,-5.75,1,1,1,0.3,0.8,0);
    /* box fan in front of the north window (yellowed white, 12 slats, 5-blade hub, dial, cord) + helmet and kick scooter leaning in the NE corner */
    (function(){var fx=-3.75, fz=-6.2; /* 12-09: shifted east (bunk lamp in the corner) */ bx(0.5,0.5,0.06,J.fanBody,fx,0.29,fz-0.02); bx(0.5,0.025,0.1,J.fanBody,fx,0.0525,fz); bx(0.5,0.025,0.1,J.fanBody,fx,0.5275,fz); bx(0.025,0.5,0.1,J.fanBody,fx-0.2375,0.29,fz); bx(0.025,0.5,0.1,J.fanBody,fx+0.2375,0.29,fz); [-0.2,0.2].forEach(function(o){bx(0.08,0.04,0.14,J.fanBody,fx+o,0.02,fz);});
      cyl(0.2,0.2,0.012,20,J.dark,fx,0.29,fz+0.016,R,0,0); for(var b=0;b<5;b++){bx(0.17,0.07,0.004,J.grey,fx+Math.cos(b*1.2566)*0.1,0.29+Math.sin(b*1.2566)*0.1,fz+0.03,0,0,b*1.2566+0.4);} cyl(0.03,0.03,0.03,12,J.dark,fx,0.29,fz+0.035,R,0,0);
      for(var s=0;s<12;s++)bx(0.45,0.006,0.004,J.grey,fx,0.085+s*0.036,fz+0.052); cyl(0.02,0.02,0.015,12,J.dark,fx,0.547,fz); bx(0.004,0.004,0.3,J.black,fx+0.2,0.01,fz-0.05,0.4); col(fx,fz,0.54,0.16,1);
      var sx2=-1.75, sz2=-5.6; bx(0.1,0.03,0.55,J.black,sx2,0.05,sz2); [-0.3,0.3].forEach(function(o){cyl(0.06,0.06,0.025,14,J.dark,sx2,0.06,sz2+o,0,0,R);}); cyl(0.015,0.015,0.8,10,J.nickel,-1.73,0.47,sz2+0.3,0,0,-0.08); bx(0.02,0.02,0.36,J.black,-1.7,0.87,sz2+0.3); [-0.16,0.16].forEach(function(o){cyl(0.014,0.014,0.09,10,J.dark,-1.7,0.87,sz2+0.3+o,R,0,0);}); col(-1.70,sz2,0.08,0.6,1); /* thin collider hugging the wall: keeps the dresser-front goal (WIC_POS +1 m south) clear of it */
      sph(0.13,J.helmet,-1.84,0.11,-5.12,1,0.85,1.1); bx(0.22,0.06,0.02,J.glass,-1.84,0.13,-4.98); bx(0.03,0.004,0.24,J.purple,-1.84,0.222,-5.12); /* helmet against the east wall between the scooter and the TV unit (out of the dresser approach) */})();
    /* (12-09: the grey area rug is gone: the photos show bare tan carpet) */
    col(SB.x,SB.z-0.19,0.26,0.74,1); col(HX,HZ,0.44,0.44,1); col(-1.83,-2.85,0.32,0.54,1); /* box stacks, hamper, sneaker row (FIX 12-09: two pairs, ends at z -2.58, clear of the north jamb so the walker slides through his door) */})();
  /* ================= 7. HALLWAY: runner, plant stand at the west end, framed print on the south wall, laundry basket by the bathroom door, smoke detector ================= */
  /* OWNER 12-09: the hallway is gone. THE LANDING: one square piece of tan carpet (same carpet as his room) over x -1.54..2.54, z -2.54..0.84 + the stair bay, the old runner dropped;
     '410' sheet by his door, framed skyline print on the bay wall facing the stairs, laundry basket by the bathroom door, smoke detector, key rail between his door and Mom's */
  (function(){var tc=J.carpetT; bx(4.08,0.006,3.38,tc,0.5,0.004,-0.85); bx(1.7,0.006,1.56,tc,3.39,0.004,-0.36); bx(0.25,0.006,0.42,tc,2.665,0.004,0.63); /* landing, stair bay (to the top step), SE corner by the stair wall */
    /* taped '410' sheet on the landing side of Josiah's door, north of the casing (replaces the neon name sign) */ pl(0.216,0.279,J.s410,-1.54+0.004,1.65,-2.405,0,R,0); [[-0.1,0.13],[0.1,0.13],[-0.1,-0.13],[0.1,-0.13]].forEach(function(t){bx(0.003,0.03,0.035,J.plastic,-1.54+0.006,1.65+t[1],-2.405+t[0]);});
    /* framed skyline print on the stair bay's north wall, facing the stairs */ bx(0.92,0.64,0.035,J.black,3.45,1.58,-1.14+0.0175); bx(0.88,0.6,0.01,J.paper,3.45,1.58,-1.14+0.038); pl(0.84,0.56,J.print,3.45,1.58,-1.14+0.044,0,0,0);
    /* white laundry basket (oval, handles) with towels by the L2 bathroom door (east of it, under the frame) */ var lx=0.6, lz=0.5; /* basket back (z 0.72) clears the landing's south wall face at 0.84 */ var lb=new THREE.CylinderGeometry(0.22,0.19,0.36,22,1,true); lb.scale(1.25,1,1); pt(lb,J.plastic,lx,0.18,lz); var lf=new THREE.CylinderGeometry(0.19,0.19,0.01,22); lf.scale(1.25,1,1); pt(lf,J.plastic,lx,0.005,lz); [-1,1].forEach(function(s){bx(0.08,0.02,0.04,J.plastic,lx+s*0.27,0.33,lz);});
    sph(0.14,J.sheetB,lx-0.05,0.32,lz,1.3,0.5,1.1); sph(0.1,J.tee2,lx+0.12,0.36,lz+0.05,1.2,0.5,1.0); sph(0.09,J.tee1,lx-0.02,0.4,lz-0.06,1.1,0.5,1.1);
    /* smoke detector on the landing ceiling */ cyl(0.07,0.075,0.03,20,J.plastic,1.7,HR-0.015,-1.75); sph(0.005,J.rgb2,1.7,HR-0.032,-1.79);
    /* small key hook rail on the landing wall between Josiah's door and Mom's */ bx(0.016,0.05,0.3,J.oakD,-1.54+0.008,1.5,-0.975); [-1.075,-0.975,-0.875].forEach(function(z){bx(0.04,0.012,0.01,J.nickel,-1.54+0.03,1.48,z); bx(0.01,0.03,0.01,J.nickel,-1.54+0.05,1.49,z);});
    col(lx,lz,0.5,0.4,1);})();
  /* ================= 8. name plaque on the room side of Josiah's door slab (door group frame: x along the slab from the hinge, room side = -z) ================= */
  (function(){var D=null; for(var i=0;i<L.doors.length;i++)if(L.doors[i].userData&&L.doors[i].userData.label==='josiah')D=L.doors[i]; if(!D)return; var sw=D.userData.w; var DB=L.makeBatcher(); DB.box(0.216,0.279,0.004,J.s410,sw/2,1.5,-0.04/2-0.004); DB.box(0.15,0.19,0.004,J.knock,sw/2,1.2,-0.04/2-0.004); [[-0.1,0.13],[0.1,0.13],[-0.1,-0.13],[0.1,-0.13]].forEach(function(t){DB.box(0.035,0.03,0.003,J.plastic,sw/2+t[0],1.5+t[1],-0.04/2-0.0075);}); DB.flush(D,'josiahdoor'); pieces+=1;})(); /* '410' sheet + 'KNOCK FIRST' paper taped on the room side of the slab */
  var statics=B.flush(g,'josiah'); pieces+=B.count;
  /* ================= 9. LIGHTS on the '46' plan: desk lamp, monitor glow, TV glow ================= */
  function plight(color,i,dist,x,y,z){var P=new THREE.PointLight(color,i,dist,2); P.position.set(x,Y0+y,z); P.castShadow=false; P.name='int46:josiah:light'; g.add(P); INT_LIGHTS.push({light:P,plan:'46'}); P.visible=(ctx.inside()==='46'); L.lights.push(P); pieces++; return P;}
  /* 2026: warm clip lamp (north end of the desk), TV glow, and the LED strip's purple/blue wash at two ceiling corners (the monitor glow + PC-fan light are gone) */
  plight(0xe8c8a8,0.5,3.0,TV.x-0.5,TV.cy,TV.z); /* (12-09: the clip-lamp light is replaced by the two floor lamps below) */ /* TV glow matches the warm court picture (the old blue-white glow turned the ceiling neutral and the QA sky sampler read it as sky) */ plight(0xa44cff,0.06,2.2,-2.0,HR-0.8,-6.0); plight(0x8a5cff,0.06,2.2,-5.0,HR-0.8,-2.0); /* 0.6 m below the ceiling: a wall wash, not a blue ceiling (the QA sky sampler reads a blue-tinted ceiling as sky) */
  /* ================= 10. GLB MODELS (game queue when present): PS5, controllers, sneakers, side table + lamp + plant + basket, alarm clock, stationery, notebook, hall frames + plant stand ================= */
  var queue=ev('typeof queueGLTF==="function"?queueGLTF:null',null), mkLoader=ev('typeof createModelLoader==="function"?createModelLoader:null',null);
  var loader=(!queue&&mkLoader)?mkLoader('int46 josiah'):null; var CACHE={}; window.__INT46.josiahModels={loaded:0,failed:0,pending:0};
  function prep(s){s.traverse(function(o){if(o.isMesh){o.castShadow=true; o.receiveShadow=true; var ms=Array.isArray(o.material)?o.material:[o.material]; ms.forEach(function(m){if(m&&m.envMapIntensity!==undefined)m.envMapIntensity=0.25;});}});}
  function model(file,cb){var e=CACHE[file]; if(e){if(e.scene)cb(e.scene); else e.w.push(cb); return;} e=CACHE[file]={scene:null,w:[cb]}; window.__INT46.josiahModels.pending++;
    var url=BASE+'models/'+file+'.glb'; function done(gl){var s=gl.scene; prep(s); e.scene=s; window.__INT46.josiahModels.pending--; window.__INT46.josiahModels.loaded++; e.w.forEach(function(w){try{w(s);}catch(err){console.error('TORLINA INT46: josiah place failed '+file,err);}}); e.w=[];}
    if(queue){queue(url,'int46 josiah '+file,done);} else if(loader){loader.load(url,done,undefined,function(err){window.__INT46.josiahModels.pending--; window.__INT46.josiahModels.failed++; console.error('TORLINA INT46: josiah model failed '+file,err);});}}
  function place(file,x,y,z,ry,scale,o){o=o||{}; models++; model(file,function(src){var m=src.clone(); if(o.mats)m.traverse(function(n){if(n.isMesh&&n.material){var mm=Array.isArray(n.material)?n.material:[n.material]; mm.forEach(function(q,i){var r=o.mats(q,n); if(r&&r!==q){if(Array.isArray(n.material))n.material[i]=r; else n.material=r;}});}});
    m.position.set(x,Y0+y,z); m.rotation.y=ry||0; if(o.rot)m.rotation.set(o.rot[0],o.rot[1],o.rot[2]); var s=scale||1; if(Array.isArray(s))m.scale.set(s[0],s[1],s[2]); else m.scale.set(s,s,s); m.name='int46:josiah:'+file; g.add(m);});}
  function recolor(map){return function(q){var n=(q.name||'').toLowerCase(); for(var k in map)if(n.indexOf(k)>=0){var r=q.clone(); r.color=new THREE.Color(map[k]); return r;} return null;};}
  function photoFix(k){return function(q){var n=q.name||''; if(/glass/i.test(n))return J.frameGlass; if(/artwork|canvas/i.test(n)){var r=new THREE.MeshStandardMaterial({map:srgbTex(photoCanvas(k)),roughness:0.6,metalness:0,name:'jos_photo'+k}); r.map.flipY=false; r.envMapIntensity=0.1; return r;} return null;};}
  /* PS5 on the media unit + two controllers (one on the unit, one on the lower bunk) */
  /* 12-09: the PS5 is the gold one standing on the desk (procedural, section 2) */ place('gamepad',TV.x-0.12,0.629,TV.z+0.12,-R+0.4,0.8); place('gamepad',-4.72,0.57,-4.6,0.9,0.8,{mats:recolor({black:0x5a5d62,white:0x6a6d72,grey:0x5a5d62})}); /* third-party grey pad on the lower-bunk duvet (top 0.69) */
  /* sneakers (the collection he saved for): 3 pairs heel-to-wall along the east wall between the boxes and the bins, one kicked off by the door (laces undone), one under the desk; boots by the mirror */
  [[-2.98,{white:0xf2f2ee,darkgrey:0xd9342b}],[-2.72,{white:0xf6f6f2,darkgrey:0xe8e8e4}]].forEach(function(p){place('proc_sneaker_pair',-1.83,0,p[0],-R,1,{mats:recolor(p[1])});}); place('proc_sneaker_pair',-1.79,0.427,-3.28,-R,0.95,{mats:recolor({white:0x151515,darkgrey:0xf2f2ee})}); /* FIX 12-09: two pairs on the floor (row ends z -2.59, clear of the doorway), the black pair up on its shoe-box stack */
  place('proc_sneaker_pair',-2.5,0,-2.15,2.6,1,{mats:recolor({white:0x8a8278,darkgrey:0xe0dcd0})}); /* kicked off inside his (new) door */ place('proc_sneaker_pair',-5.05,0,-2.85,R-0.3,0.95,{mats:recolor({white:0xf2f2ee,darkgrey:0x3b5fa8})});
  place('rubber_boots',-2.65,0,-1.55,0.35,0.6,{mats:function(q,n){var nm=(q.name||'').toLowerCase(); var r=q.clone(); r.color=new THREE.Color(/sole|bottom|tread/.test(nm)?0x2a2420:0xc8955a); r.map=null; r.roughness=0.75; return r;}});
  /* small table by the door (oak side table): takeout container + charger clutter (the plant is gone), a basket on the shelf, alarm clock on the dresser, old boombox on the floor by the fan */
  var ST={x:-4.6,z:-1.6}; /* 12-09: the small side table + basket by the door are gone (the corner desk + desk lamp stand there now) */
  (function(){var TB=L.makeBatcher(); TB.box(0.004,0.004,0.12,J.plastic,-2.4,Y0+0.002,-2.02,0.6); TB.box(0.004,0.004,0.1,J.plastic,-2.62,Y0+0.002,-2.0,-0.4); /* undone laces by the door pair */ TB.flush(g,'josiahtable'); pieces+=TB.count;})();
  place('boombox',-3.1,0,-6.3,0,0.7); col(-3.1,-6.3,0.52,0.16,1); place('alarm_clock_01',DR.cx+0.05,DR.h,DR.cz+0.13,0.2); /* 12-09: stationery cup + homework binder removed (not in the photos) */
  /* hall: frames on the north hall wall between Josiah's and Zeph's doors (face +z), plant stand at the west end */
  /* OWNER 12-09 landing: two frames on the landing's north wall either side of Zeph's door, one on its east wall facing the doors, two on the south wall east of the bathroom door */
  place('hanging_picture_frame_02',-0.8,1.55,-2.542,0,1,{mats:photoFix(0)}); place('fancy_picture_frame_01',1.95,1.55,-2.542,0,1,{mats:photoFix(1)}); place('hanging_picture_frame_01',2.54,1.6,-1.9,-R,0.8,{mats:photoFix(2)}); /* frame models start at local z +0.002/0: back faces sit on the wall face */
  place('hanging_picture_frame_02',2.05,1.55,0.842,Math.PI,1,{mats:photoFix(3)}); place('fancy_picture_frame_01',1.0,1.55,0.842,Math.PI,1,{mats:photoFix(2)});
  /* OWNER (12-08 16:35 UTC): "remove the hallway plant" — the plant stand + plant at the west end of the hall were removed; do not re-add any plant in the L2 hallway. */
  /* 12-09: the bedside table lamp is gone; the two black floor lamps (white drum shades) light the desk corner and the bunk corner */
  LAMPS.forEach(function(l){plight(0xffd9a8,0.42,3.2,l.x,l.h-0.02,l.z);});
  pieces+=models;
  window.__INT46.rooms.josiah={built:true,pieces:pieces,statics:statics.length,models:models};
  console.log('TORLINA INT46: Josiah\'s room + L2 hall — '+pieces+' pieces ('+statics.length+' merged meshes, '+models+' model placements)');
};
/* ================= ROOM: OTHERS — Zeph's room (L2 top-right), Mom's room (L2 bottom-left, with her reach-in closet), the Level-2 bathroom
   (L2 bottom-middle) — all three behind LOCKED doors (the game's LOCKED_DOORS list is untouched: 4 entries, the self-check wants exactly 4),
   but fully furnished so a look through a door or a later unlock shows finished rooms. Then a whole-house polish pass (shadow flags,
   per-room fill light, draw-call census). Local frame of SHELL46.g (world 400,0,0): L2 floor y 2.44, ceiling 4.90 (room height 2.46).
   OWNER 12-09: no hallway; every door opens onto the square LANDING (x -1.54..2.54, z -2.54..0.84):
   Zeph  x -1.54..2.54, z -6.425..-2.66 (door on the landing's north wall x 0.15..1.05; window on the north wall at x 0.5)
   Mom   x -5.425..-1.91, z 0.96..6.425 + her dressing area x -5.425..-1.66, z -1.14..0.84 (door on the landing's west wall z -0.6..0.3; the old hall door x -4.05..-3.15
         is the open passage dressing area -> bedroom; windows: west wall z 3.7, south wall x -3.7)
   Bath2 x -1.79..2.79, z 0.96..6.425 (door on the landing's south wall x -0.85..0.05; frosted window on the south wall at x 0.5) ================= */
window.__INT46.buildOthers=function(ctx){
  var L=window.__INT46.lib; if(!L){console.warn('TORLINA INT46: others — shell lib missing'); return;}
  var THREE=L.THREE, g=L.g, M=L.M, col=L.col, INT_LIGHTS=ctx.INT_LIGHTS; var pieces=0, models=0;
  function ev(s,d){try{return ctx.ev(s);}catch(e){return d;}}
  var qualityTexture=ev('typeof qualityTexture==="function"?qualityTexture:null',null);
  var BASE=(window.__INT46_BASE||'assets/int46/'); var tl=new THREE.TextureLoader();
  function tex2(set,kind,srgb,rep){var t=tl.load(BASE+'tex/'+set+'/'+kind+'.webp'); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(rep,rep);
    if(srgb){if(THREE.SRGBColorSpace!==undefined)t.colorSpace=THREE.SRGBColorSpace; else if(THREE.sRGBEncoding!==undefined)t.encoding=THREE.sRGBEncoding;}
    if(kind==='ao'&&t.channel!==undefined)t.channel=0; if(qualityTexture){try{qualityTexture(t);}catch(e){}} return t;}
  function pbr2(set,tile,o){o=o||{}; var m=new THREE.MeshStandardMaterial({color:o.color!==undefined?o.color:0xffffff,roughness:o.roughness!==undefined?o.roughness:1,metalness:o.metalness||0,name:'oth_'+set});
    (o.kinds||['diffuse','normal','rough','ao']).forEach(function(k){var t=tex2(set,k,k==='diffuse',1/tile); if(k==='diffuse')m.map=t; else if(k==='normal'){m.normalMap=t; m.normalScale=new THREE.Vector2(o.normal||0.6,o.normal||0.6);} else if(k==='rough')m.roughnessMap=t; else if(k==='ao'){m.aoMap=t; m.aoMapIntensity=o.ao!==undefined?o.ao:0.6;}});
    if(o.side)m.side=o.side; m.envMapIntensity=o.env!==undefined?o.env:0.2; return m;}
  function flat(color,rough,metal,extra){var m=new THREE.MeshStandardMaterial({color:color,roughness:rough!==undefined?rough:0.7,metalness:metal||0,name:'oth_flat'}); if(extra)Object.keys(extra).forEach(function(k){m[k]=extra[k];}); m.envMapIntensity=metal?0.7:0.2; return m;}
  function srgbTex(cv){var t=new THREE.CanvasTexture(cv); if(THREE.SRGBColorSpace!==undefined)t.colorSpace=THREE.SRGBColorSpace; else if(THREE.sRGBEncoding!==undefined)t.encoding=THREE.sRGBEncoding; t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping; if(qualityTexture){try{qualityTexture(t);}catch(e){}} return t;}
  function cvMat(cv,w,h,o){o=o||{}; var m=new THREE.MeshStandardMaterial({map:srgbTex(cv),roughness:o.rough!==undefined?o.rough:0.85,metalness:o.metal||0,name:'oth_cv'}); m.map.repeat.set(1/w,1/h); if(o.wrap){m.map.wrapS=m.map.wrapT=THREE.RepeatWrapping;} m.envMapIntensity=o.env!==undefined?o.env:0.1; if(o.emissive){m.emissive=new THREE.Color(0xffffff); m.emissiveMap=m.map; m.emissiveIntensity=o.emissive;} if(o.side)m.side=o.side; return m;}
  function litMat(cv,w,h,tint){var m=new THREE.MeshBasicMaterial({map:srgbTex(cv),color:tint||0xffffff,name:'oth_lit'}); m.map.repeat.set(1/w,1/h); return m;}
  var R=Math.PI/2, Y0=L.H.L2, HR=L.H.CEIL2-L.H.L2;
  var B=L.makeBatcher();
  function bx(w,h,d,mat,x,y,z,ry,rx,rz,uv){return B.box(w,h,d,mat,x,Y0+y,z,ry||0,rx||0,rz||0,uv);}
  function pt(geo,mat,x,y,z,rx,ry,rz){return B.put(geo,mat,x,Y0+y,z,rx||0,ry||0,rz||0);}
  function cyl(rt,rb,h,n,mat,x,y,z,rx,ry,rz){return pt(new THREE.CylinderGeometry(rt,rb,h,n||16),mat,x,y,z,rx,ry,rz);}
  function sph(r,mat,x,y,z,sx,sy,sz,rx,ry,rz){var geo=new THREE.SphereGeometry(r,16,12); if(sx!==undefined)geo.scale(sx,sy,sz); return pt(geo,mat,x,y,z,rx,ry,rz);}
  function pl(w,h,mat,x,y,z,rx,ry,rz){return pt(L.planeG(w,h),mat,x,y,z,rx,ry,rz);}
  function tor(r,t,mat,x,y,z,rx,ry,rz,arc){return pt(new THREE.TorusGeometry(r,t,8,20,arc||Math.PI*2),mat,x,y,z,rx,ry,rz);}
  /* ---- canvases ---- */
  function noise(c,W,H,a){var id=c.getImageData(0,0,W,H),d=id.data; for(var i=0;i<d.length;i+=4){var n=Math.random()*a*2-a; d[i]+=n; d[i+1]+=n; d[i+2]+=n;} c.putImageData(id,0,0);}
  function mk(W,H){var cv=document.createElement('canvas'); cv.width=W; cv.height=H; return [cv,cv.getContext('2d')];}
  function star(c,x,y,r,col){c.fillStyle=col; c.beginPath(); for(var i=0;i<10;i++){var rr=i%2?r*0.45:r, a=i*Math.PI/5-Math.PI/2; c.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr);} c.closePath(); c.fill();}
  function duvetCanvas(){var m=mk(512,512),cv=m[0],c=m[1]; c.fillStyle='#1d2a5c'; c.fillRect(0,0,512,512); c.fillStyle='#fff'; for(var i=0;i<90;i++){var s=Math.random()*2+0.5; c.globalAlpha=0.5+Math.random()*0.5; c.fillRect(Math.random()*512,Math.random()*512,s,s);} c.globalAlpha=1;
    for(var k=0;k<14;k++)star(c,40+Math.random()*432,40+Math.random()*432,8+Math.random()*8,['#ffe066','#ffd23a','#fff2b0'][k%3]);
    [[120,150,34,'#e86f3a'],[380,120,26,'#9fd0ff'],[300,400,40,'#c9b1ff'],[110,400,22,'#8ee07a']].forEach(function(p){c.fillStyle=p[3]; c.beginPath(); c.arc(p[0],p[1],p[2],0,7); c.fill(); if(p[2]>30){c.strokeStyle='rgba(255,255,255,0.7)'; c.lineWidth=5; c.beginPath(); c.ellipse(p[0],p[1],p[2]*1.6,p[2]*0.45,-0.4,0,7); c.stroke();}});
    /* rocket */ c.fillStyle='#f4f4f0'; c.beginPath(); c.moveTo(250,230); c.lineTo(275,290); c.lineTo(275,340); c.lineTo(225,340); c.lineTo(225,290); c.fill(); c.fillStyle='#e03a3a'; c.beginPath(); c.moveTo(250,230); c.lineTo(275,290); c.lineTo(225,290); c.fill(); c.fillRect(215,330,15,30); c.fillRect(270,330,15,30); c.fillStyle='#9fd0ff'; c.beginPath(); c.arc(250,305,10,0,7); c.fill(); c.fillStyle='#ffb02a'; c.beginPath(); c.moveTo(232,342); c.lineTo(250,380); c.lineTo(268,342); c.fill();
    noise(c,512,512,6); return cv;}
  function posterCanvas(kind){var m=mk(256,384),cv=m[0],c=m[1],W=256,H=384;
    if(kind==='dino'){var gr=c.createLinearGradient(0,0,0,H); gr.addColorStop(0,'#f3d08a'); gr.addColorStop(1,'#d88b3a'); c.fillStyle=gr; c.fillRect(0,0,W,H); c.fillStyle='#6f8f3a'; for(var i=0;i<6;i++){c.beginPath(); c.ellipse(i*52,330,46,38,0,0,7); c.fill();}
      c.fillStyle='#3f8a3a'; c.beginPath(); c.ellipse(128,235,70,48,0,0,7); c.fill(); c.beginPath(); c.ellipse(190,170,32,28,0.4,0,7); c.fill(); c.fillRect(170,180,26,60); c.beginPath(); c.moveTo(60,240); c.lineTo(10,300); c.lineTo(70,270); c.fill(); [[100,270],[150,270]].forEach(function(l){c.fillRect(l[0],l[1],22,50);});
      c.fillStyle='#2a5a28'; for(var s=0;s<7;s++){c.beginPath(); c.moveTo(70+s*18,196+Math.abs(s-3)*6); c.lineTo(79+s*18,172+Math.abs(s-3)*6); c.lineTo(88+s*18,196+Math.abs(s-3)*6); c.fill();} c.fillStyle='#fff'; c.beginPath(); c.arc(200,162,6,0,7); c.fill(); c.fillStyle='#111'; c.beginPath(); c.arc(202,162,3,0,7); c.fill();
      c.fillStyle='#fff'; c.strokeStyle='#3a2a1a'; c.lineWidth=4; c.font='bold 46px sans-serif'; c.textAlign='center'; c.strokeText('RAWR!',W/2,70); c.fillText('RAWR!',W/2,70);}
    else if(kind==='rocket'){var g2=c.createLinearGradient(0,0,0,H); g2.addColorStop(0,'#0b1030'); g2.addColorStop(1,'#2a3d7a'); c.fillStyle=g2; c.fillRect(0,0,W,H); c.fillStyle='#fff'; for(var j=0;j<120;j++){c.globalAlpha=0.4+Math.random()*0.6; var s2=Math.random()*2+0.5; c.fillRect(Math.random()*W,Math.random()*H,s2,s2);} c.globalAlpha=1;
      c.fillStyle='#d9d9d9'; c.beginPath(); c.arc(60,70,30,0,7); c.fill(); c.fillStyle='#b9b9b9'; [[48,60,7],[70,82,5],[66,58,4]].forEach(function(q){c.beginPath(); c.arc(q[0],q[1],q[2],0,7); c.fill();});
      c.fillStyle='#f4f4f0'; c.beginPath(); c.moveTo(128,120); c.lineTo(168,200); c.lineTo(168,280); c.lineTo(88,280); c.lineTo(88,200); c.fill(); c.fillStyle='#e03a3a'; c.beginPath(); c.moveTo(128,120); c.lineTo(168,200); c.lineTo(88,200); c.fill(); c.fillRect(70,262,20,40); c.fillRect(166,262,20,40); c.fillStyle='#9fd0ff'; c.beginPath(); c.arc(128,235,16,0,7); c.fill(); c.fillStyle='#ffb02a'; c.beginPath(); c.moveTo(98,285); c.lineTo(128,350); c.lineTo(158,285); c.fill(); c.fillStyle='#ffe28a'; c.beginPath(); c.moveTo(112,285); c.lineTo(128,325); c.lineTo(144,285); c.fill();
      c.fillStyle='#fff'; c.font='bold 30px sans-serif'; c.textAlign='center'; c.fillText('TO THE MOON',W/2,372);}
    else if(kind==='abc'){c.fillStyle='#fff8ec'; c.fillRect(0,0,W,H); var cols=['#e0453a','#3a7bd5','#3fa650','#f0b429','#9b59b6','#e67e22']; var letters='ABCDEFGHIJKLMNOPQRSTUVWX'; c.font='bold 44px sans-serif'; c.textAlign='center'; for(var r=0;r<6;r++)for(var q2=0;q2<4;q2++){c.fillStyle=cols[(r+q2)%6]; c.fillText(letters[r*4+q2],36+q2*62,60+r*58);} c.strokeStyle='#e0d2b8'; c.lineWidth=6; c.strokeRect(6,6,W-12,H-12);}
    return cv;}
  function drawingCanvas(i){var m=mk(192,256),cv=m[0],c=m[1]; c.fillStyle='#fbf7ee'; c.fillRect(0,0,192,256); c.lineWidth=5; c.lineCap='round';
    if(i===0){c.fillStyle='#8ad0ff'; c.fillRect(0,0,192,150); c.fillStyle='#5aa83a'; c.fillRect(0,150,192,106); c.fillStyle='#ffd23a'; c.beginPath(); c.arc(150,40,22,0,7); c.fill(); c.fillStyle='#d9342b'; c.fillRect(50,110,80,70); c.fillStyle='#7a4a2a'; c.beginPath(); c.moveTo(40,112); c.lineTo(90,70); c.lineTo(140,112); c.fill(); c.fillStyle='#3a7bd5'; c.fillRect(82,145,18,35); c.strokeStyle='#222'; [[30,200],[160,200]].forEach(function(p){c.beginPath(); c.arc(p[0],p[1]-28,9,0,7); c.stroke(); c.beginPath(); c.moveTo(p[0],p[1]-19); c.lineTo(p[0],p[1]+10); c.moveTo(p[0]-12,p[1]-8); c.lineTo(p[0]+12,p[1]-8); c.moveTo(p[0],p[1]+10); c.lineTo(p[0]-10,p[1]+30); c.moveTo(p[0],p[1]+10); c.lineTo(p[0]+10,p[1]+30); c.stroke();});}
    else {c.strokeStyle='#3fa650'; c.beginPath(); c.ellipse(96,150,60,38,0,0,7); c.stroke(); c.beginPath(); c.moveTo(150,130); c.lineTo(178,90); c.lineTo(186,110); c.stroke(); c.strokeStyle='#e0453a'; for(var s=0;s<5;s++){c.beginPath(); c.moveTo(50+s*22,116); c.lineTo(60+s*22,96); c.lineTo(70+s*22,116); c.stroke();} c.strokeStyle='#3a7bd5'; c.font='bold 26px sans-serif'; c.fillStyle='#3a7bd5'; c.fillText('ZEPH',50,236); c.fillStyle='#ffd23a'; c.beginPath(); c.arc(40,40,20,0,7); c.fill();}
    return cv;}
  function roundRugCanvas(){var m=mk(512,512),cv=m[0],c=m[1]; c.fillStyle='#f5efe0'; c.fillRect(0,0,512,512); var rings=['#e0453a','#f0b429','#3a7bd5','#3fa650','#9b59b6','#e67e22','#f5efe0']; for(var i=0;i<7;i++){c.fillStyle=rings[i]; c.beginPath(); c.arc(256,256,250-i*34,0,7); c.fill();} noise(c,512,512,6); return cv;}
  function momRugCanvas(){var m=mk(512,384),cv=m[0],c=m[1]; c.fillStyle='#b9aa98'; c.fillRect(0,0,512,384); c.fillStyle='#d9cfc0'; c.fillRect(18,18,476,348); c.strokeStyle='#8e7f6c'; c.lineWidth=2; for(var x=40;x<480;x+=40)for(var y=40;y<350;y+=40){c.beginPath(); c.moveTo(x,y-14); c.lineTo(x+14,y); c.lineTo(x,y+14); c.lineTo(x-14,y); c.closePath(); c.stroke();} c.strokeStyle='#8e7f6c'; c.lineWidth=5; c.strokeRect(26,26,460,332); noise(c,512,384,8); return cv;}
  function artCanvas(i){var m=mk(256,320),cv=m[0],c=m[1]; var bg=['#efe6d8','#e4e8df','#eee2d2'][i]; c.fillStyle=bg; c.fillRect(0,0,256,320); c.strokeStyle=['#5f6f4e','#7a5a48','#4a5a6e'][i]; c.lineWidth=4; c.lineCap='round';
    c.beginPath(); c.moveTo(128,300); c.quadraticCurveTo(140+i*20,200,110+i*30,60); c.stroke(); for(var k=0;k<7;k++){var t=k/7, x=128+(110+i*30-128)*t, y=300-240*t; var s=22-k*2; c.fillStyle=c.strokeStyle; c.globalAlpha=0.75; c.beginPath(); c.ellipse(x+(k%2?s:-s),y,s,s*0.5,(k%2?0.6:-0.6),0,7); c.fill();} c.globalAlpha=1; c.fillStyle='rgba(0,0,0,0.06)'; c.fillRect(0,0,256,320); noise(c,256,320,5); return cv;}
  function photoCanvas(kind){var m=mk(256,192),cv=m[0],c=m[1],W=256,H=192; function person(x,y,s,shirt,skin){c.fillStyle=shirt; c.fillRect(x-7*s,y-26*s,14*s,26*s); c.fillStyle=skin||'#8a5a3a'; c.beginPath(); c.arc(x,y-33*s,7*s,0,7); c.fill(); c.fillStyle='#2a2a2a'; c.fillRect(x-6*s,y,5*s,16*s); c.fillRect(x+1*s,y,5*s,16*s);}
    if(kind===0){var sk=c.createLinearGradient(0,0,0,120); sk.addColorStop(0,'#f7c27a'); sk.addColorStop(1,'#e8e2d2'); c.fillStyle=sk; c.fillRect(0,0,W,120); c.fillStyle='#c9b48a'; c.fillRect(0,120,W,72); c.fillStyle='#4a7fb0'; c.fillRect(0,100,W,22); person(100,150,1.7,'#f0e4c0','#7a4a2a'); person(150,154,1.2,'#d9342b'); person(188,158,1.0,'#2b4fa0');}
    else {c.fillStyle='#d9cdb4'; c.fillRect(0,0,W,120); c.fillStyle='#6a2d28'; c.fillRect(0,120,W,72); person(128,146,1.8,'#2f3f6e','#6a4228'); person(170,150,1.2,'#f2f2ee','#7a4a2a'); c.fillStyle='rgba(255,220,160,0.25)'; c.fillRect(0,0,W,H);}
    return cv;}
  function mirrorCanvas(){var m=mk(256,256),cv=m[0],c=m[1]; var gr=c.createLinearGradient(0,0,256,256); gr.addColorStop(0,'#e8ece9'); gr.addColorStop(0.5,'#d2d8d6'); gr.addColorStop(1,'#c3cac9'); c.fillStyle=gr; c.fillRect(0,0,256,256); c.fillStyle='rgba(255,255,255,0.35)'; c.beginPath(); c.moveTo(0,200); c.lineTo(256,0); c.lineTo(256,60); c.lineTo(0,256); c.fill(); return cv;}
  function cartoonCanvas(){var m=mk(512,288),cv=m[0],c=m[1]; var sk=c.createLinearGradient(0,0,0,200); sk.addColorStop(0,'#6ec6ff'); sk.addColorStop(1,'#d8f0ff'); c.fillStyle=sk; c.fillRect(0,0,512,200); c.fillStyle='#5fb84a'; c.fillRect(0,200,512,88); c.fillStyle='#fff'; [[80,60,40],[300,40,52],[430,90,36]].forEach(function(k){c.beginPath(); c.ellipse(k[0],k[1],k[2],k[2]*0.55,0,0,7); c.fill();});
    c.fillStyle='#ffd23a'; c.beginPath(); c.arc(256,190,52,0,7); c.fill(); c.fillStyle='#fff'; c.beginPath(); c.arc(238,180,12,0,7); c.arc(274,180,12,0,7); c.fill(); c.fillStyle='#111'; c.beginPath(); c.arc(241,182,5,0,7); c.arc(277,182,5,0,7); c.fill(); c.strokeStyle='#111'; c.lineWidth=4; c.beginPath(); c.arc(256,200,22,0.2,Math.PI-0.2); c.stroke();
    c.fillStyle='#e0453a'; c.fillRect(60,150,70,70); c.fillStyle='#3a7bd5'; c.beginPath(); c.arc(400,190,36,0,7); c.fill(); c.fillStyle='rgba(0,0,0,0.5)'; c.fillRect(12,250,120,26); c.fillStyle='#fff'; c.font='bold 16px sans-serif'; c.fillText('KIDS TV',24,268); return cv;}
  function lettersCanvas(){var m=mk(512,160),cv=m[0],c=m[1]; c.clearRect(0,0,512,160); var cols=['#e0453a','#3a7bd5','#3fa650','#f0b429']; 'ZEPH'.split('').forEach(function(ch,i){c.fillStyle=cols[i]; c.font='bold 120px sans-serif'; c.textAlign='center'; c.fillText(ch,70+i*124,122);}); return cv;}
  /* ---- materials ---- */
  var O={};
  O.white=flat(0xf2f0ea,0.5); O.whiteG=pbr2('white_laminate',1.0,{color:0xf6f6f2,roughness:0.35,normal:0.3,kinds:['diffuse','normal','rough']}); O.pine=pbr2('oak_veneer_01',1.0,{color:0xd9b27a,roughness:0.55,normal:0.4,kinds:['diffuse','normal','rough']});
  O.walnut=pbr2('walnut_veneer_02',1.0,{color:0x8d6240,roughness:0.5,normal:0.4,kinds:['diffuse','normal','rough']}); O.walnutD=pbr2('walnut_veneer_02',1.0,{color:0x5e3f2a,roughness:0.55,normal:0.4,kinds:['diffuse','normal','rough']}); O.oak=pbr2('white_oak_veneer',1.0,{color:0xd7c3a2,roughness:0.5,normal:0.4,kinds:['diffuse','normal','rough']});
  O.mattress=pbr2('cotton_jersey',0.3,{color:0xf3f1ea,roughness:1,normal:0.6,kinds:['normal','rough']}); O.sheetW=pbr2('cotton_jersey',0.3,{color:0xf7f5ef,roughness:1,normal:0.6,kinds:['normal','rough']}); O.sheetG=pbr2('cotton_jersey',0.3,{color:0x9fd08a,roughness:1,normal:0.6,kinds:['normal','rough']});
  O.duvetZ=cvMat(duvetCanvas(),1.1,1.6,{rough:1}); O.duvetM=pbr2('cotton_jersey',0.35,{color:0x8a9a7c,roughness:1,normal:0.8,kinds:['normal','rough']}); O.duvetMi=pbr2('cotton_jersey',0.35,{color:0xcfd5c6,roughness:1,normal:0.8,kinds:['normal','rough']});
  O.pillow=pbr2('cotton_jersey',0.3,{color:0xf6f4ee,roughness:1,normal:0.7,kinds:['normal','rough']}); O.sham=pbr2('terlenka',0.3,{color:0x9a8c7c,roughness:1,normal:0.7,kinds:['diffuse','normal','rough']}); O.accent=pbr2('poly_wool_herringbone',0.3,{color:0x6e4a6e,roughness:1,normal:0.7,kinds:['diffuse','normal','rough']});
  O.throwK=pbr2('poly_wool_herringbone',0.25,{color:0x7a4f6a,roughness:1,normal:0.9,kinds:['diffuse','normal','rough']}); O.headboard=pbr2('fabric_leather_02',0.4,{color:0xb9ad9d,roughness:0.75,normal:0.5,ao:0.4}); O.fleeceB=pbr2('polar_fleece',0.3,{color:0x3a6fd0,roughness:1,normal:0.9,kinds:['normal','rough']});
  O.terryW=pbr2('terry_cloth',0.25,{color:0xf4f2ec,roughness:1,normal:0.9,kinds:['diffuse','normal','rough']}); O.terryB=pbr2('terry_cloth',0.25,{color:0x7fa6c9,roughness:1,normal:0.9,kinds:['diffuse','normal','rough']}); O.terryG=pbr2('terry_cloth',0.25,{color:0x9fb39a,roughness:1,normal:0.9,kinds:['diffuse','normal','rough']}); O.terryP=pbr2('terry_cloth',0.25,{color:0xd3b6c8,roughness:1,normal:0.9,kinds:['diffuse','normal','rough']});
  O.tile=pbr2('long_white_tiles',1.3,{color:0xf2f2ee,roughness:0.3,normal:0.65,ao:0.5,env:0.35}); O.grout=flat(0xd8d6d0,0.8); O.porcelain=flat(0xf8f8f4,0.16,0); O.porcelainIn=flat(0xe9ebe8,0.2,0); O.chrome=flat(0xdcdcdc,0.18,0.95); O.nickel=flat(0xc8c8c4,0.3,0.85); O.brass=flat(0xc8a35a,0.35,0.85);
  O.granite=pbr2('granite_tile',1.0,{color:0xd9d4cc,roughness:0.35,normal:0.5,ao:0.5,env:0.3}); O.marble=pbr2('marble_01',1.0,{color:0xf0eee8,roughness:0.25,normal:0.4,ao:0.4,env:0.35});
  O.mirror=cvMat(mirrorCanvas(),2,2,{rough:0.28,metal:0.3,env:0.26}); O.glass=flat(0xdfe8ec,0.05,0.1,{transparent:true,opacity:0.28,depthWrite:false,side:THREE.DoubleSide}); O.frost=flat(0xeaf0f2,0.5,0,{transparent:true,opacity:0.7,side:THREE.DoubleSide});
  O.black=flat(0x141416,0.5,0.05); O.dark=flat(0x2a2b2f,0.6); O.grey=flat(0x8d9096,0.5); O.plastic=flat(0xe9e9e5,0.45); O.paper=flat(0xf1ede3,0.9); O.cream=flat(0xf1e8d6,0.8);
  O.red=flat(0xe0453a,0.6); O.blue=flat(0x3a7bd5,0.6); O.green=flat(0x3fa650,0.6); O.yellow=flat(0xf0b429,0.6); O.purple=flat(0x9b59b6,0.6); O.orange=flat(0xe67e22,0.6); O.teal=flat(0x2aa198,0.6); O.navy=flat(0x253b73,0.7); O.blueP=flat(0x2a6fd6,0.42); O.brown=flat(0x8a5a3a,0.8); O.tan=flat(0xc9a878,0.8); O.pink=flat(0xe8a0b8,0.7);
  O.beanbag=pbr2('terlenka',0.3,{color:0x2f6fd0,roughness:1,normal:0.8,kinds:['diffuse','normal','rough']}); O.plushB=pbr2('polar_fleece',0.2,{color:0x7a5230,roughness:1,normal:1,kinds:['normal','rough']}); O.plushG=pbr2('polar_fleece',0.2,{color:0x4fa05a,roughness:1,normal:1,kinds:['normal','rough']}); O.plushW=pbr2('polar_fleece',0.2,{color:0xf2f0ea,roughness:1,normal:1,kinds:['normal','rough']});
  O.wicker=pbr2('terlenka',0.12,{color:0xb48a56,roughness:1,normal:0.9,kinds:['diffuse','normal','rough']}); O.hamper=pbr2('terlenka',0.25,{color:0x8e8a84,roughness:1,normal:0.7,kinds:['diffuse','normal','rough']}); O.leather=pbr2('brown_leather',0.5,{color:0x6a4a34,roughness:0.6,normal:0.5,ao:0.5});
  O.ledW=flat(0xfff3dc,0.5,0,{emissive:new THREE.Color(0xffe4b8),emissiveIntensity:1.0}); O.glow=flat(0xd8ffc8,0.6,0,{emissive:new THREE.Color(0xa8ff90),emissiveIntensity:0.9}); O.vbulb=flat(0xfff6e6,0.4,0,{emissive:new THREE.Color(0xfff0d2),emissiveIntensity:0.55,toneMapped:true}); O.ledR=flat(0xff6a3a,0.5,0,{emissive:new THREE.Color(0xff5a2a),emissiveIntensity:1.5});
  O.shadeLit=new THREE.MeshStandardMaterial({color:0xf3e6cf,roughness:0.9,emissive:new THREE.Color(0xffd3a0),emissiveIntensity:0.6,side:THREE.DoubleSide,name:'oth_shade',toneMapped:true}); O.shadeLit.envMapIntensity=0.1; O.shadeOff=flat(0xe9dfcf,0.9,0,{side:THREE.DoubleSide});
  O.rugZ=cvMat(roundRugCanvas(),1,1,{rough:1}); O.rugM=cvMat(momRugCanvas(),2.4,1.6,{rough:1}); O.rugZ.name='oth_rug'; O.rugM.name='oth_rug2'; O.letters=cvMat(lettersCanvas(),1.6,0.5,{rough:0.6,transparent:true,side:THREE.DoubleSide}); O.letters.transparent=true; O.letters.alphaTest=0.3;
  O.poster={dino:cvMat(posterCanvas('dino'),0.5,0.75,{rough:0.7}),rocket:cvMat(posterCanvas('rocket'),0.5,0.75,{rough:0.7}),abc:cvMat(posterCanvas('abc'),0.4,0.6,{rough:0.7})}; O.draw0=cvMat(drawingCanvas(0),0.21,0.28,{rough:0.9}); O.draw1=cvMat(drawingCanvas(1),0.21,0.28,{rough:0.9});
  O.art=[cvMat(artCanvas(0),0.4,0.5,{rough:0.8}),cvMat(artCanvas(1),0.4,0.5,{rough:0.8}),cvMat(artCanvas(2),0.4,0.5,{rough:0.8})]; O.photoM=cvMat(photoCanvas(0),0.14,0.105,{rough:0.6}); O.tvZ=litMat(cartoonCanvas(),0.68,0.38,0xd0d0d0); O.tvOff=flat(0x0c0d10,0.2,0.2,{envMapIntensity:0.6});
  O.frameGlass=flat(0xffffff,0.05,0,{transparent:true,opacity:0.05,depthWrite:false}); O.shampoo=flat(0x2f6fd0,0.3,0); O.shampoo2=flat(0xf2f2ee,0.35,0); O.soap=flat(0xf0d9b8,0.3,0,{transparent:true,opacity:0.8}); O.brush=flat(0x3a7bd5,0.4); O.brush2=flat(0xe0453a,0.4);
  O.curtainS=pbr2('cotton_jersey',0.32,{color:0xd9e3d6,roughness:1,normal:0.6,kinds:['diffuse','normal','rough'],side:THREE.DoubleSide}); O.steel=flat(0xe4e6e8,0.3,0.6); O.steelD=flat(0x3a3d42,0.4,0.6);
  O.cloth=[pbr2('cotton_jersey',0.3,{color:0xd9342b,roughness:1,normal:0.6,kinds:['normal','rough']}),pbr2('cotton_jersey',0.3,{color:0x6a8fd0,roughness:1,normal:0.6,kinds:['normal','rough']}),pbr2('cotton_jersey',0.3,{color:0xf2f2ee,roughness:1,normal:0.6,kinds:['normal','rough']}),pbr2('cotton_jersey',0.3,{color:0x2b2b2b,roughness:1,normal:0.6,kinds:['normal','rough']}),pbr2('cotton_jersey',0.3,{color:0xc9a0b8,roughness:1,normal:0.6,kinds:['normal','rough']}),pbr2('cotton_jersey',0.3,{color:0x8a9a7c,roughness:1,normal:0.6,kinds:['normal','rough']}),pbr2('cotton_jersey',0.3,{color:0x3b4a6e,roughness:1,normal:0.6,kinds:['normal','rough']})];
  /* ---- lights: warm spot per room (aimed at the floor, like the shell fixtures) + small point lights for lamps; all on INT_LIGHTS plan '46' ---- */
  function reg(Lt){g.add(Lt); INT_LIGHTS.push({light:Lt,plan:'46'}); Lt.visible=(ctx.inside()==='46'); L.lights.push(Lt); pieces++; return Lt;}
  function spot(x,z,i,dist,angle,color){var S=new THREE.SpotLight(color||0xffd9a6,i,dist||10,angle||1.15,0.55,2); S.castShadow=false; S.position.set(x,Y0+HR-0.12,z); S.target.position.set(x,Y0,z); g.add(S.target); S.name='int46:others:spot'; return reg(S);}
  function dome(x,z,r){pt(new THREE.SphereGeometry(r,18,9,0,Math.PI*2,Math.PI/2,Math.PI/2),M.lamp,x,HR-0.03,z);}
  function plight(color,i,dist,x,y,z){var P=new THREE.PointLight(color,i,dist,2); P.position.set(x,Y0+y,z); P.castShadow=false; P.name='int46:others:light'; return reg(P);}
  /* ---- shared furniture helpers ---- */
  function lampOn(x,y,z,o){o=o||{}; var s=o.s||1; cyl(0.05*s,0.065*s,0.016,18,O.nickel,x,y+0.008,z); cyl(0.035*s,0.05*s,0.2*s,18,o.base||O.cream,x,y+0.11*s,z); cyl(0.007,0.007,0.1,8,O.nickel,x,y+0.26*s,z); if(o.lit!==false)sph(0.024,O.ledW,x,y+0.31*s,z);
    shade(0.09*s,0.12*s,0.19*s,o.lit===false?O.shadeOff:O.shadeLit,x,y+0.34*s,z); if(o.lit!==false)plight(0xffd2a0,o.i||0.4,o.dist||3.0,x,y+0.34*s,z);}
  /* open-top cylinder (shade) support: CylinderGeometry with openEnded via a dedicated helper */
  function shade(rt,rb,h,mat,x,y,z){return pt(new THREE.CylinderGeometry(rt,rb,h,24,1,true),mat,x,y,z);}
  function book(x,y,z,ry,w,h,d,mat){bx(w,h,d,mat,x,y+h/2,z,ry);}
  function hanger(x,y,z,mat,w,len,o){o=o||{}; /* clothes on a rail (axis x) at height y: hook over the rail, neck, shoulders, garment hanging along -y */ tor(0.022,0.004,O.nickel,x,y,z,0,0,0,Math.PI); cyl(0.004,0.004,0.05,6,O.nickel,x,y-0.045,z);
    bx(w,0.03,0.012,O.tan,x,y-0.08,z); bx(w,len,o.d||0.03,mat,x,y-0.095-len/2,z); if(o.sleeves){bx(0.09,len*0.5,0.025,mat,x-w/2+0.03,y-0.095-len*0.28,z+0.02,0,0,0.08); bx(0.09,len*0.5,0.025,mat,x+w/2-0.03,y-0.095-len*0.28,z+0.02,0,0,-0.08);}}
  function towelFold(x,y,z,ry,w,d,mat,n){for(var i=0;i<(n||1);i++)bx(w-i*0.01,0.055,d-i*0.01,mat,x,y+0.0275+i*0.055,z,ry);}
  function tileX(z,x0,x1,y1,sg){bx(x1-x0,y1,0.009,O.tile,(x0+x1)/2,y1/2,z+sg*0.0045,0,0,0,{ax:'x',uo:x0,vo:0}); bx(x1-x0,0.03,0.019,O.grout,(x0+x1)/2,y1+0.015,z+sg*0.0095);}
  function tileZ(x,z0,z1,y1,sg){bx(0.009,y1,z1-z0,O.tile,x+sg*0.0045,y1/2,(z0+z1)/2,0,0,0,{ax:'z',uo:z0,vo:0}); bx(0.019,0.03,z1-z0,O.grout,x+sg*0.0095,y1+0.015,(z0+z1)/2);}
  /* ================= 1. ZEPH'S ROOM (x -1.54..2.54, z -6.425..-1.26): twin bed on the east wall head north, small desk under the window, TV + console on the Josiah wall,
     cube storage west of the door, toy chest east of the door, beanbag, round rug, posters, name letters, glow stars, toys ================= */
  var ZX0=-1.54, ZX1=2.54, ZZ0=-6.425, ZZ1=-2.66; /* OWNER 12-09: the landing took the south 1.4 m (cube storage + toy chest follow the new south wall via ZZ1) */
  (function(){
    /* twin bed: white painted frame, headboard north, footboard south */
    var x0=ZX1-1.02, x1=ZX1-0.02, z0=ZZ0+0.02, z1=z0+1.95, cx=(x0+x1)/2, cz=(z0+z1)/2, W=x1-x0, D=z1-z0;
    [[x0+0.03,z0+0.03],[x1-0.03,z0+0.03],[x0+0.03,z1-0.03],[x1-0.03,z1-0.03]].forEach(function(p,i){bx(0.06,i<2?0.95:0.6,0.06,O.white,p[0],(i<2?0.95:0.6)/2,p[1]); sph(0.04,O.white,p[0],i<2?0.97:0.62,p[1]);});
    bx(W-0.12,0.45,0.04,O.white,cx,0.7,z0+0.03); bx(W-0.12,0.05,0.04,O.white,cx,0.92,z0+0.03); bx(W-0.12,0.3,0.04,O.white,cx,0.42,z1-0.03); [-0.3,-0.1,0.1,0.3].forEach(function(dx){bx(0.04,0.3,0.03,O.white,cx+dx,0.45,z0+0.03);}); /* head panel + slats + foot panel */
    bx(0.04,0.12,D-0.12,O.white,x0+0.02,0.3,cz); bx(0.04,0.12,D-0.12,O.white,x1-0.02,0.3,cz); bx(W-0.08,0.03,D-0.12,O.white,cx,0.355,cz); /* side rails + slat deck */
    bx(W-0.1,0.18,D-0.14,O.mattress,cx,0.46,cz); bx(W-0.08,0.13,D-0.12,O.sheetG,cx,0.49,cz); /* mattress + green fitted sheet */
    bx(W-0.06,0.07,1.25,O.duvetZ,cx,0.59,cz+0.3,0,0,0.02); bx(W-0.06,0.06,0.22,O.duvetZ,cx,0.615,cz-0.33); bx(0.05,0.22,0.5,O.duvetZ,x0+0.01,0.45,cz+0.5); /* space duvet + folded top + corner hanging over the rail */
    sph(0.24,O.pillow,cx,0.6,z0+0.32,1.0,0.42,0.62); sph(0.16,O.fleeceB,cx+0.2,0.6,z0+0.55,1.0,0.4,0.6); /* pillow + small blue pillow */
    /* teddy on the bed, dino plush by the pillow */ sph(0.1,O.plushB,cx-0.2,0.7,cz-0.1,1,1.1,0.9); sph(0.07,O.plushB,cx-0.2,0.84,cz-0.12); [-0.05,0.05].forEach(function(d){sph(0.025,O.plushB,cx-0.2+d,0.9,cz-0.12);}); sph(0.012,O.black,cx-0.2,0.84,cz-0.19); sph(0.08,O.plushG,cx+0.25,0.7,cz-0.45,1.6,0.9,1); sph(0.05,O.plushG,cx+0.38,0.78,cz-0.45); [0,0.07,0.14].forEach(function(d){bx(0.03,0.05,0.02,O.plushG,cx+0.16+d,0.78,cz-0.45,0,0,0.3);});
    /* name letters on the east wall above the bed (transparent canvas on a plane) */ pl(1.6,0.5,O.letters,ZX1-0.012,1.7,cz,0,-R,0);
    /* night light in the wall outlet by the bed */ bx(0.07,0.11,0.01,O.plastic,ZX1-0.005,0.35,z1+0.2); sph(0.02,O.glow,ZX1-0.016,0.37,z1+0.2);
    col(cx,cz,W+0.04,D+0.04,1);
    /* nightstand (painted) is a GLB (below); lamp on it is procedural */
    /* kid's desk under the window (SchoolDesk GLB below) — crayons, paper, a kid's lamp on it are procedural */
    var DX=0.3, DZ=ZZ0+0.33, DH=0.74; /* SchoolDesk_01 top ~0.74 */
    bx(0.3,0.004,0.21,O.paper,DX-0.1,DH+0.002,DZ+0.05,0.15); bx(0.21,0.004,0.3,O.draw1,DX-0.1,DH+0.006,DZ+0.05,0.15);
    [O.red,O.blue,O.green,O.yellow,O.purple].forEach(function(m,i){cyl(0.005,0.005,0.09,6,m,DX+0.2+i*0.016,DH+0.012,DZ+0.1-i*0.01,R+0.2,0,0);}); bx(0.1,0.05,0.07,O.yellow,DX+0.22,DH+0.025,DZ-0.08,0.2); /* crayons + crayon box */
    lampOn(DX-0.22,DH,DZ-0.1,{s:0.8,base:O.blue,lit:false});
    /* TV + console on the west (Josiah) wall: low white unit, 32-inch TV with a cartoon on, game console + controller, game cases */
    var UX=ZX0+0.21, UZ=-3.8, UW=0.4, UD=1.0, UH=0.45;
    bx(UW,0.02,UD,O.whiteG,UX,UH-0.01,UZ); bx(UW,0.02,UD,O.whiteG,UX,0.04,UZ); bx(UW,UH,0.02,O.whiteG,UX,UH/2,UZ-UD/2+0.01); bx(UW,UH,0.02,O.whiteG,UX,UH/2,UZ+UD/2-0.01); bx(0.02,UH,UD,O.whiteG,UX-UW/2+0.01,UH/2,UZ); bx(UW-0.02,UH-0.04,0.02,O.whiteG,UX,UH/2,UZ); bx(UW-0.08,0.02,UD-0.04,O.dark,UX+0.03,0.07,UZ);
    bx(0.03,0.42,0.72,O.black,UX+0.02,UH+0.25,UZ); bx(0.004,0.39,0.69,O.dark,UX+0.037,UH+0.25,UZ); pl(0.68,0.38,O.tvZ,UX+0.041,UH+0.25,UZ,0,R,0); bx(0.16,0.012,0.2,O.black,UX+0.02,UH+0.016,UZ); bx(0.03,0.03,0.04,O.black,UX+0.02,UH+0.04,UZ); /* TV on a centre stand */
    for(var i=0;i<4;i++)bx(0.14,0.17,0.014,[O.red,O.blue,O.green,O.navy][i],UX+0.05,0.165,UZ-0.3+i*0.02); bx(0.12,0.02,0.18,O.yellow,UX+0.08,0.09,UZ+0.3,0.2); /* game cases + a game on the shelf */
    col(UX,UZ,UW,UD,1);
    /* beanbag facing the TV (lumpy sphere) + bunny plush on it */ var bbg=new THREE.SphereGeometry(0.42,18,12); var pp=bbg.attributes.position; for(var k=0;k<pp.count;k++){var y=pp.getY(k); pp.setY(k,y>0?y*0.55:y*0.35);} bbg.computeVertexNormals(); pt(bbg,O.beanbag,-0.55,0.17,-3.65,0,0.3,0); sph(0.09,O.plushW,-0.5,0.36,-3.7,1,1.1,0.9); sph(0.06,O.plushW,-0.5,0.5,-3.7); [-0.03,0.03].forEach(function(d){sph(0.02,O.plushW,-0.5+d,0.62,-3.7,1,2.4,1);}); sph(0.01,O.pink,-0.5,0.5,-3.76);
    col(-0.55,-3.65,0.8,0.8,1);
    /* cube storage (3x2) west of the door on the south wall, bins + books + toys */ var CX=-0.85, CZ=ZZ1-0.21, CW=1.14, CH=0.77, CD=0.39;
    bx(CW,0.02,CD,O.whiteG,CX,CH-0.01,CZ); bx(CW,0.02,CD,O.whiteG,CX,0.01,CZ); bx(0.02,CH,CD,O.whiteG,CX-CW/2+0.01,CH/2,CZ); bx(0.02,CH,CD,O.whiteG,CX+CW/2-0.01,CH/2,CZ); bx(CW,CH,0.012,O.whiteG,CX,CH/2,CZ+CD/2-0.006); bx(CW-0.04,0.02,CD-0.02,O.whiteG,CX,CH/2,CZ); [-0.19,0.19].forEach(function(dx){bx(0.02,CH-0.04,CD-0.02,O.whiteG,CX+dx,CH/2,CZ);});
    bx(0.33,0.3,0.33,O.blue,CX-0.38,0.19,CZ+0.01); bx(0.33,0.3,0.33,O.red,CX+0.38,0.19,CZ+0.01); bx(0.33,0.3,0.33,O.green,CX,0.575,CZ+0.01); bx(0.35,0.015,0.35,O.plastic,CX-0.38,0.35,CZ+0.01); /* fabric bins (one lid) */
    [[O.red,0.03,0.2],[O.blue,0.025,0.24],[O.yellow,0.03,0.22],[O.purple,0.03,0.2],[O.teal,0.02,0.18],[O.orange,0.035,0.21]].forEach(function(b,i){book(CX-0.17+i*0.04,0.02,CZ,0,b[1],b[2],0.2,b[0]);}); /* picture books, bottom-middle cube */
    bx(0.14,0.14,0.14,O.yellow,CX+0.38,0.47,CZ-0.05); bx(0.1,0.1,0.1,O.red,CX+0.3,0.59,CZ+0.06,0.4); sph(0.07,O.plushB,CX+0.45,0.6,CZ+0.08); /* blocks + plush on top-right */
    bx(0.3,0.03,0.2,O.white,CX-0.3,0.785,CZ,0.2); cyl(0.05,0.05,0.12,12,O.orange,CX+0.2,0.83,CZ-0.05); sph(0.05,O.orange,CX+0.2,0.9,CZ-0.05); /* on top: a puzzle box + a toy */
    col(CX,CZ,CW,CD,1);
    /* toy chest east of the door (pine, lid propped open on toys) */ var TX=1.9, TZ=ZZ1-0.32;
    bx(0.8,0.4,0.44,O.pine,TX,0.2,TZ); bx(0.74,0.3,0.38,O.dark,TX,0.265,TZ); [-1,1].forEach(function(sg){bx(0.8,0.02,0.03,O.pine,TX,0.41,TZ+sg*0.205); bx(0.03,0.02,0.44,O.pine,TX+sg*0.385,0.41,TZ);}); bx(0.82,0.03,0.46,O.pine,TX,0.657,TZ+0.259,0,-1.4,0); /* body, dark inside, top rim, lid open against the wall */
    col(TX,TZ,0.84,0.5,1);
    /* round rug in the middle, Lego and toy cars on it, soccer ball */ var RX=0.4, RZ=-3.7; cyl(0.9,0.9,0.012,36,O.rugZ,RX,0.006,RZ);
    [[0.1,0.2,O.red],[0.18,0.26,O.blue],[0.05,0.3,O.yellow],[0.24,0.14,O.green],[-0.1,0.3,O.white],[0.3,0.3,O.blue]].forEach(function(b,i){bx(0.032,0.019,0.016,b[2],RX+b[0],0.0215,RZ+b[1],i*0.5); [-0.008,0.008].forEach(function(d){cyl(0.0045,0.0045,0.004,6,b[2],RX+b[0]+d*Math.cos(i*0.5),0.033,RZ+b[1]-d*Math.sin(i*0.5));});});
    bx(0.09,0.03,0.045,O.red,RX-0.3,0.028,RZ-0.3,0.6); bx(0.05,0.025,0.04,O.red,RX-0.3,0.05,RZ-0.3,0.6); bx(0.09,0.03,0.045,O.blue,RX-0.45,0.028,RZ-0.1,-0.3); bx(0.05,0.025,0.04,O.blue,RX-0.45,0.05,RZ-0.1,-0.3); [[-0.3,-0.3,0.6],[-0.45,-0.1,-0.3]].forEach(function(cc){[[-0.03,0.022],[0.03,0.022],[-0.03,-0.022],[0.03,-0.022]].forEach(function(w2){cyl(0.012,0.012,0.008,8,O.black,RX+cc[0]+w2[0]*Math.cos(cc[2])-w2[1]*Math.sin(cc[2]),0.013,RZ+cc[1]-w2[0]*Math.sin(cc[2])-w2[1]*Math.cos(cc[2]),0,0,R);});}); /* two toy cars */
    sph(0.11,O.white,1.25,0.11,-3.3); [[0,0.1,0.05],[0.08,0.05,-0.06],[-0.07,0.06,0.07],[0.02,-0.02,0.108]].forEach(function(p){sph(0.03,O.black,1.25+p[0],0.11+p[1],-3.3+p[2],1,1,0.4);}); /* soccer ball with patches */
    /* posters + drawings: dino on the west wall north of the TV unit, rocket on the east wall south of the bed, ABC chart on the north wall west of the window, crayon drawing taped east of the window */
    bx(0.004,0.75,0.5,O.poster.dino,ZX0+0.003,1.55,-5.3); [[-5.53,1.9],[-5.07,1.9],[-5.53,1.2],[-5.07,1.2]].forEach(function(t){bx(0.003,0.03,0.035,O.plastic,ZX0+0.006,t[1],t[0]);});
    bx(0.004,0.75,0.5,O.poster.rocket,ZX1-0.003,1.55,-3.4); [[-3.63,1.9],[-3.17,1.9],[-3.63,1.2],[-3.17,1.2]].forEach(function(t){bx(0.003,0.03,0.035,O.plastic,ZX1-0.006,t[1],t[0]);});
    bx(0.4,0.6,0.004,O.poster.abc,-0.8,1.5,ZZ0+0.003); bx(0.21,0.28,0.004,O.draw0,1.75,1.5,ZZ0+0.003,0,0,0.06); bx(0.035,0.03,0.003,O.plastic,1.75,1.64,ZZ0+0.006); bx(0.21,0.28,0.004,O.draw1,2.05,1.45,ZZ0+0.003,0,0,-0.04); bx(0.035,0.03,0.003,O.plastic,2.05,1.59,ZZ0+0.006);
    /* glow-in-the-dark stars on the ceiling */ for(var s=0;s<22;s++){var sx=ZX0+0.3+((s*7)%13)/13*(ZX1-ZX0-0.6), sz=ZZ0+0.3+((s*5)%11)/11*(ZZ1-ZZ0-0.6); var sg=new THREE.CircleGeometry(0.035,5); pt(sg,O.glow,sx,HR-0.004,sz,R,0,s*0.7);}
    /* hooks on the back of the door (door group, room side = local -z) with a small backpack + cap */
    (function(){var D=null; for(var i=0;i<L.doors.length;i++)if(L.doors[i].userData&&L.doors[i].userData.label==='zeph')D=L.doors[i]; if(!D)return; var sw=D.userData.w; var DB=L.makeBatcher(); DB.box(0.2,0.04,0.02,O.white,sw/2,1.55,-0.03); [-0.06,0.06].forEach(function(dx){DB.box(0.012,0.012,0.04,O.nickel,sw/2+dx,1.535,-0.05);});
      L.garment(DB.put,O.red,sw/2-0.06,1.53,-0.05,Math.PI,{kind:'hoodie',len:0.46,w:0.27,dep:0.4,mat2:O.navy}); /* on the hooks (z -0.05): the folded hood no longer pokes through to the landing face */ /* kid's red hoodie, navy pocket, on the door hook */ DB.box(0.5,0.75,0.004,O.poster.rocket,sw/2,0.85,-0.023); DB.flush(D,'zephdoor'); pieces+=1;})();
    /* hamper (mesh) by the toy chest, slippers (the floor toys are built above the ceiling stars) */ cyl(0.19,0.17,0.5,20,O.hamper,2.25,0.25,-3.55); tor(0.19,0.008,O.white,2.25,0.5,-3.55,R,0,0); sph(0.1,O.cloth[2],2.22,0.5,-3.55,1.3,0.5,1.2); sph(0.08,O.cloth[6],2.32,0.54,-3.5,1.2,0.5,1.0); col(2.25,-3.55,0.42,0.42,1);
    [[1.3,-4.0],[1.48,-4.05]].forEach(function(p){bx(0.09,0.03,0.2,O.blue,p[0],0.015,p[1],0.1); sph(0.045,O.blue,p[0],0.03,p[1]-0.06,1,0.6,1);}); /* slippers by the bed */
    /* painted kid's chair at the desk (seat, 4 legs, stretchers, 3-slat back) instead of the tinted low-poly GLB */
    (function(x,z,ry,mat){var c=Math.cos(ry),s=Math.sin(ry); function B2(w,h,d,lx,ly,lz,rx){bx(w,h,d,mat,x+lx*c+lz*s,ly,z-lx*s+lz*c,ry,(rx||0)*c,0);} /* Euler XYZ: the lean is applied on world X, so flip it with the facing */ var sh=0.40, sw=0.36, q=sw/2-0.025;
      B2(sw,0.03,sw,0,sh-0.015,0); [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(p){B2(0.03,sh-0.03,0.03,p[0]*q,(sh-0.03)/2,p[1]*q);}); [-1,1].forEach(function(p){B2(sw-0.08,0.025,0.02,0,0.15,p*q); B2(0.02,0.025,sw-0.08,p*q,0.15,0);});
      [-1,1].forEach(function(p){B2(0.03,0.42,0.03,p*q,sh+0.21,-q-0.012,-0.07);}); B2(sw-0.06,0.07,0.022,0,sh+0.385,-q-0.038,-0.07); B2(sw-0.06,0.04,0.02,0,sh+0.2,-q-0.025,-0.07); [-0.08,0,0.08].forEach(function(dx){B2(0.035,0.14,0.014,dx,sh+0.295,-q-0.031,-0.07);});})(0.3,ZZ0+0.85,Math.PI,O.blueP);
    /* toys: wooden block piles, toy cars and a patched ball instead of blob spheres / plain boxes (chest + floor by the bed) */
    function blockPile(x,z,ry){var cols=[O.red,O.blue,O.yellow,O.green,O.purple]; [[0,0,0.04],[0.075,0.01,0.03],[-0.02,0.07,0.03],[0.035,0.055,0.045],[0.08,0.055,0.055]].forEach(function(b,i){var e=b[2]; bx(e,e,e,cols[i%5],x+b[0]*Math.cos(ry),e/2,z+b[1]-b[0]*Math.sin(ry),ry+i*0.6);}); bx(0.04,0.04,0.04,cols[1],x,0.06,z,ry+0.4);}
    function toyCar(x,z,a,mat){bx(0.09,0.03,0.045,mat,x,0.028,z,a); bx(0.05,0.025,0.04,mat,x,0.05,z,a); [[-0.03,0.022],[0.03,0.022],[-0.03,-0.022],[0.03,-0.022]].forEach(function(w2){cyl(0.012,0.012,0.008,8,O.black,x+w2[0]*Math.cos(a)-w2[1]*Math.sin(a),0.013,z-w2[0]*Math.sin(a)-w2[1]*Math.cos(a),0,0,R);});}
    function ball(x,y,z,r,mat){sph(r,mat,x,y,z); [[0,0.9,0.45],[0.75,0.45,-0.55],[-0.65,0.55,0.6],[0.2,-0.2,0.98],[-0.8,-0.4,-0.3]].forEach(function(p){sph(r*0.28,O.black,x+p[0]*r,y+p[1]*r,z+p[2]*r,1,1,0.4);});}
    (function(){var TX=1.9, TZ=ZZ1-0.32; blockPile(TX-0.22,TZ-0.02,0.3); toyCar(TX+0.12,TZ+0.06,0.7,O.yellow); ball(TX+0.26,0.47,TZ-0.06,0.06,O.red); bx(0.16,0.03,0.11,O.green,TX-0.02,0.435,TZ+0.1,0.5); /* in the toy chest: blocks, car, ball, picture book */ })();
    blockPile(1.0,-5.3,0.4); toyCar(0.78,-5.62,-0.5,O.green); book(1.25,0,-5.05,0.35,0.24,0.02,0.18,O.yellow); /* on the floor by the bed */
    spot(0.5,-4.55,11,11,1.1); dome(0.5,-4.55,0.175); /* centred in the shorter room */
  })();
  /* ================= 2. MOM'S ROOM (x -5.425..-1.91, z 0.96..6.425): queen bed with a tufted headboard on the east wall, two nightstands with lamps, walnut dresser + mirror on the south wall,
     reach-in closet on the north wall west of the door (bifold doors, one pair open), reading chair SW, TV on the west wall, blanket chest under the west window, rug, art, clutter ================= */
  var MX0=-5.425, MX1=-1.91, MZ0=0.96, MZ1=6.425;
  (function(){
    /* bed */ var hx=MX1-0.02, bz0=2.58, bz1=4.17, cz=(bz0+bz1)/2, bx0=hx-2.05, bx1=hx-0.02, cx=(bx0+bx1)/2, BW=bz1-bz0, BL=bx1-bx0;
    bx(0.09,1.2,BW+0.2,O.headboard,hx-0.045,0.6,cz); bx(0.11,0.08,BW+0.24,O.walnutD,hx-0.055,1.22,cz); bx(0.06,0.2,BW+0.24,O.walnutD,hx-0.03,0.1,cz); /* headboard panel, top rail, base rail */
    for(var r=0;r<3;r++)for(var c=0;c<5;c++){sph(0.014,O.walnutD,hx-0.092,0.5+r*0.25,cz-0.6+c*0.3);} for(var r2=0;r2<2;r2++)for(var c2=0;c2<4;c2++){sph(0.014,O.walnutD,hx-0.092,0.625+r2*0.25,cz-0.45+c2*0.3);} /* tufting buttons */
    bx(BL,0.3,BW,O.walnutD,cx,0.15,cz); bx(BL-0.1,0.05,BW-0.1,O.dark,cx,0.025,cz); /* platform + recessed plinth */
    bx(BL-0.06,0.25,BW-0.06,O.mattress,cx,0.425,cz); bx(BL-0.04,0.16,BW-0.04,O.sheetW,cx,0.44,cz); /* mattress + fitted sheet */
    bx(BL-0.75,0.09,BW+0.06,O.duvetM,cx-0.37,0.595,cz,0,0,0.02); bx(0.36,0.07,BW+0.06,O.duvetMi,bx0+1.28,0.625,cz,0,0,-0.08); bx(0.07,0.3,BW+0.02,O.duvetM,bx0+0.01,0.42,cz); /* duvet body (sage), folded-back top edge (lighter underside), foot drape */
    [[cz-0.4,0],[cz+0.4,0]].forEach(function(p){sph(0.27,O.pillow,hx-0.3,0.6,p[0],0.5,0.42,1.0);}); [[cz-0.42],[cz+0.42]].forEach(function(p){sph(0.3,O.sham,hx-0.16,0.72,p[0],0.42,0.6,1.1,0,0,0.35);}); sph(0.22,O.accent,hx-0.45,0.62,cz,0.5,0.45,1.2); /* standard pillows, upright shams, lumbar accent */
    bx(0.5,0.08,BW-0.5,O.throwK,bx0+0.45,0.63,cz,0,0,0.0); bx(0.5,0.05,BW-0.56,O.throwK,bx0+0.45,0.69,cz); /* knit throw folded at the foot */
    col(cx,cz,BL+0.1,BW+0.26,1);
    /* nightstands: ClassicNightstand GLBs (below) at (-2.2,2.2) and (-2.2,4.55), top 0.70; lamps + clutter here */
    lampOn(-2.3,0.7,2.2,{s:1,base:O.cream,i:0.9,dist:3.4}); lampOn(-2.3,0.7,4.6,{s:1,base:O.cream,lit:false});
    bx(0.14,0.03,0.2,O.navy,-2.05,0.715,2.42,0.2); bx(0.12,0.004,0.17,O.paper,-2.05,0.733,2.42,0.2); bx(0.1,0.03,0.05,O.black,-2.05,0.715,2.05,0.3); tor(0.02,0.003,O.nickel,-2.12,0.72,2.05,R,0,0); tor(0.02,0.003,O.nickel,-2.07,0.72,2.05,R,0,0); /* book + glasses */
    cyl(0.03,0.028,0.09,14,O.glass,-2.05,0.745,4.4); bx(0.07,0.14,0.012,O.black,-2.08,0.78,4.76,0.3); bx(0.11,0.07,0.11,O.cream,-2.32,0.735,4.36); bx(0.015,0.02,0.015,O.paper,-2.32,0.78,4.36); /* water glass, phone, tissue box */
    /* dresser on the south wall east of the window: walnut, 3 rows x 2 drawers, nickel pulls; mirror above; clutter */
    var DX=-2.52, DZ=MZ1-0.26, DW=1.1, DH=0.85, DD=0.48;
    bx(DW,DH-0.08,DD-0.02,O.walnut,DX,(DH-0.08)/2+0.04,DZ); bx(DW+0.04,0.03,DD+0.03,O.walnut,DX,DH-0.015,DZ+0.005); bx(DW-0.08,0.04,DD-0.08,O.walnutD,DX,0.02,DZ); bx(0.03,DH-0.08,DD-0.02,O.walnutD,DX-DW/2+0.015,(DH-0.08)/2+0.04,DZ); bx(0.03,DH-0.08,DD-0.02,O.walnutD,DX+DW/2-0.015,(DH-0.08)/2+0.04,DZ);
    for(var rr=0;rr<3;rr++)[-0.265,0.265].forEach(function(dx){var y=0.19+rr*0.235; bx(0.49,0.2,0.018,O.walnut,DX+dx,y,DZ-DD/2+0.009-0.009); bx(0.46,0.17,0.004,O.walnutD,DX+dx,y,DZ-DD/2-0.009); bx(0.1,0.012,0.012,O.nickel,DX+dx,y,DZ-DD/2-0.02); [-0.04,0.04].forEach(function(k){bx(0.01,0.01,0.02,O.nickel,DX+dx+k,y,DZ-DD/2-0.013);});});
    bx(0.9,0.7,0.03,O.walnutD,DX,DH+0.5,MZ1-0.016); pl(0.84,0.64,O.mirror,DX,DH+0.5,MZ1-0.033,0,Math.PI,0); /* framed mirror on the wall above */
    bx(0.18,0.1,0.12,O.leather,DX-0.3,DH+0.05,DZ-0.05,0.1); bx(0.16,0.02,0.1,O.leather,DX-0.3,DH+0.11,DZ-0.1,0.1,-0.5,0); /* jewelry box, lid open */
    cyl(0.025,0.025,0.09,12,O.glass,DX+0.05,DH+0.045,DZ-0.1); cyl(0.012,0.012,0.03,8,O.nickel,DX+0.05,DH+0.105,DZ-0.1); cyl(0.02,0.03,0.07,12,O.pink,DX+0.14,DH+0.035,DZ-0.05); sph(0.016,O.nickel,DX+0.14,DH+0.085,DZ-0.05); /* perfume bottles */
    bx(0.3,0.015,0.2,O.marble,DX+0.3,DH+0.0075,DZ+0.02); cyl(0.035,0.035,0.08,14,O.cream,DX+0.25,DH+0.055,DZ+0.0); sph(0.01,O.ledW,DX+0.25,DH+0.1,DZ+0.0); bx(0.16,0.125,0.012,O.black,DX+0.38,DH+0.0775,DZ+0.08,-0.3); pl(0.14,0.105,O.photoM,DX+0.38-0.0065*Math.sin(-0.3),DH+0.0775,DZ+0.08-0.0065*Math.cos(-0.3),0,Math.PI-0.3,0); /* tray, candle, standing photo */
    col(DX,DZ,DW+0.04,DD+0.03,1);
    /* reach-in closet on the north wall west of the door: side panel, header, casing, rail + shelf, clothes, shoes, boxes; bifold doors (west pair folded open, east pair closed) */
    var CX0=MX0, CX1=-4.2, CZ0=MZ0, CZ1=MZ0+0.64, CH=2.05; var cw=CX1-CX0;
    bx(0.06,HR,CZ1-CZ0,M.wall,CX1-0.03,HR/2,(CZ0+CZ1)/2); bx(cw,HR-CH,0.06,M.wall,(CX0+CX1)/2,CH+(HR-CH)/2,CZ1-0.03); /* side panel + header */
    bx(0.06,CH,0.03,M.trim,CX1-0.03,CH/2,CZ1+0.005); bx(0.03,CH,0.03,M.trim,CX0+0.015,CH/2,CZ1+0.005); bx(cw+0.03,0.06,0.03,M.trim,(CX0+CX1)/2,CH+0.03,CZ1+0.005); bx(0.07,0.1,0.013,M.trim,CX1-0.035,0.05,CZ1+0.0065); /* casing */
    bx(cw-0.06,0.025,0.36,O.white,(CX0+CX1)/2,1.95,CZ0+0.19); cyl(0.013,0.013,cw-0.08,10,O.nickel,(CX0+CX1)/2,1.78,CZ0+0.3,0,0,R); /* shelf + rail */
    [[O.cloth[4],0.4,0.95,1],[O.cloth[2],0.42,0.7,1],[O.cloth[6],0.36,1.0,0],[O.cloth[0],0.4,0.68,1],[O.cloth[3],0.38,1.05,0],[O.cloth[5],0.4,0.72,1],[O.cloth[1],0.4,0.95,1]].forEach(function(h,i){hanger(CX0+0.18+i*0.145,1.78,CZ0+0.3,h[0],h[1],h[2],{sleeves:!!h[3]});});
    bx(0.36,0.26,0.3,O.cream,CX0+0.25,1.962+0.13,CZ0+0.2); bx(0.3,0.22,0.3,O.tan,CX0+0.62,1.962+0.11,CZ0+0.2); bx(0.32,0.03,0.3,O.cloth[2],CX0+0.98,1.962+0.015,CZ0+0.2); bx(0.3,0.03,0.28,O.cloth[4],CX0+0.98,1.962+0.045,CZ0+0.2); /* storage boxes + folded sweaters on the shelf */
    [[CX0+0.2,O.black],[CX0+0.45,O.brown],[CX0+0.7,O.white],[CX0+0.95,O.red]].forEach(function(s){[-0.055,0.055].forEach(function(d){bx(0.08,0.07,0.24,s[1],s[0]+d,0.035,CZ0+0.25); bx(0.08,0.04,0.1,s[1],s[0]+d,0.07,CZ0+0.19);});}); /* shoe pairs on the closet floor */
    /* louvered leaf: stiles + rails + angled slats; (cx,cz) = leaf centre, ry = yaw (local x runs along the leaf) */
    function leaf(cx,cz,ry,w,h){var c=Math.cos(ry), s=Math.sin(ry); function T(ox){return [cx+ox*c,cz-ox*s];} var p;
      [-1,1].forEach(function(sg){p=T(sg*(w/2-0.025)); bx(0.05,h,0.03,O.white,p[0],h/2+0.02,p[1],ry);}); p=T(0); bx(w-0.1,0.12,0.03,O.white,p[0],h-0.04,p[1],ry); bx(w-0.1,0.16,0.03,O.white,p[0],0.1,p[1],ry); bx(w-0.1,0.08,0.03,O.white,p[0],h/2,p[1],ry);
      for(var k=0;k<Math.floor((h-0.36)/0.045);k++){var y=0.2+k*0.045; if(Math.abs(y-h/2)<0.05)continue; bx(w-0.1,0.012,0.034,O.cream,p[0],y,p[1],ry,0.55,0);}}
    var lw=cw/4-0.01, a=-1.2, a2=0.9, hx0=CX0+0.02, hz0=CZ1+0.03; /* west pair folded open into the room (V), east pair closed */
    var e1=[hx0+Math.cos(a)*lw,hz0-Math.sin(a)*lw]; leaf(hx0+Math.cos(a)*lw/2,hz0-Math.sin(a)*lw/2,a,lw,CH-0.04); leaf(e1[0]+Math.cos(a2)*lw/2,e1[1]-Math.sin(a2)*lw/2,a2,lw,CH-0.04);
    leaf(CX1-0.03-lw/2,CZ1+0.03,0,lw,CH-0.04); leaf(CX1-0.03-lw*1.5,CZ1+0.03,0,lw,CH-0.04); bx(0.02,0.08,0.02,O.nickel,CX1-0.03-lw,1.0,CZ1+0.06); bx(0.02,0.08,0.02,O.nickel,hx0+Math.cos(a)*lw*0.95,1.0,hz0-Math.sin(a)*lw*0.95+0.03);
    col((CX0+CX1)/2,(CZ0+CZ1)/2,cw,CZ1-CZ0,1);
    /* robe on the back of the door (door group, room side local -z) */
    (function(){var D=null; for(var i=0;i<L.doors.length;i++)if(L.doors[i].userData&&L.doors[i].userData.label==='mom')D=L.doors[i]; if(!D)return; var sw=D.userData.w; var DB=L.makeBatcher(); DB.box(0.012,0.012,0.05,O.nickel,sw/2,1.75,-0.045); DB.box(0.012,0.04,0.012,O.nickel,sw/2,1.77,-0.07);
      L.garment(DB.put,O.terryP,sw/2,1.73,-0.025,Math.PI,{kind:'robe',len:1.0,w:0.38,mat2:O.terryP}); /* terry robe on the door hook: lapels, belt, sleeves */ DB.flush(D,'momdoor'); pieces+=1;})();
    /* OWNER 12-09 (landing): the old hall's west end is Mom's dressing area (x -5.425..-1.66, z -1.14..0.84; her landing door on its east side, her old hall door the open
       passage into the bedroom): a closet rod with her coats and robes along the north wall, a low walnut shoe bench by the landing door */
    (function(){var rz=-1.14+0.32; cyl(0.012,0.012,2.3,8,O.chrome,-3.85,1.72,rz,0,0,R); [-4.95,-2.75].forEach(function(x){bx(0.03,0.04,0.32,O.chrome,x,1.72,rz-0.16);});
      [[-4.7,O.navy,'jacket'],[-4.35,O.throwK,'robe'],[-4.0,O.grey,'jacket'],[-3.65,O.accent,'robe'],[-3.3,O.sham,'jacket']].forEach(function(gm){L.garment(pt,gm[1],gm[0],1.71,rz-0.02,R,{kind:gm[2],len:gm[2]==='robe'?0.95:0.7,w:0.36,mat2:gm[1]});});
      bx(1.0,0.3,0.3,O.walnut,-2.4,0.15,-0.99);})();
    /* reading chair (ArmChair GLB below) in the SW corner; floor lamp beside it; handbag on the floor; blanket chest under the west window; wall TV; leaning mirror; hamper */
    cyl(0.14,0.16,0.02,20,O.brass,MX0+0.3,0.01,5.05); cyl(0.012,0.012,1.5,8,O.brass,MX0+0.3,0.76,5.05); shade(0.16,0.19,0.28,O.shadeOff,MX0+0.3,1.62,5.05); col(MX0+0.3,5.05,0.34,0.34,1);
    bx(0.3,0.22,0.12,O.leather,MX0+0.95,0.11,5.3,0.5); tor(0.1,0.012,O.leather,MX0+0.95,0.26,5.3,0,0.5,0,Math.PI); /* handbag */
    var KX=MX0+0.24, KZ=3.6; bx(0.46,0.48,1.1,O.walnut,KX,0.24,KZ); bx(0.5,0.03,1.14,O.walnut,KX,0.495,KZ); bx(0.4,0.03,1.0,O.walnutD,KX,0.015,KZ); [KZ-0.44,KZ+0.44].forEach(function(z){bx(0.03,0.3,0.06,O.walnutD,KX-0.21,0.2,z);}); col(KX,KZ,0.5,1.16,1); /* cedar blanket chest under the window */
    towelFold(KX,0.51,KZ-0.25,0,0.36,0.3,O.fleeceB,2); towelFold(KX,0.51,KZ+0.2,0,0.36,0.3,O.throwK,1); bx(0.36,0.03,0.3,O.cloth[2],KX,0.635,KZ-0.25); /* folded blankets on it */
    (function(){var cy=1.35, w=0.74, h=0.44, z=2.3; bx(0.03,0.3,0.3,O.dark,MX0+0.015,cy,z); bx(0.025,h,w,O.black,MX0+0.045,cy,z); pl(w-0.04,h-0.04,O.tvOff,MX0+0.059,cy,z,0,R,0); bx(0.006,0.004,0.006,O.ledR,MX0+0.06,cy-h/2+0.012,z);})(); /* 32-inch TV on the west wall (off) */
    (function(){var x=-2.85, z=MZ0+0.04, lean=0.08; bx(0.5,1.6,0.03,O.walnutD,x,0.8,z+lean,0,-0.1,0); pl(0.44,1.54,O.mirror,x,0.8,z+lean+0.018,-0.1,0,0);})(); /* leaning full-length mirror east of the door */
    cyl(0.2,0.17,0.55,20,O.wicker,MX0+0.3,0.275,2.9); tor(0.2,0.01,O.wicker,MX0+0.3,0.55,2.9,R,0,0); bx(0.34,0.03,0.34,O.wicker,MX0+0.3,0.575,2.9,0.2); col(MX0+0.3,2.9,0.44,0.44,1); /* wicker hamper with its lid */
    /* rug under the foot of the bed, slippers, magazine, charger */ bx(1.9,0.012,1.6,O.rugM,-3.95,0.006,cz); [[-3.3,2.3],[-3.5,2.32]].forEach(function(p){bx(0.1,0.03,0.25,O.tan,p[0],0.027,p[1],0.1); sph(0.05,O.tan,p[0],0.04,p[1]-0.08,1,0.6,1);}); bx(0.21,0.004,0.28,O.art[1],-4.6,0.014,2.9,0.3);
    bx(0.03,0.004,0.06,O.plastic,-2.1,0.002,2.5); bx(0.004,0.004,0.5,O.plastic,-2.0,0.002,2.75,0.1);
    /* art: canvas triptych above the headboard on the east wall; family photo frame (GLB) on the north wall east of the door above the mirror; ceiling fan under the shell's dome */
    [cz-0.5,cz,cz+0.5].forEach(function(z,i){bx(0.03,0.5,0.4,O.cream,MX1-0.015,1.85,z); pl(0.38,0.48,O.art[i],MX1-0.032,1.85,z,0,-R,0);});
    (function(){var fx=-3.7, fz=3.7; cyl(0.1,0.1,0.14,20,O.nickel,fx,HR-0.27,fz); cyl(0.02,0.02,0.1,8,O.nickel,fx,HR-0.17,fz); for(var k=0;k<4;k++){var a=k*Math.PI/2+0.4; bx(0.55,0.012,0.12,O.walnutD,fx+Math.cos(a)*0.36,HR-0.33,fz-Math.sin(a)*0.36,a,0,0.08);} cyl(0.004,0.004,0.3,6,O.nickel,fx+0.08,HR-0.5,fz); sph(0.012,O.walnutD,fx+0.08,HR-0.66,fz);})();
    spot(-3.7,3.7,11,11,1.1); dome(-3.7,3.7,0.175);
  })();
  /* ================= 3. LEVEL-2 BATHROOM (x -1.79..2.79, z 0.96..6.425): tiled wainscot, tub alcove in the SW corner behind a tiled partition, toilet under the frosted window,
     double vanity on the east wall with a wide mirror + light bar, stacked washer/dryer + linen tower in the SE corner, towels, mats, clutter ================= */
  var BX0=-1.79, BX1=2.79, BZ0=0.96, BZ1=6.425; var TUBX=-0.03, TUBZ=5.6;
  (function(){
    tileX(BZ0,0.11,BX1,1.2,1); tileX(BZ0,BX0,-0.91,1.2,1); tileX(BZ1,BX0,TUBX,2.0,-1); tileX(BZ1,TUBX,BX1,1.2,-1); /* north wall (around the door casing), south wall (alcove full height) */
    tileZ(BX1,BZ0,BZ1,1.2,-1); tileZ(BX0,BZ0,TUBZ,1.2,1); tileZ(BX0,TUBZ,BZ1,2.0,1); /* east + west */
    /* tiled partition at the east end of the tub alcove (both faces + top), tub inside */
    bx(0.1,2.0,BZ1-TUBZ,O.tile,TUBX+0.05,1.0,(TUBZ+BZ1)/2,0,0,0,{ax:'z',uo:TUBZ,vo:0}); bx(0.12,0.03,BZ1-TUBZ+0.01,O.grout,TUBX+0.05,2.015,(TUBZ+BZ1)/2); bx(0.12,2.0,0.02,O.grout,TUBX+0.05,1.0,TUBZ+0.0);
    var x0=BX0+0.02, x1=TUBX-0.01, z0=TUBZ+0.02, z1=BZ1-0.02, H=0.55, t=0.06, cx=(x0+x1)/2, cz=(z0+z1)/2;
    bx(x1-x0,H,t,O.porcelain,cx,H/2,z0+t/2); bx(x1-x0,H,t,O.porcelainIn,cx,H/2,z1-t/2); bx(t,H,z1-z0,O.porcelainIn,x0+t/2,H/2,cz); bx(t,H,z1-z0,O.porcelainIn,x1-t/2,H/2,cz); bx(x1-x0-2*t,0.05,z1-z0-2*t,O.porcelainIn,cx,0.025,cz);
    bx(x1-x0+0.02,0.025,0.08,O.porcelain,cx,H+0.0125,z0+0.03); bx(x1-x0+0.02,0.025,0.08,O.porcelain,cx,H+0.0125,z1-0.03); bx(0.08,0.025,z1-z0,O.porcelain,x0+0.03,H+0.0125,cz); bx(0.08,0.025,z1-z0,O.porcelain,x1-0.03,H+0.0125,cz);
    cyl(0.03,0.03,0.006,14,O.chrome,x0+0.2,0.052,cz); bx(0.15,0.035,0.035,O.chrome,x0+0.075,0.66,cz); cyl(0.03,0.03,0.03,14,O.chrome,x0+0.015,0.82,cz-0.12,0,0,R); cyl(0.03,0.03,0.03,14,O.chrome,x0+0.015,0.82,cz+0.12,0,0,R); /* drain, spout, taps on the west wall */
    cyl(0.012,0.012,1.1,8,O.chrome,x0+0.012,1.4,cz); bx(0.26,0.024,0.024,O.chrome,x0+0.13,1.95,cz); cyl(0.065,0.05,0.035,16,O.chrome,x0+0.26,1.92,cz,0.5,0,-0.4); /* riser + shower head */
    cyl(0.013,0.013,x1-x0+0.02,10,O.chrome,cx,1.98,TUBZ-0.02,0,0,R); for(var r=0;r<12;r++)tor(0.022,0.004,O.chrome,x0+0.05+r*0.08,1.98,TUBZ-0.02,0,R,0); /* curtain rod + rings along the open north side */
    var cw=1.0, ch=1.74, cg=new THREE.PlaneGeometry(cw,ch,16,1); var pos=cg.attributes.position; for(var i=0;i<pos.count;i++){var u=pos.getX(i)/cw+0.5; pos.setZ(i,Math.sin(u*Math.PI*8)*0.035);} cg.computeVertexNormals(); var uv=cg.attributes.uv; for(var k=0;k<uv.count;k++)uv.setXY(k,uv.getX(k)*cw,uv.getY(k)*ch); pt(cg,O.curtainS,x0+0.03+cw/2,1.96-ch/2,TUBZ-0.045,0,0,0);
    cyl(0.03,0.03,0.19,12,O.shampoo,x0+0.14,H+0.025+0.095,z1-0.035); cyl(0.025,0.025,0.16,12,O.shampoo2,x0+0.22,H+0.025+0.08,z1-0.035); cyl(0.012,0.012,0.02,8,O.dark,x0+0.14,H+0.025+0.2,z1-0.035); bx(0.1,0.02,0.07,O.soap,x1-0.2,H+0.035,z1-0.05,0.2); /* shampoo + soap on the back rim */
    bx(0.46,0.014,0.4,O.terryB,cx+0.2,0.012,TUBZ-0.3); col(cx,cz,x1-x0+0.04,z1-z0+0.04,1); col(TUBX+0.05,(TUBZ+BZ1)/2,0.12,BZ1-TUBZ,1);
    /* toilet under the window, tank to the south wall (procedural, matches the L1 one) + TP holder on the partition, brush, plunger (GLB), over-toilet shelf with baskets */
    (function(){var tx=0.55, zc=BZ1-0.11; L.toilet(pt,{porcelain:O.porcelain,seat:O.white,chrome:O.chrome},tx,0,BZ1-0.40,Math.PI); /* shared two-piece toilet: tank to the south wall, bowl toward the room */
      bx(0.03,0.03,0.14,O.chrome,TUBX+0.115,0.7,zc-0.25); cyl(0.056,0.056,0.1,16,O.paper,TUBX+0.175,0.7,zc-0.25,0,0,R); cyl(0.006,0.006,0.16,6,O.chrome,TUBX+0.175,0.7,zc-0.25,0,0,R); bx(0.004,0.1,0.1,O.paper,TUBX+0.23,0.63,zc-0.25);
      cyl(0.05,0.045,0.2,14,O.steel,tx+0.38,0.1,zc-0.05); cyl(0.008,0.008,0.26,6,O.steel,tx+0.38,0.3,zc-0.05); sph(0.03,O.white,tx+0.38,0.14,zc-0.05); /* brush holder */
      col(tx,zc-0.2,0.5,0.7,1);})();
    /* double vanity on the east wall: cabinet, marble top with 2 undermount basins + faucets, backsplash, wide mirror, 4-bulb light bar, counter clutter, hand-towel rings */
    (function(){var vx1=BX1-0.02, vd=0.58, vz0=2.0, vz1=3.8, vh=0.86, cxv=vx1-vd/2, czv=(vz0+vz1)/2;
      var TU=window.__INT46.tuscan(L), vf=vx1-vd+0.04, fy0=Y0+0.08, fy1=Y0+vh-0.03; /* OWNER 12-09: Tuscan chestnut vanity (shared kit): raised panels, ORB hardware */
      var vo=vh-0.2; bx(vd-0.04,vo-0.08,vz1-vz0,TU.mat.wood,cxv+0.02,(vo-0.08)/2+0.08,czv); bx(vd-0.12,0.08,vz1-vz0-0.08,O.dark,cxv+0.04,0.04,czv); /* lower carcass + toe kick; open above so the basins show */
      [vz0+0.009,vz0+0.6,vz1-0.6,vz1-0.009].forEach(function(z){bx(vd-0.04,vh-0.03-vo,0.018,TU.mat.wood,cxv+0.02,(vo+vh-0.03)/2,z);}); bx(0.018,vh-0.03-vo,vz1-vz0,TU.mat.wood,vx1-0.009,(vo+vh-0.03)/2,czv); /* sides, bay dividers, back */
      [[vz0,vz0+0.6,-1],[vz1-0.6,vz1,1]].forEach(function(b){TU.front(B,'z',vf,-1,b[0],b[1],fy1-0.14,fy1,{handle:'h',hlen:0.1}); TU.front(B,'z',vf,-1,b[0],b[1],fy0,fy1-0.14,{hinge:b[2],hy:fy1-0.26});}); /* sink bays: false drawer + door */
      [[fy1-0.17,fy1],[fy1-0.42,fy1-0.17],[fy0,fy1-0.42]].forEach(function(d){TU.front(B,'z',vf,-1,vz0+0.6,vz1-0.6,d[0],d[1],{handle:'h',hlen:0.12});}); /* middle drawer stack */
      (function(){var xa=vx1-vd-0.03, xb=vx1+0.01, za=vz0-0.02, zb=vz1+0.02; TU.slab(B,xa,xb,za,zb,Y0+vh-0.03,0.03,[{x:cxv-0.02,z:czv-0.45,rx:0.15,rz:0.2},{x:cxv-0.02,z:czv+0.45,rx:0.15,rz:0.2}],O.marble); /* OWNER 12-09: one marble slab with oval cut-outs (no carcass showing at the corners) */ bx(0.02,0.1,zb-za,O.marble,vx1-0.01,vh+0.05,czv);})(); /* top in strips around the two basin cut-outs + backsplash */
      [czv-0.45,czv+0.45].forEach(function(z){var bw=new THREE.SphereGeometry(0.2,20,12,0,Math.PI*2,Math.PI/2,Math.PI/2); bw.scale(0.75,0.45,1); pt(bw,TU.mat.basin,cxv-0.02,vh+0.004,z); var rim=new THREE.TorusGeometry(0.17,0.012,8,24); rim.scale(0.9,1.1,1); pt(rim,O.porcelain,cxv-0.02,vh+0.004,z,R,0,0); cyl(0.014,0.014,0.006,10,O.chrome,cxv-0.02,vh-0.083,z);
        cyl(0.02,0.022,0.14,12,O.chrome,vx1-0.09,vh+0.07,z); cyl(0.01,0.01,0.14,8,O.chrome,vx1-0.15,vh+0.14,z,0,0,R); cyl(0.01,0.012,0.04,8,O.chrome,vx1-0.09,vh+0.16,z,0,0,0.6); cyl(0.014,0.014,0.03,10,O.chrome,vx1-0.09,vh+0.02,z-0.08,R,0,0); cyl(0.014,0.014,0.03,10,O.chrome,vx1-0.09,vh+0.02,z+0.08,R,0,0);}); /* basins, drains, faucets with handles */
      bx(0.012,0.9,1.7,O.mirror,vx1+0.012,1.55,czv); bx(0.02,0.94,1.74,O.chrome,vx1+0.018,1.55,czv); bx(0.09,0.06,1.2,O.chrome,vx1-0.03,2.1,czv); for(var b=0;b<4;b++)sph(0.036,O.vbulb,vx1-0.06,2.05,czv-0.45+b*0.3);
      [vz0-0.25,vz1+0.25].forEach(function(z){tor(0.075,0.008,O.chrome,vx1-0.0,1.12,z,0,R,0); bx(0.03,0.32,0.15,O.terryW,vx1-0.04,0.96,z); bx(0.028,0.1,0.15,O.terryW,vx1-0.06,1.1,z,0,0,0.3);}); /* towel rings + hand towels */
      cyl(0.035,0.03,0.09,14,O.plastic,vx1-0.15,vh+0.045,czv-0.7); cyl(0.006,0.006,0.19,6,O.brush,vx1-0.14,vh+0.11,czv-0.71,0.25,0,0.2); cyl(0.006,0.006,0.19,6,O.brush2,vx1-0.16,vh+0.11,czv-0.69,-0.2,0,-0.25); cyl(0.03,0.032,0.13,14,O.soap,vx1-0.2,vh+0.065,czv,0); cyl(0.008,0.008,0.05,8,O.chrome,vx1-0.2,vh+0.155,czv); bx(0.045,0.012,0.012,O.chrome,vx1-0.215,vh+0.18,czv);
      bx(0.12,0.06,0.07,O.black,vx1-0.25,vh+0.03,czv+0.65,0.4); cyl(0.03,0.03,0.08,10,O.black,vx1-0.3,vh+0.08,czv+0.68,0,0,0.5); bx(0.14,0.03,0.09,O.pink,vx1-0.18,vh+0.015,czv+0.8); bx(0.12,0.025,0.1,O.cream,vx1-0.35,vh+0.0125,czv-0.5); bx(0.09,0.012,0.09,O.terryW,vx1-0.3,vh+0.006,czv+0.3); /* hair dryer, makeup bag, folded cloth */
      bx(0.5,0.014,0.8,O.terryG,vx1-vd-0.3,0.012,czv); col(cxv,czv,vd+0.04,vz1-vz0+0.04,1);})();
    /* SE corner: stacked washer/dryer (white, steel trims, round doors) + linen tower; laundry basket; scale; hamper */
    (function(){var wx=BX1-0.37, wz=BZ1-0.38, w=0.66, d=0.7; [0,0.9].forEach(function(y0,i){bx(w,0.88,d,O.white,wx,y0+0.44,wz); bx(w,0.88,0.012,O.steel,wx,y0+0.44,wz-d/2-0.006); var dr=new THREE.TorusGeometry(0.2,0.03,10,28); pt(dr,O.steel,wx,y0+0.42,wz-d/2-0.015,0,0,0); cyl(0.17,0.17,0.02,24,O.glass,wx,y0+0.42,wz-d/2-0.01,R,0,0); cyl(0.165,0.165,0.004,24,O.black,wx,y0+0.42,wz-d/2-0.016,R,0,0);
        bx(w-0.08,0.09,0.02,O.steelD,wx,y0+0.8,wz-d/2-0.01); [-0.2,-0.1,0.0].forEach(function(dx){cyl(0.014,0.014,0.012,10,O.nickel,wx+dx,y0+0.8,wz-d/2-0.022,R,0,0);}); bx(0.04,0.008,0.004,O.ledR,wx+0.2,y0+0.82,wz-d/2-0.022); bx(0.014,0.012,0.012,O.black,wx,y0+0.78,wz-d/2-0.02);}); /* 2 units: body, steel front, round door glass, control panels */
      bx(w,0.02,d,O.steelD,wx,0.89,wz); col(wx,wz,w+0.04,d+0.04,1);
      var lx=BX1-0.22, lz=4.75, lw=0.8, ld=0.42, lh=2.0, lf=lx-ld/2; /* tower: closed lower cabinet, open upper shelves; front face at x = lf (west) */
      var TW=window.__INT46.tuscan(L); /* OWNER 12-09: the linen tower in the Tuscan chestnut too (shared kit): wood carcass + shelves, two raised-panel doors with ORB knobs */
      bx(ld,1.2,lw,TW.mat.wood,lx,0.6,lz); bx(ld,0.02,lw,TW.mat.wood,lx,lh-0.01,lz); [-1,1].forEach(function(sg){bx(ld,0.8,0.02,TW.mat.wood,lx,1.6,lz+sg*(lw/2-0.01));}); bx(0.02,0.8,lw-0.04,O.dark,lx+ld/2-0.01,1.6,lz); [1.22,1.58].forEach(function(y){bx(ld-0.04,0.02,lw-0.04,TW.mat.wood,lx,y,lz);});
      [[lz-lw/2+0.01,lz,-1],[lz,lz+lw/2-0.01,1]].forEach(function(dd){TW.front(B,'z',lf,-1,dd[0],dd[1],Y0+0.04,Y0+1.16,{hinge:dd[2],hy:Y0+1.0});});
      [[1.24,O.terryW,-0.17],[1.24,O.terryB,0.17],[1.6,O.terryG,-0.17],[1.6,O.terryP,0.17]].forEach(function(t){towelFold(lx-0.02,t[0],lz+t[2],0,0.26,0.3,t[1],2);}); cyl(0.11,0.09,0.13,16,O.wicker,lx-0.02,2.065,lz+0.17); towelFold(lx-0.02,2.0,lz-0.17,0,0.26,0.3,O.terryW,1); /* towels on the shelves, basket + a towel on top */
      col(lx,lz,ld+0.04,lw+0.04,1);
      var hb=new THREE.CylinderGeometry(0.22,0.19,0.36,22,1,true); hb.scale(1.25,1,1); pt(hb,O.plastic,1.6,0.18,5.95); var hf=new THREE.CylinderGeometry(0.19,0.19,0.01,22); hf.scale(1.25,1,1); pt(hf,O.plastic,1.6,0.005,5.95); [-1,1].forEach(function(s){bx(0.08,0.02,0.04,O.plastic,1.6+s*0.27,0.33,5.95);}); sph(0.13,O.cloth[1],1.55,0.32,5.95,1.3,0.5,1.1); sph(0.1,O.terryW,1.68,0.36,6.0,1.2,0.5,1.0); col(1.6,5.95,0.5,0.4,1);
      bx(0.3,0.025,0.3,O.white,1.1,0.0125,1.4); bx(0.08,0.004,0.03,O.black,1.1,0.027,1.3); /* bathroom scale by the door */
    })();
    /* north wall east of the door: towel bar with two bath towels, robe hook with a robe; west wall north of the tub: medicine/linen shelf, plant; fan grille on the ceiling; bin */
    cyl(0.01,0.01,0.7,8,O.chrome,1.2,1.3,BZ0+0.05,0,0,R); [0.87,1.53].forEach(function(x){bx(0.03,0.03,0.05,O.chrome,x,1.3,BZ0+0.025);}); bx(0.3,0.5,0.035,O.terryB,1.05,1.05,BZ0+0.078); bx(0.3,0.5,0.03,O.terryW,1.37,1.05,BZ0+0.078); cyl(0.036,0.036,0.3,12,O.terryB,1.05,1.3,BZ0+0.057,0,0,R); cyl(0.036,0.036,0.3,12,O.terryW,1.37,1.3,BZ0+0.057,0,0,R);
    bx(0.012,0.012,0.05,O.nickel,2.0,1.75,BZ0+0.035); L.garment(pt,O.terryG,2.0,1.73,BZ0+0.015,0,{kind:'robe',len:0.95,w:0.34,mat2:O.terryG});
    bx(0.22,0.02,0.6,O.white,BX0+0.11,1.5,3.0); [2.72,3.28].forEach(function(z){bx(0.18,0.08,0.02,O.white,BX0+0.09,1.45,z);}); cyl(0.07,0.06,0.1,12,O.wicker,BX0+0.11,1.56,2.85); cyl(0.04,0.04,0.11,10,O.shampoo2,BX0+0.11,1.57,3.15); cyl(0.03,0.03,0.09,10,O.shampoo,BX0+0.11,1.56,3.0); cyl(0.025,0.025,0.1,10,O.plastic,BX0+0.11,1.56,3.3);
    bx(0.26,0.012,0.26,O.white,-0.6,HR-0.006,4.0); for(var s=0;s<6;s++)bx(0.2,0.004,0.012,O.dark,-0.6,HR-0.013,3.91+s*0.036); cyl(0.095,0.085,0.26,18,O.plastic,BX0+0.15,0.13,1.3); tor(0.095,0.006,O.dark,BX0+0.15,0.26,1.3,R,0,0);
    plight(0xfff0d8,0.25,3.2,BX1-0.7,2.3,2.9); /* off the mirror plane: a point light hugging the glass burned a specular blob into the mirror */ spot(0.5,3.7,10,11,1.15,0xfff0dc); dome(0.5,3.7,0.125);
  })();
  var statics=B.flush(g,'others'); pieces+=B.count;
  /* ================= 4. GLB MODELS (game queue when present) ================= */
  var queue=ev('typeof queueGLTF==="function"?queueGLTF:null',null), mkLoader=ev('typeof createModelLoader==="function"?createModelLoader:null',null);
  var loader=(!queue&&mkLoader)?mkLoader('int46 others'):null; var CACHE={}; window.__INT46.othersModels={loaded:0,failed:0,pending:0};
  function prep(s){s.traverse(function(o){if(o.isMesh){o.castShadow=true; o.receiveShadow=true; var ms=Array.isArray(o.material)?o.material:[o.material]; ms.forEach(function(m){if(m&&m.envMapIntensity!==undefined)m.envMapIntensity=0.25;});}});}
  function model(file,cb){var e=CACHE[file]; if(e){if(e.scene)cb(e.scene); else e.w.push(cb); return;} e=CACHE[file]={scene:null,w:[cb]}; window.__INT46.othersModels.pending++;
    var url=BASE+'models/'+file+'.glb'; function done(gl){var s=gl.scene; prep(s); e.scene=s; window.__INT46.othersModels.pending--; window.__INT46.othersModels.loaded++; e.w.forEach(function(w){try{w(s);}catch(err){console.error('TORLINA INT46: others place failed '+file,err);}}); e.w=[];}
    if(queue){queue(url,'int46 others '+file,done);} else if(loader){loader.load(url,done,undefined,function(err){window.__INT46.othersModels.pending--; window.__INT46.othersModels.failed++; console.error('TORLINA INT46: others model failed '+file,err);});}}
  function place(file,x,y,z,ry,scale,o){o=o||{}; models++; model(file,function(src){var m=src.clone(); if(o.mats)m.traverse(function(n){if(n.isMesh&&n.material){var mm=Array.isArray(n.material)?n.material:[n.material]; mm.forEach(function(q,i){var r=o.mats(q,n); if(r&&r!==q){if(Array.isArray(n.material))n.material[i]=r; else n.material=r;}});}});
    m.position.set(x,Y0+y,z); m.rotation.y=ry||0; if(o.rot)m.rotation.set(o.rot[0],o.rot[1],o.rot[2]); var s=scale||1; if(Array.isArray(s))m.scale.set(s[0],s[1],s[2]); else m.scale.set(s,s,s); m.name='int46:others:'+file; g.add(m);});}
  function tint(color,rough){return function(q){var r=q.clone(); r.color=new THREE.Color(color); if(rough!==undefined)r.roughness=rough; return r;};}
  function photoFix(k){return function(q){var n=q.name||''; if(/glass/i.test(n))return O.frameGlass; if(/artwork|canvas/i.test(n)){var r=new THREE.MeshStandardMaterial({map:srgbTex(photoCanvas(k)),roughness:0.6,metalness:0,name:'oth_photo'+k}); r.map.flipY=false; r.envMapIntensity=0.1; return r;} return null;};}
  /* Zeph: painted nightstand west of the bed, school desk under the window + tinted chair, retro console + controller on the TV unit, rubber duck on the shelf, boombox, alarm clock */
  place('painted_wooden_nightstand',1.2,0,ZZ0+0.27,0); col(1.2,ZZ0+0.27,0.52,0.52,1); lampOn(1.2,0.616,ZZ0+0.27,{s:0.8,base:O.yellow,i:0.4,dist:2.8}); place('alarm_clock_01',1.38,0.616,ZZ0+0.2,-0.4,0.9);
  place('SchoolDesk_01',0.3,0,ZZ0+0.33,Math.PI); col(0.3,ZZ0+0.33,0.74,0.58,1); col(0.3,ZZ0+0.85,0.46,0.46,1); /* chair is procedural (Zeph room block) */
  place('gaming_console',ZX0+0.22,0.45,-4.1,R,0.9); place('gamepad',ZX0+0.25,0.45,-3.5,R+0.5,0.75); place('boombox',-0.95,0.77,ZZ1-0.21,0.1,0.75); place('rubber_duck_toy',2.3,0.0,ZZ0+0.6,2.5,0.8); place('q_Plant',-1.2,0.0,ZZ0+0.3,0,1.2,{mats:function(q){var n=(q.name||'').toLowerCase(); return n.indexOf('pot')>=0?tint(0xe0453a,0.6)(q):tint(0x4fa05a,0.9)(q);}});
  /* Mom: classic nightstands, reading armchair, tall plant in the SE corner, framed family photo north wall, ornate mirror in the closet area wall? (no: by the dresser), wicker basket by the chair */
  place('ClassicNightstand_01',-2.2,0,2.2,-R); place('ClassicNightstand_01',-2.2,0,4.55,-R); col(-2.2,2.2,0.5,0.6,1); col(-2.2,4.55,0.5,0.6,1);
  place('ArmChair_01',MX0+0.58,0,5.72,-2.35); col(MX0+0.58,5.72,0.9,0.9,1); place('potted_plant_01',-2.25,0,1.35,0.6,0.9); col(-2.25,1.35,0.6,0.6,1);
  place('fancy_picture_frame_01',-2.6,1.95,MZ0+0.012,0,0.85,{mats:photoFix(1)}); place('wicker_basket_02',MX0+0.95,0,5.95,0.4,1.0); place('standing_picture_frame_01',-2.1,0.7,4.58,-0.5,0.9,{mats:photoFix(0)});
  /* L2 bath: plunger by the toilet, cleaner bottles under... on the linen tower floor, duck on the tub rim */
  place('plunger',0.95,0,BZ1-0.15); place('all_purpose_cleaner',BX0+0.3,0,1.2,0.4); place('multi_cleaner_bottle',BX0+0.45,0,1.15,-0.3); place('rubber_duck_toy',-0.3,0.575,BZ1-0.1,2.8,0.7);
  pieces+=models;
  window.__INT46.rooms.others={built:true,pieces:pieces,statics:statics.length,models:models};
  console.log('TORLINA INT46: Zeph\'s room + Mom\'s room + L2 bathroom — '+pieces+' pieces ('+statics.length+' merged meshes, '+models+' model placements)');
};
/* ================= WHOLE-HOUSE POLISH: shadow flags (no caster for glass/blinds/emissive screens/rugs, everything receives), per-room fill (warm low-intensity hemisphere
   already on the plan; ceiling emissive trimmed), z-fight guard (coplanar rug/mat planes get polygonOffset), and a draw-call census in window.__INT46.census ================= */
window.__INT46.polish=function(ctx){
  var L=window.__INT46.lib; if(!L)return; var THREE=L.THREE, g=L.g; var n=0, casters=0, trans=0, meshes=0, lights=0, mats={};
  g.traverse(function(o){if(o.isLight){lights++; return;} if(!o.isMesh)return; meshes++; var ms=Array.isArray(o.material)?o.material:[o.material]; var m=ms[0]; if(!m)return; mats[m.uuid]=1;
    var isGlass=ms.some(function(q){return q&&q.transparent&&q.opacity<0.6;}); var isBasic=ms.some(function(q){return q&&q.isMeshBasicMaterial;}); var nm=o.name||'';
    var thin=/rug|mat$|runner|poster|photo|letters|blind|view|yard/i.test(nm)||/oth_cv|jos_cv|oth_lit|jos_lit/.test(m.name||'');
    if(isGlass||isBasic){if(o.castShadow){o.castShadow=false; n++;}} else if(!o.castShadow&&!thin){o.castShadow=true; n++;}
    if(!o.receiveShadow){o.receiveShadow=true; n++;}
    if(o.castShadow)casters++; if(isGlass)trans++;
    /* thin planes lying on the floor/walls: nudge the depth so they never fight the surface under them */
    ms.forEach(function(q){if(!q)return; if(/oth_cv|jos_cv|oth_lit|jos_lit|liv_cv|kit_cv|ent_cv/.test(q.name||'')&&!q.polygonOffset){q.polygonOffset=true; q.polygonOffsetFactor=-1; q.polygonOffsetUnits=-2;}});
  });
  if(L.M&&L.M.ceil){L.M.ceil.emissiveIntensity=0.06;}
  window.__INT46.census={meshes:meshes,casters:casters,transparent:trans,lights:lights,materials:Object.keys(mats).length,fixed:n};
  console.log('TORLINA INT46: polish — '+meshes+' meshes under SHELL46.g ('+casters+' cast, '+trans+' transparent), '+Object.keys(mats).length+' materials, '+lights+' lights, '+n+' flags fixed');
};
