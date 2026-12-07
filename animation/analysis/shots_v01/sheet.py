import cv2,numpy as np,sys
c=cv2.VideoCapture('/home/user/Test/animation/src_links/v01.mp4')
frames={}
i=0
while True:
    ok,f=c.read()
    if not ok:break
    if i%15==0: frames[i]=cv2.resize(f,(150,267))
    i+=1
keys=sorted(frames);per=30
for s in range(0,len(keys),per):
    ks=keys[s:s+per];rows=[]
    for r in range(0,len(ks),10):
        row=[]
        for k in ks[r:r+10]:
            im=frames[k].copy();cv2.putText(im,str(k),(4,16),cv2.FONT_HERSHEY_SIMPLEX,.5,(0,255,255),2);row.append(im)
        while len(row)<10: row.append(np.zeros_like(row[0]))
        rows.append(np.hstack(row))
    cv2.imwrite(f'sheet_{s//per}.jpg',np.vstack(rows),[cv2.IMWRITE_JPEG_QUALITY,80])
