'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const P = require('./passage.js');
const advance = (r, seconds) => {
  for (let i = 0; i < Math.round(seconds * 20); i++) P.tick(r, 0.05);
};
test('Legacy saves open at the raft, invalid or repeated items never enter the inventory', () => {
  const r = P.create();
  assert.equal(r.p.step, 0);
  assert.equal(r.p.auto, true);
  assert.equal(r.p.aboard, true);
  assert.deepEqual([r.p.x, r.p.y], [2105, 3155]);
  assert.equal(P.current(r).type, 'rescue');
  const clean = P.restore({
    version: 1,
    x: -1,
    y: 999999,
    step: 5,
    wood: Infinity,
    gears: [1, 1, 1],
    picked: [1, 2, -5, 1, 0.5, 1e9],
    seen: ['0', 4, 4],
  });
  assert.deepEqual(clean.picked, [1, 2]);
  assert.deepEqual(clean.seen, [4]);
  assert.deepEqual(clean.gears, [-1, -1, -1]);
  assert.equal(clean.wood, 0);
  assert.ok(clean.x > 0 && clean.y < P.height);
  assert.equal(P.choose(r, 0), false);
});
test('Every route completes all chapters without tapping resources or claiming quests', () => {
  for (let variation = 0; variation < 8; variation++) {
    let r = P.create();
    const ids = [],
      gear = [variation & 1, (variation >> 1) & 1, (variation >> 2) & 1];
    const events = [];
    let saved = false;
    for (let i = 0; i < 12000 && P.current(r); i++) {
      const m = P.current(r);
      if (m.type === 'choice') {
        const prior = r.p.step;
        advance(r, 4);
        assert.equal(r.p.step, prior);
        assert.equal(P.choose(r, 2), false);
        assert.ok(P.choose(r, gear[m.id]));
        assert.ok(!P.choose(r, 0));
      }
      P.tick(r, 0.05);
      for (const e of r.events.splice(0)) {
        events.push(e);
        if (e.type === 'complete') ids.push(e.step);
      }
      if (!saved && r.p.step === 16 && r.p.damage > 0) {
        const snap = JSON.parse(JSON.stringify(r.p));
        r = P.create(snap);
        assert.equal(r.p.damage, snap.damage);
        assert.equal(r.p.x, snap.x);
        assert.deepEqual(r.p.picked, snap.picked);
        saved = true;
      }
    }
    assert.equal(saved, true);
    assert.deepEqual(
      ids,
      Array.from({ length: 35 }, (_, i) => i + 1),
    );
    assert.equal(events.filter((e) => e.type === 'finish').length, 1);
    assert.equal(events.filter((e) => e.mission?.type === 'tower').length, 4);
    assert.equal(events.filter((e) => e.mission?.type === 'fight').length, 4);
    assert.ok(events.some((e) => e.type === 'collect' && e.by > 0));
    assert.ok(events.some((e) => e.type === 'shot'));
    assert.ok(!events.some((e) => e.type === 'repair'));
    assert.deepEqual(r.p.gears, gear);
    assert.equal(r.companions.length, 5);
    assert.equal(r.used.size, r.p.picked.length);
    assert.ok(r.p.wood >= 0 && r.p.iron >= 0);
    assert.ok(P.dist(r.p, { x: P.home[0], y: P.home[1] }) < 80);
    assert.equal(r.p.auto, false);
    assert.ok(r.seen.size > 100);
    advance(r, 2);
    assert.equal(r.events.filter((e) => e.type === 'complete').length, 0);
  }
});
test('Free navigation interrupts guidance, visits waypoints and collects each treasure only once', () => {
  const chests = P.objects.filter((o) => o.type === 'chest');
  assert.equal(chests.length, 24);
  assert.equal(P.islands.length, 12);
  const r = P.create();
  const treasure = chests[0];
  P.moveTo(r, treasure.x, treasure.y);
  assert.equal(r.p.auto, false);
  advance(r, 18);
  assert.equal(r.p.step, 0);
  assert.ok(P.dist(r.p, treasure) < 9);
  assert.ok(r.used.has(treasure.n));
  assert.equal(r.events.filter((e) => e.type === 'chest').length, 1);
  const again = P.create(JSON.parse(JSON.stringify(r.p)));
  advance(again, 2);
  assert.equal(again.events.filter((e) => e.type === 'chest').length, 0);
  P.guide(again, true);
  advance(again, 20);
  assert.ok(again.p.step >= 1);
  assert.equal(again.manual, null);
  const free = P.create({ ...again.p, step: 35 });
  advance(free, 350);
  assert.equal(free.events.filter((e) => e.type === 'chest').length, 23);
  assert.equal(free.focus, null);
});
test('Combat telegraphs hits, dash has cooldown and a wrecked boat is repaired', () => {
  const m = P.stages[8];
  const stand = () => P.create({ version: 1, step: 8, x: m.x - 140, y: m.y, auto: false });
  const r = stand();
  advance(r, 1.7);
  assert.ok(r.warning);
  const before = r.p.damage;
  assert.ok(P.dash(r));
  assert.ok(!P.dash(r));
  assert.equal(r.p.damage, before + 9);
  assert.ok(r.events.some((e) => e.type === 'blast' && e.counter));
  advance(r, 0.75);
  assert.equal(r.p.hp, 100);
  assert.equal(r.warning, null);
  const fail = stand();
  fail.p.hp = 1;
  advance(fail, 2.4);
  assert.ok(fail.events.some((e) => e.type === 'repair'));
  assert.equal(fail.p.hp, 100);
  assert.equal(fail.p.step, 8);
  assert.equal(fail.p.damage, 0);
  assert.ok(P.dist(fail.p, m) > 320);
});
