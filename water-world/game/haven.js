'use strict';
const Haven=(()=>{
  const $=id=>document.getElementById(id);
  let group=0,index=0,cb,saved;
  const signals=[
    ['南锚地',.51,.78,0,'工具箱里有第一座工场需要的建材。','拿完就走也行。西堤还有人接应。','有人在求救。带轮机员撤回港口。'],
    ['西船坞',.21,.24,3,'找发动机零件，提防装配线后的伏击。','起重机房里存着备用钢材。','在驳船上搜修理物资。'],
    ['旧渡口',.78,.775,6,'值班室里有海关门卡，别急着卖。','行李舱有值钱的私人物品。'],
    ['东油库',.78,.442,8,'储油区有柴油和船用补给。','岸防库里可能还有舰炮。','穿过油库找通信设备。'],
    ['海关库区',.15,.51,11,'报关行有海关遗留的贵重物品。','带上渡口的门卡才能开保税库。'],
    ['北泊位',.545,.149,13,'夺下引航台，给港口灯塔恢复供电。','补给船就在旗舰的巡逻范围内。']
  ];
  function show(i,j){
    group=i;const g=signals[group];index=j??g[3];
    const C=Coast;
    $('risk').textContent='港口   /   '+C.areas[i][1];
    $('landmark').textContent=C.sites[index].name;
    $('shoreline').textContent=g[4+index-g[3]];
    for(const b of $('bayChart').children)b.classList.toggle('selected',+b.dataset.n===group);
    $('piers').replaceChildren();
    C.sites.filter(o=>o.area===group).forEach(o=>{
      const b=document.createElement('button');b.textContent=o.name;
      b.classList.toggle('selected',o.id===index);
      b.onclick=()=>show(group,o.id);
      $('piers').append(b);
    });
  }
  function close(){
    $('preparation').hidden=true;$('landing').classList.remove('planning');
  }
  function open(){
    if(saved.run)return;
    $('preparation').hidden=false;$('landing').classList.add('planning');
    const n=saved.plan??0;show(Coast.sites[n].area,n);
  }
  function setup(api){
    cb=api;
    signals.forEach(([label,x,y],i)=>{
      let b=document.createElement('button');b.textContent=label;
      b.dataset.n=i;b.style.left=100*x+'%';b.style.top=100*y+'%';
      b.onclick=()=>show(i);$('bayChart').append(b);
    });
    $('choosePlan').onclick=cb.dock;
    $('setSail').onclick=()=>{close();api.select(index);};
    $('backHome').onclick=close;
    window.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('preparation').hidden&&!$('sheet').open)close();});
  }
  function update(data){
    saved=data;close();
    const run=data.run,gear=run||data;
    $('built').textContent=Raid.facilities(data).filter(Boolean).length+'/5';
    $('stock').textContent=data.stash.length||'';
    const task=run?run.operation:data.task;
    const goal=data.plan!=null&&!data.zone?Coast.sites[data.plan].name:Raid.operations[task??3][0];
    $('targetPort').textContent=Frontier.areaName(gear.zone,gear.sector);
    $('nextTrip').textContent=run?(run.foot!=null?'岸上行动':'航行中'):'切换地图  /  '+goal;
    $('choosePlan').dataset.map=gear.zone;
    $('sailNow').firstElementChild.textContent=run?'继续行动':'开始行动';
    $('packTitle').textContent=gear.swim?'泅渡':(Refit.level(gear)?Refit.spec(gear).name:Raid.ships[gear.ship].name)+'号';
    const weapon=run?Frontier.weaponIds[run.marine.weapon]:data.pack.find(Frontier.armIndex);
    $('primaryIcon').src=mediaURL('assets/profile'+Frontier.armIndex(weapon)+'.webp');
    $('fieldWeapon').textContent=weapon?Raid.goods[weapon][0]:'港警手枪';
    for(const b of document.querySelectorAll('#settlement button:not(#sailNow):not(#career)'))b.disabled=!!run;
  }
  function life(c,w,h,t){
    if(!saved)return;
    if(matchMedia('(prefers-reduced-motion:reduce)').matches)t=0;
    const z=Math.max(.57,Math.min(1.36,h/645)),tau=Math.PI*2;
    c.save();c.strokeStyle='rgba(207,225,235,.21)';c.lineWidth=.86;c.beginPath();
    for(let i=1;i<=113;i++){
      const x=w*((i*.6312)%1),v=(i*.718+t*(.53+.021*(i%8)))%1;
      const y=v*(h+70)-42;
      c.moveTo(x-65*v,y);c.lineTo(x-65*v-1.6,y+6+i%12);
    }
    c.stroke();c.restore();
  }
  return {setup,update,life,open,close};
})();
