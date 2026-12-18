'use strict';
// Persistent harbor, equipment, salvage and a chart of the three outer archipelagos.
// The original bay manifests always keep IDs 0–22, including in pre-expansion saves.
const Frontier = (() => {
  const C = typeof module !== 'undefined' ? require('./coast.js') : Coast;
  const { goods } = C;
  const core = 23;
  const arms = [
    ['港警手枪', 22, 0.23, 12, 380, 1.1, 1],
    ['短管冲锋枪', 16, 0.087, 30, 368, 1.55, 1],
    ['巡防步枪', 37, 0.19, 20, 525, 1.8, 1],
    ['泵动霰弹枪', 20, 0.72, 6, 267, 2.0, 6],
    ['半自动精确步枪', 82, 0.56, 8, 670, 2.25, 1],
  ];
  const field = [
    ['短管冲锋枪', 320, 0, 1, 3, '枪械', '近战压制。30 发弹匣，短点射省弹。'],
    ['巡防步枪', 545, 1, 2, 4, '枪械', '中距离连发。20 发弹匣，单发伤害 37。'],
    ['泵动霰弹枪', 430, 2, 2, 4, '枪械', '近距离同时射出六枚弹丸。'],
    ['半自动精确步枪', 810, 2, 3, 6, '枪械', '一枪 82 点伤害。长走廊里先发制人。'],
    ['陶瓷插板', 225, 3, 1, 4, '防具', '装入战术背心，抵挡 45 点伤害。'],
    ['止血敷料', 85, 22, 0, 1, '急救', '立即恢复 45 点个人生命。'],
    ['震撼弹', 140, 5, 1, 1, '投掷', '装进投掷袋，暂时震晕视野内的守卫。'],
    ['救援针剂', 265, 22, 2, 1, '急救', '恢复全部个人生命。'],
  ];
  goods.push(...field);
  const offset = goods.length;
  // Per category: warehouse name, unit of recovered stock, illustrated cell, indicative mass, bid, examples.
  const lines = [
    [
      '结构件',
      '钢材',
      16,
      6,
      24,
      '槽钢 工字梁 防滑钢板 锚链 钢格栅 护舷板 滑轨 吊环 地脚螺栓 舱口围板 配重块 承重梁 防爆门板 接驳栓 铰链 桥墩托架 系泊桩 闸门导轨 支承座 角钢 钢丝绳 滑轮轴 管卡 预埋板 护栏 网架 防撞杆 连接套 吊梁 锚爪',
    ],
    [
      '建材',
      '板材',
      18,
      3,
      16,
      '橡木板 枕木 防水夹板 橡胶垫 玻璃纤维 隔热板 船坞木方 软木砖 检修踏板 防火棉 聚碳板 瓦楞板 篷布 密封条 亚麻绳 漂浮筒 防潮毡 防浪板 纤维绳 铝塑板 甲板条 杉木梁 沥青瓦 沙袋 舷窗玻璃 应急浮桥板 泡沫芯 竹脚板 缆绳网 支撑桁架',
    ],
    [
      '机修',
      '机件',
      12,
      4,
      29,
      '液压泵 齿轮箱 活塞 曲轴 发动机缸套 传动轴 扭簧 曲柄 凸轮轴 喷油嘴 水泵叶轮 空压机 滚珠轴承 皮带轮 止回阀 飞轮 齿圈 连杆 同步带 离合片 铜套 油压表 蜗轮 膨胀阀 弹簧垫圈 消音器 减速机 散热器 空气滤芯 冷却风扇',
    ],
    [
      '电气',
      '电路',
      13,
      1,
      40,
      '断路器 光耦 继电器 整流桥 变压器 射频模块 天线放大器 换能器 方位仪 高频振荡器 配电盘 电容组 陶瓷保险丝 航标灯 控制板 信号继电盘 晶体管 罗盘传感器 铜排 发电线圈 舵机驱动器 逆变器 水位传感器 计数器 接线端子 读卡器 蜂鸣器 光纤接头 声呐探头 充电控制器',
    ],
    [
      '医疗',
      '药材',
      22,
      1,
      26,
      '脱脂棉 夹板 纱布 医用胶带 冷敷袋 生理盐水 雾化面罩 消毒湿巾 弹性绷带 医用手套 体温计 无菌敷贴 三角巾 防护服 水凝胶垫 眼罩 透气膜 止血带 保温毯 呼吸阀 血压袖带 无菌手术包 医用胶管 颈托 清创包 无纺布 口罩 缝合包 冲洗器 过滤棉',
    ],
    [
      '劳保',
      '织物',
      3,
      2,
      21,
      '潜水服 抗寒内衬 救生衣 防割手套 防潮袋 大衣 绝缘毡 气囊 防寒头罩 防晒布 折叠帐篷 吊床 安全带 工具袋 捆绑带 攀爬绳 滤尘面罩 渔网 帆布伞 反光背心 雨披 减震衬套 护膝 羊毛毯 救援吊带 重型背带 缆绳护套 篷顶衬布 缓降器织带 密封布',
    ],
    [
      '化工',
      '油料',
      14,
      3,
      25,
      '润滑脂 液压油 防腐蜡 柴油添加剂 密封胶 绝缘漆 防污漆 机油 冷却液 防锈油 硅脂 石蜡 环氧树脂 船底漆 清洗剂 切削液 防冻液 除盐剂 树脂胶 防水涂层 齿轮油 研磨膏 缓蚀剂 金属抛光剂 抗磨剂 发电机燃料 接点清洁剂 透平油 导热膏 无铅焊剂',
    ],
    [
      '仪器',
      '精密件',
      24,
      2,
      56,
      '深度计 测距仪 气压计 滤光片 六分仪 倾角仪 光学镜组 计时器 水准仪 陀螺仪 角度尺 风速计 罗经校准器 频谱仪 电压表 水下相机 导航镜 流速计 便携测绘仪 校准砝码 张力计 测深锤 激光准直仪 震动记录仪 旋转编码器 热成像镜头 电子水平尺 压差计 海图仪 浮标定位器',
    ],
  ];
  const types = lines.flatMap(([category, unit, cell, kg, bid, names], f) =>
    names.split(' ').map((name, j) => ({
      name,
      category,
      unit,
      cell,
      kg: Math.max(1, Math.round(kg * (0.55 + ((j * 13) % 25) / 19))),
      bid: bid + ((j * 31) % 21),
      f,
    })),
  );
  // A lot encodes one article, production standard, salvage condition and package quantity.
  const standards = ['通用', '港务', '远洋', '特制'],
    states = ['拆机', '旧品', '良品', '整备', '封装'],
    lots = [1, 2, 4, 6, 10];
  const spec = (k) => {
    if (k < offset || k >= offset + types.length * 100) return null;
    const v = k - offset,
      t = types[Math.floor(v / 100)],
      make = Math.floor((v % 100) / 25),
      state = Math.floor((v % 25) / 5),
      units = lots[v % 5],
      count = Math.max(1, Math.floor(units * (1 + make * 0.24) * [0.52, 0.76, 1, 1.25, 1.62][state]));
    return { t, make, state, units, count };
  };
  for (let k = offset; k < offset + types.length * 100; k++) {
    const { t, make, state, units, count } = spec(k);
    goods.push([
      t.name + ' · ' + standards[make] + states[state] + ' ×' + units,
      Math.round(t.bid * units * (1 + make * 0.26) * [0.46, 0.72, 1, 1.33, 1.85][state]),
      t.cell,
      Math.min(4, Math.floor((make + state) * 0.6)),
      Math.max(1, Math.round(t.kg * units * (1 + make * 0.08))),
      t.category,
      '拆解可得 ' + t.unit + ' ×' + count + '。',
    ]);
  }
  function roll(rnd, f, rare = false) {
    const id = f * 30 + Math.floor(rnd() * 30);
    return (
      offset +
      id * 100 +
      Math.floor(rnd() * 4) * 25 +
      Math.min(4, Math.floor(rnd() * 5) + (rare ? 1 : 0)) * 5 +
      Math.min(4, Math.floor(rnd() ** 1.6 * 5) + (rare ? 1 : 0))
    );
  }
  const packs = [
    ['轻装挎包', 12, 0, 1.15],
    ['巡逻背包', 20, 0, 1],
    ['登山背囊', 36, 350, 0.95],
    ['远征重囊', 60, 980, 0.87],
  ];
  const projects = [
    [
      '浮桥工场',
      '每级增加 10 点船体和 4 格载量。',
      [
        [0, 2],
        [1, 2],
      ],
    ],
    [
      '野战医疗站',
      '每级多一份绷带和 10 点个人生命。',
      [
        [4, 2],
        [5, 2],
      ],
    ],
    [
      '岸防雷达',
      '每级延长 30 秒全图侦测。在己方海区额外侦测 45 秒。',
      [
        [3, 3],
        [7, 2],
      ],
    ],
    [
      '鱼雷车间',
      '每级额外装载一枚鱼雷。',
      [
        [2, 3],
        [6, 3],
        [0, 2],
      ],
    ],
  ];
  const defaults = () => ({
    bag: 1,
    bags: [0, 1],
    stock: Array(8).fill(0),
    base: [0, 0, 0, 0],
    flags: [],
    sector: null,
  });
  function migrate(p) {
    for (const [k, v] of Object.entries(defaults())) p[k] ??= v;
    if (p.run) init(p.run, p);
    return p;
  }
  const slots = (s) => packs[s.bag ?? 1][1] + (s.base?.[0] || 0) * 4;
  function pack(p, i) {
    if (p.run || !packs[i] || !Number.isInteger(i)) return false;
    if (!p.bags.includes(i)) {
      if (p.cash < packs[i][2]) return false;
      p.cash -= packs[i][2];
      p.bags.push(i);
    }
    p.bag = i;
    return true;
  }
  function recycle(p, f) {
    if (p.run) return 0;
    let total = 0;
    p.stash = p.stash.filter((k) => {
      const s = spec(k);
      if (!s || (f !== -1 && s.t.f !== f)) return true;
      p.stock[s.t.f] += s.count;
      total += s.count;
      return false;
    });
    return total;
  }
  function cost(p, i) {
    const lv = p.base[i];
    return {
      level: lv,
      materials: projects[i][2].map(([j, n]) => [j, n * (lv + 1) ** 2]),
      flags: lv * 2,
      price: lv ? lv * 540 : 0,
    };
  }
  function build(p, i) {
    if (p.run || !Number.isInteger(i) || !projects[i]) return false;
    const { level, materials, flags, price } = cost(p, i);
    if (level >= 3 || p.cash < price || p.flags.length < flags || materials.some(([j, n]) => p.stock[j] < n))
      return false;
    for (const [j, n] of materials) p.stock[j] -= n;
    p.cash -= price;
    p.base[i]++;
    return true;
  }
  const seedOf = (sector, zone) => Math.imul(1 + sector + zone * 10000, 2654435761) >>> 0;
  const code = (id) =>
    String(id % 100).padStart(2, '0') + '·' + String(Math.floor(id / 100)).padStart(2, '0');
  const areaName = (zone, id) => {
    if (id == null) return ['拆船湾', '断桥航道', '北方封锁线'][zone];
    const a = seedOf(id, zone);
    return (
      ['沉钟', '铅灰', '遥火', '鸥尾', '暗礁', '花岗', '赤潮', '龙骨'][(a >>> 12) % 8] +
      ['列岛', '外堤', '滩', '水道', '浅湾', '群礁', '岬', '航路'][(a >>> 24) % 8] +
      ' ' +
      code(id)
    );
  };
  const key = (r, i) => (r.sector == null ? 30000 + r.zone * 15 + i : r.zone * 10000 + r.sector);
  const flagName = (n) =>
    n >= 30000
      ? n < 30015
        ? C.sites[n - 30000]?.name
        : areaName(Math.floor((n - 30000) / 15), null) + ' · ' + (((n - 30000) % 15) + 1) + ' 号站'
      : areaName(Math.floor(n / 10000), n % 10000);
  const packable = (k) => C.usable.includes(k) || k === 16 || (k >= core && k < offset);
  function init(r, p) {
    r.bag ??= p.bag;
    r.base ??= p.base.slice();
    r.claims ??= [];
    r.boardKills ??= 0;
    r.sector ??= null;
    r.visited ??= [];
    r.rooms ??= {};
    r.marine ??= {
      hp: 100 + 10 * p.base[1],
      max: 100 + 10 * p.base[1],
      armor: 0,
      weapon: 0,
      mag: 12,
      heal: 1 + p.base[1],
      flash: 1,
      reload: 0,
      sprint: 0,
      dash: 0,
      wait: 0,
      hit: 0,
    };
    return r;
  }
  function deploy(r, p) {
    init(r, p);
    r.tubes += p.base[3];
    r.scan +=
      p.base[2] * 30 +
      ((
        r.sector == null
          ? p.flags.some((k) => k >= 30000 && Math.floor((k - 30000) / 15) === r.zone)
          : p.flags.includes(key(r, 0))
      )
        ? 45
        : 0);
    const g = r.cargo.find((k) => k >= 23 && k <= 26);
    if (g) use(r, r.cargo.indexOf(g));
  }
  function use(r, i) {
    const k = r.cargo[i],
      m = r.marine;
    if (!(k >= core && k < offset)) return '不能在岸上使用。';
    if (k <= 26) {
      if (m.weapon === k - 22) return '正在使用这把枪。';
      if (m.weapon) r.cargo[i] = m.weapon + 22;
      else r.cargo.splice(i, 1);
      m.weapon = k - 22;
      m.mag = arms[m.weapon][3];
      m.reload = 0;
      return '';
    }
    if (k === 27) {
      if (m.armor === 45) return '护甲完好。';
      m.armor = 45;
    }
    if (k === 28 || k === 30) {
      if (m.hp === m.max) return '生命已满。';
      m.hp = Math.min(m.max, m.hp + (k === 28 ? 45 : 200));
    }
    if (k === 29) m.flash++;
    r.cargo.splice(i, 1);
    return '';
  }
  function returnHome(p, r) {
    if (r.marine.weapon) r.cargo.push(r.marine.weapon + 22);
    const fresh = r.claims.filter((n) => !p.flags.includes(n));
    p.flags.push(...fresh);
    // Garrison income is earned on successful returns. There is no real-time idle wallet.
    const income = Math.min(12, p.flags.length);
    for (let i = 0; i < income; i++) p.stock[(p.wins + i) % 8]++;
    return { fresh, income };
  }
  return {
    core,
    field,
    arms,
    types,
    lines,
    offset,
    spec,
    roll,
    packs,
    projects,
    defaults,
    migrate,
    slots,
    pack,
    recycle,
    cost,
    build,
    seedOf,
    code,
    areaName,
    key,
    flagName,
    packable,
    init,
    deploy,
    use,
    returnHome,
  };
})();
if (typeof module !== 'undefined') module.exports = Frontier;
