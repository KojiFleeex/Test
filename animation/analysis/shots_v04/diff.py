import cv2,numpy as np,sys
c=cv2.VideoCapture('/home/user/Test/animation/src_links/v04.mp4')
prev=None;out=[];i=0
while True:
    r,f=c.read()
    if not r:break
    g=cv2.resize(cv2.cvtColor(f,cv2.COLOR_BGR2GRAY),(96,170)).astype(float)
    m=f.reshape(-1,3).mean()
    if prev is not None: out.append((i,np.abs(g-prev).mean(),m))
    prev=g;i+=1
np.save('d.npy',np.array(out))
d=np.array(out)
print(i)
for k,v,m in d:
    if v>8: print(int(k),round(v,1),round(m,1))
