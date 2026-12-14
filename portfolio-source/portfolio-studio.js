/* Actual previews and direct contact utilities, progressively enhanced. */
(() => {
  'use strict';
  if (!document.body.matches('.home-page,.inner-page')) return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  for(const workbench of document.querySelectorAll('[data-studio-preview]')) {
    const tabs=[...workbench.querySelectorAll('[data-studio-tab]')];
    const panels=[...workbench.querySelectorAll('[data-studio-panel]')];
    if(!tabs.length||tabs.length!==panels.length)continue;
    let active=0,transitions=[];
    const finish=()=>{ for(const effect of transitions)effect.cancel();transitions=[]; };
    document.addEventListener('visibilitychange',finish);
    workbench.addEventListener('focusin',e=>{if(e.target.closest('[data-studio-panel]'))finish();});

    const tablist=workbench.querySelector('[role="tablist"]');
    function measureSelection(){
      const selected=tabs[active];
      tablist.style.setProperty('--studio-tab-x',selected.offsetLeft+'px');
      tablist.style.setProperty('--studio-tab-width',selected.offsetWidth+'px');
    }
    function select(index,focus=false,animate=true){
      if(index<0||index>=tabs.length)return;
      const before=workbench.getBoundingClientRect().height;
      finish();
      const direction=Math.sign(index-active);
      // Keep the chosen work on this history entry when returning from a case.
      if (animate && active !== index) {
        try { history.replaceState({...history.state, studioWork:tabs[index].dataset.studioTab}, ''); }
        catch { /* Selection also works when history writes are unavailable. */ }
      }
      active=index;
      if(animate&&direction)document.dispatchEvent(new Event('portfolio-work-change'));
      tabs.forEach((tab,i)=>{tab.setAttribute('aria-selected',String(i===index));tab.tabIndex=i===index?0:-1;});
      panels.forEach((panel,i)=>{panel.hidden=i!==index;panel.tabIndex=i===index?0:-1;});
      measureSelection();
      if(focus)tabs[index].focus({preventScroll:true});
      if(direction&&animate&&!reduced.matches&&panels[index].animate){
        const after=workbench.getBoundingClientRect().height;
        const ease='cubic-bezier(.22,1,.36,1)';
        const art=panels[index].querySelector('.studio-panel-media');
        const copy=panels[index].querySelector('.studio-panel-copy');
        transitions=[
          workbench.animate([{height:before+'px'},{height:after+'px'}],{duration:460,easing:ease}),
          art.animate([
            {opacity:.3,transform:'perspective(960px) translateX('+direction*38+'px) rotateY('+direction*-12+'deg) scale(.94)'},
            {opacity:1,transform:'none'}
          ],{duration:580,easing:ease}),
          copy.animate([{opacity:.2,translate:direction*-14+'px 8px'},{opacity:1,translate:'0 0'}],
            {duration:420,delay:60,fill:'backwards',easing:ease})
        ];
      }
    }
    tabs.forEach((tab,index)=>{
      tab.addEventListener('click',()=>select(index));
      tab.addEventListener('keydown',event=>{
        if(event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
        const focused=tabs.indexOf(event.currentTarget);
        const current=focused<0?active:focused;
        let index;
        if(event.key==='ArrowRight')index=(current+1)%tabs.length;
        else if(event.key==='ArrowLeft')index=(current-1+tabs.length)%tabs.length;
        else if(event.key==='Home')index=0;
        else if(event.key==='End')index=tabs.length-1;
        else return;
        event.preventDefault();select(index,true);
      });
    });
    workbench.querySelector('[role="tablist"]').hidden=false;
    workbench.classList.add('is-interactive');
    const restoreSelection=()=>{
      const saved=tabs.findIndex(tab=>tab.dataset.studioTab===history.state?.studioWork);
      select(Math.max(saved,0),false,false);
    };
    restoreSelection();
    addEventListener('popstate',restoreSelection);
    workbench.dataset.studioReady='true';
    if('ResizeObserver' in window)new ResizeObserver(measureSelection).observe(tablist);
    document.fonts?.ready.then(measureSelection);
    // A horizontal gesture changes the actual work preview; vertical scrolling stays native.
    let gesture=null,suppressClick=false,clickTimer;
    const clearGesture=()=>{
      if(gesture){gesture.panel.style.removeProperty('translate');gesture.panel.removeAttribute('data-studio-dragging');}
      gesture=null;
    };
    workbench.addEventListener('pointerdown',event=>{
      if(gesture||!event.isPrimary||event.button!==0||!['touch','pen'].includes(event.pointerType))return;
      const panel=event.target.closest('[data-studio-panel]');
      if(!panel||panel.hidden||event.target.closest('button,input,video,summary'))return;
      finish();gesture={id:event.pointerId,x:event.clientX,y:event.clientY,panel,dx:0,locked:false};
    },{passive:true});
    workbench.addEventListener('pointermove',event=>{
      if(!gesture||event.pointerId!==gesture.id)return;
      const dx=event.clientX-gesture.x,dy=event.clientY-gesture.y;
      if(!gesture.locked){
        if(Math.abs(dy)>10&&Math.abs(dy)>Math.abs(dx)){clearGesture();return;}
        if(Math.abs(dx)<12||Math.abs(dx)<Math.abs(dy)*1.25)return;
        gesture.locked=true;
        try{gesture.panel.setPointerCapture(event.pointerId);}catch{/* Synthetic inputs do not own native capture. */}
        gesture.panel.setAttribute('data-studio-dragging','');
      }
      gesture.dx=dx;
      if(!reduced.matches)gesture.panel.style.translate=Math.max(-55,Math.min(55,dx*.25))+'px 0';
    },{passive:true});
    const finishGesture=event=>{
      if(!gesture||event.pointerId!==gesture.id)return;
      const ended=gesture,commit=event.type==='pointerup'&&ended.locked&&Math.abs(ended.dx)>55;
      if(ended.locked){
        suppressClick=true;clearTimeout(clickTimer);clickTimer=setTimeout(()=>{suppressClick=false;},400);
      }
      clearGesture();
      if(commit){
        const direction=getComputedStyle(workbench).direction==='rtl'?-1:1;
        const next=Math.max(0,Math.min(tabs.length-1,active+(ended.dx<0?1:-1)*direction));
        if(next!==active)select(next);
      }
    };
    workbench.addEventListener('pointerup',finishGesture);
    workbench.addEventListener('pointercancel',finishGesture);
    workbench.addEventListener('lostpointercapture',event=>{if(gesture?.id===event.pointerId&&event.target===gesture.panel)clearGesture();});
    workbench.addEventListener('click',event=>{if(suppressClick){event.preventDefault();event.stopPropagation();suppressClick=false;}},true);
    reduced.addEventListener('change',()=>{finish();clearGesture();measureSelection();});
    addEventListener('pagehide',()=>{finish();clearGesture();clearTimeout(clickTimer);suppressClick=false;});
  }
  // Native anchor links keep their URL and keyboard behavior; the index follows reading.
  const caseIndex=document.querySelector('.case-index');
  if(caseIndex){
    const links=[...caseIndex.querySelectorAll('a[href^="#"]')];
    const entries=links.map(link=>({link,section:document.querySelector(link.getAttribute('href'))})).filter(item=>item.section);
    let scheduled=false,intent=null;
    const update=()=>{
      scheduled=false;const edge=Math.max(160,innerHeight*.25);
      const atEdge=entries.filter(item=>item.section.getBoundingClientRect().top<=edge).at(-1);
      if(intent&&(performance.now()>intent.until||atEdge===intent.item))intent=null;
      const current=intent?.item||atEdge;
      for(const item of entries){if(item===current)item.link.setAttribute('aria-current','location');else item.link.removeAttribute('aria-current');}
    };
    const schedule=()=>{if(!scheduled){scheduled=true;requestAnimationFrame(update);}};
    caseIndex.addEventListener('click',event=>{
      if(event.defaultPrevented||event.button>0||event.metaKey||event.ctrlKey||event.altKey||event.shiftKey)return;
      const link=event.target.closest('a[href]'),item=entries.find(item=>item.link===link);
      if(item){intent={item,until:performance.now()+2000};update();}
    });
    const clearIntent=()=>{if(intent){intent=null;schedule();}};
    addEventListener('scrollend',clearIntent,{passive:true});
    addEventListener('wheel',clearIntent,{passive:true});
    addEventListener('pointerdown',clearIntent,{passive:true});
    addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});update();
  }
  // Resolve only the authored site paths. Tracking parameters and search state stay private.
  for(const button of document.querySelectorAll('[data-copy-link]')){
    const row=button.closest('.case-permalink');
    const status=row.querySelector('[role="status"]');
    const label=button.querySelector('span');
    const url=new URL('/'+button.dataset.copyLink, location.origin).href;
    row.hidden=false;
    let timer;
    button.addEventListener('click',async()=>{
      clearTimeout(timer);
      try{
        await navigator.clipboard.writeText(url);
        label.textContent='已复制';
        status.textContent='链接已复制';
        timer=setTimeout(()=>{ label.textContent='复制链接';status.textContent=''; },3000);
      }catch{
        // Keep a selectable URL available even on browsers without clipboard access.
        if(!row.querySelector('input')){
          const field=document.createElement('input');
          field.readOnly=true;
          field.value=url;
          field.setAttribute('aria-label','手动复制链接');
          row.append(field);
        }
        const field=row.querySelector('input');
        field.focus();
        field.select();
        status.textContent='链接已选中，请手动复制';
      }
    });
  }
  for(const button of document.querySelectorAll('[data-copy-value]')){
    button.hidden=false;
    let timer;
    button.addEventListener('click',async()=>{
      const status=button.closest('[data-contact-row]')?.querySelector('[data-copy-status]');
      try{
        if(!navigator.clipboard?.writeText)throw Error('clipboard unavailable');
        await navigator.clipboard.writeText(button.dataset.copyValue);
        button.textContent='已复制';if(status)status.textContent='已复制到剪贴板';
      }catch{if(status)status.textContent='可长按上方地址复制';}
      clearTimeout(timer);timer=setTimeout(()=>{button.textContent='复制';if(status)status.textContent='';},3500);
    });
  }
})();
