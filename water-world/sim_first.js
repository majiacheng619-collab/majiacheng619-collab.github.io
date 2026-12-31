'use strict';
const A=require('./game/raid'),S=require('./game/shore'),L=require('./game/loadout'),O=require('./game/ocean'),assert=require('node:assert/strict');
const dt=1/30;
function resume(p){
 const x=JSON.parse(JSON.stringify(p));assert(A.valid(x));
 const q=A.migrate(x);assert(A.valid(q));return q;
}
function move(p,where,time,arrived,fire=false){
 const r=p.run;
 for(let i=0;i<time/dt;i++){
  if(!p.run||arrived())break;
  const origin=r.foot!=null?r.marine:r;const yaw=A.bearing(origin,where);
  A.tick(p,{x:Math.cos(yaw),y:Math.sin(yaw),aim:yaw,fire},dt);
 }
}
function deploy(p,seed){
 const r=A.launch(p,seed);A.order(r,3);A.sortie(p);return r;
}
const outcomes=[];
for(let seed=0;seed<80;seed++){
 let p=A.profile();
 if(seed%7===6)p.found.push(S.fuses);
 let r=deploy(p,seed);
 assert.equal(r.relief,seed%7===6?21:S.fuses);
 assert.equal(A.search(r),'');assert.equal(r.foot,0);
 const l=S.scene(r),o=l.cases[0];
 assert.equal(o.items[0],r.relief);
 move(p,o,2,()=>S.near(r)===o);
 assert.equal(S.interact(r),'case');
 for(let n=0;n<44;n++)A.tick(p,{},dt);
 assert(S.movingSearch(r)&&o.revealed>0);
 assert(A.collect(r,0,r.relief===21?undefined:'safe'));
 S.stopSearch(r);
 move(p,S.boat,2,()=>S.near(r)===S.boat);
 assert.equal(S.interact(r),'board');
 assert.equal(r.gates.length,3);
 A.toExit(r);assert.equal(r.mark,'exit2');
 p=resume(p);r=p.run;
 assert(r.gates[2].eastWest);
 let exit=A.aimPoint(r);
 assert.equal(exit.name,'南堤接应');
 move(p,exit,45,()=>r.exit>=0);
 assert.equal(r.exit,2,'could not reach rescue '+seed);
 for(let n=0;n<150&&p.run;n++)A.tick(p,{},dt);
 assert(!p.run&&p.last.won,'no completion '+seed);
 assert(A.unlocked(p,1));assert(!A.unlocked(p,2));
 assert.equal(p.stash.filter(k=>k===r.relief).length,1);
 assert.equal(p.last.reason,'南堤接应');
 outcomes.push(p.last.seconds);p=resume(p);
 const second=deploy(p,seed);
 assert(!second.relief);assert.equal(second.gates.length,2);
}
console.log('80 normal first runs in '+Math.min(...outcomes)+'–'+Math.max(...outcomes)+' seconds from shore to extraction including reload, real guards, no teleport, safe return, map unlock and retirement PASS');
{
 const p=A.profile(),r=deploy(p,33);
 assert.equal(A.search(r),'');
 assert.equal(S.interact(r),'board');assert.equal(r.gates.length,2);
 const q=A.profile();assert(A.fit(q,'ship',0));
 const other=deploy(q,9);assert(!S.firstPier(other));assert.equal(other.gates.length,2);
 S.enter(other,O.sitesFor(other)[0]);assert(!S.scene(other).cases[0].items.includes(S.fuses));
}
console.log('Skipping the pickup or owning a boat does not spawn the temporary rendezvous PASS');
