import numpy as np,cv2
raw=np.fromfile('hi.raw',np.uint8).reshape(-1,284,160,3)
g=[cv2.cvtColor(f,cv2.COLOR_RGB2GRAY) for f in raw]
mask=np.full((284,160),255,np.uint8); mask[185:215]=0
shots=[("S1",0,56),("S2",64,134),("S3a",143,238),("S3b",246,309),("S4",320,410),("S5",420,490),("S6",498,718),("S7",726,805),("S8a",814,1105),("S9",1118,1220),("S10",1228,1303),("S11",1312,1350)]
step=6
for name,a,b in shots:
    out=[]
    for t in range(a,b-step,step):
        p=cv2.goodFeaturesToTrack(g[t],200,0.01,5,mask=mask)
        if p is None or len(p)<10: continue
        q,st,_=cv2.calcOpticalFlowPyrLK(g[t],g[t+step],p,None)
        st=st.ravel()==1
        if st.sum()<10: continue
        M,inl=cv2.estimateAffinePartial2D(p[st],q[st],method=cv2.RANSAC,ransacReprojThreshold=1.5)
        if M is None: continue
        s=np.hypot(M[0,0],M[1,0]); rot=np.degrees(np.arctan2(M[1,0],M[0,0]))
        out.append((t,M[0,2]/160/(step/30),M[1,2]/284/(step/30),(s-1)/(step/30)*100,rot/(step/30)))
    o=np.array(out)
    print(name,a,b,"dur %.2fs"%((b-a)/30))
    # summary at ~0.5s granularity
    for k in range(0,len(o),3):
        r=o[k:k+3].mean(0); print("  f%4d tx %+.2f ty %+.2f /s(frame frac)  zoom %+.1f%%/s rot %+.1f deg/s"%(r[0],r[1],r[2],r[3],r[4]))
