import cv2,numpy as np,glob,json,os
res={}
for fn in sorted(glob.glob("f/v0?_*.png")):
    im=cv2.imread(fn);hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV)
    m=((hsv[...,1]<45)&(hsv[...,2]>215)).astype(np.uint8)
    m[565:640]=0
    m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((5,5),np.uint8))
    n,l,st,cen=cv2.connectedComponentsWithStats(m)
    best=None
    for i in range(1,n):
        x,y,w,h,a=st[i]
        if a<1800 or a>90000: continue
        fill=a/(w*h); asp=w/h
        if fill>0.62 and 0.75<asp<1.4:
            if best is None or a>best[4]: best=(x,y,w,h,a)
    if best:
        x,y,w,h,a=best
        res[os.path.basename(fn)[:-4]]=dict(cy=round((y+h/2)/854*100,1),top=round(y/854*100,1),bot=round((y+h)/854*100,1),cx=round((x+w/2)/480*100,1),d=round(w/480*100,1))
json.dump(res,open("heads.json","w"),indent=0)
print(len(res))
# draw check sheets
from PIL import Image,ImageDraw
ks=list(res)
for s in range(0,len(ks),24):
    sh=Image.new("RGB",(8*180,3*320))
    for i,k in enumerate(ks[s:s+24]):
        im=Image.open(f"f/{k}.png").resize((180,320));d=ImageDraw.Draw(im);r=res[k]
        x=r['cx']/100*180;y=r['cy']/100*320;rr=r['d']/200*180
        d.ellipse((x-rr,y-rr,x+rr,y+rr),outline=(255,0,0),width=2);d.text((2,2),k,fill=(255,255,0))
        sh.paste(im,((i%8)*180,(i//8)*320))
    sh.save(f"heads_{s//24}.jpg",quality=80)
