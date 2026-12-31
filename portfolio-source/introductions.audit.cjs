'use strict';
const assert = require('node:assert/strict');
const path = require('node:path');

module.exports = async function introductions(page, origin, output, resume, Axe) {
  const profiles = [
    ['zh-Hans', '/about/'], ['en', '/about/en/'],
    ['zh-Hant', '/about/zh-hant/'], ['ja', '/about/ja/']
  ];
  const routes = ['/experience/#ecommerce', '/experience/#livestream', '/water-world/', '/game/'];
  try {
    for (const [width, height, scheme] of [[320, 568, 'dark'], [390, 844, 'light'], [768, 1024, 'dark'], [1440, 900, 'light']]) {
      await page.setViewportSize({width, height});
      await page.emulateMedia({colorScheme: scheme, reducedMotion: 'reduce'});
      await page.goto(origin + '/contact/');
      await page.locator('.profile-languages a').first().click();
      for (const [lang, url] of profiles) {
        if (lang !== 'zh-Hans') await page.locator('nav a[lang="'+lang+'"]').click();
        await page.waitForURL(origin + url);
        const note = lang + ' at ' + width;
        assert.equal(await page.locator('html').getAttribute('lang'), lang, note);
        assert.equal(await page.locator('nav [aria-current="page"]').getAttribute('lang'), lang, note);
        assert.equal(await page.locator('nav a').count(), 4, note);
        assert.equal(await page.locator('main h1').count(), 1, note);
        assert.equal(await page.locator('main a[download]').evaluate(a => a.pathname), '/' + resume.file, note);
        assert.deepEqual(await page.locator('article a').evaluateAll(as => as.map(a => a.pathname + a.hash)), routes, note);
        const ui = await page.evaluate(async () => {
          await document.fonts.ready;
          const banner = document.querySelector('.banner img');
          await banner.decode();
          return {
            fullWidth: document.documentElement.scrollWidth <= innerWidth + 1,
            tapTargets: [...document.querySelectorAll('a')].every(n => n.offsetHeight >= 44 && n.offsetWidth >= 44),
            moving: document.querySelector('main').getAnimations({subtree:true}).length,
            dark: banner.currentSrc.includes('story-mark-dark.')
          };
        });
        assert.deepEqual(ui, {fullWidth:true, tapTargets:true, moving:0, dark:scheme==='dark'}, note);
        if (output && ((width===390 && lang==='zh-Hans') || (width===768 && lang==='en'))) {
          await page.screenshot({path:path.join(output,'intro-'+lang+'.png')});
        }
        if (Axe && width===390) {
          const audit = await new Axe({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
          assert.deepEqual(audit.violations.map(v => [v.id,v.nodes.map(n=>n.target)]), [], note);
        }
      }
    }
    await page.emulateMedia({reducedMotion:'no-preference'});
    await page.goto(origin+'/about/');
    assert.equal(await page.locator('.banner img').evaluate(img=>getComputedStyle(img).animationName),'settle');
  } finally {
    await page.emulateMedia({colorScheme:'light',reducedMotion:'reduce'});
  }
};
