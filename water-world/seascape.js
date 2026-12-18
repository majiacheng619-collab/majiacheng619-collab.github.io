'use strict';
const Seascape = (() => {
  const A = Raid,
    pi = Math.PI,
    tau = 2 * pi,
    cyan = '#76ebe2',
    gold = '#ffb463',
    danger = '#ff775b';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const images = {};
  const preload = (keys) =>
    Promise.all(
      keys.map((key) => {
        const tex = (images[key] = new Image());
        tex.src = getComputedStyle(document.querySelector('#textures .' + key))
          .backgroundImage.slice(4, -1)
          .replace(/^["']|["']$/g, '');
        return tex.decode().catch(() => {});
      }),
    );
  const ready = preload(['sea', 'ships']);
  let rest;
  const load = () =>
    (rest ??= Promise.all([ready, preload(['shore', 'bay', 'equipment', 'docks', 'freight'])]));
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
    g.addColorStop(1, col.startsWith('#') ? col.slice(0, 7) + '00' : 'transparent');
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
  // The berth and battlefield share the same hulls, water, turret hardware and navigation lights.
  let pier;
  function jetty() {
    const bitmap = document.createElement('canvas');
    bitmap.width = 744;
    bitmap.height = 2200;
    const c = bitmap.getContext('2d'),
      rnd = A.random(42281);
    c.translate(52, 0);
    function slab(x, y, w, h, col) {
      c.fillStyle = col;
      c.fillRect(x, y, w, h);
    }
    slab(-15, 0, 712, 2200, '#08161b');
    for (let i = 0; i < 12; i++)
      for (let j = 0; j < 4; j++) {
        const x = j * 185,
          y = i * 186,
          g = c.createLinearGradient(x, y, x + 100, y + 170);
        g.addColorStop(0, '#707679');
        g.addColorStop(1, rnd() < 0.5 ? '#595b58' : '#535e61');
        slab(x, y, 183, 184, g);
        slab(x, y, 183, 3, '#92938a');
        slab(x, y, 2, 183, '#8799a0');
        for (let k = 0; k < 12; k++) {
          const u = x + 12 + rnd() * 153,
            v = y + 12 + rnd() * 157;
          if (k < 8) circle(c, u, v, 2, null, 0, '#354145');
          else glow(c, u, v, 18 + rnd() * 57, k % 2 ? '#9c77503d' : '#1e302e50');
        }
      }
    slab(0, 0, 18, 2200, '#151e1c');
    slab(47, 0, 4, 2200, '#ece2b9');
    slab(273, 0, 7, 2200, '#aea48f');
    for (let j = 0; j < 2200; j += 34)
      line(
        c,
        [
          [0, j],
          [18, j + 13],
          [18, j + 28],
          [0, j + 15],
        ],
        null,
        0,
        '#f0a750',
      );
    for (let j = 0; j < 2200; j += 174) {
      slab(15, j + 3, 23, 113, '#252f33');
      slab(17, j + 5, 19, 107, '#515b60');
      for (let k = 0; k < 10; k++) slab(17, j + 7 + k * 10, 19, 3, '#152225');
      for (const y of [j + 6, j + 108]) circle(c, 27, y, 2, null, 0, '#a7a78b');
    }
    for (let j = 30; j < 2200; j += 99) {
      circle(c, -7, j + 5, 26, null, 0, '#0c1820e0');
      circle(c, -7, j, 23, '#101b1d', 9);
      circle(c, -7, j, 22, '#55636a', 1.6);
      line(
        c,
        [
          [-30, j - 5],
          [15, j + 8],
        ],
        '#9e865d',
        2,
      );
    }
    for (let j = 0; j < 2200; j += 170) slab(241, j, 4, 89, '#e0dece');
    for (const j of [475, 1110, 1750]) {
      c.save();
      c.translate(132, j);
      c.rotate(-pi / 2);
      c.textAlign = 'center';
      c.fillStyle = '#ede2c391';
      c.font = 'bold 62px monospace';
      c.fillText('PIER  /  07', 0, 0);
      c.restore();
    }
    for (let i = 0; i < 2200; i += 248) {
      const col = ['#753526', '#42525e', '#907348', '#495b60'][Math.floor(rnd() * 4)];
      const x = 357 + rnd() * 15;
      c.save();
      c.shadowBlur = 29;
      c.shadowColor = '#09161fd9';
      c.shadowOffsetX = -18;
      c.shadowOffsetY = 18;
      slab(x, i, 109, 237, col);
      c.restore();
      for (let y = i; y < i + 228; y += 9) {
        slab(x + 7, y + 6, 95, 3, '#00000070');
        slab(x + 8, y + 9, 94, 1.7, '#f3ebd478');
      }
      slab(x + 1, i + 2, 3, 232, '#acb4a54d');
      for (let j = 0; j < 8; j++) {
        circle(c, 529 + (j % 2) * 36, i + 67 + Math.floor(j / 2) * 37, 18, '#202b2b', 2, '#8e492a');
        circle(c, 525 + (j % 2) * 36, i + 67 + Math.floor(j / 2) * 37, 16, '#bc844b', 2, '#995838');
      }
    }
    for (let j = 0; j < 80000; j++) {
      const x = rnd() * 700,
        y = rnd() * 2200;
      slab(x, y, 1 + rnd() ** 6 * 11, rnd() * 2.4, j % 3 ? '#111b1e45' : '#dddedd35');
    }
    for (let i = -2; i <= 2; i++) {
      const y = 1100 + i * 390;
      slab(7, y - 18, 35, 44, '#17262c');
      slab(12, y - 16, 26, 33, '#b09253');
      circle(c, 21, y, 13, '#0f2024', 4, '#303b39');
      circle(c, 19, y - 2, 9, '#adb4a0', 2, '#4c5e63');
    }
    return bitmap;
  }
  function gunMount(c, x, y, a, k, s, kick = 0) {
    c.save();
    c.translate(x, y);
    c.rotate(a);
    c.scale(s, s);
    const twin = k === 1,
      r = [10, 12, 14, 16][k],
      len = [30, 34, 43, 49][k];
    circle(c, 1, 2, r + 3, '#0d1a1c', 2, '#202d32');
    circle(c, 0, 0, r, '#bec0a9', 1.7, '#435256');
    for (const dy of twin ? [-4, 4] : [0]) {
      const size = k >= 2 ? 7 : 4;
      c.fillStyle = '#101b20';
      c.fillRect(0, dy - size / 2, len - 5 * kick, size + 1);
      c.fillStyle = '#aabcc3';
      c.fillRect(2, dy - size / 2, len - 5 * kick, 1.6);
      c.fillStyle = '#263537';
      c.fillRect(len - 6 - 5 * kick, dy - size / 2 - 1, 8, size + 2);
      c.fillStyle = '#d5c4a7';
      c.fillRect(len - 3 - 5 * kick, dy - size / 2 - 1, 1, size + 2);
    }
    line(
      c,
      [
        [-r + 1, -r * 0.65],
        [r * 0.65, -r * 0.65],
        [r, 0],
        [r * 0.65, r * 0.65],
        [-r + 1, r * 0.65],
      ],
      '#162225',
      1.6,
      '#818b87',
    );
    c.fillStyle = '#47595c';
    c.fillRect(-r + 3, -4, 8, 8);
    c.fillStyle = '#ffbb61';
    c.fillRect(2, -4, 2, 8);
    c.restore();
  }
  function splash(canvas, t, s) {
    const c = canvas.getContext('2d'),
      w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    const d = Math.min(devicePixelRatio || 1, 1.7, Math.sqrt(1950000 / (w * h)));
    if (canvas.width !== Math.round(w * d) || canvas.height !== Math.round(h * d)) {
      canvas.width = Math.round(w * d);
      canvas.height = Math.round(h * d);
    }
    if (reduced.matches) t = 0;
    c.setTransform(d, 0, 0, d, 0, 0);
    const mobile = h > w,
      x = w * (mobile ? 0.52 : 0.68),
      y = mobile ? (h - Math.min(342, h * 0.46) + 63) * 0.51 : h * 0.48;
    const size = mobile
      ? Math.min(w * 0.86, (h - Math.min(312, h * 0.46)) * 0.86)
      : Math.min(h * 0.735, w * 0.475);
    const roll = (mobile ? 0.81 : 0.55) + 0.009 * Math.sin(t * 0.7);
    texture(c, 0, 0, w, h, t, Math.max(788, w * 0.79), 5 * Math.sin(t * 0.43));
    c.globalAlpha = 0.26;
    texture(c, 0, 0, w, h, t, 621, -t * 5);
    c.globalAlpha = 1;
    glow(c, x, y, size * 0.87, '#056f859c');
    c.save();
    c.translate(x, y);
    c.rotate(mobile ? 0.81 : 0.55);
    c.scale(size / 630, size / 630);
    const edge = 206;
    if (!pier) pier = jetty();
    c.fillStyle = '#0419218c';
    c.fillRect(edge - 41, -1100, 200, 2200);
    c.drawImage(pier, edge - 52, -1100);
    for (let i = -2; i <= 2; i++) {
      const m = i * 390;
      glow(c, edge + 9, m - 29, 127, '#ff991e8c');
      glow(c, edge + 9, m - 29, 33, '#ffa428f1');
      circle(c, edge + 9, m - 29, 5, null, 0, '#fff8bf');
      for (let j = 0; j < 11; j++) {
        const xx = 165 - ((j * 11 + t * 5) % 91),
          yy = m + j * 3 + 19 * Math.sin(j + 1.5 * t);
        line(
          c,
          [
            [xx, yy],
            [xx + 4, yy + 11],
          ],
          '#fdcf783d',
          2.5,
        );
      }
    }
    for (const k of [-1, 1]) {
      const points = [
        [43, k * 228],
        [123, k * 317 + 3 * Math.sin(t)],
        [edge + 21, k * 390],
      ];
      line(c, points, '#081b1d', 6);
      line(c, points, '#ab966e', 3);
    }
    c.restore();
    for (let i = 0; i < spray.length; i++) {
      const [a, b, z] = spray[i],
        xx = a * w,
        yy = b * h,
        alpha = Math.max(0, Math.sin(t * (1.12 + z) + 53 * b));
      if ((xx - x) * Math.cos(roll) + (yy - y) * Math.sin(roll) > size * 0.24) continue;
      c.globalAlpha = 0.61 * alpha;
      line(
        c,
        [
          [xx, yy],
          [xx + z * 8, yy - 3 * z],
        ],
        '#c1feff',
        1.45,
      );
    }
    c.globalAlpha = 1;
    const xx = x + size * 0.009 * Math.sin(t * 0.82),
      yy = y + size * 0.005 * Math.cos(t * 0.95);
    const a = -pi / 2 + roll;
    c.save();
    c.translate(xx, yy);
    c.rotate(roll);
    c.scale(size / 630, size / 630);
    for (const sign of [-1, 1]) {
      for (let j = 0; j < 82; j++) {
        const b = (j + 1) / 83,
          k = 5 * Math.sin(7 * b + t);
        c.globalAlpha = 0.16 + 0.14 * Math.cos(j * 46 + t * 1.88);
        circle(
          c,
          sign * (Math.sin(b * pi) ** 0.38 * (s.ship === 0 ? 92 : s.ship === 1 ? 68 : 105) + k),
          520 * b - 260 + 2 * Math.sin(j * 55),
          0.8 + (j % 4),
          null,
          0,
          '#9ceae0',
        );
      }
    }
    c.restore();
    ship(c, s.ship, xx, yy, a, size, t, 0);
    gunMount(
      c,
      xx + Math.cos(a) * size * 0.255,
      yy + Math.sin(a) * size * 0.255,
      a + 0.16 + 0.12 * Math.sin(t * 0.47),
      s.gun,
      size / 254,
    );
    for (const k of [-1, 1]) {
      const x0 = xx + Math.cos(roll) * k * size * 0.102,
        y0 = yy + Math.sin(roll) * k * size * 0.102;
      glow(c, x0, y0, 25, k === 1 ? '#a2ffc7cf' : '#ff5b308f');
      circle(c, x0, y0, 2.4, null, 0, '#ffffff');
    }
    c.save();
    c.globalAlpha = 0.46;
    rain(c, t, w, h, 0.09);
    c.restore();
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

  const range = A.limit,
    lootTints = Coast.colors;
  const clear = '#7bffc4';
  function box(c, k, x, y, w) {
    const k0 = A.goods[k][2],
      side = k0 < 9 ? 3 : 4;
    const tex = k0 < 9 ? images.equipment : images.freight;
    if (!tex?.naturalWidth) return;
    const cell = k0 < 9 ? k0 : k0 - 9,
      u = tex.naturalWidth / side;
    c.save();
    c.globalCompositeOperation = 'lighten';
    c.translate(x, y);
    c.beginPath();
    c.roundRect(-w / 2, -w / 2, w, w, 6);
    c.clip();
    c.drawImage(
      tex,
      (cell % side) * u + 2,
      Math.floor(cell / side) * u + 2,
      u - 4,
      u - 4,
      -w / 2,
      -w / 2,
      w,
      w,
    );
    c.restore();
  }
  function chart(canvas, r, mini = false) {
    const c = canvas.getContext('2d'),
      w = canvas.width,
      h = canvas.height;
    const u = w / (mini ? 2440 : 2 * range + 440),
      z = mini ? 2 : 1;
    const project = (o) => [w / 2 + (o.x - (mini ? r.x : 0)) * u, h / 2 + (o.y - (mini ? r.y : 0)) * u];
    c.fillStyle = '#05212c';
    c.fillRect(0, 0, w, h);
    c.save();
    if (Ocean.bay(r) && images.bay?.naturalWidth) {
      const [x, y] = project({ x: -range, y: -range });
      c.globalAlpha = mini ? 0.52 : 0.9;
      c.drawImage(images.bay, x, y, range * 2 * u, range * 2 * u);
      c.globalAlpha = 1;
    }
    if (mini) {
      circle(c, w / 2, h / 2, w * 0.49, '#9dd8cd81', 3);
      c.clip();
      for (let i = 1; i < 4; i++) circle(c, w / 2, h / 2, i * w * 0.125, '#82aeb85a', 1);
      const a = r.seconds * 1.5;
      line(
        c,
        [
          [w / 2, h / 2],
          [w / 2 + Math.cos(a) * w * 0.5, h / 2 + Math.sin(a) * w * 0.5],
        ],
        '#75e6da83',
        2,
      );
    } else {
      for (let i = -3; i <= 3; i++) {
        line(
          c,
          [
            [w / 2 + i * 500 * u, 0],
            [w / 2 + i * 500 * u, h],
          ],
          '#9ad1f11c',
          1.5,
        );
        line(
          c,
          [
            [0, h / 2 + i * 500 * u],
            [w, h / 2 + i * 500 * u],
          ],
          '#9ad1f11c',
          1.5,
        );
      }
      const a = w / 2 - range * u;
      c.lineWidth = 1.6;
      c.strokeStyle = '#88c5dc77';
      c.strokeRect(a, a, w - 2 * a, h - 2 * a);
      label(c, '北', w / 2, 20, 18, '#9bced8');
    }
    for (const o of r.rocks) {
      const [x, y] = project(o);
      if (mini) circle(c, x, y, o.size * u, null, 0, '#7591968c');
      else structure(c, o.k, x, y, 2.1 * o.size * u);
    }
    if (Ocean.sitesFor(r).length) {
      for (const s of Ocean.sitesFor(r)) {
        const [x, y] = project(s),
          used = r.rooms?.[s.id]?.secured,
          mark = r.mark === s.id;
        const color = used ? '#71f6ac' : s.lock ? '#ffe188' : '#8be4ff';
        const size = mini ? 4 : 8;
        c.fillStyle = color;
        c.strokeStyle = '#00212e';
        c.lineWidth = 2;
        c.fillRect(x - size, y - size, 2 * size, 2 * size);
        c.strokeRect(x - size, y - size, 2 * size, 2 * size);
        if (mark) circle(c, x, y, mini ? 9 : 18, '#fff', 3);
      }
      if (!mini && !Ocean.bay(r))
        for (const s of Ocean.sitesFor(r)) {
          const [x, y] = project(s);
          label(c, s.name, x, y - 18, 19, '#bfeeff');
        }
      if (!mini && Ocean.bay(r))
        for (let i = 0; i < Coast.areas.length; i++) {
          const [x, y] = project(Coast.labels[i]);
          label(c, Coast.areas[i][0], x, y, 24, '#fff5da');
        }
    }
    const moving = A.runner(r);
    if (moving) {
      c.setLineDash([10, 7]);
      line(c, [moving, ...A.lane.slice(moving.leg)].map(project), '#ffbc62ca', mini ? 1 : 3);
      c.setLineDash([]);
    }
    for (const o of r.mines) circle(c, ...project(o), Math.max(4, u * 97), '#fb745d', 2, '#ff4e3440');
    for (const o of r.loot)
      if (o.k !== 6) diamond(c, ...project(o), mini ? 4 : 6, lootTints[A.goods[o.k][3]]);
    c.setLineDash([10, 8]);
    line(
      c,
      [project(r), project(A.aimPoint(r))],
      r.mark === 'flag' || r.mark === 'runner' || r.mark === 'watch'
        ? gold
        : typeof r.mark === 'number'
          ? '#8be4ff'
          : clear,
      2,
    );
    c.setLineDash([]);
    if (r.fleet) {
      for (const b of r.fleet.buoys) {
        const [x, y] = project(b);
        circle(c, x, y, Math.max(9, u * 205), b.progress === 1 ? clear : gold, 3, '#fabc593d');
        if (!mini) label(c, b.name, x, y, 20, gold);
      }
      for (const a of r.fleet.allies) if (a.hp > 0) circle(c, ...project(a), mini ? 5 : 7, null, 0, cyan);
    }
    if (r.sealed && Tide.front(r) < 1900) {
      let y = project({ x: 0, y: Tide.front(r) })[1];
      c.fillStyle = '#170c27ba';
      c.fillRect(0, y, w, Math.max(0, h - y));
    }
    for (const [i, o] of r.gates.entries()) {
      const [x, y] = project(o);
      circle(c, x, y, 162 * u, clear, 3, '#3ae8a831');
      if (!mini) label(c, o.name + ' · ' + o.time + '秒', x, y + 50, 22, clear);
    }
    for (const e of r.enemies) {
      if (!A.visible(r, e)) continue;
      if (e.kind === 4) {
        const [x, y] = project(e);
        diamond(c, x, y, mini ? 12 : 19, gold);
        if (!mini) label(c, '灰鲭号', x, y - 32, 24, gold);
      } else arrow(c, ...project(e), e.dir, mini ? 8 : 12, danger);
    }
    if (!r.cargo.includes(6)) {
      const flag = r.enemies.find((e) => e.kind === 3),
        o = flag || r.loot.find((o) => o.k === 6);
      if (o) {
        const [x, y] = project(o);
        diamond(c, x, y, mini ? 13 : 19, gold);
        if (!mini) label(c, flag ? A.maps[r.zone][1] : '港钥', x, y - 28, 22, gold);
      }
    }
    const [x, y] = project(r);
    circle(c, x, y, A.guns[r.gun].range * u, '#82e9ed57', 1.5);
    arrow(c, x, y, r.dir, mini ? 14 : 20, '#eefcf6');
    c.restore();
  }
  function brief(canvas, r, t) {
    chart(canvas, r);
    const c = canvas.getContext('2d'),
      w = canvas.width,
      s = w / (range * 2 + 440);
    const pos = (o) => [w * 0.5 + o.x * s, w * 0.5 + o.y * s],
      p = pos(r);
    const goals = [p, pos(A.aimPoint(r)), pos(A.nearest(A.aimPoint(r), r.gates))];
    const progress = reduced.matches ? 2 : Math.min(2, t * 0.41);
    for (let i = 0; i < 2; i++) {
      if (progress < i) break;
      const k = Math.min(1, progress - i),
        from = goals[i],
        to = goals[i + 1];
      const dest = from.map((v, n) => v + (to[n] - v) * k);
      c.setLineDash([13, 7]);
      line(c, [from, dest], i ? clear : gold, 4);
      c.setLineDash([]);
      circle(c, ...dest, 9, '#062637', 3, '#fff8d9');
      if (k === 1) circle(c, ...to, 27 + 6 * Math.sin(t * 4), i ? clear : gold, 3);
    }
    if (!reduced.matches) {
      c.save();
      c.beginPath();
      c.rect(0, 0, w, w);
      c.clip();
      const k = (t % 2.5) / 2.5;
      circle(c, ...p, 910 * k, 'rgba(148,233,229,' + (0.8 - 0.8 * k) + ')', 4);
      c.restore();
    }
  }
  // Reconstruct a debrief from the recorded positions and actual events of this run.
  function wakeMap(canvas, r, o, phase = 1) {
    const c = canvas.getContext('2d'),
      w = canvas.width,
      h = canvas.height;
    const trace = o.path;
    if (!trace?.length) return;
    const xs = trace.map((p) => p[0]),
      ys = trace.map((p) => p[1]);
    const x0 = Math.min(...xs),
      x1 = Math.max(...xs),
      y0 = Math.min(...ys),
      y1 = Math.max(...ys);
    const z = Math.min(w / Math.max(1650, x1 - x0 + 510), h / Math.max(740, y1 - y0 + 380));
    const X = (x0 + x1) * 0.5,
      Y = (y0 + y1) * 0.5;
    const pt = (x, y) => [w * 0.5 + (x - X) * z, h * 0.5 + (y - Y) * z];
    c.fillStyle = '#012631';
    c.fillRect(0, 0, w, h);
    const base = Ocean.bay(r) ? images.bay : images.sea;
    if (base.naturalWidth) c.drawImage(base, ...pt(-range, -range), range * 2 * z, range * 2 * z);
    for (const a of r.rocks) structure(c, a.k, ...pt(a.x, a.y), a.size * 1.8 * z);
    c.fillStyle = '#00151f5c';
    c.fillRect(0, 0, w, h);
    for (const a of r.gates) circle(c, ...pt(a.x, a.y), 162 * z, clear, 3, '#4ee09933');
    const list = trace.slice(0, Math.max(1, Math.ceil(trace.length * phase))).map((p) => pt(...p));
    c.lineJoin = 'round';
    line(c, list, '#001217', 10);
    line(c, list, '#ffbf64', 4);
    circle(c, ...list[0], 9, '#04151c', 3, 'white');
    for (const [x, y, k, t] of o.marks)
      if (k !== 'end' && t <= phase * o.seconds) {
        const [a, b] = pt(x, y);
        if (k === 'kill') {
          line(
            c,
            [
              [a - 9, b - 9],
              [a + 9, b + 9],
            ],
            '#ff7b67',
            5,
          );
          line(
            c,
            [
              [a - 9, b + 9],
              [a + 9, b - 9],
            ],
            '#ff7b67',
            5,
          );
        } else diamond(c, a, b, 18, gold);
      }
    const end = list.at(-1),
      color = phase < 1 ? '#fff' : o.won ? clear : '#ff7761';
    circle(c, ...end, 15, color, 4, '#051621');
    circle(c, ...end, 6, null, 0, color);
  }
  // White water follows recorded steering, so the stern wake bends through turns.
  function foam(c, trail, t) {
    if (trail.length < 2) return;
    c.save();
    c.lineCap = 'round';
    for (let i = 1; i < trail.length; i++) {
      const o = trail[i],
        p = trail[i - 1],
        u = Math.max(0, (t - o.time) / 2.05);
      if (u > 1) continue;
      for (const k of [-1, 1]) {
        const spread = 16 + 61 * u + 3 * Math.sin(66 * o.time);
        const offset = (b, n) => [
          b.x - k * Math.sin(b.dir) * n - 34 * Math.cos(b.dir),
          b.y + k * Math.cos(b.dir) * n - 34 * Math.sin(b.dir),
        ];
        const head = offset(o, spread),
          tail = offset(p, spread + 2);
        c.globalAlpha = 0.18 * (1 - u);
        line(c, [head, tail], '#8ee9dd', 21 + u * 19);
        c.globalAlpha = 0.56 * (1 - u) ** 2;
        line(c, [head, tail], '#e2fffb', 3 + 5 * Math.cos(i * 8) ** 2);
        c.globalAlpha = 0.21 * (1 - u);
        line(c, [offset(o, 4), offset(p, 7)], '#b6f7f0', 16 * (1 - u) + 7);
        c.globalAlpha = 0.52 * (1 - u);
        for (let j = 0; j < 3; j++) {
          const d = offset(o, spread + 18 * Math.sin(o.time * 93 + j * 4));
          circle(c, d[0] + 7 * Math.sin(i + j), d[1], 1.6 + j * 0.62, null, 0, '#e7fffe');
        }
      }
    }
    c.restore();
  }
  function blast(c, e, u) {
    const { x, y } = e;
    const a = Math.min(1, u * 3);
    if (u < 0.49) {
      c.save();
      c.globalAlpha = 1 - u * 2;
      glow(c, x, y, 150 + u * 183, '#ff7e26f5');
      c.restore();
      circle(c, x, y, Math.pow(u, 0.54) * 215, 'rgba(222,255,232,' + (0.78 - u * 1.56) + ')', 3);
    }
    for (let j = 0; j < 21; j++) {
      const angle = j * 2.399,
        k = 1 - (1 - u) ** 4;
      const d = k * (23 + (j % 8) * 16),
        xx = x + d * Math.cos(angle) - u * 52,
        yy = y + d * Math.sin(angle) - u * 67;
      const radius = (18 + (j % 8) * 5) * (0.38 + k);
      glow(c, xx, yy, radius, j % 3 === 0 ? '#151a1ef7' : '#28353fec');
      if (j % 3 && u < 0.64) glow(c, xx, yy, radius * (1.2 - u * 1.8), j % 2 ? '#ff6411e8' : '#ffba34f4');
      if (u < 0.34)
        glow(c, x + d * 0.51 * Math.cos(angle), y + d * 0.51 * Math.sin(angle), 49 - u * 122, '#ffdf8bea');
    }
    for (let j = 0; j < 46; j++) {
      const angle = j * 2.39 + 1,
        k = 1 - (1 - u) ** 3,
        rad = 43 + (j % 9) * 19;
      const dx = Math.cos(angle) * rad,
        dy = Math.sin(angle) * rad;
      const xx = x + dx * k,
        yy = y + dy * k - 45 * Math.sin(pi * u);
      c.globalAlpha = Math.max(0, 1 - u * 1.8);
      line(
        c,
        [
          [xx, yy],
          [xx - dx * 0.089, yy - dy * 0.092 + 3],
        ],
        j % 3 ? '#ffe19a' : '#fff',
        j % 2 ? 2.3 : 1.6,
      );
    }
  }

  function view(canvas) {
    const c = canvas.getContext('2d', { alpha: false });
    let w = 0,
      h = 0,
      ratio,
      unit,
      cx,
      cy,
      X,
      Y,
      shade,
      seaTime = 0,
      flash = 0;
    const fx = [],
      trail = [];
    const inverse = (x, y) => ({ x: (x - cx) / unit + X, y: (y - cy) / unit + Y });
    const screen = (o) => [cx + (o.x - X) * unit, cy + (o.y - Y) * unit];
    function resize() {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      ratio = Math.min(devicePixelRatio || 1, 2, Math.sqrt(2200000 / (w * h)));
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
      cx = w / 2;
      cy = h * (h > w * 1.12 ? 0.493 : 0.52);
      unit = Math.min(1.06, Math.max(0.365, Math.min(w / 804, h / 1004)));
      shade = c.createRadialGradient(cx, cy, Math.min(w, h) * 0.14, cx, cy, Math.hypot(w, h) * 0.6);
      shade.addColorStop(0, '#01152100');
      shade.addColorStop(0.68, '#02121a25');
      shade.addColorStop(1, '#00141cdc');
    }
    function burst(event) {
      const { type } = event;
      if (type === 'damage' || type === 'kill' || type === 'blast') flash = 0.24;
      if (type === 'fire') flash = Math.max(flash, event.val > 1 ? 0.13 : 0.048);
      if (
        ['fire', 'hit', 'damage', 'loot', 'splash', 'heal', 'kill', 'ping', 'blast', 'crit'].includes(type)
      ) {
        const life =
          { fire: 0.095, hit: 0.36, kill: 1.66, blast: 1, crit: 0.25, splash: 0.65, damage: 0.74 }[type] ||
          1.1;
        fx.push({ ...event, age: 0, life });
      }
    }
    function reset() {
      fx.length = trail.length = 0;
      X = Y = undefined;
      ((seaTime = 0), (flash = 0));
    }
    function drawEffects(r, dt) {
      for (let i = fx.length - 1; i >= 0; i--) {
        const e = fx[i],
          u = e.age / e.life;
        e.age += dt;
        if (u >= 1) {
          fx.splice(i, 1);
          continue;
        }
        const x = e.x,
          y = e.y;
        c.save();
        c.globalAlpha = 1 - u * u;
        if (e.type === 'fire') {
          const a = r.gunDir,
            d = 53;
          glow(c, x + Math.cos(a) * d, y + Math.sin(a) * d, 44, '#ffbf66fc');
          circle(c, x + Math.cos(a) * d, y + Math.sin(a) * d, 9, null, 0, '#fffad6');
        } else if (e.type === 'kill' || e.type === 'blast') {
          blast(c, e, u);
        } else if (e.type === 'crit') {
          label(c, e.msg, e.x, e.y - 96 / unit, 13 / unit, gold);
        } else if (e.type === 'splash') {
          for (let j = 0; j < 19; j++) {
            const a = j * 2.37,
              d = e.val * u * (0.46 + (j % 5) * 0.19);
            circle(
              c,
              x + d * Math.cos(a),
              y + Math.sin(a) * d - Math.sin(u * pi) * (j % 8) * 10,
              3 + (j % 6),
              null,
              0,
              '#d2fcfbcb',
            );
          }
          circle(c, x, y, e.val * u, '#dbf8f7ad', 3);
        } else if (e.type === 'ping') {
          circle(c, x, y, 550 * u, '#ff9051bb', 5);
        } else {
          const v =
            e.type === 'damage' ? danger : e.type === 'loot' ? gold : e.type === 'heal' ? clear : '#fff4cf';
          if (e.type === 'hit') {
            glow(c, x, y, 65, '#ffae46de');
            for (let n = 0; n < 10; n++) {
              const k = n * 2.4 + e.x,
                dx = Math.cos(k) * (42 + n * 7),
                dy = Math.sin(k) * (42 + n * 7);
              line(
                c,
                [
                  [x + dx * u, y + dy * u],
                  [x + dx * (u + 0.13), y + dy * (u + 0.13)],
                ],
                '#ffd797',
                2,
              );
            }
          }
          label(
            c,
            e.msg,
            x + (e.type === 'hit' ? 52 : 0) / unit,
            y - (44 + 35 * u) / unit,
            (e.type === 'damage' ? 19 : 13) / unit,
            v,
          );
        }
        c.restore();
      }
    }
    function gate(o, i, r, t) {
      c.save();
      c.translate(o.x, o.y);
      circle(c, 0, 0, 162, clear, 3 / unit, '#54fac82c');
      circle(c, 0, 0, 151 - ((t * 27) % 100), '#adffdf4d', 3);
      for (let j = 0; j < 8; j++) {
        const a = (j * pi) / 4;
        glow(c, 162 * Math.cos(a), 162 * Math.sin(a), 25, '#4df8bdce');
        circle(c, 162 * Math.cos(a), 162 * Math.sin(a), 5, null, 0, '#d5ffdc');
      }
      structure(c, 3, 0, -235, 152);
      if (r.exit === i) {
        c.beginPath();
        c.arc(0, 0, 150, -pi / 2, -pi / 2 + (tau * r.hold) / o.time);
        c.strokeStyle = clear;
        c.lineWidth = 7 / unit;
        c.stroke();
      }
      label(c, o.name + ' · 撤离', 0, -178, 14 / unit, clear);
      c.restore();
    }
    function pin(o, name, col, r, dy = 0) {
      let [x, y] = screen(o);
      y += dy;
      const a = Math.atan2(y - cy, x - cx);
      const top = h < 490 ? 70 : 107,
        bot = h - (h < 520 ? 82 : w < 800 ? 155 : 118);
      const edge = x < 42 || x > w - 42 || y < top || y > bot;
      if (edge) {
        const k = Math.min(
          Math.abs((w / 2 - 29) / (x - cx || 0.0001)),
          Math.abs(((y > cy ? bot : top) - cy) / (y - cy || 0.0001)),
        );
        x = cx + (x - cx) * k;
        y = cy + (y - cy) * k;
        arrow(c, x, y, a, 11, col);
        const tx = Math.max(42, Math.min(w - 42, x)),
          ty = y + (y < cy ? 17 : -30);
        label(c, name, tx, ty, 12, col);
        label(c, Math.round(A.distance(o, r) * 0.14) + ' m', tx, ty + 14, 11, '#f2f3eb');
      }
    }
    let ashore = false;
    function paint(r, dt, joy, aim = null) {
      if (ashore !== (r.foot != null)) {
        ashore = !ashore;
        reset();
        resize();
      }
      if (w !== canvas.clientWidth || h !== canvas.clientHeight) resize();
      if (ashore) {
        seaTime += dt;
        const m = r.marine;
        unit = Math.max(0.56, Math.min(1.37, w / 558, h / 726));
        cy = h * (h > w ? 0.534 : 0.55);
        const rate = reduced.matches ? 1 : Math.min(1, dt * 10);
        X = X == null ? m.x : X + (m.x + Math.cos(m.dir) * 28 - X) * rate;
        Y = Y == null ? m.y : Y + (m.y + Math.sin(m.dir) * 42 - Y) * rate;
        const l = inverse(0, 0);
        c.setTransform(unit * ratio, 0, 0, unit * ratio, -l.x * unit * ratio, -l.y * unit * ratio);
        texture(c, l.x, l.y, l.x + w / unit, l.y + h / unit, seaTime, 1090, seaTime * 4);
        Quay.draw(c, r, { ...l, w: w / unit, h: h / unit, u: unit, t: seaTime }, { ship });
        c.setTransform(ratio, 0, 0, ratio, 0, 0);
        c.fillStyle = shade;
        c.fillRect(0, 0, w, h);
        if (joy) {
          circle(c, joy.x, joy.y, 46, '#e5fffe9a', 1.5, '#0c222797');
          circle(c, joy.x + joy.dx * 37, joy.y + joy.dy * 37, 19, '#fff', 1, '#ffffff72');
        }
        return;
      }
      seaTime += dt;
      const t = reduced.matches ? 0 : seaTime,
        lock = A.target(r);
      flash = Math.max(0, flash - dt);
      const shake = reduced.matches ? 0 : flash * 17;
      const move = reduced.matches ? 0 : Math.min(1, dt * 5.8);
      const ahead = (v, x) => Math.max(-86, Math.min(86, v * 0.36 + (x || 0) * 0.12));
      X =
        X === undefined || !move
          ? r.x
          : X + move * (r.x + ahead(r.vx, lock?.x - r.x) - X) + Math.sin(t * 135) * shake;
      Y =
        Y === undefined || !move
          ? r.y
          : Y + move * (r.y + ahead(r.vy, lock?.y - r.y) - Y) + Math.cos(t * 184) * shake;
      const l = inverse(0, 0),
        b = inverse(w, h),
        on = (o, s = 230) => o.x > l.x - s && o.x < b.x + s && o.y > l.y - s && o.y < b.y + s;
      c.setTransform(unit * ratio, 0, 0, unit * ratio, -l.x * unit * ratio, -l.y * unit * ratio);
      texture(c, l.x, l.y, b.x, b.y, t, 1100, t * 2);
      if (Ocean.bay(r) && images.bay?.naturalWidth)
        c.drawImage(images.bay, -range, -range, range * 2, range * 2);
      c.globalAlpha = r.zone ? 0.25 : 0.26;
      texture(c, l.x, l.y, b.x, b.y, t, 879, -t * 7);
      c.globalAlpha = 1;
      c.fillStyle = ['#0c667c16', '#95cde535', '#1713343a'][r.zone];
      c.fillRect(l.x, l.y, b.x - l.x, b.y - l.y);
      c.save();
      c.strokeStyle = '#ff945a9c';
      c.lineWidth = 5;
      c.setLineDash([24, 14]);
      c.strokeRect(-range, -range, range * 2, range * 2);
      c.beginPath();
      c.rect(l.x - 1, l.y - 1, b.x - l.x + 2, b.y - l.y + 2);
      c.rect(-range, -range, range * 2, range * 2);
      c.fillStyle = '#040d19a3';
      c.fill('evenodd');
      c.restore();
      for (let i = 0; i < spray.length; i++) {
        const [a, b, z] = spray[i],
          x = l.x + (((((a * w) / unit - l.x * 0.9 + t * 6) % (w / unit)) + w / unit) % (w / unit)),
          y = l.y + (((((b * h) / unit - l.y * 0.9) % (h / unit)) + h / unit) % (h / unit));
        const m = Math.max(0, Math.sin(z * 171 + t * 2.6));
        c.globalAlpha = 0.41 * m;
        line(
          c,
          [
            [x - 11 * m, y + 3],
            [x, y],
            [x + m * 5, y + 1],
          ],
          '#d7fffa',
          1.8,
        );
      }
      c.globalAlpha = 1;
      if (r.sealed) {
        if (Tide.level(r) < 0.38)
          for (const a of Tide.shoals) {
            c.setLineDash([16, 10]);
            circle(c, a.x, a.y, 145, '#ebd6a2aa', 2, '#f5da822b');
            c.setLineDash([]);
            label(c, '浅滩', a.x, a.y, 13 / unit, '#ffe1a4');
          }
        if (Tide.front(r) < 1900) {
          const y = Tide.front(r);
          c.fillStyle = '#110f21d4';
          c.fillRect(-2000, y, 4000, 4000);
          for (let j = 0; j < 4; j++)
            line(
              c,
              Array.from({ length: 101 }, (_, i) => [
                i * 40 - 2000,
                y + j * 16 + Math.sin(i * 0.48 + t * 2 + j) * 11,
              ]),
              '#a589c593',
              4,
            );
        }
      }
      if (r.fleet) {
        for (const b of r.fleet.buoys) {
          circle(c, b.x, b.y, 205, b.progress < 1 ? gold : clear, 3, '#f4b44119');
          circle(c, b.x, b.y, 24, '#131212', 6, b.progress < 1 ? gold : clear);
          glow(c, b.x, b.y, 66, '#ffcf4b95');
          label(c, b.name, b.x, b.y - 56, 14 / unit, gold);
        }
        for (const a of r.fleet.allies)
          if (a.hp > 0 && on(a)) {
            ship(c, 1, a.x, a.y, a.dir, 103, t, 32);
            label(c, '友 ' + a.hp, a.x, a.y - 65, 11 / unit, cyan);
          }
        for (const a of r.fleet.lines)
          line(
            c,
            [
              [a.x, a.y],
              [a.b, a.c],
            ],
            cyan,
            4,
          );
      }
      for (const [i, o] of r.gates.entries()) if (on(o, 340)) gate(o, i, r, t);
      for (const o of r.rocks)
        if (on(o)) {
          c.save();
          glow(c, o.x, o.y, o.size * 1.72, '#4cb5b486');
          for (let j = 0; j < 3; j++)
            circle(c, o.x, o.y, o.size * (0.86 + 0.34 * ((t * 0.3 + j / 3) % 1)), '#c5e9e83b', 2);
          c.shadowBlur = 16;
          c.shadowColor = '#000d19';
          c.shadowOffsetY = 7;
          structure(c, o.k, o.x, o.y - o.size * 0.22, o.size * 2.1);
          c.restore();
          if (o.k === 2) {
            glow(c, o.x - 31, o.y - 45, 43 + 8 * Math.sin(t * 4), '#ff6811d8');
            for (let j = 0; j < 12; j++) {
              const f = (j / 12 + t * 0.17) % 1;
              circle(
                c,
                o.x - f * 90 - 25,
                o.y - 45 - f * 164,
                7 + f * 27,
                null,
                0,
                'rgba(18,24,29,' + 0.48 * (1 - f) + ')',
              );
            }
          }
        }
      if (Ocean.sitesFor(r).length)
        for (const site of Ocean.sitesFor(r))
          if (on(site, 150)) {
            const { x, y, id } = site,
              marked = id === r.mark,
              inside = A.distance(r, site) <= 142;
            const hold = r.holds[id],
              used = r.rooms?.[id]?.secured;
            const tint = used ? '#839da6' : site.lock ? '#ffcf68' : '#92e8ff';
            c.save();
            c.translate(x, y);
            if (inside || marked) {
              c.setLineDash([10, 10]);
              circle(c, 0, 0, 142, tint, 1.35 / unit, '#1884ba23');
              c.setLineDash([]);
            }
            c.globalAlpha = used ? 0.52 : 1;
            for (let j = 0; j < 2; j++) circle(c, 0, 0, 48 + ((t * 11 + j * 18) % 36), tint + '4d', 2);
            // Extend the dock past the landing light to show the actual boarding area.
            c.fillStyle = '#182a31';
            c.fillRect(-86, -62, 170, 125);
            for (let k = -83; k <= 72; k += 12) {
              c.fillStyle = k % 3 ? '#837261' : '#5e584c';
              c.fillRect(k, -57, 11, 115);
            }
            for (const i of [-79, 74]) for (const j of [-56, 45]) circle(c, i, j, 7, '#bac4bc', 1, '#243f44');
            const port = images.docks,
              cell = [0, 8, 2, 3, 0, 3, 4, 8, 5, 6, 7, 4, 1, 7, 6][id];
            if (port.naturalWidth) {
              c.shadowColor = '#001019';
              c.shadowBlur = 7;
              c.shadowOffsetY = 5;
              const row = Math.floor(cell / 3),
                sy = [0, 414, 794][row],
                sh = [406, 368, 416][row];
              c.drawImage(port, (cell % 3) * 418 + 2, sy, 414, sh, -82, -97, 164, (164 * sh) / 414);
              c.shadowBlur = 0;
              c.shadowOffsetY = 0;
            }
            const amp = Math.sin(t * 3 + id);
            glow(c, 18, -25, 28 + amp * 5, tint + 'c1');
            circle(c, 18, -25, 4, null, 0, '#fffbd1');
            if (r.search?.id === id) {
              c.beginPath();
              c.arc(0, 0, 72, -pi / 2, tau * (1 - r.search.left / r.search.span) - pi / 2);
              c.lineWidth = 5 / unit;
              c.strokeStyle = tint;
              c.stroke();
            }
            if (!used || inside) {
              const show = marked || inside || A.distance(r, site) < 550;
              if (show && !inside) {
                const size = 12 / unit;
                label(c, used ? '已接管' : site.name, 0, 63 + size, size, tint);
                if (!hold.opened && site.lock) label(c, '需门卡', 0, 63 + size * 2.43, size, '#ffcf68');
              } else diamond(c, 0, 0, 7 / unit, tint);
            }
            c.restore();
          }
      for (const o of r.mines)
        if (on(o)) {
          circle(c, o.x, o.y, 97, '#ff7f65a3', 1.4 / unit, '#d2402136');
          for (let i = 0; i < 8; i++) {
            const a = (i * pi) / 4;
            line(
              c,
              [
                [o.x, o.y],
                [o.x + 32 * Math.cos(a), o.y + 32 * Math.sin(a)],
              ],
              '#0b111a',
              6,
            );
          }
          circle(c, o.x, o.y, 23, '#899ea4', 2, '#292e30');
          glow(c, o.x, o.y, 26 + 10 * Math.sin(5 * t), '#ff3d18ef');
          circle(c, o.x, o.y, 7, null, 0, '#ffe6b9');
          label(c, '水雷', o.x, o.y + 52, 12 / unit, '#ff977d');
        }
      for (const o of r.loot)
        if (on(o, 90)) {
          const k = o.k,
            col = lootTints[A.goods[k][3]],
            s = k === 6 ? 83 : 63,
            x = o.x,
            y = o.y + Math.sin(o.id + t * 2.36) * 5;
          glow(c, x, y, s * 1.24, col + '69');
          circle(c, x, y, s * 0.55, col + 'a7', 2);
          box(c, k, x, y, s);
          if (o.wreck) label(c, '沉船遗物', x, y - 55, 13 / unit, gold);
          else if (k === 6 || A.distance(o, r) < 450) {
            label(c, A.goods[k][0] + ' ' + A.goods[k][1], x, y + s * 0.58 + 10 / unit, 12 / unit, col);
          } else diamond(c, x, y - s * 0.78, 6 / unit, col);
        }
      for (const p of r.fish) {
        if (!on(p)) continue;
        c.save();
        c.translate(p.x, p.y);
        c.rotate(p.a);
        const tint = p.hostile ? '#ff724f' : '#9af9ff';
        for (const side of [-1, 1]) {
          line(
            c,
            [
              [-155, side * 20],
              [-75, side * 8],
              [0, 0],
            ],
            '#bcf1fd80',
            2.4,
          );
          for (let i = 0; i < 16; i++) {
            const k = (t * 3 + i / 16) % 1;
            c.globalAlpha = 1 - k;
            circle(c, -k * 151, side * k * (4 + (i % 5) * 5), 2.5 + 3 * k, null, 0, '#eef7ff');
          }
          c.globalAlpha = 1;
        }
        if (p.hostile) {
          c.setLineDash([16, 18]);
          line(
            c,
            [
              [0, 0],
              [p.ttl, 0],
            ],
            '#ff885fa6',
            2 / unit,
          );
          c.setLineDash([]);
        }
        line(
          c,
          [
            [-27, 0],
            [5, 0],
          ],
          '#192837',
          11,
        );
        line(
          c,
          [
            [-27, -3],
            [5, -3],
          ],
          '#c7d3ce',
          2,
        );
        glow(c, 5, 0, 30, tint + 'bb');
        circle(c, 5, 0, 6, null, 0, tint);
        c.restore();
      }
      const gun = A.guns[r.gun];
      c.save();
      c.setLineDash([10, 16]);
      if (aim) {
        const d = aim.tube ? 930 : gun.range,
          x = r.x + Math.cos(aim.a) * d,
          y = r.y + Math.sin(aim.a) * d;
        line(
          c,
          [
            [r.x, r.y],
            [x, y],
          ],
          aim.tube ? '#a2fcff' : '#ffd07c',
          2.3 / unit,
        );
        circle(c, x, y, 13 / unit, '#edfbff', 1.5 / unit);
      } else if (lock) circle(c, r.x, r.y, gun.range, '#e3ffff3c', 1 / unit);
      c.restore();
      if (lock && !aim) {
        c.save();
        c.setLineDash([6, 8]);
        line(
          c,
          [
            [r.x, r.y],
            [lock.x, lock.y],
          ],
          '#ffde8370',
          1.45 / unit,
        );
        c.restore();
      }
      for (const e of r.enemies)
        if (e.aim) {
          const a = e.aim;
          for (const p of a.spots) {
            line(
              c,
              [
                [e.x, e.y],
                [p.x, p.y],
              ],
              '#ff695764',
              2 / unit,
            );
            circle(c, p.x, p.y, a.radius, '#ff8262', 1.7 / unit, '#ff472d47');
            circle(c, p.x, p.y, (a.radius * a.left) / a.total, '#ffc5a5', 1.6 / unit);
            if (a.left < 0.25)
              glow(c, p.x + (e.x - p.x) * a.left * 4, p.y + (e.y - p.y) * a.left * 4, 23, '#ff6c22fa');
          }
        }
      for (const e of r.enemies)
        if (on(e) && A.visible(r, e)) {
          const boss = e.kind === 3,
            s = [136, 158, 173, 231, 211][e.kind];
          if (e.hit > 0) glow(c, e.x, e.y, s, '#fa564d98');
          ship(c, [3, 5, 1, 5, 2][e.kind], e.x, e.y, e.dir, s, t, e.v);
          if (e.kind !== 4)
            gunMount(
              c,
              e.x + Math.cos(e.dir) * s * 0.23,
              e.y + Math.sin(e.dir) * s * 0.23,
              e.seen ? A.bearing(e, r) : e.dir,
              boss ? 3 : e.kind,
              s / 266,
            );
          if (e.hp < e.max * 0.45) {
            for (let n = 0; n < 11; n++) {
              const u = (n / 11 + t * 0.57) % 1;
              glow(c, e.x - 64 * u, e.y - 118 * u, 17 + u * 44, '#1e26288d');
            }
            glow(c, e.x, e.y, 37, '#ffc25bba');
          }
          const v = e === lock ? gold : danger;
          if (e === lock) {
            const radius = s * 0.61;
            c.beginPath();
            for (let i = 0; i < 4; i++) {
              const a = (i * pi) / 2 + 0.42;
              c.moveTo(e.x + Math.cos(a) * radius, e.y + Math.sin(a) * radius);
              c.arc(e.x, e.y, radius, a, a + 0.74);
            }
            c.strokeStyle = v;
            c.lineWidth = 2.3 / unit;
            c.stroke();
          }
          const width = (boss ? 85 : 52) / unit,
            y = e.y - s * 0.61 - 6 / unit;
          c.fillStyle = '#01131e';
          c.fillRect(e.x - width / 2 - 1, y - 1, width + 2, 6 / unit);
          c.fillStyle = v;
          c.fillRect(e.x - width / 2, y, (width * e.hp) / e.max, 4 / unit);
          label(
            c,
            (e === lock ? '⌖ ' : '') + (boss ? A.maps[r.zone][1] : A.foes[e.kind].name),
            e.x,
            y - 11 / unit,
            13 / unit,
            v,
          );
        }
      const v = Math.hypot(r.vx, r.vy);
      if (v > 28 && !reduced.matches && (!trail.length || A.distance(trail.at(-1), r) > 8))
        trail.push({ x: r.x, y: r.y, time: t, dir: r.dir });
      while (trail.length && (t - trail[0].time > 2.05 || trail.length > 56)) trail.shift();
      foam(c, trail, t);
      if (r.cloud)
        for (let i = 0; i < 16; i++) {
          const a = i * 2.39 + t * 0.74;
          glow(c, r.x + Math.cos(a) * (i % 6) * 26, r.y + Math.sin(a) * (i % 6) * 26, 108, '#cedcdc82');
        }
      if (r.dash) glow(c, r.x, r.y, 155, '#62ffff5f');
      const len = [186, 195, 210][r.ship];
      c.save();
      const submerged = r.drift ? 1 - r.drift.film / Tide.cfg.film : 0;
      c.globalAlpha = 1 - submerged;
      c.translate(r.x, r.y);
      c.rotate(submerged * 0.67);
      c.scale(1 - submerged * 0.58, 1 - submerged * 0.4);
      c.translate(-r.x, -r.y);
      ship(c, r.ship, r.x, r.y, r.dir, len, t, v, true);
      gunMount(
        c,
        r.x + Math.cos(r.dir) * len * 0.245,
        r.y + Math.sin(r.dir) * len * 0.245,
        r.gunDir,
        r.gun,
        len / 244,
        Math.max(0, 1 - (r.seconds - (r.lastShot ?? -10)) * 7),
      );
      c.restore();
      if (r.drift) {
        for (let i = 0; i < 12; i++)
          circle(
            c,
            r.x + Math.cos(i * 2.38) * 60,
            r.y + Math.sin(i * 2.38) * 56,
            8 + ((i * 9 + t * 27) % 80),
            '#d7fcff83',
            1.6,
          );
        if (submerged === 1) circle(c, r.x, r.y, 15, '#ff974f', 8);
      }
      if (r.cargo.includes(6)) glow(c, r.x, r.y, 32 + 15 * Math.sin(t * 7), '#ff762afe');
      const nose = [r.x + Math.cos(r.dir) * len * 0.65, r.y + Math.sin(r.dir) * len * 0.65];
      arrow(c, ...nose, r.dir, 8 / unit, '#c4fff6');
      for (const p of r.shots) {
        const ln = r.gun >= 2 ? 50 : 33;
        line(
          c,
          [
            [p.x - Math.cos(p.a) * ln, p.y - Math.sin(p.a) * ln],
            [p.x, p.y],
          ],
          '#ffb554ed',
          4 / unit,
        );
        glow(c, p.x, p.y, 21, '#fff1a1ed');
        circle(c, p.x, p.y, 3.1 / unit, null, 0, '#fffee5');
      }
      drawEffects(r, dt);
      c.setTransform(ratio, 0, 0, ratio, 0, 0);
      c.fillStyle = shade;
      c.fillRect(0, 0, w, h);
      if (!r.zone && !reduced.matches) rain(c, t, w, h, 0.072);
      if (r.zone === 1) {
        for (let i = 0; i < 24; i++) {
          const [a, b, z] = spray[i];
          glow(c, w * a + 62 * Math.cos(t * 0.2 + z * 55), h * b, Math.min(w, h) * 0.56, '#c0dbed20');
        }
      }
      if (r.zone === 2) rain(c, t, w, h, 0.18, true);
      if (r.hit || r.hp < 0.28 * r.max) {
        const shade = c.createRadialGradient(cx, cy, h * 0.19, cx, cy, Math.hypot(w, h) * 0.54);
        shade.addColorStop(0, '#e1442800');
        shade.addColorStop(1, 'rgba(239,65,27,' + (r.hit + 0.17) + ')');
        c.fillStyle = shade;
        c.fillRect(0, 0, w, h);
      }
      for (const e of r.enemies)
        if (e.seen && distanceNear(e, r)) {
          const [x, y] = screen(e);
          if (x > 0 && x < w && y > 55 && y < h - 75) continue;
          const a = A.bearing(r, e),
            d = Math.min(w, h) * 0.285;
          arrow(c, cx + Math.cos(a) * d, cy + Math.sin(a) * d, a, 8, danger);
        }
      const o = A.aimPoint(r);
      if (o)
        pin(
          o,
          o.name || (o.kind === 4 ? '灰鲭号' : o.k !== undefined ? A.goods[o.k][0] : A.maps[r.zone][1]),
          o.area !== undefined ? '#92e8ff' : o.name ? clear : gold,
          r,
        );
      if (joy) {
        circle(c, joy.x, joy.y, 46, '#e5fffe9a', 1.5, '#0c222797');
        circle(c, joy.x + joy.dx * 37, joy.y + joy.dy * 37, 19, '#fff', 1, '#ffffff72');
      }
    }
    function distanceNear(e, r) {
      return A.distance(e, r) < 660 && A.visible(r, e);
    }
    return { paint, burst, reset, inverse, screen };
  }
  return { view, splash, chart, ready, load, reduced, brief, wakeMap };
})();
