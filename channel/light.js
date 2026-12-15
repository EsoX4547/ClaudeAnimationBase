// Lighting pass helpers: glow (bloom), god rays, rim light, sparkles, grade. Canvas2D.
function mk(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
// rim light on any drawn layer: pixels whose neighbour toward the light is empty
function rimLayer(src,dx,dy,col,alpha){const w=src.width,h=src.height,S=mk(w,h),s=S.getContext('2d');
 s.drawImage(src,0,0);s.globalCompositeOperation='source-in';s.fillStyle=col;s.fillRect(0,0,w,h);
 const R=mk(w,h),r=R.getContext('2d');r.drawImage(S,0,0);r.globalCompositeOperation='destination-out';r.drawImage(S,dx,dy);
 return {canvas:R,alpha};}
// bloom: blur bright copy and add it back
function bloom(ctx,src,blur,strength){ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=strength;ctx.filter=`blur(${blur}px)`;ctx.drawImage(src,0,0);ctx.restore();}
function godRays(ctx,sx,sy,n,len,col,alpha,seed){let s=seed;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
 ctx.save();ctx.globalCompositeOperation='screen';
 for(let i=0;i<n;i++){const a=-0.15+i/n*1.25+rnd()*0.05, w=0.02+rnd()*0.05, L=len*(0.6+rnd()*0.4);
  const g=ctx.createLinearGradient(sx,sy,sx+Math.cos(a)*L,sy+Math.sin(a)*L);g.addColorStop(0,col.replace('A',alpha*(0.5+rnd()*0.5)));g.addColorStop(1,col.replace('A',0));
  ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(sx+Math.cos(a-w)*L,sy+Math.sin(a-w)*L);ctx.lineTo(sx+Math.cos(a+w)*L,sy+Math.sin(a+w)*L);ctx.fill();}
 ctx.restore();}
function sparkle(ctx,x,y,r,col){ctx.save();ctx.globalCompositeOperation='screen';ctx.fillStyle=col;
 ctx.beginPath();ctx.moveTo(x,y-r);ctx.lineTo(x+r*.18,y-r*.18);ctx.lineTo(x+r,y);ctx.lineTo(x+r*.18,y+r*.18);ctx.lineTo(x,y+r);ctx.lineTo(x-r*.18,y+r*.18);ctx.lineTo(x-r,y);ctx.lineTo(x-r*.18,y-r*.18);ctx.fill();
 ctx.filter=`blur(${r*.5}px)`;ctx.globalAlpha=.8;ctx.beginPath();ctx.arc(x,y,r*.45,0,7);ctx.fill();ctx.restore();}
