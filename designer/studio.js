'use strict';
const $=s=>document.querySelector(s),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const paths={box:'M12 2 22 7.5v10L12 23 2 17.5v-10zM2 7.5l10 5.4 10-5.4M12 13v10M7 5l10 5.4',layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',pic:'M4 3h16q2 0 2 2v14q0 2-2 2H4q-2 0-2-2V5q0-2 2-2M2 17l7-7 6 6 3-3 4 4M16 7a1.4 1.4 0 1 0 .01 0',sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v3M12 20v3M1 12h3M20 12h3M4 4l2 2M18 18l2 2M20 4l-2 2M6 18l-2 2',upload:'M2 15v6h20v-6M12 16V2M6 8l6-6 6 6',download:'M2 15v6h20v-6M12 16V2M6 10l6 6 6-6',down:'M6 9l6 6 6-6',undo:'M3 9h11a6 6 0 0 1 0 12M9 3l-6 6 6 6',redo:'M21 9H10a6 6 0 0 0 0 12M15 3l6 6-6 6',minus:'M5 12h14',plus:'M4 12h16M12 4v16',fit:'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6',orbit:'M20 5C26 12 4 22 2 16S18 1 21 6M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',eye:'M1 12Q12-4 23 12 12 28 1 12M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',type:'M3 7V3h18v4M12 3v18M8 21h8',bag:'M4 7h16l2 15H2zM8 10V5a4 4 0 0 1 8 0v5',bottle:'M9 2h6v5l3 4v11H6V11l3-4zM9 5h6',sliders:'M3 7h4M11 7h10M3 17h10M17 17h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',close:'M5 5l14 14M5 19 19 5',check:'M4 13l6 5 10-13',copy:'M9 9h12v12H9zM15 5V3H3v12h2',folder:'M2 5h8l2 3h10v12H2z',arrow:'M3 12h18M15 6l6 6-6 6',play:'M5 3l15 9-15 9Z',pause:'M8 4v16M16 4v16'};
const icon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[k]}"/></svg>`;
document.querySelectorAll('[data-i]').forEach(i=>i.outerHTML=icon(i.dataset.i));
const tabs={model:['box','Model'],artwork:['pic','Artwork'],type:['type','Type'],finish:['layers','Finish'],scene:['sun','Scene']};
const models={box:['Folding carton',88,120,48],bag:['Paper bag',160,195,80],bottle:['Glass bottle',70,160,70]};
const modal=$('#modal'),props=$('#properties'),canvas=$('#product'),stage=$('.stage');
let d=newDesign(),tab='artwork',face='front',view=camera('box'),selected=0,tex={},historyList=[],future=[],prev='',lastSaved='',spin=false,foldID,drawID,spinID,toastID,flagSaving=false;
const keyStore='yh.designer.parcel.v1';
let library={},currentId=Date.now().toString(36);
function toast(msg){
  const el=$('#toast');el.textContent=msg;el.hidden=false;
  clearTimeout(toastID);toastID=setTimeout(()=>el.hidden=true,3200)
}
function save(){
  library[currentId]=JSON.stringify(d);
  try{
    localStorage.setItem(keyStore,JSON.stringify({library,currentId}));
    flagSaving=false;
  }catch{
    flagSaving=true;toast('Browser storage unavailable. Save a project file from the project menu.')
  }
}
function historyState(){
  $('#undo').disabled=!historyList.length;$('#redo').disabled=!future.length;
  $('#name').textContent=d.name;document.title=d.name+' · Designer'
}
function commit(){
  let next=JSON.stringify(d);
  if(next===prev)return;
  if(prev)historyList.push(prev);
  let size=0;
  historyList=historyList.slice(-35).reverse().filter((item,i)=>(size+=item.length)<22000000||!i).reverse();
  future=[];prev=next;save();historyState()
}
function restore(stack,other){
  if(!stack.length)return;
  other.push(prev);prev=stack.pop();
  const model=d.model;d=JSON.parse(prev);
  if(d.model!==model)resetView();
  if(!validFaces().includes(face))face='front';
  save();refresh()
}
$('#undo').onclick=()=>restore(historyList,future);
$('#redo').onclick=()=>restore(future,historyList);
function resetView(){
  cancelAnimationFrame(foldID);stopSpin();view=camera(d.model);face='front';modeBar()
}
function setCamera(f){
  const base=camera(d.model);
  Object.assign(view,base,{yaw:({front:base.yaw,right:-Math.PI/2,back:Math.PI+base.yaw,left:Math.PI/2,top:-.1,bottom:-.1})[f],pitch:f==='top'?1.22:f==='bottom'?-1.22:base.pitch});
}
function schedule(){
  if(!drawID)drawID=requestAnimationFrame(()=>{drawID=0;drawScene(canvas,d,view,tex)})
}
function resize(){
  const k=clamp(window.devicePixelRatio||1,1.5,2);
  canvas.width=canvas.clientWidth*k;canvas.height=canvas.clientHeight*k;schedule()
}
function scene(){
  stage.style.setProperty('--paper',d.bg);
  
  const [r,g,b]=d.bg.slice(1).match(/../g).map(s=>parseInt(s,16));
  const dark=(r*.299+g*.587+b*.114)<148;
  stage.style.setProperty('--hint',dark?'#ffffffce':'#666573');
  stage.style.setProperty('--dot',dark?'#ffffff30':'#29234126');stage.classList.toggle('clean',!d.dots)
}
function textures(keys=faces){
  for(const k of keys)tex[k]=paintFace(d,k);
  const file=$('#thumb');
  if(file){
    const source=tex[face];file.width=source.width;file.height=source.height;file.getContext('2d').drawImage(source,0,0)
  }
  schedule()
}
const validFaces=()=>d.model==='box'?faces:d.model==='bag'?faces.slice(0,4):['front','back'];
const label=k=>k.charAt(0).toUpperCase()+k.slice(1);
const title=(s,extra='')=>`<div class="group-title">${s}${extra}</div>`;
const block=(s,body,extra='')=>`<div class="block">${title(s,extra)}${body}</div>`;
const button=(action,msg,cls='subtle',i='')=>`<button type="button" class="btn ${cls}" data-do="${action}">${i?icon(i):''}${msg}</button>`;
const read=k=>k.startsWith('face.')?d.art[face][k.slice(5)]:d[k];
const select=(k,options,aria,iconKey)=>`<div class="select">${icon(iconKey)}<select aria-label="${aria}" data-key="${k}">${Object.entries(options).map(([key,v])=>`<option value="${key}" ${read(k)===key?'selected':''}>${v}</option>`).join('')}</select>${icon('down')}</div>`;
const field=(k,name,max=35)=>`<label class="field"><span>${name}</span><input data-key="${k}" maxlength="${max}" type="text" value="${esc(d[k])}" placeholder="${name}"></label>`;
const check=(k,name)=>`<label class="tick"><input data-key="${k}" type="checkbox" ${read(k)?'checked':''}>${name}</label>`;
const range=(k,msg,lo,hi,unit='%',step=1,mult=1)=>`<label class="range"><span class="line">${msg}<output>${Math.round(read(k)*mult)}${unit}</output></span><input type="range" data-key="${k}" aria-label="${msg}" min="${lo}" max="${hi}" step="${step}" value="${read(k)}" data-unit="${unit}" data-mult="${mult}" style="--pct:${100*(read(k)-lo)/(hi-lo)}%"></label>`;
const swatch=(k,col,name,active=false)=>`<label title="${name}" class="color ${active?'active':''}" style="--sw:${col}"><input data-key="${k}" type="color" aria-label="${name}" value="${col}"></label>`;
const colors=()=>`<div class="colorline">${d.colors.map((v,i)=>swatch('c'+i,v,['Ink','Paper','Leaf','Rind','Pulp'][i],selected===i)).join('')}</div>`;
const material=()=>select('finish',{matte:d.model==='box'?'Matte cardboard':d.model==='bag'?'Matte paper':'Matte label',gloss:'Gloss finish',kraft:'Kraft paper'},'Material','layers');
function surfaces(){
  const set=validFaces();
  const main=d.model==='box'?['front','right','top']:d.model==='bag'?['front','right','back']:set;
  const other=set.filter(k=>!main.includes(k));
  const row=other.includes(face)?[...main.slice(0,2),face]:main;
  return `<div class="chips">${row.map(f=>`<button data-face="${f}" aria-pressed="${face===f}">${f==='right'?'Side':label(f)}</button>`).join('')}${other.length?'<button class="more" data-do="surfaces" title="All surfaces" aria-label="All surfaces">•••</button>':''}</div>`
}
function inspect(){
  const a=d.art[face];
  let content='';
  if(tab==='model'){
    content=block('Packaging',Object.entries(models).map(([k,[n,w,h,z]])=>`<button data-model="${k}" class="option" aria-pressed="${d.model===k}">${icon(k)}<span>${n}<small>${w} × ${z} × ${h} mm</small></span></button>`).join(''));
    content+=block('Dimensions in mm','<div class="pair">'+(d.model==='bottle'?['w','h']:['w','d','h']).map(k=>`<label class="field"><span>${({w:d.model==='bottle'?'Diameter':'Width',d:'Depth',h:'Height'})[k]}</span><input type="number" min="25" max="350" step="1" data-key="${k}" value="${d[k]}"></label>`).join('')+'</div><p class="note">Dimensions are for visual mockups only.</p>','<button data-do="dimensions">Reset</button>');
    content+=block('Layout',select('style',{sola:'Sola Tea template',blank:'Plain packaging'},'Artwork layout','pic')+'<p class="note">Switch to plain packaging to start with a clean surface. Uploaded artwork stays in place.</p>')
  }
  if(tab==='artwork'){
    content=block('Print surface',surfaces()+`<div class="spaced">${title('Design file',a.image?'<button data-do="remove">Remove</button>':'<button data-do="upload">Upload</button>')}<button data-do="upload" class="file" title="Upload PNG, JPEG, SVG or WebP"><canvas id="thumb"></canvas><span><b>${esc(a.name||(d.style==='sola'?'Sola · '+label(face):'Add artwork'))}</b><small>${a.image?'Replace artwork':d.style==='sola'?'Editable template':'PNG, JPEG, SVG, WebP'}</small></span>${icon('upload')}</button></div>`+range('face.scale','Scale',5,180)+range('face.angle','Rotation',-180,180,'°')+(a.image?check('face.cover','Fill surface')+range('face.x','Horizontal',-60,60)+range('face.y','Vertical',-60,60):''));
    content+=block('Brand colors',colors());
    content+=block('Material',material())
  }
  if(tab==='type'){
    content=block('Typography',field('brand','Brand name',26)+field('flavor','Product name',32)+select('font',{serif:'Editorial serif',sans:'Geist sans',mono:'Monospace'},'Typeface','type')+range('typeSize','Brand size',30,135));
    if(d.style==='sola')content+=block('Packaging details',field('kicker','Top line',40)+field('detail','Bottom line',40));
    if(a.image||d.style==='blank')content+=block('Text overlay',surfaces()+check('face.caption','Show text on '+face));
  }
  if(tab==='finish'){
    content=block('Material',material())+block('Brand colors',colors()+`<p class="note">Change a swatch to edit the template colors. Uploaded artwork keeps its original colors.</p>`,'<button data-do="colors">Reset</button>');
    content+=block('Color palettes',[['Citrus',defaultColors],['Midnight',['#313067','#fff2eb','#565085','#ff9a5f','#e07092']],['Grove',['#1b5a41','#fff4cc','#214735','#e4be41','#96b136']],['Berry',['#862259','#ffe3ef','#681234','#fe9872','#e25289']]].map(([k,p],i)=>`<button class="option" data-palette="${p.join(',')}">${k}<span class="palette">${p.map(v=>`<i style="background:${v}"></i>`).join('')}</span></button>`).join(''))
  }
  if(tab==='scene'){
    content=block('Background',`<div class="colorline">${['#f0f0ec','#fff','#ffddcf','#e1dcff','#272638'].map(v=>`<button class="color" style="--sw:${v}" data-bg="${v}" aria-label="Use ${v}"></button>`).join('')}</div><div class="row spaced">Custom color ${swatch('bg',d.bg,'Custom background')}</div>`+check('dots','Editor grid')+check('shadow','Ground shadow'));
    content+=block('Studio lighting',range('light','Intensity',.4,1.4,'%',.01,100));
    content+=block('Camera','<div class="chips"><button data-view="front">Front</button><button data-view="side">Side</button><button data-view="reset">Default</button></div>'+button('spin',spin?'Stop rotation':'Auto-rotate','subtle wide',spin?'pause':'play'))
  }
  props.innerHTML=`<div class="panel-head"><h2>${label(tab)}</h2><button class="square muted" data-do="settings" aria-label="${label(tab)} settings" title="${label(tab)} settings">${icon('sliders')}</button></div><p class="muted" id="dimensions"></p>${content}`;
  setDims();
  document.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tab===tab)));
  if($('#thumb')&&tex[face]){let el=$('#thumb');el.width=tex[face].width;el.height=tex[face].height;el.getContext('2d').drawImage(tex[face],0,0)}
}
function setDims(){
  $('#dimensions').textContent=models[d.model][0]+' · '+d.w+' × '+d.d+' × '+d.h+' mm'
}
function refresh(){
  historyState();inspect();scene();textures();modeBar()
}
$('nav').innerHTML=Object.entries(tabs).map(([k,[i,s]])=>`<button data-tab="${k}" aria-pressed="false">${icon(i)}${s}</button>`).join('');
function switchTab(next){tab=next;inspect();props.scrollTop=0}
$('nav').onclick=e=>{let b=e.target.closest('[data-tab]');if(b)switchTab(b.dataset.tab)};
function apply(e){
  const el=e.target,k=el.dataset.key;
  if(!k)return;
  const val=el.type==='checkbox'?el.checked:['range','number'].includes(el.type)?el.valueAsNumber:el.value;
  if(el.type==='number'&&!el.validity.valid||typeof val==='number'&&!Number.isFinite(val))return;
  if(el.type==='range'){
    el.style.setProperty('--pct',100*(val-el.min)/(el.max-el.min)+'%');
    el.parentElement.querySelector('output').textContent=Math.round(val*el.dataset.mult)+el.dataset.unit
  }
  if(k.startsWith('face.'))d.art[face][k.slice(5)]=val;
  else if(/^c\d$/.test(k)){selected=+k[1];d.colors[selected]=val;props.querySelectorAll('.color').forEach((v,i)=>v.classList.toggle('active',i===selected))}
  else d[k]=val;
  if(el.type==='color')el.parentNode.style.setProperty('--sw',val);
  if(k==='w'&&d.model==='bottle')d.d=val;
  if(['brand','flavor'].includes(k)&&(d.style==='blank'||d.art[face].image)){d.art[face].caption=true;let box=$('[data-key="face.caption"]');if(box)box.checked=true}
  setDims();scene();
  if(['bg','dots','shadow','light'].includes(k))schedule();else textures(k.startsWith('face.')?[face]:faces)
}
props.oninput=apply;
props.onchange=e=>{
  const el=e.target;
  if(!el.dataset.key)return;
  if(el.type==='number'&&(!el.value||!el.validity.valid))el.value=d[el.dataset.key];
  apply(e);commit()
};
function useFace(k){
  face=k;stopSpin();
  if(view.fold===1)setCamera(k);
  inspect();schedule()
}
props.onclick=e=>{
  const b=e.target.closest('button');
  if(!b)return;
  const q=b.dataset;
  if(q.face)return useFace(q.face);
  if(q.model){
    if(q.model===d.model)return;
    d.model=q.model;[,d.w,d.h,d.d]=models[d.model];resetView()
  }else if(q.palette)d.colors=q.palette.split(',');
  else if(q.bg)d.bg=q.bg==='#fff'?'#ffffff':q.bg;
  else if(q.view){resetView();if(q.view==='front'){view.yaw=0;view.pitch=0}else if(q.view==='side')view.yaw=-Math.PI/2}
  else if(q.do==='remove')d.art[face]=empty();
  else if(q.do==='upload')return $('#upload').click();
  else if(q.do==='dimensions')[,d.w,d.h,d.d]=models[d.model];
  else if(q.do==='colors')d.colors=[...defaultColors];
  else if(q.do==='surfaces')return allFaces();
  else if(q.do==='settings')return settings();
  else if(q.do==='spin')return toggleSpin();
  else return;
  commit();refresh()
}

function modeBar(){
  const flat=view.fold===0,box=d.model==='box';
  $('#modes').hidden=!box;$('#flat').setAttribute('aria-pressed',String(flat));$('#solid').setAttribute('aria-pressed',String(!flat));
  $('#amount').textContent=Math.round(view.zoom*100)+'%';
  $('#fold').innerHTML=box?icon(flat?'box':'layers')+(flat?'Fold':'Unfold'):icon(spin?'pause':'orbit')+(spin?'Stop':'Rotate');
  $('#tip').innerHTML=flat?'Layout preview':icon('orbit')+'Drag to rotate'
}
function stopSpin(){
  if(!spin)return;
  cancelAnimationFrame(spinID);spin=false;
  modeBar();if(tab==='scene')inspect()
}
function toggleSpin(){
  if(spin)return stopSpin();
  if(view.fold!==1)resetView();
  spin=true;let then=performance.now();
  function step(now){
    if(!spin)return;
    view.yaw+=Math.min(50,now-then)*.00072;then=now;schedule();spinID=requestAnimationFrame(step)
  }
  spinID=requestAnimationFrame(step);modeBar();if(tab==='scene')inspect()
}
function foldTo(to){
  if(d.model!=='box')return;
  stopSpin();cancelAnimationFrame(foldID);
  const from=view.fold,start=performance.now(),dur=matchMedia('(prefers-reduced-motion: reduce)').matches?1:850;
  if(to===from)return;
  const base=camera('box');view.zoom=1;
  const yaw0=Math.atan2(Math.sin(view.yaw),Math.cos(view.yaw)),pitch0=view.pitch;
  function step(now){
    const t=clamp((now-start)/dur,0,1),s=t*t*(3-2*t);
    view.fold=mix(from,to,s);view.yaw=mix(yaw0,base.yaw,s);view.pitch=mix(pitch0,base.pitch,s);
    if(t===1){view.fold=to;modeBar();foldID=0}
    else foldID=requestAnimationFrame(step);
    schedule()
  }
  foldID=requestAnimationFrame(step)
}
$('#flat').onclick=()=>foldTo(0);$('#solid').onclick=()=>foldTo(1);
$('#fold').onclick=()=>d.model==='box'?foldTo(view.fold>.5?0:1):toggleSpin();
function zoomBy(v){view.zoom=clamp(Math.round((view.zoom+v)*100)/100,.4,2.5);modeBar();schedule()}
$('#plus').onclick=()=>zoomBy(.1);$('#minus').onclick=()=>zoomBy(-.1);
$('#amount').onclick=()=>zoomBy(1-view.zoom);
$('#fit').onclick=()=>{stopSpin();const flat=view.fold===0;resetView();if(flat)view.fold=0;modeBar();inspect();schedule()};
function preview(show){document.body.classList.toggle('preview',show);$('#exit').hidden=!show;resize();if(show)$('#exit').focus();else $('#preview').focus()}
$('#preview').onclick=()=>preview(true);$('#exit').onclick=()=>preview(false);
let drag=null;
function orbit(x,y){
  view.yaw+=x;view.pitch=clamp(view.pitch-y,-1.5,1.5);schedule()
}
canvas.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0||view.fold!==1)return;
  stopSpin();canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]
};
canvas.onpointermove=e=>{
  if(!drag||!e.isPrimary)return;
  orbit((e.clientX-drag[0])*.009,(e.clientY-drag[1])*.008);drag=[e.clientX,e.clientY]
};
canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=()=>drag=null;
canvas.onwheel=e=>{if(!e.ctrlKey){e.preventDefault();zoomBy(e.deltaY>0?-.05:.05)}};
document.addEventListener('keydown',e=>{
  if(modal.open||e.target.matches('input,select,textarea'))return;
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'){e.preventDefault();$(e.shiftKey?'#redo':'#undo').click();return}
  if(e.key==='Escape'&&document.body.classList.contains('preview'))preview(false);
  if(e.key==='+'||e.key==='=')zoomBy(.1);
  if(e.key==='-')zoomBy(-.1);
  if(e.key==='0')$('#fit').click();
  if(e.target===canvas&&view.fold===1&&e.key.startsWith('Arrow')){
    e.preventDefault();stopSpin();orbit(e.key==='ArrowRight'?.12:e.key==='ArrowLeft'?-.12:0,e.key==='ArrowDown'?.12:e.key==='ArrowUp'?-.12:0)
  }
});
function openModal(head,html,handler){
  modal.innerHTML=`<div class="row"><h2 id="heading">${head}</h2><button class="square" data-do="cancel" aria-label="Close">${icon('close')}</button></div>`+html;
  modal.onclick=e=>{
    const b=e.target.closest('button');
    if(b?.dataset.do==='cancel'){modal.close();return}
    if(e.target===modal){let r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}
    if(b&&handler)handler(b.dataset.do,b)
  };
  if(!modal.open)modal.showModal();modal.scrollTop=0
}
function settings(){
  openModal('Editor settings',`<p>${esc(d.name)} · ${models[d.model][0]}</p>${button('center','Reset camera','subtle wide','fit')}${button('art','Reset '+face+' transform','subtle wide','pic')}${button('library','My projects','subtle wide','folder')}${button('shortcuts','Workspace and shortcuts','subtle wide','sliders')}`,action=>{
    modal.close();
    if(action==='center')return $('#fit').click();
    if(action==='art'){
      Object.assign(d.art[face],{angle:0,scale:100,x:0,y:0,cover:false});commit();refresh()
    }
    if(action==='library')projects();
    if(action==='shortcuts')help()
  })
}
function help(){
  openModal('Designer',`<p>Yassine Hilali · Local workspace</p><p>${flagSaving?'Browser storage is unavailable. Download your project to keep it.':'Projects are saved in this browser. Download a project file to keep a portable copy.'}</p><div class="shortcuts">${[['Rotate the mockup','Drag'],['Zoom','+ / −'],['Reset view','0'],['Undo','⌘ / Ctrl Z'],['Redo','⇧ ⌘ / Ctrl Z'],['Exit preview','Esc']].map(([k,v])=>`<div class="row">${k}<kbd>${v}</kbd></div>`).join('')}</div>${button('library','My projects','primary wide','folder')}`,projects)
}
$('#profile').onclick=help;
function allFaces(){
  openModal('Print surface',validFaces().map(k=>button(k,label(k),'subtle wide',k===face?'check':'layers')).join(''),k=>{modal.close();useFace(k)})
}
function download(href,name){
  const a=document.createElement('a');a.href=href;a.download=name;document.body.append(a);a.click();a.remove()
}
function saveBlob(blob,file){const url=URL.createObjectURL(blob);download(url,file);setTimeout(()=>URL.revokeObjectURL(url),60000)}
const safeName=()=>d.name.replace(/[^a-zA-Z0-9 _-]/g,'').trim()||'Designer';
function exportPanel(){
  stopSpin();
  if(view.fold!==0&&view.fold!==1)return toast('Finish folding before exporting.');
  const isFlat=view.fold===0;
  openModal('Export PNG',`<canvas id="proof" class="thumb" width="720" height="360"></canvas><p>${isFlat?'Dieline preview for presentation only. Confirm dimensions with your printer.':'The image uses your current camera angle and zoom. Editor controls and dots are excluded.'}</p><div class="pair"><label class="field"><span>Format</span><select id="ratio"><option value="1">Square</option><option value="1.5" ${isFlat?'selected':''}>Landscape</option><option value="0.8">Portrait</option></select></label><label class="field"><span>Long edge</span><select id="resolution"><option>1024</option><option selected>2048</option><option>4096</option></select></label></div><label class="tick"><input id="alpha" type="checkbox">Transparent background</label><button id="download" class="btn primary wide">${icon('download')}Download PNG</button>`);
  function renderTo(c,n,hi){
    let ratio=+$('#ratio').value;
    c.width=Math.round(n*Math.min(1,ratio));c.height=Math.round(n/Math.max(1,ratio));
    drawScene(c,d,view,hi?Object.fromEntries(validFaces().concat(d.model==='bag'?['bottom']:[]).map(k=>[k,paintFace(d,k,Math.min(n,2400))])):tex,true,$('#alpha').checked)
  }
  const proof=()=>renderTo($('#proof'),600,false);
  $('#ratio').onchange=$('#alpha').onchange=proof;proof();
  $('#download').onclick=()=>{
    const c=document.createElement('canvas');$('#download').disabled=true;
    try{
      renderTo(c,+$('#resolution').value,true);
      c.toBlob(b=>{
        if(b){saveBlob(b,safeName()+(isFlat?' - Dieline':' - Mockup')+'.png');modal.close();toast('PNG exported')}
        else{modal.close();toast('Export failed. Try a smaller size.')}
      },'image/png')
    }catch{modal.close();toast('Export failed. Try a smaller size.')}
  }
}
$('#export').onclick=exportPanel;
async function upload(file){
  if(!file)return;
  try{
    if(!/^image\/(png|jpeg|webp|svg\+xml)$/.test(file.type)||file.size>12*1024**2)throw Error();
    const url=URL.createObjectURL(file),img=new Image();
    try{img.src=url;await img.decode()}finally{URL.revokeObjectURL(url)}
    const c=document.createElement('canvas'),size=Math.max(img.naturalWidth,img.naturalHeight);
    if(!size)throw Error();
    const k=Math.min(file.type==='image/svg+xml'?8:1,1920/size);
    c.width=Math.max(1,Math.round(img.naturalWidth*k));c.height=Math.max(1,Math.round(img.naturalHeight*k));
    c.getContext('2d').drawImage(img,0,0,c.width,c.height);
    const data=c.toDataURL('image/webp',.94);
    await loadArt(data);
    d.art[face]={...empty(),image:data,name:file.name.slice(0,100)};
    switchTab('artwork');commit();textures([face]);toast(flagSaving?'Keep a copy by saving a project file.':'Artwork added to '+face)
  }catch{toast('Choose a valid PNG, JPEG, SVG or WebP under 12 MB.')}
}
$('#upload').onchange=e=>{upload(e.target.files[0]);e.target.value=''};
stage.ondragover=e=>{e.preventDefault();$('#drag').hidden=false};
stage.ondragleave=e=>{if(!stage.contains(e.relatedTarget))$('#drag').hidden=true};
stage.ondrop=e=>{e.preventDefault();$('#drag').hidden=true;upload(e.dataTransfer.files[0])};
function clean(obj){
  const v=newDesign();
  if(!obj||!Object.hasOwn(models,obj.model)||!obj.art||typeof obj.name!=='string')throw Error();
  for(const k of ['brand','name','kicker','flavor','detail'])if(typeof obj[k]==='string')v[k]=obj[k].slice(0,50);
  for(const [k,opts] of Object.entries({model:Object.keys(models),finish:['matte','gloss','kraft'],font:['serif','sans','mono'],style:['sola','blank']}))if(opts.includes(obj[k]))v[k]=obj[k];
  for(const k of ['shadow','dots'])v[k]=!!obj[k];
  const num=(x,a,b,f)=>Number.isFinite(x)?clamp(x,a,b):f;
  for(const k of ['w','h','d'])v[k]=num(obj[k],25,350,v[k]);
  if(v.model==='bottle')v.d=v.w;
  v.typeSize=num(obj.typeSize,30,135,100);v.light=num(obj.light,.4,1.4,1);
  const color=x=>typeof x==='string'&&/^#[0-9a-f]{6}$/i.test(x);
  if(color(obj.bg))v.bg=obj.bg;
  if(Array.isArray(obj.colors)&&obj.colors.length===5&&obj.colors.every(color))v.colors=obj.colors;
  for(const k of faces){
    const f=obj.art[k];
    if(!f)continue;
    const a=v.art[k];
    a.name=typeof f.name==='string'?f.name.slice(0,100):'';
    if(f.image){
      if(!/^data:image\/(png|webp|jpeg);base64,/.test(f.image)||typeof f.image!=='string')throw Error();
      a.image=f.image
    }
    a.caption=!!f.caption;a.cover=!!f.cover;
    a.x=num(f.x,-60,60,0);a.y=num(f.y,-60,60,0);a.scale=num(f.scale,5,180,100);a.angle=num(f.angle,-180,180,0)
  }
  return v
}
async function activate(obj,id){
  try{
    const next=clean(obj);
    await Promise.all(faces.filter(k=>next.art[k].image).map(k=>loadArt(next.art[k].image)));
    currentId=id||Date.now().toString(36);
    d=next;prev=JSON.stringify(d);historyList=[];future=[];tab='artwork';resetView();refresh();save();
    props.scrollTop=0;modal.close();
    for(const key of imageCache.keys())if(!faces.some(f=>d.art[f].image===key))imageCache.delete(key)
  }catch{toast('Unable to open this project. Check the project file.')}
}
function projectMenu(){
  openModal('Project settings',`<label class="field"><span>Project name</span><input type="text" id="rename" maxlength="42" value="${esc(d.name)}"></label>${button('apply','Rename','primary wide','check')}${button('library','My projects','subtle wide','folder')}${button('copy','Duplicate','subtle wide','copy')}${button('save','Save project file','subtle wide','download')}<p>${flagSaving?'Browser storage unavailable. Save a project file.':'Saved locally in this browser.'}</p>`,action=>{
    if(action==='library')return projects();
    if(action==='apply'){if(!$('#rename').value.trim())return $('#rename').focus();d.name=$('#rename').value.trim();commit()}
    if(action==='copy')return activate({...d,name:d.name.slice(0,36)+' copy'});
    if(action==='save')saveBlob(new Blob([JSON.stringify(d)],{type:'application/json'}),safeName()+'.designer');
    modal.close()
  });
  $('#rename').onkeydown=e=>{if(e.key==='Enter')modal.querySelector('[data-do=apply]').click()}
}
function projects(){
  const ids=Object.keys(library).reverse();
  openModal('My projects',`<div class="catalog">${ids.map((id,i)=>{
    const item=JSON.parse(library[id]);return `<div class="row"><button data-do="load" data-id="${i}" class="option">${icon(item.model)}<span><b>${esc(item.name)}</b><small>${models[item.model][0]}${id===currentId?' · Current':''}</small></span></button><button class="square" data-do="delete" data-id="${i}" title="Delete project" aria-label="Delete ${esc(item.name)}">${icon('close')}</button></div>`
  }).join('')}</div><div class="actions">${button('new','New project','primary','plus')}${button('import','Open file','subtle','upload')}</div><p>Projects are kept on this device. Save a file from the project menu to move your work.</p>`,(act,b)=>{
    const id=ids[+b.dataset.id];
    if(act==='load')return activate(JSON.parse(library[id]),id);
    if(act==='import'){$('#import').click();return}
    if(act==='delete'){
      openModal('Delete project?',`<p>Remove “${esc(JSON.parse(library[id]).name)}” from this browser? This cannot be undone.</p><div class="actions">${button('cancel','Cancel')}${button('yes','Delete','danger')}</div>`,()=>{
        delete library[id];const first=Object.keys(library)[0];
        if(id===currentId)return activate(first?JSON.parse(library[first]):newDesign(),first);
        save();projects()
      });
      return
    }
    openModal('New project',`<label class="field"><span>Project name</span><input type="text" id="fresh" maxlength="42" placeholder="Untitled"></label><label class="field"><span>Starting point</span><select id="style"><option value="blank">Blank packaging</option><option value="sola">Sola Tea template</option></select></label>${button('create','Create project','primary wide','plus')}`,()=>activate(newDesign($('#fresh').value.trim()||'Untitled',$('#style').value)))
  })
}
$('#import').onchange=async e=>{
  const f=e.target.files[0];e.target.value='';
  if(!f)return;
  try{
    if(f.size>36000000)throw Error();
    const source=JSON.parse(await f.text());modal.close();await activate(source)
  }catch{modal.close();toast('Choose a valid Designer project file.')}
};
$('#library').onclick=projects;$('#project').onclick=projectMenu;
new ResizeObserver(resize).observe(stage);
try{
  const data=JSON.parse(localStorage.getItem(keyStore));
  if(data?.library&&data.library[data.currentId]){
    for(const [id,entry] of Object.entries(data.library))if(/^[a-z0-9]+$/.test(id))library[id]=JSON.stringify(clean(JSON.parse(entry)));
    currentId=data.currentId;d=JSON.parse(library[currentId])
  }
}catch{}
// The fragment seeds a new project without overwriting earlier saved work.
const sample = new URLSearchParams(location.hash.slice(1));
if (Object.hasOwn(teaVariants, sample.get('tea'))) {
  const starter = teaDesign(sample.get('brand'), sample.get('tea'));
  currentId = Object.keys(library).find(id=>library[id]===JSON.stringify(starter)) || Date.now().toString(36);
  d = starter;
  save();
  if (!flagSaving) {
    try { history.replaceState(null, '', location.href.split('#')[0]); }
    catch { /* Some local browsers restrict history for file URLs. */ }
  }
}
prev=JSON.stringify(d);library[currentId]=prev;view=camera(d.model);
refresh();resize();
Promise.all([document.fonts.ready,...faces.filter(k=>d.art[k].image).map(k=>loadArt(d.art[k].image))]).then(()=>textures()).catch(()=>toast('Some artwork could not load.'));

