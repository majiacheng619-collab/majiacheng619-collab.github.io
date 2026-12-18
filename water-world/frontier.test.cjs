'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const A = require('./raid.js'),
  F = require('./frontier.js'),
  S = require('./shore.js'),
  O = require('./ocean.js');
const round = (seed = 8735) => {
  const p = A.profile();
  A.order(A.launch(p, seed), 3);
  assert.equal(A.search(p.run), '');
  return p;
};
function go(p, input, predicate, seconds = 10) {
  for (let i = 0; i < 60 * seconds && p.run; i++) {
    A.tick(p, input, 1 / 60);
    if (predicate()) return true;
  }
  return false;
}
const at = (r, obj) => {
  r.marine.x = obj.x;
  r.marine.y = obj.y;
};
const reload = (p) => {
  const a = JSON.parse(JSON.stringify(p));
  assert.ok(A.valid(a));
  return A.migrate(a);
};

test('Walk in, raid the first locker, win the stairway, switch to a dropped weapon and claim the signal before extraction', () => {
  const p = round(),
    r = p.run,
    m = r.marine,
    l = S.scene(r);
  const forward = { y: -1, fire: true };
  assert.ok(go(p, forward, () => m.y < 1050));
  assert.equal(S.interact(r), 'case');
  while (A.collect(r, 0)) {}
  assert.ok(r.cargo.includes(21));
  assert.ok(go(p, forward, () => S.near(r)?.name.includes('背囊')));
  assert.ok(r.boardKills >= 1);
  const k = S.near(r).items[0];
  assert.ok(k >= 23 && k <= 26);
  assert.ok(A.collect(r, 0));
  assert.equal(A.use(r, r.cargo.indexOf(k)), '');
  assert.equal(m.weapon, k - 22);
  assert.ok(!r.cargo.includes(k));
  assert.ok(go(p, forward, () => m.y < 170));
  assert.ok(l.guards.every((g) => g.hp <= 0));
  assert.match(S.interact(r), /接通/);
  assert.equal(r.claims.length, 1);
  assert.deepEqual(p.flags, []);
  assert.ok(go(p, { y: 1 }, () => S.near(r) === S.boat));
  assert.equal(S.interact(r), 'board');
  const step = (input, n) => {
    for (let i = 0; i < n && p.run; i++) A.tick(p, input, 1 / 60);
  };
  step({ fire: true }, 120);
  step({ fire: true, x: -1, y: -1 }, 100);
  assert.ok(go(p, { x: -1, fire: true }, () => r.exit === 0, 17));
  step({ x: -1, fire: true }, 42);
  step({ fire: true }, 410);
  assert.ok(p.last.won);
  assert.equal(p.last.boardKills, 2);
  assert.equal(p.flags.length, 1);
  assert.ok(p.stash.includes(k));
  const saved = reload(p);
  assert.ok(F.recycle(saved, -1) >= 4);
  assert.ok(F.build(saved, 0));
  assert.ok(!F.build(saved, 0));
  assert.deepEqual(saved.base, [1, 0, 0, 0]);
  assert.ok(saved.stash.includes(k));
  const next = A.launch(saved, 9325);
  assert.equal(next.max, 120);
  assert.equal(A.bays(next), 24);
  assert.equal(next.scan, 45);
  assert.ok(!F.build(saved, 0));
  assert.equal(F.recycle(saved, -1), 0);
});

test('An active lower deck can be restored, damaged by live hazards, powered off and revisited without duplicating its gold', () => {
  let p = round(),
    r = p.run,
    l = S.scene(r);
  at(r, l.lift);
  assert.match(S.interact(r), /配电/);
  at(r, l.lever);
  S.interact(r);
  assert.ok(l.power);
  at(r, l.lift);
  assert.equal(S.interact(r), 'lift');
  assert.ok(r.lower);
  p = reload(p);
  r = p.run;
  l = S.scene(r);
  const h = l.hazards[0];
  at(r, h);
  r.seconds = 7.3 - h.phase;
  A.tick(p, {}, 1 / 60);
  assert.equal(r.marine.hp, 78);
  at(r, l.lever);
  S.interact(r);
  assert.ok(l.power);
  at(r, l.cases[0]);
  assert.ok(A.collect(r, 0));
  assert.equal(r.cargo[0], 18);
  at(r, l.lift);
  assert.equal(S.interact(r), 'lift');
  assert.ok(!r.lower);
  assert.equal(S.interact(r), 'lift');
  assert.ok(!S.scene(r).cases[0].items.includes(18));
  assert.ok(A.valid(p));
});

test('Death on foot cancels an unregistered flag and all deployed firearms, while the port survives', () => {
  const p = A.profile();
  p.base[0] = 1;
  p.stash = [24, 29, 3];
  A.stow(p, 0);
  A.stow(p, 0);
  const r = A.launch(p, 851);
  A.order(r, 3);
  assert.equal(r.marine.weapon, 2);
  A.search(r);
  r.claims.push(30000);
  r.marine.hp = 1;
  at(r, { x: 720, y: 810 });
  assert.ok(go(p, {}, () => !p.run, 8));
  assert.equal(p.last.reason, '岸上阵亡');
  assert.equal(p.flags.length, 0);
  assert.deepEqual(p.stash, [3]);
  assert.equal(p.base[0], 1);
});

test('Backpacks set real shared capacity and speed, and a twelve-item pre-load is supported', () => {
  const p = A.profile();
  p.cash = 2000;
  assert.ok(F.pack(p, 3));
  const cash = p.cash;
  assert.equal(A.bays(p), 60);
  assert.ok(F.pack(p, 0));
  assert.equal(A.bays(p), 12);
  assert.ok(F.pack(p, 3));
  assert.equal(cash, p.cash);
  p.stash = Array(14).fill(28);
  for (let j = 0; j < 12; j++) assert.ok(A.stow(p, 0));
  assert.ok(!A.stow(p, 0));
  const r = A.launch(p, 6);
  assert.ok(!F.pack(p, 1));
  A.order(r, 3);
  A.search(r);
  assert.ok(A.valid(p));
  A.tick(p, { y: -1 }, 0.02);
  assert.ok(r.marine.v < 154);
  assert.equal(r.cargo.length, 12);
});

test('Every material lot has a meaningful quantity, mass, salvage path and stable index', () => {
  assert.equal(A.goods.length, 24031);
  assert.equal(F.types.length, 240);
  assert.equal(new Set(A.goods.map((g) => g[0])).size, A.goods.length);
  for (let k = F.offset; k < A.goods.length; k++) {
    const s = F.spec(k),
      g = A.goods[k];
    assert.ok(s.count >= 1 && s.units >= 1 && g[1] > 0 && g[4] > 0);
    assert.equal(s.t.f, Math.floor((k - F.offset) / 3000));
  }
  const p = A.profile();
  p.stash = [F.offset, F.offset + 99, 3, 24];
  assert.ok(F.recycle(p, 0) > 2);
  assert.deepEqual(p.stash, [3, 24]);
  assert.equal(F.recycle(p, -1), 0);
  for (let i = 0; i < 4; i++) {
    p.stock.fill(200);
    p.cash = 10000;
    p.flags = [];
    assert.ok(F.build(p, i));
    assert.ok(!F.build(p, i));
    p.flags = [5, 6, 7, 8];
    assert.ok(F.build(p, i));
    assert.ok(F.build(p, i));
    assert.ok(!F.build(p, i));
  }
  const r = A.launch(p, 3);
  assert.equal(r.max, 140);
  assert.equal(r.tubes, 5);
  assert.equal(r.marine.heal, 4);
  assert.equal(r.scan, 90);
});

test('Remote chart addresses are stable and crossing preserves wounds, expiry, cargo, equipment and claims', () => {
  const start = (seed) => {
    const p = A.profile();
    assert.ok(O.choose(p, 5050));
    const r = A.launch(p, seed);
    return p;
  };
  const p = start(3),
    r = p.run,
    r2 = start(7).run;
  assert.deepEqual(r.rocks, r2.rocks);
  assert.deepEqual(r.places, r2.places);
  assert.equal(r.places.length, 6);
  assert.ok(A.valid(p));
  Object.assign(r, { x: 1860, y: 0, seconds: 55, hp: 82, cargo: [9, 21], claims: [5050] });
  assert.ok(A.changeSector(p));
  assert.equal(r.sector, 5051);
  assert.equal(r.seconds, 55);
  assert.deepEqual(r.claims, [5050]);
  assert.deepEqual(r.cargo, [9, 21]);
  assert.equal(r.hp, 82);
  assert.notDeepEqual(r.rocks, r2.rocks);
  r.x = -1810;
  assert.ok(!A.changeSector(p));
  assert.ok(A.valid(p));
  r.sector = 5099;
  r.x = 1890;
  assert.equal(O.seam(r), null);
});

test('Old mid-raid saves retain their loadout, timer and crew. Invalid interior coordinates are rejected', () => {
  const p = A.profile(),
    r = A.launch(p, 123);
  for (const k of Object.keys(F.defaults())) {
    delete p[k];
    delete r[k];
  }
  for (const k of ['rooms', 'marine', 'claims', 'visited']) delete r[k];
  r.cargo = [5, 13];
  r.seconds = 93;
  const v = reload(p);
  assert.equal(v.run.seconds, 93);
  assert.equal(v.bag, 1);
  assert.deepEqual(v.run.cargo, [5, 13]);
  const bad = round();
  bad.run.marine.y = 'bad';
  assert.equal(A.valid(bad), false);
});
