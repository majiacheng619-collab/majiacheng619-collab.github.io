'use strict';
const $ = (id) => document.getElementById(id);
const T = Tide;
const SAVE = 'cat-harbor-v1';
const panel = $('panel');
const fmt = (n) => n.toLocaleString('en-US');
const short = (n) => (n < 10000 ? fmt(n) : (n / 10000).toFixed(1) + '万');
const icon = (i) => '<i aria-hidden="true" class="icon i' + i + '"></i>';
const hero = (i, stars = s.voyage.stars[i]) =>
  '<i aria-hidden="true" class="sprite ' + (stars ? 'stars ' : '') + 'h' + i + '"></i>';
const crewName = (i) => (s.voyage.stars[i] ? Voyage.costumeNames[i] : T.crew[i][0]);
const castText = (value) =>
  T.crew.reduce((text, [name], id) => text.replaceAll(name, crewName(id)), value);
const sea = (i) => '<i aria-hidden="true" class="sprite sea h' + i + '"></i>';
const svg = (path) =>
  '<svg viewBox="0 0 32 32" aria-hidden="true">' +
  path
    .split('|')
    .map((d) => '<path d="' + d + '"/>')
    .join('') +
  '</svg>';
const right = svg('M12 7l9 9-9 9');
const btn = (action, label, cls = 'gold', disabled = false) =>
  '<button class="' +
  cls +
  '" data-do="' +
  action +
  '" ' +
  (disabled ? 'disabled' : '') +
  '>' +
  label +
  '</button>';
const money = (r, sign = '') =>
  '<span class="money">' +
  r.map((n, i) => (n ? '<span>' + icon(i) + sign + fmt(n) + '</span>' : '')).join('') +
  '</span>';
const dayKey = () => new Date().toDateString();
let storageOK = true;
function load() {
  try {
    const obj = JSON.parse(localStorage.getItem(SAVE));
    if (validSave(obj)) return obj;
  } catch {
    storageOK = false;
  }
  return T.newGame();
}
let s = Voyage.restore(load());
s.bay = Bay.profile(s.bay);
function save() {
  try {
    localStorage.setItem(SAVE, JSON.stringify(s));
  } catch {
    storageOK = false;
  }
}
function update() {
  save();
  renderHud();
}

// Small synthesized water chimes and an optional, quiet pentatonic melody.
let audio,
  beat = 0;
function wake() {
  if (!(s.sound || s.music) || !window.AudioContext) return;
  audio ||= new AudioContext();
  if (audio.state === 'suspended') audio.resume().catch(() => {});
}
function note(f, d = 0.17, t = 0, v = 0.065) {
  if (!audio || document.hidden) return;
  const a = audio.currentTime + t,
    osc = audio.createOscillator(),
    g = audio.createGain();
  osc.frequency.value = f;
  g.gain.setValueAtTime(0.0001, a);
  g.gain.exponentialRampToValueAtTime(v, a + 0.018);
  g.gain.exponentialRampToValueAtTime(0.0001, a + d);
  osc.connect(g);
  g.connect(audio.destination);
  osc.start(a);
  osc.stop(a + d + 0.02);
}
function chime() {
  if (s.sound) [523, 659, 784, 1047].forEach((v, i) => note(v, 0.32, i * 0.073));
}
setInterval(() => {
  if (!s.music || document.hidden || !audio) return;
  const tune = [659, 784, 880, 0, 784, 587, 523, 0, 440, 523, 659, 784, 587, 0, 523, 0];
  const key = tune[beat % 16];
  if (key) note(key, 1.35, 0, 0.026);
  if (!(beat % 4)) note([131, 196, 165, 147][(beat / 4) % 4], 2.4, 0, 0.038);
  beat++;
}, 440);

let toastTimer;
function toast(html) {
  const el = $('toast');
  el.innerHTML = html;
  if (el.showPopover) {
    el.hidePopover();
    el.showPopover();
  }
  el.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.hidePopover?.();
    el.classList.remove('visible');
  }, 2200);
}
function reward(r, title = '获得物资') {
  chime();
  toast(title + money(r, '+'));
}
const coords = [
  [65.8, 43.5, 66.8, 24.1],
  [32.5, 70.7, 27.3, 52.7],
  [32, 44.8, 31, 23.9],
  [49, 58.5],
  [68.5, 70.8],
];
$('sites').innerHTML = coords
  .map(
    ([x, y, bx, by], i) =>
      '<button class="site site' +
      i +
      '" data-do="house ' +
      i +
      '" style="left:' +
      x +
      '%;top:' +
      y +
      '%"><span class="tag" id="label' +
      i +
      '"></span></button>' +
      (bx
        ? '<button id="crop' +
          i +
          '" class="produce produce' +
          i +
          '" data-do="crop ' +
          i +
          '" style="left:' +
          bx +
          '%;top:' +
          by +
          '%"><span class="bubble">' +
          icon(i) +
          '</span></button>'
        : ''),
  )
  .join('');
$('stocks').innerHTML = T.res
  .map(
    (name, i) =>
      '<button class="stock" data-do="shop ' +
      i +
      '" id="resource' +
      i +
      '">' +
      icon(i) +
      '<span></span><b class="plus"></b></button>',
  )
  .join('');
$('drift').innerHTML =
  '<button id="chest" class="floating" aria-label="打捞宝箱" data-do="chest">' +
  sea(3) +
  '<span class="glint"></span></button><button class="floating bottle" id="bottle" aria-label="漂流瓶" data-do="bottle">' +
  sea(4) +
  '<span class="glint"></span></button>';
for (let i = 0; i < 100; i++) {
  const x = Math.random() * 100,
    y = Math.random() * 100;
  if (x > 24 && x < 76 && y > 23 && y < 73) continue;
  const size = 0.45 + Math.random() * 1.1 + 'rem';
  $('water').insertAdjacentHTML(
    'beforeend',
    '<i class="glint" style="left:' +
      x +
      '%;top:' +
      y +
      '%;width:' +
      size +
      ';height:' +
      size +
      ';animation-delay:-' +
      Math.random() * 4 +
      's"></i>',
  );
}
let zoomed = false,
  px = 0,
  py = 0;
function camera() {
  const w = $('harbor').clientWidth,
    h = $('harbor').clientHeight;
  const phone = w <= 700 && h > w * 1.15;
  const wide = w / h > 2;
  const width = zoomed
    ? Math.max(w * 1.4, Math.min(w * 3, h * 2.45))
    : phone
      ? Math.min(w * 1.89, h * 1.24)
      : Math.max(w, Math.min(w * 1.64, 1.855 * h));
  const center = phone ? 0.535 * h : 0.52 * h;
  const clamp = (v, m) => Math.max(-m, Math.min(v, m));
  px = clamp(px, zoomed ? Math.max(0, (width * 0.72 - w) / 2 + w * 0.14) : 0);
  py = clamp(py, zoomed ? Math.max(0, (width * 0.47 - h) / 2 + h * 0.22) : 0);
  const world = $('world');
  world.style.setProperty('--w', width + 'px');
  world.style.left = w / 2 + px + 'px';
  world.style.top = center + py + 'px';
  world.style.cursor = zoomed ? 'grab' : 'default';
  $('zoom').innerHTML = svg(
    'M21 21l7 7|M24 14a10 10 0 1 1-20 0 10 10 0 1 1 20 0|M9 14h10' + (zoomed ? '' : '|M14 9v10'),
  );
  $('zoom').setAttribute('aria-label', zoomed ? '恢复视野' : '放大海岛');
  const narrow = phone || w / h < 1.15;
  $('chest').style.cssText =
    'left:' + (narrow ? 12 : wide ? 18 : w / h < 1.45 ? 8 : 13.2) + '%;top:' + (narrow ? 75 : 56) + '%';
  $('bottle').style.cssText =
    'left:' + (narrow ? 88 : w / h < 1.45 ? 92 : 85) + '%;top:' + (narrow ? 74 : 68) + '%';
  $('drift').hidden = zoomed || (wide && h < 450);
  $('harbor').classList.toggle('closer', zoomed);
}
let drag = null,
  skipClick = false;
$('world').addEventListener('pointerdown', (e) => {
  if (!zoomed) return;
  drag = { x: e.clientX, y: e.clientY, px, py };
  skipClick = false;
});
window.addEventListener('pointermove', (e) => {
  if (!drag) return;
  const dx = e.clientX - drag.x,
    dy = e.clientY - drag.y;
  if (Math.hypot(dx, dy) > 6) skipClick = true;
  if (skipClick) {
    px = drag.px + dx;
    py = drag.py + dy;
    camera();
  }
});
function release() {
  drag = null;
  setTimeout(() => (skipClick = false), 0);
}
window.addEventListener('pointerup', release);
window.addEventListener('pointercancel', release);
window.addEventListener('resize', camera);
function renderHud() {
  $('nickname').textContent = s.name;
  document.querySelector('.portrait .sprite').classList.toggle('stars', s.voyage.stars[0]);
  $('lv').textContent = 'Lv.' + T.playerLevel(s);
  $('power').textContent = '战力 ' + fmt(T.power(s));
  $('xp').style.width = (s.exp % 100) + '%';
  s.stock.forEach((n, i) => {
    $('resource' + i).querySelector('span').textContent = short(n);
    $('resource' + i).setAttribute('aria-label', T.res[i] + ' ' + n + '，获取更多');
  });
  T.buildings.forEach(([name], i) => {
    $('label' + i).innerHTML =
      name +
      '<em>Lv.' +
      s.level[i] +
      '</em>' +
      (i === 3 && s.quest === 0 && s.level[3] === 1 ? svg('M16 1 31 18h-8v12H9V18H1Z') : '');
    if (i < 3) {
      $('crop' + i).hidden = !s.idle[i];
      $('crop' + i).setAttribute('aria-label', '收取' + s.idle[i] + T.res[i]);
    }
  });
  const q = T.quests[s.quest],
    ready = q && T.done(s, q);
  $('mission').innerHTML =
    '<strong>' +
    (q ? (ready ? '领取奖励' : '主线任务') : '无尽潮汐') +
    '</strong><span>' +
    (q ? castText(q[0]) : '挑战第 ' + (s.best + 1) + ' 浪') +
    '</span>' +
    right;
  $('mission').classList.toggle('ready', !!ready);
  $('mission').dataset.do = q ? (ready ? 'claim' : q[3]) : 'sail';
  $('mission').setAttribute('aria-label', $('mission').textContent);
  $('tasks').classList.toggle(
    'dot',
    ready || T.medals.some((m, i) => !s.medals.includes(i) && T.done(s, m)),
  );
  $('daily').classList.toggle('dot', s.daily !== dayKey());
  $('letter').classList.toggle('dot', s.mail);
  $('volume').innerHTML = svg(
    'M4 12h6l7-6v20l-7-6H4Z|' + (s.sound ? 'M21 12q4 4 0 8|M25 8q8 8 0 16' : 'M22 12l7 8|M29 12l-7 8'),
  );
  $('volume').setAttribute('aria-label', s.sound ? '关闭音效' : '开启音效');
  $('gather').disabled = !s.idle.some(Boolean);
  $('chest').hidden = Date.now() < s.chest;
  $('bottle').hidden = Date.now() < s.bottle;
}
T.tick(s);
camera();
update();

/* Menus are stateless views. Actions re-check resources at the time of purchase. */
const row = (picture, title, desc, tail = '') =>
  '<div class="row">' +
  picture +
  '<span><strong>' +
  title +
  '</strong><small>' +
  desc +
  '</small></span>' +
  tail +
  '</div>';
const actions = (...items) => '<div class="toolsrow">' + items.join('') + '</div>';
const banner = (pic, mini = false) =>
  '<div class="banner' + (mini ? ' mini' : '') + '">' + pic + '</div>';
const card = (content) => '<div class="box">' + content + '</div>';
const picture = (i) => '<i class="portrait-item place' + i + '"></i>';
const pos = (id) => s.team.indexOf(id);
function job(i) {
  const at = s.assigned.indexOf(i);
  return pos(i) > -1 ? T.roles[pos(i)] : at > -1 ? T.buildings[at][0] : '待命';
}
function effect(i, obj = s) {
  return i < 3
    ? '每分钟 ' + T.rate(obj, i) * 6 + ' ' + T.res[i]
    : i === 3
      ? '全队攻击 +' + (obj.level[3] - 1) * 8 + '%'
      : '照亮前 ' + obj.level[4] * 3 + ' 座岛';
}
function blocked(i) {
  return i !== 3 && s.level[i] >= s.level[3];
}
function buildPage() {
  return [
    '家园建造',
    '<div class="counter">' +
      money(s.stock.slice(0, 2)) +
      '</div>' +
      [3, 0, 1, 2, 4]
        .map((i) =>
          btn(
            'house ' + i,
            picture(i) +
              '<span><strong>' +
              T.buildings[i][0] +
              '　Lv.' +
              s.level[i] +
              '</strong><small>' +
              effect(i) +
              '</small></span><small>' +
              (s.level[i] === T.limit[i] ? '满级' : blocked(i) ? '待扩建' : '可升级') +
              '</small>' +
              right,
            'row',
          ),
        )
        .join('') +
      actions(btn('dockyard', icon(6) + '船坞改装', 'aqua')) +
      '<p>先升级船长室，再扩建其他建筑。</p>',
  ];
}
const fittingName = () => T.fittings[s.fitting]?.[0] || '未安装';
function yardPage() {
  return [
    '船坞改装',
    '<div class="counter">持有 ' +
      money([s.stock[0]]) +
      '</div>' +
      '<p>每次出海可装一件配件。建好后可以免费切换。</p>' +
      T.fittings
        .map(([name, pic, cost, desc], i) => {
          const built = s.built.includes(i);
          return card(
            '<div class="line">' +
              icon(pic) +
              '<b>' +
              name +
              '</b></div><p>' +
              desc +
              '</p>' +
              btn(
                'equip ' + i,
                s.fitting === i ? '已装备' : built ? '装备' : '建造并装备 ' + money([cost]),
                built ? 'aqua' : 'gold',
                s.fitting === i,
              ),
          );
        })
        .join(''),
  ];
}
function housePage(i) {
  const [name, desc] = T.buildings[i],
    lv = s.level[i],
    full = lv === T.limit[i],
    worker = s.assigned[i];
  const next = { ...s, level: [...s.level] };
  next.level[i]++;
  const cost = T.buildCost(s, i);
  let extra = '';
  if (i < 3)
    extra =
      row(
        icon(i),
        '待收取 ' + fmt(s.idle[i]),
        '最多储存 2 小时',
        btn('crop ' + i, '收取', 'aqua', !s.idle[i]),
      ) +
      row(
        worker === -1 ? icon(4) : hero(worker),
        '驻守 · ' + (worker === -1 ? '空闲' : crewName(worker)),
        '产量提高 ' + (worker === -1 ? '至少 50%' : 50 + 5 * (s.training[worker] - 1) + '%'),
        btn('staff ' + i, '安排', 'light'),
      );
  if (i === 4) extra = btn('map', '查看海图', 'aqua');
  return [
    name + ' · Lv.' + lv,
    '<div class="detail">' +
      picture(i) +
      '<div>' +
      desc +
      '<h3>' +
      effect(i) +
      '</h3></div></div>' +
      card(
        full
          ? '<h3>已达最高等级</h3>'
          : '<h3>升至 Lv.' +
              (lv + 1) +
              '　' +
              effect(i, next) +
              '</h3>' +
              (blocked(i)
                ? actions(btn('house 3', '先升级船长室'))
                : '<p>持有 ' +
                  money(s.stock.slice(0, cost[1] ? 2 : 1)) +
                  '</p>' +
                  actions(btn('upgrade ' + i, '升级 ' + money(cost)))),
      ) +
      extra,
  ];
}
function staffPage(i) {
  const workers = s.training.map((n, id) => id).filter((id) => s.training[id] && pos(id) === -1);
  return [
    '安排驻守',
    '<p>留在家园的伙伴可提高产量。等级越高，加成越多。</p>' +
      (workers.length
        ? workers
            .map((id) =>
              row(
                hero(id),
                crewName(id) + ' · Lv.' + s.training[id],
                job(id) + '　产量 +' + (50 + 5 * (s.training[id] - 1)) + '%',
                s.assigned[i] === id
                  ? btn('assign ' + i + ' -1', '撤回', 'light')
                  : btn('assign ' + i + ' ' + id, '驻守'),
              ),
            )
            .join('')
        : banner(hero(3)) +
          '<p>伙伴都在船上。通关第 2 岛救出瞭望手，即可安排驻守。</p>' +
          btn('sail', '前往出航')),
  ];
}
function formation(action = 'hero', pick) {
  return (
    '<div class="positions">' +
    s.team
      .map((id, j) =>
        btn(
          action === 'swap' ? (pick == null ? 'lineup ' + id : 'swap ' + pick + ' ' + j) : 'hero ' + id,
          hero(id) +
            '<b>' +
            T.roles[j] +
            ' · ' +
            crewName(id) +
            '</b><small>Lv.' +
            s.training[id] +
            '</small>',
          'position',
        ),
      )
      .join('') +
    '</div>'
  );
}
function teamPage() {
  return [
    '伙伴编队',
    '<div class="counter">' +
      icon(14) +
      '船队战力 ' +
      fmt(T.power(s)) +
      '</div>' +
      '<p>通常由前排承受伤害。点选伙伴可训练或调换站位。</p>' +
      '<div class="cards">' +
      T.crew
        .map(([name, role], id) =>
          btn(
            'hero ' + id,
            hero(id) +
              '<strong>' +
              crewName(id) +
              ' · ' +
              role +
              '</strong><small>' +
              (s.training[id] ? job(id) : '第 ' + T.rescue[id] + ' 岛救援') +
              '</small>' +
              (s.training[id] ? '<sup>Lv.' + s.training[id] + '</sup>' : ''),
            'card ' + (!s.training[id] ? 'locked' : pos(id) > -1 ? 'taken' : ''),
          ),
        )
        .join('') +
      '</div>' +
      actions(btn('wardrobe', '星海装扮', 'light'), btn('presets', '编队预设', 'light')) +
      actions(btn('lineup', '调整站位', 'aqua'), btn('sail', icon(6) + '出航')),
  ];
}
function lineupPage(pick) {
  return [
    '调整站位',
    '<p>' +
      (pick == null ? '先选伙伴，再选目标位置。' : '将 ' + crewName(pick) + ' 调至哪个位置？') +
      '</p>' +
      formation('swap', pick) +
      '<div class="cards">' +
      s.training
        .map((l, id) =>
          l
            ? btn(
                'lineup ' + id,
                hero(id) + crewName(id) + '<small>' + job(id) + '</small>',
                'card' + (id === pick ? ' taken' : ''),
              )
            : '',
        )
        .join('') +
      '</div>' +
      '<p>调入已驻守的伙伴会解除驻守。</p>' +
      btn('presets', '编队预设', 'light'),
  ];
}
function heroPage(id) {
  const [name, role, , , skill] = T.crew[id],
    h = T.stats(s, id),
    lv = s.training[id];
  const badges =
    '<div class="badges"><span>生命 ' +
    h.hp +
    '</span><span>攻击 ' +
    h.atk +
    '</span><span>' +
    (lv ? job(id) : '待救援') +
    '</span></div>';
  return [
    crewName(id) + ' · ' + role,
    banner(hero(id)) +
      badges +
      card(skill) +
      btn(
        'style ' + id + ' ' + Number(!s.voyage.stars[id]),
        '切换为' + (s.voyage.stars[id] ? name : Voyage.costumeNames[id]),
        'fitting',
      ) +
      (!lv
        ? '<p>通关第 ' +
          T.rescue[id] +
          ' 岛「' +
          T.routeName(T.rescue[id]) +
          '」即可加入。</p>' +
          btn('map', '查看海图')
        : '<h3>Lv.' +
          lv +
          '　' +
          (lv === 12 ? '训练完成' : '持有 ' + money([0, s.stock[1]])) +
          '</h3>' +
          actions(
            btn('lineup ' + id, '调整站位', 'aqua'),
            lv < 12 ? btn('train ' + id, '训练 ' + money([0, T.food(s, id)])) : '',
          ) +
          (pos(id) < 0 ? actions(btn('build', '前往建筑安排驻守', 'light')) : '')),
  ];
}

const deals = [
  [[500], [0, 0, 0, 20]],
  [
    [0, 400],
    [0, 0, 0, 20],
  ],
  [
    [0, 0, 200],
    [0, 0, 0, 15],
  ],
  [[220], [0, 160]],
  [[0, 150], [200]],
  [[0, 0, 90], [110]],
];
const parcels = [
  [180, 140, 80],
  [350, 240, 0, 10],
  [200, 300, 100],
  [280, 140, 0, 15],
  [500, 320, 80],
  [400, 500, 100],
  [800, 600, 220, 40],
];
const letterGift = [300, 260, 120, 30];
function shopPage(focus) {
  const list = deals
    .map(([gain, cost], i) => ({ gain, cost, i }))
    .sort((a, b) => Number(!!b.gain[focus]) - Number(!!a.gain[focus]))
    .map(({ gain, cost, i }) =>
      row(
        icon(gain.findIndex(Boolean)),
        money(gain),
        i < 3 ? '钻石兑换' : '以物易物',
        btn('trade ' + i, money(cost)),
      ),
    );
  return [
    '海岛集市',
    '<div class="counter">' +
      money(s.stock) +
      '</div>' +
      (focus === 3
        ? card('完成任务、签到或打败海怪即可获得钻石。' + actions(btn('quests', '查看任务', 'aqua')))
        : '') +
      list.join(''),
  ];
}
function bagPage() {
  return [
    '物资背包',
    T.res
      .map((name, i) =>
        row(
          icon(i),
          name + '　' + fmt(s.stock[i]),
          ['升级家园建筑', '训练伙伴与扩建船长室', '出航补给', '在集市兑换物资'][i],
          btn('shop ' + i, '兑换', 'light'),
        ),
      )
      .join('') +
      '<h3>生产中的物资</h3><p>每 10 秒产出，离线最多累积 2 小时。</p>' +
      money(s.idle) +
      actions(btn('gather', '一键收取', 'gold', !s.idle.some(Boolean))),
  ];
}
function dailyPage() {
  const day = s.days % 7,
    got = s.daily === dayKey(),
    current = got ? (s.days - 1) % 7 : day;
  return [
    '每日签到',
    banner(icon(10), true) +
      '<h2>第 ' +
      (current + 1) +
      ' 天补给</h2>' +
      money(parcels[current]) +
      '<div class="week">' +
      parcels
        .map(
          (r, i) =>
            '<span class="' +
            (i === current ? 'today' : '') +
            '">' +
            icon(i === 6 ? 9 : r[3] ? 3 : 10) +
            (i < current || (i === current && got) ? '已领' : i + 1 + '天') +
            '</span>',
        )
        .join('') +
      '</div>' +
      '<p>每天领一次，累计七天后开启新一轮。</p>' +
      btn('check', got ? '今日已签到' : '领取补给', 'gold', got),
  ];
}
function mailPage() {
  return [
    '船长信箱',
    banner(icon(12), true) +
      '<h2>欢迎来到狂疯水世界</h2>' +
      '<p>船长，我们在猫爪群岛等你！先升级船长室，收好屋顶气泡里的物资，再带上舵手和医生一起出海。别忘了打捞海里的宝箱和漂流瓶。</p>' +
      card(money(letterGift)) +
      btn('accept', s.mail ? '领取见面礼' : '已领取', 'gold', !s.mail),
  ];
}
function questsPage() {
  function item(q, i) {
    const complete = i >= 0 && s.medals.includes(i),
      done = T.done(s, q);
    return row(
      '',
      castText(q[0]) + '　' + Math.min(q[1](s), q[2]) + '/' + q[2],
      money(q[4]),
      btn(
        done ? 'claim ' + i : q[3],
        complete ? '已领' : done ? '领取' : '前往',
        done ? 'gold' : 'aqua',
        complete,
      ),
    );
  }
  return [
    '航海任务',
    '<h3>主线任务</h3>' +
      (T.quests[s.quest] ? item(T.quests[s.quest], -1) : card('主线全部完成，向无尽潮汐进发！')) +
      '<h3>航海成就</h3>' +
      T.medals.map(item).join(''),
  ];
}
const events = [
  [
    '海上的求助',
    '一艘小船搁浅了，栗子想去帮忙。',
    '送去木材',
    [120],
    [0, 250, 0, 12],
    '带回渔获',
    [0, 100, 40],
  ],
  [
    '漂流食谱',
    '薄荷找到了古老的风干鱼食谱，附近的商船正高价收购。',
    '制作鱼干',
    [0, 140],
    [320, 0, 0, 15],
    '收下食谱',
    [90, 80],
  ],
  [
    '深蓝坐标',
    '瓶里藏着海底泉眼的坐标。要分一队伙伴去探索吗？',
    '探索泉眼',
    [0, 0, 55],
    [150, 0, 220, 10],
    '收集雨水',
    [0, 0, 85],
  ],
];
function bottlePage() {
  const [title, desc, a, cost, r, b, r2] = events[s.event];
  return [
    title,
    banner(sea(4), true) +
      '<p>' +
      castText(desc) +
      '</p>' +
      card(money(r, '+') + actions(btn('choose 1', a + money(cost)))) +
      card(money(r2, '+') + actions(btn('choose 0', b, 'aqua'))),
  ];
}
function profilePage() {
  return [
    '船长档案',
    banner(hero(0)) +
      '<h2>Lv.' +
      T.playerLevel(s) +
      '　经验 ' +
      (s.exp % 100) +
      '/100</h2>' +
      '<div class="line"><input id="rename" maxlength="8" aria-label="船长名字">' +
      btn('rename', '改名', 'aqua') +
      '</div>' +
      card('航线进度　' + s.cleared + '/12　　胜利　' + s.wins + ' 场') +
      '<p>升级建筑、训练伙伴、完成任务和出航获胜都能积累经验。</p>',
  ];
}
function settingsPage() {
  return [
    '设置',
    '<h2>狂疯水世界 · 猫爪群岛</h2>' +
      row(
        '',
        '游戏音效',
        '收取、升级与战斗提示',
        btn('sound', s.sound ? '已开启' : '已关闭', s.sound ? 'aqua' : 'light'),
      ) +
      row(
        '',
        '背景音乐',
        '轻快的海岛旋律',
        btn('music', s.music ? '已开启' : '已关闭', s.music ? 'aqua' : 'light'),
      ) +
      '<p>' +
      (storageOK
        ? '进度自动保存在当前浏览器。换设备或清理浏览数据前，请导出存档。'
        : '无法自动保存，请手动导出存档。') +
      '</p>' +
      actions(btn('export', '导出存档', 'light'), btn('import', '导入存档', 'light')) +
      '<input id="file" type="file" accept=".json,application/json" hidden>' +
      actions(btn('help', '玩法说明'),btn('introReplay', '重看序章','light')) +
      (location.pathname.startsWith('/water-world/')
        ? '<a class="home-link" download href="WaterWorld.zip">下载离线版</a>' +
          '<a class="home-link" href="../">返回马嘉程的主页</a>'
        : ''),
  ];
}
function helpPage() {
  return [
    '航海手册',
    row(icon(8), '远洋主线', '拖动海面或按方向键掌舵，靠近木材和零件就能打捞。跟着任务提示航行，进入光圈会自动救人或建造。') +
      row(icon(11), '导航与战斗', '点全图设置航点。按 G 开关领航，按空格冲刺。伙伴自动开火，离开红色预警区可以避免受伤。') +
      row(icon(6), '出航大厅', '群岛冒险沿用原有编队。其他三种挑战可独立选择十二位领队，不消耗物资。拖动或按方向键移动，按空格或技能按钮发动绝招。') +
      row(icon(5), '扩建家园', '点建筑标签升级。船长室决定等级上限，灯塔每级照亮 3 座岛。') +
      row(
        icon(4),
        '招募与驻守',
        '通关第 2、5、8 岛可救出伙伴。未出航的伙伴可驻守生产建筑，提高产量。',
      ) +
      row(
        icon(6),
        '出航战术',
        '留意海怪的目标位置。用破浪蓄能，敌方强击时结阵，攒够 3 点潮能发动连击。每次出航伙伴都会恢复生命。',
      ) +
      row(icon(4), '星海装扮', '每个职业有两种形象。换装不会改变技能、等级和战斗数值。') +
      row(
        icon(14),
        '出航推演',
        '试算已解锁阵容的自动战斗结果。演练时可以回退，不消耗淡水，也不会获得战利品。',
      ) +
      row(icon(8), '探索海面', '海上宝箱每 2 分钟、漂流瓶每 3 分钟重新出现。放大后可以拖动画面。') +
      row(icon(3), '补充物资', '资源不足时，可在集市用钻石兑换，或交换鲜鱼、木材和淡水。'),
  ];
}

function wardrobePage() {
  const stars = s.voyage.stars;
  return [
    '星海装扮',
    '<p>点选形象即可更换。同一职业共享训练等级和技能。</p>' +
      '<div class="costumes">' +
      T.crew
        .map(
          ([name, role], i) =>
            '<div><b>' +
            role +
            '</b>' +
            btn('style ' + i + ' 0', hero(i, false) + name, 'look' + (!stars[i] ? ' chosen' : '')) +
            btn(
              'style ' + i + ' 1',
              hero(i, true) + Voyage.costumeNames[i],
              'look' + (stars[i] ? ' chosen' : ''),
            ) +
            '</div>',
        )
        .join('') +
      '</div>' +
      actions(btn('setStyle 0', '原班伙伴', 'light'), btn('setStyle 1', '全队换装', 'aqua')),
  ];
}
const hull = (id) => (id === -1 ? '未安装' : T.fittings[id][0]);
const ribbon = (team) =>
  '<div class="ribbon">' +
  team
    .map(
      (id, i) =>
        '<span>' + hero(id) + '<b>' + crewName(id) + '</b><small>' + T.roles[i] + '</small></span>',
    )
    .join('') +
  '</div>';
function presetsPage() {
  return [
    '编队预设',
    '<p>保存出航站位、船坞配件和家园驻守。切换预设不会消耗物资。</p>' +
      s.voyage.slots
        .map((plan, i) =>
          card(
            '<h3>预设 ' +
              (i + 1) +
              (plan ? ' · ' + hull(plan.fitting) : ' · 空位') +
              '</h3>' +
              (plan
                ? ribbon(plan.team) +
                  '<small>驻守　' +
                  plan.assigned
                    .map((id, k) => T.res[k] + ' ' + (id === -1 ? '空闲' : crewName(id)))
                    .join('　') +
                  '</small>'
                : '') +
              actions(
                btn(
                  plan ? 'confirmSlot ' + i : 'saveSlot ' + i,
                  plan ? '覆盖预设' : '存入当前编队',
                  'light',
                ),
                plan ? btn('useSlot ' + i, '使用预设', 'aqua') : '',
              ),
          ),
        )
        .join(''),
  ];
}
function confirmSlotPage(i) {
  return [
    '覆盖预设 ' + (i + 1),
    '<p>用当前阵容替换这个预设吗？</p>' +
      ribbon(s.team) +
      actions(btn('back', '取消', 'light'), btn('saveSlot ' + i, '确认保存')),
  ];
}

let comparison,
  trial = null,
  journal = [],
  snapshots = [],
  summary;
const fight = () => (trial || s).fight;
function planPage(n, goal = 0) {
  comparison = Voyage.recommend(s, n);
  const p = comparison.best[goal],
    now = comparison.current;
  const fromHome = p.plan.team.filter((id) => s.assigned.includes(id)).map(crewName);
  const outcome = (a) =>
    a.win
      ? a.moves.length + ' 回合胜利 · ' + a.survivors + ' 人在场 · 生命 ' + a.life + '%'
      : '未获胜 · 敌方剩余 ' + fmt(a.remaining);
  const sequence = p.moves
    .map((a, k) => '<span class="act-' + a + '">' + (k + 1) + ' ' + Voyage.tactics[a] + '</span>')
    .join('');
  return [
    '战术推演',
    '<h2>' +
      T.routeName(n) +
      '</h2>' +
      '<p>当前阵容　' +
      outcome(now) +
      '</p>' +
      '<div class="plan-tabs">' +
      Voyage.goals
        .map((g, i) => btn('plan ' + n + ' ' + i, g, goal === i ? 'aqua' : 'light'))
        .join('') +
      '</div>' +
      card(
        '<b>配件 · ' +
          hull(p.plan.fitting) +
          '</b>' +
          ribbon(p.plan.team) +
          '<h3>' +
          outcome(p) +
          '</h3>' +
          (p.win ? money(p.reward) : '<p>自动战斗未能获胜，可以尝试手动演练。</p>') +
          '<div class="sequence">' +
          sequence +
          '</div>',
      ) +
      '<small>按自动战斗规则试算了 ' +
      comparison.count +
      ' 种阵容与配件组合。手动操作可能改变结果。</small>' +
      (fromHome.length ? '<p>采用后，' + fromHome.join('、') + ' 将离开驻守岗位。</p>' : '') +
      actions(
        btn('practice ' + n + ' ' + goal, '试用阵容', 'aqua'),
        btn('usePlan ' + goal, '采用并返回'),
      ),
  ];
}
function openPractice(n, goal) {
  const chosen = goal == null ? Voyage.capture(s) : comparison.best[goal].plan;
  trial = Voyage.rehearsal(s, n, chosen);
  if (!trial) return;
  snapshots = [];
  journal = [];
  go('battle');
}
function battleReport() {
  const rows = journal
    .map(
      (row) =>
        '<tr><th scope="row">' +
        row.round +
        '</th><td>' +
        Voyage.tactics[row.move] +
        (row.heavy ? ' ◆' : '') +
        '</td><td>' +
        row.hit +
        '</td><td>' +
        row.remaining +
        '</td><td>' +
        row.charge +
        '</td></tr>',
    )
    .join('');
  return (
    '<h3>第 ' +
    summary.round +
    ' 回合结束 · ' +
    summary.alive +
    ' 位伙伴在场</h3>' +
    '<details class="battle-log" ' +
    (trial ? 'open' : '') +
    '><summary>逐回合战报</summary>' +
    '<table><thead><tr><th>回合</th><th>战术</th><th>伤害</th><th>敌方生命</th><th>潮能</th></tr></thead><tbody>' +
    rows +
    '</tbody></table>' +
    '<small>◆ 表示敌方准备强击。' +
    (journal[0]?.round > 1 ? '战报从本次恢复进度的回合开始。' : '') +
    '</small></details>'
  );
}
function trialEnd() {
  return [
    result.win ? '演练成功' : '演练结束',
    ribbon(trial.team) +
      '<p>' +
      T.routeName(result.n) +
      ' · 不消耗淡水，不计入通关和奖励。</p>' +
      battleReport() +
      actions(
        btn('undo', '回退一轮', 'light'),
        btn('back', '结束演练', 'aqua'),
        btn('again', '再练一次'),
      ),
  ];
}
function leavePractice() {
  stopAuto();
  trial = null;
  journal = [];
  snapshots = [];
}
function repeatPractice() {
  const n = result.n;
  trial = Voyage.rehearsal(s, n, Voyage.capture(trial));
  snapshots = [];
  journal = [];
  go('battle', true);
}

const nextStage = () => s.cleared + 1 + s.best;
function mapPage() {
  const next = nextStage();
  const islands = T.stages
    .map((name, i) => {
      const n = i + 1,
        available = T.accessible(s, n),
        cleared = n <= s.cleared;
      return btn(
        'sail ' + n,
        '<i aria-hidden="true" class="sprite atlas" style="--x:' +
          ((i % 4) * 100) / 3 +
          '%;--y:' +
          Math.floor(i / 4) * 50 +
          '%"></i>' +
          '<b>' +
          name +
          '</b><small>' +
          (cleared
            ? '已通关'
            : n > 3 * s.level[4]
              ? '灯塔 Lv.' + T.beacon(n)
              : available
                ? '前往挑战'
                : '未抵达') +
          '</small><sup>' +
          n +
          '</sup>',
        'island ' + (cleared ? 'unlocked' : n === next ? 'current' : 'locked'),
      );
    })
    .join('');
  return [
    '猫爪群岛 · 海图',
    '<div class="badges"><span>已探索 ' +
      s.cleared +
      '/12</span><span>灯塔 Lv.' +
      s.level[4] +
      '</span></div>' +
      '<div class="route"><svg class="route-line" viewBox="0 0 300 400" preserveAspectRatio="none" aria-hidden="true"><path d="M50 36H230Q280 36 280 86T230 136H70Q20 136 20 186T70 236H230Q280 236 280 286T230 336H50"/></svg>' +
      islands +
      '</div>' +
      (s.cleared === 12
        ? btn('sail', '无尽潮汐 · 第 ' + (s.best + 1) + ' 浪')
        : actions(btn('house 4', '升级灯塔', 'light'), btn('sail', '继续出航'))),
  ];
}
const hazard = ['单体攻击，优先攻击前排', '群体攻击，波及所有伙伴', '单体和群体攻击交替出现'];
function sailPage(n = nextStage()) {
  const m = T.monster(n),
    lit = T.beacon(n) <= s.level[4],
    pass = n <= nextStage(),
    recruit = T.rescue.indexOf(n);
  const info =
    '<div class="stage">' +
    sea(m.type) +
    '<div><h2>' +
    T.enemies[m.type] +
    '</h2>生命 ' +
    m.hp +
    '　攻击 ' +
    m.atk +
    '</div></div>';
  const ready = pass && lit;
  const launch = !lit
    ? btn('house 4', '需要灯塔 Lv.' + T.beacon(n))
    : !pass
      ? btn('sail', '先通关第 ' + nextStage() + ' 岛')
      : s.stock[2] < T.fare(n)
        ? btn('shop 2', '补充淡水')
        : btn('start ' + n, '启航 ' + money([0, 0, T.fare(n)]));
  return [
    (n <= 12 ? '第 ' + n + ' 岛 · ' : '') + T.routeName(n),
    info +
      '<p>' +
      hazard[m.type].replace('前排', (n >= 7 && n <= 9) || n > 12 ? '后排' : '前排') +
      '。每 ' +
      (n >= 10 ? 2 : 3) +
      ' 回合强击一次。' +
      (n === 9 || (n > 12 && m.type === 2) ? '单体优先攻击后排。' : '') +
      '</p>' +
      '<h3>出航阵容　' +
      icon(14) +
      ' ' +
      fmt(T.power(s)) +
      '</h3>' +
      formation() +
      '<div class="launch-links">' +
      btn('dockyard', '改装 · ' + fittingName(), 'fitting') +
      (ready
        ? btn('plan ' + n, '战术推演', 'fitting') + btn('practice ' + n, '免费演练', 'fitting')
        : '') +
      '</div>' +
      card(
        (n <= s.cleared ? '重游奖励' : '首胜奖励') +
          '　' +
          money(T.prize(s, n)) +
          (recruit !== -1 && !s.training[recruit] ? '<p>救援伙伴 · ' + crewName(recruit) + '</p>' : ''),
      ) +
      actions(btn('map', '海图', 'light'), ready ? btn('lineup', '布阵', 'aqua') : '', launch),
  ];
}
const hpBar = (hp, max) =>
  '<span class="hp"><i style="width:' +
  (hp / max) * 100 +
  '%"></i><b>' +
  hp +
  ' / ' +
  max +
  '</b></span>';
function battlePage() {
  const f = fight(),
    p = T.intent(f),
    e = f.enemy;
  const enemy =
    '<div class="foe"><strong>' +
    T.enemies[e.type] +
    '</strong>' +
    hpBar(e.hp, T.monster(f.n).hp) +
    sea(e.type) +
    '</div>';
  const party = f.party
    .map(
      (h, j) =>
        '<div class="mate ' +
        (!h.hp ? 'out' : '') +
        '">' +
        hero(h.id) +
        '<strong>' +
        T.roles[j] +
        ' · ' +
        crewName(h.id) +
        '</strong>' +
        hpBar(h.hp, h.max) +
        '</div>',
    )
    .join('');
  const intent =
    '<span class="intent ' +
    (p.heavy ? 'danger' : '') +
    '">' +
    (p.heavy ? '强击预警 · ' : '敌方行动 · ') +
    (p.all ? '全体' : p.rear ? '后排' : '前排') +
    ' ' +
    p.damage +
    '</span>';
  return [
    (trial ? '演练 · ' : '') + T.routeName(f.n) + ' · 第 ' + f.round + ' 回合',
    '<div class="arena"><div class="opponent">' +
      enemy +
      intent +
      '</div><div class="party">' +
      party +
      '</div></div>' +
      '<div class="report">' +
      f.log +
      '</div>' +
      '<div class="energy">潮能 ' +
      [1, 2, 3, 4, 5].map((k) => '<i class="' + (k <= f.charge ? 'lit' : '') + '"></i>').join('') +
      btn('auto', auto ? '停止自动' : '自动战斗', 'auto') +
      btn('speed', s.voyage.speed + '×', 'speed') +
      (trial ? btn('undo', '回退', 'speed', !snapshots.length) : '') +
      '</div>' +
      '<div class="moves">' +
      btn(
        'turn wave',
        '破浪<small>攻击 · 潮能 +' + (f.party.some((h) => h.id === 5 && h.hp) ? 3 : 2) + '</small>',
        'aqua',
      ) +
      btn('turn guard', '结阵<small>减伤 72% · +1</small>', 'light') +
      btn('turn burst', '连击<small>235% · 消耗 3</small>', 'gold', f.charge < 3) +
      '</div>',
  ];
}
let result = null,
  auto = false,
  autoTimer;
function resultPage() {
  const r = result;
  if (trial) return trialEnd();
  if (!r.win)
    return [
      '暂时撤退',
      banner(hero(1)) +
        '<h2>伙伴们已安全返航</h2><p>把舵手调到海怪优先攻击的位置，强击时使用结阵。训练伙伴也能提升生命和攻击。</p>' +
        battleReport() +
        actions(btn('team', '训练伙伴', 'aqua'), btn('sail ' + r.n, '再次挑战')),
    ];
  return [
    '探索成功',
    banner(r.recruited === -1 ? icon(9) : hero(r.recruited)) +
      '<h2>' +
      (r.recruited === -1 ? T.routeName(r.n) + ' · 胜利' : crewName(r.recruited) + ' 加入了船队！') +
      '</h2>' +
      card(money(r.reward, '+')) +
      battleReport() +
      (r.n === 12 ? '<p>猫爪群岛全部点亮！无尽潮汐已开启。</p>' : '') +
      actions(
        btn('close', '返回家园', 'light'),
        r.recruited !== -1 ? btn('team', '查看伙伴', 'aqua') : '',
        btn('sail ' + (r.n + 1), '下一航程'),
      ),
  ];
}
function retreatPage() {
  return [
    '中止出航',
    banner(icon(6)) +
      '<p>现在撤退会结束本场战斗，出航用的淡水不会返还。</p>' +
      actions(btn('retreat', '确认撤退', 'light'), btn('back', '继续战斗')),
  ];
}
let trail = [],
  current = '',
  imported;
const pages = {
  ...BayUI.pages,
  wardrobe: wardrobePage,
  presets: presetsPage,
  confirmSlot: confirmSlotPage,
  plan: planPage,
  dockyard: yardPage,
  build: buildPage,
  house: housePage,
  staff: staffPage,
  team: teamPage,
  hero: heroPage,
  lineup: lineupPage,
  shop: shopPage,
  bag: bagPage,
  daily: dailyPage,
  mail: mailPage,
  quests: questsPage,
  bottle: bottlePage,
  profile: profilePage,
  settings: settingsPage,
  help: helpPage,
  map: mapPage,
  sail: sailPage,
  battle: battlePage,
  result: resultPage,
  retreatAsk: retreatPage,
  importAsk: () => [
    '导入存档',
    '<p>将当前进度替换为文件中的进度吗？</p>' +
      card('船长等级 ' + T.playerLevel(imported) + '　已探索 ' + imported.cleared + ' 座岛') +
      actions(btn('back', '取消', 'light'), btn('importYes', '确认替换')),
  ],
};
function stopAuto() {
  auto = false;
  clearTimeout(autoTimer);
}
function go(route, replace = false) {
  const [name, ...args] = route.split(' ');
  const same = route === current,
    scroll = same ? panel.querySelector('.content')?.scrollTop : 0;
  if (!replace && current && current !== 'result' && !same) trail.push(current);
  if (name !== 'battle') stopAuto();
  current = route;
  const [title, html] = pages[name](...args.map(Number));
  panel.className = ['map', 'battle'].includes(name) ? 'wide ' + name : name;
  panel.innerHTML =
    '<div class="frame"><header>' +
    (trail.length ? btn('back', right, 'back') : '') +
    '<h1 id="heading">' +
    title +
    '</h1>' +
    btn('close', svg('M8 8l16 16|M8 24 24 8'), 'close') +
    '</header><section class="content">' +
    html +
    '</section></div>';
  if (name === 'profile') $('rename').value = s.name;
  panel
    .querySelector('.close')
    .setAttribute('aria-label', trial ? '结束演练' : name === 'battle' ? '撤退' : '关闭');
  panel.querySelector('.back')?.setAttribute('aria-label', '返回');
  panel
    .querySelector('.speed')
    ?.setAttribute('aria-label', '切换自动战斗速度，当前 ' + s.voyage.speed + ' 倍');
  panel.querySelectorAll('.look, .plan-tabs button').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.matches('.chosen, .aqua')));
  });
  panel.querySelectorAll('.skipper').forEach(button => {
    button.setAttribute('aria-pressed', String(button.classList.contains('selected')));
  });
  if (!panel.open) panel.showModal();
  if (scroll) panel.querySelector('.content').scrollTop = scroll;
  if (auto)
    autoTimer = setTimeout(() => {
      if (auto && fight() && !document.hidden) autoPlay();
    }, 1000 / s.voyage.speed);
}
function back() {
  if (trial) leavePractice();
  if (trail.length) go(trail.pop(), true);
  else closePanel();
}
function closePanel() {
  if (current === 'arcade') return BayUI.action('close');
  if (trial) return back();
  if (s.fight) {
    if (current === 'retreatAsk') back();
    else go('retreatAsk');
    return;
  }
  stopAuto();
  trail = [];
  current = '';
  panel.close();
}
function autoPlay() {
  resolve(Voyage.autoMove(fight()));
}
function resolve(move) {
  clearTimeout(autoTimer);
  const before = trial ? structuredClone(trial) : null;
  const intent = T.intent(fight());
  const alive = fight().party.flatMap((member, i) => member.hp ? [i] : []);
  const hurt = intent.all ? alive : [intent.rear ? alive.at(-1) : alive[0]];
  const step = Voyage.play(trial || s, move);
  if (!step) return;
  const { result: r, log } = step;
  journal.push(log);
  if (trial) snapshots.push(before);
  else update();
  if (r.win != null) {
    result = r;
    summary = { round: log.round, alive: log.hp.filter(Boolean).length };
    if (!trial) trail = [];
    go('result', true);
    if (r.win) chime();
    else if (s.sound) note(180, 0.45);
    return;
  }
  go('battle', true);
  if (s.sound) note(move === 'burst' ? 780 : move === 'guard' ? 275 : 470, 0.25);
  WaterFX.battle(panel.querySelector('.arena'), move, intent, {alive, hurt}, log.hit, r.heal,
    auto ? s.voyage.speed : 1);
}

function validSave(v) {
  const integer = (n, min = 0, max = Number.MAX_SAFE_INTEGER) =>
    Number.isSafeInteger(n) && n >= min && n <= max;
  const list = (ar, len, test) => Array.isArray(ar) && ar.length === len && ar.every(test);
  if (!v || v.version !== 1 || typeof v.name !== 'string' || !v.name.trim() || v.name.length > 8)
    return false;
  for (const [k, value] of Object.entries(T.newGame())) {
    if (typeof value === 'number' && !integer(v[k], k === 'fitting' ? -1 : 0)) return false;
    if (typeof value !== typeof v[k]) return false;
  }
  if (
    !list(v.level, 5, (n, i) => integer(n, 1, T.limit[i])) ||
    !list(v.training, 6, (n, i) => integer(n, i < 3 ? 1 : 0, 12)) ||
    !list(v.stock, 4, (n) => integer(n)) ||
    !list(v.idle, 3, (n) => integer(n)) ||
    v.cleared > 12 ||
    v.event > 2 ||
    v.quest > T.quests.length ||
    v.best > 200 ||
    !Array.isArray(v.medals) ||
    !v.medals.every((n) => integer(n, 0, T.medals.length - 1))
  )
    return false;
  if (
    !Array.isArray(v.built) ||
    !v.built.every((n) => integer(n, 0, 2)) ||
    (v.fitting !== -1 && !v.built.includes(v.fitting))
  )
    return false;
  const available = (id) => integer(id, 0, 5) && v.training[id] > 0;
  if (!list(v.team, 3, available) || !list(v.assigned, 3, (id) => id === -1 || available(id)))
    return false;
  const active = [...v.team, ...v.assigned.filter((id) => id !== -1)];
  if (new Set(active).size !== active.length) return false;
  const f = v.fight;
  if (f !== null) {
    if (
      !f ||
      !integer(f.n, 1, 213) ||
      !integer(f.round, 1) ||
      !integer(f.charge, 0, 5) ||
      typeof f.log !== 'string' ||
      /[<>&]/.test(f.log) ||
      !integer(f.enemy?.type, 0, 2) ||
      !integer(f.enemy.hp, 1) ||
      !integer(f.enemy.atk, 1)
    )
      return false;
    if (
      !list(
        f.party,
        3,
        (h, i) =>
          h?.id === v.team[i] && integer(h.max, 1) && integer(h.hp, 0, h.max) && integer(h.atk, 1),
      ) ||
      !f.party.some((h) => h.hp)
    )
      return false;
  }
  return true;
}
function exportSave() {
  const a = document.createElement('a');
  const url = URL.createObjectURL(new Blob([JSON.stringify(s)], { type: 'application/json' }));
  a.href = url;
  a.download = '狂疯水世界-' + Date.now() + '.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
panel.addEventListener('change', async (e) => {
  if (e.target.id !== 'file') return;
  const file = e.target.files[0];
  if (!file) return;
  e.target.value = '';
  try {
    if (file.size > 16000) throw Error();
    const data = JSON.parse(await file.text());
    if (!validSave(data)) throw Error();
    if (current !== 'settings') return;
    imported = data;
    go('importAsk');
  } catch {
    toast('这份存档无法读取，已保留原进度');
  }
});

const reduced = matchMedia('(prefers-reduced-motion:reduce)');
function fly(r) {
  if (panel.open || reduced.matches) return;
  r.forEach((n, i) => {
    if (!n) return;
    const start = $('crop' + i).getBoundingClientRect(),
      end = $('resource' + i).getBoundingClientRect();
    const particle = document.createElement('div');
    particle.className = 'fly';
    particle.innerHTML = icon(i);
    particle.style.left = start.x + 'px';
    particle.style.top = start.y + 'px';
    document.body.append(particle);
    const dx = end.x - start.x,
      dy = end.y - start.y;
    particle
      .animate(
        [
          { opacity: 1 },
          { transform: 'translate(' + dx * 0.5 + 'px,' + (dy * 0.5 - 40) + 'px) scale(1.3)' },
          { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.8)', opacity: 0.4 },
        ],
        { duration: 560, delay: i * 50, easing: 'ease-in-out' },
      )
      .finished.then(() => particle.remove());
  });
}
function doAction(route) {
  const [name, x, y] = route.split(' '),
    i = x == null ? undefined : Number(x),
    j = Number(y);
  T.tick(s);
  if (BayUI.action(name, i)) return;
  if (Object.hasOwn(pages, name)) {
    if (name === 'bottle' && s.bottle > Date.now()) return;
    if (['lineup', 'plan'].includes(name) && current.split(' ')[0] === name) go(route, true);
    else go(route);
    return;
  }
  const more = (cost) => {
    const r = cost.findIndex((v, k) => v > s.stock[k]);
    if (r < 0) return;
    toast(T.res[r] + '不足，试试集市兑换');
    go('shop ' + r);
  };
  const refresh = () => {
    update();
    if (current) go(current, true);
  };
  switch (name) {
    case 'close':
      return closePanel();
    case 'back':
      return back();
    case 'zoom':
      zoomed = !zoomed;
      px = py = 0;
      camera();
      if (zoomed) toast('拖动查看海岛');
      break;
    case 'sound':
    case 'music':
      s[name] = !s[name];
      wake();
      refresh();
      if (!current) toast(s.sound ? '音效已开启' : '音效已关闭');
      break;
    case 'rename': {
      const n = $('rename').value.trim();
      if (!n) return toast('名字不能为空');
      s.name = n;
      update();
      closePanel();
      toast('船长名字已更新');
      break;
    }
    case 'introReplay':
      closePanel();window.dispatchEvent(new Event('replaystory'));return;
    case 'export':
      return exportSave();
    case 'import':
      return $('file').click();
    case 'importYes':
      if (!imported) return;
      s = Voyage.restore(imported);
      s.bay = Bay.profile(s.bay);
      window.dispatchEvent(new Event('voyageimport'));
      imported = null;
      journal = [];
      T.tick(s);
      update();
      trail = [];
      if (s.fight) go('battle', true);
      else closePanel();
      toast('进度已恢复');
      break;
    case 'crop':
    case 'gather': {
      const r = T.collect(s, i);
      if (!r.some(Boolean)) return toast('正在生产，稍后再收取');
      fly(r);
      reward(r, '收取成功');
      refresh();
      break;
    }
    case 'equip':
      if (!T.equip(s, i)) return more([T.fittings[i][2]]);
      chime();
      toast('已装备' + T.fittings[i][0]);
      refresh();
      break;
    case 'upgrade': {
      if (!T.upgrade(s, i)) return more(T.buildCost(s, i));
      refresh();
      chime();
      toast(T.buildings[i][0] + ' 升至 Lv.' + s.level[i]);
      break;
    }
    case 'train':
      if (!T.train(s, i)) return more([0, T.food(s, i)]);
      refresh();
      chime();
      toast(crewName(i) + ' 升至 Lv.' + s.training[i]);
      break;
    case 'assign':
      if (T.assign(s, j, i)) {
        update();
        back();
        toast(j === -1 ? '伙伴已撤回' : '驻守成功');
      }
      break;
    case 'swap':
      if (T.enlist(s, i, j)) {
        update();
        back();
        toast('阵容已更新');
      }
      break;
    case 'claim': {
      const r = T.claim(s, i);
      if (r) {
        reward(r, '任务完成');
        refresh();
      }
      break;
    }
    case 'accept':
      if (s.mail) {
        s.mail = false;
        T.add(s, letterGift);
        reward(letterGift);
        refresh();
      }
      break;
    case 'check':
      if (s.daily !== dayKey()) {
        const r = parcels[s.days % 7];
        s.daily = dayKey();
        s.days++;
        T.add(s, r);
        reward(r, '签到成功');
        refresh();
      }
      break;
    case 'trade': {
      const [r, c] = deals[i];
      if (!T.spend(s, c)) return toast('所需物资不足');
      T.add(s, r);
      reward(r, '兑换成功');
      refresh();
      break;
    }
    case 'chest': {
      if (Date.now() < s.chest) return;
      s.chest = Date.now() + 120000;
      const r = [120 + Math.floor(Math.random() * 81), 100, 60, 8];
      T.add(s, r);
      reward(r, '打捞成功');
      update();
      break;
    }
    case 'choose': {
      if (Date.now() < s.bottle) return;
      const e = events[s.event],
        r = i ? e[4] : e[6];
      if (i && !T.spend(s, e[3])) return toast('物资不足，也可以选择另一项');
      s.event = (s.event + 1) % events.length;
      s.bottle = Date.now() + 180000;
      T.add(s, r);
      reward(r);
      closePanel();
      update();
      break;
    }
    case 'style':
      s.voyage.stars[i] = !!j;
      if (i === 0 && ['奶糖船长', '金柚船长'].includes(s.name)) s.name = crewName(0) + '船长';
      refresh();
      break;
    case 'setStyle':
      s.voyage.stars.fill(!!i);
      if (['奶糖船长', '金柚船长'].includes(s.name)) s.name = crewName(0) + '船长';
      refresh();
      chime();
      break;
    case 'saveSlot':
      s.voyage.slots[i] = Voyage.capture(s);
      update();
      if (current.startsWith('confirmSlot')) back();
      else go('presets', true);
      toast('预设 ' + (i + 1) + ' 已保存');
      break;
    case 'useSlot':
      if (Voyage.apply(s, s.voyage.slots[i])) {
        update();
        back();
        toast('预设 ' + (i + 1) + ' 已启用');
      }
      break;
    case 'usePlan':
      if (Voyage.apply(s, comparison.best[i].plan)) {
        update();
        back();
        toast('已采用推演阵容');
      }
      break;
    case 'practice':
      openPractice(i, y == null ? null : j);
      break;
    case 'again':
      if (trial) repeatPractice();
      break;
    case 'undo':
      if (!trial || !snapshots.length) return;
      stopAuto();
      trial = snapshots.pop();
      journal.pop();
      go('battle', true);
      break;
    case 'speed':
      s.voyage.speed = s.voyage.speed === 4 ? 1 : s.voyage.speed * 2;
      save();
      clearTimeout(autoTimer);
      go('battle', true);
      break;
    case 'start':
      journal = [];
      if (!T.embark(s, i)) return toast('暂时无法启航');
      update();
      trail = [];
      go('battle', true);
      break;
    case 'turn':
      stopAuto();
      resolve(x);
      break;
    case 'auto':
      if (auto) {
        stopAuto();
        go('battle', true);
      } else {
        auto = true;
        autoPlay();
      }
      break;
    case 'retreat':
      s.fight = null;
      update();
      closePanel();
      toast('已安全返航');
      break;
  }
}
document.addEventListener('click', (e) => {
  const button = e.target.closest('button[data-do]');
  if (!button || skipClick || button.disabled) return;
  wake();
  if (s.sound) note(588, 0.105, 0, 0.026);
  doAction(button.dataset.do);
});
panel.addEventListener('cancel', (e) => {
  e.preventDefault();
  closePanel();
});
panel.addEventListener('click', (e) => {
  if (e.target === panel) closePanel();
});
panel.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.target.id === 'rename') doAction('rename');
});
function clock() {
  if (document.hidden) return;
  const t = Date.now();
  if (T.tick(s, t)) {
    update();
    const id = Number(current.split(' ')[1]);
    if (current === 'bag' || (current.startsWith('house ') && id < 3)) {
      const btn = panel.querySelector('[data-do="gather"],[data-do^="crop "]');
      if (btn) {
        btn.disabled = false;
        if (current === 'bag') panel.querySelector('.content>.money').outerHTML = money(s.idle);
        else btn.parentElement.querySelector('strong').textContent = '待收取 ' + fmt(s.idle[id]);
      }
    }
  }
  if (($('chest').hidden && t >= s.chest) || ($('bottle').hidden && t >= s.bottle)) renderHud();
}
document.addEventListener('visibilitychange', () => {
  document.body.classList.toggle('paused', document.hidden);
  if (document.hidden) {
    save();
    if (auto) {
      stopAuto();
      go('battle', true);
    }
  } else clock();
});
setInterval(clock, 1000);
BayUI.init();
WaterFX.harbor($('world'), panel);
if (s.fight) go('battle');
if (!storageOK) toast('浏览器存储不可用，请在设置中导出进度');
