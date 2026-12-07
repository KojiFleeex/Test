import cv2,numpy as np,sys
c=cv2.VideoCapture('/home/user/Test/animation/src_links/v01.mp4')
prev=None;out=[];i=0
while True:
    ok,f=c.read()
    if not ok:break
    g=cv2.cvtColor(cv2.resize(f[:520],(120,130)),cv2.COLOR_BGR2GRAY).astype(float)  # exclude caption area? top 520 rows
    h=cv2.calcHist([cv2.resize(f[:520],(120,130))],[0,1,2],None,[8,8,8],[0,256]*3).ravel();h/=h.sum()
    if prev is not None: out.append((i,np.abs(g-prev[0]).mean(),0.5*np.abs(h-prev[1]).sum()))
    prev=(g,h);i+=1
np.save('d.npy',np.array(out))
a=np.array(out)
print(len(a))
for r in a:
    if r[1]>12 or r[2]>0.25: print(int(r[0]),round(r[1],1),round(r[2],2))
