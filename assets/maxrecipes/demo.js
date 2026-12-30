/* MaxRecipes · quantities and copy shared with the full cookbook. */
(() => {
  'use strict';
  const demo = document.querySelector('#maxrecipes .mx-demo');
  if (!demo || typeof recipes === 'undefined') return;
  const $ = selector => demo.querySelector(selector);
  const lang = document.documentElement.lang === 'en' ? 'en' : 'fr';
  const format = new Intl.NumberFormat(lang, { maximumFractionDigits: 2 });
  const options = ['bowl', 'pancakes', 'pesto', 'cake'].map(id =>
    recipes.find(recipe => recipe.id === id)
  ).filter(Boolean);
  const servings = new Map(options.map(r => [r.id, r.servings]));
  const subtract = $('[data-mx-minus]'), add = $('[data-mx-plus]');
  const photo = id => `assets/maxrecipes/${id}.webp`;
  let dish = options[0];
  if (!dish) return;
  function showAmounts() {
    const count = servings.get(dish.id);
    $('output').value = count;
    subtract.disabled = count <= 1;
    add.disabled = count >= 12;
    const rows = dish[lang].ingredients.slice(0, 3).map(([amount, unit, item]) => {
      const row = document.createElement('div');
      const name = document.createElement('span'), quantity = document.createElement('b');
      name.textContent = item;
      quantity.textContent = [format.format(amount * count / dish.servings), unit].filter(Boolean).join('\u00a0');
      row.append(name, quantity);
      return row;
    });
    $('.mx-ingredients').replaceChildren(...rows);
    const params = new URLSearchParams({ lang, recipe:dish.id, servings:count });
    $('#mx-launch').href = 'maxrecipes/index.html?' + params;
  }
  function select(recipe) {
    dish = recipe;
    demo.dataset.dish = dish.id;
    $('.mx-dish').src = photo(dish.id);
    $('.mx-name').textContent = dish[lang].name;
    $('.mx-duration').textContent = dish.mins + ' min';
    for (const button of $('.mx-choice').children) {
      button.setAttribute('aria-pressed', String(button.dataset.recipe === dish.id));
    }
    showAmounts();
  }
  for (const r of options) {
    const button = document.createElement('button'), image = new Image(66, 66);
    button.type = 'button';
    button.title = r[lang].name;
    button.setAttribute('aria-label', button.title);
    button.dataset.recipe = r.id;
    image.alt = '';
    image.loading = 'lazy';
    image.src = photo(r.id);
    button.append(image);
    button.addEventListener('click', () => select(r));
    $('.mx-choice').append(button);
  }
  for (const [button, step] of [[subtract, -1], [add, 1]]) {
    button.addEventListener('click', () => {
      servings.set(dish.id, Math.max(1, Math.min(12, servings.get(dish.id) + step)));
      showAmounts();
    });
  }
  select(dish);
})();
