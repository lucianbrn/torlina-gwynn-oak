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
  M.wall=pbr('white_stucco',2.0,{color:0xf1e9d9,roughness:0.95,normal:0.35,kinds:['diffuse','normal','rough']}); M.wall.name='wall';
  M.ceil=pbr('ceiling_interior',2.0,{color:0xf4f1ea,roughness:0.95,normal:0.25,kinds:['normal']}); M.ceil.name='ceiling'; M.ceil.emissive=new THREE.Color(0xfff6ea); M.ceil.emissiveIntensity=0.07;
  M.carpet=pbr('carpet_cream',0.6,{color:0xf2e8d4,roughness:1,normal:0.8,ao:0.5}); M.carpet.name='carpet';
  M.tile=pbr('floor_tiles_08',1.5,{color:0xe8e2d8,roughness:0.55,normal:0.5}); M.tile.name='bathtile';
  M.trim=new THREE.MeshStandardMaterial({color:0xf6f3ec,roughness:0.42,metalness:0,name:'trim'});
  M.door=new THREE.MeshStandardMaterial({color:0xf3f0e8,roughness:0.4,metalness:0,name:'door'}); M.doorPanel=new THREE.MeshStandardMaterial({color:0xe4dfd5,roughness:0.5,metalness:0,name:'doorpanel'});
  M.frontDoor=pbr('walnut_veneer_02',1.2,{color:0xc9a47e,roughness:0.45,normal:0.4,kinds:['diffuse','normal','rough']}); M.frontDoor.name='frontdoor';
  M.metal=new THREE.MeshStandardMaterial({color:0xc8c8c4,roughness:0.3,metalness:0.9,name:'metal'});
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
    if(!o.flat){var pw=sw*0.36, rows=[[0.12,0.52],[0.70,0.60],[1.36,0.60]]; var pm=(mat===M.door)?M.doorPanel:mat; rows.forEach(function(r){[sw*0.27,sw*0.73].forEach(function(px){DB.box(pw,r[1],st+0.018,pm,px,r[0]+r[1]/2+0.01,0); DB.box(pw-0.05,r[1]-0.05,st+0.026,mat,px,r[0]+r[1]/2+0.01,0);});});}
    var hxp=sw-0.075; [1,-1].forEach(function(sg){var zc=sg*(st/2+0.006); DB.put(new THREE.CylinderGeometry(0.03,0.03,0.012,16),M.metal,hxp,1.02,zc,Math.PI/2,0,0); DB.box(0.115,0.017,0.017,M.metal,hxp-0.045,1.02,sg*(st/2+0.02)); DB.put(new THREE.CylinderGeometry(0.009,0.009,0.03,8),M.metal,hxp,1.02,sg*(st/2+0.016),Math.PI/2,0,0);
      if(o.deadbolt){DB.put(new THREE.CylinderGeometry(0.022,0.022,0.01,12),M.metal,hxp,1.18,zc,Math.PI/2,0,0);}});
    [0.25,sh/2,sh-0.25].forEach(function(hy){DB.box(0.012,0.09,0.03,M.metal,-0.004,hy,0);}); /* hinges */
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
            w3:{axis:'x',c:6.5,cx:-3.9,w:1.2,sill:1.15,top:2.1,out:1,blind:0.3}, w4:{axis:'x',c:6.5,cx:4.9,w:0.6,sill:1.5,top:2.1,out:1,frost:true,curtain:false,blind:0},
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
  /* L2 interior */
  wall('z',HX1,0.35,3.6,CEIL1,HTOP,TI,[],{baseY:[L2],faces:[1]});          /* stairwell east wall above the open rail (includes the slab fascia) */
  wall('z',HX1,3.6,HZ1,L2,HTOP,TI,[],{baseY:[L2],faces:[1]});
  wall('x',HZ1,HX0-0.06,HX1+0.06,CEIL1,HTOP,TI,[],{baseY:[L2],faces:[1]}); /* stairwell south wall above the stair foot */
  wall('x',-1.2,-5.5,5.5,L2,HTOP,TI,[{a0:-3.85,a1:-2.95,y0:L2,y1:L2+2.1},{a0:0.15,a1:1.05,y0:L2,y1:L2+2.1}]); /* north hall wall: Josiah's door (open) + Zeph's door (locked) */
  wall('x',0.9,-5.5,HX0,L2,HTOP,TI,[{a0:-4.05,a1:-3.15,y0:L2,y1:L2+2.1},{a0:-0.85,a1:0.05,y0:L2,y1:L2+2.1}]); /* south hall wall: Mom's door + bathroom door */
  wall('x',0.9,HX1,5.5,L2,HTOP,TI,[]);
  wall('z',-1.6,-6.5,-1.2,L2,HTOP,TI,[]);   /* Josiah | Zeph */
  wall('z',2.6,-6.5,-1.2,L2,HTOP,TI,[]);    /* Zeph | NE void */
  wall('z',-1.85,0.9,6.5,L2,HTOP,TI,[]);    /* Mom | bathroom */
  /* ================= 5. DOORS ================= */
  doorway('x',6.5,1.8,1.0,2.1,TE,0,[-1]); door('x',6.5,1.8,1.0,2.1,TE,0,{hinge:1,open:0,mat:M.frontDoor,deadbolt:true,label:'front'}); switchPlate('x',6.5,0.95,0,TE,-1);
  B.put(new THREE.CylinderGeometry(0.012,0.012,0.012,10),M.metal,1.8,1.55,6.5-TE/2-0.006,Math.PI/2,0,0); /* peephole */
  B.box(0.9,0.012,0.6,M.mat,1.8,0.012,5.95); /* doormat */
  doorway('z',4.3,5.1,0.8,2.1,TI,0); door('z',4.3,5.1,0.8,2.1,TI,0,{hinge:-1,open:0,label:'bath1'}); switchPlate('z',4.3,4.45,0,TI,-1);
  doorway('x',-1.2,-3.4,0.9,2.1,TI,L2); door('x',-1.2,-3.4,0.9,2.1,TI,L2,{hinge:-1,open:1.75,label:'josiah'}); switchPlate('x',-1.2,-2.75,L2,TI,-1);
  doorway('x',-1.2,0.6,0.9,2.1,TI,L2); door('x',-1.2,0.6,0.9,2.1,TI,L2,{hinge:-1,open:0,label:'zeph'});
  doorway('x',0.9,-3.6,0.9,2.1,TI,L2); door('x',0.9,-3.6,0.9,2.1,TI,L2,{hinge:1,open:0,label:'mom'});
  doorway('x',0.9,-0.4,0.9,2.1,TI,L2); door('x',0.9,-0.4,0.9,2.1,TI,L2,{hinge:1,open:0,label:'bath2'});
  switchPlate('x',0.9,-4.3,L2,TI,-1); switchPlate('x',0.9,0.3,L2,TI,-1);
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
  fixture(-3.9,CEIL1,3.9,{intensity:6,distance:8});                                  /* kitchen */
  fixture(4.9,CEIL1,5.0,{light:false,r:0.14});                                        /* L1 bathroom (locked) */
  fixture(3.55,CEIL2,2.9,{intensity:16,distance:11,angle:0.9});                          /* stairwell, high ceiling */
  fixture(-0.6,CEIL2,-0.15,{intensity:9,distance:11,angle:0.95,penumbra:0.7});                                /* L2 hall */
  fixture(-3.55,CEIL2,-3.85,{intensity:9,distance:12,r:0.22}); /* Josiah's */
  fixture(0.5,CEIL2,-3.85,{light:false});                                             /* Zeph's (locked) */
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
  col(-4.675,-1.2,1.65,0.16,1); col(-1.375,-1.2,3.05,0.16,1); col(3.275,-1.2,4.45,0.16,1); col(0.6,-1.2,0.12,0.9,1); /* north hall wall + Zeph's locked door */
  col(-4.775,0.9,1.45,0.16,1); col(-2.0,0.9,2.3,0.16,1); col(1.45,0.9,2.8,0.16,1); col(4.9,0.9,1.2,0.16,1); col(-3.6,0.9,0.12,0.9,1); col(-0.4,0.9,0.12,0.9,1); /* south hall wall + locked doors */
  col(-1.6,-3.85,0.16,5.3,1); col(2.6,-3.85,0.16,5.3,1); col(-1.85,3.7,0.16,5.6,1);        /* room dividers */
  col(-3.92,-1.65,0.05,0.85,1);                                                            /* Josiah's open door slab */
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
  MM.sofa=pbr2('poly_wool_herringbone',0.42,{color:0xcdbda6,roughness:1,normal:0.85,ao:0.55});
  MM.cush=pbr2('poly_wool_herringbone',0.42,{color:0xdccbb4,roughness:1,normal:0.85,ao:0.55});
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
  /* ---- 3. WHITE FOLDING TABLE at the couch end (owner: chair -> white folding table -> couch) + Brandi's reading clutter ---- */
  var FT={x:-4.95,z:-2.72,h:0.73};
  (function(){var x=FT.x,z=FT.z,h=FT.h; B.box(0.76,0.016,0.76,MM.lam,x,h-0.008,z); B.box(0.78,0.03,0.78,MM.grey,x,h-0.031,z);
    [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(s){B.put(new THREE.CylinderGeometry(0.011,0.011,h-0.05,8),MM.grey,x+s[0]*0.33,(h-0.05)/2,z+s[1]*0.33,s[1]*0.03,0,-s[0]*0.03); B.put(new THREE.CylinderGeometry(0.014,0.014,0.012,8),MM.black,x+s[0]*0.345,0.006,z+s[1]*0.345);});
    B.box(0.66,0.012,0.012,MM.grey,x,h-0.12,z-0.33); B.box(0.66,0.012,0.012,MM.grey,x,h-0.12,z+0.33); B.box(0.012,0.012,0.66,MM.grey,x-0.33,h-0.12,z); B.box(0.012,0.012,0.66,MM.grey,x+0.33,h-0.12,z);
    /* table lamp (ceramic base, cone shade) */ var lx=x-0.18, lz=z-0.18; B.put(new THREE.CylinderGeometry(0.075,0.085,0.018,20),MM.grey,lx,h+0.009,lz); B.put(new THREE.CylinderGeometry(0.05,0.065,0.22,20),MM.ceramic,lx,h+0.13,lz); B.put(new THREE.CylinderGeometry(0.008,0.008,0.14,8),MM.grey,lx,h+0.31,lz);
      B.put(new THREE.SphereGeometry(0.028,10,8),MM.bulb,lx,h+0.4,lz); B.put(new THREE.CylinderGeometry(0.1,0.15,0.2,24,1,true),MM.shade,lx,h+0.42,lz);
    /* ashtray + butts, cigarette pack, lighter, paperback, reading glasses */ var ax=x+0.16, az=z+0.1; B.put(new THREE.CylinderGeometry(0.055,0.045,0.028,20),MM.ash,ax,h+0.014,az); B.put(new THREE.CylinderGeometry(0.04,0.04,0.006,16),MM.dark,ax,h+0.026,az);
      [0.3,1.6,2.9].forEach(function(a,i){var bx=ax+Math.cos(a)*0.025, bz=az+Math.sin(a)*0.025; B.put(new THREE.CylinderGeometry(0.004,0.004,0.028,6),MM.cig,bx,h+0.032,bz,Math.PI/2,a,0); B.put(new THREE.CylinderGeometry(0.0042,0.0042,0.008,6),MM.cigTip,bx+Math.cos(a+Math.PI/2)*0.014*(i%2?1:-1),h+0.032,bz+Math.sin(a+Math.PI/2)*0.014*(i%2?1:-1),Math.PI/2,a,0);});
      B.box(0.055,0.022,0.088,MM.pack,x+0.27,h+0.011,z-0.05,0.4); B.box(0.056,0.023,0.02,MM.packRed,x+0.27,h+0.011,z-0.05-0.03,0.4); B.box(0.024,0.012,0.075,MM.lighter,x+0.2,h+0.006,z+0.24,-0.7);
      B.box(0.13,0.028,0.2,MM.book2,x-0.05,h+0.014,z+0.2,0.25); B.box(0.122,0.024,0.192,MM.paper,x-0.05,h+0.014,z+0.2+0.006,0.25); B.box(0.13,0.004,0.2,MM.book2,x-0.05,h+0.03,z+0.2,0.25);
      B.put(new THREE.TorusGeometry(0.02,0.0025,6,16),MM.dark,x+0.08,h+0.004,z-0.22,Math.PI/2,0,0); B.put(new THREE.TorusGeometry(0.02,0.0025,6,16),MM.dark,x+0.125,h+0.004,z-0.22,Math.PI/2,0,0);
    col(x,z,0.8,0.8,0);})();
  /* ---- 4. BRANDI'S FLOOR LAMP (south of her chair, by the west window) ---- */
  var FL={x:-5.08,z:-0.62};
  (function(){var x=FL.x,z=FL.z; B.put(new THREE.CylinderGeometry(0.15,0.16,0.02,24),M.bronze,x,0.01,z); B.put(new THREE.CylinderGeometry(0.013,0.013,1.36,10),M.bronze,x,0.7,z); B.put(new THREE.SphereGeometry(0.03,10,8),MM.bulb,x,1.38,z);
    B.put(new THREE.CylinderGeometry(0.17,0.2,0.32,24,1,true),MM.shade,x,1.42,z); B.put(new THREE.TorusGeometry(0.17,0.006,6,24),M.bronze,x,1.58,z,Math.PI/2,0,0); col(x,z,0.34,0.34,0);})();
  /* ---- 5. TV WALL extras: cable box + LED, cable; the TV picture ---- */
  var TVU={x:5.2,z:-4.0,top:0.544};
  B.box(0.2,0.045,0.26,MM.black,TVU.x+0.02,TVU.top+0.0225,TVU.z-0.78); B.box(0.004,0.006,0.03,MM.led,TVU.x+0.02-0.1,TVU.top+0.03,TVU.z-0.78);
  B.box(0.03,0.004,0.5,MM.dark,TVU.x+0.14,TVU.top+0.002,TVU.z-0.5); /* cable */
  /* TV picture: unlit plane 4 mm in front of the 55" screen (proc_tv_55 screen centre y+0.475, front z+0.021 -> faces -x after the -90 deg turn) */
  B.put(L.planeG(1.17,0.65),MM.tv,TVU.x-0.025,TVU.top+0.475,TVU.z,0,-Math.PI/2,0);
  B.box(0.9,0.055,0.085,MM.black,TVU.x-0.16,TVU.top+0.0275,TVU.z+0.05); B.box(0.86,0.03,0.004,MM.dark,TVU.x-0.205,TVU.top+0.03,TVU.z+0.05); /* soundbar + grille */
  [0,1,2].forEach(function(i){B.box(0.135,0.015,0.17,[MM.mag2,MM.book3,MM.book5][i],TVU.x+0.02+i*0.004,TVU.top+0.045+0.0075+i*0.015,TVU.z-0.78+i*0.01,i*0.12);}); /* game cases on the cable box */
  /* framed print east of the slider: dark frame + abstract canvas */ B.box(0.68,0.52,0.03,MM.black,3.0,1.65,-6.41); B.box(0.62,0.46,0.012,MM.paper,3.0,1.65,-6.398); B.put(L.planeG(0.6,0.44),MM.art,3.0,1.65,-6.391,0,0,0);
  col(TVU.x,TVU.z,0.46,1.96,0);
  /* ---- 6. BOOKCASE on the stair end wall (north face z=0.34, x 2.85..4.3): oak case + rows of books ---- */
  (function(){var cx=3.57, cz=0.34-0.15-0.015, w=1.2, d=0.3, h=1.95; var sides=0.025;
    B.box(sides,h,d,MM.oak,cx-w/2+sides/2,h/2,cz); B.box(sides,h,d,MM.oak,cx+w/2-sides/2,h/2,cz); B.box(w,sides,d,MM.oak,cx,h-sides/2,cz); B.box(w,0.06,d,MM.oak,cx,0.03,cz); B.box(w-0.05,h-0.08,0.012,MM.oak,cx,h/2,cz+d/2-0.006);
    var shelves=[0.06,0.46,0.86,1.26,1.62]; var mats=[MM.book1,MM.book2,MM.book3,MM.book4,MM.book5,MM.dark];
    shelves.forEach(function(sy){var off=(sy>0.06)?0.022:0; if(sy>0.06)B.box(w-2*sides,0.022,d-0.02,MM.oak,cx,sy+0.011,cz);
      var x=cx-w/2+sides+0.02, seed=Math.floor(sy*1000)+7; var limit=cx+w/2-sides-0.04-(sy>1.5?0.35:0);
      while(x<limit){seed=(seed*9301+49297)%233280; var r=seed/233280; var bw=0.02+r*0.03, bh=0.18+((seed%7)/7)*0.1, bd=0.14+((seed%5)/5)*0.05; B.box(bw,bh,bd,mats[seed%6]||MM.dark,x+bw/2,sy+off+bh/2,cz+d/2-0.017-bd/2); x+=bw+0.004; if(r>0.86)x+=0.05;}
      if(sy>1.5){B.box(0.16,0.03,0.21,MM.book4,cx+w/2-0.22,sy+0.037,cz,0.1); B.box(0.15,0.028,0.2,MM.book1,cx+w/2-0.22,sy+0.066,cz,-0.08); B.box(0.14,0.03,0.19,MM.book3,cx+w/2-0.22,sy+0.095,cz,0.05);}
      if(sy>0.8&&sy<0.9){B.box(0.03,0.16,0.12,MM.dark,cx+0.2,sy+0.1,cz+0.02,0,0,0);} });
    col(cx,cz,w,d,0);})();
  /* ---- 7. DINING clutter (table top y=0.754 at (-0.9,0.95)): mail stack, place mats ---- */
  (function(){var ty=0.754; [[-1.45,0.72,0.2],[-1.42,0.73,0.05],[-1.47,0.74,-0.1]].forEach(function(e,i){B.box(0.23,0.004,0.11,i?MM.paper:MM.mag2,e[0],ty+0.003+i*0.004,e[1],e[2]);});
    [[-1.35,0.45],[-0.45,0.45],[-1.35,1.45],[-0.45,1.45]].forEach(function(p){B.box(0.42,0.004,0.3,MM.placemat,p[0],ty+0.002,p[1]);});})();
  /* ---- 8. COFFEE TABLE clutter (coffee_table_round_01 top 0.491 at (-3.45,-4.35)): magazines, coasters ---- */
  (function(){var ty=0.491, cx=-3.45, cz=-4.35; B.box(0.21,0.005,0.28,MM.mag2,cx-0.28,ty+0.0025,cz+0.2,0.35); B.box(0.21,0.005,0.28,MM.mag,cx-0.26,ty+0.0075,cz+0.19,0.2); B.box(0.21,0.005,0.28,MM.book2,cx-0.3,ty+0.0125,cz+0.22,0.5);
    B.put(new THREE.CylinderGeometry(0.05,0.05,0.006,16),MM.oak,cx+0.3,ty+0.003,cz-0.28); B.put(new THREE.CylinderGeometry(0.05,0.05,0.006,16),MM.oak,cx+0.12,ty+0.003,cz+0.3);})();
  /* mat inside the slider + a wicker basket at the west jamb (the plant already sits at the east jamb): the bare carpet stretch between the dining table and the slider */
  MM.mat=new THREE.MeshStandardMaterial({color:0x45464a,roughness:1,metalness:0,normalMap:tex2('carpet_cream','normal',false,1/0.3),normalScale:new THREE.Vector2(1,1),name:'liv_mat'}); MM.mat.envMapIntensity=0.1; B.box(0.9,0.012,0.6,MM.mat,-0.6,0.006,-6.0); B.box(0.86,0.004,0.56,MM.mat,-0.6,0.014,-6.0);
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
  place('throw_pillows_01',-4.85,0.43,-4.95,R); place('throw_pillows_01',-3.0,0.43,-5.9,0.08);
  place('modern_wooden_cabinet',TVU.x,0,TVU.z,-R,0.8); place('proc_tv_55',TVU.x,TVU.top,TVU.z,-R); place('proc_console_white',TVU.x+0.01,TVU.top,TVU.z+0.78,-R);
  place('gamepad',-3.9,0.43,-5.8,2.8,0.8); place('gamepad',-3.3,0.491,-4.55,2.4,0.8); place('proc_remote',-3.55,0.491,-4.05,0.9); place('proc_remote',-3.2,0.491,-3.95,-0.3);
  place('proc_mug',-3.75,0.491,-4.3); place('proc_mug',-3.15,0.491,-4.7,1.2); place('proc_mug',FT.x+0.25,FT.h,FT.z+0.22,2.0);
  place('side_table_01',5.14,0,-1.0,-R); col(5.14,-1.0,0.5,0.6,0); place('potted_plant_04',5.14,0.551,-0.85); place('standing_picture_frame_01',5.12,0.551,-1.18,-R+0.2,1,{mats:frameFix('abstract')});
  place('potted_plant_01',4.95,0,-5.95,0.6); col(4.95,-5.95,0.55,0.55,0); place('potted_plant_02',1.25,0,-6.02,1.1); col(1.25,-6.02,0.6,0.6,0);
  place('wicker_basket_02',5.2,0,-2.85,-R); place('wicker_basket_02',-2.18,0,-6.12,0.3,1.0); col(-2.18,-6.12,0.4,0.4,0); /* basket at the slider's west jamb */
  /* wall art + clock (frames: pivot centre, face +z) */
  place('hanging_picture_frame_02',-3.55,1.62,-6.418,0,1,{mats:frameFix('sunset')});
  place('hanging_picture_frame_01',-5.418,1.68,-4.85,R,1,{mats:frameFix('leaf')});
  place('fancy_picture_frame_01',-5.418,1.62,-1.68,R,1,{mats:frameFix(null)});
  place('wall_clock',5.418,1.95,-2.45,-R);
  /* dining: cloth-covered table (scaled to 1.76 x 1.08, 0.75 tall) + 4 chairs, bowl of apples, vase */
  var DT={x:-0.9,z:0.95}; place('dining_table',DT.x,0,DT.z,0,[0.78,0.86,0.78]); col(DT.x,DT.z,1.76,1.08,0);
  [[-1.35,0.28,0,0],[-0.45,0.26,0,0.1],[-1.35,1.64,Math.PI,0],[-0.45,1.7,Math.PI,-0.35]].forEach(function(c){place('dining_chair_02',c[0],0,c[1],c[2]+c[3]); col(c[0],c[1],0.46,0.5,0);});
  place('wooden_bowl_01',DT.x+0.1,0.754,DT.z+0.05); [[0.03,0.02],[-0.05,0.0],[0.0,-0.05]].forEach(function(a,i){place('food_apple_01',DT.x+0.1+a[0],0.754+0.03+(i===2?0.05:0),DT.z+0.05+a[1],i*1.3);});
  place('q_Vase2',DT.x-0.55,0.754,DT.z-0.15,0,0.8,{mats:function(q){return MM.ceramic;}});
  pieces+=models;
  window.__INT46.rooms.living={built:true,pieces:pieces,statics:statics.length,models:models};
  console.log('TORLINA INT46: living room — '+pieces+' pieces ('+statics.length+' merged meshes, '+models+' model placements)');
};
/* ================= ROOM: KITCHEN (Level-1 blueprint: galley/U kitchen in the SW corner — counters along the south wall (sink under the
   window at x -3.9), the west wall (drawers, range, counter + microwave, fridge) and a peninsula return on the east side open to the
   dining table). Honey-oak shaker cabinets, tiled black granite tops, white subway backsplash, stainless appliances. Local frame of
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
  K.cab=pbr2('oak_veneer_01',0.9,{color:0xcfa470,roughness:0.55,normal:0.45,kinds:['diffuse','normal','rough']});
  K.cabEnd=pbr2('oak_veneer_01',0.9,{color:0xc29a68,roughness:0.6,normal:0.45,kinds:['diffuse','normal','rough']});
  K.top=pbr2('granite_tile',0.5,{color:0xcacac6,roughness:0.32,normal:0.5,ao:0.5,env:0.55});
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
  var UP0=1.45, UP1=2.15, UDEP=0.33;
  /* fb(axis, along, h, across, mat, a, y, c, ry): a box whose long side runs along the axis ('x': varies x at z=c; 'z': varies z at x=c) */
  function fb(axis,along,h,across,mat,a,y,c,ry){if(axis==='x')B.box(along,h,across,mat,a,y,c,ry||0); else B.box(across,h,along,mat,c,y,a,ry||0);}
  /* shaker front: axis = direction the front spans; face = coordinate of the carcass face; sign = outward normal (+1/-1 along the other axis);
     a0..a1 extent along the axis, y0..y1 vertical; handle: 'v' bar on the side `hinge` (-1 low end / +1 high end), 'h' horizontal bar (drawer) */
  function front(axis,face,sign,a0,a1,y0,y1,o){o=o||{}; var gap=0.003; a0+=gap; a1-=gap; y0+=gap; y1-=gap; var w=a1-a0, h=y1-y0, ca=(a0+a1)/2, cy=(y0+y1)/2;
    var cz=face+sign*FT/2; fb(axis,w,h,FT,K.cab,ca,cy,cz);
    var pz=face+sign*(FT+PR/2); var sw=Math.min(STL,w*0.3), rh=Math.min(STL,h*0.3);
    fb(axis,sw,h,PR,K.cab,a0+sw/2,cy,pz); fb(axis,sw,h,PR,K.cab,a1-sw/2,cy,pz); fb(axis,w-2*sw,rh,PR,K.cab,ca,y1-rh/2,pz); fb(axis,w-2*sw,rh,PR,K.cab,ca,y0+rh/2,pz);
    var hz=face+sign*(FT+PR+0.022); var hl=o.hlen||0.11;
    if(o.handle==='h'){fb(axis,hl,0.011,0.011,K.nickel,ca,cy,hz); fb(axis,0.008,0.008,0.03,K.nickel,ca-hl/2+0.012,cy,hz-sign*0.012); fb(axis,0.008,0.008,0.03,K.nickel,ca+hl/2-0.012,cy,hz-sign*0.012);}
    else if(o.handle!=='none'){var hinge=o.hinge||-1; var ha=(hinge<0)?(a1-0.05):(a0+0.05); var hy=o.hy!==undefined?o.hy:(y1-0.14); fb(axis,0.011,hl,0.011,K.nickel,ha,hy,hz); fb(axis,0.008,0.03,0.008,K.nickel,ha,hy-hl/2+0.012,hz-sign*0.012); fb(axis,0.008,0.03,0.008,K.nickel,ha,hy+hl/2-0.012,hz-sign*0.012);}}
  function doors(axis,face,sign,a0,a1,y0,y1,n,o){o=o||{}; var w=(a1-a0)/n; for(var i=0;i<n;i++){var s0=a0+i*w; var hinge=(n===1)?(o.hinge||-1):(i<n/2?-1:1); front(axis,face,sign,s0,s0+w,y0,y1,{handle:'v',hinge:hinge,hy:o.hy,hlen:o.hlen});}}
  function drawers(axis,face,sign,a0,a1,y0,y1,hs){var tot=0; hs.forEach(function(h){tot+=h;}); var y=y1; hs.forEach(function(h){var dh=(y1-y0)*h/tot; front(axis,face,sign,a0,a1,y-dh,y,{handle:'h',hlen:Math.min(0.16,(a1-a0)*0.4)}); y-=dh;});}
  /* base run: carcass box + toe kick; axis 'x': spans x at the south wall (front faces -z); 'z': spans z (front faces +x at the west wall, -x for the peninsula) */
  function baseRun(axis,a0,a1,back,sign,depth,top){var d=depth||DB, tp=top||HB; var c=back+sign*d/2; fb(axis,a1-a0,tp-KICK,d,K.cab,(a0+a1)/2,KICK+(tp-KICK)/2,c); fb(axis,a1-a0,KICK,d-KREC,K.kick,(a0+a1)/2,KICK/2,back+sign*(d-KREC)/2);}
  function topSlab(x0,x1,z0,z1){B.box(x1-x0,CT,z1-z0,K.top,(x0+x1)/2,HB+CT/2,(z0+z1)/2);}
  function upper(axis,a0,a1,back,sign,y0,y1,n,o){o=o||{}; var d=o.depth||UDEP; var c=back+sign*d/2; fb(axis,a1-a0,y1-y0,d,K.cab,(a0+a1)/2,(y0+y1)/2,c); var face=back+sign*d;
    if(n>0)doors(axis,face,sign,a0,a1,y0,y1,n,{hy:y0+0.14,hlen:0.11});
    fb(axis,a1-a0+0.02,0.045,0.03,K.cabEnd,(a0+a1)/2,y1+0.0225,face-sign*0.015); /* crown lip */
    if(o.light!==false){fb(axis,a1-a0-0.06,0.012,0.02,K.led,(a0+a1)/2,y0-0.006,face-sign*0.04);} }
  /* ================= 1. SOUTH RUN (x -5.425..-1.5 at the south wall): corner, tray door, sink base, dishwasher, drawer stack ================= */
  var SX0=WWX, SX1=-1.5, SF=SWZ-DB; /* front face z of the south run */
  baseRun('x',SX0,-4.35,SWZ,-1); baseRun('x',-3.45,SX1,SWZ,-1); baseRun('x',-4.35,-3.45,SWZ,-1,DB,0.69); /* lower carcass under the sink bowls */
  doors('x',SF,-1,SX0,-4.825,KICK,HB,1,{hinge:-1});         /* blind corner */
  doors('x',SF,-1,-4.825,-4.5,KICK,HB,1,{hinge:1});         /* tray cabinet */
  doors('x',SF,-1,-4.5,-3.3,KICK,HB,2);                     /* sink base */
  (function(){var x0=-3.3,x1=-2.7; /* dishwasher: stainless panel, control strip, bar handle */ B.box(x1-x0-0.006,HB-KICK-0.006,0.02,K.steel,(x0+x1)/2,KICK+(HB-KICK)/2,SF-0.01); B.box(x1-x0-0.006,0.05,0.004,K.black,(x0+x1)/2,HB-0.03,SF-0.022); B.box(0.34,0.012,0.012,K.nickel,(x0+x1)/2,HB-0.09,SF-0.045); B.box(0.008,0.008,0.03,K.nickel,(x0+x1)/2-0.16,HB-0.09,SF-0.034); B.box(0.008,0.008,0.03,K.nickel,(x0+x1)/2+0.16,HB-0.09,SF-0.034); B.box(0.004,0.006,0.01,K.led,(x0+x1)/2-0.22,HB-0.03,SF-0.025);})();
  drawers('x',SF,-1,-2.7,-2.1,KICK,HB,[0.17,0.2,0.2,0.2]);
  doors('x',SF,-1,-2.1,SX1,KICK,HB,1,{hinge:1});            /* corner of the peninsula */
  /* ================= 2. PENINSULA (x -2.1..-1.5, z 4.0..5.825): doors face west, end panels east + north ================= */
  var PX0=-2.1, PX1=-1.5, PZ0=4.0, PZ1=SF;
  baseRun('z',PZ0,PZ1,PX1,-1);
  doors('z',PX0,-1,PZ0,PZ0+0.9,KICK,HB,2); doors('z',PX0,-1,PZ0+0.9,PZ1,KICK,HB,2);
  B.box(0.016,HB-0.02,PZ1-PZ0+0.6,K.cabEnd,PX1+0.008,HB/2+0.01,(PZ0+SWZ)/2); B.box(PX1-PX0+0.03,HB-0.02,0.016,K.cabEnd,(PX0+PX1)/2,HB/2+0.01,PZ0-0.008);
  /* ================= 3. WEST RUN (z 2.75..5.825 at the west wall): drawers | range | doors (microwave over) | fridge ================= */
  var WF=WWX+DB; /* front face x of the west run */
  baseRun('z',5.2,SF,WWX,1); drawers('z',WF,1,5.2,SF,KICK,HB,[0.17,0.25,0.35]);
  baseRun('z',3.55,4.44,WWX,1); doors('z',WF,1,3.55,4.44,KICK,HB,2);
  /* ================= 4. COUNTER TOPS (tiled black granite) with the sink cut-out ================= */
  var SINK={x:-3.9,z:SWZ-0.32,w:0.84,d:0.48};
  topSlab(SX0,SINK.x-SINK.w/2,SF-0.025,SWZ); topSlab(SINK.x+SINK.w/2,SX1+0.025,SF-0.025,SWZ);
  topSlab(SINK.x-SINK.w/2,SINK.x+SINK.w/2,SINK.z+SINK.d/2,SWZ); topSlab(SINK.x-SINK.w/2,SINK.x+SINK.w/2,SF-0.025,SINK.z-SINK.d/2);
  topSlab(PX0-0.025,PX1+0.025,PZ0-0.025,SF-0.025);
  topSlab(WWX,WF+0.025,5.2,SF-0.025); topSlab(WWX,WF+0.025,3.55,4.44);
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
    B.box(0.78,0.012,0.48,K.mat,sx,0.011,SF-0.3,0.03); })();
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
  /* ================= 7. FRIDGE (z 2.75..3.55): white body, stainless doors, black bar handles, magnets, photos, kid's drawing, menu; cabinet over ================= */
  var FR={z0:2.75,z1:3.55,w:0.8,d:0.72,h:1.72};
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
    col(xc,zc,FR.d+0.08,FR.w,0);})();
  /* ================= 8. UPPER CABINETS: south wall (either side of the window), west wall (drawers side, hood over the range, over the microwave) ================= */
  upper('x',SX0,-4.85,SWZ,-1,UP0,UP1,1); upper('x',-2.95,SX1,SWZ,-1,UP0,UP1,3);
  upper('z',5.2,SWZ-UDEP,WWX,1,UP0,UP1,2); upper('z',3.55,4.44,WWX,1,UP0,UP1,2);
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
    /* peninsula: cutting board + bananas + lemons (models), wine bottles, mail + keys, bowl */ B.box(0.2,0.004,0.11,K.paper,-1.82,y+0.002,4.28,0.3); B.box(0.2,0.004,0.11,K.cereal2,-1.86,y+0.006,4.3,0.15); B.put(new THREE.TorusGeometry(0.016,0.003,6,14),K.nickel,-1.88,y+0.004,4.47,R,0,0); B.box(0.05,0.006,0.016,K.nickel,-1.86,y+0.004,4.49,0.5); B.put(new THREE.CylinderGeometry(0.018,0.02,0.07,10),K.glassClr,-1.62,y+0.035,5.55); B.put(new THREE.CylinderGeometry(0.018,0.02,0.07,10),K.glassClr,-1.57,y+0.035,5.6); B.put(new THREE.CylinderGeometry(0.019,0.019,0.012,10),K.steelDark,-1.62,y+0.076,5.55); B.put(new THREE.CylinderGeometry(0.019,0.019,0.012,10),K.black,-1.57,y+0.076,5.6);
    })();
  /* ================= 11. TRASH BIN (white step can north of the fridge), wall calendar + whiteboard on the west wall above it ================= */
  (function(){var bx=WWX+0.19, bz=2.4; B.put(new THREE.CylinderGeometry(0.16,0.15,0.62,24),K.plasticW,bx,0.31,bz); B.put(new THREE.CylinderGeometry(0.165,0.165,0.04,24),K.steelDark,bx,0.64,bz); B.put(new THREE.CylinderGeometry(0.12,0.12,0.02,20),K.steelDark,bx,0.67,bz); B.box(0.08,0.02,0.1,K.steelDark,bx+0.14,0.025,bz); col(bx,bz,0.34,0.34,0);
    B.put(L.planeG(0.25,0.35),K.cal,WWX+0.006,1.55,2.3,0,R,0); B.put(new THREE.CylinderGeometry(0.004,0.004,0.012,8),K.nickel,WWX+0.008,1.74,2.3,0,0,R);
    B.box(0.012,0.32,0.42,K.steel,WWX+0.008,1.5,1.75); B.put(L.planeG(0.4,0.3),K.board,WWX+0.015,1.5,1.75,0,R,0); B.box(0.02,0.02,0.3,K.steel,WWX+0.012,1.33,1.75); B.box(0.012,0.012,0.08,K.magnet[1],WWX+0.02,1.345,1.7); })();
  /* ================= 12. PENDANTS over the peninsula + under-cabinet strips: lights registered on the '46' plan ================= */
  function plight(color,i,dist,x,y,z){var P=new THREE.PointLight(color,i,dist,2); P.position.set(x,y,z); P.castShadow=false; P.name='int46:kitchen:light'; g.add(P); INT_LIGHTS.push({light:P,plan:'46'}); P.visible=(ctx.inside()==='46'); L.lights.push(P); pieces++; return P;}
  [4.55,5.3].forEach(function(z){var x=-1.8, cy=L.H.CEIL1; B.put(new THREE.CylinderGeometry(0.06,0.06,0.02,16),K.black,x,cy-0.01,z); B.put(new THREE.CylinderGeometry(0.004,0.004,0.52,6),K.black,x,cy-0.27,z); B.put(new THREE.CylinderGeometry(0.07,0.15,0.17,24,1,true),K.shade,x,cy-0.61,z); B.put(new THREE.CylinderGeometry(0.068,0.148,0.168,24,1,true),K.shadeIn,x,cy-0.61,z); B.put(new THREE.SphereGeometry(0.025,10,8),K.bulb,x,cy-0.6,z); plight(0xffd9a6,0.5,3.4,x,cy-0.7,z);});
  plight(0xffe2bd,0.2,2.4,-2.2,1.38,SWZ-0.22); plight(0xffe2bd,0.2,2.4,WWX+0.22,1.38,5.5); /* under-cabinet strips: a glow on the backsplash, not a white burn */
  var statics=B.flush(g,'kitchen'); pieces+=B.count;
  /* ================= 13. COLLIDERS (floor 0): the three runs + the fridge footprint (range/fridge/bin added above) ================= */
  col((SX0+SX1)/2,SWZ-DB/2,SX1-SX0,DB,0); col((PX0+PX1)/2,(PZ0+PZ1)/2,PX1-PX0,PZ1-PZ0,0); col(WWX+DB/2,(3.55+SF)/2,DB,SF-3.55,0);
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
  place('wooden_cutting_board',-1.8,Y,5.25,R+0.1); place('bananas',-1.78,Y+0.08,5.28,0.3,0.9); place('lemon',-1.9,Y+0.085,5.1,0.4); place('lemon',-1.72,Y+0.085,5.42,1.6);
  place('wine_bottles_01',-1.62,Y,4.85,R,0.95); place('jug_01',-1.95,Y,5.68,-0.5); place('multi_cleaner_bottle',-2.62,Y,SWZ-0.1,0.3);
  place('wooden_bowl_02',-1.85,Y,4.72,0,1.4); place('food_apple_01',-1.85,Y+0.03,4.72); place('proc_mug',-1.9,Y,4.08,2.2); place('proc_mug',WWX+0.28,Y,5.75,-0.6);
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
  E.carpetDark=M.carpet.clone(); E.carpetDark.color=new THREE.Color(0xd9ccb2); E.carpetDark.name='ent_nosing';
  E.ceramic=flat(0x3f6673,0.3); E.paper=flat(0xf1ede3,0.9); E.mail=flat(0xe4ddc9,0.9); E.shade=flat(0xf3e6cf,0.9,0,{emissive:new THREE.Color(0xffd3a0),emissiveIntensity:0.4,side:THREE.DoubleSide,toneMapped:true}); E.bulb=flat(0xfff2dc,0.5,0,{emissive:new THREE.Color(0xffe2b8),emissiveIntensity:0.6,toneMapped:true});
  E.vbulb=flat(0xfff6e6,0.4,0,{emissive:new THREE.Color(0xfff0d2),emissiveIntensity:0.55,toneMapped:true}); E.key=flat(0xc9c2a6,0.35,0.8); E.flip=flat(0x2b6cb0,0.7); E.flip2=flat(0xe0e0e0,0.7); E.shampoo=flat(0x3f9a5a,0.4); E.shampoo2=flat(0xf4f4f0,0.4); E.soap=flat(0xd9e6f0,0.3,0,{transparent:true,opacity:0.85}); E.brush=flat(0xe44d6a,0.5); E.brush2=flat(0x4a8fd6,0.5);
  E.frameGlass=flat(0xffffff,0.05,0,{transparent:true,opacity:0.05,depthWrite:false}); E.umbrella=flat(0x14181f,0.75);
  var B=L.makeBatcher(); var CEIL1=L.H.CEIL1, L2=L.H.L2;
  /* ================= 1. FRONT DOOR extras: brass kick plate + security-chain track on the slab (door group, local frame x 0..sw from the hinge, inside = +z),
     chain + keeper on the latch-side casing, thermostat east of the door, umbrella in the corner ================= */
  (function(){var D=null; for(var i=0;i<L.doors.length;i++)if(L.doors[i].userData&&L.doors[i].userData.label==='front')D=L.doors[i]; if(!D)return;
    var sw=D.userData.w, st=0.04; var DB=L.makeBatcher(); DB.box(sw-0.12,0.2,0.004,E.brass,sw/2,0.14,st/2+0.004); DB.box(0.1,0.02,0.016,E.steel,sw-0.13,1.5,st/2+0.01); DB.box(0.012,0.012,0.02,E.steel,sw-0.17,1.5,st/2+0.014); DB.flush(D,'frontdoor'); pieces+=3;})();
  B.box(0.03,0.075,0.014,E.steel,1.258,1.5,6.40); B.put(new THREE.CylinderGeometry(0.0035,0.0035,0.24,6),E.steel,1.37,1.485,6.435,0.25,0.3,R); /* keeper + slack chain to the door track */
  B.box(0.1,0.1,0.028,E.white,2.58,1.52,6.411); B.put(L.planeG(0.06,0.04),E.lcd,2.58,1.53,6.396,0,Math.PI,0); B.box(0.012,0.008,0.006,E.dark,2.58,1.49,6.394); /* thermostat */
  (function(){var ux=2.62; B.put(new THREE.CylinderGeometry(0.028,0.012,0.86,10),E.umbrella,ux,0.46,6.31,0.16,0,0.04); B.put(new THREE.CylinderGeometry(0.014,0.014,0.1,8),E.walnut,ux-0.005,0.94,6.385,0.16,0,0.04); B.put(new THREE.TorusGeometry(0.035,0.011,8,14,Math.PI),E.walnut,ux-0.01,1.0,6.36,0,R,0); B.put(new THREE.CylinderGeometry(0.008,0.008,0.05,6),E.steel,ux+0.003,0.02,6.24);})();
  /* ================= 2. CONSOLE TABLE on the south wall west of the door: oak top, apron, tapered legs, lower shelf; key bowl + keys, mail, lamp, photo, plant; mirror above ================= */
  var CT={x:-0.9,z:6.255,h:0.80};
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
  place('proc_sneaker_pair',1.12,0.0,5.72,0.7,1,{mats:recolor({white:0x2b2b2b,darkgrey:0xd0d0d0})});
  place('proc_sneaker_pair',3.4,0.02,6.24,0.3,0.95,{mats:recolor({white:0x3b5fa8})}); place('proc_sneaker_pair',3.7,0.02,6.2,-0.35,0.95,{mats:recolor({white:0xe8e2d2,darkgrey:0x8a5a3a})});
  place('wicker_basket_02',CT.x-0.12,0.23,CT.z,0.2); place('standing_picture_frame_01',CT.x-0.08,CT.h,CT.z+0.06,Math.PI+0.25,1,{mats:photoFix(1)}); place('potted_plant_04',CT.x+0.42,CT.h,CT.z+0.04);
  /* hall gallery (west face of the stair wall) + stairwell gallery (east face, rising with the stairs) */
  place('hanging_picture_frame_02',2.79-0.0185,1.55,1.7,-R,1,{mats:photoFix(0)}); place('fancy_picture_frame_01',2.79-0.012,1.55,2.75,-R,1,{mats:photoFix(1)}); place('hanging_picture_frame_01',2.79-0.01,1.58,3.85,-R,1,{mats:photoFix(2)});
  [[4.55,'fancy_picture_frame_01',3,0.012],[3.65,'hanging_picture_frame_02',0,0.0185],[2.75,'fancy_picture_frame_01',2,0.012],[1.85,'hanging_picture_frame_02',3,0.0185]].forEach(function(p){place(p[1],2.91+p[3],stairH(p[0])+1.6,p[0],R,1,{mats:photoFix(p[2])});});
  /* OWNER (12-08 16:35 UTC): "remove the hallway plant" — the landing plant at the east end of the L2 hall was removed too; no plants in the upstairs hallway. */
  /* bathroom fixtures: vanity opposite the door (back to the east wall), toilet under the window end, plunger, duck on the tub rim, basket on the shelf */
  place('proc_vanity_sink',5.15,0,4.95,-R); place('hanging_picture_frame_02',BX0+0.018,1.85,5.98,R,0.6,{mats:photoFix(0)}); place('plunger',5.3,0,6.3); place('rubber_duck_toy',4.5,0.575,3.73,0.6,0.8); place('wicker_basket_02',BX1-0.12,1.51,5.96,R,0.7);
  pieces+=models;
  window.__INT46.rooms.entry={built:true,pieces:pieces,statics:statics.length,models:models};
  console.log('TORLINA INT46: entry + stairs + L1 bathroom — '+pieces+' pieces ('+statics.length+' merged meshes, '+models+' model placements)');
};
/* ================= ROOM: JOSIAH'S ROOM + LEVEL-2 HALLWAY (Level-2 blueprint: hallway across the middle with the four doors; Josiah's
   room top-left = NW corner of the upper floor: bunk bed in the NW corner, WHITE desk + PC on the west wall under the window, WOOD
   dresser in the NE corner (WIC_POS — the clothing point, interaction radius 2.2 m), small table by the door, TV on the east wall shared
   with Zeph's room, posters, sneaker boxes). Local frame of SHELL46.g: room x -5.425..-1.66, z -6.425..-1.26, floor y 2.44 (L2),
   ceiling 4.90; hall z -1.26..0.84, x -5.425..2.79. ================= */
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
  J.white=pbr2('fabric_leather_02',0.45,{color:0xf1f0ec,roughness:0.5,normal:0.5,ao:0.4,kinds:['normal','rough','ao']});   /* WHITE chair leather (no brown diffuse: OWNER RULE white chair) */
  J.chairGrey=pbr2('fabric_leather_02',0.45,{color:0xe6e5e1,roughness:0.55,normal:0.5,ao:0.4,kinds:['normal','rough','ao']});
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
  /* ================= 1. BUNK BED (NW corner, head to the north wall; pine frame, two mattresses, bedding, guard rails, ladder on the east side) ================= */
  var BED={x0:-5.39,x1:-4.43,z0:-6.38,z1:-4.40};
  (function(){var x0=BED.x0,x1=BED.x1,z0=BED.z0,z1=BED.z1, cx=(x0+x1)/2, cz=(z0+z1)/2, W=x1-x0, D=z1-z0, P=0.07;
    [[x0+P/2,z0+P/2],[x1-P/2,z0+P/2],[x0+P/2,z1-P/2],[x1-P/2,z1-P/2]].forEach(function(p){bx(P,1.95,P,J.pine,p[0],0.975,p[1]); bx(P+0.02,0.03,P+0.02,J.pine,p[0],1.965,p[1]);}); /* posts + caps */
    [0.38,1.38].forEach(function(ry){ /* side rails (east/west) + platform + end rails */
      bx(0.035,0.12,D-2*P,J.pine,x0+P+0.0175,ry,cz); bx(0.035,0.12,D-2*P,J.pine,x1-P-0.0175,ry,cz); bx(W-2*P,0.12,0.035,J.pine,cx,ry,z0+P+0.0175); bx(W-2*P,0.12,0.035,J.pine,cx,ry,z1-P-0.0175);
      bx(W-2*P-0.07,0.025,D-2*P-0.07,J.pine,cx,ry+0.0325,cz); /* slatted platform (solid) */ });
    /* head + foot end frames: 3 vertical slats and a top rail (both levels) */
    [z0+P/2,z1-P/2].forEach(function(zz){[0.5,1.5].forEach(function(lvl){bx(W-2*P,0.05,0.035,J.pine,cx,lvl+0.38,zz); [-0.25,0,0.25].forEach(function(dx){bx(0.05,0.44,0.03,J.pine,cx+dx,lvl+0.1,zz);});});});
    /* top-bunk guard rail on the open east side (leaves the ladder bay at the foot) */
    (function(){var za=z0+P, zb=z1-0.62; bx(0.045,0.045,zb-za,J.pine,x1-P/2,1.88,(za+zb)/2); bx(0.035,0.035,zb-za,J.pine,x1-P/2,1.62,(za+zb)/2); for(var k=0;k<5;k++){var zz=za+0.12+k*(zb-za-0.24)/4; bx(0.03,0.42,0.03,J.pine,x1-P/2,1.67,zz);} })();
    /* ladder: two stiles leaning out 0.24 m, 6 rungs */
    (function(){var top=1.78, bot=0.04, lean=0.24, len=Math.hypot(top-bot,lean), ang=Math.atan2(lean,top-bot); var zs=[z1-0.5,z1-0.18];
      zs.forEach(function(zz){bx(0.045,len,0.045,J.pine,x1+lean/2,(top+bot)/2,zz,0,0,ang);});
      for(var r=0;r<6;r++){var y=0.26+r*0.29; var x=x1+lean*(top-y)/(top-bot); cyl(0.016,0.016,zs[1]-zs[0]-0.045,10,J.pine,x,y,(zs[0]+zs[1])/2,R,0,0);} })();
    /* lower bunk: mattress, blue fitted sheet, navy duvet (turned back at the head), pillow */
    bx(W-2*P-0.05,0.17,D-2*P-0.05,J.mattress,cx,0.53,cz); bx(W-2*P-0.03,0.12,D-2*P-0.03,J.sheetB,cx,0.56,cz); /* mattress + fitted sheet (larger box, no coplanar faces) */
    bx(W-2*P-0.02,0.07,1.2,J.duvetN,cx-0.01,0.655,cz+0.28,0,0,0.03); bx(W-2*P-0.02,0.06,0.22,J.duvetN,cx-0.01,0.68,cz-0.33+0.11); /* body + folded top edge */
    bx(0.05,0.2,0.4,J.duvetN,x1-P+0.03,0.42,cz+0.6); /* corner spilling over the side rail */
    sph(0.24,J.pillow,cx,0.66,z0+P+0.32,1.0,0.42,0.62); sph(0.2,J.pillow,cx+0.1,0.64,z0+P+0.25,1.0,0.36,0.58);
    /* upper bunk: mattress, grey sheet, red duvet, pillow */
    bx(W-2*P-0.05,0.17,D-2*P-0.05,J.mattress,cx,1.53,cz); bx(W-2*P-0.03,0.12,D-2*P-0.03,J.sheetG,cx,1.56,cz);
    bx(W-2*P-0.02,0.07,1.2,J.duvetR,cx,1.655,cz+0.28,0,0,-0.02); bx(W-2*P-0.02,0.05,0.2,J.duvetR,cx,1.675,cz-0.32); sph(0.24,J.mattress,cx,1.66,z0+P+0.3,1.0,0.4,0.6); /* pillow without a case */
    bx(0.78,0.05,0.3,J.sheetG,cx,1.715,z1-0.4,0.03); bx(0.1,0.03,0.05,J.tee2,x1+0.05,0.015,z1+0.1,0.5); /* thin grey blanket folded at the foot; a stray sock by the ladder */    /* under-bed storage bin (clear, pulled half out) */ bx(0.6,0.2,0.4,J.bin,cx,0.13,z1-0.1); bx(0.62,0.02,0.42,J.binLid,cx,0.24,z1-0.1); bx(0.56,0.16,0.36,J.tee3,cx,0.1,z1-0.1); pl(0.12,0.15,J.winter,cx,0.13,z1+0.1+0.002,0,0,0); /* 'WINTER CLOTHES' paper label taped on the bin front */
    col(cx,cz,W+0.06,D+0.06,1); col(x1+0.13,z1-0.34,0.34,0.42,1); /* bed + the ladder foot that leans 0.24 m out past the east rail */})();
  /* ================= 2. WHITE DESK on the west wall under the window: laminate top, drawer pedestal (south), leg panel (north), modesty panel ================= */
  var DK={x0:-5.425,x1:-4.825,z0:-3.55,z1:-2.15,h:0.74};
  (function(){var x0=DK.x0,x1=DK.x1,z0=DK.z0,z1=DK.z1,h=DK.h, cx=(x0+x1)/2, cz=(z0+z1)/2;
    bx(x1-x0,0.03,z1-z0,J.lam,cx,h-0.015,cz); bx(x1-x0-0.04,0.02,0.025,J.lam,cx,h-0.035,z0+0.0125); /* top + front lip */
    bx(x1-x0-0.04,h-0.03,0.4,J.lam,cx,(h-0.03)/2,z1-0.22); /* pedestal body */
    [0.11,0.33,0.55].forEach(function(y){bx(0.012,0.19,0.36,J.lam,x1-0.014,y+0.095,z1-0.22); bx(0.006,0.012,0.11,J.nickel,x1+0.016,y+0.095,z1-0.22); bx(0.03,0.01,0.01,J.nickel,x1+0.005,y+0.095,z1-0.22-0.045); bx(0.03,0.01,0.01,J.nickel,x1+0.005,y+0.095,z1-0.22+0.045);}); /* 3 drawer fronts + bar pulls (east face) */
    bx(x1-x0-0.04,h-0.03,0.025,J.lam,cx,(h-0.03)/2,z0+0.0125); /* north leg panel */ bx(0.018,0.42,z1-z0-0.46,J.lam,x0+0.02,h-0.03-0.21,cz-0.2); /* modesty panel at the back */
    cyl(0.03,0.03,0.006,16,J.black,x0+0.08,h+0.003,z0+0.08); /* cable grommet */
    /* 2026 redress: the gaming PC, monitor, RGB keyboard/pad/mouse and headset stand are gone. Used school laptop (lid open ~100 deg, lit homework + music tabs), thin black mouse pad + cheap mouse */
    bx(0.18,0.003,0.22,J.black,x1-0.12,h+0.0015,cz+0.3); sph(0.03,J.dark,x1-0.1,h+0.022,cz+0.3,1.1,0.7,1.9,0,0.3,0);
    (function(){var lx=x0+0.3, lz=cz-0.05, t=0.17; bx(0.21,0.016,0.30,J.lapBody,lx,h+0.008,lz); bx(0.17,0.004,0.10,J.dark,lx+0.03,h+0.018,lz); bx(0.05,0.003,0.03,J.grey,lx+0.085,h+0.0175,lz); bx(0.03,0.002,0.012,J.plastic,lx+0.08,h+0.017,lz+0.12); /* base, keyboard well, trackpad, district asset tag */
      var hx=lx-0.105, hy=h+0.016, lcx=hx-0.1*Math.sin(t), lcy=hy+0.1*Math.cos(t); bx(0.008,0.2,0.30,J.lapBody,lcx,lcy,lz,0,0,t); var nx=Math.cos(t), ny=Math.sin(t);
      var sg=L.planeG(0.26,0.16); sg.rotateY(R); sg.rotateZ(t); pt(sg,J.chromeS,lcx+0.0045*nx,lcy+0.0045*ny,lz); var sk=L.planeG(0.035,0.035); sk.rotateY(R); sk.rotateZ(t); pt(sk,J.stk.crab,lcx+0.0052*nx+0.07*ny,lcy+0.0052*ny-0.07*nx,lz+0.125); /* crab sticker on the lower bezel corner */})();
    /* small wireless speaker in the back corner (blue LED dot), juice bottle, chip bag, honey-bun wrapper */ cyl(0.035,0.035,0.08,16,J.speaker,x0+0.08,h+0.04,z1-0.3); bx(0.006,0.003,0.003,J.rgb2,x0+0.08,h+0.06,z1-0.265);
    cyl(0.035,0.033,0.2,16,J.juice,x0+0.12,h+0.1,cz+0.42); cyl(0.02,0.02,0.02,12,J.plastic,x0+0.12,h+0.21,cz+0.42); bx(0.12,0.04,0.09,J.chip,x1-0.2,h+0.02,z1-0.14,0.4); bx(0.1,0.006,0.07,J.plastic,x0+0.2,h+0.003,cz+0.2,0.5);
    /* cheap black clip lamp on the north edge of the desk (clamp, gooseneck, shade with a warm bulb) */ var lx=x0+0.22, lz=z0+0.06; bx(0.05,0.045,0.035,J.black,lx,h+0.02,lz); cyl(0.006,0.006,0.22,8,J.black,lx+0.02,h+0.15,lz+0.03,0.2,0,-0.15); cyl(0.006,0.006,0.16,8,J.black,lx+0.07,h+0.3,lz+0.1,0.6,0,-0.5);
    cyl(0.035,0.07,0.1,16,J.black,lx+0.12,h+0.34,lz+0.16,0.9,0,-0.5); sph(0.022,J.ledW,lx+0.14,h+0.31,lz+0.19);
    /* power strip on the floor under the desk with 3 plugs + the charging-cable mess (laptop, LED strip, phone) */ var sx=x0+0.3, sz=z0+0.3; bx(0.28,0.035,0.06,J.plastic,sx,0.018,sz,0.1); [-0.08,0,0.08].forEach(function(o){bx(0.03,0.03,0.02,J.black,sx+o,0.045,sz+0.03,0.1);});
    bx(0.004,0.004,0.5,J.black,sx-0.1,0.01,sz+0.3,0.3); bx(0.004,0.004,0.7,J.black,sx+0.05,0.012,sz+0.4,-0.2); bx(0.004,0.4,0.004,J.black,x0+0.02,0.25,sz+0.1); bx(0.004,0.004,0.3,J.plastic,sx-0.02,0.014,sz-0.12,0.9); bx(0.004,0.3,0.004,J.plastic,x0+0.19,h-0.15,cz-0.2,0,0,0.2);
    /* small black trash can by the pedestal (south end) with two wrappers in it */ cyl(0.1,0.085,0.24,16,J.dark,x0+0.14,0.12,z1+0.14); bx(0.09,0.02,0.06,J.orange,x0+0.14,0.21,z1+0.13,0.4); bx(0.07,0.015,0.05,J.plastic,x0+0.12,0.225,z1+0.16,-0.6);
    col(x0+0.14,z1+0.14,0.22,0.22,1);
    col((x0+x1)/2,cz,x1-x0,z1-z0,1);})();
  /* ================= 3. WHITE gaming chair (leather, grey bolsters, 5-star base, casters), hoodie over the back ================= */
  (function(){var cx=-4.36, cz=-2.85, yaw=R+0.38; function T(ox,oz){return [cx+ox*Math.cos(yaw)+oz*Math.sin(yaw),cz-ox*Math.sin(yaw)+oz*Math.cos(yaw)];}
    function cb(w,h,d,mat,ox,y,oz,rx){var p=T(ox,oz); var geo=L.boxG(w,h,d); if(rx)geo.rotateX(rx); pt(geo,mat,p[0],y,p[1],0,yaw,0);}
    cb(0.5,0.1,0.5,J.white,0,0.48,0); cb(0.08,0.07,0.44,J.chairGrey,-0.22,0.55,0.0); cb(0.08,0.07,0.44,J.chairGrey,0.22,0.55,0.0); cb(0.3,0.03,0.08,J.chairGrey,0,0.5,0.24); /* seat + side bolsters + front edge */
    cb(0.46,0.62,0.09,J.white,0,0.86,0.21,0.12); cb(0.08,0.52,0.11,J.chairGrey,-0.235,0.84,0.21,0.12); cb(0.08,0.52,0.11,J.chairGrey,0.235,0.84,0.21,0.12); cb(0.22,0.1,0.06,J.chairGrey,0,1.12,0.17,0.12); cb(0.3,0.08,0.05,J.chairGrey,0,0.74,0.15,0.12); /* back + wings + headrest + lumbar */
    [-1,1].forEach(function(s){cb(0.06,0.03,0.26,J.black,s*0.3,0.7,-0.02); cb(0.03,0.16,0.03,J.black,s*0.3,0.6,0.02);}); /* armrests */
    var p0=T(0,0); cyl(0.035,0.035,0.32,14,J.chrome,p0[0],0.27,p0[1]); cyl(0.05,0.05,0.04,14,J.black,p0[0],0.42,p0[1]);
    for(var k=0;k<5;k++){var a=k*Math.PI*2/5+0.3; var ex=Math.cos(a)*0.17, ez=Math.sin(a)*0.17; bx(0.3,0.03,0.04,J.black,p0[0]+ex,0.06,p0[1]+ez,-a); sph(0.028,J.dark,p0[0]+ex*1.75,0.03,p0[1]+ez*1.75);}
    /* (owner fact: the chair is WHITE — no hoodie over the backrest; the black tech fleece is the crumpled pile on the floor) */
    col(cx,cz,0.6,0.6,1);})();
  /* ================= 4. WOOD DRESSER in the NE corner against the north wall (WIC_POS = the clothing point): oak carcass, 2+2+1 drawers, nickel knobs, top drawer ajar with clothes; clutter on top ================= */
  var DR={cx:-2.2,cz:-6.185,w:1.0,h:0.80,d:0.48}; /* cx = WIC_POS.x (world 397.8); top overhang ends 2 cm short of the east wall face (-1.66) */
  (function(){var cx=DR.cx,cz=DR.cz,w=DR.w,h=DR.h,d=DR.d; var zf=cz+d/2; /* south face (toward the room) */
    bx(w,h-0.06,d-0.02,J.oak,cx,(h-0.06)/2+0.03,cz); bx(w+0.04,0.03,d+0.03,J.oak,cx,h-0.015,cz-0.005); bx(w-0.08,0.04,d-0.08,J.oakD,cx,0.02,cz); /* carcass, top, plinth */
    bx(0.03,h-0.06,d-0.02,J.oakD,cx-w/2+0.015,(h-0.06)/2+0.03,cz); bx(0.03,h-0.06,d-0.02,J.oakD,cx+w/2-0.015,(h-0.06)/2+0.03,cz); /* darker end stiles */
    function drawer(x,y,dw,dh,out){out=out||0; bx(dw,dh,0.018,J.oak,x,y,zf+0.009+out); bx(dw-0.03,dh-0.03,0.004,J.oakD,x,y,zf+0.02+out); if(out>0){bx(dw-0.03,0.06,out,J.oakD,x,y-0.055,zf+out/2); bx(0.012,dh-0.03,out,J.oakD,x-dw/2+0.02,y,zf+out/2); bx(0.012,dh-0.03,out,J.oakD,x+dw/2-0.02,y,zf+out/2);}
      var kn=[]; if(dw>0.6)kn=[x-0.18,x+0.18]; else kn=[x]; kn.forEach(function(kx){cyl(0.006,0.006,0.02,8,J.nickel,kx,y,zf+0.03+out,R,0,0); sph(0.014,J.nickel,kx,y,zf+0.042+out);});}
    drawer(cx-0.235,0.655,0.45,0.17); drawer(cx+0.235,0.655,0.45,0.17,0.07); drawer(cx,0.43,0.92,0.24); drawer(cx,0.165,0.92,0.24);
    /* rolled socks + a tee in the open drawer */ [[-0.12,0.3],[-0.04,0.45],[0.06,0.3]].forEach(function(s,i){sph(0.03,[J.tee2,J.tee1,J.sheetB][i],cx+0.235+s[0],0.665,zf+0.035,1,0.8,1);}); bx(0.16,0.03,0.05,J.tee3,cx+0.37,0.665,zf+0.035);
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
  /* ================= 5. TV on the east wall (shared with Zeph's room): wall-mounted 43-inch flat panel with a lit racing game, white 2-bay media unit under it with the PS5, controller + game cases ================= */
  var TV={x:-1.66,z:-4.3,cy:1.36,w:0.96,h:0.56};
  (function(){var x=TV.x, z=TV.z, cy=TV.cy, w=TV.w, h=TV.h; bx(0.03,0.3,0.3,J.dark,x-0.015,cy,z); bx(0.025,h,w,J.black,x-0.045,cy,z); bx(0.004,h-0.03,w-0.03,J.dark,x-0.06,cy,z); pl(w-0.04,h-0.04,J.tv,x-0.066,cy,z,0,-R,0); bx(0.006,0.012,0.06,J.grey,x-0.06,cy-h/2+0.012,z);
    /* media unit: white laminate cube unit with two bays + a top */ var ux=x-0.19, uz=z, uw=0.38, uh=0.5, ud=0.84; bx(uw,0.02,ud,J.lam,ux,uh-0.01,uz); bx(uw,0.02,ud,J.lam,ux,0.03,uz); bx(uw,uh,0.02,J.lam,ux,uh/2,uz-ud/2+0.01); bx(uw,uh,0.02,J.lam,ux,uh/2,uz+ud/2-0.01); bx(uw-0.02,uh-0.04,0.02,J.lam,ux,uh/2,uz); bx(0.02,uh,ud,J.lam,ux+uw/2-0.01,uh/2,uz); bx(uw-0.1,0.02,ud-0.04,J.dark,ux+0.05,0.05,uz); /* top, bottom, ends, divider, back, bay floors */
    /* 2026: white/blue console-style game cases in the bay, 3 more stacked on the floor by the unit + one face-up open; wired headset lying on the unit top, cord to the console; HDMI cable dangling from the panel */
    for(var i=0;i<6;i++)bx(0.14,0.17,0.015,[J.plastic,J.psBlue,J.plastic,J.plastic,J.psBlue,J.plastic][i],ux-0.06,0.115,uz+0.3-i*0.022); for(var k=0;k<3;k++)bx(0.14,0.016,0.17,[J.plastic,J.psBlue,J.plastic][k],ux-0.33,0.008+k*0.016,uz-0.3,0.1*k); bx(0.14,0.012,0.17,J.psBlue,ux-0.36,0.006,uz+0.05,-0.4); bx(0.12,0.003,0.15,J.plastic,ux-0.36,0.0135,uz+0.05,-0.4);
    pt(new THREE.TorusGeometry(0.08,0.011,8,20),J.dark,ux,uh+0.012,uz+0.3,R,0,0); [-1,1].forEach(function(s){cyl(0.04,0.04,0.03,16,J.black,ux,uh+0.015,uz+0.3+s*0.085);}); bx(0.004,0.004,0.3,J.black,ux-0.1,uh+0.002,uz+0.12,0.25);
    bx(0.006,0.56,0.006,J.black,x-0.05,uh+0.28,z-0.12); /* HDMI cable from the panel down to the unit */
    col(ux,uz,uw,ud,1);})();
  /* ================= 6. POSTERS, pennant, name sign, shelf by the door, small table, sneaker boxes, hamper, backpack, basketball, rug ================= */
  (function(){var ef=-1.66, sf=-1.26, nf=-6.425, wf=-5.425; /* wall faces */
    /* 2026 WALLS (printed at school / dollar store / tape, nothing framed): east wall = purple-and-black football jersey pinned at z -2.35 + dirt-bike 'WHEELS UP' print at z -3.15;
       north wall = hoops print + 2026 wall calendar; west wall = taped skyline sheet south of the window; south wall = '410' / 'BMORE' / 'CHARM CITY' sheets above the shelf, hooks + hoodie + bucket hat east of the door, leaning mirror, mini hoop over the door */
    function tape(axis,c,a,y,sign){bx(axis==='x'?0.035:0.003,0.03,axis==='x'?0.003:0.035,J.plastic,axis==='x'?a:c+sign*0.006,y,axis==='x'?c+sign*0.006:a);}
    pl(0.62,0.72,J.jersey,ef-0.006,1.65,-2.35,0,-R,0); bx(0.014,0.014,0.014,J.plastic,ef-0.008,1.99,-2.58); bx(0.014,0.014,0.014,J.plastic,ef-0.008,1.99,-2.12); /* jersey (transparent canvas) + 2 white thumbtacks at the shoulders */
    pl(0.6,0.9,J.dirt,ef-0.004,1.6,-3.15,0,-R,0); [[-3.43,2.03],[-2.87,2.03],[-3.43,1.17],[-2.87,1.17]].forEach(function(t){tape('z',ef,t[0],t[1],-1);});
    pl(0.42,0.6,J.hoops2,-3.0,1.68,nf+0.004,0,0,0); [[-3.19,1.96],[-2.81,1.96],[-3.19,1.40],[-2.81,1.40]].forEach(function(t){tape('x',nf,t[0],t[1],1);});
    pl(0.28,0.42,J.cal2,-2.5,1.5,nf+0.004,0,0,0); bx(0.01,0.01,0.012,J.nickel,-2.5,1.72,nf+0.006); /* 2026 calendar on a nail */
    pl(0.4,0.27,J.skyline,wf+0.004,1.6,-1.85,0,R,0); [[-2.03,1.72],[-1.67,1.72],[-2.03,1.48],[-1.67,1.48]].forEach(function(t){tape('z',wf,t[0],t[1],1);});
    [[-4.85,J.s410],[-4.6,J.sBmore],[-4.35,J.sCharm]].forEach(function(s){pl(0.216,0.279,s[1],s[0],1.85,sf-0.004,0,Math.PI,0); [[-0.1,0.13],[0.1,0.13],[-0.1,-0.13],[0.1,-0.13]].forEach(function(t){tape('x',sf,s[0]+t[0],1.85+t[1],-1);});});
    /* hooks east of the door: purple fleece hoodie + a black bucket hat above the mirror */ bx(0.02,0.06,0.03,J.nickel,-2.15,1.78,sf-0.015); L.garment(pt,J.purpleF,-2.15,1.76,sf-0.005,Math.PI,{kind:'hoodie',len:0.6,w:0.36,mat2:J.black});
    bx(0.02,0.06,0.03,J.nickel,-2.75,1.88,sf-0.015); cyl(0.12,0.1,0.07,20,J.hamper,-2.75,1.8,sf-0.055,R,0,0); pt(new THREE.TorusGeometry(0.135,0.012,6,24),J.hamper,-2.75,1.8,sf-0.085,0,0,0); /* bucket hat: crown + brim */
    /* cheap door mirror (black plastic frame) leaning on the south wall, stickers near the top corner */ bx(0.37,1.22,0.006,J.black,-2.6,0.615,sf-0.045,0,0.06,0); bx(0.35,1.2,0.012,J.mirror,-2.6,0.615,sf-0.054,0,0.06,0);
    (function(){[[J.stk.crab,-2.72,1.12],[J.stk.tin,-2.66,1.05],[J.stk.bird,-2.73,1.0]].forEach(function(s){var g2=L.planeG(0.06,0.06); g2.rotateY(Math.PI); g2.rotateX(0.06); pt(g2,s[0],s[1],s[2],sf-0.0606+0.06*(s[2]-0.615));});})();
    /* mini basketball hoop on the room side of the door head (door x -3.85..-2.95, head 2.1) + mini ball on the floor */ bx(0.3,0.2,0.01,J.plastic,-3.4,2.25,sf-0.03); bx(0.1,0.07,0.012,J.orange,-3.4,2.2,sf-0.037); pt(new THREE.TorusGeometry(0.09,0.008,8,20),J.orange,-3.4,2.16,sf-0.13,R,0,0);
    for(var n=0;n<8;n++){var a=n/8*Math.PI*2; cyl(0.0015,0.0015,0.13,4,J.tee2,-3.4+Math.cos(a)*0.075,2.095,sf-0.13+Math.sin(a)*0.075,0.3*Math.sin(a),0,-0.3*Math.cos(a));} sph(0.06,J.ball,-2.85,0.06,-1.9,1,1,1,0.4,0.6,0);
    /* floating shelf on the south wall west of the door: books + ONE rec-league trophy (toy car gone) */ bx(0.7,0.03,0.2,J.lam,-4.6,1.42,sf-0.1); [-4.85,-4.35].forEach(function(x){bx(0.03,0.1,0.14,J.nickel,x,1.35,sf-0.07);});
    [[J.book1,0.03,0.2],[J.book2,0.025,0.22],[J.book3,0.035,0.19],[J.book4,0.03,0.2],[J.book1,0.02,0.18]].forEach(function(b,i){bx(b[1],b[2],0.15,b[0],-4.9+i*0.036,1.435+b[2]/2,sf-0.1,0,0,i===4?-0.25:0);});
    bx(0.06,0.02,0.06,J.black,-4.5,1.445,sf-0.1); cyl(0.01,0.014,0.07,10,J.gold,-4.5,1.49,sf-0.1); cyl(0.04,0.018,0.07,14,J.gold,-4.5,1.56,sf-0.1);
    /* LED strip along the wall-ceiling line (purple / blue 0.6 m sections) on the east, north and west walls; driver box + cord at the dresser corner */
    (function(){var y=HR-0.05; function run(axis,c,a0,a1){var n=Math.ceil((a1-a0)/0.6); for(var i=0;i<n;i++){var s0=a0+i*0.6, s1=Math.min(a1,s0+0.6); var m=(i%2)?J.ledB:J.ledP; if(axis==='x')bx(s1-s0,0.006,0.012,m,(s0+s1)/2,y,c); else bx(0.012,0.006,s1-s0,m,c,y,(s0+s1)/2);}}
      run('z',ef-0.006,-6.42,-1.28); run('x',nf+0.006,-5.42,-1.67); run('z',wf+0.006,-6.42,-1.28); bx(0.06,0.02,0.03,J.black,ef-0.035,y-0.03,-6.39); bx(0.004,y-0.9,0.004,J.black,ef-0.01,(y+0.9)/2-0.02,-6.41);})();
    /* dark bedsheet tacked over the west window as a blackout (in front of the shell curtain, x -5.26), 4 silver thumbtacks */ bx(0.01,1.2,1.3,J.sheet,-5.262,1.58,-3.0,0,0.025,0); bx(0.012,0.5,0.3,J.sheet,-5.258,1.25,-2.5,0,0,0.0); [[2.16,-3.63],[2.16,-2.37],[1.0,-3.63],[1.0,-2.37]].forEach(function(t){sph(0.007,J.nickel,-5.255,t[0],t[1]);});
    /* SNEAKERS (the pride item): 5 labelled boxes in 2 stacks against the east wall, lids askew, one lid leaning on the wall; shoe-cleaning kit on the short stack */
    var SB={x:ef-0.13,z:-3.3}; [[SB.z,0],[SB.z,1],[SB.z,2],[SB.z-0.38,3],[SB.z-0.38,4]].forEach(function(b,i){var lvl=(i<3)?i:i-3; var yy=0.065+lvl*0.142, zz=b[0]+(lvl===2?0.02:0), ry=(lvl===2?0.06:0); bx(0.23,0.13,0.35,J.boxC[b[1]],SB.x,yy,zz,ry); bx(0.232,0.012,0.352,J.boxC[b[1]],SB.x,yy+0.071,zz+(lvl===2?0.03:0),ry+(lvl===2?0.12:0));
      var lx2=SB.x-0.1157*Math.cos(ry)+0.09*Math.sin(ry), lz2=zz+0.1157*Math.sin(ry)+0.09*Math.cos(ry); pl(0.12,0.08,J.lbl[b[1]],lx2,yy,lz2,0,-R+ry,0);});
    cyl(0.025,0.025,0.1,12,J.plastic,SB.x-0.02,0.335,SB.z-0.32); bx(0.1,0.03,0.035,J.oakD,SB.x,0.30,SB.z-0.45,0.3); bx(0.09,0.01,0.03,J.dark,SB.x,0.32,SB.z-0.45,0.3); /* shoe-cleaning kit on the short stack */
    /* two clear bins of clothes stacked in the SE corner between the sneaker row and the hamper, trash-bag of laundry beside them */ (function(){var bxx=-1.95, bz=-2.05; [0,0.37].forEach(function(y,i){bx(0.58,0.33,0.40,J.bin,bxx,y+0.165,bz); bx(0.6,0.03,0.42,J.binLid,bxx,y+0.345,bz); bx(0.52,0.28,0.34,[J.tee1,J.jeans][i],bxx,y+0.15,bz); sph(0.14,[J.tee2,J.tee3][i],bxx+0.1,y+0.22,bz,1.4,0.5,1.0);});
      sph(0.22,J.bag,-2.45,0.2,-2.0,1,0.85,1); sph(0.05,J.bag,-2.45,0.41,-2.0); col(bxx,bz,0.62,0.44,1);})();
    /* laundry hamper in the SE corner (dark mesh, chrome rim) with clothes spilling out */ var HX=-1.95, HZ=-1.6; cyl(0.2,0.17,0.58,20,J.hamper,HX,0.29,HZ); pt(new THREE.TorusGeometry(0.2,0.008,6,20),J.chrome,HX,0.58,HZ,R,0,0); cyl(0.17,0.17,0.02,20,J.dark,HX,0.01,HZ);
    sph(0.12,J.tee1,HX,0.6,HZ,1.3,0.5,1.2); sph(0.1,J.jeans,HX+0.12,0.62,HZ+0.1,1.3,0.5,1.0); sph(0.08,J.tee2,HX-0.1,0.65,HZ-0.08,1.2,0.5,1.1); bx(0.22,0.05,0.3,J.jeans,HX-0.18,0.03,HZ+0.26,0.5); sph(0.06,J.tee2,HX+0.26,0.05,HZ+0.2,1.4,0.6,1.2);
    /* clothes on the floor: 3 crumpled piles, a honey-bun wrapper by the bunk, a folded worksheet by the backpack */ [[J.tee1,-3.3,-5.3,0.4],[J.jeans,-2.75,-2.75,-0.6],[J.hoodie,-4.95,-4.15,0.9]].forEach(function(p){sph(0.16,p[0],p[1],0.04,p[2],1.4,0.3,1.1,0,p[3],0); sph(0.1,p[0],p[1]+0.06,0.06,p[2]-0.03,1.2,0.6,0.9,0.3,p[3]+0.5,0); sph(0.07,p[0],p[1]-0.08,0.05,p[2]+0.05,1.1,0.7,1.0,-0.2,p[3]-0.4,0);}); /* crumpled piles: flat base + two lumps (not a flat disc) */ bx(0.1,0.006,0.07,J.plastic,-4.2,0.003,-5.0,0.7); pl(0.21,0.28,J.paper,-4.15,0.004,-2.35,-R,0,0.3);
    /* backpack leaning on the desk pedestal (navy) with a lanyard + student transit pass clipped on; basketball by the dresser */
    (function(){var bxp=-4.55, bzp=-2.0; bx(0.3,0.42,0.16,J.navy,bxp,0.21,bzp,-0.3,0,0); cyl(0.08,0.08,0.3,14,J.navy,bxp,0.42,bzp,0,-0.3,R); bx(0.2,0.16,0.05,J.navyD,bxp-0.03,0.14,bzp+0.1,-0.3); bx(0.3,0.08,0.165,J.navyD,bxp,0.06,bzp,-0.3); bx(0.05,0.3,0.015,J.navyD,bxp-0.1,0.25,bzp-0.085,-0.3); bx(0.05,0.3,0.015,J.navyD,bxp+0.1,0.25,bzp-0.085,-0.3); pt(new THREE.TorusGeometry(0.04,0.008,6,12),J.navyD,bxp,0.47,bzp,0,0,0);
      bx(0.02,0.28,0.003,J.tee1,bxp+0.13,0.3,bzp+0.1,-0.3); pl(0.054,0.07,J.buspass,bxp+0.13,0.13,bzp+0.103,0,-0.3,0);})();
    sph(0.12,J.ball,-2.95,0.12,-5.75,1,1,1,0.3,0.8,0);
    /* box fan in front of the north window (yellowed white, 12 slats, 5-blade hub, dial, cord) + helmet and kick scooter leaning in the NE corner */
    (function(){var fx=-4.1, fz=-6.2; bx(0.5,0.5,0.06,J.fanBody,fx,0.29,fz-0.02); bx(0.5,0.025,0.1,J.fanBody,fx,0.0525,fz); bx(0.5,0.025,0.1,J.fanBody,fx,0.5275,fz); bx(0.025,0.5,0.1,J.fanBody,fx-0.2375,0.29,fz); bx(0.025,0.5,0.1,J.fanBody,fx+0.2375,0.29,fz); [-0.2,0.2].forEach(function(o){bx(0.08,0.04,0.14,J.fanBody,fx+o,0.02,fz);});
      cyl(0.2,0.2,0.012,20,J.dark,fx,0.29,fz+0.016,R,0,0); for(var b=0;b<5;b++){bx(0.17,0.07,0.004,J.grey,fx+Math.cos(b*1.2566)*0.1,0.29+Math.sin(b*1.2566)*0.1,fz+0.03,0,0,b*1.2566+0.4);} cyl(0.03,0.03,0.03,12,J.dark,fx,0.29,fz+0.035,R,0,0);
      for(var s=0;s<12;s++)bx(0.45,0.006,0.004,J.grey,fx,0.085+s*0.036,fz+0.052); cyl(0.02,0.02,0.015,12,J.dark,fx,0.547,fz); bx(0.004,0.004,0.3,J.black,fx+0.2,0.01,fz-0.05,0.4); col(fx,fz,0.54,0.16,1);
      var sx2=-1.75, sz2=-5.6; bx(0.1,0.03,0.55,J.black,sx2,0.05,sz2); [-0.3,0.3].forEach(function(o){cyl(0.06,0.06,0.025,14,J.dark,sx2,0.06,sz2+o,0,0,R);}); cyl(0.015,0.015,0.8,10,J.nickel,-1.73,0.47,sz2+0.3,0,0,-0.08); bx(0.02,0.02,0.36,J.black,-1.7,0.87,sz2+0.3); [-0.16,0.16].forEach(function(o){cyl(0.014,0.014,0.09,10,J.dark,-1.7,0.87,sz2+0.3+o,R,0,0);}); col(-1.70,sz2,0.08,0.6,1); /* thin collider hugging the wall: keeps the dresser-front goal (WIC_POS +1 m south) clear of it */
      sph(0.13,J.helmet,-1.84,0.11,-4.95,1,0.85,1.1); bx(0.22,0.06,0.02,J.glass,-1.84,0.13,-4.81); bx(0.03,0.004,0.24,J.purple,-1.84,0.222,-4.95); /* helmet against the east wall between the scooter and the TV unit (out of the dresser approach) */})();
    /* area rug in the middle of the room (cheap flat grey, worn) */ bx(2.0,0.012,1.5,J.rug,-3.6,0.006,-3.9);
    col(SB.x,SB.z-0.19,0.26,0.74,1); col(HX,HZ,0.44,0.44,1); col(-1.83,-2.7,0.32,0.9,1); /* box stacks, hamper, sneaker row */})();
  /* ================= 7. HALLWAY: runner, plant stand at the west end, framed print on the south wall, laundry basket by the bathroom door, smoke detector ================= */
  (function(){var rz=-0.18; bx(0.8,0.012,7.0,J.runner,-1.2,0.006,rz); [-4.72,2.32].forEach(function(x){bx(0.04,0.014,0.76,J.paper,x,0.007,rz);}); /* fringe */
    /* taped '410' sheet on the hall side of Josiah's door (replaces the neon name sign) */ pl(0.216,0.279,J.s410,-2.6,1.65,-1.14+0.004,0,0,0); [[-0.1,0.13],[0.1,0.13],[-0.1,-0.13],[0.1,-0.13]].forEach(function(t){bx(0.035,0.03,0.003,J.plastic,-2.6+t[0],1.65+t[1],-1.14+0.006);});
    /* framed skyline print on the south hall wall between Mom's door and the bathroom door (faces north) */ bx(0.92,0.64,0.035,J.black,-2.0,1.58,0.84-0.0175); bx(0.88,0.6,0.01,J.paper,-2.0,1.58,0.84-0.038); pl(0.84,0.56,J.print,-2.0,1.58,0.84-0.044,0,Math.PI,0);
    /* white laundry basket (oval, handles) with towels by the L2 bathroom door */ var lx=-1.45, lz=0.5; /* basket back (z 0.72) clears the south hall wall face at 0.84 */ var lb=new THREE.CylinderGeometry(0.22,0.19,0.36,22,1,true); lb.scale(1.25,1,1); pt(lb,J.plastic,lx,0.18,lz); var lf=new THREE.CylinderGeometry(0.19,0.19,0.01,22); lf.scale(1.25,1,1); pt(lf,J.plastic,lx,0.005,lz); [-1,1].forEach(function(s){bx(0.08,0.02,0.04,J.plastic,lx+s*0.27,0.33,lz);});
    sph(0.14,J.sheetB,lx-0.05,0.32,lz,1.3,0.5,1.1); sph(0.1,J.tee2,lx+0.12,0.36,lz+0.05,1.2,0.5,1.0); sph(0.09,J.tee1,lx-0.02,0.4,lz-0.06,1.1,0.5,1.1);
    /* smoke detector on the hall ceiling */ cyl(0.07,0.075,0.03,20,J.plastic,1.0,HR-0.015,rz); sph(0.005,J.rgb2,1.0,HR-0.032,rz-0.04);
    /* thermostat-style hall light dimmer plate is the shell's switch; add a small key hook rail by Josiah's door */ bx(0.3,0.05,0.016,J.oakD,-4.6,1.5,-1.2+0.06+0.008); [-4.7,-4.6,-4.5].forEach(function(x){bx(0.01,0.012,0.04,J.nickel,x,1.48,-1.2+0.06+0.03); bx(0.01,0.03,0.01,J.nickel,x,1.49,-1.2+0.06+0.05);});
    col(lx,lz,0.5,0.4,1);})();
  /* ================= 8. name plaque on the room side of Josiah's door slab (door group frame: x along the slab from the hinge, room side = -z) ================= */
  (function(){var D=null; for(var i=0;i<L.doors.length;i++)if(L.doors[i].userData&&L.doors[i].userData.label==='josiah')D=L.doors[i]; if(!D)return; var sw=D.userData.w; var DB=L.makeBatcher(); DB.box(0.216,0.279,0.004,J.s410,sw/2,1.5,-0.04/2-0.004); DB.box(0.15,0.19,0.004,J.knock,sw/2,1.2,-0.04/2-0.004); [[-0.1,0.13],[0.1,0.13],[-0.1,-0.13],[0.1,-0.13]].forEach(function(t){DB.box(0.035,0.03,0.003,J.plastic,sw/2+t[0],1.5+t[1],-0.04/2-0.0075);}); DB.flush(D,'josiahdoor'); pieces+=1;})(); /* '410' sheet + 'KNOCK FIRST' paper taped on the room side of the slab */
  var statics=B.flush(g,'josiah'); pieces+=B.count;
  /* ================= 9. LIGHTS on the '46' plan: desk lamp, monitor glow, TV glow ================= */
  function plight(color,i,dist,x,y,z){var P=new THREE.PointLight(color,i,dist,2); P.position.set(x,Y0+y,z); P.castShadow=false; P.name='int46:josiah:light'; g.add(P); INT_LIGHTS.push({light:P,plan:'46'}); P.visible=(ctx.inside()==='46'); L.lights.push(P); pieces++; return P;}
  /* 2026: warm clip lamp (north end of the desk), TV glow, and the LED strip's purple/blue wash at two ceiling corners (the monitor glow + PC-fan light are gone) */
  plight(0xffd8a8,0.18,2.2,DK.x0+0.36,DK.h+0.42,DK.z0+0.25); plight(0xe8c8a8,0.5,3.0,TV.x-0.5,TV.cy,TV.z); /* TV glow matches the warm court picture (the old blue-white glow turned the ceiling neutral and the QA sky sampler read it as sky) */ plight(0x7a3cff,0.1,2.5,-2.0,HR-0.6,-6.0); plight(0x6a4cff,0.1,2.5,-5.0,HR-0.6,-2.0); /* 0.6 m below the ceiling: a wall wash, not a blue ceiling (the QA sky sampler reads a blue-tinted ceiling as sky) */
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
  place('proc_console_white',TV.x-0.2,0.5,TV.z+0.05,-R); place('gamepad',TV.x-0.2,0.5,TV.z-0.3,-R+0.4,0.8); place('gamepad',-4.7,0.70,-4.75,0.9,0.8,{mats:recolor({black:0x5a5d62,white:0x6a6d72,grey:0x5a5d62})}); /* third-party grey pad on the lower-bunk duvet (top 0.69) */
  /* sneakers (the collection he saved for): 3 pairs heel-to-wall along the east wall between the boxes and the bins, one kicked off by the door (laces undone), one under the desk; boots by the mirror */
  [[-3.0,{white:0xf2f2ee,darkgrey:0xd9342b}],[-2.7,{white:0xf6f6f2,darkgrey:0xe8e8e4}],[-2.4,{white:0x151515,darkgrey:0xf2f2ee}]].forEach(function(p){place('proc_sneaker_pair',-1.83,0,p[0],-R,1,{mats:recolor(p[1])});});
  place('proc_sneaker_pair',-3.1,0,-1.75,2.6,1,{mats:recolor({white:0x8a8278,darkgrey:0xe0dcd0})}); place('proc_sneaker_pair',-5.05,0,-2.85,R-0.3,0.95,{mats:recolor({white:0xf2f2ee,darkgrey:0x3b5fa8})});
  place('rubber_boots',-2.65,0,-1.55,0.35,0.6,{mats:function(q,n){var nm=(q.name||'').toLowerCase(); var r=q.clone(); r.color=new THREE.Color(/sole|bottom|tread/.test(nm)?0x2a2420:0xc8955a); r.map=null; r.roughness=0.75; return r;}});
  /* small table by the door (oak side table): takeout container + charger clutter (the plant is gone), a basket on the shelf, alarm clock on the dresser, old boombox on the floor by the fan */
  var ST={x:-4.6,z:-1.6}; place('side_table_01',ST.x,0,ST.z,0); col(ST.x,ST.z,0.6,0.5,1); place('wicker_basket_02',-5.2,0.0,ST.z+0.05,0.3,0.9);
  (function(){var TB=L.makeBatcher(); TB.box(0.18,0.06,0.14,J.plastic,ST.x+0.14,Y0+0.551+0.03,ST.z+0.06,0.3); TB.box(0.17,0.006,0.13,J.paper,ST.x+0.14,Y0+0.551+0.063,ST.z+0.06,0.3); TB.box(0.03,0.004,0.06,J.plastic,ST.x+0.02,Y0+0.553,ST.z+0.16,0.2); TB.box(0.004,0.004,0.3,J.plastic,ST.x+0.1,Y0+0.553,ST.z+0.2,1.1); TB.box(0.004,0.004,0.12,J.plastic,-3.0,Y0+0.002,-1.62,0.6); TB.box(0.004,0.004,0.1,J.plastic,-3.22,Y0+0.002,-1.6,-0.4); /* undone laces by the door pair */ TB.flush(g,'josiahtable'); pieces+=TB.count;})();
  place('boombox',-3.5,0,-6.3,0,0.7); col(-3.5,-6.3,0.52,0.16,1); place('alarm_clock_01',DR.cx+0.05,DR.h,DR.cz+0.13,0.2); place('stationery_supplies',DK.x0+0.1,DK.h+0.07,DK.z0+0.45,R); place('binder_notebook',-5.05,0.705,-5.3,0.3,0.8); /* homework binder on the lower bunk duvet (0.58 m long: too big for the desk, where it hit the keyboard + monitor foot) */
  /* hall: frames on the north hall wall between Josiah's and Zeph's doors (face +z), plant stand at the west end */
  place('hanging_picture_frame_02',-1.9,1.55,-1.142,0,1,{mats:photoFix(0)}); place('fancy_picture_frame_01',-1.1,1.55,-1.142,0,1,{mats:photoFix(1)}); place('hanging_picture_frame_01',-0.45,1.6,-1.14,0,0.8,{mats:photoFix(2)}); /* frame models start at local z +0.002/0: back faces sit on the wall face (-1.14) */
  place('hanging_picture_frame_02',1.9,1.55,-1.142,0,1,{mats:photoFix(3)}); place('fancy_picture_frame_01',1.0,1.55,0.842,Math.PI,1,{mats:photoFix(2)});
  /* OWNER (12-08 16:35 UTC): "remove the hallway plant" — the plant stand + plant at the west end of the hall were removed; do not re-add any plant in the L2 hallway. */
  /* bedside lamp on the small table (procedural: ceramic base + shade, lit) */
  (function(){var LB=L.makeBatcher(); var x=ST.x-0.12, z=ST.z-0.05, h=0.551; LB.put(new THREE.CylinderGeometry(0.05,0.06,0.016,18),J.nickel,x,Y0+h+0.008,z); LB.put(new THREE.CylinderGeometry(0.03,0.045,0.16,18),J.navy,x,Y0+h+0.1,z); LB.put(new THREE.CylinderGeometry(0.007,0.007,0.12,8),J.nickel,x,Y0+h+0.24,z); LB.put(new THREE.SphereGeometry(0.024,10,8),J.ledW,x,Y0+h+0.3,z);
    var shade=new THREE.MeshStandardMaterial({color:0xf3e6cf,roughness:0.9,emissive:new THREE.Color(0xffd3a0),emissiveIntensity:0.6,side:THREE.DoubleSide,name:'jos_shade',toneMapped:true}); shade.envMapIntensity=0.1; LB.put(new THREE.CylinderGeometry(0.085,0.11,0.17,24,1,true),shade,x,Y0+h+0.33,z); LB.flush(g,'josiahlamp'); pieces+=LB.count; plight(0xffd2a0,0.45,3.0,x,h+0.33,z);})();
  pieces+=models;
  window.__INT46.rooms.josiah={built:true,pieces:pieces,statics:statics.length,models:models};
  console.log('TORLINA INT46: Josiah\'s room + L2 hall — '+pieces+' pieces ('+statics.length+' merged meshes, '+models+' model placements)');
};
/* ================= ROOM: OTHERS — Zeph's room (L2 top-right), Mom's room (L2 bottom-left, with her reach-in closet), the Level-2 bathroom
   (L2 bottom-middle) — all three behind LOCKED doors (the game's LOCKED_DOORS list is untouched: 4 entries, the self-check wants exactly 4),
   but fully furnished so a look through a door or a later unlock shows finished rooms. Then a whole-house polish pass (shadow flags,
   per-room fill light, draw-call census). Local frame of SHELL46.g (world 400,0,0): L2 floor y 2.44, ceiling 4.90 (room height 2.46).
   Zeph  x -1.54..2.54, z -6.425..-1.26 (door on the hall wall x 0.15..1.05; window on the north wall at x 0.5)
   Mom   x -5.425..-1.91, z 0.96..6.425 (door on the hall wall x -4.05..-3.15; windows: west wall z 3.7, south wall x -3.7)
   Bath2 x -1.79..2.79, z 0.96..6.425 (door on the hall wall x -0.85..0.05; frosted window on the south wall at x 0.5) ================= */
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
  O.mirror=cvMat(mirrorCanvas(),2,2,{rough:0.12,metal:0.35,env:0.3}); O.glass=flat(0xdfe8ec,0.05,0.1,{transparent:true,opacity:0.28,depthWrite:false,side:THREE.DoubleSide}); O.frost=flat(0xeaf0f2,0.5,0,{transparent:true,opacity:0.7,side:THREE.DoubleSide});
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
  var ZX0=-1.54, ZX1=2.54, ZZ0=-6.425, ZZ1=-1.26;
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
    sph(0.11,O.white,1.2,0.11,-2.3); [[0,0.1,0.05],[0.08,0.05,-0.06],[-0.07,0.06,0.07],[0.02,-0.02,0.108]].forEach(function(p){sph(0.03,O.black,1.2+p[0],0.11+p[1],-2.3+p[2],1,1,0.4);}); /* soccer ball with patches */
    /* posters + drawings: dino on the west wall north of the TV unit, rocket on the east wall south of the bed, ABC chart on the north wall west of the window, crayon drawing taped east of the window */
    bx(0.004,0.75,0.5,O.poster.dino,ZX0+0.003,1.55,-5.3); [[-5.53,1.9],[-5.07,1.9],[-5.53,1.2],[-5.07,1.2]].forEach(function(t){bx(0.003,0.03,0.035,O.plastic,ZX0+0.006,t[1],t[0]);});
    bx(0.004,0.75,0.5,O.poster.rocket,ZX1-0.003,1.55,-3.4); [[-3.63,1.9],[-3.17,1.9],[-3.63,1.2],[-3.17,1.2]].forEach(function(t){bx(0.003,0.03,0.035,O.plastic,ZX1-0.006,t[1],t[0]);});
    bx(0.4,0.6,0.004,O.poster.abc,-0.8,1.5,ZZ0+0.003); bx(0.21,0.28,0.004,O.draw0,1.75,1.5,ZZ0+0.003,0,0,0.06); bx(0.035,0.03,0.003,O.plastic,1.75,1.64,ZZ0+0.006); bx(0.21,0.28,0.004,O.draw1,2.05,1.45,ZZ0+0.003,0,0,-0.04); bx(0.035,0.03,0.003,O.plastic,2.05,1.59,ZZ0+0.006);
    /* glow-in-the-dark stars on the ceiling */ for(var s=0;s<22;s++){var sx=ZX0+0.3+((s*7)%13)/13*(ZX1-ZX0-0.6), sz=ZZ0+0.3+((s*5)%11)/11*(ZZ1-ZZ0-0.6); var sg=new THREE.CircleGeometry(0.035,5); pt(sg,O.glow,sx,HR-0.004,sz,R,0,s*0.7);}
    /* hooks on the back of the door (door group, room side = local -z) with a small backpack + cap */
    (function(){var D=null; for(var i=0;i<L.doors.length;i++)if(L.doors[i].userData&&L.doors[i].userData.label==='zeph')D=L.doors[i]; if(!D)return; var sw=D.userData.w; var DB=L.makeBatcher(); DB.box(0.2,0.04,0.02,O.white,sw/2,1.55,-0.03); [-0.06,0.06].forEach(function(dx){DB.box(0.012,0.012,0.04,O.nickel,sw/2+dx,1.535,-0.05);});
      L.garment(DB.put,O.red,sw/2-0.06,1.53,-0.025,Math.PI,{kind:'hoodie',len:0.46,w:0.27,dep:0.4,mat2:O.navy}); /* kid's red hoodie, navy pocket, on the door hook */ DB.box(0.5,0.75,0.004,O.poster.rocket,sw/2,0.85,-0.023); DB.flush(D,'zephdoor'); pieces+=1;})();
    /* hamper (mesh) by the toy chest, slippers (the floor toys are built above the ceiling stars) */ cyl(0.19,0.17,0.5,20,O.hamper,2.25,0.25,-2.4); tor(0.19,0.008,O.white,2.25,0.5,-2.4,R,0,0); sph(0.1,O.cloth[2],2.22,0.5,-2.4,1.3,0.5,1.2); sph(0.08,O.cloth[6],2.32,0.54,-2.35,1.2,0.5,1.0); col(2.25,-2.4,0.42,0.42,1);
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
    spot(0.5,-3.85,11,11,1.1); dome(0.5,-3.85,0.175);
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
      bx(vd-0.04,vh-0.12,vz1-vz0,O.whiteG,cxv+0.02,(vh-0.12)/2+0.08,czv); bx(vd-0.12,0.08,vz1-vz0-0.08,O.dark,cxv+0.04,0.04,czv); /* carcass + toe kick */
      [[vz0+0.3,0.56],[vz0+0.9,0.56],[vz1-0.3,0.56]].forEach(function(d,i){bx(0.018,vh-0.26,d[1],O.whiteG,vx1-vd+0.031,(vh-0.2)/2+0.03,d[0]); bx(0.012,0.012,0.12,O.nickel,vx1-vd+0.016,vh-0.3,d[0]); if(i===1){bx(0.018,0.1,0.56,O.whiteG,vx1-vd+0.031,vh-0.17,d[0]); bx(0.012,0.012,0.12,O.nickel,vx1-vd+0.016,vh-0.17,d[0]);}}); /* 3 door fronts (+ a drawer in the middle) */
      (function(){var xa=vx1-vd-0.03, xb=vx1+0.01, za=vz0-0.02, zb=vz1+0.02; var bxa=cxv-0.19, bxb=cxv+0.15; bx(bxa-xa,0.03,zb-za,O.marble,(xa+bxa)/2,vh-0.015,czv); bx(xb-bxb,0.03,zb-za,O.marble,(bxb+xb)/2,vh-0.015,czv); [[za,czv-0.67],[czv-0.23,czv+0.23],[czv+0.67,zb]].forEach(function(sg){bx(bxb-bxa,0.03,sg[1]-sg[0],O.marble,(bxa+bxb)/2,vh-0.015,(sg[0]+sg[1])/2);}); bx(0.02,0.1,zb-za,O.marble,vx1-0.01,vh+0.05,czv);})(); /* top in strips around the two basin cut-outs + backsplash */
      [czv-0.45,czv+0.45].forEach(function(z){var bw=new THREE.SphereGeometry(0.2,20,12,0,Math.PI*2,Math.PI/2,Math.PI/2); bw.scale(0.75,0.45,1); pt(bw,O.porcelainIn,cxv-0.02,vh+0.004,z); var rim=new THREE.TorusGeometry(0.17,0.012,8,24); rim.scale(0.9,1.1,1); pt(rim,O.porcelain,cxv-0.02,vh+0.004,z,R,0,0); cyl(0.014,0.014,0.006,10,O.chrome,cxv-0.02,vh-0.172,z);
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
      bx(ld,1.2,lw,O.whiteG,lx,0.6,lz); bx(ld,0.02,lw,O.whiteG,lx,lh-0.01,lz); [-1,1].forEach(function(sg){bx(ld,0.8,0.02,O.whiteG,lx,1.6,lz+sg*(lw/2-0.01));}); bx(0.02,0.8,lw-0.04,O.dark,lx+ld/2-0.01,1.6,lz); [1.22,1.58].forEach(function(y){bx(ld-0.04,0.02,lw-0.04,O.whiteG,lx,y,lz);});
      [-1,1].forEach(function(sg){bx(0.016,1.12,0.37,O.whiteG,lf-0.008,0.6,lz+sg*0.195); bx(0.012,0.1,0.012,O.nickel,lf-0.02,0.62,lz+sg*0.04);});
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
    plight(0xfff0d8,0.3,3.2,BX1-0.1,2.0,2.9); spot(0.5,3.7,10,11,1.15,0xfff0dc); dome(0.5,3.7,0.125);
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
