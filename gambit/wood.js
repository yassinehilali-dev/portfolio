/* GAMBIT — original walnut set. The raster board, self-shaded pieces and ground
   shadows share the same camera and light. No WebGL or network dependencies. */
(() => {
  'use strict';
  const path = new URL('assets/walnut/', document.currentScript?.src || document.baseURI);
  const style = document.createElement('style');
  style.textContent = `
    .gb-wood {
      position:absolute; top:50%; left:0; width:100%; aspect-ratio:1792/1485;
      transform:translateY(-50%); isolation:isolate; container-type:inline-size;
      direction:ltr; touch-action:manipulation; user-select:none; -webkit-user-select:none;
    }
    .gb-wood img, .gb-wood .gw-layer, .gb-wood .gw-letter, .gb-wood .gw-guide {
      display:block; position:absolute; pointer-events:none;
    }
    .gb-wood img { max-width:none; object-fit:fill; border-radius:0; }
    .gb-wood .gw-layer, .gb-wood .gw-board, .gb-wood .gw-guide { inset:0; width:100%; height:100%; }
    .gb-wood .gw-shadows {overflow:hidden}
    .gb-wood .gw-board {filter:drop-shadow(0 1.6cqw 2.25cqw #16090073)}
    .gb-wood .gw-letter {
      padding:0; margin:0; color:#fff2c9; font:700 max(8px,1.59cqw)/1 var(--font);
      transform:translate(-50%,-50%); text-transform:uppercase;
      text-shadow:0 1px 2px #2c1206; letter-spacing:0;
    }
    .gb-wood .gw-cell {
      display:block; position:absolute; margin:0; padding:0; min-width:0; min-height:0;
      background:none; border:0; border-radius:0; cursor:pointer;
      transition:none; box-shadow:none; transform:none; -webkit-tap-highlight-color:transparent;
    }
    .gb-wood .gw-cell.gw-last { background:#f9c8306b }
    .gb-wood .gw-cell.gw-hint { background:#53e5ce77 }
    .gb-wood .gw-cell.gw-selected { background:#f5ba22bd; box-shadow:inset 0 0 0 .45cqw #ffec97 }
    .gb-wood .gw-cell.gw-check { background:radial-gradient(#ff3110 54%,#da1605c9 74%) }
    .gb-wood .gw-cell.gw-take { background:radial-gradient(ellipse closest-side,#b430090d 68%,#ad3616a6 70% 84%,#fff6ccbf 86% 92%,#bc3018aa 94%) }
    .gb-wood .gw-cell.gw-move::after {
      content:''; display:block; position:absolute; inset:35% 37%; border-radius:50%;
      background:#44230df0; box-shadow:0 0 0 .26cqw #ffebb7e0;
    }
    @media (hover:hover) {
      .gb-wood .gw-cell:not(:disabled):hover { box-shadow:inset 0 0 0 .5cqw #fff0b8a1; background-color:#fff6af52 }
    }
    .gb-wood .gw-cell:focus-visible { box-shadow:inset 0 0 0 .65cqw #fff7c5, inset 0 0 0 1.05cqw #614517; outline:none }
    .gb-wood .gw-guide { overflow:visible; filter:drop-shadow(0 1px 2px #18231480) }
  `;
  document.head.append(style);

  // The C++ render uses a 9.84-world-unit field, camera 26 units away.
  const width = 1792, height = 1485, unit = width / 9.84;
  const sin = .535 / Math.hypot(.535, .845), cos = .845 / Math.hypot(.535, .845);
  function project(x,y) {
    const scale = unit * 26 / (26 + sin*y);
    return { x:width/2 + scale*x, y:height/2 - .26*unit - scale*y*cos, scale };
  }
  const pct = (n,max) => (100*n/max)+'%';
  function place(el,x,y,w,h) {
    Object.assign(el.style,{left:pct(x,width),top:pct(y,height)});
    if (w !== undefined) Object.assign(el.style,{width:pct(w,width),height:pct(h,height)});
  }
  function polygon(x,y,n) {
    return [project(x,y+n),project(x+n,y+n),project(x+n,y),project(x,y)];
  }
  function clip(points,x,y,w,h) {
    return 'polygon('+points.map(p => pct(p.x-x,w)+' '+pct(p.y-y,h)).join(',')+')';
  }
  function layer(name='') {
    const el = document.createElement('div');
    el.className = 'gw-layer '+name;
    el.setAttribute('aria-hidden','true');
    return el;
  }
  function image(name,cls) {
    const img = document.createElement('img');
    img.alt = ''; img.draggable = false; img.className = cls;
    img.src = new URL(name+'.webp',path).href;
    return img;
  }
  function sprite(pieces, shadows, letter, x, y, selected) {
    const kind = letter.toLowerCase();
    const piece = image((letter === kind ? 'b' : 'w')+kind,'gw-man');
    const shadow = image('shadow-'+kind,'gw-shadow');
    const base = project(x,y-.085);
    const s = base.scale;
    // Approximate the slight perspective change in the pieces across the board.
    const stretch = 1+.033*y;
    const lift = selected ? .072*s : 0;
    place(piece,base.x-s/2,base.y-stretch*s-lift,s,1.5*stretch*s);
    piece.style.transformOrigin='50% 66.6667%';
    piece.style.transform='skewX('+(-x*2.42)+'deg)';
    if (selected) piece.style.filter='drop-shadow(0 .6cqw .35cqw #32130755)';
    pieces.append(piece);
    const sy = cos*s*s/unit;
    place(shadow,base.x-s*.5,base.y-sy*1.125,s*2.3125,sy*1.625);
    shadow.style.transformOrigin='21.62% 69.23%';
    shadow.style.transform='skewX('+(x*1.39)+'deg)';
    shadow.style.opacity=selected?'.65':'1';
    shadows.append(shadow);
  }
  function label(parent,text,x,y) {
    const el = document.createElement('span'), p=project(x,y);
    el.className='gw-letter'; el.textContent=text;
    place(el,p.x,p.y);
    parent.append(el);
  }
  function arrow(a,b) {
    const ns='http://www.w3.org/2000/svg';
    const svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
    svg.setAttribute('viewBox','0 0 '+width+' '+height);
    svg.setAttribute('aria-hidden','true'); svg.classList.add('gw-guide');
    const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);
    path.setAttribute('transform','translate('+a.x+' '+a.y+') rotate('+(Math.atan2(dy,dx)*180/Math.PI)+')');
    path.setAttribute('d','M35 -9 H'+(d-57)+' v-24 L'+(d-6)+' 0 l-51 33 v-24 H35Z');
    path.setAttribute('fill','#105e56'); path.setAttribute('stroke','#f5f5bf');
    path.setAttribute('stroke-width','3.5');path.setAttribute('stroke-linejoin','round');
    svg.append(path); return svg;
  }
  window.drawWood = (container, options) => {
    const {position={}, flipped=false, selected=null, targets=[], last=[], check=null,
           hint=[], coords=true, diagram=false, label:describe=sq=>sq} = options;
    const root = document.createElement('div');
    root.className='gb-wood'; root.dir='ltr';
    const shadows=layer('gw-shadows'), pieces=layer(), letters=layer();
    shadows.style.clipPath=clip(polygon(-4,-4,8),0,0,width,height);
    root.append(image('board','gw-board'));
    const centers={};
    for (let row=0;row<8;row++) {
      for (let col=0;col<8;col++) {
        const sq = 'abcdefgh'[flipped?7-col:col]+(flipped?row+1:8-row);
        const x=col-4, y=3-row;
        const corners=polygon(x,y,1), l=Math.min(corners[0].x,corners[3].x), t=corners[0].y;
        const w=Math.max(corners[1].x,corners[2].x)-l, h=corners[2].y-t;
        const btn=document.createElement(diagram?'span':'button');
        btn.className='gw-cell';
        if (!diagram) {
          btn.type='button'; btn.dataset.square=sq;
          btn.setAttribute('aria-label',describe(sq));
          btn.setAttribute('aria-pressed', String(sq===selected));
        }
        place(btn,l,t,w,h);
        btn.style.clipPath=clip(corners,l,t,w,h);
        const man=position[sq];
        if (last?.includes(sq)) btn.classList.add('gw-last');
        if (hint?.includes(sq)) btn.classList.add('gw-hint');
        if (sq===selected) btn.classList.add('gw-selected');
        if (check===sq) btn.classList.add('gw-check');
        if (targets?.includes(sq)) btn.classList.add(man?'gw-take':'gw-move');
        root.append(btn);
        centers[sq]=project(x+.5,y+.5);
        if (man) sprite(pieces,shadows,man,x+.5,y+.5,sq===selected);
        if (coords && col===0) label(letters,sq[1],-4.142,y+.5);
        if (coords && row===7) label(letters,sq[0],x+.5,-4.145);
      }
    }
    root.append(shadows,pieces,letters);
    if (hint?.length===2 && centers[hint[0]] && centers[hint[1]]) {
      root.append(arrow(centers[hint[0]],centers[hint[1]]));
    }
    container.replaceChildren(root);
  };
})();
