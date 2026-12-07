import cv2,numpy as np,json
from scipy import ndimage as ndi
L=json.load(open('heads.json'))
res=[]
for i,(name,cx,cy,r,note) in enumerate(L):
    im=cv2.imread(f'raw/{name}.png'); mx=im.max(2); H_,W_=mx.shape
    dark=mx<105
    outs={}
    for a in range(0,360,15):
        t=np.radians(a);dx,dy=np.cos(t),np.sin(t)
        d=0.5*r;found=None
        while d<1.7*r:
            px,py=int(round(cx+dx*d)),int(round(cy+dy*d))
            if not(0<=px<W_ and 0<=py<H_):break
            if dark[py,px]:
                s=d;n=0
                while True:
                    px2,py2=int(round(cx+dx*(s+n))),int(round(cy+dy*(s+n)))
                    if 0<=px2<W_ and 0<=py2<H_ and dark[py2,px2] and n<40:n+=1
                    else:break
                if n>=2: found=(s,n);break
                d+=n
            d+=0.5
        outs[a]=found
    def rad(angs):
        v=[outs[a][0]+outs[a][1]/2 for a in angs if outs[a]];return float(np.median(v)) if v else None
    rx=[rad([0,15,345]),rad([180,165,195])]; ry=[rad([90,75,105]),rad([270,255,285])]
    W=(rx[0]+rx[1]) if None not in rx else None; H=(ry[0]+ry[1]) if None not in ry else None
    th=np.array([outs[a][1] for a in outs if outs[a]]);thick=float(np.median(th)) if len(th) else None
    oc={}
    for a in outs:
        if outs[a]: oc.setdefault(int(((a+22)%360)//45)*45,[]).append(outs[a][1])
    oc={k:round(float(np.mean(v)),1) for k,v in sorted(oc.items())}
    ip=[]
    for a,o in outs.items():
        if o:
            s,n=o;t=np.radians(a);px,py=int(round(cx+np.cos(t)*(s+n/2))),int(round(cy+np.sin(t)*(s+n/2)));ip.append(im[py,px])
    core=np.median(ip,0).astype(int) if ip else [0,0,0]
    yy,xx=np.mgrid[0:H_,0:W_];rr=np.hypot(xx-cx,yy-cy)
    reg=(rr<0.8*r)&(~dark)
    f=im[reg];lm=f.astype(float).mean(1)
    fill=np.median(f[lm>=np.percentile(lm,50)],0).astype(int)
    gray=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY).astype(float)/255
    def side(sel):
        s=reg&sel&(gray>0.35);return round(float(gray[s].mean()),2) if s.sum()>30 else None
    sh=dict(L=side(xx<cx-0.3*r),R=side(xx>cx+0.3*r),T=side(yy<cy-0.3*r),B=side(yy>cy+0.3*r))
    inner=(rr<0.78*r)&dark
    lb,n=ndi.label(inner);W0=W or 2*r;feats=[]
    for k in range(1,n+1):
        ys,xs=np.nonzero(lb==k)
        if len(ys)<8:continue
        feats.append([round((xs.mean()-cx)/W0,2),round((ys.mean()-cy)/W0,2),round((np.ptp(xs)+1)/W0,2),round((np.ptp(ys)+1)/W0,2),int(len(ys))])
    hl=0
    for k in range(1,n+1):
        m=lb==k
        if m.sum()<20:continue
        fm=ndi.binary_fill_holes(m)&~m
        if (gray[fm]>0.8).sum()>=2: hl+=1
    o=dict(i=i,name=name,note=note,cx=cx,cy=cy,r=r,W=None if W is None else round(W,1),H=None if H is None else round(H,1),
      hw=None if (W is None or H is None) else round(H/W,2),thick=thick,thick_rel=None if (W is None or not thick) else round(thick/W,3),
      oct=oc,core='#%02x%02x%02x'%(core[2],core[1],core[0]),fill='#%02x%02x%02x'%(fill[2],fill[1],fill[0]),shade=sh,hl=hl,feats=sorted(feats,key=lambda z:-z[4])[:7])
    res.append(o)
    pad=int(1.5*r);X0,Y0=max(0,cx-pad),max(0,cy-pad);X1,Y1=min(480,cx+pad),min(854,cy+pad)
    cv2.imwrite(f'crops/h{i:02d}_{name}.png',cv2.resize(im[Y0:Y1,X0:X1],None,fx=4,fy=4,interpolation=cv2.INTER_NEAREST))
json.dump(res,open('probe.json','w'),indent=1)
for o in res: print(o['i'],o['name'],o['note'],'W',o['W'],'H',o['H'],'hw',o['hw'],'th',o['thick'],o['thick_rel'],o['core'],o['fill'],o['shade'],'hl',o['hl'],o['oct'])
