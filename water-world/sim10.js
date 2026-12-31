'use strict';
const A=require('./game/raid'),L=require('./game/loadout'),F=require('./game/frontier'),G=require('./game/outfit'),O=require('./game/ocean'),S=require('./game/shore'),T=require('./game/tide'),assert=require('node:assert/strict');
const clone=o=>JSON.parse(JSON.stringify(o));
function resume(p){
 const copy=clone(p);assert(A.valid(copy));const q=A.migrate(copy);assert(A.valid(q));return q;
}
function finish(r){
 const l=S.scene(r),old=l.guards;l.guards=[];
 for(let n=0;n<180&&r.marine.wrap;n++)S.tick(r,{},1/60);
 l.guards=old;
}
function deploy(p){
 const r=A.launch(p,76);A.order(r,3);A.sortie(p);r.fx=[];return r;
}
function add(s,k,z){
 const result=L.add(s,k,z);assert.equal(result.error,'',String(k)+' '+z+' '+result.error);
 assert(L.valid(s));return result.z;
}
{
 const masses=new Set();
 for(let k=0;k<A.goods.length;k++){
  const d=L.describe(k);masses.add(d.w);
  assert(d.title&&d.kind&&Number.isInteger(d.w)&&d.w>0&&Number.isInteger(d.v)&&d.v>0,'bad item '+k);
 }
 console.log(A.goods.length+' entries, '+masses.size+' weight values, g/mL and descriptions PASS');
 const p=A.profile(),start=L.snapshot(p);assert.equal(start.cap.bag,20000);assert.equal(start.used.pocket,140+310+36*6);
 for(let i=0;i<35;i++)add(p,30,'bag');
 const light=L.snapshot(p);assert.equal(light.used.bag,3675);assert.equal(light.g-start.g,2275);
 assert(L.pace(p)<L.pace(A.profile()));
 const copy=resume(p);assert.deepEqual(copy.bins,p.bins);assert.equal(L.snapshot(copy).g,light.g);
 const q=A.profile();add(q,18,'bag');add(q,18,'bag');
 const old=clone(q);assert.match(L.add(q,18,'bag').error,/超重/);assert.deepEqual(q,old);
 const m=A.profile();add(m,17,'bag');add(m,17,'bag');assert.match(L.add(m,17,'bag').error,/背包还差/);
 assert.equal(m.pack.length,2);assert(L.add(m,4,'bag').error);
 console.log('35 small items accepted, independent mass and volume overflow rejected without mutation PASS');
}
{
 const p=A.profile();p.cash=10000;assert(G.select(p,2,2));
 for(const k of [F.ak,F.m4,28,8,27])add(p,k);
 assert.deepEqual(p.bins,['arms','arms','rig','pocket','bag']);assert.match(L.add(p,24).error,/长枪/);
 const t=L.snapshot(p);assert.equal(L.move(p,2,'bag'),"");assert.equal(L.move(p,2,'rig'),'');
 assert(L.move(p,0,'pocket'));assert(L.move(p,4,'safe'));
 const r=deploy(p);S.enter(r,O.sitesFor(r)[0]);assert.equal(L.snapshot(r).g,t.g);assert.equal(r.marine.weapon,5);
 assert.equal(A.use(r,0),'');assert.equal(L.snapshot(r).g,t.g);
 r.marine.mag-=2;assert.equal(L.snapshot(r).g,t.g-24);
 assert(L.stowGun(r));assert.equal(L.snapshot(r).g,t.g-24);
 assert.equal(A.use(r,r.cargo.length-1),'');assert.equal(r.marine.mag,28);
 r.marine.heal=0;r.marine.hp=20;
 assert.equal(L.quick(r,28),1);assert.equal(L.move(r,1,'bag'),'');assert(!S.gear(r,'fix'));
 assert.equal(L.move(r,1,'pocket'),'');assert(S.gear(r,'fix'));assert.equal(r.marine.hp,20);finish(r);assert.equal(r.marine.hp,65);
 assert(!r.cargo.includes(28));assert(L.valid(r));resume(p);
 console.log('Two long gun mounts, actual reserves, no generation of rounds, chest and pocket quick-use PASS');
}
{
 for(const win of [false,true]){
  const p=A.profile();p.stash=[8,8,30];assert(A.stow(p,0));assert(A.stow(p,0));assert(A.stow(p,0));
  assert.equal(L.move(p,1,'safe'),'');assert.equal(L.move(p,2,'safe'),'');
  const r=deploy(p);assert.equal(L.quick(r,30),-1);assert(A.use(r,2));assert(L.move(r,0,'ship'));
  const q=resume(p);const o=A.settle(q,win,win?'南船闸':'岸上阵亡');
  assert.deepEqual(o.protectedItems,[8,30]);assert.deepEqual(q.stash,win?[8,8,30]:[8,30]);
  if(!win)assert.deepEqual(o.cargo,[8]);assert.equal(A.settle(q,win,'弃船'),null);resume(q);
 }
 const p=A.profile();for(const k of [3,6,16,29,4,23,27])assert(L.plan(p,k,'safe').error);
 add(p,19,'safe');add(p,1,'safe');assert(L.plan(p,1,'safe').error);
 const bad=clone(p);bad.bins.push('ship');assert(!A.valid(bad));
 const old=A.profile();old.pack=[28,23,27];const updated=resume(old);
 assert.deepEqual(updated.pack,old.pack);assert.deepEqual(updated.bins,['pocket','arms','bag']);
 console.log('Duplicate items, survival, death, protection limits and legacy placement PASS');
}
{
 const p=A.profile();p.cash=8000;assert(A.fit(p,'ship',0));const r=deploy(p);
 const start=L.snapshot(r);add(r,5,'ship');const heavy=L.snapshot(r);
 assert.equal(heavy.g,start.g);assert.equal(heavy.mass.ship,175000);
 assert(L.plan(r,4,'ship').error);assert(L.move(r,0,'bag'));
 assert(T.seal(p,0));assert.equal(L.snapshot(r).mass.ship,175000);
 S.enter(r,O.sitesFor(r)[0]);const room=S.scene(r);
 const c={x:r.marine.x,y:r.marine.y,name:'零件箱',items:[8,21,5],revealed:3};
 room.cases.unshift(c);r.marine.inspect={i:0,time:0};
 assert(A.collect(r,0,'safe'));assert(!A.collect(r,0,'arms'));assert(A.collect(r,0,'ship'));
 assert.equal(L.snapshot(r).mass.ship,181300);assert(!A.collect(r,0,'ship'));assert.deepEqual(c.items,[5]);
 assert(L.move(r,1,'bag'));assert(A.use(r,1));assert(!S.discard(r,1));assert(L.valid(r));
 const o=A.settle(p,false,'弃船');assert.deepEqual(o.protectedItems,[8]);assert.deepEqual(o.sealed,[5]);
 assert.deepEqual(p.stash.sort((a,b)=>a-b),[5,8]);resume(p);
 console.log('Separate ship mass, seal, open wharf hoist, loaded wreck and blocked remote access PASS');
}
{
 const p=A.profile();p.cash=8500;assert(G.select(p,2,2));
 add(p,F.ak);add(p,F.total+55+3,'rig');
 const t=L.snapshot(p);
 assert.deepEqual(t.spares.map(o=>[o.a,o.z,o.n]),[[5,'rig',57],[0,'rig',36]]);
 const r=deploy(p);S.enter(r,O.sitesFor(r)[0]);const m=r.marine;
 m.mag=0;F.ammo(m).reserve[5]=0;
 const before=L.snapshot(r);assert.equal(L.charge(r,5),0);assert(S.reload(r));
 assert(!r.cargo.length);assert.equal(m.rounds.reserve[5],20);
 assert.equal(L.snapshot(r).g,before.g-491+320);
 const unarmed=F.total+55+6;add(r,unarmed,'rig');
 assert.match(A.use(r,0),/霰弹枪/);assert.equal(r.cargo.length,1);
 const extra=F.total+22+2;add(r,extra,'pocket');m.heal=0;m.hp=20;
 assert(S.gear(r,'fix'));assert.equal(m.hp,20);finish(r);assert.equal(m.hp,42);assert.deepEqual(r.cargo,[unarmed]);
 const q=resume(p);q.run.marine.rounds.reserve[0]=-20;assert(!A.valid(q));
 q.run.marine.rounds.reserve[0]=1;q.run.marine.rounds.chambers[5]=40;assert(!A.valid(q));
 const a=A.profile(),limited=deploy(a);S.enter(limited,O.sitesFor(limited)[0]);
 add(limited,18,'bag');add(limited,18,'bag');
 const capacity=Math.floor((L.limit(limited)-L.snapshot(limited).g)/12);
 const room=S.scene(limited);
 room.cases.unshift({x:limited.marine.x,y:limited.marine.y,name:'弹药箱',items:[],revealed:0,rounds:capacity+5,cal:0});limited.marine.inspect={i:0,time:0};
 assert(S.salvageAmmo(limited));assert.equal(room.cases[0].rounds,5);assert(!S.salvageAmmo(limited));
 console.log('Ready rounds, partial pickup, quick aid, pack opening, ammo compatibility and invalid saves PASS');
}
{
 const p=A.profile();p.cash=8800;p.sound=false;assert(A.fit(p,'ship',0));const r=deploy(p);
 add(r,8,'safe');add(r,8,'ship');add(r,1,'ship');add(r,1,'ship');
 assert(!A.toss(r,0));assert(T.sink(r,'礁石'));r.drift.film=0;
 const cost=T.tow(r);assert.equal(cost,Math.ceil(A.value([8,1,1])*T.cfg.tow));
 const rec=A.drift(p,0);assert.deepEqual(rec.protectedItems,[8]);assert.deepEqual(rec.recovered,[8,1,1]);
 assert.deepEqual(p.stash,[8,8,1,1]);assert(!p.wreck);resume(p);
 console.log('Tow excludes protected property, once-only return without duplicated wreck PASS');
}
{
 // Deterministic fixtures exported from the published portrait edition e0f88486.
 const fs=require('node:fs'),z=require('node:zlib');
 const saves=JSON.parse(z.gunzipSync(fs.readFileSync(__dirname+'/tools/harbor-saves.json.gz')));
 for(const [name,saved] of Object.entries(saves)){
  const q=resume(saved);
  assert.equal(q.cash,saved.cash);assert.deepEqual(q.stash,saved.stash);assert.deepEqual(q.pack,saved.pack);
  if(q.run){
   assert(q.run.wear&&q.run.marine.rounds);assert.deepEqual(q.run.cargo,saved.run.cargo);
   q.run.fx=[];A.tick(q,{},.016);
   if(name==='walking')assert.equal(S.interact(q.run),'board');
   const result=A.settle(q,true,'西堤');assert(result.won);resume(q);
  }
 }
 console.log('Six website saves including active ship and shore sorties resumed, items retained PASS');
}
{
 // Conservation: equipped kit + location masses = the displayed personal total.
 let total=0;
 for(let seed=1;seed<=150;seed++){
  const rnd=A.random(seed),p=A.profile();p.cash=40000;G.select(p,2,seed%5);
  if(seed%3)A.fit(p,'ship',0);
  const list=[F.ak,F.m4,23,24,25,26,1,8,13,15,16,17,18,19,27,28,29,30,F.total+23,F.total+57,31,430];
  for(let j=0;j<44;j++){
   const k=list[Math.floor(rnd()*list.length)],loc=L.keys[Math.floor(rnd()*6)],idx=Math.floor(rnd()*p.pack.length);
   if(j%4===0&&p.pack.length)L.move(p,idx,loc);
   else if(j%9===0&&p.pack.length)L.remove(p,idx);
   else L.add(p,k);
   const t=L.snapshot(p);
   assert.equal(L.check(p),'');assert(L.valid(p));assert.equal(t.g,t.worn+t.plates+t.mass.arms+t.mass.rig+t.mass.pocket+t.mass.bag+t.mass.safe);
   total++;
  }
  const next=resume(p);const entry=L.snapshot(next).g;const r=deploy(next);
  assert.equal(L.snapshot(r).g,entry);assert(L.valid(r));
 }
 console.log(total+' deterministic randomized store actions with mass conservation PASS');
}

{
 const p=A.profile();
 add(p,18,'bag');add(p,16,'pocket');add(p,F.ak,'arms');
 const frozen=clone(p);
 for(const [i,z,msg] of [[0,'safe',/1.2 kg/],[1,'safe',/这类物品/],[0,'pocket',/500 g/],[1,'rig',/胸挂/],[2,'bag',/长枪/],[1,'arms',/仅限长枪/]]){
  const key=p.pack[i],error=L.move(p,i,z,false);
  assert.match(error,msg);assert.equal(L.move(p,i,z),error);assert.equal(L.plan(p,key,z).error,error);
  assert.deepEqual(p,frozen);
 }
 assert.match(L.plan(p,18,'ship').error,/泅渡/);
 console.log('Pickup, drag preview and rejected move explain the same container limit PASS');
}
