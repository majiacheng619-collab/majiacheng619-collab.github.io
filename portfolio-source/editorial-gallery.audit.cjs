/* Verify that the works gallery leads to live projects and real evidence. */
'use strict';
const assert=require('node:assert/strict'),path=require('node:path');

module.exports=async function auditGallery(page,origin,output){
 await page.emulateMedia({reducedMotion:'reduce'});
 for(const width of [320,390,768,1440]){
  await page.setViewportSize({width,height:900});
  await page.goto(origin+'/projects/');
  assert.equal(await page.locator('.work-card').count(),3);
  assert.equal(await page.locator('.theme-art,.detail-number,.project-collection').count(),0);
  assert.equal(await page.locator('main img[src*="poster-preview"]').count(),1,'The derived preview is visible without opening the original');
  assert.ok(await page.getByRole('link',{name:'打开海报原件'}).getAttribute('href').then(h=>h.endsWith('/poster.png')));
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Gallery fits '+width);

  const material=await page.locator('.story-card-field .button.primary').evaluate(el=>({color:getComputedStyle(el).backgroundColor,backdrop:getComputedStyle(el).backdropFilter}));
  assert.equal(material.color,'rgba(0, 0, 0, 0)');
  assert.ok(material.backdrop.includes('blur'),'Actions use the clear material');
  const game=page.locator('#selected-work .work-art').getByRole('img',{name:'萌芽保卫队实际游戏画面'});
  await game.scrollIntoViewIfNeeded();
  assert.ok(await game.evaluate(async img=>{await img.decode();return img.naturalWidth>=1000;}),'The game preview uses its real screen capture');
  assert.equal(await page.locator('.story-role').count(),3);
  if(output&&(width===390||width===1440))await page.screenshot({path:path.join(output,'gallery-'+width+'.png'),fullPage:true});
 }
 for(const width of [390,1440]){
  await page.setViewportSize({width,height:844});
  for(const [route,anchor] of [['projects/sprout-patrol/','selected-work'],['ice/','ice-cathedral'],['poster/','field-work']]){
   await page.goto(origin+'/'+route);
   const guide=page.locator('.story-guide');
   const jumps=await guide.locator('a').evaluateAll(links=>links.filter(a=>a.getAttribute('href').startsWith('#')).map(a=>[a.textContent,document.getElementById(a.hash.slice(1))!==null]));
   assert.ok(jumps.length>=2 && jumps.every(([,ok])=>ok),'Detail shortcuts resolve to original proof or controls');
   const back=page.getByRole('link',{name:'返回作品台',exact:true});
   const rect=await back.boundingBox();
   assert.ok(rect && rect.height>=44 && rect.x>=0 && rect.x+rect.width<=width);
   await back.focus();
   await Promise.all([page.waitForURL('**/projects/index.html#'+anchor),page.keyboard.press('Enter')]);
   const card=page.locator(':target');
   assert.equal(await card.getAttribute('id'),anchor);
   assert.equal(await card.evaluate(node=>document.activeElement===node),true);
  }
 }
 assert.equal((await page.request.get(origin+'/projects/ai-content/')).status(),404,'The retired works route is out of the release');
 await page.setViewportSize({width:390,height:844});
 await page.goto(origin+'/poster/');
 const disclosure=page.locator('.proof-disclosure'),poster=disclosure.locator('img');
 assert.equal(await poster.isVisible(),false,'Original material is secondary evidence');
 await disclosure.locator('summary').click();
 assert.equal(await poster.isVisible(),true);
 await disclosure.locator('a').click();
 const dialog=page.locator('#image-dialog');
 const close=dialog.getByRole('button',{name:'关闭大图'});
 assert.equal(await dialog.getAttribute('open'),'');
 const position=await close.evaluate(button=>({
  inside:button.getBoundingClientRect().top>=button.closest('dialog').getBoundingClientRect().top,
  absolute:getComputedStyle(button).position==='absolute',
  size:button.offsetWidth,
 }));
 assert.ok(position.inside&&position.absolute&&position.size>=44,'The full-size image has a reachable close control');
 await close.click();
 assert.equal(await dialog.isVisible(),false);
 assert.equal(await disclosure.locator('a').evaluate(el=>document.activeElement===el),true);

 await page.goto(origin+'/');
 await page.locator('[data-studio-tab="field"]').click();
 assert.equal(await page.locator('[data-studio-panel="field"] img').isVisible(),true);
 await page.getByRole('link',{name:'查看现场海报',exact:true}).press('Enter');
 await page.waitForURL('**/poster/view.html');
 const preview=page.locator('figure img');
 await preview.evaluate(i=>i.decode());
 assert.ok((await preview.getAttribute('src')).includes('poster-preview.'));
 const original=page.getByRole('link',{name:'打开海报原件（PNG）',exact:true});
 assert.equal(new URL(await original.getAttribute('href'),page.url()).pathname,'/poster/poster.png');
 await page.getByRole('link',{name:'返回面包挑战作品卡',exact:true}).press('Enter');
 await page.waitForURL('**/projects/index.html#field-work');
 assert.equal(await page.locator(':target').getAttribute('id'),'field-work');
 await page.goto(origin+'/');await page.locator('[data-studio-tab="field"]').click();
 await Promise.all([page.waitForURL('**/poster/index.html'),page.getByRole('link',{name:'查看活动案例',exact:true}).click()]);

 await page.goto(origin+'/');
 await page.locator('[data-studio-tab="ice"]').click();
 await Promise.all([page.waitForURL('**/ice/index.html'),page.getByRole('link',{name:'进入实时场景',exact:true}).click()]);

 await page.emulateMedia({reducedMotion:'no-preference'});
 await page.setViewportSize({width:1440,height:900});
 await page.goto(origin+'/projects/');
 const art=page.locator('#selected-work .work-art');
 await art.scrollIntoViewIfNeeded();
 const b=await art.boundingBox();
 await page.mouse.move(b.x+b.width*.8,b.y+b.height*.6);
 await page.waitForFunction(()=>parseFloat(document.querySelector('#selected-work .work-art').style.getPropertyValue('--gallery-ry'))>.1);
 await page.emulateMedia({reducedMotion:'reduce'});
 assert.equal(await art.evaluate(el=>getComputedStyle(el).transform),'none','Reduced motion clears the artwork tilt');
 console.log(JSON.stringify({editorialGallery:true,viewports:4,originalEvidence:true,artMotion:true}));
};
