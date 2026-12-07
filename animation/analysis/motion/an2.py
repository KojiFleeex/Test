import json,numpy as np
def load(v):
    R=json.load(open(f'{v}_raw.json'))
    A={k:np.array([r.get(k,np.nan) for r in R],float) for k in R[1]}
    return A
def cuts(A):
    d=A['diff'];d[0]=d[1];hc=A['hc'];hc[0]=1
    out=[]
    for i in range(2,len(d)-2):
        nb=np.r_[d[i-4:i],d[i+1:i+5]] if i>=4 else np.r_[d[:i],d[i+1:i+5]]
        sp=d[i]/(np.median(nb)+3)
        ir=A['inl'][i]/max(A['n'][i],1)
        if (sp>1.7 and d[i]>16 and (hc[i]<0.9 or ir<0.5)) or hc[i]<0.5:
            out.append(i)
    # merge adjacent
    m=[]
    for i in out:
        if m and i-m[-1]<=2: continue
        m.append(i)
    return m
if __name__=='__main__':
    for v in ['v01','v02','v03','v04','v05','v06','v07']:
        A=load(v);c=cuts(A);print(v,len(c),c)
