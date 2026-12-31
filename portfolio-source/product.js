/* Local navigation, scroll chapters, and the three-way product comparisons
   progressively enhance ordinary deep links and static product photographs. */
(() => {
  'use strict';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const compact=matchMedia('(max-width:833px)');
  const behavior=()=>reduced.matches?'instant':'smooth';
  const chapter=document.querySelector('.chapternav');
  if(chapter){
    const list=chapter.querySelector('.chapternav-list'), prev=chapter.querySelector('.chapter-prev'), next=chapter.querySelector('.chapter-next');
    const update=()=>{
      prev.hidden=list.scrollLeft<1;
      next.hidden=list.scrollLeft+list.clientWidth>=list.scrollWidth-2;
    };
    const shift=dir=>list.scrollBy({left:Math.max(112,list.clientWidth-90)*dir,behavior:behavior()});
    prev.addEventListener('click',()=>shift(-1));
    next.addEventListener('click',()=>shift(1));
    list.addEventListener('scroll',update,{passive:true});
    new ResizeObserver(update).observe(list);
    update();
  }
  const local=document.querySelector('.local-nav');
  if(local){
    const floating=local.classList.contains('float-nav'), button=local.querySelector('.local-trigger');
    const links=local.querySelector('.local-list'), curtain=document.querySelector('.local-curtain');
    const hero=document.querySelector('.water-marquee');
    const inPage=[...links.querySelectorAll('a[href^="#"]')].map(a=>[a,document.querySelector(a.hash)]);
    function set(open=false,restore=false){
      const collapsed=floating||compact.matches;
      local.classList.toggle('local-open',open);
      button.hidden=!collapsed;
      button.setAttribute('aria-expanded',String(open));
      button.setAttribute('aria-label',open?'收起章节':'展开章节');
      curtain.hidden=!open;
      links.hidden=collapsed&&!open;
      if(open)links.scrollTop=0;
      if(restore)button.focus({preventScroll:true});
    }
    button.addEventListener('click',()=>set(!local.classList.contains('local-open')));
    local.addEventListener('click',e=>{if(e.target.closest('a'))set();});
    curtain.addEventListener('click',()=>set(false,true));
    local.addEventListener('keydown',e=>{
      if(e.key==='ArrowDown' && e.target===button){
        e.preventDefault();set(true);links.querySelector('a').focus({preventScroll:true});
      }
      if(e.key==='Escape' && !curtain.hidden){e.preventDefault();set(false,true);}
    });
    document.addEventListener('focusin',e=>{
      if(!curtain.hidden&&!local.contains(e.target))set();
    });
    document.addEventListener('portfolio-navigation-open',()=>set());
    document.addEventListener('portfolio-search',()=>set());
    compact.addEventListener('change',()=>set());
    window.addEventListener('pagehide',()=>set());
    set();
    let pending=0;
    function follow(){
      pending=0;
      const revealed=!floating || hero.getBoundingClientRect().bottom < 150;
      local.toggleAttribute('data-visible',revealed);
      local.inert=!revealed;
      if(!revealed && !curtain.hidden)set();
      const current=inPage.filter(([,el])=>el && el.getBoundingClientRect().top<=innerHeight*.45).at(-1)?.[0];
      for (const [a] of inPage) {
        if(a===current)a.setAttribute('aria-current','location');
        else a.removeAttribute('aria-current');
      }
    }
    const request=()=>{if(!pending)pending=requestAnimationFrame(follow);};
    for(const ev of ['resize','scroll','pageshow'])window.addEventListener(ev,request,{passive:true});
    follow();
  }
  // The gallery is a separate, shareable page. Record only UI state on
  // this history entry so Back works even after a mobile tab is discarded.
  // Some mobile webviews expose history entries without navigation timing.
  // Only an entry that actually opened a photo may restore a fitting.
  const navigationType=performance.getEntriesByType?.('navigation')?.[0]?.type;
  const returning=navigationType==='back_forward'||(!navigationType&&!!history.state?.story?.focus);
  const selected=returning?history.state?.story?.tabs:null;
  const activeTabs={};
  let decks;
  function keepStory(link){
    const story={tabs:activeTabs,deck:decks?.read(),focus:link.closest('[data-pane]')?.id,top:scrollY};
    try{history.replaceState({...history.state,story},'');}catch{}
  }
  const storyArea=document.querySelector('#screens');
  if(storyArea){
    storyArea.addEventListener('click',event=>{
      if(event.defaultPrevented||event.button||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
      const link=event.target.closest('[data-pane] a[href]');
      if(link)keepStory(link);
    });
    addEventListener('pageshow',event=>{
      const state=history.state?.story;
      if((!returning&&!event.persisted)||!state?.focus)return;
      const target=document.getElementById(state.focus)?.querySelector('a');
      if(!target||!storyArea.contains(target))return;
      requestAnimationFrame(()=>{
        if(!target.getClientRects().length)return;
        if(Number.isFinite(state.top))window.scrollTo({top:state.top,behavior:'instant'});
        target.focus({preventScroll:true});
        const rect=target.getBoundingClientRect();
        if(rect.bottom<70||rect.top>innerHeight-10)target.scrollIntoView({block:'center',behavior:'instant'});
      });
      try{const {story,...rest}=history.state;history.replaceState(rest,'');}catch{}
    });
  }
  for (const root of document.querySelectorAll('[data-choice-story]')) {
    const nav=root.querySelector('.choice-tabs'), tabs=Array.from(root.querySelectorAll('[data-choice]'));
    const scenes=Array.from(root.querySelectorAll('[data-pane]'));
    if(!tabs.length||scenes.length!==tabs.length)continue;
    let active=0;
    function measure(){
      const b=tabs[active];
      nav.style.setProperty('--start',b.offsetLeft+'px');
      nav.style.setProperty('--length',b.offsetWidth+'px');
    }
    function select(index,focus=false){
      const before=active;
      active=(index+tabs.length)%tabs.length;
      activeTabs[tabs[0].id]=active;
      root.dataset.index=String(active);
      tabs.forEach((control,i)=>{
        control.setAttribute('aria-selected',String(i===active));
        control.tabIndex=i===active?0:-1;
        scenes[i].hidden=i!==active;
      });
      measure();
      if(focus)tabs[active].focus({preventScroll:true});
      if(active!==before && !reduced.matches){
        const art=scenes[active].querySelector('.choice-art');
        art.animate([{opacity:.2,translate:(active>before?'12px':'-12px')+' 0'},{opacity:1,translate:'0 0'}],{duration:320,easing:'ease-out'});
        scenes[active].querySelector('.choice-copy').animate([{opacity:0},{opacity:1}],{duration:320});
      }
      root.dispatchEvent(new CustomEvent('choicechange',{detail:{index:active}}));
    }
    nav.hidden=false;nav.setAttribute('role','tablist');
    tabs.forEach((b,i)=>{
      b.setAttribute('role','tab');
      scenes[i].setAttribute('role','tabpanel');
      scenes[i].setAttribute('aria-labelledby',b.id);
      scenes[i].tabIndex=0;
      b.addEventListener('click',()=>select(i));
      b.addEventListener('keydown',e=>{
        const n=({ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:tabs.length-1})[e.key];
        if(n!=null){e.preventDefault();select(n,true);}
      });
    });
    let touch;
    root.addEventListener('touchstart',e=>{
      touch=e.touches.length===1&&e.target.closest('.choice-art')?e.touches[0]:null;
    },{passive:true});
    root.addEventListener('touchcancel',()=>{touch=null;});
    root.addEventListener('touchend',e=>{
      if(!touch||!e.changedTouches.length)return;
      const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY;
      touch=null;
      if(Math.abs(dx)>Math.max(42,Math.abs(dy)*1.8))select(active-Math.sign(dx));
    },{passive:true});
    root.classList.add('choice-active');
    const prior=selected?.[tabs[0].id];
    select(Number.isInteger(prior)&&prior>=0&&prior<tabs.length?prior:0);
    new ResizeObserver(measure).observe(nav);
    document.fonts.ready.then(measure);
  }

  const map=document.querySelector('.map-motion'), display=document.querySelector('.garden-display');
  const story=map||display;
  if(story) {
    let pending=0,near=false;
    function sync() {
      pending=0;
      if(reduced.matches||!near||document.hidden){
        story.style.removeProperty('--step');return;
      }
      const rect=story.getBoundingClientRect(), start=display?50:0;
      const progress=(start-rect.top)/Math.max(rect.height-innerHeight+start,1);
      story.style.setProperty('--step',String(Math.max(0,Math.min(1,progress))));
    }
    const request=()=>{if(near&&!pending)pending=requestAnimationFrame(sync);};
    new IntersectionObserver(([entry])=>{near=entry.isIntersecting;sync();},
       {rootMargin:'10% 0px'}).observe(story);
    window.addEventListener('scroll',request,{passive:true});
    window.addEventListener('resize',request,{passive:true});
    document.addEventListener('visibilitychange',request);
    reduced.addEventListener('change',sync);
  }
  const stats=[...document.querySelectorAll('.stats-list li')];
  if(stats.length){
    const seen=new IntersectionObserver(entries=>entries.forEach(e=>{
      if(!e.isIntersecting)return;
      e.target.setAttribute('data-appeared','');seen.unobserve(e.target);
    }),{rootMargin:'0px 0px -6% 0px'});
    stats.forEach(li=>seen.observe(li));
  }
  const model=document.querySelector('[data-fleet]');
  if(model) {
    /* FLEET_CONTROLS */
    const catalogue=JSON.parse(model.dataset.catalog);
    decks=outfit(model,catalogue,returning?history.state?.story?.deck:null);
    const note=model.querySelector('.fleet-note');
    const trigger=new IntersectionObserver(async entries=>{
      if(!entries.some(e=>e.isIntersecting))return;
      trigger.disconnect();
      try{
        const module=await import(new URL(model.dataset.module,document.baseURI).href);
        if(!await module.mount(model,catalogue,decks.fits))throw new Error('WebGL');
      } catch(error) {
        model.querySelector('.model-stage').hidden=true;
        model.removeAttribute('data-rendered');
        model.setAttribute('data-fallback','');
        note.textContent='当前显示船型图，三维预览需要支持 WebGL 2 的浏览器。';
        console.warn('Ship preview falls back to photographs.',error.message);
      }
    },{rootMargin:'650px 0px'});
    trigger.observe(model);
  }
})();
