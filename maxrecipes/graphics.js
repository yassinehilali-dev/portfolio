const icons={
 search:'<circle cx="10.5" cy="10.5" r="7.6"/><path d="m16.5 16.5 5 5"/>',
 heart:'<path d="M12 21S2 15 2 8.5A5.5 5.5 0 0 1 12 5a5.5 5.5 0 0 1 10 3.5C22 15 12 21 12 21Z"/>',
 save:'<path d="M5 4q0-2 2-2h10q2 0 2 2v18l-7-5-7 5Z"/>',
 bag:'<path d="M4 7h16l1 15H3ZM9 9V5a3 3 0 0 1 6 0v4"/>',
 book:'<path d="M12 6q-4-3-10-2v15q6-1 10 2 4-3 10-2V4Q16 3 12 6ZM12 6v15"/>',
 arrow:'<path d="M3 12h18m-7-7 7 7-7 7"/>',
 up:'<path d="M5 19 19 5M6 5h13v13"/>',
 prev:'<path d="M21 12H3m7 7-7-7 7-7"/>',
 user:'<path d="M4 21a8 7 0 1 1 16 0"/><circle cx="12" cy="7" r="4"/>',
 menu:'<path d="M2 6h20M2 12h20M2 18h20"/>',
 clock:'<circle cx="12" cy="12" r="9.4"/><path d="M12 6v6l4 2"/>',
 download:'<path d="M12 2v14m-5-5 5 5 5-5M3 16v5h18v-5"/>',
 down:'<path d="m6 10 6 6 6-6"/>',
 sparkle:'<path d="M12 1q0 11 11 11-11 0-11 11Q12 12 1 12 12 12 12 1Z" fill="currentColor"/>',
 sun:'<circle cx="12" cy="12" r="5"/><path d="M12 0v3m0 18v3M0 12h3m18 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
 fork:'<path d="M3 2v5a4 4 0 0 0 8 0V2M7 2v20M20 2v20m0-20q-5 2-5 12h5"/>',
 hat:'<path d="M6 17v-3C0 14 0 4 7 5a5.5 5.5 0 0 1 10 0c7-1 7 9 1 9v3zm0 0v4h12v-4m-8-5 1 5m3-5-1 5"/>',
 leaf:'<path d="M3 19Q-1 5 21 3q-1 22-18 16Zm0 2L14 10"/>',
 bars:'<path d="M4 19v-5m7 5v-9m8 9V5" stroke-width="3"/>',
 play:'<path fill="currentColor" d="M6 3v18l14-9z"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>'
};
const ic=(key,cls='')=>`<svg aria-hidden="true" viewBox="0 0 24 24" class="ic ${key} ${cls}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${icons[key]}</svg>`;
const photo=(key,desc='',cl='')=>`<img class="${cl}" src="img/${key.includes('.')?key:key+'.jpg'}" alt="${desc}">`;
const tomato=`<svg class="tomato" viewBox="0 0 80 82" fill="none" stroke="currentColor" stroke-width="3"><path fill="#fe6542" d="M40 22C16 9-3 35 7 57q13 26 35 19c23 3 37-21 31-38Q67 15 40 22Z"/><path fill="#86b644" d="M42 23q6-13 2-19l-5 1 1 16q-9-12-19-9l11 10q-11 0-15 10l17-3-6 13q10-5 13-12 5 8 17 8L48 28q10 2 17-3l-16-3 11-8q-12-1-18 9Z"/><path stroke-linecap="round" d="M23 48v4m14-5v4M26 59q4 5 9-1"/></svg>`;
const burst=Array.from({length:36},(_,i)=>[50+(i%2?42:50)*Math.cos(i*Math.PI/18),50+(i%2?42:50)*Math.sin(i*Math.PI/18)]).map(([x,y])=>x+'% '+y+'%').join(',');
