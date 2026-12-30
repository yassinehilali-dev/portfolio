// One position shared by the project thumbnail and the playable case study.
function initgambit(){
  'use strict';
  const initial = 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4';
  const game = new Chess(initial);
  const modal = document.getElementById('gambit');
  const board = document.getElementById('chess-board');
  const response = document.getElementById('chess-response');
  const hintButton = document.getElementById('chess-hint');
  const resetButton = document.getElementById('chess-reset');
  const names = { r: 'tour', n: 'cavalier', b: 'fou', q: 'dame', k: 'roi', p: 'pion' };
  const files = 'abcdefgh';
  let selected = '', cursor = 'e4', hint = 0;

  function position() {
    const map = {};
    for (const man of game.board().flat()) {
      if (man) map[man.square] = man.color === 'w' ? man.type.toUpperCase() : man.type;
    }
    return map;
  }
  drawWood(document.querySelector('.chess-preview'), {position:position(), diagram:true, coords:false});

  function describe(sq) {
    const man = game.get(sq);
    if (!man) return sq + ', case vide';
    const white = man.color === 'w';
    const feminine = man.type === 'r' || man.type === 'q';
    return sq + ', ' + names[man.type] + ' ' + (white ? (feminine ? 'blanche' : 'blanc') : (feminine ? 'noire' : 'noir'));
  }
  function render() {
    const focused = board.contains(document.activeElement);
    const won = game.isCheckmate();
    const targets = selected ? game.moves({square:selected, verbose:true}).map(m => m.to) : [];
    drawWood(board, {
      position:position(), label:describe, selected, targets,
      last:won ? ['h5','f7'] : [], check:won ? 'e8' : null,
      hint:hint === 2 && !won ? ['h5','f7'] : []
    });
    for (const cell of board.querySelectorAll('[data-square]')) {
      cell.tabIndex = cursor === cell.dataset.square ? 0 : -1;
      if (targets.includes(cell.dataset.square)) cell.setAttribute('aria-label', cell.getAttribute('aria-label') + ', destination possible');
    }
    if (focused) board.querySelector('[tabindex="0"]').focus({preventScroll:true});
    hintButton.disabled = won || hint === 2;
    hintButton.textContent = hint === 1 ? 'Voir le coup' : 'Un indice';
    response.classList.toggle('solved', won);
  }
  function reset() {
    game.load(initial);
    selected = '';
    hint = 0;
    cursor = 'e4';
    response.value = '';
    render();
  }
  board.addEventListener('click', event => {
    const cell = event.target.closest('[data-square]');
    if (!cell || game.isCheckmate()) return;
    const sq = cursor = cell.dataset.square;
    if (game.get(sq)?.color === 'w') {
      selected = selected === sq ? '' : sq;
      response.value = selected && !game.moves({square:sq}).length ? 'Cette pièce est bloquée. Essayez une autre pièce blanche.' : '';
    } else if (!selected) {
      response.value = 'Choisissez d’abord une pièce blanche.';
    } else {
      const move = game.moves({square:selected, verbose:true}).find(m => m.to === sq);
      if (!move) {
        response.value = 'Ce déplacement est impossible. Essayez une case marquée.';
      } else if (move.san.endsWith('#')) {
        game.move(move.lan);
        selected = '';
        response.value = 'Échec et mat ! La dame prend le pion en f7. Le fou en c4 la protège, le roi ne peut donc pas la capturer.';
      } else {
        response.value = move.san.endsWith('+') ? 'Échec, mais le roi a encore une défense. Cherchez un autre coup.' : 'Ce coup est légal, mais le roi noir reste en sécurité. Cherchez une attaque directe.';
        selected = '';
      }
    }
    render();
  });
  board.addEventListener('keydown', event => {
    const delta = {ArrowLeft:[-1,0], ArrowRight:[1,0], ArrowUp:[0,1], ArrowDown:[0,-1]}[event.key];
    if (!delta) return;
    event.preventDefault();
    const sq = event.target.dataset.square;
    const x = files.indexOf(sq[0]) + delta[0], y = +sq[1] + delta[1];
    if (x < 0 || x > 7 || y < 1 || y > 8) return;
    cursor = files[x] + y;
    event.target.tabIndex = -1;
    const target = board.querySelector('[data-square="'+cursor+'"]');
    target.tabIndex = 0;
    target.focus({preventScroll:true});
  });
  hintButton.addEventListener('click', () => {
    selected = 'h5';
    cursor = 'h5';
    hint++;
    response.value = hint === 1 ? 'Le fou en c4 et la dame en h5 attaquent le même pion noir.' : 'Déplacez la dame de h5 en f7 pour prendre le pion.';
    render();
  });
  resetButton.addEventListener('click', reset);
  modal.addEventListener('close', reset);
  render();

}
if(document.getElementById('gambit').open || !document.querySelector('article[data-group="lab"]').hidden) initgambit();
else document.addEventListener('startgambit',initgambit,{once:true});
