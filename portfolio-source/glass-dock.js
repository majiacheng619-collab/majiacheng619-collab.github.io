/* Global navigation. Anchors remain usable without a script. Only the compact
 * view needs a separate list state. Wide dropdowns keep their top-level link. */
(() => {
  'use strict';
  function navigate(state, action, compact) {
    switch (action.kind) {
      case 'toggle': return compact && !state ? 'main' : '';
      case 'open': return action.name;
      case 'back': return compact && state && state !== 'main' ? 'main' : '';
      case 'dismiss': return '';
      default: return state;
    }
  }
  function step(index, count, key) {
    if (key === 'Home') return 0;
    if (key === 'End') return count - 1;
    if (key === 'ArrowDown' || key === 'ArrowRight') return (index + 1) % count;
    if (key === 'ArrowUp' || key === 'ArrowLeft') return (index + count - 1) % count;
    return index;
  }
  if (typeof document === 'undefined') {
    if (typeof module !== 'undefined') module.exports = { navigate, step };
    return;
  }
  const mast=document.getElementById('globalheader');
  if (!mast) return;
  const nav=mast.querySelector('#globalnav'), html=document.documentElement;
  const menu=nav.querySelector('.globalnav-menutrigger'), back=nav.querySelector('.globalnav-return');
  const list=nav.querySelector('.globalnav-list'), shade=mast.querySelector('.globalnav-curtain');
  const items=[...list.querySelectorAll('[data-category]')].map(row=>({
    name:row.dataset.category, row, anchor:row.querySelector('a'), button:row.querySelector('button'),
    panel:document.getElementById('nav-'+row.dataset.category)
  }));
  const compact=matchMedia('(max-width: 833px)'), limited=matchMedia('(prefers-reduced-motion: reduce)');
  const reading=[...document.querySelectorAll('body > main,body > footer,body > .sprite,body > .skip-link')];
  const owner=nav.querySelector('.site-owner');
  let state='', timer=0, levelY=0, readingY=null, closing;
  const sweep='cubic-bezier(.4,0,.6,1)';
  const flyout=nav.querySelector('.globalnav-submenus');
  // A non-interactive closing layer hands the page back to input immediately.
  // It has no links, cloned IDs or extra stops in the accessibility tree.
  function retract(height,small) {
    const backdrop=document.createElement('div');
    backdrop.className='globalnav-exit';backdrop.setAttribute('aria-hidden','true');
    backdrop.style.height=height+'px';mast.append(backdrop);
    const animation=backdrop.animate([{transform:'scaleY(1)'},{transform:'scaleY(0)'}],
       {duration:small?426:240,easing:sweep,fill:'both'});
    closing=animation;
    animation.finished.catch(()=>{}).finally(()=>{
      backdrop.remove();if(closing===animation)closing=null;
    });
  }
  const visible=node=>!node.closest('[hidden],[inert]') && node.getClientRects().length && getComputedStyle(node).visibility==='visible';
  const focus=node=>{
    if(!node)return;
    node.focus({preventScroll:true});
    // Scroll just the open list, never the page underneath it.
    const port=node.closest('.globalnav-panel,.globalnav-list');
    if(!port || port.scrollHeight<=port.clientHeight)return;
    const item=node.getBoundingClientRect(), box=port.getBoundingClientRect();
    if(item.top<box.top)port.scrollTop+=item.top-box.top;
    else if(item.bottom>box.bottom)port.scrollTop+=item.bottom-box.bottom;
  };
  const group=name=>items.find(item=>item.name===name);
  const cancel=()=>{ clearTimeout(timer); timer=0; };
  function set(action, where=''){
    cancel();
    const old=state, small=compact.matches;
    const before=old?(small?list.clientHeight || group(old)?.panel.clientHeight:flyout.offsetHeight):0;
    if (state || action.kind!=='dismiss')closing?.cancel();
    if(!old && small && (action.kind==='open'||action.kind==='toggle'))readingY=scrollY;
    state=navigate(old,action,small);
    if (small && old==='main') levelY=list.scrollTop;
    if (state && old!==state) document.dispatchEvent(new Event('portfolio-navigation-open'));
    const detail=!!state && state!=='main';
    mast.dataset.panel=state;
    mast.toggleAttribute('data-detail',detail);
    html.toggleAttribute('data-menu',!!state && small);
    menu.hidden=!small;
    menu.setAttribute('aria-expanded',String(!!state && small));
    menu.setAttribute('aria-label',state && small?'完成':'打开菜单');
    back.hidden=!detail || !small;
    list.inert=small && state!=='main';
    owner.inert=!!state && small;
    shade.hidden=!state || small;
    reading.forEach(n=>n.inert=(!!state && small)||(html.hasAttribute('data-find')&&!n.classList.contains('sprite')));
    for (const item of items) {
      const active=item.name===state;
      item.button.hidden=!small;
      item.anchor.hidden=small;
      item.button.setAttribute('aria-expanded',String(active));
      item.anchor.setAttribute('aria-expanded',String(active));
      item.anchor.setAttribute('aria-controls',item.panel.id);
      item.panel.hidden=!active;
      if(active && old!==state) item.panel.scrollTop=0;
    }
    if (state==='main') list.scrollTop=old?levelY:0;
    if(!state && readingY!==null){
      if(scrollY!==readingY)window.scrollTo({top:readingY,behavior:'instant'});
      readingY=null;
    }
    const chosen=group(state);
    if (where==='toggle') focus(menu);
    if (where==='previous') focus(small?group(old)?.button:group(old)?.anchor);
    if (where==='first') focus(chosen?chosen.panel.querySelector('a'):list.querySelector('.globalnav-feature'));
    if (!limited.matches && state && state!==old) {
      const target=chosen?.panel || list;
      const play=(element,frames,opts)=>{
        if (!element?.animate) return;
        element.getAnimations().filter(a=>a.id==='nav-motion').forEach(a=>a.cancel());
        element.animate(frames,{id:'nav-motion',fill:'backwards', ...opts});
      };
      if (small && old) {
        play(target,[{opacity:0,transform:'translateX('+(detail?32:-32)+'px)'},{opacity:1,transform:'none'}],
             {duration:240,easing:'ease-out'});
      } else {
        if (small) {
          play(mast,[{clipPath:'inset(0 0 calc(100% - 48px))'},{clipPath:'inset(0 0 0%)'}],
               {duration:426,easing:sweep});
        } else {
          play(flyout,[{height:before+'px'},{height:target.offsetHeight+'px'}],{duration:240,easing:sweep});
        }
        const links=target.querySelectorAll(small?'.globalnav-feature,.globalnav-item':'.globalnav-group');
        links.forEach((el,i)=>play(el,
          [{opacity:0,transform:'translateY(-10px)'},{opacity:1,transform:'none'}],
          {duration:small?240:320,delay:small?200+i*20:80+i*20,easing:'ease-out'}));
      }
    } else if(!state) {
      for (const a of mast.getAnimations?.({subtree:true})||[]) if (a.id==='nav-motion') a.cancel();
      if(old && before && !limited.matches && !action.instant && mast.animate)retract(before,small);
    }
  }
  const close=(restore=false,instant=false)=>set({kind:'dismiss',instant},restore?(compact.matches?'toggle':'previous'):'');
  function enter(name,focusFirst=false) {
    set({kind:'open',name},focusFirst?'first':'');
  }
  menu.addEventListener('click',()=>set({kind:'toggle'}, state?'toggle':'first'));
  back.addEventListener('click',()=>set({kind:'back'},'previous'));
  shade.addEventListener('click',()=>close());
  for(const item of items) {
    item.row.addEventListener('pointerenter',e=>{
      if(compact.matches || e.pointerType!=='mouse')return;
      cancel();
      timer=setTimeout(()=>enter(item.name),state?60:145);
    });
    item.row.addEventListener('pointerleave',cancel);
    item.button.addEventListener('click',()=>enter(item.name,true));
    item.anchor.addEventListener('keydown',e=>{
      if(e.key!=='ArrowDown' && e.key!==' ')return;
      e.preventDefault(); enter(item.name,true);
    });
    item.anchor.addEventListener('click',e=>{
      if(e.pointerType==='touch' && state!==item.name && !compact.matches){
        e.preventDefault();enter(item.name);
      }
    });
    item.panel.addEventListener('pointerenter',cancel);
  }
  for(const control of [owner,nav.querySelector('.mast-tools')]){
    control.addEventListener('pointerenter',()=>{if(!compact.matches)close();});
  }
  nav.addEventListener('pointerleave',e=>{
    cancel();
    if (!compact.matches && state && e.pointerType==='mouse' && !group(state)?.panel.contains(document.activeElement))
      timer=setTimeout(()=>close(),175);
  });
  nav.addEventListener('click',e=>{
    const a=e.target.closest('a');
    if(!a || e.defaultPrevented || e.altKey || e.metaKey || e.ctrlKey || e.shiftKey)return;
    if(state)close(false,true);
    if(!a.hasAttribute('download') && !a.target && /^https?:/.test(a.protocol))
      nav.dispatchEvent(new CustomEvent('portfolio-dock-navigate',{detail:{href:a.href,keyboard:e.detail===0}}));
  });
  nav.addEventListener('keydown',e=>{
    if(e.altKey || e.ctrlKey || e.metaKey || e.isComposing || e.defaultPrevented)return;
    const small=compact.matches, active=group(state);
    if(e.key==='Escape' && state){
      e.preventDefault();set({kind:'back'},active?'previous':'toggle');return;
    }
    if(e.key==='Tab' && state && small) {
      const entries=[...nav.querySelectorAll('a,button')].filter(visible);
      const i=entries.indexOf(e.target), n=entries.length;
      if(i<0||(!e.shiftKey && i===n-1)||(e.shiftKey && i===0)){
        e.preventDefault(); focus(entries[e.shiftKey?n-1:0]);
      }
      return;
    }
    if(e.key==='ArrowLeft' && small && active) {
      e.preventDefault();set({kind:'back'},'previous');return;
    }
    const panel=e.target.closest('.globalnav-panel');
    const entries=panel?[...panel.querySelectorAll('a')]:
      [...nav.querySelectorAll('.globalnav-content a,.globalnav-content button')].filter(visible);
    const i=entries.indexOf(e.target);
    if(i<0)return;
    if(small && e.key==='ArrowRight' && e.target.closest('[data-category]')){
      e.preventDefault(); e.target.click();return;
    }
    const j=step(i,entries.length,e.key);
    if(j!==i){e.preventDefault();focus(entries[j]);}
  });
  document.addEventListener('focusin',e=>{
    if(state && !compact.matches && !nav.contains(e.target))close();
  });
  document.addEventListener('keydown',e=>{
    if(state && !e.defaultPrevented && e.key==='Escape'){e.preventDefault();close(true);}
  });
  document.addEventListener('portfolio-search',()=>close(false,true));
  window.addEventListener('pagehide',()=>{closing?.cancel();close(false,true);});
  compact.addEventListener('change',()=>{
    const active=nav.contains(document.activeElement);
    const selected=group(state);
    close();
    if(active)focus(compact.matches?menu:selected?.anchor||owner);
  });
  window.addEventListener('resize',cancel,{passive:true});
  if(document.body.classList.contains('catalog-page')){
    let last=scrollY;
    const show=()=>{last=scrollY;mast.removeAttribute('data-away');};
    const follow=()=>{
      const y=Math.max(0,scrollY);
      if(!compact.matches || limited.matches || state || html.hasAttribute('data-find') || y<48){show();return;}
      if(Math.abs(y-last)<12)return;
      mast.toggleAttribute('data-away',y>last);
      last=y;
    };
    addEventListener('scroll',follow,{passive:true});
    mast.addEventListener('focusin',show);
    compact.addEventListener('change',show);
    limited.addEventListener('change',show);
    addEventListener('pageshow',show);
  }
  const narrow=compact;
  for(const column of document.querySelectorAll('.footer-directory details')) {
    const sync=()=>{column.open=!narrow.matches;column.querySelector('summary').tabIndex=narrow.matches?0:-1;};
    column.addEventListener('click',e=>{if(!narrow.matches && e.target.closest('summary'))e.preventDefault();});
    narrow.addEventListener('change',sync);sync();
  }
  html.classList.replace('no-js','js');
  close();
})();
