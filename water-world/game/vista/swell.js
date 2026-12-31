'use strict';
const Swell=(()=>{
const T=THREE;
const atmosphere=`
uniform sampler2D clouds;
uniform vec3 haze;
const vec3 sun=vec3(.331,.098,-.9385);
vec3 sky(vec3 d){
  vec2 p=vec2(fract(.545+atan(d.x,-d.z)*.15915494),.504+asin(clamp(d.y,-1.,1.))*.31831);
  vec3 sky=texture2D(clouds,p).rgb;
  float b=max(dot(d,sun),.0);
  sky=sky*vec3(1.04,1.01,1.03)+vec3(1.,.68,.34)*(.32*pow(b,96.)+.38*pow(b,1200.)+2.5*smoothstep(.99991,.99999,b));
  return mix(haze,sky,smoothstep(-.04,.105,d.y));
}
`;
const oceanFrag=`
varying vec3 P;
uniform sampler2D ripples,reflection;
uniform vec2 size,ship,axis;
uniform float t,thrust,hullScale;
uniform vec4 contacts[4];
`+atmosphere+`
void main(){
 vec2 uv=P.xz;
 vec2 a=texture2D(ripples,uv*.044+t*vec2(.014,.035)).rg;
 vec2 b=texture2D(ripples,uv*.012-t*vec2(.019,.012)).rg;
 vec2 c=texture2D(ripples,uv*.223+t*vec2(-.043,.024)).rg;
 vec2 n=(a-.5)*.52+(b-.5)*.71+(c-.5)*.26;
 float dist=length(cameraPosition-P);
 n*=1.-.38*smoothstep(30.,260.,dist);
 float spray=0.;
 if(hullScale<.4&&dist<12.){
  for(int i=0;i<4;i++){
   vec4 hit=contacts[i];
   float dt=t-hit.z;
   if(dt>=0.&&dt<1.08){
    vec2 reach=uv-hit.xy;
    float d=length(reach);
    float strength=hit.w*(1.-smoothstep(.08,1.08,dt));
    float radial=d-sqrt(dt+.0001)*.94;
    float front=1.-smoothstep(.01,.189,abs(radial+.099*n.y));
    n+=strength*front*.071*sin(42.*radial+3.*a.x)*reach/max(.021,d);
    spray+=strength*(front*.34+(1.-smoothstep(.04,.27+dt*.44,d)))*smoothstep(.24,.82,c.y+n.x);
   }
  }
 }
 vec3 N=normalize(vec3(n.x,1.,n.y));
 vec3 D=normalize(P-cameraPosition),R=reflect(D,N);
 float fr=pow(1.-clamp(-dot(D,N),.0,1.),4.);
 vec2 q=gl_FragCoord.xy/size;
 vec4 mirror=texture2D(reflection,clamp(vec2(q.x,1.-q.y)+n*.13,.001,.999));
 vec3 surface=mix(sky(R),mirror.rgb,mirror.a*.97);
 vec3 water=mix(vec3(.005,.052,.073),vec3(.026,.179,.18),a.y*b.r+.3*n.x);
 float s=max(dot(R,sun),0.);
 vec3 col=mix(water,surface,fr*.78+.16)+vec3(1.,.65,.24)*(pow(s,450.)*1.5+.16*pow(s,50.));
 vec2 aft=(ship-uv)/hullScale;
 float z=dot(aft,axis),x=abs(dot(aft,vec2(axis.y,-axis.x)));
 // Keep wave crests out of the shallow open skiff.
 if(hullScale>.2 && hullScale<.4 && abs(z*hullScale)<2.19){
  float u=.5-z*hullScale/4.6;
  float beam=.24+.582*pow(max(0.,sin(3.14159*u)),.75)-.169*u;
  if(x*hullScale<beam*.93)discard;
 }
 if(hullScale<.2){
  float q=length(vec2(x*.128,(z-1.)*.089));
  float bubble=sin(41.*q+8.6*n.y+4.*n.x-t*5.)*.5+.5;
  float edge=1.-smoothstep(.07,.61,abs(q-.52-.19*n.x));
  col=mix(col,vec3(.42,.68,.73),edge*(.11+.38*thrust)*bubble*smoothstep(.29,.88,c.g+n.y*1.5));
 }else{
 float fan=smoothstep(-7.,7.,z)*(1.-smoothstep(9.,52.,z));
 float rim=x-3.13-(z+4.)*.28;
 float foam=(1.-smoothstep(.01,1.6,abs(rim+n.x*4.)))*fan;
 foam+=smoothstep(7.,10.,z)*(1.-smoothstep(8.,38.,z))*(1.-smoothstep(1.,7.,x))*.97;
 float cut=length(vec2(max(0.,x-2.67),max(0.,abs(z-.35)-6.45)));
 col*=1.-.64*(1.-smoothstep(0.,2.76,cut));
 float wash=(1.-smoothstep(.25,1.05,abs(cut-.67+n.x*1.55)))*smoothstep(.12,.97,c.g+n.y*1.66);
 col=mix(col,vec3(.65,.83,.855),wash*(.4+.44*thrust));
 col=mix(col,vec3(.83,.94,.96),clamp(foam*min(1.,hullScale)*thrust*(.48+2.*n.y+.6*c.r),0.,1.));
 }
 col=mix(col,vec3(.75,.865,.89),min(.76,spray));
 col=mix(col,haze,smoothstep(150.,710.,dist));
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
}`;
function make(scene,renderer,wash){
 const clouds=new T.TextureLoader().load(mediaURL('vista/sky.webp'));clouds.colorSpace=T.SRGBColorSpace;clouds.wrapS=T.RepeatWrapping;
 const pix=new Uint8Array(256*256*4);
 for(let i=0;i<256*256;i++){
  let x=(i%256)*Math.PI/128,z=(i>>8)*Math.PI/128;
  let u=0,v=0;
  for(let j=1;j<24;j++){
   const a=(Math.sin(j*273)*j*.68)|0,b=(Math.cos(j*191)*j)|0;
   const p=Math.sin(x*a+z*b+j*4);
   u+=a*p/j;v+=b*p/j;
  }
  pix[4*i]=Math.max(0,Math.min(255,128+u*23));pix[4*i+1]=Math.max(0,Math.min(255,128+v*21));pix[4*i+3]=255;
 }
 const ripple=new T.DataTexture(pix,256,256,T.RGBAFormat);
 ripple.wrapS=ripple.wrapT=T.RepeatWrapping;ripple.magFilter=T.LinearFilter;ripple.minFilter=T.LinearMipmapLinearFilter;
 ripple.generateMipmaps=true;ripple.needsUpdate=true;
 const mirror=new T.WebGLRenderTarget(384,192),refcam=new T.PerspectiveCamera();
 const U={contacts:{value:wash.hits},t:{value:0},clouds:{value:clouds},ripples:{value:ripple},reflection:{value:mirror.texture},haze:{value:scene.fog.color},ship:{value:new T.Vector2()},axis:{value:new T.Vector2()},hullScale:{value:1},thrust:{value:0},size:{value:new T.Vector2()}};
 const skyBox=new T.Mesh(new T.BoxGeometry(1800,1800,1800),new T.ShaderMaterial({uniforms:U,side:T.BackSide,depthWrite:false,
 vertexShader:`varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:'varying vec3 ray;'+atmosphere+`void main(){
 gl_FragColor=vec4(sky(normalize(ray)),1.);
 #include <colorspace_fragment>
 }`}));
 skyBox.frustumCulled=false;skyBox.renderOrder=999;
 const sea=new T.Mesh(new T.PlaneGeometry(1750,1750,135,135).rotateX(-Math.PI/2),new T.ShaderMaterial({uniforms:U,fragmentShader:oceanFrag,
 vertexShader:`uniform float t;varying vec3 P;void main(){
 // Concentrate triangles near the camera to resolve the waves under the hull.
 vec3 pos=position;
 pos.xz*=.043+.957*pow(abs(position.xz)/875.,vec2(1.8));
 P=(modelMatrix*vec4(pos,1.)).xyz;
 P.y+=.19*sin(P.z*.37+t*1.15+P.x*.17)+.16*sin(P.x*.48-t*.83);
 gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }`}));
 sea.frustumCulled=false;scene.add(skyBox,sea);
 let frames=0;
 return function(cam,t,p,dir,thrust,land,low,hullScale=1){
  skyBox.position.copy(cam.position);
  sea.position.set(cam.position.x,0,cam.position.z);
  U.t.value=t;renderer.getDrawingBufferSize(U.size.value);
  U.ship.value.set(p.x,p.z);U.axis.value.set(Math.cos(dir),Math.sin(dir));U.thrust.value=thrust;U.hullScale.value=hullScale;
  if(land||++frames>1&&frames%(low?4:2)!==0)return;
  refcam.copy(cam,false);refcam.position.y=-cam.position.y;refcam.rotation.x=-cam.rotation.x;refcam.rotation.z=-cam.rotation.z;
  refcam.near=1;refcam.far=380;refcam.updateProjectionMatrix();refcam.layers.set(0);
  sea.visible=skyBox.visible=false;
  renderer.setRenderTarget(mirror);renderer.render(scene,refcam);renderer.setRenderTarget(null);
  sea.visible=skyBox.visible=true;
 };
}
return {make};
})();
