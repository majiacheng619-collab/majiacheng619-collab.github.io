'use strict';
// On-foot simulation. Rooms, corpses, supply lockers and the breaker survive reboarding.
// Positions are local to the current site. 25 units = one metre.
const Shore = (() => {
  const L=typeof module==='undefined'?Loadout:require('./loadout');
  const G=typeof module!=='undefined'?require('./outfit.js'):Outfit;
  const F = typeof module !== 'undefined' ? require('./frontier.js') : Frontier;
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y),
    angle = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
  const fuses=F.offset+10202; // Existing set of four ceramic fuses.
  const firstPier=r=>!!r.relief&&r.operation===3&&r.swim&&!r.zone&&r.sector==null;
  const boat = { x: 720, y: 1212, name: '登船' },
    mast = { x: 720, y: 137, name: '电台' };
  const scene = (r) => r.rooms[r.station!=null?30+r.foot*20+r.station:r.foot+(r.lower?15:0)];
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  const emit = (r, type, msg = '', n = 0, o = r.marine) => r.fx?.push({ type, msg, x: o.x, y: o.y, val: n });
  const rnd = (seed) => () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const themes = [
    ['拆解车间', '备件库', '工具箱', 0, 1],
    ['船台总装', '动力舱', '机械柜', 2, 0],
    ['客运候厅', '寄存间', '行李柜', 5, 4],
    ['配油工段', '泵房', '油料箱', 6, 2],
    ['查验大厅', '保税仓', '封存柜', 7, 3],
    ['信号中枢', '监听室', '通信柜', 3, 7],
    ['海事医院', '急诊室', '药品柜', 4, 5],
    ['潜水基地', '减压舱', '装备柜', 5, 7],
  ];
  const weapon = (m) => F.arms[m.weapon];
  // Optional lower deck. The sea valve or circuit breaker is always on the far side.
  function below(r, top) {
    const rand = rnd(top.seed ^ r.seed ^ 0x43b120);
    const variant = top.kind % 3,
      kind = top.kind;
    const l = {
      lower: true,
      kind,
      seed: top.seed ^ 1983,
      flip: top.flip,
      power: false,
      secured: false,
      blocks: [],
      cases: [],
      guards: [],
      trails: [],
      lever: { x: top.flip ? 245 : 1195, y: 154, name: ['排水阀', '隔离开关', '通风机'][variant] },
      lift: { x: 720, y: 1185, name: '返回上层' },
      hazards: [],
      shock: 0,
    };
    const box = (x, y, w, h, k = 0) => l.blocks.push({ x: top.flip ? 1440 - x - w : x, y, w, h, k });
    box(48, 42, 1344, 28);
    box(48, 70, 27, 1152);
    box(1365, 70, 27, 1152);
    box(48, 1222, 1344, 28);
    if (variant === 0) {
      box(75, 820, 580, 37);
      box(819, 820, 302, 37);
      box(320, 443, 1045, 30);
      box(315, 613, 242, 83, 1);
      box(992, 539, 88, 98, 2);
      box(643, 227, 110, 206, 2);
      box(1155, 945, 109, 117, 2);
    } else if (variant === 1) {
      box(447, 273, 36, 251);
      box(447, 711, 36, 512);
      box(946, 70, 38, 719);
      box(682, 739, 108, 130, 2);
      box(1068, 412, 165, 123, 1);
      box(75, 592, 185, 62, 1);
      box(480, 417, 259, 86, 1);
      box(367, 161, 147, 84, 1);
    } else {
      box(250, 420, 76, 577, 1);
      box(512, 574, 154, 197, 2);
      box(871, 492, 374, 72, 1);
      box(912, 774, 108, 251, 1);
      box(511, 70, 28, 317);
      box(749, 310, 237, 76, 1);
    }
    // The security shutter protects the far locker. Restore power to open it.
    box(75, 287, 200, 28, 5);
    box(275, 69, 27, 246);
    box(275, 286, 132, 29);
    for (let [x, y] of [
      [695, 990],
      [765, 671],
      [515, 188],
      [1150, 321],
    ]) {
      l.hazards.push({ x: top.flip ? 1440 - x : x, y, phase: rand() * 4 });
    }
    const add = (x, y, name, items) => l.cases.push({ x: top.flip ? 1440 - x : x, y, name, items });
    add(172, 172, '封存物资', [18, F.roll(rand, 7, true), F.roll(rand, 3, true), F.roll(rand, 2, true)]);
    add(205, 1079, '密封筒', [F.roll(rand, themes[kind][3], true), 30, 29]);
    add(1190, 727, '军械柜', [26, 27, F.roll(rand, 6, true)]);
    const guard = (x, y, k) => {
      const hp = 95 + r.zone * 11;
      l.guards.push({
        x: top.flip ? 1440 - x : x,
        y,
        home: top.flip ? 1440 - x : x,
        dir: 1.57,
        hp,
        max: hp,
        k,
        gun: k === 2 ? 26 : 24,
        cd: 0,
        alert: 0,
        warn: 0,
        stun: 0,
        phase: rand() * 6,
        hit: 0,
        walk: 0,
      });
    };
    guard(809, 612, 1);
    guard(1034, 215, 2);
    return l;
  }
  const belowName = (l) => l.station!=null?stops[l.station]: ['积水泵舱', '高压配电室', '密闭货舱'][l.kind % 3];
  const pulse = (h, r) => (r.seconds + h.phase) % 4;
  function lift(r) {
    const l = scene(r);
    if (!l.power && !l.lower) return '先接通侧厅配电箱。';
    delete l.floor;
    if(l.station!=null){
      const point=r.rooms[r.foot].rail;delete r.station;r.lower=false;
      Object.assign(r.marine,{x:point.x,y:point.y+41,vx:0,vy:0,v:0,dir:-piHalf,pitch:-.027,dash:0});return 'lift';
    }
    if (l.lower) r.lower = false;
    else {
      r.rooms[r.foot + 15] ??= below(r, l);
      r.lower = true;
    }
    const deck = scene(r);
    Object.assign(r.marine, { x: deck.lift.x, y: deck.lift.y - 28, dir: -Math.PI / 2 });
    return 'lift';
  }

  function create(r, s) {
    const seed = (F.seedOf(r.sector ?? 5000, r.zone) ^ Math.imul(s.id + 1, 9409381)) >>> 0;
    const rand = rnd(seed),
      loot = rnd(seed ^ r.seed),
      flip = !!(seed & 2);
    const level = s.area < 1 ? 0 : s.area < 3 ? 1 : 2,
      kind = s.theme ?? (s.id === 2 ? 6 : s.area),
      theme = themes[kind];
    const l = {
      kind,
      seed,
      flip,
      power: false,
      secured: false,
      blocks: [],
      cases: [],
      guards: [],
      trails: [],
      lift: { x: flip ? 202 : 1238, y: 800, name: '货梯' },
      lever: { x: flip ? 1230 : 210, y: 655, name: '配电箱' },
    };
    const box = (x, y, w, h, k = 0) => l.blocks.push({ x: flip ? 1440 - x - w : x, y, w, h, k });
    // Perimeter, returns and protected side storage. The emergency bus controls the rolling shutter.
    box(48, 42, 1344, 28);
    const outdoors=[0,1,3,5,7].includes(kind);
    const wallEnd=outdoors?867:936;
    box(48,70,27,wallEnd-70);box(1365,70,27,wallEnd-70);
    box(48,wallEnd,27,1222-wallEnd,4);box(1365,wallEnd,27,1222-wallEnd,4);
    box(48,1222,550,28,4);box(842,1222,550,28,4);
    const offset = (Math.floor(rand() * 3) - 1) * 56;
    box(75, 878, 555 + offset, 27);
    box(817 + offset, 878, 548 - offset, 27);
    const gap = 560 + Math.floor(rand() * 124);
    box(387, 70, 26, gap - 70);
    box(387, gap + 190, 26, 878 - gap - 190);
    box(1005, 70, 26, 400);
    box(1005, 640, 26, 238);
    box(1005, 470, 26, 170, 5);
    box(413, 368, 205 + offset, 27);
    box(823 + offset, 368, 182 - offset, 27);
    // Cargo lanes have different cover heights and shooting angles at each landing.
    box(446, 474 + rand() * 55, 101, 68, 1);
    box(858, 687 + rand() * 59, 114, 69, 1);
    box(448, 697, 60, 67, 2);
    box(885, 180, 65, 92, kind === 3 ? 2 : 1);
    box(157, 389, [2, 4, 6].includes(kind) ? 120 : 72, 98, kind === 3 ? 2 : 1);
    box(1127, 357, 150, 68, 1);
    box(1176, 603, 91, 121, 2);
    box(175, 977, 171, 98, 1);
    box(1076, 1010, 183, 83, 1);
    if(kind!==3&&kind!==5)box(472, 995, 91, 63, 2);
    if(kind!==1&&kind!==7)box(914, 1070, 91, 72, 1);
    if(kind===3||kind===5)box(476,1041,86,90,1);
    if(kind===1||kind===7)box(896,930,86,84,2);
    if (seed % 3 === 1) box(465, 169, 93, 120, 1);
    if (seed % 3 === 2) box(775, 492, 110, 67, 2);
    if (level > 0) box(685, 566, 71, 82, 3);
    const item = (f, rare = false) => F.roll(loot, f, rare);
    function add(x, y, name, items) {
      l.cases.push({ x: flip ? 1440 - x : x, y, name, items });
    }
    // A first trip always pays for the jetty if the player brings the two bundles home.
    const welcome = [F.offset + 5 * 2 + 1, F.offset + 3000 + 5 * 2 + 1];
    add(755, 1040, theme[2], [
      ...(firstPier(r)&&s.id===0&&r.relief===fuses?[fuses]:[]),
      ...r.holds[s.id].items,
      ...(s.id === 0 && !r.zone && r.sector == null ? welcome : [item(theme[3]), item(theme[4])]),
    ]);
    add(1248, 1145, '急救柜', [28, item(4),F.device(loot,2,level)]);
    add(272, 212, theme[1], [item(theme[3], true), item(theme[4]), item(Math.floor(loot() * 8)), 29]);
    add(559, 620, '周转箱', [item(0), item(1), item(theme[3]), item(Math.floor(loot() * 8))]);
    add(1184, 190, '保险柜', [
      item(7, true),
      item(3, true),
      item(theme[4], true),
      25 + Math.floor(loot() * 2),
      27,
      30,
    ]);
    add(542, 121, '军需箱', [item(theme[3], true), item(6), item(2), item(5), 23 + Math.floor(loot() * 4)]);
    const guard = (x, y, k) => {
      const hp = [56, 83, 111][k] + r.zone * 10;
      l.guards.push({
        x: flip ? 1440 - x : x,
        y,
        home: flip ? 1440 - x : x,
        dir: 1.57,
        hp,
        max: hp,
        k,
        gun: 23 + (k === 2 ? 3 : k === 1 ? 1 : rand() < 0.3 ? 2 : 0),
        cd: 0,
        alert: 0,
        warn: 0,
        stun: 0,
        phase: rand() * 6,
        hit: 0,
        walk: 0,
      });
    };
    // Someone waiting by the lifeboat must still be brought back alive.
    if(!r.evacuated&&!r.passenger&&s.id===2&&r.zone===0&&r.sector==null)
      l.survivor={x:flip?1117:323,y:1112,name:'接应轮机员'};
    guard(724, 733, 0);
    guard(730, 247, level === 2 ? 2 : 1);
    if (level || r.zone) guard(230, 534, 0);
    if (level === 2 || r.zone === 2) guard(1173, 516, 1);
    l.rail={x:flip?855:585,y:1108,name:'港区货运线'};
    return l;
  }

  const tracks=['船坞线','仓储线','检修线','深水线'];
  const stops='修船台 理货站 旧闸口 铸造厂 干船坞 保税区 冷藏站 货栈南库 集装箱场 海关北库 配电所 机务段 锅炉房 牵引站 车辆段 泵站 进水渠 隧道口 避难所 深水码头'.split(' ');
  const conditions=['地面积水','备用照明','巡逻增援','满载货车','装甲守卫','封闭侧道','应急药站','狙击岗','停电检修','漏电警报','补给中转','近距伏击'];
  const cargoKinds=[0,1,2,3,0,1,4,5,1,7,3,2,6,3,2,6,0,5,4,7];
  function depot(r,id){
   const top=r.rooms[r.foot],seed=top.seed^Math.imul(id+1,0x2c1b3c6d),rng=rnd(seed),loot=rnd(seed^r.seed);
   const line=Math.floor(id/5),stage=id%5,rule=(id+Math.abs(top.seed)%12)%12;
   const kind=cargoKinds[id],mirror=!!(seed&8),x=a=>mirror?1440-a:a;
   const l={lower:true,station:id,rule,kind,seed,flip:mirror,blocks:[],cases:[],guards:[],trails:[],hazards:[],shock:0,power:false,
    lift:{x:720,y:1180,name:'港口升降梯'},lever:{x:x(1215),y:205,name:'道岔开关'}};
   if(stage<4)l.rail={x:720,y:137,name:stops[id+1]};
   const b=(a,y,w,h,k=0)=>l.blocks.push({x:mirror?1440-a-w:a,y,w,h,k});
   b(48,42,1344,28);b(48,70,27,1152);b(1365,70,27,1152);b(48,1222,1344,28);
   b(75,328,246,22,5);b(321,70,29,280);
   // The island platform always leaves two clear routes to the switch.
   const track=410+Math.floor(rng()*42);
   for(let j=0;j<3;j++){
    let yy=446+j*207+Math.floor(rng()*40);
    b(track,yy,103,174,6);
    if((id+j)%4!==0)b(943,yy-70,99,159,rule===3?6:1);
    b(135+Math.floor(57*rng()),yy,123,76,(j+line)%2+1);
    if((j+id)%2)b(1110,yy+65,141,67,2);
   }
   if(rule===5)b(1010,618,319,29);
   if(rule===3)b(824,757,99,136,1);
   if(line===1)b(580,420,164,76,1);
   if(line===2)b(770,527,80,118,2);
   if(line===3)b(588,688,124,77,1);
   for(let j=0;j<stage;j++)b(568+((id+j)%2)*194,269+j*199,49,49,2);
   for(let j=0;j<(rule===9?5:rule===0?4:rule===8?0:2);j++)l.hazards.push({x:x(615+j%2*182),y:899-j*144,phase:rng()*4});
   const stash=(a,y,name,items)=>l.cases.push({x:x(a),y,name,items});
   stash(209,185,'关封箱',[F.device(loot,kind,stage),F.roll(loot,kind,true),F.roll(loot,7,true),stage===4?18:3]);
   stash(838,1005,rule===6?'医疗箱':'工具箱',[F.device(loot,rule===6?2:5,stage),F.roll(loot,kind),rule===6?30:28]);
   stash(1270,1018,'器材箱',[F.device(loot,(kind+4)%8,stage),F.roll(loot,kind,true),27]);
   stash(413,191,'军需箱',[F.weaponIds[1+Math.floor(loot()*6)],F.device(loot,5,stage),F.roll(loot,kind,true)]);
   if(rule===10||rule===3)stash(966,229,'转运箱',[F.device(loot,7,4),F.roll(loot,1,true),29]);
   const guards=[[702,rule===11?836:607],[1155,311],[376,736],[842,373],[1128,834],[841,910]];
   for(let j=0;j<2+(stage>=2?1:0)+(stage===4?1:0)+(rule===2?2:0);j++){
    const [a,y]=guards[j],k=rule===7&&j===0?2:(stage+j)%3,hp=54+stage*8+9*r.zone+(rule===4?35:0);
    l.guards.push({x:x(a),home:x(a),y,dir:piHalf,hp,max:hp,k,gun:stage>=2&&k===1?(line%2?F.ak:F.m4):[23,24,26][k],cd:0,alert:0,warn:0,stun:0,phase:rng()*6,hit:0,walk:0});
   }
   return l;
  }
  const piHalf=Math.PI*.5;
  function trains(r,id){
   const old=scene(r);
   if(!old?.rail||near(r)!==old.rail||!Number.isInteger(id)||id<0||id>=20)return false;
   if(old.station==null?(id%5||old.lower):(!old.power||id!==old.station+1||id%5===0))return false;
   r.rooms[30+r.foot*20+id]??=depot(r,id);
   r.station=id;r.lower=true;
   Object.assign(r.marine,{x:720,y:1121,vx:0,vy:0,v:0,dir:-piHalf,pitch:-.025,dash:0});
   stopSearch(r);return true;
  }
  function enter(r, s) {
    if (r.foot != null || !s) return '请先靠近码头。';
    const h = r.holds[s.id];
    if (!h.opened && s.lock) {
      const i = r.cargo.indexOf(16);
      if (i < 0) return '缺少海关门卡，去旧渡口值班室。';
      L.remove(r,i);
    }
    h.opened = true;
    r.rooms[s.id] ??= create(r, s);
    h.items = [];
    r.lower = false;delete r.station;
    r.rooms[s.id].rail??={x:r.rooms[s.id].flip?855:585,y:1108,name:'港区货运线'};
    r.foot = s.id;
    r.hold = 0;
    r.exit = -1;
    r.search = null;
    r.vx = r.vy = 0;
    Object.assign(r.marine, { x: 720, y: 1160, pitch:-.027, vx:0,vy:0, dir: -Math.PI / 2, v: 0, walk: 0 });
    return '';
  }
  function near(r) {
    const m = r.marine,
      l = scene(r);
    const opts = [
      ...l.cases.filter((b) => b.items.length||b.rounds>0),
      ...(l.survivor&&!r.passenger?[l.survivor]:[]),
      ...(!l.power ? [l.lever] : []),
      ...(!l.lower ? [...(!l.secured ? [mast] : []), boat] : []),
      l.lift,...(l.rail?[l.rail]:[]),
    ];
    return opts
      .filter((o) => dist(o, m) < (o === boat ? 94 : 89) && !obstructed(l, o, m))
      .sort((a, b) => dist(a, m) - dist(b, m))[0];
  }
  function interact(r) {
    const o = near(r),
      l = scene(r);
    if(r.marine.toss||r.marine.wrap)return '双手正在忙。';
    if(l.thrown&&(o===boat||o===l.lift||o===l.rail))return '震撼弹尚未引爆。';
    if (!o) return '靠近箱子、配电箱或码头。';
    if(movingSearch(r)){stopSearch(r);return '已收起';}
    if(o===l.survivor){
      if(r.swim)return '接应轮机员需要船只。';
      r.passenger=true;delete l.survivor;return '轮机员已上船。撤离后可加入港口。';
    }
    if (o === boat) {
      delete l.floor;
      if(r.swim)r.hp=r.marine.hp;
      if(firstPier(r)&&r.foot===0&&r.retrieved&&r.cargo.includes(r.relief)&&
         !r.claims.length&&!r.radioGate&&r.gates.length===2){
        r.radioGate={x:-246,y:1250,time:4,name:'南堤接应',eastWest:true};
        r.gates.push(r.radioGate);
        r.mark='exit2';r.exit=-1;r.hold=0;
      }
      r.foot = null;
      return 'board';
    }
    if(o===l.rail){
      if(l.station==null)return 'lines';
      if(!l.power)return '先去北侧扳动道岔。';
      return trains(r,l.station+1)?'lift':'线路终止';
    }
    if (o === l.lift) return lift(r);
    if (o === l.lever) {
      l.power = true;
      if(l.station!=null){
       r.manifests??=[];if(!r.manifests.includes(l.station))r.manifests.push(l.station);
       return l.rail?'封存库已开，北端通往'+l.rail.name:'终点站。封存库已开，从南侧升降梯返港。';
      }
      return l.lower ? '危险解除 · 封存物资已解锁。' : '电力恢复，侧翼保险库和货梯已开启。';
    }
    if (o === mast) {
      if (l.guards.some((g) => g.hp > 0)) return '还有守卫，先清理附近的房间。';
      l.secured = true;
      const id = F.key(r, r.foot);
      if (!r.claims.includes(id)) r.claims.push(id);
      return '电台接通。回到船上并撤离，即可驻守。';
    }
    if(o.revealed==null){
      o.revealed=o.name==='寄放包'?o.items.length:0;
      const id=o.items.find(F.armIndex);
      o.cal=F.armIndex(id);
      o.rounds=id?Math.ceil(F.arms[o.cal][3]*.75):['工具箱','军需箱','装备柜','急救柜'].includes(o.name)?10:0;
    }
    const m=r.marine;
    m.dash=0;m.inspect={i:l.cases.indexOf(o),time:0};
    m.facing=true;
    emit(r,'zip');
    return 'case';
  }
  function movingSearch(r) {
    const scan=r.marine.inspect;
    return scan&&r.foot!=null?scene(r).cases[scan.i]:null;
  }
  function stopSearch(r){delete r.marine.inspect;}
  function searchTick(r,dt){
    const o=movingSearch(r);if(!o)return;
    const t=r.marine.inspect;
    if(near(r)!==o){stopSearch(r);return;}
    if(o.revealed<o.items.length){
      t.time+=dt;
      if(t.time>=.51){
        o.revealed++;t.time=0;emit(r,'rustle');
      }
    }
  }
  function salvageAmmo(r){
    const box=movingSearch(r);
    if(!box?.rounds||box.revealed<box.items.length||near(r)!==box)return false;
    const fitted=L.roundsFit(r,box.cal,box.rounds);
    if(!fitted)return false;
    F.ammo(r.marine).reserve[box.cal]+=fitted;box.rounds-=fitted;
    if(!box.items.length&&!box.rounds)stopSearch(r);
    emit(r,'loaded');return true;
  }
  function take(r, index, bin) {
    const o = near(r);
    if (
      !o?.items || movingSearch(r)!==o || index>=o.revealed ||
      !Number.isInteger(index) ||
      index < 0 ||
      index >= o.items.length
    )
      return false;
    const k=o.items[index];
    if(bin!==undefined&&bin!=='safe'&&!(bin==='ship'&&L.crane(r,k)))return false;
    if(L.add(r,k,bin,bin==='ship').error)return false;
    if(firstPier(r)&&r.foot===0&&!r.lower&&k===r.relief&&scene(r).cases[0]===o)r.retrieved=true;
    o.items.splice(index,1);
    if(F.armIndex(k)&&(o.guardLoot||o.name.endsWith('背囊'))){
      r.captured??=[];
      if(!r.captured.includes(k))r.captured.push(k);
    }
    o.revealed--;
    if(!o.items.length&&!o.rounds)stopSearch(r);
    emit(r,'rustle');
    return true;
  }
  // Full mounts can trade the weapon in hand for a revealed weapon, atomically.
  // The old gun stays in this same locker. Magazine counts follow the original calibre.
  function exchange(r,index,commit=false) {
    const m=r.marine,o=movingSearch(r);
    if(!o||!m.weapon||m.wrap||m.toss||near(r)!==o||!Number.isInteger(index)||index<0||index>=o.revealed)return false;
    const id=o.items[index],to=F.armIndex(id),old=F.weaponIds[m.weapon];
    if(!to||m.weapon===to||L.snapshot(r).armed.has(to))return false;
    const b=F.ammo(m);
    const test={...m,rounds:{chambers:[...b.chambers],reserve:[...b.reserve]}};
    F.equip(test,to);
    if(L.check({...r,marine:test}))return false;
    if(!commit)return true;
    o.items[index]=old;F.equip(m,to);
    if(o.guardLoot||o.name.endsWith('背囊')){
      r.captured??=[];if(!r.captured.includes(id))r.captured.push(id);
    }
    emit(r,'rack');return true;
  }
  function discard(r, i) {
    if (!Number.isInteger(i) || i < 0 || i >= r.cargo.length || [3, 6, 16].includes(r.cargo[i])) return false;
    const l = scene(r),
      m = r.marine;
    const b = l.cases.find((b) => dist(b, m) < 34 && b.name === '寄放包');
    if(['ship','safe'].includes(L.snapshot(r).bins[i]))return false;
    const k=L.remove(r,i);
    if (b){b.items.push(k);b.revealed=b.items.length;}
    else l.cases.push({ x: m.x, y: m.y, name: '寄放包', items: [k] });
    return true;
  }
  function solid(l, b) {
    return b.k !== 5 || !l.power;
  }
  function walk(l, o, x, y) {
    const rad = 17;
    for (const [axis, d] of [
      ['x', x],
      ['y', y],
    ]) {
      if (!d) continue;
      const prior=o[axis];
      o[axis] += d;
      const hits=(cx,cy,hx,hy)=>{
        if(Math.abs(o.x-cx)>=hx||Math.abs(o.y-cy)>=hy)return;
        const centre=axis==='x'?cx:cy,extent=axis==='x'?hx:hy;
        if(Math.abs(prior-centre)>=extent)o[axis]=centre-Math.sign(d)*extent;
      };
      if(l.rail)hits(l.rail.x,l.rail.y,46,14);
      if(l.station!=null)hits(l.lever.x,l.lever.y,28,19);
      for(const c of l.cases)if(!/背囊|寄放包/.test(c.name))hits(c.x,c.y,22,16);
      if(!l.lower)for(let i of [-1,1]){
        hits(720+i*171,954,36,15);hits(720+i*225,942,27,15);
      }
      for (const b of l.blocks) {
        if (
          !solid(l, b) ||
          o.x <= b.x - rad ||
          o.y <= b.y - rad ||
          o.x >= b.x + b.w + rad ||
          o.y >= b.y + b.h + rad
        )
          continue;
        o[axis] = d > 0 ? b[axis] - rad : b[axis] + (axis === 'x' ? b.w : b.h) + rad;
      }
    }
    o.x = clamp(o.x, 94, 1346);
    o.y = clamp(o.y, 89, 1214);
  }
  function cut(l, p, dx, dy, range) {
    for(let j=l.rail?-1:0;j<l.blocks.length;j++){
      const b=j<0?{x:l.rail.x-32,y:l.rail.y-2,w:64,h:4,k:0}:l.blocks[j];
      if (!solid(l, b)) continue;
      const x0 = (b.x - p.x) / (dx || 1e-10),
        x1 = (b.x + b.w - p.x) / (dx || 1e-10),
        y0 = (b.y - p.y) / (dy || 1e-10),
        y1 = (b.y + b.h - p.y) / (dy || 1e-10),
        enter = Math.max(0, Math.min(x0, x1), Math.min(y0, y1));
      if (enter <= Math.min(Math.max(x0, x1), Math.max(y0, y1))) range = Math.min(range, enter);
    }
    return range;
  }
  function obstructed(l, a, b) {
    if(a===l.rail||b===l.rail)return cut({...l,rail:null},a,b.x-a.x,b.y-a.y,1)<1;
    return cut(l, a, b.x - a.x, b.y - a.y, 1) < 1;
  }
  const barrel=m=>m.dir+(m.kick||0);
  function target(r){
    const m=r.marine,l=scene(r),dx=Math.cos(barrel(m)),dy=Math.sin(barrel(m));
    let hit=null,best=cut(l,m,dx,dy,weapon(m)[4]);
    for(const g of l.guards){
      if(g.hp<=0)continue;
      let x=g.x-m.x,y=g.y-m.y,d=x*dx+y*dy;
      if(d>0&&d<=best&&Math.abs(x*dy-y*dx)<8&&Math.abs(.65+d*.04*Math.tan(m.pitch||0))<.92){hit=g;best=d;}
    }
    return hit;
  }
  function reload(r) {
    const m = r.marine,
      w = weapon(m);
    if(m.toss||m.wrap||m.reload||m.mag===w[3])return false;
    if(!F.ammo(m).reserve[m.weapon]){
      const i=L.charge(r,m.weapon);
      if(i<0||F.activate(r,i))return false;
    }
    stopSearch(r);emit(r,'rack');m.reload = w[5] * (r.officer === 1 ? 0.8 : 1)*G.reload(r);
    return true;
  }
  // A live throw belongs to this floor. Its clock advances with simulation time, never UI time.
  // Horizontal position is in chart units. z and vz are metres and metres per second.
  const release=.30,follow=.25,fuse=1.02;
  function projectile(r,dt) {
    const m=r.marine,l=scene(r);
    if(l.flare&&(l.flare.left-=dt)<=0)delete l.flare;
    if(m.toss>0){
      const before=m.toss;
      m.toss=Math.max(0,m.toss-dt);
      if(before>follow&&m.toss<=follow){
        const dx=Math.cos(m.dir),dy=Math.sin(m.dir),range=Math.max(0,cut(l,m,dx,dy,13)-1);
        const angle=clamp((m.pitch||0)+.181,-.72,.61),speed=13.4*Math.cos(angle)*25;
        l.thrown={x:m.x+dx*range,y:m.y+dy*range,z:1.51-.44*(m.low||0),
          vx:dx*speed+(m.vx||0)*.35,vy:dy*speed+(m.vy||0)*.35,vz:13.4*Math.sin(angle),age:0,spin:0};
        dt=Math.max(0,dt-(before-follow));
        emit(r,'rustle');
      }
    }
    const q=l.thrown;
    if(!q)return;
    // Swept collision prevents tunnelling at 30 fps, even through a narrow rail.
    for(let rest=Math.min(dt,fuse-q.age);rest>1e-8;){
      const h=Math.min(rest,1/120);
      rest-=h;q.age+=h;
      for(const a of ['x','y']){
        const v='v'+a,d=q[v]*h,sign=Math.sign(d);
        if(!sign)continue;
        const free=cut(l,q,a==='x'?sign:0,a==='y'?sign:0,Math.abs(d)+1)-1;
        q[a]+=sign*Math.max(0,free);
        if(free+1e-7<Math.abs(d)){q[v]*=-.42;q.vz*=.91;}
      }
      q.z+=q.vz*h-4.905*h*h;q.vz-=9.81*h;
      if(q.z<.046){
        q.z=.046;
        if(q.vz<-.55){
          q.vz*=-.31;q.vx*=.57;q.vy*=.57;
          emit(r,'rack','',0,q);
        }else{
          q.vz=0;q.vx*=Math.exp(-h*6);q.vy*=Math.exp(-h*6);
        }
      }
      if(q.z>3.55){q.z=3.55;q.vz*=-.25;}
      q.spin+=h*Math.min(14,Math.hypot(q.vx,q.vy)*.06);
    }
    if(q.age<fuse-1e-7)return;
    for(const g of l.guards){
      if(g.hp<=0||g.target)continue;
      const d=dist(g,q);
      if(d<358&&!obstructed(l,g,q)){
        const face=Math.cos(g.dir-angle(g,q));
        g.stun=Math.max(g.stun||0,(3.85-2.64*d/358)*(face<-.36?.64:1));
        g.warn=0;
      }else if(d<530){
        g.tx=q.x;g.ty=q.y;g.alert=2.8;
      }
    }
    l.flare={x:q.x,y:q.y,z:q.z,left:.19};
    if(!obstructed(l,m,q)&&Math.cos(m.dir-angle(m,q))>.47)
      m.burst=.076*clamp(1-dist(m,q)/441,0,1);
    emit(r,'blast','',0,q);
    delete l.thrown;
  }
  function dress(r,index=-1) {
    const m=r.marine;
    if(m.wrap||m.toss)return '双手正在忙。';
    if(m.hp>=m.max)return '生命已满。';
    if(m.dash)return '停下冲刺后再包扎。';
    const key=index<0?-1:r.cargo[index];
    if(index<0?!m.heal:!Number.isInteger(key)||L.describe(key).kind!=='急救')return '缺少急救用品。';
    const from=index<0?'issue':L.snapshot(r).bins[index];
    if(!['bag','pocket','rig','issue'].includes(from))return '请先取出急救用品。';
    m.medical={key,from};m.inspectGun=0;
    m.wrap=m.wrapTime=(key===30?1.14:1.65)*(1-(r.wear?.fit[2]||0)*.045)+(from==='bag'?.65:0);
    stopSearch(r);emit(r,'zip');return '';
  }
  function cancelWrap(m){
    m.wrap=0;delete m.medical;delete m.wrapTime;
  }
  function finishWrap(r) {
    const m=r.marine,{key,from}=m.medical||{key:-1};
    cancelWrap(m);
    if(m.hp>=m.max)return;
    if(key===-1){
      if(!m.heal)return;
      m.heal--;m.hp=Math.min(m.max,m.hp+(r.officer?48:65));
    }else{
      // Resolve again after a pause. Dropping or moving a dressing cannot consume a different item.
      const bins=L.snapshot(r).bins;
      const i=r.cargo.findIndex((k,i)=>k===key&&bins[i]===from);
      if(i<0||L.describe(key).kind!=='急救'||(F.equipment(key)?F.activate:F.use)(r,i))return;
    }
    emit(r,'loaded');
  }
  function gear(r, what) {
    const m = r.marine;
    if (what === 'boost' && !m.sprint) {
      m.crouch=false;m.sprint = 4;
      m.dash = 0.87;
      return true;
    }
    if(what==='fix'&&!m.heal&&m.hp<m.max){
      const t=L.snapshot(r);
      const options=r.cargo.map((k,i)=>({k,i})).filter(({k,i})=>
        ['rig','pocket'].includes(t.bins[i])&&L.describe(k).kind==='急救');
      // Spend a matching dressing before opening a full recovery kit.
      const value=k=>k===28?45:k===30?200:10+((k-F.total)%11)*6;
      const score=k=>Math.abs(value(k)-(m.max-m.hp))+(value(k)<m.max-m.hp?100:0);
      options.sort((a,b)=>score(a.k)-score(b.k));
      if(options.length)return !dress(r,options[0].i);
    }
    if(what==='fix')return !dress(r);
    if(what==='smoke'&&!m.toss&&!scene(r).thrown){
      if(!m.flash){const i=L.quick(r,29);if(i>=0)F.use(r,i);}
      if(!m.flash)return false;
      cancelWrap(m);stopSearch(r);m.inspectGun=0;m.flash--;m.toss=release+follow;
      emit(r,'zip');
      return true;
    }
    return false;
  }
  function ray(r, p, a, range, power) {
    const l = scene(r),
      m = r.marine,
      dx = Math.cos(a),
      dy = Math.sin(a),
      enemy = p !== m;
    let d = cut(l, p, dx, dy, range),
      victim;
    for (const o of enemy ? [m] : l.guards) {
      if (o.hp <= 0) continue;
      const x = o.x - p.x,
        y = o.y - p.y,
        s = x * dx + y * dy;
      const height=1.57-.44*(m.low||0)+s*.04*Math.tan(m.pitch||0);
      const width=height>1.58?.18:height>1?.34:.235;
      if (s >= 0 && s <= d && (enemy?Math.abs(dx*y-dy*x)<12&&!(m.crouch&&p.aimHeight>1.34):
        height>=0&&height<=1.88&&Math.abs(dx*y-dy*x)*.04<width)) {
        if(!enemy&&height>1.58)power=Math.round(power*1.8);
        victim = o;
        d = s;
      }
    }
    l.trails.push({ x: p.x, y: p.y, b: p.x + dx * d, c: p.y + dy * d, ttl: 0.14, enemy, pitch:enemy?0:m.pitch||0 });
    if (!victim) return;
    if (enemy) {
      G.hit(r,p.aimHeight>(m.crouch?1.22:1.56)?0:1,power,p.k);
      m.hit = 0.3;cancelWrap(m);stopSearch(r);
      emit(r, 'damage');
      return;
    }
    r.gunnery.damage += Math.min(power, victim.hp);
    victim.hit = 0.17;m.confirm=.13;victim.alert=4;victim.tx=m.x;victim.ty=m.y;
    if(victim.target){emit(r,'hit','',power,victim);return;}
    victim.hp -= power;
    emit(r, 'hit', '', power, victim);
    if (victim.hp <= 0) {
      r.boardKills++;
      l.cases.push({
        x: victim.x,
        y: victim.y,
        guardLoot:true,
        name: ['巡守背囊', '班长背囊', '狙击手背囊'][victim.k],
        items: [
          victim.gun,
          victim.k ? 27 : 28,
          F.roll(rnd(r.seed + r.boardKills * 726471), victim.k ? 3 : 5),
        ],
      });
      victim.fell=r.seconds; emit(r,'fall','',0,victim);
    }
  }
  function tick(r, input, dt) {
    const m = r.marine,
      l = scene(r),
      w = weapon(m);
    for (const k of ['wait', 'sprint', 'dash', 'hit', 'burst']) if (m[k] > 0) m[k] = Math.max(0, m[k] - dt);
    if (m.reload&&!m.wrap&&!m.toss) {
      m.reload = Math.max(0, m.reload - dt);
      if (!m.reload) {
        const ammo=F.ammo(m).reserve,qty=Math.min(w[3]-m.mag,ammo[m.weapon]);
        m.mag+=qty;ammo[m.weapon]-=qty;
        emit(r, 'loaded');
      }
    }
    if (l.lower && !l.power) {
      l.shock = Math.max(0, l.shock - dt);
      for (const h of l.hazards)
        if (!l.shock && pulse(h, r) > 3 && dist(h, m) < 76) {
          l.shock = 1.5;
          m.hp = Math.max(0, m.hp - 22);
          m.hit = 0.3;
          emit(r, 'damage');
          emit(r, 'radio', '环境伤害 −22 · 去北侧关闭危险源');
        }
    }
    const x = input.x || 0,
      y = input.y || 0,
      v = Math.hypot(x, y);
    if(input.fire||v>.1||m.hit||m.dash){stopSearch(r);if(m.wrap)cancelWrap(m);}
    if(m.wrap>0){
      m.wrap=Math.max(0,m.wrap-dt);
      if(!m.wrap)finishWrap(r);
    }
    searchTick(r,dt);
    m.kick=(m.kick||0)*Math.exp(-dt*9);m.confirm=Math.max(0,(m.confirm||0)-dt);
    const loadFactor=L.mobility(r);
    m.low=(m.low||0)+((m.crouch?1:0)-(m.low||0))*(1-Math.exp(-dt*16));
    const speed=G.speed(r)*(m.crouch?.49:1)*(l.rule===0&&!l.power?.72:1)*Math.min(1,v)*154*loadFactor*F.packs[r.bag][3]*(m.dash?1.82:1)*(input.fire?.68:1);
    const inertia=1-Math.exp(-dt*18);
    m.vx=(m.vx||0)+inertia*((v?x/v:0)*speed-(m.vx||0));
    m.vy=(m.vy||0)+inertia*((v?y/v:0)*speed-(m.vy||0));
    m.v=Math.hypot(m.vx,m.vy);
    if(m.v>2){
      const x0=m.x,y0=m.y;walk(l,m,m.vx*dt,m.vy*dt);
      const step=dist(m,{x:x0,y:y0});
      m.walk+=step/13;
      m.stride=Math.atan2(m.vy,m.vx);
      if(step>.05&&Math.floor(m.walk/Math.PI)!==m.heel){m.heel=Math.floor(m.walk/Math.PI);emit(r,'foot');}
    }
    if(Number.isFinite(input.aim)&&!m.inspect){
      m.dir=input.aim;m.facing=true;if(Number.isFinite(input.pitch))m.pitch=input.pitch;
      if(input.reach>0)m.reach=input.reach;
    }else if(!m.facing&&v)m.dir=Math.atan2(y,x);
    projectile(r,dt);
    const aim=barrel(m);
    l.trails = l.trails.filter((o) => (o.ttl -= dt) > 0);
    if(input.fire&&!m.reload&&!m.wait&&m.mag&&!m.wrap&&!m.toss){
      m.mag--;
      m.wait = w[2];
      m.last = r.seconds;
      r.gunnery.fired++;
      l.brass??=[];
      const side=m.dir+Math.PI*.47+Math.cos(r.seconds*12)*.31,d=24+9*Math.sin(r.seconds*99);
      l.brass.push({x:m.x+d*Math.cos(side),y:m.y+d*Math.sin(side)});
      if(l.brass.length>42)l.brass.shift();
      emit(r, 'fire');
      const before = r.gunnery.damage;
      for (let j = 0; j < w[6]; j++) ray(r, m, aim + (j - (w[6] - 1) / 2) * 0.046, w[4], w[1]);
      if (r.gunnery.damage > before) r.gunnery.hits++;
      m.kick=Math.min(.13,m.kick+[.036,.022,.044,.10,.108,.051,.026][m.weapon]*(m.crouch?.72:1)*(1+m.v/190));m.flashAt=r.seconds;
      if(!m.mag)reload(r);
    }
    for (const g of l.guards) {
      if (g.hp <= 0) continue;
      for (const k of ['stun', 'cd', 'alert', 'hit']) g[k] = Math.max(0, g[k] - dt);
      if (g.stun) continue;
      const d=dist(g,m),angleTo=angle(g,m),line=!obstructed(l,g,m);
      const heard=(m.last>r.seconds-.19&&d<625)||(!m.crouch&&m.v>65&&d<(m.dash?325:130))||(m.inspect&&d<139);
      const light=l.rule===8&&!l.power&&!r.lamp?.56:l.rule===1&&!l.power?1.17:1;
      const sight=line&&d<[361,404,498][g.k]*light&&(g.alert||d<142||Math.cos(g.dir-angleTo)>-.08);
      if(sight||heard){
        g.tx=m.x;g.ty=m.y;g.alert=3.8;
      }
      if(g.alert&&g.tx!=null)g.dir=Math.atan2(g.ty-g.y,g.tx-g.x);
      if(sight&&!g.warn&&!g.cd){
        g.duration=[.49,.39,.69][g.k]+.11*Math.cos(g.phase+r.seconds);
        g.warn=g.duration;
        // Sample the vertical aim at the start of the warning, before any last-second duck.
        g.aimHeight=(m.crouch?.92:1.25)+.36*Math.sin(g.phase*7.2+r.seconds*4.7);
        g.aim=angleTo+(.105-.026*g.k)*Math.sin(g.phase*2+r.seconds*6);
      }
      if(g.warn){
        g.warn=Math.max(0,g.warn-dt);
        if(!g.warn){
          emit(r,'fire','',0,g);g.flashAt=r.seconds;
          ray(r,g,g.aim,550,[12,17,32][g.k]+r.zone*2);
          g.cd=(g.k===2?1.54:.92)+.31*Math.sin(g.phase+r.seconds);
          g.phase+=.37;
        }
        g.v=0;
      }else{
        let a=g.dir,step=0;
        if(sight){
          const side=Math.sin(1.4*r.seconds+g.phase);
          if(d>260){step=44;}
          else if(Math.abs(side)>.42){a+=Math.sign(side)*Math.PI/2;step=49;}
        }else if(g.alert){
          if(Math.hypot(g.tx-g.x,g.ty-g.y)>32)step=57;
        }else{
          if(!g.path){g.path=1;g.startY=g.y;}
          if(Math.abs(g.x-g.home)>67&&(g.x-g.home)*g.path>0)g.path*=-1;
          a=g.path>0?0:Math.PI;
          g.dir=Math.PI*.5-g.path*.87+.41*Math.sin(r.seconds*1.13+g.phase);
          step=Math.cos(r.seconds*.94+g.phase)>-.47?26:0;
        }
        const ox=g.x,oy=g.y;
        if(step)walk(l,g,Math.cos(a)*step*dt,Math.sin(a)*step*dt);
        const delta=Math.hypot(g.x-ox,g.y-oy);
        g.v=dt?delta/dt:0;g.stride=a;
        if(step&&!delta&&!g.alert)g.path*=-1;
        const prev=Math.floor(g.walk/Math.PI);
        g.walk+=delta/12;
        if(d<242&&Math.floor(g.walk/Math.PI)!==prev)emit(r,'foot','',1,g);
      }
    }
  }
  return {
    fuses,firstPier,release,follow,fuse,dress,tracks,stops,conditions,cargoKinds,trains,themes, movingSearch, stopSearch, salvageAmmo, barrel,
    belowName,
    pulse,
    boat,
    mast,
    enter,
    interact,
    take,exchange,
    discard,
    near,
    tick,
    gear,
    reload,
    scene,
    weapon,
    target,
    obstructed,
    solid,
    cut,
  };
})();
if (typeof module !== 'undefined') module.exports = Shore;
