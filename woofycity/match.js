'use strict';
// Rank a small, hand-picked product list. Only the product total counts towards the budget.
const picks={
 dog:{walk:['kit','harness','leash','collar','balls','boots','brush'],home:['plush','bear','bowl','brush','water','whale'],mix:['balls','harness','brush','bowl','leash','whale','water']},
 cat:{walk:['carrier','catlead','catcollar','brush','bowl'],home:['feeder','water','bowl','brush','solo'],mix:['water','catlead','brush','catcollar','bowl','carrier']}
};
let pref={pet:pet==='cat'?'cat':'dog',name:'',budget:500,need:'mix'},bundle=[];
function suggestKit(){
 const choice=picks[pref.pet][pref.need];
 let best=[],score=-1;
 function add(start,chosen,cost,rank){
  if(rank>score){best=chosen;score=rank}
  if(chosen.length===3)return;
  for(let i=start;i<choice.length;i++){
   const p=items.get(choice[i]);
   if(cost+p.price>pref.budget)continue;
   if(p.id==='solo'&&chosen.includes('water'))continue;
   if(chosen.includes('kit')&&['harness','leash','collar'].includes(p.id))continue;
   const firstInCategory=!chosen.some(id=>items.get(id).cat===p.cat);
   add(i+1,chosen.concat(p.id),cost+p.price,rank+(i===0?25:10-i)+(firstInCategory?4:0))
  }
 }
 add(0,[],0,0);
 return best.map(id=>({id,n:1,size:items.get(id).sized?'M':''}))
}
function matcher(){
 const {name,need,budget}=pref;
 const choice=(v,icon,label)=>chip('need',v,ico(icon)+label,v===need);
 panel('matcher','Woofy Match',`<div class="introkit"><div><h3>${t('Qui va être gâté ?','Who’s the lucky one?')}</h3><p>${t('Un kit sur mesure en trois choix.','Three choices for a personalised kit.')}</p></div>${ico('paw')}</div>
 <div class="kinds">${['dog','cat'].map(k=>chip('kind',k,ico(k)+(k==='dog'?t('Chien','Dog'):t('Chat','Cat')),k===pref.pet)).join('')}</div>
 <label for="petname">${t('Son prénom','Pet’s name')} <small>${t('facultatif','optional')}</small></label>
 <input type="text" autocomplete="off" id="petname" maxlength="22" value="${escapeHTML(name)}" placeholder="${t('Ex. Nala','e.g. Nala')}">
 <h4>${t('Son quotidien','Daily routine')}</h4><div class="habits">${choice('home','home',t('Maison','At home'))}${choice('walk','loc',t('Sorties','Outdoors'))}${choice('mix','magic',t('Les deux','Both'))}</div>
 <label class="budgetline" for="budget">${t('Budget hors livraison','Budget before delivery')} <output id="cap">${money(budget)}</output></label>
 <input type="range" min="200" max="1200" step="50" id="budget" value="${budget}"><div class="limits"><span>200 DH</span><span>1 200 DH</span></div>${cta('buildkit',t('Découvrir son kit','Reveal their kit'))}`);
 $('#budget').oninput=e=>{$('#cap').textContent=money(+e.target.value);pref.budget=+e.target.value};
 $('#petname').oninput=e=>pref.name=e.target.value;
 $('#petname').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)$('#sheet [data-act="buildkit"]').click()}
}
const kitTitle=()=>pref.name.trim()?t('Le kit de '+pref.name.trim(),pref.name.trim()+'’s kit'):t('Votre kit','Your kit');
function selection(imported=false){
 const subtotal=sum(bundle);
 const note=imported?t('Votre sélection du portfolio. Vérifiez les articles avant de les ajouter au panier.','Your portfolio picks. Check your selection before adding it to your cart.'):t('Budget de '+money(pref.budget)+' hors livraison.','Budget of '+money(pref.budget)+' before delivery.');
 panel('kit','Woofy Match',`<div class="introkit"><div><h3>${escapeHTML(kitTitle())}</h3><p>${note}</p></div>${ico(pref.pet)}</div>
 ${bundle.map(({id,n,size})=>{
  const p=items.get(id);
  return `<div class="kitrow">${thumb(p)}<div><b>${n>1?n+' × ':''}${nameOf(p)}</b>${p.sized?'<label>'+t('Taille','Size')+sizeSelect(p,size)+'</label>':''}</div><span class="price">${money(p.price*n)}</span></div>`
 }).join('')}
 <div class="totals"><div>${t('Total des articles','Items total')}<b>${money(subtotal)}</b></div></div>
 <span class="warn" role="alert"></span>${b('addkit',ico('bag')+t('Ajouter le kit au panier','Add kit to cart'),'cta')}${b('download',ico('save')+t('Télécharger la carte PNG','Download PNG card'),'cta outline')}${b('match',imported?t('Créer un autre kit','Create a new kit'):t('Modifier mes choix','Edit my choices'),'link')}`,imported?'':'editkit');
 $$('.kitrow').forEach((el,i)=>{const s=el.querySelector('select');if(s)s.onchange=()=>bundle[i].size=s.value})
}
async function downloadKit(btn){
 const rows=bundle.map(r=>({...r})),title=kitTitle();
 btn.disabled=true;
 try{
  const get=async k=>{const i=new Image();i.src=miniatures[k];await i.decode();return i};
  const [mark,...photos]=await Promise.all(['logo',...rows.map(r=>items.get(r.id).pics[0])].map(get));
  await document.fonts.ready;
  const sheetCard=document.createElement('canvas');
  sheetCard.width=1080;sheetCard.height=1350;
  const g=sheetCard.getContext('2d'),ink='#221e41',purple='#492fb9',paper='#fffdf7',gold='#ffcb68';
  function box(x,y,w,h,r,c){g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
  function write(label,x,y,face,c=ink,width=960,align='left'){g.textAlign=align;g.fillStyle=c;g.font=face;g.fillText(label,x,y,width)}
  function sparkle(x,y,r,c){g.fillStyle=c;g.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,d=i%2?r*.34:r;g.lineTo(x+d*Math.cos(a),y+d*Math.sin(a))}g.fill()}
  box(0,0,1080,1350,0,purple);box(36,36,1008,1278,66,paper);
  g.drawImage(mark,92,83,114,114);write('Woofy',229,161,'600 66px Fred');write('City',433,161,'600 66px Fred','#ed521c');
  write('WOOFY MATCH',975,151,'900 28px DM',purple,300,'right');
  box(82,235,916,202,48,'#ffedcc');write(title,124,357,'600 85px Fred',ink,693);
  sparkle(903,305,43,purple);sparkle(855,365,28,'#f96128');sparkle(941,380,15,gold);
  const rowHeight=Math.min(244,610/rows.length);
  const offset=469+(610-rowHeight*rows.length)/2;
  rows.forEach(({id,size,n},i)=>{
   const p=items.get(id),pic=photos[i],y=offset+i*rowHeight,side=rowHeight-24;
   box(90,y,side,side,30,p.bg);
   const scale=.89*side/Math.max(pic.width,pic.height);
   g.save();g.globalCompositeOperation='multiply';g.filter=p.id==='brush'?'brightness(101%)':'brightness(106%)';g.drawImage(pic,90+(side-pic.width*scale)/2,y+(side-pic.height*scale)/2,pic.width*scale,pic.height*scale);g.restore();
   const x=117+side;
   write(p.brand.toUpperCase(),x,y+side*.39,'800 22px DM',purple,400);
   write((n>1?n+' × ':'')+nameOf(p)+(size?' · '+size:''),x,y+side*.67,'800 37px DM',ink,802-x);
   write(money(p.price*n),978,y+side*.63,'900 34px DM',ink,165,'right')
  });
  box(82,1100,916,118,48,ink);write(t('Total hors livraison','Items total'),126,1176,'800 36px DM',paper);write(money(sum(rows)),953,1179,'600 54px Fred',gold,350,'right');
  write(t('Woofy City   •   Sélection démo   •   Prix indicatifs','Woofy City   •   Demo selection   •   Sample prices'),540,1273,'700 24px DM',ink,900,'center');
  const a=document.createElement('a');a.href=sheetCard.toDataURL('image/png');a.download='Woofy-City-Match.png';document.body.append(a);a.click();a.remove()
 }catch{if($('.warn'))$('.warn').textContent=t('Export indisponible sur ce navigateur.','Export unavailable in this browser.')}
 finally{btn.disabled=false}
}
function handleMatch(act,v,btn){
 switch(act){
 case 'match':if(pet!=='all'&&!sheet.open)pref.pet=pet;matcher();break;
 case 'editkit':matcher();break;
 case 'kind':case 'need':
  if(act==='kind')pref.pet=v;else pref.need=v;
  $$('#sheet [data-act="'+act+'"]').forEach(el=>el.setAttribute('aria-pressed',String(el===btn)));break;
 case 'buildkit':bundle=suggestKit();selection();break;
 case 'addkit':put(bundle);break;
 case 'download':downloadKit(btn);break
 }
}
// The portfolio can suggest a selection. Only the visitor can add it to the cart.
const shared={dog:['balls','harness','whale','plush'],cat:['water','brush','carrier','feeder']};
if(shared[pet]&&params.has('kit')){
 const ids=params.get('kit').split(',').slice(0,20);
 for(const id of shared[pet]){
  const n=Math.min(5,ids.filter(k=>k===id).length);
  if(n)bundle.push({id,n,size:items.get(id).sized?'M':''})
 }
 if(bundle.length)selection(true)
}

