'use strict';
const assert=require('node:assert/strict'),path=require('node:path');
module.exports=async function navigation(page,origin,output,Axe){
 const trigger=page.locator('.globalnav-menutrigger');
 const bar=page.locator('#globalheader');
 const focusIs=selector=>page.locator(selector).first().evaluate(a=>a===document.activeElement);
 const expanded=async name=>assert.equal(await bar.getAttribute('data-panel'),name);
 const visible=()=>page.evaluate(()=>{
   const r=document.activeElement.getBoundingClientRect();
   return r.top>=0&&r.left>=0&&r.right<=innerWidth+.5&&r.bottom<=innerHeight+.5&&r.height>0;
 });
 const audit=async name=>{
  if(!Axe)return;
  const scan=await new Axe({page}).include('#globalheader').withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
  assert.deepEqual(scan.violations.map(v=>[v.id,v.nodes.map(n=>n.target)]),[],name);
 };
 const snap=async name=>{
  if(output)await page.screenshot({path:path.join(output,name+'.png')});
 };
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.setViewportSize({width:1440,height:900});await page.goto(origin);
 const entry=page.locator('[data-category=work] a');
 await entry.hover();await page.locator('#nav-work').waitFor({state:'visible'});
 await expanded('work');await snap('work-list-wide');await audit('Wide menu');
 await page.locator('#nav-work a').first().hover();
 await expanded('work');
 await page.mouse.move(15,800);
 await page.locator('#nav-work').waitFor({state:'hidden'});
 await entry.focus();await page.keyboard.press('ArrowDown');
 assert.ok(await focusIs('#nav-work a'));await expanded('work');
 await page.keyboard.press('End');assert.ok(await visible());
 await page.keyboard.press('ArrowDown');assert.ok(await focusIs('#nav-work a'));
 await page.keyboard.press('Escape');await expanded('');
 assert.ok(await focusIs('[data-category=work] a'));
 await page.keyboard.press('ArrowRight');assert.ok(await focusIs('[data-category=award] a'));
 await page.keyboard.press('Space');await expanded('award');
 await page.keyboard.press('Escape');await expanded('');
 await page.locator('[data-category=journey] a').click();await page.waitForURL('**/experience/index.html');
 assert.equal(await page.locator('.footer-directory details[open]').count(),4);

 for(const [width,height] of [[320,568],[394,854],[768,1024],[568,320]]){
  await page.setViewportSize({width,height});await page.goto(origin);
  const y=await page.evaluate(()=>{scrollTo(0,600);return scrollY;});
  await trigger.press('Enter');await expanded('main');
  assert.ok(await focusIs('.globalnav-feature'));
  assert.equal(await page.locator('.globalnav-feature').first().textContent(),'电商知识付费');
  assert.equal(await page.locator('.globalnav-feature').first().evaluate(a=>a.hash),'#ecommerce');
  assert.equal(await page.locator('main[inert]').count(),1);
  assert.equal(await page.locator('.globalnav-item button:visible').count(),4);
  assert.ok(await page.locator('.globalnav-feature,.globalnav-item button').evaluateAll(bs=>bs.every(b=>b.offsetHeight>=44&&b.offsetWidth===innerWidth)));
  await page.keyboard.press('ArrowDown');await page.keyboard.press('ArrowDown');await page.keyboard.press('ArrowRight');await expanded('journey');
  assert.ok(await focusIs('#nav-journey a'));
  await page.keyboard.press('End');
  assert.ok(await visible(),'Last detail visible at '+width);
  await page.keyboard.press('ArrowLeft');
  assert.ok(await focusIs('[data-category=journey] button'));
  await page.keyboard.press('Escape');await expanded('');
  assert.ok(await focusIs('.globalnav-menutrigger'));
  assert.equal(await page.evaluate(()=>scrollY),y,'Menu keeps reading position');
  await trigger.click();await page.locator('[data-category=work] button').click();await expanded('work');
  if(width===394){await snap('work-list-phone');await audit('Mobile submenu');}
  await page.locator('.globalnav-return').click();await expanded('main');
  if(width===394){await snap('navigation-phone');await audit('Mobile menu');}
  await page.keyboard.press('Control+k');await expanded('');
  assert.ok(await focusIs('.sprite-form input'));
  await page.keyboard.press('Escape');await page.locator('#sprite-panel').waitFor({state:'hidden'});
  assert.ok(await focusIs('.globalnav-search'));
  const foot=page.locator('.footer-directory details');
  assert.equal(await page.locator('.footer-directory details[open]').count(),0);
  const instant=await foot.first().evaluate(e=>{
    const style=getComputedStyle(e,'::details-content');
    return !style.transitionDuration || style.transitionDuration.split(',').every(t=>parseFloat(t)===0);
  });
  assert.ok(instant,'No disclosure transition when reduced motion is requested');
  await foot.first().locator('summary').click();
  assert.deepEqual(await foot.first().locator('a:visible').evaluateAll(items=>items.map(a=>a.hash)),
   ['#ecommerce','#livestream','#internship','#printing','#store']);
  await foot.first().locator('summary').click();
  assert.equal(await page.locator('.footer-directory details[open]').count(),0);
 }
 await trigger.click();await page.locator('[data-category=journey] button').click();
 await page.setViewportSize({width:844,height:390});
 await page.waitForFunction(()=>document.querySelector('#globalheader').dataset.panel===''&&!document.querySelector('main').inert);
 assert.ok(await trigger.isHidden());
 assert.equal(await page.locator('.globalnav-link:visible').count(),4);
 assert.equal(await page.locator('html[data-menu]').count(),0);
 await page.setViewportSize({width:390,height:844});
 await trigger.click();await page.locator('[data-category=work] button').click();
 await page.locator('#nav-work a').first().click();await page.waitForURL('**/projects/index.html');
 assert.ok(await page.locator('.chapternav').isVisible());
};
