/* Mobile dock switches keep reading context, not a persistent browsing history. */
'use strict';
const assert=require('node:assert/strict');

module.exports=async function auditMobileReading(page,origin){
 const touch=await page.context().newCDPSession(page);
 await touch.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
 await page.emulateMedia({reducedMotion:'reduce'});
 try {
 for(const [width,height] of [[360,800],[393,852],[430,932]]){
   await page.setViewportSize({width,height});
   const nav=page.getByRole('navigation',{name:'站点导航'});
   const scroll=async(id,offset)=>page.evaluate(({id,offset})=>{
    window.scrollTo({top:document.getElementById(id).getBoundingClientRect().top+scrollY+offset,behavior:'instant'});
    return scrollY;
   },{id,offset});
   const waitPosition=async(y)=>page.waitForFunction(y=>Math.abs(scrollY-y)<8,y,{timeout:5000});
   const tap=async(label,url)=>{
    const link=nav.getByRole('link',{name:label,exact:true});
    // Let scroll restoration paint before hit testing. Send the pair in order
    // without turning a protocol round trip into a long press on slow runners.
    await link.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
    const b=await link.boundingBox();
    const point={x:b.x+b.width/2,y:b.y+b.height/2};
    assert.ok(await link.evaluate((a,{x,y})=>a.contains(document.elementFromPoint(x,y)),point),
      'Dock target is unobstructed: '+label+' at '+width);
    await Promise.all([
      touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]}),
      touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    ]);
    await page.waitForURL(url);
   };
   await page.goto(origin+'/experience/');
   await page.evaluate(()=>Object.keys(sessionStorage).filter(k=>k.startsWith('portfolio-reading-v1:')).forEach(k=>sessionStorage.removeItem(k)));
   const oldExperience=await scroll('livestream',96);
   assert.ok(oldExperience>600);
   await tap('作品','**/projects/index.html');
   await waitPosition(0);
   const oldWorks=await scroll('field-work',30);
   assert.ok(oldWorks>150);
   await tap('经历','**/experience/index.html');
   await waitPosition(oldExperience);
   await tap('作品','**/projects/index.html');
   await waitPosition(oldWorks);
   await page.goto(origin+'/experience/index.html');
   await waitPosition(0);
   await page.goto(origin+'/experience/index.html#digital-work');
   assert.equal(await page.locator(':target').getAttribute('id'),'digital-work');
   assert.equal(await page.locator('#digital-work').evaluate(n=>n.getBoundingClientRect().top<innerHeight/2),true);
   // Use an actual keyboard modality, then exercise a focus placement that
   // would otherwise put this real case link underneath the fixed dock.
   await page.keyboard.press('Tab');
   const proof=page.getByRole('link',{name:'查看成长机制',exact:true});
   await proof.evaluate(a=>{
    const b=document.querySelector('[data-glass-dock]').getBoundingClientRect();
    const r=a.getBoundingClientRect();
    window.scrollTo({top:scrollY+r.top-b.top-5,behavior:'instant'});
    a.focus({preventScroll:true});
   });
   await proof.evaluate(a=>Promise.all([new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok))),document.fonts.ready]));
   assert.ok(await proof.evaluate(a=>a.getBoundingClientRect().bottom<=document.querySelector('[data-glass-dock]').getBoundingClientRect().top-5),
       'A focused link is clear of the dock at '+width);
   assert.equal(await proof.evaluate(a=>document.activeElement===a),true);
 }
 } finally {
   await touch.send('Emulation.setTouchEmulationEnabled',{enabled:false});
   await touch.detach();
 }
 console.log(JSON.stringify({mobileReading:true,viewports:3,explicitLinks:true,visibleKeyboardFocus:true}));
};
