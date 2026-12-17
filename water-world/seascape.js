'use strict';
const Seascape = (() => {
  const A = Abyss,
    pi = Math.PI,
    tau = 2 * pi,
    cyan = '#76ebe2',
    gold = '#ffb463',
    danger = '#ff775b';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const images = {};
  const ready = Promise.all(
    ['sea', 'shore', 'ships', 'scene-art', 'portrait'].map((key) => {
      const tex = (images[key] = new Image());
      tex.src = getComputedStyle(document.querySelector('#textures .' + key))
        .backgroundImage.slice(4, -1)
        .replace(/^["']|["']$/g, '');
      return tex.decode().catch(() => {});
    }),
  );
  const rand = A.random(27183),
    spray = Array.from({ length: 228 }, () => [rand(), rand(), rand()]);
  function line(c, pts, col, w = 1, fill) {
    c.beginPath();
    c.moveTo(...pts[0]);
    for (let i = 1; i < pts.length; i++) c.lineTo(...pts[i]);
    if (fill) {
      c.closePath();
      c.fillStyle = fill;
      c.fill();
    }
    if (col) {
      c.lineWidth = w;
      c.strokeStyle = col;
      c.stroke();
    }
  }
  function circle(c, x, y, r, col, w = 1, fill = null) {
    c.beginPath();
    c.arc(x, y, Math.max(0, r), 0, tau);
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    if (col) {
      c.lineWidth = w;
      c.strokeStyle = col;
      c.stroke();
    }
  }
  function glow(c, x, y, r, col) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, col);
    g.addColorStop(1, col.slice(0, 7) + '00');
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  function label(c, str, x, y, size = 13, col = '#f7f6ee', align = 'center') {
    c.textAlign = align;
    c.textBaseline = 'middle';
    c.font = '700 ' + size + 'px Deck,"Noto Sans CJK SC",sans-serif';
    c.strokeStyle = '#00131bf0';
    c.lineJoin = 'round';
    c.lineWidth = size * 0.28;
    c.strokeText(str, x, y);
    c.fillStyle = col;
    c.fillText(str, x, y);
  }
  function diamond(c, x, y, size, col) {
    line(
      c,
      [
        [x, y - size],
        [x + size, y],
        [x, y + size],
        [x - size, y],
        [x, y - size],
      ],
      col,
      1.7,
      '#031421cf',
    );
    circle(c, x, y, size * 0.24, null, 0, col);
  }
  function arrow(c, x, y, a, size, col) {
    c.save();
    c.translate(x, y);
    c.rotate(a);
    line(
      c,
      [
        [size, 0],
        [-size * 0.77, -size * 0.67],
        [-size * 0.46, 0],
        [-size * 0.77, size * 0.67],
      ],
      '#031521',
      1.8,
      col,
    );
    c.restore();
  }
  function rain(c, t, w, h, amount, snow = false) {
    if (reduced.matches) return;
    c.save();
    c.beginPath();
    for (const [a, b, z] of spray) {
      const x = (a * w + w - ((t * (snow ? 16 : 185) * (1 + z)) % w)) % w,
        y = (b * h + t * (snow ? 45 : 420) * (1 + z)) % h;
      if (snow) circle(c, x + Math.cos(t + a) * 10, y, 1.1 + z, null, 1, '#e3feffc2');
      else {
        c.moveTo(x, y);
        c.lineTo(x - 4 - 7 * z, y + 9 + z * 14);
      }
    }
    if (!snow) {
      c.globalAlpha = amount;
      c.strokeStyle = '#d6ecf6';
      c.lineWidth = 0.85;
      c.stroke();
    }
    c.restore();
  }
  function splash(canvas, t) {
    const c = canvas.getContext('2d'),
      w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    c.clearRect(0, 0, w, h);
    if (reduced.matches) return;
    rain(c, t, w, h, 0.2);
    for (const [a, b, z] of spray.slice(0, 105)) {
      const x = (w * a + 12 * t * (z + 1)) % w,
        y = h * (w < h ? 0.6 : 0.786) + Math.sin(a + t) * 7 + b * h * 0.14;
      const p = Math.max(0, Math.cos(3.5 * t + z * 80));
      c.globalAlpha = p * 0.6;
      line(
        c,
        [
          [x, y],
          [x + p * 8, y - 2],
        ],
        '#d3f6f6',
        0.55 + z,
      );
    }
    c.globalAlpha = 1;
  }
  const crops = [
    [0, 3, 413, 394],
    [416, 0, 420, 402],
    [840, 0, 410, 404],
    [6, 401, 402, 433],
    [410, 405, 432, 431],
    [844, 412, 408, 420],
    [26, 835, 360, 410],
    [410, 838, 433, 409],
    [841, 880, 410, 339],
  ];
  function structure(c, k, x, y, w) {
    const tex = images.shore;
    if (!tex?.naturalWidth) return;
    const [a, b, d, e] = crops[k];
    c.drawImage(tex, a, b, d, e, x - w / 2, y - w * 0.5, w, (w * e) / d);
  }
  function ship(c, id, x, y, heading, h, t, speed, main = false) {
    const tex = images.ships,
      dx = Math.cos(heading),
      dy = Math.sin(heading);
    if (!tex?.naturalWidth) return;
    c.save();
    c.translate(x, y);
    c.rotate(heading + pi / 2 + Math.sin(t * 0.77) * 0.012);
    const w = h * 0.6667;
    if (main) {
      const l = c.createLinearGradient(0, -h * 0.25, 0, -h * 1.8);
      l.addColorStop(0, '#f5ffdb73');
      l.addColorStop(1, '#d6f9ff00');
      line(
        c,
        [
          [-5, -h * 0.31],
          [-h * 0.41, -h * 1.78],
          [h * 0.41, -h * 1.78],
          [5, -h * 0.31],
        ],
        null,
        0,
        l,
      );
    }
    if (speed > 8) {
      for (let j = 0; j < 2; j++)
        for (let i = 0; i < 16; i++) {
          const m = (t * 1.6 + i * 0.0625) % 1,
            u = (j ? 1 : -1) * h * (0.034 + 0.21 * Math.sin(m * 2.38)),
            v = h * (m * 0.83 - 0.46);
          c.globalAlpha = (1 - m) * Math.min(1, speed / 80);
          circle(c, u + Math.sin(i * 47 + t) * 3, v, 1.2 + h * 0.022 * (1 - m), null, 0, '#d2fafa');
          circle(c, u * 1.2, v + h * 0.02, 1.9, null, 0, '#c1ecee');
        }
    }
    c.globalAlpha = 1;
    c.shadowColor = '#001320bb';
    c.shadowOffsetY = 4;
    c.shadowBlur = 8;
    c.drawImage(tex, (id % 3) * 418 + 1, Math.floor(id / 3) * 627 + 2, 416, 621, -w / 2, -h / 2, w, h);
    c.shadowBlur = 0;
    c.shadowColor = 'transparent';
    if (main) {
      for (const side of [-1, 1]) {
        const col = side === 1 ? '#8bffcb' : '#ff613b';
        glow(c, side * h * 0.105, -h * 0.12, 10, col + 'c4');
        circle(c, side * h * 0.105, -h * 0.12, 1.8, null, 0, '#ffffdf');
      }
    }
    c.restore();
  }
  function texture(c, l, t, r, b, sec, s, shift) {
    const img = images.sea;
    if (!img?.naturalWidth) {
      c.fillStyle = '#123845';
      c.fillRect(l, t, r - l, b - t);
      return;
    }
    for (let j = Math.floor((t + shift) / s); j <= Math.floor((b + shift) / s); j++) {
      for (let i = Math.floor((l - shift) / s); i <= Math.floor((r - shift) / s); i++) {
        const x = Math.abs(i % 2),
          y = Math.abs(j % 2);
        c.save();
        c.translate((i + x) * s + shift, (j + y) * s - shift);
        c.scale(x ? -1 : 1, y ? -1 : 1);
        c.drawImage(img, -1, -1, s + 2, s + 2);
        c.restore();
      }
    }
  }
  function tone(r, o) {
    const s = r.s;
    if (o.id === A.target(r).id) return gold;
    if (s.relays.includes(o.id)) return '#aceaa3';
    if (A.used(s, o) && o.k !== 0) return '#8e9aab';
    return o.k === 0 ? cyan : o.k === 9 ? '#ffe698' : '#afc7ce';
  }
  function locator(c, r, o, x, y, t, size, unit) {
    const s = r.s,
      isGoal = o.id === A.target(r).id;
    const ink = tone(r, o);
    if (o.k < 8) {
      glow(c, x, y, size * 0.89, '#208e9652');
      c.save();
      c.translate(x, y + size * 0.12);
      c.scale(1, 0.61);
      for (let i = 0; i < 3; i++) {
        const a = (t * 0.23 + i / 3) % 1;
        circle(c, 0, 0, size * (0.32 + a * 0.32), 'rgba(222,251,244,' + 0.36 * (1 - a) + ')', 1.8);
      }
      c.restore();
      c.shadowColor = '#001225cb';
      c.shadowBlur = 9;
      c.shadowOffsetY = 6;
      structure(c, o.k, x, y - size * 0.09, size);
      c.shadowColor = 'transparent';
      c.shadowOffsetY = c.shadowBlur = 0;
      if ([0, 3, 6].includes(o.k)) {
        const ox = x + size * (o.k === 0 ? 0.06 : -0.014),
          oy = y - size * (o.k === 0 ? 0.41 : 0.46);
        if (o.k === 3 || s.relays.includes(o.id)) {
          const a = t * 0.51;
          c.save();
          c.translate(ox, oy);
          c.rotate(a);
          const g = c.createLinearGradient(0, 0, 360, 0);
          g.addColorStop(0, '#ffd89092');
          g.addColorStop(1, '#ffce8700');
          line(
            c,
            [
              [0, 0],
              [360, -52],
              [360, 52],
            ],
            null,
            0,
            g,
          );
          c.restore();
        }
        glow(c, ox, oy, 26 + Math.sin(t * 3) * 8, '#ffaf4db5');
        circle(c, ox, oy, 3, null, 0, '#fffcd4');
        if (o.k === 0) {
          const count = s.works.reduce((a, b) => a + b, 0);
          for (let i = 0; i < count; i++) {
            const a = 0.38 + i * 0.57;
            const dx = x + Math.cos(a) * size * 0.55,
              dy = y + Math.sin(a) * size * 0.42;
            line(
              c,
              [
                [x + Math.cos(a) * size * 0.4, y + Math.sin(a) * size * 0.3],
                [dx, dy],
              ],
              '#c98854',
              7,
            );
            structure(c, [6, 4, 3][i % 3], dx, dy, size * 0.25);
          }
        }
      }
      if (o.k === 2) {
        const ox = x - size * 0.21,
          oy = y - size * 0.09;
        for (let i = 0; i < 13; i++) {
          const a = (t * 0.22 + i / 13) % 1;
          circle(
            c,
            ox - a * 95 + Math.cos(a * 11) * 9,
            oy - a * 195,
            8 + 39 * a,
            null,
            0,
            'rgba(3,13,20,' + 0.42 * (1 - a) + ')',
          );
        }
        glow(c, ox, oy, 32 + Math.sin(t * 6) * 9, '#ff5c1fe8');
        for (const [a, b] of spray.slice(0, 18)) {
          const k = (b + t * 0.92) % 1;
          circle(c, ox + 13 * (a - 0.5) - k * 28, oy - 64 * k, 2 * (1 - k), null, 0, '#ffae55');
        }
      }
      if (isGoal || o.k === 0 || o.k === 3 || A.distance(s, o) < 450 || unit > 0.81) {
        const pos = y + size * 0.42;
        label(
          c,
          (isGoal ? '◆  ' : '') + o.name,
          x,
          pos,
          Math.max(13, 13 / unit),
          isGoal ? gold : o.k === 0 ? cyan : '#fdf8e9',
        );
      }
    } else {
      y += Math.sin(t * 2 + o.i) * 3;
      if (o.k === 9) ship(c, 4, x, y, -0.6, size, t, 0);
      else structure(c, 8, x, y, size);
      if (o.k !== 8) {
        diamond(c, x, y - size * 0.61, 8 / unit, ink);
        label(c, o.name, x, y + size * 0.66, 11 / unit, ink);
      }
    }
    if (isGoal || o.id === s.route?.id) {
      const rad = o.radius + 36;
      c.save();
      c.setLineDash([8 / unit, 7 / unit]);
      c.lineDashOffset = -t * 13;
      circle(c, x, y, rad, isGoal ? '#ffbd79d6' : cyan, 1.4 / unit);
      c.restore();
      diamond(c, x, y - size * 0.63 - 10, 10 / unit, isGoal ? gold : cyan);
    }
  }
  function chart(canvas, r, center, zoom = 1, small = false) {
    const c = canvas.getContext('2d'),
      w = canvas.width,
      h = canvas.height,
      s = r.s;
    const k = small ? w / 2360 : (Math.min(w, h) * zoom) / 6900;
    const px = (x) => w * 0.5 + (x - center.x) * k,
      py = (y) => h * 0.5 + (y - center.y) * k;
    const inv = (x, y) => A.point(center.x + ((x - 0.5) * w) / k, center.y + ((y - 0.5) * h) / k);
    c.clearRect(0, 0, w, h);
    c.fillStyle = '#061a26';
    c.fillRect(0, 0, w, h);
    const nw = inv(0, 0),
      se = inv(1, 1),
      goal = A.target(r);
    for (let x = A.coord(nw.x); x <= A.coord(se.x); x++)
      for (let y = A.coord(nw.y); y <= A.coord(se.y); y++) {
        const zone = A.area(r, x, y),
          dx = px(x * A.span),
          dy = py(y * A.span),
          width = A.span * k;
        const known = s.visited.includes(zone.key);
        c.fillStyle = known ? '#104050' : '#092330';
        c.fillRect(dx - width / 2, dy - width / 2, width, width);
        c.strokeStyle = '#76b6c955';
        c.lineWidth = 1.5;
        c.strokeRect(dx - width / 2, dy - width / 2, width, width);
        if (!small && width > 220)
          label(
            c,
            zone.name + '  ' + A.sectorName(x, y),
            dx - width / 2 + 12,
            dy - width / 2 + 25,
            23,
            known ? '#8ac6ca' : '#688897',
            'left',
          );
        for (const front of zone.storms) {
          const m = A.stormAt(front, s.seconds);
          circle(c, px(m.x), py(m.y), m.radius * k, '#ff805989', 1, '#f786542d');
        }
        for (const o of zone.items) {
          if (
            o.k === 8 ||
            (o.k >= 9 && (A.used(s, o) || !A.revealed(s, o))) ||
            (!known && o.id !== goal.id && o.k !== 0 && o.k !== 3)
          )
            continue;
          const ox = px(o.x),
            oy = py(o.y);
          if (o.k < 8 && !small && width >= 205) {
            const sz = clamp(width * 0.19, 43, 118);
            structure(c, o.k, ox, oy, sz);
            if (o.k === 0 || o.id === goal.id || width > 475)
              label(c, o.name, ox, oy + sz * 0.57, width < 500 ? 27 : 25, tone(r, o));
          } else circle(c, ox, oy, small ? (o.k === 0 ? 8 : 4) : 6, null, 0, tone(r, o));
          if (s.relays.includes(o.id)) circle(c, ox, oy, 16, '#bff795', 3);
        }
      }
    const target = s.route || goal,
      tx = px(target.x),
      ty = py(target.y);
    c.save();
    c.setLineDash([9, 7]);
    line(
      c,
      [
        [px(s.x), py(s.y)],
        [tx, ty],
      ],
      '#ffcf90b5',
      2,
    );
    c.restore();
    if (s.route) circle(c, tx, ty, small ? 10 : 17, cyan, 2.5);
    const dx = px(goal.x) - w / 2,
      dy = py(goal.y) - h / 2,
      limit = small ? Math.max(1, Math.hypot(dx, dy) / (w * 0.418)) : 1;
    diamond(c, w * 0.5 + dx / limit, h * 0.5 + dy / limit, small ? 9 : 20, gold);
    for (const f of s.foes) arrow(c, px(f.x), py(f.y), f.angle, 10, danger);
    circle(c, px(s.x), py(s.y), small ? 27 : 24, '#66f9ed82', 1, '#6affed28');
    arrow(c, px(s.x), py(s.y), s.angle, small ? 15 : 18, '#fff');
    if (small) {
      circle(c, w * 0.5, h * 0.5, w * 0.32, '#abfcff30');
      circle(c, w * 0.5, h * 0.5, w * 0.465, '#bbfbff77', 2);
      label(c, 'N', w * 0.5, 18, 22);
    }
    return inv;
  }
  const clamp = A.clamp;
  function view(canvas) {
    const c = canvas.getContext('2d', { alpha: false }),
      trail = [],
      events = [];
    let w,
      h,
      ratio,
      x,
      y,
      unit,
      cx,
      cy,
      camX,
      camY,
      step = 0,
      shade,
      zoom = 1,
      goalZoom = 1;
    function inverse(a, b) {
      return A.point((a - cx) / unit + camX, (b - cy) / unit + camY);
    }
    function screen(a, b) {
      return [(a - camX) * unit + cx, (b - camY) * unit + cy];
    }
    function resize() {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      ratio = Math.min(devicePixelRatio || 1, 2, Math.sqrt(2400000 / (w * h)));
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
      cx = w * 0.5;
      cy = h * (w < 740 ? 0.455 : 0.495);
      shade = c.createRadialGradient(cx, cy, Math.min(w, h) * 0.19, cx, cy, Math.hypot(w, h) * 0.55);
      shade.addColorStop(0, '#01141d00');
      shade.addColorStop(0.75, '#02121a38');
      shade.addColorStop(1, '#010f1add');
    }
    function paint(r, dt, joy) {
      const s = r.s,
        still = reduced.matches,
        t = still ? 0 : s.seconds;
      if (w !== canvas.clientWidth || h !== canvas.clientHeight) resize();
      zoom += (goalZoom - zoom) * (still ? 1 : Math.min(1, dt * 9));
      unit = clamp(Math.min(w / 770, h / 740), 0.49, 1.17) * zoom;
      const a =
        camX === undefined || !dt || still || Math.hypot(camX - s.x, camY - s.y) > 500
          ? 1
          : 1 - Math.exp(-7 * dt);
      camX = (camX ?? s.x) + (s.x - (camX ?? s.x)) * a;
      camY = (camY ?? s.y) + (s.y - (camY ?? s.y)) * a;
      const nw = inverse(0, 0),
        se = inverse(w, h),
        l = nw.x,
        b = se.y;
      c.setTransform(unit * ratio, 0, 0, unit * ratio, -nw.x * unit * ratio, -nw.y * unit * ratio);
      texture(c, l, nw.y, se.x, b, t, 1160, t * 1.9);
      c.globalAlpha = 0.24;
      texture(c, l, nw.y, se.x, b, t, 765, -t * 6);
      c.globalAlpha = 1;
      c.fillStyle = ['#0594b221', '#78c2ea29', '#bc543928', '#19123945', '#40b29919', '#7b939929'][
        r.sea.kind
      ];
      c.fillRect(l, nw.y, se.x - l, b - nw.y);
      for (const [i, j, z] of spray) {
        const px = l + ((((i * (se.x - l) + t * 4 - l * 0.7) % (se.x - l)) + (se.x - l)) % (se.x - l));
        const py = nw.y + ((((j * (b - nw.y) - nw.y * 0.8) % (b - nw.y)) + (b - nw.y)) % (b - nw.y));
        const f = Math.sin(z * 156 + t * 2.5) * 0.5 + 0.5;
        c.globalAlpha = f * 0.43;
        line(
          c,
          [
            [px - 7 * f, py + 1],
            [px, py - 1],
            [px + 9 * f, py + 2],
          ],
          '#bbf7f7',
          0.9 + z,
        );
      }
      c.globalAlpha = 1;
      for (const k of r.storms) {
        const o = A.stormAt(k, s.seconds),
          rad = o.radius;
        if (A.distance(s, o) > Math.hypot(w, h) / unit + rad) continue;
        glow(c, o.x, o.y, rad * 1.15, '#071024f5');
        c.save();
        c.translate(o.x, o.y);
        for (let j = 0; j < 34; j++) {
          c.rotate(0.414);
          c.beginPath();
          c.arc(0, 0, rad * (1 - j / 38), t * 0.37, t * 0.37 + 2.48);
          c.strokeStyle = '#8cafce2d';
          c.lineWidth = 4 + j * 0.28;
          c.stroke();
        }
        c.setLineDash([10, 10]);
        circle(c, 0, 0, rad, '#ff805595', 2);
        c.restore();
        label(c, '风暴区', o.x, o.y - rad * 0.8, 13 / unit, '#ffad8b');
      }
      if (r.ping) {
        const f = (s.seconds - r.ping.at) / 2.5;
        if (f >= 1) r.ping = null;
        else {
          c.globalAlpha = 1 - f;
          circle(c, r.ping.x, r.ping.y, r.ping.radius * f, cyan, 3, '#16faff16');
          c.globalAlpha = 1;
        }
      }
      const target = s.route || A.target(r);
      c.save();
      c.setLineDash([9 / unit, 10 / unit]);
      c.lineDashOffset = -t * 24;
      line(
        c,
        [
          [s.x, s.y],
          [target.x, target.y],
        ],
        s.route ? '#ffce8bd6' : '#d8ffff69',
        1.65 / unit,
      );
      c.restore();
      if (!target.id) circle(c, target.x, target.y, 16 / unit, cyan, 1.8 / unit);
      for (const o of r.near) {
        if (o.x < l - o.size || o.x > se.x + o.size || o.y < nw.y - o.size || o.y > b + o.size) continue;
        if (o.k >= 8 && (!A.revealed(s, o) || A.used(s, o))) continue;
        locator(c, r, o, o.x, o.y, t, o.size, unit);
      }
      if (!still && r.speed > 11 && s.seconds > step) {
        step = s.seconds + 0.044;
        trail.push({
          x: s.x - 47 * Math.cos(s.angle),
          y: s.y - 47 * Math.sin(s.angle),
          a: s.angle,
          born: s.seconds,
          p: r.speed,
        });
      }
      while (trail.length && s.seconds - trail[0].born > 2.4) trail.shift();
      for (const v of trail) {
        const age = (s.seconds - v.born) / 2.4,
          span = 16 + age * 55;
        c.globalAlpha = (1 - age) * 0.56;
        for (const d of [-1, 1]) {
          const px = v.x - Math.sin(v.a) * span * d,
            py = v.y + Math.cos(v.a) * span * d;
          const k = Math.cos(v.born * 97) * 4;
          const ex = px + Math.cos(v.a) * 15,
            ey = py + Math.sin(v.a) * 15;
          line(
            c,
            [
              [px + k, py + k],
              [ex, ey],
            ],
            '#d0fbffbb',
            1.5 + 2 * age,
          );
          for (let j = 0; j < 6; j++) {
            const e = v.born * 92 + j * 1.9;
            circle(
              c,
              px + Math.cos(e) * 9,
              py + Math.sin(e * 1.7) * 10,
              0.9 + Math.sin(e) * 0.6 + age,
              null,
              0,
              '#e7ffff',
            );
          }
        }
        line(
          c,
          [
            [v.x, v.y],
            [v.x + Math.cos(v.a) * 13, v.y + Math.sin(v.a) * 13],
          ],
          '#9ae1db70',
          12 + age * 16,
        );
      }
      c.globalAlpha = 1;
      if (s.lives > 0 || s.job) {
        const angle = s.angle,
          dx = Math.cos(angle),
          dy = Math.sin(angle);
        const n = s.job ? 1 : Math.min(3, Math.ceil(s.lives / 55));
        for (let i = 0; i < n; i++) {
          const v = (r.escort[i] ||= { x: s.x - dx * 140, y: s.y - dy * 140, angle });
          const side = i === 1 ? -80 : i === 2 ? 80 : 0,
            off = i === 0 ? 135 : 195;
          const tx = s.x - dx * off - dy * side,
            ty = s.y - dy * off + dx * side;
          const alpha = Math.hypot(v.x - tx, v.y - ty) > 450 ? 1 : Math.min(1, dt * 3.9);
          v.x += (tx - v.x) * alpha;
          v.y += (ty - v.y) * alpha;
          v.angle += Math.atan2(Math.sin(angle - v.angle), Math.cos(angle - v.angle)) * alpha;
          ship(c, s.job ? 5 : 4, v.x, v.y, v.angle, s.job ? 133 : 75, t, r.speed);
        }
      }
      for (const f of s.foes) {
        ship(c, 3, f.x, f.y, f.angle, 117, t, 100);
        label(c, f.boss ? '封锁舰' : '猎船', f.x, f.y - 75, 13 / unit, '#feb8a6');
        c.fillStyle = '#3c201e';
        c.fillRect(f.x - 43, f.y - 59, 86, 6);
        c.fillStyle = danger;
        c.fillRect(f.x - 43, f.y - 59, (86 * f.hp) / f.total, 6);
        if (f.aim) {
          circle(c, f.aim.x, f.aim.y, 102, danger, 2, '#ff5a364c');
          circle(c, f.aim.x, f.aim.y, (102 * f.timer) / 1.25, '#ffbc8e', 3);
        }
      }
      const length = Math.max(120, Math.min(168, 102 / unit));
      ship(c, s.ship, s.x, s.y, s.angle, length, t, r.speed, true);
      if (s.quiet) circle(c, s.x, s.y, length * 0.61, '#67e8df77', 2);
      if (s.foes.length) {
        c.fillStyle = '#091c24';
        c.fillRect(s.x - 50, s.y + length * 0.58, 100, 6);
        c.fillStyle = cyan;
        c.fillRect(s.x - 50, s.y + length * 0.58, (100 * s.hull) / A.stats(s).hp, 6);
      }
      for (let i = events.length - 1; i >= 0; i--) {
        const e = events[i],
          f = (s.seconds - e.born) / e.life;
        if (f >= 1) {
          events.splice(i, 1);
          continue;
        }
        if (e.type === 'salvo') {
          const x = e.x + (e.to.x - e.x) * f,
            y = e.y + (e.to.y - e.y) * f;
          glow(c, x, y, 19, '#ffa54dfa');
          circle(c, x, y, 4, null, 1, '#fff4cd');
        } else if (e.type === 'loot') {
          label(c, e.text, e.x, e.y - (58 + 42 * f) / unit, 14 / unit, cyan);
        } else {
          c.globalAlpha = 1 - f;
          glow(c, e.x, e.y, 80, '#ff7a28');
          circle(c, e.x, e.y, 83 * f, '#ffc887', 4);
          for (let n = 0; n < 16; n++)
            circle(
              c,
              e.x + spray[n][0] * 110 * f - 55 * f,
              e.y + spray[n][1] * 112 * f - 56 * f,
              5 * (1 - f),
              null,
              0,
              '#ffe89b',
            );
          c.globalAlpha = 1;
        }
      }
      c.setTransform(ratio, 0, 0, ratio, 0, 0);
      c.fillStyle = shade;
      c.fillRect(0, 0, w, h);
      if (r.storm || r.sea.kind === 1 || r.sea.kind === 3 || !s.history.length)
        rain(c, t, w, h, r.storm ? 0.54 : 0.16, r.sea.kind === 1);
      if (r.flare > 0 && !still) {
        c.fillStyle = 'rgba(248,74,39,' + r.flare * 0.57 + ')';
        c.fillRect(0, 0, w, h);
      }
      const [xx, yy] = screen(target.x, target.y),
        dx = xx - cx,
        dy = yy - cy;
      const k = Math.min(
        (cx - 36) / Math.max(1, Math.abs(dx)),
        (dy < 0 ? cy - 124 : h - cy - (w <= 750 && h > w ? 209 : 154)) / Math.max(1, Math.abs(dy)),
      );
      if (k > 0 && k < 1) {
        const x = cx + k * dx,
          y = cy + k * dy;
        circle(c, x, y, 16, '#ffd59f98', 1, '#051a24c9');
        arrow(c, x, y, Math.atan2(dy, dx), 10, gold);
        label(c, Math.round(A.distance(s, target)) + ' m', x, y + 27, 12, gold);
      }
      if (joy) {
        circle(c, joy.x, joy.y, 47, '#e1fffdaf', 1, '#07161b77');
        circle(c, joy.x + joy.dx * 31, joy.y + joy.dy * 31, 18, cyan, 2, '#defdfa88');
      }
    }
    return {
      paint,
      inverse,
      zoomBy: (k) => (goalZoom = clamp(goalZoom * k, 0.55, 1.7)),
      event: (e, s) =>
        events.push({
          ...e,
          born: s.seconds,
          life: e.type === 'salvo' ? 0.24 : e.type === 'loot' ? 1.5 : 0.75,
        }),
      reset() {
        trail.length = events.length = step = 0;
        camX = camY = undefined;
        zoom = goalZoom = 1;
      },
    };
  }
  return { view, splash, chart, ready, reduced };
})();
