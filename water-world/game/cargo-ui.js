'use strict';
// The same field manifest is shown in port, afloat and ashore.
const CargoUI=(()=>{
 const L=Loadout,F=Frontier,C=Coast;
 const marks={arms:'rifle',rig:'rig',pocket:'pocket',bag:'pack',safe:'lock',ship:'hull'};
 const units=v=>L.fmt(v/1000,3);
 const slotName=z=>z==='arms'?'长枪挂点':L.names[z];
 const slotSize=(v,n)=>n<1000?L.volume(v)+' / '+L.volume(n):units(v)+' / '+units(n)+' L';
 const lossValue=s=>Raid.valuation(s,true);
 function digest(t){
   const rows=[['穿戴与空包',t.worn],['附加插板',t.plates],['枪械与在膛弹药',t.mass.arms],
    ...['rig','pocket','bag','safe'].map(z=>[L.names[z],t.mass[z]])];
   return '<div class="weightList">'+rows.filter(([,w])=>w).map(([n,w])=>'<div><span>'+n+'</span>'+
    '<i style="--ratio:'+100*w/t.g+'%"></i><strong>'+L.weight(w)+'</strong></div>').join('')+
    '<div class="total"><span>合计</span><strong>'+L.weight(t.g)+'</strong></div>'+
    (t.mass.ship?'<div><span>船舱另计</span><strong>'+L.weight(t.mass.ship)+'</strong></div>':'')+'</div>';
 }
 function explain(s,ui){
   const t=L.snapshot(s),{ico,button}=ui;
   const panel=document.createElement('dialog');
   panel.className='loadBreakdown';
   panel.setAttribute('aria-label','负重明细');
   panel.innerHTML='<header><b>负重明细</b><button aria-label="返回随身物资">'+ico('back')+'</button></header>'+
    digest(t)+'<footer><span>步速 '+L.pace(s,t)+'%</span><strong>'+
     (t.g<=t.max?'还能携带 '+L.weight(t.max-t.g):'超重 '+L.weight(t.g-t.max))+'</strong></footer>';
   GameScreens.inspect(panel);
 }
 // On mobile a pan can suppress the browser's next synthetic click.
 // Commit stationary taps on release, and leave a swipe to native scrolling.
 function taps(){
   const box=document.querySelector('#sheet.hold .body')?.parentElement;
   if(!box)return;
   let point;
   box.addEventListener('touchstart',e=>{
    const button=e.target.closest('button[data-a]');
    point=null;
    if(!button||button.disabled||e.touches.length!==1)return;
    const t=e.touches[0];
    point={button,id:t.identifier,x:t.clientX,y:t.clientY};
   },{passive:true});
   box.addEventListener('touchmove',e=>{
    if(!point)return;
    const t=Array.from(e.touches).find(t=>t.identifier===point.id);
    if(!t||Math.hypot(t.clientX-point.x,t.clientY-point.y)>=9)point=null;
   },{passive:true});
   box.addEventListener('touchcancel',()=>{point=null},{passive:true});
   box.addEventListener('touchend',e=>{
    const start=point;point=null;
    if(!start||!e.cancelable||e.touches.length)return;
    const t=e.changedTouches[0];
    if(t.identifier!==start.id||Math.hypot(t.clientX-start.x,t.clientY-start.y)>=9)return;
    if(document.elementFromPoint(t.clientX,t.clientY)?.closest('button')!==start.button)return;
    e.preventDefault();start.button.click();
   },{passive:false});
 }
 // Drags change placement only on a compatible destination. Vertical swipes
 // on the text column remain native list scrolling. A tap always works too.
 function transfer(s,ui,rows,z){
   const nav=document.querySelector('.zones'),list=document.querySelector('.carryRows');
   if(!list||!nav)return;
   const keys=[...nav.querySelectorAll('.sectionKey')];
   let drag=null,swallow=false;
   list.addEventListener('click',e=>{if(swallow){e.stopPropagation();e.preventDefault();swallow=false}},true);
   list.addEventListener('pointerdown',e=>{
    swallow=false;
    if(drag||e.button!==0)return;
    const row=e.target.closest('.packed'),hit=e.target.closest('.thumbnail');
    if(!row||!hit)return;
    const index=+row.dataset.a.split(' ')[1],o=rows.find(it=>it.i===index);
    if(!o||o.fixed||o.gun||(s.foot!=null&&z==='ship'))return;
    row.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,row,index,hit,x:e.clientX,y:e.clientY}; 
   });
   list.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    if(!drag.ghost){
     if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<9)return;
     swallow=true;
     const ghost=drag.hit.cloneNode(true);
     ghost.className='thumbnail cargoDrag';list.closest('dialog').appendChild(ghost);
     drag.ghost=ghost;
     for(const k of keys){
      const b=k.dataset.a.split(' ')[1];
      k.classList.toggle('canReceive',b!==z&&!L.move(s,drag.index,b,false));
     }
    }
    drag.ghost.style.transform='translate('+e.clientX+'px,'+e.clientY+'px) translate(-50%,-50%)';
    drag.over=document.elementFromPoint(e.clientX,e.clientY)?.closest('.sectionKey');
    for(const k of keys)k.classList.toggle('overDrop',k===drag.over);
   });
   function end(e){
    if(!drag||drag.id!==e.pointerId)return;
    const last=drag;drag=null;
    for(const k of keys)k.classList.remove('canReceive','overDrop');
    if(!last.ghost)return;
    last.ghost.remove();
    if(e.type==='pointerup'){
     const dest=document.elementFromPoint(e.clientX,e.clientY)?.closest('.sectionKey')?.dataset.a?.split(' ')[1];
     // A touch target must survive the matching touchend. Replacing the
     // dialog inside pointerup can swallow the user's next, unrelated tap.
     if(dest&&dest!==z)setTimeout(()=>{if(nav.isConnected)ui.onMove(last.index,dest)},0);
    }
   }
   list.addEventListener('touchend',e=>{if(swallow&&e.cancelable)e.preventDefault()},{passive:false});
   for(const event of ['pointerup','pointercancel','lostpointercapture'])list.addEventListener(event,end);
 }
 const meter=(v,n)=>'<i class="gauge" style="--full:'+Math.min(100,n?100*v/n:0)+'%;--fill:'+(v>n?'var(--danger)':v>=n*.85?'var(--amber)':'var(--issued)')+'"></i>';
 const gunArt=a=>'<img class="gunPic" alt="" src="'+mediaURL('assets/profile'+a+'.webp')+'">';
 const art=key=>'<img class="stockPic" alt="" src="'+mediaURL('assets/cache10/'+String(key).replaceAll('/','-')+'.webp')+'">';
 function render(s,requested,index,ui){
  const {ico,button,itemArt,modal,cash,esc,back}=ui;
  const t=L.snapshot(s),m=s.marine,play=!!m,land=s.foot!=null;
  const water=play&&!land,boat=!s.swim,sea=water&&boat,swim=water&&!boat;
  const items=s.cargo||s.pack,lead=play?m.weapon:F.armIndex(items.find(F.armIndex));
  const zones=L.keys.filter(z=>z!=='ship'||boat);
  const z=zones.includes(requested)?requested:sea?'ship':t.used.bag?'bag':'arms';
  const box={arms:'随身枪械',rig:Outfit.at(s,2)?.[0]||'未穿戴胸挂',pocket:'随身口袋',bag:F.packs[s.bag][0],safe:'防水安全箱',ship:'船舱与压舱格'}[z];
  const inactive=land&&z==='ship';
  const absent=z==='rig'&&!t.cap.rig;
  const hints={
   arms:'枪重含已装弹药。手枪有独立枪套。',
   rig:absent?'穿上胸挂，弹药、急救和投掷物可放在胸前。':'快取位，优先收纳弹药、急救和投掷物。',
   pocket:'单件最多 500 g、550 mL。药品和震撼弹可快取。',
   bag:'还可装 '+L.weight(t.max>t.g?t.max-t.g:0)+'，剩余 '+L.volume(Math.max(0,t.cap.bag-t.used.bag))+'。',
   safe:'手动存入小件，阵亡也能保留。',
   ship:inactive?'货物留在船上，回船后可装卸。':'船载货物不增加步行负重。封箱后沉船也能带回。'
  };
  const bins=Object.fromEntries(L.keys.map(z=>[z,[]]));
  function weapon(a,i,fixed=false){
   const k=a?F.weaponIds[a]:-1;
   const copy=bins.arms.some(o=>o.gun===a);
   const mag=play&&lead===a?m.mag:m?.rounds?.chambers?.[a]??F.arms[a][3];
   const reserve=L.gunRounds(s,a)+(play||a!==lead?0:Outfit.at(s,2)?.[5]||0);
   const w=a?L.describe(k).w:910,loaded=copy?0:L.roundMass(a,mag);
   const location=t.spares.filter(o=>o.a===a).map(o=>L.names[o.z]).join('、');
   const spare=reserve?'备弹 '+reserve+' 发，共 '+L.weight(L.roundMass(a,reserve))+'，放在'+location+'。':'没有备弹。';
   const hint=a?C.goods[k][6].replace(/^30 发 · /,''):'';
   bins.arms.push({i,k,title:F.arms[a][0],icon:gunArt(a),type:copy?'备用枪身':a?(lead===a?(play?'手持':'入场主武器'):'长枪挂点'):lead?'随身手枪':'当前武器',
    note:copy?'同型号共用弹药，备用枪身未装填。':spare+hint,
    w,meta:L.weight(w+loaded)+(copy?'':'　·　'+mag+' / '+reserve+' 发'),feature:'枪身 '+L.weight(w)+(copy?'':'　已装 '+mag+' 发 · '+L.weight(loaded)),fixed,gun:a});
  }
  if(play&&lead)weapon(lead,-2,true);
  items.forEach((k,i)=>{
   const d=L.describe(k),b=t.bins[i];
   if(d.a)return weapon(d.a,i);
   const quick=(b==='rig'||b==='pocket')&&d.fast;
   const type=b==='safe'?'已保护':d.kind+(quick?' · 快取':'');
   bins[b].push({...d,i,type,icon:itemArt(k),meta:L.weight(d.w)+'　·　'+L.volume(d.v),
    feature:L.weight(d.w)+'　'+L.volume(d.v)+'　'+cash(C.goods[k][1])});
  });
  weapon(0,-1,true);
  if(t.heals)bins.pocket.push({k:'heal',i:-3,title:'应急绷带 ×'+t.heals,icon:art('heal'),type:'急救 · 配发',meta:L.weight(t.heals*90)+'　·　'+L.volume(t.heals*140),note:'受伤后点包扎。需要停下脚步，移动或受击会中断。',fixed:true});
  if(t.flash)bins[t.cap.rig?'rig':'pocket'].push({k:29,i:-4,title:'震撼弹 ×'+t.flash,icon:itemArt(29),type:'投掷 · 已就绪',meta:L.weight(t.flash*360)+'　·　'+L.volume(t.flash*310),note:'点震撼弹可短暂干扰视野内的守卫。',fixed:true});
  for(const [j,spare] of t.spares.entries()){
   const {a,z:b,n,w,v}=spare;
   bins[b].push({i:-100-j,k:'ammo',icon:art('ammo'),title:F.arms[a][0]+'备弹',type:'弹药 · '+n+' 发',meta:L.weight(w)+'　·　'+L.volume(v),
    note:b==='bag'?'换弹时自动补入。装上胸挂可把备弹带在胸前。':'随枪配发。换弹后剩余备弹和占用空间会更新。',fixed:true});
  }
  for(const [j,k] of (s.sealed||[]).entries())bins.ship.push({k,i:-10-j,...L.describe(k),fixed:true,icon:itemArt(k),type:'已封箱',meta:'压舱格 · 保全',note:'已付封箱费，行动结束后直接入库。'});
  const rows=bins[z],focus=rows.find(o=>o.i===index)||rows[0];
  const measure=b=>b==='arms'?t.used.arms+' / 2 长枪':b==='rig'&&!t.cap.rig?'未穿戴':slotSize(t.used[b],t.cap[b]);
  const nav=zones.map(b=>button('bin '+b,ico(marks[b])+'<span><b>'+L.names[b]+'</b><small>'+measure(b)+'</small>'+
   (b==='arms'||!t.cap[b]?'':meter(t.used[b],t.cap[b]))+'</span>','sectionKey'+(z===b?' current':''))).join('');
  const summary='<div class="loadMetrics">'+button('weigh','<span>随身负重 <strong>'+units(t.g)+'</strong> / '+units(t.max)+' kg'+meter(t.g,t.max)+'</span>'+ico('info'),'massButton')+
    '<span class="walkingSpeed">步速 <b>'+L.pace(s,t)+'%</b></span></div>';
  const choices=rows.map(o=>button('pickItem '+o.i,
    '<span class="thumbnail'+(!o.fixed&&!o.gun?' movable':'')+'">'+o.icon+'</span><span class="stockLabel"><small>'+o.type+'</small><strong>'+esc(o.title)+'</strong><em>'+o.meta+'</em></span>',
    'packed'+(o===focus?' selected':''))).join('');
  const extra=z==='safe'?L.weight(t.mass.safe)+' / 1.2 kg':z==='ship'?units(t.mass.ship)+' / '+units(t.shipMax)+' kg':L.weight(t.mass[z]);
  const emptyKey={arms:-1,rig:'gear/2/'+Math.max(0,(s.wear?.fit[2]||1)-1),bag:'gear/3/'+s.bag,safe:'safe',pocket:'heal',ship:'boat/'+s.ship+'/'+Refit.level(s)}[z];
  const key=focus?.k??emptyKey;
  let actions=[],moves=[],note=focus?.note||({
    arms:'在武器与补给中选购或登岸搜寻。',rig:absent?'港口配装后生效。':'弹药和敷料可以随时快取。',
    pocket:'放入钥匙、随身工具和应急用品。',bag:'超出负重或容积时，先放下不需要的东西。',
    safe:'限重 1.2 kg。港钥、门卡和危险品不能放入。',ship:'可装载重货，载重影响航速。'
   })[z];
  if(focus&&!inactive){
   const {i,k,gun,fixed}=focus;
   if(!fixed){
    const d=L.describe(k);
    if(!play){
     if(gun&&gun!==lead)actions.push(button('lead '+i,'设为主武器','hot'));
     actions.push(button('returnItem '+i,'放回仓库'));
    }else{
     const canUse=sea?(d.ship||C.usable.includes(k)||F.equipment(k)):land&&(F.outfit.includes(k)||F.equipment(k))&&!d.ship;
     if(canUse&&z!=='safe'&&(!gun||gun!==lead))actions.push(button('use '+i,gun?'换上':k===29?'挂入投掷位':'使用','hot'));
     if(sea&&z==='ship'&&k!==6&&!(k===3&&s.delivery==='taken'))actions.push(button('secure '+i,'封箱 '+cash(Math.ceil(C.goods[k][1]*Tide.cfg.fee)),'buy',s.sealed.length>=Tide.capacity(s)));
     if(![3,6,16].includes(k)&&z!=='safe')actions.push(button('askDrop '+i,land?'放下':'抛弃','discard'));
    }
    for(const b of zones){
     if(b===z||!L.accepts(d,b)||!t.cap[b]||b==='ship'&&land||b==='arms')continue;
     const error=L.move(s,i,b,false);
     moves.push(button('moveItem '+i+' '+b,(b==='safe'?ico('lock'):'')+L.names[b],(error?'unfit':b==='safe'?'secure':'')));
    }
    if(z==='safe')note=d.note+' 取出后才能使用。';
    if(swim&&z!=='safe')note='泅渡时只能整理。'+note;
   }else if(land&&i===-2)actions.push(button('pistol','切换至手枪','hot'));
  }
  if(!play&&!actions.length&&!moves.length){
   const shortcut={rig:['packers 2','选择胸挂'],bag:['packers 3','更换背包'],ship:['dock 1','船坞整备']}[z];
   if(shortcut)actions.push(button(...shortcut));
  }
  const emptyText=absent?'港口配装可购买胸挂':z==='safe'?'选中物品，点「移至 安全箱」':z==='bag'?'搜到的物资会按用途分放':z==='ship'?'回船后从背包移入货物':'可以收纳小件物品';
  const right='<section class="itemFocus"><div class="turntable" id="itemStage">'+(focus?.icon||art(key))+'<span>拖动旋转</span></div>'+
    '<div class="focusedText"><h3>'+esc(focus?.title||box)+'</h3>'+
    (focus?'<strong>'+(focus.feature||focus.meta)+'</strong>':'')+
    '<p>'+esc(note)+'</p></div><div class="itemActions">'+
    (moves.length?'<div class="destinations"><span>移至</span>'+moves.join('')+'</div>':'')+
    (actions.length?'<div class="packActions">'+actions.join('')+'</div>':'')+'</div></section>';
  const problem=L.check(s);
  const bottom='<footer class="cargoFooter"><span class="'+(problem?'bad':'')+'">'+(problem||(
   play?(z==='ship'?'压舱格 '+s.sealed.length+' / '+Tide.capacity(s)+'　·　':'')+'物资总值 '+cash(Raid.valuation(s)):
   '穿戴 '+L.weight(t.worn)+'　·　枪械 '+L.weight(t.mass.arms)))+'</span>'+
   (play?(water?button('pin near','撤离点'):'')+button('map','地图')+button('close','继续行动','hot'):
    button('dock 3','仓库')+button('packers','配装')+button('fieldShop','武器与补给','hot'))+'</footer>';
  const last=document.querySelector('.carryRows'),top=last?.scrollTop||0;
  modal('hold',play?'随身物资':'出发整备','<section class="carry"><nav class="zones">'+nav+'</nav>'+
   '<section class="manifest"><header><b>'+esc(box)+'</b><small>'+extra+'</small></header><p>'+hints[z]+'</p>'+
   '<div class="carryRows">'+(choices||'<div class="noStock">'+ico(marks[z])+'<strong>'+(absent?'未穿戴':'暂无物品')+'</strong><span>'+emptyText+'</span></div>')+'</div></section>'+right+'</section>'+bottom,summary,back);
  const list=document.querySelector('.carryRows');
  if(index!==undefined){
   list.scrollTop=top;
   const row=list.querySelector('.selected');
   if(row){const a=list.getBoundingClientRect(),b=row.getBoundingClientRect();if(b.bottom>a.bottom)list.scrollTop+=b.bottom-a.bottom;if(b.top<a.top)list.scrollTop-=a.top-b.top}
  }
  taps();transfer(s,ui,rows,z);
  Counter.show(document.getElementById('itemStage'),key);
  return z;
 }
 return {render,art,taps,explain,lossValue,slotName};
})();
