'use strict';
const Abyss = ((L) => {
  const span = 2800,
    tau = Math.PI * 2,
    distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)),
    coord = (v) => Math.floor(v / span + 0.5);
  const point = (x, y) => ({ x, y }),
    region = (s) => [coord(s.x), coord(s.y)];
  function hash(x, y, seed) {
    let a = Math.imul(x, 0x1f123bb5) ^ Math.imul(y, 0x5f356495) ^ seed;
    a = Math.imul(a ^ (a >>> 16), 0x7feb352d);
    a = Math.imul(a ^ (a >>> 15), 0x846ca68b);
    return (a ^ (a >>> 16)) >>> 0;
  }
  function random(seed) {
    return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  }
  const biomes = ['沉城浅海', '冰脊海峡', '赤潮暗礁', '风暴海沟', '静默水道', '雾海群岛'];
  const first = [
    '南极星',
    '绯岩',
    '白鲸',
    '盲湾',
    '灰烬',
    '霜脊',
    '风切',
    '西岸',
    '锈湾',
    '风暴眼',
    '白礁',
    '寒鸦',
    '归墟',
    '松涛',
    '长夜',
    '月蚀',
  ];
  const types = [
    '港',
    '旧城',
    '沉船',
    '灯塔',
    '聚落',
    '断桥',
    '电台',
    '观测站',
    '漂流物',
    '救生艇',
    '黑匣子',
  ];
  const origin = [
    '零号港',
    '沉没街区',
    '锈鲸号',
    '白礁灯塔',
    '白桅集市',
    '沉桥',
    '第七电台',
    '海防站',
    '漂流箱',
    '救生艇',
    '黑匣子',
  ];
  const scale = [334, 362, 292, 223, 300, 340, 178, 276, 57, 78, 63];
  const sites = [
    [-325, 210],
    [-425, -540],
    [160, -258],
    [733, -955],
    [905, 533],
    [-965, 824],
    [-876, -129],
    [-203, 1025],
    [474, 67],
  ];
  const sectorName = (x, y) => 'E' + (x >= 0 ? '+' : '') + x + '  N' + (-y >= 0 ? '+' : '') + -y;
  const equipment = [
    ['轮机', '每级提升 12% 航速，降低 7% 油耗。'],
    ['龙骨', '每级提高 30 点耐久，同时修复 30 点。'],
    ['声呐', '每级扩展 200 米扫描半径。'],
    ['火控', '甲板炮每次齐射额外造成 3 点伤害。'],
  ];
  const works = [
    ['救生船坞', '每级使入港时的免费维修量提高 20 点。'],
    ['冶炼平台', '每次打捞遗址，额外产出 2 份合金。'],
    ['观测阵列', '每级让声呐暴露时间缩短 3 秒。'],
  ];
  function zone(x, y, seed) {
    const key = x + ',' + y,
      h = hash(x, y, seed),
      rand = random(h),
      start = !x && !y;
    const kind = start ? 0 : 1 + (h % 5),
      name = start ? '零号' : first[(h >>> 8) % first.length];
    const items = [];
    function add(i, k, a, b) {
      const size = scale[k];
      items.push({
        x: x * span + a,
        y: y * span + b,
        k,
        i,
        zone: key,
        id: key + ':' + i,
        size,
        radius: k < 8 ? size * 0.29 + 12 : 29,
        name: start ? origin[k] : k >= 8 ? types[k] : name + types[k],
      });
    }
    const layout = sites.map((t) => t.slice());
    // Harbour and landmark identities stay fixed while the channel geometry varies by sector.
    if (!start) {
      for (let i = layout.length - 1; i > 1; i--) {
        const j = 1 + Math.floor(rand() * i);
        [layout[i], layout[j]] = [layout[j], layout[i]];
      }
    }
    for (const [i, [a, b]] of layout.entries()) {
      const dx = start ? 0 : (rand() - 0.5) * 402,
        dy = start ? 0 : (rand() - 0.5) * 360;
      add(i, i, a + dx, b + dy);
    }
    for (let n = 0; n < 25; n++) {
      let a, b;
      for (let j = 0; j < 30; j++) {
        a = (rand() - 0.5) * 2560;
        b = (rand() - 0.5) * 2560;
        if (
          items.every((o) => Math.hypot(o.x - x * span - a, o.y - y * span - b) > o.radius + 81) &&
          (!start || Math.hypot(a, b) > 360)
        )
          break;
      }
      add(n + 9, n === 0 ? 9 : n <= 3 ? 10 : 8, a, b);
    }
    if (start) {
      add(34, 8, 280, 169);
      add(35, 8, -118, -193);
      add(36, 8, 83, 270);
    }
    const storms = Array.from({ length: kind === 3 ? 3 : 1 }, (_, i) => ({
      x: x * span + (start ? 1120 : rand() * 1900 - 950),
      y: y * span + (start ? -220 : rand() * 1900 - 950),
      phase: rand() * tau,
      radius: kind === 3 ? 315 : 240,
    }));
    return { x, y, key, items, storms, name, kind, patrol: point(x * span + 870, y * span - 400) };
  }
  function fresh(seed = 70073, daily = '') {
    return {
      seed,
      daily,
      x: 0,
      y: 0,
      angle: -1.02,
      seconds: 0,
      miles: 0,
      hull: 145,
      fuel: 125,
      metal: 8,
      intel: 0,
      lives: 0,
      gear: [0, 0, 0, 0],
      works: [0, 0, 0],
      ship: 0,
      roster: [0],
      officer: 0,
      history: [],
      log: [],
      visited: ['0,0'],
      used: {},
      relays: [],
      delivered: 0,
      job: null,
      heat: 0,
      kills: 0,
      voyages: 0,
      score: 0,
      ended: '',
      samples: 0,
      scans: 0,
      sonar: 0,
      boost: 0,
      quiet: false,
      spawn: null,
      chart: [],
      lastPort: [0, 0],
      route: null,
      foes: [],
      chapterFight: -1,
      finale: 0,
    };
  }
  function profile() {
    return { version: 2, main: fresh(), daily: null, records: [], route: 'main', sound: true };
  }
  function clockDay() {
    return new Date().toISOString().slice(0, 10);
  }
  function challenge(day = clockDay()) {
    return fresh(hash(Number(day.replaceAll('-', '')), 1, 93784), day);
  }
  function valid(data) {
    // Only trusted primitives from an imported backup may reach the simulation or UI.
    function safe(s, daily) {
      const num = (x) => Number.isFinite(x) && Math.abs(x) < 1e12;
      const two = (a) => Array.isArray(a) && a.length === 2 && a.every(Number.isSafeInteger);
      const pos = (o) => o && num(o.x) && num(o.y);
      const arr = (v, max, n) =>
        Array.isArray(v) &&
        (!n || v.length === n) &&
        v.every((i) => Number.isSafeInteger(i) && i >= 0 && i <= max);
      const ids = (a) =>
        Array.isArray(a) && a.every((i) => typeof i === 'string' && /^-?\d+,-?\d+(:\d+)?$/.test(i));
      if (
        !s ||
        typeof s !== 'object' ||
        Object.keys(fresh()).some((k) => typeof fresh()[k] === 'number' && !num(s[k]))
      )
        return false;
      if (
        ![0, 1, 2, 3, 4].includes(s.finale) ||
        ![0, 1, 2].includes(s.ship) ||
        !arr(s.gear, 4, 4) ||
        !arr(s.works, 3, 3) ||
        !arr(s.roster, 5) ||
        !s.roster.includes(s.officer)
      )
        return false;
      if (
        !arr(s.history, 1) ||
        s.history.length > L.stops.length ||
        !ids(s.relays) ||
        !ids(s.visited) ||
        !ids(s.chart) ||
        !two(s.lastPort)
      )
        return false;
      if (!s.used || !ids(Object.keys(s.used)) || !Object.values(s.used).every(num)) return false;
      if (
        s.route !== null &&
        (!pos(s.route) || typeof s.route.id !== 'string' || (s.route.id && !ids([s.route.id])))
      )
        return false;
      if (
        !Array.isArray(s.foes) ||
        s.foes.length > 10 ||
        !s.foes.every(
          (f) => pos(f) && [f.hp, f.angle, f.timer, f.total].every(num) && (!f.aim || pos(f.aim)),
        )
      )
        return false;
      if (s.job && (!two(s.job.to) || !num(s.job.price) || !num(s.job.until))) return false;
      return (
        typeof s.daily === 'string' &&
        (daily ? /^\d{4}-\d\d-\d\d$/.test(s.daily) : s.daily === '') &&
        Array.isArray(s.log) &&
        s.log.every((t) => typeof t === 'string' && t.length < 240) &&
        ['', 'lost', 'win', 'out'].includes(s.ended)
      );
    }
    return (
      !!data &&
      data.version === 2 &&
      safe(data.main, false) &&
      (data.daily === null || safe(data.daily, true)) &&
      (data.route === 'main' || (data.route === 'daily' && !!data.daily)) &&
      Array.isArray(data.records) &&
      data.records.every(
        (a) => Array.isArray(a) && /^\d{4}-\d\d-\d\d$/.test(a[0]) && Number.isSafeInteger(a[1]),
      )
    );
  }
  function stats(s) {
    const boat = L.ships[s.ship];
    return {
      hp: boat[3] + 30 * s.gear[1],
      fuel: boat[4],
      speed: boat[5] * (1 + s.gear[0] * 0.12) * (s.officer === 5 ? 1.2 : 1),
      radius: 760 + s.gear[2] * 200,
      damage: (s.ship === 1 ? 14 : 9) + 3 * s.gear[3],
      rate: s.officer === 0 ? 6 : 10,
    };
  }
  function cost(s, i, base = false) {
    const level = (base ? s.works : s.gear)[i];
    return base ? 12 + level * 10 : 8 + level * 7;
  }
  function upgrade(s, i, base = false) {
    const levels = base ? s.works : s.gear,
      c = cost(s, i, base);
    if (!Number.isInteger(levels[i]) || levels[i] >= (base ? 3 : 4) || s.metal < c || s.daily) return false;
    s.metal -= c;
    levels[i]++;
    if (!base && i === 1) s.hull += 30;
    return true;
  }
  function changeShip(s, id) {
    if (s.daily || s.history.length < 4 || !L.ships[id]) return false;
    const prev = stats(s);
    s.ship = id;
    const after = stats(s);
    s.hull = (s.hull * after.hp) / prev.hp;
    s.fuel = (s.fuel * after.fuel) / prev.fuel;
    return true;
  }
  function area(r, x, y) {
    const key = x + ',' + y;
    if (!r.cache.has(key)) {
      if (r.cache.size >= 100) r.cache.delete(r.cache.keys().next().value);
      r.cache.set(key, zone(x, y, r.s.seed));
    }
    return r.cache.get(key);
  }
  function around(r) {
    const [x, y] = region(r.s),
      key = x + ',' + y;
    if (r.here === key) return;
    r.here = key;
    r.sea = area(r, x, y);
    r.near = [];
    r.storms = [];
    for (let j = y - 1; j <= y + 1; j++)
      for (let i = x - 1; i <= x + 1; i++) {
        const a = area(r, i, j);
        r.near.push(...a.items);
        r.storms.push(...a.storms);
      }
    const s = r.s;
    if (!s.visited.includes(key)) {
      s.visited.push(key);
      s.score += 120;
      notify(r, '发现 ' + r.sea.name + '海域 · 测绘 +120');
    }
  }
  function make(s) {
    const r = {
      s,
      cache: new Map(),
      events: [],
      here: null,
      speed: 0,
      stick: null,
      alarm: 0,
      gun: 0,
      flare: 0,
      wait: 0,
      prompt: null,
      locked: null,
      drive: 0,
      ping: null,
      warning: 0,
      escort: [],
      hits: [],
      drift: 0,
      scanned: null,
    };
    around(r);
    return r;
  }
  const site = (r, x, y, i) => area(r, x, y).items[i];
  const port = (r) => site(r, ...region(r.s), 0);
  const remaining = (s) => Math.max(0, 300 - s.seconds);
  function target(r) {
    const s = r.s;
    if (s.daily) {
      const order = [
        [0, 0, 3],
        [1, 0, 4],
        [0, 1, 7],
        [0, 0, 0],
      ];
      return site(r, ...order[Math.min(3, s.samples)]);
    }
    const m = L.get(s);
    if (m) return site(r, ...m.at);
    if (s.job) return site(r, ...s.job.to, 0);
    const [x, y] = region(s);
    for (let d = 0; d < 1000; d++) {
      const t = site(r, x + d, y, 3);
      if (!s.relays.includes(t.id)) return t;
    }
    return port(r);
  }
  const mission = (r) =>
    r.s.daily
      ? r.s.samples >= 3
        ? '返回零号港交付'
        : '扫描信标 ' + (r.s.samples + 1) + ' / 3'
      : L.get(r.s)?.goal || (r.s.job ? '交付补给' : '点亮新的中继塔');
  function tell(r, type, info = {}) {
    r.events.push({ type, ...info });
  }
  function notify(r, text) {
    tell(r, 'toast', { text });
  }
  function log(r, t) {
    r.s.log.unshift(t);
    r.s.log.length = Math.min(32, r.s.log.length);
    tell(r, 'save');
  }
  const used = (s, o) => !!s.used[o.id] && (s.used[o.id] < 0 || s.used[o.id] > s.seconds);
  const revealed = (s, o) => o.k !== 10 || s.chart.includes(o.id);
  function travel(r, o) {
    if (!o || !Number.isFinite(o.x) || !Number.isFinite(o.y)) return;
    r.s.route = { x: o.x, y: o.y, id: o.id || '' };
    r.locked = null;
    r.stick = null;
    r.wait = 0;
  }
  function steer(r, x, y) {
    r.stick = { x, y };
    r.s.route = null;
  }
  function stop(r) {
    r.stick = null;
    r.s.route = null;
    r.speed = 0;
    r.drive = 0;
  }
  function pauseAt(r, kind, o) {
    stop(r);
    r.prompt = { kind, o };
    r.locked = o?.id;
    tell(r, 'dialog', { kind });
    tell(r, 'save');
  }
  function apply(r, g) {
    const s = r.s;
    for (const k of ['hull', 'fuel', 'metal', 'intel', 'lives', 'heat']) {
      if (g[k]) s[k] += g[k];
    }
    if (g.crew && !s.roster.includes(g.crew)) {
      s.roster.push(g.crew);
      s.officer = g.crew;
    }
    if (g.lives && s.officer === 4) s.hull += 16;
    const a = stats(s);
    s.fuel = clamp(s.fuel, 1, a.fuel);
    s.hull = clamp(s.hull, 1, a.hp);
    s.score += Math.max(0, (g.lives || 0) * 10 + (g.intel || 0) * 45 + (g.metal || 0) * 3);
  }
  function refill(r, o) {
    const s = r.s;
    s.lastPort = o.zone.split(',').map(Number);
    if (!used(s, o)) {
      s.fuel = stats(s).fuel;
      s.hull = Math.min(stats(s).hp, s.hull + 35 + 20 * s.works[0]);
      s.used[o.id] = s.seconds + 40;
      notify(r, '港口补给 · 油舱已满，船体已检修');
    }
    if (s.job && s.job.to.join(',') === o.zone) {
      const amount = s.job.price + (s.seconds <= s.job.until ? 12 : 0);
      apply(r, { metal: amount, intel: 2 });
      s.delivered++;
      s.job = null;
      log(r, '交付补给，收到 ' + amount + ' 合金。');
      notify(r, '合约交付 · 合金 +' + amount);
    }
  }
  function offers(r, o) {
    const [x, y] = o.zone.split(',').map(Number),
      s = r.s;
    const d = hash(x, y, s.delivered + s.seed) % 4;
    return [0, 1].map((v) => {
      const [a, b] = [
          [1, 0],
          [0, 1],
          [-1, 0],
          [0, -1],
        ][(d + v) % 4],
        n = v + 1;
      return { to: [x + a * n, y + b * n], price: 18 + n * 7, until: Math.ceil(s.seconds + 25 * n + 12) };
    });
  }
  function decide(r, index) {
    const s = r.s,
      m = L.get(s),
      p = r.prompt;
    if (!p) return false;
    const o = p.o;
    if (p.kind === 'story') {
      const c = m?.choices[index];
      if (!c) return false;
      s.history.push(index);
      s.used[o.id] = o.k === 0 ? s.seconds + 40 : -1;
      apply(r, c.gain);
      s.score += 160;
      s.quiet = false;
      if (o.k === 3 && !s.relays.includes(o.id)) s.relays.push(o.id);
      log(r, m.name + ' · ' + c.label + '。' + c.after);
      r.prompt = null;
      notify(r, c.after);
      if (!L.get(s)) {
        s.finale = s.history.at(-1) === 1 ? (s.intel >= 12 ? 1 : 2) : s.lives >= 130 ? 3 : 4;
        pauseAt(r, 'ending', o);
      } else if (o.k === 0) pauseAt(r, 'port', o);
      else travel(r, target(r));
    } else if (p.kind === 'find') {
      if (used(s, o) || ![0, 1].includes(index)) return false;
      const gain = salvage(s, o)[index].gain;
      apply(r, gain);
      s.used[o.id] = s.seconds + 240;
      if (o.k === 3 && index === 0 && !s.relays.includes(o.id)) s.relays.push(o.id);
      log(r, o.name + ' · ' + salvage(s, o)[index].label);
      r.prompt = null;
      notify(r, '作业完成 · 物资已入舱');
    } else return false;
    return true;
  }
  function salvage(s, o) {
    const metal = 7 + 2 * s.works[1] + (s.officer === 2 ? 3 : 0);
    const p = (label, gain) => ({ label, gain });
    if (o.k === 3 && !s.relays.includes(o.id))
      return [p('接入中继网 · 解锁跨区转移', { intel: 1 }), p('拆回发电机', { metal: metal + 4 })];
    if (o.k === 4 || o.k === 6)
      return [p('接走滞留的居民', { lives: 8, fuel: -5 }), p('交换物资', { metal, fuel: 28 })];
    if (o.k === 7) return [p('读取气象终端', { intel: 3, heat: 14 }), p('回收天线阵列', { metal })];
    return [
      p('绞盘回收钢材', { metal: metal + 3 }),
      p('潜入水下寻找航芯', { intel: 2, hull: -6, metal: 3 }),
    ];
  }
  function transfer(r, id) {
    const s = r.s;
    if (!s.relays.includes(id) || s.intel < 1 || s.foes.length || s.daily) return false;
    const [x, y] = id.split(':')[0].split(',').map(Number);
    const o = site(r, x, y, 3);
    stop(r);
    s.intel--;
    s.x = o.x;
    s.y = o.y + o.radius + 39;
    s.seconds += 10;
    r.locked = o.id;
    around(r);
    log(r, '消耗一份情报，穿越中继航线。');
    return true;
  }
  function enemy(r, source, boss = false) {
    const s = r.s;
    if (s.foes.some((f) => !!f.boss === boss)) return;
    const hp = boss ? 64 + Math.floor(s.history.length / 4) * 14 : 42;
    s.foes.push({
      x: source.x + 130,
      y: source.y + 78,
      boss,
      hp,
      total: hp,
      timer: 2.45,
      aim: null,
      angle: Math.PI,
    });
    notify(r, boss ? '封锁区 · 甲板炮已就位，避开红圈' : '快艇正在追踪信号，静航可脱离追击');
  }
  function pulse(r) {
    const s = r.s;
    if (s.sonar > 0 || r.prompt || s.ended) return false;
    const a = stats(s);
    s.sonar = a.rate;
    s.scans++;
    s.quiet = false;
    s.heat = Math.max(s.heat, 14 - 3 * s.works[2]);
    r.ping = { x: s.x, y: s.y, at: s.seconds, radius: a.radius };
    let found = 0;
    for (const o of r.near)
      if (o.k === 10 && !revealed(s, o) && distance(s, o) < a.radius) {
        s.chart.push(o.id);
        found++;
      }
    const o = target(r);
    if (distance(s, o) < Math.min(a.radius, 450)) {
      if ((s.daily && s.samples < 3) || (!s.daily && L.get(s)?.action === 'scan' && r.scanned !== o.id)) {
        pauseAt(r, 'tune', o);
      }
    }
    if (found) notify(r, '发现隐蔽黑匣子 × ' + found);
    tell(r, 'sonar');
    return true;
  }
  function frequency(r) {
    const o = target(r),
      n = hash(Math.round(o.x), Math.round(o.y), r.s.seed) % 64;
    return n < 32 ? 8 + n : 21 + n;
  }
  function tune(r, value, forced = false) {
    if (
      r.prompt?.kind !== 'tune' ||
      (!forced && (!Number.isFinite(value) || Math.abs(value - frequency(r)) > 2))
    )
      return false;
    const s = r.s,
      o = r.prompt.o;
    r.prompt = null;
    r.scanned = o.id;
    if (forced) {
      s.heat = 32;
      s.quiet = false;
      enemy(r, point(s.x - 480, s.y - 180));
    } else {
      s.intel++;
      s.score += 90;
      s.heat = 0;
      notify(r, '声纹锁定 · 情报 +1');
    }
    if (s.daily && s.samples < 3) {
      s.samples++;
      s.score += 300;
      log(r, '取得信标 ' + s.samples + ' / 3');
      notify(r, '已解码 ' + s.samples + ' / 3');
      travel(r, target(r));
    } else travel(r, o);
    tell(r, 'save');
    return true;
  }
  function boost(r) {
    const s = r.s;
    if (s.boost > 0 || s.fuel < 2 || r.prompt) return false;
    s.boost = 7;
    s.fuel -= 1;
    s.quiet = false;
    r.drive = 1.35;
    if (!s.route && !r.stick)
      travel(r, point(s.x + Math.cos(s.angle) * 305, s.y + Math.sin(s.angle) * 305));
    tell(r, 'engine');
    return true;
  }
  function fight(r, dt) {
    const s = r.s;
    if (
      (s.daily || s.history.length > 0) &&
      s.heat > 0 &&
      distance(s, r.sea.patrol) < 980 &&
      !s.quiet &&
      r.alarm <= 0
    ) {
      enemy(r, r.sea.patrol);
      r.alarm = 35;
    }
    for (const f of [...s.foes]) {
      const d = distance(s, f),
        a = Math.atan2(s.y - f.y, s.x - f.x);
      if (d > 970 || (!f.boss && s.quiet && d > 320)) {
        s.foes.splice(s.foes.indexOf(f), 1);
        continue;
      }
      f.angle = a + clamp((196 - d) / 65 + 1, 0, 1) * 1.68;
      f.x += Math.cos(f.angle) * 104 * dt;
      f.y += Math.sin(f.angle) * 104 * dt;
      if (d <= 305 && !s.quiet && r.gun <= 0) {
        r.gun = 0.88;
        f.hp -= stats(s).damage * (s.officer === 3 ? 1.5 : 1);
        tell(r, 'salvo', { x: s.x, y: s.y, to: point(f.x, f.y) });
        if (f.hp <= 0) {
          if (f.boss) s.chapterFight = s.history.length;
          s.foes.splice(s.foes.indexOf(f), 1);
          s.kills++;
          s.heat = 0;
          tell(r, 'hit', { x: f.x, y: f.y });
          apply(r, { metal: 6 });
          notify(r, '封锁解除 · 回收合金 +6');
          if (f.boss) travel(r, target(r));
          continue;
        }
      }
      if (d > 390) {
        f.aim = null;
        f.timer = 2.45;
        continue;
      }
      f.timer -= dt;
      if (f.timer < 1.25 && !f.aim) {
        f.aim = point(s.x, s.y);
        tell(r, 'danger');
      }
      if (f.timer <= 0) {
        tell(r, 'hit', f.aim);
        if (distance(s, f.aim) < 102 && r.drive <= 0) {
          s.hull -= f.boss ? 19 : 12;
          r.flare = 0.45;
        }
        f.timer = 2.95;
        f.aim = null;
      }
    }
  }
  function distress(r) {
    const s = r.s;
    if (s.daily) {
      s.ended = 'lost';
      pauseAt(r, 'result');
      return;
    }
    s.foes = [];
    s.job = null;
    s.metal = Math.floor(s.metal * 0.72);
    s.heat = 0;
    s.voyages++;
    const o = site(r, ...s.lastPort, 0);
    s.x = o.x + o.radius + 33;
    s.y = o.y + 35;
    s.hull = stats(s).hp;
    s.fuel = stats(s).fuel;
    around(r);
    log(r, '拖带返港，损失部分合金，未完成的合约已终止。');
    pauseAt(r, 'towed', o);
  }
  function arrive(r, o) {
    const s = r.s,
      story = target(r),
      m = L.get(s);
    if (o.id === story.id && s.daily) {
      if (s.samples >= 3) {
        s.ended = 'win';
        s.score += Math.ceil(remaining(s) * 4 + s.hull);
        pauseAt(r, 'result', o);
      } else {
        stop(r);
        r.locked = o.id;
        notify(r, '信标进入范围 · 使用声呐解码');
      }
      return;
    }
    if (o.id === story.id && m && !s.daily) {
      if (m.action === 'scan' && r.scanned !== o.id) {
        stop(r);
        r.locked = o.id;
        notify(r, '信标进入范围 · 使用声呐解码');
        return;
      }
      if (m.action === 'fight' && s.chapterFight !== s.history.length) {
        stop(r);
        s.quiet = false;
        enemy(r, o, true);
        return;
      }
      if (o.k === 0) refill(r, o);
      return pauseAt(r, 'story', o);
    }
    if (o.k === 0) {
      refill(r, o);
      return pauseAt(r, 'port', o);
    }
    if (!used(s, o) && o.k < 8) return pauseAt(r, 'find', o);
    stop(r);
    r.locked = o.id;
  }
  function stormAt(o, seconds) {
    const a = seconds * 0.032 + o.phase;
    return { x: o.x + Math.cos(a) * 310, y: o.y + Math.sin(a) * 248, radius: o.radius };
  }
  function tick(r, dt) {
    const s = r.s;
    if (r.prompt || s.ended) return;
    dt = clamp(dt, 0, 0.05);
    s.seconds += dt;
    for (const key of ['heat', 'boost', 'sonar']) s[key] = Math.max(0, s[key] - dt);
    for (const key of ['gun', 'drive', 'flare', 'alarm', 'warning']) r[key] = Math.max(0, r[key] - dt);
    if (s.daily && remaining(s) <= 0) {
      s.ended = 'out';
      return pauseAt(r, 'result');
    }
    const a = stats(s),
      p = s.route;
    const dest = p?.id && r.near.find((o) => o.id === p.id);
    let dir = null,
      thrust = 0;
    if (r.stick) {
      dir = Math.atan2(r.stick.y, r.stick.x);
      thrust = Math.min(1, Math.hypot(r.stick.x, r.stick.y));
    } else if (p) {
      dir = Math.atan2(p.y - s.y, p.x - s.x);
      const d = distance(p, s) - (dest?.radius || 0);
      thrust = clamp(d / 85, 0.26, 1);
      // Follow the near tangent of any obstacle between the hull and the chosen berth.
      for (const o of r.near) {
        if (o.k >= 8 || o === dest) continue;
        const x = o.x - s.x,
          y = o.y - s.y,
          along = x * Math.cos(dir) + y * Math.sin(dir),
          side = y * Math.cos(dir) - x * Math.sin(dir);
        if (along < 0 || along > Math.min(260, d) || Math.abs(side) > o.radius + 12) continue;
        dir =
          Math.atan2(y, x) +
          (side >= 0 ? -1 : 1) * Math.asin(clamp((o.radius + 14) / Math.hypot(x, y), 0, 1));
        break;
      }
    }
    if (dir !== null) {
      const delta = Math.atan2(Math.sin(dir - s.angle), Math.cos(dir - s.angle));
      s.angle += clamp(delta, -dt * 3.8, dt * 3.8);
      thrust *= Math.max(0, Math.cos(delta));
    }
    const speed = a.speed * (r.drive > 0 ? 2.05 : s.quiet ? 0.58 : 1) * thrust;
    r.speed += (speed - r.speed) * Math.min(1, dt * 5);
    const dx = r.speed * Math.cos(s.angle) * dt,
      dy = r.speed * Math.sin(s.angle) * dt;
    s.x += dx;
    s.y += dy;
    s.miles += Math.hypot(dx, dy);
    s.fuel -=
      (Math.hypot(dx, dy) / 112) *
      (s.officer === 1 ? 0.7 : 1) *
      (1 - 0.07 * s.gear[0]) *
      (s.quiet ? 0.78 : 1);
    around(r);
    for (const o of r.near) {
      if (Math.abs(s.x - o.x) > 350 || Math.abs(s.y - o.y) > 350) continue;
      const d = distance(s, o);
      if (o.k >= 8) {
        if (used(s, o) || !revealed(s, o) || d > (s.ship === 0 ? 83 : 58)) continue;
        s.used[o.id] = o.k === 8 ? s.seconds + 180 : -1;
        const g = o.k === 8 ? { metal: 2, fuel: 4 } : o.k === 9 ? { lives: 5 } : { metal: 4, intel: 2 };
        apply(r, g);
        tell(r, 'loot', {
          x: o.x,
          y: o.y,
          text: o.k === 8 ? '合金 +2  燃油 +4' : o.k === 9 ? '获救 +5' : '情报 +2  合金 +4',
        });
        if (o === dest) stop(r);
        continue;
      }
      if (d < o.radius && d > 0) {
        s.x = o.x + ((s.x - o.x) * o.radius) / d;
        s.y = o.y + ((s.y - o.y) * o.radius) / d;
      }
    }
    r.storm = false;
    for (const k of r.storms) {
      if (Math.abs(s.x - k.x) > 680) continue;
      const storm = stormAt(k, s.seconds);
      if (distance(s, storm) < storm.radius) {
        r.storm = true;
        s.hull -= dt * (s.officer === 5 ? 2 : 4) * (s.quiet ? 0.5 : 1);
        break;
      }
    }
    fight(r, dt);
    if (s.hull <= 0 || s.fuel <= 0) return distress(r);
    if (s.quiet && s.foes.some((f) => f.boss) && !r.warning) {
      notify(r, '解除静航才能还击');
      r.warning = 10;
    }
    const goal = target(r),
      m = L.get(s);
    const approaching = distance(s, goal);
    if (
      !s.daily &&
      m?.action === 'fight' &&
      approaching < 390 &&
      s.chapterFight !== s.history.length &&
      !s.foes.some((f) => f.boss)
    ) {
      s.quiet = false;
      enemy(r, goal, true);
    }
    if (r.locked && !r.near.some((o) => o.id === r.locked && distance(s, o) < o.radius + 72))
      r.locked = null;
    if (dest && distance(s, dest) < dest.radius + 30 && p === s.route) {
      arrive(r, dest);
    } else if (p && !p.id && distance(s, p) < 23) stop(r);
    else if (
      approaching < goal.radius + 25 &&
      r.locked !== goal.id &&
      (!s.route || s.route.id === goal.id) &&
      !s.foes.some((f) => f.boss)
    )
      arrive(r, goal);
    if (!r.prompt)
      for (const o of r.near) {
        if (
          o.k < 8 &&
          o.id !== r.locked &&
          (!s.route || s.route.id === o.id) &&
          o.id !== goal.id &&
          distance(s, o) < o.radius + 12 &&
          (o.k === 0 || !used(s, o))
        ) {
          arrive(r, o);
          break;
        }
      }
  }
  return {
    clamp,
    point,
    span,
    distance,
    coord,
    region,
    hash,
    random,
    sectorName,
    biomes,
    types,
    scale,
    zone,
    fresh,
    profile,
    challenge,
    clockDay,
    valid,
    stats,
    equipment,
    works,
    cost,
    upgrade,
    changeShip,
    make,
    area,
    port,
    site,
    remaining,
    target,
    mission,
    used,
    revealed,
    travel,
    steer,
    stop,
    offers,
    decide,
    salvage,
    transfer,
    pulse,
    frequency,
    tune,
    boost,
    distress,
    stormAt,
    tick,
  };
})(typeof module === 'undefined' ? Logbook : require('./logbook.js'));
if (typeof module !== 'undefined') module.exports = Abyss;
