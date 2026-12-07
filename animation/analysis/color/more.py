import cv2,numpy as np,pandas as pd,json
from scipy import ndimage as ndi
H,W=854,480
df=pd.read_csv('frames_all.csv')
Mk=np.ones((H,W),bool); Mk[int(.63*H):int(.78*H)]=False
hx=lambda c:'#%02x%02x%02x'%tuple(int(round(x)) for x in c)
def Yf(im): return (.2126*im[...,0]+.7152*im[...,1]+.0722*im[...,2])/255
res={}
vigmaps={}
for grp,key in (('mood','mood'),('video','video')):
  for name,d in df.groupby(key):
    acc=np.zeros((H,W),np.float64); wacc=np.zeros((H,W)); bp=[];wp=[];hi=[];lo=[]; rad=[]
    for f in d.file:
        im=cv2.cvtColor(cv2.imread(f'f/{f}.png'),cv2.COLOR_BGR2RGB).astype(np.float32)
        Y=Yf(im); m=Mk
        acc+=np.where(m,Y/Y[m].mean(),0); wacc+=m
        px=im[m]; y=Y[m]; o=np.argsort(y); n=len(o)
        nz=o[y[o]>=.06]
        bp.append(px[nz[:int(.05*len(nz))]].mean(0)); wp.append(px[o[int(.95*n):]].mean(0))
        hi.append(px[o[int(.85*n):]].mean(0)); lo.append(px[nz[:int(.15*len(nz))]].mean(0))
    mp=acc/np.maximum(wacc,1)
    # radial: corner patches vs centre (normalised mean map)
    ph,pw=int(.12*H),int(.12*W)
    cor=np.mean([mp[:ph,:pw].mean(),mp[:ph,-pw:].mean(),mp[-ph:,:pw].mean(),mp[-ph:,-pw:].mean()])
    cen=mp[H//2-ph:H//2+ph,W//2-2*pw:W//2+2*pw].mean()
    # edge-mid: left/right edge centre
    side=np.mean([mp[H//2-ph:H//2+ph,:pw].mean(),mp[H//2-ph:H//2+ph,-pw:].mean()])
    top=mp[:ph,W//2-2*pw:W//2+2*pw].mean(); bot=mp[-ph:,W//2-2*pw:W//2+2*pw].mean()
    res[(grp,name)]=dict(n=len(d),corner_over_center=cor/cen,side_over_center=side/cen,top_over_center=top/cen,bot_over_center=bot/cen,
        bp=hx(np.mean(bp,0)),wp=hx(np.mean(wp,0)),hi=hx(np.mean(hi,0)),lo=hx(np.mean(lo,0)))
    vigmaps[name]=mp
for k,v in res.items(): print(k,{a:(round(b,3) if isinstance(b,float) else b) for a,b in v.items()})
json.dump({f'{a}:{b}':v for (a,b),v in res.items()},open('more.json','w'),indent=1)
# haze: per-mood p5_top vs p5_bot etc & saturation top vs bottom (already) ; corr between depth(Y position) lift
# sun disc search on golden/day frames: very bright, warm, compact, high-sat halo
print('--sun')
for f in df[df.mood.isin(['GOLDEN','TAG','BEWOELKT'])].file:
    im=cv2.cvtColor(cv2.imread(f'f/{f}.png'),cv2.COLOR_BGR2RGB).astype(np.float32); Y=Yf(im)
    b=(Y>0.97)&Mk; b[int(.45*H):]=False
    lb,n=ndi.label(b)
    for i in range(1,n+1):
        a=(lb==i).sum()
        if 150<a<8000:
            ys,xs=np.where(lb==i); c=im[lb==i].mean(0)
            if c[0]>=c[2]-3 and c[0]>230:
                print(f,'area',a,'cx%.2f cy%.2f'%(xs.mean()/W,ys.mean()/H),hx(c))
