/* Original 16-bar miniature. All sound is local, synthesized in the browser.
   The audio clock, rather than the animation frame rate, sets the tempo. */
(() => {
  'use strict';
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(!Audio||!document.querySelector('[data-portfolio-ui]')||location.pathname.endsWith('/404.html'))return;
  const key='mjc-score-bar',beat=60/74;
  // Low note, open voicing, and a small upper melody in eighth notes.
  const chords=[
    [38,57,61,64,66], [45,57,59,64,66], [47,54,57,62,66], [42,54,57,61,64],
    [43,55,59,62,66], [38,54,57,61,64], [40,55,59,62,66], [45,55,59,62,64]
  ];
  const phrases=[
    [69,0,76,0,73,0,0,71], [69,0,64,0,0,0,66,0],
    [66,0,0,69,74,0,73,0], [69,0,0,64,0,0,0,0],
    [71,0,74,0,78,0,0,76], [73,0,69,0,0,0,64,0],
    [67,0,71,0,74,0,0,69], [71,0,0,0,69,0,0,0],
    [66,0,69,0,0,73,76,0], [71,0,69,0,64,0,0,0],
    [74,0,0,73,0,69,66,0], [64,0,0,0,0,61,0,0],
    [62,0,67,0,71,0,74,0], [73,0,0,69,66,0,0,0],
    [67,0,71,0,0,74,0,76], [69,0,0,64,0,0,0,0]
  ];
  let audio,bus,output,delay,next,timer,step=0,leaving=false;
  function tone(midi,at,length,volume,pan,pad=false){
    const voice=audio.createGain(),panner=audio.createStereoPanner?.();
    const attack=pad ? .74 : .02;
    voice.gain.setValueAtTime(0,at);
    voice.gain.linearRampToValueAtTime(volume,at+attack);
    voice.gain.exponentialRampToValueAtTime(.00003,at+length);
    if(panner){panner.pan.value=pan;voice.connect(panner).connect(bus);}
    else voice.connect(bus);
    const fundamental=440*Math.pow(2,(midi-69)/12);
    // Detuned, slowly beating pads underneath a bell with a short glass overtone.
    const partials=pad?[[1,1],[1.003,.53]]:[[1,1],[2.001,.23],[3.012,.065]];
    for(const [ratio,level] of partials){
      const osc=audio.createOscillator(),amp=audio.createGain();
      osc.frequency.value=fundamental*ratio;
      amp.gain.setValueAtTime(level,at);
      if(ratio>2)amp.gain.exponentialRampToValueAtTime(.0001,at+.7);
      osc.connect(amp).connect(voice);
      osc.start(at);osc.stop(at+length+.01);
    }
  }
  function schedule(){
    if(audio.state!=='running'||document.hidden||leaving)return;
    const now=audio.currentTime;
    if(next<now)next=now+.04;
    while(next<now+.68){
      const bar=Math.floor(step/8),i=step%8;
      const chord=chords[bar%8],note=phrases[bar][i];
      if(!i){
        tone(chord[0],next,beat*6,.14,0,true);
        chord.slice(1).forEach((n,j)=>tone(n,next+.055*j,beat*7,.047,j*.29-.43,true));
      }
      if(note)tone(note,next,beat*3.5,(i%2 ? .083 : .116),.19*Math.sin(step*.49));
      if(i===3||i===6)tone(chord[i===3?1:2],next+.028,beat*2.6,.041,i===3?-.51:.5);
      step=(step+1)%128;
      next+=beat/2;
    }
  }
  // A dry attack followed by a pitched droplet stays audible on phone speakers.
  // The short, quieter second partial shares the score's filtered delay.
  const hint=document.querySelector('[data-sound-hint]');
  let announced=false,lastCue=-Infinity;
  function cue(kind){
    if(audio?.state!=='running'||leaving||document.hidden)return;
    const now=audio.currentTime;
    if(now-lastCue<.14)return;
    lastCue=now;
    const [note,end]=kind==='open'?[74,81]:kind==='tab'?[76,81]:
      kind==='search'?[81,76]:kind==='link'?[69,76]:[74,78];
    tone(note,now+.004,.30,.175,-.12);
    tone(end,now+(kind==='open' ? .11 : .044),kind==='open' ? .94 : .32,.115,.16);
  }
  function sync(){
    clearInterval(timer);
    if(!audio)return;
    if(hint)hint.hidden=audio.state==='running'||leaving||document.hidden;
    if(audio.state!=='running')return;
    if(document.hidden||leaving){audio.suspend().catch(()=>{});return;}
    output.gain.setTargetAtTime(1.48,audio.currentTime,.014);
    if(!announced){announced=true;cue('open');}
    schedule();timer=setInterval(schedule,220);
  }
  function start(gesture=false){
    if(document.hidden||leaving||audio?.state==='running')return;
    if(!audio){
      try {audio=new Audio({latencyHint:'interactive'});} catch {return;}
      output=audio.createGain();output.gain.value=0;output.connect(audio.destination);
      bus=audio.createBiquadFilter();bus.type='lowpass';bus.frequency.value=3900;
      bus.connect(output);
      delay=audio.createDelay(2);delay.delayTime.value=beat*.75;
      const feedback=audio.createGain();feedback.gain.value=.30;
      bus.connect(delay).connect(feedback);
      feedback.connect(output);feedback.connect(delay);
      next=audio.currentTime+.15;
      audio.addEventListener('statechange',sync);
      sync();
    }
    // Some WebKit versions require resume() inside touchend itself.
    if(audio.state!=='running'&&(gesture||announced))audio.resume().catch(()=>{});
  }
  function engage(e){
    if(!e.isTrusted||e.metaKey||e.ctrlKey||e.altKey||e.repeat||e.button>0)return;
    if(e.type==='pointerdown'&&e.pointerType!=='mouse')return;
    start(true);
    if(!announced||!e.target.closest)return;
    // Mouse presses already sound on pointerdown. Ignore the follow-up click.
    if(e.type==='pointerup'&&e.pointerType==='mouse'||e.type==='click'&&e.detail>0)return;
    if(e.type==='keydown'&&!['Enter',' '].includes(e.key))return;
    const button=e.target.closest('button,a,summary,[role="button"]');
    if(button?.matches('[data-studio-tab]'))return;
    if(button||e.target.closest('[data-era-hero]')){
      cue(button?.closest('[data-sprite]')?'search':button?.matches('a')?'link':'drop');
    }
  }
  for(const name of ['pointerdown','pointerup','touchend','keydown','click']){
    document.addEventListener(name,engage,{passive:true,capture:true});
  }
  document.addEventListener('portfolio-work-change',()=>cue('tab'));
  function park(){
    clearInterval(timer);
    if(!audio)return;
    output.gain.cancelScheduledValues(audio.currentTime);
    output.gain.setValueAtTime(0,audio.currentTime);
    if(audio.state==='running')audio.suspend().catch(()=>{});
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)park();
    else start();
  });
  addEventListener('pagehide',()=>{
    leaving=true;park();
    if(announced){
      try {sessionStorage.setItem(key,String(Math.ceil(step/8)%16));} catch {}
    }
  });
  addEventListener('pageshow',event=>{
    leaving=false;
    if(event.persisted)start();
  });
  try {
    const bar=sessionStorage.getItem(key);
    if(bar!==null&&/^(?:[0-9]|1[0-5])$/.test(bar))step=Number(bar)*8;
  } catch {}
  // Let the browser decide whether playback may begin before the first tap.
  start();
})();
