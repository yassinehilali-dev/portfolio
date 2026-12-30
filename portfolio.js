const theme = document.querySelector('#theme');
function setTheme(dark) {
  document.documentElement.classList.toggle('dark', dark);
  theme.setAttribute('aria-pressed', String(dark));
  document.querySelector('meta[name="theme-color"]').content = dark ? '#171817' : '#faf9f6';
  theme.title = dark ? 'Mode clair' : 'Mode sombre';
  theme.setAttribute('aria-label', theme.title);
  theme.querySelector('use').setAttribute('href', dark ? '#sun' : '#moon');
}
try { setTheme(localStorage.getItem('yh-color') === 'dark'); } catch {}
theme.addEventListener('click', () => {
  const dark = !document.documentElement.classList.contains('dark');
  setTheme(dark);
  try { localStorage.setItem('yh-color', dark ? 'dark' : 'light'); } catch {}
});

const menu = document.querySelector('#menu');
const nav = document.querySelector('#nav');
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('expanded', open);
  menu.querySelector('svg').innerHTML = open ? '<use href="#cross"/>' : '<path d="M2 8h20M2 16h20"/>';
}
if(menu){
menu.onclick = e => {
  setMenu(!nav.classList.contains('expanded'));
  if(!e.detail && nav.classList.contains('expanded')) nav.querySelector('a').focus();
};
document.addEventListener('click', e => {
  if (!menu.contains(e.target) && nav.classList.contains('expanded')) setMenu(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('expanded')) {
    setMenu(false);
    menu.focus();
  }
});
document.addEventListener('focusin', e => {
  if (nav.classList.contains('expanded') && !nav.contains(e.target) && e.target !== menu) setMenu(false);
});
}
const portrait = document.querySelector('.art');
const motion = matchMedia('(prefers-reduced-motion: no-preference) and (pointer: fine)');
portrait?.addEventListener('pointermove', e => {
  if (!motion.matches) return;
  const rect = portrait.getBoundingClientRect();
  const x = (e.clientX - rect.left) / rect.width - .5;
  const y = (e.clientY - rect.top) / rect.height - .5;
  portrait.querySelector('.orbit').style.transform = 'translate('+x*16+'px,'+y*20+'px) rotate('+x*12+'deg)';
});
portrait?.addEventListener('pointerleave', () => {portrait.querySelector('.orbit').style.transform='';});

document.querySelectorAll('.switcher').forEach(group => {
  const buttons = group.querySelectorAll('button');
  buttons.forEach(button => button.addEventListener('click', () => {
    buttons.forEach(b => {
      b.setAttribute('aria-pressed', String(b === button));
      const panel = document.getElementById(b.getAttribute('aria-controls'));
      if (b !== button) panel.querySelector('video')?.pause();
      panel.hidden = b !== button;
    });
  }));
});

// Un lien direct ouvre le projet. Le bouton Retour revient à la sélection.
const dialogs = [...document.querySelectorAll('dialog')];
function applyRoute(){
  const id = location.hash.slice(1) || 'accueil';
  nav?.querySelectorAll('a').forEach(link => {
    if(link.hash === '#'+id) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
  for(const dialog of dialogs){
    if(dialog.id==='gallery')continue;
    if (dialog.id !== id && dialog.open) dialog.close();
    if (dialog.id === id && !dialog.open) {
      document.querySelectorAll('#creation video').forEach(clip => clip.pause());
      if(id==='neon'||id==='gambit')document.dispatchEvent(new Event('start'+id));
      dialog.showModal();
      dialog.scrollTop = 0;
    }
  }
}
function exitProject(dialog) {
  if (location.hash !== '#'+dialog.id) return;
  if(history.state?.portfolio) history.back();
  else {
    history.replaceState(null,'','#projets'); if(document.querySelector('.language'))syncLang();
    applyRoute();
    document.querySelector('#projets').scrollIntoView();
  }
}
document.querySelectorAll('[aria-haspopup="dialog"]').forEach(a => {
  a.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    history.pushState({portfolio:true},'',a.hash);
    applyRoute();
    syncLang();
  });
});
for (const d of dialogs) {
  d.querySelector('.close').onclick = () => d.close();
  d.addEventListener('click', e => {if(e.target === d) d.close()});
  d.addEventListener('close', () => {
    d.querySelector('video')?.pause();
    if(d.id==='gallery')return;
    exitProject(d);
  });
}
window.addEventListener('hashchange', applyRoute);
window.addEventListener('popstate', applyRoute);
applyRoute();

const assign = document.querySelector('#assign');
const assigned = document.querySelector('#assigned');
if(assign){
const initialText = assigned.textContent;
assign.addEventListener('change', () => {
  const choice = assign.value;
  if(choice === 'a') assign.value = '';
  assigned.value = choice === 'a' ? 'Affectation refusée. Le technicien A est déjà pris à 10 h 30. Essayez le technicien B.'
    : choice === 'b' ? 'Affectation confirmée. Chaque client a son technicien à 10 h 30.' : initialText;
});

}
const copied = document.querySelector('#copied');
let copyTimer;
if(copied) document.querySelector('#copy-email').onclick = async () => {
  const address = document.querySelector('.email a');
  try{
    await navigator.clipboard.writeText(address.textContent);
    copied.value = 'Adresse copiée';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(address);
    window.getSelection().removeAllRanges();
    window.getSelection().addRange(range);
    copied.value = 'Adresse sélectionnée, utilisez Copier';
  }
  clearTimeout(copyTimer);
  copyTimer = setTimeout(() => copied.value = '', 3000);
};

const lang = document.querySelector('.language');
const filters = [...document.querySelectorAll('[data-filter]')];
const cards = [...document.querySelectorAll('article[data-group]')];
function filterCards(group) {
  if(group==='lab'||group==='all')document.dispatchEvent(new Event('startgambit'));
  filters.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===group)));
  cards.forEach(c=>c.hidden=group!=='all' && c.dataset.group!==group);
}
filters.forEach(b=>b.onclick=()=>filterCards(b.dataset.filter));
const artLinks=[...document.querySelectorAll('[data-zoom]')];
const zoom=document.querySelector('#gallery');
let current = 0;
function displayArt(i){
  current=(i+artLinks.length)%artLinks.length;
  const a=artLinks[current];
  document.querySelector('#artwork').src=a.href;
  document.querySelector('#gallery-caption').textContent=a.innerText.trim();
  document.querySelector('#save-art').href=a.href;
}
artLinks.forEach((a,i)=>a.onclick=e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();
  displayArt(i);
  document.querySelector('#creation video').pause();
  zoom.showModal();
});
document.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>displayArt(current+Number(b.dataset.step)));
zoom?.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight')displayArt(current+(e.key==='ArrowLeft'?-1:1));
});
document.querySelectorAll('[data-trace]').forEach(btn=>btn.onclick=()=>{
  document.querySelectorAll('[data-trace]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
  document.querySelectorAll('.trace p').forEach((p,i)=>p.hidden=i!==Number(btn.dataset.trace));
});
function syncLang(){
 if(!lang)return;
 if(!cards.length && location.hash!=='#source')return;
 const url=new URL(lang.href);
 url.hash=location.hash;
 lang.href=url.href;
}
window.addEventListener('hashchange',syncLang);
syncLang();
