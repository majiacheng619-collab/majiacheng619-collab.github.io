/* Planning reads the real game rules. Simulations run only on isolated copies. */
'use strict';
const Voyage = ((T) => {
  const costumeNames = ['金柚', '团团', '桃桃', '榛果', '凛冬', '星咕'];
  const tactics = { wave: '破浪', guard: '结阵', burst: '连击' };
  const goals = ['快速通关', '保全队伍', '满载而归'];
  function capture(s) {
    return { team: s.team.slice(), assigned: s.assigned.slice(), fitting: s.fitting };
  }
  function allowed(s, plan) {
    if (
      !plan ||
      !Array.isArray(plan.team) ||
      plan.team.length !== 3 ||
      !Array.isArray(plan.assigned) ||
      plan.assigned.length !== 3
    )
      return false;
    const ids = [...plan.team, ...plan.assigned.filter((i) => i !== -1)];
    return (
      (plan.fitting === -1 || s.built.includes(plan.fitting)) &&
      ids.every((i) => Number.isInteger(i) && i >= 0 && i < T.crew.length && s.training[i] > 0) &&
      ids.length === new Set(ids).size
    );
  }
  function apply(s, plan) {
    if (s.fight || !allowed(s, plan)) return false;
    Object.assign(s, capture(plan));
    return true;
  }
  function restore(s) {
    const opt = s.voyage;
    s.voyage = {
      speed: [1, 2, 4].includes(opt?.speed) ? opt.speed : 1,
      stars: Array.from({ length: 6 }, (_, i) => opt?.stars?.[i] === true),
      slots: Array.from({ length: 3 }, (_, i) =>
        allowed(s, opt?.slots?.[i]) ? capture(opt.slots[i]) : null,
      ),
    };
    return s;
  }
  const autoMove = (f) => (T.intent(f).heavy ? 'guard' : f.charge >= 3 ? 'burst' : 'wave');
  function rehearsal(s, n, loadout = capture(s)) {
    if (s.fight || !Number.isInteger(n) || !T.accessible(s, n)) return null;
    const sim = structuredClone(s);
    if (!apply(sim, loadout)) return null;
    sim.stock[2] = Math.max(sim.stock[2], T.fare(n));
    return T.embark(sim, n) ? sim : null;
  }
  function play(s, move) {
    const f = s.fight;
    if (!f) return;
    const { round } = f,
      before = f.enemy.hp;
    const intent = T.intent(f);
    const result = T.turn(s, move);
    if (!result) return;
    const hp = f.party.map((h) => h.hp);
    const log = {
      round,
      move,
      heavy: intent.heavy,
      hit: before - f.enemy.hp,
      hp,
      remaining: f.enemy.hp,
      charge: f.charge,
    };
    return { result, log };
  }
  function preview(s, n, plan = capture(s)) {
    const trial = rehearsal(s, n, plan);
    if (!trial) return null;
    const max = trial.fight.party.reduce((v, h) => v + h.max, 0);
    let last;
    const moves = [];
    do {
      const move = autoMove(trial.fight);
      moves.push(move);
      last = play(trial, move);
    } while (trial.fight && moves.length < 100);
    const hp = last.log.hp;
    return {
      plan,
      win: !!last.result.win,
      moves,
      remaining: last.log.remaining,
      survivors: hp.filter(Boolean).length,
      life: Math.round((hp.reduce((v, h) => v + h, 0) / max) * 100),
      reward: last.result.reward || [0, 0, 0, 0],
    };
  }
  function recommend(s, n) {
    const current = preview(s, n);
    if (!current) return null;
    const options = [current];
    const ids = s.training.flatMap((level, i) => (level ? [i] : []));
    for (const a of ids)
      for (const b of ids)
        for (const c of ids) {
          const team = [a, b, c];
          if (new Set(team).size !== 3) continue;
          const assigned = s.assigned.map((id) => (team.includes(id) ? -1 : id));
          for (const fitting of new Set([s.fitting, -1, ...s.built])) {
            if (fitting === s.fitting && team.every((id, i) => id === s.team[i])) continue;
            options.push(preview(s, n, { team, assigned, fitting }));
          }
        }
    function score(p, goal) {
      if (!p.win) return -1 - p.remaining;
      const survival = p.survivors * 101 + p.life;
      const loot = p.reward[0] + p.reward[1];
      return [
        1000 * (101 - p.moves.length) + survival,
        1000 * survival - p.moves.length,
        loot * 100000 + survival * 101 - p.moves.length,
      ][goal];
    }
    const best = goals.map((_, g) => options.reduce((a, b) => (score(b, g) > score(a, g) ? b : a)));
    return { current, best, count: options.length };
  }
  return {
    costumeNames,
    tactics,
    goals,
    capture,
    allowed,
    apply,
    restore,
    autoMove,
    rehearsal,
    play,
    preview,
    recommend,
  };
})(typeof module !== 'undefined' ? require('./model.js') : Tide);
if (typeof module !== 'undefined') module.exports = Voyage;
