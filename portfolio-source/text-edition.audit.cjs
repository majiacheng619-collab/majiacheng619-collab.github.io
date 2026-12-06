/* A complete no-script reading and evidence path, with a hard network budget. */
const assert = require('node:assert/strict');

module.exports = async function auditTextEdition(page, origin, resume) {
  await page.setViewportSize({width:360,height:800});
  await page.goto(origin);
  const entry = page.getByRole('link',{name:'文字版 · 适合慢网'});
  assert.ok((await entry.boundingBox()).height >= 44);
  assert.ok((await entry.boundingBox()).y < 680, 'Visible in the first mobile screen');
  const requests = [];
  await page.route('**/*',route => {
   requests.push(new URL(route.request().url()).pathname);
   return route.continue();
  });
  const responsePromise = page.waitForResponse(r=>new URL(r.url()).pathname==='/text/index.html');
  await entry.press('Enter');
  const response = await responsePromise;
  await page.waitForLoadState('load');
  assert.equal(response.status(),200);
  assert.ok((await response.body()).length<15*1024,'Initial standalone document stays under 15 KiB uncompressed');
  assert.deepEqual(requests,['/text/index.html'],'No network dependencies before choosing evidence');
  assert.equal(await page.getByRole('heading',{level:1,name:'马嘉程'}).count(),1);
  assert.equal(await page.locator('#works + article').count(),1);
  assert.equal(await page.locator('article h3').count(),3);
  assert.equal(await page.locator('details').count(),6);
  const roles=page.getByRole('link',{name:'实践经历'});
  await roles.press('Enter');
  await page.waitForURL('**/text/index.html#experience');
  await page.locator('summary').filter({hasText:'直播内容运营'}).press('Enter');
  const proof=page.getByRole('link',{name:'查看荣誉凭证原图'});
  assert.equal(await proof.isVisible(),true);
  assert.deepEqual(requests,['/text/index.html'],'Expanding experience requires no network request');
  const proofResponse=page.waitForResponse(r=>r.url().endsWith('/honor/live-honor-2026.jpeg'));
  await proof.press('Enter');
  assert.equal((await proofResponse).headers()['content-type'],'image/jpeg');
  await page.goBack();
  const pdf=page.getByRole('link',{name:'下载简历（PDF）'});
  assert.equal(new URL(await pdf.getAttribute('href'),page.url()).pathname,'/'+resume.file);
  const downloadEvent=page.waitForEvent('download');
  await pdf.press('Enter');
  assert.equal((await downloadEvent).suggestedFilename(),'马嘉程_个人简历.pdf');
  assert.equal(await page.getByRole('link',{name:'发邮件联系'}).getAttribute('href').then(x=>x.startsWith('mailto:')),true);
  for(const width of [320,393,430,768,1440]){
   await page.setViewportSize({width,height:852});
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'No horizontal scrolling at '+width);
  }
  await page.getByRole('link',{name:'返回完整版'}).press('Enter');
  await page.waitForURL(origin+'/');
  const media=[];
  page.on('request',req=>{media.push(new URL(req.url()).pathname);});
  await page.getByRole('link',{name:'查看现场海报',exact:true}).press('Enter');
  await page.waitForURL('**/poster/view.html');
  await page.locator('figure img').evaluate(img=>img.decode());
  assert.ok(media.some(path=>path.includes('poster-preview.')));
  assert.ok(!media.includes('/poster/poster.png'),'Original stays unloaded until explicitly requested');
  const proofImage=page.waitForResponse(r=>r.url().endsWith('/poster/poster.png'));
  await page.getByRole('link',{name:'打开海报原件（PNG）',exact:true}).press('Enter');
  assert.equal((await proofImage).headers()['content-type'],'image/png');
  await page.waitForURL('**/poster/poster.png');
  await page.goBack();
  await page.getByRole('link',{name:'返回面包挑战作品卡',exact:true}).press('Enter');
  await page.waitForURL('**/projects/index.html#field-work');
};
