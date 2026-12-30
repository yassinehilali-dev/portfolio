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
  const names = { r: 'rook', n: 'knight', b: 'bishop', q: 'queen', k: 'king', p: 'pawn' };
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
    if (!man) return sq + ', empty square';
    const white = man.color === 'w';
    const feminine = man.type === 'r' || man.type === 'q';
    return sq + ', ' + names[man.type] + ' ' + (white ? (feminine ? 'white' : 'white') : (feminine ? 'black' : 'black'));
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
      if (targets.includes(cell.dataset.square)) cell.setAttribute('aria-label', cell.getAttribute('aria-label') + ', possible destination');
    }
    if (focused) board.querySelector('[tabindex="0"]').focus({preventScroll:true});
    hintButton.disabled = won || hint === 2;
    hintButton.textContent = hint === 1 ? 'Show move' : 'Hint';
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
      response.value = selected && !game.moves({square:sq}).length ? 'That piece is blocked. Try another white piece.' : '';
    } else if (!selected) {
      response.value = 'Choose a white piece first.';
    } else {
      const move = game.moves({square:selected, verbose:true}).find(m => m.to === sq);
      if (!move) {
        response.value = 'Illegal move. Try a highlighted square.';
      } else if (move.san.endsWith('#')) {
        game.move(move.lan);
        selected = '';
        response.value = 'Checkmate! The queen captures on f7. The bishop on c4 protects her, so the king cannot take her.';
      } else {
        response.value = move.san.endsWith('+') ? 'Check, but the king can still escape. Try another move.' : 'Legal move, but the black king is safe. Look for a direct attack.';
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
    response.value = hint === 1 ? 'The bishop on c4 and the queen on h5 attack the same pawn.' : 'Move the queen from h5 to f7 to capture the pawn.';
    render();
  });
  resetButton.addEventListener('click', reset);
  modal.addEventListener('close', reset);
  render();

}
if(document.getElementById('gambit').open || !document.querySelector('article[data-group="lab"]').hidden) initgambit();
else document.addEventListener('startgambit',initgambit,{once:true});
