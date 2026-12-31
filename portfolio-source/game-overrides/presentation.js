/* 我只在交互发生时更新材质，让战斗循环专注于草坪。 */
(() => {
 'use strict';
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const nav=document.querySelector('.gp-nav'),menu=document.querySelector('.gp-menu');

 function closeMenu(focus=false){if(!nav||!menu)return;nav.classList.remove('gp-open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','展开导航');if(focus)menu.focus();}
 if(nav&&menu){
  menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';nav.classList.toggle('gp-open',open);menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',(open?'收起导航':'展开导航'));});
  nav.querySelectorAll('nav a').forEach(a=>a.addEventListener('click',()=>closeMenu()));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('gp-open')){e.preventDefault();e.stopImmediatePropagation();closeMenu(true);}},true);
  document.addEventListener('pointerdown',e=>{if(nav.classList.contains('gp-open')&&!nav.contains(e.target))closeMenu();},{passive:true});
  matchMedia('(min-width:761px)').addEventListener('change',e=>{if(e.matches)closeMenu();});
 }
 const targets='button:not(:disabled),a.button,a.pill,.gp-nav nav a,.book-tabs a';
 function wave(target,x,y){
  if(reduced.matches)return;
  const box=target.getBoundingClientRect();if(!box.width||!box.height)return;
  const node=document.createElement('i');node.className='liquid-wave';node.setAttribute('aria-hidden','true');
  node.style.setProperty('--wave-size',Math.max(box.width,box.height)*1.3+'px');node.style.setProperty('--wave-x',x-box.left+'px');node.style.setProperty('--wave-y',y-box.top+'px');
  target.querySelectorAll('.liquid-wave').forEach(n=>n.remove());target.append(node);
  node.addEventListener('animationend',()=>node.remove(),{once:true});setTimeout(()=>node.remove(),1100);
 }
 document.addEventListener('pointerdown',e=>{const target=e.target.closest(targets);if(target&&e.button===0)wave(target,e.clientX,e.clientY);},{passive:true});
 document.addEventListener('keydown',e=>{if(!['Enter',' '].includes(e.key)||e.repeat)return;const target=e.target.closest(targets);if(target){const r=target.getBoundingClientRect();wave(target,r.left+r.width/2,r.top+r.height/2);}});
 let pointerFrame=0,pointerTarget=null,point=null;
 document.addEventListener('pointermove',e=>{if(reduced.matches||e.pointerType!=='mouse')return;const target=e.target.closest(targets);if(!target)return;point={x:e.clientX,y:e.clientY};pointerTarget=target;if(pointerFrame)return;pointerFrame=requestAnimationFrame(()=>{pointerFrame=0;if(!pointerTarget?.isConnected)return;const b=pointerTarget.getBoundingClientRect();pointerTarget.classList.add('gp-material');pointerTarget.style.setProperty('--light-x',(point.x-b.left)+'px');pointerTarget.style.setProperty('--light-y',(point.y-b.top)+'px');});},{passive:true});
 let scrollFrame=0;function scrollState(){document.body.classList.toggle('has-scrolled',scrollY>20);}scrollState();
 addEventListener('scroll',()=>{if(!scrollFrame)scrollFrame=requestAnimationFrame(()=>{scrollFrame=0;scrollState();});},{passive:true});
 if(!reduced.matches&&'IntersectionObserver'in window){const observer=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{if(isIntersecting){target.classList.add('gp-enter');observer.unobserve(target);}}),{threshold:.08});document.querySelectorAll('.gp-feature,.guide-step,.gp-info-card,.gp-world,.change-entry').forEach(el=>observer.observe(el));}
 // 页面阅读辅助只作用于资料区，不接管战斗、存档和解锁状态。
 const pageName=location.pathname.split('/').pop()||'index.html';
 document.querySelectorAll('.gp-footer nav a').forEach(a=>{if(a.getAttribute('href')===pageName)a.setAttribute('aria-current','page');});
 const achievements=document.getElementById('achievement-grid');
 function nameProgress(){achievements?.querySelectorAll('.achievement').forEach(card=>{const bar=card.querySelector('progress'),title=card.querySelector('h3');if(bar&&title)bar.setAttribute('aria-label',title.textContent.trim());});}
 if(achievements){new MutationObserver(nameProgress).observe(achievements,{childList:true,subtree:true});nameProgress();}

})();
