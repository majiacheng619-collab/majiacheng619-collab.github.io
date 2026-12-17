/* A continuous sea. Coordinates and resource IDs stay stable between saves. */
'use strict';
const Passage = (() => {
  const width = 7200,
    height = 5200,
    home = [2100, 3100];
  const islands = [
    [1280, 3640],
    [640, 2750],
    [1210, 1860],
    [780, 770],
    [2120, 650],
    [3020, 1330],
    [4310, 600],
    [5510, 850],
    [6500, 1660],
    [6150, 3120],
    [5060, 4280],
    [3590, 3900],
  ];
  const chapters = ['风暴过后', '重燃灯火', '逆风来信', '北境的歌', '万家灯火'];
  const towers = [
    [1835, 2955],
    [2300, 905],
    [6270, 2880],
    [3750, 4120],
  ];
  const stations = [
    [2290, 3175],
    [2110, 3280],
  ];
  const stages = [];
  function job(ch, type, label, at, id, who, line, amount = 1) {
    stages.push({ ch, type, label, x: at?.[0], y: at?.[1], id, who, line, amount });
  }
  const choices = [
    [
      ['双桨快艇', '航速提高 35%'],
      ['磁力拖网', '打捞范围扩大一倍'],
    ],
    [
      ['双管水炮', '炮击伤害提高 45%'],
      ['珊瑚装甲', '每次受击减伤一半'],
    ],
    [
      ['星光引擎', '冲刺冷却缩短一半'],
      ['救援编队', '伙伴搜寻范围翻倍'],
    ],
  ];
  job(0, 'rescue', '救起落水的栗子', [2260, 3280], 1, 0, '栗子！抓住救生圈，我来了！');
  job(0, 'wood', '在海面打捞木材', null, 0, 1, '我来帮忙拖木头。先搭一个救助棚！', 15);
  job(
    0,
    'build',
    '把木材送到东侧，搭起救助棚',
    stations[0],
    0,
    0,
    '把木材拖到金色光圈里，咱们一起动手。',
    15,
  );
  job(0, 'rescue', '去沉机旁接回医生薄荷', [2530, 3440], 2, 2, '听得到吗？我在断掉的机翼旁边！');
  job(0, 'iron', '打捞零件，修好电台', null, 0, 2, '电台进水了。把海上的零件箱捞回来吧。', 9);
  job(0, 'build', '回平台修好电台和船坞', stations[1], 1, 1, '有了船，咱们就能去找失散的船队。', 9);
  job(0, 'choice', '为救援艇选择第一件改装', null, 0, 1, '工具只够改一处。想跑得快，还是捞得远？');
  job(1, 'visit', '到贝壳浅滩调查求救信号', islands[0], 0, 2, '电台收到了三声短响。西南方还有人！');
  job(1, 'fight', '赶走堵住浅滩的横行蟹', [1090, 3420], 0, 1, '小心红圈！靠近它，我会开炮掩护。', 18);
  job(1, 'rescue', '去柠檬群岛接回瞭望手', [720, 2820], 3, 3, '我的望远镜里，北方的灯塔全黑了。');
  job(1, 'wood', '收集修塔的漂流木', null, 0, 3, '海面上有散落的木料，我帮你一起找。', 21);
  job(1, 'tower', '修复港外的引航灯', towers[0], 0, 1, '跟着金色航线回去。有人在等这道光。', 21);
  job(1, 'choice', '选择海上防卫方案', null, 1, 3, '船队要经过海怪的领地，得再加把劲。');
  job(2, 'visit', '前往白帆海峡接应信使', islands[2], 2, 3, '灯光照亮了一面破帆，上面有邮局的印记。');
  job(2, 'mail', '找回第一封漂流信', [960, 1430], 0, 2, '是从北边漂来的信瓶，里面画着风铃。');
  job(2, 'visit', '把信送到风铃沙洲', islands[3], 3, 0, '信上写着，别把我们忘在海上。');
  job(2, 'fight', '护送信船穿过河豚群', [1490, 920], 1, 3, '河豚会放出大浪，红圈内冲刺可以反击！', 30);
  job(2, 'rescue', '从珊瑚花园救出雪球', [2060, 780], 4, 4, '我记得北边的航道，带我一起去吧。');
  job(2, 'iron', '找齐灯芯的金属零件', null, 0, 4, '旧城的配电箱散在礁石附近，捞上来看看。', 18);
  job(2, 'tower', '点亮珊瑚花园的北灯塔', towers[1], 1, 4, '如果鲸群还记得这里，就会回应光束。', 18);
  job(3, 'visit', '去月牙礁追踪鲸歌', islands[5], 5, 1, '听！鲸歌在月牙礁那边转了弯。');
  job(3, 'mail', '从半沉的邮船打捞星图', [3590, 1060], 1, 3, '船长室下方卡着一个发光的瓶子。');
  job(3, 'visit', '穿过蓝晶湾寻找救生艇', islands[6], 6, 4, '冰面下有一条暖流，沿着蓝光向东。');
  job(3, 'rescue', '在极光浮岛接回星芋', [5400, 950], 5, 5, '我以为没人会来了。最后一张图在我这！');
  job(3, 'choice', '为最后一段航程做准备', null, 2, 5, '接下来是风暴带，换上最合适的装备吧。');
  job(
    3,
    'fight',
    '击退风暴之眼的鲨鱼船长',
    [6270, 1440],
    2,
    4,
    '船长的巨浪来了！冲刺反击，或躲到圈外。',
    49,
  );
  job(3, 'visit', '穿过风暴之眼', islands[8], 8, 0, '乌云背后，东岸的孩子们还在等信。');
  job(3, 'visit', '抵达星落群岛', islands[9], 9, 5, '它们把星光藏进了每一扇窗里。');
  job(3, 'tower', '点亮东岸的远望灯', towers[2], 2, 1, '接通电缆，还有最后一座灯塔。', 15);
  job(4, 'visit', '前往暮色海沟寻找船队', islands[10], 10, 0, '电台有回音了，失散的船只都在南边。');
  job(4, 'mail', '捞回最后一封家书', [4400, 4430], 2, 2, '信纸还没湿。收件人竟然是奶糖船长！');
  job(4, 'fight', '守住船队回家的航道', [3950, 4310], 2, 3, '我来看准时机，全体开火！', 64);
  job(4, 'tower', '重燃鲸落灯塔', towers[3], 3, 5, '四盏灯连起来，就是星图上的回家路。', 18);
  job(4, 'visit', '到鲸落之心接收回信', islands[11], 11, 0, '信里只有一句话。灯亮的地方，就是家。');
  job(4, 'return', '带着所有伙伴返回浮岛', home, 0, 2, '出发时只有一块木板。回头看看我们的船队！');
  const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const point = ([x, y]) => ({ x, y });
  const leaders = [1, 2, 3, 4, 5];
  const crewSteps = leaders.map((i) => stages.findIndex((m) => m.type === 'rescue' && m.id === i));
  const towerSteps = towers.map((_, i) => stages.findIndex((m) => m.type === 'tower' && m.id === i));
  const builtSteps = stations.map((_, i) => stages.findIndex((m) => m.type === 'build' && m.id === i));
  function random(seed) {
    return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  }
  const rnd = random(77219),
    objects = [],
    ruins = [];
  function drop(x, y, type) {
    objects.push({ x, y, type, n: objects.length });
  }
  const startItems = [
    [2392, 3340],
    [2370, 3420],
    [2266, 3485],
    [2150, 3440],
    [2070, 3370],
    [1960, 3310],
    [1970, 3440],
    [2350, 3570],
    [2450, 3540],
  ];
  for (const p of startItems) drop(...p, 'wood');
  for (const p of [
    [2590, 3340],
    [2650, 3230],
    [2550, 3125],
    [2440, 3085],
    [2430, 3270],
  ])
    drop(...p, 'iron');
  for (let i = 0; i < 184; i++) {
    const a = 180 + rnd() * (width - 360),
      b = 180 + rnd() * (height - 360);
    if (Math.hypot(a - home[0], b - home[1]) < 580) continue;
    for (let j = 0; j < 6; j++) {
      const x = a + Math.cos(j * 2.4) * (32 + 23 * j),
        y = b + Math.sin(j * 2.4) * (32 + 23 * j);
      if (islands.some(([u, v]) => Math.hypot(u - x, v - y) < 150)) continue;
      drop(x, y, (i + j) % 3 ? 'wood' : 'iron');
    }
  }
  for (let i = 0; i < islands.length; i++) {
    const [x, y] = islands[i];
    for (let j = 0; j < 2; j++) {
      const a = 2.46 * i + Math.PI * j;
      drop(x + Math.cos(a) * 305, y + Math.sin(a) * 305, 'chest');
    }
  }
  for (const [x, y] of [...islands, ...towers, ...stations, [700, 2820]]) {
    for (let j = 0; j < 8; j++) {
      const a = 2.42 * j + 0.4,
        r = 185 + 12 * j;
      if (Math.hypot(x - home[0], y - home[1]) < 620) continue;
      drop(x + Math.cos(a) * r, y + Math.sin(a) * r, j % 2 ? 'wood' : 'iron');
    }
  }
  const landmarks = [
    [2700, 3450, 4],
    [1520, 2870, 5],
    [3670, 920, 6],
    [820, 1370, 7],
    [4500, 4510, 6],
    [1750, 3590, 7],
    [2380, 2610, 6],
  ];
  for (const [x, y, id] of landmarks) ruins.push({ x, y, id, w: 365 });
  for (let i = 0; i < 108; i++) {
    const x = 110 + rnd() * (width - 220),
      y = 100 + rnd() * (height - 200);
    if (
      dist({ x, y }, point(home)) < 780 ||
      [...islands, ...towers].some((p) => dist({ x, y }, point(p)) < 320)
    )
      continue;
    ruins.push({ x, y, id: 4 + (i % 4), w: 200 + rnd() * 230 });
  }
  function restore(raw) {
    const v = raw?.version === 1 ? raw : {};
    const value = (x, def, max) => (Number.isFinite(x) ? clamp(x, 0, max) : def);
    const num = (x, def, max) => Math.round(value(x, def, max));
    const list = (a, n) =>
      Array.isArray(a) ? [...new Set(a.filter((i) => Number.isInteger(i) && i >= 0 && i < n))] : [];
    const step = num(v.step, 0, stages.length);
    return {
      version: 1,
      step,
      x: clamp(value(v.x, 2105, width), 44, width - 44),
      y: clamp(value(v.y, 3155, height), 44, height - 44),
      wood: num(v.wood, 0, 9999),
      iron: num(v.iron, 0, 9999),
      hp: clamp(value(v.hp, 100, 100), 1, 100),
      picked: list(v.picked, objects.length),
      seen: list(v.seen, 26 * 20),
      gears: choices.map((_, i) =>
        step > stages.findIndex((m) => m.type === 'choice' && m.id === i)
          ? v.gears?.[i] === 1
            ? 1
            : 0
          : -1,
      ),
      intro: v.intro === true,
      aboard: v.aboard !== false,
      auto: v.auto !== false,
      damage: stages[step]?.type === 'fight' ? value(v.damage, 0, stages[step].amount - 0.001) : 0,
      finished: v.finished === true,
    };
  }
  function create(raw) {
    const p = restore(raw);
    const r = {
      p,
      used: new Set(p.picked),
      seen: new Set(p.seen),
      time: 0,
      delay: 0,
      work: 0,
      manual: null,
      stick: null,
      focus: null,
      vx: 0,
      vy: 0,
      facing: 1,
      cool: 0,
      dash: 0,
      companions: [],
      escort: [],
      events: [],
      shot: 0,
      attack: 2.3,
      warning: null,
      volley: 0,
      region: 0,
      refresh: 0,
    };
    enlist(r);
    scout(r);
    track(r);
    return r;
  }
  const current = (r) => stages[r.p.step];
  function enlist(r) {
    while (r.companions.length < 5 && r.p.step > crewSteps[r.companions.length]) {
      const id = r.companions.length + 1;
      r.companions.push({ id, x: r.p.x - 60 * id, y: r.p.y + 32, goal: null, wait: 0, facing: -1 });
    }
  }
  function scout(r) {
    const p = r.p,
      col = Math.floor(p.x / 300),
      row = Math.floor(p.y / 300);
    for (let j = row - 1; j <= row + 1; j++)
      for (let i = col - 1; i <= col + 1; i++) {
        const index = j * 26 + i;
        if (i >= 0 && i < 24 && j >= 0 && j < 18 && !r.seen.has(index)) {
          r.seen.add(index);
          p.seen.push(index);
        }
      }
    let min = dist(p, point(home)),
      reg = 0;
    islands.forEach((isle, i) => {
      const d = dist(p, point(isle));
      if (d < min) {
        reg = i + 1;
        min = d;
      }
    });
    r.region = reg;
  }
  function need(r) {
    const m = current(r);
    return m?.type === 'build'
      ? m.id
        ? 'iron'
        : 'wood'
      : m?.type === 'tower'
        ? ['wood', 'iron', 'iron', 'wood'][m.id]
        : m?.type;
  }
  function nearest(r, from, type, range = Infinity, avoid = []) {
    let best = null,
      min = range * range;
    for (const o of objects) {
      if (r.used.has(o.n) || (type && o.type !== type) || avoid.includes(o)) continue;
      const d = (o.x - from.x) ** 2 + (o.y - from.y) ** 2;
      if (d < min) {
        best = o;
        min = d;
      }
    }
    return best;
  }
  const materials = (t) => t === 'wood' || t === 'iron';
  function track(r) {
    const p = r.p,
      m = current(r),
      t = need(r);
    r.focus = null;
    if (!m) {
      r.focus = nearest(r, p, 'chest');
      return;
    }
    if (m.type === 'choice') return;
    if (materials(t) && p[t] < m.amount) {
      r.focus = nearest(r, p, t);
      return;
    }
    if (!materials(m.type)) r.focus = m;
  }
  function event(r, type, props = {}) {
    r.events.push({ type, ...props });
  }
  function advance(r) {
    const p = r.p,
      m = current(r);
    if (!m) return;
    if (m.type === 'build' || m.type === 'tower') p[need(r)] -= m.amount;
    p.step++;
    p.damage = 0;
    r.shot = 0;
    r.attack = 2.3;
    r.volley = 0;
    r.warning = null;
    r.work = 0;
    r.delay = 2.25;
    if (m.type === 'rescue' || m.type === 'tower') p.hp = 100;
    enlist(r);
    event(r, 'complete', { mission: m, step: p.step });
    track(r);
    if (!current(r)) {
      p.auto = false;
      event(r, 'finish');
    }
  }
  function choose(r, n) {
    const m = current(r);
    if (m?.type !== 'choice' || (n !== 0 && n !== 1)) return false;
    r.p.gears[m.id] = n;
    advance(r);
    return true;
  }
  function scoop(r, o, by = 0) {
    if (!o || r.used.has(o.n)) return;
    const p = r.p;
    r.used.add(o.n);
    p.picked.push(o.n);
    if (o.type === 'chest') event(r, 'chest', { x: o.x, y: o.y });
    else {
      p[o.type] += 3;
      event(r, 'collect', { item: o.type, x: o.x, y: o.y, by });
    }
    if (o === r.focus || materials(need(r))) track(r);
  }
  function moveTo(r, x, y) {
    r.p.auto = false;
    r.stick = null;
    r.manual = { x: clamp(x, 45, width - 45), y: clamp(y, 45, height - 45) };
  }
  function guide(r, on) {
    r.p.auto = on;
    r.manual = null;
    r.stick = null;
    track(r);
  }
  function dash(r) {
    if (r.cool > 0) return false;
    r.cool = r.p.gears[2] === 0 ? 3.2 : 6.4;
    r.dash = 1;
    if (!r.stick && !r.manual && !r.p.auto) {
      const a = Math.hypot(r.vx, r.vy) > 7 ? Math.atan2(r.vy, r.vx) : r.facing === 1 ? 0 : Math.PI;
      moveTo(r, r.p.x + Math.cos(a) * 162, r.p.y + Math.sin(a) * 162);
    }
    const m = current(r);
    if (m?.type === 'fight' && dist(r.p, m) < 300) {
      const counter = r.warning && dist(r.p, r.warning) < r.warning.rad;
      if (counter) {
        r.warning = null;
        r.attack = 2.7;
        r.volley++;
      }
      event(r, 'blast', { x: m.x, y: m.y, counter: !!counter });
      mHit(r, m, counter ? 9 : 5);
    }
    return true;
  }
  function mHit(r, m, n) {
    r.p.damage = Math.min(m.amount, r.p.damage + n);
    if (r.p.damage >= m.amount) advance(r);
  }
  function wing(r, dt) {
    const p = r.p;
    for (const a of r.companions) {
      a.wait -= dt;
      const radius = p.gears[2] === 1 ? 385 : 205;
      if (a.goal && (r.used.has(a.goal.n) || dist(p, a.goal) > radius + 60)) a.goal = null;
      if (a.wait <= 0) {
        a.wait = 0.43;
        const t = need(r);
        if (materials(t) && p[t] < current(r).amount) {
          const avoid = [r.focus, ...r.companions.filter((c) => c.id !== a.id).map((c) => c.goal)];
          a.goal = nearest(r, p, t, radius, avoid);
        } else a.goal = null;
      }
      const side = a.id === 5 ? 0 : a.id % 2 ? 1 : -1,
        depth = Math.min(2, Math.ceil(a.id / 2));
      const to = a.goal || {
        x: p.x + side * (depth === 1 ? 91 : 155) + 9 * Math.sin(r.time + a.id),
        y: p.y + depth * 63 + 8 * Math.cos(r.time * 1.5 + a.id),
      };
      const d = dist(a, to),
        k = Math.min(1, ((d > 270 ? 420 : 200) * dt) / Math.max(d, 0.1));
      if (Math.abs(to.x - a.x) > 9) a.facing = Math.sign(to.x - a.x);
      a.x += (to.x - a.x) * k;
      a.y += (to.y - a.y) * k;
      if (a.goal && d < 28) {
        scoop(r, a.goal, a.id);
        a.goal = null;
      }
    }
  }
  // The mail run and the returning fleet travel behind the rescue party.
  function convoy(r, dt) {
    const p = r.p;
    const size = p.step >= 30 && current(r) ? 3 : p.step >= 13 && p.step <= 16 ? 1 : 0;
    r.escort.length = Math.min(size, r.escort.length);
    for (let i = 0; i < size; i++) {
      const ship = (r.escort[i] ||= { x: p.x + (i - 1) * 115, y: p.y + 235 });
      const x = p.x + (i === 0 ? 0 : (i === 1 ? -1 : 1) * 112) + Math.cos(i + r.time * 0.4) * 16;
      const y = p.y + (i === 0 ? 237 : 274);
      const k = Math.min(1, dt * 3);
      ship.x += (x - ship.x) * k;
      ship.y += (y - ship.y) * k;
    }
  }
  function combat(r, m, d, dt) {
    const p = r.p;
    if (d > 330) {
      r.warning = null;
      r.attack = 1.65;
      return;
    }
    if (d <= 255 && r.shot <= 0) {
      const source = (Math.floor(r.time * 2) % 3 === 0 && r.companions[2]) || p;
      event(r, 'shot', { x: source.x, y: source.y, to: m });
      r.shot = 0.63;
      mHit(r, m, (p.gears[1] === 0 ? 1.45 : 1) * (r.companions.length >= 3 ? 2 : 1));
      if (m !== current(r)) return;
    }
    r.attack -= dt;
    if (!r.warning && r.attack <= 1.15) {
      // On volleys two and four the enemy sends a tidal wave across the party's firing range.
      const wave = m.id > 0 && (r.volley === 1 || r.volley === 3);
      r.warning = wave
        ? { x: m.x, y: m.y, rad: 245, wave: true }
        : { x: p.x, y: p.y, rad: 98 + m.id * 15 };
    }
    if (r.attack <= 0) {
      const a = r.warning;
      r.volley++;
      event(r, 'splash', a);
      if (dist(p, a) < a.rad && r.dash <= 0) {
        p.hp -= Math.round((22 + 6 * m.id) * (p.gears[1] === 1 ? 0.5 : 1));
        event(r, 'hurt', { x: p.x, y: p.y });
      }
      if (p.hp <= 0) {
        p.hp = 100;
        p.damage = 0;
        r.delay = 2;
        r.volley = 0;
        p.x = clamp(m.x - 330, 60, width - 60);
        p.y = m.y + 48;
        event(r, 'repair');
      }
      r.attack = 2.7;
      r.warning = null;
    }
  }
  function tick(r, dt) {
    dt = clamp(dt, 0, 0.06);
    const p = r.p;
    r.time += dt;
    for (const k of ['delay', 'cool', 'dash', 'shot', 'refresh']) r[k] = Math.max(0, r[k] - dt);
    if (!r.refresh) {
      scout(r);
      r.refresh = 0.24;
    }
    const m = current(r);
    let to = r.manual;
    if (p.auto && !r.delay && r.focus) {
      to = r.focus;
      if (m?.type === 'fight' && dist(p, m) < 220) {
        // Sail in an arc so a moving escort can clear the red warning circle.
        const a = Math.atan2(p.y - m.y, p.x - m.x) + 0.84;
        to = { x: m.x + 175 * Math.cos(a), y: m.y + 175 * Math.sin(a) };
      }
    }
    let dx = 0,
      dy = 0;
    if (r.stick) {
      dx = r.stick.x;
      dy = r.stick.y;
    } else if (to) {
      const d = dist(p, to);
      if (d > 6) {
        dx = (to.x - p.x) / Math.max(d, 38);
        dy = (to.y - p.y) / Math.max(d, 38);
      } else if (r.manual) r.manual = null;
    }
    const speed =
      (p.step <= builtSteps[1] ? 106 : 172) * (p.gears[0] === 0 ? 1.35 : 1) * (r.dash > 0 ? 2.25 : 1);
    r.vx += (dx * speed - r.vx) * Math.min(1, dt * 10);
    r.vy += (dy * speed - r.vy) * Math.min(1, dt * 10);
    p.x = clamp(p.x + r.vx * dt, 45, width - 45);
    p.y = clamp(p.y + r.vy * dt, 45, height - 45);
    if (Math.abs(r.vx) > 7) r.facing = Math.sign(r.vx);
    const range = p.gears[0] === 1 ? 102 : 51;
    for (const o of objects) {
      if (Math.abs(o.x - p.x) > range || Math.abs(o.y - p.y) > range || r.used.has(o.n)) continue;
      if (dist(p, o) <= range) scoop(r, o);
    }
    wing(r, dt);
    convoy(r, dt);
    if (p.hp < 100 && m?.type !== 'fight')
      p.hp = Math.min(100, p.hp + dt * (p.step > crewSteps[1] ? 5 : 2));
    if (!m || r.delay > 0 || m.type === 'choice') return;
    if (materials(m.type)) {
      if (p[m.type] >= m.amount) advance(r);
      return;
    }
    const d = dist(p, m);
    if (m.type === 'fight') {
      combat(r, m, d, dt);
      return;
    }
    if (r.focus === m && d < (m.type === 'visit' ? 132 : 76)) {
      r.work += dt / (m.type === 'build' || m.type === 'tower' ? 2.35 : 0.85);
      if (r.work >= 1) advance(r);
    } else r.work = Math.max(0, r.work - dt * 0.44);
  }
  return {
    width,
    height,
    home,
    islands,
    towers,
    stations,
    objects,
    ruins,
    stages,
    choices,
    chapters,
    crewSteps,
    builtSteps,
    towerSteps,
    current,
    need,
    restore,
    create,
    choose,
    dist,
    clamp,
    random,
    moveTo,
    guide,
    dash,
    tick,
    materials,
  };
})();
if (typeof module !== 'undefined') module.exports = Passage;
