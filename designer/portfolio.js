// Live carton for both the project dialog and its shareable case page.
(() => {
  const root = document.getElementById('designer');
  if (!root) return;
  const get = id => document.getElementById('designer-'+id);
  const canvas = get('canvas'), input = get('brand'), fold = get('fold');
  const palettes = [...root.querySelectorAll('[data-palette]')];
  const french = document.documentElement.lang === 'fr';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const isPage = root.tagName === 'MAIN';
  const initial = new URLSearchParams(isPage ? location.hash.slice(1) : '');
  let variant = 'orange', design, view, textures, pointer;
  let animation = 0, frame = 0, opened = false;
  const stage = canvas.parentElement;
  const label = fold.querySelector('span');
  const help = get('hint'), defaultHelp = help.textContent;
  const unfold = label.textContent;
  const canvasLabel = canvas.getAttribute('aria-label');

  function draw(){
    frame = 0;
    if (!canvas.clientWidth || !canvas.clientHeight) return;
    const ratio = clamp(devicePixelRatio || 1, 1.5, 2.5);
    const width = Math.round(canvas.clientWidth * ratio), height = Math.round(canvas.clientHeight * ratio);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    if (!textures) textures = Object.fromEntries(faces.map(key=>[key,paintFace(design,key,800)]));
    // Leave the whole unfolded net visible at every screen width.
    const inset = canvas.clientHeight < 320 ? 51 : 60;
    const room = 1 - 2*inset/canvas.clientHeight;
    view.zoom = mix(Math.min(1,room/.66),Math.min(1.04,room/.70),view.fold);
    drawScene(canvas, design, view, textures);
  }
  function schedule(){
    if (!frame) frame = requestAnimationFrame(draw);
  }
  function artwork(){
    design = teaDesign(input.value,variant);
    textures = null;
    const data = new URLSearchParams({tea:variant,brand:design.brand});
    get('launch').href = 'designer/index.html#'+data;
    const details = isPage ? document.querySelector('.language') : root.querySelector('.deep');
    if (details) details.hash = data.toString();
    stage.style.setProperty('--paper',teaVariants[variant].paper);
    for (const b of palettes) b.setAttribute('aria-pressed', String(b.dataset.palette===variant));
    schedule();
  }
  function instructions(){
    label.textContent = opened ? (french ? 'Replier' : 'Fold') : unfold;
    help.textContent = opened
      ? (french ? 'Les pointillés marquent les plis. Repliez la boîte pour la tourner à nouveau.' : 'Dotted lines mark the folds. Fold the box to rotate it again.')
      : defaultHelp;
    canvas.setAttribute('aria-label',opened ? (french?'Boîte à plat, six faces':'Flat layout with six faces') : canvasLabel);
    canvas.tabIndex = opened ? -1 : 0;
    stage.classList.toggle('flat',opened);
  }
  function reset(fromLink){
    cancelAnimationFrame(animation);
    animation = 0;
    opened = false;
    pointer = null;
    view = camera('box');
    const useLink = fromLink && Object.hasOwn(teaVariants,initial.get('tea'));
    variant = useLink ? initial.get('tea') : 'orange';
    input.value = useLink ? (initial.get('brand')||'Sola').slice(0,18) : 'Sola';
    instructions();
    artwork();
  }
  input.addEventListener('input',artwork);
  input.addEventListener('change',()=>{input.value=design.brand});
  for(const btn of palettes) btn.onclick=()=>{variant=btn.dataset.palette;artwork()};
  get('reset').onclick = ()=>reset(false);
  fold.onclick = () => {
    pointer=null;
    cancelAnimationFrame(animation);
    opened=!opened;
    instructions();
    const from=view.fold, target=opened?0:1;
    const yaw=Math.atan2(Math.sin(view.yaw),Math.cos(view.yaw)), pitch=view.pitch;
    const start=performance.now(), duration=reduce.matches?0:680*Math.abs(target-from);
    function step(now){
      const t=duration ? clamp((now-start)/duration,0,1) : 1;
      const f=t*t*(3-2*t);
      view.fold=mix(from,target,f);
      view.yaw=mix(yaw,-.54,f);
      view.pitch=mix(pitch,.275,f);
      if(t===1)view.fold=target;
      animation=t<1 ? requestAnimationFrame(step) : 0;
      schedule();
    }
    step(start);
  };
  function orbit(x,y){
    view.yaw+=x;
    view.pitch=clamp(view.pitch+y,-1.42,1.42);
    schedule();
  }
  canvas.onpointerdown=e=>{
    if (opened || animation || !e.isPrimary || e.button!==0) return;
    pointer=e;
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove=e=>{
    if (pointer?.pointerId!==e.pointerId) return;
    orbit((e.clientX-pointer.clientX)*.012,(pointer.clientY-e.clientY)*.01);
    pointer=e;
  };
  canvas.onpointercancel=canvas.onlostpointercapture=canvas.onpointerup=e=>{
    if (pointer?.pointerId===e.pointerId) pointer=null;
  };
  canvas.onkeydown=e=>{
    const delta={ArrowRight:[.18,0],ArrowLeft:[-.18,0],ArrowUp:[0,.14],ArrowDown:[0,-.14]}[e.key];
    if(!opened && !animation && delta){ e.preventDefault();orbit(...delta) }
  };
  reset(true);
  new ResizeObserver(schedule).observe(canvas);
  document.fonts.ready.then(()=>{textures=null;schedule()});
  root.addEventListener('close',()=>{
    cancelAnimationFrame(animation); animation=0; view.fold=opened?0:1;
    pointer=null; textures=null;
  });
})();
