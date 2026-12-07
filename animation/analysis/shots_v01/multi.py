import cv2,numpy as np,sys
name=sys.argv[1];regs=[tuple(map(int,r.split(':'))) for r in sys.argv[2:]]
c=cv2.VideoCapture('/home/user/Test/animation/src_links/v01.mp4')
fr=[]
i=0
need={}
for a,b,s in regs:
    for k in range(a,b+1,s): need[k]=1
while True:
    ok,f=c.read()
    if not ok:break
    if i in need:
        im=cv2.resize(f,(100,178));cv2.putText(im,str(i),(3,14),cv2.FONT_HERSHEY_SIMPLEX,.45,(0,255,255),1);fr.append(im)
    i+=1
n=14
while len(fr)%n: fr.append(np.zeros_like(fr[0]))
cv2.imwrite(name,np.vstack([np.hstack(fr[i:i+n]) for i in range(0,len(fr),n)]),[cv2.IMWRITE_JPEG_QUALITY,78])
