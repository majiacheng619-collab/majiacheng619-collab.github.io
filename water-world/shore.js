'use strict';
// On-foot simulation. Rooms, corpses, supply lockers and the breaker survive reboarding.
// Positions are local to the current site. 25 units = one metre.
const Shore = (() => {
  const F = typeof module !== 'undefined' ? require('./frontier.js') : Frontier;
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y),
    angle = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
  const boat = { x: 720, y: 1212, name: '登船' },
    mast = { x: 720, y: 137, name: '电台' };
  const scene = (r) => r.rooms[r.foot + (r.lower ? 15 : 0)];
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
  const belowName = (l) => ['积水泵舱', '高压配电室', '密闭货舱'][l.kind % 3];
  const pulse = (h, r) => (r.seconds + h.phase) % 4;
  function lift(r) {
    const l = scene(r);
    if (!l.power && !l.lower) return '先接通侧厅配电箱。';
    delete l.floor;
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
    box(48, 70, 27, 1152);
    box(1365, 70, 27, 1152);
    box(48, 1222, 550, 28);
    box(842, 1222, 550, 28);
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
    box(472, 995, 91, 63, 2);
    box(914, 1070, 91, 72, 1);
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
      ...r.holds[s.id].items,
      ...(s.id === 0 && !r.zone && r.sector == null ? welcome : [item(theme[3]), item(theme[4])]),
    ]);
    add(1248, 1145, '急救柜', [28, item(4)]);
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
    guard(724, 733, 0);
    guard(730, 247, level === 2 ? 2 : 1);
    if (level || r.zone) guard(230, 534, 0);
    if (level === 2 || r.zone === 2) guard(1173, 516, 1);
    return l;
  }

  function enter(r, s) {
    if (r.foot != null || !s) return '请先靠近码头。';
    const h = r.holds[s.id];
    if (!h.opened && s.lock) {
      const i = r.cargo.indexOf(16);
      if (i < 0) return '缺少海关门卡，去旧渡口值班室。';
      r.cargo.splice(i, 1);
    }
    h.opened = true;
    r.rooms[s.id] ??= create(r, s);
    h.items = [];
    r.lower = false;
    r.foot = s.id;
    r.hold = 0;
    r.exit = -1;
    r.search = null;
    r.vx = r.vy = 0;
    Object.assign(r.marine, { x: 720, y: 1160, dir: -Math.PI / 2, v: 0, walk: 0 });
    return '';
  }
  function near(r) {
    const m = r.marine,
      l = scene(r);
    const opts = [
      ...l.cases.filter((b) => b.items.length),
      ...(!l.power ? [l.lever] : []),
      ...(!l.lower ? [...(!l.secured ? [mast] : []), boat] : []),
      l.lift,
    ];
    return opts
      .filter((o) => dist(o, m) < (o === boat ? 94 : 89) && !obstructed(l, o, m))
      .sort((a, b) => dist(a, m) - dist(b, m))[0];
  }
  function interact(r) {
    const o = near(r),
      l = scene(r);
    if (!o) return '靠近箱子、配电箱或码头。';
    if (o === boat) {
      delete l.floor;
      r.foot = null;
      return 'board';
    }
    if (o === l.lift) return lift(r);
    if (o === l.lever) {
      l.power = true;
      return l.lower ? '危险解除 · 封存物资已解锁。' : '电力恢复，侧翼保险库和货梯已开启。';
    }
    if (o === mast) {
      if (l.guards.some((g) => g.hp > 0)) return '先清除剩余守卫。红色标记显示位置。';
      l.secured = true;
      const id = F.key(r, r.foot);
      if (!r.claims.includes(id)) r.claims.push(id);
      return '电台接通。回到船上并撤离，即可驻守。';
    }
    return 'case';
  }
  function take(r, index, limit) {
    const o = near(r);
    if (
      !o?.items ||
      r.cargo.length >= limit ||
      !Number.isInteger(index) ||
      index < 0 ||
      index >= o.items.length
    )
      return false;
    r.cargo.push(o.items.splice(index, 1)[0]);
    return true;
  }
  function discard(r, i) {
    if (!Number.isInteger(i) || i < 0 || i >= r.cargo.length || [3, 6, 16].includes(r.cargo[i])) return false;
    const l = scene(r),
      m = r.marine;
    const b = l.cases.find((b) => dist(b, m) < 34 && b.name === '寄放包');
    const k = r.cargo.splice(i, 1)[0];
    if (b) b.items.push(k);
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
      o[axis] += d;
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
    for (const b of l.blocks) {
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
    return cut(l, a, b.x - a.x, b.y - a.y, 1) < 1;
  }
  function target(r) {
    const m = r.marine,
      l = scene(r);
    return l.guards
      .filter((o) => o.hp > 0 && dist(m, o) <= weapon(m)[4] && !obstructed(l, m, o))
      .sort((a, b) => dist(m, a) - dist(m, b))[0];
  }
  function reload(r) {
    const m = r.marine,
      w = weapon(m);
    if (m.reload || m.mag === w[3]) return false;
    m.reload = w[5] * (r.officer === 1 ? 0.8 : 1);
    return true;
  }
  function gear(r, what) {
    const m = r.marine;
    if (what === 'boost' && !m.sprint) {
      m.sprint = 4;
      m.dash = 0.87;
      return true;
    }
    if (what === 'fix' && m.heal && m.hp < m.max) {
      m.heal--;
      m.hp = Math.min(m.max, m.hp + (r.officer ? 48 : 65));
      return true;
    }
    if (what === 'smoke' && m.flash) {
      m.flash--;
      for (const g of scene(r).guards)
        if (g.hp > 0 && dist(g, m) < 485 && !obstructed(scene(r), g, m)) {
          g.stun = 3.7;
          g.warn = 0;
        }
      emit(r, 'blast');
      m.burst = 0.23;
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
      if (s >= 0 && s <= d && Math.abs(dx * y - dy * x) < 20) {
        victim = o;
        d = s;
      }
    }
    l.trails.push({ x: p.x, y: p.y, b: p.x + dx * d, c: p.y + dy * d, ttl: 0.14, enemy });
    if (!victim) return;
    if (enemy) {
      const absorbed = Math.min(m.armor, power);
      m.armor -= absorbed;
      m.hp = Math.max(0, m.hp - power + absorbed);
      m.hit = 0.3;
      emit(r, 'damage');
      return;
    }
    r.gunnery.damage += Math.min(power, victim.hp);
    victim.hit = 0.17;
    victim.hp -= power;
    emit(r, 'hit', '', power, victim);
    if (victim.hp <= 0) {
      r.boardKills++;
      l.cases.push({
        x: victim.x,
        y: victim.y,
        name: ['巡守背囊', '班长背囊', '狙击手背囊'][victim.k],
        items: [
          victim.gun,
          victim.k ? 27 : 28,
          F.roll(rnd(r.seed + r.boardKills * 726471), victim.k ? 3 : 5),
        ],
      });
      emit(r, 'radio', '击倒守卫 · 靠近搜取' + F.arms[victim.gun - 22][0]);
    }
  }
  function tick(r, input, dt) {
    const m = r.marine,
      l = scene(r),
      w = weapon(m);
    for (const k of ['wait', 'sprint', 'dash', 'hit', 'burst']) if (m[k] > 0) m[k] = Math.max(0, m[k] - dt);
    if (m.reload) {
      m.reload = Math.max(0, m.reload - dt);
      if (!m.reload) {
        m.mag = w[3];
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
    m.v = Math.min(1, v) * 154 * F.packs[r.bag][3] * (m.dash ? 1.95 : 1) * (input.fire ? 0.76 : 1);
    m.walk += (m.v * dt) / 13;
    if (v) walk(l, m, ((dt * x) / v) * m.v, ((dt * y) / v) * m.v);
    const e = target(r),
      manual = Number.isFinite(input.aim);
    if (manual) m.dir = input.aim;
    else if (e) m.dir = angle(m, e);
    else if (v) m.dir = Math.atan2(y, x);
    l.trails = l.trails.filter((o) => (o.ttl -= dt) > 0);
    if (input.fire && !m.reload && !m.wait && m.mag && (manual || e)) {
      m.mag--;
      m.wait = w[2];
      m.last = r.seconds;
      r.gunnery.fired++;
      emit(r, 'fire');
      const before = r.gunnery.damage;
      for (let j = 0; j < w[6]; j++) ray(r, m, m.dir + (j - (w[6] - 1) / 2) * 0.046, w[4], w[1]);
      if (r.gunnery.damage > before) r.gunnery.hits++;
      if (!m.mag) reload(r);
    }
    for (const g of l.guards) {
      if (g.hp <= 0) continue;
      for (const k of ['stun', 'cd', 'alert', 'hit']) g[k] = Math.max(0, g[k] - dt);
      if (g.stun) continue;
      const d = dist(g, m),
        sight = d <= [345, 414, 535][g.k] && !obstructed(l, g, m);
      if (sight) {
        g.dir = angle(g, m);
        g.alert = 3;
        g.tx = m.x;
        g.ty = m.y;
        if (!g.warn && !g.cd) {
          g.duration = [0.88, 0.72, 1.05][g.k] - 0.05 * r.zone;
          g.warn = g.duration;
          g.aim = g.dir;
          emit(r, 'aim');
        }
      } else if ((m.last ?? -100) > r.seconds - 0.15 && d < 533) {
        g.alert = 2;
        g.tx = m.x;
        g.ty = m.y;
      }
      if (g.warn) {
        g.warn = Math.max(0, g.warn - dt);
        if (!g.warn) {
          emit(r, 'fire', '', 0, g);
          ray(r, g, g.aim, 580, [14, 21, 38][g.k] + r.zone * 3);
          g.cd = [0.95, 0.77, 1.1][g.k];
        }
      } else {
        const a = g.alert
          ? Math.atan2(g.ty - g.y, g.tx - g.x)
          : Math.cos(r.seconds * 0.85 + g.phase) > 0
            ? 0
            : Math.PI;
        const step = g.alert
          ? d < 145
            ? 0
            : 51
          : Math.abs(g.x - g.home) > 74 && Math.cos(a) * (g.x - g.home) > 0
            ? 0
            : 26;
        if (step) {
          walk(l, g, Math.cos(a) * step * dt, Math.sin(a) * step * dt);
          g.walk += (step * dt) / 14;
          if (!sight) g.dir = a;
        }
      }
    }
  }
  return {
    themes,
    belowName,
    pulse,
    boat,
    mast,
    enter,
    interact,
    take,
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
