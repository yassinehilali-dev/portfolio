'use strict';
const $=s=>document.querySelector(s), q=new URLSearchParams(location.search);
let en=q.get('lang')==='en', mini=q.has('mini'),timer,slide=0;
const t=s=>s.split('|')[+en]??s.split('|')[0], num=n=>n.toLocaleString(en?'en-US':'fr-FR',{maximumFractionDigits:2}),money=v=>num(Math.round(v*100)/100)+' MAD';
const logo='<a class="logo" href="#home"><img src="mark.svg" alt="">RAJALUM</a>';
const act=(s,id,c='')=>`<button class="${c}" data-act="${id}">${t(s)}</button>`;
const link=(s,id,c='')=>`<a class="${c}" href="#${id}">${t(s)}</a>`;
const pic=(i)=>`<img src="photos/${i}.jpg" alt="">`;
const types=['Fenêtre coulissante|Sliding window','Porte vitrée|Glazed door','Cloison fixe|Fixed partition'];
const projects=[
 [1,'Façades vitrées|Glazed façades','Étude du calepinage et des trames pour vos bureaux. Le dimensionnement de la façade se fait sur site.|Glass grid and panel studies for offices. Façade dimensions require a site survey.'],
 [3,'Baies coulissantes|Sliding windows','Deux vantaux sur rails pour ouvrir le séjour sur la terrasse. Nous préparons le dormant, les cadres et le vitrage.|Two sliding panels open the living room onto the terrace. We prepare tracks, frames and glazing.',0],
 [9,'Portes vitrées|Glazed doors','Un ouvrant vitré avec paumelles, poignée et joints. La prise de cotes précise le sens d’ouverture.|A single glazed leaf with hinges, handle and seals. A site visit confirms the opening direction.',1],
 [7,'Cloisons de bureau|Office partitions','Une séparation fixe à deux vitrages pour délimiter les bureaux sans bloquer la lumière.|Two fixed glass panels separate offices while letting daylight through.',2]];
const intro=['La précision<br>à <em>grande échelle.</em>|Precision<br><em>at scale.</em>','Ouvrir sur<br><em>la lumière.</em>|Open up<br><em>to daylight.</em>','Une entrée<br><em>sur mesure.</em>|An entrance<br><em>made to fit.</em>','Structurer<br><em>l’espace.</em>|Define<br><em>your space.</em>'];
const materials=[
 ['AL-42','Profilé de 6 m|6 m profile','barres|bars',26,6,255],
 ['GL-06','Vitrage clair|Clear glass','m²',38,8,320],
 ['EQ-40','Équerres|Brackets','pcs',120,24,7],
 ['JT-01','Joint de vitrage|Glazing seal','m',95,16,8],
 ['KC-02','Kit coulissant|Sliding kit','kits',4,4,260],
 ['KP-01','Kit de porte|Door kit','kits',6,2,440]];
const status=['En attente|Waiting','Réservé|Reserved','En fabrication|In production','Terminé|Completed','Annulé|Cancelled'];
const initial=()=>({stock:materials.map(m=>m[3]),jobs:[],log:[]});
const key='rajalum.workshop.1';
let db=initial(),temp=false;
try{db=JSON.parse(localStorage.getItem(key))||initial()}catch{temp=true}
const round=v=>Math.round(v*100)/100;
const held=i=>db.jobs.reduce((s,j)=>s+([1,2].includes(j.stage)?j.req[i]:0),0);
const free=i=>round(db.stock[i]-held(i));
const label=i=>t(materials[i][1]),unit=i=>t(materials[i][2]),amount=(n,i)=>num(n)+' '+(Math.abs(n)===1?unit(i).replace(/s$/,''):unit(i));
const ready=r=>r.every((v,i)=>v<=free(i));
const low=()=>materials.flatMap((m,i)=>free(i)<=m[4]?[i]:[]);
function toast(s){clearTimeout(timer);$('#toast').textContent=t(s);$('#toast').hidden=false;timer=setTimeout(()=>$('#toast').hidden=true,4000)}
function save(s){try{localStorage.setItem(key,JSON.stringify(db));temp=false}catch{temp=true} render();toast(temp?'Stockage indisponible. Session temporaire.|Storage unavailable. Temporary session.':s)}
window.onstorage=e=>{if(e.key===key){db=e.newValue?JSON.parse(e.newValue):initial();if(!$('dialog').open)render()}};
function modal(content){const d=$('dialog');d.innerHTML=act('×','close','x')+content;d.showModal();d.scrollTop=0}
const defaults=[[1600,1200],[900,2100],[2400,2500]];
const limits=[[600,4000,400,2400],[600,1400,1600,2800],[800,4800,600,3000]];
const valid=(x,l,h)=>Number.isInteger(x)&&x>=l&&x<=h;
let type=valid(+q.get('model'),0,2)?+q.get('model'):0;
let [w,h,count]=[+q.get('w')||defaults[type][0],+q.get('h')||defaults[type][1],+q.get('n')||1];
function compute(){
 const [a,b,c,d]=limits[type];
 if(!valid(w,a,b)||!valid(h,c,d)||!valid(count,1,50))return null;
 // Simplified cut list. Each cut consumes a 3 mm kerf. No reuse across orders.
 const pair=(x,y)=>[x,x,y,y];
 const lengths=type===0?[...pair(w,h),...pair(Math.ceil(w/2),h),...pair(Math.ceil(w/2),h)]:type===1?[w,h,h,...pair(w,h)]:[...pair(w,h),h];
 const cuts=Array.from({length:count},()=>lengths).flat().sort((x,y)=>y-x),bars=[];
 for(const l of cuts){let bar=bars.find(b=>b.left>=l+3);if(!bar){bar={left:6000,parts:[]};bars.push(bar)}bar.parts.push(l);bar.left-=l+3}
 const panes=type===1?1:2,glassW=Math.floor(w/panes)-80,glassH=h-80;
 const req=[bars.length,Math.ceil(glassW*glassH*panes*count/10000)/100,[12,6,4][type]*count,Math.ceil(2*(glassW+glassH)*panes*count/1000),type===0?count:0,type===1?count:0];
 const cost=round(req.reduce((v,x,i)=>v+x*materials[i][5],0)),labor=[450,600,520][type]*count;
 return {type,w,h,count,req,cost,labor,total:round(cost+labor),bars,glassW,glassH,panes}
}
function home(){
 return `<div class="hero"><div class="bg"></div><div class="wrap heroIn"><div class="eyebrow">${t('Menuiserie aluminium|Aluminium systems')}</div><h1></h1><p></p>
 <div class="actions">${link('Estimer mon projet　↗|Estimate my project　↗','calc','btn') }${link('Nos services　↓|Our services　↓','services','ghost')}</div>
 <div class="rail">${projects.map((p,i)=>act('0'+(i+1)+'　'+t(p[1]),'slide'+i)).join('')}</div></div></div>
 <div class="wrap space" id="services"><div class="eyebrow">${t('De la conception à la pose|From design to installation')}</div><h2>${t('Nos savoir-faire|Our services')}</h2>
 <div class="gallery">${projects.map(([id,name],i)=>`<button data-act="service${i}">${pic(id)}<span>${t(name)}<b>↗</b></span></button>`).join('')}</div></div>
 <div id="gallery" class="stone"><div class="wrap space"><div class="eyebrow">${t('Galerie d’inspiration|Inspiration gallery')}</div><h2>${t('Un autre regard sur la lumière.|A fresh angle on light.')}</h2>
 <div class="gallery trio">${[6,12,8].map((id,i)=>`<button data-act="photo${i}">${pic(id)}<span>${t(['Maison |House ','Bureaux |Office ','Façade |Façade '][i])} / 0${i+1}<b>↗</b></span></button>`).join('')}</div><p>${t('Photos d’inspiration issues d’Unsplash. |Illustrative photography from Unsplash. ')}</p></div></div>
 <div class="wrap space process" id="about"><div><div class="eyebrow">RAJALUM</div><h2>${t('Du plan à la pose.|From plans to installation.')}</h2><p>${t('Notre atelier prépare vos menuiseries en aluminium, de la prise de cotes au réglage final. Chaque commande relie les dimensions du projet aux fournitures à réserver.|Our workshop prepares aluminium fittings from the first measurements to final adjustments. Each job links the design dimensions to the supplies needed.')}</p></div>
 <div>${['Mesures et estimation|Measurements and estimate','Préparation en atelier|Workshop preparation','Pose et réglages|Installation and adjustments'].map((s,i)=>`<h3>0${i+1}　 ${t(s)}</h3>`).join('')}${link('Calculateur　↗|Calculator　↗','calc','btn')}</div></div>`
}
function showSlide(i){
 slide=i;$('.bg').style.backgroundImage='url(photos/'+projects[i][0]+'.jpg)';$('h1').innerHTML=t(intro[i]);
 $('.hero p').textContent=i?t(projects[i][2]):t('De l’étude à la pose, nous réalisons vos façades vitrées et vos menuiseries sur mesure.|From design to installation, we build bespoke glazing and aluminium systems.');
 document.querySelectorAll('.rail button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
}
const options=(list,v)=>list.map((s,i)=>`<option value="${i}" ${i===v?'selected':''}>${t(s)}</option>`).join('');
function calc(){
 return `<div class="${mini?'compact':'wrap space'}"><div class="eyebrow">${t('Estimation indicative · MAD|Indicative estimate · MAD')}</div>${mini?'':'<h2>'+t('Votre projet sur mesure|Your custom project')+'</h2>'}
 <div class="calc"><div class="box"><label>${t('Ouvrage|Product')}<select id="kind">${options(types,type)}</select></label>
 <div class="dims">${['w','h','n'].map((id,i)=>`<label>${t(['Largeur (mm)|Width (mm)','Hauteur (mm)|Height (mm)','Quantité|Quantity'][i])}<input id="${id}" type="number" required value="${[w,h,count][i]}"></label>`).join('')}</div>
 <div id="diagram"></div></div><div class="box quote" aria-live="polite"></div></div></div>`
}
function update(){
 const [a,b,c,d]=limits[type];
 for(const [id,min,max] of [['w',a,b],['h',c,d],['n',1,50]]){let x=$('#'+id);x.min=min;x.max=max}
 w=$('#w').valueAsNumber;h=$('#h').valueAsNumber;count=$('#n').valueAsNumber;
 let r=compute();
 $('#diagram').innerHTML='';
 if(!r){$('.quote').innerHTML=`<h3>${t('Dimensions attendues|Accepted dimensions')}</h3><p>${a}–${b} × ${c}–${d} mm<br>${t('Quantité|Quantity')} 1–50</p>`;return}
 let scale=Math.min(258/w,144/h),W=scale*w,H=scale*h;
 $('#diagram').innerHTML=`<svg viewBox="0 0 330 208" role="img" aria-label="${w} × ${h}"><g transform="translate(${(330-W)/2} ${(208-H)/2})" stroke="#164fff" stroke-width="4" fill="#d5edff"><rect width="${W}" height="${H}"/><path d="${type===1?'M10 '+H/2+'h15':'M'+W/2+' 0V'+H}" /><path stroke="white" d="M10 ${H*.5}l${W*.21} ${-H*.32}"/></g><text x="165" y="20" text-anchor="middle">${w} mm</text><text x="165" y="201" text-anchor="middle">${h} mm</text></svg>`;
 let url=`index.html?lang=${en?'en':'fr'}&model=${type}&w=${w}&h=${h}&n=${count}#calc`;
 $('.quote').innerHTML=`<div class="spread"><strong>${t('Estimation HT|Estimate excl. tax')}</strong><b>${money(r.total)}</b></div>
 ${r.req.map((x,i)=>x?`<div class="item"><span>${label(i)}</span><b>${amount(x,i)}</b>${mini?'':'<span>'+money(x*materials[i][5])+'</span>'}</div>`:'').join('')}
 ${mini?`<a class="btn" href="${url}" target="_blank" rel="noopener">${t('Ouvrir le calculateur|Open calculator')}　↗</a>`:`<div class="item">${t('Main-d’œuvre|Labour')} <b>${money(r.labor)}</b></div>
 <p class="hint">${t('Tarifs fictifs. Hors livraison. Simulation à faire valider en atelier avant fabrication.|Sample rates. Delivery excluded. Workshop validation required before fabrication.')}</p>
 <details><summary>${t('Hypothèses et débit simulé|Assumptions and simulated cuts')}</summary><p>${t('Un seul profilé de 6 m, trait de scie de 3 mm, sans réemploi des chutes. Vitrage avec retrait de 80 mm sur chaque dimension. Joint arrondi au mètre supérieur.|One 6 m profile, 3 mm saw kerf, no offcut reuse. Glass reduced by 80 mm on each dimension. Seal rounded up to whole metres.')}</p>
 ${label(1)} · ${r.panes*count} × ${r.glassW} × ${r.glassH} mm
 ${r.bars.map((b,i)=>'<div>#'+(i+1)+'　'+b.parts.join(' + ')+' mm</div>').join('')}</details>
 <div class="actions">${act('Préparer en atelier　→|Prepare in workshop　→','prepare','btn')}${act('Imprimer|Print','print','outline')}</div>`}`
}

const shortages=req=>req.map((v,i)=>v>free(i)?label(i)+' − '+amount(round(v-free(i)),i):'').filter(Boolean).join(' · ');
const stamp=v=>new Date(v).toLocaleString(en?'en-GB':'fr-FR',{dateStyle:'short',timeStyle:'short'});
function activity(){
 const week=Array.from({length:7},(_,i)=>{
  let d=new Date();d.setDate(d.getDate()-6+i);
  const sum=db.log.filter(l=>new Date(l.date).toDateString()===d.toDateString()).reduce((v,l)=>v+(l.stage===3?l.req[0]:l.i===0&&l.delta<0?-l.delta:0),0);
  return {n:sum*6,d:d.toLocaleDateString(en?'en':'fr',{weekday:'short'})}
 });
 const max=Math.max(1,...week.map(x=>x.n));
 return `<div class="activity"><div><h3>${t('Sorties de profilés|Profile usage')}</h3><p>${t('Sur 7 jours|Last 7 days')}　·　${num(week.reduce((a,x)=>a+x.n,0))} m</p></div><div class="plot">${week.map(x=>`<div>${x.n}<i style="height:${3+48*x.n/max}px"></i>${x.d}</div>`).join('')}</div></div>`
}

function workshop(page){
 const pages=['stock','jobs','log'],labels=['Inventaire|Inventory','Fabrication|Production','Historique|History'];
 const active=db.jobs.filter(j=>j.stage<3),critical=low();
 return `<div class="wrap space"><div class="eyebrow">${t('Atelier · Démo locale|Workshop · Local demo')}</div><div class="spread"><h2>${t(['Gestion du stock|Stock control','Planning atelier|Production queue','Journal des mouvements|Movement history'][pages.indexOf(page)])}</h2>${link('Nouvel ouvrage　＋|New job　＋','calc','btn')}</div>
 <div class="tabs">${pages.map((p,i)=>link(labels[i],p,p===page?'selected':'')).join('')}</div>
 ${page==='stock'?`<div class="metrics"><div>${t('Références|Materials')}<b>06</b><img src="profile.svg" alt=""></div><div>${t('Commandes ouvertes|Open jobs')}<b>${active.length}</b></div><div>${t('Seuil atteint|Low stock')}<b>${critical.length}</b></div></div>
 ${activity()}<div class="spread"><input type="search" id="find" placeholder="${t('Rechercher une référence|Search inventory')}">${act('Mouvement　＋|Movement　＋','move','btn')}</div>
 <div id="rows">${materials.map(([sku,name,u,s,min,cost],i)=>`<div class="inv box" data-row="${i}"><div><small>${sku}</small><h3>${t(name)}</h3>${money(cost)} / ${unit(i)}</div>
 ${['Physique|On hand','Réservé|Reserved','Disponible|Available','Seuil|Threshold'].map((s,k)=>`<div><small>${t(s)}</small><strong>${amount(round([db.stock[i],held(i),free(i),min][k]),i)}</strong></div>`).join('')}
 ${act(critical.includes(i)?'Réassort　↗|Restock　↗':'Ajuster　↗|Adjust　↗','move'+i,critical.includes(i)?'hot':'outline')}</div>`).join('')}</div><p id="empty" hidden>${t('Aucun résultat|No matches')}</p>`:
 page==='jobs'?db.jobs.map((j,i)=>`<div class="box order"><div class="spread"><h3>OF-${j.id}　 ${t(types[j.type])}</h3><b class="badge s${j.stage}">${t(status[j.stage])}</b></div>
 <p>${stamp(j.date)}　·　${j.count} × (${j.w} × ${j.h} mm)　·　${money(j.total)}</p>
 <p>${j.req.map((x,k)=>x?label(k)+'　'+amount(x,k):'').filter(Boolean).join('　 /　 ')}</p>
 ${j.stage===0&&!ready(j.req)?'<strong>'+t('Manque　|Short　')+shortages(j.req)+'</strong>':''}
 ${j.stage<3?`<div class="actions">${j.stage===0&&!ready(j.req)?link('Approvisionner|Restock','stock','btn'):act(['Réserver|Reserve','Lancer la fabrication|Start production','Terminer et déduire|Complete and deduct'][j.stage],'next'+i,'btn')}${act('Annuler|Cancel','cancel'+i,'outline')}</div>`:''}</div>`).join('')||'<p>'+t('Depuis le calculateur, choisissez « Préparer en atelier » pour créer un ordre.|Choose “Prepare in workshop” in the calculator to create a job.')+'</p>':
 db.log.map(l=>`<div class="item"><span>${stamp(l.date)}</span><strong>${l.id?'OF-'+l.id+' · '+t(status[l.stage]):label(l.i)}</strong><span>${l.id?l.req.map((v,k)=>v?materials[k][0]+' × '+num(v):'').filter(Boolean).join(' / '):(l.delta>0?'+':'')+amount(l.delta,l.i)}</span></div>`).join('')||'<p>'+t('Aucun mouvement.|No movements yet.')+'</p>'}
 <div class="actions">${act('Exporter le stock CSV|Export stock CSV','csv','outline')}${act('Réinitialiser la démo|Reset demo','reset','outline')}</div></div>`
}
function move(i){
 modal(`<h2>${t('Mouvement|Stock movement')}</h2><form><label>${t('Matière|Material')}<select id="material">${options(materials.map(m=>m[1]),i)}</select></label>
 <label>${t('Opération|Operation')}<select id="direction">${options(['Entrée|Receipt','Sortie|Issue'],0)}</select></label>
 <label><span id="avail"></span><input id="quantity" type="number" max="10000" required></label><button class="btn">${t('Enregistrer|Save')}</button><p id="err" role="alert"></p></form>`);
 const x=$('#quantity');
 function sync(){i=+$('#material').value;x.step=x.min=i===1?'0.01':'1';$('#avail').textContent=t('Quantité|Quantity')+' ('+unit(i)+') · '+amount(free(i),i)+' '+t('disponibles|available')}
 $('#material').onchange=sync;sync();
 $('form').onsubmit=e=>{e.preventDefault();let delta=x.valueAsNumber*($('#direction').value==='0'?1:-1);
 if(delta+free(i)<0){$('#err').textContent=t('Stock disponible insuffisant.|Insufficient available stock.');return}
 db.stock[i]=round(db.stock[i]+delta);db.log.unshift({date:Date.now(),i,delta});$('dialog').close();save('Mouvement enregistré|Movement saved')}
}
function csv(){
 const data=[t('Code;Matière;Unité;Stock;Réservé;Disponible;Seuil;MAD|Code;Material;Unit;Stock;Reserved;Available;Threshold;MAD'),...materials.map(([sku,name,u,s,min,c],i)=>[sku,t(name),t(u),db.stock[i],round(held(i)),free(i),min,c].join(';'))].join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF'+data],{type:'text/csv'}));a.download='Rajalum-stock.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)
}
function render(){
 const page=mini?'calc':location.hash.slice(1),work=['jobs','log','stock'].includes(page),shop=page==='calc';
 document.documentElement.lang=en?'en':'fr';document.body.className=mini?'mini':work?'work':shop?'estimate':'public';
 $('header').innerHTML=mini?'':`<nav class="wrap">${logo}<div>${link('Services','services')}${link('Galerie|Gallery','gallery')}${link('Entreprise|Company','about')}</div><div>${act(en?'FR':'EN','lang')}${link('Atelier|Workshop','stock','login')}${link('Devis　↗|Quote　↗','calc','btn')}</div></nav>`;
 $('main').innerHTML=shop?calc():work?workshop(page):home();
 $('footer').innerHTML=mini?'':`<div class="wrap">${logo}<span>${t('Démo locale · Données fictives|Local demo · Sample data')}</span><a target="_blank" href="charte.pdf">${t('Charte graphique|Brand guide')} ↗</a><a target="_blank" href="Sources.txt">Photos ↗</a></div>`;
 if(shop){
 $('#kind').onchange=e=>{type=+e.target.value;[$('#w').value,$('#h').value]=defaults[type];update()};
 for(const id of ['w','h','n'])$('#'+id).oninput=update; update()
 }else if(!work)showSlide(slide);
 if($('#find'))$('#find').oninput=e=>{const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();document.querySelectorAll('.inv').forEach((el,i)=>el.hidden=!norm(label(i)+materials[i][0]).includes(norm(e.target.value.trim())));$('#empty').hidden=!!$('.inv:not([hidden])')};
 if(['about','services','gallery'].includes(page))document.getElementById(page).scrollIntoView();else window.scrollTo(0,0)
}
document.onclick=e=>{
 if(e.target.closest('a')&&$('dialog').open)$('dialog').close();
 const a=e.target.closest('button')?.dataset.act;if(!a)return;
 let i=+(a.match(/\d+/)?.[0]||0);
 if(a==='lang'){en=!en;const url=new URL(location.href);url.searchParams.set('lang',en?'en':'fr');try{history.replaceState(null,'',url)}catch{}render()}
 else if(a==='close')$('dialog').close();
 else if(a.startsWith('slide')){showSlide(i);if(i){type=i-1;[w,h]=defaults[type];count=1}}
 else if(a.startsWith('service')||a.startsWith('photo')){
 const gallery=a.startsWith('photo');if(gallery)i=[1,3,0][i];const [id,title,txt,k]=projects[i];
 if(k!==undefined){type=k;[w,h]=defaults[k];count=1}
 modal(pic(gallery?[6,12,8][+a.slice(-1)]:id)+'<h2>'+t(title)+'</h2><p>'+t(txt)+'</p>'+(k===undefined?link('Notre méthode|Our process','about','btn'):link('Estimer　↗|Estimate　↗','calc','btn')))
 }
 else if(a==='print')window.print();
 else if(a==='prepare'){
 const r=compute();if(!r)return;
 modal(`<h2>${t('Préparer en atelier|Prepare in workshop')}</h2><p>${r.count} × ${t(types[type])} · ${money(r.total)}</p><p>${ready(r.req)?t('Les matières seront réservées. La sortie physique se fait en fin de fabrication.|Materials will be reserved, then deducted on completion.'):t('Commande en attente. Manque　|Order will wait. Short　')+shortages(r.req)}</p>${act('Créer un ordre fictif|Create demo order','create','btn')}`)
 }
 else if(a==='create'){
 const r=compute();if(!r)return;
 const {type,w,h,count,req,total}=r;
 const j={type,w,h,count,req,total,date:Date.now(),stage:ready(req)?1:0,id:101+db.jobs.length};
 db.jobs.unshift(j);db.log.unshift({...j});$('dialog').close();save('Ordre créé|Job created');location.hash='jobs'
 }
 else if(a.startsWith('next')||a.startsWith('cancel')){
 const j=db.jobs[i];if(!j||j.stage>=3)return;
 if(a.startsWith('cancel')){if(!confirm(t('Annuler cet ordre et libérer les réservations ?|Cancel this job and release materials?')))return;j.stage=4}
 else{if(!j.stage&&!ready(j.req))return;j.stage++;if(j.stage===3)db.stock=db.stock.map((n,k)=>round(n-j.req[k]))}
 db.log.unshift({...j,date:Date.now()});save('Ordre mis à jour|Job updated')
 }
 else if(a.startsWith('move'))move(i);
 else if(a==='csv')csv();
 else if(a==='reset'&&confirm(t('Effacer les ordres et restaurer le stock initial de la démo ?|Clear orders and restore demo stock?'))){db=initial();save('Démo réinitialisée|Demo restored')}
};
window.onhashchange=render;render();
