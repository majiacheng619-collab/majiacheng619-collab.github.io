'use strict';
(() => {
  const A = Raid, L=Loadout,
    V = Seascape,
    $ = (id) => document.getElementById(id),
    el = $('sheet'),
    ocean = $('waterline');
  const paths = {
    sort:'M3 5h13M3 11h9M3 17h6m9-9v12l-4-4m4 4 4-4',
    inspect:'M14 3h7v7m0-7-8 8m-3 10H3v-7m0 7 8-8',
    aid:'M4 6h16a1 1 0 0 1 1 1v12H3V7a1 1 0 0 1 1-1M9 6V3h6v3M12 9v7m-3.5-3.5h7',
    gem:'M2 9l5-6h10l5 6-10 12zM2 9h20M7 3l5 18 5-18',
    info:'M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20M12 11v6m0-11v1',
    pack:'M5 9a7 7 0 0 1 14 0v12H5zM10 3V1h4v2M5 11h14M8 21v-6h8v6M2 13v6m20-6v6',
    pocket:'M4 4h16v14l-8 4-8-4zM4 9l8 3 8-3M11 8h2',
    rifle:'M2 9h6l1-2h8v2h5v2h-7l-1 5-3-1 1-4H9l-2 5H5l1-5-4 1zM11 7V5h4v2',
    badge:'M4 4h16v11l-8 5-8-5zM7 8l5 3 5-3m-10 4 5 3 5-3',
    vest:'M4 4l5-2q3 6 6 0l5 2-1 6 2 3-2 9H5l-2-9 2-3zM8 10h8m-8 4h8m-8 4h8',
    rig:'M6 12 4 4l3-1 4 9m7 0 2-8-3-1-4 9M2 12h20v8H2zM9 12v8m6-8v8',
    helm:'M2 14q0-11 10-11t10 11v2h-6l-2 5h-4l-2-5H2zM3 12h18',
    adjust:'M3 6h5m4 0h9M3 12h11m4 0h3M3 18h3m4 0h11M8 4h4v4H8zm6 6h4v4h-4zM6 16h4v4H6z',
    fire:'M3 16 14 5l5-1-1 5L7 20zM5 14l5 5m2-12 5 5M1 18l5 5',
    duck:'M14 5a2.2 2.2 0 1 0 .01 0M7 14l4-6 3 4h7m-8-2-3 5 7 1 2 6M10 15l-2 6H2M4 8l2-3 3 1',
    swap:'M2 8h18l-4-4m6 12H4l4 4',
    mag:'M7 3h9v6l4 10-9 3-4-12zM7 7h9M10 10l3 8m0-8 3 7',
    crew: 'M4 20v-2a6 6 0 1 1 12 0v2zM6 7a4 4 0 1 1 8 0 4 4 0 1 1-8 0M17 4q5 3 0 7m1 2q4 1 4 7h-3',
    tube: 'M5 13 16 2h6v6L11 19l-6-6zm0 0-3 1v6l4-4m5 3-1 3H4l4-4m6-13 5 5',
    yard: 'm4 4 6 6m4 4 6 6M6 2 2 6m13 13-3 3M20 4A5 5 0 0 0 13 10L3 19a2 2 0 0 0 3 3l10-10a5 5 0 0 0 6-6l-4 3-2-2z',
    store: 'M3 10l2-6h14l2 6M3 10q2 5 6 0q3 5 6 0q4 5 6 0M5 13v8h14v-8M10 21v-5h4v5',
    fix: 'M9 4h6v5h5v6h-5v5H9v-5H4V9h5z',
    grenade:'M13 7V4h-3V2h6l4 5m-6-3 2 2M8 4a2 2 0 1 1-.01 0M8 8h8l2 3v7l-3 3H9l-3-3v-7zM7 13h10m-10 4h10m-5-8v11',
    cloud: 'M5 19a4 4 0 0 1-1-8 6 6 0 1 1 12-2 5 5 0 1 1 2 10H5M7 6Q6 4 3 4M17 5l3-2',

    rose: 'M12 1v22M1 12h22M4 4l16 16M20 4 4 20M12 3a9 9 0 1 1-.01 0M12 3l2 9-2 9-2-9z',

    sound: 'M3 9h4l5-4v14l-5-4H3zM15 8q4 4 0 8M18 5q7 7 0 14',
    mute: 'M3 9h4l5-4v14l-5-4H3zM16 9l6 6m-6 0 6-6',
    wheel:
      'M12 4a8 8 0 1 1-.01 0M12 9a3 3 0 1 1-.01 0M12 1v8m0 6v8M1 12h8m6 0h8M4 4l6 6m4 4 6 6M4 20l6-6m4-4 6-6',
    forward: 'M5 5l7 7-7 7M12 5l7 7-7 7',
    clock: 'M12 3a9 9 0 1 1-.01 0M12 7v5l4 2',
    book: 'M6 3h14v18H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2M4 19q0-2 2-2h14M8 7h8M8 11h5',
    hull: 'M3 11l9-4 9 4-3 7-6 3-6-3zM12 7v14M7 9V5h10v4M12 5V2',
    fuel: 'M12 2Q5 11 5 15a7 7 0 0 0 14 0q0-4-7-13M9 15q0 2 2 3',
    box: 'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10M8 4l9 5',
    data: 'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3M2 9h3m-3 6h3m4 4v3m6-3v3m4-13h3m-3 6h3',
    lives: 'M9 4a3 3 0 1 1-.01 0M2 20v-2q0-5 7-5t7 5v2M16 4q6 3 0 6m2 4q4 1 4 6',
    pause: 'M8 5h2v14H8zM15 5h2v14h-2z',
    plus: 'M5 12h14M12 5v14',
    minus: 'M5 12h14',
    course: 'M3 11l18-8-8 18-2-8z',
    map: 'M2 6l7-3 6 3 7-3v15l-7 3-6-3-7 3zM9 3v15m6-12v15',
    anchor: 'M12 2a3 3 0 1 1-.01 0M12 8v13M8 11h8M3 14q0 6 9 7 9-1 9-7M2 16l1-3 3 2m12 0 3-2 1 3',
    silent: 'M2 10v4m4-7v10m4-14v18m4-14v10m4-9v8m4-6v4M3 3l18 18',
    rush: 'M4 12l8-7 8 7M4 19l8-7 8 7',
    sonar: 'M12 2a10 10 0 1 0 10 10M12 7a5 5 0 1 0 5 5m-5 0 8-8M12 11a1 1 0 1 1-.01 0',
    lock: 'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 4v3',
    back: 'M20 12H4l6-6m-6 6 6 6',
    target: 'M12 4a8 8 0 1 1-.01 0M12 1v6m0 10v6M1 12h6m10 0h6M12 11a1 1 0 1 1-.01 0',
  };
  const ico = (k) =>
    '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="' +
    paths[k] +
    '"/></svg>';
  document.querySelectorAll('[data-ico]').forEach((i) => (i.outerHTML = ico(i.dataset.ico)));
  const esc = (t) => String(t).replace(/[&<>"']/g, (m) => '&#' + m.charCodeAt(0) + ';');
  const px = (i) => (i % 3) * 50 + '% ' + Math.floor(i / 3) * 100 + '%';
  const art = (i) => (i % 2) * 100 + '% ' + Math.floor(i / 2) * 50 + '%';
  const pic = (i) => '<i class="portrait" style="background-position:' + px(i) + '"></i>';
  const text = (k, t) => {
    const a = $(k);
    if (a.textContent !== String(t)) a.textContent = t;
  };

  const pad = (n) => String(n).padStart(2, '0');
  const duration = (seconds) => pad(Math.floor(seconds / 60)) + ':' + pad(Math.floor(seconds % 60));
  const metres = (d) => Math.round(d * .23) + ' m';
  const knots = (v) => Math.round(v * .23 * 1.94384);
  const button = (cmd, title, cls = '', disabled = false) =>
    '<button data-a="' +
    cmd +
    '" class="' +
    cls +
    '" ' +
    (disabled ? 'disabled' : '') +
    '>' +
    title +
    '</button>';
  const heading = (t) => '<h3>' + t + '</h3>';
  const desc = (t) => '<p class="desc">' + t + '</p>';
  const pair = (...b) => '<div class="pair">' + b.join('') + '</div>';
  const entry = (t, d, control = '') =>
    '<div class="entry"><div><strong>' + t + '</strong><p>' + d + '</p></div>' + control + '</div>';
  const view = Vista.view(ocean);
  const wear = document.createElement('canvas');
  wear.width = 320;
  wear.height = 192;
  const ink = wear.getContext('2d'),
    rng = A.random(109);
  ink.fillRect(0, 0, 320, 192);
  for (let i = 0; i < 3700; i++) {
    ink.clearRect(rng() * 320, rng() * 192, rng() ** 8 * 2.8, 0.27 + rng() * 0.72);
  }
  document.documentElement.style.setProperty('--wear', 'url(' + wear.toDataURL() + ')');
  let storage;
  try {
    storage = window.localStorage;
  } catch {}
  let ephemeral = !storage, parked=null;
  let slot = Mooring.create(storage, A.valid);
  let data = A.profile(),
    mode = 'landing',
    r,
    then = 0,
    raf = 0,
    hudNext = 0,
    saved = 0,
    keys = new Set(),
    pointer = null,
    joy = null;
  let panel = '',
    busy = false,
    audio,
    hum,
    engine,
    tipTimer,
    noise,
    unsaved = false;

  try {
    data = A.migrate(slot.read());
  } catch {
    ephemeral = true;
    slot = Mooring.temporary(A.valid);
    data = A.migrate(null);
  }
  function tip(msg) {
    const elem = el.open && $('popnote') ? $('popnote') : $('tip');
    elem.textContent = msg;
    elem.hidden = false;
    clearTimeout(tipTimer);
    tipTimer = setTimeout(() => (elem.hidden = true), 3350);
  }
  function problem(e) {
    unsaved = true;
    const msg =
      e?.name === 'QuotaExceededError'
        ? '浏览器空间不足，进度未保存。'
        : '进度未保存。' + (e?.message || '请检查浏览器存储权限。');
    tip(msg);
    $('localStatus').hidden=false;text('localStatus', '未保存 · 备份');
    return false;
  }
  function persist() {
    if (!data || ephemeral || parked) return Promise.resolve(false);
    try {
      slot.write(data);
      unsaved = false;
      $('localStatus').hidden=true;
      return Promise.resolve(true);
    } catch (e) {
      return Promise.resolve(problem(e));
    }
  }
  function syncSound() {
    document
      .querySelectorAll('.audio')
      .forEach((i) => (i.innerHTML = ico(data?.sound === false ? 'mute' : 'sound')));
    if (hum)
      hum.gain.setTargetAtTime(
        mode === 'sea' && !document.hidden && !el.open && data?.sound !== false ? 0.014 : 0,
        audio.currentTime,
        0.1,
      );
  }
  function wake() {
    if (data?.sound === false || !(window.AudioContext || window.webkitAudioContext)) return;
    try {
      if (!audio) {
        audio = new (window.AudioContext || window.webkitAudioContext)();
        hum = audio.createGain();
        hum.gain.value = 0;
        hum.connect(audio.destination);
        engine = audio.createOscillator();
        engine.frequency.value = 50;
        engine.type = 'triangle';
        engine.connect(hum);
        engine.start();
        const b = (noise = audio.createBuffer(1, 2 * audio.sampleRate, audio.sampleRate)),
          ch = b.getChannelData(0);
        for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
        const wind = audio.createBufferSource(),
          filter = audio.createBiquadFilter();
        wind.buffer = b;
        wind.loop = true;
        filter.type = 'lowpass';
        filter.frequency.value = 860;
        wind.connect(filter);
        filter.connect(hum);
        wind.start();
      }
      if (audio.state === 'suspended') audio.resume().catch(() => {});
    } catch {}
  }
  function beep(hz = 460, vol = 0.04, life = 0.19, offset = 0) {
    if (!audio || data?.sound === false || document.hidden) return;
    const t = audio.currentTime + offset,
      o = audio.createOscillator(),
      g = audio.createGain();
    o.frequency.value = hz;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + life);
    o.connect(g);
    g.connect(audio.destination);
    o.start(t);
    o.stop(t + life + 0.03);
  }
  function textOf(id, v) {
    const button = $(id).querySelector('span,b');
    if (button.textContent !== v) button.textContent = v;
  }
  function stopInput() {
    for(const {button} of touchButtons.values()) button.classList.remove('held');
    touchButtons.clear();
    aimFinger=null;
    unlock();
    keys.clear();
    pointer = joy = null;
    firing = false;
    firePointer = dest = null;
    tapFire = 0;
    manualAim = tubePointer = mouseAim = aimOrigin = null;
  }
  function sync() {
    cancelAnimationFrame(raf);
    then = 0;
    stopInput();
    syncSound();
    if (el.open || document.hidden) return;
    if (mode === 'sea' && r) update();
    raf = requestAnimationFrame(loop);
  }
  function hide() {
    el.close();
    el.replaceChildren();
    panel = '';binding=null;

    sync();
  }
  function modal(name, label, content, kicker = '黑潮封锁', back = null) {
    stopInput();
    cancelAnimationFrame(raf);
    panel = name;if(name!=='settings')binding=null;
    GameScreens.page(el,{name,label,kicker,body:content,back,button,ico});
    syncSound();
  }
  el.addEventListener('cancel', (e) => {
    e.preventDefault();
    close();
  });
  el.addEventListener('click', (e) => {
    if (e.target === el) close();
  });

  let manualAim = null,
    tubePointer = null,
    mouseAim = null,
    aimOrigin = null;
  let firing = false,
    firePointer = null,
    tapFire = 0,
    dest = null,
    started = false,
    opening = false,
    storeTab = 0;
  const cash = (n) => n.toLocaleString('zh-CN')+' 币';
  const artCell = (i) => (i % 3) * 50 + '% ' + Math.floor(i / 3) * 50 + '%';
  const icon = (i) =>
    i > 8
      ? '<i class="thumb freight" style="background-position:' +
        (((i - 9) % 4) * 100) / 3 +
        '% ' +
        (Math.floor((i - 9) / 4) * 100) / 3 +
        '%"></i>'
      : '<i class="thumb equipment" style="background-position:' + artCell(i) + '"></i>';
  const boat = i => '<img class="boatArt" src="'+mediaURL('assets/'+(i?'berth'+i:'hull'+(data.yard?.level||0))+'.webp')+'" alt="">';
  const manifest = (arr) =>
    arr.length
      ? '<div class="rowlist">' +
        arr.map((i) => '<span>' + itemArt(i) + A.goods[i][0] + '</span>').join('') +
        '</div>'
      : '';
  const ledger = (...items) =>
    '<div class="ledger">' +
    items.map(([k, v]) => '<span><strong>' + v + '</strong>' + k + '</span>').join('') +
    '</div>';
  const hullName=s=>Refit.level(s)?Refit.spec(s).name:A.ships[s.ship].name;
  const fleetName = (s) => s.swim?'泅渡':hullName(s) + ' · ' + A.guns[s.gun].name;
  function title() {
    mode = 'landing';
    r = null;
    $('world').hidden = true;
    $('landing').hidden = false;
    text('localStatus', ephemeral ? '临时进度 · 备份' : unsaved ? '未保存 · 备份' : '本机自动保存');
    const s = data.run || data;
    text('bank', cash(data.cash));
    $('readyKit').innerHTML=gearSlots(s);
    $('career').innerHTML=rankBar(data);
    $('localStatus').hidden=!ephemeral&&!unsaved;
    West.menu(data);
    sync();
  }
  function close() {
    if (busy) return;
    if (panel === 'offer') {
      result(data.last);
      return;
    }
    if (panel === 'result') {
      title();
      hide();
      return;
    }
    if (panel === 'surrender') {
      pause();
      return;
    }
    hide();
  }
  function manual() {
    modal(
      'manual',
      '狂疯水世界',
      [
        ['地图与等级','点击开始行动旁的地图名。初始开放港口，2 级解锁断桥航道，4 级解锁北方封锁线。成功撤离至少获得 100 经验，点击大厅左下角查看战绩。'],
        ['泅渡','无船时以泅渡入场，水中只能游动、打捞和登岸。疾泳会消耗体力，也更容易被发现。船坞可购买永久船只，或切换回泅渡。'],
        ['穿戴','头盔和防弹衣各有耐久，回港后可在战术配装里维修。胸挂能增加入场备弹，加快换弹和包扎。重装备降低步速和泳速。'],
        ['瞄准与开火','左手拖动移动，右手滑动转身和瞄准，按住开火键射击。点瞄准可放大视野。子弹会被墙和集装箱挡住，打移动中的船要留提前量。只有旗舰重炮会标出落区。'],
        ['靠岸','第一趟可以直接登上修造厂。点搜查，物品会逐件露出来。守卫能听见脚步和翻包声。移动、开火或受伤都会打断翻找。'],
        ['随身物资','点负重查看明细。选中物品后点目标位置，或把图片直接拖到左侧分区。胸挂和口袋里的药品与震撼弹可快取。'],
        ['枪与补给','点弹药数换弹。两把长枪和随身手枪都有独立挂点。备弹用完后，换弹会尝试打开胸挂或口袋里匹配的弹药。'],
        ['保全与装运','贵重小件放进安全箱，行动失败也会入库。驾船靠岸可在露天码头吊运重物。回船以后，用船舱封箱保全更多货物。'],
        ['从哪里撤','从南侧码头下水或上船，前往绿色航标灯，停留到撤离。路上的漂浮物可以靠近后点打捞，收缆时别开太远。阵亡或超时会丢失随身枪械和没送回的货物。'],
        ['重建港口','把修造厂的建材带回，点建造，拆解后就能建工场。抢下岸上电台再撤离，驻地会在之后每次成功返港时运来材料。海事救护站还有人等你接应。'],
        ['往深处走','侧厅的配电箱控制保险库和货梯。拿到渡口的门卡就能进保税库。北边的旗舰守着港钥。出港时点切换地图，可以去断桥或北方。'],
        ['驾驶支线','在地图选择页点驾驶支线，能接西堤救援、断桥截击和冰海突围。左手掌舵，按住前方目标射击，也可以拖动开火键微调。'],
        ['电脑','WASD 移动，鼠标移动观察，右键开镜，左键射击。F 互动，R 换弹，C 蹲伏，1 / 2 主副武器，E 治疗，G 投掷，Shift 冲刺，M 地图，Tab 背包。海上 T 鱼雷，C 船员技能。可在操控设置中改键。'],
        ['存档', ephemeral ? '当前浏览器无法保存进度。结算后点港口的临时进度，下载或复制备份。刷新前请先备份。' :
          '切到后台自动暂停。换设备前请先结算，在港口的操控设置中备份进度。'],
      ]
        .map((i) => entry(...i))
        .join('') +
        button('close', '知道了', 'hot wide') +
        '' ,
      '海陆搜打撤　/　单人',
    );
  }
  function pause() {
    persist();
    modal(
      'pause',
      '暂停行动',
      desc(fleetName(r) + '　·　' + cash(A.value(r.cargo)) + ' 未撤出') +
        pair(button('close', '继续战斗', 'hot'), button('map', '战术海图')) +
        button('controls','操控设置','wide')+
        pair(button('manual', '操作指南'), button('sound', data.sound ? '关闭音效' : '开启音效')) +
        button('home', ephemeral ? '暂回港口' : '保存并回港', 'wide') +
        button('surrender', '放弃行动', 'wide loss') +
        desc(ephemeral?'刷新或离开此页会丢失进度。撤离回港后可手动备份。':
          unsaved?'进度尚未保存。请检查浏览器空间以及其他窗口。':'进度保存在本机。前往绿灯撤离，带回随身物资。'),
      A.maps[r.zone][0] + '　/　' + duration(r.seconds),
    );
  }
  const C = Coast;
  const tagOf = (k) =>
    '<span class="grade" style="color:' +
    C.colors[A.goods[k][3]] +
    '">' +
    C.grades[A.goods[k][3]] +
    '</span>';
  function tile(i){
    const sheet=i>=36?'workshop':'salvage';
    return '<i class="thumb stockArt" style="background-image:url('+mediaURL('assets/'+sheet+'.webp')+');background-position:'+i%6*20+'% '+Math.floor(i%36/6)*20+'%"></i>';
  }
  // Each equipment SKU maps to a shared still-life illustration. Lot IDs share art but retain grade and quantity.
  const devices=[
    [3,1,28,61,29,57,1,8,1,28,27],[25,26,24,25,25,24,24,24,24,24,25],
    [70,12,14,70,70,12,12,14,71,17,71],[21,21,22,21,23,21,23,50,22,22,22],
    [35,35,34,35,35,34,35,34,35,34,34],[19,18,18,19,18,18,20,20,20,18,18],
    [33,33,33,27,33,33,33,33,27,27,27],[32,32,30,30,31,31,31,32,32,31,32]
  ];
  const families=[
    [0,1,2,3,4,5,54,56,6,9,10,11],
    [27,57,60,1,15,65,3,3,0,1,7],
    [54,56,55,56,57,57,54,54,54,6,27],
    [10,52,10,53,10,53,11,10,10,53,53],
    [14,70,12,71,13,71,14,17,14,13,14],
    [36,37,38,43,40,39,42,43,41,26,15],
    [62,60,60,62,63,63,60,61,60,62,61],
    [48,46,45,44,46,11,46,48,45,10,53]
  ];
  function materialArt(t,id){
    if(t.assembly)return families[t.f][(id-240)%11];
    const table=[[/保险丝/,52],[/天线|雷达/,22],[/感器|探头/,48],[/传动轴|凸轮轴|曲轴/,55],[/盘传|罗盘/,47],[/阀|管件/,7],[/发电机|发动机|空压机/,8],[/门铰|合页/,58],[/锈脂/,63],[/浮筒|航标/,21],[/防护服|潜水服/,43],[/海图/,46],[/线组|线缆/,11],[/绳|缆绳|吊带/,16],[/链/,2],[/管|阀|弯头/,7],[/救生衣/,66],[/六分仪/,49],[/镜|相机/,50],[/电缆|线束|线圈/,11],[/水泥|砂/,5],[/木|地板/,3],[/砖/,4],[/圈|封条/,57],[/齿轮/,6],[/轴承/,54],[/电机/,9],[/螺|销/,59],[/手套/,36],[/纱布|棉|敷料/,70],[/眼罩|护目/,37],[/绷带/,12],[/包|袋/,17],[/面罩/,38],[/药|水溶|生理/,13],[/背心/,41],[/漆/,60],[/脂|蜡/,63],[/胶/,61],[/渔网/,68],[/仪|表|测距/,45],[/罗经/,47]];
    return table.find(([re])=>re.test(t.name))?.[1]??[0,3,6,10,14,15,62,44][t.f];
  }
  function itemArt(k) {
    const a=F.armIndex(k);
    if(a)return '<i class="thumb meshGun" style="background-image:url('+mediaURL('assets/profile'+a+'.webp')+')"></i>';
    if(k===S.fuses||k<F.offset||F.equipment(k))return '<i class="thumb meshStock" style="background-image:url('+mediaURL('assets/cache10/'+k+'.webp')+')"></i>';
    const detail=F.spec(k);
    return tile(materialArt(detail.t,Math.floor((k-F.offset)/100)));
  }

  function itemLine(k, buttons = '', more = '', qty = 1) {
    const [name, price, cell, grade, kg, kind, info] = A.goods[k];
    const part = A.designs.find((spec, i) => spec.parts.includes(k) && !data.built.includes(i));
    if (part) more += '<p class="component">改装用料 · ' + part.name + '</p>';
    return (
      '<div class="lootLine" style="--grade:' +
      C.colors[grade] +
      '">' +
      '<button class="magnify" aria-label="查看'+esc(name)+'" data-a="detail '+k+'">'+itemArt(k)+'</button>'+
      '<div class="lootDesc"><strong>' +
      name +
      (qty > 1 ? ' × ' + qty : '') +
      '</strong><small>' +
      tagOf(k) +
      ' · ' +
      L.weight(Math.round(kg*1000))+' · '+L.volume(A.goods[k][7])+' · ' +
      cash(price) +
      '</small>' +
      '<p>' +
      info +
      '</p>' +
      more +
      '</div>' +
      (buttons ? '<div class="trade">' + buttons + '</div>' : '') +
      '</div>'
    );
  }
  function detail(k) {
    if(!el.open||!Number.isInteger(k)||!A.goods[k])return;
    const [name,price,,grade,kg,kind,note]=A.goods[k],w=F.arms[F.armIndex(k)],lot=F.spec(k);
    const box=document.createElement('dialog');
    const stats=F.armIndex(k)?ledger(['弹匣',w[3]+' 发'],['单发',w[1]],['换弹',w[5]+' 秒']):
      lot?ledger(['包装',lot.units+' 件'],['可拆解',lot.t.unit+' × '+lot.count]):'';
    box.className='detailView'+(F.armIndex(k)?' firearm':'');box.setAttribute('aria-label',name);
    box.innerHTML='<article style="--grade:'+C.colors[grade]+'"><figure class="turntable">'+(F.armIndex(k)?'<img alt="'+name+'" src="'+mediaURL('assets/profile'+F.armIndex(k)+'.webp')+'">':itemArt(k))+'<span>拖动旋转</span></figure>'+
      '<div><small>'+kind+'　/　'+C.grades[grade]+'</small><h2>'+esc(name)+'</h2><p>'+note+'</p>'+stats+
      '<footer><b>'+cash(price)+'</b><span>'+L.weight(Math.round(kg*1000))+' · '+L.volume(A.goods[k][7])+'</span></footer></div>'+
      '<button aria-label="返回物资列表" class="close">'+ico('back')+'</button></article>';
    GameScreens.inspect(box,()=>Depot.restore());
    Counter.show(box.querySelector('figure'),k);
  }
  function orders(p){
    const d=F.delivery(p),n=p.stations||[];
    return heading('港务委托')+desc('单次撤离带回'+d.quota+'份'+F.lines[d.family][0]+'，另付'+cash(d.bounty)+'。货物归你。已完成 '+(p.jobs||0)+' 单。')+
      '<details class="owned"><summary>货运站通行记录　'+n.length+' / 20</summary>'+
      S.tracks.map((line,j)=>'<p>'+line+'　'+S.stops.slice(j*5,j*5+5).map((stop,i)=>n.includes(j*5+i)?'<b style="color:#77e5bf">'+stop+'</b>':stop).join('　')+'</p>').join('')+'</details>';
  }
  function inventory(){
    storeTab=3;
    Depot.render(data,{ico,button,itemArt,modal,cash,esc});
  }
  let filter = '全部';
  function book() {
    const categories = ['全部', '补给', '武器', '贵重', '其他'];
    const list = A.goods
      .slice(0, F.core)
      .map((v, i) => i)
      .filter(
        (i) =>
          filter === '全部' ||
          (filter === '其他' ? !categories.includes(A.goods[i][5]) : A.goods[i][5] === filter),
      );
    modal(
      'fleet',
      '物资目录',
      desc('按用途查找装备。配件可以整件出售，也能拆开用于港口建设。') +
        button('library 0', '原料与回收价格', 'wide buy') +
        F.supplies.map(([label],i)=>'<details class="footGear"><summary>'+label+'装备</summary>'+Array.from({length:11},(_,j)=>itemLine(F.total+i*11+j)).join('')+'</details>').join('')+
        '<details class="footGear"><summary>登岸装备 · 10 件</summary>' +
        F.outfit.map(k => itemLine(k)).join('') +
        '</details>' +
        '<div class="tabs">' +
        categories.map((v, i) => button('filter ' + i, v, v === filter ? 'chosen' : '')).join('') +
        '</div>' +
        list
          .map((k) =>
            itemLine(
              k,
              '',
              '<p class="source">' +
                (data.found.includes(k) ? '已带出　' : '') +
                (k === 6 ? '击沉旗舰后打捞' : C.hints(k).join('、') || '巡逻艇残骸') +
                '</p>',
            ),
          )
          .join(''),
      '港口　/　已带出 ' + data.found.length + ' 种',
      'dock 3',
    );
  }
  let zone='arms';
  function cargo(z,index){
    const s=mode==='sea'?r:data;
    if(!s||s===data&&data.run)return;
    zone=CargoUI.render(s,z,index,{ico,button,itemArt,modal,cash,esc,back:null,onMove:(i,dest)=>action('moveItem '+i+' '+dest)});
  }
  function chartOptions(world) {
    if (!O.bay(world))
      return (
        heading('可登陆地点') +
        '<div class="landing-list">' +
        O.sitesFor(world)
          .map((s) => button('site ' + s.id, esc(s.name), s.id === world.mark ? 'marked' : ''))
          .join('') +
        '</div>' +
        (world.sector != null ? desc('驶过边界自动换区，可以原路返回。已经过 ' + world.visited.length + ' 个航区。') : '')
      );
    return (
      '<div class="districts">' +
      C.areas
        .map(
          ([name, risk, what, hint], i) =>
            '<details ' +
            (typeof world.mark === 'number' && C.sites[world.mark].area === i ? 'open' : '') +
            '><summary>' +
            name +
            ' <span>' +
            risk +
            '　·　' +
            what +
            '</span></summary>' +
            desc(hint) +
            '<div class="landing-list">' +
            C.sites
              .filter((a) => a.area === i)
              .map((s) =>
                button(
                  'site ' + s.id,
                  s.name + (world.rooms?.[s.id]?.secured ? ' · 已接管' : ''),
                  world.mark === s.id ? 'marked' : '',
                ),
              )
              .join('') +
            '</div></details>',
        )
        .join('') +
      '</div>'
    );
  }
  function map(preview = false) {
    if (!preview && walking()) return floorPlan();
    const world = preview ? A.launch(A.profile(), 390) : r;
    if (preview)
      V.load().then(() => {
        if ($('big') && panel === 'chart') V.chart($('big'), world);
      });
    if (preview) A.order(world, data.task);
    const boss = world.enemies.some((e) => e.kind === 3);
    const options = world.gates.map((g, i) =>
      button(
        'pin exit' + i,
        g.name + '<small>撤离 ' + g.time + ' 秒</small>',
        world.mark === 'exit' + i ? 'marked' : '',
      ),
    );
    if (!world.cargo.includes(6))
      options.unshift(
        button(
          'pin flag',
          world.fleet ? '浮标会战' : boss ? A.maps[world.zone][1] : '港钥' + '<small>打捞</small>',
          world.mark === 'flag' ? 'marked' : '',
        ),
      );
    if (world.loot.some((o) => o.wreck))
      options.unshift(button('pin wreck', '沉船遗物', world.mark === 'wreck' ? 'marked' : ''));
    if (!preview && (A.runner(world) || world.loot.some((o) => o.prize)))
      options.unshift(
        button(
          'pin runner',
          A.runner(world) ? '灰鲭号<small>' + duration(A.deliveryTime(world)) + '</small>' : '金条',
          world.mark === 'runner' ? 'marked' : '',
        ),
      );
    modal(
      'chart',
      port(world),
      '<canvas width="760" height="760" id="big" aria-label="战术海图"></canvas><div class="legend"><span class="win">绿圈 撤离</span><span class="loss">红色 敌船</span><span style="color:var(--glow)">橙色 旗舰</span><span>白色 我</span></div>' +
        desc(
          preview
            ? '点蓝色方块或展开下方港区，选一处作为出发航标。敌船位置每局会变。'
            : '点海图设置航标。蓝方块可登岸，黄方块要门卡，绿圈可撤离。',
        ) +
        (preview ? '' : '<div class="routes">' + options.join('') + '</div>') +
        chartOptions(world),
      preview ? '出港前勘图　/　南锚地起航' : '选择航标　/　战局暂停',
      preview ? 'dock 0' : null,
    );
    V.chart($('big'), world);
    $('big').onclick = (e) => {
      const rect = e.currentTarget.getBoundingClientRect(),
        m = (A.limit * 2 + 440) / rect.width;
      const p = {
        x: (e.clientX - rect.x - rect.width / 2) * m,
        y: (e.clientY - rect.y - rect.height / 2) * m,
      };
      const goals = preview
        ? []
        : [
            ...world.gates,
            A.runner(world) || world.loot.find((o) => o.prize),
            world.enemies.find((o) => o.kind === 3) || world.loot.find((o) => o.k === 6),
          ].filter(Boolean);
      const nearest = A.nearest(p, goals.concat(O.sitesFor(world)));
      if (A.distance(p, nearest) < 285) {
        if (nearest.area !== undefined) action('site ' + nearest.id);
        else if (nearest.kind === 4 || nearest.prize) pin('runner');
        else pin(nearest.name ? 'exit' + world.gates.indexOf(nearest) : 'flag');
      } else tip(preview ? '选蓝方块标记物资点。' : '请选择物资点、绿色撤离点或橙色港钥。');
    };
  }

  function lot(kind, item, i) {
    const equipment = kind === 'kit',
      vessel = kind === 'ship';
    if(vessel&&i){
      const n=data.tuning[i];
      item={...item,hp:item.hp+22*n,speed:item.speed*(1+.06*n),description:item.description+'　强化 '+n+'/3'};
    }
    if(vessel&&i===0&&data.yard?.level){
      const h=Refit.hulls[data.yard.level];
      item={...item,name:h.name,kind:h.kind,hp:item.hp+h.hp,speed:item.speed*h.speed,description:'船坞改建 · '+h.slots+' 个设施位，沉没后可再次出航。'};
    }
    const name = equipment ? item[0] : item.name;
    const img = vessel ? button('vessel3d '+i,boat(i),'vesselLook') : icon(equipment ? i + 3 : Math.min(2, i));
    const cost = equipment ? item[1] : item.price;
    const fitted = equipment ? data.kit[i] : data[kind] === i&&(!vessel||!data.swim),
      owned = !equipment && ((!i&&!vessel)||data[kind+'s'][i]>0);
    const locked = kind === 'gun' && i === 3 && data.keys.length < 3 && !data.cycle;
    const summary = equipment
      ? item[2]
      : vessel
        ? item.kind +
          ' · ' +
          knots(item.speed) +
          ' 节 · 船体 ' +
          (item.hp + 10 * data.base[0] + (A.facilities(data)[1]?15:0)) +
          ' · ' +
          L.hull({ ...data, ship: i, swim:false })/1000 + ' kg'
        : '单发 ' + item.power + ' · 射程 ' + Math.round(item.range * .23) + ' 米';
    const control = fitted
      ? equipment
        ? '退回费用'
        : '已装备'
      : owned
        ? vessel?'选用':'装船'
        : locked
          ? '需三把钥匙'
          : (vessel?'购买 ':'')+cash(cost);
    return (
      '<div class="lot ' +
      (fitted ? 'fitted' : '') +
      '">' +
      img +
      '<div class="product"><strong>' +
      name +
      '</strong><small>' +
      summary +
      '</small>' +
      (equipment ? '' : '<small>' + item.description + '</small>') +
      '</div>' +
      button(
        'fit ' + kind + ' ' + i,
        control,
        fitted ? 'chosen' : owned ? 'buy' : '',
        locked || (fitted && !equipment) || (!fitted && !owned && data.cash < cost),
      ) +
      '</div>'
    );
  }
  function yard(slot=0,preview=null){
    if(data.run)return;
    const y=data.yard||Refit.blank(),level=y.level;
    if(!Refit.hulls[preview])preview=level;
    const h=Refit.hulls[preview],next=Refit.hulls[level+1],current=Refit.hulls[level];
    if(slot>=current.slots||slot<0)slot=0;
    const choose=(list,cmd,selected)=>'<div class="berthTabs">'+list.map((a,j)=>button(cmd+j,a,j===selected?'selected':'')).join('')+'</div>';
    const route=choose(Refit.hulls.map((v,j)=>v.name+(data.ships[0]&&j===level?' ✓':'')),'hullPreview ',preview);
    const base=A.ships[0],ship={...data,swim:false,ship:0,yard:{...y,level:preview,fit:[0,0]}};
    const profile='<figure class="vesselArt turntable"><span>拖动旋转</span><img alt="'+h.name+'号船体示意" src="'+mediaURL('assets/hull'+preview+'.webp')+'"><figcaption>'+h.kind+'　·　'+(data.ships[0]&&level===preview?'现有船型':'船型预览')+'</figcaption></figure>'+
      ledger(['船体',base.hp+h.hp+data.base[0]*10+(A.facilities(data)[1]?15:0)],['航速',knots(base.speed*h.speed)+' 节'],['货舱',L.hold(ship)/1000+' L'],['设施位',h.slots]);
    const action=!data.ships[0]?button('returnTug','购买鸬鹚号　'+cash(base.price),'hot wide',data.cash<base.price):data.ship||data.swim?button('returnTug','换回'+current.name+'号','hot wide'):next?button('yardChange -1 '+(level+1),'改建为'+next.name+'号　'+cash(next.cost),'hot wide',data.cash<next.cost):desc('远星号已完成全部船体改建。');
    const parts=Refit.parts.map(({name,desc,price},id)=>{
      const on=y.fit[slot]===id,paid=y.owned[slot]&(1<<id);
      if(!id&&!y.fit[slot])return '';
      return '<div class="fixture '+(on?'installed':'')+'">'+(id?[null,icon(1),icon(2),tile(8),icon(8)][id]:'')+
       '<div><b>'+name+'</b><p>'+desc+'</p></div>'+button('yardChange '+slot+' '+id,on?'已装':!id?'拆下':paid?'重装':cash(price),on?'chosen':'buy',on||!!data.ship||data.swim||!paid&&price>data.cash)+'</div>';
    }).join('');
    const installs=current.slots?choose(y.fit.slice(0,current.slots).map((n,j)=>(j?'后部':'前部')+' · '+Refit.parts[n].name),'yard ',slot)+parts:
      heading('改建后开放甲板')+desc('海燕号开放前部设施位，银湾号增加后部设施位。可选联动炮塔、自动炮塔、应急泵站或货架。')+
      button('hullPreview 3','查看豪华游轮','buy wide');
    modal('workshop','船体与甲板','<div class="shipworks"><section>'+route+profile+action+
     button('row','双桨绕标训练','wide buy')+desc('改建和设施永久保留。设施分位置购买，出港时补满。随船装备仍有损失风险。')+'</section><section>'+installs+
     button('dock 4','主炮与船体配件','wide')+'</section></div>',cash(data.cash)+'　/　'+(data.ships[0]?current.name+'号':'船型预览'),'dock 1');
    Counter.show(el.querySelector('.vesselArt'),'boat/0/'+preview);
  }
  function rankBar(state){
    const q=A.rank(state);
    return ico('badge')+'<span class="rankBar"><span><strong>Lv. '+q.level+'</strong><small>'+q.earned+' / '+q.need+' XP</small></span>'+
      '<i><b style="width:'+100*q.earned/q.need+'%"></b></i></span>';
  }
  function progress(o){
    const q=o.progress;
    if(!q)return '';
    const message=q.opened.length?'解锁　'+q.opened.join('、'):q.level>q.before?'升至 Lv. '+q.level:'距升级还差 '+q.remaining+' 经验';
    return '<section class="xpResult">'+rankBar(data)+'<strong>经验 +'+q.amount+'</strong><span>'+message+'</span></section>';
  }
  function maps(){
    if(data.run)return;
    Haven.close();
    const q=A.rank(data);
    const choices=A.maps.map(([name,boss],i)=>{
      const locked=!A.unlocked(data,i), active=data.zone===i&&!locked;
      const label=locked?ico('lock')+'Lv. '+A.required[i]:active?'已选择':'可进入';
      const detail=['搜刮船厂，带回第一批物资','避开水雷，穿过雾中航道','突破双舰护航，夺回港钥'][i];
      return button('region '+i,
        '<span class="areaState">'+label+'</span><span class="mapCopy"><small>'+
        (locked?'还需 '+(A.threshold(A.required[i])-q.xp)+' 经验':data.keys.includes(i)?'港钥已交还':'旗舰　'+boss)+
        '</small><strong>'+name+'</strong><span>'+detail+'</span></span>',
        'areaArt a'+i+(active?' current':''),locked);
    }).join('');
    modal('maps','选择地图','<div class="mapGrid">'+choices+'</div>'+
      '<footer class="mapOptions"><span>成功撤离 +100 经验</span>'+
      button('landmarks','港口航标')+button('sideRoutes','驾驶支线')+button('record','战绩')+'</footer>',
      'Lv. '+q.level+'　'+q.earned+' / '+q.need+' XP');
  }
  function dock(tab = 0) {
    if (data.run) {
      tip('战局未结束，请先继续突围。');
      return;
    }
    storeTab = tab;
    if(!tab)return maps();
    if(tab===3)return inventory();
    const menus = ['地图', '船市', '船员', '仓库', '改装'];
    const tabs =
      '<div class="tabs">' +
      menus.map((k, n) => button('dock ' + n, k, n === tab ? 'chosen' : '')).join('') +
      '</div>';
    let page = '';
    if (tab === 1) {
      page =
        pair(button('yard','船体与炮塔','hot'),button('row','双桨绕标训练','buy'))+
        (data.swim?desc('当前为泅渡，无法使用舰炮和压舱格。船只购买后永久保留。'):entry(fleetName(data),'船体与改造永久保留，舰炮和补给有损失风险。',button('fit swim 0','改用泅渡')))+
        (!data.swim&&data.ship?entry('船体强化 '+Refit.rank(data)+'/3','每级船体 +22，航速 +6%。',Refit.cost(data)?button('tune','强化 '+cash(Refit.cost(data)),'buy',data.cash<Refit.cost(data)):''):'')+
        [
          ['船只', 'ship', A.ships],
          ...(data.swim?[]:[['舰载武器','gun',A.guns],['随船补给','kit',A.kits]]),
        ]
          .map(
            ([head, k, list]) =>
              (k==='ship'?'<div class="lineup">':heading(head)+'<div class="stores">') + list.map((v, i) => lot(k, v, i)).join('') + '</div>',
          )
          .join('');
    } else if (tab === 2) {
      page =
        desc('出发前选择一位搭档。') +
        '<div class="stores">' +
        A.crew
          .map(([name, role, perk], i) =>
            button(
              'fit crew ' + i,
              pic(i) +
                '<span><strong>' +
                name +
                '　' +
                role +
                '</strong><small>' +
                perk +
                '</small></span><em>' +
                (i === data.officer ? '值班' : '') +
                '</em>',
              'stockline ' + (i === data.officer ? 'chosen' : ''),
            ),
          )
          .join('') +
        '</div>';
    } else if (tab === 4) {
      page =
        pair(button('yard','船体与炮塔','hot'),button('row','双桨绕标训练','buy'))+
        desc('从仓库取零件，出一次工钱就能永久解锁。每次出港只能装一套。') +
        A.designs
          .map((spec, i) => {
            const owned = data.built.includes(i),
              ready = spec.parts.every((k) => data.stash.includes(k)),
              on = data.mod === i;
            return (
              '<div class="workbench">' +
              entry(
                spec.name,
                spec.note,
                button(
                  'install ' + i,
                  on ? '卸下' : owned ? '装船' : '改装 ' + cash(spec.cost),
                  on ? 'chosen' : owned ? 'buy' : 'hot',
                  !owned && (!ready || data.cash < spec.cost),
                ),
              ) +
              (owned
                ? ''
                : spec.parts
                    .map(
                      (k) =>
                        '<div class="part">' +
                        icon(A.goods[k][2]) +
                        '<span>' +
                        A.goods[k][0] +
                        '<small>' +
                        C.hints(k).slice(0, 2).join('、') +
                        '</small></span><b class="' +
                        (data.stash.includes(k) ? 'win' : '') +
                        '">' +
                        (data.stash.includes(k) ? '已入库' : '缺件') +
                        '</b></div>',
                    )
                    .join('')) +
              '</div>'
            );
          })
          .join('');
    }
    modal(
      'fleet',
      ['地图','船坞整备','选择搭档','物资仓库','船体改装'][tab],
      tabs +
        page +
        '<div class="bill"><div>' +
        fleetName(data) +
        '<span>行动风险 ' +
        cash(A.price(data)) +
        '</span></div>' +
        button('start', '出港 · ' + port(data), 'hot') +
        '</div>',
      port(data)+'　/　港钥 ' + data.keys.length + ' / 3　　' + cash(data.cash),
    );
    el.classList.add('portStore','tab'+tab);

  }
  function refreshStore(msg) {
    const pos = el.scrollTop;
    title();
    dock(storeTab);
    el.scrollTop = pos;
    persist();
    if (msg) tip(msg);
  }
  function record() {
    modal(
      'record',
      '行动档案',
      '<div class="careerStats">'+rankBar(data)+'</div>'+
      desc('成功撤离 +100，每件带出物资 +5（最多 25），每个击倒或击沉 +10（最多 40）。带回新港钥、完成合同或夺下新驻地等可再得 25。失败时每个击倒或击沉 +5，主动放弃不结算。')+heading('三把港钥')+
      desc('击沉下列旗舰，用绿圈撤出港钥。三把集齐，封锁解除，船市开放港防重炮。') +
        A.maps
          .map(([name, flag], i) =>
            entry(
              name + '　/　' + flag,
              data.keys.includes(i) ? '港钥已交还' : '港钥在旗舰上',
              button('region ' + i, A.unlocked(data,i)?'备战':'Lv. '+A.required[i]+' 解锁', 'buy', !!data.run||!A.unlocked(data,i)),
            ),
          )
          .join('') +
        (data.keys.length === 3
          ? button('cycle', '进入下一轮封锁', 'wide hot') +
            desc('保留仓库、钱包与重炮购买资格。下一轮重新夺钥，敌舰装甲和火力会增强。')
          : '') +
        heading('航海记录') +
        ledger(['成功撤离', data.wins], ['沉船', data.losses], ['最高带出', cash(data.best)]) +
        data.log
          .map((o) =>
            entry(
              A.maps[o.zone][0] + ' · ' + (o.won ? '撤离' : '失守'),
              duration(o.seconds) +
                '　击沉 ' +
                o.kills +
                ' 艘　' +
                (o.won ? '带出 ' + cash(A.value(o.cargo)) : '损失 ' + cash(o.stake + A.value(o.cargo))),
            ),
          )
          .join('') +
        (data.archive ? desc('原航海记录已随档案保留。') : '') +
        button('close', '返回', 'wide'),
      '第 ' + (data.cycle + 1) + ' 轮　/　' + data.keys.length + ' 把已交还',
    );
  }

  function pin(tag) {
    if (tag === 'near') A.toExit(r);
    else A.mark(r, tag);
    hide();
    tell('航标已更新，让航标对准船头');
  }
  function xpLines(o){
    const q=o.progress;
    if(!q)return '';
    const rows=[['撤离',o.won?100:0],['带出物资',q.haul],['战斗',q.combat],['额外目标',q.objective]].filter(([k,n])=>n);
    return rows.length?desc(rows.map(([k,n])=>k+' +'+n).join('　 /　 ')+'　 XP'):desc('本次行动未获得经验。');
  }
  function result(o) {
    persist();
    mode = 'report';
    $('drifting').hidden = true;
    $('hud').hidden = false;
    $('notice').hidden = true;
    $('prompt').hidden = true;
    const worth=A.value(o.cargo),saved=o.protectedItems||[];
    const kept=[...(o.won?o.cargo:saved),...(o.sealed||[]),...(o.recovered||[])];
    const secured=A.value(kept),loss=o.won?0:worth;
    const priority=kept.slice().sort((a,b)=>A.goods[b][1]-A.goods[a][1]);
    const line=(name,arr)=>'<span>'+name+' <b>'+arr.length+'</b> 件</span>';
    const reportBar=kept.length?
      '<div class="securedLine">'+ico('lock')+line('入库',kept)+
      '<i></i>'+[...new Set(priority)].slice(0,4).map(k=>'<span class="manifestArt" title="'+esc(A.goods[k][0])+'">'+itemArt(k)+'</span>').join('')+
      (saved.length?'<em>安全箱 '+saved.length+' 件</em>':'')+
      '<strong>'+cash(secured)+'</strong></div>':'';
    const rest=o.won&&saved.length?o.cargo.slice():o.cargo;
    if(o.won)for(const k of saved){const idx=rest.indexOf(k);if(idx>=0)rest.splice(idx,1);}

    const message = o.grand
      ? '<div class="banner"><strong>零号港解封</strong><p>三座绞盘同时转动。等了整整一夜的两百多人，终于能乘船离开。港防重炮已在船市上架。</p></div>'
      : o.fresh
        ? '<div class="banner">交还' +
          A.maps[o.zone][0] +
          '港钥，已找回 ' +
          data.keys.length +
          ' / 3 把。</div>'
        : '';
    const lost = [
      o.gun && A.guns[o.gun].name,
      ...o.kit.map((b, i) => b && A.kits[i][0]),
    ]
      .filter(Boolean)
      .join('、');
    modal(
      'result',
      o.rescue?.ok
        ? '救援结束'
        : o.naval && o.won
          ? o.reason
          : o.won
            ? o.fresh
              ? '港钥已送达'
              : '成功撤离'
            : o.reason === '封锁合拢'
              ? '错过撤离'
              : o.reason === '岸上阵亡'
                ? '岸上阵亡'
                : o.reason==='弃船'?'已放弃行动':o.swim?'未能撤离':'行动失败',
      '<section class="reportGrid"><div class="haul">'+
       '<small>'+(o.won?'入库货值':'损失货值')+'</small><div class="haulValue">'+cash(o.won?secured:loss)+'</div>'+
       ledger(['击倒',o.boardKills||0],['击沉',o.kills],['用时',duration(o.seconds)])+
       progress(o)+'</div><div class="trace"><canvas id="track" width="890" height="331" aria-label="本局航迹"></canvas>'+
       '<div class="keyline"><span>白点 起航　 <b>×</b> 击沉　 ◎ 终点</span><span>造成伤害 '+o.gunnery.damage+'</span></div></div></section>'+
       reportBar+'<details class="bindings reportDetails"><summary>行动明细　/　'+(o.won?'个人带出 ':'遗失 ')+o.cargo.length+' 件</summary>'+
       (saved.length?heading('安全箱 · 已入库')+manifest(saved):'')+xpLines(o)+
        (o.delivery === 'taken' && o.won ? '<div class="banner">截运成功　·　金条已入库</div>' : '') +
        (o.domain?.bonus?'<div class="banner">'+(o.domain.accepted?'完成港务委托　':'')+(o.domain.newStops.length?'新登记 '+o.domain.newStops.map(i=>S.stops[i]).join('、')+'　':'')+'加付 '+cash(o.domain.bonus)+'</div>':'')+
        debrief(o) +
        message +
        (o.domain?.fresh.length
          ? '<div class="banner">新驻地 · ' + o.domain.fresh.map(F.flagName).join('、') + '</div>'
          : '') +
        (o.domain?.income?desc('驻军送来 '+o.domain.income+' 份材料'):'')+
        (o.rescue
          ? ''
          : o.naval && o.won
            ? desc('舰队回港，战利品已入库。')
            : o.won
              ? desc('从' + esc(o.reason) + '安全返港。武器和货物已入库。')
              : desc(
                  (o.reason === '弃船'
                    ? '已放弃行动。'
                    : o.reason === '封锁合拢'
                      ? '外海已封锁。'
                      : o.reason === '岸上阵亡'
                        ? '未能返回码头。'
                        : o.swim?esc(o.reason)+'。':'被' + esc(o.reason) + '击沉。') +
                    (lost ? '损失 ' + lost + '（' + cash(o.stake) + '）。' : '') +
                    '已购船只、穿戴装备和港内物资均保留。',
                )) +
        (o.won && (o.domain?.fresh.length || o.cargo.some((k) => F.spec(k)))
          ? button('base', '领地 · 拆解和建造', 'wide hot')
          : '') +
        (rest.length?heading(o.won?'携带物资 · 已入库':'未带回物资')+manifest(rest):'') +
        (o.contract
          ? '<div class="notice">' +
            (o.won ? '已收转运款 ' + cash(o.contract * 2) : '另损失转运箱 ' + cash(o.contract)) +
            '</div>'
          : '') +
        (o.grand ? button('record', '查看下一轮封锁', 'wide') : '')+'</details>'+
        '<footer class="reportActions">'+
         button('close','返回港口')+
         (!data.swim && A.unlocked(data,(o.zone+1)%3) && o.won && !o.grand && !o.contract && worth
          ? button('transfer', '转运 '+cash(worth*2),'buy'):'')+
         (kept.length?button('dock 3','去仓库'):button('dock 1','去船坞'))+
         button('dock 0',o.progress?.opened?.length?'查看新地图':'切换地图')+
         button('start','再次行动'+ico('forward'),'hot')+'</footer>',
      A.maps[o.zone][0] + '　/　' + (o.won ? '货物入库' : '未能撤离')+(saved.length?'　安全箱保留 '+saved.length+' 件':''),
    );
    el.classList.toggle('loss',!o.won);
    const canvas = $('track'),
      world = r,
      start = performance.now();
    function replay(t) {
      if (!canvas.isConnected || document.hidden) return;
      const u = V.reduced.matches ? 1 : Math.min(1, (t - start) / 1450);
      V.wakeMap(canvas, world, o, u);
      if (u < 1) requestAnimationFrame(replay);
    }
    replay(start);
    beep(o.won ? 493 : 96, 0.07, 0.6);
    if (o.won) {
      beep(621, 0.06, 0.44, 0.14);
      beep(739, 0.07, 0.61, 0.26);
    }
  }
  let noticeEnd = 0;
  function tell(message, d = 2.25) {
    text('notice', message);
    $('notice').hidden = false;
    noticeEnd = (r?.seconds || 0) + d;
  }
  async function rowDrill(){
    if(mode!=='landing'||parked||busy||data.run)return;
    busy=true;
    try{
      West.host();await V.load();parked=data;data=A.profile();data.sound=parked.sound;
      r=A.launch(data,76);A.sortie(data);Rowing.start(r);
      el.close();el.replaceChildren();panel='';
      $('world').classList.add('rowing');$('rowDrill').hidden=false;
      enterSea();
    }catch(e){finishRange();throw e;}finally{busy=false;}
  }
  function finishRange(){
    if(!parked)return;
    data=parked;parked=null;$('rowDrill').hidden=true;$('world').classList.remove('rowing');$('drill').hidden=true;$('world').classList.remove('training');
    stopInput();view.reset();title();
  }
  function selectArm(i){
    const m=r.marine;
    if(i<0||i>=F.arms.length||!Number.isInteger(i))return;
    F.equip(m,i);m.inspectGun=0;m.mag=S.weapon(m)[3];F.ammo(m).reserve[i]=120;
    for(const [j,b] of [...$('racks').children].entries())b.setAttribute('aria-pressed',j===i);
    started=true;
  }
  async function range(){
    if(mode!=='landing'||parked||busy)return;
    busy=true;
    try{
      West.host();await V.load();
      parked=data;data=A.profile();data.sound=parked.sound;
      r=A.launch(data,76);A.order(r,3);A.sortie(data);S.enter(r,O.sitesFor(r)[0]);
      const l=S.scene(r);
      l.practice=true;l.rail=null;l.survivor=null;l.cases=[];l.power=true;
      l.blocks=l.blocks.filter(b=>b.y<300||b.x<351||b.x>1000);
      l.guards=[[648,994],[720,858],[821,675],[690,548]].map(([x,y])=>({target:true,x,y,k:0,gun:23,cd:0,stun:1e8,hit:0,alert:0,hp:500,max:500}));
      $('racks').innerHTML=['手枪','冲锋枪','步枪','霰弹','精确','AK-47','M4A1'].map((v,i)=>button('arm '+i,v)).join('');
      $('world').classList.add('training');$('drill').hidden=false;
      enterSea();selectArm(0);
    }catch(e){finishRange();tip('靶场加载失败，请检查三维加速设置。');throw e}finally{busy=false}
  }
  function practiceStep(input,dt){
    if(r.row){Rowing.step(r,input,dt);return null;}
    r.seconds+=dt;
    const m=r.marine;
    m.inspectGun=input.fire||m.reload?0:Math.max(0,(m.inspectGun||0)-dt);
    S.tick(r,input,dt);
    m.y=Math.max(m.y,1055);m.x=Math.max(580,Math.min(m.x,860));
    if(F.ammo(m).reserve[m.weapon]<30)F.ammo(m).reserve[m.weapon]=120;
    return null;
  }
  async function begin(role = null) {
    if (opening) return;
    if(!data.run&&L.check(data)){cargo();tip(L.check(data));return;}
    if(!data.run&&data.swim&&data.plan==null&&[1,2].includes(data.task)){
     dock(1);tip('这项任务需要舰炮，请先选船或改为自由探索。');return;
    }
    if(!view.supported()){
      tip('此设备未启用 WebGL，请使用支持三维加速的浏览器打开。');return;
    }
    opening = busy = true;
    try {
      West.host();
      await V.load();
      const fresh = !data.run;
      if (fresh) {
        A.launch(data, crypto.getRandomValues(new Uint32Array(1))[0]);
        A.order(data.run,role!=null?2:data.plan!=null?3:data.task);
        if (!data.run.zone && data.plan != null) {
          A.mark(data.run, data.plan);
          data.plan = null;
        }
      }
      r = data.run;
      A.sortie(data, role);
      if (r.fleet) r.orders = 0;
      if (el.open) {
        el.close();
        el.replaceChildren();
        panel = '';
      }
      if (!ephemeral && !(await persist())) {
        title();
        return;
      }
      enterSea();
    } finally {
      opening = busy = false;
    }
  }
  function enterSea() {
    mode = 'sea';
    started = !!r.drift;
    firing = false;
    noticeEnd = 0;
    tapFire = saved = 0;
    Object.defineProperty(r, 'fx', { value: [], configurable: true, enumerable: false });
    $('world').hidden = false;
    $('landing').hidden = true;
    $('notice').hidden = true;
    $('avatar').style.backgroundPosition = px(r.officer);
    text('boat', hullName(r) + '号');
    view.reset();
    view.paint(r, 0, null);
    sync();
    if (walking()&&!parked) tell('已返回' + (r.lower?S.belowName(S.scene(r)):here().name));
    else if (r.contract) tell('转运中，撤离可收 ' + cash(2 * r.contract), 4);
    else if (r.operation === 1) tell('拦截灰鲭号 · 金条在它的货舱里', 3);
    else if (r.zone === 1) tell('雾里有水雷，别靠近红灯', 3);
  }
  const F = Frontier,
    S = Shore,
    O = Ocean;
  const port = (s) => F.areaName(s.zone, s.sector);
  const here = () => O.sitesFor(r)[r.foot];
  const walking = () => r?.foot != null;

  const gearImage=(i,j)=>'<i class="gearImage" style="background-position:'+j*100/3+'% '+i*100/3+'%"></i>';
  const gearRows=i=>i===3?F.packs:Outfit.rows[i];
  const gearTier=(s,i)=>i===3?s.bag+1:s.wear?.fit[i]||0;
  const gearName=(s,i)=>gearRows(i)[gearTier(s,i)-1]?.[0]||'未穿戴';
  function gearSlots(s,active=-1){
    return Outfit.labels.map((name,i)=>{
     const n=gearTier(s,i),hp=Outfit.hp(s,i);
     const badge=n?'L'+n:'—',condition=n&&i<2?hp+'/'+Outfit.at(s,i)[3]:'';
     return button('packers '+i,(n?gearImage(i,n-1):'<i class="vacant">'+ico(['helm','vest','rig'][i])+'</i>')+
      '<div><small>'+name+'　<b>'+badge+'</b></small><strong>'+gearName(s,i)+'</strong></div>'+
      (condition?'<em style="width:'+100*hp/Outfit.at(s,i)[3]+'%"></em>':''),i===active?'selected':'',!!data.run);
    }).join('');
  }
  // A preview never mutates the saved locker or the equipped item's durability.
  function packers(i=0,preview=0){
    if(data.run||!Number.isInteger(i)||i<0||i>3)return;
    const tier=gearTier(data,i),bag=i===3;
    const selected=gearRows(i)[preview-1]?preview:tier||1;
    const owned=j=>bag?data.bags.includes(j):data.wear.stock[i][j]>=0;
    const price=row=>row[bag?2:1];
    const row=gearRows(i)[selected-1],active=selected===tier,have=owned(selected-1);
    const compare={...data,wear:{...data.wear,fit:[...data.wear.fit]}};
    if(bag)compare.bag=selected-1;else compare.wear.fit[i]=selected;
    const speed=s=>L.pace(s);
    const stat=(key,n,base,max,unit='',low=false)=>{
      const change=+(n-base).toFixed(1);
      const a=Math.min(n,base)/max*100,b=Math.max(n,base)/max*100;
      return '<div class="stat '+(change===0?'same':(low?change<0:change>0)?'better':'worse')+'"><span>'+key+'</span>'+
       '<i style="--base:'+a+'%;--end:'+b+'%"></i><em>'+(change?(change>0?'+':'')+change:'')+'</em><b>'+n+unit+'</b></div>';
    };
    const worn=Outfit.at(data,i),dur=have&&!bag?data.wear.stock[i][selected-1]:row[3];
    const stats=bag?stat('背包容积',row[1],F.packs[data.bag][1],60,' L')+stat('负重上限',L.limit(compare)/1000,L.limit(data)/1000,47,' kg'):
     i===2?stat('换弹缩时',row[4],worn?.[4]||0,30,'%')+stat('额外备弹',row[5],worn?.[5]||0,30,' 发'):
     stat('基础减伤',row[4],worn?.[4]||0,100,'%')+stat('剩余耐久',dur,Outfit.hp(data,i),gearRows(i)[3][3]);
    const meters=stats+stat('随身总重',+(L.snapshot(compare).g/1000).toFixed(2),+(L.snapshot(data).g/1000).toFixed(2),47,' kg',true)+
      stat('负重步速',speed(compare),speed(data),115,'%');
    const note=['仅保护头部。高穿透来弹会降低减伤，耐久耗尽后失效。','保护躯干。插板可吸收余下伤害，重甲会拖慢步行和泅渡。','胸挂容量 '+L.volume(L.rigSize[selected])+'。包扎耗时减少 '+(selected*4.5)+'%。','空包重 '+L.weight(L.bagMass[selected-1])+'，穿戴和弹药都计入随身总重。'][i];
    const fee=Outfit.fee(data,i);
    const items=gearRows(i).map((item,j)=>button('inspectGear '+i+' '+(j+1),
      '<small>L'+(j+1)+'</small>'+gearImage(i,j)+'<span>'+(tier===j+1?'已穿戴':owned(j)?'已拥有':cash(price(item)))+'</span>',
      'kitChoice'+(j+1===selected?' picked':'')+(j+1===tier?' worn':''))).join('');
    const gun=data.pack.find(F.armIndex);
    const actions=active?((fee?button('mend '+i,'维修　'+cash(fee),'buy',fee>data.cash):'')+
     (bag?button('packers 3','正在使用','',true):button('wear '+i+' 0','卸下'))):
     button(bag?'bag '+(selected-1):'wear '+i+' '+selected,
      have?'穿戴':price(row)>data.cash?'还差 '+cash(price(row)-data.cash):'购买并穿戴　'+cash(price(row)),'hot',!have&&price(row)>data.cash);
    modal('locker','战术配装',
      '<div class="lockerGrid"><aside>'+gearSlots(data,i)+'</aside>'+
      '<section class="kitPreview"><div class="turntable" id="gearView">'+gearImage(i,selected-1)+'<span>拖动旋转</span></div><div class="choices">'+items+'</div></section>'+
      '<section class="compare"><div><small>'+Outfit.labels[i]+'　/　L'+selected+'　'+(active?'已穿戴':have?'已拥有':'')+'</small>'+
       '<strong>'+row[0]+'</strong></div><div class="meters">'+meters+'</div><p>'+note+'</p><footer>'+actions+'</footer></section></div>'+
      '<footer class="loadBar"><div><small>入场武器　/　'+L.short(L.snapshot(data).g)+'</small><strong>'+(gun?A.goods[gun][0]:'港警手枪')+'</strong></div>'+
       button('dock 3','仓库')+button('carry','随身物资')+button('fieldShop','武器与补给','hot')+'</footer>',
       '装备永久保留　 /　'+cash(data.cash));
    Counter.show($('gearView'),'gear/'+i+'/'+(selected-1));
  }
  function armory(section=0){
    const pos=panel==='outfit'?el.scrollTop:0;
    const rack=F.outfit.map(k=>{
      const a=F.armIndex(k),w=F.arms[a],price=Math.ceil(A.goods[k][1]*1.18),title=A.goods[k][0];
      const count=data.pack.filter(j=>j===k).length;
      const take=button('purchaseField '+k,'购买 '+cash(price),'buy',data.cash<price);
      if(!a)return itemLine(k,take,count?'<p class="component">已携带 ×'+count+'</p>':'');
      return '<article class="armChoice">'+button('detail '+k,'<span>'+title+'</span><small>'+(count?'已携带 ×'+count:ico('plus'))+'</small>'+
       '<img src="'+mediaURL('assets/profile'+a+'.webp')+'" alt="'+title+'">','armArt')+
        '<footer><span>伤害 <b>'+w[1]+(w[6]>1?'×'+w[6]:'')+'</b></span><span>弹匣 <b>'+w[3]+'</b></span>'+take+'</footer></article>';
    });
    modal('outfit','武器与补给',
     '<nav class="kitTabs">'+button('armory 0','枪械',section?'':'chosen')+button('armory 1','护板与补给',section?'chosen':'')+'</nav>'+
     (section?'<section class="medGrid">'+rack.slice(6).join('')+'</section>':'<div class="armGrid">'+rack.slice(0,6).join('')+'</div>')+
     '<footer class="loadBar"><div><small>安全箱内的小件可保留</small><strong>入场武器　'+(A.goods[data.pack.find(F.armIndex)]?.[0]||'港警手枪')+'</strong></div>'+
      button('carry','随身物资')+button('packers','返回配装','hot')+'</footer>','随身 '+L.short(L.snapshot(data).g)+' / '+L.limit(data)/1000+' kg　　'+cash(data.cash),'packers');
    el.scrollTop=pos;
  }
  function camp() {
    if (data.run) return;
    const available = Array(8).fill(0);
    let money = 0;
    for (const k of data.stash) {
      const a = F.spec(k);
      if (a) {
        available[a.t.f] += a.count;
        money += A.goods[k][1];
      }
    }
    const n = data.flags.length;
    modal(
      'fleet',
      '我的领地',
      '<canvas id="harborPlan" width="960" height="300"></canvas>' +
        '<div class="price-row"><strong>驻守 ' +
        n +
        ' 处</strong>' +
        button('town','港口修复　'+A.facilities(data).filter(Boolean).length+'/5','buy') +
        '</div>' +
        desc(
          n
            ? '每次成功返港，驻军提供 ' + Math.min(12, n) + ' 份轮换材料。'
            : '在码头尽头的电台清掉守卫、接通信号，再驾船撤离。前厅的工具箱里有工场需要的材料。',
        ) +
        (n
          ? '<details class="owned"><summary>查看驻地</summary>' +
            data.flags
              .slice(-40)
              .reverse()
              .map((k) => '<span>' + F.flagName(k) + '</span>')
              .join('') +
            '</details>'
          : '') +
        orders(data)+heading('材料库') +
        '<div class="supplies">' +
        F.lines
          .map(
            ([a, b], i) =>
              '<span>' +
              b +
              ' <b>' +
              data.stock[i] +
              '</b>' +
              (available[i] ? ' <em>+' + available[i] + '</em>' : '') +
              '</span>',
          )
          .join('') +
        '</div>' +
        (money
          ? button(
              'salvage -1',
              '拆解全部建材 · ' + available.reduce((a, b) => a + b, 0) + ' 份',
              'wide hot',
            ) +
            desc('橙色数字为待拆数量。拆解会消耗可卖 ' + cash(money) + ' 的整批原料。枪械和船用物资保留。')
          : '') +
        F.projects
          .map(([name, effect], i) => {
            const { level, materials, price, flags } = F.cost(data, i);
            const need = materials.map(
              ([k, v]) =>
                '<span class="' +
                (data.stock[k] >= v ? 'win' : '') +
                '">' +
                F.lines[k][1] +
                ' ' +
                data.stock[k] +
                '/' +
                v +
                '</span>',
            );
            if (flags) need.push('驻守 ' + n + '/' + flags);
            const ready = materials.every(([k, v]) => data.stock[k] >= v) && data.cash >= price && n >= flags;
            return entry(
              name + '　' + (level ? level + ' 级' : '待建'),
              effect + (level === 3 ? '' : '<br>' + need.join('　')),
              button(
                'build ' + i,
                level === 3 ? '已建成' : level ? '升级 ' + cash(price) : '建造',
                ready ? 'buy' : '',
                level === 3 || !ready,
              ),
            );
          })
          .join('') +
        (money
          ? heading('按材料拆解') +
            available
              .map((n, i) =>
                n ? entry(F.lines[i][0], F.lines[i][1] + ' × ' + n, button('salvage ' + i, '拆解')) : '',
              )
              .join('')
          : '') +
        pair(button('dock 4', '船厂改装'), button('dock 3', '查看仓库')),
      '零号港　/　' + cash(data.cash),
    );
    // Render the four actual berths and the construction state of each facility.
    const c = $('harborPlan').getContext('2d'),
      { panel, container, word, rect, light, dot, trace } = Quay,
      rand = A.random(343);
    rect(c, 0, 0, 960, 300, '#073044');
    for (let j = 0; j < 1800; j++)
      rect(
        c,
        rand() * 960,
        rand() * 300,
        rand() * 23,
        1 + rand() * 3,
        rand() < 0.5 ? '#aeefff13' : '#001b3059',
      );
    panel(c, 0, 104, 960, 53, '#4b5b60');
    trace(
      c,
      [
        [0, 129],
        [960, 129],
      ],
      '#cfbc77',
      2,
    );
    for (let i = 0; i < 4; i++) {
      const x = 120 + i * 240,
        level = data.base[i];
      panel(c, x - 94, 29, 188, 194, level ? '#716e61' : '#414f53');
      for (let j = 0; j < 7; j++) rect(c, x - 78 + j * 26, 32, 1, 176, '#0e1c2061');
      if (level) {
        container(c, x - 68, 57, 130, 76, ['#9f5f36', '#8a9f9d', '#456f7a', '#766454'][i]);
        if (i === 1) {
          rect(c, x - 7, 66, 14, 52, '#8d3026');
          rect(c, x - 26, 85, 52, 14, '#8d3026');
        }
        if (i === 2) {
          dot(c, x, 94, 34, '#aec6c6');
          dot(c, x + 4, 94, 28, '#576b76');
          dot(c, x + 12, 90, 8, '#132731');
        }
        for (let j = 0; j < level; j++) container(c, x - 67 + j * 47, 149, 39, 47, '#658e8b');
      } else {
        c.setLineDash([9, 8]);
        c.strokeStyle = '#b7d0c3';
        c.lineWidth = 2;
        c.strokeRect(x - 68, 55, 136, 138);
        c.setLineDash([]);
        word(c, '+', x, 137, 58, '#a8c5bb');
      }
      for (const j of [-84, 84]) {
        light(c, x + j, 208, 48, level ? '#ffb04388' : '#46b6ce55');
        dot(c, x + j, 208, 5, level ? '#ffd690' : '#77bac2');
      }
      word(c, F.projects[i][0], x, 272, 31, level ? '#ffce80' : '#b8ced5');
    }
  }
  function indexBook(f, which = -1, page = 0) {
    const selected = F.types[which];
    const known=new Set(data.found.map(k=>Math.floor((k-F.offset)/100)));
    const list = selected ? Array.from({ length: 20 }, (_, j) => F.offset + which * 100 + 20 * page + j) : [];
    modal(
      'fleet',
      selected ? selected.name : '物资目录',
      selected
        ? desc(selected.category + ' · 不同标准、成色和包装决定重量、售价与拆解产量。') +
            '<div class="tabs">' +
            [0, 1, 2, 3, 4]
              .map((i) => button('variants ' + which + ' ' + i, i + 1 + '', page === i ? 'chosen' : ''))
              .join('') +
            '</div>' +
            list
              .map((k) => itemLine(k, '', data.found.includes(k) ? '<p class="win">已带出</p>' : ''))
              .join('')
        : '<div class="families">' +
            F.lines.map(([name], i) => button('library ' + i, name, f === i ? 'chosen' : '')).join('') +
            '</div>' +
            desc('按名称查找，点选可查看规格和回收价格。') +
            '<input id="lookup" type="search" placeholder="输入品名" maxlength="24" style="width:100%;padding:10px;background:#152a36;color:white;border:1px solid #506067">'+
            '<div class="families list" id="results">' +
            F.types
              .map((o, i) =>
                f !== o.f
                  ? ''
                  : button(
                      'variants ' + i + ' 0',
                      o.name,
                      known.has(i) ? 'chosen' : '',
                    ),
              )
              .join('') +
            '</div>',
      '回收目录　/　' + F.lines[f][0],
      selected ? 'library ' + f : 'book',
    );
    const filter=document.getElementById('lookup');
    if(filter)filter.oninput=()=>{for(const b of $('results').children)b.hidden=!b.textContent.includes(filter.value.trim());};
  }
  const pouch=document.createElement('aside');
  pouch.id='pouch';pouch.hidden=true;$('world').appendChild(pouch);
  let liveBox=null,drawn=-1;
  function inspect(){
    const o=walking()&&S.movingSearch(r);
    $('world').classList.toggle('checking',!!o);
    pouch.hidden=!o;
    if(!o){liveBox=null;return;}
    const m=r.marine,more=o.revealed<o.items.length;
    const id=[o.revealed,o.items.length,o.rounds,r.cargo.length,m.weapon,m.mag,m.heal,m.flash,m.rounds?.reserve?.[m.weapon]].join('/');
    if(liveBox!==o||drawn!==id){
      const pos=liveBox===o?(pouch.querySelector('.pouchList')?.scrollTop||0):0;
      liveBox=o;drawn=id;
      const t=L.snapshot(r);
      let rows=o.items.slice(0,o.revealed).map((k,i)=>{
        const d=L.describe(k),plan=L.plan(r,k);
        const pair=' '+i+' '+k,swap=d.a&&m.weapon!==d.a;
        const trade=swap&&plan.error&&S.exchange(r,i);
        const secure=d.safe&&!L.plan(r,k,'safe').error;
        const request=S.firstPier(r)&&r.foot===0&&!r.lower&&S.scene(r).cases[0]===o&&k===r.relief;
        const crane=L.crane(r,k)&&!L.plan(r,k,'ship',true).error;
        return '<div class="find">'+itemArt(k)+'<span>'+esc(d.title)+'<small>'+d.kind+' · '+L.weight(d.w)+' · '+L.volume(d.v)+'</small>'+
          '<small class="'+(plan.error?'over':'target')+'">'+(request&&!plan.error?'南堤接应　'+(secure?'放入安全箱可保留':L.names[plan.z]):trade?'原枪留在箱中':plan.error||cash(A.goods[k][1])+' → '+L.names[plan.z])+'</small></span>'+
          (trade?button('exchange'+pair,'换下 '+F.arms[m.weapon][0],'hand'):swap&&!plan.error?button('swapNow'+pair,'装备','hand'):'')+
          (secure?button('grabSafe'+pair,ico('lock')+'安全箱','hand secure'):'')+
          (crane?button('grabShip'+pair,'吊运上船','hand'):'')+
          (trade||plan.error&&crane?'':button('grab'+pair,'拿取','hand',!!plan.error))+'</div>';
      }).join('');
      if(o.rounds&&!more){
        const n=L.roundsFit(r,o.cal,o.rounds);
        rows+='<div class="find">'+CargoUI.art('ammo')+'<span>'+F.arms[o.cal][0]+'弹药<small>'+o.rounds+' 发 · '+L.weight(L.roundMass(o.cal,o.rounds))+'</small>'+
         (!n?'<small class="over">'+L.ammoPlan(r,o.cal,1)+'</small>':'')+'</span>'+button('grabAmmo',n&&n<o.rounds?'拿 '+n+' 发':'补充','hand',!n)+'</div>';
      }
      pouch.innerHTML='<header>'+esc(o.name)+'<small>'+L.short(t.g)+' / '+t.max/1000+' kg</small>'+
        button('zipUp',ico('back')+'返回')+'</header><div class="pouchList">'+rows+
        (more?'<div class="rummage"><i></i>正在翻找…</div>':'')+'</div>';
      pouch.querySelector('.pouchList').scrollTop=pos;
    }
    if(more)pouch.style.setProperty('--exam',Math.min(100,m.inspect.time/.51*100)+'%');
  }
  function floorPlan() {
    const l=S.scene(r);
    modal(
      'chart',
      r.lower ? S.belowName(S.scene(r)) : esc(here().name),
      '<canvas id="big" width="760" height="760"></canvas>' +
        (r.lower
          ? desc(
              l.station!=null?S.conditions[l.rule]+'。南端升降梯直达地面。操作北侧道岔，打开'+(l.flip?'东':'西')+'侧货库。':'从南面货梯回去。北侧的' +
                esc(S.scene(r).lever.name) +
                '可以关闭危险源，解锁另一侧的封存物资。',
            )
          : desc('白色箭头是你，红点是可见的守卫。入口旁有货运站，侧厅配电箱控制卷帘门和货梯。') +
            desc('消灭所有守卫后接通北端电台，再从南侧码头登船。也可以放弃电台，带着搜到的物资先走。')) +
        button('close', '继续行动', 'hot wide'),
      S.themes[S.scene(r).kind][0] + '　/　室内平面图',
    );
    Quay.plan($('big'), r);
  }
  function lines(){
    modal('fleet','港区货运线',desc('在车站北侧操作道岔，可打开封存库并前往下一站。南端升降梯直达地面。成功撤离后，每座新站结算 480 币。')+
      S.tracks.map((name,j)=>'<section class="railroute"><div><strong>'+name+'</strong><p>'+S.stops.slice(j*5,j*5+5).join('　')+'</p><small>首站物资　'+F.lines[S.cargoKinds[j*5]][0]+'　已登记 '+(data.stations||[]).filter(n=>n>=j*5&&n<j*5+5).length+' / 5</small></div>'+button('train '+(j*5),'进站','buy')+'</section>').join('')+
      button('close','留在地面','wide'),here().name);
  }
  function landHud() {
    const m = r.marine,
      w = S.weapon(m),
      l = S.scene(r),
      t = S.target(r),
      o = S.near(r),
      n = l.guards.filter((g) => g.hp > 0).length;
    const left = T.period(r) - r.seconds;
    text('time', duration(Math.ceil(left)));
    text('boat', A.crew[r.officer][0]);
    $('duck').setAttribute('aria-pressed',String(!!m.crouch));
    $('swap').disabled=!m.weapon&&!r.cargo.some(F.armIndex);
    Instruments.protection(r,ico);
    $('clock').style.color=left<46?'#ff8866':'';
    if(m.strike?.until>r.seconds){
      const hit=m.strike;
      $('impact').hidden=false;
      text('impact',(hit.zone?'躯干':'头部')+' −'+hit.loss+'　抵挡 '+hit.stopped);
    }
    text('hp', m.hp + ' / ' + m.max);
    $('health').firstElementChild.style.width = (100 * m.hp) / m.max + '%';
    $('health').firstElementChild.style.background = m.hp < m.max * 0.34 ? '#ff7054' : '';
    text('space', '负重 '+L.short(L.snapshot(r).g));
    text('worth', cash(A.valuation(r)));
    text('dest', r.lower ? S.belowName(l) : here().name);
    const first=S.firstPier(r)&&r.foot===0&&!r.lower&&!l.secured&&!parked&&!r.radioGate;
    const need=r.relief===S.fuses?'保险丝':'修理包',loaded=r.retrieved&&r.cargo.includes(r.relief);
    const objective=first&&(loaded?S.boat:l.cases[0]?.items.includes(r.relief)?l.cases[0]:null);
    const goalDist=objective?Math.max(0,Math.round(A.distance(m,objective)*.04)):0;
    text(
      'route',
      objective?(loaded?'南侧下水':'工具箱')+' · '+goalDist+' m':l.station!=null?(l.power?(l.rail?'下一站　'+l.rail.name:'南端返回'):'北侧道岔') : r.lower
        ? l.power
          ? '已解锁 · 搜查封存柜'
          : '关闭' + l.lever.name
        : l.secured
          ? '已接管 · 返回南侧'
          : n
            ? (r.seconds<12?'入口旁有货运站':'搜查物资')
            : '接通北侧电台',
    );
    const reserve=F.ammo(m).reserve[m.weapon];
    const stance=m.crouch?'低姿':'站姿';
    const action=['单发','全自动','全自动','泵动','半自动','全自动','全自动'][m.weapon];
    Instruments.ammunition(m.weapon,w[0],m.mag,reserve,stance+'　'+action,
      m.wrap?'包扎 '+m.wrap.toFixed(1)+' s':m.toss?'投掷中':m.reload?'换弹 '+m.reload.toFixed(1)+' s':!m.mag&&!reserve?(L.charge(r,m.weapon)>=0?'换弹补充':'弹药耗尽'):'',m.mag/w[3]);
    $('fire').classList.toggle('active', firing || keys.has(' '));
    $('fire').classList.remove('ready');
    const bins=L.snapshot(r).bins;
    const available=(...keys)=>r.cargo.filter((k,i)=>keys.includes(k)&&['pocket','rig'].includes(bins[i])).length;
    const aid=m.heal+r.cargo.filter((k,i)=>['pocket','rig'].includes(bins[i])&&A.goods[k][5]==='急救').length,flash=m.flash+available(29);
    textOf('fix', '包扎 ' + aid);
    $('fix').classList.toggle('loading',m.wrap>0);
    if(m.wrap)$('fix').style.setProperty('--filled',Math.max(0,100*(1-m.wrap/(m.wrapTime||1.65)))+'%');
    textOf('smoke', '震撼 ' + flash);
    textOf('boost', m.sprint ? Math.ceil(m.sprint) + 's' : '冲刺');
    $('fix').disabled = !!(m.wrap||m.dash||m.toss) || !aid || m.hp >= m.max;
    $('smoke').disabled = !!(m.toss||l.thrown)||!flash;
    $('boost').disabled = m.sprint > 0;
    text('way', '护甲 ' + m.armor);
    $('telegraph').style.setProperty('--course', m.dir + 'rad');
    $('notice').hidden = r.seconds >= noticeEnd;
    $('helm').hidden = !!joy || keys.size > 0;
    $('search').hidden = !o||!!(m.wrap||m.toss);
    $('search').disabled = false;
    const keyboard = $('world').classList.contains('keyboard');
    if (o)
      text(
        'search',
        
          (o===l.rail?(l.station==null?'进入货运站':'前往'+o.name):o===l.survivor?'接应轮机员':o === S.boat
            ? r.swim?'下水泅渡':'返回船上'
            : o === S.mast
              ? '接管电台'
              : o === l.lift
                ? r.lower
                  ? '乘梯返回'
                  : '乘梯下潜'
                : o === l.lever
                  ? l.lower
                    ? l.station!=null?'扳动道岔':'关闭危险源'
                    : '接通电源'
                  : '搜查 · ' + o.name),
      );
    const hint=left<45?'封锁将至，返回南侧撤离':m.wrap?'包扎中，移动会中断':
      objective&&loaded?'已取回'+need+' · 回南侧码头下水':
      objective?'从工具箱取回'+need+'，可呼叫接应':
      l.secured?'已接管电台，返回南侧撤离':
      !n&&!r.lower?'北端电台可以接管':r.lower&&!l.power?'寻找'+l.lever.name:
      r.seconds<12&&m.y>985&&!o?(keyboard?'WASD 移动　'+options.bind.search.toUpperCase()+' 搜查　右键开镜，左键开火':'左侧移动，右侧滑动瞄准'):'';
    text('prompt', hint);
    $('prompt').hidden = !hint;
    $('prompt').className = '';
    if (engine) engine.frequency.setTargetAtTime(28, audio.currentTime, 0.1);
    Quay.plan($('scope'), r, true);
  }

  const T = Tide;
  let lastDrift = null;
  const debug = new URLSearchParams(location.search).get('debug') === '1';
  function dispatchBoard() {
    modal(
      'fleet',
      '行动任务',
      (data.wreck
        ? desc(
            '沉船信号 · ' +
              A.maps[data.wreck.zone][0] +
              (data.wreck.sector != null ? ' ' + F.code(data.wreck.sector) : '') +
              ' · ' +
              data.wreck.items.length +
              ' 件待打捞',
          )
        : '') +
        heading('港口 · 自选目标') +
        [3,0,1,2].map(i=>entry(A.operations[i][0],A.operations[i][1],
          button('objective '+i,!data.zone&&data.sector==null&&data.task===i?'已选':data.swim&&[1,2].includes(i)?'需船只':'选择',!data.zone&&data.task===i?'chosen':''))).join('') +
        '<details class="bindings"><summary>出港合同 · 成功撤离后付款</summary>'+
        T.orders
          .map((name, i) =>
            entry(
              name,
              i ? '赏金 ' + cash(T.cfg.price[i - 1]) : '没有指定目标',
              button(
                'order ' + i,
                (data.orders || 0) === i ? '已选择' : '接取',
                (data.orders || 0) === i ? 'chosen' : '',
              ),
            ),
          )
          .join('') +
        '</details>'+pair(button('dock 2', '船长 · ' + A.crew[data.officer][0]), button('dock 4', '图纸改装')) +
        '<details class="bindings"><summary>浮标会战 · 20 分钟</summary>' +
        desc(
          '港口集结。跟随六艘友舰，在三座浮标各驻留八秒，或消灭三波守军。敌舰进入圈内将阻止占领。每个浮标奖励 200，胜利再得 1,200。可从绿圈提前撤离。',
        ) +
        T.roles
          .map((name, i) =>
            entry(
              name,
              [
                '炮击伤害提高 55%，船体减少 20%。',
                '每 14 秒修复自己和友舰。',
                '每 14 秒补充鱼雷、燃油并重置加速。',
              ][i],
              button('battle ' + i, '出战', 'hot'),
            ),
          )
          .join('') +
        desc('会战直接带当前装备出港，合同留给下次普通航行。')+'</details>',
      '战功 ' + (data.renown || 0) + '　/　' + fleetName(data),
    );
  }
  function debrief(o) {
    const total =
      (o.won ? 2 * o.contract : 0) +
      A.value(o.sealed || []) +
      A.value(o.recovered || []) +
      (o.won?0:A.value(o.protectedItems||[])) +
      (o.won ? A.value(o.cargo) : 0) +
      (o.reward || 0);
    const eq =
      total >= 2350
        ? '装甲货轮「远山」'
        : total >= 1280
          ? '截击艇「夜隼」'
          : total >= 740
            ? '一门双联机炮'
            : '';
    const x = o.rescue;
    const risk = o.risk;
    const facts =
      risk && !o.won
        ? desc(
            '离最近撤离点 ' +
              metres(risk.distance) +
              '，附近敌舰 ' +
              risk.near +
              ' 艘。载重 ' +
              Math.round(100 * risk.load) +
              '%，载重折算航速 ' +
              Math.round(T.factor(risk.load) * 100) +
              '%。',
          )
        : '';

    return (
      (o.restored?.length?'<div class="banner">港口重建　'+o.restored.map(i=>A.works[i]).filter(Boolean).join('、')+'已修复</div>':'')+
      facts +
      (o.wreck ? desc('下次进入同一海区可打捞 ' + o.wreck + ' 件遗物，离开该区后信号消失。') : '') +
      (x
        ? desc(
            ['拖船接应', '抢修', '漂流'][x.id] +
              (x.ok
                ? [' · 货物已交仓，损失舰炮', ' · 船和舰炮已保住，散货损失', ' · 船、舰炮和散货获救'][
                    x.id
                  ]
                : '失败，舰炮和散货损失') +
              '。支出 ' +
              cash(x.cost),
          )
        : '') +
      (total ? '<div class="banner">带回 ' + cash(total) + (eq ? '　·　总值够买' + eq : '') + '</div>' : '') +
      (o.reward ? desc((o.naval ? '会战奖金' : '合同结清') + ' +' + cash(o.reward)) : '') +
      (o.sealed?.length ? heading('压舱格 · 已入库') + manifest(o.sealed) : '') +
      (o.recovered?.length ? heading('获救散货') + manifest(o.recovered) : '') +
      (o.journal?.length
        ? '<div class="logbook">' +
          o.journal
            .slice(-6)
            .map(([sec, msg]) => '<p><time>' + duration(sec) + '</time>' + esc(msg) + '</p>')
            .join('') +
          '<p><time>' +
          duration(o.seconds) +
          '</time>' +
          esc(o.reason) +
          '</p></div>'
        : '') +
      (!o.won
        ? desc(
            o.reason === '岸上阵亡'
              ? '下次先用震撼弹打断瞄准，贴墙换弹。'
              : o.reason === '封锁合拢' || o.reason === '黑潮'
                ? '剩余 85 秒时向北走，远离黑潮。'
                : risk?.load >= 0.85
                  ? '试着把载重降到 75% 以下，再向撤离点转向。'
                  : o.rescue?.ok
                    ? '下一趟可以从仓库重新配装。'
                    : '留一包修理材料，贵重散货先放入压舱格。',
          )
        : '')
    );
  }
  function rescueHUD() {
    const d = r.drift;
    $('drifting').hidden = !d;
    $('hud').hidden = !!d;
    if (!d) {
      lastDrift = null;
      return;
    }
    if (lastDrift !== d) {
      lastDrift = d;
      stopInput();
      persist();
      $('salvage').innerHTML =
        heading('海上求救') +
        desc('压舱格 ' + r.sealed.length + ' 件已保全。未撤离的驻地和合同不结算。') +
        entry(
          '呼叫拖船',
          '保散货，失去船和炮。费用从货值的 35% 逐秒上涨。',
          button('rescue 0', '拖船', 'hot'),
        ) +
        entry(
          '抢修 · 60%',
          '耗尽修理材料，只保船和舰炮。失败全损。',
          button('rescue 1', T.repairs(r) ? '抢修' : '缺材料', '', !T.repairs(r)),
        ) +
        entry(
          '硬撑漂流 · ' + Math.round(d.chance * 100) + '%',
          '成功保船、舰炮与散货。失败全损，另扣最多 100 枚。超时自动选择。',
          button('rescue 2', '漂行'),
        );
      beep(82, 0.05, 1.5);
    }
    $('skipSink').hidden = !d.film;
    $('salvage').hidden = !!d.film;
    text('driftTime', d.film ? '船体进水' : duration(Math.ceil(d.left)));
    text('driftGoods', '散货 ' + cash(A.value(r.cargo)) + '　钱包 ' + cash(data.cash));
    const tug = $('salvage').querySelector('button');
    tug.textContent = cash(T.tow(r));
    tug.disabled = data.cash < T.tow(r);
  }
  function instruments() {
    rescueHUD();
    const q = T.ratio(r),
      l = T.level(r),
      front = T.front(r),
      f = r.fleet;
    $('skill').hidden = walking() || !!r.drift;
    $('skill').disabled = r.cool > 0;
    text('skill', T.skills[r.officer] + (r.cool > 0 ? ' ' + Math.ceil(r.cool) : ''));
    text('draft', Math.round(q * 100) + '% 载重 · 航速 ' + Math.round(T.factor(q) * 100) + '%');
    $('draft').classList.toggle('heavy', q >= 0.85);
    const left = T.period(r) - r.seconds;
    const weather =
      left < 85
        ? r.y > front
          ? '黑潮侵蚀'
          : '黑潮逼近'
        : T.shallow(r, r)
          ? '浅滩'
          : l > 0
            ? '东流'
            : '西流';
    text(
      'seaState',
      f
        ? '第 ' + Math.max(1, f.wave) + ' 波 · 占领 ' + f.buoys.filter((b) => b.progress === 1).length + '/3'
        : weather + ' · ' + (r.orders ? T.orders[r.orders] : '压舱 ' + r.sealed.length + '/' + T.capacity(r)),
    );
    if (debug) {
      $('probe').hidden = false;
      text(
        'probe',
        Math.round(1000 / (frameMs || 16)) +
          ' fps  ' +
          Math.floor(r.x) +
          ' / ' +
          Math.floor(r.y) +
          '  潮位 ' +
          l.toFixed(2) +
          '  AI ' +
          r.enemies.length +
          '  重量 ' +
          Math.round(q * T.limit(r)) +
          ' kg  ' +
          (r.drift ? '漂流' : walking() ? '登陆' : '航行'),
      );
    }
  }
  let frameMs = 16;

  function update() {
    if(r.row){text('rowGoal',Rowing.status(r));return;}
    instruments();
    const onFoot = walking();inspect();
    $('world').classList.toggle('ashore', onFoot);
    $('world').classList.toggle('swimming', !onFoot&&!!r.swim);
    $('impact').hidden=true;
    $('tube').hidden = onFoot;
    const steering = onFoot ? '拖动行走' : '拖动航行';
    if ($('helm').querySelector('small').textContent !== steering) {
      $('helm').querySelector('small').textContent = steering;
      $('radar').querySelector('small').textContent = onFoot ? '平面图' : '海图';
      $('radar').setAttribute('aria-label', onFoot ? '打开平面图' : '打开战术海图');
      $('telegraph').classList.remove('loud');
    }
    if(parked)text('score','命中 '+r.gunnery.hits+' / '+r.gunnery.fired);
    if(!onFoot)$('fix').classList.remove('loading');
    const remaining=onFoot?r.marine.reload:r.reload;
    $('reloadKey').classList.toggle('loading',remaining>0);
    if(remaining){
      const total=onFoot?S.weapon(r.marine)[5]*(r.officer===1?.8:1)*Outfit.reload(r):A.delay(r);
      $('reloadKey').style.setProperty('--filled',Math.max(0,100*(1-remaining/total))+'%');
    }
    if (onFoot) return landHud();
    text('boat', hullName(r) + '号');
    const ship = A.ships[r.ship],
      gun = A.guns[r.gun],
      target = A.target(r),
      goal = A.aimPoint(r);
    const left = Math.ceil(T.period(r) - r.seconds);
    text('time', duration(left));
    $('clock').style.color = left < 46 ? '#ff8866' : '';
    text('hp', r.hp + ' / ' + r.max);
    const fill = $('health').firstElementChild;
    fill.style.width = (100 * r.hp) / r.max + '%';
    fill.style.background = r.hp / r.max < 0.33 ? '#ff7054' : '';
    text('space', '船舱 '+L.short(L.snapshot(r).mass.ship));
    text('worth', cash(A.valuation(r) + r.contract * 2));
    const flag = r.mark === 'flag',
      site = typeof r.mark === 'number',
      has = r.cargo.includes(6);
    const near = A.localSite(r),haul=A.salvage(r);
    const seam = O.seam(r);
    $('search').hidden = !near && !seam && !haul && !r.hook;
    $('search').disabled = false;
    if (r.fleet&&!haul&&!r.hook) $('search').hidden = true;
    if(r.hook)text('search','收缆 '+Math.ceil(100*r.hook.t/1.05)+'%');
    else if(haul&&!L.plan(r,haul.k,null,true).error)text('search','打捞 · '+A.goods[haul.k][0]);
    else if (near) text('search', '登岸 · ' + near.name);
    else if (seam) text('search', '换区 · ' + F.code(seam.id));
    else if(haul)text('search','货舱已满');
    text(
      'dest',
      r.mark === 'wreck'
        ? '打捞沉船遗物'
        : r.mark === 'runner'
          ? goal.kind === 4
            ? '灰鲭号  ' + duration(A.deliveryTime(r))
            : '打捞金条'
          : r.mark === 'watch'
            ? '捞取潜水表'
            : site
              ? goal.name
              : flag
                ? goal.k === 6
                  ? '打捞港钥'
                  : '旗舰 · ' + A.maps[r.zone][1]
                : goal.name + ' · 撤离',
    );
    $('dest').style.color = site ? '#92e8ff' : flag ? '' : '#8fffcf';
    $('bearing').style.borderColor = site ? '#92e8ff' : flag ? '' : '#8fffcf';
    text('route',metres(A.distance(r, goal))+'　'+(r.sector!=null?F.code(r.sector):'航标 ›'));
    if (r.mark === 'runner' || r.mark === 'watch')
      $('bearing').style.borderColor = $('dest').style.color = '#ffca80';
    if(!r.swim)Instruments.ammunition(null,gun.name,r.mag,gun.mag,r.cloud?'烟幕掩护':Refit.status(r)||'射程 '+metres(gun.range),
      r.reload?'换弹 '+r.reload.toFixed(1)+' s':r.pierce?'穿甲弹 × '+r.pierce:'',r.mag/gun.mag);
    $('fire').classList.toggle('active', firing || keys.has(' '));
    $('fire').classList.remove('ready');
    textOf('fix', '修理 ' + r.fix);
    textOf('smoke', r.cloud ? Math.ceil(r.cloud) + 's' : '烟幕 ' + r.smoke);
    textOf('boost', r.boost ? Math.ceil(r.boost) + 's' : '加速');
    $('fix').disabled = !r.fix || r.hp >= r.max;
    $('boost').disabled = r.boost > 0;
    $('smoke').disabled = !r.smoke;
    const danger = r.enemies.some(
      (e) => e.aim && e.aim.spots.some((p) => A.distance(r, p) < e.aim.radius + 12),
    );
    $('notice').hidden = r.seconds >= noticeEnd;
    let hint = '';
    if(r.hook)hint='绞盘收缆中';
    else if(near&&near.id===r.mark&&!r.rooms[near.id])hint=near.id===2&&r.zone===0&&r.sector==null&&!r.evacuated?'搜寻失联的轮机员':'';
    else if(r.passenger&&r.exit<0)hint='轮机员在船上，靠近绿灯撤离';
    else if (!started)
      hint = matchMedia('(pointer:fine)').matches ? 'WASD 掌舵，右键开镜，左键开火' : '左手掌舵，右手拖动开火键瞄准';
    else if (r.exit >= 0)
      hint =
        '正在撤离　' + (r.gates[r.exit].time - r.hold).toFixed(1) + ' 秒' + (danger ? '　小心炮击' : '');
    else if (danger) hint = '敌炮瞄准！驶离炮击区';
    else if (has) hint = '港钥在船上 · ' + (r.cloud ? '烟幕生效中' : Math.ceil(r.alarm) + ' 秒后暴露位置');
    else if (left < 46) hint = '即将封锁！开海图找最近的绿圈';
    else if (near && !r.holds[near.id].opened && near.lock && !r.cargo.includes(16))
      hint = '先去旧渡口取门卡';
    else if (near && !r.holds[near.id].opened) hint = '在码头登陆，向北搜索';
    else if (r.seconds < 9 && !r.kills) hint = '左侧开船，右侧滑动瞄准';
    else if (r.mines.some((m) => A.distance(m, r) < 240)) hint = '前方水雷，绕开红灯';
    else if (r.kills && r.cargo.length === 0 && r.seconds < 25 && r.mark === 'flag')
      hint = '靠近货箱打捞，点海图找绿圈撤离';
    else if (r.mark === 'runner' && goal.kind === 4 && A.distance(r, goal) < 750)
      hint = '拖动鱼雷键瞄准，松手发射';
    else if (r.mark === 'watch') hint = '靠近潜水表，点打捞收缆';
    else if (goal.time && A.distance(r, goal) < 380) hint = '靠近绿灯，停留 ' + goal.time + ' 秒';
    if (!walking() && r.fleet && r.mark === 'flag') {
      const b = T.goal(r);
      text('dest', b.name + ' ' + Math.floor(b.progress * 100) + '%');
      if (r.exit < 0 && !danger)
        hint = A.distance(r, b) < T.cfg.reach ? '清除圈内敌舰，保持位置' : '向浮标推进 · 占三点或歼灭三波';
    }
    if (!walking() && r.y > T.front(r)) hint = '黑潮侵蚀 · 立即向北';
    $('prompt').className = danger ? 'danger' : r.exit >= 0 ? 'safe' : '';
    text('prompt', hint);
    $('prompt').hidden = !hint;
    $('helm').hidden = !!joy || keys.size > 0;
    textOf('tube', r.tubeWait > 0 && r.tubes ? '冷却 ' + Math.ceil(r.tubeWait) : '鱼雷 ' + r.tubes);
    $('tube').disabled = !r.tubes || r.tubeWait > 0;
    text('way', knots(Math.hypot(r.vx, r.vy)) + ' 节');
    $('telegraph').style.setProperty('--course', r.dir + 'rad');
    $('telegraph').classList.toggle('loud', r.dash > 0 || r.seconds - (r.lastShot ?? -10) < 1.6);
    if(r.swim){
      text('boat','泅渡');text('space','负重 '+L.short(L.snapshot(r).g));
      text('draft','体力 '+Math.floor(r.stamina)+'%');
      text('seaState','负重 '+Math.round(T.ratio(r)*100)+'%');
      text('way',(Math.hypot(r.vx,r.vy)*.23).toFixed(1)+' m/s');
      textOf('boost',r.boost?Math.ceil(r.boost)+'s':'疾泳');
      $('boost').disabled=r.boost>0||r.stamina<24;
      if(r.hook)text('search','拾取 '+Math.ceil(100*r.hook.t/1.05)+'%');
      if(!danger&&r.exit<0&&left>=46){
        const msg=r.hook?'正在打捞':S.firstPier(r)&&r.mark==='exit2'?'游向绿灯，在接应区停留 4 秒':S.firstPier(r)&&!r.rooms[0]&&near?.id===0?'登岸搜查入口的工具箱':!started?'左侧游动　右侧转向　靠近码头后登岸':'';
        text('prompt',msg);$('prompt').hidden=!msg;
      }
    }
    if (engine) engine.frequency.setTargetAtTime(r.swim?0:40 + Math.hypot(r.vx, r.vy) * 0.32, audio.currentTime, 0.1);
    V.chart($('scope'), r, true);
  }

  function soundSide(v){
    const actor=walking()?r.marine:r;
    return (v.y-actor.y)*Math.cos(view.yaw)-(v.x-actor.x)*Math.sin(view.yaw);
  }
  function fxSound(v) {
    if (!audio || !data.sound) return;
    if (['fire', 'kill', 'splash', 'damage', 'blast', 'launch', 'incoming', 'hit'].includes(v.type)) {
      const t = audio.currentTime,
        isGun = v.type === 'fire',
        boom = ['kill', 'blast'].includes(v.type) || (isGun && v.val > 1);
      const source = audio.createBufferSource(),
        filter = audio.createBiquadFilter(),
        gain = audio.createGain();
      source.buffer = noise;
      filter.type = 'lowpass';
      filter.frequency.value = isGun ? 2140 : v.type === 'hit' ? 3700 : v.type === 'launch' ? 950 : 530;
      if (v.type === 'incoming') {
        beep(813, 0.054, 0.22);
        beep(813, 0.046, 0.18, 0.21);
      }
      if (v.type === 'hit') filter.type = 'bandpass';
      const length = v.type === 'hit' ? 0.067 : boom ? 0.68 : isGun ? 0.12 : 0.37;
      gain.gain.setValueAtTime(boom ? 0.53 : isGun ? 0.235 : 0.29, t);
      gain.gain.exponentialRampToValueAtTime(0.002, t + length);
      source.connect(filter);
      filter.connect(gain);
      if (audio.createStereoPanner && r) {
        const pan = audio.createStereoPanner();
        pan.pan.value = Math.max(-0.85, Math.min(0.85, soundSide(v) / 350));
        gain.connect(pan);
        pan.connect(audio.destination);
      } else gain.connect(audio.destination);
      source.start(t);
      source.stop(t + length);
      if (v.type !== 'hit') beep(boom ? 53 : isGun ? 101 : 73, 0.084, length);
    } else if (v.type === 'aim') beep(330, 0.04, 0.14);
    else if(['stroke','foot','salvo','zip','rack','fall','rustle','loaded'].includes(v.type)){
      const at=audio.currentTime;
      const specs={stroke:[815,.066,.34],foot:[353,.055,.12],salvo:[1340,.23,.18],zip:[2380,.12,.41],rack:[3550,.155,.093],rustle:[1630,.057,.21],fall:[280,.21,.33],loaded:[2920,.19,.075]};
      const [freq,level,len]=specs[v.type],src=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain();
      src.buffer=noise;filter.type='lowpass';filter.frequency.setValueAtTime(freq,at);filter.frequency.exponentialRampToValueAtTime(v.type==='zip'?6200:110,at+len);
      const actor=walking()?r.marine:r,offset=v.x-actor.x;
      gain.gain.setValueAtTime(level*Math.max(.24,1-Math.hypot(offset,v.y-actor.y)/535),at);
      gain.gain.exponentialRampToValueAtTime(.001,at+len);src.connect(filter);filter.connect(gain);
      if(audio.createStereoPanner){const pan=audio.createStereoPanner();pan.pan.value=Math.max(-1,Math.min(1,soundSide(v)/190));gain.connect(pan);pan.connect(audio.destination);}else gain.connect(audio.destination);
      src.start(at);src.stop(at+len+.02);
    }
    else if (v.type === 'loot') {
      beep(580, 0.045, 0.28);
      beep(880, 0.037, 0.21, 0.09);
    } else if (v.type === 'ping') {
      beep(840, 0.052, 0.4);
      beep(770, 0.05, 0.38, 0.37);
    } else if (v.type === 'boost') beep(148, 0.055, 0.33);
  }
  function events() {
    for (const e of r.fx) {
      if (!walking()) view.burst({...e,time:r.seconds});
      fxSound(e);

      if (['interrupt', 'incoming', 'launch', 'radio'].includes(e.type)) tell(e.msg);
      if (['kill', 'ping', 'exit', 'boost', 'smoke', 'heal'].includes(e.type))
        tell(e.msg, e.type === 'kill' ? 2.4 : 1.35);
      if (e.type === 'loot' && e.val === 6) tell('已拿港钥，沿绿航标撤离！', 3.5);
      if (e.type === 'loot' || e.type === 'kill') saved = 2;
    }
    r.fx.length = 0;
  }
  function steer() {
    let x = Number(keys.has('d') || keys.has('arrowright')) - Number(keys.has('a') || keys.has('arrowleft'));
    let y = Number(keys.has('s') || keys.has('arrowdown')) - Number(keys.has('w') || keys.has('arrowup'));
    if (x || y) dest = null;
    else if (joy) {
      x = joy.dx;
      y = joy.dy;
    } else if (dest) {
      const self = walking() ? r.marine : r;
      const d = A.distance(dest, self);
      if (d < (walking() ? 9 : 31) || r.seconds > dest.until) dest = null;
      else {
        x = (dest.x - self.x) / Math.max(d, 67);
        y = (dest.y - self.y) / Math.max(d, 67);
      }
    }
    if(keys.has('j')||keys.has('l'))view.turn((keys.has('j')?-1:1)*innerHeight*.015,0);
    return view.input(x,y,firing||keys.has(' ')||tapFire>0);
  }
  function loop(ts) {
    if (el.open || document.hidden || West.upright()) return;
    const dt = then ? Math.max(0, Math.min(0.14, (ts - then) / 1000)) : 0;
    if (dt) frameMs = 0.9 * frameMs + 100 * dt;
    then = ts;
    if (mode === 'landing') {
      West.storm(ts * .001);
      if (V.reduced.matches) return;
    } else if (mode === 'sea') {
      if (started || r.drift) {
        const input = steer();
        tapFire = Math.max(0, tapFire - dt);
        if(!tapFire&&!firing&&!mouseAim&&!tubePointer)manualAim=null;
        for (let left = dt; left > 0; left -= 1 / 60) {
          const outcome = parked?practiceStep(input,Math.min(left,1/60)):A.tick(data, input, Math.min(left, 1 / 60));
          if (outcome) {
            events();
            view.paint(r, dt, null);
            result(outcome);
            return;
          }
        }
        events();
        if (el.open) return;
        saved += dt;
        if (saved > 1.6) {
          persist();
          saved = 0;
        }
      }
      view.paint(r, dt, joy, manualAim);
      Instruments.heading(view.yaw,r);
      if (ts >= hudNext) {
        hudNext = ts + 70;
        update();
      }
    } else return;
    raf = requestAnimationFrame(loop);
  }
  async function action(command) {
    const [cmd, arg, n] = command.split(' '),
      i = Number(arg);
    if (busy) return;
    if (
      mode === 'sea' &&
      r?.drift &&
      !['pause', 'home', 'manual', 'surrender', 'abandon', 'close', 'sound', 'skipSink', 'rescue'].includes(
        cmd,
      )
    )
      return;
    if(parked){
      if(cmd==='leaveRange'||cmd==='pause')return finishRange();
      if(r.row){if(cmd==='restartRow'){Rowing.start(r);stopInput();view.reset();started=false;update();}return;}
      if(cmd==='arm')return selectArm(i);
      if(cmd==='checkGun'){
        if($('focus').getAttribute('aria-pressed')==='true')$('focus').click();
        if(!r.marine.reload)r.marine.inspectGun=2.4;
        return;
      }
      if(!['reload','boost','crouch'].includes(cmd))return;
    }
    wake();
    if(mode==='sea'&&walking()&&!['grab','grabSafe','grabShip','swapNow','exchange','grabAmmo','zipUp','search'].includes(cmd)){
      S.stopSearch(r);pouch.hidden=true;
    }
    if(mode!=='sea'&&cmd!=='sound')beep(447,.014,.06);
    switch (cmd) {
      case 'controls':binding=null;controls();break;
      case 'portSave':
        if(mode==='landing'&&!parked)PortSave.panel(data,slot,{modal,button,pair,desc,tip,temporary:ephemeral,
          apply:next=>{data=next;unsaved=false;hide();title();tip(ephemeral?'已载入临时进度。离开前请先备份。':'已导入存档。可在进度备份中找回上次进度。')}});
        break;
      case 'remap':binding=arg;controls();break;
      case 'adsMode':options.hold=!options.hold;saveControls();controls();break;
      case 'mouseMode':options.lock=!options.lock;saveControls();controls();break;
      case 'resetControls':options=defaults();binding=null;saveControls();controls();break;
      case 'crouch':
        if(!walking())return action('skill');
        r.marine.crouch=!r.marine.crouch;r.marine.dash=0;started=true;update();break;
      case 'primary':
      case 'sidearm':
      case 'swap':{
        if(!walking())break;
        const m=r.marine;
        if(cmd==='sidearm'||cmd==='swap'&&m.weapon){
          if(!m.weapon)return;
          L.stowGun(r);
        }else{
          if(m.weapon)break;
          let k=r.cargo.findIndex(a=>F.armIndex(a)>0&&F.armIndex(a)===m.previousGun);
          if(k<0)k=r.cargo.findIndex(F.armIndex);
          if(k<0)return tell('没有携带长枪');
          A.use(r,k);
        }
        started=true;persist();update();break;
      }
      case 'dispatch':
        if (data.run) record();
        else dispatchBoard();
        break;
      case 'objective':
        if(data.swim&&[1,2].includes(i)){dock(1);tip('这项任务需要船只。');return;}
        if(!data.run && Number.isInteger(i) && i>=0 && i<=3){
          A.fit(data,'map',0);A.fit(data,'task',i);
          persist();hide();title();
        }
        break;
      case 'order':
        data.orders = i;
        persist();
        dispatchBoard();
        break;
      case 'battle':
        if(data.swim){tip('会战需要船只，请到船坞购船或选用现有船只。');return;}
        A.fit(data, 'map', 0);
        data.plan = null;
        await begin(i);
        break;
      case 'skill':
        if (T.skill(r, A)) {
          started = true;
          persist();
          tell(T.skills[r.officer] + '已启动');
          update();
        }
        break;
      case 'secure':
        if (T.seal(data, i)) {
          persist();
          cargo('ship');
          tip('压舱格已上锁');
        } else tip('余额不足、格满或货物不可封箱');
        break;
      case 'skipSink':
        if (r.drift) {
          r.drift.film = 0;
          update();
        }
        break;
      case 'rescue': {
        const outcome = A.drift(data, i);
        if (outcome) {
          cancelAnimationFrame(raf);
          result(outcome);
        }
        break;
      }
      case 'install':
        if (A.install(data, i)) refreshStore(data.mod === i ? '已装船' : '已卸下');
        break;
      case 'task':
        if (A.fit(data, 'task', i)) {
          title();
          persist();
        }
        break;
      case 'range':return range();
      case 'start':
        await begin();
        break;
      case 'pause':
        pause();
        break;
      case 'manual':
        manual();
        break;
      case 'close':
        close();
        break;
      case 'home':
        if (!ephemeral && !(await persist())) return;
        title();
        hide();
        break;
      case 'record':
        record();
        break;
      case 'transfer': {
        if(!A.unlocked(data,(data.last.zone+1)%3))return;
        const value = A.value(data.last.cargo),
          z = (data.last.zone + 1) % 3;
        modal(
          'offer',
          '这船货，送不送？',
          desc('“' + A.maps[z][0] + '的买家等着用。只要你能从那边任何一个绿圈撤出来，我给双倍。”') +
            ledger(['货物原值', cash(value)], ['安全送达', cash(value * 2)]) +
            desc(
              '接单后直接出港，刚带回的这批货将封箱随行。两处出口都有护卫舰。沉船连箱子和装备一起丢。已经交还的港钥不会丢。',
            ) +
            pair(button('decline', '留下货物'), button('takejob', '接单出港', 'hot')),
          '零号港　/　码头货主',
        );
        break;
      }
      case 'takejob':
        if (A.transfer(data, crypto.getRandomValues(new Uint32Array(1))[0])) await begin();
        break;
      case 'decline':
        result(data.last);
        break;
      case 'cycle':
        if (A.nextCycle(data)) {
          title();
          persist();
          dock(0);
        }
        break;
      case 'region':
        if(!A.fit(data,'map',i))return;
        A.fit(data,'task',3);
        persist();hide();title();break;
      case 'landmarks':
        if(!data.run){hide();Haven.open();}
        break;
      case 'sideRoutes':
        if(data.run)return;
        if(data.swim){dock(1);tip('驾驶支线需要先购买或选用船只。');return;}
        hide();West.side();break;
      case 'town':
        if(!data.run){hide();West.showTown();}
        break;
      case 'dock':
        if (mode === 'report') title();
        if(i===3&&panel!=='confirm')Depot.reset();
        dock(i);
        break;
      case 'tune':if(Refit.tune(data))refreshStore('强化完成');break;
      case 'fit':
        if(arg==='map')return;
        if(arg==='swim'&&L.snapshot(data).bins.includes('ship'))return tip('先卸下船舱物资再泅渡');
        if(arg==='ship'){
          const test={...data,ship:Number(n),swim:false};
          if(L.check(test))return tip(L.check(test));
        }
        if (A.fit(data, arg, Number(n))) refreshStore();
        break;
      case 'preview':
        map(true);
        break;
      case 'site':
        if (mode === 'sea') pin(i);
        else {
          A.fit(data, 'map', 0);
          data.plan = i;
          storeTab = 0;
          refreshStore('已选 ' + C.sites[i].name);
        }
        break;
      case 'wear':{
        const t={...data,wear:{...data.wear,fit:[...data.wear.fit]}};
        t.wear.fit[i]=Number(n);
        if(L.check(t))return tip(L.check(t));
        if(Outfit.select(data,i,Number(n))){persist();title();packers(i);}
        break;
      }
      case 'mend':
        if(Outfit.mend(data,i)){persist();title();packers(i);}
        break;
      case 'bag':
        if(L.check({...data,bag:i}))return tip(L.check({...data,bag:i}));
        if (F.pack(data, i)) {
          persist();
          title();
          packers(3);
        }
        break;
      case 'detail':return detail(i);
      case 'row':return rowDrill();
      case 'vessel3d':{
        const q=i?0:data.yard?.level||0,v={...data,swim:false,ship:i};
        modal('shipDetails',q?Refit.hulls[q].name+'号':A.ships[i].name,
         '<div class="turntable" id="boatStage">'+boat(i)+'<span>拖动旋转</span></div>'+
         ledger(['载重',L.short(L.hull(v))],['货舱',L.volume(L.hold(v))]),'船型检视','dock 1');
        Counter.show($('boatStage'),'boat/'+i+'/'+q);break;
      }
      case 'yard': return yard(i||0);
      case 'hullPreview':return yard(0,i);
      case 'returnTug':if(A.fit(data,'ship',0)){persist();title();yard();}break;
      case 'yardChange':
        if(Refit.modify(data,i,Number(n))){persist();title();yard(Math.max(0,i));}
        break;
      case 'fieldShop':
      case 'purchaseField': {
        if(data.run)break;
        if(cmd==='purchaseField'){
          if(!Number.isInteger(i)||!F.outfit.includes(i))break;
          const charge=Math.ceil(A.goods[i][1]*1.18);
          if(data.cash<charge)break;
          const add=L.add(data,i,null,false,true);
          if(add.error)return tip(add.error);
          data.cash-=charge;
          persist();title();
        }
        armory(cmd==='purchaseField'&&!F.armIndex(i)?1:0);break;
      }
      case 'armory':armory(i);el.scrollTop=0;break;
      case 'inspectGear':packers(i,Number(n));break;
      case 'packers':
        packers(i||0);
        break;
      case 'base':
        if (mode === 'report') title();
        camp();
        break;
      case 'salvage': {
        const sum = F.recycle(data, i);
        persist();
        title();
        camp();
        tip('已拆解 · 获得 ' + sum + ' 份材料');
        break;
      }
      case 'build': {
        const scroll = el.scrollTop;
        if (F.build(data, i)) {
          persist();
          title();
          camp();
          el.scrollTop = scroll;
          tip(F.projects[i][0] + ' · ' + data.base[i] + ' 级');
          beep(697, 0.04, 0.21, 0.12);
        }
        break;
      }
      case 'library':
        indexBook(i);
        break;
      case 'variants':
        indexBook(F.types[i].f, i, Number(n));
        break;
      case 'train': {
        if(!walking()||!el.open||!S.trains(r,i))return;
        stopInput();view.reset();started=true;hide();persist();
        tell(S.stops[i]+'　'+S.conditions[S.scene(r).rule],2.4);return;
      }
      case 'search': {
        if (r.fleet&&!A.salvage(r)&&!r.hook) return;
        if (walking()) {
          const done = S.interact(r);
          if(done==='lines'){lines();return;}
          if (done === 'case') {
            stopInput();started=true;events();update();return;
          }
          if (done === 'lift') {
            stopInput();
            view.reset();
            view.paint(r, 0, null);
            tell(r.station!=null?S.stops[r.station]+'　'+S.conditions[S.scene(r).rule]:r.lower?S.belowName(S.scene(r)):'返回地面');
          } else if (done === 'board') {
            if (r.operation === 3 || r.claims.length||r.passenger) A.toExit(r);
            if(String(r.mark).startsWith('exit'))r.gunDir=A.bearing(r,A.aimPoint(r));
            r.cloud = Math.max(3, r.cloud);
            stopInput();
            view.reset();
            view.paint(r, 0, null);
            tell(r.radioGate?.eastWest&&r.mark==='exit2'?'南堤接应船已到，游向两盏绿灯':r.swim?'已下水 · 游向绿色撤离点':'已登船 · 朝绿灯开，或继续探索', 3);
          } else tell(done);
        } else {
          const seam = O.seam(r);
          if(r.hook||(A.salvage(r)&&(!L.plan(r,A.salvage(r).k,null,true).error||(!A.localSite(r)&&!seam)))){
            const err=A.winch(r);if(err)return tell(err);
            dest=null;started=true;update();return;
          }
          if (!A.localSite(r) && seam) {
            if (!A.changeSector(data)) return tell('航路已封，选择另一个方向。');
            stopInput();
            view.reset();
            view.paint(r, 0, null);
            tell('进入 ' + port(r));
          } else {
            const error = A.search(r);
            if (error) return tell(error);
            stopInput();
            view.reset();
            view.paint(r, 0, null);
            noticeEnd = 0;
            $('world').classList.remove('landingFx');
            void $('world').offsetWidth;
            $('world').classList.add('landingFx');
            beep(212, 0.05, 0.22);
          }
        }
        started = true;
        update();
        persist();
        break;
      }
      case 'zipUp':
        if(walking()){S.stopSearch(r);update();}
        break;
      case 'grabAmmo':
        if(walking()&&S.salvageAmmo(r)){events();persist();update();}else tell('需要对应枪械和足够负重');
        break;
      case 'exchange':
        if(walking()&&S.movingSearch(r)?.items[i]===Number(n)&&S.exchange(r,i,true)){
          events();persist();update();
        }
        break;
      case 'grab':
      case 'grabShip':
      case 'grabSafe':
      case 'swapNow': {
        if(!walking()||S.movingSearch(r)?.items[i]!==Number(n)||!A.collect(r,i,cmd==='grabSafe'?'safe':cmd==='grabShip'?'ship':undefined))return;
        if(cmd==='swapNow'){A.use(r,r.cargo.length-1);S.stopSearch(r);}
        events();persist();update();break;
      }
      case 'pistol': {
        if(!walking()||!r.marine.weapon)return;
        L.stowGun(r);persist();cargo('arms');break;
      }
      case 'use': {
        const med=walking()&&L.describe(r.cargo[i]).kind==='急救';
        const done = A.use(r, i);
        if (done) tip(done);
        else if(med){started=true;persist();close();}
        else {
          persist();
          cargo(zone);
          tip('已使用');
        }
        break;
      }
      case 'book':
        filter = '全部';
        book();
        break;
      case 'filter':
        filter = ['全部', '补给', '武器', '贵重', '其他'][i];
        book();
        break;
      case 'pack':
      case 'unpack':
        if(cmd==='pack'&&data.stash[i]!=null){
          const target=L.plan(data,data.stash[i]);
          if(target.error)return tip(target.error);
          if(A.stow(data,i))refreshStore('已放入'+CargoUI.slotName(target.z));
        }else if(cmd==='unpack'&&A.stow(data,i,true))refreshStore();
        else if(cmd==='pack'&&data.stash[i]!=null)tip(L.plan(data,data.stash[i]).error||'无法带出');
        break;
      case 'sellall': {
        if(data.run||!data.stash.length)return;
        const parts = data.stash.some(k=>A.designs.some((d,i)=>!data.built.includes(i)&&d.parts.includes(k)));
        modal('confirm','确认出售全部库存？',
          desc('包括未显示的分类，共 '+data.stash.length+' 件，可得 '+cash(A.value(data.stash))+'。'+
            (parts?'其中有船厂需要的改装零件。':'')+'随身物资将保留。')+
          pair(button('dock 3','取消'),button('confirmSell','确认清仓','loss')),'物资仓库');
        break;
      }
      case 'confirmSell':
        if(panel!=='confirm'||data.run)return;
        A.sellAll(data);Depot.reset();
        refreshStore('全部货款已入账');
        break;
      case 'keep':
      case 'sell':
        if (A.sell(data, i, cmd === 'keep')) refreshStore(cmd === 'keep' ? '已装船' : '货款已入账');
        break;
      case 'stockFilter':Depot.filter(i);inventory();break;
      case 'seeStock':Depot.select(i);inventory();break;
      case 'pageStock':Depot.page(i);inventory();break;
      case 'sortStock':Depot.sort();inventory();break;
      case 'weigh':CargoUI.explain(mode==='sea'?r:data,{ico,button});break;
      case 'bin':cargo(arg);break;
      case 'pickItem':cargo(zone,i);break;
      case 'moveItem':{
        const s=mode==='sea'?r:data;
        const err=L.move(s,i,n);
        if(err)return tip(err);
        persist();cargo(n,i);tip('已移入'+L.names[n]);break;
      }
      case 'lead':{
        if(data.run||!F.armIndex(data.pack[i]))return;
        const b=L.snapshot(data).bins;
        data.pack.unshift(data.pack.splice(i,1)[0]);b.unshift(b.splice(i,1)[0]);
        L.write(data,b);persist();title();cargo('arms',0);break;
      }
      case 'returnItem':
        if(!data.run&&A.stow(data,i,true)){persist();title();cargo(zone);}
        break;
      case 'askDrop':
        el.querySelector('.packActions').innerHTML=button('pickItem '+i,'取消')+button('drop '+i,walking()?'确认放下':'确认抛弃','discard');
        break;
      case 'carry':
      case 'cargo':
        cargo();
        break;
      case 'drop':
        if (walking()) S.discard(r, i);
        else A.toss(r, i);
        cargo(zone);
        persist();
        break;
      case 'map':
        map();
        break;
      case 'pin':
        pin(arg);
        break;
      case 'tube':
        launchTube();
        break;
      case 'reload':
        if ((walking() ? S : A).reload(r)) {
          started = true;
          update();
          beep(118, 0.035, 0.1);
        }
        break;
      case 'fix':
      case 'boost':
      case 'smoke':
        if ((walking() ? S : A).gear(r, cmd)) {
          started = true;
          events();
          update();
          persist();
        }
        break;
      case 'surrender':
        modal(
          'surrender',
          '确定放弃行动？',
          desc('未保护物资和长枪合计 ' + cash(CargoUI.lossValue(r)) + '，放弃后将丢失。安全箱和已封箱货物仍会入库。') +
            pair(button('close', '回到暂停菜单'), button('abandon', '确认放弃', 'loss')),
        );
        break;
      case 'abandon':
        result(A.settle(data, false, '弃船'));
        break;
      case 'sound':
        data.sound = !data.sound;
        wake();
        syncSound();
        beep();
        if (panel === 'pause') pause();
        persist();
        break;
    }
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-a]');
    if (!b || b.disabled) return;
    action(b.dataset.a).catch((e) => tip(e.message));
  });
  const inPlay = () => !el.open && mode === 'sea' && !document.hidden && !West.upright();
  function launchTube(a) {
    if (!inPlay()) return;
    if (walking()) return;
    if (A.torpedo(r, a)) {
      started = true;
      events();
      update();
      persist();
    } else if (!r.tubes) tell('鱼雷已用尽');

  }
  const cfgKey='madwater.controls.8';
  const defaultKeys={search:'f',reload:'r',crouch:'c',fix:'e',smoke:'g',boost:'shift',swap:'x',map:'m',cargo:'tab',tube:'t',aim:'z'};
  const keyNames={search:'互动',reload:'换弹',crouch:'蹲伏 / 技能',fix:'治疗 / 修理',smoke:'投掷',boost:'冲刺',swap:'切枪',map:'地图',cargo:'背包',tube:'鱼雷',aim:'切换开镜'};
  let binding=null,heldZoom=false;
  const defaults=()=>({look:100,scope:100,size:100,opacity:88,hold:false,lock:true,bind:{...defaultKeys}});
  let options=defaults();
  try{
    const o=JSON.parse(storage.getItem(cfgKey));
    if(o&&['look','scope','size'].every(k=>Number.isFinite(o[k])&&o[k]>=25&&o[k]<=200)&&Object.keys(defaultKeys).every(k=>/^(?:[a-z]|tab|shift)$/.test(o.bind[k])))options=o;
  }catch{}
  function saveControls(){
    if(!Number.isFinite(options.opacity)||options.opacity<40||options.opacity>100)options.opacity=88;
    Instruments.configure(options);
    $('world').style.setProperty('--size',Math.min(112,Math.max(85,options.size))*.01);
    try{storage.setItem(cfgKey,JSON.stringify(options));}catch{}
  }
  saveControls();
  function controls(){
    const slider=(id,label,lo=30,hi=180)=>'<label>'+label+'<input type="range" style="--value:'+100*(options[id]-lo)/(hi-lo)+'%" data-scale="'+id+'" min="'+lo+'" max="'+hi+'" value="'+options[id]+'"><output>'+options[id]+'%</output></label>';
    const keys=Object.keys(defaultKeys).map(a=>button('remap '+a,keyNames[a]+'<b>'+(a===binding?'按键…':options.bind[a].toUpperCase())+'</b>',a===binding?'buy':'')).join('');
    modal('settings','操控设置','<div class="scales">'+slider('look','视角灵敏度')+slider('scope','开镜灵敏度')+slider('size','触控键尺寸',85,112)+slider('opacity','触控键不透明度',40,100)+'</div>'+
     pair(button('adsMode','触屏开镜　'+(options.hold?'按住':'点按')),button('mouseMode','鼠标　'+(options.lock?'锁定视角':'拖动观察')))+
     (mode==='landing'?pair(button('manual','玩法说明'),button('portSave','进度备份')):button('manual','玩法说明','wide'))+'<details class="bindings" '+(binding||matchMedia('(pointer:fine)').matches?'open':'')+'><summary>键盘绑定</summary>'+'<div class="keyGrid">'+keys+'</div>'+desc('点选动作后按下新键，重复按键会对调。WASD 移动，1 / 2 主副武器，左键开火，右键按住开镜，Esc 释放鼠标。')+'</details>'+
     pair(button('resetControls','恢复默认'),button(mode==='sea'?'pause':'close','完成','hot')),ephemeral?'即时生效　/　仅限本页':'即时生效　/　本机保存',mode==='sea'?'pause':null);
    el.querySelectorAll('input').forEach(node=>node.oninput=()=>{
     node.style.setProperty('--value',(node.value-node.min)/(node.max-node.min)*100+'%');options[node.dataset.scale]=Number(node.value);node.nextElementSibling.value=node.value+'%';saveControls();
    });
  }
  function canAim(){return inPlay()&&!r.row&&(walking()||!r.swim);}
  function zoomTo(value){
    if(($('focus').getAttribute('aria-pressed')==='true')!==value&&(!value||canAim()))
     $('focus').setAttribute('aria-pressed',String(view.zoom()));
  }
  function holdAim(){heldZoom=true;zoomTo(true)}
  function releaseAim(){if(heldZoom){heldZoom=false;zoomTo(false)}}
  // Some mobile UAs only synthesize click for the primary finger. Dispatch each
  // combat touch once, keeping movement, look, trigger and ADS independently owned.
  const touchButtons=new Map(),recentTouches=new WeakMap();
  // The native click generated after a touch may target the NEW dialog
  // or backdrop once the HUD has changed. Consume just that release.
  const handledReleases=new Map();
  window.addEventListener('pointerdown',e=>{
    for(const [key,hit] of handledReleases){
      if(e.pointerId===key||e.timeStamp-hit.when>750||
          Math.hypot(e.clientX-hit.x,e.clientY-hit.y)<8)handledReleases.delete(key);
    }
  },true);
  window.addEventListener('click',e=>{
    if(!e.isTrusted||!e.detail||!handledReleases.size)return;
    for(const [key,hit] of handledReleases){
      if(e.timeStamp-hit.when>750){handledReleases.delete(key);continue;}
      if(e.pointerId>0&&key!==e.pointerId)continue;
      if(Math.hypot(e.clientX-hit.x,e.clientY-hit.y)>8)continue;
      handledReleases.delete(key);
      e.preventDefault();e.stopImmediatePropagation();return;
    }
  },true);
  let aimFinger=null;
  const worldNode=$('world');
  function combatButton(e){
    return e.target.closest('#hud button,#drill button,#rowDrill button');
  }
  function runButton(button){
    if(!inPlay()||button.disabled)return;
    if(button.id==='focus'){
      if(!options.hold&&canAim())zoomTo(button.getAttribute('aria-pressed')!=='true');
    }else if(button.dataset.a)action(button.dataset.a).catch(err=>tip(err.message));
  }
  worldNode.addEventListener('pointerdown',e=>{
    if(!inPlay()||e.pointerType==='mouse'||e.button!==0)return;
    const button=combatButton(e);
    if(!button||button.disabled||button.id==='fire'||button.id==='tube')return;
    e.preventDefault();
    recentTouches.set(button,performance.now());
    if([...touchButtons.values()].some(t=>t.button===button))return;
    const onRelease=/^(?:map|pause|cargo|leaveRange|restartRow|search)$/.test(button.dataset.a);
    touchButtons.set(e.pointerId,{button,onRelease});
    button.classList.add('held');
    try{button.setPointerCapture(e.pointerId)}catch{}
    if(button.id==='focus'&&options.hold){
      if(canAim()){aimFinger=e.pointerId;holdAim()}
    }else if(!onRelease)runButton(button);
  },true);
  function releaseButton(e){
    const t=touchButtons.get(e.pointerId);
    if(!t)return;
    touchButtons.delete(e.pointerId);
    const {button,onRelease}=t;
    button.classList.remove('held');
    recentTouches.set(button,performance.now());
    if(aimFinger===e.pointerId){aimFinger=null;releaseAim()}
    if(e.type==='pointerup'&&onRelease&&button.contains(document.elementFromPoint(e.clientX,e.clientY))){
      handledReleases.set(e.pointerId,{x:e.clientX,y:e.clientY,when:e.timeStamp});
      runButton(button);
    }
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])
    window.addEventListener(name,releaseButton,true);
  worldNode.addEventListener('click',e=>{
    const button=combatButton(e);
    if(!button||!e.detail)return;
    if(e.pointerType==='touch'||e.pointerType==='pen'||e.sourceCapabilities?.firesTouchEvents||
       (!e.pointerType&&performance.now()-recentTouches.get(button)<750)){
      e.preventDefault();e.stopImmediatePropagation();
    }
  },true);
  $('focus').onclick=e=>{if(!options.hold||!e.detail)zoomTo($('focus').getAttribute('aria-pressed')!=='true')};
  $('focus').onpointerdown=e=>{
    if(e.pointerType==='mouse'&&options.hold&&canAim()){$('focus').setPointerCapture(e.pointerId);holdAim()}
  };
  $('focus').onpointercancel=$('focus').onpointerup=$('focus').onlostpointercapture=e=>{if(e.pointerType==='mouse')releaseAim()};
  function look(dx,dy){
    const scale=($('focus').getAttribute('aria-pressed')==='true'?options.scope:options.look)*.01;
    view.turn(dx*scale,dy*scale);started=true;
  }
  function dragView(e,o){
    look(e.clientX-o.x,e.clientY-o.y);o.x=e.clientX;o.y=e.clientY;
  }
  $('tube').onpointerdown=e=>{
    if(!inPlay()||e.button!==0||walking()||tubePointer)return;
    wake();started=true;$('tube').setPointerCapture(e.pointerId);tubePointer={x:e.clientX,y:e.clientY,id:e.pointerId};
  };
  $('tube').onpointermove=e=>{if(e.pointerId===tubePointer?.id)dragView(e,tubePointer)};
  $('tube').onpointerup=e=>{if(e.pointerId===tubePointer?.id){tubePointer=null;launchTube(view.yaw)}};
  $('tube').onpointercancel=$('tube').onlostpointercapture=e=>{if(e.pointerId===tubePointer?.id)tubePointer=null};
  $('tube').onclick=e=>{if(!e.detail)launchTube(view.yaw)};
  $('world').oncontextmenu=e=>e.preventDefault();
  function unlock(){
    if(document.pointerLockElement===ocean)document.exitPointerLock();
    releaseAim();
  }
  document.addEventListener('pointerlockchange',()=>{
    if(mouseAim?.mouse)mouseAim=null;
    if(document.pointerLockElement!==ocean){if(firePointer==null)firing=false;if(aimFinger==null)releaseAim();keys.clear();}
    else if(!inPlay()||walking()&&S.movingSearch(r))unlock();
  });
  document.addEventListener('mousemove',e=>{
    if(document.pointerLockElement===ocean&&inPlay())look(e.movementX,e.movementY);
  });
  ocean.onmousedown=e=>{
    if(!inPlay()||r.row||e.sourceCapabilities?.firesTouchEvents)return;
    if(e.button===2)holdAim();
    if(e.button===0&&!mouseAim&&(walking()||!r.swim)){firing=true;tapFire=.067;}
  };
  window.addEventListener('mouseup',e=>{
    if(e.button===2&&aimFinger==null)releaseAim();
    if(e.button===0&&firePointer==null)firing=false;
    if(!e.buttons&&mouseAim?.mouse)mouseAim=null;
  });
  ocean.onpointerdown=e=>{
    if(!inPlay())return;
    if(e.pointerType!=='mouse')e.preventDefault();
    wake();started=true;
    if(!r.row&&(e.pointerType==='mouse'||e.clientX>innerWidth*.48)){
      if(mouseAim)return;
      const mouse=e.pointerType==='mouse';
      if(mouse&&e.button===2)holdAim();
      if(mouse&&e.button===0&&(walking()||!r.swim)){firing=true;tapFire=.067}
      if(mouse&&options.lock&&ocean.requestPointerLock){
        if(document.pointerLockElement!==ocean)try{ocean.requestPointerLock()?.catch(()=>{});}catch{}
        if(document.pointerLockElement===ocean)return;
      }
      if(!mouse||!options.lock||!ocean.requestPointerLock)ocean.setPointerCapture(e.pointerId);
      mouseAim={mouse,x:e.clientX,y:e.clientY,id:e.pointerId,pressed:mouse&&e.button===0};
    }else if(!pointer){
      ocean.setPointerCapture(e.pointerId);
      pointer={x:e.clientX,y:e.clientY,id:e.pointerId};dest=null;
    }
  };
  ocean.onpointermove=e=>{
    if(!inPlay()||document.pointerLockElement===ocean)return;
    if(e.pointerId===mouseAim?.id){dragView(e,mouseAim);return;}
    if(e.pointerId!==pointer?.id)return;
    const {x,y}=pointer,dx=e.clientX-x,dy=e.clientY-y,d=Math.hypot(dx,dy);
    if(d<4){joy=null;return;}
    const m=Math.max(Math.min(50,innerHeight*.098),d);
    joy={x,y,dx:dx/m,dy:dy/m};
  };
  ocean.onpointerup=ocean.onlostpointercapture=ocean.onpointercancel=e=>{
    if(e.pointerId===mouseAim?.id){
      if(mouseAim.pressed&&!(e.buttons&1))firing=false;
      if(mouseAim.mouse&&!(e.buttons&2))releaseAim();
      mouseAim=null;
    }
    if(e.pointerId===pointer?.id){pointer=joy=null;$('helm').hidden=keys.size>0;}
  };
  $('fire').onpointerdown=e=>{
    if(!inPlay()||firePointer!=null)return;
    e.preventDefault();wake();started=true;
    $('fire').setPointerCapture(e.pointerId);firePointer=e.pointerId;
    aimOrigin={x:e.clientX,y:e.clientY};firing=true;tapFire=.067;
  };
  $('fire').onpointermove=e=>{if(e.pointerId===firePointer)dragView(e,aimOrigin)};
  $('fire').onpointerup=$('fire').onpointercancel=$('fire').onlostpointercapture=e=>{
    if(e.pointerId===firePointer){firing=false;firePointer=aimOrigin=null;}
  };
  $('fire').onclick=e=>{if(e.detail===0&&inPlay()){started=true;tapFire=.067;}};
  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if(el.open&&panel==='settings'&&binding){
      e.preventDefault();
      if(k==='escape'){binding=null;controls();return;}
      if(!/^(?:[a-z]|shift|tab)$/.test(k)||['w','a','s','d','j','l'].includes(k)){
        tip('请使用非移动字母键、Tab 或 Shift。');return;
      }
      const prev=Object.keys(options.bind).find(o=>options.bind[o]===k);
      if(prev)options.bind[prev]=options.bind[binding];
      options.bind[binding]=k;binding=null;saveControls();controls();return;
    }
    if(document.querySelector('.loadBreakdown[open],.detailView[open]'))return;
    if(el.open&&mode==='sea'&&((panel==='hold'&&k===options.bind.cargo)||(panel==='chart'&&k===options.bind.map))){
      e.preventDefault();if(!e.repeat)close();return;
    }
    if (el.open || e.altKey || e.ctrlKey || e.metaKey) return;
    if (!inPlay()) return;
    if(parked&&!r.row&&/^[1-7]$/.test(k)){if(!e.repeat)selectArm(+k-1);return;}
    if(r.row&&['z','j','l','t'].includes(k))return;
    if(!parked&&walking()&&(k==='1'||k==='2')){
      if(!e.repeat)action(k==='1'?'primary':'sidearm');return;
    }
    const key=Object.keys(options.bind).find(a=>options.bind[a]===k);
    const actionKey=k==='escape'?'pause':key||(k==='b'?'cargo':k==='q'?'smoke':null);
    if(actionKey==='aim'){if(!e.repeat)zoomTo($('focus').getAttribute('aria-pressed')!=='true');return;}
    if (actionKey) {
      e.preventDefault();
      if (!e.repeat) action(actionKey);
      return;
    }
    if (['j','l','a', 's', 'd', 'w', 'arrowup', 'arrowleft', 'arrowright', 'arrowdown', ' '].includes(k)) {
      e.preventDefault();
      keys.add(k);
      started = true;
      if (k === ' ' && !e.repeat) tapFire = 0.13;
    }
  });
  window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
  window.addEventListener('blur', stopInput);
  window.addEventListener('pagehide',stopInput);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stopInput();
      cancelAnimationFrame(raf);
      if (mode === 'sea') {
        persist();
        if (!el.open&&!parked) pause();
      }
    } else sync();
  });
  window.addEventListener('pagehide', () => {
    if (!busy && mode === 'sea') persist();
  });
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) sync();
  });
  window.addEventListener('resize', () => {
    if (mode === 'sea' && r) view.paint(r, 0, joy);
    if (mode === 'landing') West.storm(0);
  });
  V.ready.then(() => {
    if (mode === 'landing') West.storm(0);
  });
  West.setup({
    get data(){return data;},
    maps(){dock(0);},
    chooseSite(i){
      if(data.run)return;
      A.fit(data,'map',0);A.fit(data,'task',3);data.plan=i;
      persist();title();
    },
    setPlan(task){
      if(!data.run){A.fit(data,'map',0);A.fit(data,'task',task);persist();title();}
    },
    start(){
      wake();
      mode = 'west';
      $('landing').hidden = true;
      stopInput();
      cancelAnimationFrame(raf);
      syncSound();
    },
    idle(){ return mode==='landing' && !busy && !el.open; },
    playAudio(){ wake(); return audio; },
    back(){title();},
    warehouse(){dock(3);},
    tip, persist, ico,
    sleep(){
      if(mode==='sea') {
        stopInput(); persist();
        if(!el.open&&!parked) pause();
      }
    },
    resume(){ if(mode==='landing') sync(); },
  });
  title();
})();
