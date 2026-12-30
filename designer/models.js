// Additional orthographic models. All world coordinates are in print millimetres.
(() => {
  const PI = Math.PI;
  function gradient(ctx, a, b, stops) {
    const grad = ctx.createLinearGradient(...a, ...b);
    stops.forEach(stop => grad.addColorStop(...stop));
    return grad;
  }
  function fill(ctx, path, paint) {
    ctx.fillStyle = paint;
    ctx.fill(path);
  }
  function stroke(ctx, path, paint, width) {
    ctx.strokeStyle = paint;
    ctx.lineWidth = width;
    ctx.stroke(path);
  }
  function polygon(points) {
    const path = new Path2D();
    path.moveTo(...points[0]);
    points.slice(1).forEach(point => path.lineTo(...point));
    path.closePath();
    return path;
  }
  function segment(ctx, a, b, paint, width) {
    const path = new Path2D();
    path.moveTo(...a);
    path.lineTo(...b);
    stroke(ctx, path, paint, width);
  }
  function exposure(ctx, path, light) {
    const alpha = Math.min(0.65, Math.abs(light - 1) * 0.68);
    if (alpha > 0.001) {
      ctx.save();
      ctx.globalAlpha *= alpha;
      fill(ctx, path, light > 1 ? '#fff8e2' : '#1e1006');
      ctx.restore();
    }
  }
  // Map one texture onto a parallelogram defined by three corners.
  function paintPanel(ctx, texture, tl, tr, bl, base) {
    const u = [tr[0]-tl[0],tr[1]-tl[1]], v = [bl[0]-tl[0],bl[1]-tl[1]];
    if (Math.abs(u[0]*v[1]-v[0]*u[1]) < .0001) return;
    ctx.save();
    ctx.transform(...u, ...v, ...tl);
    ctx.fillStyle = base;
    ctx.fillRect(0,0,1,1);
    if (texture?.width) ctx.drawImage(texture,0,0,1,1);
    ctx.restore();
  }

  function bag(ctx, {yaw,pitch,w,h,d,textures,colors,finish,light}) {
    const sx = Math.sin(yaw), cx = Math.cos(yaw), sp = Math.sin(pitch), cp = Math.cos(pitch);
    const point = (x,y,z) => [x*cx + z*sx, y*cp + (z*cx - x*sx)*sp];
    const X = w/2, Z = d/2, H = h/2, top = H - h*.74;
    const unit = Math.min(w,h,d*2)/160;
    const paper = finish==='kraft' ? '#ba8752' : colors[1];
    const gloss = finish==='gloss';
    const near = cx >= 0 ? 1 : -1, side = sx < 0 ? 1 : -1;
    const rim = s => point(s*(X - Math.min(X*.2, Z*.38)),top,0);
    const opening = polygon([point(-X,top,-Z),point(X,top,-Z),rim(1),
      point(X,top,Z),point(-X,top,Z),rim(-1)]);
    const face = (sign, y, x) => point(sign*x,y,sign*Z);

    // The cords are attached outside the paper. Their highlights follow the curve.
    function handle(sign, front) {
      const p = (x,y) => point(sign*x,y,sign*(Z + 1.35*unit));
      const a = w*.234, anchor = top + 12*unit;
      const curve = new Path2D();
      curve.moveTo(...p(-a,anchor));
      curve.bezierCurveTo(...p(-a,top-h*.16), ...p(-a*.79,-H+2.7*unit), ...p(0,-H+2.7*unit));
      curve.bezierCurveTo(...p(a*.79,-H+2.7*unit), ...p(a,top-h*.16), ...p(a,anchor));
      ctx.save();
      ctx.lineCap='round';
      if (front) {
        ctx.save();
        ctx.translate(1.8*unit,2.2*unit);
        ctx.clip(polygon([face(sign,top,-X),face(sign,top,X),face(sign,H,X),face(sign,H,-X)]));
        stroke(ctx,curve,'#190e052b',5*unit);
        ctx.restore();
        for (const signX of [-1,1]) {
          const q = p(signX*a, anchor), ring = new Path2D();
          ring.ellipse(...q,unit*Math.max(1.5,3.6*Math.abs(cx)),3.8*unit,0,0,PI*2);
          fill(ctx,ring,'#150f0b');
          stroke(ctx,ring,'#ffefceaa',unit*.75);
        }
      }
      const col = finish==='kraft' ? ['#5a3722','#af8054','#ecd2a0'] : ['#161412','#373432','#82796e'];
      stroke(ctx,curve,col[0],5*unit);
      ctx.translate(-.45*unit,-.45*unit);
      stroke(ctx,curve,col[1],3.6*unit);
      ctx.translate(-.6*unit,-.6*unit);
      stroke(ctx,curve,col[2],.88*unit);
      ctx.setLineDash([.26*unit,.98*unit]);
      stroke(ctx,curve,'#1e11075c',3.5*unit);
      ctx.restore();
    }

    handle(-near,false);
    if (sp > 0) {
      fill(ctx,opening,paper);
      ctx.save();
      ctx.clip(opening);
      const a=face(near,top,0), b=face(-near,top,0);
      fill(ctx,opening,gradient(ctx,b,a,[[0,'#3b240d59'],[.35,'#452910b6'],[1,'#150a03e3']]));
      for (let i of [-1,1]) {
        const s=point(i*X,top,-Z), t=point(i*X,top,Z);
        fill(ctx,polygon([s,rim(i),t,point(i*X*.78,H,0)]),'#1c0e003a');
      }
      ctx.restore();
      stroke(ctx,opening,'#e4c79e',.65*unit);
    }


    // Split the side gusset into triangular facets at the pinch and base fold.
    const corner=(z,y)=>point(side*X,y,-side*z);
    const tl=corner(-Z,top), tr=corner(Z,top), bl=corner(-Z,H), br=corner(Z,H);
    const mid=rim(side), tuck=corner(0,H-h*.153), foot=corner(0,H);
    const tex=textures[side>0?'right':'left'];
    const foldV=1-.153/.74;
    const uv=new Map([[tl,[0,0]],[tr,[1,0]],[bl,[0,1]],[br,[1,1]],[mid,[.5,0]],[tuck,[.5,foldV]]]);
    // UV interpolation on each triangle keeps the printed artwork continuous
    // when the inward crease rises above the projected outside rim.
    const facet=(a,b,c,shade)=>{
      const [u,v]=uv.get(a), [bu,bv]=uv.get(b), [cu,cv]=uv.get(c);
      const det=(bu-u)*(cv-v)-(cu-u)*(bv-v);
      const dx=[0,1].map(j=>((b[j]-a[j])*(cv-v)-(c[j]-a[j])*(bv-v))/det);
      const dy=[0,1].map(j=>((c[j]-a[j])*(bu-u)-(b[j]-a[j])*(cu-u))/det);
      const at=(x,y)=>[0,1].map(j=>a[j]+dx[j]*(x-u)+dy[j]*(y-v));
      // Overlap adjacent triangles by one device pixel, clipped at the paper edge.
      const display=ctx.getTransform();
      const pixel=1/Math.max(.001,Math.hypot(display.a,display.b));
      const edges=[[a,b],[b,c],[c,a]].map(([p,q])=>Math.hypot(p[0]-q[0],p[1]-q[1]));
      const length=edges.reduce((acc,n)=>acc+n,0);
      const centre=[0,1].map(i=>(a[i]*edges[1]+b[i]*edges[2]+c[i]*edges[0])/length);
      const radius=Math.abs((a[0]-b[0])*(b[1]-c[1])-(a[1]-b[1])*(b[0]-c[0]))/length;
      const expansion=Math.min(.5,pixel/Math.max(radius,.001));
      const path=polygon([a,b,c].map(q=>q.map((coord,j)=>coord+expansion*(coord-centre[j]))));
      ctx.save();
      ctx.clip(path);
      paintPanel(ctx,tex,at(0,0),at(1,0),at(0,1),paper);
      fill(ctx,path,shade);
      ctx.restore();
      exposure(ctx,path,light);
    };
    if (Math.abs(sx) > .0001) {
      const dark='#1f0f0456', pale='#180f0028';
      const nearLeft=(near===side);
      ctx.save(); ctx.clip(polygon([tl,mid,tr,br,bl]));
      paintPanel(ctx,tex,tl,tr,bl,paper);
      const drawLeft=()=>{
        facet(tl,mid,tuck,nearLeft?pale:dark);
        facet(tl,tuck,bl,nearLeft?pale:dark);
      };
      const drawRight=()=>{
        facet(tr,mid,tuck,nearLeft?dark:pale);
        facet(tr,tuck,br,nearLeft?dark:pale);
      };
      if (nearLeft) { drawRight();drawLeft(); } else { drawLeft();drawRight(); }
      facet(bl,tuck,br,'#30130770');
      ctx.restore();
      segment(ctx,bl,tuck,'#fffdda40',.48*unit);
      segment(ctx,br,tuck,'#0c06042c',.4*unit);
      segment(ctx,mid,tuck,'#29150230',.6*unit);
      segment(ctx,tuck,foot,'#fffbe528',.45*unit);
      for (const q of [tr,tl]) segment(ctx,q,mid,'#ffeed785',.55*unit);
    }
    const a=face(near,top,-X), b=face(near,top,X), e=face(near,H,-X), f=face(near,H,X);
    const path=polygon([a,b,f,e]);
    paintPanel(ctx,textures[near>0?'front':'back'],a,b,e,paper);
    fill(ctx,path,gradient(ctx,a,b,[[0,'#fff9ec32'],[.18,'#fffdf614'],[.27,gloss?'#ffffff65':'#ffffff06'],[.43,'#ffffff00'],[1,'#30180a1f']]));
    fill(ctx,path,gradient(ctx,a,e,[[0,'#5422000c'],[.024,'#fff9e506'],[.92,'#2d190000'],[1,'#39190011']]));
    exposure(ctx,path,light);
    segment(ctx,a,b,'#fffff898',.61*unit);
    segment(ctx,a,e,'#fff9db57',.5*unit);
    segment(ctx,b,f,'#66310f28',.55*unit);
    if (sp < 0) {
      const bottom=polygon([bl,br,point(-X*side,H,-Z*side),point(-X*side,H,Z*side)]);
      paintPanel(ctx,textures.bottom,br,bl,point(-X*side,H,-Z*side),paper);
      fill(ctx,bottom,'#22100585');
      exposure(ctx,bottom,light);
    }
    handle(near,true);
  }


  function bottle(ctx, {yaw,pitch,w,h,textures,colors,finish,light}) {
    const R=w*.5, sin=Math.sin(pitch), cos=Math.cos(pitch), H=h/2;
    const unit=Math.min(w/70,h/160), gloss=finish==='gloss';
    const amber=gradient(ctx,[-R,0],[R,0],[
      [0,'#170903'],[.023,'#6a3009'],[.05,'#311604'],[.12,'#603011'],
      [.28,'#a8591a'],[.46,'#69390f'],[.72,'#361609'],[.89,'#190903'],
      [.95,'#562406'],[1,'#130602']]);
    const metal=gradient(ctx,[-R*.52,0],[R*.52,0],[
      [0,'#33200e'],[.06,'#986126'],[.15,'#d6b27a'],[.26,'#fae7c3'],
      [.42,'#d7ae71'],[.61,'#9c6437'],[.76,'#633c20'],[.93,'#bb8850'],[1,'#422407']]);
    // Semicircular edges projected onto the image plane.
    const edge=(path, y, radius, reverse=false, far=false)=>{
      const a=radius, b=Math.abs(sin)*radius;
      if(b < 1e-5) { path.lineTo(reverse?-a:a,y*cos); return; }
      const isTop=(sin>0)===far;
      path.ellipse(0,y*cos,a,b,0,reverse?0:PI,reverse?PI:0,reverse?isTop:!isTop);
    };
    const band=(y1,y2,r1=R,r2=r1)=>{
      let path=new Path2D();
      path.moveTo(-r1,y1*cos);
      edge(path,y1,r1);
      path.lineTo(r2,y2*cos);
      edge(path,y2,r2,true);
      path.closePath();
      return path;
    };
    const disk=(y,r,paint)=>{
      if(Math.abs(sin)<1e-5) return;
      const path=new Path2D();
      path.ellipse(0,y*cos,r,Math.abs(sin)*r,0,0,2*PI);
      fill(ctx,path,paint);
      return path;
    };
    const from=-.222*h,to=.428*h;
    function drawLabel(){
      if(cos<.001) return;
      const shell=band(from,to);
      fill(ctx,shell,finish==='kraft'?'#c5a374':colors[1]);
      ctx.save();
      ctx.clip(shell);
      // Sample at device-pixel resolution. The arccos mapping is denser at the
      // silhouette, where artwork on a round bottle is most foreshortened.
      const t=ctx.getTransform();
      const density=Math.max(1,Math.hypot(t.a,t.b));
      const N=Math.min(2304,Math.max(100,Math.ceil(2*R*density)));
      const column=R*2/N, height=(to-from)*cos;
      for(let i=0;i<N;i++){
        const x=-R+i*column;
        const a=Math.asin(Math.min(1,(x+column/2)/R));
        const relative=(a-yaw)/(2*PI)+.25;
        const u=relative-Math.floor(relative);
        const texture=u<.5?textures.front:textures.back;
        if(!texture?.width) continue;
        const sx=(u*2%1)*texture.width;
        const z=R*Math.cos(a);
        const srcw=Math.min(texture.width,texture.width*column/(PI*Math.max(z,.01)));
        const start=Math.min(texture.width-srcw,Math.max(0,sx-srcw*.5));
        ctx.drawImage(texture,start,0,srcw,texture.height,x,from*cos+sin*z,column+1.03/density,height);
      }
      ctx.restore();
      fill(ctx,shell,gradient(ctx,[-R,0],[R,0],[
        [0,'#2d0e0460'],[.08,'#33170020'],[.22,'#ffffff13'],
        [.3,gloss?'#ffffff80':'#ffffff19'],[.45,'#fffde705'],
        [.66,'#461a000d'],[.85,'#240d003b'],[.96,'#190a0159'],[1,'#0000007b']]));
      exposure(ctx,shell,light);
      const upper=new Path2D();
      upper.moveTo(-R,from*cos); edge(upper,from,R);
      stroke(ctx,upper,'#ffe7be70',.17*unit);
      const lower=new Path2D();
      lower.moveTo(-R,to*cos); edge(lower,to,R);
      stroke(ctx,lower,'#13070070',.26*unit);
    }

    function drawBody(){
      const shoulder=-h*.25,base=H-h*.025;
      const glass=band(shoulder,base);
      fill(ctx,glass,amber);
      fill(ctx,glass,gradient(ctx,[-R,0],[R,0],[
        [0,'#fff1b509'],[.057,'#fff2ca47'],[.086,'#fff7d874'],[.091,'#fff7d828'],
        [.16,'#ffffff00'],[.9,'#ffffff00'],[.95,'#fff6cd57'],[1,'#ffffff0c']]));
      exposure(ctx,glass,light);
      const foot=band(base,H,R,R*.93);
      fill(ctx,foot,amber);
      fill(ctx,foot,'#17090488');
      fill(ctx,band(base,base+h*.006,R,.98*R),'#f8b34b60');
      drawLabel();
    }
    function drawNeck(){
      const radius=R*.515,shoulder=-h*.25,neck=-h*.332;
      const span=shoulder-neck;
      const curve=new Path2D();
      curve.moveTo(-radius,neck*cos);
      edge(curve,neck,radius);
      curve.bezierCurveTo(radius,(neck+span*.42)*cos,R,(neck+span*.12)*cos,R,shoulder*cos);
      edge(curve,shoulder,R,true);
      curve.bezierCurveTo(-R,(neck+span*.12)*cos,-radius,(neck+span*.42)*cos,-radius,neck*cos);
      curve.closePath();
      if(sin>0) disk(shoulder,R,amber);
      fill(ctx,curve,amber);
      fill(ctx,curve,gradient(ctx,[-R,0],[R,0],[
        [0,'#fffcee07'],[.15,'#fff2d848'],[.25,'#fff7c032'],[.29,'#ffffff06'],
        [.55,'#16090024'],[.8,'#12060154'],[.92,'#fff2d827'],[1,'#00000000']]));
      // A reflected strip follows the curve of the glass shoulder.
      if(cos>.1) {
        ctx.save();
        ctx.clip(curve);
        const shine=new Path2D();
        const arcY=shoulder*cos+R*sin*.39;
        shine.moveTo(-R*.98,arcY);
        shine.bezierCurveTo(-R*.97,arcY-span*.33*cos,-R*.70,arcY-span*.58*cos,-R*.42,arcY-span*.64*cos);
        shine.bezierCurveTo(-R*.69,arcY-span*.42*cos,-R*.77,arcY-span*.23*cos,-R*.8,arcY+span*.21*cos);
        shine.closePath();
        fill(ctx,shine,gradient(ctx,[-R,arcY],[-R*.44,arcY-span*.72*cos],[[0,'#ffdf9e10'],[.38,'#fff6ce89'],[1,'#fffce241']]));
        ctx.restore();
      }
      exposure(ctx,curve,light);
      const finishY=-h*.346;
      fill(ctx,band(finishY-.008*h,neck+.014*h,radius,radius*1.02),'#261004');
      const capR=radius*1.1;
      const top=-H, cap=band(top,finishY,capR);
      fill(ctx,cap,metal);
      ctx.save();
      ctx.clip(cap);
      for(let i=0;i<100;i++){
        const a=(i/100-.5)*PI+(yaw%(PI/100));
        const x=capR*Math.sin(a),z=capR*Math.cos(a);
        if(z<=0)continue;
        const start=top*cos+sin*z,stop=finishY*cos+sin*z;
        segment(ctx,[x,start],[x,stop],'#311c0991',Math.max(.025,z*.009));
        segment(ctx,[x+z*.011,start],[x+z*.011,stop],'#fffde378',Math.max(.02,z*.005));
      }
      ctx.restore();
      exposure(ctx,cap,light);
      fill(ctx,band(finishY-.019*h,finishY,capR),metal);
      fill(ctx,band(finishY-.002*h,finishY,capR),'#2a190766');
      if(sin<0)disk(finishY,capR,metal);
      if(sin>0){
        disk(top,capR,'#f8dfb0');
        disk(top,capR*.965,gradient(ctx,[-capR,top*cos-1],[capR,top*cos+2],[
          [0,'#c48f54'],[.26,'#fae9c1'],[.69,'#e3c393'],[1,'#a37039']]));
      }
    }
    if(sin>=0){ drawBody(); drawNeck(); }
    else {drawNeck(); drawBody(); disk(H,.93*R,'#281407'); disk(H,.79*R,amber);}
  }
  window.drawModel=(ctx,opts)=>{
    ctx.save();
    try {
      ctx.lineJoin='round';
      (opts.model==='bottle'?bottle:bag)(ctx,opts);
    } finally { ctx.restore(); }
  };
})();

