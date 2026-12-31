/* A single scroll clock for artwork. Layout, links and text never move with it. */
(() => {
  'use strict';
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const network=navigator.connection;
  const budget=()=>network?.saveData||/^([sS]low-)?2g$/.test(network?.effectiveType);
  const clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n));
  const ease=n=>n*n*(3-2*n);
  const film=document.querySelector('[data-sequence]');
  const clip=document.querySelector('.live-tile video[data-film]');
  const elements=new Map();
  let observer, ticket=0, generation=0;
  const visible=new Set();
  const targets='.tile-image-wrapper,.hero-product-visual,.case-media,.detail-certificate,.night-vessel';
  for(const node of document.querySelectorAll(targets)){
    if(node.querySelector('.course-film'))continue;
    const image=node.querySelector('img');
    if(image)elements.set(node,image);
  }
  const inactive=()=>reduce.matches || document.hidden || document.documentElement.hasAttribute('data-find');
  const request=()=>{
    if(!ticket && !inactive())ticket=requestAnimationFrame(paint);
  };

  /* 72 real perspectives from a 3D scene. Decode at most the current and the
     adjoining sheets. The still remains visible until we have a composited frame. */
  function sequence(view){
    if(!view)return null;
    const poster=view.querySelector('img'), canvas=view.querySelector('canvas');
    const ctx=canvas.getContext('2d',{alpha:false});
    if(!ctx)return null;
    const urls=view.dataset.sequence.split(' ').map(file=>new URL(file,poster.src).href);
    const pages=new Map(), span=12, end=span*urls.length-1;
    let wanted=0, direction=1, last=-1, failed=false;
    // On a direct visit, introduce the box at its initial camera position.
    // A gesture takes over immediately, with no playback or scroll inertia.
    let opening=!scrollY && (!location.hash || location.hash==='#ecommerce');
    let firstPosition=-1, elapsed=0, previousTime=0, fallback=0;
    const showStill=()=>{clearTimeout(fallback);view.removeAttribute('data-priming');};
    function prime(){
      if(failed || !opening)return;
      // Avoid showing an open box for one frame before the closed lid arrives.
      // A missing or slow image must never leave the illustration blank.
      view.setAttribute('data-priming','');
      fallback=setTimeout(()=>{opening=false;showStill();},740);
      prepare(0);
    }
    function release(){
      showStill();
      if(firstPosition>=0)opening=false;
      pages.clear();
      last=-1;
      canvas.hidden=true;
      delete view.dataset.frame;
    }
    function prepare(n){
      if(n<0||n>=urls.length||pages.has(n)||failed)return;
      const item={img:new Image(),ready:false}, id=generation;
      pages.set(n,item);
      const img=item.img;
      img.decoding='async';
      img.onload=async()=>{
        try{
          if(img.decode)await img.decode();
          if(id!==generation||pages.get(n)!==item)return;
          if(img.width!==4*canvas.width||img.height!==3*canvas.height)throw Error('Invalid sheet dimensions');
          item.ready=true;request();
        }catch{if(id===generation && pages.get(n)===item){failed=true;release();}}
      };
      img.onerror=()=>{if(pages.get(n)===item){failed=true;release();}};
      img.src=urls[n];
    }
    function draw(progress,time){
      if(failed)return;
      const target=Math.round(progress*end);
      if(firstPosition<0)firstPosition=target;
      if(opening && (target<5 || Math.abs(target-firstPosition)>1))opening=false;
      let next=target;
      if(opening){
        // Stall the short reveal while decoding, never skip entire frames
        // when a tab is interrupted, and do not spin while waiting on IO.
        if(previousTime && wanted===last)elapsed+=Math.min(45,time-previousTime);
        previousTime=time;
        const duration=Math.max(620,firstPosition*24);
        if(elapsed>=duration)opening=false;
        else next=Math.round(target*ease(elapsed/duration));
      }
      if(next!==wanted)direction=Math.sign(next-wanted);
      wanted=next;
      const index=Math.floor(wanted/span), pos=wanted%span;
      const neighbor=opening?index+1:index+(pos<3?-1:pos>8?1:direction);
      for(const n of pages.keys())if(n!==index && n!==neighbor)pages.delete(n);
      prepare(index);
      const item=pages.get(index);
      if(!item?.ready)return;
      prepare(neighbor);
      if(opening)request();
      if(wanted===last)return;
      const w=canvas.width;
      ctx.drawImage(item.img,(pos%4)*w,Math.floor(pos/4)*w,w,w,0,0,w,w);
      if(last===-1)showStill();
      last=wanted;
      canvas.hidden=false;
      view.dataset.frame=String(last);
    }
    return {draw,release,prime};
  }
  const player=sequence(film);
  const desktop=matchMedia('(min-width:835px)');
  const stage=film?.closest('.case-layout');
  function paint(time){
    ticket=0;
    if(inactive())return;
    const vh=innerHeight;
    const measurements=[];
    for(const el of visible)measurements.push([el,el.getBoundingClientRect()]);
    for(const [el,rect] of measurements){
      if(rect.height===0)continue;
      if(el===film){
        // On wide screens the artwork can stick while its section advances.
        const top=desktop.matches && stage ? stage.getBoundingClientRect().top+parseFloat(getComputedStyle(stage).paddingTop) : rect.top;
        const point=top+rect.height*.45;
        player.draw(clamp((vh*.94-point)/(vh*.68)),time);
        continue;
      }
      const image=elements.get(el);
      // The image arrives large and eases to its uninterrupted reading size.
      const entry=1-ease(clamp((vh-rect.top)/Math.min(vh*.66,rect.height*1.3)));
      const exit=ease(clamp((-rect.top+rect.height*.08)/(rect.height*.98)));
      const first=el.closest('.course-tile');
      const zoom=1+(first ? .06 : .18)*entry+exit*.14;
      const dy=(first?0:entry*28)-exit*11;
      const transform='translate3d(0,'+dy.toFixed(2)+'px,0) scale('+zoom.toFixed(4)+')';
      if(image.style.transform!==transform){
        image.style.transform=transform;
        if(clip && el===clip.parentElement)clip.style.transform=transform;
      }
    }
  }
  function reset(){
    ++generation;
    if(ticket)cancelAnimationFrame(ticket);
    ticket=0;observer?.disconnect();visible.clear();player?.release();
    for(const el of elements.values())el.style.removeProperty('transform');
    clip?.style.removeProperty('transform');
  }
  function watch(){
    reset();
    if(inactive()||!window.IntersectionObserver)return;
    observer=new IntersectionObserver((entries)=>{
      for(const {target,isIntersecting} of entries){
        if(isIntersecting)visible.add(target);
        else{
          visible.delete(target);
          if(target===film)player.release();
        }
      }
      request();
    },{rootMargin:'140px 0px'});
    for(const el of elements.keys())observer.observe(el);
    if(player && !budget()){player.prime();observer.observe(film);}
  }
  // Skip the effect if the tab is restored mid-scroll or the user prefers stills.
  const lead=document.querySelector('.course-tile .tile-image-wrapper');
  async function presentLead(){
    const artwork=lead?.querySelector('img');
    if(!artwork || !lead.animate || location.hash || inactive() || budget())return;
    // The browser can take longer to receive the image than to finish the
    // animation. Keep the final layout visible if the visitor has moved on.
    try{await artwork.decode?.();}catch{return;}
    if(inactive() || budget() || scrollY>=4 || location.hash || document.documentElement.hasAttribute('data-menu'))return;
    const intro=lead.animate([{transform:'scale(1.24) translateY(4%)'},{transform:'scale(1) translateY(0)'}],
      {duration:1120,easing:'cubic-bezier(.19,.77,.22,1)',delay:40,fill:'backwards'});
    const stop=()=>intro.cancel();
    reduce.addEventListener('change',stop,{once:true});
    document.addEventListener('visibilitychange',stop,{once:true});
    intro.finished.catch(()=>{}).finally(()=>{
      reduce.removeEventListener('change',stop);document.removeEventListener('visibilitychange',stop);
    });
  }
  presentLead();
  if(elements.size||film){
    watch();
    addEventListener('resize',request,{passive:true});
    addEventListener('scroll',request,{passive:true});
    document.addEventListener('visibilitychange',watch);
    reduce.addEventListener('change',watch);
    network?.addEventListener?.('change',watch);
    addEventListener('pagehide',reset);
    addEventListener('pageshow',e=>{if(e.persisted)watch();});
    new MutationObserver(watch).observe(document.documentElement,{attributes:true,attributeFilter:['data-find']});
  }
})();
