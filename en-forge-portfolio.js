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
    const missing = !book.checked ? 'Enable customer bookings.'
      : !admin.checked ? 'Enable administration so the team can confirm requests.'
      : !notify.checked ? 'Enable notifications to reach customers.' : '';
    const solved = !missing && extra <= 0;
    days.textContent = effort + ' / 12 days';
    feedback.textContent = effort + ' days estimated. ' + (solved ?
      'Solved! All three requirements fit the deadline.' :
      missing || 'Remove ' + extra + (extra === 1 ? ' day' : ' days') + ' of work by turning off optional features.');
    feedback.parentElement.dataset.status = solved ? 'solved' : extra > 0 ? 'over' : 'waiting';
    bar.style.width = (100 * effort / 16) + '%';
    form.classList.toggle('no-admin',!admin.checked);
    launch.href = 'forge/index.html?lang=en#circuit=' + fields.map(box=>Number(box.checked)).join('');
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
