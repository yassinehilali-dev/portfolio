'use strict';
Object.assign(icons,{
 plus:'<path d="M12 4v16M4 12h16"/>',minus:'<path d="M4 12h16"/>',
 close:'<path d="m5 5 14 14M19 5 5 19"/>',check:'<path d="m3 12 6 6L21 6"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 2v6M17 2v6M3 11h18M8 16h3"/>',
 list:'<path d="M11 6h10M11 12h10M11 18h10M3 6l2 2 3-4M3 12l2 2 3-4M3 18l2 2 3-4"/>',
 trash:'<path d="M2 6h20M5 6l1 15h12l1-15M9 6V3h6v3M10 10v7m4-7v7"/>'
});
const $=q=>document.querySelector(q), $$=q=>Array.from(document.querySelectorAll(q));
const params=new URLSearchParams(location.search),sheet=$('#sheet'),key='MaxRecipes.fresh.v1';
let saved={};try{saved=JSON.parse(localStorage.getItem(key))||{}}catch{}
const all=['pancakes','pesto','berries','drinks','bowl','chicken','pasta','cake','salad','salmon','toast','penne'];
const rById=id=>recipes.find(r=>r.id===id);
const books=[
 {id:'bowls',name:'Bright Bowls',en:'Colorful lunches and quick toasts',fr:'Déjeuners colorés et tartines express',price:690},
 {id:'sweet',name:'Sweet Spot',en:'Pancakes, desserts and fresh drinks',fr:'Pancakes, desserts et boissons fraîches',price:790},
 {id:'supper',name:'Supper Club',en:'Simple suppers to share',fr:'Dîners maison à partager',price:890}];
const bookById=id=>books.find(b=>b.id===id);
let lang=['fr','en'].includes(params.get('lang'))?params.get('lang'):saved.lang==='fr'?'fr':'en';
const t=(en,fr)=>lang==='en'?en:fr;
const money=n=>new Intl.NumberFormat(t('en-US','fr-FR'),{style:'currency',currency:'USD'}).format(n/100);
const readSet=(name,valid)=>new Set((Array.isArray(saved[name])?saved[name]:[]).filter(valid));
const fav=readSet('fav',rById),owned=readSet('owned',bookById),bag=readSet('bag',id=>bookById(id)&&!owned.has(id));
const validServ=n=>Number.isInteger(n)&&n>=1&&n<=12;
const plan=Array.from({length:7},(_,i)=>saved.plan?.[i]).map(p=>p&&rById(p.id)&&validServ(p.n)?{id:p.id,n:p.n}:null);
const checked=readSet('checked',c=>typeof c==='string');
const catLabels=()=>({all:t('All recipes','Tout'),breakfast:t('Breakfast','Petit déj'),lunch:t('Lunch','Déjeuner'),dinner:t('Dinner','Dîner'),desserts:t('Desserts','Desserts'),drinks:t('Drinks','Boissons')});
const days=()=>t(['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'],['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi','Dimanche']);
let filter='all',expanded=false,timer,day=0,recipeId='',n=2,step=0,historyPanels=[];
const say=s=>{clearTimeout(timer);const el=$('#status');el.textContent=s;el.hidden=false;timer=setTimeout(()=>el.hidden=true,2100)};
function save(){
 try{localStorage.setItem(key,JSON.stringify({lang,plan,checked:[...checked],fav:[...fav],owned:[...owned],bag:[...bag]}))}
 catch{say(t('Storage unavailable. Changes last until you close the page.','Stockage indisponible. Modifications temporaires.'))}
}
const btn=(act,html,cls='',v='',a='',props='')=>`<button type="button" data-do="${act}" data-v="${v}" class="${cls}" ${a?'aria-label="'+a+'"':''} ${props}>${html}</button>`;
const iconBtn=(act,icon,a,v='',cls='')=>btn(act,ic(icon),'icon '+cls,v,a);
const cta=(act,title,v='',icon='arrow',cls='')=>btn(act,title+(icon?ic(icon):''),'btn '+cls,v);
const brand=()=>btn('home','<img src="img/logo.svg" alt="MaxRecipes">','brand','',t('MaxRecipes home','Accueil MaxRecipes'));
const label=id=>rById(id)[lang].name;
function updateMarks(){
 $$('.counter').forEach(el=>{el.hidden=!bag.size;el.textContent=bag.size});
 $$('.dot').forEach(el=>el.hidden=!fav.size);
 $$('[data-do="fav"]').forEach(el=>el.setAttribute('aria-pressed',String(fav.has(el.dataset.v))))
}
function header(){
 document.documentElement.lang=lang;
 document.title='MaxRecipes · '+t('Fresh Club recipes & cookbooks','Recettes et livres Fresh Club');
 $('#top').innerHTML=`<a class="skip" href="#main">${t('Skip to content','Aller au contenu')}</a>
 <div class="wrap head">${iconBtn('menu','menu','Menu') }${brand()}
 <nav>${btn('browse',t('Recipes','Recettes')+ic('down'))}${btn('plan',t('Meal plans','Menu de la semaine'))}${btn('shelf',t('Ebooks','Livres'))}</nav>
 <div class="actions">${btn('search',ic('search')+'<span>'+t('Find a recipe…','Rechercher…')+'</span>','finder','',t('Search recipes','Rechercher'))}
 ${btn('saved',ic('heart')+'<i class="dot"></i>','icon saved','',t('Favorites','Favoris'))}
 ${btn('bag',ic('bag')+'<i class="counter"></i>','icon','',t('My bag','Panier'))}
 ${btn('lang',t('FR','EN'),'lang','',t('Passer au français','Switch to English'))}</div></div>`;
 $('footer').innerHTML=`<div class="wrap"><div class="foot">${brand()}<div>${btn('plan',t('Meal planner','Mon planning'))}${btn('library',t('My library','Ma bibliothèque'))}<a href="charte.pdf" target="_blank" rel="noopener">${t('Brand guide (FR)','Charte graphique')} ↗</a><a href="Sources.txt" target="_blank" rel="noopener">${t('Credits','Crédits')} ↗</a></div></div>
 <div class="fine">${t('A local demo by Yassine Hilali. Sample pricing. No real payments.','Démo locale de Yassine Hilali. Prix fictifs. Aucun paiement réel.')}</div></div>`
}
const cover=k=>`<div class="hardback">${photo(k,bookById(k).name)}</div>`;
const favorite=id=>btn('fav',ic('save'),'icon fav',id,t('Save recipe','Enregistrer')+' · '+label(id),'aria-pressed="'+fav.has(id)+'"');
const card=id=>{
 const r=rById(id);
 return `<article class="card"><div class="food">${photo(id,label(id))}</div><div class="meta">${ic('clock')}${r.mins} min<b></b>${catLabels()[r.category]}</div>
 <h3>${btn('recipe',label(id),'stretch',id)}</h3>${favorite(id)}</article>`
};
const gem=`<svg class="rays" viewBox="0 0 80 70" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"><path d="m8 42 26 7m-7-35 23 21M63 5l3 20"/></svg>`;
function render(){
 header();
 $('#main').innerHTML=`<div class="wrap"><section class="duo">
 <div class="sunny"><div class="plate">${photo('bowl',label('bowl'))}</div>
 <div class="copy"><span class="kicker">${ic('sun')} ${t('Quick lunches','Déjeuners express')}</span>
 <h1>${t('Good food.<br>Fast.','Bon, frais.<br>Et vite fait.')}</h1>
 <p>${t('Fresh, colorful bowls you can put together in 20 minutes.','Des bols colorés à préparer en 20 minutes pour la pause déjeuner.')}</p>
 ${cta('recipe',t('Get the recipe','Voir la recette'),'bowl','up')}</div>
 <div class="splash" style="clip-path:polygon(${burst})"><b>20</b>min</div>${gem}</div>
 <button class="pick" data-do="book" data-v="sweet"><span class="kicker">${ic('sparkle')} ${t('Ebook of the week','Le livre de la semaine')}</span>${cover('sweet')}
 <span class="sticker">${t('So<br>sweet!','Tout<br>doux !')}</span><span class="end">Sweet Spot<span>${ic('up')}</span></span></button></section>
 <section id="recipes" tabindex="-1"></section>
 <section class="planner"><div><span class="kicker">${ic('calendar')} ${t('Meal planner','Menu de la semaine')}</span>
 <h2>${t('A week on a plate.','La semaine à table.')}</h2>
 <p>${t('Pick a dish for each day, set your servings and get one shopping list.','Choisissez un plat par jour et le nombre de portions. On prépare votre liste de courses.')}</p>
 ${cta('plan',t('Plan my meals','Planifier mes repas'),'','up')}</div>
 <div class="snapshots">${['salad','toast','pasta'].map((id,i)=>`<div>${photo(id,label(id))}<span>${days()[i]}</span></div>`).join('')}</div></section>
 <section id="books" tabindex="-1"><div class="title"><h2>${t('Fresh Club ebooks','Les livres Fresh Club')}</h2>${btn('library',ic('book')+t('My library','Ma bibliothèque'),'more')}</div>
 <div class="books">${books.map(k=>`<button data-do="book" data-v="${k.id}" class="bookcard"><div class="stage ${k.id}">${cover(k.id)}</div>
 <span class="end">${k.name}${ic('up')}</span><span>${k[lang]}</span><strong>${owned.has(k.id)?t('In your library','Dans la bibliothèque'):money(k.price)}</strong></button>`).join('')}</div></section></div>`;
 listing();updateMarks()
}
function listing(){
 const list=all.filter(id=>filter==='all'||rById(id).category===filter);
 const full=filter!=='all'||expanded;
 $('#recipes').innerHTML=`<div class="title"><h2>${t('What’s cooking?','On cuisine quoi ?')}</h2>
 ${btn('expand',(!full?t('View all recipes','Tout afficher'):t('Show picks','La sélection'))+ic(!full?'arrow':'prev'),'more')}</div>
 <div class="pills">${Object.entries(catLabels()).map(([k,name],i)=>btn('filter',ic(['grid','sun','leaf','fork','heart','sparkle'][i])+name,'chip',k,'','aria-pressed="'+(filter===k)+'"')).join('')}</div>
 <div class="grid">${(full?list:list.slice(0,4)).map(card).join('')}</div>`;
}
function go(id){
 if(sheet.open)sheet.close();
 if(id==='home'){filter='all';expanded=false;listing();window.scrollTo(0,0);return}
 if(id==='recipes'){filter='all';expanded=true;listing()}
 const section=$('#'+id);section.focus({preventScroll:true});section.scrollIntoView({block:'start'})
}
function panel(cls,title,body,big=false){
 sheet.className=cls+(big?' wide':'');
 sheet.innerHTML=`<div class="phead">${historyPanels.length>1?iconBtn('back','prev',t('Back','Retour')):''}<h2 id="sheet-title" tabindex="-1">${title}</h2>${iconBtn('close','close',t('Close','Fermer'))}</div><div class="body">${body}</div>`;
 if(!sheet.open)sheet.showModal();
 sheet.scrollTop=0;$('#sheet-title').focus({preventScroll:true})
}
function openPane(fn,reset=false){
 if(reset||!sheet.open)historyPanels=[];
 historyPanels.push(fn);fn()
}
function back(){historyPanels.pop();const fn=historyPanels.at(-1);if(fn)fn();else sheet.close()}
function empty(s,act,text){return `<div class="empty">${tomato}<h3>${s}</h3>${cta(act,text)}</div>`}
function menu(){
 panel('menu','MaxRecipes',`<div class="items">${[['browse','fork',t('Recipes','Recettes')],['plan','calendar',t('Meal planner','Menu de la semaine')],['shelf','book',t('Ebooks','Livres')],['saved','heart',t('Favorites','Favoris')],['library','download',t('My library','Ma bibliothèque')],['bag','bag',t('My bag','Panier')],['lang','sparkle',t('Français','English')]].map(([a,i,s])=>btn(a,ic(i)+s+ic('arrow'))).join('')}</div>`)
}
const row=(id,act='recipe')=>btn(act,photo(id)+'<span>'+label(id)+'<small>'+catLabels()[rById(id).category]+' · '+rById(id).mins+' min</small></span>'+ic('up'),'row',id);
function favorites(){
 panel('favorites',t('Saved recipes','Recettes favorites'),fav.size?[...fav].map(id=>'<div class="hrow">'+row(id)+favorite(id)+'</div>').join(''):empty(t('Save a recipe to find it here.','Enregistrez une recette pour la retrouver ici.'),'browse',t('All recipes','Toutes les recettes')))
}
const norm=x=>x.toLowerCase().replaceAll('œ','oe').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function search(term=''){
 panel('find',t('Find a recipe','Trouver une recette'),`<div class="input">${ic('search')}<input id="search" type="search" maxlength="70" autocomplete="off" aria-label="${t('Recipe or ingredient','Recette ou ingrédient')}" placeholder="${t('Try salmon, pesto, chocolate…','Saumon, pesto, chocolat…')}"></div><div id="found"></div>`);
 const input=$('#search');input.value=term;input.focus();
 const show=()=>{
  const q=norm(input.value).trim().split(/\s+/);
  const res=all.filter(k=>{const item=rById(k),txt=norm(['en','fr'].map(l=>item[l].name+' '+item[l].ingredients.map(a=>a[2]).join(' ')).join(' '));return q.every(z=>txt.includes(z))});
  $('#found').innerHTML=res.map(id=>row(id)).join('')||'<p>'+t('No matches. Try another ingredient.','Aucun résultat. Essayez un autre ingrédient.')+'</p>';
  const value=input.value;historyPanels[historyPanels.length-1]=()=>search(value)
 };
 input.oninput=show;input.onkeydown=e=>{if(e.key==='Enter')$('#found button')?.click()};show()
}


const qty=x=>Number(x.toFixed(2)).toLocaleString(lang);
function ingredients(r,count){
 return r[lang].ingredients.map(([value,unit,name])=>[value*count/r.servings,unit,name])
}
const counter=(count,id='')=>`<div class="counterbox">${btn(id?'smaller':'minus',ic('minus'),'',id,t('Fewer servings','Réduire les portions'),count===1?'disabled':'')}<output>${count}</output>${btn(id?'larger':'plus',ic('plus'),'',id,t('More servings','Augmenter les portions'),count===12?'disabled':'')}</div>`;
const portions=()=>n===1?t('Serving','Portion'):t('Servings','Portions');
const portionList=()=>`<div class="subhead"><h3>${t('Ingredients','Ingrédients')}</h3><span>${portions()}</span>${counter(n)}</div>
 <ul class="ingredient">${ingredients(rById(recipeId),n).map(([value,unit,name])=>`<li><span>${name}</span><b>${qty(value)} ${unit}</b></li>`).join('')}</ul>`;
function detail(id,count){
 const r=rById(id),d=r[lang];recipeId=id;n=count;
 panel('recipe',catLabels()[r.category],`<div class="recipebody">
 <div><div class="feature">${photo(id,d.name)}${favorite(id)}</div>
 <h3 class="big">${d.name}</h3><div class="meta">${ic('clock')}${r.mins} min<b></b>${ic('bars')}${r.level==='easy'?t('Easy','Facile'):t('Medium','Intermédiaire')}</div><p>${d.desc}</p>
 <div class="actions2">${cta('start',t('Start cooking','Cuisiner'),'','play')}${btn('schedule',ic('calendar')+t('Add to plan','Planifier'),'outline')}</div>
 </div><div id="portions">${portionList()}</div></div>
 <div class="method"><h3>${t('Method','Préparation')}</h3><ol>${d.steps.map(s=>'<li>'+s+'</li>').join('')}</ol>
 <p class="tip">${ic('sparkle')} ${d.tip}</p>${btn('book',ic('book')+t('Explore the ebook','Découvrir le livre')+' · '+bookById(r.book).name+ic('arrow'),'more',r.book)}</div>`,true)
}
function launchRecipe(id,count){
 const r=rById(id);if(!r)return;
 const servings=validServ(count)?count:r.servings;
 openPane(()=>detail(id,servings))
}
function cook(){
 const d=rById(recipeId)[lang],len=d.steps.length;
 panel('cook',t('Cooking mode','En cuisine'),`<div class="feature">${photo(recipeId)}</div><h3>${d.name}</h3>
 <div class="segments">${d.steps.map((s,i)=>'<i class="'+(i<=step?'current':'')+'"></i>').join('')}</div>
 <small>${t('Step','Étape')} ${step+1} / ${len}</small><p>${d.steps[step]}</p><div class="actions2">
 ${btn('previous',ic('prev'),'outline','',t('Previous step','Étape précédente'),step?'':'disabled')}
 ${step===len-1?cta('finish',t('Finish','Terminer'),'','check'):cta('next',t('Next step','Étape suivante'))}</div>`)
}
function schedule(){
 panel('schedule',t('Add to my week','Ajouter à ma semaine'),`<h3>${label(recipeId)} · ${n} ${portions().toLowerCase()}</h3><p>${t('Choose an empty day or replace an existing dish.','Choisissez un jour libre ou remplacez un plat prévu.')}</p>
 ${days().map((d,i)=>btn('assign','<span>'+d+'<small>'+(plan[i]?t('Replace ','Remplacer ')+label(plan[i].id):t('Available','Libre'))+'</small></span>'+ic('plus'),'row',i)).join('')}`)
}
function planner(){
 panel('plan',t('My meal plan','Mon menu'),`<p>${t('One dish per day. Change portions to update your shopping list.','Un plat par jour. Modifiez les portions pour ajuster votre liste de courses.')}</p>
 ${days().map((d,i)=>{
 const item=plan[i];
 return `<div class="slot"><div class="slotname">${d}</div>${item?`<div class="hrow">${btn('planned',photo(item.id)+'<span>'+label(item.id)+'</span>','row',i)}${counter(item.n,String(i))}${iconBtn('remove','trash',t('Remove','Retirer')+' · '+d,i)}</div>`:btn('pick',ic('plus')+t('Choose a recipe','Choisir une recette'),'addday',i)}</div>`
 }).join('')}
 <div class="bottom">${plan.some(Boolean)?cta('list',t('Shopping list','Liste de courses'),'','list'):cta('sample',t('Try a sample week','Essayer un menu sur 7 jours'))}</div>`)
}
function picker(){
 panel('picker',days()[day],all.map(id=>row(id,'choose')).join(''))
}
function grocery(){
 const dict=new Map();
 for(const item of plan.filter(Boolean)){
  const r=rById(item.id);
  ingredients(r,item.n).forEach(([v,u,s],i)=>{
   const k=r.en.ingredients[i][2].toLowerCase()+'|'+u;
   if(dict.has(k))dict.get(k).v+=v;else dict.set(k,{k,v,u,s})
  })
 }
 return [...dict.values()].sort((a,b)=>a.s.localeCompare(b.s,lang))
}
function checklist(){
 const list=grocery();
 panel('list',t('Shopping list','Liste de courses'),`<div class="subhead"><span id="left" aria-live="polite"></span>${btn('reset',t('Uncheck all','Tout décocher'),'more')}</div>
 ${list.map(({k,v,u,s},i)=>`<label class="check"><input type="checkbox" value="${i}" ${checked.has(k)?'checked':''}><span>${s}</span><b>${qty(v)} ${u}</b></label>`).join('')}<div class="bottom">${cta('export',t('Download list','Télécharger la liste'),'','download')}</div>`);
 const update=()=>{const left=list.filter(({k})=>!checked.has(k)).length;$('#left').textContent=left+' '+t(left===1?'item left':'items left','à acheter')};
 update();$$('.check input').forEach((el,i)=>el.onchange=()=>{if(el.checked)checked.add(list[i].k);else checked.delete(list[i].k);save();update()})
}
function exportList(){
 const txt=['MaxRecipes · '+t('Shopping list','Liste de courses'),'',...grocery().map(({k,v,u,s})=>(checked.has(k)?'[x] ':'[ ] ')+s+'  '+qty(v)+' '+u),'',...plan.map((x,i)=>x?days()[i]+' · '+label(x.id)+' × '+x.n:'').filter(Boolean)].join('\n');
 const url=URL.createObjectURL(new Blob(['\ufeff'+txt],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.download='MaxRecipes-'+lang+'.txt';a.href=url;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000)
}
function changePlan(){checked.clear();save()}
const readBook=k=>`<div class="downloads"><a class="btn" href="ebooks/${k.id}.pdf" target="_blank" rel="noopener">${t('Read PDF','Lire le PDF')} ${ic('book')}</a><a class="outline" href="ebooks/${k.id}.pdf" download="MaxRecipes - ${k.name}.pdf">${t('Download','Télécharger')} ${ic('download')}</a></div>`;
function preview(id){
 const k=bookById(id);
 panel('bookview',k.name,`<div class="stage ${id}">${cover(id)}</div><h3>${k[lang]}</h3><p>${t('10 pages · 4 recipes · French & English · PDF','10 pages · 4 recettes · Français et anglais · PDF')}</p>
 ${owned.has(id)?readBook(k):bag.has(id)?cta('bag',t('View bag','Voir le panier'),'','bag'):cta('add',t('Add to bag','Ajouter au panier')+' · '+money(k.price),id,'bag')}
 <h4>${t('Preview the recipes','Feuilleter les recettes')}</h4>${recipes.filter(r=>r.book===id).map(r=>row(r.id)).join('')}`)
}
const demo=()=>`<p class="note">${t('Demo checkout. No payment or personal information is needed. Your ebooks will be saved in this browser.','Commande fictive, sans paiement ni données personnelles. Retrouvez vos livres dans ce navigateur.')}</p>`;
function basket(review=false){
 const list=[...bag].map(bookById);
 const total=list.reduce((s,k)=>s+k.price,0);
 panel('bagview',review?t('Review order','Récapitulatif'):t('My bag','Mon panier'),!list.length?
 empty(t('Your bag is empty','Votre panier est vide'),'shelf',t('Browse ebooks','Voir les livres'))+btn('library',t('My library','Ma bibliothèque'),'more'):
 demo()+list.map(k=>`<div class="hrow">${btn('book',photo(k.id)+'<span>'+k.name+'<small>PDF · EN + FR</small></span>','row',k.id)}<b>${money(k.price)}</b>${review?'':iconBtn('delete','trash',t('Remove','Retirer')+' '+k.name,k.id)}</div>`).join('')+
 `<div class="subhead"><h3>Total</h3><h3>${money(total)}</h3></div>${review?cta('order',t('Complete demo order','Valider la simulation'),'','check'):cta('checkout',t('Review order','Vérifier ma commande'))}${btn('shelf',t('Browse ebooks','Voir les livres'),'more')}`)
}
function library(done=false){
 panel('library',t('My library','Ma bibliothèque'),(done?'<p class="note">'+t('Demo complete. Your books are ready. No payment was made.','Simulation terminée. Vos livres sont prêts. Aucun paiement effectué.')+'</p>':'')+
 (owned.size?[...owned].reverse().map(id=>`<div class="edition">${photo(id)}<div><h3>${bookById(id).name}</h3>${readBook(bookById(id))}</div></div>`).join(''):empty(t('Your ebooks will appear here.','Vos livres apparaîtront ici.'),'shelf',t('Browse ebooks','Voir les livres'))))
}


function refresh(fn,button){
 const y=sheet.scrollTop;fn();sheet.scrollTop=y;
 sheet.querySelector('[data-do="'+button.dataset.do+'"][data-v="'+button.dataset.v+'"]')?.focus({preventScroll:true})
}
document.addEventListener('click',e=>{
 if(e.target===sheet){
  const a=sheet.getBoundingClientRect();
  if(e.clientX<a.left||e.clientX>a.right||e.clientY<a.top||e.clientY>a.bottom)sheet.close();return
 }
 const button=e.target.closest('[data-do]');if(!button)return;
 const {do:act,v}=button.dataset;
 switch(act){
 case 'close':sheet.close();break;
 case 'back':back();break;
 case 'menu':openPane(menu);break;
 case 'home':go('home');break;
 case 'browse':go('recipes');break;
 case 'shelf':go('books');break;
 case 'lang':
  if(sheet.open)sheet.close();
  lang=t('fr','en');save();render();
  break;
 case 'expand':expanded=filter==='all'&&!expanded;filter='all';listing();$('[data-do=expand]').focus({preventScroll:true});break;
 case 'filter':filter=v;expanded=true;listing();$('.chip[aria-pressed=true]').focus({preventScroll:true});break;
 case 'search':openPane(()=>search());break;
 case 'fav':
  if(fav.has(v))fav.delete(v);else fav.add(v);
  save();updateMarks();
  if(!sheet.open)say(fav.has(v)?t('Saved to favorites','Recette enregistrée'):t('Removed from favorites','Retirée des favoris'));
  else if(sheet.classList.contains('favorites'))refresh(favorites,button);
  break;
 case 'saved':openPane(favorites);break;
 case 'recipe':launchRecipe(v);break;
 case 'minus':case 'plus':{
   const newN=n+(act==='minus'?-1:1);if(!validServ(newN))break;
   n=newN;const id=recipeId,size=n;
   historyPanels[historyPanels.length-1]=()=>detail(id,size);
   $('#portions').innerHTML=portionList();
   $('#portions [data-do='+act+']').focus({preventScroll:true});break
 }
 case 'start':step=0;openPane(cook);break;
 case 'previous':case 'next':step+=act==='previous'?-1:1;cook();break;
 case 'finish':back();break;
 case 'schedule':openPane(schedule);break;
 case 'assign':plan[+v]={id:recipeId,n};changePlan();openPane(planner,true);break;
 case 'plan':openPane(planner);break;
 case 'pick':day=+v;openPane(picker);break;
 case 'choose':plan[day]={id:v,n:rById(v).servings};changePlan();back();break;
 case 'planned':launchRecipe(plan[+v].id,plan[+v].n);break;
 case 'remove':plan[+v]=null;changePlan();refresh(planner,button);break;
 case 'smaller':case 'larger':
   plan[+v].n+=act==='smaller'?-1:1;changePlan();refresh(planner,button);break;
 case 'sample':
   ['bowl','chicken','pesto','salmon','pasta','toast','pancakes'].forEach((id,i)=>plan[i]={id,n:rById(id).servings});changePlan();planner();break;
 case 'list':openPane(checklist);break;
 case 'reset':checked.clear();save();checklist();break;
 case 'export':exportList();break;
 case 'book':openPane(()=>preview(v));break;
 case 'library':openPane(()=>library());break;
 case 'bag':openPane(()=>basket(),true);break;
 case 'add':bag.add(v);save();updateMarks();openPane(()=>basket(),true);break;
 case 'delete':bag.delete(v);save();updateMarks();refresh(()=>basket(),button);break;
 case 'checkout':openPane(()=>basket(true));break;
 case 'order':for(const id of bag)owned.add(id);bag.clear();save();render();openPane(()=>library(true),true);break
 }
});
render();
if(rById(params.get('recipe')))launchRecipe(params.get('recipe'),Number(params.get('servings')));
else if(bookById(params.get('book')))openPane(()=>preview(params.get('book')));

