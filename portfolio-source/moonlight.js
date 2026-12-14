/* The lake and this transparent foreground share the same 1800 × 1080 world.
   No video, texture requests or WebGL context needed on the first screen. */
(() => {
  'use strict';
  const sky=document.querySelector('.night-sky');
  const canvas=sky?.querySelector('canvas'), c=canvas?.getContext('2d');
  if(!c)return;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const {sin,cos,PI}=Math, tau=2*PI;
  let seed=36772;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const points=n=>Array.from({length:n},()=>[random(),random(),random(),random()*tau]);
  const stars=points(138), ripples=points(270), motes=points(46);
  let visible=true,frame=0,last=0,t=0,focus=0,wind=0;
  const rings=[];
  function glow(x,y,r,colour){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,colour);g.addColorStop(1,colour.slice(0,7)+'00');
    c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
  }
  function path(d,fill,stroke,width=1){
    const p=new Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p)}
  }
  // Each band samples a precomputed shaft of light. Long waves move through
  // the folds and shorter waves make the individual rays flicker.
  function veil(a,b){
    const texture=document.createElement('canvas');texture.width=4;texture.height=256;
    const ctx=texture.getContext('2d'),g=ctx.createLinearGradient(0,0,0,256);
    for(const [p,v] of [[0,a+'00'],[.38,a+'32'],[.68,a+'64'],[.86,b+'a6'],[.91,b+'cd'],[.96,b+'50'],[1,b+'00']])g.addColorStop(p,v);
    ctx.fillStyle=g;ctx.fillRect(0,0,4,256);
    return texture;
  }
  const blue=veil('#7260ff','#39ccfc'),green=veil('#4677fa','#47efda'),violet=veil('#824bff','#cd94ff');
  const band=document.createElement('canvas');
  band.width=450;band.height=132;
  const light=band.getContext('2d');
  function aurora(){
    c.save();c.globalCompositeOperation='lighter';
    light.clearRect(0,0,450,132);
    light.globalCompositeOperation='lighter';
    for(let j=0;j<3;j++){
      const layer=[violet,blue,green][j],phase=t*.38+j*1.32;
      for(let x=0;x<1800;x+=4){
        const u=x+wind*46+j*52,fold=sin(u*.008-phase)+.33*sin(u*.018+phase*.81);
        const y=214+66*sin(u*.005+phase)+41*fold+31*j+36*cos((x-950)/315)+10*sin(u*.032+phase);
        const brightness=.59+.33*sin(u*.011+phase*1.3)+.08*sin(u*.071-t);
        const height=196+70*fold+60*brightness+20*sin(u*.173+t);
        const falloff=Math.min(1,x/270,(1800-x)/225);
        const moon=Math.min(1,Math.hypot(x-1292,y-367)/255);
        light.globalAlpha=brightness*falloff*moon*moon*(j===2?.67:.49)*(.86+.14*cos(u*.31+phase));
        light.drawImage(layer,x/4,(y-height)/4,1,height/4);
      }
    }
    c.drawImage(band,0,0,1800,528);
    for(const [u,v,size,phase] of stars){
      const x=u*1800,y=v*(x>1560?190:335);
      const light=.5+.5*cos(t*(1.4+size)+phase);
      c.globalAlpha=light*light;
      const r=.65+size*1.3;
      c.fillStyle='#fff9eb';c.fillRect(x-r*.5,y-r*.5,r,r);
      if(size>.78){
        glow(x,y,12,'#bcdcffb0');c.fillStyle='#fcfaff';
        c.fillRect(x-5,y-.44,10,.88);c.fillRect(x-.44,y-6,.88,12);
      }
    }
    // Stagger the bright head and the fading tail so one crosses on arrival.
    for(const [x0,y0,delay,speed] of [[1520,60,.25,1],[1080,5,3.7,.82],[1670,84,6.1,.66],[798,0,8.7,.71]]){
      const k=((t+delay)%10.2)/1.53;
      if(k>1)continue;
      const x=x0-590*k*speed,y=y0+287*k*speed;
      c.globalAlpha=sin(PI*k);
      const beam=c.createLinearGradient(x,y,x+232,y-112);
      beam.addColorStop(0,'#fffde8');beam.addColorStop(.19,'#aff2ffb8');beam.addColorStop(1,'#bdbbff00');
      c.fillStyle=beam;c.beginPath();c.moveTo(x,y-2);c.lineTo(x+232,y-112);c.lineTo(x,y+1);c.fill();
      glow(x,y,16,'#e6faff');c.fillStyle='white';c.fillRect(x-2,y-2,4,4);
    }
    c.restore();
  }
  function flock(){
    // A V formation banks across the moon. The birds turn while off the ridge.
    const p=t*.135-.64,side=cos(p)<0?-1:1;
    for(let i=0;i<8;i++){
      const row=Math.ceil(i/2),size=.48+.28*(1+sin(i*524));
      const x=1235+313*sin(p)-row*33*cos(p), y=378-62*sin(p*2)-i*6+sin(t*.86+i)*6+(i%2?row*17:0);
      const flap=sin(t*(5+i*.12)+i*2),tip=-4+flap*10;
      c.save();c.translate(x,y);c.scale(size*side,size);c.rotate(-.11);
      c.globalAlpha=.85* Math.min(1,Math.abs(cos(p))*4);
      path('M-15 '+tip+' Q-5 -7 0 0 Q7 -9 16 '+(tip-2)+' Q8 -5 1 4 Q-7 -4 -15 '+tip,'#142646');
      c.restore();
    }
  }
  function crossing(){
    const x=1260+59*sin(t*.29)+wind*8, y=813+4*sin(t*1.88)+1.4*sin(t*3.3);
    c.save();
    for(const [u,v,size,phase] of ripples){
      const d=v*v, sy=725+d*284, sx=1293+(u-.5)*(232+d*425)+14*sin(phase+t*1.6);
      if(sx<1162&&sy<910||sx>1450&&sy>940)continue;
      const crest=.5+.5*sin(phase+t*(1.8+v));
      c.globalAlpha=crest*crest*(1-.7*d)*.97;
      c.fillStyle=size>.24?'#fff3c5':'#96e7ff';
      c.fillRect(sx,sy+3*sin(t+phase),2+size*(12+d*52)*crest,.85+size*1.9);
    }
    for(let i=0;i<27;i++){
      c.globalAlpha=.68-i*.022;c.fillStyle=i%3?'#132548':'#ffe49a';
      const width=82-2.6*i;
      c.fillRect(x-width/2+9*sin(i*1.4+t*3.6),y+i*3.5+5,width,2.3);
    }
    c.globalAlpha=1;c.translate(x,y);c.rotate(.042*sin(t*1.6));c.scale(1.28,1.28);
    const sail=c.createLinearGradient(0,-110,0,-10);
    sail.addColorStop(0,'#fff9d0');sail.addColorStop(.55,'#e78d60');sail.addColorStop(1,'#563957');
    path('M-51 -10 Q-6 -1 56 -13 L39 -1 Q7 6 -36 1Z','#0c1b38');
    path('M-7 -4L-7 -115M-40 -11L-5 -106L42 -13',null,'#102747',1.4);
    path('M-5 -108Q'+(13+4*sin(t*1.4))+' -69 40 -23L-5 -15Z',sail,'#432c48');
    path('M-10 -91L-36 -20L-10 -17Z','#412f54');
    path('M-7 -114q-10 -5 -25 '+(4*sin(t*5))+'l10 3 15 3','#eb714d');
    glow(-23,-11,24+4*sin(t*5),'#ffb742');c.fillStyle='#fffeb7';c.beginPath();c.arc(-23,-11,3,0,tau);c.fill();c.restore();
  }
  function sparks(){
    c.save();c.globalCompositeOperation='lighter';
    for(const [u,v,size,phase] of motes){
      const x=u*1830+sin(phase+t*.74)*36+wind*size*60,y=1000-((v*618+t*(9+size*23))%618);
      c.globalAlpha=(.55+.44*sin(phase+t*1.75))*Math.min(1,(y-382)/90,(1000-y)/110);
      glow(x,y,7+10*size,'#ffb86099');
      c.fillStyle='#ffedaf';c.beginPath();c.arc(x,y,.7+size*2,0,tau);c.fill();
    }
    for(let i=rings.length-1;i>=0;i--){
      const [x,y,time]=rings[i],age=(t-time)/1.3;
      if(age>=1){rings.splice(i,1);continue}
      c.globalAlpha=(1-age)**2;c.lineWidth=2;c.strokeStyle='#bbf1ff';
      c.beginPath();c.ellipse(x,y,age*204+1,age*(y>720?51:204)+1,0,0,tau);c.stroke();
    }
    c.restore();
  }
  function paint(){
    c.setTransform(canvas.width/1800,0,0,canvas.height/1080,0,0);
    c.clearRect(0,0,1800,1080);
    aurora();flock();crossing();sparks();
  }
  function tick(now){
    if(!last||now-last>=31){
      t+=last?Math.min(.12,(now-last)/1000):0;last=now;
      wind+=(focus-wind)*.065;
      paint();
    }
    frame=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(frame);last=0;
    if(!visible||document.hidden)return;
    const scale=Math.min(devicePixelRatio||1,1.75,1820/canvas.offsetWidth);
    canvas.width=Math.max(1,Math.round(canvas.offsetWidth*scale));
    canvas.height=Math.max(1,Math.round(canvas.offsetHeight*scale));
    if(motion.matches){rings.length=0;t=wind=0;paint()}
    else frame=requestAnimationFrame(tick);
  }
  if(window.IntersectionObserver)new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;sync();
  }).observe(sky);
  if(window.ResizeObserver)new ResizeObserver(sync).observe(sky);
  else addEventListener('resize',sync);
  document.addEventListener('visibilitychange',sync);
  motion.addEventListener('change',sync);
  document.addEventListener('pointermove',e=>{
    if(visible&&!motion.matches)focus=2*e.clientX/innerWidth-1;
  },{passive:true});
  document.addEventListener('pointerdown',e=>{
    if(!visible||motion.matches||e.target.closest('a,button,input,dialog'))return;
    const rect=canvas.getBoundingClientRect();
    if(e.clientY<rect.top||e.clientY>rect.bottom)return;
    if(rings.length>=4)rings.shift();
    rings.push([(e.clientX-rect.left)*1800/rect.width,(e.clientY-rect.top)*1080/rect.height,t]);
  },{passive:true});
  sync();
})();
