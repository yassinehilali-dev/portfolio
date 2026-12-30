// Orthographic renderer. Each panel has its own hinge and local print coordinates.
const mix=(a,b,t)=>a+(b-a)*t, clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
const add=(p,q,k=1)=>p.map((v,i)=>v+q[i]*k);
const turn=a=>[Math.cos(a),0,-Math.sin(a)];
const down=[0,1,0];

function carton(d,f){
  const {w,h,d:depth}=d, t=f*Math.PI/2, front=[-w/2,-h/2,depth*f/2];
  const layers=[];
  function panel(key,o,u,v,width,height,tab=false){
    layers.push({key,o,u,v,width,height,tab});
  }
  const right=add(front,turn(0),w),left=add(front,turn(-t),-depth);
  const back=add(right,turn(t),depth),end=add(back,turn(2*t),w);
  const topV=[0,Math.cos(t),Math.sin(t)],botV=[0,Math.cos(t),-Math.sin(t)];
  panel('front',front,turn(0),down,w,h);
  panel('right',right,turn(t),down,depth,h);
  panel('back',back,turn(2*t),down,w,h);
  panel('left',left,turn(-t),down,depth,h);
  panel('top',add(front,topV,-depth),turn(0),topV,w,depth);
  panel('bottom',add(front,down,h),turn(0),botV,w,depth);
  // The net includes tapered glue and dust tabs. Stow them before closing.
  const flap=Math.max(0,1-f*1.45);
  if(flap>0){
    const h2=Math.min(depth*.64,w*.4)*flap;
    for(const [o,u] of [[left,turn(-t)],[right,turn(t)]]){
      panel('',o,u,[0,-1,0],depth,h2,true);
      panel('',add(o,down,h),u,down,depth,h2,true)
    }
    panel('',end,down,turn(2*t),h,Math.min(12,depth*.25)*flap,true);
    panel('',add(front,topV,-depth),turn(0),topV.map(x=>-x),w,Math.min(13,depth*.25)*flap,true);
    panel('',add(add(front,down,h),botV,depth),turn(0),botV,w,Math.min(13,depth*.25)*flap,true)
  }
  return layers
}
function projection(yaw,pitch){
  const a=Math.cos(yaw),b=Math.sin(yaw),s=Math.sin(pitch),c=Math.cos(pitch);
  return ([x,y,z])=>[a*x+b*z,c*y+s*(a*z-b*x),c*(a*z-b*x)-s*y]
}
function paintCarton(ctx,d,panels,textures,f,zoom){
  for(const {key,o,u,v,width:w,height:h,tab,normal} of panels){
    if(Math.abs(normal)<.0002||(!tab&&normal<0&&f===1))continue;
    ctx.save();
    ctx.transform(u[0],u[1],v[0],v[1],o[0],o[1]);
    const path=new Path2D();
    if(tab){
      const inset=Math.min(w*.15,h*.32);
      path.moveTo(0,0);path.lineTo(inset,h);path.lineTo(w-inset,h);path.lineTo(w,0);path.closePath()
    }else path.rect(0,0,w,h);
    if(tab||normal<0){
      ctx.fillStyle=d.finish==='kraft'?'#c79863':tab?'#fffbf3':'#eedfd0';ctx.fill(path)
    }else{
      ctx.drawImage(textures[key],0,0,w,h);
      if(f>0){
        // Soft directional key light from the upper left.
        const nx=u[1]*v[2]-u[2]*v[1],ny=u[2]*v[0]-u[0]*v[2];
        const contrast=clamp((.115+.24*nx+.20*ny-.045*normal+.67*(1-d.light))*f,-.48,.68);
        const shade=ctx.createLinearGradient(0,0,w*.76,h);
        const col=v=>v<0?'rgba(255,250,232,'+(-v)+')':'rgba(35,13,6,'+v+')';
        shade.addColorStop(0,col(contrast-.07*f));shade.addColorStop(.6,col(contrast));shade.addColorStop(1,col(contrast+.065*f));
        ctx.fillStyle=shade;ctx.fillRect(0,0,w,h);
        if(d.finish==='gloss'){
          const gl=ctx.createLinearGradient(0,0,w,h*.28);
          const a=clamp(.45+nx*.5,.24,.76);
          gl.addColorStop(a-.24,'#ffffff00');gl.addColorStop(a,'#ffffff60');gl.addColorStop(a+.04,'#ffffff18');gl.addColorStop(a+.24,'#ffffff00');
          ctx.fillStyle=gl;ctx.fillRect(0,0,w,h)
        }
        ctx.strokeStyle='#30100030';ctx.lineWidth=.18;ctx.stroke(path);
        ctx.fillStyle='#fffdf350';ctx.fillRect(0,0,w,.24);ctx.fillRect(0,0,.22,h)
      }
    }
    if(f<.02){
      ctx.lineWidth=1.2/zoom;
      ctx.strokeStyle='#4b375d';ctx.stroke(path);ctx.strokeStyle='#9664e6';ctx.setLineDash([5/zoom,4/zoom]);
      ctx.beginPath();
      if(!tab){
        ctx.moveTo(0,0);ctx.lineTo(w,0);ctx.moveTo(0,h);ctx.lineTo(w,h);
        if(key==='front'||key==='right'||key==='back'){ctx.moveTo(w,0);ctx.lineTo(w,h)}
      }else{ctx.moveTo(0,0);ctx.lineTo(w,0)}
      ctx.stroke()
    }
    ctx.restore()
  }
}
function drawScene(canvas,d,view,tex,exporting=false,transparent=false){
  const ctx=canvas.getContext('2d'),W=canvas.width,H=canvas.height;
  ctx.clearRect(0,0,W,H);
  ctx.imageSmoothingQuality='high';
  if(exporting&&!transparent){ctx.fillStyle=d.bg;ctx.fillRect(0,0,W,H)}
  ctx.save();
  const {w,h,d:depth,model}=d;
  const f=model==='box'?view.fold:1;
  const yaw=view.yaw*f,pitch=view.pitch*f;
  const project=projection(yaw,pitch);
  let width,height,dx=0,dy=0,panels;
  if(model==='box'){
    let x=[],y=[];
    panels=carton(d,f).map(panel=>{
      const o=project(panel.o),u=project(panel.u),v=project(panel.v);
      const normal=u[0]*v[1]-u[1]*v[0];
      for(const a of [0,panel.width])for(const b of [0,panel.height]){
        const pt=add(add(o,u,a),v,b);x.push(pt[0]);y.push(pt[1])
      }
      return {...panel,o,u,v,normal,z:o[2]+u[2]*panel.width*.5+v[2]*panel.height*.5};
    }).sort((a,b)=>a.z-b.z);
    width=Math.max(...x)-Math.min(...x);height=Math.max(...y)-Math.min(...y);
    dx=-(Math.max(...x)+Math.min(...x))/2;dy=-(Math.max(...y)+Math.min(...y))/2;
  }else{
    width=model==='bag'?Math.hypot(w,depth):w;
    height=h;
  }
  const maxH=h*.965+(model==='bag'?depth:model==='box'?Math.hypot(w,depth):w)*.265;
  const maxW=model==='bottle'?w:Math.hypot(w,depth);
  const mobile=canvas.clientHeight&&canvas.clientHeight<495;
  const ratio=exporting?.77:mobile?.665:.702;
  const regular=Math.min(W*.80/maxW,H*ratio/maxH,W*.91/width,H*(mobile?.70:.76)/height);
  const framed=Math.min(W*.88/width,H*(mobile?.66:.71)/height);
  const zoom=view.zoom*mix(framed,regular,f);
  ctx.translate(W*.5,H*(exporting?.49:.5));ctx.scale(zoom,zoom);
  if(d.shadow&&f>0){
    ctx.save();
    const fullW=model==='box'?Math.abs(Math.cos(yaw))*w+Math.abs(Math.sin(yaw))*depth:width;
    const by=model==='box'?height*.467:model==='bag'?h*.48:h*.482;
    ctx.translate(fullW*.061,by);ctx.scale(fullW*.82,Math.max(w*.12,depth*.25));
    const shade=ctx.createRadialGradient(0,0,.01,0,0,1);
    shade.addColorStop(0,'#2a170daf');shade.addColorStop(.32,'#35160069');shade.addColorStop(.7,'#32190726');shade.addColorStop(1,'#2a1e1200');
    ctx.globalAlpha=f*f*.82;ctx.fillStyle=shade;ctx.fillRect(-1,-1,2,2);
    ctx.restore()
  }
  if(model==='box'){
    ctx.translate(dx,dy);paintCarton(ctx,d,panels,tex,f,zoom)
  }else window.drawModel(ctx,{...d,yaw,pitch,textures:tex});
  ctx.restore()
}
