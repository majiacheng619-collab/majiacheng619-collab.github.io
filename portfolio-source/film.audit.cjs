/* Inspect real native video requests, playback controls, preference changes
   and the static fallback. No background media is needed to use the site. */
'use strict';
const assert=require('node:assert/strict');
const path=require('node:path');
const media=/story-(?:microphone|beacon)\.[0-9a-f]{12}\.(?:mp4|webm)$/;
module.exports=async function film(browser,origin,output){
 const problems=[];
 const context=await browser.newContext({viewport:{width:393,height:754},reducedMotion:'no-preference',isMobile:true,hasTouch:true,serviceWorkers:'block'});
 const tracked=[];
 context.on('request',r=>{if(media.test(r.url()))tracked.push(r.url());});
 context.on('page',page=>page.on('pageerror',e=>problems.push(e.message)));
 await context.route('**/*',route=>{
  const url=new URL(route.request().url());
  if(url.origin===origin||['data:','blob:'].includes(url.protocol))return route.continue();
  problems.push(url.href);return route.abort();
 });
 const visit=async(mode='normal',url='/')=>{
  const p=await context.newPage();
  p.setDefaultTimeout(14000);
  if(mode==='wide')await p.setViewportSize({width:1280,height:800});
  if(mode==='reduce')await p.emulateMedia({reducedMotion:'reduce'});
  if(mode==='save'||mode==='slow')await p.addInitScript(save=>{
   const connection=Object.assign(new EventTarget(),{saveData:save,effectiveType:save?'4g':'2g'});
   Object.defineProperty(navigator,'connection',{value:connection});
  },mode==='save');
  if(mode==='unavailable')await p.addInitScript(()=>{HTMLMediaElement.prototype.canPlayType=()=>'';});
  if(mode==='deny')await p.addInitScript(()=>{
   const play=HTMLMediaElement.prototype.play;
   HTMLMediaElement.prototype.play=function(){
    if(this.dataset.denied)return play.call(this);
    this.dataset.denied='1';return Promise.reject(new DOMException('Automatic playback disabled','NotAllowedError'));
   };
  });
  if(mode==='stalled')await p.addInitScript(()=>{
    // Emulate a decoder whose clock sticks until a local seek. The actual
    // media, source buffer, user controls and timing policy are unchanged.
    document.addEventListener('playing',evt=>{
      const v=evt.target;
      if(v.dataset.testClock)return;
      const native=Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype,'currentTime');
      const at=v.currentTime;
      v.dataset.testClock='held';
      Object.defineProperty(v,'currentTime',{configurable:true,get(){return at;},set(t){
        v.dataset.testClock='running';
        delete v.currentTime;
        native.set.call(v,t);
      }});
    },true);
  });
  if(mode==='offline')await p.route(media,route=>route.abort('failed'));
  if(mode==='alternate')await p.route(/story-(?:microphone|beacon)\.[0-9a-f]{12}\.mp4$/,route=>route.abort('failed'));
  const intro=url!=='/';
  if(intro)await p.addInitScript(()=>{
    // Record the first decoded frame even if the test runner gets delayed.
    document.addEventListener('playing',evt=>{
      const v=evt.target;
      window.firstPose=['.night-stage','.water-marquee','.water-intro'].map(s=>document.querySelector(s).offsetHeight);
      window.firstLight=[v.muted,v.playsInline,v.loop,v.controls,v.videoWidth,v.videoHeight,v.duration];
    },true);
  });
  await p.goto(origin+url,{waitUntil:'load'});
  if(intro){
   await p.locator('.night-vessel img').evaluate(el=>el.decode());
   return p;
  }
  await p.locator('.live-tile img').evaluate(el=>el.decode());
  // Allow a slow CI machine to exercise every gesture before natural end.
  await p.locator('[data-film]').evaluate(el=>{el.defaultPlaybackRate=.25;el.playbackRate=.25;});
  return p;
 };
 const frame=p=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
 const into=async p=>{await p.locator('.live-tile').evaluate(n=>n.scrollIntoView({block:'center',behavior:'instant'}));await frame(p);};
 const away=async p=>{await p.locator('#profile').evaluate(n=>n.scrollIntoView({block:'start',behavior:'instant'}));await frame(p);};
 const playing=async p=>p.waitForFunction(()=>{
  const m=document.querySelector('[data-film]');
  return !m.paused && m.readyState>=2 && m.currentTime>0 && m.closest('[data-screening]') &&
   document.querySelector('[data-film-control]').getAttribute('aria-label')==='暂停麦克风动画';
 });
 const paused=async p=>p.waitForFunction(()=>document.querySelector('[data-film]').paused);
 const still=async p=>{
  await p.waitForFunction(()=>{
   const v=document.querySelector('[data-film]'),i=document.querySelector('.live-tile img');
   return v.paused && !v.hasAttribute('src') && v.hidden && document.querySelector('[data-film-control]').hidden &&
    !v.closest('[data-screening]') && i.complete && i.naturalWidth>500 && getComputedStyle(i).visibility==='visible';
  });
 };
 try{
  for(const mode of ['reduce','save','slow','unavailable']){
   const p=await visit(mode);await into(p);await still(p);await p.close();
  }
  assert.deepEqual(tracked,[],'No media requests with a static preference or unsupported decoder');
  const p=await visit(),button=p.locator('[data-film-control]'),movie=p.locator('[data-film]');
  const codecs=await movie.evaluate(v=>[v.canPlayType('video/mp4; codecs="avc1.640028"'),v.canPlayType('video/webm; codecs="vp9"')]);
  assert.ok(codecs.some(Boolean),'The CI browser must exercise at least one native format');
  await frame(p);assert.deepEqual(tracked,[],'Do not load video while it is below the fold');
  await into(p);await playing(p);
  assert.ok(await movie.evaluate(v=>v.muted && v.playsInline && !v.controls && !v.loop &&
    Math.abs(v.duration-4.2)<.06 && v.videoWidth===1200 && v.videoHeight===800));
  assert.ok(await button.evaluate(el=>{
   const b=el.getBoundingClientRect(),x=b.left+b.width/2,y=b.top+b.height/2;
   return [0,-21,21].every(d=>document.elementFromPoint(x,y+d)?.closest('button')===el);
  }),'The 36px icon has a full-size 44px touch area');
  await button.tap();await paused(p);
  assert.equal(await button.getAttribute('aria-label'),'播放麦克风动画');
  const held=await movie.evaluate(v=>v.currentTime);
  await away(p);await into(p);await frame(p);
  assert.ok(await movie.evaluate((v,t)=>v.paused&&Math.abs(v.currentTime-t)<.04,held),'Preserve an explicit pause across swipes');
  await button.press('Space');await playing(p);
  await away(p);await paused(p);await into(p);await playing(p);
  await p.locator('.globalnav-menutrigger').tap();await paused(p);
  await p.locator('.globalnav-menutrigger').tap();await playing(p);
  await p.locator('.globalnav-search').tap();await paused(p);
  await p.keyboard.press('Escape');await playing(p);
  if(output)await p.screenshot({path:path.join(output,'studio-motion.png')});
  await movie.evaluate(v=>{v.playbackRate=1;v.currentTime=v.duration-.25;});
  await p.waitForSelector('[data-film-control][data-action=replay]');
  assert.equal(await button.getAttribute('aria-label'),'重播麦克风动画');
  await p.waitForFunction(()=>{
    const img=document.querySelector('.live-tile img');
    return img.naturalWidth===1800 && getComputedStyle(img).visibility==='visible';
  });
  await away(p);await into(p);
  assert.ok(await movie.evaluate(v=>v.ended&&v.paused),'A completed film must not loop');
  await button.tap();await playing(p);
  assert.ok(await movie.evaluate(v=>v.currentTime<v.duration/2));
  await p.emulateMedia({reducedMotion:'reduce'});await still(p);
  await p.emulateMedia({reducedMotion:'no-preference'});await playing(p);
  await p.close();
  if(codecs.every(Boolean)){
    const fallback=await visit('alternate');
    await into(fallback);await playing(fallback);
    const source=await fallback.locator('[data-film]').evaluate(v=>[v.currentSrc,v.videoWidth,v.videoHeight]);
    assert.ok(source[0].endsWith('.webm') && source[1]===1200 && source[2]===800,'Retain the full shot if MP4 is unavailable');
    await fallback.close();
  }
  const retryIndex=tracked.length;
  const stalled=await visit('stalled');
  await into(stalled);
  await stalled.waitForSelector('[data-test-clock=running]',{state:'attached'});
  await playing(stalled);
  assert.equal(new Set(tracked.slice(retryIndex)).size,1,'A local seek reuses the selected clip');
  const pauseControl=stalled.locator('[data-film-control]');
  await pauseControl.tap();await paused(stalled);
  await stalled.waitForTimeout(1680);
  assert.ok(await stalled.locator('[data-film]').evaluate(v=>v.paused),'Never resume a manual pause');
  await stalled.close();
  const denied=await visit('deny');
  await into(denied);
  await denied.waitForSelector('[data-film][data-denied]',{state:'attached'});
  await denied.waitForSelector('[data-film-control][data-action=play]');
  await denied.locator('[data-film-control]').tap();await playing(denied);await denied.close();
  const start=tracked.length,failed=await visit('offline');
  await into(failed);await still(failed);await failed.close();
  assert.equal(new Set(tracked.slice(start)).size,codecs.filter(Boolean).length,'Each supported format attempted only on demand');
  const product='/projects/mad-water/';
  const ship=async p=>{
   await p.waitForFunction(()=>{
    const v=document.querySelector('.beacon-clip'),pic=document.querySelector('.night-vessel');
    return v.paused && v.hidden && !v.hasAttribute('src') && !v.closest('[data-loading],[data-screening]') &&
      !pic.style.transform && Number(getComputedStyle(pic).opacity)===1 && pic.querySelector('img').naturalWidth>=1024;
   });
   // Both ways to open the game remain native links throughout the transition.
   assert.equal(await p.locator('.marquee-action a').count(),2);
  };
  const before=tracked.length;
  for(const [mode,hash] of [['reduce',''],['save',''],['slow',''],['normal','#highlights']]){
    const q=await visit(mode,product+hash);
    await frame(q);await ship(q);
    if(hash)assert.ok(await q.evaluate(()=>scrollY>0));
    await q.close();
  }
  assert.equal(tracked.length,before,'Skip the detail shot for deep links and static preferences');
  const detail=await visit('normal',product);
  await detail.waitForFunction(()=>!!window.firstLight);
  const first=await detail.evaluate(()=>window.firstLight);
  assert.deepEqual(first.slice(0,4),[true,true,false,false]);
  assert.ok(first[4]===864 && first[5]===864 && Math.abs(first[6]-3)<.06,'Full-resolution three second square, silent clip');
  if(output)await detail.screenshot({path:path.join(output,'beacon-motion.png')});
  await ship(detail);
  const seen=tracked.length;
  await detail.evaluate(()=>scrollTo(0,innerHeight));await frame(detail);
  await detail.evaluate(()=>scrollTo(0,0));await frame(detail);
  assert.equal(tracked.length,seen,'Do not replay the single transition on scroll-back');
  await detail.close();
  // The film is square and the desktop vessel plate is 2:1. Removing a
  // square in-flow video used to let scroll anchoring pull the page back.
  const wide=await visit('wide',product);
  await wide.waitForFunction(()=>!!window.firstPose);
  const y=await wide.evaluate(()=>{
    document.querySelector('.highlight-gallery').scrollIntoView({block:'center',behavior:'instant'});
    return scrollY;
  });
  await ship(wide);await frame(wide);
  const pose=await wide.evaluate(()=>({
    start:window.firstPose,end:['.night-stage','.water-marquee','.water-intro'].map(s=>document.querySelector(s).offsetHeight),
    y:scrollY,top:document.querySelector('.highlight-gallery').getBoundingClientRect().top
  }));
  assert.deepEqual(pose.start,pose.end,'Beacon and static picture reserve exactly the same space');
  assert.ok(y>600 && Math.abs(pose.y-y)<2 && pose.top>=0 && pose.top<180,'Retain the chosen position through interruption: '+JSON.stringify(pose));
  await wide.close();
  const interrupted=await visit('normal',product);
  await interrupted.waitForFunction(()=>!!window.firstLight);
  await interrupted.evaluate(()=>scrollTo({top:innerHeight,behavior:'instant'}));
  await ship(interrupted);await interrupted.close();
  for(const mode of ['deny','offline']){
    const q=await visit(mode,product);await ship(q);await q.close();
  }
  assert.deepEqual(problems,[]);
  console.log('Beacon, deep links, interruption, static fallback and the two game links verified.');
  console.log('Studio clip, touch and keyboard, interruption, replay, reduced motion, slow data and offline still verified.');
 }finally{
  // The Lambda Chrome runner is single-process and cannot dispose an isolated
  // context safely. Close its tabs here, then let the suite close the browser.
  for(const p of context.pages())await p.close();
 }
};
