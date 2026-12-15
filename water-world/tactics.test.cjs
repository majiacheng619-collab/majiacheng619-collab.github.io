'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('./model');
const V = require('./tactics');

test('An old save resumes exactly where it left off, even in a fight', () => {
  const s = T.newGame(1000);
  assert.ok(T.embark(s, 1));
  T.turn(s, 'wave');
  const old = structuredClone(s);
  V.restore(s);
  const { voyage, ...core } = s;
  assert.deepEqual(core, old);
  assert.deepEqual(voyage, { speed: 1, stars: Array(6).fill(false), slots: [null, null, null] });
  assert.equal(V.apply(s, V.capture(s)), false);
  assert.equal(V.rehearsal(s, 1), null);
  assert.equal(V.recommend(s, 1), null);
  assert.deepEqual(V.play(s, 'burst').result, T.turn(old, 'burst'));
  assert.deepEqual(s.fight, old.fight);
});

test('Saved formations use only owned equipment and available, unique crew', () => {
  const s = V.restore(T.newGame());
  s.training[3] = 1;
  assert.ok(T.assign(s, 3, 1));
  assert.ok(T.equip(s, 1));
  const preset = V.capture(s);
  s.voyage.slots[0] = preset;
  assert.ok(T.enlist(s, 3, 0));
  s.voyage.slots[1] = V.capture(s);
  assert.deepEqual(preset.team, [1, 0, 2]);
  assert.deepEqual(preset.assigned, [-1, 3, -1]);
  assert.ok(V.apply(s, preset));
  assert.deepEqual(V.capture(s), preset);
  const saved = structuredClone(s);
  for (const invalid of [
    null,
    { ...preset, team: [0, 0, 1] },
    { ...preset, assigned: [2, 3, -1] },
    { ...preset, team: [5, 1, 0] },
    { ...preset, fitting: 0 },
    { ...preset, assigned: [-1, 4, 4] },
  ])
    assert.equal(V.apply(s, invalid), false);
  assert.deepEqual(s, saved);
  s.voyage.slots[2] = { ...preset, fitting: 5 };
  s.voyage.speed = 50;
  s.voyage.stars = [true, 1, 'true'];
  V.restore(s);
  assert.equal(s.voyage.speed, 1);
  assert.deepEqual(s.voyage.stars, [true, false, false, false, false, false]);
  assert.deepEqual(s.voyage.slots, saved.voyage.slots);
});

test('No water or rewards leak across rehearsal, even on a rescue island', () => {
  const s = V.restore(T.newGame());
  s.stock[2] = 0;
  s.cleared = 1;
  s.training[1] = 7;
  const before = structuredClone(s);
  assert.equal(V.rehearsal(s, 3), null);
  assert.equal(V.recommend(s, 2).count, 6);
  const practice = V.rehearsal(s, 2);
  assert.equal(V.play(practice, 'burst'), undefined);
  while (practice.fight) V.play(practice, V.autoMove(practice.fight));
  assert.equal(practice.cleared, 2);
  assert.equal(practice.training[3], 1);
  assert.deepEqual(s, before);
  assert.equal(T.embark(s, 2), false);
});

test('All 480 formations are evaluated and suggestions reproduce the original rules', () => {
  const s = V.restore(T.newGame());
  s.training.fill(8);
  s.level[4] = 4;
  s.cleared = 12;
  s.built = [0, 1, 2];
  s.fitting = 0;
  s.assigned = [3, 4, 5];
  const before = structuredClone(s);
  for (let n = 1; n <= 13; n++) {
    const { current, best, count } = V.recommend(s, n);
    assert.equal(count, 6 * 5 * 4 * 4);
    assert.ok(best.every((p) => p.win));
    assert.equal(best[2].plan.fitting, 2);
    for (const p of [current, ...best]) {
      const actual = structuredClone(s);
      assert.ok(V.apply(actual, p.plan));
      const practice = V.rehearsal(s, n, p.plan);
      assert.ok(T.embark(actual, n));
      let result,
        total = 0;
      const max = actual.fight.enemy.hp;
      for (const move of p.moves) {
        const f = actual.fight;
        assert.equal(move, T.intent(f).heavy ? 'guard' : f.charge >= 3 ? 'burst' : 'wave');
        const step = V.play(practice, move);
        total += step.log.hit;
        result = T.turn(actual, move);
        assert.deepEqual(step.result, result);
        assert.deepEqual(practice, actual);
      }
      assert.equal(actual.fight, null);
      assert.equal(p.win, result.win);
      assert.equal(total, max - p.remaining);
      assert.deepEqual(p.reward, result.reward || [0, 0, 0, 0]);
    }
  }
  assert.deepEqual(s, before);
});

test('Losing simulations report the remaining enemy health and do not alter progress', () => {
  const s = V.restore(T.newGame());
  s.cleared = 11;
  s.level[4] = 4;
  const saved = structuredClone(s);
  const { best } = V.recommend(s, 12);
  for (const prediction of best) {
    assert.ok(prediction.remaining > 0);
    assert.equal(prediction.win, false);
    assert.equal(prediction.survivors, 0);
    assert.deepEqual(prediction.reward, [0, 0, 0, 0]);
  }
  assert.deepEqual(s, saved);
});
