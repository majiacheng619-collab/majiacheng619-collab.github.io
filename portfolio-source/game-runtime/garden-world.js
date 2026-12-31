/* A tabletop garden. x and y are simulation coordinates, z is height.
   The ground-plane inverse is also used for touch, hover and inspection. */
(function (root) {
'use strict';
const E=root.GardenEngine, tau=Math.PI*2, horizon=335, focal=1460, scale=1.027;
const pitch=.80, tilt=.60;
function project(x,y,z=0) {
  const dy=y-horizon, k=scale/(1-(tilt*dy+pitch*z)/focal);
  return {x:500+(x-500)*k,y:horizon+(pitch*dy-tilt*z)*k,k};
}
function ground(x,y) {
  const dy=(y-horizon)/(pitch*scale+(y-horizon)*tilt/focal);
  return {x:500+(x-500)*(1-tilt*dy/focal)/scale,y:horizon+dy};
}
const worlds={
 emerald:['#54b9bd','#80c145','#a7d955','#458e43','#236942','#f8b95a','#ea8052'],
 noon:['#4eacc3','#c8bc4e','#e4d265','#849742','#297957','#ffd688','#e96940'],
 velvet:['#717ec1','#c48454','#db9e61','#8b5667','#754d77','#ffb45e','#b34c53'],
 eclipse:['#293967','#487687','#5d94a0','#2d5469','#303b59','#92e6ff','#837add']
};
const palette={sunbud:'#ffbb23',twinbud:'#ff9029',seed:'#8fd942',twinseed:'#5ce290',frost:'#92e7f6',
  wall:'#ae7750',ironwall:'#879098',boom:'#ff644c',mine:'#b07b63',root:'#ca8f57',skyreed:'#53c5bd',
  mint:'#6de7bb',moonbud:'#9ea3ff',healer:'#ffb8ce',ember:'#ff7837',thorn:'#548b3f',wind:'#7acfdb',
  storm:'#9874fa',lobber:'#fc9e32',lantern:'#ffcc66'};
const bugColors={moss:'#765998',dash:'#c74650',tank:'#587490',leap:'#c86636',brute:'#6e536a',
 healer:'#c95588',summoner:'#6663ac',wisp:'#638fcd',bat:'#443960',push:'#565264',burrow:'#815041'};
const inks=new Map();
function rgb(hex) {
 if(!inks.has(hex)){const v=parseInt(hex.slice(1),16);inks.set(hex,[v>>16,(v>>8)&255,v&255].map(x=>x/255));}
 return inks.get(hex);
}
function program(gl) {
 const p=gl.createProgram();
 for(const [kind,src] of [[gl.VERTEX_SHADER,`#version 300 es
 layout(location=0) in vec3 pos;
 layout(location=1) in vec3 norm;
 layout(location=2) in vec3 origin;
 layout(location=3) in vec3 radius;
 layout(location=4) in vec3 color;
 layout(location=5) in vec3 spin;
 out vec3 paint;
 void main(){
  float a=cos(spin.x),b=sin(spin.x),c=cos(spin.y),d=sin(spin.y);
  mat3 rot=mat3(a*c,b*c,d,-b,a,0.,-a*d,-b*d,c);
  vec3 pt=rot*(pos*radius)+origin-vec3(500.,${horizon}.,0.);
  float depth=dot(pt.yz,vec2(${tilt},${pitch}));
  float w=1.-depth/${focal}.;
  vec2 q=vec2(pt.x,pt.y*${pitch}-pt.z*${tilt})*${scale};
  gl_Position=vec4(q.x/500.,(310.-${horizon}.)*w/310.-q.y/310.,-depth/1500.,w);
  vec3 n=normalize(rot*(norm/radius));
  vec3 sun=normalize(vec3(-.6,-.35,.95));
  float light=max(0.,dot(sun,n));
  float rim=pow(1.-abs(dot(n,vec3(0.,.6,.8))),3.);
  vec3 lit=color*(vec3(.69,.72,.82)+light*vec3(.43,.41,.25));
  paint=mix(lit+vec3(.16,.125,.072)*rim+vec3(.12,.11,.08)*pow(light,18.),color,spin.z);
 }`],[gl.FRAGMENT_SHADER,`#version 300 es
 precision mediump float;
 in vec3 paint;out vec4 frag;
 void main(){frag=vec4(paint,1.);}
 `]]){
   const sh=gl.createShader(kind);gl.shaderSource(sh,src);gl.compileShader(sh);
   if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
   gl.attachShader(p,sh);
 }
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
 return p;
}
// Faceted surfaces share vertex buffers. Each batch takes one instanced draw.
function geometry(kind) {
 const data=[];
 function tri(a,b,c) {
  const [x,y,z]=b.map((v,i)=>v-a[i]),[u,v,w]=c.map((t,i)=>t-a[i]);
  const normal=[y*w-z*v,z*u-x*w,x*v-y*u];
  if(Math.hypot(...normal)<.00001)return;
  for(const point of [a,b,c])data.push(...point,...(ball?point:normal));
 }
 const box=kind==='box',ball=kind==='ball',n=box?4:ball?10:8, steps=ball?7:1;
 function point(i,j){
  const a=tau*i/n+(box?Math.PI/4:0),h=j/steps,phi=(h-.5)*Math.PI;
  const r=box?Math.SQRT2:ball?Math.cos(phi):kind==='cone'?1-h:1;
  return [Math.cos(a)*r,Math.sin(a)*r,ball?Math.sin(phi):h*2-1];
 }
 for(let i=0;i<n;i++){
  for(let j=0;j<steps;j++){
    const a=point(i,j),b=point(i+1,j),c=point(i+1,j+1),d=point(i,j+1);
    tri(a,b,c);tri(a,c,d);
  }
  if(!ball){tri([0,0,1],point(i,1),point(i+1,1));tri([0,0,-1],point(i+1,0),point(i,0));}
 }
 return new Float32Array(data);
}
function create() {
 const target=document.createElement('canvas');
 target.width=innerWidth<700?800:1100;target.height=target.width*.62;
 const gl=target.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
 if(!gl)return null;
 const pipeline=program(gl),batches={};
 gl.useProgram(pipeline);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
 gl.viewport(0,0,target.width,target.height);
 for(const name of ['box','ball','cone','drum']){
   const mesh=geometry(name),vao=gl.createVertexArray();gl.bindVertexArray(vao);
   gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,mesh,gl.STATIC_DRAW);
   const storage=gl.createBuffer();
   for(let i=0;i<6;i++){
     if(i===2)gl.bindBuffer(gl.ARRAY_BUFFER,storage);
     gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,i<2?24:48,(i<2?i:i-2)*12);
     if(i>=2)gl.vertexAttribDivisor(i,1);
   }
   batches[name]={vao,storage,count:mesh.length/6,data:new Float32Array(12*1024),used:0,base:0};
 }
 function shape(name,x,y,z,a,b,c,ink,yaw=0,lean=0,flat=0) {
   const batch=batches[name],i=batch.used;
   if(i+12>batch.data.length){const next=new Float32Array(batch.data.length*2);next.set(batch.data);batch.data=next;}
   const d=batch.data;
   d[i]=x;d[i+1]=y;d[i+2]=z;d[i+3]=a;d[i+4]=b;d[i+5]=c;
   d.set(rgb(ink),i+6);d[i+9]=yaw;d[i+10]=lean;d[i+11]=flat;batch.used+=12;
 }
 const box=(...v)=>shape('box',...v),ball=(...v)=>shape('ball',...v),cone=(...v)=>shape('cone',...v),drum=(...v)=>shape('drum',...v);
 const random=i=>{const v=Math.sin(i*133.71)*6132.31;return v-Math.floor(v);};
 function pine(x,y,h,ink,leaf) {
  drum(x,y,-24,8,8,38,'#874b36');
  cone(x,y,h*.18,h*.41,h*.41,h*.53,ink);
  cone(x,y,h*.53,h*.30,h*.30,h*.40,leaf);
 }
 function landscape(level) {
   const [water,grass,bright,leaf,green,light,roof]=worlds[level.theme];
   box(500,245,-105,1300,950,8,water,0,0,1);
   for(let i=0;i<115;i++)box(random(i)*1350-175,random(i+209)*840-190,-96,7+random(i+79)*32,1.3,1,i%5?water:light);
   // Hills, a mill cottage, a split-rail fence and an irregular pine line.
   for(let i=0;i<18;i++)ball(i*99-270,-138,-44,99,108,48+random(i)*91,i%3?green:leaf);
   for(let i=0;i<22;i++)pine(i*61-134,-12+random(i)*50,65+random(i+20)*96,green,leaf);
   box(498,306,-43,509,283,31,'#854932');
   box(498,306,-16,506,280,12,'#be7847');
   box(498,306,-7,504,279,7,green);
   box(736,55,35,68,45,37,'#ffe2a2');
   for(const side of [-1,1]){
    box(736+side*38,55,85,48,58,7,roof,0,-side*.56);
    box(736+side*39,104,36,12,2,14,'#403341');
    box(736+side*39,107,36,8,1,10,light);
   }
   // Timber framing, awning, stone steps and a round attic window.
   for(const x of [670,802])box(x,102,33,3,3,36,'#87552e');
   for(const x of [697,775]){
     box(x,109,36,1.6,1,12,'#7c4930');box(x,109,36,11,1,1.3,'#7c4930');
     box(x,107,21,16,5,3,'#b65d36');
   }
   box(736,102,24,14,4,24,'#714032');
   box(736,107,23,11,1,21,'#ad5530');
   ball(742,110,23,2,2,2,'#ffdc72');
   box(736,110,4,21,8,3,'#eeb974');
   box(736,106,51,22,12,3,roof);
   box(789,46,101,8,9,23,'#9b5040');

   for(let i=0;i<25;i++){
     const x=10+i*40;
     if(i%3===0&&Math.abs(x-736)>88){for(const dx of [-9,7])ball(x+dx,99,18,5,6,5,i%2?'#ffe78c':'#ff9f69');}
     box(x,96,15,6,6,20,'#f8cb85');cone(x,96,40,9,9,6,'#ffe7a0');
     box(x+20,95,18,20,4,5,'#e8bb81');
   }
   for(let i=0;i<35;i++){
     const x=random(i+3)*1060-30;
     if(x>635&&x<835)continue;
     ball(x,70,9,17+random(i+42)*21,24,20+random(i+11)*32,i%2?leaf:grass);
   }
   for(let row=0;row<5;row++)for(let col=0;col<9;col++){
    const {x,y}=E.center(row,col),open=!level.rows||level.rows.includes(row);
    const top=open?(row+col)%2?grass:bright:(row+col)%2?leaf:green;
    box(x,y,-2,44,42,6,top);
    for(let i=0;i<(open?3:7);i++){
      const v=row*900+col*43+i,u=x+random(v)*74-37,w=y+random(v+331)*70-35;
      cone(u,w,6,2,2,3+random(v)*4,open?grass:leaf,0,.5);
      if(!open&&v%5===0)ball(u,w,10,3,3,3,v%2?light:'#fff3d3');
    }
   }
   for(let i=0;i<19;i++){
    const y=119+i*24;
    box(954,y,1,35+random(i)*6,11,3,i%3?'#dfb87d':'#f7d293',0,0);
    box(54,y,1,38,11,3,i%3?'#b48051':'#c89764');
   }
   for(let i=0;i<32;i++){
    const x=17+i*31;
    ball(x,579,1,23,14,11+random(i)*12,i%2?leaf:green);
    if(i%3===0)for(let j=0;j<4;j++)ball(x+Math.cos(j*tau/4)*5,580+Math.sin(j*tau/4)*5,20,4,4,4,i%2?light:'#ffd6bf');
   }
 }
 let framing=false;
 function shadow(x,y,r) {
   if(framing)return;
   drum(x+6,y+4,4.45,r,r*.64,.32,'#467343',.4,0,1);
   drum(x,y,5,r*.66,r*.45,.31,'#2c563b',0,0,1);
 }
 function plant(p,t) {
   const sprout=p.stage==='sprout',hue=p.hit>0?'#fff5da':palette[p.type]||'#a3da66';
   const wall=['wall','ironwall','mine','root'].includes(p.type);
   const bloom=p.stage==='flower',flower=['sunbud','twinbud','moonbud','healer'].includes(p.type);
   const k=(sprout?.69:bloom?1.10:1)*(p.disabled>0?.75:1),x=p.x,y=p.y+13;
   const sway=Math.sin(t*2.5+x)*2-(p.attack||0)*25;
   const z=8+(wall?22:41)*k+Math.cos(t*3+x)*1.8;
   shadow(x,y,k*29);
   drum(x,y,19,4*k,4*k,15,'#346739');
   for(const d of [-1,1])ball(x+d*14*k,y,13,19*k,8*k,6*k,'#569e32',d*.29,d*.42);
   const heads=['twinseed','twinbud'].includes(p.type)?[-1,1]:[0];
   for(const side of heads){
    const cx=x+sway+side*14*k,cz=z+side*5,m=side?k*.69:k;
    if(flower||bloom){
     for(let i=0;i<10;i++){
      const a=tau*i/10+t*.17;
      ball(cx+Math.cos(a)*20*m,y-5-Math.sin(a)*13*m,cz+Math.sin(a)*18*m,9*m,7*m,10*m,bloom?(p.branch==='b'?'#e7c5ff':'#fff2b6'):'#ffda43',0,a);
     }
    }else if(!wall){
     ball(cx-6*m,y-6*m,cz+19*m,12*m,6*m,5*m,'#306e42',.5,-.56);
     ball(cx+6*m,y-6*m,cz+18*m,10*m,6*m,6*m,'#7fca42',-.4,.52);
    }
    if(wall){
     box(cx,y,cz,25*m,18*m,22*m,hue,.05);
     box(cx,y,cz+16*m,26*m,19*m,3*m,'#fdc86d',.05);
     for(const d of [-1,1])ball(cx+d*17*m,y+19*m,cz+16*m,2*m,2*m,2*m,'#a6723a');
    }
    else ball(cx,y,cz,21*m,18*m,20*m,hue);
    for(const d of [-1,1]){
     const xx=cx+(d*7+3)*m;
     ball(xx,y+(wall?19:14)*m,cz+9*m,3*m,3.2*m,4.6*m,'#202c36');
     ball(xx-.7*m,y+(wall?21:15)*m,cz+12*m,1.45*m,1.55*m,1.5*m,'#ffffff',0,0,1);
     ball(cx+(d*12+3)*m,y+(wall?18:15)*m,cz+3*m,3.1*m,2*m,1.9*m,'#ff9372');
    }
    ball(cx+4*m,y+(wall?20:18)*m,cz+6*m,3*m,1.6*m,1.4*m,'#50313a');
   }
 }
 function bug(p,t) {
   const boss=p.type.startsWith('boss'),air=E.ENEMIES[p.type]?.flying||p.type==='bat';
   const k=boss?1.53:['brute','tank','push'].includes(p.type)?1.15:.92;
   const x=p.x+(p.hit>0?4:0)-(p.attack||0)*18,y=p.y+8,z=(air?48:23)*k+Math.sin(t*7+x*.01)*2;
   shadow(x,y,29*k);
   if(p.underground){cone(x,y,8,21,14,7,'#a87a58');return;}
   const shell=p.hit>0?'#ffe3bf':p.slow>0?'#7fcbea':p.burn>0?'#ff6946':bugColors[p.type]||'#892b50';
   const dark='#322c49';
   for(const side of [-1,1]){
    for(let i=0;i<3;i++)ball(x+(i-1)*17*k+4*Math.sin(t*11+side+i),y+side*13*k,z-14*k,6*k,8*k,7*k,dark);
    if(air)ball(x+8*k,y+side*23*k,z+9*k,12*k,23*k,4*k,'#bce8f5',side*.3,Math.sin(t*16)*.35);
   }
   ball(x+7*k,y,z,25*k,22*k,24*k,shell);
   for(let i=0;i<3;i++)ball(x+10*k+(i-1)*11*k,y+9*k,z+(i===1?21:18)*k,4*k,4*k,4*k,'#ffd684');
   ball(x-15*k,y+3*k,z,17*k,18*k,17*k,dark);
   for(const d of [-1,1]){
    const xx=x+(-19+6*d)*k;
    ball(xx,y+15*k,z+8*k,5*k,5*k,6*k,'#ffeaab');
    ball(xx-1.8*k,y+18*k,z+10*k,2.5*k,2.5*k,2.5*k,dark);
    drum(xx,y+2*k,z+19*k,1.35*k,1.35*k,8*k,dark,0,d*-.4);
    ball(xx+d*3*k,y+2*k,z+26*k,3*k,3*k,3*k,shell);
    if(['leap','dash','push'].includes(p.type))ball(x+21*k,y+12*d*k,z+14*k,19*k,6*k,4*k,'#ff9762',d*.65,.6);
    if(['brute','healer','summoner'].includes(p.type))ball(x+4*k,y+16*d*k,z+15*k,9*k,6*k,7*k,'#ffcdac');
    if(boss||p.type==='tank')cone(x+(4+d*13)*k,y,z+26*k,7*k,7*k,12*k,'#ffca45');
   }
 }
 let theme='';
 function paint(c,s,ui) {
   if(gl.isContextLost())return false;
   const t=ui.reduced?0:s.time, key=s.level.theme+(s.level.rows||[]).join(',');
   if(key!==theme){
     for(const b of Object.values(batches))b.used=0;
     landscape(s.level);theme=key;
     for(const b of Object.values(batches))b.base=b.used;
   }
   for(const b of Object.values(batches))b.used=b.base;
   for(let i=0;i<4;i++){
     const u=(t*.27+i*.25)%1,r=(1-u)*10+2;
     ball(789+35*u+Math.sin(u*8)*5,43,130+58*u,r,r,r,'#fff6d6');
   }
   // Butterfly pairs above the fence, clear of all tappable cells.
   for(const offset of [0,3]){
     const a=t*.82+offset,x=310+142*Math.sin(a),y=65+11*Math.cos(a*2),z=41+13*Math.sin(a*4);
     for(const dir of [-1,1])ball(x+dir*5,y,z,7,5,2,offset?'#ffb856':'#fff4c5',0,dir*(.65+.6*Math.sin(t*12)));
     ball(x,y,z,1.6,4,2,'#483631');
   }
   for(const r of s.level.rows||[0,1,2,3,4]){
    if(s.guards[r]){
     const y=E.center(r,0).y;
     box(56,y,16,21,14,10,'#c14c31');
     for(const d of [-1,1])drum(56+d*14,y+10,12,8,8,8,'#42333d');
     box(53,y,29,11,9,5,'#fff1a5');
    }
   }
   for(const o of s.obstacles||[]){
    const {x,y}=E.center(o.row,o.col);
    shadow(x,y,31);ball(x,y,19,29,24,23,'#838687');ball(x+18,y+10,12,14,12,10,'#afb2a4');
   }
   for(const p of s.plants)plant(p,t);
   for(const p of s.enemies)if(E.isLit(s,p.x,p.y))bug(p,t);
   for(const b of s.bullets){
    if(!E.isLit(s,b.x,b.y))continue;
    const z=24+(b.kind==='lob'?Math.sin(Math.PI*(b.flight||0))*95:0);
    ball(b.x,b.y,z,9,7,7,b.frost?'#97eeff':b.ember?'#ff672b':'#ffe559');
    ball(b.x-10,b.y,z,5,3,3,'#fff5a8');
   }
   flush(false);
   c.drawImage(target,0,0,1000,620);
   return true;
 }
 function flush(clear){
   if(clear)gl.clearColor(0,0,0,0);else gl.clearColor(.34,.65,.68,1);
   gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   for(const batch of Object.values(batches)){
    gl.bindVertexArray(batch.vao);gl.bindBuffer(gl.ARRAY_BUFFER,batch.storage);
    gl.bufferData(gl.ARRAY_BUFFER,batch.data.subarray(0,batch.used),gl.DYNAMIC_DRAW);
    gl.drawArraysInstanced(gl.TRIANGLES,0,batch.count,batch.used/12);
   }
 }
 // Render directly to a square, once per species. Retain the garden's cached
 // mesh data so opening a deck doesn't force a rebuild or change the camera.
 const portraits=new Map();
 function portrait(ctx,type,enemy=false,stage='adult',branch=''){
   if(gl.isContextLost())return false;
   const key=[type,enemy,stage,branch].join(':');
   if(!portraits.has(key)){
     const sprite=document.createElement('canvas');
     sprite.width=sprite.height=174;
     const saved=batches;
     for(const b of Object.values(saved)){
       b.last=b.used;b.previous=b.data;b.data=new Float32Array(1024);b.used=0;
     }
     const boss=enemy&&type.startsWith('boss');
     const half=boss?76:stage==='flower'?58:50;
     const subject={type,stage,branch,x:500,y:335};
     framing=true;
     try{if(enemy)bug(subject,0);else plant(subject,0);}finally{framing=false;}
     const k=174/(half*2);
     const mid=enemy?(boss?320:327):312;
     gl.viewport(Math.round(87-500*k),Math.round(87-(620-mid)*k),Math.round(1000*k),Math.round(620*k));
     flush(true);
     sprite.getContext('2d').drawImage(target,0,target.height-174,174,174,0,0,174,174);
     gl.viewport(0,0,target.width,target.height);
     for(const b of Object.values(saved)){b.data=b.previous;b.previous=null;b.used=b.last}
     portraits.set(key,sprite);
   }
   const {width,height}=ctx.canvas,side=Math.min(width,height);
   ctx.drawImage(portraits.get(key),(width-side)/2,(height-side)/2,side,side);
   return true;
 }
 return {paint,project,ground,portrait};
}
let shared;
function open(){try{return create();}catch(err){console.warn('Garden renderer unavailable',err);return null;}}
root.GardenWorld={create:open,get(){if(shared===undefined)shared=open();return shared;}};
})(globalThis);
