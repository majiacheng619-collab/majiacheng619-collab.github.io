/* The original voyage and these three self-contained challenges share a single harbor. */
'use strict';
const BayUI = (() => {
  let round=null, paused=false, timer=0, previous=0, carry=0, intro=0, axis=0, surface, summary;
  const art=id=>hero(id%6,id>=6);
  const pilot=()=>s.bay.pilot;
  const medal=n=>'<span class="medals" aria-label="'+n+' 星">'+'★'.repeat(n)+'<span>'+'★'.repeat(3-n)+'</span></span>';
  const directions=[
    '拖动小船或按左右键，接住金星，避开写着叹号的礁石。',
    '左右移动小船会自动开炮。在海怪穿过灯塔连线前击退它们，最后拦下鲨鱼船长。',
    '翻开两枚相同的贝壳即可配对。用灵光提示短暂看清所有牌，连续配对能加分。',
  ];
  const goals=[
    '36 秒内收集 14 颗星。收集 22 / 31 颗可得二星 / 三星。',
    '守住三波海怪。剩余 2 / 4 点耐久可得二星 / 三星。首领漏防即失败。',
    '在步数用尽前配成 8 对。剩余 2 / 5 步可得二星 / 三星。',
  ];
  const motto=['36 秒 · 躲礁石，捡星星','三波海怪 · 自动炮击','8 对宝藏 · 没有倒计时'];
  function hub(){
    const total=Bay.stars(s.bay);
    const tile=(i,heading,caption,image,route,score)=>
      btn(route,'<span class="bay-art">'+image+'</span><span><strong>'+heading+
        '</strong><small>'+caption+'</small>'+score+'</span><span class="go-wave">›</span>','bay-tile sea-'+i);
    return ['出航大厅',
      '<div class="bay-rank">'+art(pilot())+'<strong>'+Bay.title(total)+'</strong><span>★ '+total+' / 9</span></div>'+
      '<div class="bay-list">'+
      tile(0,'群岛冒险','原有编队 · 海上经营',hero(0),'sail',
        '<em>已探索 '+s.cleared+' / 12 座岛'+(s.cleared===12?' · 无尽潮汐':'')+'</em>')+
      Bay.modes.map((name,i)=>tile(i+1,name,motto[i],[icon(6),sea(2),sea(3)][i],'bay '+i,
        medal(s.bay.medals[i]))).join('')+'</div>'+
      '<small class="bay-note">三项挑战免费开放，集满 3、6、9 星可升级称号。</small>'];
  }
  function preview(mode){
    const id=pilot(),[name,title,desc,extra,hints]=Bay.pilots[id];
    const skill=mode===2?(13+extra)+' 步 · '+(1+hints)+' 次提示':title+' · '+desc;
    return [Bay.modes[mode],
      '<div class="bay-hero sea-'+(mode+1)+'"><span class="bay-actor">'+art(id)+'</span><div><strong>'+
      name+'</strong><small>'+skill+'</small></div></div>'+
      '<p>'+directions[mode]+'</p>'+
      '<div class="skippers" aria-label="选择领队">'+
      Bay.pilots.map((p,i)=>btn('skipper '+i,art(i)+'<span>'+p[0]+'</span>',
        'skipper'+(i===id?' selected':''))).join('')+'</div>'+
      '<div class="bay-best">'+medal(s.bay.medals[mode])+'<b>最高 '+s.bay.records[mode]+' 分</b>'+
      '<span>获胜 '+s.bay.wins[mode]+' 场</span></div>'+
      '<small class="bay-note">'+goals[mode]+'</small>'+
      actions(btn('leaveBay','大厅','light'),btn('beginBay '+mode,'开始挑战'))];
  }
  function playPage() {
    const b=round, puzzle=b.mode===2;
    const picture=id=>[...Array.from({length:6},(_,i)=>art(i)),sea(3),sea(4)][id];
    const board=!puzzle?'':'<div class="shell-grid">'+b.deck.map((id,i)=>
      btn('reveal '+i,'<span class="lid">'+icon(8)+'</span><span class="treasure">'+picture(id)+'</span>','shell')).join('')+'</div>';
    const field='<div class="sea-field"><canvas id="channel" width="720" height="880" aria-label="'+
      directions[b.mode]+'"></canvas><div class="sample-art" aria-hidden="true">'+sea(0)+
      '<div class="helmsman">'+art(b.pilot)+'</div></div><b id="ready"></b></div>';
    return [Bay.modes[b.mode],
      '<div class="bay-status"><span id="bay-left"></span><strong id="bay-mid"></strong><span id="points"></span></div>'+
      (puzzle?board:field)+
      (puzzle?'<div class="bay-foot">'+art(b.pilot)+btn('hint','灵光提示','aqua')+'</div>':
        '<div class="steer"><button aria-label="向左移动" id="port" class="aqua">◀</button>'+
        btn('activate',art(b.pilot)+'<span id="power-name"></span>','gold skill-key')+
        '<button aria-label="向右移动" id="starboard" class="aqua">▶</button></div>')+
      '<small class="bay-help">'+(puzzle?'每翻两张消耗一步 · 连续配对可加分':'拖动或按 ← → 移动 · 空格释放技能')+'</small>'+
      '<div id="bay-pause" hidden><div><h2>暂停航行</h2><p>本局还在，随时可以回来。</p>'+
      actions(btn('leaveBay','结束本局','light'),btn('resumeBay','继续挑战'))+'</div></div>'];
  }
  function resultPage(){
    const b=round;
    const stat=[b.count+' 颗星星','守卫至第 '+b.wave+' 波',b.count+' / 8 对宝藏'][b.mode];
    const total=Bay.stars(s.bay);
    return [b.outcome.won?'挑战成功':'再接再厉',
      '<div class="bay-finish sea-'+(b.mode+1)+'">'+art(b.pilot)+medal(b.outcome.rank)+
      '<b>'+Bay.modes[b.mode]+' · '+b.score+' 分</b></div>'+
      '<h3>'+stat+(summary.record?' · 新纪录！':'')+'</h3>'+
      '<p>'+Bay.title(total)+'　★ '+total+' / 9'+(summary.gained?'　新增 '+summary.gained+' 星':'')+'</p>'+
      card(goals[b.mode])+
      actions(btn('back','换领队','light'),btn('beginBay '+b.mode,'再来一次'))+
      actions(btn('leaveBay','出航大厅','aqua'))];
  }
  function setText(el,v) {if(el&&el.textContent!==String(v))el.textContent=v;}
  function renderCards(){
    const b=round;
    panel.querySelectorAll('.shell').forEach((el,i)=>{
      const paired=b.paired.includes(i);
      const seen=b.open.includes(i)||paired||b.peek>0;
      el.classList.toggle('seen',seen);
      el.classList.toggle('paired',paired);
      el.disabled=seen||!!b.cover;
      const label=b.deck[i]<6?Bay.pilots[b.deck[i]][0]:b.deck[i]===6?'宝箱':'漂流瓶';
      el.setAttribute('aria-label','第 '+(i+1)+' 张，'+(paired?'已配对':seen?label:'未翻开'));
    });
    const hint=panel.querySelector('[data-do="hint"]');
    hint.disabled=!b.hints||!!b.peek||!!b.cover;
    setText(hint,'灵光提示 × '+b.hints);
  }
  function hud(){
    const b=round;
    setText($('points'),b.score+' 分');
    if(b.mode===2){
      setText($('bay-left'),'还剩 '+b.turns+' 步');
      setText($('bay-mid'),b.count+' / 8 对');
      renderCards();
    }else{
      setText($('bay-left'),'♥'.repeat(b.hp)+'♡'.repeat(b.max-b.hp));
      setText($('bay-mid'),b.mode?'第 '+b.wave+' / 3 波':Math.ceil(36-b.time)+' 秒 · ★ '+b.count);
      const skill=panel.querySelector('.skill-key');
      skill.disabled=b.cool>0||intro>0;
      setText($('power-name'),b.cool>0?(b.power>0?'生效 ':'冷却 ')+Math.ceil(b.power||b.cool)+' 秒':Bay.pilots[b.pilot][1]);
      $('ready').hidden=intro<=0;
      if(intro>0)setText($('ready'),intro>.55?'准备':'出发！');
    }
  }
  function stop(){
    cancelAnimationFrame(timer);
    previous=timer=axis=carry=0;
    surface=null;
  }
  function complete(){
    stop();
    summary=Bay.settle(s.bay,round);
    if(!summary)return;
    update();
    go('bayResult',true);
    if(round.outcome.won)chime();
    else if(s.sound)note(194,.21);
  }
  function frame(ts){
    timer=0;
    if(current!=='arcade'||paused)return;
    if(document.hidden)return pause();
    const delta=previous?Math.min(.12,(ts-previous)/1000):0;
    previous=ts;
    const b=round;
    if(intro>0)intro=Math.max(0,intro-delta);
    else {
      carry+=delta;
      while(carry>=1/60 && !b.outcome){
        Bay.tick(b,axis);carry-=1/60;
      }
    }
    if(b.outcome)return complete();
    if(surface){
      const events=b.events.splice(0);
      for(const e of events)surface.emit(e);
      const cue=events.find(e=>e.type!=='spark');
      if(cue&&s.sound)note({hurt:140,power:900,star:810,hit:320}[cue.type],.12,0,.04);
      surface.draw();
    }
    hud();
    if(b.mode!==2||b.cover||b.peek)timer=requestAnimationFrame(frame);
    else previous=0;
  }
  function schedule(){
    if(!timer&&!paused&&current==='arcade')timer=requestAnimationFrame(frame);
  }
  function pause(){
    if(current!=='arcade'||paused)return;
    paused=true;
    cancelAnimationFrame(timer);timer=previous=axis=0;
    $('bay-pause').hidden=false;
    panel.querySelector('[data-do="resumeBay"]').focus({preventScroll:true});
  }
  function resume(){
    if(!paused||current!=='arcade')return;
    paused=false;$('bay-pause').hidden=true;
    panel.querySelector('.close').focus({preventScroll:true});
    schedule();
  }
  function bindControls(){
    const canvas=$('channel');
    if(!canvas)return;
    surface=WaterFX.surface(canvas,round);
    let pointer=null;
    function move(e){
      if(paused||pointer!==e.pointerId)return;
      const box=canvas.getBoundingClientRect();
      round.target=Bay.clamp((e.clientX-box.left)*360/box.width,26,334);
    }
    canvas.addEventListener('pointerdown',e=>{
      if(paused)return;
      canvas.setPointerCapture(e.pointerId);pointer=e.pointerId;move(e);
    });
    canvas.addEventListener('pointermove',move);
    canvas.addEventListener('lostpointercapture',()=>{pointer=null;});
    for(const [id,dir] of [['port',-1],['starboard',1]]){
      const el=$(id);
      el.addEventListener('pointerdown',e=>{
        if(paused)return;
        el.setPointerCapture(e.pointerId);axis=dir;
        round.target=Bay.clamp(round.x+dir*36,26,334);
      });
      el.addEventListener('lostpointercapture',()=>{axis=0;});
      el.addEventListener('click',e=>{
        if(!e.detail&&!paused)round.target=Bay.clamp(round.target+dir*55,26,334);
      });
    }
  }
  function begin(mode) {
    stop();
    round=Bay.create(mode,pilot());
    intro=mode===2?0:1.5;
    paused=false;
    go('arcade',current==='bayResult');
    const close=panel.querySelector('.close');
    close.innerHTML='<span class="pause-symbol">Ⅱ</span>';
    close.setAttribute('aria-label','暂停挑战');
    bindControls();
    hud();schedule();
  }
  function action(name,id){
    if(name==='skipper'){
      s.bay.pilot=id;
      update();go(current,true);
      return true;
    }
    if(name==='beginBay'){begin(id);return true;}
    if(name==='leaveBay'){
      stop();round=null;paused=false;trail=[];go('modes',true);return true;
    }
    if(current!=='arcade')return false;
    if(name==='resumeBay'){resume();return true;}
    if(name==='close'||name==='back'){paused?resume():pause();return true;}
    if(paused)return true;
    if(name==='activate'&&!intro)Bay.usePower(round);
    if(name==='reveal'&&Bay.reveal(round,id)&&s.sound)note(round.open.length?535:960,.1);
    if(name==='hint')Bay.hint(round);
    hud();schedule();
    return true;
  }
  function init(){
    document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
    window.addEventListener('blur',()=>{axis=0;});
    window.addEventListener('keydown',e=>{
      if(current!=='arcade'||paused||round.mode===2)return;
      if(['ArrowLeft','ArrowRight','Space','KeyA','KeyD'].includes(e.code)){
        e.preventDefault();
        if(e.code==='Space'){if(!e.repeat)action('activate');return;}
        axis=e.code==='ArrowLeft'||e.code==='KeyA'?-1:1;
      }
    });
    window.addEventListener('keyup',e=>{
      if(['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(e.code))axis=0;
    });
  }
  return {pages:{modes:hub,bay:preview,arcade:playPage,bayResult:resultPage},action,pause,init};
})();
