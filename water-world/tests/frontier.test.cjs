'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const A = require('../game/raid.js'),
  F = require('../game/frontier.js'),
  S = require('../game/shore.js'),
  L = require('../game/loadout.js');
const round = (seed = 8735) => {
  const p = purchased();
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
const purchased = require('./vessel.cjs');

test('Locker search takes time and walking interrupts collection until a new search starts', () => {
  const p = round(), r = p.run;
  S.scene(r).guards = [];
  at(r, { x: 720, y: 1050 });
  const locker = S.near(r);
  assert.equal(S.interact(r), 'case');
  assert.equal(A.collect(r, 0), false);
  for (let i = 0; i < 34; i++) S.tick(r, {}, 1 / 60);
  assert.equal(locker.revealed, 1);
  S.tick(r, { x: 1 }, 1 / 60);
  assert.ok(!S.movingSearch(r));
  assert.equal(A.collect(r, 0), false);
  assert.equal(S.interact(r), 'case');
  const item = locker.items[0];
  assert.ok(A.collect(r, 0));
  assert.deepEqual(r.cargo, [item]);
  assert.equal(locker.revealed, 0);
  assert.equal(A.collect(r, 0), false);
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
  l.guards = [];
  for (let i = 0; i < 22; i++) S.tick(r, {}, 1 / 60);
  assert.equal(r.marine.hit, 0);
  at(r, l.cases[0]);
  assert.equal(S.interact(r), 'case');
  for (let i = 0; i < 34; i++) S.tick(r, {}, 1 / 60);
  assert.ok(A.collect(r, 0));
  assert.equal(r.cargo[0], 18);
  assert.equal(S.interact(r), '已收起');
  at(r, l.lift);
  assert.equal(S.interact(r), 'lift');
  assert.ok(!r.lower);
  assert.equal(S.interact(r), 'lift');
  assert.ok(!S.scene(r).cases[0].items.includes(18));
  assert.ok(A.valid(p));
});

test('Death on foot cancels an unregistered flag and all deployed firearms, while the port survives', () => {
  const p = purchased();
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

test('The first pack fills by volume, upgrades add space, and switching back cannot lose cargo', () => {
  const p = A.profile();
  const initial = p.bag;
  p.stash = Array(130).fill(28);
  assert.equal(L.snapshot(p).cap.bag, 20000);
  while (p.stash.length && A.stow(p, 0)) {}
  const t = L.snapshot(p);
  assert.equal(p.pack.length, 108);
  assert.equal(p.stash.length, 22);
  assert.ok(t.used.bag <= t.cap.bag);
  p.cash = 2000;
  assert.ok(F.pack(p, 3));
  const cash = p.cash;
  assert.equal(L.snapshot(p).cap.bag, 60000);
  assert.ok(A.stow(p, 0));
  assert.match(L.check({ ...p, bag: initial }), /背包/);
  assert.throws(() => A.launch({ ...p, bag: initial }, 6), /背包/);
  assert.equal(p.pack.length, 109);
  assert.ok(A.stow(p, p.pack.length - 1, true));
  assert.equal(L.check({ ...p, bag: initial }), '');
  assert.ok(F.pack(p, initial));
  assert.ok(F.pack(p, 3));
  assert.equal(p.cash, cash);
});

test('Material lots occupy a stable range separate from equipment and recycle by family', () => {
  assert.equal(A.goods.length, 288121);
  assert.equal(F.types.length, 2880);
  for (let i = 0; i < F.types.length; i++) {
    for (const slot of [0, 99]) {
      const k = F.offset + 100 * i + slot, s = F.spec(k);
      assert.equal(s.t, F.types[i]);
      assert.ok(s.count >= 1 && s.units >= 1 && A.goods[k][1] > 0 && A.goods[k][4] > 0);
    }
  }
  const p = purchased();
  p.stash = [F.offset, F.offset + 99, 3, 24];
  assert.ok(F.recycle(p, 0) > 2);
  assert.deepEqual(p.stash, [3, 24]);
  assert.equal(F.recycle(p, -1), 0);
});

test('New profiles swim in the port and unlock the two other charts by experience', () => {
  const first = A.profile();
  assert.equal(first.cash, 600);
  assert.ok(!first.ships.some(Boolean));
  const voyage = A.launch(first, 44);
  assert.ok(voyage.swim);
  assert.equal(voyage.zone, 0);
  assert.ok(!A.torpedo(voyage));
  const p = purchased();
  assert.deepEqual(A.maps.map(m => m[0]), ['港口', '断桥航道', '北方封锁线']);
  assert.ok(!A.fit(p, 'map', 1));
  p.xp = 100;
  assert.ok(A.fit(p, 'map', 1));
  assert.ok(!A.fit(p, 'map', 2));
  p.xp = 360;
  assert.ok(A.fit(p, 'map', 2));
  p.sector = 5050;
  assert.throws(() => A.launch(p, 3), /主线地图/);
});

test('Old mid-raid saves retain their loadout, timer and crew. Invalid interior coordinates are rejected', () => {
  const p = purchased(),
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
