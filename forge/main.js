'use strict';
Object.assign(symbols,{
 chat:'M3 4h18v13H8l-5 4zM7 9h10M7 13h6',
 close:'M6 6l12 12M6 18 18 6',trash:'M4 6h16M6 6l1 15h10l1-15M9 6V3h6v3M10 10v7m4-7v7',
 hand:'M7 12V5q2-3 3 0v6-8q2-3 3 0v8-6q2-3 3 0v7-4q2-3 3 0v7q0 7-7 7-4 0-6-4l-4-6q0-3 3-2l2 2Z',
 flow:'M3 3h6v6H3zM15 15h6v6h-6zM6 9v9h9M15 3h6v6h-6zM9 6h6',
 lock:'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3'
});
const $=s=>document.querySelector(s),app=$('#workspace'),panel=$('#panel'),preset=new URLSearchParams(location.hash.slice(1)).get('circuit');
const presetValid=/^[01]{5}$/.test(preset);
const storeKey='portfolio.forge.v1';
document.head.appendChild(document.createElement('style')).textContent=demoCSS;
const palettes=[['#092c45','#007f83','#beefe9','#ffffff'],['#29203f','#8556ec','#e6ddff','#ffffff'],['#182b25','#d8ee65','#e0eadc','#fffaf0'],['#29222c','#fa6936','#ffdfcf','#fffbf7']];
const order=Object.keys(modules),light=()=>({name:'SAYLO',sun:true,logo:'',colors:palettes[0].slice(),sector:'homeBiz',location:'',contact:'contact@saylo.test',title:'',service:'',enabled:Object.fromEntries(order.map((k,n)=>[k,n<4])),extra:[],days:{...costs},positions:{}});
const fresh=()=>({tab:'web',view:'home',records:[],count:12});
const clean=(value,n=64)=>typeof value==='string'?value.trim().slice(0,n):'';
const bounds=(n,a,b)=>Math.max(a,Math.min(b,n));
function restore(obj){
 if(!obj||!clean(obj.name,32)||!Array.isArray(obj.colors)||obj.colors.length!==4||!obj.colors.every(v=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v)))throw Error();
 const p=light();p.name=clean(obj.name,32);p.colors=obj.colors;p.sun=obj.sun===true;
 p.logo=typeof obj.logo==='string'&&obj.logo.length<800000&&/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(obj.logo)?obj.logo:'';
 for(const k of ['title','service','location','contact'])p[k]=clean(obj[k],80);
 p.sector=Object.hasOwn(sectors,obj.sector)?obj.sector:'otherBiz';
 for(const k of order)p.enabled[k]=!!obj.enabled?.[k];
 p.extra=order.slice(5).filter(k=>p.enabled[k]||obj.extra?.includes(k));
 for(const k in costs)if(Number.isInteger(obj.days?.[k]))p.days[k]=bounds(obj.days[k],1,99);
 for(const k of ['brand','activity','config','web','app','desk']){
   const v=obj.positions?.[k];if(Array.isArray(v)&&v.length===2&&v.every(Number.isFinite))p.positions[k]=v.map(n=>bounds(n,-3000,3000))
 }
 return p
}
let projects=[light()],idx=0,lang='fr',permanent=true,sim=fresh(),zoom=1,pan=[0,0],move=false,timer;
try{const raw=JSON.parse(localStorage.getItem(storeKey));if(raw?.projects?.length){
 projects=raw.projects.map(restore);idx=Number.isInteger(raw.idx)?bounds(raw.idx,0,projects.length-1):0;lang=Object.hasOwn(words,raw.lang)?raw.lang:'fr'
}}catch{permanent=false}
{const portfolioLanguage=new URLSearchParams(location.search).get('lang'); if(['fr','en'].includes(portfolioLanguage)) lang=portfolioLanguage;}
// Import the portfolio exercise without replacing a saved workspace.
if(presetValid){
 try{history.replaceState(null,'',location.href.split('#')[0])}catch{}

 const demo=light();
 ['book','quote','notify','admin','stock'].forEach((k,j)=>demo.enabled[k]=preset[j]==='1');
 const existing=projects.findIndex(item=>JSON.stringify(item)===JSON.stringify(demo));
 if(existing!==-1)idx=existing;
 else {projects.push(demo);idx=projects.length-1}
}
let p=projects[idx],t=words[lang];
const messageBox=$('#toast');
function toast(s){(panel.open?panel:document.body).append(messageBox);$('#toast').textContent=s;$('#toast').classList.add('visible');clearTimeout(timer);timer=setTimeout(()=>$('#toast').classList.remove('visible'),3200)}
function save(){
 try{localStorage.setItem(storeKey,JSON.stringify({projects,idx,lang}));permanent=true}catch{permanent=false;toast(t.temp)}
 if($('#sync'))$('#sync').textContent=permanent?t.saved:t.offline
}
function button(cmd,html,cls='',label=''){return `<button type="button" data-do="${cmd}" class="${cls}" ${label?'aria-label="'+esc(label)+'" title="'+esc(label)+'"':''}>${html}</button>`}
const tool=(key,ic,txt=key,cl='')=>button(key,i(ic),'tool '+cl,t[txt]);
const tag=(key,ic)=>`<span class="tag">${i(ic)}${t[key]}</span>`
const cap=(key,ic,cmd=key)=>`<div class="cap">${tag(key,ic)}${button(cmd,i('dot'),'dots',t[key])}</div>`
const langChoice=()=>`<label class="lang">${i('globe',17)}<span>${lang.toUpperCase()}</span>${i('down',13)}<select aria-label="${t.lang}" id="lang">${Object.entries(languages).map(([k,v])=>`<option value="${k}" ${lang===k?'selected':''}>${v}</option>`).join('')}</select></label>`;
const active=()=>order.filter(k=>p.enabled[k]);
function tasks(){return [['base',['base']],['build',['web','app']],['logic',active()],['qa',['qa']]].filter(([,keys])=>keys.length)}
function effort(){return tasks().flatMap(x=>x[1]).reduce((s,k)=>s+p.days[k],0)}
function total(){return `${effort()} ${t.days}`}
function logo(item){
 const url=iconSVG(item,media.sun)
 return `<span class="lockup">${url?`<img src="${esc(url)}" alt="">`:`<em>${esc([...item.name][0]?.toUpperCase())}</em>`}<b dir="auto">${esc(item.name)}</b></span>`
}
function mini(k,info){
 const art=info.sun&&info.sector==='homeBiz',badge=logo(info);
 if(k==='web')return `<div class="mini site"><div class="microHead">${badge}<span>${t.home}　${t.services}　${t.contact}</span><b>${t.contact} ↗</b></div><div class="land" ${art?'style="background-image:linear-gradient(90deg,#081a27c9,#1124320a),url('+media.villa+')"':''}><strong>${esc(info.title)}</strong><small>${esc(info.service)}</small><b>${p.enabled.book?t.bookNow:t.contact} →</b></div><div class="ribbon">${['service',...active().filter(a=>a!=='admin')].slice(0,3).map(a=>`<span>${i(modules[a]||'globe',10)}${a==='service'?t.services:t[a]}</span>`).join('')}</div></div>`;
 if(k==='app')return `<div class="phone"><div class="mini mob"><div class="microHead">${badge}${i('bell',11)}</div><strong>${t.hello}</strong><div class="tile">${art?`<img src="${media.nassim}" alt="">`:badge}<b>${esc(info.title)}</b><span>${p.enabled.book?t.bookNow:t.contact} →</span></div><b>${t.services}</b><div class="icons">${[...active().filter(a=>a!=='admin'),'contact'].slice(0,3).map(a=>`<div>${i(modules[a]||'chat',14)}${t[a]}</div>`).join('')}</div><div class="mobileCard">${i('layers',12)}<b>${esc(info.service)}</b>›</div><div class="bar">${['grid','cal','chat','layers'].map(x=>i(x,12)).join('')}</div></div></div>`;
 return `<div class="mini dash" title="${t.sample}"><aside>${i('layers',15)}${active().map(a=>`<span>${i(modules[a],7)} ${t[a]}</span>`).join('')}</aside><div class="dashBody"><div class="microHead"><strong>${t.desk}</strong>${badge}</div><div class="dashstats">${[...active().filter(a=>a!=='admin'),'services'].slice(0,3).map((a,j)=>`<span>${t[a]}<strong>${[24,16,7][j]}</strong></span>`).join('')}</div><svg viewBox="0 0 180 38"><path fill="var(--tint)" d="M0 32Q16 4 36 21T73 14T113 23T151 9L180 3V38H0Z"/><path stroke="var(--accent)" stroke-width="1.6" fill="none" d="M0 32Q16 4 36 21T73 14T113 23T151 9L180 3"/></svg>${[1,2,3].map(j=>'<div class="dashLine"></div>').join('')}</div></div>`
}
function toggle(k,library=false){
 const on=library?p.extra.includes(k):p.enabled[k];
 return button((library?'include:':'switch:')+k,tag(k,modules[k])+`<span class="switch"></span>`,'switchRow').replace('type="button"',`type="button" role="switch" aria-checked="${on}"`)
}
const compact=()=>window.matchMedia('(max-width: 930px)').matches;
function render(){
 p=projects[idx];t=words[lang];const info=describe(p,t),f=p.enabled;
 document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';
 document.title='FORGE · '+p.name+' / '+t.architecture;
 const item=(id,html)=>`<section id="${id}" class="node" aria-label="${t[id]}" dir="${lang==='ar'?'rtl':'ltr'}">${html}</section>`;
 const node=(k,ic)=>item(k,cap(k,ic)+button(k,mini(k,info),'preview',t[k]));
 const count=f.admin?3:2;
 app.innerHTML=`<header><div class="wordmark" dir="ltr">${sig}FORGE</div><div class="divider"></div>
 ${button('project',i('folder',18)+'<bdi>'+esc(p.name)+'</bdi>'+i('down',14),'projectButton',t.project)}
 <div class="crumb">${i('next',14)}${t.architecture}</div><div class="space"></div>
 <span id="sync">${permanent?t.saved:t.offline}</span>${langChoice()}${button('web',t.test+i('play',16),'primary go')}</header>
 <main id="board"><div class="tools">${tool('pointer',move?'hand':'cursor','pointer',move?'':'selected')+tool('add','plus')+tool('gallery','layers')+tool('plan','flow')}</div>
 <div class="tools zoom">${tool('less','minor')}${button('zoom','100%','percent',t.zoom)}${tool('more','plus')}<div class="divider"></div>${tool('reset','expand')}</div>
 <div id="map" dir="ltr" style="--brand:${p.colors[0]};--accent:${p.colors[1]};--tint:${p.colors[2]};--paper:${p.colors[3]}">
 <svg id="wires" width="1440" height="720" aria-hidden="true"></svg>
 ${item('brand',cap('brand','pen')+button('brand',logo(p),'logobox',t.edit)+`<div class="swatches">${p.colors.map((c,n)=>`<label style="background:${c}"><input aria-label="${t[['main','accent','soft','paper'][n]]}" type="color" value="${c}" data-color="${n}"></label>`).join('')}${tool('gallery','layers')}</div>`)}
 ${item('activity',cap('activity','box')+button('activity',`<b>${t[p.sector]}</b><span>${esc(info.service)}</span><div>${esc(info.location||t.location)}${i('down',14)}</div>`,'business'))}
 ${item('config',cap('config','layers','add')+button('brand',`<bdi>${esc(p.name)}</bdi>${i('pen',17)}`,'name')+`<p>${t.features}</p>`+[...order.slice(0,5),...p.extra].map(k=>toggle(k)).join('')+button('add',i('plus',18)+t.add,'add'))}
 ${node('web','globe')}${f.admin?node('desk','grid'):item('desk',button('switch:admin',i('plus')+t.disabled,'add'))}${node('app','mobile')}
 </div></main>
 <footer><strong>${i('check',21)}${count} ${t.linked}</strong><div class="divider"></div><span>${active().length} ${t.active}</span><div class="space"></div><b>${i('clock',16)}<span>${t.estimate} · </span>${total()}</b><div class="divider"></div>${button('plan',t.plan+i('right',21),'plan')}</footer>`;
 $('#lang').onchange=e=>{lang=e.target.value;save();render()};
 document.querySelectorAll('[data-color]').forEach(el=>el.onchange=()=>{p.colors[+el.dataset.color]=el.value;save();render()});
 layout()
}
// Circuit positions are stored in workspace coordinates, independently of zoom.
let H=720,scale=1,offset=[0,0];
function layout(){
 const map=$('#map'),board=$('#board');
 if(compact()){map.style.transform='';board.classList.remove('pan');return}
 H=Math.max(720,$('#config').offsetHeight+158);
 const pos={brand:[56,H*.20],activity:[56,H*.64],config:[450,82+(H-100-$('#config').offsetHeight)/2],web:[895,84],desk:[895,H-$('#desk').offsetHeight-66],app:[1190,(H-map.querySelector('#app')?.offsetHeight)/2]};
 for(const [key,[x,y]] of Object.entries(pos)){
   const el=map.querySelector('#'+key), [dx,dy]=p.positions[key]||[0,0];
   el.style.left=x+dx+'px';el.style.top=y+dy+'px'
 }
 const ratio=Math.min(board.clientWidth/1440,board.clientHeight/H);
 scale=ratio*zoom;
 offset=[(board.clientWidth-1440*scale)/2+pan[0],(board.clientHeight-H*scale)/2+pan[1]];
 map.style.transform=`translate(${offset[0]}px,${offset[1]}px) scale(${scale})`;
 $('.percent').textContent=Math.round(zoom*100)+'%';
 board.classList.toggle('pan',move);
 function wire(a,b,ay,by){
  const u=map.querySelector('#'+a),v=map.querySelector('#'+b),x=u.offsetLeft+u.offsetWidth,y=u.offsetTop+u.offsetHeight*ay,X=v.offsetLeft,Y=v.offsetTop+v.offsetHeight*by,m=Math.max(54,(X-x)*.54);
  return `<path d="M${x} ${y}C${x+m} ${y},${X-m} ${Y},${X} ${Y}"/><circle cx="${x}" cy="${y}" r="6"/><circle cx="${X}" cy="${Y}" r="6"/>`
 }
 $('#wires').innerHTML=wire('brand','config',.62,.33)+wire('activity','config',.56,.70)+wire('config','web',.22,.48)+wire('config','app',.485,.51)+(p.enabled.admin?wire('config','desk',.76,.54):'')
}
let drag;
app.addEventListener('pointerdown',e=>{
 if(compact()||e.button!==0||!e.target.closest('#board')||e.target.closest('button,input,label,.tools'))return;
 const node=e.target.closest('.node'),id=node&&!move?node.id:null;
 drag={id,origin:(id?p.positions[id]:pan)||[0,0],x:e.clientX,y:e.clientY};app.setPointerCapture(e.pointerId)
});
app.addEventListener('pointermove',e=>{
 if(!drag)return;
 const {id,origin,x,y}=drag,d=id?scale:1,coords=[origin[0]+(e.clientX-x)/d,origin[1]+(e.clientY-y)/d];
 if(id)p.positions[id]=coords;else pan=coords;layout()
});
app.addEventListener('lostpointercapture',()=>{if(drag?.id)save();drag=null});
window.addEventListener('resize',layout);
document.fonts.ready.then(()=>{if($('#board'))layout()});

function openPanel(title,content,large=false,actions=''){
 document.body.append(messageBox);panel.className=large?'wide':'';
 panel.innerHTML=`<div class="panelHead"><h2 id="title">${title}</h2>${actions}${tool('close','close')}</div><div class="body">${content}</div>`;
 if(!panel.open)panel.showModal();panel.scrollTop=0;
}
const btn=(key,ic,cls='secondary')=>button(key,i(ic,17)+t[key],cls);
function download(suffix,body,mime){
 const url=URL.createObjectURL(new Blob([body],{type:mime}));
 const a=document.createElement('a');a.href=url;a.download=(p.name.replace(/[^\p{L}\p{N}_-]+/gu,'-')||'FORGE')+'-'+suffix;
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),20000)
}
function changeProject(n){
 idx=n;sim=fresh();zoom=1;pan=[0,0];panel.close();save();render()
}
function projectPanel(){
 openPanel(t.project,`<div class="projects">${projects.map((item,j)=>button('load:'+j,'<span class="chip" style="background:'+item.colors[1]+'"></span><bdi>'+esc(item.name)+'</bdi>'+i(j===idx?'check':'next'),'listBtn')).join('')}</div>
 <div class="group">${btn('create','plus','primary')+btn('import','folder')+btn('export','save')+btn('exportDemo','play')+(projects.length>1?btn('delete','trash'):'')}</div><p>${t.local}</p><input type="file" id="json" accept=".json" hidden>`);
 $('#json').onchange=async e=>{
  const file=e.target.files[0];if(!file)return;
  try{if(file.size>1000000)throw Error();const data=JSON.parse(await file.text());projects.push(restore(data));changeProject(projects.length-1)}catch{toast(t.invalid)}
 }
}
function editPanel(kind){
 const isNew=kind==='create',identity=kind!=='activity',draft=isNew?{...light(),name:'',sun:false,contact:'',sector:'otherBiz',colors:palettes[1].slice()}:structuredClone(p);
 const field=(k,max=80)=>`<label>${t[k]}<input name="${k}" dir="auto" value="${esc(draft[k])}" maxlength="${max}" ${k==='name'?'required pattern=".*[^ ].*"':''} placeholder="${k==='name'?t.newname:k==='location'||k==='contact'?t[k]:t.default}"></label>`;
 const business=`<label>${t.sector}<select name="sector">${Object.keys(sectors).map(k=>`<option value="${k}" ${draft.sector===k?'selected':''}>${t[k]}</option>`).join('')}</select></label>${field('location')+field('service')+field('title')+field('contact')}`
 const controls=`<div id="brandView" class="logobox"></div>${field('name',32)}<div class="group">${btn('upload','share')+btn('auto','box')}</div><input id="file" type="file" accept="image/png,image/jpeg,image/webp" hidden><small>PNG · JPEG · WebP　≤ 5 MB</small><div class="presets">${palettes.map((pal,j)=>button('palette:'+j,pal.map(c=>`<span style="background:${c}"></span>`).join(''),'preset',t.palette+' '+(j+1))).join('')}</div>
 <div class="colorInputs">${['main','accent','soft','paper'].map((k,j)=>`<label>${t[k]}<input name="c${j}" type="color" value="${draft.colors[j]}"><small dir="ltr"></small></label>`).join('')}</div>`;
 openPanel(t[kind],`<form class="edit">${identity?controls:''}${isNew||!identity?business:''}<div class="group">${button('close',t.cancel,'secondary')}<button class="primary">${isNew?t.create:t.apply}${i('check')}</button></div></form>`);
 const form=$('form.edit');
 if(identity){
  const update=()=>{
    draft.name=clean(form.elements.name.value,32);draft.colors.forEach((c,j)=>{const el=form.elements['c'+j];el.value=c;el.nextElementSibling.textContent=c.toUpperCase()});
    $('#brandView').innerHTML=logo({...draft,name:draft.name||t.newname});$('#brandView').style.cssText=`--brand:${draft.colors[0]};--accent:${draft.colors[1]};--paper:${draft.colors[3]}`
  };
  update();
  form.oninput=e=>{
   if(e.target.type==='color')draft.colors[Number(e.target.name[1])]=e.target.value;
   if(e.target.name==='name'&&e.target.value.trim().toUpperCase()!=='SAYLO')draft.sun=false;
   update()
  };
  form.onclick=e=>{
    const command=e.target.closest('button')?.dataset.do;
    if(command==='upload')$('#file').click();
    if(command==='auto'){draft.logo='';draft.sun=false;update()}
    if(command?.startsWith('palette:')){draft.colors=palettes[+command.split(':')[1]].slice();update()}
  };
  $('#file').onchange=async e=>{
   const file=e.target.files[0];if(!file)return;
   const submit=form.querySelector('button.primary');submit.disabled=true;
   try{
    if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>5000000)throw Error()
    const src=URL.createObjectURL(file),image=new Image();image.src=src;
    try{await image.decode()}finally{URL.revokeObjectURL(src)}
    const canvas=document.createElement('canvas'),s=Math.min(1,360/Math.max(image.width,image.height));
    canvas.width=Math.max(1,Math.round(image.width*s));canvas.height=Math.max(1,Math.round(image.height*s));canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);
    draft.logo=canvas.toDataURL('image/png');draft.sun=false;if(form.isConnected)update();
   }catch{toast(t.invalid)}finally{submit.disabled=false}
  }
 }
 form.onsubmit=e=>{
  e.preventDefault();for(const [key,value] of new FormData(form))if(['location','contact','sector','service','title','name'].includes(key))draft[key]=clean(value,80);
  if(!draft.name){form.elements.name.focus();return}
  if(isNew){projects.push(draft);changeProject(projects.length-1)}
  else{projects[idx]=draft;panel.close();save();render()}
 }
}
function gallery(){
 const info=describe(p,t)
 openPanel(t.gallery,`<div class="gallery">${['van','uniform','sign','card'].map(k=>`<article><img alt="${t[k]}" src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(artwork(k,info,t))}"><div>${t[k]}${button('art:'+k,i('save',16)+' SVG','secondary',t[k])}</div></article>`).join('')}</div>`,true,btn('brand','pen'))
}
function techPlan(){
 const tables={book:'appointments • date, time, status',quote:'quotes • amount, status|invoices • quote_id, total',notify:'notifications • event, read_at',admin:'staff • role, email',stock:'inventory • item, quantity',review:'reviews • rating, comment',loyal:'points • delta, event',support:'messages • body, sent_at'};
 const db=(s,fk)=>`<div class="db" dir="ltr"><b>${s.split(' • ')[0]}</b><small>id · PK ${fk?' / '+fk+'_id · FK':''}</small><span>${s.split(' • ')[1]}</span></div>`
 openPanel(t.road,`<section class="planBody"><div class="estimate"><div><small>${esc(p.name)} / ${t.estimate}</small><strong id="sum">${total()}</strong></div>${i('clock',48)}</div>
 <p>${t.calc}</p><div class="stages">${tasks().map(([phase,list],j)=>`<section><h3>0${j+1}　${t[phase]}</h3>${list.map(k=>`<label>${t[k]}<input type="number" min="1" max="99" step="1" value="${p.days[k]}" data-days="${k}"></label>`).join('')}</section>`).join('')}</div>
 <h2>${t.database}</h2><div class="schema" dir="ltr">${db('projects • name, palette','')}<div class="tree">${db('customers • name, contact','project')+['admin','stock'].filter(k=>p.enabled[k]).map(k=>db(tables[k],'project')).join('')}</div>
 <div class="tree sub">${active().filter(k=>!['stock','admin'].includes(k)).flatMap(k=>tables[k].split('|').map(line=>db(line,'customer'))).join('')}</div></div></section>
 <div class="group">${btn('exportDemo','play','primary')+btn('print','paper')+btn('export','save')}</div>`,true);
 panel.querySelectorAll('[data-days]').forEach(el=>{
   el.oninput=()=>{if(!el.value||!el.validity.valid)return;p.days[el.dataset.days]=+el.value;$('#sum').textContent=total();save();render()};
   el.onchange=()=>el.value=p.days[el.dataset.days]
 })
}
function demoArgs(){
 const sample=p.sun&&p.sector==='homeBiz';
 return [describe(p,t),t,lang,iconSVG(p,media.sun),sample?media.villa:'',sample?media.nassim:'']
}
function prototype(tab){
 sim.tab=tab;sim.view='home';
 openPanel(t.preview,'<div id="demo"></div>',true,tool('exportDemo','save'));
 renderDemo($('#demo'),...demoArgs(),sim,esc)
}
function exportDemo(){
 const json=JSON.stringify(demoArgs()).replaceAll('<','\\u003c');
 download('prototype.html',`<!doctype html><html lang="${lang}" dir="${lang==='ar'?'rtl':'ltr'}"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(p.name)} · ${t.preview}</title><style>body{background:#17191c;margin:4vw auto;padding:12px;max-width:1040px}${demoCSS}</style><body><div id="demo"></div><script>const args=${json};(${renderDemo.toString()})(document.getElementById('demo'),...args,${JSON.stringify(fresh())},${esc.toString()})</script></body></html>`,'text/html;charset=utf-8')
}
function library(){
 openPanel(t.modules,order.slice(5).map(k=>toggle(k,true)).join('')+`<div class="group">${button('close',t.close,'primary')}</div>`)
}
document.addEventListener('click',e=>{
 const cmd=e.target.closest('[data-do]')?.dataset.do;if(!cmd)return;
 const [k,v]=cmd.split(':');
 switch(k){
  case 'web':case 'app':case 'desk':return prototype(k);
  case 'brand':case 'activity':case 'create':return editPanel(k);
  case 'gallery':return gallery();
  case 'art':return download(v+'.svg',artwork(v,describe(p,t),t),'image/svg+xml');
  case 'plan':return techPlan();
  case 'print':return window.print();
  case 'project':return projectPanel();
  case 'load':return changeProject(+v);
  case 'delete':if(projects.length>1&&confirm(t.remove)){projects.splice(idx,1);changeProject(0)}return;
  case 'exportDemo':return exportDemo();
  case 'export':return download('forge.json',JSON.stringify(p,null,2),'application/json');
  case 'import':return $('#json').click();
  case 'close':return panel.close();
  case 'add':return library();
  case 'include':p.extra=p.extra.includes(v)?p.extra.filter(m=>m!==v):[...p.extra,v];p.enabled[v]=p.extra.includes(v);save();render();return library();
  case 'switch':p.enabled[v]=!p.enabled[v];save();render();document.querySelector('[data-do="switch:'+v+'"]')?.focus({preventScroll:true});return;
  case 'pointer':move=!move;render();return;
  case 'reset':p.positions={};save();zoom=1;pan=[0,0];break;
  case 'zoom':zoom=1;pan=[0,0];break;
  case 'more':zoom=Math.min(2.2,zoom+.1);break;
  case 'less':zoom=Math.max(.5,zoom-.1);break;
  default:return
 }
 layout()
});
panel.addEventListener('close',()=>document.body.append(messageBox));
panel.addEventListener('click',e=>{
 const r=panel.getBoundingClientRect();
 if(e.target===panel&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))panel.close()
});
render();save();
