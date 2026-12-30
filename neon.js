// Adaptation courte de Neon Dodge pour le portfolio. Repère du jeu Unity : 540 × 960.
function initneon(){
  const dialog = document.querySelector('#neon');
  const canvas = dialog.querySelector('#game');
  const run = dialog.querySelector('#run');
  const c = canvas.getContext('2d');
  const cyan = '#5ffaff', pink = '#ff638c', gold = '#ffe171';
  const held = new Set();
  const clamp = (v, min, max) => Math.max(min, Math.min(v, max));
  const player = { x: 270, y: 790 };
  const drops = [], sparks = [];
  let mode = 'intro', frame, last, target, best = 0;
  let elapsed = 0, bonus = 0, lives = 3, shield, immune, nextBomb, nextBonus;
  const score = () => Math.floor(elapsed * 10) + bonus;
  try { best = Number(localStorage.getItem('yh-neon-best')) || 0; } catch {}

  function setMode(next) {
    cancelAnimationFrame(frame);
    mode = next;
    run.textContent = {intro:'Jouer', play:'Pause', pause:'Reprendre', end:'Rejouer'}[mode];
    held.clear();
    target = null;
    if (mode === 'play') {
      canvas.focus({preventScroll:true});
      last = performance.now();
      frame = requestAnimationFrame(tick);
    } else if (score() > best) {
      best = score();
      try { localStorage.setItem('yh-neon-best', best); } catch {}
    }
    draw();
  }
  function toggle() {
    if (mode === 'intro' || mode === 'end') {
      drops.length = sparks.length = 0;
      player.x = 270; player.y = 790;
      elapsed = bonus = immune = 0;
      nextBomb = .35; nextBonus = 1.5;
      lives = 3; shield = false;
    }
    setMode(mode === 'play' ? 'pause' : 'play');
  }
  function pause() { if (mode === 'play') setMode('pause'); }
  run.addEventListener('click', toggle);
  dialog.addEventListener('close', pause);
  window.addEventListener('blur', pause);
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  dialog.addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key.toLowerCase();
    if (k === 'p' || (e.target === canvas && (k === ' ' || k === 'enter'))) {
      e.preventDefault();
      if (!e.repeat) toggle();
    } else if (/^(arrow(left|right|up|down)|[qazwsd])$/.test(k)) {
      e.preventDefault();
      held.add(k);
    }
  });
  dialog.addEventListener('keyup', e => held.delete(e.key.toLowerCase()));
  canvas.style.touchAction = 'none';
  function steer(e) {
    if (!canvas.hasPointerCapture(e.pointerId)) return;
    const b = canvas.getBoundingClientRect();
    target = {x:(e.clientX-b.left)*540/b.width, y:(e.clientY-b.top)*960/b.height};
  }
  canvas.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    if (mode === 'play') steer(e);
    else toggle();
  });
  canvas.addEventListener('pointermove', steer);
  canvas.addEventListener('lostpointercapture', () => { target = null; });

  // Test du segment de déplacement relatif contre le cercle de collision.
  function swept(x, y, dx, dy, radius) {
    const t = clamp(-(x*dx + y*dy) / (dx*dx + dy*dy || 1), 0, 1);
    return (x + dx*t)**2 + (y + dy*t)**2 <= radius**2;
  }
  function spawn(kind, r, speed) {
    drops.push({kind, r, speed, x:r + 14 + Math.random()*(512 - 2*r), y:85});
  }
  function collect(d) {
    let color = cyan;
    if (d.kind === '+') bonus += 50;
    else if (d.kind === 'S') {
      if (shield) bonus += 25;
      shield = true; color = gold;
    } else if (immune <= 0) {
      if (!shield) { lives--; color = pink; }
      immune = shield ? .8 : 1.7;
      shield = false;
    }
    for (let i=0; i<12; i++) {
      const a = i * Math.PI/6, v = 80 + Math.random()*150;
      sparks.push({x:d.x, y:d.y, vx:v*Math.cos(a), vy:v*Math.sin(a), life:.32, color});
    }
  }
  const pressed = (...keys) => +keys.some(k => held.has(k));
  function tick(now) {
    if (!dialog.open || document.hidden) return pause();
    const dt = clamp((now-last)/1000, 0, .05);
    last = now; elapsed += dt; immune -= dt;
    const x = player.x, y = player.y;
    const dx = target ? target.x-x : pressed('arrowright','d') - pressed('arrowleft','a','q');
    const dy = target ? target.y-y : pressed('arrowdown','s') - pressed('arrowup','w','z');
    const step = Math.min(target ? 1 : Infinity, dt * (target ? 960 : 460) / (Math.hypot(dx,dy) || 1));
    player.x = clamp(x+dx*step, 38, 502);
    player.y = clamp(y+dy*step, 148, 834);
    if (elapsed >= nextBomb) {
      const n = Math.random(), speed = Math.min(2.6, 1 + elapsed/70);
      if (elapsed > 12 && n < .25) spawn('bomb', 20, 320*speed);
      else if (elapsed > 25 && n < .5) spawn('bomb', 36, 155*speed);
      else spawn('bomb', 26, 216*speed);
      nextBomb = elapsed + Math.max(.23, .82-elapsed*.009);
    }
    if (elapsed >= nextBonus) {
      spawn(Math.random() < .28 ? 'S' : '+', 20, 165);
      nextBonus = elapsed + 2.3 + Math.random()*1.4;
    }
    for (let i=drops.length-1; i>=0; i--) {
      const d = drops[i], fall = d.speed*dt;
      const hit = swept(d.x-x, d.y-y, x-player.x, y-player.y+fall, d.r+23);
      d.y += fall;
      if (hit || d.y > 990) drops.splice(i,1);
      if (hit) collect(d);
      if (!lives) return setMode('end');
    }
    for (let i=sparks.length-1; i>=0; i--) {
      const p = sparks[i];
      p.x += p.vx*dt; p.y += p.vy*dt; p.life -= dt;
      if (p.life <= 0) sparks.splice(i,1);
    }
    draw();
    frame = requestAnimationFrame(tick);
  }

  function label(text, x, y, size, color='#fff', weight=700) {
    c.fillStyle = color; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = weight + ' ' + size + 'px Geist, Arial, sans-serif';
    c.fillText(text, x, y);
  }
  function circle(x, y, r, fill, edge) {
    c.beginPath(); c.arc(x,y,r,0,Math.PI*2);
    c.fillStyle = fill; c.fill();
    if (edge) { c.lineWidth = 3; c.strokeStyle = edge; c.stroke(); }
  }
  function sprite(image, x, y, size, glow) {
    c.shadowColor = glow; c.shadowBlur = 14;
    if (image.naturalWidth) c.drawImage(image, x-size/2, y-size/2, size, size);
    else circle(x,y,size*.35,glow);
    c.shadowBlur = 0;
  }
  function draw() {
    c.fillStyle = '#101a51'; c.fillRect(0,0,540,960);
    if (bg.naturalWidth) c.drawImage(bg,0,0,540,960);
    c.fillStyle = '#02082e42'; c.fillRect(0,0,540,960);
    for (let i=0; i<42; i++) {
      c.fillStyle = i%2 ? '#75eaff66' : '#ffffff66';
      c.fillRect((i*127)%540, (i*47+elapsed*(22+i%4*13))%925, 2, 2+i%5);
    }
    if (mode === 'intro') {
      label('A R C A D E    /    0 1',270,95,22,cyan);
      c.save(); c.translate(270,204); c.transform(1,0,-.13,1,0,0);
      c.shadowColor = '#496dff'; c.shadowBlur = 24;
      label('NEON',0,-18,103,cyan); label('DODGE',0,75,103);
      c.restore();
      sprite(robot,270,493,276,'#56cfff');
      label('Évitez les bombes',270,680,36);
      label('Utilisez les flèches ou glissez le doigt',270,730,24,'#d5faff',500);
      label('+  Énergie     /     S  Bouclier',270,782,23,cyan);
      label('RECORD    ' + best,270,916,25);
      return;
    }
    for (const d of drops) {
      if (d.kind === 'bomb') sprite(bomb,d.x,d.y,d.r*2.2,pink);
      else {
        const color = d.kind === '+' ? cyan : gold;
        circle(d.x,d.y,21,'#11184d',color);
        label(d.kind,d.x,d.y,30,color);
      }
    }
    for (const p of sparks) circle(p.x,p.y,p.life*14,p.color);
    if (shield || immune > 0) circle(player.x,player.y,46,'#53deff33',shield ? gold : cyan);
    sprite(robot,player.x,player.y,82,'#6efaff');
    c.fillStyle = '#080e39ed'; c.fillRect(0,0,540,100);
    label('SCORE',96,29,19,cyan); label(score(),96,68,34);
    label('VIES',270,29,19,cyan);
    for (let i=0; i<3; i++) circle(238+i*32,68,10,i<lives ? pink : '#4d5377');
    label('RECORD',444,29,19,cyan); label(Math.max(best,score()),444,68,34);
    label(shield ? 'BOUCLIER ACTIF' : '+  Énergie     /     S  Bouclier',270,916,23,shield ? gold : cyan);
    if (mode !== 'play') {
      c.fillStyle = '#060a31dd'; c.fillRect(0,100,540,860);
      label(mode === 'end' ? 'Partie terminée' : 'Pause',270,422,53);
      label(score() + ' pts',270,504,41,cyan);
      label('Record   ' + best,270,563,24);
    }
  }
  const [bg, robot, bomb] = ['background.webp','robot.webp','bomb.png'].map(name => {
    const img = new Image();
    img.onload = draw;
    img.src = 'assets/neon/' + name;
    return img;
  });
  draw();

}
if(document.getElementById('neon').open || !document.querySelector('article[data-group="lab"]').hidden) initneon();
else document.addEventListener('startneon',initneon,{once:true});
