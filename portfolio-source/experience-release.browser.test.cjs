/* One release pass: current portfolio content, destinations, input and layout. */
'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const root=path.resolve(process.argv[2]||'_site');
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.jpeg':'image/jpeg','.svg':'image/svg+xml','.pdf':'application/pdf','.mp4':'video/mp4','.webm':'video/webm'};
const server=http.createServer((req,res)=>{
 let file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://local').pathname));
 if(file!==root&&!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
 if(fs.existsSync(file)&&fs.statSync(file).isDirectory())file=path.join(file,'index.html');
 if(!fs.existsSync(file)){res.writeHead(404).end();return;}
 const size=fs.statSync(file).size;
 res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');
 res.setHeader('Accept-Ranges','bytes');
 // Browser media checks use real seek requests, including tail ranges.
 const m=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range||'');
 let start=0,end=size-1;
 if(m&&(m[1]||m[2])){
  start=m[1]?Number(m[1]):Math.max(0,size-Number(m[2]));
  if(m[1]&&m[2])end=Math.min(end,Number(m[2]));
  if(start>end){res.writeHead(416,{'Content-Range':'bytes */'+size}).end();return;}
  res.statusCode=206;res.setHeader('Content-Range','bytes '+start+'-'+end+'/'+size);
 }
 res.setHeader('Content-Length',end-start+1);
 if(req.method==='HEAD'||!size){res.end();return;}
 const stream=fs.createReadStream(file,{start,end});
 res.on('close',()=>stream.destroy());
 stream.on('error',e=>res.destroy(e));
 stream.pipe(res);
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 let browser;
 try{
 let args=['--no-sandbox','--enable-unsafe-swiftshader'];
 if(process.env.CHROME_HELPER){
  const {default:c}=await import(process.env.CHROME_HELPER);
  // The single-process CI build routes page composition and WebGL through
  // the same emulated GPU. Separate page compositing so a rotated surface
  // cannot stall frames. WebGL, native motion and the video checks stay on.
  args=[...c.args];
  if(args.includes('--use-angle=swiftshader') && args.includes('--single-process'))args.push('--disable-gpu-compositing');
 }
 browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args,headless:true});
 const origin='http://127.0.0.1:'+server.address().port;
 const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce',serviceWorkers:'block'});
 const external=[],errors=[],missing=[];
 await context.route('**/*',route=>{
  const url=new URL(route.request().url());
  if(url.origin===origin||['data:','blob:'].includes(url.protocol))return route.continue();
  external.push(url.href);return route.abort();
 });
 const Axe=process.env.AUDIT_ACCESSIBILITY==='1'?require('@axe-core/playwright').default:null;
 const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
 page.on('response',r=>{if(r.status()>=400)missing.push(r.url());});
 const routes=['','projects/','projects/mad-water/','projects/mad-water/screens/','water-world/brief.html','experience/','projects/sprout-patrol/','poster/','honor/','contact/'];
 const screenshot=process.env.AUDIT_OUTPUT;if(screenshot)fs.mkdirSync(screenshot,{recursive:true});
 const scope=process.env.AUDIT_SCOPE||'all';
 const {resume}=JSON.parse(fs.readFileSync(path.join(root,'release.json'),'utf8'));
 const digest=file=>require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(root,file))).digest('hex');
 assert.equal(digest(resume.file),resume.sha256,'Fingerprint download is the current resume');
 assert.equal(digest('resume.pdf'),resume.sha256,'Stable download alias is the same current resume');

 const selected=new Set(scope.split(','));
 const run=name=>selected.has('all')||selected.has(name);
 const section=async(name,fn)=>{
  if(!run(name))return;
  console.log('Review',name);
  const start=Date.now();
  await fn();
  assert.deepEqual(errors,[],name+' browser errors');
  assert.deepEqual(missing,[],name+' missing assets');
  assert.deepEqual(external,[],name+' remote dependencies');
  console.log('Done',name,Math.round((Date.now()-start)/1000)+'s');
 };
 await section('layout',()=>require('./layout.audit.cjs')(page,origin,screenshot,routes,resume,Axe));
 await section('introductions',()=>require('./introductions.audit.cjs')(page,origin,screenshot,resume,Axe));
 await section('navigation',()=>require('./navigation.audit.cjs')(page,origin,screenshot,Axe));
 await section('products',()=>require('./product.audit.cjs')(page,origin,screenshot));
 await section('search-entry',async()=>{
  for (const width of [320,393,768,1024,1440]){
   await page.setViewportSize({width,height:844});await page.goto(origin);
   assert.equal(await page.locator('.sprite-launcher,.sprite-pin,.sprite-creature,[data-dragging]').count(),0);
   await page.locator('.globalnav-search').click();
   assert.equal(await page.locator('.sprite-quick a').first().evaluate(a=>a.hash),'#ecommerce');
   await page.locator('.sprite-close').click();
   await page.locator('.sprite-panel').waitFor({state:'hidden'});
   assert.ok(await page.locator('.globalnav-search').evaluate(a=>document.activeElement===a));
  }
 });
 await section('cleanup',async()=>{
  await page.setViewportSize({width:390,height:844});
  for(const [old,anchor] of [['service-work','ecommerce'],['campus-work','printing']]){
   await page.goto(origin+'/projects/index.html#'+old);
   await page.waitForURL('**/experience/index.html#'+anchor);
   assert.equal(await page.locator('#'+anchor).count(),1,'Saved business links reach their complete case');
  }
  await page.goto(origin+'/contact/');
  await context.grantPermissions(['clipboard-read','clipboard-write'],{origin});
  for(const value of ['19870043434@163.com','19870043434']){
   const copy=page.locator('[data-copy-value="'+value+'"]');await copy.click();
   await page.waitForFunction(value=>navigator.clipboard.readText().then(text=>text===value),value);
   assert.equal(await copy.textContent(),'已复制');
  }
  for(const [route,selector,destination] of [
    ['experience/','#livestream','/experience/index.html#livestream'],
    ['projects/','#water-world','/projects/mad-water/index.html'],
    ['projects/','#field-work','/poster/index.html']
  ]){
    await page.goto(origin+'/'+route+'?from=review');
    const copy=page.locator(selector+' [data-copy-link]');
    await copy.click();
    await page.waitForFunction(url=>navigator.clipboard.readText().then(v=>v===url),origin+destination);
  }
  await context.clearPermissions();

  await page.goto(origin+'/projects/?from=outside');
  await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:undefined,configurable:true}));
  await page.locator('#course-work [data-copy-link]').click();
  const manual=page.locator('#course-work .case-permalink input');
  assert.equal(await manual.inputValue(),origin+'/experience/index.html#ecommerce');
  assert.ok(await manual.evaluate(f=>document.activeElement===f&&f.selectionEnd===f.value.length));
 });
 await section('career',async()=>{
  for(const [width,height] of [[360,800],[768,1024],[1440,900]]){
   await page.setViewportSize({width,height});await page.goto(origin);
   const homeEntry=page.locator('#profile a[href$="#roles"]');
   await homeEntry.focus();await homeEntry.press('Enter');
   await page.waitForURL('**/experience/index.html#roles');
   const paths=page.locator('.case-jump');
   assert.equal(await paths.count(),1);
   assert.equal(await page.locator('.career-path').count(),0);
   assert.equal(await paths.locator('a').first().getAttribute('href'),'#ecommerce');
   assert.equal(await paths.locator('a').count(),6);
   assert.ok(await paths.locator('a').evaluateAll(links=>links.every(a=>a.offsetHeight>=44&&document.getElementById(a.hash.slice(1)))));
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   if(screenshot&&width!==768)await page.locator('#roles').screenshot({path:path.join(screenshot,'career-'+width+'.png')});
   const openProduct=paths.getByRole('link',{name:/网页游戏策划/});
   await openProduct.focus();await openProduct.press('Enter');await page.waitForURL('**/experience/index.html#digital-work');
   assert.equal(await page.locator(':target').getAttribute('id'),'digital-work');
   // Fragment navigation updates the URL before the browser dispatches
   // hashchange. Check the actual reading position when focus has arrived.
   const heading=page.locator('#digital-work:target h2:focus');
   await heading.waitFor({state:'visible',timeout:3000});
   assert.equal(await page.locator(':target').evaluate(n=>n.contains(document.activeElement)),true);
   assert.equal(await heading.evaluate(n=>getComputedStyle(n).outlineStyle),'none');
   assert.equal(await page.locator('#digital-work').evaluate(n=>getComputedStyle(n).outlineStyle),'none');
   await page.keyboard.press('Tab');
   assert.ok(await page.locator('#digital-work summary').evaluate(n=>
     document.activeElement===n && n.matches(':focus-visible') && getComputedStyle(n).outlineStyle!=='none'
   ),'Tab moves to the first action following the heading, with a visible focus ring');
   await page.locator('#digital-work summary').click();
   assert.ok(await page.locator('#digital-work details').evaluate(el=>el.open && el.textContent.includes('12.5 公斤')));
   assert.deepEqual(await page.locator('#digital-work .case-evidence a').evaluateAll(as=>as.map(a=>a.pathname)),['/water-world/','/game/index.html']);
   await paths.getByRole('link',{name:/直播运营/}).click();
   await page.getByRole('link',{name:'查看荣誉凭证',exact:true}).click();
   await page.waitForURL('**/honor/index.html#livestream-honor');
   assert.equal(await page.locator(':target').getAttribute('id'),'livestream-honor');
   await page.getByRole('link',{name:'回到直播运营经历',exact:true}).click();
   await page.waitForURL('**/experience/index.html#livestream');
   await paths.getByRole('link',{name:/面包挑战/}).click();
   await page.locator('#field .case-link').click();
   await page.waitForURL('**/poster/view.html');
   assert.equal(await page.locator('figure img').count(),1);
  }

 });
 await section('first-work',async()=>{
  await page.setViewportSize({width:393,height:852});await page.goto(origin);
  await page.locator('#field-work .primary').press('Enter');await page.waitForURL('**/poster/index.html');
  await page.goBack();await page.waitForURL(origin+'/');
  await page.locator('#water-world .water-more').click();await page.waitForURL('**/projects/mad-water/index.html');
  await page.locator('.work-return-link').click();await page.waitForURL('**/projects/index.html#water-world');
  assert.equal(await page.locator(':target').getAttribute('id'),'water-world');
  const artwork=page.locator('#selected-work img');
  const photo=await artwork.evaluate(async image=>{await image.decode();return image.currentSrc;});
  assert.match(photo,/story-sprouts[.]/);
  assert.ok(await artwork.evaluate(img=>img.naturalWidth>=900&&img.getBoundingClientRect().width>200));
  await page.locator('#selected-work .buy').click();
  await page.waitForURL('**/game/index.html');
  assert.ok((await page.locator('h1').allTextContents()).some(text=>text.includes('萌芽保卫队')));

 });
 await section('large-text',async()=>{
  // Double actual label sizes at a narrow CSS viewport, irrespective of the
  // host test browser's text-only zoom settings.
  await page.setViewportSize({width:320,height:800});
  for(const [route,selector] of [['','#water-world .tile-ctas a'],['contact/','main h1']]){
   await page.goto(origin+'/'+route);
   const fit=await page.locator(selector).evaluateAll(elements=>{
    const sizes=elements.map(el=>parseFloat(getComputedStyle(el).fontSize));
    elements.forEach((el,i)=>{el.style.fontSize=2*sizes[i]+'px';});
    const labels=elements.map(el=>{
     const box=el.getBoundingClientRect(),range=document.createRange();
     range.selectNodeContents(el);
     return [...range.getClientRects()].every(r=>r.left>=box.left-1&&r.right<=box.right+1&&(el.tagName!=='A'||r.top>=box.top-1&&r.bottom<=box.bottom+1));
    });
    return {labels,overflow:document.documentElement.scrollWidth>innerWidth+1};
   });
   assert.ok(fit.labels.length>0&&fit.labels.every(Boolean)&&!fit.overflow,'Large text stays inside '+(route||'homepage actions')+JSON.stringify(fit));
  }
  await page.goto(origin+'/');
  await page.locator('#water-world .tile-ctas a').evaluateAll(nodes=>nodes.forEach(n=>n.style.fontSize='28px'));

  await page.locator('#water-world .water-more').press('Enter');
  await page.waitForURL('**/projects/mad-water/index.html');
 });
 await section('reading',()=>require('./mobile-reading.audit.cjs')(page,origin));
 await section('text',async()=>{
  if(Axe)for(const edition of ['poster/view.html']){
   await page.goto(origin+'/'+edition);
   const audit=await new Axe({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();
   assert.deepEqual(audit.violations.map(v=>v.id),[],edition+' edition accessibility');
  }
  await page.goto(origin+'/game/');
  await page.locator('[data-level="0"]').waitFor();
  assert.equal(await page.locator('html').getAttribute('lang'),'zh-CN');
  assert.equal(await page.locator('[data-level]').count(),20);
  await page.locator('[data-level="0"]').click();
  await page.locator('[data-action="start"]').click();
  await page.locator('#tutorial-tip').waitFor({state:'visible'});
  await page.waitForSelector('#garden[data-renderer="webgl2"]');

 });
 await section('controls',()=>require('./motion.audit.cjs')(page,origin,screenshot));
 await section('film',()=>require('./film.audit.cjs')(browser,origin,screenshot));
 await section('family',()=>require('./family.audit.cjs')(page,origin,screenshot));
 await section('gallery',()=>require('./editorial-gallery.audit.cjs')(page,origin,screenshot));
 let fallback;
 await section('search',async()=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.setViewportSize({width:390,height:844});await page.goto(origin);
 const launcher=page.locator('.globalnav-search'),input=page.locator('.sprite-form input');
 await page.keyboard.press('Control+k');await input.waitFor({state:'visible'});
 assert.equal(await input.evaluate(e=>e===document.activeElement),true);
 for(const query of ['学历','那什么时候毕业？','学费是多少','宿舍打印店','电商累计净利润','直播曝光']){
  await input.fill(query);await input.press('Enter');await page.locator('.sprite-answer').waitFor();
  const links=await page.locator('.sprite-answer a').evaluateAll(nodes=>nodes.map(a=>a.href));
  assert.equal(new Set(links).size,links.length,'No repeated destination in a search answer');
  assert.equal(await page.locator('.sprite-sources details').count(),0);
 }
 {
  for(const [query,dest] of [
   ['狂疯水世界游戏在哪？','/water-world/index.html'],
   ['电商知识付费','/experience/index.html#ecommerce'],
   ['AI 产品','/experience/index.html#roles'],
   ['销售','/experience/index.html#roles'],
   ['云端 Agent','/experience/index.html#internship'],
   ['测试凭证','/experience/index.html#internship'],
   ['Claude Code','/experience/index.html#skills'],
   ['我想看海报原图','/poster/view.html'],
   ['直播荣誉凭证在哪？','/honor/index.html#livestream-honor'],
   ['萌芽保卫队你具体负责什么？','/projects/sprout-patrol/index.html#overview'],
  ]){
   await input.fill(query);await input.press('Enter');
   const proof=page.locator('.sprite-answer-source').first();
   await proof.waitFor({state:'visible'});
   const href=new URL(await proof.getAttribute('href'),page.url());
   assert.equal(href.pathname+href.hash,dest);
  }
  await input.fill('面包挑战海报原件在哪？');await input.press('Enter');
  await page.locator('.sprite-answer-source').first().press('Enter');
  await page.waitForURL('**/poster/view.html');
  assert.equal(await page.getByRole('link',{name:'打开海报原件（PNG）',exact:true}).count(),1);
  assert.equal(await page.locator('dialog,[role=dialog],.sprite-launcher:visible').count(),0,'Evidence has no visible overlays');
  await page.goto(origin);await launcher.click();
 }
 await input.fill('不存在zzzzzz');await input.press('Enter');await page.locator('.sprite-empty').waitFor();
 await page.locator('[data-sprite-clear-input]').click();assert.equal(await input.inputValue(),'');
 await page.keyboard.press('Escape');await page.waitForFunction(()=>document.querySelector('#sprite-panel').hidden);
 assert.equal(await launcher.evaluate(e=>e===document.activeElement),true);
 await launcher.click();await input.fill('学历');await input.press('Enter');await page.locator('.sprite-answer-source').first().click();
 await page.waitForURL('**/experience/index.html#education');
 await page.waitForFunction(()=>document.querySelector('#sprite-panel').hidden);
 assert.equal(await page.locator('#education').count(),1);
 await launcher.click();await input.fill('下载简历');await input.press('Enter');await page.locator('.sprite-resume').waitFor();
 assert.ok((await page.locator('.sprite-resume').getAttribute('href')).endsWith('/'+resume.file),'Search and the page agree on the current resume');
 await page.keyboard.press('Escape');
 if(Axe){await launcher.click();await input.fill('学历');await input.press('Enter');await page.locator('.sprite-answer').waitFor();const audit=await new Axe({page}).include('#sprite-panel').withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();assert.deepEqual(audit.violations.map(v=>v.id),[],'Search accessibility');await page.keyboard.press('Escape');}
 assert.deepEqual(external,[],'Portfolio makes no external or AI service requests');
 assert.deepEqual(missing,[]);assert.deepEqual(errors,[]);
 const noJS=await browser.newContext({javaScriptEnabled:false,serviceWorkers:'block',viewport:{width:390,height:844}});
 fallback=await noJS.newPage();await fallback.goto(origin);

 assert.equal(await fallback.locator('.section-hero .tile-wrapper:visible').count(),3);
 assert.equal(await fallback.locator('.section-promo .tile-wrapper:visible').count(),4);
 assert.equal(await fallback.locator('.globalnav-search:visible,.sprite-launcher:visible').count(),0);
 assert.equal(await fallback.locator('.globalnav-list a:visible').count(),4);
 assert.equal(await fallback.locator('.practice-link').count(),4);
 assert.equal(await fallback.locator('#profile img').isVisible(),true);
 assert.equal(await fallback.locator('.scene-gallery [data-slide]').count(),0);
 assert.equal(await fallback.locator('.strip-frame').count(),0);
 for (const [route,id,count] of [['sprout-patrol','mechanism',3],['mad-water','fleet',4]]){
  await fallback.goto(origin+'/projects/'+route+'/');
  assert.equal(await fallback.locator('#'+id+' [data-pane]:visible').count(),count);
  assert.ok(await fallback.locator('#'+id+' img').first().evaluate(img=>img.decode().then(()=>img.naturalWidth>100)));
 }
 // Printing excludes the search without clearing an in-progress query.
 await page.goto(origin);await launcher.click();await input.fill('学历');await input.press('Enter');
 await page.locator('.sprite-answer').waitFor();
 await page.emulateMedia({media:'print'});
 assert.equal(await page.locator('[data-sprite]').isVisible(),false,'Search stays out of print and PDF output');
 assert.equal(await page.locator('main').isVisible(),true);
 assert.equal(await page.locator('.section-hero .tile-wrapper:visible').count(),3,'Printed work previews remain readable');
 await page.emulateMedia({media:'screen'});
 assert.equal(await page.locator('#sprite-panel').isVisible(),true,'Returning from print preserves the open search');
 assert.equal(await input.inputValue(),'学历');
 await page.keyboard.press('Escape');

 });
 assert.deepEqual(external,[]);assert.deepEqual(missing,[]);assert.deepEqual(errors,[]);
 if(run('text')){
  // Reuse the no-script tab. The single-process CI browser tears down all
  // contexts together in finally, after the image response has finished.
  const textPage=fallback||await browser.newPage({javaScriptEnabled:false,serviceWorkers:'block'});
  await textPage.goto(origin+'/poster/view.html');
  await textPage.locator('figure img').evaluate(img=>img.decode());
  const image=textPage.waitForResponse(r=>new URL(r.url()).pathname==='/poster/poster.png');
  await textPage.getByRole('link',{name:'打开海报原件（PNG）',exact:true}).press('Enter');
  const original=await image;
  assert.equal(original.headers()['content-type'],'image/png');
  assert.equal(await original.finished(),null);
  assert.equal(require('node:crypto').createHash('sha256').update(await original.body()).digest('hex'),digest('poster/poster.png'));
 }

 await section('harbor',()=>require('./water-world.audit.cjs')(browser,origin,screenshot));
 console.log(JSON.stringify({ok:true,scope,routes:run('layout')?routes.length:undefined,controls:run('controls'),localSearch:run('search')}));
 }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
