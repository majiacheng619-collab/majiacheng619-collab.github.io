'use strict';
const A = require('./raid.js'),
  assert = require('node:assert/strict');
function voyage({
  zone = 0,
  ship = 0,
  gun = 0,
  armor = false,
  smoke = false,
  skilled = false,
  seed = 22,
  cash = 10000,
  route = 'key',
} = {}) {
  const p = A.profile();
  p.cash = cash;
  A.fit(p, 'map', zone);
  A.fit(p, 'ship', ship);
  A.fit(p, 'gun', gun);
  if (armor) A.fit(p, 'kit', 0);
  if (smoke) A.fit(p, 'kit', 2);
  const r = A.launch(p, seed);
  let blocked = 0,
    last = { x: r.x, y: r.y };
  for (let i = 0; i < 5000 && p.run; i++) {
    const boss = r.enemies.find((e) => e.kind === 3);
    const o =
      route === 'key'
        ? A.aimPoint(r)
        : r.seconds < 2
          ? r
          : r.seconds < 5
            ? [
                { x: 0, y: 917 },
                { x: -917, y: 0 },
                { x: 0, y: -917 },
              ][zone]
            : r.gates[0];
    let a = A.bearing(r, o),
      d = A.distance(r, o),
      speed = d > (o.kind === 3 && skilled ? A.guns[gun].range * 0.73 : o.name ? 75 : 36) ? 1 : 0;
    if (skilled) {
      if (r.fix && r.hp < r.max - 57) A.gear(r, 'fix');
      const threat = r.enemies.find(
        (e) => e.aim && e.aim.spots.some((b) => A.distance(r, b) < e.aim.radius + 22),
      );
      if (threat && threat.aim.left > 0.35) {
        A.gear(r, 'boost');
        speed = 1;
        a += 1.15;
      }
      if (r.cargo.includes(6) && r.exit === 1 && r.smoke) A.gear(r, 'smoke');
      if (o.kind === 3 && A.blocked(r, r, o)) speed = 1;
      const rock = A.nearest(r, r.rocks);
      if (speed && A.distance(rock, r) < rock.size + 50) {
        const toward = A.bearing(r, rock),
          diff = Math.atan2(Math.sin(a - toward), Math.cos(a - toward));
        if (Math.abs(diff) < 1.17) a = toward + 1.39 * (diff < 0 ? -1 : 1);
      }
    }
    A.tick(p, { fire: true, x: speed * Math.cos(a), y: speed * Math.sin(a) }, 0.04);
    if (i % 60 === 0) {
      if (speed && A.distance(last, r) < 14) blocked++;
      last = { x: r.x, y: r.y };
    }
    if (blocked > 4) break;
  }
  return [
    p.last?.won
      ? route === 'key'
        ? !p.last?.fresh
          ? 'no'
          : 'key'
        : 'out'
      : blocked > 4
        ? 'stuck'
        : p.last?.reason || 'late',
    p.last?.seconds,
    r.kills,
  ];
}
for (const zone of [0, 1, 2])
  for (const build of [
    { route: 'cash' },
    {},
    { skilled: true },
    { skilled: true, ship: 1, gun: 1, armor: true, smoke: true },
    { skilled: true, ship: 2, gun: 2, armor: true, smoke: true },
  ]) {
    const results = {};
    for (let i = 1; i <= 40; i++) {
      const [status, t, k] = voyage({ ...build, zone, seed: Math.imul(2463534242, i) >>> 0 });
      results[status] = (results[status] || 0) + 1;
    }
    console.log(A.maps[zone][0], JSON.stringify(build), results);
    if (build.route === 'cash') assert.ok(results.out >= 35);
    if (build.skilled && build.ship === 2) assert.ok(results.key >= 20);
    if (!build.skilled && !build.route && zone === 2) assert.ok((results.key || 0) < 15);
  }

// This is an automated navigation probe. It does not estimate player win rate.
