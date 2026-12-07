import cv2,numpy as np,sys
cap=cv2.VideoCapture('/home/user/Test/animation/src_links/v05.mp4')
fr=[]
while True:
    ok,f=cap.read()
    if not ok:break
    fr.append(f)
a,b,step,cols,w,name=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5]),sys.argv[6]
h=int(w*854/480);idx=[int(x) for x in sys.argv[7].split(',')];rows=(len(idx)+cols-1)//cols
img=np.zeros((rows*h,cols*w,3),np.uint8)
for k,i in enumerate(idx):
    t=cv2.resize(fr[i],(w,h));cv2.putText(t,f"{i}",(3,16),cv2.FONT_HERSHEY_SIMPLEX,0.5,(0,255,255),2)
    r,c=divmod(k,cols);img[r*h:(r+1)*h,c*w:(c+1)*w]=t
cv2.imwrite(f'/tmp/claude-0/s/737107970028/scratchpad/f/{name}.jpg',img,[cv2.IMWRITE_JPEG_QUALITY,78])
