// Paint each printable surface separately. Text and palette changes stay editable.
const faces=['front','right','back','left','top','bottom'];
const imageCache=new Map();
function loadArt(src){
  if(imageCache.has(src))return Promise.resolve(imageCache.get(src));
  return new Promise((ok,bad)=>{
    const img=new Image();
    img.onload=()=>{imageCache.set(src,img);ok(img)};
    img.onerror=bad;img.src=src;
  })
}
function surfaceSize(d,key){
  if(d.model==='bottle')return [d.w*Math.PI/2,d.h*.65];
  if(key==='top'||key==='bottom')return [d.w,d.d];
  return [(key==='right'||key==='left')?d.d:d.w,d.h*(d.model==='bag'?.74:1)];
}
function paintFace(d,key,res=1120){
  const [w,h]=surfaceSize(d,key),side=['left','right'].includes(key),lid=['top','bottom'].includes(key);
  const plane=document.createElement('canvas');
  const k=res/Math.max(w,h);
  plane.width=Math.max(1,Math.round(k*w));plane.height=Math.max(1,Math.round(k*h));
  const g=plane.getContext('2d'),W=plane.width,H=plane.height;
  const a=d.art[key];
  const [red,cream,leaf,gold,fruit]=d.colors;
  const uploaded=a.image&&imageCache.get(a.image);
  const base=side&&!uploaded&&d.style==='sola'?red:cream;
  g.fillStyle=base;g.fillRect(0,0,W,H);
  g.save();
  g.translate(W*(.5+a.x/100),H*(.5+a.y/100));
  g.rotate(a.angle*Math.PI/180);
  g.scale(a.scale/100,a.scale/100);
  if(uploaded){
    let s=(a.cover?Math.max:Math.min)(W/uploaded.width,H/uploaded.height);
    const iw=uploaded.width*s,ih=uploaded.height*s;
    g.imageSmoothingQuality='high';
    g.drawImage(uploaded,-iw/2,-ih/2,iw,ih);
  }
  g.scale(W/400,H/540);
  g.translate(-200,-270);
  const sans='Geist,Arial,sans-serif',serif=d.font==='serif'?'Georgia,serif':d.font==='mono'?'monospace':sans;
  const fill=(path,col)=>{g.fillStyle=col;g.fill(new Path2D(path))};
  const circle=(x,y,r,col)=>{g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()};
  const print=(str,x,y,size,col,weight=600,font=sans,spacing=0,max=365)=>{
    g.font=weight+' '+size+'px '+font;g.fillStyle=col;g.textAlign='center';g.letterSpacing=spacing+'px';
    g.fillText(str,x,y,max);g.letterSpacing='0px';
  }
  const brand=(x,y,size,col,max)=>print(d.brand,x,y,size*d.typeSize/100,col,700,serif,-size*.064,max);
  const barcode=(x,y,width,height,col)=>{
    g.fillStyle=col;for(let i=0;i<51;i++){let bw=1+(i*i+i*7+3)%5;g.fillRect(x+width*i/51,y,width*bw/290,height)}
  }
  function orange(x,y,r){
    g.save();g.translate(x,y);g.scale(r/120,r/120);
    fill('M-5 -95Q-13 -144 -41 -158L-32 -161Q-4 -152 2 -100Z',leaf);
    fill('M-10 -110Q-45 -193 -160 -151Q-119 -78 -10 -110',leaf);
    fill('M-10 -110Q-72 -108 -160 -151Q-119 -78 -10 -110','#ffffff18');
    fill('M-8 -108Q37 -211 137 -157Q96 -94 -8 -108',leaf);
    fill('M-8 -108Q79 -110 137 -157Q96 -94 -8 -108','#ffffff22');
    fill('M-10 -110Q-82 -146 -141 -147Q-82 -149 -10 -110M-8 -108Q57 -153 122 -155Q64 -157 -8 -108','#ffebb650');
    circle(0,0,120,gold);circle(0,0,110,cream);
    for(let i=0;i<11;i++){
      g.rotate(Math.PI*2/11);
      fill('M-2 -11L-24 -92Q-26 -99 -19 -100Q0 -104 19 -100Q26 -98 24 -92L3 -11Q1 -4 -2 -11',i%3===0?red:fruit);
      fill('M-9 -88L-3 -18L-2 -92ZM11 -87L5 -24L16 -78Z','#fff9bd38');
      if(i===3||i===7||i===10)fill('M0 -30C-4 -41 -5 -47 0 -49Q7 -48 0 -30',cream);
    }
    g.restore();
  }
  if(!uploaded&&d.style==='sola'){
    if(key==='front'){
      fill('M0 397Q100 352 218 366T400 342V540H0Z',red);
      print(d.kicker,200,43,13,leaf,700,sans,3.4);
      brand(196,163,148,red,d.model==='bottle'?278:352);
      orange(202,325,103);
      print(d.flavor,200,472,37,cream,700,serif,-1,d.model==='bottle'?260:346);
      print(d.detail,200,513,14,cream,600,sans,2);
    }else if(lid){
      g.scale(1,540/240);
      if(key==='top')brand(200,159,125,red,315);
      else{print(d.brand,200,66,38,red,700,serif);barcode(90,92,220,86,leaf);print('0 2 6   7 1 0   8 3 4   0 9 5',200,201,13,leaf,500,sans,2)}
    }else if(side){
      g.scale(1,.52);
      brand(194,140,114,cream,330);
      print('STEEP SLOWLY',200,228,29,cream,700,sans,2);
      const lines=['Bring fresh water to a boil.','Use one sachet for each','cup and allow the tea to','steep for 4 to 5 minutes.','Enjoy warm or pour over','ice for a refreshing twist.'];
      lines.forEach((s,i)=>print(s,200,292+i*38,26,cream,500,sans,0,329));
      for(let i=0;i<3;i++){
        let x=86+i*114;
        circle(x,598,46,cream);circle(x,598,43,red);print(['1','95°','5m'][i],x,610,32,cream,600);
        print(['BAG','WATER','STEEP'][i],x,688,18,cream,700,sans,2);
      }
      print('STORE IN A COOL, DRY PLACE',200,768,19,cream,600,sans,1.5);
      barcode(50,823,300,108,cream);print('0 2 6   7 1 0   8 3 4   0 9 5',200,970,20,cream,500,sans,2);
    }else{
      print(d.kicker,200,52,13,leaf,700,sans,3);
      orange(200,191,74);brand(198,351,106,red,320);print(d.flavor,200,399,26,leaf,700,serif);
      print(d.detail,200,448,14,leaf,600,sans,2);
      fill('M0 501Q124 481 213 498T400 489V540H0Z',red);
    }
  }else if(a.caption){
    brand(200,258,98,red,350);print(d.flavor,200,323,30,leaf,600);
  }
  g.restore();
  if(d.finish==='kraft'){
    g.fillStyle='#ae77354f';g.fillRect(0,0,W,H);
    let seed=26;
    const rng=()=>((seed=seed*16807%2147483647)/2147483647);
    for(let i=0;i<11000;i++){
      g.fillStyle=i%2?'#52270325':'#fffbdd45';
      g.fillRect(rng()*W,rng()*H,1+rng()*3,1.5)
    }
  }
  return plane
}
