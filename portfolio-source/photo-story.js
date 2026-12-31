/* Every frame has a public URL. Moving through the strip changes that
   address in place so a single browser Back still returns to the referring item. */
(() => {
  'use strict';
  const article=document.querySelector('.photo-story');
  if(!article)return;
  const sequence=article.querySelector('.photo-sequence');
  const shots=[...sequence.querySelectorAll('[data-photo]')];
  const thumbs=[...article.querySelectorAll('.photo-thumb')];
  if(!shots.length || shots.length!==thumbs.length)return;
  const back=article.querySelector('[data-photo-return]');
  const prev=article.querySelector('#gallery-prev'),next=article.querySelector('#gallery-next');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const status=article.querySelector('.photo-caption');
  const initial=()=>Math.max(0,shots.findIndex(s=>s.id===location.hash.slice(1)));
  const motion=()=>reduced.matches?'instant':'smooth';
  let index=initial(),timer=0,drag=null,block=false,travel=null;
  const offset=i=>shots[i].offsetLeft-shots[0].offsetLeft;
  function mark(value,write){
    index=(value+shots.length)%shots.length;
    article.dataset.frame=shots[index].id;
    for (const [i,shot] of shots.entries()){
      shot.inert=i!==index;
      if(i===index)thumbs[i].setAttribute('aria-current','true');
      else thumbs[i].removeAttribute('aria-current');
    }
    const title=shots[index].querySelector('h2').textContent;
    status.textContent=title+'　'+(index+1)+' / '+shots.length;
    document.title=title+' - 狂疯水世界实机画面 - 马嘉程';
    if(write && location.hash!=='#'+shots[index].id){
      try{history.replaceState(history.state,'','#'+shots[index].id);}catch{}
    }
  }
  // A queued scrollend can refer to the previous photo. Keep the latest
  // button/keyboard destination authoritative until a visitor starts a
  // native gesture. Late image decodes and browser snap events can arrive
  // even after a completed scroll during a page transition.
  function interrupt(){
    clearTimeout(timer);
    travel=null;
  }
  function move(i,behavior=motion(),write=true){
    // A second input before the first settles supersedes that transition.
    if(travel!==null && Math.abs(offset(travel)-sequence.scrollLeft)>1)behavior='instant';
    interrupt();
    mark(i,write);
    travel=index;
    sequence.scrollTo({left:offset(index),behavior});
    if(behavior==='smooth')timer=setTimeout(()=>settle(true),560);
  }
  function settle(idle=false){
    if(drag||!sequence.clientWidth||location.hash==='#find')return;
    if(travel!==null){
      if(Math.abs(offset(travel)-sequence.scrollLeft)>1){
        if(!idle)return;
        sequence.scrollTo({left:offset(travel),behavior:'instant'});
      }
      clearTimeout(timer);
      return;
    }
    const nearest=shots.reduce((best,_,i)=>Math.abs(offset(i)-sequence.scrollLeft)<Math.abs(offset(best)-sequence.scrollLeft)?i:best,0);
    if(nearest!==index)mark(nearest,true);
  }
  sequence.addEventListener('scroll',()=>{
    clearTimeout(timer);timer=setTimeout(()=>settle(true),230);
  },{passive:true});
  sequence.addEventListener('scrollend',()=>settle(),{passive:true});
  sequence.addEventListener('touchstart',interrupt,{passive:true});
  sequence.addEventListener('wheel',e=>{if(e.deltaX||e.shiftKey)interrupt();},{passive:true});
  for(const [i,thumb] of thumbs.entries())thumb.addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button)return;
    e.preventDefault();move(i);
  });
  for (const [key,d] of [[prev,-1],[next,1]]){
    key.hidden=false;key.addEventListener('click',()=>move(index+d));
  }
  document.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.defaultPrevented||e.isComposing||
       document.querySelector('.sprite[data-open],.site-mast[data-detail],html[data-menu]')||
       e.target.closest('#globalnav,input,textarea,select'))return;
    if(e.key==='Escape'){e.preventDefault();back.click();return;}
    const to=({ArrowLeft:index-1,ArrowRight:index+1,Home:0,End:shots.length-1})[e.key];
    if(to==null || (e.key!=='ArrowLeft'&&e.key!=='ArrowRight' && !article.contains(e.target)))return;
    e.preventDefault();
    move(to);
    if(e.target.closest('.photo-thumb'))thumbs[index].focus({preventScroll:true});
    if(e.target.closest('[data-photo]'))shots[index].querySelector('a').focus({preventScroll:true});
  });
  sequence.addEventListener('dragstart',e=>e.preventDefault());
  sequence.addEventListener('pointerdown',e=>{
    interrupt();
    if(e.pointerType!=='mouse'||e.button!==0||!e.isPrimary)return;
    drag={id:e.pointerId,x:e.clientX,from:sequence.scrollLeft,delta:0};block=false;
  });
  sequence.addEventListener('pointermove',e=>{
    if(e.pointerId!==drag?.id)return;
    const dx=e.clientX-drag.x;
    if(!drag.delta&&Math.abs(dx)<6)return;
    if(!drag.delta){sequence.setPointerCapture(e.pointerId);sequence.style.scrollSnapType='none';}
    drag.delta=dx;sequence.scrollLeft=drag.from-dx;
  });
  function release(e){
    if(e.pointerId!==drag?.id)return;
    const dx=drag.delta;drag=null;
    if(!dx)return;
    block=true;setTimeout(()=>{block=false;},200);
    sequence.style.removeProperty('scroll-snap-type');
    move(index+(e.type==='pointerup'&&Math.abs(dx)>40?-Math.sign(dx):0));
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture','pointerleave'])sequence.addEventListener(name,release);
  sequence.addEventListener('click',e=>{if(block)e.preventDefault();},true);
  const ref=document.referrer && new URL(document.referrer);
  if(ref && ref.origin===location.origin && ref.pathname!==location.pathname){
    let name='返回';
    if(ref.pathname.endsWith('/water-world/brief.html'))name='玩法手册';
    else if(['/', '/index.html'].includes(ref.pathname))name='首页';
    else if(ref.pathname.includes('/projects/mad-water/'))name='游戏介绍';
    back.querySelector('span').textContent=name;back.href=ref.href;
    if(history.length>1)back.addEventListener('click',e=>{
      if(e.button||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
      e.preventDefault();history.back();
    });
  }
  article.dataset.ready='';
  function reveal(){
    move(initial(),'instant',false);
    // Fragment links refer to a photograph, not a vertical scroll position.
    window.scrollTo({top:0,behavior:'instant'});
  }
  reveal();
  if(window.ResizeObserver)new ResizeObserver(()=>move(index,'instant',false)).observe(sequence);
  else addEventListener('resize',()=>move(index,'instant',false));
  addEventListener('hashchange',()=>{
    if(location.hash!=='#find')reveal();
  });
  addEventListener('pageshow',event=>{
    if(document.querySelector('.sprite[data-open]'))return;
    if(event.persisted){move(initial(),'instant',false);return;}
    reveal();
    requestAnimationFrame(()=>{
      if(!document.documentElement.hasAttribute('data-find') && scrollY>0 && scrollY<=sequence.getBoundingClientRect().top+scrollY+1)
        window.scrollTo({top:0,behavior:'instant'});
    });
  });
})();
