const S=require('./game/shore'),O=require('./game/ocean'),A=require('./game/raid');
const assert=require('node:assert/strict');let count=0,errors=0,lags=0;
const step=10;
for(let seed=0;seed<3;seed++){
const {p,r}=require('./tools/legacy')(seed,[null,8814,156407][seed],seed);
S.enter(r,O.sitesFor(r)[0]);const m=r.marine;const go=o=>{m.x=o.x;m.y=o.y};
for(let j=0;j<4;j++){
 go(S.scene(r).rail);assert(S.trains(r,j*5));
 for(let i=0;i<5;i++){
 const l=S.scene(r);const pos=o=>o.x+','+o.y;const wall=l.blocks.filter(b=>S.solid(l,b));
 const rail=l.rail?[{x:l.rail.x-32,y:l.rail.y-2,w:64,h:4}]:[];
 const obs=[...wall,...rail];
 const pass=(x,y)=>x>94&&x<1346&&y>89&&y<1214&&!obs.some(b=>x>b.x-17&&x<b.x+b.w+17&&y>b.y-17&&y<b.y+b.h+17)&&l.cases.every(o=>Math.abs(o.x-x)>=22||Math.abs(o.y-y)>=16)&&!(Math.abs(x-l.lever.x)<28&&Math.abs(y-l.lever.y)<19);
 const test=goals=>{
 let q=[[720,1120]],seen=new Set(),left=goals.filter(Boolean);
 for(let z=0;z<q.length&&left.length;z++){const [x,y]=q[z];
 left=left.filter(o=>Math.hypot(x-o.x,y-o.y)>=84||S.obstructed(l,o,{x,y}));
 for(const [a,b] of [[x+step,y],[x-step,y],[x,y+step],[x,y-step]]){
 const n=2000*a+b;if(seen.has(n))continue;seen.add(n);if(pass(a,b))q.push([a,b]);
 }
 }
 if(left.length){errors++;console.log('blocked',seed,l.station,l.rule,left.map(o=>o.name));}
 };
 test([l.lift,l.lever]);go(l.lever);S.interact(r);assert(l.power);obs.splice(0,obs.length,...l.blocks.filter(b=>S.solid(l,b)),...rail);
 test([l.rail,...l.cases,l.lift]);
 for(const o of l.guards)if(!pass(o.x,o.y)){lags++;console.log('guard',seed,l.station,l.rule,pos(o))}
 count++;go(i===4?l.lift:l.rail);assert.equal(S.interact(r),'lift');
 }
}
}
console.log({count,errors,lags});assert(!errors&&!lags);

