import sys; sys.path.insert(0,'/home/user/lemo-opuscar')
import numpy as np, soundfile as sf, json
from scipy.signal import resample_poly
from core.audio import sampler as S
from core.audio.sfx import SR, add, limit, whoosh, pop, ding, click, thump, noise, env_exp, bp, lp, hp, t_, norm, compress
DUR=30.3; N=int(DUR*SR)
def buf(): return np.zeros((N+SR*6,2))
# ---------------- music: warm lo-fi loop, 8 bars, 63.37 bpm (8 bars = 30.3 s, so it loops with the picture)
bar=DUR/8; beat=bar/4
ch=[('F2',['A3','C4','E4','G4']),('E2',['G3','B3','D4','E4']),('D2',['F3','A3','C4','E4']),('C2',['E3','G3','B3','D4'])]
ev=[]
for i,(bs,cd) in enumerate(ch):
  t0=i*2*bar
  for rep in range(2):
    tb=t0+rep*bar
    ev.append((tb,'piano',bs,bar*.95,.42,-.1))
    for j,n in enumerate(cd): ev.append((tb+j*.035,'piano',n,beat*1.8,.30,.15))
    for j,n in enumerate(cd[:3]): ev.append((tb+beat*2.5+j*.03,'piano',n,beat*1.2,.22,.2))
mel=[(0,'C5'),(1.5,'A4'),(2.5,'G4'),(4,'B4'),(5.5,'G4'),(8,'A4'),(9.5,'F4'),(10.5,'E4'),(12,'G4'),(13.5,'E4'),(14.5,'D4'),(15.5,'C5')]
for b_,n in mel: ev.append((b_*beat*2,'piano',n,beat*1.5,.33,-.25))
pn=S.render(ev)
pn=pn if pn.ndim==2 else np.stack([pn,pn],1)
mus=np.zeros((N+SR*8,2)); mus[:len(pn)]+=pn[:len(mus)]
# pad: detuned sines, slow swell per chord
import math
for i,(bs,cd) in enumerate(ch):
  t0=i*2*bar; d=2*bar+1.0; tt=t_(d); env=np.minimum(1,tt/1.2)*np.minimum(1,(d-tt)/1.0)
  sig=sum(np.sin(2*np.pi*S.hz(n)*(1+dt)*tt) for n in cd for dt in (-.003,.003))*env*.035
  sig=lp(sig,1800); a=int(t0*SR); mus[a:a+len(sig),0]+=sig; mus[a:a+len(sig),1]+=sig
# soft shaker on 8ths after the hook
for k in range(64):
  tk=k*beat/2
  if tk<1.0: continue
  s=hp(noise(.05),6000)*env_exp(.05,.012)*(.05 if k%2 else .03); add(mus,s,tk,1,pan=.3)
# wrap the tail into the start so the loop is seamless
tail=mus[N:].copy(); mus=mus[:N].copy(); mus[:len(tail)]+=tail[:N]
mus*=.55/np.abs(mus).max()
# ---------------- voice
v,sr=sf.read('voice_cut.wav'); v=v if v.ndim==1 else v.mean(1)
v=resample_poly(v,SR,sr) if sr!=SR else v
v=hp(v,85); v=compress(norm(v,.9),thr=.3,ratio=3); v=norm(v,.92)[:N]
voice=np.zeros((N,2)); voice[:len(v),0]=v; voice[:len(v),1]=v
# ducking envelope from voice
env=np.abs(v); k=int(.15*SR); env=np.convolve(env,np.ones(k)/k,'same'); env=env/env.max()
duck=1-.55*np.clip(env*3,0,1); duck=np.pad(duck,(0,N-len(duck)),constant_values=1)
mus*=duck[:,None]
# ---------------- sfx
sfx=np.zeros((N+SR*3,2))
def shutter(): d=.12; a=hp(noise(d),2500)*env_exp(d,.006); b=hp(noise(d),1800)*env_exp(d,.01); b=np.roll(b,int(.06*SR)); return norm(a+b*.8)
def pump_air(): d=.32; tt=t_(d); e=np.sin(np.pi*np.minimum(1,tt/d))**2; return norm(bp(noise(d),1500,5000)*e)
def squeak(p=1): d=.12; tt=t_(d); f=1700*p+600*tt/d; return norm(np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*tt/d))
def plink(f): d=.5; tt=t_(d); return norm((np.sin(2*np.pi*f*tt)+.4*np.sin(2*np.pi*f*2.01*tt))*env_exp(d,.12))
def chime(): d=1.2; tt=t_(d); return norm(sum(a*np.sin(2*np.pi*f*tt)*env_exp(d,tau) for f,a,tau in [(1568,1,.4),(2349,.6,.3),(3136,.4,.25),(4186,.25,.2)]))
def squish(): d=.5; tt=t_(d); f=320-200*tt/d; s=np.sin(2*np.pi*np.cumsum(f)/SR)*env_exp(d,.15)+lp(noise(d),900)*env_exp(d,.08)*.6; return norm(s)
def scratch(): d=.6; tt=t_(d); m=(np.sin(2*np.pi*9*tt)>0)*1.0; return norm(bp(noise(d),2500,7000)*m*np.minimum(1,(d-tt)/.1))
def shimmer(d=1.7): tt=t_(d); e=np.sin(np.pi*tt/d); return norm(sum(np.sin(2*np.pi*f*tt*(1+.002*np.sin(5*tt)))*a for f,a in [(880,1),(1320,.6),(1760,.4)])*e)
def stretch(d=.6): tt=t_(d); f=180+260*tt/d; return norm(np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*tt/d)*(1+.3*np.sin(2*np.pi*30*tt)))
W=lambda d,g: lp(whoosh(d),5000)*g
cues=[(29.75,W(.55,.30),0),(0.0,W(.45,.30),0),(2.45,W(.18,.32),.1),(2.55,thump(.6,90)*.5,0),
 (3.48,W(.3,.25),0),(4.95,shutter()*.55,.2),(5.72,W(.3,.25),-.2),(6.05,click(1.2)*.35,.3),(6.2,click(1.0)*.35,.3),(6.71,ding()*.35,0),
 (7.58,W(.35,.25),0),(10.03,W(.18,.22),.1),(10.6,W(.2,.2),-.1),(10.98,W(.3,.22),0),
 (12.05,pop()*.5,0),(12.1,chime()*.22,.2)]
for i,s0 in enumerate([13.25,13.8,14.35,14.85,15.25,15.62]):
  cues+= [(s0-.05,pump_air()*.32,.35),(s0-.15,squeak(1+i*.05)*.12,.35),(s0+.05,stretch(.4)*.12,-.4)]
cues+=[(15.98,W(.3,.25),0),(16.8,scratch()*.18,-.1),(17.3,plink(1046)*.3,-.2),(18.3,plink(1318)*.3,.1),(19.2,plink(1568)*.3,.3),
 (19.98,W(.35,.25),0),(20.2,shimmer()*.12,0),(22.28,W(.3,.25),0),(24.69,squish()*.5,0),(25.0,pop(.6)*.2,-.4),(25.98,W(.3,.25),0)]
for at,s,pn in cues:
  if at>=0: add(sfx,s,at,1,pan=pn)
st=sfx[N:].copy(); sfx=sfx[:N]; sfx[:len(st)]+=st[:N]
# tiny wind bed
wind=lp(noise(DUR),500); wind=norm(wind)*.035; sfx[:len(wind),0]+=wind; sfx[:len(wind),1]+=np.roll(wind,2400)
out=voice*1.0+mus*.55+sfx*1.0
out=limit(out,.95) if out.ndim==2 else out
sf.write('mix.wav',out.astype(np.float32),SR)
print('ok',out.shape, np.abs(out).max())
def db(s): return round(20*np.log10(np.sqrt((s**2).mean())+1e-9),1)
print('voice',db(voice),'music',db(mus*.55),'sfx',db(sfx))
