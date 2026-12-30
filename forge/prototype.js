// This function is also embedded in exported offline prototypes.
function renderDemo(el,p,t,lang,img,photo,mascot,state,esc,close){
 const f=p.enabled, [navy,accent,tint,paper]=p.colors;
 const ink=c=>[1,3,5].reduce((s,x,j)=>s+parseInt(c.slice(x,x+2),16)*[.299,.587,.114][j],0)>154?'#101820':'white';
 const logo=img?`<img src="${esc(img)}" alt="">`:`<b class="initial">${esc(p.initial)}</b>`;
 const action=(k,label=t[k],cls='')=>`<button type="button" class="${cls}" data-go="${k}">${esc(label)}</button>`;
 const tabs=['web','app',...(f.admin?['desk']:[])];
 const enabled=k=>f[k]&&k!=='admin';
 const keys=Object.keys(f).filter(enabled)
 const today=()=>{const d=new Date();return new Date(d-d.getTimezoneOffset()*60000).toISOString().slice(0,10)}
 const history=k=>state.records.filter(a=>enabled(a.key)&&(!k||a.key===k))
 const total=()=>history().filter(a=>a.status!=='pending'&&['book','quote'].includes(a.key)).length*10;
 const submit=(s)=>`<button class="cta">${s}</button>`
 const counter=()=>`<div class="item">${esc(p.service)}<b>${state.count} ${t.units}</b>${state.tab==='desk'?action('minus','−')+action('plus','+'):''}</div>`;
 function item(r,isAdmin=false){
  const billing=r.key==='quote', can=['book','quote','support'].includes(r.key);
  return `<div class="item"><div><b>${t[r.key]} · ${esc(r.who)}</b><small>${esc(r.detail)} ${r.amount?' · '+esc(r.amount)+' MAD':''}</small></div>
  <span>${t[r.status]}</span>${!isAdmin||!can||r.status!=='pending'?'':billing?`<form data-issue="${r.id}"><input type="number" min="1" max="99999999" name="amount" placeholder="MAD" aria-label="${t.amount}" required>${submit(t.issue)}</form>`:action('ok'+r.id,t.confirm)}</div>`
 }
 function show(){
  if(!tabs.includes(state.tab))state.tab='web';
  let view=state.view, admin=state.tab==='desk', list=history();
  let main='', current=view==='home';
  if(['book','quote','review','support'].includes(view)){
   main=`<h2>${t[view]}</h2><p>${esc(p.service)}</p><form class="req">
    <label>${t.customer}<input required name="who" autocomplete="off" maxlength="40" pattern=".*[^ ].*"></label>
    ${view==='book'?`<label>${t.date}<input type="date" name="date" required min="${today()}"></label><label>${t.time}<select name="time"><option>09:00</option><option>11:00</option><option>14:00</option><option>16:00</option></select></label>`:
    view==='review'?`<label>${t.rating}<select name="detail">${[5,4,3,2,1].map(n=>'<option>'+('★'.repeat(n))+'</option>').join('')}</select></label>`:
    `<label>${t.message}<input name="detail" maxlength="150" required></label>`}
    ${submit(t.request)}</form>`
  }else if(view==='done')main=`<h2>✓ ${t.done}</h2>${list[0]?item(list[0]):''}${action('home',t.home,'cta')}`
  else if(view==='notify')main=`<h2>${t.notify}</h2>${list.map(r=>item(r)).join('')||t.empty}`;
  else if(view==='stock')main=`<h2>${t.stock}</h2>${counter()}`;
  else if(view==='loyal')main=`<h2>${total()} ${t.points}</h2>${t.earn}`;
  else if(view==='contact')main=`<h2>${t.contact}</h2><p>${esc(p.name)} · ${esc(p.service)}</p><p>${esc(p.location)}<br>${esc(p.contact)}</p>`;
  else if(admin){
   main=`<h2>${t.desk}</h2><div class="stats">${keys.map(k=>`<div>${t[k]}<b>${k==='stock'?state.count:k==='loyal'?total():k==='notify'?list.length:history(k).length}</b></div>`).join('')}</div>${f.stock?counter():''}<h3>${t.recent}</h3>${list.map(r=>item(r,true)).join('')||t.empty}`
  }else{
   const primary=f.book?'book':f.quote?'quote':f.support?'support':'contact';
   main=`<div class="hero" style="${photo&&state.tab==='web'?'background-image:linear-gradient(90deg,#06111bd9,#06111b55),url('+photo+');color:white':''}">
    ${mascot&&state.tab==='app'?`<img src="${mascot}" alt="">`:''}
    <small>${esc(p.location||t.hello)}</small><h2>${esc(p.title)}</h2>${action(primary,t[primary+'Now']||t[primary],'cta')}</div>
    <h3>${esc(p.service)}</h3><div class="actions">${[...keys,'contact'].map(k=>action(k,t[k])).join('')}</div>
    <h3>${t.recent}</h3>${list.slice(0,4).map(r=>item(r)).join('')||t.empty}`
  }
  el.innerHTML=`<div class="demo" style="--brand:${navy};--accent:${accent};--tint:${tint};--paper:${paper};--on:${ink(navy)};--ink:${ink(paper)};--t:${ink(tint)};--c:${ink(accent)}">
   <div class="controls">${tabs.map(k=>action(k,t[k],state.tab===k?'active':'')).join('')}${action('clear')}</div>
   <div class="screen ${state.tab}"><div class="mast">${logo}<strong>${esc(p.name)}</strong>${current?(f.notify?action('notify',t.notify+' · '+list.length):''):action('home','↩ '+t.back)}</div>
   <div class="inside">${main}</div></div><small class="notice">${t.simulation}</small></div>`;
  el.querySelectorAll('button[data-go]').forEach(b=>b.onclick=()=>{
   const cmd=b.dataset.go;
   if(tabs.includes(cmd)){state.tab=cmd;state.view='home'}
   else if(cmd==='clear'){state.records=[];state.count=12;state.view='home'}
   else if(cmd==='plus'||cmd==='minus')state.count=Math.max(0,state.count+(cmd==='plus'?1:-1));
   else if(cmd.startsWith('ok'))state.records.find(r=>r.id===Number(cmd.slice(2))).status='confirmed';
   else state.view=cmd;
   show()
  });
  el.querySelectorAll('form').forEach(form=>form.onsubmit=e=>{
   e.preventDefault();const data=Object.fromEntries(new FormData(form))
   if(form.dataset.issue){
    const record=state.records.find(r=>r.id===+form.dataset.issue);
    record.status='invoice';record.amount=data.amount;
   }else{
    state.records.unshift({id:state.records.length+1,who:data.who,key:view,detail:data.detail||data.date+' · '+data.time,status:view==='review'||!f.admin?'confirmed':'pending'});
    state.view='done'
   }
   show()
  })
 }
 show()
}
const demoCSS=`
.demo{font-family:Geist,Alexandria,Arial,sans-serif;color:#fff;font-size:15px;line-height:1.45;overflow-wrap:anywhere}
.demo *{box-sizing:border-box}
.demo .controls,.demo .actions,.demo .item,.demo .mast,.demo .stats,.demo .item form{display:flex;flex-wrap:wrap;align-items:center;gap:10px}
.demo .controls{justify-content:center;margin-bottom:20px;gap:6px}
.demo button,.demo input,.demo select{font:inherit;color:inherit;background:none;border:1px solid #ffffff30;padding:10px 14px;border-radius:9px;font-size:14px;cursor:pointer;font-weight:600}
.demo .controls button.active,.demo .controls button:hover{color:#171919;background:#bbfb61}
.demo .screen{color:var(--ink);background:var(--paper);border-radius:18px;overflow:hidden;max-width:960px;margin:auto;min-height:420px}
.demo .screen.app{max-width:372px;border:6px solid #48494c;border-radius:32px;min-height:560px}
.demo .mast{padding:17px 5%;border-bottom:1px solid #8883;gap:6px}
.demo .mast img,.demo .initial{width:38px;height:38px;object-fit:contain;display:grid;place-items:center}
.demo .initial{background:var(--brand);color:var(--on);border-radius:35%}
.demo strong{font-size:20px;letter-spacing:-.6px;margin-inline-end:auto;max-width:60%}
.demo .screen button{background:var(--tint);color:var(--t);border:0}
.demo .mast button{font-size:12px;padding:8px}
.demo .inside{padding:5%}
.demo .hero{background:var(--brand) center/cover;color:var(--on);padding:5%;border-radius:16px;overflow:hidden}
.demo .hero img{float:right;width:30%}
.demo h2{margin:8px 0 20px;font-size:clamp(24px,4vw,40px);letter-spacing:-.04em;line-height:1.14;max-width:520px}
.demo .app h2{font-size:25px}
.demo h3{margin:26px 0 12px;font-size:18px}
.demo .req{display:grid;max-width:500px;gap:14px}
.demo input,.demo select{display:block;width:100%;color:#15212b;background:white;border:1px solid #abc;margin-top:5px;min-width:0}
.demo .item{padding:12px 0;border-top:1px solid #8883}
.demo .item input{width:100px;margin:0}
.demo .item div{margin-inline-end:auto}
.demo .stats div{flex:auto;background:var(--tint);color:var(--t);padding:16px;border-radius:12px}
.demo .stats b{font-size:24px;display:block}
.demo small{display:block;font-size:13px}
.demo .notice{text-align:center;margin:16px 0 0;color:#b6b8bd}
.demo button.cta,.demo .screen button:hover{background:var(--accent);color:var(--c)}
.demo button:hover{filter:brightness(1.09)}
[dir=rtl] .demo *{letter-spacing:normal}
`;
