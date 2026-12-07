import numpy as np, scipy.io.wavfile as w, json, sys, os
from scipy import signal, ndimage
out={}
for i in range(1,8):
    n=f"v0{i}"
    if not os.path.exists(f"../transcripts/{n}_words.json"): continue
    words=json.load(open(f"../transcripts/{n}_words.json"))
    sr,x=w.read(n+".wav"); x=x.astype(float)/32768; hop=240  # 5 ms
    f,t,S=signal.stft(x,sr,nperseg=1024,noverlap=1024-hop); P=np.abs(S)**2
    def bl(lo,hi): return 10*np.log10(P[(f>=lo)&(f<hi)].sum(0)+1e-12)
    tt=np.arange(P.shape[1])*hop/sr
    spk=np.zeros(len(tt),bool)
    for wd in words:
        spk[(tt>=wd["s"]-0.03)&(tt<=wd["e"]+0.05)]=True
    sp=np.load(n+"_sp.npy"); sp5=np.repeat(sp,2)[:len(tt)]; sp5=np.r_[sp5,np.zeros(len(tt)-len(sp5),bool)]
    fvid=np.load(n+"_vis.npy")
    ev=[]
    for name,(lo,hi,rise) in {"LF":(30,110,10),"HF":(5000,14000,12),"MID":(110,5000,14)}.items():
        e=bl(lo,hi); es=ndimage.uniform_filter1d(e,3)
        base=ndimage.minimum_filter1d(ndimage.uniform_filter1d(e,40),80)  # local floor
        # rise: es[k+8]-min(es[k-12:k])
        pk=[]
        for k in range(14,len(es)-10):
            r=es[k+6]-es[k-12:k].min()
            if r>=rise and es[k+6]>es[k+6-3:k+6+4].max()-0.1: pk.append(k)
        # merge within 120 ms
        last=-99
        for k in pk:
            if k-last>24: ev.append((tt[k],name,round(float(es[k+6]),1),round(float(r),1),bool(spk[k:k+10].any())))
            last=k
    ev.sort()
    out[n]=ev
    nonspeech=[e for e in ev if not e[4]]
    print(n,"events",len(ev),"non-speech",len(nonspeech))
json.dump(out,open("sfx_events.json","w"))
