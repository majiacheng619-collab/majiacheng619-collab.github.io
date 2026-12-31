'use strict';
// The field pack, the manifest and the shop all inspect the same meshes.
const Counter=(()=>{
 const T=THREE,pi=Math.PI,half=pi/2,front=[half,0,0];
 const steel=0x88929a,coal=0x242829,black=0x141819,green=0x525a46,khaki=0x89765a,white=0xe8e5d9,red=0x993522,gold=0xd69a36,copper=0xb86839;
 const face=(b,x,y,z,w,h,text,bg='#1e2426',fg='#edece1')=>b.B(x,y,z,w,h,.005,0xffffff,Yard.label(text,bg,fg));
 // Tailored panels are cut to a profile and bowed around the wearer.
 function panel(b,x,y,z,w,h,d,c,mat='cloth',cut=.22,curve=.06,soft=true){
  const shape=new T.Shape();
  shape.moveTo(-.46,-.5);shape.quadraticCurveTo(-.5,-.5,-.5,-.44);
  shape.lineTo(-.5,.5-cut);shape.lineTo(-.5+cut*.82,.49);
  shape.quadraticCurveTo(0,.512,.5-cut*.82,.49);
  shape.lineTo(.5,.5-cut);shape.lineTo(.5,-.44);shape.quadraticCurveTo(.5,-.5,.46,-.5);
  shape.closePath();
  const g=new T.ExtrudeGeometry(shape,{depth:1,bevelEnabled:true,bevelSegments:4,steps:1,bevelSize:.013,bevelThickness:.094,curveSegments:8});
  // Split every triangle twice, so the large faces follow the bend.
  let a=g.attributes.position.array;
  for(let step=0;step<2;step++){
   const next=[];
   for(let i=0;i<a.length;i+=9){
    const v=[0,3,6].map(j=>[a[i+j],a[i+j+1],a[i+j+2]]);
    const [A,B,C]=v,[ab,bc,ca]=v.map((q,n)=>q.map((e,k)=>(e+v[(n+1)%3][k])*.5));
    next.push(...A,...ab,...ca,...ab,...B,...bc,...ca,...bc,...C,...ab,...bc,...ca);
   }
   a=next;
  }
  const uv=[];
  for(let i=0;i<a.length;i+=3){
   const u=a[i],v=a[i+1];
   const wrinkle=soft?.006*Math.sin(37*v+14*u)*Math.sin(15*v-11*u)*Math.pow(Math.abs(u)*2,2):0;
   a[i+2]=a[i+2]-.5+(wrinkle-curve*u*u*4)/d;uv.push(u+.5,v+.5);
  }
  const part=new T.BufferGeometry();
  part.setAttribute('position',new T.Float32BufferAttribute(a,3));
  part.setAttribute('uv',new T.Float32BufferAttribute(uv,2));part.computeVertexNormals();
  b.part(part,x,y,z,w,h,d,c,mat);
 }
 function webbing(b,x,y,z,w,n,c){
  for(let i=0;i<n;i++){
   const v=y+i*.096;
   b.R(x,v-.005,z-.007,w+.008,.073,.017,.005,0x11140f,'rubber');
   b.R(x,v,z,w,.065,.021,.007,c,'cloth');
   for(const j of [-1,1])b.B(x,v+j*.025,z+.011,w-.008,.002,.002,0x86816a,'cloth');
   for(let j=1;j<6;j++)b.B(x-w*.5+j*w/6,v,z+.011,.008,.065,.006,0x26261f,'cloth');
  }
 }
 function satchel(b,kind,tier){
  const {R,B,D,E,ring,L}=b,c=[0x282b2c,0x464735,0x594636,0x282c2d][tier],trim=[0x191c1d,0x363628,0x413323,0x191e21][tier];
  const strap=tier===1?0x55523d:tier===2?0x695344:0x343638;
  const buckle=(x,y,z,w=.105)=>{
   R(x,y,z,w,.091,.027,.01,0x131616,'rubber');
   for(let j of [-1,1])R(x,y+j*.019,z+.015,w*.71,.018,.01,.004,trim,'cloth');
   R(x,y,z+.023,w*.88,.012,.012,.005,0x242724);
  };
  if(kind===0){
   // Composite shell with a rolled edge, side rails, liner and chin straps.
   const geo=new T.SphereGeometry(1,44,23,0,pi*2,0,1.79);
   b.part(geo,0,0,0,.525,.477,.629,c,'paint');
   b.part(geo,0,-.019,0,.492,.457,.595,black,'rubber',[0,0,0]);
   for(let i=0;i<48;i++){
    const a=i*pi/24,d=a+pi/24;
    L(.517*Math.sin(a),-.097,.618*Math.cos(a),.517*Math.sin(d),-.097,.618*Math.cos(d),.025,trim,'rubber');
   }
   for(const s of [-1,1]){
    R(.502*s,.018,-.009,.057,.098,.476,.022,trim,'rubber');
    for(let j=0;j<4;j++)R(s*.531,.022,-.17+j*.108,.024,.051,.072,.011,black);
    for(const j of [-1,1])L(.401*s,-.08,.248*j,.243*s,-.439,.351,.028,trim,'cloth');
    R(s*.36,-.046,.48,.107,.118,.079,.021,trim);
    D(s*.36,-.046,.522,.027,.017,steel,'brushed',front);
    if(tier>1){R(s*.469,-.092,-.016,.162,.337,.292,.071,c,'paint');R(s*.539,-.093,-.016,.064,.231,.213,.028,trim,'rubber');}
   }
   R(0,-.444,.352,.523,.089,.107,.034,black,'rubber');
   R(0,.076,.616,.238,.231,.051,.023,coal);R(0,.068,.649,.141,.124,.036,.016,steel);
   for(let i=0;i<3;i++)D(.079*Math.sin(i*2*pi/3),.071+.08*Math.cos(i*2*pi/3),.679,.018,.017,black,'brushed',front);
   if(tier===3)R(0,-.149,.553,.793,.256,.076,.036,0x556575,'glass');
   return;
  }
  const bag=kind===3,rig=kind===2,h=bag?.924+tier*.112:rig?.484:.864;
  const top=bag?h*.51:rig?.61:.59;
  for(const s of [-1,1]){
   // Continuous padded shoulder loops with a woven edge and a ladder lock.
   let last;
   for(let j=0;j<=14;j++){
    const a=pi*j/14,x=s*(.213+.016*Math.sin(a)),y=top+.103*Math.sin(a),z=-.13+.233*Math.cos(a);
    if(last){
     const [px,py,pz]=last,theta=Math.atan2(y-py,pz-z);
     R((x+px)/2,(y+py)/2,(z+pz)/2,.136,.048,Math.hypot(y-py,z-pz)+.017,.014,c,'cloth',[theta,0,0]);
    }
    last=[x,y,z];
   }
   R(s*.243,top*.46,-.349,.124,top*1.21,.061,.021,c,'cloth',[0,0,-s*.108]);
   const len=rig?.486:bag?.365:.29;
   R(s*.24,top-len*.37,.111,.132,len,.038,.016,c,'cloth',[0,0,s*.139]);
   R(s*.24,top-len*.37,.133,.079,len,.019,.008,strap,'cloth',[0,0,s*.139]);
   buckle(s*.239,top-.086,.151);
   if(!bag)R(s*.26,top-.173,.15,.117,.039,.021,.01,trim,'cloth');
  }
  if(bag){
   panel(b,0,.023,-.021,.773,h,.352,c,'cloth',.119,.059);
   R(0,0,.155,.788,h*.972,.137,.062,trim,'rubber');
   R(0,0,.168,.781,h*.947,.141,.068,c,'cloth');
   for(const s of [-1,1]){
    R(s*.422,-.074,.027,.118,.572,.346,.051,c,'cloth');
    R(s*.422,.128,.044,.14,.144,.357,.05,trim,'cloth');
    R(s*.23,-.041,.278,.061,h*.884,.04,.017,trim,'cloth');
    R(s*.234,.131,.312,.095,.147,.055,.02,black,'rubber');
    B(s*.235,.134,.344,.067,.054,.015,0x6f7059,'cloth');
    for(const j of [-1,1])R(s*.463,j*.221,.04,.052,.058,.357,.024,black,'rubber');
   }
   R(0,-h*.201,.26,.627,.435,.135,.057,c,'cloth');
   R(0,h*.245,.241,.641,.246,.108,.051,c,'cloth');
   webbing(b,0,-h*.21-.11,.332,.563,3,trim);
   R(0,h*.256,.291,.384,.146,.024,.011,trim,'cloth');
   face(b,0,h*.256,.307,.298,.08,['SL 12','PT 20','MT 36','EX 60'][tier]);
   R(0,h*.54,-.013,.023+h*.2,.054,.076,.021,trim,'rubber');
   for(const s of [-1,1]){
    R(s*.327,-h*.15,.279,.021,h*.46,.024,.008,trim,'rubber');
    R(s*.333,h*.24,.241,.024,.192,.026,.007,trim,'rubber');
    const x=s*.319;
    ring(x,.055,.282,.021,.006,0x58574f,'brushed');
    L(x,.048,.291,x+s*.042,-.079,.329,.008,0x292c26,'cloth');
    L(x,.048,.291,x+s*.022,-.079,.329,.008,0x292c26,'cloth');
    R(x+s*.032,-.083,.33,.043,.041,.018,.009,coal,'rubber');
    for(let j of [-1,1])R(s*.347,j*.23,.206,.063,.058,.202,.016,trim,'cloth');
    buckle(s*.228,.135,.339,.092);
   }
   for(let i=-1;i<=1;i++)R(i*.071,h*.509,-.013,.034,.08,.051,.016,trim,'cloth');
  }else{
   // A separate rear panel, open armholes and ribbed side straps.
   panel(b,0,.009,-.334,.734,h,.064,c,'cloth',rig?.081:.214,-.056);
   panel(b,0,0,.083,.793,h,.082,trim,'cloth',rig?.05:.22,.052);
   panel(b,0,.004,.116,.747,h*.968,.071,c,'cloth',rig?.05:.224,.046);
   for(const s of [-1,1]){
    R(s*.412,-.121,-.107,.084,.309,.442,.036,c,'cloth');
    R(s*.405,-.123,.083,.126,.313,.059,.02,trim,'cloth');
    for(let j=0;j<3;j++){
     R(s*.459,-.221+j*.093,-.102,.033,.064,.422,.011,strap,'cloth');
     R(s*.424,-.221+j*.093,.112,.146,.066,.026,.011,strap,'cloth');
    }
    for(let j=-1;j<=1;j++)R(s*.472,-.124,j*.112-.092,.012,.281,.019,.005,trim,'cloth');
    for(let j=0;j<5;j++)B(s*.327,-.34+j*.097,.138,.025,.044,.022,coal,'rubber');
    if(tier===3&&!rig)R(s*.392,.367,-.092,.162,.315,.418,.078,c,'cloth',[0,0,s*.466]);
   }
   if(!rig){
    panel(b,0,-.06,.151,.655,.685,.037,c,'cloth',.169,.029);
    webbing(b,0,-.293,.18,.588,5,strap);
    R(0,.278,.159,.387,.136,.026,.01,trim,'cloth');
    for(let j of [-1,1])B(0,.278+j*.058,.174,.372,.004,.004,strap,'cloth');
    face(b,0,.278,.179,.202,.054,['SOFT','LV II','LV III','LV IV'][tier],'#22251f','#c0beaa');
    R(0,-.381,.12,.344,.048,.092,.019,trim,'cloth');
    for(let j of [-1,1])D(j*.262,-.361,.141,.016,.014,0x46473a,'brushed',front);
   }
   if(rig||tier>1){
    for(let i=-1;i<=1;i++){
     const x=i*.229,y=rig?0:-.154;
     R(x,y+.031,.205,.178,.478,.111,.018,coal);
     for(let u=0;u<3;u++)B(x-.052+u*.052,y+.19,.262,.016,.131,.015,black);
     R(x,y-.061,.228,.22,.342,.182,.039,c,'cloth');
     R(x,y+.07,.252,.216,.081,.15,.029,trim,'cloth');
     R(x,y-.07,.325,.079,.234,.012,.005,trim,'cloth');
     D(x,y-.143,.334,.021,.012,black,'brushed',front);
    }
   }
  }
 }
 function model(key){
  if(typeof key==='string'&&key.startsWith('boat/')){
   const [,i,j]=key.split('/');const o=Ship.vessel(+i,true,false,+j);o.rotation.y=-1.02;return o;
  }
  const gear=typeof key==='string'&&key.startsWith('gear/');
  const k=Number(key),a=k===-1?0:Frontier.armIndex(k);
  if(a||k===-1){
   const g=Arms.create(a);
   for(const name of ['support','grip','leftSleeve','rightSleeve'])g.getObjectByName(name)?.removeFromParent();
   g.rotation.order='ZYX';g.rotation.y=1.37;g.rotation.z=.066;return g;
  }
  const root=new T.Group(),b=Finish.kit(),{B,R,L,E,D,ring}=b;
  const item=Coast.goods[k],lot=Number.isFinite(k)?Frontier.spec(k):null,name=item?.[0]||'',kind=item?.[5]||'';
  const device=Frontier.equipment(k),n=device?(k-Frontier.total)%11:0;
  const shade=[green,0x5c6265,khaki,0x494e46,0x424953][item?.[3]||0];
  const prop=id=>Finish.prop(id);
  const dial=(x,y,z,r)=>{
   D(x,y,z,r,.095,steel,'brushed',front);D(x,y,z+.054,r*.917,.019,black,'paint',front);
   ring(x,y,z+.061,r*.95,.014,white,'brushed');
   for(let j=0;j<60;j++){
    const q=j*pi/30;
    B(x+Math.sin(q)*r*.774,y+Math.cos(q)*r*.774,z+.067,j%5?.006:.017,r*(j%5?.079:.186),.013,j?white:red,'paint',[0,0,-q]);
   }
   for(const [q,h,c] of [[-.916,.155,white],[.93,.116,white],[2.86,.19,red]]){
    L(x,y,z+.078,x+Math.sin(q)*h,y+Math.cos(q)*h,z+.079,.008,c,'paint');
   }
   D(x,y,z+.083,.018,.015,gold,'brushed',front);
  };
  function caseBox(c,label){
   R(0,0,0,1.06,.508,.688,.059,c,'paint');
   R(0,.129,0,1.076,.037,.706,.017,black,'rubber');
   R(0,.215,0,1.083,.128,.715,.052,c,'paint');
   for(let i=-4;i<=4;i++)R(i*.103,.274,0,.041,.034,.571,.014,c,'paint');
   for(const s of [-1,1]){
    R(s*.382,.128,.362,.124,.217,.048,.014,black);
    B(s*.382,.156,.392,.098,.048,.021,steel,'brushed');
    for(const j of [-1,1])R(s*.472,-.033,j*.31,.119,.407,.099,.021,coal,'rubber');
    L(s*.126,.104,.356,s*.126,.104,.457,.029,coal);
   }
   L(-.126,.104,.457,.126,.104,.457,.041,black,'rubber');
   face(b,0,-.069,.348,.431,.108,label);
  }
  function coil(c){
   for(const s of [-1,1])D(s*.343,0,0,.399,.041,steel,'brushed',[0,0,half]);
   D(0,0,0,.098,.863,coal,'brushed',[0,0,half]);
   for(let j=0;j<23;j++)ring(-.31+j*.028,0,0,.329,.019,c,'brushed',[0,half,0]);
  }
  function circuit(){
   R(0,0,0,.962,.641,.044,.018,0x214d3c,'paint');
   for(let j=0;j<4;j++)for(const s of [-1,1]){
    R(s*.291,.21-j*.14,.041,.178,.108,.036,.009,coal);
    for(let i=0;i<5;i++)for(let q of [-1,1])B(s*.291-.062+i*.031,.21-j*.14+q*.059,.045,.013,.031,.012,steel,'brushed');
   }
   R(0,.015,.06,.28,.281,.092,.019,coal);
   for(let j=-8;j<=8;j++)B(j*.023,-.295,.024,.013,.046,.005,gold,'brushed');
   for(let i=-3;i<=3;i++)for(const s of [-1,1])B(i*.032,.015+s*.159,.05,.014,.041,.016,gold,'brushed');
   for(let s of [-1,1]){
    for(let j=0;j<9;j++){
     const x=s*(.071+j*.012);
     B(x,-.241,.023,.004,.086,.002,0xb69350,'paint');
     B(s*.221,.241-j*.053,.024,.054,.004,.002,0xd9d6bb,'paint');
     B(s*.203,.221-j*.053,.029,.037,.019,.012,j%2?0x705039:0x1e252a,'enamel');
    }
    for(let j=-2;j<=2;j++){
     B(s*.106,.213+j*.019,.031,.045,.011,.012,0xc5c7c3,'brushed');
     B(s*.106,.213+j*.019,.038,.022,.012,.007,0x252f33,'paint');
    }
   }
   face(b,0,.02,.109,.18,.047,'MX-04');
   face(b,0,.273,.025,.243,.031,'RADAR  V3.2','#17342c','#b3c5ac');
   for(const s of [-1,1])for(const v of [-1,1])D(s*.424,v*.26,.031,.024,.023,steel,'brushed',front);
  }
  if(key==='depot'){
   // A working metal shelf with worn paint, rubber feet and packaged equipment.
   for(const x of [-1.21,1.21])for(const z of [-.421,.421]){
    R(x,.738,z,.061,1.55,.065,.007,0x515858,'paint');
    R(x,.003,z,.1,.065,.105,.013,black,'rubber');
    for(let j=1;j<=10;j++)B(x,.126*j,z+.034,.019,.051,.004,black,'rubber');
   }
   for(const y of [.084,.771,1.399]){
    R(0,y,0,2.46,.069,.888,.011,0x3e4546,'rubber');
    R(0,y,.444,2.453,.082,.032,.005,0x947035,'paint');
    for(const x of [-1.181,1.181])D(x,y,.467,.022,.016,steel,'brushed',front);
   }
   for(const s of [-1,1])L(s*1.16,.102,-.43,-s*1.16,1.367,-.43,.014,steel);
   Finish.put(root,'chest',-.538,.127,0,.82,-.03);
   Finish.put(root,'can',.889,.13,0,.89,.2);
   Finish.put(root,'can',.539,.13,.013,.89,.118);
   Finish.put(root,'tool',-.786,.812,0,1.16,.1);
   Finish.put(root,'med',.101,.811,0,.883,-.083);
   Finish.put(root,'ammo',.773,.813,.015,1.1,-.178);
   for(const [i,x] of [-.798,.033,.789].entries())face(b,x,.768,.466,.212,.062,'H-0'+(i+1),'#c8c4a9','#191d18');
   b.end(root);return root;
  }
  if(gear){const [,i,j]=key.split('/');satchel(b,+i,+j);}
  else if(key==='safe')caseBox(0x4d5556,'LOCK / 01');
  else if(k===0||/线束|线圈|线缆|绳|钢丝/.test(name))coil(k===0||/线圈/.test(name)?copper:steel);
  else if(k===1)return Salvage.watch();
  else if(/计时器|罗盘|气压计|深度计|油压表/.test(name)){
   dial(0,0,.061,.264);
   for(const s of [-1,1]){
    R(0,.357*s,-.001,.262,.314,.053,.021,coal,'rubber');
    for(let j=0;j<6;j++)R(0,(.327+j*.034)*s,.029,.249,.014,.009,.004,0x353c3a,'rubber');
    D(0,.236*s,.014,.026,.342,steel,'brushed',[0,0,half]);
   }
   D(.269,0,.11,.043,.072,steel,'brushed',[0,0,half]);
  }else if(k===2){
   R(0,0,0,1,.683,.651,.053,coal,'rubber');R(0,.32,0,1.049,.142,.692,.029,black);
   for(const s of [-1,1]){
    D(s*.343,.421,.161,.076,.128,s>0?red:steel,'paint');
    D(s*.343,.49,.161,.057,.039,steel,'brushed');
    R(s*.225,.419,-.084,.042,.232,.053,.014,black,'rubber');
   }
   R(0,.524,-.084,.496,.069,.074,.028,black,'rubber');
   face(b,0,-.007,.33,.674,.172,'12 V  /  85 Ah','#d2b967','#262820');
  }else if(k===3||k===18)return Salvage.bullion(k);
  else if(k===4||k===5){
   D(0,-.157,0,.376,.175,steel,'brushed');R(0,.129,.011,.638,.47,.64,.096,0x434c52,'paint');
   for(const s of k===4?[-1,1]:[0]){
    L(.142*s,.147,.2,.142*s,.273,1.319,.071,coal);
    L(.142*s,.258,1.193,.142*s,.276,1.369,.091,steel,'brushed');
   }
   root.rotation.y=-1.09;
  }else if(k===6||k===12||kind==='侦察'||/海图仪|接收机|测距仪|测绘仪/.test(name)){
   R(0,0,0,.494,.704,.208,.046,green,'paint');
   R(0,.126,.108,.403,.239,.059,.021,black,'rubber');
   face(b,0,.134,.141,.345,.091,k===6?'PORT / 06':'CH 16','#425448','#bedeaf');
   for(let i=-1;i<2;i++)for(let j=0;j<3;j++)R(i*.123,-.091-j*.083,.121,.092,.051,.041,.019,i===1&&!j?red:coal,'rubber');
   D(-.167,.554,0,.024,.497,black,'rubber');D(-.167,.381,0,.042,.098,coal);
   D(.149,.391,.006,.059,.102,coal);D(.149,.413,.006,.06,.011,steel,'brushed');
  }else if(k===7)return prop('ammo');
  else if(/保险丝/.test(name)){
   R(0,-.009,-.111,.987,.684,.093,.022,0x333737,'rubber');
   for(let i=0;i<4;i++){
    const x=(i-1.5)*.23;
    D(x,0,0,.082,.458,0xefecdf,'enamel');
    D(x,.068,0,.083,.043,0x92392b,'paint');
    for(let s of [-1,1]){
     D(x,s*.244,0,.093,.135,steel,'brushed');
     D(x,s*.301,0,.096,.011,0x686056,'brushed');
     D(x,s*.149,0,.092,.019,0x424743,'rubber');
     R(x,s*.197,-.016,.198,.085,.117,.018,0x5b5e54,'rubber');
    }
    for(let j=0;j<3;j++)B(x,-.029-j*.022,.083,.07-.013*j,.009,.002,0x343434,'paint');
   }
  }else if(k===8||lot?.t.f===3)circuit();
  else if(k===10||kind==='动力'||lot?.t.f===6)return prop(/桶|罐/.test(name)?'drum':'can');
  else if(k===11){
   D(0,0,0,.155,.434,copper,'brushed',front);
   for(let i=0;i<4;i++){const q=i*half;E(.301*Math.sin(q),.301*Math.cos(q),0,.211,.324,.05,gold,'brushed',[0,.69,-q-.24]);}
   D(0,0,.227,.079,.027,coal,'brushed',front);
  }else if(k===13||kind==='照明'){
   L(-.419,0,0,.191,0,0,.11,coal,'rubber');L(.143,0,0,.383,0,0,.207,coal);
   for(let i=0;i<5;i++)D(.16+i*.041,0,0,.216,.021,steel,'brushed',[0,0,half]);
   D(.39,0,0,.183,.039,0x7d9095,'glass',[0,0,half]);D(.414,0,0,.044,.014,white,'enamel',[0,0,half]);
   R(0,.099,.003,.087,.054,.058,.016,red,'rubber');
   for(let j=0;j<24;j++)D(-.406+j*.02,0,0,.113,.006,0x171918,'rubber',[0,0,half]);
   D(-.416,0,0,.125,.064,black,'paint',[0,0,half]);
   ring(.404,0,0,.187,.014,black,'paint',[0,half,0]);
   ring(.414,0,0,.135,.009,steel,'brushed',[0,half,0]);
   B(-.216,.122,.021,.289,.016,.048,0x56585a,'brushed');
  }else if(k===14){
   b.part(new T.CylinderGeometry(.198,.398,.52,40),0,0,0,1,1,1,gold,'brushed');
   ring(0,-.24,0,.394,.032,gold,'brushed',front);E(0,-.291,0,.091,.088,.092,copper,'brushed');ring(0,.32,0,.105,.031,copper);
  }else if(k===15){
   for(let j=0;j<30;j++){const q=j*pi/15;E(.359*Math.sin(q),.419*Math.cos(q),0,.041,.041,.041,0x354653,'glass');}
   ring(0,-.423,0,.074,.019,gold);E(0,-.533,0,.091,.113,.092,0x365b60,'glass');
  }else if(k===16){
   R(0,0,0,.938,.575,.024,.011,0xd2cfba,'paint');
   face(b,0,.186,.014,.921,.12,'CUSTOMS   /   04','#2b484f');
   face(b,.012,-.063,.014,.394,.099,'C-01846','#c1bda7','#172830');
   B(-.331,-.065,.016,.124,.175,.009,gold,'brushed');
   B(0,.166,-.016,.92,.12,.009,black);
   for(let i=0;i<24;i++)B(.25+i*.007,-.101,.016,.002+(i%3)*.001,.195,.008,black);
  }else if(k===17)return prop('med');
  else if(k===19)return Salvage.binoculars();
  else if(lot?.t.f===7){
   for(const s of [-1,1]){
    D(s*.181,0,0,.146,.558,khaki,'brushed',front);D(s*.181,0,.25,.171,.199,coal,'rubber',front);
    D(s*.181,0,.348,.136,.044,0x425861,'glass',front);D(s*.181,0,-.281,.087,.173,black,'rubber',front);
    ring(s*.181,0,.354,.159,.017,gold);
   }
   R(0,0,0,.323,.141,.117,.046,steel);
  }else if(k===21||kind==='损管')return prop('tool');
  else if(k===20||k===27||kind==='防护'){
   if(/胸挂|背心/.test(name))satchel(b,/胸挂/.test(name)?2:1,Math.min(3,Math.floor(n/3)));
   else{
    panel(b,0,0,0,.71,.905,.068,0x1d2022,'rubber',.18,.094,false);
    panel(b,0,0,.019,.687,.886,.053,0x36383b,'cloth',.18,.09);
    R(0,-.113,.043,.367,.243,.011,.005,0x161818,'rubber');
    face(b,0,-.055,.052,.32,.063,'STRIKE FACE','#151916','#d1d4ca');
    face(b,0,-.126,.052,.245,.041,'ALUMINA  /  III','#deded2','#161a14');
    for(let j=0;j<32;j++)B(-.132+j*.0085,-.184,.053,.002+(j*7%4)*.0013,.045,.002,0xc4c6bf,'paint');
    for(let j of [-1,1])L(.066*j,.238,.05,0,.294,.05,.005,steel,'paint');
   }
  }else if(k===30){
   D(0,0,0,.072,.67,white,'paint');D(0,.294,0,.079,.168,0xb57615,'paint');D(0,-.317,0,.063,.127,0x387385,'paint');
   for(let j=0;j<9;j++)B(-.014,-.205+j*.033,.073,.038+j%2*.021,.006,.008,black);
  }else if(k===28||kind==='急救'||lot?.t.f===4||key==='heal'){
   R(0,0,0,.781,.547,.234,.073,0xb5b196,'cloth');
   R(0,0,0,.381,.568,.252,.022,white,'paint');
   B(0,.059,.131,.229,.074,.009,red);B(0,.059,.131,.074,.229,.012,red);
   face(b,0,-.141,.132,.344,.087,key==='heal'?'BANDAGE':'TRAUMA','#c9c3ae','#2e302b');
   for(const s of [-1,1])for(let j=-1;j<2;j++)B(.284*s,j*.107,.117,.168,.008,.011,0x817e67,'cloth');
  }else if(k===22||k===29||kind==='烟幕'){
   D(0,0,0,.177,.509,green,'paint');
   for(let j=0;j<5;j++)D(0,-.222+j*.112,0,.185,.027,coal);
   D(0,.259,0,.124,.118,steel);R(.077,.321,0,.248,.041,.083,.016,steel,'brushed');
   R(.207,.086,0,.034,.489,.076,.014,steel,'brushed',[0,0,.12]);ring(-.13,.278,.027,.1,.009,0xadb2ac);
   for(let j=0;j<10;j++)for(let i=0;i<4;i++)D(Math.sin(j*pi/5)*.173,-.164+i*.111,Math.cos(j*pi/5)*.173,.025,.019,black,'rubber',[half,j*pi/5,0]);
  }else if(kind==='弹药'||key==='ammo'){
   R(0,0,0,.469,.78,.202,.044,coal,'paint',[0,0,.08]);
   for(let i=-1;i<2;i++)R(i*.089,0,.105,.03,.599,.009,.004,black);
   R(.03,-.391,0,.514,.087,.217,.031,black,'rubber');
   L(-.201,.391,0,.134,.391,0,.049,gold,'brushed');E(.135,.391,0,.092,.041,.041,copper,'brushed');
  }else if(lot?.t.f===2||k===9){
   D(0,0,0,.372,.355,steel,'brushed',front);D(0,0,.174,.255,.121,coal,'rubber',front);
   D(0,0,.264,.141,.539,steel,'brushed',front);D(0,0,.535,.083,.008,black,'rubber',front);
   for(let j=0;j<18;j++){let a=j*pi/9;R(.384*Math.sin(a),.384*Math.cos(a),0,.076,.108,.297,.012,steel,'brushed',[0,0,-a]);}
   for(let j=0;j<6;j++){let a=j*pi/3;D(.303*Math.sin(a),.303*Math.cos(a),.173,.026,.051,black,'brushed',front);}
  }else if(lot?.t.f===0||lot?.t.f===1){
   for(let j=0;j<4;j++)for(let i=-1;i<=1;i++)R(0,-.189+j*.126,i*.172,1.09,.12,.167,.014,lot.t.f?khaki:steel,lot.t.f?'wood':'brushed');
   for(const s of [-1,1])R(.337*s,0,0,.051,.517,.534,.022,coal,'rubber');
  }else if(lot?.t.f===5)satchel(b,/头盔/.test(name)?0:3,Math.min(3,item[3]));
  else caseBox(shade,'PORT / 01');
  b.end(root);return root;
 }
 // One reusable turntable. Render only while a mesh, angle or size changes.
 let gl,scene,camera,turn,load,observer,waiting=false,disabled=false;
 // The inspect surface owns only pointers that begin on it. Anchor a new
 // pinch at its midpoint, retaining the surviving finger when one lifts.
 const contact=new Map(),bounded=(x,a,b)=>Math.max(a,Math.min(b,x));
 const quiet=window.matchMedia('(prefers-reduced-motion: reduce)');
 let zoom=1,px=0,py=0,speed=0,lastFrame=0,lastTap=null,clockTimer;
 const measuring=()=>gl?.domElement.isConnected&&!document.hidden&&gl.domElement.getClientRects().length>0;
 function clearMotion(){
  contact.clear();speed=0;lastTap=null;
  clearTimeout(clockTimer);
 }
 function setDial(){
  if(load?.key!==1)return;
  const d=new Date();
  const t=d.getHours()*3600+d.getMinutes()*60+d.getSeconds();
  Salvage.setTime(load.root,load.fast?10*3600+8*60+36:t);
  gl.domElement.dataset.seconds=String(load.fast?36:d.getSeconds());
 }
 function rotate(dx,dy){
  turn.rotation.y+=dx;
  turn.rotation.x=bounded(turn.rotation.x+dy,-1.55,1.55);
 }
 function magnify(amount,x,y,dx=0,dy=0){
  const r=gl.domElement.getBoundingClientRect();
  if(!r.width||!r.height)return;
  const next=bounded(zoom*amount,1,2.8),factor=next/zoom,limit=(next-1)/2;
  // Keep the point beneath the fingertips (or mouse wheel) stationary.
  px=bounded(px*factor+(1-factor)*((x-r.left)/r.width-.5)+dx/r.width,-limit,limit);
  py=bounded(py*factor+(1-factor)*((y-r.top)/r.height-.5)+dy/r.height,-limit,limit);
  zoom=next;speed=0;schedule();
 }
 function connect(canvas){
  canvas.tabIndex=0;
  canvas.setAttribute('aria-label','三维物品检视。拖动或方向键旋转，双指、滚轮或加减键缩放，双击或按 0 复位');
  canvas.onpointerdown=e=>{
   if(e.button!==0||contact.size>=2||contact.has(e.pointerId))return;
   e.preventDefault();canvas.setPointerCapture(e.pointerId);
   speed=0;
   const x=e.clientX,y=e.clientY,t=e.timeStamp;
   contact.set(e.pointerId,{x,y,t,x0:x,y0:y,t0:t,tap:true});
   if(contact.size===2){for(const f of contact.values())f.tap=false;lastTap=null}
  };
  canvas.onpointermove=e=>{
   const f=contact.get(e.pointerId);if(!f)return;
   const x=e.clientX,y=e.clientY,t=e.timeStamp,dx=x-f.x,dy=y-f.y;
   if(contact.size===2){
    const [a,b]=contact.values(),g=f===a?b:a;
    const gap=(u,v)=>Math.max(12,Math.hypot(u-g.x,v-g.y));
    magnify(gap(x,y)/gap(f.x,f.y),(g.x+f.x)/2,(g.y+f.y)/2,dx/2,dy/2);
   }else{
    if(Math.hypot(x-f.x0,y-f.y0)>5)f.tap=false;
    const scale=.016/Math.sqrt(zoom);
    rotate(dx*scale,dy*scale);
    const dt=bounded(t-f.t,6,85);
    speed=bounded(speed*.36+.64*dx*scale/dt,-.005,.005);
    schedule();
   }
   f.x=x;f.y=y;f.t=t;
  };
  canvas.onpointercancel=canvas.onlostpointercapture=canvas.onpointerup=e=>{
   const f=contact.get(e.pointerId);if(!f)return;
   contact.delete(e.pointerId);
   const t=e.timeStamp;
   if(contact.size||e.type!=='pointerup'){
    speed=0;lastTap=null;
    for(const g of contact.values()){g.t=t;g.tap=false}
   }else if(f.tap&&t-f.t0<300){
    speed=0;
    if(lastTap&&t-lastTap.t<340&&Math.hypot(lastTap.x-f.x,lastTap.y-f.y)<30){
     reset();lastTap=null;schedule();
    }else lastTap={x:f.x,y:f.y,t};
   }else{
    lastTap=null;
    if(quiet.matches||t-f.t>90)speed=0;
    lastFrame=performance.now();schedule();
   }
  };
  canvas.ondblclick=e=>{e.preventDefault();reset();schedule()};
  canvas.addEventListener('wheel',e=>{
   if(e.ctrlKey||e.metaKey||!e.deltaY)return;
   e.preventDefault();
   magnify(Math.exp(-bounded(e.deltaY*(e.deltaMode===1?16:1),-150,150)*.00195),e.clientX,e.clientY);
  },{passive:false});
  canvas.onkeydown=e=>{
   if(e.ctrlKey||e.metaKey||e.altKey)return;
   const key=e.key,step=e.shiftKey?.36:.15;
   if(key==='Home'||key==='0')reset();
   else if(key==='+'||key==='='||key==='-'){
    const r=canvas.getBoundingClientRect();
    magnify(key==='-'?1/1.2:1.2,r.x+r.width/2,r.y+r.height/2);
   }else if(key==='ArrowLeft'||key==='ArrowRight')rotate(key==='ArrowLeft'?-step:step,0);
   else if(key==='ArrowDown'||key==='ArrowUp')rotate(0,key==='ArrowUp'?-step:step);
   else return;
   e.stopPropagation();e.preventDefault();speed=0;schedule();
  };
  document.addEventListener('visibilitychange',()=>{clearMotion();if(!document.hidden)schedule()});
  window.addEventListener('blur',()=>{speed=0;contact.clear();lastTap=null});
  canvas.addEventListener('webglcontextlost',e=>{clearMotion();e.preventDefault()});
  canvas.addEventListener('webglcontextrestored',schedule);
 }
 // Tight orthographic bounds prevent long pieces from shrinking as soon as
 // the camera turns. Re-evaluate on a new angle only, never on a clock tick.
 function fitBounds(){
  const {x:rx,y:ry}=turn.rotation;
  if(rx===load.lastX&&ry===load.lastY)return;
  turn.updateMatrixWorld(true);
  let w=0,h=0;
  turn.traverse(node=>{
   const pos=node.geometry?.attributes.position;
   if(!pos||pos.isInterleavedBufferAttribute)return;
   const m=node.matrixWorld.elements,a=pos.array;
   for(let i=0;i<a.length;i+=3){
    const x=a[i],y=a[i+1],z=a[i+2];
    w=Math.max(w,Math.abs(x*m[0]+y*m[4]+z*m[8]+m[12]));
    h=Math.max(h,Math.abs(x*m[1]+y*m[5]+z*m[9]+m[13]));
   }
  });
  load.lastX=rx;load.lastY=ry;
  load.spanW=w*2;load.spanH=h*2;
 }
 function init(){
  if(gl)return;
  const canvas=document.createElement('canvas');
  const opt={alpha:true,antialias:true,preserveDrawingBuffer:true,powerPreference:'low-power'};
  const context=canvas.getContext('webgl2',opt)||canvas.getContext('webgl',opt);
  if(!context){disabled=true;return}
  gl=new T.WebGLRenderer({canvas,context,...opt});
  scene=new T.Scene();camera=new T.OrthographicCamera(-1,1,1,-1,.01,500);
  scene.add(new T.HemisphereLight(0xe6efff,0x9cabbb,1.54));
  for(const [x,y,z,tint,intensity] of [[-3,4,3,0xffedce,4.14],[5,2,3,0xb6d5f5,2.13],[1,3,-5,0xf2f7ff,4.32]]){
   const l=new T.DirectionalLight(tint,intensity);l.position.set(x,y,z);scene.add(l);
  }
  Yard.textures();Finish.init(scene);
  turn=new T.Group();scene.add(turn);
  connect(canvas);
  if(typeof ResizeObserver!=='undefined')observer=new ResizeObserver(schedule);
 }
 function reset(){
  zoom=1;px=py=speed=0;lastTap=null;
  if(load)turn.rotation.set(load.rx,load.ry,0,'YXZ');
 }
 function paint(){
  clearTimeout(clockTimer);
  if(!load||!measuring()){clearMotion();return}
  if(speed&&!contact.size&&!quiet.matches){
   const now=performance.now(),dt=bounded(now-lastFrame,0,64);
   lastFrame=now;
   const remaining=Math.exp(-dt/125);
   rotate(speed*125*(1-remaining),0);
   speed*=remaining;
   if(Math.abs(speed)>.000075)schedule();else speed=0;
  }
  const canvas=gl.domElement,box=canvas.parentElement;
  const dpr=Math.min(2,window.devicePixelRatio||1),w=Math.min(1280,Math.round(box.clientWidth*dpr)),h=Math.min(800,Math.round(box.clientHeight*dpr));
  if(!w||!h)return;
  if(canvas.width!==w||canvas.height!==h)gl.setSize(w,h,false);
  const ratio=w/h;
  fitBounds();
  const radius=Math.max(load.width/ratio,load.height,load.spanW/ratio,load.spanH)*.562/zoom;
  Object.assign(camera,{left:-radius*ratio*(1+2*px),right:radius*ratio*(1-2*px),
   top:radius*(1+2*py),bottom:-radius*(1-2*py)});
  if(load.key===1){
   setDial();
   if(!load.fast&&!quiet.matches)clockTimer=setTimeout(schedule,1015-Date.now()%1000);
  }else delete canvas.dataset.seconds;
  camera.position.set(0,0,100);camera.updateProjectionMatrix();
  gl.render(scene,camera);
  canvas.dataset.key=String(load.key);canvas.dataset.zoom=zoom.toFixed(2);
  canvas.dataset.pitch=turn.rotation.x.toFixed(3);
  box.classList.toggle('magnified',zoom>1.01);
  canvas.dataset.angle=turn.rotation.y.toFixed(3);
  box.classList.add('rendered');
 }
 function schedule(){
  if(waiting)return;
  waiting=true;requestAnimationFrame(()=>{waiting=false;paint()});
 }
 function show(box,key,fast=false){
  if(disabled||!box)return;
  try{
   init();if(!gl)return;
   observer?.disconnect();
   clearMotion();
   const moved=box!==gl.domElement.parentElement;
   if(load?.key!==key){
    if(load){
     load.root.traverse(o=>{if(o.geometry&&!o.userData.keep)o.geometry.dispose()});
     turn.clear();
    }
    const o=model(key),root=new T.Group();root.add(o);
    const gun=Frontier.armIndex(key)||key===-1;
    const rx=gun?.09:.238,ry=gun?.055+pi:-.372;
    const bounds=new T.Box3().setFromObject(o,true);
    o.position.sub(bounds.getCenter(new T.Vector3()));
    root.rotation.set(rx,ry,0,'YXZ');
    const size=new T.Box3().setFromObject(root,true).getSize(new T.Vector3());
    root.rotation.set(0,0,0);
    load={key,root,rx,ry,width:size.x,height:size.y};
    turn.add(root);reset();
   }
   if(moved)reset();
   load.fast=fast;
   gl.domElement.parentElement?.classList.remove('rendered','magnified');
   box.append(gl.domElement);observer?.observe(box);paint();
   if(!fast){
    // A first inspection can precede texture decode on a slow device.
    const pending=new Set();
    load.root.traverse(o=>{for(const field of ['map','normalMap','roughnessMap']){
     const tex=o.material?.[field];if(tex&&!tex.image)pending.add(tex);
    }});
    if(pending.size||!scene.environment?.image){
     const refresh=(n=0)=>{
      if(!box.isConnected||box!==gl.domElement.parentNode)return;
      if(n<30&&([...pending].some(t=>!t.image)||!scene.environment?.image))setTimeout(()=>refresh(n+1),165);
      else paint();
     };
     refresh();
    }
   }
  }catch(e){console.warn('检视模型暂不可用',e);box.classList.remove('rendered')}
 }
 return {show,model};
})();
