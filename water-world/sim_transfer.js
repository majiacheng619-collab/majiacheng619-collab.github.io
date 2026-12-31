'use strict';
const assert=require('node:assert/strict'),A=require('./game/raid'),L=require('./game/loadout'),
 G=require('./game/outfit'),F=require('./game/frontier'),M=require('./game/mooring'),P=require('./game/transfer');
const roundtrip=p=>P.decode(P.encode(p)).profile;
const docked=()=>{
 const p=A.migrate(A.profile());p.cash=8050;p.xp=220;p.pier=true;
 assert(A.fit(p,'ship',0));
 for(let i=0;i<3;i++)assert(G.select(p,i,2));
 for(const [k,z] of [[F.ak,'arms'],[8,'safe'],[28,'rig'],[16,'pocket'],[21,'ship']])
  assert(!L.add(p,k,z).error);
 p.stash=[1,3,18,19,8,8];
 assert(A.valid(p));return p;
};
const old=docked();
assert.deepEqual(roundtrip(old),old);
for(const win of [false,true]){
 const p=docked();
 const r=A.launch(p,87);A.order(r,3);A.sortie(p);
 assert.throws(()=>P.encode(p),/行动/);
 A.settle(p,win,win?'南船闸':'岸上阵亡');
 assert(A.valid(p));
 assert.deepEqual(roundtrip(p),JSON.parse(JSON.stringify(p)));
}
const filtered={...old,archive:{private:'local'},other:'unrelated'};
const exp=P.encode(filtered);assert(!exp.includes('private')&&!exp.includes('unrelated'));
assert.deepEqual(P.decode(exp).profile,old);
console.log('Port profile round trip, duplicate inventory, gear, death, extraction and exclusion of archived data PASS');
for(const text of ['','nothing',exp.slice(0,-3),exp.replace('MadWater','Something'),exp.replace('"version":3','"version":8'),
   exp.replace('"run":null','"run":{}'),exp.replace(/"cash":\d+/,'"cash":-4'),
   exp.replace('"wins":0','"wins":-1'),exp.replace('"ship":0','"ship":50'),
   exp.replace('"log":[]','"log":["<bad>"]'),exp.replace('"log":[]','"log":[],"__proto__":{}'),
   exp.replace('"log":[]','"log":[],"shape":{}'),exp.replace('"pier":true','"pier":"<no>"'),
   exp.replace('"log":[]','"log":[],"archive":{"k":"other"}}'),'x'.repeat(5242881)]){
 assert.notEqual(text,exp);
 assert.throws(()=>P.decode(text));
}
console.log('Damaged files, oversized inputs, foreign profiles, unsafe fields and active sorties refused PASS');
const key='undertow.v2.guest',storage=new Map();
let fail=null;
storage.getItem=k=>storage.get(k)??null;
storage.removeItem=k=>storage.delete(k);
storage.setItem=(k,v)=>{
 if(fail===k)throw Object.assign(new Error('Quota'),{name:'QuotaExceededError'});
 storage.set(k,v);
};
const slot=M.create(storage,A.valid);assert(!slot.read());slot.write(old);
const same=M.create(storage,A.valid);same.read();
const fresh=A.migrate(A.profile());fresh.cash=770;
slot.replace(old,fresh);
assert.deepEqual(slot.previous(),old);
assert.deepEqual(slot.read(),fresh);
assert.throws(()=>same.replace(old,fresh),/其他窗口/);
assert.deepEqual(slot.previous(),old);
for(const k of [key,key+'.beforeTransfer']){
 const saved=Array.from(storage);fail=k;
 assert.throws(()=>slot.replace(fresh,old),/Quota/);
 assert.deepEqual(Array.from(storage),saved);fail=null;
}
slot.replace(fresh,slot.previous());
assert.deepEqual(slot.read(),old);assert.deepEqual(slot.previous(),fresh);
const mission=docked();A.launch(mission,1);
assert.throws(()=>slot.replace(old,mission));assert.throws(()=>slot.replace(mission,old));
assert.deepEqual(slot.read(),old);
console.log('Preview cancellation, stale writer, both quota failures, reversible local replacement and ongoing run lock PASS');
{
 const previous=Array.from(storage);
 const guest=M.temporary(A.valid);
 guest.replace(old,fresh);
 assert.deepEqual(guest.previous(),old);
 guest.replace(fresh,guest.previous());
 assert.deepEqual(guest.read(),old);
 assert.deepEqual(Array.from(storage),previous);
 assert.equal(M.temporary(A.valid).read(),null);
 console.log('Guest import, undo, disposal and isolation from the saved profile PASS');
}
