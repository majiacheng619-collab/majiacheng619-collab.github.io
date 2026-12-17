'use strict';
(() => {
  const P = Passage,
    view = OceanView.scene($('ocean')),
    surface = $('expedition');
  const ui = { zoom: 1, joy: null, top: 92, bottom: 620, quote: null, flash: 0 };
  let r,
    active = false,
    film = false,
    filmTime = 0,
    filmScene = -1,
    ready = false,
    request = 0,
    then = 0,
    lastSaved = 0,
    lastHUD = 0,
    speechEnd = 0,
    alertEnd = 0,
    promptEnd = 0,
    chapter = -1;
  let pointer = null,
    keys = new Set();
  const rnd = P.random(917);
  const rain = Array.from({ length: 224 }, () => [rnd(), rnd(), rnd()]);
  const sources = OceanView.ready();
  const opening = new Image();
  opening.src = getComputedStyle(document.querySelector('.scene-one>div'))
    .backgroundImage.slice(4, -1)
    .replace(/^["']|["']$/g, '');
  const sceneArt = opening.decode().catch(() => {});
  const set = (id, v) => {
    const el = $(id);
    if (el.textContent !== String(v)) el.textContent = v;
  };
  const collected = () => P.objects.filter((o) => o.type === 'chest' && r.used.has(o.n)).length;
  const mission = () => P.current(r);
  const material = (t) => (t === 'wood' ? '木材' : '零件');
  const needMore = () => P.materials(P.need(r)) && r.p[P.need(r)] < mission().amount;
  const taskName = () => {
    const m = mission();
    if (r.warning?.wave) return r.cool > 0 ? '巨浪来袭，驶离红圈！' : '巨浪来袭，冲刺反击！';
    if (!m) return collected() === 24 ? '已找齐 24 个宝箱，自由探索' : '探索海域，找齐宝箱';
    if (needMore() && !P.materials(m.type))
      return '打捞' + material(P.need(r)) + '，' + (m.type === 'tower' ? '修复灯塔' : '重建浮台');
    return castText(m.label);
  };
  function info() {
    const m = mission(),
      p = r.p;
    if (!m) return [collected() + ' / 24', collected() / 24];
    const item = P.need(r);
    if (P.materials(item) && (P.materials(m.type) || needMore()))
      return [
        material(item) + ' ' + Math.min(m.amount, p[item]) + ' / ' + m.amount,
        Math.min(1, p[item] / m.amount),
      ];
    if (m.type === 'choice') return ['选择改装', 0];
    if (m.type === 'fight' && P.dist(p, m) < 340)
      return ['敌方 ' + Math.ceil(m.amount - p.damage) + ' HP', p.damage / m.amount];
    if (r.work > 0)
      return [(m.type === 'rescue' ? '救援' : '作业') + '中 ' + Math.floor(100 * r.work) + '%', r.work];
    return ['距离 ' + Math.ceil(P.dist(p, m) / 10) + ' m', 0];
  }
  function alertLine(str, forTime = 2.6) {
    set('wMessage', str);
    alertEnd = r.time + forTime;
    $('wMessage').hidden = false;
  }
  function speak(who, words, seconds = 3.3) {
    ui.quote = { who, words: castText(words) };
    speechEnd = r.time + seconds;
  }
  function announce() {
    const m = mission();
    if (m) speak(m.who, m.line, Math.max(3.2, Math.min(5.5, m.line.length * 0.2)));
    else speak(0, '顺着灯光，我们终于回家了。', 3.5);
  }
  function encounter(e) {
    const sound = (f, d = 0.15) => {
      if (s.sound) note(f, d);
    };
    switch (e.type) {
      case 'complete': {
        const m = e.mission;
        const val = { tower: 12, build: 5, fight: 8, return: 30, rescue: 4 }[m.type] || 0;
        T.add(s, [30, 25, 15, val]);
        if (m.type === 'rescue') alertLine(crewName(m.id) + ' 加入救援队');
        else if (m.type === 'tower') alertLine('航灯亮起 · 钻石 +12');
        else if (m.type === 'choice') alertLine('装配完成 · ' + P.choices[m.id][r.p.gears[m.id]][0]);
        else if (m.type === 'build') alertLine(['救助棚落成', '电台接通 · 救援艇下水'][m.id]);
        else if (m.type === 'fight') alertLine('航道安全 · 钻石 +8');
        else alertLine('送回家园　木材 +30　鲜鱼 +25　淡水 +15');
        view.effect(r, e);
        chime();
        update();
        lastSaved = r.time;
        chapter = -1;
        speechEnd = r.time;
        ui.quote = null;
        r.nextLine = r.time + 1.15;
        break;
      }
      case 'collect':
        view.effect(r, { ...e, note: '+' + 3 + ' ' + material(e.item) });
        sound(e.item === 'wood' ? 619 : 790);
        break;
      case 'chest':
        T.add(s, [100, 90, 40, 10]);
        view.effect(r, { ...e, note: '宝箱 +1' });
        update();
        chime();
        alertLine('找到宝箱 ' + collected() + ' / 24　钻石 +10');
        break;
      case 'hurt':
        view.effect(r, { ...e, note: '受击' });
        ui.flash = r.time + 0.3;
        sound(126);
        break;
      case 'shot':
        view.effect(r, e);
        sound(345, 0.09);
        break;
      case 'splash':
      case 'blast':
        if (e.counter) alertLine('迎浪反击！伤害 +9', 1.65);
        view.effect(r, e);
        sound(185);
        break;
      case 'repair':
        alertLine(castText('薄荷修好了船，正在重新集结'));
        break;
      case 'finish':
        r.p.finished = true;
        update();
        go('finale');
        break;
    }
  }
  function chapterUI() {
    chapter = r.p.step;
    const p = r.p,
      m = mission(),
      el = $('seaChoice');
    el.hidden = m?.type !== 'choice';
    if (!el.hidden) {
      el.innerHTML =
        '<b>' +
        m.label +
        '</b><div>' +
        P.choices[m.id]
          .map(
            ([name, desc], i) =>
              '<button data-sea="choose" data-option="' +
              i +
              '">' +
              icon(
                [
                  [6, 7],
                  [14, 5],
                  [3, 4],
                ][m.id][i],
              ) +
              '<span>' +
              name +
              '<small>' +
              desc +
              '</small></span></button>',
          )
          .join('') +
        '</div>';
    }
    $('sailUi').hidden = !el.hidden;
    $('sailor').innerHTML = hero(0);
    set('crewStatus', crewName(0) + ' · ' + (r.companions.length + 1) + ' 人');
    $('goal').textContent = taskName();
    document.body.classList.toggle('deciding', !el.hidden);
    resize();
  }
  function resize() {
    if (!active) return;
    view.resize();
    ui.top = $('oceanProfile').getBoundingClientRect().bottom + 4;
    ui.bottom = ($('seaChoice').hidden ? $('sailUi') : $('seaChoice')).getBoundingClientRect().top;
    if (ui.bottom < 100) ui.bottom = innerHeight - 140;
  }
  function compass() {
    const c = $('smallSea').getContext('2d'),
      p = r.p;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = '#0b799d';
    c.fillRect(0, 0, 210, 210);
    c.lineWidth = 1;
    c.strokeStyle = '#b3f4ff52';
    for (let i = 15; i < 210; i += 36) {
      c.beginPath();
      c.moveTo(i, 0);
      c.lineTo(i, 210);
      c.moveTo(0, i);
      c.lineTo(210, i);
      c.stroke();
    }
    const mark = (x, y, radius, col, edge = false) => {
      let dx = (x - p.x) * 0.059,
        dy = (y - p.y) * 0.059;
      if (edge) {
        const k = Math.max(1, Math.hypot(dx, dy) / 78);
        dx /= k;
        dy /= k;
      }
      c.beginPath();
      c.arc(105 + dx, 105 + dy, radius, 0, Math.PI * 2);
      c.fillStyle = col;
      c.fill();
    };
    P.islands.forEach(([x, y], i) => {
      mark(x, y, 14, '#ffdf8d');
      mark(x, y, 10, i > 6 ? '#b7ddff' : '#50cf85');
    });
    mark(...P.home, 13, '#ffe185');
    const t = r.manual || r.focus;
    if (t && Number.isFinite(t.x)) {
      mark(t.x, t.y, 13, '#ffe9a4', true);
      mark(t.x, t.y, 9, '#ff8a26', true);
    }
    mark(p.x, p.y, 11, '#17476b');
    mark(p.x, p.y, 8, 'white');
    c.font = 'bold 23px sans-serif';
    c.textAlign = 'center';
    c.fillStyle = 'white';
    c.fillText('N', 105, 30);
  }
  function hud() {
    const p = r.p,
      m = mission();
    if (chapter !== p.step) chapterUI();
    if (ui.quote && r.time > speechEnd) ui.quote = null;
    if (r.nextLine && r.time > r.nextLine) {
      r.nextLine = 0;
      announce();
    }
    $('wMessage').hidden = alertEnd <= r.time;
    $('pilotTip').hidden = promptEnd <= r.time || ui.joy != null;
    set('area', r.region ? T.stages[r.region - 1] : '归潮港');
    set('wTimber', p.wood);
    set('wIron', p.iron);
    $('life').style.width = p.hp + '%';
    const [stat, frac] = info();
    const num = String(p.step + 1).padStart(2, '0');
    set(
      'episode',
      m
        ? P.chapters[m.ch] + '　' + num + ' / ' + P.stages.length + '　·　' + stat
        : '自由远洋　' + stat,
    );
    set('goal', taskName());
    $('routeBar').firstElementChild.style.width = 100 * frac + '%';
    $('helm').classList.toggle('sailing', p.auto);
    $('helm').setAttribute('aria-pressed', String(p.auto));
    set('helmText', p.auto ? '领航中' : '自动领航');
    $('boost').disabled = r.cool > 0;
    const counter = r.warning && P.dist(p, r.warning) < r.warning.rad;
    $('boost').classList.toggle('counter', !!counter && r.cool <= 0);
    $('boost').querySelector('b').textContent =
      r.cool > 0 ? Math.ceil(r.cool) + ' 秒' : counter ? '反击' : '冲刺';
    compass();
  }
  function shipping(aboard, play = false) {
    if (s.fight) aboard = false;
    active = aboard;
    r.p.aboard = aboard;
    film = aboard && (play || !r.p.intro);
    filmTime = 0;
    filmScene = -1;
    document.body.classList.toggle('on-sea', aboard);
    document.body.classList.toggle('watching', film);
    surface.inert = !aboard;
    $('harbor').inert = aboard;
    $('prologue').hidden = !film;
    $('seaControls').inert = film;
    if (film) {
      document.querySelector('.scene-two p').innerHTML =
        '“听见了吗？红旗下还有人！”<br>' + crewName(0) + '从浪里捞起了电台。';
      filmDraw(0);
    }
    if (active) {
      chapter = -1;
      lastHUD = -1;
      resize();
      if (!film) {
        hud();
        view.draw(r, ui, 0);
        if (!r.p.step) {
          r.delay = 3.9;
          announce();
        }
      }
    } else {
      camera();
      renderHud();
      document.body.classList.remove('deciding');
    }
    document.dispatchEvent(new Event('seaswitch'));
    save();
    sync();
  }
  function endFilm() {
    if (!film) return;
    r.p.intro = true;
    shipping(true);
    if (!r.p.step) {
      r.delay = 4;
      promptEnd = r.time + 5.8;
      speak(0, '栗子！抓紧，我来拉你！', 4.8);
    } else announce();
    if (s.sound) chime();
  }
  function filmDraw(dt) {
    const duration = 3.85;
    filmTime += dt;
    if (filmTime >= duration * 3) {
      endFilm();
      return;
    }
    const n = Math.floor(filmTime / duration);
    if (n !== filmScene) {
      filmScene = n;
      $('prologue').dataset.frame = n;
      document.querySelectorAll('#panels .cell').forEach((el, i) => {
        el.classList.toggle('lit', n === i);
        el.classList.toggle('past', n > i);
      });
      if (s.sound) note([125, 554, 660][n], 0.6);
    }
    Array.from($('advance').children).forEach((el, i) => {
      el.style.setProperty('--prog', P.clamp(filmTime / duration - i, 0, 1) * 100 + '%');
    });
    const canvas = $('squall');
    if (canvas.width !== innerWidth || canvas.height !== innerHeight) {
      canvas.width = innerWidth;
      canvas.height = innerHeight;
    }
    const c = canvas.getContext('2d'),
      w = canvas.width,
      h = canvas.height;
    c.clearRect(0, 0, w, h);
    if (reduced.matches) return;
    const phase = filmTime % duration;
    const portrait = innerHeight / innerWidth > 1.11;
    if (portrait) {
      c.save();
      c.beginPath();
      c.rect(0, (n * h) / 3, w, h / 3);
      c.clip();
    }
    if (n < 2) {
      c.beginPath();
      for (const [a, b, k] of rain) {
        const x = (a * w + 2 * w - ((filmTime * 260) % w)) % w,
          y = (b * h + filmTime * (530 + k * 120)) % h;
        c.moveTo(x, y);
        c.lineTo(x - 5 - 8 * k, y + 13 + 16 * k);
      }
      c.strokeStyle = '#e0fdff68';
      c.lineWidth = 1.1;
      c.stroke();
      if (!n && phase > 0.94 && phase < 1.32) {
        c.globalAlpha = 0.22 * Math.pow(Math.sin((phase - 0.94) * 17), 2);
        c.fillStyle = '#bdd4ff';
        c.fillRect(0, 0, w, h);
        c.globalAlpha = 1;
      }
    } else {
      for (const [a, b, k] of rain.slice(0, 32)) {
        const x = (a * w + phase * 8) % w,
          y = h * (portrait ? 0.89 : 0.64) + h * 0.19 * b;
        c.globalAlpha = Math.max(0, Math.sin(k * 30 + phase * 2));
        c.fillStyle = '#fffee7';
        c.fillRect(x, y, 4 + 9 * k, 1.5);
      }
      c.globalAlpha = 1;
    }
    if (portrait) c.restore();
  }
  function frame(ts) {
    request = 0;
    if (!active || document.hidden || panel.open || !ready) return;
    const dt = then ? Math.max(0, Math.min(0.26, (ts - then) / 1000)) : 0;
    then = ts;
    if (film) filmDraw(dt);
    else {
      if (keys.size) {
        let x =
          Number(keys.has('d') || keys.has('arrowright')) -
          Number(keys.has('a') || keys.has('arrowleft'));
        let y =
          Number(keys.has('s') || keys.has('arrowdown')) - Number(keys.has('w') || keys.has('arrowup'));
        const div = Math.max(1, Math.hypot(x, y));
        r.stick = { x: x / div, y: y / div };
      }
      let left = dt;
      while (left > 0) {
        P.tick(r, Math.min(left, 0.04));
        left -= 0.04;
      }
      for (const e of r.events.splice(0)) encounter(e);
      if (lastHUD < 0 || r.time > lastHUD + 0.093 || r.p.step !== chapter) {
        hud();
        lastHUD = r.time;
      }
      view.draw(r, ui, dt);
      if (r.time >= lastSaved + 1.4) {
        save();
        lastSaved = r.time;
      }
    }
    if (!request && active && !panel.open && !document.hidden) request = requestAnimationFrame(frame);
  }
  function cancelMotion() {
    keys.clear();
    pointer = null;
    ui.joy = null;
    r.stick = null;
  }
  function sync() {
    if (request) cancelAnimationFrame(request);
    request = then = 0;
    cancelMotion();
    if (!active || document.hidden || panel.open) {
      save();
      return;
    }
    if (ready) request = requestAnimationFrame(frame);
    if (!film) {
      resize();
      hud();
    }
  }
  function start() {
    r = P.create(s.passage);
    s.passage = r.p;
    lastSaved = alertEnd = promptEnd = speechEnd = 0;
    ui.quote = null;
    view.reset();
    ui.zoom = 1;
    shipping(r.p.aboard);
    if (r.p.step > 0 && !film && active) announce();
  }
  const action = (val, name, cls = 'aqua') =>
    '<button data-sea="' + val + '" class="' + cls + '">' + name + '</button>';
  pages.atlas = () => [
    '鲸歌海域 · 世界海图',
    '<div class="atlas-lens"><canvas id="largeSea" width="1440" height="1040" aria-label="点海图设置航点"></canvas></div>' +
      '<div class="map-legend"><span>● 我的位置</span><span>◎ 航点</span><span>宝箱 ' +
      collected() +
      ' / 24</span></div>' +
      '<p>轻触海图任意位置即可航行，沿途自动打捞。浅色区域是已经探索过的海面。</p>' +
      actions(
        action('follow', mission() ? '跟随主线' : '领航寻宝'),
        action('base', '驶向浮台', 'light'),
      ),
  ];
  pages.journal = () => {
    const m = mission(),
      p = r.p;
    let cards = '';
    P.chapters.forEach((name, ch) => {
      const list = P.stages.filter((q) => q.ch === ch);
      const done = list.filter((q) => P.stages.indexOf(q) < p.step).length;
      cards +=
        '<details class="chapter-quests" ' +
        (ch === m?.ch ? 'open' : '') +
        '><summary>' +
        name +
        '　' +
        done +
        ' / ' +
        list.length +
        '</summary>' +
        list
          .map((q) => {
            const id = P.stages.indexOf(q);
            return (
              '<div class="' +
              (id === p.step ? 'now' : id < p.step ? 'passed' : '') +
              '">' +
              (id < p.step ? '✓ ' : id === p.step ? '▶ ' : String(id + 1) + '　') +
              castText(q.label) +
              '</div>'
            );
          })
          .join('') +
        '</details>';
    });
    return [
      '航海日志',
      '<div class="fleet">' +
        [0, ...r.companions.map((a) => a.id)].map((id) => hero(id)).join('') +
        '</div>' +
        '<p>' +
        p.step +
        ' / ' +
        P.stages.length +
        ' 项任务　·　' +
        P.towerSteps.filter((t) => p.step > t).length +
        ' / 4 座灯塔　·　宝箱 ' +
        collected() +
        ' / 24</p>' +
        (p.gears.some((id) => id >= 0)
          ? card(
              p.gears
                .map((g, i) => (g < 0 ? '' : P.choices[i][g][0]))
                .filter(Boolean)
                .join(' · '),
            )
          : '') +
        '<p>拖动或按方向键掌舵，靠近目标即可互动。跟随领航时按空格也能冲刺。在敌人的红圈内冲刺可以反击。每完成一项任务，家园收到 30 木材、25 鲜鱼、15 淡水。</p>' +
        actions(action('follow', m ? '跟随主线' : '领航寻宝'), action('atlas', '查看全图', 'light')) +
        cards,
    ];
  };
  pages.finale = () => [
    '终章 · 灯火归港',
    '<div class="ending-picture"></div><h2>“这一次，换我们为别人留灯。”</h2>' +
      '<p>六位伙伴回到了归潮港。电台又响起陌生的呼号，海上的旅程还在继续。</p>' +
      '<div class="fleet">' +
      T.crew.map((_, i) => hero(i)).join('') +
      '</div>' +
      '<p>35 项任务完成 · 4 座灯塔重燃 · 宝箱 ' +
      collected() +
      ' / 24</p>' +
      actions(action('atlas', '寻宝航行'), action('home', '回家园', 'gold')),
  ];
  function atlas() {
    go('atlas');
    const chart = $('largeSea');
    OceanView.chart(chart, r);
    chart.addEventListener('click', (e) => {
      const b = chart.getBoundingClientRect();
      P.moveTo(
        r,
        ((e.clientX - b.left) / b.width) * P.width,
        ((e.clientY - b.top) / b.height) * P.height,
      );
      closePanel();
      alertLine('已设置航点，拖动可接管');
      save();
    });
  }
  function boost() {
    if (P.dash(r)) {
      if (s.sound) note(475, 0.22);
      hud();
    }
  }
  function steer(on) {
    P.guide(r, on);
    if (on && mission()?.type === 'choice') alertLine('先选好本次改装');
    else
      alertLine(
        on ? (mission() ? '自动领航已开启' : '正在寻找未开启的宝箱') : '自由掌舵 · 拖动海面移动',
        1.6,
      );
    hud();
    save();
  }
  document.addEventListener('click', (e) => {
    const button = e.target.closest('[data-sea]');
    if (!button || button.disabled || s.fight) return;
    const cmd = button.dataset.sea;
    wake();
    if (s.sound) note(670, 0.1);
    switch (cmd) {
      case 'skip':
        endFilm();
        break;
      case 'resume':
        shipping(true);
        break;
      case 'home':
        if (panel.open) closePanel();
        shipping(false);
        toast('点「远洋」继续主线');
        break;
      case 'journal':
        go('journal');
        break;
      case 'config':
        go('settings');
        break;
      case 'modes':
        go('modes');
        break;
      case 'atlas':
        atlas();
        break;
      case 'base':
        closePanel();
        P.moveTo(r, ...P.home);
        alertLine('正在驶向浮台');
        break;
      case 'near':
      case 'far':
        ui.zoom = P.clamp(ui.zoom + (cmd === 'near' ? 0.2 : -0.2), 0.56, 1.8);
        break;
      case 'choose':
        if (P.choose(r, Number(button.dataset.option))) {
          r.events.splice(0).forEach(encounter);
          hud();
        }
        break;
      case 'guide':
        steer(!r.p.auto);
        break;
      case 'follow':
        closePanel();
        steer(true);
        break;
      case 'dash':
        boost();
        break;
    }
  });
  const canvas = $('ocean');
  canvas.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || film || e.button !== 0 || panel.open) return;
    canvas.setPointerCapture(e.pointerId);
    wake();
    pointer = { x: e.clientX, y: e.clientY, n: e.pointerId };
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!pointer || e.pointerId !== pointer.n) return;
    const x = e.clientX - pointer.x,
      y = e.clientY - pointer.y,
      length = Math.hypot(x, y);
    if (!ui.joy && length < 7) return;
    const div = Math.max(38, length),
      vx = x / div,
      vy = y / div;
    if (!ui.joy) {
      P.guide(r, false);
      promptEnd = 0;
    }
    ui.joy = { ...pointer, vx, vy };
    r.stick = { x: vx, y: vy };
  });
  canvas.addEventListener('pointerup', (e) => {
    if (!pointer || e.pointerId !== pointer.n) return;
    if (!ui.joy) P.moveTo(r, ...view.inverse(e.clientX, e.clientY));
    cancelMotion();
    hud();
  });
  canvas.addEventListener('lostpointercapture', cancelMotion);
  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      ui.zoom = P.clamp(ui.zoom - e.deltaY * 0.001, 0.56, 1.8);
    },
    { passive: false },
  );
  const moves = ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'];
  window.addEventListener('keydown', (e) => {
    if (!active || panel.open || e.metaKey || e.ctrlKey || e.altKey) return;
    if (film) {
      if (['Escape', 'Enter', ' '].includes(e.key)) {
        e.preventDefault();
        endFilm();
      }
      return;
    }
    const k = e.key.toLowerCase();
    if (moves.includes(k)) {
      e.preventDefault();
      P.guide(r, false);
      keys.add(k);
    } else if (!e.repeat) {
      if (k === 'g') steer(!r.p.auto);
      if (k === 'm') atlas();
      if (k === ' ' && !e.target.closest('button')) {
        e.preventDefault();
        boost();
      }
    }
  });
  window.addEventListener('keyup', (e) => {
    keys.delete(e.key.toLowerCase());
    if (!keys.size && !ui.joy) r.stick = null;
  });
  window.addEventListener('blur', cancelMotion);
  window.addEventListener('resize', resize);
  window.addEventListener('pagehide', save);
  document.addEventListener('visibilitychange', sync);
  new MutationObserver(sync).observe(panel, { attributes: true, attributeFilter: ['open'] });
  window.addEventListener('voyageimport', start);
  window.addEventListener('replaystory', () => shipping(true, true));
  start();
  Promise.all([sources, sceneArt]).then(() => {
    ready = true;
    sync();
  });
})();
