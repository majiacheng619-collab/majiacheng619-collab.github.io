'use strict';
const assert=require('node:assert/strict'),A=require('./game/raid'),S=require('./game/shore'),F=require('./game/frontier'),T=require('./game/tide'),R=require('./game/refit'),G=require('./game/outfit');
const copy=p=>JSON.parse(JSON.stringify(p));
function resume(p){const c=copy(p);assert(A.valid(c));const q=A.migrate(c);assert(A.valid(q));return q}
function deploy(p){const r=A.launch(p,76);A.order(r,3);A.sortie(p);r.fx=[];return r}
{
 let p=A.profile();assert(p.swim);assert(!R.modify(p,-1,1));assert(!A.fit(p,'gun',1));assert(!A.fit(p,'kit',1));
 const r=deploy(p);assert(r.swim&&!r.mounts);assert.equal(r.hp,r.marine.hp);
 assert(!A.torpedo(r));assert(!A.reload(r));assert(!A.gear(r,'fix'));assert(!T.skill(r,A));assert.equal(T.capacity(r),0);
 assert(!A.fit(p,'ship',0));assert(A.gear(r,'boost'));assert(!A.gear(r,'boost'));
 for(let i=0;i<50;i++)A.tick(p,{fire:true,y:-1},1/60);
 assert.equal(r.gunnery.fired,0);assert(r.stamina<100&&r.y<1154);assert(r.fx.some(o=>o.type==='stroke'));
 let q=resume(p);assert.equal(q.run.stroke,r.stroke);assert.equal(q.run.stamina,r.stamina);
 assert.equal(A.search(q.run),'');q.run.marine.hp=57;
 assert.equal(S.interact(q.run),'board');assert.equal(q.run.hp,57);
 q.run.enemies=[];q.run.rocks=[];q.run.mines=[];q.run.gates[0]={x:q.run.x,y:q.run.y,name:'西堤',time:1};q.run.cargo=[1];
 for(let i=0;i<70;i++)A.tick(q,{},1/60);
 assert.equal(q.wins,1);assert(q.stash.includes(1));assert(q.swim&&!q.ships[0]);assert(!A.transfer(q,22));resume(q);
 const d=deploy(q);d.hp=0;A.tick(q,{},.02);assert(!q.run&&q.losses===1);
 console.log('swim movement, exhaustion, no armament, water-to-land health, extraction, no shipwreck rescue PASS');
}
{
 const p=A.profile();p.cash=279;assert(!A.fit(p,'ship',0));assert(p.swim);p.cash=600;
 assert(A.fit(p,'ship',0));assert.equal(p.cash,320);assert(A.fit(p,'ship',0));assert.equal(p.cash,320);
 p.cash=25000;assert(R.modify(p,-1,1));assert(R.modify(p,0,2));assert(A.fit(p,'gun',1));assert(A.fit(p,'kit',2));
 assert(A.fit(p,'swim',0));const r=deploy(p);assert(!r.mounts&&r.gun===0);assert.equal(A.bays(r),20);assert.equal(r.stake,0);
 A.settle(p,true,'西堤');assert(p.kit[2]&&p.gun===1&&p.guns[1]===1);
 assert(A.fit(p,'ship',0));assert(deploy(p).mounts);A.settle(p,false,'放弃');
 assert.equal(p.ships[0],1);assert(!p.guns[1]);assert.equal(p.yard.level,1);
 for(let id of [1,2]){
  assert(A.fit(p,'ship',id));for(let n=1;n<=3;n++)assert(R.tune(p));
  assert(!R.tune(p));let q=resume(p);const boat=deploy(q);assert.equal(boat.max,A.ships[id].hp+66);
  assert(!boat.mounts);assert(!R.tune(q));A.settle(q,false,'损失');assert.equal(q.ships[id],1);
  A.settle(p,true,'');const balance=p.cash;A.fit(p,'ship',id);assert.equal(p.cash,balance);
 }
 assert(!A.valid({...p,tuning:[0,4,1]}));resume(p);
 console.log('purchase, non-duplication, parked kit, yard and two independent ship upgrade tracks PASS');
}
for(let i=1;i<=4;i++){
 const p=A.profile();p.cash=30000;
 for(let k=0;k<3;k++){assert(G.select(p,k,i));assert(!G.select(p,k,i));}
 const balance=p.cash;p.pack=[F.ak];const r=deploy(p);assert(G.speed(r)<1);assert.equal(A.search(r),'');
 assert(!G.select(p,1,0));assert(!G.mend(p,0));
 const m=r.marine,n=G.at(r,2)[5],helm=G.hp(r,0),vest=G.hp(r,1);
 assert.equal(F.ammo(m).reserve[m.weapon],45+n);
 m.mag=25;assert(S.reload(r));assert.equal(m.reload,S.weapon(m)[5]*G.reload(r));
 const h=G.hit(r,0,12,0);assert(h<19&&G.hp(r,0)<helm&&G.hp(r,1)===vest);
 const a=G.hit(r,1,17,1);assert(a<17);assert.equal(vest-G.hp(r,1),17-a);
 const post=G.hp(r,1);const q=resume(p);A.settle(q,false,'岸上阵亡');
 assert.equal(G.hp(q,1),post);assert(G.select(q,1,0));assert(G.select(q,1,i));assert.equal(q.cash,balance);assert.equal(G.hp(q,1),post);
 const fee=G.fee(q,1);q.cash=fee-1;assert(!G.mend(q,1));q.cash=fee;assert(G.mend(q,1));assert.equal(q.cash,0);assert.equal(G.hp(q,1),vest);assert(!G.mend(q,1));
 q.wear.stock[0][i-1]=999;assert(!A.valid(q));
}
console.log('12 wearable variants, separate wear, ammo, encumbrance, reload, repair and invalid saves PASS');
{
 const p=A.profile();G.select(p,0,2);G.select(p,1,2);const r=deploy(p);A.search(r);
 const room=S.scene(r),m=r.marine,g=room.guards[0];room.guards=[g];room.blocks=[];
 const fire=height=>{Object.assign(g,{x:m.x,y:m.y-80,warn:.01,aim:Math.PI/2,aimHeight:height,stun:0});A.tick(p,{},1/60);};
 const h=G.hp(r,0),a=G.hp(r,1);
 fire(1.64);assert(G.hp(r,0)<h&&G.hp(r,1)===a);
 fire(1.1);assert(G.hp(r,1)<a);assert.equal(r.hp,m.hp);
 m.crouch=true;const health=m.hp;fire(1.66);assert.equal(m.hp,health);
 assert(S.gear(r,'boost'));assert(!m.crouch);resume(p);
 console.log('guard ray impact, actual head and torso protection, evasion via crouch, sprint transition PASS');
}
{
 const fixture=require('./tools/v6-onshore.json');
 const legacy=resume(fixture);
 assert(!legacy.run.swim&&legacy.ships[0]);assert.equal(legacy.run.foot,0);
 const p=A.profile();delete p.swim;delete p.tuning;delete p.wear;
 assert(resume(p).swim);
 p.yard={level:1,fit:[1,0],owned:[3,1]};const q=resume(p);assert(!q.swim&&q.ships[0]);
 assert(deploy(q).mounts);assert.equal(q.cash,p.cash);resume(q);
 console.log('V6 active save, unowned legacy hull and pre-paid V7 refit migration PASS');
}
