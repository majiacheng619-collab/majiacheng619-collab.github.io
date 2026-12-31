'use strict';
// Local -Z is forward. Upper and lower limbs retain their lengths through each pull.
const Swimmer=(()=>{
 const T=THREE,pi=Math.PI,{sin,cos}=Math;
 const black=0x131a1d,navy=0x293e4b,olive=0x655f45;
 const color=[navy,0x303034,0x636849,0x977859,0x2c3030];
 function make(fit,bag){
  const g=new T.Group(),b=Finish.kit(),[h,v,c]=fit;
  b.R(0,0,.14,.435,.3,.59,.132,navy,'cloth');
  b.E(0,-.04,.405,.2,.137,.171,black,'cloth');
  b.E(0,.091,-.163,.118,.144,.157,black,'rubber');
  // Keep the hood, eye seal and helmet together when the swimmer raises their head.
  const face=Finish.kit(),shell=h?color[h]:black;
  face.E(0,.184,-.246,.117,.148,.137,0x252b30,'cloth');
  face.E(0,.132,-.285,.101,.097,.108,0x292d2e,'rubber');
  face.E(0,.189,-.354,.091,.058,.038,0x885a43,'rubber');
  for(let k of [-1,1]){
   const tilt=[.128,-.248*k,.038*k];
   face.R(.051*k,.196,-.381,.108,.072,.042,.019,0x161919,'rubber',tilt);
   face.R(.051*k,.196,-.398,.092,.057,.023,.015,0x203c4b,'glass',tilt);
   face.L(k*.091,.193,-.366,k*.123,.203,-.205,.014,0x171a1c,'rubber');
   face.E(.114*k,.186,-.224,.02,.047,.051,0x1e2122,'rubber');
   face.L(k*.098,.163,-.297,k*.061,.078,-.336,.012,0x383a33,'cloth');
   face.L(k*.102,.275,-.258,k*.132,.21,-.222,.007,0x39392b,'cloth');
   for(let j=0;j<4;j++)face.L(.022*k,.136-.009*j,-.4+j*.004,.065*k,.138-.009*j,-.374+j*.004,.0024,0x101516,'rubber');
  }
  face.E(0,.159,-.393,.021,.035,.024,0x2b3131,'rubber');
  face.R(0,.115,-.371,.146,.069,.037,.022,0x212626,'cloth',[-.35,0,0]);
  face.E(0,.248,-.238,.13,.117,.155,shell,h?'paint':'cloth');
  face.R(0,.25,-.11,.123,.049,.038,.009,black,'rubber');
  if(h)for(let j=0;j<2;j++)face.R(0,.273+j*.03,-.099-j*.019,.085,.011,.02,.005,olive,'cloth');
  if(v)b.R(0,.012,.105,.448,.35,.45,.083,color[v],'cloth');
  if(c)for(let k=-1;k<=1;k++)b.R(.12*k,-.165,.101,.097,.083,.202,.025,color[c],'cloth');
  const pack=[0x25292c,0x464938,0x876843,0x394234][bag],depth=.112+bag*.032;
  b.R(0,.167,.173,.31+bag*.018,depth,.421+bag*.029,.054,pack,'rubber');
  // External pocket, taped flap, compression straps and rain cover seams.
  const top=.167+depth/2;
  b.R(0,top,.204,.225,.061,.286,.028,pack,'cloth');
  b.R(0,top+.032,.118,.223,.022,.119,.011,pack,'cloth');
  for(let j=0;j<3;j++){
   b.R(0,top+.033,.216+j*.046,.217,.012,.022,.005,0x282c28,'cloth');
   for(let a=-2;a<=2;a++)b.B(a*.041,top+.041,.216+j*.046,.003,.004,.024,0x747160,'cloth');
  }
  b.R(0,top+.047,.117,.115,.008,.059,.003,0x24282b,'cloth');
  b.R(0,top+.053,.117,.044,.004,.008,.002,0xb5bbb1,'rubber');
  b.R(0,top+.053,.117,.008,.004,.044,.002,0xb5bbb1,'rubber');
  if(h){
   face.R(0,.347,-.236,.078,.024,.087,.011,0x242a28,'rubber');
   face.R(0,.36,-.243,.031,.004,.032,.002,0x717c72,'rubber');
   for(let s of [-1,1]){
    face.L(.085*s,.298,-.143,.076*s,.34,-.218,.011,black,'rubber');
    face.L(.076*s,.34,-.218,.083*s,.294,-.33,.011,black,'rubber');
    face.E(.119*s,.229,-.227,.021,.044,.091,shell,'rubber');
    if(h>2)face.E(.139*s,.183,-.21,.029,.059,.056,olive,'rubber');
   }
  }
  const head=face.end(g);head.name='head';head.position.set(0,.084,-.158);
  for(const mesh of head.children)mesh.position.sub(head.position);
  for(const side of [-1,1]){
   b.R(.126*side,top+.028,.286,.047,.024,.067,.01,black,'rubber');
   b.R(.126*side,top+.041,.286,.033,.004,.04,.002,olive,'rubber');
   b.R(.126*side,.177,.165,.034,depth+.038,.443+bag*.028,.016,black,'cloth');
   b.R(.126*side,.211+depth/2,.053,.04,.009,.062,.004,0xe69b48,'rubber');
   b.L(.17*side,.127,-.064,.12*side,.2,.045,.031,olive,'cloth');
  }
  b.end(g);
  for(const side of [-1,1]){
   for(const [name,length,radius,col] of [['upper',.31,.078,navy],['fore',.285,.061,navy],['thigh',.424,.096,navy],['shin',.402,.07,navy]]){
    const group=new T.Group(),kit=Finish.kit();
    group.name=name+side;
    const lower=name==='fore'||name==='shin';
    Patrol.fabric(kit,new T.Vector3(0,0,0),new T.Vector3(0,0,length),radius*1.04,lower?radius*.74:radius*.86,col);
    kit.L(.69*radius*side,radius*.69,.053,radius*side*.56,radius*.56,length-.019,.0022,0x676b62,'cloth');
    if(name==='upper'){
     kit.D(0,0,.074,.078,.036,0x1c2729,'rubber',[pi/2,0,0]);
     kit.R(.043*side,.055,.134,.058,.029,.071,.013,0x152126,'rubber',[0,0,side*-.618]);
     for(let k=-1;k<=1;k++)kit.L(.037*side,.076,.132+.013*k,.064*side,.056,.132+.013*k,.002,0x9b967b,'cloth');
    }
    kit.E(0,0,0,radius,radius,radius,col,'cloth');
    kit.E(0,0,length,radius*.95,radius*.95,radius*.95,col,'cloth');
    if(name==='fore'){
     kit.D(0,0,.229,.059,.051,black,'rubber',[pi/2,0,0]);
     for(let j of [-1,1])kit.D(0,0,.229+.019*j,.06,.004,0x585341,'cloth',[pi/2,0,0]);
     kit.R(0,0,.32,.096,.059,.108,.021,black,'rubber');
     kit.R(0,.024,.329,.082,.019,.063,.008,0x40463f,'cloth');
     for(let j=0;j<4;j++){
      const x=(j-1.5)*.022,tip=.449-.009*j;
      kit.E(x,.018,.364,.012,.016,.015,0x283237,'rubber');
      kit.L(x,.01,.358,x,-.007,.401,.012,0x2c3231,'rubber');
      kit.E(x,-.007,.401,.012,.012,.011,0x181f20,'rubber');
      kit.L(x,-.007,.401,x,-.016,tip,.011,0x262c28,'rubber');
      kit.E(x,-.016,tip,.011,.011,.011,0x131719,'rubber');
     }
     kit.L(.041*side,0,.317,.062*side,-.022,.364,.015,black,'rubber');
     kit.E(.062*side,-.022,.364,.015,.013,.02,0x282b28,'rubber');
     if(side<0){
      kit.D(0,.052,.229,.034,.021,0x313738,'brushed');
      kit.D(0,.066,.229,.029,.006,0x101c1e,'glass');
      kit.L(0,.07,.229,.016,.07,.218,.0023,0xe4ce93);
     }
    }
    if(name==='shin')kit.R(0,-.05,.462,.122,.185,.207,.049,black,'rubber');
    kit.end(group);g.add(group);
   }
  }
  return g;
 }
 const z=new T.Vector3(0,0,1),v=new T.Vector3();
 function aim(group,x,y,a){
  v.set(x,y,a).normalize();group.quaternion.setFromUnitVectors(z,v);
 }
 function pose(g,r,t){
  const {stroke:q,pace:m}=r;
  const {x,z}=g.position;
  g.position.y=.19*sin(z*.37+t*1.15+x*.17)+.16*sin(x*.48-t*.83)-.012+.025*cos(q*2);
  g.rotation.x=.81*(1-m)+.114+.035*cos(2*q);
  g.rotation.z=.29*m*sin(q);
  const head=g.getObjectByName('head');
  head.rotation.set(-g.rotation.x+.023-.191*m,m*.22*sin(q-.45),-g.rotation.z*.59,'ZXY');
  for(let side of [-1,1]){
   const p=q+(side===1?pi:0),pull=sin(p),reach=cos(p);
   const upper=g.getObjectByName('upper'+side),fore=g.getObjectByName('fore'+side);
   upper.position.set(side*.206,0,-.063);
   aim(upper,side*(.74-.44*m+.31*pull*pull),-1+m*(1-.8*pull),-.89*reach*m);
   fore.position.set(0,0,.31).applyQuaternion(upper.quaternion).add(upper.position);
   aim(fore,side*(.14-.32*pull),-.65+m*(.32-.34*pull),m*(-reach-.34)-(1-m)*.65);
   const leg=g.getObjectByName('thigh'+side),calf=g.getObjectByName('shin'+side);
   leg.position.set(.108*side,-.03,.403);
   leg.rotation.x=.181+.204*sin(3*q+side*pi*.5);
   calf.position.set(0,0,.424).applyQuaternion(leg.quaternion).add(leg.position);
   calf.rotation.x=leg.rotation.x-.317+.232*sin(3*q+side*pi*.5-1.45);
  }
 }
 return {make,pose};
})();
