'use strict';
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');

module.exports=async function auditHarbor(browser,origin,screenshot) {
  const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,
    reducedMotion:'no-preference',serviceWorkers:'block'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
  p.setDefaultTimeout(20000);
  const click=action=>p.locator('dialog[open] [data-do="'+action+'"]').last().click();
  const save=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('cat-harbor-v1')));
  const capture=async name=>{
    if(!screenshot)return;
    const target=path.join(screenshot,'harbor-'+name+'.png');
    if(name==='race'||name==='defense'){
      const frame=await p.locator('#channel').evaluate(c=>c.toDataURL('image/png').split(',')[1]);
      const png=Buffer.from(frame,'base64');
      assert.ok(png.length>6000,'Painted game frame in '+name);
      fs.writeFileSync(target,png);
    }else await p.screenshot({path:target,timeout:30000});
    console.log('Saved harbor view',name);
  };
  // In the single-process release browser, leave page teardown to the owning suite.
  {
    await p.goto(origin+'/water-world/');
    await p.evaluate(()=>document.fonts.ready);
    await capture('title');
    await p.click('#enter');
    await p.waitForSelector('#film:visible');
    await p.click('[data-a=skip]');
    await p.waitForSelector('#world:visible');
    await capture('sea');
    await p.waitForSelector('dialog.story .choice',{timeout:40000});
    await capture('decision');
    await p.click('[data-a="choose 0"]');
    await p.click('#pause');
    const state=await p.evaluate(()=>JSON.parse(localStorage.getItem('undertow.v2.guest')).main);
    assert.equal(state.lives,17);
    assert.equal(state.officer,1);
    assert.deepEqual(state.history,[0]);
    await p.reload();
    await p.click('#enter');
    await p.click('#radar');
    await p.waitForSelector('#big:visible');
    await capture('navigation');
    assert.ok(await p.locator('#big').evaluate(c=>c.toDataURL().length>10000));
    console.log('The Last Harbor prologue, rescue branch, local save, resume and chart verified.');
    await p.goto(origin+'/water-world/brief.html');
    await p.click('#recover');
    assert.ok((await p.innerText('#outcome')).includes('芙蕾雅'));
    await p.goto(origin+'/water-world/legacy.html');
    await p.evaluate(()=>document.fonts.ready);
    assert.equal(await p.locator('#panels .cell').count(),3);
    await capture('prologue');
    await p.evaluate(()=>document.getElementById('skipFilm').click());
    await p.waitForSelector('#ocean:visible');
    await p.waitForSelector('#sailUi:visible');
    await p.waitForFunction(()=>document.getElementById('goal').textContent.length>0);
    await capture('castaway');
    await p.click('#seaMap');
    await p.waitForSelector('#largeSea');
    assert.ok(await p.locator('#largeSea').evaluate(c=>c.toDataURL().length>6000));
    await capture('atlas');
    await p.click('dialog [data-sea="follow"]');
    await p.waitForFunction(()=>JSON.parse(localStorage.getItem('cat-harbor-v1')).passage.step>=1,
      null,{timeout:40000});
    await p.click('#sailUi [data-sea="home"]');
    await p.waitForSelector('#water .tide-art');
    const initial=await save();
    assert.ok(initial.passage.intro&&initial.passage.step>=1&&!initial.passage.aboard);
    console.log('Comic opening, world map, assisted rescue and return to harbor verified.');
    await p.click('.voyage');
    assert.equal(await p.locator('.bay-tile').count(),4);
    await capture('modes');
    await click('bay 0');
    assert.equal(await p.locator('.skipper').count(),12);
    await click('skipper 7');
    assert.equal((await save()).bay.pilot,7);
    await capture('captains');
    await click('beginBay 0');
    await p.waitForFunction(()=>document.getElementById('ready')?.hidden);
    const canvas=p.locator('#channel');
    const before=await canvas.evaluate(c=>c.toDataURL());
    await p.keyboard.down('ArrowRight');
    await p.waitForTimeout(200);
    await p.keyboard.up('ArrowRight');
    assert.notEqual(await canvas.evaluate(c=>c.toDataURL()),before);
    await p.keyboard.press('Space');
    await p.waitForSelector('button.skill-key:disabled');
    await capture('race');
    await p.keyboard.press('Escape');
    await p.waitForSelector('#bay-pause:visible');
    const held=await canvas.evaluate(c=>c.toDataURL());
    await p.waitForTimeout(160);
    assert.equal(await canvas.evaluate(c=>c.toDataURL()),held);
    await click('resumeBay');
    await click('close');
    await click('leaveBay');
    await click('bay 1');
    await click('beginBay 1');
    await p.waitForFunction(()=>document.getElementById('ready')?.hidden);
    await canvas.tap({position:{x:58,y:110}});
    await p.waitForTimeout(650);
    await capture('defense');
    for(const [width,height] of [[320,568],[844,390],[1440,900],[390,844]]){
      await p.setViewportSize({width,height});
      await p.waitForTimeout(70);
      const fits=await p.evaluate(()=>{
        const c=document.getElementById('channel').getBoundingClientRect();
        const key=document.querySelector('.skill-key').getBoundingClientRect();
        return c.width>125 && c.height>140 && c.left>=0 && c.right<=innerWidth && c.top>=0 &&
          c.bottom<=innerHeight && key.top>=0 && key.bottom<=innerHeight;
      });
      assert.ok(fits,'Action canvas and skill control must fit '+width+' × '+height);
    }
    await click('close');
    await click('leaveBay');
    await click('bay 2');
    await click('skipper 11');
    await click('beginBay 2');
    const pairs=await p.locator('.shell .treasure i').evaluateAll(nodes=>{
      const pairs={};
      nodes.forEach((el,i)=>(pairs[el.className]??=[]).push(i));
      return Object.values(pairs);
    });
    assert.equal(pairs.length,8);
    await click('hint');
    await p.waitForSelector('.shell:not(:disabled)');
    await capture('puzzle');
    for(const ids of pairs){
      assert.equal(ids.length,2);
      for(const id of ids)await click('reveal '+id);
    }
    await p.waitForSelector('#panel.bayResult');
    const done=await save();
    assert.equal(done.bay.medals[2],3);
    assert.deepEqual(done.bay.plays,[0,0,1]);
    assert.deepEqual(done.stock,initial.stock);
    assert.deepEqual(done.team,initial.team);
    await p.reload();
    assert.deepEqual((await save()).bay,done.bay);
    await p.click('.voyage');await click('sail');
    await click('practice 1');
    assert.ok(await p.evaluate(()=>{
      document.querySelector('[data-do="turn wave"]').click();
      return !!document.querySelector('.arena .tide-art');
    }),'Attack effect was added in this frame');
    await click('auto');await p.waitForSelector('#panel.result');
    assert.deepEqual((await save()).stock,initial.stock);
    await click('back');await click('start 1');await click('auto');
    await p.waitForSelector('#panel.result');
    assert.equal((await save()).cleared,1);
    assert.deepEqual(errors,[]);
    console.log('Harbor animation, 12 captains, four modes, pause, save and campaign verified.');
  }
};
