/* Isometric sea renderer. The simulation owns world positions and collisions. */
'use strict';
const OceanView = (() => {
  const P = Passage,
    pi = Math.PI,
    tau = pi * 2;
  const spriteGrid = {
    coast: [4, 3],
    isles: [4, 3],
    crew: [3, 2],
    stars: [3, 2],
    sea: [3, 2],
    icons: [4, 4],
  };
  const images = {};
  const ready = () =>
    Promise.all(
      ['tide', ...Object.keys(spriteGrid)].map((key) => {
        const img = (images[key] = new Image());
        const bg = getComputedStyle(document.querySelector('.source-' + key)).backgroundImage;
        img.src = bg.slice(4, -1).replace(/^["']|["']$/g, '');
        return img.decode().catch(() => {});
      }),
    );
  const dot = (c, x, y, rx, ry, fill) => {
    c.fillStyle = fill;
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, tau);
    c.fill();
  };
  function stroke(c, points, color, lw = 2, fill) {
    c.beginPath();
    c.lineJoin = 'round';
    c.lineCap = 'round';
    points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    if (fill) {
      c.closePath();
      c.fillStyle = fill;
      c.fill();
    }
    if (color) {
      c.strokeStyle = color;
      c.lineWidth = lw;
      c.stroke();
    }
  }
  function ring(c, x, y, r, h, color, lw = 2, end = tau) {
    c.beginPath();
    c.ellipse(x, y, r, h, 0, -pi / 2, end - pi / 2);
    c.lineWidth = lw;
    c.strokeStyle = color;
    c.stroke();
  }
  function box(c, x, y, w, h, fill, border, r = 10) {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fillStyle = fill;
    c.fill();
    if (border) {
      c.lineWidth = 1.8;
      c.strokeStyle = border;
      c.stroke();
    }
  }
  function sprite(c, key, id, x, y, size, flip = false, cut = 1) {
    const im = images[key];
    if (!im?.naturalWidth || !im.complete || size < 1) return;
    const [cols, rows] = spriteGrid[key],
      w = im.naturalWidth / cols,
      h = im.naturalHeight / rows;
    if (flip) {
      c.save();
      c.translate(x, y);
      c.scale(-1, 1);
      x = y = 0;
    }
    c.drawImage(
      im,
      w * (id % cols) + 1,
      h * Math.floor(id / cols) + 1,
      w - 2,
      h * cut - 2,
      x - size * 0.5,
      y - size * 0.5,
      size,
      size * cut,
    );
    if (flip) c.restore();
  }
  function text(c, value, x, y, size, fill = '#fff', border = '#112f50') {
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = '900 ' + size + 'px Harbor,VoyageSC,"PingFang SC","Noto Sans CJK SC",sans-serif';
    if (border) {
      c.strokeStyle = border;
      c.lineJoin = 'round';
      c.lineWidth = size * 0.22;
      c.strokeText(value, x, y);
    }
    c.fillStyle = fill;
    c.fillText(value, x, y);
  }
  function water(c, x1, y1, x2, y2) {
    const tile = 1240;
    const img = images.tide;
    if (!img?.naturalWidth) {
      c.fillStyle = '#097ab9';
      c.fillRect(x1, y1, x2 - x1, y2 - y1);
      return;
    }
    for (let i = Math.floor(x1 / tile); i <= Math.floor(x2 / tile); i++)
      for (let j = Math.floor(y1 / tile); j <= Math.floor(y2 / tile); j++) {
        const fx = i % 2 ? 1 : 0,
          fy = j % 2 ? 1 : 0;
        c.save();
        c.translate((i + fx) * tile, (j + fy) * tile);
        c.scale(fx ? -1 : 1, fy ? -1 : 1);
        c.drawImage(img, -0.7, -0.7, tile + 1.4, tile + 1.4);
        c.restore();
      }
  }
  const wrecks = P.ruins;
  const random = P.random(193);
  const foam = Array.from({ length: 126 }, () => [random(), random(), random()]);
  const shoals = Array.from({ length: 110 }, () => ({ x: random() * P.width, y: random() * P.height }));
  function fish(c, x, y, t) {
    c.save();
    c.translate(x, y);
    c.rotate(-0.3 + 0.17 * Math.cos(t * 0.6));
    c.fillStyle = '#003e60';
    for (let i = 0; i < 6; i++) {
      const a = 20 * i + Math.cos(t * 3 + i) * 2,
        b = Math.sin(i * 2.7) * 30 + Math.sin(t * 4 + i) * 4;
      dot(c, a, b, 9, 3, '#044261');
      stroke(
        c,
        [
          [a - 6, b],
          [a - 13, b - 4],
          [a - 13, b + 4],
        ],
        null,
        1,
        '#044261',
      );
    }
    c.restore();
  }
  function wake(c, x, y, w, t) {
    dot(c, x, y + 2, w, 0.28 * w, '#00395e68');
    for (let i = 0; i < 2; i++) {
      const f = (t * 0.67 + i * 0.5) % 1;
      c.globalAlpha = (1 - f) * 0.75;
      ring(c, x, y, w * (0.89 + 0.43 * f), w * (0.28 + 0.18 * f), '#c5ffff', 1.8);
    }
    c.globalAlpha = 1;
  }
  function arrow(c, x, y, angle, size) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    stroke(
      c,
      [
        [-size * 0.78, -size * 0.65],
        [size * 0.9, 0],
        [-size * 0.78, size * 0.65],
        [-size * 0.4, 0],
      ],
      '#98410e',
      2.2,
      '#ffd04a',
    );
    stroke(
      c,
      [
        [-size * 0.52, -size * 0.41],
        [size * 0.4, -1],
      ],
      '#fffbd1',
      2,
    );
    c.restore();
  }
  function floating(c, o, t, active) {
    const y = o.y + Math.sin(t * 2.2 + o.n) * 3,
      rare = o.type === 'chest';
    const w = rare ? 71 : 51;
    if (active) {
      dot(c, o.x, y, w * 0.73, w * 0.57, '#fff7a82b');
      ring(c, o.x, y + 4, w * 0.61, w * 0.41, '#ffe986', 2.6);
    }
    wake(c, o.x, y + w * 0.23, w * 0.43, t + o.n);
    sprite(c, rare ? 'sea' : 'coast', rare ? 3 : o.type === 'wood' ? 8 : 9, o.x, y, w);
    if (rare || active) {
      const y0 = y - w * 0.58 + Math.sin(t * 3 + o.n) * 2;
      dot(c, o.x, y0, 11, 11, '#064065');
      dot(c, o.x, y0 - 1, 9, 9, rare ? '#ffa832' : '#7ae54c');
      if (!rare)
        stroke(
          c,
          [
            [o.x - 6, y0 - 1],
            [o.x - 2, y0 + 3],
            [o.x + 6, y0 - 6],
          ],
          '#0c532f',
          3.1,
        );
      else text(c, '!', o.x, y0, 16);
    }
  }
  function person(c, id, x, y, facing, t, boat, moving, main, stars, land = false) {
    const size = main ? 84 : 66,
      anim = t * 4 + id;
    c.save();
    c.translate(x, y + Math.sin(anim) * 2.1);
    if (!land) {
      wake(c, 0, 7, boat ? 48 : 32, t + id);
      if (boat) {
        sprite(c, 'coast', boat === 1 ? 10 : 11, 0, -3, boat === 1 ? 96 : 119, facing > 0);
        // A hinged pair of oars, out of phase with the hull bob.
        if (moving) {
          for (const d of [-1, 1]) {
            c.save();
            c.translate(38 * d, 7);
            c.rotate(0.64 * Math.sin(t * 6) * d);
            stroke(
              c,
              [
                [0, -6],
                [18 * d, 15],
              ],
              '#6c3d27',
              4,
            );
            stroke(
              c,
              [
                [14 * d, 12],
                [21 * d, 21],
              ],
              '#f9b758',
              7,
            );
            c.restore();
          }
        }
      } else {
        dot(c, 0, 0, 27, 10, '#ffc755');
        ring(c, 0, -2, 26, 9, '#eb6338', 6);
        if (moving) {
          for (const d of [-1, 1]) {
            const k = Math.sin(anim * 2 + d);
            dot(c, d * 25, 2 + k * 9, 7, 5, '#fff3d6');
            dot(c, d * 31, 7 + k * 12, 4, 2, '#cbffff');
          }
        }
      }
    } else dot(c, 0, 0, 23, 8, '#56290055');
    const y0 = -size * (land ? 0.45 : boat ? 0.43 : 0.29);
    sprite(c, stars[id] ? 'stars' : 'crew', id, 0, y0, size, facing < 0, land ? 1 : boat ? 0.84 : 0.79);
    if (!land) {
      const yy = boat ? 6 : 3;
      stroke(
        c,
        [
          [-26, yy],
          [-12, yy + 4],
          [9, yy + 3],
          [23, yy + 1],
        ],
        boat ? '#ffc678' : '#d5ffff',
        3,
      );
      if (moving)
        for (let i = 0; i < 6; i++) {
          const f = (t * 2 + i * 0.17) % 1;
          dot(
            c,
            (i % 2 ? 1 : -1) * (22 + f * 18),
            yy + f * 18 - 13 * Math.sin(f * pi),
            3 * (1 - f) + 0.3,
            2 * (1 - f) + 0.4,
            '#ddffff',
          );
        }
    }
    if (main) {
      const top = land ? -size - 14 : -size + 2;
      arrow(c, 0, top + Math.sin(t * 3) * 2, pi / 2, 13);
    }
    c.restore();
  }
  function chat(c, x, y, who, words, span, below = false) {
    const size = span < 360 ? 13 : 15,
      wMax = Math.min(span - 32, 268);
    const chunks = [];
    c.font = '900 ' + size + 'px Harbor,VoyageSC,"Noto Sans CJK SC",sans-serif';
    while (c.measureText(words).width > wMax - 24) {
      const limit = Math.floor((wMax - 24) / size),
        mid = Math.ceil(words.length / 2);
      const stops = Array.from(words, (ch, i) => ('，。！？'.includes(ch) ? i + 1 : 0))
        .filter((i) => i > 0 && i <= limit && words.length - i <= limit)
        .sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid));
      const cut = stops[0] || Math.min(mid, limit);
      if (cut < 1) break;
      chunks.push(words.slice(0, cut));
      words = words.slice(cut);
    }
    chunks.push(words);
    const w = Math.max(...chunks.map((l) => c.measureText(l).width), 65) + 24,
      h = 34 + chunks.length * (size + 5);
    const left = P.clamp(x - w / 2, 9, span - w - 9),
      a = P.clamp(x - left, 18, w - 18);
    c.save();
    c.translate(left, below ? y : y - h);
    box(c, 0, 3, w, h, '#02305175', null, 13);
    box(c, 0, 0, w, h, '#fffaf0', '#173949', 13);
    c.save();
    if (below) {
      c.translate(0, h);
      c.scale(1, -1);
    }
    stroke(
      c,
      [
        [a - 10, h - 2],
        [a + 2, h + 11],
        [a + 9, h - 2],
      ],
      '#173949',
      1.8,
      '#fffaf0',
    );
    stroke(
      c,
      [
        [a - 9, h - 2],
        [a + 8, h - 2],
      ],
      '#fffaf0',
      4,
    );
    c.restore();
    text(c, who, w / 2, 16, size - 1, '#b44115', null);
    chunks.forEach((l, i) => text(c, l, w / 2, 36 + i * (size + 5), size, '#123956', null));
    c.restore();
  }
  function bridge(c, x, y, tx, ty) {
    const n = Math.ceil(Math.hypot(tx - x, ty - y) / 27),
      a = Math.atan2(ty - y, tx - x);
    for (let i = 0; i <= n; i++) {
      c.save();
      c.translate(x + ((tx - x) * i) / n, y + ((ty - y) * i) / n);
      c.rotate(a);
      box(c, -14, -21, 28, 49, '#0b4168', '#084564', 4);
      box(c, -14, -25, 28, 48, i % 3 === 0 ? '#47a9a9' : '#f0b365', '#744126', 4);
      stroke(
        c,
        [
          [0, -22],
          [0, 18],
        ],
        '#60351e66',
        1,
      );
      dot(c, 0, -18, 2, 2, '#583221');
      dot(c, 0, 16, 2, 2, '#583221');
      c.restore();
    }
  }
  function scene(canvas) {
    const c = canvas.getContext('2d', { alpha: false });
    let w,
      h,
      scale,
      dpr,
      centerX,
      centerY,
      camX = 0,
      camY = 0,
      unit = 1;
    const effects = [],
      trails = [];
    let nextWake = 0;
    function resize() {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(2150000 / Math.max(1, w * h)));
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      scale = P.clamp(Math.min(w / 536, h / 710), 0.54, 1.3);
      centerX = w * 0.5;
      centerY = h * (w > 870 ? 0.51 : 0.476);
    }
    function position(x, y) {
      return [(x - camX) * unit + centerX, (y - camY) * unit + centerY];
    }
    function inverse(x, y) {
      return [camX + (x - centerX) / unit, camY + (y - centerY) / unit];
    }
    function draw(r, ui, dt) {
      const { p } = r,
        m = P.current(r),
        t = reduced.matches ? 0 : r.time;
      if (!w || w !== canvas.clientWidth || h !== canvas.clientHeight) resize();
      unit = scale * ui.zoom;
      const leadX = p.x + (p.step === 0 ? 17 : 0),
        leadY = p.y + (p.step === 0 ? -18 : 0);
      const speed =
        !camX || reduced.matches || !dt || Math.hypot(camX - p.x, camY - p.y) > 600
          ? 1
          : 1 - Math.exp(-7 * dt);
      camX += (leadX - camX) * speed;
      camY += (leadY - camY) * speed;
      const [x1, y1] = inverse(0, 0),
        [x2, y2] = inverse(w, h);
      const visible = (x, y, n) => x > x1 - n && y > y1 - n && x < x2 + n && y < y2 + n;
      c.setTransform(dpr * unit, 0, 0, dpr * unit, -x1 * dpr * unit, -y1 * dpr * unit);
      c.globalAlpha = 1;
      water(c, x1, y1, x2, y2);
      // Deeper cyan near the ice, dark violet near the storm.
      const tint = [
        '#0ea5a605',
        '#0edbb526',
        '#a0eb6833',
        '#76bee216',
        '#1be4ba22',
        '#ed817522',
        '#7bd6a222',
        '#5585ee28',
        '#c0ecff36',
        '#170d5563',
        '#6b7fed1d',
        '#25176560',
        '#58ecdd1e',
      ];
      c.fillStyle = tint[r.region];
      c.fillRect(x1, y1, x2 - x1, y2 - y1);
      for (const o of wrecks)
        if (visible(o.x, o.y, o.w * 0.66)) {
          c.globalAlpha = o.id === 7 ? 0.55 : 0.37;
          sprite(c, 'coast', o.id, o.x, o.y, o.w);
          c.globalAlpha = 1;
        }
      c.globalAlpha = 0.46;
      for (const f of shoals) {
        const x = f.x + Math.cos(t * 0.17 + f.y) * 230,
          y = f.y + Math.sin(t * 0.86 + f.x) * 34;
        if (visible(x, y, 135)) fish(c, x, y, t);
      }
      c.globalAlpha = 1;
      for (const [a, b, k] of foam) {
        const x = x1 + ((((a * (x2 - x1) + t * 5 - camX * 0.65) % (x2 - x1)) + (x2 - x1)) % (x2 - x1));
        const y = y1 + ((((b * (y2 - y1) - camY * 0.7) % (y2 - y1)) + (y2 - y1)) % (y2 - y1));
        const f = Math.sin(t * (1.6 + k) + a * 80) * 0.47 + 0.5;
        c.globalAlpha = f * 0.74;
        if (k > 0.25)
          stroke(
            c,
            [
              [x - 8 * f, y],
              [x, y - 2],
              [x + 9 * f, y + 1],
            ],
            '#affcff',
            1.7,
          );
        else {
          dot(c, x, y, 5 * f, 1, '#fff');
          dot(c, x, y, 1, 5 * f, '#fff');
        }
      }
      c.globalAlpha = 1;
      const focus = r.focus;
      const to = r.manual || focus;
      if (to && Number.isFinite(to.x) && P.dist(p, to) > 106) {
        const a = Math.atan2(to.y - p.y, to.x - p.x),
          l = P.dist(p, to);
        c.save();
        c.translate(p.x, p.y);
        c.rotate(a);
        for (let i = 83 + ((t * 24) % 28); i < Math.min(1150, l - 38); i += 28) {
          dot(c, i, 0, 4.3, 3, r.manual ? '#b5ffef' : '#fff9a7');
        }
        c.restore();
      }
      for (const o of P.objects) {
        if (!visible(o.x, o.y, 62) || r.used.has(o.n)) continue;
        const active = P.need(r) === o.type && p[o.type] < m.amount && P.dist(o, p) < 460;
        floating(c, o, t, active);
      }
      for (const [id, [x, y]] of P.islands.entries())
        if (visible(x, y, 245)) {
          wake(c, x, y + 80, 135, t * 0.6);
          sprite(c, 'isles', id, x, y, 316);
          text(c, T.stages[id], x, y + 125, Math.max(19, 13 / unit));
        }
      for (const [id, [x, y]] of P.towers.entries())
        if (visible(x, y, 470)) {
          if (p.step <= P.towerSteps[id]) {
            c.globalAlpha = 0.57;
            sprite(c, 'coast', 3, x, y - 52, 158);
            c.globalAlpha = 1;
          } else {
            const a = t * 0.85 + id;
            const start = [x - 12, y - 145];
            const g = c.createLinearGradient(
              ...start,
              start[0] + Math.cos(a) * 300,
              start[1] + Math.sin(a) * 300,
            );
            g.addColorStop(0, '#fff7a5ac');
            g.addColorStop(1, '#fff79000');
            stroke(
              c,
              [
                start,
                ...[-0.19, 0.19].map((b) => [
                  start[0] + Math.cos(a + b) * 300,
                  start[1] + Math.sin(a + b) * 300,
                ]),
              ],
              null,
              0,
              g,
            );
            sprite(c, 'coast', 3, x, y - 55, 226);
          }
        }
      const [hx, hy] = P.home;
      if (visible(hx, hy, 550)) {
        if (p.step > P.builtSteps[0]) bridge(c, hx + 70, hy + 25, hx + 174, hy + 80);
        if (p.step > P.builtSteps[1]) bridge(c, hx + 55, hy + 65, hx + 5, hy + 163);
        wake(c, hx, hy + 43, 150, t * 0.52);
        sprite(c, 'coast', 0, hx, hy - 50, 359);
        for (let i = 0; i < 2; i++) {
          const [x, y] = P.stations[i];
          if (p.step > P.builtSteps[i]) sprite(c, 'coast', i + 1, x, y - 48, 199);
          else if (i === 0 || p.step > 2) {
            c.globalAlpha = 0.56;
            sprite(c, 'coast', 10, x, y, 116);
            c.globalAlpha = 1;
          }
        }
        if (p.step <= 5)
          person(c, 1, hx - 89 + Math.sin(t) * 10, hy + 4, 1, t, 0, false, false, [true, true], true);
        if (p.step > 5) {
          person(c, 0, hx - 50, hy + 5, 1, t, 0, false, false, [true], true);
          person(c, 1, hx + 47 + Math.sin(t) * 20, hy + 3, -1, t, 0, false, false, [true, true], true);
        }
        text(
          c,
          p.step > 5 ? '归潮港' : '失联的浮台',
          hx - 40,
          hy - 187,
          Math.max(20, 13 / unit),
          '#fff7cb',
        );
      }
      const swim = p.step <= P.builtSteps[1],
        moving = Math.hypot(r.vx, r.vy) > 12;
      for (const [i, ship] of r.escort.entries()) {
        const { x, y } = ship;
        const bob = Math.sin(t * 2.7 + i) * 4;
        wake(c, x, y + 26, 51, t + i);
        sprite(c, 'icons', 6, x, y - 21 + bob, 122, r.facing > 0);
        if (r.escort.length === 1) {
          sprite(c, 'icons', 12, x, y - 86 + bob, 43);
          text(c, '白帆邮船', x, y + 44, Math.max(16, 12 / unit));
        }
      }
      if (to && Number.isFinite(to.x) && visible(to.x, to.y, 145)) {
        const x = to.x,
          y = to.y + (to.type === 'fight' ? 40 : 10);
        const size = to.type === 'visit' ? 146 : to.type === 'fight' ? 88 : to.n != null ? 46 : 73;
        const zoom = 1 + 0.07 * Math.sin(t * 3.5);
        ring(c, x, y, size * zoom, size * 0.5 * zoom, r.manual ? '#7affdc' : '#ffea79', 3);
        ring(c, x, y, size * zoom + 6, size * 0.5 * zoom + 4, '#ffeba290', 1.5);
        if (!r.manual && to.type !== 'fight' && P.dist(to, p) > 100) {
          const y0 = y - (size > 100 ? 182 : size + 25) - 5 * Math.sin(t * 4);
          dot(c, x, y0, 18, 18, '#fa9526');
          ring(c, x, y0, 19, 19, '#fffaca', 2);
          text(c, '!', x, y0 + 2, 25, '#fff', '#bc520c');
        }
      }
      if (m && visible(m.x, m.y, 250)) {
        if (m.type === 'rescue') {
          wake(c, m.x, m.y + 15, 44, t);
          sprite(c, 'coast', 10, m.x, m.y, 98);
          person(c, m.id, m.x, m.y + 3, -1, t + 0.73, 0, false, false, s.voyage.stars);
        } else if (m.type === 'fight') {
          const y = m.y + Math.sin(t * 2) * 7;
          wake(c, m.x, y + 42, 72, t);
          sprite(c, 'sea', m.id, m.x, y, 138 + m.id * 13);
          text(c, T.enemies[m.id], m.x, m.y - 103, 20);
          box(c, m.x - 62, m.y - 87, 124, 13, '#092e52', '#fff2cb');
          box(c, m.x - 60, m.y - 85, 120 * (1 - p.damage / m.amount), 9, '#ff584a');
          if (r.warning) {
            const o = r.warning;
            dot(c, o.x, o.y, o.rad, o.rad, '#ed364443');
            ring(c, o.x, o.y, o.rad, o.rad, '#ff8d77', 3);
            ring(c, o.x, o.y, o.rad, o.rad, '#ffda7b', 7, tau * (1 - r.attack / 1.16));
          }
        } else if (m.type === 'mail') {
          wake(c, m.x, m.y + 24, 36, t);
          sprite(c, 'sea', 4, m.x, m.y, 82);
        }
      }
      if (moving && !reduced.matches && r.time >= nextWake) {
        nextWake = r.time + 0.063;
        trails.push({ x: p.x, y: p.y + 9, t: r.time });
      }
      while (trails.length && r.time - trails[0].t > 1) trails.shift();
      for (const l of trails) {
        const age = r.time - l.t;
        c.globalAlpha = 0.62 * (1 - age);
        ring(c, l.x, l.y, 14 + age * 27, 7 + age * 12, '#e8ffff', r.dash ? 6 : 2);
      }
      c.globalAlpha = 1;
      for (const a of [...r.companions].sort((a, b) => a.y - b.y)) {
        person(
          c,
          a.id,
          a.x,
          a.y,
          a.facing,
          t + a.id,
          swim ? 0 : 1,
          moving || a.goal,
          false,
          s.voyage.stars,
        );
      }
      if (p.hp < 99 || m?.type === 'fight') {
        box(c, p.x - 45, p.y + 45, 90, 11, '#042848', '#fff2c2');
        box(c, p.x - 43, p.y + 47, (86 * p.hp) / 100, 7, p.hp > 35 ? '#74db52' : '#ff6542');
      }
      person(
        c,
        0,
        p.x,
        p.y,
        r.facing,
        t,
        swim ? 0 : 2,
        moving,
        true,
        s.voyage.stars,
        swim && Math.hypot(p.x - hx, p.y - hy) < 100,
      );
      if (r.work) ring(c, p.x, p.y - 18, 51, 51, '#feeb6e', 6, tau * r.work);
      for (let i = effects.length - 1; i >= 0; i--) {
        const e = effects[i],
          f = (r.time - e.start) / e.span;
        if (f >= 1) {
          effects.splice(i, 1);
          continue;
        }
        if (e.type === 'shot') {
          const x = e.x + (e.to.x - e.x) * f,
            y = e.y + (e.to.y - e.y) * f - 128 * f * (1 - f);
          dot(c, x, y, 13, 13, '#fcff9688');
          dot(c, x, y, 8, 8, '#fffeb2');
        } else {
          c.globalAlpha = Math.min(1, 2 - 2 * f);
          if (!reduced.matches) {
            const big = e.type === 'blast' || e.type === 'splash' || e.type === 'complete';
            const a = big ? 95 : 35;
            const col =
              e.type === 'hurt' || e.type === 'splash'
                ? '#ff9470'
                : e.type === 'complete'
                  ? '#ffe987'
                  : '#d4fcff';
            ring(c, e.x, e.y, 12 + f * a, 6 + f * a * 0.58, col, 2.3);
            for (let n = 0; n < 13; n++) {
              const x = e.x + Math.sin(n * 2.258) * f * a,
                y = e.y + Math.cos(n * 2.258) * f * a + f * (f - 0.9) * a * 2;
              dot(c, x, y, 2.3 + 2 * (n % 2), 2.3 + 2 * (n % 2), col);
            }
          }
          if (e.note)
            text(
              c,
              e.note,
              e.x,
              e.y - 58 - 48 * f,
              Math.max(22, 16 / unit),
              e.type === 'hurt' ? '#ffb286' : '#fff5aa',
            );
          c.globalAlpha = 1;
        }
      }
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Squalls sweep across the eye of the storm. Snow drifts over the northern islands.
      const storm = P.clamp(1.35 - Math.hypot(p.x - 6350, p.y - 1500) / 800, 0, 1);
      const snow = P.clamp(1.35 - Math.hypot(p.x - 4780, p.y - 660) / 960, 0, 1);
      if (storm || snow) {
        c.fillStyle = storm
          ? 'rgba(9,15,64,' + storm * 0.24 + ')'
          : 'rgba(182,241,255,' + snow * 0.13 + ')';
        c.fillRect(0, 0, w, h);
        if (!reduced.matches) {
          c.globalAlpha = 0.7 * Math.max(storm, snow);
          c.beginPath();
          for (const [a, b, k] of foam) {
            const x = (a * w + w - ((t * (storm ? 210 : 26)) % w)) % w,
              y = (b * h + t * (1 + k) * (storm ? 510 : 49)) % h;
            if (storm) {
              c.moveTo(x, y);
              c.lineTo(x - 6, y + 18 + k * 11);
            } else dot(c, x + Math.sin(t + b * pi) * 9, y, 1.1 + k * 1.2, 1.1 + k * 1.2, '#f5feff');
          }
          if (storm) {
            c.strokeStyle = '#c1e5ff92';
            c.lineWidth = 1.3;
            c.stroke();
          }
          c.globalAlpha = 1;
        }
      }
      const bottom = ui.bottom;
      if (to && Number.isFinite(to.x)) {
        const [a, b] = position(to.x, to.y);
        const dx = a - centerX,
          dy = b - centerY;
        const k = Math.min(
          (w / 2 - 39) / Math.max(1, Math.abs(dx)),
          (dy > 0 ? bottom - centerY - 38 : centerY - ui.top - 34) / Math.max(1, Math.abs(dy)),
        );
        if (k < 1 && k > 0 && (a < 15 || a > w - 15 || b < ui.top || b > bottom - 8)) {
          const x = centerX + k * dx,
            y = centerY + k * dy;
          dot(c, x, y, 18, 18, '#033558cd');
          arrow(c, x, y, Math.atan2(dy, dx), 15);
          text(c, Math.ceil(P.dist(p, to) / 10) + ' m', x, y + 28, 12);
        }
      }
      if (ui.quote) {
        const { who, words } = ui.quote;
        const actor =
          r.companions.find((a) => a.id === who) || (m?.id === who && m.type === 'rescue' ? m : p);
        let [x, y] = position(actor.x, actor.y);
        if (x < 24 || x > w - 24 || y < ui.top + 88 || y > bottom - 10) [x, y] = position(p.x, p.y);
        const captainY = position(p.x, p.y)[1];
        const anchor = Math.max(
          ui.top + 82,
          Math.min(bottom - 45, y - 80 * unit - 12, captainY - 106 * unit - 12),
        );
        if (h > 440) chat(c, x, anchor, crewName(who), words, w);
        else chat(c, w * 0.2, Math.max(158, h * 0.58), crewName(who), words, Math.min(w * 0.4, 310));
        if (!p.step && r.delay > 0.25 && r.delay < 3.1 && P.dist(p, m) > 150) {
          const [rx, ry] = position(m.x, m.y);
          if (ry + 37 * unit + 90 < bottom - 38 && rx < w - 20 && rx > 20)
            chat(c, rx, ry + 37 * unit + 15, crewName(1), '我在这儿！', w, true);
        }
      }
      if (ui.joy) {
        const { x, y, vx, vy } = ui.joy;
        dot(c, x, y, 46, 46, '#052d5d65');
        ring(c, x, y, 46, 46, '#baf9ffe5', 2);
        dot(c, x + vx * 30, y + vy * 30, 18, 18, '#fff7da');
        ring(c, x + vx * 30, y + vy * 30, 18, 18, '#087fac', 2);
      }
      if (ui.flash > r.time && !reduced.matches) {
        c.fillStyle = 'rgba(248,83,52,' + Math.min(0.3, ui.flash - r.time) + ')';
        c.fillRect(0, 0, w, h);
      }
    }
    function effect(r, e) {
      effects.push({ x: r.p.x, y: r.p.y, ...e, start: r.time, span: e.type === 'shot' ? 0.25 : 1.18 });
    }
    return {
      draw,
      resize,
      inverse,
      effect,
      reset: () => {
        camX = camY = 0;
        trails.length = effects.length = 0;
        nextWake = 0;
      },
    };
  }
  function chart(canvas, r) {
    const c = canvas.getContext('2d'),
      p = r.p;
    const k = canvas.width / P.width;
    c.setTransform(k, 0, 0, k, 0, 0);
    c.fillStyle = '#116799';
    c.fillRect(0, 0, P.width, P.height);
    if (images.tide?.naturalWidth) c.drawImage(images.tide, 0, 0, P.width, P.height);
    c.fillStyle = '#02275571';
    for (let i = 0; i < 24; i++)
      for (let j = 0; j < 18; j++) {
        if (!r.seen.has(j * 26 + i)) c.fillRect(i * 300, j * 300, 302, 302);
      }
    for (const o of P.objects) {
      if (o.type !== 'chest' || r.used.has(o.n)) continue;
      sprite(c, 'sea', 3, o.x, o.y, 207);
    }
    const path = [P.home, ...P.islands, P.home];
    c.setLineDash([57, 54]);
    stroke(c, path, '#a7ecffbb', 23);
    c.setLineDash([]);
    P.islands.forEach(([x, y], i) => {
      sprite(c, 'isles', i, x, y, 715);
      text(c, T.stages[i], x, y + 377, 205);
    });
    sprite(c, 'coast', p.step > 5 ? 2 : 0, ...P.home, 680);
    text(c, '归潮港', P.home[0], P.home[1] + 398, 214, '#fff291');
    P.towers.forEach(([x, y], n) => {
      if (p.step > P.towerSteps[n]) {
        dot(c, x, y, 180, 180, '#ffeea562');
        sprite(c, 'coast', 3, x, y, 320);
      }
    });
    const f = r.manual || r.focus;
    if (f && Number.isFinite(f.x)) {
      c.setLineDash([82, 50]);
      stroke(
        c,
        [
          [p.x, p.y],
          [f.x, f.y],
        ],
        '#ffe679',
        37,
      );
      c.setLineDash([]);
      ring(c, f.x, f.y, 180, 180, '#fff499', 26);
    }
    dot(c, p.x, p.y, 127, 127, '#004686');
    dot(c, p.x, p.y, 96, 96, '#ff6644');
    ring(c, p.x, p.y, 96, 96, '#fff', 25);
  }
  return { scene, ready, chart };
})();
