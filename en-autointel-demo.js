// Fixed-cost extract of the Bayon example. All amounts are in pence.
(() => {
  const form = document.querySelector('#bid-demo');
  const repair = form.querySelector('#ai-repair');
  const goal = form.querySelector('#ai-profit');
  const buffer = form.querySelector('#ai-buffer');
  const pounds = new Intl.NumberFormat('en-GB');
  const price = pence => (pence < 0 ? '−£' : '£') + pounds.format(Math.abs(pence) / 100);
  const show = (id, val) => form.querySelector('#ai-' + id).textContent = val;
  function update() {
    const quote = repair.valueAsNumber * 100;
    const target = goal.valueAsNumber * 100;
    const costs = 75000 + quote + (buffer.checked ? 50000 : 0);
    const maxSpend = Math.min(800000, 950000 - target);
    const limit = maxBid({budget:800000, resale:950000, target, costs}) ?? 0;
    show('quote', price(quote));
    show('goal', price(target));
    repair.setAttribute('aria-valuetext', price(quote));
    goal.setAttribute('aria-valuetext', price(target));
    show('limit', limit <= 0 ? 'No bid' : price(limit));
    show('reason', limit <= 0 ? 'Target out of reach' :
      target === 150000 ? 'Budget and target profit' :
      maxSpend === 800000 ? 'Limited by budget' : 'Limited by profit target');
    show('return', price(950000 - 420000 - costs));
  }
  form.addEventListener('input', update);
  form.addEventListener('reset', () => requestAnimationFrame(update));
  form.addEventListener('submit', e => e.preventDefault());
  update();
})();
