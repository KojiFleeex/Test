import numpy as np,json
from scipy.ndimage import gaussian_filter1d
from an2 import load,cuts
K=1.5;R=490.
res={}
def series(A):
    n=len(A['f']);tx=np.full(n,np.nan);ty=tx.copy();z=tx.copy();ro=tx.copy();src=np.zeros(n,int)
    for i in range(1,n):
        ok=A['inl'][i]>=15 and A['inl'][i]/max(A['n'][i],1)>=0.5
        if ok:
            tx[i],ty[i],z[i],ro[i]=A['tx'][i],A['ty'][i],(A['sc'][i]-1)*100,A['rot'][i];src[i]=1
        elif A['pr'][i]>0.05 and A['hc'][i]>0.5:
            tx[i],ty[i]=A['px'][i],A['py'][i];z[i]=np.nan;ro[i]=np.nan;src[i]=2
    return tx,ty,z,ro,src
def runs(mask,minlen=1):
    out=[];s=None
    for i,m in enumerate(mask):
        if m and s is None:s=i
        if not m and s is not None:
            if i-s>=minlen:out.append((s,i-1))
            s=None
    if s is not None and len(mask)-s>=minlen:out.append((s,len(mask)-1))
    return out
S={}
for v in ['v01','v02','v03','v04','v05','v06','v07']:
    A=load(v);c=cuts(A);tx,ty,z,ro,src=series(A);n=len(tx)
    valid=np.ones(n,bool);valid[0]=False
    for k in c:valid[max(0,k-1):k+2]=False
    valid&=~np.isnan(tx)
    sp=np.hypot(tx,ty)*K+np.nan_to_num(np.abs(z))/100*R*K
    sp[~valid]=np.nan
    S[v]=dict(A=A,c=c,tx=tx,ty=ty,z=z,ro=ro,sp=sp,valid=valid,src=src)
    s=sp[valid]
    hold=(s<0.3).mean();drift=((s>=0.3)&(s<2)).mean();mv=(s>=2).mean()
    tr=np.hypot(tx,ty)*K
    quiet=valid&(tr<2)&~np.isnan(z)&(src==1)
    zq=z[quiet]
    print(v,'valid',valid.mean().round(2),'hold/drift/move %.2f %.2f %.2f'%(hold,drift,mv),'med sp %.2f p90 %.1f'%(np.median(s),np.percentile(s,90)),
      'quiet n',quiet.sum(),'zoom>0.05:',(np.abs(zq)>=0.05).mean().round(2),'pushin frac of active',(zq[np.abs(zq)>=0.05]>0).mean().round(2),
      'zmed(push) %.2f p75 %.2f p90 %.2f'%(np.median(zq[zq>0.05]),np.percentile(zq[zq>0.05],75),np.percentile(zq[zq>0.05],90)),
      'hf float',np.nanmedian(np.abs(np.diff(tx[valid])))*K)
import pickle;pickle.dump(S,open('S.pkl','wb'))
