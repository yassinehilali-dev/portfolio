'use strict';
(()=>{
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], dialog=$('#dialog')
const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const files='abcdefgh', opposite=c=>c==='w'?'b':'w', color=c=>t(c==='w'?'white':'black')
const initFen=new Chess().fen(), num=x=>String(x).padStart(2,'0'), key='gambit.school.1', langCodes=['fr','en','ar','de']
let S={lang:0,theme:'walnut',sound:true,coords:true,legal:true,name:'',mode:'learn',learn:0,puzzles:0,done:[],solved:[],records:[],game:null,steps:[],finished:false}
let storeOK=true
try{Object.assign(S,JSON.parse(localStorage.getItem(key)||'{}'))}catch{storeOK=false}
{const portfolioLanguage=new URLSearchParams(location.search).get('lang'); if(['fr','en'].includes(portfolioLanguage)) S.lang=langCodes.indexOf(portfolioLanguage);}
// Carry the original profile forward without changing its games or progress.
if ('wood' in S) {
 if (S.theme!=='sumi') S.theme='walnut'
 delete S.wood
}
function save(){
 if(S.mode!=='play'){
  S.resume??={}
  S.resume[S.mode]={idx:S[S.mode],steps:[...S.steps],finished:S.finished}
 }
 try{localStorage.setItem(key,JSON.stringify(S))}catch{storeOK=false}}
const t=k=>words[k]?.[S.lang]??k, tx=a=>a[S.lang], username=()=>S.name?safe(S.name):t('you')
const lib=()=>S.mode==='learn'?LESSONS:TACTICS, completed=()=>S.mode==='learn'?S.done:S.solved
function solution(){
 const l=lesson()
 return l.solutions?.find(m=>m[0]===S.steps[0])||l.moves
}
const study=()=>S.mode!=='play', lesson=()=>lib()[S[S.mode]], learn=()=>S.mode==='learn'
const today=()=>Math.floor(Date.now()/86400000)%TACTICS.length
TACTICS.forEach(q=>{
 const two=q.moves.length>1
 Object.assign(q,{title:words[two?'mate2':'mate1'],teach:words[two?'twoTeach':'mateTeach'],goal:words[two?'twoGoal':'mateGoal'],why:words.mateWhy})
})
function el(action,label,icon='',css='',extra=''){
 return '<button type="button" data-a="'+action+'" class="'+css+'" '+extra+'>'+(icon?ic(icon):'')+label+'</button>'
}
function ib(action,icon,title,extra=''){
 return el(action,'',icon,'round','aria-label="'+safe(t(title))+'" title="'+safe(t(title))+'" '+extra)
}
const primary=(act,label,icon='arr')=>el(act,t(label),icon,'primary')
const gold='<i class="dot"></i>'
const sub=s=>'<span class="small">'+s+'</span>'
const bdi=s=>'<bdi dir="ltr">'+s+'</bdi>'
const title=(k)=>'<h2>'+t(k)+'</h2>'
const iconText=(k,v)=>'<span class="flex">'+ic(k)+v+'</span>'
const unlock=()=>S.done.length>=5
let game=new Chess(), selected='', hint=[], flipped=false, noticeTimer, locked=false, response, audio, lastNotice=''
let archive=null,cursor=null, brain=false, analysis=null, variation=null, cpuThinking=false, pendingHint=false, gen=0, tickAt=0, paused=false, drill=null
const record=()=>archive||S.game
const atPast=()=>!!archive||cursor!==null
const inGame=()=>!study()&&!atPast()&&!S.game.result
const botTurn=()=>inGame()&&S.game.cpu&&game.turn()!==S.game.side
const frozen=()=>brain||locked||!!drill?.solved||!!variation||(drill?false:study()?S.finished:(paused||atPast()||!!S.game.result||botTurn()))
const langSelect=()=>'<label class="lang">'+ic('world')+'<span>'+langCodes[S.lang].toUpperCase()+'</span>'+ic('down')+'<select data-change="language" aria-label="'+t('language')+'">'+langs.map((l,i)=>'<option value="'+i+'" '+(S.lang===i?'selected':'')+'>'+l+'</option>').join('')+'</select></label>'
const initials=()=>S.name?safe([...S.name].slice(0,2).join('').toUpperCase()):ic('user')
const letter=p=>p.color==='w'?p.type.toUpperCase():p.type
function toast(text){
 clearTimeout(noticeTimer)
 $('#notice').textContent=text
 $('#notice').classList.add('show')
 noticeTimer=setTimeout(()=>$('#notice').classList.remove('show'),2600)
}
function sound(hit=false){
 if(!S.sound||!audio)return
 try{
 const src=audio.createBufferSource(),buffer=audio.createBuffer(1,Math.round(audio.sampleRate*.086),audio.sampleRate),data=buffer.getChannelData(0)
 for(let i=0;i<data.length;i++){const s=i/audio.sampleRate;data[i]=(.32*Math.sin(2*Math.PI*s*(hit?355:515))+.21*Math.random()-.105)*Math.exp(-s*76)}
 src.buffer=buffer;src.connect(audio.destination);src.start()
 }catch{}
}
function fromRecord(r,n=r.moves.length){
 const g=new Chess(r.fen)
 r.moves.slice(0,n).forEach(m=>g.move(m))
 return g
}
function stop(){
 gen++; Brain.cancel(); clearTimeout(response);locked=cpuThinking=pendingHint=false
 selected='';hint=[];analysis=variation=null;lastNotice=''
}
function load(){
 stop();drill=null;cursor=archive=null;tickAt=0;brain=false;paused=false
 if(study()){
  game=fromRecord({fen:lesson().fen,moves:S.steps})
  flipped=lesson().fen.split(' ')[1]==='b'
  if(!S.finished&&S.steps.length%2)autoReply()
 }else{
  game=fromRecord(S.game)
  flipped=S.game.side==='b'
  paused=!!(S.game.minutes&&S.game.moves.length&&!S.game.result)
 }
}
function openExercise(mode,i){
 window.scrollTo(0,0)
 stop();S.mode=mode;S[mode]=i;S.steps=[];S.finished=false
 load();save();render()
}
function setLanguage(){
 document.documentElement.lang=langCodes[S.lang]
 document.documentElement.dir=S.lang===2?'rtl':'ltr'
 document.title='GAMBIT · '+t('chess')
}
function skin(){
 document.body.className=[S.theme==='walnut'?'wood':S.theme==='sumi'?'sumi':'club',brain?'brain':'',study()?'study':'playing'].join(' ')
 document.querySelector('meta[name=theme-color]').content=brain?'#0b1421':S.theme==='sumi'?'#fcf0d9':S.theme==='walnut'?'#241b16':'#0e1d19'
}
function routeRail(){
 const nav=[['learn','learn'],['play','chess'],['puzzles','puzzle'],['brain','brain'],['archive','history']]
 $('#rail').innerHTML='<div class="brand">'+logo()+'</div><nav>'+nav.map(([k,v])=>el(k,k==='brain'?'Brain Mode':t(k),v,'navBtn'+((brain?k==='brain':archive?k==='archive':k===S.mode)?' on':''))).join('')+'</nav>'+
 '<div class="railbase">'+el('progress','<div class="between"><span>'+t('progress')+'</span><b>'+S.done.length+'/'+LESSONS.length+'</b></div><div class="track"><i style="width:'+S.done.length*100/LESSONS.length+'%"></i></div>','','rail-progress')+
 el('settings',t('settings'),'settings','navBtn')+
 el('settings','<span class="avatar">'+initials()+'</span><span class="profile-text">'+(S.name?username():t('profile'))+sub(gold+' '+t('offline'))+'</span>','','profile')+'</div>'+
 '<div class="mobile-tools">'+langSelect()+ib('settings','settings','settings')+'</div>'
}
const tools=()=>'<div class="tools">'+langSelect()+ib('sound',S.sound?'volume':'mute','sound')+'</div>'
const view=()=>variation?.g||game
function timerText(ms){
 const sec=Math.ceil(Math.max(ms,0)/1000)
 return num(Math.floor(sec/60))+':'+num(sec%60)
}
function player(c){
 const r=record(),g=view()
 const bot=drill?c!==drill.side:study()?c!==lesson().fen.split(' ')[1]:r.cpu&&r.side!==c
 const name=drill?color(c):bot?(study()?t('coach'):'Gambit'):(!study()&&!r.cpu?color(c):username())
 const avatar=drill?piece(c==='w'?'K':'k'):bot?ic(study()?'learn':'bot'):(!study()&&!r.cpu?piece(c==='w'?'K':'k'):initials())
 const status=drill||!study()&&!r.cpu?'':!study()&&bot?t('level')+' '+r.level+' · '+color(c):color(c)
 const turn=g.turn()===c&&!(drill?drill.solved:study()?S.finished:r.result&&cursor===null)
 let note=turn?'<span class="turn">'+gold+(g.inCheck()?t('check'):bot&&cpuThinking?t('thinking'):t('turn'))+'</span>':''
 if(!drill&&!study()&&r.minutes)note='<span class="clock" data-clock="'+c+'" dir="ltr">'+timerText(r.time[c])+'</span>'
 return '<div class="player '+(turn?'active':'')+'"><div class="avatar">'+avatar+'</div><div class="ptext"><b>'+name+'</b>'+sub(status)+'</div><div class="fill"></div>'+note+(c===(flipped?'b':'w')?ib('flip','flip','flip'):'')+'</div>'
}
function draw(){
 const root=$('#board'),g=view()
 const position={}
 for(const p of g.board().flat())if(p)position[p.square]=letter(p)
 const check=g.inCheck()?Object.keys(position).find(k=>position[k]===(g.turn()==='w'?'K':'k')):null
 const moves=selected&&S.legal?g.moves({square:selected,verbose:true}).map(m=>m.to):[]
 const prev=g.history({verbose:true}).at(-1)
 const last=prev?[prev.from,prev.to]:[]
 const label=k=>k+' '+(position[k]?color(g.get(k).color)+' '+t(position[k].toLowerCase()):t('empty'))
 const guide=variation||selected?[]:hint.length?hint:(learn()&&!S.finished&&!S.learn&&S.steps.length===0?['e2','e4']:[])
 const oldFocus=document.activeElement?.dataset?.square
 drawWood(root,{position,flipped,selected,targets:moves,last,check,hint:guide,coords:S.coords,label})
 if(oldFocus)root.querySelector('[data-square="'+oldFocus+'"]')?.focus({preventScroll:true})
 if(brain&&analysis?.lines.length){
  const value=analysis.lines[0].score
  $('#evaluation').innerHTML='<i style="height:'+(50+43*Math.tanh(value/550))+'%"></i><b>'+scoreText(value)+'</b>'
 }else $('#evaluation').innerHTML=''
}
function render(){
 setLanguage();skin();routeRail()
 $('#north').innerHTML=player(flipped?'w':'b')
 $('#south').innerHTML=player(flipped?'b':'w')
 draw();panel()
}
const exerciseIndex=()=>S[S.mode]
function taskPanel(){
 const l=lesson(),i=exerciseIndex(),isL=learn(),list=lib()
 const chapter=isL?list.filter(a=>a.stage===l.stage):list.filter(a=>a.moves.length===l.moves.length)
 const id=chapter.indexOf(l),start=i-id,side=l.fen.split(' ')[1]
 const solved=S.finished
 const expected=solution()[S.steps.length]
 const art=letter(new Chess(l.fen).get(l.moves[0].slice(0,2)))
 const message=solved?tx(l.why):lastNotice?t(lastNotice)+' '+tx(l.goal):tx(l.goal)
 const step=solved?null:Math.ceil((S.steps.length+1)/2)
 const moveHint=!solved&&hint.length?(hint.length===1?t('pick')+' '+bdi(hint[0]):bdi(hint[0]+' → '+hint[1]+(expected?.[4]?.toUpperCase()||''))):''
 const next=nextUnsolved()
 const badge=isL?tx(stages[l.stage]):t(l.moves.length===1?'mate1':'mate2')
 return '<div class="between panel-head">'+el('path',isL?t('course'):t('puzzles'),'list','subtle')+tools()+'</div>'+
 '<div class="lesson-heading"><div class="eyebrow">'+(isL?t('lesson'):t('puzzle'))+' '+bdi(num(i+1)+' / '+list.length)+'</div><h1>'+tx(l.title)+'</h1></div>'+
 '<div class="lesson-card"><div class="cover"><div class="motif"></div><div class="engrave">'+piece(art.toUpperCase())+'</div><div><div class="number">'+(isL?t('level')+' '+(l.stage+1):t(side==='w'?'whitemove':'blackmove'))+'</div><h3>'+badge+'</h3></div></div>'+
 '<div class="lesson-body"><div class="steps">'+chapter.map((a,j)=>el('task:'+(start+j),'','','step '+(completed().includes(start+j)?'complete ':'')+(j===id?'current':''),'title="'+safe(tx(a.title))+'" aria-label="'+(start+j+1)+' '+safe(tx(a.title))+'"')).join('')+'</div>'+
 '<p>'+tx(l.teach)+'</p><div aria-live="polite" class="objective '+(solved?'success':lastNotice?'warn':'')+'">'+
 '<div class="flex">'+ic(solved?'check':lastNotice?'reset':'compass')+'<b>'+(solved?t('complete'):t('goal'))+'</b>'+(l.moves.length>1&&!solved?sub(step+' / '+Math.ceil(l.moves.length/2)):'')+'</div>'+
 '<p>'+message+'</p>'+(moveHint?'<strong>'+moveHint+'</strong>':'')+'</div>'+
 (solved&&isL&&S.done.length===5&&S.done.at(-1)===i?el('sumi',t('unlocked')+' · '+t('theme'),'pal','reward'):'')+
 (solved&&next<0?'<b class="finished">'+t(isL?'finished':'solved')+'</b>':'')+'</div></div>'+
 '<div class="action-row">'+(solved?(next<0?primary(isL?'puzzles':'play',isL?'puzzles':'play'):primary('task:'+next,isL?'next':'pnext')):el('hint',t(hint.length?'hint2':'hint'),'hint','primary'))+
 el('reset',t('again'),'reset','outline')+'</div>'+
 '<div class="refs">'+el('basics',t('basics'),'book','pathlink')+el('path',t(isL?'path':'puzzlelist'),'list','pathlink')+'</div>'
}
function nextUnsolved(){
 const n=lib().length
 for(let k=1;k<=n;k++){const j=(exerciseIndex()+k)%n;if(!completed().includes(j))return j}
 return -1
}
function autoReply(){
 locked=true
 response=setTimeout(()=>{
  let move=game.move(solution()[S.steps.length])
  S.steps.push(move.lan);sound(move.captured);locked=false;save();render()
 },470)
}
function tryTask(m){
 const l=lesson(),i=S.steps.length
 if(m.lan!==solution()[i]&&!(i===0&&l.solutions?.some(a=>a[0]===m.lan))&&!(i===0&&l.alternatives?.includes(m.lan))&&!(S.mode==='puzzles'&&m.san.endsWith('#'))){
  selected=''
  const probe=new Chess(game.fen());probe.move(m.lan)
  lastNotice=probe.isStalemate()?'staleTry':
    (S.mode==='puzzles'&&i===l.moves.length-1?probe.inCheck()?'escape':'needCheck':
    probe.isInsufficientMaterial()?'drawTry':'try')
  draw();panel();return
 }
 game.move(m.lan);S.steps.push(m.lan)
 selected='';hint=[];lastNotice='';sound(m.captured)
 if(S.steps.length>=l.moves.length||game.isCheckmate()){
  S.finished=true
  if(!completed().includes(exerciseIndex()))completed().push(exerciseIndex())
 }else autoReply()
 save();render()
}
function pathDialog(mode=S.mode){
 const isL=mode==='learn',items=isL?LESSONS:TACTICS
 const sections=isL?stages:[words.mate1,words.mate2]
 const marks=isL?S.done:S.solved
 let html='<div class="between summary">'+(isL?t('progress'):t('puzzles'))+'<b>'+marks.length+' / '+items.length+'</b></div>'
 html+=isL?el('sumi',unlock()?t('unlocked'):t('unlock'),unlock()?'pal':'lock','reward'):primary('task:'+today(),'daily','cake')
 sections.forEach((stage,k)=>{
  html+='<h4>'+num(k+1)+' &nbsp; '+tx(stage)+'</h4>'
  items.forEach((l,i)=>{
   if((isL?l.stage:l.moves.length===1?0:1)!==k)return
   html+=el('task:'+i+':'+mode,'<bdi>'+num(i+1)+'</bdi><span>'+tx(l.title)+(isL?'':' · '+t(l.fen.split(' ')[1]==='w'?'white':'black'))+'</span>'+ic(marks.includes(i)?'check':'next'),'','row '+(i===S[mode]?'active':''))
  })
 })
 show(t(isL?'path':'puzzlelist'),html,'path')
}
function show(heading,body,type=''){
 dialog.className=type
 dialog.innerHTML='<div class="between dialogHead"><h2>'+heading+'</h2>'+ib('close','x','close')+'</div><div class="dialogBody">'+body+'</div>'
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
}
function close(){dialog.close()}
function basics(type='p'){
 const types='prbnqk'.split(''),idx=types.indexOf(type)
 const text=idx?tx(LESSONS[idx+1].teach):t('pawnGuide')
 const demo=new Chess()
 demo.clear()
 const start=idx?'d4':'d2'
 demo.put({type,color:'w'},start)
 if(!idx)demo.put({type:'p',color:'b'},'e3')
 const destinations=demo.moves({square:start,verbose:true}).map(x=>x.to)
 const position={[start]:type.toUpperCase()}
 if(!idx)position.e3='p'
 const options=types.map(k=>el('basics:'+k,piece(k.toUpperCase()),'',type===k?'on':'','aria-label="'+t(k)+'" title="'+t(k)+'" aria-pressed="'+(k===type)+'"')).join('')
 const tabs='<div class="types">'+options+'</div>'
 const html='<p>'+t('rules')+'</p><p>'+t('controls')+'</p><b>'+t('tryPiece')+'</b>'+tabs+
 '<div class="demo"><div class="diagram" aria-hidden="true" dir="ltr"></div><div><b>'+t(type)+(idx?' · '+type.toUpperCase():'')+'</b><p>'+text+'</p></div></div>'+
 '<details><summary>'+t('notation')+'</summary><p>'+t('notationText')+'</p></details>'
 const pos=dialog.scrollTop
 show(t('basics'),html,'manual')
 drawWood(dialog.querySelector('.diagram'),{position,selected:start,targets:destinations,coords:false,diagram:true})
 if(arguments.length&&pos)dialog.scrollTop=pos
}
function settings(){
 const art=(k,txt)=>el(k,'<span class="swatch '+k+'"></span>'+txt+((k==='sumi'&&!unlock())?ic('lock'):''),'','theme-option '+(k===S.theme?'active':''),'aria-pressed="'+(k===S.theme)+'"')
 show(t('settings'),'<div class="between pref">'+t('language')+langSelect()+'</div>'+
 '<label class="between pref">'+t('nickname')+'<input id="name" maxlength="19" autocomplete="off" value="'+safe(S.name)+'" placeholder="'+t('player')+'"></label>'+
 '<h4>'+t('theme')+'</h4><div class="themes">'+art('walnut',t('wood'))+art('club',t('club'))+art('sumi','Sumi')+'</div>'+
 (!unlock()?'<p class="small">'+t('unlock')+'</p>':'')+['sound','coords','legal'].map(k=>'<label class="between pref">'+t(k)+'<input type="checkbox" data-change="'+k+'" '+(S[k]?'checked':'')+'></label>').join('')+
 '<p class="small">'+t(storeOK?'local':'noStore')+'</p>','settings')
}
function gameSetup(position=''){
 const r=S.game
 const opt=(k,arr,value)=>'<fieldset><legend>'+t(k)+'</legend><div class="choices">'+arr.map(([x,label])=>'<label><input type="radio" name="'+k+'" value="'+x+'" '+(String(x)===String(value)?'checked':'')+'><span>'+label+'</span></label>').join('')+'</div></fieldset>'
 show(t('new'),'<form id="setup">'+opt('mode',[['cpu',t('cpu')],['two',t('local2')]],r?.cpu===false?'two':'cpu')+
 '<div id="botoptions" '+(r?.cpu===false?'hidden':'')+'>'+opt('level',[1,2,3,4,5].map(n=>[n,n]),r?.level||1)+opt('color',[['w',t('white')],['b',t('black')]],r?.side||'w')+'</div>'+
 opt('clock',[[0,t('free')],[3,3],[5,5],[10,10],[15,15]],r?.minutes||0)+
 '<details '+(position?'open':'')+'><summary>'+t('custom')+'</summary><input dir="ltr" name="fen" value="'+safe(position)+'" placeholder="'+t('normal')+'" autocomplete="off" maxlength="130"></details>'+
 '<output id="fenErr"></output>'+((r&&!r.result&&r.moves.length)?'<p class="small">'+t('willSave')+'</p>':'')+'<button class="primary" type="submit">'+t('start')+ic('play')+'</button></form>','setup')
}
function valid(fen){
 if(!validateFen(fen).ok)return false
 const g=new Chess(fen),enemy=opposite(g.turn())
 if(g.isGameOver()||g.isAttacked(g.findPiece({type:'k',color:enemy})[0],g.turn()))return false
 const [,,castling,ep]=fen.split(' ')
 const on=(sq,p)=>g.get(sq)&&letter(g.get(sq))===p
 for(const ch of castling.replace('-','')){
   const side=ch===ch.toUpperCase(),rank=side?'1':'8'
   if(!on('e'+rank,side?'K':'k')||!on((ch.toLowerCase()==='k'?'h':'a')+rank,side?'R':'r'))return false
 }
 if(ep!=='-'&&(g.get(ep)||!on(ep[0]+(enemy==='b'?'5':'4'),enemy==='b'?'p':'P')))return false
 return true
}
dialog.addEventListener('submit',e=>{
 e.preventDefault()
 const f=new FormData(e.target),fen=f.get('fen').trim().replace(/\s+/g,' ')||initFen
 try{if(!valid(fen))throw Error()}catch{$('#fenErr').textContent=t('badfen');return}
 if(S.game?.moves.length||S.game?.result){
  S.records.unshift(S.game)
  S.records=S.records.slice(0,30)
 }
 const minutes=Number(f.get('clock')),cpu=f.get('mode')==='cpu'
 S.game={fen,minutes,cpu,side:cpu?f.get('color'):'w',level:Number(f.get('level')),time:{w:minutes*60000,b:minutes*60000},times:[],moves:[],sans:[],result:null,date:Date.now()}
 close();window.scrollTo(0,0);S.mode='play';load();save();render();startEngine()
})
function commitTime(){
 const r=S.game,now=performance.now()
 if(!inGame()||!r.minutes||paused||dialog.open||brain||document.hidden||(!r.moves.length&&!botTurn())){tickAt=0;return false}
 const side=game.turn()
 if(tickAt)r.time[side]=Math.max(0,r.time[side]-(now-tickAt))
 tickAt=now
 if(r.time[side]<=0){
  r.result={key:'timeout',winner:opposite(side)}
  stop();save();render()
  return true
 }
 const node=$('[data-clock="'+side+'"]')
 if(node)node.textContent=timerText(r.time[side])
 return false
}
setInterval(commitTime,180)
function endState(g){
 if(g.isCheckmate())return {key:'mate',winner:opposite(g.turn())}
 if(!g.isGameOver())return null
 return {key:g.isStalemate()?'stalemate':g.isInsufficientMaterial()?'material':g.isThreefoldRepetition()?'three':'fifty'}
}
function outcome(r){
 const v=r.result
 return v?(v.winner?color(v.winner)+' · '+t(v.key):t('draw')+' · '+t(v.key)):t('saved')
}
function commitPlay(m){
 if(commitTime())return
 const r=S.game
 stop();tickAt=0
 const move=game.move(m.lan||m)
 r.times.push({...r.time});r.moves.push(move.lan);r.sans.push(move.san)
 r.date=Date.now();r.result=endState(game)
 sound(move.captured);save();render();startEngine()
}
function undo(){
 if(study())return openExercise(S.mode,exerciseIndex())
 const r=S.game
 if(!r.moves.length||atPast()||r.cpu&&r.moves.length===1&&r.side==="b")return
 stop()
 do{game.undo();r.moves.pop();r.sans.pop();r.times.pop()}while(r.cpu&&r.moves.length&&game.turn()!==r.side)
 r.time={...(r.times.at(-1)||{w:r.minutes*60000,b:r.minutes*60000})}
 r.result=null;tickAt=0;paused=false;save();render();startEngine()
}
function review(n){
 const r=record()
 stop();tickAt=0
 n=Math.max(0,Math.min(n,r.moves.length))
 cursor=!archive&&n===r.moves.length?null:n
 game=fromRecord(r,n);render();startEngine()
}
function savePGN(){
 const r=record(),g=fromRecord(r),p=r.result
 const who=c=>r.cpu?(r.side===c?S.name||'Player':'Gambit '+r.level):c==='w'?'White':'Black'
 g.header('Event','GAMBIT','White',who('w').replace(/["\\]/g,''),'Black',who('b').replace(/["\\]/g,''),'Date',new Date(r.date).toISOString().slice(0,10).replaceAll('-','.'),'Result',!p?'*':!p.winner?'1/2-1/2':p.winner==='w'?'1-0':'0-1')
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([g.pgn()],{type:'application/x-chess-pgn'}))
 a.download='Gambit-'+r.date+'.pgn';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),8000)
}
function archives(){
 let rows=[S.game,...S.records].map((r,i)=>r?el('record:'+i,'<span>'+(i||r.result?outcome(r):t('current'))+sub(new Date(r.date).toLocaleString(langCodes[S.lang],{dateStyle:'short',timeStyle:'short'})+' · '+(r.cpu?'Gambit '+r.level:t('local2'))+' · '+Math.ceil(r.moves.length/2)+' '+t('moves'))+'</span>'+ic('next'),'','row'):'').join('')
 show(t('archive'),'<p class="small">'+t(rows?'lastGames':'emptyArchive')+'</p>'+rows+primary('new','new','add'),'archive')
}
function playPanel(){
 const r=record(),n=cursor??r.moves.length
 const status=atPast()?t('review'):r.result?outcome(r):paused?t('paused'):cpuThinking?t('thinking'):t(game.turn()==='w'?'whitemove':'blackmove')
 const instant=(r.fen.split(' ')[1]==='b'?1:0),start=Number(r.fen.split(' ')[5])
 const pairs=[]
 r.sans.forEach((san,i)=>{
  const row=Math.floor((i+instant)/2);pairs[row]??=['','']
  pairs[row][(i+instant)%2]=el('review:'+(i+1),san,'',i+1===n?'at':'')
 })
 let history=pairs.map(([w,b],i)=>'<div><small>'+(start+i)+'.</small>'+(w||'<span>…</span>')+b+'</div>').join('')
 if(!history)history='<div class="empty">'+ic('chess')+t('nomoves')+'</div>'
 return '<div class="between panel-head"><span class="micro flex">'+ic('clock')+(r.minutes?r.minutes+' + 0':'∞')+'</span>'+tools()+'</div>'+
 '<div class="lesson-heading"><h1>'+t(archive?'review':r.minutes?'quick':'friendly')+'</h1><div class="flex accent">'+gold+status+'</div></div>'+
 '<div class="playcard"><div class="between">'+iconText('history',t('moves'))+ib('download','download','export')+'</div>'+
 '<div class="history" dir="ltr">'+history+'</div>'+replay(n,r.moves.length)+'</div>'+
 (atPast()?primary('live','live','play'):paused?primary('pause','resume','play'):'<div class="play-actions">'+
 [['undo','undo','undo',!n||r.cpu&&r.side==='b'&&n===1],['hint','hint','hint',!!r.result||botTurn()],['pause','pause','pause',!!r.result],['resign','flag','resign',!!r.result||botTurn()]].map(([a,k,c,off])=>el(a,t(c),k,'',off?'disabled':'')).join('')+'</div>')+
 (r.result?.key==='mate'?el('rematchMate',t('drill'),'puzzle','outline'):'')+primary('new','new','add')
}
function startDrill(){
 const r=record()
 if(!r||r.result?.key!=='mate')return
 stop()
 game=fromRecord(r,r.moves.length-1)
 drill={origin:drill?.origin??flipped,answer:r.moves.at(-1),side:game.turn(),solved:false}
 flipped=drill.side==='b';window.scrollTo(0,0);render()
}
function playDrill(m){
 selected='';hint=[]
 if(!m.san.endsWith('#')){lastNotice=m.san.endsWith('+')?'escape':'needCheck';draw();panel();return}
 game.move(m.lan);sound(m.captured);drill.solved=true;lastNotice='';render()
}
function exitDrill(){
 brain=false;flipped=drill.origin;drill=null
 review(cursor??record().moves.length)
}
function drillPanel(){
 const done=drill.solved
 return '<div class="between panel-head">'+el('exitDrill',t('live'),'back','subtle')+tools()+'</div>'+
 '<div class="lesson-heading"><div class="eyebrow">'+t('archive')+'</div><h1>'+t('mate1')+'</h1></div>'+
 '<div class="lesson-card"><div class="lesson-body"><p>'+t('drillPrompt')+'</p><div class="objective '+(done?'success':'')+'" aria-live="polite">'+
 iconText(done?'check':'compass',done?t('complete'):t(drill.side==='w'?'whitemove':'blackmove'))+
 '<p>'+(done?t('mateWhy'):t(lastNotice||'mateGoal'))+'</p>'+
 (hint.length?'<strong>'+bdi(hint.join(' → '))+'</strong>':'')+'</div></div></div>'+
 '<div class="action-row">'+(done?primary('exitDrill','live'):el('hint',t(hint.length?'hint2':'hint'),'hint','primary'))+el('reset',t('again'),'reset','outline')+'</div>'
}
function replay(n,len){
 return '<div class="replay" dir="ltr">'+[['first',0,'first'],['prev',n-1,'prev'],['next',n+1,'forward'],['end',len,'end']].map(([k,j,c])=>ib('review:'+j,k,c,j<0||j>len||j===n?'disabled':'')).join('')+'</div>'
}
function scoreText(v){return Math.abs(v)>90000?(v>0?'+':'−')+'#':(v>0?'+':'')+(v/100).toFixed(2)}
function startEngine(){
 if(brain){analyse();return}
 if(!botTurn()||paused)return
 const id=++gen,r=S.game
 cpuThinking=true;render()
 const start=performance.now()
 Brain.analyse(game.fen(),{level:r.level,limit:3}).then(res=>{
  if(id!==gen||res.cancelled)return
  setTimeout(()=>{
   if(id!==gen||!botTurn()||paused)return
   const m=game.moves({verbose:true}).find(x=>x.lan===res.move)
   commitPlay(m||game.moves({verbose:true})[0])
  },Math.max(0,440-performance.now()+start))
 })
}
function analyse(){
 if(game.isGameOver()){analysis={lines:[]};panel();return}
 const id=++gen
 Brain.analyse(game.fen(),{level:5,ms:1050,limit:3}).then(res=>{
  if(id!==gen||res.cancelled||!brain)return
  analysis=res
  res.lines.forEach(line=>{
    const g=new Chess(game.fen())
    line.sans=[]
    for(const lan of line.moves.slice(0,5)){
     try{line.sans.push(g.move(lan).san)}catch{break}
    }
  })
  if(res.lines[0])hint=toHint(res.lines[0].moves[0])
  render()
 })
}
function toHint(m){return [m.slice(0,2),m.slice(2,4)]}
function explain(m){
 const g=new Chess(game.fen()),move=g.move(m),c=move.color
 const tags=[t(move.piece)+' '+bdi(move.from+' → '+move.to)]
 if(move.captured)tags.push(t('captures')+' · '+t(move.captured))
 if(g.isCheckmate())tags.push(t('mate'))
 else if(g.isCheck())tags.push(t('check'))
 else if(move.san.startsWith('O-O'))tags.push(t('castle'))
 else if(['e4','d4','d5','e5'].includes(move.to))tags.push(t('center'))
 else if(['b','n'].includes(move.piece)&&[1,8].includes(Number(move.from[1])))tags.push(t('develop'))
 else{
 const threat=g.board().flat().find(p=>p&&p.color!==c&&p.type!=='p'&&g.attackers(p.square,c).includes(move.to))
 if(threat)tags.push(t('pressure')+' · '+t(threat.type)+' '+bdi(threat.square))
 else tags.push(t('line'))
 }
 return tags.join('<br>')
}
function linePreview(i,j){
 const line=analysis.lines[i],g=new Chess(game.fen())
 line.moves.slice(0,j+1).forEach(m=>g.move(m))
 variation={g,i,j};selected='';render()
}
function brainPanel(){
 const r=drill?{moves:[],sans:[],result:endState(game)}:study()?{moves:S.steps,sans:game.history(),result:endState(game)}:record(),n=cursor??r.moves.length
 const head='<div class="between panel-head">'+el('brain',t(study()?'reviewCourse':'live'),'back','subtle')+tools()+'</div>'+
 '<h1 class="brain-heading">'+ic('brain')+'Brain Mode</h1>'
 const bottom=study()&&!game.isGameOver()?el('practice',t('fromHere'),'chess','outline'):study()||drill?'':'<div class="between move-nav"><span>'+t('move')+' '+n+' / '+r.moves.length+'</span>'+replay(n,r.moves.length)+'</div>'
 if(!analysis)return head+'<div class="playcard calc">'+ic('cpu')+t('calc')+'</div>'+bottom
 if(!analysis.lines.length)return head+'<div class="playcard">'+outcome(r)+'</div>'+bottom
 const best=analysis.lines[0],idx=variation?.i||0,line=analysis.lines[idx],score=line.score
 const branches=analysis.lines.map((a,i)=>'<div class="branch '+(idx===i?'best':'')+'">'+a.sans.slice(0,3).map((san,j)=>el('line:'+i+':'+j,san,'',variation&&variation.j===j&&idx===i?'on':'','title="'+t('preview')+'"')).join('')+'<b>'+scoreText(a.score)+'</b></div>').join('')
 return head+'<div class="between stats"><span>'+t('depth')+' '+analysis.depth+'</span><span>'+analysis.nodes.toLocaleString(langCodes[S.lang])+' '+t('nodes')+'</span></div>'+
 '<div class="playcard tree"><h3>'+t('tree')+'</h3><div class="branches" dir="ltr">'+branches+'</div>'+
 (variation?el('unpreview',t('return'),'undo','subtle'):'')+
 '<div class="explanation">'+iconText('hint',(idx===0?t('suggest'):t('preview'))+' '+bdi(line.sans[0]))+'<p>'+explain(line.moves[0])+'</p></div></div>'+
 '<div class="evalcard"><div class="between">'+t('eval')+'<bdi>'+scoreText(score)+'</bdi></div>'+
 '<div class="scale" dir="ltr"><i style="width:'+(50+45*Math.tanh(score/550))+'%"></i></div>'+sub(t('explain'))+
 (n<r.moves.length?'<p>'+t('before')+' · '+bdi(r.sans[n])+'</p>':'')+'</div>'+bottom
}
function panel(){
 $('#panel').innerHTML=brain?brainPanel():drill?drillPanel():study()?taskPanel():playPanel()
 const h=$('.history')
 if(h)h.scrollTop=h.querySelector('.at')?h.querySelector('.at').offsetTop-h.clientHeight/2:h.scrollHeight
}
let promotions=[]
function moveIt(m){if(!frozen())drill?playDrill(m):study()?tryTask(m):commitPlay(m)}
function tap(sq){
 if(frozen()){
  if(brain)toast(t('previewMode'))
  else if(paused)toast(t('paused'))
  return
 }
 if(sq===selected){selected='';draw();return}
 const p=game.get(sq)
 if(p?.color===game.turn()){
  selected=sq
  if(lastNotice){lastNotice='';panel()}
  draw()
  if(!game.moves({square:sq}).length)toast(t('blocked'))
  return
 }
 if(!selected){toast(t('select'));return}
 const moves=game.moves({square:selected,verbose:true}).filter(m=>m.to===sq)
 if(!moves.length){toast(t(S.legal?'invalid':'illegal'));return}
 if(moves.length===1){moveIt(moves[0]);return}
 promotions=moves
 show(t('promote'),'<div class="promotions">'+moves.map(m=>el('promote:'+m.promotion,piece(m.color==='w'?m.promotion.toUpperCase():m.promotion)+t(m.promotion))).join('')+'</div>')
}
function giveHint(){
 if(frozen()||pendingHint)return
 selected='';lastNotice=''
 if(study()||drill){
  const a=drill?drill.answer:solution()[S.steps.length]
  hint=toHint(a).slice(0,hint.length?2:1)
  draw();panel();return
 }
 pendingHint=true
 const id=++gen
 toast(t('calc'))
 Brain.analyse(game.fen(),{level:5,limit:1,ms:590}).then(res=>{
  if(id!==gen||res.cancelled)return
  pendingHint=false
  if(res.move){hint=toHint(res.move);selected='';draw();toast(t('suggest')+' · '+hint.join(' → ')+(res.move[4]?.toUpperCase()||''))}
 })
}
function toggleBrain(){
 if(locked)return
 stop();brain=!brain;tickAt=0;render();startEngine()
}
function action(a){
 const [op,arg,j]=a.split(':')
 switch(op){
 case 'close':close();return
 case 'learn':case 'puzzles':
   if(S.mode===op){if(brain)toggleBrain();else pathDialog();return}
   {const prev=S.resume?.[op]
    if(prev&&prev.idx===S[op]){
     S.mode=op;S.steps=[...prev.steps];S.finished=prev.finished
     load();save();render();window.scrollTo(0,0)
    }else openExercise(op,S[op])
   }
   return
 case 'path':pathDialog();return
 case 'progress':pathDialog('learn');return
 case 'task':close();openExercise(j||S.mode,+arg);return
 case 'rematchMate':startDrill();return
 case 'exitDrill':exitDrill();return
 case 'reset':if(drill){startDrill();return}openExercise(S.mode,S[S.mode]);return
 case 'hint':giveHint();return
 case 'promote':close();moveIt(promotions.find(m=>m.promotion===arg));return
 case 'flip':flipped=!flipped;render();return
 case 'settings':settings();return
 case 'basics':if(arg)basics(arg);else basics();return
 case 'sound':S.sound=!S.sound;sound();break
 case 'club':case 'walnut':case 'sumi':
   if(op==='sumi'&&!unlock()){close();toast(t('unlock'));return}
   S.theme=op;close();break
 case 'new':gameSetup();return
 case 'practice':gameSetup(game.fen());return
 case 'play':
   if(drill){exitDrill();return}
   if(!S.game||(S.mode==='play'&&!archive&&!brain)){gameSetup();return}
   if(brain&&S.mode==='play'&&!archive){toggleBrain();return}
   S.mode='play';load();save();render();startEngine();window.scrollTo(0,0);return
 case 'resign':
   show(t('confirmResign'),'<div class="action-row">'+el('close',t('cancel'),'','outline')+primary('confirm','resign','flag')+'</div>');return
 case 'confirm':
   close();stop();S.game.result={key:'loss',winner:opposite(game.turn())};break
 case 'undo':undo();return
 case 'pause':stop();tickAt=0;paused=!paused;render();startEngine();return
 case 'archive':archives();return
 case 'record':
   close();S.mode='play';load();save()
   if(+arg){archive=S.records[+arg-1];flipped=archive.side==='b';review(archive.moves.length);return}
   render();startEngine();return
 case 'review':review(+arg);return
 case 'live':
   if(archive){load();render();startEngine()}else review(record().moves.length)
   return
 case 'download':savePGN();return
 case 'brain':toggleBrain();return
 case 'line':linePreview(+arg,+j);return
 case 'unpreview':variation=null;render();return
 default:return
 }
 save();render()
}
function initAudio(){
 if(!S.sound)return
 try{
  audio??=new (window.AudioContext||window.webkitAudioContext)()
  if(audio.state==='suspended')audio.resume()
 }catch{}
}
let drag=null,noClick=0
document.addEventListener('pointerdown',e=>{
 initAudio()
 const cell=e.target.closest('[data-square]')
 if(!cell||e.button!==0||frozen()||e.pointerType==='touch')return
 const from=cell.dataset.square,p=game.get(from)
 if(p?.color===game.turn())drag={from,x:e.clientX,y:e.clientY,id:e.pointerId}
})
document.addEventListener('pointermove',e=>{
 if(!drag||e.pointerId!==drag.id)return
 if(!drag.ghost&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>8){
   const ghost=drag.ghost=document.createElement('div')
   ghost.className='ghost';ghost.innerHTML=piece(letter(game.get(drag.from)))
   document.body.append(ghost)
   if(selected!==drag.from)tap(drag.from)
 }
 if(drag.ghost){drag.ghost.style.left=e.clientX+'px';drag.ghost.style.top=e.clientY+'px'}
})
function cancelDrag(){drag?.ghost?.remove();drag=null}
document.addEventListener('pointercancel',cancelDrag)
document.addEventListener('pointerup',e=>{
 if(!drag)return
 if(drag.ghost){
   noClick=performance.now()+250
   const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-square]')?.dataset.square
   if(target&&target!==drag.from)tap(target)
 }
 cancelDrag()
})
document.addEventListener('click',e=>{
 if(e.target===dialog){const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)close();return}
 const btn=e.target.closest('button')
 if(!btn||btn.disabled)return
 if(btn.dataset.square){if(e.detail&&performance.now()<noClick)return;tap(btn.dataset.square)}
 if(btn.dataset.a)action(btn.dataset.a)
})
document.addEventListener('input',e=>{if(e.target.id==='name'){S.name=e.target.value.trim();save();render()}})
document.addEventListener('change',e=>{
 const node=e.target,k=node.dataset.change
 if(node.name==='mode'){$('#botoptions').hidden=node.value==='two';return}
 if(!k)return
 if(k==='language')S.lang=+node.value
 else S[k]=node.checked
 save();render()
 if(dialog.open&&k==='language')settings()
})
document.addEventListener('keydown',e=>{
 if(dialog.open||e.target.matches('select,input'))return
 initAudio()
 if(e.key==='Escape'){
   if(variation){variation=null;render()}else if(brain)toggleBrain()
   else{selected='';hint=[];lastNotice='';draw();panel()}
 }
 if(e.target.dataset.square&&e.key.startsWith('Arrow')){
   const sq=e.target.dataset.square,mul=flipped?-1:1
   const x=files.indexOf(sq[0])+({ArrowLeft:-1,ArrowRight:1}[e.key]||0)*mul
   const y=Number(sq[1])+({ArrowUp:1,ArrowDown:-1}[e.key]||0)*mul
   e.preventDefault();$('[data-square="'+files[x]+y+'"]')?.focus();return
 }
 if(!study()&&!drill&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){
   e.preventDefault();review((cursor??record().moves.length)+(e.key==='ArrowLeft'?-1:1))
 }
})
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){
  cancelDrag();save()
  if(!brain&&inGame()&&S.game.minutes&&!paused)action('pause')
 }
})
window.addEventListener('pagehide',save)
load();render();startEngine()
if(!storeOK)toast(t('noStore'))
})()
