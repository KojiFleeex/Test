import cv2,numpy as np
c=cv2.VideoCapture('/home/user/Test/animation/src_links/v07.mp4')
prev=None;i=0;out=[]
while True:
    r,f=c.read()
    if not r:break
    s=cv2.resize(f,(60,106)).astype(float)
    if prev is not None: out.append((i,np.abs(s-prev).mean()))
    prev=s;i+=1
print(i)
for k,d in out:
    if d>12: print(k,round(k/30,2),round(d,1))
