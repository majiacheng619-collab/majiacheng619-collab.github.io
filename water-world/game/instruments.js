'use strict';
// Presentation only. The existing expedition handlers own all simulation and input.
const Instruments=(()=>{
 const id=k=>document.getElementById(k),world=id('world');
 const text=(k,v)=>{const e=id(k);if(e.textContent!==String(v))e.textContent=v};
 const compass=id('direction'), rose=id('tape'), ctx=rose.getContext('2d');
 const marks=['N','NE','E','SE','S','SW','W','NW'];
 let lastHeading='',lastKit='',lastArm='',type='';
 function heading(yaw,r){
  if(r.row||world.classList.contains('training'))return;
  const d=(yaw*180/Math.PI+450)%360;
  const goal=r.foot==null?Raid.aimPoint(r):null;
  const bearing=goal?Raid.bearing(r,goal)-yaw:0;
  const offset=goal&&Raid.distance(r,goal)>150?Math.round(Math.atan2(Math.sin(bearing),Math.cos(bearing))*180/Math.PI):null;
  const hash=Math.round(d*4)+'/'+offset+'/'+(goal?.time||0)+'/'+document.fonts.status;
  if(hash===lastHeading)return;
  lastHeading=hash;
  const degrees=(Math.round(d)+360)%360;
  const name=['北','东北','东','东南','南','西南','西','西北'][Math.round(degrees/45)%8];
  compass.setAttribute('aria-label',name+' '+degrees+'°');
  ctx.clearRect(0,0,840,126);
  ctx.save();ctx.textAlign='center';ctx.shadowColor='#000';ctx.shadowBlur=4;ctx.shadowOffsetY=2;
  const scale=7.4;
  for(let tick=Math.floor(d/5)*5-60;tick<d+60;tick+=5){
   const x=Math.round(420+(tick-d)*scale),angle=(tick%360+360)%360;
   ctx.globalAlpha=Math.max(0,Math.min(1,(417-Math.abs(x-420))/100));
   ctx.fillStyle=angle%45?'#ecf1f5':'#ffce75';
   if(angle%15===0&&Math.abs(x-420)>66){
    ctx.font=(angle%45?'600 29px':'600 35px')+' Barlow,sans-serif';
    ctx.fillText(angle%45?angle:marks[angle/45],x,39);
   }
   if(Math.abs(x-420)>6)ctx.fillRect(x,56,angle%45?2:4,angle%15?8:16);
  }
  ctx.globalAlpha=1;ctx.shadowColor='transparent';
  ctx.fillStyle='#071115aa';ctx.fillRect(364,1,112,50);
  ctx.fillStyle='#fff';ctx.font='600 41px Barlow,sans-serif';
  ctx.fillText(String(degrees).padStart(3,'0')+'°',420,40);
  ctx.fillStyle='#ffc46d';ctx.beginPath();ctx.moveTo(410,56);ctx.lineTo(430,56);ctx.lineTo(420,71);ctx.fill();
  if(offset!==null){
   ctx.translate(420+Math.max(-380,Math.min(380,offset*scale)),95);
   if(Math.abs(offset)>51)ctx.rotate(Math.sign(offset)*Math.PI*.5);
   ctx.lineWidth=3;ctx.strokeStyle='#0d1721';ctx.fillStyle=goal.time?'#89f6ce':'#ffc36c';
   ctx.beginPath();ctx.moveTo(0,-16);ctx.lineTo(15,12);ctx.lineTo(0,6);ctx.lineTo(-15,12);ctx.closePath();ctx.stroke();ctx.fill();
  }
  ctx.restore();
 }
 function protection(r,ico){
  const m=r.marine,fit=r.wear?.fit||[0,0,0],hp=[Outfit.hp(r,0),Outfit.hp(r,1)];
  const stamp=[...fit,...hp,m.armor].join('/');
  if(stamp===lastKit)return;
  lastKit=stamp;
  id('plates').innerHTML=['helm','vest','rig'].map((key,i)=>{
   const v=i===2?'L'+fit[2]:hp[i]+(i===1&&m.armor?' +'+m.armor:'');
   const state=!fit[i]&&!(i===1&&m.armor)?'empty':i<2&&hp[i]===0?'worn':'';
   return '<span class="'+state+'" aria-label="'+Outfit.labels[i]+' '+v+'">'+ico(key)+(state==='empty'?'—':v)+'</span>';
  }).join('');
 }
 function ammunition(arm,label,current,reserve,caption,working,ratio){
  const stamp=arm+'/'+label;
  if(stamp!==lastArm){
   lastArm=stamp;
   const picture=id('silhouette');
   picture.hidden=arm==null;
   if(arm!=null)picture.src=mediaURL('assets/profile'+arm+'.webp');
   text('gunName',label);
  }
  text('magazine',current);
  text('reserve',' / '+reserve);
  text('cross',working||caption);
  id('gunbar').classList.toggle('busy',!!working);
  id('gunbar').classList.toggle('low',ratio<=.2);
  id('rounds').style.setProperty('--ammo',Math.min(100,ratio*100)+'%');
 }
 function layout(touch){
  if(type===touch)return;
  type=touch;world.classList.toggle('keyboard',!touch);
 }
 layout(!matchMedia('(hover:hover) and (pointer:fine)').matches);
 // A convertible may have both a touchscreen and mouse. Never hide buttons mid-touch.
 document.addEventListener('pointerdown',e=>{
  if(e.pointerType!=='mouse')layout(true);
  else if(e.isPrimary&&e.target.id==='waterline')layout(false);
 },true);
 function configure(o){
  world.style.setProperty('--buttonAlpha',o.opacity/100);
  for(const [idName,key] of Object.entries({search:'search',fix:'fix',smoke:'smoke',tube:'tube',skill:'crouch',boost:'boost',gunbar:'reload'}))
   id(idName).dataset.key=o.bind[key].toUpperCase();
 }
 return {heading,protection,ammunition,configure};
})();
