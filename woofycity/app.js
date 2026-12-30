'use strict';
const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)];
const escapeHTML=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const params=new URLSearchParams(location.search);
const storeKey='wc.shop.v1';
let saved={};
try{saved=JSON.parse(localStorage.getItem(storeKey))||{}}catch{}
let en=(params.get('lang')||saved.lang)==='en';
const t=(fr,eng)=>en?eng:fr, nameOf=p=>p.names[+en],species=id=>pets[id][+en], catname=k=>categories[k][1+Number(en)];
const money=v=>v+' DH';
let wishes=new Set((Array.isArray(saved.wishes)?saved.wishes:[]).filter(k=>items.has(k)));
let cart=(Array.isArray(saved.cart)?saved.cart:[]).filter(r=>r&&items.has(r.id)&&Number.isInteger(r.n)&&r.n>=1&&r.n<=20&&(items.get(r.id).sized?sizedOptions.includes(r.size):r.size===''));
let pet=['dog','cat'].includes(params.get('pet'))?params.get('pet'):'all';
let shopping=location.hash==='#shop',category='all',sort='default',query='',slide=pet==='cat'?1:0,detail=null;
const sheet=$('#sheet'),main=$('#main');
let toastId;
function toast(msg){
 const box=$('#toast');box.textContent=msg;box.hidden=false;clearTimeout(toastId);toastId=setTimeout(()=>box.hidden=true,2300)
}
function save(){try{localStorage.setItem(storeKey,JSON.stringify({wishes:[...wishes],cart,lang:t('fr','en')}))}catch{toast(t('Sauvegarde indisponible dans ce navigateur.','Browser storage unavailable.'))}}
function b(action,inner,cls='',value='',title='',more=''){
 return `<button type="button" data-act="${action}" data-v="${escapeHTML(value)}" class="${cls}" ${title?'aria-label="'+escapeHTML(title)+'"':''} ${more}>${inner}</button>`
}
const image=(file,alt='',cls='',eager=false)=>`<img src="img/${file}.webp" alt="${escapeHTML(alt)}" class="${cls}" loading="${eager?'eager':'lazy'}" draggable="false">`;
const cta=(id,title,value='',cls='')=>b(id,title+ico('next'),'cta '+cls,value);
const chip=(action,value,title,on)=>b(action,title,'chip',value,'','aria-pressed="'+on+'"');
const logo=()=>b('home','<img src="img/logo.png" alt=""><span>Woofy <em>City</em></span>','brand','',t('Woofy City, accueil','Woofy City home'));
function badges(){
 $$('.bag-count').forEach(el=>el.textContent=cart.reduce((n,r)=>n+r.n,0));
 $$('.fav-dot').forEach(el=>el.hidden=!wishes.size);
 $$('[data-act="love"]').forEach(el=>el.setAttribute('aria-pressed',String(wishes.has(el.dataset.v))))
}
function header(){
 document.documentElement.lang=t('fr','en');
 document.title='Woofy City · '+t('Boutique pour chiens et chats','Shop for dogs and cats');
 $('#top').innerHTML=`<a href="#main" class="skip">${t('Aller au contenu','Skip to content')}</a>
 <div class="notice"><div class="wrap"><span>${ico('truck')}${t('Livraison offerte dès 399 DH partout au Maroc','Free delivery across Morocco from 399 DH')} ${ico('heart')}</span>
 ${b('lang',t('EN','FR'),'language','',t('Switch to English','Passer au français'))}</div></div>
 <div class="navrow wrap">${b('menu',ico('menu'),'burger icon','','Menu')}${logo()}
 <nav>${b('shop',t('Boutique','Shop'))}${b('pet',species('dog'),'','dog')}${b('pet',species('cat'),'','cat')}${b('match',ico('magic')+'Woofy Match','matchtext')}</nav>
 <div class="tools">${b('search',ico('search')+'<span>'+t('Rechercher…','Search…')+'</span>','search','',t('Rechercher','Search'))}
 ${b('wish',ico('heart')+'<i class="fav-dot"></i>','icon','',t('Favoris','Wishlist'))}
 ${b('cart',ico('bag')+'<strong class="bag-count"></strong>','icon','',t('Mon panier','My cart'))}</div></div>`;
 $('footer').innerHTML=`<div class="wrap foot">${logo()}<div>${b('shop',t('Boutique','Shop'))}${b('match','Woofy Match')}${b('help',t('Livraison et aide','Delivery & help'))}</div>
 <div><a href="charte.pdf" target="_blank" rel="noopener">${t('Charte graphique','Brand guide (FR)')} ↗</a><a href="Sources.txt" target="_blank" rel="noopener">${t('Crédits photos','Photo credits')} ↗</a></div></div>
 <div class="wrap fine">${t('Maquette de Yassine Hilali. Prix et livraison fictifs. Aucune commande réelle.','Demo by Yassine Hilali. Sample prices and delivery terms. No real orders.')}</div>`;
 badges()
}
const burst=Array.from({length:32},(_,i)=>[50+(i%2?43:50)*Math.cos(i*Math.PI/16),50+(i%2?43:50)*Math.sin(i*Math.PI/16)]).map(([x,y])=>x+'% '+y+'%').join(',');
const line='<svg viewBox="0 0 390 30" preserveAspectRatio="none" class="scribble" aria-hidden="true"><path d="M6 24Q145 -2 383 12M78 26Q210 9 315 20" stroke="currentColor" stroke-width="7" fill="none" stroke-linecap="round"/></svg>';
const sprigs='<svg viewBox="0 0 95 92" class="sprigs" aria-hidden="true"><path d="m20 74-15-7m43-12L19 22m54 21L61 8" stroke="currentColor" stroke-width="9" fill="none" stroke-linecap="round"/></svg>';
function hero(){
 const slides=[
  ['ball-dog',t('La collection jeu','The play collection'),t('À vos marques,','On your marks,'),t('prêts, jouez !','get set, play!'),t('Des balles à rapporter, des cordes à tirer et des peluches à câliner pour vos compagnons.','Tennis balls to chase, ropes to tug and soft toys to snuggle up with after playtime.'),'cat',t('Découvrir les jouets','Explore toys'),'toys',t('Un labrador attrape une balle bleue.','Labrador catching a blue tennis ball.')],
  ['cat-hero',t('Le coin repas','Mealtime'),t('De l’eau fraîche','A fresh sip,'),t('à volonté.','every time.'),t('Un filet d’eau à portée de moustaches. Découvrez la fontaine PETKIT EverSweet Solo 2.','Give curious cats a little running water with the PETKIT EverSweet Solo 2 fountain.'),'detail',t('Voir la fontaine','See the fountain'),'water',t('Un chat boit à la fontaine.','Cat drinking at a fountain.')],
  ['dog-hero',t('La collection balade','The walk collection'),t('On va faire','Did someone'),t('un tour ?','say walkies?'),t('Harnais colorés, colliers et laisses pour explorer le quartier à deux.','Colourful harnesses, collars and leads for your next neighbourhood adventure.'),'cat',t('Préparer la balade','Shop walking gear'),'walk',t('Chien portant le harnais Pop.','Dog wearing the Pop harness.')]
 ];
 const [file,label,first,last,actionText,act,ctaText,v,alt]=slides[slide];
 return `<div class="scene scene-${slide}"><div class="cloud"></div>${image(file,alt,'animal',true)}${sprigs}${ico('star','s1')}${ico('star','s2')}
 ${slide===0?b('cat',`<span style="clip-path:polygon(${burst})">${t('Jusqu’à','Up to')}<strong>−25%</strong>${t('sur les jouets','on toys')}</span>`,'deal','toys'):''}
 <div class="copy"><div class="eyebrow">${ico('paw')} ${label}</div>
 <h1>${first}<br><em>${last}${line}</em></h1><p>${actionText}</p>${cta(act,ctaText,v)}</div></div>
 <div class="controls">${b('slide',ico('prev'),'step',(slide+2)%3,t('Précédent','Previous'))}${slides.map((s,i)=>b('slide','<i></i>','dot',i,s[1],'aria-pressed="'+(i===slide)+'"')).join('')}${b('slide',ico('next'),'step',(slide+1)%3,t('Suivant','Next'))}</div>`
}
function categoriesBar(){
 return '<nav class="cats" aria-label="'+t('Rayons','Categories')+'">'+Object.entries(categories).map(([k,v])=>b('cat',ico(v[0])+catname(k),'cat '+k,k,'','aria-pressed="'+(k===category)+'"')).join('')+'</nav>'
}
const petTabs=()=>'<div class="tabs">'+Object.keys(pets).map(k=>chip('tab',k,species(k),pet===k)).join('')+'</div>';
function love(p){
 return b('love',ico('heart'),'icon love',p.id,t('Favori','Favourite')+' · '+nameOf(p),'aria-pressed="'+wishes.has(p.id)+'"')
}
function price(p){
 return `<span class="price">${p.old?'<s>'+money(p.old)+'</s> ':''}${money(p.price)}</span>`
}
const thumb=(p,extra='')=>`<div class="pic ${extra}" style="--wash:${p.bg}">${image(p.pics[0],'','p-'+p.id,true)}</div>`;
function product(p){
 const tag=p.old?'−'+Math.round(100-100*p.price/p.old)+'%':p.option==='new'?t('Nouveau','New'):Number(p.option)?t('Lot de ','Pack of ')+p.option:'';
 return `<article class="product" data-id="${p.id}">
 ${thumb(p)}${tag?'<span class="tag '+(p.old?'sale':'')+'">'+tag+'</span>':''}
 <div class="caption"><small>${p.brand}</small><h3>${b('detail',nameOf(p),'open',p.id)}</h3>${price(p)}</div>
 ${love(p)}${b(p.sized?'detail':'quick',ico('plus'),'icon quick',p.id,(p.sized?t('Choisir la taille','Choose size'):t('Ajouter','Add'))+' · '+nameOf(p))}
 </article>`
}
function home(){
 return `<section id="hero" class="hero" aria-label="${t('Collections','Collections')}">${hero()}</section>${categoriesBar()}
 <section id="featured"><div class="heading"><h2>${t('Les chouchous','Our favourites')} ${ico('paw')}</h2>${petTabs()}${b(pet==='all'?'shop':'pet',t('Voir tout','View all')+ico('next'),'more',pet)}</div>
 <div class="grid">${catalogue.filter(p=>suited(p,pet)).slice(0,4).map(product).join('')}</div></section>
 <section class="matchbanner">
 <div class="copy"><span class="eyebrow">${ico('magic')} Woofy Match</span><h2>${t('Un kit à sa patte.','A kit with their name on it.')}</h2><p>${t('Indiquez ses habitudes et votre budget. On prépare sa sélection et une carte à garder.','Tell us what they love and set a budget. Get a personalised kit and a keepsake card.')}</p>${cta('match',t('Composer mon kit','Build a kit'))}</div>
 <div class="photo">${image('l3',t('Un chien bouclé et sa tasse en peluche','A curly puppy resting on a plush teacup'))}</div></section>
 <div class="features">
 ${b('detail',image('cat-hero')+'<span>'+t('De l’eau fraîche à volonté','A fresh sip, every time')+'<small>'+t('Voir la fontaine','See the fountain')+ico('next')+'</small></span>','feature mint','water')}
 ${b('cat',image('groomdog')+'<span>'+t('Des poils tout doux','Soft paws & coats')+'<small>'+t('Voir les soins','Explore grooming')+ico('next')+'</small></span>','feature lilac','care')}
 </div>`
}
const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
function matches(term){
 return catalogue.filter(p=>{
  const desc=normalize([...p.names,p.brand,...categories[p.cat],...(p.pet==='both'?['chat','chien','cat','dog']:pets[p.pet])].join(' '));
  return normalize(term).split(/\s+/).every(x=>desc.includes(x))
 })
}
function results(){
 let list=matches(query).filter(p=>suited(p,pet)&&(category==='all'||(category==='sale'?p.old:p.cat===category)));
 if(sort!=='default')list.sort((a,b)=>(sort==='asc'?1:-1)*(a.price-b.price));
 return list
}
function catalog(){
 const list=results(),title=query?('« '+escapeHTML(query)+' »'):category!=='all'?catname(category):t('La boutique','The shop');
 return `<section class="catalog"><div class="crumb">${b('home',ico('prev')+t('Accueil','Home'))}</div>
 <div class="title-row"><h1>${title}</h1><span>${list.length} ${list.length===1?t('produit','product'):t('produits','products')}</span></div>
 ${categoriesBar()}<div class="bar">${petTabs()}
 ${(query||category!=='all'||pet!=='all')?b('shop',ico('close')+t('Tout effacer','Clear all'),'clear'):''}
 <label class="sort">${ico('filter')}<select id="sort" aria-label="${t('Trier','Sort')}">${[['default',t('Sélection','Featured')],['asc',t('Prix croissant','Lowest price')],['desc',t('Prix décroissant','Highest price')]].map(([k,v])=>`<option value="${k}" ${sort===k?'selected':''}>${v}</option>`).join('')}</select></label></div>
 ${list.length?'<div class="grid">'+list.map(product).join('')+'</div>':empty('search',t('Aucun produit pour ces critères.','Nothing matches those filters.'),t('Essayez un autre mot ou retirez un filtre.','Try another keyword or clear your filters.'))}</section>`
}
function render(){
 header();main.innerHTML='<div class="wrap">'+(shopping?catalog():home())+'</div>';
}
function go(shop,which='all',group='all',term=''){
 if(sheet.open)sheet.close();
 shopping=shop;pet=which;category=group;query=term;sort='default';slide=0;
 render();window.scrollTo(0,0);main.focus({preventScroll:true})
}
function empty(icon,heading,sub){
 return `<div class="empty">${ico(icon)}<h3>${heading}</h3><p>${sub}</p>${cta('shop',t('Voir la boutique','Explore the shop'))}</div>`
}
function panel(mode,title,content,back='',large=false){
 const first=!sheet.open;
 sheet.className=(large?'wide ':'')+mode;
 sheet.innerHTML=`<div class="panelhead">${back?b(back,ico('prev'),'icon','',t('Retour','Back')):''}<h2 id="sheet-title" tabindex="-1">${title}</h2>${b('close',ico('close'),'icon','',t('Fermer','Close'))}</div><div class="panelbody">${content}</div>`;
 if(first)sheet.showModal();
 sheet.scrollTop=0;$('#sheet-title').focus({preventScroll:true})
}
function menu(){
 panel('menu','Woofy City',`<div class="menulist">${b('shop',ico('bag')+t('Toute la boutique','All products'))}${b('match',ico('magic')+'Woofy Match','matchtext')}${b('pet',ico('dog')+species('dog'),'','dog')}${b('pet',ico('cat')+species('cat'),'','cat')}${categoriesBar()}${b('help',ico('truck')+t('Livraison et aide','Delivery & help'))}</div>`)
}
function search(){
 panel('find',t('Rechercher','Search'),`<form id="lookup" class="inputline">${ico('search')}<input id="search-input" value="${escapeHTML(query)}" type="search" maxlength="55" autocomplete="off" aria-label="${t('Produit ou marque','Product or brand')}" placeholder="${t('Produit ou marque…','Product or brand…')}"><button aria-label="${t('Valider','Submit')}">${ico('next')}</button></form><div id="suggestions"></div>`);
 const input=$('#search-input');input.focus();input.select();
 function suggest(){
 const list=matches(input.value);
 $('#suggestions').innerHTML=`<h4>${input.value?t('Résultats','Results'):t('Nos idées','Popular picks')}</h4>${list.slice(0,5).map(p=>row(p)).join('')||'<p>'+t('Aucun résultat. Essayez « balle » ou « harnais ».','No results. Try “ball” or “harness”.')+'</p>'}${list.length?cta('allresults',t('Voir les résultats','See results')+' ('+list.length+')'):''}`
 }
 input.oninput=suggest;suggest();
 $('#lookup').onsubmit=e=>{e.preventDefault();go(true,'all','all',input.value.trim())}
}
function row(p,extra=''){
 return `<div class="row">${b('detail',thumb(p)+`<span><b>${nameOf(p)}</b>${price(p)}</span>`,'rowitem',p.id)}${extra}</div>`
}
function wishList(){
 panel('wish',t('Mes favoris','My favourites'),wishes.size?[...wishes].map(k=>row(items.get(k),love(items.get(k)))).join(''):empty('heart',t('Gardez vos coups de cœur','Save your favourites'),t('Touchez le cœur sur un article pour le retrouver ici.','Tap the heart on an item to save it here.')))
}

const sizeSelect=(p,size='M')=>`<select class="size" aria-label="${t('Taille','Size')} · ${nameOf(p)}">${sizedOptions.map(v=>'<option '+(size===v?'selected':'')+'>'+v+'</option>').join('')}</select>`;
function productPage(p){
 const back=sheet.open?['wish','find','cart'].find(mode=>sheet.classList.contains(mode)):'';
 detail={item:p,size:'M'};
 panel('description',catname(p.cat),`<div class="detail">
 <div class="gallery">${thumb(p,'big')}${p.pics.length>1?'<div class="photos">'+p.pics.map((file,i)=>b('picture',image(file,'','',true),'',i,t('Photo ','Image ')+(i+1),'aria-pressed="'+(i===0)+'"')).join('')+'</div>':''}</div>
 <div class="spec"><small>${p.brand}</small><h3>${nameOf(p)}</h3>${price(p)}<p>${p.details[+en]}</p>
 ${p.sized?'<div class="sizes"><strong>'+t('Taille','Size')+'</strong>'+sizedOptions.map(s=>chip('size',s,s,s==='M')).join('')+'</div>':''}
 <div class="buy">${b('add',ico('bag')+t('Ajouter au panier','Add to cart'),'cta')}${love(p)}</div>
 <span class="shipping">${ico('truck')}${t('Livraison offerte dès 399 DH','Free delivery from 399 DH')}</span></div></div>`,back==='find'?'search':back,true)
}
function put(rows){
 const draft=cart.map(r=>({...r}));
 for(const r of rows){
  const existing=draft.find(x=>x.id===r.id&&x.size===r.size);
  if(existing)existing.n+=r.n;else draft.push({...r});
  if(existing?.n>20){
   if(!sheet.open||!sheet.querySelector('.warn'))showCart();
   sheet.querySelector('.warn').textContent=t('Maximum 20 exemplaires par article et par taille.','Limit of 20 per item and size.');return
  }
 }
 cart=draft;save();badges();showCart()
}
function sum(rows){return rows.reduce((n,r)=>n+items.get(r.id).price*r.n,0)}
const shipping=sub=>sub>=399?0:35;
function totals(sub){
 const fee=shipping(sub);
 return `<div class="totals"><div>${t('Sous-total','Subtotal')}<b>${money(sub)}</b></div>
 <div>${t('Livraison','Delivery')}<b>${fee?money(fee):t('Offerte','Free')}</b></div>
 <div>Total<b>${money(sub+fee)}</b></div></div>`
}
function showCart(){
 const sub=sum(cart);
 if(!cart.length){panel('cart',t('Mon panier','My cart'),empty('bag',t('Le panier est vide','Your cart is empty'),t('Quelques idées pour lui faire plaisir ?','Looking for a little inspiration?')));return}
 const lines=cart.map(({id,size,n},i)=>{
  const p=items.get(id);
  return `<div class="cartline">${thumb(p)}<div><div class="carttitle">${b('detail',nameOf(p)+(size?' · '+size:''),'',id)}
   ${b('remove',ico('trash'),'icon',i,t('Supprimer ','Remove ')+nameOf(p))}</div>
   <div class="quantity"><div>${b('dec',ico('minus'),'',i,t('Réduire','Decrease'))}<strong>${n}</strong>${b('inc',ico('plus'),'',i,t('Augmenter','Increase'),n===20?'disabled':'')}</div>
   <b>${money(p.price*n)}</b></div></div></div>`
 }).join('');
 panel('cart',t('Mon panier','My cart'),`<div class="progress"><div>${ico('truck')}${sub>=399?t('La livraison est offerte !','Delivery is free!'):t('Encore '+money(399-sub)+' pour la livraison offerte','Just '+money(399-sub)+' to free delivery')}</div><i style="--pct:${Math.min(100,sub*100/399)}%"></i></div>${lines}
 <div class="warn" role="alert"></div>${totals(sub)}${cta('checkout',t('Voir le récapitulatif','Review order'))}${b('close',t('Continuer mes achats','Keep shopping'),'link')}`)
}
function checkout(){
 panel('checkout',t('Récapitulatif','Review order'),`<div class="note">${ico('shield')}<span>${t('Simulation uniquement. Aucun paiement, aucune livraison ni transmission de données.','Demo only. No payments, deliveries or data transfers.')}</span></div>
 ${cart.map(({id,n,size})=>`<div class="summary">${thumb(items.get(id))}<span>${n} × ${nameOf(items.get(id))} ${size}</span><b>${money(items.get(id).price*n)}</b></div>`).join('')}
 ${totals(sum(cart))}${cta('order',t('Simuler la commande','Simulate order'))}`,'cart')
}
function order(){
 const n=cart.reduce((a,r)=>a+r.n,0),sub=sum(cart);cart=[];save();badges();
 panel('receipt',t('Simulation terminée','Demo complete'),`<div class="empty">${ico('check')}<h3>${n} ${n===1?t('article','item'):t('articles','items')} · ${money(sub+shipping(sub))}</h3><p>${t('Merci d’avoir testé Woofy City ! Le panier a été vidé. Aucune commande ni aucun paiement n’a été envoyé.','Thanks for trying Woofy City! Your cart is clear. No order or payment was sent.')}</p>${cta('home',t('Retour à l’accueil','Back home'))}</div>`)
}
function help(){
 panel('help',t('Livraison et aide','Delivery & help'),`<h3>${t('Combien coûte la livraison ?','How much is delivery?')}</h3><p>${t('Dans la démo, elle coûte 35 DH partout au Maroc et devient gratuite dès 399 DH de produits.','Demo delivery is 35 DH across Morocco, free on orders of 399 DH or more.')}</p>
 <h3>${t('Puis-je passer une commande ?','Can I place an order?')}</h3><p>${t('La boutique est une démonstration. Les prix et les tailles sont fournis à titre d’exemple. Le panier et les favoris restent dans votre navigateur.','This is a demo store. Sizes and prices are examples. Your cart and favourites stay in this browser.')}</p>
 <h3>${t('Comment préparer un kit ?','How do I build a kit?')}</h3><p>${t('Choisissez votre compagnon, ses activités et votre budget. Téléchargez sa carte ou ajoutez ses articles au panier.','Select your pet, their activities and your budget. Download their card or add the items to your cart.')}</p>${cta('match','Woofy Match')}`)
}


function refresh(button){
 const {act,v}=button.dataset; render();
 document.querySelector('[data-act="'+act+'"][data-v="'+v+'"]')?.focus({preventScroll:true})
}
function changeSlide(i,focus){
 slide=i;$('#hero').innerHTML=hero();
 if(focus)$$('.controls button')[focus-1]?.focus({preventScroll:true})
}
let start;
main.addEventListener('pointerdown',e=>{start=e.target.closest('#hero')?[e.clientX,e.clientY]:null});
main.addEventListener('pointerup',e=>{
 if(!start||!$('#hero'))return;
 const x=e.clientX-start[0],y=e.clientY-start[1];start=null;
 if(Math.abs(x)>55&&Math.abs(x)>Math.abs(y)*1.6)changeSlide((slide+(x<0?1:2))%3)
});
document.addEventListener('change',e=>{if(e.target.id==='sort'){sort=e.target.value;render();$('#sort').focus({preventScroll:true})}});
document.addEventListener('click',e=>{
 if(e.target===sheet){
  const r=sheet.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)sheet.close();
  return
 }
 const btn=e.target.closest('[data-act]');if(!btn)return;
 const {act,v}=btn.dataset;
 switch(act){
 case 'home':go(false);break;
 case 'menu':menu();break;
 case 'shop':go(true);break;
 case 'pet':go(true,v);break;
 case 'tab':pet=v;if(!shopping&&pet!=='all')slide=pet==='cat'?1:0;refresh(btn);break;
 case 'cat':go(true,shopping?pet:'all',shopping&&category===v?'all':v);break;
 case 'lang':en=!en;save();refresh(btn);break;
 case 'slide':changeSlide(+v,$$('.controls button').indexOf(btn)+1);break;
 case 'search':search();break;
 case 'allresults':$('#lookup').requestSubmit();break;
 case 'cart':showCart();break;
 case 'help':help();break;
 case 'wish':wishList();break;
 case 'love':
   if(wishes.has(v))wishes.delete(v);else wishes.add(v);
   save();badges();
   if(sheet.open&&sheet.classList.contains('wish'))wishList();
   else if(!sheet.open)toast(wishes.has(v)?t('Ajouté aux favoris','Saved to favourites'):t('Retiré des favoris','Removed from favourites'));
   break;
 case 'detail':productPage(items.get(v));break;
 case 'picture':{
   const p=detail.item,file=p.pics[+v];
   $('.big').innerHTML=image(file,nameOf(p),+v?'photoalt':'p-'+p.id,true);
   $$('.photos button').forEach(el=>el.setAttribute('aria-pressed',String(el===btn)));break
 }
 case 'size':detail.size=v;$$('.sizes .chip').forEach(el=>el.setAttribute('aria-pressed',String(el===btn)));break;
 case 'quick':put([{id:v,n:1,size:''}]);break;
 case 'add':put([{id:detail.item.id,size:detail.item.sized?detail.size:'',n:1}]);break;
 case 'inc':case 'dec':case 'remove':{
   const r=cart[+v],y=sheet.scrollTop;
   r.n=act==='remove'?0:Math.min(20,r.n+(act==='inc'?1:-1));if(!r.n)cart.splice(+v,1);
   save();badges();showCart();sheet.scrollTop=y;
   sheet.querySelector('[data-act="'+act+'"][data-v="'+v+'"]')?.focus({preventScroll:true});break
 }
 case 'checkout':checkout();break;
 case 'order':order();break;
 case 'close':sheet.close();break;
 default:handleMatch(act,v,btn)
 }
});
render();

