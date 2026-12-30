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
      row.querySelector('b').textContent = 'Pending';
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
      row.querySelector('b').textContent = hit ? 'Blocked' : 'Allowed';
      return hit;
    });
    const [guestSSH, guestWeb, staffSSH] = blocked;
    const solved = guestSSH && !guestWeb && !staffSSH;
    feedback.classList.toggle('solved', solved);
    feedback.value = solved ? 'Solved. Only guest SSH is blocked.'
      : !guestSSH ? 'Guests still have SSH access. Check the source and service.'
      : guestWeb && staffSSH ? 'This rule blocks all three connections. Narrow the source and service.'
      : guestWeb ? 'Guests lost web access. Target one service.'
      : 'Staff lost SSH access. Narrow the source.';
  });
})();

