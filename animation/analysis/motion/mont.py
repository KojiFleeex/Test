import cv2,sys,numpy as np
v=sys.argv[1];fr=[int(x) for x in sys.argv[2].split(',')];out=sys.argv[3];off=int(sys.argv[4]) if len(sys.argv)>4 else -3
cap=cv2.VideoCapture(f'/home/user/Test/animation/src_links/{v}.mp4')
rows=[]
for f in fr:
    ims=[]
    for k in range(8):
        cap.set(cv2.CAP_PROP_POS_FRAMES,max(0,f+off+k));ok,im=cap.read()
        im=cv2.resize(im,(90,160));cv2.putText(im,str(f+off+k),(2,12),0,0.4,(0,255,255),1);ims.append(im)
    rows.append(np.hstack(ims))
cv2.imwrite(out,np.vstack(rows))
