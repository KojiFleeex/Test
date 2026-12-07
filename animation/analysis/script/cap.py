import cv2,numpy as np,sys,json
from scipy import ndimage as ndi
def run(v):
    cap=cv2.VideoCapture(f'/home/user/Test/animation/src_links/{v}.mp4')
    out=[];i=0
    while True:
        ok,f=cap.read()
        if not ok:break
        b=f[480:720]
        w=(b.min(axis=2)>225)
        d=(b.max(axis=2)<45)
        dd=ndi.binary_dilation(d,iterations=3)
        m=w&dd
        # keep rows band: text; cluster
        m=ndi.binary_closing(m,iterations=2)
        lab,n=ndi.label(ndi.binary_dilation(m,iterations=6))
        best=None
        for s in ndi.find_objects(lab):
            ys,xs=s
            wm=m[s].sum()
            if wm>150 and (xs.stop-xs.start)>40:
                if best is None or wm>best[0]:best=(wm,xs.start,ys.start+480,xs.stop,ys.stop+480)
        out.append([i]+([int(x) for x in best] if best else []))
        i+=1
    return out
if __name__=='__main__':
    v=sys.argv[1]
    json.dump(run(v),open(f'{v}_cap.json','w'))
