'use strict';
const assert = require('node:assert/strict');
const A = require('../game/raid.js');

// Start ship-specific scenarios with a purchased hull and the usual starting cash.
module.exports = function purchased() {
  const p = A.profile();
  p.cash += A.ships[0].price;
  assert.ok(A.fit(p, 'ship', 0));
  return p;
};
