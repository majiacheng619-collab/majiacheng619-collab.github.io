/* A single current work must survive touch, keyboard, history and rotation. */
'use strict';
const assert=require('node:assert/strict'),path=require('node:path');
module.exports=async function family(page,origin,output) {
 const prefix=origin+'/projects/', group='.work-gallery',track=page.locator(group+' [data-track]');
 const ids=['course-work','water-world','selected-work','field-work'];
 const bar=page.locator('.chapternav-list');
 const single=async (n,hash)=>{
  const id=ids[n];
  await page.waitForFunction(({id,n,hash})=>{
   const root=document.querySelector('.work-gallery');
   const slide=document.getElementById(id),b=slide.getBoundingClientRect(),port=root.querySelector('[data-track]');
   const dots=root.querySelectorAll('[data-dot]');
   const edge=n===dots.length-1?'right':'left';
   return (!hash||location.hash==='#'+id) && root.dataset.index===String(n)&&slide.hasAttribute('data-current')&&
    dots[n].getAttribute('aria-current')==='true' && Math.abs(b[edge]-document.querySelector('.family-heading h1').getBoundingClientRect()[edge])<2 &&
    b.right<=innerWidth+1 && port.scrollWidth>port.clientWidth;
  },{id,n,hash},{timeout:9500});
  const state=await page.evaluate(id=>{
   const group=document.querySelector('.work-gallery'),slides=[...group.querySelectorAll('[data-slide]')];
   return [slides.filter(el=>el.hasAttribute('data-current')).length,group.querySelectorAll('[data-dot][aria-current=true]').length,
    document.querySelector('.chapternav-item[aria-current=location]')?.hash,slides.every(el=>[...el.querySelectorAll('a,button')].every(a=>a.tabIndex===(id===el.id?0:-1))),
    getComputedStyle(document.getElementById(id)).outlineStyle,document.documentElement.scrollWidth<=innerWidth+1];
  },id);
  assert.deepEqual(state,[1,1,'#'+id,true,'none',true],'Selection, tab order and visible card must agree: '+id);
  if(process.env.AUDIT_DEBUG)console.log('Card',n,'at',page.viewportSize().width,'hash',new URL(page.url()).hash);
 };
 const unobscured=async()=>{
  await page.waitForFunction(()=>{
   const g=document.querySelector('.work-gallery'),d=g.querySelector('.gallery-controls');
   if(getComputedStyle(d).opacity==='0')return true;
   const edge=d.getBoundingClientRect().top;
   return [...g.querySelectorAll('.intro-header')].every(h=>h.getBoundingClientRect().bottom<=edge);
  },null,{timeout:2500});
 };
 const center=()=>track.evaluate(el=>el.scrollIntoView({behavior:'instant',block:'center'}));
 const clickChapter=async i=>{
  const chapter=bar.locator('a').nth(i);
  await chapter.evaluate(a=>a.scrollIntoView({block:'center',inline:'center',behavior:'instant'}));
  await chapter.click();await single(i,true);
 };
 const dot=i=>page.locator(group+' [data-dot]').nth(i);
 const touch=await page.context().newCDPSession(page);
 try {
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.setViewportSize({width:393,height:675});
  await page.goto(prefix);
  await single(0);
  const shelf=page.locator(group+' .gallery-controls');
  const art=await track.boundingBox();
  const controls=await shelf.boundingBox();
  assert.ok(controls.y>=art.y+art.height+31,'Playback must leave the whole mobile picture touchable');
  assert.equal(await page.locator(group).getAttribute('data-playing'),'false','Do not advance with pause below the fold');
  await shelf.evaluate(el=>el.scrollIntoView({block:'end',behavior:'instant'}));
  await page.waitForSelector(group+'[data-playing=true]');
  await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
  await page.waitForSelector(group+'[data-playing=false]');
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.setViewportSize({width:393,height:852});
  await page.goto(prefix);await single(0);await unobscured();
  await clickChapter(1);await unobscured();await clickChapter(3);
  await page.goBack();await single(1,true);
  await page.goForward();await single(3,true);
  await clickChapter(3);
  await page.setViewportSize({width:852,height:393});await single(3,true);
  await page.setViewportSize({width:320,height:568});await single(3,true);await center();
  await dot(1).click();await single(1,true);
  await dot(1).press('ArrowRight');await single(2,true);
  await page.keyboard.press('Home');await single(0,true);
  await page.setViewportSize({width:393,height:852});await center();await single(0,true);
  await touch.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:2});
  const r=await track.boundingBox();
  for(let i=0;i<=11;i++){
   await touch.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[{id:1,x:329-23*i,y:Math.round(r.y+.62*r.height)}]});
   await page.waitForTimeout(17);
  }
  await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await single(1,true);
  if(output)await page.screenshot({path:path.join(output,'swipe-project.png')});
  await touch.send('Emulation.setTouchEmulationEnabled',{enabled:false});
  await page.setViewportSize({width:1440,height:900});await center();await single(1,true);
  const b=await track.boundingBox();
  await page.mouse.move(780,b.y+b.height*.54);await page.mouse.down();
  await page.mouse.move(524,b.y+b.height*.54,{steps:9});await page.mouse.up();
  await single(2,true);
  assert.equal(new URL(page.url()).pathname,'/projects/','Mouse swipe must not activate the link below');
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.goto(prefix+'#field-work');await single(3,true);
  await dot(0).click();await single(0,true);
  await track.press('End');await single(3,true);
  await page.mouse.move(1,1);
  const toggle=page.locator(group+' [data-playback]');
  await toggle.click();
  await page.waitForSelector(group+'[data-playing=true]');
  await page.waitForFunction(()=>+document.querySelector('.work-gallery').style.getPropertyValue('--progress')>.015);
  // A complete pass stops where the reader left off. Only the replay
  // control takes the gallery back to the first card.
  await page.waitForSelector(group+' [data-playback][data-replay]',{timeout:17500});
  await single(3,true);
  assert.match(await toggle.getAttribute('aria-label'),/^重播/);
  assert.equal(await toggle.getAttribute('aria-pressed'),'false');
  assert.ok(await toggle.locator('.playback-replay').isVisible());
  await toggle.click();
  await single(0);
  assert.equal(await toggle.getAttribute('data-replay'),null);
  await page.waitForSelector(group+'[data-playing=true]');
  // Scrolling the document with the finger on the artwork must not
  // permanently pause the carousel. A sideways swipe is an explicit choice.
  await page.setViewportSize({width:393,height:852});
  await page.goto(prefix+'index.html');await single(0);await center();
  await touch.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:2});
  const running=()=>page.waitForSelector(group+'[data-playing=true]:not([data-paused])');
  const dragBy=async (dx,dy)=>{
   const box=await track.boundingBox();
   for(let i=0;i<=12;i++){
    await touch.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[
      {id:1,x:305+dx*i/12,y:Math.round(box.y+.61*box.height+dy*i/12)}]});
    if(!i){
     await page.waitForSelector(group+'[data-playing=false]',{state:'attached'});
     assert.equal(await page.locator(group).getAttribute('data-paused'),null);
    }
    await page.waitForTimeout(i<10?17:52);
   }
   await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  };
  await running();
  const before=await page.evaluate(()=>scrollY);
  await dragBy(4,-72);await running();await unobscured();
  await page.waitForFunction(y=>scrollY>y+15,before);
  await single(0);
  await page.waitForTimeout(250);
  await dragBy(-232,5);await single(1);
  assert.equal(await toggle.getAttribute('aria-pressed'),'false');
  await touch.send('Emulation.setTouchEmulationEnabled',{enabled:false});
  await toggle.click();await running();await unobscured();
  await page.setViewportSize({width:320,height:568});
  await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
  await unobscured();
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.waitForSelector(group+'[data-playing=false]');await unobscured();
  console.log('Product chapters, direct and repeated links, touch, keyboard, history, orientation, vertical scroll and playback verified.');
 }finally{
  await touch.send('Emulation.setTouchEmulationEnabled',{enabled:false});await touch.detach();
  await page.emulateMedia({reducedMotion:'reduce'});
 }
};
