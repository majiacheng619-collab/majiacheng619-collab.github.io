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
  const ready = Promise.all(
    ['sea', 'shore', 'ships', 'scene-art', 'portrait', 'equipment', 'bay', 'freight', 'docks'].map(
      (key) => {
        const tex = (images[key] = new Image());
        tex.src = getComputedStyle(document.querySelector('#textures .' + key))
          .backgroundImage.slice(4, -1)
          .replace(/^["']|["']$/g, '');
        return tex.decode().catch(() => {});
      },
    ),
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
    if (!r.zone && images.bay.naturalWidth) {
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
    if (!r.zone) {
      for (const s of Coast.sites) {
        const [x, y] = project(s),
          used = r.holds[s.id].items.length === 0,
          mark = r.mark === s.id;
        const color = used ? '#64838c' : s.lock ? '#ffe188' : '#8be4ff';
        const size = mini ? 4 : 8;
        c.fillStyle = color;
        c.strokeStyle = '#00212e';
        c.lineWidth = 2;
        c.fillRect(x - size, y - size, 2 * size, 2 * size);
        c.strokeRect(x - size, y - size, 2 * size, 2 * size);
        if (mark) circle(c, x, y, mini ? 9 : 18, '#fff', 3);
      }
      if (!mini)
        for (let i = 0; i < Coast.areas.length; i++) {
          const [x, y] = project(Coast.labels[i]);
          label(c, Coast.areas[i][0], x, y, 24, '#fff5da');
        }
    }
    for (const o of r.mines) circle(c, ...project(o), Math.max(4, u * 97), '#fb745d', 2, '#ff4e3440');
    for (const o of r.loot)
      if (o.k !== 6) diamond(c, ...project(o), mini ? 4 : 6, lootTints[A.goods[o.k][3]]);
    c.setLineDash([10, 8]);
    line(
      c,
      [project(r), project(A.aimPoint(r))],
      r.mark === 'flag' ? gold : typeof r.mark === 'number' ? '#8be4ff' : clear,
      2,
    );
    c.setLineDash([]);
    for (const [i, o] of r.gates.entries()) {
      const [x, y] = project(o);
      circle(c, x, y, 162 * u, clear, 3, '#3ae8a831');
      if (!mini) label(c, o.name + ' · ' + o.time + '秒', x, y + 50, 22, clear);
    }
    for (const e of r.enemies) {
      if (!A.visible(r, e)) continue;
      arrow(c, ...project(e), e.dir, mini ? 8 : 12, danger);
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
      unit = Math.min(1.06, Math.max(0.365, Math.min(w / 895, h / 931)));
      shade = c.createRadialGradient(cx, cy, Math.min(w, h) * 0.14, cx, cy, Math.hypot(w, h) * 0.6);
      shade.addColorStop(0, '#01152100');
      shade.addColorStop(0.68, '#02121a25');
      shade.addColorStop(1, '#00141cdc');
    }
    function burst(event) {
      const { type } = event;
      if (type === 'damage' || type === 'kill') flash = 0.22;
      if (['fire', 'hit', 'damage', 'loot', 'splash', 'heal', 'kill', 'ping'].includes(type)) {
        const life = { fire: 0.095, hit: 0.36, kill: 1.52, splash: 0.65, damage: 0.74 }[type] || 1.1;
        fx.push({ ...event, age: 0, life });
      }
    }
    function reset() {
      fx.length = trail.length = 0;
      X = Y = undefined;
      flash = 0;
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
        } else if (e.type === 'kill') {
          glow(c, x, y, 195 * (1 - u * 0.4), '#ff872ad9');
          for (let j = 0; j < 32; j++) {
            const a = j * 2.399,
              d = (1 - (1 - u) ** 3) * (28 + (j % 8) * 16);
            const size = (1 - u) * (j % 2 ? 24 : 12);
            circle(
              c,
              x + Math.cos(a) * d,
              y + Math.sin(a) * d - u * 70,
              size,
              null,
              0,
              ['#ff762d', '#ffcc71', '#fff', '#334146'][j % 4],
            );
          }
          circle(c, x, y, 160 * u, '#ffcc9c91', 3);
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
          if (e.type === 'hit') glow(c, x, y, 56, '#ffad56c0');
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
    function paint(r, dt, joy) {
      if (w !== canvas.clientWidth || h !== canvas.clientHeight) resize();
      const t = reduced.matches ? 0 : r.seconds,
        lock = A.target(r);
      flash = Math.max(0, flash - dt);
      const shake = reduced.matches ? 0 : flash * 17;
      X = r.x + Math.sin(t * 135) * shake;
      Y = r.y + Math.cos(t * 184) * shake;
      const l = inverse(0, 0),
        b = inverse(w, h),
        on = (o, s = 230) => o.x > l.x - s && o.x < b.x + s && o.y > l.y - s && o.y < b.y + s;
      c.setTransform(unit * ratio, 0, 0, unit * ratio, -l.x * unit * ratio, -l.y * unit * ratio);
      texture(c, l.x, l.y, b.x, b.y, t, 1100, t * 2);
      if (!r.zone && images.bay.naturalWidth) c.drawImage(images.bay, -range, -range, range * 2, range * 2);
      c.globalAlpha = r.zone ? 0.21 : 0.14;
      texture(c, l.x, l.y, b.x, b.y, t, 879, -t * 7);
      c.globalAlpha = 1;
      c.fillStyle = ['#0a73801a', '#95cde535', '#1713343a'][r.zone];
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
      if (!r.zone)
        for (const site of Coast.sites)
          if (on(site, 150)) {
            const { x, y, id } = site,
              marked = id === r.mark,
              inside = A.distance(r, site) <= 142;
            const hold = r.holds[id],
              used = hold.items.length === 0;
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
            const port = images.docks,
              cell = [0, 8, 2, 3, 0, 3, 4, 8, 5, 6, 7, 4, 1, 7, 6][id];
            if (port.naturalWidth) {
              c.shadowColor = '#001019';
              c.shadowBlur = 7;
              c.shadowOffsetY = 5;
              const row = Math.floor(cell / 3),
                sy = [0, 414, 794][row],
                sh = [406, 368, 416][row];
              c.drawImage(port, (cell % 3) * 418 + 2, sy, 414, sh, -66, -66, 132, (132 * sh) / 414);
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
              if (show) {
                const size = 12 / unit;
                label(c, used ? '已搜空' : site.name, 0, 63 + size, size, tint);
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
          if (k === 6 || A.distance(o, r) < 450) {
            label(c, A.goods[k][0] + ' ' + A.goods[k][1], x, y + s * 0.58 + 10 / unit, 12 / unit, col);
          } else diamond(c, x, y - s * 0.78, 6 / unit, col);
        }
      const gun = A.guns[r.gun];
      c.save();
      c.setLineDash([10, 16]);
      circle(c, r.x, r.y, gun.range, '#e3ffff4d', 1.2 / unit);
      c.restore();
      if (lock) {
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
            s = [127, 150, 166, 218][e.kind];
          if (e.hit > 0) glow(c, e.x, e.y, s, '#fa564d98');
          ship(c, [3, 5, 1, 5][e.kind], e.x, e.y, e.dir, s, t, e.v);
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
      while (trail.length && (t - trail[0].time > 1.65 || trail.length > 50)) trail.shift();
      for (const o of trail) {
        const f = (t - o.time) / 1.65;
        for (const s of [-1, 1])
          circle(
            c,
            o.x + Math.sin(o.dir) * s * (15 + f * 47),
            o.y - Math.cos(o.dir) * s * (15 + f * 47),
            6 + f * 6,
            null,
            0,
            'rgba(200,242,242,' + 0.35 * (1 - f) + ')',
          );
      }
      if (r.cloud)
        for (let i = 0; i < 16; i++) {
          const a = i * 2.39 + t * 0.74;
          glow(c, r.x + Math.cos(a) * (i % 6) * 26, r.y + Math.sin(a) * (i % 6) * 26, 108, '#cedcdc82');
        }
      if (r.dash) glow(c, r.x, r.y, 155, '#62ffff5f');
      const len = [178, 186, 205][r.ship];
      ship(c, r.ship, r.x, r.y, r.dir, len, t, v, true);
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
          o.name || (o.k === 6 ? '港钥' : A.maps[r.zone][1]),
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
  return { view, splash, chart, ready, reduced };
})();
