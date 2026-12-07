import numpy as np, json, os
from scipy import signal, ndimage
ev=json.load(open("sfx_events.json"))
rng=np.random.default_rng(1)
allD=[];summ={}
for n,E in ev.items():
    D,SH=np.load(n+"_vis.npy"); nfr=len(D)
    med=ndimage.median_filter(D,61)
    pk,_=signal.find_peaks(D,height=25,distance=6,prominence=15)
    cuts=[int(p) for p in pk if D[p]>2.2*med[p]]
    # camera moves: runs where SH>2.5 smoothed
    s=ndimage.uniform_filter1d(np.minimum(SH,15),5)>2.0
    d=np.diff(np.r_[0,s.astype(int),0]); mv=[int(a) for a,b in zip(np.where(d==1)[0],np.where(d==-1)[0]) if b-a>=4]
    vis=sorted(set(cuts+mv))
    # audio sfx events: non-speech (any band) + LF anywhere with strong level; merge 100ms
    au=[]
    for t,b,l,r,sp in E:
        if (not sp) or (b=="LF" and l>-35): au.append((t,b,l))
    au.sort(); m=[]
    for a in au:
        if m and a[0]-m[-1][0]<0.12: m[-1]=(m[-1][0],m[-1][1]+"+"+a[1],max(m[-1][2],a[2]))
        else: m.append((a[0],a[1],a[2]))
    af=np.array([a[0]*30 for a in m])
    deltas=[]
    for a in m:
        fa=a[0]*30
        if vis:
            j=int(np.argmin([abs(fa-v) for v in vis])); dd=fa-vis[j]
            if abs(dd)<=15: deltas.append(dd)
    # for each visual event: nearest audio within +-15f
    hit=[];offs=[]
    for v in vis:
        if len(af): 
            dd=af-v; j=np.argmin(abs(dd)); 
            if abs(dd[j])<=15: hit.append(1); offs.append(dd[j])
            else: hit.append(0)
        else: hit.append(0)
    # chance: random frames
    rnd=rng.integers(15,nfr-15,2000); ch=np.mean([ (abs(af-r)<=15).any() for r in rnd]) if len(af) else 0
    summ[n]=dict(n_audio_sfx=len(m),n_cuts=len(cuts),n_moves=len(mv),vis_with_audio=float(np.mean(hit)) if hit else 0,chance=float(ch),
      med_off=float(np.median(offs)) if offs else None,offs=[round(o,1) for o in offs],
      audio=[(round(a[0],2),a[1],round(a[2],0)) for a in m],cuts=[round(c/30,2) for c in cuts],moves=[round(c/30,2) for c in mv])
    print(n,{k:v for k,v in summ[n].items() if k not in("audio","cuts","moves")})
    print("   cuts(s)",summ[n]["cuts"]); print("   moves(s)",summ[n]["moves"]); print("   audio",summ[n]["audio"])
json.dump(summ,open("match.json","w"),indent=1)
