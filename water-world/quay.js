'use strict';
// A 1:25 plan of the dock. The same blocks define bullet cover, movement, floor plan and light.
const Quay = (() => {
  const S = Shore,
    F = Frontier,
    A = Raid,
    tau = Math.PI * 2,
    hot = '#ffaf55',
    ice = '#a0f3fa',
    green = '#76ffbf';
  const rgb = ['#846347', '#567282', '#987854', '#925543', '#6d8383', '#466775', '#748f81', '#537d86'];
  function rect(c, x, y, w, h, color) {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }
  function dot(c, x, y, r, col) {
    c.beginPath();
    c.arc(x, y, r, 0, tau);
    c.fillStyle = col;
    c.fill();
  }
  function trace(c, pts, col, w = 1) {
    c.beginPath();
    for (const [x, y] of pts) c.lineTo(x, y);
    c.strokeStyle = col;
    c.lineWidth = w;
    c.stroke();
  }
  function word(c, text, x, y, size, col, align = 'center') {
    c.font = 'bold ' + size + 'px "Noto Sans CJK SC",sans-serif';
    c.textAlign = align;
    c.fillStyle = col;
    c.fillText(text, x, y);
  }
  function light(c, x, y, r, col) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, col);
    g.addColorStop(1, 'transparent');
    c.save();
    c.globalCompositeOperation = 'lighter';
    rect(c, x - r, y - r, r * 2, r * 2, g);
    c.restore();
  }
  function stripe(c, x, y, w) {
    rect(c, x, y, w, 10, '#162327');
    for (let i = x; i < x + w - 8; i += 17)
      trace(
        c,
        [
          [i, y + 10],
          [i + 8, y],
        ],
        '#d99937',
        6,
      );
  }
  function panel(c, x, y, w, h, tone) {
    rect(c, x + 4, y + 9, w, h, '#08121588');
    rect(c, x, y, w, h, '#111d22');
    rect(c, x + 2, y + 2, w - 4, h - 6, tone);
    rect(c, x + 2, y + 2, w - 4, 2, '#e9eee480');
    rect(c, x + 3, y + 4, 2, h - 10, '#eff8ff44');
    rect(c, x + w - 6, y + 4, 4, h - 9, '#03090f4a');
    rect(c, x + 3, y + h - 9, w - 5, 4, '#03090f70');
    for (const a of [x + 7, x + w - 9]) for (const b of [y + 8, y + h - 13]) dot(c, a, b, 1.5, '#06171aaa');
  }
  function container(c, x, y, w, h, col) {
    panel(c, x, y, w, h, col);
    for (let i = x + 8; i < x + w - 8; i += 8) {
      rect(c, i, y + 7, 4, h - 20, '#000c1544');
      rect(c, i + 4, y + 7, 1, h - 20, '#fff5df6b');
    }
    for (const j of [6, w - 12]) rect(c, x + j, y + 5, 4, h - 13, '#26323bc9');
    rect(c, x + 12, y + 11, 19, 9, '#c6bba0aa');
    rect(c, x + 14, y + 13, 10, 2, '#323c43');
  }
  function drum(c, x, y, r, n) {
    dot(c, x + 4, y + 6, r + 1, '#0e1d23');
    dot(c, x, y, r, '#101d20');
    dot(c, x, y, r - 2, '#c7cdc4');
    dot(c, x + 1, y + 1, r - 4, n % 2 ? '#7a4935' : '#324c59');
    dot(c, x - r * 0.55, y, 2, '#0c171a');
    dot(c, x + r * 0.45, y - 3, 3.1, '#d3b98a');
  }
  function build(l) {
    const cv = document.createElement('canvas');
    cv.width = 1440;
    cv.height = 1320;
    const c = cv.getContext('2d'),
      rnd = A.random(l.seed),
      tone = rgb[l.kind];
    c.save();
    c.beginPath();
    c.rect(49, 46, 1340, 1200);
    c.clip();
    rect(c, 45, 42, 1350, 1210, '#45545a');
    for (let j = 0; j < 16; j++)
      for (let i = 0; i < 18; i++) {
        const x = 44 + i * 80,
          y = 40 + j * 80;
        rect(c, x + 1, y + 1, 78, 78, 'hsl(' + (193 + rnd() * 22) + ',9%,' + (39 + rnd() * 9) + '%)');
        rect(c, x + 2, y + 1, 78, 1, '#d8e5e63b');
        rect(c, x, y, 1, 80, '#0a131929');
        if (rnd() < 0.3)
          for (const dx of [6, 74]) for (const dy of [5, 73]) dot(c, x + dx, y + dy, 1.4, '#0a13196b');
        if (rnd() < 0.12)
          trace(
            c,
            [
              [x, y + 27],
              [x + 14, y + 41],
              [x + 21, y + 37],
              [x + 28, y + 52],
              [x + 42, y + 63],
            ],
            '#0b141a45',
            1.5,
          );
      }
    rect(c, 75, 71, 1290, 802, tone + '33');
    for (let i = 0; i < 170; i++) {
      const x = rnd() * 1440,
        y = rnd() * 1250;
      for (let j = 0; j < 21; j++) dot(c, x + rnd() * 35, y + rnd() * 18, 1 + rnd() * 16, '#03101c08');
    }
    for (let i = 0; i < 75; i++) {
      const x = rnd() * 1440,
        y = rnd() * 1250;
      c.save();
      c.translate(x, y);
      c.rotate(rnd() * tau);
      rect(c, 0, 0, 7, 8, '#d0c3a077');
      rect(c, 10, 7, 6, 11, '#acb19c55');
      c.restore();
    }
    for (const x of [615, 819]) {
      rect(c, x, 86, 4, 1115, '#ebdcb581');
      for (let i = 100; i < 1180; i += 33) rect(c, x - 4, i, 12, 16, '#efc17d59');
    }
    for (let i = 0; i < 6; i++) {
      const y = 198 + 173 * i;
      trace(
        c,
        [
          [691, y + 15],
          [720, y],
          [749, y + 15],
        ],
        '#e2dfc657',
        9,
      );
    }
    for (const x of [110, 1090]) {
      for (let y = 100; y < 1170; y += 220) {
        rect(c, x, y, 236, 3, '#e6ad6278');
        rect(c, x, y + 3, 3, 52, '#e6ad6278');
        rect(c, x + 235, y, 3, 52, '#e6ad6278');
      }
    }
    for (let i = 0; i < 2; i++) {
      const x = i ? 1335 : 88;
      for (let j = 0; j < 3; j++) {
        rect(c, x + j * 6, 80, 6, 1122, '#182126');
        rect(c, x + j * 6, 80, 4, 1122, j === 1 ? '#a3542e' : '#536267');
        rect(c, x + j * 6, 80, 1, 1122, '#fbedd68a');
      }
      for (let j = 106; j < 1200; j += 64) rect(c, x - 2, j, 22, 4, '#162124');
    }
    const bx = l.flip ? 241 : 1189;
    trace(
      c,
      [
        [l.lever.x, l.lever.y],
        [l.lever.x, 839],
        [bx, 839],
        [bx, 779],
      ],
      '#0f1b22ac',
      6,
    );
    trace(
      c,
      [
        [l.lever.x, l.lever.y],
        [l.lever.x, 839],
        [bx, 839],
        [bx, 779],
      ],
      '#e3ae60ad',
      2.5,
    );
    word(c, '0' + (l.kind + 1), 1105, 1010, 86, '#d2d9c243');
    word(c, 'PIER    ' + String((l.seed % 90) + 10), 341, 1169, 35, '#f0eddd61');
    word(c, l.lower ? S.belowName(l) : S.themes[l.kind][0], 718, 464, 27, '#f2ead680');
    word(c, 'V A U L T', bx, 300, 25, '#fbe1b98a');
    word(c, l.lower ? 'CONTROL' : 'POWER', l.lever.x + 16, 743, 19, '#ffde919a');
    for (const b of l.blocks) {
      const { x, y, w, h, k } = b;
      if (k === 5) continue;
      c.save();
      c.shadowColor = '#001016d1';
      c.shadowBlur = 17;
      c.shadowOffsetY = 12;
      c.shadowOffsetX = 4;
      rect(c, x, y, w, h, '#182830');
      c.restore();
      if (!k) {
        panel(c, x, y, w, h, '#49565b');
        const v = h > w,
          span = v ? h : w;
        for (let n = 12; n < span - 10; n += 39) {
          if (v) rect(c, x + 3, y + n, w - 6, 2, '#192a33');
          else rect(c, x + n, y + 3, 2, h - 6, '#192a33');
        }
        if (v) {
          rect(c, x + 7, y + 4, 2, h - 10, '#bab9ab97');
          rect(c, x + w - 9, y + 4, 2, h - 11, '#0c161a');
        } else {
          rect(c, x + 6, y + 6, w - 12, 2, '#adbfc282');
          stripe(c, x + 4, y + h - 11, Math.min(w - 8, 60));
          stripe(c, x + w - 62, y + h - 11, 58);
        }
      } else if (k === 1) container(c, x, y, w, h, rnd() > 0.4 ? tone : '#8e5539');
      else {
        panel(c, x, y, w, h, '#6a5941');
        for (let i = 0; i < 2; i++)
          for (let j = 0; j < 2; j++)
            drum(c, x + w * (0.25 + i * 0.5), y + h * (0.25 + j * 0.5), Math.min(w, h) * 0.24, i + j);
      }
    }
    for (let i = 0; i < 64000; i++) {
      const x = rnd() * 1440,
        y = rnd() * 1250;
      rect(c, x, y, 0.5 + rnd() * 2, 1 + rnd() * 2, rnd() < 0.4 ? '#cedbd421' : '#0812192e');
    }
    c.restore();
    return cv;
  }
  function soldier(c, o, player, moving, weapon) {
    c.save();
    c.translate(o.x, o.y);
    c.rotate(o.dir);
    const armor = player ? '#354c46' : '#643f33',
      suit = player ? '#798871' : '#aa7152',
      tape = player ? '#a4ffef' : '#ff9458',
      pace = moving ? Math.sin(o.walk) * 10 : 0;
    dot(c, 0, 4, 23, '#030f179c');
    for (let i of [-1, 1]) {
      const x = -6 + pace * i,
        y = i * 9;
      rect(c, x - 9, y - 5, 21, 10, '#161b19');
      rect(c, x - 5, y - 4, 14, 7, '#3c4842');
      rect(c, x + 5, y - 3, 5, 6, '#202a27');
      dot(c, 0, i * 14, 10, '#151e1e');
      dot(c, 1, i * 14, 8, suit);
      trace(
        c,
        [
          [3, i * 14],
          [11, i * 15],
          [i > 0 ? 14 : 25, 6],
        ],
        '#212c28',
        11,
      );
      trace(
        c,
        [
          [3, i * 14],
          [11, i * 15],
          [i > 0 ? 14 : 25, 6],
        ],
        suit,
        8,
      );
      rect(c, -3, i * 16 - 2, 7, 4, tape);
    }
    panel(c, -15, -14, 27, 32, armor);
    panel(c, -21, -11, 12, 26, '#4d5b45');
    for (let i = 0; i < 3; i++) rect(c, -19, -8 + i * 6, 7, 3, '#141c17');
    const len = weapon ? (weapon === 4 ? 46 : 37) : 24;
    rect(c, 5, 3, len, 6, '#101514');
    rect(c, 11, 4, len - 6, 2, '#8b9489');
    rect(c, len + 4, 2, 6, 8, '#141c1d');
    rect(c, 14, 1, 7, 9, '#202729');
    rect(c, 16, 2, 4, 2, '#cfcbc0');
    dot(c, 0, 0, 13, '#182421');
    dot(c, 2, -1, 10, suit);
    dot(c, 0, -2, 8, armor);
    rect(c, 7, -8, 6, 15, '#102229');
    rect(c, 11, -7, 2, 8, '#79bec7');
    rect(c, -5, -11, 5, 21, '#222e2b');
    rect(c, -5, -6, 4, 8, tape);
    if (o.hit > 0) dot(c, 0, 0, 19, '#ff592670');
    c.restore();
  }
  function plan(canvas, r, mini = false) {
    const c = canvas.getContext('2d'),
      w = canvas.width,
      l = S.scene(r);
    c.save();
    c.scale(w / 1600, w / 1600);
    c.translate(80, 147);
    rect(c, -80, -147, 1600, 1600, '#051d27');
    rect(c, 50, 48, 1340, 1200, '#253b41');
    for (const b of l.blocks)
      if (S.solid(l, b)) rect(c, b.x, b.y, b.w, b.h, b.k === 5 ? hot : b.k ? '#506269' : '#92a7a6');
    for (const v of l.cases)
      if (v.items.length) {
        rect(c, v.x - 21, v.y - 21, 42, 42, ice);
        if (!mini) word(c, v.name, v.x, v.y - 40, 25, ice);
      }
    for (const g of l.guards) if (g.hp > 0) dot(c, g.x, g.y, mini ? 38 : 21, '#ff7161');
    for (const [o, color, name] of [
      [l.lever, hot, l.power ? '已启动' : l.lever.name],
      [l.lift, ice, l.lower ? '返回上层' : '货梯'],
      ...(l.lower
        ? []
        : [
            [S.mast, l.secured ? green : hot, '电台'],
            [S.boat, green, '登船'],
          ]),
    ]) {
      dot(c, o.x, o.y, mini ? 39 : 22, color);
      if (!mini) word(c, name, o.x, o.y + 58, 30, color);
    }
    c.translate(r.marine.x, r.marine.y);
    c.rotate(r.marine.dir);
    dot(c, 0, 0, mini ? 39 : 25, '#fff');
    trace(
      c,
      [
        [0, -22],
        [62, 0],
        [0, 22],
      ],
      '#fff',
      13,
    );
    c.restore();
  }
  function draw(c, r, camera, art) {
    const { x: left, y: top, w, h, u, t } = camera,
      l = S.scene(r),
      m = r.marine;
    if (!l.floor) Object.defineProperty(l, 'floor', { value: build(l), configurable: true });
    c.drawImage(l.floor, 0, 0);
    if (!l.lower) {
      art.ship(c, r.ship, 720, 1387, -Math.PI / 2, 281, t, 0);
      for (let y = 1220; y < 1320; y += 10) {
        rect(c, 650, y, 140, 10, '#322e2a');
        rect(c, 650, y, 140, 8, '#936e45');
      }
      stripe(c, 643, 1220, 154);
    } else {
      const k = l.kind % 3;
      rect(c, 76, 70, 1288, 1152, ['#004d7155', '#513b7038', '#74462544'][k]);
      if (!l.power)
        for (const o of l.hazards) {
          const at = S.pulse(o, r),
            warning = at > 2;
          const color = warning ? '#ff663a' : ['#53ccff', '#ddb2ff', '#abc981'][k];
          dot(c, o.x, o.y, 76, color + (at > 3 ? '7d' : '30'));
          c.beginPath();
          c.arc(o.x, o.y, 76, -Math.PI / 2, -Math.PI / 2 + Math.min(1, at / 3) * tau);
          c.strokeStyle = color;
          c.lineWidth = 4;
          c.stroke();
          for (let j = 0; j < 13; j++) {
            const a = j * 2.42 + t * 0.8,
              d = 13 + 4 * j;
            dot(c, o.x + Math.cos(a) * d, o.y + Math.sin(a) * d, 1 + ((at + j * 0.74) % 5), color + '67');
          }
        }
    }
    panel(c, l.lift.x - 35, l.lift.y - 27, 70, 54, '#244a52');
    stripe(c, l.lift.x - 32, l.lift.y + 14, 64);
    word(c, l.lower ? '▲' : '▼', l.lift.x, l.lift.y + 5, 25, ice);

    const gate = l.blocks.find((b) => b.k === 5);
    if (!l.power) {
      panel(c, gate.x, gate.y, gate.w, gate.h, '#6e4934');
      for (let y = gate.y + 7; y < gate.y + gate.h - 8; y += 12)
        rect(c, gate.x + 2, y, gate.w - 5, 5, '#c49650');
      light(c, gate.x + gate.w / 2, gate.y + gate.h / 2, 59, '#fd300c8b');
    }
    for (const [o, k] of [[l.lever, l.power], ...(l.lower ? [] : [[S.mast, l.secured]])]) {
      panel(c, o.x - 28, o.y - 25, 56, 49, '#1f353d');
      rect(c, o.x - 20, o.y - 18, 28, 13, k ? green : hot);
      for (let i = 0; i < 4; i++) rect(c, o.x - 18 + i * 9, o.y + 2, 6, 8, '#83948b');
      light(c, o.x, o.y, 83, k ? '#1de68561' : '#f89a3559');
    }
    const nearby = S.near(r);
    for (const o of l.cases) {
      if (!o.items.length) {
        rect(c, o.x - 19, o.y - 12, 38, 24, '#12202988');
        continue;
      }
      const corpse = o.name.includes('背囊');
      if (corpse) {
        dot(c, o.x, o.y, 24, '#120f0c55');
        rect(c, o.x - 36, o.y - 5, 43, 8, '#141a18');
        rect(c, o.x - 25, o.y - 9, 12, 8, '#1d2522');
      }
      const col = corpse ? '#725642' : o.name === '保险柜' ? '#85643a' : '#365f64';
      panel(c, o.x - 24, o.y - 16, 48, 36, col);
      for (let i of [-15, 12]) rect(c, o.x + i, o.y - 16, 4, 30, '#162325');
      rect(c, o.x - 7, o.y - 6, 14, 5, corpse ? hot : ice);
      if (o === nearby) {
        c.strokeStyle = ice;
        c.lineWidth = 2;
        c.strokeRect(o.x - 30, o.y - 21, 60, 45);
      }
    }
    rect(c, left, top, w, h, l.power ? '#06162236' : '#03131fa1');
    for (const b of l.blocks)
      if (!b.k && b.w >= 120) {
        const x = b.x + b.w * 0.5,
          y = b.y + b.h - 4;
        light(c, x, y + 36, l.power ? 214 : 172, l.kind === 3 ? '#fc864241' : '#b0ecff33');
        rect(c, x - 22, y, 44, 4, '#cef6fb');
        light(c, x, y, 41, '#9ceaff6d');
      }
    for (const x of [617, 820]) {
      light(c, x, 1216, 123, '#ff973040');
      dot(c, x, 1217, 5, '#ffd991');
    }
    // Clip the torch cone to the same cover as projectiles.
    c.save();
    c.beginPath();
    c.moveTo(m.x, m.y);
    for (let j = -36; j <= 36; j++) {
      const a = m.dir + j * 0.019,
        dx = Math.cos(a),
        dy = Math.sin(a),
        d = S.cut(l, m, dx, dy, 514);
      c.lineTo(m.x + d * dx, m.y + d * dy);
    }
    c.clip();
    light(c, m.x, m.y, 515, '#fbeed969');
    c.restore();
    light(c, m.x, m.y, r.lamp ? 390 : 204, r.lamp ? '#bbeaff54' : '#bbeaff2a');
    const caption = (str, o, color) => {
      const x = o.x,
        y = o.y - 32 - 8 / u;
      c.save();
      c.font = 'bold ' + 12 / u + 'px sans-serif';
      const width = c.measureText(str).width + 16 / u;
      rect(c, x - width / 2, y - 14 / u, width, 21 / u, '#061922cf');
      word(c, str, x, y + 1 / u, 12 / u, color);
      c.restore();
    };
    for (const o of [...l.cases, l.lever, l.lift, ...(l.lower ? [] : [S.boat, S.mast])]) {
      if (o.items && !o.items.length) continue;
      const use = o === l.lever ? l.power : o === S.mast ? l.secured : false;
      const color = o === S.boat || use ? green : o.items ? ice : hot;
      const d = A.distance(o, m);
      if ((o === S.boat || o === l.lift) && d < 104) continue;
      if (d < 262 || !o.items)
        caption(
          o === l.lever && l.power
            ? l.lower
              ? '已关闭'
              : '已通电'
            : o === S.mast && use
              ? '已接管'
              : o === S.boat
                ? '返回船上'
                : o.name,
          o,
          color,
        );
      else dot(c, o.x, o.y, 4 / u, color);
    }
    for (const g of l.guards) {
      if (g.hp <= 0 || S.obstructed(l, g, m)) continue;
      if (g.warn) {
        const dx = Math.cos(g.aim),
          dy = Math.sin(g.aim),
          d = S.cut(l, g, dx, dy, 540);
        trace(
          c,
          [
            [g.x, g.y],
            [g.x + dx * d, g.y + dy * d],
          ],
          '#ff6344bf',
          2 / u,
        );
      }
      soldier(c, g, false, !!g.walk, g.gun - 22);
      const a = g.x - 23 / u,
        b = g.y - 26 - 14 / u;
      rect(c, a, b, 46 / u, 4 / u, '#1b2022');
      rect(c, a, b, ((46 / u) * g.hp) / g.max, 4 / u, '#ff7256');
      word(c, g.stun ? '震晕' : ['巡守', '班长', '狙击手'][g.k], g.x, b - 6 / u, 12 / u, '#ffba98');
    }
    soldier(c, m, true, m.v > 0, m.weapon);
    for (const q of l.trails) {
      c.save();
      c.globalAlpha = Math.min(q.ttl * 12, 1);
      trace(
        c,
        [
          [q.x + (q.b - q.x) * 0.085, q.y + (q.c - q.y) * 0.085],
          [q.b, q.c],
        ],
        q.enemy ? '#ff6b45' : '#ffdf9b',
        1.7 / u,
      );
      light(c, q.b, q.c, 26, '#ff954bb0');
      const a = Math.atan2(q.c - q.y, q.b - q.x);
      light(c, q.x + Math.cos(a) * 37, q.y + Math.sin(a) * 37, 56, '#ffbd60c7');
      c.restore();
    }
    if (m.hit > 0) rect(c, left, top, w, h, 'rgba(209,44,11,' + m.hit * 0.58 + ')');
    if (m.burst > 0) rect(c, left, top, w, h, 'rgba(212,243,244,' + m.burst * 2 + ')');
  }
  return { draw, plan, container, panel, word, light, rect, trace, dot };
})();
