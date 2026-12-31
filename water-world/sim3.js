const assert=require('node:assert/strict');
const A=global.Raid=require('./game/raid'),V=require('./game/voyage'),S=require('./game/shore'),F=require('./game/frontier'),C=require('./game/coast');
function raid(seed=77){const p=withBoat(),r=A.launch(p,seed);A.order(r,3);A.sortie(p);r.fx=[];return {p,r,m:r.marine};}
const good=p=>assert(A.valid(JSON.parse(JSON.stringify(p))));
{
 const {p,r,m}=raid();
 assert.equal(A.search(r),'');
 const room=S.scene(r),g=room.guards[0];m.y=1048;
 const fire=a=>{m.wait=0;m.kick=0;S.tick(r,{aim:a,fire:true},1/60)};
 fire(Math.PI/2);assert.equal(g.hp,56);assert.equal(m.mag,11);assert(!r.fx.find(e=>e.type==='aim'));
 const shoot=()=>fire(A.bearing(m,g));shoot();assert.equal(g.hp,34);
 const cover={x:680,y:940,w:95,h:28,k:1};room.blocks.push(cover);shoot();assert.equal(g.hp,34);room.blocks.pop();
 shoot();shoot();assert(g.hp<=0);assert.equal(r.boardKills,1);
 assert.equal(S.interact(r),'case');assert(!A.collect(r,0));for(let n=0;n<38;n++)S.tick(r,{},1/60);
 assert.equal(S.movingSearch(r).revealed,1);S.tick(r,{x:1},1/60);assert(!S.movingSearch(r));assert(!A.collect(r,0));
 S.interact(r);assert(A.collect(r,0));assert(!A.collect(r,0));assert(!r.fx.find(v=>v.type==='aim'));
 m.mag=5;F.ammo(m).reserve[0]=3;S.reload(r);for(let i=0;i<72;i++)S.tick(r,{},1/60);assert.equal(m.mag,8);assert.equal(m.rounds.reserve[0],0);assert(!S.reload(r));
 F.equip(m,2);F.equip(m,0);assert.equal(m.mag,8);good(p);console.log('foot, sightline, cover, search, finite ammo PASS');
}
{
 const {p,r,m}=raid();let e=r.enemies[0];e.x=r.x+218;e.y=r.y;e.wait=0;e.dir=0;e.kind=0;r.enemies=[e];r.loot=[{id:777,x:r.x,y:r.y,k:1}];r.cloud=0;
 A.tick(p,{aim:Math.PI,fire:true},1/60);
 assert.equal(r.cargo.length,0);assert(!e.aim);assert.equal(r.shots[0].a,Math.PI);assert(!r.fx.some(e=>e.type==='aim'));
 assert(r.shots.some(s=>s.hostile));assert(A.torpedo(r));assert.equal(r.fish[0].a,Math.PI);
 r.enemies=[];r.shots=[];assert.equal(A.winch(r),'');
 for(let n=0;n<70;n++)A.tick(p,{},1/60);assert.deepEqual(r.cargo,[1]);good(p);
 r.cargo.push(24);const lost=A.settle(p,false,'岸上阵亡');assert(!lost.won);assert.equal(p.stash.length,0);assert(!p.armory);good(p);
 console.log('ballistics, no warnings, winch, loss PASS');
}
{
 const {p,r,m}=raid();S.enter(r,C.sites[2]);const st=S.scene(r);assert(st.survivor);
 m.x=st.survivor.x;m.y=st.survivor.y;assert(S.interact(r).includes('轮机员'));
 assert(!p.engineer);m.y=1165;m.x=720;assert.equal(S.interact(r),'board');A.settle(p,true,'西堤');assert(A.facilities(p)[0]);good(p);console.log('rescue PASS');
}
{
 const {p,r}=raid();const e=r.enemies.find(e=>e.kind===3);r.enemies=[e];e.x=r.x+211;e.y=r.y;e.wait=0;e.dir=0;r.cloud=0;A.tick(p,{},1/60);assert(e.aim);good(p);console.log('heavy artillery telegraph PASS');
}
for(let route=0;route<3;route++){
 for(let aim of [true,false]){
  let tally={};
  for(let n=0;n<50;n++){
   let m=V.run(2300+n*20143,route),s=m.s;s.steady=true;
   for(let i=0;!s.done&&i<6250;i++){
    if(s.leg==='decision')m.choose(true);
    const next=(ty,d)=>s.objects.filter(o=>o.type===ty&&o.health>0&&!o.spent&&o.z>s.z&&o.z-s.z<d).sort((a,b)=>a.z-b.z)[0];
    let prize=next('prize',118),foe=next('cutter',143),box=next('box',59),sig=next('signal',94),kit=next('kit',72),mine=next('mine',115);
    let goal=route===0?s.sign*(s.leg==='port'?(s.z<98?0:s.z<185?7:s.z<300?-7:0):s.z<95?7:0):route===2&&s.toGo-s.z<83?0:box?-Math.sign(box.x)*7:prize?prize.x:sig?sig.x:foe?foe.x:kit?kit.x:0;
    const target=foe||mine;
    if(target&&aim){let xy=V.project(s,target);m.sight(xy.x,xy.y);}else m.sight(-440,162);
    m.tick(1/90,(goal-s.x)*.48,!!target,route===2||s.leg!=='port');
    s.queue.splice(0).forEach(e=>assert.notEqual(e.name,'warning'));
   }
   assert(s.done);if(!aim)assert.equal(s.roundsOnTarget,0);const k=s.result.reason;tally[k]=(tally[k]||0)+1;
  }
  console.log('route',route,'aim',aim,tally);if(aim)assert(tally.gate>=40);
 }
}

// V8 naval test fixture buys the initial hull before running the original assertions.
function withBoat(){const p=A.profile();p.cash+=280;assert(A.fit(p,'ship',0));return p}
