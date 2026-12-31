// Genuine deterministic V8 active voyages, including charts no longer selectable in V9.
const A=require('../game/raid'), fs=require('node:fs'), z=require('node:zlib'), assert=require('node:assert/strict');
const cases=JSON.parse(z.gunzipSync(fs.readFileSync(__dirname+'/v8-sim.json.gz')));
module.exports=function legacy(seed,sector=null,zone=0){
  const p=structuredClone(cases[[seed,sector,zone]]);
  assert(A.valid(p),[seed,sector,zone].join(','));
  A.migrate(p);
  assert(A.valid(p));
  const r=p.run;r.fx=[];
  return {p,r};
};
