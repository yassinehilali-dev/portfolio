// The same rendered pieces appear on the board and in every control.
function piece(letter){
 const type=letter.toLowerCase()
 const side=type===letter?'b':'w'
 return '<img class="sculpture '+side+' '+type+'" src="assets/walnut/'+side+type+'.webp" draggable="false" alt="">'
}

const icons={
play:'M8 4 20 12 8 20Z', chess:'M3 21h18M5 18l3-4h8l3 4M9 14V9H5V3h3v2h3V3h2v2h3V3h3v6h-4v5M8 9h8',
clock:'M12 2a10 10 0 1 0 .01 0M12 6v6l4 2',pause:'M8 5v14M16 5v14',add:'M5 12h14M12 5v14',
chart:'M3 4v16h18M6 15l5-6 4 3 6-8',history:'M3 10a9 9 0 1 1 1 7M3 4v6h6M12 7v6l4 2',
user:'M12 3a4.5 4.5 0 1 1-.01 0M4 21v-2a6 5 0 0 1 6-5h4a6 5 0 0 1 6 5v2',
bot:'M6 6h12q3 0 3 3v8q0 3-3 3H6q-3 0-3-3V9q0-3 3-3M12 6V2M11 2h2M8 11v3M16 11v3M1 12v3M23 12v3M9 17h6',
undo:'M9 5 3 11l6 6M3 11h12c4 0 6 2 6 7', hint:'M9 18h6c0-4 4-4 4-9a7 7 0 1 0-14 0c0 5 4 5 4 9M10 21h4',
flip:'M3 10V5h18l-4-4M21 14v5H3l4 4',prev:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',first:'M5 5v14M18 5l-8 7 8 7',end:'M19 5v14M6 5l8 7-8 7',settings:'M3 6h9M17 6h4M3 18h3M11 18h10M3 12h12M20 12h1M13 4v4h4V4zM6 16v4h4v-4zM15 10v4h4v-4z',
volume:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q7 7 0 14', mute:'M3 9h4l5-5v16l-5-5H3zM16 10l5 5m0-5-5 5',
brain:'M12 5c-1-5-7-3-7 1-3 0-4 5-2 7-2 4 1 6 3 6 2 4 6 3 6 0V5c1-5 7-3 7 1 3 0 4 5 2 7 2 4-1 6-3 6-2 4-6 3-6 0M12 9q4 0 4-3M12 14q-5 0-5 4M5 6q0 4 3 4M21 13q-5-1-5 3',
puzzle:'M3 4h6a3 3 0 1 1 6 0h5v6a3 3 0 1 1 0 6v5h-6a3 3 0 1 0-6 0H3v-5a3 3 0 1 0 0-6Z',
flag:'M5 22V3c7-4 8 4 16 0v11c-8 4-9-4-16 0',book:'M12 6Q6 3 2 5v14q5-2 10 1 5-3 10-1V5q-4-2-10 1v14',arr:'M3 12h17M14 5l7 7-7 7',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z', expand:'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6',bolt:'M14 2 4 14h7l-1 8 10-12h-7Z',check:'M4 13l5 5L20 6',
cpu:'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3',menu:'M3 6h18M3 12h18M3 18h18',more:'M4 12h.5M12 12h.5M20 12h.5'
}
function ic(k){return '<svg class="ic" viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>'}
function btn(k){return '<div class="icbtn">'+ic(k)+'</div>'}
function logo(t='GAMBIT'){return '<div class="logo"><svg viewBox="0 0 52 52" fill="currentColor"><path d="M5 47h43l-2-5H8zM9 39c2-7 10-9 14-14l2-4-12 8-8-4 11-14L28 6l-1-5 12 6-5 5c10 5 10 17 11 27H16l10-5h11C38 22 33 17 28 14c3 12-11 16-19 25Zm8-22 6-1 2-4z" fill-rule="evenodd"/></svg>'+t+'</div>'}
Object.assign(icons,{
  back:'M20 12H4m7-7-7 7 7 7',down:'m6 9 6 6 6-6',
  x:'m6 6 12 12M6 18 18 6',reset:'M5 5a9 9 0 1 1-2 10M5 1v6h6',
  cake:'M12 3l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z',
  lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
  wood:'M2 7l10-5 10 5v10l-10 5-10-5zM2 7l10 5 10-5M12 12v10',
  learn:'M2 9l10-5 10 5-10 5L2 9M6 11v6q6 5 12 0v-6M22 9v7',
  world:'M12 2a10 10 0 1 0 .01 0M2 12h20M12 2c-6 5-6 15 0 20 6-5 6-15 0-20',
  download:'M12 3v12M7 10l5 5 5-5M4 15v6h16v-6',
  pal:'M12 2a10 10 0 1 0 0 20c6 0-1-6 5-6s7-14-5-14M7 9h.1m5-3h.1m5 3h.1M6 14h.1',
  list:'M4 6h1m4 0h11M4 12h1m4 0h11M4 18h1m4 0h11',
  compass:'M12 2a10 10 0 1 0 .01 0M16 8l-2.5 5.5L8 16l2.5-5.5Z'
})
