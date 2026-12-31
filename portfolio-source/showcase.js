/* Horizontal browsing uses native touch momentum and scroll snapping.
   The timer only advances when the gallery is on screen and unobstructed. */
(() => {
  'use strict';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const network=navigator.connection;
  const saveData=()=>network?.saveData||/^([sS]low-)?2g$/.test(network?.effectiveType);
  const pauseRequested=()=>document.hidden||document.documentElement.hasAttribute('data-find')||document.documentElement.hasAttribute('data-menu')||
    document.querySelector('.sprite[data-open],.site-mast[data-detail],.local-open');
  function playback(root, tick, onChange, restart) {
    const toggle=root.querySelector('[data-playback]');
    let manual=reduced.matches||saveData(), visible=false, focused=false, over=false, id, then=0;
    let contact=null, ended=false;
    function run(now) {
      id=0;
      if (!then) then=now;
      if(tick(Math.min(now-then,90))){
        then=0;ended=true;manual=true;sync();
        return;
      }
      then=now;
      id=requestAnimationFrame(run);
    }
    function sync() {
      const active=!manual && visible && !over && !focused && !contact && !pauseRequested();
      if(!active && id){cancelAnimationFrame(id);id=0;then=0;}
      if(active && !id) id=requestAnimationFrame(run);
      toggle.toggleAttribute('data-replay',ended);
      toggle.setAttribute('aria-label',(ended?'重播':manual?'播放':'暂停')+toggle.dataset.label);
      toggle.setAttribute('aria-pressed',String(!manual));
      root.dataset.playing=String(!!active);
      root.toggleAttribute('data-paused',manual);
      onChange?.(manual);
    }
    function pause(){manual=true;ended=false;sync();}
    toggle.hidden=false;
    toggle.addEventListener('click',()=>{
      manual=!manual;
      if(ended){ended=false;restart();}
      sync();
    });
    const port=root.querySelector('[data-track]');
    port.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){over=true;sync();}});
    port.addEventListener('pointerleave',()=>{over=false;sync();});
    port.addEventListener('focusin',()=>{focused=true;sync();});
    port.addEventListener('focusout',e=>{focused=port.contains(e.relatedTarget);sync();});
    // A finger travelling down the page can pass through a gallery. Hold
    // its clock during contact, and only take over on a horizontal gesture.
    port.addEventListener('pointerdown',event=>{
      if(event.pointerType==='mouse'){pause();return;}
      if(!event.isPrimary)return;
      contact={id:event.pointerId,x:event.clientX,y:event.clientY};
      sync();
    },{passive:true});
    port.addEventListener('pointermove',event=>{
      if(contact?.id!==event.pointerId)return;
      const dx=Math.abs(event.clientX-contact.x), dy=Math.abs(event.clientY-contact.y);
      if(!manual && dx>9 && dx>dy*1.2)pause();
    },{passive:true});
    function endContact(event){
      if(!contact || (event.pointerId!=null && contact.id!==event.pointerId))return;
      contact=null;sync();
    }
    for(const event of ['pointerup','pointercancel','lostpointercapture'])port.addEventListener(event,endContact,{passive:true});
    addEventListener('blur',endContact);
    port.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)>Math.abs(e.deltaY))pause();},{passive:true});
    // Measure the highest caption once on layout changes. While scrolling
    // let the browser tell us when the text has cleared the floating controls.
    const headings=[...port.querySelectorAll('.intro-header,.highlight-copy')];
    const controls=root.querySelector('.gallery-controls');
    let io,layoutKey='';
    const phoneShelf=root.classList.contains('work-gallery')&&matchMedia('(max-width:734px)');
    function alignDock(){
      const h=port.offsetHeight;
      if(!h)return;
      const trigger=Math.min(h,innerHeight)/2;
      const inset=parseFloat(getComputedStyle(controls).scrollMarginBottom)||0;
      const endOfText=Math.max(0,...headings.map(e=>e.offsetTop+e.offsetHeight));
      const clearance=endOfText+controls.offsetHeight+inset+12;
      const reveal=Math.min(h,Math.max(trigger,clearance));
      const below=!!phoneShelf?.matches;
      const key=[below,h,trigger,reveal].join('/');
      if(key===layoutKey)return;
      layoutKey=key;
      io?.disconnect();
      if(below){
        // A short phone can show the caption and just the top of the picture.
        // Keep that area touchable. Start only with a visible pause button.
        visible=false;
        sync();
        let inView=false,canPause=false;
        const threshold=trigger/h;
        io=new IntersectionObserver(entries=>{
          for(const e of entries){
            if(e.target===controls){
              canPause=e.isIntersecting && e.intersectionRatio>=.75;
              root.toggleAttribute('data-docked',e.isIntersecting || e.boundingClientRect.top<0);
            }else{
              inView=e.isIntersecting && e.intersectionRatio>=threshold;
            }
          }
          visible=inView && canPause;
          sync();
        },{threshold:[0,threshold,.75]});
        io.observe(port);
        io.observe(controls);
        return;
      }
      io=new IntersectionObserver(entries=>{
        const last=entries.at(-1);
        // On the way out leave the controls at the foot of the gallery.
        root.toggleAttribute('data-docked',last.boundingClientRect.top<=0 || last.intersectionRatio>=reveal/h);
        visible=last.isIntersecting && last.intersectionRatio>=trigger/h;
        sync();
      },{threshold:[0,trigger/h,reveal/h,1]});
      io.observe(port);
    }
    const layout=new ResizeObserver(alignDock);
    for(const element of [port,controls,...headings])layout.observe(element);
    window.addEventListener('resize',alignDock,{passive:true});
    alignDock();
    const state=new MutationObserver(sync);
    for (const node of document.querySelectorAll('html,.sprite,.site-mast,.local-nav'))
      state.observe(node,{attributes:true,attributeFilter:['open','data-menu','data-find','data-detail','data-open','class']});
    document.addEventListener('visibilitychange',sync);
    window.addEventListener('pagehide',()=>{contact=null;over=false;cancelAnimationFrame(id);id=0;then=0;});
    window.addEventListener('pageshow',sync);
    reduced.addEventListener('change',()=>{if(reduced.matches)pause();});
    network?.addEventListener?.('change',()=>{if(saveData())pause();});
    sync();
    return pause;
  }

  function setupGallery(root) {
    const port=root.querySelector('[data-track]');
    const slides=Array.from(root.querySelectorAll('[data-slide]'));
    const dots=Array.from(root.querySelectorAll('[data-dot]'));
    const note=root.querySelector('[data-announcement]');
    const count=slides.length;
    if(count<2 || dots.length!==count)return;
    const family=root.classList.contains('work-gallery');
    const chapters=family?[...document.querySelectorAll('.chapternav-item')]:[];
    const fragmentIndex=()=>family?slides.findIndex(el=>el.id===location.hash.slice(1)):-1;
    // Each complete pass comes to rest on the final card. A new pass
    // starts only when the reader activates Replay.
    const duration=5700,travel=1000;
    root.style.setProperty('--pages',String(count));
    let active=0, elapsed=0, scheduled=0, moving=false, internal=false, drag, blockedClick=false;
    let centers=[],measuredWidth=0;
    function revealChapter(index){
      const chapter=chapters[index];
      if(!chapter)return;
      const list=chapter.closest('.chapternav-list');
      if(list.scrollWidth<=list.clientWidth || list.matches(':focus-within'))return;
      const bounds=list.getBoundingClientRect(),item=chapter.getBoundingClientRect();
      // Keep the selected icon clear of the two 44-pixel paddles. Moving
      // this strip must never scroll the document or take focus from a dot.
      const start=item.left-bounds.left-44,end=item.right-bounds.right+44;
      const dx=start<0?start:end>0?end:0;
      if(dx)list.scrollBy({left:dx,behavior:reduced.matches||!root.hasAttribute('data-ready')?'instant':'smooth'});
    }
    function mark(index) {
      active=index;elapsed=0;
      slides.forEach((slide,i)=>{
        slide.toggleAttribute('data-current',i===index);
        for(const link of slide.querySelectorAll('a,button,input'))link.tabIndex=i===active?0:-1;
        if(chapters[i]){
          if(active===i)chapters[i].setAttribute('aria-current','location');
          else chapters[i].removeAttribute('aria-current');
        }
        dots[i].setAttribute('aria-current',String(active===i));
      });
      revealChapter(active);
      root.dataset.index=String(active);
      root.style.setProperty('--progress',root.hasAttribute('data-paused')?'1':'0');
    }
    function measure() {
      if(!port.clientWidth)return;
      measuredWidth=port.clientWidth;
      // Both outside edges share the heading gutter. The final stop on a
      // phone is shorter by the strip of neighbouring artwork in view.
      const end=port.scrollWidth-port.clientWidth;
      centers=slides.map(el=>Math.min(end,el.offsetLeft-slides[0].offsetLeft));
      scroll(active,false);
    }
    // Invert the x component of cubic-bezier(.45, 0, .55, 1). The time
    // curve is shared by pagination, keyboard steps and automatic changes.
    function ease(x){
      let p=x;
      for(let i=0;i<3;i++){
        p-=(p*(1.35+p*(.7*p-1.05))-x)/(1.35+2.1*p*(p-1));
      }
      return p*p*(3-2*p);
    }
    let flight=0;
    function interrupt(){
      if(!flight)return;
      cancelAnimationFrame(flight);
      flight=0;
      port.style.removeProperty('scroll-snap-type');
      internal=moving=false;
      clearTimeout(scheduled);
      scheduled=setTimeout(finish,160);
    }
    function scroll(index,smooth){
      const x=centers[index];
      if(!Number.isFinite(x))return;
      interrupt();
      clearTimeout(scheduled);
      const origin=port.scrollLeft;
      if(!smooth || Math.abs(origin-x)<2){
        port.scrollTo({left:x,behavior:'instant'});
        internal=moving=false;
        return;
      }
      const start=performance.now();
      internal=moving=true;
      port.style.scrollSnapType='none';
      function advance(now){
        const progress=Math.max(0,Math.min(1,(now-start)/travel));
        if(progress<1 && !document.hidden && !reduced.matches){
          port.scrollLeft=origin+(x-origin)*ease(progress);
          flight=requestAnimationFrame(advance);
          return;
        }
        port.scrollLeft=x;
        flight=0;
        port.style.removeProperty('scroll-snap-type');
        finish();
      }
      flight=requestAnimationFrame(advance);
    }
    // Touch momentum has priority over an in-progress automatic slide.
    port.addEventListener('pointerdown',interrupt,{passive:true});
    port.addEventListener('wheel',event=>{
      if(Math.abs(event.deltaX)>Math.abs(event.deltaY))interrupt();
    },{passive:true});
    function settle(){
      if(flight)scroll(active,false);
    }
    reduced.addEventListener('change',settle);
    document.addEventListener('visibilitychange',settle);
    window.addEventListener('pagehide',settle);
    function finish(){
      if(flight||drag||!port.clientWidth)return;
      clearTimeout(scheduled);
      // CSS re-snaps before ResizeObserver on rotation. Read coordinates
      // only when they belong to the same layout as the viewport.
      if(port.clientWidth!==measuredWidth){measure();return;}
      const at=centers.reduce((n,x,i)=>Math.abs(x-port.scrollLeft)<Math.abs(centers[n]-port.scrollLeft)?i:n,0);
      const logical=at;
      if(active!==logical){
        mark(logical);
        pause();
      }
      if(family && root.hasAttribute('data-paused') && fragmentIndex()>=0 && fragmentIndex()!==logical){
        history.replaceState(history.state,'','#'+slides[logical].id);
      }
      moving=false;
      internal=false;
    }
    function change(i, manual=false){
      const target=Math.max(0,Math.min(count-1,i));
      if(manual)pause();
      mark(target);
      scroll(target,!reduced.matches);
      if(manual)note.textContent='第 '+(active+1)+' 张，共 '+count+' 张';
    }
    const pause=playback(root,dt=>{
      if(moving || drag)return;
      elapsed+=dt;
      if(elapsed>=duration){
        if(active===count-1){elapsed=duration;return true;}
        change(active+1);
      }else root.style.setProperty('--progress',String(elapsed/duration));
    },paused=>{root.style.setProperty('--progress',paused?'1':String(elapsed/duration));},()=>change(0));
    port.addEventListener('scroll',()=>{
      if(flight||drag)return;
      if(!internal){
        moving=true;
        if(Math.abs(port.scrollLeft-centers[active])>6 && measuredWidth===port.clientWidth && !root.hasAttribute('data-paused'))pause();
      }
      clearTimeout(scheduled);
      scheduled=setTimeout(finish,140);
    },{passive:true});
    port.addEventListener('scrollend',()=>{if(!drag)finish();},{passive:true});
    dots.forEach((dot,i)=>dot.addEventListener('click',()=>change(i,true)));
    root.addEventListener('keydown',e=>{
      if(e.altKey || e.metaKey || e.ctrlKey || e.isComposing || e.defaultPrevented || e.target.closest('[data-playback]'))return;
      const i=({ArrowRight:active+1,ArrowLeft:active-1,Home:0,End:count-1})[e.key];
      if(i==null)return;
      e.preventDefault();change(i,true);
      if(e.target.matches('[data-dot]'))dots[active].focus({preventScroll:true});
      else if(e.target.closest('[data-slide]'))slides[active].querySelector('a')?.focus({preventScroll:true});
    });
    port.addEventListener('click',e=>{
      if(blockedClick){e.preventDefault();blockedClick=false;return;}
      if(e.button||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
      const at=slides.indexOf(e.target.closest('[data-slide]'));
      if(at<0 || at===active)return;
      if(family && Math.abs(port.scrollLeft-centers[at])<3){
        pause();mark(at);return;
      }
      e.preventDefault();change(at,true);
    });
    // Keep vertical touch scrolling and native link activation on every phone.
    // Pointer capture is only for a deliberate horizontal mouse drag.
    port.addEventListener('dragstart',e=>e.preventDefault());
    port.addEventListener('pointerdown',e=>{
      blockedClick=false;
      if(e.pointerType!=='mouse'||e.button!==0||!e.isPrimary)return;
      drag={id:e.pointerId,x:e.clientX,start:port.scrollLeft,origin:active,dx:0};
    });
    port.addEventListener('pointermove',e=>{
      if(drag?.id!==e.pointerId)return;
      const dx=e.clientX-drag.x;
      if(!drag.dx && Math.abs(dx)<6)return;
      if(!drag.dx){port.setPointerCapture(e.pointerId);port.style.scrollSnapType='none';}
      drag.dx=dx;
      port.scrollLeft=drag.start-dx;
    });
    function released(e){
      if(!drag||drag.id!==e.pointerId)return;
      const {origin,dx}=drag;drag=null;
      port.style.removeProperty('scroll-snap-type');
      if(!dx)return;
      blockedClick=true;setTimeout(()=>{blockedClick=false;},120);
      const towards=e.type==='pointercancel'||Math.abs(dx)<32?0:-Math.sign(dx);
      change(origin+towards,true);
    }
    for(const ev of ['pointerup','pointercancel','lostpointercapture','pointerleave'])port.addEventListener(ev,released);
    root.querySelector('.gallery-controls').hidden=false;
    const first=fragmentIndex();
    if(first>=0)pause();
    mark(Math.max(0,first));measure();
    if(family){
      // Native anchors own URL history and the vertical position. Synchronize
      // the horizontal reading position on direct links and back/forward.
      const align=()=>{
        const index=fragmentIndex();
        if(index>=0)change(index,true);
      };
      addEventListener('hashchange',align);
      for(const a of chapters)a.addEventListener('click',e=>{
        if(e.metaKey||e.altKey||e.shiftKey||e.ctrlKey||e.defaultPrevented)return;
        pause();
        if(location.hash===a.hash)align();
      });
      root.addEventListener('portfolio-restore-card',event=>{
        const at=slides.indexOf(event.target);
        if(at>=0){pause();mark(at);scroll(at,false);}
      });
      port.addEventListener('focusin',event=>{
        const at=slides.indexOf(event.target.closest('[data-slide]'));
        if(at>=0 && at!==active && event.target.matches(':focus-visible'))change(at,true);
      });
    }
    new ResizeObserver(measure).observe(port);
    root.dataset.ready='';
  }
  if(!window.IntersectionObserver || !window.ResizeObserver)return;
  document.querySelectorAll('[data-gallery]').forEach(setupGallery);
})();
