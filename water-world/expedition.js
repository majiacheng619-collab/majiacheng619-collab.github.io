'use strict';
(() => {
  const A = Raid,
    V = Seascape,
    $ = (id) => document.getElementById(id),
    el = $('sheet'),
    ocean = $('waterline');
  const paths = {
    store: 'M3 10l2-6h14l2 6M3 10q2 5 6 0q3 5 6 0q4 5 6 0M5 13v8h14v-8M10 21v-5h4v5',
    fix: 'M9 4h6v5h5v6h-5v5H9v-5H4V9h5z',
    cloud: 'M5 19a4 4 0 0 1-1-8 6 6 0 1 1 12-2 5 5 0 1 1 2 10H5M7 6Q6 4 3 4M17 5l3-2',

    rose: 'M12 1v22M1 12h22M4 4l16 16M20 4 4 20M12 3a9 9 0 1 1-.01 0M12 3l2 9-2 9-2-9z',
    full: 'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
    account: 'M12 3a4 4 0 1 1-.01 0M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2',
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
  for (let i = 0; i < 33; i++)
    $('wave').innerHTML +=
      '<i style="--h:' + (rng() * 0.92 + 0.08) + ';animation-delay:-' + rng() * 2 + 's"></i>';
  let storage;
  try {
    storage = window.localStorage;
  } catch {}
  let ephemeral = !storage;
  storage ||= {
    getItem: () => null,
    setItem: () => {
      throw Error('无法存档');
    },
    removeItem: () => {},
  };
  const vault = Vault.create(storage, A.valid);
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
  let formMode = 'login';
  try {
    data = A.migrate(vault.guest());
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
      return vault.save(data).then(() => {
        unsaved = false;
        return true;
      }, problem);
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
  function account(tab = 'login') {
    formMode = vault.available() ? (tab === 'change' ? 'change' : 'profile') : tab;
    const enc = vault.available();
    const fields = (label, key, kind = 'text', auto = 'off', min = 1) =>
      '<label>' +
      label +
      '<input name="' +
      key +
      '" required minlength="' +
      min +
      '" maxlength="' +
      (kind === 'password' ? 128 : 24) +
      '" type="' +
      kind +
      '" autocomplete="' +
      auto +
      '" spellcheck="false"></label>';
    const local = desc(
      '档案只保存在这个浏览器，不上传账号或密码。换设备、清缓存前请导出加密备份。密码丢失无法找回。',
    );
    const tabs = enc
      ? ''
      : '<div class="tabs">' +
        [
          ['login', '登录'],
          ['register', '注册'],
          ['import', '导入备份'],
        ]
          .map(([k, v]) => button('account ' + k, v, k === tab ? 'chosen' : ''))
          .join('') +
        '</div>';
    const newPass =
      fields('新密码 · 至少 10 位', 'next', 'password', 'new-password', 10) +
      fields('再次输入新密码', 'check', 'password', 'new-password', 10);
    let body;
    if (formMode === 'profile') {
      body =
        entry(ico('lock') + '　' + esc(vault.label()), '本机加密档案 · 已解锁') +
        local +
        button('backup', '导出加密备份', 'hot wide') +
        pair(button('account change', '修改密码'), button('signout', '保存并退出账号'));
    } else {
      const changing = formMode === 'change',
        reg = formMode === 'register',
        imp = formMode === 'import';
      const copy = reg
        ? '把本机访客进度转入独立的加密档案。无需手机号或邮箱，请使用独立密码。'
        : imp
          ? '选择另一台设备导出的加密文件，用原账号和密码解锁。'
          : '使用在本机创建或导入的账号。不同设备之间请先转移备份。';
      body =
        desc(changing ? '修改仅适用于本机，旧备份仍使用旧密码。' : copy) +
        '<form id="unlock">' +
        (changing ? '' : fields('账号 · 2 至 24 位文字、数字或 _ . -', 'user', 'text', 'username', 2)) +
        (imp
          ? '<label>加密存档<input type="file" name="file" accept=".json,application/json" required></label>'
          : '') +
        (reg ? '' : fields(changing ? '当前密码' : '密码', 'password', 'password', 'current-password')) +
        (reg || changing ? newPass : '') +
        (imp
          ? '<label class="check"><input type="checkbox" name="overwrite">允许替换本机已有的同名进度</label>'
          : '') +
        '<button class="hot wide" type="submit">' +
        { register: '创建本机账号', login: '解锁档案', import: '验证并导入', change: '保存新密码' }[
          formMode
        ] +
        '</button></form>' +
        local;
    }
    modal(
      'account',
      enc ? '加密档案' : '舰长账号',
      tabs + body,
      '本机保险库　/　AES-GCM',
      tab === 'change' ? 'account' : null,
    );
  }
  async function auth(form) {
    if (busy) return;
    busy = true;
    const submit = form.querySelector('button');
    submit.disabled = true;
    submit.textContent = '正在验证…';
    const f = new FormData(form),
      val = (n) => f.get(n) || '';
    try {
      if (ephemeral) throw Error('浏览器禁止本机存储，请使用可保存数据的浏览器。');
      if (val('next') !== val('check')) throw Error('两次输入的密码不同。');
      if (formMode === 'register') {
        data ||= A.profile();
        await vault.register(val('user'), val('next'), data);
      } else if (formMode === 'change') {
        if (!(await persist())) throw Error('请先解决存档冲突。');
        await vault.change(val('password'), val('next'));
      } else {
        const imp = formMode === 'import',
          file = f.get('file');
        if (imp && (!file || file.size > 6500000)) throw Error('请选择有效的加密备份。');
        if (data && !(await persist())) throw Error('未能保存访客进度。');
        data = await vault.login(
          val('user'),
          val('password'),
          imp ? await file.text() : null,
          !!val('overwrite'),
        );
        data = A.migrate(data);
        r = null;
        mode = 'landing';
      }
      unsaved = false;
      if (mode === 'landing') title();
      account();
      tip('本机档案已加密，建议立即导出备份。');
    } catch (e) {
      tip(e.message);
      submit.disabled = false;
      submit.textContent = '重试';
    } finally {
      busy = false;
    }
  }
  el.addEventListener('submit', (e) => {
    e.preventDefault();
    auth(e.target);
  });
  el.addEventListener('cancel', (e) => {
    e.preventDefault();
    close();
  });
  el.addEventListener('click', (e) => {
    if (e.target === el) close();
  });

  const scenes = [
    [3, '零号港　 /　 最后一班渡船', '昨晚，他们拆走了船闸的三把港钥。港里还有两百多人等着出去。'],
    [4, '外海　 /　 巡逻频道', '三艘旗舰，一艘一把。先打掉护航艇，再把港钥捞上来。'],
    [2, '西堤　 /　 灯塔守望员', '看见绿灯就进圈。别急着开走，我得花几秒钟接你。'],
  ];
  function runFilm() {
    mode = 'film';
    film = 0;
    shot = -1;
    frameFilm(0);
    $('film').hidden = false;
    $('world').hidden = $('landing').hidden = true;
    sync();
  }
  function frameFilm(dt) {
    film += dt;
    const i = Math.floor(film / 3.35);
    if (i >= scenes.length) {
      enterSea();
      return;
    }
    if (i !== shot) {
      shot = i;
      const [n, t, line] = scenes[i],
        img = $('frame').firstElementChild;
      img.style.backgroundPosition = art(n);
      img.style.animation = 'none';
      void img.offsetWidth;
      img.style.animation = '';
      $('captions').querySelector('small').textContent = t;
      $('captions').querySelector('p').textContent = line;
      beep([123, 440, 70][i], 0.058, 0.85);
    }
    $('timeline').firstElementChild.style.width = (film / 10.05) * 100 + '%';
  }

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
        arr.map((i) => '<span>' + icon(A.goods[i][2]) + A.goods[i][0] + '</span>').join('') +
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
    text('who', vault.available() ? vault.label() : '登录 / 注册');
    text(
      'localStatus',
      ephemeral
        ? '临时访客 · 无法存档'
        : unsaved
          ? '未保存'
          : vault.available()
            ? '本机加密'
            : '访客 · 本机存档',
    );
    text('campaign', data.keys.length === 3 ? '零号港已解封' : '夺回零号港');
    text('keys', '港钥 ' + data.keys.length + '/3');
    const s = data.run || data;
    for (const btn of document.querySelectorAll('.secondary button')) btn.disabled = !!data.run;
    textOf('enter', data.run ? '继续突围' : '出港 · ' + A.maps[s.zone][0]);
    $('teaser').innerHTML = data.run
      ? fleetName(s) + '<br>战局未结束，撤离后可进船市。'
      : data.wins + data.losses === 0 && A.price(data) === 0
        ? '击沉旗舰，把港钥带进绿圈撤离。<br>船一沉，装备和货全丢。'
        : fleetName(s) + '<br>钱包 ' + cash(data.cash) + '　出战价值 ' + cash(A.price(data));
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
      '怎样赢一局',
      [
        [
          '短途赚钱',
          '先打掉快艇，贴近货箱自动打捞。随时进绿圈，停留到接应完成。返港卖货，换更快的船和更好的枪。',
        ],
        [
          '物资点',
          '拆船湾海图上的小方块是物资点。靠近后按搜查或 F，开火、移动、挨炮都会中断。旧渡口有海关门卡。B 打开货舱，可换炮、用补给或抛货减重。',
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
          '拖动海面掌舵，也可以轻点短航。按住开火会瞄准射程内最近的敌人，点敌船可优先瞄准。红圈收紧前加速躲开，岛屿能挡炮。',
        ],
        [
          '什么会丢',
          '沉没、弃船或封锁倒计时结束，损失出战船、枪、补给和本局货物。仓库与钱包保留。港务处一直提供免费的拖船、机枪和一包修理工具。',
        ],
        ['快捷键', '方向键或 WASD 掌舵，空格开火，Shift 加速，E 修理，Q 烟幕，M 海图，B 货舱，Esc 暂停。'],
        ['存档', '切到后台自动暂停。访客进度保存在本机，注册可加密。换设备前，请先在账号菜单导出备份。'],
      ]
        .map((i) => entry(...i))
        .join('') +
        button('close', '知道了', 'hot wide') +
        (online
          ? '<div class="web"><a href="WaterWorld.zip" download>下载离线版</a><a href="brief.html">玩法介绍</a></div>'
          : ''),
      '海上搜打撤　/　单人',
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
  function itemLine(k, buttons = '', more = '', qty = 1) {
    const [name, price, cell, grade, kg, kind, info] = A.goods[k];
    return (
      '<div class="lootLine" style="--grade:' +
      C.colors[grade] +
      '">' +
      icon(cell) +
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
    const plan = held ? heading('下趟随船　' + data.pack.length + ' / 2') + held : '';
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
            : C.usable.includes(k) || k === 16
              ? button('pack ' + i, '随船', 'buy', data.pack.length >= 2)
              : '';
        return itemLine(k, use + button('sell ' + i, '卖一件'), '', q);
      });
    return (
      safe +
      plan +
      '<div class="price-row"><span>仓库总值　<span class="brass">' +
      cash(A.value(data.stash)) +
      '</span></span>' +
      button('sellall', '全部出售', 'hot') +
      '</div>' +
      desc('可以选两件带出港，占用货舱。留下的物资不会因沉船丢失。') +
      rows.join('')
    );
  }
  let filter = '全部';
  function book() {
    const categories = ['全部', '补给', '武器', '贵重', '其他'];
    const list = A.goods
      .map((v, i) => i)
      .filter(
        (i) =>
          filter === '全部' ||
          (filter === '其他' ? !categories.includes(A.goods[i][5]) : A.goods[i][5] === filter),
      );
    modal(
      'fleet',
      '物资图鉴',
      desc('按单件列出收购价与装箱重量。物资只有成功撤出才会盖章。') +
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
  function holdList(site) {
    const stats = A.ships[r.ship],
      mass = C.mass(r.cargo),
      drop = (i) => button('drop ' + i, '抛弃');
    const show = site && r.holds[site.id].opened;
    let field = '';
    if (show) {
      const items = r.holds[site.id].items;
      field =
        heading(site.name + '　/　剩 ' + items.length + ' 件') +
        items
          .map((k, i) => itemLine(k, button('grab ' + i, '装货', 'buy', r.cargo.length >= stats.bays)))
          .join('') +
        (items.length
          ? button('graball', '按单价装到满舱', 'wide', r.cargo.length >= stats.bays)
          : desc('已经搜空。')) +
        (items.length && r.cargo.length >= stats.bays ? desc('满舱了。可以在下方用掉或抛弃一件货。') : '');
    }
    const contents = r.cargo
      .map((k, i) =>
        itemLine(
          k,
          (C.usable.includes(k) ? button('use ' + i, k === 4 || k === 5 ? '换装' : '使用', 'buy') : '') +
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
      '<div class="price-row"><span>已装 ' +
      mass +
      ' kg　·　航速 ' +
      knots(stats.speed * A.loadFactor(r) * (r.cargo.includes(6) ? 0.86 : 1) * (r.diesel > 0 ? 1.2 : 1)) +
      ' 节</span><b class="brass">' +
      cash(A.value(r.cargo)) +
      '</b></div>' +
      (buffs.length ? desc(buffs.join('　/　')) : '') +
      field +
      (r.contract
        ? '<div class="notice">转运箱封存中。撤离可收 ' +
          cash(2 * r.contract) +
          '，沉船损失 ' +
          cash(r.contract) +
          '。</div>'
        : '') +
      heading('我的货舱　' + r.cargo.length + ' / ' + stats.bays) +
      (contents || desc('靠近漂浮物自动捞取。驶到蓝色码头旁，按「搜查」翻找物资。')) +
      desc('水面漂浮物在满舱时自动替换便宜货，门卡和港钥会保留。箱子里的货可以自己挑。') +
      pair(button('map', '战术海图'), button('pin near', '标记最近撤离点', 'hot')) +
      button('close', '继续航行', 'wide')
    );
  }
  function cargo() {
    const site = A.localSite(r);
    const panel = site && r.holds[site.id].opened;
    modal(
      'hold',
      panel ? site.name : '船上物资',
      holdList(site),
      fleetName(r) + '　/　' + A.crew[r.officer][0],
    );
  }
  function chartOptions(world) {
    if (world.zone) return '';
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
                  s.name + (world.holds[s.id].items.length ? '' : ' · 空'),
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
    const world = preview ? A.launch(A.profile(), 390) : r;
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
          boss ? A.maps[world.zone][1] : '港钥' + '<small>打捞</small>',
          world.mark === 'flag' ? 'marked' : '',
        ),
      );
    modal(
      'chart',
      A.maps[world.zone][0],
      '<canvas width="760" height="760" id="big" aria-label="战术海图"></canvas><div class="legend"><span class="win">绿圈 撤离</span><span class="loss">红色 敌船</span><span style="color:var(--glow)">橙色 港钥</span><span>白色 我</span></div>' +
        desc(
          preview
            ? '点蓝色方块或展开下方港区，选一处作为出发航标。敌船位置每局会变。'
            : '点海图设置航标。蓝方块可搜查，黄方块要门卡，绿圈可撤离。',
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
            world.enemies.find((o) => o.kind === 3) || world.loot.find((o) => o.k === 6),
          ].filter(Boolean);
      const nearest = A.nearest(p, world.zone ? goals : goals.concat(C.sites));
      if (A.distance(p, nearest) < 285) {
        if (nearest.area !== undefined) action('site ' + nearest.id);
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
        ? item.kind + ' · ' + knots(item.speed) + ' 节 · 船体 ' + item.hp + ' · ' + item.bays + ' 格'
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
    const menus = ['海域', '船市', '船员', '仓库'];
    const tabs =
      '<div class="tabs">' +
      menus.map((k, n) => button('dock ' + n, k, n === tab ? 'chosen' : '')).join('') +
      '</div>';
    let page = '';
    if (!tab) {
      page =
        desc('夺回三把港钥，重开零号港船闸。也可以先带一船货回来，攒钱换炮。') +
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
              'stockline ' + (i === data.zone ? 'chosen' : ''),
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
        A.ships[data.ship].bays +
        ' 格货舱</p></div></div>' +
        (data.zone === 0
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
        button('start', '出港 · ' + A.maps[data.zone][0], 'hot') +
        '</div>',
      '港钥 ' + data.keys.length + ' / 3　　' + A.maps[data.zone][0],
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
      o.won ? (o.fresh ? '港钥已送达' : '成功撤离') : o.reason === '封锁合拢' ? '错过撤离' : '船只损失',
      '<div class="replay scene-art" style="background-position:' +
        art(o.won ? (o.grand ? 5 : 3) : 0) +
        '"></div>' +
        message +
        ledger(
          [o.won ? '带出货值' : '丢失货值', cash(worth)],
          ['击沉', o.kills + ' 艘'],
          ['用时', duration(o.seconds)],
        ) +
        (o.won
          ? desc('从' + esc(o.reason) + '安全返港。船和枪已回港，货物已入库。')
          : desc(
              (o.reason === '弃船'
                ? '已弃船。'
                : o.reason === '封锁合拢'
                  ? '外海已封锁。'
                  : '被' + esc(o.reason) + '击沉。') +
                (lost ? '损失 ' + lost + '（' + cash(o.stake) + '）。' : '') +
                '钱包和仓库里的货还在。港务处已备好免费船和机枪。',
            )) +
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
  async function begin() {
    if (opening) return;
    opening = busy = true;
    try {
      await V.ready;
      const fresh = !data.run,
        first = fresh && !data.wins && !data.losses;
      if (fresh) {
        A.launch(data, crypto.getRandomValues(new Uint32Array(1))[0]);
        if (!data.run.zone && data.plan != null) {
          A.mark(data.run, data.plan);
          data.plan = null;
        }
      }
      r = data.run;
      if (el.open) {
        el.close();
        el.replaceChildren();
        panel = '';
      }
      if (!ephemeral && !(await persist())) {
        title();
        return;
      }
      if (first) runFilm();
      else enterSea();
    } finally {
      opening = busy = false;
    }
  }
  function enterSea() {
    mode = 'sea';
    started = false;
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
    if (r.contract) tell('转运中，撤离可收 ' + cash(2 * r.contract), 4);
    else if (r.zone === 1) tell('雾里有水雷，别靠近红灯', 3);
  }
  function update() {
    const ship = A.ships[r.ship],
      gun = A.guns[r.gun],
      target = A.target(r),
      goal = A.aimPoint(r);
    const left = Math.ceil(A.maps[r.zone][3] - r.seconds);
    text('time', duration(left));
    $('clock').style.color = left < 46 ? '#ff8866' : '';
    text('hp', r.hp + ' / ' + r.max);
    const fill = $('health').firstElementChild;
    fill.style.width = (100 * r.hp) / r.max + '%';
    fill.style.background = r.hp / r.max < 0.33 ? '#ff7054' : '';
    text('space', (r.contract ? '转运 ' : '货舱 ') + r.cargo.length + '/' + ship.bays);
    text('worth', cash(A.value(r.cargo) + r.contract * 2));
    const flag = r.mark === 'flag',
      site = typeof r.mark === 'number',
      has = r.cargo.includes(6);
    const near = A.localSite(r);
    $('search').hidden = !near || !!r.search;
    if (near) {
      const status = r.holds[near.id];
      $('search').disabled = status.items.length === 0;
      text(
        'search',
        status.items.length ? (status.opened ? '查看' : '搜查') + ' · ' + near.name : '已搜空',
      );
    }
    text(
      'dest',
      site
        ? goal.name
        : flag
          ? goal.k === 6
            ? '打捞港钥'
            : '旗舰 · ' + A.maps[r.zone][1]
          : goal.name + ' · 撤离',
    );
    $('dest').style.color = site ? '#92e8ff' : flag ? '' : '#8fffcf';
    $('bearing').style.borderColor = site ? '#92e8ff' : flag ? '' : '#8fffcf';
    text('route', metres(A.distance(r, goal)) + '　换航标 ›');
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
      target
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
    if (!started) hint = '拖动海面掌舵，按住开火 · 操作后开战';
    else if (r.exit >= 0)
      hint =
        '正在撤离　' +
        (r.gates[r.exit].time - r.hold).toFixed(1) +
        ' 秒' +
        (danger ? '　留在圈内躲炮' : '');
    else if (r.search) hint = '搜查中　' + Math.max(0, r.search.left).toFixed(1) + ' 秒　·　移动中断';
    else if (danger) hint = '敌炮瞄准！开出红圈';
    else if (has) hint = '港钥在船上 · ' + (r.cloud ? '烟幕生效中' : Math.ceil(r.alarm) + ' 秒后暴露位置');
    else if (left < 46) hint = '即将封锁！开海图找最近的绿圈';
    else if (near && !r.holds[near.id].opened && near.lock && !r.cargo.includes(16))
      hint = '先去旧渡口取门卡';
    else if (near && !r.holds[near.id].opened) hint = '停船搜查 · 移动或开火会中断';
    else if (r.seconds < 9 && !r.kills)
      hint = target ? '按住开火，松开停射' : '向巡逻艇靠近，进入射程再开火';
    else if (r.mines.some((m) => A.distance(m, r) < 240)) hint = '前方水雷，绕开红灯';
    else if (r.kills && r.cargo.length === 0 && r.seconds < 25) hint = '靠近货箱打捞，点海图找绿圈撤离';
    else if (!flag && !site && A.distance(r, goal) < 380) hint = '开进绿圈，停留 ' + goal.time + ' 秒';
    $('prompt').className = danger ? 'danger' : r.exit >= 0 ? 'safe' : '';
    text('prompt', hint);
    $('prompt').hidden = !hint;
    $('helm').hidden = !!joy || keys.size > 0;
    if (engine)
      engine.frequency.setTargetAtTime(40 + Math.hypot(r.vx, r.vy) * 0.32, audio.currentTime, 0.1);
    V.chart($('scope'), r, true);
  }

  function fxSound(v) {
    if (!audio || !data.sound) return;
    if (['fire', 'kill', 'splash', 'damage'].includes(v.type)) {
      const t = audio.currentTime,
        isGun = v.type === 'fire',
        boom = v.type === 'kill' || (isGun && v.val > 1);
      const source = audio.createBufferSource(),
        filter = audio.createBiquadFilter(),
        gain = audio.createGain();
      source.buffer = noise;
      filter.type = 'lowpass';
      filter.frequency.value = isGun ? 1930 : 530;
      const length = boom ? 0.68 : isGun ? 0.12 : 0.37;
      gain.gain.setValueAtTime(boom ? 0.53 : isGun ? 0.235 : 0.29, t);
      gain.gain.exponentialRampToValueAtTime(0.002, t + length);
      source.connect(filter);
      filter.connect(gain);
      gain.connect(audio.destination);
      source.start(t);
      source.stop(t + length);
      beep(boom ? 53 : isGun ? 101 : 73, 0.105, length);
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
      view.burst(e);
      fxSound(e);
      if (e.type === 'opened') {
        persist();
        cargo();
      }
      if (e.type === 'interrupt') tell(e.msg);
      if (['kill', 'ping', 'exit', 'boost', 'smoke', 'heal'].includes(e.type))
        tell(e.msg, e.type === 'kill' ? 2.4 : 1.35);
      if (e.type === 'loot' && e.val === 6) tell('已拿港钥，沿绿箭头撤离！', 3.5);
      if (e.type === 'loot' || e.type === 'kill') saved = 2;
    }
    r.fx.length = 0;
  }
  function steer() {
    let x =
      Number(keys.has('d') || keys.has('arrowright')) - Number(keys.has('a') || keys.has('arrowleft'));
    let y = Number(keys.has('s') || keys.has('arrowdown')) - Number(keys.has('w') || keys.has('arrowup'));
    if (x || y) dest = null;
    else if (joy) {
      x = joy.dx;
      y = joy.dy;
    } else if (dest) {
      const d = A.distance(dest, r);
      if (d < 31 || r.seconds > dest.until) dest = null;
      else {
        x = (dest.x - r.x) / Math.max(d, 67);
        y = (dest.y - r.y) / Math.max(d, 67);
      }
    }
    return { x, y, fire: firing || pointer?.shooting || keys.has(' ') || tapFire > 0 };
  }
  function loop(ts) {
    if (el.open || document.hidden) return;
    const dt = then ? Math.max(0, Math.min(0.14, (ts - then) / 1000)) : 0;
    then = ts;
    if (mode === 'landing') {
      if (V.reduced.matches) return;
      V.splash($('rain'), ts * 0.001);
    } else if (mode === 'film') {
      frameFilm(dt);
      if (mode !== 'film') return;
    } else if (mode === 'sea') {
      if (started) {
        const input = steer();
        tapFire = Math.max(0, tapFire - dt);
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
      view.paint(r, dt, joy);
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
    wake();
    if (cmd !== 'sound') beep(447, 0.02, 0.087);
    switch (cmd) {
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
          data.plan = i;
          A.fit(data, 'map', 0);
          storeTab = 0;
          refreshStore('已选 ' + C.sites[i].name);
        }
        break;
      case 'search': {
        const status = A.search(r);
        if (status === 'open') cargo();
        else if (status === 'searching') {
          dest = null;
          started = true;
          update();
        } else tell(status);
        break;
      }
      case 'grab':
      case 'graball': {
        const loc = A.localSite(r);
        if (!loc) return;
        const hold = r.holds[loc.id];
        if (cmd === 'graball') {
          hold.items.sort((x, y) => A.goods[y][1] - A.goods[x][1]);
          while (A.collect(r, loc.id, 0)) {}
        } else A.collect(r, loc.id, i);
        persist();
        if (!hold.items.length) {
          hide();
          tell('已装船 · ' + cash(A.value(r.cargo)));
        } else cargo();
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
        if (data.stash.some((k) => k === 4 || k === 5)) {
          modal(
            'confirm',
            '连同武器一起出售？',
            desc('这批货里有能直接装船的武器。全部出售可得 ' + cash(A.value(data.stash)) + '。') +
              pair(button('dock 3', '回仓库'), button('confirmSell', '全部出售', 'hot')),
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
        A.toss(r, i);
        cargo();
        persist();
        break;
      case 'map':
        map();
        break;
      case 'pin':
        pin(arg);
        break;
      case 'fix':
      case 'boost':
      case 'smoke':
        if (A.gear(r, cmd)) {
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
      case 'account':
        account(arg);
        break;
      case 'signout': {
        busy = true;
        try {
          if (!(await persist())) return;
          await vault.lock();
          data = A.migrate(vault.guest());
          title();
          hide();
          tip('已锁定档案');
        } finally {
          busy = false;
        }
        break;
      }
      case 'backup': {
        busy = true;
        try {
          if (!(await persist())) return;
          const a = document.createElement('a');
          a.href = URL.createObjectURL(new Blob([await vault.backup()], { type: 'application/json' }));
          a.download = 'BlackTide-' + new Date().toISOString().slice(0, 10) + '.json';
          a.click();
          setTimeout(() => URL.revokeObjectURL(a.href), 5000);
        } finally {
          busy = false;
        }
        break;
      }
    }
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-a]');
    if (!b || b.disabled) return;
    action(b.dataset.a).catch((e) => tip(e.message));
  });
  const inPlay = () => !el.open && mode === 'sea' && !document.hidden;
  ocean.onpointerdown = (e) => {
    if (!inPlay() || pointer || e.button !== 0) return;
    wake();
    ocean.setPointerCapture(e.pointerId);
    started = true;
    pointer = { x: e.clientX, y: e.clientY, id: e.pointerId };
    dest = null;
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
    if (e.pointerId !== pointer?.id) return;
    if (!joy && !pointer.shooting) {
      dest = { ...view.inverse(e.clientX, e.clientY), until: r.seconds + 6 };
    }
    pointer = joy = null;
  };
  ocean.onlostpointercapture = ocean.onpointercancel = (e) => {
    if (e.pointerId === pointer?.id) pointer = joy = null;
  };
  $('fire').onpointerdown = (e) => {
    if (!inPlay()) return;
    e.preventDefault();
    wake();
    started = true;
    $('fire').setPointerCapture(e.pointerId);
    firePointer = e.pointerId;
    firing = true;
    tapFire = 0.125;
  };
  $('fire').onpointerup =
    $('fire').onpointercancel =
    $('fire').onlostpointercapture =
      (e) => {
        if (e.pointerId === firePointer) {
          firing = false;
          firePointer = null;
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
  });
  title();
})();
