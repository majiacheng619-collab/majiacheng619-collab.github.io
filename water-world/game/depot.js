'use strict';
// Port stores aggregate duplicate catalogue IDs for browsing. Sales and transfers
// still address an individual copy in the persistent stash.
const Depot=(()=>{
 const L=Loadout,A=Raid,F=Frontier,C=Coast;
 const categories=[['全部','box'],['枪械','rifle'],['防具','vest'],['弹药','mag'],['医疗','aid'],['船用','hull'],['建材','yard'],['贵重','gem'],['其他','pocket']];
 const classify=k=>{
  if(F.armIndex(k))return 1;
  if(F.spec(k))return 6;
  const d=L.describe(k);
  if(d.ship)return 5;
  if(['防具','防护'].includes(d.kind))return 2;
  if(['弹药','投掷'].includes(d.kind))return 3;
  if(d.kind==='急救')return 4;
  if(d.kind==='贵重')return 7;
  return 8;
 };
 const order=['最近入库','价值优先','重量优先'];
 const state={filter:0,sort:0,select:null,query:'',scroll:0,offset:0};
 function reset(){
  Object.assign(state,{filter:0,query:'',select:null,offset:0,scroll:0});
 }
 function filter(j){
  state.filter=j;state.offset=state.scroll=0;state.query='';state.select=null;
 }
 function sort(){state.sort=(state.sort+1)%order.length;state.offset=state.scroll=0}
 function select(k){
  state.scroll=document.getElementById('storeList')?.scrollTop||0;
  state.select=k;
 }
 function restore(){
  const box=document.getElementById('storeView');
  if(box?.isConnected)Counter.show(box,state.select??'depot');
 }
 function render(data,ui){
  const {button,modal,cash,esc,ico,itemArt}=ui;
  const stock=data.stash,counts=categories.map(()=>0),lookup=new Map();
  for(let i=stock.length-1;i>=0;i--){
   const k=stock[i];
   if(!lookup.has(k))lookup.set(k,{k,i,n:0,group:classify(k),d:L.describe(k)});
   const entry=lookup.get(k);
   entry.n++;counts[0]++;counts[entry.group]++;
  }
  const entries=Array.from(lookup.values());
  const nav=categories.map(([name,icon],index)=>button('stockFilter '+index,
   ico(icon)+'<span><b>'+name+'</b><small>'+counts[index]+'</small></span>',
   'sectionKey'+(state.filter===index?' current':''))).join('');
  const title='<span class="depotBalance">库存 '+stock.length+' 件　·　货值 '+cash(A.value(stock))+'</span>　　余额 '+cash(data.cash);
  const header='<header class="storeSearch"><input id="findStock" inputmode="search" type="search" maxlength="48" placeholder="搜索物品" autocomplete="off" aria-label="搜索仓库">'+button('sortStock',ico('sort')+order[state.sort],'sortStock')+'</header>';
  const bottom='<footer class="cargoFooter"><span>已记录 '+data.found.length+' 种物资</span>'+
    button('book','物资目录')+button('base','拆解建材')+button('carry','随身物资','hot')+'</footer>';
  modal('hold','物资仓库','<section class="carry storesView"><nav class="zones">'+nav+'</nav>'+
   '<section class="manifest">'+header+'<div class="carryRows" id="storeList"></div></section>'+
   '<section class="itemFocus" id="storeDetail"></section></section>'+bottom,title);
  CargoUI.taps();
  const search=document.getElementById('findStock'),list=document.getElementById('storeList'),detail=document.getElementById('storeDetail');
  const size=36;
  function refresh(){
   const key=state.query.trim().toLowerCase().replace(/[\s-]/g,'');
   let rows=entries.filter(({group,d})=>(!state.filter||group===state.filter)&&(!key||(d.title+d.kind).toLowerCase().replace(/[\s-]/g,'').includes(key)));
   if(state.sort)rows.sort((a,b)=>state.sort===1?C.goods[b.k][1]-C.goods[a.k][1]:b.d.w-a.d.w);
   state.offset=Math.min(Math.max(0,Math.ceil(rows.length/size)-1)*size,state.offset);
   const page=rows.slice(state.offset,state.offset+size);
   const selected=page.find(o=>o.k===state.select)||page[0];
   state.select=selected?.k??null;
   const extra=rows.length>size?'<div class="pages">'+button('pageStock -1','上一页','',!state.offset)+
     '<span>'+(state.offset/size+1)+' / '+Math.ceil(rows.length/size)+'</span>'+button('pageStock 1','下一页','',rows.length<=state.offset+size)+'</div>':'';
   list.innerHTML=page.map(({d,k,i,n})=>
     button('seeStock '+k,'<span class="thumbnail">'+itemArt(k)+'</span>'+
       '<span class="stockLabel"><small>'+esc(d.kind)+'　× '+n+'</small><strong>'+esc(d.title)+'</strong><em>'+L.weight(d.w)+'　·　'+cash(C.goods[k][1])+'</em></span>',
       'packed lootLine'+(selected.k===k?' selected':''))).join('')+extra||
     '<div class="noStock">'+ico('box')+'<strong>'+(key?'没有匹配物品':stock.length?'此分类暂无物品':'等待首次入库')+'</strong>'+
     '<span>'+(key?'试试物品名称或用途':stock.length?'切换左侧分类查看库存':'撤离后，战利品会存放在这里')+'</span></div>';
   list.scrollTop=state.scroll;
   const fixed=stock.length?button('sellall','清仓','discard'):'';
   let text,actions;
   if(selected){
    const {k,d,i,n}=selected;
    const part=A.designs.find((spec,id)=>spec.parts.includes(k)&&!data.built.includes(id));
    const spec=F.spec(k),plan=F.packable(k)?L.plan(data,k):null;
    let use=spec?button('base','拆解','hot'):k===4||k===5?
      button(data.swim?'dock 1':'keep '+i,data.swim?'先选船只':'装上舰炮','hot'):
      !plan?'':button('pack '+i,plan.error?'整理负重':'带上 · '+L.names[plan.z],'hot');
    if(plan?.error)use=button('carry','整理负重','hot');
    const hint=k===4||k===5?'':plan?.error||'';
    const info=part?'改装「'+part.name+'」用料。':d.note;
    text='<div class="focusedText"><h3>'+esc(d.title)+(n>1?' ×'+n:'')+'</h3>'+
      '<strong>'+L.weight(d.w)+'　'+L.volume(d.v)+'　'+cash(C.goods[k][1])+'</strong>'+
      '<p class="'+(hint?'over':'')+'">'+esc(hint||info)+'</p></div>';
    actions=button('sell '+i,'出售一件')+use;
   }else{
    text='<div class="focusedText"><h3>港区物资库</h3><p>'+(stock.length?'可按物品名称搜索，或在左侧切换分类。':'前往拖船修造厂，搜查工具箱，带回第一批物资。')+'</p></div>';
    actions=button('fieldShop','武器与补给')+button(stock.length?'stockFilter 0':'dock 0',stock.length?'全部物资':'查看地图','hot');
   }
   detail.innerHTML='<div class="turntable" id="storeView">'+(selected?itemArt(selected.k):CargoUI.art('depot'))+
    (selected?button('detail '+selected.k,ico('inspect'),'expandStock'):'')+'<span>拖动旋转</span></div>'+text+
    '<div class="itemActions"><div class="packActions">'+fixed+actions+'</div></div>';
   const expand=detail.querySelector('.expandStock');
   if(expand)expand.setAttribute('aria-label','放大检视'+selected.d.title);
   restore();
  }
  search.value=state.query;
  search.oninput=()=>{state.query=search.value;state.offset=state.scroll=0;refresh()};
  search.onkeydown=e=>{if(e.key==='Enter')search.blur()};
  search.onsearch=search.oninput;
  refresh();
 }
 function page(d){state.offset=Math.max(0,state.offset+36*d);state.scroll=0}
 return {render,filter,select,sort,page,reset,restore};
})();
