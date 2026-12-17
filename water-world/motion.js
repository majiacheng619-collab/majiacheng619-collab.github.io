/* All effects are cosmetic. Canvas coordinates stay independent of the simulation clock. */
'use strict';
const WaterFX = (() => {
  const tau = Math.PI*2;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  function oval(c,x,y,rx,ry,fill) {
    c.fillStyle=fill;c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);c.fill();
  }
  function line(c,points,color,width=1.6){
    c.beginPath();
    points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    c.strokeStyle=color;c.lineWidth=width;c.stroke();
  }
  function poly(c,points,fill,border,width=1.6){
    c.beginPath();
    points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    c.closePath();c.fillStyle=fill;c.fill();
    if(border){c.strokeStyle=border;c.lineWidth=width;c.stroke();}
  }
  function ring(c,x,y,r,color,width=2,yscale=1){
    if(r<=0)return;
    c.beginPath();c.ellipse(x,y,r,r*yscale,0,0,tau);c.strokeStyle=color;c.lineWidth=width;c.stroke();
  }
  function star(c,x,y,r,fill='#ffe273',glow=true) {
    if(glow){oval(c,x,y,r*1.36,r*1.36,'#fff89847');ring(c,x,y,r*1.4,'#fffdac95',1);}
    const points=Array.from({length:10},(_,i)=>{
      const a=i*tau/10-Math.PI/2,k=r*(i%2?0.55:1);
      return [x+Math.cos(a)*k,y+Math.sin(a)*k];
    });
    poly(c,points,fill,'#b36016',1.6);
    line(c,[[x-r*.56,y-r*.22],[x-r*.19,y-r*.3],[x,y-r*.69]],'#fffef0',2.5);
  }
  function sailboat(c,x,y,d,t) {
    c.save();c.translate(x,y);c.scale(d,1);
    oval(c,0,6,21,5,'#03466d60');
    for(let i=0;i<17;i++){
      const v=(t*.9+i/17)%1;
      c.globalAlpha=(1-v)*.72;
      oval(c,-8-v*44,7+Math.sin(i*14)*v*9,5-v*3,1.3,'#e6ffff');
    }
    c.globalAlpha=1;c.rotate(Math.sin(t*3)*.046);
    poly(c,[[-17,-4],[20,-4],[10,5],[-11,5]],'#ad4b24','#61382b',1.5);
    line(c,[[-16,-3],[18,-3]],'#ffda7e',3);
    line(c,[[-1,-5],[-1,-35]],'#633936',2);
    poly(c,[[1,-31],[16,-7],[1,-7]],'#fff0a4','#86401a',1);
    poly(c,[[-3,-29],[-4,-7],[-16,-7]],'#ff7552','#984021',1);
    line(c,[[-7,-19],[-3,-19]],'#fff8cc',4);
    poly(c,[[-2,-35],[-14,-34+Math.sin(t*6)*2],[-2,-29]],'#ef5243');
    c.restore();
  }
  function harbor(world,panel) {
    const canvas=document.createElement('canvas');
    const density=window.devicePixelRatio || 1;
    canvas.width=Math.min(1440,Math.max(900,Math.round(world.clientWidth*density)));
    canvas.height=Math.round(canvas.width*2/3);
    canvas.className='tide-art';
    canvas.setAttribute('aria-hidden','true');
    world.querySelector('#water').append(canvas);
    const c=canvas.getContext('2d');
    c.scale(canvas.width/900,canvas.height/600);
    const ripples=[];
    world.addEventListener('pointerdown',e=>{
      if(reduce.matches || e.target.closest('button'))return;
      const r=canvas.getBoundingClientRect();
      ripples.push({x:(e.clientX-r.left)*900/r.width,y:(e.clientY-r.top)*600/r.height,t:performance.now()});
      if(ripples.length>5)ripples.shift();
    });
    let last=0,frame=0;
    function draw(now){
      frame=0;
      if(document.hidden||panel.open||reduce.matches)return;
      frame=requestAnimationFrame(draw);
      if(now-last<33)return;
      last=now;
      const t=now/1000;
      c.clearRect(0,0,900,600);
      for(let i=0;i<52;i++){
        const x=(i*233.33+t*(6+i%3))%960-30,y=42+(i*111.37)%550;
        if(x>143&&x<760&&y>100&&y<488)continue;
        const f=.5+.5*Math.sin(t*1.7+i);
        c.globalAlpha=f*.58;
        line(c,[[x-10*f,y],[x,y+1.4],[x+11*f,y-.4]],'#cdffff',1.4);
      }
      c.globalAlpha=1;
      const a=t*.173-.74;
      const x=450+271*Math.sin(a);
      sailboat(c,x,503+16*Math.cos(a*2)+Math.sin(t*3)*2,Math.sign(Math.cos(a)),t);
      for(let i=0;i<5;i++){
        const x=910-((t*45+i*24+316)%1070),y=81+19*Math.cos(t*.61+i*.48)+i*7;
        const span=10-i%3,h=Math.sin(t*5+i)*5;
        c.beginPath();c.moveTo(x-span,y+h);
        c.quadraticCurveTo(x-3,y-4,x,y+1);
        c.quadraticCurveTo(x+4,y-4,x+span,y+h);
        c.lineCap='round';c.lineWidth=4;c.strokeStyle='#195c772e';c.stroke();
        c.lineWidth=2.5;c.strokeStyle='#fffde8';c.stroke();
      }
      for(let i=ripples.length-1;i>=0;i--){
        const p=ripples[i],k=(now-p.t)/770;
        if(k>1){ripples.splice(i,1);continue;}
        c.globalAlpha=1-k;
        ring(c,p.x,p.y,2+k*51,'#fff',2,.54);
        ring(c,p.x,p.y,k*35,'#a1faff',1,.54);
      }
      c.globalAlpha=1;
    }
    const sync=()=>{
      const active=!document.body.classList.contains("on-sea")&&!reduce.matches&&!document.hidden&&!panel.open;
      canvas.hidden=reduce.matches;
      if(!active){cancelAnimationFrame(frame);frame=0;}
      else if(!frame)frame=requestAnimationFrame(draw);
    };
    new MutationObserver(sync).observe(panel,{attributes:true,attributeFilter:['open']});
    document.addEventListener('visibilitychange',sync);
    document.addEventListener('seaswitch',sync);
    reduce.addEventListener?.('change',sync);
    sync();
  }

  function battle(arena,move,intent,targets,damage,heal,speed) {
    if(!arena||reduce.matches)return;
    const box=arena.getBoundingClientRect(),w=box.width,h=box.height;
    const center=el=>{const r=el.getBoundingClientRect();return [r.left+r.width/2-box.left,r.top+r.height/2-box.top];};
    const enemy=center(arena.querySelector('.foe .sprite'));
    const crew=Array.from(arena.querySelectorAll('.mate .sprite'),center);
    const canvas=document.createElement('canvas');
    canvas.width=w*2;canvas.height=h*2;canvas.className='tide-art';
    canvas.setAttribute('aria-hidden','true');arena.append(canvas);
    const c=canvas.getContext('2d');c.scale(2,2);c.lineCap='round';
    const color=move==='burst'?'#ffbd3e':move==='guard'?'#77ffb3':'#50eeff';
    const scale=Math.min(w/340,h/320);
    const start=performance.now();
    const span=820/speed;
    function bolt(from,to,u,bend,fill,size){
      if(u<=0||u>1.2)return;
      const path=[];
      for(let j=7;j>=0;j--){
        const q=Math.min(1,Math.max(0,u-j*.025));
        path.push([from[0]+(to[0]-from[0])*q+bend*Math.sin(Math.PI*q),
          from[1]+(to[1]-from[1])*q-42*scale*q*(1-q)]);
      }
      line(c,path,fill+'86',size*1.8);line(c,path,'#fffde7',size*.72);
      const [x,y]=path.at(-1);oval(c,x,y,size,size,fill);oval(c,x-1,y-1,size*.53,size*.53,'white');
    }
    function splash([x,y],u,fill) {
      if(u<0||u>1)return;
      c.globalAlpha=1-u;
      ring(c,x,y,(12+45*u)*scale,fill,3);
      for(let k=0;k<16;k++){
        const a=k*tau/16,r=(12+u*(38+(k%3)*13))*scale;
        oval(c,x+Math.cos(a)*r,y+Math.sin(a)*r+u*u*28*scale,3,3,k%3?fill:'#fff');
      }
      c.globalAlpha=1;
    }
    function draw(now){
      const u=(now-start)/span;
      if(u>=1||!canvas.isConnected||document.hidden||reduce.matches){canvas.remove();return;}
      c.clearRect(0,0,w,h);
      crew.forEach((p,i)=>{
        if(!targets.alive.includes(i))return;
        const k=(u-i*.042)*3.15;
        bolt(p,enemy,k,(i-1)*34*scale,color,(move==='burst'?8:5)*scale);
        if(move==='burst')bolt(p,enemy,k-.25,(1-i)*40*scale,'#fff8a8',4*scale);
        if(move==='guard'){
          c.globalAlpha=Math.sin(u*Math.PI)*.82;
          oval(c,...p,38*scale,40*scale,'#55eaff66');ring(c,...p,39*scale,'#affff6',3);c.globalAlpha=1;
        }
      });
      splash(enemy,(u-.3)*2,color);
      for(const i of targets.hurt){
        const p=crew[i];
        bolt(enemy,p,(u-.46)*3,18*scale,intent.heavy?'#ff7045':'#f59a70',(intent.heavy?8:5)*scale);
        splash(p,(u-.75)*4,move==='guard'?'#7effc7':'#ffd49d');
      }
      if(damage&&u>.22){
        c.save();c.font='900 '+Math.round(24*scale)+'px sans-serif';c.textAlign='center';
        c.lineWidth=4;c.strokeStyle='#75240c';c.fillStyle='#ffec79';
        const label=['−'+damage,enemy[0],enemy[1]-35*u*scale];
        c.strokeText(...label);c.fillText(...label);c.restore();
      }
      if(heal&&u>.62){
        c.font='900 '+Math.round(18*scale)+'px sans-serif';
        c.fillStyle='#baff9a';c.strokeStyle='#086243';c.lineWidth=3;
        const label=['+'+heal,w*.47,h*.65-u*22];
        c.strokeText(...label);c.fillText(...label);
      }
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  }

  function surface(canvas,b) {
    const density=window.devicePixelRatio || 1;
    const scale=Bay.clamp(Math.ceil(canvas.clientWidth*density/90)/4,1,2);
    canvas.width=Math.round(360*scale);canvas.height=Math.round(440*scale);
    const c=canvas.getContext('2d',{alpha:false});
    c.scale(canvas.width/360,canvas.height/440);
    c.lineJoin='round';c.lineCap='round';
    const background=c.createLinearGradient(0,0,0,440);
    const palette=b.mode?['#253889','#1565a0','#0099b5']:['#049fae','#038bc7','#0752a0'];
    palette.forEach((v,i)=>background.addColorStop(i/2,v));
    const sheet=selector=>{
      const raw=getComputedStyle(canvas.parentNode.querySelector(selector)).backgroundImage;
      const img=new Image();
      if(raw.startsWith('url('))img.src=raw.slice(4,-1).replace(/^["']|["']$/g,'');
      return img;
    };
    const foes=sheet('.sea'), captain=sheet('.helmsman .sprite');
    const particles=[],labels=[];
    function portrait(img,id,x,y,size) {
      if(!img.complete || !img.naturalWidth){
        oval(c,x,y,size*.38,size*.37,'#ffe1a1');
        for(const dx of [-1,1])oval(c,x+dx*size*.12,y,2,3,'#294168');
        return;
      }
      const w=img.naturalWidth/3,h=img.naturalHeight/2;
      c.drawImage(img,(id%3)*w+1,Math.floor(id/3)*h+1,w-2,h-2,x-size/2,y-size/2,size,size);
    }
    function ocean(t) {
      c.fillStyle=background;c.fillRect(0,0,360,440);
      for(let i=0;i<6;i++){
        const x=i*97-40+Math.sin(t*.65+i)*14;
        poly(c,[[x,0],[x+24,0],[x-69,440],[x-144,440]],'#aef9ff10');
      }
      for(let i=0;i<66;i++){
        const x=(i*137.1)%391-18+Math.sin(i+t*1.6)*5;
        const y=(i*97.63+t*(21+i%9)*2)%461-10;
        c.globalAlpha=.16+.13*Math.sin(t*2+i);
        if(i%5)line(c,[[x-8,y],[x-2,y+1.5],[x+9,y-1]],'#dbffff',1.7);
        else ring(c,x,y,3+i%4,'#b4f9ff',1.5);
      }
      c.globalAlpha=1;
      for(let i=0;i<3;i++){
        const x=(t*31+319*i)%500-70,y=66+130*i+Math.cos(t*2+i)*4;
        oval(c,x,y,16,6,'#00285731');
        poly(c,[[x-12,y],[x-22,y-7],[x-22,y+5]],'#00285731');
      }
      for(const side of [0,1]){
        c.save();c.translate(side?360:0,0);c.scale(side?-1:1,1);
        for(let i=-1;i<6;i++){
          const y=i*101+(t*49)%101;
          oval(c,-12,y,24,42,'#fff9df2b');
          oval(c,-14,y,22,39,'#0c739e');
          oval(c,-7,y,15,22,'#33b9bc');
          line(c,[[4,y-20],[10,y-5],[7,y+14]],'#acfff780',2);
        }
        c.restore();
      }
      for(let j=0;j<2;j++){
        const y=425+j*6;
        const p=Array.from({length:33},(_,i)=>[i*12,y+Math.sin(t*4+i*.75+j)*2.5]);
        line(c,p,'#8fffff59',3);
      }
    }
    function skiff(t) {
      const {x,y,vx}=b;
      for(let j=0;j<2;j++){
        const dir=j===0?-1:1;
        const wake=Array.from({length:14},(_,i)=>[x+dir*(12+i*1.45)-vx*.005*i+
          Math.sin(i+t*14)*1.7,y+12+i*5]);
        line(c,wake,'#7dfaefa9',5);
        line(c,wake,'#f4ffffbb',1.6);
      }
      c.save();c.translate(x,y+Math.sin(t*5)*1.6);
      c.rotate(vx*.00073);
      oval(c,1,10,26,25,'#04295466');
      poly(c,[[0,-32],[23,-7],[20,21],[10,31],[-10,31],[-20,21],[-23,-7]],'#f6a33b','#5e3017',2);
      poly(c,[[0,-27],[18,-6],[13,20],[-13,20],[-18,-6]],'#1076a2','#fff0a8',3);
      for(const d of [-1,1]){
        line(c,[[d*21,-1],[d*19,14]],'#ff623f',6);
        line(c,[[d*21,1],[d*20,5]],'#ffffea',6);
      }
      portrait(captain,b.pilot%6,0,-8,52);
      line(c,[[-14,18],[0,20],[14,18]],'#ffeaa1',3);
      star(c,0,21,7,'#ffa43b',false);
      c.restore();
      if(b.safe>0 || b.power>0) {
        const color=b.safe>0?'#96fff4':'#ffe78f';
        ring(c,x,y,35+2*Math.sin(t*7),color,2);
        ring(c,x,y,39,color+'80',1);
        for(let i=0;i<3;i++)oval(c,x+Math.cos(t*3+i*2.09)*36,y+Math.sin(t*3+i*2.09)*36,3,3,'white');
      }
    }
    function object(o,t) {
      const {x,y,r}=o;
      if(o.type==='star'){
        oval(c,x+1,y+10,12,5,'#06457370');
        star(c,x,y,r+Math.sin(t*7+y/48)*1.1);
      } else if(o.type==='enemy'){
        oval(c,x,y+14,r*1.14,10,'#031a4982');
        portrait(foes,o.kind,x,y+Math.sin(t*4+x*.01)*2,r*2.45);
        if(o.flash&&!reduce.matches)oval(c,x,y,r,r,'#fff6b961');
        if(o.hp<o.max||o.kind===2) {
          c.fillStyle='#04294f';c.fillRect(x-r,y+r+3,2*r,5);
          c.fillStyle='#ff795a';c.fillRect(x-r+1,y+r+4,(2*r-2)*o.hp/o.max,3);
        }
      } else {
        oval(c,x,y+8,21,11,'#9efffa95');
        poly(c,[[x-17,y+9],[x-10,y-11],[x+3,y-19],[x+12,y-10],[x+18,y+10],[x+2,y+16]],
          '#4d4770','#272953',2);
        poly(c,[[x-17,y+8],[x-10,y-11],[x+3,y-19],[x-3,y]],'#9086a9');
        line(c,[[x,y-9],[x,y+1]],'#ffbd73',4);
        oval(c,x,y+7,2.4,2.4,'#ffbe66');
      }
    }
    function emit(e) {
      if(e.label)labels.push({...e,start:b.time});
      if(reduce.matches)return;
      const color={hurt:'#ff7758',star:'#fff067',power:'#76fff4',hit:'#ffb046',spark:'#fff'}[e.type];
      const n=e.type==='spark'?5:18;
      for(let i=0;i<n;i++){
        const a=tau*i/n,d=47+Math.random()*90;
        particles.push({...e,color,start:b.time,vx:Math.cos(a)*d,vy:Math.sin(a)*d-85});
      }
    }
    function draw() {
      const t=reduce.matches?0:b.time;
      ocean(t);
      if(b.mode) {
        c.setLineDash([5,7]);line(c,[[0,394],[360,394]],'#ffedaf96',2);c.setLineDash([]);
        for(const x of [19,341]){
          oval(c,x,399,14,7,'#ffdea0');
          poly(c,[[x-10,397],[x-6,368],[x+6,368],[x+10,397]],'#fff6d3','#92482b');
          line(c,[[x-6,381],[x+6,381]],'#fa6946',6);
          oval(c,x,366,9,6,'#ff8143');oval(c,x,362,4,5,'#ffff84');
        }
      }
      for(const o of b.objects)if(!o.done)object(o,t);
      for(const p of b.shots){
        line(c,[[p.x,p.y],[p.x-p.vx*.038,p.y+16]],'#92fcffcc',5);
        oval(c,p.x,p.y,4.5,6,'#fff992');oval(c,p.x,p.y,2,4,'white');
      }
      skiff(t);
      for(let i=particles.length-1;i>=0;i--) {
        const p=particles[i],v=b.time-p.start;
        if(v>.52){particles.splice(i,1);continue;}
        c.globalAlpha=1-v/.52;
        oval(c,p.x+p.vx*v,p.y+p.vy*v+164*v*v,2.6,2.6,p.color);
      }
      c.globalAlpha=1;c.textAlign='center';c.lineWidth=4;c.font='900 17px Harbor,sans-serif';
      for(let i=labels.length-1;i>=0;i--) {
        const p=labels[i],v=b.time-p.start;
        if(v>.8){labels.splice(i,1);continue;}
        c.strokeStyle='#10355d';c.fillStyle=p.type==='hurt'?'#ffab78':'#ffffc8';
        const label=[p.label,Bay.clamp(p.x,48,312),p.y-10-(reduce.matches?0:v*50)];
        c.strokeText(...label);c.fillText(...label);
      }
    }
    return {draw,emit};
  }
  return {harbor,battle,surface};
})();
