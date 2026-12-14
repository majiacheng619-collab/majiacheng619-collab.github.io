/* Spatial material lifecycle and the native case-reading index. */
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const root=path.resolve(process.argv[2]||'_site');
const server=http.createServer((req,res)=>{
 let file=path.resolve(root,'.'+new URL(req.url,'http://local').pathname);
 if(file!==root&&!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
 if(fs.existsSync(file)&&fs.statSync(file).isDirectory())file=path.join(file,'index.html');
 if(!fs.existsSync(file)){res.writeHead(404).end();return;}
 res.setHeader('Content-Type',({'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.json':'application/json','.webp':'image/webp','.png':'image/png'})[path.extname(file)]||'application/octet-stream');res.end(fs.readFileSync(file));
});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));let browser;
 try{
 // Verify independent fresh visits with autoplay permitted. An AudioContext
 // in the running state alone says nothing about audible music on the bus.
 const origin='http://127.0.0.1:'+server.address().port;
 browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--no-sandbox','--disable-webgl','--autoplay-policy=no-user-gesture-required']});
 for(const path of ['/','/game/']){
   const p=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block',reducedMotion:'no-preference'});
   await p.addInitScript(()=>{
     window.AudioContext=class extends AudioContext{
       constructor(...args){super(...args);window.mix=this.createAnalyser();}
       createGain(){
         const gain=super.createGain();
         if(!this.bus){this.bus=gain;gain.connect(window.mix);}
         return gain;
       }
     };
     // Capture activation in the page's own clock. DevTools evaluations
     // can grant transient activation even when no input was dispatched.
     const data=new Float32Array(2048);
     const timer=setInterval(()=>{
       window.mix?.getFloatTimeDomainData(data);
       if(data.some(v=>Math.abs(v)>.035)){
         window.firstSound={activated:navigator.userActivation.hasBeenActive};
         clearInterval(timer);
       }
     },24);
   });
   await p.goto(origin+path);
   await p.waitForFunction(()=>!!window.firstSound);
   assert.equal(await p.evaluate(()=>firstSound.activated),false,'Music precedes input at '+path);
   const heading=p.locator(path==='/'?'h1':'.garden-cover h1');
   assert.match(await heading.evaluate(h=>getComputedStyle(h).fontFamily),/^-apple-system,/);
   if(path==='/'){
     const sample=()=>p.locator('.horizon canvas').evaluate(node=>{
       const target=document.createElement('canvas');target.width=120;target.height=72;
       const ctx=target.getContext('2d');ctx.drawImage(node,0,0,120,72);
       return [...ctx.getImageData(0,0,120,72).data];
     });
     const before=await sample();await p.waitForTimeout(1100);const after=await sample();
     assert.ok(after.filter((n,i)=>Math.abs(n-before[i])>8).length>400,'The visible sky changes at rest');
   }
   await p.close();
 }
 await browser.close();
 browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,headless:true,args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--autoplay-policy=document-user-activation-required']});
 const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce',serviceWorkers:'block'});
 const page=await context.newPage(),errors=[];page.on('pageerror',error=>errors.push(error.message));
 // Measure the real mix without replacing the browser's audio implementation.
 await page.addInitScript(()=>{
   window.contexts=0;window.drops=0;
   window.AudioContext=class extends AudioContext {
     constructor(...args){
       super(...args);window.contexts++;window.sound=this;
       window.meter=this.createAnalyser();
     }
     createOscillator(){
       const osc=super.createOscillator(),stop=osc.stop.bind(osc);
       osc.stop=when=>{if(when-this.currentTime<.55)window.drops++;return stop(when);};
       return osc;
     }
     createGain(){
       const gain=super.createGain();
       if(!this.master){this.master=gain;gain.connect(window.meter);}
       return gain;
     }
   };
 });
 await page.goto(origin);
 const art=page.locator('.profile-plate img');
 await art.evaluate(img=>img.decode());
 assert.equal(await art.count(),1);
 assert.equal(await page.locator('[data-era-hero] button').count(),0);
 assert.equal(await page.evaluate(()=>sound.state),'suspended','Respect restricted autoplay');
 assert.equal(await page.locator('[data-sound-hint]').count(),0,'No manual startup prompt');
 await page.locator('h1').click();
 await page.waitForFunction(()=>{
   const f=new Float32Array(2048);
   window.meter?.getFloatTimeDomainData(f);
   return window.sound?.state==='running'&&f.some(v=>Math.abs(v)>.065);
 });
 assert.equal(await page.evaluate(()=>sound.state),'running');
 await page.waitForTimeout(240);
 const drops=await page.evaluate(()=>window.drops);
 await page.locator('h1').click();
 assert.ok(await page.evaluate(()=>window.drops)>drops,'A second tap emits its own short glass chime');
 assert.equal(await page.evaluate(()=>contexts),1,'Input never doubles the score');
 // Exercise real coarse-input gestures rather than dispatching implementation events.
 await page.locator('[data-studio-preview]').evaluate(e=>e.scrollIntoView({block:'start',behavior:'instant'}));
 const touchSession=await context.newCDPSession(page);
 async function swipe(dx,dy){
  const box=await page.locator('[data-studio-panel]:visible').boundingBox();
  const x=dx<0?300:85,y=Math.max(90,Math.min(550,box.y+110));
  await touchSession.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
  for(let i=1;i<=5;i++){
   await touchSession.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+dx*i/5,y:y+dy*i/5}]});
   await page.waitForTimeout(25);
  }
  await touchSession.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 }
 await swipe(-160,0);
 await page.waitForFunction(()=>document.querySelector('[data-studio-tab="field"]').getAttribute('aria-selected')==='true');
 assert.equal(await page.locator('video').count(),0);
 assert.equal(new URL(page.url()).pathname,'/','A swipe never follows a preview link');
 await swipe(160,0);
 await page.waitForFunction(()=>document.querySelector('[data-studio-tab="product"]').getAttribute('aria-selected')==='true');
 await swipe(0,-170);
 assert.equal(await page.locator('[data-studio-tab="product"]').getAttribute('aria-selected'),'true','Vertical touch keeps the selected work');
 assert.ok(await page.evaluate(()=>scrollY)>0,'Vertical scrolling remains native');
 const tabGeometry=await page.locator('.studio-tabs[role="tablist"]').evaluate(e=>({x:parseFloat(e.style.getPropertyValue('--studio-tab-x')),width:parseFloat(e.style.getPropertyValue('--studio-tab-width')),selectedX:e.querySelector('[aria-selected="true"]').offsetLeft,selectedWidth:e.querySelector('[aria-selected="true"]').offsetWidth}));
 assert.equal(tabGeometry.x,tabGeometry.selectedX);assert.equal(tabGeometry.width,tabGeometry.selectedWidth);
 await touchSession.detach();
 for(const width of [390,1440]){
  await page.setViewportSize({width,height:900});await page.goto(origin+'/experience/');
  const links=page.locator('.case-index a');assert.equal(await links.count(),6);
  assert.equal(await page.locator('.case-overview').count(),6);
  assert.equal(await page.locator('.star-grid > article:first-child.star-result').count(),6,'Every case leads with its published result');
  assert.equal(await page.locator('.case-overview').first().evaluate(e=>getComputedStyle(e).position),width===1440?'sticky':'static');
  await page.locator('.case-index a[href="#field"]').click();await page.waitForURL('**/experience/#field');
  await page.waitForFunction(()=>document.querySelector('.case-index a[href="#field"]').getAttribute('aria-current')==='location');
  const bounds=await page.locator('.case-index').boundingBox();assert.ok(bounds.y>=0&&bounds.y<130,'The case index stays reachable');
  const target=await page.locator('#field').boundingBox();assert.ok(target.y>=bounds.y+bounds.height-3,'The destination heading clears the index');
  await page.goto(origin+'/contact/');
  assert.equal(await page.locator('.contact-profile img').count(),1,'A real personal identity anchors contact');
  if(width===390){const methods=await page.locator('.contact-methods').boundingBox(),identity=await page.locator('.contact-identity').boundingBox();assert.ok(methods.y<identity.y,'Direct contact leads on a phone');}
 }
 assert.deepEqual(errors,[]);
 console.log(JSON.stringify({ok:true,portrait:true,localMusic:true,nativeCaseIndex:true,contactPriority:true}));
 await context.close();
 }finally{await browser?.close();server.close();}
})().catch(error=>{console.error(error);server.close();process.exitCode=1;});
