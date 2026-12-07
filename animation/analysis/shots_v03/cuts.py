import cv2,numpy as np
c=cv2.VideoCapture('/home/user/Test/animation/src_links/v03.mp4')
H=[];G=[]
while True:
    ok,f=c.read()
    if not ok:break
    s=cv2.resize(f,(96,170))
    h=cv2.calcHist([cv2.cvtColor(s,cv2.COLOR_BGR2HSV)],[0,1,2],None,[8,4,4],[0,180,0,256,0,256]).flatten();h/=h.sum()
    H.append(h);G.append(cv2.cvtColor(s,cv2.COLOR_BGR2GRAY).astype(float))
n=len(H)
hd=np.array([0.5*np.abs(H[i]-H[i-1]).sum() for i in range(1,n)])
gd=np.array([np.abs(G[i]-G[i-1])[:85].mean() for i in range(1,n)])  # top half only (no caption)
# spike vs local median
res=[]
for i in range(len(gd)):
    lo=max(0,i-6);hi=min(len(gd),i+7)
    nb=np.r_[gd[lo:i],gd[i+1:hi]]
    res.append((i+1,gd[i],np.median(nb),hd[i]))
for f,g,m,h in res:
    if g>2.2*m+4 or h>0.25: print(f,round(f/30,2),round(g,1),round(m,1),round(h,2))
