/* Small portfolio-only keyboard improvements. Pointer input,
 * native scrolling, search and click activation each keep their single owner. */
(() => {
  'use strict';
  if (!document.body.matches('.home-page,.inner-page')) return;

  // Preserve saved links to business cards whose full cases now live in Experience.
  if (/\/projects\/(?:index\.html)?$/.test(location.pathname)) {
    const destination = {'#service-work':'ecommerce','#campus-work':'printing'}[location.hash];
    if (destination) { location.replace(new URL('../experience/index.html#'+destination,location.href)); return; }
  }

  if (/^\/(?:index\.html)?$/.test(location.pathname) && location.hash==='#game-gallery') {
    location.replace(new URL('projects/mad-water/index.html#screens',location.href)); return;
  }

  const dock = document.querySelector('[data-glass-dock]');
  // Reading positions exist only for deliberate navigation switches inside this tab.
  // Direct visits, explicit fragments and back/forward are owned by the browser.
  const mobileReading = matchMedia('(max-width:1099px)');
  const readingRoutes = new Set(['/projects/','/experience/']);
  const pathKey = path => path.replace(/\/index\.html$/, '/');
  const readingPrefix = 'portfolio-reading-v1:';
  const handoff = readingPrefix+'destination';
  const readStore = key => {
    try { return JSON.parse(sessionStorage.getItem(key)); } catch { return null; }
  };
  const writeStore = (key, value) => {
    try { sessionStorage.setItem(key,JSON.stringify(value)); } catch { /* Native links still work. */ }
  };
  const removeStore = key => {
    try { sessionStorage.removeItem(key); } catch { /* Storage is optional. */ }
  };
  const recent = (state,age) => Number.isFinite(state?.at) && Date.now() >= state.at && Date.now()-state.at <= age;
  const anchors = '#roles,#internship,.studio-product[id],.compare-block[id],.case-study[id]';
  const pageKey = pathKey(location.pathname);
  dock?.addEventListener('portfolio-dock-navigate', event => {
    if (!mobileReading.matches) return;
    const next = new URL(event.detail.href,location.href);
    if (next.origin !== location.origin) return;
    if (readingRoutes.has(pageKey) && !location.search) {
      const y = Math.max(0,window.scrollY);
      const line = Math.min(120,innerHeight*.2);
      const onScreen = Array.from(document.querySelectorAll(anchors))
        .filter(node=>!node.matches('.studio-product')||node.hasAttribute('data-current'))
        .map(node => ({node, rect:node.getBoundingClientRect()}))
        .find(({rect}) => rect.top <= line && rect.bottom > line);
      writeStore(readingPrefix+pageKey,{
        at:Date.now(), y, id:onScreen?.node.id || '',
        offset:onScreen ? -onScreen.rect.top : 0,
      });
    }
    const destination = pathKey(next.pathname);
    if (!next.search && !next.hash && readingRoutes.has(destination)) {
      writeStore(handoff,{at:Date.now(), path:destination, keyboard:!!event.detail.keyboard});
    } else removeStore(handoff);
  });
  const arrival = readStore(handoff);
  if (arrival) removeStore(handoff);
  if (mobileReading.matches && arrival?.path === pageKey && recent(arrival,20000) &&
      !location.hash && !location.search &&
      (performance.getEntriesByType('navigation')[0]?.type ?? 'navigate') === 'navigate') {
    const position = readStore(readingPrefix+pageKey);
    if (recent(position,30*60*1000) && Number.isFinite(position.y) && position.y > 48) {
      let userMoved = false;
      const cancelRestore = () => { userMoved = true; };
      const humanInput = ['wheel','touchstart','pointerdown','keydown'];
      humanInput.forEach(type => addEventListener(type,cancelRestore,{once:true,passive:true}));
      requestAnimationFrame(() => requestAnimationFrame(() => {
        humanInput.forEach(type => removeEventListener(type,cancelRestore));
        if (userMoved || location.hash) return;
        const mark = typeof position.id === 'string' && document.getElementById(position.id);
        if(mark?.matches?.('.studio-product'))mark.dispatchEvent(new Event('portfolio-restore-card',{bubbles:true}));
        const rect = mark?.matches?.(anchors) ? mark.getBoundingClientRect() : null;
        const offset = Number.isFinite(position.offset) ? position.offset : 0;
        const y = rect ? rect.top + scrollY + Math.max(-140,Math.min(offset,rect.height-56)) : position.y;
        if (arrival.keyboard) (rect ? mark : document.querySelector('main'))?.focus({preventScroll:true});
        window.scrollTo({top:Math.max(0,y),behavior:'instant'});
      }));
    }
  }

  // Scroll only when a sticky bar or a pinned search control obscures the
  // newly focused item. Leave native scrolling and the menu's own list alone.
  let focusFrame = 0;
  document.addEventListener('focusin', event => {
    const target = event.target;
    if (!target.closest('main') ||
        !target.matches(':focus-visible:is(a[href],button,input,select,textarea,summary,[tabindex="0"])')) return;
    cancelAnimationFrame(focusFrame);
    const positionAtFocus=scrollY;
    focusFrame = requestAnimationFrame(() => {
      if (document.activeElement !== target) return;
      const rect = target.getBoundingClientRect();
      if (!rect.height || rect.height > innerHeight * .8) return;
      // A new navigation or scroll can arrive before this focus frame.
      // Never pull a reader back to a control they have just left behind.
      if (Math.abs(scrollY-positionAtFocus)>1 && (rect.bottom<=0 || rect.top>=innerHeight)) return;
      let top=0,bottom=innerHeight;
      for (const bar of document.querySelectorAll('#globalheader,.case-index,.guide-index,.local-nav[data-visible]')){
        if (bar.contains(target) || !bar.getClientRects().length || bar.closest('[inert]')) continue;
        const b=bar.getBoundingClientRect();
        if(b.bottom<=0 || b.top>=innerHeight || b.right<=rect.left || b.left>=rect.right)continue;
        if (b.top<innerHeight/2 && b.top<=rect.bottom)top=Math.max(top,b.bottom+8);
        if (b.top>=innerHeight/2)bottom=Math.min(bottom,b.top-8);
      }
      const delta=rect.top<top?rect.top-top:Math.max(0,rect.bottom-bottom);
      if(delta)window.scrollBy({top:delta,behavior:'instant'});
    });
  });

  const focusDeepLink = () => {
    if (!location.hash) return;
    let id;
    try { id = decodeURIComponent(location.hash.slice(1)); } catch { return; }
    const target = document.getElementById(id);
    if (!target || !target.closest('main') || !target.getClientRects().length) return;
    const active = document.activeElement;
    if (active && active !== document.body && active !== document.documentElement && active!==target && active.tagName !== 'A') return;
    if (active?.tagName === 'A') {
      let destination;
      try { destination = new URL(active.href,location.href); } catch { return; }
      if (destination.pathname !== location.pathname || destination.hash !== location.hash) return;
    }
    const heading = target.matches('h1,h2,h3') ? target : target.querySelector('h1,h2,h3');
    const destination = heading || target;
    if (destination.hasAttribute('data-anchor-focus')) return;
    const previous = destination.getAttribute('tabindex');
    destination.setAttribute('tabindex','-1');
    destination.dataset.anchorFocus = '';
    // The browser owns the anchor scroll. This moves only the reading/focus
    // position, so keyboard and screen-reader users arrive at the same section.
    destination.focus({preventScroll:true});
    destination.addEventListener('blur', () => {
      if (previous === null) destination.removeAttribute('tabindex');
      else destination.setAttribute('tabindex',previous);
      delete destination.dataset.anchorFocus;
    }, {once:true});
  };
  addEventListener('hashchange',focusDeepLink);
  addEventListener('pageshow',event => { if (!event.persisted) focusDeepLink(); });
})();
