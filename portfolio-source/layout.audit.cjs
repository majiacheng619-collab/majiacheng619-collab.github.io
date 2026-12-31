/* Breakpoints for page chrome, the editorial grid and the product art vary independently. */
'use strict';
const assert=require('node:assert/strict'),path=require('node:path');
const tap='https://www.taptap.cn/app/1181611?utm_medium=&utm_source=copy&share_id=';

module.exports=async function layout(page,origin,output,routes,resume,Axe){
 async function screenshot(name) {
  if(!output)return;
  await page.evaluate(async()=>{
    await document.fonts.ready;
    await Promise.all([...document.images].filter(i=>i.loading!=='lazy').map(i=>i.decode()));
  });
  await page.screenshot({path:path.join(output,name+'.png')});
 }
 const hit=async selector=>{
  const link=page.locator(selector);
  await link.evaluate(a=>a.scrollIntoView({behavior:'instant',block:'center'}));
  const valid=await link.evaluate(a=>{
   const b=a.getBoundingClientRect(),x=b.left+b.width/2,y=b.top+b.height/2;
   return b.left>=0 && b.right<=innerWidth+1 && b.width>=44 &&
    [0,21,-21].every(d=>document.elementFromPoint(x,y+d)?.closest('a')===a);
  });
  assert.ok(valid,'A real 44px target for '+selector+' in '+page.url()+' at '+page.viewportSize().width);
 };
 const metrics=async(width,height)=>{
  const small=width<=734,compact=width<=833,medium=width<=1068;
  if(process.env.AUDIT_DEBUG)console.log("Breakpoint",width,height);
  await page.setViewportSize({width,height});
  // Wait for the browser's matchMedia change event after crossing 833px.
  await page.waitForFunction(small=>document.querySelector('.globalnav-menutrigger').hidden!==small,compact);
  const value=await page.evaluate(()=>{
   const elt=s=>document.querySelector(s);
   const rect=s=>elt(s).getBoundingClientRect();
   const first=rect('.section-hero .tile-wrapper'),next=rect('#practice-live');
   const actions=[...document.querySelectorAll('#water-world .tile-ctas a')];
   const cards=Array.from(document.querySelectorAll('.section-promo .tile-wrapper'),el=>{
    const rect=el.getBoundingClientRect(),a=el.querySelector('.primary').getBoundingClientRect();
    return {x:rect.left,y:rect.top,w:rect.width,h:rect.height,inset:rect.bottom-a.bottom};
   });
   // A user font override must also increase the line box for Chinese glyphs.
   const proportional=['.tile-headline','.tile-subhead','.tile-ctas .button'].every(selector=>{
    const node=elt('#practice-commerce '+selector),measure=()=>parseFloat(getComputedStyle(node).lineHeight);
    const initial=measure(),size=parseFloat(getComputedStyle(node).fontSize);
    const probe=node.cloneNode(true);
    probe.removeAttribute('id');
    probe.style.cssText='position:absolute;visibility:hidden;font-size:'+size*1.25+'px';
    node.after(probe);
    const enlarged=parseFloat(getComputedStyle(probe).lineHeight);
    probe.remove();
    return Math.abs(enlarged-initial*1.25)<.02;
   });
   return {proportional,nav:rect('#globalnav').height,compact:elt('.globalnav-menutrigger').offsetHeight>0,
    ribbon:!!elt('.section-ribbon'),hero:first.height,leading:first.top,gap:next.top-first.bottom,
    stack:rect('.section-hero').height,heading:rect('#practice-commerce h2').top-first.top,
    title:rect('#practice-commerce h2').height,
    subtitle:rect('#practice-commerce .tile-subhead').height,
    ctas:rect('#practice-commerce .tile-ctas').top-rect('#practice-commerce .tile-subhead').bottom,
    ctaCount:document.querySelectorAll('#practice-commerce .tile-ctas a').length,
    type:parseFloat(getComputedStyle(elt('#water-world h2')).fontSize),
    actions:actions.map(a=>a.getBoundingClientRect().top),button:actions[0].offsetHeight,cards,
    overflow:document.documentElement.scrollWidth>innerWidth+1};
  });
  const nav=compact?48:44,hero=small?500:medium?(height>=734?650:570):(height>=776?692:580);
  const tag=width+'×'+height;
  assert.deepEqual([value.nav,value.compact,value.ribbon,value.leading,value.hero,value.gap,value.type,value.button,value.overflow],
    [nav,compact,false,nav,hero,12,small?32:medium?48:56,small?36:44,false],tag);
  assert.deepEqual([value.heading,value.title,value.subtitle,value.ctas,value.ctaCount],
    [small?39:medium?(height>=734?61:53):(height>=776?56:48),small?36:medium?52:60,small?26:medium?31:35,small?11:medium?16:17,2],tag+' hero spacing');
  assert.ok(value.proportional,'Text enlargement must preserve line spacing at '+tag);
  assert.equal(value.stack,3*hero+2*12,'Exactly two 12px gaps in the hero stack at '+tag);
  assert.equal(value.actions.length,2);
  assert.equal(value.actions[0],value.actions[1],tag+' primary actions share a row');
  assert.equal(value.cards.length,4);
  const [a,b,c,d]=value.cards;
  for (const card of value.cards) {
   assert.ok(Math.abs(card.w-a.w)<1 && Math.abs(card.inset-a.inset)<1,tag+' common width and button baseline');
   assert.equal(card.h,small?500:medium?490:580);
  }
  if(small)assert.ok(a.y<b.y&&b.y<c.y&&c.y<d.y&&a.x===b.x);
  else assert.ok(a.y===b.y&&c.y===d.y&&a.x===c.x&&a.x<b.x);
 };

 await page.goto(origin);
 for(const [w,h] of [[320,568],[390,844],[394,854],[568,320],[734,736],[735,733],[735,734],[768,1024],
   [833,1194],[834,1194],[1024,768],[1068,733],[1069,775],[1069,776],[1366,768],[1440,900],[1920,1080]]){
  await metrics(w,h);
 }
 const sizes=[[320,568],[390,844],[768,1024],[1024,768],[1440,900]];
 for(const [width,height] of sizes){
  await page.setViewportSize({width,height});
  for(const route of routes){
   await page.goto(origin+'/'+route);
   const diagnostic=(route||'home')+' '+width;
   if(process.env.AUDIT_DEBUG)console.log('Layout',diagnostic);
   assert.doesNotMatch(await page.locator('main').innerText(),/<\/?(?:span|div|a|p|time|strong|br|em)\b/i,diagnostic+' contains literal markup');
   if(route==='contact/'){
    assert.equal(await page.locator('.contact-page .page-heading p').textContent(),'我想做 AI 产品与智能体应用，也考虑销售岗位。');
   }
   const shape=await page.evaluate(()=>{
    const count=s=>document.querySelectorAll(s).length;
    return [count('main'),count('h1'),count('#globalnav'),count('[data-dock-item]'),
      count('#globalnav [aria-current="page"]'),count('.globalnav-item'),count('.globalnav-panel'),
      count('.sprite-launcher,.sprite-pin'),count('.footer-directory details'),count('audio,video:not([data-film]),[data-intro-player],[data-trail-toggle]'),count('video[data-film][muted][playsinline][preload=none]'),
      document.documentElement.scrollWidth<=innerWidth+1,
      Array.from(document.querySelectorAll('main a')).every(a=>a.getAttribute('href')&&a.getAttribute('href')!=='#')];
   });
   assert.deepEqual(shape,[1,1,1,5,1,4,4,0,4,0,['','projects/mad-water/'].includes(route)?1:0,true,true],diagnostic);
   assert.equal(await page.locator('a[download][href$=".pdf"]').evaluateAll(links=>links.map(l=>l.pathname).join('')), '/'+resume.file,diagnostic);
   assert.equal(await page.locator('meta[property="og:site_name"]').getAttribute('content'),'马嘉程');
   const cardURL=new URL(await page.locator('meta[property="og:image"]').getAttribute('content'));
   assert.equal(cardURL.host,'majiacheng619-collab.github.io');
   assert.ok(await page.locator('meta[property="og:image:alt"]').getAttribute('content'));
   if(['','honor/','experience/','contact/'].includes(route)){
    assert.match(cardURL.pathname,/^\/assets\/story-profile\.[a-f0-9]{12}\.jpg$/);
    assert.equal(await page.locator('meta[property="og:image:width"]').getAttribute('content'),'1200');
    assert.equal(await page.locator('meta[property="og:image:height"]').getAttribute('content'),'630');
    assert.equal(await page.locator('link[rel=preload][href*="story-profile"]').count(),0,'Share card is not on the critical loading path');
   }
   assert.equal(await page.locator('meta[name=apple-mobile-web-app-title]').getAttribute('content'),'马嘉程');
   const icons=await page.locator('link[rel=icon],link[rel=mask-icon],link[rel=apple-touch-icon]').evaluateAll(links=>links.map(l=>{
    const u=new URL(l.href);return [l.rel,u.pathname,u.search,l.sizes.value];
   }));
   assert.equal(icons.length,4,'One ICO, vector tab, monochrome pinned tab and iPhone home icon');
   const [[,ico,version,sizes],[,vector],[,mask],[,touch]]=icons;
   assert.equal(ico,'/favicon.ico');
   assert.equal(sizes,'16x16 32x32 48x48');
   assert.match(vector,/^\/assets\/identity\.[\da-f]{12}\.svg$/);
   assert.equal(version,'?v='+vector.split('.').at(-2));
   assert.equal(mask,vector);
   assert.match(touch,/^\/assets\/identity-touch\.[\da-f]{12}\.png$/);
   if(width===390 || width===1440){
    if(['','projects/','projects/mad-water/','projects/sprout-patrol/'].includes(route))
     await screenshot((route.replaceAll('/','-')||'home-')+width);
   }
   if(route==='water-world/brief.html'){
    const chapters=await page.locator('.guide-chapters section').evaluateAll(nodes=>nodes.map(n=>getComputedStyle(n).gridTemplateColumns.split(' ').length));
    assert.deepEqual(chapters,Array(5).fill(width<=820?1:2),'Readable guide columns at '+width);
    assert.equal(await page.locator('.guide-actions a').first().evaluate(a=>a.pathname),'/water-world/');
    assert.equal(await page.locator('.guide-actions a.taptap').evaluate(a=>a.href),tap);
    await hit('.guide-actions a.play');await hit('.guide-actions a.taptap');
   }
   if(route==='' || route==='projects/' || route==='projects/mad-water/'){
    if(route)assert.equal(await page.locator('main a.island-lead').evaluate(a=>a.href),tap);
    assert.equal(await page.locator('main a.web-play').evaluate(a=>a.pathname),'/water-world/');
    assert.ok(await page.locator('a[href*="taptap.cn"]').evaluateAll((items,url)=>items.length>0 && items.every(a=>a.href===url && a.target==='_blank' && a.rel.includes('noopener')),tap));
    if(width===320||width===390||width===1440){
     if(route==='projects/'){
      await hit('.work-gallery .commerce-lead');
      await page.locator('.work-gallery [data-dot]').nth(1).click();
      await page.waitForSelector('.work-gallery #water-world[data-current]');
     }
     if(route)await hit('main a.island-lead');await hit('main a.web-play');
     if(route==='projects/'){
      await hit('#water-world .intro-cta .more');
      await hit('main a.sea-guide');
      await hit('#compare a.buy[href*="water-world"]');
     }
    }
   }
   if(route===''){
    assert.equal(await page.locator('.section-hero .tile-wrapper').count(),3);
    assert.equal(await page.locator('.section-promo .tile-wrapper').count(),4);
    assert.deepEqual(await page.locator('.practice-link').evaluateAll(as=>as.map(a=>a.hash)),['#ecommerce','#livestream','#printing','#store']);
    assert.equal(await page.locator('#water-world .water-more').evaluate(a=>a.pathname),'/projects/mad-water/index.html');
    assert.equal(await page.locator('.section-hero article').first().getAttribute('id'),'practice-commerce');
    assert.equal(await page.locator('.section-hero .practice-link').first().evaluate(a=>a.getBoundingClientRect().top+scrollY<400&&a.hash==='#ecommerce'),true);
    assert.equal(await page.locator('#game-gallery,.screen-reel,.scene-gallery').count(),0);
    const profile=page.locator('#profile img');
    await profile.scrollIntoViewIfNeeded();await profile.evaluate(img=>img.decode());assert.ok(await profile.isVisible());
    assert.equal(await page.locator('a[href*="text/"],a[href="en/"]').count(),0);
    if(width===390||width===1440){
     for(const tile of await page.locator('.tile-wrapper').all()){
      assert.ok(await tile.evaluate(node=>{
       node.scrollIntoView({block:'center',behavior:'instant'});const r=node.getBoundingClientRect();
       const el=document.elementFromPoint(r.x+r.width/2,r.y+r.height*.75)?.closest('a');
       return el?.href===node.querySelector('.primary').href && !!el.textContent.trim();
      }),'Whole photograph opens its actual project');
     }
     await page.locator('.tile-wrapper').first().evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
     await screenshot('practice-'+width);
    }
   }
   if(route==='projects/'){
    assert.equal(await page.locator('.studio-product').count(),4);
    assert.equal(await page.locator('.chapternav-item').count(),5);
    assert.equal(await page.locator('.compare-block tbody tr').count(),6);
   }
   assert.equal(await page.locator('dialog,[role=dialog],.dialog-close,[data-image-open]').count(),0,diagnostic+' no pop-up content');
   if(route==='contact/'){
    const files=await page.locator('.contact-identity a[href$=".pdf"]').evaluateAll(as=>as.map(a=>[a.pathname,a.download]));
    assert.deepEqual(files,[['/'+resume.file,'马嘉程-个人简历.pdf'],['/'+resume.file,'']]);
    const bundle=page.locator('.contact-identity a[download][href$=".zip"]');
    assert.deepEqual(await bundle.evaluate(a=>[a.pathname,a.download]),['/'+resume.file.replace(/\.pdf$/,'.zip'),'马嘉程-个人简历.zip']);
    await hit('.contact-identity .resume-zip');
    const email=page.locator('.contact-methods a[href^="mailto:"]');
    assert.ok(await email.evaluate(a=>a.getBoundingClientRect().height<=Math.max(44,parseFloat(getComputedStyle(a).lineHeight))+1),'The email fits on one line');
   }
   if(route==='experience/'){
    assert.equal(await page.locator('.case-study').count(),6);
    const direction=await page.locator('#roles').innerText();
    for(const token of ['AI 产品','智能体应用','销售岗位','一线及新一线城市'])assert.ok(direction.includes(token));
    const job=await page.locator('#internship').innerText();
    for(const token of ['多益网络','产品策划助理','实习中','2026.12.24','预计','2027.03.23','用户反馈','测试凭证','主策划验收','云端智能体','Agent','自迭代'])assert.ok(job.includes(token));
    const project=await page.locator('#digital-work').innerText();
    assert.match(project,/从 0 到 1 独立完成《狂疯水世界》的策划、开发与运营/);
    assert.equal(await page.locator('.case-transfer').count(),0);
    const info=page.locator('.case-notes').first();
    await info.locator('summary').click();
    assert.equal(await info.getAttribute('open'),'');
    assert.ok((await info.textContent()).includes('只上架一款商品'));
    await info.locator('summary').click();assert.equal(await info.getAttribute('open'),null);
   }
   if(Axe && width===390){
    await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
    const audit=await new Axe({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
    assert.deepEqual(audit.violations.map(v=>[v.id,v.nodes.map(n=>n.target)]),[],diagnostic);
   }
  }
  console.log(routes.length,'routes tested at',width,height);
 }
};
