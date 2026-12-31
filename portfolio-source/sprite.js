/* One local search surface. No model, account or download is required. */
(() => {
  'use strict';
  const root = document.querySelector('[data-sprite]');
  if (!root) return;
  const records = []/*SPRITE_CONTENT*/;
  const siteURL = new URL('../', document.currentScript.src);
  const panel=root.querySelector('.sprite-panel');
  const input=root.querySelector('input'), results=root.querySelector('.sprite-results');
  const scroller=root.querySelector('.sprite-scroll'), status=root.querySelector('[data-sprite-status]');
  const clear=root.querySelector('[data-sprite-clear-input]'), submit=root.querySelector('button[type="submit"]');
  let opened=false,timer,previousFocus,composing=false,committedContext=null,originY=0;
  const normalize=value=>String(value || '').normalize('NFKC').toLowerCase().replace(/[\s\p{P}\p{S}]/gu,'');
  function markText(element, text, query) {
    const terms = [...new Set(query.trim().split(/\s+/).filter(Boolean))].sort((a,b)=>b.length-a.length);
    if (!terms.length) { element.textContent = text; return; }
    const escaped = terms.map(term => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const expression = new RegExp('(' + escaped.join('|') + ')', 'gi');
    for (const part of text.split(expression)) {
      const match = terms.some(term => part.toLocaleLowerCase() === term.toLocaleLowerCase());
      const node = match ? document.createElement('mark') : document.createTextNode(part);
      if (match) node.textContent = part;
      element.append(node);
    }
  }
  function snippet(text, query) {
    const key = query.trim().split(/\s+/).find(term => text.toLowerCase().includes(term.toLowerCase()));
    const match = key ? text.toLowerCase().indexOf(key.toLowerCase()) : 0;
    const start = Math.max(0, match - 32);
    const end = Math.min(text.length, start + 180);
    return (start ? '…' : '') + text.slice(start, end) + (end < text.length ? '…' : '');
  }

  function safeSourceURL(value) {
    try {const url=new URL(value,siteURL);return url.origin===siteURL.origin && ['http:','https:'].includes(url.protocol) ? url.href : null;}
    catch {return null;}
  }
  function focusContent() {
    const target=results.querySelector('h3,h4,.sprite-empty strong');
    if(target){target.tabIndex=-1;target.focus({preventScroll:true});}
  }
  function appendSources(card,sources) {
    const destinations=new Set([...card.querySelectorAll('a[href]')].map(link=>link.href));
    const evidence=sources.filter(record=>{
      const destination=safeSourceURL(record.url);
      if(!destination || destinations.has(destination))return false;
      destinations.add(destination);return true;
    }).slice(0,3);
    if(!evidence.length)return;
    const box=document.createElement('nav');box.className='sprite-sources';box.setAttribute('aria-label','相关内容');
    for(const record of evidence){
      const link=document.createElement('a');link.className='sprite-answer-source';
      link.href=safeSourceURL(record.url);link.textContent=record.title || '查看相关经历';box.append(link);
    }
    card.append(box);
  }
  function drawAnswer(answer,query) {
    const card=document.createElement('article');card.className='sprite-answer';card.dataset.spriteTopic=answer.topic || '';
    const title=document.createElement('h3');title.className='sprite-answer-title';title.textContent=answer.title || '搜索结果';card.append(title);
    const facts=(answer.facts || []).slice(0,4);
    const paragraphs=(answer.paragraphs || []).filter(text=>!facts.some(fact=>normalize(text).includes(normalize(fact.value)))).slice(0,answer.overview?4:Math.min(4,(answer.title || '').split('、').length));
    for(const paragraph of paragraphs){
      const p=document.createElement('p');p.className='sprite-answer-paragraph';
      const clean=paragraph.trim();
      const boundary=Math.max(clean.slice(0,180).lastIndexOf('。'),clean.slice(0,180).lastIndexOf('；'));
      p.textContent=clean.length<=180?clean:clean.slice(0,boundary>50?boundary+1:180).trim()+'…';card.append(p);
    }
    if(facts.length){
      const list=document.createElement('dl');list.className='sprite-facts';
      for(const fact of facts){const row=document.createElement('div'),label=document.createElement('dt'),value=document.createElement('dd');label.textContent=fact.label;value.textContent=fact.value;row.append(label,value);list.append(row);}
      card.append(list);
    }
    if(/简历|履历|resume|\bcv\b/i.test(query)){
      const link=document.createElement('a');link.className='sprite-resume';link.dataset.spriteAction='resume';link.textContent='下载简历';
      const existing=[...document.querySelectorAll('a[href]')].map(a=>safeSourceURL(a.href)).find(url=>url && /\/resume(?:-[a-f0-9]{12})?\.pdf$/.test(new URL(url).pathname));
      link.href=existing || new URL('RESUME_PDF_ASSET',siteURL).href;link.download='马嘉程-个人简历.pdf';card.append(link);
    }
    appendSources(card,answer.sources || []);return card;
  }
  function render(query,{commit=false}={}) {
    clearTimeout(timer);
    const value=query.trim().slice(0,140);
    clear.hidden=!input.value;submit.disabled=!value;
    results.replaceChildren();results.setAttribute('aria-busy','false');
    scroller.scrollTop=0;
    root.dataset.spriteState=value?'results':'welcome';
    if(!value){status.textContent='';committedContext=null;return;}
    if(!window.XiaoChengBrain?.search){
      root.dataset.spriteState='empty';status.textContent='搜索暂不可用';
      const message=document.createElement('p');message.className='sprite-unavailable';message.textContent='搜索暂不可用，请刷新后重试。';results.append(message);return;
    }
    let answer=null;
    try{answer=window.XiaoChengBrain?.answer(value,records,committedContext || {}) || null;}catch{}
    const found=window.XiaoChengBrain?.search?.(answer?.resolvedQuery || value,records,{limit:4}) || [];
    if(answer){
      results.append(drawAnswer(answer,value));
      status.textContent='已找到'+answer.title;
      if(commit)committedContext={topic:answer.topic,query:answer.resolvedQuery || value};
    }else if(found.length){
      status.textContent='找到'+found.length+'条相关内容';
      for(const [i,record] of found.entries()){
        const card=document.createElement('article'),title=document.createElement('h4'),link=document.createElement('a'),text=document.createElement('p');
        card.className='sprite-result';card.style.animationDelay=`${i*25}ms`;
        link.href=safeSourceURL(record.url);markText(link,record.title,value);title.append(link);
        markText(text,snippet(record.text,value),value);card.append(title,text);results.append(card);
      }
    }else{
      root.dataset.spriteState='empty';status.textContent='暂无结果';
      const card=document.createElement('div'),title=document.createElement('strong'),text=document.createElement('p');
      card.className='sprite-empty';title.textContent='暂无结果';text.textContent='换个关键词，或描述想找的内容。';card.append(title,text);results.append(card);
    }
    scroller.scrollTop=0;
  }
  function syncTone(){
    if(!opened)return;
    root.dataset.spriteTone=document.body.classList.contains('dark-product')?'dark':'light';
  }
  // Editable fields match :focus-visible even after a tap. The caret marks
  // touch input, and Tab/keyboard shortcuts keep a separate focus indicator.
  document.addEventListener('pointerdown',()=>root.removeAttribute('data-key-nav'),{passive:true});
  document.addEventListener('keydown',event=>{
    if(event.key==='Tab' || ((event.ctrlKey||event.metaKey) && event.key.toLowerCase()==='k'))
      root.setAttribute('data-key-nav','');
  },true);
  const openControls=document.querySelectorAll('[data-open-companion]');
  function expanded(value){for(const control of openControls)control.setAttribute('aria-expanded',String(value));}
  expanded(false);
  // Search is a reading destination in the same document. Its URL never
  // contains the query. Native Back leaves it and Forward can reopen it.
  const html=document.documentElement;
  const findHash='#find';
  const fromSearch=()=>location.hash===findHash && !!history.state?.portfolioSearch;
  function open(push=true) {
    if(opened){input.focus({preventScroll:true});return;}
    document.dispatchEvent(new Event('portfolio-search'));
    previousFocus=document.activeElement;
    originY=push?scrollY:(history.state?.portfolioSearch?.top||0);
    for (const el of document.querySelectorAll('body > main,body > footer,.skip-link'))el.inert=true;
    if(push && location.hash!==findHash)try{
      history.pushState({portfolioSearch:{top:originY}},'',findHash);
    }catch{}
    opened=true;
    panel.hidden=false;panel.inert=false;expanded(true);
    root.setAttribute('data-open','');
    html.setAttribute('data-find','');
    window.scrollTo({top:0,behavior:'instant'});
    syncTone();fitKeyboard();
    if(push)input.focus({preventScroll:true});
  }
  function leave(restoreFocus=true,restorePosition=true){
    if(!opened)return;
    opened=false;
    input.blur();
    html.removeAttribute('data-find');
    if(!html.hasAttribute('data-menu'))for (const el of document.querySelectorAll('body > main,body > footer,.skip-link'))el.inert=false;
    root.removeAttribute('data-open');
    panel.hidden=true;panel.inert=true;
    expanded(false);
    for(const name of ['--find-height','--find-offset'])panel.style.removeProperty(name);
    root.removeAttribute('data-keyboard');
    if(restorePosition)window.scrollTo({top:originY,behavior:'instant'});
    if(!restoreFocus)return;
    const last=previousFocus;
    const valid=last && last!==document.body && last!==html && last.isConnected &&
        !last.closest('[inert]') && last.getClientRects().length;
    (valid?last:document.querySelector('.globalnav-search')).focus({preventScroll:true});
  }
  function goBack(){
    if(!opened)return;
    if(fromSearch() && history.length>1){history.back();return;}
    if(location.hash===findHash)try{history.replaceState(null,'',location.pathname+location.search);}catch{}
    leave();
  }
  window.addEventListener('popstate',()=>{
    if(location.hash===findHash)open(false);
    else if(opened)leave();
  });
  for(const trigger of document.querySelectorAll('[data-open-companion]')){
    trigger.hidden=false;trigger.setAttribute('aria-controls',panel.id);
    trigger.addEventListener('click',()=>{
      if(opened){goBack();return;}
      open();const query=trigger.dataset.openCompanion?.trim();
      if(query){input.value=query;render(query,{commit:true});input.blur();focusContent();}
    });
  }
  root.querySelector('.sprite-close').addEventListener('click',goBack);
  root.addEventListener('click',e=>{if(e.target===root)goBack();});
  document.addEventListener('portfolio-navigation-open',()=>{
    if(!opened)return;
    if(fromSearch())history.replaceState(null,'',location.pathname+location.search);
    leave(false);
  });
  scroller.addEventListener('click',event=>{
    const link=event.target.closest('a[href]');
    if(!link || event.defaultPrevented || event.button!==0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)return;
    const destination=new URL(link.href);
    if(destination.origin!==siteURL.origin || link.hasAttribute('download'))return;
    if(destination.pathname===location.pathname && destination.hash){
      leave(false,false);
      requestAnimationFrame(()=>{
        let section;try{section=document.getElementById(decodeURIComponent(destination.hash.slice(1)));}catch{return;}
        const target=section?.querySelector('h1,h2,h3') || section;
        if(!target)return;
        const old=target.getAttribute('tabindex');target.tabIndex=-1;target.focus({preventScroll:true});
        target.addEventListener('blur',()=>{if(old===null)target.removeAttribute('tabindex');else target.setAttribute('tabindex',old);},{once:true});
      });
    }
  });
  root.querySelector('form').addEventListener('submit',event=>{
    event.preventDefault();clearTimeout(timer);if(composing || event.isComposing || !input.value.trim())return;
    render(input.value,{commit:true});input.blur();focusContent();
  });
  input.addEventListener('input',()=>{
    clear.hidden=!input.value;submit.disabled=!input.value.trim();
    if(composing)return;clearTimeout(timer);results.setAttribute('aria-busy','true');timer=setTimeout(()=>render(input.value),120);
  });
  input.addEventListener('compositionstart',()=>{composing=true;clearTimeout(timer);});
  input.addEventListener('compositionend',()=>{composing=false;render(input.value);});
  clear.addEventListener('click',()=>{clearTimeout(timer);input.value='';committedContext=null;render('');input.focus({preventScroll:true});});
  panel.addEventListener('keydown',event=>{
    if(event.altKey || event.metaKey || event.ctrlKey || event.isComposing || composing || !['ArrowDown','ArrowUp'].includes(event.key))return;
    const targets=[...scroller.querySelectorAll('summary,a')].filter(element=>{
      if(!element.getClientRects().length)return false;
      for(let owner=element.parentElement;owner && owner!==results;owner=owner.parentElement)if(owner.tagName==='DETAILS' && !owner.open && owner.querySelector('summary')!==element)return false;
      return true;
    });
    if(!targets.length)return;
    const index=targets.indexOf(document.activeElement),headingFocused=document.activeElement?.matches('h3,h4,.sprite-empty strong');
    if(document.activeElement!==input && index<0 && !headingFocused)return;
    if(document.activeElement===input && event.key==='ArrowUp')return;
    event.preventDefault();const next=index+(event.key==='ArrowDown'?1:-1);
    if(next<0)input.focus({preventScroll:true});else{const target=targets[Math.min(next,targets.length-1)];target.focus({preventScroll:true});target.scrollIntoView({block:'nearest'});}
  });
  document.addEventListener('keydown',event=>{
    if(event.isComposing || composing || event.defaultPrevented)return;
    if(event.key==='Escape' && opened){event.preventDefault();goBack();}
    if((event.metaKey || event.ctrlKey) && event.key.toLowerCase()==='k'){event.preventDefault();open();}
  });
  render('');
  // Match the visible part of the document on software keyboards. Above
  // the fold, search and its back link stay visible without a floating panel.
  function fitKeyboard(){
    if(!opened)return;
    const viewport=window.visualViewport;
    if(!viewport)return;
    const overlap=Math.max(0,innerHeight-viewport.height-viewport.offsetTop);
    const keyboard=overlap>100;
    root.toggleAttribute('data-keyboard',keyboard);
    panel.style.setProperty('--find-offset',keyboard?Math.max(0,viewport.offsetTop)+'px':'0px');
    panel.style.setProperty('--find-height',viewport.height+'px');
  }
  if(location.hash===findHash)open(false);
  window.visualViewport?.addEventListener('resize',fitKeyboard);
  window.visualViewport?.addEventListener('scroll',fitKeyboard);

  window.addEventListener('resize',fitKeyboard);
})();
