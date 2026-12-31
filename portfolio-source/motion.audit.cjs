/* A fragment is a reading position. Only actual controls have keyboard rings. */
'use strict';
const assert=require('node:assert/strict'),path=require('node:path');
module.exports=async function checkMotion(page,origin,output){
 const reflow=()=>page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true)))));
 const shot=async name=>{if(output)await page.screenshot({path:path.join(output,name+'.png')});};
 const hardware=await page.context().newCDPSession(page);
 const sheets=new Set();
 const count=r=>{const name=new URL(r.url()).pathname;if(/story-lesson-[0-5]\./.test(name))sheets.add(name);};
 page.on('request',count);
 const assertBorder=async id=>{
   assert.equal(await page.locator('.case-study:target').getAttribute('id'),id);
   assert.equal(await page.locator('#'+id).evaluate(s=>getComputedStyle(s).outlineStyle),'none');
 };
 try{
  await hardware.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:2});
  for(const width of [320,393,768]){
   await page.setViewportSize({width,height:800});
   await page.emulateMedia({reducedMotion:'reduce'});
   await page.goto(origin+'/experience/#digital-work');
   await reflow();await assertBorder('digital-work');
   const info=await page.locator('.case-jump a').evaluateAll(as=>as.map(a=>{
     const b=a.getBoundingClientRect();return [b.top,b.width,b.height,a.hash];
   }));
   assert.equal(info.length,6);
   assert.ok(info.every(r=>r[0]===info[0][0] && r[1]>=44 && r[2]>=44));
   assert.deepEqual(info.map(r=>r[3]),['#ecommerce','#livestream','#printing','#store','#field','#digital-work']);
   assert.equal(await page.locator('.case-jump [aria-current=location]').getAttribute('href'),'#digital-work');
   assert.equal(await page.locator('section.case-study[tabindex],.career-paths,.case-index [data-control-glass]').count(),0);
   const tap=async id=>{
     const a=page.locator('.case-jump a[href="#'+id+'"]');
     const pt=await a.boundingBox();
     await hardware.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:pt.x+pt.width/2,y:pt.y+pt.height/2}]});
     await hardware.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
     await page.waitForURL('**/#'+id);await reflow();
     await assertBorder(id);
     assert.equal(await page.locator(':target').evaluate(s=>document.activeElement===s.querySelector('h2')),true);
   };
   await tap('ecommerce');
   assert.equal(await page.locator('.course-film canvas').isVisible(),false);
   assert.ok(await page.locator('.course-film img').evaluate(async i=>{await i.decode();return i.complete && i.naturalWidth>300;}));
   await tap('digital-work');
   const before=await page.evaluate(()=>scrollY);
   for(let i=0;i<12;i++){
     const touchPoints=[{x:Math.round(width*.45)+i*.5,y:540-i*15,id:1}];
     await hardware.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints});
     await page.waitForTimeout(18);
   }
   await hardware.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   await page.waitForFunction(b=>scrollY>b+60,before);
   await assertBorder('digital-work');
   await page.keyboard.press('Tab');await reflow();
   assert.ok(await page.evaluate(()=>document.activeElement.matches(':focus-visible')&&getComputedStyle(document.activeElement).outlineStyle!=='none'));
   if(width===393)await shot('keyboard-focus');
   await page.locator('#education').evaluate(sec=>{
     // A second keyboard focus and a section jump can land in one frame.
     const summary=document.querySelector('#digital-work summary');
     if(summary){summary.blur();summary.focus({preventScroll:true});}
     sec.scrollIntoView({behavior:'instant',block:'start'});
   });
   await reflow();
   assert.equal(await page.locator('.case-jump [aria-current]').count(),0,'No game chapter is active in education');
   const edge=await page.evaluate(()=>{
    const rect=s=>document.querySelector(s).getBoundingClientRect();
    return [rect('#globalheader').bottom,rect('.case-index').bottom,rect('#education').top];
   });
   assert.ok(edge[1]<=edge[0]+1 && Math.abs(edge[2]-edge[0])<=1,'Education should clear the full chapter bar at '+width+'px '+JSON.stringify(edge));
  }
  assert.equal(sheets.size,0,'Reduced motion uses only the complete still');
  await hardware.send('Emulation.setTouchEmulationEnabled',{enabled:false});
  await page.goto(origin+'/');
  await page.emulateMedia({reducedMotion:'no-preference'});
  // Capture animations in the event that created them. A network round trip
  // to the driver can outlast the shorter timeline under CPU contention.
  await page.locator('.globalnav-menutrigger').evaluate(button=>{
    button.addEventListener('click',()=>{
      window.navTimings=document.getAnimations().filter(a=>a.id==='nav-motion').map(a=>{
        const {duration,delay}=a.effect.getTiming();return [duration,delay];
      });
    },{once:true});
  });
  await page.locator('.globalnav-menutrigger').click();
  const timings=await page.evaluate(()=>window.navTimings);
  assert.ok(timings.some(([n])=>n===426),'Mobile background sweep '+JSON.stringify(timings));
  assert.deepEqual(timings.filter(([n])=>n===240).map(([,delay])=>delay).sort((a,b)=>a-b),[200,220,240,260,280,300],
    'Six links enter on a staggered timeline');
  await page.locator('.globalnav-menutrigger').click();
  const photo=page.locator('.live-tile img');
  const zoom=async ratio=>{
    await photo.evaluate((i,r)=>scrollBy(0,i.parentNode.getBoundingClientRect().top-innerHeight*r),ratio);
    await reflow();
    await page.waitForFunction(r=>{
      const i=document.querySelector('.live-tile img');
      const scale=new DOMMatrix(getComputedStyle(i).transform).a;
      return i.style.transform && (r>.8?scale>1.08:scale<1.05);
    },ratio,{timeout:8000});
    return photo.evaluate(i=>new DOMMatrix(getComputedStyle(i).transform).a);
  };
  const large=await zoom(.89), near=await zoom(.38), reverse=await zoom(.89);
  console.log('Reversible artwork scale factors', large,near,reverse);
  assert.ok(large>near+.08 && Math.abs(reverse-large)<.008,'Scroll-linked artwork is reversible');
  await page.goto(origin+'/experience/');
  const frame=async y=>{
    await page.evaluate(top=>window.scrollTo({top,behavior:'instant'}),y);
    await page.waitForFunction(()=>{
      const film=document.querySelector('.course-film'),b=film.getBoundingClientRect();
      const want=Math.round(Math.min(1,Math.max(0,(innerHeight*.94-b.top-b.height*.45)/(innerHeight*.68)))*71);
      return Number(film.dataset.frame)===want;
    },null,{timeout:15000});
    return page.locator('.course-film').evaluate(el=>{
     const ctx=el.querySelector('canvas').getContext('2d');
     const pixels=ctx.getImageData(0,0,640,640).data;
     let blue=0;
     for(let i=0;i<pixels.length;i+=80)if(pixels[i+2]>pixels[i]+32)blue++;
     return {frame:Number(el.dataset.frame),blue};
    });
  };
  // Locate the physical 3D scene independently of the length of the résumé.
  // Sample the complete range of its travel, including both end stops.
  const stops=await page.locator('.course-film').evaluate(node=>{
    const bounds=node.getBoundingClientRect();
    const aim=scrollY+bounds.top+bounds.height*.45;
    return [.95,.60,.25].map(value=>Math.max(0,Math.round(aim-innerHeight*value)));
  });
  const start=await frame(stops[0]), mid=await frame(stops[1]), end=await frame(stops[2]), back=await frame(stops[0]);
  console.log('Course box opening and rewind',start.frame,mid.frame,end.frame,back.frame);
  assert.ok(await page.locator('.course-film').evaluate(el=>!el.hasAttribute('data-priming')&&
    getComputedStyle(el.querySelector('.course-poster')).opacity==='0'),'A rendered frame replaces the poster without double exposure');
  assert.ok(start.frame<mid.frame && mid.frame<end.frame && end.frame>=62);
  assert.equal(start.frame,0);
  assert.equal(end.frame,71);
  assert.ok(mid.frame>=34 && mid.frame<=37);
  assert.ok(start.blue>300 && mid.blue>300 && end.blue>300);
  assert.equal(start.frame,back.frame);
  // CPU and GPU canvas readbacks may round slightly differently at the colour threshold.
  assert.ok(Math.abs(start.blue-back.blue)/start.blue<.025,'Reversing scroll restores the same scene');
  assert.ok(sheets.size>=3,'Different sheets have been decoded and drawn');
  await frame(stops[1]);await shot('course-in-motion');
  await page.emulateMedia({reducedMotion:'reduce'});await reflow();
  assert.equal(await page.locator('.course-film[data-frame],.course-film[data-priming]').count(),0);
  assert.equal(await page.locator('.course-poster').evaluate(img=>getComputedStyle(img).opacity),'1');
  assert.equal(await page.locator('.course-poster').isVisible(),true);
  const variable=await page.context().newPage();
  try{
   await variable.addInitScript(()=>{
    const net=Object.assign(new EventTarget(),{saveData:true,effectiveType:'4g'});
    Object.defineProperty(navigator,'connection',{value:net});
   });
   const downloads=[];
   variable.on('request',r=>{if(/story-lesson-[0-5]\./.test(r.url()))downloads.push(r.url());});
   await variable.emulateMedia({reducedMotion:'no-preference'});
   await variable.goto(origin+'/experience/#ecommerce');
   await variable.locator('.course-poster').evaluate(img=>img.decode());
   assert.deepEqual(downloads,[],'Do not fetch any sheets in data saver mode');
   await variable.evaluate(()=>{
    navigator.connection.saveData=false;navigator.connection.dispatchEvent(new Event('change'));
   });
   await variable.waitForSelector('.course-film[data-frame]',{timeout:12000});
   assert.ok(downloads.length);
   await variable.evaluate(()=>{
    navigator.connection.effectiveType='slow-2g';navigator.connection.dispatchEvent(new Event('change'));
   });
   await variable.waitForSelector('.course-film canvas',{state:'hidden'});
   assert.equal(await variable.locator('.course-film[data-frame]').count(),0);
  }finally{await variable.close();}
  const offline=await page.context().newPage();
  let blocked=0;
  try{
   await offline.route(/story-lesson-[0-5]\.[a-f0-9]+\.webp$/,route=>{blocked++;return route.abort('failed');});
   await offline.emulateMedia({reducedMotion:'no-preference'});
   await offline.goto(origin+'/experience/');
   await offline.locator('.course-poster').evaluate(img=>img.decode());
   await offline.waitForFunction(()=>!document.querySelector('.course-film').hasAttribute('data-priming'));
   assert.ok(blocked>0,'The fallback check must interrupt an actual request');
   assert.equal(await offline.locator('.course-poster').evaluate(img=>getComputedStyle(img).opacity),'1','A failed sheet must keep the still visible');
   assert.equal(await offline.locator('.course-film canvas:visible').count(),0);
  } finally { await offline.close(); }
 } finally {
  page.off('request',count);
  await hardware.send('Emulation.setTouchEmulationEnabled',{enabled:false});
  await hardware.detach();
  await page.emulateMedia({reducedMotion:'reduce'});
 }
 console.log('Native gestures, focus, motion preference, menu timing and reversible frames verified');
};
