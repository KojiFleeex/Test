import numpy as np, scipy.io.wavfile as w, json
from scipy import signal, ndimage
res={}
for i in range(1,8):
    n=f"v0{i}"; words=json.load(open(f"../transcripts/{n}_words.json"))
    sr,x=w.read(n+".wav"); x=x.astype(float)/32768; hop=480
    f,t,S=signal.stft(x,sr,nperseg=1024,noverlap=1024-hop); P=np.abs(S)**2; tt=np.arange(P.shape[1])*hop/sr
    spk=np.zeros(len(tt),bool)
    for wd in words: spk[(tt>=wd["s"]-0.06)&(tt<=wd["e"]+0.08)]=True
    hf=10*np.log10(P[(f>=3000)&(f<14000)].sum(0)+1e-12); lf=10*np.log10(P[(f<120)].sum(0)+1e-12)
    tot=10*np.log10(P.sum(0)+1e-12)
    D,SH=np.load(n+"_vis.npy")
    # candidate ns segments >=60ms
    ns=~spk; lab,k=ndimage.label(ns)
    out=[]
    for j in range(1,k+1):
        idx=np.where(lab==j)[0]
        if len(idx)<6: continue
        out.append((round(float(tt[idx[0]]),2),round(len(idx)*0.01,2),round(float(np.max(tot[idx])),1),round(float(np.median(tot[idx])),1),round(float(np.max(hf[idx])),1),round(float(np.max(lf[idx])),1)))
    res[n]=out
    print(n,"word-free segs >=60ms:",len(out),"total",round(sum(o[1] for o in out),1),"s; median pk total",np.median([o[2] for o in out]),"median level",np.median([o[3] for o in out]),"; segs with pk>-30:",sum(o[2]>-30 for o in out))
    print("   loud:",[o for o in out if o[2]>-28])
json.dump(res,open("wordfree.json","w"))
