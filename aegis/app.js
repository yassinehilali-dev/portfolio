'use strict';
const $=s=>document.querySelector(s),dialog=$('dialog');
{const portfolioLanguage=new URLSearchParams(location.search).get('lang'); if(['fr','en'].includes(portfolioLanguage)) state.lang=portfolioLanguage;}
const pages={home:'overview',topo:'mesh',flow:'pulse',alerts:'alert',rules:'shield',logs:'file'};
const zoneIcons=['pc','data','wifi','cloud','box','pulse'];
const duration=86400000;
let page='home',period='day',feed='all',zone='',zoom=1,filter='allStatus',selected=0;
let logType='all',logDevice='any',logCity='any',offset=0,chartMode=state.light,toastID;
let data,rows,clock,from,items;
const loc=()=>state.lang==='ar'?'ar-MA':state.lang;
const fmt=n=>n.toLocaleString(loc());
const time=(n,full=false)=>new Date(n).toLocaleTimeString(loc(),{hourCycle:'h23',hour:'2-digit',minute:'2-digit',...(full?{second:'2-digit'}:{})});
const datetime=n=>new Date(n).toLocaleString(loc(),{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
const unresolved=()=>state.alerts.filter(a=>a.status!=='done');
const hasAlert=z=>unresolved().some(a=>devices[a.dev].zone===z);
const activeRules=()=>state.rules.filter(r=>r.enabled).length;
const btn=(act,body,id='',cls='',label='',extra='')=>`<button type="button" data-act="${act}" data-id="${id}" class="${cls}" ${label?`title="${label}" aria-label="${label}"`:''} ${extra}>${body}</button>`;
const tool=(act,k,label,id='',cls='',disabled=false)=>btn(act,ic(k),id,'tool '+cls,t(label),disabled?'disabled':'');
const action=(act,key,icon='',id='',cls='secondary')=>btn(act,(icon?ic(icon,17):'')+t(key),id,'btn '+cls);
const pick=(name,vals,val,key,fn=t)=>`<select aria-label="${t(key)}" name="${name}">${vals.map(k=>`<option value="${k}" ${String(k)===String(val)?'selected':''}>${fn(k)}</option>`).join('')}</select>`;
const timespan=()=>pick('period',['day','hour'],period,'time');
const field=(label,body)=>`<label>${t(label)}${body}</label>`;
const pair=(key,value)=>`<div class="pair"><span>${t(key)}</span><b>${value}</b></div>`;
const chip=(k,cl='')=>`<span class="chip ${cl||k}">${t(k)}</span>`;
const tabs=(act,vals,current,fn=t)=>`<div class="tabs">${vals.map(k=>btn(act,fn(k),k,k===current?'selected':'','',`aria-pressed="${k===current}"`)).join('')}</div>`;
const segment=(a,v,c,fn)=>`<div class="seg">${tabs(a,v,c,fn)}</div>`;
const header=(title,extra='')=>`<div class="pagehead"><h1>${t(title)}</h1><div class="actions">${extra}</div></div>`;
const empty=key=>`<div class="empty">${ic('check',25)}${t(key)}</div>`;
const deviceLabel=i=>devices[i].name;
const cityLabel=k=>t(k);
function shell(){
 document.documentElement.lang=state.lang;
 document.documentElement.dir=state.lang==='ar'?'rtl':'ltr';
 document.body.className=[state.light?'light':'',!state.playing?'paused':'',page].join(' ');
 document.title='AEGIS · '+t(page)+' — '+t('title');
 $('header').innerHTML=btn('go',brand+'AEGIS','home','brand',t('home'))+`
  <div class="crumb">${t(page)}</div>
  <div class="space"></div>
  ${btn('toggle','<i class="lamp"></i><span>'+t(state.playing?'sim':'paused')+'</span>'+ic(state.playing?'pause':'play',16),'','running',t(state.playing?'pause':'play'))}
  ${action('test','test','play','','btnTest primary')}
  <div class="lang">${ic('globe',17)}<b>${state.lang.toUpperCase()}</b>${ic('down',13)}${pick('lang',languages,state.lang,'language',k=>languageNames[languages.indexOf(k)])}</div>
  ${tool('theme',state.light?'moon':'sun',state.light?'dark':'light')}
  ${btn('about','YH','','avatar',t('about'))}`;
 $('nav').innerHTML=Object.entries(pages).map(([p,k])=>btn('go',ic(k,22)+(p==='alerts'&&unresolved().length?'<i></i>':'')+'<span>'+t(p)+'</span><span class="short">'+t('s'+p[0].toUpperCase()+p.slice(1))+'</span>',p,page===p?'current':'',t(p),page===p?'aria-current="page"':'')).join('')+tool('about','gear','about');
}
function recalc(){
 clock=Date.now();from=clock-(period==='day'?duration:duration/24);
 rows=state.log.filter(e=>e.ts>=from&&e.ts<=clock);
 data=totals(rows,from,clock)
}
function metrics(){
 return '<section class="metrics">'+[
 ['connections','pulse',data.total,data.points,'go','flow'],
 ['blocked','ban',data.blocked,data.stops,'traffic','denied'],
 ['devices','pc',devices.length,null,'go','topo'],
 ['pending','alert',unresolved().length,null,'go','alerts']
 ].map(([key,k,val,series,a,id],i)=>{
 const marks=i===2?zones.map((z,j)=>`<i style="height:${devices.filter(d=>d.zone===z).length/8*75+17}%" title="${t(z)}"></i>`).join(''):
 ['high','medium','low'].map((s,j)=>`<i class="${s}" style="flex:${unresolved().filter(x=>x.sev===s).length};" title="${t(s)}"></i>`).join('');
 return btn(a,`<span>${ic(k,18)}${t(key)}${ic('send',15)}</span><b>${fmt(val)}</b>`+(series?spark(series,'m'+i):`<div class="meter m${i}">${marks}</div>`),id,'panel metric')
 }).join('')+'</section>'
}
function eventIcon(e){
 const k={denied:'ban',accepted:'globe',login:'lock',burst:'pulse',join:'pc',changed:'alert'}[e.kind]||'shield';
 return `<div class="sym ${e.sev||e.kind}">${ic(k)}</div>`
}
function eventTitle(e){return t(e.kind)+(e.count?' · '+e.service:'')}
function source(e){return e.dev!==undefined?deviceLabel(e.dev):e.rule?'#'+e.rule.id:'AEGIS'}
function stream(){
 const list=rows.filter(e=>feed==='all'||(feed==='warnings'?e.sev:!e.sev&&!e.count)).slice(0,5)
 return `<aside class="panel stream"><div class="spread"><h2>${t('events')}</h2>${tool('toggle',state.playing?'pause':'play',state.playing?'pause':'play')}</div>
 ${tabs('feed',['all','warnings','system'],feed,k=>t(k)+(k==='warnings'?' <small>'+rows.filter(e=>e.sev).length+'</small>':''))}
 <div class="eventList">${list.map(e=>btn('event',eventIcon(e)+`<div><strong>${eventTitle(e)}</strong><div class="spread"><bdi>${source(e)}${e.count?' · '+t(e.to):''}</bdi><time>${time(e.ts,true)}</time></div></div>`,e.id,'ev')).join('')||empty('empty')}</div>
 ${btn('fullLog',t('view')+ic('arrow',17),'','more')}</aside>`
}
function analytics(){
 let sum=data.total;
 const slices=['#4366ff','#35c6bd','#ffae6c','#aa7aeb'];
 let offset=0,arcs=services.map((v,i)=>{let a=offset;offset+=100*(data.service[v]||0)/(sum||1);return slices[i]+' '+a+'% '+offset+'%'}).join(',');
 return `<div class="charts"><section class="panel graph"><h2>${t('volume')}</h2><small>${t('peak')} · ${fmt(Math.max(0,...data.points))}</small>
 ${spark(data.points,'large')}<div class="spread">${[0,.25,.5,.75,1].map(f=>'<time>'+time(from+(clock-from)*f)+'</time>').join('')}</div></section>
 <section class="panel pie"><h2>${t('mix')}</h2><div class="donut" style="background:${sum?'conic-gradient('+arcs+')':'var(--edge)'}"><b>${fmt(sum)}</b></div>
 <div class="legendStack">${services.map((v,i)=>`<span><i style="--dot:${slices[i]}"></i>${v}<b>${(100*(data.service[v]||0)/(sum||1)).toFixed(1)}%</b></span>`).join('')}</div></section></div>`
}
function overview(){
 const head=`<div class="mapHead"><div><h1>${t('overview')}</h1><div class="status"><i class="lamp"></i>${t(state.playing?'active':'paused')}<em>·</em>${timespan()}</div></div>
 ${segment('chart',['globe','stats'],chartMode?'stats':'globe',k=>ic(k==='stats'?'chart':k,17)+t(k))}</div>`
 if(chartMode)return `<div class="analytical">${head}${metrics()}${analytics()}${stream()}</div>`;
 return `<div class="mapWrap"><section class="map">${head}<div class="spaceMap">${globe(data)}</div>
 <div class="controls">${tool('zoom','plus','plus','1')}${tool('zoom','minus','minus','-1')}${tool('zoom','expand','fit','0')}</div>
 <div class="legend"><span>${t('ok')}</span><span>${t('blocked')}</span></div></section>${stream()}</div>${metrics()}`
}
function topology(){
 const warnings=unresolved().filter(a=>!zone||devices[a.dev].zone===zone)
 const dlist=devices.map((d,i)=>d.zone===zone?btn('device',ic('pc',16)+'<bdi>'+d.name+'</bdi><span>'+fmt(data.dev[i]||0)+'</span>'+ic('right',14),i,'device'):'').join('');
 const issue=warnings[0];
 const first=issue?btn('event',`<span>${ic('alert',16)}${t(issue.sev)}</span><strong>${t(issue.kind)}</strong><small>${source(issue)} · ${time(issue.ts)}</small>`,issue.id,'issue'):'';
 return `<div class="topWrap"><section class="network"><div class="pagehead"><h1>${t('network')}</h1>${timespan()}</div>
 <div class="diagram">${connectors()}
 ${zones.map((z,i)=>btn('zone',`<div class="sym">${ic(zoneIcons[i],22)}</div><div><b>${t(z)}</b><small><i class="lamp"></i>${t('devices')} · ${devices.filter(d=>d.zone===z).length}</small></div>`,z,'node '+(hasAlert(z)?'flag ':'')+(zone===z?'chosen':''),'',`style="--col:${i<3?1:3};--row:${i%3+1}"`)).join('')}
 ${btn('zone','<div>'+serverArt()+'</div><b>'+t('gateway')+'</b><small>'+t('activeRules')+' · '+activeRules()+'</small>','','core')}
 </div><div class="legend"><span>${t('devices')} · 24</span><span>${t('pending')} · ${unresolved().length}</span></div></section>
 <aside class="panel inspector"><div class="spread"><small>${t('details')}</small>${zone?tool('zone','cross','close'):ic('shield')}</div><h2>${t(zone||'gateway')}</h2>
 ${zone?pair('connections',fmt(data.zone[zone]||0))+dlist:
 `<small>${t('connections')}</small><strong>${fmt(data.total)}</strong>${spark(data.points,'net')}${pair('blocked',fmt(data.blocked))}${pair('devices',24)}`}
 ${pair('pending',warnings.length)}${first}${action('test','test','play',zone,'primary')}</aside></div>`
}
function flow(){
 return `${header('flow',timespan())}<div class="flowpanel panel">
 <div class="spread"><small>${t('sources')}</small><small>${t('decisions')}</small></div>
 <div class="flowdata"><div class="sources">${zones.map((z,i)=>btn('from',ic(zoneIcons[i])+ `<div>${t(z)}<b>${fmt(data.zone[z]||0)}</b></div>`,z)).join('')}</div>
 <div class="weave">${ribbons(data)}${btn('go',brand,'rules','orb',t('rules'))}</div>
 <div class="outcomes">${btn('traffic',ic('check')+t('ok')+'<b>'+fmt(data.total-data.blocked)+'</b>','accepted','good')}${btn('traffic',ic('ban')+t('blocked')+'<b>'+fmt(data.blocked)+'</b>','denied','bad')}</div></div>
 <small>${t('schematic')}</small></div>${metrics()}`
}


function alerts(){
 const list=state.alerts.filter(e=>filter==='allStatus'||filter===e.status);
 let a=list.find(e=>e.id===selected)||list[0];
 selected=a?.id||0;
 const vals=totals(rows,from,clock,96).stops;
 const max=Math.max(...vals,1);
 return `<div class="signal">${header('alerts',timespan()+action('export','export','out','alerts','solid'))}
 <section class="timeline"><div><small>${t('pending')}</small><strong>${unresolved().length}</strong></div>
 <div class="bars"><small>${t('alertsGraph')} · ${fmt(data.blocked)}</small><div>${vals.map((v,i)=>`<i style="height:${v/max*98}%" class="${v>max*.47?'hot':''}" title="${time(from+(clock-from)*i/96)} · ${fmt(v)}"></i>`).join('')}</div>
 <div class="spread">${range(7,i=>'<time>'+time(from+(clock-from)*i/6)+'</time>')}</div></div></section>
 <section class="queue"><div>${tabs('filter',['allStatus','open','review','done'],filter,f=>t(f)+' <small>'+state.alerts.filter(a=>f==='allStatus'||a.status===f).length+'</small>')}
 <div class="qRow qHead">${['time','severity','event','source'].map(k=>'<small>'+t(k)+'</small>').join('')}</div>
 <div class="scrollList">${list.map(e=>btn('select',`<time title="${datetime(e.ts)}">${time(e.ts,true)}</time><strong class="${e.sev}">▮ ${t(e.sev)}</strong><b>${t(e.kind)}</b><bdi>${source(e)}</bdi>${ic(e.status==='done'?'check':e.id===selected?'arrow':'right',16)}`,e.id,'qRow '+(e.id===selected?'chosen':''))).join('')||empty('none')}</div></div>
 <aside id="case">${a?`<small>AEG-${a.id} &nbsp; / &nbsp; ${datetime(a.ts)}</small><h2>${t(a.kind)}</h2><p>${t(a.kind+'D')}</p>
 ${pair('device',source(a))}${pair('zone',t(devices[a.dev].zone))}${a.to?pair('target',t(a.to)+' · '+a.service)+pair('match','#'+a.rule.id):''}${pair('status',t(a.status))}
 <div class="actions">${action('device','inspect','pc',a.dev)}
 ${a.status==='open'?action('status','start','','review','primary'):a.status==='review'?action('status','resolve','check','done','primary'):action('status','reopen','history','open','primary')}</div>`:empty('none')}</aside></section></div>`
}
function rulePage(){
 return `${header('rules',action('test','test','play')+action('new','add','plus','','primary'))}<p>${t('rulesHint')}</p>
 <section class="panel ruleList"><div class="ruleRow headRow">${['priority','source','target','service','decision','status'].map(k=>'<small>'+t(k)+'</small>').join('')}</div>
 ${state.rules.map((r,i)=>`<div class="ruleRow ${r.enabled?'':'off'}">
 <div class="order"><bdi>#${r.id}</bdi>${tool('up','up','up',r.id,'',i===0)}${tool('down','down','down',r.id,'',i===state.rules.length-1)}</div>
 ${['from','to','service'].map((k,j)=>`<div><small>${t(['source','target','service'][j])}</small>${t(r[k])}</div>`).join('')}
 ${chip(r.action)}
 ${btn('switch','',r.id,'switch',t(r.enabled?'disable':'enable'),`role="switch" aria-checked="${r.enabled}"`)}
 <div class="actions">${tool('edit','edit','edit',r.id)}${tool('remove','trash','remove',r.id)}</div></div>`).join('')}
 <div class="pair"><span>${t('default')}</span>${chip('allow')}</div></section>`
}
function getLog(){
 return rows.filter(e=>(logType==='all'||logType==='manual'&&e.manual||logType==='warnings'&&e.sev||logType==='system'&&!e.count&&!e.sev||e.kind===logType)&&(logDevice==='any'||e.dev===+logDevice)&&(logCity==='any'||e.to===logCity))
}
const deviceIds=devices.map((_,i)=>i);
function logPage(){
 items=getLog();offset=Math.min(offset,Math.max(0,Math.floor((items.length-1)/12)*12));
 return `${header('logs',timespan()+action('export','export','out','logs','primary'))}
 <div class="filterRow">${field('filter',pick('logType',['all','manual','warnings','system','accepted','denied'],logType,'filter'))}
 ${field('device',pick('logDevice',['any',...deviceIds],logDevice,'device',i=>i==='any'?t(i):deviceLabel(i)))}
 ${field('target',pick('logCity',['any',...cities],logCity,'target'))}</div>
 <section class="panel logList"><div class="logRow headRow">${['time','event','source','target','connections'].map(k=>'<small>'+t(k)+'</small>').join('')}</div>
 ${items.slice(offset,offset+12).map(e=>btn('event',`<time>${datetime(e.ts)}</time><span>${eventIcon(e)}${eventTitle(e)}</span><bdi>${source(e)}</bdi><span>${e.to?t(e.to):'—'}</span><span>${e.count?fmt(e.count):'—'}</span>${ic('right',15)}`,e.id,'logRow')).join('')||empty('empty')}
 <div class="spread pager">${tool('prev','prev','prev','','',offset===0)}<bdi>${items.length?offset+1:0} – ${Math.min(items.length,offset+12)} / ${fmt(items.length)}</bdi>${tool('next','right','next','','',offset+12>=items.length)}</div></section>`
}
function render(){
 recalc();shell();
 $('main').innerHTML=({home:overview,topo:topology,flow,alerts,rules:rulePage,logs:logPage})[page]();
 if(!storageOK)$('main').insertAdjacentHTML('afterbegin','<div class="storage">'+t('unsaved')+'</div>');
}
function go(p){
 if(dialog.open)dialog.close();
 if(p==='topo'&&page!=='topo')zone='';
 if(p==='logs'){logType='all';logCity=logDevice='any';offset=0}
 if(p==='alerts'){filter='allStatus';selected=0}
 page=p;render();window.scrollTo(0,0)
}
function toast(key){
 $('#notice').textContent=t(key);$('#notice').classList.add('visible');
 clearTimeout(toastID);toastID=setTimeout(()=>$('#notice').classList.remove('visible'),2400)
}
function modal(key,body){
 dialog.innerHTML=`<div class="spread"><h2 id="modalTitle">${t(key)}</h2>${tool('close','cross','close')}</div>${body}`;
 dialog.setAttribute('aria-labelledby','modalTitle');
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;
}
const footer=(key,act,id='')=>`<div class="actions bottom">${action('close','cancel')}${action(act,key,'',id,'primary')}</div>`;
function testForm(z='',dev,req){
 const d=dev??(z?devices.findIndex(item=>item.zone===z):11);
 modal('testTitle',`<p>${t('local')}</p><form id="test">
 ${field('device',pick('dev',deviceIds,d,'device',i=>deviceLabel(i)+' · '+t(devices[i].zone)))}
 ${field('target',pick('to',cities,req?.to||'city8','target'))}
 ${field('service',pick('service',services,req?.service||'SSH','service'))}
 <div class="actions bottom">${action('close','cancel')}<button type="submit" class="primary btn">${ic('play')}${t('run')}</button></div></form>`)
}
function ruleForm(id,dev){
 const r=state.rules.find(r=>r.id===id);
 modal(r?'edit':'add',`<p>${t(r?'rulesHint':'newFirst')}</p>
 <form id="rule" data-id="${r?.id||0}">
 ${field('source',pick('from',groups,r?.from??(dev!==undefined?deviceLabel(dev):'guest'),'source'))}
 ${field('target',pick('to',['any',...cities],r?.to||'any','target'))}
 ${field('service',pick('service',['any',...services],r?.service||'any','service'))}
 ${field('decision',pick('action',['deny','allow'],r?.action||'deny','decision'))}
 <div class="actions bottom">${action('close','cancel')}<button type="submit" class="btn primary">${t('save')}</button></div></form>`)
}
function inspect(i){
 const d=devices[i];
 modal('device',`<div class="identity">${ic('pc',24)}<bdi>${d.name}</bdi></div>
 ${pair('zone',t(d.zone))}${pair('time',t(period))}${pair('connections',fmt(data.dev[i]||0))}${pair('pending',unresolved().filter(a=>a.dev===i).length)}
 <div class="bottom actions">${action('blockDevice','blockDevice','ban',i)}${action('testDevice','test','play',i,'primary')}${action('deviceLog','view','file',i)}</div>`)
}
function eventInfo(e){
 if(!e)return;
 const a=state.alerts.find(a=>a.id===(e.alertId||e.id));
 const r=e.rule;
 modal(e.kind,`<p>${datetime(e.ts)}${e.manual?' · '+t('manual'):''}</p>
 ${e.dev!==undefined?pair('device',source(e)+' · '+t(devices[e.dev].zone)):''}
 ${e.to?pair('target',t(e.to))+pair('service',e.service)+pair('connections',fmt(e.count))+pair('decision',chip(e.kind==='denied'?'blocked':'ok')):''}
 ${r?pair('rule','#'+r.id+' · '+t(r.from)+' → '+t(r.to)+' · '+t(r.service)+' · '+t(r.action)):e.to?pair('match',t('default')):''}
 ${e.sev?pair('severity',t(e.sev)):''}${e.status?pair('status',t(e.status)):''}
 <div class="actions bottom">${a?action('alert','alerts','alert',a.id,'primary'):''}${e.dev!==undefined?action('device','inspect','pc',e.dev):''}
 ${e.to?action('again','again','play',e.id,a?'secondary':'primary'):''}${r?action('go','rules','shield','rules'):''}</div>`)
}
function exportCSV(type){
 const isAlert=type==='alerts';
 const list=isAlert?state.alerts.filter(e=>filter==='allStatus'||e.status===filter):getLog();
 const rows=[['time','event','device','target','service','connections','rule','severity','status'].map(t),...list.map(e=>[new Date(e.ts).toISOString(),t(e.kind),e.dev!==undefined?source(e):'',t(e.to||''),e.service||'',e.count||'',e.rule?.id||'',t(e.sev||''),t(e.status||'')])];
 const csv=rows.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));
 a.download='AEGIS-'+type+'-'+new Date().toISOString().slice(0,10)+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}


function commitRule(rule,kind){
 record(state,{kind,rule:{...rule}});persist();dialog.close();render();toast(kind)
}
document.addEventListener('submit',ev=>{
 ev.preventDefault();
 const f=ev.target,val=Object.fromEntries(new FormData(f));
 if(f.id==='test'){
   const item=transfer(state,{...val,dev:Number(val.dev)},true);
   persist();render();eventInfo(item);
 }else if(f.id==='rule'){
   const r=state.rules.find(r=>r.id===Number(f.dataset.id));
   if(r){Object.assign(r,val);commitRule(r,'policy')}
   else{
     const rule={...val,enabled:true,id:++state.serial};
     state.rules.unshift(rule);commitRule(rule,'created')
   }
 }
});
document.addEventListener('change',ev=>{
 const {value,name}=ev.target;
 if(ev.target.closest('form'))return;
 switch(name){
  case 'lang':state.lang=value;persist();break;
  case 'period':period=value;break;
  case 'logType':logType=value;break;
  case 'logDevice':logDevice=value;break;
  case 'logCity':logCity=value;break;
  default:return
 }
 offset=0;render()
});
function scrollMobile(selector){
 if(window.innerWidth<=900)$(selector)?.scrollIntoView({behavior:'instant',block:'start'})
}
document.addEventListener('click',ev=>{
 if(ev.target===dialog){
  const b=dialog.getBoundingClientRect();
  if(ev.clientX<b.left||ev.clientX>b.right||ev.clientY<b.top||ev.clientY>b.bottom)dialog.close();
  return
 }
 const el=ev.target.closest('[data-act]');if(!el)return;
 const {act,id}=el.dataset,n=Number(id),i=state.rules.findIndex(r=>r.id===n),r=state.rules[i];
 const find=()=>state.log.find(e=>e.id===n)||state.alerts.find(a=>a.id===n);
 switch(act){
 case 'go':return go(id);
 case 'theme':state.light=!state.light;chartMode=state.light;persist();break;
 case 'toggle':state.playing=!state.playing;persist();break;
 case 'chart':chartMode=id==='stats';break;
 case 'feed':feed=id;break;
 case 'zoom':zoom=n?Math.max(.78,Math.min(1.65,zoom+n*.18)):1;$('.planet').style.setProperty('--zoom',zoom);return;
 case 'city':{
   const city=data.dest[id]||{total:0,blocked:0};
   return modal(id,pair('time',t(period))+pair('connections',fmt(city.total))+pair('ok',fmt(city.total-city.blocked))+pair('blocked',fmt(city.blocked))+'<div class="actions bottom">'+action('cityLog','view','file',id)+action('cityTest','test','play',id,'primary')+'</div>')
 }
 case 'alert':go('alerts');selected=n;render();scrollMobile('#case');return;
 case 'filter':filter=id;selected=0;break;
 case 'select':selected=n;render();scrollMobile('#case');return;
 case 'status':{
   const a=state.alerts.find(item=>item.id===selected);a.status=id;
   record(state,{kind:'changed',alertId:a.id,dev:a.dev,status:id});persist();toast('changed');if(filter!=='allStatus')filter=id;break
 }
 case 'from':go('topo');zone=id;render();scrollMobile('.inspector');return;
 case 'zone':zone=id;render();scrollMobile('.inspector');return;
 case 'test':return testForm(id);
 case 'again':return testForm('',find().dev,find());
 case 'cityTest':return testForm('',undefined,{to:id});
 case 'device':return inspect(n);
 case 'testDevice':return testForm('',n);
 case 'new':return ruleForm();
 case 'edit':return ruleForm(n);
 case 'blockDevice':return ruleForm(0,n);
 case 'up':case 'down':{
   const j=i+(act==='up'?-1:1);
   [state.rules[i],state.rules[j]]=[state.rules[j],state.rules[i]];return commitRule(r,'policy')
 }
 case 'switch':r.enabled=!r.enabled;return commitRule(r,'policy');
 case 'remove':return modal('remove','<p>#'+id+' · '+t('removeQ')+'</p>'+footer('remove','delete',id));
 case 'delete':state.rules.splice(i,1);return commitRule(r,'deleted');
 case 'fullLog':go('logs');logType=feed;break;
 case 'traffic':go('logs');logType=id;break;
 case 'cityLog':go('logs');logCity=id;break;
 case 'deviceLog':go('logs');logDevice=id;break;
 case 'next':offset+=12;break;
 case 'prev':offset=Math.max(0,offset-12);break;
 case 'export':return exportCSV(id);
 case 'event':return eventInfo(find());
 case 'close':return dialog.close();
 case 'about':return modal('about','<p>'+t('local')+'</p><p>'+t('help')+'</p><p>'+t('retention')+'</p><div class="actions bottom">'+action('reset','reset','sync')+action('test','test','play','','primary')+'</div>');
 case 'reset':return modal('reset','<p>'+t('resetQ')+'</p>'+footer('reset','confirmReset'));
 case 'confirmReset':state={...example(),lang:state.lang,light:state.light,playing:state.playing};persist();zoom=1;period='day';feed='all';return go('home');
 default:return
 }
 render()
});
render();
// Only refresh changing parts so a tick never interrupts a form or a focused control.
setInterval(()=>{
 if(!state.playing||dialog.open||document.hidden)return;
 autoTraffic();persist();recalc();
 if(page==='home'||page==='flow'){
  $('.metrics').outerHTML=metrics();
  if(page==='flow'){
   const fragment=document.createElement('template');fragment.innerHTML=flow();
   $('.flowpanel').replaceWith(fragment.content.querySelector('.flowpanel'));
  }else{
   if(chartMode)$('.charts').outerHTML=analytics();
   else if(!$('.planet').contains(document.activeElement))$('.planet').outerHTML=globe(data);
   if(!$('.eventList').contains(document.activeElement)){
     const fragment=document.createElement('template');fragment.innerHTML=stream();
     $('.eventList').replaceWith(fragment.content.querySelector('.eventList'))
   }
  }
 }else if(page==='logs'&&!offset&&!$('.logList').contains(document.activeElement)){
  const fragment=document.createElement('template');fragment.innerHTML=logPage();
  $('.logList').replaceWith(fragment.content.querySelector('.logList'))
 }else if(page==='topo'){
  const fragment=document.createElement('template');fragment.innerHTML=topology();
  if(!$('.inspector').contains(document.activeElement))$('.inspector').replaceWith(fragment.content.querySelector('.inspector'))
 }
},12000);

