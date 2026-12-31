'use strict';
const Arms=(()=>{
 const T=THREE,F=Finish,pi=Math.PI,steel=0x52585c,graphite=0x25292c,black=0x15191d,ink=0x0d1012,brass=0xa67735,fibre=0x45453e;
 function glove(root,left,z,x,y,articulate=false){
  const b=F.kit(),{R,L,E,B,ring}=b,i=left?-1:1,armx=left?-.2:.17;
  const wrist=[x+i*.026,y-.063,z+.07],elbow=[armx,-.233,.276];
  const point=t=>wrist.map((v,k)=>v+(elbow[k]-v)*t);
  Patrol.fabric(b,new T.Vector3(...wrist),new T.Vector3(...elbow),.045,.076,0x686552);
  L(...point(.03),...point(.144),.053,0x272b23,'rubber');
  // Stitching follows the wrist axis, including while the jacket rotates about the elbow.
  const long=new T.Vector3(...elbow).sub(new T.Vector3(...wrist)).normalize();
  const edge=new T.Vector3(0,1,0).cross(long).normalize();
  const seam=(t,side)=>new T.Vector3(...point(t)).addScaledVector(edge,side*(.044+t*.027)).toArray();
  for(let s of [-1,1])for(let j=0;j<10;j++){
    const t=.162+j*.018;
    L(...seam(t,s),...seam(t+.014,s),.0014,0x958969,'cloth');
  }
  for(let j=0;j<3;j++)L(...point(.043+j*.034),...point(.048+j*.034),.054,0x767063,'cloth');
  const patch=(center,rot,dir)=>{
    const q=new T.Quaternion().setFromEuler(new T.Euler(...rot));
    const stitch=(x,y,z)=>new T.Vector3(x,y,z).applyQuaternion(q).add(new T.Vector3(...center)).toArray();
    for(let j=-2;j<=2;j++){
     if(dir>0)R(...stitch(0,j*.009,.0162),.038,.004,.003,.001,0x302d27,'rubber',rot);
     else R(...stitch(-.011,j*.009,0),.003,.003,.047,.001,0x5b5641,'cloth',rot);
    }
  };
  if(left){
   for(let j=0;j<4;j++){
    E(x-.036,y-.01,z-.023+.021*j,.013,.021,.014,0x33372d,'rubber');
    E(x-.032,y-.022,z-.019+.021*j,.015,.017,.014,0x434235,'rubber');
   }
   patch([x-.048,y-.006,z+.024],[.44,0,-.48],-1);
   L(x-.026,y+.015,z+.038,x-.018,y+.04,z-.012,.014,0x655c45,'cloth');
   R(x-.026,y-.011,z+.016,.058,.092,.121,.024,0x423e34,'rubber',[.46,.03,-.48]);
   R(x-.048,y-.006,z+.024,.022,.061,.067,.01,0x776a50,'cloth',[.44,0,-.48]);
   for(let i=0;i<4;i++){
    const zz=z-.057+i*.025;
    L(x-.019,y-.019,zz,.011,y-.049,zz,.016,0x292a25,'rubber');
    E(.011,y-.049,zz,.016,.016,.014,0x33352a,'rubber');
    L(.011,y-.049,zz,.035,y-.016,zz,.015,0x383932,'rubber');
    E(.036,y-.012,zz,.016,.026,.013,0x30312a,'rubber');
   }
   L(x-.018,y+.005,z+.028,x,y+.032,z-.028,.019,0x414437,'rubber');
   E(x,y+.031,z-.03,.017,.018,.028,0x272b27,'rubber');
  }else{
   R(x,y-.024,z+.042,.097,.11,.093,.033,0x272a25,'rubber',[-.4,0,-.37]);
   R(x+.014,y-.025,z+.074,.065,.083,.033,.014,0x504f42,'cloth',[-.32,.22,-.26]);
   const digits=articulate?F.kit():b;
   for(let j=0;j<4;j++){
    digits.E(-.022,y-.004-j*.023,z-.032,.019,.012,.017,0x352f25,'rubber');
    digits.E(x+.011,y-j*.023,z-.004,.024,.016,.031,0x353933,'rubber');
    digits.L(x+.012,y-j*.023,z-.013,-.019,y-j*.023,z-.023,.013,0x272a27,'rubber');
   }
   for(let j=0;j<4;j++){
    const yy=y+.001-j*.022;
    digits.E(x+.012,yy,z-.006,.018,.014,.024,0x383d36,'rubber');
    digits.R(x+.028,yy,z-.003,.011,.015,.033,.004,0x5c5848,'cloth',[.07,.19,-.04]);
    for(let k=-1;k<=1;k++)digits.R(x+.034,yy,z+k*.007,.003,.013,.003,.001,0x222623,'rubber');
    digits.L(x+.018,yy+.009,z-.016,x+.024,yy+.009,z+.018,.0012,0x89785f,'cloth');
   }
   patch([x+.014,y-.025,z+.074],[-.32,.22,-.26],1);
   E(x+.013,y+.026,z-.053,.014,.014,.014,0x36382f,'rubber');
   E(.001,y+.025,z-.061,.013,.012,.014,0x262822,'rubber');
   E(x+.016,y+.02,z-.038,.016,.015,.019,0x3c3f35,'rubber');
   if(articulate){
    const fingers=digits.end(root);fingers.name='fingers';
    fingers.position.set(.034,-.02,.012);
    for(const o of fingers.children)o.position.sub(fingers.position);
   }
   L(x+.023,y+.008,z,x+.013,y+.026,z-.053,.014,0x393d31,'rubber');
   L(x+.013,y+.026,z-.053,0,y+.025,z-.061,.011,0x262822,'rubber');
   L(x-.012,y+.002,z+.052,-.036,y+.018,z+.044,.019,0x47493c,'rubber');
   E(-.036,y+.018,z+.044,.019,.019,.019,0x454539,'rubber');
   L(-.036,y+.018,z+.044,-.041,y+.022,z-.017,.018,0x33342b,'rubber');
   E(-.039,y+.021,z-.012,.014,.016,.023,0x403c30,'rubber');
   for(let j=0;j<4;j++)L(-.056,y+.018,z+j*.006,-.055,y+.027,z+.003+j*.006,.0014,0x84785f,'cloth');
  }
  const group=b.end(root);group.name=left?'support':'grip';
  if(articulate&&!left)group.add(root.getObjectByName('fingers'));
  // The elbow joint follows the wrist, while the jacket continues to the shoulder off camera.
  const jacket=F.kit();
  Patrol.fabric(jacket,new T.Vector3(),new T.Vector3(0,1,0),.078,.102,0x626050);
  jacket.E(0,.018,0,.077,.14,.077,0x555342,'cloth');
  const upper=jacket.end(root);upper.name=left?'leftSleeve':'rightSleeve';
  upper.userData.joint=elbow;
 }
 function pistol(root){
  const frame=F.kit(),{B,R,L,E,ring}=frame;
  R(0,-.041,-.011,.055,.127,.075,.012,graphite,'rubber',[-.23,0,0]);
  R(0,.018,-.111,.056,.038,.212,.008,0x34383a,'rubber');
  R(0,.006,-.17,.048,.027,.098,.006,graphite);
  R(0,.017,.001,.051,.023,.036,.007,black);
  for(let i of [-1,1]){
   R(i*.028,.018,-.071,.004,.014,.028,.002,steel);
   L(i*.029,.015,-.048,i*.029,.015,-.031,.006,black);
   for(let j=0;j<4;j++)L(.031*i,.015,-.047+.004*j,.031*i,.021,-.047+.004*j,.001,steel);
   for(let j=0;j<3;j++)L(i*.027,-.009,-.145-j*.022,i*.027,.004,-.145-j*.022,.0031,ink);
  }
  R(0,-.029,-.078,.016,.011,.069,.004,graphite);
  R(0,-.012,-.112,.017,.048,.011,.004,graphite);
  L(0,-.021,-.068,0,.003,-.074,.006,black);
  L(0,.061,-.064,0,.061,-.254,.0175,0x363839,'brushed');
  L(0,.061,-.25,0,.061,-.255,.011,ink);
  frame.end(root);
  const b=F.kit();
  const shell=new T.Shape();
  shell.moveTo(-.024,.037);shell.lineTo(-.024,.066);shell.lineTo(-.017,.078);shell.lineTo(.017,.078);shell.lineTo(.024,.066);shell.lineTo(.024,.037);shell.closePath();
  b.part(new T.ExtrudeGeometry(shell,{depth:.234,bevelThickness:.0016,bevelSize:.0016,bevelSegments:2}),0,0,-.233,1,1,1,0x8b7e67,'anodized');
  b.R(0,.036,-.118,.051,.006,.241,.002,0x222326);
  b.R(0,.057,.002,.038,.034,.007,.003,0x151719);
  b.R(0,.056,.006,.032,.029,.004,.003,0x434548);
  for(let j=0;j<8;j++)b.B(.0,.044+j*.0034,.008,.029,.0011,.0009,0x14181a,'anodized');
  b.L(0,.057,.008,0,.057,.011,.0052,ink,'brushed');
  b.L(0,.057,.011,0,.057,.012,.0024,0xb39d73,'brushed');
  for(let i of [-1,1]){
   for(let j=0;j<15;j++){
    const z=-.012-j*.0066-(j>7?.115:0);
    b.R(i*.02545,.054,z,.0021,.027,.0035,.0009,0x272726,'anodized',[-.28,0,0]);
    b.B(i*.026,.054,z+.002,.0009,.026,.0006,0xc7bca3,'brushed',[-.28,0,0]);
   }
   for(let j=0;j<4;j++){
    b.R(.021*i,.073,-.12-j*.024,.005,.004,.017,.001,ink,'anodized',[0,0,.54*i]);
   }
   b.R(i*.0257,.065,-.112,.001,.002,.096,.0004,0xd3c7ab,'brushed');
   b.L(.026*i,.048,-.073,.027*i,.048,-.073,.003,0x191a19,'brushed');
   b.L(.027*i,.048,-.073,.028*i,.048,-.073,.0015,0x9b9b97,'brushed');
  }
  b.R(.002,.08,-.098,.028,.003,.06,.001,ink);
  b.R(.002,.081,-.097,.023,.003,.052,.001,0x6c7172,'brushed');
  for(let j=0;j<3;j++)b.R(0,.080,-.147-j*.024,.019,.002,.015,.0008,black);
  b.R(0,.084,-.22,.007,.01,.012,.002,black);
  optic(b,0,-.031,.115);
  const slide=b.end(root);slide.name='slide';
  stamp(slide,-.02576,.054,-.119,.072,.012,'9 × 19   /   0417');
 }
 function stamp(parent,x,y,z,w,h,s){
  const c=document.createElement('canvas');c.width=512;c.height=96;
  const g=c.getContext('2d');g.fillStyle='#181c1d';g.fillRect(0,0,512,96);
  g.fillStyle='#cbc8b7';g.font='bold 52px monospace';g.textAlign='center';g.fillText(s,256,66,465);
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const plate=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map,roughness:.61,metalness:.22}));
  plate.position.set(x,y,z);plate.rotation.y=-pi/2;parent.add(plate);
 }
 function optic(b,k,z,y){
  const {R,L,ring,B,D}=b,a=k===0?.030:.042,d=k===0?.027:.044;
  R(0,y-a-.001,z-.008,a*1.96,.013,d*2,.003,black);
  R(0,y-a+.005,z,a*2,.011,d,.003,0x434646);
  if(k===4){
   for(let j=0;j<16;j++)ring(0,y,z-.011*j,.045+.002*Math.cos(j*.53),.0074,j===1||j===14?0x736a52:black);
   for(let j of [-1,1])R(j*.041,y-.025,z-.05,.015,.052,.026,.004,black);
   D(0,y+.053,z-.083,.023,.021,steel,'anodized');
   D(0,y+.064,z-.083,.024,.006,black,'rubber');
   L(-.043,y,z-.082,-.066,y,z-.082,.018,graphite,'anodized');
   for(let j=0;j<30;j++)B(Math.sin(j*pi/15)*.051,y+Math.cos(j*pi/15)*.051,z-.029,.003,.003,.039,graphite,'rubber',[0,0,-j*pi/15]);
  }else{
   const sh=new T.Shape(),hole=new T.Path();
   sh.moveTo(-1,-.82);sh.lineTo(-.91,.42);sh.bezierCurveTo(-.88,1.18,.88,1.18,.91,.42);sh.lineTo(1,-.82);sh.closePath();
   hole.moveTo(-.807,-.66);hole.lineTo(.807,-.66);hole.lineTo(.752,.38);hole.bezierCurveTo(.736,.993,-.736,.993,-.752,.38);hole.closePath();sh.holes.push(hole);
   const hood=new T.ExtrudeGeometry(sh,{depth:1,bevelThickness:.029,bevelSize:.027,bevelSegments:2});
   b.part(hood,0,y,z-d*.51,a,a,d,0x24292a,'anodized');
   b.part(hood,0,y,z+d*.52,a*.987,a*.987,d*.07,0x4b4b47,'anodized');
   b.part(hood,0,y,z+d*.60,a*.957,a*.957,d*.075,0x1e2021,'rubber');
   const pane=new T.ShapeGeometry(new T.Shape(hole.getPoints()));
   b.part(pane,0,y,z-.005,a,a,1,0x6aaeb8,'lens');
   for(let i of [-1,1]){
    const x=i*a*.85,Y=y-.52*a;
    R(x,Y,z,.013,.021,d+.011,.004,graphite);
    L(x,Y,z+d*.5,x,Y,z+d*.5+.007,.0042,0x858074,'anodized');
    L(x,Y,z+d*.5+.007,x,Y,z+d*.5+.008,.0025,ink,'rubber');
    B(x,Y,z+d*.5+.0082,.005,.00072,.0005,steel,'brushed',[0,0,.52]);
    L(x,Y,z,x+i*.011,Y,z,.009,ink,'rubber');
    L(x+i*.011,Y,z,x+i*.013,Y,z,.006,steel,'brushed');
   }
   R(0,y-.78*a,z+d*.46,a*1.29,.011,d*.58,.003,black);
   for(let j=-3;j<=3;j++)B(j*.004,y-.78*a,z+d*.76,.001,j===0?.006:.002,.001,j===0?0xe19739:0x93938c,'enamel');
  }
 }
 function longarm(root,k){
  const b=F.kit(),{B,R,L,D,E,ring}=b,c=k===2?0x857359:k===3?0x534c42:0x303639,front=[0,-.428,-.651,-.718,-.815][k];
  if(k===4){
   const o=F.put(root,'rifle',0,.022,-.276,1,pi/2);
   optic(b,k,-.132,.147);
   R(0,.081,-.126,.05,.022,.18,.007,steel);
  }else{
   R(0,.012,-.151,.078,.101,.332,.015,c);
   R(0,.053,-.151,.069,.044,.339,.008,graphite);
   R(0,.044,.015,.054,.051,.031,.009,black);
   R(0,-.046,-.023,.053,.133,.066,.011,black,'rubber',[-.33,0,0]);
   if(k===3){
    L(0,.044,-.27,0,.044,front,.027,steel);
    L(0,-.014,-.25,0,-.014,front+.04,.022,graphite);
    const pump=F.kit();
    pump.R(0,-.003,-.391,.081,.068,.195,.022,0x443026,'rubber');
    for(let j=0;j<14;j++)pump.R(0,-.003,-.302-j*.013,.084,.074,.006,.003,0x252525);
    pump.end(root).name='pump';
   }else{
    L(0,.026,-.26,0,.026,front,.021,graphite);
    const d=-front-.34;
    R(0,.025,-.266-d*.5,.081,.088,d,.017,c);
    for(let i of [-1,1]){
     for(let j=0;j<d/.032;j++){
      const z=-.28-j*.031;
      R(i*.0405,.035,z,.003,.019,.025,.004,0x99886a);
      R(i*.042,.035,z,.002,.014,.021,.002,0x121819);
      R(i*.0405,.006,z,.002,.006,.02,.002,0x282923);
     }
     R(i*.0405,.02,-.266-d*.5,.003,.003,d,.001,steel,'brushed');
     R(i*.041,.016,-.274,.004,.061,.011,.002,graphite);
     for(let j of [-1,1])L(i*.042,.016+.021*j,-.274,i*.044,.016+.021*j,-.274,.003,0x858278,'brushed');
    }
    for(let j=0;j<Math.floor((d-.053)/.015);j++)R(0,.074,-.322-j*.015,.048,.012,.008,.002,c);
    for(let j=0;j<4;j++)ring(0,.032,front+.04-j*.007,.031,.003,0x3c4240);
    if(k===2){
     R(0,.081,front+.099,.022,.026,.041,.004,graphite);
     L(0,.093,front+.11,0,.093,front+.158,.009,black,'brushed');
     R(-.053,.022,front+.153,.029,.042,.123,.009,graphite);
     L(-.056,.024,front+.12,-.056,.024,front+.205,.017,0x232521,'brushed');
     for(let j=0;j<8;j++)ring(-.056,.024,front+.20-.005*j,.017,.0016,0x333734);
    }
    
   }
   for(let i of [-1,1]){
    R(.041*i,.019,-.111,.005,.021,.097,.002,ink);
    R(.043*i,.018,-.095,.005,.013,.05,.002,0x797d7b,'brushed');
    L(.043*i,.018,-.08,.069*i,.018,-.08,.007,black);
    L(.037*i,-.012,-.054,.045*i,-.012,-.054,.005,steel,'brushed');
    R(.035*i,.005,-.222,.01,.048,.027,.004,graphite);
   }
   for(let i of [-1,1]){
    for(let j=0;j<10;j++)B(i*.039,.041,-.014-j*.007,.005,.02,.003,0x24282a,'rubber',[-.16,0,0]);
    for(let j=0;j<4;j++){
     const z=-.022-j*.072;
     L(i*.038,-.019,z,i*.042,-.019,z,.005,0x94928b,'brushed');
     L(i*.042,-.019,z,i*.043,-.019,z,.003,black,'rubber');
    }
    L(i*.041,.002,-.042,i*.041,-.009,-.073,.004,0x565552,'brushed');
    L(i*.039,.003,-.079,i*.042,.003,-.079,.002,0xe1331a,'enamel');
   }
   stamp(root,-.0396,-.001,-.157,.076,.015,['','9 × 19','5.56 × 45','12 GA'][k]);
   R(0,.074,-.149,.05,.015,.331,.003,steel);
   for(let j=0;j<21;j++)R(0,.085,-.001-j*.015,.058,.014,.008,.002,graphite);
   L(0,.032,front+.047,0,.032,front-.047,.031,graphite);
   for(let j=0;j<4;j++)ring(0,.032,front-.013*j,.031,.003,black);
   if(k!==3)optic(b,k,-.103,.137);
   else {ring(0,.112,-.033,.018,.005,black);R(0,.082,front+.051,.008,.062,.011,.002,black);}
  }
  b.end(root);
 }
 function create(k){
  const root=new T.Group();
  Yard.mats.lens??=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.13,side:T.DoubleSide,depthWrite:false});
  if(k>=5)Rifles.make(root,k,optic,stamp);else if(k)longarm(root,k);else pistol(root);
  glove(root,false,k?-.018:-.034,.023,-.02);
  glove(root,true,k?(k===3?-.392:-.334):-.067,-.042,k?-.034:-.037);
  if(k>=5)return root;
  const mag=F.kit();
  if(!k){
   mag.R(0,-.102,.004,.059,.017,.071,.004,black);
   mag.R(0,-.053,-.007,.035,.091,.043,.003,steel,'brushed',[-.23,0,0]);
  }
  else if(k<3){
   mag.R(0,-.094,-.177,.054,.172,k===1?.06:.108,.011,graphite,'anodized',[.14,0,0]);
   mag.R(0,-.179,-.19,.06,.024,k===1?.063:.105,.005,black);
   for(let s of [-1,1])for(let j=-1;j<=1;j++)mag.R(s*.027,-.112,-.188+.016*j,.004,.111,.005,.002,0x484c48,'anodized',[.14,0,0]);
  }
  mag.end(root).name='clip';
  return root;
 }
 function pose(o,k,m,zoom,step,pace,t,recoil,phase,dip,dt){
  const ease=(a,b,u)=>{const v=Math.max(0,Math.min(1,(u-a)/(b-a)));return v*v*(3-2*v)};
  const hold=(a,b,c,d,u)=>ease(a,b,u)*(1-ease(c,d,u));
  const reload=hold(0,.24,.74,1,phase),pull=hold(.24,.46,.56,.78,phase);
  const grasp=hold(.06,.231,.80,.99,phase),boltCycle=hold(.77,.865,.88,.948,phase);
  const pose=o.userData;
  const mix=1-Math.exp(-Math.min(dt,.12)*12);
  pose.speed=(pose.speed||0)+(pace-(pose.speed||0))*mix;
  pose.lower=(pose.lower||0)+(dip-(pose.lower||0))*mix;
  pace=pose.speed;dip=pose.lower;
  const breathe=Math.sin(2.21*t)+.23*Math.sin(4.42*t+.51);
  const motion=Math.cos(m.walk||0);
  recoil*=([1,.64,.94,1.32,1.2,1.07,.69][k]);
  const ads=Number(zoom),iron=[.115,.137,.137,.112,.147,.132,.132][k],idle=1-ads;
  const swing=idle*pace,base=k>=5?.49:k?.436:.354;
  pose.swap=pose.swap==null?.11:pose.swap*Math.exp(-dt*12);
  dip+=pose.swap;
  const q=m.last==null?99:t-m.last;
  const action=Math.max(0,Math.sin(pi*Math.min(1,q/.123)));
  const pump=k===3&&q<.52&&q>.1?.099*Math.sin((q-.1)*pi/.42):0;
  o.position.set((k?.175:.144)*idle+.011*swing*step-.027*reload+idle*.003*breathe,
   -iron-(k?.072:.059)*idle+.054*reload+.007*motion*swing-dip+.017*recoil+(idle*.003+.00042)*breathe,
   -base-.024*ads+.038*recoil-.013*reload+.007*motion*swing);
  o.rotation.set(.107*recoil+.098*reload-dip+.008*swing*motion,(k?.227:.297)*idle+.53*reload+step*.014*swing,-.103*idle-.61*reload+.019*step*swing-.043*recoil);
  if(m.inspectGun>0){
   const t=hold(0,.32,.65,1,m.inspectGun/2.4);
   o.rotation.y+=t*(.88+.12*Math.sin(2.6*m.inspectGun));o.rotation.z+=t*.36;o.rotation.x+=t*.16;
   o.position.x+=t*(k?.071:.033);o.position.y+=t*.124;o.position.z-=t*(k?.21:.084);
  }
  const slide=o.getObjectByName('slide');if(slide)slide.position.z=m.mag? .047*action:.046;
  const fore=o.getObjectByName('support'),clip=o.getObjectByName('clip'),bolt=o.getObjectByName('bolt');
  const travel=k===3?0:pull*(k?.278:.168);
  if(bolt)bolt.position.z=.051*action+.067*boltCycle;
  clip.position.set(-.045*pull,-travel,(k===5?-.046:.017)*pull);
  clip.rotation.x=k===5?.22*pull:0;
  const reach=k===3?.216:k===4?.112:k?.151:.064;
  fore.position.set(-.051*pull-.023*Math.sin(grasp*pi)+.037*boltCycle,
   -(k?.089:.045)*grasp-travel+.052*boltCycle+(k===3?.036*reload*Math.sin(phase*8*pi):0),
   pump+reach*grasp+(k===5?-.046:.017)*pull+.134*boltCycle);
  fore.rotation.z=-.15*grasp;
  for(const side of [-1,1]){
   const upper=o.getObjectByName(side<0?'leftSleeve':'rightSleeve');
   const hand=side<0?fore:o.getObjectByName('grip');
   const pos=upper.position.fromArray(upper.userData.joint).applyQuaternion(hand.quaternion).add(hand.position);
   const endpoint=new T.Vector3(side*.225,-.59,.065).sub(o.position).applyQuaternion(o.quaternion.clone().invert());
   const dir=endpoint.sub(pos);upper.scale.y=dir.length();
   upper.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());
  }
  const handle=o.getObjectByName('pump');if(handle)handle.position.z=pump;
 }
 return {create,pose,glove};
})();
