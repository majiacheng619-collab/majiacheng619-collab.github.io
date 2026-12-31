/* One native, silent shot per page. A photo covers printing, disabled
   JavaScript, data-saving, reduced motion and unavailable video decoders. */
(() => {
  'use strict';
  const movie=document.querySelector('video[data-film]');
  if(!movie || !window.IntersectionObserver)return;
  const card=movie.closest('.tile-wrapper,.night-stage');
  const intro=movie.classList.contains('beacon-clip');
  const control=card.querySelector('[data-film-control]');
  const root=document.documentElement;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const connection=navigator.connection;
  const sources=[
    ['video/mp4; codecs="avc1.640028"', movie.dataset.film],
    ['video/webm; codecs="vp9"', movie.dataset.fallback]
  ].filter(([type,url])=>url && movie.canPlayType(type)).map(([,url])=>url);
  if(!sources.length || (!intro && !control))return;
  const blocked=()=>reduce.matches||connection?.saveData||/^([sS]low-)?2g$/.test(connection?.effectiveType);
  let suspended=false;
  const covered=()=>document.hidden||suspended||root.hasAttribute('data-find')||root.hasAttribute('data-menu')||
    document.querySelector('.site-mast[data-detail]');
  const skipped=()=>scrollY>32||location.hash||innerHeight<440;
  // Navigation to a section, back navigation, a slow page or a restricted
  // network should land directly on the requested content.
  if(intro && (blocked() || covered() || skipped() ||
    performance.getEntriesByType?.('navigation')?.[0]?.type==='back_forward'))return;

  movie.muted=true;
  let pending=false, paused=false, complete=false, failed=false, inFrame=false;
  let attempting=0, sourceIndex=0, ticket=0, limit=0;
  let probe=0,recoveries=0;
  const actions={play:'播放',pause:'暂停',replay:'重播'};
  const changes=new MutationObserver(sync);
  const observer=new IntersectionObserver(([entry])=>{
    const visible=entry.intersectionRect.height;
    // Avoid spending the opening shot on a sliver below the fold. Keep
    // playback through small adjustments until the picture leaves the screen.
    inFrame=entry.isIntersecting && visible>0 && (inFrame || entry.intersectionRatio>=.52);
    if(intro && !inFrame){finish();return;}
    sync();
  },{threshold:[0,.52]});

  // Pull back from the rotating glass optic to the light on the boat.
  // Coordinates are measured on the two photographs, inside object-fit:contain.
  const hull=intro?card.querySelector('.night-vessel'):null;
  let x=0,y=0,ratio=0;
  const unit=n=>Math.max(0,Math.min(n,1));
  const smooth=n=>n*n*(3-2*n);
  function measure(){
    const portrait=matchMedia('(max-width:734px)').matches;
    const w=hull.clientWidth,h=hull.clientHeight;
    const aspect=portrait?2/3:2;
    const width=Math.min(w,h*aspect),height=width/aspect;
    x=width*(portrait ? .031 : .169);
    y=height*(portrait ? -.326 : -.295);
    ratio=.043*height/Math.max(1,Math.min(w,h));
  }
  function frame(){
    ticket=0;
    if(movie.paused || complete || failed || !card.hasAttribute('data-screening'))return;
    const time=movie.currentTime;
    const t=unit((time-1.66)/1.29), pull=smooth(t);
    const lamp=1-(1-ratio)*pull;
    const scale=1+1.8*(1-t)**3;
    const show=smooth(unit((t-.31)/.60));
    const macro=1+.21*(1-smooth(unit((time-.55)/.95)));
    movie.style.opacity=String(1-smooth(unit((t-.58)/.4)));
    movie.style.transform='translate3d('+(x*pull)+'px,'+(y*pull)+'px,0) scale('+(lamp*macro)+')';
    hull.style.opacity=String(show);
    if(show>0)hull.style.transform='translate3d('+(x*(pull-scale))+'px,'+(y*(pull-scale))+'px,0) scale('+scale+')';
    ticket=requestAnimationFrame(frame);
  }
  function update(){
    if(!control)return;
    control.hidden=failed||blocked();
    const key=complete?'replay':(paused||(!pending && movie.paused))?'play':'pause';
    if(control.dataset.action===key)return;
    control.dataset.action=key;
    control.setAttribute('aria-label',actions[key]+'麦克风动画');
  }
  // Some media engines emit playing, then wait with fully buffered
  // frames. Only recover a stalled, visible, user-enabled presentation.
  // Reuse the same bytes and seek less than half a frame. A slow download
  // stays on its poster with a manual retry instead of fetching another file.
  function watch(still=0){
    clearTimeout(probe);
    const time=movie.currentTime;
    probe=setTimeout(()=>{
      if(complete || failed || paused || !inFrame || covered() || blocked() ||
         !movie.hasAttribute('src') || movie.ended || movie.playbackRate===0)return;
      if(Math.abs(movie.currentTime-time)>.02){watch();return;}
      const ranges=movie.buffered;
      const ready=movie.readyState>=2 && ranges.length &&
        ranges.end(ranges.length-1)>=Math.min(time+.3,movie.duration-.02);
      if(ready && !movie.seeking && recoveries<2){
        recoveries++;
        stop();
        try{movie.currentTime=Math.min(time+.012,movie.duration-.001);}catch{}
        start();
      }else if(still<(ready?1:5)){
        watch(still+1);
      }else if(intro){
        finish();
      }else{
        stop();
        paused=true;
        card.removeAttribute('data-screening');
        update();
      }
    },780);
  }
  function stop(){
    clearTimeout(probe);
    if(pending || !movie.paused){attempting++;pending=false;movie.pause();}
    if(ticket){cancelAnimationFrame(ticket);ticket=0;}
  }
  function restore(){
    stop();
    if(movie.hasAttribute('src')){
      movie.removeAttribute('src');
      movie.load();
    }
    movie.hidden=true;
    card.removeAttribute('data-screening');
    update();
  }
  function finish(){
    // The marquee is a one-time transition. It has no independent controls,
    // no replay on scroll-back and no work left after the static hero appears.
    complete=true;
    clearTimeout(limit);
    observer.disconnect();
    changes.disconnect();
    removeEventListener('scroll',sync);
    removeEventListener('hashchange',sync);
    removeEventListener('resize',measure);
    removeEventListener('pageshow',showPage);
    removeEventListener('pagehide',hidePage);
    reduce.removeEventListener('change',sync);
    connection?.removeEventListener?.('change',sync);
    document.removeEventListener('visibilitychange',sync);
    restore();
    card.removeAttribute('data-loading');
    hull.style.removeProperty('transform');
    hull.style.removeProperty('opacity');
    movie.style.removeProperty('transform');
    movie.style.removeProperty('opacity');
    movie.removeAttribute('poster');
  }
  function fail(){
    if(!movie.hasAttribute('src'))return;
    // An advertised decoder can reject a particular profile. Try the other
    // local format once, then revert to the full photo.
    failed=++sourceIndex>=sources.length;
    if(intro && (failed || card.hasAttribute('data-screening'))){finish();return;}
    restore();
    if(!failed)sync();
  }
  function start(){
    if(pending || !movie.paused)return;
    const id=++attempting;
    if(!movie.hasAttribute('src')){
      // Time media loading from the actual request. On a busy device the
      // first intersection callback may arrive well after DOMContentLoaded.
      if(intro){clearTimeout(limit);limit=setTimeout(finish,2400);}
      movie.hidden=false;
      movie.src=sources[sourceIndex];
    }
    pending=true;
    watch();
    const denied=error=>{
      if(id!==attempting)return;
      if(error?.name==='NotSupportedError'){fail();return;}
      if(intro){finish();return;}
      pending=false;
      paused=true;
      update();
    };
    try{movie.play()?.catch(denied);}catch(error){denied(error);}
  }
  function sync(){
    if(intro && complete)return;
    if(intro && (failed||blocked()||covered()||skipped())){finish();return;}
    if(failed || blocked()){restore();return;}
    if(!inFrame || covered() || paused || complete)stop();
    else start();
    update();
  }
  movie.addEventListener('playing',()=>{
    pending=false;
    if(blocked()||!inFrame||covered()||paused||complete){sync();return;}
    const first=!card.hasAttribute('data-screening');
    card.setAttribute('data-screening','');
    if(intro){
      if(first){clearTimeout(limit);limit=setTimeout(finish,4600);}
      measure();
      if(!ticket)frame();
      card.removeAttribute('data-loading');
    }
    update();
  });
  movie.addEventListener('pause',update);
  movie.addEventListener('ended',()=>{
    clearTimeout(probe);
    if(intro){finish();return;}
    complete=true;
    pending=false;
    // The still is the same camera pose rendered at 1800px. Only uncover
    // it when it has decoded, so the shot never ends on a blank tile.
    const still=card.querySelector('.tile-image-wrapper img');
    if(still?.complete && still.naturalWidth>movie.videoWidth){
      still.decode().then(()=>{
        if(complete && movie.ended)card.removeAttribute('data-screening');
      }).catch(()=>{});
    }
    update();
  });
  movie.addEventListener('error',fail);
  control?.addEventListener('click',()=>{
    const play=control.dataset.action!=='pause';
    if(complete){movie.currentTime=0;complete=false;}
    paused=!play;
    if(play)inFrame=true;
    sync();
  });
  function hidePage(){suspended=true;sync();}
  function showPage(){suspended=false;sync();}
  if(intro){
    card.setAttribute('data-loading','');
    movie.poster=movie.dataset.cover;
    movie.hidden=false;
    limit=setTimeout(finish,3800);
    addEventListener('scroll',sync,{passive:true});
    addEventListener('hashchange',sync);
    addEventListener('resize',measure);
  }
  observer.observe(movie.parentElement);
  update();
  changes.observe(root,{attributes:true,attributeFilter:['data-find','data-menu']});
  changes.observe(document.querySelector('.site-mast'),{attributes:true,attributeFilter:['data-detail']});
  document.addEventListener('visibilitychange',sync);
  addEventListener('pagehide',hidePage);
  addEventListener('pageshow',showPage);
  reduce.addEventListener('change',sync);
  connection?.addEventListener?.('change',sync);
})();
