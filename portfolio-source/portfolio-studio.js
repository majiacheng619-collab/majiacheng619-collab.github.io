/* Actual previews and direct contact utilities, progressively enhanced. */
(() => {
  'use strict';
  if (!document.body.matches('.home-page,.inner-page')) return;
  // Native anchor links keep their URL and keyboard behavior; the index follows reading.
  const caseIndex=document.querySelector('.case-index');
  if(caseIndex){
    const links=[...caseIndex.querySelectorAll('a[href^="#"]')];
    const entries=links.map(link=>({link,section:document.querySelector(link.getAttribute('href'))})).filter(item=>item.section);
    let scheduled=false,intent=null,previous=null;
    const update=()=>{
      scheduled=false;
      const header=document.querySelector('.site-mast')?.offsetHeight || 0;
      const edge=Math.max(header+caseIndex.offsetHeight+42,innerHeight*.25);
      const atEdge=entries.find(item=>{
        const b=item.section.getBoundingClientRect();
        return b.top<=edge && b.bottom>edge;
      });
      if(intent&&(performance.now()>intent.until||atEdge===intent.item))intent=null;
      const current=intent?.item||atEdge;
      if(current!==previous){
        previous?.link.removeAttribute('aria-current');
        current?.link.setAttribute('aria-current','location');
        previous=current;
      }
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
        button.dataset.saved='';label.textContent='已复制';
        status.textContent='链接已复制';
        timer=setTimeout(()=>{ delete button.dataset.saved;label.textContent='复制链接';status.textContent=''; },3000);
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
