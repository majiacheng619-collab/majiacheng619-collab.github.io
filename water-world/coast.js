'use strict';
// Master manifest. Entries keep their numeric IDs for saves and for deterministic seeded holds.
// Item, price, armory sprite (0–8) or freight sprite (9–24), grade, packaged mass (kg), type, field use.
const Coast = (() => {
  const goods = [
    ['废铜线圈', 155, 9, 0, 26, '废料', '拆下来的绕组，修船铺按斤收。'],
    ['潜水表', 325, 10, 1, 1, '贵重', '表壳刻着老码头的编号，卖给旧货商。'],
    ['船用电瓶', 460, 11, 1, 32, '补给', '接入推进器，立刻重置加速。'],
    ['带印金条', 1260, 7, 3, 12, '贵重', '封签完整，带回港整件出售。'],
    ['双联机炮', 510, 1, 2, 114, '武器', '可在海上换装，也可入库后装船。'],
    ['长弓舰炮', 940, 2, 3, 175, '武器', '可在海上换装，炮弹有范围伤害。'],
    ['港钥', 1800, 6, 4, 14, '关键', '发报器还在工作。带出后自动登记，外壳能卖。'],
    ['舰炮弹箱', 260, 15, 1, 31, '补给', '装填一整匣，并给这一匣配发穿甲弹。'],
    ['雷达芯片', 710, 13, 2, 2, '电子', '临时接通岸基雷达，显示全部敌舰 35 秒。'],
    ['涡轮总成', 375, 12, 1, 46, '零件', '拆开应急抢修，恢复 25 点船体。'],
    ['柴油桶', 215, 14, 0, 23, '补给', '加注后 25 秒内航速提高两成。'],
    ['青铜螺旋桨', 520, 16, 1, 96, '零件', '货轮退役时拆下，船厂高价回收。'],
    ['船台电台', 495, 17, 1, 18, '电子', '发出假信号，让敌舰暂时失去锁定。'],
    ['防水灯', 125, 18, 0, 3, '工具', '装在探照架，本局搜查时间减半。'],
    ['黄铜船钟', 890, 19, 2, 48, '贵重', '老渡轮上的原件，港口钟表行收购。'],
    ['黑珍珠项链', 1750, 20, 3, 1, '贵重', '防水袋里的私货，几乎不占载重。'],
    ['海关门卡', 310, 21, 2, 1, '门禁', '海关库房的唯一通行证，开门会消耗。'],
    ['急救箱', 290, 22, 1, 10, '补给', '给损管班急救，恢复 50 点船体。'],
    ['封存金砖', 2480, 23, 4, 56, '贵重', '清关清单上的最后一箱黄金。'],
    ['黄铜望远镜', 1080, 24, 2, 6, '贵重', '旧式航海仪，镜片和刻度都完好。'],
    ['外挂装甲', 330, 3, 2, 95, '防护', '焊上钢板，增加 40 点当前及最大船体。每局一块。'],
    ['修理包', 130, 4, 0, 12, '补给', '加入随船工具，按修理键使用。'],
    ['烟幕罐', 145, 5, 1, 7, '补给', '放到发射架，按烟幕键使用。'],
  ];
  const usable = [2, 4, 5, 7, 8, 9, 10, 12, 13, 17, 20, 21, 22];
  const grades = ['普通', '精良', '稀有', '珍品', '特级'];
  const colors = ['#c6d4d9', '#70e2ba', '#acbaff', '#ffbb69', '#ff8063'];
  const mass = (list) => list.reduce((total, i) => total + goods[i][4], 0);
  const limits = [200, 230, 650];
  // 6 independently restocked districts. Container coordinates lie on water, off a pier or ship.
  const areas = [
    ['南锚地', '低危', '废船与补给', '先解决快艇，再到起重机旁搜查工具柜。'],
    ['西船坞', '中危', '零件与装甲', '走西侧防波堤，找靠外的维修驳船。'],
    ['旧渡口', '中危', '门卡与私货', '港务员最后在这儿值班。卡在值班室。'],
    ['东油库', '高危', '柴油与舰炮', '用油罐旁的沉船挡炮。弹药库有武器。'],
    ['海关库区', '高危', '封存贵重品', '到旧渡口带门卡来，开保税库。'],
    ['北泊位', '极危', '旗舰与港钥', '先清护航艇。拿到港钥后北灯塔最近。'],
  ];

  // Pixel coordinates on the bay aerial. Quays and breakwaters are hard edges both for ships
  // and for ordnance. A matching chart makes the shoreline useful for planning a retreat.
  const point = (x, y) => ({
    x: Math.round(((x - 627) * 1900) / 627),
    y: Math.round(((y - 627) * 1900) / 627),
  });
  const rim = [
    [366, 121],
    [478, 95],
    [786, 91],
    [966, 95],
    [1009, 31],
    [1063, 35],
    [1112, 137],
    [1198, 155],
    [1220, 234],
    [1177, 344],
    [1132, 364],
    [1106, 542],
    [988, 543],
    [988, 571],
    [1105, 576],
    [1114, 646],
    [1190, 687],
    [1200, 745],
    [1012, 831],
    [1017, 922],
    [921, 924],
    [921, 950],
    [1056, 960],
    [1064, 1051],
    [1003, 1125],
    [873, 1174],
    [763, 1252],
    [534, 1252],
    [379, 1185],
    [100, 1157],
    [99, 1111],
    [233, 1073],
    [129, 1041],
    [206, 970],
    [137, 905],
    [40, 876],
    [62, 818],
    [37, 758],
    [84, 708],
    [36, 669],
    [126, 666],
    [128, 543],
    [74, 507],
    [72, 347],
    [100, 318],
    [196, 314],
    [197, 291],
    [291, 290],
    [308, 269],
    [313, 172],
    [370, 151],
  ].map((a) => point(...a));
  const pier = [
    [1044, 143],
    [1156, 210],
    [1166, 254],
  ].map((a) => point(...a));
  const walls = [
    ...rim.map((a, i) => [a, rim[(i + 1) % rim.length]]),
    [pier[0], pier[1]],
    [pier[1], pier[2]],
  ];
  function outside(o) {
    let inside = false;
    for (let i = 0, j = rim.length - 1; i < rim.length; j = i++) {
      const a = rim[i],
        b = rim[j];
      if (a.y > o.y !== b.y > o.y && o.x < ((b.x - a.x) * (o.y - a.y)) / (b.y - a.y) + a.x)
        inside = !inside;
    }
    return !inside;
  }
  function clips(a, b) {
    if (Math.max(Math.abs(a.x), Math.abs(b.x)) < 855 && Math.max(Math.abs(a.y), Math.abs(b.y)) < 1170)
      return false;
    for (const [v, w] of walls) {
      if (
        Math.max(a.x, b.x) < Math.min(v.x, w.x) ||
        Math.min(a.x, b.x) > Math.max(v.x, w.x) ||
        Math.max(a.y, b.y) < Math.min(v.y, w.y) ||
        Math.min(a.y, b.y) > Math.max(v.y, w.y)
      )
        continue;
      const cross = (p, q, t) => (q.x - p.x) * (t.y - p.y) - (q.y - p.y) * (t.x - p.x);
      if (cross(a, b, v) * cross(a, b, w) <= 0 && cross(v, w, a) * cross(v, w, b) <= 0) return true;
    }
    return false;
  }
  function constrain(o, rad) {
    if (Math.abs(o.x) < 830 && Math.abs(o.y) < 1150) return;
    const inside = !outside(o);
    let best = Infinity,
      X,
      Y;
    for (const [v, w] of walls) {
      const dx = w.x - v.x,
        dy = w.y - v.y;
      const t = Math.max(0, Math.min(1, ((o.x - v.x) * dx + (o.y - v.y) * dy) / (dx * dx + dy * dy)));
      const x = v.x + t * dx,
        y = v.y + t * dy,
        d = (o.x - x) ** 2 + (o.y - y) ** 2;
      if (d < best) {
        best = d;
        X = x;
        Y = y;
      }
    }
    if (inside && best >= rad * rad) return;
    const k = ((inside ? 1 : -1) * rad) / Math.max(0.00001, Math.sqrt(best));
    o.x = X + k * (o.x - X);
    o.y = Y + k * (o.y - Y);
  }
  // district, label, x, y, seconds, guaranteed drops, weighted bonus drops, lock
  const sites = [
    [0, '拖船工具柜', 679, 973, 1.6, [21], [13, 13, 0, 22]],
    [0, '锈船底舱', 453, 899, 2.5, [0], [11, 9, 10, 14]],
    [0, '海事救护站', 705, 1140, 1.8, [17], [21, 22, 17]],
    [1, '船坞配件库', 353, 254, 3, [9, 2], [20, 11, 0]],
    [1, '龙门吊机房', 173, 356, 2.8, [11], [2, 4, 20]],
    [1, '修理驳船', 338, 446, 2, [21], [0, 9, 20]],
    [2, '渡口值班室', 962, 891, 2.3, [16], [1, 13, 12]],
    [2, '旅客行李舱', 1004, 1000, 2.6, [1], [14, 15, 19, 13]],
    [3, '储油码头', 1057, 615, 2, [10, 10], [22, 7, 8]],
    [3, '岸防弹药库', 1073, 457, 3.8, [7], [4, 4, 5, 22]],
    [3, '应急通信塔', 837, 456, 2.6, [12], [8, 8, 7]],
    [4, '报关行', 174, 559, 3, [19], [1, 14, 15]],
    [4, '海关保税库', 171, 673, 4, [18], [3, 15, 5, 3], true],
    [5, '引航台', 748, 139, 3, [8], [12, 3, 4]],
    [5, '旗舰补给趸船', 532, 338, 3, [22, 7], [20, 4, 5]],
  ].map(([area, name, x, y, seconds, always, pool, lock = false], id) => ({
    id,
    area,
    name,
    ...point(x, y),
    seconds,
    always,
    pool,
    lock,
  }));
  const hints = (i) => sites.filter((s) => s.pool.includes(i) || s.always.includes(i)).map((s) => s.name);
  const reefs = [
    [517, 813, 2, 118],
    [742, 776, 1, 129],
    [352, 818, 4, 105],
    [552, 663, 5, 128],
    [803, 642, 2, 111],
    [846, 398, 6, 104],
    [698, 482, 1, 132],
    [445, 548, 6, 123],
    [349, 380, 4, 87],
    [912, 286, 5, 115],
    [493, 220, 2, 117],
    [264, 730, 5, 87],
    [808, 1027, 2, 103],
    [605, 1108, 8, 89],
  ].map(([x, y, k, size]) => ({ ...point(x, y), k, size }));
  const labels = [
    [576, 1110],
    [285, 295],
    [888, 950],
    [1044, 526],
    [202, 617],
    [524, 131],
  ].map(([x, y]) => point(x, y));
  return {
    goods,
    grades,
    colors,
    usable,
    mass,
    limits,
    areas,
    sites,
    hints,
    reefs,
    labels,
    point,
    clips,
    outside,
    constrain,
  };
})();
if (typeof module !== 'undefined') module.exports = Coast;
