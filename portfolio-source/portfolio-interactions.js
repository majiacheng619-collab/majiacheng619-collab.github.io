/* Small portfolio-only keyboard improvements. Existing springs, pointer input,
 * native scrolling, dialogs and click activation each keep their single owner. */
(() => {
  'use strict';
  if (!document.body.matches('.home-page,.inner-page')) return;

  // Preserve saved links to business cards whose full cases now live in Experience.
  if (/\/projects\/(?:index\.html)?$/.test(location.pathname)) {
    const destination = {'#service-work':'ecommerce','#campus-work':'printing'}[location.hash];
    if (destination) { location.replace(new URL('../experience/index.html#'+destination,location.href)); return; }
  }

  const dock = document.querySelector('[data-glass-dock]');
  if (dock && !dock.dataset.keyboardNavigation) {
    dock.dataset.keyboardNavigation = 'ready';
    dock.addEventListener('keydown', event => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.isComposing) return;
      const links = [...dock.querySelectorAll('a[data-dock-link][href]')];
      const current = links.indexOf(event.target);
      if (current < 0) return;
      const reverse = getComputedStyle(dock).direction === 'rtl' ? -1 : 1;
      let next;
      if (event.key === 'ArrowRight') next = (current + reverse + links.length) % links.length;
      else if (event.key === 'ArrowLeft') next = (current - reverse + links.length) % links.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = links.length - 1;
      else return;
      // Arrow keys only move focus. Current-page semantics and the material
      // selection remain truthful until the user activates a real destination.
      event.preventDefault();
      links[next].focus({preventScroll:true});
    });
  }

  // Reading positions exist only for deliberate dock switches inside this tab.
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
  const anchors = '#roles,.work-hub-card[id],.case-study[id]';
  const pageKey = pathKey(location.pathname);
  dock?.addEventListener('portfolio-dock-navigate', event => {
    if (!mobileReading.matches) return;
    const next = new URL(event.detail.href,location.href);
    if (next.origin !== location.origin) return;
    if (readingRoutes.has(pageKey) && !location.search) {
      const y = Math.max(0,window.scrollY);
      const line = Math.min(120,innerHeight*.2);
      const onScreen = Array.from(document.querySelectorAll(anchors))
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
        const rect = mark?.matches?.(anchors) ? mark.getBoundingClientRect() : null;
        const offset = Number.isFinite(position.offset) ? position.offset : 0;
        const y = rect ? rect.top + scrollY + Math.max(-140,Math.min(offset,rect.height-56)) : position.y;
        if (arrival.keyboard) (rect ? mark : document.querySelector('main'))?.focus({preventScroll:true});
        window.scrollTo({top:Math.max(0,y),behavior:'instant'});
      }));
    }
  }

  // Browser Tab can land under a fixed control despite scroll-padding.
  // Correct only a keyboard focus actually intersecting a low overlay.
  let focusFrame = 0;
  document.addEventListener('focusin', event => {
    const target = event.target;
    if (!mobileReading.matches || !target.closest('main') ||
        !target.matches(':focus-visible:is(a[href],button,input,select,textarea,summary,[tabindex="0"])')) return;
    cancelAnimationFrame(focusFrame);
    focusFrame = requestAnimationFrame(() => {
      if (document.activeElement !== target || document.querySelector('dialog[open]')) return;
      const rect = target.getBoundingClientRect();
      let limit = rect.bottom;
      for (const overlay of [dock,document.querySelector('.sprite-launcher')]) {
        if (!overlay?.getClientRects().length) continue;
        const cover = overlay.getBoundingClientRect();
        if (cover.top > innerHeight/2 && rect.left < cover.right && rect.right > cover.left &&
            rect.top < cover.bottom && rect.bottom > cover.top-8) limit = Math.min(limit,cover.top-8);
      }
      if (limit < rect.bottom) window.scrollBy({top:rect.bottom-limit,behavior:'instant'});
    });
  });

  const focusDeepLink = () => {
    if (!location.hash || document.querySelector('dialog[open]')) return;
    let id;
    try { id = decodeURIComponent(location.hash.slice(1)); } catch { return; }
    const target = document.getElementById(id);
    if (!target || !target.closest('main') || !target.getClientRects().length) return;
    const active = document.activeElement;
    if (active && active !== document.body && active !== document.documentElement && active.tagName !== 'A') return;
    if (active?.tagName === 'A') {
      let destination;
      try { destination = new URL(active.href,location.href); } catch { return; }
      if (destination.pathname !== location.pathname || destination.hash !== location.hash) return;
    }
    const heading = target.matches('h1,h2,h3') ? target : target.querySelector('h1,h2,h3');
    const destination = heading || target;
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
  // Once-only reading transitions: content is visible before JavaScript and
  // pressure/focus always wins over an entrance that is still in progress.
  const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
  const entranceAnimations=new Map();
  let entranceObserver;
  function clearEntrances(){
    entranceObserver?.disconnect();
    for(const animation of entranceAnimations.values())animation.cancel();
    entranceAnimations.clear();
  }
  function observeEntrances(){
    if(motionPreference.matches||!('IntersectionObserver' in window))return;
    // Leave the work selector stationary during its first touch.
    const nodes=[...document.querySelectorAll('.studio-panel:not([hidden]) .studio-panel-media,.practice-glass,.work-card,.detail-row-list,.case-study,.detail-split,.contact-identity,.home-closing')];
    entranceObserver=new IntersectionObserver(entries=>{
      if(motionPreference.matches)return;
      let order=0;
      for(const entry of entries){
        if(!entry.isIntersecting)continue;
        const node=entry.target;entranceObserver.unobserve(node);
        if(node.dataset.motionEntered)continue;
        node.dataset.motionEntered='true';
        if(node.matches(':focus-within,[data-glass-pressed="true"]'))continue;
        const animation=node.animate([
          {opacity:.4,translate:'0 26px',scale:'.978'},
          {opacity:1,translate:'0 0',scale:'1'}
        ],{duration:630,delay:Math.min(3,order++)*65,fill:'backwards',easing:'cubic-bezier(.17,.86,.22,1)'});
        entranceAnimations.set(node,animation);
        animation.finished.catch(()=>{}).finally(()=>{if(entranceAnimations.get(node)===animation)entranceAnimations.delete(node);});
      }
    },{threshold:.12});
    nodes.filter(node=>!node.dataset.motionEntered&&!node.closest('[data-reveal]')).forEach(node=>entranceObserver.observe(node));
  }
  function yieldToInput(event){
    for(const [node,animation] of entranceAnimations)if(node.contains(event.target)){animation.cancel();entranceAnimations.delete(node);}
  }
  document.addEventListener('pointerdown',yieldToInput,{passive:true,capture:true});
  document.addEventListener('focusin',yieldToInput,{passive:true});
  motionPreference.addEventListener('change',()=>{clearEntrances();observeEntrances();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)clearEntrances();else observeEntrances();});
  addEventListener('pagehide',clearEntrances);
  addEventListener('pageshow',event=>{if(event.persisted)observeEntrances();});
  observeEntrances();
})();
