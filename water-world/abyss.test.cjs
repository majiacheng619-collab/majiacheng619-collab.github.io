'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const A = require('./abyss.js'),
  L = require('./logbook.js'),
  V = require('./vault.js');
function pass(r, n) {
  for (let i = 0; i < Math.round(n * 25); i++) A.tick(r, 0.04);
}
function voyage(s, ship, branch) {
  let r = A.make(s),
    count = 0;
  A.travel(r, A.target(r));
  for (let i = 0; i < 23000; i++) {
    const t = A.target(r);
    if (r.prompt) {
      const kind = r.prompt.kind;
      if (kind === 'tune') {
        assert.ok(!A.tune(r, A.frequency(r) + 7));
        assert.ok(A.tune(r, A.frequency(r)));
      } else if (kind === 'story') {
        assert.ok(A.decide(r, branch));
        assert.equal(s.history.length, ++count);
        if (count === 4) assert.ok(A.changeShip(s, ship));
      } else if (kind === 'port') {
        r.prompt = null;
        A.travel(r, A.target(r));
      } else if (kind === 'ending' || kind === 'result') return s;
      else assert.fail('Unexpected event ' + kind + ' near ' + t.name);
    }
    if ((s.daily ? s.samples < 3 : L.get(s)?.action === 'scan') && A.distance(s, t) < 240 && !s.sonar)
      A.pulse(r);
    if (!s.route && !s.foes.length && !r.prompt) A.travel(r, A.target(r));
    A.tick(r, 0.04);
    r.events.length = 0;
    if (i === 1337) {
      const incoming = JSON.parse(JSON.stringify(s));
      assert.ok(A.valid({ ...A.profile(), [s.daily ? 'daily' : 'main']: incoming }));
      r = A.make(incoming);
      s = incoming;
    }
  }
  assert.fail('Navigation stalled near ' + A.target(r).name + ' (' + s.x + ', ' + s.y + ')');
}
test('Story is a real decision gate and opening the record changes the next destination', () => {
  for (let n = 0; n < 2; n++) {
    const s = A.fresh(),
      r = A.make(s);
    A.travel(r, A.target(r));
    pass(r, 8);
    assert.equal(r.prompt.kind, 'story');
    const before = structuredClone(s);
    pass(r, 6);
    assert.deepEqual(s, before);
    assert.ok(A.decide(r, n));
    assert.ok(!A.decide(r, n));
    assert.equal(s.lives, n === 0 ? 17 : 0);
    assert.equal(s.officer, n + 1);
    assert.equal(A.target(r).k, n === 0 ? 6 : 1);
  }
});
test('Six full campaign runs complete 20 decisions across all three hulls and both starting branches', () => {
  for (let ship = 0; ship < 3; ship++)
    for (let branch = 0; branch < 2; branch++) {
      const s = voyage(A.fresh(), ship, branch);
      assert.equal(s.history.length, 20);
      assert.equal(s.ship, ship);
      assert.equal(s.roster.length, 6);
      assert.ok(s.kills >= 3);
      assert.ok(s.visited.length >= 6);
      assert.ok(s.scans >= 3);
      assert.ok(s.hull > 0 && s.fuel > 0 && s.lives > 0);
      assert.ok(L.ending(s));
      assert.equal(s.voyages, 0);
      assert.ok(A.valid({ ...A.profile(), main: s }));
    }
});
test('Coordinates regenerate independently of cache eviction and charting order', () => {
  const s = A.fresh(),
    r = A.make(s),
    far = A.area(r, -48916, 83155);
  for (let n = 0; n < 600; n++) A.area(r, n, -2 * n);
  assert.ok(r.cache.size <= 100);
  assert.deepEqual(A.area(r, -48916, 83155), far);
  assert.notDeepEqual(A.area(r, 2, 1), A.zone(2, 1, s.seed + 12));
  assert.equal(A.coord(-1401), -1);
  assert.equal(A.coord(1399), 0);
  const k = A.area(r, 2, 2).items[6];
  s.x = k.x;
  s.y = k.y + 111;
  A.tick(r, 0.02);
  assert.equal(r.here, '2,2');
  assert.ok(s.visited.includes('2,2'));
});
test('Daily route is deterministic within one UTC day and separated from the campaign', () => {
  const main = A.profile(),
    before = structuredClone(main);
  const day = '2026-12-17';
  assert.deepEqual(A.challenge(day), A.challenge(day));
  assert.notEqual(A.challenge(day).seed, A.challenge('2026-12-18').seed);
  const s = voyage(A.challenge(day), 0, 0);
  assert.equal(s.samples, 3);
  assert.equal(s.ended, 'win');
  assert.deepEqual(main, before);
  const out = A.make(A.challenge(day));
  out.s.seconds = 299.99;
  A.tick(out, 0.04);
  assert.equal(out.s.ended, 'out');
});
test('Sonar lock, hostile intercept, evasive boost, emergency tow and port network', () => {
  const s = A.fresh(),
    r = A.make(s);
  s.history = [0, 1];
  const o = A.target(r);
  s.x = o.x;
  s.y = o.y + 124;
  assert.ok(A.pulse(r));
  assert.equal(r.prompt.kind, 'tune');
  assert.ok(A.tune(r, 0, true));
  assert.equal(s.foes.length, 1);
  assert.equal(s.heat, 32);
  assert.ok(A.boost(r));
  assert.ok(!A.boost(r));
  s.metal = 100;
  s.fuel = 0;
  A.tick(r, 0.04);
  assert.equal(r.prompt.kind, 'towed');
  assert.equal(s.metal, 72);
  assert.equal(s.history.length, 2);
  assert.ok(!A.transfer(r, o.id));
  s.relays.push(o.id);
  s.intel = 1;
  assert.ok(A.transfer(r, o.id));
  assert.equal(s.intel, 0);
});
test('Contract premiums and upgrades are paid once and ship changes do not refill the tank', () => {
  const s = A.fresh(),
    r = A.make(s);
  s.history = [0, 0, 0, 0];
  const job = A.offers(r, A.port(r))[0],
    o = A.site(r, ...job.to, 0);
  s.job = job;
  s.x = o.x;
  s.y = o.y + o.radius + 14;
  A.travel(r, o);
  A.tick(r, 0.04);
  assert.equal(s.metal, 8 + job.price + 12);
  assert.equal(s.delivered, 1);
  assert.equal(s.job, null);
  const amount = s.metal;
  assert.ok(A.upgrade(s, 0));
  assert.equal(s.metal, amount - 8);
  s.metal = 0;
  assert.ok(!A.upgrade(s, 2, true));
  s.fuel = 62.5;
  A.changeShip(s, 2);
  assert.equal(s.fuel, 92.5);
});
test('Encrypted vault isolates users, rotates IVs, verifies integrity and defends against stale tabs', async () => {
  const mem = () => {
    const m = new Map();
    return {
      getItem: (k) => m.get(k) ?? null,
      setItem: (k, v) => m.set(k, v),
      removeItem: (k) => m.delete(k),
    };
  };
  const storage = mem(),
    v = V.create(storage, A.valid),
    p = A.profile(),
    name = '蓝调07',
    key = crypto.randomUUID();
  p.main.lives = 17;
  await v.save(p);
  await v.register(name, key, p);
  assert.equal(storage.getItem('undertow.v2.guest'), null);
  const first = await v.backup();
  for (const word of ['history', 'lives', name, key]) assert.ok(!first.includes(word));
  await v.save(p);
  const second = await v.backup();
  assert.notEqual(JSON.parse(first).iv, JSON.parse(second).iv);
  const b = V.create(mem(), A.valid),
    bad = JSON.parse(first);
  bad.data = (bad.data[0] === 'A' ? 'B' : 'A') + bad.data.slice(1);
  await assert.rejects(b.login(name, key, JSON.stringify(bad)));
  await assert.rejects(b.login(name, key + '!', first));
  await assert.rejects(b.login('另一个人', key, first));
  assert.deepEqual(await b.login(name, key, second), p);
  await b.lock();
  await assert.rejects(b.login(name, key, first));
  const tab = V.create(storage, A.valid);
  await tab.login(name, key);
  p.main.lives = 24;
  await v.save(p);
  await assert.rejects(tab.save(p));
  await v.change(key, key + '-new');
  await v.lock();
  await assert.rejects(v.login(name, key));
  assert.deepEqual(await v.login(name, key + '-new'), p);
  await v.lock();
  const empty = A.profile();
  await v.register('第二位', key, empty);
  await v.lock();
  assert.deepEqual(await v.login(name, key + '-new'), p);
});
