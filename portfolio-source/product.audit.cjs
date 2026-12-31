/* Product stories should work from a deep link with no guest save and no game runtime. */
'use strict';
const assert=require('node:assert/strict'),path=require('node:path');

module.exports=async function product(page,origin,output){
 // Stepping the same gesture at different display rates must give the same
 // positions at equal elapsed times. Also cover a slow first paint and re-grab.
 const {turntable}=await import('./fleet-turn.mjs');
 for(const hz of [24,30,60,90,120,144]){
  const turn=turntable(0);
  turn.release(.004,1000);
  let stamp=0,previous=0;
  for(const point of [45,150,300,435]){
   while(stamp+1000/hz<point){
    stamp+=1000/hz;
    const a=turn.sample(1000+stamp);
    assert.ok(a>=previous&&a<=.58,'Continuous coast at '+hz);
    previous=a;
   }
   const a=turn.sample(1000+point);
   assert.ok(Math.abs(a-.58*(1-(1-point/435)**3))<1e-8,'Time-based rotation at '+hz);
  }
  assert.equal(turn.moving,false);
 }
 const dial=turntable(0);
 dial.move(.8,0);assert.equal(dial.sample(650),.8);
 dial.release(-3,670);assert.ok(Math.abs(dial.goal-.8)<=1.16+1e-10);
 const caught=dial.sample(741);
 dial.hold(caught);assert.equal(dial.sample(1300),caught);
 dial.hold(Math.PI*4+.12);assert.ok(Math.abs(dial.nearest(.15)-dial.angle)<.04);
 dial.move(1.2,1350);assert.equal(dial.sample(1360,true),1.2);assert.equal(dial.moving,false);

 const center=async selector=>page.locator(selector).first().evaluate(node=>node.scrollIntoView({block:'center',behavior:'instant'}));
 const selected=async(group,n)=>{
  assert.equal(await page.locator('#'+group+'-tab-'+n).getAttribute('aria-selected'),'true');
  assert.equal(await page.locator('#'+group+'-scene-'+n).getAttribute('hidden'),null);
  assert.equal(await page.locator('[id^="'+group+'-scene-"]:not([hidden])').count(),1);
 };
 const checkTabs=async (group,n)=>{
  const tab=page.locator('#'+group+'-tab-0');await center('#'+group+'-tab-0');
  await tab.press('End');await selected(group,n-1);
  await page.keyboard.press('ArrowRight');await selected(group,0);
  await page.keyboard.press('ArrowLeft');await selected(group,n-1);
  await page.keyboard.press('Home');await selected(group,0);
  await page.keyboard.press('ArrowRight');await selected(group,1);
  assert.ok(await page.locator('#'+group+'-tab-1').evaluate(b=>{
   const bar=b.parentElement.querySelector('.choice-line').getBoundingClientRect();
   const r=b.getBoundingClientRect();
   return Math.abs(r.x-bar.x)<1.5&&Math.abs(bar.width-r.width)<1.5&&document.activeElement===b;
  }),group+' selection and focus stay aligned');
 };
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.setViewportSize({width:390,height:844});
 await page.goto(origin+'/projects/');
 await page.locator('.chapter-next').click();
 assert.ok(await page.locator('.chapternav-list').evaluate(e=>e.scrollLeft>40));
 await page.locator('.chapter-prev').click();
 assert.equal(await page.locator('.chapternav-list').evaluate(e=>e.scrollLeft),0);
 await page.locator('.chapternav-item[href="#selected-work"]').click();
 await page.waitForURL('**/projects/#selected-work');
 await page.locator('#selected-work .intro-cta .more').click();
 await page.waitForURL('**/projects/sprout-patrol/index.html');
 const trigger=page.locator('.local-trigger');
 await trigger.press('ArrowDown');
 assert.ok(await page.locator('.local-list a').first().evaluate(a=>a===document.activeElement));
 await page.keyboard.press('Escape');
 assert.equal(await trigger.getAttribute('aria-expanded'),'false');
 await trigger.click();await page.locator('.local-list a[href="#mechanism"]').click();
 await page.waitForURL('**#mechanism');await checkTabs('growth',3);
 assert.equal(await page.locator('.local-nav').evaluate(e=>Math.round(e.getBoundingClientRect().top)),0);
 await page.setViewportSize({width:1024,height:768});
 await page.locator('.local-list').waitFor({state:'visible'});
 assert.ok(await trigger.isHidden());await checkTabs('growth',3);
 await page.setViewportSize({width:390,height:844});
 await page.goto(origin+'/projects/mad-water/');
 assert.ok(await page.locator('.night-vessel img').evaluate(async img=>{await img.decode();return img.currentSrc.includes('night-mobile')}));
 assert.ok(await page.locator('.float-nav').evaluate(nav=>nav.inert));
 assert.equal(await page.evaluate(()=>performance.getEntriesByType('resource').filter(r=>/assets\/fleet[.]/.test(r.name)).length),0,'No model loaded on the opening screen');
 await center('#highlights .gallery-track');await trigger.waitFor();
 await trigger.click();await page.locator('.local-list a[href="#harbor"]').click();await page.waitForURL('**#harbor');
 await checkTabs('map',3);
 await trigger.click();await page.locator('.local-list a[href="#fleet"]').click();await page.waitForURL('**#fleet');
 await page.waitForSelector('.fleet[data-rendered]',{timeout:60000});
 const canvas=page.locator('.model-stage canvas');
 assert.equal(await page.locator('[data-fleet] canvas:visible').count(),1);
 assert.equal(await page.locator('[data-mount]:visible').count(),0);
 assert.equal(await canvas.evaluate(c=>!!c.getContext('webgl2')&&c.width>=300),true);
 const total=()=>page.locator('.ship-cost').textContent();
 const select=(i)=>page.locator('#vessel-tab-'+i).click();
 await select(1);
 assert.equal(await page.locator('[data-mount]:visible').count(),1);
 await select(2);assert.equal(await page.locator('[data-mount]:visible').count(),2);
 await select(3);await selected('vessel',3);
 assert.match(await total(),/7,830/);
 await page.locator('[data-mount="0"]').click();
 await page.locator('[data-part="0"]').click();
 await page.locator('[data-mount="1"]').click();
 await page.locator('[data-part="0"]').click();
 assert.match(await total(),/6,760/);
 await select(0);await select(3);assert.match(await total(),/6,760/);
 await center('.model-stage canvas');
 const image=async()=>{
  await canvas.evaluate(c=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
  return canvas.screenshot({timeout:60000});
 };
 await page.locator('[data-reset-view]').click();
 const before=await image();
 assert.ok(before.length>10000);
 await canvas.press('ArrowRight');const after=await image();
 assert.ok(!before.equals(after),'A turn changes the rendered image');
 if(output)require('node:fs').writeFileSync(path.join(output,'cruiser.png'),after);
 await page.locator('[data-reset-view]').click();await center('.model-stage canvas');
 const rect=await canvas.boundingBox();
 const x=rect.x+rect.width*.7,y=rect.y+rect.height*.5;
 await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x-140,y,{steps:5});await page.mouse.up();
 const dragged=await image();assert.ok(!before.equals(dragged)&&!after.equals(dragged),'Pointer drag turns the selected hull');
 assert.equal(await page.evaluate(()=>localStorage.getItem('undertow.v2.guest')),null,'No game save was made');
 await canvas.evaluate(c=>{window.recover=c.getContext('webgl2').getExtension('WEBGL_lose_context');window.recover.loseContext();});
 await canvas.waitFor({state:'hidden'});
 await select(1);assert.ok(await page.locator('#vessel-scene-1 img').isVisible());
 await page.evaluate(()=>window.recover.restoreContext());
 await page.waitForSelector('.fleet[data-rendered]',{timeout:60000});
 assert.equal(await page.locator('[data-mount]:visible').count(),1,'A new hull chosen while graphics were unavailable is kept');
 await checkTabs('proof',3);
 const backTo=page.url();
 const proof=page.locator('#proof-scene-1 a');
 await center('#proof-scene-1 a');
 const scrollBefore=await page.evaluate(()=>scrollY);
 await proof.click();
 await page.locator('.photo-story[data-frame="land"]').waitFor();
 assert.match(page.url(),/screens\/index\.html#land$/);
 assert.equal(await page.locator('dialog').count(),0);
 await page.keyboard.press('ArrowRight');
 await page.locator('.photo-story[data-frame="sea"]').waitFor();
 assert.match(await page.locator('.photo-caption').textContent(),/海上航行/);
 await page.keyboard.press('Escape');await page.waitForURL(backTo);
 await page.waitForFunction(y=>Math.abs(scrollY-y)<8 && document.activeElement===document.querySelector('#proof-scene-1 a'),scrollBefore);
 await selected('proof',1);await selected('map',1);await selected('vessel',1);
 await select(3);assert.match(await total(),/6,760/,'Preview fitting survives a visit to the gallery');

 // Block only WebGL 2 on a fresh document. Static hulls and tabs remain usable.
 const offline=await page.context().newPage();
 await offline.addInitScript(()=>{
  const get=HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext=function(kind,...args){return kind==='webgl2'?null:get.call(this,kind,...args);};
 });
 await offline.goto(origin+'/projects/mad-water/#fleet');
 await offline.waitForSelector('.fleet[data-fallback]');
 await offline.locator('#vessel-tab-3').click();
 assert.ok(await offline.locator('#vessel-scene-3 img').isVisible());
 assert.ok(await offline.locator('#vessel-scene-3 img').evaluate(i=>i.decode().then(()=>i.naturalWidth>280)));
 assert.ok(await offline.locator('.model-stage').isHidden());
 await offline.locator('[data-mount="1"]').click();
 await offline.locator('[data-part="0"]').click();
 assert.match(await offline.locator('.ship-cost').textContent(),/7,520/);
 await offline.close();
};
