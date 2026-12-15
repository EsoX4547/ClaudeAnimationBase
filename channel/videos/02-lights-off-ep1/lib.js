// Lights Off ep1: night-world library. Same locked surface style (lineless, faceted, hard 2-3 tone cel shading).
Object.assign(EXPR,{
 alert:{bt:.22,br:-3,eo:1.1,m:'flat',sm:-.35},
 scared:{bt:-.28,br:14,eo:1.3,m:'flat',sm:-.5},
 soft:{bt:-.08,br:3,eo:.78,m:'flat',sm:.55},
 tired:{bt:-.1,br:-2,eo:.62,m:'flat',sm:-.15},
});
const W=1080,H=1920;
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)), ease=t=>{t=cl(t);return t*t*(3-2*t)}, eo=t=>{t=cl(t);return 1-Math.pow(1-t,3)}, ei=t=>{t=cl(t);return t*t*t};
const lerp=(a,b,t)=>a+(b-a)*t;
const pop=(t,k=10,w=22)=>t<=0?0:1-Math.exp(-k*t)*Math.cos(w*t);
function Q(ctx,pts,col){ctx.fillStyle=col;ctx.beginPath();for(let i=0;i<pts.length;i+=2)i?ctx.lineTo(pts[i],pts[i+1]):ctx.moveTo(pts[i],pts[i+1]);ctx.closePath();ctx.fill();}
function R(ctx,x0,y0,w,h,col){ctx.fillStyle=col;ctx.fillRect(x0,y0,w,h);}
function rng(seed){let s=seed%2147483647||7;return()=>(s=(s*16807)%2147483647)/2147483647;}
// ---- light registry (screen space) for the bloom pass
let LIGHTS=[],EYES=[];
function scr(ctx,lx,ly){const m=ctx.getTransform();return [m.a*lx+m.c*ly+m.e,m.b*lx+m.d*ly+m.f,Math.hypot(m.a,m.b)];}
function regLight(ctx,lx,ly,r,col,a=1){const [sx,sy,k]=scr(ctx,lx,ly);LIGHTS.push([sx,sy,r*k,col,a]);}
// ---- palette
const N={sky:['#14182E','#181c36','#1c2140','#1F2542'],bA:'#262B3D',bB:'#323850',bC:'#1d2131',bD:'#3b4260',win:'#0c0e17',
 road:'#1e2130',road2:'#23273a',walk:'#2b3042',teal:'#5E9EA6',sod:'#D9C86A',sod2:'#b9ab55',amber:'#E8A04A',paint:'#ecebe2'};
// ---- sky + moon
function nightSky(ctx,y0=300){[[N.sky[0],-4000],[N.sky[1],y0],[N.sky[2],y0+220],[N.sky[3],y0+400]].forEach(([c,y])=>R(ctx,-4000,y,12000,8000,c));}
function moon(ctx,mx,my,r){[[3.2,'rgba(94,158,166,.10)'],[2.3,'rgba(120,180,186,.14)'],[1.6,'rgba(160,205,205,.20)']].forEach(([k,c])=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(mx,my,r*k,0,7);ctx.fill();});
 ctx.fillStyle='#dfe9e3';ctx.beginPath();ctx.arc(mx,my,r,0,7);ctx.fill();
 Q(ctx,[mx+r*.2,my-r*.5,mx+r*.55,my-r*.2,mx+r*.4,my+r*.3,mx+r*.05,my+r*.1],'#c8d6d0');Q(ctx,[mx-r*.5,my+r*.2,mx-r*.2,my+r*.45,mx-r*.45,my+r*.6],'#c8d6d0');
 regLight(ctx,mx,my,r*1.05,'#cfe6e2',.7);}
// building row: flat fronts with a moonlit side strip (moon from the left), black windows
function bRow(ctx,seed,x0,x1,base,hmin,hmax,cols,o={}){const r=rng(seed);let bx=x0;
 while(bx<x1){const w=o.wmin?lerp(o.wmin,o.wmax,r()):lerp(120,260,r()),h=lerp(hmin,hmax,r());
  R(ctx,bx,base-h,w,h+4,cols[0]); R(ctx,bx,base-h,Math.max(6,w*.08),h+4,cols[1]); R(ctx,bx+w*.92,base-h,w*.08,h+4,cols[2]||cols[0]);
  if(r()<.35){R(ctx,bx+w*.2,base-h-30,w*.25,30,cols[0]);R(ctx,bx+w*.2,base-h-30,w*.04,30,cols[1]);}
  if(r()<.3){Q(ctx,[bx+w*.6,base-h,bx+w*.62,base-h-70,bx+w*.64,base-h],cols[0]);}
  if(o.win!==false){const ww=o.ww||14,wh=o.wh||20,gx=o.gx||30,gy=o.gy||38;
   for(let yy=base-h+30;yy<base-40;yy+=gy)for(let xx=bx+18;xx<bx+w-18;xx+=gx){if(r()<.15)continue;R(ctx,xx,yy,ww,wh,o.winCol||N.win);
    if(o.lit&&r()<o.lit)R(ctx,xx,yy,ww,wh*.4,o.winLit||'#2c3350');}}
  bx+=w+(o.gap||0)*r();}
}
// ---- streetlight (lamp head registers a light when on)
function streetlight(ctx,px,py,h,dir,on,o={}){const ax=px+dir*h*(o.arm||.24),ay=py-h;
 Q(ctx,[px-9,py,px+9,py,px+6,ay+20,px-6,ay+20],'#2a2f40');Q(ctx,[px-9,py,px-3,py,px-2,ay+20,px-6,ay+20],'#3e465e');
 Q(ctx,[px-22,py,px+22,py,px+16,py-40,px-16,py-40],'#252a3a');
 Q(ctx,[px-5,ay+24,px+5,ay+20,ax+8*dir,ay-2,ax-2*dir,ay-12],'#2a2f40');Q(ctx,[px-5,ay+24,px+5,ay+20,ax+8*dir,ay-2,ax+8*dir,ay+4],'#20242f');
 Q(ctx,[ax-34,ay-8,ax+34,ay-8,ax+26,ay+10,ax-26,ay+10],'#30364a');Q(ctx,[ax-34,ay-8,ax+34,ay-8,ax+30,ay-16,ax-30,ay-16],'#434b66');
 const lc=on>0.02?`rgba(244,236,170,${.35+.65*on})`:'#3a3f4e';Q(ctx,[ax-24,ay+10,ax+24,ay+10,ax+16,ay+18,ax-16,ay+18],lc);
 if(on>0.02){regLight(ctx,ax,ay+14,34,'#f4ecaa',on);if(o.pool!==false)LAMPS.push([...scr(ctx,ax,ay+16),...scr(ctx,o.gx??ax,o.gy??py).slice(0,2),on,o.cone??1]);}
 return [ax,ay+16];}
let LAMPS=[];
// flat stepped pool of light on the ground (surface stays hard-edged; the bloom comes from the cone/lamp)
function pool(ctx,cx,cy,rx,ry,on){if(on<=.02)return;ctx.save();ctx.globalCompositeOperation='screen';
 [[1,'rgba(150,140,60,A)',.22],[.72,'rgba(190,180,80,A)',.25],[.45,'rgba(220,210,110,A)',.28]].forEach(([k,c,a])=>{ctx.fillStyle=c.replace('A',a*on);ctx.beginPath();ctx.ellipse(cx,cy,rx*k,ry*k,0,0,7);ctx.fill();});ctx.restore();}
// painted words on the asphalt (foreshortened)
function paintWords(ctx,cx,cy,sc,sy,a,lit){ctx.save();ctx.translate(cx,cy);ctx.scale(sc,sc*sy);ctx.globalAlpha=a;ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.font='118px Hand';const col=lit?'#efeed8':'#8a8f9c';ctx.fillStyle=col;
 ctx.fillText('JUNO,',-4,-70);ctx.fillText('COME HOME',0,70);
 const r=rng(91);ctx.fillStyle=col;for(let i=0;i<6;i++){const dx=lerp(-280,280,r()),dy=r()<.4?-22:118,L=10+r()*26;ctx.fillRect(dx,dy,7,L);ctx.beginPath();ctx.arc(dx+3.5,dy+L,6,0,7);ctx.fill();}
 ctx.restore();
 if(lit&&a>.5){const r2=rng(17);for(let i=0;i<3;i++){GLINTS.push([...scr(ctx,cx+lerp(-260,260,r2())*sc,cy+lerp(-60,70,r2())*sc*sy).slice(0,2),10+r2()*10]);}}}
let GLINTS=[];
// ---- dead car (side view), door open option
function car(ctx,cx,cy,s,dir,o={}){ctx.save();ctx.translate(cx,cy);ctx.scale(s*dir,s);
 const b=o.col||['#3a3f52','#2c3040','#4d5470'];
 Q(ctx,[-200,-20,-205,-80,-150,-95,-90,-160,70,-160,130,-95,205,-85,210,-20],b[0]);
 Q(ctx,[-200,-20,-205,-55,210,-55,210,-20],b[1]);Q(ctx,[-150,-95,-90,-160,-70,-160,-120,-95],b[2]);
 Q(ctx,[-80,-148,-10,-148,-10,-100,-120,-100],'#151826');Q(ctx,[5,-148,62,-148,110,-100,5,-100],'#151826');
 if(o.door){Q(ctx,[5,-150,-20,-170,-40,-40,5,-25],b[2]);Q(ctx,[5,-150,-12,-162,-30,-40,5,-30],b[0]);}
 for(const wx of [-130,130]){ctx.fillStyle='#111320';ctx.beginPath();ctx.arc(wx,-20,38,0,7);ctx.fill();ctx.fillStyle='#3a3f52';ctx.beginPath();ctx.arc(wx,-20,15,0,7);ctx.fill();}
 if(o.glint)GLINTS.push([...scr(ctx,-180,-80).slice(0,2),o.glint]);
 ctx.restore();}
// ---- The Drawn: thin humanoid, head down by default; eyes are faint glowing specks
const DCOL=[['#4a4f5c','#363a45'],['#55463d','#3e332c'],['#2f3a52','#232b3d'],['#4f4a44','#3a3632'],['#3d4a48','#2c3634']];
function drawn(ctx,o){const s=o.s||1,c=DCOL[(o.c||0)%DCOL.length],sw=o.sway||0,hu=o.head||0,wk=o.walk;
 ctx.save();ctx.translate(o.x,o.y);ctx.scale(s*(o.flip?-1:1),s);ctx.rotate(sw*.05);
 const lg=wk==null?0:Math.sin(wk)*.28;
 const leg=(lx,a,col)=>{ctx.save();ctx.translate(lx,-470);ctx.rotate(a);Q(ctx,[-22,0,22,0,16,470,-16,470],col);Q(ctx,[-20,455,30,455,34,470,-20,470],'#1a1c24');ctx.restore();};
 leg(-30,lg,c[1]);leg(30,-lg,c[0]);
 Q(ctx,[-78,-800,78,-800,84,-440,-84,-440],c[0]);Q(ctx,[20,-800,78,-800,84,-440,30,-440],c[1]);
 Q(ctx,[-30,-800,30,-800,0,-740],'#2a2c34');
 const arm=(ax,a,col)=>{ctx.save();ctx.translate(ax,-785);ctx.rotate(a);Q(ctx,[-18,0,18,0,15,360,-15,360],col);Q(ctx,[-14,350,14,350,12,410,-12,410],'#7c807e');ctx.restore();};
 arm(-80,.06-lg*.6,c[0]);arm(80,-.06+lg*.6,c[1]);
 // head: down = tilted forward (lower, face hidden); up = lifted
 ctx.save();ctx.translate(0,-805);ctx.rotate(-hu*.05);const hy=lerp(40,-10,hu);
 Q(ctx,[-12,0,12,0,10,-40,-10,-40],'#6e7270');
 ctx.translate(lerp(14,0,hu),hy);
 Q(ctx,[-54,-60,-58,-130,-30,-170,30,-170,58,-130,54,-60,24,-34,-24,-34],'#8d918f');
 Q(ctx,[10,-170,30,-170,58,-130,54,-60,24,-34,14,-40,30,-100],'#6e7270');
 const fs=lerp(.75,.35,hu);Q(ctx,[-54,-60-90*fs,54,-60-90*fs,54,-60,24,-34,-24,-34,-54,-60],'rgba(20,22,32,.78)');
 Q(ctx,[-58,-130,-30,-178,30,-178,60,-130,50,-150,-50,-150],'#2c2a2c');
 const ey=lerp(-78,-104,hu),ea=o.eyes??1;
 if(ea>0){for(const ex of [-20,20]){ctx.fillStyle=`rgba(225,236,226,${.9*ea})`;ctx.fillRect(ex-5,ey-3,10,6);const p=scr(ctx,ex,ey);EYES.push([p[0],p[1],Math.max(3,9*p[2]),ea]);}}
 ctx.restore();ctx.restore();}
// eyes only (in the dark)
function eyePair(ctx,ex,ey,s,a){ctx.fillStyle=`rgba(225,236,226,${.9*a})`;ctx.fillRect(ex-24*s,ey-3*s,10*s,6*s);ctx.fillRect(ex+14*s,ey-3*s,10*s,6*s);
 EYES.push([...scr(ctx,ex-19*s,ey).slice(0,2),Math.max(3,9*s*scr(ctx,0,0)[2]),a]);EYES.push([...scr(ctx,ex+19*s,ey).slice(0,2),Math.max(3,9*s*scr(ctx,0,0)[2]),a]);}
// ---- Juno, side view (faces right). o: x,y,s,flip,tail(rad offset),ears(0 up..1 flat),head(-1..1),growl,walk(phase|null),hack
const JC={c:['#3d4048','#2b2d34','#5a5e68'],ch:['#9a9ea5','#7a7e86'],w:'#e6e3da',eye:'#E8A04A',nose:'#101114',col:'#a1443a',col2:'#7d3029',tag:'#d0a84c'};
function juno(ctx,o){const s=o.s||1,wk=o.walk,lg=wk==null?0:Math.sin(wk)*.4,ear=o.ears||0,hk=o.hack||0;
 ctx.save();ctx.translate(o.x,o.y);ctx.scale(s*(o.flip?-1:1),s);
 const leg=(lx,ly,a,col,white)=>{ctx.save();ctx.translate(lx,ly);ctx.rotate(a);Q(ctx,[-20,0,20,0,15,150,-13,150],col);Q(ctx,[-15,140,22,140,26,160,-15,160],white?JC.w:col);if(!white)Q(ctx,[4,0,20,0,15,150,6,150],JC.c[1]);ctx.restore();};
 leg(-120,-150,-lg,JC.c[1]);leg(105,-150,lg,JC.c[1]);
 // tail
 ctx.save();ctx.translate(-168,-255);ctx.rotate(-2.35+(o.tail||0));Q(ctx,[0,-22,60,-26,120,-16,170,0,120,18,60,24,0,22],JC.c[0]);Q(ctx,[0,6,60,10,120,8,170,0,120,18,60,24,0,22],JC.c[1]);
 Q(ctx,[30,-24,44,-40,58,-25],JC.c[0]);Q(ctx,[90,-20,106,-36,118,-17],JC.c[0]);Q(ctx,[130,-12,160,-14,150,-4],JC.c[2]);ctx.restore();
 // body
 Q(ctx,[-175,-175,-178,-250,-150,-285,-60,-298,40,-292,110,-300,150,-250,140,-160,100,-145,0,-138,-120,-148],JC.c[0]);
 Q(ctx,[-175,-175,-178,-210,-60,-200,60,-195,140,-200,140,-160,100,-145,0,-138,-120,-148],JC.c[1]);
 Q(ctx,[-150,-285,-60,-298,-20,-296,-120,-262],JC.c[2]);
 const zz=[];for(let i=0;i<=9;i++){const xx=lerp(-160,110,i/9);zz.push(xx,(i%2?-312-hk*26:-294)-(i===0?-10:0));}zz.push(110,-286,-160,-276);Q(ctx,zz,JC.c[0]);
 for(let i=0;i<5;i++)Q(ctx,[lerp(-140,90,i/4),-150,lerp(-128,102,i/4),-128,lerp(-116,114,i/4),-150],JC.c[1]);
 Q(ctx,[105,-285,150,-252,142,-165,100,-152,120,-220],JC.ch[0]);Q(ctx,[120,-220,142,-165,100,-152],JC.ch[1]);
 leg(-95,-150,lg*.9,JC.c[0]);leg(125,-155,-lg*.9,JC.c[0],true);
 // neck + head
 Q(ctx,[90,-290,150,-380,200,-340,150,-250],JC.c[0]);
 ctx.save();ctx.translate(170,-340);ctx.rotate(-(o.head||0)*.3);ctx.translate(-170,340);
 // ears (far ear first)
 const earT=(bx,by,col,notch)=>{const tx=lerp(bx-10,bx-80,ear),ty=lerp(by-75,by-12,ear);
  const pts=[bx-14,by,tx,ty,bx+18,by+2];if(notch){const mx=lerp(bx-14,tx,.72),my=lerp(by,ty,.72),nx=lerp(bx+18,tx,.72),ny=lerp(by+2,ty,.72);Q(ctx,[bx-14,by,mx,my,(mx+nx)/2+6,(my+ny)/2+10,nx,ny,bx+18,by+2],col);Q(ctx,[lerp(mx,tx,.4)-2,lerp(my,ty,.4),tx,ty,lerp(nx,tx,.4),lerp(ny,ty,.4)],col);}else Q(ctx,pts,col);};
 earT(172,-392,JC.c[1],false);
 Q(ctx,[125,-385,165,-412,225,-402,262,-372,298,-352,300,-326,262,-310,200,-298,150,-310,128,-345],JC.c[0]);
 Q(ctx,[200,-330,262,-345,300,-330,300,-326,262,-310,200,-298],JC.c[1]);
 Q(ctx,[165,-412,225,-402,215,-388,170,-394],JC.c[2]);
 Q(ctx,[280,-360,302,-354,304,-336,286,-334],JC.nose);
 if(o.growl){const g=o.growl;Q(ctx,[248,-318,290,-326,290,-318+6*g,250,-312+6*g],'#ecead8');Q(ctx,[240,-320,295,-330,292,-324,244,-316],JC.c[1]);}
 ctx.fillStyle=JC.eye;ctx.beginPath();ctx.moveTo(214,-372);ctx.lineTo(234,-378);ctx.lineTo(236,-366);ctx.lineTo(218,-362);ctx.fill();
 ctx.fillStyle='#1a1006';ctx.fillRect(225,-374,7,9);regLight(ctx,225,-370,7,'#f0b060',.5);
 earT(150,-395,JC.c[0],true);
 ctx.restore();
 // collar + tag
 Q(ctx,[118,-318,158,-352,174,-336,134,-300],JC.col);Q(ctx,[118,-318,140,-336,146,-328,124,-308],JC.col2);
 const tg=o.tagSwing||0;ctx.save();ctx.translate(140,-305);ctx.rotate(tg);Q(ctx,[-3,0,3,0,3,14,-3,14],'#8a7a50');
 ctx.fillStyle=JC.tag;ctx.beginPath();for(let i=0;i<8;i++){const a=i/8*6.283;ctx.lineTo(Math.cos(a)*16,26+Math.sin(a)*16);}ctx.fill();Q(ctx,[-12,22,0,12,10,18,-4,30],'#ecca6c');
 if(o.tagGlint)GLINTS.push([...scr(ctx,-4,20).slice(0,2),o.tagGlint]);ctx.restore();
 ctx.restore();}
// Juno curled (lying, side), for the flashback
function junoCurl(ctx,o){ctx.save();ctx.translate(o.x,o.y);ctx.scale(o.s,o.s);
 Q(ctx,[-200,0,-215,-80,-160,-150,-40,-175,90,-160,170,-110,190,-40,180,0],JC.c[0]);
 Q(ctx,[-200,0,-210,-40,0,-60,190,-40,180,0],JC.c[1]);Q(ctx,[-160,-150,-40,-175,10,-170,-110,-130],JC.c[2]);
 for(let i=0;i<6;i++)Q(ctx,[lerp(-170,120,i/5),-150-((i*37)%20),lerp(-150,140,i/5),-178,lerp(-130,160,i/5),-150],JC.c[0]);
 Q(ctx,[-210,-10,-120,-40,40,-30,120,-20,110,0,-200,0],JC.c[1]);// tail around
 Q(ctx,[120,-60,250,-40,250,0,120,0],JC.c[0]);Q(ctx,[200,-20,262,-18,262,0,200,0],JC.w);
 Q(ctx,[100,-120,160,-150,240,-130,290,-95,292,-62,240,-50,150,-60],JC.c[0]);Q(ctx,[200,-80,292,-80,292,-62,240,-50,160,-62],JC.c[1]);
 Q(ctx,[278,-96,296,-92,296,-76,280,-76],JC.nose);
 Q(ctx,[150,-140,120,-210,180,-150],JC.c[1]);Q(ctx,[175,-145,160,-215,205,-148],JC.c[0]);
 ctx.fillStyle=o.eyeOpen?JC.eye:JC.c[1];ctx.fillRect(210,-112,o.eyeOpen?16:18,o.eyeOpen?10:3);
 Q(ctx,[120,-70,150,-120,168,-112,140,-62],JC.col);
 ctx.restore();}
// Juno front (head + chest), for the window shot
function junoFront(ctx,o){ctx.save();ctx.translate(o.x,o.y);ctx.scale(o.s,o.s);const ear=o.ears||0;
 Q(ctx,[-120,0,-110,-140,-70,-200,70,-200,110,-140,120,0],JC.c[0]);Q(ctx,[40,-200,70,-200,110,-140,120,0,50,0],JC.c[1]);
 Q(ctx,[-50,-170,50,-170,40,0,-40,0],JC.ch[0]);Q(ctx,[10,-170,50,-170,40,0,10,0],JC.ch[1]);
 Q(ctx,[-80,-200,80,-200,70,-180,-70,-180],JC.col);Q(ctx,[20,-200,80,-200,70,-180,20,-180],JC.col2);
 ctx.fillStyle=JC.tag;ctx.beginPath();for(let i=0;i<8;i++){const a=i/8*6.283;ctx.lineTo(Math.cos(a)*18,-160+Math.sin(a)*18);}ctx.fill();Q(ctx,[-14,-164,0,-174,12,-168,-4,-154],'#ecca6c');
 if(o.tagGlint)GLINTS.push([...scr(ctx,-4,-166).slice(0,2),o.tagGlint]);
 ctx.save();ctx.translate(0,-250);ctx.rotate(o.tilt||0);
 for(const s of [-1,1]){const tx=s*lerp(70,130,ear),ty=lerp(-170,-90,ear);
  Q(ctx,[s*40,-110,tx,ty,s*100,-70],s<0?JC.c[0]:JC.c[1]);if(s<0)Q(ctx,[lerp(s*40,tx,.68)-6,lerp(-110,ty,.68)+4,lerp(s*100,tx,.68)+2,lerp(-70,ty,.68)+6,lerp(s*70,tx,.7)+8,lerp(-90,ty,.7)+14],N.sky[2]);}
 Q(ctx,[-100,-60,-90,-120,-40,-140,40,-140,90,-120,100,-60,70,10,40,40,-40,40,-70,10],JC.c[0]);
 Q(ctx,[20,-140,40,-140,90,-120,100,-60,70,10,40,40,10,40,40,-40],JC.c[1]);
 Q(ctx,[-40,-140,0,-150,40,-140,0,-110],JC.c[2]);
 Q(ctx,[-40,0,40,0,46,50,0,70,-46,50],JC.ch[0]);Q(ctx,[0,0,40,0,46,50,0,70],JC.ch[1]);
 Q(ctx,[-20,24,20,24,16,44,-16,44],JC.nose);
 if(o.growl){Q(ctx,[-26,56,26,56,22,64,-22,64],'#ecead8');}
 for(const s of [-1,1]){ctx.fillStyle=JC.eye;Q(ctx,[s*28,-56,s*56,-62,s*56,-46,s*30,-42],JC.eye);ctx.fillStyle='#1a1006';ctx.fillRect(s*42-4,-58,8,12);regLight(ctx,s*42,-52,8,'#f0b060',.55);}
 ctx.restore();
 ctx.restore();}
// ---- Enes from behind (back view), same palette as the rig; with backpack
function backChar(ctx,o){const s=o.s||1;ctx.save();ctx.translate(o.x,o.y);ctx.scale(s,s);const wk=o.walk,lg=wk==null?0:Math.sin(wk)*8;
 for(const sd of [-1,1]){const yo=sd*lg;
  Q(ctx,[sd*4,-472,sd*132,-472,sd*138,-300,sd*128,-140,sd*108,-70+yo,sd*28,-70+yo,sd*14,-150,sd*10,-300],C.pants[sd<0?0:1]);
  Q(ctx,[sd*4,-472,sd*40,-472,sd*44,-300,sd*40,-150,sd*30,-70+yo,sd*28,-70+yo,sd*14,-150,sd*10,-300],C.pants[1]);
  Q(ctx,[sd*24,-100+yo,sd*112,-100+yo,sd*118,-74+yo,sd*104,-56+yo,sd*30,-56+yo],C.pants[0]);
  Q(ctx,[sd*24,-56+yo,sd*106,-56+yo,sd*112,-6+yo,sd*20,-6+yo],C.shoe[1]);Q(ctx,[sd*20,-14+yo,sd*112,-14+yo,sd*112,2+yo,sd*20,2+yo],C.shoe[2]);}
 Q(ctx,[-160,-740,160,-740,162,-600,156,-430,-156,-430,-162,-600],C.shirt[0]);Q(ctx,[30,-740,160,-740,162,-600,156,-430,40,-430],C.shirt[1]);
 Q(ctx,[-160,-740,-140,-740,-144,-430,-156,-430,-162,-600],C.shirt[2]);
 for(const sd of [-1,1]){ctx.save();ctx.translate(sd*150,-728);ctx.rotate(-sd*(o.arm||.08));Q(ctx,[-34,-10,34,-10,36,142,-36,142],sd<0?C.shirt[0]:C.shirt[1]);
  Q(ctx,[-27,140,27,140,22,300,-22,300],sd<0?C.skin[0]:C.skin[1]);Q(ctx,[-22,296,22,296,20,350,-20,350],sd<0?C.skin[0]:C.skin[1]);ctx.restore();}
 // backpack
 Q(ctx,[-100,-700,100,-700,112,-470,-112,-470],'#4f5233');Q(ctx,[30,-700,100,-700,112,-470,40,-470],'#3c3f27');Q(ctx,[-100,-700,100,-700,90,-730,-90,-730],'#62653f');
 Q(ctx,[-80,-560,80,-560,80,-540,-80,-540],'#3c3f27');Q(ctx,[-120,-740,-96,-740,-100,-600,-124,-600],'#3c3f27');Q(ctx,[96,-740,120,-740,124,-600,100,-600],'#2e301e');
 // neck + head from behind
 Q(ctx,[-30,-805,30,-805,32,-740,-32,-740],C.skin[1]);
 ctx.save();ctx.translate(0,-725);ctx.scale(1.12,1.12);
 Q(ctx,[-92,-120,-104,-118,-104,-92,-92,-76],C.skin[0]);Q(ctx,[92,-120,104,-118,104,-92,92,-76],C.skin[1]);
 Q(ctx,[-100,-110,-110,-200,-60,-262,60,-262,110,-200,100,-110,60,-70,-60,-70],C.hair[0]);Q(ctx,[30,-262,60,-262,110,-200,100,-110,60,-70,40,-80],C.hair[1]);
 const r=rng(5);for(let i=0;i<22;i++){const a=r()*6.283,rr=r()*95,cx=Math.cos(a)*rr*.9,cy=-170+Math.sin(a)*rr*.9;const sz=22+r()*10;
  const pts=[];for(let k=0;k<7;k++){const b=k/7*6.283+i;pts.push(cx+Math.cos(b)*sz,cy+Math.sin(b)*sz*.9);}Q(ctx,pts,cx>30?C.hair[1]:cx<-30?C.hair[2]:C.hair[0]);}
 ctx.restore();ctx.restore();}
// ---- layers + night tint + rim
function mk(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function tintLayer(L,col){const g=L.getContext('2d');g.save();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-atop';g.fillStyle=col;g.fillRect(0,0,W,H);g.restore();return L;}
function rimL(src,dx,dy,col){const S=mk(W,H),s=S.getContext('2d');s.drawImage(src,0,0);s.globalCompositeOperation='source-in';s.fillStyle=col;s.fillRect(0,0,W,H);
 const Rr=mk(W,H),r=Rr.getContext('2d');r.drawImage(S,0,0);r.globalCompositeOperation='destination-out';r.drawImage(S,dx,dy);return Rr;}
// draw a set of figure-drawing callbacks into one layer under camera transform, tint it, rim it, composite it
function figLayer(ctx,cam,fns,tint,rims){const L=mk(W,H),g=L.getContext('2d');setCam(g,cam);fns.forEach(f=>f(g));tintLayer(L,tint);
 ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(L,0,0);
 (rims||[]).forEach(([dx,dy,col,a])=>{const Rr=rimL(L,dx,dy,col);ctx.globalAlpha=a;ctx.drawImage(Rr,0,0);ctx.globalAlpha=1;RIMS.push([Rr,a]);});
 ctx.restore();return L;}
let RIMS=[];
function setCam(ctx,cm){ctx.setTransform(cm.z,0,0,cm.z,W/2-cm.cx*cm.z,H/2-cm.cy*cm.z);}
// ---- final light pass: lamp cones, bloom on registered lights / eyes / rims, glints, dust, grade
function lightPass(t,o={}){const x=ctx0;x.setTransform(1,0,0,1,0,0);
 LAMPS.forEach(([lx,ly,lk,gx,gy,on,cone])=>{if(!cone)return;x.save();x.globalCompositeOperation='screen';const hgt=gy-ly,wd=hgt*.62;
  const g=x.createLinearGradient(lx,ly,lx,gy);g.addColorStop(0,`rgba(230,220,130,${.30*on*cone})`);g.addColorStop(1,`rgba(230,220,130,${.04*on*cone})`);
  x.fillStyle=g;x.beginPath();x.moveTo(lx-20*lk,ly);x.lineTo(lx+20*lk,ly);x.lineTo(gx+wd,gy);x.lineTo(gx-wd,gy);x.fill();
  const r=rng(31+Math.round(lx));for(let i=0;i<22;i++){const f=r(),px=lerp(lx,gx,f)+lerp(-1,1,r())*wd*f*.9+Math.sin(t*.8+i)*10,py=ly+f*hgt-((t*14+i*29)%50);
   x.fillStyle=`rgba(250,240,170,${(.25+r()*.5)*on*cone})`;x.beginPath();x.arc(px,py,(1.5+r()*3.5)*Math.max(.6,lk),0,7);x.fill();}
  x.restore();});
 const B=mk(W,H),b=B.getContext('2d');
 LIGHTS.forEach(([lx,ly,r,c,a])=>{b.globalAlpha=a;b.fillStyle=c;b.beginPath();b.arc(lx,ly,r,0,7);b.fill();});b.globalAlpha=1;
 EYES.forEach(([ex,ey,r,a])=>{b.globalAlpha=a*.9;b.fillStyle='#cfe3d8';b.beginPath();b.arc(ex,ey,r,0,7);b.fill();});b.globalAlpha=1;
 RIMS.forEach(([Rr,a])=>{b.globalAlpha=a*.6;b.drawImage(Rr,0,0);});b.globalAlpha=1;
 (o.extra||[]).forEach(f=>f(b));
 bloom(x,B,70,.75);bloom(x,B,22,.75);bloom(x,B,6,.5);
 GLINTS.forEach(([gx,gy,r])=>sparkle(x,gx,gy,r,'#fff6d0'));
 // grade: cool night lift + vignette (warm if o.warm)
 x.save();x.globalCompositeOperation='soft-light';x.fillStyle=o.warm?'rgba(255,170,90,.25)':o.flash?'rgba(200,180,150,.35)':'rgba(60,90,150,.30)';x.fillRect(0,0,W,H);x.restore();
 const v=x.createRadialGradient(W/2,H*.5,H*.28,W/2,H*.5,H*.78);v.addColorStop(0,'rgba(5,6,14,0)');v.addColorStop(1,`rgba(5,6,14,${o.vig??.6})`);x.fillStyle=v;x.fillRect(0,0,W,H);
}
