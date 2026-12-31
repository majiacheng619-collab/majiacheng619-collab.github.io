'use strict';
const Ship=(()=>{
 const T=THREE,pi=Math.PI,navy=0x24313b,coal=0x161d22,steel=0x686e71,rust=0x834928,white=0xe3e0ce,black=0x121819;
 // Continuous loft from the transom to the flared bow, including chine and keel.
 function hull(root,type,paint){
  const colors=[0x251f1f,0x792e1d,0x30383b,0x384045,paint,paint,0x151b1c,0x393b3b,0x7c8080];
  const rows=[[-1.05,.13],[-.51,.69],[.019,.84],[.46,.95],[.63,.977],[1.105,.996],[1.134,1.027],[1.296,1.027],[1.362,.976],[1.362,0]];
  const a=[],uv=[],col=[],idx=[],n=24;
  const vertex=(u,q,s,c,top)=>{
   let [y,r]=rows[q],v=Math.max(0,(u-.32)/.68),bow=v*v;
   let x=(2.18-.12*(1-u)**5)*(1-.985*v**2.6)*(type===2?1.12:type===1?.92:1);
   let z=5.67-12.6*u+bow*(1.35-y)*.62;
   let py=y+bow*(type===1?.33:.67);
   a.push(s*x*r,py,z);uv.push((top?s*x*r:z)*.46,(top?z:py)*.46);
   const tint=new T.Color(c);tint.multiplyScalar(Math.max(.21,Math.min(1,.87+y*.22)));col.push(tint.r,tint.g,tint.b);
  };
  for(let s of [-1,1])for(let j=0;j<rows.length-1;j++){
   for(let i=0;i<=n;i++){
    let r=a.length/3;
    vertex(i/n,j,s,colors[j],j===8);vertex(i/n,j+1,s,colors[j],j===8);
    if(i>0) idx.push(...(s>0?[r-2,r,r-1,r,r+1,r-1]:[r-2,r-1,r,r,r-1,r+1]));
   }
   if(s>0&&j!==8){
    let r=a.length/3;
    for(let k of [j,j+1])for(let side of [-1,1])vertex(0,k,side,colors[j],false);
    idx.push(r,r+1,r+2,r+2,r+1,r+3);
   }
  }
  const g=new T.BufferGeometry();
  for(let [k,v,w] of [['position',a,3],['color',col,3],['uv',uv,2]])g.setAttribute(k,new T.Float32BufferAttribute(v,w));
  g.setIndex(idx);g.computeVertexNormals();
  const m=new T.Mesh(g,Yard.mats.enamel);m.receiveShadow=m.castShadow=true;root.add(m);
 }
 // Low open-back wheelhouse, separate rigid collar, jockey seats and two outboards.
 function interceptor(root,b,paint){
  const {R,L,B,D,E}=b,boot=0x242d30;
  R(0,1.61,.08,2.69,.64,4.65,.17,paint,'enamel');
  R(0,1.92,-1.49,2.64,.23,2,.102,navy,'paint',[.17,0,0]);
  R(0,2.42,-.988,2.33,1.39,.107,.032,0x435f6b,'glass',[.66,0,0]);
  R(0,2.99,.65,2.68,.165,2.85,.078,0x293438,'enamel');
  R(0,3.09,.68,2.37,.07,2.41,.028,paint,'paint');
  L(0,1.9,-1.43,0,2.93,-.59,.036,coal);
  const curve=[[1.94,1.16,5.53],[2,1.16,1.7],[1.99,1.16,-1.54],[1.82,1.21,-3.09],[1.49,1.31,-4.37],[.91,1.39,-5.66],[0,1.49,-6.68]];
  for(const s of [-1,1]){
   for(let i=0;i<curve.length-1;i++){
    const [x,y,z]=curve[i],[u,h,v]=curve[i+1];
    L(x*s,y,z,u*s,h,v,.356,boot,'rubber');
    E(x*s,y,z,.357,.357,.357,boot,'rubber');
    L((x+.34)*s,y,z,(u+.34)*s,h,v,.038,0x687b7f,'rubber');
   }
   for(let j=0;j<4;j++){
    const z=4.99-1.87*j;
    L(2*s,1.16,z,2*s,1.16,z-.097,.372,black,'rubber');
    L(1.98*s,1.5,z,1.98*s,1.5,z-.681,.029,white,'cloth');
   }
   L(s*1.18,1.86,-1.48,s*1.18,2.94,-.63,.077,coal);
   R(1.175*s,2.42,.03,.061,1.008,1.36,.025,0x364e5e,'glass');
   L(s*1.175,1.84,.76,s*1.175,2.945,.76,.058,black);
   L(s*1.175,1.84,1.36,s*1.175,2.945,1.95,.067,coal);
   L(s*1.175,2.07,1.47,s*1.175,2.914,.79,.038,steel);
   D(s*1.18,3.125,-.38,.088,.125,s>0?0x23e39c:0xe84621,'glow');
   L(s*1.58,1.48,-2.46,s*1.45,1.93,-3.35,.032,steel);
   L(s*1.45,1.93,-3.35,s*.56,1.98,-5.65,.032,steel);
   L(s*.56,1.98,-5.65,s*.53,1.61,-5.79,.032,steel);
   for(let i=0;i<2;i++){
    const z=1.13+1.62*i;
    D(s*.62,1.65,z,.15,.5,steel,'brushed');
    R(s*.62,1.99,z,.72,.23,.73,.099,boot,'rubber');
    R(s*.62,2.25,z+.38,.72,.89,.17,.078,boot,'rubber',[.16,0,0]);
   }
   R(s*.72,.66,5.987,.52,1.96,.63,.14,coal);
   R(s*.72,1.33,6.151,1.06,1.25,1.22,.214,navy,'enamel',[.16,0,0]);
   R(s*.72,1.249,6.151,1.08,.085,1.24,.04,white,'paint',[.16,0,0]);
   for(let j=0;j<3;j++)B(s*.72,1.51+j*.08,6.791+j*.012,.66,.051,.047,black);
   L(s*.99,3.1,1.83,s*.75,3.79,2.19,.046,steel,'brushed');
   L(s*.75,3.76,2.2,s*.75,4.52,2.48,.023,coal);
  }
  D(0,3.25,1.49,.1,.37,steel);D(0,3.46,1.49,.38,.22,white,'enamel');
  D(0,1.79,-3.66,.624,.499,steel,'anodized');
  R(0,2.16,-3.72,.82,.647,1.07,.094,navy);
  L(0,2.29,-4.159,0,2.528,-5.953,.088,coal);
  R(0,1.647,4.39,2.67,.59,1.26,.087,paint,'enamel');
  B(0,1.961,4.39,2.56,.06,1.18,coal);
  B(0,1.639,5.032,1.22,.391,.04,white,Yard.label('夜隼','#283139'));
  b.end(root);root.scale.setScalar(1.25);return root;
 }
 // Armoured gunwales, tall bridge and two ribbed holds, clear of the bow mount.
 function freighter(b,paint){
  const {R,L,B,D}=b;
  R(0,4.743,-.69,2.68,.913,1.863,.083,0x3c5461,'glass');
  R(0,5.237,-.69,3.08,.165,2.24,.056,0xd7cfb6,'enamel');
  R(0,4.451,-.69,2.9,.256,1.996,.043,paint,'enamel');
  for(let i=-2;i<=2;i++)B(i*.622,4.853,-1.64,.066,.649,.074,coal);
  D(0,5.767,-.73,.059,1,coal);D(0,6.28,-.73,.112,.14,white,'glow');
  for(const s of [-1,1]){
   for(let i=0;i<4;i++)B(1.356*s,4.86,-1.558+i*.566,.063,.66,.067,coal);
   for(let j=0;j<5;j++){
    const z=4.48-1.71*j, x=[2.17,2.24,2.24,2.21,2.01][j];
    const rake=[-.069,0,0,.067,.177][j];
    R(x*s,1.78,z,.193,.924,1.678,.051,j%2?0x4b555b:0x576163,'paint',[0,s*rake,s*.14]);
    R(s*(x-.065),2.255,z,.204,.082,1.695,.019,paint,'enamel',[0,s*rake,0]);
    for(let k of [-1,1])for(let h of [-1,1]){
     const u=s*(x+k*.673*rake-h*.045+.08);
     L(u,1.78+h*.303,z+.673*k,u+s*.078,1.78+h*.303,z+.673*k,.049,0x9a9f9c,'brushed');
    }
   }
   for(let j=0;j<2;j++){
    const y=1.94+1.119*j,x=s*.896,shade=(j?0x954329:0x435a62);
    R(x,y,3.963,1.748,1.093,2.71,.041,shade,'paint');
    for(let i=0;i<9;i++)B(1.78*s,y,2.769+i*.294,.069,.933,.08,shade,'paint');
    for(let k of [-1,1]){
     B(x,y+k*.526,5.34,1.769,.079,.082,steel);
     B(x+k*.832,y,5.34,.086,1.097,.084,steel);
     L(x+k*.293,y-.48,5.36,x+k*.293,y+.48,5.36,.029,0xb6b7ac,'brushed');
     B(x+k*.352,y-.199,5.378,.22,.064,.071,coal);
     B(x+k*.809,y+.562,3.964,.12,.058,2.756,steel);
    }
   }
  }
 }
 function vessel(type,mine=true,far=false,level=0){
  if(level&&mine)return Boatyard.create(level,hull,vessel);
  let style=mine?type:[1,0,2,2,2,1,1,0,0][type]||0;
  const root=new T.Group(),b=Finish.kit(),{R,L,B,D,E,ring}=b,paint=mine?[0xdf5720,0x306878,0xb2823c][type]:type===8?0x238763:type===7?0x25647e:type===3?0x993522:0x50544b;
  hull(root,style,paint);
  const fast=style===1,big=style===2,hi=fast?-.5:big?.46:.08,top=3.74+hi;
  if(far){
   b.B(0,2.49+hi*.5,.16,3.31,2.38+hi,4.39,paint);
   b.B(0,3.09+hi,.19,3.34,.93,4.46,navy);
   D(0,top+1.03,.54,.077,2.46,steel);
   L(0,2,-3,0,2.69,-5.807,.1,coal);
   b.end(root);root.scale.setScalar([1.03,1.38,1.42,2.31,1.9,1,1,1.51,1.12][type]);return root;
  }
  if(mine&&fast)return interceptor(root,b,paint);
  // Slanted bridge glazing, lipped roof and side decks.
  R(0,2.01+hi*.5,.16,3.32,1.42+hi,4.39,.19,paint,'enamel');
  R(0,3.09+hi,.19,3.18,1.09,3.71,.14,navy,'anodized');
  R(0,top,.23,3.68,.18,4.16,.089,paint,'enamel');
  R(0,top+.11,.2,3.43,.12,3.74,.057,0x84827b,'enamel');
  R(0,top-.119,.22,3.53,.069,4.07,.027,coal);
  for(let s of [-1,1]){
   for(let j=0;j<4;j++){
    R(s*1.594,top-.644,-1.16+j*.873,.088,.86,.789,.041,0x465966,'glass');
    R(s*1.618,top-.644,-1.58+j*.873,.093,1.057,.065,.025,white,'paint');
   }
   R(s*.964,top-.627,2.053,1.008,.812,.077,.036,0x44515c,'glass');
   R(s*.794,top-.626,-1.689,1.436,.901,.092,.034,0x495d64,'glass',[-.22,0,0]);
   R(s*1.57,top-.649,2.021,.103,1.053,.14,.044,paint,'enamel');
   D(s*1.47,top+.19,-.923,.121,.176,s>0?0x23e39c:0xe84621,'glow');
   D(s*1.47,top+.293,-.923,.127,.042,navy,'brushed');
   if(!(mine&&big)){
    for(let j=0;j<=10;j++){
     let z=5.48-j*.983, x=s*(2.033-.009*Math.pow(Math.max(0,j-5),2));
     if(j%2===0)D(x,1.715,z,.031,.746,steel,'brushed');
     if(j<10){
      let u=s*(2.033-.009*Math.pow(Math.max(0,j+1-5),2));
      for(let y of [1.71,2.07])L(x,y,z,u,y,z-.983,.026,0xb3b5b3,'brushed');
     }
    }
    for(let i=-1;i<3;i++){
     let z=i*2.2-.3;
     if(!fast){
      ring(s*2.166,1.01,z,.376,.122,black,'rubber',[0,pi/2,0]);
      for(let k of [-1,1])L(s*2.158,1.332,z+k*.23,s*2.017,1.858,z,.032,0x998875,'cloth');
     }else L(s*2.013,1.18,z-1.11,s*2.013,1.18,z+1.11,.219,0x303539,'rubber');
    }
    R(s*1.23,1.625,3.31,.917,.471,1.262,.08,steel,'paint');
    for(let i=0;i<6;i++)B(s*1.23,1.862,2.91+i*.147,.695,.028,.061,coal);
   }
   L(s*1.525,1.79,2.459,s*1.525,top+.227,2.459,.119,steel,'brushed');
   L(s*1.525,top+.227,2.459,s*1.525,top+.386,2.692,.12,black,'anodized');
   for(let j=0;j<3;j++)D(s*1.525,2+j*.57,2.455,.14,.055,white,'brushed');
   L(s*.95,top+.03,1.47,0,top+1.06,1.47,.077,white,'enamel');
   L(s*1.45,top+.17,1.46,s*1.63,top+2.49,1.79,.028,coal);
   L(s*1.48,top+.04,1.43,s*1.48,top+.61,1.51,.058,steel);
   if(!fast){
    ring(s*1.34,.966,5.734,.384,.148,black,'rubber');
    L(s*1.29,1.361,5.779,s*1.22,1.445,5.217,.038,0x918465,'cloth');
   }else{
    R(s*.718,.767,5.983,.659,1.792,.53,.16,coal);
    R(s*.718,1.22,6.156,.83,.79,.942,.18,navy);
    B(s*.718,1.26,6.63,.68,.085,.016,white);
   }
   R(s*1.694,1.469,5.412,.49,.25,.312,.039,steel);
   B(s*1.694,1.506,5.591,.33,.122,.063,0xff5b2d,'glow');
  }
  R(0,top-.986,2.151,.984,1.887,.293,.079,paint,'enamel');
  R(0,top-.786,2.316,.692,.887,.062,.031,black);
  R(0,top-.786,2.353,.581,.791,.031,.013,0x51636e,'glass');
  L(-.269,2.22,2.369,-.081,2.22,2.369,.032,steel,'brushed');
  D(0,top+.855,1.459,.101,1.68,steel,'enamel');D(0,top+1.49,1.459,.37,.316,0xb7bab7,'enamel');
  R(0,top+1.816,1.459,1.626,.128,.195,.055,white,'enamel');
  R(0,top-.193,2.314,1.374,.138,.217,.053,0xffdc96,'glow');
  if(mine){
   ring(.964,2.49,2.503,.332,.083,0xee5724,'enamel');
   for(let k=0;k<4;k++)L(.964+Math.cos(k*pi/2)*.332-.05*Math.sin(k*pi/2),2.49+Math.sin(k*pi/2)*.332-.05*Math.cos(k*pi/2),2.503,.964+Math.cos(k*pi/2)*.332+.05*Math.sin(k*pi/2),2.49+Math.sin(k*pi/2)*.332+.05*Math.cos(k*pi/2),2.503,.087,white);
   B(0,.848,5.692,1.481,.45,.046,0xffffff,Yard.label(['鸬鹚','夜隼','远山'][type],'#283139'));
   if(big)freighter(b,paint);
   else{
    for(let j=0;j<3;j++){D(-.73+j*.274,1.54,4.543,.067,.37,steel,'brushed');}
    for(let i=0;i<5;i++)ring(-.73,1.46+i*.049,4.543,.242,.036,0xaa956d,'cloth',[pi/2,0,0]);
    for(let s of [-1,1]){
     R(s*.56,1.57,5.001,.085,.484,.917,.029,paint,'paint');
     L(s*.56,1.709,5.012,s*.56,1.709,5.536,.046,steel);
    }
    L(-.59,1.677,4.973,.59,1.677,4.973,.121,steel);
    for(let i=0;i<12;i++)ring(-.434+i*.078,1.677,4.973,.188,.042,0x877562,'cloth',[0,pi/2,0]);
    for(let j=0;j<3;j++)L(-1.514,2.202+j*.112,2.545,-.694,2.202+j*.112,2.545,.034,steel,'brushed');
    Finish.put(root,'box',0,1.371,3.618,1.29,pi/2);
    Finish.put(root,'can',1.32,1.38,4.458,1.51,.34);
   }
  }
  D(0,1.7,-3.39,.819,.444,steel,'anodized');
  R(0,2.19,-3.38,1.041,.92,1.22,.113,navy);
  L(0,2.367,-3.859,0,2.69,-5.807,.1,coal);
  if(!mine&&type===3){B(0,4.23,0,2.9,.9,2.11,steel);B(0,4.83,0,2.87,.53,1.92,navy);D(0,5.59,0,.75,.96,steel);}
  b.end(root);
  root.scale.setScalar(mine?[1.42,1.25,1.71][type]:[1.03,1.38,1.42,2.31,1.9,1,1,1.51,1.12][type]);
  return root;

 }
 return {vessel};
})();
