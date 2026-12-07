import cv2,numpy as np,sys
c=cv2.VideoCapture('/home/user/Test/animation/src_links/v03.mp4')
step=float(sys.argv[3]);t0=float(sys.argv[1]);n=int(sys.argv[2]);cols=int(sys.argv[4]) if len(sys.argv)>4 else 5
W,Hh=150,267
tiles=[]
for k in range(n):
    t=t0+k*step
    c.set(cv2.CAP_PROP_POS_FRAMES,round(t*30));ok,f=c.read()
    if not ok:f=np.zeros((854,480,3),np.uint8)
    f=cv2.resize(f,(W,Hh));cv2.putText(f,f"{t:.2f}",(4,18),cv2.FONT_HERSHEY_SIMPLEX,.6,(0,255,255),2);tiles.append(f)
while len(tiles)%cols:tiles.append(np.zeros_like(tiles[0]))
rows=[np.hstack(tiles[i:i+cols]) for i in range(0,len(tiles),cols)]
cv2.imwrite(sys.argv[5] if len(sys.argv)>5 else 'out.jpg',np.vstack(rows),[cv2.IMWRITE_JPEG_QUALITY,80])
