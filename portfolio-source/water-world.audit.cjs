'use strict';
const assert = require('node:assert/strict');
const path = require('node:path');

module.exports = async function auditHarbor(browser, origin, screenshot) {
  const p = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    reducedMotion: 'no-preference',
    serviceWorkers: 'block',
  });
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  p.setDefaultTimeout(25000);
  const state = () => p.evaluate(() => JSON.parse(localStorage.getItem('undertow.v2.guest')));
  const capture = async (name) => {
    if (screenshot)
      await p.screenshot({ path: path.join(screenshot, 'harbor-' + name + '.png'), timeout: 30000 });
  };
  const action = (key) =>
    p
      .locator('[data-a="' + key + '"]:visible')
      .last()
      .click();
  await p.goto(origin + '/water-world/');
  await p.evaluate(() => document.fonts.ready);
  assert.equal(await p.locator('[href*="legacy"]').count(), 0);
  await capture('title');
  assert.equal(await p.locator('input,form,[data-a="account"]').count(), 0);
  assert.equal(await p.locator('#operations button').count(), 4);
  await action('packers');
  assert.match(await p.innerText('dialog'), /60 格/);
  await action('bag 0');
  assert.equal((await state()).bag, 0);
  await action('bag 1');
  await action('close');
  await action('atlas');
  await action('zoom 1');
  await action('outer');
  assert.equal((await state()).sector, 5050);
  await action('atlas');
  await action('inshore');
  await action('base');
  assert.match(await p.innerText('dialog'), /浮桥工场/);
  await action('close');
  await action('task 1');
  assert.equal((await state()).task, 1);
  await action('dock 1');
  await action('dock 4');
  assert.equal(await p.locator('.workbench').count(), 3);
  await action('close');
  await action('dock 3');
  await action('book');
  assert.equal(await p.locator('.lootLine:visible').count(), 23);
  await action('close');
  await action('dock 0');
  await action('preview');
  assert.equal(await p.locator('.districts summary').count(), 6);
  assert.equal(await p.locator('.landing-list button').count(), 15);
  await p.locator('.districts summary').first().click();
  await action('site 0');
  assert.match(await p.innerText('dialog'), /拖船修造厂/);
  await action('dock 1');
  await capture('store');
  await action('fit kit 0');
  assert.equal((await state()).cash, 180);
  await action('close');
  await action('task 1');
  await action('start');
  await p.waitForSelector('#film:visible');
  await p.waitForFunction(() => document.querySelector('#captions p').textContent.length > 0);
  await capture('intro');
  await action('skip');
  await p.waitForSelector('#world:visible');
  await capture('ambush');
  await p.keyboard.down('Space');
  await p.waitForFunction(() => JSON.parse(localStorage.getItem('undertow.v2.guest')).run?.kills >= 1);
  await p.keyboard.up('Space');
  await action('pause');
  const run = (await state()).run;
  assert.equal(run.max, 165);
  assert.equal(run.ship, 0);
  assert.equal(run.tubes, 2);
  assert.equal(run.delivery, 'moving');
  await p.reload();
  await action('start');
  await p.waitForSelector('#world:visible');
  await action('map');
  await p.waitForSelector('#big:visible');
  assert.ok(await p.locator('#big').evaluate((c) => c.toDataURL().length > 10000));
  assert.equal(await p.locator('[data-a="pin runner"]').count(), 1);
  await capture('navigation');
  await action('pin exit0');
  await action('pause');
  await action('surrender');
  await action('abandon');
  await p.waitForSelector('.result');
  await capture('loss');
  assert.ok(await p.locator('#track').evaluate((c) => c.toDataURL().length > 12000));
  const after = await state();
  assert.equal(after.run, null);
  assert.equal(after.losses, 1);
  assert.equal(after.cash, 180);
  assert.equal(after.kit[0], false);
  await action('close');
  await action('task 3');
  await action('start');
  await action('search');
  assert.equal((await state()).run.foot, 0);
  await action('map');
  assert.match(await p.innerText('dialog'), /电台/);
  await action('close');
  await action('pause');
  await p.reload();
  await action('start');
  await p.waitForSelector('#world.ashore:visible');
  await action('search');
  await action('pause');
  assert.equal((await state()).run.foot, null);
  const lastSave = await state();
  await p.goto(origin + '/water-world/brief.html');
  assert.equal(await p.locator('#district-map button').count(), 6);
  assert.match(await p.innerText('#manifest'), /海关门卡/);
  await p.locator('#district-map button').nth(4).click();
  assert.match(await p.innerText('#manifest'), /封存金砖/);
  assert.match(await p.innerText('#manifest'), /2480/);
  assert.equal(await p.locator('#designs p').count(), 3);
  await p.click('#ship');
  assert.match(await p.innerText('#balance'), /1250/);
  await p.click('#sell');
  assert.match(await p.innerText('#balance'), /925/);
  assert.deepEqual(await state(), lastSave);
  assert.deepEqual(errors, []);
  console.log(
    'Black Tide verified: shopping, intro, gunnery, resume, chart, loss and the interactive guide.',
  );
};
