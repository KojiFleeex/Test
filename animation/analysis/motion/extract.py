import cv2, numpy as np, sys, json
v=sys.argv[1]
cap=cv2.VideoCapture(f'/home/user/Test/animation/src_links/{v}.mp4')
W,H=480,854
cy=np.array([W/2,H/2])
mask=np.full((H,W),255,np.uint8); mask[int(.52*H):int(.84*H),:]=0
prev=None;rows=[]
fp=dict(maxCorners=400,qualityLevel=0.01,minDistance=12,mask=mask)
lk=dict(winSize=(31,31),maxLevel=5,criteria=(cv2.TERM_CRITERIA_EPS|cv2.TERM_CRITERIA_COUNT,30,0.01))
win=cv2.createHanningWindow((W,H),cv2.CV_32F)
i=0
while True:
    ok,fr=cap.read()
    if not ok:break
    g=cv2.cvtColor(fr,cv2.COLOR_BGR2GRAY)
    hsv=cv2.cvtColor(fr,cv2.COLOR_BGR2HSV)
    m=mask>0
    r=dict(f=i,luma=float(g[m].mean()),sat=float(hsv[...,1][m].mean()),
      lap=float(cv2.Laplacian(g,cv2.CV_64F)[m].var()),
      white=float((g[m]>235).mean()))
    if prev is not None:
        pg,ph=prev
        r['diff']=float(np.abs(g.astype(np.float32)-pg)[m].mean())
        h1=cv2.calcHist([g],[0],mask,[32],[0,256]);h2=cv2.calcHist([pg.astype(np.uint8)],[0],mask,[32],[0,256])
        r['hc']=float(cv2.compareHist(h1,h2,cv2.HISTCMP_CORREL))
        # LK
        p0=cv2.goodFeaturesToTrack(pg.astype(np.uint8),**fp)
        tx=ty=rot=0;sc=1;n=0;inl=0
        if p0 is not None and len(p0)>=8:
            p1,st,_=cv2.calcOpticalFlowPyrLK(pg.astype(np.uint8),g,p0,None,**lk)
            ok_=st.ravel()==1
            a=p0[ok_].reshape(-1,2)-cy;b=p1[ok_].reshape(-1,2)-cy
            n=len(a)
            if n>=8:
                M,inm=cv2.estimateAffinePartial2D(a,b,method=cv2.RANSAC,ransacReprojThreshold=1.5)
                if M is not None:
                    sc=float(np.hypot(M[0,0],M[1,0]));rot=float(np.degrees(np.arctan2(M[1,0],M[0,0])))
                    tx,ty=float(M[0,2]),float(M[1,2]);inl=int(inm.sum())
        r.update(tx=tx,ty=ty,sc=sc,rot=rot,n=n,inl=inl)
        # phase correlation (global translation, robust for big moves)
        gm=g.astype(np.float32)*(mask>0)
        pm=pg*(mask>0)
        (px,py),resp=cv2.phaseCorrelate(pm*win,gm*win)
        r.update(px=float(px),py=float(py),pr=float(resp))
    rows.append(r);prev=(g,None)
    prev=(g.astype(np.float32),None);i+=1
json.dump(rows,open(f'{v}_raw.json','w'))
print(v,i)
