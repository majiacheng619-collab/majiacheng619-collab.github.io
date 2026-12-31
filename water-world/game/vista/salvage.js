'use strict';
// Markings are printed on the geometry. Casework, pins, lenses and hands
// retain their own profiles when turned over or seen inside an open locker.
const Salvage=(()=>{
 const T=THREE,pi=Math.PI,tau=2*pi,front=[pi/2,0,0],side=[0,0,pi/2];
 const steel=0x869297,bright=0xbfc6c5,coal=0x1c2226,rubber=0x191e21,brass=0xad804c;
 const printed=new Map(),cylinder=new T.CylinderGeometry(1,1,1,72);
 const disc=(b,x,y,z,r,h,c,mat='brushed',rot=front)=>b.part(cylinder,x,y,z,r,h,r,c,mat,rot);
 function materials(){
  if(Yard.mats.bronze)return;
  for(const [id,metalness,roughness,intensity] of [['bronze',.88,.38,1.4],['castgold',.91,.32,1.65],['machined',.8,.265,1.65],['lacquer',.55,.21,1.4]]){
   Yard.mats[id]=new T.MeshStandardMaterial({vertexColors:true,metalness,roughness,envMapIntensity:intensity});
   if(id==='bronze')Object.assign(Yard.mats[id],{normalMap:Yard.mats.brushed.normalMap,
    normalScale:new T.Vector2(.115,.115),roughnessMap:Yard.mats.brushed.roughnessMap,roughness:.565});
  }
 }
 function print(root,id,w,h,x,y,z,rx,ry,make,transparent=false,circle=false){
  if(!printed.has(id)){
   const c=document.createElement('canvas');
   c.width=768;c.height=Math.round(768*h/w);
   const ctx=c.getContext('2d');
   ctx.textAlign='center';ctx.textBaseline='middle';
   make(ctx,c.width,c.height);
   const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
   printed.set(id,new T.MeshStandardMaterial({map:tex,transparent,depthWrite:!transparent,
     metalness:transparent?.32:.15,roughness:transparent?.58:.46,envMapIntensity:.76}));
  }
  const geo=circle?new T.CircleGeometry(w/2,88):new T.PlaneGeometry(w,h);
  const mesh=new T.Mesh(geo,printed.get(id));
  mesh.position.set(x,y,z);mesh.rotation.set(rx,ry,0,'YXZ');root.add(mesh);
  return mesh;
 }
 const ink=(ctx,text,x,y,font,col)=>{
  ctx.font=font;ctx.fillStyle=col;ctx.fillText(text,x,y);
 };
 function circle(ctx,r,color,stroke){
  ctx.beginPath();ctx.arc(0,0,r,0,tau);
  if(stroke){ctx.lineWidth=stroke;ctx.strokeStyle=color;ctx.stroke()}
  else{ctx.fillStyle=color;ctx.fill()}
 }
 function surface(ctx,w,h,seed,density=12000){
  const rng=Raid.random(seed);
  for(let i=0;i<density;i++){
   ctx.fillStyle=(i&3)?'#081b2616':'#f9efdb30';
   ctx.fillRect(rng()*w,rng()*h,.5+1.5*rng(),.5+rng()**36*9);
  }
 }
 function face(ctx,w,h){
  ctx.translate(w/2,h/2);
  const matte=ctx.createRadialGradient(-161,-171,68,0,0,386);
  matte.addColorStop(0,'#395565');matte.addColorStop(.6,'#112633');matte.addColorStop(1,'#08121b');
  circle(ctx,384,'#1d272d');circle(ctx,367,'#071119');
  circle(ctx,299,'#475661');circle(ctx,292,matte);
  for(let j=66;j<264;j+=3)circle(ctx,j,'#7eb1b41c',1);
  circle(ctx,264,'#709090',1.5);
  for(let j=0;j<60;j++){
   ctx.save();ctx.rotate(j*tau/60);
   const f=j%5===0;
   if(!f||j<15){
    ctx.fillStyle='#b8cece';ctx.fillRect(-1.8,-360,3.6,j<15?16:8);
   }
   if(f&&j){
    if(j%10===0)ink(ctx,String(j),0,-334,'bold 36px sans-serif','#dbe3db');
    else {ctx.fillStyle='#e4e0cc';ctx.fillRect(-6,-361,12,43);}
   }
   ctx.fillStyle=f?'#fff5ca':'#bdcacc';ctx.fillRect(f?-3:-1.6,-283,f?6:3.2,f?18:11);
   if(f&&j!==15){
    if(j===0){
     ctx.beginPath();ctx.moveTo(-23,-253);ctx.lineTo(23,-253);ctx.lineTo(0,-199);ctx.closePath();ctx.fill();
     ctx.beginPath();ctx.moveTo(-25,-362);ctx.lineTo(25,-362);ctx.lineTo(0,-312);ctx.closePath();ctx.fill();
     ctx.fillStyle='#9ab7ac';ctx.beginPath();ctx.arc(0,-343,8,0,tau);ctx.fill();
    }else if(j%15===0)ctx.fillRect(-11,-252,22,53);
    else{ctx.beginPath();ctx.arc(0,-232,13,0,tau);ctx.fill()}
   }
   ctx.restore();
  }
  ink(ctx,'MAD WATER',0,-131,'bold 28px sans-serif','#d8e1db');
  ink(ctx,'DIVER   /   200 m',0,130,'bold 20px sans-serif','#e4a462');
  ink(ctx,'AUTOMATIC',0,160,'17px sans-serif','#c4ccc5');
  ctx.fillStyle='#cfd9ca';ctx.fillRect(194,-17,61,34);
  ink(ctx,'07',225,1,'bold 28px sans-serif','#121a1f');
  ctx.translate(-w/2,-h/2);surface(ctx,w,h,282);
 }
 function watch(){
  materials();
  const root=new T.Group(),b=Finish.kit(),{R,B,D,L,E}=b;
  // The sprung lugs follow the bracelet, with a pivot and screw on either side.
  for(const s of [-1,1]){
   D(0,.282*s,.004,.018,.355,steel,'machined',side);
   for(const j of [-1,1]){
    R(.145*j,.228*s,.016,.046,.163,.085,.013,steel,'brushed',[s*-.235,0,s*j*.088]);
    D(.17*j,.282*s,.004,.014,.013,bright,'machined',side);
    R(.178*j,.282*s,.004,.003,.003,.018,.001,coal,'anodized',[.36,0,0]);
   }
   // Individual interlocking bracelet links, bent around the wrist.
   let y=.275,z=.005;
   const halves=19;
   for(let i=1;i<=halves+3;i++){
    const q=pi*Math.min(1,i/halves);
    const end=.275+.234*Math.sin(q)-.043*Math.max(0,i-halves);
    const back=.005-.324*(1-Math.cos(q));
    const a=Math.atan2(z-back,end-y);
    const h=Math.hypot(end-y,back-z);
    const cy=(y+end)*.5,cz=(z+back)*.5,x=.079-.00051*i,rot=[-s*a,0,0];
    for(const k of [-1,1]){
     R(x*k,cy*s,cz,.068,h-.002,.038,.006,i%3===2?0x393f42:0x303638,'anodized',rot);
     D((x+.034)*k,cy*s,cz,.006,.003,steel,'machined',side);
    }
    R(0,(cy+.011*Math.cos(a))*s,cz-.011*Math.sin(a),x*2-.065,h-.001,.044,.006,0x4b5456,'brushed',rot);
    y=end;z=back;
   }
   R(0,.074*s,-.642,.195,.156,.039,.012,coal,'anodized');
   R(0,.074*s,-.668,.136,.148,.013,.005,0x454a4a,'brushed');
  }
  R(0,.028,-.688,.196,.111,.023,.008,steel,'brushed');
  // Case and rotating bezel have a different finish from the rubber seals.
  for(const [z,r,h,c,m] of [[-.041,.231,.037,coal,'anodized'],[-.053,.207,.031,steel,'brushed'],
     [.017,.271,.107,steel,'brushed'],[.069,.273,.014,bright,'machined'],[.08,.266,.016,coal,'rubber'],
     [.1,.28,.034,0x495055,'brushed'],[.119,.278,.008,bright,'machined'],[.122,.269,.009,0x1c282b,'lacquer']]){
   disc(b,0,0,z,r,h,c,m);
  }
  for(let i=0;i<88;i++){
   const a=i*tau/88;
   B(.28*Math.sin(a),.28*Math.cos(a),.1,.011,.006,.031,i%4?0x676c70:steel,'brushed',[0,0,-a]);
  }
  // A short screw-down crown protected by two swept shoulders.
  for(const k of [-1,1])R(.263,k*.05,.021,.079,.034,.076,.012,steel,'brushed',[0,0,k*-.2]);
  D(.293,0,.024,.032,.058,steel,'machined',side);
  for(let i=0;i<5;i++)D(.275+.01*i,0,.024,.034,.004,coal,'anodized',side);
  D(.323,0,.024,.021,.003,0x343a3a,'paint',side);
  print(root,'dive-face',.528,.528,0,0,.127,0,0,face,false,true);
  print(root,'dive-back',.365,.365,0,0,-.069,0,pi,(ctx,w,h)=>{
   ctx.translate(w/2,h/2);
   for(let i=10;i<366;i+=6)circle(ctx,i,'#41464744',1);
   for(const r of [180,186,289,335])circle(ctx,r,'#1c292acc',4);
   for(const s of [-1,1])for(let j=0;j<4;j++){
    ctx.save();ctx.rotate(j*1.57+.4);ctx.fillStyle='#132328';ctx.fillRect(-16,s*324,32,28);ctx.restore();
   }
   ink(ctx,'S / N    071946',0,0,'bold 38px monospace','#17222b');
   ink(ctx,'WATERPROOF',0,-126,'bold 25px sans-serif','#263036');
   ink(ctx,'PORT  07',0,110,'bold 32px sans-serif','#263036');
  },true,true);
  disc(b,0,0,.151,.012,.024,brass,'machined');
  disc(b,0,0,.165,.007,.006,bright,'machined');
  b.end(root);
  for(const [name,height,length,width] of [['hour',.136,.121,.023],['minute',.144,.177,.014],['second',.152,.198,.004]]){
   const k=Finish.kit(),second=name==='second',tail=second?.065:.024;
   k.B(0,(length-tail)/2,0,width,length+tail,.004,second?0xd14e1e:0xa1a79f,second?'paint':'machined');
   if(!second)k.B(0,length*.56,.003,width*.63,length*.73,.002,0xe3ead6,'enamel');
   else{k.D(0,-.046,0,.011,.005,0xd65429,'paint',front);k.D(0,length-.016,0,.009,.004,0xe1e6cd,'enamel',front)}
   const hand=k.end(root);hand.name=name;hand.position.z=height;
  }
  const crystal=new T.Mesh(new T.SphereGeometry(.204,40,12,0,tau,0,pi/2),
   crystalMaterial());
  crystal.rotation.x=pi/2;crystal.scale.y=.08;crystal.position.z=.165;root.add(crystal);
  setTime(root,10*3600+8*60+36);
  return root;
 }
 let glass;
 function crystalMaterial(){
  return glass??=new T.MeshPhysicalMaterial({color:0x6498aa,metalness:.13,roughness:.14,
    opacity:.105,transparent:true,depthWrite:false,clearcoat:.96,clearcoatRoughness:.11,envMapIntensity:1.32});
 }
 function setTime(root,t){
  root.getObjectByName('hour').rotation.z=-t*pi/21600;
  root.getObjectByName('minute').rotation.z=-t*pi/1800;
  root.getObjectByName('second').rotation.z=-t*pi/30;
 }
 // A blank is wider along its foot. Rounded bevels, a stepped rim and
 // uneven casting marks change the silhouette and break up reflections.
 function blank(w,d,h,large){
  const rng=Raid.random(large?199:317);
  const a=[],uv=[],tri=[],rings=[
   [-.5,.023,.026],[-.483,.012,.034],[-.44,.003,.038],[-.398,.002,.038],
   [.323,.033,.044],[.41,.038,.041],[.468,.049,.038],[.50,.066,.031],
   [.50,.076,.027],[.477,.084,.024],[.473,.096,.021]
  ];
  const n=32;
  for(let j=0;j<rings.length;j++){
   const [y,b,r]=rings[j];
   for(let i=0;i<n;i++){
    const q=Math.floor(i/8),t=(q+(i%8)/7)*pi/2;
    const x=(q===1||q===2?-1:1)*(w/2-b-r)+r*Math.cos(t);
    const z=(q>1?-1:1)*(d/2-b-r)+r*Math.sin(t);
    const noise=j>0&&j<8?.0022:0;
    a.push(x+(rng()-.5)*noise, y*h+(rng()-.5)*noise,z+(rng()-.5)*noise);
    uv.push(x/w+.5,z/d+.5);
    if(j){
     const p=(j-1)*n+i,k=(j-1)*n+(i+1)%n;
     tri.push(p,p+n,k,k,p+n,k+n);
    }
   }
  }
  const end=(rings.length-1)*n;
  for(let i=2;i<n;i++)tri.push(0,i-1,i,end,end+i,end+i-1);
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(a,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(tri);geo.computeVertexNormals();
  return geo;
 }
 function bullion(k){
  materials();
  const large=k===18,w=1,d=large?.431:.537,h=large?.217:.145;
  const root=new T.Group(),b=Finish.kit(),{B,R,D}=b;
  const gold=Yard.mats.castgold;
  if(!gold.normalMap){
   gold.normalMap=Yard.mats.brushed.normalMap;
   gold.normalScale=new T.Vector2(.18,.18);
   gold.roughnessMap=Yard.mats.brushed.roughnessMap;
   gold.roughness=.57;
  }
  b.part(blank(w,d,h,large),0,0,0,1,1,1,0xf1b346,'castgold');
  print(root,'stamp-'+k,.674,.22,.058,h*.474,0,-pi/2,0,(ctx,W,H)=>{
   // A narrow light edge simulates the displaced lip of the stamped numerals.
   for(let pass=0;pass<2;pass++){
    ctx.save();ctx.translate(0,pass?-2:2);
    const col=pass?'#572b049c':'#ffe997c7';
    ctx.strokeStyle=col;ctx.lineWidth=7;
    ctx.save();ctx.translate(101,H/2);
    circle(ctx,94,col,7);circle(ctx,80,col,2);
    circle(ctx,12,col,6);ctx.translate(0,-42);circle(ctx,11,col,6);
    ctx.beginPath();ctx.moveTo(0,-29);ctx.lineTo(0,91);
    ctx.moveTo(-25,-16);ctx.lineTo(25,-16);
    ctx.moveTo(-52,43);ctx.quadraticCurveTo(0,123,52,43);
    ctx.moveTo(-52,63);ctx.lineTo(-52,42);ctx.lineTo(-32,49);
    ctx.moveTo(52,63);ctx.lineTo(52,42);ctx.lineTo(32,49);ctx.stroke();ctx.restore();
    ink(ctx,'F I N E   G O L D',492,44,'bold 49px sans-serif',col);
    ink(ctx,large?'12.5 kg    999.9':'1 kg     999.9',492,119,'bold 70px sans-serif',col);
    ink(ctx,large?'A 8 9 2   0 4 6 6':'B 3 6 7   0 1 9 7',492,203,'bold 42px monospace',col);
    ctx.restore();
   }
   surface(ctx,W,H,166,3400);
  },true);
  // A tamper seal threads under the bar and follows the sloped edges.
  const x=-.359,strap=large?0x334649:0xddd6bb;
  for(const s of [-1,1]){
   const span=d-(s>0?.087:.018);
   R(x,s*(h/2+.005),0,.073,.015,span,.005,strap,'cloth');
   const slope=Math.atan2(.035,h);
   R(x,0,s*(d/2-.021),.073,Math.hypot(h,.035)+.019,.015,.005,strap,'cloth',[-s*slope,0,0]);
   B(x+s*.028,h/2+.014,0,.003,.002,d-.094,0xa67734,'bronze');
  }
  for(const [y,r,th,col,mat] of [[.018,.062,.013,0x54160e,'lacquer'],[.027,.054,.012,0x872514,'lacquer'],[.034,.047,.003,0xc3954d,'bronze'],[.036,.043,.003,0x802619,'paint']]){
   D(x,h/2+y,.02,r,th,col,mat);
  }
  print(root,'tamper',.074,.074,x,h/2+.039,.02,-pi/2,0,(ctx,W,H)=>{
   ink(ctx,'07',W/2,H/2,'bold 430px serif','#ffe4ab');
  },true);
  b.end(root);root.rotation.set(.505,.089,-.056);return root;
 }
 let optic;
 function objective(root,b,x,y,z,r){
  // A recessed iris sits below an arched, multi-coated objective. Highlights
  // across the glass follow the viewing angle under the scene environment.
  disc(b,x,y,z-.005,r,.014,0x102127,'lacquer');
  print(root,'blue-coating',2*r,2*r,x,y,z+.003,0,0,(ctx,w,h)=>{
   ctx.translate(w/2,h/2);
   const deep=ctx.createRadialGradient(0,0,48,0,0,389);
   for(const [t,c] of [[0,'#050d13'],[.25,'#11171c'],[.49,'#123234'],[.76,'#2d5857'],[.85,'#0d222b'],[.95,'#080a11'],[1,'#396679']])deep.addColorStop(t,c);
   circle(ctx,384,deep);
   for(const k of [130,138,219,300,322,349,366])circle(ctx,k,'#71b2a533',4);
   ctx.translate(36,8);circle(ctx,146,'#040811e0');
   circle(ctx,144,'#6fbfd328',8);ctx.translate(-36,-8);
   const smear=ctx.createLinearGradient(-150,-317,124,291);
   smear.addColorStop(0,'#79c6ca6b');smear.addColorStop(.27,'#38838621');
   smear.addColorStop(.55,'#0d151e12');smear.addColorStop(1,'#6fb39d72');
   circle(ctx,348,smear);
  },false,true);
  optic??=new T.MeshPhysicalMaterial({color:0x227086,metalness:.57,roughness:.105,
   transparent:true,opacity:.36,depthWrite:false,clearcoat:1,clearcoatRoughness:.07,envMapIntensity:1.8});
  if(!optic.userData.coated){
   optic.userData.coated=true;
   optic.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
     // The two inspection lights sweep across a coated convex element.
     vec3 reflected=reflect(-normalize(vViewPosition),normal);
     float wide=dot(reflected,normalize(vec3(-.87,-.29,.44)));
     float key=dot(reflected,normalize(vec3(-.62,-.40,.69)));
     float rim=dot(reflected,normalize(vec3(.23,-.92,.38)));
     outgoingLight+=vec3(.28,.56,.61)*smoothstep(.9,1.,wide)
          +vec3(1.4,1.91,2.01)*smoothstep(.994,.999,key)
          +vec3(.16,.2,.52)*smoothstep(.66,.96,rim);
     #include <opaque_fragment>`);
   };
   optic.customProgramCacheKey=()=>'marine-objective';
  }
  const mesh=new T.Mesh(new T.SphereGeometry(r*.996,48,16,0,tau,0,pi/2),optic);
  mesh.position.set(x,y,z+.004);mesh.rotation.x=pi/2;mesh.scale.y=.146;root.add(mesh);
 }
 function binoculars(){
  materials();
  const root=new T.Group(),b=Finish.kit(),{R,B,D}=b;
  const old=0x815d31,edge=0xe1b264,black=0x141819,hide=0x44362b;
  const mounted=(x,y,z,r,h,c,m='bronze')=>disc(b,x,y,z,r,h,c,m);
  const ridged=(x,y,z,r,h,n,col,mat)=>{
   for(let i=0;i<n;i++){
    const a=i*tau/n;
    B(x+r*Math.sin(a),y+r*Math.cos(a),z,r*2.8/n,.004,h,col,mat,[0,0,-a]);
   }
  };
  for(const s of [-1,1]){
   const x=.241*s;
   // Leather-wrapped barrels with a brass sliding draw tube at each end.
   for(const [z,r,h,c,m] of [[.012,.164,.46,old],[.11,.176,.272,hide,'rubber'],
     [.104,.177,.247,0x362a21,'rubber'],[-.031,.176,.025,edge],[-.049,.164,.021,brass],
     [-.09,.152,.067,black,'lacquer'],[-.2,.142,.172,brass],[-.262,.148,.026,edge],
     [-.322,.114,.111,old],[-.337,.112,.066,edge],[-.362,.129,.02,black,'rubber'],
     [-.404,.137,.071,coal,'rubber'],[-.437,.129,.017,black,'anodized'],
     [-.446,.098,.005,edge],[-.451,.093,.012,0x12292f,'glass'],[.247,.184,.034,edge],
     [.275,.176,.042,old],[.3,.182,.027,edge],[.333,.189,.061,brass],[.362,.196,.02,edge],
     [.375,.185,.019,black,'anodized'],[.388,.197,.014,edge],[.397,.187,.012,old],
     [.403,.181,.003,black,'anodized']]){
    mounted(x,0,z,r,h,c,m);
   }
   for(const [z,r,c] of [[-.246,.145,old],[-.171,.144,old],[-.078,.156,brass],[.314,.192,old],[.36,.197,old]]){
    mounted(x,0,z,r,.005,c);
   }
   ridged(x,0,.33,.189,.035,80,edge,'bronze');
   ridged(x,0,-.402,.137,.047,63,0x39332d,'rubber');
   mounted(x,0,.411,.164,.016,0x0d1311,'lacquer');
   objective(root,b,x,0,.417,.157);
   // Stitched leather seam and sling loops.
   for(let i=0;i<11;i++)B(x+.035*s,.173,.011+i*.019,.003,.003,.011,0xbb9863,'cloth');
   R(x+.181*s,0,-.018,.067,.043,.046,.012,brass,'bronze');
   const g=new T.TorusGeometry(.031,.007,9,32);
   b.part(g,x+.23*s,0,-.018,1,1,1,edge,'bronze');
   for(const z of [-.241,.123]){
    R(x*.44,0,z,.155,.058,.059,.017,brass,'bronze',[0,0,-s*.22]);
    R(x*.37,.023,z,.107,.014,.044,.005,edge,'bronze',[0,0,-s*.22]);
   }
   for(let i=0;i<18;i++){
    const q=(i-9)*.112;
    B(x+.143*Math.sin(q),.143*Math.cos(q),-.226+(i%3?0:.008),.002,.002,i%3?.016:.032,black,'anodized',[0,0,-q]);
   }
  }
  // Folding bridge, hinge pivot and thumb wheel.
  for(const [z,r,h,c] of [[-.052,.033,.505,old],[-.248,.065,.086,edge],[-.267,.066,.004,old],[-.291,.042,.012,brass],
    [.128,.062,.094,brass],[.17,.068,.017,edge],[.182,.042,.015,old],[-.074,.094,.116,edge],
    [-.072,.095,.085,old],[-.069,.094,.079,brass],[.009,.05,.038,brass],[-.153,.046,.037,old]]){
   mounted(0,0,z,r,h,c);
  }
  ridged(0,0,-.072,.096,.08,43,edge,'bronze');
  mounted(0,0,.196,.037,.016,steel,'brushed');B(0,0,.205,.056,.006,.003,coal,'paint',[0,0,.62]);
  B(0,0,-.298,.043,.004,.004,coal,'paint',[0,0,-.44]);
  b.end(root);
  root.rotation.set(.214,-.116,-.136);
  return root;
 }
 return {watch,setTime,bullion,binoculars};
})();
