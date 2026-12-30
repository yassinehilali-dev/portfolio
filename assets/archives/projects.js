(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const initial=[28,16,36], supplies=['Profilés','Vitrages','Équerres'];
  const requirements={window:[4,2,8],door:[5,1,4],wall:[8,4,12]};
  const qty=$('al-qty'), job=$('al-job'), note=$('al-note');
  let stock=initial.slice();

  function preview(committed=false){
    const ok=qty.value!==''&&qty.validity.valid;
    const needs=requirements[job.value].map(n=>n*qty.valueAsNumber);
    const enough=ok&&stock.every((n,i)=>n>=needs[i]);
    $('al-items').innerHTML=supplies.map((name,i)=>{
      const n=stock[i],left=n-needs[i];
      return `<tr><th scope="row">${name}<meter min="0" max="${initial[i]}" value="${n}"></meter></th><td>${n}</td><td>${ok?needs[i]:'–'}</td><td class="${left<0?'short':''}">${ok?left:'–'}</td></tr>`;
    }).join('');
    $('al-use').disabled=!enough;
    const msg=!ok?'Saisissez un nombre entier entre 1 et 50.':enough?'Stock suffisant pour cette commande.':'Stock insuffisant. Réduisez la quantité ou prévoyez un réassort.';
    note.value=committed?'Sortie enregistrée. '+(enough?'Le tableau affiche la prochaine commande.':'Stock insuffisant pour répéter la commande.'):msg;
    return enough?needs:null;
  }
  qty.oninput=job.onchange=()=>preview();
  $('al-use').onclick=()=>{
    const needs=preview();
    if(needs){ stock=stock.map((n,i)=>n-needs[i]); preview(true); }
  };
  $('al-reset').onclick=()=>{job.value='window';qty.value='1';stock=initial.slice();preview()};
  preview();
})();
