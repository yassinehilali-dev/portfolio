// UK auction exercise. All money is in whole pence.
// The fee in basis points is rounded up to the next penny.
function maxBid({budget, resale, target, costs, feeBps = 0}) {
  for (const n of [budget, resale, target, costs, feeBps]) {
    if (!Number.isSafeInteger(n) || n < 0 || n > 1e10) {
      throw new RangeError('Expected a non-negative whole amount up to 10 billion');
    }
  }
  if (feeBps > 10000) throw new RangeError('Fee exceeds 100%');
  const available = Math.min(budget, resale - target) - costs;
  if (available < 1) return null;
  // Increasing the bid cannot decrease the total cost.
  // Keep a feasible lower bound and an infeasible upper bound.
  let low = 0;
  let high = available + 1;
  while (high - low > 1) {
    const bid = Math.floor((low + high) / 2);
    const fee = Math.ceil(bid * feeBps / 10000);
    if (bid + fee <= available) low = bid;
    else high = bid;
  }
  return low || null;
}

if (typeof module !== 'undefined') module.exports = maxBid;
