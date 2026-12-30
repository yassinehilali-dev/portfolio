(() => {
  'use strict';
  const root = document.querySelector('#woofycity .wc-demo');
  if (!root) return;
  const lang = document.documentElement.lang === 'en' ? 'en' : 'fr';
  const tr = (fr, en) => lang === 'fr' ? fr : en;
  const catalog = {
    dog: [
      ['balls', 95, tr('Balles de tennis bleu ciel', 'Sky blue tennis balls')],
      ['harness', 249, tr('Harnais réglable Pop', 'Pop adjustable harness')],
      ['plush', 159, tr('Trio de jouets rigolos', 'Playful plush trio')]
    ],
    cat: [
      ['water', 459, tr('Fontaine EverSweet Solo 2', 'EverSweet Solo 2 fountain')],
      ['brush', 79, tr('Brosse de massage', 'Massage brush')],
      ['carrier', 690, tr('Sac de transport Crème', 'Cream travel backpack')]
    ]
  };
  const counts = new Map();
  const limit = 5;
  const tabs = [...root.querySelectorAll('[data-pet]')];
  const list = root.querySelector('.wc-products');
  const link = root.querySelector('#woofy-launch');
  const model = root.querySelector('.wc-model');
  const output = root.querySelector('output');
  let active = 'dog';

  function sum() {
    const kit = [];
    let total = 0;
    for (const [id, price] of catalog[active]) {
      const quantity = counts.get(id) || 0;
      total += price * quantity;
      for (let i = 0; i < quantity; ++i) kit.push(id);
    }
    output.value = total + ' DH';
    // Pass only the current pet and product IDs. The shop asks before adding them.
    link.href = 'woofycity/index.html?lang=' + lang + '&pet=' + active + (kit.length ? '&kit=' + kit.join(',') : '');
  }

  function setPet(pet) {
    active = pet;
    root.dataset.active = pet;
    for (const button of tabs) button.setAttribute('aria-pressed', button.dataset.pet === active);
    model.src = 'assets/woofy/' + pet + '.webp';
    list.replaceChildren();
    catalog[active].forEach(([id, price, name], index) => {
      const row = document.createElement('div');
      row.className = 'wc-product';
      row.innerHTML = '<img alt="" loading="lazy" width="56" height="56"><span><b></b><small></small></span>' +
        '<div class="wc-qty"><button type="button">−</button><span></span><button type="button">+</button></div>';
      row.querySelector('img').src = 'assets/woofy/' + id + '.webp';
      row.querySelector('b').textContent = name;
      row.querySelector('small').textContent = price + ' DH';
      const [remove, add] = row.querySelectorAll('button');
      const number = row.querySelector('.wc-qty span');
      add.dataset.add = String(index + 1);
      add.setAttribute('aria-label', tr('Ajouter · ', 'Add · ') + name);
      remove.setAttribute('aria-label', tr('Retirer · ', 'Remove · ') + name);
      function update(delta) {
        const count = Math.max(0, Math.min(limit, (counts.get(id) || 0) + delta));
        counts.set(id, count);
        number.textContent = count;
        remove.disabled = count === 0;
        add.disabled = count === limit;
        if (delta) sum();
      }
      add.onclick = () => update(1);
      remove.onclick = () => update(-1);
      update(0);
      list.append(row);
    });
    sum();
  }
  for (const button of tabs) button.onclick = () => setPet(button.dataset.pet);
  setPet(active);
})();
