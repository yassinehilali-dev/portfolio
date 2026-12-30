const paths={
overview:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
pulse:'M2 12h5l3-9 5 18 3-9h4',
shield:'M12 2L3 6v5q0 8 9 11 9-3 9-11V6z M8 12l3 3 5-6',
alert:'M10 4 Q12 1 14 4L22 18Q23 21 20 21H4Q1 21 2 18Z M12 9v5 M12 17v.3',
rules:'M3 6h5m4 0h9 M3 17h9m4 0h5M12 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0M16 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
mesh:'M9 2h6v6H9zM2 16h6v6H2zM16 16h6v6h-6zM12 8v4M5 16v-4h14v4',
data:'M3 3h18v7H3zM3 14h18v7H3zM6 6.5h.5M6 17.5h.5',
file:'M5 2h10l5 5v15H5zM14 2v6h6M9 12h7m-7 4h5',
search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
bell:'M4 17Q6 15 6 10a6 6 0 1 1 12 0q0 5 2 7ZM10 21q2 2 4 0M12 2v2',
down:'M6 9l6 6 6-6',right:'M9 5l7 7-7 7',arrow:'M3 12h17m-7-7 7 7-7 7',
clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6v6l4 2',
user:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-2a8 5 0 1 1 16 0v2',
ban:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M6 6l12 12',
gear:'M9 3l1-1h4l1 3 2 1 3-.5 2 4-2 2v2l2 2-2 4-3-.5-2 1-1 3h-4l-1-3-2-1-3 .5-2-4 2-2v-2l-2-2 2-4 3 .5 2-1z M15.5 12a3.5 3.5 0 1 0-7 0 3.5 3.5 0 1 0 7 0',
globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M2 12h20M12 2q-9 10 0 20 9-10 0-20',
chart:'M3 3v18h18M8 16v-5m5 5V5m5 11V9',
pc:'M2 4h20v13H2zM12 17v4M7 21h10', wifi:'M2 8q10-9 20 0M5 12q7-7 14 0M8 16q4-4 8 0M12 20v-.2',
box:'M12 2L2 7v10l10 5 10-5V7zM2 7l10 5 10-5M12 12v10M7 4.5l10 5',
sync:'M3 10a9 9 0 0 1 15-4l3 3M21 3v6h-6M21 14a9 9 0 0 1-15 4l-3-3M3 21v-6h6',
out:'M12 3v13m-5-5 5 5 5-5M4 16v5h16v-5',
filter:'M3 5h18M6 12h12M10 19h4', check:'M4 12l5 5L20 6',plus:'M4 12h16M12 4v16',minus:'M4 12h16',
expand:'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6', cloud:'M7 19a5 5 0 0 1-1-10 7 7 0 0 1 13 2 4 4 0 0 1 0 8Z',
lock:'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3M12 14v3',pause:'M8 5v14M16 5v14',
stack:'M2 7l10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5',
cross:'M5 5l14 14M19 5 5 19',send:'M5 19 19 5M6 5h13v13',grid:'M4 4h16v16H4zM4 10h16M10 10v10',pin:'M12 22Q4 15 4 10a8 8 0 1 1 16 0q0 5-8 12z M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
}
const land=[
'-17,15 -17,22 -10,29 -9,33 -5,36 0,35 10,37 12,33 20,30 22,33 32,31 36,22 44,12 51,12 49,6 42,0 39,-10 40,-15 35,-19 36,-23 33,-27 26,-34 18,-35 12,-26 13,-17 11,-11 12,-6 8,1 10,4 6,4 4,6 -5,5 -9,4 -14,10',
'-9,36 -10,43 -2,44 -5,49 1,49 5,52 9,54 9,58 12,57 12,54 18,54 25,55 24,60 31,60 40,65 34,68 47,68 60,70 74,67 80,72 120,73 129,49 110,18 95,24 89,21 81,8 72,20 68,24 59,25 48,30 57,23 52,17 44,12 39,22 34,31 36,36 28,36 26,41 31,42 37,41 41,42 37,46 30,46 27,42 24,40 23,36 20,39 19,42 13,45 13,43 18,40 16,38 11,43 7,44 3,42 0,38',
'6,58 5,62 11,65 15,69 25,71 32,70 30,66 35,65 28,59 21,60 23,65 20,64 17,60 19,59 16,56 13,56 11,59',
'-6,50 1,51 0,53 -3,56 -2,58 -6,59 -6,55 -4,53', '-11,51 -10,54 -6,56 -6,52',
'-24,64 -22,66 -14,67 -14,64 -20,63', '-57,82 -68,78 -57,73 -55,67 -44,60 -39,64 -21,70 -17,76 -25,82',
'-170,64 -150,70 -125,70 -99,73 -87,68 -95,58 -82,52 -77,56 -79,62 -65,60 -52,47 -62,46 -66,44 -73,41 -77,35 -81,31 -80,25 -84,28 -90,30 -98,27 -95,18 -87,22 -88,16 -83,15 -83,10 -76,8 -83,8 -92,15 -103,20 -112,29 -118,32 -125,42 -123,50 -147,60',
'-81,8 -75,12 -66,10 -61,10 -50,0 -35,-6 -40,-18 -45,-24 -53,-28 -57,-35 -65,-43 -67,-55 -72,-52 -76,-40 -71,-19 -80,-5',
'-84,22 -80,23 -74,20 -80,21', '44,-15 50,-12 47,-25 44,-24','8,41 10,41 10,38 8,39','12,38 16,38 15,36'
].map(poly=>poly.split(' ').map(p=>p.split(',').map(Number)))

Object.assign(paths,{
 play:'M6 3v18l15-9z',sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5M18.5 18.5L20 20M4 20l1.5-1.5M18.5 5.5L20 4',
 moon:'M21 14a9.5 9.5 0 0 1-11-11 9.5 9.5 0 1 0 11 11Z',edit:'M4 16L16 4q2-2 4 0t0 4L8 20l-5 1zM14 6l4 4',
 trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',up:'M6 14l6-6 6 6',prev:'M15 5l-7 7 7 7',
 history:'M3 11a9 9 0 1 1 2 7M3 5v6h6M12 7v5l3 2',info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6M12 7v.2'
});
const ic=(name,size=19)=>`<svg class="ico" viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
const brand=`<svg class="logo" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 0L38 6V19C38 28 31 35 20 40L15 37L21 29L27 28L20 13L11 34Q3 28 3 19V6Z M10 11V21L16 8Z M24 8L30 21V11Z" fill="currentColor" fill-rule="evenodd"/></svg>`;
const svg=(v,content,cls='')=>`<svg class="${cls}" viewBox="0 0 ${v}" aria-hidden="true" preserveAspectRatio="none">${content}</svg>`;
const range=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
function spark(arr,id){
 const max=Math.max(...arr,1);
 const d=arr.map((v,i)=>(i?'L':'M')+i*240/(arr.length-1)+' '+(40-v*36/max)).join(' ');
 return svg('240 44',`<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".34"/><stop offset="1" stop-color="currentColor" stop-opacity=".02"/></linearGradient></defs><path fill="url(#${id})" d="${d}V44H0Z"/><path fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" d="${d}"/>`,'spark')
}
const locations=[[-74,41],[-46,-23],[55,25],[18,-33],[13,52],[-99,20],[3,6],[29,41],[-1,51],[73,19],[-66,11],[2.4,47.6]];
function project(lon,lat){
 const rad=Math.PI/180,a=(lon+16)*rad,b=lat*rad,tilt=23*rad;
 const h=Math.cos(a)*Math.cos(b),v=Math.sin(b);
 return [410+253*Math.sin(a)*Math.cos(b),278-253*(v*Math.cos(tilt)-h*Math.sin(tilt)),v*Math.sin(tilt)+h*Math.cos(tilt)]
}
function inside(x,y){return land.some(p=>{let f=false;for(let i=0,j=p.length-1;i<p.length;j=i++){
 let [a,b]=p[i],[c,d]=p[j];if((b>y)!=(d>y)&&x<(c-a)*(y-b)/(d-b)+a)f=!f}return f})}
const position=(x,y)=>`left:${x/8.2}%;top:${y/5.5}%`;
let globeImg;
function earth(){
 // Draw a static, high-resolution dot texture once. Routes stay vector-based.
 if(globeImg)return globeImg;
 const el=document.createElement('canvas');el.width=1640;el.height=1100;
 const c=el.getContext('2d');c.scale(2,2);
 const ball=(x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill()};
 let seed=99;
 const random=()=>((seed=seed*16807%2147483647)/2147483647);
 for(let i=0;i<640;i++)ball(random()*820,random()*550,.15+random(),`rgba(144,195,226,${.1+random()*.5})`);
 const g=c.createRadialGradient(440,150,20,410,278,254);
 ['#15475a','#0c2439','#0c1e34','#103748'].forEach((col,i)=>g.addColorStop([0,.6,.91,1][i],col));
 c.shadowColor='#11a9c6';c.shadowBlur=84;ball(410,278,253,g);c.shadowBlur=0;
 for(let r of [253,260,269]){c.beginPath();c.arc(410,278,r,0,Math.PI*2);c.strokeStyle=r===253?'#75efe4':'#4dbec54a';c.stroke()}
 c.lineWidth=.6;c.strokeStyle='#65dfee42';
 function meridian(a,b,x,y){
  const [u,v,z]=project(a,b),[p,q,w]=project(x,y);
  if(z>0&&w>0){c.beginPath();c.moveTo(u,v);c.lineTo(p,q);c.stroke()}
 }
 for(let a=-180;a<180;a+=15)for(let b=-90;b<90;b+=2)meridian(a,b,a,b+2);
 for(let b=-75;b<=75;b+=15)for(let a=-180;a<180;a+=2)meridian(a,b,a+2,b);
 for(let b=-60;b<85;b+=1)for(let a=-150;a<110;a+=1/Math.cos(b*Math.PI/180)){
   let [x,y,z]=project(a,b);
   if(z>.01&&inside(a,b))ball(x,y,.85+.62*z,`rgba(88,246,218,${.15+random()*.42+z*.24})`);
 }
 globeImg=el.toDataURL();return globeImg;
}
function globe(data){
 const [u,v]=project(-8,31.6);
 let pins='',routes='';
 locations.forEach(([lon,lat],i)=>{
  let [x,y]=project(lon,lat),k='city'+i,stats=data.dest[k];
  const c=!stats?'idle':stats.last==='denied'?'bad':'good';
  let d=`M${x} ${y}Q${(x+u)/2} ${Math.min(y,v)-Math.abs(x-u)*.33-25} ${u} ${v}`;
  routes+=`<g class="${c}"><path d="${d}" opacity=".18" stroke-width="4"/><path d="${d}" opacity=".9"/><path class="pulse" d="${d}" pathLength="120" style="animation-delay:-${i*.31}s"/></g>`;
  pins+=`<button class="pin ${c}" style="${position(x,y)}" data-act="city" data-id="${k}" title="${t(k)} · ${fmt(stats?.total||0)}" aria-label="${t(k)}"></button>`
 });
 routes+=`<path stroke="#bbe9fe" d="M${u} ${v}l40 43h18"/>`;
 return `<div class="planet" style="--zoom:${zoom}"><img alt="" draggable="false" src="${earth()}">${svg('820 550',routes,'routes')}${pins}<button data-act="go" data-id="topo" class="hq" style="${position(u,v)}"><span>${ic('shield',17)}${t('hq')}</span></button></div>`
}
function serverArt(){
 const tile=i=>`<g transform="translate(116 ${70+i*20})"><path d="M-101 0V14Q-101 19-91 24L-10 67Q0 72 10 67L91 24Q101 19 101 12V0Z" fill="url(#base)" stroke="#a18bff"/><path d="M-95 -9L-11 -55Q0 -60 11 -55L95 -9Q108 -1 95 8L10 54Q0 59-10 54L-95 8Q-108 -1-95 -9Z" stroke="#cebaff" stroke-width="1.5" fill="url(#face)"/>${range(4,j=>`<circle cx="${62+j*8}" cy="${35-j*4.4}" fill="#86ffd8" r="1.7"/>`)}</g>`;
 return svg('232 195',`<defs><linearGradient id="base"><stop stop-color="#966aff"/><stop offset="1" stop-color="#281854"/></linearGradient><linearGradient id="face" x2=".35" y2="1"><stop stop-color="#9669ed"/><stop offset=".68" stop-color="#472684"/><stop offset="1" stop-color="#6c32da"/></linearGradient></defs>${tile(2)+tile(1)+tile(0)}`,'serverArt')+brand
}
function connectors(){
 return svg('900 540',range(6,i=>{
 const a=i<3?203:697,b=i<3?390:510,y=90+180*(i%3);
 const d=`M${a} ${y} C${(a+b)/2} ${y} ${(a+b)/2} 270 ${b} 270`;
 const alarm=hasAlert(zones[i]);
 return `<g class="${alarm?'bad':''}"><path d="${d}" opacity=".22" stroke-width="5"/><path d="${d}" stroke-dasharray="4 3"/><path d="${d}" pathLength="120" class="pulse"/></g>`
 }),'wires')
}
function ribbons(data){
 const colors=['#72dcf5','#b29bff','#f0a0fb','#799bff','#60ebcc','#ff9484'];
 return svg('900 420',range(8,i=>{
  let src=i<6, y=src?35+70*i:i===6?105:315;
  let h=src?12+Math.sqrt((data.zone[zones[i]]||0)/Math.max(data.total,1))*47:i===6?85:28;
  let c=colors[src?i:i-2],mid=src?210+(i-2.5)*5:210;
  return `<g opacity="${(src?data.zone[zones[i]]:i===6?data.total-data.blocked:data.blocked)?1:.12}"><defs><linearGradient id="r${i}"><stop stop-color="${src?c:'#a378ff'}"/><stop offset="1" stop-color="${src?'#a378ff':c}"/></linearGradient></defs><rect x="${src?0:895}" y="${y-h/2}" width="5" height="${h}" rx="2" fill="${c}"/>`+range(55,j=>{
   const p=j/54-.5;
   const d=src?`M3 ${y+h*p}C217 ${y+h*p} ${240+110*p} ${210+(i-2.5)*31+65*p} 450 ${mid+43*p}`:`M450 ${210+p*57}C614 ${210+p*137} ${691-110*p} ${y+p*h} 898 ${y+p*h}`;
   return `<path d="${d}" fill="none" stroke="url(#r${i})" opacity="${.27+.44*Math.cos(.16*j)**4}"/>`+(j===23?`<path class="pulse" stroke="#fff" pathLength="120" fill="none" d="${d}"/>`:'')
  })+'</g>'
 }),'ribbons')
}

