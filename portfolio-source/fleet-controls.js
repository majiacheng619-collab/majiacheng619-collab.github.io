/* The quote works without graphics. The only state kept here is a pair of
   temporary slot choices for each hull for the duration of this page visit. */
function outfit(root,refit,saved) {
  const picker=root.querySelector('[data-choice-story]');
  const controls=root.querySelector('.outfit-controls');
  const menus=[...controls.querySelectorAll('[data-mount]')];
  const rail=controls.querySelector('.part-list');
  const info=controls.querySelector('.part-spec'),amount=controls.querySelector('output');
  const fits=[[0,0],[1,0],[2,3],[2,4]];
  if(Array.isArray(saved?.fits)){
    fits.forEach((pair,i)=>pair.forEach((_,k)=>{
      const id=saved.fits[i]?.[k];
      if(Number.isInteger(id)&&refit.parts[id]&&k<refit.hulls[i].slots)pair[k]=id;
    }));
  }
  const prices=new Intl.NumberFormat('zh-CN');
  const parts=refit.parts;
  let level=Number(picker.dataset.index||0),slot=saved?.slot===1?1:0;
  const marks=[
    'M5 4h22v20H5zM11 14h10',
    'M4 24h24M8 24v-4h16v4M12 20v-4L8 14l3-6h11l2 5-4 3v4M22 9l8-4M23 12l7-4',
    'M4 24h24M8 24v-4h16v4M11 20V8h10v12M14 8V4h4v4M21 11l8-4M21 15l9-4M7 7a10 10 0 0 0 0 11M4 4a14 14 0 0 0 0 17',
    'M6 24V11a7 7 0 0 1 14 0v7h5V9h4v15H5M10 24V11a3 3 0 0 1 6 0v13M3 24h27',
    'M4 4h24v20H4zM4 9h24M4 19h24M10 4v20M22 4v20M15 14h2'
  ];
  function refresh(){
    const spec=refit.hulls[level];
    controls.hidden=spec.slots===0;
    slot=Math.min(slot,Math.max(0,spec.slots-1));
    const fitted=fits[level].slice(0,spec.slots), part=fitted[slot]||0;
    for(const [i,m] of menus.entries()){
      m.hidden=i>=spec.slots;
      m.querySelector('span').textContent=parts[fitted[i]||0].name;
      m.setAttribute('aria-pressed',String(slot===i));
    }
    const cost=refit.price+refit.hulls.slice(0,level+1).reduce((v,h)=>v+h.cost,0)+
      fitted.reduce((sum,id)=>sum+parts[id].price,0);
    amount.value='购船、改建与选装合计 '+prices.format(cost)+' 币';
    info.textContent=part?parts[part].desc:'留空，船上不加装这项设施。';
    rail.setAttribute('aria-label',(slot?'后':'前')+'甲板选装');
    for(const [i,button] of [...rail.children].entries()){
      button.setAttribute('aria-pressed',String(i===part));
    }
  }
  for(const [n,part] of parts.entries()){
    const b=document.createElement('button');
    b.type='button';b.dataset.part=String(n);
    b.innerHTML='<svg aria-hidden="true" viewBox="0 0 32 28" width="32" height="28">'+
      '<path d="'+marks[n]+'"/></svg><span></span><small></small>';
    b.querySelector('span').textContent=part.name;
    b.querySelector('small').textContent=part.price+' 币';
    b.addEventListener('click',()=>{
      fits[level][slot]=n;refresh();
      picker.dispatchEvent(new CustomEvent('outfitchange'));
    });
    rail.append(b);
  }
  for(const [i,menu] of menus.entries())menu.addEventListener('click',()=>{
    slot=i;refresh();
    picker.dispatchEvent(new CustomEvent('deckchange',{detail:{rear:!!i}}));
  });
  picker.addEventListener('choicechange',e=>{
    level=e.detail.index;slot=0;refresh();
  });
  refresh();
  return {fits,read:()=>({fits,slot})};
}
