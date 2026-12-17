'use strict';
(() => {
  const A = Abyss,
    L = Logbook,
    V = Seascape,
    $ = (id) => document.getElementById(id),
    el = $('sheet'),
    ocean = $('waterline');
  const paths = {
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
  const compact = (n) =>
    n >= 1000000 ? Math.floor(n / 1000000) + 'M' : n >= 1000 ? Math.floor(n / 1000) + 'k' : n;
  const pad = (n) => String(n).padStart(2, '0');
  const duration = (seconds) => pad(Math.floor(seconds / 60)) + ':' + pad(Math.floor(seconds % 60));
  const metres = (d) => (d >= 1000 ? (d / 1000).toFixed(1) + ' km' : Math.round(d) + ' m');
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
  let data = null,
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
    radioUntil = 0,
    unsaved = false,
    loaded = false;
  let mapCenter,
    mapZoom = 1,
    invMap,
    mapPin = null,
    formMode = 'login';
  try {
    data = vault.guest();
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
        const b = audio.createBuffer(1, 2 * audio.sampleRate, audio.sampleRate),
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
  function title() {
    mode = 'landing';
    r = null;
    radioUntil = 0;
    $('world').hidden = $('film').hidden = true;
    $('landing').hidden = false;
    text('who', vault.available() ? vault.label() : '登录 / 注册');
    text(
      'localStatus',
      ephemeral
        ? '存储受限 · 临时访客'
        : unsaved
          ? '未保存'
          : vault.available()
            ? '本机加密 · ' + vault.label()
            : '访客 · 本机存档',
    );
    const s = data?.main,
      ongoing = s && s.seconds > 0;
    text(
      'chapterLine',
      ongoing
        ? L.get(s)
          ? '第 ' +
            pad(Math.floor(s.history.length / 4) + 1) +
            ' 章　/　' +
            L.chapters[Math.floor(s.history.length / 4)]
          : '自由航行　/　' + L.ending(s)
        : '序章　/　失踪者的来电',
    );
    $('teaser').innerHTML = ongoing
      ? (L.get(s)?.goal || '前往未知海域，建立新的航线。') +
        '<br>' +
        L.ships[s.ship][0] +
        '　·　已救援 ' +
        s.lives +
        ' 人'
      : '六年前沉没的「锈鲸号」，<br>今夜发出了求救信号。';
    textOf('enter', ongoing ? '继续航行' : '开始航行');
    sync();
  }
  function textOf(id, v) {
    const button = $(id).querySelector('span,b');
    if (button.textContent !== v) button.textContent = v;
  }
  function stopInput() {
    keys.clear();
    pointer = joy = null;
    if (r) r.stick = null;
  }
  function sync() {
    cancelAnimationFrame(raf);
    then = 0;
    stopInput();
    syncSound();
    if (el.open || document.hidden) return;
    if (mode === 'sea') update();
    raf = requestAnimationFrame(loop);
  }
  function hide() {
    el.close();
    el.replaceChildren();
    panel = '';
    if (r) r.prompt = null;
    sync();
  }
  function modal(name, label, content, kicker = '最后的海港', back = null) {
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
  function close() {
    if (busy) return;
    if (panel === 'result' || (r?.s.ended && mode === 'sea')) {
      hide();
      title();
      return;
    }
    if (panel === 'story' || panel === 'find' || panel === 'tune') {
      r.locked = r.prompt?.o?.id;
    }
    hide();
  }
  const scenes = [
    [3, '潮汐纪 17 年　 /　 零号港', '海面升到第二十七层那天，我们把最后一条街改成了码头。'],
    [2, '03:17　 /　 国际遇险频道', '六年前失踪的锈鲸号，突然叫出了你的名字。'],
    [0, '锈鲸号　 /　 舱内录音', '“水快没过吊臂了。船长，你只有一次机会。”'],
  ];
  function runFilm() {
    mode = 'film';
    film = 0;
    shot = -1;
    $('film').hidden = false;
    $('world').hidden = $('landing').hidden = true;
    sync();
  }
  function frameFilm(dt) {
    film += dt;
    const i = Math.floor(film / 3.65);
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
    $('timeline').firstElementChild.style.width = (film / 10.95) * 100 + '%';
  }
  function begin(route = 'main', reset = false) {
    data ||= A.profile();
    data.route = route;
    if (
      route === 'daily' &&
      (reset || !data.daily || data.daily.ended || data.daily.daily !== A.clockDay())
    )
      data.daily = A.challenge();
    if (route === 'main' && !data.main.seconds) runFilm();
    else enterSea();
  }
  function enterSea() {
    $('world').hidden = false;
    $('landing').hidden = $('film').hidden = true;
    mode = 'sea';
    r = A.make(data[data.route]);
    const s = r.s;
    view.reset();
    hudNext = radioUntil = 0;
    saved = s.seconds;
    if (!s.seconds) {
      A.travel(r, A.target(r));
      say(
        0,
        s.daily
          ? '声呐进入 450 米内即可解码。三枚信标，五分钟，最后回到零号港。'
          : '锈鲸号就在右舷。拖动海面可接管航向。',
        5,
      );
      r.wait = s.daily ? 1.15 : 3.3;
    }
    view.paint(r, 0);
    sync();
    persist();
    if (!ephemeral && unsaved) tip('当前存档存在冲突，建议先返回并重新加载。');
    if (ephemeral) tip('浏览器存储不可用，离开后进度会丢失。');
  }
  function say(id, str, time = 4.8) {
    $('speaker').style.backgroundPosition = px(id);
    text('call', L.crew[id][0] + '  /  ' + L.crew[id][1]);
    text('speech', str);
    radioUntil = r.s.seconds + time;
  }
  function process() {
    const s = r.s;
    for (const e of r.events.splice(0)) {
      if (e.type === 'dialog') {
        switch (e.kind) {
          case 'story':
          case 'find':
            encounter();
            break;
          case 'tune':
            dial();
            break;
          case 'port':
            dock();
            break;
          case 'ending':
            ending();
            break;
          case 'result':
            result();
            break;
          case 'towed':
            modal(
              'towed',
              '救援船已靠港',
              desc(
                '燃油耗尽或船体失去动力。拖带费为现有合金的 28%，未完成的委托已取消。救援记录、海图和主线仍然保留。',
              ) + button('go', '重返航线', 'wide hot'),
            );
            break;
        }
      } else if (e.type === 'save') {
        persist();
        saved = s.seconds;
      } else if (e.type === 'toast') tip(e.text);
      else if (e.type === 'sonar') {
        beep(880, 0.06, 1.8);
        beep(880, 0.016, 0.95, 0.62);
      } else if (e.type === 'engine') beep(105, 0.065, 0.5);
      else if (e.type === 'danger') beep(278, 0.07, 0.26);
      else {
        view.event(e, s);
        beep(e.type === 'loot' ? 740 : e.type === 'hit' ? 61 : 103, 0.045, e.type === 'hit' ? 0.62 : 0.14);
      }
    }
  }
  function needScan() {
    const s = r.s;
    return (
      (s.daily ? s.samples < 3 : L.get(s)?.action === 'scan') &&
      r.scanned !== A.target(r).id &&
      A.distance(s, A.target(r)) <= 450
    );
  }
  function update() {
    if (!r) return;
    const s = r.s,
      a = A.stats(s),
      goal = A.target(r),
      d = A.distance(goal, s),
      scan = needScan(),
      threat = s.foes.some((f) => f.aim && A.distance(f.aim, s) < 102);
    const actual = s.route && s.route.id !== goal.id ? s.route : null;
    const newZone = r.sea.name + ' · ' + A.biomes[r.sea.kind];
    text('sector', newZone);
    text('position', A.sectorName(...A.region(s)));
    text(
      'telltale',
      s.daily
        ? '剩余 ' + duration(A.remaining(s)) + '  /  ' + s.score + ' 分'
        : s.quiet
          ? '静航 · 停火'
          : s.heat > 0
            ? '信号暴露 ' + Math.ceil(s.heat) + ' s'
            : Math.round(r.speed * 0.16) +
              ' kn  /  ' +
              pad(Math.round((((s.angle * 180) / Math.PI + 90) % 360) + 360) % 360) +
              '°',
    );
    text('boat', L.ships[s.ship][0]);
    $('avatar').style.backgroundPosition = px(s.officer);
    text('hp', Math.ceil(s.hull));
    text('oil', Math.ceil(s.fuel));
    $('hull').style.width = (100 * s.hull) / a.hp + '%';
    $('fuel').style.width = (100 * s.fuel) / a.fuel + '%';
    for (const k of ['metal', 'intel', 'lives']) text(k, compact(s[k]));
    const chapter = Math.floor(s.history.length / 4);
    text(
      'stripe',
      s.daily
        ? '每日远征   /   ' + duration(A.remaining(s))
        : L.get(s)
          ? '0' +
            (chapter + 1) +
            '   /   ' +
            L.chapters[chapter] +
            '   ·   ' +
            pad(s.history.length + 1) +
            '/20'
          : '自由远洋   /   ' + s.visited.length + ' 片海区',
    );
    text('objective', A.mission(r));
    text(
      'range',
      s.foes.length
        ? s.quiet
          ? '静航停火，解除后反击'
          : '进入 305 m 内自动开炮'
        : scan
          ? '已进入声呐范围'
          : actual
            ? '自选航点  ' + metres(A.distance(actual, s)) + '   ·   主线 ' + metres(d)
            : goal.name + '   ·   ' + metres(d),
    );
    text('helm', scan ? '扫描' : s.route && !actual ? '停船' : '导航');
    $('pilot').classList.toggle('active', !!s.route && !actual && !scan);
    $('pilot').disabled = !!(scan && s.sonar > 0);
    $('quiet').setAttribute('aria-pressed', String(s.quiet));
    $('ping').disabled = s.sonar > 0;
    $('speed').disabled = s.boost > 0 || s.fuel < 2;
    $('ping').classList.toggle('attention', !!scan);
    $('speed').classList.toggle('attention', threat);
    textOf('ping', s.sonar ? Math.ceil(s.sonar) + 's' : '声呐');
    textOf('speed', s.boost ? Math.ceil(s.boost) + 's' : '加速');
    $('radio').hidden = s.seconds >= radioUntil;
    const warning = threat
      ? '炮击锁定 · 加速驶离红圈'
      : r.storm
        ? '风暴损伤 · 静航可减伤'
        : s.hull < 28
          ? '船体受损 · 靠港维修'
          : s.fuel < 17
            ? '燃油告急 · 尽快靠港'
            : '';
    text('warnings', warning);
    $('warnings').hidden = !warning;
    V.chart($('radarscope'), r, s, 1, true);
    if (engine) engine.frequency.setTargetAtTime(42 + r.speed * 0.24, audio.currentTime, 0.13);
  }
  function loop(ts) {
    const dt = then ? Math.min(0.22, (ts - then) / 1000) : 0;
    then = ts;
    if (el.open || document.hidden) return;
    if (mode === 'landing') {
      if (V.reduced.matches) return;
      V.splash($('rain'), ts * 0.001);
    } else if (mode === 'film') {
      if (loaded) frameFilm(dt);
      if (mode !== 'film') return;
    } else {
      if (keys.size) {
        const x =
          Number(keys.has('d') || keys.has('arrowright')) - Number(keys.has('a') || keys.has('arrowleft'));
        const y =
          Number(keys.has('s') || keys.has('arrowdown')) - Number(keys.has('w') || keys.has('arrowup'));
        A.steer(r, x, y);
        r.wait = 0;
      }
      for (let left = dt; left > 0; left -= 0.04) {
        const h = Math.min(0.04, left);
        if (r.wait > 0) {
          r.wait -= h;
          r.s.seconds += h;
          continue;
        }
        A.tick(r, h);
      }
      process();
      if (!r) return;
      if (ts >= hudNext) {
        update();
        hudNext = ts + 110;
      }
      view.paint(r, dt, joy);
      if (r.s.seconds >= saved + 2.5) {
        persist();
        saved = r.s.seconds;
      }
    }
    if (!el.open) raf = requestAnimationFrame(loop);
  }
  function dial() {
    const target = A.frequency(r);
    modal(
      'tune',
      '校准接收频率',
      '<canvas id="trace" width="840" height="320" aria-label="琥珀色的目标声纹与蓝色的接收声纹"></canvas>' +
        '<div class="meter"><b id="channel"></b><span id="direction"></span></div>' +
        '<input type="range" min="0" max="100" value="50" id="dial" aria-label="接收频率">' +
        desc(
          '拖动频率条，让蓝色波形与金色波形重合，保持一秒即可锁定并得到 1 份情报。键盘可用左右键微调。',
        ) +
        button('force', '强制解码 · 引来猎船', 'wide'),
      '水听器　/　' + r.prompt.o.name,
    );
    const c = $('trace').getContext('2d'),
      slider = $('dial');
    let held = null,
      old = 50;
    function frame(t) {
      if (panel !== 'tune' || !slider.isConnected) return;
      if (document.hidden) {
        held = null;
        requestAnimationFrame(frame);
        return;
      }
      const v = Number(slider.value),
        gap = target - v;
      if (v !== old) {
        beep(220 + v * 3, 0.012, 0.12);
        old = v;
      }
      if (Math.abs(gap) <= 2) held ??= t;
      else held = null;
      text('channel', (156 + v / 50).toFixed(3) + ' MHz');
      text(
        'direction',
        held
          ? '锁定中 · ' + Math.min(100, Math.floor((t - held) / 10)) + '%'
          : (gap > 0 ? '调高频率 →' : '← 调低频率') + '　' + (100 - Math.abs(gap)) + '%',
      );
      c.fillStyle = '#031620';
      c.fillRect(0, 0, 840, 320);
      c.lineWidth = 1;
      for (let i = 0; i < 840; i += 40) {
        c.strokeStyle = '#27404a';
        c.beginPath();
        c.moveTo(i, 0);
        c.lineTo(i, 320);
        c.moveTo(0, i);
        c.lineTo(840, i);
        c.stroke();
      }
      for (const [n, col] of [
        [target, '#ffaf61'],
        [v, '#6effe5'],
      ]) {
        c.strokeStyle = col;
        c.shadowColor = col;
        c.shadowBlur = 10;
        c.lineWidth = 4;
        c.beginPath();
        for (let x = 0; x <= 840; x += 2) {
          const f = x * (0.016 + n * 0.00037) + (V.reduced.matches ? 0 : t * 0.0013);
          const y =
            160 +
            (72 * Math.sin(f) + 31 * Math.sin(f * 2.7) + 18 * Math.sin(f * 1.47)) *
              Math.sin((x / 840) * Math.PI);
          if (x) c.lineTo(x, y);
          else c.moveTo(x, y);
        }
        c.stroke();
        c.shadowBlur = 0;
      }
      if (held && t - held > 1000 && A.tune(r, v)) {
        beep(985, 0.04, 0.5);
        hide();
        process();
        return;
      }
      requestAnimationFrame(frame);
    }
    slider.focus({ preventScroll: true });
    requestAnimationFrame(frame);
  }
  function encounter() {
    const story = r.prompt.kind === 'story',
      s = r.s,
      o = r.prompt.o,
      m = L.get(s);
    const choices = story ? m.choices : A.salvage(s, o);
    const artIndex = story ? m.art : [3, 1, 0, 2, 3, 1, 0, 1][o.k] || 0;
    const preview = (c) =>
      Object.entries(c.gain)
        .map(([key, n]) =>
          key === 'crew'
            ? L.crew[n][0] + (s.roster.includes(n) ? ' 值班' : ' 加入')
            : { intel: '情报', metal: '合金', lives: '救援', hull: '耐久', fuel: '燃油', heat: '暴露秒数' }[
                key
              ] +
              ' ' +
              (n > 0 ? '+' : '') +
              n,
        )
        .join('　');
    const who = story ? m.speaker : s.officer;
    modal(
      story ? 'story' : 'find',
      story ? m.name : o.name,
      '<div class="still scene-art" style="background-position:' +
        art(artIndex) +
        '"></div>' +
        '<div class="transmit">' +
        pic(who) +
        '<div><small>' +
        L.crew[who][0] +
        '　/　' +
        L.crew[who][1] +
        '</small><p>' +
        (story ? m.body : '现场能见度正在下降。这次停留只来得及完成一项作业。') +
        '</p></div></div>' +
        choices
          .map((c, i) =>
            button(
              'choose ' + i,
              '<span class="num">0' +
                (i + 1) +
                '</span><span><b>' +
                c.label +
                '</b><small>' +
                preview(c) +
                '</small></span>' +
                ico('forward'),
              'choice',
            ),
          )
          .join(''),
      story
        ? '第 ' + pad(m === L.branch ? 2 : s.history.length + 1) + ' 幕　/　' + o.name
        : '海上作业　 /　 ' + o.name,
    );
    beep(256, 0.03, 0.85);
  }
  function ending() {
    const s = r.s;
    modal(
      'ending',
      L.ending(s),
      '<div class="still scene-art" style="background-position:' +
        art(5) +
        '"></div>' +
        desc(
          s.history.at(-1) === 1
            ? '航线第一次越过了旧海图的边缘。你们将继续绘制一张属于所有人的海图。'
            : '船灯照亮了甲板。六年前收到的求救信号，今天终于有了答案。',
        ) +
        statsLine(s) +
        desc('主线已完成。继续探索未测绘海区，在港口接取货运委托，连通沿途的灯塔。') +
        pair(button('chart', '展开海图', 'hot'), button('close', '继续自由航行')),
      '终章　/　20 幕',
    );
  }
  function statsLine(s) {
    return (
      '<div class="stats">' +
      [
        [s.lives, '获救人数'],
        [s.visited.length, '海区'],
        [s.kills, '击退敌船'],
        [(s.miles / 1000).toFixed(1), '公里'],
      ]
        .map(([v, k]) => '<span><b>' + v + '</b>' + k + '</span>')
        .join('') +
      '</div>'
    );
  }
  function result() {
    const s = r.s;
    const old = data.records.find((a) => a[0] === s.daily);
    if (old) old[1] = Math.max(old[1], s.score);
    else data.records.unshift([s.daily, s.score]);
    data.records = data.records.slice(0, 14);
    modal(
      'result',
      s.ended === 'win' ? '信标已送达' : s.ended === 'out' ? '窗口关闭' : '船只失去动力',
      '<div class="number">' +
        s.score +
        ' <small>积分</small></div>' +
        desc('信标 ' + s.samples + '/3　·　耗时 ' + duration(s.seconds)) +
        statsLine(s) +
        pair(button('retry', '再次出航', 'hot'), button('home', '返回标题')),
      '每日远征　 /　 ' + s.daily,
    );
  }
  function daily() {
    const day = A.clockDay(),
      s = data?.daily,
      ongoing = s?.daily === day && !s.ended;
    const high = data?.records.find((a) => a[0] === day);
    modal(
      'daily',
      '静默快递',
      '<div class="still scene-art" style="background-position:' +
        art(4) +
        '"></div>' +
        desc(
          '在 5 分钟内靠近三个信标，进入 450 米范围后使用声呐，最后带着情报回到零号港。暴露的无线电信号会引来追兵。',
        ) +
        entry(
          '统一起点 · 每日地图',
          '按世界时零点换图，主线物资独立。每枚信标 300 分，交付后剩余每秒另计 4 分和船体奖励。',
        ) +
        entry('今日个人最高分', high ? high[1] + ' 分' : '尚无记录') +
        button('quick', ongoing ? '继续远征 · ' + duration(A.remaining(s)) : '开始远征', 'hot wide'),
      day + '　 /　 每日远征',
    );
  }
  function fleet() {
    const s = r.s;
    modal(
      'fleet',
      '舰队管理',
      heading('当前船只') +
        '<div class="boats">' +
        L.ships
          .map(([name, type, perk, hp, fuel, speed], i) =>
            button(
              'ship ' + i,
              '<i class="ships" style="background-position:' +
                px(i) +
                '"></i><b>' +
                name +
                '</b><small>' +
                type +
                '</small><small>耐久 ' +
                hp +
                '<br>航速 ' +
                Math.round(speed * 0.16) +
                ' kn</small>',
              s.ship === i ? 'chosen' : '',
              s.history.length < 4 && i !== 0,
            ),
          )
          .join('') +
        '</div>' +
        desc(
          (s.history.length < 4 ? '完成第 4 幕后可换船。' : '换船保留当前耐久与燃油比例。') +
            L.ships[s.ship][2],
        ) +
        heading('值班船员 · 仅一人加成') +
        '<div class="duty">' +
        L.crew
          .map(([name, role, perk], i) =>
            button(
              'crew ' + i,
              pic(i) +
                '<span><b>' +
                name +
                ' · ' +
                role +
                '</b><small>' +
                (s.roster.includes(i) ? perk : '等待主线接应') +
                '</small></span>',
              i === s.officer ? 'chosen' : '',
              !s.roster.includes(i),
            ),
          )
          .join('') +
        '</div>' +
        heading('船体改装 · 合金 ' + s.metal) +
        upgradeList(false),
      '船上工作台　/　' + L.ships[s.ship][0],
    );
  }
  function upgradeList(base) {
    const s = r.s;
    return (base ? A.works : A.equipment)
      .map(([name, desc], i) => {
        const lv = (base ? s.works : s.gear)[i],
          max = base ? 3 : 4,
          cost = A.cost(s, i, base);
        return entry(
          name + '　' + lv + '/' + max,
          desc,
          button(
            (base ? 'work ' : 'gear ') + i,
            lv === max ? '满级' : ico('box') + ' ' + cost,
            'buy',
            lv >= max || s.metal < cost || !!s.daily,
          ),
        );
      })
      .join('');
  }
  function dock() {
    const s = r.s,
      o = A.port(r),
      near = A.distance(s, o) < o.radius + 60;
    const contract = s.job
      ? entry(
          '补给运输 · ' + A.site(r, ...s.job.to, 0).name,
          '基础报酬 ' +
            s.job.price +
            ' 合金。' +
            (s.job.until > s.seconds
              ? '奖励时限 ' + duration(s.job.until - s.seconds)
              : '加急时限已过，仍可交付。'),
          button('deliver', '前往', 'buy'),
        )
      : '';
    modal(
      'port',
      o.name,
      '<div class="still scene-art" style="background-position:' +
        art(3) +
        '"></div>' +
        (near
          ? desc('港内可以维修、补给与建设。每 40 秒恢复一次免费补给。')
          : pair(
              button('dock', '前往港口　' + metres(A.distance(s, o)), 'hot'),
              button('go', '返回任务'),
            )) +
        (near
          ? pair(
              button('fix', '维修 +45　/　5 合金', '', s.metal < 5 || s.hull >= A.stats(s).hp),
              button('fill', '燃油 +60　/　4 合金', '', s.metal < 4 || s.fuel >= A.stats(s).fuel),
            )
          : '') +
        heading('港口委托 · 已完成 ' + s.delivered + ' 单') +
        (s.daily
          ? desc('每日远征中不承接货运。')
          : contract ||
            (near
              ? A.offers(r, o)
                  .map(({ to, price, until }, i) =>
                    entry(
                      '送往 ' + A.site(r, ...to, 0).name,
                      metres(A.distance(s, A.site(r, ...to, 0))) +
                        ' · 合金 ' +
                        price +
                        '，' +
                        Math.round(until - s.seconds) +
                        ' 秒内交付再得 12。',
                      button('job ' + i, '承接', 'buy'),
                    ),
                  )
                  .join('')
              : desc('靠港后可查看本地的两条运货路线。'))) +
        heading('港口共建 · 合金 ' + s.metal) +
        (near ? upgradeList(true) : desc('靠港后可扩建船坞、冶炼平台和观测阵列。')) +
        (near ? button('go', '继续当前任务', 'hot wide') : ''),
      '区域港务　/　' + A.sectorName(...A.region(s)),
    );
  }
  function journal() {
    const s = r.s,
      m = L.get(s);
    modal(
      'journal',
      '航行日志',
      statsLine(s) +
        heading('当前任务') +
        entry(
          A.mission(r),
          s.daily ? '限时解码，交付信标。' : m ? m.name + ' · ' + A.target(r).name : L.ending(s),
          button('go', '导航', 'buy'),
        ) +
        (s.job ? entry('运送补给', A.site(r, ...s.job.to, 0).name, button('deliver', '前往', 'buy')) : '') +
        (s.daily
          ? ''
          : heading('主线进度') +
            L.chapters
              .map(
                (label, i) =>
                  '<details ' +
                  (Math.floor(s.history.length / 4) === i ? 'open' : '') +
                  '><summary>0' +
                  (i + 1) +
                  '　' +
                  label +
                  '　' +
                  Math.max(0, Math.min(4, s.history.length - i * 4)) +
                  '/4</summary>' +
                  L.stops
                    .slice(i * 4, i * 4 + 4)
                    .map((v, k) => {
                      const n = i * 4 + k,
                        z = n === 1 && s.history[0] === 1 ? L.branch : v;
                      return desc(
                        n < s.history.length
                          ? '✓　' + z.name + '　/　' + z.choices[s.history[n]].label
                          : n === s.history.length
                            ? '◆　' + z.goal
                            : '—　未接收',
                      );
                    })
                    .join('') +
                  '</details>',
              )
              .join('')) +
        heading('航次记录') +
        s.log.map((v) => desc(esc(v))).join('') +
        (s.history.length === 20 ? button('restart', '重新开始主线', 'wide') : ''),
      '舰桥记录　 /　 ' + duration(s.seconds),
    );
  }
  function drawChart() {
    const can = $('big');
    if (!can) return;
    invMap = V.chart(can, r, mapCenter, mapZoom);
    if (mapPin) {
      const c = can.getContext('2d'),
        a = invMap(0, 0),
        b = invMap(1, 1);
      c.beginPath();
      c.arc(
        ((mapPin.x - a.x) / (b.x - a.x)) * can.width,
        ((mapPin.y - a.y) / (b.y - a.y)) * can.height,
        25,
        0,
        Math.PI * 2,
      );
      c.lineWidth = 4;
      c.strokeStyle = '#76efe3';
      c.stroke();
    }
  }
  function chart() {
    const s = r.s;
    mapPin = null;
    mapCenter = A.point(s.x, s.y);
    mapZoom = 1.54;
    modal(
      'chart',
      '远洋海图',
      '<div class="mapbody"><canvas id="big" width="1000" height="830" aria-label="拖动海图，点击地点选择航向"></canvas>' +
        '<div class="maptools">' +
        button('enlarge', ico('plus')) +
        button('shrink', ico('minus')) +
        button('resetMap', ico('target')) +
        '</div></div>' +
        '<div class="legend"><span>◆ 任务</span><span>△ 本船</span><span>◯ 风暴</span><span>中继站 ' +
        s.relays.length +
        '</span></div>' +
        '<p id="maplabel">拖动探索周边海域，点选目的地。绿色环标记可转移的灯塔。</p>' +
        pair(
          button('sailPin', '驶向选点', 'hot', true),
          button('go', '任务导航'),
          button('dock', '本区港口'),
        ) +
        '<div id="fast"></div>',
      '动态海图　 /　 已探索 ' + s.visited.length + ' 个海区',
    );
    drawChart();
    const can = $('big');
    let drag = null;
    can.onpointerdown = (e) => {
      can.setPointerCapture(e.pointerId);
      drag = { x: e.clientX, y: e.clientY, center: { ...mapCenter }, moving: false };
    };
    can.onpointermove = (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.x,
        dy = e.clientY - drag.y;
      if (!drag.moving && Math.hypot(dx, dy) < 6) return;
      drag.moving = true;
      const d = can.getBoundingClientRect(),
        a = invMap(0.5, 0.5),
        b = invMap(0.5 - dx / d.width, 0.5 - dy / d.height);
      mapCenter = A.point(drag.center.x + b.x - a.x, drag.center.y + b.y - a.y);
      drawChart();
    };
    can.onlostpointercapture = () => (drag = null);
    can.onpointerup = (e) => {
      if (!drag || drag.moving) return;
      const d = can.getBoundingClientRect(),
        p = invMap((e.clientX - d.left) / d.width, (e.clientY - d.top) / d.height);
      let best = 222 / mapZoom;
      mapPin = p;
      const [x, y] = A.region(p);
      for (let i = x - 1; i <= x + 1; i++)
        for (let j = y - 1; j <= y + 1; j++) {
          const z = A.area(r, i, j);
          for (const o of z.items) {
            if (
              o.k === 8 ||
              !A.revealed(s, o) ||
              (o.k >= 9 && A.used(s, o)) ||
              (!s.visited.includes(z.key) && ![0, 3].includes(o.k) && o.id !== A.target(r).id)
            )
              continue;
            const dist = A.distance(p, o);
            if (dist < best) {
              mapPin = o;
              best = dist;
            }
          }
        }
      text(
        'maplabel',
        (mapPin.name || '自选坐标') +
          '　/　' +
          metres(A.distance(mapPin, s)) +
          '　/　' +
          A.sectorName(...A.region(mapPin)),
      );
      el.querySelector('[data-a=sailPin]').disabled = false;
      $('fast').innerHTML = s.relays.includes(mapPin.id)
        ? button('jump', '转移到此灯塔 · 情报 −1', 'wide', s.intel < 1 || !!s.foes.length || !!s.daily)
        : '';
      drawChart();
    };
    can.onwheel = (e) => {
      e.preventDefault();
      mapZoom = Math.max(0.55, Math.min(3, mapZoom - e.deltaY * 0.002));
      drawChart();
    };
  }
  function manual() {
    modal(
      'manual',
      '航海手册',
      [
        [
          '航行与靠泊',
          '按住海面拖动，或用 WASD、方向键驾驶。点一下目的地就会绕行靠近。进入任务范围后自动停船，点导航可随时回到主线。',
        ],
        [
          '探索 · M',
          '海图可以拖动、缩放和定点。越过边界会生成新海区。灯塔联网后，可花费 1 情报转移到该处，战斗期间不能转移。',
        ],
        [
          '声呐 · 空格',
          '在 450 米内扫描任务信标。声呐还会揭示附近的黑匣子，也可能引来追兵。静航会关闭火炮、减速省油并降低风暴伤害。',
        ],
        [
          '海战 · Shift',
          '敌船进入 305 米内自动开炮。红圈将要闭合时加速脱离或抵挡炮火。静航时按 Q 恢复射击。',
        ],
        [
          '燃油与维修',
          '沿途回收木箱可获得合金和燃油。靠港时自动补给，也可用合金维修和扩建港口。船体或燃油耗尽会损失 28% 合金，委托取消。',
        ],
        [
          '伙伴与船只',
          '每次只能选一名船员值班。第 4 幕后可切换船只。救援人数、航线选择与剩余情报共同决定终章。',
        ],
        [
          '档案与备份',
          '访客进度存在本机。建立账号后档案加密，换浏览器前请导出备份。设置中可随时锁定档案。',
        ],
      ]
        .map(([a, b]) => entry(a, b))
        .join('') + button('close', '返回', 'wide hot'),
      '驾驶台　/　操作指南',
    );
  }
  function pause() {
    modal(
      'pause',
      '航行暂停',
      statsLine(r.s) +
        pair(button('close', '继续航行', 'hot'), button('manual', '航海手册')) +
        pair(
          button('account', ico('lock') + '账号与备份'),
          button('sound', data.sound ? '关闭音效' : '打开音效'),
        ) +
        (r.s.daily ? '' : pair(button('towAsk', '请求拖带'), button('replay', '重看序章'))) +
        button('home', '存档并返回标题', 'wide') +
        (online
          ? '<div class="web"><a href="WaterWorld.zip" download>下载离线版</a><a href="legacy.html">旧版入口</a><a href="../">个人主页</a></div>'
          : '') +
        desc(
          unsaved
            ? '保存未成功，请检查其他标签页或存储权限。'
            : vault.available()
              ? '本机加密 · ' + esc(vault.label())
              : '访客模式 · 本机自动保存',
        ),
      '舰桥　/　' + A.sectorName(...A.region(r.s)),
    );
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
  function navigate(o) {
    if (el.open) hide();
    r.wait = 0;
    A.travel(r, o);
    persist();
    update();
  }
  function usePulse() {
    if (!A.pulse(r)) {
      tip('声呐正在充能');
      return;
    }
    process();
    update();
  }
  function keepScroll(fn) {
    const pos = el.scrollTop;
    fn();
    el.scrollTop = pos;
  }
  async function action(command) {
    const [cmd, arg] = command.split(' '),
      i = Number(arg),
      s = r?.s;
    if (busy) return;
    wake();
    if (cmd !== 'sound') beep(530, 0.022, 0.1);
    switch (cmd) {
      case 'start':
        begin();
        break;
      case 'skip':
        enterSea();
        break;
      case 'replay':
        hide();
        runFilm();
        break;
      case 'close':
        close();
        break;
      case 'home':
        if (!(await persist()) && !ephemeral) return;
        hide();
        title();
        break;
      case 'pause':
        pause();
        persist();
        break;
      case 'manual':
        manual();
        break;
      case 'daily':
        daily();
        break;
      case 'retry':
      case 'quick':
        hide();
        begin('daily', cmd === 'retry');
        break;
      case 'sound':
        data ||= A.profile();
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
      case 'signout':
        busy = true;
        try {
          if (!(await persist())) return;
          await vault.lock();
          data = vault.guest();
          r = null;
          mode = 'landing';
          hide();
          title();
          tip('已退出账号，本机加密档案已保留。');
        } finally {
          busy = false;
        }
        break;
      case 'backup': {
        busy = true;
        try {
          if (!(await persist())) return;
          const a = document.createElement('a');
          a.href = URL.createObjectURL(new Blob([await vault.backup()], { type: 'application/json' }));
          a.download = 'LastHarbor-' + A.clockDay() + '.json';
          a.click();
          setTimeout(() => URL.revokeObjectURL(a.href), 5000);
        } finally {
          busy = false;
        }
        break;
      }
      case 'go':
        if (!el.open && needScan()) {
          usePulse();
          break;
        }
        if (!el.open && s.route?.id === A.target(r).id) {
          A.stop(r);
          r.wait = 0;
          tip('已停船，拖动海面掌舵');
          break;
        }
        navigate(A.target(r));
        break;
      case 'choose':
        if (A.decide(r, i)) {
          const c = r.prompt;
          hide();
          r.prompt = c;
          radioUntil = 0;
          process();
          if (!el.open) update();
          persist();
        }
        break;
      case 'ping':
        usePulse();
        break;
      case 'force':
        if (A.tune(r, 0, true)) {
          hide();
          process();
        }
        break;
      case 'quiet':
        s.quiet = !s.quiet;
        tip(s.quiet ? '静航 · 停火、省油、风暴减伤' : '恢复巡航 · 甲板炮待命');
        update();
        break;
      case 'boost':
        r.wait = 0;
        if (A.boost(r)) process();
        update();
        break;
      case 'chart':
        chart();
        break;
      case 'sailPin':
        if (mapPin) navigate(mapPin);
        break;
      case 'resetMap':
        mapCenter = A.point(s.x, s.y);
        drawChart();
        break;
      case 'enlarge':
      case 'shrink':
        mapZoom = Math.max(0.55, Math.min(3, mapZoom * (cmd === 'enlarge' ? 1.32 : 0.75)));
        drawChart();
        break;
      case 'jump':
        if (mapPin && A.transfer(r, mapPin.id)) {
          hide();
          view.reset();
          persist();
        }
        break;
      case 'fleet':
        fleet();
        break;
      case 'port':
        dock();
        break;
      case 'dock':
        navigate(A.port(r));
        break;
      case 'job':
        s.job = A.offers(r, A.port(r))[i];
        navigate(A.site(r, ...s.job.to, 0));
        break;
      case 'deliver':
        if (s.job) navigate(A.site(r, ...s.job.to, 0));
        break;
      case 'journal':
        journal();
        break;
      case 'fix':
      case 'fill':
        if (cmd === 'fix' && s.metal >= 5) {
          s.metal -= 5;
          s.hull = Math.min(s.hull + 45, A.stats(s).hp);
        }
        if (cmd === 'fill' && s.metal >= 4) {
          s.metal -= 4;
          s.fuel = Math.min(s.fuel + 60, A.stats(s).fuel);
        }
        keepScroll(dock);
        persist();
        break;
      case 'work':
      case 'gear':
        if (A.upgrade(s, i, cmd === 'work')) {
          keepScroll(cmd === 'work' ? dock : fleet);
          persist();
          beep(845);
        }
        break;
      case 'ship':
        if (A.changeShip(s, i)) {
          keepScroll(fleet);
          persist();
        }
        break;
      case 'crew':
        if (s.roster.includes(i)) {
          s.officer = i;
          keepScroll(fleet);
          persist();
        }
        break;
      case 'zoomIn':
      case 'zoomOut':
        view.zoomBy(cmd === 'zoomIn' ? 1.25 : 0.8);
        break;
      case 'towAsk':
        modal(
          'confirm',
          '放弃当前航段？',
          desc('将返回上次停靠的港口，损失 28% 合金并取消当前货运委托。') +
            pair(button('close', '取消'), button('tow', '拖带返港', 'hot')),
        );
        break;
      case 'tow':
        hide();
        A.distress(r);
        process();
        break;
      case 'restart':
        modal(
          'confirm',
          '开启新航次？',
          desc('将清除这次主线的船队、建设、资源与探索记录。每日远征记录会保留。可先导出加密备份。') +
            pair(button('close', '取消'), button('newstory', '清除并重新开始', 'hot')),
        );
        break;
      case 'newstory':
        hide();
        data.main = A.fresh();
        r = null;
        persist();
        begin();
        break;
    }
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-a]');
    if (!b || b.disabled) return;
    action(b.dataset.a).catch((e) => tip(e.message));
  });
  ocean.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0 || el.open) return;
    wake();
    ocean.setPointerCapture(e.pointerId);
    pointer = { x: e.clientX, y: e.clientY, id: e.pointerId };
  };
  ocean.onpointermove = (e) => {
    if (!pointer || e.pointerId !== pointer.id) return;
    const dx = e.clientX - pointer.x,
      dy = e.clientY - pointer.y,
      d = Math.hypot(dx, dy);
    if (!joy && d < 7) return;
    joy = { ...pointer, dx: dx / Math.max(d, 36), dy: dy / Math.max(d, 36) };
    r.wait = 0;
    A.steer(r, joy.dx, joy.dy);
  };
  ocean.onpointerup = (e) => {
    if (!pointer || e.pointerId !== pointer.id) return;
    if (!joy) {
      const p = view.inverse(e.clientX, e.clientY);
      let chosen = p,
        dist = 65;
      for (const o of r.near) {
        if (!A.revealed(r.s, o) || (o.k >= 8 && A.used(r.s, o))) continue;
        const d = A.distance(o, p) - o.radius;
        if (d < dist) {
          chosen = o;
          dist = d;
        }
      }
      navigate(chosen);
    }
    stopInput();
  };
  ocean.onlostpointercapture = stopInput;
  ocean.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      view.zoomBy(Math.exp(-e.deltaY * 0.0015));
    },
    { passive: false },
  );
  const moves = ['w', 's', 'a', 'd', 'arrowleft', 'arrowright', 'arrowup', 'arrowdown'];
  window.onkeydown = (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || el.open) return;
    const k = e.key.toLowerCase();
    if (mode === 'film' && ['escape', 'enter', ' '].includes(k)) {
      e.preventDefault();
      enterSea();
      return;
    }
    if (mode !== 'sea') return;
    if (moves.includes(k)) {
      e.preventDefault();
      keys.add(k);
    } else if (!e.repeat) {
      const cmd = {
        m: 'chart',
        f: 'fleet',
        j: 'journal',
        q: 'quiet',
        shift: 'boost',
        ' ': 'ping',
        g: 'go',
        escape: 'pause',
      }[k];
      if (cmd && !(k === ' ' && e.target.matches('button:focus-visible'))) {
        e.preventDefault();
        action(cmd);
      }
    }
  };
  window.onkeyup = (e) => {
    keys.delete(e.key.toLowerCase());
    if (r && !keys.size && !joy) r.stick = null;
  };
  window.addEventListener('blur', stopInput);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && data) persist();
    sync();
  });
  window.addEventListener('pagehide', () => {
    if (data) persist();
  });
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) sync();
  });
  window.addEventListener('resize', () => {
    if (panel === 'chart') drawChart();
  });
  if (!document.fullscreenEnabled) document.querySelector('.fs').hidden = true;
  title();
  V.ready.then(() => {
    loaded = true;
  });
})();
