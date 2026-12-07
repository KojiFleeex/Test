import cv2,numpy as np,json
cap=cv2.VideoCapture('/home/user/Test/animation/src_links/v05.mp4')
prev=None;d=[];i=0;fr=[]
while True:
    ok,f=cap.read()
    if not ok:break
    s=cv2.resize(f,(120,214)).astype(np.float32)
    # mask caption zone (centre band)
    if prev is not None:
        m=np.abs(s-prev);m[70:150,:,:]*=0.0
        d.append(float(m.mean()))
    else:d.append(0)
    prev=s;i+=1
json.dump(d,open('diff.json','w'))
print(i)
d=np.array(d)
for k in np.argsort(-d)[:60]:print(k,round(k/30,2),round(d[k],2))
