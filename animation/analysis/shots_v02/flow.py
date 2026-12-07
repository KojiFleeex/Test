import numpy as np,cv2,json
v=np.load('v120.npy')
g=[cv2.cvtColor(f,cv2.COLOR_RGB2GRAY) for f in v]
H,W=g[0].shape
yy,xx=np.mgrid[0:H,0:W];cx,cy=W/2,H/2
m=np.ones((H,W),bool);m[int(H*.55):int(H*.82)]=False
X=(xx-cx)[m];Y=(yy-cy)[m]
shots=[(1,0,69),(2,77,135),(3,144,233),(4,239,281),(5,286,411),(6,416,482),(7,487,522),(8,527,575),(9,579,600),(10,606,640),(11,648,769),(12,773,858),(13,867,998),(14,1006,1091),(15,1097,1183),(16,1191,1274),(17,1283,1356),(18,1361,1425),(19,1431,1483),(20,1493,1814)]
out={}
for s,a,b in shots:
    T=[];Z=[];R=[]
    for n in range(a,b):
        f=cv2.calcOpticalFlowFarneback(g[n],g[n+1],None,0.5,3,15,3,5,1.1,0)
        u=f[...,0][m];w=f[...,1][m]
        T.append((np.median(u)/W*100*30,np.median(w)/H*100*30))
        # zoom: u = z*X + tx ; fit
        A=np.stack([X,np.ones_like(X)],1)
        zx=np.linalg.lstsq(A,u,rcond=None)[0][0]
        A2=np.stack([Y,np.ones_like(Y)],1)
        zy=np.linalg.lstsq(A2,w,rcond=None)[0][0]
        Z.append((zx+zy)/2*30*100)
        rot=(np.linalg.lstsq(A2,u,rcond=None)[0][0]-np.linalg.lstsq(A,w,rcond=None)[0][0])/2*30*57.3
        R.append(rot)
    T=np.array(T);Z=np.array(Z);R=np.array(R)
    out[s]=dict(frames=(a,b),dur=round((b-a)/30,2),panx=round(float(np.median(T[:,0])),1),pany=round(float(np.median(T[:,1])),1),zoom=round(float(np.median(Z)),1),zoommean=round(float(Z.mean()),1),peakzoom=round(float(Z[np.argmax(abs(Z))]),1),peakpan=round(float(T[np.argmax(abs(T).sum(1))][0]),1),peakpany=round(float(T[np.argmax(abs(T).sum(1))][1]),1),rot=round(float(np.median(R)),1))
    print(s,out[s])
json.dump(out,open('flow.json','w'))
