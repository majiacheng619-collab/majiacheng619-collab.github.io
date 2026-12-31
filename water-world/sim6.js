const A=require('./game/raid'),S=require('./game/shore'),O=require('./game/ocean'),F=require('./game/frontier'),assert=require('node:assert/strict');
function make(seed=76,sector=null,zone=0){return require('./tools/legacy')(seed,sector,zone)}
const set=new Set();for(let z=0;z<3;z++)for(let i=0;i<F.count;i++){const co=F.xy(i);assert.equal(F.address(...co),i);set.add(F.seaKey(z,i))}
assert.equal(set.size,480000);console.log('Sea address / keys',set.size,'OK');
console.log('types',F.types.length,new Set(F.types.map(t=>t.name)).size,'goods', A.goods.length,'offset',F.offset,'end',F.total);
const check=p=>assert(A.valid(JSON.parse(JSON.stringify(p))));
for(let j=0;j<88;j++){
 let k=j+F.total;assert(F.equipment(k));assert(!F.spec(k));const {p,r}=make();r.hp=42;r.marine.hp=42;r.marine.armor=0;
 r.cargo=[k];check(p);assert.equal(F.activate(r,0),'');assert.equal(r.cargo.length,0);check(p);assert(A.goods[k][0]);
}
for(let j=0;j<F.types.length;j++){const k=F.offset+100*j+99;assert.equal(F.spec(k).t,F.types[j]);assert(A.goods[k][1]>0&&A.goods[k][4]>0);}
console.log('devices and types PASS');
for(let seed=0;seed<6;seed++){
 const {p,r}=make(seed,seed?[0,10000,155617,110000,159999,97654][seed]:null,seed%3);
 const m=r.marine,go=o=>{m.x=o.x;m.y=o.y};assert.equal(S.enter(r,O.sitesFor(r)[0]),'');
 for(let line=0;line<4;line++){
  go(S.scene(r).rail);assert.equal(S.interact(r),'lines');assert(S.trains(r,5*line));
  for(let j=0;j<5;j++){
    assert.equal(r.station,5*line+j);const l=S.scene(r);check(p);
    assert(l.cases.every(b=>b.items.every(k=>A.goods[k])));
    if(j<4){go(l.rail);assert(!S.trains(r,r.station+1))}
    go(l.lever);S.interact(r);assert(l.power);
    if(j<4){go(l.rail);assert.equal(S.interact(r),'lift')}
    else{go(l.lift);assert.equal(S.interact(r),'lift');assert(!r.lower&&r.station==null)}
  }
 }
 check(p);assert.equal(r.manifests.length,20);go(S.boat);assert.equal(S.interact(r),'board');
 const good=F.offset+F.types.findIndex(x=>x.f===0)*100;
 r.cargo=[good];const cash=p.cash;const won=F.returnHome(p,r);assert.equal(won.newStops.length,20);assert.equal(p.jobs,1);assert.equal(p.cash-cash,20*480+350);assert.equal(F.returnHome(p,r).newStops.length,0);
}
console.log('6 voyages x 20 stations PASS, first discovery and bonus OK')

