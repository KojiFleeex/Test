import numpy as np, scipy.io.wavfile as w
from scipy import signal, ndimage
for i in range(1,8):
    n=f"v0{i}"; sr,x=w.read(n+".wav"); x=x.astype(float)/32768
    sp=np.load(n+"_sp.npy"); hop=480
    f,t,S=signal.stft(x,sr,nperseg=2048,noverlap=2048-hop); M=np.abs(S)
    m=min(M.shape[1],len(sp)); M=M[:,:m]; sp=sp[:m]
    res={}
    for name,(lo,hi) in {"all":(30,16000),"low30-110":(30,110),"hi5-12k":(5000,12000),"mid1-4k":(1000,4000)}.items():
        b=np.log1p(30*M[(f>=lo)&(f<hi)]); fl=np.maximum(np.diff(b,axis=1),0).sum(0); fl=np.r_[0,fl]
        fl=fl-ndimage.uniform_filter1d(fl,30)
        if name!="low30-110":
            pass
        ac=np.correlate(fl,fl,'full')[len(fl)-1:]; ac/=ac[0]
        lags=np.arange(len(ac))*hop/sr
        sel=(lags>60/200)&(lags<60/60)
        pk,_=signal.find_peaks(ac[sel]); L=lags[sel][pk]; A=ac[sel][pk]
        top=np.argsort(-A)[:4]
        res[name]=[(round(60/L[k],1),round(A[k],2)) for k in top]
    print(n,res)
