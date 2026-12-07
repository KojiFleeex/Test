import cv2,numpy as np,sys
a,b,st,name=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
c=cv2.VideoCapture('/home/user/Test/animation/src_links/v01.mp4')
c.set(cv2.CAP_PROP_POS_FRAMES,a)
ims=[]
for i in range(a,b+1):
    ok,f=c.read()
    if not ok:break
    if (i-a)%st==0:
        im=cv2.resize(f,(120,213));cv2.putText(im,str(i),(3,14),cv2.FONT_HERSHEY_SIMPLEX,.45,(0,255,255),1);ims.append(im)
n=12
while len(ims)%n: ims.append(np.zeros_like(ims[0]))
cv2.imwrite(name,np.vstack([np.hstack(ims[i:i+n]) for i in range(0,len(ims),n)]),[cv2.IMWRITE_JPEG_QUALITY,78])
