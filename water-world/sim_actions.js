'use strict';
const A=require('./game/raid'),L=require('./game/loadout'),F=require('./game/frontier'),
 O=require('./game/ocean'),S=require('./game/shore'),assert=require('node:assert/strict');
function run(){
 const p=A.profile();p.pack=[F.ak];
 const r=A.launch(p,76);A.order(r,3);A.sortie(p);r.fx=[];
 S.enter(r,O.sitesFor(r)[0]);
 const l=S.scene(r);l.blocks=[];l.guards=[];l.rail=null;
 Object.assign(r.marine,{x:560,y:950,hp:26,dir:0,pitch:0});
 return {p,r,l,m:r.marine};
}
function advance(r,t,input={},fps=60){
 while(t>1e-9){
  const dt=Math.min(t,1/fps);r.seconds+=dt;S.tick(r,input,dt);t-=dt;
 }
}
function reopen(p){
 const q=JSON.parse(JSON.stringify(p));assert(A.valid(q),'save rejected');
 const r=A.migrate(q).run;r.fx=[];return r;
}
for(const fps of [24,30,60,90,120]){
 const {p,r,l,m}=run();
 // Behind a thin wall. Only one of these two guards should be affected.
 l.blocks.push({x:950,y:610,w:3,h:448,k:0});
 for(const [x,dir] of [[905,Math.PI],[973,Math.PI],[900,0]])l.guards.push({
    x,y:945,dir,hp:80,max:80,gun:F.ak,warn:0,cd:100,stun:.1,alert:0,phase:0,hit:0,walk:0,k:0,v:0,tx:null});
 m.mag=1;assert(S.reload(r));const delay=m.reload;const mass=L.snapshot(r).g;
 assert(S.gear(r,'smoke'));assert.equal(m.flash,0);assert(!S.gear(r,'smoke'));
 assert.equal(L.snapshot(r).g,mass-360);
 advance(r,.242,{fire:true},fps);assert(!l.thrown);assert.equal(m.mag,1);assert.equal(m.reload,delay);
 advance(r,.2,{},fps);assert(l.thrown&&l.thrown.z>1.6);assert(m.toss>0);
 const restore=reopen(p);
 advance(r,S.release+S.fuse-.442+.01,{},fps);advance(restore,S.release+S.fuse-.442+.01,{},fps);
 assert(!l.thrown&&l.flare&&l.flare.x<950&&l.flare.x>828);
 assert(l.guards[0].stun>1&&!l.guards[1].stun);
 assert(Math.abs(S.scene(restore).flare.x-l.flare.x)<1e-5);
 assert.equal(r.fx.filter(x=>x.type==='blast').length,1);
 advance(r,3,{},fps);assert.equal(m.mag,30);assert(!l.flare&&!l.thrown);
}
console.log('24–120 fps saved mid-flight, hand release, real position, partial impulse, wall occlusion, reload resumption PASS');
for(let pitch of [-.66,0,.6]){
 const {r,m,l}=run();l.blocks.push({x:604,y:750,w:1,h:400,k:0});
 m.pitch=pitch;S.gear(r,'smoke');
 advance(r,.62);
 assert(l.thrown.x<604&&l.thrown.vx<0&&l.thrown.z>0);
 advance(r,.72);
 assert(l.flare.x<595&&l.flare.z>=.04&&l.flare.z<=3.56);
}
console.log('High, level and low trajectories bounce, no tunnelling, ground and ceiling bounds PASS');
for(const key of [-1,28,30,F.total+22+1]){
 const {r,p,m}=run();
 if(key!==-1){m.heal=0;assert.equal(L.add(r,key,'pocket').error,'');}
 const start=L.snapshot(r).g;
 for(const trigger of [{x:1},{fire:true},{hit:true}]){
   assert(S.gear(r,'fix'));advance(r,.17);
   if(trigger.hit)m.hit=.15;
   advance(r,.26,trigger);
   assert(!m.wrap&&m.hp===26&&!m.medical);
   assert.equal(key===-1?m.heal:r.cargo.filter(k=>k===key).length,1);
 }
 if(key!==-1){
   assert(S.gear(r,'fix'));assert(!L.move(r,r.cargo.indexOf(key),'bag'));
   advance(r,2.8);assert.equal(m.hp,26);
   assert.equal(A.use(r,r.cargo.indexOf(key)),'');assert(m.wrap>1.7);
 }else assert(S.gear(r,'fix'));
 advance(r,.22);const restored=reopen(p);
 for(const x of [r,restored]){
   advance(x,3.2);assert(x.marine.hp>26&&!x.marine.wrap);
   assert.equal(x.marine.heal,0);assert(!x.cargo.includes(key));assert(L.snapshot(x).g<start);
 }
}
console.log('Field, quick and bag dressings, movement/fire/hit interrupts, relocation and resumed consumption PASS');
{
 const {p,m,l,r}=run();
 const fixed=A.valuation(r);
 assert.equal(fixed,A.goods[F.ak][1]);
 assert(L.stowGun(r));assert.equal(A.valuation(r),fixed);
 assert(!A.use(r,0));assert.equal(A.valuation(r),fixed);
 assert(!L.add(r,1,'safe').error);
 assert(!L.add(r,F.m4,'arms').error);
 const worth=A.valuation(r,true);assert.equal(worth,fixed+A.goods[F.m4][1]);
 assert.equal(A.valuation(r)-worth,A.goods[1][1]);
 const box={x:m.x,y:m.y-57,name:'工具箱',items:[24],revealed:1};
 l.cases.unshift(box);assert.equal(S.interact(r),'case');
 m.mag=4;assert(S.exchange(r,0));assert.equal(m.weapon,5);
 assert(S.exchange(r,0,true));assert.equal(m.weapon,2);assert.deepEqual(box.items,[F.ak]);
 assert(S.exchange(r,0,true));assert.equal(m.weapon,5);assert.equal(m.mag,4);
 assert.equal(A.valuation(r,true),worth);assert.equal(r.cargo.length,2);
 const saved=reopen(p);assert.equal(A.valuation(saved,true),worth);
 const out=A.settle(p,false,'岸上阵亡');
 assert.equal(A.value(out.cargo),worth);assert.equal(out.cargo.filter(k=>k===F.ak).length,1);
 assert.deepEqual(p.stash,[1]);assert(A.valid(p));
}
console.log('Same-calibre magazine continuity, atomic swap, held weapon valuation, safe deduction and report PASS');
