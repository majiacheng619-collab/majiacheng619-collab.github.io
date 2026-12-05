/* Language switch, case evidence and contact all work without scripts. */
const assert = require('node:assert/strict');

module.exports = async (page, origin, resume) => {
 await page.setViewportSize({width:360,height:800});
 await page.goto(origin);
 const english = page.getByRole('link',{name:'English',exact:true});
 const box = await english.boundingBox();
 assert.ok(box.height>=44&&box.y<680,'English link fits in the initial mobile view');
 const started=[];
 await page.route('**/*',r=>{started.push(new URL(r.request().url()).pathname);return r.continue();});
 const enRequest=page.waitForResponse(r=>new URL(r.url()).pathname==='/en/');
 await english.press('Enter');
 const en=await enRequest;
 await page.waitForLoadState('load');
 assert.equal(en.status(),200);
 assert.ok((await en.body()).length<15*1024);
 assert.deepEqual(started,['/en/']);
 assert.equal(await page.locator('html').getAttribute('lang'),'en');
 assert.equal(await page.getByRole('heading',{name:'Jiacheng Ma',exact:true}).count(),1);
 assert.equal(await page.locator('article h3').count(),3);
 assert.equal(await page.locator('main details').count(),6);
 assert.equal(await page.getByRole('link',{name:'Download résumé (Chinese PDF)'}).getAttribute('href'),'../'+resume.file);
 assert.match(await page.getByRole('link',{name:'Email me'}).getAttribute('href'),/^mailto:/);
 await page.getByRole('link',{name:'Experience',exact:true}).press('Enter');
 await page.locator('summary').filter({hasText:'Livestream production'}).press('Enter');
 const evidence=page.getByRole('link',{name:'Open award certificate (Chinese)'});
 const photo=page.waitForResponse(r=>r.url().endsWith('/honor/live-honor-2026.jpeg'));
 await evidence.press('Enter');
 assert.equal((await photo).headers()['content-type'],'image/jpeg');
 await page.goBack();
 for(const width of [320,393,430,768,1440]){
  await page.setViewportSize({width,height:852});
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'No English horizontal overflow at '+width);
 }
 await page.getByRole('link',{name:'中文文字版'}).press('Enter');
 await page.waitForURL('**/text/');
 await page.getByRole('link',{name:'English',exact:true}).press('Enter');
 await page.waitForURL('**/en/');
 await page.getByRole('link',{name:'中文完整版'}).press('Enter');
 await page.waitForURL(origin+'/');
};
