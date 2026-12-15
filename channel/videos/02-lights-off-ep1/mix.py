import sys; sys.path.insert(0,'/home/user/lemo-opuscar')
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
from core.audio import sampler as S
from core.audio.sfx import SR, add, limit, whoosh, click, thump, noise, env_exp, bp, lp, hp, t_, norm, compress, creak, heartbeat, rumble
DUR=50.25; END=50.0; N=int(DUR*SR)
def buf(extra=4): return np.zeros((N+SR*extra,2))
rng=np.random.default_rng(3)
# ================= MUSIC: tension score in D minor =================
mus=buf()
# 1) drone: detuned saws on D1/A1, lowpassed, slowly opening with the story
def saw(f,d):tt=t_(d);return 2*((tt*f)%1)-1
def drone(t0,t1,notes,cut0,cut1,g):
  d=t1-t0;tt=t_(d);s=sum(saw(S.hz(n)*(1+dt),d) for n in notes for dt in (-.004,0,.005))
  # moving filter: blend two lowpasses
  a=lp(s,cut0,2);b=lp(s,cut1,2);m=np.linspace(0,1,len(tt));s=a*(1-m)+b*m
  e=np.minimum(1,tt/1.5)*np.minimum(1,(d-tt)/.8)*(1+.15*np.sin(2*np.pi*.13*tt));return s*e*g
for (a,b,nt,c0,c1,g) in [(0,42.6,['D1','A1','D2'],180,700,.10),(9.6,42.6,['F2','C3'],300,900,.035),(33.3,42.6,['Eb2','Bb2'],400,1300,.05),(46.6,END,['D1','A1'],150,260,.10)]:
  add(mus,drone(a,b,nt,c0,c1,g),a,1,0)
# 2) orchestral layer from the sampler: cello/contrabass sustain, tremolo violins clusters, piano motif, gran cassa + cymbal hits
ev=[]
def E(t,i,p,d,v,pan=0,g=1):ev.append((t,i,p,d,v,pan,g))
# contrabass pedal + cellos
for t0,d in [(0,9.6),(9.6,6),(15.5,4.3),(19.8,4.3),(24.1,3.9),(27.95,5.4)]:E(t0,'contrabass','D2',d+.3,.55,-.2,.8)
for t0,p in [(9.6,'F3'),(15.5,'E3'),(19.8,'F3'),(24.1,'G3'),(27.95,'A3')]:E(t0+.05,'cellos',p,4,.45,.2,.6)
E(33.35,'cellos','Bb2',9.2,.6,-.1,.8);E(33.35,'contrabass','D2',9.2,.6,.1,.9)
# tremolo violins: high dissonant clusters on the creepy beats
for t0,d,ps,v in [(0,3.3,['D6','Eb6'],.32),(12.35,3.1,['A5','Bb5'],.35),(17.4,2.3,['C6','Db6'],.35),(26.4,1.5,['E6','F6'],.33),(30.4,3.0,['D6','Eb6'],.28),(35.6,7.0,['A5','Bb5','D6'],.42)]:
  for i,p in enumerate(ps):E(t0,'violins_trem',p,d,v,(-.4 if i%2 else .4),.55)
# piano motif (low, sparse): D-F-E-A on the rule beats
for t0,p in [(3.3,'D3'),(5.65,'A2'),(7.7,'F3'),(9.62,'D2'),(15.5,'E2'),(19.8,'F2'),(24.1,'G2'),(27.95,'A2'),(33.4,'D2')]:
  E(t0,'piano',p,2.5,.55,-.1,.9);E(t0,'piano',S.name(S.midi(p)+12),2.5,.35,.1,.6)
# flashback: soft piano phrase
for t0,p,v in [(42.55,'D4',.35),(43.25,'F4',.3),(43.95,'A4',.3),(44.65,'G4',.32),(45.35,'F4',.28),(46.05,'E4',.3),(46.7,'D4',.34),(47.4,'A3',.3)]:E(t0,'piano',p,1.6,v,0,.9)
for t0,p in [(42.55,'D3'),(44.65,'Bb2'),(46.7,'G2')]:E(t0,'piano',p,2.2,.28,-.2,.8)
# impact hits: gran cassa + suspended cymbal swell
HITS=[0.02,9.66,15.5,19.82,24.1,27.95,36.95,40.8]
for h in HITS:E(h,'gran_cassa',None,3,.85 if h in (0.02,36.95,40.8) else .6,0,1.0)
for h in [9.66,15.5,19.82,24.1,27.95]:E(h-1.2,'sus_cymbal',None,1.4,.25,.3,.35)
sam=S.render(ev,DUR+4)
sam=sam if sam.ndim==2 else np.stack([sam,sam],1)
mus[:len(sam)]+=sam[:len(mus)]*.8
# 3) braams (synth): stacked low saws with fast swell, on the big beats
def braam(d=2.2,root='D1'):tt=t_(d);s=sum(saw(S.hz(root)*k*(1+dt),d) for k in (1,2,3) for dt in (-.006,.006));e=np.minimum(1,tt/.06)*np.exp(-tt/1.1);return norm(lp(np.tanh(s*1.5),900))*e
for h,r,g in [(0.02,'D1',.34),(36.95,'D1',.32),(40.8,'C1',.42)]:add(mus,braam(2.6,r),h,g,0)
# 4) risers into the reveals
def riser(d):tt=t_(d);f=np.cumsum(200+1800*(tt/d)**2)/SR;s=np.sin(2*np.pi*f)*.4+bp(noise(d),800,6000)*(tt/d);return s*(tt/d)**2
for h,d in [(36.95,2.2),(40.8,2.0),(42.5,1.2)]:add(mus,riser(d)*.22,h-d,1,0)
# 5) heartbeat pulse from the rules on, speeding up toward the reveal
hb=heartbeat(1.0);tb=9.7;bpm=62
while tb<42.3:
  if not(31.0<tb<33.3):add(mus,hb*.5*(.6 if tb<30 else 1),tb,1,0)
  bpm=62+30*min(1,(tb-9.7)/30)+(18 if tb>36.9 else 0);tb+=60/bpm
# 6) clock tick on the notebook (8th notes, very quiet)
for k in range(16):add(mus,hp(click(2.2),3000)*.12,5.62+k*.125,1,.4)
# end: everything hard-cut at END (cut to black)
mus[int(END*SR):]=0
# ================= VOICE =================
v,sr=sf.read('voice_final.wav');v=v if v.ndim==1 else v.mean(1)
v=resample_poly(v,SR,sr) if sr!=SR else v
v=hp(v,80);v=compress(norm(v,.9),thr=.28,ratio=3);v=norm(v,.92)[:N]
voice=np.zeros((N,2));voice[:len(v),0]=v;voice[:len(v),1]=v
env=np.abs(v);k=int(.2*SR);env=np.convolve(env,np.ones(k)/k,'same');env=env/env.max()
duck=1-.5*np.clip(env*3,0,1);duck=np.pad(duck,(0,N-len(duck)),constant_values=1)
# ================= SFX =================
sfx=buf()
def buzz(d,on=None):tt=t_(d);s=np.sign(np.sin(2*np.pi*120*tt))*.3+np.sin(2*np.pi*240*tt)*.4+bp(noise(d),2000,6000)*.15;s=lp(s,3500);return s*(on(tt) if on else 1)
def flick(tt):pat=np.array([1,.1,1,.2,1,.05,.4,1,1]);i=np.minimum((tt/.05).astype(int),len(pat)-1);return pat[i]*np.minimum(1,tt/.01)
def lampOn(at,hold):add(sfx,norm(buzz(.45,flick))*.25,at,1,.25);add(sfx,click(.6)*.6,at,1,.25);add(sfx,click(.9)*.4,at+.1,1,.25);add(sfx,norm(buzz(hold))*.05*np.minimum(1,t_(hold)/.3),at+.4,1,.25)
lampOn(0.0,3.2);lampOn(36.95,5.5)
def scratch(d):tt=t_(d);m=(np.sin(2*np.pi*7*tt)>-.2)*1.0;return norm(bp(noise(d),2500,8000)*m*np.minimum(1,(d-tt)/.1))
add(sfx,scratch(.5)*.22,6.62,1,.2)
def sizzle():d=.5;return norm(hp(noise(d),3000)*env_exp(d,.09))
add(sfx,sizzle()*.35,11.55,1,.3)
def flame(d):tt=t_(d);return lp(noise(d),600)*(1+.5*np.sin(2*np.pi*7*tt))
add(sfx,norm(flame(1.9))*.06,9.62,1,.3)
def step(v=1):d=.18;return norm(lp(noise(d),500)*env_exp(d,.04)+hp(noise(d),2000)*env_exp(d,.01)*.3)*v
r=np.random.default_rng(9)
for a,b,dens,g in [(12.6,15.45,9,.16),(38.45,42.5,10,.16),(19.8,22.2,3,.12)]:
  tt=a
  while tt<b:add(sfx,step(),tt,g*(.6+.4*r.random()),r.uniform(-.8,.8));tt+=1/dens*(0.5+r.random())
def growl(d):tt=t_(d);s=bp(noise(d),70,420)*(1+.8*np.sin(2*np.pi*26*tt));e=np.minimum(1,tt/.15)*np.minimum(1,(d-tt)/.3);return norm(lp(s,600))*e
add(sfx,growl(1.6)*.45,17.0,1,.2);add(sfx,growl(1.6)*.45,34.28,1,.2)
def ping(f):d=1.2;tt=t_(d);return norm(np.sin(2*np.pi*f*tt)*env_exp(d,.35)*(1-np.exp(-tt/.01)))
for i,tp in enumerate([17.45,17.63,17.77,17.91,18.05,18.17]):add(sfx,ping(1900+i*130)*.06,tp,1,(-.5 if i%2 else .5))
def squeak(d):tt=t_(d);f=2300+500*np.sin(2*np.pi*3*tt);s=np.sin(2*np.pi*np.cumsum(f)/SR)*.5+bp(noise(d),1500,5000)*.6;return norm(s)*np.sin(np.pi*tt/d)
add(sfx,squeak(.38)*.13,24.25,1,0);add(sfx,squeak(.38)*.13,24.72,1,0)
add(sfx,creak()*.35,26.4,1,-.3)
# hallway pan whoosh, avenue whoosh, cut whooshes
W=lambda d,g:lp(whoosh(d),4500)*g
for at,d,g in [(1.55,.3,.18),(2.4,.25,.16),(3.2,.5,.22),(5.55,.3,.16),(7.55,.3,.14),(8.7,.25,.14),(12.3,.3,.16),(13.65,.3,.16),(17.4,.3,.14),(18.55,.25,.12),(25.4,.6,.25),(27.8,.6,.22),(29.25,.25,.14),(30.35,.3,.14),(35.55,.3,.16),(37.4,.3,.2),(38.4,.3,.16),(40.7,.3,.2),(46.55,.35,.14),(48.55,.3,.14)]:add(sfx,W(d,g),at,1,0)
# dead lamp flicker tease
add(sfx,norm(buzz(.08))*.12,32.86,1,.1);add(sfx,norm(buzz(.05))*.1,33.0,1,.1)
# collar tag jingle with the tail wag
def tink(f):d=.4;tt=t_(d);return norm(sum(np.sin(2*np.pi*f*k*tt)*a for k,a in [(1,1),(2.76,.5),(5.4,.25)])*env_exp(d,.08))
for i,tj in enumerate(np.arange(49.05,49.95,.12)):add(sfx,tink(3100+(i%3)*260)*(.07+.05*i/7),tj,1,.3)
# flashback: reverse swell + film flash
def revswell(d):tt=t_(d);return norm(hp(noise(d),1200)*(tt/d)**3)
add(sfx,revswell(1.0)*.2,41.5,1,0);add(sfx,revswell(.8)*.14,47.8,1,0)
# wind bed (night only), quieter in the flashback
wind=lp(noise(DUR),420)+bp(noise(DUR),600,1400)*.3*(1+np.sin(2*np.pi*.07*t_(DUR)));wind=norm(wind)*.05
wg=np.ones(len(wind));a,b=int(42.5*SR),int(48.6*SR);wg[a:b]=.35;wind*=wg
sfx[:len(wind),0]+=wind;sfx[:len(wind),1]+=np.roll(wind,3000)
sfx[int(END*SR):]=0
# final: hard cut, a single sub thump into black
add(sfx,thump(1,38)*.5,END,1,0)
# ================= MIX =================
mus=mus[:N]*duck[:,None];sfx=sfx[:N]
db=lambda s:round(20*np.log10(np.sqrt((s**2).mean())+1e-9),1)
MG=float(sys.argv[1]) if len(sys.argv)>1 else .5
out=voice*1.0+mus*MG+sfx*1.0
va=np.abs(voice[:,0])>.05;print("speech-time: voice",db(voice[va]),"music",db(mus[va]*MG),"sfx",db(sfx[va]))
out=np.stack([limit(out[:,0],.95),limit(out[:,1],.95)],1)
sf.write('mix.wav',out.astype(np.float32),SR)

print('ok',out.shape,'voice',db(voice),'music',db(mus*.9),'sfx',db(sfx))
