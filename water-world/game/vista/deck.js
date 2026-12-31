'use strict';
const Deck3=(()=>{
const T=THREE,Y=Yard,batch=Y.batch,pi=Math.PI,steel=0x42484b,dark=0x1a2226,gray=0x808a8a,cream=0xe4d4ad,ink=0x16191c,red=0xa63b1c,brass=0xf3a42d,lamp=0xffedc6;
const X=x=>(x-720)*.04,Z=z=>(z-1222)*.04;
function build(l,s){
 const b=batch(),{B,D,L,E}=b;
 const paint=[0x2c6368,0x425360,0x526658,0x974727,0x70635b,0x435a70,0x5a8e84,0x2d525f][l.kind];
 B(0,-.155,-23.12,54.9,.31,49.9,0xddd8c7,'floor');
 for(let o of l.blocks){
  if(!Shore.solid(l,o))continue;
  const w=o.w*.04,d=o.h*.04,x=X(o.x)+w/2,z=Z(o.y)+d/2;
  if(o.k===6){
   B(x,.83,z,w,.49,d,0x424642,'paint');
   B(x,2.31,z,w,2.61,d-.08,paint,'crate');B(x,3.69,z,w+.06,.146,d,0x76797b,'brushed');
   for(const side of [-1,1]){
    B(x+side*w*.5,1.967,z,.064,.158,d,0xda9738,'paint');
    B(x+side*w*.5,2.782,z,.08,1.173,d-.36,0x213b44,'glass');
    for(let j=-2;j<=2;j++)B(x+side*(w*.5+.042),2.79,z+j*1.24,.071,1.22,.071,steel);
    for(let j of [-1,1])D(x+.72*side,.58,z+j*d*.31,.493,.21,dark,'anodized',[0,0,Math.PI*.5]);
    B(x,2.723,z+side*d*.5,w-.25,.88,.12,0x344756,'glass');
    B(x,1.344,z+side*d*.5,w-.12,.067,.16,brass);
    for(let j of [-1,1])B(x+.69*j,1.488,z+side*d*.5,.22,.121,.21,0xe64d29,'glow');
   }
   for(let j of [-1,1])L(x+j*.72,.09,z-d*.5,x+j*.72,.09,z+d*.5,.075,steel,'brushed');
  }else if(o.k===4){
   const len=Math.max(w,d),num=Math.ceil(len/2.4);
   for(let j=0;j<=num;j++)D(x+(w>d?len*(j/num-.5):0),.61,z+(w>d?0:len*(j/num-.5)),.049,1.24,steel);
   for(let j of [.49,1.18])L(x-(w>d?w/2:0),j,z-(d>w?d/2:0),x+(w>d?w/2:0),j,z+(d>w?d/2:0),.052,j>1?brass:gray);
   B(x,.085,z,w,.17,d,steel);
  }else if(o.k===0){
   const h=l.lower?5.4:6.75;
   B(x,h/2,z,w,h,d,0xd6c8ac,'wall');
   B(x,1.06,z,w+.012,2.12,d+.012,paint,'wall');
   B(x,2.17,z,w+.024,.086,d+.024,cream);
   B(x,.15,z,w+.044,.3,d+.044,0x6d675b,'rust');
   B(x,h-.34,z,w+.055,.22,d+.055,steel);
   for(const i of [-1,1]){
    const a=x+(w>d?i*(w*.5-.11):0),c=z+(w>d?0:i*(d*.5-.11));
    const ww=w>d?.26:w+.06,dd=w>d?d+.06:.26;
    B(a,2.86,c,ww,5.72,dd,steel,'rust');
    for(let q=0;q<5;q++)B(a,q*.42+.35,c,ww+.01,.19,dd+.01,brass,'paint');
   }
   if(w>d&&w>6){
    for(let i=0;i<Math.floor(w/4);i++){
     const dx=x-w*.5+i*4+2;
     B(dx,4.15,z,3.3,1.46,d+.12,steel);
     for(let q=-2;q<=2;q++)B(dx+q*.61,4.15,z,.54,1.25,d+.13,(i+q)%3?0x516471:0x3e505a,'glass');
    }
   }
  }else if(o.k===5){
   B(x,2.6,z,w,5.2,d,0x797570,'tin');B(x,.4,z,w+.08,.35,d+.08,brass);
  }else if(o.k===2){
   for(let i of [-1,1])for(let j of [-1,1]){
    let a=x+i*w*.248,c=z+j*d*.248,r=Math.min(w,d)*.235;
    D(a,1,c,r,2,i===j?paint:red,'rust');
    for(let h of [.12,.62,1.5,1.96])D(a,h,c,r+.024,.07,steel);
    D(a+r*.6,2.04,c,.088,.08,dark);
   }
  }else{
   const ht=2.55;
   B(x,ht*.5,z,w,ht,d,o.k===3?0x974b2d:paint,'crate');
   for(let a of [-1,1]){
    for(let h of [.1,ht-.11]){
     B(x,h,z+a*d*.5,w,.17,.11,steel);B(x+a*w*.5,h,z,.11,.17,d,steel);
    }
    for(let j of [-1,1])B(x+a*(w*.5-.06),ht*.5,z+j*d*.5,.17,ht,.17,steel);
    for(let j of [-1,-.23,.23,1])D(x+j*w*.37,ht*.5,z+a*(d*.5+.05),.034,ht-.25,gray);
   }
   B(x,1.8,z+d*.5+.08,1.15,.35,.04,0xffffff,Y.label('07  /  '+(o.x|0),'#c7bda7','#262d2f'));
  }
 }
 // Roof ribs and open skylights. The open forecourt looks out over the hull.
 const top=l.lower?5.43:7, end=l.lower?1:-14;
 for(let i=-46;i<=end;i+=5){
  B(0,top,i,54,.48,.2,steel);
  B(0,top-.25,i,54,.08,.38,gray);
  B(0,top+.44,i,54,.24,l.lower?5.1:3.52,0x746a5f,'tin');
  for(let a of [-24,-14,-4,4,14,24])L(a,top-.275,i-2.52,a,top-.275,i+2.52,.044,steel);
 }
 if(!l.lower){
  for(let j of [-1,1]){
   const x=j*8;
   B(x,2.84,-12.54,.12,5.68,.32,steel);

   B(x,3.67,-12.39,.55,.16,.53,steel);
   L(x,.08,-12.26,x,3.51,-12.26,.056,red);
   for(let q=0;q<4;q++)B(x,1+q*.23,-12.22,.18,.068,.15,gray);
   for(let i=0;i<12;i++)B(j*(5.7+i*.44),.03,-11.95,.23,.022,.7,brass,'plain',-.56);
   for(let q=0;q<3;q++){
    const cx=j*(13+q*3.4);
    B(cx,3.65,-12.26,3.3,.116,1.1,0x35424a);
    for(let h of [3.46,3.54])L(cx-1.285,h,-12.33,cx+1.285,h,-12.33,.027,lamp,'glow');
    L(cx-1.23,3.6,-12.22,cx-1.23,4.31,-12.84,.042,dark);
   }
  }
  B(0,6.78,-12.92,55,.41,1.27,steel);
  // Pipework follows the plant's service wall.
  for(let k=0;k<3;k++)L(-26,5.61+k*.3,-12.31,26,5.61+k*.3,-12.31,.103,k===0?red:steel);
 }
 for(let a of [-25,-23,10,23]){
  L(a,top-.78,-47,a,top-.78,end,.11,a===23?red:steel);
 }
 for(let a of [-3.25,3.25]){
  for(let j=0;j<23;j++){
   const v=.07*Math.cos(j);
   B(a,.011,-.62-2*j,.115,.016,1.9+v,brass);
  }
 }
 for(let z of [-1.1,-11.4,-17.8,-32.1,-42.5]){
  B(0,.018,z,50,.022,.44,steel,'plate');
  for(let i=-4;i<5;i++)B(i*.57,.035,z,.28,.009,.42,brass,'plain',.38);
 }
 if(!l.lower){
  B(0,5.39,-12.33,7.35,1.82,.27,0xffffff,Y.label(l.practice?'船厂靶场':s.name,'#254343'));
  B(0,4.41,-12.34,7.55,.14,.41,brass);
  B(0,5,-.32,10,.44,.46,steel);
  for(const x of [-5,5])B(x,2.5,-.32,.38,5,.46,steel);
  B(0,4.6,-.59,4.6,.95,.21,0xffffff,Y.label('码头  ↓','#255747'));
  for(let a of [-1,1]){

   B(a*14,3.63,-12.5,3.8,1.05,.19,0xffffff,Y.label(a===1?'02   →':'←   01','#823e24'));
   for(let j=0;j<3;j++)B(a*(22+j),.122,-10.7,.77,.24,1.62,steel,'wood');
   B(a*23,1.2,-10.98,2.7,1.96,1.45,0xa8764c,'wood');
  }
  const z=Z(137);
  for(let i of [-1,1]){
   for(let j of [0,1]){
    const x=i*(5.68+j*.24);
    L(x,.09,-12.11,x,4.18,-12.11,.067,j?0x9f4b2b:0xa3a7a5,'paint');
    L(x,4.18,-12.11,x,4.53,-12.51,.067,j?0x9f4b2b:0xa3a7a5,'paint');
    for(let k=0;k<6;k++)D(x,.34+.71*k,-12.11,.091,.08,steel,'brushed');
   }
   B(i*5.79,1.77,-11.98,.62,.72,.263,0x776f5f,'paint');
   B(i*5.79,1.84,-11.83,.38,.23,.043,0x161f21);
   B(i*5.79,1.84,-11.8,.21,.056,.032,0xff8f25,'glow');
   B(i*5.1,3.19,-12.12,.29,.72,.13,0x161f21,'paint');

   B(i*5.1,3.63,-12.02,.46,.076,.417,steel);
  }
  B(0,.48,z,2.2,.95,.91,steel,'plate');B(0,1.26,z,1.1,.64,.4,dark);B(0,1.3,z+.21,.95,.46,.03,l.secured?0x62ed97:0xfdc065,'glow');
  L(.88,1,z,.88,2.35,z,.029,dark);
  B(0,3.78,-46,4.06,1.03,.14,0xffffff,Y.label('港务电台'));
 }
 const x=X(l.lever.x),z=Z(l.lever.y);
 B(x,1.15,z,1.23,2.3,.88,steel,'plate');
 B(x,1.65,z+.46,.83,.36,.07,l.power?0x55eeac:brass,'glow');
 B(x,1.14,z+.5,.55,.13,.12,red);
 const u=X(l.lift.x),v=Z(l.lift.y);
 B(u,.06,v,3.1,.12,2.6,steel,'plate');
 for(let i of [-1,1]){
  B(u+1.44*i,1.63,v,.14,3.28,.19,brass);
  B(u+1.44*i,.55,v,.08,1.1,2.4,steel);
 }
 B(u,3.17,v,3,.69,.15,0xffffff,Y.label(l.lower?'↑   上层':'↓   货梯'));
 for(let h of l.hazards||[]){
  const x=X(h.x),z=Z(h.y);
  B(x,.036,z,3.7,.06,3.7,0x716c63,'plate');
  for(let a of [-1,1]){
   B(x,.067,z+a*1.77,3.7,.012,.131,l.power?gray:brass,'paint');
   B(x+1.77*a,.067,z,.131,.012,3.7,l.power?gray:brass,'paint');
   L(x-1.62,.111,z+a*1.47,x+1.63,.111,z+a*1.47,.053,0x1d2223,'rubber');
   for(let k=0;k<7;k++)B(x-1.5+.5*k,.082,z+a*1.77,.23,.012,.133,ink,'plain',.32);
  }
  for(let k=-5;k<=5;k++)B(x+k*.27,.067,z,.034,.017,2.39,ink);
 }
 if(l.rail){
  const a=X(l.rail.x),v=Z(l.rail.y);
  for(let i of [-1,1]){
   B(a+1.34*i,1.74,v,.154,3.41,.32,0x704f32,'paint');
   B(a+1.34*i,2.51,v+.185,.081,.45,.114,l.station==null||l.power?0x64eab5:0xe26125,'glow');
   L(a+i*1.14,.855,v+.23,a+i*1.14,.855,v+1.31,.047,brass,'brushed');
   D(a+i*1.14,.45,v+1.31,.049,.86,steel,'brushed');
  }
  B(a,2.973,v,3.32,.75,.34,0xffffff,Y.label(l.station==null?'货运站':l.rail.name,'#153b43'));
  B(a,1.28,v,2.48,2.56,.153,0x2b3437,'tin');
  for(let i of [-1,1])B(a+i*.6,1.668,v+.084,.714,.625,.074,0x17232d,'glass');
  B(a,.045,v+.67,2.54,.082,1.361,0x8c8276,'plate');
 }
 if(l.station!=null){
  const line=Math.floor(l.station/5);
  const col=[0xeda245,0x4c9bbe,0x9bc1a2,0xd1663f][Math.floor(l.station/5)];
  for(let i of [-1,1]){
   for(let j=0;j<8;j++){
    const z=-42+j*5.18;
    B(i*6.4,5.07,z,1.13,.48,5.18,col,'paint');
    for(let side of [-1,1])L(i*6.4+side*.159,4.79,z-2.08,i*6.4+side*.159,4.79,z+2.08,.048,0xfef2cc,'glow');
    if(j===0||j===6){
     B(i*5.32,3.705,z,4.47,.911,.166,0xffffff,Y.label((j===0?'0'+(l.station%5+1)+'   ':'←   ')+Shore.stops[l.station],'#173545'));
     for(let k of [-1,1])L(i*5.32+k*1.44,4.15,z,i*5.32+k*1.44,5.36,z,.04,dark);
     B(i*5.32,3.222,z,4.47,.065,.18,col,'paint');
    }
   }
   B(i*9,4.1,-45.94,14,.57,.259,col,'paint');
   const t=i*(l.flip?-1:1),a=t*(i===-1?10.1:11);
   for(let u of [-.81,.81])B(a+u,.034,-22,.091,.092,39.66,steel,'brushed');
   for(let j=0;j<39;j++)B(a,.02,-3-j,2.74,.044,.23,0x6d5a4a,'wood');
   for(let j=0;j<6;j++){
    const z=-9-j*6.6;
    B(i*25.61,2.65,z,.48,5.2,1.11,0x707879,'plate');
    for(let u of [0,1,2])B(i*25.32,.86+u*.42,z,.11,.23,1.12,col,'paint');
    if(line===0){
     B(i*17,4.72,z,11,.38,.43,0xb9662e,'paint');
     B(i*16,4.4,z,1.66,.39,.77,dark,'plate');
     for(let w of [-.3,.3])L(i*16+w,4.3,z,i*16,2.81,z,.036,steel);
     D(i*16,2.78,z,.113,.33,col);
    }else if(line===1){
     B(i*23.72,3.62,z,2.87,.139,5.85,0xcc782a,'paint');
     for(let c=0;c<3;c++)B(i*23.72,4.16,z-1.68+1.68*c,2.1,1,1.55,0x986749,'wood');
     B(i*22.42,4.2,z-2.98,.13,1.88,.144,steel,'brushed');
    }else if(line===2){
     for(let q=0;q<3;q++)B(i*24.88,2.77+q*.59,z,1.34,.42,3.61,steel,'plate');
     L(i*23.61,3.42,z,i*23.61,3.42,z+3.6,.34,red,'paint');
     L(i*23.61,3.42,z,i*23.61,4.67,z,.34,red,'paint');
    }else{
     for(let q=0;q<3;q++)L(i*24.81,.86+.79*q,z-3.32,i*24.81,.86+.79*q,z+3.32,.336,q===1?col:steel,'paint');
     L(i*24.81,.86,z-.14,i*24.81,.86,z+.14,.395,gray,'brushed');
    }
   }
   for(let j=0;j<22;j++)B(i*5.68,.047,-3-j*1.93,.34,.028,1.67,col,'paint');
   for(let j=0;j<7;j++)L(i*3.19,4.68,-3-j*6.1,i*3.19,5.21,-6-j*6.1,.04,steel);
   L(i*3.19,4.68,-3,i*3.19,4.68,-45,.064,steel,'brushed');
  }
 }
 const root=b.end();
 Foundry.install(root,l,top);
 if(l.lower){
  for(const [i,h] of l.hazards.entries()){
   const wires=Y.batch();
   for(let k=-1;k<=1;k++)for(let j=0;j<19;j++){
    const v=j=>[j*.145-1.38,.15+.51*Math.sin(j*pi/19)*(.68+.24*Math.sin(17*j+3*k+i)),k*.87+.131*Math.cos(13*j)];
    wires.L(...v(j),...v(j+1),.009,0xcfeeff,'glow');
   }
   const e=wires.end(root);e.position.set(X(h.x),.07,Z(h.y));e.name='wire'+i;
  }
  if(l.rule===0&&!l.power){
   const pool=new T.Mesh(new T.PlaneGeometry(51,43),new T.MeshStandardMaterial({roughness:.18,metalness:.56,color:0x31535d,transparent:true,opacity:.56,normalMap:Y.mats.brushed.normalMap,depthWrite:false}));
   pool.rotation.x=-pi/2;pool.position.set(0,.069,-23);pool.name='standingWater';root.add(pool);
  }
 }
 for(const o of l.blocks){
  if(!Shore.solid(l,o))continue;
  const x=X(o.x+o.w*.5),z=Z(o.y+o.h*.5),w=o.w*.04,d=o.h*.04;
  Finish.shadow(root,x,.009,z,w*1.26+2.6,d*1.26+2.4);
 }
 if(!l.lower)for(const a of [-1,1]){
  for(let j=0;j<3;j++){
   const x=a*(6.15+j*.71);
   Finish.put(root,'drum',x,.04,-10.77+.24*Math.sin(j),1.03,.7*j);Finish.shadow(root,x,.05,-10.77+.24*Math.sin(j),1.4,1.4);
  }
  Finish.put(root,'box',a*9,.014,-11.22,1.34,a*1.56);
  Finish.put(root,'can',a*9.44,.598,-11.18,1.16,-.44);
 }
 return root;
}
const gear=Finish.stuff,human=Patrol.make,gun=Arms.create;
return {build,human,gear,gun,X,Z};
})();
