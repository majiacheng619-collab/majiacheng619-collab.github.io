'use strict';
(() => {
  const A = Raid,
    V = Seascape,
    $ = (id) => document.getElementById(id),
    el = $('sheet'),
    ocean = $('waterline');
  const paths = {
    crew: 'M4 20v-2a6 6 0 1 1 12 0v2zM6 7a4 4 0 1 1 8 0 4 4 0 1 1-8 0M17 4q5 3 0 7m1 2q4 1 4 7h-3',
    tube: 'M5 13 16 2h6v6L11 19l-6-6zm0 0-3 1v6l4-4m5 3-1 3H4l4-4m6-13 5 5',
    yard: 'm4 4 6 6m4 4 6 6M6 2 2 6m13 13-3 3M20 4A5 5 0 0 0 13 10L3 19a2 2 0 0 0 3 3l10-10a5 5 0 0 0 6-6l-4 3-2-2z',
    store: 'M3 10l2-6h14l2 6M3 10q2 5 6 0q3 5 6 0q4 5 6 0M5 13v8h14v-8M10 21v-5h4v5',
    fix: 'M9 4h6v5h5v6h-5v5H9v-5H4V9h5z',
    cloud: 'M5 19a4 4 0 0 1-1-8 6 6 0 1 1 12-2 5 5 0 1 1 2 10H5M7 6Q6 4 3 4M17 5l3-2',

    rose: 'M12 1v22M1 12h22M4 4l16 16M20 4 4 20M12 3a9 9 0 1 1-.01 0M12 3l2 9-2 9-2-9z',
    full: 'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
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
    close: 'M5 5l14 14M19 5 5 19',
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
  const metres = (d) => Math.round(d * 0.14) + ' m';
  const knots = (v) => Math.round(v * 0.14 * 1.94384);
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
  const view = V.view(ocean);
  const online = location.pathname.startsWith('/water-world/') && location.protocol.startsWith('http');
  document.querySelectorAll('.online').forEach((a) => (a.hidden = !online));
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
  let ephemeral = !storage;
  const slot = Mooring.create(storage, A.valid);
  let data = A.profile(),
    mode = 'landing',
    r,
    film = 0,
    shot = -1,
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
    text('localStatus', '未保存');
    return false;
  }
  function persist() {
    if (!data || ephemeral) return Promise.resolve(false);
    try {
      slot.write(data);
      unsaved = false;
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
    if (data?.sound === false || !window.AudioContext) return;
    try {
      if (!audio) {
        audio = new AudioContext();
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
    panel = '';

    sync();
  }
  function modal(name, label, content, kicker = '黑潮封锁', back = null) {
    stopInput();
    cancelAnimationFrame(raf);
    panel = name;
    el.className = name;
    el.innerHTML =
      '<section class="dialog-box"><header class="panel-head">' +
      (back ? button(back, ico('back'), 'back') : '') +
      '<div><small>' +
      kicker +
      '</small><h2 id="heading">' +
      label +
      '</h2></div><button class="close" data-a="close" aria-label="关闭">' +
      ico('close') +
      '</button></header><div class="body">' +
      content +
      '</div><div id="popnote" hidden role="status"></div></section>';
    if (!el.open) el.showModal();
    el.querySelector('.back')?.setAttribute('aria-label', '返回');
    el.querySelector('.close').focus({ preventScroll: true });
    el.scrollTop = 0;
    syncSound();
  }
  el.addEventListener('cancel', (e) => {
    e.preventDefault();
    close();
  });
  el.addEventListener('click', (e) => {
    if (e.target === el) close();
  });

  function runFilm() {
    mode = 'film';
    film = 0;
    shot = -1;
    $('film').hidden = false;
    $('world').hidden = $('landing').hidden = true;
    text('sortie', port(r) + '　/　' + A.operations[r.operation][0]);
    frameFilm(0);
    sync();
  }
  function frameFilm(dt) {
    film += dt;
    if (film >= 5.8) {
      enterSea();
      return;
    }
    const i = film < 2.75 ? 0 : 1;
    if (shot !== i) {
      shot = i;
      const target = A.aimPoint(r);
      const plan =
        typeof r.mark === 'number'
          ? target.name + '可以靠船。搜完前厅，向北端电台推进。'
          : [
              '快艇后面有块潜水表。捞上来，去西堤换钱。',
              '灰鲭号从旧渡口运金条。西堤外海有接应，别让它跑了。',
              '目标是' + A.maps[r.zone][1] + '。拿到港钥后，追兵会循信号赶来。',
            ][r.operation];
      $('captions').querySelector('small').textContent = i
        ? '接应船　/　' + r.gates[0].name
        : '港务处　/　出港许可';
      $('captions').querySelector('p').textContent = i
        ? '在绿圈里等我靠船。贵重货物先封箱，万一沉船也能保住。'
        : plan;
      beep(i ? 291 : 103, 0.044, 0.28);
    }
    V.brief($('briefing'), r, film);
    $('timeline').firstElementChild.style.width = (film / 5.8) * 100 + '%';
  }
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
  const cash = (n) => '₵ ' + n.toLocaleString('en-US');
  const artCell = (i) => (i % 3) * 50 + '% ' + Math.floor(i / 3) * 50 + '%';
  const icon = (i) =>
    i > 8
      ? '<i class="thumb freight" style="background-position:' +
        (((i - 9) % 4) * 100) / 3 +
        '% ' +
        (Math.floor((i - 9) / 4) * 100) / 3 +
        '%"></i>'
      : '<i class="thumb equipment" style="background-position:' + artCell(i) + '"></i>';
  const boat = (i) =>
    '<i class="thumb ship"><i class="ships" style="background-position:' + px(i) + '"></i></i>';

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
  const fleetName = (s) => A.ships[s.ship].name + ' · ' + A.guns[s.gun].name;
  function title() {
    mode = 'landing';
    r = null;
    $('world').hidden = $('film').hidden = true;
    $('landing').hidden = false;
    text('localStatus', ephemeral ? '本局无法存档' : unsaved ? '未保存' : '本机自动保存');
    text('campaign', '港务电台');
    text('keys', activeLabel());
    function activeLabel() {
      return data.run ? '查看战绩' : '合同 · 船长 · 会战';
    }
    const s = data.run || data;
    const op = (data.run ? s.operation : data.task) ?? 3,
      active = !!data.run;
    text('bank', cash(data.cash));
    text('portName', port(s));
    text('chartTime', duration(T.period(s) - (s.seconds || 0)));
    text('hull', A.ships[s.ship].name + '号');
    text('rig', A.guns[s.gun].name + '  /  ' + (s.mod >= 0 ? A.designs[s.mod].name : A.ships[s.ship].kind));
    text('cost', active ? '未撤出 ' + cash(A.value(s.cargo)) : '出战价值 ' + cash(A.price(data)));
    for (const btn of document.querySelectorAll('.secondary button,#zoneChoice,#roster'))
      btn.disabled = active;
    $('operations').innerHTML =
      !active && s.sector == null
        ? (s.zone ? [3, 2] : [3, 0, 1, 2])
            .map((i) =>
              button('task ' + i, A.operations[i][0], op === i && data.plan == null ? 'chosen' : ''),
            )
            .join('')
        : '';
    $('operations').hidden = active || s.sector != null;
    for (const b of $('operations').children)
      b.setAttribute('aria-pressed', String(b.classList.contains('chosen')));
    textOf('enter', active ? (s.foot != null ? '继续岸上行动' : '继续突围') : '出港 · ' + port(s));
    text(
      'teaser',
      active
        ? s.foot != null
          ? '战局暂停 · ' + esc(O.sitesFor(s)[s.foot].name) + '　生命 ' + s.marine.hp + ' / ' + s.marine.max
          : '战局已暂停。' + fleetName(s) + '，船体 ' + s.hp + ' / ' + s.max + '。'
        : s.sector != null
          ? '远海 · 登岸夺下电台，或沿边界驶入相邻航区。'
          : data.plan != null
            ? '航标已设在' + C.sites[data.plan].name + '，靠近后登岸，搜查前厅。'
            : A.operations[op][1],
    );
    V.splash($('rain'), 0, s);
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
      '黑潮行动',
      [
        [
          '保货与漂流',
          '点载重条打开货舱，花三成货值封箱。船沉后有 90 秒求救。呼叫拖船保散货，抢修保舰艇，硬撑漂流可能保住两者。岸上阵亡和超时没有漂流。',
        ],
        [
          '潮汐与黑潮',
          '浅色虚线是低潮浅滩，驶入减速。东流顺向往东开，西流反之。最后 85 秒黑潮从南侧逼近。按 C 或点技能名施放船长技能。',
        ],
        [
          '短途赚钱',
          '先打掉快艇，贴近货箱自动打捞。随时进绿圈，停留到接应完成。返港卖货，换更快的船和更好的枪。',
        ],
        [
          '登岸',
          '靠近码头按 F 或点登岸。向北走到箱子旁按 F。移动躲开红线，按住开火击倒守卫。靠近背囊搜枪，点背包换装。',
        ],
        [
          '占领',
          '清除守卫，在北端接管电台。侧室配电箱开启对面的保险库和货梯。下层关闭危险源，可以拿到金砖。回到南侧码头按 F 登船，沿箭头撤离。死亡会丢失本次收获和未登记的领地。',
        ],
        [
          '建造',
          '回港后进领地，拆解建材。首次登陆前厅的两批建材可建浮桥工场。每次成功撤离，驻军会交付物资。',
        ],
        [
          '远海',
          '远海图可点选航区，海上到边界按 F 换区。时间、伤势和战利品跟着你。相同航区一趟只能进入一次。',
        ],
        [
          '陆战操作',
          'E 包扎、Q 震撼、Shift 冲刺、R 换弹、M 平面图、B 背包。撤离前回到码头登船。上岸时船只避战，封锁和运金船时间照常流逝。',
        ],
        [
          '转运赚双倍',
          '撤离后，货主有时会出两倍价钱请你转运整船货。接下就会直接去下一片海，安全撤出才能收款。转运箱单独封存，不占货舱。',
        ],
        [
          '解封零号港',
          '每片海域的旗舰都有一把港钥。击沉旗舰，捞起橙箱。港钥会发报招来追兵，撤回港后才能登记。集齐三把就能解锁港防重炮。',
        ],
        [
          '操船与射击',
          '拖动海面掌舵。按住开火自动追瞄，拖动开火键自由射击。点鱼雷自动拦截，拖动后松手按方向发射。击中船尾多四成伤害。高速冲撞能重创敌船，自己也会受损。',
        ],
        [
          '什么会丢',
          '沉没、弃船或封锁倒计时结束，损失出战船、枪、补给和本局货物。仓库与钱包保留。港务处一直提供免费的拖船、机枪和一包修理工具。',
        ],
        [
          '拦截金条',
          '在拆船湾选择截运。灰鲭号开往西堤，点海图看航线。它会发射鱼雷，横向躲开，抢到金条后尽快撤离。',
        ],
        ['船厂改装', '先别把所有货都卖掉。交给船厂的零件能换取永久改装，船沉后也能再用。'],
        [
          '快捷键',
          'WASD 或方向键掌舵，鼠标左键瞄准射击，右键短航。空格自动追瞄，T 鱼雷，R 换弹，Shift 加速，E 修理，Q 烟幕，F 搜查，M 海图，B 货舱，Esc 暂停。',
        ],
        ['存档', '切到后台自动暂停。在同一浏览器里可以接着玩。清除网站数据会重置进度。'],
      ]
        .map((i) => entry(...i))
        .join('') +
        button('close', '知道了', 'hot wide') +
        (online
          ? '<div class="web"><a href="WaterWorld.zip" download>下载离线版</a><a href="brief.html">玩法介绍</a></div>'
          : ''),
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
        pair(button('manual', '操作指南'), button('sound', data.sound ? '关闭音效' : '开启音效')) +
        button('home', '保存战局，回到标题', 'wide') +
        button('surrender', '弃船并放弃装备', 'wide loss') +
        desc('战局可继续。想保住船和货物，必须在绿圈里完成撤离。'),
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
  function itemArt(k) {
    if (k < F.core) return icon(A.goods[k][2]);
    const s = F.spec(k);
    let body = '';
    if (s) {
      const col = ['#9a704c', '#967944', '#576e6f', '#416779', '#675756', '#506549', '#8d5232', '#555673'][
        s.t.f
      ];
      body =
        '<g transform="translate(11,11)"><path fill="#121e22" d="M1 9L16 1H63V44L47 54H1Z"/>' +
        '<path fill="' +
        col +
        '" d="M2 10L15 2H61V44L48 52H2Z"/>' +
        '<path fill="#04111e80" d="M48 10L62 2V44L48 53Z"/><path fill="#ffffff35" d="M2 10L15 2H61L48 10Z"/>' +
        '<path stroke="#191f1d" stroke-width="4" d="M12 52V10L24 2M39 52V10L52 2"/>' +
        '<path fill="#dadbc6" d="M17 18H34V39H17Z"/><path stroke="#362e29" stroke-width="2" d="M20 22H30M20 32H30M20 35H29"/>' +
        '<path stroke="#e8b75a" stroke-width="3" d="M53 19L58 16M53 25L58 22"/></g>';
    } else if (k <= 26) {
      const len = [15, 25, 22, 30][k - 23],
        stock = ['#536463', '#735d41', '#955431', '#62634c'][k - 23];
      body =
        '<g transform="rotate(-32 43 40)"><path fill="' +
        stock +
        '" stroke="#161f25" d="M3 38L29 34L29 40L16 42L5 51L2 50Z"/>' +
        '<path stroke="#acbabb" stroke-width="3" d="M47 34H' +
        (54 + len) +
        '"/>' +
        '<path stroke="#11181c" stroke-width="3" d="M47 36H' +
        (54 + len) +
        '"/>' +
        '<path fill="#384444" stroke="#101d22" d="M23 31H' +
        (k === 23 ? 54 : 68) +
        'V39H50L51 55L42 56L41 40H36L31 51L26 50L29 40H23Z"/>' +
        '<path stroke="#8c9994" stroke-width="2" d="M26 33H51M44 46L45 53"/>' +
        '<rect x="50" y="37" width="' +
        (k === 23 ? 5 : 16) +
        '" height="6" fill="' +
        stock +
        '"/>' +
        (k === 26
          ? '<path stroke="#111" stroke-width="8" d="M26 26H49"/><path stroke="#abbcb3" stroke-width="3" d="M28 24H49"/>'
          : '') +
        '</g>';
    } else if (k === 27) {
      body =
        '<path fill="#55604c" stroke="#111d23" stroke-width="3" d="M23 13H33L38 23H48L54 13H63V29L69 36V64H17V36L23 29Z"/><path stroke="#292f2a" stroke-width="5" d="M23 41H63M23 49H63M23 57H63"/><path stroke="#a5b294" stroke-width="4" d="M33 31H53"/>';
    } else if (k === 29) {
      body =
        '<g transform="rotate(28 44 40)"><rect x="31" y="18" width="24" height="50" rx="6" fill="#445550" stroke="#9bafa4"/><path stroke="#c5a865" stroke-width="5" d="M32 29H54M32 57H54"/><path stroke="#141e23" stroke-width="9" d="M37 42H50"/><circle cx="52" cy="15" r="7" fill="none" stroke="#a1aea7" stroke-width="2"/></g>';
    } else {
      body =
        '<path fill="#a3aa94" stroke="#384742" stroke-width="3" d="M14 26H72V61H14Z"/><path stroke="#872e29" stroke-width="7" d="M42 31V55M30 43H54"/><path stroke="#788981" fill="none" stroke-width="5" d="M29 26V17H54V26"/>';
    }
    return (
      '<i class="thumb fieldIcon"><svg width="86" height="76" viewBox="0 0 86 76" aria-hidden="true">' +
      body +
      '</svg></i>'
    );
  }

  function itemLine(k, buttons = '', more = '', qty = 1) {
    const [name, price, cell, grade, kg, kind, info] = A.goods[k];
    const part = A.designs.find((spec, i) => spec.parts.includes(k) && !data.built.includes(i));
    if (part) more += '<p class="component">改装用料 · ' + part.name + '</p>';
    return (
      '<div class="lootLine" style="--grade:' +
      C.colors[grade] +
      '">' +
      itemArt(k) +
      '<div class="lootDesc"><strong>' +
      name +
      (qty > 1 ? ' × ' + qty : '') +
      '</strong><small>' +
      tagOf(k) +
      ' · ' +
      kg +
      ' kg · ' +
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
  function inventory() {
    const safe =
      '<div class="price-row"><span>已带出 <b>' +
      data.found.length +
      ' / ' +
      A.goods.length +
      '</b> 种物资</span>' +
      button('book', '物资图鉴') +
      '</div>';
    const held = data.pack.map((k, i) => itemLine(k, button('unpack ' + i, '放回'))).join('');
    const plan = held ? heading('下趟随船　' + data.pack.length + ' / ' + stashCap) + held : '';
    if (!data.stash.length) return safe + plan + desc('仓库里没有散货。拖船上的货得撤出来才算你的。');
    const counts = new Map();
    for (const k of data.stash) counts.set(k, (counts.get(k) || 0) + 1);
    const rows = [...counts]
      .sort((a, b) => A.goods[b[0]][1] - A.goods[a[0]][1])
      .map(([k, q]) => {
        const i = data.stash.indexOf(k);
        const use =
          k === 4 || k === 5
            ? button('keep ' + i, '装船', 'buy')
            : F.packable(k)
              ? button('pack ' + i, '随船', 'buy', data.pack.length >= stashCap)
              : '';
        return itemLine(k, use + button('sell ' + i, '卖一件'), '', q);
      });
    return (
      safe +
      pair(button('base', '领地 · 拆解建材'), button('packers', '更换背包')) +
      plan +
      '<div class="price-row"><span>仓库总值　<span class="brass">' +
      cash(A.value(data.stash)) +
      '</span></span>' +
      button('sellall', '全部出售', 'hot') +
      '</div>' +
      desc('可选 12 件随船。枪械可带去登岸，原料可以在领地拆解。') +
      rows.join('')
    );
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
      '物资图鉴',
      desc('船用与交易品 23 件，登岸装备 8 件。另有 240 种原料，分 24,000 种包装规格。') +
        button('library 0', '原料与回收价格', 'wide buy') +
        '<details class="footGear"><summary>登岸装备 · 8 件</summary>' +
        F.field.map((_, j) => itemLine(F.core + j)).join('') +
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
                (data.found.includes(k) ? '✓ 已带出　' : '') +
                (k === 6 ? '击沉旗舰后打捞' : C.hints(k).join('、') || '巡逻艇残骸') +
                '</p>',
            ),
          )
          .join(''),
      '拆船湾　/　已带出 ' + data.found.length + ' 种',
      'dock 3',
    );
  }
  function holdList() {
    const stats = A.ships[r.ship],
      mass = C.mass(r.cargo.concat(r.sealed)),
      drop = (i) => button('drop ' + i, '抛弃');
    const contents = r.cargo
      .map((k, i) =>
        itemLine(
          k,
          (C.usable.includes(k) || (k >= F.core && k < F.offset)
            ? button('use ' + i, k === 4 || k === 5 ? '换装' : '使用', 'buy')
            : '') +
            (k === 6 || (k === 3 && r.delivery === 'taken')
              ? ''
              : button('secure ' + i, '封箱 ' + cash(Math.ceil(A.goods[k][1] * T.cfg.fee)))) +
            drop(i),
        ),
      )
      .join('');
    const buffs = [
      r.diesel > 0 ? '柴油提速 ' + Math.ceil(r.diesel) + ' 秒' : '',
      r.pierce ? '穿甲弹 ' + r.pierce + ' 发' : '',
      r.scan > 0 ? '岸基雷达 ' + Math.ceil(r.scan) + ' 秒' : '',
      r.lamp ? '探照灯' : '',
      r.plate ? '加焊钢板' : '',
    ].filter(Boolean);
    return (
      '<div class="price-row"><span>总重 ' +
      mass +
      ' kg　·　航速 ' +
      knots(
        stats.speed *
          A.loadFactor(r) *
          T.speed(r) *
          (r.cargo.includes(6) ? 0.86 : 1) *
          (r.diesel > 0 ? 1.2 : 1),
      ) +
      ' 节</span><b class="brass">' +
      cash(A.value(r.cargo) + A.value(r.sealed)) +
      '</b></div>' +
      (buffs.length ? desc(buffs.join('　/　')) : '') +
      (r.contract
        ? '<div class="notice">转运箱封存中。撤离可收 ' +
          cash(2 * r.contract) +
          '，沉船损失 ' +
          cash(r.contract) +
          '。</div>'
        : '') +
      heading('压舱格　' + r.sealed.length + ' / ' + T.capacity(r)) +
      desc('付三成货值封箱，沉船也能带回。封箱仍计重量，港钥和截运金条除外。') +
      manifest(r.sealed) +
      heading('我的货舱　' + r.cargo.length + ' / ' + A.bays(r)) +
      (contents || desc('靠近漂浮物自动捞取。蓝色码头可登岸，步行后靠近箱子搜查。')) +
      desc('满舱时漂浮物会替换便宜货，门卡、港钥和截获的金条会保留。箱子里的货可以自己挑。') +
      pair(button('map', '战术海图'), button('pin near', '标记最近撤离点', 'hot')) +
      button('close', '继续航行', 'wide')
    );
  }
  function cargo() {
    if (walking()) return personCargo();
    modal('hold', '船上物资', holdList(), fleetName(r) + '　/　' + A.crew[r.officer][0]);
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
        (world.sector != null ? desc('驶到边缘换区。已经过 ' + world.visited.length + ' 个航区。') : '')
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
      '<canvas width="760" height="760" id="big" aria-label="战术海图"></canvas><div class="legend"><span class="win">绿圈 撤离</span><span class="loss">红色 敌船</span><span style="color:var(--glow)">橙色 港钥</span><span>白色 我</span></div>' +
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
    const name = equipment ? item[0] : item.name;
    const img = vessel ? boat(i) : icon(equipment ? i + 3 : Math.min(2, i));
    const cost = equipment ? item[1] : item.price;
    const fitted = equipment ? data.kit[i] : data[kind] === i,
      owned = !equipment && (!i || data[kind + 's'][i] > 0);
    const locked = kind === 'gun' && i === 3 && data.keys.length < 3 && !data.cycle;
    const summary = equipment
      ? item[2]
      : vessel
        ? item.kind +
          ' · ' +
          knots(item.speed) +
          ' 节 · 船体 ' +
          (item.hp + 10 * data.base[0]) +
          ' · ' +
          A.bays({ ...data, ship: i }) +
          ' 格'
        : '单发 ' + item.power + ' · 射程 ' + Math.round(item.range * 0.14) + ' 米';
    const control = fitted
      ? equipment
        ? '退回费用'
        : '已装备'
      : owned
        ? '装船'
        : locked
          ? '需三把钥匙'
          : cash(cost);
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
  function dock(tab = 0) {
    if (data.run) {
      tip('战局未结束，请先继续突围。');
      return;
    }
    storeTab = tab;
    const menus = ['海域', '船市', '船员', '仓库', '改装'];
    const tabs =
      '<div class="tabs">' +
      menus.map((k, n) => button('dock ' + n, k, n === tab ? 'chosen' : '')).join('') +
      '</div>';
    let page = '';
    if (!tab) {
      page =
        pair(button('atlas', '远海航区', 'buy'), button('base', '我的领地')) +
        desc('选择近海登陆，或打开远海图，选择新的驻地。') +
        '<div class="stores">' +
        A.maps
          .map(([name, flag, hint, time], i) =>
            button(
              'fit map ' + i,
              '<i class="map-art scene-art" style="background-position:' +
                art([0, 2, 4][i]) +
                '"></i>' +
                '<span><strong>' +
                name +
                '</strong><small>' +
                flag +
                '　' +
                duration(time) +
                '</small><small>' +
                hint +
                '</small></span><em>' +
                (data.keys.includes(i) ? '已取回' : ['近海', '危险', '重兵'][i]) +
                '</em>',
              'stockline ' + (i === data.zone && data.sector == null ? 'chosen' : ''),
            ),
          )
          .join('') +
        '</div>' +
        '<div class="chips">' +
        boat(data.ship) +
        icon(Math.min(2, data.gun)) +
        '<div><strong>' +
        fleetName(data) +
        '</strong><p>' +
        A.crew[data.officer][0] +
        '　/　' +
        A.bays(data) +
        ' 格货舱</p></div></div>' +
        (data.zone === 0 && data.sector == null
          ? button(
              'preview',
              data.plan == null ? '拆船湾海图 · 选择物资点' : '航标 · ' + C.sites[data.plan].name,
              'wide buy',
            )
          : '') +
        pair(button('dock 1', '更换装备'), button('record', '港钥与战绩'));
    } else if (tab === 1) {
      page =
        desc('点价格购买并装船，换下的装备留在港内。只有撤离才能保住带出海的装备。') +
        [
          ['船只', 'ship', A.ships],
          ['舰载武器', 'gun', A.guns],
          ['随船补给', 'kit', A.kits],
        ]
          .map(
            ([head, k, list]) =>
              heading(head) + '<div class="stores">' + list.map((v, i) => lot(k, v, i)).join('') + '</div>',
          )
          .join('');
    } else if (tab === 2) {
      page =
        desc('一艘船只能带一位搭档。') +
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
    } else
      page =
        inventory() +
        heading('留在港内') +
        desc(
          [
            ...A.ships
              .slice(1)
              .map((s, i) =>
                data.ships[i + 1] - (data.ship === i + 1) > 0
                  ? s.name + ' × ' + (data.ships[i + 1] - (data.ship === i + 1))
                  : null,
              ),
            ...A.guns
              .slice(1)
              .map((s, i) =>
                data.guns[i + 1] - (data.gun === i + 1) > 0
                  ? s.name + ' × ' + (data.guns[i + 1] - (data.gun === i + 1))
                  : null,
              ),
          ]
            .filter(Boolean)
            .join('，') || '没有闲置的船只或武器。',
        );
    modal(
      'fleet',
      '零号港　' + cash(data.cash),
      tabs +
        page +
        '<div class="bill"><div>' +
        fleetName(data) +
        '<span>沉船损失 ' +
        cash(A.price(data)) +
        '</span></div>' +
        button('start', '出港 · ' + port(data), 'hot') +
        '</div>',
      '港钥 ' + data.keys.length + ' / 3　　' + port(data),
    );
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
      '零号港的三把钥匙',
      desc('击沉下列旗舰，用绿圈撤出港钥。三把集齐，封锁解除，船市开放港防重炮。') +
        A.maps
          .map(([name, flag], i) =>
            entry(
              name + '　/　' + flag,
              data.keys.includes(i) ? '港钥已交还' : '港钥在旗舰上',
              button('select ' + i, '备战', 'buy', !!data.run),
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
    tell('航标已更新，沿箭头方向驾驶');
  }
  function result(o) {
    persist();
    mode = 'report';
    $('drifting').hidden = true;
    $('hud').hidden = false;
    $('notice').hidden = true;
    $('prompt').hidden = true;
    const worth = A.value(o.cargo);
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
      o.ship && A.ships[o.ship].name,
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
                : '船只损失',
      '<canvas id="track" width="890" height="331" aria-label="本局航迹"></canvas><div class="keyline"><span>白点 起航　 <b>×</b> 击沉　 ◎ 终点</span><span>造成伤害 ' +
        o.gunnery.damage +
        '</span></div>' +
        (o.delivery === 'taken' && o.won ? '<div class="banner">截运成功　·　金条已入库</div>' : '') +
        debrief(o) +
        message +
        (o.domain?.fresh.length
          ? '<div class="banner">新驻地 · ' + o.domain.fresh.map(F.flagName).join('、') + '</div>'
          : '') +
        (o.boardKills || o.domain?.income
          ? desc(
              '击倒 ' +
                (o.boardKills || 0) +
                ' 名守卫' +
                (o.domain?.income ? '　·　驻军送来 ' + o.domain.income + ' 份材料' : ''),
            )
          : '') +
        ledger(
          [o.won ? '带出货值' : '丢失货值', cash(worth)],
          ['击沉', o.kills + ' 艘'],
          ['用时', duration(o.seconds)],
        ) +
        (o.rescue
          ? ''
          : o.naval && o.won
            ? desc('舰队回港，战利品已入库。')
            : o.won
              ? desc('从' + esc(o.reason) + '安全返港。船和枪已回港，货物已入库。')
              : desc(
                  (o.reason === '弃船'
                    ? '已弃船。'
                    : o.reason === '封锁合拢'
                      ? '外海已封锁。'
                      : o.reason === '岸上阵亡'
                        ? '未能返回码头。'
                        : '被' + esc(o.reason) + '击沉。') +
                    (lost ? '损失 ' + lost + '（' + cash(o.stake) + '）。' : '') +
                    '钱包和仓库里的货还在。港务处已备好免费船和机枪。',
                )) +
        (o.won && (o.domain?.fresh.length || o.cargo.some((k) => k >= F.offset))
          ? button('base', '领地 · 拆解和建造', 'wide hot')
          : '') +
        manifest(o.cargo) +
        (o.contract
          ? '<div class="notice">' +
            (o.won ? '已收转运款 ' + cash(o.contract * 2) : '另损失转运箱 ' + cash(o.contract)) +
            '</div>'
          : '') +
        (o.won && o.cargo.length
          ? button('dock 3', '去仓库卖货或装船', 'wide hot')
          : button('dock 1', '去船市备战', 'wide hot')) +
        (o.won && !o.grand && !o.contract && worth
          ? button('transfer', '押货转运 · 可收 ' + cash(worth * 2), 'wide')
          : '') +
        pair(button('dock 0', '更换海域'), button('start', '再出一趟')) +
        (o.grand ? button('record', '查看下一轮封锁', 'wide') : ''),
      A.maps[o.zone][0] + '　/　' + (o.won ? '货物入库' : '未能撤离'),
    );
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
  async function begin(role = null) {
    if (opening) return;
    opening = busy = true;
    try {
      await V.load();
      const fresh = !data.run,
        first = fresh && !data.wins && !data.losses;
      if (fresh) {
        A.launch(data, crypto.getRandomValues(new Uint32Array(1))[0]);
        A.order(data.run, role != null ? 2 : data.plan != null ? 0 : data.task);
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
      if (first && !r.fleet) runFilm();
      else enterSea();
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
    $('film').hidden = $('landing').hidden = true;
    $('notice').hidden = true;
    $('avatar').style.backgroundPosition = px(r.officer);
    text('boat', A.ships[r.ship].name + '号');
    view.reset();
    view.paint(r, 0, null);
    sync();
    if (walking()) tell('已返回' + here().name);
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
  const stashCap = 12;
  function packers() {
    modal(
      'fleet',
      '行装与背包',
      desc('背包决定步行速度和陆海共用的载量。带上船的战利品撤离后入库。背包只需购置一次。') +
        F.packs
          .map(([name, slots, price, speed], i) =>
            entry(
              name + '　' + slots + ' 格',
              '步行速度 ' +
                Math.round(speed * 100) +
                '%　·　含货架等共 ' +
                A.bays({ ...data, bag: i }) +
                ' 格',
              button(
                'bag ' + i,
                i === data.bag ? '使用中' : data.bags.includes(i) ? '换上' : cash(price),
                i === data.bag ? 'chosen' : 'buy',
                i === data.bag || (!data.bags.includes(i) && data.cash < price),
              ),
            ),
          )
          .join('') +
        heading('下趟随船　' + data.pack.length + ' / ' + stashCap) +
        desc('可带枪械、护甲、药品和门卡。出港自动装备第一把步枪或短枪，其他装备在背包里使用。') +
        pair(button('dock 3', '挑选物资', 'hot'), button('dock 2', '更换船员')),
      '零号港　/　' + cash(data.cash),
    );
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
        button('atlas', '远海图') +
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
        heading('材料库') +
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
  let pick = 5050,
    zoom = 25,
    chartZone = 0;
  function atlas(reset = false) {
    if (data.run) return;
    if (reset) {
      pick = data.sector ?? 5050;
      chartZone = data.zone;
      zoom = 25;
    }

    modal(
      'fleet',
      '远海航区',
      '<div class="tabs">' +
        A.maps.map(([n], j) => button('waters ' + j, n, chartZone === j ? 'chosen' : '')).join('') +
        '</div>' +
        '<div class="atlasBox"><canvas id="globe" width="720" height="468" aria-label="拖动海图选择航区"></canvas><div>' +
        button('zoom 1', '＋') +
        button('zoom -1', '−') +
        '</div></div>' +
        '<div class="price-row"><strong id="sectorName"></strong>' +
        button('outer', '设为出发地', 'hot') +
        '</div>' +
        '<p id="sectorInfo" class="desc"></p>' +
        pair(button('discover', '寻找未占领海区'), button('inshore', '返回近海')) +
        desc(
          '点选或拖动定位。海上开到边界即可换区，单次航行不能折返。每个航区有六处登陆点，夺下一座电台并撤离就能驻守。',
        ) +
        desc('金色十字标出驻地。十字准星下方显示首站和主要建材。每片外海横纵各 100 区。'),
      '已驻守 ' + data.flags.filter((k) => k < 30000).length + ' 处　/　' + A.maps[chartZone][0],
    );
    const cv = $('globe'),
      c = cv.getContext('2d'),
      q = Quay;
    const holdings = new Set(data.flags);
    let x = pick % 100,
      y = Math.floor(pick / 100),
      w = 720 / zoom,
      drag = null;
    function draw() {
      x = Math.min(99, Math.max(0, x));
      y = Math.min(99, Math.max(0, y));
      pick = Math.round(y) * 100 + Math.round(x);
      const theme = O.sectorType(chartZone, pick),
        owned = data.flags.includes(pick + chartZone * 10000);
      text('sectorName', F.areaName(chartZone, pick));
      text(
        'sectorInfo',
        (owned ? '己方驻守　' : '首站　') +
          S.themes[theme][0] +
          '　·　' +
          S.themes[theme]
            .slice(3)
            .map((i) => F.lines[i][1])
            .join(' / '),
      );
      q.rect(c, 0, 0, 720, 468, '#041926');
      const pane = Math.ceil(zoom / 2) + 1;
      for (let j = Math.max(0, Math.floor(y) - pane); j <= Math.min(99, Math.ceil(y) + pane); j++)
        for (let i = Math.max(0, Math.floor(x) - pane); i <= Math.min(99, Math.ceil(x) + pane); i++) {
          const id = j * 100 + i,
            a = (i - x) * w + 360,
            b = (j - y) * w + 234;
          const seed = F.seedOf(id, chartZone),
            rnd = A.random(seed);
          const top = Math.sin(i * 0.36) + Math.cos(j * 0.31) + Math.sin((i - j) * 0.24);
          q.rect(
            c,
            a - w / 2,
            b - w / 2,
            w - 0.55,
            w - 0.55,
            top > 0.3 ? '#144357' : top < -0.64 ? '#0a3042' : '#103b51',
          );
          for (let k = 0; k < 3; k++) {
            const radius = (0.035 + rnd() * 0.105) * w;
            q.dot(
              c,
              a + (rnd() - 0.5) * w * 0.57,
              b + (rnd() - 0.5) * w * 0.58,
              radius,
              top > 0.3 ? '#6f938a' : '#407879',
            );
          }
          if (zoom <= 14) q.word(c, F.code(id), a, b + w * 0.37, w * 0.18, '#9dc8c6');
          if (holdings.has(id + chartZone * 10000)) {
            q.rect(c, a - 3, b - 10, 6, 20, '#ffbd68');
            q.rect(c, a - 10, b - 3, 20, 6, '#ffbd68');
          }
        }
      c.strokeStyle = '#ffbc62';
      c.lineWidth = 3;
      c.strokeRect(360 - w / 2, 234 - w / 2, w, w);
      q.trace(
        c,
        [
          [335, 234],
          [385, 234],
        ],
        '#ffdc91',
        2,
      );
      q.trace(
        c,
        [
          [360, 209],
          [360, 259],
        ],
        '#ffdc91',
        2,
      );
    }
    cv.onpointerdown = (e) => {
      drag = [x, y, e.clientX, e.clientY];
      cv.setPointerCapture(e.pointerId);
    };
    cv.onpointermove = (e) => {
      if (!drag) return;
      const unit = zoom / cv.clientWidth;
      x = drag[0] + (drag[2] - e.clientX) * unit;
      y = drag[1] + (drag[3] - e.clientY) * unit;
      draw();
    };
    cv.onpointerup = (e) => {
      if (!drag) return;
      if (Math.hypot(e.clientX - drag[2], e.clientY - drag[3]) < 5) {
        const b = cv.getBoundingClientRect();
        x = drag[0] + ((e.clientX - b.left - b.width / 2) * zoom) / b.width;
        y = drag[1] + ((e.clientY - b.top - b.height / 2) * zoom) / b.width;
      }
      x = Math.round(x);
      y = Math.round(y);
      drag = null;
      draw();
    };
    cv.onpointercancel = () => (drag = null);
    draw();
  }
  function indexBook(f, which = -1, page = 0) {
    const selected = F.types[which];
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
            desc('点物资可查不同规格和回收价格。已带出的种类会留下记录。') +
            '<div class="families list">' +
            F.types
              .map((o, i) =>
                f !== o.f
                  ? ''
                  : button(
                      'variants ' + i + ' 0',
                      o.name,
                      data.found.some((k) => Math.floor((k - F.offset) / 100) === i) ? 'chosen' : '',
                    ),
              )
              .join('') +
            '</div>',
      '回收目录　/　' + F.lines[f][0],
      selected ? 'library ' + f : 'book',
    );
  }
  function personCargo(source = false) {
    const m = r.marine,
      z = source && S.near(r),
      w = S.weapon(m),
      name = z?.items ? z.name : F.packs[r.bag][0];
    const rows = z?.items
      ? z.items
          .map((k, i) => itemLine(k, button('grab ' + i, '拿取', 'buy', r.cargo.length >= A.bays(r))))
          .join('')
      : '';
    modal(
      'hold',
      esc(name),
      (rows
        ? button('graball', '装入背包 · ' + z.items.length + ' 件', 'hot wide', r.cargo.length >= A.bays(r)) +
          rows +
          heading('背包　' + r.cargo.length + ' / ' + A.bays(r))
        : '') +
        desc('手持 ' + w[0] + '　·　护甲 ' + m.armor + '　·　绷带 ' + m.heal + '　·　震撼弹 ' + m.flash) +
        (r.cargo.length
          ? r.cargo
              .map((k, i) =>
                itemLine(
                  k,
                  (k >= F.core && k < F.offset ? button('use ' + i, k < 27 ? '换枪' : '使用', 'buy') : '') +
                    ([3, 6, 16].includes(k) ? '' : button('drop ' + i, '放下')),
                ),
              )
              .join('')
          : desc('沿通道进入仓库，靠近箱子或守卫背囊后搜取。')) +
        button('close', '继续行动', 'wide'),
      r.cargo.length + ' / ' + A.bays(r) + ' 格　·　' + cash(A.value(r.cargo)),
    );
  }
  function floorPlan() {
    modal(
      'chart',
      r.lower ? S.belowName(S.scene(r)) : esc(here().name),
      '<canvas id="big" width="760" height="760"></canvas>' +
        (r.lower
          ? desc(
              '从南面货梯回去。北侧的' +
                esc(S.scene(r).lever.name) +
                '可以关闭危险源，解锁另一侧的封存物资。',
            )
          : desc('白色为自己，红点是守卫，浅蓝箱子可以搜刮。配电箱控制另一侧的保险库闸门。') +
            desc('消灭所有守卫后接通北端电台，再从南侧码头登船。也可以放弃电台，带着搜到的物资先走。')) +
        button('close', '继续行动', 'hot wide'),
      S.themes[S.scene(r).kind][0] + '　/　室内平面图',
    );
    Quay.plan($('big'), r);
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
    text('hp', m.hp + ' / ' + m.max);
    $('health').firstElementChild.style.width = (100 * m.hp) / m.max + '%';
    $('health').firstElementChild.style.background = m.hp < m.max * 0.34 ? '#ff7054' : '';
    text('space', '背包 ' + r.cargo.length + '/' + A.bays(r));
    text('worth', cash(A.value(r.cargo) + A.value(r.sealed)));
    text('dest', r.lower ? S.belowName(l) : here().name);
    text(
      'route',
      r.lower
        ? l.power
          ? '已解锁 · 搜查封存柜'
          : '关闭' + l.lever.name
        : l.secured
          ? '已接管 · 返回南侧'
          : n
            ? '剩余守卫 ' + n + '　›'
            : '接通北侧电台　›',
    );
    text('ammo', m.reload ? '换弹 ' + m.reload.toFixed(1) + 's' : w[0] + '  ' + m.mag + '/' + w[3]);
    $('rounds').style.setProperty('--ammo', (100 * m.mag) / w[3] + '%');
    text(
      'cross',
      manualAim ? '手动瞄准' : t ? '锁定 · ' + Math.round(A.distance(m, t) / 25) + ' m' : '按住开火追瞄',
    );
    $('fire').classList.toggle('active', firing || keys.has(' '));
    $('fire').classList.toggle('ready', !!t && !m.reload);
    textOf('fix', '包扎 ' + m.heal);
    textOf('smoke', '震撼 ' + m.flash);
    textOf('boost', m.sprint ? Math.ceil(m.sprint) + 's' : '冲刺');
    $('fix').disabled = !m.heal || m.hp >= m.max;
    $('smoke').disabled = !m.flash;
    $('boost').disabled = m.sprint > 0;
    text('way', '护甲 ' + m.armor);
    $('telegraph').style.setProperty('--course', m.dir + 'rad');
    $('notice').hidden = r.seconds >= noticeEnd;
    $('helm').hidden = !!joy || keys.size > 0;
    $('search').hidden = !o;
    $('search').disabled = false;
    const keyboard = matchMedia('(pointer:fine)').matches;
    if (o)
      text(
        'search',
        (keyboard ? 'F　' : '') +
          (o === S.boat
            ? '返回船上'
            : o === S.mast
              ? '接管电台'
              : o === l.lift
                ? r.lower
                  ? '乘梯返回'
                  : '乘梯下潜'
                : o === l.lever
                  ? l.lower
                    ? '关闭危险源'
                    : '接通电源'
                  : '搜查 · ' + o.name),
      );
    const danger = l.guards.some((g) => g.hp > 0 && g.warn > 0);
    const hint = danger
      ? '守卫瞄准，横移避开'
      : left < 45
        ? '封锁将至 · 立即返回南侧登船'
        : r.lower
          ? l.power
            ? '从南侧货梯返回上层'
            : '避开红圈 · 关闭北侧危险源'
          : l.secured
            ? '从南侧登船，驶进绿圈撤离'
            : !n
              ? '北端电台可以接管'
              : m.y > 985
                ? keyboard
                  ? 'W 向前 · F 搜查 · 空格开火'
                  : '向上拖动前进，靠近箱子搜查'
                : m.y < 310 && n
                  ? '在平面图上查看剩余守卫'
                  : '';
    text('prompt', hint);
    $('prompt').hidden = !hint;
    $('prompt').className = danger ? 'danger' : '';
    if (engine) engine.frequency.setTargetAtTime(28, audio.currentTime, 0.1);
    Quay.plan($('scope'), r, true);
  }

  const T = Tide;
  let lastDrift = null;
  const debug = new URLSearchParams(location.search).get('debug') === '1';
  function dispatchBoard() {
    modal(
      'fleet',
      '港务电台',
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
        heading('出港合同 · 成功撤离后付款') +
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
        pair(button('dock 2', '船长 · ' + A.crew[data.officer][0]), button('dock 4', '图纸改装')) +
        button('close', '返回泊位', 'wide buy') +
        heading('浮标会战 · 20 分钟') +
        desc(
          '拆船湾集结。跟随六艘友舰，在三座浮标各驻留八秒，或消灭三波守军。敌舰进入圈内将阻止占领。每个浮标奖励 200，胜利再得 1,200。可从绿圈提前撤离。',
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
        desc('会战直接带当前装备出港，合同留给下次普通航行。'),
      '战功 ' + (data.renown || 0) + '　/　' + fleetName(data),
    );
  }
  function debrief(o) {
    const total =
      (o.won ? 2 * o.contract : 0) +
      A.value(o.sealed || []) +
      A.value(o.recovered || []) +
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
      facts +
      (o.wreck ? desc('下次进入同一海区可打捞 ' + o.wreck + ' 件遗物，离开该区后信号消失。') : '') +
      (x
        ? desc(
            ['拖船接应', '抢修', '漂流'][x.id] +
              (x.ok
                ? [' · 货物已交仓，船和舰炮留在海上', ' · 船和舰炮已保住，散货损失', ' · 船、舰炮和散货获救'][
                    x.id
                  ]
                : '失败，船和散货损失') +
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
    instruments();
    const onFoot = walking();
    $('world').classList.toggle('ashore', onFoot);
    $('tube').hidden = onFoot;
    const steering = onFoot ? '拖动行走' : '拖动航行';
    if ($('helm').querySelector('small').textContent !== steering) {
      $('helm').querySelector('small').textContent = steering;
      $('radar').querySelector('small').textContent = onFoot ? '平面图' : '海图';
      $('radar').setAttribute('aria-label', onFoot ? '打开平面图' : '打开战术海图');
      $('telegraph').classList.remove('loud');
    }
    if (onFoot) return landHud();
    text('boat', A.ships[r.ship].name + '号');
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
    text('space', (r.contract ? '转运 ' : '货舱 ') + r.cargo.length + '/' + A.bays(r));
    text('worth', cash(A.value(r.cargo) + A.value(r.sealed) + r.contract * 2));
    const flag = r.mark === 'flag',
      site = typeof r.mark === 'number',
      has = r.cargo.includes(6);
    const near = A.localSite(r);
    const seam = O.seam(r);
    $('search').hidden = !near && !seam;
    $('search').disabled = false;
    if (r.fleet) $('search').hidden = true;
    if (near) text('search', (matchMedia('(pointer:fine)').matches ? 'F　' : '') + '登岸 · ' + near.name);
    else if (seam) text('search', '换区 · ' + F.code(seam.id));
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
    text('route', metres(A.distance(r, goal)) + '　航标 ›');
    if (r.mark === 'runner' || r.mark === 'watch')
      $('bearing').style.borderColor = $('dest').style.color = '#ffca80';
    text(
      'ammo',
      r.pierce
        ? '穿甲弹 × ' + r.pierce
        : r.reload
          ? '换弹 ' + r.reload.toFixed(1) + 's'
          : gun.name + '  ' + r.mag + '/' + gun.mag,
    );
    text(
      'cross',
      manualAim && !manualAim.tube
        ? '手动瞄准'
        : target
          ? '已锁定 · ' + metres(A.distance(r, target))
          : r.cloud
            ? '烟幕掩护'
            : '射程 ' + metres(gun.range),
    );
    $('rounds').style.setProperty('--ammo', (r.mag / gun.mag) * 100 + '%');
    $('fire').classList.toggle('active', firing || keys.has(' '));
    $('fire').classList.toggle('ready', !!target && !r.reload);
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
    if (near && r.operation === 3 && !r.rooms[near.id]) hint = '停泊就绪 · 登岸后向北进入仓库';
    else if (!started)
      hint = matchMedia('(pointer:fine)').matches ? 'WASD 掌舵 · 按住空格开火' : '拖动海面掌舵，按住开火';
    else if (r.exit >= 0)
      hint =
        '正在撤离　' + (r.gates[r.exit].time - r.hold).toFixed(1) + ' 秒' + (danger ? '　留在圈内躲炮' : '');
    else if (danger) hint = '敌炮瞄准！开出红圈';
    else if (has) hint = '港钥在船上 · ' + (r.cloud ? '烟幕生效中' : Math.ceil(r.alarm) + ' 秒后暴露位置');
    else if (left < 46) hint = '即将封锁！开海图找最近的绿圈';
    else if (near && !r.holds[near.id].opened && near.lock && !r.cargo.includes(16))
      hint = '先去旧渡口取门卡';
    else if (near && !r.holds[near.id].opened) hint = '在码头登陆，向北搜索';
    else if (r.seconds < 9 && !r.kills) hint = target ? '按住开火，松开停射' : '向巡逻艇靠近，进入射程再开火';
    else if (r.mines.some((m) => A.distance(m, r) < 240)) hint = '前方水雷，绕开红灯';
    else if (r.kills && r.cargo.length === 0 && r.seconds < 25 && r.mark === 'flag')
      hint = '靠近货箱打捞，点海图找绿圈撤离';
    else if (r.mark === 'runner' && goal.kind === 4 && A.distance(r, goal) < 750)
      hint = '点鱼雷拦截，注意侧向避让';
    else if (r.mark === 'watch') hint = '靠近潜水表自动打捞';
    else if (goal.time && A.distance(r, goal) < 380) hint = '开进绿圈，停留 ' + goal.time + ' 秒';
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
    if (engine) engine.frequency.setTargetAtTime(40 + Math.hypot(r.vx, r.vy) * 0.32, audio.currentTime, 0.1);
    V.chart($('scope'), r, true);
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
        pan.pan.value = Math.max(-0.85, Math.min(0.85, (v.x - (walking() ? r.marine.x : r.x)) / 460));
        gain.connect(pan);
        pan.connect(audio.destination);
      } else gain.connect(audio.destination);
      source.start(t);
      source.stop(t + length);
      if (v.type !== 'hit') beep(boom ? 53 : isGun ? 101 : 73, 0.084, length);
    } else if (v.type === 'aim') beep(330, 0.04, 0.14);
    else if (v.type === 'loaded') beep(650, 0.022, 0.08);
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
      if (!walking()) view.burst(e);
      fxSound(e);

      if (['interrupt', 'incoming', 'launch', 'radio'].includes(e.type)) tell(e.msg);
      if (['kill', 'ping', 'exit', 'boost', 'smoke', 'heal'].includes(e.type))
        tell(e.msg, e.type === 'kill' ? 2.4 : 1.35);
      if (e.type === 'loot' && e.val === 6) tell('已拿港钥，沿绿箭头撤离！', 3.5);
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
    if (mouseAim)
      manualAim = { a: A.bearing(walking() ? r.marine : r, view.inverse(mouseAim.x, mouseAim.y)) };
    return {
      x,
      y,
      aim: manualAim && !manualAim.tube ? manualAim.a : undefined,
      fire: firing || pointer?.shooting || keys.has(' ') || tapFire > 0,
    };
  }
  function loop(ts) {
    if (el.open || document.hidden) return;
    const dt = then ? Math.max(0, Math.min(0.14, (ts - then) / 1000)) : 0;
    if (dt) frameMs = 0.9 * frameMs + 100 * dt;
    then = ts;
    if (mode === 'landing') {
      V.splash($('rain'), ts * 0.001, data.run || data);
      if (V.reduced.matches) return;
    } else if (mode === 'film') {
      frameFilm(dt);
      if (mode !== 'film') return;
    } else if (mode === 'sea') {
      if (started || r.drift) {
        const input = steer();
        tapFire = Math.max(0, tapFire - dt);
        if (!tapFire && !firing && !tubePointer) manualAim = null;
        for (let left = dt; left > 0; left -= 1 / 60) {
          const outcome = A.tick(data, input, Math.min(left, 1 / 60));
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
    wake();
    if (cmd !== 'sound') beep(447, 0.02, 0.087);
    switch (cmd) {
      case 'dispatch':
        if (data.run) record();
        else dispatchBoard();
        break;
      case 'order':
        data.orders = i;
        persist();
        dispatchBoard();
        break;
      case 'battle':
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
          cargo();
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
      case 'start':
        await begin();
        break;
      case 'skip':
        if (mode === 'film') enterSea();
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
      case 'select':
        A.fit(data, 'map', i);
        title();
        persist();
        dock(0);
        break;
      case 'dock':
        if (mode === 'report') title();
        dock(i);
        break;
      case 'fit':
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
      case 'bag':
        if (F.pack(data, i)) {
          persist();
          title();
          packers();
        }
        break;
      case 'packers':
        packers();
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
      case 'atlas':
        atlas(true);
        break;
      case 'waters':
        chartZone = i;
        atlas();
        break;
      case 'zoom':
        zoom = Math.max(7, Math.min(100, i > 0 ? Math.floor(zoom / 2) : zoom * 2));
        atlas();
        break;
      case 'discover': {
        let first = crypto.getRandomValues(new Uint32Array(1))[0] % 10000;
        for (let j = 0; j < 10000; j++) {
          pick = (first + j) % 10000;
          if (!data.flags.includes(pick + chartZone * 10000)) break;
        }
        atlas();
        break;
      }
      case 'inshore':
      case 'outer':
        if (!data.run) {
          data.zone = chartZone;
          O.choose(data, cmd === 'outer' ? pick : null);
          data.task = 3;
          persist();
          title();
          hide();
          tip('已选择 ' + port(data));
        }
        break;
      case 'library':
        indexBook(i);
        break;
      case 'variants':
        indexBook(F.types[i].f, i, Number(n));
        break;
      case 'search': {
        if (r.fleet) return;
        if (walking()) {
          const done = S.interact(r);
          if (done === 'case') {
            personCargo(true);
            return;
          }
          if (done === 'lift') {
            stopInput();
            view.reset();
            view.paint(r, 0, null);
            tell(r.lower ? '下层 · ' + S.belowName(S.scene(r)) : '返回上层');
          } else if (done === 'board') {
            if (r.operation === 3 || r.claims.length) A.toExit(r);
            r.cloud = Math.max(2, r.cloud);
            stopInput();
            view.reset();
            view.paint(r, 0, null);
            tell('已登船 · 驶入绿圈撤离，或继续探索', 3);
          } else tell(done);
        } else {
          const seam = O.seam(r);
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
      case 'grab':
      case 'graball': {
        if (!walking()) return;
        const box = S.near(r);
        if (!box?.items) return;
        const before = r.cargo.length;
        if (cmd === 'graball') {
          while (box.items.length && A.collect(r, 0)) {}
        } else A.collect(r, i);
        persist();
        if (!box.items.length) {
          hide();
          tell('装入背包 ' + (r.cargo.length - before) + ' 件 · ' + cash(A.value(r.cargo)), 1.5);
        } else personCargo(true);
        break;
      }

      case 'use': {
        const done = A.use(r, i);
        if (done) tip(done);
        else {
          persist();
          cargo();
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
        if (A.stow(data, i, cmd === 'unpack')) refreshStore();
        break;
      case 'sellall': {
        const parts = data.stash.some((k) =>
          A.designs.some((d, i) => !data.built.includes(i) && d.parts.includes(k)),
        );
        if (parts || data.stash.some((k) => k === 4 || k === 5 || k >= F.core)) {
          modal(
            'confirm',
            '确认清空仓库？',
            desc(
              (parts ? '有船厂能用的改装零件。' : '有可用的装备或建材。') +
                '全部出售可得 ' +
                cash(A.value(data.stash)) +
                '。',
            ) + pair(button('dock 3', '回仓库'), button('confirmSell', '全部出售', 'hot')),
          );
          break;
        }
        A.sellAll(data);
        refreshStore('全部货款已入账');
        break;
      }
      case 'confirmSell':
        A.sellAll(data);
        refreshStore('全部货款已入账');
        break;
      case 'keep':
      case 'sell':
        if (A.sell(data, i, cmd === 'keep')) refreshStore(cmd === 'keep' ? '已装船' : '货款已入账');
        break;
      case 'cargo':
        cargo();
        break;
      case 'drop':
        if (walking()) S.discard(r, i);
        else A.toss(r, i);
        cargo();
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
          '确定弃船？',
          desc('弃船将失去' + fleetName(r) + '、携带的补给和 ' + cash(A.value(r.cargo)) + ' 的战利品。') +
            pair(button('close', '回到暂停菜单'), button('abandon', '确认弃船', 'loss')),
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
      case 'full':
        if (document.fullscreenElement) await document.exitFullscreen();
        else if (document.fullscreenEnabled) await document.documentElement.requestFullscreen();
        else tip('浏览器不支持全屏');
        break;
    }
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-a]');
    if (!b || b.disabled) return;
    action(b.dataset.a).catch((e) => tip(e.message));
  });
  const inPlay = () => !el.open && mode === 'sea' && !document.hidden;
  function launchTube(a) {
    if (!inPlay()) return;
    if (walking()) return;
    if (A.torpedo(r, a)) {
      started = true;
      events();
      update();
      persist();
    } else if (!r.tubes) tell('鱼雷已用尽');
    else if (!r.tubeWait) tell('射界内无敌舰，拖动鱼雷键可自由瞄准');
  }
  function relativeAim(e, anchor, tube = false) {
    const dx = e.clientX - anchor.x,
      dy = e.clientY - anchor.y;
    return Math.hypot(dx, dy) > 11 ? { a: Math.atan2(dy, dx), tube } : null;
  }
  $('tube').onpointerdown = (e) => {
    if (!inPlay() || e.button !== 0 || tubePointer) return;
    e.preventDefault();
    wake();
    $('tube').setPointerCapture(e.pointerId);
    tubePointer = { x: e.clientX, y: e.clientY, id: e.pointerId };
  };
  $('tube').onpointermove = (e) => {
    if (e.pointerId === tubePointer?.id) manualAim = relativeAim(e, tubePointer, true);
  };
  $('tube').onpointerup = (e) => {
    if (e.pointerId !== tubePointer?.id) return;
    launchTube(relativeAim(e, tubePointer, true)?.a);
    tubePointer = manualAim = null;
  };
  $('tube').onpointercancel = $('tube').onlostpointercapture = (e) => {
    if (e.pointerId === tubePointer?.id) tubePointer = manualAim = null;
  };
  $('tube').onclick = (e) => {
    if (!e.detail) launchTube();
  };
  ocean.oncontextmenu = (e) => e.preventDefault();
  ocean.onpointerdown = (e) => {
    if (inPlay() && e.pointerType === 'mouse' && e.button === 2) {
      e.preventDefault();
      started = true;
      dest = { ...view.inverse(e.clientX, e.clientY), until: r.seconds + 7 };
      return;
    }

    if (!inPlay() || pointer || e.button !== 0) return;
    wake();
    ocean.setPointerCapture(e.pointerId);
    started = true;
    if (e.pointerType === 'mouse') {
      mouseAim = { x: e.clientX, y: e.clientY, id: e.pointerId };
      manualAim = { a: A.bearing(walking() ? r.marine : r, view.inverse(mouseAim.x, mouseAim.y)) };
      firing = true;
      tapFire = 0.105;
      if (walking()) return;
      const target = A.nearest(
        view.inverse(e.clientX, e.clientY),
        r.enemies.filter((o) => A.visible(r, o)),
      );
      if (target && A.distance(view.inverse(e.clientX, e.clientY), target) < 78) r.lock = target.id;
      return;
    }
    pointer = { x: e.clientX, y: e.clientY, id: e.pointerId };
    dest = null;
    if (walking()) return;
    const p = view.inverse(e.clientX, e.clientY),
      o = A.nearest(
        p,
        r.enemies.filter((f) => A.visible(r, f)),
      );
    if (o && A.distance(p, o) < 91) {
      r.lock = o.id;
      pointer.shooting = true;
      tapFire = 0.24;
    }
  };
  ocean.onpointermove = (e) => {
    if (e.pointerId === mouseAim?.id) {
      mouseAim.x = e.clientX;
      mouseAim.y = e.clientY;
      return;
    }

    if (!pointer || pointer.id !== e.pointerId) return;
    const { x, y } = pointer,
      dx = e.clientX - x,
      dy = e.clientY - y,
      d = Math.hypot(dx, dy);
    if (d < 7 && !joy) return;
    pointer.shooting = false;
    const m = Math.max(43, d);
    joy = { x, y, dx: dx / m, dy: dy / m };
  };
  ocean.onpointerup = (e) => {
    if (e.pointerId === mouseAim?.id) {
      mouseAim = null;
      firing = false;
      if (!tapFire) manualAim = null;
      return;
    }

    if (e.pointerId !== pointer?.id) return;
    if (!joy && !pointer.shooting) {
      dest = { ...view.inverse(e.clientX, e.clientY), until: r.seconds + 6 };
    }
    pointer = joy = null;
  };
  ocean.onlostpointercapture = ocean.onpointercancel = (e) => {
    if (e.pointerId === mouseAim?.id) {
      mouseAim = manualAim = null;
      firing = false;
    }
    if (e.pointerId === pointer?.id) pointer = joy = null;
  };
  $('fire').onpointerdown = (e) => {
    if (!inPlay()) return;
    e.preventDefault();
    wake();
    started = true;
    $('fire').setPointerCapture(e.pointerId);
    firePointer = e.pointerId;
    aimOrigin = { x: e.clientX, y: e.clientY };
    firing = true;
    tapFire = 0.125;
  };
  $('fire').onpointermove = (e) => {
    if (e.pointerId === firePointer) manualAim = relativeAim(e, aimOrigin);
  };
  $('fire').onpointerup =
    $('fire').onpointercancel =
    $('fire').onlostpointercapture =
      (e) => {
        if (e.pointerId === firePointer) {
          firing = false;
          firePointer = aimOrigin = null;
          if (!tapFire) manualAim = null;
        }
      };
  $('fire').onclick = (e) => {
    if (e.detail === 0 && inPlay()) {
      started = true;
      tapFire = 0.19;
    }
  };
  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (el.open || e.altKey || e.ctrlKey || e.metaKey) return;
    if (mode === 'film' && ['escape', ' '].includes(k)) {
      e.preventDefault();
      enterSea();
      return;
    }
    if (!inPlay()) return;
    const actionKey = {
      escape: 'pause',
      m: 'map',
      b: 'cargo',
      f: 'search',
      c: 'skill',
      r: 'reload',
      t: 'tube',
      e: 'fix',
      shift: 'boost',
      q: 'smoke',
    }[k];
    if (actionKey) {
      e.preventDefault();
      if (!e.repeat) action(actionKey);
      return;
    }
    if (['a', 's', 'd', 'w', 'arrowup', 'arrowleft', 'arrowright', 'arrowdown', ' '].includes(k)) {
      e.preventDefault();
      keys.add(k);
      started = true;
      if (k === ' ' && !e.repeat) tapFire = 0.13;
    }
  });
  window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
  window.addEventListener('blur', stopInput);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stopInput();
      cancelAnimationFrame(raf);
      if (mode === 'sea') {
        persist();
        if (!el.open) pause();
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
    if (mode === 'landing') V.splash($('rain'), 0, data.run || data);
  });
  V.ready.then(() => {
    if (mode === 'landing') V.splash($('rain'), 0, data.run || data);
  });
  title();
})();
