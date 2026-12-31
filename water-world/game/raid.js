'use strict';
// Single authoritative simulation for the browser, the route tests and the portfolio demo.
// Sea units correspond to 0.23 metres each. Each round owns its inventory until the exit signal completes.
const Raid = (() => {
  const L=typeof module==='undefined'?Loadout:require('./loadout');
  const PI = Math.PI,
    TAU = 2 * PI,
    limit = 1900;
  const clamp = (n, l, h) => Math.max(l, Math.min(h, n));
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const bearing = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
  function random(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }
  const ships = [
    {
      name: '鸬鹚',
      kind: '港务拖船',
      hp: 110,
      speed: 112,
      bays: 4,
      price: 280,
      description: '可逐级改建为巡艇、游艇和豪华游轮。',
    },
    {
      name: '夜隼',
      kind: '截击艇',
      hp: 95,
      speed: 175,
      bays: 5,
      price: 1280,
      description: '追得上快艇，也能甩开追兵。',
    },
    {
      name: '远山',
      kind: '装甲货轮',
      hp: 215,
      speed: 94,
      bays: 8,
      price: 2350,
      description: '双层船壳，适合穿过交叉火力。',
    },
  ];
  const guns = [
    {
      name: '单管机枪',
      power: 10,
      range: 412,
      rate: 0.2,
      mag: 12,
      reload: 1.7,
      price: 0,
      description: '港务处配发，适合贴近扫射。',
    },
    {
      name: '双联机炮',
      power: 14,
      range: 475,
      rate: 0.135,
      mag: 19,
      reload: 2.15,
      price: 740,
      description: '短点射很准，打完一匣得躲一会儿。',
    },
    {
      name: '长弓舰炮',
      power: 74,
      range: 625,
      rate: 1.05,
      mag: 3,
      reload: 2.4,
      price: 1480,
      description: '射程远，命中后炸伤附近敌舰。',
    },
    {
      name: '港防重炮',
      power: 117,
      range: 595,
      rate: 0.95,
      mag: 4,
      reload: 2.4,
      price: 1950,
      description: '炮弹能穿透第一艘船。集齐港钥可用。',
    },
  ];
  const T = typeof module === 'undefined' ? Tide : require('./tide.js');
  const crew = [
    ['林澈', '轮机长', '过载提速 8 秒，随后降速 6 秒。抢修多恢复 25 点。'],
    ['以赛亚', '炮手', '立即完成装填，3 秒增伤三成并暴露位置。换弹快四分之一。'],
    ['芙蕾雅', '领航员', '测深侦察敌船，无视浅滩减速。加速提前 3 秒就绪。'],
    ['老鬼', '打捞人', '拖网收取附近货箱。多一个压舱格。'],
    ['沙丁', '走私客', '假旗隐蔽 10 秒。增加 80 L 货舱。'],
  ];
  const kits = [
    ['外挂装甲', 420, '额外承受 55 点伤害。'],
    ['备用修理包', 160, '再带一包，单次修复 45 点。'],
    ['烟幕罐', 190, '切断追踪 6 秒，能掩护撤离。'],
  ];
  const maps = [
    ['港口', '锈鲸号', '巡逻艇较少，老船坞里有值钱的铜件。', 300],
    ['断桥航道', '丧钟号', '水雷封住了桥洞。绕开红灯，提防雾里的炮艇。', 265],
    ['北方封锁线', '白鲨号', '两艘护卫舰贴身护航，旗舰会齐射。', 230],
  ];
  const C = typeof module !== 'undefined' ? require('./coast.js') : Coast;
  const G = typeof module !== 'undefined' ? require('./outfit.js') : Outfit;
  const R = typeof module !== 'undefined' ? require('./refit.js') : Refit;
  const F = typeof module !== 'undefined' ? require('./frontier.js') : Frontier;
  const O = typeof module !== 'undefined' ? require('./ocean.js') : Ocean;
  const S = typeof module !== 'undefined' ? require('./shore.js') : Shore;
  const goods = C.goods;
  const foes = [
    { name: '快艇', hp: 54, speed: 90, range: 320, damage: 15, gap: 2.6, wind: 1.05 },
    { name: '炮艇', hp: 105, speed: 63, range: 434, damage: 26, gap: 3.15, wind: 1.35 },
    { name: '护卫舰', hp: 160, speed: 76, range: 395, damage: 22, gap: 2.3, wind: 1.02 },
    { name: '旗舰', hp: 350, speed: 55, range: 500, damage: 38, gap: 2.16, wind: 1.4 },
    { name: '灰鲭号', hp: 228, speed: 42, range: 527, damage: 31, gap: 5.4, wind: 0 },
  ];
  // Components are consumed once at the yard. Only one installation can go to sea.
  const designs = [
    { name: '弹链供弹机', parts: [9, 0], cost: 275, note: '主炮换弹时间缩短 24%。' },
    { name: '舷侧货架', parts: [11, 2], cost: 390, note: '增加 40 L 货舱，额外承载 80 kg。' },
    { name: '三联雷架', parts: [7, 8], cost: 520, note: '多带一枚鱼雷，发射间隔缩至 4 秒。' },
  ];
  function install(p, i) {
    if (p.run || !idx(i, designs.length)) return false;
    const spec = designs[i];
    if (!p.built.includes(i)) {
      if (p.cash < spec.cost || !spec.parts.every((k) => p.stash.includes(k))) return false;
      for (const k of spec.parts) p.stash.splice(p.stash.indexOf(k), 1);
      p.cash -= spec.cost;
      p.built.push(i);
    }
    p.mod = p.mod === i ? -1 : i;
    return true;
  }
  // V7–9 compatibility for old tools only. Gameplay uses Loadout in grams and mL.
  const bays = (s) => s.swim ? F.packs[s.bag][1] : F.slots(s) + R.capacity(s) + (s.officer === 4 ? 4 : 0) + ships[s.ship].bays - 4 + (s.mod === 1 ? 2 : 0);
  const delay = (s) => guns[s.gun].reload * (s.officer === 1 ? 0.75 : 1) * (s.mod === 0 ? 0.76 : 1);
  const operations = [
    ['近岸搜撤', '捞起潜水表，在绿圈接应船旁停稳。'],
    ['截运金条', '截住驶向西堤的灰鲭号，抢下金条再撤离。'],
    ['夺取港钥', '击沉旗舰，带着港钥甩开追兵。'],
    ['自由探索', '靠岸搜物资，或夺下电台。带建材撤回港口，建起第一座工场。'],
    ['浮标会战', '守住三座浮标，或全歼三波守军。'],
  ];
  // XP is banked by settlement only. Thresholds: 0 / 100 / 220 / 360 ...
  const required = Object.freeze([1,2,4]);
  const threshold = level => (level-1)*(80+10*level);
  function rank(p){
    const xp=p.xp||0;
    const level=1+Math.floor((Math.sqrt(8100+40*xp)-90)/20);
    const floor=threshold(level), next=threshold(level+1);
    return {level,xp,earned:xp-floor,need:next-floor,remaining:next-xp};
  }
  const unlocked=(p,z)=>Number.isInteger(z)&&rank(p).level>=required[z];
  function award(p,amount){
    const before=rank(p).level;
    p.xp=Math.min(999999999,(p.xp||0)+amount);
    const now=rank(p);
    const opened=maps.flatMap(([name],i)=>required[i]>before&&required[i]<=now.level?[name]:[]);
    return {...now,before,amount,opened};
  }
  function creditRun(p,r,won,reason,record,fresh,domain){
    const kills=Math.min(4,r.kills+(r.boardKills||0));
    const combat=reason==='弃船'?0:kills*(won?10:5);
    const haul=won?Math.min(5,r.cargo.length+record.sealed.length)*5:0;
    const objective=won&&(fresh||record.reward||domain.fresh.length||domain.bonus||r.contract)?25:0;
    return {...award(p,(won?100:0)+haul+combat+objective),combat,haul,objective};
  }
  function importCareer(p){
    // Keep previously visited main maps, paid cargo, keys and active legacy sectors.
    if(p.xp==null){
      const high=Math.max(p.zone,p.run?.zone||0,p.wreck?.zone||0,p.cycle||p.west?.ice?2:p.west?.bridge?1:0,
        ...p.keys,...p.log.map(o=>o.zone));
      p.xp=Math.min(999999999,Math.max(Math.floor(p.wins)*100,threshold(required[high])));
      if(p.run?.operation===3)p.run.legacyChart=true;
    }
    if(p.wreck?.sector!=null)p.wreck.sector=null;
    p.sector=null;
    if(!unlocked(p,p.zone)){p.zone=0;p.plan=null;p.task=3;}
    if(p.swim&&[1,2].includes(p.task))p.task=3;
  }
  function upgrade(p) {
    if (!p) return p;
    // Legacy paid refits and active deployments stay usable. Never charge a migration fee.
    if(p.swim==null){
      const legacy=p.run;
      if(p.yard?.level||legacy?.ship===0)p.ships[0]=1;
      if(legacy?.ship){p.ships[legacy.ship]++;p.ship=legacy.ship;}
      p.swim=!p.ships[p.ship];
      if(legacy)legacy.swim=false;
    }
    p.wear??=G.empty();p.tuning??=[0,0,0];
    p.built ??= [];
    p.mod ??= -1;
    p.task ??= 0;
    const r = p.run;
    if (r) {
      r.mod ??= -1;
      r.tubes ??= 2;
      r.tubeWait ??= 0;
      r.fish ??= [];
      r.path ??= [];
      r.operation ??= 2;
      r.marks ??= [];
      r.gunnery ??= { fired: 0, hits: 0, damage: 0 };
    }
    F.migrate(p);
    if(r){
      // Published portrait builds supplied no worn gear or ammunition ledger.
      r.wear??=JSON.parse(JSON.stringify(p.wear));
      F.ammo(r.marine);
    }
    for(const state of [p,r]){
      const list=state&&(state===p?p.pack:r.cargo);
      if(state&&!state.bins&&Array.isArray(list)&&list.length&&list.every(k=>Number.isInteger(k)&&C.goods[k]))L.write(state,L.snapshot(state).bins);
    }
    importCareer(p);
    if(p.pier==null)p.pier=!!p.log?.some(o=>o.won&&o.cargo.length+(o.sealed?.length||0)>=2);
    if (r && r.zone && !r.places) O.populate(r, { makeEnemy, drop, random });
    if (r){r.search = null;r.nativeChart??=r.sector==null;}
    return p;
  }
  const lane = [
    [961, 871],
    [843, 862],
    [735, 899],
    [629, 882],
    [501, 895],
    [352, 948],
    [253, 945],
  ].map((v) => C.point(...v));
  function order(r, task) {
    if (r.seconds || r.contract || r.operation !== null || !idx(task, operations.length)) return false;
    r.operation = r.sector != null ? 3 : r.zone && task !== 3 ? 2 : task;
    if(r.swim&&[1,2,4].includes(r.operation))r.operation=3;
    if (r.operation === 3) {
      r.nativeChart=r.sector==null;
      r.mark = nearest(r, O.sitesFor(r))?.id ?? 'flag';
      if (r.landingPad)r.dir=r.gunDir=bearing(r,r.places[0]);
      if (O.bay(r)) {
        r.x = 96;
        r.y = 1156;
        r.dir = -1.12;
        r.gunDir = r.dir;
        r.mark = 0;
      }
    }
    if (r.operation === 0) r.mark = 'watch';
    if (r.operation === 1) {
      const runner = makeEnemy(r, 4, lane[0].x, lane[0].y, 0);
      runner.dir = bearing(lane[0], lane[1]);
      runner.leg = 1;
      r.mark = 'runner';
      r.delivery = 'moving';
    }
    return true;
  }
  const runner = (r) => r.enemies.find((e) => e.kind === 4);
  function deliveryTime(r) {
    const e = runner(r);
    if (!e) return 0;
    let d = distance(e, lane[e.leg]);
    for (let i = e.leg + 1; i < lane.length; i++) d += distance(lane[i - 1], lane[i]);
    return Math.ceil(d / 42 + Math.max(0, 8 - r.seconds));
  }
  function smuggler(r, e, dt) {
    count(e, 'hit', dt);
    count(e, 'wait', dt);
    e.v = r.seconds < 8 ? 0 : 42;
    const dest = lane[e.leg],
      a = bearing(e, dest);
    e.dir = turn(e.dir, a, dt * 1.18);
    const d = e.v * dt;
    if (distance(e, dest) <= d) {
      e.x = dest.x;
      e.y = dest.y;
      e.leg++;
      if (e.leg === lane.length) {
        r.enemies.splice(r.enemies.indexOf(e), 1);
        r.delivery = 'escaped';
        if (r.mark === 'runner') toExit(r);
        events(r, 'radio', '灰鲭号已逃离。可继续搜刮或撤离。');
        return;
      }
    } else {
      e.x += Math.cos(a) * d;
      e.y += Math.sin(a) * d;
    }
    if (r.foot == null && !e.wait && !r.cloud && distance(r, e) < 527 && !blocked(r, e, r)) {
      // The stern launcher cannot correct its course once the wake appears.
      sendFish(r, e, bearing(e, { x: r.x + r.vx * 0.58, y: r.y + r.vy * 0.58 }), true);
      e.wait = 5.4;
    }
  }
  function sendFish(r, o, a, hostile) {
    r.fish.push({ x: o.x, y: o.y, a, hostile, ttl: hostile ? 765 : 930 });
    events(r,hostile?'salvo':'launch',hostile?'':'鱼雷出管',o);
  }
  function torpedo(r, a) {
    if(r.swim)return false;
    if (!r.tubes || r.tubeWait > 0) return false;
    if(!Number.isFinite(a))a=r.gunDir;
    r.tubes--;
    r.tubeWait = r.mod === 2 ? 4 : 6;
    r.search = null;
    sendFish(r, r, a, false);
    return true;
  }
  function swim(r, dt) {
    r.fish = r.fish.filter((p) => {
      const from = { x: p.x, y: p.y },
        d = dt * (p.hostile ? 245 : 495);
      p.x += Math.cos(p.a) * d;
      p.y += Math.sin(p.a) * d;
      p.ttl -= d;
      if (p.ttl <= 0 || blocked(r, from, p)) {
        events(r, 'splash', '', p, 62);
        return false;
      }
      if (p.hostile) {
        if (segment(from, p, r) > (r.swim?7:47)) return true;
        hitPlayer(r, 31 + r.zone * 4, '鱼雷');
        events(r, 'splash', '', p, 136);
        return false;
      }
      const mine = r.mines.find((o) => segment(from, p, o) < 65);
      const victim = r.enemies.find((o) => segment(from, p, o) < (o.kind >= 3 ? 66 : 46));
      if (!mine && !victim) return true;
      if (mine) r.mines.splice(r.mines.indexOf(mine), 1);
      for (const e of r.enemies.slice()) {
        if (e === victim) damage(r, e, 119);
        else if (distance(p, e) < 180 && !blocked(r, p, e)) damage(r, e, 57);
      }
      events(r, 'splash', '', p, 167);
      events(r, 'blast', '', p);
      return false;
    });
  }
  function reload(r) {
    if(r.swim)return false;
    if (r.mag === guns[r.gun].mag || r.reload) return false;
    r.reload = delay(r);
    r.pierce = 0;
    return true;
  }
  function trace(r, kind, at = r) {
    r.path.push([Math.round(r.x), Math.round(r.y), Math.floor(r.seconds)]);
    if (kind) r.marks.push([Math.round(at.x), Math.round(at.y), kind, Math.floor(r.seconds)]);
  }

  const value = (items) => items.reduce((s, k) => s + goods[k][1], 0);
  // Switching to a sidearm must not change the ledger. Ammunition and worn protection
  // have mass but cannot be sold separately at the harbour.
  function valuation(r,atRisk=false){
    const held=r.marine?.weapon?goods[F.weaponIds[r.marine.weapon]][1]:0;
    let sum=held+(atRisk?0:value(r.sealed||[]));
    r.cargo.forEach((k,i)=>{if(!atRisk||r.bins?.[i]!=='safe')sum+=goods[k][1]});
    return sum;
  }
  const price = (s) =>
    value(s.pack || []) +
    (s.swim?0:guns[s.gun].price + s.kit.reduce((v, on, i) => v + (on ? kits[i][1] : 0), 0));
  function profile() {
    return {
      version: 3,
      xp: 0,
      built: [],
      mod: -1,
      task: 3,
      ...F.defaults(),
      sound: true,
      cash: 600,
      swim: true, wear:G.empty(), tuning:[0,0,0],
      ships: [0, 0, 0],
      guns: [0, 0, 0, 0],
      kit: [false, false, false],
      ship: 0,
      gun: 0,
      officer: 0,
      zone: 0,
      keys: [],
      pack: [],
      found: [],
      stash: [],
      wins: 0,
      losses: 0,
      best: 0,
      kills: 0,
      log: [],
      run: null,
      last: null,
      cycle: 0,
    };
  }
  function migrate(p) {
    if (p?.version !== 2) return upgrade(p) || profile();
    // Carry forward earlier voyages without modifying their inventory.
    const next = profile();
    next.sound = p.sound !== false;
    next.archive = p;
    return next;
  }
  const idx = (n, size) => Number.isInteger(n) && n >= 0 && n < size;
  function fit(p, kind, i) {
    if (p.run) return false;
    if(kind==='swim'){if(L.snapshot(p).bins.includes('ship'))return false;p.swim=true;if([1,2].includes(p.task))p.task=3;return true;}
    if(p.swim&&(kind==='gun'||kind==='kit'))return false;
    if (kind === 'task' && idx(i, 4)) {
      if(p.swim&&[1,2].includes(i))return false;
      p.task = i;
      p.plan = null;
      return true;
    }
    if (kind === 'crew' && idx(i, crew.length)) {
      p.officer = i;
      return true;
    }
    if (kind === 'map' && idx(i, maps.length)) {
      if(!unlocked(p,i))return false;
      p.zone = i;
      p.plan = null;
      p.sector = null;
      if (i && p.task !== 3) p.task = p.swim?3:2;
      return true;
    }
    if (kind === 'kit' && idx(i, kits.length)) {
      const cost = kits[i][1];
      if (!p.kit[i] && p.cash < cost) return false;
      p.cash += p.kit[i] ? cost : -cost;
      p.kit[i] = !p.kit[i];
      return true;
    }
    if (kind !== 'ship' && kind !== 'gun') return false;
    const list = kind === 'ship' ? ships : guns,
      bag = p[kind + 's'];
    if (!idx(i, list.length) || (kind === 'gun' && i === 3 && !p.cycle && p.keys.length < 3)) return false;
    if ((kind==='ship'||i !== 0) && !bag[i]) {
      if (p.cash < list[i].price) return false;
      p.cash -= list[i].price;
      bag[i]++;
    }
    if(kind==='ship')p.swim=false;
    p[kind] = i;
    return true;
  }
  function sell(p, i, keep = false) {
    if (p.run || !idx(i, p.stash.length)) return false;
    const k = p.stash[i];
    if (keep) {
      if (k !== 4 && k !== 5) return false;
      p.guns[k - 3]++;
      p.gun = k - 3;
    } else p.cash += goods[k][1];
    p.stash.splice(i, 1);
    return true;
  }
  function sellAll(p) {
    if (p.run) return false;
    p.cash += value(p.stash);
    p.stash = [];
    return true;
  }
  function makeEnemy(r, kind, x, y, phase) {
    if (O.bay(r)&&!O.open(r)) {
      const point = { x, y };
      C.constrain(point, 49);
      x = point.x;
      y = point.y;
    }
    const f = foes[kind],
      z = r.zone;
    const hp = Math.round((kind === 3 && z ? 290 : f.hp) * (1 + z * 0.19 + Math.min(r.cycle, 5) * 0.13));
    const e = {
      kind,
      x,
      y,
      id: r.serial++,
      dir: PI / 2,
      angle: phase,
      hp,
      max: hp,
      wait: kind === 3 ? 0.62 : 1.35,
      aim: null,
      seen: 0,
      home: { x, y },
      hit: 0,
      v: 0,
    };
    r.enemies.push(e);
    return e;
  }
  function drop(r, pos, k) {
    const b = { x: pos.x, y: pos.y, k, id: r.serial++ };
    r.loot.push(b);
    return b;
  }

  function localSite(r) {
    const site = nearest(r, O.sitesFor(r));
    return site && distance(r, site) <= 152 && !blocked(r, r, site) ? site : null;
  }
  const search = (r) => {delete r.hook;return S.enter(r,localSite(r));};
  const collect = (r, index, bin) => r.foot != null && S.take(r,index,bin);
  function restoreWreck(p) {
    const r = p.run,
      w = p.wreck;
    if (!w || r.fleet || w.zone !== r.zone || w.sector != r.sector) return;
    for (const k of w.items) drop(r, w, k).wreck = true;
    r.mark = 'wreck';
    delete p.wreck;
    T.log(r, '收到沉船信号');
  }
  function previewCell(r,id){
    if(r.charts?.[id])return r.charts[id];
    const tmp={cycle:r.cycle||0,sector:id,zone:r.zone,seed:r.seed,visited:[],serial:1,lighthouse:r.lighthouse};
    O.populate(tmp,{makeEnemy,drop,random});return tmp;
  }
  function changeSector(p) {
    if (p.run?.fleet || !O.cross(p, { makeEnemy, drop, random })) return false;
    restoreWreck(p);
    return true;
  }
  function stow(p, index, returning = false) {
    const src=returning?p.pack:p.stash;
    if(p.run||!idx(index,src.length))return false;
    if(returning)p.stash.push(L.remove(p,index));
    else {
      if(!F.packable(src[index])||L.add(p,src[index]).error)return false;
      src.splice(index,1);
    }
    return true;
  }
  function use(r, i) {
    if(!Number.isInteger(i)||i<0||i>=r.cargo.length)return '物品已不在此处。';
    const k=r.cargo[i],z=L.snapshot(r).bins[i];
    if(z==='ship'&&r.foot!=null)return '请回船后取用';
    if(z==='safe')return '先从安全箱取出';
    if(r.swim&&r.foot==null)return '上岸后才能取用防水背包里的装备。';
    if(r.foot!=null&&L.describe(k).kind==='急救')return S.dress(r,i);
    if(k===29){
      const t=L.snapshot(r),dst=t.cap.rig?'rig':'pocket';
      if(z!==dst&&t.used[dst]+310>t.cap[dst])return '投掷位已满';
    }
    if(F.equipment(k)){
      const ammo=F.ammoSupply(k,r.marine.weapon);
      if(ammo){
        const error=L.ammoPlan(r,ammo.a,ammo.n,i);
        if(error)return error;
      }
      if(L.describe(k).kind==='防护'&&z==='ship'&&L.snapshot(r).g+L.describe(k).w>L.limit(r))return '护具超出随身负重';
      return F.activate(r,i);
    }
    if (F.outfit.includes(k)) return F.use(r, i);
    if (r.foot != null) return r.swim?'泅渡时没有船体可以改装。':'回到船上才能安装舰载物资。';
    if (!C.usable.includes(k)) return '无法在海上使用。';
    if ([9, 17].includes(k) && r.hp >= r.max) return '船体完好。';
    if (k === 2 && !r.boost) return '推进器已经就绪。';
    if (k === 20 && r.plate) return '本局已经焊过装甲。';
    if (k === 13 && r.lamp) return '探照架上已经装了灯。';
    let swap = -1;
    if (k === 4 || k === 5) {
      if (k - 3 === r.gun) return '这门炮已经装在船上。';
      if (r.gun === 3) return '重炮需要在港内拆卸。';
      if (r.gun > 0) swap = r.gun + 3;
      r.gun = k - 3;
      r.wait = r.pierce = r.reload = 0;
      r.mag = guns[r.gun].mag;
    } else if (k === 2) r.boost = 0;
    else if (k === 7) {
      r.reload = 0;
      r.mag = r.pierce = guns[r.gun].mag;
    } else if (k === 8) r.scan = 35;
    else if (k === 9 || k === 17) r.hp = Math.min(r.max, r.hp + (k === 9 ? 25 : 50));
    else if (k === 10) r.diesel += 25;
    else if (k === 12) {
      r.cloud += 6;
      for (const e of r.enemies) {
        e.seen = 0;
        e.aim = null;
      }
    } else if (k === 13) r.lamp = true;
    else if (k === 20) {
      r.hp += 40;
      r.max += 40;
      r.plate = true;
    } else if (k === 21) r.fix++;
    else if (k === 22) r.smoke++;
    if (swap >= 0) r.cargo[i] = swap;
    else L.remove(r,i);
    return '';
  }
  function loadFactor(r) {
    return T.factor(T.ratio(r));
  }
  function bay(r, rnd) {
    r.gates[0] = { ...C.point(253, 945), name: '西堤', time: r.lighthouse?5:6 };
    r.rocks = C.reefs.filter(a=>!C.sites.some(s=>Math.hypot(s.x-a.x,s.y-147-a.y)<215)).map((a) => ({ ...a }));
    // Guaranteed bay supplies are kept in the entrance locker at each landing.
    for (const s of C.sites) {
      const items = [...s.always, s.pool[Math.floor(rnd() * s.pool.length)]];
      if (s.area && rnd() > 0.75) items.push(s.pool[Math.floor(rnd() * s.pool.length)]);
      r.holds.push({ items, opened: false });
    }
    for (const [x, y, k] of [
      [392, 598, 1],
      [912, 676, 0],
      [831, 203, 1],
      [623, 470, 0],
      [380, 211, 0],
      [278, 511, 1],
    ]) {
      const a = C.point(x, y);
      makeEnemy(r, k, a.x, a.y, rnd() * 6.28);
    }
    for (const [x, y, k] of [
      [501, 896, 0],
      [967, 794, 9],
      [486, 355, 13],
      [704, 714, 21],
      [785, 598, 10],
      [365, 770, 0],
      [984, 408, 7],
    ]) {
      drop(r, C.point(x, y), k);
    }
    return r;
  }

  // Each facility has one permanent, verifiable condition. Existing saves use
  // previously completed voyages, never a fresh empty campaign.
  const works=['救护站','船坞','雷达站','军械库','灯塔'];
  function facilities(p) {
    const w=p.west||{};
    const live=[!!w.saved||!!p.engineer, !!p.pier, p.flags.length>0, !!w.bridge||!!p.armory];
    return live.concat(live.every(Boolean)&&(!!w.ice||!!p.beacon));
  }
  function launch(p, seed) {
    if (p.run) return p.run;
    const {zone,officer,cycle}=p;
    if(!unlocked(p,zone))throw Error('当前地图未解锁');
    if(p.sector!=null)throw Error('请选择主线地图');
    const fitError=L.check(p);
    if(fitError)throw Error(fitError);
    const bins=L.snapshot(p).bins;
    const swimmer=p.swim||!p.ships[p.ship];
    const ship=swimmer?0:p.ship,gun=swimmer?0:p.gun,kit=swimmer?[false,false,false]:p.kit;
    if ((ship && !p.ships[ship]) || (gun && !p.guns[gun])) throw Error('出港装备已变更');
    const repaired=facilities(p);
    const max = (repaired[1]?15:0) + ships[ship].hp + R.rank(p)*22 + R.spec(p).hp + p.base[0] * 10 + (kit[0] ? 55 : 0);
    const r = {
      seed,
      sector: null,
      swim:swimmer, mod: swimmer?-1:p.mod ?? -1,
      tubes: p.mod === 2 ? 3 : 2,
      tubeWait: 0,
      fish: [],
      operation: null,
      path: [],
      marks: [],
      gunnery: { fired: 0, hits: 0, damage: 0 },
      serial: 1,
      zone,
      ship,
      gun,
      officer,
      stake: price(p),
      cycle,
      hp: max,
      max,
      x: 0,
      y: 1220,
      dir: -PI / 2,
      vx: 0,
      vy: 0,
      gunDir: -PI / 2,
      kit: [...kit],
      fix: kit[1] ? 2 : 1,
      mechanic: repaired[0],evacuated:repaired[0],
      lighthouse:repaired[4],
      smoke: kit[2] ? 1 : 0,
      cloud: 0,
      boost: 0,
      dash: 0,
      seconds: 0,
      mag: guns[gun].mag,
      wait: 0,
      reload: 0,
      hit: 0,
      cargo: p.pack.splice(0),
      kills: 0,
      holds: [],
      search: null,
      scan: 0,
      diesel: 0,
      pierce: 0,
      lamp: false,
      plate: false,
      hold: 0,
      alarm: 0,
      arrivals: 0,
      mines: [],
      contract: 0,
      exit: -1,
      lock: -1,
      mark: 'flag',
      enemies: [],
      shots: [],
      rocks: [],
      loot: [],
      gates: [
        { x: -1380, y: 1140, name: '西堤', time: 6 },
        { x: 1240, y: -1050, name: '北灯塔', time: 4 },
      ],
    };
    // Hull ownership persists. The fitted gun, supplies and pack travel with this run.
    if (gun) p.guns[gun]--;
    R.launch(p,r);
    if(!swimmer){p.gun=0;p.kit=[false,false,false];}
    p.last = null;
    p.run = r;
    L.write(r,bins);delete p.bins;
    F.deploy(r,p);G.deploy(p,r,F);
    if(!r.bins?.length)delete r.bins;
    if(repaired[0]) r.marine.heal++;
    if(repaired[2]) r.scan+=30;
    if(repaired[3]) r.tubes++;
    if(swimmer){
     if(zone===0&&!p.wins&&!p.cycle)r.relief=p.found.includes(S.fuses)?21:S.fuses;
     r.hp=r.max=r.marine.max;
     r.mag=r.tubes=r.smoke=r.fix=0;
     r.stroke=0;r.stamina=100;r.pace=0;
    }
    if(r.lighthouse)for (const g of r.gates)g.time--;
    const rnd = random(seed),
      side = rnd() > 0.5 ? 1 : -1;
    const boss = { x: Math.round((rnd() - 0.5) * 620), y: -940 - Math.floor(rnd() * 290) };
    makeEnemy(r, 3, boss.x, boss.y, 1.5);
    for (let j = 0; j < zone; j++) makeEnemy(r, 2, boss.x + (j ? 1 : -1) * 235, boss.y + 225, rnd() * 6);
    makeEnemy(r, 0, side * 75, 825, 1.5);
    drop(r, { x: -side * 48, y: 986 }, 1);
    if (!zone) return bay(r, rnd);
    const obstacle = (x, y, k, size) => r.rocks.push({ x, y, k, size });
    obstacle(-345, 874, 2, 110);
    obstacle(371, 590, 1, 135);
    obstacle(-side * 310, -270, 5, 133);
    obstacle(side * 440, -560, zone === 2 ? 7 : 6, 128);
    obstacle(-862, 1230, 4, 102);
    const free = (x, y, margin) =>
      [r, ...r.gates, ...r.rocks, ...r.enemies, ...r.loot].every(
        (o) => distance(o, { x, y }) > (o.size || 70) + margin,
      );
    for (let i = 0; i < 185 && r.rocks.length < 18; i++) {
      const x = rnd() * 3170 - 1585,
        y = rnd() * 3100 - 1550;
      if (free(x, y, 300) && !(Math.abs(x) < 330 && y > 450))
        obstacle(x, y, [0, 1, 2, 4, 5, 6, 7][Math.floor(rnd() * 7)], 87 + rnd() * 54);
    }
    for (let i = 0; i < 4 + zone * 2; i++) {
      const a = i * 2.399 + side * 0.55,
        d = i === 0 ? 455 : 800 + rnd() * 645;
      let x = Math.cos(a) * d,
        y = Math.sin(a) * d;
      if (!free(x, y, 222) || y > 825) {
        x = rnd() * 2650 - 1325;
        y = rnd() * 1460 - 880;
      }
      if (free(x, y, 131)) makeEnemy(r, i % 2 || zone === 2 ? 1 : 0, x, y, a);
    }
    for (const o of r.rocks) {
      const a = rnd() * TAU;
      const loot = rnd(),
        k = loot < 0.065 + zone * 0.035 ? 3 : loot < 0.19 ? 8 : loot < 0.54 ? 2 : 0;
      drop(r, { x: o.x + Math.cos(a) * (o.size + 66), y: o.y + Math.sin(a) * (o.size + 66) }, k);
    }
    // The bridge channel runs west to east. The ice convoy sails south.
    if (zone === 1) {
      for (let j = -3; j <= 3; j++) {
        const o = { x: j * 395 + rnd() * 126, y: j % 2 ? 95 : -140 };
        if (!r.rocks.some((a) => distance(a, o) < a.size + 90)) r.mines.push(o);
      }
      r.gates[0].name = '雾角';
      r.gates[1].name = '南船闸';
    }
    if (zone === 2) {
      r.gates[0].name = '东码头';
      r.gates[1].name = '冰架湾';
      for (const o of r.rocks) if (o.k === 4 || o.k === 5) o.k = 7;
    }
    for (let i = 0; i < zone; i++) {
      for (const o of [
        r,
        ...r.gates,
        ...r.mines,
        ...r.rocks,
        ...r.loot,
        ...r.enemies,
        ...r.enemies.map((e) => e.home),
      ]) {
        [o.x, o.y] = [-o.y, o.x];
        if (o.dir !== undefined) o.dir += PI / 2;
        if (o.angle !== undefined) o.angle += PI / 2;
      }
    }
    // Reserve the entire approach for a starter quay on higher-level maps.
    const pad=r.landingPad={x:r.x+55,y:r.y-117};
    const clear=o=>Math.hypot(Math.max(0,Math.abs(o.x-pad.x)-128),
      Math.max(0,Math.abs(o.y-pad.y+72)-198))>(o.size||0)+42;
    for(const k of ['rocks','loot','mines','enemies'])r[k]=r[k].filter(clear);
    O.populate(r, { makeEnemy, drop, random });
    return r;
  }
  function aimPoint(r) {
    if (r.fleet && r.mark === 'flag') return T.goal(r);
    if (r.mark === 'wreck') return r.loot.find((o) => o.wreck) || nearest(r, r.gates);
    if (r.mark === 'watch') return r.loot.find((o) => o.k === 1) || nearest(r, r.gates);
    if (r.mark === 'runner') return runner(r) || r.loot.find((o) => o.prize) || nearest(r, r.gates);
    if (typeof r.mark === 'number') return O.sitesFor(r)[r.mark];
    if (r.mark === 'exit0' || r.mark === 'exit1' || (r.mark === 'exit2' && r.gates.length === 3))
      return r.gates[Number(r.mark.slice(-1))];
    return r.enemies.find((e) => e.kind === 3) || r.loot.find((o) => o.k === 6) || nearest(r, r.gates);
  }
  function nearest(o, list) {
    let best,
      d = Infinity;
    for (const a of list) {
      const v = distance(o, a);
      if (v < d) {
        d = v;
        best = a;
      }
    }
    return best;
  }
  function toExit(r) {
    r.mark = 'exit' + r.gates.indexOf(nearest(r, r.gates));
  }
  const events = (r, type, msg = '', o = r, val = 0) => {
    r.fx?.push({ type, msg, x: o.x, y: o.y, val });
  };
  function mark(r, tag) {
    r.mark = tag;
  }
  function gear(r, type) {
    if(r.swim){
      if(type!=='boost'||r.boost||r.stamina<24)return false;
      r.boost=4;r.dash=1.7;r.stamina-=24;return true;
    }
    if (type === 'boost' && r.boost <= 0) {
      r.boost = r.officer === 2 ? 6 : 9;
      r.dash = 1.35;
      events(r, 'boost', '推进器全开');
      return true;
    }
    if (type === 'fix' && r.fix && r.hp < r.max) {
      r.fix--;
      const v = Math.min(r.max - r.hp, (r.officer === 0 ? 70 : 45) + (r.mechanic ? 10 : 0));
      r.hp += v;
      events(r, 'heal', '船体 +' + v);
      return true;
    }
    if (type === 'smoke' && r.smoke && r.cloud <= 0) {
      r.smoke--;
      r.cloud = 6;
      for (const e of r.enemies) {
        e.seen = 0;
        e.aim = null;
        e.wait = Math.max(e.wait, 1.4);
      }
      events(r, 'smoke', '烟幕已放出');
      return true;
    }
    return false;
  }
  function toss(r, i) {
    if (!idx(i, r.cargo.length)||L.snapshot(r).bins[i]==='safe') return false;
    const k = L.remove(r,i),
      b = drop(
        r,
        {
          x: clamp(r.x - 125 * Math.cos(r.dir), -limit, limit),
          y: clamp(r.y - 125 * Math.sin(r.dir), -limit, limit),
        },
        k,
      );
    b.noPick = r.seconds + 4;
    O.collide(r,b,4);
    if (k === 6) r.alarm = 0;
    if (k === 3 && r.delivery === 'taken' && !r.cargo.includes(3)) {
      b.prize = true;
      r.delivery = 'dropped';
    }
    return true;
  }
  function take(r, o) {
    if (!r.loot.includes(o)) return false;
    if(L.add(r,o.k,null,true).error)return false;
    r.loot.splice(r.loot.indexOf(o), 1);
    T.log(r, (o.wreck ? '捞回' : '装船') + goods[o.k][0] + ' · 载重 ' + Math.round(T.ratio(r) * 100) + '%');
    if (o.wreck && !r.loot.some((o) => o.wreck) && r.mark === 'wreck') toExit(r);
    if (o.k === 6) {
      trace(r, 'key');
      toExit(r);
      r.alarm = 4;
    }
    if (o.k === 1 && r.mark === 'watch') {
      toExit(r);
      events(r, 'radio', '潜水表已装船。沿绿箭头撤离，或继续搜货。');
    }
    if (o.prize) {
      r.delivery = 'taken';
      toExit(r);
      events(r, 'radio', '金条上船。追兵正在拦截！');
      trace(r, 'gold');
      r.alarm = 4;
    }
    events(r, 'loot', goods[o.k][0] + ' +' + goods[o.k][1], o, o.k);
    return true;
  }
  // Closest point on a finite segment, also used to stop high-speed shells crossing cover.
  function segment(a, b, o) {
    const x = b.x - a.x,
      y = b.y - a.y,
      t = clamp(((o.x - a.x) * x + (o.y - a.y) * y) / (x * x + y * y || 1), 0, 1);
    return Math.hypot(a.x + x * t - o.x, a.y + y * t - o.y);
  }
  const blocked = (r, a, b) =>
    O.hits(r,a,b) || r.rocks.some((o) => segment(a, b, o) < o.size * 0.8);
  function visible(r, e) {
    return r.scan > 0 || distance(r, e) < (r.zone === 1 ? 550 : 920) || e.aim || e.kind >= 3 || e.hit > 0;
  }
  function salvage(r){
    return nearest(r,r.loot.filter(o=>distance(r,o)<123&&!(r.seconds<o.noPick)&&!blocked(r,r,o)));
  }
  function winch(r){
    if(r.hook){delete r.hook;return '';}
    const o=salvage(r);
    if(!o)return '靠近海上的漂浮物';
    const reason=L.plan(r,o.k,null,true).error;if(reason)return reason;
    r.hook={id:o.id,t:0};
    return '';
  }
  function haul(r,input,dt){
    if(!r.hook)return;
    const o=r.loot.find(o=>o.id===r.hook.id);
    if(!o||distance(r,o)>145||blocked(r,r,o)||input.fire||r.dash||r.hit>.1){
      delete r.hook;events(r,'radio','绞盘脱钩');return;
    }
    r.hook.t+=dt;
    if(r.hook.t>=1.05){take(r,o);delete r.hook;}
  }
  // Only the line of the gun matters. A target is never selected to turn the mount.
  function target(r){
    const x=Math.cos(r.gunDir),y=Math.sin(r.gunDir);
    return nearest(r,r.enemies.filter(o=>{
      const u=o.x-r.x,v=o.y-r.y;
      return u*x+v*y>0&&Math.abs(u*y-v*x)<(o.kind===3?53:34)&&distance(o,r)<guns[r.gun].range&&visible(r,o)&&!blocked(r,r,o);
    }));
  }
  function move(r, o, dx, dy, rad) {
    o.x = clamp(o.x + dx, -limit, limit);
    o.y = clamp(o.y + dy, -limit, limit);
    O.collide(r,o,rad);
    for (const rock of r.rocks) {
      const d = distance(o, rock),
        min = rad + rock.size * 0.79;
      if (d < min) {
        const a = bearing(rock, o);
        o.x = rock.x + Math.cos(a) * min;
        o.y = rock.y + Math.sin(a) * min;
      }
    }
  }
  function turn(a, b, n) {
    return a + clamp(Math.atan2(Math.sin(b - a), Math.cos(b - a)), -n, n);
  }
  function count(o, key, dt) {
    o[key] = Math.max(0, o[key] - dt);
  }
  function player(r, dt, input) {
    for (const k of ['boost', 'dash', 'wait', 'cloud', 'hit', 'diesel', 'scan', 'tubeWait']) count(r, k, dt);
    if(r.swim){
      const x=input.x||0,y=input.y||0,m=Math.min(1,Math.hypot(x,y));
      if(m>.01)r.dir=turn(r.dir,Math.atan2(y,x),dt*4.6);
      r.gunDir=Number.isFinite(input.aim)?input.aim:r.dir;
      if(!r.dash)r.stamina=Math.min(100,r.stamina+dt*(m?3:12));
      const v=m*10.4*loadFactor(r)*G.speed(r)*F.packs[r.bag][3]*(r.dash?1.85:1);
      const f=1-Math.exp(-dt*3.3);
      r.pace+=f*(m-r.pace);
      const half=Math.floor(r.stroke/PI);
      r.stroke+=dt*(1.18+r.pace*(r.dash?5.4:3.05));
      if(r.pace>.32&&half!==Math.floor(r.stroke/PI))events(r,'stroke');
      const pull=v*(1+.12*Math.cos(r.stroke*2));
      r.vx+=(Math.cos(r.dir)*pull-r.vx)*f;
      r.vy+=(Math.sin(r.dir)*pull-r.vy)*f;
      move(r,r,r.vx*dt,r.vy*dt,6);
      haul(r,{fire:false},dt);
      return;
    }
    const w = guns[r.gun];
    if (r.reload) {
      count(r, 'reload', dt);
      if (!r.reload) {
        r.mag = w.mag;
        events(r, 'loaded');
      }
    }
    const x = input.x || 0,
      y = input.y || 0,
      m = Math.hypot(x, y);
    if (m) r.dir = turn(r.dir, Math.atan2(y, x), dt * [4.65, 6.45, 3.4][r.ship] * (r.dash ? 0.84 : 1));
    const v =
      ships[r.ship].speed * R.spec(r).speed * (1+.06*R.rank(r)) *
      loadFactor(r) *
      T.speed(r) *
      (r.diesel > 0 ? 1.2 : 1) *
      (r.cargo.includes(6) ? 0.86 : 1) *
      (r.dash ? 2.1 : 1) *
      Math.min(1, m);
    const f = 1 - Math.exp(-dt * (m ? [4.2, 6.5, 3.25][r.ship] : 5));
    r.vx += (Math.cos(r.dir) * v - r.vx) * f;
    r.vy += (Math.sin(r.dir) * v - r.vy) * f;
    move(r, r, r.vx * dt, r.vy * dt, 27);
    haul(r,input,dt);
    if(Number.isFinite(input.aim)){
      r.bearingSet=true;r.gunDir=input.aim;
      if(input.reach>0)r.reach=input.reach;
    }else if(!r.bearingSet)r.gunDir=r.dir;
    const a=r.gunDir;
    if(input.fire&&r.mag&&!r.wait&&!r.reload){
      r.gunnery.fired++;
      r.lastShot = r.seconds;
      r.wait = w.rate;
      r.mag--;
      if (!r.mag) reload(r);
      r.shots.push({
        x: r.x,
        y: r.y,
        a,
        gun: r.gun,
        ttl: w.range + 46,
        ...(Number.isFinite(input.eyeY)?{height:input.eyeY+Math.tan(input.pitch)*input.eyeBack,rise:Math.tan(input.pitch)}:{}),
        hit: -1,
        power: Math.round(
          w.power *
            (r.pierce > 0 ? 1.55 : 1) *
            (r.officer === 1 && r.active > 0 ? 1.3 : 1) *
            (r.fleet?.role === 0 ? 1.55 : 1),
        ),
      });
      if (r.pierce > 0) r.pierce--;
      events(r, 'fire', '', r, r.gun);
    }
  }
  // Resolve the rounded hulls along their centre lines. A running courier stays on its channel.
  function contact(r, e) {
    if (Math.abs(r.x - e.x) > 205 || Math.abs(r.y - e.y) > 205) return;
    const arm = r.swim?2:[54, 59, 63][r.ship],
      nose = [42, 47, 54, 74, 69][e.kind];
    const dx = Math.cos(r.dir),
      dy = Math.sin(r.dir),
      ex = Math.cos(e.dir),
      ey = Math.sin(e.dir);
    const width = (r.swim?3:[26, 22, 32][r.ship]) + [19, 25, 22, 35, 31][e.kind];
    let best = width * width,
      nx = 0,
      ny = 0;
    for (let i = -2; i <= 2; i++) {
      for (let j = -2; j <= 2; j++) {
        const x = r.x - e.x + i * 0.5 * arm * dx - j * 0.5 * nose * ex,
          y = r.y - e.y + i * 0.5 * arm * dy - j * 0.5 * nose * ey;
        const dist = x * x + y * y;
        if (dist < best) {
          best = dist;
          nx = x;
          ny = y;
        }
      }
    }
    if (best >= width * width) return;
    const d = Math.sqrt(best);
    if (d < 0.001) {
      nx = -ey;
      ny = ex;
    } else {
      nx /= d;
      ny /= d;
    }
    const penetration = width - d + 0.35,
      back = e.kind === 4 ? 1 : e.kind === 3 ? 0.85 : 0.6;
    move(r, r, nx * penetration * back, ny * penetration * back, r.swim?6:27);
    if (e.kind !== 4)
      move(r, e, -nx * penetration * (1 - back), -ny * penetration * (1 - back), e.kind === 3 ? 44 : 25);
    const approach = Math.max(0, -r.vx * nx - r.vy * ny);
    r.vx += nx * approach * 1.1;
    r.vy += ny * approach * 1.1;
    if (approach > 44 && (r.bumpUntil || 0) < r.seconds) {
      r.bumpUntil = r.seconds + 1.15;
      r.dir += 0.18 * (dx * ny > dy * nx ? 1 : -1);
      events(r, 'splash', '', r, 56);
      if (r.dash > 0 && approach > 104) {
        const n = r.ship === 2 ? 72 : 44;
        damage(r, e, n);
        hitPlayer(r, 8, '撞击');
        r.dash = 0;
        events(r, 'radio', '撞击命中 · 船体受损');
      }
    }
  }
  function hitPlayer(r, power, source) {
    if (r.sealed&&!r.swim) {
      if (['快艇', '炮艇', '护卫舰'].includes(source)) power = Math.min(power, Math.floor(r.max * 0.12));
      if (source === '撞击' && !r.officer) power = Math.ceil(power * 0.7);
      r.preHull = r.hp;
      T.log(r, source + ' −' + power + '　船体 ' + Math.max(0, r.hp - power));
    }
    r.hp = Math.max(0, r.hp - power);
    if(r.swim)r.marine.hp=r.hp;
    r.hit = 0.4;
    r.cause = source;
    events(r, 'damage', '−' + power, r, power);
  }
  function enemy(r, e, dt) {
    if (e.kind === 4) {
      smuggler(r, e, dt);
      return;
    }
    count(e, 'hit', dt);
    count(e, 'seen', dt);
    count(e, 'wait', dt);
    const escort =
      r.fleet &&
      nearest(
        e,
        r.fleet.allies.filter((a) => a.hp > 0 && !blocked(r, e, a)),
      );
    const target =
      escort && distance(e, escort) < 615 && (r.cloud || distance(e, escort) < distance(r, e)) ? escort : r;
    const spotted = target !== r || !r.cloud;
    const spec = foes[e.kind],
      boss = e.kind === 3,
      d = distance(e, target),
      toward = bearing(e, target);
    const line = !blocked(r, e, target);
    const loud = r.dash > 0 || r.seconds - (r.lastShot ?? -10) < 1.6;
    if (
      spotted && (!r.swim||d<(r.dash?226:113)) &&
      ((line && d < (r.zone === 1 ? 510 : 615) + (boss ? 95 : 0)) || (loud && d < (r.zone === 1 ? 590 : 734)))
    ) {
      e.seen = 7;
      e.last = { x: target.x, y: target.y };
    }
    const chase = e.seen > 0 && spotted;
    e.angle += dt * 0.46;
    let dir = bearing(e, { x: e.home.x + 110 * Math.cos(e.angle), y: e.home.y + 110 * Math.sin(e.angle) });
    if (chase) {
      const orbit = e.id % 2 ? 1 : -1;
      dir = toward + orbit * (d < 130 ? 2.65 : d > spec.range * 0.87 ? 0.18 : 1.36);
      if (!line) dir = e.last ? bearing(e, e.last) + orbit * 0.41 : toward + orbit * 1.07;
    }
    if (chase && e.kind !== 3 && d > 180) {
      const closest = nearest(e, r.rocks);
      if (closest && distance(e, closest) < closest.size + 138) {
        const a = bearing(e, closest),
          delta = Math.atan2(Math.sin(dir - a), Math.cos(dir - a));
        if (Math.abs(delta) < 1.22) dir = a + (delta > 0 ? 1 : -1) * 1.32;
      }
    }
    e.dir = turn(e.dir, dir, dt * 2.1);
    e.v = spec.speed * (e.aim ? 0.17 : chase ? 1.0 : 0.44);
    if (r.sealed && T.shallow(r, e)) e.v *= 0.65;
    move(r, e, Math.cos(e.dir) * e.v * dt, Math.sin(e.dir) * e.v * dt, boss ? 44 : 25);
    // Only heavy artillery plots impact zones. Other fire is live ballistic traffic.
    if(!boss){
      e.aim=null;
      if(chase&&line&&d<spec.range&&!e.wait){
        const v=e.kind===2?605:762;
        const ahead=d/v*.63;
        const a=bearing(e,{x:target.x+(target.vx||0)*ahead,y:target.y+(target.vy||0)*ahead})+
          Math.sin(e.id*8.73+r.seconds*5.77)*.102;
        r.shots.push({hostile:true,x:e.x,y:e.y,a,power:Math.round(spec.damage*.59)+r.zone+r.cycle,
          gun:e.kind,ttl:spec.range+72,hit:-1,velocity:v});
        events(r,'salvo','',e);e.lastFire=r.seconds;
        e.burst=(e.burst||0)+1;e.wait=e.burst%2?.204:spec.gap*1.15;
        if(e.kind===2&&e.burst%6===0&&d>200)sendFish(r,e,a,true);
      }
      return;
    }
    if (e.aim) {
      const a = e.aim;
      a.left -= dt;
      if (a.left <= 0) {
        if (r.fleet)
          for (const boat of r.fleet.allies) {
            if (boat.hp > 0 && a.spots.some((p) => distance(p, boat) < a.radius + 12 && !blocked(r, e, p)))
              boat.hp = Math.max(0, boat.hp - spec.damage);
          }
        const pos = a.spots.find((p) => distance(p, r) < a.radius + 12 && !blocked(r, e, p));
        if (pos)
          hitPlayer(
            r,
            (boss && r.zone ? 32 : spec.damage) + r.zone * 3 + Math.min(10, r.cycle * 2),
            boss ? maps[r.zone][1] : spec.name,
          );
        for (const p of a.spots) events(r, 'splash', '', p, a.radius);
        e.aim = null;
        e.wait = spec.gap * (1 - r.zone * 0.077);
      }
    } else if (chase && line && d < spec.range && !e.wait) {
      const x = target.x + (target.vx || 0) * 0.38,
        y = target.y + (target.vy || 0) * 0.38;
      if ((boss || e.kind === 2) && (e.salvo = (e.salvo || 0) + 1) % 3 === 2 && d > 205) {
        sendFish(r, e, bearing(e, { x, y }), true);
        e.wait = spec.gap + 0.75;
        return;
      }
      const spots = [{ x, y }];
      if (boss)
        for (let i = 0; i <= r.zone; i++) {
          const a = toward + PI * 0.5 + i * PI * 0.666;
          spots.push({ x: x + Math.cos(a) * 145, y: y + Math.sin(a) * 145 });
        }
      const time = spec.wind * (1 - r.zone * 0.05);
      e.aim = { spots, left: time, total: time, radius: boss ? 94 : 70 };
      events(r, 'aim', '', e);
    }
  }
  function damage(r, e, n) {
    if (e.hp <= 0) return;
    r.gunnery.damage += Math.min(n, e.hp);
    e.hp -= n;
    e.hit = 0.16;
    e.seen = 10;
    events(r, 'hit', String(n), e, n);
    if (e.hp > 0) return;
    r.kills++;
    T.log(r, '击沉第 ' + r.kills + ' 艘敌舰');
    trace(r, 'kill', e);
    r.enemies.splice(r.enemies.indexOf(e), 1);
    // The crew's sealed kit floats near the wreck, independent of its hold.
    if (e.kind !== 4) {
      const bag = { x: e.x + Math.cos(e.dir + 1.57) * 45, y: e.y + Math.sin(e.dir + 1.57) * 45 };
      O.collide(r,bag,4);
      drop(r, bag, [27, 23, 24, 26][e.kind]);
    }
    if (e.kind === 4) {
      const prize = drop(r, e, 3);
      prize.prize = true;
      r.delivery = 'dropped';
      r.mark = 'runner';
      events(r, 'kill', '灰鲭号沉没，靠近打捞金条', e, 1);
      return;
    }
    const boss = e.kind === 3;
    events(r, 'kill', boss ? '旗舰已沉！靠近橙色箱子取港钥' : '击沉' + foes[e.kind].name, e, boss ? 1 : 0);
    if (boss) {
      drop(r, e, 6);
      r.mark = 'flag';
    } else {
      const roll = random((r.seed ^ Math.imul(7654321, e.id)) >>> 0)();
      drop(
        r,
        e,
        e.kind === 2 ? (roll < 0.55 ? 5 : 3) : e.kind === 1 ? (roll < 0.63 ? 4 : 8) : roll < 0.2 ? 4 : 9,
      );
    }
  }
  function ordnance(r, dt) {
    const gun = guns[r.gun];
    r.shots = r.shots.filter((p) => {
      const prev = { x: p.x, y: p.y },
        d = dt * (p.velocity||1060);
      p.x += d * Math.cos(p.a);
      p.y += d * Math.sin(p.a);
      p.ttl -= d;
      if(p.height!=null){
        p.height+=p.rise*d*.23;
        if(p.height<-.37){events(r,'splash','',p,16);return false;}
      }
      if (blocked(r, prev, p)) {
        events(r, 'splash', '', p, 16);
        return false;
      }
      if(p.hostile){
        if(segment(prev,p,r)<=(r.swim?4.5:42)){
          hitPlayer(r,p.power,foes[p.gun].name);events(r,'splash','',p,17);return false;
        }
        for(const o of r.fleet?.allies||[])if(o.hp>0&&segment(prev,p,o)<40){
          o.hp=Math.max(0,o.hp-p.power);return false;
        }
        return p.ttl>0;
      }
      for (const e of r.enemies.slice()) {
        if (p.hit === e.id || segment(prev,p,e)>(e.kind===3?49:27))continue;
        if(p.height!=null&&(p.height<-.3||p.height>[4.6,6.1,6.3,12,8.5][e.kind]))continue;
        const stern = Math.cos(e.dir - p.a) > 0.82;
        r.gunnery.hits++;r.hitAt=r.seconds;
        damage(r, e, stern ? Math.round(p.power * 1.4) : p.power);
        if (stern) events(r, 'crit', '船尾', e);
        if ((p.gun ?? r.gun) === 2) {
          for (const other of r.enemies.slice())
            if (other !== e && distance(other, e) < 162) damage(r, other, 40);
          events(r, 'splash', '', e, 99);
        }
        if ((p.gun ?? r.gun) === 3 && p.hit === -1) {
          p.hit = e.id;
          continue;
        }
        return false;
      }
      return p.ttl > 0;
    });
  }
  function pursuers(r, dt) {
    if (!r.cargo.includes(6) && r.delivery !== 'taken') return;
    count(r, 'alarm', dt);
    if (!r.alarm) {
      r.alarm = 15;
      const a = r.dir + PI + (r.arrivals % 2 ? 1 : -1) * 1.03;
      if (r.arrivals < 6 && r.enemies.length < 16)
        makeEnemy(
          r,
          r.arrivals++ % 2,
          clamp(r.x + Math.cos(a) * 423, -limit, limit),
          clamp(r.y + Math.sin(a) * 423, -limit, limit),
          a,
        );
      for (const e of r.enemies) if (!r.cloud && distance(e, r) < 940) e.seen = 10;
      events(r, 'ping', r.cargo.includes(6) ? '港钥发报，追兵正在靠近' : '拦截艇正在追击金条');
    }
  }
  function settle(p, won, reason) {
    const r = p.run;
    if (!r) return null;
    const previous=facilities(p);
    // Rejoin the held weapon to its mount before rescue, failure or successful extraction.
    if(r.marine?.weapon)L.stowGun(r);
    // Return protected items once, before salvage and wreck generation.
    const protectedItems=won?r.cargo.filter((k,i)=>r.bins?.[i]==='safe'):L.secured(r);
    if(!won&&protectedItems.length){
      p.stash.push(...protectedItems);
      p.found=[...new Set([...p.found,...protectedItems])];
    }
    const record = T.account(p, r, won);
    record.protectedItems=protectedItems;
    if(r.wear)p.wear=r.wear;
    const key = won && r.cargo.includes(6),
      fresh = key && !p.keys.includes(r.zone);
    const domain = won ? F.returnHome(p, r) : { fresh: [], income: 0 };
    if (won) {
      if(!r.swim){
      if (r.gun) p.guns[r.gun]++;
      p.ship = r.ship;
      p.gun = r.gun;
      p.kit = [r.kit[0], r.kit[1] && r.fix === 2, !!r.smoke];
      }
      p.found = [...new Set([...p.found, ...r.cargo])];
      p.stash.push(...r.cargo);
      p.cash += 2 * r.contract;
      if(r.cargo.length+record.sealed.length>=2)p.pier=true;
      if(r.passenger)p.engineer=true;
      if([...r.cargo,...record.sealed].some(k=>r.captured?.includes(k)))p.armory=true;
      if(r.cargo.includes(6)||r.claims.some(k=>k===30013))p.beacon=true;
      p.wins++;
      p.best = Math.max(p.best, value(r.cargo) + 2 * r.contract);
      if (fresh) p.keys.push(r.zone);
    } else p.losses++;
    p.kills += r.kills;
    trace(r, 'end');
    if(p.wreck?.sector!=null)p.wreck.sector=null;
    const progress=creditRun(p,r,won,reason,record,fresh,domain);
    const result = {
      ...record,progress,
      swim:r.swim,
      restored:facilities(p).map((ready,i)=>ready&&!previous[i]?i:-1).filter(i=>i>=0),
      domain,
      boardKills: r.boardKills,
      sector: r.sector,
      path: r.path,
      marks: r.marks,
      gunnery: r.gunnery,
      delivery: r.delivery || null,
      operation: r.operation,
      won,
      reason,
      zone: r.zone,
      ship: r.ship,
      gun: r.gun,
      kit: r.kit,
      cargo: r.cargo,
      contract: r.contract,
      fresh,
      grand: fresh && p.keys.length === 3,
      stake: r.stake,
      kills: r.kills,
      seconds: Math.floor(r.seconds),
    };
    p.last = result;
    p.log.unshift(result);
    p.log.length = Math.min(8, p.log.length);
    p.run = null;
    return result;
  }
  function drift(p, id) {
    return T.resolve(p, id, settle, random);
  }
  function sinking(p, reason) {
    if(p.run.swim)return settle(p,false,'泅渡遇险 · '+reason);
    return T.sink(p.run, reason) ? null : settle(p, false, reason);
  }
  function sortie(p, role) {
    const r = p.run;
    T.prepare(p);
    if (!r.swim&&role != null && idx(role, 3)) T.deploy(r, role);
    else restoreWreck(p);
  }
  function tick(p, input, dt) {
    const r = p.run;
    if (!r) return null;
    if (r.drift) {
      if (r.drift.film > 0) r.drift.film = Math.max(0, r.drift.film - dt);
      else if ((r.drift.left -= dt) <= 0) return drift(p, 2);
      return null;
    }
    r.seconds += dt;
    if (r.seconds >= T.period(r)) return settle(p, false, '封锁合拢');
    if (!r.path.length || r.seconds - r.path.at(-1)[2] >= 1) trace(r);
    if (r.foot != null) {
      if (r.delivery === 'moving' && runner(r)) smuggler(r, runner(r), dt);
      S.tick(r, input, dt);
      if(r.swim)r.hp=r.marine.hp;
      if (r.marine.hp <= 0) return settle(p, false, '岸上阵亡');
      return null;
    }
    T.update(r, dt, hitPlayer);
    if (!r.hp) return sinking(p, r.cause);
    if (r.fleet) {
      const win = T.fleet(r, dt, { makeEnemy, damage, move, nearest, distance, blocked, bearing });
      if (win) return settle(p, true, win);
    }
    player(r, dt, input);
    if(r.mounts)R.tick(r,input,dt,{turn,blocked,bearing,distance,nearest,events});
    if(O.open(r)&&O.seam(r)){changeSector(p);return null;}
    swim(r, dt);
    if (!r.hp) return sinking(p, r.cause);
    for (const mine of r.mines.slice()) {
      if (distance(r, mine) < (r.swim?28:97)) {
        hitPlayer(r, 36, '水雷');
        events(r, 'splash', '', mine, 137);
        r.mines.splice(r.mines.indexOf(mine), 1);
        if (!r.hp) return sinking(p, '水雷');
      }
    }
    ordnance(r, dt);
    if (!r.hp) return sinking(p, r.cause);
    pursuers(r, dt);
    for (const e of r.enemies.slice()) {
      enemy(r, e, dt);
      if (e.hp > 0 && e.leg !== lane.length) contact(r, e);
      if (!r.hp) return sinking(p, r.cause);
    }

    const exit = r.gates.findIndex((g) => distance(g, r) < 162);
    if (r.exit !== exit) {
      r.hold = 0;
      r.exit = exit;
      if (exit >= 0) events(r, 'exit', '靠近绿灯，等待接应');
    }
    if (exit >= 0) {
      r.hold += dt;
      if (r.hold >= r.gates[exit].time) return settle(p, true, r.gates[exit].name);
    }
    return null;
  }
  // The broker offers to buy this entire haul at double price on the next coast.
  // Re-embark only from the results screen, before any warehouse change.
  function transfer(p, seed) {
    const o = p.last;
    if (p.swim||p.run || !o?.won || o.contract || !o.cargo.length || o.grand) return false;
    if (!unlocked(p,(o.zone+1)%maps.length))return false;
    const start = p.stash.length - o.cargo.length;
    if (start < 0 || !o.cargo.every((k, i) => p.stash[start + i] === k)) return false;
    p.stash.length = start;
    p.zone = (o.zone + 1) % 3;
    p.sector = null;
    const r = launch(p, seed);
    r.contract = value(o.cargo);
    toExit(r);
    for (const gate of r.gates) {
      // Brokers use marked cargo boxes. A blockade cutter is waiting offshore.
      const toward = bearing(gate, r);
      makeEnemy(r, 2, gate.x + Math.cos(toward) * 231, gate.y + Math.sin(toward) * 231, toward);
    }
    return true;
  }
  function nextCycle(p) {
    if (p.run || p.keys.length !== 3) return false;
    p.cycle++;
    p.keys = [];
    p.zone = 0;
    p.sector = null;
    return true;
  }

  // Old campaign payloads are inert. Only validated live fields can reach the UI.
  function valid(p) {
    const num = (n) => Number.isFinite(n) && Math.abs(n) < 1e10;
    const nat = (n) => num(n) && Number.isSafeInteger(n) && n >= 0;
    const object = (o) => o !== null && typeof o === 'object' && !Array.isArray(o);
    const list = (a, fn, max = 50000) => Array.isArray(a) && a.length <= max && a.every(fn);
    const all = (o, fields) => object(o) && fields.split(' ').every((k) => num(o[k]));
    const pos = (o) => all(o, 'x y');
    const cargo = (a) => list(a, (n) => idx(n, goods.length),goods.length);
    const rounds = m=>m.rounds==null||object(m.rounds)&&
      ['reserve','chambers'].every(key=>list(m.rounds[key],nat,F.arms.length)&&m.rounds[key].length>=5)&&
      m.rounds.chambers.every((count,a)=>count<=F.arms[a][3]);
    const actions=m=>(m.toss==null||num(m.toss)&&m.toss>=0&&m.toss<=S.release+S.follow+.01)&&
      (m.wrap==null||num(m.wrap)&&m.wrap>=0&&m.wrap<=3)&&
      (m.wrapTime==null||num(m.wrapTime)&&m.wrapTime>0&&m.wrapTime<=3)&&
      (m.medical==null||object(m.medical)&&(m.medical.key===-1&&m.medical.from==='issue'||
        idx(m.medical.key,goods.length)&&L.describe(m.medical.key).kind==='急救'&&['pocket','bag','rig'].includes(m.medical.from)));
    const kits = (a) => list(a, (k) => typeof k === 'boolean', 3) && a.length === 3;
    const kit8=o=>G.valid(o.wear)&&(o.swim==null||typeof o.swim==='boolean')&&
      (o.tuning===undefined||list(o.tuning,v=>idx(v,4),3)&&o.tuning.length===3&&o.tuning[0]===0);
    const outfit = (o) =>
      object(o) &&
      idx(o.ship, ships.length) &&
      idx(o.gun, guns.length) &&
      idx(o.zone, maps.length) &&
      kits(o.kit);
    const moduleId = (i) => i === -1 || idx(i, designs.length);
    const track = (o) =>
      (o.path == null || list(o.path, (a) => list(a, num, 3) && a.length === 3, 1500)) &&
      (o.marks == null ||
        list(
          o.marks,
          (a) =>
            Array.isArray(a) &&
            a.length === 4 &&
            num(a[0]) &&
            num(a[1]) &&
            ['kill', 'gold', 'key', 'end'].includes(a[2]) &&
            num(a[3]),
          400,
        )) &&
      (o.gunnery == null || all(o.gunnery, 'fired hits damage')) &&
      (o.operation == null || idx(o.operation, operations.length));
    const log = (o) =>
      outfit(o) &&
      track(o) &&
      all(o, 'stake seconds kills contract') &&
      typeof o.reason === 'string' &&
      cargo(o.cargo)&&(!o.protectedItems||cargo(o.protectedItems));
    const sector = (n) => n == null || idx(n, F.count);
    const flags = (a) => a == null || list(a, (n) => idx(n, 480045), 480045);
    const kitState = (s) =>
      (s.bag == null || idx(s.bag, 4)) &&
      (!s.base || (list(s.base, (n) => idx(n, 4), 4) && s.base.length === 4)) &&
      sector(s.sector);
    if (
      !object(p) ||
      !kitState(p) ||
      (p.orders != null && !idx(p.orders, 4)) ||
      (p.wreck &&
        !(
          pos(p.wreck) &&
          sector(p.wreck.sector) &&
          idx(p.wreck.zone, 3) &&
          cargo(p.wreck.items) &&
          p.wreck.items.length <= 64
        )) ||
      !flags(p.flags) ||
      (p.stations!=null&&!list(p.stations,n=>idx(n,20),20)) ||
      (p.jobs!=null&&!nat(p.jobs)) ||
      (p.stock && (!list(p.stock, nat, 8) || p.stock.length !== 8)) ||
      (p.bags && !list(p.bags, (n) => idx(n, 4), 4))
    )
      return false;
    if (p.version === 2)
      return (
        object(p.main) && Array.isArray(p.main.history) && nat(p.main.lives) && typeof p.sound === 'boolean'
      );
    if (
      p.version !== 3 || !R.valid(p.yard) ||
      (p.xp!==undefined&&(!nat(p.xp)||p.xp>999999999)) ||
      (p.west!=null&&(!object(p.west)||!nat(p.west.score)||!nat(p.west.count)||typeof p.west.saved!=='boolean'||
        [p.west.bridge,p.west.ice].some(o=>o!=null&&(!object(o)||!nat(o.score)||!nat(o.count))))) ||
      (p.task != null && !idx(p.task, operations.length)) ||
      (p.mod != null && !moduleId(p.mod)) ||
      (p.built != null && !list(p.built, (i) => idx(i, designs.length), 3)) ||
      (p.plan != null && !idx(p.plan, C.sites.length)) ||
      !outfit(p) || !kit8(p) ||
      !idx(p.officer, crew.length) ||
      !all(p, 'cash wins losses best kills cycle') ||
      !list(p.ships, nat, 3) ||
      p.ships.length !== 3 ||
      !list(p.guns, nat, 4) ||
      p.guns.length !== 4 ||
      ((p.ship||p.swim===false) && !p.ships[p.ship]) ||
      (p.gun && !p.guns[p.gun]) ||
      !list(p.keys, (k) => idx(k, 3), 3) ||
      !cargo(p.pack) ||
      !L.valid(p) ||
      !cargo(p.found) ||
      !cargo(p.stash) ||
      !list(p.log, log, 8) ||
      (p.last && !log(p.last))
    )
      return false;
    if (p.run === null) return true;
    const r = p.run;
    if (
      !object(r) || !R.check(r) || !kit8(r) || (r.relief!=null&&![21,S.fuses].includes(r.relief)) || (r.landingPad!=null&&!pos(r.landingPad)) ||
      (r.swim&&(!r.wear||!all(r,'stroke stamina pace')||r.ship||r.gun||r.mounts||r.tubes||r.fleet||r.stamina<0||r.stamina>100)) ||
      !kitState(r) ||
      !flags(r.claims) ||
      (r.manifests!=null&&!list(r.manifests,n=>idx(n,20),20)) ||
      (r.lightLevel!=null&&!idx(r.lightLevel,12)) ||
      (r.visited && !list(r.visited, (n) => idx(n, F.count), 1000)) ||
      (r.places &&
        !list(
          r.places,
          (o) => pos(o) && idx(o.id, 15) && idx(o.theme, 8) && typeof o.name === 'string',
          15,
        )) ||
      (r.foot != null && (!idx(r.foot, O.sitesFor(r).length) || !r.rooms?.[r.foot] || !pos(r.marine))) ||
      (r.marine &&
        (!all(r.marine, 'hp max armor mag heal flash reload sprint dash wait hit') ||
          !idx(r.marine.weapon, F.arms.length)||!rounds(r.marine)||!actions(r.marine)||
          (r.marine.plateMass!=null&&!nat(r.marine.plateMass)))) ||
      (r.rooms &&
        ((r.station!=null&&(!idx(r.station,20)||!r.lower||!r.rooms[30+r.foot*20+r.station])) ||
          (!r.rooms[15 + r.foot] && r.lower&&r.station==null) ||
          !object(r.rooms) ||
          !Object.values(r.rooms).every(
            (l) =>
              object(l) &&
              idx(l.kind, 8) &&
              (l.thrown==null||all(l.thrown,'x y z vx vy vz age spin')&&l.thrown.age>=0&&l.thrown.age<S.fuse)&&
              (l.flare==null||all(l.flare,'x y z left')&&l.flare.left<=.2)&&
              pos(l.lever) &&
              pos(l.lift) &&
              (!l.lower || list(l.hazards, (h) => all(h, 'x y phase'), 16)) &&
              list(
                l.guards,
                (g) =>
                  all(g, 'x y hp max k dir cd hit stun walk phase alert warn') &&
                  idx(g.k, 3) &&
                  F.armIndex(g.gun)>0,
                12,
              ) &&
              list(l.blocks, (b) => all(b, 'x y w h k'), 80) &&
              list(l.trails, (t) => all(t, 'x y b c ttl'), 60) &&
              list(l.cases, (b) => pos(b) && typeof b.name === 'string' && cargo(b.items), 500),
          )))
    )
      return false;
    return (
      (!r.sealed ||
        (cargo(r.sealed) &&
          r.sealed.length <= 6 &&
          all(r, 'cool active black orders') &&
          list(r.journal, (j) => Array.isArray(j) && num(j[0]) && typeof j[1] === 'string', 8))) &&
      (!r.drift || (all(r.drift, 'left chance film') && typeof r.drift.cause === 'string')) &&
      (!r.fleet ||
        (idx(r.fleet.role, 3) &&
          all(r.fleet, 'wave next service prize') &&
          list(r.fleet.allies, (a) => all(a, 'x y hp dir cd'), 6) &&
          list(r.fleet.buoys, (b) => all(b, 'x y progress'), 3) &&
          r.fleet.buoys.length === 3 &&
          list(r.fleet.lines, (l) => all(l, 'x y b c left'), 20))) &&
      outfit(r) &&
      track(r) &&
      (r.mod == null || moduleId(r.mod)) &&
      (r.tubes == null ||
        (all(r, 'tubes tubeWait') &&
          list(r.fish, (f) => all(f, 'x y a ttl') && typeof f.hostile === 'boolean', 32))) &&
      idx(r.officer, crew.length) &&
      all(
        r,
        'x y dir vx vy gunDir serial hp max fix smoke cloud dash boost seconds mag hit wait reload kills hold alarm arrivals exit lock stake cycle seed',
      ) &&
      ((r.mark === 'exit2' && r.gates?.length === 3) ||
        ['wreck', 'flag', 'exit0', 'exit1', 'runner', 'watch'].includes(r.mark) ||
        idx(r.mark, O.sitesFor(r).length)) &&
      cargo(r.cargo) && L.valid(r) &&
      all(r, 'scan diesel pierce') &&
      list(r.holds, (h) => object(h) && typeof h.opened === 'boolean' && cargo(h.items), C.sites.length) &&
      r.holds.length === O.sitesFor(r).length &&
      (!r.search || (all(r.search, 'id span left') && idx(r.search.id, C.sites.length))) &&
      list(r.gates, (g) => all(g, 'x y time') && typeof g.name === 'string', 3) &&
      r.gates.length === (r.radioGate ? 3 : 2) &&
      list(r.mines, pos, 12) &&
      nat(r.contract) &&
      list(r.rocks, (o) => all(o, 'x y size') && idx(o.k, 9), 50) &&
      list(r.loot, (o) => all(o, 'x y id') && idx(o.k, goods.length), 100) &&
      list(r.shots, (s) => all(s, 'x y a ttl hit power'), 130) &&
      list(
        r.enemies,
        (e) =>
          all(e, 'x y id dir angle hp max wait seen hit v') &&
          idx(e.kind, 5) &&
          (e.kind !== 4 || (idx(e.leg, lane.length) && e.leg > 0)) &&
          pos(e.home) &&
          (!e.last || pos(e.last)) &&
          (!e.aim || (all(e.aim, 'left total radius') && list(e.aim.spots, pos, 5))),
        30,
      )
    );
  }
  return {
    limit,
    required,rank,threshold,unlocked,award,
    facilities,works,
    drift,
    sortie,
    previewCell,changeSector,
    random,
    distance,
    bearing,
    ships,
    guns,
    kits,
    foes,
    goods,
    crew,
    maps,
    profile,
    migrate,
    valid,
    fit,
    sell,
    sellAll,
    localSite,
    search,
    collect,
    use,
    stow,
    loadFactor,
    value,valuation,
    price,
    launch,
    tick,
    settle,
    gear,
    toss,
    take,
    visible,
    blocked,
    target, salvage, winch,
    mark,
    toExit,
    aimPoint,
    nearest,
    transfer,
    nextCycle,
    install,
    designs,
    bays,
    delay,
    order,
    operations,
    lane,
    runner,
    deliveryTime,
    torpedo,
    reload,
  };
})();
if (typeof module !== 'undefined') module.exports = Raid;
