import cv2,numpy as np,sys
cap=cv2.VideoCapture('/home/user/Test/animation/src_links/v05.mp4')
fr=[]
while True:
    ok,f=cap.read()
    if not ok:break
    fr.append(f)
print(len(fr))
np.save('/tmp/claude-0/s/737107970028/scratchpad/n.npy',np.array([len(fr)]))
step=int(sys.argv[1]);per=int(sys.argv[2]);cols=int(sys.argv[3]);w=int(sys.argv[4]);h=int(w*854/480)
idx=list(range(0,len(fr),step))
for s in range(0,len(idx),per):
    ch=idx[s:s+per];rows=(len(ch)+cols-1)//cols
    img=np.zeros((rows*h,cols*w,3),np.uint8)
    for k,i in enumerate(ch):
        t=cv2.resize(fr[i],(w,h));cv2.putText(t,f"{i} {i/30:.1f}s",(4,18),cv2.FONT_HERSHEY_SIMPLEX,0.55,(0,255,255),2)
        r,c=divmod(k,cols);img[r*h:(r+1)*h,c*w:(c+1)*w]=t
    cv2.imwrite(f'/tmp/claude-0/s/737107970028/scratchpad/f/s{step}_{s//per:02d}.jpg',img,[cv2.IMWRITE_JPEG_QUALITY,80])
