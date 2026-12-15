import numpy as np, soundfile as sf
v,sr=sf.read('voice_raw.wav'); v=v.mean(1)
h=int(.01*sr); n=len(v)//h
r=np.sqrt((v[:n*h].reshape(n,h)**2).mean(1)); db=20*np.log10(r+1e-9)
print('noise floor p10',np.percentile(db,10),'p50',np.percentile(db,50),'max',db.max())
import sys; thr=float(sys.argv[1])
on=db>thr
# segments, merge gaps <0.18s, drop blips <0.06
segs=[];i=0
while i<n:
  if on[i]:
    j=i
    while j<n and on[j]: j+=1
    segs.append([i*.01,j*.01]); i=j
  else: i+=1
m=[]
for s in segs:
  if m and s[0]-m[-1][1]<0.18: m[-1][1]=s[1]
  else: m.append(s)
m=[s for s in m if s[1]-s[0]>0.06]
tot=sum(e-s for s,e in m); print('thr',thr,'segs',len(m),'speech',round(tot,2))
for s,e in m: print(round(s,2),round(e,2))
