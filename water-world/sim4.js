const A=require('./game/raid'),S=require('./game/shore'),O=require('./game/ocean'),C=require('./game/coast'),assert=require('node:assert/strict');
function make(seed=22,sector=null,zone=0){return require('./tools/legacy')(seed,sector,zone)}
function check(p){assert(A.valid(JSON.parse(JSON.stringify(p))),'invalid save')}
{
const {p,r}=make();S.enter(r,C.sites[0]);let l=S.scene(r),m=r.marine,g=l.guards[0];m.y=1052;
for(let pitch of [-.64,.55]){m.kick=m.wait=0;S.tick(r,{aim:A.bearing(m,g),pitch,fire:true},1/60);assert.equal(g.hp,56)}
m.kick=m.wait=0;S.tick(r,{aim:A.bearing(m,g),pitch:-.024,fire:true},1/60);assert.equal(g.hp,34);g.stun=4;g.warn=0;
assert.equal(S.interact(r),'case');for(let i=0;i<35;i++)S.tick(r,{},1/60);
assert(A.collect(r,0));const left=l.cases[0].items.length;
S.stopSearch(r);m.y=1165;assert.equal(S.interact(r),'board');check(p);
for(let [x,y,dx,dy] of [[1899,10,1,0],[-1899,10,-1,0],[20,-1899,0,-1],[20,1899,0,1]]){
 let a=Math.atan2(dy,dx);Object.assign(r,{x,y,vx:dx*100,vy:dy*100,dir:a});
 for(let j=0;j<3;j++)A.tick(p,{x:dx,y:dy,aim:a},1/60);
 assert.equal(r.sector,5050+dx+dy*100);assert(r.places.length===6);check(p);
 Object.assign(r,{vx:-dx*110,vy:-dy*110,dir:a+Math.PI});
 for(let j=0;j<6;j++)A.tick(p,{x:-dx,y:-dy,aim:a+Math.PI},1/60);
 assert.equal(r.sector,null);assert.equal(r.rooms[0].cases[0].items.length,left);assert.equal(r.rooms[0].guards[0].hp,34);check(p);
}
console.log('FPS elevation, cardinal crossings, loot persistence OK');
}
{
const {r,p}=make(11);
r.x=0;r.y=600;r.dir=-Math.PI/2;
let e=r.enemies[0];Object.assign(e,{x:0,y:300,wait:200});r.enemies=[e];r.rocks=[];
const aim=-Math.PI/2;
for(let pitch of [.023,-.74,-.118]){
 let s=e.hp;r.wait=0;
 for(let i=0;i<25;i++)A.tick(p,{aim,pitch,fire:i===0,eyeY:15,eyeBack:33},1/60);
 if(pitch!==-.118)assert.equal(s,e.hp);else assert(e.hp<s);
}
console.log('naval elevation OK');
}
{
for(let z=0;z<3;z++)for(let n of [0,1,11,98,132,353,1235,4999,5050,5051,7492,9999,null]){
 const {r,p}=make(396,n,z);
 for(let s of O.sitesFor(r)){
  assert.equal(S.enter(r,s),s.lock?'缺少海关门卡，去旧渡口值班室。':'');
  if(s.lock)continue;
  const room=S.scene(r);room.power=true;
  for(let o of [...room.cases,...room.guards,room.lever,room.lift]){
   let inside=room.blocks.some(b=>S.solid(room,b)&&o.x>b.x&&o.y>b.y&&o.x<b.x+b.w&&o.y<b.y+b.h);
   if(inside)console.log('obstructed',n,z,s.id,o.x,o.y,o.name);
  }
  check(p);r.foot=null;
 }
}
console.log('regions valid');
}
{
const {r,p}=make();
for(let i=0;i<39;i++){r.x=1900;r.y=200;assert(A.changeSector(p));check(p)}
for(let i=0;i<39;i++){r.x=-1900;r.y=200;assert(A.changeSector(p));check(p)}
console.log('39 sectors out and back, save bytes',JSON.stringify(p).length);
}

