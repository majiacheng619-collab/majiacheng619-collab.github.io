'use strict';
const West=(()=>{
  const $=id=>document.getElementById(id);
  const change=(id,text)=>{if($(id).textContent!==text)$(id).textContent=text;};
  const clip=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
  const frame=$('channel'), deck=$('west');
  const ctx=$('rain').getContext('2d'), rand=Raid.random(111);
  const spray=Array.from({length:145},()=>[rand(),rand(),rand(),rand()]);
  const captions=['这里是西堤。','所有船只，立刻撤离！','有人听见吗？','我还在这儿！','十秒后，关闭闸门。','掉头。','抓紧了。','收到。'];
  let api,picked=true,engine,model,phase='',tickId=0,last=0,t=0,wasHidden=false;
  let sequence=null,backdrop='',paused='',toast='',toastTime=0,accumulator=0,uiNext=0;
  const pointers=new Map(),held=new Set();
  let finger=null,joy=null,drag=0,tapTime=0,pressed=0;
  const upright=()=>innerWidth<innerHeight;
  const quiet=()=>!api.data.sound || document.hidden || wasHidden;
  let audio,bus,hiss,drone,motorGain,wash,score,talk,bank=null;
  const buffers={};
  let soundsLoading;
  function soundBank(){
    if(!soundsLoading)soundsLoading=new Promise(resolve=>{
      const script=document.createElement('script');
      script.src=mediaURL('west/radio.js');script.onload=()=>resolve(window.WestAudio);
      script.onerror=()=>resolve(null);document.head.appendChild(script);
    });
    return soundsLoading;
  }
  function decode(){
    if(!api.data.sound)return;
    audio=api.playAudio();
    if(!audio)return;
    if(!bank)bank=soundBank().then(raw=>raw&&Promise.all(Object.keys(raw).map(k=>new Promise(resolve=>{
      const bin=atob(raw[k]),arr=new Uint8Array(bin.length);
      for(let j=0;j<arr.length;j++)arr[j]=bin.charCodeAt(j);
      audio.decodeAudioData(arr.buffer,b=>{buffers[k]=b;resolve();},()=>resolve());
    }))));
    return bank;
  }
  function stopSource(node){if(node)try{node.stop();}catch{}}
  function stopSound(){
    for(const n of [score,talk,drone,wash])stopSource(n);
    if(bus)bus.disconnect();
    score=talk=drone=wash=bus=null;
  }
  function connect(){
    stopSound();
    if(!audio||!api.data.sound)return;
    bus=audio.createGain();bus.gain.value=.94;bus.connect(audio.destination);
    motorGain=audio.createGain();motorGain.gain.value=.001;motorGain.connect(bus);
    drone=audio.createOscillator();drone.type='triangle';drone.frequency.value=51;drone.connect(motorGain);drone.start();
    if(!hiss){
      hiss=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate);
      const ch=hiss.getChannelData(0);
      for(let j=0;j<ch.length;j++)ch[j]=Math.random()*2-1;
    }
    wash=audio.createBufferSource();wash.buffer=hiss;wash.loop=true;
    let filter=audio.createBiquadFilter();filter.frequency.value=1480;
    wash.connect(filter);filter.connect(motorGain);wash.start();
  }
  function sample(k,volume=1,offset=0){
    if(!bus||quiet()||!buffers[k])return;
    const src=audio.createBufferSource(),g=audio.createGain();src.buffer=buffers[k];
    src.loop=k==='sea';g.gain.value=volume;
    src.connect(g);g.connect(bus);src.start(0,offset);
    return src;
  }
  function music(from,level=.45){stopSource(score);score=sample('sea',level,from);}
  function speak(i){stopSource(talk);talk=sample(i,.91);}
  function sound(f,volume,duration,end,noise=false){
    if(!bus||quiet())return;
    const start=audio.currentTime;
    const a=noise?audio.createBufferSource():audio.createOscillator(), g=audio.createGain();
    if(noise){
      a.buffer=hiss;
      const b=audio.createBiquadFilter();b.type='lowpass';b.frequency.setValueAtTime(f,start);b.frequency.exponentialRampToValueAtTime(end,start+duration);
      a.connect(b);b.connect(g);
    }else{
      a.type=f>180?'sine':'triangle';a.frequency.setValueAtTime(f,start);a.frequency.exponentialRampToValueAtTime(end,start+duration);
      a.connect(g);
    }
    g.gain.setValueAtTime(.0001,start);g.gain.exponentialRampToValueAtTime(volume,start+.009);
    g.gain.exponentialRampToValueAtTime(.0001,start+duration);g.connect(bus);a.start();a.stop(start+duration+.025);
  }
  function impact(){sound(107,.62,1.1,26);sound(3900,.87,1.2,95,true);}
  function storm(tm) {
    const w=innerWidth,h=innerHeight,el=$('rain');
    if(!$('town').hidden)return;
    if(el.width!==w||el.height!==h){el.width=w;el.height=h;}
    const c=ctx;c.clearRect(0,0,w,h);
    if(picked){Haven.life(c,w,h,tm);return;}
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    c.lineWidth=.9;c.strokeStyle='#d2f1ff39';c.beginPath();
    for(const [x,y,f,j] of spray) {
      const u=(y+tm*(.49+.67*f))%1,X=x*(w+170)-150*u,Y=u*(h+50);
      c.moveTo(X,Y);c.lineTo(X-2-j*4,Y+10+f*13);
    }
    c.stroke();c.fillStyle='#ffab5a';
    for(const [x,y,f,j] of spray.slice(0,33)){
      const u=(tm*.18+y)%1;
      c.globalAlpha=(1-u)*.86;
      c.fillRect(w*(.33+x*.38)-u*115,h*(.86-u*.58)+j*46,1+f*1.5,1+f*1.6);
    }
    c.globalAlpha=1;
    if(tm%11>10.77){c.fillStyle='#e2faff15';c.fillRect(0,0,w,h);}
  }
  let route=0,site=0;
  const next=['开始救援','拦截敌艇','冰海突围'];
  const story=[
    '闸门即将关闭。<br>海上，还有人举着信号弹。',
    '拦截艇正从桥下运走一批武器。<br>击沉两艘，捞回至少一个装备箱。',
    '闸门断了电。<br>点亮三座信标，在 29 秒内穿过闸门。',
  ];
  const works=[
    ['海事救护站','在港口的海事救护站接走轮机员，带他撤离。西堤救援也可接人。','海上修理多恢复 10 点，登岸多带一份绷带。',5,48,42],
    ['近岸搜撤','在同一局海陆搜打撤中，带回至少两件物资。','出海时船体上限提高 15 点，三条航线同样生效。',3,62,72],
    ['登陆夺点','在岸上接管一座电台，再乘船成功撤离。','出港时雷达多工作 30 秒，追击时显示拦截艇距离。',4,70,27],
    ['修造厂','在岸上击倒守卫，带一把缴获的枪撤回。也可以完成断桥截击。','出海多一枚鱼雷，断桥和冰海的机炮散热加快。',6,81,59],
    ['引航台','修好另外四处设施，再占领引航台、夺回港钥或完成冰海突围，三选一。','所有海陆撤离点的接应时间缩短 1 秒。',7,90,31],
  ];
  function menu(data) {
    if(data.run)picked=true;
    $('landing').classList.toggle('sailing',picked);
    $('landing').dataset.course=picked?3:route;
    for(const [i,id] of ['pickWest','pickBridge','pickIce','pickSea'].entries())
      $(id).setAttribute('aria-pressed',String(i===(picked?3:route)));
    $('rescueInfo').hidden=picked;
    for(const [i,key] of ['pickWest','pickBridge','pickIce'].entries()){
      const b=$(key);
      b.disabled=!Raid.unlocked(data,i);
      b.textContent=Voyage.titles[i]+(b.disabled?' · Lv.'+Raid.required[i]:'');
    }
    if(!picked){
      const w=data.west,stat=[w,w?.bridge,w?.ice][route];
      const tip=['首次救人过闸，解锁海上修理加成','缴获的武器可在港口仓库装备','穿过冰海，为港口灯塔恢复供电'][route];
      change('recordWest',stat?.count?'最高分 '+stat.score+'　·　'+(route===1?'军械库已启用':route===2?'冰海航线已通航':w?.saved?'海上修理 +10':'尝试救人过闸'):tip);
      $('castOff').firstElementChild.textContent=next[route];
      $('story').innerHTML=story[route];
    }
    Haven.update(data);storm(0);
  }
  function pick(id){
    if(id!==3&&!Raid.unlocked(api.data,id))return;
    picked=id===3;
    if(!picked)route=id;
    menu(picked?api.data:{...api.data,run:null});
  }
  function updateTown(index){
    site=index;
    const live=Raid.facilities(api.data),n=live.filter(Boolean).length;
    const line=works[site];
    change('doneWorks',n===5?'全部修复':'已修复 '+n+' / 5');
    change('workName',Raid.works[index]);
    const waiting=site===4&&(api.data.beacon||api.data.west?.ice)&&!live[4];
    change('requires',live[site]?'已修复，下次出港自动生效。':waiting?'供电已恢复，修复其余设施即可点亮灯塔。':line[1]);
    change('gain',line[2]);
    const finish=live[site]||waiting;
    change('goWork',n===5?'返回港口':finish?'查看下一项目标':line[3]>=3&&api.data.run?'继续未撤战局':'前往'+line[0]);
    $('town').classList.toggle('illuminated',live[4]);
    $('sites').replaceChildren();
    works.forEach((row,i)=>{
      const b=document.createElement('button');
      b.dataset.site=i;b.style.left=row[4]+'%';b.style.top=row[5]+'%';
      b.className=live[i]?'restored':'';
      b.innerHTML=api.ico(['fix','hull','sonar','box','anchor'][i])+Raid.works[i]+(live[i]?'<b>✓</b>':'');
      b.setAttribute('aria-pressed',String(site===i));b.onclick=()=>updateTown(i);
      $('sites').append(b);
    });
    $('goWork').onclick=()=>{
      if(finish&&n<5){updateTown(live.indexOf(false));return;}
      closeTown();
      if(n===5)return;
      if(line[3]>=5){pick(3);if(!api.data.run)api.chooseSite([2,0,13][line[3]-5]);}
      else if(line[3]<3)pick(line[3]);
      else{pick(3);api.setPlan(site===1?0:3);}
    };
  }
  function showTown(){
    if(!api.idle())return;
    $('town').hidden=false;$('landing').inert=true;
    const live=Raid.facilities(api.data);
    updateTown(live.every(Boolean)?4:live.indexOf(false));
    $('exitTown').focus({preventScroll:true});
  }
  function closeTown(){
    $('town').hidden=true;$('landing').inert=false;
    $('campButton').focus({preventScroll:true});
  }
  function portAfter(){
    back(false);showTown();
  }
  function host(){
    // Only use the host's viewport and lifecycle services. No account credentials,
    // identifiers or remote sessions are required for a device-local save.
    const tap=window.tap;
    let right=0;
    if(tap){
      right=104;
      try {
        let box=tap.getMenuButtonBoundingClientRect?.();
        if(box?.left>innerWidth*.5&&box.left<innerWidth)right=innerWidth-box.left+8;
      }catch{}
    }
    document.documentElement.style.setProperty('--cap',Math.min(innerWidth*.22,right)+'px');
    document.documentElement.classList.toggle('inTap',!!tap);
  }
  // Fullscreen requires a user gesture. Respect a later deliberate system exit.
  function immerse(){
    const root=document.documentElement;
    if(document.fullscreenElement||document.webkitFullscreenElement||matchMedia('(display-mode: standalone)').matches)return;
    const request=root.requestFullscreen||root.webkitRequestFullscreen;
    if(!request)return;
    const landscape=()=>{try{screen.orientation?.lock?.('landscape').catch(()=>{});}catch{}};
    try{Promise.resolve(request.call(root,{navigationUI:'hide'})).then(landscape,()=>{});}catch{}
  }
  // WebKit can finish entering fullscreen after the first tap already opened
  // a sheet. The root then covers the modal in the top layer. Restore its
  // position only if the actual hit target belongs to the page underneath.
  function keepSheetOnTop(){
    const root=document.fullscreenElement||document.webkitFullscreenElement;
    const sheet=$('sheet');
    if(root!==document.documentElement||!sheet?.open||upright())return;
    const close=sheet.querySelector('.close');
    if(!close)return;
    const box=close.getBoundingClientRect();
    if(!box.width||!box.height)return;
    const hit=document.elementFromPoint(box.left+box.width*.5,box.top+box.height*.5);
    if(!hit||hit.closest('dialog[open]'))return;
    const focused=sheet.contains(document.activeElement)?document.activeElement:sheet.querySelector('#heading');
    const top=sheet.scrollTop;
    sheet.close();
    sheet.showModal();
    focused?.focus({preventScroll:true});
    sheet.scrollTop=top;
  }
  function activate(e){
    if(!e.isTrusted||e.type==='keydown'&&(e.repeat||['Escape','Tab','Shift','Control','Alt','Meta'].includes(e.key)))return;
    for(const type of ['click','keydown','touchend'])document.removeEventListener(type,activate,true);
    immerse();
  }
  function clearInput(){
    finger=joy=null;drag=tapTime=pressed=0;pointers.clear();held.clear();
    $('rudder').style.transform='';$('cannon').classList.remove('lit');$('throttle').classList.remove('lit');
  }
  function controlsActive(){return phase==='ready'||phase==='race';}
  function drive(){
    if(phase==='ready'){
      phase='race';last=0;uiNext=0;audio?.resume().catch(()=>{});
    }
  }
  function steer(x){
    drag=clip((x-joy.x)/joy.size,-1,1);
    $('rudder').style.transform='translateX('+drag*59+'%)';
  }
  function read(){
    const keyboard=Number(held.has('d')||held.has('arrowright'))-Number(held.has('a')||held.has('arrowleft'));
    let gun=held.has(' ')||tapTime>0,boost=held.has('shift')||held.has('w')||held.has('arrowup');
    for(const v of pointers.values()){if(v==='gun')gun=true;if(v==='boost')boost=true;}
    return [keyboard||drag,gun,boost];
  }
  function point(e){
    const u=720/innerHeight;
    model.sight((e.clientX-innerWidth*.5)*u,e.clientY*u);
  }
  function input(){
    deck.addEventListener('pointerdown',e=>{
      if(!controlsActive()||e.target.closest('#holdCourse')||e.button!==0)return;
      const key=e.target.closest('#cannon');
      const direct=!key&&!e.target.closest('#stick,#throttle')&&
        (e.pointerType==='mouse'||e.clientX>innerWidth*.32);
      const kind=key||direct?'gun':e.target.closest('#throttle')?'boost':'steer';
      if(kind==='gun'&&finger)return;
      if(kind==='steer' && joy)return;
      if(e.target.closest('button')&&!e.target.closest('#cannon,#throttle'))return;
      e.preventDefault();drive();
      pointers.set(e.pointerId,kind);
      try{deck.setPointerCapture(e.pointerId);}catch{}
      if(kind==='steer'){
        const box=$('stick').getBoundingClientRect();
        const fixed=e.target.closest('#stick');
        joy={id:e.pointerId,x:fixed?box.x+box.width/2:e.clientX,size:Math.max(23,box.width*.33)};
        steer(e.clientX);
      }else if(kind==='gun'){
        tapTime=.077;
        finger={id:e.pointerId,x:e.clientX,y:e.clientY,direct};
        if(direct)point(e);
      }
    });
    deck.addEventListener('pointermove',e=>{
      if(!controlsActive())return;
      if(joy?.id===e.pointerId)steer(e.clientX);
      else if(finger?.id===e.pointerId){
        if(finger.direct)point(e);
        else {
          const u=720/innerHeight;
          model.sight(model.s.ax+(e.clientX-finger.x)*u*1.28,model.s.ay+(e.clientY-finger.y)*u);
          finger.x=e.clientX;finger.y=e.clientY;
        }
      }else if(!finger&&e.pointerType==='mouse'&&!e.target.closest('button,#stick'))point(e);
    });
    for(let event of ['pointerup','pointercancel','lostpointercapture'])deck.addEventListener(event,e=>{
      if(e.pointerId===finger?.id)finger=null;
      pointers.delete(e.pointerId);
      if(e.pointerId===joy?.id){joy=null;drag=0;$('rudder').style.transform='';}
    });
    window.addEventListener('keydown',e=>{
      const k=e.key.toLowerCase();
      if(e.ctrlKey||e.metaKey||e.altKey)return;
      if(!deck.hidden&&!e.repeat && (k==='escape'||k==='p')){
        if(phase==='cut')skip();else if(phase==='pause')resume();else pause();
        return;
      }
      if(phase==='cut'&&k===' '&&!e.repeat){e.preventDefault();skip();return;}
      if(!controlsActive()||!['a','d','arrowleft','arrowright','arrowup','w','shift',' '].includes(k))return;
      e.preventDefault();drive();held.add(k);if(k===' '&&!e.repeat)tapTime=.15;
    });
    window.addEventListener('keyup',e=>held.delete(e.key.toLowerCase()));
  }
  function panel(tag,heading,details,actions,image){
    $('instruments').hidden=$('cut').hidden=$('subtitles').hidden=true;
    backdrop=image;
    change('call',tag);change('mission',heading);
    $('msg').innerHTML=details;
    const buttons=$('decide');buttons.replaceChildren();
    for(const [label,fn,style] of actions){
      let b=document.createElement('button');
      b.textContent=label;b.className=style||'';
      b.onclick=fn;buttons.appendChild(b);
    }
    $('radio').hidden=false;
    clearInput();
  }
  function cue(){
    const [name,duration,line,fx]=sequence.items[sequence.index];
    sequence.elapsed=0;
    $('subtitles').hidden=line==null;
    if(line!=null){speak(line);change('subtitles',captions[line]);}
    if(fx==='boom')impact();
    if(fx==='swell')sound(1600,.5,2.3,105,true);
    if(fx==='wheel')sound(84,.22,.77,320);
    engine.cut(name,0);
  }
  function cuts(items,next){
    clearInput();phase='cut';
    $('instruments').hidden=$('radio').hidden=true;
    $('cut').hidden=false;
    sequence={items,next,index:0};last=0;cue();
  }
  function skip(){
    if(phase!=='cut')return;
    const next=sequence.next;
    stopSource(talk);sequence=null;
    $('cut').hidden=$('subtitles').hidden=true;
    next();
  }
  function showRace(ready=false) {
    clearInput();phase=ready?'ready':'race';uiNext=0;
    $('radio').hidden=$('subtitles').hidden=$('cut').hidden=true;
    $('instruments').hidden=false;
    toastTime=accumulator=last=0;
    engine.clear();engine.draw(model,t,0);hud();
  }
  function choice(){
    phase='choice';music(13,.25);
    panel('西堤电台　/　紧急呼叫','还有人没上船',
      '闸门将在十秒后关闭。<br>掉头去接他，回程必须加速。直接过闸更稳妥。',[
        ['掉头救人',()=>divert(true),'gold'],['直接进闸',()=>divert(false)],
      ],'sos0');
  }
  function divert(help){
    if(phase!=='choice')return;
    model.choose(help);music(16,.51);
    const reel=help?[['pilot0',.89,5],['pilot1',.54,null,'wheel'],['rush1',.78,null,'swell']]:[['pilot0',.81,7]];
    cuts(reel.concat([['steel0',1.91,4]]),()=>{music(19.25,.65);showRace();});
  }
  function crossResult(s,r,cash){
    const snowy=s.route===2,win=r.win;
    const failure={
      dark:['信标不足','至少点亮三座信标。碰到发光水圈就能接通电源。'],
      wall:['偏离闸口','接近闸门时提前回正，瞄准两盏绿灯之间的箭头。'],
      late:['航道冰封','前半程就要用加速。驶过信标和补给箱都能恢复动力。'],
      empty:['没能带回装备','击沉拦截艇后，朝金色光柱掌舵，驶入水圈收起装备。'],
      escape:['敌艇逃脱','对准船舷短点射。可以直接按住敌艇，跟着它移动手指。'],
      wreck:['船体破裂','开火后变向，避开敌艇的连射。蓝色补给箱能修船。']
    };
    const name=win?(snowy?'航路重开':'缴获入库'):failure[r.reason][0];
    const counts=new Map();
    for(const id of s.goods)counts.set(id,(counts.get(id)||0)+1);
    const gear=Array.from(counts,([id,n])=>Raid.goods[id][0]+(n>1?' ×'+n:'')).join('、');
    const text=win?(snowy?
      (Raid.facilities(api.data)[4]?'零号港灯塔已经点亮。所有海陆撤离点接应加快 1 秒。':'冰海航线已通。修好港口其余设施，就能点亮灯塔。'):
      gear+'。'+(api.data.run?'已入库，结束当前战局后可配装。':'已入库，点「随船」带去登岸。')):failure[r.reason][1];
    const record=snowy?'信标 '+s.lit+'/5　剩余 '+s.time.toFixed(1)+' 秒':'击沉 '+s.ships+'/4　打捞 '+s.goods.length+' 箱';
    const reward=win?'<strong>港币 +'+cash+'　经验 +'+r.progress.amount+(r.progress.opened.length?'　解锁'+r.progress.opened.join('、'):'')+'　'+r.points+' 分'+(r.record?'　新纪录':'')+'</strong>':'';
    music(win?35:26,.56);
    cuts(win?[[snowy?'steel0':'bridge',1.16,null,'swell'],['home',1.68,7]]:
         [[r.reason==='wreck'?'hands1':snowy?'ice':'bridge',1.15,null,'boom']],()=>{
      phase='result';stopSource(score);
      const primary=snowy||api.data.run?['查看港口',portAfter,'gold']:
        ['去仓库配装',()=>{back(true);api.warehouse();},'gold'];
      const actions=win?[primary,['再来一局',launch],['返回',()=>back(false)]]:
              [['再来一局',launch,'gold'],['回港',()=>back(false)]];
      panel(Voyage.titles[s.route]+'　/　'+(win?'行动完成':'行动失败'),name,
        '<p>'+text+'</p><small>'+record+'　命中 '+s.roundsOnTarget+' / '+s.shots+'</small>'+reward,actions,
        win?'home':snowy?'ice':'bridge');
    });
  }
  function tactical(s,pc,remain){
    const ice=s.route===2;
    change('legName',ice?'冰海突围':'断桥截击');
    $('progression').hidden=false;
    change('progression',ice?'信标 '+s.lit+' / 5　'+(s.lit>=3?'闸门已开启':'还需 '+(3-s.lit)+' 座'):'击沉 '+Math.min(s.ships,2)+' / 2　打捞 '+s.goods.length+' 箱');
    change('timeTitle',ice?'剩余时间':'击沉敌艇');
    change('seconds',ice?s.time.toFixed(1):s.ships+'/4');
    $('seconds').classList.toggle('panic',ice&&s.time<5);
    $('thermo').hidden=false;
    $('temp').style.width=s.heat*100+'%';
    $('temp').classList.toggle('boil',s.cooled>0);
    change('trigger',s.cooled>0?'冷却':'开火');
    const towards=(x,msg)=>Math.abs(x-s.x)<3.45?'保持航向　'+msg:x>s.x?msg+'  →':'←  '+msg;
    const next=(type,m)=>s.objects.filter(o=>o.type===type&&!o.spent&&o.health>0&&o.z>s.z&&o.z-s.z<m).sort((a,b)=>a.z-b.z)[0];
    const loot=next('prize',85);
    if(phase==='ready')return pc?'A / D 掌舵　鼠标瞄准射击　Shift 加速':'左手掌舵，右手按住目标射击';
    if(ice&&remain<95&&s.lit>=3)return towards(0,'对准闸口');
    if(loot&&!s.goods.length)return '靠近金色装备箱';
    if(s.cooled>0)return '机炮过热';
    if(ice&&remain>21.1*s.time&&!s.using&&!s.hot)return pc?'按住 Shift 加速':'长按加速';
    if(!ice&&s.ships>=2&&s.goods.length&&remain<200)return '装备已装船，可以加速返港';
    return '';
  }
  function conclusion(){
    const s=model.s,r=s.result;
    const cash=Voyage.reward(api.data,s);
    if(cash&&r.win){
      r.progress=Raid.award(api.data,r.first?60:25);
      api.persist();
    }
    if(s.route)return crossResult(s,r,cash);
    const reel=r.hero?[['steel0',.75,null,'boom'],['wave1',1.36,null,'swell'],['whale0',2.03],['fold0',1.75]]:
      r.win?[['steel0',.92,null,'swell'],['city0',1.22]]:r.reason==='wreck'?[['hands1',1.1,null,'boom']]:[['steel0',1.13,null,'boom']];
    music(r.hero?28.7:r.win?35.55:26.3,.55);
    cuts(reel,()=>{
      phase='result';stopSource(score);
      const reason=r.win?r.hero?'两个人，都回来了':s.missed?'过闸了，没接到人':'安全过闸':
        r.reason==='late'?'闸门已经关闭':r.reason==='wall'?'撞上了闸墙':'船体破裂';
      const tip=r.win?r.first?'幸存的轮机员加入港口。今后出海，每次修理额外恢复 10 点船体。':
        r.hero?'轮机员已在港口待命，海上修理加成继续生效。':s.missed?'再次出航时，先对准红色信号弹，再转回闸门中间。':'还有人在等一艘回头的船。':
        r.reason==='late'?'长按加速冲向闸口。蓝色补给箱能恢复动力。':
        r.reason==='wall'?'对准两盏绿灯中间的箭头，提前松舵。':
        '按住开火击毁水雷，绕开红色集装箱。蓝色补给箱能修船。';
      const stats='击毁水雷 '+s.kills+'　补给 '+s.repairs+(r.win?'　船体 '+Math.ceil(100*s.hp/s.max)+'%':'　港内装备已保留');
      const cashText=r.win?'<strong>港币 +'+cash+'　经验 +'+r.progress.amount+(r.progress.opened.length?'　解锁'+r.progress.opened.join('、'):'')+'　'+r.points+' 分'+(r.record?'　新纪录':'')+'</strong>':'';
      const actions=r.win&&r.hero?[['海陆搜打撤',()=>back(true),'gold'],['再来一局',launch],['回港',()=>back(false)]]:
        [['再来一局',launch,'gold'],['回港',()=>back(false)]];
      panel(r.win?'西堤　/　已返港':'西堤　/　行动失败',reason,
        '<p>'+tip+'</p><small>'+stats+'</small>'+cashText,actions,
        r.hero?'fold0':r.win?'city0':r.reason==='wreck'?'hands1':'steel0');
    });
  }
  function notice(text,length=1.28){toast=text;toastTime=length;uiNext=0;}
  function handle(e){
    const {name,obj,val}=e;
    if(name==='choice'){
      music(9.25,.37);cuts([['wave0',1.18,2],['sos0',1.38,3]],choice);
    }else if(name==='aboard'){
      cuts([['hands0',1.22,6,'swell']],()=>{showRace();notice('已接上船　对准绿灯',1.45);});
    }else if(name==='end')conclusion();
    else if(name==='miss'){notice('错过了救生筏，立即过闸');}
    else if(name==='alert')sound(799,.108,.26,638);
    else if(name==='hostile'){sound(156,.16,.12,43);sound(1980,.31,.14,315,true);}
    else if(name==='signal'||name==='prize'){
      engine.burst(obj,model.s,'kit');
      sound(512,.13,.23,752);sound(772,.09,.48,1280);
      notice(name==='prize'?'缴获　'+Raid.goods[val][0]:val===3?'供电恢复　闸门已开':'信标已点亮　'+val+'/5',1.06);
    }
    else if(name==='gun'){
      engine.burst(obj,model.s,name);sound(142,.22,.19,37);sound(4600,.37,.14,215,true);
    }else if(name==='hit'||name==='blast'){
      engine.burst(obj,model.s,name);
      if(name==='hit'){impact();notice('船体 −'+val);}
      else{sound(115,.24,.42,29);sound(2170,.46,.8,105,true);}
    }else if(name==='kit'){
      engine.burst(obj,model.s,name);sound(654,.093,.33,1320);
      notice(val?'船体 +'+val+'　动力补充':'补给 +1');
    }
  }
  function hud(){
    const s=model.s,port=s.leg==='port',toRaft=s.leg==='rescue'&&!s.rescued&&!s.missed;
    const remain=Math.ceil(s.toGo-s.z);
    let prompt='';
    change('legName',port?'穿过旧港':toRaft?'靠近信号弹':'穿过闸门');
    change('dist',Math.max(0,toRaft?Math.ceil(78-s.z):remain)+' m');
    $('miles').style.width=(100*clip(s.z/s.toGo))+'%';
    change('timeTitle',port?'击毁水雷':'关闸倒计时');
    change('seconds',port?String(s.kills).padStart(2,'0'):s.time.toFixed(1));
    $('seconds').classList.toggle('panic',!port&&s.time<4.5);
    change('condition',Math.ceil(s.hp/s.max*100)+'%');change('speed',Math.round(s.speed*1.944)+' 节');
    $('lifeWest').style.width=(s.hp/s.max*100)+'%';$('lifeWest').classList.toggle('bad',s.hp<40);
    $('power').style.width=(s.boost/4.6*100)+'%';
    $('throttle').classList.toggle('exhausted',s.hot);
    $('throttle').classList.toggle('lit',s.using);
    $('cannon').classList.toggle('lit',read()[1]);
    const pc=matchMedia('(pointer:fine)').matches;
    $('progression').hidden=$('thermo').hidden=!s.route;
    if(s.route)prompt=tactical(s,pc,remain);
    else if(phase==='ready')prompt=pc?'A / D 掌舵　鼠标瞄准射击　Shift 加速':'左手掌舵，按住目标射击或拖动开火键瞄准';
    else if(port){
      if(s.z<65&&!s.shots)prompt=pc?'用鼠标瞄准水雷':'按住水雷射击';
      else if(s.z>306)prompt='前方有求救信号';
    }else if(toRaft){
      prompt=(s.sign>0?'向右接人  →':'←  向左接人')+(s.using?'':'　长按加速');
    }else if(remain<125 && Math.abs(s.x)>4.6)prompt=s.x>0?'←  向左对准闸口':'向右对准闸口  →';
    else if(s.time*20<remain+3&&!s.using)prompt=pc?'按住 Shift 加速':'长按加速';
    else if(remain<90)prompt='保持在两盏绿灯之间';
    change('tutorial',prompt);
    $('tutorial').classList.toggle('initial',phase==='ready');
    change('westNotice',toastTime>0?toast:'');
    if(motorGain){
      motorGain.gain.setTargetAtTime((phase==='race'?.033:.012)+s.speed*.0012,audio.currentTime,.12);
      drone.frequency.setTargetAtTime(35+s.speed*1.72,audio.currentTime,.12);
    }
  }
  function loop(now){
    if(!phase||phase==='loading'||wasHidden||document.hidden||upright())return;
    const dt=last?clip((now-last)/1000,0,.122):0;last=now;t+=dt;
    if(phase==='cut'){
      const item=sequence.items[sequence.index];
      sequence.elapsed+=dt;
      engine.cut(item[0],sequence.elapsed);
      if(sequence.elapsed>=item[1]){
        if(++sequence.index>=sequence.items.length)skip();
        else cue();
      }
    }else if(phase==='race'||phase==='ready'){
      if(phase==='race'){
        accumulator+=dt;
        while(accumulator>=1/90 && phase==='race'){
          model.tick(1/90,...read());accumulator-=1/90;
          tapTime=Math.max(0,tapTime-1/90);toastTime-=1/90;
          for(const e of model.s.queue.splice(0))handle(e);
        }
      }
      if(controlsActive()){
        engine.draw(model,t,dt);
        if(now>=uiNext){hud();uiNext=now+45;}
      }
    }else if(phase==='choice'||phase==='result'||phase==='pause'){
      if(backdrop)engine.cut(backdrop,t%1000);
      else engine.draw(model,t,0);
      if(phase!=='choice')return;
    }
    if(phase)tickId=requestAnimationFrame(loop);
  }
  function schedule(){
    cancelAnimationFrame(tickId);last=0;tickId=requestAnimationFrame(loop);
  }
  function pause(){
    if(!controlsActive())return;
    paused=phase;phase='pause';
    if(bus)bus.gain.value=0;
    panel(Voyage.titles[route],'航行暂停',[
      '左手掌舵，右手拖动开火键瞄准，也可以直接按住目标射击。',
      '击沉两艘敌艇并捞回至少一个金色箱子。持续开火会过热。',
      '29 秒内点亮三座信标并穿闸。点亮信标能恢复动力。'
    ][route]+'<br>现在回港会放弃本局进度和战利品。',[
      ['继续航行',resume,'gold'],[api.data.sound?'关闭声音':'开启声音',soundToggle],['回港',()=>back(false)]],null);
    schedule();
  }
  async function soundToggle(){
    api.data.sound=!api.data.sound;
    api.persist();$('decide').children[1].textContent=api.data.sound?'关闭声音':'开启声音';
    if(!api.data.sound)stopSound();
    else{await decode();if(phase==='pause'&&api.data.sound){connect();if(bus)bus.gain.value=0;}}
  }
  function resume(){
    if(phase!=='pause'||upright())return;
    if(api.data.sound){
      api.playAudio();
      if(bus)bus.gain.value=.94;
      if(!score)music(model.s.leg==='port'?5:19);
    }
    phase=paused;paused='';$('radio').hidden=true;$('instruments').hidden=false;
    clearInput();hud();schedule();
  }
  let instance=0;
  async function launch(){
    if(api.data.run||!Raid.unlocked(api.data,route))return;
    if(api.data.swim){api.tip('这条航线需要船只，请先在船坞购买并选用。');return;}
    if(!phase&&!api.idle())return;
    if(phase&&phase!=='result'&&phase!=='error')return;
    const session=++instance;
    host();api.start();stopSound();cancelAnimationFrame(tickId);
    deck.hidden=false;phase='loading';t=0;
    if(!engine)engine=Breaker.engine(frame);
    clearInput();
    panel(Voyage.titles[route],'正在出港','正在准备航线…',[['回港',()=>back(false)]],'');

    const visuals=Breaker.preload();
    try{await Promise.race([decode(),new Promise(ok=>setTimeout(ok,1600))]);}catch{}
    const ok=await visuals;
    if(instance!==session)return;
    if(!ok){
      phase='error';panel('资源未载入','暂时无法出港','请检查网络或重新打开完整的游戏包。',[['重试',launch,'gold'],['回港',()=>back(false)]],'');
      return;
    }
    connect();music(0);
    engine.clear();
    model=Voyage.run(crypto.getRandomValues(new Uint32Array(1))[0],route,Raid.facilities(api.data));
    change('trigger','开火');
    if(route){
      const map=route===1?'bridge':'ice';
      music(route===1?3:14,.59);
      cuts([[map,1.47,null,'swell'],['pilot1',.58,null,'wheel']],()=>showRace(true));
      change('subtitles',route===1?'断桥截击　/　击沉两艘，带回装备':'冰海突围　/　点亮三座信标，穿闸撤离');
      $('subtitles').hidden=false;
      schedule();return;
    }
    cuts([['wave0',1.18,0,'swell'],['city0',1.97,1],['pilot1',.52,null,'wheel']],()=>showRace(true));
    schedule();
  }
  function back(sea){
    ++instance;cancelAnimationFrame(tickId);stopSound();clearInput();
    deck.hidden=true;phase='';model=sequence=null;
    picked=true;api.back();
  }
  function background(){
    if(wasHidden)return;
    wasHidden=true;clearInput();api.sleep();
    if(controlsActive())pause();
    if(bus)bus.gain.value=0;
    cancelAnimationFrame(tickId);
    if(audio?.state==='running')audio.suspend().catch(()=>{});
  }
  function foreground(){
    if(document.hidden||upright())return;
    wasHidden=false;api.resume();
    if(phase!=='pause'&&api.data.sound&&audio){
      audio.resume().catch(()=>{});if(bus)bus.gain.value=.94;
    }
    if(phase)schedule();
  }
  function setup(hooks){
    for(const type of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(type,keepSheetOnTop);
    for(const type of ['click','keydown','touchend'])document.addEventListener(type,activate,{capture:true,passive:true});
    api=hooks;input();host();Haven.setup({dock:api.maps,select:api.chooseSite});
    $('pickWest').onclick=()=>pick(0);
    $('pickBridge').onclick=()=>pick(1);
    $('pickIce').onclick=()=>pick(2);
    $('exitTown').onclick=closeTown;
    window.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('town').hidden)closeTown();});
    $('pickSea').onclick=()=>pick(3);
    $('castOff').onclick=launch;
    $('holdCourse').onclick=pause;$('cut').onclick=skip;
    window.addEventListener('resize',()=>{
      host();
      if(upright())background();else { foreground();keepSheetOnTop(); }
    });
    window.addEventListener('pagehide',background);
    window.addEventListener('pageshow',foreground);
    document.addEventListener('visibilitychange',()=>document.hidden?background():foreground());
    window.addEventListener('blur',()=>{if(controlsActive())pause();clearInput();});
    try{window.tap?.onHide?.(background);window.tap?.onShow?.(foreground);}catch{}
    if(upright())wasHidden=true;
  }
  return {setup,storm,host,menu,upright,showTown,side:()=>pick(api.data.zone)};
})();
