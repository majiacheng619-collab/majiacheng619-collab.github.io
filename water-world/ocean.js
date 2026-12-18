'use strict';
// Arbitrary outer sectors are reconstructed from the chart address. Only the current sector is resident.
const Ocean = (() => {
  const F = typeof module !== 'undefined' ? require('./frontier.js') : Frontier;
  const C = typeof module !== 'undefined' ? require('./coast.js') : Coast;
  const sitesFor = (r) => r.places || (r.zone ? [] : C.sites);
  const bay = (r) => r.sector == null && !r.zone;
  function choose(p, id) {
    if (p.run || (id !== null && (!Number.isInteger(id) || id < 0 || id >= 10000))) return false;
    p.sector = id;
    p.plan = null;
    if (id != null) p.task = 3;
    return true;
  }
  const sectorType = (z, id) => (F.seedOf(id, z) >>> 22) % 8;
  // Each address owns a separate block of samples. Rejected positions in one sector
  // cannot put its next reef on the same random sequence as a neighbouring sector.
  function terrainRandom(zone, sector) {
    const prefix = (zone * 10000 + sector) << 16;
    let n = 0;
    return () => {
      let v = prefix | ++n;
      v = Math.imul(v ^ (v >>> 16), 0x7feb352d);
      v = Math.imul(v ^ (v >>> 15), 0x846ca68b);
      return ((v ^ (v >>> 16)) >>> 0) / 4294967296;
    };
  }
  function populate(r, A) {
    const z = r.zone,
      sea = r.sector,
      abroad = sea != null;
    const seed = F.seedOf(sea ?? 3900 + z, z);
    const rnd = abroad ? terrainRandom(z, sea) : A.random(seed),
      loot = A.random(r.seed ^ seed);
    if (abroad) {
      r.gates = [
        { x: -1340, y: 1270, time: 5, name: '西南浮台' },
        { x: 1290, y: -1360, time: 4, name: '东北浮台' },
      ];
      r.rocks = [];
      r.enemies = [];
      r.loot = [];
      r.mines = [];
      r.holds = [];
      r.rooms = {};
      r.shots = [];
      r.fish = [];
      r.exit = -1;
      r.hold = 0;
      r.lock = -1;
      if (!r.visited.includes(sea)) r.visited.push(sea);
    }
    const ports = ['拆解厂', '修船厂', '客运栈桥', '燃料库', '缉私站', '通信基地', '检疫所', '打捞船'];
    const kind = sectorType(z, sea ?? 0);
    const occupied = [...r.rocks, ...r.gates, ...r.enemies, ...r.loot, ...r.mines];
    const free = (x, y, size) => occupied.every((o) => Math.hypot(o.x - x, o.y - y) > size + (o.size || 125));
    const push = (arr, o) => {
      arr.push(o);
      occupied.push(o);
    };
    if (abroad) {
      const boss = A.makeEnemy(r, 3, rnd() * 620 - 310, -1160 + rnd() * 312, 1.5);
      occupied.push(boss);
      for (let i = 0; i < z; i++)
        occupied.push(A.makeEnemy(r, 2, boss.x + (i ? 247 : -247), boss.y + 183, rnd() * 6));
      const first = A.makeEnemy(r, 0, rnd() * 326 - 163, 735, 1.6);
      occupied.push(first);
    }
    r.places = [];
    const place = (x, y, i) => {
      const theme = i ? (kind + i * 3) % 8 : kind;
      const site = { id: i, x, y, area: i ? Math.min(5, i + z) : z, theme, name: ports[theme], lock: false };
      push(r.places, site);
      const pool = [
        [21, 0, 11, 13],
        [9, 4, 20, 2],
        [1, 14, 15, 19],
        [7, 5, 10, 22],
        [3, 8, 16, 18],
        [8, 12, 13, 19],
        [17, 21, 22, 17],
        [13, 1, 10, 9],
      ][theme];
      r.holds.push({ opened: false, items: [pool[0], pool[Math.floor(loot() * 4)]] });
    };
    if (abroad) place(rnd() > 0.5 ? 155 : -155, 1065, 0);
    else occupied.push(r);
    const count = abroad ? 6 : 5;
    for (let j = 0; j < 500 && r.places.length < count; j++) {
      const x = rnd() * 2900 - 1450,
        y = rnd() * 2800 - 1400;
      if (free(x, y, 306)) place(x, y, r.places.length);
    }
    if (!abroad) return;
    // Open approaches around all four chart seams allow reliable crossings.
    const lanes = kind % 3;
    for (let i = 0; i < 300 && r.rocks.length < 15 + kind; i++) {
      const x = rnd() * 3240 - 1620,
        y = rnd() * 3240 - 1620,
        size = 83 + rnd() * 66;
      if ((Math.abs(x) < 290 && y > 470) || !free(x, y, size + 104)) continue;
      if ((lanes === 0 && Math.abs(y) < 205) || (lanes === 1 && Math.abs(x - y) < 242)) continue;
      push(r.rocks, { x, y, size, k: Math.floor(rnd() * 9) });
    }
    for (let i = 0, n = 0; i < 150 && n < 5 + z * 2; i++) {
      const x = rnd() * 3030 - 1515,
        y = rnd() * 2280 - 1550;
      if (!free(x, y, 144)) continue;
      occupied.push(A.makeEnemy(r, n % 3 ? 1 : 0, x, y, rnd() * 6));
      n++;
    }
    for (let i = 0; i < 100 && r.mines.length < (z === 1 ? 8 : kind === 3 ? 4 : 0); i++) {
      const x = rnd() * 2970 - 1485,
        y = rnd() * 1490 - 745;
      if (free(x, y, 98)) push(r.mines, { x, y });
    }
    for (const s of r.places)
      A.drop(r, { x: s.x + 82, y: s.y - 71 }, [0, 2, 10, 13, 21][Math.floor(loot() * 5)]);
    r.operation = 3;
    r.mark = 0;
  }
  function seam(r) {
    if (r.sector == null) return null;
    const { x, y, sector: id } = r;
    const entry =
      x > 1800 && id % 100 < 99
        ? [1, -1720, y]
        : x < -1800 && id % 100 > 0
          ? [-1, 1720, y]
          : y > 1800 && id < 9900
            ? [100, x, -1720]
            : y < -1800 && id >= 100
              ? [-100, x, 1720]
              : null;
    if (!entry) return null;
    return { id: id + entry[0], x: entry[1], y: entry[2] };
  }
  function cross(p, A) {
    const r = p.run,
      o = seam(r);
    if (!o || r.foot != null || r.visited.includes(o.id)) return false;
    const horizontal = Math.abs(o.x) === 1720;
    r.sector = p.sector = o.id;
    r.x = horizontal ? o.x : Math.min(1765, Math.max(-1765, o.x));
    r.y = horizontal ? Math.min(1765, Math.max(-1765, o.y)) : o.y;
    if (horizontal) r.x = Math.sign(o.x) * 1780;
    else r.y = Math.sign(o.y) * 1780;
    r.path = [];
    r.marks = [];
    r.vx = r.vy = 0;
    populate(r, A);
    if (p.flags.includes(F.key(r, 0))) r.scan = Math.max(r.scan, 45);
    return true;
  }
  return { bay, sitesFor, choose, populate, seam, cross, sectorType };
})();
if (typeof module !== 'undefined') module.exports = Ocean;
