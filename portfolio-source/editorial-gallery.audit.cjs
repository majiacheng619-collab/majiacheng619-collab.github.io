/* Game screenshots and the poster lead to ordinary pages. Exercise real input
   and ensure returning through browser history takes a single step. */
'use strict';
const assert=require('node:assert/strict'),path=require('node:path');

module.exports=async function auditGallery(page,origin,output){
 const center=s=>page.locator(s).first().evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
 const clear=async()=>assert.equal(await page.locator('dialog,[aria-modal=true],#image-dialog').count(),0);
 const shot=async name=>{if(output)await page.screenshot({path:path.join(output,name+'.png')});};
 const picked=async (gallery,n)=>{
  await page.waitForFunction(([q,i])=>{
    const root=document.querySelector(q),el=root.querySelectorAll('[data-slide]:not([data-copy])')[i];
    const dot=root.querySelectorAll('[data-dot]')[i],box=el.getBoundingClientRect();
    return root.dataset.index===String(i)&&el.hasAttribute('data-current')&&
       dot.getAttribute('aria-current')==='true'&&box.left>=-1&&box.right<=innerWidth+1;
  },[gallery,n]);
  assert.equal(await page.locator(gallery+' [data-current]').count(),1);
  assert.equal(await page.locator(gallery+' [data-dot][aria-current=true]').count(),1);
 };
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.setViewportSize({width:390,height:844});
 await page.goto(origin+'/projects/');
 assert.equal(await page.locator('.studio-product').count(),4);
 assert.ok(await page.locator('#selected-work img').evaluate(async img=>{await img.decode();return img.naturalWidth>=1000;}));
 assert.equal((await page.request.get(origin+'/projects/ai-content/')).status(),404);
 await page.goto(origin+'/poster/');await clear();
 // Check the printed rules against the original A3 artwork. The four tiers
 // measure seconds, not the number of slices.
 assert.equal(await page.locator('.bread-hero h2').textContent(),'一片面包，四档奖励。');
 const reward=await page.locator('.event-caption p').textContent();
 for(const token of ['19.9 元','一片面包','10 秒内奖 500 元','40 秒内免单'])assert.ok(reward.includes(token),token);
 await page.locator('.evidence-card').click();await page.waitForURL('**/poster/view.html');await clear();
 const poster=page.locator('.poster-sheet img');
 assert.ok(await poster.evaluate(async i=>{await i.decode();return i.currentSrc.includes('poster-preview.')&&i.naturalWidth>=1000;}));
 const original=page.getByRole('link',{name:'打开海报原件（PNG）',exact:true});
 assert.equal(await original.evaluate(a=>a.pathname),'/poster/poster.png');
 await page.locator('.work-return-link').press('Enter');
 await page.waitForURL('**/projects/index.html#field-work');
 assert.equal(await page.locator(':target').getAttribute('id'),'field-work');
 await page.goto(origin+'/projects/mad-water/');
 for(const width of [320,390,768,1440]){
  await page.setViewportSize({width,height:844});
  await center('.highlight-gallery');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'No gallery overflow at '+width);
  await picked('.highlight-gallery',0);
 }
 const stack=page.locator('.highlight-gallery'),dot=stack.locator('[data-dot]'),track=stack.locator('[data-track]');
 assert.equal(await stack.locator('[data-slide]:not([data-copy])').count(),5);
 assert.equal(await stack.locator('[data-copy]').count(),0);
 assert.equal(await stack.getAttribute('data-playing'),'false');
 await dot.first().press('ArrowLeft');await picked('.highlight-gallery',0);
 await page.keyboard.press('ArrowRight');await picked('.highlight-gallery',1);
 await dot.nth(3).click();await picked('.highlight-gallery',3);
 await dot.nth(3).press('Control+ArrowLeft');await picked('.highlight-gallery',3);
 await page.keyboard.press('Home');await picked('.highlight-gallery',0);
 await center('.highlight-gallery');
 const {x,y,width,height}=await track.boundingBox();
 await page.mouse.move(x+width*.55,y+height*.38);await page.mouse.down();
 await page.mouse.move(x+width*.32,y+height*.38,{steps:6});await page.mouse.up();
 await picked('.highlight-gallery',1);await shot('gallery-desktop');
 await page.setViewportSize({width:390,height:844});
 await center('.highlight-gallery');await picked('.highlight-gallery',1);
 const device=await page.context().newCDPSession(page);
 const swipe=async target=>{
  const r=await page.locator(target).boundingBox(),touchPoints=x=>[{x:r.x+x*r.width,y:r.y+r.height*.45}];
  await device.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:touchPoints(.8)});
  for(let i=1;i<=9;i++){
   await device.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:touchPoints(.8-.068*i)});
   await page.waitForTimeout(23);
  }
  await device.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 };
 await swipe('.highlight-gallery [data-track]');await picked('.highlight-gallery',2);
 await shot('gallery-phone');
 const backTo=page.url();
 await center('#screens');
 await page.locator('#proof-scene-0 a').click();
 const frameReady=async key=>{
  await page.waitForURL('**/projects/mad-water/screens/index.html#'+key);
  await page.waitForSelector('.photo-story[data-frame="'+key+'"]');
  await page.waitForFunction(k=>{
    const r=document.getElementById(k).getBoundingClientRect();
    return Math.abs(r.left)<2&&r.right<=innerWidth+1;
  },key);
  assert.ok(await page.locator('#'+key+' img').evaluate(async i=>{await i.decode();return i.naturalWidth>800;}));
 };
 await clear();await frameReady('carry');
 await page.locator('.photo-thumb[href="#inlet"]').click();await frameReady('inlet');
 await page.keyboard.press('ArrowLeft');await frameReady('sea');
 await page.locator('#gallery-next').click();await frameReady('inlet');
 await swipe('.photo-sequence');await frameReady('firstloot');
 await page.locator('.photo-thumb[href="#carry"]').click();await frameReady('carry');
 await page.keyboard.press('End');await frameReady('sea');await shot('reader-sea');
 await page.emulateMedia({reducedMotion:'no-preference'});
 await page.keyboard.press('ArrowLeft');
 await page.evaluate(()=>document.querySelector('.photo-sequence').dispatchEvent(new Event('scrollend')));
 assert.equal(await page.locator('.photo-story').getAttribute('data-frame'),'land','An old scrollend cannot undo a keyboard command');
 await page.locator('#gallery-next').click();await frameReady('sea');
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.setViewportSize({width:844,height:390});await frameReady('sea');
 await page.locator('[data-photo-return]').click();
 await page.waitForURL(backTo);
 await device.detach();
 await page.goto(origin+'/projects/mad-water/');
 await center('.highlight-gallery');
 assert.equal(await page.locator('.highlight-gallery [data-slide]').count(),5);
 await page.locator('.highlight-gallery [data-dot]').last().click();await picked('.highlight-gallery',4);
 await page.keyboard.press('ArrowRight');await picked('.highlight-gallery',4);
 await page.keyboard.press('Home');await picked('.highlight-gallery',0);
 await page.setViewportSize({width:1280,height:800});
 await page.emulateMedia({reducedMotion:'no-preference'});
 await page.goto(origin+'/projects/mad-water/');
 await page.mouse.move(1,2);
 await page.waitForSelector('.highlight-gallery[data-playing=false]',{state:'attached'});
 await center('.highlight-gallery');await page.waitForSelector('.highlight-gallery[data-playing=true]');
 await page.waitForFunction(()=>parseFloat(document.querySelector('.highlight-gallery').style.getPropertyValue('--progress'))>.01);
 await page.keyboard.press('Control+k');
 await page.waitForSelector('html[data-find]');
 await page.waitForSelector('.highlight-gallery[data-playing=false]',{state:'attached'});
 await page.keyboard.press('Escape');await page.waitForURL(origin+'/projects/mad-water/');
 await page.waitForSelector('.highlight-gallery[data-playing=true]');
 await stack.locator('[data-playback]').click();
 assert.equal(await stack.getAttribute('data-playing'),'false');
 assert.equal(await stack.locator('[data-playback]').getAttribute('aria-pressed'),'false');
 await page.emulateMedia({reducedMotion:'reduce'});
 assert.equal(await stack.getAttribute('data-playing'),'false');
 console.log(JSON.stringify({gallery:true,keyboard:true,realSwipe:true,mouseDrag:true,poster:true,oneStepBack:true,pausedWhenCovered:true}));
};
