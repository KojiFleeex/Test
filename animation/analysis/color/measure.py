import cv2, numpy as np, glob, csv, os, colorsys
from scipy import ndimage as ndi
H,W=854,480
def load(p):
    return cv2.cvtColor(cv2.imread(p),cv2.COLOR_BGR2RGB)
def mask_caps():
    m=np.ones((H,W),bool); m[int(.63*H):int(.78*H)]=False; return m
M=mask_caps()
def luma(rgb): 
    f=rgb.astype(np.float32)/255; return .2126*f[...,0]+.7152*f[...,1]+.0722*f[...,2]
def hue_of(rgb_mean):
    r,g,b=[x/255 for x in rgb_mean]; h,s,v=colorsys.rgb_to_hsv(r,g,b); return h*360,s,v
def lap(g,m):
    L=cv2.Laplacian(g,cv2.CV_32F,ksize=3); 
    mm=cv2.erode(m.astype(np.uint8),np.ones((5,5)))>0
    return float(L[mm].var()) if mm.sum()>500 else np.nan
rows=[]
for p in sorted(glob.glob('f/*.png')):
    rgb=load(p); Y=luma(rgb); g=cv2.cvtColor(rgb,cv2.COLOR_RGB2GRAY).astype(np.float32)
    hsv=cv2.cvtColor(rgb,cv2.COLOR_RGB2HSV_FULL).astype(np.float32)/255
    lab=cv2.cvtColor(rgb.astype(np.float32)/255,cv2.COLOR_RGB2Lab)
    C=np.hypot(lab[...,1],lab[...,2])
    y=Y[M]; d={'file':os.path.basename(p)[:-4]}
    d.update(Ymean=y.mean(),Ymed=np.median(y),Yp2=np.percentile(y,2),Yp98=np.percentile(y,98),Ystd=y.std(),
             Smean=hsv[...,1][M].mean(),Cp50=np.percentile(C[M],50),Cp90=np.percentile(C[M],90))
    # exclude ink pixels (Y<0.06) for dark group
    idx=np.where(M)
    ys=Y[M]; order=np.argsort(ys); n=len(ys)
    hi=order[int(.85*n):]; non=order[ys[order]>=0.06]; lo=non[:int(.15*len(non))]
    R=rgb[M].astype(np.float32); 
    for nm,ii in (('hi',hi),('lo',lo)):
        mean=R[ii].mean(0); h,s,v=hue_of(mean); lm=lab[M][ii].mean(0)
        d[nm+'_hue']=h; d[nm+'_sat']=s; d[nm+'_a']=lm[1]; d[nm+'_b']=lm[2]; d[nm+'_hex']='#%02x%02x%02x'%tuple(int(x) for x in mean)
    # sky: top 6% rows, and rows around 'horizon' = row of strongest vertical luma change? use band 30-42%
    top=rgb[:int(.06*H)].reshape(-1,3).mean(0); 
    d['top_hex']='#%02x%02x%02x'%tuple(int(x) for x in top)
    d['top_Y']=luma(top.reshape(1,1,3).astype(np.uint8))[0,0]
    # vignette
    ph,pw=int(.12*H),int(.12*W); 
    corners=np.mean([Y[:ph,:pw].mean(),Y[:ph,-pw:].mean(),Y[-ph:,:pw].mean(),Y[-ph:,-pw:].mean()])
    cy,cx=H//2,W//2; cen=Y[cy-ph:cy+ph,cx-pw*2:cx+pw*2].mean()
    d['corner']=corners; d['center']=cen; d['vig']=corners/max(cen,1e-3)
    # haze: top-third dark point vs bottom third
    t3=Y[:H//3]; b3=Y[2*H//3:]
    d['p5_top']=np.percentile(t3,5); d['p5_bot']=np.percentile(b3[M[2*H//3:]],5)
    d['S_top']=hsv[:H//3,:,1].mean(); d['S_bot']=hsv[2*H//3:,:,1].mean()
    # sharpness regions
    d['lap_top']=lap(g,M&(np.arange(H)[:,None]<H//3)); d['lap_mid']=lap(g,M&(np.abs(np.arange(H)[:,None]-H//2)<H//6))
    d['lap_bot']=lap(g,M&(np.arange(H)[:,None]>2*H//3))
    cm=np.zeros((H,W),bool); cm[H//4:3*H//4,W//4:3*W//4]=True
    d['lap_cen']=lap(g,M&cm); d['lap_all']=lap(g,M)
    gx=cv2.Sobel(g,cv2.CV_32F,1,0); gy=cv2.Sobel(g,cv2.CV_32F,0,1); gm=np.hypot(gx,gy)
    d['gp99']=np.percentile(gm[M],99)
    # bloom: bright, saturated-ish compact blobs
    bright=(Y>0.88)&(hsv[...,1]>0.12)&M
    lab_,nb=ndi.label(bright); best=None
    for i in range(1,nb+1):
        a=(lab_==i).sum()
        if 25<=a<=4000:
            if best is None or a>best[0]: best=(a,i)
    if best:
        a,i=best; b=lab_==i; r=np.sqrt(a/np.pi)
        dist=ndi.distance_transform_edt(~b)
        r1=(dist>1)&(dist<=0.6*r+2)&M; r2=(dist>1.0*r+2)&(dist<=2.5*r+6)&M; r3=(dist>4*r+8)&(dist<=6*r+12)&M
        d['bloom_n']=a; d['bloom_near']=Y[r1].mean(); d['bloom_mid']=Y[r2].mean(); d['bloom_far']=Y[r3].mean() if r3.sum()>50 else np.nan
        d['bloom_excess']=(d['bloom_mid']-d['bloom_far']) if r3.sum()>50 else np.nan
    rows.append(d)
keys=[]
for d in rows:
    for k in d:
        if k not in keys: keys.append(k)
with open('frames.csv','w',newline='') as f:
    w=csv.DictWriter(f,keys); w.writeheader(); w.writerows(rows)
print(len(rows))
