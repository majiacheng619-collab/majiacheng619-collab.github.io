'use strict';
// A fixed pool of droplets at the point where each gloved hand, blade or bow meets the water.
const Wash=(()=>{
 const T=THREE,pi=Math.PI;
 const height=(x,z,t)=>.19*Math.sin(z*.37+t*1.15+x*.17)+.16*Math.sin(x*.48-t*.83);
 function make(scene){
  const count=172,at=new Float32Array(count*3),params=new Float32Array(count*2);
  const particles=Array.from({length:count},()=>({ttl:0,x:0,y:0,z:0,dx:0,dy:0,dz:0}));
  const hits=Array.from({length:4},()=>new T.Vector4(0,0,-50,0)),tips=[];
  const geometry=new T.BufferGeometry(),noise=Raid.random(90974);
  const attributes=[new T.BufferAttribute(at,3),new T.BufferAttribute(params,2)];
  attributes.forEach((a,i)=>geometry.setAttribute(i?'drop':'position',a.setUsage(T.DynamicDrawUsage)));
  const material=new T.ShaderMaterial({transparent:true,depthWrite:false,
   uniforms:{size:{value:300}},
   vertexShader:`
    uniform float size;
    attribute vec2 drop;
    varying float opacity;
    void main(){
     vec4 eye=modelViewMatrix*vec4(position,1.);
     gl_Position=projectionMatrix*eye;
     gl_PointSize=clamp(drop.y*size/max(.5,-eye.z),1.,12.);
     opacity=drop.x;
    }`,
   fragmentShader:`
    varying float opacity;
    void main(){
     vec2 p=(gl_PointCoord-.5)*vec2(2.45,1.95);
     float radial=length(p);
     if(radial>1.)discard;
     float rim=1.-smoothstep(.18,.51,length(p+vec2(.24,.31)));
     gl_FragColor=vec4(mix(vec3(.56,.74,.81),vec3(1.),rim),opacity*(1.-smoothstep(.56,1.,radial)));
     #include <colorspace_fragment>
    }`});
  const drops=new T.Points(geometry,material);drops.frustumCulled=false;drops.visible=false;
  drops.layers.set(2);drops.renderOrder=6;scene.add(drops);
  let cursor=0,circle=0,lastBody,lastTime=0,foam=0;
  function reset(){
   for(const v of particles)v.ttl=0;
   for(const v of hits)v.z=-50;
   tips.length=0;lastBody=null;drops.visible=false;foam=0;
  }
  function splash(p,velocity,intensity,t,boat){
   const surface=height(p.x,p.z,t);
   if(!boat)hits[circle++%hits.length].set(p.x,p.z,t,intensity);
   const n=boat?7:Math.round(11+intensity*16);
   for(let i=0;i<n;i++){
    const q=particles[cursor++%count],a=noise()*pi*2,j=noise()*.082;
    const force=intensity*(boat?2.5:.91)*noise();
    q.x=p.x+j*Math.cos(a);q.z=p.z+j*Math.sin(a);q.y=surface+.014+noise()*.028;
    q.dx=velocity.x+force*Math.cos(a);q.dz=velocity.z+force*Math.sin(a);
    q.dy=(.23+noise()*(boat?3.76:1.85))*(.37+intensity*.76);
    q.ttl=boat?.86:.58;q.size=(boat?.055:.012)*(.64+1.42*noise());q.alpha=.39+.55*noise();
   }
  }
  const probe=new T.Vector3(),direction=new T.Vector3();
  function step(body,r,t,camera,pixels){
   if(lastBody!==body||t-lastTime>.42){reset();lastTime=t;lastBody=body;}
   const dt=Math.min(.09,Math.max(0,t-lastTime));lastTime=t;
   camera.layers.enable(2);body.updateWorldMatrix(true,true);
   if(r.swim||r.row){
    for(let side of [-1,1]){
     const i=side<0?0:1;
     const hand=body.getObjectByName((r.row?'oar':'fore')+side);
     if(!hand)continue;
     if(r.row)probe.set(1.70*side,0,0);
     else probe.set(0,0,.373);
     probe.applyMatrix4(hand.matrixWorld);
     const w=probe.y-height(probe.x,probe.z,t);
     const last=tips[i]??={point:probe.clone(),w,time:-1};
     if(dt>0&&(w<0)!==(last.w<0)&&t-last.time>.105){
      const intensity=Math.min(1,(r.row?r.row.force:r.pace)*.86+Math.abs(w-last.w)/dt*.155);
      if(intensity>.21){
       direction.subVectors(probe,last.point).multiplyScalar(.31/dt).clampLength(0,1.61);
       splash(probe,direction,intensity*(w<0?1:.71),t,false);last.time=t;
      }
     }
     last.point.copy(probe);last.w=w;
    }
   }else if(body.visible){
    const speed=Math.min(1,Math.hypot(r.vx,r.vy)/128);
    if(speed>.175&&(foam-=dt)<=0){
     foam=.035;
     const scale=[1,1.1,1.33,1.67][Refit.level(r)];
     for(let side of [-1,1]){
      probe.set(1.47*side*scale,0,-(3.37+noise()*.64)*scale).applyMatrix4(body.matrixWorld);
      direction.set(2.1*side*speed,0,-.72).applyQuaternion(body.quaternion);
      splash(probe,direction,speed,t,true);
     }
    }
   }
   let active=0;
   for(const q of particles){
    if(q.ttl<=0)continue;
    q.x+=q.dx*dt;q.z+=q.dz*dt;q.y+=dt*(q.dy-4.905*dt);q.dy-=9.81*dt;q.ttl-=dt;
    if(q.y<height(q.x,q.z,t)-.025){q.ttl=0;continue;}
    at[3*active]=q.x;at[3*active+1]=q.y;at[3*active+2]=q.z;
    params[2*active]=q.alpha*Math.min(1,q.ttl*5);params[2*active+1]=q.size;active++;
   }
   drops.visible=active>0;
   if(active){
    geometry.setDrawRange(0,active);material.uniforms.size.value=pixels;
    for(const a of attributes)a.needsUpdate=true;
   }
  }
  return {hits,step,reset};
 }
 return {make,height};
})();
