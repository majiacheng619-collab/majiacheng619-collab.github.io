'use strict';
// The starter hull stays at ID zero. Permanent yard purchases never enter the loot manifest.
const Refit=(()=>{
 const hulls=[
  {name:'鸬鹚',kind:'港务拖船',cost:0,hp:0,bays:0,speed:1,slots:0,back:27.4,eye:13.49,scope:5.58},
  {name:'海燕',kind:'近海巡艇',cost:480,hp:28,bays:3,speed:1.16,slots:1,back:29,eye:14,scope:6.2},
  {name:'银湾',kind:'双层游艇',cost:1750,hp:68,bays:7,speed:1.09,slots:2,back:35,eye:16,scope:7.8},
  {name:'远星',kind:'豪华游轮',cost:4250,hp:132,bays:15,speed:.93,slots:2,back:46,eye:22.7,scope:10}
 ];
 const parts=[
  {name:'空置',price:0,desc:'拆下后保存在船坞，可免费重装。'},
  {name:'联动炮塔',price:120,rounds:40,desc:'跟随主炮准星，按住开火连射。40 发，射程 108 米。'},
  {name:'自动炮塔',price:760,rounds:60,desc:'在 83 米内自行转向并攻击视野内的敌船。60 发。'},
  {name:'应急泵站',price:440,desc:'船体低于一半时自动抢修 38 点。每航次一次。'},
  {name:'甲板货架',price:310,desc:'增加 120 L 容积。货物重量仍会影响航速。'}
 ];
 const blank=()=>({level:0,fit:[0,0],owned:[1,1]});
 const level=s=>!s.swim&&s.ship===0?s.yard?.level||0:0;
 const spec=s=>hulls[level(s)];
 const capacity=s=>spec(s).bays+(level(s)?s.yard.fit.filter(x=>x===4).length*6:0);
 function valid(y){
  const pair=a=>Array.isArray(a)&&a.length===2&&a.every(Number.isInteger);
  return y==null||!!(Number.isInteger(y.level)&&hulls[y.level]&&pair(y.fit)&&pair(y.owned)&&
   y.fit.every((n,i)=>n>=0&&n<parts.length&&(!n||i<hulls[y.level].slots)&&
   y.owned[i]>0&&y.owned[i]<32&&(y.owned[i]&1)&&(y.owned[i]&(1<<n))));
 }
 function modify(p,slot,id){
  if(p.run||p.swim||!p.ships[0]||p.ship!==0)return false;
  const y=p.yard||blank();
  if(slot===-1){
   const next=hulls[y.level+1];
   if(!next||id!==y.level+1||p.cash<next.cost)return false;
   p.cash-=next.cost;y.level++;
  }else{
   if(!Number.isInteger(slot)||slot<0||slot>=hulls[y.level].slots||!Number.isInteger(id)||!parts[id])return false;
   const price=(y.owned[slot]&(1<<id))?0:parts[id].price;
   if(p.cash<price||y.fit[slot]===id)return false;
   p.cash-=price;y.fit[slot]=id;y.owned[slot]|=1<<id;
  }
  p.yard=y;return true;
 }
 const rank=s=>s.swim||!s.ship?0:s.tuning?.[s.ship]||0;
 const cost=s=>[360,880,1880][rank(s)];
 function tune(p){
  const fee=cost(p);
  if(p.run||p.swim||!p.ship||!p.ships[p.ship]||!fee||p.cash<fee)return false;
  p.cash-=fee;p.tuning[p.ship]++;return true;
 }
 function launch(p,r){
  r.tuning=p.tuning.slice();
  if(!level(p))return;
  const y=p.yard;
  r.yard={level:y.level,fit:y.fit.slice(),owned:y.owned.slice()};
  r.mounts=y.fit.map(n=>({rounds:parts[n].rounds??Number(n===3),dir:r.dir,cool:0,last:-5}));
 }
 function check(r){
  if(!valid(r.yard))return false;
  if(!r.yard)return r.mounts==null;
  return !!(level(r)&&Array.isArray(r.mounts)&&r.mounts.length===2&&r.mounts.every((m,i)=>m&&
    [m.dir,m.cool,m.last].every(Number.isFinite)&&Number.isInteger(m.rounds)&&m.rounds>=0&&m.rounds<=(parts[r.yard.fit[i]].rounds??1)));
 }
 // Rotate to a clear target first. Projectiles travel through the ordinary cover and damage simulation.
 function tick(r,input,dt,{turn,blocked,bearing,distance,nearest,events}){
  if(!r.mounts)return;
  r.mounts.forEach((m,i)=>{
   const n=r.yard.fit[i];
   if(!m.rounds)return;
   if(n===3){
    if(r.hp>0&&r.hp<r.max*.5){r.hp=Math.min(r.max,r.hp+38);m.rounds--;events(r,'radio','应急泵站已启动',r);}
    return;
   }
   m.cool=Math.max(0,m.cool-dt);
   const auto=n===2,reach=auto?362:470;
   const target=auto&&nearest(r,r.enemies.filter(e=>e.hp>0&&e.kind!==4&&distance(r,e)<=reach&&!blocked(r,r,e)));
   const aim=auto?(target?bearing(r,target):r.dir):r.gunDir;
   m.dir=turn(m.dir,aim,dt*(auto?3.1:5.8));
   if((auto?!target:!input.fire)||m.cool||Math.cos(aim-m.dir)<.998)return;
   const rise=Math.tan(input.pitch);
   r.shots.push({x:r.x,y:r.y,a:m.dir,hit:-1,gun:0,power:auto?9:15,ttl:reach,
    ...(!auto&&Number.isFinite(input.eyeY)&&Number.isFinite(rise)?{height:input.eyeY+rise*input.eyeBack,rise}:{})});
   m.cool=auto?.49:.33;m.last=r.seconds;m.rounds--;r.gunnery.fired++;
   events(r,'fire','',r,0);
  });
 }
 const status=r=>r.mounts?.map((m,i)=>['','联动','自动','抢修',''][r.yard.fit[i]]+([1,2,3].includes(r.yard.fit[i])?' '+m.rounds:'')).filter(Boolean).join(' · ');
 return {rank,cost,tune,hulls,parts,level,spec,capacity,modify,blank,launch,valid,check,tick,status};
})();
if(typeof module!=='undefined')module.exports=Refit;
