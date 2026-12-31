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
    ['AK-47', 40, .113, 30, 505, 2.38, 1],
    ['M4A1', 31, .082, 30, 535, 2.05, 1],
  ];
  const field = [
    ['短管冲锋枪', 320, 0, 1, 3, '枪械', '近战压制。30 发弹匣，短点射省弹。'],
    ['巡防步枪', 545, 1, 2, 4, '枪械', '中距离连发。20 发弹匣，单发伤害 37。'],
    ['泵动霰弹枪', 430, 2, 2, 4, '枪械', '近距离同时射出六枚弹丸。'],
    ['半自动精确步枪', 810, 2, 3, 6, '枪械', '一枪 82 点伤害。长走廊里先发制人。'],
    ['陶瓷插板', 225, 3, 1, 4, '防具', '装入战术背心，抵挡 45 点伤害。'],
    ['止血敷料', 85, 22, 0, 1, '急救', '恢复 45 点生命。放在胸挂或口袋可快速取用。'],
    ['震撼弹', 140, 5, 1, 1, '投掷', '装进投掷袋，暂时震晕视野内的守卫。'],
    ['救援针剂', 265, 22, 2, 1, '急救', '恢复全部生命。放在胸挂或口袋可快速取用。'],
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
  // Each source assembly has its own set of service parts. IDs 0–24030 remain unchanged.
  const work=[
   ['港机','桥式吊车 门式起重机 塔吊 悬臂吊 浮吊 甲板吊 轨道吊 拖缆机 卷扬机 集装箱吊具 船台升降机 滚装桥 卸船机 连接栈桥 栈台 船闸 翻板门 运煤栈道 浮桥 输送架 螺旋梯 货梯 储罐平台 检修台 防撞墩 系泊架 潜水平台 管线架 雷达塔 钢桁桥','底座 节点板 拉杆 梁托 端板 加劲肋 固定耳 侧板 连接销 支撑架 预埋件'],
   ['舱室','驾驶室 轮机舱 冷藏库 货舱 电报室 宿舍 救护站 食堂 船员舱 集装箱仓 工具间 洗消间 车站 值班室 配电房 冷却站 检票口 候船厅 调度所 化验室 机修间 隔离舱 测绘站 风机房 哨所 灯塔 水文站 维修棚 转运库 消防站','防水板 密封条 防火板 龙骨 内衬 隔音毡 护墙板 地板 门框 扣条 排水槽'],
   ['机械','齿轮泵 叶片泵 高压泵 柴油机 冷却泵 润滑泵 转向机 绞车 水轮机 空压机 机油泵 锚机 卷缆机 分油机 起锚绞盘 风机 排污泵 淡水泵 电动机 吊机 涡轮机 增压器 升降机 制冷机 脱水机 牵引机 车床 砂轮机 传送机 粉碎机','轴承 联轴器 主轴 法兰 油封 垫圈 端盖 衬套 轴瓦 安装座 检修套件'],
   ['电控','短波电台 变频器 自动舵 测深仪 舰桥雷达 岸基雷达 定位仪 录音机 复印机 探照灯 航标灯 监控台 声呐 接收机 电罗经 发射台 卷帘门 充电柜 报警器 卫星电话 广播台 检票机 冷库电控箱 水泵控制柜 发电机组 继电保护柜 升降机控制柜 照明柜 风机控制柜 轨道信号机','电源板 保险管 继电器 插座 端子 开关 线束 整流器 控制板 指示灯 接线盒'],
   ['救护','甲板 机舱 船桥 救生艇 救援艇 货站 岸防站 野外 矿区 隧道 码头 车站 灯塔 仓库 护航船 医疗船 渔船 拖轮 通勤船 远洋船 冰区 山地 水上 救护车 值班室 训练场 船厂 临时营地 消防艇 直升机','急救包 无菌敷料包 绷带包 耗材箱 消毒包 医疗箱 应急夹板包 急救背囊 护理包 随身药盒 担架包'],
   ['作业','焊接 机修 吊装 搬运 甲板 巡线 井下 堆场 雨季 舱底 船坞 岸桥 工地 低温 冷库 高空 隧道 救援 叉车 电缆铺设 装卸 卸煤 探矿 钻井 铁路 户外 巡检 油田 消防 应急','手套 护目镜 面罩 防护服 作业靴 头盔 护膝 工装裤 反光背心 工具带 防护套'],
   ['养护','船壳 甲板 龙骨 货架 铁轨 钢桥 泊位 舱门 锚链 轮机 管路 钢缆 发电机 车床 绞盘 升降机 卷扬机 桥吊 龙门吊 叉车 牵引车 重卡 钢梯 滚筒 码头吊机 闸门 储罐 泵房 天线塔 护栏','清洗剂 底漆 面漆 除锈剂 防锈脂 保护蜡 修补漆 填缝胶 防水涂料 脱脂剂 密封剂'],
   ['仪表','温度 压力 流量 转速 绝缘 电流 电压 功率 振动 液位 盐度 浊度 水深 湿度 风速 风向 气压 照度 噪声 水温 油温 油压 距离 角度 位移 张力 载重 速度 高度 倾斜','传感器 记录仪 检测仪 表头 采集器 数据线 显示器 变送器 校准仪 接口模块 报警模块']
  ];
  const groups=work.map(([label,names,parts],f)=>{
   const pool=Array.from({length:30},(_,i)=>30*f+i);
   for(const [j,a] of names.split(' ').entries())for(const [b,c] of parts.split(' ').entries()){
    const [,unit,cell,kg,bid]=lines[f];
    pool.push(types.length);
    types.push({f,category:label,unit,cell,name:a+c,assembly:a,
     kg:Math.max(1,Math.round(kg*[.3,.7,.5,1.4,.8,.2,1.2,1.45,.6,.8,1.9][b])),
     bid:Math.round(bid*(.83+b*.109+(j%9)*.06))});
   }
   return pool;
  });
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
  // Build records on demand, keeping the mobile heap independent of catalogue size.
  const total=offset+types.length*100;
  goods.length=total;
  Object.setPrototypeOf(goods,new Proxy(Array.prototype,{
    get(target,key,receiver){
     if(typeof key!=='string'||!/^\d+$/.test(key)||+key<offset||+key>=total)return Reflect.get(target,key,receiver);
     const k=+key;
     const detail=article(k);Object.defineProperty(goods,key,{value:detail,writable:true,configurable:true,enumerable:true});return detail;
    },
    has(target,key){return typeof key==='string'&&/^\d+$/.test(key)&&+key>=offset&&+key<total||Reflect.has(target,key)}
  }));
  // The material family controls pack density. Tiny fittings and boxed medical
  // supplies have different package sizes even if their sale prices coincide.
  function parcel(t,units,make){
    let grams=t.kg*1000,ratio=[.44,1.86,.81,1.36,2.35,3.4,1.2,1.57][t.f];
    const n=t.name;
    for(const [pattern,mass,density] of [
      [/光耦|晶体管|保险丝|保险管|光纤接头|端子|指示灯|垫圈|垫片/,35,1.2],
      [/密封条|联接销|连接销|开关|接头|保险|轴瓦|油封|螺栓|继电器|开关|线束|传感器|灯泡/,160,.94],
      [/护目镜|敷料|敷贴|止血带|体温计|手套|纱布|胶带|绷带|口罩|药盒|眼罩|无菌棉/,90,2.4],
      [/冷敷袋|三角巾|夹板|滤芯|轴承|接线盒|控制板|电子|电源板|面罩|胶管|计时器/,380,1.5],
      [/护膝|工具带|救生衣|护肩|头盔|反光背心/,950,3.8],
      [/测距仪|万用表|热成像|罗盘|电流表|风速计|定位器|照相机/,530,1.85]
    ])if(pattern.test(n)){grams=mass;ratio=density;break}
    const g=Math.round(grams*units*(1+make*.04));
    return [g/1000,Math.max(10,Math.round(g*ratio/5)*5)];
  }
  function article(k){
    const { t, make, state, units, count } = spec(k);
    const [kg,ml]=parcel(t,units,make);
    return [
      t.name + ' · ' + standards[make] + states[state] + ' ×' + units,
      Math.round(t.bid * units * (1 + make * 0.26) * [0.46, 0.72, 1, 1.33, 1.85][state]),
      t.cell,
      Math.min(4, Math.floor((make + state) * 0.6)),
      kg,
      t.category,
      '拆解可得 ' + t.unit + ' ×' + count + '。',ml,
    ];
  }
  function roll(rnd, f, rare = false) {
    const pool=groups[f], id=pool[Math.floor(rnd()*pool.length)];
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
      '每级增加 10 点船体和 80 L 货舱。',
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
    if (p.run) {
      init(p.run,p);
      const rooms=p.run.rooms;
      for(let i=0;i<15;i++)if(rooms[i]&&!rooms[i].lower)rooms[i].rail??={x:rooms[i].flip?855:585,y:1108,name:'港区货运线'};
    }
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
  // 400 by 400, sixteen tiles. The legacy bay remains at the centre of tile zero.
  const width=400, count=width*width;
  const cells=[5,0,1,2,3,4,6,7,8,9,10,11,12,13,14,15];
  const address=(x,y)=>cells.indexOf(Math.floor(y/100)*4+Math.floor(x/100))*10000+(y%100)*100+x%100;
  const xy=id=>{const cell=cells[Math.floor(id/10000)];return [cell%4*100+id%100,Math.floor(cell/4)*100+Math.floor(id/100)%100]};
  const seaKey=(zone,id)=>id<10000?zone*10000+id:30045+zone*(count-10000)+id-10000;
  const seedOf=(sector,zone)=>Math.imul(1+seaKey(zone,sector),2654435761)>>>0;
  const code=id=>xy(id).map(v=>String(v).padStart(3,'0')).join('·');
  const areaName = (zone, id) => {
    if (id == null) return ['港口', '断桥航道', '北方封锁线'][zone];
    const a = seedOf(id, zone);
    return (
      ['沉钟', '铅灰', '遥火', '鸥尾', '暗礁', '花岗', '赤潮', '龙骨'][(a >>> 12) % 8] +
      ['列岛', '外堤', '滩', '水道', '浅湾', '群礁', '岬', '航路'][(a >>> 24) % 8] +
      ' ' +
      code(id)
    );
  };
  const key = (r, i) => (r.sector == null ? 30000 + r.zone * 15 + i : seaKey(r.zone,r.sector));
  const flagName = (n) => n>=30045?areaName(Math.floor((n-30045)/150000),(n-30045)%150000+10000):
    n >= 30000
      ? n < 30015
        ? C.sites[n - 30000]?.name
        : areaName(Math.floor((n - 30000) / 15), null) + ' · ' + (((n - 30000) % 15) + 1) + ' 号站'
      : areaName(Math.floor(n / 10000), n % 10000);
  const supplies=[
   ['损管','堵漏木楔 舱壁补片 堵漏带 快固胶 补焊条 水密封条 钢板补丁 排水组件 复合补板 速凝补片 船壳抢修箱',16,i=>'修复船体 '+(12+i*4)+' 点。'],
   ['防护','防割背心 战术腰封 护肩片 防护胸挂 防刺背心 软质护板 纤维护板 钢制插板 芳纶内衬 复合护板 防弹背心',3,i=>'补充 '+(10+i*4)+' 点护甲，上限 60。'],
   ['急救','止血棉 弹力绷带 冰敷包 无菌敷料 创伤贴 止血敷料 应急绷带 外伤包 外勤急救包 医护背包 急救站药箱',22,i=>'恢复 '+(10+i*6)+' 点生命。'],
   ['侦察','定位浮标 监听浮标 海面探测器 应急信标 数字接收机 船用示位器 信号中继器 热成像探头 岸防天线 搜索雷达 远程雷达',13,i=>'标出海上敌船 '+(12+i*6)+' 秒。'],
   ['动力','应急燃料 备用油壶 油料罐 机动油箱 密封油袋 备用燃料桶 辅助油箱 舰用燃料箱 软体储油囊 甲板油罐 长航程副油箱',14,i=>'航速提高两成，持续 '+(10+i*3)+' 秒。'],
   ['弹药','手枪备用弹匣 手枪弹袋 短枪弹盒 步枪备用弹匣 巡逻弹袋 步枪弹盒 霰弹袋 霰弹腰带 霰弹盒 精确射击弹袋 射手弹箱',15,i=>'补充'+((i===3||i===5)?'当前步枪':arms[[0,0,1,2,1,2,3,3,3,4,4][i]][0])+'备弹 '+[12,24,30,20,45,40,6,10,18,8,16][i]+' 发。'],
   ['烟幕','发烟筒 应急烟罐 白烟罐 船用发烟盒 遮蔽罐 海事发烟筒 漂浮烟幕罐 烟幕补充包 远洋烟幕盒 烟幕储备箱 甲板烟幕组',5,i=>'补充 '+(1+Math.floor(i/4))+' 次烟幕。'],
   ['照明','手摇灯 检修灯 船员头灯 矿灯 坞内手灯 高亮手电 潜水灯 应急照明器 防爆工作灯 远射探灯 舱内泛光灯',18,i=>'本次行动提高照明，亮度 '+(i+1)+' 级。']
  ];
  const equipment=k=>Number.isInteger(k)&&k>=total&&k<total+88;
  for(const [f,[kind,names,cell,note]] of supplies.entries()){
   names.split(' ').forEach((name,i)=>goods.push([name,110+i*49+f*5,cell,Math.floor(i/3),1+Math.floor(i/3),kind,note(i)]));
  }
  // Append after every V6 ID. The sparse catalogue and old save addresses stay fixed.
  const ak=goods.push(['AK-47',435,1,2,4,'枪械','30 发 · 威力高，连续射击上跳明显。'])-1;
  const m4=goods.push(['M4A1',495,1,2,3,'枪械','30 发 · 射速快，后坐较轻。'])-1;
  // g, mL. Mass excludes rounds, which are counted from the live weapon state.
  const sizes=[
    [12600,6700],[185,140],[23200,12600],[1000,110],[114000,126000],[175000,190000],[320,240],
    [31000,25200],[45,65],[46000,34400],[23000,25800],[96000,140000],[5600,6400],[940,1250],
    [18400,32000],[70,90],[15,10],[3250,8200],[12500,850],[850,1170],[95000,71000],[6300,9200],[2200,3700],
    [2380,3600],[3700,5900],[3410,5750],[4860,8100],[2600,1350],[95,190],[360,310],[65,105]
  ];
  const deviceMass=[
    [420,1240,310,200,460,310,2300,4750,1620,1370,6900],
    [1300,620,510,940,1850,640,820,2980,710,2450,4350],
    [55,110,220,95,45,125,160,350,740,2400,4500],
    [970,1310,1920,380,490,1270,2950,1460,5600,12500,24800],
    [1730,2920,4260,6580,7250,9300,12500,16200,18600,22900,36200],
    [235,338,430,491,643,780,279,485,795,271,540],
    [350,430,550,850,760,480,870,1280,2300,4700,6700],
    [550,620,165,330,525,360,295,905,680,1350,3120]
  ];
  for(const [f,row] of deviceMass.entries())for(const grams of row)
    sizes.push([grams,Math.round(grams*[1.14,1.65,2.16,1.68,1.27,.82,1.08,1.34][f]/5)*5]);
  sizes.push([3800,6100],[2970,5100]);
  sizes.forEach(([g,ml],i)=>{const k=i<offset?i:total+i-offset;goods[k][4]=g/1000;goods[k][7]=ml});
  const weaponIds=[null,23,24,25,26,ak,m4];
  const armIndex=k=>k===ak?5:k===m4?6:Number.isInteger(k)&&k>=23&&k<=26?k-22:0;
  const outfit=[ak,m4,...field.map((_,i)=>core+i)];
  function ammoSupply(k,active){
   if(!equipment(k)||Math.floor((k-total)/11)!==5)return null;
   const j=(k-total)%11;
   const a=(j===3||j===5)&&active>=5?active:[0,0,1,2,1,2,3,3,3,4,4][j];
   return {a,n:[12,24,30,20,45,40,6,10,18,8,16][j]};
  }
  function activate(r,index){
   const id=r.cargo[index]-total,j=id%11,k=Math.floor(id/11),m=r.marine;
   if(!equipment(id+total))return '未找到装备';
   if(r.foot!=null&&[0,3,4,6].includes(k))return '返回船上后使用。';
   if(k===0){if(r.hp>=r.max)return '船体完好。';r.hp=Math.min(r.max,r.hp+12+j*4);}
   if(k===1){
    if(m.armor>=60)return '护甲已满。';
    m.plateMass=(m.armor?(m.plateMass||2600):0)+Math.round(goods[r.cargo[index]][4]*1000);
    m.armor=Math.min(60,m.armor+10+j*4);
   }
   if(k===2){if(m.hp>=m.max)return '生命已满。';m.hp=Math.min(m.max,m.hp+10+j*6);}
   if(k===3)r.scan+=12+j*6;
   if(k===4)r.diesel+=10+j*3;
   if(k===5){const {a,n}=ammoSupply(id+total,m.weapon);ammo(m).reserve[a]+=n;}
   if(k===6)r.smoke+=1+Math.floor(j/4);
   if(k===7){if((r.lightLevel||0)>j)return '已经装有同级或更亮的灯。';r.lamp=true;r.lightLevel=j+1;}
   r.bins?.splice(index,1);r.cargo.splice(index,1);return '';
  }
  const packable=k=>outfit.includes(k)||equipment(k)||C.usable.includes(k)||k===16||(k>=core&&k<offset);
  const device=(rand,f,level=0)=>total+11*f+Math.min(10,Math.floor(rand()*7)+level);
  const delivery=p=>{const n=p.jobs||0;return {family:[0,2,4,3,1,6,5,7][n%8],quota:1+Math.min(3,Math.floor(n/8)),bounty:350+Math.min(1000,n*55)}};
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
    const g = r.cargo.find(armIndex);
    if (g) use(r, r.cargo.indexOf(g));
  }
  // A weapon keeps its own rounds when stowed. Re-equipping cannot mint a new magazine.
  function ammo(m){
    if(!m.rounds)m.rounds={reserve:[36,45,32,10,12],chambers:[12,30,20,6,8]};
    for(let i=5;i<arms.length;i++){
      m.rounds.reserve[i]??=45;
      m.rounds.chambers[i]??=arms[i][3];
    }
    return m.rounds;
  }
  function equip(m,id){
    const b=ammo(m);b.chambers[m.weapon]=m.mag;
    m.weapon=id;m.mag=b.chambers[id];m.reload=0;m.kick=0;m.wait=.4;
  }
  function use(r, i) {
    const k = r.cargo[i],
      m = r.marine;
    if (!outfit.includes(k)) return '不能在岸上使用。';
    if (armIndex(k)) {
      if (m.weapon === armIndex(k)) return '正在使用这把枪。';
      if (m.weapon) r.cargo[i] = weaponIds[m.weapon];
      else {r.cargo.splice(i, 1);r.bins?.splice(i,1)}
      equip(m,armIndex(k));
      return '';
    }
    if (k === 27) {
      if (m.armor >= 45) return '护甲完好。';
      m.armor = 45;m.plateMass=2600;
    }
    if (k === 28 || k === 30) {
      if (m.hp === m.max) return '生命已满。';
      m.hp = Math.min(m.max, m.hp + (k === 28 ? 45 : 200));
    }
    if (k === 29) m.flash++;
    r.cargo.splice(i, 1);r.bins?.splice(i,1);
    return '';
  }
  function returnHome(p, r) {
    if (r.marine.weapon) r.cargo.push(weaponIds[r.marine.weapon]);
    const fresh = r.claims.filter((n) => !p.flags.includes(n));
    p.flags.push(...fresh);
    // Garrison income is earned on successful returns. There is no real-time idle wallet.
    const income = Math.min(12, p.flags.length);
    for (let i = 0; i < income; i++) p.stock[(p.wins + i) % 8]++;
    const newStops=[...new Set(r.manifests||[])].filter(id=>!(p.stations||[]).includes(id));
    p.stations=[...new Set([...(p.stations||[]),...newStops])];
    const job=delivery(p);
    const accepted=r.cargo.filter(k=>spec(k)?.t.f===job.family).length>=job.quota;
    if(accepted)p.jobs=(p.jobs||0)+1;
    const bonus=(accepted?job.bounty:0)+newStops.length*480;
    p.cash+=bonus;
    return {fresh,income,bonus,accepted,newStops};
  }
  return {
    core,
    field,device,equipment,total,supplies,activate,delivery,
    arms, ammo, ammoSupply, equip, armIndex, weaponIds, outfit, ak, m4, goodsMass:k=>goods[k][4],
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
    seedOf, address,xy,seaKey,width,count,groups,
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
