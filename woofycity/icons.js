const shapes={
 search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
 heart:'<path d="M12 21C10 19.5 2 14 2 8.5a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3C22 14 14 19.5 12 21Z"/>',
 bag:'<path d="M4 7h16l1 14H3zM8.3 9V6a3.7 3.7 0 0 1 7.4 0v3"/>',
 user:'<circle cx="12" cy="7.5" r="4.5"/><path d="M3 21c1-8.7 17-8.7 18 0"/>',
 next:'<path d="M3 12h18m-7-7 7 7-7 7"/>',
 prev:'<path d="M21 12H3m7-7-7 7 7 7"/>',
 plus:'<path d="M4 12h16M12 4v16"/>',
 down:'<path d="m6 9 6 6 6-6"/>',
 truck:'<path d="M2 17V5h13v12H8m7-9h4l3 5v4h-2m-5 0h1"/><circle cx="5.5" cy="17.5" r="2.5"/><circle cx="18" cy="17.5" r="2.5"/>',
 star:'<path fill="currentColor" stroke="none" d="M12 0C13 8 16 11 24 12 16 13 13 16 12 24 11 16 8 13 0 12 8 11 11 8 12 0Z"/>',
 paw:'<g fill="currentColor" stroke="none"><ellipse cx="4" cy="9" rx="2.6" ry="3.5" transform="rotate(-26 4 9)"/><ellipse cx="9.7" cy="5" rx="2.6" ry="3.6"/><ellipse cx="16.3" cy="5.5" rx="2.6" ry="3.6" transform="rotate(16 16 5)"/><ellipse cx="21" cy="10.6" rx="2.4" ry="3.3" transform="rotate(28 21 11)"/><path d="M6 15C10 9 14 9 17 14Q24 22 16 22L12 21Q4 23 4 19Q4 17 6 15"/></g>',
 menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
 loc:'<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="2.7"/>',
 play:'<path d="M20 5 5 20M6 5h14v14"/>',
 check:'<path d="m4 13 5 5L20 6"/>',
 filter:'<path d="M3 7h10m4 0h4M3 17h3m4 0h11"/><circle cx="15" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
 shield:'<path d="M12 2 3 6v6c0 5 5 8 9 10 4-2 9-5 9-10V6L12 2Zm-4 10 3 3 5-6"/>',
 cat:'<path d="M3 8 4 2l5 4h6l5-4 1 6v6q-1 7-9 7t-9-7zm5 4h.2m7.8 0h.2M11 15h2l-1 1z"/>',
 dog:'<path d="M7 4q5-2 10 0l4 1q4 9-2 9l-2-7m-10-3L3 5Q-1 14 5 14l2-7m-2 7q-1 7 7 7t7-7m-10-2h.3m5.7 0h.3M11 16h2l-1 1z"/>',
 drop:'<path d="M12 2C10 6 5 11 5 15a7 7 0 0 0 14 0C19 11 14 6 12 2Z"/>',
 home:'<path d="M2 11 12 3l10 8M5 9v12h14V9M10 21v-7h4v7"/>',
 bowl:'<path d="M3 11h18l2 9H1zM5 10q-1-5 4-4 3-6 7 0 5-1 3 4"/>',
 comb:'<path d="M15 12 6 21a2 2 0 0 1-3-3l9-9m-3 0 7 7 5-5-7-7-5 5zm3 3 5-5m-2 8 5-5"/>',
 cart:'<path d="M1 3h3l3 13h12l3-10H5"/><circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/>',
 bone:'<path d="M8 4a3 3 0 1 0-6 1 3 3 0 0 0 3 5l9 9a3 3 0 0 0 5 3 3 3 0 1 0 1-6L8 4Z" transform="translate(0 -1)"/>'
};
Object.assign(shapes,{
 close:'<path d="m6 6 12 12M6 18 18 6"/>',
 minus:'<path d="M4 12h16"/>',
 trash:'<path d="M3 6h18M5 6l1 15h12l1-15M9 6V3h6v3M10 10v7m4-7v7"/>',
 tag:'<path d="M3 3h9l10 10-9 9L3 12Z"/><circle cx="8" cy="8" r="1"/>',
 magic:'<path d="M9 4q1 9 8 10-7 1-8 8-1-7-8-8 7-1 8-10ZM18 1q0 5 5 5-5 0-5 5 0-5-5-5 5 0 5-5Z"/>',
 save:'<path d="M12 2v13m-5-5 5 5 5-5M3 15v6h18v-6"/>',
 bone:'<path d="M5.3 10A3.4 3.4 0 1 1 5.6 3a3.4 3.4 0 0 1 6.4 1.8L19 12a3.4 3.4 0 1 1-.4 6.6A3.4 3.4 0 1 1 12 19z" transform="translate(0 1)"/>'
});
const ico=(id,cl='')=>'<svg aria-hidden="true" viewBox="0 0 24 24" class="ic '+cl+'" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">'+shapes[id]+'</svg>';
