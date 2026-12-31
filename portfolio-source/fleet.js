// The build inserts the same surface, hull and equipment constructors as the
// playable release at MODELS. The only side effect on the page is this viewer.
const stage=root.querySelector('.model-stage');
const canvas=stage.querySelector('canvas');
const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
if(!gl)return false;
if(!window.THREE)await new Promise((resolve,reject)=>{
  const tag=document.createElement('script');
  tag.src=threeURL;tag.async=true;tag.onload=resolve;tag.onerror=()=>reject(new Error('Three.js unavailable'));
  document.head.append(tag);
});
const THREE=window.THREE;
/* MODELS */
const T=THREE, reduced=matchMedia('(prefers-reduced-motion: reduce)');
const renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true,alpha:true});
renderer.setClearColor(0,0);
renderer.outputColorSpace=T.SRGBColorSpace;
renderer.toneMapping=T.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.07;
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFSoftShadowMap;
const scene=new T.Scene(),camera=new T.PerspectiveCamera(23,1,.01,50);
const rig=new T.Group();
scene.add(rig);
scene.add(new T.HemisphereLight(0xe7f5ff,0x9d6141,1.36));
function spot(x,y,z,tint,intensity){
  const light=new T.DirectionalLight(tint,intensity);
  light.position.set(x,y,z);scene.add(light);
  return light;
}
const key=spot(-2.1,4.2,2.3,0xfff2df,2.95);
key.castShadow=true;key.shadow.mapSize.set(1024,1024);
Object.assign(key.shadow.camera,{near:.1,far:10,top:1.25,bottom:-1.25,left:-1.25,right:1.25});
key.shadow.normalBias=.002;key.shadow.bias=-.00008;
spot(1.2,1.4,-2.5,0x9bd1ff,4.3);
spot(-2.3,.2,-1.1,0xff733c,2.3);
const framing=new T.Box3(),size=new T.Vector3(),centre=new T.Vector3();
const picker=root.querySelector('[data-choice-story]');
const note=root.querySelector('.fleet-note');
let current, level=-1, dragging=null;
const turn=turntable();
let pixels=0,viewWidth=0,viewHeight=0;
let frame=0,visible=false,rendered=false,failed=false;
let vertical=1,wide=1;
const moduleCache=new Map(),ships=new Map();
const clone=(name,make,parent)=>{
  if(!moduleCache.has(name))moduleCache.set(name,make());
  const obj=moduleCache.get(name).clone(true);
  parent.add(obj);return obj;
};
const original=THREE.DefaultLoadingManager.onLoad;
THREE.DefaultLoadingManager.onLoad=()=>{original?.();requestPaint();};
// This scene contains no port or terrain. Only the yacht deck needs a wood map.
const wood=new T.TextureLoader().load(mediaURL('vista/weathered_planks.webp'));
wood.colorSpace=T.SRGBColorSpace;wood.wrapS=wood.wrapT=T.RepeatWrapping;
Yard.mats.wood=new T.MeshLambertMaterial({vertexColors:true,map:wood});
for(const id of ['wall','floor','rust'])Yard.mats[id]=new T.MeshLambertMaterial({vertexColors:true});
Finish.init(scene);
function describe(){
  const spec=Refit.hulls[level];
  canvas.setAttribute('aria-label',spec.name+'，'+spec.kind+'三维模型，拖动或用左右方向键转动，按 Home 恢复视角');
  note.textContent=level?'试装只用于预览，不影响游戏存档。':'左右拖动，查看船身。';
}
function install(){
  const spec=Refit.hulls[level];
  for(let i=0;i<spec.slots;i++){
    current.getObjectByName('mount'+i)?.removeFromParent();
    const n=fits[level][i];
    if(n)Boatyard.mount(current,level,i,n,clone);
  }
  describe();requestPaint();
}
function select(n){
  if(n===level || !(n in Refit.hulls))return;
  level=n;
  if(!ships.has(n))ships.set(n,Ship.vessel(0,true,false,n));
  if(current)rig.remove(current);
  current=ships.get(n);
  current.position.set(0,0,0);
  framing.setFromObject(current);
  framing.getCenter(centre);framing.getSize(size);
  current.position.copy(centre).multiplyScalar(-1);
  const scale=2/Math.max(size.x,size.z);
  rig.scale.setScalar(scale);
  vertical=size.y*scale;wide=size.x*scale;
  rig.add(current);
  install();
  dragging=null;
  const facing=turn.goal;
  turn.hold(reduced.matches?facing:facing-.26);
  turn.move(facing,performance.now());
  measure();requestPaint();
}
function measure(){
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h)return;
  const density=Math.min(devicePixelRatio||1,1.85,1760/w,1050/h);
  // Reusing the same drawing buffer avoids reallocating it on every refit.
  if(pixels!==density || viewWidth!==w || viewHeight!==h){
    renderer.setDrawingBufferSize(w,h,density);
    pixels=density;viewWidth=w;viewHeight=h;
  }
  camera.aspect=w/h;
  const halfHeight=Math.max(vertical*.51+.26+wide*.09,1.09/camera.aspect);
  const distance=halfHeight/Math.tan(camera.fov*Math.PI/360)+.46;
  camera.position.set(0,distance*.31,distance*.95);
  camera.lookAt(0,-.03,0);camera.updateProjectionMatrix();
  requestPaint();
}
function paint(now){
  frame=0;
  if(!current||!visible||document.hidden||failed)return;
  rig.rotation.y=turn.sample(now,reduced.matches);
  renderer.render(scene,camera);
  if(!rendered){
    rendered=true;
    root.setAttribute('data-rendered','');root.removeAttribute('data-fallback');
  }
  if(turn.moving)requestPaint();
}
function requestPaint(){
  if(!frame && visible && !document.hidden && !failed)frame=requestAnimationFrame(paint);
}
function rotate(angle){turn.move(turn.goal+angle,performance.now());requestPaint();}
function face(angle){turn.move(turn.nearest(angle),performance.now());requestPaint();}
function reset(){face(2.19);}
canvas.addEventListener('pointerdown',e=>{
  if(dragging||!e.isPrimary||e.button!==0)return;
  // Grab the visible pose, including during a turn. The previous destination
  // must not pull the ship away from the new contact point.
  turn.hold(turn.angle);
  dragging={id:e.pointerId,x:e.clientX,from:turn.angle,t:e.timeStamp,last:e.clientX,speed:0};
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove',e=>{
  if(dragging?.id!==e.pointerId)return;
  const k=5.3/Math.max(230,canvas.clientWidth);
  turn.hold(dragging.from+(e.clientX-dragging.x)*k);
  const dt=Math.max(1,e.timeStamp-dragging.t);
  const rate=(e.clientX-dragging.last)*k/dt;
  dragging.speed+=(rate-dragging.speed)*(1-Math.exp(-dt/28));
  dragging.last=e.clientX;dragging.t=e.timeStamp;requestPaint();
});
function drop(e){
  if(dragging?.id!==e.pointerId)return;
  const wait=Math.max(0,e.timeStamp-dragging.t-16);
  if(e.type==='pointerup'&&!reduced.matches)turn.release(dragging.speed*Math.max(0,1-wait/79),performance.now());
  dragging=null;requestPaint();
}
for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,drop);
canvas.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();rotate(e.key==='ArrowLeft'?-.48:.48);}
  if(e.key==='Home'){e.preventDefault();reset();}
});
for(const b of stage.querySelectorAll('[data-rotate]'))b.addEventListener('click',()=>rotate(Number(b.dataset.rotate)*Math.PI/4));
stage.querySelector('[data-reset-view]').addEventListener('click',reset);
canvas.addEventListener('webglcontextlost',e=>{
  e.preventDefault();failed=true;dragging=null;turn.hold(turn.angle);
  cancelAnimationFrame(frame);frame=0;stage.hidden=true;
  root.removeAttribute('data-rendered');root.setAttribute('data-fallback','');note.textContent='三维预览暂不可用，已切换到船型图。';
});
canvas.addEventListener('webglcontextrestored',()=>{
  failed=false;rendered=false;pixels=0;stage.hidden=false;
  const index=Number(picker.dataset.index||0);
  if(index!==level)select(index);
  else {install();measure();requestPaint();}
});
new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting;
  if(visible)requestPaint();
  else{cancelAnimationFrame(frame);frame=0;dragging=null;turn.hold(turn.goal);}
}).observe(root);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){dragging=null;turn.hold(turn.goal);cancelAnimationFrame(frame);frame=0;}
  else requestPaint();
});
reduced.addEventListener('change',()=>{if(reduced.matches){turn.hold(turn.goal);requestPaint();}});
new ResizeObserver(measure).observe(canvas);
stage.hidden=false;
picker.addEventListener('choicechange',e=>{if(!failed)select(e.detail.index);});
picker.addEventListener('outfitchange',()=>{if(!failed)install();});
picker.addEventListener('deckchange',e=>{
  face(e.detail.rear ? .88 : 2.19);
});
select(Number(picker.dataset.index||0));
return true;
