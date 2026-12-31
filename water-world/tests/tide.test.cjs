const test = require('node:test'),
  assert = require('node:assert/strict'),
  A = require('../game/raid'),
  T = require('../game/tide');
function ready(role) {
  const p = purchased(),
    r = A.launch(p, 123);
  A.order(r, role == null ? 3 : 2);
  A.sortie(p, role);
  return p;
}
function saved(p) {
  const copy = JSON.parse(JSON.stringify(p));
  assert.ok(A.valid(copy));
  return copy;
}
function sink(p) {
  p.run.hp = 0;
  p.run.cause = '炮艇';
  A.tick(p, {}, 0.02);
  assert.equal(p.run.drift.film, 4);
  assert.equal(A.drift(p, 0), null);
  A.tick(p, {}, 4);
  assert.equal(p.run.drift.left, 90);
}
const purchased = require('./vessel.cjs');

test('Cargo curve, paid seals, capacity and protected goods', () => {
  const p = ready(),
    r = p.run;
  r.cargo = [6, 0, 1, 2];
  r.bins = r.cargo.map(() => 'ship');
  const x = T.ratio(r);
  assert.ok(x > 0);
  for (const [load, v] of T.cfg.curve) assert.ok(Math.abs(T.factor(load) - v) < 1e-6);
  assert.ok(!T.seal(p, 0));
  assert.ok(T.seal(p, 1));
  assert.ok(T.seal(p, 1));
  assert.ok(!T.seal(p, 1));
  assert.equal(T.ratio(r), x);
  assert.ok(p.cash < 600);
  A.settle(p, false, '弃船');
  assert.deepEqual(saved(p).stash, [0, 1]);
});

test('Salvage cost increases as time elapses, only one payout after reload', () => {
  let p = ready();
  p.run.cargo = [1, 0];
  p.run.bins = p.run.cargo.map(() => 'ship');
  assert.ok(T.seal(p, 0));
  sink(p);
  const fee = T.tow(p.run);
  A.tick(p, {}, 30);
  p = saved(p);
  const total = T.tow(p.run),
    cash = p.cash;
  assert.ok(total > fee);
  A.drift(p, 0);
  assert.equal(p.cash, cash - total);
  assert.equal(A.drift(p, 0), null);
  assert.deepEqual(saved(p).stash, [1, 0]);
});

test('Repair saves hull, floating cargo on next matching chart only', () => {
  let p = ready(),
    r = p.run;
  r.cargo = [0, 0, 0, 1, 2];
  r.bins = r.cargo.map(() => 'ship');
  r.fix = 0;
  sink(p);
  assert.equal(A.drift(p, 1), null);
  r.fix = 1;
  assert.ok(A.drift(p, 1).rescue.ok);
  p = saved(p);
  assert.equal(p.wreck.items.length, 2);
  const q = A.launch(p, 11);
  A.order(q, 3);
  A.sortie(p);
  A.sortie(p);
  assert.equal(p.wreck, undefined);
  assert.equal(q.mark, 'wreck');
  const items = q.loot.filter((o) => o.wreck);
  assert.equal(items.length, 2);
  for (const item of items) assert.ok(A.take(q, item));
  assert.match(q.mark, /^exit/);
  saved(p);
});

test('No response defaults to drifting at 90s, seal always returned', () => {
  const p = ready();
  p.run.cargo = [1, 0];
  p.run.bins = p.run.cargo.map(() => 'ship');
  assert.ok(T.seal(p, 0));
  sink(p);
  A.tick(p, {}, 89);
  assert.ok(p.run);
  const o = A.tick(p, {}, 1);
  assert.equal(o.rescue.id, 2);
  assert.equal(o.rescue.ok, false);
  assert.deepEqual(saved(p).stash, [1]);
});

test('Contract watch counts even when sealed, no double payment', () => {
  const p = ready();
  p.run.orders = 1;
  p.run.cargo = [1];
  p.run.bins = p.run.cargo.map(() => 'ship');
  assert.ok(T.seal(p, 0));
  const n = p.cash;
  assert.equal(A.settle(p, true, '西堤').reward, 180);
  assert.equal(A.settle(p, true, '西堤'), null);
  assert.equal(saved(p).cash, n + 180);
});

test('Every captain can trigger once per cooldown', () => {
  for (let i = 0; i < 5; i++) {
    const p = ready(),
      r = p.run;
    r.officer = i;
    assert.ok(T.skill(r, A));
    assert.ok(!T.skill(r, A));
    saved(p);
  }
});

test('Fleet saves across three roles and grants victory after three waves', () => {
  for (let i = 0; i < 3; i++) {
    let p = ready(i);
    for (let wave = 1; wave <= 3; wave++) {
      A.tick(p, {}, 0.02);
      p = saved(p);
      assert.equal(p.run.fleet.wave, wave);
      assert.equal(p.run.enemies.length, 4);
      p.run.enemies = [];
      p.run.fleet.next = 0;
    }
    const o = A.tick(p, {}, 0.02);
    assert.ok(o.won);
    assert.equal(o.reward, 1200);
    assert.equal(saved(p).renown, 1);
  }
});

test('Eight seconds at each clear buoy wins independently of kills', () => {
  const p = ready(1),
    r = p.run;
  r.fleet.next = 999;
  r.mines = [];
  let o;
  for (const b of r.fleet.buoys) {
    r.x = b.x;
    r.y = b.y;
    for (let i = 0; i < 81 && !o; i++) o = A.tick(p, {}, 0.1);
  }
  assert.equal(o.reward, 1800);
  saved(p);
});

test('Early extraction pays captured buoys but no victory bonus', () => {
  const p = ready(2);
  p.run.fleet.prize = 200;
  assert.equal(A.settle(p, true, '西堤').reward, 200);
  assert.ok(!p.renown);
});

test('Enemy salvo hits escort at actual impact point', () => {
  const p = ready(1),
    r = p.run;
  A.tick(p, {}, 0.02);
  const e = r.enemies[0],
    a = r.fleet.allies[0];
  r.rocks = [];
  e.kind = 3;
  const before = a.hp;
  a.x = e.x + 40;
  a.y = e.y;
  e.aim = { spots: [{ x: a.x, y: a.y }], left: 0.01, total: 0.02, radius: 70 };
  A.tick(p, {}, 0.02);
  assert.ok(a.hp < before);
  assert.equal(r.hp, r.max);
  saved(p);
});
