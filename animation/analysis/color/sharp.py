import cv2,numpy as np,pandas as pd
H,W=854,480
df=pd.read_csv('frames_labeled.csv')
M=np.ones((H,W),bool); M[int(.63*H):int(.78*H)]=False
Mer=cv2.erode(M.astype(np.uint8),np.ones((9,9)))>0
yy,xx=np.mgrid[:H,:W]
regs={'top':yy<H*.33,'mid':(yy>=H*.33)&(yy<H*.66),'bot':yy>=H*.66,'cen':(abs(yy-H/2)<H*.17)&(abs(xx-W/2)<W*.3),
      'edge':(xx<W*.15)|(xx>W*.85)}
rows=[]
for f in df.file:
    g=cv2.cvtColor(cv2.imread(f'f/{f}.png'),cv2.COLOR_BGR2GRAY).astype(np.float32)/255
    g=cv2.GaussianBlur(g,(0,0),.6)
    gx=cv2.Sobel(g,cv2.CV_32F,1,0,ksize=3)/8; gy=cv2.Sobel(g,cv2.CV_32F,0,1,ksize=3)/8
    gm=np.hypot(gx,gy)
    d={'file':f}
    for k,r in regs.items():
        m=r&Mer
        if m.sum()<2000: d['SH_'+k]=np.nan; continue
        # local contrast for edge: 95-5 percentile
        c=np.percentile(g[m],97)-np.percentile(g[m],3)
        d['SH_'+k]=np.percentile(gm[m],98)/max(c,.05)
        d['G_'+k]=np.percentile(gm[m],98)
    rows.append(d)
s=pd.DataFrame(rows); s.to_csv('sharp.csv',index=False)
df=df.merge(s,on='file')
df['bgr']=df.SH_top/df.SH_cen; df['edr']=df.SH_edge/df.SH_cen
pd.set_option('display.width',250,'display.float_format','{:.3f}'.format)
print(df[['SH_top','SH_mid','SH_bot','SH_cen','SH_edge','bgr','edr']].describe())
print(df.groupby('video')[['SH_top','SH_mid','SH_bot','SH_cen','bgr','edr']].median())
for th in (.5,.6,.7): print(th,(df.bgr<th).mean(),(df.edr<th).mean(), (df[['SH_top','SH_bot','SH_edge']].min(axis=1)/df.SH_cen<th).mean())
print(df.groupby('video').apply(lambda d:(d[['SH_top','SH_bot','SH_edge']].min(axis=1)/d.SH_cen<.6).mean()))
print(df.groupby('mood').apply(lambda d:(d[['SH_top','SH_bot','SH_edge']].min(axis=1)/d.SH_cen<.6).mean()))
df.to_csv('frames_all.csv',index=False)
# list lowest bgr
print(df.sort_values('bgr')[['file','SH_cen','SH_top','bgr','edr']].head(25))
