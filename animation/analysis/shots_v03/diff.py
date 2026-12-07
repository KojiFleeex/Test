import cv2,numpy as np,sys
c=cv2.VideoCapture('/home/user/Test/animation/src_links/v03.mp4')
prev=None;out=[];i=0
while True:
    ok,f=c.read()
    if not ok:break
    g=cv2.cvtColor(cv2.resize(f,(120,214)),cv2.COLOR_BGR2GRAY).astype(float)
    # mask caption band (rows 55-75% height)
    if prev is not None:
        d=np.abs(g-prev); d[int(214*.5):int(214*.78),:]=0
        out.append((i,d.mean(),(np.abs(g-prev)>40).mean()))
    prev=g;i+=1
np.save('/home/user/Test/animation/analysis/shots_v03/d.npy',np.array(out))
a=np.array(out)
print(len(a))
for r in a:
    if r[1]>6: print(int(r[0]),round(r[0]/30,2),round(r[1],1))
