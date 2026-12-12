# writes w07_grow/vo_env.json: {fps:60, spk:[per-frame speaker index or -1], amp:[0..1 mouth openness]}
import json,wave,numpy as np,sys
D='/home/user/studio/studio/episodes/w07_grow/'
VO=json.load(open(D+'vo_lines.json'))
w=wave.open(D+'audio/vo.wav');sr=w.getframerate();a=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float32)/32768
fps=60;hop=sr//fps;n=len(a)//hop
r=np.sqrt(np.mean(a[:n*hop].reshape(n,hop)**2,axis=1))
spks=sorted(set(l['spk'] for l in VO['lines']))
sp=np.full(n,-1);amp=np.zeros(n)
for l in VO['lines']:
    i0,i1=int(l['start']*fps),min(n,int(l['end']*fps)+1)
    seg=r[i0:i1]
    if len(seg)==0 or seg.max()<1e-4: continue
    ref=np.percentile(seg[seg>seg.max()*0.05],90) if (seg>seg.max()*0.05).any() else seg.max()
    v=np.clip((seg/ref-0.08)/0.92,0,1)**0.7
    sp[i0:i1]=spks.index(l['spk']);amp[i0:i1]=v
# light smoothing (attack fast, release ~50ms)
o=np.zeros(n)
for k in range(1,n): o[k]=amp[k] if amp[k]>o[k-1] else o[k-1]*0.72+amp[k]*0.28
json.dump(dict(fps=fps,speakers=spks,spk=sp.tolist(),amp=[round(x,3) for x in o]),open(D+'vo_env.json','w'),separators=(',',':'))
print(n,spks)
