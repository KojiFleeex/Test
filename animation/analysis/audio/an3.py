import numpy as np, scipy.io.wavfile as w, json, os
from scipy import signal, ndimage
R=json.load(open("an2.json")); 
allprof=[]
for i in range(1,8):
    n=f"v0{i}"; r=R[n]
    sr,x=w.read(n+".wav"); x=x.astype(float)/32768; hop=480
    f,t,S=signal.stft(x,sr,nperseg=1024,noverlap=1024-hop); P=np.abs(S)**2
    sp=np.load(n+"_sp.npy"); m=min(P.shape[1],len(sp)); P=P[:,:m]; sp=sp[:m]
    tot=10*np.log10(P.sum(0)+1e-12); lf=10*np.log10(P[(f>=40)&(f<110)].sum(0)+1e-12)
    d=np.diff(np.r_[0,sp.astype(int),0]); en=np.where(d==-1)[0]; st=np.where(d==1)[0]
    prof=[];proflf=[]
    for k in range(len(en)-1):
        a=en[k]; b=st[k+1]  # pause from a to b
        if (b-a)*0.01>=0.4:
            prof.append(tot[a-10:a+40]); proflf.append(lf[a-10:a+40])
    prof=np.array(prof); proflf=np.array(proflf)
    r["n_long_pauses_0.4"]=len(prof)
    if len(prof):
        mp=np.median(prof,0); r["decay_prof_total"]=[round(float(v),1) for v in mp[::5]]  # every 50 ms from -100ms
        r["decay_prof_lf"]=[round(float(v),1) for v in np.median(proflf,0)[::5]]
    if os.path.exists(f"../transcripts/{n}_words.json"):
        wd=json.load(open(f"../transcripts/{n}_words.json")); nw=len(wd)
        sp_t=sp.sum()*0.01
        r["words"]=nw; r["wps_total"]=nw/r["dur"]; r["wps_speech"]=nw/sp_t; r["wps_first_last"]=nw/(r["last"]-r["first"])
        gaps=np.array([wd[k+1]["s"]-wd[k]["e"] for k in range(nw-1)])
        r["wordgap_gt0.25"]=int((gaps>0.25).sum()); r["wordgap_gt0.25_total"]=float(gaps[gaps>0.25].sum())
        r["wordgap_gt0.25_mean"]=float(gaps[gaps>0.25].mean()) if (gaps>0.25).any() else 0
        r["wordgap_gt0.4"]=int((gaps>0.4).sum())
        r["sent_end_gaps"]=[ (round(wd[k]["e"],2),round(float(gaps[k]),2)) for k in range(nw-1) if gaps[k]>0.25 and wd[k]["w"][-1] in ".?!"]
        r["first_word_start"]=wd[0]["s"]; r["last_word_end"]=wd[-1]["e"]
    print(n,{k:v for k,v in r.items() if k in("n_long_pauses_0.4","decay_prof_total","decay_prof_lf","wps_total","wps_speech","wps_first_last","wordgap_gt0.25","wordgap_gt0.25_mean","words")})
json.dump(R,open("an3.json","w"),indent=1,default=float)
