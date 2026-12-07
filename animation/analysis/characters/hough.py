import cv2,numpy as np,glob,json
res={}
for f in sorted(glob.glob('raw/v?_??.png')):
    im=cv2.imread(f); g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY); g=cv2.GaussianBlur(g,(5,5),1.5)
    c=cv2.HoughCircles(g,cv2.HOUGH_GRADIENT,dp=1.2,minDist=40,param1=120,param2=38,minRadius=22,maxRadius=130)
    out=[]
    if c is not None:
        for x,y,r in c[0]:
            x,y,r=int(x),int(y),int(r)
            if x-r<0 or y-r<0 or x+r>=480 or y+r>=854: continue
            patch=im[y-r//2:y+r//2,x-r//2:x+r//2]
            lab=cv2.cvtColor(patch,cv2.COLOR_BGR2LAB).reshape(-1,3).astype(float)
            med=np.median(lab,0); 
            out.append((x,y,r,int(med[0]),round(float(np.median(np.abs(lab-med).sum(1))),1)))
    res[f]=out
    vis=im.copy()
    for (x,y,r,L,s) in out: cv2.circle(vis,(x,y),r,(0,0,255),2); cv2.putText(vis,f'{L}/{s}',(x-15,y),0,0.5,(0,255,0),1)
    cv2.imwrite(f.replace('raw/','raw/hc_'),vis)
json.dump(res,open('hough.json','w'))
print({k:len(v) for k,v in res.items()})
