'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('./model');

function play(s, n) {
  assert.ok(T.embark(s, n), 'board stage ' + n);
  for (let turns = 0; turns < 50; turns++) {
    const f = s.fight;
    const result = T.turn(s, T.intent(f).heavy ? 'guard' : f.charge >= 3 ? 'burst' : 'wave');
    if (!s.fight) return result;
  }
  assert.fail('battle must terminate');
}

test('Production respects 10 second ticks and caps at two hours', () => {
  const s = T.newGame(0);
  T.collect(s);
  assert.equal(T.tick(s, 9999), false);
  T.tick(s, 12000);
  assert.deepEqual(s.idle, [12, 9, 6]);
  T.tick(s, 48 * 60 * 60 * 1000);
  assert.deepEqual(T.collect(s), [8640, 6480, 4320]);
  assert.deepEqual(T.collect(s), [0, 0, 0]);
});
test('Upgrades, maps and supplies are gated without partial spending', () => {
  const s = T.newGame();
  const initial = structuredClone(s);
  assert.equal(T.upgrade(s, 2), false);
  assert.equal(T.embark(s, 2), false);
  assert.equal(T.claim(s), null);
  assert.equal(T.spend(s, [10, 10, 900]), false);
  assert.deepEqual(s, initial);
  assert.ok(T.upgrade(s, 3));
  assert.deepEqual(T.claim(s), [260, 120, 0, 10]);
  assert.equal(T.claim(s), null);
  s.cleared = 3;
  assert.equal(T.embark(s, 4), false);
  assert.ok(T.upgrade(s, 4));
  assert.ok(T.embark(s, 4));
  assert.equal(T.embark(s, 4), false);
});
test('A partner cannot serve at sea and at two workshops simultaneously', () => {
  const s = T.newGame();
  s.training[3] = 1;
  assert.equal(T.assign(s, 0, 0), false);
  assert.ok(T.assign(s, 3, 0));
  assert.equal(T.rate(s, 0), 18);
  assert.ok(T.assign(s, 3, 2));
  assert.deepEqual(s.assigned, [-1, -1, 3]);
  T.enlist(s, 3, 1);
  assert.deepEqual(s.assigned, [-1, -1, -1]);
  T.enlist(s, 3, 0);
  assert.deepEqual(s.team, [3, 1, 2]);
});
test('Fittings charge once and only the equipped one affects play', () => {
  const s = T.newGame();
  const starting = s.stock[0];
  const [wood] = T.prize(s, 1);
  assert.ok(T.equip(s, 2));
  assert.equal(T.prize(s, 1)[0], wood * 1.3);
  assert.ok(T.equip(s, 0));
  assert.equal(T.prize(s, 1)[0], wood);
  assert.ok(T.equip(s, 2));
  assert.ok(T.equip(s, 0));
  assert.equal(s.stock[0], starting - 780);
  T.embark(s, 1);
  assert.equal(s.fight.charge, 3);
  assert.equal(T.equip(s, 2), false);
});
test('Charge, guarding, targeting and loss recovery', () => {
  const s = T.newGame();
  s.level[4] = 4;
  s.cleared = 11;
  T.embark(s, 12);
  const before = structuredClone(s.fight);
  assert.equal(T.turn(s, 'burst'), undefined);
  assert.deepEqual(s.fight, before);
  T.turn(s, 'wave');
  assert.equal(T.intent(s.fight).heavy, true);
  const guard = structuredClone(s);
  T.turn(guard, 'guard');
  T.turn(s, 'wave');
  assert.ok(guard.fight.party[1].hp > 0);
  assert.equal(s.fight, null);
  while (s.fight) T.turn(s, 'wave');
  assert.equal(s.wins, 0);
  T.embark(s, 7);
  assert.ok(T.intent(s.fight).rear);
  T.turn(s, 'wave');
  assert.equal(s.fight.party[0].hp, s.fight.party[0].max);
  assert.ok(s.fight.party[2].hp < s.fight.party[2].max);
});
test('All islands are reachable with starting stock, quests and earned supplies alone', () => {
  const s = T.newGame();
  const claim = () => {
    while (T.claim(s)) {}
  };
  T.collect(s);
  T.upgrade(s, 3);
  claim();
  T.upgrade(s, 0);
  for (let n = 1; n <= 12; n++) {
    if (s.level[3] < T.beacon(n)) assert.ok(T.upgrade(s, 3));
    if (s.level[4] < T.beacon(n)) assert.ok(T.upgrade(s, 4));
    const target = [1, 2, 2, 2, 3, 3, 4, 5, 6, 6, 7, 7][n - 1];
    for (const id of s.team)
      while (s.training[id] < target) assert.ok(T.train(s, id), 'train before ' + n);
    if (n === 5) assert.ok(T.equip(s, 1));
    claim();
    const r = play(s, n);
    assert.ok(r.win, 'win stage ' + n);
    if (n === 2) assert.ok(T.assign(s, 3, 0));
    claim();
  }
  assert.equal(s.quest, T.quests.length);
  assert.equal(s.cleared, 12);
  assert.ok(s.training.every(Boolean));
  assert.ok(T.accessible(s, 13));
  assert.equal(T.accessible(s, 14), false);
  const replay = play(s, 2);
  assert.equal(replay.recruited, -1);
  assert.equal(replay.reward[3], 3);
});
