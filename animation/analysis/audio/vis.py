import cv2, numpy as np, sys
for i in range(1,8):
    n=f"v0{i}"; cap=cv2.VideoCapture(f"../../src_links/{n}.mp4"); prev=None; D=[];SH=[];ZO=[]
    while True:
        ok,fr=cap.read()
        if not ok: break
        g=cv2.cvtColor(cv2.resize(fr,(120,214)),cv2.COLOR_BGR2GRAY).astype(np.float32)
        if prev is not None:
            D.append(np.abs(g-prev).mean())
            (dx,dy),_=cv2.phaseCorrelate(prev,g); SH.append(np.hypot(dx,dy))
        else: D.append(0);SH.append(0)
        prev=g
    np.save(n+"_vis.npy",np.array([D,SH])); print(n,len(D))
