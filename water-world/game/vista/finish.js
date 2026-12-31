'use strict';
const Finish=(()=>{
 const T=THREE,Y=Yard,pi=Math.PI,loader=new T.TextureLoader(),models={},cache={};
 const V=(x,y,z)=>new T.Vector3(x,y,z);
 function tex(name,srgb=false,wrap=false){
  if(cache[name])return cache[name];
  const t=cache[name]=loader.load(mediaURL('vista/'+name+'.webp')); t.anisotropy=4;
  if(srgb)t.colorSpace=T.SRGBColorSpace;
  if(wrap)t.wrapS=t.wrapT=T.RepeatWrapping;else t.flipY=false;
  return t;
 }
 function init(scene){
  if(cache.studio){scene.environment=cache.studio;return;}
  const env=cache.studio=loader.load(mediaURL('vista/light.webp'));scene.environment=env;
  env.colorSpace=T.SRGBColorSpace;env.mapping=T.EquirectangularReflectionMapping;
  for(const [id,name,strength,metal,rough,reflect] of [
   ['anodized','hard',.33,.63,.52,1.8],['brushed','hard',.26,.85,.38,2.2],['cloth','cloth',.76,.02,.92,.43],
   ['rubber','leather',.64,.08,.76,.74],['paint','paint',.62,.54,.48,1.52],['enamel','paint',.35,.28,.48,1.47],
   ['crate','tin2',.87,.33,.69,1.15],['glass',null,0,.79,.14,2.7]
  ]){
   const m=new T.MeshStandardMaterial({vertexColors:true,metalness:metal,roughness:rough,envMapIntensity:reflect});
   if(name){
    m.normalMap=tex(name+'_n',false,true);m.normalScale.setScalar(strength);
    m.map=tex(name+'_c',true,true);
    if(name!=='leather'){
     m.roughnessMap=tex(name+'_a',false,true);
     m.roughness=Math.min(1,rough*1.24);
    }
    // Keep the paint hue authored for the object, modulate wear using real surface scans.
    m.onBeforeCompile=shade=>{
     shade.fragmentShader=shade.fragmentShader.replace('#include <map_fragment>',
       'vec3 pigment=texture2D(map,vMapUv).rgb; diffuseColor.rgb*=clamp(.51+4.32*dot(pigment,vec3(.3,.55,.15)),.4,1.52);');
     if(name==='cloth'){
      shade.uniforms.weaveMask={value:tex('hard_c',true,true)};
      shade.fragmentShader='uniform sampler2D weaveMask;\n'+shade.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       float mottle=texture2D(weaveMask,vMapUv*.44).r;
       diffuseColor.rgb*=mix(vec3(.44,.47,.4),vec3(1.44,1.3,1.18),smoothstep(.036,.103,mottle));
      `);
     }
     if(name==='hard'||name==='leather'||name==='cloth')shade.fragmentShader=shade.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 fibreDetail=texture2D(map,vMapUv*3.7).rgb;
      float wear=clamp(dot(fibreDetail,vec3(.31,.59,.1))*5.,.32,1.45);
      float rim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
      outgoingLight=outgoingLight*(.73+.35*wear)+vec3(.14,.155,.157)*rim*wear;
      #include <opaque_fragment>`);
    };
    m.customProgramCacheKey=()=>id;
   }
   Y.mats[id]=m;
  }
  Y.mats.walnut=new T.MeshStandardMaterial({vertexColors:true,map:Y.mats.wood.map,bumpMap:Y.mats.wood.map,bumpScale:.002,roughness:.41,metalness:.03,envMapIntensity:1.15});
  const wall=Y.mats.wall;
  wall.onBeforeCompile=shader=>{
   shader.uniforms.roughWall={value:Y.mats.rust.map};
   shader.fragmentShader='uniform sampler2D roughWall;\n'+shader.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n'+
   'vec3 grime=texture2D(roughWall,vMapUv*1.43).rgb; diffuseColor.rgb*=clamp(.62+dot(grime,vec3(.88,.94,.9)),.54,1.24);');
  };
  Y.mats.floor=new T.MeshStandardMaterial({vertexColors:true,map:Y.mats.floor.map,normalMap:tex('dock_n',false,true),normalScale:new T.Vector2(.71,.71),roughness:.64,metalness:.18,envMapIntensity:.91});
 }
 function unpack(bits,DataArray){
  const raw=atob(bits),u=new Uint8Array(raw.length);
  for(let i=0;i<raw.length;i++)u[i]=raw.charCodeAt(i);
  return new DataArray(u.buffer);
 }
 function prop(id){
  if(models[id])return models[id].clone();
  const arm=tex(id+'_a'),model=new T.Group();
  const material=new T.MeshStandardMaterial({map:tex(id+'_c',true),normalMap:tex(id+'_n'),roughnessMap:arm,metalnessMap:arm,aoMap:arm,metalness:.87,roughness:.94,envMapIntensity:1.44});
  material.normalScale.set(1,-1);
  const nodes=[];
  for(const [i,name,xyz,p,n,uv,index] of Parts5[id]){
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(Float32Array.from(unpack(p,Int16Array),v=>v*.0001),3));
   geo.setAttribute('normal',new T.Int8BufferAttribute(unpack(n,Int8Array),3,true));
   geo.setAttribute('uv',new T.Float32BufferAttribute(Float32Array.from(unpack(uv,Int16Array),v=>v/16380),2));
   geo.setIndex(new T.BufferAttribute(unpack(index,Uint16Array),1));
   const m=new T.Mesh(geo,material);m.name=id+name;m.position.set(...xyz);m.castShadow=m.receiveShadow=true;
   m.userData.keep=true;nodes[i]=m;model.add(m);
  }
  if(id==='tool')nodes[5].add(nodes[2],nodes[3],nodes[4]);
  models[id]=model;return model.clone();
 }
 function put(parent,id,x,y,z,scale=1,rot=0){
  const o=prop(id);o.scale.setScalar(scale);o.position.set(x,y,z);o.rotation.y=rot;parent.add(o);return o;
 }
 // Radiused hard edges, in physical units. Separate normals for the flats and bevels.
 const bevels=new Map();
 function bevel(w,h,d,r){
  const k=[w,h,d,r].join('/');
  if(bevels.has(k))return bevels.get(k);
  const g=new T.BoxGeometry(1,1,1,3,3,3),p=g.attributes.position,n=g.attributes.normal;
  r=Math.min(w*.48,h*.48,d*.48,r);
  const low=V(w/2-r,h/2-r,d/2-r);
  for(let i=0;i<p.count;i++){
   const a=V().fromBufferAttribute(p,i),m=V(...a.toArray().map(v=>Math.sign(v)));
   const normal=V(...a.toArray().map(v=>Math.abs(v)>.49?Math.sign(v):0)).normalize();
   m.multiply(low).addScaledVector(normal,r);p.setXYZ(i,m.x,m.y,m.z);n.setXYZ(i,normal.x,normal.y,normal.z);
  }
  g.scale(1/w,1/h,1/d);bevels.set(k,g);return g;
 }
 function kit(){
  const b=Y.batch();
  b.R=(x,y,z,w,h,d,r,c,mat='anodized',turn)=>b.part(bevel(w,h,d,r),x,y,z,w,h,d,c,mat,turn);
  b.ring=(x,y,z,r,t,c,mat='brushed',turn)=>{const g=new T.TorusGeometry(1,t/r,7,22);b.part(g,x,y,z,r,r,r,c,mat,turn);};
  b.bar=(a,c,r,color,mat='anodized')=>b.L(...a,...c,r,color,mat);
  return b;
 }
 const shadeMat=(()=>{
  const c=document.createElement('canvas');c.width=c.height=64;
  const h=c.getContext('2d'),g=h.createRadialGradient(32,32,0,32,32,32);
  g.addColorStop(0,'rgba(9,7,6,.94)');g.addColorStop(.53,'rgba(12,9,7,.57)');g.addColorStop(1,'rgba(19,17,12,0)');
  h.fillStyle=g;h.fillRect(0,0,64,64);
  return new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
 })(),quad=new T.PlaneGeometry(1,1).rotateX(-pi/2);
 function shadow(parent,x,y,z,w,d){
  const m=new T.Mesh(quad,shadeMat);m.position.set(x,y,z);m.scale.set(w,1,d);m.userData.keep=true;parent.add(m);return m;
 }
 function stuff(o){
  const g=new T.Group(),bag=/背囊|寄放包/.test(o.name),med=/药|急救|医疗|急诊/.test(o.name),tool=/工具|机械|备件|器材/.test(o.name),id=med?'med':tool?'tool':'chest';
  const b=kit(),{R,B,L,D,ring}=b;
  shadow(g,0,.008,0,bag?1.62:2.41,bag?.94:1.55);
  if(bag){
   g.userData.kind='bag';
   const loot=new T.Group();loot.name='inside';g.add(loot);
   R(0,.19,0,.72,.345,.515,.14,0x655a41,'cloth');
   R(.01,.32,.026,.5,.18,.39,.082,0x534e39,'cloth');
   for(let a of [-1,1]){
    R(.35*a,.185,.022,.117,.261,.39,.055,0x454439,'cloth');
    R(.172*a,.213,.02,.058,.421,.54,.046,0x2b2b20,'rubber');
    R(.172*a,.223,.304,.083,.098,.022,.011,0x171819);
    for(let j=0;j<3;j++)B(a*.328,.125+j*.057,.225,.103,.027,.035,0x353525,'rubber');
   }
   for(let j=0;j<5;j++)B(0,.418,-.11+j*.066,.43,.02,.027,0x34392e,'cloth');
   L(-.121,.41,.013,-.093,.49,.01,.021,0x1d1d19,'rubber');L(-.093,.49,.01,.09,.49,.01,.021,0x2d2f21,'rubber');
   L(.09,.49,.01,.12,.41,.013,.021,0x171c19,'rubber');
  }else{
   const h=tool?.453:med?.6:.224;
   for(let j=-1;j<2;j++)B(.44*j,h*.45,0,.147,h*.89,.75,0x8a7150,'wood');
   for(let j=-2;j<=2;j++){
    B(0,h-.04,.168*j,1.27,.076,.156,0xbda683,'wood');
    if(j===2)for(let i of [-1,0,1])D(i*.44,h,.168*j,.013,.005,0x343534,'brushed');
   }
   if(tool||med){
    for(let i=-1;i<=1;i++)for(let s of [-1,1])B(0,h*.2+i*.127+h*.31,s*.386,1.251,.119,.05,0x80745e,'wood');
    for(let s of [-1,1])for(let k of [-1,1])B(.604*s,h*.5,.36*k,.074,h,.124,0x403b30,'anodized');
    B(0,.212,.421,.414,.134,.01,0xffffff,Yard.label(o.name,'#a59775','#28251d'));
   }
   const p=put(g,id,tool?-.03:med?0:.77,h,.003,tool?2.66:med?1.89:1.54);
   g.userData.kind=id;
   const loot=new T.Group();loot.name='inside';g.add(loot);
  }
  b.end(g);return g;
 }
 // Containers and the inventory use the same models. Only build the top layer after a search
 // has revealed it, and release all item geometry on pickup or when leaving the room.
 function contents(box,o,id,inner){
  const tool=id==='tool',med=id==='med',bag=id==='bag';
  const left=tool?-.03:0,top=tool?.914:med?.698:bag?.416:.457;
  const width=tool?.86:med?.84:bag?.49:.966,depth=tool?.372:med?.465:bag?.27:.446;
  const list=o.items.slice(0,Math.min(3,o.revealed||0));
  if(o.rounds>0&&list.length<3&&o.revealed>=o.items.length)list.push('ammo');
  const gun=list.findIndex(k=>Frontier.armIndex(k));
  if(gun>=0)list.splice(0,list.length,list[gun]);
  const signature=list.join('/');
  if(inner.userData.display===signature)return;
  inner.userData.display=signature;
  for(const mesh of inner.children){
   mesh.traverse(node=>{if(node.geometry&&!node.userData.keep)node.geometry.dispose()});
  }
  inner.clear();
  if(!list.length)return;
  if(!bag){
   const liner=kit(),base=tool?.152:med?.052:.122;
   liner.R(left,top-base*.5,0,width+.056,base,depth+.05,.011,0x2f322d,'rubber');
   const ribs=Math.floor(width*25);
   for(let j=0;j<ribs;j++)
    liner.B(left+width*((j+.5)/ribs-.5),top+.001,0,.009,.005,depth,0x47443c,'cloth');
   liner.end(inner);
  }
  const slot=width/list.length;
  for(let i=0;i<list.length;i++){
   const k=list[i],g=new T.Group(),item=Counter.model(k);
   g.add(item);
   g.rotation.set(-pi/2,(i%2?-.114:.105),0,'YXZ');
   const box3=new T.Box3().setFromObject(g,true),size=box3.getSize(V()),mid=box3.getCenter(V());
   // Lay long tools across the tray. Keep the readable face pointing up.
   if(size.z>size.x*1.2&&slot>=depth){
    g.rotation.y+=pi*.5;box3.setFromObject(g,true);box3.getSize(size);box3.getCenter(mid);
   }
   const maxHeight=bag?.105:tool?.176:med?.122:.19;
   // A watch must not expand to the size of a crate after the last bulky item is taken.
   const extent=k==='ammo'?.196:k===1?.136:k===29?.172:k===30?.152:k===28?.174:
      Frontier.armIndex(k)?.958:Math.min(.8,.11+.129*Math.cbrt(Loadout.describe(k).v/1000));
   const scale=Math.min((slot-.015)/size.x,depth/size.z,maxHeight/size.y,extent/Math.max(...size.toArray()));
   g.scale.setScalar(scale);
   g.position.set(left+slot*(i+.5-list.length/2)-scale*mid.x,top+.005-scale*box3.min.y,.008-scale*mid.z);
   shadow(inner,left+slot*(i+.5-list.length/2),top+.005,.008,scale*size.x*1.71,scale*size.z*1.81);
   g.userData.item=k;
   inner.add(g);
  }
 }
 function inspect(box,o,want,t){
  const state=box.userData,id=state.kind;if(!id)return;
  if(state.progress==null){state.progress=o.revealed||!o.items.length?1:0;state.time=t;}
  const step=Math.max(0,Math.min(.33,(t-state.time)*2.56));state.time=t;
  let u=state.progress=want?Math.min(1,state.progress+step):Math.max(0,state.progress-step);
  let lid=box.getObjectByName(id+'_lid'+(id==='chest'?'_a':''));
  if(lid)lid.rotation.x=-(id==='tool'?1.84:1.72)*(u*u*(3-2*u));
  const latch=box.getObjectByName(id+(id==='chest'?'_latch_a':'_latch'));
  if(latch)latch.rotation.x=-Math.min(1,u*5)*1.67;
  let inner=box.getObjectByName('inside');inner.visible=u>.05&&(o.items.length>0||o.rounds>0);
  if(inner.visible||inner.children.length)contents(box,o,id,inner);
  const rag=box.getObjectByName('chest_cloth_a');if(rag)rag.visible=u<.25;
  // Fold the carry handle outwards as the lid opens.
  const handle=box.getObjectByName('tool_handle');if(handle)handle.rotation.x=1.7*u;
  const tray=box.getObjectByName('tool_tray');if(tray)tray.visible=u<.2;
 }
 return {init,put,prop,kit,shadow,stuff,inspect};
})();
