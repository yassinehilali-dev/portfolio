// Fixed-cost extract of the Bayon example. All amounts are in pence.
(() => {
  const form = document.querySelector('#bid-demo');
  const repair = form.querySelector('#ai-repair');
  const goal = form.querySelector('#ai-profit');
  const buffer = form.querySelector('#ai-buffer');
  const pounds = new Intl.NumberFormat('fr-FR');
  const price = pence => pounds.format(pence / 100) + ' £';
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
    show('limit', limit <= 0 ? 'Aucune offre' : price(limit));
    show('reason', limit <= 0 ? 'Objectif hors de portée' :
      target === 150000 ? 'Budget et bénéfice visé' :
      maxSpend === 800000 ? 'Limite fixée par le budget' : 'Limite fixée par le bénéfice visé');
    show('return', price(950000 - 420000 - costs));
  }
  form.addEventListener('input', update);
  form.addEventListener('reset', () => requestAnimationFrame(update));
  form.addEventListener('submit', e => e.preventDefault());
  update();
})();
