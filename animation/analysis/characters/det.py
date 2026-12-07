import cv2,numpy as np,glob,sys,json
out={}
for f in sorted(glob.glob('raw/*.png')):
    im=cv2.imread(f); h,w=im.shape[:2]
    hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV)
    m=((hsv[...,2]>200)&(hsv[...,1]<45)).astype(np.uint8)
    m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((5,5),np.uint8))
    n,lab,st,cen=cv2.connectedComponentsWithStats(m)
    c=[]
    for i in range(1,n):
        x,y,ww,hh,a=st[i]
        if a<1500 or ww>w*0.95: continue
        fill=a/(ww*hh)
        # circularity
        cnt,_=cv2.findContours((lab==i).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
        cc=max(cnt,key=cv2.contourArea);per=cv2.arcLength(cc,True);circ=4*np.pi*cv2.contourArea(cc)/per**2
        hw=hh/ww
        if circ>0.8 and 0.7<hw<1.3 and fill>0.6: c.append((int(x),int(y),int(ww),int(hh),round(circ,2),int(a)))
    out[f]=c
    vis=im.copy()
    for (x,y,ww,hh,_,_) in c: cv2.rectangle(vis,(x,y),(x+ww,y+hh),(0,0,255),2)
    cv2.imwrite(f.replace('raw/','raw/det_'),vis)
json.dump(out,open('det.json','w'))
for k,v in out.items(): print(k,len(v),v[:3])
