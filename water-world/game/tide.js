'use strict';
const Tide = (() => {
  const L=typeof module==='undefined'?Loadout:require('./loadout');
  const C = typeof module === 'undefined' ? Coast : require('./coast.js');
  // Time in simulation seconds, rates in [0,1], distances in world units.
  const cfg = {
    film: 4,
    drift: 90,
    period: 480,
    tow: 0.35,
    salvage: 0.6,
    fee: 0.3,
    cool: 45,
    front: 85,
    fleet: 1200,
    capture: 8,
    reach: 205,
    wave: 4,
    price: [180, 360, 600],
    curve: [
      [0, 1],
      [0.25, 0.91],
      [0.5, 0.8],
      [0.75, 0.69],
      [1, 0.58],
      [1.1, 0.48],
      [1.4, 0.36],
    ],
  };
  const value = (arr) => arr.reduce((s, k) => s + C.goods[k][1], 0);
  const skills = ['过载', '快装', '测深', '拖网', '假旗'];
  const orders = ['自由行动', '带出潜水表', '击沉两舰并撤离', '接管电台并撤离'];
  const roles = ['破袭', '工程', '补给'];
  const limit = r=>(r.swim?L.limit(r):L.hull(r))/1000;
  const ratio = r=>{const t=L.snapshot(r);return r.swim?t.g/t.max:t.mass.ship/t.shipMax};
  function factor(n) {
    let [a, b] = cfg.curve[0];
    for (const [x, y] of cfg.curve.slice(1)) {
      if (n <= x) return b + ((y - b) * (n - a)) / (x - a);
      a = x;
      b = y;
    }
    return b;
  }
  function prepare(p) {
    const r = p.run;
    if (r.sealed) return;
    Object.assign(r, {
      sealed: [],
      journal: [],
      cool: 0,
      active: 0,
      black: 0,
      orders: r.contract ? 0 : p.orders || 0,
    });
    log(r, '出港');
  }
  function log(r, msg) {
    if (r.journal) {
      r.journal.push([Math.floor(r.seconds), msg]);
      if (r.journal.length > 7) r.journal.shift();
    }
  }
  function seal(p, i) {
    const r = p.run,
      k = r?.cargo[i];
    if (
      !r ||
      r.drift || r.swim || r.foot!=null ||
      !Number.isInteger(i) ||
      i < 0 ||
      k == null ||
      k === 6 ||
      (k === 3 && r.delivery === 'taken') ||
      r.sealed.length >= capacity(r)
    )
      return false;
    if(L.snapshot(r).bins[i]!=='ship')return false;
    const fee = Math.ceil(C.goods[k][1] * cfg.fee);
    if (p.cash < fee) return false;
    p.cash -= fee;
    r.sealed.push(L.remove(r,i));
    log(r, '封箱 · ' + C.goods[k][0]);
    return true;
  }
  const capacity = (r) => r.swim?0:Math.min(6, 2 + r.base[0] + Number(r.officer === 3));
  function sink(r, cause) {
    if (!r.sealed) return false;
    const hp = r.preHull ?? 0;
    r.drift = {
      left: cfg.drift,
      film: cfg.film,
      cause,
      chance: Math.max(0.1, 0.25 + (0.35 * hp) / r.max + 0.15 * (1 - ratio(r))),
    };
    log(r, cause + ' · 失去动力');
    return true;
  }
  const tow = (r) => Math.ceil(value(r.cargo.filter((k,i)=>r.bins?.[i]!=='safe')) * (cfg.tow + 0.001 * (cfg.drift - r.drift.left)));
  const repairs = (r) => r.fix + r.cargo.filter((k) => k === 9 || k === 21).length;
  function resolve(p, id, finish, rand) {
    const r = p.run,
      d = r?.drift;
    if (!d || d.film > 0 || ![0, 1, 2].includes(id)) return null;
    const chance = id === 0 ? 1 : id === 1 ? cfg.salvage : d.chance;
    if ((id === 1 && !repairs(r)) || (id === 0 && p.cash < tow(r))) return null;
    if (id === 1) {
      r.fix = 0;
      for(let j=r.cargo.length-1;j>=0;j--)if([9,21].includes(r.cargo[j]))L.remove(r,j);
    }
    const ok = rand((r.seed ^ 0xa61557) >>> 0)() < chance;
    const cost = id === 0 ? tow(r) : !ok && id === 2 ? Math.min(100, p.cash) : 0;
    p.cash -= cost;

    r.rescue = { ok, id, cost, cause: d.cause };
    log(r, ['呼叫拖船', '抢修', '随流漂行'][id] + (ok ? '成功' : '失败'));
    return finish(p, false, d.cause);
  }
  function account(p, r, won) {
    const sealed = r.sealed || [];
    // A wreck belongs to one chart. Its floating cargo exists for one return voyage only.
    const returned=r.rescue?.ok&&[0,2].includes(r.rescue.id);
    if (r.rescue && !returned && r.cargo.length && !r.fleet) {
      const items = r.cargo
        .filter((k) => k !== 6 && !(k === 3 && r.delivery === 'taken'))
        .sort((a, b) => C.goods[b][1] - C.goods[a][1]);
      const count = Math.round(items.length * [0.3, 0.38, 0.45][r.ship]);
      if (count) p.wreck = { x: r.x, y: r.y, zone: r.zone, sector: r.sector, items: items.slice(0, count) };
    }
    const risk = r.sealed
      ? {
          load: ratio(r),
          distance: Math.round(Math.min(...r.gates.map((o) => Math.hypot(r.x - o.x, r.y - o.y)))),
          near: r.enemies.filter((o) => Math.hypot(r.x - o.x, r.y - o.y) < 380).length,
        }
      : null;
    if (sealed.length) {
      p.stash.push(...sealed);
      p.found = [...new Set([...p.found, ...sealed])];
    }
    if (r.rescue?.ok && r.rescue.id !== 0) {
      if (r.gun) p.guns[r.gun]++;
      p.ship = r.ship;
      p.gun = r.gun;
    }
    if(returned){
      r.rescued = r.cargo;
      p.stash.push(...r.cargo);
      p.found = [...new Set([...p.found, ...r.cargo])];
      r.cargo = [];delete r.bins;
    }
    const complete =
      won && [false, r.cargo.includes(1) || sealed.includes(1), r.kills >= 2, r.claims.length > 0][r.orders];
    const victory =
      r.fleet && (r.fleet.buoys.every((b) => b.progress === 1) || (r.fleet.wave === 3 && !r.enemies.length));
    const reward =
      (complete ? cfg.price[r.orders - 1] : 0) + (r.fleet ? (won && victory ? 1200 : 0) + r.fleet.prize : 0);
    p.cash += reward;
    if (won && victory) p.renown = (p.renown || 0) + 1;
    return {
      risk,
      wreck: r.rescue && r.cargo.length && !r.fleet ? p.wreck?.items.length : 0,
      journal: r.journal || [],
      sealed,
      rescue: r.rescue,
      recovered: r.rescued || [],
      reward,
      completed: complete ? r.orders : 0,
      naval: !!r.fleet,
    };
  }
  const period = (r) => (r.fleet ? cfg.fleet : r.operation===3?1200:[300,265,230][r.zone]);
  const level = (r) => Math.sin((r.seconds * Math.PI * 2) / cfg.period + r.x * 0.0004);
  const front = (r) => 1900 - (1 - Math.min(1, (period(r) - r.seconds) / cfg.front)) * 3800;
  const shoals = [
    { x: -642, y: 90 },
    { x: 354, y: 377 },
    { x: 610, y: -580 },
  ];
  const shallow = (r, o) => level(r) < 0.38 && shoals.some((s) => Math.hypot(s.x - o.x, s.y - o.y) < 145);
  function speed(r) {
    if (!r.sealed) return 1;
    const boost = r.officer === 0 && r.active > 0 ? (r.active > 6 ? 1.45 : 0.72) : 1;
    return (
      boost *
      (1 + 0.12 * level(r) * Math.cos(r.dir)) *
      (r.officer !== 2 && shallow(r, r) ? 0.54 : 1) *
      (r.mod === 2 ? 0.95 : 1)
    );
  }
  function skill(r, A) {
    if (r.swim||r.drift || r.foot != null || r.cool > 0) return false;
    r.cool = cfg.cool;
    r.active = [14, 3, 12, 1, 10][r.officer];
    if (r.officer === 1) {
      r.wait = r.reload = 0;
      r.mag = A.guns[r.gun].mag;
      for (const e of r.enemies) {
        e.seen = 5;
        e.last = { x: r.x, y: r.y };
      }
    }
    if (r.officer === 2) r.scan = Math.max(18, r.scan);
    if (r.officer === 3)
      for (const o of r.loot.slice()) if (A.distance(r, o) < 240 && !A.blocked(r, r, o)) A.take(r, o);
    if (r.officer === 4) {
      r.cloud = 10;
      for (const e of r.enemies) {
        e.aim = null;
        e.seen = 0;
      }
    }
    log(r, skills[r.officer]);
    return true;
  }
  function update(r, dt, hit) {
    if (!r.sealed) return;
    for (const k of ['cool', 'active']) r[k] = Math.max(0, r[k] - dt);
    if (r.foot != null) return;
    if (r.mark === 'wreck' && !r.loot.some((o) => o.wreck)) r.mark = 'flag';
    if (r.y > front(r)) {
      r.black += dt;
      if (r.black >= 1) {
        hit(r, 6, '黑潮');
        r.black -= 1;
      }
    }
    if (!r.fleet && r.claims.length && !r.radioGate && r.operation === 3) {
      r.radioGate = { x: r.x, y: r.y, name: '电台接应', time: r.lighthouse?3:4 };
      r.gates.push(r.radioGate);
      r.exit = -1;
      r.hold = 0;
      log(r, '电台接应船抵达');
    }
  }
  // The flotilla shares the sea simulation and cover tests. Allies have individual hulls and reloads.
  function deploy(r, role) {
    r.enemies = [];
    r.loot = [];
    r.shots = [];
    r.mark = 'flag';
    r.operation = 4;
    const buoys = [
      [-635, 424],
      [612, 20],
      [-260, -692],
    ].map(([x, y], i) => ({ x, y, name: ['西浮标', '东浮标', '北浮标'][i], progress: 0 }));
    r.rocks = r.rocks.filter((a) => buoys.every((o) => Math.hypot(a.x - o.x, a.y - o.y) > a.size + 240));
    const allies = Array.from({ length: 6 }, (_, i) => ({
      x: -370 + 145 * i,
      y: 1130,
      dir: -1.57,
      hp: 100,
      cd: i * 0.35,
    }));
    r.fleet = { role, buoys, allies, wave: 0, prize: 0, next: 0, service: 0, lines: [] };
    if (!role) r.hp = r.max = Math.floor(r.max * 0.8);
  }
  const goal = (r) => r.fleet.buoys.find((b) => b.progress < 1) || r.fleet.buoys[2];
  function fleet(r, dt, { makeEnemy, damage, move, nearest, distance, blocked, bearing }) {
    const f = r.fleet;
    if (!r.enemies.length) {
      if (f.wave === 3) return '歼灭三波守军';
      if (f.next <= r.seconds) {
        const b = f.buoys[f.wave++];
        for (let i = 0; i < cfg.wave; i++) {
          const e = makeEnemy(r, i === 3 ? 1 : 0, b.x + (i - 1.5) * 120, b.y - 136, i);
          move(r, e, 0, 0, 24);
          e.home = { x: e.x, y: e.y };
        }
        f.next = r.seconds + 14;
        log(r, '第 ' + f.wave + ' 波来袭');
      }
    }
    f.lines = f.lines.filter((z) => (z.left -= dt) > 0);
    for (const b of f.buoys) {
      const enemy = r.enemies.some((e) => distance(b, e) < cfg.reach);
      if (distance(b, r) < cfg.reach && !enemy && b.progress < 1) {
        b.progress = Math.min(1, b.progress + dt / cfg.capture);
        if (b.progress === 1) {
          f.prize += 200;
          log(r, '控制' + b.name);
        }
      }
    }
    if (f.buoys.every((o) => o.progress === 1)) return '控制全部浮标';
    for (const [i, o] of f.allies.entries()) {
      if (o.hp <= 0) continue;
      const e = nearest(o, r.enemies),
        g = goal(r);
      const a = bearing(o, { x: g.x + 160 * Math.cos(i + 1), y: g.y + 170 * Math.sin(i + 1) });
      o.dir = a;
      if (distance(o, g) > 200) move(r, o, dt * 47 * Math.cos(a), dt * 47 * Math.sin(a), 20);
      o.cd -= dt;
      if (e && distance(e, o) < 355 && !blocked(r, o, e) && o.cd <= 0) {
        o.cd = 2.4 + i * 0.18;
        damage(r, e, 6);
        f.lines.push({ x: o.x, y: o.y, b: e.x, c: e.y, left: 0.2 });
      }
    }
    f.service -= dt;
    if (f.service <= 0 && f.role) {
      f.service = 14;
      if (f.role === 1) {
        r.hp = Math.min(r.max, r.hp + 12);
        for (const o of f.allies) if (o.hp > 0) o.hp = Math.min(100, o.hp + 22);
      } else {
        r.tubes = Math.min(5, r.tubes + 1);
        r.boost = 0;
        r.diesel += 7;
      }
    }
    return '';
  }
  return {
    cfg,
    value,
    skills,
    orders,
    roles,
    limit,
    ratio,
    factor,
    prepare,
    log,
    seal,
    capacity,
    sink,
    resolve,
    tow,
    repairs,
    account,
    period,
    level,
    front,
    shoals,
    shallow,
    speed,
    skill,
    update,
    deploy,
    goal,
    fleet,
  };
})();
if (typeof module !== 'undefined') module.exports = Tide;
