'use strict';
const Patrol=(()=>{
 const T=THREE,F=Finish,pi=Math.PI,ink=0x171a1b,gray=0x424540,web=0x37382e,buckle=0x6c6a54;
 // Cross sections of a fabric sleeve. The folds follow the long axis of the limb.
 function fabric(b,a,end,r,R,tint){
  const delta=new T.Vector3().subVectors(end,a),len=delta.length();
  const turn=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());
  const cuts=[0,.08,.17,.36,.45,.48,.55,.71,.75,.84,.9,1],bulge=[.75,.96,1.04,1,.98,1.13,.94,.98,1.08,.93,1.06,.79];
  const geo=new T.CylinderGeometry(1,1,1,12,cuts.length-1,true);
  const p=geo.attributes.position;
  for(let j=0;j<p.count;j++){
   let i=Math.floor(j/13),u=cuts[i],a=j%13*pi/6;
   let w=(r*u+R*(1-u))*bulge[i]*(1+.023*Math.sin(a*4+u*6));
   p.setXYZ(j,p.getX(j)*w/r,.5-u+.024*Math.sin(pi*u)*Math.sin(a*2+i*.17),p.getZ(j)*w/r);
  }
  geo.computeVertexNormals();
  b.part(geo,(a.x+end.x)/2,(a.y+end.y)/2,(a.z+end.z)/2,r,len,r,tint,'cloth',turn);
 }
 function plate(o){
  const root=new T.Group(),base=F.kit(),b=F.kit();
  base.R(0,.055,0,.69,.11,.48,.03,0x39363a);
  base.R(0,.41,0,.084,.78,.082,.01,0x594b39);
  for(const i of [-1,1])base.L(.27*i,.11,0,0,.4,0,.024,0x544638,'brushed');
  base.end(root);
  b.R(0,.32,0,.46,.65,.054,.031,0xa59779,'enamel');
  b.R(0,.68,0,.66,.59,.057,.062,0xc4b799,'enamel');
  b.R(0,1.08,0,.34,.32,.053,.055,0xc4b799,'enamel');
  for(const [i,r] of [.237,.191,.158,.106,.07].entries())b.L(0,.68,.032+i*.003,0,.68,.035+i*.003,r,[0x282924,0xc4b799,0x2d312e,0xc4b799,0xb4371a][i],'enamel');
  const body=b.end(root);body.position.y=.64;
  return {o,root,body,shadow:F.shadow(root,0,0,.12,1.3,.88)};
 }
 function make(o){
  if(o.target)return plate(o);
  const friendly=!o.gun,heavy=o.k===2,b=F.kit(),{R,L,B,D,E,ring}=b,root=new T.Group();
  const coat=friendly?0xc35e22:o.k===1?0x475862:heavy?0x6f7653:0x88795f,armor=friendly?0xe78339:heavy?0x545839:0x383b36;
  const V=(...a)=>new T.Vector3(...a),sew=(a,z,r,w,c)=>fabric(b,V(...a),V(...z),r,w,c);
  // Layers of field jacket, belt, carrier, webbing and radio.
  E(0,.95,.005,.207,.169,.15,coat,'cloth');
  R(0,1.23,-.008,.405,.536,.296,.114,coat,'cloth',[-.12,0,0]);
  R(0,1.274,-.045,.412,.401,.338,.069,armor,'cloth');
  R(0,1.015,-.01,.423,.084,.328,.031,web,'rubber');
  R(0,1.02,-.184,.104,.058,.021,.01,buckle);
  R(0,1.295,.158,.336,.443,.19,.069,coat,'cloth');
  R(0,1.284,.248,.28,.265,.109,.041,web,'cloth');
  L(-.145,1.31,.19,-.17,1.743,.238,.007,ink);
  for(let j=0;j<6;j++){
   B(0,1.105+j*.052,-.222,.352,.022,.018,0x262924,'cloth');
   B(0,1.17+j*.042,.303,.223,.018,.019,armor,'cloth');
  }
  for(let j=-1;j<2;j++){
   R(.105*j,1.169,-.231,.101,.176,.087,.016,0x4a4d39,'cloth');
   R(.105*j,1.229,-.273,.095,.061,.022,.01,web,'cloth');
   B(.105*j,1.179,-.28,.021,.089,.017,ink);
   B(.105*j,1.154,-.29,.033,.025,.015,buckle);
  }
  for(let i of [-1,1]){
   R(.182*i,1.444,-.049,.095,.09,.318,.031,web,'rubber');
   R(.193*i,1.028,-.132,.082,.133,.111,.019,coat,'cloth');
  }
  // Helmet, band, visor, headset, fabric hood and respirator.
  D(0,1.503,-.067,.139,.103,0x534f3d,'cloth');
  E(-.01,1.641,-.109,.118,.161,.128,0x444537,'cloth');
  E(-.01,1.72,-.098,.158,.129,.166,armor,'cloth');
  E(-.01,1.702,-.115,.164,.049,.186,web,'rubber');
  R(-.01,1.739,-.261,.054,.069,.02,.008,ink);
  R(-.01,1.66,-.21,.231,.083,.084,.034,ink,'rubber');
  for(let i of [-1,1]){
   R(-.01+i*.053,1.66,-.243,.096,.062,.032,.014,0x6b614b,'glass',[0,-i*.27,0]);
   L(-.011+i*.127,1.631,-.103,-.011+i*.158,1.631,-.103,.063,0x303128,'rubber');
   L(-.009+i*.124,1.73,-.125,-.006+i*.155,1.633,-.138,.01,0x696458);
  }
  E(-.01,1.567,-.214,.084,.079,.074,0x282923,'rubber');
  L(-.01,1.572,-.265,-.01,1.562,-.297,.043,web);
  ring(-.01,1.561,-.297,.04,.006,ink);
  for(let k=0;k<3;k++)B(-.01,1.548+k*.013,-.302,.049,.006,.012,ink);
  // Shooting arm and supporting arm reach different points on the weapon.
  for(let i of [-1,1]){
   const shoulder=[i*.23,1.399,-.038],elbow=friendly?[i*.278,1.117,-.02]:i<0?[-.33,1.196,-.255]:[.203,1.187,-.276];
   const hand=friendly?[i*.234,.97,-.215]:i<0?[-.088,1.338,-.433]:[-.033,1.4,-.66];
   E(...shoulder,.109,.107,.128,coat,'cloth');
   sew(shoulder,elbow,.102,.079,coat);
   E(...elbow,.091,.085,.095,web,'rubber');
   sew(elbow,hand,.081,.057,coat);
   E(...hand,.061,.071,.078,ink,'rubber');
   let k=V(...shoulder),u=V(...elbow);
   L(...k.clone().lerp(u,.22).toArray(),...k.clone().lerp(u,.46).toArray(),.107,friendly?0xe9dbab:0xba5023,'cloth');
  }
  if(!friendly){
   R(-.069,1.425,-.284,.068,.117,.285,.012,web,'rubber');
   R(-.069,1.437,-.499,.079,.11,.337,.013,0x373735);
   R(-.069,1.322,-.537,.058,.211,.096,.011,ink);
   L(-.069,1.449,-.56,-.069,1.449,-.976,.025,ink);
   L(-.069,1.449,-.929,-.069,1.449,-.988,.034,gray);
   L(-.069,1.521,-.389,-.069,1.521,-.537,.033,ink);
   for(let j=0;j<6;j++)D(-.069,1.445,-.631-j*.025,.049,.076,gray);
  }
  const body=b.end(root),legs=[];
  body.position.y=0;
  for(let i of [-1,1]){
   const a=F.kit(),leg=new T.Group();root.add(leg);leg.position.set(.11*i,.921,0);
   fabric(a,V(0,.017,0),V(0,-.395,0),.116,.089,coat);
   a.E(0,-.036,.003,.111,.084,.115,coat,'cloth');
   a.R(i*.092,-.217,.016,.081,.185,.168,.031,0x494938,'cloth');
   a.R(i*.113,-.19,.016,.071,.067,.171,.021,web,'cloth');
   a.D(0,-.314,0,.108,.038,web,'rubber');
   a.end(leg);
   const q=F.kit();fabric(q,V(0,-.031,0),V(0,-.367,.007),.086,.071,coat);
   q.E(0,0,0,.092,.101,.087,coat,'cloth');
   q.E(0,-.017,-.067,.08,.105,.041,0x323531,'rubber');
   q.D(0,-.321,.012,.077,.153,0x282821,'rubber');
   const shin=q.end(leg);shin.position.y=-.399;
   const shoe=F.kit();
   shoe.R(0,-.044,-.042,.157,.119,.274,.044,0x302e25,'rubber');
   shoe.R(0,-.096,-.043,.164,.039,.284,.013,ink,'rubber');
   for(let j=0;j<3;j++)shoe.B(0,.04+j*.021,-.064,.095,.012,.015,buckle,'cloth');
   const boot=shoe.end(shin);boot.position.y=-.367;
   legs.push({leg,shin,boot,i});
  }
  const shadow=F.shadow(root,0,.018,0,1.27,.71);
  return {root,body,legs,o,shadow};

 }
 function move(rig,r,l,t){
  const {o,root,body,legs,shadow}=rig;
  if(o.target){
   root.position.set(Deck3.X(o.x),0,Deck3.Z(o.y));
   body.rotation.x=-.38*Math.sin((o.hit||0)*pi/.17);return;
  }
  root.visible=o.gun?true:!!l.survivor;
  const u=o.hp<=0?Math.min(1,Math.max(0,(r.seconds-(o.fell??-1))/.61)):0;
  const fall=u*u*(3-2*u),target=o.stun||u?0:Math.min(1,(o.v||0)/41),cycle=o.walk||0;
  const dt=Math.max(0,Math.min(.1,t-(rig.at??t)));rig.at=t;
  const pace=rig.speed=(rig.speed??target)+(target-(rig.speed??target))*(1-Math.exp(-dt*14));
  const yaw=o.dir??1.57;
  rig.yaw??=yaw;rig.yaw+=Math.atan2(Math.sin(yaw-rig.yaw),Math.cos(yaw-rig.yaw))*(1-Math.exp(-dt*18));
  const gait=pace*Math.sin(cycle),strafe=(o.stride??0)-(o.dir??0);
  const shock=(o.hit||0)/.17,stun=o.stun>0?1:0;
  const recoil=Math.max(0,1-(r.seconds-(o.flashAt??-2))/.22);
  root.position.set(Deck3.X(o.x),fall*.27,Deck3.Z(o.y)-fall*.18);
  root.rotation.set(-fall*pi*.492,-pi*.5-rig.yaw,fall*.066,'YXZ');
  shadow.visible=!u;
  body.position.y=-.064+.007*Math.sin(t*3.2+(o.phase||0))+.022*Math.abs(gait)-.017-.082*stun;
  body.rotation.x=.008+.129*shock-.182*stun+.057*recoil+(o.alert?0:-.105);
  body.rotation.y=.038*gait;body.rotation.z=.027*gait;
  // Solve each planted heel against the deck and flex the knee during the recovery swing.
  for(let {leg,shin,boot,i} of legs){
   const lift=pace*Math.max(0,Math.cos(cycle)*i)**2;
   const forward=i*(.044+.24*gait*Math.cos(strafe));
   const across=i*(.038+.136*gait*Math.sin(strafe));
   const height=.722-.106*lift-.094*stun-.11*fall;
   const length=Math.min(.765,Math.hypot(forward,across,height));
   const bend=Math.acos((length*length-.399**2-.367**2)/(2*.399*.367));
   leg.position.y=.839-.094*stun+.017*gait*gait-.009*pace;
   leg.rotation.x=Math.atan2(forward,height)+Math.asin(.367*Math.sin(bend)/length)+.24*fall;
   leg.rotation.z=Math.atan2(across,height);
   shin.rotation.x=-bend;
   boot.rotation.set(bend-leg.rotation.x-.26*lift,.09*i,-leg.rotation.z);
  }
 }
 return {make,move,fabric};
})();
