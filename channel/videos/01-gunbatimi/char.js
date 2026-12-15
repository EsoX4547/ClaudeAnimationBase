// Main character rig: lineless flat vector, 3-tone cel shading, light from upper-left.
const C={skin:['#c98a5e','#a76a44','#dda27a'],hair:['#241c18','#140f0d','#3b2f28'],cap:['#bf743a','#995628','#d68d4f'],
 shirt:['#c8b38c','#a6916b','#dcc9a3'],tee:['#ebe7de','#cdc7ba'],pants:['#4a3527','#35251b','#5d4434'],
 shoe:['#8d8f87','#6b6d66','#d7d3c7'],eye:'#ece6da',iris:'#2a1c14',mouth:'#6e2f25',teeth:'#efe9dd',tongue:'#b2564a'};
function P(x,pts,col){x.fillStyle=col;x.beginPath();for(let i=0;i<pts.length;i+=2)i?x.lineTo(pts[i],pts[i+1]):x.moveTo(pts[i],pts[i+1]);x.closePath();x.fill();}
function E(x,cx,cy,rx,ry,col,n=10){x.fillStyle=col;x.beginPath();for(let i=0;i<n;i++){const a=i/n*Math.PI*2;x.lineTo(cx+Math.cos(a)*rx,cy+Math.sin(a)*ry);}x.closePath();x.fill();}
const EXPR={ // brow tilt/raise, eye open, mouth shape, smile
 neutral:{bt:0,br:0,eo:1,m:'flat',sm:.2},
 cheerful:{bt:-.05,br:6,eo:.8,m:'grin',sm:1},
 determined:{bt:.32,br:-8,eo:.75,m:'flat',sm:-.2},
 surprised:{bt:-.1,br:18,eo:1.35,m:'o',sm:0},
 playful:{bt:0,br:0,eo:.7,m:'smirk',sm:.6,asym:true},
};
function arm(x,side,a,b,prop){ // side -1 = viewer-left, +1 = viewer-right; a: outward swing, b: elbow bend (forward/up)
 x.save();x.translate(side*150,-728);x.rotate(-side*a);
 // sleeve
 P(x,[-34,-10,34,-10,36,118,-36,118],side<0?C.shirt[0]:C.shirt[1]);
 P(x,[side<0?14:-34,-10,side<0?34:-14,-10,side<0?36:-14,118,side<0?16:-36,118],side<0?C.shirt[1]:C.shirt[1]);
 P(x,[-38,112,38,112,36,142,-36,142],C.shirt[2]); P(x,[side<0?10:-38,112,side<0?38:-10,112,side<0?36:-10,142,side<0?10:-36,142],C.shirt[0]);
 // upper arm skin
 P(x,[-27,140,27,140,25,175,-25,175],C.skin[0]); P(x,[side*8,140,side*27,140,side*25,175,side*6,175],C.skin[1]);
 x.translate(0,170);x.rotate(-side*b);
 E(x,0,0,26,26,C.skin[0],8);
 P(x,[-25,0,25,0,20,148,-20,148],C.skin[0]); P(x,[side*6,0,side*25,0,side*20,148,side*6,148],C.skin[1]);
 P(x,[side*-25,10,side*-14,10,side*-12,70],C.skin[2]);
 // hand
 x.translate(0,148);
 P(x,[-22,-4,22,-4,24,30,14,52,-12,54,-22,32],C.skin[0]);
 P(x,[side*6,-4,side*22,-4,side*24,30,side*14,52,side*4,40],C.skin[1]);
 P(x,[-side*20,4,-side*32,22,-side*24,38,-side*14,22],C.skin[0]);
 if(prop)prop(x);
 x.restore();
}
function head(x,o){const e=EXPR[o.expr||'neutral'],talk=o.talk||0,blink=o.blink||0;
 x.save();x.translate(0,-790);x.rotate(o.tilt||0);x.scale(1.12,1.12);
 // back hair mass
 P(x,[-112,-200,-124,-150,-116,-110,-96,-95,96,-95,116,-110,124,-150,112,-200],C.hair[0]);
 [[-104,-100,-128,-96,-136,-125,-118,-140],[104,-100,128,-96,136,-125,118,-140]].forEach((t,i)=>P(x,t,i?C.hair[1]:C.hair[0]));
 P(x,[70,-200,112,-200,124,-150,116,-110,96,-95,86,-120],C.hair[1]);
 // ears
 P(x,[-84,-120,-100,-118,-104,-92,-92,-72,-82,-78],C.skin[0]); P(x,[84,-120,100,-118,104,-92,92,-72,82,-78],C.skin[1]);
 P(x,[-90,-110,-96,-100,-90,-86],C.skin[1]);
 // face
 P(x,[-84,-170,-86,-95,-74,-42,-38,-4,0,4,38,-4,74,-42,86,-95,84,-170,60,-195,-60,-195],C.skin[0]);
 P(x,[34,-195,60,-195,84,-170,86,-95,74,-42,38,-4,10,2,46,-36,62,-92,56,-160],C.skin[1]);
 P(x,[-80,-140,-58,-146,-62,-112,-80,-100],C.skin[2]); // cheekbone light
 // nose
 P(x,[4,-112,18,-70,2,-62,-8,-66],C.skin[1]); P(x,[-6,-108,-2,-74,-10,-70],C.skin[2]);
 // eyes
 const eo=e.eo*(1-blink), ey=-108;
 for(const s of [-1,1]){const cx=s*38, h=Math.max(1.5,10*eo), sq=e.asym&&s>0?.55:1;
  P(x,[cx-18,ey,cx-8,ey-h*sq,cx+10,ey-h*sq,cx+19,ey+1,cx+8,ey+h*.75*sq,cx-8,ey+h*.75*sq],C.eye);
  if(h>3){const ix=cx+(o.look||0)*6; E(x,ix,ey,Math.min(8,h*.9),Math.min(8,h*sq*.85),C.iris,8); P(x,[ix-4,ey-5,ix-1,ey-5,ix-2,ey-2],C.eye);}
  P(x,[cx-19,ey-h*sq-2,cx+20,ey-h*sq-2,cx+19,ey-h*sq+3,cx-18,ey-h*sq+3],C.hair[1]); // lash band as dark facet
 }
 // brows
 for(const s of [-1,1]){const cx=s*38, by=-134-e.br, t=e.bt*s, up=e.asym&&s<0?8:0;
  x.save();x.translate(cx,by-up);x.rotate(t);P(x,[-22,2,-6,-6,22,-4,22,4,-4,3,-20,7],C.hair[0]);x.restore();}
 // mouth
 const my=-40, sm=e.sm, m=talk>0.05&&e.m!=='o'?'talk':e.m;
 if(m==='flat'){P(x,[-22,my+sm*-3,0,my+2,22,my+sm*-3,22,my+3,0,my+6,-22,my+3],C.mouth);}
 else if(m==='grin'){P(x,[-34,my-10,34,my-10,26,my+8,0,my+18,-26,my+8],C.mouth);P(x,[-30,my-9,30,my-9,27,my-1,-27,my-1],C.teeth);P(x,[-12,my+10,12,my+10,0,my+16],C.tongue);}
 else if(m==='o'){E(x,0,my+2,14,20,C.mouth,10);E(x,0,my+12,9,6,C.tongue,8);}
 else if(m==='smirk'){P(x,[-20,my+2,4,my+4,26,my-10,28,my-6,6,my+9,-18,my+6],C.mouth);}
 else if(m==='talk'){const h=6+talk*18;P(x,[-24,my-4,24,my-4,18,my+h*.6,0,my+h,-18,my+h*.6],C.mouth);P(x,[-20,my-3,20,my-3,18,my+1,-18,my+1],C.teeth);if(h>14)E(x,0,my+h*.7,8,4,C.tongue,8);}
 // curly hair: overlapping faceted curl lobes (7-sided), each with a hard shadow half and a small highlight
 const lobe=(cx,cy,r,rot,tone)=>{const pts=[];for(let i=0;i<7;i++){const a=rot+i/7*Math.PI*2;pts.push(cx+Math.cos(a)*r,cy+Math.sin(a)*r*.92);}
  P(x,pts,tone===1?C.hair[1]:C.hair[0]);
  P(x,[cx+Math.cos(rot-0.6)*r,cy+Math.sin(rot-0.6)*r*.92, cx+Math.cos(rot+0.9)*r,cy+Math.sin(rot+0.9)*r*.92, cx+Math.cos(rot+2.2)*r,cy+Math.sin(rot+2.2)*r*.92, cx+r*.15,cy+r*.1],C.hair[1]);
  if(tone===2)P(x,[cx-r*.62,cy-r*.28,cx-r*.2,cy-r*.68,cx-r*.12,cy-r*.42,cx-r*.44,cy-r*.12],C.hair[2]);};
 P(x,[-104,-150,-112,-200,-80,-250,0,-266,80,-250,112,-200,104,-150,60,-176,-60,-176],C.hair[0]);
 const ring=[];for(let i=0;i<=10;i++){const a=Math.PI*(1.02+i/10*0.96);ring.push([Math.cos(a)*104,-168+Math.sin(a)*88]);}
 ring.forEach(([cx,cy],i)=>lobe(cx,cy,30+((i*7)%3)*3,i*1.3,cx<-20?2:cx>40?1:0));
 [[-50,-232],[0,-244],[50,-232],[-26,-212],[26,-212]].forEach(([cx,cy],i)=>lobe(cx,cy,30,i*2.1,cx<0?2:cx>30?1:0));
 // fringe curls over the forehead
 [[-74,-176],[-40,-186],[-4,-190],[32,-186],[66,-176]].forEach(([cx,cy],i)=>lobe(cx,cy,22,i*1.7+0.3,i<2?2:i>3?1:0));
 x.restore();
}
function drawChar(x,o={}){ // o: x,y,s, breath(0..1), armL:[a,b], armR:[a,b], expr, talk, blink, tilt, look, bob
 x.save();x.translate(o.x||0,o.y||0);x.scale(o.s||1,o.s||1);
 const br=(o.breath||0)*6, bob=o.bob||0;
 // shadow on ground
 E(x,0,4,190,18,'rgba(20,24,20,.22)',16);
 // legs: baggy, tapered and bunched at the ankle
 for(const s of [-1,1]){
  P(x,[s*4,-472,s*132,-472,s*138,-300,s*128,-140,s*108,-70,s*28,-70,s*14,-150,s*10,-300],C.pants[0]);
  if(s>0)P(x,[s*70,-472,s*132,-472,s*138,-300,s*128,-140,s*108,-70,s*80,-70,s*92,-160,s*84,-320],C.pants[1]);
  else P(x,[s*4,-472,s*34,-472,s*40,-300,s*44,-150,s*36,-70,s*28,-70,s*14,-150,s*10,-300],C.pants[1]);
  // knee fold facets
  P(x,[s*36,-250,s*96,-228,s*64,-214],C.pants[1]); P(x,[s*40,-190,s*110,-176,s*70,-164],C.pants[1]);
  P(x,[s*(s<0?100:40),-420,s*(s<0?120:56),-412,s*(s<0?104:46),-330],C.pants[2]);
  // cargo pocket
  P(x,[s*108,-330,s*140,-326,s*140,-238,s*112,-240],s<0?C.pants[2]:C.pants[1]); P(x,[s*106,-334,s*142,-330,s*142,-314,s*106,-318],C.pants[1]);
  // bunching above shoe
  P(x,[s*24,-100,s*112,-100,s*118,-74,s*104,-56,s*30,-56,s*20,-74],C.pants[0]);
  P(x,[s*24,-100,s*112,-100,s*100,-88,s*40,-86],C.pants[2]); P(x,[s*(s<0?24:80),-74,s*(s<0?60:118),-74,s*(s<0?50:104),-56,s*(s<0?30:70),-56],C.pants[1]);
  // shoe
  P(x,[s*24,-56,s*106,-56,s*124,-26,s*126,-6,s*18,-6,s*16,-30],C.shoe[0]);
  P(x,[s*(s<0?24:80),-56,s*(s<0?50:106),-56,s*(s<0?40:124),-26,s*(s<0?34:126),-6,s*(s<0?18:96),-6],C.shoe[1]);
  P(x,[s*14,-10,s*128,-10,s*128,4,s*14,4],C.shoe[2]);
 }
 x.save();x.translate(0,bob);
 x.translate(0,-470);x.scale(1,1+br*0.004);x.translate(0,470);
 // tee + belt
 P(x,[-66,-770,66,-770,74,-462,-74,-462],C.tee[0]); P(x,[20,-770,66,-770,74,-462,30,-462],C.tee[1]);
 P(x,[-74,-484,74,-484,74,-462,-74,-462],'#3d3128'); P(x,[-12,-482,12,-482,12,-464,-12,-464],'#8a8577');
 // overshirt panels
 P(x,[-158,-738,-52,-778,-58,-600,-74,-430,-154,-430,-160,-600],C.shirt[0]);
 P(x,[158,-738,52,-778,58,-600,74,-430,154,-430,160,-600],C.shirt[1]);
 P(x,[-158,-738,-140,-745,-142,-430,-154,-430,-160,-600],C.shirt[1]);
 P(x,[90,-760,158,-738,160,-600,154,-430,112,-430],C.shirt[1]); P(x,[52,-778,90,-760,112,-430,74,-430,58,-600],C.shirt[0]);
 // pockets
 for(const s of [-1,1]){P(x,[s*78,-680,s*134,-680,s*134,-612,s*80,-612],s<0?C.shirt[1]:'#958159');P(x,[s*76,-688,s*136,-688,s*136,-670,s*76,-668],s<0?C.shirt[2]:C.shirt[0]);}
 // collar
 P(x,[-52,-782,-108,-762,-70,-708,-60,-740],C.shirt[2]); P(x,[52,-782,108,-762,70,-708,60,-740],C.shirt[0]);
 // neck
 P(x,[-30,-805,30,-805,32,-768,0,-752,-32,-768],C.skin[0]); P(x,[-30,-800,30,-800,28,-780,-28,-784],C.skin[1]);
 head(x,o);
 arm(x,-1,...(o.armL||[0.08,0.05]),o.propL); arm(x,1,...(o.armR||[0.08,0.05]),o.propR);
 x.restore(); x.restore();
}
