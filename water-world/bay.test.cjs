'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const B=require('./bay.js');

test('Challenge records are additive, bounded and isolated from a legacy campaign',()=>{
  assert.deepEqual(B.profile().medals,[0,0,0]);
  const p=B.profile({pilot:400,medals:[5,-1,1.5],records:[1000,'123',1]});
  assert.deepEqual(p,{pilot:11,medals:[3,0,0],records:[1000,0,1],plays:[0,0,0],wins:[0,0,0]});
  const b=B.create(2,4,14);
  assert.equal(B.settle(p,b),null);
  for(let i=0;i<8;i++){
    for(let j=0;j<16;j++)if(b.deck[j]===i)assert.ok(B.reveal(b,j));
  }
  assert.equal(b.outcome.rank,3);
  assert.equal(B.settle(p,b).gained,3);
  assert.equal(B.settle(p,b),null);
  assert.equal(B.stars(p),6);
  assert.equal(B.title(B.stars(p)),'星海领航员');
  assert.deepEqual(p.plays,[0,0,1]);
  assert.deepEqual(B.profile(JSON.parse(JSON.stringify(p))),p);
});

test('A peek and a mismatch both lock input and a missing pair ends the round',()=>{
  const b=B.create(2,3,27);
  assert.ok(B.hint(b));
  assert.equal(B.reveal(b,0),false);
  for(let i=0;i<120;i++)B.tick(b);
  assert.equal(b.peek,0);
  const opposite=b.deck.findIndex(v=>v!==b.deck[0]);
  while(!b.outcome){
    assert.ok(B.reveal(b,0));
    assert.equal(B.reveal(b,0),false);
    assert.ok(B.reveal(b,opposite));
    assert.equal(B.hint(b),false);
    for(let i=0;i<60;i++)B.tick(b);
  }
  assert.equal(b.turns,0);
  assert.equal(b.outcome.won,false);
});

test('All twelve captains can use their skill, with a cooldown, in either action game',()=>{
  assert.equal(new Set(B.pilots.map(p=>p[1])).size,12);
  for(let pilot=0;pilot<12;pilot++)for(const mode of [0,1]){
    const b=B.create(mode,pilot,5);
    assert.ok(B.usePower(b));
    assert.equal(B.usePower(b),false);
    for(let i=0;i<60;i++)B.tick(b,-1);
    assert.ok(b.x>=26 && b.x<27);
    assert.ok(b.cool>9&&b.cool<11);
    assert.ok(!b.outcome);
  }
});

function play(mode,pilot){
  const b=B.create(mode,pilot,5);
  for(let i=0;i<5000&&!b.outcome;i++){
    const target=b.objects.filter(o=>o.type===(mode?'enemy':'star')&&o.y<b.y-12)
      .sort((a,c)=>c.y-a.y)[0];
    if(target)b.target=target.x;
    if(b.time>3&&!b.cool)B.usePower(b);
    B.tick(b);
  }
  assert.ok(b.outcome?.won);
  assert.equal(B.usePower(b),false);
  const time=b.time;B.tick(b);
  assert.equal(b.time,time);
  return b;
}
test('A full collection run and all three waves are playable',()=>{
  const race=play(0,7);
  assert.ok(race.count>=31&&race.time>=36);
  const tower=play(1,0);
  assert.equal(tower.wave,3);
  assert.equal(tower.sent,10);
  assert.ok(tower.count>=20);
});
test('A missed boss and an empty hull end the round',()=>{
  const b=B.create(1,0);
  b.objects.push({type:'enemy',x:50,base:50,t:0,y:396,v:36,r:30,hp:20,kind:2});
  B.tick(b);
  assert.equal(b.outcome.won,false);
  const race=B.create(0,0);
  race.hp=1;
  race.objects.push({type:'rock',x:180,y:373,r:16,v:120});
  B.tick(race);
  assert.equal(race.outcome.won,false);
});
