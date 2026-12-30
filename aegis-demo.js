// Exercice autonome. Aucun accès au journal ou aux règles du simulateur complet.
(() => {
  const form = document.getElementById('lab-form');
  const rows = [...document.querySelectorAll('#aegis .lab-rows > div')];
  const feedback = document.getElementById('lab-feedback');

  function clearTest() {
    feedback.value = '';
    feedback.classList.remove('solved');
    for (const row of rows) {
      delete row.dataset.result;
      row.querySelector('b').textContent = 'En attente';
    }
  }

  form.addEventListener('reset', clearTest);
  form.addEventListener('change', clearTest);
  form.addEventListener('submit', event => {
    event.preventDefault();
    const {source, service} = Object.fromEntries(new FormData(form));
    const blocked = rows.map(row => {
      const hit = (source === 'all' || source === row.dataset.source)
               && (service === 'all' || service === row.dataset.service);
      row.dataset.result = hit ? 'deny' : 'allow';
      row.querySelector('b').textContent = hit ? 'Bloqué' : 'Autorisé';
      return hit;
    });
    const [guestSSH, guestWeb, staffSSH] = blocked;
    const solved = guestSSH && !guestWeb && !staffSSH;
    feedback.classList.toggle('solved', solved);
    feedback.value = solved ? 'Défi réussi. Seul le SSH des invités est bloqué.'
      : !guestSSH ? 'Les invités ont encore accès au SSH. Vérifiez la source et le service.'
      : guestWeb && staffSSH ? 'La règle bloque les trois connexions. Limitez la source et le service.'
      : guestWeb ? 'Les invités ont perdu l’accès au Web. Ciblez un seul service.'
      : 'Le personnel a perdu son accès SSH. Limitez la source de la règle.';
  });
})();

