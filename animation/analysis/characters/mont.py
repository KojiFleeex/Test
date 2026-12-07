import cv2,numpy as np,sys
names=sys.argv[2:]; out=sys.argv[1]
tiles=[]
for n in names:
    im=cv2.imread(f'raw/{n}.png')
    ov=im.copy()
    for x in range(0,480,100):
        cv2.line(ov,(x,0),(x,853),(255,0,255),1); cv2.putText(ov,str(x),(x+2,12),0,0.45,(255,0,255),1)
    for y in range(0,854,100):
        cv2.line(ov,(0,y),(479,y),(255,0,255),1); cv2.putText(ov,str(y),(2,y-2),0,0.45,(255,0,255),1)
    im=cv2.addWeighted(ov,0.7,im,0.3,0)
    cv2.putText(im,n,(180,845),0,0.7,(0,0,255),2)
    tiles.append(cv2.resize(im,None,fx=0.6,fy=0.6))
cv2.imwrite(out,np.hstack(tiles))
