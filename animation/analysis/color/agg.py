import pandas as pd, numpy as np, cv2, json
from PIL import Image, ImageDraw, ImageFont
H,W=854,480
MOODS={
 'TAG':{1:[4,8],4:[1,4,6,7,10,16,17],5:[0,2,3,4,5,6,7,9,10]},
 'CANYON':{4:[0,5,11,12,13,14,15]},
 'BEWOELKT':{3:[0,1,2,3,4,5,6,7,8]},
 'GOLDEN':{1:[9,14,18,19],3:[11,13,14,15,16,17,18,19],4:[18,19]},
 'NACHT_BLAU':{1:[10,11,12,13],5:[8,11,12,16,17,18,19],2:[0,12]},
 'GLUEHBIRNE':{1:[0,1,2,3,7],2:[1,16,17,18,19],3:[9,10],4:[8],5:[13,14,15],6:[2,3,4,6,7,8,9,10,11],7:[0,1,2,3,4,6,7,8,9,10,11,16,17,18,19]},
 'NEON':{6:[0,1,5,12,13,14,15,16,17,18,19]},
 'UNTERWASSER':{7:[12,13,14]},
 'BUERO_TAG':{2:[2,3,4,5,6,7,8,10,11,13,14,15]},
}
# note: v03 frames 0-8 overcast day battlefield; v04 0,5,11-14 canyon
lab={}
for m,d in MOODS.items():
    for v,ks in d.items():
        for k in ks: lab[f'v0{v}_{k:02d}']=m
df=pd.read_csv('frames.csv'); df['mood']=df.file.map(lab)
df['video']=df.file.str[:3]
df.to_csv('frames_labeled.csv',index=False)
num=[c for c in df.select_dtypes('number').columns]
pd.set_option('display.width',250,'display.max_columns',40,'display.float_format','{:.3f}'.format)
print(df.groupby('video')[num].mean()[['Ymean','Ymed','Yp2','Yp98','Ystd','Smean','Cp50','Cp90','vig']])
print(df.groupby('mood')[num].median()[['Ymean','Ymed','Yp2','Yp98','Ystd','Smean','Cp50','Cp90','hi_hue','lo_hue','hi_b','lo_b','vig','p5_top','p5_bot','S_top','S_bot']])
print(df.mood.value_counts())
# palette per mood
def cl(rgbpix,k=7):
    lab_=cv2.cvtColor(rgbpix.reshape(-1,1,3).astype(np.uint8),cv2.COLOR_RGB2Lab).reshape(-1,3).astype(np.float32)
    crit=(cv2.TERM_CRITERIA_EPS+cv2.TERM_CRITERIA_MAX_ITER,40,.5)
    _,lb,cen=cv2.kmeans(lab_,k,None,crit,3,cv2.KMEANS_PP_CENTERS)
    cnt=np.bincount(lb.ravel(),minlength=k)/len(lb)
    rgb=cv2.cvtColor(cen.reshape(-1,1,3).astype(np.uint8),cv2.COLOR_Lab2RGB).reshape(-1,3)
    return rgb,cnt
pal={}
Mk=np.ones((H,W),bool); Mk[int(.63*H):int(.78*H)]=False
for m in MOODS:
    pix=[]
    for f in df[df.mood==m].file:
        im=cv2.cvtColor(cv2.imread(f'f/{f}.png'),cv2.COLOR_BGR2RGB)
        Y=(.2126*im[...,0]+.7152*im[...,1]+.0722*im[...,2])/255
        sel=Mk&(Y>0.08)
        px=im[sel][::37]; pix.append(px)
    pix=np.vstack(pix)
    rgb,cnt=cl(pix,7)
    Yc=(.2126*rgb[:,0]+.7152*rgb[:,1]+.0722*rgb[:,2])/255
    o=np.argsort(Yc)
    pal[m]=[('#%02x%02x%02x'%tuple(rgb[i]),float(cnt[i]),float(Yc[i])) for i in o]
json.dump(pal,open('palettes.json','w'),indent=1)
for m,p in pal.items(): print(m,[x[0] for x in p])
