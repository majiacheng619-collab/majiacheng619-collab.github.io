// Reproduce the handoff check in the product notes. This exercises navigation and
// simulated decisions. It is not a measurement of player performance.
const assert = require('node:assert/strict');
const A = require('./abyss.js');
for (let day = 0; day < 90; day++) {
  const date = new Date(Date.UTC(2026, 0, 1 + day)).toISOString().slice(0, 10);
  const s = A.challenge(date),
    r = A.make(s);
  A.travel(r, A.target(r));
  for (let i = 0; i < 6100 && !s.ended; i++) {
    if (r.prompt?.kind === 'tune') A.tune(r, A.frequency(r));
    if (s.samples < 3 && A.distance(s, A.target(r)) < 220 && !s.sonar) A.pulse(r);
    A.tick(r, 0.05);
  }
  assert.equal(s.ended, 'win', 'Route failed on ' + date);
}
console.log('90 daily seeds passed with three signals and a return to port.');
