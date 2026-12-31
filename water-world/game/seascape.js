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
    if (!Ocean.open(r)&&Ocean.bay(r) && images.bay?.naturalWidth) {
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
        if(mark){c.strokeStyle='#fff4bb';c.lineWidth=2;c.strokeRect(x-size-4,y-size-4,size*2+8,size*2+8);}
      }
      if (!mini && (!Ocean.bay(r)||Ocean.open(r)))
        for (const s of Ocean.sitesFor(r)) {
          const [x, y] = project(s);
          label(c, s.name, x, y - 18, 19, '#bfeeff');
        }
      if (!mini && Ocean.bay(r)&&!Ocean.open(r))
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
        o = flag;
      if (o) {
        const [x, y] = project(o);
        diamond(c, x, y, mini ? 13 : 19, gold);
        if (!mini) label(c, flag ? A.maps[r.zone][1] : '港钥', x, y - 28, 22, gold);
      }
    }
    const [x, y] = project(r);
    circle(c, x, y, A.guns[r.gun].range * u, '#82e9ed57', 1.5);
    arrow(c, x, y, r.gunDir, mini ? 14 : 20, '#eefcf6');
    c.restore();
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
  return {chart,ready,load,reduced,wakeMap};
})();
