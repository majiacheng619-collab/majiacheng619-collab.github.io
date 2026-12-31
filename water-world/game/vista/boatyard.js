'use strict';
// Coordinates are in vessel space. Bow is -Z. All fittings sit on actual deck pads.
const Boatyard=(()=>{
 const T=THREE,pi=Math.PI,ivory=0xe9e8dd,navy=0x172c3c,teak=0xbd8b55,steel=0xbababa,glass=0x42697a,gold=0xd8ad65;
 // A closed horizontal section loft. Taper the forward end and rake the bridge windows.
 function cabin(b,y,h,w,depth,z,flare,c,mat){
  const shape=new T.Shape();
  const a=w/2,d=depth/2;
  shape.moveTo(-a,d*.72);shape.quadraticCurveTo(-a,d,-a*.67,d);
  shape.lineTo(.67*a,d);shape.quadraticCurveTo(a,d,a,d*.72);
  shape.lineTo(a,-d*.45);shape.bezierCurveTo(.96*a,-d*1.18,-.96*a,-d*1.18,-a,-d*.45);shape.closePath();
  const geo=new T.ExtrudeGeometry(shape,{depth:h,curveSegments:10,bevelThickness:.024,bevelSize:.026,bevelSegments:2});
  geo.rotateX(-pi/2);const p=geo.attributes.position;
  for(let j=0;j<p.count;j++){
   const u=p.getY(j)/h,scale=1-flare*u;
   p.setXYZ(j,p.getX(j)*scale,p.getY(j),-p.getZ(j)*scale+flare*u*.28);
  }
  // Reflection in Z changes the winding.
  const uv=geo.attributes.uv;
  for(let j=0;j<p.count;j+=3){const a=new T.Vector3().fromBufferAttribute(p,j);p.setXYZ(j,p.getX(j+1),p.getY(j+1),p.getZ(j+1));p.setXYZ(j+1,a.x,a.y,a.z);}
  geo.computeVertexNormals();
  for(let j=0;j<p.count;j++)uv.setXY(j,(p.getX(j)+p.getZ(j)*.04)*.3,(p.getZ(j)+p.getY(j))*.3);
  b.part(geo,0,y,z,1,1,1,c,mat);
 }
 function rail(b,a,u,y){
  const len=Math.hypot(u[0]-a[0],u[1]-a[1]),steps=Math.ceil(len/.83);
  for(let j=0;j<=steps;j++)b.D(a[0]+(u[0]-a[0])*j/steps,y+.235,a[1]+(u[1]-a[1])*j/steps,.016,.47,steel,'brushed');
  for(const h of [.24,.47])b.L(a[0],y+h,a[1],u[0],y+h,u[1],h>.3?.025:.012,h>.3?gold:steel,'brushed');
 }
 function cruiser(root,l,hull){
  const b=Finish.kit(),{R,L,D,E,B,ring}=b,big=l===3,levels=big?3:2;
  const shell=new T.Group();root.add(shell);hull(shell,2,ivory);shell.scale.set(.93,1,1.25);
  // Aft swimming platform, teak inlay and stainless boarding ladder.
  cabin(b,.74,.13,3.7,1.88,6.82,0,ivory,'enamel');
  for(let i=0;i<10;i++)B(0,.831,7.04+i*.068,3.13,.024,.064,teak,'wood');
  for(let s of [-1,1]){
   for(let j=0;j<5;j++)R(s*1.49,.84+.117*j,7.16-j*.144,.67,.123,.198,.034,teak,'wood');
   for(let j=0;j<9;j++){
    let z=5.71-j*1.045;
    R(s*2.153,.844,z,.067,.342,.679,.031,navy,'anodized');
    R(s*2.191,.844,z,.031,.249,.597,.014,glass,'glass');
   }
   L(s*2.048,.516,6.68,s*2.052,.518,-2.32,.041,gold,'brushed');
   rail(b,[s*2.08,6.59],[s*2.12,-2.56],1.37);
   const pts=[[2.12,-2.56],[1.94,-4.2],[1.64,-5.6],[1,-7.15],[0,-8.27]];
   for(let j=1;j<pts.length;j++){
    const pt=n=>[s*pts[n][0],pts[n][1]];
    rail(b,pt(j-1),pt(j),1.37+.13*j);

   }
   for(let j=0;j<4;j++)L(s*.98,.29+j*.156,7.74,s*1.32,.29+j*.156,7.74,.028,steel,'brushed');
   for(let j of [.98,1.32])D(j*s,.56,7.74,.025,.96,steel,'brushed');
   R(s*1.49,1.61,3.78,.65,.47,2.03,.136,ivory,'rubber');
   R(s*1.78,1.87,3.78,.167,.51,2.09,.082,navy,'rubber');
  }
  R(0,1.36,5.08,3.96,.057,3.52,.026,teak,'wood');
  for(let j=-8;j<=8;j++)B(j*.216,1.397,5.09,.006,.005,3.31,navy);
  // Stepped promenade decks, wrap-around glazing, recessed lights and aft balconies.
  for(let f=0;f<levels;f++){
   const y=1.416+1.029*f,z=-.51+.26*f,d=8.12-f*1.54,w=3.69-f*.44,stern=z+d*.5;
   cabin(b,y,.331,w,d,z,.01,ivory,'enamel');
   cabin(b,y+.315,.55,w,d,z,.082,glass,'glass');
   cabin(b,y+.875,.124,w+.18,d+.48,z+.08,0,ivory,'enamel');
   cabin(b,y+1.004,.033,w+.13,d+.43,z+.08,0,teak,'wood');
   for(let s of [-1,1]){
    for(let j=-3;j<=3;j++){
     let a=z+j*d*.114;
     L(s*w*.502,y+.33,a,s*w*.46,y+.86,a+.15,.035,navy,'enamel');
     D(s*(w*.5+.043),y+.84,a,.038,.043,0xffdc95,'glow');
    }
    L(s*w*.493,y+.29,stern-.68,s*w*.455,y+.91,stern-.99,.084,ivory,'enamel');
    L(s*w*.473,y+.29,z-d*.31,s*w*.439,y+.91,z-d*.264,.075,ivory,'enamel');
    R(s*w*.19,y+.526,stern+.01,.054,.812,.067,.02,steel,'brushed',[-.35,0,0]);
    if(f<levels-1)rail(b,[s*w*.47,stern-.61],[s*w*.47,stern+.206],y+1.04);
   }
   if(f<levels-1)rail(b,[-w*.471,stern+.206],[w*.471,stern+.206],y+1.04);
   R(0,y+.856,stern+.061,w*.61,.023,.054,.011,0xffdf9d,'glow');
  }
  const top=1.445+1.029*levels;
  for(let s of [-1,1]){
   L(.73*s,top,.72,.35*s,top+.84,1.09,.106,ivory,'paint');
   D(s*.687,top+.86,1.1,.2,.21,ivory,'enamel');
   E(s*.687,top+.967,1.1,.2,.157,.2,ivory,'enamel');
   L(.96*s,top,.79,1.037*s,top+1.6,1.216,.015,steel,'brushed');
   D(1.49*s,top-1.18,-1.8,.075,.111,s<0?0xff4420:0x2bf199,'glow');
   ring(.964*s,1.767,6.33,.236,.054,0xdc471c,'paint');D(.964*s,1.63,6.29,.021,.54,steel);
  }
  R(0,top+.75,1.09,1.95,.147,.393,.069,ivory,'enamel');
  D(0,top+1.25,1.08,.042,1.03,navy);D(0,top+1.79,1.08,.056,.093,0xffdea6,'glow');
  const mast=Finish.kit();mast.R(0,0,0,1.1,.094,.164,.046,ivory,'enamel');
  const radar=mast.end(root);radar.name='radarDish';radar.position.set(0,top+1.27,1.08);
  R(0,1.108,7.119,1.75,.471,.032,.015,0xffffff,Yard.label(Refit.hulls[l].name,'#193345','#f2d093'));
  b.end(root);root.scale.setScalar(big?1.96:1.56);
 }
 function pad(n){
  const root=new T.Group(),b=Finish.kit(),{D,L,R,B,ring}=b;
  D(0,.063,0,.625,.128,navy);D(0,.136,0,.556,.048,steel,'brushed');
  for(let j=0;j<8;j++)D(.501*Math.sin(pi*j/4),.177,.501*Math.cos(pi*j/4),.026,.044,navy);
  if(n===1||n===2){
   const auto=n===2;
   D(0,.231,0,.411,.16,navy);D(0,.297,0,.414,.045,gold,'paint');
   R(0,.529,0,.792,.516,.857,.123,auto?ivory:0x364956,'enamel');
   for(let s of [-1,1]){
    R(s*.367,.522,0,.15,.407,.621,.053,navy);
    L(s*.459,.55,0,s*.477,.55,0,.123,steel,'brushed');
    L(s*.121,.56,-.21,s*.121,.56,-1.472,.052,navy,'anodized');
    for(let j=0;j<5;j++)ring(s*.121,.56,-.603-j*.072,.057,.011,steel);
    L(s*.121,.56,-1.421,s*.121,.56,-1.595,.076,0x24282b);
    L(s*.121,.56,-1.597,s*.121,.56,-1.605,.052,0x050607);
   }
   if(auto){
    R(0,.864,.103,.321,.251,.293,.05,navy);L(0,.875,-.05,0,.875,-.08,.086,0x74e3cb,'glow');
   }
   const flare=new T.Mesh(new T.SphereGeometry(1,9,6),Yard.mats.flash??=new T.MeshBasicMaterial({color:0xffdb89}));
   flare.name='flash';flare.position.set(0,.561,-1.68);flare.scale.set(.17,.124,.38);flare.visible=false;root.add(flare);
  }else if(n===3){
   R(0,.389,0,.871,.463,.776,.053,0xab3719,'paint');
   for(let j=-2;j<=2;j++)B(0,.43+j*.061,.391,.478,.03,.021,navy);
   for(let j=0;j<4;j++)ring(0,.673+j*.053,0,.315,.034,0xc38a39,'rubber',[pi/2,0,0]);
  }else if(n===4){
   Finish.put(root,'box',0,.162,0,1.53);
   for(let i of [-1,1])for(let j of [-1,1])D(.486*i,.481,.487*j,.033,.783,steel,'brushed');
  }else B(0,.167,0,.523,.014,.07,gold);
  b.end(root);return root;
 }
 function create(l,hull,vessel){
  const g=new T.Group();
  if(l===1){
   const boat=vessel(1,true);boat.scale.setScalar(1);g.add(boat);g.scale.setScalar(1.41);
  }else cruiser(g,l,hull);
  return g;
 }
 function mount(root,l,i,n,clone){
  const m=clone('module'+n,()=>pad(n),root);
  m.name='mount'+i;
  if(l===1)m.position.set(0,3.48,-.73);
  else if(!i)m.position.set(0,1.68,-5.45);
  else m.position.set(0,1.401,5.38);
  return m;
 }
 function motion(body,r,t){
  const dish=body.getObjectByName('radarDish');if(dish)dish.rotation.y=t*1.8;
  for(let i=0;i<(r.mounts?.length||0);i++){
   const m=body.getObjectByName('mount'+i);if(!m||![1,2].includes(r.yard.fit[i]))continue;
   const gun=r.mounts[i],since=r.seconds-gun.last;
   m.rotation.y=r.dir-gun.dir;
   m.getObjectByName('flash').visible=since<.084;
  }
 }
 return {create,mount,motion};
})();
