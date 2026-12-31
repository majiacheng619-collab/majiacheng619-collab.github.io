const assert=require('node:assert/strict'),A=require('./game/raid'),S=require('./game/shore'),O=require('./game/ocean'),F=require('./game/frontier'),R=require('./game/refit');
const check=p=>{const s=JSON.parse(JSON.stringify(p));assert(A.valid(s));return A.migrate(s)};
const start=p=>{let r=A.launch(p,76);A.order(r,3);A.sortie(p);r.fx=[];return r};
const build=(i,f,g)=>{
 const p=withBoat();p.cash=15000;
 for(let j=1;j<=i;j++)assert(R.modify(p,-1,j));
 if(f)assert(R.modify(p,0,f));
 if(g)assert(R.modify(p,1,g));
 return p;
};
{
 const p=withBoat();
 assert(!R.modify(p,0,1));assert(!R.modify(p,-1,2));
 assert(R.modify(p,-1,1));assert(!R.modify(p,0,2));assert(!R.modify(p,1,1));
 assert(R.modify(p,0,1));assert.equal(p.cash,0);
 assert(R.modify(p,0,0));assert(R.modify(p,0,1));assert.equal(p.cash,0);
 const r=start(p);assert(!R.modify(p,0,0));assert.equal(r.max,138);
 assert.equal(A.bays(r),23);
 const before=r.mounts[0].rounds;for(let j=0;j<5;j++)A.tick(p,{fire:true,aim:r.dir},1/60);
 assert.equal(r.mounts[0].rounds,before-1);assert.equal(r.shots.length,2);check(p);
 A.settle(p,false,'测试');assert.equal(p.yard.level,1);assert.equal(start(p).mounts[0].rounds,40);
 console.log('upgrade constraints, reuse, independent fire, loss and resupply PASS');
}
{
 const p=build(3,2,2);let r=start(p);
 assert.equal(r.max,242);assert.equal(A.bays(r),35);
 let e=r.enemies[0];Object.assign(r,{x:0,y:600,dir:-Math.PI/2,rocks:[{x:0,y:475,size:63,k:0}],enemies:[e],mines:[]});
 Object.assign(e,{x:0,y:350,wait:90,hp:160,max:160});for(let m of r.mounts)m.dir=r.dir;
 A.tick(p,{},1/60);assert.deepEqual(r.mounts.map(m=>m.rounds),[60,60]);
 r.rocks=[];A.tick(p,{},1/60);assert.deepEqual(r.mounts.map(m=>m.rounds),[59,59]);
 r=check(p).run;assert.equal(r.mounts[0].rounds,59);
 for(let j=0;j<19;j++)A.tick(p,{},1/60);
 assert(e.hp<160);check(p);
 assert(!A.valid({...p,yard:{...p.yard,fit:[6,-1]}}));
 console.log('turret cover, damage, cooldown, reload and invalid save rejection PASS');
}
{
 const p=build(2,3,4),r=start(p);r.hp=35;A.tick(p,{},1/60);
 assert.equal(r.hp,73);A.tick(p,{},1/60);assert.equal(r.hp,73);assert.equal(A.bays(r),33);
 A.settle(p,true,'西堤');assert(A.fit(p,'ship',1));const other=start(p);
 assert(!other.mounts);assert.equal(other.max,A.ships[1].hp);check(p);
 console.log('repair, rack and hull isolation PASS');
}
for(const id of [F.ak,F.m4]){
 const p=withBoat();p.stash=[id];assert(A.stow(p,0));const r=start(p);
 const m=r.marine,k=F.armIndex(id);assert.equal(m.weapon,k);
 S.enter(r,O.sitesFor(r)[0]);m.wait=0;S.tick(r,{fire:true,aim:-Math.PI/2},1/60);
 assert.equal(m.mag,29);assert(Number.isFinite(m.kick));
 const other=id===F.ak?F.m4:F.ak;r.cargo=[other];assert.equal(A.use(r,0),'');assert.equal(r.cargo[0],id);
 assert.equal(A.use(r,0),'');assert.equal(m.mag,29);assert(S.reload(r));
 for(let j=0;j<155;j++)S.tick(r,{},1/60);
 assert.equal(m.mag,30);assert.equal(F.ammo(m).reserve[k],44);check(p);
 A.settle(p,true,'西堤');assert(p.stash.includes(id)&&p.stash.includes(other));check(p);
}
console.log('AK-47 / M4A1 stow, fire, swap, ammo, reload and return PASS');
const fs=require('node:fs');
{
 const p=JSON.parse(fs.readFileSync(__dirname+'/tools/v6-onshore.json','utf8'));
 const loaded=check(p);assert.equal(loaded.run.foot,0);assert.deepEqual(loaded.stash,p.stash);
 loaded.run.cargo=[F.ak];A.use(loaded.run,0);assert.equal(loaded.run.marine.mag,30);check(loaded);
 console.log('V6 onshore snapshot and original ID compatibility PASS');
}
{
 const Rowing=require('./game/rowing');
 for(let hz of [30,60,120]){
  const r={};Rowing.start(r);
  for(let t=0;t<hz*55&&r.row.n<Rowing.course.length;t++){
   const [x,y]=Rowing.course[r.row.n],a=Math.atan2(y-r.y,x-r.x);
   Rowing.step(r,{x:Math.cos(a),y:Math.sin(a)},1/hz);
  }
  assert.equal(r.row.n,6);assert(r.seconds>25&&r.seconds<35);
  const done=r.seconds;Rowing.step(r,{x:1,y:0},.1);assert.equal(r.seconds,done);
  Rowing.start(r);assert.equal(r.seconds,0);
  for(let j=0;j<hz*2;j++)Rowing.step(r,{x:0,y:-1},1/hz);
  const startY=r.y;for(let j=0;j<hz;j++)Rowing.step(r,{x:0,y:0},1/hz);
  assert(r.y<startY);
 }
 console.log('6-buoy rowing drill, glide and reset at 30 / 60 / 120Hz PASS');
}
{
 const p=build(3,2,2),r=start(p);
 S.enter(r,O.sitesFor(r)[0]);const m=r.marine;
 for(let station of [0,5,10,15]){
  Object.assign(m,{x:S.scene(r).rail.x,y:S.scene(r).rail.y});assert(S.trains(r,station));
  for(let i=0;i<5;i++){
   const room=S.scene(r);check(p);
   assert(room.guards.every(g=>F.armIndex(g.gun)));
   if(i===4)assert(room.guards.some(g=>g.gun===F.ak||g.gun===F.m4));
   m.x=room.lever.x;m.y=room.lever.y;S.interact(r);
   const point=i<4?room.rail:room.lift;m.x=point.x;m.y=point.y;S.interact(r);
  }
 }
 check(p);
 console.log('20 cargo stations with new drops and refitted hull PASS');
}
{
 // Exercise every base material, condition, and packing variant without preloading the catalogue in play.
 const vm=require('node:vm'),src=fs.readFileSync(__dirname+'/game/expedition.js','utf8');
 const functions=src.slice(src.indexOf('  function tile('),src.indexOf('  function itemLine('));
 const art=vm.runInNewContext(functions+';itemArt',{F,A,S,mediaURL:key=>key,icon:i=>'standard '+i});
 const images=new Set();
 for(let k=0;k<A.goods.length;k++){
  const image=art(k);
  assert(image&&!/NaN|undefined/.test(image),'Bad art '+k);images.add(image);
 }
 console.log(A.goods.length+' inventory appearances checked, '+images.size+' distinct image references PASS');
}

// V8 naval test fixture buys the initial hull before running the original assertions.
function withBoat(){const p=A.profile();p.cash+=280;assert(A.fit(p,'ship',0));return p}
