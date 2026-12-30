'use strict';
// All identifiers describe a fictional lab. No sockets, system commands or remote data.
const zones=['office','servers','guest','cloud','studio','smart'];
const devices=[8,3,6,2,3,2].flatMap((count,i)=>Array.from({length:count},(_,j)=>({
 zone:zones[i],name:['PC','SRV','WIFI','CLD','ART','IoT'][i]+'-'+String(j+1).padStart(2,'0')
})));
const cities=Array.from({length:12},(_,i)=>'city'+i);
const services=['HTTPS','DNS','SSH','SFTP'];
const groups=['any',...zones,...devices.map(d=>d.name)];
const slot='aegis.lab.v1';
const rules=(from,to,service,action,id)=>({from,to,service,action,id,enabled:true});
function decide(s,req) {
 const device=devices[req.dev];
 const rule=s.rules.find(r=>r.enabled && ['any',device.zone,device.name].includes(r.from) &&
   (r.to==='any'||r.to===req.to) && (r.service==='any'||r.service===req.service));
 return {rule:rule?{...rule}:null,kind:rule?.action==='deny'?'denied':'accepted'};
}
function record(s,values) {
 const ev={id:++s.seq,ts:Date.now(),...values};
 s.log.unshift(ev);if(s.log.length>3000)s.log.length=3000;
 if(ev.sev){s.alerts.unshift({...ev,status:'open'});if(s.alerts.length>100)s.alerts.pop()}
 return ev;
}
function transfer(s,req,manual=false,count=1,ts=Date.now()){
 const result=decide(s,req);
 return record(s,{...req,...result,count,ts,manual,sev:manual&&result.kind==='denied'?'medium':null});
}
function example(){
 const s={lang:'en',light:false,playing:true,seq:0,serial:4,log:[],alerts:[],rules:[
  rules('guest','any','SSH','deny',1),rules('smart','any','SFTP','deny',2),
  rules('office','city1','any','deny',3),rules('servers','any','HTTPS','allow',4)
 ]};
 let seed=2027;
 function random(n){seed=seed*16807%2147483647;return Math.floor(seed/2147483647*n)}
 const now=Date.now();
 for(let i=1439;i>0;i--){
  const ts=now-i*60000;
  const req={dev:random(24),to:cities[random(12)],service:services[[0,0,0,1,1,0,2,3,0,0][random(10)]]};
  const qty=Math.round((45+random(90))*(1+.34*Math.sin(i/67)+.2*Math.cos(i/22)));
  transfer(s,req,false,qty,ts)
 }
 for(const [kind,dev,sev,min] of [['burst',14,'medium',157],['login',1,'high',82],['join',9,'low',61],['join',11,'low',10],['burst',19,'medium',4],['login',6,'high',0.2]]){
  const a=record(s,{kind,dev,sev,ts:now-min*60000});if(min>50)s.alerts[0].status='done';
 }
 record(s,{kind:'created',rule:{...s.rules[3]},ts:now-16*60000});
 s.log.sort((a,b)=>b.ts-a.ts);
 return s;
}
let storageOK=true;
// Only accept previously saved lab records that match the simulator vocabulary.
function validState(s){
 const int=Number.isSafeInteger;
 const validRule=r=>r && int(r.id) && groups.includes(r.from) && ['any',...cities].includes(r.to) &&
  ['any',...services].includes(r.service) && ['allow','deny'].includes(r.action) && typeof r.enabled==='boolean';
 const validEvent=e=>e && int(e.id) && int(e.ts) && ['login','burst','join','changed','created','deleted','policy','denied','accepted'].includes(e.kind) &&
  (e.dev===undefined||int(e.dev)&&devices[e.dev]) && (!e.rule||validRule(e.rule)) &&
  (!e.sev||['high','medium','low'].includes(e.sev)) && (!e.status||['open','review','done'].includes(e.status)) &&
  (!e.to||cities.includes(e.to)) && (!e.service||services.includes(e.service)) &&
  (!e.count||int(e.count) && e.count>0 && devices[e.dev] && e.service && e.to);
 return s && int(s.serial) && int(s.seq) && languages.includes(s.lang) &&
  typeof s.light==='boolean' && typeof s.playing==='boolean' &&
  Array.isArray(s.log) && s.log.every(validEvent) && Array.isArray(s.rules) && s.rules.every(validRule) &&
  Array.isArray(s.alerts) && s.alerts.every(e=>validEvent(e)&&e.sev&&e.status&&devices[e.dev]);
}
function readState(){
 try{
  const raw=JSON.parse(localStorage.getItem(slot));
  if(validState(raw))return raw;
 }catch{storageOK=false}
 return example();
}
let state=readState();
function persist(){
 try{localStorage.setItem(slot,JSON.stringify(state));storageOK=true}
 catch{storageOK=false}
}
function autoTraffic(){
 const pick=list=>list[Math.floor(Math.random()*list.length)];
 const req={dev:Math.floor(Math.random()*devices.length),to:pick(cities),service:pick(['HTTPS','HTTPS','DNS','SSH','SFTP'])};
 return transfer(state,req,false,Math.ceil(Math.random()*12));
}
function totals(list,start,end,bins=48){
 const out={total:0,blocked:0,zone:{},service:{},dest:{},dev:{},points:Array(bins).fill(0),stops:Array(bins).fill(0)};
 for(const ev of list){
  if(!ev.count||ev.ts<start||ev.ts>end)continue;
  const {count:n,dev,to,service,kind}=ev;
  const i=Math.min(bins-1,Math.floor((ev.ts-start)/(end-start)*bins));
  out.total+=n;out.points[i]+=n;
  const loc=out.dest[to]??={total:0,blocked:0,last:kind};loc.total+=n;
  if(kind==='denied'){out.blocked+=n;out.stops[i]+=n;loc.blocked+=n}
  for(const [field,k] of [['zone',devices[dev].zone],['dev',dev],['service',service]])out[field][k]=(out[field][k]||0)+n;
 }
 return out
}
persist();

