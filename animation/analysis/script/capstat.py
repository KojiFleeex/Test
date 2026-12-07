import json,numpy as np
from collections import Counter
tot=[]
for n in range(1,8):
    v=f'v0{n}'
    C=json.load(open(f'{v}_cap.json'));W=json.load(open(f'../transcripts/{v}_words.json'))
    N=len(C);pres=[len(c)>1 for c in C]
    print(f'== {v} frames={N} caption present {sum(pres)/N*100:.1f}%')
    # segments: contiguous presence, split when bbox x0 or x1 jumps >12px
    segs=[];cur=None
    for c in C:
        i=c[0]
        if len(c)<2:
            if cur:segs.append(cur);cur=None
            continue
        _,wm,x0,y0,x1,y1=c
        if cur and (abs(x0-cur['x0'])>10 or abs(x1-cur['x1'])>14) :
            segs.append(cur);cur=None
        if cur is None:cur={'f0':i,'f1':i,'x0':x0,'x1':x1,'y0':y0,'y1':y1,'bb':[]}
        cur['f1']=i;cur['bb'].append((x0,y0,x1,y1))
    if cur:segs.append(cur)
    segs=[s for s in segs if s['f1']-s['f0']>=2]
    ws=np.array([w['s'] for w in W])*30
    offs=[];nw=[];dur=[]
    for s in segs:
        k=np.argmin(abs(ws-s['f0']));offs.append(s['f0']-ws[k])
        nw.append(int(((ws>=s['f0']-3)&(ws<s['f1']+1)).sum()));dur.append(s['f1']-s['f0']+1)
    bb=np.array([b for s in segs for b in s['bb']])
    print(f' segs={len(segs)} words={len(W)} words/seg={np.mean(nw):.2f} dist={dict(Counter(nw))}')
    print(f' onset offset frames vs nearest word start: median={np.median(offs):.1f} mean={np.mean(offs):.1f} p10={np.percentile(offs,10):.1f} p90={np.percentile(offs,90):.1f}')
    print(f' seg dur frames median={np.median(dur)} ; bbox y0 med={np.median(bb[:,1]):.0f} y1 med={np.median(bb[:,3]):.0f} h med={np.median(bb[:,3]-bb[:,1]):.0f} w med={np.median(bb[:,2]-bb[:,0]):.0f}; xcenter med={np.median((bb[:,0]+bb[:,2])/2):.0f}')
    tot.append(offs)
    json.dump(segs,open(f'{v}_segs.json','w'))
