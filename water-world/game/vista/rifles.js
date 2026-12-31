'use strict';
// Game-space profiles in the hand rig's local YZ plane. An independent magazine and bolt
// let handling, ejection, and recoil share the simulation's shot/reload timestamps.
const Rifles=(()=>{
 const T=THREE,pi=Math.PI,dark=0x191e20,parker=0x363c3e,gray=0x626566,silver=0x989d99,wood=0xa04f23,black=0x0a0e0f;
 function profile(b,points,w,c,material='anodized',r=.002,x=0){
  const shape=new T.Shape(points.map(([z,y])=>new T.Vector2(-z,y)));
  const geo=new T.ExtrudeGeometry(shape,{depth:w-2*r,bevelSegments:3,bevelThickness:r,bevelSize:r,curveSegments:6});
  geo.translate(0,0,r-w*.5);geo.rotateY(pi/2);
  const p=geo.attributes.position,uv=geo.attributes.uv;
  for(let j=0;j<p.count;j++)uv.setXY(j,p.getZ(j)*6+p.getX(j),p.getY(j)*8);
  b.part(geo,x,0,0,1,1,1,c,material);
 }
 function mag(root,ak){
  const b=Finish.kit(),coat=ak?0x303335:0x535959;
  const v=(u,t)=>[-.165-.018*u-(ak?.076:.027)*u*u+t*(1-.19*u),-.018-.198*u-t*u*(ak?.85:.34)];
  const outline=[];
  for(let j=0;j<=12;j++)outline.push(v(j/12,.045));
  for(let j=12;j>=0;j--)outline.push(v(j/12,-.045));
  profile(b,outline,.046,coat);
  for(let s of [-1,1]){
   for(let f=-2;f<=2;f++){
    for(let j=0;j<9;j++){
     const [z,y]=v(.15+j*.087,f*.015),[z2,y2]=v(.151+(j+1)*.087,f*.015);
     b.L(s*.023,y,z,s*.023,y2,z2,.0027,f%2?dark:gray);
    }
   }
   for(let t of [.24,.92,.98]){
    const [z,y]=v(t,-.045),[z2,y2]=v(t,.045);
    b.L(s*.024,y,z,s*.024,y2,z2,.0037,dark);
   }
  }
  const [z,y]=v(1,0);
  b.R(0,y,z,.053,.012,.092,.004,dark,'rubber',[ak?.81:.40,0,0]);
  b.end(root).name='clip';
 }
 function make(root,kind,optic,stamp){
  const ak=kind===5,b=Finish.kit(),{R,L,D,E,ring,B}=b;
  const tube=(z,end,r,c=parker,y=.04)=>L(0,y,z,0,y,end,r,c,'anodized');
  const seam=(z,r,c=gray,y=.04)=>ring(0,y,z,r,.0015,c);
  const bolt=Finish.kit();
  // Lower receiver, curved trigger guard, grip and safety.
  profile(b,[[.021,.048],[.009,-.003],[-.035,-.013],[-.073,.001],[-.106,-.002],[-.114,-.041],[-.218,-.028],[-.242,.044]],.061,parker);
  profile(b,[[.006,.003],[.037,-.114],[-.015,-.116],[-.056,-.009],[-.044,.008]],.047,ak?0x5a2f1c:dark,'rubber',.007);
  for(let j=0;j<8;j++)R(0,-.039-j*.009,-.01+j*.003,.051,.004,.049,.002,0x252422,'rubber');
  const guard=new T.CatmullRomCurve3([[0,-.013,-.036],[0,-.039,-.054],[0,-.038,-.103],[0,0,-.111]].map(p=>new T.Vector3(...p)));
  b.part(new T.TubeGeometry(guard,16,.003,8),0,0,0,2.4,1,1,gray);
  L(0,.012,-.072,0,-.018,-.068,.006,dark);L(0,-.018,-.068,0,-.028,-.077,.005,parker);
  tube(-.207,-.69,.013);tube(-.605,-.688,.017,gray);
  for(let z of [-.567,-.605,-.617,-.665])seam(z,.017);
  tube(-.673,-.739,.021,dark);tube(-.739,-.741,.014,black);
  for(let j=0;j<7;j++){
   const a=j*pi*2/7;
   R(.0203*Math.cos(a),.04+.0203*Math.sin(a),-.714,.004,.009,.034,.0018,black,'rubber',[0,0,a]);
  }
  if(ak){
   // Rounded, stamped cover and rear catch.
   tube(.009,-.227,.031,0x33373b,.039);
   R(0,.032,.011,.053,.054,.012,.006,parker);
   R(0,.046,.019,.016,.014,.008,.003,gray);
   for(let j=0;j<3;j++)seam(-.029-j*.027,.0312,0x585853);
   R(0,.038,-.243,.064,.078,.055,.008,dark);
   tube(-.24,-.494,.0175,gray,.074);
   for(let z of [-.26,-.27,-.451,-.47])seam(z,.0185,parker,.074);
   profile(b,[[-.46,.074],[-.509,.088],[-.545,.028],[-.508,.022]],.032,dark);
   profile(b,[[-.267,.038],[-.283,-.016],[-.343,-.022],[-.461,.002],[-.461,.041]],.07,wood,'walnut',.008);
   R(0,.065,-.357,.055,.044,.154,.017,0xc5723b,'walnut');
   for(let z of [-.269,-.442])R(0,.042,z,.076,.091,.013,.005,parker);
   profile(b,[[.016,.058],[.064,.061],[.104,.044],[.277,.019],[.294,-.104],[.251,-.098],[.109,-.017],[.016,-.002]],.059,0x8a431f,'walnut',.01);
   R(0,-.044,.291,.069,.145,.012,.005,parker,'brushed',[-.14,0,0]);
   for(let s of [-1,1]){
    for(let j=0;j<3;j++)R(s*.027,.047,-.31-.042*j,.005,.012,.028,.002,black);
    L(.032*s,.027,-.033,.034*s,.012,-.204,.006,gray);
    R(s*.031,.007,-.166,.006,.017,.074,.003,dark);
   }
   R(0,.077,-.222,.036,.011,.083,.004,parker, 'anodized',[-.075,0,0]);
   bolt.L(.023,.048,-.116,.064,.048,-.116,.008,gray);bolt.E(.064,.05,-.116,.012,.008,.019,parker);
  }else{
   tube(.016,-.236,.033,parker,.044);
   R(0,.049,-.121,.063,.052,.226,.009,0x3d4446);
   R(0,-.017,-.17,.069,.049,.099,.006,parker,'anodized',[-.085,0,0]);
   tube(-.222,-.513,.037,0x2c3233);
   for(let j=0;j<14;j++){
    const z=-.252-.0183*j;
    seam(z,.0378,dark);
    for(let s of [-1,1]){
     R(.037*s,.041,z,.012,.031,.01,.002,0x4a4f4d);
     R(.043*s,.043,z,.002,.016,.009,.001,black);
    }
   }
   for(let z of [-.234,-.513])tube(z,z-.013,.042,dark);
   L(-.048,.035,-.351,-.048,.035,-.528,.016,gray);
   L(-.048,.035,-.471,-.048,.035,-.538,.021,dark);
   for(let j=0;j<5;j++)ring(-.048,.035,-.498-.005*j,.021,.0012,gray);
   tube(.018,.269,.021,parker);
   profile(b,[[.101,.044],[.263,.06],[.263,-.107],[.241,-.102],[.198,-.031],[.101,.008]],.048,dark,'rubber',.006);
   tube(.127,.275,.03,0x343737);
   R(0,-.022,.273,.064,.183,.025,.012,0x202427,'rubber');
   R(0,.068,.009,.091,.013,.036,.006,dark);
   R(0,.07,.019,.083,.006,.005,.002,gray);
   for(let j=-4;j<=4;j++)B(j*.009,.069,.028,.002,.008,.002,0x565d5a);
   L(.023,.044,-.051,.059,.043,.008,.012,gray);
   R(.034,.038,-.124,.006,.029,.096,.002,black);bolt.R(.038,.039,-.124,.004,.023,.088,.002,gray);
   R(-.036,.017,-.111,.019,.039,.017,.003,dark);
   R(-.042,.031,-.111,.009,.026,.026,.002,parker);
  }
  for(let s of [-1,1]){
   for(let j=0;j<5;j++){
    const z=-.017-j*.048;
    L(.029*s,.012,z,.034*s,.012,z,.0051,gray);
    L(.034*s,.012,z,.035*s,.012,z,.0023,black);
   }
   L(s*.034,.017,-.048,s*.038,.003,-.08,.005,gray);
   E(.036*s,.012,-.039,.002,.003,.003,0xb12a18);
   L(.018*s,.04,-.586,.009*s,.096,-.609,.005,dark);
   L(.005*s,.04,-.635,.009*s,.096,-.609,.005,parker);
  }
  for(let j=0;j<(ak?14:34);j++)R(0,.081,-.006-j*.015,.046,.009,.009,.0016,gray);
  R(0,.073,ak?-.102:-.25,.036,.011,ak?.201:.49,.002,dark);
  ring(0,.098,-.61,.013,.003,parker);
  D(0,.092,-.61,.0018,.012,dark);
  stamp(root,-.032,.028,-.161,.077,.013,ak?'AK-47   /   7.62':'M4A1   /   5.56');
  optic(b,kind,ak?-.127:-.101,.132);
  b.end(root);bolt.end(root).name='bolt';mag(root,ak);
 }
 return {make};
})();
