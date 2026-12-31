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
    for (const g of l.guards) if (g.hp > 0 && !S.obstructed(l,r.marine,g)) dot(c, g.x, g.y, mini ? 38 : 21, '#ff7161');
    for (const [o, color, name] of [
      ...(l.rail?[[l.rail,green,l.station!=null?'下一站':'货运站']]:[]),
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
  return {plan,container,panel,word,light,rect,trace,dot};
})();
