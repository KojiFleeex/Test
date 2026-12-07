import numpy as np, scipy.io.wavfile as w, json, subprocess, sys
from scipy import signal
R={}
def otsu(v):
    h,e=np.histogram(v,bins=100); c=(e[:-1]+e[1:])/2; p=h/h.sum(); best=0;bt=c[0]
    for k in range(1,100):
        w0=p[:k].sum();w1=1-w0
        if w0<1e-3 or w1<1e-3: continue
        m0=(p[:k]*c[:k]).sum()/w0;m1=(p[k:]*c[k:]).sum()/w1
        s=w0*w1*(m0-m1)**2
        if s>best:best=s;bt=c[k]
    return bt
for i in range(1,8):
    n=f"v0{i}"; sr,x=w.read(n+".wav"); x=x.astype(float)/32768; dur=len(x)/sr
    j=subprocess.run(["ffmpeg","-nostats","-i",n+".wav","-af","loudnorm=print_format=json","-f","null","-"],capture_output=True,text=True).stderr
    j=json.loads(j[j.rindex("{"):])
    hop=480; nf=len(x)//hop
    f,t,S=signal.stft(x,sr,nperseg=1024,noverlap=1024-hop); P=np.abs(S)**2
    def bl(lo,hi): return 10*np.log10(P[(f>=lo)&(f<hi)].sum(0)+1e-12)
    vb=bl(150,4000); tot=10*np.log10(P.sum(0)+1e-12)
    thr=otsu(vb[vb>-100]); sp=vb>thr
    # close tiny gaps <60ms and drop blips<60ms
    from scipy import ndimage
    sp=ndimage.binary_closing(sp,np.ones(6)); sp=ndimage.binary_opening(sp,np.ones(5))
    tt=t
    # runs
    d=np.diff(np.r_[0,sp.astype(int),0]); st_=np.where(d==1)[0]; en_=np.where(d==-1)[0]
    segs=[(st_[k]*hop/sr,en_[k]*hop/sr) for k in range(len(st_))]
    gaps=[(segs[k][1],segs[k+1][0]) for k in range(len(segs)-1)]
    g25=[(a,b-a) for a,b in gaps if b-a>0.25]
    first=segs[0][0]; last=segs[-1][1]
    # levels
    spf=vb[sp]; nsp=vb[~sp]
    # long pause frames (>0.25) only, trimmed 50ms at edges
    pm=np.zeros(len(sp),bool)
    for a,l in g25: pm[int((a+0.06)*sr/hop):int((a+l-0.06)*sr/hop)]=True
    # F0 on voiced speech frames
    f0s=[]
    fl=int(0.04*sr)
    idx=np.where(sp)[0][::5]
    for k in idx:
        s=x[k*hop:k*hop+2048]
        if len(s)<2048: continue
        s=s-s.mean(); a=np.correlate(s,s,'full')[2047:]
        lo,hi=int(sr/400),int(sr/70)
        if a[0]<=0: continue
        m=a[lo:hi].argmax()+lo
        if a[m]/a[0]>0.5: f0s.append(sr/m)
    f0s=np.array(f0s)
    Psp=P[:,sp].mean(1); Pn=P[:,pm].mean(1) if pm.any() else None
    def frac(Pv,lo,hi): return 100*Pv[(f>=lo)&(f<hi)].sum()/Pv.sum()
    bands=[(0,150),(150,500),(500,2000),(2000,4000),(4000,8000),(8000,16000),(16000,24000)]
    cen=(Psp*f).sum()/Psp.sum()
    cum=np.cumsum(Psp)/Psp.sum(); roll=f[np.searchsorted(cum,0.85)]
    r=dict(I=float(j["input_i"]),LRA=float(j["input_lra"]),TP=float(j["input_tp"]),dur=dur,thr=float(thr),
      first=first,last=last,tail=dur-last,nseg=len(segs),n_gap25=len(g25),gap25_total=sum(l for a,l in g25),
      gap25_mean=float(np.mean([l for a,l in g25])) if g25 else 0,gap25_max=max([l for a,l in g25],default=0),
      speech_frac=float(sp.mean()),vb_speech_med=float(np.median(spf)),vb_pause_med=float(np.median(vb[pm])) if pm.any() else None,
      tot_speech=float(np.median(tot[sp])),tot_pause=float(np.median(tot[pm])) if pm.any() else None,
      f0_med=float(np.median(f0s)),f0_p10=float(np.percentile(f0s,10)),f0_p90=float(np.percentile(f0s,90)),nf0=len(f0s),
      centroid=float(cen),roll85=float(roll),
      bands_speech=[round(frac(Psp,a,b),2) for a,b in bands],
      bands_pause=[round(frac(Pn,a,b),2) for a,b in bands] if Pn is not None else None,
      gaps=[(round(a,2),round(l,2)) for a,l in g25])
    R[n]=r
    np.save(n+"_sp.npy",sp)
    print(n,{k:(round(v,2) if isinstance(v,float) else v) for k,v in r.items() if k!="gaps"})
json.dump(R,open("an2.json","w"),indent=1)
