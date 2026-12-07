import numpy as np,pickle
from scipy.ndimage import gaussian_filter1d
from scipy.signal import find_peaks
S=pickle.load(open('S.pkl','rb'));K=1.5
allb=[];prof=[]
for v,d in S.items():
    sp=d['sp'].copy();valid=d['valid']
    x=np.where(valid,sp,0.)
    xs=gaussian_filter1d(x,1.0)
    pk,_=find_peaks(xs,height=6,distance=8,prominence=4)
    B=[]
    for p in pk:
        h=xs[p];a=p
        while a>0 and xs[a]>0.1*h and valid[a-1]:a-=1
        b=p
        while b<len(xs)-1 and xs[b]>0.1*h and valid[b+1]:b+=1
        if not(valid[max(0,a-1)] and valid[min(len(xs)-1,b+1)]) and (b-a)<3:continue
        # frames above 50% of peak
        w=(xs[a:b+1]>0.5*h).sum()
        # fraction of path in first third
        seg=xs[a:b+1];cs=np.cumsum(seg)/seg.sum()
        B.append(dict(v=v,pk=int(p),h=float(h),att=int(p-a),rel=int(b-p),dur=int(b-a),fwhm=int(w),first_third=float(cs[len(cs)//3]),
           dir=float(np.degrees(np.arctan2(np.nanmean(d['ty'][a:b+1]),np.nanmean(d['tx'][a:b+1])))),
           zsum=float(np.nansum(d['z'][a:b+1])),dist=float(np.nansum(seg))))
        if 10<h<60 and p-15>0 and p+15<len(xs): prof.append(xs[p-15:p+16]/h)
    allb+=B
    hs=np.array([b['h'] for b in B])
    print(v,'bursts',len(B),'per10s %.1f'%(len(B)/ (valid.sum()/300)),'peak med %.1f p25 %.1f p75 %.1f max %.0f'%(np.median(hs),*np.percentile(hs,[25,75]),hs.max()),
      'att med',np.median([b['att'] for b in B]),'rel med',np.median([b['rel'] for b in B]),'dur med',np.median([b['dur'] for b in B]),'fwhm',np.median([b['fwhm'] for b in B]))
hs=np.array([b['h'] for b in allb]);at=np.array([b['att'] for b in allb]);rl=np.array([b['rel'] for b in allb])
print('ALL',len(allb),'peak pct',np.percentile(hs,[10,25,50,75,90]).round(1),'att',np.percentile(at,[25,50,75]),'rel',np.percentile(rl,[25,50,75]))
r=at/np.maximum(rl,1);print('sym (0.67<a/r<1.5)',((r>.67)&(r<1.5)).mean(),'ease-out(att<rel*.67)',(r<.67).mean(),'ease-in',(r>1.5).mean())
print('first third share median',np.median([b['first_third'] for b in allb]))
P=np.array(prof);m=np.median(P,0);print('median profile -15..15',m.round(2).tolist(), len(P))
for lo,hi in[(6,15),(15,30),(30,60)]:
    s=[b for b in allb if lo<=b['h']<hi];print(lo,hi,len(s),'att',np.median([b['att'] for b in s]),'rel',np.median([b['rel'] for b in s]),'dist',np.median([b['dist'] for b in s]),'fwhm',np.median([b['fwhm'] for b in s]))
pickle.dump(allb,open('B.pkl','wb'))
top=sorted(allb,key=lambda b:-b['h'])[:25]
for b in top:print(b['v'],b['pk'],round(b['h']),b['att'],b['rel'],round(b['dir']),round(b['zsum'],1))
