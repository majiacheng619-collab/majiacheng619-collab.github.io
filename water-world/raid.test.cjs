'use strict';
const { test } = require('node:test');
const C = require('./coast.js');
const assert = require('node:assert/strict');
const A = require('./raid.js'),
  Mooring = require('./mooring.js');
const profile = (seed = 69) => {
  const p = A.profile();
  A.launch(p, seed);
  return p;
};
function step(p, n, input = {}) {
  for (let i = 0; i < n * 60 && p.run; i++) A.tick(p, input, 1 / 60);
}
function dock(p, i = 1) {
  const r = p.run;
  r.enemies = [];
  r.shots = [];
  Object.assign(r, r.gates[i]);
  r.vx = r.vy = 0;
  step(p, 7);
}
test('No autopilot. A stationary ship is sunk by a real patrol and can relaunch at zero cost', () => {
  const p = profile();
  p.cash = 0;
  const s = p.run;
  step(p, 39);
  assert.equal(p.last.won, false);
  assert.equal(p.last.reason, '快艇');
  assert.equal(p.gun, 0);
  assert.equal(s.kills, 0);
  assert.ok(A.valid(p));
  assert.ok(A.launch(p, 2));
  assert.equal(p.cash, 0);
});
test('Manual fire intercepts patrols, empties the magazine and leaves salvage', () => {
  const p = profile();
  const r = p.run;
  step(p, 2, { fire: true });
  assert.equal(r.kills, 1);
  assert.ok(r.mag < A.guns[0].mag);
  assert.ok(r.loot.some((l) => l.k === 9 || l.k === 4));
  r.mag = 1;
  r.wait = 0;
  r.enemies[0].x = r.x;
  r.enemies[0].y = r.y - 230;
  step(p, 0.1, { fire: true });
  assert.equal(r.mag, 0);
  step(p, 2);
  assert.equal(r.mag, 12);
});
test('A sunk purchased boat loses its fitted equipment and cargo, leaving reserves and cash', () => {
  const p = A.profile();
  p.cash = 5000;
  p.stash = [3];
  A.fit(p, 'ship', 1);
  A.fit(p, 'gun', 1);
  A.fit(p, 'gun', 2);
  A.fit(p, 'kit', 0);
  const before = p.cash,
    r = A.launch(p, 2);
  r.cargo = [6, 4, 3];
  assert.ok(!p.ships[1] && !p.guns[2]);
  assert.equal(p.guns[1], 1);
  assert.ok(!A.fit(p, 'ship', 0) && !A.sellAll(p));
  assert.ok(A.valid(p));
  step(p, 80);
  assert.ok(!p.run);
  assert.ok(!p.last.won);
  assert.equal(p.cash, before);
  assert.deepEqual(p.stash, [3]);
  assert.deepEqual(p.keys, []);
  assert.equal(p.ships[1] + p.guns[2], 0);
  assert.equal(p.guns[1], 1);
  assert.equal(p.ship + p.gun, 0);
});
test('Market changes, gear refund, insufficient cash, and no duplicate charges on re-equipping', () => {
  const p = A.profile();
  assert.ok(!A.fit(p, 'gun', 1));
  assert.ok(A.fit(p, 'kit', 0));
  assert.equal(p.cash, 180);
  A.fit(p, 'kit', 0);
  assert.equal(p.cash, 600);
  p.stash = [3, 4, 5];
  assert.ok(A.sell(p, 1, true));
  assert.equal(p.gun, 1);
  assert.equal(p.guns[1], 1);
  A.sellAll(p);
  assert.equal(p.cash, 2800);
  assert.ok(A.fit(p, 'ship', 2));
  assert.equal(p.cash, 450);
  assert.ok(!A.fit(p, 'gun', 2));
  A.fit(p, 'ship', 0);
  A.fit(p, 'ship', 2);
  assert.equal(p.cash, 450);
});
test('Exit progress resets on departure. No payout before reaching the exit and no double settlement', () => {
  const p = profile(),
    r = p.run;
  r.enemies = [];
  r.cargo = [1];
  Object.assign(r, r.gates[0]);
  step(p, 4);
  assert.equal(p.stash.length, 0);
  assert.ok(r.hold > 3);
  r.x += 190;
  step(p, 0.2);
  assert.equal(r.hold, 0);
  r.x -= 190;
  step(p, 5.9);
  assert.ok(p.run);
  step(p, 0.2);
  assert.equal(p.wins, 1);
  assert.equal(p.cash, 600);
  assert.deepEqual(p.stash, [1]);
  assert.equal(A.settle(p, true, '西堤'), null);
  A.sellAll(p);
  assert.equal(p.cash, 925);
  assert.ok(A.fit(p, 'gun', 1));
  assert.equal(p.cash, 185);
});
test('Broker cargo is escrowed and paid exactly once on success, lost on failure', () => {
  for (const won of [false, true]) {
    const p = profile();
    p.run.cargo = [1];
    p.stash = [7];
    dock(p);
    assert.ok(A.transfer(p, 44));
    assert.deepEqual(p.stash, [7]);
    assert.equal(p.run.contract, 325);
    assert.equal(p.run.zone, 1);
    assert.ok(!A.transfer(p, 44));
    assert.ok(A.valid(p));
    if (won) dock(p);
    else step(p, 44);
    assert.equal(p.cash, won ? 1250 : 600);
    assert.ok(!A.transfer(p, 444));
    assert.ok(A.valid(p));
  }
});
test('Rocks stop shots. Smoke breaks incoming locks. Repair, armour and speed have limits', () => {
  const p = A.profile();
  A.fit(p, 'kit', 2);
  A.fit(p, 'kit', 1);
  const r = A.launch(p, 88);
  r.rocks = [{ x: 0, y: 1030, k: 1, size: 88 }];
  assert.equal(A.target(r), undefined);
  step(p, 0.3, { fire: true });
  assert.equal(r.mag, 12);
  r.rocks = [];
  step(p, 1.5);
  assert.ok(r.enemies.some((e) => e.aim));
  assert.ok(A.gear(r, 'smoke'));
  assert.ok(!A.gear(r, 'smoke') && !r.enemies.some((e) => e.aim));
  step(p, 2);
  assert.equal(r.hp, r.max);
  r.hp = 10;
  assert.ok(A.gear(r, 'fix'));
  assert.equal(r.hp, 80);
  assert.equal(r.fix, 1);
  assert.ok(A.gear(r, 'boost'));
  assert.ok(!A.gear(r, 'boost'));
  step(p, 1, { y: -1 });
  assert.ok(r.y < 1050);
});
test('Replacing cheap cargo, collecting a key, alerting pursuers and discarding the key', () => {
  const p = profile(),
    r = p.run;
  r.cargo = [1, 0, 4, 3, ...Array(A.bays(r) - 4).fill(1)];
  r.enemies = [];
  const o = { k: 6, x: r.x, y: r.y, id: 91 };
  r.loot.push(o);
  step(p, 0.05);
  assert.deepEqual(r.cargo, [1, 4, 3, ...Array(A.bays(r) - 4).fill(1), 6]);
  assert.ok(r.mark.startsWith('exit'));
  step(p, 4.1);
  assert.ok(r.arrivals === 1 && r.enemies.length);
  assert.ok(A.toss(r, r.cargo.length - 1));
  assert.ok(!r.cargo.includes(6));
  step(p, 1);
  assert.equal(r.alarm, 0);
});
test('Flagship loot drops on destruction. Only evacuating the three different keys unlocks port defence', () => {
  const p = A.profile();
  p.cash = 3000;
  for (const zone of [0, 0, 1, 2]) {
    assert.ok(!A.fit(p, 'gun', 3));
    A.fit(p, 'map', zone);
    const r = A.launch(p, 123);
    const boss = r.enemies[0];
    r.enemies = [boss];
    r.rocks = [];
    r.mines = [];
    boss.x = r.x;
    boss.y = r.y - 300;
    boss.hp = 1;
    step(p, 0.5, { fire: true });
    assert.equal(r.kills, 1);
    const box = r.loot.find((o) => o.k === 6);
    assert.ok(box);
    r.x = box.x;
    r.y = box.y;
    step(p, 0.05);
    assert.ok(!p.keys.includes(zone) || zone === 0);
    dock(p);
    assert.equal(p.keys.length, zone + 1);
  }
  assert.ok(p.last.grand);
  assert.ok(A.fit(p, 'gun', 3));
  assert.ok(A.nextCycle(p));
  assert.equal(p.cycle, 1);
  assert.ok(A.fit(p, 'gun', 3));
  assert.equal(p.cash, 1050);
});
test('Distinct seeded coastlines, mines, timeout and reproducible mid-fight restore', () => {
  const p = A.profile();
  A.fit(p, 'map', 1);
  const r = A.launch(p, 748);
  assert.ok(r.mines.length > 0);
  assert.equal(r.x, -1220);
  Object.assign(r, r.mines[0]);
  step(p, 0.05);
  assert.ok(r.hp < r.max);
  const restored = JSON.parse(JSON.stringify(p));
  assert.ok(A.valid(restored));
  step(p, 2, { fire: true });
  step(restored, 2, { fire: true });
  assert.deepEqual(restored, p);
  p.run.seconds = A.maps[1][3] - 0.01;
  step(p, 0.04);
  assert.equal(p.last.reason, '封锁合拢');
  const bad = profile();
  bad.run.cargo = ['<img>'];
  assert.ok(!A.valid(bad));
});
test('A prior voyage can migrate without spending its old progress', async () => {
  const legacy = { version: 2, main: { history: [1], lives: 17 }, sound: false };
  assert.ok(A.valid(legacy));
  const p = A.migrate(legacy);
  assert.ok(A.valid(p));
  assert.equal(p.archive.main.lives, 17);
  assert.equal(p.cash, 600);
  assert.equal(p.sound, false);
});

test('Local slot retains a guest voyage and refuses to overwrite a newer tab', () => {
  const db = new Map(),
    storage = { getItem: (k) => db.get(k) ?? null, setItem: (k, v) => db.set(k, v) };
  const p = profile(),
    first = Mooring.create(storage, A.valid),
    stale = Mooring.create(storage, A.valid);
  assert.equal(first.read(), null);
  first.write(p);
  assert.deepEqual(stale.read(), JSON.parse(JSON.stringify(p)));
  p.cash = 420;
  first.write(p);
  assert.throws(() => stale.write(p), /窗口/);
  assert.equal(db.size, 1);
  const damaged = Mooring.create({ getItem: () => '{bad' }, A.valid);
  assert.throws(() => damaged.read());
  assert.throws(() => damaged.write(p));
});

test('Every marked supply point and both gates are accessible by connected water, outside walls and cover', () => {
  const p = profile(),
    r = p.run;
  const points = [...C.sites, ...r.gates];
  assert.equal(points.length, 17);
  const queue = [{ x: r.x, y: r.y }],
    seen = new Set();
  for (let i = 0; i < queue.length; i++) {
    const a = queue[i];
    for (const [dx, dy] of [
      [48, 0],
      [-48, 0],
      [0, 48],
      [0, -48],
    ]) {
      const o = { x: a.x + dx, y: a.y + dy },
        key = o.x + ',' + o.y;
      if (seen.has(key) || Math.max(Math.abs(o.x), Math.abs(o.y)) > 1900) continue;
      const corrected = { ...o };
      C.constrain(corrected, 30);
      if (
        C.outside(o) ||
        A.distance(o, corrected) > 0.5 ||
        C.clips(a, o) ||
        r.rocks.some((q) => A.distance(q, o) < q.size * 0.79 + 30)
      )
        continue;
      seen.add(key);
      queue.push(o);
    }
  }
  for (const target of points) {
    assert.ok(!C.outside(target), target.name + ' lies on shore');
    assert.ok(
      queue.some((o) => A.distance(o, target) < 95 && !A.blocked(r, o, target)),
      'Unreachable ' + target.name,
    );
  }
  assert.equal(C.clips(C.point(1020, 528), C.point(1020, 610)), true, 'oil pier must block a shot');
});
test('Loot is seeded, every item has a source in the bay, and geometry stays consistent', () => {
  const seen = new Set([6]);
  const a = profile(10);
  assert.deepEqual(a, profile(10));
  assert.notDeepEqual(a.run.holds, profile(201).run.holds);
  for (let i = 0; i < 90; i++) {
    const p = profile(i * 78151);
    assert.deepEqual(a.run.rocks, p.run.rocks);
    for (const h of p.run.holds) for (const k of h.items) seen.add(k);
    assert.equal(p.run.holds.length, C.sites.length);
    for (const e of p.run.enemies) assert.equal(C.outside(e), false);
  }
  assert.equal(seen.size, require('./frontier.js').core);
  assert.equal(seen.size, 23);
});
test('Boarding requires proximity, customs consumes one pass, and a cleared locker stays empty', () => {
  const p = profile(),
    r = p.run,
    S = require('./shore.js');
  const visit = (i) => {
    Object.assign(r, { x: C.sites[i].x, y: C.sites[i].y });
    assert.equal(A.localSite(r).id, i);
  };
  const nearLocker = () => Object.assign(r.marine, { x: 720, y: 1055 });
  const leave = () => {
    Object.assign(r.marine, { x: 720, y: 1190 });
    assert.equal(S.interact(r), 'board');
  };
  assert.ok(A.search(r));
  visit(12);
  assert.match(A.search(r), /门卡/);
  visit(6);
  assert.equal(A.search(r), '');
  assert.equal(A.collect(r, 0), false);
  nearLocker();
  assert.ok(A.collect(r, 0));
  assert.equal(r.cargo[0], 16);
  leave();
  visit(12);
  assert.equal(A.search(r), '');
  assert.equal(r.cargo.length, 0);
  assert.ok(A.valid(JSON.parse(JSON.stringify(p))));
  nearLocker();
  assert.ok(A.collect(r, 0));
  assert.equal(r.cargo[0], 18);
  while (A.collect(r, 0)) {}
  leave();
  assert.equal(A.search(r), '');
  nearLocker();
  assert.equal(A.collect(r, 0), false);
  leave();
  assert.equal(A.collect(r, 0), false);
  dock(p);
  assert.ok(p.stash.includes(18));
  assert.ok(A.valid(p));
});
test('Deploy two supplies from storage. Field repairs, signals, plate, gun swap and ammunition affect play', () => {
  const p = A.profile();
  p.stash = [21, 20, 2];
  assert.ok(A.stow(p, 0));
  assert.ok(A.stow(p, 0));
  assert.ok(A.stow(p, 0));
  assert.ok(A.stow(p, 2, true));
  const r = A.launch(p, 42);
  assert.deepEqual(r.cargo, [21, 20]);
  assert.deepEqual(p.stash, [2]);
  assert.equal(p.pack.length, 0);
  const use = (k) => {
    r.cargo = [k];
    assert.equal(A.use(r, 0), '');
  };
  use(21);
  assert.equal(r.fix, 2);
  use(20);
  assert.equal(r.max, 150);
  r.hp = 40;
  use(17);
  use(9);
  assert.equal(r.hp, 115);
  r.boost = 7;
  use(2);
  assert.equal(r.boost, 0);
  use(13);
  assert.ok(r.lamp);
  use(8);
  assert.equal(r.scan, 35);
  use(12);
  assert.equal(r.cloud, 6);
  use(22);
  assert.equal(r.smoke, 1);
  use(10);
  assert.equal(r.diesel, 25);
  use(4);
  assert.equal(r.gun, 1);
  use(5);
  assert.equal(r.gun, 2);
  assert.deepEqual(r.cargo, [4]);
  use(7);
  assert.equal(r.pierce, A.guns[2].mag);
  r.cargo = [5, 11, 20];
  assert.ok(A.loadFactor(r) < 0.8);
  dock(p);
  assert.equal(p.guns[2], 1);
  assert.ok(A.valid(p));
});
test('Full cargo may exchange cheap driftwood but cannot silently replace a customs pass or a port key', () => {
  const r = profile().run;
  r.cargo = [6, 16, 3, 3, ...Array(A.bays(r) - 4).fill(3)];
  const o = r.loot[0];
  o.k = 18;
  assert.ok(A.take(r, o));
  assert.deepEqual(r.cargo, [6, 16, ...Array(A.bays(r) - 3).fill(3), 18]);
});

test('Old guest saves can resume at sea with ammunition, path and yard defaults', () => {
  const p = profile();
  for (const k of ['mod', 'task', 'built']) delete p[k];
  for (const k of ['mod', 'tubes', 'tubeWait', 'fish', 'path', 'marks', 'gunnery', 'operation'])
    delete p.run[k];
  assert.ok(A.valid(p));
  const old = A.migrate(p);
  step(old, 1.8, { fire: true });
  assert.ok(old.run.kills && old.run.tubes === 2 && A.valid(old));
});
test('A chart order is binding. A missed courier reaches open water and carries its gold away', () => {
  const p = profile(),
    r = p.run;
  assert.ok(A.order(r, 1));
  assert.equal(A.order(r, 1), false);
  const duration = A.deliveryTime(r);
  assert.ok(duration >= 60 && duration <= 62);
  r.enemies = [A.runner(r)];
  r.cloud = 74;
  while (A.runner(r) && r.seconds <= duration + 2) {
    const e = A.runner(r);
    assert.ok(!C.outside(e) && r.rocks.every((o) => A.distance(o, e) > o.size * 0.8 + 46));
    step(p, 0.2);
  }
  assert.ok(!A.runner(r));
  assert.equal(r.delivery, 'escaped');
  assert.ok(r.mark.startsWith('exit'));
  assert.ok(!r.loot.some((o) => o.prize));
  assert.ok(A.valid(p));
});
test('A complete interception under enemy fire brings the seized gold to the warehouse', () => {
  const p = profile(18),
    r = p.run;
  A.order(r, 1);
  function drive(t, x, y) {
    step(p, t, { x, y, fire: true });
  }
  drive(2.2, 0, 0);
  drive(4.1, 1, -1);
  assert.ok(A.torpedo(r));
  assert.ok(!A.torpedo(r));
  drive(1.3, 1, 0);
  drive(1.3, 1, -1);
  drive(1.6, 1, 0);
  drive(1.15, 1, -1);
  drive(0.86, 0, 0);
  if (A.runner(r)) A.torpedo(r);
  drive(1.27, 1, 0);
  drive(0.45, 0, 0);
  assert.equal(r.delivery, 'taken');
  assert.ok(r.cargo.includes(3));
  assert.ok(r.hp < r.max);
  assert.ok(A.valid(p));
  assert.equal(p.stash.length, 0);
  drive(3.4, -1, 1);
  // Cargo now changes cruise speed. Stop on the approach to the actual buoy.
  for(let i=0;i<60*36&&p.run&&r.exit<0;i++){
    const a=A.bearing(r,r.gates[0]);
    drive(1/60,Math.cos(a),Math.sin(a));
  }
  drive(.65,-1,0);
  drive(6.3, 0, 0);
  assert.ok(p.last?.won && p.stash.includes(3));
  assert.ok(p.last.gunnery.damage > 228);
  assert.ok(p.last.path.length > 10 && p.last.marks.some((x) => x[2] === 'gold'));
  assert.ok(A.valid(JSON.parse(JSON.stringify(p))));
});
test('Straight running torpedoes can be evaded, stop on cover and cannot be fired without a solution', () => {
  const p = profile(),
    r = p.run;
  r.enemies = [];
  r.rocks = [];
  assert.ok(!A.torpedo(r));
  assert.equal(r.tubes, 2);
  assert.ok(A.torpedo(r, 0));
  assert.equal(r.tubes, 1);
  assert.ok(!A.torpedo(r, 0));
  r.rocks = [{ x: 180, y: r.y, size: 55, k: 0 }];
  step(p, 0.6);
  assert.equal(r.fish.length, 0);
  const incoming = () => r.fish.push({ x: -370, y: r.y, a: 0, ttl: 700, hostile: true });
  incoming();
  step(p, 1.8, { y: -1 });
  assert.equal(r.hp, r.max);
  step(p, 1.3);
  incoming();
  step(p, 1.8);
  assert.equal(r.hp, r.max - 31);
});
test('Shipyard components are consumed once and a single chosen design survives loss', () => {
  const p = A.profile();
  p.cash = 3450;
  assert.ok(!A.install(p, 0));
  p.stash = [0, 9, 11, 2, 7, 8];
  assert.ok(A.install(p, 0));
  assert.ok(A.delay(p) < A.guns[0].reload);
  assert.ok(A.install(p, 1));
  assert.equal(A.bays(p), 22);
  const cost = p.cash;
  assert.ok(A.install(p, 0));
  assert.equal(p.cash, cost);
  assert.equal(A.bays(p), 20);
  assert.ok(A.install(p, 2));
  assert.deepEqual(p.stash, []);
  const r = A.launch(p, 8);
  assert.equal(r.tubes, 3);
  assert.ok(!A.install(p, 1));
  A.settle(p, false, '弃船');
  assert.ok(A.install(p, 1));
  assert.equal(A.bays(p), 22);
  assert.equal(p.mod, 1);
  assert.ok(A.valid(p));
});
test('Manual bearings, tactical reload and a stern hit differ from auto lock', () => {
  const p = profile(),
    r = p.run;
  r.enemies = [r.enemies[1]];
  r.rocks = [];
  const e = r.enemies[0];
  e.x = r.x + 230;
  e.y = r.y;
  e.dir = 0;
  A.tick(p, { fire: true, aim: 0 }, 1 / 60);
  assert.equal(r.shots[0].a, 0);
  step(p, 0.25);
  assert.equal(e.hp, e.max - 14);
  assert.ok(A.reload(r));
  assert.ok(!A.reload(r));
  step(p, 2);
  assert.equal(r.mag, A.guns[0].mag);
});
test('A bow collision separates hulls and a high-speed ram also damages the pilot', () => {
  const p = profile(),
    r = p.run,
    e = r.enemies[0];
  r.enemies = [e];
  r.rocks = [];
  e.x = 0;
  e.y = r.y - 170;
  e.dir = Math.PI / 2;
  r.vy = -206;
  r.dash = 1;
  step(p, 0.18, { x: 0, y: -1 });
  assert.ok(r.hp === r.max - 8 && e.hp < e.max);
  assert.ok(A.distance(e, r) > 109);
});
