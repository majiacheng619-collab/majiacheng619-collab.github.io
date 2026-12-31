'use strict';
// The ceiling fixtures and floor light falloff use the same local coordinates.
// Static illumination is evaluated per fragment, without a shadow map per fixture.
const Foundry=(()=>{
 const T=THREE,Y=Yard,pi=Math.PI,iron=0x313a40,alloy=0x99a3a3,amber=0xffbf68;
 const matCache=new Map(),axis=[-20,-10,0,10,20];
 const halo=(()=>{
  const c=document.createElement('canvas');c.width=c.height=128;
  const ctx=c.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64);
  for(let [t,a] of [[0,.96],[.094,.6],[.22,.24],[.45,.08],[1,0]])g.addColorStop(t,'rgba(255,225,166,'+a+')');
  ctx.fillStyle=g;ctx.fillRect(0,0,128,128);
  return new T.SpriteMaterial({map:new T.CanvasTexture(c),opacity:.58,depthWrite:false,blending:T.AdditiveBlending});
 })();
 function light(root,x,y,z,size=2.1){
  const glow=new T.Sprite(halo);glow.position.set(x,y,z);glow.scale.set(size,size,1);glow.userData.keep=true;root.add(glow);
 }
 function shade(source,lower){
  const key=source.uuid+lower;
  if(matCache.has(key))return matCache.get(key);
  const material=source.clone();
  material.customProgramCacheKey=()=>key;
  material.onBeforeCompile=s=>{
   source.onBeforeCompile(s);
   s.uniforms.salvageRust={value:Y.mats.rust.map};
   s.vertexShader='varying vec3 bayPoint;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nbayPoint=position;');
   s.fragmentShader='varying vec3 bayPoint;uniform sampler2D salvageRust;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 p=bayPoint;
    vec2 d=mod(p.xz+vec2(5.,50.),10.)-5.;
    float indoor=1.-smoothstep(-14.,-10.,p.z);
    ${lower?'indoor=1.;':''}
    float pool=exp(-.103*dot(d,d))*indoor;
    vec3 depotWear=texture2D(salvageRust,(p.xz+vec2(p.y,p.y*.75))*.096).rgb;
    float stain=smoothstep(.026,.34,depotWear.g+depotWear.r*.23);
    float base=mix(.61,1.,smoothstep(.02,.94,p.y));
    vec3 ambient=mix(vec3(.93,1.,1.04),vec3(.56,.67,.79),indoor);
    outgoingLight*=mix(.74,1.07,stain)*ambient;
    outgoingLight+=pool*vec3(.88,.555,.218)*diffuseColor.rgb;
    ${source===Y.mats.floor?`
     vec3 localEye=mat3(viewMatrix)*vec3(0.,1.,0.);
     float angle=clamp(dot(normalize(vViewPosition),localEye),0.,1.);
     float wet=pow(1.-angle,3.)*smoothstep(.012,.21,depotWear.r);
     vec3 reflectedRay=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
     vec2 hit=p.xz+reflectedRay.xz*(${lower?'4.35':'5.88'}/max(.16,reflectedRay.y));
     vec2 delta=mod(hit+vec2(5.,50.),10.)-5.;
     float shine=exp(-.64*dot(delta,delta))*(1.-smoothstep(-15.,${lower?'1.':'-11.'},hit.y));
     outgoingLight+=wet*(vec3(.095,.128,.156)+shine*vec3(.98,.63,.28));
     outgoingLight*=.74+.31*stain;
    `:`outgoingLight*=base;`}
    #include <opaque_fragment>`);
  };
  matCache.set(key,material);
  return material;
 }
 function install(root,l,top){
  for(let m of root.children){
   if(m.isMesh&&m.material!==Y.mats.glow&&!m.material.isMeshBasicMaterial)m.material=shade(m.material,!!l.lower);
  }
  const b=Finish.kit(),{D,L,R,B,E,ring}=b;
  const shadeProfile=new T.LatheGeometry([[.085,.268],[.13,.25],[.156,.182],[.311,.08],[.336,.024],[.337,0],[.327,-.006],[.304,.049],[.124,.161],[.083,.17]].map(a=>new T.Vector2(...a)),18);
  for(let row=0;row<(l.lower?5:4);row++){
   const z=-45+row*10;
   for(const x of axis){
    const y=top-1.21;
    D(x,top-.54,z,.021,.79,iron);
    D(x,y+.351,z,.117,.245,iron,'anodized');
    for(let j=0;j<3;j++)D(x,y+.29+j*.062,z,.132,.022,alloy,'brushed');
    b.part(shadeProfile,x,y,z,1,1,1,0x53635e,'enamel');
    D(x,y-.008,z,.34,.037,alloy,'brushed');
    E(x,y-.02,z,.286,.085,.286,0xffefc4,'glow');
    light(root,x,y-.117,z,3.8);
    for(let j=-1;j<=1;j++)L(x-.23,y-.09,z+.129*j,x+.23,y-.09,z+.129*j,.007,iron);
   }
   for(let s of [-1,1]){
    // Suspended wiring sags between trusses.
    for(let j=0;j<12;j++){
     const p=t=>[s*(.1+t*.821),top-.42-.46*Math.sin(pi*t/12),z-.11];
     L(...p(j),...p(j+1),.023,0x1c2022);
    }
    for(let k=0;k<5;k++){
     const x=s*(k*5+2);
     L(x,top-.32,z,x+2.5*s,top-1.15,z,.043,iron);
     L(x+2.5*s,top-1.15,z,x+5*s,top-.32,z,.043,iron);
    }
   }
   L(-26,top-1.16,z,26,top-1.16,z,.052,iron);
  }
  if(!l.lower)for(let side of [-1,1]){
   for(let x of [5.1,8,14.45]){
    x*=side;const y=3.31,z=-12.037;
    R(x,y,z-.168,.29,.612,.118,.052,iron);
    D(x,y,z,.105,.385,0xffd483,'glow');
    for(let i of [-1,1])D(x,y+i*.199,z,.137,.061,iron,'brushed');
    for(let i=0;i<5;i++){
     const a=i*pi*.4;
     D(x+.118*Math.sin(a),y,z+.118*Math.cos(a),.009,.39,iron);
    }
    light(root,x,y,z+.14,2.1);
   }
   for(let i=0;i<5;i++){
    const x=side*(3.41+i*1.64);
    D(x,.066,-12.06,.11,.119,alloy);
    for(let h of [5.66,5.91,6.214])L(x-.045,h,-12.31,x+.045,h,-12.31,.139,0x8b9497,'brushed');
   }
  }
  // Shipping container corner castings, embossed edges, door latches and hinge plates.
  for(let o of l.blocks){
   if(o.k!==1&&o.k!==3)continue;
   const w=o.w*.04,d=o.h*.04,x=Deck3.X(o.x)+w/2,z=Deck3.Z(o.y)+d/2;
   for(let side of [-1,1]){
    const a=z+side*(d/2+.076);
    B(x,1.27,a,.042,2.31,.03,0x121819);
    for(let s of [-1,1]){
     const u=x+s*(w/2-.092);
     for(let h of [.11,2.44]){
      R(u,h,a,.192,.198,.103,.028,0x835336,'rust');
      R(u,h,a+.057*side,.063,.096,.024,.011,0x141414);
     }
     for(let h of [.39,1.19,2.13]){
      B(u-s*.127,h,a,.218,.091,.08,alloy,'brushed');
      D(u-s*.079,h,a+.045*side,.037,.167,iron);
     }
     for(let f of [.09,.37]){
      let dx=x+s*f*w;
      for(let h of [.24,1.48,2.28])B(dx,h,a,.148,.113,.084,0x636359,'brushed');
      L(dx,.946,a,dx-s*.32,.893,a+.074*side,.024,alloy,'brushed');
     }
    }
   }
  }
  b.end(root);
 }
 return {install};
})();
