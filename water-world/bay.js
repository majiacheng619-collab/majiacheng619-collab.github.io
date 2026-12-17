/* The playfield uses 360 x 440 world units. Simulation always advances in 1/60 s increments. */
'use strict';
const Bay = (() => {
  const modes = ['逐浪拾星', '灯塔守卫', '海底翻翻乐'];
  const pilots = [
    ['奶糖','金色号令','5 秒内得分翻倍，发射双弹',2,1],
    ['栗子','坚果盾','修复 1 点耐久，免伤 5 秒',4,0],
    ['薄荷','春日治愈','立即修复 2 点耐久',1,2],
    ['火尾','烈焰弹幕','扫清航道，重击整群海怪',3,1],
    ['雪球','冰封海域','冻住障碍和海怪 5 秒',2,2],
    ['星芋','星光牵引','全场吸星，炮弹追踪 7 秒',0,3],
    ['金柚','黄金潮','礁石变星星，重击海怪赚积分',3,1],
    ['团团','竹筏护航','起航多 1 点耐久，冲撞免伤 6 秒',4,0],
    ['桃桃','幸运海风','召来 3 颗星，修复 1 点耐久',2,1],
    ['榛果','连珠炮','连射 6 秒，摧毁沿途障碍',4,1],
    ['凛冬','极光领域','全场减速 7 秒，炮弹威力翻倍',1,2],
    ['星咕','流星雨','清除眼前威胁，召来 5 颗星',0,3],
  ];
  const clamp = (n,min,max) => Math.max(min,Math.min(max,n));
  function profile(value) {
    const clean = (n,max=9999999) => Number.isSafeInteger(n) ? clamp(n,0,max) : 0;
    const three = (field,max) => modes.map((_,i)=>clean(value?.[field]?.[i],max));
    return { pilot:clean(value?.pilot,11), records:three('records'), medals:three('medals',3),
      wins:three('wins'), plays:three('plays') };
  }
  const stars = (profile) => profile.medals.reduce((a,b)=>a+b,0);
  const title = (n) => ['见习水手','破浪舵手','星海领航员','金冠船长'][Math.floor(n/3)];
  function create(mode,pilot,seed=Math.floor(Math.random()*4294967296)) {
    if(!Number.isInteger(mode)||!modes[mode]||!Number.isInteger(pilot)||!pilots[pilot])throw RangeError();
    const b = {
      mode,pilot,seed, time:0, score:0, streak:0, count:0, hp:pilot===7?5:4, max:pilot===7?5:4,
      x:180, target:180, y:373, vx:0, wave:1, sent:0, next:0.35, gun:0, power:0, cool:0, safe:0,
      objects:[], shots:[], events:[], outcome:null, settled:false,
    };
    if(mode===2) {
      const [, , , extra, hints] = pilots[pilot];
      b.deck=Array.from({length:16},(_,i)=>i%8);
      for(let i=15;i>0;i--){
        const j=Math.floor(random(b)*(i+1));
        [b.deck[i],b.deck[j]]=[b.deck[j],b.deck[i]];
      }
      b.turns=13+extra;
      b.hints=1+hints;
      b.open=[]; b.paired=[]; b.cover=0; b.peek=0;
    }
    return b;
  }
  function random(b){
    b.seed=(Math.imul(1664525,b.seed)+1013904223)>>>0;
    return b.seed/4294967296;
  }
  function finish(b,won,rank) {
    if(b.outcome)return;
    b.outcome={won,rank:won?rank:0};
  }
  function settle(profile,b) {
    if(!b.outcome||b.settled)return null;
    b.settled=true;
    const i=b.mode;
    const record=b.score>profile.records[i], gained=Math.max(0,b.outcome.rank-profile.medals[i]);
    profile.plays[i]++;
    if(b.outcome.won)profile.wins[i]++;
    profile.records[i]=Math.max(profile.records[i],b.score);
    profile.medals[i]+=gained;
    return {record,gained};
  }
  function reveal(b,i){
    if(b.mode!==2 || b.outcome || b.cover>0 || b.peek>0 || !Number.isInteger(i) ||
        i<0 || i>15 || b.paired.includes(i) || b.open.includes(i))return false;
    b.open.push(i);
    if(b.open.length===2) {
      b.turns--;
      if(b.deck[b.open[0]]===b.deck[i]) {
        b.paired.push(...b.open);
        b.open=[];
        b.count++;
        b.score+=100+20*Math.min(b.streak++,5);
        if(b.count===8){
          b.score+=30*b.turns+40*b.hints;
          finish(b,true,b.turns>=5?3:b.turns>=2?2:1);
        }
      } else {
        b.streak=0;
        b.cover=0.86;
      }
      if(!b.turns&&!b.cover)finish(b,false);
    }
    return true;
  }
  function hint(b) {
    if(b.mode!==2||b.outcome||!b.hints||b.cover||b.peek)return false;
    b.peek=1.85;
    b.hints--;
    return true;
  }
  function event(b,x,y,label,type='star'){
    b.events.push({x,y,label,type});
  }
  function gain(b,o,points) {
    b.count++;
    const delta=Math.round(points*(b.pilot===0&&b.power>0?2:1))+Math.min(b.streak++,5)*5;
    b.score+=delta;
    event(b,o.x,o.y,'+'+delta,o.type==='star'?'star':'hit');
    o.done=true;
  }
  function spawnStar(b,x,y) {
    b.objects.push({type:'star',x,y,v:128+random(b)*20,r:13});
  }
  function usePower(b) {
    if(b.mode===2||b.outcome||b.cool>0)return false;
    const id=b.pilot;
    b.cool=11;
    b.power=[5,5,0,0,5,7,0,6,0,6,7,0][id];
    if(id===1||id===7)b.safe=b.power;
    if(id===2||id===8||id===1)b.hp=Math.min(b.max,b.hp+(id===2?2:1));
    if([3,6,11].includes(id)){
      for(const o of b.objects){
        if(o.done || o.type==='star')continue;
        if(id===6 && o.type==='rock') {
          Object.assign(o,{type:'star',r:13});continue;
        }
        if(o.type==='rock'){
          event(b,o.x,o.y,'','hit');o.done=true;
        } else if((o.hp-=id===3?12:6)<=0)gain(b,o,id===6?180:90);
        else event(b,o.x,o.y,'重击','hit');
      }
    }
    if(id===11||id===8){
      for(let i=0;i<(id===11?5:3);i++)spawnStar(b,b.x,Math.max(-20,b.y-60-i*56));
    }
    event(b,b.x,b.y-42,pilots[id][1],'power');
    return true;
  }
  function hurt(b) {
    if(b.safe>0)return;
    b.hp--;
    b.safe=1.6;
    b.streak=0;
    event(b,b.x,b.y,'−1','hurt');
    if(!b.hp)finish(b,false);
  }
  function spawn(b) {
    if(!b.mode) {
      if(b.time>32.8)return;
      const lane=Math.floor(random(b)*5);
      spawnStar(b,44+lane*68,-18);
      if(++b.sent%2===0){
        const rock=(lane+1+Math.floor(random(b)*4))%5;
        b.objects.push({type:'rock',x:44+rock*68,y:-27,v:143+1.6*b.time,r:16});
      }
      b.next=0.78-b.time*0.006;
    } else {
      const total=4+b.wave*2;
      if(b.sent>=total){
        if(b.objects.some(o=>o.type==='enemy'&&!o.done))return;
        if(b.wave===3){
          b.score+=b.hp*100;
          finish(b,true,b.hp>=4?3:b.hp>=2?2:1);
          return;
        }
        b.sent=0;
        b.wave++;
        b.next=1.25;
        event(b,180,168,'第 '+b.wave+' 波','power');
        return;
      }
      b.sent++;
      const boss=b.sent===total && b.wave===3;
      const kind=boss?2:b.sent%2;
      const x=boss?180:50+random(b)*260;
      const hp=boss?25:1+Math.floor(b.wave/2)+kind;
      b.objects.push({type:'enemy',kind,x,base:x,y:-28,v:boss?34:44+b.wave*10+random(b)*16,
        r:boss?33:21,hp,max:hp,t:0});
      b.next=boss?1.8:1.32-0.16*b.wave;
    }
  }
  function fire(b) {
    const fast=b.power>0 && b.pilot===9, double=b.power>0 && b.pilot===0;
    const seek=b.power>0 && b.pilot===5;
    if(!b.mode && !fast){b.gun=0.05;return;}
    for(const dx of (double?[-14,14]:[0])) {
      const x=b.x+dx;
      const target=b.objects.filter(o=>!o.done && o.type!=='star' && o.y<b.y &&
        (seek||Math.abs(o.x-x)<52)).sort((a,c)=>c.y-a.y)[0];
      const slope=target?(target.x-x)/Math.max(40,b.y-target.y-25):0;
      b.shots.push({x,y:b.y-22,vx:clamp(slope*430,-500,500),
        damage:b.power>0&&b.pilot===10?2:1});
    }
    b.gun=fast?0.075:0.225;
  }
  const dt=1/60;
  function tick(b,axis=0) {
    if(b.outcome)return;
    b.time+=dt;
    if(b.mode===2) {
      if(b.peek)b.peek=Math.max(0,b.peek-dt);
      if(b.cover && (b.cover=Math.max(0,b.cover-dt))===0){
        b.open=[];
        if(!b.turns)finish(b,false);
      }
      return;
    }
    if(b.hp===0)return finish(b,false);
    for(const k of ['power','cool','safe','gun','next'])b[k]=Math.max(0,b[k]-dt);
    if(axis)b.target=clamp(b.target+axis*345*dt,26,334);
    const before=b.x;
    b.x+=clamp((b.target-b.x)*0.25,-7.8,7.8);
    b.vx+=((b.x-before)/dt-b.vx)*0.13;
    if(!b.next)spawn(b);
    if(b.outcome)return;
    if(!b.gun)fire(b);
    const pace=b.power>0?(b.pilot===4?0:b.pilot===10?0.42:1):1;
    for(const o of b.objects) {
      if(o.done)continue;
      if(o.flash)o.flash=Math.max(0,o.flash-dt);
      const step=dt*(o.type==='star'?1:pace);
      o.y+=o.v*step;
      if(o.type==='enemy'){
        o.t+=step;
        o.x=o.base+Math.sin(o.t*1.8)*(o.kind===2?94:o.kind===1?38:16);
      }
      if(o.type==='star'&&b.pilot===5&&b.power>0&&o.y>105)o.x+=(b.x-o.x)*0.12;
      if(Math.hypot(b.x-o.x,b.y-o.y)<o.r+(o.type==='rock'?12:21)) {
        if(o.type==='star')gain(b,o,50);
        else if(o.type==='rock'){o.done=true;hurt(b);}
        else if(b.safe>0 && b.pilot===7 && b.power>0)gain(b,o,100);
        if(b.outcome)return;
      }
      if(o.type==='enemy'&&!o.done && o.y>=393){
        o.done=true;
        if(o.kind===2){finish(b,false);return;}
        hurt(b);
        if(b.outcome)return;
      }
    }
    for(const p of b.shots) {
      p.x+=p.vx*dt;
      p.y-=430*dt;
      const hit=b.objects.find(o=>!o.done && o.type!=='star' && Math.hypot(o.x-p.x,o.y-p.y)<o.r+6);
      if(!hit)continue;
      p.done=true;
      if(hit.type==='rock'){hit.done=true;event(b,hit.x,hit.y,'','hit');}
      else if((hit.hp-=p.damage)<=0)gain(b,hit,hit.kind===2?500:100);
      else {hit.flash=0.08;event(b,hit.x,hit.y,'','spark');}
    }
    b.objects=b.objects.filter(o=>!o.done && o.y<470);
    b.shots=b.shots.filter(p=>!p.done && p.y>-8);
    if(!b.mode && b.time>=36)finish(b,b.count>=14,b.count>=31?3:b.count>=22?2:1);
  }
  return {modes,pilots,profile,stars,title,create,settle,reveal,hint,usePower,tick,clamp};
})();
if(typeof module!=='undefined')module.exports=Bay;
