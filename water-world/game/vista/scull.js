'use strict';
const Scull=(()=>{
 const T=THREE,V=(...v)=>new T.Vector3(...v),pi=Math.PI,teak=0xbd7b3c,jacket=0x253f49,life=0xef6421,black=0x192122;
 function make(){
  const root=new T.Group(),b=Finish.kit(),{R,L,B,D,E}=b;
  Yard.mats.lapstrake??=new T.MeshLambertMaterial({map:Yard.mats.wood.map,vertexColors:true,side:T.DoubleSide});
  const rail=(i,s)=>{
   const k=i/22;
   return [s*(.24+.582*Math.sin(pi*k)**.75-.169*k),.48+.18*Math.cos(k*pi)**2,2.3-4.6*k];
  };
  for(let s of [-1,1]){
   for(let j=0;j<22;j++){
    const a=rail(j,s),u=rail(j+1,s);
    L(...a,...u,.042,teak,'walnut');
    for(let i=0;i<5;i++){
     const p=(v,i)=>[v[0]*(1-.9*(i/5)**2),v[1]-(v[1]+.17)*i/5,v[2]];
     const pts=[p(a,i),p(u,i),p(a,i+1),p(u,i+1)].map(k=>V(...k));
     const panel=new T.BufferGeometry().setFromPoints(pts);
     panel.setIndex([0,1,2,2,1,3]);panel.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,0,1,1,1],2));
     panel.computeVertexNormals();
     b.part(panel,0,0,0,1,1,1,i===1?0xffffdd:0x5d9caa,'lapstrake');
    }
    if(j%3===1)L(...a,a[0]*.5,.11,a[2],.031,teak,'walnut');
   }
   D(.733*s,.569,.04,.021,.21,0x909992);
   L(.735*s,.676,.04,.739*s,.673,.003,.054,black);
   L(.143*s,.46,-.232,.15*s,.545,.257,.108,black,'cloth');
   E(.15*s,.543,.258,.101,.105,.106,black,'rubber');
   L(.148*s,.538,.254,.152*s,.209,.661,.091,jacket,'cloth');
   R(.155*s,.208,.697,.186,.143,.31,.069,black,'rubber');
  }
  for(let i=-4;i<=4;i++)B(i*.106,.151,.06,.102,.049,3.93-.029*i*i,teak,'wood');
  const nose=new T.CylinderGeometry(.163,.104,.649,16);
  b.part(nose,0,.345,-2.264,1,1,1,0x6c4328,'wood');
  L(-.182,.62,-2.147,.182,.62,-2.147,.054,teak,'walnut');
  D(0,.683,-2.182,.043,.206,0x686560,'brushed');
  for(let i=0;i<3;i++)b.ring(0,.668+i*.029,-2.182,.103,.017,0xb08958,'cloth',[pi/2,0,0]);
  for(let z of [-1.46,-.22,1.29])R(0,.382,z,z===-.22?1.332:1.01,.066,.261,.017,teak,'walnut');
  R(0,.34,2.28,.515,.641,.065,.027,0xad6832,'wood');
  R(0,.665,2.28,.541,.051,.084,.016,teak,'walnut');
  B(0,.448,2.319,.329,.119,.017,0xffffff,Yard.label('港务 06','#21353b'));
  for(let s of [-1,1])L(.205*s,.571,2.308,.205*s,.571,2.325,.023,0x787672,'brushed');
  Finish.put(root,'can',0,.168,-1.015,.86,.26);b.end(root);
  const c=Finish.kit();
  c.E(0,.155,0,.22,.232,.167,jacket,'cloth');
  c.R(0,.347,0,.444,.53,.317,.14,jacket,'cloth');
  for(let s of [-1,1]){
   c.R(.119*s,.387,0,.211,.425,.372,.076,life,'cloth');
   c.R(.135*s,.563,0,.096,.128,.388,.048,life,'cloth');
   c.R(.136*s,.484,.189,.089,.097,.02,.009,0xb1b8af,'rubber');
  }
  for(let y of [.26,.38])c.R(0,y,0,.463,.043,.39,.02,black,'rubber');
  c.D(0,.595,.021,.101,.158,black,'cloth');c.E(0,.73,.022,.126,.174,.133,0x8b593c,'rubber');
  c.E(0,.815,.007,.138,.121,.156,0x152326,'cloth');
  c.E(0,.834,.128,.145,.027,.126,black,'rubber');
  c.E(0,.765,.119,.137,.044,.046,black,'glass');
  c.E(0,.675,.087,.12,.091,.078,jacket,'cloth');
  const torso=c.end(root);torso.name='torso';torso.position.set(0,.4,-.29);
  for(let s of [-1,1]){
   const a=Finish.kit();
   a.L(-s*.615,0,0,s*1.766,0,0,.032,teak,'walnut');
   a.L(-s*.64,0,0,-s*.414,0,0,.038,black,'rubber');
   a.E(s*1.531,0,0,.377,.107,.027,teak,'walnut');
   a.E(s*1.627,0,0,.243,.096,.033,life,'paint');
   a.E(-s*.578,0,0,.087,.066,.071,0x353a30,'rubber');
   const oar=a.end(root);oar.name='oar'+s;oar.position.set(.733*s,.651,.04);
   for(let k=0;k<2;k++){
    const arm=Finish.kit();
    Patrol.fabric(arm,V(),V(0,1,0),k?.083:.097,k?.055:.082,jacket);
    arm.E(0,.028,0,.089,.204,.089,jacket,'cloth');
    arm.L(0,.55,0,0,.658,0,k?.078:.093,k?0x38474b:life,'cloth');
    arm.end(root).name='arm'+s+k;
   }
  }
  return root;
 }
 function move(g,r,t){
  const {force:f,phase:a}=r.row,stroke=f*Math.cos(a);
  const torso=g.getObjectByName('torso');
  torso.rotation.x=.118+.251*stroke+.013*Math.sin(t*3.1);
  for(let s of [-1,1]){
   const oar=g.getObjectByName('oar'+s);
   oar.rotation.set(.62*(1-f*Math.sin(a)),s*.494*stroke,-s*(.23+.228*f*Math.sin(a)),'YZX');
   const shoulder=V(.216*s,.487,.014).applyQuaternion(torso.quaternion).add(torso.position);
   const hand=V(-.578*s,0,0).applyQuaternion(oar.quaternion).add(oar.position);
   const dir=hand.clone().sub(shoulder),length=dir.length();dir.normalize();
   const normal=V(s*.68,-1,-.45);normal.addScaledVector(dir,-dir.dot(normal)).normalize();
   const elbow=shoulder.clone().lerp(hand,.49).addScaledVector(normal,Math.sqrt(Math.max(.002,.33**2-length**2*.25)));
   for(let k=0;k<2;k++){
    const seg=g.getObjectByName('arm'+s+k);seg.position.copy(k?elbow:shoulder);
    const d=(k?hand:elbow).clone().sub(seg.position);
    seg.scale.y=d.length();seg.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());
   }
  }
 }
 function marker(){
  const b=Finish.kit();b.D(0,.295,0,.353,.376,life,'paint');b.D(0,.59,0,.146,.355,0xe9ead4,'paint');b.D(0,.91,0,.111,.347,life,'paint');
  b.E(0,1.14,0,.106,.128,.106,0xffd779,'glow');
  b.D(0,.34,0,.365,.054,black,'rubber');
  return b.end();
 }
 return {make,move,marker};
})();
