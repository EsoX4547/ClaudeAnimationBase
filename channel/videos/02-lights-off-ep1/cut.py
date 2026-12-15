import numpy as np, soundfile as sf, json, sys
v,sr=sf.read('voice_raw.wav'); v=v.mean(1)
h=int(.01*sr); n=len(v)//h
db=20*np.log10(np.sqrt((v[:n*h].reshape(n,h)**2).mean(1))+1e-9); on=db>-45
segs=[];i=0
while i<n:
  if on[i]:
    j=i
    while j<n and on[j]: j+=1
    segs.append([i*.01,j*.01]); i=j
  else: i+=1
m=[]
for s in segs:
  if m and s[0]-m[-1][1]<0.15: m[-1][1]=s[1]
  else: m.append(s)
m=[s for s in m if s[1]-s[0]>0.08]
P=0.045  # pad
m=[[max(0,s-P),min(len(v)/sr,e+P)] for s,e in m]
SG=float(sys.argv[1]) if len(sys.argv)>1 else .42
out=[];mp=[]; t=0.3  # 0.3s lead-in silence
out.append(np.zeros(int(.3*sr)))
fade=int(.012*sr)
for k,(s,e) in enumerate(m):
  if k>0:
    og=s-m[k-1][1]
    g=min(og,.14) if og<0.45 else SG
    if s>66.4 and s<67: g=.75   # beat before "You buried him yourself"
    out.append(np.zeros(int(g*sr))); t+=g
  a=v[int(s*sr):int(e*sr)].copy(); a[:fade]*=np.linspace(0,1,fade); a[-fade:]*=np.linspace(1,0,fade)
  mp.append([s,e,t]); out.append(a); t+=e-s
out.append(np.zeros(int(1.3*sr))); t+=1.3
o=np.concatenate(out); sf.write('voice_cut.wav',o.astype(np.float32),sr)
json.dump(mp,open('cutmap.json','w'))
W=json.load(open('words_raw.json'))
def f(x):
  for s,e,t0 in mp:
    if x<=e+0.001: return round(t0+max(0,x-s),3)
  return round(mp[-1][2]+mp[-1][1]-mp[-1][0],3)
for w in W: w['s']=f(w['s']); w['e']=f(w['e'])
json.dump(W,open('words_cut.json','w'))
print('dur',round(len(o)/sr,2),'last word end',W[-1]['e'])
