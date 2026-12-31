'use strict';
// All dimensions in metres. Static parts are batched by finish in local coordinates.
const Yard=(()=>{
const T=THREE,V=(...p)=>new T.Vector3(...p),pi=Math.PI;
const box=new T.BoxGeometry(1,1,1),pipe=new T.CylinderGeometry(1,1,1,16),cone=new T.CylinderGeometry(.15,1,1,7),ball=new T.SphereGeometry(1,16,12),rock=new T.DodecahedronGeometry(1,0);
const plain=new T.MeshLambertMaterial({vertexColors:true});
const mats={plain,glow:new T.MeshBasicMaterial({vertexColors:true})},loader=new T.TextureLoader();
const maps={wall:'concrete_wall_004',floor:'concrete_floor_02',rust:'rusty_metal',plate:'metal_plate',stone:'rock_face_03',wood:'weathered_planks',tin:'corrugated_iron'};
// One facade sheet shared by the distant flooded buildings. Keep the skyline
// in the same vertex batches even on devices without high quality shadows.
function facade(){
 const sheet=document.createElement('canvas');sheet.width=384;sheet.height=768;
 const g=sheet.getContext('2d'),roll=Raid.random(6381);
 g.fillStyle='#73787a';g.fillRect(0,0,384,768);
 for(let i=0;i<12;i++){
  const x=i*32;
  g.fillStyle='rgba(0,0,0,'+(roll()*.26)+')';g.fillRect(x,0,32,768);
  g.fillStyle='#d7d8d2';g.fillRect(x,0,3,768);
  for(let j=0;j<16;j++){
   const y=j*48;
   g.fillStyle='#353c42';g.fillRect(x+3,y,29,40);
   const glass=g.createLinearGradient(x,y,x+10,y+36);
   const lit=roll()>.975;
   glass.addColorStop(0,lit?'#d09560':roll()<.6?'#617582':'#758590');
   glass.addColorStop(1,lit?'#ffe7a7':'#1d2d37');
   g.fillStyle=glass;g.fillRect(x+5,y+6,25,27);
   g.fillStyle='#0a111730';g.fillRect(x+5,y+6,25,27*roll());
   g.fillStyle='#bcc0bc';g.fillRect(x+3,y+41,29,3);
  }
 }
 const t=new T.CanvasTexture(sheet);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;
 mats.facade=new T.MeshLambertMaterial({vertexColors:true,map:t});
}
function textures(){
 if(mats.wall)return;
 facade();
 for(let [k,id] of Object.entries(maps)){
  const tex=loader.load(mediaURL('vista/'+id+'.webp'));
  tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;tex.colorSpace=T.SRGBColorSpace;
  mats[k]=new T.MeshLambertMaterial({vertexColors:true,map:tex});
 }
}
const signs=new Map();
function label(text,bg='#183033',fg='#ece6cf'){
 const key=text+bg+fg;if(signs.has(key))return key;
 const c=document.createElement('canvas');c.width=1024;c.height=256;
 const g=c.getContext('2d');g.scale(2,2);g.fillStyle=bg;g.fillRect(0,0,512,128);g.strokeStyle=fg;g.lineWidth=3;g.strokeRect(6,6,500,116);
 g.fillStyle=fg;g.textBaseline='middle';g.textAlign='center';g.font='900 76px "Deck", sans-serif';g.fillText(text,256,67,475);
 const patina=Raid.random(text.length*28+831);
 const mask=g.createLinearGradient(0,0,15,128);
 mask.addColorStop(0,'#03090db8');mask.addColorStop(.36,'#0b171900');mask.addColorStop(.7,'#75604d0d');mask.addColorStop(1,'#070c1859');
 g.fillStyle=mask;g.fillRect(0,0,512,128);
 for(let j=0;j<4800;j++){
  g.fillStyle=j%4?'#130d082d':'#fffadc27';
  g.fillRect(patina()*512,patina()*128,patina()*1.22,.3+patina()**22*8);
 }
 for(let a of [14,498])for(let v of [14,114]){
  g.fillStyle='#0a1318';g.beginPath();g.arc(a,v,3.4,0,2*pi);g.fill();
  g.fillStyle='#c0bcb4';g.fillRect(a-2,v-3,4,3);
 }
 let tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 const mat=new T.MeshBasicMaterial({map:tex});signs.set(key,mat);mats[key]=mat;return key;
}
const C=new T.Color(),q=new T.Quaternion(),v=V(),n=V(),up=V(0,1,0),rot=new T.Euler();
function batch(){
 const batches={};
 function part(geo,x,y,z,w,h,d,c,mat='plain',turn){
  let {a,b,u,col,ii}=batches[mat]??={a:[],b:[],u:[],col:[],ii:[]};
  const {position:p,normal,uv}=geo.attributes,start=a.length/3;
  if(turn?.isQuaternion)q.copy(turn);else if(Array.isArray(turn))q.setFromEuler(rot.set(...turn));else q.setFromAxisAngle(up,turn||0);
  C.set(c);let k=({facade:1.8,wall:1.72,floor:1.82,wood:1.52,rust:1.75,tin:1.59,stone:1.57,plate:1.67})[mat]||1;
  const repeat=({anodized:.29,brushed:.39,cloth:.24,rubber:.123,paint:1.72,enamel:2.62,crate:5,wall:5,floor:6,rust:4,wood:2.25,tin:4.5,stone:14,plate:2})[mat];
  for(let j=0;j<p.count;j++){
   v.fromBufferAttribute(p,j);v.x*=w;v.y*=h;v.z*=d;v.applyQuaternion(q);
   a.push(v.x+x,v.y+y,v.z+z);
   n.fromBufferAttribute(normal,j);
   let sx=Math.abs(n.x)>.7?d:w,sy=Math.abs(n.y)>.7?d:h;
   n.set(n.x/w,n.y/h,n.z/d).normalize().applyQuaternion(q);
   b.push(n.x,n.y,n.z);
   let shade=k*(1-(n.y<-.45?.35:0))*(geo===box&&p.getY(j)<0&&Math.abs(n.y)<.1?.8:1);
   col.push(C.r*shade,C.g*shade,C.b*shade);
   if(mat==='facade')u.push(uv.getX(j)*sx/27,uv.getY(j)*sy/53);
   else if(repeat && geo!==box && geo!==pipe && geo!==ball)u.push(uv.getX(j)*Math.max(.31,sx/repeat)+x*.4,uv.getY(j)*Math.max(.31,sy/repeat)+z*.61);
   else if(repeat)u.push(uv.getX(j)*sx/repeat+x*.4,uv.getY(j)*sy/repeat+z*.61);
   else u.push(uv.getX(j),uv.getY(j));
  }
  if(geo.index)for(const j of geo.index.array)ii.push(start+j);
  else for(let j=0;j<p.count;j++)ii.push(start+j);
 }
 const B=(...args)=>part(box,...args),D=(x,y,z,r,h,c,mat='plain',tr)=>part(pipe,x,y,z,r,h,r,c,mat,tr),
 E=(...args)=>part(ball,...args),L=(x,y,z,x2,y2,z2,r,c,mat='plain')=>{
  const vec=V(x2-x,y2-y,z2-z),h=vec.length();
  if(h>.00001)D((x+x2)/2,(y+y2)/2,(z+z2)/2,r,h,c,mat,new T.Quaternion().setFromUnitVectors(up,vec.normalize()));
 };
 function end(parent){
  const group=new T.Group();
  for(let [key,{a,b,u,col,ii}] of Object.entries(batches)){
   const g=new T.BufferGeometry();
   for(let [k,v,s] of [['position',a,3],['normal',b,3],['uv',u,2],['color',col,3]])g.setAttribute(k,new T.Float32BufferAttribute(v,s));
   g.setIndex(ii);g.computeBoundingSphere();
   const mesh=new T.Mesh(g,mats[key]);mesh.castShadow=mesh.receiveShadow=key!=='glow';group.add(mesh);
  }
  parent?.add(group);return group;
 }
 return {B,D,E,L,part,end};
}
const steel=0x40494b,dark=0x20282b,gray=0x89908d,brass=0xe09c39,white=0xe1dac5,red=0xc44922,light=0xffedc3,blue=0x396474;
function fixings(b,x,y,z){
 const {B,D}=b;D(x,y+.26,z,.16,.52,dark);D(x,y+.51,z,.21,.07,brass);
 B(x,y+.1,z,.56,.2,.56,steel);
}
function crane(b,x,y,z,s,hand=1){
 const {B,D,L}=b,a=hand*s;
 B(x,y+1*s,z,5*s,2*s,5*s,steel,'rust');D(x,y+2.4*s,z,2*s,1.25*s,brass);
 for(let i of [-1,1])for(let j of [-1,1])L(x+1.6*i*s,y+2.5*s,z+1.6*s*j,x+.92*i*s,y+11*s,z+j*s,.22*s,red);
 for(let j of [-1,1]){
  for(let i=0;i<4;i++)L(x-1.5*s,y+(3+i*2)*s,z+1.2*j*s,x+1.5*s,y+(5+i*2)*s,z+1.2*j*s,.12*s,brass);
  for(let k=0;k<2;k++)L(x-3*a,y+(10+2*k)*s,z+j*s,x+16*a,y+(17+k)*s,z+.56*s*j,.17*s,brass);
  for(let i=0;i<9;i++){
   const u=i/9,v=(i+1)/9;
   L(x+(-3+19*u)*a,y+(10+7*u+(i%2)*(2-u))*s,z+j*s*(1-.44*u),x+(-3+19*v)*a,y+(10+7*v+(1-i%2)*(2-v))*s,z+j*s*(1-.44*v),.085*s,red);
  }
 }
 B(x-2*a,y+10*s,z,6*s,1.5*s,3.6*s,red,'rust');B(x+.55*a,y+12*s,z+1.45*s,2*s,2.1*s,1.9*s,brass);
 B(x+.55*a,y+12.35*s,z+2.43*s,1.76*s,1.04*s,.08*s,0x243641);
 for(let i of [-1,1])L(x+16*a,y+17*s,z+i*.45*s,x+16*a,y+9*s,z,.055*s,dark);
 D(x+16*a,y+8.85*s,z,.29*s,.6*s,brass);
 L(x-4*a,y+10*s,z,x-2*a,y+18*s,z,.18*s,red);
 L(x-2*a,y+18*s,z,x+16*a,y+17*s,z,.08*s,dark);
 D(x-2*a,y+18*s,z,.16*s,.23*s,0xff582e,'glow');
}
function tank(b,x,y,z,r,h){
 const {D,B}=b;
 D(x,y+h/2,z,r,h,0xd9c9a4,'tin');D(x,y+h*.76,z,r+.1,h*.12,red);
 for(let i of [0,.45,1])D(x,y+i*h,z,r+.12,.16,steel);
 D(x,y+h+.26,z,r*.24,.55,dark);
 for(let i of [-1,1])B(x+i*.4,y+h*.5,z+r+.1,.06,h+.7,.08,steel);
 for(let i=0;i<=h;i+=.47)B(x,y+i,z+r+.1,.8,.054,.06,steel);
}
function tower(b,x,y,z,s){
 const {D,L,E}=b;
 for(let j of [-1,1])L(x+j*s,y,z,x,y+16*s,z,.12*s,white);
 D(x,y+9*s,z,.13*s,18*s,red);D(x,y+18*s,z,.18*s,.25*s,0xff4336,'glow');
 for(let i=0;i<6;i++)L(x-s*(1-i/7),y+i*2*s,z,x+s*(1-i/7),y+(i*2+2)*s,z,.1*s,red);
 E(x,y+11*s,z,1.3*s,1.3*s,.48*s,white);
}
function port(b,s,x,z,near=true,interior=false){
 const {B,D,L}=b,k=s.theme??(s.id===2?6:s.area),tint=[0x346164,0xa14327,0x6c7660,0xa65a2c,0x345570,0x8f4d2d,0xe7d5ae,0x57616a][k],deck=2.4;
 B(x,.65,z-34,57,3.5,51.5,0xb3aca4,near?'wall':'plain');
 B(x,2.25,z-8.35,57,.25,.35,0x32373b);
 if(near){
  B(x,.24,z-8.225,57,.73,.076,0x465044,'wall');
  for(let k of [-1,1]){
   for(let i=0;i<5;i++){
    const a=x+k*(4.1+i*4.71);
    B(a,1.67,z-8.014,3.9,.23,.134,0xb2823d,'paint');
    D(a,2.66,z-8.99,.059,.52,gray,'brushed');
    L(a,2.92,z-8.99,a+k*4.65,2.92,z-8.99,.044,gray,'brushed');
   }
   L(x+k*2.55,.28,z-7.85,x+k*2.55,2.46,z-7.85,.07,white,'paint');
   L(x+k*3.34,.28,z-7.85,x+k*3.34,2.46,z-7.85,.07,white,'paint');
   for(let j=0;j<7;j++)L(x+k*2.55,.37+j*.332,z-7.85,x+k*3.34,.37+j*.332,z-7.85,.058,white,'paint');
  }
 }
 if(!interior){
  B(x,6.4,z-40,54,8,38,tint,near?'tin':'plain');
  B(x,5.1,z-20.98,10,5.4,.12,0x1a2021);
  B(x,4,z-16,23,3.2,10,tint,near?'tin':'plain');
  B(x,4.32,z-10.98,9.4,3.9,.16,0x16222a);
  B(x,6.12,z-11,11,.35,.72,brass,near?'rust':'plain');
  B(x,10.65,z-40,55.3,.54,40,steel,near?'tin':'plain');
  for(let a of [-1,1]){
   B(x+a*15,8.5,z-20.92,18,1.65,.21,0x1d2f39);
   if(near)for(let q=0;q<7;q++)B(x+a*(7+q*2.68),8.5,z-20.77,.14,1.74,.18,gray);
  }
  for(let i=-1;i<=1;i++)B(x+i*12,11.6,z-44,9,1.5,26,steel);
  if(near){
   Wharf.hanging(b,x,z,s.id);
   B(x,8.7,z-20.8,12,3.05,.22,0xffffff,label(s.name));
   // Doors, guide tracks, conduit, roof ventilators and gooseneck lamps.
   B(x,4.16,z-10.85,8.95,3.5,.14,0x555d61,'tin');
   for(let j=0;j<18;j++)B(x,2.59+.185*j,z-10.769,9,.022,.04,dark);
   B(x,5.93,z-10.85,10.6,.11,.65,steel,'plate');
   for(const d of [-1,1]){
    B(x+d*11,4,z-10.92,.32,3.35,.33,steel,'rust');
    B(x+d*8.5,4,z-10.87,1.31,2.82,.22,steel,'paint');
    B(x+d*8.5,4.56,z-10.73,.96,.52,.08,0xffcf86,'glow');
    B(x+d*8.5,5.62,z-10.65,1.85,.23,1.18,gray,'rust');
    B(x+d*18,7.38,z-20.73,17,.16,.25,dark);
    B(x+d*18,9.54,z-20.73,17,.22,.48,steel,'rust');
    for(let j=0;j<13;j++){
     const u=x+d*(6.94+j*1.46);
     B(u,8.52,z-20.774,1.32,1.37,.048,j%7?0x576772:0x957b54,j%7?'glass':'glow');
    }
    for(let j=0;j<3;j++){
     const a=x+d*(9+j*7.4);
     B(a,12.28,z-28,3.81,2.63,4,0x9c9d93,'wall');
     B(a,12.77,z-25.94,3.15,1.03,.1,0x202c31);
     for(let k=0;k<5;k++)B(a,12.39+.19*k,z-25.83,3.14,.048,.25,gray);
    }
    for(let j=0;j<2;j++)D(x+d*(25+j*.44),6.78,z-20.48,.15,8.9,j?gray:0xbe6638,'rust');
   }
   for(let i=-1;i<2;i++){
    L(x+i*4.7,10.3,z-20.4,x+i*4.7,10.95,z-19.3,.073,dark);
    B(x+i*4.7,10.94,z-19.4,1.35,.16,.68,dark);
    B(x+i*4.7,10.81,z-19.4,1.22,.082,.56,light,'glow');
   }
   for(let j=-3;j<=3;j++)if(j)B(x+j*8,6.2,z-20.62,.23,7.9,.66,steel);
   for(let j of [-1,1]){
    B(x+j*4.7,4.4,z-10.82,.27,4.05,.32,brass);
    B(x+j*4.7,6.53,z-10.8,.5,.34,.4,0xffb25b,'glow');
   }
  }
 }
 if(k<2||k===4||k===7)crane(b,x-22,deck,z-17,k===1?1.9:1.55,1);
 if(k===5||k===6||k===2)tower(b,x+14,deck+7.8,z-42,1.45);
 if(k===3||k===0||k===6){
  for(let j=0;j<2;j++)tank(b,x+16+j*7,deck,z-15,3.22,k===3?14:6.4);
 }
 if(k===6){B(x,12,z-20,5,1.25,.3,0xe64f40);B(x,12,z-20,1.26,5,.3,0xe64f40);}
 if(!near)return;
 for(let i=-4;i<=4;i++){
  const a=x+i*6.5;B(a,1.03,z-8.1,.71,2.2,.64,dark);fixings(b,a,deck,z-9.1);
  if(i)B(a+2.5,1.9,z-8.16,2.9,.39,.31,brass);
 }
 for(let side of [-1,1]){
  L(x+side*26,deck,z-11,x+side*26,11,z-11,.13,steel);
  B(x+side*26,11,z-11,.75,.22,.7,light,'glow');
  B(x+side*26,11.2,z-11,.97,.18,.91,steel,'plate');
  for(let j=0;j<4;j++){
   const a=x+side*(6.49+j*6.5);
   B(a,1.2,z-7.78,.89,2.3,.51,0x282c2d,'rubber');
   B(a,1.86,z-7.528,.82,.4,.055,0xcda855,'paint');
   for(let k=-1;k<=1;k++)B(a+.24*k,.92,z-7.48,.12,1.48,.11,0x121919,'rubber');
   B(a,2.44,z-8.58,1.1,.065,.7,gray,'plate');
  }
 }
}
function reef(b,o,x,z,snow,near){
 let rng=(o.x*8931+o.y*43)|0;
 const roll=()=>((rng=Math.imul(1664525,rng)+1013904223>>>0)/4294967296);
 const s=o.size*.2;
 for(let i=0;i<(near?11:4);i++){
  let a=roll()*6.28,d=i?s*.63:0,w=i?s*(.17+roll()*.41):s*.84,h=i?s*(.35+.58*roll()):s*(.7+roll()*.95),X=x+d*Math.cos(a),Z=z+d*Math.sin(a);
  const stone=Wharf.crags[near?i%4:4];
  const color=snow?0xdce8ea:[0x7f7a70,0x69655e,0x656059,0x817668][i%4];
  b.part(stone,X,-.9,Z,w,h,w*.91,color,near?'stone':'plain',[roll()*.37,roll()*5,.17]);
  if(i===0&&!snow&&near)for(let j=0;j<8;j++){
    const tx=X+(roll()-.5)*w,tz=Z+(roll()-.5)*w,ht=2.6+roll()*6;
    const tree=Raid.random(((X*144+Z*1388)|0)+j);
    Wharf.pine(b,tx,h*.6-.8,tz,ht+Math.min(h*.315,6),tree);
  }
 }
 if(o.k===4||o.k===6)tower(b,x,s*.74,z,.83);
}
function vessel(type=0,mine=false){return Ship.vessel(type,mine);}
return {batch,box,cone,ball,rock,pipe,plain,mats,textures,label,port,crane,tower,tank,vessel,reef,fixings};
})();
