import cv2,numpy as np,json,sys
from scipy import ndimage as ndi
def lum(im): return cv2.cvtColor(im,cv2.COLOR_BGR2GRAY).astype(float)/255
def measure(name,box,idx):
    im=cv2.imread(f'raw/{name}.png'); x0,y0,x1,y1=box
    x0=max(0,x0);y0=max(0,y0);x1=min(479,x1);y1=min(853,y1)
    lab=cv2.cvtColor(im,cv2.COLOR_BGR2LAB).astype(float)
    sub=lab[y0:y1,x0:x1]
    # fill colour = median of brightest 50% pixels in box that are not ink
    L=sub[...,0]; thr=np.percentile(L,45)
    sel=sub[L>=thr]; med=np.median(sel,0)
    d=np.sqrt(((lab-med)**2).sum(2))
    m=(d<14).astype(np.uint8)
    m[:y0]=0;m[y1:]=0;m[:,:x0]=0;m[:,x1:]=0
    m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
    n,lb,st,cen=cv2.connectedComponentsWithStats(m)
    if n<2: return None
    # component with the largest area
    k=1+np.argmax(st[1:,4]); mk=(lb==k)
    mk=ndi.binary_closing(mk,iterations=3); mk=ndi.binary_fill_holes(mk)
    ys,xs=np.nonzero(mk); w=xs.max()-xs.min()+1; h=ys.max()-ys.min()+1
    cx,cy=xs.mean(),ys.mean()
    fillbgr=np.median(im[mk&(d<14)],0).astype(int)
    fillhex='#%02x%02x%02x'%(fillbgr[2],fillbgr[1],fillbgr[0])
    # shading: luma by side
    lm=lum(im)
    # outline thickness along rays
    cnt,_=cv2.findContours(mk.astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
    c=max(cnt,key=cv2.contourArea)[:,0,:]
    mx=im.max(2)
    thick=[];ang=[];inkpix=[]
    for a in range(0,360,10):
        t=np.radians(a); dx,dy=np.cos(t),np.sin(t)
        # boundary point: furthest mask pixel along ray
        r=0
        while True:
            px,py=int(round(cx+dx*(r+1))),int(round(cy+dy*(r+1)))
            if not(0<=px<480 and 0<=py<854) or not mk[py,px]:
                # allow tiny gaps
                ok=False
                for q in range(2,4):
                    px2,py2=int(round(cx+dx*(r+q))),int(round(cy+dy*(r+q)))
                    if 0<=px2<480 and 0<=py2<854 and mk[py2,px2]: ok=True;break
                if not ok:break
            r+=1
        n=0
        for s in range(1,40):
            px,py=int(round(cx+dx*(r+s))),int(round(cy+dy*(r+s)))
            if not(0<=px<480 and 0<=py<854):break
            if mx[py,px]<95: n+=1; inkpix.append(im[py,px])
            elif n>0 or s>4: break
        thick.append(n);ang.append(a)
    thick=np.array(thick)
    ink=np.median(inkpix,0).astype(int) if inkpix else [0,0,0]
    # darkest core
    if inkpix:
        ip=np.array(inkpix); ip=ip[np.argsort(ip.sum(1))[:max(3,len(ip)//4)]]; core=np.median(ip,0).astype(int)
    else: core=ink
    inkhex='#%02x%02x%02x'%(core[2],core[1],core[0])
    # features: dark comps inside mask
    dark=(mx<110)&mk
    dk=ndi.binary_opening(dark,iterations=0) if False else dark
    lb2,nn=ndi.label(dk)
    feats=[]
    for i in range(1,nn+1):
        yy,xx=np.nonzero(lb2==i)
        if len(yy)<6: continue
        feats.append((round((xx.mean()-cx)/w,3),round((yy.mean()-cy)/w,3),round((xx.max()-xx.min()+1)/w,3),round((yy.max()-yy.min()+1)/w,3),len(yy)))
    # brightness left/right/top/bottom halves
    inner=mk&(d<14)
    def mean_in(sel):
        s=inner&sel
        return float(lm[s].mean()) if s.sum()>20 else None
    X,Y=np.meshgrid(np.arange(480),np.arange(854))
    sh={'left':mean_in(X<cx-0.25*w),'right':mean_in(X>cx+0.25*w),'top':mean_in(Y<cy-0.25*h),'bot':mean_in(Y>cy+0.25*h)}
    # highlights inside features: bright pixels inside bbox of dark comps... skip
    out=dict(idx=idx,name=name,w=int(w),h=int(h),hw=round(h/w,2),cx=int(cx),cy=int(cy),bbox=[int(xs.min()),int(ys.min()),int(xs.max()),int(ys.max())],
      fill=fillhex,ink=inkhex,thick_med=float(np.median(thick)),thick_rel=round(float(np.median(thick))/w,3),thick_p10=float(np.percentile(thick,10)),thick_p90=float(np.percentile(thick,90)),
      thick_angle=int(ang[int(np.argmax(np.convolve(np.r_[thick,thick[:2]],np.ones(3)/3,'valid')[:36]))]),
      shade={k:(round(v,2) if v else None) for k,v in sh.items()},feats=feats[:8])
    vis=im.copy(); cv2.drawContours(vis,[c.reshape(-1,1,2)],-1,(0,255,0),1)
    return out,vis
if __name__=='__main__':
    boxes=json.load(open('boxes.json'))
    res=[];
    for i,(name,box,note) in enumerate(boxes):
        r=measure(name,box,i)
        if r is None: print('FAIL',name);continue
        o,vis=r;o['note']=note;res.append(o)
        x0,y0,x1,y1=o['bbox'];pad=int(0.45*max(x1-x0,y1-y0))
        X0,Y0=max(0,x0-pad),max(0,y0-pad);X1,Y1=min(480,x1+pad),min(854,y1+pad)
        raw=cv2.imread(f'raw/{name}.png')[Y0:Y1,X0:X1]
        cr=cv2.resize(raw,None,fx=4,fy=4,interpolation=cv2.INTER_NEAREST)
        cv2.imwrite(f'crops/c{i:02d}_{name}.png',cr)
        cv2.imwrite(f'crops/c{i:02d}_{name}_seg.png',cv2.resize(vis[Y0:Y1,X0:X1],None,fx=4,fy=4,interpolation=cv2.INTER_NEAREST))
    json.dump(res,open('meas.json','w'),indent=1)
    for o in res: print(o['idx'],o['name'],o['w'],o['h'],o['hw'],o['fill'],o['ink'],o['thick_med'],o['thick_rel'],o['thick_p10'],o['thick_p90'],o['thick_angle'],o['shade'],o['note'])
