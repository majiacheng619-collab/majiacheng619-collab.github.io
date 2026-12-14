/* 狂疯水世界 · rules shared by the browser and the headless tests */
'use strict';
const Tide = (() => {
  const res = ['木材', '鲜鱼', '淡水', '钻石'];
  const buildings = [
    ['伐木场', '加工漂流木，为扩建家园备好木料。'],
    ['捕鱼码头', '收集鲜鱼，给训练中的伙伴补充体力。'],
    ['净水站', '将海水过滤为淡水，供船队远航。'],
    ['船长室', '家园的中心。提高其他建筑等级上限，并增强全队攻击。'],
    ['灯塔', '点亮远处的航路。每升一级，照亮三座新岛。'],
  ];
  const crew = [
    ['奶糖', '船长', 185, 48, '鼓舞全队，攻击提高 12%'],
    ['栗子', '舵手', 285, 28, '坚守阵地，自身受到的伤害降低 35%'],
    ['薄荷', '医生', 145, 24, '每回合为伤势最重的伙伴恢复自身攻击力 70% 的生命'],
    ['火尾', '瞭望手', 165, 65, '精准突袭，每逢偶数回合伤害提高 60%'],
    ['雪球', '领航员', 230, 34, '冰霜屏障，全队受到的伤害降低 22%'],
    ['星芋', '占星师', 155, 45, '激发潮汐，破浪时额外积攒 1 点潮能'],
  ];
  const stages = [
    '贝壳浅滩',
    '柠檬群岛',
    '白帆海峡',
    '风铃沙洲',
    '珊瑚花园',
    '月牙礁',
    '蓝晶湾',
    '极光浮岛',
    '风暴之眼',
    '星落群岛',
    '暮色海沟',
    '鲸落之心',
  ];
  const enemies = ['横行蟹', '鼓鼓河豚', '鲨鱼船长'];
  // The hull has room for one crafted fitting. Plans remain unlocked after switching.
  const fittings = [
    ['潮汐帆', 6, 420, '开场获得 3 点潮能，可直接连击。'],
    ['海螺护舷', 14, 560, '伙伴生命上限提高 25%，适合对抗群体攻击。'],
    ['打捞舱', 9, 360, '获胜带回的木材与鲜鱼提高 30%。'],
  ];
  function equip(s, i) {
    if (s.fight || !fittings[i]) return false;
    if (!s.built.includes(i)) {
      if (!spend(s, [fittings[i][2]])) return false;
      s.built.push(i);
      s.exp += 20;
    }
    s.fitting = i;
    return true;
  }
  const limit = [8, 8, 8, 8, 4];
  const rescue = [0, 0, 0, 2, 5, 8];
  const roles = ['前排', '中排', '后排'];
  const capacity = 720; // 10-second ticks, two hours
  const newGame = (now = Date.now()) => ({
    version: 1,
    built: [],
    fitting: -1,
    name: '奶糖船长',
    stock: [1280, 860, 650, 120],
    level: [1, 1, 1, 1, 1],
    idle: [120, 85, 60],
    last: now,
    assigned: [-1, -1, -1],
    team: [1, 0, 2],
    training: [1, 1, 1, 0, 0, 0],
    cleared: 0,
    wins: 0,
    collected: 0,
    upgraded: 0,
    trained: 0,
    exp: 0,
    quest: 0,
    medals: [],
    chest: 0,
    bottle: 0,
    event: 0,
    daily: '',
    days: 0,
    mail: true,
    sound: true,
    music: false,
    fight: null,
    best: 0,
  });
  const playerLevel = (s) => 1 + Math.floor(s.exp / 100);
  const rate = (s, i) =>
    Math.ceil(
      [12, 9, 6][i] *
        (1 + (s.level[i] - 1) * 0.6) *
        (s.assigned[i] < 0 ? 1 : 1.5 + 0.05 * (s.training[s.assigned[i]] - 1)),
    );
  function tick(s, now = Date.now()) {
    const count = Math.floor((now - s.last) / 10000);
    if (count < 1) return false;
    s.last += count * 10000;
    s.idle = s.idle.map((n, i) => Math.max(n, Math.min(rate(s, i) * capacity, n + count * rate(s, i))));
    return true;
  }
  function add(s, delta) {
    delta.forEach((n, i) => (s.stock[i] += n));
  }
  function spend(s, cost) {
    if (cost.some((n, i) => s.stock[i] < n)) return false;
    cost.forEach((n, i) => (s.stock[i] -= n));
    return true;
  }
  function collect(s, id = -1) {
    const reward = s.idle.map((n, i) => (id === -1 || i === id ? n : 0));
    s.idle = s.idle.map((n, i) => n - reward[i]);
    add(s, reward);
    s.collected += reward.reduce((a, b) => a + b, 0);
    return reward;
  }
  function buildCost(s, i) {
    const n = s.level[i];
    return [Math.round([140, 120, 130, 280, 200][i] * n ** 1.45), i === 3 ? 80 * n : 0];
  }
  function upgrade(s, i) {
    if (s.level[i] >= limit[i] || (i !== 3 && s.level[i] >= s.level[3])) return false;
    if (!spend(s, buildCost(s, i))) return false;
    s.level[i]++;
    s.upgraded++;
    s.exp += 30;
    return true;
  }
  const food = (s, i) => s.training[i] * 65;
  function train(s, i) {
    if (!s.training[i] || s.training[i] >= 12 || !spend(s, [0, food(s, i)])) return false;
    s.training[i]++;
    s.trained++;
    s.exp += 15;
    return true;
  }
  function assign(s, i, place) {
    if (i !== -1 && (!s.training[i] || s.team.includes(i))) return false;
    s.assigned = s.assigned.map((a, j) => (j === place ? i : a === i ? -1 : a));
    return true;
  }
  function enlist(s, i, slot) {
    if (s.fight || !s.training[i]) return false;
    const old = s.team.indexOf(i);
    if (old !== -1) s.team[old] = s.team[slot];
    s.team[slot] = i;
    s.assigned = s.assigned.map((a) => (a === i ? -1 : a));
    return true;
  }
  function stats(s, i) {
    const scale = 1 + 0.21 * Math.max(0, s.training[i] - 1);
    return {
      hp: Math.round(crew[i][2] * scale * (s.fitting === 1 ? 1.25 : 1)),
      atk: Math.round(crew[i][3] * scale * (1 + 0.08 * (s.level[3] - 1))),
    };
  }
  function power(s) {
    return s.team.reduce((n, i) => {
      const h = stats(s, i);
      return n + h.hp + 7 * h.atk;
    }, 0);
  }
  const quests = [
    ['将船长室升至 2 级', (s) => s.level[3] - 1, 1, 'house 3', [260, 120, 0, 10]],
    ['收取 200 份物资', (s) => s.collected, 200, 'gather', [180, 120, 60]],
    ['训练伙伴 2 次', (s) => s.trained, 2, 'team', [200, 100, 80]],
    ['通关贝壳浅滩', (s) => s.cleared, 1, 'sail 1', [300, 220, 0, 20]],
    ['将伐木场升至 2 级', (s) => s.level[0] - 1, 1, 'house 0', [260, 120, 100]],
    ['救出瞭望手火尾', (s) => s.cleared, 2, 'sail 2', [300, 360, 100]],
    ['安排伙伴驻守', (s) => s.assigned.filter((i) => i !== -1).length, 1, 'build', [320, 180, 0, 20]],
    ['点亮 2 级灯塔', (s) => s.level[4] - 1, 1, 'house 4', [300, 200, 120]],
    ['击退鲨鱼船长', (s) => s.cleared, 3, 'sail 3', [450, 350, 0, 25]],
    ['将船长室升至 3 级', (s) => s.level[3] - 1, 2, 'house 3', [500, 300, 120]],
    ['救出领航员雪球', (s) => s.cleared, 5, 'sail', [550, 550, 0, 30]],
    ['点亮 3 级灯塔', (s) => s.level[4] - 1, 2, 'house 4', [550, 400, 120]],
    ['救出占星师星芋', (s) => s.cleared, 8, 'sail', [700, 800, 150, 35]],
    ['点亮 4 级灯塔', (s) => s.level[4] - 1, 3, 'house 4', [950, 750, 150]],
    ['抵达鲸落之心', (s) => s.cleared, 12, 'sail', [1800, 1500, 300, 100]],
  ];
  const medals = [
    ['小小实业家', (s) => s.upgraded, 5, 'build', [200, 0, 0, 30]],
    ['海上特训', (s) => s.trained, 10, 'team', [0, 420, 0, 30]],
    ['乘风破浪', (s) => s.wins, 5, 'sail', [600, 500, 0, 40]],
    ['满载而归', (s) => s.collected, 3000, 'gather', [0, 400, 150, 40]],
    ['伙伴集结', (s) => s.training.filter(Boolean).length, 6, 'map', [900, 900, 0, 60]],
    ['深海传说', (s) => s.best, 3, 'sail', [1500, 1500, 0, 100]],
  ];
  const done = (s, q) => q[1](s) >= q[2];
  function claim(s, i = -1) {
    const q = i === -1 ? quests[s.quest] : medals[i];
    if (!q || !done(s, q) || (i !== -1 && s.medals.includes(i))) return null;
    if (i === -1) s.quest++;
    else s.medals.push(i);
    s.exp += 25;
    add(s, q[4]);
    return q[4];
  }

  const routeName = (n) => (n > 12 ? '无尽潮汐 · 第 ' + (n - 12) + ' 浪' : stages[n - 1]);
  const beacon = (n) => Math.min(4, Math.ceil(n / 3));
  const fare = (n) => 20 + Math.min(n, 12) * 5;
  const accessible = (s, n) => n > 0 && n <= s.cleared + 1 + s.best && s.level[4] >= beacon(n);
  function monster(n) {
    const type = (n - 1) % 3;
    const hp = Math.round((410 + 58 * (n - 1)) * 1.066 ** (n - 1) * (type === 2 ? 1.2 : 1));
    return { type, hp, atk: Math.round((48 + 12 * (n - 1)) * 1.054 ** (n - 1)) };
  }
  function prize(s, n) {
    const repeat = n <= s.cleared || (n > 12 && n <= 12 + s.best);
    const scale = (repeat ? 0.45 : 1) * (s.fitting === 2 ? 1.3 : 1);
    return [Math.round((170 + 70 * n) * scale), Math.round((160 + 65 * n) * scale), 0, repeat ? 3 : 15];
  }
  function embark(s, n) {
    if (s.fight || !accessible(s, n) || !spend(s, [0, 0, fare(n)])) return false;
    const party = s.team.map((id) => {
      const h = stats(s, id);
      return { id, ...h, max: h.hp };
    });
    s.fight = {
      n,
      party,
      enemy: monster(n),
      round: 1,
      charge: s.fitting === 0 ? 3 : 1,
      log: '海风正好，选个战术吧！',
    };
    return true;
  }
  function intent(f) {
    const all = f.enemy.type === 1 || (f.enemy.type === 2 && f.round % 2 === 0);
    const rear = !all && ((f.n >= 7 && f.n <= 9) || f.n > 12);
    const heavy = f.round % (f.n >= 10 ? 2 : 3) === 0;
    const damage = Math.round(f.enemy.atk * (heavy ? 2.25 : 1) * (all ? 0.54 : 1));
    return { all, heavy, damage, rear };
  }
  // One simultaneous round. Only living crew contribute passives.
  function turn(s, action) {
    const f = s.fight;
    if (!f || !['wave', 'guard', 'burst'].includes(action) || (action === 'burst' && f.charge < 3))
      return;
    const alive = f.party.filter((h) => h.hp > 0);
    const has = (id) => alive.some((h) => h.id === id);
    const plan = intent(f);
    const multiplier = { wave: 1, guard: 0.62, burst: 2.35 }[action];
    const base = alive.reduce((v, h) => v + h.atk * (h.id === 3 && f.round % 2 === 0 ? 1.6 : 1), 0);
    const hit = Math.round(base * multiplier * (has(0) ? 1.12 : 1));
    f.charge = Math.min(5, f.charge + { wave: has(5) ? 3 : 2, guard: 1, burst: -3 }[action]);
    f.enemy.hp = Math.max(0, f.enemy.hp - hit);
    if (!f.enemy.hp) {
      const n = f.n,
        reward = prize(s, n),
        join = rescue.indexOf(n);
      const recruited = join >= 0 && !s.training[join] ? join : -1;
      if (recruited !== -1) s.training[recruited] = 1;
      add(s, reward);
      s.exp += n > s.cleared ? 45 : 20;
      s.wins++;
      s.cleared = Math.max(s.cleared, Math.min(n, 12));
      s.best = Math.max(s.best, n - 12);
      s.fight = null;
      return { win: true, n, reward, recruited, hit };
    }
    let hurt = 0,
      heal = 0;
    for (const hero of plan.all ? alive : [plan.rear ? alive.at(-1) : alive[0]]) {
      const amount = Math.round(
        plan.damage *
          (action === 'guard' ? 0.28 : 1) *
          (has(4) ? 0.78 : 1) *
          (hero.id === 1 ? 0.65 : 1),
      );
      hurt += Math.min(amount, hero.hp);
      hero.hp = Math.max(0, hero.hp - amount);
    }
    const survivors = alive.filter((h) => h.hp > 0);
    if (!survivors.length) {
      s.fight = null;
      return { win: false, n: f.n };
    }
    const doctor = survivors.find((h) => h.id === 2);
    if (doctor) {
      const weak = survivors.sort((a, b) => a.hp / a.max - b.hp / b.max)[0];
      heal = Math.min(weak.max - weak.hp, Math.round(doctor.atk * 0.7));
      weak.hp += heal;
    }
    f.round++;
    f.log = '造成 ' + hit + ' 伤害　承受 ' + hurt + ' 伤害' + (heal ? '　恢复 ' + heal : '');
    return { hit, hurt, heal };
  }
  return {
    res,
    buildings,
    crew,
    fittings,
    equip,
    stages,
    enemies,
    limit,
    rescue,
    roles,
    capacity,
    newGame,
    playerLevel,
    rate,
    tick,
    add,
    spend,
    collect,
    buildCost,
    upgrade,
    food,
    train,
    assign,
    enlist,
    stats,
    power,
    quests,
    medals,
    done,
    claim,
    routeName,
    beacon,
    fare,
    accessible,
    monster,
    prize,
    embark,
    intent,
    turn,
  };
})();
if (typeof module !== 'undefined') module.exports = Tide;
