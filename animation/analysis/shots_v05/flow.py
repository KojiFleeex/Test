import cv2,numpy as np,json
cap=cv2.VideoCapture('/home/user/Test/animation/src_links/v05.mp4')
g=[]
while True:
    ok,f=cap.read()
    if not ok:break
    g.append(cv2.cvtColor(cv2.resize(f,(120,214)),cv2.COLOR_BGR2GRAY))
B=[0,181,387,496,566,578,683,714,799,814,896,924,1101,1172,1285,1496,1573,1682,1937]
res=[]
mag=[]
for k in range(1,len(g)):
    fl=cv2.calcOpticalFlowFarneback(g[k-1],g[k],None,0.5,3,15,3,5,1.2,0)
    m=np.hypot(fl[...,0],fl[...,1])
    mag.append((float(np.median(m[:60])+np.median(m[150:]))/2*4, float(fl[...,0].mean()*4), float(fl[...,1].mean()*4)))  # px @480 per frame, bg medians top&bottom, avg dx, dy
mag=np.array(mag)
np.save('flow.npy',mag)
for i in range(len(B)-1):
    a,b=B[i],B[i+1]
    seg=mag[a:b-1] if a>0 else mag[0:b-1]
    print(i+1,a,b,f"{(b-a)/30:.2f}s", 'med_px/f',round(float(np.median(seg[:,0])),2),'p90',round(float(np.percentile(seg[:,0],90)),2),'max',round(float(seg[:,0].max()),1),'dx',round(float(seg[:,1].mean()),2),'dy',round(float(seg[:,2].mean()),2),'static%',round(float((seg[:,0]<0.15).mean()*100)))
