'use strict';
// One permanent locker per profile. The field holds a snapshot, including wear.
const Outfit=(()=>{
 const labels=['头盔','防弹衣','胸挂','背包'];
 // Name, price, kg, maximum durability, mitigation percentage (or reload saving for rigs), extra reserve.
 const rows=[
  [['钢壳盔',65,1.4,18,28],['高切勤务盔',210,1.2,32,42],['复合通信盔',540,1.6,48,56],['重型面罩盔',1120,2.7,68,72]],
  [['软质防弹衣',95,2.8,30,25],['轻型插板衣',290,5.6,54,42],['复合防弹衣',740,8.2,83,58],['重型突击甲',1530,13.6,125,73]],
  [['轻便弹匣挂',60,.5,1,8,6],['巡逻胸挂',170,1.1,1,14,12],['突击胸挂',435,1.9,1,20,20],['支援胸挂',890,3.3,1,26,30]]
 ];
 const empty=()=>({fit:[0,0,0],stock:rows.map(()=>[-1,-1,-1,-1])});
 const at=(s,i)=>rows[i]?.[s.wear?.fit[i]-1];
 const hp=(s,i)=>s.wear?.stock[i]?.[s.wear.fit[i]-1]||0;
 const mass=s=>rows.reduce((m,_,i)=>m+(at(s,i)?.[2]||0),0);
 const speed=s=>Math.max(.72,1-mass(s)*.013);
 const reload=s=>1-(at(s,2)?.[4]||0)/100;
 const valid=w=>w===undefined||!!(w&&Array.isArray(w.fit)&&w.fit.length===3&&Array.isArray(w.stock)&&w.stock.length===3&&
  w.stock.every((row,i)=>Array.isArray(row)&&row.length===4&&row.every((v,j)=>Number.isInteger(v)&&v>=-1&&v<=rows[i][j][3])&&
  Number.isInteger(w.fit[i])&&(w.fit[i]===0||row[w.fit[i]-1]>=0)));
 function select(p,i,n){
  if(p.run||!Number.isInteger(i)||!rows[i]||!Number.isInteger(n)||n<0||n>4||p.wear.fit[i]===n)return false;
  if(n&&p.wear.stock[i][n-1]===-1){
   const item=rows[i][n-1];
   if(p.cash<item[1])return false;
   p.cash-=item[1];p.wear.stock[i][n-1]=item[3];
  }
  p.wear.fit[i]=n;return true;
 }
 function fee(s,i){
  const item=at(s,i);
  return item&&i<2?Math.ceil((1-hp(s,i)/item[3])*item[1]*.32):0;
 }
 function mend(p,i){
  if(p.run||!Number.isInteger(i)||i<0||i>1)return false;
  const amount=fee(p,i);
  if(!amount||p.cash<amount)return false;
  p.cash-=amount;p.wear.stock[i][p.wear.fit[i]-1]=at(p,i)[3];return true;
 }
 function deploy(p,r,F){
  r.wear=JSON.parse(JSON.stringify(p.wear||empty()));
  const m=r.marine;
  F.ammo(m).reserve[m.weapon]+=at(r,2)?.[5]||0;
 }
 function hit(r,i,power,penetration){
  const m=r.marine,item=at(r,i),raw=i===0?Math.round(power*1.55):power;
  const block=item?Math.min(hp(r,i),Math.round(raw*Math.max(0,item[4]-penetration*8)/100)):0;
  if(block)r.wear.stock[i][r.wear.fit[i]-1]-=block;
  // The existing expendable inserts protect the torso only.
  const pad=i===1?Math.min(m.armor,raw-block):0;
  m.armor-=pad;
  const damage=raw-block-pad;
  m.hp=Math.max(0,m.hp-damage);
  m.strike={zone:i,loss:damage,stopped:block+pad,until:r.seconds+1.3};
  return damage;
 }
 function note(s){
  return labels.slice(0,3).map((name,i)=>{
   const a=at(s,i);
   return name+' '+(a?'L'+s.wear.fit[i]+(i===2?'':' · '+hp(s,i)+'/'+a[3]):'—');
  }).join('　');
 }
 return {labels,rows,empty,at,hp,mass,speed,reload,valid,select,fee,mend,deploy,hit,note};
})();
if(typeof module!=='undefined')module.exports=Outfit;
