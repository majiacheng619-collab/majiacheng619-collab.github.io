'use strict';
const Vista=(()=>{
 const T=THREE,Y=Yard,D=Deck3,S=Shore,O=Ocean,A=Raid,pi=Math.PI,M=.23,cos=Math.cos,sin=Math.sin;
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
 function view(canvas){
  const layer=document.createElement('canvas');layer.id='lens';canvas.after(layer);
  const h=layer.getContext('2d');
  let focusLevel=0,lastSearch=null,lastK=0,zoom=false,ads=0,eyeBack=29,eyeY=13,gl,cam,scene,sky,sun,ground,body,held,land,climate,muzzle,terrain,handCamera;
  let cx=0,cz=0,lastRoom,unit,yaw=0,pitch=0,dirty=true,scale=1,frames=0,skip=false,stamp=0,power,slow=0;
  let gateCount,lastBoatKey,refit=Refit.hulls[0],lastShip,lastDistrict,cartridge,expelledAt=-1,fx=[],sailors=[],boxes=[],others=[];
  const assets=new Map();let bounceLight,actions,wash,horizon;
  // A canvas keeps its first WebGL attributes. Use the same options for the
  // availability check and renderer, including the high-density mobile path.
  let context;
  function options(){return {antialias:(window.devicePixelRatio||1)<1.5,alpha:false,powerPreference:'high-performance'}}
  function supported(){
   try{
    context??=canvas.getContext('webgl2',options())||canvas.getContext('webgl',options());
    return !!context&&!context.isContextLost();
   }catch{return false}
  }
  function init(){
   if(!supported())throw Error('此设备未启用 WebGL。');
   gl=new T.WebGLRenderer({canvas,context,...options()});
   gl.setClearColor(0,0);gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFShadowMap;
   gl.shadowMap.autoUpdate=false;
   cam=new T.PerspectiveCamera(57,1,.075,1700);
   cam.rotation.order='YXZ';scene=new T.Scene();
   scene.fog=new T.FogExp2(0xc9d1d1,.00294);
   sun=new T.DirectionalLight(0xffdda9,2.55);
   sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
   Object.assign(sun.shadow.camera,{near:.1,far:260,left:-66,right:66,bottom:-66,top:66});
   sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.065;sun.shadow.bias=-.00035;
   climate=new T.HemisphereLight(0xe1edff,0xc3b4a3,1.72);
   scene.add(sun,sun.target,climate);
   bounceLight=new T.PointLight(0xffbd74,0,13,1.72);scene.add(bounceLight);
   scene.add(cam);
   Y.textures();Finish.init(scene);
   wash=Wash.make(scene);sky=Swell.make(scene,gl,wash);
   terrain=new T.Group();scene.add(terrain);
   const eject=Finish.kit();
   eject.D(0,0,0,.0052,.022,0xc38b3a,'brushed');eject.D(0,-.009,0,.0056,.002,0xe2a84c,'brushed');
   cartridge=eject.end(scene);cartridge.visible=false;
   const mat=new T.MeshBasicMaterial({color:0xffdea0,transparent:true,blending:T.AdditiveBlending,depthWrite:false});
   muzzle=new T.Mesh(Y.ball,mat);muzzle.scale.set(.031,.035,.067);cam.add(muzzle);muzzle.visible=false;
   const cone=new T.SpotLight(0xffe7c6,38,17,.68,.64,1.5);cone.position.set(0,.18,-.76);cone.target.position.z=-6;cam.add(cone,cone.target);handCamera=cone;
   canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();document.getElementById('pause').click()});
   canvas.addEventListener('webglcontextrestored',()=>{gl.shadowMap.needsUpdate=true;dirty=true});
  }
  function discard(g){
   if(!g)return;
   g.removeFromParent();
   g.traverse(o=>{if(o.name==='standingWater')o.material.dispose();if(o.geometry&&!o.userData.keep)o.geometry.dispose()});
  }
  function clone(k,fn,parent=scene){
   if(!assets.has(k)){
    const obj=fn();
    obj.traverse(o=>{o.userData.keep=true;});assets.set(k,obj);
   }
   const g=assets.get(k).clone();parent.add(g);return g;
  }
  function boat(k,mine=false,parent){return clone('boat'+k+mine,()=>Y.vessel(k,mine),parent);}
  function vessel(g,x,z,a,t){
   g.position.set(x,.14+.13*sin(t*1.8+x*.02),z);
   g.rotation.set(.024*cos(t*1.57+z*.035),-pi*.5-a,.031*sin(t*1.54+x*.04),'YXZ');
  }
  function floater(mine,kind){
   if(!mine&&kind!=='box'){
    const g=new T.Group(),b=Finish.kit();b.R(0,-.026,0,1.41,.392,1.03,.145,0x564332,'wood');b.end(g);
    Finish.put(g,kind,0,.112,0,kind==='can'?1.96:kind==='med'?1.64:2.81);return g;
   }
   if(!mine){const g=new T.Group(); Finish.put(g,'box',0,-.295,0,2.48,Math.PI*.5);return g;}
   const b=Y.batch();
   if(mine){
    b.E(0,.14,0,1.08,1.08,1.08,0x282422);
    for(let i=0;i<6;i++)b.L(0,0,0,1.46*cos(i*pi/3),.68,1.46*sin(i*pi/3),.11,0x372e2c);
    b.D(0,1.26,0,.17,.29,0xff291a,'glow');
   }
   return b.end();
  }
  function buoy(b,x,z,gate){
   const c=gate?0x208f66:0xcf632a;
   b.D(x,.025,z,1.76,1.03,c,'paint');b.D(x,.63,z,1.58,.34,0xe6dfca,'paint');
   b.D(x,.866,z,1.6,.21,0x303536,'rubber');
   b.D(x,1.031,z,1.34,.134,0x6d736e,'plate');
   b.D(x,2.41,z,.259,3,c,'rust');
   for(let s of [-1,1])for(let j of [-1,1]){
     b.L(x+s*.746,1.04,z+.53*j,x+s*.34,3.79,z+.29*j,.074,c,'paint');
     b.L(x+s*.746,1.04,z+.53*j,x-s*.46,2.79,z+.349*j,.04,0x474f4d);
     b.L(x+s*.346,3.86,z+.346*j,x+s*.346,5.03,z+.346*j,.035,0x383934);
   }
   b.D(x,4.96,z,.63,.162,0x36393d,'brushed');
   b.D(x,5.31,z,.046,.839,0x383934);
   b.D(x,2.64,z,.42,.63,0xd9d4ae,'paint');
   b.D(x,4.37,z,.465,.957,gate?0x25ff9b:0xffad3d,'glow');
   b.D(x,3.87,z,.78,.2,0x303634);
  }
  // The only pylons in playable waters stand on the far lip of the solid quay.
  function skyline(b,r){
   const {B,D,L}=b;
   const x=r.landingPad.x*M,z=r.landingPad.y*M-57;
   if(r.zone===1){
    const pier=0xa9a9a0,iron=0x684a3d;
    B(x,29,z,340,2.5,12,pier,'wall');
    B(x,31,z,340,1.7,14,0x777876,'floor');
    for(const d of [-1,1]){
     B(x,28.25,z+d*5.7,340,1.8,.6,iron,'rust');
     B(x,52,z+d*5,4,101,3,pier,'wall');
     B(x,32.2,z+d*6.7,340,1,.34,pier,'wall');
     for(const k of [-1,1])for(let i=1;i<9;i++){
      L(x,101-i*2.86,z+d*5,x+19*k*i,30,z+d*5.7,.15,0x332b27);
     }
     for(let i=-8;i<9;i++){
      const a=x+i*20;
      L(a,32,z+6.4*d,a,37,z+6.4*d,.095,0x41464a);
      B(a,37,z+5.8*d,.19,.21,1.5,0xffcc80,'glow');
     }
     L(x+169,28,z+5.6*d,x+172,22,z+4.8*d,.28,iron,'rust');
     B(x,103,z+d*5,.55,1.1,.55,0xfc4931,'glow');
    }
    for(const h of [25,64,91])B(x,h,z,3.5,4,12,pier,'wall');
    for(let i=0;i<7;i++)B(x+171+i%3,29.5,z-6+i*2,3.3,.37,.32,iron,'rust',[0,0,-.16*(i%4)]);
   }else{
    const rng=A.random(93021);
    for(let i=-16;i<=16;i++){
     const height=34+rng()*72;
     b.part(Y.rock,i*41,4,-545-rng()*42,71,height,77,0xa9c2d3,'stone',[.12,rng()*2,.12]);
     b.part(Y.rock,i*41,8,-526,61,height*.78,48,0xe9f3fa,'stone',[.21,rng()*2,.18]);
    }
    Y.tower(b,x-18,3,z,1.72);
    for(let d of [-1,1])B(x,10.54,z+17*d+17,55,.33,5,0xf1f7fa,'wall');
   }
  }
  function cell(r,xShift,zShift,closeX,closeZ,interior=false,fog=false){
   const b=Y.batch(),near=(x,z)=>!fog&&Math.hypot(x-closeX,z-closeZ)<191;
   if(r.landingPad&&!interior&&!fog)skyline(b,r);
   for(let s of O.sitesFor(r)){
    const x=s.x*M+xShift,z=s.y*M+zShift,t=near(x,z);
    if((fog&&Math.hypot(x-closeX,z-closeZ)>766)||(interior&&s.id!==r.foot&&Math.hypot(x-closeX,z-closeZ)>115))continue;
    if(!t&&Math.hypot(x-closeX,z-closeZ)>365){
     b.B(x,5,z-34,55,11,47,0x485357,'tin');b.B(x,12,z-38,32,4,23,0x39474f,'wall');
     Y.tower(b,x-14,9,z-17,1.27);
    }else Y.port(b,s,x,z,t,interior&&s.id===r.foot);
   }
   for(let o of r.rocks||[]){
    let x=o.x*M+xShift,z=o.y*M+zShift;
    if(fog&&Math.hypot(x-closeX,z-closeZ)>768||interior&&Math.hypot(x-closeX,z-closeZ)>147)continue;
    Y.reef(b,o,x,z,r.zone===2,near(x,z));
   }
   for(let g of r.gates||[]){
    const x=g.x*M+xShift,z=g.y*M+zShift;
    for(const side of [-1,1])buoy(b,x+(g.eastWest?0:20*side),z+(g.eastWest?20*side:0),true);
   }
   for(let o of r.fleet?.buoys||[])buoy(b,o.x*M,o.y*M,false);
   const g=b.end(terrain);
   if(fog)g.traverse(o=>{o.castShadow=false});
   if(!fog)for(let o of r.gates){
    const ship=boat(8,false,g);vessel(ship,o.x*M-(o.eastWest?18:0),o.y*M-(o.eastWest?0:18),o.eastWest?pi*.43:pi*.15,3);
   }
   return g;
  }
  function rebuild(r){
   const place=land?O.sitesFor(r)[r.foot]:null;
   cx=r.x*M;cz=r.y*M;
   horizon=null;discard(terrain);terrain=new T.Group();scene.add(terrain);boxes=[];sailors=[];
   cartridge.visible=false;cartridge.userData.start=null;
   if(!land||!r.lower){
    cell(r,0,0,cx,cz,land);
    if(!land&&O.open(r)){
     const dx=cx<-120?-1:cx>120?1:0,dz=cz<-120?-1:cz>120?1:0;
     for(const [i,j] of [[dx,0],[0,dz],[dx,dz]]){
      if(!i&&!j)continue;
      const id=O.neighbour(r,i,j);
      if(id<0||terrain.getObjectByName('off'+id))continue;
      const adj=A.previewCell(r,id);
      cell(adj,i*O.span*M,j*O.span*M,cx,cz,false,true).name='off'+id;
     }
    }
    // Distant, partially flooded high-rise silhouettes in the sea mist.
    const b=Y.batch();
    for(let i=0;i<(land?50:145);i++){
     let a=i*2.39996323,u=536+90*cos(i*71),x=u*cos(a),z=u*sin(a);
     const n=23+54*(1+sin(a*5.31))*(.56+.44*cos(i*838.3));
     b.B(x,n/2-7,z,14+(i%7)*3,n+15,15+i%19,i%3===2?0x98a7ac:0xb0aba3,'facade');
     if(i%3)b.B(x,n+2,z,11,10+i%6,10,0x798083,'wall');
    if(!land&&i%3===0){
     const w=14+(i%7)*3,d=15+i%19;
     b.B(x,n-6.8,z,w+.9,.76,d+.9,0x4a5357);
     for(let j=0;j<Math.min(12,Math.floor(n/6));j++){
      b.B(x,n-10-5.76*j,z,w+.18,1.85,d+.18,j%3===1?0x2a3f4a:0x354855);
     }
     b.B(x+w*.42,n/2-7,z,.95,n+15,d+.47,0x768182);
    }
     if(i%6===3){
      b.D(x,n+15,z,.71,33,0x253445);
      b.D(x,n+32,z,.81,1.24,0xff6041,'glow');
      for(let a of [-1,1])b.L(x+a*6,n,z,x,n+25,z,.18,0x18253b);
     }
     if(i%9===4)b.B(x,n-8,z,21,3.64,22,0xbcc6cc,'wall');
    }
    horizon=b.end(terrain);horizon.position.set(cx,0,cz);horizon.traverse(o=>{o.castShadow=false});
   }
   if(land){
    const l=S.scene(r);lastRoom=l;power=l.power+2*l.secured;
    ground=D.build(l,place);terrain.add(ground);
    ground.position.set(place.x*M,2.414,place.y*M-10.2);
    for(const o of l.guards.concat(l.survivor?[l.survivor]:[])){
     const rig=D.human(o);rig.o=o;sailors.push(rig);ground.add(rig.root);
    }
   }
   const level=Refit.level(r),boatKey=[!!r.row,!!r.swim,r.swim?r.wear?.fit:0,r.bag,r.ship,level,...(r.yard?.fit||[])].join('/');
   if(lastBoatKey!==boatKey||!body){
    discard(body);lastShip=r.ship;lastBoatKey=boatKey;refit=Refit.spec(r);
    body=r.row?clone('scull',Scull.make):r.swim?clone(boatKey,()=>Swimmer.make(r.wear.fit,r.bag)):clone('player'+r.ship+'/'+level,()=>Ship.vessel(r.ship,true,false,level));
    for(let i=0;i<refit.slots;i++)Boatyard.mount(body,level,i,r.yard.fit[i],clone);
   }
   bounceLight.intensity=land?(r.station!=null?(S.scene(r).rule===8?14:98):r.lower?23:69):0;
   bounceLight.color.set(r.station==null?0xffbd74:[0xffaa57,0xaed7ff,0xff8845,0x76ddd7][Math.floor(r.station/5)]);
   if(land)bounceLight.position.set(ground.position.x-4.82,ground.position.y+3.56,ground.position.z-11.56);
   scene.fog.density=land?(r.lower?.025:.0095):[.00248,.00355,.00305][r.zone];
   scene.fog.color.set(r.lower?0x253136:land?0x778891:r.zone===2?0xd5e4e9:0xcbcfd1);
   sun.color.set(land?0xffdda9:[0xffdda9,0xffe7c9,0xd8eaff][r.zone]);
   climate.color.set(!land&&r.zone===2?0xc0dcff:0xe1edff);
   climate.intensity=r.station!=null?(S.scene(r).power?1.54:S.scene(r).rule===8?.52:S.scene(r).rule===1?1.85:1.08):r.lower?.73:land?1.42:1.55;sun.intensity=r.lower?.22:2.74;
   const range=land?29:78;
   Object.assign(sun.shadow.camera,{left:-range,right:range,bottom:-range,top:range});sun.shadow.camera.updateProjectionMatrix();
   sun.shadow.normalBias=land?.027:.088;
   let x=land?ground.position.x:cx,z=land?ground.position.z-24:cz;
   sun.position.set(x+44,land?51:65,z-72);sun.target.position.set(x,0,z);
   gl.shadowMap.needsUpdate=true;
   gateCount=r.gates.length;lastDistrict=r.sector;dirty=false;
  }
  function populate(r,t){
   for(let o of others)o.visible=false;
   let i=0;
   const fetch=(key,make)=>{
    let g=others[i];
    if(!g||g.userData.key!==key){discard(g);g=others[i]=clone(key,make);g.userData.key=key;}
    i++;g.visible=true;return g;
   };
   if(r.row){
    const target=Rowing.course[r.row.n];
    if(target){
     const g=fetch('marker',Scull.marker);
     vessel(g,target[0]*M,target[1]*M,0,t);
    }
   }
   if(!land){
    for(let e of r.enemies.concat(r.fleet?.allies||[])){
     if(e.hp<=0||Math.hypot(e.x-r.x,e.y-r.y)>1490)continue;
     const k=e.kind??7;
     const far=Math.hypot(e.x-r.x,e.y-r.y)>730;
     const g=fetch('boat'+k+false+far,()=>Ship.vessel(k,false,far));vessel(g,e.x*M,e.y*M,e.dir??0,t);
    }
    for(let o of r.loot.concat(r.mines)){
     if(Math.hypot(o.x-r.x,o.y-r.y)>770)continue;
     const mine=o.k==null;
     const kind=mine?'mine':[9,21].includes(o.k)?'tool':o.k===10?'can':[17,28,30].includes(o.k)?'med':o.k===7?'ammo':'box';
     const g=fetch('crate'+kind,()=>floater(mine,kind));vessel(g,o.x*M,o.y*M,o.x*.23,t);
     if(o.k===6)g.scale.setScalar(1.37);else g.scale.setScalar(1);
    }
   }
   while(others.length>i)discard(others.pop());
  }
  function afloat(r,t){
   const x=r.x*M,z=r.y*M;
   cartridge.visible=false;body.visible=true;vessel(body,x,z,r.dir,t);
   if(r.row){
    const y=.19*sin(z*.37+t*1.15+x*.17)+.16*sin(x*.48-t*.83);
    body.position.y=y+.035;body.rotation.x=.048*cos(z*.37+t*1.15+x*.17);
    body.rotation.z=.041*sin(t*1.84+x*.5);
    Scull.move(body,r,t);
    cam.position.set(x,3.54,z+6.11);cam.rotation.set(-.462,0,0);
    handCamera.intensity=0;if(held)held.visible=false;muzzle.visible=false;
    sky(cam,t,body.position,r.dir,Math.hypot(r.vx,r.vy)/23,false,skip,.3);return;
   }
   if(r.swim){
    Swimmer.pose(body,r,t);
    sun.position.set(x+19,33,z+12);sun.target.position.set(x,0,z);
    const elev=clamp(-pitch+.13,.07,1.16),dist=2.57;
    cam.position.set(x-cos(yaw)*dist*cos(elev),body.position.y+.41+dist*sin(elev),z-sin(yaw)*dist*cos(elev));
    cam.rotation.set(-elev+.021,-pi*.5-yaw,.007*cos(r.stroke),'YXZ');
    handCamera.intensity=0;if(held)held.visible=false;muzzle.visible=false;
    sky(cam,t,body.position,r.dir,r.pace,false,skip,.111);return;
   }
   body.position.y=.12+.097*sin(z*.37+t*1.15+x*.17)+.096*sin(x*.48-t*.83);
   if(r.mounts)Boatyard.motion(body,r,t);
   const dst=refit.back+(r.ship===2?5:0)+(r.dash?3:0);
   let back=dst;
   // Stop the chase camera before passing through a pier or a reef.
   for(let d=4;d<=dst;d+=1.5){
    const a={x:r.x-d*cos(yaw)/M,y:r.y-d*sin(yaw)/M};
    if(O.hits(r,r,a)||r.rocks.some(o=>A.distance(a,o)<o.size*.88)){back=Math.max(4,d-2.2);break;}
   }
   eyeBack=back;eyeY=(r.ship===2?15.83:refit.eye)+Math.sin(t*.96)*.118-Math.min(0,pitch+.23)*16;
   if(zoom){
    // Unobstructed firing sight at bridge height. The new origin also drives projectile elevation.
    back=0;eyeBack=0;eyeY=[refit.scope,4.54,7.15][r.ship]+.05*sin(t*1.8);body.visible=false;
   }
   cam.position.set(x-back*cos(yaw),eyeY,z-back*sin(yaw));
   cam.rotation.set(pitch, -pi*.5-yaw,.006*sin(t*.8),'YXZ');
   handCamera.intensity=0;if(held)held.visible=false;muzzle.visible=false;
   const u=clamp(Math.hypot(r.vx,r.vy)/125,0,1);
   body.rotation.x+=u*(.045+.02*sin(t*3.7));
   body.rotation.z+=u*clamp((r.vx*sin(r.dir)-r.vy*cos(r.dir))*.0025,-.106,.106);
   sky(cam,t,body.position,r.dir,u,false,skip,[1,1.06,1.28,1.55][Refit.level(r)]);
  }
  function ashore(r,t,dt){
   const l=S.scene(r),m=r.marine;
   vessel(body,ground.position.x,ground.position.z+(r.yard?.level>=2?9:7),Math.PI,t);body.visible=!r.lower&&!r.swim;
   for(let i=0;i<l.cases.length;i++){
    const o=l.cases[i],open=!!o.revealed||!o.items.length||o===S.movingSearch(r);
    let obj=boxes[i];
    if(!obj){
     discard(obj);
     obj=boxes[i]=clone('gear-'+o.name,()=>D.gear(o),ground);
     obj.position.set(D.X(o.x),.025,D.Z(o.y));gl.shadowMap.needsUpdate=true;
    }
    Finish.inspect(obj,o,open,t);obj.visible=o.items.length>0||o.rounds>0||!/背囊|包/.test(o.name);
   }
   for(const rig of sailors)Patrol.move(rig,r,l,t);
   if(r.lower){
    if(l.rule===0&&!l.power){
     const water=ground.getObjectByName('standingWater');
     if(water)water.position.y=.07+.015*sin(t*2.5);
    }
    for(let i=0;i<l.hazards.length;i++){
     const o=ground.getObjectByName('wire'+i);
     if(!o)continue;
     const phase=S.pulse(l.hazards[i],r);
     o.visible=!l.power&&phase>3;
     if(o.visible){o.scale.y=.42+.55*Math.abs(sin(t*58+i));o.rotation.y=.12*sin(47*t+i);}
    }
   }
   const pace=clamp(m.v/146,0,1),step=sin(m.walk*.5),rise=(1-cos(m.walk))*.5*pace;
   lastK=m.kick||0;const bounce=lastK*.64;
   cam.position.set(ground.position.x+D.X(m.x),ground.position.y+1.57-.44*(m.low||0)+.027*rise,ground.position.z+D.Z(m.y));
   cam.rotation.set(pitch+bounce,-pi*.5-yaw-(m.kick||0),step*pace*.009,'YXZ');
   const looking=S.movingSearch(r);
   // Shift the optical centre away from the loot panel instead of obscuring the open lid.
   if(looking)lastSearch=looking;
   if(!looking&&(!l.cases.includes(lastSearch)||m.hit||m.last>r.seconds-.05))focusLevel=0;
   focusLevel=clamp(focusLevel+(looking?1:-1)*Math.min(.42,dt*3.61),0,1);
   if(focusLevel&&lastSearch){
    const o=lastSearch,ease=focusLevel*focusLevel*(3-2*focusLevel);
    const focus=A.bearing(m,o),delta=Math.atan2(sin(focus-yaw),cos(focus-yaw));
    cam.rotation.y-=ease*delta;
    const distance=Math.max(.01,A.distance(m,o)*.04);
    const brief=/背囊|寄放包/.test(o.name),high=/工具|机械|备件|器材/.test(o.name),med=/药|急救|医疗|急诊/.test(o.name);
    const h=brief?.46:high?.96:med?.751:.58;
    let pull=(brief?.84:high?1.05:1.23)-distance;
    if(pull>0)pull=Math.max(0,S.cut(l,m,-cos(focus),-sin(focus),pull*25+1)-1)*.04;
    const drop=Math.atan2(Math.max(.3,1.57-h),Math.max(.05,distance+pull));
    cam.rotation.x=cam.rotation.x*(1-ease)-ease*drop;
    cam.position.x-=pull*cos(focus)*ease;cam.position.z-=pull*sin(focus)*ease;
    cam.position.y+=.44*(m.low||0)*ease;
    const f=clamp(252/innerWidth,.174,.24);
    cam.setViewOffset(innerWidth,innerHeight,innerWidth*f*ease,0,innerWidth,innerHeight);
   }else{
    lastSearch=null;if(cam.view?.enabled)cam.clearViewOffset();
   }
   handCamera.intensity=looking?2.14:r.lamp?44+5*(r.lightLevel||0):11;
   if(unit!==m.weapon||!held){
    discard(held);unit=m.weapon;held=clone('arms'+unit,()=>D.gun(unit),cam);
    held.traverse(o=>{o.castShadow=o.receiveShadow=false;if(o.isMesh)o.renderOrder=21;});
   }
   held.visible=!looking&&focusLevel<.38;
   const reload=m.reload?1-m.reload/(S.weapon(m)[5]*(r.officer===1?.8:1)*Outfit.reload(r)):0;
   const recoil=clamp(1-(r.seconds-(m.last??-1))/.134,0,1),dip=m.inspect?.22:m.dash?.105:0;
   Arms.pose(held,unit,m,ads,step,pace,r.seconds,recoil,reload,dip,dt);
   held.scale.setScalar(.61);
   held.position.multiplyScalar(.61);
   if(!actions&&(m.wrap||m.toss||l.thrown||l.flare))actions=ArmActions.build(cam,scene);
   actions?.move(m,l,ground,held,dt);
   muzzle.visible=held.visible&&recoil>.55;
   if(m.last!=null && m.last!==expelledAt){
    expelledAt=m.last;
    const a=new T.Vector3(.031,.06,-.092).multiplyScalar(.61).applyQuaternion(held.quaternion).add(held.position);
    cartridge.userData.start=a.applyQuaternion(cam.quaternion).add(cam.position);
    cartridge.userData.vel=new T.Vector3(1.23,1.19,-.17).applyQuaternion(cam.quaternion);
   }
   let elapsed=r.seconds-expelledAt;
   cartridge.visible=!!cartridge.userData.start&&elapsed>=0&&elapsed<.76;
   if(cartridge.visible){
    cartridge.position.copy(cartridge.userData.start).addScaledVector(cartridge.userData.vel,elapsed);
    cartridge.position.y-=4.905*elapsed*elapsed;
    if(cartridge.position.y<ground.position.y+.036)cartridge.visible=false;
    cartridge.rotation.set(elapsed*20,.76,elapsed*16);
   }
   muzzle.position.set(0,.06,[-.27,-.5,-.72,-.78,-.92,-.749,-.749][unit]).multiplyScalar(.61).applyQuaternion(held.quaternion).add(held.position);
   sky(cam,t,body.position,r.dir,0,true,skip);
  }
  const px=new T.Vector3();
  function project(x,y,z){
   px.set(x,y,z).project(cam);return px.z>=1||px.z<0?null:[(1+px.x)*innerWidth*.5,(1-px.y)*innerHeight*.5];
  }
  function effects(r,t,joy){
   const w=innerWidth,height=innerHeight;
   h.clearRect(0,0,w,height);
   function path(a,b,color,s=1){
    if(!a||!b)return;h.strokeStyle=color;h.lineWidth=s;h.beginPath();h.moveTo(...a);h.lineTo(...b);h.stroke();
   }
   function glow(pt,size,color){
    if(!pt)return;
    const [x,y]=pt,grad=h.createRadialGradient(x,y,0,x,y,size);grad.addColorStop(0,color);grad.addColorStop(1,'#ff813300');h.fillStyle=grad;h.fillRect(x-size,y-size,size*2,size*2);
   }
   if(land&&r.marine.burst>0){
    h.fillStyle='rgba(245,242,225,'+r.marine.burst*2+')';h.fillRect(0,0,w,height);
   }
   if(r.row){
    const goal=Rowing.course[r.row.n];
    if(goal)glow(project(goal[0]*M,1.15,goal[1]*M),14,'#ffc55f');
    if(joy){h.strokeStyle='#effdfcbd';h.lineWidth=2;h.beginPath();h.arc(joy.x,joy.y,42,0,pi*2);h.stroke();h.fillStyle='#ffcf7e';h.beginPath();h.arc(joy.x+joy.dx*35,joy.y+joy.dy*35,15,0,pi*2);h.fill();}
    return;
   }
   if(!land){
    for(let shot of r.shots.concat(r.fish)){
     const y=shot.height??(shot.power?2.7:.18),dx=cos(shot.a),dz=sin(shot.a);
     let a=project(shot.x*M,y,shot.y*M),b=project(shot.x*M-dx*4,y,shot.y*M-dz*4);
     path(a,b,shot.power?'#fff1bb':'#e1ffff90',shot.power?1.5:3);glow(a,5,'#fff7c4');
    }
    for(let o of r.enemies){
     if(o.aim)for(let spot of o.aim.spots){
      let prev;
      for(let i=0;i<=32;i++){let a=i*pi/16,p=project((spot.x+cos(a)*o.aim.radius)*M,.7,(spot.y+sin(a)*o.aim.radius)*M);path(prev,p,'#ff442acf',2);prev=p;}
     }
     if(r.seconds-(o.lastFire??-2)<.1)glow(project(o.x*M,3.3,o.y*M),21,'#fff497');
    }
    for(const o of r.gates){
     if(A.distance(o,r)>1010)continue;
     for(let side of [-1,1])glow(project(o.x*M+(o.eastWest?0:side*20),4.37,o.y*M+(o.eastWest?20*side:0)),12+2*sin(t*4.3),'#55ffac');
    }
    for(const e of fx){
     const t=r.seconds-e.time;if(t<0||t>1)continue;
     for(let j=0;j<10;j++)glow(project(e.x*M+Math.sin(j*42)*t*6.7,2+(1-t)*t*(j+17),e.y*M+cos(j*42)*t*6),e.type==='kill'?12:5,e.type==='kill'?'#ffa444cb':'#daf6ffc4');
    }
    if(r.cloud) {h.fillStyle='rgba(205,208,198,.2)';h.fillRect(0,0,w,height);}
   }else{
    const X=x=>ground.position.x+D.X(x),Z=z=>ground.position.z+D.Z(z);
    for(const o of S.scene(r).trails){
     const endY=1.57+Math.hypot(o.b-o.x,o.c-o.y)*.04*Math.tan(o.pitch||0);
     let b=project(X(o.b),ground.position.y+Math.max(.04,endY),Z(o.c));
     if(o.enemy){
      const a=project(X(o.x),ground.position.y+1.38,Z(o.y));
      glow(a,15,'#ffe49c');path(a,b,'#fcd3a49c',1.4);
     }else{path([w*.58,height*.69],b,'#ffefb57c',1.36);glow(b,5,'#ffeac9');}
    }
   }
   if(land&&muzzle.visible){
    muzzle.getWorldPosition(px);glow(project(px.x,px.y,px.z),42,'#ffcd65ad');
   }
   const hit=land?r.marine.hit:r.hit;
   const grad=h.createRadialGradient(w*.5,height*.5,height*.21,w*.5,height*.5,Math.max(w*.61,height*.6));
   grad.addColorStop(0,'#00000000');grad.addColorStop(1,hit>0?'#b21f0ecf':'#030e175e');h.fillStyle=grad;h.fillRect(0,0,w,height);
   if((land||!r.swim)&&!(land&&(r.marine.inspect||r.marine.wrap||r.marine.toss))){
    const x=w*.5,y=height*.5;
    const seen=land?r.marine.confirm>0:r.seconds-(r.hitAt??-2)<.16;
    const spread=land&&zoom?0:land?(r.marine.crouch?3.6:5)+Math.min(4,(r.marine.v||0)*.05)+(r.marine.kick||0)*66:5;
    for(let i=0;i<(land&&zoom&&!seen?0:4);i++){
     let a=pi*.5*i+(seen?pi*.25:0);
     let p=[x+cos(a)*spread,y+sin(a)*spread],q=[x+cos(a)*(spread+7),y+sin(a)*(spread+7)];
     path(p,q,'#021119bd',3.5);path(p,q,seen?'#ff9b5d':'#fffbe6',1.66);
    }
    if(land&&ads>.98&&r.marine.weapon===4){
     const radius=height*.111;
     const pupil=h.createRadialGradient(x,y,.48*radius,x,y,2.71*radius);
     pupil.addColorStop(0,'#14374600');pupil.addColorStop(.22,'#102c410a');
     pupil.addColorStop(.35,'#01060852');pupil.addColorStop(.56,'#03080b60');pupil.addColorStop(1,'#030812b8');
     h.fillStyle=pupil;h.fillRect(0,0,w,height);
     for(let i=0;i<4;i++){
      let a=pi*.5*i;
      path([x+cos(a)*4,y+sin(a)*4],[x+cos(a)*radius,y+sin(a)*radius],'#080b0c',1.4);
      for(let j=1;j<5;j++){
       let u=x+cos(a)*j*radius*.18,v=y+sin(a)*j*radius*.18;
       path([u-sin(a)*2,v-cos(a)*2],[u+sin(a)*2,v+cos(a)*2],'#080b0c',1.4);
      }
     }
    }
    if(land&&ads>.98){glow([x,y],7,'#ff2604c4');h.fillStyle='#ff391d';h.beginPath();h.arc(x,y,1.75,0,pi*2);h.fill();}
    else{h.fillStyle='#ffbc52';h.fillRect(x-1,y-1,2,2);}
   }
   if(joy){
    h.strokeStyle='#dee9ec80';h.lineWidth=1.6;h.beginPath();h.arc(joy.x,joy.y,43,0,pi*2);h.stroke();
    h.fillStyle='#e1f1f571';h.beginPath();h.arc(joy.x+joy.dx*37,joy.y+joy.dy*37,17,0,pi*2);h.fill();
   }
  }
  function paint(r,dt,joy){
   if(!gl)init();
   if(dirty||land!==(r.foot!=null)){
    if(land!==(r.foot!=null)){actions?.hide();wash.reset();lastSearch=null;focusLevel=0;if(cam.view?.enabled)cam.clearViewOffset();zoom=false;ads=0;document.getElementById('focus').setAttribute('aria-pressed','false');}
    land=r.foot!=null;yaw=land?r.marine.dir:r.gunDir;pitch=land?(r.marine.pitch??-.027):r.swim?-.021:-.192;
    dirty=true;
   }
   const now=performance.now(),t=now*.001;
   if(stamp&&now-stamp<1600&&frames>8){
    const lag=now-stamp;
    slow=lag>56?Math.min(10,slow+1):Math.max(0,slow-1);
    if(!skip&&slow>5){skip=true;scale=devicePixelRatio>1?.75:.91;}
    if(skip&&slow===0&&lag<23&&frames%90===0){skip=false;scale=1;}
   }
   stamp=now;frames++;
   const w=innerWidth,H=innerHeight,ratio=Math.min(devicePixelRatio||1,1.65,Math.sqrt(1050000/(w*H)))*scale;
   if(canvas.width!==Math.floor(w*ratio)||canvas.height!==Math.floor(H*ratio)||Math.abs(cam.aspect-w/H)>.002){
    gl.setSize(w*ratio,H*ratio,false);cam.aspect=w/H;
    layer.width=w*Math.min(2,devicePixelRatio||1);layer.height=H*Math.min(2,devicePixelRatio||1);
    h.setTransform(layer.width/w,0,0,layer.height/H,0,0);dirty=true;
   }
   if(dirty||gateCount!==r.gates.length||lastDistrict!==r.sector||land&&(S.scene(r)!==lastRoom||power!==lastRoom.power+2*lastRoom.secured)||!land&&Math.hypot(cx-r.x*M,cz-r.y*M)>94)rebuild(r);
   const targetADS=land&&zoom&&!r.marine.reload&&!r.marine.inspectGun&&!r.marine.dash&&!r.marine.wrap&&!r.marine.toss?1:0;
   ads=land?ads+(targetADS-ads)*(1-Math.exp(-dt*16)):0;
   if(Math.abs(targetADS-ads)<.001)ads=targetADS;
   cam.fov=land?61-(r.marine.weapon===4?36:22)*ads:zoom?29:54;cam.updateProjectionMatrix();
   if(horizon&&!land)horizon.position.set(r.x*M,0,r.y*M);
   if(land)ashore(r,t,dt);else{afloat(r,t);wash.step(body,r,t,cam,canvas.height);}
   populate(r,t);
   if(frames%(skip?20:5)===0)gl.shadowMap.needsUpdate=true;
   gl.render(scene,cam);effects(r,t,joy);
  }
  function turn(dx,dy){
   yaw+=dx*(zoom?.75:1.94)/innerHeight;
   pitch=clamp(pitch-dy*(land?1.13:.86)*(zoom?.48:1)/innerHeight,land?-1.33:-.98,land?1.19:.085);
  }
  return {paint,turn,supported,zoom(){
   if(!land){
    const seaY=[refit.scope,4.54,7.15][lastShip]||5.58;
    const y=lastShip===2?15.83:refit.eye,back=lastShip===2?32.4:refit.back;
    // Preserve the point of aim at the surface as the camera moves between both positions.
    const at=pitch<-.003?Math.min(290,Math.max(8,(eyeY-2.4)/Math.tan(-pitch)-eyeBack)):null;
    if(at!=null)pitch=-Math.atan2((zoom?y:seaY)-2.4,at+(zoom?back:0));
   }
   zoom=!zoom;return zoom},reset(){dirty=true;fx=[];zoom=false;ads=0;document.getElementById('focus').setAttribute('aria-pressed','false')},get yaw(){return yaw},get pitch(){return pitch},
   burst(o){if(o.type==='kill'||o.type==='splash')fx=[...fx.slice(-10),o]},
   input(x,y,fire){
    return {x:-x*sin(yaw)-y*cos(yaw),y:x*cos(yaw)-y*sin(yaw),aim:yaw,pitch:pitch+(land?(lastK*.64):0),fire,eyeY,eyeBack};
   }};
 }
 return {view};
})();
