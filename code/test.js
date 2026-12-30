const assert = require('node:assert/strict');
const maxBid = require('./bid.js');
const example = {budget:800000, resale:950000, target:200000, costs:185000};
assert.equal(maxBid(example), 565000);
assert.equal(maxBid({...example, costs:235000}), 515000);
assert.equal(maxBid({...example, target:0}), 615000);
assert.equal(maxBid({...example, costs:750000}), null);
assert.throws(() => maxBid({...example, costs:-1}), RangeError);
assert.throws(() => maxBid({...example, feeBps:0.1}), RangeError);

// Compare with an exhaustive search over small budgets, including fee rounding.
let seed = 2026;
function next(n) {
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
  return Math.floor(n * seed / 2 ** 32);
}
for (let i = 0; i < 1000; i++) {
  const budget = next(500), resale = next(800), target = next(170);
  const costs = next(125), feeBps = next(10001);
  let expected = null;
  for (let p = 1; p <= budget; p++) {
    const total = costs + p + Math.floor((p * feeBps + 9999) / 10000);
    if (total <= budget && resale - total >= target) expected = p;
  }
  const args = {budget, resale, target, costs, feeBps};
  assert.equal(maxBid(args), expected, JSON.stringify(args));
}
console.log('Passed 6 examples and 1,000 exhaustive comparisons.');
