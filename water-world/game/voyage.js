'use strict';
// World distances are in metres. Each cargo crate is claimed once, at the bow.
// The fixed-step simulator never reads the screen, UI timers or audio clock.
const Voyage=(()=>{
  const clip=(x,a,b)=>Math.max(a,Math.min(b,x));
  const range={mine:3.35,box:4.65,kit:3.95,raft:4.45,signal:4.65,prize:4.6,cutter:3.95};
  const titles=['西堤救援','断桥截击','冰海突围'];
// Angular offset from screen centre, in units of a 720-high viewport.
// Drawing and hit testing use the same perspective and roll.
function camera(s){
  return {f:s.focal||784.8,cam:s.x*.43+s.vx*.14,
          roll:s.steady?0:Math.sin(s.clock*1.08)*.008-.00179*s.vx,
          h:277.2+(s.steady?0:Math.sin(s.clock*2.2)*3.45)};
}
function project(s,o){
  const {f,cam,roll,h}=camera(s),d=o.z-s.z,k=f/Math.max(2,d+22);
  const ship=o.type==='cutter',mine=o.type==='mine';
  const bob=ship?.23*Math.sin(o.salt+4*s.clock):.18*Math.sin(s.clock*3.6+o.salt);
  const x=(o.x-cam)*k,y=h+(10.3-bob-(ship?2.56:mine?1.52:2.28))*k-360;
  return {x:x*Math.cos(roll)-y*Math.sin(roll), y:360+x*Math.sin(roll)+y*Math.cos(roll),k,d};
}
function trace(s){
  let nearest=null,depth=Infinity;
  for(const o of s.objects){
    if(o.health<=0||o.spent||!['box','mine','cutter','raft','kit'].includes(o.type))continue;
    const {x,y,k,d}=project(s,o);
    if(d<1||d>=depth||d>=146)continue;
    const dx=Math.abs(s.ax-x)/k,dy=(s.ay-s.kick-y)/k;
    const over=o.type==='mine'?dx*dx/(1.63**2)+(dy/1.57)**2<=1:
      o.type==='cutter'?(dx<4.93&&dy>=-1.05&&dy<2.27&&dx<5.14-dy*.52)||
                        (dx<2.39&&dy>=-3.24&&dy<.8):
      dx<(o.type==='box'?4.55:o.type==='kit'?1.7:2.45)&&Math.abs(dy)<2.22;
    if(over){nearest=o;depth=d;}
  }
  return nearest;
}
  function run(seed,route=0,portWorks=[]){
    const random=Raid.random(seed),sign=random()<.5?-1:1;
    const max=portWorks[1]?115:100,ice=route===2,bridge=route===1;
    const s={
      ax:0,ay:333,kick:0,confirm:0,roundsOnTarget:0,
      x:0,vx:0,speed:19,boost:4.6,hot:false,using:false,stun:0,inv:0,
      z:0,clock:0,odo:0,hp:max,max,repairs:0,kills:0,leg:'port',time:ice?29:0,
      rescued:false,missed:false,done:false,sign,seed,route,
      toGo:[376,881,679][route],shots:0,fireWait:0,objects:[],queue:[],result:null,
      heat:0,cooled:0,ships:0,goods:[],lit:0,wind:0,cleared:0,scouted:!!portWorks[2],
    };
    const put=(type,x,z,extra={})=>{
      const o={type,x:x*sign,z,health:type==='mine'?2:1,salt:random()*60,...extra};
      s.objects.push(o);return o;
    };
    const event=(name,obj=null,val=null)=>s.queue.push({name,obj,val});
    function cutter(lane,z,hp){
      const ob=put('cutter',lane,z,{health:Math.ceil(hp*.67),max:Math.ceil(hp*.67),burst:0,wait:1.2,shot:0,lockedX:0,
        speed:2.5+random()*2.8,prize:[23,24,25,26,27,30][Math.floor(random()*6)]});
      ob.base=ob.x;
    }
    if(bridge){
      // Four mobile crews. They guard opposing sides of the channel.
      // Burning past a patrol is quick, but leaves less time to get its cargo.
      const side=random()<.5?1:-1;
      cutter(0,140,8);put('kit',7,103);
      put('box',3,234);put('mine',-7.5,271);
      cutter(-5.5,327,10);put('kit',-7,400);
      put('box',-3.3*side,455);put('mine',6.4*side,478);
      cutter(6.2*side,544,11);put('kit',-6*side,614);
      put('box',2.7*side,675);cutter(-5.3*side,758,13);
      put('mine',7*side,795);
    }else if(ice){
      // Choose three of the five buoys. No two consecutive starts need the same line.
      const k=random()<.5?-1:1;
      for(const [z,x] of [[84,6.4],[209,-7],[318,6.7*k],[436,-6.4*k],[563,6.9]]){
        put('signal',x,z);
        put('mine',-x,z+7);
      }
      put('box',3.8,147);put('kit',-7,160);cutter(2,259,8);
      put('box',3.1*k,374);put('kit',-6.4*k,395);
      cutter(-4,493,9);put('mine',0,610);
    }else{
      put('kit',-8,44);put('mine',0,85);put('mine',-9,113);
      put('box',-2.4,161);put('kit',7.5,163);
      put('mine',7.7,214);put('mine',-6,229);put('kit',-7,262);
      put('box',4.5,277);put('mine',-4.2,319);put('mine',7,340);
    }
    function finish(reason) {
      if(s.done)return;
      s.done=true;
      const win=reason==='gate',hero=win&&s.rescued;
      const bonus=route?900+s.ships*375+s.goods.length*350+s.lit*290:hero?2200:550;
      const points=win?Math.round(s.kills*120+s.repairs*70+s.hp*5+s.time*80+bonus):0;
      s.result={reason,win,hero,points};event('end',null,s.result);
    }
    function choose(rescue) {
      if(s.done || s.leg!=='decision')return;
      s.leg=rescue?'rescue':'gate';s.x=s.vx=s.z=s.fireWait=s.stun=s.inv=0;s.using=s.hot=false;
      s.time=10;s.speed=20;s.ax=0;s.ay=336;s.kick=s.confirm=0;s.boost=4.6;s.toGo=rescue?228:157;s.objects.length=0;
      if(rescue){
        put('raft',7.1,78);put('box',-4.9,82);put('mine',6.3,132);
        put('mine',-6,139);put('kit',-.2,166);put('mine',1,192);
      }else{
        put('mine',0,49);put('box',4.8,87);put('kit',-6.7,96);put('mine',-3,121);
      }
    }
    function sight(x,y){
      if(Number.isFinite(x+y)){s.ax=clip(x,-(s.limit||600),s.limit||600);s.ay=clip(y,110,618);}
    }
    function damage(o,n){
      if(s.inv>0)return;
      s.hp=Math.max(0,s.hp-n);s.inv=.7;s.stun=n>20?.7:.28;
      s.boost=Math.max(0,s.boost-.32);
      event('hit',o,n);
      if(!s.hp)finish('wreck');
    }
    function patrol(o,dt){
      const d=o.z-s.z;
      if(d>164)return;
      o.z+=o.speed*dt;o.x=o.base+2.05*Math.sin(o.salt+s.clock*1.12);
      if(d<122&&d>12&&(o.wait-=dt)<=0){
        if(!o.burst){
          o.burst=3;
          // An enemy tracks the last observed course for the duration of one burst.
          o.line=s.x+s.vx*.19+3.2*(random()-.5);
        }
        o.shot=.088;o.lockedX=o.line+(random()-.5)*(.8+d*.046);
        o.wait=--o.burst?.15:1.82;
        event('hostile',o);
        if(Math.abs(s.x-o.lockedX)<2.27)damage(o,12);
        else s.cleared++;
      }
      o.shot=Math.max(0,o.shot-dt);
    }
    function gun(dt,fire){
      s.fireWait-=dt;
      const recovery=portWorks[3]?.73:.56;
      if(!fire||s.cooled>0)s.heat=Math.max(0,s.heat-dt*recovery);
      s.cooled=Math.max(0,s.cooled-dt);
      if(!fire||s.fireWait>0||s.cooled>0)return;
      s.fireWait=.159;
      const struck=trace(s);
      const target=struck&&['cutter','mine'].includes(struck.type)?struck:null;
      const point={x:s.ax,y:s.ay-s.kick,hit:!!target,solid:!!struck};
      if(target){s.confirm=.14;s.roundsOnTarget++;}
      s.kick=Math.min(16,s.kick+(s.using?8.1:5.3));
      event('gun',point);s.shots++;
      if(route){
        s.heat=Math.min(1,s.heat+.055);
        if(s.heat>=1){s.cooled=1/recovery;event('heat');}
      }
      if(target && --target.health<=0){
        if(target.type==='cutter'){
          s.ships++;
          if(bridge)put('prize',target.x*sign,Math.max(target.z,s.z+19),{item:target.prize});
        }else s.kills++;
        event('blast',target);
      }
    }
    function touch(o){
      o.spent=true;
      if(Math.abs(o.x-s.x)>range[o.type]){
        if(o.type==='raft'){s.missed=true;event('miss',o);}
        return;
      }
      o.health=0;
      if(o.type==='kit'){
        s.repairs++;
        const amount=Math.min(s.max-s.hp,28);s.hp+=amount;
        s.boost=clip(s.boost+1.9,0,4.6);s.hot=false;event('kit',o,amount);
      }else if(o.type==='raft'){s.rescued=true;event('aboard',o);}
      else if(o.type==='signal'){
        s.lit++;s.boost=Math.min(4.6,s.boost+.83);s.hot=false;
        event('signal',o,s.lit);
      }else if(o.type==='prize'){s.goods.push(o.item);event('prize',o,o.item);}
      else damage(o,o.type==='box'?36:32);
    }
    function tick(dt,turn,fire,boost){
      if(s.done||s.leg==='decision')return;
      s.clock+=dt;
      s.kick*=Math.exp(-dt*9);
      s.confirm=Math.max(0,s.confirm-dt);
      const port=s.leg==='port';
      if(!port||ice){
        const before=Math.ceil(s.time);
        s.time=Math.max(0,s.time-dt);
        if(Math.ceil(s.time)<before&&before<=6)event('alert');
      }
      s.stun=Math.max(0,s.stun-dt);s.inv=Math.max(0,s.inv-dt);
      if(s.hot&&s.boost>1.3)s.hot=false;
      s.using=boost&&!s.hot&&s.stun<=0;
      s.boost=clip(s.boost+(s.using?-1:.56)*dt,0,4.6);
      if(s.boost===0)s.hot=true;
      const cruise=port?19:20;
      s.speed+=((s.stun>0?cruise*.48:s.using?34:cruise)-s.speed)*(1-Math.exp(-4.1*dt));
      s.wind=ice?1.06*Math.sin(s.z*.044)*sign:0;
      s.vx+=(clip(turn,-1,1)*(s.using?12.8:11.6)+s.wind-s.vx)*(1-Math.exp(-8.7*dt));
      s.x=clip(s.x+s.vx*dt,-10.2,10.2);
      if(Math.abs(s.x)>=10.2)s.vx*=.2;
      s.z+=s.speed*dt;s.odo+=s.speed*dt;
      gun(dt,fire);
      for(const o of s.objects){
        if(o.spent||o.health<=0)continue;
        if(o.type==='cutter')patrol(o,dt);
        if(o.z<=s.z&&!s.done)touch(o);
        if(s.done)return;
      }
      if(s.z>=s.toGo){
        if(bridge)finish(s.ships<2?'escape':!s.goods.length?'empty':'gate');
        else if(ice&&s.lit<3)finish('dark');
        else if(ice||!port)finish(Math.abs(s.x)>4.6?'wall':'gate');
        else{s.leg='decision';event('choice');}
      }else if((!port||ice)&&s.time<=0)finish('late');
    }
    return {s,tick,choose,sight};
  }
  function reward(p,s) {
    const r=s.result;
    if(!r||!r.win||r.awarded)return 0;
    r.awarded=true;
    const w=p.west||(p.west={saved:false,score:0,count:0});
    let bounty=0;
    if(s.route){
      const id=s.route===1?'bridge':'ice';
      r.first=!w[id];r.record=r.points>(w[id]?.score||0);
      w[id]={score:Math.max(w[id]?.score||0,r.points),count:1+(w[id]?.count||0)};
      bounty=(r.first?560:95)+s.ships*24+s.lit*30+s.goods.length*22;
      if(s.goods.length){
        p.stash.push(...s.goods);p.found=[...new Set([...p.found,...s.goods])];
      }
    }else{
      r.first=r.hero&&!w.saved;r.record=r.points>w.score;
      w.score=Math.max(w.score,r.points);w.count++;w.saved=w.saved||r.hero;
      bounty=(r.first?680:r.hero?108:40)+s.kills*6+s.repairs*10;
    }
    p.cash+=bounty;
    return bounty;
  }
  return {run,reward,titles,camera,trace,project};
})();
if(typeof module!=='undefined')module.exports=Voyage;
