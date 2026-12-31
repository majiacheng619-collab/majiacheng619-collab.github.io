'use strict';
// First-person actions. World motion uses the simulation clock. Both arms pivot at a tracked elbow.
const ArmActions=(()=>{
 const T=THREE,S=Shore,F=Finish,V=(...v)=>new T.Vector3(...v),up=V(0,1,0),pi=Math.PI;
 const clamp=x=>Math.max(0,Math.min(1,x)),ease=(a,b,t)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u)};
 function limb(root,left) {
  const group=new T.Group();
  Arms.glove(group,left,0,left?-.022:.024,0,true);
  const hand=group.getObjectByName(left?'support':'grip'),jacket=group.getObjectByName(left?'leftSleeve':'rightSleeve');
  const elbow=V(...jacket.userData.joint),shoulder=V(left?-.31:.31,-.46,.1),axis=V();
  root.add(group);
  return {hand,pose(x,y,z,rx,ry,rz){
    hand.position.set(x,y,z);
    hand.rotation.set(rx,ry,rz,'YXZ');
    jacket.position.copy(elbow).applyQuaternion(hand.quaternion).add(hand.position);
    axis.subVectors(shoulder,jacket.position);
    jacket.scale.y=axis.length();
    jacket.quaternion.setFromUnitVectors(up,axis.normalize());
  }};
 }
 function dressing(hand) {
  const b=F.kit(),ivory=0xdbd6ba;
  b.D(0,0,0,.033,.069,ivory,'cloth');
  for(let j=-4;j<=4;j++)b.D(0,j*.0073,0,.0335,.0009,0xbfbca7,'cloth');
  for(const s of [-1,1]){
   b.D(0,s*.035,0,.031,.0019,0xc3bfa5,'cloth');
   b.D(0,s*.036,0,.015,.0021,0x746642,'wood');
   b.D(0,s*.0375,0,.011,.0017,0x24241e,'cloth');
   b.D(0,s*.027,0,.034,.0022,0x9c4a35,'cloth');
  }
  const roll=b.end(hand);
  roll.position.set(-.006,-.022,-.004);
  // A helical strip feeds from the roll. Reveal geometry by segment, without stretching UVs.
  const seg=96,verts=[],uv=[],indices=[];
  for(let i=0;i<=seg;i++){
   const p=i/seg,a=3.82*pi*p-.26,r=.059+.008*p;
   for(let j of [0,1]){
    verts.push(r*Math.cos(a),.041+.051*p+j*.068,r*Math.sin(a));
    uv.push(p*4,j);
   }
   if(i){let n=i*2;indices.push(n-2,n,n-1,n-1,n,n+1)}
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices);geo.computeVertexNormals();
  const canvas=document.createElement('canvas');canvas.width=384;canvas.height=128;
  const c=canvas.getContext('2d');
  c.fillStyle='#e8e2cc';c.fillRect(0,0,384,128);
  for(let j=0;j<128;j+=3){
   c.fillStyle='#6f65563b';c.fillRect(0,j,384,1);
   c.fillStyle='#fffde1bf';c.fillRect(0,j+1,384,1);
  }
  for(let j=0;j<384;j+=3){
   c.fillStyle='#63544634';c.fillRect(j,0,1,128);
   c.fillStyle='#fffdf263';c.fillRect(j+1,0,1,128);
  }
  c.fillStyle='#594e40bb';c.fillRect(0,0,384,3);c.fillRect(0,125,384,3);
  for(const y of [12,114]){
   c.fillStyle='#6d4b41aa';c.fillRect(0,y,384,2);
   for(let x=0;x<384;x+=6){c.fillStyle='#a24e3cd1';c.fillRect(x,y-1,4,4);}
  }
  const map=new T.CanvasTexture(canvas);
  map.wrapS=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const mat=new T.MeshStandardMaterial({map,roughness:.92,normalMap:Yard.mats.cloth.normalMap,normalScale:new T.Vector2(.31,.31),side:T.DoubleSide});

  const tape=new T.Mesh(geo,mat);
  return {roll,tape,advance(u){geo.setDrawRange(0,Math.floor(seg*u)*6);roll.scale.x=roll.scale.z=1-.24*u}};
 }
 function build(cam,scene){
  const root=new T.Group();cam.add(root);
  const left=limb(root,true),right=limb(root,false),aid=dressing(right.hand);
  left.hand.add(aid.tape);
  const wrist=V(-.048,-.063,.07),axis=V(-.2,-.233,.276).sub(wrist).normalize();
  aid.tape.position.copy(wrist);
  aid.tape.quaternion.setFromUnitVectors(up,axis);
  const grenade=Counter.model(29);grenade.scale.setScalar(.201);
  grenade.position.set(.002,-.012,0);
  right.hand.add(grenade);
  root.traverse(o=>{o.castShadow=o.receiveShadow=false;if(o.isMesh)o.renderOrder=22;});
  const fly=grenade.clone();scene.add(fly);
  const shadow=new T.Mesh(new T.CircleGeometry(.052,16),new T.MeshBasicMaterial({color:0x181813,transparent:true,opacity:.54,depthWrite:false}));
  shadow.rotation.x=-pi/2;scene.add(shadow);
  const burst=new T.PointLight(0xffe9be,0,12,1.62);scene.add(burst);
  const v=V(),base=V(),focus=V();
  function hide(){root.visible=fly.visible=shadow.visible=false;burst.intensity=0}
  function move(m,l,ground,held,dt) {
   const toss=m.toss>0,aidTime=m.wrap>0,thrown=l.thrown,light=l.flare;
   fly.visible=shadow.visible=!!thrown;
   if(thrown){
    fly.position.set(Deck3.X(thrown.x),thrown.z,Deck3.Z(thrown.y)).add(ground.position);
    fly.rotation.set(thrown.spin,-thrown.spin*.33,thrown.spin*.7);
    shadow.position.copy(fly.position);shadow.position.y=ground.position.y+.012;
    shadow.scale.setScalar(1+thrown.z*.72);shadow.material.opacity=.59/(1+thrown.z*1.6);
   }
   if(light){
    burst.position.set(Deck3.X(light.x),light.z+.13,Deck3.Z(light.y)).add(ground.position);
    burst.intensity=148*(light.left/.19)**2;
   }else burst.intensity=0;
   root.visible=aidTime||toss;
   root.position.z=aidTime?-.108:-.038;
   if(!root.visible)return;
   left.hand.parent.visible=aid.roll.visible=aidTime;
   grenade.visible=toss&&m.toss>S.follow;
   let enter,exit;
   if(toss){
    // Cock back, extend across the body, follow through with an opening grip.
    const t=S.release+S.follow-m.toss,u=ease(.125,.365,t),reach=ease(.13,S.release,t),handback=ease(.38,.55,t);
    enter=ease(0,.145,t);exit=ease(.366,.55,t);
    const curl=.072*Math.sin(u*pi);
    right.pose(.182+.023*enter-.204*u+.129*handback,
      -.325+.284*enter+.057*Math.sin(reach*pi)-.086*u-.275*handback,
      -.315+.022*enter-.211*reach+.14*handback, .1-.85*u+handback*.7,.46*enter-.58*u,-.35+.69*enter-.67*u+curl);
    const fingers=right.hand.getObjectByName('fingers');
    if(fingers)fingers.rotation.y=-1.43*ease(.249,.347,t)+.74*handback;
   }else{
    const t=1-m.wrap/(m.wrapTime||1.65),u=ease(.18,.817,t),a=u*3.82*pi-.26;
    enter=ease(0,.179,t);exit=ease(.836,1,t);
    const show=enter*(1-exit),shift=.019*Math.sin(a)*Math.sin(pi*u);
    left.pose(.096,-.406+.343*show+shift,-.479+.024*Math.sin(pi*t),-.18+.13*Math.cos(a),-.46,-.417-.11*Math.cos(a));
    const fingers=right.hand.getObjectByName('fingers');if(fingers)fingers.rotation.y=0;
    aid.advance(u);
    base.set(.109*Math.cos(a),.075+.051*u,.109*Math.sin(a)).applyQuaternion(aid.tape.quaternion).add(wrist);
    focus.copy(base).applyQuaternion(left.hand.quaternion).add(left.hand.position);
    v.set(.205,-.403,-.286).lerp(focus,show);
    const release=ease(.786,.901,t);
    v.x+=.13*release;v.y-=.042*release;v.z+=.031*release;
    right.pose(v.x,v.y+.02,v.z, .21+.15*Math.cos(a),-.07+.18*Math.sin(a),.3+.17*Math.sin(a));
    aid.roll.rotation.set(.14,-a*2,.93);
   }
   const pull=enter*(1-exit);
   held.position.y-=.273*pull;held.rotation.x-=.88*pull;
   if(pull>.845)held.visible=false;
  }
  hide();return {move,hide};
 }
 return {build};
})();
