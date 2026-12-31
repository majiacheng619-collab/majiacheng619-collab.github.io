'use strict';
const A=require('./game/raid'), O=require('./game/ocean'), S=require('./game/shore');
const assert=require('node:assert/strict');
const restored=p=>{const q=structuredClone(p);assert(A.valid(q));A.migrate(q);assert(A.valid(q));return q};
function deploy(p,seed=43){
 const r=A.launch(p,seed);A.order(r,3);A.sortie(p);r.fx=[];return r;
}
for(let l=1;l<=100;l++){
 const x=A.threshold(l);
 assert.equal(A.rank({xp:x}).level,l);
 assert.equal(A.rank({xp:A.threshold(l+1)-1}).level,l);
}
const p=A.profile();
assert.equal(A.maps[0][0],'港口');
assert(!A.valid({...p,xp:-1})&&!A.valid({...p,xp:1.2}));
assert(!A.fit(p,'map',1)&&!A.fit(p,'map',2));
assert.throws(()=>A.launch({...p,zone:2},42));
assert.throws(()=>A.launch({...p,sector:15},44));
const first=deploy(p);first.x=A.limit;
assert(!O.open(first)&&!O.seam(first)&&!A.changeSector(p));
first.kills=2;
assert.equal(A.settle(p,false,'弃船').progress.amount,0);
assert.equal(A.settle(p,false,'弃船'),null);
assert.equal(p.xp,0);
deploy(p).boardKills=2;
assert.equal(A.settle(p,false,'岸上阵亡').progress.amount,10);
const r=deploy(p);r.cargo=[1,2];r.boardKills=1;
r.gates[0]={x:r.x,y:r.y,name:'西堤',time:1};
let won;for(let i=0;i<90&&!won;i++)won=A.tick(p,{},1/60);
assert(won.won);assert.equal(won.progress.amount,120);assert.deepEqual(won.progress.opened,['断桥航道']);
assert.equal(restored(p).xp,130);
assert(A.fit(p,'map',1));
assert(!A.fit(p,'map',2));
assert(A.fit(p,'ship',0));
deploy(p).cargo=[2];
A.settle(p,true,'南船闸');
assert.equal(A.rank(p).level,3);
const prev=structuredClone(p);assert(!A.transfer(p,11));assert.deepEqual(p,prev);
assert(!A.fit(p,'map',2));
const third=deploy(p);third.boardKills=4;
assert.deepEqual(A.settle(p,true,'南船闸').progress.opened,['北方封锁线']);
assert(A.fit(p,'map',2));assert.equal(restored(p).zone,2);
const xp=p.xp;p.keys=[0,1,2];assert(A.nextCycle(p));
assert.equal(p.xp,xp);assert(A.unlocked(p,2));
console.log('XP thresholds, settlement, cancellation, map/transfer gates, cycle and persistence PASS');
for(let z of [0,1,2])for(let seed=0;seed<80;seed++){
 const q=A.profile();q.xp=360;
 if(seed%2)A.fit(q,'ship',0);
 assert(A.fit(q,'map',z));
 const r=deploy(q,seed*97823);
 assert(A.localSite(r),z+' / '+seed);assert(r.enemies.some(o=>o.kind===3));
 assert.equal(A.search(r),'');assert(A.valid(q));
 assert.equal(S.interact(r),'board');assert(A.valid(q));
 assert(r.gates.length>=2);assert(!O.open(r));
 const old=structuredClone(q);delete old.xp;const u=restored(old);assert(A.unlocked(u,z));assert.equal(u.run.zone,z);
}
console.log('240 swimming/ship deployments, piers, boarding and V8 map retention PASS');
const legacy=require('./tools/legacy')(396,98,2);
assert.equal(legacy.r.sector,98);assert(O.open(legacy.r));
A.settle(legacy.p,true,'撤离');assert.equal(legacy.p.sector,null);assert(!O.open(deploy(legacy.p)));
const old=A.profile();delete old.xp;old.wins=4;old.zone=2;old.sector=151011;old.flags=[33031];
const migrated=restored(old);assert.equal(migrated.sector,null);assert.deepEqual(migrated.flags,old.flags);assert.equal(migrated.xp,400);
console.log('In-flight legacy chart return, outposts and removal of future crossings PASS');
