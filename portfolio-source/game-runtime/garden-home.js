(function(root){'use strict';const E=GardenEngine,U=GardenUI,A=GardenArt;
const decorations=[['sunpot','sunbud',0,'太阳花盆'],['seedpot','seed',0,'投手花盆'],['pebble','rock',0,'鹅卵石'],['frostpot','frost',5,'霜铃花盆'],['pumpkin','lobber',10,'南瓜花盆'],['lantern','lantern',15,'院中灯'],['twinpot','twinbud',20,'双生花盆'],['wallpot','wall',25,'倔强守卫'],['moonpot','moonbud',30,'月光花盆'],['skypot','skyreed',35,'望天花盆'],['stormpot','storm',45,'雷铃摆件'],['trophy','trophy',50,'金星奖杯']];
const themes=['morning','noon','dusk','night'],worldNames=['清晨','正午','黄昏','夜战'];
function layout(p){const raw=p.home||{theme:'morning',items:[]},theme=themes.indexOf(raw.theme)<=Math.floor(Math.min(19,p.cleared)/5)?raw.theme:'morning',used=new Set();return {theme:themes.includes(theme)?theme:'morning',items:(Array.isArray(raw.items)?raw.items:[]).filter(v=>{if(!v)return false;const d=decorations.find(d=>d[0]===v.id);if(!d||d[2]>E.totalStars(p)||!Number.isInteger(v.slot)||v.slot<0||v.slot>17||used.has(v.slot))return false;used.add(v.slot);return true;})};}
const point=n=>({x:170+n%6*130,y:210+Math.floor(n/6)*125});
function decoration(c,d,x,y){const colors=A.ACCESSIBLE;c.save();c.translate(x,y);c.fillStyle=colors.muted;c.globalAlpha=.16;c.beginPath();c.ellipse(0,30,34,9,0,0,Math.PI*2);c.fill();c.globalAlpha=1;if(d[1]==='rock'){for(let i=0;i<3;i++){c.fillStyle=i===1?colors.light:colors.muted;c.beginPath();c.ellipse(-18+i*18,15-i%2*6,12,7,-.3,0,Math.PI*2);c.fill();}}else if(d[1]==='trophy'){c.fillStyle=colors.focus;c.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?12:27;c.lineTo(Math.cos(a)*r,Math.sin(a)*r);}c.closePath();c.fill();c.fillRect(-4,14,8,16);c.fillRect(-18,29,36,7);}else{c.fillStyle=colors.muted;c.beginPath();c.moveTo(-24,11);c.lineTo(24,11);c.lineTo(17,35);c.lineTo(-17,35);c.closePath();c.fill();A.plant(c,d[1],0,-4,0,.78);}c.restore();}
function paint(c,p,selection=-1){
 const h=layout(p),index=themes.indexOf(h.theme),s=E.create(index*5,611,undefined,20,{showcase:true});
 const world=root.GardenWorld?.get();
 s.level={...s.level,id:'HOME',name:{zh:'我的院子'},rows:[0,1,2,3,4],fog:false};
 s.guards.fill(false);s.obstacles=[];s.plants=[];
 if(world){
   for(const v of h.items){
     const type=decorations.find(d=>d[0]===v.id)[1];
     if(E.PLANTS[type])s.plants.push({...point(v.slot),type,stage:'adult'});
   }
 }
 const solid=world?.paint(c,s,{reduced:true});
 c.canvas.dataset.renderer=solid?'webgl2':'canvas';
 if(!solid){s.plants=[];A.scene(c,s,{effects:[],reduced:true,performanceTier:'low'});}
 for(let i=0;i<18;i++){
   const v=h.items.find(item=>item.slot===i),d=v&&decorations.find(row=>row[0]===v.id);
   const xy=point(i),pt=solid?world.project(xy.x,xy.y):xy;
   if(d&&(!solid||!E.PLANTS[d[1]]))decoration(c,d,pt.x,pt.y);
   if(!d||i===selection){
     c.save();c.strokeStyle=i===selection?'#fff6ad':'#ffffe699';c.lineWidth=i===selection?5:2;
     c.setLineDash([8,6]);c.beginPath();c.ellipse(pt.x,pt.y+15,41,18,0,0,Math.PI*2);c.stroke();c.restore();
   }
 }
}
function border(c,p){const h=layout(p);for(const v of h.items.slice(0,6)){const d=decorations.find(d=>d[0]===v.id);c.save();c.globalAlpha=.7;c.scale(.5,.5);decoration(c,d,220+v.slot%6*290,117);c.restore();}}
root.GardenHome={layout,decorations,paint,border};if(document.body.dataset.page!=='home')return;
const $=id=>document.getElementById(id),canvas=$('home-canvas'),ctx=canvas.getContext('2d');let p=U.progress(),chosen='sunpot',slot=0,lastPad=[],repeat=0,previous=null;
const note=s=>$('home-message').textContent=s,name=d=>(d[3]),position=n=>('第 '+(Math.floor(n/6)+1)+' 排 · 第 '+(n%6+1)+' 格');
$('home-message').setAttribute('aria-live','polite');$('home-message').setAttribute('aria-atomic','true');
const bank=document.createElement('p');bank.className='star-bank';bank.id='home-stars';$('home-theme').before(bank);
const hint=document.createElement('p');hint.className='muted';hint.id='home-help';hint.textContent='1. 选摆件。2. 点院子放置，或在下方选位置后点“放在这里”。星星只用来解锁，可重复摆放，不会扣除。';$('home-items').before(hint);
const spotLabel=document.createElement('label');spotLabel.htmlFor='home-spot';spotLabel.textContent='选中位置';
const spotSelect=document.createElement('select');spotSelect.id='home-spot';
const placeButton=document.createElement('button');placeButton.className='button primary';placeButton.type='button';placeButton.textContent='放在这里';placeButton.onclick=()=>place();
const undoButton=document.createElement('button');undoButton.className='button';undoButton.type='button';undoButton.textContent='撤销上一步';undoButton.disabled=true;
$('home-items').after(spotLabel,spotSelect,placeButton,undoButton);
canvas.setAttribute('aria-describedby','home-help home-message');
function refresh(){const h=layout(p),current=h.items.find(v=>v.slot===slot);spotSelect.innerHTML=Array.from({length:18},(_,i)=>{const item=h.items.find(v=>v.slot===i),d=item&&decorations.find(d=>d[0]===item.id);return '<option value="'+i+'">'+U.esc(position(i)+' · '+(d?name(d):'空位'))+'</option>';}).join('');spotSelect.value=String(slot);$('home-remove').disabled=!current;undoButton.disabled=!previous;canvas.setAttribute('aria-label','我的院子。'+position(slot)+' · '+(current?name(decorations.find(d=>d[0]===current.id)):'空位')+('。方向键选位置，回车放置。'));paint(ctx,p,slot);}
function remember(){previous=JSON.parse(JSON.stringify(layout(p)));}
function save(message){p.home=layout(p);U.saveProgress(p);refresh();note(message+' '+('已保存到这台设备。'));}
function place(){const d=decorations.find(d=>d[0]===chosen);if(!d||E.totalStars(p)<d[2])return;const existing=layout(p).items.find(v=>v.slot===slot);if(existing?.id===chosen){note('这里已经摆着'+name(d)+('。可换一个位置。'));return;}remember();p.home=layout(p);p.home.items=p.home.items.filter(v=>v.slot!==slot);p.home.items.push({slot,id:chosen});save(name(d)+('已放在')+position(slot)+(existing?'，原摆件已替换。':'。'));if(!root.matchMedia?.('(prefers-reduced-motion: reduce)').matches)navigator.vibrate?.(8);}
function controls(){const stars=E.totalStars(p);bank.textContent='已获得 '+stars+(' ★ · 解锁后永久免费使用');$('home-items').setAttribute('aria-label','选择院子摆件');$('home-items').innerHTML=decorations.map(d=>{const locked=stars<d[2],detail=locked?('还需 '+(d[2]-stars)+' 颗星解锁'):'已解锁 · 免费摆放';return '<button type="button" class="deck-card" data-decoration="'+d[0]+'" aria-pressed="'+(chosen===d[0])+'" '+(locked?'disabled':'')+'><span>'+U.esc(name(d))+'</span><small>'+U.esc(detail)+'</small></button>';}).join('');for(const b of $('home-items').querySelectorAll('button'))b.onclick=()=>{chosen=b.dataset.decoration;for(const item of $('home-items').querySelectorAll('button'))item.setAttribute('aria-pressed',String(item===b));placeButton.textContent='放置'+name(decorations.find(d=>d[0]===chosen));note('已选择'+name(decorations.find(d=>d[0]===chosen))+('。点院子中的位置放置；也可选择位置后点放置按钮。'));};$('home-theme').innerHTML=themes.map((t,i)=>'<option value="'+t+'" '+(Math.floor(p.cleared/5)<i?'disabled':'')+'>'+(worldNames[i])+(Math.floor(p.cleared/5)<i?(' · 通关 '+(i*5)+' 关解锁'):'')+'</option>').join('');$('home-theme').value=layout(p).theme;}
spotSelect.onchange=()=>{slot=Number(spotSelect.value);refresh();note(position(slot)+('已选中。点“放置”摆放，或移除这里的摆件。'));};
canvas.onpointerup=e=>{const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*1000/r.width,y=(e.clientY-r.top)*620/r.height;let n=0,best=Infinity;for(let i=0;i<18;i++){const q=point(i),pt=canvas.dataset.renderer==='webgl2'?root.GardenWorld.get().project(q.x,q.y):q,dist=Math.hypot(x-pt.x,y-pt.y);if(dist<best){best=dist;n=i;}}if(best>90)return;slot=n;place();refresh();};
canvas.onkeydown=e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter',' '].includes(e.key))return;e.preventDefault();if(e.key==='Enter'||e.key===' '){place();return;}if(e.key==='ArrowLeft')slot=Math.floor(slot/6)*6+(slot%6+5)%6;else if(e.key==='ArrowRight')slot=Math.floor(slot/6)*6+(slot%6+1)%6;else if(e.key==='ArrowUp')slot=(slot+12)%18;else slot=(slot+6)%18;refresh();note(position(slot)+' · '+('按回车放置'));};
$('home-theme').onchange=()=>{remember();p.home=layout(p);p.home.theme=$('home-theme').value;document.documentElement.dataset.world=E.LEVELS[themes.indexOf(p.home.theme)*5].theme;save('已切换为'+(worldNames[themes.indexOf(p.home.theme)])+('。'));};
$('home-remove').onclick=()=>{if(!layout(p).items.some(v=>v.slot===slot))return;remember();p.home=layout(p);p.home.items=p.home.items.filter(v=>v.slot!==slot);save(position(slot)+('已清空。'));};
undoButton.onclick=()=>{if(!previous)return;p.home=previous;previous=null;$('home-theme').value=p.home.theme;document.documentElement.dataset.world=E.LEVELS[themes.indexOf(p.home.theme)*5].theme;save('已撤销上一步。');};
$('home-photo').onclick=()=>{try{paint(ctx,p);const a=document.createElement('a');a.download='my-sprout-garden.png';a.href=canvas.toDataURL('image/png');a.click();note('院子照片已准备下载。若未自动保存，请查看浏览器的下载列表。');}catch(error){note('照片未能导出，请重试。你的院子仍已保存。');}finally{paint(ctx,p,slot);}};
controls();refresh();note('先选一件摆件，再点院子放置。所有已解锁摆件均可免费重复使用。');document.documentElement.dataset.world=E.LEVELS[themes.indexOf(layout(p).theme)*5].theme;
function pad(now){const gp=navigator.getGamepads?.()?.find(g=>g?.connected);if(gp){const keys=[14,15,12,13],map=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter'];for(let i=0;i<keys.length;i++)if(gp.buttons[keys[i]]?.pressed&&(!lastPad[keys[i]]||now-repeat>220)){canvas.focus();canvas.dispatchEvent(new KeyboardEvent('keydown',{key:map[i]}));repeat=now;}lastPad=gp.buttons.map(b=>b.pressed);}requestAnimationFrame(pad);}requestAnimationFrame(pad);
})(globalThis);
