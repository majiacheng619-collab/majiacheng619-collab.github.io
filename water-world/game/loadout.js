'use strict';
// An item keeps its original catalogue ID. Its placement travels at the same
// index in the manifest, so identical items can be stored in different places.
// All comparisons use grams and millilitres, including partially full magazines.
const Loadout=(()=>{
 const C=typeof module==='undefined'?Coast:require('./coast');
 const F=typeof module==='undefined'?Frontier:require('./frontier');
 const G=typeof module==='undefined'?Outfit:require('./outfit');
 const R=typeof module==='undefined'?Refit:require('./refit');
 const names={arms:'枪械',rig:'胸挂',pocket:'口袋',bag:'背包',safe:'安全箱',ship:'船舱'};
 const keys=Object.keys(names);
 const bagMass=[550,1050,1700,2480], limit=s=>[28000,33000,40000,47000][s.bag??1];
 const rigSize=[0,1800,3200,4900,6800];
 const shot=[12,12,17,39,24,16,12], standard=[36,45,32,10,12,45,45];
 // Space taken per spare round including its share of a magazine / pouch.
 const roundVolume=[6,6,12,24,16,13,11];
 const roundMass=(a,n)=>n*shot[a];
 const cargo=s=>s.cargo||s.pack;
 const fmt=(n,d=2)=>Number(n.toFixed(d))+'';
 const weight=g=>g>0&&g<1000?g+' g':fmt(g/1000,3)+' kg';
 const volume=v=>v>0&&v<1000?v+' mL':fmt(v/1000,3)+' L';
 const short=g=>g>0&&g<1000?g+' g':fmt(g/1000,2)+' kg';
 const hull=s=>s.swim?0:([200,230,650][s.ship]+R.level(s)*65+(s.mod===1?80:0))*1000;
 const hold=s=>s.swim?0:([400,460,1200][s.ship]+20*(R.capacity(s)+(s.base?.[0]||0)*4+(s.officer===4?4:0)+(s.mod===1?2:0)))*1000;
 const gunRounds=(s,a)=>s.marine?.rounds?.reserve?.[a]??standard[a];
 const gunMass=(s,a)=>roundMass(a,gunRounds(s,a)+(s.marine?.weapon===a?s.marine.mag:s.marine?.rounds?.chambers?.[a]??F.arms[a][3]));
 function describe(k){
  const a=F.armIndex(k),g=C.goods[k],v=g[7],w=Math.round(g[4]*1000);
  const ship=[2,4,5,7,9,10,11,12,13,14,17,18,20,21,22].includes(k)||
    F.equipment(k)&&[0,3,4,6].includes(Math.floor((k-F.total)/11));
  const fast=['急救','弹药','投掷'].includes(g[5]);
  const small=!a&&!ship&&w<=500&&v<=550;
  const safe=!ship&&!a&&![3,6,16,29].includes(k)&&!['弹药','烟幕','动力'].includes(g[5])&&w<=1200&&v<=1500;
  return {k,w,v,a,ship,fast,small,safe,kind:g[5],title:g[0],note:g[6]};
 }
 function accepts(item,bin){
  if(item.a)return bin==='arms';
  if(bin==='ship')return true;
  if(item.ship)return bin==='bag';
  if(bin==='rig')return item.fast&&item.v<=1500;
  if(bin==='pocket')return item.small;
  if(bin==='safe')return item.safe;
  return bin==='bag';
 }
 // Use the same explanation for pickup, an explicit move and a drag preview.
 function rejected(d,z){
  if(d.a)return '长枪需要枪械挂点';
  if(z==='arms')return '枪械挂点仅限长枪';
  if(z==='safe'){
   if(d.w>1200)return '超过安全箱 1.2 kg 上限';
   if(d.v>1500)return '超过安全箱 1.5 L 容积';
   return '这类物品不能放入安全箱';
  }
  if(z==='rig')return d.fast&&d.v>1500?'胸挂内单件不能超过 1.5 L':'胸挂仅装急救、弹药和投掷物';
  if(z==='pocket'){
   if(d.w>500)return '口袋内单件不能超过 500 g';
   if(d.v>550)return '口袋内单件不能超过 550 mL';
  }
  return names[z]?'这类物品不能放入'+names[z]:'请选择存放位置';
 }
 function order(d,sea){
  if(d.a)return ['arms'];
  if(sea)return ['ship'];
  return [...(d.fast?['rig']:[]),...(d.small?['pocket']:[]),'bag'];
 }
 function base(s){
  const size=s.bag??1,m=s.marine,level=s.wear?.fit[2]||0;
  const cap={arms:2,rig:rigSize[level],pocket:1200,bag:F.packs[size][1]*1000,safe:1500,ship:hold(s)};
  const used={arms:0,rig:0,pocket:0,bag:0,safe:0,ship:0};
  const mass={...used}, worn=Math.round(G.mass(s)*1000)+bagMass[size];
  const heals=m?.heal??(1+(s.base?.[1]||0)+Number(!!(s.west?.saved||s.engineer))),flash=m?.flash??1;
  const gren=level?'rig':'pocket';
  used.pocket=heals*140;mass.pocket=heals*90;
  used[gren]+=flash*310;mass[gren]+=flash*360;
  const plates=m?.armor?m.plateMass||2600:0;
  const belt=heals*90+flash*360+plates;
  let gun=910+gunMass(s,0);
  if(m?.weapon){gun+=Math.round(C.goods[F.weaponIds[m.weapon]][4]*1000)+gunMass(s,m.weapon);used.arms++;}
  const start=cargo(s).find(F.armIndex);
  if(!m)gun+=roundMass(F.armIndex(start),G.at(s,2)?.[5]||0);
  mass.arms=gun;
  for(const k of s.sealed||[]){const d=describe(k);mass.ship+=d.w;used.ship+=d.v}
  return {cap,used,mass,worn,heals,flash,belt,plates,spares:[],g:gun+worn+belt,max:limit(s),shipMax:hull(s),bins:[],armed:new Set(m?.weapon?[m.weapon]:[])};
 }
 function place(s,t,d,z){
  const w=d.w+(d.a&&!t.armed.has(d.a)?gunMass(s,d.a):0);
  if(d.a)t.armed.add(d.a);
  t.used[z]+=d.a?1:d.v;t.mass[z]+=w;
  if(z!=='ship')t.g+=w;
  t.bins.push(z);
 }
 // Reserve rounds are physically present only for guns on the character.
 // An extra copy of a weapon is an unloaded spare, never a second ammo pool.
 function distribute(s,t){
  const primary=s.marine?.weapon??F.armIndex(cargo(s).find(F.armIndex));
  const order=[...new Set([primary,0,...t.armed])];
  for(const a of order){
   let n=gunRounds(s,a)+(!s.marine&&a===primary?G.at(s,2)?.[5]||0:0);
   const each=roundVolume[a];
   for(const z of a===0?['rig','pocket','bag']:['rig','bag']){
    if(n<=0)break;
    const count=z==='bag'?n:Math.min(n,Math.max(0,Math.floor((t.cap[z]-t.used[z])/each)));
    if(!count)continue;
    const w=roundMass(a,count),v=each*count;
    t.used[z]+=v;t.mass[z]+=w;t.mass.arms-=w;n-=count;
    t.spares.push({a,z,n:count,w,v});
   }
  }
 }
 function snapshot(s){
  const t=base(s);
  cargo(s).forEach((k,i)=>{
   const d=describe(k);
   const z=s.bins?.[i]||order(d,false).find(z=>accepts(d,z)&&t.used[z]+(d.a?1:d.v)<=t.cap[z])||
     (d.a?'arms':!s.swim&&(!s.marine||s.foot==null)?'ship':'bag');
   place(s,t,d,z);
  });
  distribute(s,t);
  return t;
 }
 function violation(s,t,only){
  for(const z of only?[only]:keys){
   const over=t.used[z]-t.cap[z];
   if(over>0)return z==='arms'?'长枪挂点已满，最多两把':z==='rig'&&!t.cap.rig?'先穿戴胸挂':z==='ship'&&s.swim?'需要船只装载':names[z]+'还差 '+volume(over);
  }
  if(only&&only!=='ship'&&t.used.bag>t.cap.bag)return '背包还差 '+volume(t.used.bag-t.cap.bag);
  if(only!=='ship'&&t.g>t.max)return '随身超重 '+weight(t.g-t.max);
  if((!only||only==='safe')&&t.mass.safe>1200)return '安全箱超重 '+weight(t.mass.safe-1200);
  if((!only||only==='ship')&&t.mass.ship>t.shipMax)return s.swim?'需要船只装载':'船舱超重 '+weight(t.mass.ship-t.shipMax);
  return '';
 }
 function check(s){return violation(s,snapshot(s))}
 function ammoPlan(r,a,n,take=-1){
  if(!Number.isInteger(a)||!F.arms[a]||!Number.isInteger(n)||n<=0)return '未找到弹药';
  const t=snapshot(r);
  if(a&&!t.armed.has(a))return '需要携带'+F.arms[a][0];
  // Evaluate the actual load after discarding the empty package.
  const clone={...r,marine:{...r.marine,rounds:{reserve:[...(r.marine.rounds?.reserve||standard)],chambers:[...(r.marine.rounds?.chambers||F.arms.map(w=>w[3]))]}}};
  if(take>=0){clone.cargo=[...r.cargo];clone.bins=[...t.bins];remove(clone,take);}
  clone.marine.rounds.reserve[a]=(clone.marine.rounds.reserve[a]??standard[a])+n;
  return violation(clone,snapshot(clone));
 }
 // Return the largest number of loose rounds which can actually be taken.
 function roundsFit(r,a,n){
  if(!ammoPlan(r,a,n))return n;
  let low=0,high=n;
  while(high-low>1){
    const mid=Math.floor((low+high)/2);
    if(ammoPlan(r,a,mid))high=mid;else low=mid;
  }
  return low;
 }
 function ready(s,k,t=snapshot(s)){
  const n=cargo(s).findIndex((id,i)=>id===k&&['rig','pocket'].includes(t.bins[i]));
  return n;
 }
 function charge(r,a){
  const t=snapshot(r);
  return r.cargo.findIndex((k,i)=>{
   if(!['rig','pocket'].includes(t.bins[i]))return false;
   const supply=F.ammoSupply(k,a);
   return supply?.a===a&&!ammoPlan(r,a,supply.n,i);
  });
 }
 // Only an open wharf has access to the moored vessel.
 function crane(s,k){
  const d=describe(k);
  return !s.swim&&s.foot!=null&&!s.lower&&s.station==null&&(d.ship||d.w>=5000);
 }
 function plan(s,k,to=null,sea=false,first=false){
  const d=describe(k),t=snapshot(s);let error='';
  const prefs=to?[to]:d.ship&&!s.swim&&!s.cargo?['ship']:order(d,sea&&!s.swim);
  for(const z of prefs){
   if(z==='ship'&&(s.swim||s.foot!=null&&!(sea&&crane(s,k)))){error=s.swim?'泅渡时无法使用船舱':'请回船后装卸';continue;}
   if(!accepts(d,z)){error=rejected(d,z);continue;}
   const next={...s,bins:first?[z,...t.bins]:[...t.bins,z]};
   next[s.cargo?'cargo':'pack']=first?[k,...cargo(s)]:[...cargo(s),k];
   const view=snapshot(next);
   error=violation(next,view,z);
   if(!error)return {z,view,error:''};
  }
  return {error:error||'没有合适的位置'};
 }
 function write(s,bins){if(bins.length)s.bins=bins;else delete s.bins}
 function add(s,k,to=null,sea=false,first=false){
  const p=plan(s,k,to,sea,first);if(p.error)return p;
  if(first)cargo(s).unshift(k);else cargo(s).push(k);
  write(s,p.view.bins);return p;
 }
 function remove(s,i){
  if(!Number.isInteger(i)||i<0||i>=cargo(s).length)return;
  const bins=snapshot(s).bins;bins.splice(i,1);write(s,bins);
  return cargo(s).splice(i,1)[0];
 }
 function move(s,i,z,commit=true){
  const d=cargo(s)[i],t=snapshot(s),from=t.bins[i];
  if(d==null||!keys.includes(z))return '请选择存放位置';
  const item=describe(d);
  if(!accepts(item,z))return rejected(item,z);
  if((from==='ship'||z==='ship')&&(s.swim||s.foot!=null))return '请回船后装卸';
  t.bins[i]=z;
  const next={...s,bins:t.bins},v=snapshot(next);
  const error=violation(next,v,z);
  if(!error&&commit)write(s,t.bins);
  return error;
 }
 function stowGun(r){
  const m=r.marine;
  if(!m?.weapon)return false;
  const bins=snapshot(r).bins;
  r.cargo.push(F.weaponIds[m.weapon]);bins.push('arms');write(r,bins);
  m.previousGun=m.weapon;F.equip(m,0);return true;
 }
 const quick=ready;
 function secured(r){
  const bins=snapshot(r).bins,items=[];
  for(let i=bins.length-1;i>=0;i--)if(bins[i]==='safe')items.unshift(remove(r,i));
  return items;
 }
 function valid(s){
  return s.bins===undefined||Array.isArray(s.bins)&&s.bins.length===cargo(s).length&&s.bins.every((z,i)=>keys.includes(z)&&accepts(describe(cargo(s)[i]),z)&&!(z==='ship'&&s.swim))&&
   s.bins.reduce((n,z,i)=>n+(z==='safe'?describe(cargo(s)[i]).v:0),0)<=1500&&s.bins.reduce((n,z,i)=>n+(z==='safe'?describe(cargo(s)[i]).w:0),0)<=1200;
 }
 // Worn gear and bag shape also affect the base gait; cargo adds a progressive penalty.
 function mobility(s,t=snapshot(s)){
  const ratio=Math.min(1.25,t.g/t.max);
  return Math.max(.45,1-.14*ratio-.28*ratio*ratio);
 }
 function pace(s,t=snapshot(s)){return Math.round(100*mobility(s,t)*G.speed(s)*F.packs[s.bag][3]);}
 return {ammoPlan,roundsFit,roundVolume,charge,crane,stowGun,quick,names,keys,describe,weight,volume,short,fmt,limit,hull,hold,accepts,snapshot,plan,check,add,remove,move,write,secured,valid,mobility,pace,roundMass,gunMass,bagMass,rigSize,gunRounds};
})();
if(typeof module!=='undefined')module.exports=Loadout;
