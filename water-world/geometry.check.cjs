'use strict';
const assert = require('node:assert/strict');
// Flood-fill the walkable floor, allowing clearance for a 17-unit character.
// The unpowered layout must reach its switch. The powered layout must reach every interactive object.
const A = require('./raid'),
  O = require('./ocean'),
  S = require('./shore');
let checks = 0,
  fail = 0,
  seen = new Set();
function visit(l) {
  const blocks = l.blocks.filter((b) => S.solid(l, b));
  const sig = JSON.stringify(blocks.map((b) => [b.x, b.y >> 4, b.w, b.h >> 4]));
  if (seen.has(sig)) return;
  seen.add(sig);
  const air = new Uint8Array(144 * 132);
  for (const b of blocks)
    for (let y = Math.floor((b.y - 17) / 10); y <= (b.y + b.h + 17) / 10; y++)
      for (let x = Math.floor((b.x - 17) / 10); x <= (b.x + b.w + 17) / 10; x++) air[x + y * 144] = 1;
  const q = [72 + 117 * 144];
  air[q[0]] = 2;
  for (let i = 0; i < q.length; i++)
    for (let a of [q[i] - 144, q[i] + 144, q[i] + 1, q[i] - 1]) {
      if (a % 144 < 10 || a % 144 > 134 || Math.floor(a / 144) < 9 || Math.floor(a / 144) > 121 || air[a])
        continue;
      air[a] = 2;
      q.push(a);
    }
  for (const b of l.power
    ? [...l.cases, ...l.guards, l.lever, l.lift, ...(l.lower ? [] : [S.mast])]
    : [l.lever]) {
    checks++;
    let found = false;
    for (let x = -6; x <= 6; x++)
      for (let y = -6; y <= 6; y++) {
        const a = Math.round(b.x / 10) + x,
          d = Math.round(b.y / 10) + y;
        if (air[a + 144 * d] === 2 && !S.obstructed(l, { x: a * 10, y: d * 10 }, b)) found = true;
      }
    if (!found) {
      if (fail++ < 4) console.log('fail', l.seed, l.kind, b);
    }
  }
}
for (let n = 0; n < 200; n++) {
  const p = A.profile();
  p.zone = n % 3;
  p.sector = n ? Math.floor(n * 78145) % 10000 : null;
  const r = A.launch(p, 5);
  for (const s of O.sitesFor(r)) {
    r.cargo = [16];
    r.x = s.x;
    r.y = s.y;
    if (A.search(r)) throw Error();
    const l = S.scene(r);
    visit(l);
    l.power = true;
    visit(l);
    Object.assign(r.marine, { x: l.lift.x, y: l.lift.y });
    S.interact(r);
    let u = S.scene(r);
    visit(u);
    u.power = true;
    visit(u);
    r.foot = null;
  }
}
console.log({ checks, fail, layouts: seen.size });

assert.equal(fail, 0);

// Every address must generate six landings and two unobstructed exits.
let total = 0,
  sites = 0,
  blockedCount = 0,
  repeated = 0,
  shape = new Set(),
  near = 0;
for (let z = 0; z < 3; z++)
  for (let id = 0; id < 10000; id++) {
    let p = A.profile();
    p.zone = z;
    p.sector = id;
    let r = A.launch(p, 221);
    total++;
    sites += r.places.length;
    if (
      !A.valid(p) ||
      r.places.length !== 6 ||
      r.places.some((s) => A.blocked(r, s, s)) ||
      r.gates.some((s) => A.blocked(r, s, s))
    )
      blockedCount++;
    const key = r.rocks
      .slice(0, 4)
      .map((a) => [a.x, a.y, a.k].join(','))
      .join('|');
    if (shape.has(key)) repeated++;
    shape.add(key);
    for (const a of r.rocks)
      for (const b of r.rocks) if (a !== b && A.distance(a, b) < a.size + b.size + 55) near++;
  }
console.log({ total, sites, blockedCount, repeated, near, unique: shape.size });

assert.deepEqual([total, sites, blockedCount, repeated, near], [30000, 180000, 0, 0, 0]);
