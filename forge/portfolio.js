(() => {
  const form = document.getElementById('forge-options');
  const fields = [...form.querySelectorAll('input')];
  const days = document.getElementById('forge-days');
  const feedback = document.getElementById('forge-feedback');
  const bar = document.querySelector('.forge-meter span');
  const launch = document.getElementById('forge-launch');
  function update() {
    const {book, admin, notify} = form.elements;
    const effort = fields.reduce((sum, box) => sum + (box.checked ? Number(box.value) : 0), 7);
    const extra = effort - 12;
    const missing = !book.checked ? 'Activez les rendez-vous pour les clients.'
      : !admin.checked ? 'Activez l’administration pour que l’équipe puisse confirmer les demandes.'
      : !notify.checked ? 'Activez les notifications pour prévenir les clients.' : '';
    const solved = !missing && extra <= 0;
    days.textContent = effort + ' / 12 jours';
    feedback.textContent = effort + ' jours estimés. ' + (solved ?
      'Défi réussi ! Les trois besoins sont couverts dans le délai prévu.' :
      missing || 'Retirez ' + extra + (extra === 1 ? ' jour' : ' jours') + ' de travail en désactivant les fonctions facultatives.');
    feedback.parentElement.dataset.status = solved ? 'solved' : extra > 0 ? 'over' : 'waiting';
    bar.style.width = (100 * effort / 16) + '%';
    form.classList.toggle('no-admin',!admin.checked);
    launch.href = 'forge/index.html?lang=fr#circuit=' + fields.map(box=>Number(box.checked)).join('');
  }
  form.addEventListener('change',update);
  form.addEventListener('reset',event=>{
    event.preventDefault();
    fields.forEach(box=>{box.checked=box.defaultChecked});
    update();
  });
  window.addEventListener('pageshow',update);
  update();
})();
